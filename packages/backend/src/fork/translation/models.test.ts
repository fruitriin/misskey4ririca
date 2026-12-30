/*
 * SPDX-FileCopyrightText: tpp57
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { describe, expect, test, vi } from 'vitest';
import type * as Redis from 'ioredis';
import type { HttpRequestService } from '@/core/HttpRequestService.js';
import {
	fetchTranslationModels,
	FORK_TRANSLATION_MODELS_CACHE_TTL_SECONDS,
	getTranslationModels,
	translationModelsCacheKey,
} from './models.js';

function mockHttp(json: unknown) {
	const send = vi.fn().mockResolvedValue({ json: vi.fn().mockResolvedValue(json) });
	return { http: { send } as unknown as HttpRequestService, send };
}

function mockRedis(overrides: Partial<{ get: ReturnType<typeof vi.fn>; set: ReturnType<typeof vi.fn> }> = {}) {
	const redis = {
		get: vi.fn().mockResolvedValue(null),
		set: vi.fn().mockResolvedValue('OK'),
		...overrides,
	};
	return { redis: redis as unknown as Redis.Redis, ...redis };
}

describe('translation model list', () => {
	test('Gemini は generateContent 対応モデルだけを取得して名前を整える', async () => {
		const { http, send } = mockHttp({
			models: [
				{ name: 'models/gemini-3.5-flash-lite', displayName: 'Gemini 3.5 Flash Lite', supportedGenerationMethods: ['generateContent'] },
				{ name: 'models/text-embedding-004', displayName: 'Embedding', supportedGenerationMethods: ['embedContent'] },
				{ name: 'models/gemini-2.5-pro', displayName: 'Gemini 2.5 Pro', supportedGenerationMethods: ['generateContent'] },
			],
		});
		const models = await fetchTranslationModels(http, 'gemini', 'gemini-key');
		expect(models.map(m => m.id)).toEqual(['gemini-2.5-pro', 'gemini-3.5-flash-lite']);
		expect(models[1].label).toBe('gemini-3.5-flash-lite（Gemini 3.5 Flash Lite）');
		expect(send.mock.calls[0][0]).toContain('https://generativelanguage.googleapis.com/v1beta/models');
		expect(send.mock.calls[0][1].headers['x-goog-api-key']).toBe('gemini-key');
	});

	test('PLaMo は OpenAI 互換の models エンドポイントから ID を取得する', async () => {
		const { http, send } = mockHttp({
			object: 'list',
			data: [{ id: 'plamo-3.0-translate' }, { id: 'plamo-3.0-translate-trial' }],
		});
		const models = await fetchTranslationModels(http, 'plamo', 'plamo-key');
		expect(models).toEqual([
			{ id: 'plamo-3.0-translate', label: 'plamo-3.0-translate' },
			{ id: 'plamo-3.0-translate-trial', label: 'plamo-3.0-translate-trial' },
		]);
		expect(send.mock.calls[0][0]).toBe('https://api.platform.preferredai.jp/v1/models');
		expect(send.mock.calls[0][1].headers.Authorization).toBe('Bearer plamo-key');
	});

	test('キャッシュがあれば取得せずキャッシュを返す', async () => {
		const { http, send } = mockHttp({ models: [] });
		const { redis, get, set } = mockRedis({
			get: vi.fn().mockResolvedValue(JSON.stringify({ models: [{ id: 'gemini-cached', label: 'gemini-cached' }] })),
		});
		const result = await getTranslationModels(redis, http, 'gemini', 'key');
		expect(result).toEqual({ models: [{ id: 'gemini-cached', label: 'gemini-cached' }], cached: true });
		expect(get).toHaveBeenCalledWith(translationModelsCacheKey('gemini', 'key'));
		expect(send).not.toHaveBeenCalled();
		expect(set).not.toHaveBeenCalled();
	});

	test('キャッシュがなければ取得して TTL 付きで保存する', async () => {
		const { http, send } = mockHttp({ data: [{ id: 'plamo-3.0-translate' }] });
		const { redis, set } = mockRedis();
		const result = await getTranslationModels(redis, http, 'plamo', 'key');
		expect(result).toEqual({ models: [{ id: 'plamo-3.0-translate', label: 'plamo-3.0-translate' }], cached: false });
		expect(send).toHaveBeenCalledTimes(1);
		expect(set).toHaveBeenCalledWith(
			translationModelsCacheKey('plamo', 'key'),
			JSON.stringify({ models: [{ id: 'plamo-3.0-translate', label: 'plamo-3.0-translate' }] }),
			'EX',
			FORK_TRANSLATION_MODELS_CACHE_TTL_SECONDS,
		);
	});

	test('refresh 指定時はキャッシュを無視して取得し直す', async () => {
		const { http, send } = mockHttp({ data: [{ id: 'plamo-new' }] });
		const { redis, get, set } = mockRedis({
			get: vi.fn().mockResolvedValue(JSON.stringify({ models: [{ id: 'plamo-old', label: 'plamo-old' }] })),
		});
		const result = await getTranslationModels(redis, http, 'plamo', 'key', true);
		expect(result).toEqual({ models: [{ id: 'plamo-new', label: 'plamo-new' }], cached: false });
		expect(get).not.toHaveBeenCalled();
		expect(send).toHaveBeenCalledTimes(1);
		expect(set).toHaveBeenCalledTimes(1);
	});

	test('Redis 障害時も取得結果を返す', async () => {
		const { http } = mockHttp({ data: [{ id: 'plamo-3.0-translate' }] });
		const { redis } = mockRedis({
			get: vi.fn().mockRejectedValue(new Error('redis down')),
			set: vi.fn().mockRejectedValue(new Error('redis down')),
		});
		const result = await getTranslationModels(redis, http, 'plamo', 'key');
		expect(result.models.map(m => m.id)).toEqual(['plamo-3.0-translate']);
		expect(result.cached).toBe(false);
	});

	test('モデル一覧が空の場合はエラーにする', async () => {
		const { http } = mockHttp({ models: [] });
		await expect(fetchTranslationModels(http, 'gemini', 'key')).rejects.toThrow('No translation models were returned');
	});
});
