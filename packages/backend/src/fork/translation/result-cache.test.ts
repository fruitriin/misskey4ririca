/*
 * SPDX-FileCopyrightText: tpp57
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { describe, expect, test, vi } from 'vitest';
import type * as Redis from 'ioredis';
import type { MiForkTranslationConfig } from './entity.js';
import {
	cacheForkTranslationResult,
	FORK_TRANSLATION_RESULT_CACHE_TTL_SECONDS,
	getCachedForkTranslationResult,
	translationResultCacheKey,
} from './result-cache.js';

function config(overrides: Partial<MiForkTranslationConfig> = {}): MiForkTranslationConfig {
	return {
		id: 'default',
		activeProvider: 'gemini',
		azureApiKey: 'azure-key',
		azureRegion: 'japaneast',
		plamoApiKey: 'plamo-key',
		plamoModel: 'plamo-3.0-translate',
		geminiApiKey: 'gemini-key',
		geminiModel: 'gemini-3.5-flash-lite',
		updatedAt: new Date(),
		...overrides,
	};
}

function mockRedis(overrides: Partial<{ get: ReturnType<typeof vi.fn>; set: ReturnType<typeof vi.fn> }> = {}) {
	const redis = {
		get: vi.fn().mockResolvedValue(null),
		set: vi.fn().mockResolvedValue('OK'),
		...overrides,
	};
	return { redis: redis as unknown as Redis.Redis, ...redis };
}

describe('translation result cache', () => {
	test('プロバイダ・モデル・翻訳先・本文でキーを作る', () => {
		const base = { provider: 'gemini' as const, config: config(), targetLang: 'ja-JP', text: 'Hello' };
		const key = translationResultCacheKey(base);
		expect(key).toMatch(/^fork:translation-result:[0-9a-f]{64}$/);
		expect(translationResultCacheKey({ ...base, text: 'Hello!' })).not.toBe(key);
		expect(translationResultCacheKey({ ...base, targetLang: 'en-US' })).not.toBe(key);
		expect(translationResultCacheKey({ ...base, config: config({ geminiModel: 'gemini-other' }) })).not.toBe(key);
		expect(translationResultCacheKey({ ...base, provider: 'plamo', config: config({ plamoModel: 'plamo-3.0-translate-trial' }) })).not.toBe(key);
	});

	test('キャッシュヒット時は保存済みの翻訳結果を返す', async () => {
		const input = { provider: 'gemini' as const, config: config(), targetLang: 'ja-JP', text: 'Hello' };
		const { redis, get } = mockRedis({
			get: vi.fn().mockResolvedValue(JSON.stringify({ sourceLang: 'en', text: 'こんにちは' })),
		});
		await expect(getCachedForkTranslationResult(redis, input)).resolves.toEqual({ sourceLang: 'en', text: 'こんにちは' });
		expect(get).toHaveBeenCalledWith(translationResultCacheKey(input));
	});

	test('破損・不正なキャッシュは無視する', async () => {
		const input = { provider: 'gemini' as const, config: config(), targetLang: 'ja-JP', text: 'Hello' };
		const { redis } = mockRedis({ get: vi.fn().mockResolvedValue('not-json') });
		await expect(getCachedForkTranslationResult(redis, input)).resolves.toBeNull();
	});

	test('Redis 障害時はキャッシュなしで続行する', async () => {
		const input = { provider: 'gemini' as const, config: config(), targetLang: 'ja-JP', text: 'Hello' };
		const { redis } = mockRedis({
			get: vi.fn().mockRejectedValue(new Error('redis down')),
			set: vi.fn().mockRejectedValue(new Error('redis down')),
		});
		await expect(getCachedForkTranslationResult(redis, input)).resolves.toBeNull();
		await expect(cacheForkTranslationResult(redis, input, { sourceLang: 'en', text: 'こんにちは' })).resolves.toBeUndefined();
	});

	test('翻訳結果を TTL 付きで保存する', async () => {
		const input = { provider: 'gemini' as const, config: config(), targetLang: 'ja-JP', text: 'Hello' };
		const { redis, set } = mockRedis();
		await cacheForkTranslationResult(redis, input, { sourceLang: 'en', text: 'こんにちは' });
		expect(set).toHaveBeenCalledWith(
			translationResultCacheKey(input),
			JSON.stringify({ sourceLang: 'en', text: 'こんにちは' }),
			'EX',
			FORK_TRANSLATION_RESULT_CACHE_TTL_SECONDS,
		);
	});
});
