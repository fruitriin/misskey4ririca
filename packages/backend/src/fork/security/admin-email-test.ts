/*
 * SPDX-FileCopyrightText: tpp57
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { Inject, Injectable } from '@nestjs/common';
import type { DataSource } from 'typeorm';
import { Endpoint } from '@/server/api/endpoint-base.js';
import { DI } from '@/di-symbols.js';
import type { Config } from '@/config.js';
import { loadEmailValidationConfig } from './config.js';
import { validateEmailDomain } from './email-validation.js';

export const meta = {
	forkFlag: 'enhanced_email_validation',
	tags: ['admin'],
	requireCredential: true,
	requireAdmin: true,
	kind: 'read:admin:meta',
	limit: { duration: 60 * 1000, max: 60 },
	res: {
		type: 'object',
		optional: false,
		nullable: false,
		properties: {
			result: { type: 'object', optional: false, nullable: false },
		},
	},
} as const;

export const paramDef = {
	type: 'object',
	properties: {
		email: { type: 'string', minLength: 3, maxLength: 320 },
	},
	required: ['email'],
} as const;

@Injectable()
export default class extends Endpoint<typeof meta, typeof paramDef> { // eslint-disable-line import/no-default-export
	constructor(
		@Inject(DI.db) private db: DataSource,
		@Inject(DI.config) private config: Config,
	) {
		super(meta, paramDef, async ps => {
			const config = await loadEmailValidationConfig(this.db);
			const result = await validateEmailDomain(this.config.rootDir, ps.email, config);
			return { result };
		});
	}
}
