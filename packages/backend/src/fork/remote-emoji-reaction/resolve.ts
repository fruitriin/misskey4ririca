/*
 * SPDX-FileCopyrightText: tpp57
 * SPDX-License-Identifier: AGPL-3.0-only
 */

export type ForkCustomEmojiReactionLookup = {
	name: string;
	reacterHost: string | null;
	hosts: (string | null)[];
};

const decodeCustomEmojiRegexp = /^:([\w+-]+)(?:@([\w.-]+))?:$/;

/**
 * リモートのカスタム絵文字リアクションを、ノートやユーザーのホストも含めて
 * ローカルの emojis テーブルから探すための候補ホストを組み立てる。
 */
export function parseForkCustomEmojiReaction(
	reaction: string,
	userHost: string | null,
	noteHost: string | null,
	isSelfHost: (host: string) => boolean,
	toPunyNullable: (host: string | null) => string | null,
): ForkCustomEmojiReactionLookup | null {
	const custom = decodeCustomEmojiRegexp.exec(reaction);
	if (custom == null) return null;

	const name = custom[1];
	const reacterHost = toPunyNullable(userHost);
	const rawDeclaredHost = custom[2];
	const declaredHost = rawDeclaredHost == null
		? undefined
		: rawDeclaredHost === '.'
			? null
			: toPunyNullable(rawDeclaredHost);
	const resolvedDeclaredHost = declaredHost != null && isSelfHost(declaredHost) ? null : declaredHost;

	let hostsToSearch: (string | null | undefined)[];
	if (reacterHost == null) {
		hostsToSearch = resolvedDeclaredHost !== undefined
			? [resolvedDeclaredHost, null, noteHost]
			: [null, noteHost];
	} else {
		hostsToSearch = resolvedDeclaredHost !== undefined
			? [resolvedDeclaredHost, reacterHost]
			: [reacterHost];
	}

	const hosts = [...new Set(hostsToSearch.filter((host): host is string | null => host !== undefined))];
	return { name, reacterHost, hosts };
}
