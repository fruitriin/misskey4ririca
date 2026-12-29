/*
 * SPDX-FileCopyrightText: tpp57
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { shouldHideNoteByTime } from '@/misc/should-hide-note-by-time.js';
import { JST_OFFSET_MS } from './period.js';

export type AnnualRecapVisibility = 'public' | 'home' | 'followers' | 'specified';

export type AnnualRecapNoteInput = {
	id: string;
	visibility: AnnualRecapVisibility;
	localOnly: boolean;
	renoteId: string | null;
	text: string | null;
	cw: string | null;
	replyId: string | null;
	hasPoll: boolean;
	fileIds: string[];
	tags: string[];
	reactions: Record<string, number>;
	renoteCount: number;
	repliesCount: number;
	channelId: string | null;
	createdAt: Date;
};

export type AnnualRecapRanking = {
	name: string;
	count: number;
};

export type AnnualRecapHighlight = {
	id: string;
	text: string | null;
	cw: string | null;
	postedAt: string;
	reactionCount: number;
	renoteCount: number;
	repliesCount: number;
};

export type AnnualRecapStats = {
	notesCount: number;
	activeDays: number;
	longestStreak: number;
	months: number[];
	topTags: AnnualRecapRanking[];
	reactions: AnnualRecapRanking[];
	receivedReactions: AnnualRecapRanking[];
	totalReceivedReactions: number;
	busiestDay: { month: number; day: number; count: number } | null;
	mostReacted: AnnualRecapHighlight | null;
	mostRenoted: AnnualRecapHighlight | null;
	mostReplied: AnnualRecapHighlight | null;
};

export type AnnualRecapReactionRow = {
	reaction: string;
	count: number;
};

function isPureRenote(note: AnnualRecapNoteInput): boolean {
	return note.renoteId != null
		&& note.text == null
		&& note.cw == null
		&& note.replyId == null
		&& !note.hasPoll
		&& note.fileIds.length === 0;
}

/** 集計対象のノートか。指定範囲の自分の投稿のうち、純リノート・非表示・対象外の公開範囲を除く。 */
export function isCountableAnnualRecapNote(
	note: AnnualRecapNoteInput,
	includeFollowers: boolean,
	hiddenBefore: number | null | undefined,
): boolean {
	if (isPureRenote(note)) return false;
	if (note.visibility === 'specified') return false;
	if (!includeFollowers && (note.visibility === 'followers' || note.localOnly)) return false;
	if (hiddenBefore != null && shouldHideNoteByTime(hiddenBefore, note.createdAt)) return false;
	return true;
}

/** カスタム絵文字のホスト違いを同じ名前として扱う。 */
export function normalizeReactionName(reaction: string): string {
	const match = /^:([^:@]+)(?:@[^:]*)?:$/.exec(reaction);
	return match == null ? reaction : `:${match[1]}:`;
}

function aggregateReactionRows(rows: AnnualRecapReactionRow[]): AnnualRecapRanking[] {
	const counts = new Map<string, number>();
	for (const row of rows) {
		const count = Number(row.count);
		if (!Number.isFinite(count) || count <= 0) continue;
		const name = normalizeReactionName(row.reaction);
		counts.set(name, (counts.get(name) ?? 0) + count);
	}
	return [...counts.entries()]
		.map(([name, count]) => ({ name, count }))
		.sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
}

function reactionCount(note: AnnualRecapNoteInput): number {
	return Object.values(note.reactions ?? {}).reduce((sum, count) => {
		const n = Number(count);
		return sum + (Number.isFinite(n) && n > 0 ? n : 0);
	}, 0);
}

function pickHighlight(candidates: AnnualRecapNoteInput[], score: (note: AnnualRecapNoteInput) => number): AnnualRecapHighlight | null {
	let best: AnnualRecapNoteInput | null = null;
	let bestScore = 0;
	for (const note of candidates) {
		const value = score(note);
		if (value > bestScore || (value === bestScore && value > 0 && best != null && note.id > best.id)) {
			best = note;
			bestScore = value;
		}
	}
	if (best == null || bestScore <= 0) return null;
	return {
		id: best.id,
		// CW がある投稿は画像に本文を出さない
		text: best.cw == null ? best.text : null,
		cw: best.cw,
		postedAt: best.createdAt.toISOString(),
		reactionCount: reactionCount(best),
		renoteCount: best.renoteCount,
		repliesCount: best.repliesCount,
	};
}

export function computeAnnualRecapStats(
	notes: AnnualRecapNoteInput[],
	givenReactionRows: AnnualRecapReactionRow[],
	receivedReactionRows: AnnualRecapReactionRow[],
): AnnualRecapStats {
	const months = Array<number>(12).fill(0);
	const dayCounts = new Map<number, { month: number; day: number; count: number }>();
	const tagCounts = new Map<string, number>();

	for (const note of notes) {
		const jst = new Date(note.createdAt.getTime() + JST_OFFSET_MS);
		const month = jst.getUTCMonth();
		const day = jst.getUTCDate();
		months[month] = (months[month] ?? 0) + 1;

		const dayNumber = Math.floor(Date.UTC(jst.getUTCFullYear(), month, day) / 86400000);
		const dayEntry = dayCounts.get(dayNumber);
		if (dayEntry == null) {
			dayCounts.set(dayNumber, { month: month + 1, day, count: 1 });
		} else {
			dayEntry.count++;
		}

		for (const tag of new Set(note.tags ?? [])) {
			if (tag.length === 0) continue;
			tagCounts.set(tag, (tagCounts.get(tag) ?? 0) + 1);
		}
	}

	const sortedDays = [...dayCounts.keys()].sort((a, b) => a - b);
	let longestStreak = 0;
	let currentStreak = 0;
	let previousDay: number | null = null;
	for (const day of sortedDays) {
		currentStreak = previousDay != null && day === previousDay + 1 ? currentStreak + 1 : 1;
		longestStreak = Math.max(longestStreak, currentStreak);
		previousDay = day;
	}

	let busiestDay: AnnualRecapStats['busiestDay'] = null;
	for (const entry of dayCounts.values()) {
		if (busiestDay == null || entry.count > busiestDay.count) {
			busiestDay = { month: entry.month, day: entry.day, count: entry.count };
		}
	}

	const topTags = [...tagCounts.entries()]
		.map(([name, count]) => ({ name, count }))
		.sort((a, b) => b.count - a.count || a.name.localeCompare(b.name))
		.slice(0, 5);

	const highlightCandidates = notes.filter(note =>
		(note.visibility === 'public' || note.visibility === 'home')
		&& !note.localOnly
		&& note.channelId == null,
	);

	const totalReceivedReactions = receivedReactionRows.reduce((sum, row) => {
		const count = Number(row.count);
		return sum + (Number.isFinite(count) && count > 0 ? count : 0);
	}, 0);

	return {
		notesCount: notes.length,
		activeDays: dayCounts.size,
		longestStreak,
		months,
		topTags,
		reactions: aggregateReactionRows(givenReactionRows).slice(0, 5),
		receivedReactions: aggregateReactionRows(receivedReactionRows).slice(0, 5),
		totalReceivedReactions,
		busiestDay,
		mostReacted: pickHighlight(highlightCandidates, reactionCount),
		mostRenoted: pickHighlight(highlightCandidates, note => note.renoteCount),
		mostReplied: pickHighlight(highlightCandidates, note => note.repliesCount),
	};
}
