/*
 * SPDX-FileCopyrightText: tpp57
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { Entity, PrimaryColumn, Column, ManyToOne, JoinColumn, Unique, Index } from 'typeorm';
import { id } from '@/models/util/id.js';
import { MiAvatarDecoration } from '@/models/AvatarDecoration.js';

@Entity('fork_avatar_decoration_import')
@Unique('UQ_fork_avatar_decoration_import_source', ['sourceHost', 'sourceId'])
export class MiForkAvatarDecorationImport {
	@PrimaryColumn(id())
	public decorationId: string;

	@ManyToOne(() => MiAvatarDecoration, { onDelete: 'CASCADE' })
	@JoinColumn({ name: 'decorationId' })
	public decoration: MiAvatarDecoration | null;

	@Index()
	@Column('varchar', { length: 256 })
	public sourceHost: string;

	@Column('varchar', { length: 32 })
	public sourceId: string;

	@Column('varchar', { length: 1024 })
	public sourceUrl: string;

	@Column('timestamp with time zone', { default: () => 'CURRENT_TIMESTAMP' })
	public importedAt: Date;
}
