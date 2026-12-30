/*
 * SPDX-FileCopyrightText: tpp57
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { createHash } from 'node:crypto';
import type * as Redis from 'ioredis';
import type { HttpRequestService } from '@/core/HttpRequestService.js';

export type TranslationModel = {
	id: string;
	label: string;
};

export const FORK_TRANSLATION_MODELS_CACHE_TTL_SECONDS = 60 * 60;

type GeminiModel = {
	name?: unknown;
	displayName?: unknown;
	supportedGenerationMethods?: unknown;
};

type GeminiModelsResponse = {
	models?: GeminiModel[];
	nextPageToken?: unknown;
};

type OpenAiModel = {
	id?: unknown;
};

type OpenAiModelsResponse = {
	data?: OpenAiModel[];
};

function normalizeModelId(raw: unknown): string | null {
	if (typeof raw !== 'string') return null;
	const id = raw.trim();
	if (id === '' || id.length > 256) return null;
	return id;
}

function normalizeModels(models: unknown): TranslationModel[] {
	if (!Array.isArray(models)) return [];
	const seen = new Set<string>();
	const normalized: TranslationModel[] = [];
	for (const raw of models) {
		if (raw == null || typeof raw !== 'object') continue;
		const item = raw as { id?: unknown; label?: unknown };
		const id = normalizeModelId(item.id);
		if (id == null || seen.has(id)) continue;
		seen.add(id);
		const label = typeof item.label === 'string' && item.label.trim() !== '' ? item.label.trim().slice(0, 256) : id;
		normalized.push({ id, label });
	}
	return normalized;
}

async function fetchGeminiModels(http: HttpRequestService, apiKey: string): Promise<TranslationModel[]> {
	const models: TranslationModel[] = [];
	const seen = new Set<string>();
	let pageToken: string | null = null;

	for (let page = 0; page < 5; page++) {
		const url = new URL('https://generativelanguage.googleapis.com/v1beta/models');
		url.searchParams.set('pageSize', '1000');
		if (pageToken != null) url.searchParams.set('pageToken', pageToken);
		const res = await http.send(url.toString(), {
			method: 'GET',
			headers: {
				'x-goog-api-key': apiKey,
				Accept: 'application/json',
			},
			timeout: 15000,
			size: 4 * 1024 * 1024,
		});
		const json = await res.json() as GeminiModelsResponse;
		const pageModels = Array.isArray(json.models) ? json.models : [];
		for (const raw of pageModels) {
			const fullName = normalizeModelId(raw.name);
			if (fullName == null) continue;
			const methods = Array.isArray(raw.supportedGenerationMethods)
				? raw.supportedGenerationMethods.filter((method): method is string => typeof method === 'string')
				: null;
			if (methods != null && !methods.includes('generateContent')) continue;
			const id = fullName.startsWith('models/') ? fullName.slice('models/'.length) : fullName;
			if (id === '' || seen.has(id)) continue;
			seen.add(id);
			const displayName = typeof raw.displayName === 'string' && raw.displayName.trim() !== '' ? raw.displayName.trim() : null;
			models.push({
				id,
				label: displayName != null && displayName !== id ? `${id}（${displayName}）` : id,
			});
		}

		const nextToken = typeof json.nextPageToken === 'string' && json.nextPageToken !== '' ? json.nextPageToken : null;
		if (nextToken == null || nextToken === pageToken) break;
		pageToken = nextToken;
	}

	models.sort((a, b) => a.id.localeCompare(b.id));
	return models;
}

async function fetchPlaMoModels(http: HttpRequestService, apiKey: string): Promise<TranslationModel[]> {
	const res = await http.send('https://api.platform.preferredai.jp/v1/models', {
		method: 'GET',
		headers: {
			Authorization: `Bearer ${apiKey}`,
			Accept: 'application/json',
		},
		timeout: 15000,
		size: 2 * 1024 * 1024,
	});
	const json = await res.json() as OpenAiModelsResponse;
	const rows = Array.isArray(json.data) ? json.data : [];
	const models: TranslationModel[] = [];
	const seen = new Set<string>();
	for (const row of rows) {
		const id = normalizeModelId(row.id);
		if (id == null || seen.has(id)) continue;
		seen.add(id);
		models.push({ id, label: id });
	}
	models.sort((a, b) => a.id.localeCompare(b.id));
	return models;
}

export async function fetchTranslationModels(
	http: HttpRequestService,
	provider: 'plamo' | 'gemini',
	apiKey: string,
): Promise<TranslationModel[]> {
	const models = provider === 'gemini'
		? await fetchGeminiModels(http, apiKey)
		: await fetchPlaMoModels(http, apiKey);
	if (models.length === 0) throw new Error('No translation models were returned');
	return models;
}

export function translationModelsCacheKey(provider: 'plamo' | 'gemini', apiKey: string): string {
	const keyHash = createHash('sha256').update(apiKey).digest('hex').slice(0, 32);
	return `fork:translation-models:${provider}:${keyHash}`;
}

export async function getTranslationModels(
	redis: Redis.Redis,
	http: HttpRequestService,
	provider: 'plamo' | 'gemini',
	apiKey: string,
	refresh = false,
): Promise<{ models: TranslationModel[]; cached: boolean }> {
	const cacheKey = translationModelsCacheKey(provider, apiKey);

	if (!refresh) {
		try {
			const raw = await redis.get(cacheKey);
			if (raw != null) {
				const parsed = JSON.parse(raw) as { models?: unknown };
				const cachedModels = normalizeModels(parsed.models);
				if (cachedModels.length > 0) return { models: cachedModels, cached: true };
			}
		} catch {
			// キャッシュ読み取り失敗時は取得し直す
		}
	}

	const models = await fetchTranslationModels(http, provider, apiKey);
	try {
		await redis.set(cacheKey, JSON.stringify({ models }), 'EX', FORK_TRANSLATION_MODELS_CACHE_TTL_SECONDS);
	} catch {
		// キャッシュ書き込み失敗でも取得結果は返す
	}
	return { models, cached: false };
}
