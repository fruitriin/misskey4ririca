/*
 * SPDX-FileCopyrightText: tpp57
 * SPDX-License-Identifier: AGPL-3.0-only
 */

export class ForkMultipartUpload1798557000000 {
	name = 'ForkMultipartUpload1798557000000';

	async up(queryRunner) {
		await queryRunner.query(`CREATE TABLE "fork_multipart_upload" ("id" character varying(32) NOT NULL, "userId" character varying(32) NOT NULL, "folderId" character varying(32), "name" character varying(256), "comment" character varying(512), "isSensitive" boolean NOT NULL DEFAULT false, "force" boolean NOT NULL DEFAULT false, "totalSize" bigint NOT NULL, "totalParts" integer NOT NULL, "completedParts" integer NOT NULL DEFAULT 0, "expiresAt" TIMESTAMP WITH TIME ZONE NOT NULL, "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "PK_fork_multipart_upload" PRIMARY KEY ("id"), CONSTRAINT "FK_fork_multipart_upload_userId" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE NO ACTION, CONSTRAINT "FK_fork_multipart_upload_folderId" FOREIGN KEY ("folderId") REFERENCES "drive_folder"("id") ON DELETE SET NULL ON UPDATE NO ACTION)`);
		await queryRunner.query(`CREATE INDEX "IDX_fork_multipart_upload_userId" ON "fork_multipart_upload" ("userId")`);
		await queryRunner.query(`CREATE INDEX "IDX_fork_multipart_upload_expiresAt" ON "fork_multipart_upload" ("expiresAt")`);
	}

	async down(queryRunner) {
		await queryRunner.query(`DROP INDEX "IDX_fork_multipart_upload_expiresAt"`);
		await queryRunner.query(`DROP INDEX "IDX_fork_multipart_upload_userId"`);
		await queryRunner.query(`DROP TABLE "fork_multipart_upload"`);
	}
}
