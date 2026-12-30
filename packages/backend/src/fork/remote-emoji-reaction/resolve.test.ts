/*
 * SPDX-FileCopyrightText: tpp57
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { describe, expect, test } from 'vitest';
import { parseForkCustomEmojiReaction } from './resolve.js';

const toPuny = (host: string | null) => host == null ? null : host.toLowerCase();
const selfHost = (host: string) => host.toLowerCase() === 'a.example';

describe('remote custom emoji reaction lookup', () => {
	test('ローカルユーザーがホスト指定のリモート絵文字を使う', () => {
		expect(parseForkCustomEmojiReaction(':cat@b.example:', null, 'a.example', selfHost, toPuny)).toEqual({
			name: 'cat',
			reacterHost: null,
			hosts: ['b.example', null, 'a.example'],
		});
	});

	test('ローカルユーザーがホスト未指定の絵文字を使うとノートのホストも探す', () => {
		expect(parseForkCustomEmojiReaction(':cat:', null, 'b.example', selfHost, toPuny)).toEqual({
			name: 'cat',
			reacterHost: null,
			hosts: [null, 'b.example'],
		});
	});

	test('ローカルホストを @. やホスト名で指定した場合はローカル扱い', () => {
		expect(parseForkCustomEmojiReaction(':cat@.:', null, 'a.example', selfHost, toPuny)?.hosts).toEqual([null, 'a.example']);
		expect(parseForkCustomEmojiReaction(':cat@a.example:', null, null, selfHost, toPuny)?.hosts).toEqual([null]);
	});

	test('リモートユーザーは指定ホストまたは自分のホストだけを探す', () => {
		expect(parseForkCustomEmojiReaction(':cat@b.example:', 'r.example', 'a.example', selfHost, toPuny)?.hosts).toEqual(['b.example', 'r.example']);
		expect(parseForkCustomEmojiReaction(':cat:', 'r.example', 'a.example', selfHost, toPuny)?.hosts).toEqual(['r.example']);
	});

	test('カスタム絵文字形式でなければ null', () => {
		expect(parseForkCustomEmojiReaction('👍', null, null, selfHost, toPuny)).toBeNull();
	});
});
