/*
 * SPDX-FileCopyrightText: tpp57
 * SPDX-License-Identifier: AGPL-3.0-only
 */

export class ForkSignupIpRestriction1798559000000 {
	name = 'ForkSignupIpRestriction1798559000000';

	async up(queryRunner) {
		await queryRunner.query(`CREATE TABLE "fork_security_config" ("id" character varying(32) NOT NULL, "signupIpConfig" jsonb NOT NULL DEFAULT '{}'::jsonb, "emailValidationConfig" jsonb NOT NULL DEFAULT '{}'::jsonb, "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "PK_fork_security_config" PRIMARY KEY ("id"))`);
		await queryRunner.query(`CREATE TABLE "fork_signup_ip_log" ("id" character varying(32) NOT NULL, "ip" character varying(128), "country" character varying(16), "asn" integer, "asnOrg" character varying(256), "tor" boolean NOT NULL DEFAULT false, "spamhausDrop" boolean NOT NULL DEFAULT false, "datacenter" boolean NOT NULL DEFAULT false, "vpn" boolean NOT NULL DEFAULT false, "icloudPrivateRelay" boolean NOT NULL DEFAULT false, "action" character varying(16) NOT NULL, "reasons" jsonb NOT NULL, "userId" character varying(32), "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "expiresAt" TIMESTAMP WITH TIME ZONE NOT NULL, CONSTRAINT "PK_fork_signup_ip_log" PRIMARY KEY ("id"), CONSTRAINT "FK_fork_signup_ip_log_userId" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE SET NULL ON UPDATE NO ACTION)`);
		await queryRunner.query(`CREATE INDEX "IDX_fork_signup_ip_log_createdAt" ON "fork_signup_ip_log" ("createdAt")`);
		await queryRunner.query(`CREATE INDEX "IDX_fork_signup_ip_log_expiresAt" ON "fork_signup_ip_log" ("expiresAt")`);
		await queryRunner.query(`CREATE TABLE "fork_email_validation_log" ("id" character varying(32) NOT NULL, "domain" character varying(256) NOT NULL, "action" character varying(16) NOT NULL, "reasons" jsonb NOT NULL, "source" character varying(16), "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "expiresAt" TIMESTAMP WITH TIME ZONE NOT NULL, CONSTRAINT "PK_fork_email_validation_log" PRIMARY KEY ("id"))`);
		await queryRunner.query(`CREATE INDEX "IDX_fork_email_validation_log_createdAt" ON "fork_email_validation_log" ("createdAt")`);
		await queryRunner.query(`CREATE INDEX "IDX_fork_email_validation_log_expiresAt" ON "fork_email_validation_log" ("expiresAt")`);
	}

	async down(queryRunner) {
		await queryRunner.query(`DROP INDEX "IDX_fork_email_validation_log_expiresAt"`);
		await queryRunner.query(`DROP INDEX "IDX_fork_email_validation_log_createdAt"`);
		await queryRunner.query(`DROP TABLE "fork_email_validation_log"`);
		await queryRunner.query(`DROP INDEX "IDX_fork_signup_ip_log_expiresAt"`);
		await queryRunner.query(`DROP INDEX "IDX_fork_signup_ip_log_createdAt"`);
		await queryRunner.query(`DROP TABLE "fork_signup_ip_log"`);
		await queryRunner.query(`DROP TABLE "fork_security_config"`);
	}
}
