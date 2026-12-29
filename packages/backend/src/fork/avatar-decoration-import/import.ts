/*
 * SPDX-FileCopyrightText: tpp57
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import * as fs from 'node:fs';
import { Inject, Injectable } from '@nestjs/common';
import type { DataSource } from 'typeorm';
import { Endpoint } from '@/server/api/endpoint-base.js';
import { DI } from '@/di-symbols.js';
import { HttpRequestService } from '@/core/HttpRequestService.js';
import { DriveService } from '@/core/DriveService.js';
import { DriveFileEntityService } from '@/core/entities/DriveFileEntityService.js';
import { AvatarDecorationService } from '@/core/AvatarDecorationService.js';
import { createTemp } from '@/misc/create-temp.js';
import { ApiError } from '@/server/api/error.js';
import { MiForkAvatarDecorationImport } from './entity.js';
import { fetchRemoteDecorationCatalog } from './catalog.js';

export const meta = {
	forkFlag: 'avatar_decoration_import',
	tags: ['admin'],
	requireCredential: true,
	requireAdmin: true,
	kind: 'write:admin:meta',
	res: {
		type: 'object',
		optional: false,
		nullable: false,
		properties: {
			id: { type: 'string', optional: false, nullable: false },
			name: { type: 'string', optional: false, nullable: false },
			description: { type: 'string', optional: false, nullable: false },
			url: { type: 'string', optional: false, nullable: false },
			category: { type: 'string', optional: false, nullable: true },
			alreadyImported: { type: 'boolean', optional: false, nullable: false },
		},
	},
	errors: {
		noSuchDecoration: {
			message: 'No such remote decoration was found.',
			code: 'NO_SUCH_REMOTE_DECORATION',
			id: 'b0c1f7dd-6d4c-4e4d-8a0a-4f0f9d5f2d11',
		},
		downloadFailed: {
			message: 'Failed to download the remote decoration image.',
			code: 'REMOTE_DECORATION_DOWNLOAD_FAILED',
			id: '2d6e7d2c-2a52-4f6e-9f0f-3f8a1b2c3d4e',
		},
	},
} as const;

export const paramDef = {
	type: 'object',
	properties: {
		host: { type: 'string', minLength: 1, maxLength: 256 },
		sourceId: { type: 'string', minLength: 1, maxLength: 32 },
	},
	required: ['host', 'sourceId'],
} as const;

@Injectable()
export default class extends Endpoint<typeof meta, typeof paramDef> { // eslint-disable-line import/no-default-export
	constructor(
		@Inject(DI.db) private db: DataSource,
		private httpRequestService: HttpRequestService,
		private driveService: DriveService,
		private driveFileEntityService: DriveFileEntityService,
		private avatarDecorationService: AvatarDecorationService,
	) {
		super(meta, paramDef, async (ps, me) => {
			const existing = await this.db.getRepository(MiForkAvatarDecorationImport).findOneBy({
				sourceHost: ps.host,
				sourceId: ps.sourceId,
			});
			if (existing != null) {
				const decorations = await this.avatarDecorationService.getAll(true);
				const decoration = decorations.find(item => item.id === existing.decorationId);
				if (decoration != null) {
					return {
						id: decoration.id,
						name: decoration.name,
						description: decoration.description,
						url: decoration.url,
						category: decoration.category,
						alreadyImported: true,
					};
				}
			}

			const rows = await this.db.query(`
				SELECT d.url AS url
				FROM fork_remote_avatar_decoration d
				INNER JOIN "user" u ON u.id = d."userId"
				WHERE u.host = $1 AND d."decorationId" = $2
				ORDER BY d."updatedAt" DESC
				LIMIT 1
			`, [ps.host, ps.sourceId]) as { url: string }[];
			const source = rows[0];
			if (source == null) throw new ApiError(meta.errors.noSuchDecoration);

			let bytes: Buffer;
			try {
				const res = await this.httpRequestService.send(source.url, {
					method: 'GET',
					timeout: 10000,
					size: 5 * 1024 * 1024,
				});
				bytes = Buffer.from(await res.arrayBuffer());
				if (bytes.length === 0) throw new Error('empty response');
			} catch {
				throw new ApiError(meta.errors.downloadFailed);
			}

			const catalog = await fetchRemoteDecorationCatalog(this.httpRequestService, ps.host);
			const metadata = catalog.get(ps.sourceId);
			const name = (metadata?.name ?? ps.sourceId).trim().slice(0, 256) || ps.sourceId;
			const description = (metadata?.description ?? `Imported from ${ps.host}`).trim().slice(0, 2048) || `Imported from ${ps.host}`;
			const category = metadata?.category ?? null;

			const [tempPath, cleanup] = await createTemp();
			try {
				await fs.promises.writeFile(tempPath, bytes);
				const extension = (() => {
					try {
						const pathname = new URL(source.url).pathname.toLowerCase();
						const match = /\.(png|webp|gif|jpg|jpeg)$/.exec(pathname);
						return match == null ? undefined : match[1];
					} catch {
						return undefined;
					}
				})();
				const driveFile = await this.driveService.addFile({
					user: null,
					path: tempPath,
					name: `${ps.host}_${ps.sourceId}${extension ? `.${extension}` : ''}`.slice(0, 255),
					comment: `Imported from ${source.url}`.slice(0, 512),
					force: true,
					sensitive: false,
					ext: extension ?? null,
				});
				const url = this.driveFileEntityService.getPublicUrl(driveFile);
				const created = await this.avatarDecorationService.create({
					name,
					description,
					url,
					roleIdsThatCanBeUsedThisDecoration: [],
					category,
				}, me);
				await this.db.getRepository(MiForkAvatarDecorationImport).insert({
					decorationId: created.id,
					sourceHost: ps.host,
					sourceId: ps.sourceId,
					sourceUrl: source.url,
					importedAt: new Date(),
				});
				return {
					id: created.id,
					name: created.name,
					description: created.description,
					url: created.url,
					category: created.category,
					alreadyImported: false,
				};
			} finally {
				cleanup();
				await fs.promises.unlink(tempPath).catch(() => undefined);
			}
		});
	}
}
