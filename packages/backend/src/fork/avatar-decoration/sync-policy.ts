/*
 * SPDX-FileCopyrightText: tpp57
 * SPDX-License-Identifier: AGPL-3.0-only
 */

/** 成功（装飾なしを含む）後にオンデマンド同期を再試行するまでの時間 */
export const USER_SYNC_COOLDOWN_MS = 24 * 60 * 60 * 1000;
/** キュー投入時に重複投入を防ぐための短いロック時間 */
export const USER_ENQUEUE_GUARD_MS = 10 * 60 * 1000;
/** 失敗時のバックオフ開始時間 */
export const USER_FAILURE_BASE_MS = 60 * 60 * 1000;
/** 失敗時のバックオフ上限 */
export const USER_FAILURE_MAX_MS = 24 * 60 * 60 * 1000;
/** Misskey でない・停止中など、リクエストしても意味がないと分かった場合の待機時間 */
export const USER_UNSUPPORTED_COOLDOWN_MS = 7 * 24 * 60 * 60 * 1000;

/** 同じホストのユーザーへ連続してリクエストしないための最小間隔 */
export const HOST_MIN_INTERVAL_MS = 5 * 1000;
/** 同一ホストの待ち行列を増やしすぎないための最大遅延 */
export const HOST_MAX_DELAY_MS = 60 * 1000;

/** リモート装飾一覧の共有キャッシュ TTL */
export const DECORATION_CACHE_TTL_SECONDS = 60;

export function computeFailureBackoffMs(consecutiveFailures: number): number {
	const failures = Number.isFinite(consecutiveFailures) ? Math.max(1, Math.floor(consecutiveFailures)) : 1;
	return Math.min(USER_FAILURE_MAX_MS, USER_FAILURE_BASE_MS * (2 ** Math.min(failures - 1, 10)));
}

export type HostSchedule = {
	scheduledAt: Date;
	nextAllowedAt: Date;
};

/** ホストの前回予約時刻から、今回の実行予定時刻と次の予約時刻を計算する。 */
export function nextHostSchedule(currentNextAllowedAt: Date | null, now: Date): HostSchedule {
	const scheduledAt = currentNextAllowedAt != null && currentNextAllowedAt.getTime() > now.getTime()
		? new Date(currentNextAllowedAt)
		: new Date(now);
	return {
		scheduledAt,
		nextAllowedAt: new Date(scheduledAt.getTime() + HOST_MIN_INTERVAL_MS),
	};
}

/** 待ち時間が長すぎる場合はキューへ積まずに見送る。 */
export function isHostDelayAcceptable(scheduledAt: Date, now: Date): boolean {
	return scheduledAt.getTime() - now.getTime() <= HOST_MAX_DELAY_MS;
}
