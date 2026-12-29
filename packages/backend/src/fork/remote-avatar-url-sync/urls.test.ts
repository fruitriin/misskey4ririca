/*
 * SPDX-FileCopyrightText: tpp57
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { describe, expect, test, vi } from 'vitest';
import type { DriveFileEntityService } from '@/core/entities/DriveFileEntityService.js';
import type { UsersRepository } from '@/models/_.js';
import type { MiDriveFile } from '@/models/DriveFile.js';
import {
	isForkRemoteAvatarUrlSyncEnabled,
	syncForkReferencingUserAvatarAndBannerUrls,
} from './urls.js';

describe('fork remote avatar URL sync', () => {
	test('フラグの状態を返す', () => {
		expect(isForkRemoteAvatarUrlSyncEnabled({ remote_avatar_url_sync: false })).toBe(false);
		expect(isForkRemoteAvatarUrlSyncEnabled({ remote_avatar_url_sync: true })).toBe(true);
	});

	test('参照中のアバター・バナー URL を getPublicUrl の値で更新する', async () => {
		const file = { id: 'file1' } as MiDriveFile;
		const update = vi.fn().mockResolvedValue({ affected: 1 });
		const getPublicUrl = vi.fn((_file: MiDriveFile, mode?: 'avatar') => (
			mode === 'avatar' ? 'https://example.test/avatar-proxy' : 'https://example.test/banner-proxy'
		));

		await syncForkReferencingUserAvatarAndBannerUrls(
			file,
			{ update } as unknown as UsersRepository,
			{ getPublicUrl } as unknown as DriveFileEntityService,
		);

		expect(getPublicUrl).toHaveBeenCalledWith(file, 'avatar');
		expect(getPublicUrl).toHaveBeenCalledWith(file);
		expect(update).toHaveBeenCalledWith({ avatarId: 'file1' }, {
			avatarUrl: 'https://example.test/avatar-proxy',
		});
		expect(update).toHaveBeenCalledWith({ bannerId: 'file1' }, {
			bannerUrl: 'https://example.test/banner-proxy',
		});
	});
});
