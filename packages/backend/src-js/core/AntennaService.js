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
import { In } from "typeorm";
import { FanoutTimelineService } from "./FanoutTimelineService.js";
import { GlobalEventService } from "./GlobalEventService.js";
import { UtilityService } from "./UtilityService.js";
import { bindThis } from "../decorators.js";
import { DI } from "../di-symbols.js";
import * as Acct from "../misc/acct.js";
import { CacheService } from "./CacheService.js";
export class AntennaService {
    redisForTimelines;
    redisForSub;
    antennasRepository;
    userListMembershipsRepository;
    cacheService;
    utilityService;
    globalEventService;
    fanoutTimelineService;
    antennasFetched;
    antennas;
    constructor(redisForTimelines, redisForSub, antennasRepository, userListMembershipsRepository, cacheService, utilityService, globalEventService, fanoutTimelineService){
        this.redisForTimelines = redisForTimelines;
        this.redisForSub = redisForSub;
        this.antennasRepository = antennasRepository;
        this.userListMembershipsRepository = userListMembershipsRepository;
        this.cacheService = cacheService;
        this.utilityService = utilityService;
        this.globalEventService = globalEventService;
        this.fanoutTimelineService = fanoutTimelineService;
        this.antennasFetched = false;
        this.antennas = [];
        this.redisForSub.on('message', this.onRedisMessage);
    }
    async onRedisMessage(_, data) {
        const obj = JSON.parse(data);
        if (obj.channel === 'internal') {
            const { type, body } = obj.message;
            switch(type){
                case 'antennaCreated':
                    this.antennas.push({
                        ...body,
                        lastUsedAt: new Date(body.lastUsedAt),
                        user: null,
                        userList: null
                    });
                    break;
                case 'antennaUpdated':
                    {
                        const idx = this.antennas.findIndex((a)=>a.id === body.id);
                        if (idx >= 0) {
                            this.antennas[idx] = {
                                ...body,
                                lastUsedAt: new Date(body.lastUsedAt),
                                user: null,
                                userList: null
                            };
                        } else {
                            // サーバ起動時にactiveじゃなかった場合、リストに持っていないので追加する必要あり
                            this.antennas.push({
                                ...body,
                                lastUsedAt: new Date(body.lastUsedAt),
                                user: null,
                                userList: null
                            });
                        }
                    }
                    break;
                case 'antennaDeleted':
                    this.antennas = this.antennas.filter((a)=>a.id !== body.id);
                    break;
                default:
                    break;
            }
        }
    }
    async addNoteToAntennas(note, noteUser) {
        const antennas = await this.getAntennas();
        const antennasWithMatchResult = await Promise.all(antennas.map((antenna)=>this.checkHitAntenna(antenna, note, noteUser).then((hit)=>[
                    antenna,
                    hit
                ])));
        const matchedAntennas = antennasWithMatchResult.filter(([, hit])=>hit).map(([antenna])=>antenna);
        const redisPipeline = this.redisForTimelines.pipeline();
        for (const antenna of matchedAntennas){
            this.fanoutTimelineService.push(`antennaTimeline:${antenna.id}`, note.id, 200, redisPipeline);
            this.globalEventService.publishAntennaStream(antenna.id, 'note', note);
        }
        redisPipeline.exec();
    }
    // NOTE: フォローしているユーザーのノート、リストのユーザーのノート、グループのユーザーのノート指定はパフォーマンス上の理由で無効になっている
    async checkHitAntenna(antenna, note, noteUser) {
        if (antenna.excludeNotesInSensitiveChannel && note.channel?.isSensitive) return false;
        if (antenna.excludeBots && noteUser.isBot) return false;
        if (antenna.localOnly && noteUser.host != null) return false;
        if (!antenna.withReplies && note.replyId != null) return false;
        if (note.visibility === 'specified') {
            if (note.userId !== antenna.userId) {
                if (note.visibleUserIds == null) return false;
                if (!note.visibleUserIds.includes(antenna.userId)) return false;
            }
        }
        if (note.visibility === 'followers') {
            const isFollowing = Object.hasOwn(await this.cacheService.userFollowingsCache.fetch(antenna.userId), note.userId);
            if (!isFollowing && antenna.userId !== note.userId) return false;
        }
        if (antenna.src === 'home') {
        // TODO
        } else if (antenna.src === 'list') {
            if (antenna.userListId == null) return false;
            const exists = await this.userListMembershipsRepository.exists({
                where: {
                    userListId: antenna.userListId,
                    userId: note.userId
                }
            });
            if (!exists) return false;
        } else if (antenna.src === 'users') {
            const accts = antenna.users.map((x)=>{
                const { username, host } = Acct.parse(x);
                return this.utilityService.getFullApAccount(username, host).toLowerCase();
            });
            if (!accts.includes(this.utilityService.getFullApAccount(noteUser.username, noteUser.host).toLowerCase())) return false;
        } else if (antenna.src === 'users_blacklist') {
            const accts = antenna.users.map((x)=>{
                const { username, host } = Acct.parse(x);
                return this.utilityService.getFullApAccount(username, host).toLowerCase();
            });
            if (accts.includes(this.utilityService.getFullApAccount(noteUser.username, noteUser.host).toLowerCase())) return false;
        }
        const keywords = antenna.keywords// Clean up
        .map((xs)=>xs.filter((x)=>x !== '')).filter((xs)=>xs.length > 0);
        if (keywords.length > 0) {
            if (note.text == null && note.cw == null) return false;
            const _text = (note.text ?? '') + '\n' + (note.cw ?? '');
            const matched = keywords.some((and)=>and.every((keyword)=>antenna.caseSensitive ? _text.includes(keyword) : _text.toLowerCase().includes(keyword.toLowerCase())));
            if (!matched) return false;
        }
        const excludeKeywords = antenna.excludeKeywords// Clean up
        .map((xs)=>xs.filter((x)=>x !== '')).filter((xs)=>xs.length > 0);
        if (excludeKeywords.length > 0) {
            if (note.text == null && note.cw == null) return false;
            const _text = (note.text ?? '') + '\n' + (note.cw ?? '');
            const matched = excludeKeywords.some((and)=>and.every((keyword)=>antenna.caseSensitive ? _text.includes(keyword) : _text.toLowerCase().includes(keyword.toLowerCase())));
            if (matched) return false;
        }
        if (antenna.withFile) {
            if (note.fileIds && note.fileIds.length === 0) return false;
        }
        // TODO: eval expression
        return true;
    }
    async getAntennas() {
        if (!this.antennasFetched) {
            this.antennas = await this.antennasRepository.findBy({
                isActive: true
            });
            this.antennasFetched = true;
        }
        return this.antennas;
    }
    async onMoveAccount(src, dst) {
        // There is a possibility for users to add the srcUser to their antennas, but it's low, so we don't check it.
        // Get MiAntenna[] from cache and filter to select antennas with the src user is in the users list
        const srcUserAcct = this.utilityService.getFullApAccount(src.username, src.host).toLowerCase();
        const antennasToMigrate = (await this.getAntennas()).filter((antenna)=>{
            return antenna.users.some((user)=>{
                const { username, host } = Acct.parse(user);
                return this.utilityService.getFullApAccount(username, host).toLowerCase() === srcUserAcct;
            });
        });
        if (antennasToMigrate.length === 0) return;
        const antennaIds = antennasToMigrate.map((x)=>x.id);
        // Update the antennas by appending dst users acct to the users list
        const dstUserAcct = '@' + Acct.toString({
            username: dst.username,
            host: dst.host
        });
        await this.antennasRepository.createQueryBuilder('antenna').update().set({
            users: ()=>'array_append(antenna.users, :dstUserAcct)'
        }).where('antenna.id IN (:...antennaIds)', {
            antennaIds
        }).setParameters({
            dstUserAcct
        }).execute();
        // announce update to event
        for (const newAntenna of (await this.antennasRepository.findBy({
            id: In(antennaIds)
        }))){
            this.globalEventService.publishInternalEvent('antennaUpdated', newAntenna);
        }
    }
    dispose() {
        this.redisForSub.off('message', this.onRedisMessage);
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
], AntennaService.prototype, "onRedisMessage", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiNote === "undefined" ? Object : MiNote,
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], AntennaService.prototype, "addNoteToAntennas", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiAntenna === "undefined" ? Object : MiAntenna,
        Object,
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], AntennaService.prototype, "checkHitAntenna", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", []),
    _ts_metadata("design:returntype", Promise)
], AntennaService.prototype, "getAntennas", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiUser === "undefined" ? Object : MiUser,
        typeof MiUser === "undefined" ? Object : MiUser
    ]),
    _ts_metadata("design:returntype", Promise)
], AntennaService.prototype, "onMoveAccount", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", []),
    _ts_metadata("design:returntype", void 0)
], AntennaService.prototype, "dispose", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object
    ]),
    _ts_metadata("design:returntype", void 0)
], AntennaService.prototype, "onApplicationShutdown", null);
AntennaService = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.redisForTimelines)),
    _ts_param(1, Inject(DI.redisForSub)),
    _ts_param(2, Inject(DI.antennasRepository)),
    _ts_param(3, Inject(DI.userListMembershipsRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof Redis === "undefined" || typeof Redis.Redis === "undefined" ? Object : Redis.Redis,
        typeof Redis === "undefined" || typeof Redis.Redis === "undefined" ? Object : Redis.Redis,
        typeof AntennasRepository === "undefined" ? Object : AntennasRepository,
        typeof UserListMembershipsRepository === "undefined" ? Object : UserListMembershipsRepository,
        typeof CacheService === "undefined" ? Object : CacheService,
        typeof UtilityService === "undefined" ? Object : UtilityService,
        typeof GlobalEventService === "undefined" ? Object : GlobalEventService,
        typeof FanoutTimelineService === "undefined" ? Object : FanoutTimelineService
    ])
], AntennaService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9jb3JlL0FudGVubmFTZXJ2aWNlLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBJbmplY3QsIEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgKiBhcyBSZWRpcyBmcm9tICdpb3JlZGlzJztcbmltcG9ydCB7IEluIH0gZnJvbSAndHlwZW9ybSc7XG5pbXBvcnQgeyBGYW5vdXRUaW1lbGluZVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvRmFub3V0VGltZWxpbmVTZXJ2aWNlLmpzJztcbmltcG9ydCB0eXBlIHsgR2xvYmFsRXZlbnRzIH0gZnJvbSAnQC9jb3JlL0dsb2JhbEV2ZW50U2VydmljZS5qcyc7XG5pbXBvcnQgeyBHbG9iYWxFdmVudFNlcnZpY2UgfSBmcm9tICdAL2NvcmUvR2xvYmFsRXZlbnRTZXJ2aWNlLmpzJztcbmltcG9ydCB7IFV0aWxpdHlTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL1V0aWxpdHlTZXJ2aWNlLmpzJztcbmltcG9ydCB7IGJpbmRUaGlzIH0gZnJvbSAnQC9kZWNvcmF0b3JzLmpzJztcbmltcG9ydCB7IERJIH0gZnJvbSAnQC9kaS1zeW1ib2xzLmpzJztcbmltcG9ydCAqIGFzIEFjY3QgZnJvbSAnQC9taXNjL2FjY3QuanMnO1xuaW1wb3J0IHR5cGUgeyBQYWNrZWQgfSBmcm9tICdAL21pc2MvanNvbi1zY2hlbWEuanMnO1xuaW1wb3J0IHR5cGUgeyBBbnRlbm5hc1JlcG9zaXRvcnksIFVzZXJMaXN0TWVtYmVyc2hpcHNSZXBvc2l0b3J5IH0gZnJvbSAnQC9tb2RlbHMvXy5qcyc7XG5pbXBvcnQgdHlwZSB7IE1pQW50ZW5uYSB9IGZyb20gJ0AvbW9kZWxzL0FudGVubmEuanMnO1xuaW1wb3J0IHR5cGUgeyBNaU5vdGUgfSBmcm9tICdAL21vZGVscy9Ob3RlLmpzJztcbmltcG9ydCB0eXBlIHsgTWlVc2VyIH0gZnJvbSAnQC9tb2RlbHMvVXNlci5qcyc7XG5pbXBvcnQgeyBDYWNoZVNlcnZpY2UgfSBmcm9tICcuL0NhY2hlU2VydmljZS5qcyc7XG5pbXBvcnQgdHlwZSB7IE9uQXBwbGljYXRpb25TaHV0ZG93biB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGNsYXNzIEFudGVubmFTZXJ2aWNlIGltcGxlbWVudHMgT25BcHBsaWNhdGlvblNodXRkb3duIHtcblx0cHJpdmF0ZSBhbnRlbm5hc0ZldGNoZWQ6IGJvb2xlYW47XG5cdHByaXZhdGUgYW50ZW5uYXM6IE1pQW50ZW5uYVtdO1xuXG5cdGNvbnN0cnVjdG9yKFxuXHRcdEBJbmplY3QoREkucmVkaXNGb3JUaW1lbGluZXMpXG5cdFx0cHJpdmF0ZSByZWRpc0ZvclRpbWVsaW5lczogUmVkaXMuUmVkaXMsXG5cblx0XHRASW5qZWN0KERJLnJlZGlzRm9yU3ViKVxuXHRcdHByaXZhdGUgcmVkaXNGb3JTdWI6IFJlZGlzLlJlZGlzLFxuXG5cdFx0QEluamVjdChESS5hbnRlbm5hc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSBhbnRlbm5hc1JlcG9zaXRvcnk6IEFudGVubmFzUmVwb3NpdG9yeSxcblxuXHRcdEBJbmplY3QoREkudXNlckxpc3RNZW1iZXJzaGlwc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSB1c2VyTGlzdE1lbWJlcnNoaXBzUmVwb3NpdG9yeTogVXNlckxpc3RNZW1iZXJzaGlwc1JlcG9zaXRvcnksXG5cblx0XHRwcml2YXRlIGNhY2hlU2VydmljZTogQ2FjaGVTZXJ2aWNlLFxuXHRcdHByaXZhdGUgdXRpbGl0eVNlcnZpY2U6IFV0aWxpdHlTZXJ2aWNlLFxuXHRcdHByaXZhdGUgZ2xvYmFsRXZlbnRTZXJ2aWNlOiBHbG9iYWxFdmVudFNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBmYW5vdXRUaW1lbGluZVNlcnZpY2U6IEZhbm91dFRpbWVsaW5lU2VydmljZSxcblx0KSB7XG5cdFx0dGhpcy5hbnRlbm5hc0ZldGNoZWQgPSBmYWxzZTtcblx0XHR0aGlzLmFudGVubmFzID0gW107XG5cblx0XHR0aGlzLnJlZGlzRm9yU3ViLm9uKCdtZXNzYWdlJywgdGhpcy5vblJlZGlzTWVzc2FnZSk7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHJpdmF0ZSBhc3luYyBvblJlZGlzTWVzc2FnZShfOiBzdHJpbmcsIGRhdGE6IHN0cmluZyk6IFByb21pc2U8dm9pZD4ge1xuXHRcdGNvbnN0IG9iaiA9IEpTT04ucGFyc2UoZGF0YSk7XG5cblx0XHRpZiAob2JqLmNoYW5uZWwgPT09ICdpbnRlcm5hbCcpIHtcblx0XHRcdGNvbnN0IHsgdHlwZSwgYm9keSB9ID0gb2JqLm1lc3NhZ2UgYXMgR2xvYmFsRXZlbnRzWydpbnRlcm5hbCddWydwYXlsb2FkJ107XG5cdFx0XHRzd2l0Y2ggKHR5cGUpIHtcblx0XHRcdFx0Y2FzZSAnYW50ZW5uYUNyZWF0ZWQnOlxuXHRcdFx0XHRcdHRoaXMuYW50ZW5uYXMucHVzaCh7IC8vIFRPRE86IOOBk+OBruOBguOBn+OCiuOBruODh+OCt+ODquOCouODqeOCpOOCuuWHpueQhuOBr+WQhG1vZGVs44OV44Kh44Kk44Or5YaF44Gr6Zai5pWw44Go44GX44GmZXhwb3J044GX44Gf44GEXG5cdFx0XHRcdFx0XHQuLi5ib2R5LFxuXHRcdFx0XHRcdFx0bGFzdFVzZWRBdDogbmV3IERhdGUoYm9keS5sYXN0VXNlZEF0KSxcblx0XHRcdFx0XHRcdHVzZXI6IG51bGwsIC8vIGpvaW7jgarjgqvjg6njg6Djga/pgJrluLjlj5bjgaPjgabjgZPjgarjgYTjga7jgadcblx0XHRcdFx0XHRcdHVzZXJMaXN0OiBudWxsLCAvLyBqb2lu44Gq44Kr44Op44Og44Gv6YCa5bi45Y+W44Gj44Gm44GT44Gq44GE44Gu44GnXG5cdFx0XHRcdFx0fSk7XG5cdFx0XHRcdFx0YnJlYWs7XG5cdFx0XHRcdGNhc2UgJ2FudGVubmFVcGRhdGVkJzoge1xuXHRcdFx0XHRcdGNvbnN0IGlkeCA9IHRoaXMuYW50ZW5uYXMuZmluZEluZGV4KGEgPT4gYS5pZCA9PT0gYm9keS5pZCk7XG5cdFx0XHRcdFx0aWYgKGlkeCA+PSAwKSB7XG5cdFx0XHRcdFx0XHR0aGlzLmFudGVubmFzW2lkeF0gPSB7IC8vIFRPRE86IOOBk+OBruOBguOBn+OCiuOBruODh+OCt+ODquOCouODqeOCpOOCuuWHpueQhuOBr+WQhG1vZGVs44OV44Kh44Kk44Or5YaF44Gr6Zai5pWw44Go44GX44GmZXhwb3J044GX44Gf44GEXG5cdFx0XHRcdFx0XHRcdC4uLmJvZHksXG5cdFx0XHRcdFx0XHRcdGxhc3RVc2VkQXQ6IG5ldyBEYXRlKGJvZHkubGFzdFVzZWRBdCksXG5cdFx0XHRcdFx0XHRcdHVzZXI6IG51bGwsIC8vIGpvaW7jgarjgqvjg6njg6Djga/pgJrluLjlj5bjgaPjgabjgZPjgarjgYTjga7jgadcblx0XHRcdFx0XHRcdFx0dXNlckxpc3Q6IG51bGwsIC8vIGpvaW7jgarjgqvjg6njg6Djga/pgJrluLjlj5bjgaPjgabjgZPjgarjgYTjga7jgadcblx0XHRcdFx0XHRcdH07XG5cdFx0XHRcdFx0fSBlbHNlIHtcblx0XHRcdFx0XHRcdC8vIOOCteODvOODkOi1t+WLleaZguOBq2FjdGl2ZeOBmOOCg+OBquOBi+OBo+OBn+WgtOWQiOOAgeODquOCueODiOOBq+aMgeOBo+OBpuOBhOOBquOBhOOBruOBp+i/veWKoOOBmeOCi+W/heimgeOBguOCilxuXHRcdFx0XHRcdFx0dGhpcy5hbnRlbm5hcy5wdXNoKHsgLy8gVE9ETzog44GT44Gu44GC44Gf44KK44Gu44OH44K344Oq44Ki44Op44Kk44K65Yem55CG44Gv5ZCEbW9kZWzjg5XjgqHjgqTjg6vlhoXjgavplqLmlbDjgajjgZfjgaZleHBvcnTjgZfjgZ/jgYRcblx0XHRcdFx0XHRcdFx0Li4uYm9keSxcblx0XHRcdFx0XHRcdFx0bGFzdFVzZWRBdDogbmV3IERhdGUoYm9keS5sYXN0VXNlZEF0KSxcblx0XHRcdFx0XHRcdFx0dXNlcjogbnVsbCwgLy8gam9pbuOBquOCq+ODqeODoOOBr+mAmuW4uOWPluOBo+OBpuOBk+OBquOBhOOBruOBp1xuXHRcdFx0XHRcdFx0XHR1c2VyTGlzdDogbnVsbCwgLy8gam9pbuOBquOCq+ODqeODoOOBr+mAmuW4uOWPluOBo+OBpuOBk+OBquOBhOOBruOBp1xuXHRcdFx0XHRcdFx0fSk7XG5cdFx0XHRcdFx0fVxuXHRcdFx0XHR9XG5cdFx0XHRcdFx0YnJlYWs7XG5cdFx0XHRcdGNhc2UgJ2FudGVubmFEZWxldGVkJzpcblx0XHRcdFx0XHR0aGlzLmFudGVubmFzID0gdGhpcy5hbnRlbm5hcy5maWx0ZXIoYSA9PiBhLmlkICE9PSBib2R5LmlkKTtcblx0XHRcdFx0XHRicmVhaztcblx0XHRcdFx0ZGVmYXVsdDpcblx0XHRcdFx0XHRicmVhaztcblx0XHRcdH1cblx0XHR9XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIGFkZE5vdGVUb0FudGVubmFzKG5vdGU6IE1pTm90ZSwgbm90ZVVzZXI6IHsgaWQ6IE1pVXNlclsnaWQnXTsgdXNlcm5hbWU6IHN0cmluZzsgaG9zdDogc3RyaW5nIHwgbnVsbDsgaXNCb3Q6IGJvb2xlYW47IH0pOiBQcm9taXNlPHZvaWQ+IHtcblx0XHRjb25zdCBhbnRlbm5hcyA9IGF3YWl0IHRoaXMuZ2V0QW50ZW5uYXMoKTtcblx0XHRjb25zdCBhbnRlbm5hc1dpdGhNYXRjaFJlc3VsdCA9IGF3YWl0IFByb21pc2UuYWxsKGFudGVubmFzLm1hcChhbnRlbm5hID0+IHRoaXMuY2hlY2tIaXRBbnRlbm5hKGFudGVubmEsIG5vdGUsIG5vdGVVc2VyKS50aGVuKGhpdCA9PiBbYW50ZW5uYSwgaGl0XSBhcyBjb25zdCkpKTtcblx0XHRjb25zdCBtYXRjaGVkQW50ZW5uYXMgPSBhbnRlbm5hc1dpdGhNYXRjaFJlc3VsdC5maWx0ZXIoKFssIGhpdF0pID0+IGhpdCkubWFwKChbYW50ZW5uYV0pID0+IGFudGVubmEpO1xuXG5cdFx0Y29uc3QgcmVkaXNQaXBlbGluZSA9IHRoaXMucmVkaXNGb3JUaW1lbGluZXMucGlwZWxpbmUoKTtcblxuXHRcdGZvciAoY29uc3QgYW50ZW5uYSBvZiBtYXRjaGVkQW50ZW5uYXMpIHtcblx0XHRcdHRoaXMuZmFub3V0VGltZWxpbmVTZXJ2aWNlLnB1c2goYGFudGVubmFUaW1lbGluZToke2FudGVubmEuaWR9YCwgbm90ZS5pZCwgMjAwLCByZWRpc1BpcGVsaW5lKTtcblx0XHRcdHRoaXMuZ2xvYmFsRXZlbnRTZXJ2aWNlLnB1Ymxpc2hBbnRlbm5hU3RyZWFtKGFudGVubmEuaWQsICdub3RlJywgbm90ZSk7XG5cdFx0fVxuXG5cdFx0cmVkaXNQaXBlbGluZS5leGVjKCk7XG5cdH1cblxuXHQvLyBOT1RFOiDjg5Xjgqnjg63jg7zjgZfjgabjgYTjgovjg6bjg7zjgrbjg7zjga7jg47jg7zjg4jjgIHjg6rjgrnjg4jjga7jg6bjg7zjgrbjg7zjga7jg47jg7zjg4jjgIHjgrDjg6vjg7zjg5fjga7jg6bjg7zjgrbjg7zjga7jg47jg7zjg4jmjIflrprjga/jg5Hjg5Xjgqnjg7zjg57jg7PjgrnkuIrjga7nkIbnlLHjgafnhKHlirnjgavjgarjgaPjgabjgYTjgotcblxuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIGNoZWNrSGl0QW50ZW5uYShhbnRlbm5hOiBNaUFudGVubmEsIG5vdGU6IChNaU5vdGUgfCBQYWNrZWQ8J05vdGUnPiksIG5vdGVVc2VyOiB7IGlkOiBNaVVzZXJbJ2lkJ107IHVzZXJuYW1lOiBzdHJpbmc7IGhvc3Q6IHN0cmluZyB8IG51bGw7IGlzQm90OiBib29sZWFuOyB9KTogUHJvbWlzZTxib29sZWFuPiB7XG5cdFx0aWYgKGFudGVubmEuZXhjbHVkZU5vdGVzSW5TZW5zaXRpdmVDaGFubmVsICYmIG5vdGUuY2hhbm5lbD8uaXNTZW5zaXRpdmUpIHJldHVybiBmYWxzZTtcblxuXHRcdGlmIChhbnRlbm5hLmV4Y2x1ZGVCb3RzICYmIG5vdGVVc2VyLmlzQm90KSByZXR1cm4gZmFsc2U7XG5cblx0XHRpZiAoYW50ZW5uYS5sb2NhbE9ubHkgJiYgbm90ZVVzZXIuaG9zdCAhPSBudWxsKSByZXR1cm4gZmFsc2U7XG5cblx0XHRpZiAoIWFudGVubmEud2l0aFJlcGxpZXMgJiYgbm90ZS5yZXBseUlkICE9IG51bGwpIHJldHVybiBmYWxzZTtcblxuXHRcdGlmIChub3RlLnZpc2liaWxpdHkgPT09ICdzcGVjaWZpZWQnKSB7XG5cdFx0XHRpZiAobm90ZS51c2VySWQgIT09IGFudGVubmEudXNlcklkKSB7XG5cdFx0XHRcdGlmIChub3RlLnZpc2libGVVc2VySWRzID09IG51bGwpIHJldHVybiBmYWxzZTtcblx0XHRcdFx0aWYgKCFub3RlLnZpc2libGVVc2VySWRzLmluY2x1ZGVzKGFudGVubmEudXNlcklkKSkgcmV0dXJuIGZhbHNlO1xuXHRcdFx0fVxuXHRcdH1cblxuXHRcdGlmIChub3RlLnZpc2liaWxpdHkgPT09ICdmb2xsb3dlcnMnKSB7XG5cdFx0XHRjb25zdCBpc0ZvbGxvd2luZyA9IE9iamVjdC5oYXNPd24oYXdhaXQgdGhpcy5jYWNoZVNlcnZpY2UudXNlckZvbGxvd2luZ3NDYWNoZS5mZXRjaChhbnRlbm5hLnVzZXJJZCksIG5vdGUudXNlcklkKTtcblx0XHRcdGlmICghaXNGb2xsb3dpbmcgJiYgYW50ZW5uYS51c2VySWQgIT09IG5vdGUudXNlcklkKSByZXR1cm4gZmFsc2U7XG5cdFx0fVxuXG5cdFx0aWYgKGFudGVubmEuc3JjID09PSAnaG9tZScpIHtcblx0XHRcdC8vIFRPRE9cblx0XHR9IGVsc2UgaWYgKGFudGVubmEuc3JjID09PSAnbGlzdCcpIHtcblx0XHRcdGlmIChhbnRlbm5hLnVzZXJMaXN0SWQgPT0gbnVsbCkgcmV0dXJuIGZhbHNlO1xuXHRcdFx0Y29uc3QgZXhpc3RzID0gYXdhaXQgdGhpcy51c2VyTGlzdE1lbWJlcnNoaXBzUmVwb3NpdG9yeS5leGlzdHMoe1xuXHRcdFx0XHR3aGVyZToge1xuXHRcdFx0XHRcdHVzZXJMaXN0SWQ6IGFudGVubmEudXNlckxpc3RJZCxcblx0XHRcdFx0XHR1c2VySWQ6IG5vdGUudXNlcklkLFxuXHRcdFx0XHR9LFxuXHRcdFx0fSk7XG5cdFx0XHRpZiAoIWV4aXN0cykgcmV0dXJuIGZhbHNlO1xuXHRcdH0gZWxzZSBpZiAoYW50ZW5uYS5zcmMgPT09ICd1c2VycycpIHtcblx0XHRcdGNvbnN0IGFjY3RzID0gYW50ZW5uYS51c2Vycy5tYXAoeCA9PiB7XG5cdFx0XHRcdGNvbnN0IHsgdXNlcm5hbWUsIGhvc3QgfSA9IEFjY3QucGFyc2UoeCk7XG5cdFx0XHRcdHJldHVybiB0aGlzLnV0aWxpdHlTZXJ2aWNlLmdldEZ1bGxBcEFjY291bnQodXNlcm5hbWUsIGhvc3QpLnRvTG93ZXJDYXNlKCk7XG5cdFx0XHR9KTtcblx0XHRcdGlmICghYWNjdHMuaW5jbHVkZXModGhpcy51dGlsaXR5U2VydmljZS5nZXRGdWxsQXBBY2NvdW50KG5vdGVVc2VyLnVzZXJuYW1lLCBub3RlVXNlci5ob3N0KS50b0xvd2VyQ2FzZSgpKSkgcmV0dXJuIGZhbHNlO1xuXHRcdH0gZWxzZSBpZiAoYW50ZW5uYS5zcmMgPT09ICd1c2Vyc19ibGFja2xpc3QnKSB7XG5cdFx0XHRjb25zdCBhY2N0cyA9IGFudGVubmEudXNlcnMubWFwKHggPT4ge1xuXHRcdFx0XHRjb25zdCB7IHVzZXJuYW1lLCBob3N0IH0gPSBBY2N0LnBhcnNlKHgpO1xuXHRcdFx0XHRyZXR1cm4gdGhpcy51dGlsaXR5U2VydmljZS5nZXRGdWxsQXBBY2NvdW50KHVzZXJuYW1lLCBob3N0KS50b0xvd2VyQ2FzZSgpO1xuXHRcdFx0fSk7XG5cdFx0XHRpZiAoYWNjdHMuaW5jbHVkZXModGhpcy51dGlsaXR5U2VydmljZS5nZXRGdWxsQXBBY2NvdW50KG5vdGVVc2VyLnVzZXJuYW1lLCBub3RlVXNlci5ob3N0KS50b0xvd2VyQ2FzZSgpKSkgcmV0dXJuIGZhbHNlO1xuXHRcdH1cblxuXHRcdGNvbnN0IGtleXdvcmRzID0gYW50ZW5uYS5rZXl3b3Jkc1xuXHRcdFx0Ly8gQ2xlYW4gdXBcblx0XHRcdC5tYXAoeHMgPT4geHMuZmlsdGVyKHggPT4geCAhPT0gJycpKVxuXHRcdFx0LmZpbHRlcih4cyA9PiB4cy5sZW5ndGggPiAwKTtcblxuXHRcdGlmIChrZXl3b3Jkcy5sZW5ndGggPiAwKSB7XG5cdFx0XHRpZiAobm90ZS50ZXh0ID09IG51bGwgJiYgbm90ZS5jdyA9PSBudWxsKSByZXR1cm4gZmFsc2U7XG5cblx0XHRcdGNvbnN0IF90ZXh0ID0gKG5vdGUudGV4dCA/PyAnJykgKyAnXFxuJyArIChub3RlLmN3ID8/ICcnKTtcblxuXHRcdFx0Y29uc3QgbWF0Y2hlZCA9IGtleXdvcmRzLnNvbWUoYW5kID0+XG5cdFx0XHRcdGFuZC5ldmVyeShrZXl3b3JkID0+XG5cdFx0XHRcdFx0YW50ZW5uYS5jYXNlU2Vuc2l0aXZlXG5cdFx0XHRcdFx0XHQ/IF90ZXh0LmluY2x1ZGVzKGtleXdvcmQpXG5cdFx0XHRcdFx0XHQ6IF90ZXh0LnRvTG93ZXJDYXNlKCkuaW5jbHVkZXMoa2V5d29yZC50b0xvd2VyQ2FzZSgpKSxcblx0XHRcdFx0KSk7XG5cblx0XHRcdGlmICghbWF0Y2hlZCkgcmV0dXJuIGZhbHNlO1xuXHRcdH1cblxuXHRcdGNvbnN0IGV4Y2x1ZGVLZXl3b3JkcyA9IGFudGVubmEuZXhjbHVkZUtleXdvcmRzXG5cdFx0XHQvLyBDbGVhbiB1cFxuXHRcdFx0Lm1hcCh4cyA9PiB4cy5maWx0ZXIoeCA9PiB4ICE9PSAnJykpXG5cdFx0XHQuZmlsdGVyKHhzID0+IHhzLmxlbmd0aCA+IDApO1xuXG5cdFx0aWYgKGV4Y2x1ZGVLZXl3b3Jkcy5sZW5ndGggPiAwKSB7XG5cdFx0XHRpZiAobm90ZS50ZXh0ID09IG51bGwgJiYgbm90ZS5jdyA9PSBudWxsKSByZXR1cm4gZmFsc2U7XG5cblx0XHRcdGNvbnN0IF90ZXh0ID0gKG5vdGUudGV4dCA/PyAnJykgKyAnXFxuJyArIChub3RlLmN3ID8/ICcnKTtcblxuXHRcdFx0Y29uc3QgbWF0Y2hlZCA9IGV4Y2x1ZGVLZXl3b3Jkcy5zb21lKGFuZCA9PlxuXHRcdFx0XHRhbmQuZXZlcnkoa2V5d29yZCA9PlxuXHRcdFx0XHRcdGFudGVubmEuY2FzZVNlbnNpdGl2ZVxuXHRcdFx0XHRcdFx0PyBfdGV4dC5pbmNsdWRlcyhrZXl3b3JkKVxuXHRcdFx0XHRcdFx0OiBfdGV4dC50b0xvd2VyQ2FzZSgpLmluY2x1ZGVzKGtleXdvcmQudG9Mb3dlckNhc2UoKSksXG5cdFx0XHRcdCkpO1xuXG5cdFx0XHRpZiAobWF0Y2hlZCkgcmV0dXJuIGZhbHNlO1xuXHRcdH1cblxuXHRcdGlmIChhbnRlbm5hLndpdGhGaWxlKSB7XG5cdFx0XHRpZiAobm90ZS5maWxlSWRzICYmIG5vdGUuZmlsZUlkcy5sZW5ndGggPT09IDApIHJldHVybiBmYWxzZTtcblx0XHR9XG5cblx0XHQvLyBUT0RPOiBldmFsIGV4cHJlc3Npb25cblxuXHRcdHJldHVybiB0cnVlO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyBnZXRBbnRlbm5hcygpIHtcblx0XHRpZiAoIXRoaXMuYW50ZW5uYXNGZXRjaGVkKSB7XG5cdFx0XHR0aGlzLmFudGVubmFzID0gYXdhaXQgdGhpcy5hbnRlbm5hc1JlcG9zaXRvcnkuZmluZEJ5KHtcblx0XHRcdFx0aXNBY3RpdmU6IHRydWUsXG5cdFx0XHR9KTtcblx0XHRcdHRoaXMuYW50ZW5uYXNGZXRjaGVkID0gdHJ1ZTtcblx0XHR9XG5cblx0XHRyZXR1cm4gdGhpcy5hbnRlbm5hcztcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgb25Nb3ZlQWNjb3VudChzcmM6IE1pVXNlciwgZHN0OiBNaVVzZXIpOiBQcm9taXNlPHZvaWQ+IHtcblx0XHQvLyBUaGVyZSBpcyBhIHBvc3NpYmlsaXR5IGZvciB1c2VycyB0byBhZGQgdGhlIHNyY1VzZXIgdG8gdGhlaXIgYW50ZW5uYXMsIGJ1dCBpdCdzIGxvdywgc28gd2UgZG9uJ3QgY2hlY2sgaXQuXG5cblx0XHQvLyBHZXQgTWlBbnRlbm5hW10gZnJvbSBjYWNoZSBhbmQgZmlsdGVyIHRvIHNlbGVjdCBhbnRlbm5hcyB3aXRoIHRoZSBzcmMgdXNlciBpcyBpbiB0aGUgdXNlcnMgbGlzdFxuXHRcdGNvbnN0IHNyY1VzZXJBY2N0ID0gdGhpcy51dGlsaXR5U2VydmljZS5nZXRGdWxsQXBBY2NvdW50KHNyYy51c2VybmFtZSwgc3JjLmhvc3QpLnRvTG93ZXJDYXNlKCk7XG5cdFx0Y29uc3QgYW50ZW5uYXNUb01pZ3JhdGUgPSAoYXdhaXQgdGhpcy5nZXRBbnRlbm5hcygpKS5maWx0ZXIoYW50ZW5uYSA9PiB7XG5cdFx0XHRyZXR1cm4gYW50ZW5uYS51c2Vycy5zb21lKHVzZXIgPT4ge1xuXHRcdFx0XHRjb25zdCB7IHVzZXJuYW1lLCBob3N0IH0gPSBBY2N0LnBhcnNlKHVzZXIpO1xuXHRcdFx0XHRyZXR1cm4gdGhpcy51dGlsaXR5U2VydmljZS5nZXRGdWxsQXBBY2NvdW50KHVzZXJuYW1lLCBob3N0KS50b0xvd2VyQ2FzZSgpID09PSBzcmNVc2VyQWNjdDtcblx0XHRcdH0pO1xuXHRcdH0pO1xuXG5cdFx0aWYgKGFudGVubmFzVG9NaWdyYXRlLmxlbmd0aCA9PT0gMCkgcmV0dXJuO1xuXG5cdFx0Y29uc3QgYW50ZW5uYUlkcyA9IGFudGVubmFzVG9NaWdyYXRlLm1hcCh4ID0+IHguaWQpO1xuXG5cdFx0Ly8gVXBkYXRlIHRoZSBhbnRlbm5hcyBieSBhcHBlbmRpbmcgZHN0IHVzZXJzIGFjY3QgdG8gdGhlIHVzZXJzIGxpc3Rcblx0XHRjb25zdCBkc3RVc2VyQWNjdCA9ICdAJyArIEFjY3QudG9TdHJpbmcoeyB1c2VybmFtZTogZHN0LnVzZXJuYW1lLCBob3N0OiBkc3QuaG9zdCB9KTtcblxuXHRcdGF3YWl0IHRoaXMuYW50ZW5uYXNSZXBvc2l0b3J5LmNyZWF0ZVF1ZXJ5QnVpbGRlcignYW50ZW5uYScpXG5cdFx0XHQudXBkYXRlKClcblx0XHRcdC5zZXQoe1xuXHRcdFx0XHR1c2VyczogKCkgPT4gJ2FycmF5X2FwcGVuZChhbnRlbm5hLnVzZXJzLCA6ZHN0VXNlckFjY3QpJyxcblx0XHRcdH0pXG5cdFx0XHQud2hlcmUoJ2FudGVubmEuaWQgSU4gKDouLi5hbnRlbm5hSWRzKScsIHsgYW50ZW5uYUlkcyB9KVxuXHRcdFx0LnNldFBhcmFtZXRlcnMoeyBkc3RVc2VyQWNjdCB9KVxuXHRcdFx0LmV4ZWN1dGUoKTtcblxuXHRcdC8vIGFubm91bmNlIHVwZGF0ZSB0byBldmVudFxuXHRcdGZvciAoY29uc3QgbmV3QW50ZW5uYSBvZiBhd2FpdCB0aGlzLmFudGVubmFzUmVwb3NpdG9yeS5maW5kQnkoeyBpZDogSW4oYW50ZW5uYUlkcykgfSkpIHtcblx0XHRcdHRoaXMuZ2xvYmFsRXZlbnRTZXJ2aWNlLnB1Ymxpc2hJbnRlcm5hbEV2ZW50KCdhbnRlbm5hVXBkYXRlZCcsIG5ld0FudGVubmEpO1xuXHRcdH1cblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgZGlzcG9zZSgpOiB2b2lkIHtcblx0XHR0aGlzLnJlZGlzRm9yU3ViLm9mZignbWVzc2FnZScsIHRoaXMub25SZWRpc01lc3NhZ2UpO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBvbkFwcGxpY2F0aW9uU2h1dGRvd24oc2lnbmFsPzogc3RyaW5nIHwgdW5kZWZpbmVkKTogdm9pZCB7XG5cdFx0dGhpcy5kaXNwb3NlKCk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJJbmplY3QiLCJJbmplY3RhYmxlIiwiUmVkaXMiLCJJbiIsIkZhbm91dFRpbWVsaW5lU2VydmljZSIsIkdsb2JhbEV2ZW50U2VydmljZSIsIlV0aWxpdHlTZXJ2aWNlIiwiYmluZFRoaXMiLCJESSIsIkFjY3QiLCJDYWNoZVNlcnZpY2UiLCJBbnRlbm5hU2VydmljZSIsImFudGVubmFzRmV0Y2hlZCIsImFudGVubmFzIiwicmVkaXNGb3JUaW1lbGluZXMiLCJyZWRpc0ZvclN1YiIsImFudGVubmFzUmVwb3NpdG9yeSIsInVzZXJMaXN0TWVtYmVyc2hpcHNSZXBvc2l0b3J5IiwiY2FjaGVTZXJ2aWNlIiwidXRpbGl0eVNlcnZpY2UiLCJnbG9iYWxFdmVudFNlcnZpY2UiLCJmYW5vdXRUaW1lbGluZVNlcnZpY2UiLCJvbiIsIm9uUmVkaXNNZXNzYWdlIiwiXyIsImRhdGEiLCJvYmoiLCJKU09OIiwicGFyc2UiLCJjaGFubmVsIiwidHlwZSIsImJvZHkiLCJtZXNzYWdlIiwicHVzaCIsImxhc3RVc2VkQXQiLCJEYXRlIiwidXNlciIsInVzZXJMaXN0IiwiaWR4IiwiZmluZEluZGV4IiwiYSIsImlkIiwiZmlsdGVyIiwiYWRkTm90ZVRvQW50ZW5uYXMiLCJub3RlIiwibm90ZVVzZXIiLCJnZXRBbnRlbm5hcyIsImFudGVubmFzV2l0aE1hdGNoUmVzdWx0IiwiUHJvbWlzZSIsImFsbCIsIm1hcCIsImFudGVubmEiLCJjaGVja0hpdEFudGVubmEiLCJ0aGVuIiwiaGl0IiwibWF0Y2hlZEFudGVubmFzIiwicmVkaXNQaXBlbGluZSIsInBpcGVsaW5lIiwicHVibGlzaEFudGVubmFTdHJlYW0iLCJleGVjIiwiZXhjbHVkZU5vdGVzSW5TZW5zaXRpdmVDaGFubmVsIiwiaXNTZW5zaXRpdmUiLCJleGNsdWRlQm90cyIsImlzQm90IiwibG9jYWxPbmx5IiwiaG9zdCIsIndpdGhSZXBsaWVzIiwicmVwbHlJZCIsInZpc2liaWxpdHkiLCJ1c2VySWQiLCJ2aXNpYmxlVXNlcklkcyIsImluY2x1ZGVzIiwiaXNGb2xsb3dpbmciLCJPYmplY3QiLCJoYXNPd24iLCJ1c2VyRm9sbG93aW5nc0NhY2hlIiwiZmV0Y2giLCJzcmMiLCJ1c2VyTGlzdElkIiwiZXhpc3RzIiwid2hlcmUiLCJhY2N0cyIsInVzZXJzIiwieCIsInVzZXJuYW1lIiwiZ2V0RnVsbEFwQWNjb3VudCIsInRvTG93ZXJDYXNlIiwia2V5d29yZHMiLCJ4cyIsImxlbmd0aCIsInRleHQiLCJjdyIsIl90ZXh0IiwibWF0Y2hlZCIsInNvbWUiLCJhbmQiLCJldmVyeSIsImtleXdvcmQiLCJjYXNlU2Vuc2l0aXZlIiwiZXhjbHVkZUtleXdvcmRzIiwid2l0aEZpbGUiLCJmaWxlSWRzIiwiZmluZEJ5IiwiaXNBY3RpdmUiLCJvbk1vdmVBY2NvdW50IiwiZHN0Iiwic3JjVXNlckFjY3QiLCJhbnRlbm5hc1RvTWlncmF0ZSIsImFudGVubmFJZHMiLCJkc3RVc2VyQWNjdCIsInRvU3RyaW5nIiwiY3JlYXRlUXVlcnlCdWlsZGVyIiwidXBkYXRlIiwic2V0Iiwic2V0UGFyYW1ldGVycyIsImV4ZWN1dGUiLCJuZXdBbnRlbm5hIiwicHVibGlzaEludGVybmFsRXZlbnQiLCJkaXNwb3NlIiwib2ZmIiwib25BcHBsaWNhdGlvblNodXRkb3duIiwic2lnbmFsIl0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLE1BQU0sRUFBRUMsVUFBVSxRQUFRLGlCQUFpQjtBQUNwRCxZQUFZQyxXQUFXLFVBQVU7QUFDakMsU0FBU0MsRUFBRSxRQUFRLFVBQVU7QUFDN0IsU0FBU0MscUJBQXFCLFFBQVEsNkJBQWtDO0FBRXhFLFNBQVNDLGtCQUFrQixRQUFRLDBCQUErQjtBQUNsRSxTQUFTQyxjQUFjLFFBQVEsc0JBQTJCO0FBQzFELFNBQVNDLFFBQVEsUUFBUSxtQkFBa0I7QUFDM0MsU0FBU0MsRUFBRSxRQUFRLG1CQUFrQjtBQUNyQyxZQUFZQyxVQUFVLGtCQUFpQjtBQU12QyxTQUFTQyxZQUFZLFFBQVEsb0JBQW9CO0FBSWpELE9BQU8sTUFBTUM7Ozs7Ozs7OztJQUNKQyxnQkFBeUI7SUFDekJDLFNBQXNCO0lBRTlCLFlBQ0MsQUFDUUMsaUJBQThCLEVBRXRDLEFBQ1FDLFdBQXdCLEVBRWhDLEFBQ1FDLGtCQUFzQyxFQUU5QyxBQUNRQyw2QkFBNEQsRUFFcEUsQUFBUUMsWUFBMEIsRUFDbEMsQUFBUUMsY0FBOEIsRUFDdEMsQUFBUUMsa0JBQXNDLEVBQzlDLEFBQVFDLHFCQUE0QyxDQUNuRDthQWZPUCxvQkFBQUE7YUFHQUMsY0FBQUE7YUFHQUMscUJBQUFBO2FBR0FDLGdDQUFBQTthQUVBQyxlQUFBQTthQUNBQyxpQkFBQUE7YUFDQUMscUJBQUFBO2FBQ0FDLHdCQUFBQTtRQUVSLElBQUksQ0FBQ1Qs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