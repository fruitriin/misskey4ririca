/*
 * SPDX-FileCopyrightText: tpp57
 * SPDX-License-Identifier: AGPL-3.0-only
 */

export class ForkMeta1798454535349 {
	name = 'ForkMeta1798454535349';

	async up(queryRunner) {
		await queryRunner.query(`CREATE TABLE "fork_meta" ("key" character varying(64) NOT NULL, "value" character varying(255) NOT NULL, "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "PK_fork_meta" PRIMARY KEY ("key"))`);
		await queryRunner.query(`INSERT INTO "fork_meta" ("key", "value") VALUES ('base_version', '2026.12.1')`);
	}

	async down(queryRunner) {
		await queryRunner.query(`DROP TABLE "fork_meta"`);
	}
}
