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
import { NoteEntityService } from "./entities/NoteEntityService.js";
import { FanoutTimelineService } from "./FanoutTimelineService.js";
import { UtilityService } from "./UtilityService.js";
import { isUserRelated } from "../misc/is-user-related.js";
import { isQuote, isRenote } from "../misc/is-renote.js";
import { CacheService } from "./CacheService.js";
import { isReply } from "../misc/is-reply.js";
import { isInstanceMuted } from "../misc/is-instance-muted.js";
import { ChannelMutingService } from "./ChannelMutingService.js";
import { isChannelRelated } from "../misc/is-channel-related.js";
export class FanoutTimelineEndpointService {
    notesRepository;
    meta;
    noteEntityService;
    cacheService;
    fanoutTimelineService;
    utilityService;
    channelMutingService;
    constructor(notesRepository, meta, noteEntityService, cacheService, fanoutTimelineService, utilityService, channelMutingService){
        this.notesRepository = notesRepository;
        this.meta = meta;
        this.noteEntityService = noteEntityService;
        this.cacheService = cacheService;
        this.fanoutTimelineService = fanoutTimelineService;
        this.utilityService = utilityService;
        this.channelMutingService = channelMutingService;
    }
    async timeline(ps) {
        return await this.noteEntityService.packMany(await this.getMiNotes(ps), ps.me);
    }
    async getMiNotes(ps) {
        // 呼び出し元と以下の処理をシンプルにするためにdbFallbackを置き換える
        if (!ps.useDbFallback) ps.dbFallback = ()=>Promise.resolve([]);
        const ascending = ps.sinceId && !ps.untilId;
        const idCompare = ascending ? (a, b)=>a < b ? -1 : 1 : (a, b)=>a > b ? -1 : 1;
        const redisResult = await this.fanoutTimelineService.getMulti(ps.redisTimelines, ps.untilId, ps.sinceId);
        // TODO: いい感じにgetMulti内でソート済だからuniqするときにredisResultが全てソート済なのを利用して再ソートを避けたい
        const redisResultIds = Array.from(new Set(redisResult.flat(1))).sort(idCompare);
        let noteIds = redisResultIds.slice(0, ps.limit);
        const oldestNoteId = ascending ? redisResultIds[0] : redisResultIds[redisResultIds.length - 1];
        const shouldFallbackToDb = noteIds.length === 0 || ps.sinceId != null && ps.sinceId < oldestNoteId;
        if (!shouldFallbackToDb) {
            let filter = ps.noteFilter ?? ((_note)=>true);
            if (ps.alwaysIncludeMyNotes && ps.me) {
                const me = ps.me;
                const parentFilter = filter;
                filter = (note)=>note.userId === me.id || parentFilter(note);
            }
            if (ps.excludeNoFiles) {
                const parentFilter = filter;
                filter = (note)=>note.fileIds.length !== 0 && parentFilter(note);
            }
            if (ps.excludeReplies) {
                const parentFilter = filter;
                filter = (note)=>!isReply(note, ps.me?.id) && parentFilter(note);
            }
            if (ps.excludePureRenotes) {
                const parentFilter = filter;
                filter = (note)=>(!isRenote(note) || isQuote(note)) && parentFilter(note);
            }
            if (ps.me) {
                const me = ps.me;
                const [userIdsWhoMeMuting, userIdsWhoMeMutingRenotes, userIdsWhoBlockingMe, userMutedInstances, userMutedChannels] = await Promise.all([
                    this.cacheService.userMutingsCache.fetch(ps.me.id),
                    this.cacheService.renoteMutingsCache.fetch(ps.me.id),
                    this.cacheService.userBlockedCache.fetch(ps.me.id),
                    this.cacheService.userProfileCache.fetch(me.id).then((p)=>new Set(p.mutedInstances)),
                    this.channelMutingService.mutingChannelsCache.fetch(me.id)
                ]);
                const parentFilter = filter;
                filter = (note)=>{
                    if (isUserRelated(note, userIdsWhoBlockingMe, ps.ignoreAuthorFromBlock)) return false;
                    if (isUserRelated(note, userIdsWhoMeMuting, ps.ignoreAuthorFromMute)) return false;
                    if (isUserRelated(note.renote, userIdsWhoBlockingMe, ps.ignoreAuthorFromBlock)) return false;
                    if (isUserRelated(note.renote, userIdsWhoMeMuting, ps.ignoreAuthorFromMute)) return false;
                    if (!ps.ignoreAuthorFromMute && isRenote(note) && !isQuote(note) && userIdsWhoMeMutingRenotes.has(note.userId)) return false;
                    if (isInstanceMuted(note, userMutedInstances)) return false;
                    if (isChannelRelated(note, userMutedChannels, ps.ignoreAuthorChannelFromMute)) return false;
                    return parentFilter(note);
                };
            }
            {
                const parentFilter = filter;
                filter = (note)=>{
                    if (!ps.ignoreAuthorFromInstanceBlock) {
                        if (this.utilityService.isBlockedHost(this.meta.blockedHosts, note.userHost)) return false;
                    }
                    if (note.userId !== note.renoteUserId && this.utilityService.isBlockedHost(this.meta.blockedHosts, note.renoteUserHost)) return false;
                    if (note.userId !== note.replyUserId && this.utilityService.isBlockedHost(this.meta.blockedHosts, note.replyUserHost)) return false;
                    return parentFilter(note);
                };
            }
            {
                const parentFilter = filter;
                filter = (note)=>{
                    if (!ps.ignoreAuthorFromUserSuspension) {
                        if (note.user.isSuspended) return false;
                    }
                    if (note.userId !== note.renoteUserId && note.renote?.user?.isSuspended) return false;
                    if (note.userId !== note.replyUserId && note.reply?.user?.isSuspended) return false;
                    return parentFilter(note);
                };
            }
            const redisTimeline = [];
            let readFromRedis = 0;
            let lastSuccessfulRate = 1; // rateをキャッシュする？
            while(redisResultIds.length - readFromRedis !== 0){
                const remainingToRead = ps.limit - redisTimeline.length;
                // DBからの取り直しを減らす初回と同じ割合以上で成功すると仮定するが、クエリの長さを考えて三倍まで
                const countToGet = Math.ceil(remainingToRead * Math.min(1.1 / lastSuccessfulRate, 3));
                noteIds = redisResultIds.slice(readFromRedis, readFromRedis + countToGet);
                readFromRedis += noteIds.length;
                const gotFromDb = await this.getAndFilterFromDb(noteIds, filter, idCompare);
                redisTimeline.push(...gotFromDb);
                lastSuccessfulRate = gotFromDb.length / noteIds.length;
                if (ps.allowPartial ? redisTimeline.length !== 0 : redisTimeline.length >= ps.limit) {
                    // 十分Redisからとれた
                    return redisTimeline.slice(0, ps.limit);
                }
            }
            // まだ足りない分はDBにフォールバック
            const remainingToRead = ps.limit - redisTimeline.length;
            let dbUntil;
            let dbSince;
            if (ascending) {
                dbUntil = ps.untilId;
                dbSince = noteIds[noteIds.length - 1];
            } else {
                dbUntil = noteIds[noteIds.length - 1];
                dbSince = ps.sinceId;
            }
            const gotFromDb = await ps.dbFallback(dbUntil, dbSince, remainingToRead);
            return [
                ...redisTimeline,
                ...gotFromDb
            ];
        }
        return await ps.dbFallback(ps.untilId, ps.sinceId, ps.limit);
    }
    async getAndFilterFromDb(noteIds, noteFilter, idCompare) {
        const query = this.notesRepository.createQueryBuilder('note').where('note.id IN (:...noteIds)', {
            noteIds: noteIds
        }).innerJoinAndSelect('note.user', 'user').leftJoinAndSelect('note.reply', 'reply').leftJoinAndSelect('note.renote', 'renote').leftJoinAndSelect('reply.user', 'replyUser').leftJoinAndSelect('renote.user', 'renoteUser').leftJoinAndSelect('note.channel', 'channel');
        const notes = (await query.getMany()).filter(noteFilter);
        notes.sort((a, b)=>idCompare(a.id, b.id));
        return notes;
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof TimelineOptions === "undefined" ? Object : TimelineOptions
    ]),
    _ts_metadata("design:returntype", Promise)
], FanoutTimelineEndpointService.prototype, "timeline", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof TimelineOptions === "undefined" ? Object : TimelineOptions
    ]),
    _ts_metadata("design:returntype", Promise)
], FanoutTimelineEndpointService.prototype, "getMiNotes", null);
FanoutTimelineEndpointService = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.notesRepository)),
    _ts_param(1, Inject(DI.meta)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof NotesRepository === "undefined" ? Object : NotesRepository,
        typeof MiMeta === "undefined" ? Object : MiMeta,
        typeof NoteEntityService === "undefined" ? Object : NoteEntityService,
        typeof CacheService === "undefined" ? Object : CacheService,
        typeof FanoutTimelineService === "undefined" ? Object : FanoutTimelineService,
        typeof UtilityService === "undefined" ? Object : UtilityService,
        typeof ChannelMutingService === "undefined" ? Object : ChannelMutingService
    ])
], FanoutTimelineEndpointService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9jb3JlL0Zhbm91dFRpbWVsaW5lRW5kcG9pbnRTZXJ2aWNlLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBJbmplY3QsIEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgeyBESSB9IGZyb20gJ0AvZGktc3ltYm9scy5qcyc7XG5pbXBvcnQgeyBiaW5kVGhpcyB9IGZyb20gJ0AvZGVjb3JhdG9ycy5qcyc7XG5pbXBvcnQgdHlwZSB7IE1pVXNlciB9IGZyb20gJ0AvbW9kZWxzL1VzZXIuanMnO1xuaW1wb3J0IHR5cGUgeyBNaU5vdGUgfSBmcm9tICdAL21vZGVscy9Ob3RlLmpzJztcbmltcG9ydCB0eXBlIHsgTWlNZXRhIH0gZnJvbSAnQC9tb2RlbHMvTWV0YS5qcyc7XG5pbXBvcnQgeyBQYWNrZWQgfSBmcm9tICdAL21pc2MvanNvbi1zY2hlbWEuanMnO1xuaW1wb3J0IHR5cGUgeyBOb3Rlc1JlcG9zaXRvcnkgfSBmcm9tICdAL21vZGVscy9fLmpzJztcbmltcG9ydCB7IE5vdGVFbnRpdHlTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL2VudGl0aWVzL05vdGVFbnRpdHlTZXJ2aWNlLmpzJztcbmltcG9ydCB7IEZhbm91dFRpbWVsaW5lTmFtZSwgRmFub3V0VGltZWxpbmVTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL0Zhbm91dFRpbWVsaW5lU2VydmljZS5qcyc7XG5pbXBvcnQgeyBVdGlsaXR5U2VydmljZSB9IGZyb20gJ0AvY29yZS9VdGlsaXR5U2VydmljZS5qcyc7XG5pbXBvcnQgeyBpc1VzZXJSZWxhdGVkIH0gZnJvbSAnQC9taXNjL2lzLXVzZXItcmVsYXRlZC5qcyc7XG5pbXBvcnQgeyBpc1F1b3RlLCBpc1Jlbm90ZSB9IGZyb20gJ0AvbWlzYy9pcy1yZW5vdGUuanMnO1xuaW1wb3J0IHsgQ2FjaGVTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL0NhY2hlU2VydmljZS5qcyc7XG5pbXBvcnQgeyBpc1JlcGx5IH0gZnJvbSAnQC9taXNjL2lzLXJlcGx5LmpzJztcbmltcG9ydCB7IGlzSW5zdGFuY2VNdXRlZCB9IGZyb20gJ0AvbWlzYy9pcy1pbnN0YW5jZS1tdXRlZC5qcyc7XG5pbXBvcnQgeyBDaGFubmVsTXV0aW5nU2VydmljZSB9IGZyb20gJ0AvY29yZS9DaGFubmVsTXV0aW5nU2VydmljZS5qcyc7XG5pbXBvcnQgeyBpc0NoYW5uZWxSZWxhdGVkIH0gZnJvbSAnQC9taXNjL2lzLWNoYW5uZWwtcmVsYXRlZC5qcyc7XG5cbnR5cGUgTm90ZUZpbHRlciA9IChub3RlOiBNaU5vdGUpID0+IGJvb2xlYW47XG5cbnR5cGUgVGltZWxpbmVPcHRpb25zID0ge1xuXHR1bnRpbElkOiBzdHJpbmcgfCBudWxsLFxuXHRzaW5jZUlkOiBzdHJpbmcgfCBudWxsLFxuXHRsaW1pdDogbnVtYmVyLFxuXHRhbGxvd1BhcnRpYWw6IGJvb2xlYW4sXG5cdG1lPzogeyBpZDogTWlVc2VyWydpZCddIH0gfCB1bmRlZmluZWQgfCBudWxsLFxuXHR1c2VEYkZhbGxiYWNrOiBib29sZWFuLFxuXHRyZWRpc1RpbWVsaW5lczogRmFub3V0VGltZWxpbmVOYW1lW10sXG5cdG5vdGVGaWx0ZXI/OiBOb3RlRmlsdGVyLFxuXHRhbHdheXNJbmNsdWRlTXlOb3Rlcz86IGJvb2xlYW47XG5cdGlnbm9yZUF1dGhvckZyb21CbG9jaz86IGJvb2xlYW47XG5cdGlnbm9yZUF1dGhvckZyb21NdXRlPzogYm9vbGVhbjtcblx0aWdub3JlQXV0aG9yRnJvbUluc3RhbmNlQmxvY2s/OiBib29sZWFuO1xuXHRpZ25vcmVBdXRob3JDaGFubmVsRnJvbU11dGU/OiBib29sZWFuO1xuXHRleGNsdWRlTm9GaWxlcz86IGJvb2xlYW47XG5cdGV4Y2x1ZGVSZXBsaWVzPzogYm9vbGVhbjtcblx0ZXhjbHVkZVB1cmVSZW5vdGVzOiBib29sZWFuO1xuXHRpZ25vcmVBdXRob3JGcm9tVXNlclN1c3BlbnNpb24/OiBib29sZWFuO1xuXHRkYkZhbGxiYWNrOiAodW50aWxJZDogc3RyaW5nIHwgbnVsbCwgc2luY2VJZDogc3RyaW5nIHwgbnVsbCwgbGltaXQ6IG51bWJlcikgPT4gUHJvbWlzZTxNaU5vdGVbXT4sXG59O1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgY2xhc3MgRmFub3V0VGltZWxpbmVFbmRwb2ludFNlcnZpY2Uge1xuXHRjb25zdHJ1Y3Rvcihcblx0XHRASW5qZWN0KERJLm5vdGVzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIG5vdGVzUmVwb3NpdG9yeTogTm90ZXNSZXBvc2l0b3J5LFxuXG5cdFx0QEluamVjdChESS5tZXRhKVxuXHRcdHByaXZhdGUgbWV0YTogTWlNZXRhLFxuXG5cdFx0cHJpdmF0ZSBub3RlRW50aXR5U2VydmljZTogTm90ZUVudGl0eVNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBjYWNoZVNlcnZpY2U6IENhY2hlU2VydmljZSxcblx0XHRwcml2YXRlIGZhbm91dFRpbWVsaW5lU2VydmljZTogRmFub3V0VGltZWxpbmVTZXJ2aWNlLFxuXHRcdHByaXZhdGUgdXRpbGl0eVNlcnZpY2U6IFV0aWxpdHlTZXJ2aWNlLFxuXHRcdHByaXZhdGUgY2hhbm5lbE11dGluZ1NlcnZpY2U6IENoYW5uZWxNdXRpbmdTZXJ2aWNlLFxuXHQpIHtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRhc3luYyB0aW1lbGluZShwczogVGltZWxpbmVPcHRpb25zKTogUHJvbWlzZTxQYWNrZWQ8J05vdGUnPltdPiB7XG5cdFx0cmV0dXJuIGF3YWl0IHRoaXMubm90ZUVudGl0eVNlcnZpY2UucGFja01hbnkoYXdhaXQgdGhpcy5nZXRNaU5vdGVzKHBzKSwgcHMubWUpO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdGFzeW5jIGdldE1pTm90ZXMocHM6IFRpbWVsaW5lT3B0aW9ucyk6IFByb21pc2U8TWlOb3RlW10+IHtcblx0XHQvLyDlkbzjgbPlh7rjgZflhYPjgajku6XkuIvjga7lh6bnkIbjgpLjgrfjg7Pjg5fjg6vjgavjgZnjgovjgZ/jgoHjgatkYkZhbGxiYWNr44KS572u44GN5o+b44GI44KLXG5cdFx0aWYgKCFwcy51c2VEYkZhbGxiYWNrKSBwcy5kYkZhbGxiYWNrID0gKCkgPT4gUHJvbWlzZS5yZXNvbHZlKFtdKTtcblxuXHRcdGNvbnN0IGFzY2VuZGluZyA9IHBzLnNpbmNlSWQgJiYgIXBzLnVudGlsSWQ7XG5cdFx0Y29uc3QgaWRDb21wYXJlOiAoYTogc3RyaW5nLCBiOiBzdHJpbmcpID0+IG51bWJlciA9IGFzY2VuZGluZyA/IChhLCBiKSA9PiBhIDwgYiA/IC0xIDogMSA6IChhLCBiKSA9PiBhID4gYiA/IC0xIDogMTtcblxuXHRcdGNvbnN0IHJlZGlzUmVzdWx0ID0gYXdhaXQgdGhpcy5mYW5vdXRUaW1lbGluZVNlcnZpY2UuZ2V0TXVsdGkocHMucmVkaXNUaW1lbGluZXMsIHBzLnVudGlsSWQsIHBzLnNpbmNlSWQpO1xuXG5cdFx0Ly8gVE9ETzog44GE44GE5oSf44GY44GrZ2V0TXVsdGnlhoXjgafjgr3jg7zjg4jmuIjjgaDjgYvjgol1bmlx44GZ44KL44Go44GN44GrcmVkaXNSZXN1bHTjgYzlhajjgabjgr3jg7zjg4jmuIjjgarjga7jgpLliKnnlKjjgZfjgablho3jgr3jg7zjg4jjgpLpgb/jgZHjgZ/jgYRcblx0XHRjb25zdCByZWRpc1Jlc3VsdElkcyA9IEFycmF5LmZyb20obmV3IFNldChyZWRpc1Jlc3VsdC5mbGF0KDEpKSkuc29ydChpZENvbXBhcmUpO1xuXG5cdFx0bGV0IG5vdGVJZHMgPSByZWRpc1Jlc3VsdElkcy5zbGljZSgwLCBwcy5saW1pdCk7XG5cdFx0Y29uc3Qgb2xkZXN0Tm90ZUlkID0gYXNjZW5kaW5nID8gcmVkaXNSZXN1bHRJZHNbMF0gOiByZWRpc1Jlc3VsdElkc1tyZWRpc1Jlc3VsdElkcy5sZW5ndGggLSAxXTtcblx0XHRjb25zdCBzaG91bGRGYWxsYmFja1RvRGIgPSBub3RlSWRzLmxlbmd0aCA9PT0gMCB8fCBwcy5zaW5jZUlkICE9IG51bGwgJiYgcHMuc2luY2VJZCA8IG9sZGVzdE5vdGVJZDtcblxuXHRcdGlmICghc2hvdWxkRmFsbGJhY2tUb0RiKSB7XG5cdFx0XHRsZXQgZmlsdGVyID0gcHMubm90ZUZpbHRlciA/PyAoX25vdGUgPT4gdHJ1ZSkgYXMgTm90ZUZpbHRlcjtcblxuXHRcdFx0aWYgKHBzLmFsd2F5c0luY2x1ZGVNeU5vdGVzICYmIHBzLm1lKSB7XG5cdFx0XHRcdGNvbnN0IG1lID0gcHMubWU7XG5cdFx0XHRcdGNvbnN0IHBhcmVudEZpbHRlciA9IGZpbHRlcjtcblx0XHRcdFx0ZmlsdGVyID0gKG5vdGUpID0+IG5vdGUudXNlcklkID09PSBtZS5pZCB8fCBwYXJlbnRGaWx0ZXIobm90ZSk7XG5cdFx0XHR9XG5cblx0XHRcdGlmIChwcy5leGNsdWRlTm9GaWxlcykge1xuXHRcdFx0XHRjb25zdCBwYXJlbnRGaWx0ZXIgPSBmaWx0ZXI7XG5cdFx0XHRcdGZpbHRlciA9IChub3RlKSA9PiBub3RlLmZpbGVJZHMubGVuZ3RoICE9PSAwICYmIHBhcmVudEZpbHRlcihub3RlKTtcblx0XHRcdH1cblxuXHRcdFx0aWYgKHBzLmV4Y2x1ZGVSZXBsaWVzKSB7XG5cdFx0XHRcdGNvbnN0IHBhcmVudEZpbHRlciA9IGZpbHRlcjtcblx0XHRcdFx0ZmlsdGVyID0gKG5vdGUpID0+ICFpc1JlcGx5KG5vdGUsIHBzLm1lPy5pZCkgJiYgcGFyZW50RmlsdGVyKG5vdGUpO1xuXHRcdFx0fVxuXG5cdFx0XHRpZiAocHMuZXhjbHVkZVB1cmVSZW5vdGVzKSB7XG5cdFx0XHRcdGNvbnN0IHBhcmVudEZpbHRlciA9IGZpbHRlcjtcblx0XHRcdFx0ZmlsdGVyID0gKG5vdGUpID0+ICghaXNSZW5vdGUobm90ZSkgfHwgaXNRdW90ZShub3RlKSkgJiYgcGFyZW50RmlsdGVyKG5vdGUpO1xuXHRcdFx0fVxuXG5cdFx0XHRpZiAocHMubWUpIHtcblx0XHRcdFx0Y29uc3QgbWUgPSBwcy5tZTtcblx0XHRcdFx0Y29uc3QgW1xuXHRcdFx0XHRcdHVzZXJJZHNXaG9NZU11dGluZyxcblx0XHRcdFx0XHR1c2VySWRzV2hvTWVNdXRpbmdSZW5vdGVzLFxuXHRcdFx0XHRcdHVzZXJJZHNXaG9CbG9ja2luZ01lLFxuXHRcdFx0XHRcdHVzZXJNdXRlZEluc3RhbmNlcyxcblx0XHRcdFx0XHR1c2VyTXV0ZWRDaGFubmVscyxcblx0XHRcdFx0XSA9IGF3YWl0IFByb21pc2UuYWxsKFtcblx0XHRcdFx0XHR0aGlzLmNhY2hlU2VydmljZS51c2VyTXV0aW5nc0NhY2hlLmZldGNoKHBzLm1lLmlkKSxcblx0XHRcdFx0XHR0aGlzLmNhY2hlU2VydmljZS5yZW5vdGVNdXRpbmdzQ2FjaGUuZmV0Y2gocHMubWUuaWQpLFxuXHRcdFx0XHRcdHRoaXMuY2FjaGVTZXJ2aWNlLnVzZXJCbG9ja2VkQ2FjaGUuZmV0Y2gocHMubWUuaWQpLFxuXHRcdFx0XHRcdHRoaXMuY2FjaGVTZXJ2aWNlLnVzZXJQcm9maWxlQ2FjaGUuZmV0Y2gobWUuaWQpLnRoZW4ocCA9PiBuZXcgU2V0KHAubXV0ZWRJbnN0YW5jZXMpKSxcblx0XHRcdFx0XHR0aGlzLmNoYW5uZWxNdXRpbmdTZXJ2aWNlLm11dGluZ0NoYW5uZWxzQ2FjaGUuZmV0Y2gobWUuaWQpLFxuXHRcdFx0XHRdKTtcblxuXHRcdFx0XHRjb25zdCBwYXJlbnRGaWx0ZXIgPSBmaWx0ZXI7XG5cdFx0XHRcdGZpbHRlciA9IChub3RlKSA9PiB7XG5cdFx0XHRcdFx0aWYgKGlzVXNlclJlbGF0ZWQobm90ZSwgdXNlcklkc1dob0Jsb2NraW5nTWUsIHBzLmlnbm9yZUF1dGhvckZyb21CbG9jaykpIHJldHVybiBmYWxzZTtcblx0XHRcdFx0XHRpZiAoaXNVc2VyUmVsYXRlZChub3RlLCB1c2VySWRzV2hvTWVNdXRpbmcsIHBzLmlnbm9yZUF1dGhvckZyb21NdXRlKSkgcmV0dXJuIGZhbHNlO1xuXHRcdFx0XHRcdGlmIChpc1VzZXJSZWxhdGVkKG5vdGUucmVub3RlLCB1c2VySWRzV2hvQmxvY2tpbmdNZSwgcHMuaWdub3JlQXV0aG9yRnJvbUJsb2NrKSkgcmV0dXJuIGZhbHNlO1xuXHRcdFx0XHRcdGlmIChpc1VzZXJSZWxhdGVkKG5vdGUucmVub3RlLCB1c2VySWRzV2hvTWVNdXRpbmcsIHBzLmlnbm9yZUF1dGhvckZyb21NdXRlKSkgcmV0dXJuIGZhbHNlO1xuXHRcdFx0XHRcdGlmICghcHMuaWdub3JlQXV0aG9yRnJvbU11dGUgJiYgaXNSZW5vdGUobm90ZSkgJiYgIWlzUXVvdGUobm90ZSkgJiYgdXNlcklkc1dob01lTXV0aW5nUmVub3Rlcy5oYXMobm90ZS51c2VySWQpKSByZXR1cm4gZmFsc2U7XG5cdFx0XHRcdFx0aWYgKGlzSW5zdGFuY2VNdXRlZChub3RlLCB1c2VyTXV0ZWRJbnN0YW5jZXMpKSByZXR1cm4gZmFsc2U7XG5cdFx0XHRcdFx0aWYgKGlzQ2hhbm5lbFJlbGF0ZWQobm90ZSwgdXNlck11dGVkQ2hhbm5lbHMsIHBzLmlnbm9yZUF1dGhvckNoYW5uZWxGcm9tTXV0ZSkpIHJldHVybiBmYWxzZTtcblxuXHRcdFx0XHRcdHJldHVybiBwYXJlbnRGaWx0ZXIobm90ZSk7XG5cdFx0XHRcdH07XG5cdFx0XHR9XG5cblx0XHRcdHtcblx0XHRcdFx0Y29uc3QgcGFyZW50RmlsdGVyID0gZmlsdGVyO1xuXHRcdFx0XHRmaWx0ZXIgPSAobm90ZSkgPT4ge1xuXHRcdFx0XHRcdGlmICghcHMuaWdub3JlQXV0aG9yRnJvbUluc3RhbmNlQmxvY2spIHtcblx0XHRcdFx0XHRcdGlmICh0aGlzLnV0aWxpdHlTZXJ2aWNlLmlzQmxvY2tlZEhvc3QodGhpcy5tZXRhLmJsb2NrZWRIb3N0cywgbm90ZS51c2VySG9zdCkpIHJldHVybiBmYWxzZTtcblx0XHRcdFx0XHR9XG5cdFx0XHRcdFx0aWYgKG5vdGUudXNlcklkICE9PSBub3RlLnJlbm90ZVVzZXJJZCAmJiB0aGlzLnV0aWxpdHlTZXJ2aWNlLmlzQmxvY2tlZEhvc3QodGhpcy5tZXRhLmJsb2NrZWRIb3N0cywgbm90ZS5yZW5vdGVVc2VySG9zdCkpIHJldHVybiBmYWxzZTtcblx0XHRcdFx0XHRpZiAobm90ZS51c2VySWQgIT09IG5vdGUucmVwbHlVc2VySWQgJiYgdGhpcy51dGlsaXR5U2VydmljZS5pc0Jsb2NrZWRIb3N0KHRoaXMubWV0YS5ibG9ja2VkSG9zdHMsIG5vdGUucmVwbHlVc2VySG9zdCkpIHJldHVybiBmYWxzZTtcblxuXHRcdFx0XHRcdHJldHVybiBwYXJlbnRGaWx0ZXIobm90ZSk7XG5cdFx0XHRcdH07XG5cdFx0XHR9XG5cblx0XHRcdHtcblx0XHRcdFx0Y29uc3QgcGFyZW50RmlsdGVyID0gZmlsdGVyO1xuXHRcdFx0XHRmaWx0ZXIgPSAobm90ZSkgPT4ge1xuXHRcdFx0XHRcdGlmICghcHMuaWdub3JlQXV0aG9yRnJvbVVzZXJTdXNwZW5zaW9uKSB7XG5cdFx0XHRcdFx0XHRpZiAobm90ZS51c2VyIS5pc1N1c3BlbmRlZCkgcmV0dXJuIGZhbHNlO1xuXHRcdFx0XHRcdH1cblx0XHRcdFx0XHRpZiAobm90ZS51c2VySWQgIT09IG5vdGUucmVub3RlVXNlcklkICYmIG5vdGUucmVub3RlPy51c2VyPy5pc1N1c3BlbmRlZCkgcmV0dXJuIGZhbHNlO1xuXHRcdFx0XHRcdGlmIChub3RlLnVzZXJJZCAhPT0gbm90ZS5yZXBseVVzZXJJZCAmJiBub3RlLnJlcGx5Py51c2VyPy5pc1N1c3BlbmRlZCkgcmV0dXJuIGZhbHNlO1xuXG5cdFx0XHRcdFx0cmV0dXJuIHBhcmVudEZpbHRlcihub3RlKTtcblx0XHRcdFx0fTtcblx0XHRcdH1cblxuXHRcdFx0Y29uc3QgcmVkaXNUaW1lbGluZTogTWlOb3RlW10gPSBbXTtcblx0XHRcdGxldCByZWFkRnJvbVJlZGlzID0gMDtcblx0XHRcdGxldCBsYXN0U3VjY2Vzc2Z1bFJhdGUgPSAxOyAvLyByYXRl44KS44Kt44Oj44OD44K344Ol44GZ44KL77yfXG5cblx0XHRcdHdoaWxlICgocmVkaXNSZXN1bHRJZHMubGVuZ3RoIC0gcmVhZEZyb21SZWRpcykgIT09IDApIHtcblx0XHRcdFx0Y29uc3QgcmVtYWluaW5nVG9SZWFkID0gcHMubGltaXQgLSByZWRpc1RpbWVsaW5lLmxlbmd0aDtcblxuXHRcdFx0XHQvLyBEQuOBi+OCieOBruWPluOCiuebtOOBl+OCkua4m+OCieOBmeWIneWbnuOBqOWQjOOBmOWJsuWQiOS7peS4iuOBp+aIkOWKn+OBmeOCi+OBqOS7ruWumuOBmeOCi+OBjOOAgeOCr+OCqOODquOBrumVt+OBleOCkuiAg+OBiOOBpuS4ieWAjeOBvuOBp1xuXHRcdFx0XHRjb25zdCBjb3VudFRvR2V0ID0gTWF0aC5jZWlsKHJlbWFpbmluZ1RvUmVhZCAqIE1hdGgubWluKDEuMSAvIGxhc3RTdWNjZXNzZnVsUmF0ZSwgMykpO1xuXHRcdFx0XHRub3RlSWRzID0gcmVkaXNSZXN1bHRJZHMuc2xpY2UocmVhZEZyb21SZWRpcywgcmVhZEZyb21SZWRpcyArIGNvdW50VG9HZXQpO1xuXG5cdFx0XHRcdHJlYWRGcm9tUmVkaXMgKz0gbm90ZUlkcy5sZW5ndGg7XG5cblx0XHRcdFx0Y29uc3QgZ290RnJvbURiID0gYXdhaXQgdGhpcy5nZXRBbmRGaWx0ZXJGcm9tRGIobm90ZUlkcywgZmlsdGVyLCBpZENvbXBhcmUpO1xuXHRcdFx0XHRyZWRpc1RpbWVsaW5lLnB1c2goLi4uZ290RnJvbURiKTtcblx0XHRcdFx0bGFzdFN1Y2Nlc3NmdWxSYXRlID0gZ290RnJvbURiLmxlbmd0aCAvIG5vdGVJZHMubGVuZ3RoO1xuXG5cdFx0XHRcdGlmIChwcy5hbGxvd1BhcnRpYWwgPyByZWRpc1RpbWVsaW5lLmxlbmd0aCAhPT0gMCA6IHJlZGlzVGltZWxpbmUubGVuZ3RoID49IHBzLmxpbWl0KSB7XG5cdFx0XHRcdFx0Ly8g5Y2B5YiGUmVkaXPjgYvjgonjgajjgozjgZ9cblx0XHRcdFx0XHRyZXR1cm4gcmVkaXNUaW1lbGluZS5zbGljZSgwLCBwcy5saW1pdCk7XG5cdFx0XHRcdH1cblx0XHRcdH1cblxuXHRcdFx0Ly8g44G+44Gg6Laz44KK44Gq44GE5YiG44GvRELjgavjg5Xjgqnjg7zjg6vjg5Djg4Pjgq9cblx0XHRcdGNvbnN0IHJlbWFpbmluZ1RvUmVhZCA9IHBzLmxpbWl0IC0gcmVkaXNUaW1lbGluZS5sZW5ndGg7XG5cdFx0XHRsZXQgZGJVbnRpbDogc3RyaW5nIHwgbnVsbDtcblx0XHRcdGxldCBkYlNpbmNlOiBzdHJpbmcgfCBudWxsO1xuXHRcdFx0aWYgKGFzY2VuZGluZykge1xuXHRcdFx0XHRkYlVudGlsID0gcHMudW50aWxJZDtcblx0XHRcdFx0ZGJTaW5jZSA9IG5vdGVJZHNbbm90ZUlkcy5sZW5ndGggLSAxXTtcblx0XHRcdH0gZWxzZSB7XG5cdFx0XHRcdGRiVW50aWwgPSBub3RlSWRzW25vdGVJZHMubGVuZ3RoIC0gMV07XG5cdFx0XHRcdGRiU2luY2UgPSBwcy5zaW5jZUlkO1xuXHRcdFx0fVxuXHRcdFx0Y29uc3QgZ290RnJvbURiID0gYXdhaXQgcHMuZGJGYWxsYmFjayhkYlVudGlsLCBkYlNpbmNlLCByZW1haW5pbmdUb1JlYWQpO1xuXHRcdFx0cmV0dXJuIFsuLi5yZWRpc1RpbWVsaW5lLCAuLi5nb3RGcm9tRGJdO1xuXHRcdH1cblxuXHRcdHJldHVybiBhd2FpdCBwcy5kYkZhbGxiYWNrKHBzLnVudGlsSWQsIHBzLnNpbmNlSWQsIHBzLmxpbWl0KTtcblx0fVxuXG5cdHByaXZhdGUgYXN5bmMgZ2V0QW5kRmlsdGVyRnJvbURiKG5vdGVJZHM6IHN0cmluZ1tdLCBub3RlRmlsdGVyOiBOb3RlRmlsdGVyLCBpZENvbXBhcmU6IChhOiBzdHJpbmcsIGI6IHN0cmluZykgPT4gbnVtYmVyKTogUHJvbWlzZTxNaU5vdGVbXT4ge1xuXHRcdGNvbnN0IHF1ZXJ5ID0gdGhpcy5ub3Rlc1JlcG9zaXRvcnkuY3JlYXRlUXVlcnlCdWlsZGVyKCdub3RlJylcblx0XHRcdC53aGVyZSgnbm90ZS5pZCBJTiAoOi4uLm5vdGVJZHMpJywgeyBub3RlSWRzOiBub3RlSWRzIH0pXG5cdFx0XHQuaW5uZXJKb2luQW5kU2VsZWN0KCdub3RlLnVzZXInLCAndXNlcicpXG5cdFx0XHQubGVmdEpvaW5BbmRTZWxlY3QoJ25vdGUucmVwbHknLCAncmVwbHknKVxuXHRcdFx0LmxlZnRKb2luQW5kU2VsZWN0KCdub3RlLnJlbm90ZScsICdyZW5vdGUnKVxuXHRcdFx0LmxlZnRKb2luQW5kU2VsZWN0KCdyZXBseS51c2VyJywgJ3JlcGx5VXNlcicpXG5cdFx0XHQubGVmdEpvaW5BbmRTZWxlY3QoJ3Jlbm90ZS51c2VyJywgJ3Jlbm90ZVVzZXInKVxuXHRcdFx0LmxlZnRKb2luQW5kU2VsZWN0KCdub3RlLmNoYW5uZWwnLCAnY2hhbm5lbCcpO1xuXG5cdFx0Y29uc3Qgbm90ZXMgPSAoYXdhaXQgcXVlcnkuZ2V0TWFueSgpKS5maWx0ZXIobm90ZUZpbHRlcik7XG5cblx0XHRub3Rlcy5zb3J0KChhLCBiKSA9PiBpZENvbXBhcmUoYS5pZCwgYi5pZCkpO1xuXG5cdFx0cmV0dXJuIG5vdGVzO1xuXHR9XG59XG4iXSwibmFtZXMiOlsiSW5qZWN0IiwiSW5qZWN0YWJsZSIsIkRJIiwiYmluZFRoaXMiLCJOb3RlRW50aXR5U2VydmljZSIsIkZhbm91dFRpbWVsaW5lU2VydmljZSIsIlV0aWxpdHlTZXJ2aWNlIiwiaXNVc2VyUmVsYXRlZCIsImlzUXVvdGUiLCJpc1Jlbm90ZSIsIkNhY2hlU2VydmljZSIsImlzUmVwbHkiLCJpc0luc3RhbmNlTXV0ZWQiLCJDaGFubmVsTXV0aW5nU2VydmljZSIsImlzQ2hhbm5lbFJlbGF0ZWQiLCJGYW5vdXRUaW1lbGluZUVuZHBvaW50U2VydmljZSIsIm5vdGVzUmVwb3NpdG9yeSIsIm1ldGEiLCJub3RlRW50aXR5U2VydmljZSIsImNhY2hlU2VydmljZSIsImZhbm91dFRpbWVsaW5lU2VydmljZSIsInV0aWxpdHlTZXJ2aWNlIiwiY2hhbm5lbE11dGluZ1NlcnZpY2UiLCJ0aW1lbGluZSIsInBzIiwicGFja01hbnkiLCJnZXRNaU5vdGVzIiwibWUiLCJ1c2VEYkZhbGxiYWNrIiwiZGJGYWxsYmFjayIsIlByb21pc2UiLCJyZXNvbHZlIiwiYXNjZW5kaW5nIiwic2luY2VJZCIsInVudGlsSWQiLCJpZENvbXBhcmUiLCJhIiwiYiIsInJlZGlzUmVzdWx0IiwiZ2V0TXVsdGkiLCJyZWRpc1RpbWVsaW5lcyIsInJlZGlzUmVzdWx0SWRzIiwiQXJyYXkiLCJmcm9tIiwiU2V0IiwiZmxhdCIsInNvcnQiLCJub3RlSWRzIiwic2xpY2UiLCJsaW1pdCIsIm9sZGVzdE5vdGVJZCIsImxlbmd0aCIsInNob3VsZEZhbGxiYWNrVG9EYiIsImZpbHRlciIsIm5vdGVGaWx0ZXIiLCJfbm90ZSIsImFsd2F5c0luY2x1ZGVNeU5vdGVzIiwicGFyZW50RmlsdGVyIiwibm90ZSIsInVzZXJJZCIsImlkIiwiZXhjbHVkZU5vRmlsZXMiLCJmaWxlSWRzIiwiZXhjbHVkZVJlcGxpZXMiLCJleGNsdWRlUHVyZVJlbm90ZXMiLCJ1c2VySWRzV2hvTWVNdXRpbmciLCJ1c2VySWRzV2hvTWVNdXRpbmdSZW5vdGVzIiwidXNlcklkc1dob0Jsb2NraW5nTWUiLCJ1c2VyTXV0ZWRJbnN0YW5jZXMiLCJ1c2VyTXV0ZWRDaGFubmVscyIsImFsbCIsInVzZXJNdXRpbmdzQ2FjaGUiLCJmZXRjaCIsInJlbm90ZU11dGluZ3NDYWNoZSIsInVzZXJCbG9ja2VkQ2FjaGUiLCJ1c2VyUHJvZmlsZUNhY2hlIiwidGhlbiIsInAiLCJtdXRlZEluc3RhbmNlcyIsIm11dGluZ0NoYW5uZWxzQ2FjaGUiLCJpZ25vcmVBdXRob3JGcm9tQmxvY2siLCJpZ25vcmVBdXRob3JGcm9tTXV0ZSIsInJlbm90ZSIsImhhcyIsImlnbm9yZUF1dGhvckNoYW5uZWxGcm9tTXV0ZSIsImlnbm9yZUF1dGhvckZyb21JbnN0YW5jZUJsb2NrIiwiaXNCbG9ja2VkSG9zdCIsImJsb2NrZWRIb3N0cyIsInVzZXJIb3N0IiwicmVub3RlVXNlcklkIiwicmVub3RlVXNlckhvc3QiLCJyZXBseVVzZXJJZCIsInJlcGx5VXNlckhvc3QiLCJpZ25vcmVBdXRob3JGcm9tVXNlclN1c3BlbnNpb24iLCJ1c2VyIiwiaXNTdXNwZW5kZWQiLCJyZXBseSIsInJlZGlzVGltZWxpbmUiLCJyZWFkRnJvbVJlZGlzIiwibGFzdFN1Y2Nlc3NmdWxSYXRlIiwicmVtYWluaW5nVG9SZWFkIiwiY291bnRUb0dldCIsIk1hdGgiLCJjZWlsIiwibWluIiwiZ290RnJvbURiIiwiZ2V0QW5kRmlsdGVyRnJvbURiIiwicHVzaCIsImFsbG93UGFydGlhbCIsImRiVW50aWwiLCJkYlNpbmNlIiwicXVlcnkiLCJjcmVhdGVRdWVyeUJ1aWxkZXIiLCJ3aGVyZSIsImlubmVySm9pbkFuZFNlbGVjdCIsImxlZnRKb2luQW5kU2VsZWN0Iiwibm90ZXMiLCJnZXRNYW55Il0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLE1BQU0sRUFBRUMsVUFBVSxRQUFRLGlCQUFpQjtBQUNwRCxTQUFTQyxFQUFFLFFBQVEsbUJBQWtCO0FBQ3JDLFNBQVNDLFFBQVEsUUFBUSxtQkFBa0I7QUFNM0MsU0FBU0MsaUJBQWlCLFFBQVEsa0NBQXVDO0FBQ3pFLFNBQTZCQyxxQkFBcUIsUUFBUSw2QkFBa0M7QUFDNUYsU0FBU0MsY0FBYyxRQUFRLHNCQUEyQjtBQUMxRCxTQUFTQyxhQUFhLFFBQVEsNkJBQTRCO0FBQzFELFNBQVNDLE9BQU8sRUFBRUMsUUFBUSxRQUFRLHVCQUFzQjtBQUN4RCxTQUFTQyxZQUFZLFFBQVEsb0JBQXlCO0FBQ3RELFNBQVNDLE9BQU8sUUFBUSxzQkFBcUI7QUFDN0MsU0FBU0MsZUFBZSxRQUFRLCtCQUE4QjtBQUM5RCxTQUFTQyxvQkFBb0IsUUFBUSw0QkFBaUM7QUFDdEUsU0FBU0MsZ0JBQWdCLFFBQVEsZ0NBQStCO0FBMEJoRSxPQUFPLE1BQU1DOzs7Ozs7OztJQUNaLFlBQ0MsQUFDUUMsZUFBZ0MsRUFFeEMsQUFDUUMsSUFBWSxFQUVwQixBQUFRQyxpQkFBb0MsRUFDNUMsQUFBUUMsWUFBMEIsRUFDbEMsQUFBUUMscUJBQTRDLEVBQ3BELEFBQVFDLGNBQThCLEVBQ3RDLEFBQVFDLG9CQUEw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