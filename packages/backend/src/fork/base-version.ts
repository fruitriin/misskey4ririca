/*
 * SPDX-FileCopyrightText: tpp57
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import type { DataSource } from 'typeorm';

/**
 * このビルドが土台にしている本家 Misskey の安定版タグ。
 * 土台を更新するときは FORK.md の「本家追従手順」に従って更新する。
 */
export const FORK_BASE_TAG = '2026.12.1';

export const FORK_META_TABLE = 'fork_meta';
export const FORK_BASE_VERSION_KEY = 'base_version';

const UNDEFINED_TABLE_CODE = '42P01';

type Queryable = Pick<DataSource, 'query'>;
type GuardableDataSource = Pick<DataSource, 'initialize' | 'query' | 'destroy'>;

function isUndefinedTableError(error: unknown): boolean {
	return typeof error === 'object'
		&& error !== null
		&& 'code' in error
		&& (error as { code?: unknown }).code === UNDEFINED_TABLE_CODE;
}

/**
 * DB に記録された土台バージョンが、このビルドの土台と一致するか確認する。
 * 不一致・未記録なら起動を止めるための例外を投げる。
 */
export async function assertForkDbBaseVersion(
	db: Queryable,
	expectedBaseTag: string = FORK_BASE_TAG,
): Promise<void> {
	let rows: Array<{ value?: unknown }>;
	try {
		rows = await db.query(
			`SELECT "value" FROM "${FORK_META_TABLE}" WHERE "key" = $1`,
			[FORK_BASE_VERSION_KEY],
		) as Array<{ value?: unknown }>;
	} catch (error) {
		if (isUndefinedTableError(error)) {
			throw new Error(
				`Fork DB base version is not recorded because the "${FORK_META_TABLE}" table is missing (expected base ${expectedBaseTag}). Run migrations with the matching fork build before starting.`,
				{ cause: error },
			);
		}
		throw error;
	}

	const stored = rows[0]?.value;
	if (typeof stored !== 'string' || stored === '') {
		throw new Error(
			`Fork DB base version is not recorded (expected base ${expectedBaseTag}). Run migrations with the matching fork build before starting.`,
		);
	}

	if (stored !== expectedBaseTag) {
		throw new Error(
			`Fork DB base version mismatch: database=${stored}, build=${expectedBaseTag}. Do not start a fork build with a different upstream base; restore the matching backup or deploy the release matching the database.`,
		);
	}
}

/**
 * DataSource.initialize() の完了後に土台バージョンのガードを実行する。
 * NODE_ENV=test はスキーマを同期して使い捨てるテスト用 DB なので確認しない。
 */
export function guardForkDataSource<T extends GuardableDataSource>(
	dataSource: T,
	nodeEnv: string | undefined = process.env.NODE_ENV,
): T {
	if (nodeEnv === 'test') return dataSource;

	const initialize = dataSource.initialize.bind(dataSource);
	dataSource.initialize = async () => {
		const result = await initialize();
		try {
			await assertForkDbBaseVersion(dataSource);
		} catch (error) {
			try {
				await dataSource.destroy();
			} catch {
				// 元のガードエラーを優先する
			}
			throw error;
		}
		return result;
	};
	return dataSource;
}
