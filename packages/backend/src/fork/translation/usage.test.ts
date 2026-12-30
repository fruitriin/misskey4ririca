/*
 * SPDX-FileCopyrightText: tpp57
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { describe, expect, test, vi } from 'vitest';
import type * as Redis from 'ioredis';
import { getForkTranslationUsage, jstDateKey, recordForkTranslationUsage, usageCacheKey } from './usage.js';

function mockRedis(overrides: Partial<{ hincrby: ReturnType<typeof vi.fn>; expire: ReturnType<typeof vi.fn>; hgetall: ReturnType<typeof vi.fn> }> = {}) {
	const redis = {
		hincrby: vi.fn().mockResolvedValue(1),
		expire: vi.fn().mockResolvedValue(1),
		hgetall: vi.fn().mockResolvedValue({}),
		...overrides,
	};
	return { redis: redis as unknown as Redis.Redis, ...redis };
}

describe('translation usage', () => {
	test('JST の日付キーを作る', () => {
		expect(jstDateKey(new Date('2026-12-29T14:59:59Z'))).toBe('2026-12-29');
		expect(jstDateKey(new Date('2026-12-29T15:00:00Z'))).toBe('2026-12-30');
	});

	test('成功した翻訳をプロバイダ別に記録する', async () => {
		const { redis, hincrby, expire } = mockRedis();
		await recordForkTranslationUsage(redis, 'azure', 12, new Date('2026-12-29T15:00:00Z'));
		const key = usageCacheKey('2026-12-30');
		expect(hincrby).toHaveBeenCalledWith(key, 'azure:requests', 1);
		expect(hincrby).toHaveBeenCalledWith(key, 'azure:characters', 12);
		expect(hincrby).toHaveBeenCalledWith(key, 'total:requests', 1);
		expect(hincrby).toHaveBeenCalledWith(key, 'total:characters', 12);
		expect(expire).toHaveBeenCalledWith(key, 90 * 24 * 60 * 60);
	});

	test('直近7日分の利用状況とプロバイダ合計を集計する', async () => {
		const { redis } = mockRedis({
			hgetall: vi.fn().mockImplementation(async (key: string) => {
				if (key.endsWith('2026-12-30')) {
					return {
						'azure:requests': '2',
						'azure:characters': '120',
						'plamo:requests': '1',
						'plamo:characters': '30',
						'total:requests': '3',
						'total:characters': '150',
					};
				}
				if (key.endsWith('2026-12-29')) {
					return { 'azure:requests': '1', 'azure:characters': '50' };
				}
				return {};
			}),
		});
		const result = await getForkTranslationUsage(redis, 7, new Date('2026-12-30T03:00:00Z'));
		expect(result.days).toHaveLength(7);
		expect(result.days[6]).toMatchObject({
			date: '2026-12-30',
			requests: 3,
			characters: 150,
			providers: {
				azure: { requests: 2, characters: 120 },
				plamo: { requests: 1, characters: 30 },
			},
		});
		expect(result.days[5]).toMatchObject({
			date: '2026-12-29',
			requests: 1,
			characters: 50,
		});
		expect(result.total).toEqual({ requests: 4, characters: 200 });
		expect(result.providers.find(p => p.provider === 'azure')).toEqual({ provider: 'azure', requests: 3, characters: 170 });
		expect(result.providers.find(p => p.provider === 'gemini')).toEqual({ provider: 'gemini', requests: 0, characters: 0 });
	});

	test('Redis 障害時は0埋めで返す', async () => {
		const { redis } = mockRedis({ hgetall: vi.fn().mockRejectedValue(new Error('redis down')) });
		const result = await getForkTranslationUsage(redis, 7, new Date('2026-12-30T03:00:00Z'));
		expect(result.days).toHaveLength(7);
		expect(result.total).toEqual({ requests: 0, characters: 0 });
	});
});
