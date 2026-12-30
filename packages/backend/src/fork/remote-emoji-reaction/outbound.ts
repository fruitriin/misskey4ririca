/*
 * SPDX-FileCopyrightText: tpp57
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import type { EmojisRepository } from '@/models/_.js';
import type { MiEmoji } from '@/models/Emoji.js';

const decodeCustomEmojiRegexp = /^:([\w+-]+)(?:@([\w.-]+))?:$/;

export type ForkOutboundCustomEmojiReaction = {
	/** 送信 ActivityPub の content / _misskey_reaction に使う値 */
	reaction: string;
	/** tag に付ける絵文字。見つからない場合は null */
	emoji: MiEmoji | null;
};

/**
 * 送信する Like のリアクション文字列と、tag に付けるカスタム絵文字を解決する。
 *
 * リモートのカスタム絵文字リアクション（:name@host:）は、標準 Misskey の
 * 受信側が :name@host: を解釈できないため、:name: に正規化しつつ
 * Emoji tag で実体を伝える。
 */
export async function resolveForkOutboundCustomEmojiReaction(
	reaction: string,
	getLocalEmoji: (name: string) => MiEmoji | undefined,
	isSelfHost: (host: string) => boolean,
	emojisRepository: EmojisRepository,
): Promise<ForkOutboundCustomEmojiReaction> {
	const custom = decodeCustomEmojiRegexp.exec(reaction);
	if (custom == null) return { reaction, emoji: null };

	const name = custom[1];
	const host = custom[2];

	if (host == null || host === '.' || isSelfHost(host)) {
		return {
			reaction: `:${name}:`,
			emoji: getLocalEmoji(name) ?? null,
		};
	}

	const emoji = await emojisRepository.findOneBy({ host, name });
	return {
		reaction: `:${name}:`,
		emoji,
	};
}
