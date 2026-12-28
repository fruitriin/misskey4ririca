/*
 * SPDX-FileCopyrightText: tpp57
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { Logger } from '@nestjs/common';
import type { ModuleRef } from '@nestjs/core';
import type * as Bull from 'bullmq';
import type { DataSource } from 'typeorm';
import { DI } from '@/di-symbols.js';
import type { MiUser } from '@/models/User.js';
import type { UtilityService } from '@/core/UtilityService.js';
import type { FederatedInstanceService } from '@/core/FederatedInstanceService.js';
import { QUEUE } from '@/queue/const.js';
import { forkFlags } from '@/fork/flags.js';
import { extractMisskeyUserIdFromUri } from './sanitize.js';
import { FORK_AVATAR_DECORATION_SYNC_JOB, type ForkAvatarDecorationSyncJobData } from './types.js';
import { USER_ENQUEUE_GUARD_MS, isHostDelayAcceptable, nextHostSchedule } from './sync-policy.js';

const logger = new Logger('fork:avatar-decoration');

export type ForkAvatarDecorationSyncQueue = Bull.Queue<ForkAvatarDecorationSyncJobData>;

/** 保留中の同期ジョブが多すぎるときは新規投入を見送る */
const MAX_PENDING_QUEUE_JOBS = 200;
const QUEUE_FULL_SKIP_MS = 10 * 1000;
let skipQueueCheckUntil = 0;

function getQueue(moduleRef: ModuleRef): ForkAvatarDecorationSyncQueue {
	return moduleRef.get<ForkAvatarDecorationSyncQueue>(`queue:${QUEUE.FORK_AVATAR_DECORATION_SYNC}`, { strict: false });
}

type SyncClaim = {
	scheduledAt: Date;
	now: Date;
};

/**
 * オンデマンド同期をキューへ積む。
 * ユーザー単位の再試行間隔とホスト単位の最小間隔を DB で予約してから delayed job にする。
 */
export async function requestForkRemoteAvatarDecorationSync(
	moduleRef: ModuleRef,
	user: Pick<MiUser, 'id' | 'host' | 'uri'>,
): Promise<void> {
	if (!forkFlags.avatar_decoration_federation) return;
	if (user.host == null || user.uri == null) return;
	if (extractMisskeyUserIdFromUri(user.uri) == null) return;

	const utilityService = moduleRef.get<UtilityService>('UtilityService', { strict: false });
	if (!utilityService.isFederationAllowedUri(user.uri)) return;

	const federatedInstanceService = moduleRef.get<FederatedInstanceService>('FederatedInstanceService', { strict: false });
	const instance = await federatedInstanceService.fetch(user.host);
	if (instance != null) {
		if (instance.suspensionState !== 'none') return;
		if (instance.softwareName != null && instance.softwareName !== 'misskey') return;
	}

	const queue = getQueue(moduleRef);

	if (Date.now() < skipQueueCheckUntil) return;
	try {
		const counts = await queue.getJobCounts('waiting', 'delayed', 'active', 'prioritized');
		const pending = Object.values(counts).reduce((sum, count) => sum + (typeof count === 'number' ? count : 0), 0);
		if (pending >= MAX_PENDING_QUEUE_JOBS) {
			skipQueueCheckUntil = Date.now() + QUEUE_FULL_SKIP_MS;
			return;
		}
	} catch (err) {
		logger.warn(`failed to check fork avatar decoration queue: ${err instanceof Error ? err.message : String(err)}`);
		return;
	}

	const db = moduleRef.get<DataSource>(DI.db, { strict: false });

	const claim = await db.transaction(async (em): Promise<SyncClaim | null> => {
		await em.query('SELECT pg_advisory_xact_lock(hashtext($1))', [`fork_adc_host:${user.host!}`]);
		const nowRows = await em.query('SELECT now() AS now');
		const now = new Date(nowRows[0].now);

		const hostRows = await em.query(
			'SELECT "nextAllowedAt" FROM "fork_remote_avatar_decoration_host_sync" WHERE "host" = $1',
			[user.host],
		);
		const currentNextAllowedAt = hostRows.length > 0 ? new Date(hostRows[0].nextAllowedAt) : null;
		const schedule = nextHostSchedule(currentNextAllowedAt, now);
		if (!isHostDelayAcceptable(schedule.scheduledAt, now)) return null;

		await em.query('SELECT pg_advisory_xact_lock(hashtext($1))', [`fork_adc_user:${user.id}`]);

		const claimed = await em.query(`
			INSERT INTO "fork_remote_avatar_decoration_sync" ("userId", "lastAttemptAt", "nextAttemptAt")
			VALUES ($1, now(), now() + ($2::bigint * interval '1 millisecond'))
			ON CONFLICT ("userId") DO UPDATE
			SET "lastAttemptAt" = now(), "nextAttemptAt" = EXCLUDED."nextAttemptAt"
			WHERE "fork_remote_avatar_decoration_sync"."nextAttemptAt" <= now()
			RETURNING "userId"
		`, [user.id, USER_ENQUEUE_GUARD_MS]);
		if (claimed.length === 0) return null;

		await em.query(`
			INSERT INTO "fork_remote_avatar_decoration_host_sync" ("host", "nextAllowedAt", "lastAttemptAt")
			VALUES ($1, $2, now())
			ON CONFLICT ("host") DO UPDATE
			SET "nextAllowedAt" = EXCLUDED."nextAllowedAt", "lastAttemptAt" = now()
		`, [user.host, schedule.nextAllowedAt]);

		return { scheduledAt: schedule.scheduledAt, now };
	});

	if (claim == null) return;

	const delay = Math.max(0, claim.scheduledAt.getTime() - claim.now.getTime());
	try {
		await queue.add(FORK_AVATAR_DECORATION_SYNC_JOB, { userId: user.id }, {
			delay,
			jobId: `fork-avatar-decoration-sync-${user.id}`,
			attempts: 1,
			removeOnComplete: true,
			removeOnFail: true,
		});
	} catch (err) {
		logger.warn(`failed to enqueue avatar decoration sync for ${user.id}: ${err instanceof Error ? err.message : String(err)}`);
	}
}
