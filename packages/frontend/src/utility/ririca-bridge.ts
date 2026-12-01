/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { url } from '@@/js/config.js';

type RiricaBridge = { openLauncher?: () => void };

/**
 * frontend が missRirica シェルから読み込まれているか。
 * 「`url`（instance_url メタ由来）が配信オリジンと異なる」かつ「シェルが boot 前に定義する
 * `window.__ririca` ブリッジが存在する」の両方で判定する。オリジン比較だけだと、
 * リバースプロキシ等で config.url と実アクセス先が異なる通常 Web 配信まで真になってしまう。
 */
export const isStandaloneServing = url !== window.location.origin && '__ririca' in window;

/**
 * シェル（missRirica）が `window.__ririca.openLauncher` を公開していれば呼び出し、
 * 呼べた場合に true を返す。standalone 配信でないときやフックが未提供のときは false を返し、
 * 呼び出し側は従来のサインインダイアログにフォールバックすること。
 */
export function openRiricaLauncher(): boolean {
	if (!isStandaloneServing) return false;
	const ririca = (window as Window & { __ririca?: RiricaBridge }).__ririca;
	if (!ririca?.openLauncher) return false;
	ririca.openLauncher();
	return true;
}
