/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */

// MissRirica のシェル（standalone 配信）で、ストリームで受けたノートの挿入をまとめるための共有タイマー。
// カラムごとにタイマーを持つと、デッキでは各カラムの描画が別々の時刻に起きる。
// 1 本のタイマーで全カラムを同じ時刻に書き込み、Vue の再描画とレイアウトを 1 回に寄せる。

export const STREAM_BATCH_INTERVAL_MS = 1000;

const flushers = new Set<() => void>();
let timer: number | null = null;

function flushAll(): void {
	timer = null;
	const fns = [...flushers];
	flushers.clear();
	for (const fn of fns) {
		try {
			fn();
		} catch (err) {
			console.error(err);
		}
	}
}

/** 次のまとめ書きで fn を 1 回呼ぶ（同じ fn は何度登録しても 1 回） */
export function scheduleStreamFlush(fn: () => void): void {
	flushers.add(fn);
	if (timer == null) {
		timer = window.setTimeout(flushAll, STREAM_BATCH_INTERVAL_MS);
	}
}

/** カラムが消えるときに、登録した fn を外す */
export function cancelStreamFlush(fn: () => void): void {
	flushers.delete(fn);
}
