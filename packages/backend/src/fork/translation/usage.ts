/*
 * SPDX-FileCopyrightText: tpp57
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import type * as Redis from 'ioredis';
import { TRANSLATION_PROVIDERS, type TranslationProvider } from './config.js';

export const FORK_TRANSLATION_USAGE_DAYS = 7;
const FORK_TRANSLATION_USAGE_TTL_SECONDS = 90 * 24 * 60 * 60;
const JST_OFFSET_MS = 9 * 60 * 60 * 1000;

export type ForkTranslationUsageCount = {
	requests: number;
	characters: number;
};

export type ForkTranslationUsageDay = ForkTranslationUsageCount & {
	date: string;
	providers: Record<TranslationProvider, ForkTranslationUsageCount>;
};

export type ForkTranslationUsageResponse = {
	days: ForkTranslationUsageDay[];
	total: ForkTranslationUsageCount;
	providers: (ForkTranslationUsageCount & { provider: TranslationProvider })[];
};

function emptyProviderCounts(): Record<TranslationProvider, ForkTranslationUsageCount> {
	return Object.fromEntries(
		TRANSLATION_PROVIDERS.map(provider => [provider, { requests: 0, characters: 0 }]),
	) as Record<TranslationProvider, ForkTranslationUsageCount>;
}

export function jstDateKey(date = new Date()): string {
	return new Date(date.getTime() + JST_OFFSET_MS).toISOString().slice(0, 10);
}

export function usageCacheKey(dateKey: string): string {
	return `fork:translation-usage:${dateKey}`;
}

function parseCount(raw: string | undefined): number {
	if (raw == null) return 0;
	const value = Number(raw);
	return Number.isFinite(value) && value > 0 ? Math.floor(value) : 0;
}

export async function recordForkTranslationUsage(
	redis: Redis.Redis,
	provider: TranslationProvider,
	characters: number,
	date = new Date(),
): Promise<void> {
	const key = usageCacheKey(jstDateKey(date));
	const count = Math.max(0, Math.floor(characters));
	try {
		await redis.hincrby(key, `${provider}:requests`, 1);
		await redis.hincrby(key, `${provider}:characters`, count);
		await redis.hincrby(key, 'total:requests', 1);
		await redis.hincrby(key, 'total:characters', count);
		await redis.expire(key, FORK_TRANSLATION_USAGE_TTL_SECONDS);
	} catch {
		// 使用量記録の失敗で翻訳自体を止めない
	}
}

export async function getForkTranslationUsage(
	redis: Redis.Redis,
	days = FORK_TRANSLATION_USAGE_DAYS,
	now = new Date(),
): Promise<ForkTranslationUsageResponse> {
	const dayCount = Math.max(1, Math.min(31, Math.floor(days)));
	const dates: string[] = [];
	for (let i = dayCount - 1; i >= 0; i--) {
		dates.push(jstDateKey(new Date(now.getTime() - i * 24 * 60 * 60 * 1000)));
	}

	const dayRows: ForkTranslationUsageDay[] = await Promise.all(dates.map(async date => {
		let fields: Record<string, string> = {};
		try {
			fields = await redis.hgetall(usageCacheKey(date));
		} catch {
			fields = {};
		}
		const providers = emptyProviderCounts();
		for (const provider of TRANSLATION_PROVIDERS) {
			providers[provider] = {
				requests: parseCount(fields[`${provider}:requests`]),
				characters: parseCount(fields[`${provider}:characters`]),
			};
		}
		return {
			date,
			requests: parseCount(fields['total:requests']) || Object.values(providers).reduce((sum, item) => sum + item.requests, 0),
			characters: parseCount(fields['total:characters']) || Object.values(providers).reduce((sum, item) => sum + item.characters, 0),
			providers,
		};
	}));

	const providerTotals = TRANSLATION_PROVIDERS.map(provider => ({
		provider,
		requests: dayRows.reduce((sum, day) => sum + day.providers[provider].requests, 0),
		characters: dayRows.reduce((sum, day) => sum + day.providers[provider].characters, 0),
	}));

	return {
		days: dayRows,
		total: {
			requests: dayRows.reduce((sum, day) => sum + day.requests, 0),
			characters: dayRows.reduce((sum, day) => sum + day.characters, 0),
		},
		providers: providerTotals,
	};
}
