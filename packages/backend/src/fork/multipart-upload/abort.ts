/*
 * SPDX-FileCopyrightText: tpp57
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import ms from 'ms';
import { Inject, Injectable } from '@nestjs/common';
import type { DataSource } from 'typeorm';
import { Endpoint } from '@/server/api/endpoint-base.js';
import { DI } from '@/di-symbols.js';
import { MiForkMultipartUpload } from './entity.js';
import { removeMultipartUploadDir } from './staging.js';
import type { Config } from '@/config.js';

export const meta = {
	forkFlag: 'multipart_upload',
	tags: ['drive'],
	requireCredential: true,
	kind: 'write:drive',
	limit: { duration: ms('1hour'), max: 120 },
} as const;

export const paramDef = {
	type: 'object',
	properties: {
		id: { type: 'string', format: 'misskey:id' },
	},
	required: ['id'],
} as const;

@Injectable()
export default class extends Endpoint<typeof meta, typeof paramDef> { // eslint-disable-line import/no-default-export
	constructor(
		@Inject(DI.db) private db: DataSource,
		@Inject(DI.config) private config: Config,
	) {
		super(meta, paramDef, async (ps, me) => {
			const result = await this.db.getRepository(MiForkMultipartUpload).delete({ id: ps.id, userId: me.id });
			if ((result.affected ?? 0) > 0) {
				await removeMultipartUploadDir(this.config.rootDir, ps.id);
			}
		});
	}
}
