/*
 * SPDX-FileCopyrightText: tpp57
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { describe, expect, test } from 'vitest';
import { resolveForkRemoteReactionEmoji } from '@/fork/remote-emoji-reaction/emoji.js';

describe('resolveForkRemoteReactionEmoji', () => {
	test('reactionEmojis に name@host があればイベント用の絵文字を返す', () => {
		const reactionEmojis = {
			'emy9sfx1r@b.test': 'https://b.test/files/emoji.webp',
		};

		expect(resolveForkRemoteReactionEmoji('emy9sfx1r@b.test', reactionEmojis)).toEqual({
			name: 'emy9sfx1r@b.test',
			url: 'https://b.test/files/emoji.webp',
		});
	});

	test('reactionEmojis に無ければ null を返す', () => {
		expect(resolveForkRemoteReactionEmoji('emy9sfx1r@b.test', {})).toBeNull();
		expect(resolveForkRemoteReactionEmoji('missing', { other: 'https://example.com/emoji.webp' })).toBeNull();
	});
});
