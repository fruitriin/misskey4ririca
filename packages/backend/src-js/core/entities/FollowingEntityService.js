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
export class FollowingEntityService {
    followingsRepository;
    userEntityService;
    idService;
    constructor(followingsRepository, userEntityService, idService){
        this.followingsRepository = followingsRepository;
        this.userEntityService = userEntityService;
        this.idService = idService;
    }
    isLocalFollower(following) {
        return following.followerHost == null;
    }
    isRemoteFollower(following) {
        return following.followerHost != null;
    }
    isLocalFollowee(following) {
        return following.followeeHost == null;
    }
    isRemoteFollowee(following) {
        return following.followeeHost != null;
    }
    async pack(src, me, opts, hint) {
        const following = typeof src === 'object' ? src : await this.followingsRepository.findOneByOrFail({
            id: src
        });
        if (opts == null) opts = {};
        return await awaitAll({
            id: following.id,
            createdAt: this.idService.parse(following.id).date.toISOString(),
            followeeId: following.followeeId,
            followerId: following.followerId,
            followee: opts.populateFollowee ? hint?.packedFollowee ?? this.userEntityService.pack(following.followee ?? following.followeeId, me, {
                schema: 'UserDetailedNotMe'
            }) : undefined,
            follower: opts.populateFollower ? hint?.packedFollower ?? this.userEntityService.pack(following.follower ?? following.followerId, me, {
                schema: 'UserDetailedNotMe'
            }) : undefined
        });
    }
    async packMany(followings, me, opts) {
        const _followees = opts?.populateFollowee ? followings.map(({ followee, followeeId })=>followee ?? followeeId) : [];
        const _followers = opts?.populateFollower ? followings.map(({ follower, followerId })=>follower ?? followerId) : [];
        const _userMap = await this.userEntityService.packMany([
            ..._followees,
            ..._followers
        ], me, {
            schema: 'UserDetailedNotMe'
        }).then((users)=>new Map(users.map((u)=>[
                    u.id,
                    u
                ])));
        return Promise.all(followings.map((following)=>{
            const packedFollowee = opts?.populateFollowee ? _userMap.get(following.followeeId) : undefined;
            const packedFollower = opts?.populateFollower ? _userMap.get(following.followerId) : undefined;
            return this.pack(following, me, opts, {
                packedFollowee,
                packedFollower
            });
        }));
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiFollowing === "undefined" ? Object : MiFollowing
    ]),
    _ts_metadata("design:returntype", Boolean)
], FollowingEntityService.prototype, "isLocalFollower", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiFollowing === "undefined" ? Object : MiFollowing
    ]),
    _ts_metadata("design:returntype", Boolean)
], FollowingEntityService.prototype, "isRemoteFollower", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiFollowing === "undefined" ? Object : MiFollowing
    ]),
    _ts_metadata("design:returntype", Boolean)
], FollowingEntityService.prototype, "isLocalFollowee", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiFollowing === "undefined" ? Object : MiFollowing
    ]),
    _ts_metadata("design:returntype", Boolean)
], FollowingEntityService.prototype, "isRemoteFollowee", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        Object,
        Object,
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], FollowingEntityService.prototype, "pack", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Array,
        Object,
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], FollowingEntityService.prototype, "packMany", null);
FollowingEntityService = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.followingsRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof FollowingsRepository === "undefined" ? Object : FollowingsRepository,
        typeof UserEntityService === "undefined" ? Object : UserEntityService,
        typeof IdService === "undefined" ? Object : IdService
    ])
], FollowingEntityService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uL3NyYy9jb3JlL2VudGl0aWVzL0ZvbGxvd2luZ0VudGl0eVNlcnZpY2UudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEluamVjdCwgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB7IERJIH0gZnJvbSAnQC9kaS1zeW1ib2xzLmpzJztcbmltcG9ydCB0eXBlIHsgRm9sbG93aW5nc1JlcG9zaXRvcnkgfSBmcm9tICdAL21vZGVscy9fLmpzJztcbmltcG9ydCB7IGF3YWl0QWxsIH0gZnJvbSAnQC9taXNjL3ByZWx1ZGUvYXdhaXQtYWxsLmpzJztcbmltcG9ydCB0eXBlIHsgUGFja2VkIH0gZnJvbSAnQC9taXNjL2pzb24tc2NoZW1hLmpzJztcbmltcG9ydCB0eXBlIHsgfSBmcm9tICdAL21vZGVscy9CbG9ja2luZy5qcyc7XG5pbXBvcnQgdHlwZSB7IE1pVXNlciB9IGZyb20gJ0AvbW9kZWxzL1VzZXIuanMnO1xuaW1wb3J0IHR5cGUgeyBNaUZvbGxvd2luZyB9IGZyb20gJ0AvbW9kZWxzL0ZvbGxvd2luZy5qcyc7XG5pbXBvcnQgeyBiaW5kVGhpcyB9IGZyb20gJ0AvZGVjb3JhdG9ycy5qcyc7XG5pbXBvcnQgeyBJZFNlcnZpY2UgfSBmcm9tICdAL2NvcmUvSWRTZXJ2aWNlLmpzJztcbmltcG9ydCB7IFVzZXJFbnRpdHlTZXJ2aWNlIH0gZnJvbSAnLi9Vc2VyRW50aXR5U2VydmljZS5qcyc7XG5cbnR5cGUgTG9jYWxGb2xsb3dlckZvbGxvd2luZyA9IE1pRm9sbG93aW5nICYge1xuXHRmb2xsb3dlckhvc3Q6IG51bGw7XG5cdGZvbGxvd2VySW5ib3g6IG51bGw7XG5cdGZvbGxvd2VyU2hhcmVkSW5ib3g6IG51bGw7XG59O1xuXG50eXBlIFJlbW90ZUZvbGxvd2VyRm9sbG93aW5nID0gTWlGb2xsb3dpbmcgJiB7XG5cdGZvbGxvd2VySG9zdDogc3RyaW5nO1xuXHRmb2xsb3dlckluYm94OiBzdHJpbmc7XG5cdGZvbGxvd2VyU2hhcmVkSW5ib3g6IHN0cmluZztcbn07XG5cbnR5cGUgTG9jYWxGb2xsb3dlZUZvbGxvd2luZyA9IE1pRm9sbG93aW5nICYge1xuXHRmb2xsb3dlZUhvc3Q6IG51bGw7XG5cdGZvbGxvd2VlSW5ib3g6IG51bGw7XG5cdGZvbGxvd2VlU2hhcmVkSW5ib3g6IG51bGw7XG59O1xuXG50eXBlIFJlbW90ZUZvbGxvd2VlRm9sbG93aW5nID0gTWlGb2xsb3dpbmcgJiB7XG5cdGZvbGxvd2VlSG9zdDogc3RyaW5nO1xuXHRmb2xsb3dlZUluYm94OiBzdHJpbmc7XG5cdGZvbGxvd2VlU2hhcmVkSW5ib3g6IHN0cmluZztcbn07XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBjbGFzcyBGb2xsb3dpbmdFbnRpdHlTZXJ2aWNlIHtcblx0Y29uc3RydWN0b3IoXG5cdFx0QEluamVjdChESS5mb2xsb3dpbmdzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIGZvbGxvd2luZ3NSZXBvc2l0b3J5OiBGb2xsb3dpbmdzUmVwb3NpdG9yeSxcblxuXHRcdHByaXZhdGUgdXNlckVudGl0eVNlcnZpY2U6IFVzZXJFbnRpdHlTZXJ2aWNlLFxuXHRcdHByaXZhdGUgaWRTZXJ2aWNlOiBJZFNlcnZpY2UsXG5cdCkge1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBpc0xvY2FsRm9sbG93ZXIoZm9sbG93aW5nOiBNaUZvbGxvd2luZyk6IGZvbGxvd2luZyBpcyBMb2NhbEZvbGxvd2VyRm9sbG93aW5nIHtcblx0XHRyZXR1cm4gZm9sbG93aW5nLmZvbGxvd2VySG9zdCA9PSBudWxsO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBpc1JlbW90ZUZvbGxvd2VyKGZvbGxvd2luZzogTWlGb2xsb3dpbmcpOiBmb2xsb3dpbmcgaXMgUmVtb3RlRm9sbG93ZXJGb2xsb3dpbmcge1xuXHRcdHJldHVybiBmb2xsb3dpbmcuZm9sbG93ZXJIb3N0ICE9IG51bGw7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGlzTG9jYWxGb2xsb3dlZShmb2xsb3dpbmc6IE1pRm9sbG93aW5nKTogZm9sbG93aW5nIGlzIExvY2FsRm9sbG93ZWVGb2xsb3dpbmcge1xuXHRcdHJldHVybiBmb2xsb3dpbmcuZm9sbG93ZWVIb3N0ID09IG51bGw7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGlzUmVtb3RlRm9sbG93ZWUoZm9sbG93aW5nOiBNaUZvbGxvd2luZyk6IGZvbGxvd2luZyBpcyBSZW1vdGVGb2xsb3dlZUZvbGxvd2luZyB7XG5cdFx0cmV0dXJuIGZvbGxvd2luZy5mb2xsb3dlZUhvc3QgIT0gbnVsbDtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgcGFjayhcblx0XHRzcmM6IE1pRm9sbG93aW5nWydpZCddIHwgTWlGb2xsb3dpbmcsXG5cdFx0bWU/OiB7IGlkOiBNaVVzZXJbJ2lkJ10gfSB8IG51bGwgfCB1bmRlZmluZWQsXG5cdFx0b3B0cz86IHtcblx0XHRcdHBvcHVsYXRlRm9sbG93ZWU/OiBib29sZWFuO1xuXHRcdFx0cG9wdWxhdGVGb2xsb3dlcj86IGJvb2xlYW47XG5cdFx0fSxcblx0XHRoaW50Pzoge1xuXHRcdFx0cGFja2VkRm9sbG93ZWU/OiBQYWNrZWQ8J1VzZXJEZXRhaWxlZE5vdE1lJz4sXG5cdFx0XHRwYWNrZWRGb2xsb3dlcj86IFBhY2tlZDwnVXNlckRldGFpbGVkTm90TWUnPixcblx0XHR9LFxuXHQpOiBQcm9taXNlPFBhY2tlZDwnRm9sbG93aW5nJz4+IHtcblx0XHRjb25zdCBmb2xsb3dpbmcgPSB0eXBlb2Ygc3JjID09PSAnb2JqZWN0JyA/IHNyYyA6IGF3YWl0IHRoaXMuZm9sbG93aW5nc1JlcG9zaXRvcnkuZmluZE9uZUJ5T3JGYWlsKHsgaWQ6IHNyYyB9KTtcblxuXHRcdGlmIChvcHRzID09IG51bGwpIG9wdHMgPSB7fTtcblxuXHRcdHJldHVybiBhd2FpdCBhd2FpdEFsbCh7XG5cdFx0XHRpZDogZm9sbG93aW5nLmlkLFxuXHRcdFx0Y3JlYXRlZEF0OiB0aGlzLmlkU2VydmljZS5wYXJzZShmb2xsb3dpbmcuaWQpLmRhdGUudG9JU09TdHJpbmcoKSxcblx0XHRcdGZvbGxvd2VlSWQ6IGZvbGxvd2luZy5mb2xsb3dlZUlkLFxuXHRcdFx0Zm9sbG93ZXJJZDogZm9sbG93aW5nLmZvbGxvd2VySWQsXG5cdFx0XHRmb2xsb3dlZTogb3B0cy5wb3B1bGF0ZUZvbGxvd2VlID8gaGludD8ucGFja2VkRm9sbG93ZWUgPz8gdGhpcy51c2VyRW50aXR5U2VydmljZS5wYWNrKGZvbGxvd2luZy5mb2xsb3dlZSA/PyBmb2xsb3dpbmcuZm9sbG93ZWVJZCwgbWUsIHtcblx0XHRcdFx0c2NoZW1hOiAnVXNlckRldGFpbGVkTm90TWUnLFxuXHRcdFx0fSkgOiB1bmRlZmluZWQsXG5cdFx0XHRmb2xsb3dlcjogb3B0cy5wb3B1bGF0ZUZvbGxvd2VyID8gaGludD8ucGFja2VkRm9sbG93ZXIgPz8gdGhpcy51c2VyRW50aXR5U2VydmljZS5wYWNrKGZvbGxvd2luZy5mb2xsb3dlciA/PyBmb2xsb3dpbmcuZm9sbG93ZXJJZCwgbWUsIHtcblx0XHRcdFx0c2NoZW1hOiAnVXNlckRldGFpbGVkTm90TWUnLFxuXHRcdFx0fSkgOiB1bmRlZmluZWQsXG5cdFx0fSk7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIHBhY2tNYW55KFxuXHRcdGZvbGxvd2luZ3M6IE1pRm9sbG93aW5nW10sXG5cdFx0bWU/OiB7IGlkOiBNaVVzZXJbJ2lkJ10gfSB8IG51bGwgfCB1bmRlZmluZWQsXG5cdFx0b3B0cz86IHtcblx0XHRcdHBvcHVsYXRlRm9sbG93ZWU/OiBib29sZWFuO1xuXHRcdFx0cG9wdWxhdGVGb2xsb3dlcj86IGJvb2xlYW47XG5cdFx0fSxcblx0KSB7XG5cdFx0Y29uc3QgX2ZvbGxvd2VlcyA9IG9wdHM/LnBvcHVsYXRlRm9sbG93ZWUgPyBmb2xsb3dpbmdzLm1hcCgoeyBmb2xsb3dlZSwgZm9sbG93ZWVJZCB9KSA9PiBmb2xsb3dlZSA/PyBmb2xsb3dlZUlkKSA6IFtdO1xuXHRcdGNvbnN0IF9mb2xsb3dlcnMgPSBvcHRzPy5wb3B1bGF0ZUZvbGxvd2VyID8gZm9sbG93aW5ncy5tYXAoKHsgZm9sbG93ZXIsIGZvbGxvd2VySWQgfSkgPT4gZm9sbG93ZXIgPz8gZm9sbG93ZXJJZCkgOiBbXTtcblx0XHRjb25zdCBfdXNlck1hcCA9IGF3YWl0IHRoaXMudXNlckVudGl0eVNlcnZpY2UucGFja01hbnkoWy4uLl9mb2xsb3dlZXMsIC4uLl9mb2xsb3dlcnNdLCBtZSwgeyBzY2hlbWE6ICdVc2VyRGV0YWlsZWROb3RNZScgfSlcblx0XHRcdC50aGVuKHVzZXJzID0+IG5ldyBNYXAodXNlcnMubWFwKHUgPT4gW3UuaWQsIHVdKSkpO1xuXHRcdHJldHVybiBQcm9taXNlLmFsbChcblx0XHRcdGZvbGxvd2luZ3MubWFwKGZvbGxvd2luZyA9PiB7XG5cdFx0XHRcdGNvbnN0IHBhY2tlZEZvbGxvd2VlID0gb3B0cz8ucG9wdWxhdGVGb2xsb3dlZSA/IF91c2VyTWFwLmdldChmb2xsb3dpbmcuZm9sbG93ZWVJZCkgOiB1bmRlZmluZWQ7XG5cdFx0XHRcdGNvbnN0IHBhY2tlZEZvbGxvd2VyID0gb3B0cz8ucG9wdWxhdGVGb2xsb3dlciA/IF91c2VyTWFwLmdldChmb2xsb3dpbmcuZm9sbG93ZXJJZCkgOiB1bmRlZmluZWQ7XG5cdFx0XHRcdHJldHVybiB0aGlzLnBhY2soZm9sbG93aW5nLCBtZSwgb3B0cywgeyBwYWNrZWRGb2xsb3dlZSwgcGFja2VkRm9sbG93ZXIgfSk7XG5cdFx0XHR9KSxcblx0XHQpO1xuXHR9XG59XG5cbiJdLCJuYW1lcyI6WyJJbmplY3QiLCJJbmplY3RhYmxlIiwiREkiLCJhd2FpdEFsbCIsImJpbmRUaGlzIiwiSWRTZXJ2aWNlIiwiVXNlckVudGl0eVNlcnZpY2UiLCJGb2xsb3dpbmdFbnRpdHlTZXJ2aWNlIiwiZm9sbG93aW5nc1JlcG9zaXRvcnkiLCJ1c2VyRW50aXR5U2VydmljZSIsImlkU2VydmljZSIsImlzTG9jYWxGb2xsb3dlciIsImZvbGxvd2luZyIsImZvbGxvd2VySG9zdCIsImlzUmVtb3RlRm9sbG93ZXIiLCJpc0xvY2FsRm9sbG93ZWUiLCJmb2xsb3dlZUhvc3QiLCJpc1JlbW90ZUZvbGxvd2VlIiwicGFjayIsInNyYyIsIm1lIiwib3B0cyIsImhpbnQiLCJmaW5kT25lQnlPckZhaWwiLCJpZCIsImNyZWF0ZWRBdCIsInBhcnNlIiwiZGF0ZSIsInRvSVNPU3RyaW5nIiwiZm9sbG93ZWVJZCIsImZvbGxvd2VySWQiLCJmb2xsb3dlZSIsInBvcHVsYXRlRm9sbG93ZWUiLCJwYWNrZWRGb2xsb3dlZSIsInNjaGVtYSIsInVuZGVmaW5lZCIsImZvbGxvd2VyIiwicG9wdWxhdGVGb2xsb3dlciIsInBhY2tlZEZvbGxvd2VyIiwicGFja01hbnkiLCJmb2xsb3dpbmdzIiwiX2ZvbGxvd2VlcyIsIm1hcCIsIl9mb2xsb3dlcnMiLCJfdXNlck1hcCIsInRoZW4iLCJ1c2VycyIsIk1hcCIsInUiLCJQcm9taXNlIiwiYWxsIiwiZ2V0Il0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLE1BQU0sRUFBRUMsVUFBVSxRQUFRLGlCQUFpQjtBQUNwRCxTQUFTQyxFQUFFLFFBQVEsc0JBQWtCO0FBRXJDLFNBQVNDLFFBQVEsUUFBUSxrQ0FBOEI7QUFLdkQsU0FBU0MsUUFBUSxRQUFRLHNCQUFrQjtBQUMzQyxTQUFTQyxTQUFTLFFBQVEsa0JBQXNCO0FBQ2hELFNBQVNDLGlCQUFpQixRQUFRLHlCQUF5QjtBQTJCM0QsT0FBTyxNQUFNQzs7OztJQUNaLFlBQ0MsQUFDUUMsb0JBQTBDLEVBRWxELEFBQVFDLGlCQUFvQyxFQUM1QyxBQUFRQyxTQUFvQixDQUMzQjthQUpPRix1QkFBQUE7YUFFQUMsb0JBQUFBO2FBQ0FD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