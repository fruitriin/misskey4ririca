/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { Inject, Injectable } from '@nestjs/common';
import { In } from 'typeorm';
import type { DataSource, QueryRunner, SelectQueryBuilder } from 'typeorm';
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
	visibility?: MiNote['visibility'] | 'all';
	hasFiles?: 'all' | 'with' | 'without';
	hasCw?: 'all' | 'with' | 'without';
	hasReply?: 'all' | 'with' | 'without';
	hasPoll?: 'all' | 'with' | 'without';
	searchOperator?: 'and' | 'or';
	excludeWords?: string[];
	advancedSyntax?: boolean;
};

function hasAdvancedSearchOptions(opts: SearchOpts): boolean {
	return opts.visibility != null
		|| opts.hasFiles != null
		|| opts.hasCw != null
		|| opts.hasReply != null
		|| opts.hasPoll != null
		|| opts.searchOperator != null
		|| opts.excludeWords != null
		|| opts.advancedSyntax != null;
}

function parseAdvancedTerms(q: string, opts: SearchOpts): { terms: string[]; excludeWords: string[] } {
	const rawTerms = opts.searchOperator === 'or'
		? q.split(' OR ')
		: q.split(/\s+/);
	const terms: string[] = [];
	const excludeWords = [...(opts.excludeWords ?? [])];
	for (const raw of rawTerms) {
		const term = raw.trim();
		if (term === '') continue;
		const decoded = (() => {
			try {
				return decodeURIComponent(term);
			} catch {
				return term;
			}
		})().trim();
		if (decoded === '') continue;
		if (opts.advancedSyntax && decoded.startsWith('-') && decoded.length > 1) {
			excludeWords.push(decoded.slice(1));
			continue;
		}
		if (opts.advancedSyntax) {
			terms.push(decoded.replace(/^[+~]/, '').replace(/\*$/, ''));
		} else {
			terms.push(decoded);
		}
	}
	return { terms, excludeWords: excludeWords.map(word => word.trim()).filter(word => word !== '') };
}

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

export const PGROONGA_CANDIDATE_THRESHOLD = 10000;
export const PGROONGA_FALLBACK_CANDIDATE_LIMIT = 200000;
export const PGROONGA_ORDERED_SCAN_WINDOW_ROWS = 2000;
export const PGROONGA_HYDRATION_BATCH_SIZE = 100;
export const PGROONGA_PATH_B_MAX_WINDOWS = 30;
export const PGROONGA_PATH_B_BUDGET_MS = 3500;
export const PGROONGA_PROBE_BUDGET_MS = 2000;
export const PGROONGA_SEARCH_TOTAL_BUDGET_MS = 8000;
export const PGROONGA_HIGH_FREQUENCY_CACHE_TTL_MS = 5 * 60 * 1000;
export const PGROONGA_HIGH_FREQUENCY_CACHE_MAX = 1000;

export class SearchTimeoutError extends Error {
	constructor() {
		super('Note search timed out');
		this.name = 'SearchTimeoutError';
	}
}

export type PgroongaTextCondition = {
	positiveQueries: string[];
	operator: 'and' | 'or';
	excludeQueries: string[];
};

export type PgroongaPredicate = {
	sql: string;
	params: Record<string, string>;
};

function quoteGroongaTerm(term: string): string {
	return `"${term.replace(/[\\"]/g, '\\$&')}"`;
}

export function compilePgroongaTextCondition(q: string, opts: SearchOpts): PgroongaTextCondition {
	if (!hasAdvancedSearchOptions(opts)) {
		if (q.trim() === '') {
			return { positiveQueries: [], operator: 'and', excludeQueries: [] };
		}
		// 通常検索は従来どおりクエリ文字列をそのまま &@~ に渡す
		return { positiveQueries: [q], operator: 'and', excludeQueries: [] };
	}

	const { terms, excludeWords } = parseAdvancedTerms(q, opts);
	const operator = opts.searchOperator === 'or' ? 'or' : 'and';
	let positiveQueries: string[] = [];
	if (terms.length > 0) {
		const quotedTerms = terms.map(quoteGroongaTerm);
		// AND は Groonga クエリの空白区切り AND にまとめる。
		// OR は PGroonga のバージョン差を避けるため SQL 側で OR 結合する。
		positiveQueries = operator === 'or' ? quotedTerms : [quotedTerms.join(' ')];
	}
	const excludeQueries = excludeWords.map(quoteGroongaTerm);
	return { positiveQueries, operator, excludeQueries };
}

export function pgroongaConditionCacheKey(condition: PgroongaTextCondition): string {
	return JSON.stringify([condition.positiveQueries, condition.operator, condition.excludeQueries]);
}

function isStatementTimeoutError(err: unknown): boolean {
	if (err instanceof SearchTimeoutError) return true;
	if (typeof err !== 'object' || err == null) return false;
	const e = err as { code?: unknown; driverError?: { code?: unknown } };
	return e.code === '57014' || e.driverError?.code === '57014';
}

export function buildPgroongaIndexPredicate(
	condition: PgroongaTextCondition,
	column = 'note.text',
): PgroongaPredicate | null {
	const parts: string[] = [];
	const params: Record<string, string> = {};

	if (condition.positiveQueries.length > 0) {
		const conditions = condition.positiveQueries.map((query, index) => {
			const name = `pgPos${index}`;
			params[name] = query;
			return `${column} &@~ :${name}`;
		});
		parts.push(
			condition.operator === 'or' && conditions.length > 1
				? `(${conditions.join(' OR ')})`
				: `(${conditions.join(' AND ')})`,
		);
	}

	condition.excludeQueries.forEach((query, index) => {
		const name = `pgExc${index}`;
		params[name] = query;
		parts.push(`(${column} IS NULL OR NOT (${column} &@~ :${name}))`);
	});

	if (parts.length === 0) return null;
	return { sql: `(${parts.join(' AND ')})`, params };
}

export function buildPgroongaSequentialPredicate(
	condition: PgroongaTextCondition,
	column: string,
	indexNameParam = 'pgroongaIndexName',
): PgroongaPredicate | null {
	const parts: string[] = [];
	const params: Record<string, string> = {};

	if (condition.positiveQueries.length > 0) {
		const conditions = condition.positiveQueries.map((query, index) => {
			const name = `pgPos${index}`;
			params[name] = query;
			return `${column} &@~ pgroonga_condition(:${name}, index_name => :${indexNameParam})`;
		});
		parts.push(
			condition.operator === 'or' && conditions.length > 1
				? `(${conditions.join(' OR ')})`
				: `(${conditions.join(' AND ')})`,
		);
	}

	condition.excludeQueries.forEach((query, index) => {
		const name = `pgExc${index}`;
		params[name] = query;
		parts.push(`(${column} IS NULL OR NOT (${column} &@~ pgroonga_condition(:${name}, index_name => :${indexNameParam})))`);
	});

	if (parts.length === 0) return null;
	return { sql: `(${parts.join(' AND ')})`, params };
}

type SearchSqlContext = {
	runner: QueryRunner;
	deadline: number;
};

@Injectable()
export class SearchService {
	private readonly meilisearchIndexScope: 'local' | 'global' | string[] = 'local';
	private readonly meilisearchNoteIndex: Index | null = null;
	private readonly provider: FulltextSearchProvider;
	private pgroongaIndexNamePromise: Promise<string | null> | null = null;
	private readonly pgroongaHighFrequencyCache = new Map<string, number>();

	constructor(
		@Inject(DI.config)
		private config: Config,

		@Inject(DI.db)
		private db: DataSource,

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
		if (this.provider === 'meilisearch' && hasAdvancedSearchOptions(opts)) {
			// Meilisearch のインデックスには高度検索用のフィールドがないため、
			// 高度なフィルタ指定時は SQL 側の検索へフォールバックする。
			return this.searchNoteByLike(q, me, opts, pagination);
		}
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

	@bindThis
	private applyNoteSearchColumnFilters(query: SelectQueryBuilder<MiNote>, opts: SearchOpts): void {
		if (opts.userId) {
			query.andWhere('note.userId = :userId', { userId: opts.userId });
		} else if (opts.channelId) {
			query.andWhere('note.channelId = :channelId', { channelId: opts.channelId });
		}
		if (opts.visibility != null && opts.visibility !== 'all') {
			query.andWhere('note.visibility = :visibility', { visibility: opts.visibility });
		}
		if (opts.hasFiles === 'with') {
			query.andWhere('array_length(note."fileIds", 1) > 0');
		} else if (opts.hasFiles === 'without') {
			query.andWhere('note."fileIds" = :emptyFileIds', { emptyFileIds: [] });
		}
		if (opts.hasCw === 'with') {
			query.andWhere('note.cw IS NOT NULL AND note.cw != :emptyString', { emptyString: '' });
		} else if (opts.hasCw === 'without') {
			query.andWhere('(note.cw IS NULL OR note.cw = :emptyString)', { emptyString: '' });
		}
		if (opts.hasReply === 'with') {
			query.andWhere('note."replyId" IS NOT NULL');
		} else if (opts.hasReply === 'without') {
			query.andWhere('note."replyId" IS NULL');
		}
		if (opts.hasPoll === 'with') {
			query.andWhere('note."hasPoll" = TRUE');
		} else if (opts.hasPoll === 'without') {
			query.andWhere('note."hasPoll" = FALSE');
		}
		if (opts.host) {
			if (opts.host === '.') {
				query.andWhere('note.userHost IS NULL');
			} else {
				query.andWhere('note.userHost = :host', { host: opts.host });
			}
		}
	}

	@bindThis
	private applyNoteSearchOptionFilters(query: SelectQueryBuilder<MiNote>, opts: SearchOpts): void {
		this.applyNoteSearchColumnFilters(query, opts);
		if (opts.rangeStartAt != null) {
			const date = this.idService.gen(opts.rangeStartAt - 1);
			query.andWhere('note.id > :rangeStartAt', { rangeStartAt: date });
		}
		if (opts.rangeEndAt != null) {
			const date = this.idService.gen(opts.rangeEndAt + 1);
			query.andWhere('note.id < :rangeEndAt', { rangeEndAt: date });
		}
	}

	private applyAdvancedSearchTextFilters(query: SelectQueryBuilder<MiNote>, q: string, opts: SearchOpts): void {
		const { terms, excludeWords } = parseAdvancedTerms(q, opts);
		const pgroonga = this.config.fulltextSearch?.provider === 'sqlPgroonga';
		if (terms.length > 0) {
			const conditions: string[] = [];
			const params: Record<string, string> = {};
			terms.forEach((term, index) => {
				if (pgroonga) {
					conditions.push(`note.text &@~ :term${index}`);
					params[`term${index}`] = term;
				} else {
					conditions.push(`LOWER(note.text) LIKE :term${index}`);
					params[`term${index}`] = `%${sqlLikeEscape(term.toLowerCase())}%`;
				}
			});
			query.andWhere(opts.searchOperator === 'or' ? `(${conditions.join(' OR ')})` : `(${conditions.join(' AND ')})`, params);
		}
		excludeWords.forEach((word, index) => {
			if (pgroonga) {
				query.andWhere(`(note.text IS NULL OR NOT (note.text &@~ :exclude${index}))`, { [`exclude${index}`]: word });
			} else {
				query.andWhere(`LOWER(COALESCE(note.text, '')) NOT LIKE :exclude${index}`, { [`exclude${index}`]: `%${sqlLikeEscape(word.toLowerCase())}%` });
			}
		});
	}

	@bindThis
	private applyIdBounds(
		query: SelectQueryBuilder<MiNote>,
		opts: SearchOpts,
		sinceId?: MiNote['id'],
		untilId?: MiNote['id'],
	): void {
		if (sinceId) {
			query.andWhere('note.id > :sinceId', { sinceId });
		}
		if (untilId) {
			query.andWhere('note.id < :untilId', { untilId });
		}
		if (opts.rangeStartAt != null) {
			query.andWhere('note.id > :rangeStartAt', { rangeStartAt: this.idService.gen(opts.rangeStartAt - 1) });
		}
		if (opts.rangeEndAt != null) {
			query.andWhere('note.id < :rangeEndAt', { rangeEndAt: this.idService.gen(opts.rangeEndAt + 1) });
		}
	}

	private async fetchPgroongaIndexName(): Promise<string | null> {
		try {
			const rows = await this.db.query(`
				SELECT quote_ident(index_class.relname) AS "indexName"
				FROM pg_class AS note_table
				INNER JOIN pg_namespace AS note_schema ON note_schema.oid = note_table.relnamespace
				INNER JOIN pg_index AS index_info ON index_info.indrelid = note_table.oid
				INNER JOIN pg_class AS index_class ON index_class.oid = index_info.indexrelid
				INNER JOIN pg_am AS access_method ON access_method.oid = index_class.relam
				INNER JOIN pg_opclass AS operator_class ON operator_class.oid = index_info.indclass[0]
				INNER JOIN pg_attribute AS text_attribute ON text_attribute.attrelid = note_table.oid AND text_attribute.attnum = ANY(index_info.indkey)
				WHERE note_schema.nspname = current_schema()
					AND note_table.relname = 'note'
					AND access_method.amname = 'pgroonga'
					AND operator_class.opcname IN ('pgroonga_text_full_text_search_ops', 'pgroonga_text_full_text_search_ops_v2')
					AND index_info.indnkeyatts = 1
					AND text_attribute.attname = 'text'
				ORDER BY index_class.relname
				LIMIT 1
			`) as { indexName: string }[];
			return rows[0]?.indexName ?? null;
		} catch {
			return null;
		}
	}

	private getPgroongaIndexName(): Promise<string | null> {
		if (this.pgroongaIndexNamePromise == null) {
			this.pgroongaIndexNamePromise = this.fetchPgroongaIndexName();
		}
		return this.pgroongaIndexNamePromise;
	}

	private async withSearchQueryRunner<T>(
		fn: (ctx: SearchSqlContext) => Promise<T>,
		deadline?: number,
	): Promise<T> {
		const runner = this.db.createQueryRunner('master');
		try {
			await runner.connect();
			await runner.startTransaction();
			const ctx: SearchSqlContext = {
				runner,
				deadline: deadline ?? Date.now() + PGROONGA_SEARCH_TOTAL_BUDGET_MS,
			};
			return await fn(ctx);
		} finally {
			try {
				if (runner.isTransactionActive) await runner.rollbackTransaction();
			} catch {
				// ignore rollback errors
			}
			try {
				if (!runner.isReleased) await runner.release();
			} catch {
				// ignore release errors
			}
		}
	}

	private async setStatementTimeout(ctx: SearchSqlContext): Promise<void> {
		const remaining = ctx.deadline - Date.now();
		if (remaining <= 0) throw new SearchTimeoutError();
		await ctx.runner.query('SELECT set_config(\'statement_timeout\', $1, true)', [String(Math.max(1, Math.floor(remaining)))]);
	}

	private async rawManyWithTimeout<T>(ctx: SearchSqlContext, query: SelectQueryBuilder<any>): Promise<T[]> {
		await this.setStatementTimeout(ctx);
		return await query.getRawMany<T>();
	}

	private async getManyWithTimeout(ctx: SearchSqlContext, query: SelectQueryBuilder<MiNote>): Promise<MiNote[]> {
		await this.setStatementTimeout(ctx);
		return await query.getMany();
	}

	private isHighFrequencyCached(key: string): boolean {
		const expiresAt = this.pgroongaHighFrequencyCache.get(key);
		if (expiresAt == null) return false;
		if (expiresAt <= Date.now()) {
			this.pgroongaHighFrequencyCache.delete(key);
			return false;
		}
		return true;
	}

	private storeHighFrequencyCache(key: string): void {
		const now = Date.now();
		for (const [k, expiresAt] of this.pgroongaHighFrequencyCache) {
			if (expiresAt <= now) {
				this.pgroongaHighFrequencyCache.delete(k);
			}
		}
		while (this.pgroongaHighFrequencyCache.size >= PGROONGA_HIGH_FREQUENCY_CACHE_MAX) {
			const oldest = this.pgroongaHighFrequencyCache.keys().next().value;
			if (oldest == null) break;
			this.pgroongaHighFrequencyCache.delete(oldest);
		}
		this.pgroongaHighFrequencyCache.set(key, now + PGROONGA_HIGH_FREQUENCY_CACHE_TTL_MS);
	}

	private async hydratePgroongaNotes(
		ctx: SearchSqlContext,
		candidateIds: string[],
		me: MiUser | null,
		opts: SearchOpts,
		limit: number,
	): Promise<MiNote[]> {
		const notes: MiNote[] = [];
		for (let offset = 0; offset < candidateIds.length && notes.length < limit; offset += PGROONGA_HYDRATION_BATCH_SIZE) {
			const chunk = candidateIds.slice(offset, offset + PGROONGA_HYDRATION_BATCH_SIZE);
			const query = this.notesRepository.createQueryBuilder('note', ctx.runner)
				.innerJoinAndSelect('note.user', 'user')
				.leftJoinAndSelect('note.reply', 'reply')
				.leftJoinAndSelect('note.renote', 'renote')
				.leftJoinAndSelect('reply.user', 'replyUser')
				.leftJoinAndSelect('renote.user', 'renoteUser')
				.where('note.id IN (:...noteIds)', { noteIds: chunk });
			this.applyNoteSearchOptionFilters(query, opts);
			this.queryService.generateVisibilityQuery(query, me);
			if (me == null) this.queryService.generateUgcVisibilityQueryForVisitor(query);
			this.queryService.generateBaseNoteFilteringQuery(query, me);
			const rows = await this.getManyWithTimeout(ctx, query);
			const byId = new Map(rows.map(note => [note.id, note]));
			for (const id of chunk) {
				const note = byId.get(id);
				if (note != null) {
					notes.push(note);
					if (notes.length >= limit) break;
				}
			}
		}
		return notes;
	}

	private async extractPgroongaCandidateIds(
		ctx: SearchSqlContext,
		condition: PgroongaTextCondition,
		me: MiUser | null,
		opts: SearchOpts,
		sinceId: string | undefined,
		untilId: string | undefined,
		direction: 'ASC' | 'DESC',
		limit: number,
	): Promise<string[]> {
		const predicate = buildPgroongaIndexPredicate(condition);
		if (predicate == null) return [];

		const candidateQuery = this.notesRepository.createQueryBuilder('note', ctx.runner)
			.select('note.id', 'id')
			.andWhere(predicate.sql, predicate.params);
		this.applyIdBounds(candidateQuery, opts, sinceId, untilId);
		this.applyNoteSearchColumnFilters(candidateQuery, opts);
		if (me == null) this.queryService.generateUgcVisibilityQueryForVisitor(candidateQuery);
		candidateQuery.limit(limit + 1);

		const outer = ctx.runner.manager.createQueryBuilder()
			.addCommonTableExpression(candidateQuery, 'pgroonga_candidates', { materialized: true })
			.select('pgroonga_candidates.id', 'id')
			.from('pgroonga_candidates', 'pgroonga_candidates')
			.orderBy('pgroonga_candidates.id', direction);
		const rows = await this.rawManyWithTimeout<{ id: string }>(ctx, outer);
		return rows.map(row => row.id);
	}

	private async searchPgroongaByOrderedScan(
		ctx: SearchSqlContext,
		condition: PgroongaTextCondition,
		indexName: string,
		me: MiUser | null,
		opts: SearchOpts,
		pagination: SearchPagination,
		direction: 'ASC' | 'DESC',
	): Promise<{ notes: MiNote[]; exhausted: boolean }> {
		const sequentialPredicate = buildPgroongaSequentialPredicate(condition, 'bounded_note.text');
		if (sequentialPredicate == null) return { notes: [], exhausted: true };

		const notes: MiNote[] = [];
		const pathBDeadline = Math.min(ctx.deadline, Date.now() + PGROONGA_PATH_B_BUDGET_MS);
		let sinceId = pagination.sinceId;
		let untilId = pagination.untilId;
		let windows = 0;

		while (notes.length < pagination.limit && windows < PGROONGA_PATH_B_MAX_WINDOWS) {
			if (Date.now() >= pathBDeadline) return { notes, exhausted: false };

			const windowQuery = this.notesRepository.createQueryBuilder('note', ctx.runner)
				.select('note.id', 'id')
				.addSelect('note.text', 'text');
			this.applyIdBounds(windowQuery, opts, sinceId, untilId);
			if (me == null) this.queryService.generateUgcVisibilityQueryForVisitor(windowQuery);
			windowQuery.orderBy('note.id', direction).limit(PGROONGA_ORDERED_SCAN_WINDOW_ROWS);

			const outer = ctx.runner.manager.createQueryBuilder()
				.addCommonTableExpression(windowQuery, 'bounded_note', { materialized: true })
				.select('bounded_note.id', 'id')
				.addSelect(`COALESCE((${sequentialPredicate.sql}), FALSE)`, 'matched')
				.from('bounded_note', 'bounded_note')
				.orderBy('bounded_note.id', direction)
				.setParameters({ ...sequentialPredicate.params, pgroongaIndexName: indexName });
			const rows = await this.rawManyWithTimeout<{ id: string; matched: boolean }>(ctx, outer);
			windows++;

			if (rows.length === 0) return { notes, exhausted: true };

			const matchedIds = rows.filter(row => row.matched === true).map(row => row.id);
			if (matchedIds.length > 0) {
				const hydrated = await this.hydratePgroongaNotes(ctx, matchedIds, me, opts, pagination.limit - notes.length);
				notes.push(...hydrated);
				if (notes.length >= pagination.limit) {
					return { notes: notes.slice(0, pagination.limit), exhausted: true };
				}
			}

			const cursor = rows[rows.length - 1].id;
			if (direction === 'ASC') {
				sinceId = cursor;
			} else {
				untilId = cursor;
			}
			if (rows.length < PGROONGA_ORDERED_SCAN_WINDOW_ROWS) {
				return { notes, exhausted: true };
			}
		}

		return { notes, exhausted: false };
	}

	private async fallbackPgroongaCandidates(
		ctx: SearchSqlContext,
		condition: PgroongaTextCondition,
		me: MiUser | null,
		opts: SearchOpts,
		pagination: SearchPagination,
		direction: 'ASC' | 'DESC',
	): Promise<MiNote[]> {
		if (condition.positiveQueries.length === 0) {
			// 除外語のみの検索は全文索引で候補を絞れないため、打ち切りを明示する
			throw new SearchTimeoutError();
		}
		const candidateIds = await this.extractPgroongaCandidateIds(
			ctx,
			condition,
			me,
			opts,
			pagination.sinceId,
			pagination.untilId,
			direction,
			PGROONGA_FALLBACK_CANDIDATE_LIMIT,
		);
		if (candidateIds.length > PGROONGA_FALLBACK_CANDIDATE_LIMIT) {
			throw new SearchTimeoutError();
		}
		return await this.hydratePgroongaNotes(ctx, candidateIds, me, opts, pagination.limit);
	}

	@bindThis
	private async searchNoteByPgroonga(
		q: string,
		me: MiUser | null,
		opts: SearchOpts,
		pagination: SearchPagination,
	): Promise<MiNote[]> {
		const condition = compilePgroongaTextCondition(q, opts);
		const hasPositive = condition.positiveQueries.length > 0;
		const hasExclude = condition.excludeQueries.length > 0;
		if (!hasPositive && !hasExclude) {
			return this.searchNoteByLike(q, me, opts, pagination);
		}

		const direction: 'ASC' | 'DESC' = pagination.sinceId != null && pagination.untilId == null ? 'ASC' : 'DESC';
		const cacheKey = pgroongaConditionCacheKey(condition);
		const cachedHigh = hasPositive && this.isHighFrequencyCached(cacheKey);
		const indexName = await this.getPgroongaIndexName();
		const overallDeadline = Date.now() + PGROONGA_SEARCH_TOTAL_BUDGET_MS;

		if (hasPositive && !cachedHigh) {
			let candidateIds: string[] | null = null;
			const probeDeadline = Math.min(overallDeadline, Date.now() + PGROONGA_PROBE_BUDGET_MS);
			try {
				candidateIds = await this.withSearchQueryRunner(
					ctx => this.extractPgroongaCandidateIds(
						ctx,
						condition,
						me,
						opts,
						pagination.sinceId,
						pagination.untilId,
						direction,
						PGROONGA_CANDIDATE_THRESHOLD,
					),
					probeDeadline,
				);
			} catch (err) {
				if (!isStatementTimeoutError(err)) throw err;
				// フィルタとの組み合わせで候補抽出が時間内に終わらない場合は高頻度として扱う
				this.storeHighFrequencyCache(cacheKey);
			}
			if (candidateIds != null) {
				if (candidateIds.length <= PGROONGA_CANDIDATE_THRESHOLD) {
					return await this.withSearchQueryRunner(
						ctx => this.hydratePgroongaNotes(ctx, candidateIds!, me, opts, pagination.limit),
						overallDeadline,
					);
				}
				this.storeHighFrequencyCache(cacheKey);
			}
		}

		return await this.withSearchQueryRunner(async ctx => {
			if (indexName != null) {
				const scan = await this.searchPgroongaByOrderedScan(ctx, condition, indexName, me, opts, pagination, direction);
				if (scan.exhausted) return scan.notes;
			}

			return await this.fallbackPgroongaCandidates(ctx, condition, me, opts, pagination, direction);
		}, overallDeadline);
	}

	@bindThis
	private async searchNoteByLike(
		q: string,
		me: MiUser | null,
		opts: SearchOpts,
		pagination: SearchPagination,
	): Promise<MiNote[]> {
		const query = this.queryService.makePaginationQuery(this.notesRepository.createQueryBuilder('note'), pagination.sinceId, pagination.untilId);
		this.applyNoteSearchOptionFilters(query, opts);

		query
			.innerJoinAndSelect('note.user', 'user')
			.leftJoinAndSelect('note.reply', 'reply')
			.leftJoinAndSelect('note.renote', 'renote')
			.leftJoinAndSelect('reply.user', 'replyUser')
			.leftJoinAndSelect('renote.user', 'renoteUser');

		if (hasAdvancedSearchOptions(opts)) {
			this.applyAdvancedSearchTextFilters(query, q, opts);
		} else if (q.trim() !== '') {
			if (this.config.fulltextSearch?.provider === 'sqlPgroonga') {
				query.andWhere('note.text &@~ :q', { q });
			} else {
				query.andWhere('LOWER(note.text) LIKE :q', { q: `%${ sqlLikeEscape(q.toLowerCase()) }%` });
			}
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
