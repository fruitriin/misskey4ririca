/*
 * SPDX-FileCopyrightText: tpp57
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { describe, expect, test, vi } from 'vitest';
import type * as Redis from 'ioredis';
import { consumeForkTranslationRateLimit, FORK_TRANSLATION_HOURLY_LIMIT } from './rate-limit.js';

function mockRedis(overrides: Partial<{ incr: ReturnType<typeof vi.fn>; expire: ReturnType<typeof vi.fn>; ttl: ReturnType<typeof vi.fn> }> = {}) {
	const redis = {
		incr: vi.fn().mockResolvedValue(1),
		expire: vi.fn().mockResolvedValue(1),
		ttl: vi.fn().mockResolvedValue(3600),
		...overrides,
	};
	return { redis: redis as unknown as Redis.Redis, ...redis };
}

describe('fork translation rate limit', () => {
	test('上限以内は許可し、最初のリクエストで有効期限を設定する', async () => {
		const { redis, incr, expire } = mockRedis({ incr: vi.fn().mockResolvedValue(1) });
		await expect(consumeForkTranslationRateLimit(redis, 'u1')).resolves.toEqual({ allowed: true, retryAfterSeconds: 0 });
		expect(incr).toHaveBeenCalledWith('fork:translation-rate:u1');
		expect(expire).toHaveBeenCalledWith('fork:translation-rate:u1', 3600);
	});

	test('上限超過時は拒否し、残り時間を返す', async () => {
		const { redis } = mockRedis({
			incr: vi.fn().mockResolvedValue(FORK_TRANSLATION_HOURLY_LIMIT + 1),
			ttl: vi.fn().mockResolvedValue(1234),
		});
		await expect(consumeForkTranslationRateLimit(redis, 'u2')).resolves.toEqual({ allowed: false, retryAfterSeconds: 1234 });
	});

	test('TTL が取得できない場合はウィンドウ秒数にフォールバックする', async () => {
		const { redis } = mockRedis({
			incr: vi.fn().mockResolvedValue(FORK_TRANSLATION_HOURLY_LIMIT + 1),
			ttl: vi.fn().mockResolvedValue(-1),
		});
		await expect(consumeForkTranslationRateLimit(redis, 'u3')).resolves.toEqual({ allowed: false, retryAfterSeconds: 3600 });
	});

	test('Redis 障害時はフェイルオープンする', async () => {
		const { redis } = mockRedis({ incr: vi.fn().mockRejectedValue(new Error('redis down')) });
		await expect(consumeForkTranslationRateLimit(redis, 'u4')).resolves.toEqual({ allowed: true, retryAfterSeconds: 0 });
	});
});
