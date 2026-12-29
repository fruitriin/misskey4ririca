/*
 * SPDX-FileCopyrightText: tpp57
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { forkFlags, type ForkFlagName, type ForkFlags } from './flags.js';

export type ForkMeta = {
	flags: Partial<Record<ForkFlagName, true>>;
};

/**
 * フロントエンドへ通知するフォーク情報。
 * 有効なフラグだけを含め、すべて OFF なら null を返して meta にフィールド自体を出さない。
 */
export function buildForkMeta(flags: Pick<ForkFlags, ForkFlagName> = forkFlags): ForkMeta | null {
	const enabled: Partial<Record<ForkFlagName, true>> = {};
	let hasAny = false;

	for (const name of Object.keys(forkFlags) as ForkFlagName[]) {
		if (flags[name] === true) {
			enabled[name] = true;
			hasAny = true;
		}
	}

	return hasAny ? { flags: enabled } : null;
}
