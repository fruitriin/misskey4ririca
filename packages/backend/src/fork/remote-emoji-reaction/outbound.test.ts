/*
 * SPDX-FileCopyrightText: tpp57
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { describe, expect, test, vi } from 'vitest';
import type { MiEmoji } from '@/models/Emoji.js';
import { resolveForkOutboundCustomEmojiReaction } from './outbound.js';

const localEmoji = { name: 'cat', host: null, localOnly: false } as MiEmoji;
const remoteEmoji = { name: 'cat', host: 'b.example', localOnly: false } as MiEmoji;
const selfHost = (host: string) => host === 'a.example';

describe('outbound remote custom emoji reaction', () => {
	test('リモート絵文字リアクションは :name: に正規化して絵文字を返す', async () => {
		const repository = { findOneBy: vi.fn().mockResolvedValue(remoteEmoji) };
		await expect(resolveForkOutboundCustomEmojiReaction(':cat@b.example:', () => localEmoji, selfHost, repository as never)).resolves.toEqual({
			reaction: ':cat:',
			emoji: remoteEmoji,
		});
		expect(repository.findOneBy).toHaveBeenCalledWith({ host: 'b.example', name: 'cat' });
	});

	test('ローカル絵文字はローカルキャッシュから引く', async () => {
		const repository = { findOneBy: vi.fn() };
		await expect(resolveForkOutboundCustomEmojiReaction(':cat:', () => localEmoji, selfHost, repository as never)).resolves.toEqual({
			reaction: ':cat:',
			emoji: localEmoji,
		});
		expect(repository.findOneBy).not.toHaveBeenCalled();
	});

	test('カスタム絵文字形式でなければ変更しない', async () => {
		const repository = { findOneBy: vi.fn() };
		await expect(resolveForkOutboundCustomEmojiReaction('👍', () => undefined, selfHost, repository as never)).resolves.toEqual({
			reaction: '👍',
			emoji: null,
		});
	});
});
