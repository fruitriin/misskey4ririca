/*
 * SPDX-FileCopyrightText: tpp57
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import ms from 'ms';
import { Inject, Injectable } from '@nestjs/common';
import type { DataSource } from 'typeorm';
import { Endpoint } from '@/server/api/endpoint-base.js';
import { DI } from '@/di-symbols.js';
import { IdService } from '@/core/IdService.js';
import { DriveFileEntityService } from '@/core/entities/DriveFileEntityService.js';
import { RoleService } from '@/core/RoleService.js';
import { ApiError } from '@/server/api/error.js';
import { MiForkMultipartUpload } from './entity.js';
import { removeMultipartUploadDir } from './staging.js';
import { FORK_MULTIPART_MAX_FILE_SIZE_BYTES } from './constants.js';
import type { Config } from '@/config.js';

export const meta = {
	forkFlag: 'multipart_upload',
	tags: ['drive'],
	requireCredential: true,
	prohibitMoved: true,
	kind: 'write:drive',
	limit: { duration: ms('1hour'), max: 60 },
	res: {
		type: 'object',
		optional: false,
		nullable: false,
		properties: {
			id: { type: 'string', optional: false, nullable: false },
			expiresAt: { type: 'string', optional: false, nullable: false },
		},
	},
	errors: {
		noFreeSpace: {
			message: 'No free space.',
			code: 'NO_FREE_SPACE',
			id: 'c6244ed2-a39a-4e1c-bf93-f0fbd7764fa6',
		},
		maxFileSizeExceeded: {
			message: 'The file is larger than the maximum file size.',
			code: 'MAX_FILE_SIZE_EXCEEDED',
			id: '81d3a9f7-ea0d-4167-8d5b-141d3c182858',
		},
		tooManyParts: {
			message: 'The number of parts exceeds the total size in bytes.',
			code: 'TOO_MANY_PARTS',
			id: '6865e8bc-4933-481a-93a6-f9affee5211c',
		},
	},
} as const;

export const paramDef = {
	type: 'object',
	properties: {
		name: { type: 'string', nullable: true, maxLength: 256, default: null },
		folderId: { type: 'string', format: 'misskey:id', nullable: true, default: null },
		comment: { type: 'string', nullable: true, maxLength: 512, default: null },
		isSensitive: { type: 'boolean', default: false },
		force: { type: 'boolean', default: false },
		totalSize: { type: 'integer', minimum: 1 },
		totalParts: { type: 'integer', minimum: 1, maximum: 10000 },
	},
	required: ['totalSize', 'totalParts'],
} as const;

@Injectable()
export default class extends Endpoint<typeof meta, typeof paramDef> { // eslint-disable-line import/no-default-export
	constructor(
		@Inject(DI.db) private db: DataSource,
		@Inject(DI.config) private config: Config,
		private idService: IdService,
		private driveFileEntityService: DriveFileEntityService,
		private roleService: RoleService,
	) {
		super(meta, paramDef, async (ps, me) => {
			if (ps.totalParts > ps.totalSize) throw new ApiError(meta.errors.tooManyParts);

			const policies = await this.roleService.getUserPolicies(me.id);
			const maxFileSize = Math.min(FORK_MULTIPART_MAX_FILE_SIZE_BYTES, 1024 * 1024 * policies.maxFileSizeMb);
			if (ps.totalSize > maxFileSize) throw new ApiError(meta.errors.maxFileSizeExceeded);

			const expired = await this.db.query('DELETE FROM fork_multipart_upload WHERE "expiresAt" < now() RETURNING id') as { id: string }[];
			for (const row of expired) {
				void removeMultipartUploadDir(this.config.rootDir, row.id);
			}

			const repo = this.db.getRepository(MiForkMultipartUpload);
			const now = new Date();
			const usage = await this.driveFileEntityService.calcDriveUsageOf(me.id);
			const driveCapacity = 1024 * 1024 * policies.driveCapacityMb;
			const expiresAt = new Date(now.getTime() + 24 * 60 * 60 * 1000);

			const created = await this.db.transaction(async em => {
				await em.query('SELECT pg_advisory_xact_lock(hashtext($1))', [`fork-multipart:${me.id}`]);
				const pendingRow = await em.getRepository(MiForkMultipartUpload).createQueryBuilder('upload')
					.select('COALESCE(SUM(upload.totalSize), 0)', 'sum')
					.where('upload.userId = :userId', { userId: me.id })
					.andWhere('upload.expiresAt > :now', { now })
					.getRawOne<{ sum: string | number }>();
				const pending = Number(pendingRow?.sum ?? 0);
				if (driveCapacity < usage + pending + ps.totalSize) throw new ApiError(meta.errors.noFreeSpace);

				const row = em.getRepository(MiForkMultipartUpload).create({
					id: this.idService.gen(now.getTime()),
					userId: me.id,
					folderId: ps.folderId,
					name: ps.name?.trim() === '' ? null : ps.name,
					comment: ps.comment,
					isSensitive: ps.isSensitive,
					force: ps.force,
					totalSize: ps.totalSize,
					totalParts: ps.totalParts,
					completedParts: 0,
					expiresAt,
					createdAt: now,
				});
				return await em.getRepository(MiForkMultipartUpload).save(row);
			});

			return { id: created.id, expiresAt: created.expiresAt.toISOString() };
		});
	}
}
