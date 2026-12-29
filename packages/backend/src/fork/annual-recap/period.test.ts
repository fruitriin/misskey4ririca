/*
 * SPDX-FileCopyrightText: tpp57
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { describe, expect, test } from 'vitest';
import { getAnnualRecapAvailability, jstTime } from './period.js';

describe('annual recap availability', () => {
	test('12月10日から翌年1月31日まで利用可能', () => {
		const dec10 = new Date(jstTime(2026, 12, 10));
		expect(getAnnualRecapAvailability(dec10)).toMatchObject({ available: true, year: 2026 });

		const jan31 = new Date(jstTime(2027, 2, 1) - 1);
		expect(getAnnualRecapAvailability(jan31)).toMatchObject({ available: true, year: 2026 });
	});

	test('12月9日はまだ利用不可で12月10日まで待つ', () => {
		const dec9 = new Date(jstTime(2026, 12, 9) + 12 * 3600 * 1000);
		const result = getAnnualRecapAvailability(dec9);
		expect(result.available).toBe(false);
		expect(result.validUntil).toBe(new Date(jstTime(2026, 12, 10)).toISOString());
	});

	test('2月1日は終了して次の12月10日まで待つ', () => {
		const feb1 = new Date(jstTime(2027, 2, 1));
		const result = getAnnualRecapAvailability(feb1);
		expect(result.available).toBe(false);
		expect(result.year).toBe(2027);
		expect(result.validUntil).toBe(new Date(jstTime(2027, 12, 10)).toISOString());
	});
});
