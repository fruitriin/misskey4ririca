/*
 * SPDX-FileCopyrightText: tpp57
 * SPDX-License-Identifier: AGPL-3.0-only
 */

export const JST_OFFSET_MS = 9 * 60 * 60 * 1000;

export type AnnualRecapAvailability = {
	available: boolean;
	year: number | null;
	asOf: string;
	validUntil: string;
};

/** JST の指定日時を UTC epoch ms で返す。month は 1-based。 */
export function jstTime(year: number, month: number, day: number): number {
	return Date.UTC(year, month - 1, day) - JST_OFFSET_MS;
}

function jstParts(now: Date): { year: number; month: number; day: number } {
	const shifted = new Date(now.getTime() + JST_OFFSET_MS);
	return {
		year: shifted.getUTCFullYear(),
		month: shifted.getUTCMonth() + 1,
		day: shifted.getUTCDate(),
	};
}

/**
 * 年末振り返りの公開期間は 12月10日〜翌年1月31日（JST）。
 * 1月は前年分を表示する。
 */
export function getAnnualRecapAvailability(now: Date = new Date()): AnnualRecapAvailability {
	const { year, month, day } = jstParts(now);
	const asOf = now.toISOString();

	if (month === 12 && day >= 10) {
		return {
			available: true,
			year,
			asOf,
			validUntil: new Date(jstTime(year + 1, 2, 1)).toISOString(),
		};
	}

	if (month === 1) {
		return {
			available: true,
			year: year - 1,
			asOf,
			validUntil: new Date(jstTime(year, 2, 1)).toISOString(),
		};
	}

	// 12月10日より前、または2月以降は次の12月10日まで待つ
	return {
		available: false,
		year,
		asOf,
		validUntil: new Date(jstTime(year, 12, 10)).toISOString(),
	};
}

/** 対象年の [開始, 終了) を UTC epoch ms で返す。 */
export function getAnnualRecapYearRange(year: number): { start: number; end: number } {
	return {
		start: jstTime(year, 1, 1),
		end: jstTime(year + 1, 1, 1),
	};
}
