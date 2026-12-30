/*
 * SPDX-FileCopyrightText: tpp57
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import * as fs from 'node:fs';
import { once } from 'node:events';
import ms from 'ms';
import { Inject, Injectable } from '@nestjs/common';
import type { DataSource } from 'typeorm';
import { Endpoint } from '@/server/api/endpoint-base.js';
import { DI } from '@/di-symbols.js';
import { DriveService } from '@/core/DriveService.js';
import { DriveFileEntityService } from '@/core/entities/DriveFileEntityService.js';
import { RoleService } from '@/core/RoleService.js';
import { createTemp } from '@/misc/create-temp.js';
import { ApiError } from '@/server/api/error.js';
import { MiForkMultipartUpload } from './entity.js';
import { FORK_MULTIPART_MAX_FILE_SIZE_BYTES } from './constants.js';
import { multipartPartPath, multipartUploadDir, removeMultipartUploadDir } from './staging.js';
import type { Config } from '@/config.js';
import type { MiMeta } from '@/models/Meta.js';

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
		ref: 'DriveFile',
	},
	errors: {
		noSuchMultipartUpload: {
			message: 'No such multipart upload.',
			code: 'NO_SUCH_MULTIPART_UPLOAD',
			id: '1d517256-8c3e-4d04-b342-816e8a0adb98',
		},
		multipartUploadExpired: {
			message: 'The multipart upload has expired.',
			code: 'MULTIPART_UPLOAD_EXPIRED',
			id: '1c8f71a2-a080-4043-9caa-ca06eed63c25',
		},
		multipartUploadNotComplete: {
			message: 'Not all parts have been uploaded.',
			code: 'MULTIPART_UPLOAD_NOT_COMPLETE',
			id: '32f1fbb2-a9ca-4d16-be1d-5b4832bb9538',
		},
		fileSizeMismatch: {
			message: 'File size mismatch.',
			code: 'FILE_SIZE_MISMATCH',
			id: 'a8b2c3d4-e5f6-7890-abcd-ef1234567890',
		},
		noFreeSpace: {
			message: 'No free space.',
			code: 'NO_FREE_SPACE',
			id: 'c6244ed2-a39a-4e1c-bf93-f0fbd7764fa6',
		},
		maxFileSizeExceeded: {
			message: 'The file is larger than the maximum file size.',
			code: 'MAX_FILE_SIZE_EXCEEDED',
			id: '3dbbe575-faaf-458e-8aae-0a3a2f63e867',
		},
	},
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
		@Inject(DI.meta) private serverSettings: MiMeta,
		private driveService: DriveService,
		private driveFileEntityService: DriveFileEntityService,
		private roleService: RoleService,
	) {
		super(meta, paramDef, async (ps, me, _token, _file, _cleanup, ip, headers) => {
			const repo = this.db.getRepository(MiForkMultipartUpload);
			const upload = await repo.findOneBy({ id: ps.id, userId: me.id });
			if (upload == null) throw new ApiError(meta.errors.noSuchMultipartUpload);
			if (upload.expiresAt < new Date()) throw new ApiError(meta.errors.multipartUploadExpired);

			const policies = await this.roleService.getUserPolicies(me.id);
			const maxFileSize = Math.min(FORK_MULTIPART_MAX_FILE_SIZE_BYTES, 1024 * 1024 * policies.maxFileSizeMb);
			if (upload.totalSize > maxFileSize) throw new ApiError(meta.errors.maxFileSizeExceeded);
			const usage = await this.driveFileEntityService.calcDriveUsageOf(me.id);
			if (policies.driveCapacityMb * 1024 * 1024 < usage + upload.totalSize) throw new ApiError(meta.errors.noFreeSpace);

			const dir = multipartUploadDir(this.config.rootDir, upload.id);
			let totalSize = 0;
			for (let i = 1; i <= upload.totalParts; i++) {
				const stat = await fs.promises.stat(multipartPartPath(dir, i)).catch(() => null);
				if (stat == null) throw new ApiError(meta.errors.multipartUploadNotComplete);
				totalSize += stat.size;
			}
			if (totalSize !== upload.totalSize) throw new ApiError(meta.errors.fileSizeMismatch);

			const deleted = await repo.delete({ id: upload.id, userId: me.id });
			if ((deleted.affected ?? 0) === 0) throw new ApiError(meta.errors.noSuchMultipartUpload);

			const [tempPath, cleanup] = await createTemp();
			try {
				const write = fs.createWriteStream(tempPath);
				try {
					for (let i = 1; i <= upload.totalParts; i++) {
						const read = fs.createReadStream(multipartPartPath(dir, i));
						for await (const chunk of read) {
							if (!write.write(chunk)) await once(write, 'drain');
						}
					}
					write.end();
					await once(write, 'finish');
				} catch (err) {
					write.destroy();
					throw err;
				}

				const actualSize = (await fs.promises.stat(tempPath)).size;
				if (actualSize !== upload.totalSize) throw new ApiError(meta.errors.fileSizeMismatch);

				const driveFile = await this.driveService.addFile({
					user: me,
					path: tempPath,
					name: upload.name,
					comment: upload.comment,
					folderId: upload.folderId,
					force: upload.force,
					sensitive: upload.isSensitive,
					requestIp: this.serverSettings.enableIpLogging ? ip ?? null : null,
					requestHeaders: this.serverSettings.enableIpLogging ? headers ?? null : null,
				});
				await removeMultipartUploadDir(this.config.rootDir, upload.id);
				return await this.driveFileEntityService.pack(driveFile, { self: true });
			} finally {
				cleanup();
				await fs.promises.unlink(tempPath).catch(() => undefined);
			}
		});
	}
}
