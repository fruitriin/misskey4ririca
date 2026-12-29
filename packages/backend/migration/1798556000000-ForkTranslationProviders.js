/*
 * SPDX-FileCopyrightText: tpp57
 * SPDX-License-Identifier: AGPL-3.0-only
 */

export class ForkTranslationProviders1798556000000 {
	name = 'ForkTranslationProviders1798556000000';

	async up(queryRunner) {
		await queryRunner.query(`CREATE TABLE "fork_translation_config" ("id" character varying(32) NOT NULL, "activeProvider" character varying(32), "azureApiKey" character varying(512), "azureRegion" character varying(128), "plamoApiKey" character varying(512), "plamoModel" character varying(128), "geminiApiKey" character varying(512), "geminiModel" character varying(128), "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "PK_fork_translation_config" PRIMARY KEY ("id"))`);
	}

	async down(queryRunner) {
		await queryRunner.query(`DROP TABLE "fork_translation_config"`);
	}
}
