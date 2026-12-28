/*
 * SPDX-FileCopyrightText: tpp57
 * SPDX-License-Identifier: AGPL-3.0-only
 */

export class ForkAvatarDecorationSync1798459869921 {
	name = 'ForkAvatarDecorationSync1798459869921';

	async up(queryRunner) {
		await queryRunner.query(`CREATE TABLE "fork_remote_avatar_decoration_sync" ("userId" character varying(32) NOT NULL, "lastAttemptAt" TIMESTAMP WITH TIME ZONE, "nextAttemptAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "lastSuccessAt" TIMESTAMP WITH TIME ZONE, "consecutiveFailures" integer NOT NULL DEFAULT 0, "lastResult" character varying(32), CONSTRAINT "PK_fork_remote_avatar_decoration_sync" PRIMARY KEY ("userId"), CONSTRAINT "FK_fork_remote_avatar_decoration_sync_userId" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE NO ACTION)`);
		await queryRunner.query(`CREATE INDEX "IDX_fork_remote_avatar_decoration_sync_nextAttemptAt" ON "fork_remote_avatar_decoration_sync" ("nextAttemptAt")`);
		await queryRunner.query(`CREATE TABLE "fork_remote_avatar_decoration_host_sync" ("host" character varying(128) NOT NULL, "nextAllowedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "lastAttemptAt" TIMESTAMP WITH TIME ZONE, CONSTRAINT "PK_fork_remote_avatar_decoration_host_sync" PRIMARY KEY ("host"))`);
	}

	async down(queryRunner) {
		await queryRunner.query(`DROP TABLE "fork_remote_avatar_decoration_host_sync"`);
		await queryRunner.query(`DROP INDEX "IDX_fork_remote_avatar_decoration_sync_nextAttemptAt"`);
		await queryRunner.query(`DROP TABLE "fork_remote_avatar_decoration_sync"`);
	}
}
