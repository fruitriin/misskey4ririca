/*
 * SPDX-FileCopyrightText: tpp57
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { Inject, Injectable } from '@nestjs/common';
import type { DataSource } from 'typeorm';
import { Endpoint } from '@/server/api/endpoint-base.js';
import { DI } from '@/di-symbols.js';
import { MetaService } from '@/core/MetaService.js';
import { packTranslationConfig, saveTranslationConfig, TRANSLATION_PROVIDERS } from './config.js';

export const meta = {
	forkFlag: 'translation_providers',
	tags: ['admin'],

	requireCredential: true,
	requireAdmin: true,
	kind: 'write:admin:meta',

	res: {
		type: 'object',
		optional: false,
		nullable: false,
		properties: {
			activeProvider: { type: 'string', enum: [...TRANSLATION_PROVIDERS], optional: false, nullable: false },
			deeplAuthKey: { type: 'string', optional: false, nullable: false },
			deeplIsPro: { type: 'boolean', optional: false, nullable: false },
			azureApiKey: { type: 'string', optional: false, nullable: false },
			azureRegion: { type: 'string', optional: false, nullable: false },
			plamoApiKey: { type: 'string', optional: false, nullable: false },
			plamoModel: { type: 'string', optional: false, nullable: false },
			geminiApiKey: { type: 'string', optional: false, nullable: false },
			geminiModel: { type: 'string', optional: false, nullable: false },
		},
	},
} as const;

export const paramDef = {
	type: 'object',
	properties: {
		activeProvider: { type: 'string', enum: [...TRANSLATION_PROVIDERS], nullable: true },
		deeplAuthKey: { type: 'string', nullable: true, maxLength: 512 },
		deeplIsPro: { type: 'boolean' },
		azureApiKey: { type: 'string', nullable: true, maxLength: 512 },
		azureRegion: { type: 'string', nullable: true, maxLength: 128 },
		plamoApiKey: { type: 'string', nullable: true, maxLength: 512 },
		plamoModel: { type: 'string', nullable: true, maxLength: 128 },
		geminiApiKey: { type: 'string', nullable: true, maxLength: 512 },
		geminiModel: { type: 'string', nullable: true, maxLength: 128 },
	},
	required: [],
} as const;

@Injectable()
export default class extends Endpoint<typeof meta, typeof paramDef> { // eslint-disable-line import/no-default-export
	constructor(
		@Inject(DI.db)
		private db: DataSource,

		private metaService: MetaService,
	) {
		super(meta, paramDef, async (ps) => {
			if (ps.deeplAuthKey !== undefined || ps.deeplIsPro !== undefined) {
				const metaUpdate: { deeplAuthKey?: string | null; deeplIsPro?: boolean } = {};
				if (ps.deeplAuthKey !== undefined) {
					const key = (ps.deeplAuthKey ?? '').trim();
					metaUpdate.deeplAuthKey = key === '' ? null : key;
				}
				if (ps.deeplIsPro !== undefined) metaUpdate.deeplIsPro = ps.deeplIsPro;
				await this.metaService.update(metaUpdate);
			}
			const saved = await saveTranslationConfig(this.db, {
				activeProvider: ps.activeProvider,
				azureApiKey: ps.azureApiKey,
				azureRegion: ps.azureRegion,
				plamoApiKey: ps.plamoApiKey,
				plamoModel: ps.plamoModel,
				geminiApiKey: ps.geminiApiKey,
				geminiModel: ps.geminiModel,
			});
			const meta = await this.metaService.fetch(true);
			return {
				...packTranslationConfig(saved),
				deeplAuthKey: meta.deeplAuthKey ?? '',
				deeplIsPro: meta.deeplIsPro,
			};
		});
	}
}
