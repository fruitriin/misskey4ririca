/*
 * SPDX-FileCopyrightText: tpp57
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { describe, expect, test } from 'vitest';
import {
	HOST_MAX_DELAY_MS,
	HOST_MIN_INTERVAL_MS,
	USER_FAILURE_BASE_MS,
	USER_FAILURE_MAX_MS,
	computeFailureBackoffMs,
	isHostDelayAcceptable,
	nextHostSchedule,
} from './sync-policy.js';

describe('fork avatar decoration sync policy', () => {
	test('失敗回数に応じて指数バックオフし上限で止まる', () => {
		expect(computeFailureBackoffMs(1)).toBe(USER_FAILURE_BASE_MS);
		expect(computeFailureBackoffMs(2)).toBe(USER_FAILURE_BASE_MS * 2);
		expect(computeFailureBackoffMs(3)).toBe(USER_FAILURE_BASE_MS * 4);
		expect(computeFailureBackoffMs(100)).toBe(USER_FAILURE_MAX_MS);
		expect(computeFailureBackoffMs(Number.NaN)).toBe(USER_FAILURE_BASE_MS);
	});

	test('ホストの予約時刻は過去なら現在、未来ならその時刻から間隔を空ける', () => {
		const now = new Date('2026-12-28T12:00:00.000Z');
		const first = nextHostSchedule(null, now);
		expect(first.scheduledAt.getTime()).toBe(now.getTime());
		expect(first.nextAllowedAt.getTime()).toBe(now.getTime() + HOST_MIN_INTERVAL_MS);

		const past = new Date(now.getTime() - 1000);
		const afterPast = nextHostSchedule(past, now);
		expect(afterPast.scheduledAt.getTime()).toBe(now.getTime());

		const future = new Date(now.getTime() + 3000);
		const afterFuture = nextHostSchedule(future, now);
		expect(afterFuture.scheduledAt.getTime()).toBe(future.getTime());
		expect(afterFuture.nextAllowedAt.getTime()).toBe(future.getTime() + HOST_MIN_INTERVAL_MS);
	});

	test('ホストの待ち時間が上限を超えたら投入しない', () => {
		const now = new Date('2026-12-28T12:00:00.000Z');
		expect(isHostDelayAcceptable(new Date(now.getTime() + HOST_MAX_DELAY_MS), now)).toBe(true);
		expect(isHostDelayAcceptable(new Date(now.getTime() + HOST_MAX_DELAY_MS + 1), now)).toBe(false);
	});
});
