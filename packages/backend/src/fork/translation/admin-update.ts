/*
 * SPDX-FileCopyrightText: tpp57
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { Inject, Injectable } from '@nestjs/common';
import type { DataSource } from 'typeorm';
import { Endpoint } from '@/server/api/endpoint-base.js';
import { DI } from '@/di-symbols.js';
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
	) {
		super(meta, paramDef, async (ps) => {
			const saved = await saveTranslationConfig(this.db, ps);
			return packTranslationConfig(saved);
		});
	}
}
