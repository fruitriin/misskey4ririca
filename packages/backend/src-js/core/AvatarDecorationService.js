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
import { IdService } from "./IdService.js";
import { GlobalEventService } from "./GlobalEventService.js";
import { DI } from "../di-symbols.js";
import { bindThis } from "../decorators.js";
import { MemorySingleCache } from "../misc/cache.js";
import { ModerationLogService } from "./ModerationLogService.js";
export class AvatarDecorationService {
    redisForSub;
    avatarDecorationsRepository;
    idService;
    moderationLogService;
    globalEventService;
    cache;
    constructor(redisForSub, avatarDecorationsRepository, idService, moderationLogService, globalEventService){
        this.redisForSub = redisForSub;
        this.avatarDecorationsRepository = avatarDecorationsRepository;
        this.idService = idService;
        this.moderationLogService = moderationLogService;
        this.globalEventService = globalEventService;
        this.cache = new MemorySingleCache(1000 * 60 * 30); // 30s
        this.redisForSub.on('message', this.onMessage);
    }
    async onMessage(_, data) {
        const obj = JSON.parse(data);
        if (obj.channel === 'internal') {
            const { type, body: _ } = obj.message;
            switch(type){
                case 'avatarDecorationCreated':
                case 'avatarDecorationUpdated':
                case 'avatarDecorationDeleted':
                    {
                        this.cache.delete();
                        break;
                    }
                default:
                    break;
            }
        }
    }
    async create(options, moderator) {
        const created = await this.avatarDecorationsRepository.insertOne({
            id: this.idService.gen(),
            ...options
        });
        this.globalEventService.publishInternalEvent('avatarDecorationCreated', created);
        if (moderator) {
            this.moderationLogService.log(moderator, 'createAvatarDecoration', {
                avatarDecorationId: created.id,
                avatarDecoration: created
            });
        }
        return created;
    }
    async update(id, params, moderator) {
        const avatarDecoration = await this.avatarDecorationsRepository.findOneByOrFail({
            id
        });
        const date = new Date();
        await this.avatarDecorationsRepository.update(avatarDecoration.id, {
            updatedAt: date,
            ...params
        });
        const updated = await this.avatarDecorationsRepository.findOneByOrFail({
            id: avatarDecoration.id
        });
        this.globalEventService.publishInternalEvent('avatarDecorationUpdated', updated);
        if (moderator) {
            this.moderationLogService.log(moderator, 'updateAvatarDecoration', {
                avatarDecorationId: avatarDecoration.id,
                before: avatarDecoration,
                after: updated
            });
        }
    }
    async delete(id, moderator) {
        const avatarDecoration = await this.avatarDecorationsRepository.findOneByOrFail({
            id
        });
        await this.avatarDecorationsRepository.delete({
            id: avatarDecoration.id
        });
        this.globalEventService.publishInternalEvent('avatarDecorationDeleted', avatarDecoration);
        if (moderator) {
            this.moderationLogService.log(moderator, 'deleteAvatarDecoration', {
                avatarDecorationId: avatarDecoration.id,
                avatarDecoration: avatarDecoration
            });
        }
    }
    async getAll(noCache = false) {
        if (noCache) {
            this.cache.delete();
        }
        return this.cache.fetch(()=>this.avatarDecorationsRepository.find());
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
], AvatarDecorationService.prototype, "onMessage", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof Partial === "undefined" ? Object : Partial,
        typeof MiUser === "undefined" ? Object : MiUser
    ]),
    _ts_metadata("design:returntype", Promise)
], AvatarDecorationService.prototype, "create", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        typeof Partial === "undefined" ? Object : Partial,
        typeof MiUser === "undefined" ? Object : MiUser
    ]),
    _ts_metadata("design:returntype", Promise)
], AvatarDecorationService.prototype, "update", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        typeof MiUser === "undefined" ? Object : MiUser
    ]),
    _ts_metadata("design:returntype", Promise)
], AvatarDecorationService.prototype, "delete", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        void 0
    ]),
    _ts_metadata("design:returntype", Promise)
], AvatarDecorationService.prototype, "getAll", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", []),
    _ts_metadata("design:returntype", void 0)
], AvatarDecorationService.prototype, "dispose", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object
    ]),
    _ts_metadata("design:returntype", void 0)
], AvatarDecorationService.prototype, "onApplicationShutdown", null);
AvatarDecorationService = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.redisForSub)),
    _ts_param(1, Inject(DI.avatarDecorationsRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof Redis === "undefined" || typeof Redis.Redis === "undefined" ? Object : Redis.Redis,
        typeof AvatarDecorationsRepository === "undefined" ? Object : AvatarDecorationsRepository,
        typeof IdService === "undefined" ? Object : IdService,
        typeof ModerationLogService === "undefined" ? Object : ModerationLogService,
        typeof GlobalEventService === "undefined" ? Object : GlobalEventService
    ])
], AvatarDecorationService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9jb3JlL0F2YXRhckRlY29yYXRpb25TZXJ2aWNlLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBJbmplY3QsIEluamVjdGFibGUsIE9uQXBwbGljYXRpb25TaHV0ZG93biB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCAqIGFzIFJlZGlzIGZyb20gJ2lvcmVkaXMnO1xuaW1wb3J0IHR5cGUgeyBBdmF0YXJEZWNvcmF0aW9uc1JlcG9zaXRvcnksIE1pQXZhdGFyRGVjb3JhdGlvbiwgTWlVc2VyIH0gZnJvbSAnQC9tb2RlbHMvXy5qcyc7XG5pbXBvcnQgeyBJZFNlcnZpY2UgfSBmcm9tICdAL2NvcmUvSWRTZXJ2aWNlLmpzJztcbmltcG9ydCB7IEdsb2JhbEV2ZW50U2VydmljZSB9IGZyb20gJ0AvY29yZS9HbG9iYWxFdmVudFNlcnZpY2UuanMnO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuaW1wb3J0IHsgYmluZFRoaXMgfSBmcm9tICdAL2RlY29yYXRvcnMuanMnO1xuaW1wb3J0IHsgTWVtb3J5U2luZ2xlQ2FjaGUgfSBmcm9tICdAL21pc2MvY2FjaGUuanMnO1xuaW1wb3J0IHR5cGUgeyBHbG9iYWxFdmVudHMgfSBmcm9tICdAL2NvcmUvR2xvYmFsRXZlbnRTZXJ2aWNlLmpzJztcbmltcG9ydCB7IE1vZGVyYXRpb25Mb2dTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL01vZGVyYXRpb25Mb2dTZXJ2aWNlLmpzJztcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGNsYXNzIEF2YXRhckRlY29yYXRpb25TZXJ2aWNlIGltcGxlbWVudHMgT25BcHBsaWNhdGlvblNodXRkb3duIHtcblx0cHVibGljIGNhY2hlOiBNZW1vcnlTaW5nbGVDYWNoZTxNaUF2YXRhckRlY29yYXRpb25bXT47XG5cblx0Y29uc3RydWN0b3IoXG5cdFx0QEluamVjdChESS5yZWRpc0ZvclN1Yilcblx0XHRwcml2YXRlIHJlZGlzRm9yU3ViOiBSZWRpcy5SZWRpcyxcblxuXHRcdEBJbmplY3QoREkuYXZhdGFyRGVjb3JhdGlvbnNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgYXZhdGFyRGVjb3JhdGlvbnNSZXBvc2l0b3J5OiBBdmF0YXJEZWNvcmF0aW9uc1JlcG9zaXRvcnksXG5cblx0XHRwcml2YXRlIGlkU2VydmljZTogSWRTZXJ2aWNlLFxuXHRcdHByaXZhdGUgbW9kZXJhdGlvbkxvZ1NlcnZpY2U6IE1vZGVyYXRpb25Mb2dTZXJ2aWNlLFxuXHRcdHByaXZhdGUgZ2xvYmFsRXZlbnRTZXJ2aWNlOiBHbG9iYWxFdmVudFNlcnZpY2UsXG5cdCkge1xuXHRcdHRoaXMuY2FjaGUgPSBuZXcgTWVtb3J5U2luZ2xlQ2FjaGU8TWlBdmF0YXJEZWNvcmF0aW9uW10+KDEwMDAgKiA2MCAqIDMwKTsgLy8gMzBzXG5cblx0XHR0aGlzLnJlZGlzRm9yU3ViLm9uKCdtZXNzYWdlJywgdGhpcy5vbk1lc3NhZ2UpO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHByaXZhdGUgYXN5bmMgb25NZXNzYWdlKF86IHN0cmluZywgZGF0YTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPiB7XG5cdFx0Y29uc3Qgb2JqID0gSlNPTi5wYXJzZShkYXRhKTtcblxuXHRcdGlmIChvYmouY2hhbm5lbCA9PT0gJ2ludGVybmFsJykge1xuXHRcdFx0Y29uc3QgeyB0eXBlLCBib2R5OiBfIH0gPSBvYmoubWVzc2FnZSBhcyBHbG9iYWxFdmVudHNbJ2ludGVybmFsJ11bJ3BheWxvYWQnXTtcblx0XHRcdHN3aXRjaCAodHlwZSkge1xuXHRcdFx0XHRjYXNlICdhdmF0YXJEZWNvcmF0aW9uQ3JlYXRlZCc6XG5cdFx0XHRcdGNhc2UgJ2F2YXRhckRlY29yYXRpb25VcGRhdGVkJzpcblx0XHRcdFx0Y2FzZSAnYXZhdGFyRGVjb3JhdGlvbkRlbGV0ZWQnOiB7XG5cdFx0XHRcdFx0dGhpcy5jYWNoZS5kZWxldGUoKTtcblx0XHRcdFx0XHRicmVhaztcblx0XHRcdFx0fVxuXHRcdFx0XHRkZWZhdWx0OlxuXHRcdFx0XHRcdGJyZWFrO1xuXHRcdFx0fVxuXHRcdH1cblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgY3JlYXRlKG9wdGlvbnM6IFBhcnRpYWw8TWlBdmF0YXJEZWNvcmF0aW9uPiwgbW9kZXJhdG9yPzogTWlVc2VyKTogUHJvbWlzZTxNaUF2YXRhckRlY29yYXRpb24+IHtcblx0XHRjb25zdCBjcmVhdGVkID0gYXdhaXQgdGhpcy5hdmF0YXJEZWNvcmF0aW9uc1JlcG9zaXRvcnkuaW5zZXJ0T25lKHtcblx0XHRcdGlkOiB0aGlzLmlkU2VydmljZS5nZW4oKSxcblx0XHRcdC4uLm9wdGlvbnMsXG5cdFx0fSk7XG5cblx0XHR0aGlzLmdsb2JhbEV2ZW50U2VydmljZS5wdWJsaXNoSW50ZXJuYWxFdmVudCgnYXZhdGFyRGVjb3JhdGlvbkNyZWF0ZWQnLCBjcmVhdGVkKTtcblxuXHRcdGlmIChtb2RlcmF0b3IpIHtcblx0XHRcdHRoaXMubW9kZXJhdGlvbkxvZ1NlcnZpY2UubG9nKG1vZGVyYXRvciwgJ2NyZWF0ZUF2YXRhckRlY29yYXRpb24nLCB7XG5cdFx0XHRcdGF2YXRhckRlY29yYXRpb25JZDogY3JlYXRlZC5pZCxcblx0XHRcdFx0YXZhdGFyRGVjb3JhdGlvbjogY3JlYXRlZCxcblx0XHRcdH0pO1xuXHRcdH1cblxuXHRcdHJldHVybiBjcmVhdGVkO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyB1cGRhdGUoaWQ6IE1pQXZhdGFyRGVjb3JhdGlvblsnaWQnXSwgcGFyYW1zOiBQYXJ0aWFsPE1pQXZhdGFyRGVjb3JhdGlvbj4sIG1vZGVyYXRvcj86IE1pVXNlcik6IFByb21pc2U8dm9pZD4ge1xuXHRcdGNvbnN0IGF2YXRhckRlY29yYXRpb24gPSBhd2FpdCB0aGlzLmF2YXRhckRlY29yYXRpb25zUmVwb3NpdG9yeS5maW5kT25lQnlPckZhaWwoeyBpZCB9KTtcblxuXHRcdGNvbnN0IGRhdGUgPSBuZXcgRGF0ZSgpO1xuXHRcdGF3YWl0IHRoaXMuYXZhdGFyRGVjb3JhdGlvbnNSZXBvc2l0b3J5LnVwZGF0ZShhdmF0YXJEZWNvcmF0aW9uLmlkLCB7XG5cdFx0XHR1cGRhdGVkQXQ6IGRhdGUsXG5cdFx0XHQuLi5wYXJhbXMsXG5cdFx0fSk7XG5cblx0XHRjb25zdCB1cGRhdGVkID0gYXdhaXQgdGhpcy5hdmF0YXJEZWNvcmF0aW9uc1JlcG9zaXRvcnkuZmluZE9uZUJ5T3JGYWlsKHsgaWQ6IGF2YXRhckRlY29yYXRpb24uaWQgfSk7XG5cdFx0dGhpcy5nbG9iYWxFdmVudFNlcnZpY2UucHVibGlzaEludGVybmFsRXZlbnQoJ2F2YXRhckRlY29yYXRpb25VcGRhdGVkJywgdXBkYXRlZCk7XG5cblx0XHRpZiAobW9kZXJhdG9yKSB7XG5cdFx0XHR0aGlzLm1vZGVyYXRpb25Mb2dTZXJ2aWNlLmxvZyhtb2RlcmF0b3IsICd1cGRhdGVBdmF0YXJEZWNvcmF0aW9uJywge1xuXHRcdFx0XHRhdmF0YXJEZWNvcmF0aW9uSWQ6IGF2YXRhckRlY29yYXRpb24uaWQsXG5cdFx0XHRcdGJlZm9yZTogYXZhdGFyRGVjb3JhdGlvbixcblx0XHRcdFx0YWZ0ZXI6IHVwZGF0ZWQsXG5cdFx0XHR9KTtcblx0XHR9XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIGRlbGV0ZShpZDogTWlBdmF0YXJEZWNvcmF0aW9uWydpZCddLCBtb2RlcmF0b3I/OiBNaVVzZXIpOiBQcm9taXNlPHZvaWQ+IHtcblx0XHRjb25zdCBhdmF0YXJEZWNvcmF0aW9uID0gYXdhaXQgdGhpcy5hdmF0YXJEZWNvcmF0aW9uc1JlcG9zaXRvcnkuZmluZE9uZUJ5T3JGYWlsKHsgaWQgfSk7XG5cblx0XHRhd2FpdCB0aGlzLmF2YXRhckRlY29yYXRpb25zUmVwb3NpdG9yeS5kZWxldGUoeyBpZDogYXZhdGFyRGVjb3JhdGlvbi5pZCB9KTtcblx0XHR0aGlzLmdsb2JhbEV2ZW50U2VydmljZS5wdWJsaXNoSW50ZXJuYWxFdmVudCgnYXZhdGFyRGVjb3JhdGlvbkRlbGV0ZWQnLCBhdmF0YXJEZWNvcmF0aW9uKTtcblxuXHRcdGlmIChtb2RlcmF0b3IpIHtcblx0XHRcdHRoaXMubW9kZXJhdGlvbkxvZ1NlcnZpY2UubG9nKG1vZGVyYXRvciwgJ2RlbGV0ZUF2YXRhckRlY29yYXRpb24nLCB7XG5cdFx0XHRcdGF2YXRhckRlY29yYXRpb25JZDogYXZhdGFyRGVjb3JhdGlvbi5pZCxcblx0XHRcdFx0YXZhdGFyRGVjb3JhdGlvbjogYXZhdGFyRGVjb3JhdGlvbixcblx0XHRcdH0pO1xuXHRcdH1cblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgZ2V0QWxsKG5vQ2FjaGUgPSBmYWxzZSk6IFByb21pc2U8TWlBdmF0YXJEZWNvcmF0aW9uW10+IHtcblx0XHRpZiAobm9DYWNoZSkge1xuXHRcdFx0dGhpcy5jYWNoZS5kZWxldGUoKTtcblx0XHR9XG5cdFx0cmV0dXJuIHRoaXMuY2FjaGUuZmV0Y2goKCkgPT4gdGhpcy5hdmF0YXJEZWNvcmF0aW9uc1JlcG9zaXRvcnkuZmluZCgpKTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgZGlzcG9zZSgpOiB2b2lkIHtcblx0XHR0aGlzLnJlZGlzRm9yU3ViLm9mZignbWVzc2FnZScsIHRoaXMub25NZXNzYWdlKTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgb25BcHBsaWNhdGlvblNodXRkb3duKHNpZ25hbD86IHN0cmluZyB8IHVuZGVmaW5lZCk6IHZvaWQge1xuXHRcdHRoaXMuZGlzcG9zZSgpO1xuXHR9XG59XG4iXSwibmFtZXMiOlsiSW5qZWN0IiwiSW5qZWN0YWJsZSIsIlJlZGlzIiwiSWRTZXJ2aWNlIiwiR2xvYmFsRXZlbnRTZXJ2aWNlIiwiREkiLCJiaW5kVGhpcyIsIk1lbW9yeVNpbmdsZUNhY2hlIiwiTW9kZXJhdGlvbkxvZ1NlcnZpY2UiLCJBdmF0YXJEZWNvcmF0aW9uU2VydmljZSIsImNhY2hlIiwicmVkaXNGb3JTdWIiLCJhdmF0YXJEZWNvcmF0aW9uc1JlcG9zaXRvcnkiLCJpZFNlcnZpY2UiLCJtb2RlcmF0aW9uTG9nU2VydmljZSIsImdsb2JhbEV2ZW50U2VydmljZSIsIm9uIiwib25NZXNzYWdlIiwiXyIsImRhdGEiLCJvYmoiLCJKU09OIiwicGFyc2UiLCJjaGFubmVsIiwidHlwZSIsImJvZHkiLCJtZXNzYWdlIiwiZGVsZXRlIiwiY3JlYXRlIiwib3B0aW9ucyIsIm1vZGVyYXRvciIsImNyZWF0ZWQiLCJpbnNlcnRPbmUiLCJpZCIsImdlbiIsInB1Ymxpc2hJbnRlcm5hbEV2ZW50IiwibG9nIiwiYXZhdGFyRGVjb3JhdGlvbklkIiwiYXZhdGFyRGVjb3JhdGlvbiIsInVwZGF0ZSIsInBhcmFtcyIsImZpbmRPbmVCeU9yRmFpbCIsImRhdGUiLCJEYXRlIiwidXBkYXRlZEF0IiwidXBkYXRlZCIsImJlZm9yZSIsImFmdGVyIiwiZ2V0QWxsIiwibm9DYWNoZSIsImZldGNoIiwiZmluZCIsImRpc3Bvc2UiLCJvZmYiLCJvbkFwcGxpY2F0aW9uU2h1dGRvd24iLCJzaWduYWwiXSwibWFwcGluZ3MiOiI7Ozs7Ozs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBU0EsTUFBTSxFQUFFQyxVQUFVLFFBQStCLGlCQUFpQjtBQUMzRSxZQUFZQyxXQUFXLFVBQVU7QUFFakMsU0FBU0MsU0FBUyxRQUFRLGlCQUFzQjtBQUNoRCxTQUFTQyxrQkFBa0IsUUFBUSwwQkFBK0I7QUFDbEUsU0FBU0MsRUFBRSxRQUFRLG1CQUFrQjtBQUNyQyxTQUFTQyxRQUFRLFFBQVEsbUJBQWtCO0FBQzNDLFNBQVNDLGlCQUFpQixRQUFRLG1CQUFrQjtBQUVwRCxTQUFTQyxvQkFBb0IsUUFBUSw0QkFBaUM7QUFHdEUsT0FBTyxNQUFNQzs7Ozs7O0lBQ0xDLE1BQStDO0lBRXRELFlBQ0MsQUFDUUMsV0FBd0IsRUFFaEMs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