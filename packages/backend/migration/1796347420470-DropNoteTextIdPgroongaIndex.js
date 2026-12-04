/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */

const isConcurrentIndexMigrationEnabled = process.env.MISSKEY_MIGRATION_CREATE_INDEX_CONCURRENTLY === '1';

export class DropNoteTextIdPgroongaIndex1796347420470 {
	name = 'DropNoteTextIdPgroongaIndex1796347420470';
	transaction = isConcurrentIndexMigrationEnabled ? false : undefined;

	async up(queryRunner) {
		const mayConcurrently = isConcurrentIndexMigrationEnabled ? 'CONCURRENTLY' : '';
		await queryRunner.query(`DROP INDEX ${mayConcurrently} IF EXISTS "IDX_NOTE_TEXT_ID_PGROONGA"`);
	}

	async down(queryRunner) {
		const hasPgroonga = await queryRunner.query(`SELECT 1 FROM pg_extension WHERE extname = 'pgroonga'`);
		if (hasPgroonga.length === 0) {
			return;
		}

		const mayConcurrently = isConcurrentIndexMigrationEnabled ? 'CONCURRENTLY' : '';

		if (isConcurrentIndexMigrationEnabled) {
			const hasValidIndex = await queryRunner.query(`SELECT indisvalid FROM pg_index INNER JOIN pg_class ON pg_index.indexrelid = pg_class.oid WHERE pg_class.relname = 'IDX_NOTE_TEXT_ID_PGROONGA'`);
			if (hasValidIndex.length > 0 && hasValidIndex[0].indisvalid === true) {
				return;
			}
			await queryRunner.query(`DROP INDEX IF EXISTS "IDX_NOTE_TEXT_ID_PGROONGA"`);
			await queryRunner.query(`CREATE INDEX ${mayConcurrently} "IDX_NOTE_TEXT_ID_PGROONGA" ON "note" USING pgroonga ("text", "id") WITH (tokenizer='TokenBigram', normalizers='NormalizerAuto')`);
		} else {
			await queryRunner.query(`CREATE INDEX IF NOT EXISTS "IDX_NOTE_TEXT_ID_PGROONGA" ON "note" USING pgroonga ("text", "id") WITH (tokenizer='TokenBigram', normalizers='NormalizerAuto')`);
		}
	}
}
