/*
 * SPDX-FileCopyrightText: tpp57
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { Inject, Injectable } from '@nestjs/common';
import { Endpoint } from '@/server/api/endpoint-base.js';
import { DI } from '@/di-symbols.js';
import type { Config } from '@/config.js';
import { HttpRequestService } from '@/core/HttpRequestService.js';
import { getIpIntelSourceStatus, updateIpIntelData } from './ip-intel.js';

export const meta = {
	forkFlag: 'signup_ip_restriction',
	tags: ['admin'],
	requireCredential: true,
	requireAdmin: true,
	kind: 'write:admin:meta',
	limit: { duration: 60 * 60 * 1000, max: 6 },
	res: {
		type: 'object',
		optional: false,
		nullable: false,
		properties: {
			updated: { type: 'array', optional: false, nullable: false, items: { type: 'string' } },
			failed: { type: 'array', optional: false, nullable: false, items: { type: 'object' } },
			sources: { type: 'array', optional: false, nullable: false, items: { type: 'object' } },
		},
	},
} as const;

export const paramDef = { type: 'object', properties: {}, required: [] } as const;

@Injectable()
export default class extends Endpoint<typeof meta, typeof paramDef> { // eslint-disable-line import/no-default-export
	constructor(
		@Inject(DI.config) private config: Config,
		private httpRequestService: HttpRequestService,
	) {
		super(meta, paramDef, async () => {
			const result = await updateIpIntelData(this.config.rootDir, this.httpRequestService);
			return {
				...result,
				sources: await getIpIntelSourceStatus(this.config.rootDir),
			};
		});
	}
}
