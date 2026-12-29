/*
 * SPDX-FileCopyrightText: tpp57
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { Entity, PrimaryColumn, Column, Index, ManyToOne, JoinColumn } from 'typeorm';
import { id } from '@/models/util/id.js';
import { MiUser } from '@/models/User.js';

@Entity('fork_security_config')
export class MiForkSecurityConfig {
	@PrimaryColumn('varchar', { length: 32 })
	public id: string;

	@Column('jsonb')
	public signupIpConfig: Record<string, unknown>;

	@Column('jsonb')
	public emailValidationConfig: Record<string, unknown>;

	@Column('timestamp with time zone', { default: () => 'CURRENT_TIMESTAMP' })
	public updatedAt: Date;
}

@Entity('fork_signup_ip_log')
export class MiForkSignupIpLog {
	@PrimaryColumn(id())
	public id: string;

	@Column('varchar', { length: 128, nullable: true })
	public ip: string | null;

	@Column('varchar', { length: 16, nullable: true })
	public country: string | null;

	@Column('integer', { nullable: true })
	public asn: number | null;

	@Column('varchar', { length: 256, nullable: true })
	public asnOrg: string | null;

	@Column('boolean', { default: false })
	public tor: boolean;

	@Column('boolean', { default: false })
	public spamhausDrop: boolean;

	@Column('boolean', { default: false })
	public datacenter: boolean;

	@Column('boolean', { default: false })
	public vpn: boolean;

	@Column('boolean', { default: false })
	public icloudPrivateRelay: boolean;

	@Column('varchar', { length: 16 })
	public action: string;

	@Column('jsonb')
	public reasons: string[];

	@Column({ ...id(), nullable: true })
	public userId: string | null;

	@ManyToOne(() => MiUser, { onDelete: 'SET NULL' })
	@JoinColumn({ name: 'userId' })
	public user: MiUser | null;

	@Index()
	@Column('timestamp with time zone', { default: () => 'CURRENT_TIMESTAMP' })
	public createdAt: Date;

	@Index()
	@Column('timestamp with time zone')
	public expiresAt: Date;
}

@Entity('fork_email_validation_log')
export class MiForkEmailValidationLog {
	@PrimaryColumn(id())
	public id: string;

	@Column('varchar', { length: 256 })
	public domain: string;

	@Column('varchar', { length: 16 })
	public action: string;

	@Column('jsonb')
	public reasons: string[];

	@Column('varchar', { length: 16, nullable: true })
	public source: string | null;

	@Index()
	@Column('timestamp with time zone', { default: () => 'CURRENT_TIMESTAMP' })
	public createdAt: Date;

	@Index()
	@Column('timestamp with time zone')
	public expiresAt: Date;
}
