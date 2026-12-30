/*
 * SPDX-FileCopyrightText: tpp57
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { Inject, Injectable } from '@nestjs/common';
import type * as Redis from 'ioredis';
import { Endpoint } from '@/server/api/endpoint-base.js';
import { DI } from '@/di-symbols.js';
import { getForkTranslationUsage } from './usage.js';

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
			days: { type: 'array', optional: false, nullable: false, items: { type: 'object' } },
			total: { type: 'object', optional: false, nullable: false },
			providers: { type: 'array', optional: false, nullable: false, items: { type: 'object' } },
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
		@Inject(DI.redis) private redisClient: Redis.Redis,
	) {
		super(meta, paramDef, async () => {
			return await getForkTranslationUsage(this.redisClient);
		});
	}
}
