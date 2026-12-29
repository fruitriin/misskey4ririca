/*
 * SPDX-FileCopyrightText: tpp57
 * SPDX-License-Identifier: AGPL-3.0-only
 */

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

export type AnnualRecapResponse = {
	available: boolean;
	year: number | null;
	asOf: string;
	validUntil: string;
	generatedAt?: string;
	stats: AnnualRecapStats | null;
};
