/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { describe, expect, test } from 'vitest';
import { isBannedEmailLocalPart, parseBannedEmailLocalParts } from '@/misc/is-banned-email-local-part.js';

describe('isBannedEmailLocalPart', () => {
	const banned = ['hello'];

	test('banned local part is rejected', () => {
		expect(isBannedEmailLocalPart('hello@example.com', banned)).toBe(true);
	});

	test('match is case-insensitive on both sides', () => {
		expect(isBannedEmailLocalPart('HeLLo@example.com', banned)).toBe(true);
		expect(isBannedEmailLocalPart('hello@example.com', ['HELLO'])).toBe(true);
	});

	test('surrounding whitespace in the list is ignored', () => {
		expect(isBannedEmailLocalPart('hello@example.com', [' hello '])).toBe(true);
	});

	test('only exact local part matches', () => {
		expect(isBannedEmailLocalPart('hello2@example.com', banned)).toBe(false);
		expect(isBannedEmailLocalPart('ohello@example.com', banned)).toBe(false);
		expect(isBannedEmailLocalPart('hello.world@example.com', banned)).toBe(false);
		expect(isBannedEmailLocalPart('hello+tag@example.com', banned)).toBe(false);
	});

	test('domain part is not considered', () => {
		expect(isBannedEmailLocalPart('user@hello.com', banned)).toBe(false);
	});

	test('uses the last @ as the separator', () => {
		expect(isBannedEmailLocalPart('"a@b"@example.com', ['"a@b"'])).toBe(true);
	});

	test('empty or missing list bans nothing', () => {
		expect(isBannedEmailLocalPart('hello@example.com', [])).toBe(false);
		expect(isBannedEmailLocalPart('hello@example.com', undefined)).toBe(false);
	});

	test('empty entries in the list never match', () => {
		expect(isBannedEmailLocalPart('@example.com', [''])).toBe(false);
	});

	test('address without @ is not banned here', () => {
		expect(isBannedEmailLocalPart('hello', banned)).toBe(false);
	});
});

describe('parseBannedEmailLocalParts', () => {
	test('a list of strings is kept', () => {
		expect(parseBannedEmailLocalParts(['hello', 'info'])).toEqual(['hello', 'info']);
	});

	test('non-string entries are dropped', () => {
		expect(parseBannedEmailLocalParts(['hello', 1, null, { a: 1 }, 'info'])).toEqual(['hello', 'info']);
	});

	test('anything that is not a list becomes empty', () => {
		expect(parseBannedEmailLocalParts(undefined)).toEqual([]);
		expect(parseBannedEmailLocalParts(null)).toEqual([]);
		expect(parseBannedEmailLocalParts('hello')).toEqual([]);
		expect(parseBannedEmailLocalParts({ hello: true })).toEqual([]);
	});
});
