/*
 * SPDX-FileCopyrightText: tpp57
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { describe, expect, test } from 'vitest';
import { computeAnnualRecapStats, isCountableAnnualRecapNote, normalizeReactionName, type AnnualRecapNoteInput } from './stats.js';

function note(overrides: Partial<AnnualRecapNoteInput> = {}): AnnualRecapNoteInput {
	return {
		id: 'note1',
		visibility: 'public',
		localOnly: false,
		renoteId: null,
		text: 'hello #misskey',
		cw: null,
		replyId: null,
		hasPoll: false,
		fileIds: [],
		tags: ['misskey'],
		reactions: { '👍': 2 },
		renoteCount: 0,
		repliesCount: 0,
		channelId: null,
		createdAt: new Date('2026-01-01T00:00:00Z'),
		...overrides,
	};
}

describe('annual recap stats', () => {
	test('対象外のノートを除外する', () => {
		expect(isCountableAnnualRecapNote(note(), false, null)).toBe(true);
		expect(isCountableAnnualRecapNote(note({ visibility: 'followers' }), false, null)).toBe(false);
		expect(isCountableAnnualRecapNote(note({ visibility: 'followers' }), true, null)).toBe(true);
		expect(isCountableAnnualRecapNote(note({ localOnly: true }), false, null)).toBe(false);
		expect(isCountableAnnualRecapNote(note({ visibility: 'specified' }), true, null)).toBe(false);
		expect(isCountableAnnualRecapNote(note({ renoteId: 'x', text: null, tags: [] }), true, null)).toBe(false);
	});

	test('活動日数・連続日数・月別・タグ・リアクションを集計する', () => {
		const notes = [
			note({ id: 'n1', createdAt: new Date('2026-01-01T15:00:00Z'), reactions: { '👍': 4 } }), // JST 1/2
			note({ id: 'n2', createdAt: new Date('2026-01-02T15:00:00Z'), reactions: { '👍': 1, ':cat@a.example:': 1 } }), // JST 1/3
			note({ id: 'n3', createdAt: new Date('2026-01-04T15:00:00Z'), reactions: { ':cat@b.example:': 1 } }), // JST 1/5
		];
		const stats = computeAnnualRecapStats(notes, [
			{ reaction: '👍', count: 4 },
			{ reaction: ':cat@a.example:', count: 2 },
			{ reaction: ':cat@b.example:', count: 1 },
		], [
			{ reaction: '👍', count: 3 },
		]);
		expect(stats.notesCount).toBe(3);
		expect(stats.activeDays).toBe(3);
		expect(stats.longestStreak).toBe(2);
		expect(stats.months[0]).toBe(3);
		expect(stats.topTags).toEqual([{ name: 'misskey', count: 3 }]);
		expect(stats.reactions).toEqual([
			{ name: '👍', count: 4 },
			{ name: ':cat:', count: 3 },
		]);
		expect(stats.receivedReactions).toEqual([{ name: '👍', count: 3 }]);
		expect(stats.totalReceivedReactions).toBe(3);
		expect(stats.busiestDay).toEqual({ month: 1, day: 2, count: 1 });
		expect(stats.mostReacted?.id).toBe('n1');
	});

	test('代表投稿は公開投稿だけを使い、CW がある場合は本文を出さない', () => {
		const notes = [
			note({ id: 'private', visibility: 'followers', reactions: { '👍': 100 } }),
			note({ id: 'cw', cw: 'warning', reactions: { '👍': 50 } }),
		];
		const stats = computeAnnualRecapStats(notes, [], []);
		expect(stats.mostReacted).toMatchObject({ id: 'cw', cw: 'warning', text: null });
		expect(stats.mostReacted?.reactionCount).toBe(50);
	});

	test('リアクション名を正規化する', () => {
		expect(normalizeReactionName(':cat@host.example:')).toBe(':cat:');
		expect(normalizeReactionName('👍')).toBe('👍');
	});
});
