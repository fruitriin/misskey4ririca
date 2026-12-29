/*
 * SPDX-FileCopyrightText: tpp57
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { Inject, Injectable } from '@nestjs/common';
import type { DataSource } from 'typeorm';
import { Endpoint } from '@/server/api/endpoint-base.js';
import { DI } from '@/di-symbols.js';
import type { Config } from '@/config.js';
import { getIpIntelSourceStatus } from './ip-intel.js';
import {
	loadSignupIpConfig,
	normalizeSignupIpConfig,
	SECURITY_ACTIONS,
	SIGNUP_IP_COUNTRY_MODES,
	saveSignupIpConfig,
} from './config.js';

export const meta = {
	forkFlag: 'signup_ip_restriction',
	tags: ['admin'],
	requireCredential: true,
	requireAdmin: true,
	kind: 'write:admin:meta',
	limit: { duration: 60 * 1000, max: 30 },
	res: {
		type: 'object',
		optional: false,
		nullable: false,
		properties: {
			config: { type: 'object', optional: false, nullable: false },
			sources: { type: 'array', optional: false, nullable: false, items: { type: 'object' } },
		},
	},
} as const;

export const paramDef = {
	type: 'object',
	properties: {
		enabled: { type: 'boolean' },
		countryMode: { type: 'string', enum: [...SIGNUP_IP_COUNTRY_MODES] },
		countries: { type: 'array', items: { type: 'string' } },
		countryAction: { type: 'string', enum: [...SECURITY_ACTIONS] },
		unknownCountryAction: { type: 'string', enum: [...SECURITY_ACTIONS] },
		untrustedIpAction: { type: 'string', enum: [...SECURITY_ACTIONS] },
		dataFailureMode: { type: 'string', enum: ['open', 'closed'] },
		torAction: { type: 'string', enum: [...SECURITY_ACTIONS] },
		spamhausDropAction: { type: 'string', enum: [...SECURITY_ACTIONS] },
		vpnAction: { type: 'string', enum: [...SECURITY_ACTIONS] },
		datacenterAction: { type: 'string', enum: [...SECURITY_ACTIONS] },
		icloudRelayAction: { type: 'string', enum: [...SECURITY_ACTIONS] },
		allowlistCidrs: { type: 'array', items: { type: 'string' } },
		allowlistAsns: { type: 'array', items: { type: 'integer' } },
		logRetentionDays: { type: 'integer', minimum: 1, maximum: 3650 },
	},
	required: [],
} as const;

@Injectable()
export default class extends Endpoint<typeof meta, typeof paramDef> { // eslint-disable-line import/no-default-export
	constructor(
		@Inject(DI.db) private db: DataSource,
		@Inject(DI.config) private config: Config,
	) {
		super(meta, paramDef, async (ps) => {
			const hasUpdate = Object.values(ps).some(value => value !== undefined);
			if (hasUpdate) {
				const current = await loadSignupIpConfig(this.db);
				await saveSignupIpConfig(this.db, normalizeSignupIpConfig({ ...current, ...ps }));
			}
			return {
				config: await loadSignupIpConfig(this.db),
				sources: await getIpIntelSourceStatus(this.config.rootDir),
			};
		});
	}
}
