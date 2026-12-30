/*
 * SPDX-FileCopyrightText: tpp57
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { describe, expect, test, vi } from 'vitest';
import type { HttpRequestService } from '@/core/HttpRequestService.js';
import { StatusError } from '@/misc/status-error.js';
import type { MiForkTranslationConfig } from './entity.js';
import { ForkTranslationProviderError } from './errors.js';
import {
	getActiveTranslationProvider,
	isTranslationProviderConfigured,
	packTranslationConfig,
} from './config.js';
import {
	mapAzureTargetLang,
	mapDeepLTargetLang,
	mapGeminiTargetLang,
	mapPlaMoTargetLang,
	translateTextWithProvider,
} from './providers.js';

function config(overrides: Partial<MiForkTranslationConfig> = {}): MiForkTranslationConfig {
	return {
		id: 'default',
		activeProvider: 'azure',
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

function mockHttp(json: unknown) {
	const send = vi.fn().mockResolvedValue({ json: vi.fn().mockResolvedValue(json) });
	return {
		http: { send } as unknown as HttpRequestService,
		send,
	};
}

describe('translation language mapping', () => {
	test('DeepL は既存の変換を維持する', () => {
		expect(mapDeepLTargetLang('ja-JP')).toBe('ja');
		expect(mapDeepLTargetLang('zh-TW')).toBe('ZH-HANT');
		expect(mapDeepLTargetLang('zh-CN')).toBe('zh');
	});

	test('Azure', () => {
		expect(mapAzureTargetLang('ja-JP')).toBe('ja');
		expect(mapAzureTargetLang('zh-TW')).toBe('zh-Hant');
		expect(mapAzureTargetLang('zh-CN')).toBe('zh-Hans');
	});

	test('PLaMo', () => {
		expect(mapPlaMoTargetLang('ja-JP')).toBe('ja');
		expect(mapPlaMoTargetLang('zh-TW')).toBe('zh-hant');
		expect(mapPlaMoTargetLang('zh-CN')).toBe('zh-hans');
	});

	test('Gemini', () => {
		expect(mapGeminiTargetLang('en-US')).toBe('en');
		expect(mapGeminiTargetLang('zh-TW')).toBe('zh-TW');
		expect(mapGeminiTargetLang('zh-CN')).toBe('zh-CN');
	});
});

describe('translation config', () => {
	test('未設定時は DeepL を使い、空の設定は未設定扱い', () => {
		expect(getActiveTranslationProvider(null)).toBe('deepl');
		expect(isTranslationProviderConfigured('deepl', config(), { deeplAuthKey: 'x' })).toBe(true);
		expect(isTranslationProviderConfigured('deepl', config(), { deeplAuthKey: null })).toBe(false);
		expect(isTranslationProviderConfigured('azure', config({ azureApiKey: ' ' }), { deeplAuthKey: null })).toBe(false);
		expect(isTranslationProviderConfigured('plamo', config(), { deeplAuthKey: null })).toBe(true);
		expect(isTranslationProviderConfigured('gemini', config(), { deeplAuthKey: null })).toBe(true);
	});

	test('既定値を補完して返す', () => {
		expect(packTranslationConfig(null)).toMatchObject({
			activeProvider: 'deepl',
			plamoModel: 'plamo-3.0-translate',
			geminiModel: 'gemini-3.5-flash-lite',
		});
	});
});

describe('translation providers', () => {
	test('DeepL リクエスト', async () => {
		const { http, send } = mockHttp({ translations: [{ detected_source_language: 'JA', text: 'hello' }] });
		const result = await translateTextWithProvider('deepl', {
			httpRequestService: http,
			meta: { deeplAuthKey: 'deepl-key', deeplIsPro: false },
			text: 'こんにちは',
			targetLang: 'en-US',
			config: null,
		});
		expect(result).toEqual({ sourceLang: 'JA', text: 'hello' });
		expect(send.mock.calls[0][0]).toBe('https://api-free.deepl.com/v2/translate');
		expect(send.mock.calls[0][1].headers.Authorization).toBe('DeepL-Auth-Key deepl-key');
		expect(send.mock.calls[0][1].body).toContain('target_lang=en');
	});

	test('Azure リクエスト', async () => {
		const { http, send } = mockHttp([{
			detectedLanguage: { language: 'ja' },
			translations: [{ text: 'Hello', to: 'en' }],
		}]);
		const result = await translateTextWithProvider('azure', {
			httpRequestService: http,
			meta: { deeplAuthKey: null, deeplIsPro: false },
			text: 'こんにちは',
			targetLang: 'en-US',
			config: config(),
		});
		expect(result).toEqual({ sourceLang: 'ja', text: 'Hello' });
		expect(send.mock.calls[0][0]).toContain('api-version=3.0&to=en');
		expect(send.mock.calls[0][1].headers['Ocp-Apim-Subscription-Key']).toBe('azure-key');
		expect(send.mock.calls[0][1].headers['Ocp-Apim-Subscription-Region']).toBe('japaneast');
		expect(JSON.parse(send.mock.calls[0][1].body)).toEqual([{ Text: 'こんにちは' }]);
	});

	test('PLaMo リクエスト（有料・トライアル両対応）', async () => {
		const { http, send } = mockHttp({ choices: [{ message: { content: 'Hello' } }] });
		const result = await translateTextWithProvider('plamo', {
			httpRequestService: http,
			meta: { deeplAuthKey: null, deeplIsPro: false },
			text: 'こんにちは',
			targetLang: 'en',
			config: config({ plamoModel: 'plamo-3.0-translate-trial' }),
		});
		expect(result).toEqual({ sourceLang: 'auto', text: 'Hello' });
		const [url, options] = send.mock.calls[0];
		expect(url).toBe('https://api.platform.preferredai.jp/v1/chat/completions');
		expect(options.headers.Authorization).toBe('Bearer plamo-key');
		expect(JSON.parse(options.body)).toMatchObject({
			model: 'plamo-3.0-translate-trial',
			messages: [{ role: 'user', content: 'こんにちは' }],
			chat_template_kwargs: { target_lang: 'en' },
		});
	});

	test('Gemini リクエストと JSON 応答の解析', async () => {
		const { http, send } = mockHttp({
			candidates: [{
				content: {
					parts: [{ text: JSON.stringify({ sourceLang: 'ja', translation: 'Hello' }) }],
				},
			}],
		});
		const result = await translateTextWithProvider('gemini', {
			httpRequestService: http,
			meta: { deeplAuthKey: null, deeplIsPro: false },
			text: 'こんにちは',
			targetLang: 'en-US',
			config: config({ geminiModel: 'gemini-3.5-flash-lite' }),
		});
		expect(result).toEqual({ sourceLang: 'ja', text: 'Hello' });
		const [url, options] = send.mock.calls[0];
		expect(url).toBe('https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent');
		expect(options.headers['x-goog-api-key']).toBe('gemini-key');
		expect(JSON.parse(options.body).generationConfig.responseMimeType).toBe('application/json');
	});

	test('プロバイダのレート制限・枠切れは専用エラーに分類する', async () => {
		const { http, send } = mockHttp({});
		send.mockRejectedValueOnce(new StatusError('429 Too Many Requests', 429, 'Too Many Requests'));
		await expect(translateTextWithProvider('gemini', {
			httpRequestService: http,
			meta: { deeplAuthKey: null, deeplIsPro: false },
			text: 'こんにちは',
			targetLang: 'en-US',
			config: config(),
		})).rejects.toMatchObject({
			name: 'ForkTranslationProviderError',
			kind: 'rateLimited',
			statusCode: 429,
		});

		send.mockRejectedValueOnce(new StatusError('503 Service Unavailable', 503, 'Service Unavailable'));
		const error = await translateTextWithProvider('azure', {
			httpRequestService: http,
			meta: { deeplAuthKey: null, deeplIsPro: false },
			text: 'こんにちは',
			targetLang: 'en-US',
			config: config(),
		}).catch(err => err);
		expect(error).toBeInstanceOf(ForkTranslationProviderError);
		expect(error).toMatchObject({ kind: 'unavailable', statusCode: 503 });
	});

	test('Gemini の JSON 外応答は本文をそのまま返す', async () => {
		const { http } = mockHttp({
			candidates: [{ content: { parts: [{ text: 'Hello' }] } }],
		});
		const result = await translateTextWithProvider('gemini', {
			httpRequestService: http,
			meta: { deeplAuthKey: null, deeplIsPro: false },
			text: 'こんにちは',
			targetLang: 'en-US',
			config: config(),
		});
		expect(result).toEqual({ sourceLang: 'auto', text: 'Hello' });
	});
});
