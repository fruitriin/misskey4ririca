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
import { MemoryKVCache, RedisKVCache } from "../misc/cache.js";
import { DI } from "../di-symbols.js";
import { UserEntityService } from "./entities/UserEntityService.js";
import { bindThis } from "../decorators.js";
export class CacheService {
    redisClient;
    redisForSub;
    usersRepository;
    userProfilesRepository;
    mutingsRepository;
    blockingsRepository;
    renoteMutingsRepository;
    followingsRepository;
    userEntityService;
    userByIdCache;
    localUserByNativeTokenCache;
    localUserByIdCache;
    uriPersonCache;
    userProfileCache;
    userMutingsCache;
    userBlockingCache;
    userBlockedCache;
    renoteMutingsCache;
    userFollowingsCache;
    constructor(redisClient, redisForSub, usersRepository, userProfilesRepository, mutingsRepository, blockingsRepository, renoteMutingsRepository, followingsRepository, userEntityService){
        this.redisClient = redisClient;
        this.redisForSub = redisForSub;
        this.usersRepository = usersRepository;
        this.userProfilesRepository = userProfilesRepository;
        this.mutingsRepository = mutingsRepository;
        this.blockingsRepository = blockingsRepository;
        this.renoteMutingsRepository = renoteMutingsRepository;
        this.followingsRepository = followingsRepository;
        this.userEntityService = userEntityService;
        //this.onMessage = this.onMessage.bind(this);
        this.userByIdCache = new MemoryKVCache(1000 * 60 * 5); // 5m
        this.localUserByNativeTokenCache = new MemoryKVCache(1000 * 60 * 5); // 5m
        this.localUserByIdCache = new MemoryKVCache(1000 * 60 * 5); // 5m
        this.uriPersonCache = new MemoryKVCache(1000 * 60 * 5); // 5m
        this.userProfileCache = new RedisKVCache(this.redisClient, 'userProfile', {
            lifetime: 1000 * 60 * 30,
            memoryCacheLifetime: 1000 * 60,
            fetcher: (key)=>this.userProfilesRepository.findOneByOrFail({
                    userId: key
                }),
            toRedisConverter: (value)=>JSON.stringify(value),
            fromRedisConverter: (value)=>JSON.parse(value)
        });
        this.userMutingsCache = new RedisKVCache(this.redisClient, 'userMutings', {
            lifetime: 1000 * 60 * 30,
            memoryCacheLifetime: 1000 * 60,
            fetcher: (key)=>this.mutingsRepository.find({
                    where: {
                        muterId: key
                    },
                    select: [
                        'muteeId'
                    ]
                }).then((xs)=>new Set(xs.map((x)=>x.muteeId))),
            toRedisConverter: (value)=>JSON.stringify(Array.from(value)),
            fromRedisConverter: (value)=>new Set(JSON.parse(value))
        });
        this.userBlockingCache = new RedisKVCache(this.redisClient, 'userBlocking', {
            lifetime: 1000 * 60 * 30,
            memoryCacheLifetime: 1000 * 60,
            fetcher: (key)=>this.blockingsRepository.find({
                    where: {
                        blockerId: key
                    },
                    select: [
                        'blockeeId'
                    ]
                }).then((xs)=>new Set(xs.map((x)=>x.blockeeId))),
            toRedisConverter: (value)=>JSON.stringify(Array.from(value)),
            fromRedisConverter: (value)=>new Set(JSON.parse(value))
        });
        this.userBlockedCache = new RedisKVCache(this.redisClient, 'userBlocked', {
            lifetime: 1000 * 60 * 30,
            memoryCacheLifetime: 1000 * 60,
            fetcher: (key)=>this.blockingsRepository.find({
                    where: {
                        blockeeId: key
                    },
                    select: [
                        'blockerId'
                    ]
                }).then((xs)=>new Set(xs.map((x)=>x.blockerId))),
            toRedisConverter: (value)=>JSON.stringify(Array.from(value)),
            fromRedisConverter: (value)=>new Set(JSON.parse(value))
        });
        this.renoteMutingsCache = new RedisKVCache(this.redisClient, 'renoteMutings', {
            lifetime: 1000 * 60 * 30,
            memoryCacheLifetime: 1000 * 60,
            fetcher: (key)=>this.renoteMutingsRepository.find({
                    where: {
                        muterId: key
                    },
                    select: [
                        'muteeId'
                    ]
                }).then((xs)=>new Set(xs.map((x)=>x.muteeId))),
            toRedisConverter: (value)=>JSON.stringify(Array.from(value)),
            fromRedisConverter: (value)=>new Set(JSON.parse(value))
        });
        this.userFollowingsCache = new RedisKVCache(this.redisClient, 'userFollowings', {
            lifetime: 1000 * 60 * 30,
            memoryCacheLifetime: 1000 * 60,
            fetcher: (key)=>this.followingsRepository.find({
                    where: {
                        followerId: key
                    },
                    select: [
                        'followeeId',
                        'withReplies'
                    ]
                }).then((xs)=>{
                    const obj = {};
                    for (const x of xs){
                        obj[x.followeeId] = {
                            withReplies: x.withReplies
                        };
                    }
                    return obj;
                }),
            toRedisConverter: (value)=>JSON.stringify(value),
            fromRedisConverter: (value)=>JSON.parse(value)
        });
        // NOTE: チャンネルのフォロー状況キャッシュはChannelFollowingServiceで行っている
        this.redisForSub.on('message', this.onMessage);
    }
    async onMessage(_, data) {
        const obj = JSON.parse(data);
        if (obj.channel === 'internal') {
            const { type, body } = obj.message;
            switch(type){
                case 'userChangeSuspendedState':
                case 'userChangeDeletedState':
                case 'remoteUserUpdated':
                case 'localUserUpdated':
                    {
                        const user = await this.usersRepository.findOneBy({
                            id: body.id
                        });
                        if (user == null) {
                            this.userByIdCache.delete(body.id);
                            this.localUserByIdCache.delete(body.id);
                            for (const [k, v] of this.uriPersonCache.entries){
                                if (v.value?.id === body.id) {
                                    this.uriPersonCache.delete(k);
                                }
                            }
                        } else {
                            this.userByIdCache.set(user.id, user);
                            for (const [k, v] of this.uriPersonCache.entries){
                                if (v.value?.id === user.id) {
                                    this.uriPersonCache.set(k, user);
                                }
                            }
                            if (this.userEntityService.isLocalUser(user)) {
                                this.localUserByNativeTokenCache.set(user.token, user);
                                this.localUserByIdCache.set(user.id, user);
                            }
                        }
                        break;
                    }
                case 'userTokenRegenerated':
                    {
                        const user = await this.usersRepository.findOneByOrFail({
                            id: body.id
                        });
                        this.localUserByNativeTokenCache.delete(body.oldToken);
                        this.localUserByNativeTokenCache.set(body.newToken, user);
                        break;
                    }
                case 'follow':
                    {
                        const follower = this.userByIdCache.get(body.followerId);
                        if (follower) follower.followingCount++;
                        const followee = this.userByIdCache.get(body.followeeId);
                        if (followee) followee.followersCount++;
                        this.userFollowingsCache.delete(body.followerId);
                        break;
                    }
                default:
                    break;
            }
        }
    }
    findUserById(userId) {
        return this.userByIdCache.fetch(userId, ()=>this.usersRepository.findOneByOrFail({
                id: userId
            }));
    }
    dispose() {
        this.redisForSub.off('message', this.onMessage);
        this.userByIdCache.dispose();
        this.localUserByNativeTokenCache.dispose();
        this.localUserByIdCache.dispose();
        this.uriPersonCache.dispose();
        this.userProfileCache.dispose();
        this.userMutingsCache.dispose();
        this.userBlockingCache.dispose();
        this.userBlockedCache.dispose();
        this.renoteMutingsCache.dispose();
        this.userFollowingsCache.dispose();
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
], CacheService.prototype, "onMessage", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object
    ]),
    _ts_metadata("design:returntype", void 0)
], CacheService.prototype, "findUserById", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", []),
    _ts_metadata("design:returntype", void 0)
], CacheService.prototype, "dispose", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object
    ]),
    _ts_metadata("design:returntype", void 0)
], CacheService.prototype, "onApplicationShutdown", null);
CacheService = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.redis)),
    _ts_param(1, Inject(DI.redisForSub)),
    _ts_param(2, Inject(DI.usersRepository)),
    _ts_param(3, Inject(DI.userProfilesRepository)),
    _ts_param(4, Inject(DI.mutingsRepository)),
    _ts_param(5, Inject(DI.blockingsRepository)),
    _ts_param(6, Inject(DI.renoteMutingsRepository)),
    _ts_param(7, Inject(DI.followingsRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof Redis === "undefined" || typeof Redis.Redis === "undefined" ? Object : Redis.Redis,
        typeof Redis === "undefined" || typeof Redis.Redis === "undefined" ? Object : Redis.Redis,
        typeof UsersRepository === "undefined" ? Object : UsersRepository,
        typeof UserProfilesRepository === "undefined" ? Object : UserProfilesRepository,
        typeof MutingsRepository === "undefined" ? Object : MutingsRepository,
        typeof BlockingsRepository === "undefined" ? Object : BlockingsRepository,
        typeof RenoteMutingsRepository === "undefined" ? Object : RenoteMutingsRepository,
        typeof FollowingsRepository === "undefined" ? Object : FollowingsRepository,
        typeof UserEntityService === "undefined" ? Object : UserEntityService
    ])
], CacheService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9jb3JlL0NhY2hlU2VydmljZS50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0LCBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0ICogYXMgUmVkaXMgZnJvbSAnaW9yZWRpcyc7XG5pbXBvcnQgdHlwZSB7IEJsb2NraW5nc1JlcG9zaXRvcnksIEZvbGxvd2luZ3NSZXBvc2l0b3J5LCBNdXRpbmdzUmVwb3NpdG9yeSwgUmVub3RlTXV0aW5nc1JlcG9zaXRvcnksIE1pVXNlclByb2ZpbGUsIFVzZXJQcm9maWxlc1JlcG9zaXRvcnksIFVzZXJzUmVwb3NpdG9yeSwgTWlGb2xsb3dpbmcgfSBmcm9tICdAL21vZGVscy9fLmpzJztcbmltcG9ydCB7IE1lbW9yeUtWQ2FjaGUsIFJlZGlzS1ZDYWNoZSB9IGZyb20gJ0AvbWlzYy9jYWNoZS5qcyc7XG5pbXBvcnQgdHlwZSB7IE1pTG9jYWxVc2VyLCBNaVVzZXIgfSBmcm9tICdAL21vZGVscy9Vc2VyLmpzJztcbmltcG9ydCB7IERJIH0gZnJvbSAnQC9kaS1zeW1ib2xzLmpzJztcbmltcG9ydCB7IFVzZXJFbnRpdHlTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL2VudGl0aWVzL1VzZXJFbnRpdHlTZXJ2aWNlLmpzJztcbmltcG9ydCB7IGJpbmRUaGlzIH0gZnJvbSAnQC9kZWNvcmF0b3JzLmpzJztcbmltcG9ydCB0eXBlIHsgR2xvYmFsRXZlbnRzIH0gZnJvbSAnQC9jb3JlL0dsb2JhbEV2ZW50U2VydmljZS5qcyc7XG5pbXBvcnQgdHlwZSB7IE9uQXBwbGljYXRpb25TaHV0ZG93biB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGNsYXNzIENhY2hlU2VydmljZSBpbXBsZW1lbnRzIE9uQXBwbGljYXRpb25TaHV0ZG93biB7XG5cdHB1YmxpYyB1c2VyQnlJZENhY2hlOiBNZW1vcnlLVkNhY2hlPE1pVXNlcj47XG5cdHB1YmxpYyBsb2NhbFVzZXJCeU5hdGl2ZVRva2VuQ2FjaGU6IE1lbW9yeUtWQ2FjaGU8TWlMb2NhbFVzZXIgfCBudWxsPjtcblx0cHVibGljIGxvY2FsVXNlckJ5SWRDYWNoZTogTWVtb3J5S1ZDYWNoZTxNaUxvY2FsVXNlcj47XG5cdHB1YmxpYyB1cmlQZXJzb25DYWNoZTogTWVtb3J5S1ZDYWNoZTxNaVVzZXIgfCBudWxsPjtcblx0cHVibGljIHVzZXJQcm9maWxlQ2FjaGU6IFJlZGlzS1ZDYWNoZTxNaVVzZXJQcm9maWxlPjtcblx0cHVibGljIHVzZXJNdXRpbmdzQ2FjaGU6IFJlZGlzS1ZDYWNoZTxTZXQ8c3RyaW5nPj47XG5cdHB1YmxpYyB1c2VyQmxvY2tpbmdDYWNoZTogUmVkaXNLVkNhY2hlPFNldDxzdHJpbmc+Pjtcblx0cHVibGljIHVzZXJCbG9ja2VkQ2FjaGU6IFJlZGlzS1ZDYWNoZTxTZXQ8c3RyaW5nPj47IC8vIE5PVEU6IOOAjOiiq+OAjUJsb2Nr44Kt44Oj44OD44K344OlXG5cdHB1YmxpYyByZW5vdGVNdXRpbmdzQ2FjaGU6IFJlZGlzS1ZDYWNoZTxTZXQ8c3RyaW5nPj47XG5cdHB1YmxpYyB1c2VyRm9sbG93aW5nc0NhY2hlOiBSZWRpc0tWQ2FjaGU8UmVjb3JkPHN0cmluZywgUGljazxNaUZvbGxvd2luZywgJ3dpdGhSZXBsaWVzJz4gfCB1bmRlZmluZWQ+PjtcblxuXHRjb25zdHJ1Y3Rvcihcblx0XHRASW5qZWN0KERJLnJlZGlzKVxuXHRcdHByaXZhdGUgcmVkaXNDbGllbnQ6IFJlZGlzLlJlZGlzLFxuXG5cdFx0QEluamVjdChESS5yZWRpc0ZvclN1Yilcblx0XHRwcml2YXRlIHJlZGlzRm9yU3ViOiBSZWRpcy5SZWRpcyxcblxuXHRcdEBJbmplY3QoREkudXNlcnNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgdXNlcnNSZXBvc2l0b3J5OiBVc2Vyc1JlcG9zaXRvcnksXG5cblx0XHRASW5qZWN0KERJLnVzZXJQcm9maWxlc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSB1c2VyUHJvZmlsZXNSZXBvc2l0b3J5OiBVc2VyUHJvZmlsZXNSZXBvc2l0b3J5LFxuXG5cdFx0QEluamVjdChESS5tdXRpbmdzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIG11dGluZ3NSZXBvc2l0b3J5OiBNdXRpbmdzUmVwb3NpdG9yeSxcblxuXHRcdEBJbmplY3QoREkuYmxvY2tpbmdzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIGJsb2NraW5nc1JlcG9zaXRvcnk6IEJsb2NraW5nc1JlcG9zaXRvcnksXG5cblx0XHRASW5qZWN0KERJLnJlbm90ZU11dGluZ3NSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgcmVub3RlTXV0aW5nc1JlcG9zaXRvcnk6IFJlbm90ZU11dGluZ3NSZXBvc2l0b3J5LFxuXG5cdFx0QEluamVjdChESS5mb2xsb3dpbmdzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIGZvbGxvd2luZ3NSZXBvc2l0b3J5OiBGb2xsb3dpbmdzUmVwb3NpdG9yeSxcblxuXHRcdHByaXZhdGUgdXNlckVudGl0eVNlcnZpY2U6IFVzZXJFbnRpdHlTZXJ2aWNlLFxuXHQpIHtcblx0XHQvL3RoaXMub25NZXNzYWdlID0gdGhpcy5vbk1lc3NhZ2UuYmluZCh0aGlzKTtcblxuXHRcdHRoaXMudXNlckJ5SWRDYWNoZSA9IG5ldyBNZW1vcnlLVkNhY2hlPE1pVXNlcj4oMTAwMCAqIDYwICogNSk7IC8vIDVtXG5cdFx0dGhpcy5sb2NhbFVzZXJCeU5hdGl2ZVRva2VuQ2FjaGUgPSBuZXcgTWVtb3J5S1ZDYWNoZTxNaUxvY2FsVXNlciB8IG51bGw+KDEwMDAgKiA2MCAqIDUpOyAvLyA1bVxuXHRcdHRoaXMubG9jYWxVc2VyQnlJZENhY2hlID0gbmV3IE1lbW9yeUtWQ2FjaGU8TWlMb2NhbFVzZXI+KDEwMDAgKiA2MCAqIDUpOyAvLyA1bVxuXHRcdHRoaXMudXJpUGVyc29uQ2FjaGUgPSBuZXcgTWVtb3J5S1ZDYWNoZTxNaVVzZXIgfCBudWxsPigxMDAwICogNjAgKiA1KTsgLy8gNW1cblxuXHRcdHRoaXMudXNlclByb2ZpbGVDYWNoZSA9IG5ldyBSZWRpc0tWQ2FjaGU8TWlVc2VyUHJvZmlsZT4odGhpcy5yZWRpc0NsaWVudCwgJ3VzZXJQcm9maWxlJywge1xuXHRcdFx0bGlmZXRpbWU6IDEwMDAgKiA2MCAqIDMwLCAvLyAzMG1cblx0XHRcdG1lbW9yeUNhY2hlTGlmZXRpbWU6IDEwMDAgKiA2MCwgLy8gMW1cblx0XHRcdGZldGNoZXI6IChrZXkpID0+IHRoaXMudXNlclByb2ZpbGVzUmVwb3NpdG9yeS5maW5kT25lQnlPckZhaWwoeyB1c2VySWQ6IGtleSB9KSxcblx0XHRcdHRvUmVkaXNDb252ZXJ0ZXI6ICh2YWx1ZSkgPT4gSlNPTi5zdHJpbmdpZnkodmFsdWUpLFxuXHRcdFx0ZnJvbVJlZGlzQ29udmVydGVyOiAodmFsdWUpID0+IEpTT04ucGFyc2UodmFsdWUpLCAvLyBUT0RPOiBkYXRl5Z6L44Gu6ICD5oWuXG5cdFx0fSk7XG5cblx0XHR0aGlzLnVzZXJNdXRpbmdzQ2FjaGUgPSBuZXcgUmVkaXNLVkNhY2hlPFNldDxzdHJpbmc+Pih0aGlzLnJlZGlzQ2xpZW50LCAndXNlck11dGluZ3MnLCB7XG5cdFx0XHRsaWZldGltZTogMTAwMCAqIDYwICogMzAsIC8vIDMwbVxuXHRcdFx0bWVtb3J5Q2FjaGVMaWZldGltZTogMTAwMCAqIDYwLCAvLyAxbVxuXHRcdFx0ZmV0Y2hlcjogKGtleSkgPT4gdGhpcy5tdXRpbmdzUmVwb3NpdG9yeS5maW5kKHsgd2hlcmU6IHsgbXV0ZXJJZDoga2V5IH0sIHNlbGVjdDogWydtdXRlZUlkJ10gfSkudGhlbih4cyA9PiBuZXcgU2V0KHhzLm1hcCh4ID0+IHgubXV0ZWVJZCkpKSxcblx0XHRcdHRvUmVkaXNDb252ZXJ0ZXI6ICh2YWx1ZSkgPT4gSlNPTi5zdHJpbmdpZnkoQXJyYXkuZnJvbSh2YWx1ZSkpLFxuXHRcdFx0ZnJvbVJlZGlzQ29udmVydGVyOiAodmFsdWUpID0+IG5ldyBTZXQoSlNPTi5wYXJzZSh2YWx1ZSkpLFxuXHRcdH0pO1xuXG5cdFx0dGhpcy51c2VyQmxvY2tpbmdDYWNoZSA9IG5ldyBSZWRpc0tWQ2FjaGU8U2V0PHN0cmluZz4+KHRoaXMucmVkaXNDbGllbnQsICd1c2VyQmxvY2tpbmcnLCB7XG5cdFx0XHRsaWZldGltZTogMTAwMCAqIDYwICogMzAsIC8vIDMwbVxuXHRcdFx0bWVtb3J5Q2FjaGVMaWZldGltZTogMTAwMCAqIDYwLCAvLyAxbVxuXHRcdFx0ZmV0Y2hlcjogKGtleSkgPT4gdGhpcy5ibG9ja2luZ3NSZXBvc2l0b3J5LmZpbmQoeyB3aGVyZTogeyBibG9ja2VySWQ6IGtleSB9LCBzZWxlY3Q6IFsnYmxvY2tlZUlkJ10gfSkudGhlbih4cyA9PiBuZXcgU2V0KHhzLm1hcCh4ID0+IHguYmxvY2tlZUlkKSkpLFxuXHRcdFx0dG9SZWRpc0NvbnZlcnRlcjogKHZhbHVlKSA9PiBKU09OLnN0cmluZ2lmeShBcnJheS5mcm9tKHZhbHVlKSksXG5cdFx0XHRmcm9tUmVkaXNDb252ZXJ0ZXI6ICh2YWx1ZSkgPT4gbmV3IFNldChKU09OLnBhcnNlKHZhbHVlKSksXG5cdFx0fSk7XG5cblx0XHR0aGlzLnVzZXJCbG9ja2VkQ2FjaGUgPSBuZXcgUmVkaXNLVkNhY2hlPFNldDxzdHJpbmc+Pih0aGlzLnJlZGlzQ2xpZW50LCAndXNlckJsb2NrZWQnLCB7XG5cdFx0XHRsaWZldGltZTogMTAwMCAqIDYwICogMzAsIC8vIDMwbVxuXHRcdFx0bWVtb3J5Q2FjaGVMaWZldGltZTogMTAwMCAqIDYwLCAvLyAxbVxuXHRcdFx0ZmV0Y2hlcjogKGtleSkgPT4gdGhpcy5ibG9ja2luZ3NSZXBvc2l0b3J5LmZpbmQoeyB3aGVyZTogeyBibG9ja2VlSWQ6IGtleSB9LCBzZWxlY3Q6IFsnYmxvY2tlcklkJ10gfSkudGhlbih4cyA9PiBuZXcgU2V0KHhzLm1hcCh4ID0+IHguYmxvY2tlcklkKSkpLFxuXHRcdFx0dG9SZWRpc0NvbnZlcnRlcjogKHZhbHVlKSA9PiBKU09OLnN0cmluZ2lmeShBcnJheS5mcm9tKHZhbHVlKSksXG5cdFx0XHRmcm9tUmVkaXNDb252ZXJ0ZXI6ICh2YWx1ZSkgPT4gbmV3IFNldChKU09OLnBhcnNlKHZhbHVlKSksXG5cdFx0fSk7XG5cblx0XHR0aGlzLnJlbm90ZU11dGluZ3NDYWNoZSA9IG5ldyBSZWRpc0tWQ2FjaGU8U2V0PHN0cmluZz4+KHRoaXMucmVkaXNDbGllbnQsICdyZW5vdGVNdXRpbmdzJywge1xuXHRcdFx0bGlmZXRpbWU6IDEwMDAgKiA2MCAqIDMwLCAvLyAzMG1cblx0XHRcdG1lbW9yeUNhY2hlTGlmZXRpbWU6IDEwMDAgKiA2MCwgLy8gMW1cblx0XHRcdGZldGNoZXI6IChrZXkpID0+IHRoaXMucmVub3RlTXV0aW5nc1JlcG9zaXRvcnkuZmluZCh7IHdoZXJlOiB7IG11dGVySWQ6IGtleSB9LCBzZWxlY3Q6IFsnbXV0ZWVJZCddIH0pLnRoZW4oeHMgPT4gbmV3IFNldCh4cy5tYXAoeCA9PiB4Lm11dGVlSWQpKSksXG5cdFx0XHR0b1JlZGlzQ29udmVydGVyOiAodmFsdWUpID0+IEpTT04uc3RyaW5naWZ5KEFycmF5LmZyb20odmFsdWUpKSxcblx0XHRcdGZyb21SZWRpc0NvbnZlcnRlcjogKHZhbHVlKSA9PiBuZXcgU2V0KEpTT04ucGFyc2UodmFsdWUpKSxcblx0XHR9KTtcblxuXHRcdHRoaXMudXNlckZvbGxvd2luZ3NDYWNoZSA9IG5ldyBSZWRpc0tWQ2FjaGU8UmVjb3JkPHN0cmluZywgUGljazxNaUZvbGxvd2luZywgJ3dpdGhSZXBsaWVzJz4gfCB1bmRlZmluZWQ+Pih0aGlzLnJlZGlzQ2xpZW50LCAndXNlckZvbGxvd2luZ3MnLCB7XG5cdFx0XHRsaWZldGltZTogMTAwMCAqIDYwICogMzAsIC8vIDMwbVxuXHRcdFx0bWVtb3J5Q2FjaGVMaWZldGltZTogMTAwMCAqIDYwLCAvLyAxbVxuXHRcdFx0ZmV0Y2hlcjogKGtleSkgPT4gdGhpcy5mb2xsb3dpbmdzUmVwb3NpdG9yeS5maW5kKHsgd2hlcmU6IHsgZm9sbG93ZXJJZDoga2V5IH0sIHNlbGVjdDogWydmb2xsb3dlZUlkJywgJ3dpdGhSZXBsaWVzJ10gfSkudGhlbih4cyA9PiB7XG5cdFx0XHRcdGNvbnN0IG9iajogUmVjb3JkPHN0cmluZywgUGljazxNaUZvbGxvd2luZywgJ3dpdGhSZXBsaWVzJz4gfCB1bmRlZmluZWQ+ID0ge307XG5cdFx0XHRcdGZvciAoY29uc3QgeCBvZiB4cykge1xuXHRcdFx0XHRcdG9ialt4LmZvbGxvd2VlSWRdID0geyB3aXRoUmVwbGllczogeC53aXRoUmVwbGllcyB9O1xuXHRcdFx0XHR9XG5cdFx0XHRcdHJldHVybiBvYmo7XG5cdFx0XHR9KSxcblx0XHRcdHRvUmVkaXNDb252ZXJ0ZXI6ICh2YWx1ZSkgPT4gSlNPTi5zdHJpbmdpZnkodmFsdWUpLFxuXHRcdFx0ZnJvbVJlZGlzQ29udmVydGVyOiAodmFsdWUpID0+IEpTT04ucGFyc2UodmFsdWUpLFxuXHRcdH0pO1xuXG5cdFx0Ly8gTk9URTog44OB44Oj44Oz44ON44Or44Gu44OV44Kp44Ot44O854q25rOB44Kt44Oj44OD44K344Ol44GvQ2hhbm5lbEZvbGxvd2luZ1NlcnZpY2XjgafooYzjgaPjgabjgYTjgotcblxuXHRcdHRoaXMucmVkaXNGb3JTdWIub24oJ21lc3NhZ2UnLCB0aGlzLm9uTWVzc2FnZSk7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHJpdmF0ZSBhc3luYyBvbk1lc3NhZ2UoXzogc3RyaW5nLCBkYXRhOiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcblx0XHRjb25zdCBvYmogPSBKU09OLnBhcnNlKGRhdGEpO1xuXG5cdFx0aWYgKG9iai5jaGFubmVsID09PSAnaW50ZXJuYWwnKSB7XG5cdFx0XHRjb25zdCB7IHR5cGUsIGJvZHkgfSA9IG9iai5tZXNzYWdlIGFzIEdsb2JhbEV2ZW50c1snaW50ZXJuYWwnXVsncGF5bG9hZCddO1xuXHRcdFx0c3dpdGNoICh0eXBlKSB7XG5cdFx0XHRcdGNhc2UgJ3VzZXJDaGFuZ2VTdXNwZW5kZWRTdGF0ZSc6XG5cdFx0XHRcdGNhc2UgJ3VzZXJDaGFuZ2VEZWxldGVkU3RhdGUnOlxuXHRcdFx0XHRjYXNlICdyZW1vdGVVc2VyVXBkYXRlZCc6XG5cdFx0XHRcdGNhc2UgJ2xvY2FsVXNlclVwZGF0ZWQnOiB7XG5cdFx0XHRcdFx0Y29uc3QgdXNlciA9IGF3YWl0IHRoaXMudXNlcnNSZXBvc2l0b3J5LmZpbmRPbmVCeSh7IGlkOiBib2R5LmlkIH0pO1xuXHRcdFx0XHRcdGlmICh1c2VyID09IG51bGwpIHtcblx0XHRcdFx0XHRcdHRoaXMudXNlckJ5SWRDYWNoZS5kZWxldGUoYm9keS5pZCk7XG5cdFx0XHRcdFx0XHR0aGlzLmxvY2FsVXNlckJ5SWRDYWNoZS5kZWxldGUoYm9keS5pZCk7XG5cdFx0XHRcdFx0XHRmb3IgKGNvbnN0IFtrLCB2XSBvZiB0aGlzLnVyaVBlcnNvbkNhY2hlLmVudHJpZXMpIHtcblx0XHRcdFx0XHRcdFx0aWYgKHYudmFsdWU/LmlkID09PSBib2R5LmlkKSB7XG5cdFx0XHRcdFx0XHRcdFx0dGhpcy51cmlQZXJzb25DYWNoZS5kZWxldGUoayk7XG5cdFx0XHRcdFx0XHRcdH1cblx0XHRcdFx0XHRcdH1cblx0XHRcdFx0XHR9IGVsc2Uge1xuXHRcdFx0XHRcdFx0dGhpcy51c2VyQnlJZENhY2hlLnNldCh1c2VyLmlkLCB1c2VyKTtcblx0XHRcdFx0XHRcdGZvciAoY29uc3QgW2ssIHZdIG9mIHRoaXMudXJpUGVyc29uQ2FjaGUuZW50cmllcykge1xuXHRcdFx0XHRcdFx0XHRpZiAodi52YWx1ZT8uaWQgPT09IHVzZXIuaWQpIHtcblx0XHRcdFx0XHRcdFx0XHR0aGlzLnVyaVBlcnNvbkNhY2hlLnNldChrLCB1c2VyKTtcblx0XHRcdFx0XHRcdFx0fVxuXHRcdFx0XHRcdFx0fVxuXHRcdFx0XHRcdFx0aWYgKHRoaXMudXNlckVudGl0eVNlcnZpY2UuaXNMb2NhbFVzZXIodXNlcikpIHtcblx0XHRcdFx0XHRcdFx0dGhpcy5sb2NhbFVzZXJCeU5hdGl2ZVRva2VuQ2FjaGUuc2V0KHVzZXIudG9rZW4hLCB1c2VyKTtcblx0XHRcdFx0XHRcdFx0dGhpcy5sb2NhbFVzZXJCeUlkQ2FjaGUuc2V0KHVzZXIuaWQsIHVzZXIpO1xuXHRcdFx0XHRcdFx0fVxuXHRcdFx0XHRcdH1cblx0XHRcdFx0XHRicmVhaztcblx0XHRcdFx0fVxuXHRcdFx0XHRjYXNlICd1c2VyVG9rZW5SZWdlbmVyYXRlZCc6IHtcblx0XHRcdFx0XHRjb25zdCB1c2VyID0gYXdhaXQgdGhpcy51c2Vyc1JlcG9zaXRvcnkuZmluZE9uZUJ5T3JGYWlsKHsgaWQ6IGJvZHkuaWQgfSkgYXMgTWlMb2NhbFVzZXI7XG5cdFx0XHRcdFx0dGhpcy5sb2NhbFVzZXJCeU5hdGl2ZVRva2VuQ2FjaGUuZGVsZXRlKGJvZHkub2xkVG9rZW4pO1xuXHRcdFx0XHRcdHRoaXMubG9jYWxVc2VyQnlOYXRpdmVUb2tlbkNhY2hlLnNldChib2R5Lm5ld1Rva2VuLCB1c2VyKTtcblx0XHRcdFx0XHRicmVhaztcblx0XHRcdFx0fVxuXHRcdFx0XHRjYXNlICdmb2xsb3cnOiB7XG5cdFx0XHRcdFx0Y29uc3QgZm9sbG93ZXIgPSB0aGlzLnVzZXJCeUlkQ2FjaGUuZ2V0KGJvZHkuZm9sbG93ZXJJZCk7XG5cdFx0XHRcdFx0aWYgKGZvbGxvd2VyKSBmb2xsb3dlci5mb2xsb3dpbmdDb3VudCsrO1xuXHRcdFx0XHRcdGNvbnN0IGZvbGxvd2VlID0gdGhpcy51c2VyQnlJZENhY2hlLmdldChib2R5LmZvbGxvd2VlSWQpO1xuXHRcdFx0XHRcdGlmIChmb2xsb3dlZSkgZm9sbG93ZWUuZm9sbG93ZXJzQ291bnQrKztcblx0XHRcdFx0XHR0aGlzLnVzZXJGb2xsb3dpbmdzQ2FjaGUuZGVsZXRlKGJvZHkuZm9sbG93ZXJJZCk7XG5cdFx0XHRcdFx0YnJlYWs7XG5cdFx0XHRcdH1cblx0XHRcdFx0ZGVmYXVsdDpcblx0XHRcdFx0XHRicmVhaztcblx0XHRcdH1cblx0XHR9XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGZpbmRVc2VyQnlJZCh1c2VySWQ6IE1pVXNlclsnaWQnXSkge1xuXHRcdHJldHVybiB0aGlzLnVzZXJCeUlkQ2FjaGUuZmV0Y2godXNlcklkLCAoKSA9PiB0aGlzLnVzZXJzUmVwb3NpdG9yeS5maW5kT25lQnlPckZhaWwoeyBpZDogdXNlcklkIH0pKTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgZGlzcG9zZSgpOiB2b2lkIHtcblx0XHR0aGlzLnJlZGlzRm9yU3ViLm9mZignbWVzc2FnZScsIHRoaXMub25NZXNzYWdlKTtcblx0XHR0aGlzLnVzZXJCeUlkQ2FjaGUuZGlzcG9zZSgpO1xuXHRcdHRoaXMubG9jYWxVc2VyQnlOYXRpdmVUb2tlbkNhY2hlLmRpc3Bvc2UoKTtcblx0XHR0aGlzLmxvY2FsVXNlckJ5SWRDYWNoZS5kaXNwb3NlKCk7XG5cdFx0dGhpcy51cmlQZXJzb25DYWNoZS5kaXNwb3NlKCk7XG5cdFx0dGhpcy51c2VyUHJvZmlsZUNhY2hlLmRpc3Bvc2UoKTtcblx0XHR0aGlzLnVzZXJNdXRpbmdzQ2FjaGUuZGlzcG9zZSgpO1xuXHRcdHRoaXMudXNlckJsb2NraW5nQ2FjaGUuZGlzcG9zZSgpO1xuXHRcdHRoaXMudXNlckJsb2NrZWRDYWNoZS5kaXNwb3NlKCk7XG5cdFx0dGhpcy5yZW5vdGVNdXRpbmdzQ2FjaGUuZGlzcG9zZSgpO1xuXHRcdHRoaXMudXNlckZvbGxvd2luZ3NDYWNoZS5kaXNwb3NlKCk7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIG9uQXBwbGljYXRpb25TaHV0ZG93bihzaWduYWw/OiBzdHJpbmcgfCB1bmRlZmluZWQpOiB2b2lkIHtcblx0XHR0aGlzLmRpc3Bvc2UoKTtcblx0fVxufVxuIl0sIm5hbWVzIjpbIkluamVjdCIsIkluamVjdGFibGUiLCJSZWRpcyIsIk1lbW9yeUtWQ2FjaGUiLCJSZWRpc0tWQ2FjaGUiLCJESSIsIlVzZXJFbnRpdHlTZXJ2aWNlIiwiYmluZFRoaXMiLCJDYWNoZVNlcnZpY2UiLCJ1c2VyQnlJZENhY2hlIiwibG9jYWxVc2VyQnlOYXRpdmVUb2tlbkNhY2hlIiwibG9jYWxVc2VyQnlJZENhY2hlIiwidXJpUGVyc29uQ2FjaGUiLCJ1c2VyUHJvZmlsZUNhY2hlIiwidXNlck11dGluZ3NDYWNoZSIsInVzZXJCbG9ja2luZ0NhY2hlIiwidXNlckJsb2NrZWRDYWNoZSIsInJlbm90ZU11dGluZ3NDYWNoZSIsInVzZXJGb2xsb3dpbmdzQ2FjaGUiLCJyZWRpc0NsaWVudCIsInJlZGlzRm9yU3ViIiwidXNlcnNSZXBvc2l0b3J5IiwidXNlclByb2ZpbGVzUmVwb3NpdG9yeSIsIm11dGluZ3NSZXBvc2l0b3J5IiwiYmxvY2tpbmdzUmVwb3NpdG9yeSIsInJlbm90ZU11dGluZ3NSZXBvc2l0b3J5IiwiZm9sbG93aW5nc1JlcG9zaXRvcnkiLCJ1c2VyRW50aXR5U2VydmljZSIsImxpZmV0aW1lIiwibWVtb3J5Q2FjaGVMaWZldGltZSIsImZldGNoZXIiLCJrZXkiLCJmaW5kT25lQnlPckZhaWwiLCJ1c2VySWQiLCJ0b1JlZGlzQ29udmVydGVyIiwidmFsdWUiLCJKU09OIiwic3RyaW5naWZ5IiwiZnJvbVJlZGlzQ29udmVydGVyIiwicGFyc2UiLCJmaW5kIiwid2hlcmUiLCJtdXRlcklkIiwic2VsZWN0IiwidGhlbiIsInhzIiwiU2V0IiwibWFwIiwieCIsIm11dGVlSWQiLCJBcnJheSIsImZyb20iLCJibG9ja2VySWQiLCJibG9ja2VlSWQiLCJmb2xsb3dlcklkIiwib2JqIiwiZm9sbG93ZWVJZCIsIndpdGhSZXBsaWVzIiwib24iLCJvbk1lc3NhZ2UiLCJfIiwiZGF0YSIsImNoYW5uZWwiLCJ0eXBlIiwiYm9keSIsIm1lc3NhZ2UiLCJ1c2VyIiwiZmluZE9uZUJ5IiwiaWQiLCJkZWxldGUiLCJrIiwidiIsImVudHJpZXMiLCJzZXQiLCJpc0xvY2FsVXNlciIsInRva2VuIiwib2xkVG9rZW4iLCJuZXdUb2tlbiIsImZvbGxvd2VyIiwiZ2V0IiwiZm9sbG93aW5nQ291bnQiLCJmb2xsb3dlZSIsImZvbGxvd2Vyc0NvdW50IiwiZmluZFVzZXJCeUlkIiwiZmV0Y2giLCJkaXNwb3NlIiwib2ZmIiwib25BcHBsaWNhdGlvblNodXRkb3duIiwic2lnbmFsIiwicmVkaXMiXSwibWFwcGluZ3MiOiI7Ozs7Ozs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBU0EsTUFBTSxFQUFFQyxVQUFVLFFBQVEsaUJBQWlCO0FBQ3BELFlBQVlDLFdBQVcsVUFBVTtBQUVqQyxTQUFTQyxhQUFhLEVBQUVDLFlBQVksUUFBUSxtQkFBa0I7QUFFOUQsU0FBU0MsRUFBRSxRQUFRLG1CQUFrQjtBQUNyQyxTQUFTQyxpQkFBaUIsUUFBUSxrQ0FBdUM7QUFDekUsU0FBU0MsUUFBUSxRQUFRLG1CQUFrQjtBQUszQyxPQUFPLE1BQU1DOzs7Ozs7Ozs7O0lBQ0xDLGNBQXFDO0lBQ3JDQyw0QkFBK0Q7SUFDL0RDLG1CQUErQztJQUMvQ0MsZUFBNkM7SUFDN0NDLGlCQUE4QztJQUM5Q0MsaUJBQTRDO0lBQzVDQyxrQkFBNkM7SUFDN0NDLGlCQUE0QztJQUM1Q0MsbUJBQThDO0lBQzlDQyxvQkFBZ0c7SUFFdkcsWUFDQyxBQUNRQyxXQUF3QixFQUVoQyxBQUNRQyxXQUF3QixFQUVoQyxBQUNRQyxlQUFnQyxFQUV4QyxBQUNRQyxzQkFBOEMsRUFFdEQsQUFDUUMsaUJBQW9DLEVBRTVDLEFBQ1FDLG1CQUF3QyxFQUVoRCxBQUNRQyx1QkFBZ0QsRUFFeEQsQUFDUUMsb0JBQTBDLEVBRWxELEFBQVFDLGlCQUFvQyxDQUMzQzthQXhCT1IsY0FBQUE7YUFHQUMsY0FBQUE7YUFHQUMsa0JBQUFBO2FBR0FDLHlCQUFBQTthQUdBQyxvQkFBQUE7YUFHQUMsc0JBQUFBO2FBR0FDLDBCQUFBQTthQUdBQyx1QkFBQUE7YUFFQUMsb0JBQUFBO1FBRVIsNkNBQTZDO1FBRTdDLElBQUksQ0FBQ2xCLGFBQWEsR0FBRyxJQUFJTixjQUFzQixPQUFPLEtBQUssSUFBSSxLQUFLO1FBQ3BFLElBQUksQ0FBQ08sMkJBQTJCLEdBQUcsSUFBSVAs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