/*
 * SPDX-FileCopyrightText: tpp57
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import type { DriveFileEntityService } from '@/core/entities/DriveFileEntityService.js';
import type { UsersRepository } from '@/models/_.js';
import type { MiDriveFile } from '@/models/DriveFile.js';
import { forkFlags, type ForkFlags } from '@/fork/flags.js';

/** リモートファイル整理時のアバター・バナー URL 同期が有効か。 */
export function isForkRemoteAvatarUrlSyncEnabled(flags: Pick<ForkFlags, 'remote_avatar_url_sync'> = forkFlags): boolean {
	return flags.remote_avatar_url_sync;
}

/**
 * リンク化されたリモートファイルをアバター・バナーに参照しているユーザーの URL を更新する。
 * URL の生成は本家の DriveFileEntityService.getPublicUrl に任せ、保存値の形式を揃える。
 */
export async function syncForkReferencingUserAvatarAndBannerUrls(
	file: MiDriveFile,
	usersRepository: UsersRepository,
	driveFileEntityService: DriveFileEntityService,
): Promise<void> {
	await Promise.all([
		usersRepository.update({ avatarId: file.id }, {
			avatarUrl: driveFileEntityService.getPublicUrl(file, 'avatar'),
		}),
		usersRepository.update({ bannerId: file.id }, {
			bannerUrl: driveFileEntityService.getPublicUrl(file),
		}),
	]);
}
