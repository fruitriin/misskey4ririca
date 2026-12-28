/*
 * SPDX-FileCopyrightText: tpp57
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { Logger } from '@nestjs/common';
import type { ModuleRef } from '@nestjs/core';
import type { DataSource } from 'typeorm';
import type { MiUser } from '@/models/User.js';
import type { HttpRequestService } from '@/core/HttpRequestService.js';
import type { FederatedInstanceService } from '@/core/FederatedInstanceService.js';
import type { UtilityService } from '@/core/UtilityService.js';
import { forkFlags } from '@/fork/flags.js';
import { MiForkRemoteAvatarDecoration, MiForkRemoteAvatarDecorationSync } from './entity.js';
import { sanitizeRemoteAvatarDecorations, extractMisskeyUserIdFromUri, type SanitizedRemoteAvatarDecoration } from './sanitize.js';
import { invalidateForkRemoteAvatarDecorationCache } from './pack.js';
import {
	USER_SYNC_COOLDOWN_MS,
	USER_UNSUPPORTED_COOLDOWN_MS,
	computeFailureBackoffMs,
} from './sync-policy.js';
import type { ForkAvatarDecorationSyncResult } from './types.js';

const logger = new Logger('fork:avatar-decoration');
const FETCH_TIMEOUT_MS = 5000;
const MAX_RESPONSE_BYTES = 512 * 1024;

/** リモートユーザーの装飾を fork テーブルへ丸ごと入れ替える。空配列なら削除。 */
export async function replaceForkRemoteAvatarDecorations(db: DataSource, userId: string, decorations: SanitizedRemoteAvatarDecoration[]): Promise<void> {
	await db.transaction(async em => {
		// 同じユーザーの同時同期を直列化する
		await em.query('SELECT pg_advisory_xact_lock(hashtext($1))', [`fork_remote_avatar_decoration:${userId}`]);
		const repo = em.getRepository(MiForkRemoteAvatarDecoration);
		await repo.delete({ userId });
		if (decorations.length > 0) {
			await repo.insert(decorations.map((d, i) => ({
				userId,
				decorationId: d.id,
				url: d.url,
				angle: d.angle ?? null,
				flipH: d.flipH ?? null,
				offsetX: d.offsetX ?? null,
				offsetY: d.offsetY ?? null,
				sortOrder: i,
				updatedAt: new Date(),
			})));
		}
	});
}

async function recordSyncResult(db: DataSource, userId: string, result: ForkAvatarDecorationSyncResult): Promise<void> {
	if (result.status === 'disabled') return;

	await db.transaction(async em => {
		await em.query('SELECT pg_advisory_xact_lock(hashtext($1))', [`fork_adc_user:${userId}`]);
		const repo = em.getRepository(MiForkRemoteAvatarDecorationSync);
		const now = new Date();
		let row = await repo.findOneBy({ userId });
		if (row == null) {
			row = repo.create({
				userId,
				lastAttemptAt: null,
				nextAttemptAt: now,
				lastSuccessAt: null,
				consecutiveFailures: 0,
				lastResult: null,
			});
		}
		row.lastAttemptAt = now;

		if (result.status === 'success' || result.status === 'empty') {
			row.lastSuccessAt = now;
			row.consecutiveFailures = 0;
			row.lastResult = result.status;
			row.nextAttemptAt = new Date(now.getTime() + USER_SYNC_COOLDOWN_MS);
		} else if (result.status === 'unsupported') {
			row.lastResult = 'unsupported';
			row.nextAttemptAt = new Date(now.getTime() + USER_UNSUPPORTED_COOLDOWN_MS);
		} else {
			row.consecutiveFailures = (row.consecutiveFailures ?? 0) + 1;
			row.lastResult = 'error';
			row.nextAttemptAt = new Date(now.getTime() + computeFailureBackoffMs(row.consecutiveFailures));
		}

		await repo.save(row);
	});
}

async function performSync(moduleRef: ModuleRef, db: DataSource, user: Pick<MiUser, 'id' | 'host' | 'uri'>): Promise<ForkAvatarDecorationSyncResult> {
	if (user.host == null || user.uri == null) return { status: 'unsupported' };

	const remoteUserId = extractMisskeyUserIdFromUri(user.uri);
	if (remoteUserId == null) return { status: 'unsupported' };

	const utilityService = moduleRef.get<UtilityService>('UtilityService', { strict: false });
	if (!utilityService.isFederationAllowedUri(user.uri)) return { status: 'unsupported' };

	const federatedInstanceService = moduleRef.get<FederatedInstanceService>('FederatedInstanceService', { strict: false });
	// 初回の actor 取得ではインスタンス登録・メタデータ取得が非同期なため、ここで登録を確実に行う。
	// softwareName がまだ分からない場合は、users/show を試して応答の形で判断する。
	const instance = await federatedInstanceService.fetchOrRegister(user.host);
	if (instance.suspensionState !== 'none') return { status: 'unsupported' };
	if (instance.softwareName != null && instance.softwareName !== 'misskey') return { status: 'unsupported' };

	let decorations: SanitizedRemoteAvatarDecoration[] | null;
	try {
		const httpRequestService = moduleRef.get<HttpRequestService>('HttpRequestService', { strict: false });
		const res = await httpRequestService.send(`https://${instance.host}/api/users/show`, {
			method: 'POST',
			headers: {
				'Content-Type': 'application/json',
			},
			body: JSON.stringify({
				userId: remoteUserId,
			}),
			timeout: FETCH_TIMEOUT_MS,
			size: MAX_RESPONSE_BYTES,
		});
		const json = await res.json();
		decorations = sanitizeRemoteAvatarDecorations(json);
	} catch {
		// 相手が Misskey でない・一時的な失敗など。actor の更新は壊さず、既存の保存内容も残す
		return { status: 'error' };
	}

	// 応答が想定の形でない場合は既存の保存内容を残す
	if (decorations == null) return { status: 'error' };

	await replaceForkRemoteAvatarDecorations(db, user.id, decorations);
	await invalidateForkRemoteAvatarDecorationCache(moduleRef, user.id);
	return decorations.length > 0
		? { status: 'success', decorationCount: decorations.length }
		: { status: 'empty' };
}

/**
 * フラグ ON のとき、リモート Misskey の users/show をポーリングして
 * そのユーザーの装飾を fork テーブルに保存する。
 */
export async function syncForkRemoteAvatarDecorations(
	moduleRef: ModuleRef,
	db: DataSource,
	user: Pick<MiUser, 'id' | 'host' | 'uri'>,
): Promise<ForkAvatarDecorationSyncResult> {
	if (!forkFlags.avatar_decoration_federation) return { status: 'disabled' };

	let result: ForkAvatarDecorationSyncResult;
	try {
		result = await performSync(moduleRef, db, user);
	} catch (err) {
		logger.warn(`failed to sync remote avatar decorations for ${user.id}: ${err instanceof Error ? err.message : String(err)}`);
		result = { status: 'error' };
	}

	if (user.host != null && user.uri != null) {
		try {
			await recordSyncResult(db, user.id, result);
		} catch (err) {
			logger.warn(`failed to record remote avatar decoration sync state for ${user.id}: ${err instanceof Error ? err.message : String(err)}`);
		}
	}

	return result;
}
