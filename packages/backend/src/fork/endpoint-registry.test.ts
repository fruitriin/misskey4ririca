/*
 * SPDX-FileCopyrightText: tpp57
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { afterEach, describe, expect, test, vi } from 'vitest';

describe('filterForkEndpoints', () => {
	afterEach(() => {
		vi.resetModules();
		vi.unstubAllEnvs();
	});

	test('フラグ OFF の独自エンドポイントを除外する', async () => {
		vi.stubEnv('MISSKEY_FORK_ANNUAL_RECAP', 'false');
		const { filterForkEndpoints } = await import('./endpoint-registry.js');
		const endpoints = [
			{ name: 'upstream', meta: {} },
			{ name: 'fork', meta: { forkFlag: 'annual_recap' } },
		];
		expect(filterForkEndpoints(endpoints).map(x => x.name)).toEqual(['upstream']);
	});

	test('対応フラグ ON なら独自エンドポイントを残す', async () => {
		vi.stubEnv('MISSKEY_FORK_ANNUAL_RECAP', 'true');
		const { filterForkEndpoints } = await import('./endpoint-registry.js');
		const endpoints = [
			{ name: 'upstream', meta: {} },
			{ name: 'fork', meta: { forkFlag: 'annual_recap' } },
		];
		expect(filterForkEndpoints(endpoints).map(x => x.name)).toEqual(['upstream', 'fork']);
	});
});
