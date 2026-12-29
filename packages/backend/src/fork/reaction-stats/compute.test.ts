/*
 * SPDX-FileCopyrightText: tpp57
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { describe, expect, test } from 'vitest';
import { buildReactionStats, normalizeReactionName } from './compute.js';

describe('reaction stats', () => {
	test('ホスト違いの同名カスタム絵文字を合算する', () => {
		expect(normalizeReactionName(':cat@a.example:')).toBe(':cat:');
		expect(normalizeReactionName(':cat@.:')).toBe(':cat:');
		expect(normalizeReactionName('👍')).toBe('👍');

		const snapshot = buildReactionStats([
			{ reaction: ':cat@a.example:', count: 2 },
			{ reaction: ':cat@b.example:', count: 1 },
			{ reaction: '👍', count: 3 },
		], new Date('2026-01-01T00:00:00Z'));
		expect(snapshot).toEqual({
			generatedAt: '2026-01-01T00:00:00.000Z',
			totalCount: 6,
			uniqueCount: 2,
			items: [
				{ rank: 1, reaction: ':cat:', count: 3, percentage: 50 },
				{ rank: 2, reaction: '👍', count: 3, percentage: 50 },
			],
		});
	});

	test('空データ', () => {
		expect(buildReactionStats([])).toMatchObject({ totalCount: 0, uniqueCount: 0, items: [] });
	});
});
