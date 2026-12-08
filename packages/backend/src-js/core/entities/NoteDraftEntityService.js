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
import { ModuleRef } from "@nestjs/core";
import { EntityNotFoundError } from "typeorm";
import { DI } from "../../di-symbols.js";
import { awaitAll } from "../../misc/prelude/await-all.js";
import { bindThis } from "../../decorators.js";
import { DebounceLoader } from "../../misc/loader.js";
export class NoteDraftEntityService {
    moduleRef;
    noteDraftsRepository;
    channelsRepository;
    userEntityService;
    driveFileEntityService;
    idService;
    noteEntityService;
    noteDraftLoader = new DebounceLoader(this.findNoteDraftOrFail);
    constructor(moduleRef, noteDraftsRepository, channelsRepository){
        this.moduleRef = moduleRef;
        this.noteDraftsRepository = noteDraftsRepository;
        this.channelsRepository = channelsRepository;
    }
    onModuleInit() {
        this.userEntityService = this.moduleRef.get('UserEntityService');
        this.driveFileEntityService = this.moduleRef.get('DriveFileEntityService');
        this.idService = this.moduleRef.get('IdService');
        this.noteEntityService = this.moduleRef.get('NoteEntityService');
    }
    async packAttachedFiles(fileIds, packedFiles) {
        const missingIds = [];
        for (const id of fileIds){
            if (!packedFiles.has(id)) missingIds.push(id);
        }
        if (missingIds.length) {
            const additionalMap = await this.driveFileEntityService.packManyByIdsMap(missingIds);
            for (const [k, v] of additionalMap){
                packedFiles.set(k, v);
            }
        }
        return fileIds.map((id)=>packedFiles.get(id)).filter((x)=>x != null);
    }
    async pack(src, me, options) {
        const opts = Object.assign({
            detail: true
        }, options);
        const noteDraft = typeof src === 'object' ? src : await this.noteDraftLoader.load(src);
        const text = noteDraft.text;
        const channel = noteDraft.channelId ? noteDraft.channel ? noteDraft.channel : await this.channelsRepository.findOneBy({
            id: noteDraft.channelId
        }) : null;
        const packedFiles = options?._hint_?.packedFiles;
        const packedUsers = options?._hint_?.packedUsers;
        async function nullIfEntityNotFound(promise) {
            try {
                return await promise;
            } catch (err) {
                if (err instanceof EntityNotFoundError) {
                    return null;
                }
                throw err;
            }
        }
        const packed = await awaitAll({
            id: noteDraft.id,
            createdAt: this.idService.parse(noteDraft.id).date.toISOString(),
            scheduledAt: noteDraft.scheduledAt?.getTime() ?? null,
            isActuallyScheduled: noteDraft.isActuallyScheduled,
            userId: noteDraft.userId,
            user: packedUsers?.get(noteDraft.userId) ?? this.userEntityService.pack(noteDraft.user ?? noteDraft.userId, me),
            text: text,
            cw: noteDraft.cw,
            visibility: noteDraft.visibility,
            localOnly: noteDraft.localOnly,
            reactionAcceptance: noteDraft.reactionAcceptance,
            visibleUserIds: noteDraft.visibleUserIds,
            hashtag: noteDraft.hashtag,
            fileIds: noteDraft.fileIds,
            files: packedFiles != null ? this.packAttachedFiles(noteDraft.fileIds, packedFiles) : this.driveFileEntityService.packManyByIds(noteDraft.fileIds),
            replyId: noteDraft.replyId,
            renoteId: noteDraft.renoteId,
            channelId: noteDraft.channelId,
            channel: channel ? {
                id: channel.id,
                name: channel.name,
                color: channel.color,
                isSensitive: channel.isSensitive,
                allowRenoteToExternal: channel.allowRenoteToExternal,
                userId: channel.userId
            } : undefined,
            poll: noteDraft.hasPoll ? {
                choices: noteDraft.pollChoices,
                multiple: noteDraft.pollMultiple,
                expiresAt: noteDraft.pollExpiresAt?.toISOString(),
                expiredAfter: noteDraft.pollExpiredAfter
            } : null,
            ...opts.detail ? {
                reply: noteDraft.replyId ? nullIfEntityNotFound(this.noteEntityService.pack(noteDraft.replyId, me, {
                    detail: false,
                    skipHide: opts.skipHide
                })) : undefined,
                renote: noteDraft.renoteId ? nullIfEntityNotFound(this.noteEntityService.pack(noteDraft.renoteId, me, {
                    detail: true,
                    skipHide: opts.skipHide
                })) : undefined
            } : {}
        });
        return packed;
    }
    async packMany(noteDrafts, me, options) {
        if (noteDrafts.length === 0) return [];
        // TODO: 本当は renote とか reply がないのに renoteId とか replyId があったらここで解決しておく
        const fileIds = noteDrafts.map((n)=>[
                n.fileIds,
                n.renote?.fileIds,
                n.reply?.fileIds
            ]).flat(2).filter((x)=>x != null);
        const packedFiles = fileIds.length > 0 ? await this.driveFileEntityService.packManyByIdsMap(fileIds) : new Map();
        const users = [
            ...noteDrafts.map(({ user, userId })=>user ?? userId)
        ];
        const packedUsers = await this.userEntityService.packMany(users, me).then((users)=>new Map(users.map((u)=>[
                    u.id,
                    u
                ])));
        return await Promise.all(noteDrafts.map((n)=>this.pack(n, me, {
                ...options,
                _hint_: {
                    packedFiles,
                    packedUsers
                }
            })));
    }
    findNoteDraftOrFail(id) {
        return this.noteDraftsRepository.findOneOrFail({
            where: {
                id
            },
            relations: [
                'user'
            ]
        });
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        typeof Map === "undefined" ? Object : Map
    ]),
    _ts_metadata("design:returntype", Promise)
], NoteDraftEntityService.prototype, "packAttachedFiles", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        Object,
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], NoteDraftEntityService.prototype, "pack", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Array,
        Object,
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], NoteDraftEntityService.prototype, "packMany", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        String
    ]),
    _ts_metadata("design:returntype", typeof Promise === "undefined" ? Object : Promise)
], NoteDraftEntityService.prototype, "findNoteDraftOrFail", null);
NoteDraftEntityService = _ts_decorate([
    Injectable(),
    _ts_param(1, Inject(DI.noteDraftsRepository)),
    _ts_param(2, Inject(DI.channelsRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof ModuleRef === "undefined" ? Object : ModuleRef,
        typeof NoteDraftsRepository === "undefined" ? Object : NoteDraftsRepository,
        typeof ChannelsRepository === "undefined" ? Object : ChannelsRepository
    ])
], NoteDraftEntityService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uL3NyYy9jb3JlL2VudGl0aWVzL05vdGVEcmFmdEVudGl0eVNlcnZpY2UudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEluamVjdCwgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB7IE1vZHVsZVJlZiB9IGZyb20gJ0BuZXN0anMvY29yZSc7XG5pbXBvcnQgeyBFbnRpdHlOb3RGb3VuZEVycm9yIH0gZnJvbSAndHlwZW9ybSc7XG5pbXBvcnQgeyBESSB9IGZyb20gJ0AvZGktc3ltYm9scy5qcyc7XG5pbXBvcnQgdHlwZSB7IFBhY2tlZCB9IGZyb20gJ0AvbWlzYy9qc29uLXNjaGVtYS5qcyc7XG5pbXBvcnQgeyBhd2FpdEFsbCB9IGZyb20gJ0AvbWlzYy9wcmVsdWRlL2F3YWl0LWFsbC5qcyc7XG5pbXBvcnQgdHlwZSB7IE1pVXNlciwgTWlOb3RlLCBNaU5vdGVEcmFmdCB9IGZyb20gJ0AvbW9kZWxzL18uanMnO1xuaW1wb3J0IHR5cGUgeyBOb3RlRHJhZnRzUmVwb3NpdG9yeSwgQ2hhbm5lbHNSZXBvc2l0b3J5IH0gZnJvbSAnQC9tb2RlbHMvXy5qcyc7XG5pbXBvcnQgeyBiaW5kVGhpcyB9IGZyb20gJ0AvZGVjb3JhdG9ycy5qcyc7XG5pbXBvcnQgeyBEZWJvdW5jZUxvYWRlciB9IGZyb20gJ0AvbWlzYy9sb2FkZXIuanMnO1xuaW1wb3J0IHsgSWRTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL0lkU2VydmljZS5qcyc7XG5pbXBvcnQgdHlwZSB7IE9uTW9kdWxlSW5pdCB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB0eXBlIHsgVXNlckVudGl0eVNlcnZpY2UgfSBmcm9tICcuL1VzZXJFbnRpdHlTZXJ2aWNlLmpzJztcbmltcG9ydCB0eXBlIHsgRHJpdmVGaWxlRW50aXR5U2VydmljZSB9IGZyb20gJy4vRHJpdmVGaWxlRW50aXR5U2VydmljZS5qcyc7XG5pbXBvcnQgdHlwZSB7IE5vdGVFbnRpdHlTZXJ2aWNlIH0gZnJvbSAnLi9Ob3RlRW50aXR5U2VydmljZS5qcyc7XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBjbGFzcyBOb3RlRHJhZnRFbnRpdHlTZXJ2aWNlIGltcGxlbWVudHMgT25Nb2R1bGVJbml0IHtcblx0cHJpdmF0ZSB1c2VyRW50aXR5U2VydmljZTogVXNlckVudGl0eVNlcnZpY2U7XG5cdHByaXZhdGUgZHJpdmVGaWxlRW50aXR5U2VydmljZTogRHJpdmVGaWxlRW50aXR5U2VydmljZTtcblx0cHJpdmF0ZSBpZFNlcnZpY2U6IElkU2VydmljZTtcblx0cHJpdmF0ZSBub3RlRW50aXR5U2VydmljZTogTm90ZUVudGl0eVNlcnZpY2U7XG5cdHByaXZhdGUgbm90ZURyYWZ0TG9hZGVyID0gbmV3IERlYm91bmNlTG9hZGVyKHRoaXMuZmluZE5vdGVEcmFmdE9yRmFpbCk7XG5cblx0Y29uc3RydWN0b3IoXG5cdFx0cHJpdmF0ZSBtb2R1bGVSZWY6IE1vZHVsZVJlZixcblxuXHRcdEBJbmplY3QoREkubm90ZURyYWZ0c1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSBub3RlRHJhZnRzUmVwb3NpdG9yeTogTm90ZURyYWZ0c1JlcG9zaXRvcnksXG5cblx0XHRASW5qZWN0KERJLmNoYW5uZWxzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIGNoYW5uZWxzUmVwb3NpdG9yeTogQ2hhbm5lbHNSZXBvc2l0b3J5LFxuXHQpIHtcblx0fVxuXG5cdG9uTW9kdWxlSW5pdCgpIHtcblx0XHR0aGlzLnVzZXJFbnRpdHlTZXJ2aWNlID0gdGhpcy5tb2R1bGVSZWYuZ2V0KCdVc2VyRW50aXR5U2VydmljZScpO1xuXHRcdHRoaXMuZHJpdmVGaWxlRW50aXR5U2VydmljZSA9IHRoaXMubW9kdWxlUmVmLmdldCgnRHJpdmVGaWxlRW50aXR5U2VydmljZScpO1xuXHRcdHRoaXMuaWRTZXJ2aWNlID0gdGhpcy5tb2R1bGVSZWYuZ2V0KCdJZFNlcnZpY2UnKTtcblx0XHR0aGlzLm5vdGVFbnRpdHlTZXJ2aWNlID0gdGhpcy5tb2R1bGVSZWYuZ2V0KCdOb3RlRW50aXR5U2VydmljZScpO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyBwYWNrQXR0YWNoZWRGaWxlcyhmaWxlSWRzOiBNaU5vdGVbJ2ZpbGVJZHMnXSwgcGFja2VkRmlsZXM6IE1hcDxNaU5vdGVbJ2ZpbGVJZHMnXVtudW1iZXJdLCBQYWNrZWQ8J0RyaXZlRmlsZSc+IHwgbnVsbD4pOiBQcm9taXNlPFBhY2tlZDwnRHJpdmVGaWxlJz5bXT4ge1xuXHRcdGNvbnN0IG1pc3NpbmdJZHMgPSBbXTtcblx0XHRmb3IgKGNvbnN0IGlkIG9mIGZpbGVJZHMpIHtcblx0XHRcdGlmICghcGFja2VkRmlsZXMuaGFzKGlkKSkgbWlzc2luZ0lkcy5wdXNoKGlkKTtcblx0XHR9XG5cdFx0aWYgKG1pc3NpbmdJZHMubGVuZ3RoKSB7XG5cdFx0XHRjb25zdCBhZGRpdGlvbmFsTWFwID0gYXdhaXQgdGhpcy5kcml2ZUZpbGVFbnRpdHlTZXJ2aWNlLnBhY2tNYW55QnlJZHNNYXAobWlzc2luZ0lkcyk7XG5cdFx0XHRmb3IgKGNvbnN0IFtrLCB2XSBvZiBhZGRpdGlvbmFsTWFwKSB7XG5cdFx0XHRcdHBhY2tlZEZpbGVzLnNldChrLCB2KTtcblx0XHRcdH1cblx0XHR9XG5cdFx0cmV0dXJuIGZpbGVJZHMubWFwKGlkID0+IHBhY2tlZEZpbGVzLmdldChpZCkpLmZpbHRlcih4ID0+IHggIT0gbnVsbCk7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIHBhY2soXG5cdFx0c3JjOiBNaU5vdGVEcmFmdFsnaWQnXSB8IE1pTm90ZURyYWZ0LFxuXHRcdG1lPzogeyBpZDogTWlVc2VyWydpZCddIH0gfCBudWxsIHwgdW5kZWZpbmVkLFxuXHRcdG9wdGlvbnM/OiB7XG5cdFx0XHRkZXRhaWw/OiBib29sZWFuO1xuXHRcdFx0c2tpcEhpZGU/OiBib29sZWFuO1xuXHRcdFx0d2l0aFJlYWN0aW9uQW5kVXNlclBhaXJDYWNoZT86IGJvb2xlYW47XG5cdFx0XHRfaGludF8/OiB7XG5cdFx0XHRcdHBhY2tlZEZpbGVzOiBNYXA8TWlOb3RlWydmaWxlSWRzJ11bbnVtYmVyXSwgUGFja2VkPCdEcml2ZUZpbGUnPiB8IG51bGw+O1xuXHRcdFx0XHRwYWNrZWRVc2VyczogTWFwPE1pVXNlclsnaWQnXSwgUGFja2VkPCdVc2VyTGl0ZSc+PlxuXHRcdFx0fTtcblx0XHR9LFxuXHQpOiBQcm9taXNlPFBhY2tlZDwnTm90ZURyYWZ0Jz4+IHtcblx0XHRjb25zdCBvcHRzID0gT2JqZWN0LmFzc2lnbih7XG5cdFx0XHRkZXRhaWw6IHRydWUsXG5cdFx0fSwgb3B0aW9ucyk7XG5cblx0XHRjb25zdCBub3RlRHJhZnQgPSB0eXBlb2Ygc3JjID09PSAnb2JqZWN0JyA/IHNyYyA6IGF3YWl0IHRoaXMubm90ZURyYWZ0TG9hZGVyLmxvYWQoc3JjKTtcblxuXHRcdGNvbnN0IHRleHQgPSBub3RlRHJhZnQudGV4dDtcblxuXHRcdGNvbnN0IGNoYW5uZWwgPSBub3RlRHJhZnQuY2hhbm5lbElkXG5cdFx0XHQ/IG5vdGVEcmFmdC5jaGFubmVsXG5cdFx0XHRcdD8gbm90ZURyYWZ0LmNoYW5uZWxcblx0XHRcdFx0OiBhd2FpdCB0aGlzLmNoYW5uZWxzUmVwb3NpdG9yeS5maW5kT25lQnkoeyBpZDogbm90ZURyYWZ0LmNoYW5uZWxJZCB9KVxuXHRcdFx0OiBudWxsO1xuXG5cdFx0Y29uc3QgcGFja2VkRmlsZXMgPSBvcHRpb25zPy5faGludF8/LnBhY2tlZEZpbGVzO1xuXHRcdGNvbnN0IHBhY2tlZFVzZXJzID0gb3B0aW9ucz8uX2hpbnRfPy5wYWNrZWRVc2VycztcblxuXHRcdGFzeW5jIGZ1bmN0aW9uIG51bGxJZkVudGl0eU5vdEZvdW5kPFQ+KHByb21pc2U6IFByb21pc2U8VD4pOiBQcm9taXNlPFQgfCBudWxsPiB7XG5cdFx0XHR0cnkge1xuXHRcdFx0XHRyZXR1cm4gYXdhaXQgcHJvbWlzZTtcblx0XHRcdH0gY2F0Y2ggKGVycikge1xuXHRcdFx0XHRpZiAoZXJyIGluc3RhbmNlb2YgRW50aXR5Tm90Rm91bmRFcnJvcikge1xuXHRcdFx0XHRcdHJldHVybiBudWxsO1xuXHRcdFx0XHR9XG5cdFx0XHRcdHRocm93IGVycjtcblx0XHRcdH1cblx0XHR9XG5cblx0XHRjb25zdCBwYWNrZWQ6IFBhY2tlZDwnTm90ZURyYWZ0Jz4gPSBhd2FpdCBhd2FpdEFsbCh7XG5cdFx0XHRpZDogbm90ZURyYWZ0LmlkLFxuXHRcdFx0Y3JlYXRlZEF0OiB0aGlzLmlkU2VydmljZS5wYXJzZShub3RlRHJhZnQuaWQpLmRhdGUudG9JU09TdHJpbmcoKSxcblx0XHRcdHNjaGVkdWxlZEF0OiBub3RlRHJhZnQuc2NoZWR1bGVkQXQ/LmdldFRpbWUoKSA/PyBudWxsLFxuXHRcdFx0aXNBY3R1YWxseVNjaGVkdWxlZDogbm90ZURyYWZ0LmlzQWN0dWFsbHlTY2hlZHVsZWQsXG5cdFx0XHR1c2VySWQ6IG5vdGVEcmFmdC51c2VySWQsXG5cdFx0XHR1c2VyOiBwYWNrZWRVc2Vycz8uZ2V0KG5vdGVEcmFmdC51c2VySWQpID8/IHRoaXMudXNlckVudGl0eVNlcnZpY2UucGFjayhub3RlRHJhZnQudXNlciA/PyBub3RlRHJhZnQudXNlcklkLCBtZSksXG5cdFx0XHR0ZXh0OiB0ZXh0LFxuXHRcdFx0Y3c6IG5vdGVEcmFmdC5jdyxcblx0XHRcdHZpc2liaWxpdHk6IG5vdGVEcmFmdC52aXNpYmlsaXR5LFxuXHRcdFx0bG9jYWxPbmx5OiBub3RlRHJhZnQubG9jYWxPbmx5LFxuXHRcdFx0cmVhY3Rpb25BY2NlcHRhbmNlOiBub3RlRHJhZnQucmVhY3Rpb25BY2NlcHRhbmNlLFxuXHRcdFx0dmlzaWJsZVVzZXJJZHM6IG5vdGVEcmFmdC52aXNpYmxlVXNlcklkcyxcblx0XHRcdGhhc2h0YWc6IG5vdGVEcmFmdC5oYXNodGFnLFxuXHRcdFx0ZmlsZUlkczogbm90ZURyYWZ0LmZpbGVJZHMsXG5cdFx0XHRmaWxlczogcGFja2VkRmlsZXMgIT0gbnVsbCA/IHRoaXMucGFja0F0dGFjaGVkRmlsZXMobm90ZURyYWZ0LmZpbGVJZHMsIHBhY2tlZEZpbGVzKSA6IHRoaXMuZHJpdmVGaWxlRW50aXR5U2VydmljZS5wYWNrTWFueUJ5SWRzKG5vdGVEcmFmdC5maWxlSWRzKSxcblx0XHRcdHJlcGx5SWQ6IG5vdGVEcmFmdC5yZXBseUlkLFxuXHRcdFx0cmVub3RlSWQ6IG5vdGVEcmFmdC5yZW5vdGVJZCxcblx0XHRcdGNoYW5uZWxJZDogbm90ZURyYWZ0LmNoYW5uZWxJZCxcblx0XHRcdGNoYW5uZWw6IGNoYW5uZWwgPyB7XG5cdFx0XHRcdGlkOiBjaGFubmVsLmlkLFxuXHRcdFx0XHRuYW1lOiBjaGFubmVsLm5hbWUsXG5cdFx0XHRcdGNvbG9yOiBjaGFubmVsLmNvbG9yLFxuXHRcdFx0XHRpc1NlbnNpdGl2ZTogY2hhbm5lbC5pc1NlbnNpdGl2ZSxcblx0XHRcdFx0YWxsb3dSZW5vdGVUb0V4dGVybmFsOiBjaGFubmVsLmFsbG93UmVub3RlVG9FeHRlcm5hbCxcblx0XHRcdFx0dXNlcklkOiBjaGFubmVsLnVzZXJJZCxcblx0XHRcdH0gOiB1bmRlZmluZWQsXG5cdFx0XHRwb2xsOiBub3RlRHJhZnQuaGFzUG9sbCA/IHtcblx0XHRcdFx0Y2hvaWNlczogbm90ZURyYWZ0LnBvbGxDaG9pY2VzLFxuXHRcdFx0XHRtdWx0aXBsZTogbm90ZURyYWZ0LnBvbGxNdWx0aXBsZSxcblx0XHRcdFx0ZXhwaXJlc0F0OiBub3RlRHJhZnQucG9sbEV4cGlyZXNBdD8udG9JU09TdHJpbmcoKSxcblx0XHRcdFx0ZXhwaXJlZEFmdGVyOiBub3RlRHJhZnQucG9sbEV4cGlyZWRBZnRlcixcblx0XHRcdH0gOiBudWxsLFxuXG5cdFx0XHQuLi4ob3B0cy5kZXRhaWwgPyB7XG5cdFx0XHRcdHJlcGx5OiBub3RlRHJhZnQucmVwbHlJZCA/IG51bGxJZkVudGl0eU5vdEZvdW5kKHRoaXMubm90ZUVudGl0eVNlcnZpY2UucGFjayhub3RlRHJhZnQucmVwbHlJZCwgbWUsIHtcblx0XHRcdFx0XHRkZXRhaWw6IGZhbHNlLFxuXHRcdFx0XHRcdHNraXBIaWRlOiBvcHRzLnNraXBIaWRlLFxuXHRcdFx0XHR9KSkgOiB1bmRlZmluZWQsXG5cblx0XHRcdFx0cmVub3RlOiBub3RlRHJhZnQucmVub3RlSWQgPyBudWxsSWZFbnRpdHlOb3RGb3VuZCh0aGlzLm5vdGVFbnRpdHlTZXJ2aWNlLnBhY2sobm90ZURyYWZ0LnJlbm90ZUlkLCBtZSwge1xuXHRcdFx0XHRcdGRldGFpbDogdHJ1ZSxcblx0XHRcdFx0XHRza2lwSGlkZTogb3B0cy5za2lwSGlkZSxcblx0XHRcdFx0fSkpIDogdW5kZWZpbmVkLFxuXHRcdFx0fSA6IHt9ICksXG5cdFx0fSk7XG5cblx0XHRyZXR1cm4gcGFja2VkO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyBwYWNrTWFueShcblx0XHRub3RlRHJhZnRzOiBNaU5vdGVEcmFmdFtdLFxuXHRcdG1lPzogeyBpZDogTWlVc2VyWydpZCddIH0gfCBudWxsIHwgdW5kZWZpbmVkLFxuXHRcdG9wdGlvbnM/OiB7XG5cdFx0XHRkZXRhaWw/OiBib29sZWFuO1xuXHRcdH0sXG5cdCkge1xuXHRcdGlmIChub3RlRHJhZnRzLmxlbmd0aCA9PT0gMCkgcmV0dXJuIFtdO1xuXG5cdFx0Ly8gVE9ETzog5pys5b2T44GvIHJlbm90ZSDjgajjgYsgcmVwbHkg44GM44Gq44GE44Gu44GrIHJlbm90ZUlkIOOBqOOBiyByZXBseUlkIOOBjOOBguOBo+OBn+OCieOBk+OBk+OBp+ino+axuuOBl+OBpuOBiuOBj1xuXHRcdGNvbnN0IGZpbGVJZHMgPSBub3RlRHJhZnRzLm1hcChuID0+IFtuLmZpbGVJZHMsIG4ucmVub3RlPy5maWxlSWRzLCBuLnJlcGx5Py5maWxlSWRzXSkuZmxhdCgyKS5maWx0ZXIoeCA9PiB4ICE9IG51bGwpO1xuXHRcdGNvbnN0IHBhY2tlZEZpbGVzID0gZmlsZUlkcy5sZW5ndGggPiAwID8gYXdhaXQgdGhpcy5kcml2ZUZpbGVFbnRpdHlTZXJ2aWNlLnBhY2tNYW55QnlJZHNNYXAoZmlsZUlkcykgOiBuZXcgTWFwKCk7XG5cdFx0Y29uc3QgdXNlcnMgPSBbXG5cdFx0XHQuLi5ub3RlRHJhZnRzLm1hcCgoeyB1c2VyLCB1c2VySWQgfSkgPT4gdXNlciA/PyB1c2VySWQpLFxuXHRcdF07XG5cdFx0Y29uc3QgcGFja2VkVXNlcnMgPSBhd2FpdCB0aGlzLnVzZXJFbnRpdHlTZXJ2aWNlLnBhY2tNYW55KHVzZXJzLCBtZSlcblx0XHRcdC50aGVuKHVzZXJzID0+IG5ldyBNYXAodXNlcnMubWFwKHUgPT4gW3UuaWQsIHVdKSkpO1xuXG5cdFx0cmV0dXJuIGF3YWl0IFByb21pc2UuYWxsKG5vdGVEcmFmdHMubWFwKG4gPT4gdGhpcy5wYWNrKG4sIG1lLCB7XG5cdFx0XHQuLi5vcHRpb25zLFxuXHRcdFx0X2hpbnRfOiB7XG5cdFx0XHRcdHBhY2tlZEZpbGVzLFxuXHRcdFx0XHRwYWNrZWRVc2Vycyxcblx0XHRcdH0sXG5cdFx0fSkpKTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwcml2YXRlIGZpbmROb3RlRHJhZnRPckZhaWwoaWQ6IHN0cmluZyk6IFByb21pc2U8TWlOb3RlRHJhZnQ+IHtcblx0XHRyZXR1cm4gdGhpcy5ub3RlRHJhZnRzUmVwb3NpdG9yeS5maW5kT25lT3JGYWlsKHtcblx0XHRcdHdoZXJlOiB7IGlkIH0sXG5cdFx0XHRyZWxhdGlvbnM6IFsndXNlciddLFxuXHRcdH0pO1xuXHR9XG59XG4iXSwibmFtZXMiOlsiSW5qZWN0IiwiSW5qZWN0YWJsZSIsIk1vZHVsZVJlZiIsIkVudGl0eU5vdEZvdW5kRXJyb3IiLCJESSIsImF3YWl0QWxsIiwiYmluZFRoaXMiLCJEZWJvdW5jZUxvYWRlciIsIk5vdGVEcmFmdEVudGl0eVNlcnZpY2UiLCJ1c2VyRW50aXR5U2VydmljZSIsImRyaXZlRmlsZUVudGl0eVNlcnZpY2UiLCJpZFNlcnZpY2UiLCJub3RlRW50aXR5U2VydmljZSIsIm5vdGVEcmFmdExvYWRlciIsImZpbmROb3RlRHJhZnRPckZhaWwiLCJtb2R1bGVSZWYiLCJub3RlRHJhZnRzUmVwb3NpdG9yeSIsImNoYW5uZWxzUmVwb3NpdG9yeSIsIm9uTW9kdWxlSW5pdCIsImdldCIsInBhY2tBdHRhY2hlZEZpbGVzIiwiZmlsZUlkcyIsInBhY2tlZEZpbGVzIiwibWlzc2luZ0lkcyIsImlkIiwiaGFzIiwicHVzaCIsImxlbmd0aCIsImFkZGl0aW9uYWxNYXAiLCJwYWNrTWFueUJ5SWRzTWFwIiwiayIsInYiLCJzZXQiLCJtYXAiLCJmaWx0ZXIiLCJ4IiwicGFjayIsInNyYyIsIm1lIiwib3B0aW9ucyIsIm9wdHMiLCJPYmplY3QiLCJhc3NpZ24iLCJkZXRhaWwiLCJub3RlRHJhZnQiLCJsb2FkIiwidGV4dCIsImNoYW5uZWwiLCJjaGFubmVsSWQiLCJmaW5kT25lQnkiLCJfaGludF8iLCJwYWNrZWRVc2VycyIsIm51bGxJZkVudGl0eU5vdEZvdW5kIiwicHJvbWlzZSIsImVyciIsInBhY2tlZCIsImNyZWF0ZWRBdCIsInBhcnNlIiwiZGF0ZSIsInRvSVNPU3RyaW5nIiwic2NoZWR1bGVkQXQiLCJnZXRUaW1lIiwiaXNBY3R1YWxseVNjaGVkdWxlZCIsInVzZXJJZCIsInVzZXIiLCJjdyIsInZpc2liaWxpdHkiLCJsb2NhbE9ubHkiLCJyZWFjdGlvbkFjY2VwdGFuY2UiLCJ2aXNpYmxlVXNlcklkcyIsImhhc2h0YWciLCJmaWxlcyIsInBhY2tNYW55QnlJZHMiLCJyZXBseUlkIiwicmVub3RlSWQiLCJuYW1lIiwiY29sb3IiLCJpc1NlbnNpdGl2ZSIsImFsbG93UmVub3RlVG9FeHRlcm5hbCIsInVuZGVmaW5lZCIsInBvbGwiLCJoYXNQb2xsIiwiY2hvaWNlcyIsInBvbGxDaG9pY2VzIiwibXVsdGlwbGUiLCJwb2xsTXVsdGlwbGUiLCJleHBpcmVzQXQiLCJwb2xsRXhwaXJlc0F0IiwiZXhwaXJlZEFmdGVyIiwicG9sbEV4cGlyZWRBZnRlciIsInJlcGx5Iiwic2tpcEhpZGUiLCJyZW5vdGUiLCJwYWNrTWFueSIsIm5vdGVEcmFmdHMiLCJuIiwiZmxhdCIsIk1hcCIsInVzZXJzIiwidGhlbiIsInUiLCJQcm9taXNlIiwiYWxsIiwiZmluZE9uZU9yRmFpbCIsIndoZXJlIiwicmVsYXRpb25zIl0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLE1BQU0sRUFBRUMsVUFBVSxRQUFRLGlCQUFpQjtBQUNwRCxTQUFTQyxTQUFTLFFBQVEsZUFBZTtBQUN6QyxTQUFTQyxtQkFBbUIsUUFBUSxVQUFVO0FBQzlDLFNBQVNDLEVBQUUsUUFBUSxzQkFBa0I7QUFFckMsU0FBU0MsUUFBUSxRQUFRLGtDQUE4QjtBQUd2RCxTQUFTQyxRQUFRLFFBQVEsc0JBQWtCO0FBQzNDLFNBQVNDLGNBQWMsUUFBUSx1QkFBbUI7QUFRbEQsT0FBTyxNQUFNQzs7OztJQUNKQyxrQkFBcUM7SUFDckNDLHVCQUErQztJQUMvQ0MsVUFBcUI7SUFDckJDLGtCQUFxQztJQUNyQ0Msa0JBQWtCLElBQUlOLGVBQWUsSUFBSSxDQUFDTyxtQkFBbUIsRUFBRTtJQUV2RSxZQUNDLEFBQVFDLFNBQW9CLEVBRTVCLEFBQ1FDLG9CQUEwQyxFQUVsRCxBQUNRQyxrQkFBc0MsQ0FDN0M7YUFQT0YsWUFBQUE7YUFHQUMsdUJBQUFBO2FBR0FDLHFCQUFBQTtJQUVUO0lBRUFDLGVBQWU7UUFDZCxJQUFJLENBQUNULGlCQUFpQixHQUFHLElBQUksQ0FBQ00sU0FBUyxDQUFDSSxHQUFHLENBQUM7UUFDNUMsSUFBSSxDQUFDVCxzQkFBc0IsR0FBRyxJQUFJLENBQUNLLFNBQVMsQ0FBQ0ksR0FBRyxDQUFDO1FBQ2pELElBQUksQ0FBQ1IsU0FBUyxHQUFHLElBQUksQ0FBQ0ksU0FBUyxDQUFDSSxHQUFHLENBQUM7UUFDcEMsSUFBSSxDQUFDUCxpQkFBaUIsR0FBRyxJQUFJLENBQUNHLFNBQVMsQ0FBQ0ksR0FBRyxDQUFDO0lBQzdDO0lBRUEsTUFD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