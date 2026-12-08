function _ts_decorate(decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for(var i = decorators.length - 1; i >= 0; i--)if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
}
function _ts_metadata(k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
}
function _ts_param(paramIndex, decorator) {
    return function(target, key) {
        decorator(target, key, paramIndex);
    };
}
/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */ import { Inject, Injectable } from "@nestjs/common";
import { DI } from "../di-symbols.js";
import { bindThis } from "../decorators.js";
import { MiNote } from "../models/Note.js";
import { sqlLikeEscape } from "../misc/sql-like-escape.js";
import { isUserRelated } from "../misc/is-user-related.js";
import { CacheService } from "./CacheService.js";
import { QueryService } from "./QueryService.js";
import { IdService } from "./IdService.js";
import { LoggerService } from "./LoggerService.js";
function compileValue(value) {
    if (typeof value === 'string') {
        return `'${value}'`; // TODO: escape
    } else if (typeof value === 'number') {
        return value.toString();
    } else if (typeof value === 'boolean') {
        return value.toString();
    }
    throw new Error('unrecognized value');
}
function compileQuery(q) {
    switch(q.op){
        case '=':
            return `(${q.k} = ${compileValue(q.v)})`;
        case '!=':
            return `(${q.k} != ${compileValue(q.v)})`;
        case '>':
            return `(${q.k} > ${compileValue(q.v)})`;
        case '<':
            return `(${q.k} < ${compileValue(q.v)})`;
        case '>=':
            return `(${q.k} >= ${compileValue(q.v)})`;
        case '<=':
            return `(${q.k} <= ${compileValue(q.v)})`;
        case 'and':
            return q.qs.length === 0 ? '' : `(${q.qs.map((_q)=>compileQuery(_q)).join(' AND ')})`;
        case 'or':
            return q.qs.length === 0 ? '' : `(${q.qs.map((_q)=>compileQuery(_q)).join(' OR ')})`;
        case 'is null':
            return `(${q.k} IS NULL)`;
        case 'is not null':
            return `(${q.k} IS NOT NULL)`;
        case 'not':
            return `(NOT ${compileQuery(q.q)})`;
        default:
            throw new Error('unrecognized query operator');
    }
}
export class SearchService {
    config;
    meilisearch;
    notesRepository;
    cacheService;
    queryService;
    idService;
    loggerService;
    meilisearchIndexScope = 'local';
    meilisearchNoteIndex = null;
    provider;
    constructor(config, meilisearch, notesRepository, cacheService, queryService, idService, loggerService){
        this.config = config;
        this.meilisearch = meilisearch;
        this.notesRepository = notesRepository;
        this.cacheService = cacheService;
        this.queryService = queryService;
        this.idService = idService;
        this.loggerService = loggerService;
        if (meilisearch) {
            this.meilisearchNoteIndex = meilisearch.index(`${config.meilisearch.index}---notes`);
            this.meilisearchNoteIndex.updateSettings({
                searchableAttributes: [
                    'text',
                    'cw'
                ],
                sortableAttributes: [
                    'createdAt'
                ],
                filterableAttributes: [
                    'createdAt',
                    'userId',
                    'userHost',
                    'channelId',
                    'tags'
                ],
                typoTolerance: {
                    enabled: false
                },
                pagination: {
                    maxTotalHits: 10000
                }
            });
        }
        if (config.meilisearch?.scope) {
            this.meilisearchIndexScope = config.meilisearch.scope;
        }
        this.provider = config.fulltextSearch?.provider ?? 'sqlLike';
        this.loggerService.getLogger('SearchService').info(`-- Provider: ${this.provider}`);
    }
    async indexNote(note) {
        if (!this.meilisearch) return;
        if (note.text == null && note.cw == null) return;
        if (![
            'home',
            'public'
        ].includes(note.visibility)) return;
        switch(this.meilisearchIndexScope){
            case 'global':
                break;
            case 'local':
                if (note.userHost == null) break;
                return;
            default:
                {
                    if (note.userHost == null) break;
                    if (this.meilisearchIndexScope.includes(note.userHost)) break;
                    return;
                }
        }
        await this.meilisearchNoteIndex?.addDocuments([
            {
                id: note.id,
                createdAt: this.idService.parse(note.id).date.getTime(),
                userId: note.userId,
                userHost: note.userHost,
                channelId: note.channelId,
                cw: note.cw,
                text: note.text,
                tags: note.tags
            }
        ], {
            primaryKey: 'id'
        });
    }
    async unindexNote(note) {
        if (!this.meilisearch) return;
        if (![
            'home',
            'public'
        ].includes(note.visibility)) return;
        await this.meilisearchNoteIndex?.deleteDocument(note.id);
    }
    async searchNote(q, me, opts, pagination) {
        switch(this.provider){
            case 'sqlLike':
            case 'sqlPgroonga':
                {
                    // ほとんど内容に差がないのでsqlLikeとsqlPgroongaを同じ処理にしている.
                    // 今後の拡張で差が出る用であれば関数を分ける.
                    return this.searchNoteByLike(q, me, opts, pagination);
                }
            case 'meilisearch':
                {
                    return this.searchNoteByMeiliSearch(q, me, opts, pagination);
                }
            default:
                {
                    const _ = this.provider;
                    return [];
                }
        }
    }
    async searchNoteByLike(q, me, opts, pagination) {
        const query = this.queryService.makePaginationQuery(this.notesRepository.createQueryBuilder('note'), pagination.sinceId, pagination.untilId);
        if (opts.userId) {
            query.andWhere('note.userId = :userId', {
                userId: opts.userId
            });
        } else if (opts.channelId) {
            query.andWhere('note.channelId = :channelId', {
                channelId: opts.channelId
            });
        }
        query.innerJoinAndSelect('note.user', 'user').leftJoinAndSelect('note.reply', 'reply').leftJoinAndSelect('note.renote', 'renote').leftJoinAndSelect('reply.user', 'replyUser').leftJoinAndSelect('renote.user', 'renoteUser');
        if (this.config.fulltextSearch?.provider === 'sqlPgroonga') {
            query.andWhere('note.text &@~ :q', {
                q
            });
        } else {
            query.andWhere('LOWER(note.text) LIKE :q', {
                q: `%${sqlLikeEscape(q.toLowerCase())}%`
            });
        }
        if (opts.host) {
            if (opts.host === '.') {
                query.andWhere('note.userHost IS NULL');
            } else {
                query.andWhere('note.userHost = :host', {
                    host: opts.host
                });
            }
        }
        this.queryService.generateVisibilityQuery(query, me);
        this.queryService.generateBaseNoteFilteringQuery(query, me);
        return query.limit(pagination.limit).getMany();
    }
    async searchNoteByMeiliSearch(q, me, opts, pagination) {
        if (!this.meilisearch || !this.meilisearchNoteIndex) {
            throw new Error('MeiliSearch is not available');
        }
        const filter = {
            op: 'and',
            qs: []
        };
        if (pagination.untilId) filter.qs.push({
            op: '<',
            k: 'createdAt',
            v: this.idService.parse(pagination.untilId).date.getTime()
        });
        if (pagination.sinceId) filter.qs.push({
            op: '>',
            k: 'createdAt',
            v: this.idService.parse(pagination.sinceId).date.getTime()
        });
        if (opts.userId) filter.qs.push({
            op: '=',
            k: 'userId',
            v: opts.userId
        });
        if (opts.channelId) filter.qs.push({
            op: '=',
            k: 'channelId',
            v: opts.channelId
        });
        if (opts.host) {
            if (opts.host === '.') {
                filter.qs.push({
                    op: 'is null',
                    k: 'userHost'
                });
            } else {
                filter.qs.push({
                    op: '=',
                    k: 'userHost',
                    v: opts.host
                });
            }
        }
        const res = await this.meilisearchNoteIndex.search(q, {
            sort: [
                'createdAt:desc'
            ],
            matchingStrategy: 'all',
            attributesToRetrieve: [
                'id',
                'createdAt'
            ],
            filter: compileQuery(filter),
            limit: pagination.limit
        });
        if (res.hits.length === 0) {
            return [];
        }
        const [userIdsWhoMeMuting, userIdsWhoBlockingMe] = me ? await Promise.all([
            this.cacheService.userMutingsCache.fetch(me.id),
            this.cacheService.userBlockedCache.fetch(me.id)
        ]) : [
            new Set(),
            new Set()
        ];
        const query = this.notesRepository.createQueryBuilder('note').innerJoinAndSelect('note.user', 'user').leftJoinAndSelect('note.reply', 'reply').leftJoinAndSelect('note.renote', 'renote').leftJoinAndSelect('reply.user', 'replyUser').leftJoinAndSelect('renote.user', 'renoteUser');
        query.where('note.id IN (:...noteIds)', {
            noteIds: res.hits.map((x)=>x.id)
        });
        this.queryService.generateBlockedHostQueryForNote(query);
        this.queryService.generateSuspendedUserQueryForNote(query);
        const notes = (await query.getMany()).filter((note)=>{
            if (me && isUserRelated(note, userIdsWhoBlockingMe)) return false;
            if (me && isUserRelated(note, userIdsWhoMeMuting)) return false;
            return true;
        });
        return notes.sort((a, b)=>a.id > b.id ? -1 : 1);
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiNote === "undefined" ? Object : MiNote
    ]),
    _ts_metadata("design:returntype", Promise)
], SearchService.prototype, "indexNote", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiNote === "undefined" ? Object : MiNote
    ]),
    _ts_metadata("design:returntype", Promise)
], SearchService.prototype, "unindexNote", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        String,
        Object,
        typeof SearchOpts === "undefined" ? Object : SearchOpts,
        typeof SearchPagination === "undefined" ? Object : SearchPagination
    ]),
    _ts_metadata("design:returntype", Promise)
], SearchService.prototype, "searchNote", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        String,
        Object,
        typeof SearchOpts === "undefined" ? Object : SearchOpts,
        typeof SearchPagination === "undefined" ? Object : SearchPagination
    ]),
    _ts_metadata("design:returntype", Promise)
], SearchService.prototype, "searchNoteByLike", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        String,
        Object,
        typeof SearchOpts === "undefined" ? Object : SearchOpts,
        typeof SearchPagination === "undefined" ? Object : SearchPagination
    ]),
    _ts_metadata("design:returntype", Promise)
], SearchService.prototype, "searchNoteByMeiliSearch", null);
SearchService = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.config)),
    _ts_param(1, Inject(DI.meilisearch)),
    _ts_param(2, Inject(DI.notesRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof Config === "undefined" ? Object : Config,
        Object,
        typeof NotesRepository === "undefined" ? Object : NotesRepository,
        typeof CacheService === "undefined" ? Object : CacheService,
        typeof QueryService === "undefined" ? Object : QueryService,
        typeof IdService === "undefined" ? Object : IdService,
        typeof LoggerService === "undefined" ? Object : LoggerService
    ])
], SearchService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9jb3JlL1NlYXJjaFNlcnZpY2UudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEluamVjdCwgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB7IEluIH0gZnJvbSAndHlwZW9ybSc7XG5pbXBvcnQgeyBESSB9IGZyb20gJ0AvZGktc3ltYm9scy5qcyc7XG5pbXBvcnQgeyB0eXBlIENvbmZpZywgRnVsbHRleHRTZWFyY2hQcm92aWRlciB9IGZyb20gJ0AvY29uZmlnLmpzJztcbmltcG9ydCB7IGJpbmRUaGlzIH0gZnJvbSAnQC9kZWNvcmF0b3JzLmpzJztcbmltcG9ydCB7IE1pTm90ZSB9IGZyb20gJ0AvbW9kZWxzL05vdGUuanMnO1xuaW1wb3J0IHR5cGUgeyBOb3Rlc1JlcG9zaXRvcnkgfSBmcm9tICdAL21vZGVscy9fLmpzJztcbmltcG9ydCB7IE1pVXNlciB9IGZyb20gJ0AvbW9kZWxzL18uanMnO1xuaW1wb3J0IHsgc3FsTGlrZUVzY2FwZSB9IGZyb20gJ0AvbWlzYy9zcWwtbGlrZS1lc2NhcGUuanMnO1xuaW1wb3J0IHsgaXNVc2VyUmVsYXRlZCB9IGZyb20gJ0AvbWlzYy9pcy11c2VyLXJlbGF0ZWQuanMnO1xuaW1wb3J0IHsgQ2FjaGVTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL0NhY2hlU2VydmljZS5qcyc7XG5pbXBvcnQgeyBRdWVyeVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvUXVlcnlTZXJ2aWNlLmpzJztcbmltcG9ydCB7IElkU2VydmljZSB9IGZyb20gJ0AvY29yZS9JZFNlcnZpY2UuanMnO1xuaW1wb3J0IHsgTG9nZ2VyU2VydmljZSB9IGZyb20gJ0AvY29yZS9Mb2dnZXJTZXJ2aWNlLmpzJztcbmltcG9ydCB0eXBlIHsgSW5kZXgsIE1laWxpU2VhcmNoIH0gZnJvbSAnbWVpbGlzZWFyY2gnO1xuXG50eXBlIEsgPSBzdHJpbmc7XG50eXBlIFYgPSBzdHJpbmcgfCBudW1iZXIgfCBib29sZWFuO1xudHlwZSBRID1cblx0eyBvcDogJz0nLCBrOiBLLCB2OiBWIH0gfFxuXHR7IG9wOiAnIT0nLCBrOiBLLCB2OiBWIH0gfFxuXHR7IG9wOiAnPicsIGs6IEssIHY6IG51bWJlciB9IHxcblx0eyBvcDogJzwnLCBrOiBLLCB2OiBudW1iZXIgfSB8XG5cdHsgb3A6ICc+PScsIGs6IEssIHY6IG51bWJlciB9IHxcblx0eyBvcDogJzw9JywgazogSywgdjogbnVtYmVyIH0gfFxuXHR7IG9wOiAnaXMgbnVsbCcsIGs6IEsgfSB8XG5cdHsgb3A6ICdpcyBub3QgbnVsbCcsIGs6IEsgfSB8XG5cdHsgb3A6ICdhbmQnLCBxczogUVtdIH0gfFxuXHR7IG9wOiAnb3InLCBxczogUVtdIH0gfFxuXHR7IG9wOiAnbm90JywgcTogUSB9O1xuXG5leHBvcnQgdHlwZSBTZWFyY2hPcHRzID0ge1xuXHR1c2VySWQ/OiBNaU5vdGVbJ3VzZXJJZCddIHwgbnVsbDtcblx0Y2hhbm5lbElkPzogTWlOb3RlWydjaGFubmVsSWQnXSB8IG51bGw7XG5cdGhvc3Q/OiBzdHJpbmcgfCBudWxsO1xufTtcblxuZXhwb3J0IHR5cGUgU2VhcmNoUGFnaW5hdGlvbiA9IHtcblx0dW50aWxJZD86IE1pTm90ZVsnaWQnXTtcblx0c2luY2VJZD86IE1pTm90ZVsnaWQnXTtcblx0bGltaXQ6IG51bWJlcjtcbn07XG5cbmZ1bmN0aW9uIGNvbXBpbGVWYWx1ZSh2YWx1ZTogVik6IHN0cmluZyB7XG5cdGlmICh0eXBlb2YgdmFsdWUgPT09ICdzdHJpbmcnKSB7XG5cdFx0cmV0dXJuIGAnJHt2YWx1ZX0nYDsgLy8gVE9ETzogZXNjYXBlXG5cdH0gZWxzZSBpZiAodHlwZW9mIHZhbHVlID09PSAnbnVtYmVyJykge1xuXHRcdHJldHVybiB2YWx1ZS50b1N0cmluZygpO1xuXHR9IGVsc2UgaWYgKHR5cGVvZiB2YWx1ZSA9PT0gJ2Jvb2xlYW4nKSB7XG5cdFx0cmV0dXJuIHZhbHVlLnRvU3RyaW5nKCk7XG5cdH1cblx0dGhyb3cgbmV3IEVycm9yKCd1bnJlY29nbml6ZWQgdmFsdWUnKTtcbn1cblxuZnVuY3Rpb24gY29tcGlsZVF1ZXJ5KHE6IFEpOiBzdHJpbmcge1xuXHRzd2l0Y2ggKHEub3ApIHtcblx0XHRjYXNlICc9JzogcmV0dXJuIGAoJHtxLmt9ID0gJHtjb21waWxlVmFsdWUocS52KX0pYDtcblx0XHRjYXNlICchPSc6IHJldHVybiBgKCR7cS5rfSAhPSAke2NvbXBpbGVWYWx1ZShxLnYpfSlgO1xuXHRcdGNhc2UgJz4nOiByZXR1cm4gYCgke3Eua30gPiAke2NvbXBpbGVWYWx1ZShxLnYpfSlgO1xuXHRcdGNhc2UgJzwnOiByZXR1cm4gYCgke3Eua30gPCAke2NvbXBpbGVWYWx1ZShxLnYpfSlgO1xuXHRcdGNhc2UgJz49JzogcmV0dXJuIGAoJHtxLmt9ID49ICR7Y29tcGlsZVZhbHVlKHEudil9KWA7XG5cdFx0Y2FzZSAnPD0nOiByZXR1cm4gYCgke3Eua30gPD0gJHtjb21waWxlVmFsdWUocS52KX0pYDtcblx0XHRjYXNlICdhbmQnOiByZXR1cm4gcS5xcy5sZW5ndGggPT09IDAgPyAnJyA6IGAoJHsgcS5xcy5tYXAoX3EgPT4gY29tcGlsZVF1ZXJ5KF9xKSkuam9pbignIEFORCAnKSB9KWA7XG5cdFx0Y2FzZSAnb3InOiByZXR1cm4gcS5xcy5sZW5ndGggPT09IDAgPyAnJyA6IGAoJHsgcS5xcy5tYXAoX3EgPT4gY29tcGlsZVF1ZXJ5KF9xKSkuam9pbignIE9SICcpIH0pYDtcblx0XHRjYXNlICdpcyBudWxsJzogcmV0dXJuIGAoJHtxLmt9IElTIE5VTEwpYDtcblx0XHRjYXNlICdpcyBub3QgbnVsbCc6IHJldHVybiBgKCR7cS5rfSBJUyBOT1QgTlVMTClgO1xuXHRcdGNhc2UgJ25vdCc6IHJldHVybiBgKE5PVCAke2NvbXBpbGVRdWVyeShxLnEpfSlgO1xuXHRcdGRlZmF1bHQ6IHRocm93IG5ldyBFcnJvcigndW5yZWNvZ25pemVkIHF1ZXJ5IG9wZXJhdG9yJyk7XG5cdH1cbn1cblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGNsYXNzIFNlYXJjaFNlcnZpY2Uge1xuXHRwcml2YXRlIHJlYWRvbmx5IG1laWxpc2VhcmNoSW5kZXhTY29wZTogJ2xvY2FsJyB8ICdnbG9iYWwnIHwgc3RyaW5nW10gPSAnbG9jYWwnO1xuXHRwcml2YXRlIHJlYWRvbmx5IG1laWxpc2VhcmNoTm90ZUluZGV4OiBJbmRleCB8IG51bGwgPSBudWxsO1xuXHRwcml2YXRlIHJlYWRvbmx5IHByb3ZpZGVyOiBGdWxsdGV4dFNlYXJjaFByb3ZpZGVyO1xuXG5cdGNvbnN0cnVjdG9yKFxuXHRcdEBJbmplY3QoREkuY29uZmlnKVxuXHRcdHByaXZhdGUgY29uZmlnOiBDb25maWcsXG5cblx0XHRASW5qZWN0KERJLm1laWxpc2VhcmNoKVxuXHRcdHByaXZhdGUgbWVpbGlzZWFyY2g6IE1laWxpU2VhcmNoIHwgbnVsbCxcblxuXHRcdEBJbmplY3QoREkubm90ZXNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgbm90ZXNSZXBvc2l0b3J5OiBOb3Rlc1JlcG9zaXRvcnksXG5cblx0XHRwcml2YXRlIGNhY2hlU2VydmljZTogQ2FjaGVTZXJ2aWNlLFxuXHRcdHByaXZhdGUgcXVlcnlTZXJ2aWNlOiBRdWVyeVNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBpZFNlcnZpY2U6IElkU2VydmljZSxcblx0XHRwcml2YXRlIGxvZ2dlclNlcnZpY2U6IExvZ2dlclNlcnZpY2UsXG5cdCkge1xuXHRcdGlmIChtZWlsaXNlYXJjaCkge1xuXHRcdFx0dGhpcy5tZWlsaXNlYXJjaE5vdGVJbmRleCA9IG1laWxpc2VhcmNoLmluZGV4KGAke2NvbmZpZy5tZWlsaXNlYXJjaCEuaW5kZXh9LS0tbm90ZXNgKTtcblx0XHRcdHRoaXMubWVpbGlzZWFyY2hOb3RlSW5kZXgudXBkYXRlU2V0dGluZ3Moe1xuXHRcdFx0XHRzZWFyY2hhYmxlQXR0cmlidXRlczogW1xuXHRcdFx0XHRcdCd0ZXh0Jyxcblx0XHRcdFx0XHQnY3cnLFxuXHRcdFx0XHRdLFxuXHRcdFx0XHRzb3J0YWJsZUF0dHJpYnV0ZXM6IFtcblx0XHRcdFx0XHQnY3JlYXRlZEF0Jyxcblx0XHRcdFx0XSxcblx0XHRcdFx0ZmlsdGVyYWJsZUF0dHJpYnV0ZXM6IFtcblx0XHRcdFx0XHQnY3JlYXRlZEF0Jyxcblx0XHRcdFx0XHQndXNlcklkJyxcblx0XHRcdFx0XHQndXNlckhvc3QnLFxuXHRcdFx0XHRcdCdjaGFubmVsSWQnLFxuXHRcdFx0XHRcdCd0YWdzJyxcblx0XHRcdFx0XSxcblx0XHRcdFx0dHlwb1RvbGVyYW5jZToge1xuXHRcdFx0XHRcdGVuYWJsZWQ6IGZhbHNlLFxuXHRcdFx0XHR9LFxuXHRcdFx0XHRwYWdpbmF0aW9uOiB7XG5cdFx0XHRcdFx0bWF4VG90YWxIaXRzOiAxMDAwMCxcblx0XHRcdFx0fSxcblx0XHRcdH0pO1xuXHRcdH1cblxuXHRcdGlmIChjb25maWcubWVpbGlzZWFyY2g/LnNjb3BlKSB7XG5cdFx0XHR0aGlzLm1laWxpc2VhcmNoSW5kZXhTY29wZSA9IGNvbmZpZy5tZWlsaXNlYXJjaC5zY29wZTtcblx0XHR9XG5cblx0XHR0aGlzLnByb3ZpZGVyID0gY29uZmlnLmZ1bGx0ZXh0U2VhcmNoPy5wcm92aWRlciA/PyAnc3FsTGlrZSc7XG5cdFx0dGhpcy5sb2dnZXJTZXJ2aWNlLmdldExvZ2dlcignU2VhcmNoU2VydmljZScpLmluZm8oYC0tIFByb3ZpZGVyOiAke3RoaXMucHJvdmlkZXJ9YCk7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIGluZGV4Tm90ZShub3RlOiBNaU5vdGUpOiBQcm9taXNlPHZvaWQ+IHtcblx0XHRpZiAoIXRoaXMubWVpbGlzZWFyY2gpIHJldHVybjtcblx0XHRpZiAobm90ZS50ZXh0ID09IG51bGwgJiYgbm90ZS5jdyA9PSBudWxsKSByZXR1cm47XG5cdFx0aWYgKCFbJ2hvbWUnLCAncHVibGljJ10uaW5jbHVkZXMobm90ZS52aXNpYmlsaXR5KSkgcmV0dXJuO1xuXG5cdFx0c3dpdGNoICh0aGlzLm1laWxpc2VhcmNoSW5kZXhTY29wZSkge1xuXHRcdFx0Y2FzZSAnZ2xvYmFsJzpcblx0XHRcdFx0YnJlYWs7XG5cblx0XHRcdGNhc2UgJ2xvY2FsJzpcblx0XHRcdFx0aWYgKG5vdGUudXNlckhvc3QgPT0gbnVsbCkgYnJlYWs7XG5cdFx0XHRcdHJldHVybjtcblxuXHRcdFx0ZGVmYXVsdDoge1xuXHRcdFx0XHRpZiAobm90ZS51c2VySG9zdCA9PSBudWxsKSBicmVhaztcblx0XHRcdFx0aWYgKHRoaXMubWVpbGlzZWFyY2hJbmRleFNjb3BlLmluY2x1ZGVzKG5vdGUudXNlckhvc3QpKSBicmVhaztcblx0XHRcdFx0cmV0dXJuO1xuXHRcdFx0fVxuXHRcdH1cblxuXHRcdGF3YWl0IHRoaXMubWVpbGlzZWFyY2hOb3RlSW5kZXg/LmFkZERvY3VtZW50cyhbe1xuXHRcdFx0aWQ6IG5vdGUuaWQsXG5cdFx0XHRjcmVhdGVkQXQ6IHRoaXMuaWRTZXJ2aWNlLnBhcnNlKG5vdGUuaWQpLmRhdGUuZ2V0VGltZSgpLFxuXHRcdFx0dXNlcklkOiBub3RlLnVzZXJJZCxcblx0XHRcdHVzZXJIb3N0OiBub3RlLnVzZXJIb3N0LFxuXHRcdFx0Y2hhbm5lbElkOiBub3RlLmNoYW5uZWxJZCxcblx0XHRcdGN3OiBub3RlLmN3LFxuXHRcdFx0dGV4dDogbm90ZS50ZXh0LFxuXHRcdFx0dGFnczogbm90ZS50YWdzLFxuXHRcdH1dLCB7XG5cdFx0XHRwcmltYXJ5S2V5OiAnaWQnLFxuXHRcdH0pO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyB1bmluZGV4Tm90ZShub3RlOiBNaU5vdGUpOiBQcm9taXNlPHZvaWQ+IHtcblx0XHRpZiAoIXRoaXMubWVpbGlzZWFyY2gpIHJldHVybjtcblx0XHRpZiAoIVsnaG9tZScsICdwdWJsaWMnXS5pbmNsdWRlcyhub3RlLnZpc2liaWxpdHkpKSByZXR1cm47XG5cblx0XHRhd2FpdCB0aGlzLm1laWxpc2VhcmNoTm90ZUluZGV4Py5kZWxldGVEb2N1bWVudChub3RlLmlkKTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgc2VhcmNoTm90ZShcblx0XHRxOiBzdHJpbmcsXG5cdFx0bWU6IE1pVXNlciB8IG51bGwsXG5cdFx0b3B0czogU2VhcmNoT3B0cyxcblx0XHRwYWdpbmF0aW9uOiBTZWFyY2hQYWdpbmF0aW9uLFxuXHQpOiBQcm9taXNlPE1pTm90ZVtdPiB7XG5cdFx0c3dpdGNoICh0aGlzLnByb3ZpZGVyKSB7XG5cdFx0XHRjYXNlICdzcWxMaWtlJzpcblx0XHRcdGNhc2UgJ3NxbFBncm9vbmdhJzoge1xuXHRcdFx0XHQvLyDjgbvjgajjgpPjganlhoXlrrnjgavlt67jgYzjgarjgYTjga7jgadzcWxMaWtl44Goc3FsUGdyb29uZ2HjgpLlkIzjgZjlh6bnkIbjgavjgZfjgabjgYTjgosuXG5cdFx0XHRcdC8vIOS7iuW+jOOBruaLoeW8teOBp+W3ruOBjOWHuuOCi+eUqOOBp+OBguOCjOOBsOmWouaVsOOCkuWIhuOBkeOCiy5cblx0XHRcdFx0cmV0dXJuIHRoaXMuc2VhcmNoTm90ZUJ5TGlrZShxLCBtZSwgb3B0cywgcGFnaW5hdGlvbik7XG5cdFx0XHR9XG5cdFx0XHRjYXNlICdtZWlsaXNlYXJjaCc6IHtcblx0XHRcdFx0cmV0dXJuIHRoaXMuc2VhcmNoTm90ZUJ5TWVpbGlTZWFyY2gocSwgbWUsIG9wdHMsIHBhZ2luYXRpb24pO1xuXHRcdFx0fVxuXHRcdFx0ZGVmYXVsdDoge1xuXHRcdFx0XHRjb25zdCBfOiBuZXZlciA9IHRoaXMucHJvdmlkZXI7XG5cdFx0XHRcdHJldHVybiBbXTtcblx0XHRcdH1cblx0XHR9XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHJpdmF0ZSBhc3luYyBzZWFyY2hOb3RlQnlMaWtlKFxuXHRcdHE6IHN0cmluZyxcblx0XHRtZTogTWlVc2VyIHwgbnVsbCxcblx0XHRvcHRzOiBTZWFyY2hPcHRzLFxuXHRcdHBhZ2luYXRpb246IFNlYXJjaFBhZ2luYXRpb24sXG5cdCk6IFByb21pc2U8TWlOb3RlW10+IHtcblx0XHRjb25zdCBxdWVyeSA9IHRoaXMucXVlcnlTZXJ2aWNlLm1ha2VQYWdpbmF0aW9uUXVlcnkodGhpcy5ub3Rlc1JlcG9zaXRvcnkuY3JlYXRlUXVlcnlCdWlsZGVyKCdub3RlJyksIHBhZ2luYXRpb24uc2luY2VJZCwgcGFnaW5hdGlvbi51bnRpbElkKTtcblxuXHRcdGlmIChvcHRzLnVzZXJJZCkge1xuXHRcdFx0cXVlcnkuYW5kV2hlcmUoJ25vdGUudXNlcklkID0gOnVzZXJJZCcsIHsgdXNlcklkOiBvcHRzLnVzZXJJZCB9KTtcblx0XHR9IGVsc2UgaWYgKG9wdHMuY2hhbm5lbElkKSB7XG5cdFx0XHRxdWVyeS5hbmRXaGVyZSgnbm90ZS5jaGFubmVsSWQgPSA6Y2hhbm5lbElkJywgeyBjaGFubmVsSWQ6IG9wdHMuY2hhbm5lbElkIH0pO1xuXHRcdH1cblxuXHRcdHF1ZXJ5XG5cdFx0XHQuaW5uZXJKb2luQW5kU2VsZWN0KCdub3RlLnVzZXInLCAndXNlcicpXG5cdFx0XHQubGVmdEpvaW5BbmRTZWxlY3QoJ25vdGUucmVwbHknLCAncmVwbHknKVxuXHRcdFx0LmxlZnRKb2luQW5kU2VsZWN0KCdub3RlLnJlbm90ZScsICdyZW5vdGUnKVxuXHRcdFx0LmxlZnRKb2luQW5kU2VsZWN0KCdyZXBseS51c2VyJywgJ3JlcGx5VXNlcicpXG5cdFx0XHQubGVmdEpvaW5BbmRTZWxlY3QoJ3Jlbm90ZS51c2VyJywgJ3Jlbm90ZVVzZXInKTtcblxuXHRcdGlmICh0aGlzLmNvbmZpZy5mdWxsdGV4dFNlYXJjaD8ucHJvdmlkZXIgPT09ICdzcWxQZ3Jvb25nYScpIHtcblx0XHRcdHF1ZXJ5LmFuZFdoZXJlKCdub3RlLnRleHQgJkB+IDpxJywgeyBxIH0pO1xuXHRcdH0gZWxzZSB7XG5cdFx0XHRxdWVyeS5hbmRXaGVyZSgnTE9XRVIobm90ZS50ZXh0KSBMSUtFIDpxJywgeyBxOiBgJSR7IHNxbExpa2VFc2NhcGUocS50b0xvd2VyQ2FzZSgpKSB9JWAgfSk7XG5cdFx0fVxuXG5cdFx0aWYgKG9wdHMuaG9zdCkge1xuXHRcdFx0aWYgKG9wdHMuaG9zdCA9PT0gJy4nKSB7XG5cdFx0XHRcdHF1ZXJ5LmFuZFdoZXJlKCdub3RlLnVzZXJIb3N0IElTIE5VTEwnKTtcblx0XHRcdH0gZWxzZSB7XG5cdFx0XHRcdHF1ZXJ5LmFuZFdoZXJlKCdub3RlLnVzZXJIb3N0ID0gOmhvc3QnLCB7IGhvc3Q6IG9wdHMuaG9zdCB9KTtcblx0XHRcdH1cblx0XHR9XG5cblx0XHR0aGlzLnF1ZXJ5U2VydmljZS5nZW5lcmF0ZVZpc2liaWxpdHlRdWVyeShxdWVyeSwgbWUpO1xuXHRcdHRoaXMucXVlcnlTZXJ2aWNlLmdlbmVyYXRlQmFzZU5vdGVGaWx0ZXJpbmdRdWVyeShxdWVyeSwgbWUpO1xuXG5cdFx0cmV0dXJuIHF1ZXJ5LmxpbWl0KHBhZ2luYXRpb24ubGltaXQpLmdldE1hbnkoKTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwcml2YXRlIGFzeW5jIHNlYXJjaE5vdGVCeU1laWxpU2VhcmNoKFxuXHRcdHE6IHN0cmluZyxcblx0XHRtZTogTWlVc2VyIHwgbnVsbCxcblx0XHRvcHRzOiBTZWFyY2hPcHRzLFxuXHRcdHBhZ2luYXRpb246IFNlYXJjaFBhZ2luYXRpb24sXG5cdCk6IFByb21pc2U8TWlOb3RlW10+IHtcblx0XHRpZiAoIXRoaXMubWVpbGlzZWFyY2ggfHwgIXRoaXMubWVpbGlzZWFyY2hOb3RlSW5kZXgpIHtcblx0XHRcdHRocm93IG5ldyBFcnJvcignTWVpbGlTZWFyY2ggaXMgbm90IGF2YWlsYWJsZScpO1xuXHRcdH1cblxuXHRcdGNvbnN0IGZpbHRlcjogUSA9IHtcblx0XHRcdG9wOiAnYW5kJyxcblx0XHRcdHFzOiBbXSxcblx0XHR9O1xuXHRcdGlmIChwYWdpbmF0aW9uLnVudGlsSWQpIGZpbHRlci5xcy5wdXNoKHtcblx0XHRcdG9wOiAnPCcsXG5cdFx0XHRrOiAnY3JlYXRlZEF0Jyxcblx0XHRcdHY6IHRoaXMuaWRTZXJ2aWNlLnBhcnNlKHBhZ2luYXRpb24udW50aWxJZCkuZGF0ZS5nZXRUaW1lKCksXG5cdFx0fSk7XG5cdFx0aWYgKHBhZ2luYXRpb24uc2luY2VJZCkgZmlsdGVyLnFzLnB1c2goe1xuXHRcdFx0b3A6ICc+Jyxcblx0XHRcdGs6ICdjcmVhdGVkQXQnLFxuXHRcdFx0djogdGhpcy5pZFNlcnZpY2UucGFyc2UocGFnaW5hdGlvbi5zaW5jZUlkKS5kYXRlLmdldFRpbWUoKSxcblx0XHR9KTtcblx0XHRpZiAob3B0cy51c2VySWQpIGZpbHRlci5xcy5wdXNoKHsgb3A6ICc9JywgazogJ3VzZXJJZCcsIHY6IG9wdHMudXNlcklkIH0pO1xuXHRcdGlmIChvcHRzLmNoYW5uZWxJZCkgZmlsdGVyLnFzLnB1c2goeyBvcDogJz0nLCBrOiAnY2hhbm5lbElkJywgdjogb3B0cy5jaGFubmVsSWQgfSk7XG5cdFx0aWYgKG9wdHMuaG9zdCkge1xuXHRcdFx0aWYgKG9wdHMuaG9zdCA9PT0gJy4nKSB7XG5cdFx0XHRcdGZpbHRlci5xcy5wdXNoKHsgb3A6ICdpcyBudWxsJywgazogJ3VzZXJIb3N0JyB9KTtcblx0XHRcdH0gZWxzZSB7XG5cdFx0XHRcdGZpbHRlci5xcy5wdXNoKHsgb3A6ICc9JywgazogJ3VzZXJIb3N0Jywgdjogb3B0cy5ob3N0IH0pO1xuXHRcdFx0fVxuXHRcdH1cblxuXHRcdGNvbnN0IHJlcyA9IGF3YWl0IHRoaXMubWVpbGlzZWFyY2hOb3RlSW5kZXguc2VhcmNoKHEsIHtcblx0XHRcdHNvcnQ6IFsnY3JlYXRlZEF0OmRlc2MnXSxcblx0XHRcdG1hdGNoaW5nU3RyYXRlZ3k6ICdhbGwnLFxuXHRcdFx0YXR0cmlidXRlc1RvUmV0cmlldmU6IFsnaWQnLCAnY3JlYXRlZEF0J10sXG5cdFx0XHRmaWx0ZXI6IGNvbXBpbGVRdWVyeShmaWx0ZXIpLFxuXHRcdFx0bGltaXQ6IHBhZ2luYXRpb24ubGltaXQsXG5cdFx0fSk7XG5cdFx0aWYgKHJlcy5oaXRzLmxlbmd0aCA9PT0gMCkge1xuXHRcdFx0cmV0dXJuIFtdO1xuXHRcdH1cblxuXHRcdGNvbnN0IFtcblx0XHRcdHVzZXJJZHNXaG9NZU11dGluZyxcblx0XHRcdHVzZXJJZHNXaG9CbG9ja2luZ01lLFxuXHRcdF0gPSBtZVxuXHRcdFx0PyBhd2FpdCBQcm9taXNlLmFsbChbXG5cdFx0XHRcdHRoaXMuY2FjaGVTZXJ2aWNlLnVzZXJNdXRpbmdzQ2FjaGUuZmV0Y2gobWUuaWQpLFxuXHRcdFx0XHR0aGlzLmNhY2hlU2VydmljZS51c2VyQmxvY2tlZENhY2hlLmZldGNoKG1lLmlkKSxcblx0XHRcdF0pXG5cdFx0XHQ6IFtuZXcgU2V0PHN0cmluZz4oKSwgbmV3IFNldDxzdHJpbmc+KCldO1xuXG5cdFx0Y29uc3QgcXVlcnkgPSB0aGlzLm5vdGVzUmVwb3NpdG9yeS5jcmVhdGVRdWVyeUJ1aWxkZXIoJ25vdGUnKVxuXHRcdFx0LmlubmVySm9pbkFuZFNlbGVjdCgnbm90ZS51c2VyJywgJ3VzZXInKVxuXHRcdFx0LmxlZnRKb2luQW5kU2VsZWN0KCdub3RlLnJlcGx5JywgJ3JlcGx5Jylcblx0XHRcdC5sZWZ0Sm9pbkFuZFNlbGVjdCgnbm90ZS5yZW5vdGUnLCAncmVub3RlJylcblx0XHRcdC5sZWZ0Sm9pbkFuZFNlbGVjdCgncmVwbHkudXNlcicsICdyZXBseVVzZXInKVxuXHRcdFx0LmxlZnRKb2luQW5kU2VsZWN0KCdyZW5vdGUudXNlcicsICdyZW5vdGVVc2VyJyk7XG5cblx0XHRxdWVyeS53aGVyZSgnbm90ZS5pZCBJTiAoOi4uLm5vdGVJZHMpJywgeyBub3RlSWRzOiByZXMuaGl0cy5tYXAoeCA9PiB4LmlkKSB9KTtcblxuXHRcdHRoaXMucXVlcnlTZXJ2aWNlLmdlbmVyYXRlQmxvY2tlZEhvc3RRdWVyeUZvck5vdGUocXVlcnkpO1xuXHRcdHRoaXMucXVlcnlTZXJ2aWNlLmdlbmVyYXRlU3VzcGVuZGVkVXNlclF1ZXJ5Rm9yTm90ZShxdWVyeSk7XG5cblx0XHRjb25zdCBub3RlcyA9IChhd2FpdCBxdWVyeS5nZXRNYW55KCkpLmZpbHRlcihub3RlID0+IHtcblx0XHRcdGlmIChtZSAmJiBpc1VzZXJSZWxhdGVkKG5vdGUsIHVzZXJJZHNXaG9CbG9ja2luZ01lKSkgcmV0dXJuIGZhbHNlO1xuXHRcdFx0aWYgKG1lICYmIGlzVXNlclJlbGF0ZWQobm90ZSwgdXNlcklkc1dob01lTXV0aW5nKSkgcmV0dXJuIGZhbHNlO1xuXHRcdFx0cmV0dXJuIHRydWU7XG5cdFx0fSk7XG5cblx0XHRyZXR1cm4gbm90ZXMuc29ydCgoYSwgYikgPT4gYS5pZCA+IGIuaWQgPyAtMSA6IDEpO1xuXHR9XG59XG4iXSwibmFtZXMiOlsiSW5qZWN0IiwiSW5qZWN0YWJsZSIsIkRJIiwiYmluZFRoaXMiLCJNaU5vdGUiLCJzcWxMaWtlRXNjYXBlIiwiaXNVc2VyUmVsYXRlZCIsIkNhY2hlU2VydmljZSIsIlF1ZXJ5U2VydmljZSIsIklkU2VydmljZSIsIkxvZ2dlclNlcnZpY2UiLCJjb21waWxlVmFsdWUiLCJ2YWx1ZSIsInRvU3RyaW5nIiwiRXJyb3IiLCJjb21waWxlUXVlcnkiLCJxIiwib3AiLCJrIiwidiIsInFzIiwibGVuZ3RoIiwibWFwIiwiX3EiLCJqb2luIiwiU2VhcmNoU2VydmljZSIsIm1laWxpc2VhcmNoSW5kZXhTY29wZSIsIm1laWxpc2VhcmNoTm90ZUluZGV4IiwicHJvdmlkZXIiLCJjb25maWciLCJtZWlsaXNlYXJjaCIsIm5vdGVzUmVwb3NpdG9yeSIsImNhY2hlU2VydmljZSIsInF1ZXJ5U2VydmljZSIsImlkU2VydmljZSIsImxvZ2dlclNlcnZpY2UiLCJpbmRleCIsInVwZGF0ZVNldHRpbmdzIiwic2VhcmNoYWJsZUF0dHJpYnV0ZXMiLCJzb3J0YWJsZUF0dHJpYnV0ZXMiLCJmaWx0ZXJhYmxlQXR0cmlidXRlcyIsInR5cG9Ub2xlcmFuY2UiLCJlbmFibGVkIiwicGFnaW5hdGlvbiIsIm1heFRvdGFsSGl0cyIsInNjb3BlIiwiZnVsbHRleHRTZWFyY2giLCJnZXRMb2dnZXIiLCJpbmZvIiwiaW5kZXhOb3RlIiwibm90ZSIsInRleHQiLCJjdyIsImluY2x1ZGVzIiwidmlzaWJpbGl0eSIsInVzZXJIb3N0IiwiYWRkRG9jdW1lbnRzIiwiaWQiLCJjcmVhdGVkQXQiLCJwYXJzZSIsImRhdGUiLCJnZXRUaW1lIiwidXNlcklkIiwiY2hhbm5lbElkIiwidGFncyIsInByaW1hcnlLZXkiLCJ1bmluZGV4Tm90ZSIsImRlbGV0ZURvY3VtZW50Iiwic2VhcmNoTm90ZSIsIm1lIiwib3B0cyIsInNlYXJjaE5vdGVCeUxpa2UiLCJzZWFyY2hOb3RlQnlNZWlsaVNlYXJjaCIsIl8iLCJxdWVyeSIsIm1ha2VQYWdpbmF0aW9uUXVlcnkiLCJjcmVhdGVRdWVyeUJ1aWxkZXIiLCJzaW5jZUlkIiwidW50aWxJZCIsImFuZFdoZXJlIiwiaW5uZXJKb2luQW5kU2VsZWN0IiwibGVmdEpvaW5BbmRTZWxlY3QiLCJ0b0xvd2VyQ2FzZSIsImhvc3QiLCJnZW5lcmF0ZVZpc2liaWxpdHlRdWVyeSIsImdlbmVyYXRlQmFzZU5vdGVGaWx0ZXJpbmdRdWVyeSIsImxpbWl0IiwiZ2V0TWFueSIsImZpbHRlciIsInB1c2giLCJyZXMiLCJzZWFyY2giLCJzb3J0IiwibWF0Y2hpbmdTdHJhdGVneSIsImF0dHJpYnV0ZXNUb1JldHJpZXZlIiwiaGl0cyIsInVzZXJJZHNXaG9NZU11dGluZyIsInVzZXJJZHNXaG9CbG9ja2luZ01lIiwiUHJvbWlzZSIsImFsbCIsInVzZXJNdXRpbmdzQ2FjaGUiLCJmZXRjaCIsInVzZXJCbG9ja2VkQ2FjaGUiLCJTZXQiLCJ3aGVyZSIsIm5vdGVJZHMiLCJ4IiwiZ2VuZXJhdGVCbG9ja2VkSG9zdFF1ZXJ5Rm9yTm90ZSIsImdlbmVyYXRlU3VzcGVuZGVkVXNlclF1ZXJ5Rm9yTm90ZSIsIm5vdGVzIiwiYSIsImIiXSwibWFwcGluZ3MiOiI7Ozs7Ozs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBU0EsTUFBTSxFQUFFQyxVQUFVLFFBQVEsaUJBQWlCO0FBRXBELFNBQVNDLEVBQUUsUUFBUSxtQkFBa0I7QUFFckMsU0FBU0Ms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