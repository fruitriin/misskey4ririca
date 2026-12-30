/*
 * SPDX-FileCopyrightText: tpp57
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { Inject, Injectable } from '@nestjs/common';
import type * as Redis from 'ioredis';
import type { DataSource } from 'typeorm';
import { Endpoint } from '@/server/api/endpoint-base.js';
import { DI } from '@/di-symbols.js';
import { HttpRequestService } from '@/core/HttpRequestService.js';
import { ApiLoggerService } from '@/server/api/ApiLoggerService.js';
import { ApiError } from '@/server/api/error.js';
import { loadTranslationConfig } from './config.js';
import { getTranslationModels } from './models.js';

export const meta = {
	forkFlag: 'translation_providers',
	tags: ['admin'],
	requireCredential: true,
	requireAdmin: true,
	kind: 'read:admin:meta',
	limit: { duration: 60 * 60 * 1000, max: 120 },
	res: {
		type: 'object',
		optional: false,
		nullable: false,
		properties: {
			models: {
				type: 'array',
				optional: false,
				nullable: false,
				items: {
					type: 'object',
					optional: false,
					nullable: false,
					properties: {
						id: { type: 'string', optional: false, nullable: false },
						label: { type: 'string', optional: false, nullable: false },
					},
				},
			},
			cached: { type: 'boolean', optional: false, nullable: false },
		},
	},
	errors: {
		apiKeyRequired: {
			message: 'API key is required to fetch the model list.',
			code: 'API_KEY_REQUIRED',
			id: '4f09b3f3-3c4e-4ba3-8e16-c64f0b2f7d31',
			httpStatusCode: 400,
		},
		fetchFailed: {
			message: 'Failed to fetch the model list from the translation provider.',
			code: 'TRANSLATION_MODEL_LIST_FAILED',
			id: '3d1f4b2a-8f7c-4f78-9d2b-6a0f9d5e4c12',
			kind: 'server',
			httpStatusCode: 502,
		},
	},
} as const;

export const paramDef = {
	type: 'object',
	properties: {
		provider: { type: 'string', enum: ['plamo', 'gemini'] },
		apiKey: { type: 'string', nullable: true, maxLength: 512 },
		refresh: { type: 'boolean', default: false },
	},
	required: ['provider'],
} as const;

@Injectable()
export default class extends Endpoint<typeof meta, typeof paramDef> { // eslint-disable-line import/no-default-export
	constructor(
		@Inject(DI.db) private db: DataSource,
		@Inject(DI.redis) private redisClient: Redis.Redis,
		private httpRequestService: HttpRequestService,
		private apiLoggerService: ApiLoggerService,
	) {
		super(meta, paramDef, async (ps) => {
			let apiKey: string | null;
			if (ps.apiKey !== undefined && ps.apiKey !== null) {
				apiKey = ps.apiKey.trim();
			} else {
				const config = await loadTranslationConfig(this.db);
				apiKey = ps.provider === 'plamo' ? (config?.plamoApiKey?.trim() ?? '') : (config?.geminiApiKey?.trim() ?? '');
			}
			if (apiKey === '') throw new ApiError(meta.errors.apiKeyRequired);

			try {
				return await getTranslationModels(this.redisClient, this.httpRequestService, ps.provider, apiKey, ps.refresh);
			} catch (err) {
				this.apiLoggerService.logger.warn(`failed to fetch ${ps.provider} translation models: ${err instanceof Error ? err.message : String(err)}`);
				throw new ApiError(meta.errors.fetchFailed);
			}
		});
	}
}
