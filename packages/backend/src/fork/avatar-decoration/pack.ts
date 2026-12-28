/*
 * SPDX-FileCopyrightText: tpp57
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { Logger } from '@nestjs/common';
import { ModuleRef } from '@nestjs/core';
import type * as Redis from 'ioredis';
import type { DataSource } from 'typeorm';
import { DI } from '@/di-symbols.js';
import type { Config } from '@/config.js';
import type { MiUser } from '@/models/User.js';
import { forkFlags } from '@/fork/flags.js';
import { MiForkRemoteAvatarDecoration } from './entity.js';
import { requestForkRemoteAvatarDecorationSync } from './scheduler.js';
import { DECORATION_CACHE_TTL_SECONDS } from './sync-policy.js';

const logger = new Logger('fork:avatar-decoration');

type CachedRow = {
	decorationId: string;
	url: string;
	angle: number | null;
	flipH: boolean | null;
	offsetX: number | null;
	offsetY: number | null;
	sortOrder: number;
};

export type PackedForkAvatarDecoration = {
	id: string;
	angle?: number;
	flipH?: boolean;
	offsetX?: number;
	offsetY?: number;
	url: string;
};

function cacheKey(userId: string): string {
	return `fork-avatar-decoration:rows:${userId}`;
}

function getRedisClient(moduleRef: ModuleRef): Redis.Redis | null {
	try {
		return moduleRef.get<Redis.Redis>(DI.redis, { strict: false });
	} catch {
		return null;
	}
}

function isCachedRow(value: unknown): value is CachedRow {
	if (value === null || typeof value !== 'object' || Array.isArray(value)) return false;
	const row = value as Record<string, unknown>;
	return typeof row.decorationId === 'string'
		&& typeof row.url === 'string'
		&& typeof row.sortOrder === 'number';
}

export async function invalidateForkRemoteAvatarDecorationCache(moduleRef: ModuleRef, userId: string): Promise<void> {
	const redis = getRedisClient(moduleRef);
	if (redis == null) return;
	try {
		await redis.del(cacheKey(userId));
	} catch (err) {
		logger.warn(`failed to invalidate remote avatar decoration cache for ${userId}: ${err instanceof Error ? err.message : String(err)}`);
	}
}

export function buildProxiedDecorationUrl(mediaProxy: string, rawUrl: string): string {
	return `${mediaProxy}/image.webp?url=${encodeURIComponent(rawUrl)}&fallback=1`;
}

async function loadRows(moduleRef: ModuleRef, userId: string): Promise<{ rows: CachedRow[]; cacheHit: boolean }> {
	const redis = getRedisClient(moduleRef);
	const key = cacheKey(userId);

	if (redis != null) {
		try {
			const cached = await redis.get(key);
			if (cached != null) {
				const parsed = JSON.parse(cached) as unknown;
				if (Array.isArray(parsed) && parsed.every(isCachedRow)) {
					return { rows: parsed, cacheHit: true };
				}
			}
		} catch (err) {
			logger.warn(`failed to read remote avatar decoration cache for ${userId}: ${err instanceof Error ? err.message : String(err)}`);
		}
	}

	const db = moduleRef.get<DataSource>(DI.db, { strict: false });
	const entities = await db.getRepository(MiForkRemoteAvatarDecoration).find({
		where: { userId },
		order: { sortOrder: 'ASC' },
	});
	const rows: CachedRow[] = entities.map(row => ({
		decorationId: row.decorationId,
		url: row.url,
		angle: row.angle,
		flipH: row.flipH,
		offsetX: row.offsetX,
		offsetY: row.offsetY,
		sortOrder: row.sortOrder,
	}));

	if (redis != null) {
		try {
			await redis.set(key, JSON.stringify(rows), 'EX', DECORATION_CACHE_TTL_SECONDS);
		} catch (err) {
			logger.warn(`failed to write remote avatar decoration cache for ${userId}: ${err instanceof Error ? err.message : String(err)}`);
		}
	}

	return { rows, cacheHit: false };
}

/**
 * ユーザーのパック時に avatarDecorations を返すフック。
 * - フラグ OFF、ローカルユーザー、該当データなし: 本家と同じ値（fallback）を返す
 * - フラグ ON のリモートユーザーで fork テーブルにデータがある: それを返す（URL はメディアプロキシ経由）
 * - データがない場合は、キャッシュミス時だけオンデマンド同期を非同期にキューへ積む
 */
export function packForkAvatarDecorations(
	moduleRef: ModuleRef,
	user: Pick<MiUser, 'id' | 'host' | 'uri'>,
	fallback: () => PackedForkAvatarDecoration[] | Promise<PackedForkAvatarDecoration[]>,
): PackedForkAvatarDecoration[] | Promise<PackedForkAvatarDecoration[]> {
	if (!forkFlags.avatar_decoration_federation || user.host == null) return fallback();

	return (async (): Promise<PackedForkAvatarDecoration[]> => {
		try {
			const { rows, cacheHit } = await loadRows(moduleRef, user.id);
			if (rows.length === 0) {
				if (!cacheHit) {
					void requestForkRemoteAvatarDecorationSync(moduleRef, user).catch(err => {
						logger.warn(`failed to schedule remote avatar decoration sync for ${user.id}: ${err instanceof Error ? err.message : String(err)}`);
					});
				}
				return await fallback();
			}
			const config = moduleRef.get<Config>(DI.config, { strict: false });
			return rows.map(row => ({
				id: row.decorationId,
				angle: row.angle ?? undefined,
				flipH: row.flipH ?? undefined,
				offsetX: row.offsetX ?? undefined,
				offsetY: row.offsetY ?? undefined,
				url: buildProxiedDecorationUrl(config.mediaProxy, row.url),
			}));
		} catch (err) {
			logger.warn(`failed to load remote avatar decorations for ${user.id}: ${err instanceof Error ? err.message : String(err)}`);
			return await fallback();
		}
	})();
}
