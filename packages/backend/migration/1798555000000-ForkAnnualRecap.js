/*
 * SPDX-FileCopyrightText: tpp57
 * SPDX-License-Identifier: AGPL-3.0-only
 */

export class ForkAnnualRecap1798555000000 {
	name = 'ForkAnnualRecap1798555000000';

	async up(queryRunner) {
		await queryRunner.query(`CREATE TABLE "fork_annual_recap" ("id" character varying(32) NOT NULL, "userId" character varying(32) NOT NULL, "year" integer NOT NULL, "includeFollowers" boolean NOT NULL, "generatedAt" TIMESTAMP WITH TIME ZONE NOT NULL, "payload" jsonb NOT NULL, CONSTRAINT "PK_fork_annual_recap" PRIMARY KEY ("id"), CONSTRAINT "UQ_fork_annual_recap_dimensions" UNIQUE ("userId", "year", "includeFollowers"), CONSTRAINT "FK_fork_annual_recap_userId" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE NO ACTION)`);
		await queryRunner.query(`CREATE INDEX "IDX_fork_annual_recap_userId" ON "fork_annual_recap" ("userId")`);
	}

	async down(queryRunner) {
		await queryRunner.query(`DROP INDEX "IDX_fork_annual_recap_userId"`);
		await queryRunner.query(`DROP TABLE "fork_annual_recap"`);
	}
}
