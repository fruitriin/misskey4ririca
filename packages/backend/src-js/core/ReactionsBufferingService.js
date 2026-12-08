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
import * as Redis from "ioredis";
import { DI } from "../di-symbols.js";
import { bindThis } from "../decorators.js";
import { PER_NOTE_REACTION_USER_PAIR_CACHE_MAX } from "../const.js";
const REDIS_DELTA_PREFIX = 'reactionsBufferDeltas';
const REDIS_PAIR_PREFIX = 'reactionsBufferPairs';
export class ReactionsBufferingService {
    config;
    redisForSub;
    redisForReactions;
    notesRepository;
    constructor(config, redisForSub, redisForReactions, notesRepository){
        this.config = config;
        this.redisForSub = redisForSub;
        this.redisForReactions = redisForReactions;
        this.notesRepository = notesRepository;
        this.redisForSub.on('message', this.onMessage);
    }
    async onMessage(_, data) {
        const obj = JSON.parse(data);
        if (obj.channel === 'internal') {
            const { type, body } = obj.message;
            switch(type){
                case 'metaUpdated':
                    {
                        // リアクションバッファリングが有効→無効になったら即bake
                        if (body.before != null && body.before.enableReactionsBuffering && !body.after.enableReactionsBuffering) {
                            this.bake();
                        }
                        break;
                    }
                default:
                    break;
            }
        }
    }
    async create(noteId, userId, reaction, currentPairs) {
        const pipeline = this.redisForReactions.pipeline();
        pipeline.hincrby(`${REDIS_DELTA_PREFIX}:${noteId}`, reaction, 1);
        for(let i = 0; i < currentPairs.length; i++){
            pipeline.zadd(`${REDIS_PAIR_PREFIX}:${noteId}`, i, currentPairs[i]);
        }
        pipeline.zadd(`${REDIS_PAIR_PREFIX}:${noteId}`, Date.now(), `${userId}/${reaction}`);
        pipeline.zremrangebyrank(`${REDIS_PAIR_PREFIX}:${noteId}`, 0, -(PER_NOTE_REACTION_USER_PAIR_CACHE_MAX + 1));
        await pipeline.exec();
    }
    async delete(noteId, userId, reaction) {
        const pipeline = this.redisForReactions.pipeline();
        pipeline.hincrby(`${REDIS_DELTA_PREFIX}:${noteId}`, reaction, -1);
        pipeline.zrem(`${REDIS_PAIR_PREFIX}:${noteId}`, `${userId}/${reaction}`);
        // TODO: 「消した要素一覧」も持っておかないとcreateされた時に上書きされて復活する
        await pipeline.exec();
    }
    async get(noteId) {
        const pipeline = this.redisForReactions.pipeline();
        pipeline.hgetall(`${REDIS_DELTA_PREFIX}:${noteId}`);
        pipeline.zrange(`${REDIS_PAIR_PREFIX}:${noteId}`, 0, -1);
        const results = await pipeline.exec();
        const resultDeltas = results[0][1];
        const resultPairs = results[1][1];
        const deltas = {};
        for (const [name, count] of Object.entries(resultDeltas)){
            deltas[name] = parseInt(count);
        }
        const pairs = resultPairs.map((x)=>x.split('/'));
        return {
            deltas,
            pairs
        };
    }
    async getMany(noteIds) {
        const map = new Map();
        const pipeline = this.redisForReactions.pipeline();
        for (const noteId of noteIds){
            pipeline.hgetall(`${REDIS_DELTA_PREFIX}:${noteId}`);
            pipeline.zrange(`${REDIS_PAIR_PREFIX}:${noteId}`, 0, -1);
        }
        const results = await pipeline.exec();
        const opsForEachNotes = 2;
        for(let i = 0; i < noteIds.length; i++){
            const noteId = noteIds[i];
            const resultDeltas = results[i * opsForEachNotes][1];
            const resultPairs = results[i * opsForEachNotes + 1][1];
            const deltas = {};
            for (const [name, count] of Object.entries(resultDeltas)){
                deltas[name] = parseInt(count);
            }
            const pairs = resultPairs.map((x)=>x.split('/'));
            map.set(noteId, {
                deltas,
                pairs
            });
        }
        return map;
    }
    // TODO: scanは重い可能性があるので、別途 bufferedNoteIds を直接Redis上に持っておいてもいいかもしれない
    async bake() {
        const bufferedNoteIds = [];
        let cursor = '0';
        do {
            // https://github.com/redis/ioredis#transparent-key-prefixing
            const result = await this.redisForReactions.scan(cursor, 'MATCH', `${this.config.redis.prefix}:${REDIS_DELTA_PREFIX}:*`, 'COUNT', '1000');
            cursor = result[0];
            bufferedNoteIds.push(...result[1].map((x)=>x.replace(`${this.config.redis.prefix}:${REDIS_DELTA_PREFIX}:`, '')));
        }while (cursor !== '0')
        const bufferedMap = await this.getMany(bufferedNoteIds);
        // clear
        const pipeline = this.redisForReactions.pipeline();
        for (const noteId of bufferedNoteIds){
            pipeline.del(`${REDIS_DELTA_PREFIX}:${noteId}`);
            pipeline.del(`${REDIS_PAIR_PREFIX}:${noteId}`);
        }
        await pipeline.exec();
        // TODO: SQL一個にまとめたい
        for (const [noteId, buffered] of bufferedMap){
            const sql = Object.entries(buffered.deltas).map(([reaction, count])=>`jsonb_set("reactions", '{${reaction}}', (COALESCE("reactions"->>'${reaction}', '0')::int + ${count})::text::jsonb)`).join(' || ');
            this.notesRepository.createQueryBuilder().update().set({
                reactions: ()=>sql,
                reactionAndUserPairCache: buffered.pairs.map((x)=>x.join('/'))
            }).where('id = :id', {
                id: noteId
            }).execute();
        }
    }
    mergeReactions(src, delta) {
        const reactions = {
            ...src
        };
        for (const [name, count] of Object.entries(delta)){
            if (reactions[name] != null) {
                reactions[name] += count;
            } else {
                reactions[name] = count;
            }
        }
        return reactions;
    }
    dispose() {
        this.redisForSub.off('message', this.onMessage);
    }
    onApplicationShutdown(signal) {
        this.dispose();
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        String,
        String
    ]),
    _ts_metadata("design:returntype", Promise)
], ReactionsBufferingService.prototype, "onMessage", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        Object,
        String,
        Array
    ]),
    _ts_metadata("design:returntype", Promise)
], ReactionsBufferingService.prototype, "create", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        Object,
        String
    ]),
    _ts_metadata("design:returntype", Promise)
], ReactionsBufferingService.prototype, "delete", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], ReactionsBufferingService.prototype, "get", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Array
    ]),
    _ts_metadata("design:returntype", Promise)
], ReactionsBufferingService.prototype, "getMany", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", []),
    _ts_metadata("design:returntype", Promise)
], ReactionsBufferingService.prototype, "bake", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        typeof Record === "undefined" ? Object : Record
    ]),
    _ts_metadata("design:returntype", Object)
], ReactionsBufferingService.prototype, "mergeReactions", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", []),
    _ts_metadata("design:returntype", void 0)
], ReactionsBufferingService.prototype, "dispose", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object
    ]),
    _ts_metadata("design:returntype", void 0)
], ReactionsBufferingService.prototype, "onApplicationShutdown", null);
ReactionsBufferingService = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.config)),
    _ts_param(1, Inject(DI.redisForSub)),
    _ts_param(2, Inject(DI.redisForReactions)),
    _ts_param(3, Inject(DI.notesRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof Config === "undefined" ? Object : Config,
        typeof Redis === "undefined" || typeof Redis.Redis === "undefined" ? Object : Redis.Redis,
        typeof Redis === "undefined" || typeof Redis.Redis === "undefined" ? Object : Redis.Redis,
        typeof NotesRepository === "undefined" ? Object : NotesRepository
    ])
], ReactionsBufferingService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9jb3JlL1JlYWN0aW9uc0J1ZmZlcmluZ1NlcnZpY2UudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEluamVjdCwgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCAqIGFzIFJlZGlzIGZyb20gJ2lvcmVkaXMnO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuaW1wb3J0IHR5cGUgeyBNaU5vdGUgfSBmcm9tICdAL21vZGVscy9Ob3RlLmpzJztcbmltcG9ydCB7IGJpbmRUaGlzIH0gZnJvbSAnQC9kZWNvcmF0b3JzLmpzJztcbmltcG9ydCB0eXBlIHsgTWlVc2VyLCBOb3Rlc1JlcG9zaXRvcnkgfSBmcm9tICdAL21vZGVscy9fLmpzJztcbmltcG9ydCB0eXBlIHsgQ29uZmlnIH0gZnJvbSAnQC9jb25maWcuanMnO1xuaW1wb3J0IHsgUEVSX05PVEVfUkVBQ1RJT05fVVNFUl9QQUlSX0NBQ0hFX01BWCB9IGZyb20gJ0AvY29uc3QuanMnO1xuaW1wb3J0IHR5cGUgeyBHbG9iYWxFdmVudHMgfSBmcm9tICdAL2NvcmUvR2xvYmFsRXZlbnRTZXJ2aWNlLmpzJztcbmltcG9ydCB0eXBlIHsgT25BcHBsaWNhdGlvblNodXRkb3duIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuXG5jb25zdCBSRURJU19ERUxUQV9QUkVGSVggPSAncmVhY3Rpb25zQnVmZmVyRGVsdGFzJztcbmNvbnN0IFJFRElTX1BBSVJfUFJFRklYID0gJ3JlYWN0aW9uc0J1ZmZlclBhaXJzJztcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGNsYXNzIFJlYWN0aW9uc0J1ZmZlcmluZ1NlcnZpY2UgaW1wbGVtZW50cyBPbkFwcGxpY2F0aW9uU2h1dGRvd24ge1xuXHRjb25zdHJ1Y3Rvcihcblx0XHRASW5qZWN0KERJLmNvbmZpZylcblx0XHRwcml2YXRlIGNvbmZpZzogQ29uZmlnLFxuXG5cdFx0QEluamVjdChESS5yZWRpc0ZvclN1Yilcblx0XHRwcml2YXRlIHJlZGlzRm9yU3ViOiBSZWRpcy5SZWRpcyxcblxuXHRcdEBJbmplY3QoREkucmVkaXNGb3JSZWFjdGlvbnMpXG5cdFx0cHJpdmF0ZSByZWRpc0ZvclJlYWN0aW9uczogUmVkaXMuUmVkaXMsIC8vIFRPRE86IOWwgueUqOOBrlJlZGlz44Kk44Oz44K544K/44Oz44K544Gr44GZ44KLXG5cblx0XHRASW5qZWN0KERJLm5vdGVzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIG5vdGVzUmVwb3NpdG9yeTogTm90ZXNSZXBvc2l0b3J5LFxuXHQpIHtcblx0XHR0aGlzLnJlZGlzRm9yU3ViLm9uKCdtZXNzYWdlJywgdGhpcy5vbk1lc3NhZ2UpO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHByaXZhdGUgYXN5bmMgb25NZXNzYWdlKF86IHN0cmluZywgZGF0YTogc3RyaW5nKSB7XG5cdFx0Y29uc3Qgb2JqID0gSlNPTi5wYXJzZShkYXRhKTtcblxuXHRcdGlmIChvYmouY2hhbm5lbCA9PT0gJ2ludGVybmFsJykge1xuXHRcdFx0Y29uc3QgeyB0eXBlLCBib2R5IH0gPSBvYmoubWVzc2FnZSBhcyBHbG9iYWxFdmVudHNbJ2ludGVybmFsJ11bJ3BheWxvYWQnXTtcblx0XHRcdHN3aXRjaCAodHlwZSkge1xuXHRcdFx0XHRjYXNlICdtZXRhVXBkYXRlZCc6IHtcblx0XHRcdFx0XHQvLyDjg6rjgqLjgq/jgrfjg6fjg7Pjg5Djg4Pjg5XjgqHjg6rjg7PjgrDjgYzmnInlirnihpLnhKHlirnjgavjgarjgaPjgZ/jgonljbNiYWtlXG5cdFx0XHRcdFx0aWYgKGJvZHkuYmVmb3JlICE9IG51bGwgJiYgYm9keS5iZWZvcmUuZW5hYmxlUmVhY3Rpb25zQnVmZmVyaW5nICYmICFib2R5LmFmdGVyLmVuYWJsZVJlYWN0aW9uc0J1ZmZlcmluZykge1xuXHRcdFx0XHRcdFx0dGhpcy5iYWtlKCk7XG5cdFx0XHRcdFx0fVxuXHRcdFx0XHRcdGJyZWFrO1xuXHRcdFx0XHR9XG5cdFx0XHRcdGRlZmF1bHQ6XG5cdFx0XHRcdFx0YnJlYWs7XG5cdFx0XHR9XG5cdFx0fVxuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyBjcmVhdGUobm90ZUlkOiBNaU5vdGVbJ2lkJ10sIHVzZXJJZDogTWlVc2VyWydpZCddLCByZWFjdGlvbjogc3RyaW5nLCBjdXJyZW50UGFpcnM6IHN0cmluZ1tdKTogUHJvbWlzZTx2b2lkPiB7XG5cdFx0Y29uc3QgcGlwZWxpbmUgPSB0aGlzLnJlZGlzRm9yUmVhY3Rpb25zLnBpcGVsaW5lKCk7XG5cdFx0cGlwZWxpbmUuaGluY3JieShgJHtSRURJU19ERUxUQV9QUkVGSVh9OiR7bm90ZUlkfWAsIHJlYWN0aW9uLCAxKTtcblx0XHRmb3IgKGxldCBpID0gMDsgaSA8IGN1cnJlbnRQYWlycy5sZW5ndGg7IGkrKykge1xuXHRcdFx0cGlwZWxpbmUuemFkZChgJHtSRURJU19QQUlSX1BSRUZJWH06JHtub3RlSWR9YCwgaSwgY3VycmVudFBhaXJzW2ldKTtcblx0XHR9XG5cdFx0cGlwZWxpbmUuemFkZChgJHtSRURJU19QQUlSX1BSRUZJWH06JHtub3RlSWR9YCwgRGF0ZS5ub3coKSwgYCR7dXNlcklkfS8ke3JlYWN0aW9ufWApO1xuXHRcdHBpcGVsaW5lLnpyZW1yYW5nZWJ5cmFuayhgJHtSRURJU19QQUlSX1BSRUZJWH06JHtub3RlSWR9YCwgMCwgLShQRVJfTk9URV9SRUFDVElPTl9VU0VSX1BBSVJfQ0FDSEVfTUFYICsgMSkpO1xuXHRcdGF3YWl0IHBpcGVsaW5lLmV4ZWMoKTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgZGVsZXRlKG5vdGVJZDogTWlOb3RlWydpZCddLCB1c2VySWQ6IE1pVXNlclsnaWQnXSwgcmVhY3Rpb246IHN0cmluZyk6IFByb21pc2U8dm9pZD4ge1xuXHRcdGNvbnN0IHBpcGVsaW5lID0gdGhpcy5yZWRpc0ZvclJlYWN0aW9ucy5waXBlbGluZSgpO1xuXHRcdHBpcGVsaW5lLmhpbmNyYnkoYCR7UkVESVNfREVMVEFfUFJFRklYfToke25vdGVJZH1gLCByZWFjdGlvbiwgLTEpO1xuXHRcdHBpcGVsaW5lLnpyZW0oYCR7UkVESVNfUEFJUl9QUkVGSVh9OiR7bm90ZUlkfWAsIGAke3VzZXJJZH0vJHtyZWFjdGlvbn1gKTtcblx0XHQvLyBUT0RPOiDjgIzmtojjgZfjgZ/opoHntKDkuIDopqfjgI3jgoLmjIHjgaPjgabjgYrjgYvjgarjgYTjgahjcmVhdGXjgZXjgozjgZ/mmYLjgavkuIrmm7jjgY3jgZXjgozjgablvqnmtLvjgZnjgotcblx0XHRhd2FpdCBwaXBlbGluZS5leGVjKCk7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIGdldChub3RlSWQ6IE1pTm90ZVsnaWQnXSk6IFByb21pc2U8e1xuXHRcdGRlbHRhczogUmVjb3JkPHN0cmluZywgbnVtYmVyPjtcblx0XHRwYWlyczogKFtNaVVzZXJbJ2lkJ10sIHN0cmluZ10pW107XG5cdH0+IHtcblx0XHRjb25zdCBwaXBlbGluZSA9IHRoaXMucmVkaXNGb3JSZWFjdGlvbnMucGlwZWxpbmUoKTtcblx0XHRwaXBlbGluZS5oZ2V0YWxsKGAke1JFRElTX0RFTFRBX1BSRUZJWH06JHtub3RlSWR9YCk7XG5cdFx0cGlwZWxpbmUuenJhbmdlKGAke1JFRElTX1BBSVJfUFJFRklYfToke25vdGVJZH1gLCAwLCAtMSk7XG5cdFx0Y29uc3QgcmVzdWx0cyA9IGF3YWl0IHBpcGVsaW5lLmV4ZWMoKTtcblxuXHRcdGNvbnN0IHJlc3VsdERlbHRhcyA9IHJlc3VsdHMhWzBdWzFdIGFzIFJlY29yZDxzdHJpbmcsIHN0cmluZz47XG5cdFx0Y29uc3QgcmVzdWx0UGFpcnMgPSByZXN1bHRzIVsxXVsxXSBhcyBzdHJpbmdbXTtcblxuXHRcdGNvbnN0IGRlbHRhcyA9IHt9IGFzIFJlY29yZDxzdHJpbmcsIG51bWJlcj47XG5cdFx0Zm9yIChjb25zdCBbbmFtZSwgY291bnRdIG9mIE9iamVjdC5lbnRyaWVzKHJlc3VsdERlbHRhcykpIHtcblx0XHRcdGRlbHRhc1tuYW1lXSA9IHBhcnNlSW50KGNvdW50KTtcblx0XHR9XG5cblx0XHRjb25zdCBwYWlycyA9IHJlc3VsdFBhaXJzLm1hcCh4ID0+IHguc3BsaXQoJy8nKSBhcyBbTWlVc2VyWydpZCddLCBzdHJpbmddKTtcblxuXHRcdHJldHVybiB7XG5cdFx0XHRkZWx0YXMsXG5cdFx0XHRwYWlycyxcblx0XHR9O1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyBnZXRNYW55KG5vdGVJZHM6IE1pTm90ZVsnaWQnXVtdKTogUHJvbWlzZTxNYXA8TWlOb3RlWydpZCddLCB7XG5cdFx0ZGVsdGFzOiBSZWNvcmQ8c3RyaW5nLCBudW1iZXI+O1xuXHRcdHBhaXJzOiAoW01pVXNlclsnaWQnXSwgc3RyaW5nXSlbXTtcblx0fT4+IHtcblx0XHRjb25zdCBtYXAgPSBuZXcgTWFwPE1pTm90ZVsnaWQnXSwge1xuXHRcdFx0ZGVsdGFzOiBSZWNvcmQ8c3RyaW5nLCBudW1iZXI+O1xuXHRcdFx0cGFpcnM6IChbTWlVc2VyWydpZCddLCBzdHJpbmddKVtdO1xuXHRcdH0+KCk7XG5cblx0XHRjb25zdCBwaXBlbGluZSA9IHRoaXMucmVkaXNGb3JSZWFjdGlvbnMucGlwZWxpbmUoKTtcblx0XHRmb3IgKGNvbnN0IG5vdGVJZCBvZiBub3RlSWRzKSB7XG5cdFx0XHRwaXBlbGluZS5oZ2V0YWxsKGAke1JFRElTX0RFTFRBX1BSRUZJWH06JHtub3RlSWR9YCk7XG5cdFx0XHRwaXBlbGluZS56cmFuZ2UoYCR7UkVESVNfUEFJUl9QUkVGSVh9OiR7bm90ZUlkfWAsIDAsIC0xKTtcblx0XHR9XG5cdFx0Y29uc3QgcmVzdWx0cyA9IGF3YWl0IHBpcGVsaW5lLmV4ZWMoKTtcblxuXHRcdGNvbnN0IG9wc0ZvckVhY2hOb3RlcyA9IDI7XG5cdFx0Zm9yIChsZXQgaSA9IDA7IGkgPCBub3RlSWRzLmxlbmd0aDsgaSsrKSB7XG5cdFx0XHRjb25zdCBub3RlSWQgPSBub3RlSWRzW2ldO1xuXHRcdFx0Y29uc3QgcmVzdWx0RGVsdGFzID0gcmVzdWx0cyFbaSAqIG9wc0ZvckVhY2hOb3Rlc11bMV0gYXMgUmVjb3JkPHN0cmluZywgc3RyaW5nPjtcblx0XHRcdGNvbnN0IHJlc3VsdFBhaXJzID0gcmVzdWx0cyFbaSAqIG9wc0ZvckVhY2hOb3RlcyArIDFdWzFdIGFzIHN0cmluZ1tdO1xuXG5cdFx0XHRjb25zdCBkZWx0YXMgPSB7fSBhcyBSZWNvcmQ8c3RyaW5nLCBudW1iZXI+O1xuXHRcdFx0Zm9yIChjb25zdCBbbmFtZSwgY291bnRdIG9mIE9iamVjdC5lbnRyaWVzKHJlc3VsdERlbHRhcykpIHtcblx0XHRcdFx0ZGVsdGFzW25hbWVdID0gcGFyc2VJbnQoY291bnQpO1xuXHRcdFx0fVxuXG5cdFx0XHRjb25zdCBwYWlycyA9IHJlc3VsdFBhaXJzLm1hcCh4ID0+IHguc3BsaXQoJy8nKSBhcyBbTWlVc2VyWydpZCddLCBzdHJpbmddKTtcblxuXHRcdFx0bWFwLnNldChub3RlSWQsIHtcblx0XHRcdFx0ZGVsdGFzLFxuXHRcdFx0XHRwYWlycyxcblx0XHRcdH0pO1xuXHRcdH1cblxuXHRcdHJldHVybiBtYXA7XG5cdH1cblxuXHQvLyBUT0RPOiBzY2Fu44Gv6YeN44GE5Y+v6IO95oCn44GM44GC44KL44Gu44Gn44CB5Yil6YCUIGJ1ZmZlcmVkTm90ZUlkcyDjgpLnm7TmjqVSZWRpc+S4iuOBq+aMgeOBo+OBpuOBiuOBhOOBpuOCguOBhOOBhOOBi+OCguOBl+OCjOOBquOBhFxuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIGJha2UoKTogUHJvbWlzZTx2b2lkPiB7XG5cdFx0Y29uc3QgYnVmZmVyZWROb3RlSWRzID0gW107XG5cdFx0bGV0IGN1cnNvciA9ICcwJztcblx0XHRkbyB7XG5cdFx0XHQvLyBodHRwczovL2dpdGh1Yi5jb20vcmVkaXMvaW9yZWRpcyN0cmFuc3BhcmVudC1rZXktcHJlZml4aW5nXG5cdFx0XHRjb25zdCByZXN1bHQgPSBhd2FpdCB0aGlzLnJlZGlzRm9yUmVhY3Rpb25zLnNjYW4oXG5cdFx0XHRcdGN1cnNvcixcblx0XHRcdFx0J01BVENIJyxcblx0XHRcdFx0YCR7dGhpcy5jb25maWcucmVkaXMucHJlZml4fToke1JFRElTX0RFTFRBX1BSRUZJWH06KmAsXG5cdFx0XHRcdCdDT1VOVCcsXG5cdFx0XHRcdCcxMDAwJyk7XG5cblx0XHRcdGN1cnNvciA9IHJlc3VsdFswXTtcblx0XHRcdGJ1ZmZlcmVkTm90ZUlkcy5wdXNoKC4uLnJlc3VsdFsxXS5tYXAoeCA9PiB4LnJlcGxhY2UoYCR7dGhpcy5jb25maWcucmVkaXMucHJlZml4fToke1JFRElTX0RFTFRBX1BSRUZJWH06YCwgJycpKSk7XG5cdFx0fSB3aGlsZSAoY3Vyc29yICE9PSAnMCcpO1xuXG5cdFx0Y29uc3QgYnVmZmVyZWRNYXAgPSBhd2FpdCB0aGlzLmdldE1hbnkoYnVmZmVyZWROb3RlSWRzKTtcblxuXHRcdC8vIGNsZWFyXG5cdFx0Y29uc3QgcGlwZWxpbmUgPSB0aGlzLnJlZGlzRm9yUmVhY3Rpb25zLnBpcGVsaW5lKCk7XG5cdFx0Zm9yIChjb25zdCBub3RlSWQgb2YgYnVmZmVyZWROb3RlSWRzKSB7XG5cdFx0XHRwaXBlbGluZS5kZWwoYCR7UkVESVNfREVMVEFfUFJFRklYfToke25vdGVJZH1gKTtcblx0XHRcdHBpcGVsaW5lLmRlbChgJHtSRURJU19QQUlSX1BSRUZJWH06JHtub3RlSWR9YCk7XG5cdFx0fVxuXHRcdGF3YWl0IHBpcGVsaW5lLmV4ZWMoKTtcblxuXHRcdC8vIFRPRE86IFNRTOS4gOWAi+OBq+OBvuOBqOOCgeOBn+OBhFxuXHRcdGZvciAoY29uc3QgW25vdGVJZCwgYnVmZmVyZWRdIG9mIGJ1ZmZlcmVkTWFwKSB7XG5cdFx0XHRjb25zdCBzcWwgPSBPYmplY3QuZW50cmllcyhidWZmZXJlZC5kZWx0YXMpXG5cdFx0XHRcdC5tYXAoKFtyZWFjdGlvbiwgY291bnRdKSA9PlxuXHRcdFx0XHRcdGBqc29uYl9zZXQoXCJyZWFjdGlvbnNcIiwgJ3ske3JlYWN0aW9ufX0nLCAoQ09BTEVTQ0UoXCJyZWFjdGlvbnNcIi0+Picke3JlYWN0aW9ufScsICcwJyk6OmludCArICR7Y291bnR9KTo6dGV4dDo6anNvbmIpYClcblx0XHRcdFx0LmpvaW4oJyB8fCAnKTtcblxuXHRcdFx0dGhpcy5ub3Rlc1JlcG9zaXRvcnkuY3JlYXRlUXVlcnlCdWlsZGVyKCkudXBkYXRlKClcblx0XHRcdFx0LnNldCh7XG5cdFx0XHRcdFx0cmVhY3Rpb25zOiAoKSA9PiBzcWwsXG5cdFx0XHRcdFx0cmVhY3Rpb25BbmRVc2VyUGFpckNhY2hlOiBidWZmZXJlZC5wYWlycy5tYXAoeCA9PiB4LmpvaW4oJy8nKSksXG5cdFx0XHRcdH0pXG5cdFx0XHRcdC53aGVyZSgnaWQgPSA6aWQnLCB7IGlkOiBub3RlSWQgfSlcblx0XHRcdFx0LmV4ZWN1dGUoKTtcblx0XHR9XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIG1lcmdlUmVhY3Rpb25zKHNyYzogTWlOb3RlWydyZWFjdGlvbnMnXSwgZGVsdGE6IFJlY29yZDxzdHJpbmcsIG51bWJlcj4pOiBNaU5vdGVbJ3JlYWN0aW9ucyddIHtcblx0XHRjb25zdCByZWFjdGlvbnMgPSB7IC4uLnNyYyB9O1xuXHRcdGZvciAoY29uc3QgW25hbWUsIGNvdW50XSBvZiBPYmplY3QuZW50cmllcyhkZWx0YSkpIHtcblx0XHRcdGlmIChyZWFjdGlvbnNbbmFtZV0gIT0gbnVsbCkge1xuXHRcdFx0XHRyZWFjdGlvbnNbbmFtZV0gKz0gY291bnQ7XG5cdFx0XHR9IGVsc2Uge1xuXHRcdFx0XHRyZWFjdGlvbnNbbmFtZV0gPSBjb3VudDtcblx0XHRcdH1cblx0XHR9XG5cdFx0cmV0dXJuIHJlYWN0aW9ucztcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgZGlzcG9zZSgpOiB2b2lkIHtcblx0XHR0aGlzLnJlZGlzRm9yU3ViLm9mZignbWVzc2FnZScsIHRoaXMub25NZXNzYWdlKTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgb25BcHBsaWNhdGlvblNodXRkb3duKHNpZ25hbD86IHN0cmluZyB8IHVuZGVmaW5lZCk6IHZvaWQge1xuXHRcdHRoaXMuZGlzcG9zZSgpO1xuXHR9XG59XG4iXSwibmFtZXMiOlsiSW5qZWN0IiwiSW5qZWN0YWJsZSIsIlJlZGlzIiwiREkiLCJiaW5kVGhpcyIsIlBFUl9OT1RFX1JFQUNUSU9OX1VTRVJfUEFJUl9DQUNIRV9NQVgiLCJSRURJU19ERUxUQV9QUkVGSVgiLCJSRURJU19QQUlSX1BSRUZJWCIsIlJlYWN0aW9uc0J1ZmZlcmluZ1NlcnZpY2UiLCJjb25maWciLCJyZWRpc0ZvclN1YiIsInJlZGlzRm9yUmVhY3Rpb25zIiwibm90ZXNSZXBvc2l0b3J5Iiwib24iLCJvbk1lc3NhZ2UiLCJfIiwiZGF0YSIsIm9iaiIsIkpTT04iLCJwYXJzZSIsImNoYW5uZWwiLCJ0eXBlIiwiYm9keSIsIm1lc3NhZ2UiLCJiZWZvcmUiLCJlbmFibGVSZWFjdGlvbnNCdWZmZXJpbmciLCJhZnRlciIsImJha2UiLCJjcmVhdGUiLCJub3RlSWQiLCJ1c2VySWQiLCJyZWFjdGlvbiIsImN1cnJlbnRQYWlycyIsInBpcGVsaW5lIiwiaGluY3JieSIsImkiLCJsZW5ndGgiLCJ6YWRkIiwiRGF0ZSIsIm5vdyIsInpyZW1yYW5nZWJ5cmFuayIsImV4ZWMiLCJkZWxldGUiLCJ6cmVtIiwiZ2V0IiwiaGdldGFsbCIsInpyYW5nZSIsInJlc3VsdHMiLCJyZXN1bHREZWx0YXMiLCJyZXN1bHRQYWlycyIsImRlbHRhcyIsIm5hbWUiLCJjb3VudCIsIk9iamVjdCIsImVudHJpZXMiLCJwYXJzZUludCIsInBhaXJzIiwibWFwIiwieCIsInNwbGl0IiwiZ2V0TWFueSIsIm5vdGVJZHMiLCJNYXAiLCJvcHNGb3JFYWNoTm90ZXMiLCJzZXQiLCJidWZmZXJlZE5vdGVJZHMiLCJjdXJzb3IiLCJyZXN1bHQiLCJzY2FuIiwicmVkaXMiLCJwcmVmaXgiLCJwdXNoIiwicmVwbGFjZSIsImJ1ZmZlcmVkTWFwIiwiZGVsIiwiYnVmZmVyZWQiLCJzcWwiLCJqb2luIiwiY3JlYXRlUXVlcnlCdWlsZGVyIiwidXBkYXRlIiwicmVhY3Rpb25zIiwicmVhY3Rpb25BbmRVc2VyUGFpckNhY2hlIiwid2hlcmUiLCJpZCIsImV4ZWN1dGUiLCJtZXJnZVJlYWN0aW9ucyIsInNyYyIsImRlbHRhIiwiZGlzcG9zZSIsIm9mZiIsIm9uQXBwbGljYXRpb25TaHV0ZG93biIsInNpZ25hbCJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxNQUFNLEVBQUVDLFVBQVUsUUFBUSxpQkFBaUI7QUFDcEQsWUFBWUMsV0FBVyxVQUFVO0FBQ2pDLFNBQVNDLEVBQUUsUUFBUSxtQkFBa0I7QUFFckMsU0FBU0MsUUFBUSxRQUFRLG1CQUFrQjtBQUczQyxTQUFTQyxxQ0FBcUMsUUFBUSxjQUFhO0FBSW5FLE1BQU1DLHFCQUFxQjtBQUMzQixNQUFNQyxvQkFBb0I7QUFHMUIsT0FBTyxNQUFNQzs7Ozs7SUFDWixZQUNDLEFBQ1FDLE1BQWMsRUFFdEIsQUFDUUMsV0FBd0IsRUFFaEMsQUFDUUMsaUJBQThCLEVBRXRDLEFBQ1FDLGVBQWdDLENBQ3ZDO2FBVk9ILFNBQUFBO2FBR0FDLGNBQUFBO2FBR0FDLG9CQUFBQTthQUdBQyxrQkFBQUE7UUFFUixJQUFJLENBQUNGLFdBQVcsQ0FBQ0csRUFBRSxDQUFDLFdBQVcsSUFBSSxDQUFDQyxTQUFTO0lBQzlDO0lBRUEsTUFDY0EsVUFBVUMsQ0FBUyxFQUFFQyxJQUFZLEVBQUU7UUFDaEQsTUFBTUMsTUFBTUMsS0FBS0MsS0FBSyxDQUFDSDtRQUV2QixJQUFJQyxJQUFJRyxPQUFPLEtBQUssWUFBWTtZQUMvQixNQUFNLEVBQUVDLElBQUksRUFBRUMsSUFBSSxFQUFFLEdBQUdMLElBQUlNLE9BQU87WUFDbEMsT0FBUUY7Z0JBQ1AsS0FBSztvQkFBZTt3QkFDbkIsZ0NBQWdDO3dCQUNoQyxJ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