/*
 * SPDX-FileCopyrightText: tpp57
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { Inject, Injectable, Logger } from '@nestjs/common';
import type { DataSource } from 'typeorm';
import type * as Redis from 'ioredis';
import { Endpoint } from '@/server/api/endpoint-base.js';
import { DI } from '@/di-symbols.js';
import { buildReactionStats, type ReactionStatsRawRow, type ReactionStatsSnapshot } from './compute.js';

const CACHE_TTL_MS = 60 * 60 * 1000;
const CACHE_REDIS_TTL_SECONDS = 24 * 60 * 60;
const REFRESH_LOCK_MS = 60 * 1000;

export const meta = {
	forkFlag: 'reaction_stats',
	tags: ['account'],

	requireCredential: true,
	kind: 'read:account',

	limit: {
		duration: 60 * 1000,
		max: 60,
	},

	description: 'Get reaction statistics for the authenticated user or the whole instance.',

	res: {
		type: 'object',
		optional: false,
		nullable: false,
		properties: {
			scope: { type: 'string', enum: ['user', 'site'], optional: false, nullable: false },
			generatedAt: { type: 'string', optional: false, nullable: false },
			totalCount: { type: 'integer', optional: false, nullable: false },
			uniqueCount: { type: 'integer', optional: false, nullable: false },
			hiddenTypesCount: { type: 'integer', optional: false, nullable: false },
			items: {
				type: 'array',
				optional: false,
				nullable: false,
				items: {
					type: 'object',
					optional: false,
					nullable: false,
					properties: {
						rank: { type: 'integer', optional: false, nullable: false },
						reaction: { type: 'string', optional: false, nullable: false },
						count: { type: 'integer', optional: false, nullable: false },
						percentage: { type: 'number', optional: false, nullable: false },
					},
				},
			},
		},
	},
} as const;

export const paramDef = {
	type: 'object',
	properties: {
		scope: { type: 'string', enum: ['user', 'site'], default: 'user' },
		limit: { type: 'integer', minimum: 1, maximum: 50, default: 20 },
		offset: { type: 'integer', minimum: 0, default: 0 },
	},
	required: [],
} as const;

@Injectable()
export default class extends Endpoint<typeof meta, typeof paramDef> { // eslint-disable-line import/no-default-export
	private logger = new Logger('fork:reaction-stats');

	constructor(
		@Inject(DI.db)
		private db: DataSource,

		@Inject(DI.redis)
		private redisClient: Redis.Redis,
	) {
		super(meta, paramDef, async (ps, me) => {
			const scope = ps.scope === 'site' ? 'site' : 'user';
			const cacheKey = scope === 'site' ? 'fork:reaction-stats:v1:site' : `fork:reaction-stats:v1:user:${me.id}`;
			let snapshot = await this.readCache(cacheKey);
			if (snapshot == null) {
				snapshot = await this.refresh(scope, me.id, cacheKey);
			} else if (Date.now() - Date.parse(snapshot.generatedAt) >= CACHE_TTL_MS) {
				void this.refreshInBackground(scope, me.id, cacheKey);
			}
			if (snapshot == null) {
				snapshot = { generatedAt: new Date().toISOString(), totalCount: 0, uniqueCount: 0, items: [] };
			}
			const requestedItems = snapshot.items.slice(ps.offset, ps.offset + ps.limit);
			return {
				scope,
				generatedAt: snapshot.generatedAt,
				totalCount: snapshot.totalCount,
				uniqueCount: snapshot.uniqueCount,
				items: requestedItems,
				hiddenTypesCount: Math.max(snapshot.uniqueCount - ps.offset - requestedItems.length, 0),
			};
		});
	}

	private async readCache(key: string): Promise<ReactionStatsSnapshot | null> {
		try {
			const raw = await this.redisClient.get(key);
			if (raw == null) return null;
			const parsed = JSON.parse(raw) as Partial<ReactionStatsSnapshot>;
			if (typeof parsed.generatedAt !== 'string' || !Array.isArray(parsed.items)) return null;
			return parsed as ReactionStatsSnapshot;
		} catch {
			return null;
		}
	}

	private async writeCache(key: string, snapshot: ReactionStatsSnapshot): Promise<void> {
		try {
			await this.redisClient.set(key, JSON.stringify(snapshot), 'EX', CACHE_REDIS_TTL_SECONDS);
		} catch (err) {
			this.logger.warn(`failed to write reaction stats cache: ${err instanceof Error ? err.message : String(err)}`);
		}
	}

	private async refresh(scope: 'user' | 'site', userId: string, cacheKey: string): Promise<ReactionStatsSnapshot | null> {
		try {
			const snapshot = await this.compute(scope, userId);
			await this.writeCache(cacheKey, snapshot);
			return snapshot;
		} catch (err) {
			this.logger.warn(`failed to compute reaction stats: ${err instanceof Error ? err.message : String(err)}`);
			return null;
		}
	}

	private async refreshInBackground(scope: 'user' | 'site', userId: string, cacheKey: string): Promise<void> {
		try {
			const lockKey = `${cacheKey}:refresh-lock`;
			const acquired = await this.redisClient.set(lockKey, '1', 'PX', REFRESH_LOCK_MS, 'NX');
			if (acquired !== 'OK') return;
			try {
				const snapshot = await this.compute(scope, userId);
				await this.writeCache(cacheKey, snapshot);
			} finally {
				await this.redisClient.del(lockKey).catch(() => undefined);
			}
		} catch (err) {
			this.logger.warn(`failed to refresh reaction stats in background: ${err instanceof Error ? err.message : String(err)}`);
		}
	}

	private async compute(scope: 'user' | 'site', userId: string): Promise<ReactionStatsSnapshot> {
		let rows: ReactionStatsRawRow[];
		if (scope === 'site') {
			rows = await this.db.query(`
				SELECT normalized AS reaction, COUNT(*)::int AS count
				FROM (
					SELECT CASE
						WHEN nr.reaction ~ '^:[^:@]+(@[^:]*)?:$' THEN ':' || substring(nr.reaction from '^:([^:@]+)') || ':'
						ELSE nr.reaction
					END AS normalized
					FROM note_reaction nr
					INNER JOIN note n ON n.id = nr."noteId"
					WHERE n.visibility IN ('public', 'home')
				) grouped
				GROUP BY normalized
				ORDER BY count DESC, normalized ASC
			`) as ReactionStatsRawRow[];
		} else {
			rows = await this.db.query(`
				SELECT reaction, COUNT(*)::int AS count
				FROM note_reaction
				WHERE "userId" = $1
				GROUP BY reaction
			`, [userId]) as ReactionStatsRawRow[];
		}
		return buildReactionStats(rows);
	}
}
