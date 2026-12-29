/*
 * SPDX-FileCopyrightText: tpp57
 * SPDX-License-Identifier: AGPL-3.0-only
 */

export class ForkAvatarDecorationImport1798558000000 {
	name = 'ForkAvatarDecorationImport1798558000000';

	async up(queryRunner) {
		await queryRunner.query(`CREATE TABLE "fork_avatar_decoration_import" ("decorationId" character varying(32) NOT NULL, "sourceHost" character varying(256) NOT NULL, "sourceId" character varying(32) NOT NULL, "sourceUrl" character varying(1024) NOT NULL, "importedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "PK_fork_avatar_decoration_import" PRIMARY KEY ("decorationId"), CONSTRAINT "UQ_fork_avatar_decoration_import_source" UNIQUE ("sourceHost", "sourceId"), CONSTRAINT "FK_fork_avatar_decoration_import_decorationId" FOREIGN KEY ("decorationId") REFERENCES "avatar_decoration"("id") ON DELETE CASCADE ON UPDATE NO ACTION)`);
		await queryRunner.query(`CREATE INDEX "IDX_fork_avatar_decoration_import_sourceHost" ON "fork_avatar_decoration_import" ("sourceHost")`);
	}

	async down(queryRunner) {
		await queryRunner.query(`DROP INDEX "IDX_fork_avatar_decoration_import_sourceHost"`);
		await queryRunner.query(`DROP TABLE "fork_avatar_decoration_import"`);
	}
}
