/*
 * SPDX-FileCopyrightText: tpp57
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { Inject, Injectable } from '@nestjs/common';
import type { DataSource } from 'typeorm';
import { Endpoint } from '@/server/api/endpoint-base.js';
import { DI } from '@/di-symbols.js';
import { HttpRequestService } from '@/core/HttpRequestService.js';
import { fetchRemoteDecorationCatalog } from './catalog.js';

export const meta = {
	forkFlag: 'avatar_decoration_import',
	tags: ['admin'],
	requireCredential: true,
	requireAdmin: true,
	kind: 'read:admin:meta',
	res: {
		type: 'array',
		optional: false,
		nullable: false,
		items: {
			type: 'object',
			optional: false,
			nullable: false,
			properties: {
				host: { type: 'string', optional: false, nullable: false },
				sourceId: { type: 'string', optional: false, nullable: false },
				url: { type: 'string', optional: false, nullable: false },
				name: { type: 'string', optional: false, nullable: false },
				description: { type: 'string', optional: false, nullable: false },
				category: { type: 'string', optional: false, nullable: true },
				imported: { type: 'boolean', optional: false, nullable: false },
			},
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
		@Inject(DI.db) private db: DataSource,
		private httpRequestService: HttpRequestService,
	) {
		super(meta, paramDef, async () => {
			const rows = await this.db.query(`
				SELECT DISTINCT ON (u.host, d."decorationId")
					u.host AS host,
					d."decorationId" AS "sourceId",
					d.url AS url
				FROM fork_remote_avatar_decoration d
				INNER JOIN "user" u ON u.id = d."userId"
				WHERE u.host IS NOT NULL
				ORDER BY u.host, d."decorationId", d."updatedAt" DESC
				LIMIT 500
			`) as { host: string; sourceId: string; url: string }[];
			const imports = await this.db.query('SELECT "sourceHost", "sourceId" FROM fork_avatar_decoration_import') as { sourceHost: string; sourceId: string }[];
			const imported = new Set(imports.map(row => `${row.sourceHost}\u0000${row.sourceId}`));
			const hosts = [...new Set(rows.map(row => row.host))];
			const catalogs = new Map<string, Awaited<ReturnType<typeof fetchRemoteDecorationCatalog>>>();
			await Promise.all(hosts.map(async host => {
				catalogs.set(host, await fetchRemoteDecorationCatalog(this.httpRequestService, host));
			}));

			return rows.map(row => {
				const catalog = catalogs.get(row.host)?.get(row.sourceId);
				return {
					host: row.host,
					sourceId: row.sourceId,
					url: row.url,
					name: catalog?.name ?? row.sourceId,
					description: catalog?.description ?? `Imported from ${row.host}`,
					category: catalog?.category ?? null,
					imported: imported.has(`${row.host}\u0000${row.sourceId}`),
				};
			});
		});
	}
}
