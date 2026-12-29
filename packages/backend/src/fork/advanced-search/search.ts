/*
 * SPDX-FileCopyrightText: tpp57
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { Inject, Injectable } from '@nestjs/common';
import { Endpoint } from '@/server/api/endpoint-base.js';
import { SearchService } from '@/core/SearchService.js';
import { NoteEntityService } from '@/core/entities/NoteEntityService.js';
import { RoleService } from '@/core/RoleService.js';
import { IdService } from '@/core/IdService.js';
import { ApiError } from '@/server/api/error.js';

export const meta = {
	forkFlag: 'advanced_note_search',
	tags: ['notes'],

	requireCredential: false,

	limit: {
		duration: 60 * 1000,
		max: 60,
	},

	res: {
		type: 'array',
		optional: false,
		nullable: false,
		items: {
			type: 'object',
			optional: false,
			nullable: false,
			ref: 'Note',
		},
	},

	errors: {
		unavailable: {
			message: 'Search of notes unavailable.',
			code: 'UNAVAILABLE',
			id: '0b44998d-77aa-4427-80d0-d2c9b8523011',
		},
	},
} as const;

export const paramDef = {
	type: 'object',
	properties: {
		query: { type: 'string', minLength: 0, default: '' },
		rangeStartAt: { type: 'integer', nullable: true },
		rangeEndAt: { type: 'integer', nullable: true },
		sinceId: { type: 'string', format: 'misskey:id' },
		untilId: { type: 'string', format: 'misskey:id' },
		sinceDate: { type: 'integer' },
		untilDate: { type: 'integer' },
		limit: { type: 'integer', minimum: 1, maximum: 100, default: 10 },
		offset: { type: 'integer', default: 0 },
		host: {
			type: 'string',
			description: 'The local host is represented with `.`.',
		},
		userId: { type: 'string', format: 'misskey:id', nullable: true, default: null },
		channelId: { type: 'string', format: 'misskey:id', nullable: true, default: null },
		visibility: {
			type: 'string',
			enum: ['all', 'public', 'home', 'followers', 'specified'],
			default: 'all',
		},
		hasFiles: { type: 'string', enum: ['all', 'with', 'without'], default: 'all' },
		hasCw: { type: 'string', enum: ['all', 'with', 'without'], default: 'all' },
		hasReply: { type: 'string', enum: ['all', 'with', 'without'], default: 'all' },
		hasPoll: { type: 'string', enum: ['all', 'with', 'without'], default: 'all' },
		searchOperator: { type: 'string', enum: ['and', 'or'], default: 'and' },
		excludeWords: {
			type: 'array',
			items: { type: 'string' },
			default: [],
		},
		advancedSyntax: { type: 'boolean', default: false },
	},
	required: [],
} as const;

function splitGroupedTerms(query: string): string[] {
	const terms: string[] = [];
	let depth = 0;
	let start = 0;
	for (let i = 0; i < query.length; i++) {
		if (query[i] === '(') depth++;
		else if (query[i] === ')') {
			if (depth === 0) return query.split(/\s+/);
			depth--;
		}
		if (depth === 0 && /\s/.test(query[i])) {
			terms.push(query.slice(start, i));
			start = i + 1;
		}
	}
	if (depth !== 0) return query.split(/\s+/);
	terms.push(query.slice(start));
	return terms;
}

@Injectable()
export default class extends Endpoint<typeof meta, typeof paramDef> { // eslint-disable-line import/no-default-export
	constructor(
		private noteEntityService: NoteEntityService,
		private searchService: SearchService,
		private roleService: RoleService,
		private idService: IdService,
	) {
		super(meta, paramDef, async (ps, me) => {
			const untilId = ps.untilId ?? (ps.untilDate ? this.idService.gen(ps.untilDate) : undefined);
			const sinceId = ps.sinceId ?? (ps.sinceDate ? this.idService.gen(ps.sinceDate) : undefined);

			const policies = await this.roleService.getUserPolicies(me ? me.id : null);
			if (!policies.canSearchNotes) {
				throw new ApiError(meta.errors.unavailable);
			}

			let searchQuery = ps.query;
			if (ps.query) {
				const rawTerms = ps.advancedSyntax && ps.searchOperator === 'or' ? splitGroupedTerms(ps.query) : ps.query.split(/\s+/);
				const terms = rawTerms.map(term => {
					try {
						return decodeURIComponent(term).trim();
					} catch {
						return term.trim();
					}
				}).filter(term => term !== '');
				if (terms.length > 0) {
					searchQuery = ps.searchOperator === 'and' ? terms.join(' ') : terms.join(' OR ');
				}
			}

			const notes = await this.searchService.searchNote(searchQuery, me, {
				userId: ps.userId,
				channelId: ps.channelId,
				host: ps.host,
				rangeStartAt: ps.rangeStartAt,
				rangeEndAt: ps.rangeEndAt,
				visibility: ps.visibility,
				hasFiles: ps.hasFiles,
				hasCw: ps.hasCw,
				hasReply: ps.hasReply,
				hasPoll: ps.hasPoll,
				searchOperator: ps.searchOperator,
				excludeWords: ps.excludeWords,
				advancedSyntax: ps.advancedSyntax,
			}, {
				untilId,
				sinceId,
				limit: ps.limit,
			});

			return await this.noteEntityService.packMany(notes, me);
		});
	}
}
