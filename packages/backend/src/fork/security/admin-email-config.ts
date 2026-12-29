/*
 * SPDX-FileCopyrightText: tpp57
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { Inject, Injectable } from '@nestjs/common';
import type { DataSource } from 'typeorm';
import { Endpoint } from '@/server/api/endpoint-base.js';
import { DI } from '@/di-symbols.js';
import {
	loadEmailValidationConfig,
	normalizeEmailValidationConfig,
	SECURITY_ACTIONS,
	saveEmailValidationConfig,
} from './config.js';

export const meta = {
	forkFlag: 'enhanced_email_validation',
	tags: ['admin'],
	requireCredential: true,
	requireAdmin: true,
	kind: 'write:admin:meta',
	limit: { duration: 60 * 1000, max: 60 },
	res: {
		type: 'object',
		optional: false,
		nullable: false,
		properties: { config: { type: 'object', optional: false, nullable: false } },
	},
} as const;

export const paramDef = {
	type: 'object',
	properties: {
		enabled: { type: 'boolean' },
		disposableAction: { type: 'string', enum: [...SECURITY_ACTIONS] },
		mxAction: { type: 'string', enum: [...SECURITY_ACTIONS] },
		dnsFailureAction: { type: 'string', enum: [...SECURITY_ACTIONS] },
		spfDmarcAction: { type: 'string', enum: [...SECURITY_ACTIONS] },
		logRetentionDays: { type: 'integer', minimum: 1, maximum: 3650 },
	},
	required: [],
} as const;

@Injectable()
export default class extends Endpoint<typeof meta, typeof paramDef> { // eslint-disable-line import/no-default-export
	constructor(@Inject(DI.db) private db: DataSource) {
		super(meta, paramDef, async ps => {
			const hasUpdate = Object.values(ps).some(value => value !== undefined);
			if (hasUpdate) {
				const current = await loadEmailValidationConfig(this.db);
				await saveEmailValidationConfig(this.db, normalizeEmailValidationConfig({ ...current, ...ps }));
			}
			return { config: await loadEmailValidationConfig(this.db) };
		});
	}
}
