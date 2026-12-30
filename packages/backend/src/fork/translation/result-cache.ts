/*
 * SPDX-FileCopyrightText: tpp57
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { createHash } from 'node:crypto';
import type * as Redis from 'ioredis';
import {
	DEFAULT_GEMINI_MODEL,
	DEFAULT_PLAMO_MODEL,
	type TranslationProvider,
} from './config.js';
import type { MiForkTranslationConfig } from './entity.js';
import type { ForkTranslationResult } from './providers.js';
import {
	mapAzureTargetLang,
	mapDeepLTargetLang,
	mapGeminiTargetLang,
	mapPlaMoTargetLang,
} from './providers.js';

export const FORK_TRANSLATION_RESULT_CACHE_TTL_SECONDS = 30 * 24 * 60 * 60;

export type ForkTranslationResultCacheInput = {
	provider: TranslationProvider;
	config: MiForkTranslationConfig | null;
	targetLang: string;
	text: string;
};

function providerModel(provider: TranslationProvider, config: MiForkTranslationConfig | null): string {
	if (provider === 'plamo') return config?.plamoModel?.trim() || DEFAULT_PLAMO_MODEL;
	if (provider === 'gemini') return config?.geminiModel?.trim() || DEFAULT_GEMINI_MODEL;
	return '';
}

function mapTargetLang(provider: TranslationProvider, targetLang: string): string {
	switch (provider) {
		case 'deepl': return mapDeepLTargetLang(targetLang);
		case 'azure': return mapAzureTargetLang(targetLang);
		case 'plamo': return mapPlaMoTargetLang(targetLang);
		case 'gemini': return mapGeminiTargetLang(targetLang);
	}
}

export function translationResultCacheKey(input: ForkTranslationResultCacheInput): string {
	const payload = JSON.stringify([
		input.provider,
		providerModel(input.provider, input.config),
		mapTargetLang(input.provider, input.targetLang),
		input.text,
	]);
	const digest = createHash('sha256').update(payload).digest('hex');
	return `fork:translation-result:${digest}`;
}

export async function getCachedForkTranslationResult(
	redis: Redis.Redis,
	input: ForkTranslationResultCacheInput,
): Promise<ForkTranslationResult | null> {
	try {
		const raw = await redis.get(translationResultCacheKey(input));
		if (raw == null) return null;
		const parsed = JSON.parse(raw) as { sourceLang?: unknown; text?: unknown };
		if (typeof parsed?.text !== 'string' || typeof parsed?.sourceLang !== 'string') return null;
		return { sourceLang: parsed.sourceLang, text: parsed.text };
	} catch {
		return null;
	}
}

export async function cacheForkTranslationResult(
	redis: Redis.Redis,
	input: ForkTranslationResultCacheInput,
	result: ForkTranslationResult,
): Promise<void> {
	try {
		await redis.set(
			translationResultCacheKey(input),
			JSON.stringify({ sourceLang: result.sourceLang, text: result.text }),
			'EX',
			FORK_TRANSLATION_RESULT_CACHE_TTL_SECONDS,
		);
	} catch {
		// キャッシュ書き込み失敗でも翻訳結果は返す
	}
}
