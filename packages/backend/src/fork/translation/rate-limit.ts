/*
 * SPDX-FileCopyrightText: tpp57
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import type * as Redis from 'ioredis';

export const FORK_TRANSLATION_HOURLY_LIMIT = 120;
const WINDOW_SECONDS = 60 * 60;

/** フォーク側の翻訳プロバイダ利用時だけ使う、ユーザー単位の簡易レート制限。 */
export async function consumeForkTranslationRateLimit(redis: Redis.Redis, userId: string): Promise<boolean> {
	try {
		const key = `fork:translation-rate:${userId}`;
		const count = await redis.incr(key);
		if (count === 1) await redis.expire(key, WINDOW_SECONDS);
		return count <= FORK_TRANSLATION_HOURLY_LIMIT;
	} catch {
		// Redis 障害で翻訳自体を止めない
		return true;
	}
}
