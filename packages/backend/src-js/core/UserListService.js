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
import { ModuleRef } from "@nestjs/core";
import { IdService } from "./IdService.js";
import { GlobalEventService } from "./GlobalEventService.js";
import { DI } from "../di-symbols.js";
import { UserEntityService } from "./entities/UserEntityService.js";
import { bindThis } from "../decorators.js";
import { QueueService } from "./QueueService.js";
import { RedisKVCache } from "../misc/cache.js";
import { RoleService } from "./RoleService.js";
import { SystemAccountService } from "./SystemAccountService.js";
export class UserListService {
    moduleRef;
    redisClient;
    redisForSub;
    userListMembershipsRepository;
    userEntityService;
    idService;
    globalEventService;
    queueService;
    systemAccountService;
    static TooManyUsersError = class extends Error {
    };
    membersCache;
    roleService;
    constructor(moduleRef, redisClient, redisForSub, userListMembershipsRepository, userEntityService, idService, globalEventService, queueService, systemAccountService){
        this.moduleRef = moduleRef;
        this.redisClient = redisClient;
        this.redisForSub = redisForSub;
        this.userListMembershipsRepository = userListMembershipsRepository;
        this.userEntityService = userEntityService;
        this.idService = idService;
        this.globalEventService = globalEventService;
        this.queueService = queueService;
        this.systemAccountService = systemAccountService;
        this.membersCache = new RedisKVCache(this.redisClient, 'userListMembers', {
            lifetime: 1000 * 60 * 30,
            memoryCacheLifetime: 1000 * 60,
            fetcher: (key)=>this.userListMembershipsRepository.find({
                    where: {
                        userListId: key
                    },
                    select: [
                        'userId'
                    ]
                }).then((xs)=>new Set(xs.map((x)=>x.userId))),
            toRedisConverter: (value)=>JSON.stringify(Array.from(value)),
            fromRedisConverter: (value)=>new Set(JSON.parse(value))
        });
        this.redisForSub.on('message', this.onMessage);
    }
    async onModuleInit() {
        this.roleService = this.moduleRef.get(RoleService.name);
    }
    async onMessage(_, data) {
        const obj = JSON.parse(data);
        if (obj.channel === 'internal') {
            const { type, body } = obj.message;
            switch(type){
                case 'userListMemberAdded':
                    {
                        const { userListId, memberId } = body;
                        const members = await this.membersCache.get(userListId);
                        if (members) {
                            members.add(memberId);
                        }
                        break;
                    }
                case 'userListMemberRemoved':
                    {
                        const { userListId, memberId } = body;
                        const members = await this.membersCache.get(userListId);
                        if (members) {
                            members.delete(memberId);
                        }
                        break;
                    }
                default:
                    break;
            }
        }
    }
    async addMember(target, list, me, options = {}) {
        const currentCount = await this.userListMembershipsRepository.countBy({
            userListId: list.id
        });
        if (currentCount >= (await this.roleService.getUserPolicies(me.id)).userEachUserListsLimit) {
            throw new UserListService.TooManyUsersError();
        }
        await this.userListMembershipsRepository.insert({
            id: this.idService.gen(),
            userId: target.id,
            userListId: list.id,
            userListUserId: list.userId,
            withReplies: options.withReplies ?? false
        });
        this.globalEventService.publishInternalEvent('userListMemberAdded', {
            userListId: list.id,
            memberId: target.id
        });
        this.globalEventService.publishUserListStream(list.id, 'userAdded', await this.userEntityService.pack(target));
        // このインスタンス内にこのリモートユーザーをフォローしているユーザーがいなくても投稿を受け取るためにダミーのユーザーがフォローしたということにする
        if (this.userEntityService.isRemoteUser(target)) {
            const proxy = await this.systemAccountService.fetch('proxy');
            this.queueService.createFollowJob([
                {
                    from: {
                        id: proxy.id
                    },
                    to: {
                        id: target.id
                    }
                }
            ]);
        }
    }
    async removeMember(target, list) {
        await this.userListMembershipsRepository.delete({
            userId: target.id,
            userListId: list.id
        });
        this.globalEventService.publishInternalEvent('userListMemberRemoved', {
            userListId: list.id,
            memberId: target.id
        });
        this.globalEventService.publishUserListStream(list.id, 'userRemoved', await this.userEntityService.pack(target));
    }
    async updateMembership(target, list, options) {
        const membership = await this.userListMembershipsRepository.findOneBy({
            userId: target.id,
            userListId: list.id
        });
        if (membership == null) {
            throw new Error('User is not a member of the list');
        }
        await this.userListMembershipsRepository.update({
            id: membership.id
        }, {
            withReplies: options.withReplies
        });
    }
    dispose() {
        this.redisForSub.off('message', this.onMessage);
        this.membersCache.dispose();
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
], UserListService.prototype, "onMessage", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiUser === "undefined" ? Object : MiUser,
        typeof MiUserList === "undefined" ? Object : MiUserList,
        typeof MiUser === "undefined" ? Object : MiUser,
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], UserListService.prototype, "addMember", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiUser === "undefined" ? Object : MiUser,
        typeof MiUserList === "undefined" ? Object : MiUserList
    ]),
    _ts_metadata("design:returntype", Promise)
], UserListService.prototype, "removeMember", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiUser === "undefined" ? Object : MiUser,
        typeof MiUserList === "undefined" ? Object : MiUserList,
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], UserListService.prototype, "updateMembership", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", []),
    _ts_metadata("design:returntype", void 0)
], UserListService.prototype, "dispose", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object
    ]),
    _ts_metadata("design:returntype", void 0)
], UserListService.prototype, "onApplicationShutdown", null);
UserListService = _ts_decorate([
    Injectable(),
    _ts_param(1, Inject(DI.redis)),
    _ts_param(2, Inject(DI.redisForSub)),
    _ts_param(3, Inject(DI.userListMembershipsRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof ModuleRef === "undefined" ? Object : ModuleRef,
        typeof Redis === "undefined" || typeof Redis.Redis === "undefined" ? Object : Redis.Redis,
        typeof Redis === "undefined" || typeof Redis.Redis === "undefined" ? Object : Redis.Redis,
        typeof UserListMembershipsRepository === "undefined" ? Object : UserListMembershipsRepository,
        typeof UserEntityService === "undefined" ? Object : UserEntityService,
        typeof IdService === "undefined" ? Object : IdService,
        typeof GlobalEventService === "undefined" ? Object : GlobalEventService,
        typeof QueueService === "undefined" ? Object : QueueService,
        typeof SystemAccountService === "undefined" ? Object : SystemAccountService
    ])
], UserListService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9jb3JlL1VzZXJMaXN0U2VydmljZS50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0LCBJbmplY3RhYmxlLCBPbkFwcGxpY2F0aW9uU2h1dGRvd24sIE9uTW9kdWxlSW5pdCB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCAqIGFzIFJlZGlzIGZyb20gJ2lvcmVkaXMnO1xuaW1wb3J0IHsgTW9kdWxlUmVmIH0gZnJvbSAnQG5lc3Rqcy9jb3JlJztcbmltcG9ydCB0eXBlIHsgVXNlckxpc3RNZW1iZXJzaGlwc1JlcG9zaXRvcnkgfSBmcm9tICdAL21vZGVscy9fLmpzJztcbmltcG9ydCB0eXBlIHsgTWlVc2VyIH0gZnJvbSAnQC9tb2RlbHMvVXNlci5qcyc7XG5pbXBvcnQgdHlwZSB7IE1pVXNlckxpc3QgfSBmcm9tICdAL21vZGVscy9Vc2VyTGlzdC5qcyc7XG5pbXBvcnQgdHlwZSB7IE1pVXNlckxpc3RNZW1iZXJzaGlwIH0gZnJvbSAnQC9tb2RlbHMvVXNlckxpc3RNZW1iZXJzaGlwLmpzJztcbmltcG9ydCB7IElkU2VydmljZSB9IGZyb20gJ0AvY29yZS9JZFNlcnZpY2UuanMnO1xuaW1wb3J0IHR5cGUgeyBHbG9iYWxFdmVudHMgfSBmcm9tICdAL2NvcmUvR2xvYmFsRXZlbnRTZXJ2aWNlLmpzJztcbmltcG9ydCB7IEdsb2JhbEV2ZW50U2VydmljZSB9IGZyb20gJ0AvY29yZS9HbG9iYWxFdmVudFNlcnZpY2UuanMnO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuaW1wb3J0IHsgVXNlckVudGl0eVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvZW50aXRpZXMvVXNlckVudGl0eVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgYmluZFRoaXMgfSBmcm9tICdAL2RlY29yYXRvcnMuanMnO1xuaW1wb3J0IHsgUXVldWVTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL1F1ZXVlU2VydmljZS5qcyc7XG5pbXBvcnQgeyBSZWRpc0tWQ2FjaGUgfSBmcm9tICdAL21pc2MvY2FjaGUuanMnO1xuaW1wb3J0IHsgUm9sZVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvUm9sZVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgU3lzdGVtQWNjb3VudFNlcnZpY2UgfSBmcm9tICdAL2NvcmUvU3lzdGVtQWNjb3VudFNlcnZpY2UuanMnO1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgY2xhc3MgVXNlckxpc3RTZXJ2aWNlIGltcGxlbWVudHMgT25BcHBsaWNhdGlvblNodXRkb3duLCBPbk1vZHVsZUluaXQge1xuXHRwdWJsaWMgc3RhdGljIFRvb01hbnlVc2Vyc0Vycm9yID0gY2xhc3MgZXh0ZW5kcyBFcnJvciB7fTtcblxuXHRwdWJsaWMgbWVtYmVyc0NhY2hlOiBSZWRpc0tWQ2FjaGU8U2V0PHN0cmluZz4+O1xuXHRwcml2YXRlIHJvbGVTZXJ2aWNlOiBSb2xlU2VydmljZTtcblxuXHRjb25zdHJ1Y3Rvcihcblx0XHRwcml2YXRlIG1vZHVsZVJlZjogTW9kdWxlUmVmLFxuXG5cdFx0QEluamVjdChESS5yZWRpcylcblx0XHRwcml2YXRlIHJlZGlzQ2xpZW50OiBSZWRpcy5SZWRpcyxcblxuXHRcdEBJbmplY3QoREkucmVkaXNGb3JTdWIpXG5cdFx0cHJpdmF0ZSByZWRpc0ZvclN1YjogUmVkaXMuUmVkaXMsXG5cblx0XHRASW5qZWN0KERJLnVzZXJMaXN0TWVtYmVyc2hpcHNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgdXNlckxpc3RNZW1iZXJzaGlwc1JlcG9zaXRvcnk6IFVzZXJMaXN0TWVtYmVyc2hpcHNSZXBvc2l0b3J5LFxuXG5cdFx0cHJpdmF0ZSB1c2VyRW50aXR5U2VydmljZTogVXNlckVudGl0eVNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBpZFNlcnZpY2U6IElkU2VydmljZSxcblx0XHRwcml2YXRlIGdsb2JhbEV2ZW50U2VydmljZTogR2xvYmFsRXZlbnRTZXJ2aWNlLFxuXHRcdHByaXZhdGUgcXVldWVTZXJ2aWNlOiBRdWV1ZVNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBzeXN0ZW1BY2NvdW50U2VydmljZTogU3lzdGVtQWNjb3VudFNlcnZpY2UsXG5cdCkge1xuXHRcdHRoaXMubWVtYmVyc0NhY2hlID0gbmV3IFJlZGlzS1ZDYWNoZTxTZXQ8c3RyaW5nPj4odGhpcy5yZWRpc0NsaWVudCwgJ3VzZXJMaXN0TWVtYmVycycsIHtcblx0XHRcdGxpZmV0aW1lOiAxMDAwICogNjAgKiAzMCwgLy8gMzBtXG5cdFx0XHRtZW1vcnlDYWNoZUxpZmV0aW1lOiAxMDAwICogNjAsIC8vIDFtXG5cdFx0XHRmZXRjaGVyOiAoa2V5KSA9PiB0aGlzLnVzZXJMaXN0TWVtYmVyc2hpcHNSZXBvc2l0b3J5LmZpbmQoeyB3aGVyZTogeyB1c2VyTGlzdElkOiBrZXkgfSwgc2VsZWN0OiBbJ3VzZXJJZCddIH0pLnRoZW4oeHMgPT4gbmV3IFNldCh4cy5tYXAoeCA9PiB4LnVzZXJJZCkpKSxcblx0XHRcdHRvUmVkaXNDb252ZXJ0ZXI6ICh2YWx1ZSkgPT4gSlNPTi5zdHJpbmdpZnkoQXJyYXkuZnJvbSh2YWx1ZSkpLFxuXHRcdFx0ZnJvbVJlZGlzQ29udmVydGVyOiAodmFsdWUpID0+IG5ldyBTZXQoSlNPTi5wYXJzZSh2YWx1ZSkpLFxuXHRcdH0pO1xuXG5cdFx0dGhpcy5yZWRpc0ZvclN1Yi5vbignbWVzc2FnZScsIHRoaXMub25NZXNzYWdlKTtcblx0fVxuXG5cdGFzeW5jIG9uTW9kdWxlSW5pdCgpIHtcblx0XHR0aGlzLnJvbGVTZXJ2aWNlID0gdGhpcy5tb2R1bGVSZWYuZ2V0KFJvbGVTZXJ2aWNlLm5hbWUpO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHByaXZhdGUgYXN5bmMgb25NZXNzYWdlKF86IHN0cmluZywgZGF0YTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPiB7XG5cdFx0Y29uc3Qgb2JqID0gSlNPTi5wYXJzZShkYXRhKTtcblxuXHRcdGlmIChvYmouY2hhbm5lbCA9PT0gJ2ludGVybmFsJykge1xuXHRcdFx0Y29uc3QgeyB0eXBlLCBib2R5IH0gPSBvYmoubWVzc2FnZSBhcyBHbG9iYWxFdmVudHNbJ2ludGVybmFsJ11bJ3BheWxvYWQnXTtcblx0XHRcdHN3aXRjaCAodHlwZSkge1xuXHRcdFx0XHRjYXNlICd1c2VyTGlzdE1lbWJlckFkZGVkJzoge1xuXHRcdFx0XHRcdGNvbnN0IHsgdXNlckxpc3RJZCwgbWVtYmVySWQgfSA9IGJvZHk7XG5cdFx0XHRcdFx0Y29uc3QgbWVtYmVycyA9IGF3YWl0IHRoaXMubWVtYmVyc0NhY2hlLmdldCh1c2VyTGlzdElkKTtcblx0XHRcdFx0XHRpZiAobWVtYmVycykge1xuXHRcdFx0XHRcdFx0bWVtYmVycy5hZGQobWVtYmVySWQpO1xuXHRcdFx0XHRcdH1cblx0XHRcdFx0XHRicmVhaztcblx0XHRcdFx0fVxuXHRcdFx0XHRjYXNlICd1c2VyTGlzdE1lbWJlclJlbW92ZWQnOiB7XG5cdFx0XHRcdFx0Y29uc3QgeyB1c2VyTGlzdElkLCBtZW1iZXJJZCB9ID0gYm9keTtcblx0XHRcdFx0XHRjb25zdCBtZW1iZXJzID0gYXdhaXQgdGhpcy5tZW1iZXJzQ2FjaGUuZ2V0KHVzZXJMaXN0SWQpO1xuXHRcdFx0XHRcdGlmIChtZW1iZXJzKSB7XG5cdFx0XHRcdFx0XHRtZW1iZXJzLmRlbGV0ZShtZW1iZXJJZCk7XG5cdFx0XHRcdFx0fVxuXHRcdFx0XHRcdGJyZWFrO1xuXHRcdFx0XHR9XG5cdFx0XHRcdGRlZmF1bHQ6XG5cdFx0XHRcdFx0YnJlYWs7XG5cdFx0XHR9XG5cdFx0fVxuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyBhZGRNZW1iZXIodGFyZ2V0OiBNaVVzZXIsIGxpc3Q6IE1pVXNlckxpc3QsIG1lOiBNaVVzZXIsIG9wdGlvbnM6IHsgd2l0aFJlcGxpZXM/OiBib29sZWFuIH0gPSB7fSkge1xuXHRcdGNvbnN0IGN1cnJlbnRDb3VudCA9IGF3YWl0IHRoaXMudXNlckxpc3RNZW1iZXJzaGlwc1JlcG9zaXRvcnkuY291bnRCeSh7XG5cdFx0XHR1c2VyTGlzdElkOiBsaXN0LmlkLFxuXHRcdH0pO1xuXHRcdGlmIChjdXJyZW50Q291bnQgPj0gKGF3YWl0IHRoaXMucm9sZVNlcnZpY2UuZ2V0VXNlclBvbGljaWVzKG1lLmlkKSkudXNlckVhY2hVc2VyTGlzdHNMaW1pdCkge1xuXHRcdFx0dGhyb3cgbmV3IFVzZXJMaXN0U2VydmljZS5Ub29NYW55VXNlcnNFcnJvcigpO1xuXHRcdH1cblxuXHRcdGF3YWl0IHRoaXMudXNlckxpc3RNZW1iZXJzaGlwc1JlcG9zaXRvcnkuaW5zZXJ0KHtcblx0XHRcdGlkOiB0aGlzLmlkU2VydmljZS5nZW4oKSxcblx0XHRcdHVzZXJJZDogdGFyZ2V0LmlkLFxuXHRcdFx0dXNlckxpc3RJZDogbGlzdC5pZCxcblx0XHRcdHVzZXJMaXN0VXNlcklkOiBsaXN0LnVzZXJJZCxcblx0XHRcdHdpdGhSZXBsaWVzOiBvcHRpb25zLndpdGhSZXBsaWVzID8/IGZhbHNlLFxuXHRcdH0gYXMgTWlVc2VyTGlzdE1lbWJlcnNoaXApO1xuXG5cdFx0dGhpcy5nbG9iYWxFdmVudFNlcnZpY2UucHVibGlzaEludGVybmFsRXZlbnQoJ3VzZXJMaXN0TWVtYmVyQWRkZWQnLCB7IHVzZXJMaXN0SWQ6IGxpc3QuaWQsIG1lbWJlcklkOiB0YXJnZXQuaWQgfSk7XG5cdFx0dGhpcy5nbG9iYWxFdmVudFNlcnZpY2UucHVibGlzaFVzZXJMaXN0U3RyZWFtKGxpc3QuaWQsICd1c2VyQWRkZWQnLCBhd2FpdCB0aGlzLnVzZXJFbnRpdHlTZXJ2aWNlLnBhY2sodGFyZ2V0KSk7XG5cblx0XHQvLyDjgZPjga7jgqTjg7Pjgrnjgr/jg7PjgrnlhoXjgavjgZPjga7jg6rjg6Ljg7zjg4jjg6bjg7zjgrbjg7zjgpLjg5Xjgqnjg63jg7zjgZfjgabjgYTjgovjg6bjg7zjgrbjg7zjgYzjgYTjgarjgY/jgabjgoLmipXnqL/jgpLlj5fjgZHlj5bjgovjgZ/jgoHjgavjg4Djg5/jg7zjga7jg6bjg7zjgrbjg7zjgYzjg5Xjgqnjg63jg7zjgZfjgZ/jgajjgYTjgYbjgZPjgajjgavjgZnjgotcblx0XHRpZiAodGhpcy51c2VyRW50aXR5U2VydmljZS5pc1JlbW90ZVVzZXIodGFyZ2V0KSkge1xuXHRcdFx0Y29uc3QgcHJveHkgPSBhd2FpdCB0aGlzLnN5c3RlbUFjY291bnRTZXJ2aWNlLmZldGNoKCdwcm94eScpO1xuXHRcdFx0dGhpcy5xdWV1ZVNlcnZpY2UuY3JlYXRlRm9sbG93Sm9iKFt7IGZyb206IHsgaWQ6IHByb3h5LmlkIH0sIHRvOiB7IGlkOiB0YXJnZXQuaWQgfSB9XSk7XG5cdFx0fVxuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyByZW1vdmVNZW1iZXIodGFyZ2V0OiBNaVVzZXIsIGxpc3Q6IE1pVXNlckxpc3QpIHtcblx0XHRhd2FpdCB0aGlzLnVzZXJMaXN0TWVtYmVyc2hpcHNSZXBvc2l0b3J5LmRlbGV0ZSh7XG5cdFx0XHR1c2VySWQ6IHRhcmdldC5pZCxcblx0XHRcdHVzZXJMaXN0SWQ6IGxpc3QuaWQsXG5cdFx0fSk7XG5cblx0XHR0aGlzLmdsb2JhbEV2ZW50U2VydmljZS5wdWJsaXNoSW50ZXJuYWxFdmVudCgndXNlckxpc3RNZW1iZXJSZW1vdmVkJywgeyB1c2VyTGlzdElkOiBsaXN0LmlkLCBtZW1iZXJJZDogdGFyZ2V0LmlkIH0pO1xuXHRcdHRoaXMuZ2xvYmFsRXZlbnRTZXJ2aWNlLnB1Ymxpc2hVc2VyTGlzdFN0cmVhbShsaXN0LmlkLCAndXNlclJlbW92ZWQnLCBhd2FpdCB0aGlzLnVzZXJFbnRpdHlTZXJ2aWNlLnBhY2sodGFyZ2V0KSk7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIHVwZGF0ZU1lbWJlcnNoaXAodGFyZ2V0OiBNaVVzZXIsIGxpc3Q6IE1pVXNlckxpc3QsIG9wdGlvbnM6IHsgd2l0aFJlcGxpZXM/OiBib29sZWFuIH0pIHtcblx0XHRjb25zdCBtZW1iZXJzaGlwID0gYXdhaXQgdGhpcy51c2VyTGlzdE1lbWJlcnNoaXBzUmVwb3NpdG9yeS5maW5kT25lQnkoe1xuXHRcdFx0dXNlcklkOiB0YXJnZXQuaWQsXG5cdFx0XHR1c2VyTGlzdElkOiBsaXN0LmlkLFxuXHRcdH0pO1xuXG5cdFx0aWYgKG1lbWJlcnNoaXAgPT0gbnVsbCkge1xuXHRcdFx0dGhyb3cgbmV3IEVycm9yKCdVc2VyIGlzIG5vdCBhIG1lbWJlciBvZiB0aGUgbGlzdCcpO1xuXHRcdH1cblxuXHRcdGF3YWl0IHRoaXMudXNlckxpc3RNZW1iZXJzaGlwc1JlcG9zaXRvcnkudXBkYXRlKHtcblx0XHRcdGlkOiBtZW1iZXJzaGlwLmlkLFxuXHRcdH0sIHtcblx0XHRcdHdpdGhSZXBsaWVzOiBvcHRpb25zLndpdGhSZXBsaWVzLFxuXHRcdH0pO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBkaXNwb3NlKCk6IHZvaWQge1xuXHRcdHRoaXMucmVkaXNGb3JTdWIub2ZmKCdtZXNzYWdlJywgdGhpcy5vbk1lc3NhZ2UpO1xuXHRcdHRoaXMubWVtYmVyc0NhY2hlLmRpc3Bvc2UoKTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgb25BcHBsaWNhdGlvblNodXRkb3duKHNpZ25hbD86IHN0cmluZyB8IHVuZGVmaW5lZCk6IHZvaWQge1xuXHRcdHRoaXMuZGlzcG9zZSgpO1xuXHR9XG59XG4iXSwibmFtZXMiOlsiSW5qZWN0IiwiSW5qZWN0YWJsZSIsIlJlZGlzIiwiTW9kdWxlUmVmIiwiSWRTZXJ2aWNlIiwiR2xvYmFsRXZlbnRTZXJ2aWNlIiwiREkiLCJVc2VyRW50aXR5U2VydmljZSIsImJpbmRUaGlzIiwiUXVldWVTZXJ2aWNlIiwiUmVkaXNLVkNhY2hlIiwiUm9sZVNlcnZpY2UiLCJTeXN0ZW1BY2NvdW50U2VydmljZSIsIlVzZXJMaXN0U2VydmljZSIsIlRvb01hbnlVc2Vyc0Vycm9yIiwiRXJyb3IiLCJtZW1iZXJzQ2FjaGUiLCJyb2xlU2VydmljZSIsIm1vZHVsZVJlZiIsInJlZGlzQ2xpZW50IiwicmVkaXNGb3JTdWIiLCJ1c2VyTGlzdE1lbWJlcnNoaXBzUmVwb3NpdG9yeSIsInVzZXJFbnRpdHlTZXJ2aWNlIiwiaWRTZXJ2aWNlIiwiZ2xvYmFsRXZlbnRTZXJ2aWNlIiwicXVldWVTZXJ2aWNlIiwic3lzdGVtQWNjb3VudFNlcnZpY2UiLCJsaWZldGltZSIsIm1lbW9yeUNhY2hlTGlmZXRpbWUiLCJmZXRjaGVyIiwia2V5IiwiZmluZCIsIndoZXJlIiwidXNlckxpc3RJZCIsInNlbGVjdCIsInRoZW4iLCJ4cyIsIlNldCIsIm1hcCIsIngiLCJ1c2VySWQiLCJ0b1JlZGlzQ29udmVydGVyIiwidmFsdWUiLCJKU09OIiwic3RyaW5naWZ5IiwiQXJyYXkiLCJmcm9tIiwiZnJvbVJlZGlzQ29udmVydGVyIiwicGFyc2UiLCJvbiIsIm9uTWVzc2FnZSIsIm9uTW9kdWxlSW5pdCIsImdldCIsIm5hbWUiLCJfIiwiZGF0YSIsIm9iaiIsImNoYW5uZWwiLCJ0eXBlIiwiYm9keSIsIm1lc3NhZ2UiLCJtZW1iZXJJZCIsIm1lbWJlcnMiLCJhZGQiLCJkZWxldGUiLCJhZGRNZW1iZXIiLCJ0YXJnZXQiLCJsaXN0IiwibWUiLCJvcHRpb25zIiwiY3VycmVudENvdW50IiwiY291bnRCeSIsImlkIiwiZ2V0VXNlclBvbGljaWVzIiwidXNlckVhY2hVc2VyTGlzdHNMaW1pdCIsImluc2VydCIsImdlbiIsInVzZXJMaXN0VXNlcklkIiwid2l0aFJlcGxpZXMiLCJwdWJsaXNoSW50ZXJuYWxFdmVudCIsInB1Ymxpc2hVc2VyTGlzdFN0cmVhbSIsInBhY2siLCJpc1JlbW90ZVVzZXIiLCJwcm94eSIsImZldGNoIiwiY3JlYXRlRm9sbG93Sm9iIiwidG8iLCJyZW1vdmVNZW1iZXIiLCJ1cGRhdGVNZW1iZXJzaGlwIiwibWVtYmVyc2hpcCIsImZpbmRPbmVCeSIsInVwZGF0ZSIsImRpc3Bvc2UiLCJvZmYiLCJvbkFwcGxpY2F0aW9uU2h1dGRvd24iLCJzaWduYWwiLCJyZWRpcyJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxNQUFNLEVBQUVDLFVBQVUsUUFBNkMsaUJBQWlCO0FBQ3pGLFlBQVlDLFdBQVcsVUFBVTtBQUNqQyxTQUFTQyxTQUFTLFFBQVEsZUFBZTtBQUt6QyxTQUFTQyxTQUFTLFFBQVEsaUJBQXNCO0FBRWhELFNBQVNDLGtCQUFrQixRQUFRLDBCQUErQjtBQUNsRSxTQUFTQyxFQUFFLFFBQVEsbUJBQWtCO0FBQ3JDLFNBQVNDLGlCQUFpQixRQUFRLGtDQUF1QztBQUN6RSxTQUFTQyxRQUFRLFFBQVEsbUJBQWtCO0FBQzNDLFNBQVNDLFlBQVksUUFBUSxvQkFBeUI7QUFDdEQsU0FBU0MsWUFBWSxRQUFRLG1CQUFrQjtBQUMvQyxTQUFTQyxXQUFXLFFBQVEsbUJBQXdCO0FBQ3BELFNBQVNDLG9CQUFvQixRQUFRLDRCQUFpQztBQUd0RSxPQUFPLE1BQU1DOzs7Ozs7Ozs7O0lBQ1osT0FBY0Msb0JBQW9CLGNBQWNDO0lBQU8sRUFBRTtJQUVsREMsYUFBd0M7SUFDdkNDLFlBQXlCO0lBRWpDLFlBQ0MsQUFBUUMsU0FBb0IsRUFFNUIsQUFDUUMsV0FBd0IsRUFFaEMsQUFDUUMsV0FBd0IsRUFFaEMsQUFDUUMsNkJBQTRELEVBRXBFLEFBQVFDLGlCQUFvQyxFQUM1QyxBQUFRQyxTQUFvQixFQUM1QixBQUFRQyxrQkFBc0MsRUFDOUMsQUFBUUMsWUFBMEIsRUFDbEMsQUFBUUMsb0JBQTBDLENBQ2pEO2FBaEJPUixZQUFBQTthQUdBQyxjQUFBQTthQUdBQyxjQUFBQTthQUdBQyxnQ0FBQUE7YUFFQUMsb0JBQUFBO2FBQ0FDLFlBQUFBO2FBQ0FDLHFCQUFBQTthQUNBQyxlQUFBQTthQUNBQyx1QkFBQUE7UUFFUixJQUFJLENBQUNWLFlBQVksR0FBRyxJQUFJTixhQUEwQixJQUFJLENBQUNTLFdBQVcsRUFBRSxtQkFBbUI7WUFDdEZRLFVBQVUsT0FBTyxLQUFLO1lBQ3RCQyxxQkFBcUIsT0FBTztZQUM1QkMsU0FBUyxDQUFDQyxNQUFRLElBQUksQ0FBQ1QsNkJBQTZCLENBQUNVLElBQUksQ0FBQztvQkFBRUMsT0FBTzt3QkFBRUMsWUFBWUg7b0JBQUk7b0JBQUdJLFFBQVE7d0JBQUM7cUJBQVM7Z0JBQUMsR0FBR0MsSUFBSSxDQUFDQyxDQUFBQSxLQUFNLElBQUlDLElBQUlELEdBQUdFLEdBQUcsQ0FBQ0MsQ0FBQUEsSUFBS0EsRUFBRUMsTUFBTTtZQUNySkMsa0JBQWtCLENBQUNDLFFBQVVDLEtBQUtDLFNBQVMsQ0FBQ0MsTUFBTUMsSUFBSSxDQUFDSjtZQUN2REssb0JBQW9CLENBQUNMLFFBQVUsSUFBSUwsSUFBSU0sS0FBS0ssS0FBSyxDQUFDTjtRQUNuRDtRQUVBLElBQUksQ0FBQ3RCLFdBQVcsQ0FBQzZCLEVBQUUsQ0FBQyxXQUFXLElBQUksQ0FBQ0MsU0FBUztJQUM5QztJQUVBLE1BQU1DLGVBQWU7UUFDcEIsSUFBSSxDQUFDbEMsV0FBVyxHQUFHLElBQUksQ0FBQ0MsU0FBUyxDQUFDa0MsR0FBRyxDQUFDekMsWUFBWTBDLElBQUk7SUFDdkQ7SUFFQSxNQUNjSCxVQUFVSSxDQUFTLEVBQUVDLElBQVksRUFBaUI7UUFDL0QsTUFBTUMsTUFBTWIsS0FBS0ssS0FBSyxDQUFDTztRQUV2QixJQUFJQyxJQUFJQyxPQUFPLEtBQUssWUFBWTtZQUMvQixNQUFNLEVBQUVDLElBQUksRUFBRUMsSUFBSSxFQUFFLEdBQUdILElBQUlJLE9BQU87WUFDbEMsT0FBUUY7Z0JBQ1AsS0FBSztvQkFBdUI7d0JBQzNCLE1BQU0sRUFBRXpCLFVBQVUsRUFBRTRCLFFBQVEsRUFBRSxHQUFHRjt3QkFDakMsTUFBTUcsVUFBVSxNQUFNLElBQUksQ0FBQzlDLFlBQVksQ0FBQ29DLEdBQUcsQ0FBQ25CO3dCQUM1QyxJQUFJNkIsU0FBUzs0QkFDWkEsUUFBUUMsR0FBRyxDQUFDRjt3QkFDYjt3QkFDQTtvQkFDRDtnQkFDQSxLQUFLO29CQUF5Qjt3QkFDN0IsTUFBTSxFQUFFNUIsVUFBVSxFQUFFNEIsUUFBUSxFQUFFLEdBQUdGO3dCQUNqQyxNQUFNRyxVQUFVLE1BQU0sSUFBSSxDQUFDOUMsWUFBWSxDQUFDb0MsR0FBRyxDQUFDbkI7d0JBQzVDLElBQUk2QixTQUFTOzRCQUNaQSxRQUFRRSxNQUFNLENBQUNIO3dCQUNoQjt3QkFDQTtvQkFDRDtnQkFDQTtvQkFDQztZQUNGO1FBQ0Q7SUFDRDtJQUVBLE1BQ2FJLFVBQVVDLE1BQWMsRUFBRUMsSUFBZ0IsRUFBRUMsRUFBVSxFQUFFQyxVQUFxQyxDQUFDLENBQUMsRUFBRTtRQUM3RyxNQUFNQyxlQUFlLE1BQU0sSUFBSSxDQUFDakQsNkJBQTZCLENBQUNrRCxPQUFPLENBQUM7WUFDckV0QyxZQUFZa0MsS0FBS0ssRUFBRTtRQUNwQjtRQUNBLElBQUlGLGdCQUFnQixBQUFDLENBQUEsTUFBTSxJQUFJLENBQUNyRCxXQUFXLENBQUN3RCxlQUFlLENBQUNMLEdBQUdJLEVBQUUsQ0FBQSxFQUFHRSxzQkFBc0IsRUFBRTtZQUMzRixNQUFNLElBQUk3RCxnQkFBZ0JDLGlCQUFpQjtRQUM1QztRQUVBLE1BQU0sSUFBSSxDQUFDTyw2QkFBNkIsQ0FBQ3NELE1BQU0sQ0FBQztZQUMvQ0gsSUFBSSxJQUFJLENBQUNqRCxTQUFTLENBQUNxRCxHQUFHO1lBQ3RCcEMsUUFBUTBCLE9BQU9NLEVBQUU7WUFDakJ2QyxZQUFZa0MsS0FBS0ssRUFBRTtZQUNuQkssZ0JBQWdCVixLQUFLM0IsTUFBTTtZQUMzQnNDLGFBQWFULFFBQVFTLFdBQVcsSUFBSTtRQUNyQztRQUVBLElBQUksQ0FBQ3RELGtCQUFrQixDQUFDdUQsb0JBQW9CLENBQUMsdUJBQXVCO1lBQUU5QyxZQUFZa0MsS0FBS0ssRUFBRTtZQUFFWCxVQUFVSyxPQUFPTSxFQUFFO1FBQUM7UUFDL0csSUFBSSxDQUFDaEQsa0JBQWtCLENBQUN3RCxxQkFBcUIsQ0FBQ2IsS0FBS0ssRUFBRSxFQUFFLGFBQWEsTUFBTSxJQUFJLENBQUNsRCxpQkFBaUIsQ0FBQzJELElBQUksQ0FBQ2Y7UUFFdEcsMkVBQTJFO1FBQzNFLElBQUksSUFBSSxDQUFDNUMsaUJBQWlCLENBQUM0RCxZQUFZLENBQUNoQixTQUFTO1lBQ2hELE1BQU1pQixRQUFRLE1BQU0sSUFBSSxDQUFDekQsb0JBQW9CLENBQUMwRCxLQUFLLENBQUM7WUFDcEQsSUFBSSxDQUFDM0QsWUFBWSxDQUFDNEQsZUFBZSxDQUFDO2dCQUFDO29CQUFFdkMsTUFBTTt3QkFBRTBCLElBQUlXLE1BQU1YLEVBQUU7b0JBQUM7b0JBQUdjLElBQUk7d0JBQUVkLElBQUlOLE9BQU9NLEVBQUU7b0JBQUM7Z0JBQUU7YUFBRTtRQUN0RjtJQUNEO0lBRUEsTUFDYWUsYUFBYXJCLE1BQWMsRUFBRUMsSUFBZ0IsRUFBRTtRQUMzRCxNQUFNLElBQUksQ0FBQzlDLDZCQUE2QixDQUFDMkMsTUFBTSxDQUFDO1lBQy9DeEIsUUFBUTBCLE9BQU9NLEVBQUU7WUFDakJ2QyxZQUFZa0MsS0FBS0ssRUFBRTtRQUNwQjtRQUVBLElBQUksQ0FBQ2hELGtCQUFrQixDQUFDdUQsb0JBQW9CLENBQUMseUJBQXlCO1lBQUU5QyxZQUFZa0MsS0FBS0ssRUFBRTtZQUFFWCxVQUFVSyxPQUFPTSxFQUFFO1FBQUM7UUFDakgsSUFBSSxDQUFDaEQsa0JBQWtCLENBQUN3RCxxQkFBcUIsQ0FBQ2IsS0FBS0ssRUFBRSxFQUFFLGVBQWUsTUFBTSxJQUFJLENBQUNsRCxpQkFBaUIsQ0FBQzJELElBQUksQ0FBQ2Y7SUFDekc7SUFFQSxNQUNhc0IsaUJBQWlCdEIsTUFBYyxFQUFFQyxJQUFnQixFQUFFRSxPQUFrQyxFQUFFO1FBQ25HLE1BQU1vQixhQUFhLE1BQU0sSUFBSSxDQUFDcEUsNkJBQTZCLENBQUNxRSxTQUFTLENBQUM7WUFDckVsRCxRQUFRMEIsT0FBT00sRUFBRTtZQUNqQnZDLFlBQVlrQyxLQUFLSyxFQUFFO1FBQ3BCO1FBRUEsSUFBSWlCLGNBQWMsTUFBTTtZQUN2QixNQUFNLElBQUkxRSxNQUFNO1FBQ2pCO1FBRUEsTUFBTSxJQUFJLENBQUNNLDZCQUE2QixDQUFDc0UsTUFBTSxDQUFDO1lBQy9DbkIsSUFBSWlCLFdBQVdqQixFQUFFO1FBQ2xCLEdBQUc7WUFDRk0sYUFBYVQsUUFBUVMsV0FBVztRQUNqQztJQUNEO0lBR09jLFVBQWdCO1FBQ3RCLElBQUksQ0FBQ3hFLFdBQVcsQ0FBQ3lFLEdBQUcsQ0FBQyxXQUFXLElBQUksQ0FBQzNDLFNBQVM7UUFDOUMsSUFBSSxDQUFDbEMsWUFBWSxDQUFDNEUsT0FBTztJQUMxQjtJQUdPRSxzQkFBc0JDLE1BQTJCLEVBQVE7UUFDL0QsSUFBSSxDQUFDSCxPQUFPO0lBQ2I7QUFDRDs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7MkNBVG1COzs7Ozs7OzsyQ0FNeUM7Ozs7MkJBMUgvQ0k7MkJBR0E1RTsyQkFHQUM7Ozs7cURBTGdCLHVDQUFBO3FEQUdBLHVDQUFBIn0=