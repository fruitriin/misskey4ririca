/*
 * SPDX-FileCopyrightText: tpp57
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { Inject, Injectable } from '@nestjs/common';
import type { DataSource } from 'typeorm';
import { Endpoint } from '@/server/api/endpoint-base.js';
import { DI } from '@/di-symbols.js';
import type { MiMeta } from '@/models/Meta.js';
import { loadTranslationConfig, packTranslationConfig, TRANSLATION_PROVIDERS } from './config.js';

export const meta = {
	forkFlag: 'translation_providers',
	tags: ['admin'],

	requireCredential: true,
	requireAdmin: true,
	kind: 'read:admin:meta',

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
	properties: {},
	required: [],
} as const;

@Injectable()
export default class extends Endpoint<typeof meta, typeof paramDef> { // eslint-disable-line import/no-default-export
	constructor(
		@Inject(DI.db)
		private db: DataSource,

		@Inject(DI.meta)
		private serverSettings: MiMeta,
	) {
		super(meta, paramDef, async () => {
			return {
				...packTranslationConfig(await loadTranslationConfig(this.db)),
				deeplAuthKey: this.serverSettings.deeplAuthKey ?? '',
				deeplIsPro: this.serverSettings.deeplIsPro,
			};
		});
	}
}
