/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { URLSearchParams } from 'node:url';
import { Inject, Injectable } from '@nestjs/common';
import type * as Redis from 'ioredis';
import type { DataSource } from 'typeorm';
import { Endpoint } from '@/server/api/endpoint-base.js';
import { NoteEntityService } from '@/core/entities/NoteEntityService.js';
import { HttpRequestService } from '@/core/HttpRequestService.js';
import { GetterService } from '@/server/api/GetterService.js';
import { RoleService } from '@/core/RoleService.js';
import { MiMeta } from '@/models/_.js';
import { DI } from '@/di-symbols.js';
import { ApiLoggerService } from '../../ApiLoggerService.js';
import { getActiveTranslationProvider, isForkTranslationProvidersEnabled, isTranslationProviderConfigured, loadTranslationConfig } from '@/fork/translation/config.js';
import { ForkTranslationProviderError } from '@/fork/translation/errors.js';
import { translateNoteTextWithForkProvider } from '@/fork/translation/providers.js';
import { consumeForkTranslationRateLimit } from '@/fork/translation/rate-limit.js';
import { cacheForkTranslationResult, getCachedForkTranslationResult } from '@/fork/translation/result-cache.js';
import { recordForkTranslationUsage } from '@/fork/translation/usage.js';
import { ApiError } from '../../error.js';

export const meta = {
	tags: ['notes'],

	requireCredential: true,
	kind: 'read:account',

	res: {
		type: 'object',
		optional: true, nullable: false,
		properties: {
			sourceLang: { type: 'string' },
			text: { type: 'string' },
		},
	},

	errors: {
		unavailable: {
			message: 'Translate of notes unavailable.',
			code: 'UNAVAILABLE',
			id: '50a70314-2d8a-431b-b433-efa5cc56444c',
		},
		noSuchNote: {
			message: 'No such note.',
			code: 'NO_SUCH_NOTE',
			id: 'bea9b03f-36e0-49c5-a4db-627a029f8971',
		},
		cannotTranslateInvisibleNote: {
			message: 'Cannot translate invisible note.',
			code: 'CANNOT_TRANSLATE_INVISIBLE_NOTE',
			id: 'ea29f2ca-c368-43b3-aaf1-5ac3e74bbe5d',
		},
		rateLimitExceeded: {
			message: 'Translation rate limit exceeded. Please try again later.',
			code: 'RATE_LIMIT_EXCEEDED',
			id: 'd5d34aa8-1277-478a-a4e9-352c710b5b63',
			httpStatusCode: 429,
		},
		providerRateLimited: {
			message: 'Translation provider is rate limited or its quota has been reached.',
			code: 'TRANSLATION_PROVIDER_RATE_LIMITED',
			id: '0b7e4146-776d-4be2-bb1c-4baedeb168dc',
			kind: 'server',
			httpStatusCode: 429,
		},
		providerUnavailable: {
			message: 'Translation provider is temporarily unavailable.',
			code: 'TRANSLATION_PROVIDER_UNAVAILABLE',
			id: 'bc01aee4-bb5d-4823-b6f3-9b85dccfb2d1',
			kind: 'server',
			httpStatusCode: 503,
		},
	},
} as const;

export const paramDef = {
	type: 'object',
	properties: {
		noteId: { type: 'string', format: 'misskey:id' },
		targetLang: { type: 'string' },
	},
	required: ['noteId', 'targetLang'],
} as const;

@Injectable()
export default class extends Endpoint<typeof meta, typeof paramDef> { // eslint-disable-line import/no-default-export
	constructor(
		@Inject(DI.meta)
		private serverSettings: MiMeta,

		@Inject(DI.db)
		private db: DataSource,

		@Inject(DI.redis)
		private redisClient: Redis.Redis,

		private noteEntityService: NoteEntityService,
		private getterService: GetterService,
		private httpRequestService: HttpRequestService,
		private roleService: RoleService,
		private apiLoggerService: ApiLoggerService,
	) {
		super(meta, paramDef, async (ps, me) => {
			const policies = await this.roleService.getUserPolicies(me.id);
			if (!policies.canUseTranslator) {
				throw new ApiError(meta.errors.unavailable);
			}

			const note = await this.getterService.getNote(ps.noteId).catch(err => {
				if (err.id === '9725d0ce-ba28-4dde-95a7-2cbb2c15de24') throw new ApiError(meta.errors.noSuchNote);
				throw err;
			});

			if (!(await this.noteEntityService.isVisibleForMe(note, me.id))) {
				throw new ApiError(meta.errors.cannotTranslateInvisibleNote);
			}

			// makeNotesHiddenBefore などで中身が隠されるノート
			const packedNote = await this.noteEntityService.pack(note, me);
			if (packedNote.isHidden) {
				throw new ApiError(meta.errors.cannotTranslateInvisibleNote);
			}

			let text = note.text ?? '';
			if (note.cw != null) {
				text = `${note.cw}\n-----\n${text}`;
			}

			if (text.trim() === '') {
				return;
			}

			if (isForkTranslationProvidersEnabled()) {
				const config = await loadTranslationConfig(this.db);
				const provider = getActiveTranslationProvider(config);
				if (!isTranslationProviderConfigured(provider, config, this.serverSettings)) {
					throw new ApiError(meta.errors.unavailable);
				}
				const cacheInput = {
					provider,
					config,
					targetLang: ps.targetLang,
					text,
				};
				const cached = await getCachedForkTranslationResult(this.redisClient, cacheInput);
				if (cached != null) return cached;

				const rateLimit = await consumeForkTranslationRateLimit(this.redisClient, me.id);
				if (!rateLimit.allowed) {
					throw new ApiError(meta.errors.rateLimitExceeded, {
						resetMs: Date.now() + rateLimit.retryAfterSeconds * 1000,
					});
				}
				try {
					const result = await translateNoteTextWithForkProvider({
						db: this.db,
						httpRequestService: this.httpRequestService,
						meta: this.serverSettings,
						text,
						targetLang: ps.targetLang,
					});
					if (result == null) throw new ApiError(meta.errors.unavailable);
					await recordForkTranslationUsage(this.redisClient, provider, text.length);
					await cacheForkTranslationResult(this.redisClient, cacheInput, result);
					return result;
				} catch (err) {
					if (err instanceof ApiError) throw err;
					if (err instanceof ForkTranslationProviderError) {
						this.apiLoggerService.logger.warn(`translation provider failed (${err.kind}, status=${err.statusCode ?? 'none'}): ${err.message}`);
						throw new ApiError(err.kind === 'rateLimited' ? meta.errors.providerRateLimited : meta.errors.providerUnavailable);
					}
					throw err;
				}
			}

			if (this.serverSettings.deeplAuthKey == null) {
				throw new ApiError(meta.errors.unavailable);
			}

			let targetLang = ps.targetLang;
			if (/^zh-(hant|tw|hk|mo)\b/i.test(targetLang)) {
				// DeepL translates plain "ZH" into Simplified Chinese, so Traditional Chinese needs the explicit "ZH-HANT" code
				targetLang = 'ZH-HANT';
			} else if (targetLang.includes('-')) {
				targetLang = targetLang.split('-')[0];
			}

			const params = new URLSearchParams();
			params.append('text', text);
			params.append('target_lang', targetLang);

			const endpoint = this.serverSettings.deeplIsPro ? 'https://api.deepl.com/v2/translate' : 'https://api-free.deepl.com/v2/translate';

			const res = await this.httpRequestService.send(endpoint, {
				method: 'POST',
				headers: {
					'Authorization': `DeepL-Auth-Key ${this.serverSettings.deeplAuthKey}`,
					'Content-Type': 'application/x-www-form-urlencoded',
					Accept: 'application/json, */*',
				},
				body: params.toString(),
			});

			const json = (await res.json()) as {
				translations: {
					detected_source_language: string;
					text: string;
				}[];
			};

			return {
				sourceLang: json.translations[0].detected_source_language,
				text: json.translations[0].text,
			};
		});
	}
}
