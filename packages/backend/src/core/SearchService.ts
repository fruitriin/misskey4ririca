/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { Inject, Injectable } from '@nestjs/common';
import { In } from 'typeorm';
import { DI } from '@/di-symbols.js';
import { type Config, FulltextSearchProvider } from '@/config.js';
import { bindThis } from '@/decorators.js';
import { MiNote } from '@/models/Note.js';
import type { MiMeta, NotesRepository } from '@/models/_.js';
import { MiUser } from '@/models/_.js';
import { sqlLikeEscape } from '@/misc/sql-like-escape.js';
import { isUserRelated } from '@/misc/is-user-related.js';
import { CacheService } from '@/core/CacheService.js';
import { QueryService } from '@/core/QueryService.js';
import { IdService } from '@/core/IdService.js';
import { LoggerService } from '@/core/LoggerService.js';
import type { Index, Meilisearch } from 'meilisearch';

type K = string;
type V = string | number | boolean;
type Q =
	{ op: '=', k: K, v: V } |
	{ op: '!=', k: K, v: V } |
	{ op: '>', k: K, v: number } |
	{ op: '<', k: K, v: number } |
	{ op: '>=', k: K, v: number } |
	{ op: '<=', k: K, v: number } |
	{ op: 'is null', k: K } |
	{ op: 'is not null', k: K } |
	{ op: 'and', qs: Q[] } |
	{ op: 'or', qs: Q[] } |
	{ op: 'not', q: Q };

export type SearchOpts = {
	userId?: MiNote['userId'] | null;
	channelId?: MiNote['channelId'] | null;
	host?: string | null;
	rangeStartAt?: number | null;
	rangeEndAt?: number | null;
};

export type SearchPagination = {
	untilId?: MiNote['id'];
	sinceId?: MiNote['id'];
	limit: number;
};

function compileValue(value: V): string {
	if (typeof value === 'string') {
		return `'${value.replaceAll('\\', '\\\\').replaceAll('\'', '\\\'')}'`;
	} else if (typeof value === 'number') {
		return value.toString();
	} else if (typeof value === 'boolean') {
		return value.toString();
	}
	throw new Error('unrecognized value');
}

function compileQuery(q: Q): string {
	switch (q.op) {
		case '=': return `(${q.k} = ${compileValue(q.v)})`;
		case '!=': return `(${q.k} != ${compileValue(q.v)})`;
		case '>': return `(${q.k} > ${compileValue(q.v)})`;
		case '<': return `(${q.k} < ${compileValue(q.v)})`;
		case '>=': return `(${q.k} >= ${compileValue(q.v)})`;
		case '<=': return `(${q.k} <= ${compileValue(q.v)})`;
		case 'and': return q.qs.length === 0 ? '' : `(${ q.qs.map(_q => compileQuery(_q)).join(' AND ') })`;
		case 'or': return q.qs.length === 0 ? '' : `(${ q.qs.map(_q => compileQuery(_q)).join(' OR ') })`;
		case 'is null': return `(${q.k} IS NULL)`;
		case 'is not null': return `(${q.k} IS NOT NULL)`;
		case 'not': return `(NOT ${compileQuery(q.q)})`;
		default: throw new Error('unrecognized query operator');
	}
}

const NOTE_TEXT_ID_PGROONGA_INDEX = 'IDX_NOTE_TEXT_ID_PGROONGA';
const PGROONGA_TABLE_CACHE_TTL_MS = 5 * 60_000;
const PGROONGA_TABLE_CACHE_RETRY_MS = 60_000;
// Cap batch fetching at 5 batches (up to 1,000 candidates) to avoid timeouts when recent hits are all filtered out.
const PGROONGA_SELECT_MAX_BATCHES = 5;

export function escapeGroongaString(value: string): string {
	return value.replaceAll('\\', '\\\\').replaceAll('"', '\\"');
}

export function extractGroongaSelectIds(raw: unknown): string[] {
	const parsed = typeof raw === 'string' ? JSON.parse(raw) : raw;
	if (!Array.isArray(parsed) || !Array.isArray(parsed[0])) {
		throw new Error('Unexpected PGroonga select response format');
	}
	const returnCode = parsed[0][0];
	if (typeof returnCode !== 'number' || returnCode !== 0) {
		const message = typeof parsed[0][3] === 'string' ? parsed[0][3] : 'Unknown Groonga error';
		throw new Error(`PGroonga select failed (code=${String(returnCode)}): ${message}`);
	}
	const resultSet = parsed[1]?.[0];
	if (!Array.isArray(resultSet) || resultSet.length <= 2) return [];
	const ids: string[] = [];
	for (let i = 2; i < resultSet.length; i++) {
		const row = resultSet[i];
		if (Array.isArray(row) && typeof row[0] === 'string') {
			ids.push(row[0]);
		}
	}
	return ids;
}

@Injectable()
export class SearchService {
	private readonly meilisearchIndexScope: 'local' | 'global' | string[] = 'local';
	private readonly meilisearchNoteIndex: Index | null = null;
	private readonly provider: FulltextSearchProvider;
	private pgroongaTableNameCache: { value: string | null; expiresAt: number } | null = null;

	constructor(
		@Inject(DI.config)
		private config: Config,

		@Inject(DI.meilisearch)
		private meilisearch: Meilisearch | null,

		@Inject(DI.notesRepository)
		private notesRepository: NotesRepository,

		private cacheService: CacheService,
		private queryService: QueryService,
		private idService: IdService,
		private loggerService: LoggerService,

		@Inject(DI.meta)
		private meta: MiMeta,
	) {
		if (meilisearch) {
			this.meilisearchNoteIndex = meilisearch.index(`${config.meilisearch!.index}---notes`);
			this.meilisearchNoteIndex.updateSettings({
				searchableAttributes: [
					'text',
					'cw',
				],
				sortableAttributes: [
					'createdAt',
				],
				filterableAttributes: [
					'createdAt',
					'userId',
					'userHost',
					'channelId',
					'tags',
				],
				typoTolerance: {
					enabled: false,
				},
				pagination: {
					maxTotalHits: 10000,
				},
			});
		}

		if (config.meilisearch?.scope) {
			this.meilisearchIndexScope = config.meilisearch.scope;
		}

		this.provider = config.fulltextSearch?.provider ?? 'sqlLike';
		this.loggerService.getLogger('SearchService').info(`-- Provider: ${this.provider}`);
	}

	@bindThis
	public async indexNote(note: MiNote): Promise<void> {
		if (!this.meilisearch) return;
		if (note.text == null && note.cw == null) return;
		if (!['home', 'public'].includes(note.visibility)) return;

		switch (this.meilisearchIndexScope) {
			case 'global':
				break;

			case 'local':
				if (note.userHost == null) break;
				return;

			default: {
				if (note.userHost == null) break;
				if (this.meilisearchIndexScope.includes(note.userHost)) break;
				return;
			}
		}

		await this.meilisearchNoteIndex?.addDocuments([{
			id: note.id,
			createdAt: this.idService.parse(note.id).date.getTime(),
			userId: note.userId,
			userHost: note.userHost,
			channelId: note.channelId,
			cw: note.cw,
			text: note.text,
			tags: note.tags,
		}], {
			primaryKey: 'id',
		});
	}

	@bindThis
	public async unindexNote(note: MiNote): Promise<void> {
		if (!this.meilisearch) return;
		if (!['home', 'public'].includes(note.visibility)) return;

		await this.meilisearchNoteIndex?.deleteDocument(note.id);
	}

	@bindThis
	public async searchNote(
		q: string,
		me: MiUser | null,
		opts: SearchOpts,
		pagination: SearchPagination,
	): Promise<MiNote[]> {
		switch (this.provider) {
			case 'sqlLike': {
				return this.searchNoteByLike(q, me, opts, pagination);
			}
			case 'sqlPgroonga': {
				return this.searchNoteByPgroonga(q, me, opts, pagination);
			}
			case 'meilisearch': {
				return this.searchNoteByMeilisearch(q, me, opts, pagination);
			}
			default: {
				const _: never = this.provider;
				return [];
			}
		}
	}

	private async resolvePgroongaTableName(): Promise<string | null> {
		const now = Date.now();
		if (this.pgroongaTableNameCache != null && now < this.pgroongaTableNameCache.expiresAt) {
			return this.pgroongaTableNameCache.value;
		}

		try {
			const rows = await this.notesRepository.query(
				`SELECT pgroonga_table_name('"${NOTE_TEXT_ID_PGROONGA_INDEX}"') AS "tableName"
				FROM pg_class c
				INNER JOIN pg_index i ON i.indexrelid = c.oid
				WHERE c.relname = $1
					AND pg_table_is_visible(c.oid)
					AND i.indisvalid = true
					AND i.indisready = true
				LIMIT 1`,
				[NOTE_TEXT_ID_PGROONGA_INDEX],
			) as Array<{ tableName?: unknown }>;
			const tableName = typeof rows?.[0]?.tableName === 'string' && rows[0].tableName.length > 0
				? rows[0].tableName
				: null;
			this.pgroongaTableNameCache = {
				value: tableName,
				expiresAt: now + (tableName != null ? PGROONGA_TABLE_CACHE_TTL_MS : PGROONGA_TABLE_CACHE_RETRY_MS),
			};
			return tableName;
		} catch (err) {
			this.loggerService.getLogger('SearchService').warn(`Failed to resolve PGroonga table for ${NOTE_TEXT_ID_PGROONGA_INDEX}, falling back to SQL query: ${err instanceof Error ? err.message : String(err)}`);
			this.pgroongaTableNameCache = {
				value: null,
				expiresAt: now + PGROONGA_TABLE_CACHE_RETRY_MS,
			};
			return null;
		}
	}

	@bindThis
	private async searchNoteByPgroonga(
		q: string,
		me: MiUser | null,
		opts: SearchOpts,
		pagination: SearchPagination,
	): Promise<MiNote[]> {
		if (me == null && this.meta.ugcVisibilityForVisitor === 'none') {
			return [];
		}

		// Narrowly scoped queries (userId/channelId/host/local-only) already use selective B-tree or PGroonga plans.
		if (
			q.trim().length === 0
			|| opts.userId != null
			|| opts.channelId != null
			|| opts.host != null
			|| (me == null && this.meta.ugcVisibilityForVisitor === 'local')
		) {
			return this.searchNoteByLike(q, me, opts, pagination);
		}

		const groongaTableName = await this.resolvePgroongaTableName();
		if (groongaTableName == null) {
			return this.searchNoteByLike(q, me, opts, pagination);
		}

		const isAsc = pagination.sinceId != null && pagination.untilId == null;
		const rangeStartId = opts.rangeStartAt != null ? this.idService.gen(opts.rangeStartAt - 1) : undefined;
		const rangeEndId = opts.rangeEndAt != null ? this.idService.gen(opts.rangeEndAt + 1) : undefined;

		let cursorMinId = pagination.sinceId != null && rangeStartId != null
			? (pagination.sinceId > rangeStartId ? pagination.sinceId : rangeStartId)
			: (pagination.sinceId ?? rangeStartId);
		let cursorMaxId = pagination.untilId != null && rangeEndId != null
			? (pagination.untilId < rangeEndId ? pagination.untilId : rangeEndId)
			: (pagination.untilId ?? rangeEndId);

		if (cursorMinId != null && cursorMaxId != null && cursorMinId >= cursorMaxId) {
			return [];
		}

		try {
			const batchLimit = Math.min(Math.max(pagination.limit * 4, 50), 200);
			const collected: MiNote[] = [];
			const seenIds = new Set<string>();

			for (let batch = 0; batch < PGROONGA_SELECT_MAX_BATCHES; batch++) {
				const filters: string[] = [];
				if (cursorMinId != null) {
					filters.push(`id > "${escapeGroongaString(cursorMinId)}"`);
				}
				if (cursorMaxId != null) {
					filters.push(`id < "${escapeGroongaString(cursorMaxId)}"`);
				}

				const args: string[] = [
					'table', groongaTableName,
					'match_columns', 'text',
					'query', q,
					'query_flags', 'ALLOW_LEADING_NOT',
					'sort_keys', isAsc ? 'id' : '-id',
					'limit', String(batchLimit),
					'output_columns', 'id',
				];
				if (filters.length > 0) {
					args.push('filter', filters.join(' && '));
				}

				const selectRows = await this.notesRepository.query(
					'SELECT pgroonga_command(\'select\', $1::text[]) AS "res"',
					[args],
				) as Array<{ res?: unknown }>;

				const candidateIds = extractGroongaSelectIds(selectRows?.[0]?.res);
				if (candidateIds.length === 0) {
					break;
				}

				const query = this.notesRepository.createQueryBuilder('note')
					.innerJoinAndSelect('note.user', 'user')
					.leftJoinAndSelect('note.reply', 'reply')
					.leftJoinAndSelect('note.renote', 'renote')
					.leftJoinAndSelect('reply.user', 'replyUser')
					.leftJoinAndSelect('renote.user', 'renoteUser')
					.where('note.id IN (:...noteIds)', { noteIds: candidateIds });

				this.queryService.generateVisibilityQuery(query, me);
				if (me == null) this.queryService.generateUgcVisibilityQueryForVisitor(query);
				this.queryService.generateBaseNoteFilteringQuery(query, me);

				const notes = await query.getMany();
				for (const note of notes) {
					if (!seenIds.has(note.id)) {
						seenIds.add(note.id);
						collected.push(note);
					}
				}

				if (collected.length >= pagination.limit || candidateIds.length < batchLimit) {
					break;
				}

				const lastCandidateId = candidateIds[candidateIds.length - 1];
				if (isAsc) {
					cursorMinId = lastCandidateId;
				} else {
					cursorMaxId = lastCandidateId;
				}
			}

			collected.sort((a, b) => {
				if (a.id === b.id) return 0;
				return isAsc ? (a.id < b.id ? -1 : 1) : (a.id > b.id ? -1 : 1);
			});

			return collected.slice(0, pagination.limit);
		} catch (err) {
			this.pgroongaTableNameCache = null;
			this.loggerService.getLogger('SearchService').warn(`PGroonga command search failed, falling back to SQL query: ${err instanceof Error ? err.message : String(err)}`);
			return this.searchNoteByLike(q, me, opts, pagination);
		}
	}

	@bindThis
	private async searchNoteByLike(
		q: string,
		me: MiUser | null,
		opts: SearchOpts,
		pagination: SearchPagination,
	): Promise<MiNote[]> {
		const query = this.queryService.makePaginationQuery(this.notesRepository.createQueryBuilder('note'), pagination.sinceId, pagination.untilId);

		if (opts.userId) {
			query.andWhere('note.userId = :userId', { userId: opts.userId });
		} else if (opts.channelId) {
			query.andWhere('note.channelId = :channelId', { channelId: opts.channelId });
		}

		query
			.innerJoinAndSelect('note.user', 'user')
			.leftJoinAndSelect('note.reply', 'reply')
			.leftJoinAndSelect('note.renote', 'renote')
			.leftJoinAndSelect('reply.user', 'replyUser')
			.leftJoinAndSelect('renote.user', 'renoteUser');

		if (this.config.fulltextSearch?.provider === 'sqlPgroonga') {
			query.andWhere('note.text &@~ :q', { q });
		} else {
			query.andWhere('LOWER(note.text) LIKE :q', { q: `%${ sqlLikeEscape(q.toLowerCase()) }%` });
		}

		if (opts.host) {
			if (opts.host === '.') {
				query.andWhere('note.userHost IS NULL');
			} else {
				query.andWhere('note.userHost = :host', { host: opts.host });
			}
		}

		if (opts.rangeStartAt != null) {
			const date = this.idService.gen(opts.rangeStartAt - 1);
			query.andWhere('note.id > :rangeStartAt', { rangeStartAt: date });
		}

		if (opts.rangeEndAt != null) {
			const date = this.idService.gen(opts.rangeEndAt + 1);
			query.andWhere('note.id < :rangeEndAt', { rangeEndAt: date });
		}

		this.queryService.generateVisibilityQuery(query, me);
		if (me == null) this.queryService.generateUgcVisibilityQueryForVisitor(query);
		this.queryService.generateBaseNoteFilteringQuery(query, me);

		return query.limit(pagination.limit).getMany();
	}

	@bindThis
	private async searchNoteByMeilisearch(
		q: string,
		me: MiUser | null,
		opts: SearchOpts,
		pagination: SearchPagination,
	): Promise<MiNote[]> {
		if (!this.meilisearch || !this.meilisearchNoteIndex) {
			throw new Error('Meilisearch is not available');
		}

		const filter: Q = {
			op: 'and',
			qs: [],
		};
		if (pagination.untilId) filter.qs.push({
			op: '<',
			k: 'createdAt',
			v: this.idService.parse(pagination.untilId).date.getTime(),
		});
		if (opts.rangeEndAt) filter.qs.push({
			op: '<=',
			k: 'createdAt',
			v: opts.rangeEndAt,
		});
		if (pagination.sinceId) filter.qs.push({
			op: '>',
			k: 'createdAt',
			v: this.idService.parse(pagination.sinceId).date.getTime(),
		});
		if (opts.rangeStartAt) filter.qs.push({
			op: '>=',
			k: 'createdAt',
			v: opts.rangeStartAt,
		});
		if (opts.userId) filter.qs.push({ op: '=', k: 'userId', v: opts.userId });
		if (opts.channelId) filter.qs.push({ op: '=', k: 'channelId', v: opts.channelId });
		if (opts.host) {
			if (opts.host === '.') {
				filter.qs.push({ op: 'is null', k: 'userHost' });
			} else {
				filter.qs.push({ op: '=', k: 'userHost', v: opts.host });
			}
		}
		if (me == null) {
			if (this.meta.ugcVisibilityForVisitor === 'none') return [];
			if (this.meta.ugcVisibilityForVisitor === 'local') filter.qs.push({ op: 'is null', k: 'userHost' });
		}

		const res = await this.meilisearchNoteIndex.search(q, {
			sort: ['createdAt:desc'],
			matchingStrategy: 'all',
			attributesToRetrieve: ['id', 'createdAt'],
			filter: compileQuery(filter),
			limit: pagination.limit,
		});
		if (res.hits.length === 0) {
			return [];
		}

		const [
			userIdsWhoMeMuting,
			userIdsWhoBlockingMe,
		] = me
			? await Promise.all([
				this.cacheService.userMutingsCache.fetch(me.id),
				this.cacheService.userBlockedCache.fetch(me.id),
			])
			: [new Set<string>(), new Set<string>()];

		const query = this.notesRepository.createQueryBuilder('note')
			.innerJoinAndSelect('note.user', 'user')
			.leftJoinAndSelect('note.reply', 'reply')
			.leftJoinAndSelect('note.renote', 'renote')
			.leftJoinAndSelect('reply.user', 'replyUser')
			.leftJoinAndSelect('renote.user', 'renoteUser');

		query.where('note.id IN (:...noteIds)', { noteIds: res.hits.map(x => x.id) });

		this.queryService.generateBlockedHostQueryForNote(query);
		this.queryService.generateSuspendedUserQueryForNote(query);

		const notes = (await query.getMany()).filter(note => {
			if (me && isUserRelated(note, userIdsWhoBlockingMe)) return false;
			if (me && isUserRelated(note, userIdsWhoMeMuting)) return false;
			return true;
		});

		return notes.sort((a, b) => a.id > b.id ? -1 : 1);
	}
}
