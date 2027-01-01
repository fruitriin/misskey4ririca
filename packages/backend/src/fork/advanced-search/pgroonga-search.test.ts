/*
 * SPDX-FileCopyrightText: tpp57
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { describe, expect, test } from 'vitest';
import {
	buildPgroongaIndexPredicate,
	buildPgroongaSequentialPredicate,
	compilePgroongaTextCondition,
	pgroongaConditionCacheKey,
} from '@/core/SearchService.js';

describe('PGroonga note search', () => {
	describe('compilePgroongaTextCondition', () => {
		test('keeps the raw query for the simple search', () => {
			const condition = compilePgroongaTextCondition('東京 OR 大阪', {});
			expect(condition).toEqual({
				positiveQueries: ['東京 OR 大阪'],
				operator: 'and',
				excludeQueries: [],
			});
		});

		test('returns an empty condition for blank simple queries', () => {
			expect(compilePgroongaTextCondition('   ', {})).toEqual({
				positiveQueries: [],
				operator: 'and',
				excludeQueries: [],
			});
		});

		test('quotes literal terms for the advanced search', () => {
			const condition = compilePgroongaTextCondition('hello "world" -skip', {
				visibility: 'all',
				advancedSyntax: true,
			});
			expect(condition.operator).toBe('and');
			expect(condition.positiveQueries).toHaveLength(1);
			expect(condition.positiveQueries[0]).toBe('"hello" "\\"world\\""');
			expect(condition.excludeQueries).toEqual(['"skip"']);
		});

		test('combines OR terms in SQL instead of Groonga query syntax', () => {
			const condition = compilePgroongaTextCondition('東京 OR 大阪', {
				searchOperator: 'or',
			});
			expect(condition.operator).toBe('or');
			expect(condition.positiveQueries).toEqual(['"東京"', '"大阪"']);
			expect(condition.excludeQueries).toEqual([]);
		});

		test('includes explicit exclude words', () => {
			const condition = compilePgroongaTextCondition('hello', {
				excludeWords: ['spam', 'a"b\\c'],
			});
			expect(condition.excludeQueries).toEqual(['"spam"', '"a\\"b\\\\c"']);
		});
	});

	describe('buildPgroongaIndexPredicate', () => {
		test('builds an indexed AND condition', () => {
			const condition = compilePgroongaTextCondition('hello world', { visibility: 'all' });
			const predicate = buildPgroongaIndexPredicate(condition);
			expect(predicate).toEqual({
				sql: '((note.text &@~ :pgPos0))',
				params: { pgPos0: '"hello" "world"' },
			});
		});

		test('builds an indexed OR condition', () => {
			const condition = compilePgroongaTextCondition('東京 OR 大阪', { searchOperator: 'or' });
			const predicate = buildPgroongaIndexPredicate(condition);
			expect(predicate).toEqual({
				sql: '((note.text &@~ :pgPos0 OR note.text &@~ :pgPos1))',
				params: { pgPos0: '"東京"', pgPos1: '"大阪"' },
			});
		});

		test('adds exclusion as SQL NOT conditions', () => {
			const condition = compilePgroongaTextCondition('hello', { excludeWords: ['spam'] });
			const predicate = buildPgroongaIndexPredicate(condition);
			expect(predicate).toEqual({
				sql: '((note.text &@~ :pgPos0) AND (note.text IS NULL OR NOT (note.text &@~ :pgExc0)))',
				params: { pgPos0: '"hello"', pgExc0: '"spam"' },
			});
		});

		test('returns null when there is no text condition', () => {
			const condition = compilePgroongaTextCondition('', {});
			expect(buildPgroongaIndexPredicate(condition)).toBeNull();
		});
	});

	describe('buildPgroongaSequentialPredicate', () => {
		test('uses pgroonga_condition with the index name parameter', () => {
			const condition = compilePgroongaTextCondition('hello', { excludeWords: ['spam'] });
			const predicate = buildPgroongaSequentialPredicate(condition, 'bounded_note.text');
			expect(predicate).toEqual({
				sql: '((bounded_note.text &@~ pgroonga_condition(:pgPos0, index_name => :pgroongaIndexName)) AND (bounded_note.text IS NULL OR NOT (bounded_note.text &@~ pgroonga_condition(:pgExc0, index_name => :pgroongaIndexName))))',
				params: { pgPos0: '"hello"', pgExc0: '"spam"' },
			});
		});

		test('builds OR conditions', () => {
			const condition = compilePgroongaTextCondition('東京 OR 大阪', { searchOperator: 'or' });
			const predicate = buildPgroongaSequentialPredicate(condition, 'bounded_note.text');
			expect(predicate).toEqual({
				sql: '((bounded_note.text &@~ pgroonga_condition(:pgPos0, index_name => :pgroongaIndexName) OR bounded_note.text &@~ pgroonga_condition(:pgPos1, index_name => :pgroongaIndexName)))',
				params: { pgPos0: '"東京"', pgPos1: '"大阪"' },
			});
		});
	});

	test('cache keys ignore pagination and filters', () => {
		const a = compilePgroongaTextCondition('hello', { visibility: 'public', userId: 'u1' });
		const b = compilePgroongaTextCondition('hello', { visibility: 'home', userId: 'u2' });
		expect(pgroongaConditionCacheKey(a)).toBe(pgroongaConditionCacheKey(b));
	});
});
