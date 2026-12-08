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
import { In } from "typeorm";
import { DI } from "../../di-symbols.js";
import { bindThis } from "../../decorators.js";
import { IdService } from "../IdService.js";
import { DriveFileEntityService } from "./DriveFileEntityService.js";
import { NoteEntityService } from "./NoteEntityService.js";
export class ChannelEntityService {
    channelsRepository;
    channelFollowingsRepository;
    channelFavoritesRepository;
    channelMutingRepository;
    notesRepository;
    driveFilesRepository;
    noteEntityService;
    driveFileEntityService;
    idService;
    constructor(channelsRepository, channelFollowingsRepository, channelFavoritesRepository, channelMutingRepository, notesRepository, driveFilesRepository, noteEntityService, driveFileEntityService, idService){
        this.channelsRepository = channelsRepository;
        this.channelFollowingsRepository = channelFollowingsRepository;
        this.channelFavoritesRepository = channelFavoritesRepository;
        this.channelMutingRepository = channelMutingRepository;
        this.notesRepository = notesRepository;
        this.driveFilesRepository = driveFilesRepository;
        this.noteEntityService = noteEntityService;
        this.driveFileEntityService = driveFileEntityService;
        this.idService = idService;
    }
    async pack(src, me, detailed, opts) {
        const channel = typeof src === 'object' ? src : await this.channelsRepository.findOneByOrFail({
            id: src
        });
        let bannerFile = null;
        if (channel.bannerId) {
            bannerFile = opts?.bannerFiles?.get(channel.bannerId) ?? await this.driveFilesRepository.findOneByOrFail({
                id: channel.bannerId
            });
        }
        let isFollowing = false;
        let isFavorited = false;
        let isMuting = false;
        if (me) {
            isFollowing = opts?.followings?.has(channel.id) ?? await this.channelFollowingsRepository.exists({
                where: {
                    followerId: me.id,
                    followeeId: channel.id
                }
            });
            isFavorited = opts?.favorites?.has(channel.id) ?? await this.channelFavoritesRepository.exists({
                where: {
                    userId: me.id,
                    channelId: channel.id
                }
            });
            isMuting = opts?.muting?.has(channel.id) ?? await this.channelMutingRepository.exists({
                where: {
                    userId: me.id,
                    channelId: channel.id
                }
            });
        }
        const pinnedNotes = Array.of();
        if (channel.pinnedNoteIds.length > 0) {
            pinnedNotes.push(...opts?.pinnedNotes ? channel.pinnedNoteIds.map((it)=>opts.pinnedNotes.get(it)).filter((it)=>it != null) : await this.notesRepository.findBy({
                id: In(channel.pinnedNoteIds)
            }));
        }
        return {
            id: channel.id,
            createdAt: this.idService.parse(channel.id).date.toISOString(),
            lastNotedAt: channel.lastNotedAt ? channel.lastNotedAt.toISOString() : null,
            name: channel.name,
            description: channel.description,
            userId: channel.userId,
            bannerUrl: bannerFile ? this.driveFileEntityService.getPublicUrl(bannerFile) : null,
            bannerId: channel.bannerId,
            pinnedNoteIds: channel.pinnedNoteIds,
            color: channel.color,
            isArchived: channel.isArchived,
            usersCount: channel.usersCount,
            notesCount: channel.notesCount,
            isSensitive: channel.isSensitive,
            allowRenoteToExternal: channel.allowRenoteToExternal,
            ...me ? {
                isFollowing,
                isFavorited,
                isMuting,
                hasUnreadNote: false
            } : {},
            ...detailed ? {
                pinnedNotes: (await this.noteEntityService.packMany(pinnedNotes, me)).sort((a, b)=>channel.pinnedNoteIds.indexOf(a.id) - channel.pinnedNoteIds.indexOf(b.id))
            } : {}
        };
    }
    async packMany(src, me, detailed) {
        // IDのみの要素がある場合、DBからオブジェクトを取得して補う
        const channels = src.filter((it)=>typeof it === 'object');
        channels.push(...await this.channelsRepository.find({
            where: {
                id: In(src.filter((it)=>typeof it !== 'object'))
            }
        }));
        channels.sort((a, b)=>a.id.localeCompare(b.id));
        const bannerFiles = await this.driveFilesRepository.findBy({
            id: In(channels.map((it)=>it.bannerId).filter((it)=>it != null))
        }).then((it)=>new Map(it.map((it)=>[
                    it.id,
                    it
                ])));
        const followings = me ? await this.channelFollowingsRepository.findBy({
            followerId: me.id,
            followeeId: In(channels.map((it)=>it.id))
        }).then((it)=>new Set(it.map((it)=>it.followeeId))) : new Set();
        const favorites = me ? await this.channelFavoritesRepository.findBy({
            userId: me.id,
            channelId: In(channels.map((it)=>it.id))
        }).then((it)=>new Set(it.map((it)=>it.channelId))) : new Set();
        const muting = me ? await this.channelMutingRepository.findBy({
            userId: me.id,
            channelId: In(channels.map((it)=>it.id))
        }).then((it)=>new Set(it.map((it)=>it.channelId))) : new Set();
        const pinnedNotes = await this.notesRepository.find({
            where: {
                id: In(channels.flatMap((it)=>it.pinnedNoteIds))
            }
        }).then((it)=>new Map(it.map((it)=>[
                    it.id,
                    it
                ])));
        return Promise.all(channels.map((it)=>this.pack(it, me, detailed, {
                bannerFiles,
                followings,
                favorites,
                muting,
                pinnedNotes
            })));
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        Object,
        Boolean,
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], ChannelEntityService.prototype, "pack", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Array,
        Object,
        Boolean
    ]),
    _ts_metadata("design:returntype", Promise)
], ChannelEntityService.prototype, "packMany", null);
ChannelEntityService = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.channelsRepository)),
    _ts_param(1, Inject(DI.channelFollowingsRepository)),
    _ts_param(2, Inject(DI.channelFavoritesRepository)),
    _ts_param(3, Inject(DI.channelMutingRepository)),
    _ts_param(4, Inject(DI.notesRepository)),
    _ts_param(5, Inject(DI.driveFilesRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof ChannelsRepository === "undefined" ? Object : ChannelsRepository,
        typeof ChannelFollowingsRepository === "undefined" ? Object : ChannelFollowingsRepository,
        typeof ChannelFavoritesRepository === "undefined" ? Object : ChannelFavoritesRepository,
        typeof ChannelMutingRepository === "undefined" ? Object : ChannelMutingRepository,
        typeof NotesRepository === "undefined" ? Object : NotesRepository,
        typeof DriveFilesRepository === "undefined" ? Object : DriveFilesRepository,
        typeof NoteEntityService === "undefined" ? Object : NoteEntityService,
        typeof DriveFileEntityService === "undefined" ? Object : DriveFileEntityService,
        typeof IdService === "undefined" ? Object : IdService
    ])
], ChannelEntityService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uL3NyYy9jb3JlL2VudGl0aWVzL0NoYW5uZWxFbnRpdHlTZXJ2aWNlLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBJbmplY3QsIEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgeyBJbiB9IGZyb20gJ3R5cGVvcm0nO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuaW1wb3J0IHR5cGUge1xuXHRDaGFubmVsRmF2b3JpdGVzUmVwb3NpdG9yeSxcblx0Q2hhbm5lbEZvbGxvd2luZ3NSZXBvc2l0b3J5LCBDaGFubmVsTXV0aW5nUmVwb3NpdG9yeSxcblx0Q2hhbm5lbHNSZXBvc2l0b3J5LFxuXHREcml2ZUZpbGVzUmVwb3NpdG9yeSxcblx0TWlEcml2ZUZpbGUsXG5cdE1pTm90ZSxcblx0Tm90ZXNSZXBvc2l0b3J5LFxufSBmcm9tICdAL21vZGVscy9fLmpzJztcbmltcG9ydCB0eXBlIHsgUGFja2VkIH0gZnJvbSAnQC9taXNjL2pzb24tc2NoZW1hLmpzJztcbmltcG9ydCB0eXBlIHsgTWlVc2VyIH0gZnJvbSAnQC9tb2RlbHMvVXNlci5qcyc7XG5pbXBvcnQgdHlwZSB7IE1pQ2hhbm5lbCB9IGZyb20gJ0AvbW9kZWxzL0NoYW5uZWwuanMnO1xuaW1wb3J0IHsgYmluZFRoaXMgfSBmcm9tICdAL2RlY29yYXRvcnMuanMnO1xuaW1wb3J0IHsgSWRTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL0lkU2VydmljZS5qcyc7XG5pbXBvcnQgeyBEcml2ZUZpbGVFbnRpdHlTZXJ2aWNlIH0gZnJvbSAnLi9Ecml2ZUZpbGVFbnRpdHlTZXJ2aWNlLmpzJztcbmltcG9ydCB7IE5vdGVFbnRpdHlTZXJ2aWNlIH0gZnJvbSAnLi9Ob3RlRW50aXR5U2VydmljZS5qcyc7XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBjbGFzcyBDaGFubmVsRW50aXR5U2VydmljZSB7XG5cdGNvbnN0cnVjdG9yKFxuXHRcdEBJbmplY3QoREkuY2hhbm5lbHNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgY2hhbm5lbHNSZXBvc2l0b3J5OiBDaGFubmVsc1JlcG9zaXRvcnksXG5cdFx0QEluamVjdChESS5jaGFubmVsRm9sbG93aW5nc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSBjaGFubmVsRm9sbG93aW5nc1JlcG9zaXRvcnk6IENoYW5uZWxGb2xsb3dpbmdzUmVwb3NpdG9yeSxcblx0XHRASW5qZWN0KERJLmNoYW5uZWxGYXZvcml0ZXNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgY2hhbm5lbEZhdm9yaXRlc1JlcG9zaXRvcnk6IENoYW5uZWxGYXZvcml0ZXNSZXBvc2l0b3J5LFxuXHRcdEBJbmplY3QoREkuY2hhbm5lbE11dGluZ1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSBjaGFubmVsTXV0aW5nUmVwb3NpdG9yeTogQ2hhbm5lbE11dGluZ1JlcG9zaXRvcnksXG5cdFx0QEluamVjdChESS5ub3Rlc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSBub3Rlc1JlcG9zaXRvcnk6IE5vdGVzUmVwb3NpdG9yeSxcblx0XHRASW5qZWN0KERJLmRyaXZlRmlsZXNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgZHJpdmVGaWxlc1JlcG9zaXRvcnk6IERyaXZlRmlsZXNSZXBvc2l0b3J5LFxuXHRcdHByaXZhdGUgbm90ZUVudGl0eVNlcnZpY2U6IE5vdGVFbnRpdHlTZXJ2aWNlLFxuXHRcdHByaXZhdGUgZHJpdmVGaWxlRW50aXR5U2VydmljZTogRHJpdmVGaWxlRW50aXR5U2VydmljZSxcblx0XHRwcml2YXRlIGlkU2VydmljZTogSWRTZXJ2aWNlLFxuXHQpIHtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgcGFjayhcblx0XHRzcmM6IE1pQ2hhbm5lbFsnaWQnXSB8IE1pQ2hhbm5lbCxcblx0XHRtZT86IHsgaWQ6IE1pVXNlclsnaWQnXSB9IHwgbnVsbCB8IHVuZGVmaW5lZCxcblx0XHRkZXRhaWxlZD86IGJvb2xlYW4sXG5cdFx0b3B0cz86IHtcblx0XHRcdGJhbm5lckZpbGVzPzogTWFwPE1pRHJpdmVGaWxlWydpZCddLCBNaURyaXZlRmlsZT47XG5cdFx0XHRmb2xsb3dpbmdzPzogU2V0PE1pQ2hhbm5lbFsnaWQnXT47XG5cdFx0XHRmYXZvcml0ZXM/OiBTZXQ8TWlDaGFubmVsWydpZCddPjtcblx0XHRcdG11dGluZz86IFNldDxNaUNoYW5uZWxbJ2lkJ10+O1xuXHRcdFx0cGlubmVkTm90ZXM/OiBNYXA8TWlOb3RlWydpZCddLCBNaU5vdGU+O1xuXHRcdH0sXG5cdCk6IFByb21pc2U8UGFja2VkPCdDaGFubmVsJz4+IHtcblx0XHRjb25zdCBjaGFubmVsID0gdHlwZW9mIHNyYyA9PT0gJ29iamVjdCcgPyBzcmMgOiBhd2FpdCB0aGlzLmNoYW5uZWxzUmVwb3NpdG9yeS5maW5kT25lQnlPckZhaWwoeyBpZDogc3JjIH0pO1xuXG5cdFx0bGV0IGJhbm5lckZpbGU6IE1pRHJpdmVGaWxlIHwgbnVsbCA9IG51bGw7XG5cdFx0aWYgKGNoYW5uZWwuYmFubmVySWQpIHtcblx0XHRcdGJhbm5lckZpbGUgPSBvcHRzPy5iYW5uZXJGaWxlcz8uZ2V0KGNoYW5uZWwuYmFubmVySWQpXG5cdFx0XHRcdD8/IGF3YWl0IHRoaXMuZHJpdmVGaWxlc1JlcG9zaXRvcnkuZmluZE9uZUJ5T3JGYWlsKHsgaWQ6IGNoYW5uZWwuYmFubmVySWQgfSk7XG5cdFx0fVxuXG5cdFx0bGV0IGlzRm9sbG93aW5nID0gZmFsc2U7XG5cdFx0bGV0IGlzRmF2b3JpdGVkID0gZmFsc2U7XG5cdFx0bGV0IGlzTXV0aW5nID0gZmFsc2U7XG5cdFx0aWYgKG1lKSB7XG5cdFx0XHRpc0ZvbGxvd2luZyA9IG9wdHM/LmZvbGxvd2luZ3M/LmhhcyhjaGFubmVsLmlkKSA/PyBhd2FpdCB0aGlzLmNoYW5uZWxGb2xsb3dpbmdzUmVwb3NpdG9yeS5leGlzdHMoe1xuXHRcdFx0XHR3aGVyZToge1xuXHRcdFx0XHRcdGZvbGxvd2VySWQ6IG1lLmlkLFxuXHRcdFx0XHRcdGZvbGxvd2VlSWQ6IGNoYW5uZWwuaWQsXG5cdFx0XHRcdH0sXG5cdFx0XHR9KTtcblxuXHRcdFx0aXNGYXZvcml0ZWQgPSBvcHRzPy5mYXZvcml0ZXM/LmhhcyhjaGFubmVsLmlkKSA/PyBhd2FpdCB0aGlzLmNoYW5uZWxGYXZvcml0ZXNSZXBvc2l0b3J5LmV4aXN0cyh7XG5cdFx0XHRcdHdoZXJlOiB7XG5cdFx0XHRcdFx0dXNlcklkOiBtZS5pZCxcblx0XHRcdFx0XHRjaGFubmVsSWQ6IGNoYW5uZWwuaWQsXG5cdFx0XHRcdH0sXG5cdFx0XHR9KTtcblxuXHRcdFx0aXNNdXRpbmcgPSBvcHRzPy5tdXRpbmc/LmhhcyhjaGFubmVsLmlkKSA/PyBhd2FpdCB0aGlzLmNoYW5uZWxNdXRpbmdSZXBvc2l0b3J5LmV4aXN0cyh7XG5cdFx0XHRcdHdoZXJlOiB7XG5cdFx0XHRcdFx0dXNlcklkOiBtZS5pZCxcblx0XHRcdFx0XHRjaGFubmVsSWQ6IGNoYW5uZWwuaWQsXG5cdFx0XHRcdH0sXG5cdFx0XHR9KTtcblx0XHR9XG5cblx0XHRjb25zdCBwaW5uZWROb3RlcyA9IEFycmF5Lm9mPE1pTm90ZT4oKTtcblx0XHRpZiAoY2hhbm5lbC5waW5uZWROb3RlSWRzLmxlbmd0aCA+IDApIHtcblx0XHRcdHBpbm5lZE5vdGVzLnB1c2goXG5cdFx0XHRcdC4uLihcblx0XHRcdFx0XHRvcHRzPy5waW5uZWROb3Rlc1xuXHRcdFx0XHRcdFx0Ly8gZXNsaW50LWRpc2FibGUtbmV4dC1saW5lIEB0eXBlc2NyaXB0LWVzbGludC9uby1ub24tbnVsbC1hc3NlcnRpb25cblx0XHRcdFx0XHRcdD8gY2hhbm5lbC5waW5uZWROb3RlSWRzLm1hcChpdCA9PiBvcHRzLnBpbm5lZE5vdGVzIS5nZXQoaXQpKS5maWx0ZXIoaXQgPT4gaXQgIT0gbnVsbClcblx0XHRcdFx0XHRcdDogYXdhaXQgdGhpcy5ub3Rlc1JlcG9zaXRvcnkuZmluZEJ5KHsgaWQ6IEluKGNoYW5uZWwucGlubmVkTm90ZUlkcykgfSlcblx0XHRcdFx0KSxcblx0XHRcdCk7XG5cdFx0fVxuXG5cdFx0cmV0dXJuIHtcblx0XHRcdGlkOiBjaGFubmVsLmlkLFxuXHRcdFx0Y3JlYXRlZEF0OiB0aGlzLmlkU2VydmljZS5wYXJzZShjaGFubmVsLmlkKS5kYXRlLnRvSVNPU3RyaW5nKCksXG5cdFx0XHRsYXN0Tm90ZWRBdDogY2hhbm5lbC5sYXN0Tm90ZWRBdCA/IGNoYW5uZWwubGFzdE5vdGVkQXQudG9JU09TdHJpbmcoKSA6IG51bGwsXG5cdFx0XHRuYW1lOiBjaGFubmVsLm5hbWUsXG5cdFx0XHRkZXNjcmlwdGlvbjogY2hhbm5lbC5kZXNjcmlwdGlvbixcblx0XHRcdHVzZXJJZDogY2hhbm5lbC51c2VySWQsXG5cdFx0XHRiYW5uZXJVcmw6IGJhbm5lckZpbGUgPyB0aGlzLmRyaXZlRmlsZUVudGl0eVNlcnZpY2UuZ2V0UHVibGljVXJsKGJhbm5lckZpbGUpIDogbnVsbCxcblx0XHRcdGJhbm5lcklkOiBjaGFubmVsLmJhbm5lcklkLFxuXHRcdFx0cGlubmVkTm90ZUlkczogY2hhbm5lbC5waW5uZWROb3RlSWRzLFxuXHRcdFx0Y29sb3I6IGNoYW5uZWwuY29sb3IsXG5cdFx0XHRpc0FyY2hpdmVkOiBjaGFubmVsLmlzQXJjaGl2ZWQsXG5cdFx0XHR1c2Vyc0NvdW50OiBjaGFubmVsLnVzZXJzQ291bnQsXG5cdFx0XHRub3Rlc0NvdW50OiBjaGFubmVsLm5vdGVzQ291bnQsXG5cdFx0XHRpc1NlbnNpdGl2ZTogY2hhbm5lbC5pc1NlbnNpdGl2ZSxcblx0XHRcdGFsbG93UmVub3RlVG9FeHRlcm5hbDogY2hhbm5lbC5hbGxvd1Jlbm90ZVRvRXh0ZXJuYWwsXG5cblx0XHRcdC4uLihtZSA/IHtcblx0XHRcdFx0aXNGb2xsb3dpbmcsXG5cdFx0XHRcdGlzRmF2b3JpdGVkLFxuXHRcdFx0XHRpc011dGluZyxcblx0XHRcdFx0aGFzVW5yZWFkTm90ZTogZmFsc2UsIC8vIOW+jOaWueS6kuaPm+aAp+OBruOBn+OCgVxuXHRcdFx0fSA6IHt9KSxcblxuXHRcdFx0Li4uKGRldGFpbGVkID8ge1xuXHRcdFx0XHRwaW5uZWROb3RlczogKGF3YWl0IHRoaXMubm90ZUVudGl0eVNlcnZpY2UucGFja01hbnkocGlubmVkTm90ZXMsIG1lKSkuc29ydCgoYSwgYikgPT4gY2hhbm5lbC5waW5uZWROb3RlSWRzLmluZGV4T2YoYS5pZCkgLSBjaGFubmVsLnBpbm5lZE5vdGVJZHMuaW5kZXhPZihiLmlkKSksXG5cdFx0XHR9IDoge30pLFxuXHRcdH07XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIHBhY2tNYW55KFxuXHRcdHNyYzogTWlDaGFubmVsWydpZCddW10gfCBNaUNoYW5uZWxbXSxcblx0XHRtZT86IHsgaWQ6IE1pVXNlclsnaWQnXSB9IHwgbnVsbCB8IHVuZGVmaW5lZCxcblx0XHRkZXRhaWxlZD86IGJvb2xlYW4sXG5cdCk6IFByb21pc2U8UGFja2VkPCdDaGFubmVsJz5bXT4ge1xuXHRcdC8vIElE44Gu44G/44Gu6KaB57Sg44GM44GC44KL5aC05ZCI44CBRELjgYvjgonjgqrjg5bjgrjjgqfjgq/jg4jjgpLlj5blvpfjgZfjgaboo5zjgYZcblx0XHRjb25zdCBjaGFubmVscyA9IHNyYy5maWx0ZXIoaXQgPT4gdHlwZW9mIGl0ID09PSAnb2JqZWN0JykgYXMgTWlDaGFubmVsW107XG5cdFx0Y2hhbm5lbHMucHVzaChcblx0XHRcdC4uLihhd2FpdCB0aGlzLmNoYW5uZWxzUmVwb3NpdG9yeS5maW5kKHtcblx0XHRcdFx0d2hlcmU6IHtcblx0XHRcdFx0XHRpZDogSW4oc3JjLmZpbHRlcihpdCA9PiB0eXBlb2YgaXQgIT09ICdvYmplY3QnKSBhcyBNaUNoYW5uZWxbJ2lkJ11bXSksXG5cdFx0XHRcdH0sXG5cdFx0XHR9KSksXG5cdFx0KTtcblx0XHRjaGFubmVscy5zb3J0KChhLCBiKSA9PiBhLmlkLmxvY2FsZUNvbXBhcmUoYi5pZCkpO1xuXG5cdFx0Y29uc3QgYmFubmVyRmlsZXMgPSBhd2FpdCB0aGlzLmRyaXZlRmlsZXNSZXBvc2l0b3J5XG5cdFx0XHQuZmluZEJ5KHtcblx0XHRcdFx0aWQ6IEluKGNoYW5uZWxzLm1hcChpdCA9PiBpdC5iYW5uZXJJZCkuZmlsdGVyKGl0ID0+IGl0ICE9IG51bGwpKSxcblx0XHRcdH0pXG5cdFx0XHQudGhlbihpdCA9PiBuZXcgTWFwKGl0Lm1hcChpdCA9PiBbaXQuaWQsIGl0XSkpKTtcblxuXHRcdGNvbnN0IGZvbGxvd2luZ3MgPSBtZVxuXHRcdFx0PyBhd2FpdCB0aGlzLmNoYW5uZWxGb2xsb3dpbmdzUmVwb3NpdG9yeVxuXHRcdFx0XHQuZmluZEJ5KHtcblx0XHRcdFx0XHRmb2xsb3dlcklkOiBtZS5pZCxcblx0XHRcdFx0XHRmb2xsb3dlZUlkOiBJbihjaGFubmVscy5tYXAoaXQgPT4gaXQuaWQpKSxcblx0XHRcdFx0fSlcblx0XHRcdFx0LnRoZW4oaXQgPT4gbmV3IFNldChpdC5tYXAoaXQgPT4gaXQuZm9sbG93ZWVJZCkpKVxuXHRcdFx0OiBuZXcgU2V0PE1pQ2hhbm5lbFsnaWQnXT4oKTtcblxuXHRcdGNvbnN0IGZhdm9yaXRlcyA9IG1lXG5cdFx0XHQ/IGF3YWl0IHRoaXMuY2hhbm5lbEZhdm9yaXRlc1JlcG9zaXRvcnlcblx0XHRcdFx0LmZpbmRCeSh7XG5cdFx0XHRcdFx0dXNlcklkOiBtZS5pZCxcblx0XHRcdFx0XHRjaGFubmVsSWQ6IEluKGNoYW5uZWxzLm1hcChpdCA9PiBpdC5pZCkpLFxuXHRcdFx0XHR9KVxuXHRcdFx0XHQudGhlbihpdCA9PiBuZXcgU2V0KGl0Lm1hcChpdCA9PiBpdC5jaGFubmVsSWQpKSlcblx0XHRcdDogbmV3IFNldDxNaUNoYW5uZWxbJ2lkJ10+KCk7XG5cblx0XHRjb25zdCBtdXRpbmcgPSBtZVxuXHRcdFx0PyBhd2FpdCB0aGlzLmNoYW5uZWxNdXRpbmdSZXBvc2l0b3J5XG5cdFx0XHRcdC5maW5kQnkoe1xuXHRcdFx0XHRcdHVzZXJJZDogbWUuaWQsXG5cdFx0XHRcdFx0Y2hhbm5lbElkOiBJbihjaGFubmVscy5tYXAoaXQgPT4gaXQuaWQpKSxcblx0XHRcdFx0fSlcblx0XHRcdFx0LnRoZW4oaXQgPT4gbmV3IFNldChpdC5tYXAoaXQgPT4gaXQuY2hhbm5lbElkKSkpXG5cdFx0XHQ6IG5ldyBTZXQ8TWlDaGFubmVsWydpZCddPigpO1xuXG5cdFx0Y29uc3QgcGlubmVkTm90ZXMgPSBhd2FpdCB0aGlzLm5vdGVzUmVwb3NpdG9yeVxuXHRcdFx0LmZpbmQoe1xuXHRcdFx0XHR3aGVyZToge1xuXHRcdFx0XHRcdGlkOiBJbihjaGFubmVscy5mbGF0TWFwKGl0ID0+IGl0LnBpbm5lZE5vdGVJZHMpKSxcblx0XHRcdFx0fSxcblx0XHRcdH0pXG5cdFx0XHQudGhlbihpdCA9PiBuZXcgTWFwKGl0Lm1hcChpdCA9PiBbaXQuaWQsIGl0XSkpKTtcblxuXHRcdHJldHVybiBQcm9taXNlLmFsbChjaGFubmVscy5tYXAoaXQgPT4gdGhpcy5wYWNrKGl0LCBtZSwgZGV0YWlsZWQsIHtcblx0XHRcdGJhbm5lckZpbGVzLFxuXHRcdFx0Zm9sbG93aW5ncyxcblx0XHRcdGZhdm9yaXRlcyxcblx0XHRcdG11dGluZyxcblx0XHRcdHBpbm5lZE5vdGVzLFxuXHRcdH0pKSk7XG5cdH1cbn1cblxuIl0sIm5hbWVzIjpbIkluamVjdCIsIkluamVjdGFibGUiLCJJbiIsIkRJIiwiYmluZFRoaXMiLCJJZFNlcnZpY2UiLCJEcml2ZUZpbGVFbnRpdHlTZXJ2aWNlIiwiTm90ZUVudGl0eVNlcnZpY2UiLCJDaGFubmVsRW50aXR5U2VydmljZSIsImNoYW5uZWxzUmVwb3NpdG9yeSIsImNoYW5uZWxGb2xsb3dpbmdzUmVwb3NpdG9yeSIsImNoYW5uZWxGYXZvcml0ZXNSZXBvc2l0b3J5IiwiY2hhbm5lbE11dGluZ1JlcG9zaXRvcnkiLCJub3Rlc1JlcG9zaXRvcnkiLCJkcml2ZUZpbGVzUmVwb3NpdG9yeSIsIm5vdGVFbnRpdHlTZXJ2aWNlIiwiZHJpdmVGaWxlRW50aXR5U2VydmljZSIsImlkU2VydmljZSIsInBhY2siLCJzcmMiLCJtZSIsImRldGFpbGVkIiwib3B0cyIsImNoYW5uZWwiLCJmaW5kT25lQnlPckZhaWwiLCJpZCIsImJhbm5lckZpbGUiLCJiYW5uZXJJZCIsImJhbm5lckZpbGVzIiwiZ2V0IiwiaXNGb2xsb3dpbmciLCJpc0Zhdm9yaXRlZCIsImlzTXV0aW5nIiwiZm9sbG93aW5ncyIsImhhcyIsImV4aXN0cyIsIndoZXJlIiwiZm9sbG93ZXJJZCIsImZvbGxvd2VlSWQiLCJmYXZvcml0ZXMiLCJ1c2VySWQiLCJjaGFubmVsSWQiLCJtdXRpbmciLCJwaW5uZWROb3RlcyIsIkFycmF5Iiwib2YiLCJwaW5uZWROb3RlSWRzIiwibGVuZ3RoIiwicHVzaCIsIm1hcCIsIml0IiwiZmlsdGVyIiwiZmluZEJ5IiwiY3JlYXRlZEF0IiwicGFyc2UiLCJkYXRlIiwidG9JU09TdHJpbmciLCJsYXN0Tm90ZWRBdCIsIm5hbWUiLCJkZXNjcmlwdGlvbiIsImJhbm5lclVybCIsImdldFB1YmxpY1VybCIsImNvbG9yIiwiaXNBcmNoaXZlZCIsInVzZXJzQ291bnQiLCJub3Rlc0NvdW50IiwiaXNTZW5zaXRpdmUiLCJhbGxvd1Jlbm90ZVRvRXh0ZXJuYWwiLCJoYXNVbnJlYWROb3RlIiwicGFja01hbnkiLCJzb3J0IiwiYSIsImIiLCJpbmRleE9mIiwiY2hhbm5lbHMiLCJmaW5kIiwibG9jYWxlQ29tcGFyZSIsInRoZW4iLCJNYXAiLCJTZXQiLCJmbGF0TWFwIiwiUHJvbWlzZSIsImFsbCJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxNQUFNLEVBQUVDLFVBQVUsUUFBUSxpQkFBaUI7QUFDcEQsU0FBU0MsRUFBRSxRQUFRLFVBQVU7QUFDN0IsU0FBU0MsRUFBRSxRQUFRLHNCQUFrQjtBQWFyQyxTQUFTQyxRQUFRLFFBQVEsc0JBQWtCO0FBQzNDLFNBQVNDLFNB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