/*
 * SPDX-FileCopyrightText: tpp57
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { Entity, PrimaryColumn, Column } from 'typeorm';

@Entity('fork_translation_config')
export class MiForkTranslationConfig {
	@PrimaryColumn('varchar', { length: 32 })
	public id: string;

	@Column('varchar', { length: 32, nullable: true })
	public activeProvider: string | null;

	@Column('varchar', { length: 512, nullable: true })
	public azureApiKey: string | null;

	@Column('varchar', { length: 128, nullable: true })
	public azureRegion: string | null;

	@Column('varchar', { length: 512, nullable: true })
	public plamoApiKey: string | null;

	@Column('varchar', { length: 128, nullable: true })
	public plamoModel: string | null;

	@Column('varchar', { length: 512, nullable: true })
	public geminiApiKey: string | null;

	@Column('varchar', { length: 128, nullable: true })
	public geminiModel: string | null;

	@Column('timestamp with time zone', { default: () => 'CURRENT_TIMESTAMP' })
	public updatedAt: Date;
}
