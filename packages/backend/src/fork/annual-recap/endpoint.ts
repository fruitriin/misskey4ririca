/*
 * SPDX-FileCopyrightText: tpp57
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { Inject, Injectable } from '@nestjs/common';
import type { DataSource } from 'typeorm';
import { Endpoint } from '@/server/api/endpoint-base.js';
import { DI } from '@/di-symbols.js';
import { IdService } from '@/core/IdService.js';
import { MiNote } from '@/models/Note.js';
import { MiForkAnnualRecap } from './entity.js';
import { getAnnualRecapAvailability, getAnnualRecapYearRange } from './period.js';
import {
	computeAnnualRecapStats,
	isCountableAnnualRecapNote,
	type AnnualRecapNoteInput,
	type AnnualRecapReactionRow,
	type AnnualRecapStats,
} from './stats.js';

const integer = { type: 'integer', optional: false, nullable: false } as const;
const rankingSchema = {
	type: 'object',
	optional: false,
	nullable: false,
	properties: {
		name: { type: 'string', optional: false, nullable: false },
		count: integer,
	},
} as const;
const highlightSchema = {
	type: 'object',
	optional: false,
	nullable: true,
	properties: {
		id: { type: 'string', optional: false, nullable: false },
		text: { type: 'string', optional: false, nullable: true },
		cw: { type: 'string', optional: false, nullable: true },
		postedAt: { type: 'string', optional: false, nullable: false },
		reactionCount: integer,
		renoteCount: integer,
		repliesCount: integer,
	},
} as const;

export const meta = {
	forkFlag: 'annual_recap',
	tags: ['account'],

	requireCredential: true,
	kind: 'read:account',

	limit: {
		duration: 60 * 1000,
		max: 30,
	},

	description: 'Get or recalculate the authenticated user\'s annual recap stats.',

	res: {
		type: 'object',
		optional: false,
		nullable: false,
		properties: {
			available: { type: 'boolean', optional: false, nullable: false },
			year: { type: 'integer', optional: false, nullable: true },
			asOf: { type: 'string', optional: false, nullable: false },
			validUntil: { type: 'string', optional: false, nullable: false },
			generatedAt: { type: 'string', optional: true, nullable: false },
			stats: {
				type: 'object',
				optional: false,
				nullable: true,
				properties: {
					notesCount: integer,
					activeDays: integer,
					longestStreak: integer,
					months: {
						type: 'array',
						optional: false,
						nullable: false,
						minItems: 12,
						maxItems: 12,
						items: integer,
					},
					topTags: {
						type: 'array',
						optional: false,
						nullable: false,
						items: rankingSchema,
					},
					reactions: {
						type: 'array',
						optional: false,
						nullable: false,
						items: rankingSchema,
					},
					receivedReactions: {
						type: 'array',
						optional: false,
						nullable: false,
						items: rankingSchema,
					},
					totalReceivedReactions: integer,
					busiestDay: {
						type: 'object',
						optional: false,
						nullable: true,
						properties: {
							month: integer,
							day: integer,
							count: integer,
						},
					},
					mostReacted: highlightSchema,
					mostRenoted: highlightSchema,
					mostReplied: highlightSchema,
				},
			},
		},
	},
} as const;

export const paramDef = {
	type: 'object',
	properties: {
		statusOnly: { type: 'boolean', default: false },
		includeFollowers: { type: 'boolean', default: false },
		regenerate: { type: 'boolean', default: false },
	},
	required: [],
} as const;

type StoredPayload = {
	version: number;
	stats: AnnualRecapStats;
};

function readStoredStats(payload: Record<string, unknown>): AnnualRecapStats | null {
	const stored = payload as Partial<StoredPayload> | null;
	if (stored?.version !== 1 || stored.stats == null) return null;
	return stored.stats;
}

@Injectable()
export default class extends Endpoint<typeof meta, typeof paramDef> { // eslint-disable-line import/no-default-export
	constructor(
		@Inject(DI.db)
		private db: DataSource,

		private idService: IdService,
	) {
		super(meta, paramDef, async (ps, me) => {
			const now = new Date();
			const availability = getAnnualRecapAvailability(now);

			const baseResponse = {
				available: availability.available,
				year: availability.year,
				asOf: availability.asOf,
				validUntil: availability.validUntil,
				stats: null,
			};

			if (ps.statusOnly || !availability.available || availability.year == null) {
				return baseResponse;
			}

			const year = availability.year;
			const includeFollowers = ps.includeFollowers === true;
			const repo = this.db.getRepository(MiForkAnnualRecap);

			const loadExisting = async () => {
				const row = await repo.findOneBy({ userId: me.id, year, includeFollowers });
				if (row == null) return null;
				const stats = readStoredStats(row.payload);
				if (stats == null) return null;
				return { row, stats };
			};

			if (!ps.regenerate) {
				const existing = await loadExisting();
				if (existing != null) {
					return {
						...baseResponse,
						generatedAt: existing.row.generatedAt.toISOString(),
						stats: existing.stats,
					};
				}
			}

			const stats = await this.computeStats(me.id, me.makeNotesHiddenBefore ?? null, year, includeFollowers, now);
			const saved = await this.db.transaction(async em => {
				await em.query('SELECT pg_advisory_xact_lock(hashtext($1))', [`fork_annual_recap:${me.id}:${year}:${includeFollowers ? 1 : 0}`]);
				const txRepo = em.getRepository(MiForkAnnualRecap);
				let row = await txRepo.findOneBy({ userId: me.id, year, includeFollowers });
				const payload: Record<string, unknown> = { version: 1, stats };
				if (row == null) {
					row = txRepo.create({
						id: this.idService.gen(now.getTime()),
						userId: me.id,
						year,
						includeFollowers,
						generatedAt: now,
						payload,
					});
				} else {
					row.generatedAt = now;
					row.payload = payload;
				}
				return await txRepo.save(row);
			});

			return {
				...baseResponse,
				generatedAt: saved.generatedAt.toISOString(),
				stats,
			};
		});
	}

	private async computeStats(userId: string, hiddenBefore: number | null, year: number, includeFollowers: boolean, now: Date): Promise<AnnualRecapStats> {
		const range = getAnnualRecapYearRange(year);
		const nowTime = now.getTime();
		const lowerId = this.idService.gen(range.start);
		const upperId = range.end <= nowTime ? this.idService.gen(range.end) : null;

		const notesRepo = this.db.getRepository(MiNote);
		const qb = notesRepo.createQueryBuilder('note')
			.select([
				'note.id',
				'note.visibility',
				'note.localOnly',
				'note.renoteId',
				'note.text',
				'note.cw',
				'note.replyId',
				'note.hasPoll',
				'note.fileIds',
				'note.tags',
				'note.reactions',
				'note.renoteCount',
				'note.repliesCount',
				'note.channelId',
			])
			.where('note.userId = :userId', { userId })
			.andWhere('note.id >= :lowerId', { lowerId });
		if (upperId != null) qb.andWhere('note.id < :upperId', { upperId });

		const rawNotes = await qb.getMany();

		const notes: AnnualRecapNoteInput[] = rawNotes
			.map(note => ({
				id: note.id,
				visibility: note.visibility,
				localOnly: note.localOnly,
				renoteId: note.renoteId,
				text: note.text,
				cw: note.cw,
				replyId: note.replyId,
				hasPoll: note.hasPoll,
				fileIds: note.fileIds ?? [],
				tags: note.tags ?? [],
				reactions: note.reactions ?? {},
				renoteCount: note.renoteCount,
				repliesCount: note.repliesCount,
				channelId: note.channelId,
				createdAt: this.idService.parse(note.id).date,
			}))
			.filter(note => isCountableAnnualRecapNote(note, includeFollowers, hiddenBefore));

		const givenParams: unknown[] = [userId, lowerId];
		let givenSql = 'SELECT reaction, COUNT(*)::int AS count FROM note_reaction WHERE "userId" = $1 AND id >= $2';
		if (upperId != null) {
			givenParams.push(upperId);
			givenSql += ' AND id < $3';
		}
		givenSql += ' GROUP BY reaction';
		const givenRows = await this.db.query(givenSql, givenParams) as AnnualRecapReactionRow[];

		let receivedRows: AnnualRecapReactionRow[] = [];
		if (notes.length > 0) {
			receivedRows = await this.db.query(
				'SELECT reaction, COUNT(*)::int AS count FROM note_reaction WHERE "noteId" = ANY($1::varchar[]) GROUP BY reaction',
				[notes.map(note => note.id)],
			) as AnnualRecapReactionRow[];
		}

		return computeAnnualRecapStats(notes, givenRows, receivedRows);
	}
}
