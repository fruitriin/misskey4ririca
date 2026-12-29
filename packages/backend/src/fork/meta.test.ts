/*
 * SPDX-FileCopyrightText: tpp57
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { describe, expect, test } from 'vitest';
import { FORK_FLAG_DEFINITIONS, type ForkFlagName, type ForkFlags } from './flags.js';
import { buildForkMeta } from './meta.js';

function allFlags(value: boolean): ForkFlags {
	return Object.fromEntries(
		(Object.keys(FORK_FLAG_DEFINITIONS) as ForkFlagName[]).map(name => [name, value]),
	) as ForkFlags;
}

describe('fork meta', () => {
	test('全フラグ OFF なら null', () => {
		expect(buildForkMeta(allFlags(false))).toBeNull();
	});

	test('有効なフラグだけを返す', () => {
		const flags = { ...allFlags(false), annual_recap: true };
		expect(buildForkMeta(flags)).toEqual({ flags: { annual_recap: true } });
	});
});
