/*
 * SPDX-FileCopyrightText: tpp57
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { Inject, Injectable } from '@nestjs/common';
import type { DataSource } from 'typeorm';
import { Endpoint } from '@/server/api/endpoint-base.js';
import { DI } from '@/di-symbols.js';
import { MiForkEmailValidationLog } from './entity.js';

export const meta = {
	forkFlag: 'enhanced_email_validation',
	tags: ['admin'],
	requireCredential: true,
	requireAdmin: true,
	kind: 'read:admin:meta',
	res: {
		type: 'array',
		optional: false,
		nullable: false,
		items: { type: 'object' },
	},
} as const;

export const paramDef = {
	type: 'object',
	properties: {
		limit: { type: 'integer', minimum: 1, maximum: 200, default: 50 },
		offset: { type: 'integer', minimum: 0, default: 0 },
	},
	required: [],
} as const;

@Injectable()
export default class extends Endpoint<typeof meta, typeof paramDef> { // eslint-disable-line import/no-default-export
	constructor(@Inject(DI.db) private db: DataSource) {
		super(meta, paramDef, async ps => {
			await this.db.query('DELETE FROM fork_email_validation_log WHERE "expiresAt" < now()').catch(() => undefined);
			return await this.db.getRepository(MiForkEmailValidationLog).find({
				order: { createdAt: 'DESC' },
				take: ps.limit,
				skip: ps.offset,
			});
		});
	}
}
