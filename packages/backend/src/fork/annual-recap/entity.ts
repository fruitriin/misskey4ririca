/*
 * SPDX-FileCopyrightText: tpp57
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { Entity, PrimaryColumn, Column, Index, ManyToOne, JoinColumn, Unique } from 'typeorm';
import { id } from '@/models/util/id.js';
import { MiUser } from '@/models/User.js';

@Entity('fork_annual_recap')
@Unique('UQ_fork_annual_recap_dimensions', ['userId', 'year', 'includeFollowers'])
export class MiForkAnnualRecap {
	@PrimaryColumn(id())
	public id: string;

	@Index()
	@Column({
		...id(),
		comment: 'The owner ID.',
	})
	public userId: MiUser['id'];

	@ManyToOne(() => MiUser, {
		onDelete: 'CASCADE',
	})
	@JoinColumn()
	public user: MiUser | null;

	@Column('integer')
	public year: number;

	@Column('boolean')
	public includeFollowers: boolean;

	@Column('timestamp with time zone')
	public generatedAt: Date;

	@Column('jsonb')
	public payload: Record<string, unknown>;
}
