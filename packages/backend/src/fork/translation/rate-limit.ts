/*
 * SPDX-FileCopyrightText: tpp57
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import type * as Redis from 'ioredis';

export const FORK_TRANSLATION_HOURLY_LIMIT = 120;
const WINDOW_SECONDS = 60 * 60;

export type ForkTranslationRateLimitResult = {
	allowed: boolean;
	retryAfterSeconds: number;
};

/** フォーク側の翻訳プロバイダ利用時だけ使う、ユーザー単位の簡易レート制限。 */
export async function consumeForkTranslationRateLimit(redis: Redis.Redis, userId: string): Promise<ForkTranslationRateLimitResult> {
	try {
		const key = `fork:translation-rate:${userId}`;
		const count = await redis.incr(key);
		if (count === 1) await redis.expire(key, WINDOW_SECONDS);
		if (count <= FORK_TRANSLATION_HOURLY_LIMIT) {
			return { allowed: true, retryAfterSeconds: 0 };
		}
		const ttl = await redis.ttl(key);
		return {
			allowed: false,
			retryAfterSeconds: ttl > 0 ? ttl : WINDOW_SECONDS,
		};
	} catch {
		// Redis 障害で翻訳自体を止めない
		return { allowed: true, retryAfterSeconds: 0 };
	}
}
