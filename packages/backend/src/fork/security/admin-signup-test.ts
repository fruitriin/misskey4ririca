/*
 * SPDX-FileCopyrightText: tpp57
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { Inject, Injectable } from '@nestjs/common';
import type { DataSource } from 'typeorm';
import { Endpoint } from '@/server/api/endpoint-base.js';
import { DI } from '@/di-symbols.js';
import type { Config } from '@/config.js';
import { loadSignupIpConfig } from './config.js';
import { evaluateIpIntel, evaluateSignupIpPolicy } from './ip-intel.js';

export const meta = {
	forkFlag: 'signup_ip_restriction',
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
			ip: { type: 'string', optional: false, nullable: false },
			intel: { type: 'object', optional: false, nullable: false },
			evaluation: { type: 'object', optional: false, nullable: false },
		},
	},
} as const;

export const paramDef = {
	type: 'object',
	properties: {
		ip: { type: 'string', minLength: 1, maxLength: 128 },
		countryOverride: { type: 'string', nullable: true, minLength: 2, maxLength: 2 },
	},
	required: ['ip'],
} as const;

@Injectable()
export default class extends Endpoint<typeof meta, typeof paramDef> { // eslint-disable-line import/no-default-export
	constructor(
		@Inject(DI.db) private db: DataSource,
		@Inject(DI.config) private config: Config,
	) {
		super(meta, paramDef, async (ps) => {
			const config = await loadSignupIpConfig(this.db);
			const intel = await evaluateIpIntel(this.config.rootDir, ps.ip);
			if (ps.countryOverride != null) intel.country = ps.countryOverride.toUpperCase();
			const evaluation = evaluateSignupIpPolicy(intel, config, ps.ip);
			return { ip: ps.ip, intel, evaluation };
		});
	}
}
