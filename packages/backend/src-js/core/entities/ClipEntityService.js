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
import { DI } from "../../di-symbols.js";
import { awaitAll } from "../../misc/prelude/await-all.js";
import { bindThis } from "../../decorators.js";
import { IdService } from "../IdService.js";
import { UserEntityService } from "./UserEntityService.js";
export class ClipEntityService {
    clipsRepository;
    clipNotesRepository;
    clipFavoritesRepository;
    userEntityService;
    idService;
    constructor(clipsRepository, clipNotesRepository, clipFavoritesRepository, userEntityService, idService){
        this.clipsRepository = clipsRepository;
        this.clipNotesRepository = clipNotesRepository;
        this.clipFavoritesRepository = clipFavoritesRepository;
        this.userEntityService = userEntityService;
        this.idService = idService;
    }
    async pack(src, me, hint) {
        const meId = me ? me.id : null;
        const clip = typeof src === 'object' ? src : await this.clipsRepository.findOneByOrFail({
            id: src
        });
        return await awaitAll({
            id: clip.id,
            createdAt: this.idService.parse(clip.id).date.toISOString(),
            lastClippedAt: clip.lastClippedAt ? clip.lastClippedAt.toISOString() : null,
            userId: clip.userId,
            user: hint?.packedUser ?? this.userEntityService.pack(clip.user ?? clip.userId),
            name: clip.name,
            description: clip.description,
            isPublic: clip.isPublic,
            favoritedCount: await this.clipFavoritesRepository.countBy({
                clipId: clip.id
            }),
            isFavorited: meId ? await this.clipFavoritesRepository.exists({
                where: {
                    clipId: clip.id,
                    userId: meId
                }
            }) : undefined,
            notesCount: meId === clip.userId ? await this.clipNotesRepository.countBy({
                clipId: clip.id
            }) : undefined
        });
    }
    async packMany(clips, me) {
        const _users = clips.map(({ user, userId })=>user ?? userId);
        const _userMap = await this.userEntityService.packMany(_users, me).then((users)=>new Map(users.map((u)=>[
                    u.id,
                    u
                ])));
        return Promise.all(clips.map((clip)=>this.pack(clip, me, {
                packedUser: _userMap.get(clip.userId)
            })));
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        Object,
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], ClipEntityService.prototype, "pack", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Array,
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], ClipEntityService.prototype, "packMany", null);
ClipEntityService = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.clipsRepository)),
    _ts_param(1, Inject(DI.clipNotesRepository)),
    _ts_param(2, Inject(DI.clipFavoritesRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof ClipsRepository === "undefined" ? Object : ClipsRepository,
        typeof ClipNotesRepository === "undefined" ? Object : ClipNotesRepository,
        typeof ClipFavoritesRepository === "undefined" ? Object : ClipFavoritesRepository,
        typeof UserEntityService === "undefined" ? Object : UserEntityService,
        typeof IdService === "undefined" ? Object : IdService
    ])
], ClipEntityService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uL3NyYy9jb3JlL2VudGl0aWVzL0NsaXBFbnRpdHlTZXJ2aWNlLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBJbmplY3QsIEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgeyBESSB9IGZyb20gJ0AvZGktc3ltYm9scy5qcyc7XG5pbXBvcnQgdHlwZSB7IENsaXBOb3Rlc1JlcG9zaXRvcnksIENsaXBGYXZvcml0ZXNSZXBvc2l0b3J5LCBDbGlwc1JlcG9zaXRvcnksIE1pVXNlciB9IGZyb20gJ0AvbW9kZWxzL18uanMnO1xuaW1wb3J0IHsgYXdhaXRBbGwgfSBmcm9tICdAL21pc2MvcHJlbHVkZS9hd2FpdC1hbGwuanMnO1xuaW1wb3J0IHR5cGUgeyBQYWNrZWQgfSBmcm9tICdAL21pc2MvanNvbi1zY2hlbWEuanMnO1xuaW1wb3J0IHR5cGUgeyB9IGZyb20gJ0AvbW9kZWxzL0Jsb2NraW5nLmpzJztcbmltcG9ydCB0eXBlIHsgTWlDbGlwIH0gZnJvbSAnQC9tb2RlbHMvQ2xpcC5qcyc7XG5pbXBvcnQgeyBiaW5kVGhpcyB9IGZyb20gJ0AvZGVjb3JhdG9ycy5qcyc7XG5pbXBvcnQgeyBJZFNlcnZpY2UgfSBmcm9tICdAL2NvcmUvSWRTZXJ2aWNlLmpzJztcbmltcG9ydCB7IFVzZXJFbnRpdHlTZXJ2aWNlIH0gZnJvbSAnLi9Vc2VyRW50aXR5U2VydmljZS5qcyc7XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBjbGFzcyBDbGlwRW50aXR5U2VydmljZSB7XG5cdGNvbnN0cnVjdG9yKFxuXHRcdEBJbmplY3QoREkuY2xpcHNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgY2xpcHNSZXBvc2l0b3J5OiBDbGlwc1JlcG9zaXRvcnksXG5cblx0XHRASW5qZWN0KERJLmNsaXBOb3Rlc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSBjbGlwTm90ZXNSZXBvc2l0b3J5OiBDbGlwTm90ZXNSZXBvc2l0b3J5LFxuXG5cdFx0QEluamVjdChESS5jbGlwRmF2b3JpdGVzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIGNsaXBGYXZvcml0ZXNSZXBvc2l0b3J5OiBDbGlwRmF2b3JpdGVzUmVwb3NpdG9yeSxcblxuXHRcdHByaXZhdGUgdXNlckVudGl0eVNlcnZpY2U6IFVzZXJFbnRpdHlTZXJ2aWNlLFxuXHRcdHByaXZhdGUgaWRTZXJ2aWNlOiBJZFNlcnZpY2UsXG5cdCkge1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyBwYWNrKFxuXHRcdHNyYzogTWlDbGlwWydpZCddIHwgTWlDbGlwLFxuXHRcdG1lPzogeyBpZDogTWlVc2VyWydpZCddIH0gfCBudWxsIHwgdW5kZWZpbmVkLFxuXHRcdGhpbnQ/OiB7XG5cdFx0XHRwYWNrZWRVc2VyPzogUGFja2VkPCdVc2VyTGl0ZSc+XG5cdFx0fSxcblx0KTogUHJvbWlzZTxQYWNrZWQ8J0NsaXAnPj4ge1xuXHRcdGNvbnN0IG1lSWQgPSBtZSA/IG1lLmlkIDogbnVsbDtcblx0XHRjb25zdCBjbGlwID0gdHlwZW9mIHNyYyA9PT0gJ29iamVjdCcgPyBzcmMgOiBhd2FpdCB0aGlzLmNsaXBzUmVwb3NpdG9yeS5maW5kT25lQnlPckZhaWwoeyBpZDogc3JjIH0pO1xuXG5cdFx0cmV0dXJuIGF3YWl0IGF3YWl0QWxsKHtcblx0XHRcdGlkOiBjbGlwLmlkLFxuXHRcdFx0Y3JlYXRlZEF0OiB0aGlzLmlkU2VydmljZS5wYXJzZShjbGlwLmlkKS5kYXRlLnRvSVNPU3RyaW5nKCksXG5cdFx0XHRsYXN0Q2xpcHBlZEF0OiBjbGlwLmxhc3RDbGlwcGVkQXQgPyBjbGlwLmxhc3RDbGlwcGVkQXQudG9JU09TdHJpbmcoKSA6IG51bGwsXG5cdFx0XHR1c2VySWQ6IGNsaXAudXNlcklkLFxuXHRcdFx0dXNlcjogaGludD8ucGFja2VkVXNlciA/PyB0aGlzLnVzZXJFbnRpdHlTZXJ2aWNlLnBhY2soY2xpcC51c2VyID8/IGNsaXAudXNlcklkKSxcblx0XHRcdG5hbWU6IGNsaXAubmFtZSxcblx0XHRcdGRlc2NyaXB0aW9uOiBjbGlwLmRlc2NyaXB0aW9uLFxuXHRcdFx0aXNQdWJsaWM6IGNsaXAuaXNQdWJsaWMsXG5cdFx0XHRmYXZvcml0ZWRDb3VudDogYXdhaXQgdGhpcy5jbGlwRmF2b3JpdGVzUmVwb3NpdG9yeS5jb3VudEJ5KHsgY2xpcElkOiBjbGlwLmlkIH0pLFxuXHRcdFx0aXNGYXZvcml0ZWQ6IG1lSWQgPyBhd2FpdCB0aGlzLmNsaXBGYXZvcml0ZXNSZXBvc2l0b3J5LmV4aXN0cyh7IHdoZXJlOiB7IGNsaXBJZDogY2xpcC5pZCwgdXNlcklkOiBtZUlkIH0gfSkgOiB1bmRlZmluZWQsXG5cdFx0XHRub3Rlc0NvdW50OiAobWVJZCA9PT0gY2xpcC51c2VySWQpID8gYXdhaXQgdGhpcy5jbGlwTm90ZXNSZXBvc2l0b3J5LmNvdW50QnkoeyBjbGlwSWQ6IGNsaXAuaWQgfSkgOiB1bmRlZmluZWQsXG5cdFx0fSk7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIHBhY2tNYW55KFxuXHRcdGNsaXBzOiBNaUNsaXBbXSxcblx0XHRtZT86IHsgaWQ6IE1pVXNlclsnaWQnXSB9IHwgbnVsbCB8IHVuZGVmaW5lZCxcblx0KSB7XG5cdFx0Y29uc3QgX3VzZXJzID0gY2xpcHMubWFwKCh7IHVzZXIsIHVzZXJJZCB9KSA9PiB1c2VyID8/IHVzZXJJZCk7XG5cdFx0Y29uc3QgX3VzZXJNYXAgPSBhd2FpdCB0aGlzLnVzZXJFbnRpdHlTZXJ2aWNlLnBhY2tNYW55KF91c2VycywgbWUpXG5cdFx0XHQudGhlbih1c2VycyA9PiBuZXcgTWFwKHVzZXJzLm1hcCh1ID0+IFt1LmlkLCB1XSkpKTtcblx0XHRyZXR1cm4gUHJvbWlzZS5hbGwoY2xpcHMubWFwKGNsaXAgPT4gdGhpcy5wYWNrKGNsaXAsIG1lLCB7IHBhY2tlZFVzZXI6IF91c2VyTWFwLmdldChjbGlwLnVzZXJJZCkgfSkpKTtcblx0fVxufVxuXG4iXSwibmFtZXMiOlsiSW5qZWN0IiwiSW5qZWN0YWJsZSIsIkRJIiwiYXdhaXRBbGwiLCJiaW5kVGhpcyIsIklkU2VydmljZSIsIlVzZXJFbnRpdHlTZXJ2aWNlIiwiQ2xpcEVudGl0eVNlcnZpY2UiLCJjbGlwc1JlcG9zaXRvcnkiLCJjbGlwTm90ZXNSZXBvc2l0b3J5IiwiY2xpcEZhdm9yaXRlc1JlcG9zaXRvcnkiLCJ1c2VyRW50aXR5U2VydmljZSIsImlkU2VydmljZSIsInBhY2siLCJzcmMiLCJtZSIsImhpbnQiLCJtZUlkIiwiaWQiLCJjbGlwIiwiZmluZE9uZUJ5T3JGYWlsIiwiY3JlYXRlZEF0IiwicGFyc2UiLCJkYXRlIiwidG9JU09TdHJpbmciLCJsYXN0Q2xpcHBlZEF0IiwidXNlcklkIiwidXNlciIsInBhY2tlZFVzZXIiLCJuYW1lIiwiZGVzY3JpcHRpb24iLCJpc1B1YmxpYyIsImZhdm9yaXRlZENvdW50IiwiY291bnRCeSIsImNsaXBJZCIsImlzRmF2b3JpdGVkIiwiZXhpc3RzIiwid2hlcmUiLCJ1bmRlZmluZWQiLCJub3Rlc0NvdW50IiwicGFja01hbnkiLCJjbGlwcyIsIl91c2VycyIsIm1hcCIsIl91c2VyTWFwIiwidGhlbiIsInVzZXJzIiwiTWFwIiwidSIsIlByb21pc2UiLCJhbGwiLCJnZXQiXSwibWFwcGluZ3MiOiI7Ozs7Ozs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBU0EsTUFBTSxFQUFFQyxVQUFVLFFBQVEsaUJBQWlCO0FBQ3BELFNBQVNDLEVBQUUsUUFBUSxzQkFBa0I7QUFFckMsU0FBU0MsUUFBUSxRQUFRLGtDQUE4QjtBQUl2RCxTQUFTQyxRQUFRLFFBQVEsc0JBQWtCO0FBQzNDLFNBQVNDLFNBQVMsUUFBUSxrQkFBc0I7QUFDaEQsU0FBU0MsaUJBQWlCLFFBQVEseUJBQXlCO0FBRzNELE9BQU8sTUFBTUM7Ozs7OztJQUNaLFlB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