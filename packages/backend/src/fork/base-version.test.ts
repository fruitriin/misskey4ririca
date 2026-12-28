/*
 * SPDX-FileCopyrightText: tpp57
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { describe, expect, test, vi } from 'vitest';
import type { DataSource } from 'typeorm';
import { FORK_BASE_TAG, assertForkDbBaseVersion, guardForkDataSource } from './base-version.js';

function queryable(query: (sql: string, parameters?: unknown[]) => Promise<unknown>): Pick<DataSource, 'query'> {
	return { query } as unknown as Pick<DataSource, 'query'>;
}

describe('fork DB base version guard', () => {
	test('DB の土台バージョンがビルドと一致すれば通る', async () => {
		const db = queryable(async (sql, params) => {
			expect(sql).toContain('FROM "fork_meta"');
			expect(params).toEqual(['base_version']);
			return [{ value: FORK_BASE_TAG }];
		});
		await expect(assertForkDbBaseVersion(db)).resolves.toBeUndefined();
	});

	test('DB の土台バージョンがビルドと一致しなければ起動エラー', async () => {
		const db = queryable(async () => [{ value: '2026.11.0' }]);
		await expect(assertForkDbBaseVersion(db)).rejects.toThrow(/base version mismatch: database=2026\.11\.0, build=2026\.12\.1/);
	});

	test('記録がなければ起動エラー', async () => {
		const db = queryable(async () => []);
		await expect(assertForkDbBaseVersion(db)).rejects.toThrow(/not recorded/);
	});

	test('fork_meta テーブルがなければ migration を促す起動エラー', async () => {
		const db = queryable(async () => {
			throw Object.assign(new Error('relation "fork_meta" does not exist'), { code: '42P01' });
		});
		await expect(assertForkDbBaseVersion(db)).rejects.toThrow(/fork_meta.*missing.*Run migrations/);
	});

	test('DataSource.initialize の後にガードを実行し、失敗時は接続を閉じる', async () => {
		const initialize = vi.fn();
		const query = vi.fn(async () => [{ value: '2026.11.0' }]);
		const destroy = vi.fn(async () => undefined);
		const db = {
			initialize,
			query,
			destroy,
		} as unknown as DataSource;
		initialize.mockImplementation(async () => db);

		guardForkDataSource(db, 'production');
		await expect(db.initialize()).rejects.toThrow(/base version mismatch/);
		expect(initialize).toHaveBeenCalledTimes(1);
		expect(query).toHaveBeenCalledTimes(1);
		expect(destroy).toHaveBeenCalledTimes(1);
	});

	test('NODE_ENV=test ではガードしない', async () => {
		const initialize = vi.fn(async function (this: unknown) { return this; });
		const query = vi.fn(async () => [{ value: 'old' }]);
		const destroy = vi.fn(async () => undefined);
		const db = {
			initialize,
			query,
			destroy,
		} as unknown as DataSource;

		guardForkDataSource(db, 'test');
		await expect(db.initialize()).resolves.toBe(db);
		expect(query).not.toHaveBeenCalled();
	});
});
