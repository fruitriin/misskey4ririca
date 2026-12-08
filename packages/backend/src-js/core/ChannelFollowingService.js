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
import Redis from "ioredis";
import { DI } from "../di-symbols.js";
import { MiChannel } from "../models/_.js";
import { IdService } from "./IdService.js";
import { GlobalEventService } from "./GlobalEventService.js";
import { bindThis } from "../decorators.js";
import { RedisKVCache } from "../misc/cache.js";
export class ChannelFollowingService {
    redisClient;
    redisForSub;
    channelsRepository;
    channelFollowingsRepository;
    idService;
    globalEventService;
    userFollowingChannelsCache;
    constructor(redisClient, redisForSub, channelsRepository, channelFollowingsRepository, idService, globalEventService){
        this.redisClient = redisClient;
        this.redisForSub = redisForSub;
        this.channelsRepository = channelsRepository;
        this.channelFollowingsRepository = channelFollowingsRepository;
        this.idService = idService;
        this.globalEventService = globalEventService;
        this.userFollowingChannelsCache = new RedisKVCache(this.redisClient, 'userFollowingChannels', {
            lifetime: 1000 * 60 * 30,
            memoryCacheLifetime: 1000 * 60,
            fetcher: (key)=>this.channelFollowingsRepository.find({
                    where: {
                        followerId: key
                    },
                    select: [
                        'followeeId'
                    ]
                }).then((xs)=>new Set(xs.map((x)=>x.followeeId))),
            toRedisConverter: (value)=>JSON.stringify(Array.from(value)),
            fromRedisConverter: (value)=>new Set(JSON.parse(value))
        });
        this.redisForSub.on('message', this.onMessage);
    }
    onModuleInit() {}
    /**
	 * フォローしているチャンネルの一覧を取得する.
	 * @param params
	 * @param [opts]
	 * @param	{(boolean|undefined)} [opts.idOnly=false] チャンネルIDのみを取得するかどうか. ID以外のフィールドに値がセットされなくなり、他テーブルとのJOINも一切されなくなるので注意.
	 * @param {(boolean|undefined)} [opts.joinUser=undefined] チャンネルオーナーのユーザ情報をJOINするかどうか(falseまたは省略時はJOINしない).
	 * @param {(boolean|undefined)} [opts.joinBannerFile=undefined] バナー画像のドライブファイルをJOINするかどうか(falseまたは省略時はJOINしない).
	 */ async list(params, opts) {
        if (opts?.idOnly) {
            const q = this.channelFollowingsRepository.createQueryBuilder('channel_following').select('channel_following.followeeId').where('channel_following.followerId = :userId', {
                userId: params.requestUserId
            });
            return q.getRawMany().then((xs)=>xs.map((x)=>({
                        id: x.channel_following_followeeId
                    })));
        } else {
            const q = this.channelsRepository.createQueryBuilder('channel').innerJoin('channel_following', 'channel_following', 'channel_following.followeeId = channel.id').where('channel_following.followerId = :userId', {
                userId: params.requestUserId
            });
            if (opts?.joinUser) {
                q.innerJoinAndSelect('channel.user', 'user');
            }
            if (opts?.joinBannerFile) {
                q.leftJoinAndSelect('channel.banner', 'drive_file');
            }
            return q.getMany();
        }
    }
    async follow(requestUser, targetChannel) {
        await this.channelFollowingsRepository.insert({
            id: this.idService.gen(),
            followerId: requestUser.id,
            followeeId: targetChannel.id
        });
        this.globalEventService.publishInternalEvent('followChannel', {
            userId: requestUser.id,
            channelId: targetChannel.id
        });
    }
    async unfollow(requestUser, targetChannel) {
        await this.channelFollowingsRepository.delete({
            followerId: requestUser.id,
            followeeId: targetChannel.id
        });
        this.globalEventService.publishInternalEvent('unfollowChannel', {
            userId: requestUser.id,
            channelId: targetChannel.id
        });
    }
    async onMessage(_, data) {
        const obj = JSON.parse(data);
        if (obj.channel === 'internal') {
            const { type, body } = obj.message;
            switch(type){
                case 'followChannel':
                    {
                        this.userFollowingChannelsCache.refresh(body.userId);
                        break;
                    }
                case 'unfollowChannel':
                    {
                        this.userFollowingChannelsCache.delete(body.userId);
                        break;
                    }
            }
        }
    }
    dispose() {
        this.userFollowingChannelsCache.dispose();
    }
    onApplicationShutdown(signal) {
        this.dispose();
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], ChannelFollowingService.prototype, "list", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiLocalUser === "undefined" ? Object : MiLocalUser,
        typeof MiChannel === "undefined" ? Object : MiChannel
    ]),
    _ts_metadata("design:returntype", Promise)
], ChannelFollowingService.prototype, "follow", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiLocalUser === "undefined" ? Object : MiLocalUser,
        typeof MiChannel === "undefined" ? Object : MiChannel
    ]),
    _ts_metadata("design:returntype", Promise)
], ChannelFollowingService.prototype, "unfollow", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        String,
        String
    ]),
    _ts_metadata("design:returntype", Promise)
], ChannelFollowingService.prototype, "onMessage", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", []),
    _ts_metadata("design:returntype", void 0)
], ChannelFollowingService.prototype, "dispose", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object
    ]),
    _ts_metadata("design:returntype", void 0)
], ChannelFollowingService.prototype, "onApplicationShutdown", null);
ChannelFollowingService = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.redis)),
    _ts_param(1, Inject(DI.redisForSub)),
    _ts_param(2, Inject(DI.channelsRepository)),
    _ts_param(3, Inject(DI.channelFollowingsRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof Redis === "undefined" || typeof Redis.Redis === "undefined" ? Object : Redis.Redis,
        typeof Redis === "undefined" || typeof Redis.Redis === "undefined" ? Object : Redis.Redis,
        typeof ChannelsRepository === "undefined" ? Object : ChannelsRepository,
        typeof ChannelFollowingsRepository === "undefined" ? Object : ChannelFollowingsRepository,
        typeof IdService === "undefined" ? Object : IdService,
        typeof GlobalEventService === "undefined" ? Object : GlobalEventService
    ])
], ChannelFollowingService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9jb3JlL0NoYW5uZWxGb2xsb3dpbmdTZXJ2aWNlLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBJbmplY3QsIEluamVjdGFibGUsIE9uTW9kdWxlSW5pdCB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCBSZWRpcyBmcm9tICdpb3JlZGlzJztcbmltcG9ydCB7IERJIH0gZnJvbSAnQC9kaS1zeW1ib2xzLmpzJztcbmltcG9ydCB0eXBlIHsgQ2hhbm5lbEZvbGxvd2luZ3NSZXBvc2l0b3J5LCBDaGFubmVsc1JlcG9zaXRvcnksIE1pVXNlciB9IGZyb20gJ0AvbW9kZWxzL18uanMnO1xuaW1wb3J0IHsgTWlDaGFubmVsIH0gZnJvbSAnQC9tb2RlbHMvXy5qcyc7XG5pbXBvcnQgeyBJZFNlcnZpY2UgfSBmcm9tICdAL2NvcmUvSWRTZXJ2aWNlLmpzJztcbmltcG9ydCB7IEdsb2JhbEV2ZW50cywgR2xvYmFsRXZlbnRTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL0dsb2JhbEV2ZW50U2VydmljZS5qcyc7XG5pbXBvcnQgeyBiaW5kVGhpcyB9IGZyb20gJ0AvZGVjb3JhdG9ycy5qcyc7XG5pbXBvcnQgdHlwZSB7IE1pTG9jYWxVc2VyIH0gZnJvbSAnQC9tb2RlbHMvVXNlci5qcyc7XG5pbXBvcnQgeyBSZWRpc0tWQ2FjaGUgfSBmcm9tICdAL21pc2MvY2FjaGUuanMnO1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgY2xhc3MgQ2hhbm5lbEZvbGxvd2luZ1NlcnZpY2UgaW1wbGVtZW50cyBPbk1vZHVsZUluaXQge1xuXHRwdWJsaWMgdXNlckZvbGxvd2luZ0NoYW5uZWxzQ2FjaGU6IFJlZGlzS1ZDYWNoZTxTZXQ8c3RyaW5nPj47XG5cblx0Y29uc3RydWN0b3IoXG5cdFx0QEluamVjdChESS5yZWRpcylcblx0XHRwcml2YXRlIHJlZGlzQ2xpZW50OiBSZWRpcy5SZWRpcyxcblx0XHRASW5qZWN0KERJLnJlZGlzRm9yU3ViKVxuXHRcdHByaXZhdGUgcmVkaXNGb3JTdWI6IFJlZGlzLlJlZGlzLFxuXHRcdEBJbmplY3QoREkuY2hhbm5lbHNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgY2hhbm5lbHNSZXBvc2l0b3J5OiBDaGFubmVsc1JlcG9zaXRvcnksXG5cdFx0QEluamVjdChESS5jaGFubmVsRm9sbG93aW5nc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSBjaGFubmVsRm9sbG93aW5nc1JlcG9zaXRvcnk6IENoYW5uZWxGb2xsb3dpbmdzUmVwb3NpdG9yeSxcblx0XHRwcml2YXRlIGlkU2VydmljZTogSWRTZXJ2aWNlLFxuXHRcdHByaXZhdGUgZ2xvYmFsRXZlbnRTZXJ2aWNlOiBHbG9iYWxFdmVudFNlcnZpY2UsXG5cdCkge1xuXHRcdHRoaXMudXNlckZvbGxvd2luZ0NoYW5uZWxzQ2FjaGUgPSBuZXcgUmVkaXNLVkNhY2hlPFNldDxzdHJpbmc+Pih0aGlzLnJlZGlzQ2xpZW50LCAndXNlckZvbGxvd2luZ0NoYW5uZWxzJywge1xuXHRcdFx0bGlmZXRpbWU6IDEwMDAgKiA2MCAqIDMwLCAvLyAzMG1cblx0XHRcdG1lbW9yeUNhY2hlTGlmZXRpbWU6IDEwMDAgKiA2MCwgLy8gMW1cblx0XHRcdGZldGNoZXI6IChrZXkpID0+IHRoaXMuY2hhbm5lbEZvbGxvd2luZ3NSZXBvc2l0b3J5LmZpbmQoe1xuXHRcdFx0XHR3aGVyZTogeyBmb2xsb3dlcklkOiBrZXkgfSxcblx0XHRcdFx0c2VsZWN0OiBbJ2ZvbGxvd2VlSWQnXSxcblx0XHRcdH0pLnRoZW4oeHMgPT4gbmV3IFNldCh4cy5tYXAoeCA9PiB4LmZvbGxvd2VlSWQpKSksXG5cdFx0XHR0b1JlZGlzQ29udmVydGVyOiAodmFsdWUpID0+IEpTT04uc3RyaW5naWZ5KEFycmF5LmZyb20odmFsdWUpKSxcblx0XHRcdGZyb21SZWRpc0NvbnZlcnRlcjogKHZhbHVlKSA9PiBuZXcgU2V0KEpTT04ucGFyc2UodmFsdWUpKSxcblx0XHR9KTtcblxuXHRcdHRoaXMucmVkaXNGb3JTdWIub24oJ21lc3NhZ2UnLCB0aGlzLm9uTWVzc2FnZSk7XG5cdH1cblxuXHRvbk1vZHVsZUluaXQoKSB7XG5cdH1cblxuXHQvKipcblx0ICog44OV44Kp44Ot44O844GX44Gm44GE44KL44OB44Oj44Oz44ON44Or44Gu5LiA6Kan44KS5Y+W5b6X44GZ44KLLlxuXHQgKiBAcGFyYW0gcGFyYW1zXG5cdCAqIEBwYXJhbSBbb3B0c11cblx0ICogQHBhcmFtXHR7KGJvb2xlYW58dW5kZWZpbmVkKX0gW29wdHMuaWRPbmx5PWZhbHNlXSDjg4Hjg6Pjg7Pjg43jg6tJROOBruOBv+OCkuWPluW+l+OBmeOCi+OBi+OBqeOBhuOBiy4gSUTku6XlpJbjga7jg5XjgqPjg7zjg6vjg4njgavlgKTjgYzjgrvjg4Pjg4jjgZXjgozjgarjgY/jgarjgorjgIHku5bjg4bjg7zjg5bjg6vjgajjga5KT0lO44KC5LiA5YiH44GV44KM44Gq44GP44Gq44KL44Gu44Gn5rOo5oSPLlxuXHQgKiBAcGFyYW0geyhib29sZWFufHVuZGVmaW5lZCl9IFtvcHRzLmpvaW5Vc2VyPXVuZGVmaW5lZF0g44OB44Oj44Oz44ON44Or44Kq44O844OK44O844Gu44Om44O844K25oOF5aCx44KSSk9JTuOBmeOCi+OBi+OBqeOBhuOBiyhmYWxzZeOBvuOBn+OBr+ecgeeVpeaZguOBr0pPSU7jgZfjgarjgYQpLlxuXHQgKiBAcGFyYW0geyhib29sZWFufHVuZGVmaW5lZCl9IFtvcHRzLmpvaW5CYW5uZXJGaWxlPXVuZGVmaW5lZF0g44OQ44OK44O855S75YOP44Gu44OJ44Op44Kk44OW44OV44Kh44Kk44Or44KSSk9JTuOBmeOCi+OBi+OBqeOBhuOBiyhmYWxzZeOBvuOBn+OBr+ecgeeVpeaZguOBr0pPSU7jgZfjgarjgYQpLlxuXHQgKi9cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyBsaXN0KFxuXHRcdHBhcmFtczoge1xuXHRcdFx0cmVxdWVzdFVzZXJJZDogTWlVc2VyWydpZCddLFxuXHRcdH0sXG5cdFx0b3B0cz86IHtcblx0XHRcdGlkT25seT86IGJvb2xlYW47XG5cdFx0XHRqb2luVXNlcj86IGJvb2xlYW47XG5cdFx0XHRqb2luQmFubmVyRmlsZT86IGJvb2xlYW47XG5cdFx0fSxcblx0KTogUHJvbWlzZTxNaUNoYW5uZWxbXT4ge1xuXHRcdGlmIChvcHRzPy5pZE9ubHkpIHtcblx0XHRcdGNvbnN0IHEgPSB0aGlzLmNoYW5uZWxGb2xsb3dpbmdzUmVwb3NpdG9yeS5jcmVhdGVRdWVyeUJ1aWxkZXIoJ2NoYW5uZWxfZm9sbG93aW5nJylcblx0XHRcdFx0LnNlbGVjdCgnY2hhbm5lbF9mb2xsb3dpbmcuZm9sbG93ZWVJZCcpXG5cdFx0XHRcdC53aGVyZSgnY2hhbm5lbF9mb2xsb3dpbmcuZm9sbG93ZXJJZCA9IDp1c2VySWQnLCB7IHVzZXJJZDogcGFyYW1zLnJlcXVlc3RVc2VySWQgfSk7XG5cblx0XHRcdHJldHVybiBxXG5cdFx0XHRcdC5nZXRSYXdNYW55PHsgY2hhbm5lbF9mb2xsb3dpbmdfZm9sbG93ZWVJZDogc3RyaW5nIH0+KClcblx0XHRcdFx0LnRoZW4oeHMgPT4geHMubWFwKHggPT4gKHsgaWQ6IHguY2hhbm5lbF9mb2xsb3dpbmdfZm9sbG93ZWVJZCB9IGFzIE1pQ2hhbm5lbCkpKTtcblx0XHR9IGVsc2Uge1xuXHRcdFx0Y29uc3QgcSA9IHRoaXMuY2hhbm5lbHNSZXBvc2l0b3J5LmNyZWF0ZVF1ZXJ5QnVpbGRlcignY2hhbm5lbCcpXG5cdFx0XHRcdC5pbm5lckpvaW4oJ2NoYW5uZWxfZm9sbG93aW5nJywgJ2NoYW5uZWxfZm9sbG93aW5nJywgJ2NoYW5uZWxfZm9sbG93aW5nLmZvbGxvd2VlSWQgPSBjaGFubmVsLmlkJylcblx0XHRcdFx0LndoZXJlKCdjaGFubmVsX2ZvbGxvd2luZy5mb2xsb3dlcklkID0gOnVzZXJJZCcsIHsgdXNlcklkOiBwYXJhbXMucmVxdWVzdFVzZXJJZCB9KTtcblxuXHRcdFx0aWYgKG9wdHM/LmpvaW5Vc2VyKSB7XG5cdFx0XHRcdHEuaW5uZXJKb2luQW5kU2VsZWN0KCdjaGFubmVsLnVzZXInLCAndXNlcicpO1xuXHRcdFx0fVxuXG5cdFx0XHRpZiAob3B0cz8uam9pbkJhbm5lckZpbGUpIHtcblx0XHRcdFx0cS5sZWZ0Sm9pbkFuZFNlbGVjdCgnY2hhbm5lbC5iYW5uZXInLCAnZHJpdmVfZmlsZScpO1xuXHRcdFx0fVxuXG5cdFx0XHRyZXR1cm4gcS5nZXRNYW55KCk7XG5cdFx0fVxuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyBmb2xsb3coXG5cdFx0cmVxdWVzdFVzZXI6IE1pTG9jYWxVc2VyLFxuXHRcdHRhcmdldENoYW5uZWw6IE1pQ2hhbm5lbCxcblx0KTogUHJvbWlzZTx2b2lkPiB7XG5cdFx0YXdhaXQgdGhpcy5jaGFubmVsRm9sbG93aW5nc1JlcG9zaXRvcnkuaW5zZXJ0KHtcblx0XHRcdGlkOiB0aGlzLmlkU2VydmljZS5nZW4oKSxcblx0XHRcdGZvbGxvd2VySWQ6IHJlcXVlc3RVc2VyLmlkLFxuXHRcdFx0Zm9sbG93ZWVJZDogdGFyZ2V0Q2hhbm5lbC5pZCxcblx0XHR9KTtcblxuXHRcdHRoaXMuZ2xvYmFsRXZlbnRTZXJ2aWNlLnB1Ymxpc2hJbnRlcm5hbEV2ZW50KCdmb2xsb3dDaGFubmVsJywge1xuXHRcdFx0dXNlcklkOiByZXF1ZXN0VXNlci5pZCxcblx0XHRcdGNoYW5uZWxJZDogdGFyZ2V0Q2hhbm5lbC5pZCxcblx0XHR9KTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgdW5mb2xsb3coXG5cdFx0cmVxdWVzdFVzZXI6IE1pTG9jYWxVc2VyLFxuXHRcdHRhcmdldENoYW5uZWw6IE1pQ2hhbm5lbCxcblx0KTogUHJvbWlzZTx2b2lkPiB7XG5cdFx0YXdhaXQgdGhpcy5jaGFubmVsRm9sbG93aW5nc1JlcG9zaXRvcnkuZGVsZXRlKHtcblx0XHRcdGZvbGxvd2VySWQ6IHJlcXVlc3RVc2VyLmlkLFxuXHRcdFx0Zm9sbG93ZWVJZDogdGFyZ2V0Q2hhbm5lbC5pZCxcblx0XHR9KTtcblxuXHRcdHRoaXMuZ2xvYmFsRXZlbnRTZXJ2aWNlLnB1Ymxpc2hJbnRlcm5hbEV2ZW50KCd1bmZvbGxvd0NoYW5uZWwnLCB7XG5cdFx0XHR1c2VySWQ6IHJlcXVlc3RVc2VyLmlkLFxuXHRcdFx0Y2hhbm5lbElkOiB0YXJnZXRDaGFubmVsLmlkLFxuXHRcdH0pO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHByaXZhdGUgYXN5bmMgb25NZXNzYWdlKF86IHN0cmluZywgZGF0YTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPiB7XG5cdFx0Y29uc3Qgb2JqID0gSlNPTi5wYXJzZShkYXRhKTtcblxuXHRcdGlmIChvYmouY2hhbm5lbCA9PT0gJ2ludGVybmFsJykge1xuXHRcdFx0Y29uc3QgeyB0eXBlLCBib2R5IH0gPSBvYmoubWVzc2FnZSBhcyBHbG9iYWxFdmVudHNbJ2ludGVybmFsJ11bJ3BheWxvYWQnXTtcblx0XHRcdHN3aXRjaCAodHlwZSkge1xuXHRcdFx0XHRjYXNlICdmb2xsb3dDaGFubmVsJzoge1xuXHRcdFx0XHRcdHRoaXMudXNlckZvbGxvd2luZ0NoYW5uZWxzQ2FjaGUucmVmcmVzaChib2R5LnVzZXJJZCk7XG5cdFx0XHRcdFx0YnJlYWs7XG5cdFx0XHRcdH1cblx0XHRcdFx0Y2FzZSAndW5mb2xsb3dDaGFubmVsJzoge1xuXHRcdFx0XHRcdHRoaXMudXNlckZvbGxvd2luZ0NoYW5uZWxzQ2FjaGUuZGVsZXRlKGJvZHkudXNlcklkKTtcblx0XHRcdFx0XHRicmVhaztcblx0XHRcdFx0fVxuXHRcdFx0fVxuXHRcdH1cblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgZGlzcG9zZSgpOiB2b2lkIHtcblx0XHR0aGlzLnVzZXJGb2xsb3dpbmdDaGFubmVsc0NhY2hlLmRpc3Bvc2UoKTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgb25BcHBsaWNhdGlvblNodXRkb3duKHNpZ25hbD86IHN0cmluZyB8IHVuZGVmaW5lZCk6IHZvaWQge1xuXHRcdHRoaXMuZGlzcG9zZSgpO1xuXHR9XG59XG4iXSwibmFtZXMiOlsiSW5qZWN0IiwiSW5qZWN0YWJsZSIsIlJlZGlzIiwiREkiLCJNaUNoYW5uZWwiLCJJZFNlcnZpY2UiLCJHbG9iYWxFdmVudFNlcnZpY2UiLCJiaW5kVGhpcyIsIlJlZGlzS1ZDYWNoZSIsIkNoYW5uZWxGb2xsb3dpbmdTZXJ2aWNlIiwidXNlckZvbGxvd2luZ0NoYW5uZWxzQ2FjaGUiLCJyZWRpc0NsaWVudCIsInJlZGlzRm9yU3ViIiwiY2hhbm5lbHNSZXBvc2l0b3J5IiwiY2hhbm5lbEZvbGxvd2luZ3NSZXBvc2l0b3J5IiwiaWRTZXJ2aWNlIiwiZ2xvYmFsRXZlbnRTZXJ2aWNlIiwibGlmZXRpbWUiLCJtZW1vcnlDYWNoZUxpZmV0aW1lIiwiZmV0Y2hlciIsImtleSIsImZpbmQiLCJ3aGVyZSIsImZvbGxvd2VySWQiLCJzZWxlY3QiLCJ0aGVuIiwieHMiLCJTZXQiLCJtYXAiLCJ4IiwiZm9sbG93ZWVJZCIsInRvUmVkaXNDb252ZXJ0ZXIiLCJ2YWx1ZSIsIkpTT04iLCJzdHJpbmdpZnkiLCJBcnJheSIsImZyb20iLCJmcm9tUmVkaXNDb252ZXJ0ZXIiLCJwYXJzZSIsIm9uIiwib25NZXNzYWdlIiwib25Nb2R1bGVJbml0IiwibGlzdCIsInBhcmFtcyIsIm9wdHMiLCJpZE9ubHkiLCJxIiwiY3JlYXRlUXVlcnlCdWlsZGVyIiwidXNlcklkIiwicmVxdWVzdFVzZXJJZCIsImdldFJhd01hbnkiLCJpZCIsImNoYW5uZWxfZm9sbG93aW5nX2ZvbGxvd2VlSWQiLCJpbm5lckpvaW4iLCJqb2luVXNlciIsImlubmVySm9pbkFuZFNlbGVjdCIsImpvaW5CYW5uZXJGaWxlIiwibGVmdEpvaW5BbmRTZWxlY3QiLCJnZXRNYW55IiwiZm9sbG93IiwicmVxdWVzdFVzZXIiLCJ0YXJnZXRDaGFubmVsIiwiaW5zZXJ0IiwiZ2VuIiwicHVibGlzaEludGVybmFsRXZlbnQiLCJjaGFubmVsSWQiLCJ1bmZvbGxvdyIsImRlbGV0ZSIsIl8iLCJkYXRhIiwib2JqIiwiY2hhbm5lbCIsInR5cGUiLCJib2R5IiwibWVzc2FnZSIsInJlZnJlc2giLCJkaXNwb3NlIiwib25BcHBsaWNhdGlvblNodXRkb3duIiwic2lnbmFsIiwicmVkaXMiXSwibWFwcGluZ3MiOiI7Ozs7Ozs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBU0EsTUFBTSxFQUFFQyxVQUFVLFFBQXNCLGlCQUFpQjtBQUNsRSxPQUFPQyxXQUFXLFVBQVU7QUFDNUIsU0FBU0MsRUFBRSxRQUFRLG1CQUFrQjtBQUVyQyxTQUFTQyxTQUFTLFFBQVEsaUJBQWdCO0FBQzFDLFNBQVNDLFNBQVMsUUFBUSxpQkFBc0I7QUFDaEQsU0FBdUJDLGtCQUFrQixRQUFRLDBCQUErQjtBQUNoRixTQUFTQyxRQUFRLFFBQVEsbUJBQWtCO0FBRTNDLFNBQVNDLFlBQVksUUFBUSxtQkFBa0I7QUFHL0MsT0FBTyxNQUFNQzs7Ozs7OztJQUNMQywyQkFBc0Q7SUFFN0QsWUFDQyxBQUNRQyxXQUF3QixFQUNoQyxBQUNRQyxXQUF3QixFQUNoQyxBQUNRQyxrQkFBc0MsRUFDOUMsQUFDUUMsMkJBQXdELEVBQ2hFLEFBQVFDLFNBQW9CLEVBQzVCLEFBQVFDLGtCQUFzQyxDQUM3QzthQVRPTCxjQUFBQTthQUVBQyxjQUFBQTthQUVBQyxxQkFBQUE7YUFFQUMsOEJBQUFBO2FBQ0FDLFlBQUFBO2FBQ0FDLHFCQUFBQTtRQUVSLElBQUksQ0FBQ04sMEJBQTBCLEdBQUcsSUFBSUYsYUFBMEIsSUFBSSxDQUFDRyxXQUFXLEVBQUUseUJBQXlCO1lBQzFHTSxVQUFVLE9BQU8sS0FBSztZQUN0QkMscUJBQXFCLE9BQU87WUFDNUJDLFNBQVMsQ0FBQ0MsTUFBUSxJQUFJLENBQUNOLDJCQUEyQixDQUFDTyxJQUFJLENBQUM7b0JBQ3ZEQyxPQUFPO3dCQUFFQyxZQUFZSDtvQkFBSTtvQkFDekJJLFFBQVE7d0JBQUM7cUJBQWE7Z0JBQ3ZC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