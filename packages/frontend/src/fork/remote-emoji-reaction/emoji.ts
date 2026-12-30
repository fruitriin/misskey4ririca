/*
 * SPDX-FileCopyrightText: tpp57
 * SPDX-License-Identifier: AGPL-3.0-only
 */

export type ForkReactionEventEmoji = {
	name: string;
	url: string;
};

/**
 * リモートのカスタム絵文字リアクション (`:name@host:`) を、
 * ノートに含まれる `reactionEmojis` (`name@host` -> url) から解決する。
 *
 * リモートのカスタム絵文字は `customEmojisMap` (`/api/emojis` のローカル絵文字) に
 * 含まれないため、リアクション成功時の `reacted` イベント用にここで補完する。
 */
export function resolveForkRemoteReactionEmoji(
	emojiName: string,
	reactionEmojis: Record<string, string>,
): ForkReactionEventEmoji | null {
	const url = reactionEmojis[emojiName];
	if (url == null) return null;
	return { name: emojiName, url };
}
