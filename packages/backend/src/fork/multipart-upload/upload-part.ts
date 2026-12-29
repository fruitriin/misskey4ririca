/*
 * SPDX-FileCopyrightText: tpp57
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import * as fs from 'node:fs';
import ms from 'ms';
import { Inject, Injectable } from '@nestjs/common';
import type { DataSource } from 'typeorm';
import { Endpoint } from '@/server/api/endpoint-base.js';
import { DI } from '@/di-symbols.js';
import { ApiError } from '@/server/api/error.js';
import { MiForkMultipartUpload } from './entity.js';
import { ensureMultipartUploadDir, multipartPartPath } from './staging.js';
import type { Config } from '@/config.js';

export const meta = {
	forkFlag: 'multipart_upload',
	tags: ['drive'],
	requireCredential: true,
	prohibitMoved: true,
	requireFile: true,
	kind: 'write:drive',
	limit: { duration: ms('1hour'), max: 1000 },
	res: {
		type: 'object',
		optional: false,
		nullable: false,
		properties: {
			partNumber: { type: 'integer', optional: false, nullable: false },
		},
	},
	errors: {
		noSuchMultipartUpload: {
			message: 'No such multipart upload.',
			code: 'NO_SUCH_MULTIPART_UPLOAD',
			id: '1d517256-8c3e-4d04-b342-816e8a0adb98',
		},
		invalidPartNumber: {
			message: 'Invalid part number.',
			code: 'INVALID_PART_NUMBER',
			id: '5e21ac2e-7c4f-4d5d-9f42-9c6c5e5d7e11',
		},
		multipartUploadExpired: {
			message: 'The multipart upload has expired.',
			code: 'MULTIPART_UPLOAD_EXPIRED',
			id: '1c8f71a2-a080-4043-9caa-ca06eed63c25',
		},
		partTooLarge: {
			message: 'The uploaded parts exceed the size declared when the multipart upload was created.',
			code: 'PART_TOO_LARGE',
			id: 'd4e8ef9d-3a6c-4c1b-a4e3-38c4e6b0d321',
		},
	},
} as const;

export const paramDef = {
	type: 'object',
	properties: {
		id: { type: 'string', format: 'misskey:id' },
		partNumber: { type: 'integer', minimum: 1, maximum: 10000 },
	},
	required: ['id', 'partNumber'],
} as const;

@Injectable()
export default class extends Endpoint<typeof meta, typeof paramDef> { // eslint-disable-line import/no-default-export
	constructor(
		@Inject(DI.db) private db: DataSource,
		@Inject(DI.config) private config: Config,
	) {
		super(meta, paramDef, async (ps, me, _token, file) => {
			const repo = this.db.getRepository(MiForkMultipartUpload);
			const upload = await repo.findOneBy({ id: ps.id, userId: me.id });
			if (upload == null) throw new ApiError(meta.errors.noSuchMultipartUpload);
			if (upload.expiresAt < new Date()) throw new ApiError(meta.errors.multipartUploadExpired);
			if (ps.partNumber < 1 || ps.partNumber > upload.totalParts) throw new ApiError(meta.errors.invalidPartNumber);
			if (file == null) throw new ApiError(meta.errors.invalidPartNumber);

			const incomingStat = await fs.promises.stat(file.path);
			const dir = await ensureMultipartUploadDir(this.config.rootDir, upload.id);
			const partPath = multipartPartPath(dir, ps.partNumber);
			let existingSize = 0;
			let partExists = false;
			try {
				existingSize = (await fs.promises.stat(partPath)).size;
				partExists = true;
			} catch {
				// 新しいパート
			}

			let otherSize = 0;
			for (const name of await fs.promises.readdir(dir)) {
				if (name === `part_${ps.partNumber}` || !name.startsWith('part_')) continue;
				const stat = await fs.promises.stat(`${dir}/${name}`).catch(() => null);
				if (stat != null) otherSize += stat.size;
			}
			if (otherSize + incomingStat.size > upload.totalSize) throw new ApiError(meta.errors.partTooLarge);
			if (existingSize > 0 && incomingStat.size < existingSize) {
				// 置き換え時は completedParts を増やさない
			}

			await fs.promises.copyFile(file.path, partPath).catch(async () => {
				await fs.promises.unlink(partPath).catch(() => undefined);
				await fs.promises.copyFile(file.path, partPath);
			});

			if (!partExists && upload.completedParts < upload.totalParts) {
				await repo.increment({ id: upload.id, userId: me.id }, 'completedParts', 1);
			}
			return { partNumber: ps.partNumber };
		});
	}
}
