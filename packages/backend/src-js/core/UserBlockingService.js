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
import { IdService } from "./IdService.js";
import { QueueService } from "./QueueService.js";
import { GlobalEventService } from "./GlobalEventService.js";
import { DI } from "../di-symbols.js";
import { UserEntityService } from "./entities/UserEntityService.js";
import { ApRendererService } from "./activitypub/ApRendererService.js";
import { LoggerService } from "./LoggerService.js";
import { UserWebhookService } from "./UserWebhookService.js";
import { bindThis } from "../decorators.js";
import { CacheService } from "./CacheService.js";
export class UserBlockingService {
    moduleRef;
    followRequestsRepository;
    blockingsRepository;
    userListsRepository;
    userListMembershipsRepository;
    cacheService;
    userEntityService;
    idService;
    queueService;
    globalEventService;
    webhookService;
    apRendererService;
    loggerService;
    logger;
    userFollowingService;
    constructor(moduleRef, followRequestsRepository, blockingsRepository, userListsRepository, userListMembershipsRepository, cacheService, userEntityService, idService, queueService, globalEventService, webhookService, apRendererService, loggerService){
        this.moduleRef = moduleRef;
        this.followRequestsRepository = followRequestsRepository;
        this.blockingsRepository = blockingsRepository;
        this.userListsRepository = userListsRepository;
        this.userListMembershipsRepository = userListMembershipsRepository;
        this.cacheService = cacheService;
        this.userEntityService = userEntityService;
        this.idService = idService;
        this.queueService = queueService;
        this.globalEventService = globalEventService;
        this.webhookService = webhookService;
        this.apRendererService = apRendererService;
        this.loggerService = loggerService;
        this.logger = this.loggerService.getLogger('user-block');
    }
    onModuleInit() {
        this.userFollowingService = this.moduleRef.get('UserFollowingService');
    }
    async block(blocker, blockee, silent = false) {
        await Promise.all([
            this.cancelRequest(blocker, blockee, silent),
            this.cancelRequest(blockee, blocker, silent),
            this.userFollowingService.unfollow(blocker, blockee, silent),
            this.userFollowingService.unfollow(blockee, blocker, silent),
            this.removeFromList(blockee, blocker)
        ]);
        const blocking = {
            id: this.idService.gen(),
            blocker,
            blockerId: blocker.id,
            blockee,
            blockeeId: blockee.id
        };
        await this.blockingsRepository.insert(blocking);
        this.cacheService.userBlockingCache.refresh(blocker.id);
        this.cacheService.userBlockedCache.refresh(blockee.id);
        this.globalEventService.publishInternalEvent('blockingCreated', {
            blockerId: blocker.id,
            blockeeId: blockee.id
        });
        if (this.userEntityService.isLocalUser(blocker) && this.userEntityService.isRemoteUser(blockee)) {
            const content = this.apRendererService.addContext(this.apRendererService.renderBlock(blocking));
            this.queueService.deliver(blocker, content, blockee.inbox, false);
        }
    }
    async cancelRequest(follower, followee, silent = false) {
        const request = await this.followRequestsRepository.findOneBy({
            followeeId: followee.id,
            followerId: follower.id
        });
        if (request == null) {
            return;
        }
        await this.followRequestsRepository.delete({
            followeeId: followee.id,
            followerId: follower.id
        });
        if (this.userEntityService.isLocalUser(followee)) {
            this.userEntityService.pack(followee, followee, {
                schema: 'MeDetailed'
            }).then((packed)=>this.globalEventService.publishMainStream(followee.id, 'meUpdated', packed));
        }
        if (this.userEntityService.isLocalUser(follower) && !silent) {
            this.userEntityService.pack(followee, follower, {
                schema: 'UserDetailedNotMe'
            }).then(async (packed)=>{
                this.globalEventService.publishMainStream(follower.id, 'unfollow', packed);
                this.webhookService.enqueueUserWebhook(follower.id, 'unfollow', {
                    user: packed
                });
            });
        }
        // リモートにフォローリクエストをしていたらUndoFollow送信
        if (this.userEntityService.isLocalUser(follower) && this.userEntityService.isRemoteUser(followee)) {
            const content = this.apRendererService.addContext(this.apRendererService.renderUndo(this.apRendererService.renderFollow(follower, followee), follower));
            this.queueService.deliver(follower, content, followee.inbox, false);
        }
        // リモートからフォローリクエストを受けていたらReject送信
        if (this.userEntityService.isRemoteUser(follower) && this.userEntityService.isLocalUser(followee)) {
            const content = this.apRendererService.addContext(this.apRendererService.renderReject(this.apRendererService.renderFollow(follower, followee, request.requestId), followee));
            this.queueService.deliver(followee, content, follower.inbox, false);
        }
    }
    async removeFromList(listOwner, user) {
        const userLists = await this.userListsRepository.findBy({
            userId: listOwner.id
        });
        for (const userList of userLists){
            await this.userListMembershipsRepository.delete({
                userListId: userList.id,
                userId: user.id
            });
        }
    }
    async unblock(blocker, blockee) {
        const blocking = await this.blockingsRepository.findOneBy({
            blockerId: blocker.id,
            blockeeId: blockee.id
        });
        if (blocking == null) {
            this.logger.warn('ブロック解除がリクエストされましたがブロックしていませんでした');
            return;
        }
        // Since we already have the blocker and blockee, we do not need to fetch
        // them in the query above and can just manually insert them here.
        blocking.blocker = blocker;
        blocking.blockee = blockee;
        await this.blockingsRepository.delete(blocking.id);
        this.cacheService.userBlockingCache.refresh(blocker.id);
        this.cacheService.userBlockedCache.refresh(blockee.id);
        this.globalEventService.publishInternalEvent('blockingDeleted', {
            blockerId: blocker.id,
            blockeeId: blockee.id
        });
        // deliver if remote bloking
        if (this.userEntityService.isLocalUser(blocker) && this.userEntityService.isRemoteUser(blockee)) {
            const content = this.apRendererService.addContext(this.apRendererService.renderUndo(this.apRendererService.renderBlock(blocking), blocker));
            this.queueService.deliver(blocker, content, blockee.inbox, false);
        }
    }
    async checkBlocked(blockerId, blockeeId) {
        return (await this.cacheService.userBlockingCache.fetch(blockerId)).has(blockeeId);
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiUser === "undefined" ? Object : MiUser,
        typeof MiUser === "undefined" ? Object : MiUser,
        void 0
    ]),
    _ts_metadata("design:returntype", Promise)
], UserBlockingService.prototype, "block", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiUser === "undefined" ? Object : MiUser,
        typeof MiUser === "undefined" ? Object : MiUser,
        void 0
    ]),
    _ts_metadata("design:returntype", Promise)
], UserBlockingService.prototype, "cancelRequest", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiUser === "undefined" ? Object : MiUser,
        typeof MiUser === "undefined" ? Object : MiUser
    ]),
    _ts_metadata("design:returntype", Promise)
], UserBlockingService.prototype, "removeFromList", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiUser === "undefined" ? Object : MiUser,
        typeof MiUser === "undefined" ? Object : MiUser
    ]),
    _ts_metadata("design:returntype", Promise)
], UserBlockingService.prototype, "unblock", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], UserBlockingService.prototype, "checkBlocked", null);
UserBlockingService = _ts_decorate([
    Injectable(),
    _ts_param(1, Inject(DI.followRequestsRepository)),
    _ts_param(2, Inject(DI.blockingsRepository)),
    _ts_param(3, Inject(DI.userListsRepository)),
    _ts_param(4, Inject(DI.userListMembershipsRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof ModuleRef === "undefined" ? Object : ModuleRef,
        typeof FollowRequestsRepository === "undefined" ? Object : FollowRequestsRepository,
        typeof BlockingsRepository === "undefined" ? Object : BlockingsRepository,
        typeof UserListsRepository === "undefined" ? Object : UserListsRepository,
        typeof UserListMembershipsRepository === "undefined" ? Object : UserListMembershipsRepository,
        typeof CacheService === "undefined" ? Object : CacheService,
        typeof UserEntityService === "undefined" ? Object : UserEntityService,
        typeof IdService === "undefined" ? Object : IdService,
        typeof QueueService === "undefined" ? Object : QueueService,
        typeof GlobalEventService === "undefined" ? Object : GlobalEventService,
        typeof UserWebhookService === "undefined" ? Object : UserWebhookService,
        typeof ApRendererService === "undefined" ? Object : ApRendererService,
        typeof LoggerService === "undefined" ? Object : LoggerService
    ])
], UserBlockingService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9jb3JlL1VzZXJCbG9ja2luZ1NlcnZpY2UudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEluamVjdCwgSW5qZWN0YWJsZSwgT25Nb2R1bGVJbml0IH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHsgTW9kdWxlUmVmIH0gZnJvbSAnQG5lc3Rqcy9jb3JlJztcbmltcG9ydCB7IElkU2VydmljZSB9IGZyb20gJ0AvY29yZS9JZFNlcnZpY2UuanMnO1xuaW1wb3J0IHR5cGUgeyBNaVVzZXIgfSBmcm9tICdAL21vZGVscy9Vc2VyLmpzJztcbmltcG9ydCB0eXBlIHsgTWlCbG9ja2luZyB9IGZyb20gJ0AvbW9kZWxzL0Jsb2NraW5nLmpzJztcbmltcG9ydCB7IFF1ZXVlU2VydmljZSB9IGZyb20gJ0AvY29yZS9RdWV1ZVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgR2xvYmFsRXZlbnRTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL0dsb2JhbEV2ZW50U2VydmljZS5qcyc7XG5pbXBvcnQgeyBESSB9IGZyb20gJ0AvZGktc3ltYm9scy5qcyc7XG5pbXBvcnQgdHlwZSB7IEZvbGxvd1JlcXVlc3RzUmVwb3NpdG9yeSwgQmxvY2tpbmdzUmVwb3NpdG9yeSwgVXNlckxpc3RzUmVwb3NpdG9yeSwgVXNlckxpc3RNZW1iZXJzaGlwc1JlcG9zaXRvcnkgfSBmcm9tICdAL21vZGVscy9fLmpzJztcbmltcG9ydCBMb2dnZXIgZnJvbSAnQC9sb2dnZXIuanMnO1xuaW1wb3J0IHsgVXNlckVudGl0eVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvZW50aXRpZXMvVXNlckVudGl0eVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgQXBSZW5kZXJlclNlcnZpY2UgfSBmcm9tICdAL2NvcmUvYWN0aXZpdHlwdWIvQXBSZW5kZXJlclNlcnZpY2UuanMnO1xuaW1wb3J0IHsgTG9nZ2VyU2VydmljZSB9IGZyb20gJ0AvY29yZS9Mb2dnZXJTZXJ2aWNlLmpzJztcbmltcG9ydCB7IFVzZXJXZWJob29rU2VydmljZSB9IGZyb20gJ0AvY29yZS9Vc2VyV2ViaG9va1NlcnZpY2UuanMnO1xuaW1wb3J0IHsgYmluZFRoaXMgfSBmcm9tICdAL2RlY29yYXRvcnMuanMnO1xuaW1wb3J0IHsgQ2FjaGVTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL0NhY2hlU2VydmljZS5qcyc7XG5pbXBvcnQgeyBVc2VyRm9sbG93aW5nU2VydmljZSB9IGZyb20gJ0AvY29yZS9Vc2VyRm9sbG93aW5nU2VydmljZS5qcyc7XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBjbGFzcyBVc2VyQmxvY2tpbmdTZXJ2aWNlIGltcGxlbWVudHMgT25Nb2R1bGVJbml0IHtcblx0cHJpdmF0ZSBsb2dnZXI6IExvZ2dlcjtcblx0cHJpdmF0ZSB1c2VyRm9sbG93aW5nU2VydmljZTogVXNlckZvbGxvd2luZ1NlcnZpY2U7XG5cblx0Y29uc3RydWN0b3IoXG5cdFx0cHJpdmF0ZSBtb2R1bGVSZWY6IE1vZHVsZVJlZixcblxuXHRcdEBJbmplY3QoREkuZm9sbG93UmVxdWVzdHNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgZm9sbG93UmVxdWVzdHNSZXBvc2l0b3J5OiBGb2xsb3dSZXF1ZXN0c1JlcG9zaXRvcnksXG5cblx0XHRASW5qZWN0KERJLmJsb2NraW5nc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSBibG9ja2luZ3NSZXBvc2l0b3J5OiBCbG9ja2luZ3NSZXBvc2l0b3J5LFxuXG5cdFx0QEluamVjdChESS51c2VyTGlzdHNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgdXNlckxpc3RzUmVwb3NpdG9yeTogVXNlckxpc3RzUmVwb3NpdG9yeSxcblxuXHRcdEBJbmplY3QoREkudXNlckxpc3RNZW1iZXJzaGlwc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSB1c2VyTGlzdE1lbWJlcnNoaXBzUmVwb3NpdG9yeTogVXNlckxpc3RNZW1iZXJzaGlwc1JlcG9zaXRvcnksXG5cblx0XHRwcml2YXRlIGNhY2hlU2VydmljZTogQ2FjaGVTZXJ2aWNlLFxuXHRcdHByaXZhdGUgdXNlckVudGl0eVNlcnZpY2U6IFVzZXJFbnRpdHlTZXJ2aWNlLFxuXHRcdHByaXZhdGUgaWRTZXJ2aWNlOiBJZFNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBxdWV1ZVNlcnZpY2U6IFF1ZXVlU2VydmljZSxcblx0XHRwcml2YXRlIGdsb2JhbEV2ZW50U2VydmljZTogR2xvYmFsRXZlbnRTZXJ2aWNlLFxuXHRcdHByaXZhdGUgd2ViaG9va1NlcnZpY2U6IFVzZXJXZWJob29rU2VydmljZSxcblx0XHRwcml2YXRlIGFwUmVuZGVyZXJTZXJ2aWNlOiBBcFJlbmRlcmVyU2VydmljZSxcblx0XHRwcml2YXRlIGxvZ2dlclNlcnZpY2U6IExvZ2dlclNlcnZpY2UsXG5cdCkge1xuXHRcdHRoaXMubG9nZ2VyID0gdGhpcy5sb2dnZXJTZXJ2aWNlLmdldExvZ2dlcigndXNlci1ibG9jaycpO1xuXHR9XG5cblx0b25Nb2R1bGVJbml0KCkge1xuXHRcdHRoaXMudXNlckZvbGxvd2luZ1NlcnZpY2UgPSB0aGlzLm1vZHVsZVJlZi5nZXQoJ1VzZXJGb2xsb3dpbmdTZXJ2aWNlJyk7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIGJsb2NrKGJsb2NrZXI6IE1pVXNlciwgYmxvY2tlZTogTWlVc2VyLCBzaWxlbnQgPSBmYWxzZSkge1xuXHRcdGF3YWl0IFByb21pc2UuYWxsKFtcblx0XHRcdHRoaXMuY2FuY2VsUmVxdWVzdChibG9ja2VyLCBibG9ja2VlLCBzaWxlbnQpLFxuXHRcdFx0dGhpcy5jYW5jZWxSZXF1ZXN0KGJsb2NrZWUsIGJsb2NrZXIsIHNpbGVudCksXG5cdFx0XHR0aGlzLnVzZXJGb2xsb3dpbmdTZXJ2aWNlLnVuZm9sbG93KGJsb2NrZXIsIGJsb2NrZWUsIHNpbGVudCksXG5cdFx0XHR0aGlzLnVzZXJGb2xsb3dpbmdTZXJ2aWNlLnVuZm9sbG93KGJsb2NrZWUsIGJsb2NrZXIsIHNpbGVudCksXG5cdFx0XHR0aGlzLnJlbW92ZUZyb21MaXN0KGJsb2NrZWUsIGJsb2NrZXIpLFxuXHRcdF0pO1xuXG5cdFx0Y29uc3QgYmxvY2tpbmcgPSB7XG5cdFx0XHRpZDogdGhpcy5pZFNlcnZpY2UuZ2VuKCksXG5cdFx0XHRibG9ja2VyLFxuXHRcdFx0YmxvY2tlcklkOiBibG9ja2VyLmlkLFxuXHRcdFx0YmxvY2tlZSxcblx0XHRcdGJsb2NrZWVJZDogYmxvY2tlZS5pZCxcblx0XHR9IGFzIE1pQmxvY2tpbmc7XG5cblx0XHRhd2FpdCB0aGlzLmJsb2NraW5nc1JlcG9zaXRvcnkuaW5zZXJ0KGJsb2NraW5nKTtcblxuXHRcdHRoaXMuY2FjaGVTZXJ2aWNlLnVzZXJCbG9ja2luZ0NhY2hlLnJlZnJlc2goYmxvY2tlci5pZCk7XG5cdFx0dGhpcy5jYWNoZVNlcnZpY2UudXNlckJsb2NrZWRDYWNoZS5yZWZyZXNoKGJsb2NrZWUuaWQpO1xuXG5cdFx0dGhpcy5nbG9iYWxFdmVudFNlcnZpY2UucHVibGlzaEludGVybmFsRXZlbnQoJ2Jsb2NraW5nQ3JlYXRlZCcsIHtcblx0XHRcdGJsb2NrZXJJZDogYmxvY2tlci5pZCxcblx0XHRcdGJsb2NrZWVJZDogYmxvY2tlZS5pZCxcblx0XHR9KTtcblxuXHRcdGlmICh0aGlzLnVzZXJFbnRpdHlTZXJ2aWNlLmlzTG9jYWxVc2VyKGJsb2NrZXIpICYmIHRoaXMudXNlckVudGl0eVNlcnZpY2UuaXNSZW1vdGVVc2VyKGJsb2NrZWUpKSB7XG5cdFx0XHRjb25zdCBjb250ZW50ID0gdGhpcy5hcFJlbmRlcmVyU2VydmljZS5hZGRDb250ZXh0KHRoaXMuYXBSZW5kZXJlclNlcnZpY2UucmVuZGVyQmxvY2soYmxvY2tpbmcpKTtcblx0XHRcdHRoaXMucXVldWVTZXJ2aWNlLmRlbGl2ZXIoYmxvY2tlciwgY29udGVudCwgYmxvY2tlZS5pbmJveCwgZmFsc2UpO1xuXHRcdH1cblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwcml2YXRlIGFzeW5jIGNhbmNlbFJlcXVlc3QoZm9sbG93ZXI6IE1pVXNlciwgZm9sbG93ZWU6IE1pVXNlciwgc2lsZW50ID0gZmFsc2UpIHtcblx0XHRjb25zdCByZXF1ZXN0ID0gYXdhaXQgdGhpcy5mb2xsb3dSZXF1ZXN0c1JlcG9zaXRvcnkuZmluZE9uZUJ5KHtcblx0XHRcdGZvbGxvd2VlSWQ6IGZvbGxvd2VlLmlkLFxuXHRcdFx0Zm9sbG93ZXJJZDogZm9sbG93ZXIuaWQsXG5cdFx0fSk7XG5cblx0XHRpZiAocmVxdWVzdCA9PSBudWxsKSB7XG5cdFx0XHRyZXR1cm47XG5cdFx0fVxuXG5cdFx0YXdhaXQgdGhpcy5mb2xsb3dSZXF1ZXN0c1JlcG9zaXRvcnkuZGVsZXRlKHtcblx0XHRcdGZvbGxvd2VlSWQ6IGZvbGxvd2VlLmlkLFxuXHRcdFx0Zm9sbG93ZXJJZDogZm9sbG93ZXIuaWQsXG5cdFx0fSk7XG5cblx0XHRpZiAodGhpcy51c2VyRW50aXR5U2VydmljZS5pc0xvY2FsVXNlcihmb2xsb3dlZSkpIHtcblx0XHRcdHRoaXMudXNlckVudGl0eVNlcnZpY2UucGFjayhmb2xsb3dlZSwgZm9sbG93ZWUsIHtcblx0XHRcdFx0c2NoZW1hOiAnTWVEZXRhaWxlZCcsXG5cdFx0XHR9KS50aGVuKHBhY2tlZCA9PiB0aGlzLmdsb2JhbEV2ZW50U2VydmljZS5wdWJsaXNoTWFpblN0cmVhbShmb2xsb3dlZS5pZCwgJ21lVXBkYXRlZCcsIHBhY2tlZCkpO1xuXHRcdH1cblxuXHRcdGlmICh0aGlzLnVzZXJFbnRpdHlTZXJ2aWNlLmlzTG9jYWxVc2VyKGZvbGxvd2VyKSAmJiAhc2lsZW50KSB7XG5cdFx0XHR0aGlzLnVzZXJFbnRpdHlTZXJ2aWNlLnBhY2soZm9sbG93ZWUsIGZvbGxvd2VyLCB7XG5cdFx0XHRcdHNjaGVtYTogJ1VzZXJEZXRhaWxlZE5vdE1lJyxcblx0XHRcdH0pLnRoZW4oYXN5bmMgcGFja2VkID0+IHtcblx0XHRcdFx0dGhpcy5nbG9iYWxFdmVudFNlcnZpY2UucHVibGlzaE1haW5TdHJlYW0oZm9sbG93ZXIuaWQsICd1bmZvbGxvdycsIHBhY2tlZCk7XG5cdFx0XHRcdHRoaXMud2ViaG9va1NlcnZpY2UuZW5xdWV1ZVVzZXJXZWJob29rKGZvbGxvd2VyLmlkLCAndW5mb2xsb3cnLCB7IHVzZXI6IHBhY2tlZCB9KTtcblx0XHRcdH0pO1xuXHRcdH1cblxuXHRcdC8vIOODquODouODvOODiOOBq+ODleOCqeODreODvOODquOCr+OCqOOCueODiOOCkuOBl+OBpuOBhOOBn+OCiVVuZG9Gb2xsb3fpgIHkv6Fcblx0XHRpZiAodGhpcy51c2VyRW50aXR5U2VydmljZS5pc0xvY2FsVXNlcihmb2xsb3dlcikgJiYgdGhpcy51c2VyRW50aXR5U2VydmljZS5pc1JlbW90ZVVzZXIoZm9sbG93ZWUpKSB7XG5cdFx0XHRjb25zdCBjb250ZW50ID0gdGhpcy5hcFJlbmRlcmVyU2VydmljZS5hZGRDb250ZXh0KHRoaXMuYXBSZW5kZXJlclNlcnZpY2UucmVuZGVyVW5kbyh0aGlzLmFwUmVuZGVyZXJTZXJ2aWNlLnJlbmRlckZvbGxvdyhmb2xsb3dlciwgZm9sbG93ZWUpLCBmb2xsb3dlcikpO1xuXHRcdFx0dGhpcy5xdWV1ZVNlcnZpY2UuZGVsaXZlcihmb2xsb3dlciwgY29udGVudCwgZm9sbG93ZWUuaW5ib3gsIGZhbHNlKTtcblx0XHR9XG5cblx0XHQvLyDjg6rjg6Ljg7zjg4jjgYvjgonjg5Xjgqnjg63jg7zjg6rjgq/jgqjjgrnjg4jjgpLlj5fjgZHjgabjgYTjgZ/jgolSZWplY3TpgIHkv6Fcblx0XHRpZiAodGhpcy51c2VyRW50aXR5U2VydmljZS5pc1JlbW90ZVVzZXIoZm9sbG93ZXIpICYmIHRoaXMudXNlckVudGl0eVNlcnZpY2UuaXNMb2NhbFVzZXIoZm9sbG93ZWUpKSB7XG5cdFx0XHRjb25zdCBjb250ZW50ID0gdGhpcy5hcFJlbmRlcmVyU2VydmljZS5hZGRDb250ZXh0KHRoaXMuYXBSZW5kZXJlclNlcnZpY2UucmVuZGVyUmVqZWN0KHRoaXMuYXBSZW5kZXJlclNlcnZpY2UucmVuZGVyRm9sbG93KGZvbGxvd2VyLCBmb2xsb3dlZSwgcmVxdWVzdC5yZXF1ZXN0SWQhKSwgZm9sbG93ZWUpKTtcblx0XHRcdHRoaXMucXVldWVTZXJ2aWNlLmRlbGl2ZXIoZm9sbG93ZWUsIGNvbnRlbnQsIGZvbGxvd2VyLmluYm94LCBmYWxzZSk7XG5cdFx0fVxuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHByaXZhdGUgYXN5bmMgcmVtb3ZlRnJvbUxpc3QobGlzdE93bmVyOiBNaVVzZXIsIHVzZXI6IE1pVXNlcikge1xuXHRcdGNvbnN0IHVzZXJMaXN0cyA9IGF3YWl0IHRoaXMudXNlckxpc3RzUmVwb3NpdG9yeS5maW5kQnkoe1xuXHRcdFx0dXNlcklkOiBsaXN0T3duZXIuaWQsXG5cdFx0fSk7XG5cblx0XHRmb3IgKGNvbnN0IHVzZXJMaXN0IG9mIHVzZXJMaXN0cykge1xuXHRcdFx0YXdhaXQgdGhpcy51c2VyTGlzdE1lbWJlcnNoaXBzUmVwb3NpdG9yeS5kZWxldGUoe1xuXHRcdFx0XHR1c2VyTGlzdElkOiB1c2VyTGlzdC5pZCxcblx0XHRcdFx0dXNlcklkOiB1c2VyLmlkLFxuXHRcdFx0fSk7XG5cdFx0fVxuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyB1bmJsb2NrKGJsb2NrZXI6IE1pVXNlciwgYmxvY2tlZTogTWlVc2VyKSB7XG5cdFx0Y29uc3QgYmxvY2tpbmcgPSBhd2FpdCB0aGlzLmJsb2NraW5nc1JlcG9zaXRvcnkuZmluZE9uZUJ5KHtcblx0XHRcdGJsb2NrZXJJZDogYmxvY2tlci5pZCxcblx0XHRcdGJsb2NrZWVJZDogYmxvY2tlZS5pZCxcblx0XHR9KTtcblxuXHRcdGlmIChibG9ja2luZyA9PSBudWxsKSB7XG5cdFx0XHR0aGlzLmxvZ2dlci53YXJuKCfjg5bjg63jg4Pjgq/op6PpmaTjgYzjg6rjgq/jgqjjgrnjg4jjgZXjgozjgb7jgZfjgZ/jgYzjg5bjg63jg4Pjgq/jgZfjgabjgYTjgb7jgZvjgpPjgafjgZfjgZ8nKTtcblx0XHRcdHJldHVybjtcblx0XHR9XG5cblx0XHQvLyBTaW5jZSB3ZSBhbHJlYWR5IGhhdmUgdGhlIGJsb2NrZXIgYW5kIGJsb2NrZWUsIHdlIGRvIG5vdCBuZWVkIHRvIGZldGNoXG5cdFx0Ly8gdGhlbSBpbiB0aGUgcXVlcnkgYWJvdmUgYW5kIGNhbiBqdXN0IG1hbnVhbGx5IGluc2VydCB0aGVtIGhlcmUuXG5cdFx0YmxvY2tpbmcuYmxvY2tlciA9IGJsb2NrZXI7XG5cdFx0YmxvY2tpbmcuYmxvY2tlZSA9IGJsb2NrZWU7XG5cblx0XHRhd2FpdCB0aGlzLmJsb2NraW5nc1JlcG9zaXRvcnkuZGVsZXRlKGJsb2NraW5nLmlkKTtcblxuXHRcdHRoaXMuY2FjaGVTZXJ2aWNlLnVzZXJCbG9ja2luZ0NhY2hlLnJlZnJlc2goYmxvY2tlci5pZCk7XG5cdFx0dGhpcy5jYWNoZVNlcnZpY2UudXNlckJsb2NrZWRDYWNoZS5yZWZyZXNoKGJsb2NrZWUuaWQpO1xuXG5cdFx0dGhpcy5nbG9iYWxFdmVudFNlcnZpY2UucHVibGlzaEludGVybmFsRXZlbnQoJ2Jsb2NraW5nRGVsZXRlZCcsIHtcblx0XHRcdGJsb2NrZXJJZDogYmxvY2tlci5pZCxcblx0XHRcdGJsb2NrZWVJZDogYmxvY2tlZS5pZCxcblx0XHR9KTtcblxuXHRcdC8vIGRlbGl2ZXIgaWYgcmVtb3RlIGJsb2tpbmdcblx0XHRpZiAodGhpcy51c2VyRW50aXR5U2VydmljZS5pc0xvY2FsVXNlcihibG9ja2VyKSAmJiB0aGlzLnVzZXJFbnRpdHlTZXJ2aWNlLmlzUmVtb3RlVXNlcihibG9ja2VlKSkge1xuXHRcdFx0Y29uc3QgY29udGVudCA9IHRoaXMuYXBSZW5kZXJlclNlcnZpY2UuYWRkQ29udGV4dCh0aGlzLmFwUmVuZGVyZXJTZXJ2aWNlLnJlbmRlclVuZG8odGhpcy5hcFJlbmRlcmVyU2VydmljZS5yZW5kZXJCbG9jayhibG9ja2luZyksIGJsb2NrZXIpKTtcblx0XHRcdHRoaXMucXVldWVTZXJ2aWNlLmRlbGl2ZXIoYmxvY2tlciwgY29udGVudCwgYmxvY2tlZS5pbmJveCwgZmFsc2UpO1xuXHRcdH1cblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgY2hlY2tCbG9ja2VkKGJsb2NrZXJJZDogTWlVc2VyWydpZCddLCBibG9ja2VlSWQ6IE1pVXNlclsnaWQnXSk6IFByb21pc2U8Ym9vbGVhbj4ge1xuXHRcdHJldHVybiAoYXdhaXQgdGhpcy5jYWNoZVNlcnZpY2UudXNlckJsb2NraW5nQ2FjaGUuZmV0Y2goYmxvY2tlcklkKSkuaGFzKGJsb2NrZWVJZCk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJJbmplY3QiLCJJbmplY3RhYmxlIiwiTW9kdWxlUmVmIiwiSWRTZXJ2aWNlIiwiUXVldWVTZXJ2aWNlIiwiR2xvYmFsRXZlbnRTZXJ2aWNlIiwiREkiLCJVc2VyRW50aXR5U2VydmljZSIsIkFwUmVuZGVyZXJTZXJ2aWNlIiwiTG9nZ2VyU2VydmljZSIsIlVzZXJXZWJob29rU2VydmljZSIsImJpbmRUaGlzIiwiQ2FjaGVTZXJ2aWNlIiwiVXNlckJsb2NraW5nU2VydmljZSIsImxvZ2dlciIsInVzZXJGb2xsb3dpbmdTZXJ2aWNlIiwibW9kdWxlUmVmIiwiZm9sbG93UmVxdWVzdHNSZXBvc2l0b3J5IiwiYmxvY2tpbmdzUmVwb3NpdG9yeSIsInVzZXJMaXN0c1JlcG9zaXRvcnkiLCJ1c2VyTGlzdE1lbWJlcnNoaXBzUmVwb3NpdG9yeSIsImNhY2hlU2VydmljZSIsInVzZXJFbnRpdHlTZXJ2aWNlIiwiaWRTZXJ2aWNlIiwicXVldWVTZXJ2aWNlIiwiZ2xvYmFsRXZlbnRTZXJ2aWNlIiwid2ViaG9va1NlcnZpY2UiLCJhcFJlbmRlcmVyU2VydmljZSIsImxvZ2dlclNlcnZpY2UiLCJnZXRMb2dnZXIiLCJvbk1vZHVsZUluaXQiLCJnZXQiLCJibG9jayIsImJsb2NrZXIiLCJibG9ja2VlIiwic2lsZW50IiwiUHJvbWlzZSIsImFsbCIsImNhbmNlbFJlcXVlc3QiLCJ1bmZvbGxvdyIsInJlbW92ZUZyb21MaXN0IiwiYmxvY2tpbmciLCJpZCIsImdlbiIsImJsb2NrZXJJZCIsImJsb2NrZWVJZCIsImluc2VydCIsInVzZXJCbG9ja2luZ0NhY2hlIiwicmVmcmVzaCIsInVzZXJCbG9ja2VkQ2FjaGUiLCJwdWJsaXNoSW50ZXJuYWxFdmVudCIsImlzTG9jYWxVc2VyIiwiaXNSZW1vdGVVc2VyIiwiY29udGVudCIsImFkZENvbnRleHQiLCJyZW5kZXJCbG9jayIsImRlbGl2ZXIiLCJpbmJveCIsImZvbGxvd2VyIiwiZm9sbG93ZWUiLCJyZXF1ZXN0IiwiZmluZE9uZUJ5IiwiZm9sbG93ZWVJZCIsImZvbGxvd2VySWQiLCJkZWxldGUiLCJwYWNrIiwic2NoZW1hIiwidGhlbiIsInBhY2tlZCIsInB1Ymxpc2hNYWluU3RyZWFtIiwiZW5xdWV1ZVVzZXJXZWJob29rIiwidXNlciIsInJlbmRlclVuZG8iLCJyZW5kZXJGb2xsb3ciLCJyZW5kZXJSZWplY3QiLCJyZXF1ZXN0SWQiLCJsaXN0T3duZXIiLCJ1c2VyTGlzdHMiLCJmaW5kQnkiLCJ1c2VySWQiLCJ1c2VyTGlzdCIsInVzZXJMaXN0SWQiLCJ1bmJsb2NrIiwid2FybiIsImNoZWNrQmxvY2tlZCIsImZldGNoIiwiaGFzIl0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLE1BQU0sRUFBRUMsVUFBVSxRQUFzQixpQkFBaUI7QUFDbEUsU0FBU0MsU0FBUyxRQUFRLGVBQWU7QUFDekMsU0FBU0MsU0FBUyxRQUFRLGlCQUFzQjtBQUdoRCxTQUFTQyxZQUFZLFFBQVEsb0JBQXlCO0FBQ3RELFNBQVNDLGtCQUFrQixRQUFRLDBCQUErQjtBQUNsRSxTQUFTQyxFQUFFLFFBQVEsbUJBQWtCO0FBR3JDLFNBQVNDLGlCQUFpQixRQUFRLGtDQUF1QztBQUN6RSxTQUFTQyxpQkFBaUIsUUFBUSxxQ0FBMEM7QUFDNUUsU0FBU0MsYUFBYSxRQUFRLHFCQUEwQjtBQUN4RCxTQUFTQyxrQkFBa0IsUUFBUSwwQkFBK0I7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