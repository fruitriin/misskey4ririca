/*
 * SPDX-FileCopyrightText: tpp57
 * SPDX-License-Identifier: AGPL-3.0-only
 */

export type ReactionStatsRawRow = {
	reaction: string;
	count: number | string;
};

export type ReactionStatItem = {
	rank: number;
	reaction: string;
	count: number;
	percentage: number;
};

export type ReactionStatsSnapshot = {
	generatedAt: string;
	totalCount: number;
	uniqueCount: number;
	items: ReactionStatItem[];
};

export function normalizeReactionName(reaction: string): string {
	const match = /^:([^:@]+)(?:@[^:]*)?:$/.exec(reaction);
	return match == null ? reaction : `:${match[1]}:`;
}

export function buildReactionStats(rows: ReactionStatsRawRow[], generatedAt = new Date()): ReactionStatsSnapshot {
	const counts = new Map<string, number>();
	for (const row of rows) {
		const count = Number(row.count);
		if (!Number.isFinite(count) || count <= 0) continue;
		const name = normalizeReactionName(row.reaction);
		counts.set(name, (counts.get(name) ?? 0) + count);
	}
	const sorted = [...counts.entries()]
		.map(([reaction, count]) => ({ reaction, count }))
		.sort((a, b) => b.count - a.count || a.reaction.localeCompare(b.reaction));
	const totalCount = sorted.reduce((sum, item) => sum + item.count, 0);
	const uniqueCount = sorted.length;
	const items = sorted.map((item, index) => ({
		rank: index + 1,
		reaction: item.reaction,
		count: item.count,
		percentage: totalCount === 0 ? 0 : Math.round((item.count / totalCount) * 1000) / 10,
	}));
	return {
		generatedAt: generatedAt.toISOString(),
		totalCount,
		uniqueCount,
		items,
	};
}
