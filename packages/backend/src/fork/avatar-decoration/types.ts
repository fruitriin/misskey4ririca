/*
 * SPDX-FileCopyrightText: tpp57
 * SPDX-License-Identifier: AGPL-3.0-only
 */

export const FORK_AVATAR_DECORATION_SYNC_JOB = 'sync';

export type ForkAvatarDecorationSyncJobData = {
	userId: string;
};

export type ForkAvatarDecorationSyncStatus = 'success' | 'empty' | 'unsupported' | 'error' | 'disabled';

export type ForkAvatarDecorationSyncResult = {
	status: ForkAvatarDecorationSyncStatus;
	decorationCount?: number;
};
