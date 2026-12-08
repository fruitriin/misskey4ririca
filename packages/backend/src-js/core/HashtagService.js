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
import { normalizeForSearch } from "../misc/normalize-for-search.js";
import { IdService } from "./IdService.js";
import { UserEntityService } from "./entities/UserEntityService.js";
import { bindThis } from "../decorators.js";
import { FeaturedService } from "./FeaturedService.js";
import { UtilityService } from "./UtilityService.js";
export class HashtagService {
    meta;
    redisClient;
    hashtagsRepository;
    userEntityService;
    featuredService;
    idService;
    utilityService;
    constructor(meta, redisClient, hashtagsRepository, userEntityService, featuredService, idService, utilityService){
        this.meta = meta;
        this.redisClient = redisClient;
        this.hashtagsRepository = hashtagsRepository;
        this.userEntityService = userEntityService;
        this.featuredService = featuredService;
        this.idService = idService;
        this.utilityService = utilityService;
    }
    async updateHashtags(user, tags) {
        for (const tag of tags){
            await this.updateHashtag(user, tag);
        }
    }
    async updateUsertags(user, tags) {
        for (const tag of tags){
            await this.updateHashtag(user, tag, true, true);
        }
        for (const tag of user.tags.filter((x)=>!tags.includes(x))){
            await this.updateHashtag(user, tag, true, false);
        }
    }
    async updateHashtag(user, tag, isUserAttached = false, inc = true) {
        tag = normalizeForSearch(tag);
        // TODO: サンプリング
        this.updateHashtagsRanking(tag, user.id);
        const index = await this.hashtagsRepository.findOneBy({
            name: tag
        });
        if (index == null && !inc) return;
        if (index != null) {
            const q = this.hashtagsRepository.createQueryBuilder('tag').update().where('name = :name', {
                name: tag
            });
            const set = {};
            if (isUserAttached) {
                if (inc) {
                    // 自分が初めてこのタグを使ったなら
                    if (!index.attachedUserIds.some((id)=>id === user.id)) {
                        set.attachedUserIds = ()=>`array_append("attachedUserIds", '${user.id}')`;
                        set.attachedUsersCount = ()=>'"attachedUsersCount" + 1';
                    }
                    // 自分が(ローカル内で)初めてこのタグを使ったなら
                    if (this.userEntityService.isLocalUser(user) && !index.attachedLocalUserIds.some((id)=>id === user.id)) {
                        set.attachedLocalUserIds = ()=>`array_append("attachedLocalUserIds", '${user.id}')`;
                        set.attachedLocalUsersCount = ()=>'"attachedLocalUsersCount" + 1';
                    }
                    // 自分が(リモートで)初めてこのタグを使ったなら
                    if (this.userEntityService.isRemoteUser(user) && !index.attachedRemoteUserIds.some((id)=>id === user.id)) {
                        set.attachedRemoteUserIds = ()=>`array_append("attachedRemoteUserIds", '${user.id}')`;
                        set.attachedRemoteUsersCount = ()=>'"attachedRemoteUsersCount" + 1';
                    }
                } else {
                    set.attachedUserIds = ()=>`array_remove("attachedUserIds", '${user.id}')`;
                    set.attachedUsersCount = ()=>'"attachedUsersCount" - 1';
                    if (this.userEntityService.isLocalUser(user)) {
                        set.attachedLocalUserIds = ()=>`array_remove("attachedLocalUserIds", '${user.id}')`;
                        set.attachedLocalUsersCount = ()=>'"attachedLocalUsersCount" - 1';
                    } else {
                        set.attachedRemoteUserIds = ()=>`array_remove("attachedRemoteUserIds", '${user.id}')`;
                        set.attachedRemoteUsersCount = ()=>'"attachedRemoteUsersCount" - 1';
                    }
                }
            } else {
                // 自分が初めてこのタグを使ったなら
                if (!index.mentionedUserIds.some((id)=>id === user.id)) {
                    set.mentionedUserIds = ()=>`array_append("mentionedUserIds", '${user.id}')`;
                    set.mentionedUsersCount = ()=>'"mentionedUsersCount" + 1';
                }
                // 自分が(ローカル内で)初めてこのタグを使ったなら
                if (this.userEntityService.isLocalUser(user) && !index.mentionedLocalUserIds.some((id)=>id === user.id)) {
                    set.mentionedLocalUserIds = ()=>`array_append("mentionedLocalUserIds", '${user.id}')`;
                    set.mentionedLocalUsersCount = ()=>'"mentionedLocalUsersCount" + 1';
                }
                // 自分が(リモートで)初めてこのタグを使ったなら
                if (this.userEntityService.isRemoteUser(user) && !index.mentionedRemoteUserIds.some((id)=>id === user.id)) {
                    set.mentionedRemoteUserIds = ()=>`array_append("mentionedRemoteUserIds", '${user.id}')`;
                    set.mentionedRemoteUsersCount = ()=>'"mentionedRemoteUsersCount" + 1';
                }
            }
            if (Object.keys(set).length > 0) {
                q.set(set);
                q.execute();
            }
        } else {
            if (isUserAttached) {
                this.hashtagsRepository.insert({
                    id: this.idService.gen(),
                    name: tag,
                    mentionedUserIds: [],
                    mentionedUsersCount: 0,
                    mentionedLocalUserIds: [],
                    mentionedLocalUsersCount: 0,
                    mentionedRemoteUserIds: [],
                    mentionedRemoteUsersCount: 0,
                    attachedUserIds: [
                        user.id
                    ],
                    attachedUsersCount: 1,
                    attachedLocalUserIds: this.userEntityService.isLocalUser(user) ? [
                        user.id
                    ] : [],
                    attachedLocalUsersCount: this.userEntityService.isLocalUser(user) ? 1 : 0,
                    attachedRemoteUserIds: this.userEntityService.isRemoteUser(user) ? [
                        user.id
                    ] : [],
                    attachedRemoteUsersCount: this.userEntityService.isRemoteUser(user) ? 1 : 0
                });
            } else {
                this.hashtagsRepository.insert({
                    id: this.idService.gen(),
                    name: tag,
                    mentionedUserIds: [
                        user.id
                    ],
                    mentionedUsersCount: 1,
                    mentionedLocalUserIds: this.userEntityService.isLocalUser(user) ? [
                        user.id
                    ] : [],
                    mentionedLocalUsersCount: this.userEntityService.isLocalUser(user) ? 1 : 0,
                    mentionedRemoteUserIds: this.userEntityService.isRemoteUser(user) ? [
                        user.id
                    ] : [],
                    mentionedRemoteUsersCount: this.userEntityService.isRemoteUser(user) ? 1 : 0,
                    attachedUserIds: [],
                    attachedUsersCount: 0,
                    attachedLocalUserIds: [],
                    attachedLocalUsersCount: 0,
                    attachedRemoteUserIds: [],
                    attachedRemoteUsersCount: 0
                });
            }
        }
    }
    async updateHashtagsRanking(hashtag, userId) {
        const hiddenTags = this.meta.hiddenTags.map((t)=>normalizeForSearch(t));
        if (hiddenTags.includes(hashtag)) return;
        if (this.utilityService.isKeyWordIncluded(hashtag, this.meta.sensitiveWords)) return;
        // YYYYMMDDHHmm (10分間隔)
        const now = new Date();
        now.setMinutes(Math.floor(now.getMinutes() / 10) * 10, 0, 0);
        const window = `${now.getUTCFullYear()}${(now.getUTCMonth() + 1).toString().padStart(2, '0')}${now.getUTCDate().toString().padStart(2, '0')}${now.getUTCHours().toString().padStart(2, '0')}${now.getUTCMinutes().toString().padStart(2, '0')}`;
        const exist = await this.redisClient.sismember(`hashtagUsers:${hashtag}`, userId);
        if (exist === 1) return;
        this.featuredService.updateHashtagsRanking(hashtag, 1);
        const redisPipeline = this.redisClient.pipeline();
        // チャート用
        redisPipeline.pfadd(`hashtagUsers:${hashtag}:${window}`, userId);
        redisPipeline.expire(`hashtagUsers:${hashtag}:${window}`, 60 * 60 * 24 * 3, 'NX');
        // ユニークカウント用
        // TODO: Bloom Filter を使うようにしても良さそう
        redisPipeline.sadd(`hashtagUsers:${hashtag}`, userId);
        redisPipeline.expire(`hashtagUsers:${hashtag}`, 60 * 60, 'NX');
        redisPipeline.exec();
    }
    async getChart(hashtag, range) {
        const now = new Date();
        now.setMinutes(Math.floor(now.getMinutes() / 10) * 10, 0, 0);
        const redisPipeline = this.redisClient.pipeline();
        for(let i = 0; i < range; i++){
            const window = `${now.getUTCFullYear()}${(now.getUTCMonth() + 1).toString().padStart(2, '0')}${now.getUTCDate().toString().padStart(2, '0')}${now.getUTCHours().toString().padStart(2, '0')}${now.getUTCMinutes().toString().padStart(2, '0')}`;
            redisPipeline.pfcount(`hashtagUsers:${hashtag}:${window}`);
            now.setMinutes(now.getMinutes() - i * 10, 0, 0);
        }
        const result = await redisPipeline.exec();
        if (result == null) return [];
        return result.map((x)=>x[1]);
    }
    async getCharts(hashtags, range) {
        const now = new Date();
        now.setMinutes(Math.floor(now.getMinutes() / 10) * 10, 0, 0);
        const redisPipeline = this.redisClient.pipeline();
        for(let i = 0; i < range; i++){
            const window = `${now.getUTCFullYear()}${(now.getUTCMonth() + 1).toString().padStart(2, '0')}${now.getUTCDate().toString().padStart(2, '0')}${now.getUTCHours().toString().padStart(2, '0')}${now.getUTCMinutes().toString().padStart(2, '0')}`;
            for (const hashtag of hashtags){
                redisPipeline.pfcount(`hashtagUsers:${hashtag}:${window}`);
            }
            now.setMinutes(now.getMinutes() - i * 10, 0, 0);
        }
        const result = await redisPipeline.exec();
        if (result == null) return {};
        // key is hashtag
        const charts = {};
        for (const hashtag of hashtags){
            charts[hashtag] = [];
        }
        for(let i = 0; i < range; i++){
            for(let j = 0; j < hashtags.length; j++){
                charts[hashtags[j]].push(result[i * hashtags.length + j][1]);
            }
        }
        return charts;
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        Array
    ]),
    _ts_metadata("design:returntype", Promise)
], HashtagService.prototype, "updateHashtags", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiUser === "undefined" ? Object : MiUser,
        Array
    ]),
    _ts_metadata("design:returntype", Promise)
], HashtagService.prototype, "updateUsertags", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        String,
        void 0,
        void 0
    ]),
    _ts_metadata("design:returntype", Promise)
], HashtagService.prototype, "updateHashtag", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        String,
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], HashtagService.prototype, "updateHashtagsRanking", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        String,
        Number
    ]),
    _ts_metadata("design:returntype", Promise)
], HashtagService.prototype, "getChart", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Array,
        Number
    ]),
    _ts_metadata("design:returntype", Promise)
], HashtagService.prototype, "getCharts", null);
HashtagService = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.meta)),
    _ts_param(1, Inject(DI.redis)),
    _ts_param(2, Inject(DI.hashtagsRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiMeta === "undefined" ? Object : MiMeta,
        typeof Redis === "undefined" || typeof Redis.Redis === "undefined" ? Object : Redis.Redis,
        typeof HashtagsRepository === "undefined" ? Object : HashtagsRepository,
        typeof UserEntityService === "undefined" ? Object : UserEntityService,
        typeof FeaturedService === "undefined" ? Object : FeaturedService,
        typeof IdService === "undefined" ? Object : IdService,
        typeof UtilityService === "undefined" ? Object : UtilityService
    ])
], HashtagService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9jb3JlL0hhc2h0YWdTZXJ2aWNlLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBJbmplY3QsIEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgKiBhcyBSZWRpcyBmcm9tICdpb3JlZGlzJztcbmltcG9ydCB7IERJIH0gZnJvbSAnQC9kaS1zeW1ib2xzLmpzJztcbmltcG9ydCB0eXBlIHsgTWlVc2VyIH0gZnJvbSAnQC9tb2RlbHMvVXNlci5qcyc7XG5pbXBvcnQgeyBub3JtYWxpemVGb3JTZWFyY2ggfSBmcm9tICdAL21pc2Mvbm9ybWFsaXplLWZvci1zZWFyY2guanMnO1xuaW1wb3J0IHsgSWRTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL0lkU2VydmljZS5qcyc7XG5pbXBvcnQgdHlwZSB7IE1pSGFzaHRhZyB9IGZyb20gJ0AvbW9kZWxzL0hhc2h0YWcuanMnO1xuaW1wb3J0IHR5cGUgeyBIYXNodGFnc1JlcG9zaXRvcnksIE1pTWV0YSB9IGZyb20gJ0AvbW9kZWxzL18uanMnO1xuaW1wb3J0IHsgVXNlckVudGl0eVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvZW50aXRpZXMvVXNlckVudGl0eVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgYmluZFRoaXMgfSBmcm9tICdAL2RlY29yYXRvcnMuanMnO1xuaW1wb3J0IHsgRmVhdHVyZWRTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL0ZlYXR1cmVkU2VydmljZS5qcyc7XG5pbXBvcnQgeyBVdGlsaXR5U2VydmljZSB9IGZyb20gJ0AvY29yZS9VdGlsaXR5U2VydmljZS5qcyc7XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBjbGFzcyBIYXNodGFnU2VydmljZSB7XG5cdGNvbnN0cnVjdG9yKFxuXHRcdEBJbmplY3QoREkubWV0YSlcblx0XHRwcml2YXRlIG1ldGE6IE1pTWV0YSxcblxuXHRcdEBJbmplY3QoREkucmVkaXMpXG5cdFx0cHJpdmF0ZSByZWRpc0NsaWVudDogUmVkaXMuUmVkaXMsIC8vIFRPRE86IOWwgueUqOOBrlJlZGlz44K144O844OQ44O844KS6Kit5a6a44Gn44GN44KL44KI44GG44Gr44GZ44KLXG5cblx0XHRASW5qZWN0KERJLmhhc2h0YWdzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIGhhc2h0YWdzUmVwb3NpdG9yeTogSGFzaHRhZ3NSZXBvc2l0b3J5LFxuXG5cdFx0cHJpdmF0ZSB1c2VyRW50aXR5U2VydmljZTogVXNlckVudGl0eVNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBmZWF0dXJlZFNlcnZpY2U6IEZlYXR1cmVkU2VydmljZSxcblx0XHRwcml2YXRlIGlkU2VydmljZTogSWRTZXJ2aWNlLFxuXHRcdHByaXZhdGUgdXRpbGl0eVNlcnZpY2U6IFV0aWxpdHlTZXJ2aWNlLFxuXHQpIHtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgdXBkYXRlSGFzaHRhZ3ModXNlcjogeyBpZDogTWlVc2VyWydpZCddOyBob3N0OiBNaVVzZXJbJ2hvc3QnXTsgfSwgdGFnczogc3RyaW5nW10pIHtcblx0XHRmb3IgKGNvbnN0IHRhZyBvZiB0YWdzKSB7XG5cdFx0XHRhd2FpdCB0aGlzLnVwZGF0ZUhhc2h0YWcodXNlciwgdGFnKTtcblx0XHR9XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIHVwZGF0ZVVzZXJ0YWdzKHVzZXI6IE1pVXNlciwgdGFnczogc3RyaW5nW10pIHtcblx0XHRmb3IgKGNvbnN0IHRhZyBvZiB0YWdzKSB7XG5cdFx0XHRhd2FpdCB0aGlzLnVwZGF0ZUhhc2h0YWcodXNlciwgdGFnLCB0cnVlLCB0cnVlKTtcblx0XHR9XG5cblx0XHRmb3IgKGNvbnN0IHRhZyBvZiB1c2VyLnRhZ3MuZmlsdGVyKHggPT4gIXRhZ3MuaW5jbHVkZXMoeCkpKSB7XG5cdFx0XHRhd2FpdCB0aGlzLnVwZGF0ZUhhc2h0YWcodXNlciwgdGFnLCB0cnVlLCBmYWxzZSk7XG5cdFx0fVxuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyB1cGRhdGVIYXNodGFnKHVzZXI6IHsgaWQ6IE1pVXNlclsnaWQnXTsgaG9zdDogTWlVc2VyWydob3N0J107IH0sIHRhZzogc3RyaW5nLCBpc1VzZXJBdHRhY2hlZCA9IGZhbHNlLCBpbmMgPSB0cnVlKSB7XG5cdFx0dGFnID0gbm9ybWFsaXplRm9yU2VhcmNoKHRhZyk7XG5cblx0XHQvLyBUT0RPOiDjgrXjg7Pjg5fjg6rjg7PjgrBcblx0XHR0aGlzLnVwZGF0ZUhhc2h0YWdzUmFua2luZyh0YWcsIHVzZXIuaWQpO1xuXG5cdFx0Y29uc3QgaW5kZXggPSBhd2FpdCB0aGlzLmhhc2h0YWdzUmVwb3NpdG9yeS5maW5kT25lQnkoeyBuYW1lOiB0YWcgfSk7XG5cblx0XHRpZiAoaW5kZXggPT0gbnVsbCAmJiAhaW5jKSByZXR1cm47XG5cblx0XHRpZiAoaW5kZXggIT0gbnVsbCkge1xuXHRcdFx0Y29uc3QgcSA9IHRoaXMuaGFzaHRhZ3NSZXBvc2l0b3J5LmNyZWF0ZVF1ZXJ5QnVpbGRlcigndGFnJykudXBkYXRlKClcblx0XHRcdFx0LndoZXJlKCduYW1lID0gOm5hbWUnLCB7IG5hbWU6IHRhZyB9KTtcblxuXHRcdFx0Y29uc3Qgc2V0ID0ge30gYXMgYW55O1xuXG5cdFx0XHRpZiAoaXNVc2VyQXR0YWNoZWQpIHtcblx0XHRcdFx0aWYgKGluYykge1xuXHRcdFx0XHQvLyDoh6rliIbjgYzliJ3jgoHjgabjgZPjga7jgr/jgrDjgpLkvb/jgaPjgZ/jgarjgolcblx0XHRcdFx0XHRpZiAoIWluZGV4LmF0dGFjaGVkVXNlcklkcy5zb21lKGlkID0+IGlkID09PSB1c2VyLmlkKSkge1xuXHRcdFx0XHRcdFx0c2V0LmF0dGFjaGVkVXNlcklkcyA9ICgpID0+IGBhcnJheV9hcHBlbmQoXCJhdHRhY2hlZFVzZXJJZHNcIiwgJyR7dXNlci5pZH0nKWA7XG5cdFx0XHRcdFx0XHRzZXQuYXR0YWNoZWRVc2Vyc0NvdW50ID0gKCkgPT4gJ1wiYXR0YWNoZWRVc2Vyc0NvdW50XCIgKyAxJztcblx0XHRcdFx0XHR9XG5cdFx0XHRcdFx0Ly8g6Ieq5YiG44GMKOODreODvOOCq+ODq+WGheOBpynliJ3jgoHjgabjgZPjga7jgr/jgrDjgpLkvb/jgaPjgZ/jgarjgolcblx0XHRcdFx0XHRpZiAodGhpcy51c2VyRW50aXR5U2VydmljZS5pc0xvY2FsVXNlcih1c2VyKSAmJiAhaW5kZXguYXR0YWNoZWRMb2NhbFVzZXJJZHMuc29tZShpZCA9PiBpZCA9PT0gdXNlci5pZCkpIHtcblx0XHRcdFx0XHRcdHNldC5hdHRhY2hlZExvY2FsVXNlcklkcyA9ICgpID0+IGBhcnJheV9hcHBlbmQoXCJhdHRhY2hlZExvY2FsVXNlcklkc1wiLCAnJHt1c2VyLmlkfScpYDtcblx0XHRcdFx0XHRcdHNldC5hdHRhY2hlZExvY2FsVXNlcnNDb3VudCA9ICgpID0+ICdcImF0dGFjaGVkTG9jYWxVc2Vyc0NvdW50XCIgKyAxJztcblx0XHRcdFx0XHR9XG5cdFx0XHRcdFx0Ly8g6Ieq5YiG44GMKOODquODouODvOODiOOBpynliJ3jgoHjgabjgZPjga7jgr/jgrDjgpLkvb/jgaPjgZ/jgarjgolcblx0XHRcdFx0XHRpZiAodGhpcy51c2VyRW50aXR5U2VydmljZS5pc1JlbW90ZVVzZXIodXNlcikgJiYgIWluZGV4LmF0dGFjaGVkUmVtb3RlVXNlcklkcy5zb21lKGlkID0+IGlkID09PSB1c2VyLmlkKSkge1xuXHRcdFx0XHRcdFx0c2V0LmF0dGFjaGVkUmVtb3RlVXNlcklkcyA9ICgpID0+IGBhcnJheV9hcHBlbmQoXCJhdHRhY2hlZFJlbW90ZVVzZXJJZHNcIiwgJyR7dXNlci5pZH0nKWA7XG5cdFx0XHRcdFx0XHRzZXQuYXR0YWNoZWRSZW1vdGVVc2Vyc0NvdW50ID0gKCkgPT4gJ1wiYXR0YWNoZWRSZW1vdGVVc2Vyc0NvdW50XCIgKyAxJztcblx0XHRcdFx0XHR9XG5cdFx0XHRcdH0gZWxzZSB7XG5cdFx0XHRcdFx0c2V0LmF0dGFjaGVkVXNlcklkcyA9ICgpID0+IGBhcnJheV9yZW1vdmUoXCJhdHRhY2hlZFVzZXJJZHNcIiwgJyR7dXNlci5pZH0nKWA7XG5cdFx0XHRcdFx0c2V0LmF0dGFjaGVkVXNlcnNDb3VudCA9ICgpID0+ICdcImF0dGFjaGVkVXNlcnNDb3VudFwiIC0gMSc7XG5cdFx0XHRcdFx0aWYgKHRoaXMudXNlckVudGl0eVNlcnZpY2UuaXNMb2NhbFVzZXIodXNlcikpIHtcblx0XHRcdFx0XHRcdHNldC5hdHRhY2hlZExvY2FsVXNlcklkcyA9ICgpID0+IGBhcnJheV9yZW1vdmUoXCJhdHRhY2hlZExvY2FsVXNlcklkc1wiLCAnJHt1c2VyLmlkfScpYDtcblx0XHRcdFx0XHRcdHNldC5hdHRhY2hlZExvY2FsVXNlcnNDb3VudCA9ICgpID0+ICdcImF0dGFjaGVkTG9jYWxVc2Vyc0NvdW50XCIgLSAxJztcblx0XHRcdFx0XHR9IGVsc2Uge1xuXHRcdFx0XHRcdFx0c2V0LmF0dGFjaGVkUmVtb3RlVXNlcklkcyA9ICgpID0+IGBhcnJheV9yZW1vdmUoXCJhdHRhY2hlZFJlbW90ZVVzZXJJZHNcIiwgJyR7dXNlci5pZH0nKWA7XG5cdFx0XHRcdFx0XHRzZXQuYXR0YWNoZWRSZW1vdGVVc2Vyc0NvdW50ID0gKCkgPT4gJ1wiYXR0YWNoZWRSZW1vdGVVc2Vyc0NvdW50XCIgLSAxJztcblx0XHRcdFx0XHR9XG5cdFx0XHRcdH1cblx0XHRcdH0gZWxzZSB7XG5cdFx0XHRcdC8vIOiHquWIhuOBjOWIneOCgeOBpuOBk+OBruOCv+OCsOOCkuS9v+OBo+OBn+OBquOCiVxuXHRcdFx0XHRpZiAoIWluZGV4Lm1lbnRpb25lZFVzZXJJZHMuc29tZShpZCA9PiBpZCA9PT0gdXNlci5pZCkpIHtcblx0XHRcdFx0XHRzZXQubWVudGlvbmVkVXNlcklkcyA9ICgpID0+IGBhcnJheV9hcHBlbmQoXCJtZW50aW9uZWRVc2VySWRzXCIsICcke3VzZXIuaWR9JylgO1xuXHRcdFx0XHRcdHNldC5tZW50aW9uZWRVc2Vyc0NvdW50ID0gKCkgPT4gJ1wibWVudGlvbmVkVXNlcnNDb3VudFwiICsgMSc7XG5cdFx0XHRcdH1cblx0XHRcdFx0Ly8g6Ieq5YiG44GMKOODreODvOOCq+ODq+WGheOBpynliJ3jgoHjgabjgZPjga7jgr/jgrDjgpLkvb/jgaPjgZ/jgarjgolcblx0XHRcdFx0aWYgKHRoaXMudXNlckVudGl0eVNlcnZpY2UuaXNMb2NhbFVzZXIodXNlcikgJiYgIWluZGV4Lm1lbnRpb25lZExvY2FsVXNlcklkcy5zb21lKGlkID0+IGlkID09PSB1c2VyLmlkKSkge1xuXHRcdFx0XHRcdHNldC5tZW50aW9uZWRMb2NhbFVzZXJJZHMgPSAoKSA9PiBgYXJyYXlfYXBwZW5kKFwibWVudGlvbmVkTG9jYWxVc2VySWRzXCIsICcke3VzZXIuaWR9JylgO1xuXHRcdFx0XHRcdHNldC5tZW50aW9uZWRMb2NhbFVzZXJzQ291bnQgPSAoKSA9PiAnXCJtZW50aW9uZWRMb2NhbFVzZXJzQ291bnRcIiArIDEnO1xuXHRcdFx0XHR9XG5cdFx0XHRcdC8vIOiHquWIhuOBjCjjg6rjg6Ljg7zjg4jjgacp5Yid44KB44Gm44GT44Gu44K/44Kw44KS5L2/44Gj44Gf44Gq44KJXG5cdFx0XHRcdGlmICh0aGlzLnVzZXJFbnRpdHlTZXJ2aWNlLmlzUmVtb3RlVXNlcih1c2VyKSAmJiAhaW5kZXgubWVudGlvbmVkUmVtb3RlVXNlcklkcy5zb21lKGlkID0+IGlkID09PSB1c2VyLmlkKSkge1xuXHRcdFx0XHRcdHNldC5tZW50aW9uZWRSZW1vdGVVc2VySWRzID0gKCkgPT4gYGFycmF5X2FwcGVuZChcIm1lbnRpb25lZFJlbW90ZVVzZXJJZHNcIiwgJyR7dXNlci5pZH0nKWA7XG5cdFx0XHRcdFx0c2V0Lm1lbnRpb25lZFJlbW90ZVVzZXJzQ291bnQgPSAoKSA9PiAnXCJtZW50aW9uZWRSZW1vdGVVc2Vyc0NvdW50XCIgKyAxJztcblx0XHRcdFx0fVxuXHRcdFx0fVxuXG5cdFx0XHRpZiAoT2JqZWN0LmtleXMoc2V0KS5sZW5ndGggPiAwKSB7XG5cdFx0XHRcdHEuc2V0KHNldCk7XG5cdFx0XHRcdHEuZXhlY3V0ZSgpO1xuXHRcdFx0fVxuXHRcdH0gZWxzZSB7XG5cdFx0XHRpZiAoaXNVc2VyQXR0YWNoZWQpIHtcblx0XHRcdFx0dGhpcy5oYXNodGFnc1JlcG9zaXRvcnkuaW5zZXJ0KHtcblx0XHRcdFx0XHRpZDogdGhpcy5pZFNlcnZpY2UuZ2VuKCksXG5cdFx0XHRcdFx0bmFtZTogdGFnLFxuXHRcdFx0XHRcdG1lbnRpb25lZFVzZXJJZHM6IFtdLFxuXHRcdFx0XHRcdG1lbnRpb25lZFVzZXJzQ291bnQ6IDAsXG5cdFx0XHRcdFx0bWVudGlvbmVkTG9jYWxVc2VySWRzOiBbXSxcblx0XHRcdFx0XHRtZW50aW9uZWRMb2NhbFVzZXJzQ291bnQ6IDAsXG5cdFx0XHRcdFx0bWVudGlvbmVkUmVtb3RlVXNlcklkczogW10sXG5cdFx0XHRcdFx0bWVudGlvbmVkUmVtb3RlVXNlcnNDb3VudDogMCxcblx0XHRcdFx0XHRhdHRhY2hlZFVzZXJJZHM6IFt1c2VyLmlkXSxcblx0XHRcdFx0XHRhdHRhY2hlZFVzZXJzQ291bnQ6IDEsXG5cdFx0XHRcdFx0YXR0YWNoZWRMb2NhbFVzZXJJZHM6IHRoaXMudXNlckVudGl0eVNlcnZpY2UuaXNMb2NhbFVzZXIodXNlcikgPyBbdXNlci5pZF0gOiBbXSxcblx0XHRcdFx0XHRhdHRhY2hlZExvY2FsVXNlcnNDb3VudDogdGhpcy51c2VyRW50aXR5U2VydmljZS5pc0xvY2FsVXNlcih1c2VyKSA/IDEgOiAwLFxuXHRcdFx0XHRcdGF0dGFjaGVkUmVtb3RlVXNlcklkczogdGhpcy51c2VyRW50aXR5U2VydmljZS5pc1JlbW90ZVVzZXIodXNlcikgPyBbdXNlci5pZF0gOiBbXSxcblx0XHRcdFx0XHRhdHRhY2hlZFJlbW90ZVVzZXJzQ291bnQ6IHRoaXMudXNlckVudGl0eVNlcnZpY2UuaXNSZW1vdGVVc2VyKHVzZXIpID8gMSA6IDAsXG5cdFx0XHRcdH0gYXMgTWlIYXNodGFnKTtcblx0XHRcdH0gZWxzZSB7XG5cdFx0XHRcdHRoaXMuaGFzaHRhZ3NSZXBvc2l0b3J5Lmluc2VydCh7XG5cdFx0XHRcdFx0aWQ6IHRoaXMuaWRTZXJ2aWNlLmdlbigpLFxuXHRcdFx0XHRcdG5hbWU6IHRhZyxcblx0XHRcdFx0XHRtZW50aW9uZWRVc2VySWRzOiBbdXNlci5pZF0sXG5cdFx0XHRcdFx0bWVudGlvbmVkVXNlcnNDb3VudDogMSxcblx0XHRcdFx0XHRtZW50aW9uZWRMb2NhbFVzZXJJZHM6IHRoaXMudXNlckVudGl0eVNlcnZpY2UuaXNMb2NhbFVzZXIodXNlcikgPyBbdXNlci5pZF0gOiBbXSxcblx0XHRcdFx0XHRtZW50aW9uZWRMb2NhbFVzZXJzQ291bnQ6IHRoaXMudXNlckVudGl0eVNlcnZpY2UuaXNMb2NhbFVzZXIodXNlcikgPyAxIDogMCxcblx0XHRcdFx0XHRtZW50aW9uZWRSZW1vdGVVc2VySWRzOiB0aGlzLnVzZXJFbnRpdHlTZXJ2aWNlLmlzUmVtb3RlVXNlcih1c2VyKSA/IFt1c2VyLmlkXSA6IFtdLFxuXHRcdFx0XHRcdG1lbnRpb25lZFJlbW90ZVVzZXJzQ291bnQ6IHRoaXMudXNlckVudGl0eVNlcnZpY2UuaXNSZW1vdGVVc2VyKHVzZXIpID8gMSA6IDAsXG5cdFx0XHRcdFx0YXR0YWNoZWRVc2VySWRzOiBbXSxcblx0XHRcdFx0XHRhdHRhY2hlZFVzZXJzQ291bnQ6IDAsXG5cdFx0XHRcdFx0YXR0YWNoZWRMb2NhbFVzZXJJZHM6IFtdLFxuXHRcdFx0XHRcdGF0dGFjaGVkTG9jYWxVc2Vyc0NvdW50OiAwLFxuXHRcdFx0XHRcdGF0dGFjaGVkUmVtb3RlVXNlcklkczogW10sXG5cdFx0XHRcdFx0YXR0YWNoZWRSZW1vdGVVc2Vyc0NvdW50OiAwLFxuXHRcdFx0XHR9IGFzIE1pSGFzaHRhZyk7XG5cdFx0XHR9XG5cdFx0fVxuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyB1cGRhdGVIYXNodGFnc1JhbmtpbmcoaGFzaHRhZzogc3RyaW5nLCB1c2VySWQ6IE1pVXNlclsnaWQnXSk6IFByb21pc2U8dm9pZD4ge1xuXHRcdGNvbnN0IGhpZGRlblRhZ3MgPSB0aGlzLm1ldGEuaGlkZGVuVGFncy5tYXAodCA9PiBub3JtYWxpemVGb3JTZWFyY2godCkpO1xuXHRcdGlmIChoaWRkZW5UYWdzLmluY2x1ZGVzKGhhc2h0YWcpKSByZXR1cm47XG5cdFx0aWYgKHRoaXMudXRpbGl0eVNlcnZpY2UuaXNLZXlXb3JkSW5jbHVkZWQoaGFzaHRhZywgdGhpcy5tZXRhLnNlbnNpdGl2ZVdvcmRzKSkgcmV0dXJuO1xuXG5cdFx0Ly8gWVlZWU1NRERISG1tICgxMOWIhumWk+malClcblx0XHRjb25zdCBub3cgPSBuZXcgRGF0ZSgpO1xuXHRcdG5vdy5zZXRNaW51dGVzKE1hdGguZmxvb3Iobm93LmdldE1pbnV0ZXMoKSAvIDEwKSAqIDEwLCAwLCAwKTtcblx0XHRjb25zdCB3aW5kb3cgPSBgJHtub3cuZ2V0VVRDRnVsbFllYXIoKX0keyhub3cuZ2V0VVRDTW9udGgoKSArIDEpLnRvU3RyaW5nKCkucGFkU3RhcnQoMiwgJzAnKX0ke25vdy5nZXRVVENEYXRlKCkudG9TdHJpbmcoKS5wYWRTdGFydCgyLCAnMCcpfSR7bm93LmdldFVUQ0hvdXJzKCkudG9TdHJpbmcoKS5wYWRTdGFydCgyLCAnMCcpfSR7bm93LmdldFVUQ01pbnV0ZXMoKS50b1N0cmluZygpLnBhZFN0YXJ0KDIsICcwJyl9YDtcblxuXHRcdGNvbnN0IGV4aXN0ID0gYXdhaXQgdGhpcy5yZWRpc0NsaWVudC5zaXNtZW1iZXIoYGhhc2h0YWdVc2Vyczoke2hhc2h0YWd9YCwgdXNlcklkKTtcblx0XHRpZiAoZXhpc3QgPT09IDEpIHJldHVybjtcblxuXHRcdHRoaXMuZmVhdHVyZWRTZXJ2aWNlLnVwZGF0ZUhhc2h0YWdzUmFua2luZyhoYXNodGFnLCAxKTtcblxuXHRcdGNvbnN0IHJlZGlzUGlwZWxpbmUgPSB0aGlzLnJlZGlzQ2xpZW50LnBpcGVsaW5lKCk7XG5cblx0XHQvLyDjg4Hjg6Pjg7zjg4jnlKhcblx0XHRyZWRpc1BpcGVsaW5lLnBmYWRkKGBoYXNodGFnVXNlcnM6JHtoYXNodGFnfToke3dpbmRvd31gLCB1c2VySWQpO1xuXHRcdHJlZGlzUGlwZWxpbmUuZXhwaXJlKGBoYXNodGFnVXNlcnM6JHtoYXNodGFnfToke3dpbmRvd31gLFxuXHRcdFx0NjAgKiA2MCAqIDI0ICogMywgLy8gM+aXpemWk1xuXHRcdFx0J05YJywgLy8gXCJOWCAtLSBTZXQgZXhwaXJ5IG9ubHkgd2hlbiB0aGUga2V5IGhhcyBubyBleHBpcnlcIiA9IOacieWKueacn+mZkOOBjOOBquOBhOOBqOOBjeOBoOOBkeioreWumlxuXHRcdCk7XG5cblx0XHQvLyDjg6bjg4vjg7zjgq/jgqvjgqbjg7Pjg4jnlKhcblx0XHQvLyBUT0RPOiBCbG9vbSBGaWx0ZXIg44KS5L2/44GG44KI44GG44Gr44GX44Gm44KC6Imv44GV44Gd44GGXG5cdFx0cmVkaXNQaXBlbGluZS5zYWRkKGBoYXNodGFnVXNlcnM6JHtoYXNodGFnfWAsIHVzZXJJZCk7XG5cdFx0cmVkaXNQaXBlbGluZS5leHBpcmUoYGhhc2h0YWdVc2Vyczoke2hhc2h0YWd9YCxcblx0XHRcdDYwICogNjAsIC8vIDHmmYLplpNcblx0XHRcdCdOWCcsIC8vIFwiTlggLS0gU2V0IGV4cGlyeSBvbmx5IHdoZW4gdGhlIGtleSBoYXMgbm8gZXhwaXJ5XCIgPSDmnInlirnmnJ/pmZDjgYzjgarjgYTjgajjgY3jgaDjgZHoqK3lrppcblx0XHQpO1xuXG5cdFx0cmVkaXNQaXBlbGluZS5leGVjKCk7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIGdldENoYXJ0KGhhc2h0YWc6IHN0cmluZywgcmFuZ2U6IG51bWJlcik6IFByb21pc2U8bnVtYmVyW10+IHtcblx0XHRjb25zdCBub3cgPSBuZXcgRGF0ZSgpO1xuXHRcdG5vdy5zZXRNaW51dGVzKE1hdGguZmxvb3Iobm93LmdldE1pbnV0ZXMoKSAvIDEwKSAqIDEwLCAwLCAwKTtcblxuXHRcdGNvbnN0IHJlZGlzUGlwZWxpbmUgPSB0aGlzLnJlZGlzQ2xpZW50LnBpcGVsaW5lKCk7XG5cblx0XHRmb3IgKGxldCBpID0gMDsgaSA8IHJhbmdlOyBpKyspIHtcblx0XHRcdGNvbnN0IHdpbmRvdyA9IGAke25vdy5nZXRVVENGdWxsWWVhcigpfSR7KG5vdy5nZXRVVENNb250aCgpICsgMSkudG9TdHJpbmcoKS5wYWRTdGFydCgyLCAnMCcpfSR7bm93LmdldFVUQ0RhdGUoKS50b1N0cmluZygpLnBhZFN0YXJ0KDIsICcwJyl9JHtub3cuZ2V0VVRDSG91cnMoKS50b1N0cmluZygpLnBhZFN0YXJ0KDIsICcwJyl9JHtub3cuZ2V0VVRDTWludXRlcygpLnRvU3RyaW5nKCkucGFkU3RhcnQoMiwgJzAnKX1gO1xuXHRcdFx0cmVkaXNQaXBlbGluZS5wZmNvdW50KGBoYXNodGFnVXNlcnM6JHtoYXNodGFnfToke3dpbmRvd31gKTtcblx0XHRcdG5vdy5zZXRNaW51dGVzKG5vdy5nZXRNaW51dGVzKCkgLSAoaSAqIDEwKSwgMCwgMCk7XG5cdFx0fVxuXG5cdFx0Y29uc3QgcmVzdWx0ID0gYXdhaXQgcmVkaXNQaXBlbGluZS5leGVjKCk7XG5cblx0XHRpZiAocmVzdWx0ID09IG51bGwpIHJldHVybiBbXTtcblxuXHRcdHJldHVybiByZXN1bHQubWFwKHggPT4geFsxXSkgYXMgbnVtYmVyW107XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIGdldENoYXJ0cyhoYXNodGFnczogc3RyaW5nW10sIHJhbmdlOiBudW1iZXIpOiBQcm9taXNlPFJlY29yZDxzdHJpbmcsIG51bWJlcltdPj4ge1xuXHRcdGNvbnN0IG5vdyA9IG5ldyBEYXRlKCk7XG5cdFx0bm93LnNldE1pbnV0ZXMoTWF0aC5mbG9vcihub3cuZ2V0TWludXRlcygpIC8gMTApICogMTAsIDAsIDApO1xuXG5cdFx0Y29uc3QgcmVkaXNQaXBlbGluZSA9IHRoaXMucmVkaXNDbGllbnQucGlwZWxpbmUoKTtcblxuXHRcdGZvciAobGV0IGkgPSAwOyBpIDwgcmFuZ2U7IGkrKykge1xuXHRcdFx0Y29uc3Qgd2luZG93ID0gYCR7bm93LmdldFVUQ0Z1bGxZZWFyKCl9JHsobm93LmdldFVUQ01vbnRoKCkgKyAxKS50b1N0cmluZygpLnBhZFN0YXJ0KDIsICcwJyl9JHtub3cuZ2V0VVRDRGF0ZSgpLnRvU3RyaW5nKCkucGFkU3RhcnQoMiwgJzAnKX0ke25vdy5nZXRVVENIb3VycygpLnRvU3RyaW5nKCkucGFkU3RhcnQoMiwgJzAnKX0ke25vdy5nZXRVVENNaW51dGVzKCkudG9TdHJpbmcoKS5wYWRTdGFydCgyLCAnMCcpfWA7XG5cdFx0XHRmb3IgKGNvbnN0IGhhc2h0YWcgb2YgaGFzaHRhZ3MpIHtcblx0XHRcdFx0cmVkaXNQaXBlbGluZS5wZmNvdW50KGBoYXNodGFnVXNlcnM6JHtoYXNodGFnfToke3dpbmRvd31gKTtcblx0XHRcdH1cblx0XHRcdG5vdy5zZXRNaW51dGVzKG5vdy5nZXRNaW51dGVzKCkgLSAoaSAqIDEwKSwgMCwgMCk7XG5cdFx0fVxuXG5cdFx0Y29uc3QgcmVzdWx0ID0gYXdhaXQgcmVkaXNQaXBlbGluZS5leGVjKCk7XG5cblx0XHRpZiAocmVzdWx0ID09IG51bGwpIHJldHVybiB7fTtcblxuXHRcdC8vIGtleSBpcyBoYXNodGFnXG5cdFx0Y29uc3QgY2hhcnRzID0ge30gYXMgUmVjb3JkPHN0cmluZywgbnVtYmVyW10+O1xuXHRcdGZvciAoY29uc3QgaGFzaHRhZyBvZiBoYXNodGFncykge1xuXHRcdFx0Y2hhcnRzW2hhc2h0YWddID0gW107XG5cdFx0fVxuXG5cdFx0Zm9yIChsZXQgaSA9IDA7IGkgPCByYW5nZTsgaSsrKSB7XG5cdFx0XHRmb3IgKGxldCBqID0gMDsgaiA8IGhhc2h0YWdzLmxlbmd0aDsgaisrKSB7XG5cdFx0XHRcdGNoYXJ0c1toYXNodGFnc1tqXV0ucHVzaChyZXN1bHRbKGkgKiBoYXNodGFncy5sZW5ndGgpICsgal1bMV0gYXMgbnVtYmVyKTtcblx0XHRcdH1cblx0XHR9XG5cblx0XHRyZXR1cm4gY2hhcnRzO1xuXHR9XG59XG4iXSwibmFtZXMiOlsiSW5qZWN0IiwiSW5qZWN0YWJsZSIsIlJlZGlzIiwiREkiLCJub3JtYWxpemVGb3JTZWFyY2giLCJJZFNlcnZpY2UiLCJVc2VyRW50aXR5U2VydmljZSIsImJpbmRUaGlzIiwiRmVhdHVyZWRTZXJ2aWNlIiwiVXRpbGl0eVNlcnZpY2UiLCJIYXNodGFnU2VydmljZSIsIm1ldGEiLCJyZWRpc0NsaWVudCIsImhhc2h0YWdzUmVwb3NpdG9yeSIsInVzZXJFbnRpdHlTZXJ2aWNlIiwiZmVhdHVyZWRTZXJ2aWNlIiwiaWRTZXJ2aWNlIiwidXRpbGl0eVNlcnZpY2UiLCJ1cGRhdGVIYXNodGFncyIsInVzZXIiLCJ0YWdzIiwidGFnIiwidXBkYXRlSGFzaHRhZyIsInVwZGF0ZVVzZXJ0YWdzIiwiZmlsdGVyIiwieCIsImluY2x1ZGVzIiwiaXNVc2VyQXR0YWNoZWQiLCJpbmMiLCJ1cGRhdGVIYXNodGFnc1JhbmtpbmciLCJpZCIsImluZGV4IiwiZmluZE9uZUJ5IiwibmFtZSIsInEiLCJjcmVhdGVRdWVyeUJ1aWxkZXIiLCJ1cGRhdGUiLCJ3aGVyZSIsInNldCIsImF0dGFjaGVkVXNlcklkcyIsInNvbWUiLCJhdHRhY2hlZFVzZXJzQ291bnQiLCJpc0xvY2FsVXNlciIsImF0dGFjaGVkTG9jYWxVc2VySWRzIiwiYXR0YWNoZWRMb2NhbFVzZXJzQ291bnQiLCJpc1JlbW90ZVVzZXIiLCJhdHRhY2hlZFJlbW90ZVVzZXJJZHMiLCJhdHRhY2hlZFJlbW90ZVVzZXJzQ291bnQiLCJtZW50aW9uZWRVc2VySWRzIiwibWVudGlvbmVkVXNlcnNDb3VudCIsIm1lbnRpb25lZExvY2FsVXNlcklkcyIsIm1lbnRpb25lZExvY2FsVXNlcnNDb3VudCIsIm1lbnRpb25lZFJlbW90ZVVzZXJJZHMiLCJtZW50aW9uZWRSZW1vdGVVc2Vyc0NvdW50IiwiT2JqZWN0Iiwia2V5cyIsImxlbmd0aCIsImV4ZWN1dGUiLCJpbnNlcnQiLCJnZW4iLCJoYXNodGFnIiwidXNlcklkIiwiaGlkZGVuVGFncyIsIm1hcCIsInQiLCJpc0tleVdvcmRJbmNsdWRlZCIsInNlbnNpdGl2ZVdvcmRzIiwibm93IiwiRGF0ZSIsInNldE1pbnV0ZXMiLCJNYXRoIiwiZmxvb3IiLCJnZXRNaW51dGVzIiwid2luZG93IiwiZ2V0VVRDRnVsbFllYXIiLCJnZXRVVENNb250aCIsInRvU3RyaW5nIiwicGFkU3RhcnQiLCJnZXRVVENEYXRlIiwiZ2V0VVRDSG91cnMiLCJnZXRVVENNaW51dGVzIiwiZXhpc3QiLCJzaXNtZW1iZXIiLCJyZWRpc1BpcGVsaW5lIiwicGlwZWxpbmUiLCJwZmFkZCIsImV4cGlyZSIsInNhZGQiLCJleGVjIiwiZ2V0Q2hhcnQiLCJyYW5nZSIsImkiLCJwZmNvdW50IiwicmVzdWx0IiwiZ2V0Q2hhcnRzIiwiaGFzaHRhZ3MiLCJjaGFydHMiLCJqIiwicHVzaCIsInJlZGlzIl0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLE1BQU0sRUFBRUMsVUFBVSxRQUFRLGlCQUFpQjtBQUNwRCxZQUFZQyxXQUFXLFVBQVU7QUFDakMsU0FBU0MsRUFBRSxRQUFRLG1CQUFrQjtBQUVyQyxTQUFTQyxrQkFBa0IsUUFBUSxrQ0FBaUM7QUFDcEUsU0FBU0MsU0FBUyxRQUFRLGlCQUFzQjtBQUdoRCxTQUFTQyxpQkFBaUIsUUFBUSxrQ0FBdUM7QUFDekUsU0FBU0MsUUFBUSxRQUFRLG1CQUFrQjtBQUMzQyxTQUFTQyxlQUFlLFFBQVEsdUJBQTRCO0FBQzVELFNBQVNDLGNBQWMsUUFBUSxzQkFBMkI7QUFHMUQsT0FBTyxNQUFNQzs7Ozs7Ozs7SUFDWixZQUNDLEFBQ1FDLElBQVksRUFFcEIsQUFDUUMsV0FBd0IsRUFFaEMsQUFDUUMsa0JBQXNDLEVBRTlDLEFBQVFDLGlCQUFvQyxFQUM1QyxBQUFRQyxlQUFnQyxFQUN4QyxBQUFRQyxTQUFvQixFQUM1QixBQUFRQyxjQUE4QixDQUNyQzthQVpPTixPQUFBQTthQUdBQyxjQUFBQTthQUdBQyxxQkFBQUE7YUFFQUMsb0JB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