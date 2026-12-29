/*
 * SPDX-FileCopyrightText: tpp57
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { Entity, PrimaryColumn, Column, Index, ManyToOne, JoinColumn } from 'typeorm';
import { id } from '@/models/util/id.js';
import { MiUser } from '@/models/User.js';
import { MiDriveFolder } from '@/models/DriveFolder.js';

@Entity('fork_multipart_upload')
export class MiForkMultipartUpload {
	@PrimaryColumn(id())
	public id: string;

	@Index()
	@Column({ ...id(), comment: 'The owner ID.' })
	public userId: MiUser['id'];

	@ManyToOne(() => MiUser, { onDelete: 'CASCADE' })
	@JoinColumn()
	public user: MiUser | null;

	@Column({ ...id(), nullable: true, comment: 'The folder ID.' })
	public folderId: MiDriveFolder['id'] | null;

	@ManyToOne(() => MiDriveFolder, { onDelete: 'SET NULL' })
	@JoinColumn()
	public folder: MiDriveFolder | null;

	@Column('varchar', { length: 256, nullable: true })
	public name: string | null;

	@Column('varchar', { length: 512, nullable: true })
	public comment: string | null;

	@Column('boolean', { default: false })
	public isSensitive: boolean;

	@Column('boolean', { default: false })
	public force: boolean;

	@Column('bigint')
	public totalSize: number;

	@Column('integer')
	public totalParts: number;

	@Column('integer', { default: 0 })
	public completedParts: number;

	@Index()
	@Column('timestamp with time zone')
	public expiresAt: Date;

	@Column('timestamp with time zone', { default: () => 'CURRENT_TIMESTAMP' })
	public createdAt: Date;
}
