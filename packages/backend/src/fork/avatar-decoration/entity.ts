/*
 * SPDX-FileCopyrightText: tpp57
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { Entity, PrimaryColumn, Column } from 'typeorm';
import { id } from '@/models/util/id.js';

/**
 * リモートユーザーのアバターデコレーション（API ポーリングで取得したもの）。
 * 既存の avatar_decoration テーブルには入れず、ここにだけ保存する。
 */
@Entity('fork_remote_avatar_decoration')
export class MiForkRemoteAvatarDecoration {
	@PrimaryColumn(id())
	public userId: string;

	@PrimaryColumn(id())
	public decorationId: string;

	@Column('varchar', { length: 1024 })
	public url: string;

	@Column('double precision', { nullable: true })
	public angle: number | null;

	@Column('boolean', { nullable: true })
	public flipH: boolean | null;

	@Column('double precision', { nullable: true })
	public offsetX: number | null;

	@Column('double precision', { nullable: true })
	public offsetY: number | null;

	@Column('integer', { default: 0 })
	public sortOrder: number;

	@Column('timestamp with time zone', { default: () => 'CURRENT_TIMESTAMP' })
	public updatedAt: Date;
}

/**
 * リモートユーザーごとのオンデマンド同期の試行状態。
 * 同じユーザーへの再試行間隔と失敗バックオフを管理する。
 */
@Entity('fork_remote_avatar_decoration_sync')
export class MiForkRemoteAvatarDecorationSync {
	@PrimaryColumn(id())
	public userId: string;

	@Column('timestamp with time zone', { nullable: true })
	public lastAttemptAt: Date | null;

	@Column('timestamp with time zone', { default: () => 'CURRENT_TIMESTAMP' })
	public nextAttemptAt: Date;

	@Column('timestamp with time zone', { nullable: true })
	public lastSuccessAt: Date | null;

	@Column('integer', { default: 0 })
	public consecutiveFailures: number;

	@Column('varchar', { length: 32, nullable: true })
	public lastResult: string | null;
}

/**
 * ホストごとの同期リクエスト間隔を管理する。
 * 同じホストの複数ユーザーが同時に開かれても連続リクエストしない。
 */
@Entity('fork_remote_avatar_decoration_host_sync')
export class MiForkRemoteAvatarDecorationHostSync {
	@PrimaryColumn('varchar', { length: 128 })
	public host: string;

	@Column('timestamp with time zone', { default: () => 'CURRENT_TIMESTAMP' })
	public nextAllowedAt: Date;

	@Column('timestamp with time zone', { nullable: true })
	public lastAttemptAt: Date | null;
}
