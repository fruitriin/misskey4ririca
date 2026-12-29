/*
 * SPDX-FileCopyrightText: tpp57
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { forkFlags, type ForkFlagName } from './flags.js';

type ForkEndpointLike = {
	meta?: object | null;
};

/**
 * meta.forkFlag を持つフォーク独自エンドポイントは、対応フラグが ON のときだけ登録する。
 * フラグ OFF のときは上流と同様に存在しないエンドポイントとして扱う。
 */
export function filterForkEndpoints<T extends ForkEndpointLike>(endpoints: T[]): T[] {
	return endpoints.filter(endpoint => {
		const flag = (endpoint.meta as { forkFlag?: unknown } | null | undefined)?.forkFlag;
		if (flag == null) return true;
		return (forkFlags as Record<string, boolean>)[flag as ForkFlagName] === true;
	});
}
