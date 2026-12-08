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
import { Brackets, In } from "typeorm";
import { DI } from "../di-symbols.js";
import { IdService } from "./IdService.js";
import { GlobalEventService } from "./GlobalEventService.js";
import { bindThis } from "../decorators.js";
import { RedisKVCache } from "../misc/cache.js";
export class ChannelMutingService {
    redisClient;
    redisForSub;
    channelsRepository;
    channelMutingRepository;
    idService;
    globalEventService;
    mutingChannelsCache;
    constructor(redisClient, redisForSub, channelsRepository, channelMutingRepository, idService, globalEventService){
        this.redisClient = redisClient;
        this.redisForSub = redisForSub;
        this.channelsRepository = channelsRepository;
        this.channelMutingRepository = channelMutingRepository;
        this.idService = idService;
        this.globalEventService = globalEventService;
        this.mutingChannelsCache = new RedisKVCache(this.redisClient, 'channelMutingChannels', {
            lifetime: 1000 * 60 * 30,
            memoryCacheLifetime: 1000 * 60,
            fetcher: (userId)=>this.channelMutingRepository.find({
                    where: {
                        userId: userId
                    },
                    select: [
                        'channelId'
                    ]
                }).then((xs)=>new Set(xs.map((x)=>x.channelId))),
            toRedisConverter: (value)=>JSON.stringify(Array.from(value)),
            fromRedisConverter: (value)=>new Set(JSON.parse(value))
        });
        this.redisForSub.on('message', this.onMessage);
    }
    /**
	 * ミュートしているチャンネルの一覧を取得する.
	 * @param params
	 * @param [opts]
	 * @param	{(boolean|undefined)} [opts.idOnly=false] チャンネルIDのみを取得するかどうか. ID以外のフィールドに値がセットされなくなり、他テーブルとのJOINも一切されなくなるので注意.
	 * @param {(boolean|undefined)} [opts.joinUser=undefined] チャンネルオーナーのユーザ情報をJOINするかどうか(falseまたは省略時はJOINしない).
	 * @param {(boolean|undefined)} [opts.joinBannerFile=undefined] バナー画像のドライブファイルをJOINするかどうか(falseまたは省略時はJOINしない).
	 */ async list(params, opts) {
        if (opts?.idOnly) {
            const q = this.channelMutingRepository.createQueryBuilder('channel_muting').select('channel_muting.channelId').where('channel_muting.userId = :userId', {
                userId: params.requestUserId
            }).andWhere(new Brackets((qb)=>{
                qb.where('channel_muting.expiresAt IS NULL').orWhere('channel_muting.expiresAt > :now', {
                    now: new Date()
                });
            }));
            return q.getRawMany().then((xs)=>xs.map((x)=>({
                        id: x.channel_muting_channelId
                    })));
        } else {
            const q = this.channelsRepository.createQueryBuilder('channel').innerJoin('channel_muting', 'channel_muting', 'channel_muting.channelId = channel.id').where('channel_muting.userId = :userId', {
                userId: params.requestUserId
            }).andWhere(new Brackets((qb)=>{
                qb.where('channel_muting.expiresAt IS NULL').orWhere('channel_muting.expiresAt > :now', {
                    now: new Date()
                });
            }));
            if (opts?.joinUser) {
                q.innerJoinAndSelect('channel.user', 'user');
            }
            if (opts?.joinBannerFile) {
                q.leftJoinAndSelect('channel.banner', 'drive_file');
            }
            return q.getMany();
        }
    }
    /**
	 * 期限切れのチャンネルミュート情報を取得する.
	 *
	 * @param [opts]
	 * @param {(boolean|undefined)} [opts.joinUser=undefined] チャンネルミュートを設定したユーザ情報をJOINするかどうか(falseまたは省略時はJOINしない).
	 * @param {(boolean|undefined)} [opts.joinChannel=undefined] ミュート先のチャンネル情報をJOINするかどうか(falseまたは省略時はJOINしない).
	 */ async findExpiredMutings(opts) {
        const now = new Date();
        const q = this.channelMutingRepository.createQueryBuilder('channel_muting').where('channel_muting.expiresAt < :now', {
            now
        });
        if (opts?.joinUser) {
            q.innerJoinAndSelect('channel_muting.user', 'user');
        }
        if (opts?.joinChannel) {
            q.leftJoinAndSelect('channel_muting.channel', 'channel');
        }
        return q.getMany();
    }
    /**
	 * 既にミュートされているかどうかをキャッシュから取得する.
	 * @param params
	 * @param params.requestUserId
	 */ async isMuted(params) {
        const mutedChannels = await this.mutingChannelsCache.get(params.requestUserId);
        return mutedChannels?.has(params.targetChannelId) ?? false;
    }
    /**
	 * チャンネルをミュートする.
	 * @param params
	 * @param {(Date|null|undefined)} [params.expiresAt] ミュートの有効期限. nullまたは省略時は無期限.
	 */ async mute(params) {
        await this.channelMutingRepository.insert({
            id: this.idService.gen(),
            userId: params.requestUserId,
            channelId: params.targetChannelId,
            expiresAt: params.expiresAt
        });
        this.globalEventService.publishInternalEvent('muteChannel', {
            userId: params.requestUserId,
            channelId: params.targetChannelId
        });
    }
    /**
	 * チャンネルのミュートを解除する.
	 * @param params
	 */ async unmute(params) {
        await this.channelMutingRepository.delete({
            userId: params.requestUserId,
            channelId: params.targetChannelId
        });
        this.globalEventService.publishInternalEvent('unmuteChannel', {
            userId: params.requestUserId,
            channelId: params.targetChannelId
        });
    }
    /**
	 * 期限切れのチャンネルミュート情報を削除する.
	 */ async eraseExpiredMutings() {
        const expiredMutings = await this.findExpiredMutings();
        await this.channelMutingRepository.delete({
            id: In(expiredMutings.map((x)=>x.id))
        });
        const userIds = [
            ...new Set(expiredMutings.map((x)=>x.userId))
        ];
        for (const userId of userIds){
            this.mutingChannelsCache.refresh(userId).then();
        }
    }
    async onMessage(_, data) {
        const obj = JSON.parse(data);
        if (obj.channel === 'internal') {
            const { type, body } = obj.message;
            switch(type){
                case 'muteChannel':
                    {
                        this.mutingChannelsCache.refresh(body.userId).then();
                        break;
                    }
                case 'unmuteChannel':
                    {
                        this.mutingChannelsCache.delete(body.userId).then();
                        break;
                    }
            }
        }
    }
    dispose() {
        this.mutingChannelsCache.dispose();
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
], ChannelMutingService.prototype, "list", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], ChannelMutingService.prototype, "isMuted", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], ChannelMutingService.prototype, "mute", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], ChannelMutingService.prototype, "unmute", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", []),
    _ts_metadata("design:returntype", Promise)
], ChannelMutingService.prototype, "eraseExpiredMutings", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        String,
        String
    ]),
    _ts_metadata("design:returntype", Promise)
], ChannelMutingService.prototype, "onMessage", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", []),
    _ts_metadata("design:returntype", void 0)
], ChannelMutingService.prototype, "dispose", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object
    ]),
    _ts_metadata("design:returntype", void 0)
], ChannelMutingService.prototype, "onApplicationShutdown", null);
ChannelMutingService = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.redis)),
    _ts_param(1, Inject(DI.redisForSub)),
    _ts_param(2, Inject(DI.channelsRepository)),
    _ts_param(3, Inject(DI.channelMutingRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof Redis === "undefined" || typeof Redis.Redis === "undefined" ? Object : Redis.Redis,
        typeof Redis === "undefined" || typeof Redis.Redis === "undefined" ? Object : Redis.Redis,
        typeof ChannelsRepository === "undefined" ? Object : ChannelsRepository,
        typeof ChannelMutingRepository === "undefined" ? Object : ChannelMutingRepository,
        typeof IdService === "undefined" ? Object : IdService,
        typeof GlobalEventService === "undefined" ? Object : GlobalEventService
    ])
], ChannelMutingService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9jb3JlL0NoYW5uZWxNdXRpbmdTZXJ2aWNlLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBJbmplY3QsIEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgUmVkaXMgZnJvbSAnaW9yZWRpcyc7XG5pbXBvcnQgeyBCcmFja2V0cywgSW4gfSBmcm9tICd0eXBlb3JtJztcbmltcG9ydCB7IERJIH0gZnJvbSAnQC9kaS1zeW1ib2xzLmpzJztcbmltcG9ydCB0eXBlIHsgQ2hhbm5lbE11dGluZ1JlcG9zaXRvcnksIENoYW5uZWxzUmVwb3NpdG9yeSwgTWlDaGFubmVsLCBNaUNoYW5uZWxNdXRpbmcsIE1pVXNlciB9IGZyb20gJ0AvbW9kZWxzL18uanMnO1xuaW1wb3J0IHsgSWRTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL0lkU2VydmljZS5qcyc7XG5pbXBvcnQgeyBHbG9iYWxFdmVudHMsIEdsb2JhbEV2ZW50U2VydmljZSB9IGZyb20gJ0AvY29yZS9HbG9iYWxFdmVudFNlcnZpY2UuanMnO1xuaW1wb3J0IHsgYmluZFRoaXMgfSBmcm9tICdAL2RlY29yYXRvcnMuanMnO1xuaW1wb3J0IHsgUmVkaXNLVkNhY2hlIH0gZnJvbSAnQC9taXNjL2NhY2hlLmpzJztcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGNsYXNzIENoYW5uZWxNdXRpbmdTZXJ2aWNlIHtcblx0cHVibGljIG11dGluZ0NoYW5uZWxzQ2FjaGU6IFJlZGlzS1ZDYWNoZTxTZXQ8c3RyaW5nPj47XG5cblx0Y29uc3RydWN0b3IoXG5cdFx0QEluamVjdChESS5yZWRpcylcblx0XHRwcml2YXRlIHJlZGlzQ2xpZW50OiBSZWRpcy5SZWRpcyxcblx0XHRASW5qZWN0KERJLnJlZGlzRm9yU3ViKVxuXHRcdHByaXZhdGUgcmVkaXNGb3JTdWI6IFJlZGlzLlJlZGlzLFxuXHRcdEBJbmplY3QoREkuY2hhbm5lbHNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgY2hhbm5lbHNSZXBvc2l0b3J5OiBDaGFubmVsc1JlcG9zaXRvcnksXG5cdFx0QEluamVjdChESS5jaGFubmVsTXV0aW5nUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIGNoYW5uZWxNdXRpbmdSZXBvc2l0b3J5OiBDaGFubmVsTXV0aW5nUmVwb3NpdG9yeSxcblx0XHRwcml2YXRlIGlkU2VydmljZTogSWRTZXJ2aWNlLFxuXHRcdHByaXZhdGUgZ2xvYmFsRXZlbnRTZXJ2aWNlOiBHbG9iYWxFdmVudFNlcnZpY2UsXG5cdCkge1xuXHRcdHRoaXMubXV0aW5nQ2hhbm5lbHNDYWNoZSA9IG5ldyBSZWRpc0tWQ2FjaGU8U2V0PHN0cmluZz4+KHRoaXMucmVkaXNDbGllbnQsICdjaGFubmVsTXV0aW5nQ2hhbm5lbHMnLCB7XG5cdFx0XHRsaWZldGltZTogMTAwMCAqIDYwICogMzAsIC8vIDMwbVxuXHRcdFx0bWVtb3J5Q2FjaGVMaWZldGltZTogMTAwMCAqIDYwLCAvLyAxbVxuXHRcdFx0ZmV0Y2hlcjogKHVzZXJJZCkgPT4gdGhpcy5jaGFubmVsTXV0aW5nUmVwb3NpdG9yeS5maW5kKHtcblx0XHRcdFx0d2hlcmU6IHsgdXNlcklkOiB1c2VySWQgfSxcblx0XHRcdFx0c2VsZWN0OiBbJ2NoYW5uZWxJZCddLFxuXHRcdFx0fSkudGhlbih4cyA9PiBuZXcgU2V0KHhzLm1hcCh4ID0+IHguY2hhbm5lbElkKSkpLFxuXHRcdFx0dG9SZWRpc0NvbnZlcnRlcjogKHZhbHVlKSA9PiBKU09OLnN0cmluZ2lmeShBcnJheS5mcm9tKHZhbHVlKSksXG5cdFx0XHRmcm9tUmVkaXNDb252ZXJ0ZXI6ICh2YWx1ZSkgPT4gbmV3IFNldChKU09OLnBhcnNlKHZhbHVlKSksXG5cdFx0fSk7XG5cblx0XHR0aGlzLnJlZGlzRm9yU3ViLm9uKCdtZXNzYWdlJywgdGhpcy5vbk1lc3NhZ2UpO1xuXHR9XG5cblx0LyoqXG5cdCAqIOODn+ODpeODvOODiOOBl+OBpuOBhOOCi+ODgeODo+ODs+ODjeODq+OBruS4gOimp+OCkuWPluW+l+OBmeOCiy5cblx0ICogQHBhcmFtIHBhcmFtc1xuXHQgKiBAcGFyYW0gW29wdHNdXG5cdCAqIEBwYXJhbVx0eyhib29sZWFufHVuZGVmaW5lZCl9IFtvcHRzLmlkT25seT1mYWxzZV0g44OB44Oj44Oz44ON44OrSUTjga7jgb/jgpLlj5blvpfjgZnjgovjgYvjganjgYbjgYsuIElE5Lul5aSW44Gu44OV44Kj44O844Or44OJ44Gr5YCk44GM44K744OD44OI44GV44KM44Gq44GP44Gq44KK44CB5LuW44OG44O844OW44Or44Go44GuSk9JTuOCguS4gOWIh+OBleOCjOOBquOBj+OBquOCi+OBruOBp+azqOaEjy5cblx0ICogQHBhcmFtIHsoYm9vbGVhbnx1bmRlZmluZWQpfSBbb3B0cy5qb2luVXNlcj11bmRlZmluZWRdIOODgeODo+ODs+ODjeODq+OCquODvOODiuODvOOBruODpuODvOOCtuaDheWgseOCkkpPSU7jgZnjgovjgYvjganjgYbjgYsoZmFsc2Xjgb7jgZ/jga/nnIHnlaXmmYLjga9KT0lO44GX44Gq44GEKS5cblx0ICogQHBhcmFtIHsoYm9vbGVhbnx1bmRlZmluZWQpfSBbb3B0cy5qb2luQmFubmVyRmlsZT11bmRlZmluZWRdIOODkOODiuODvOeUu+WDj+OBruODieODqeOCpOODluODleOCoeOCpOODq+OCkkpPSU7jgZnjgovjgYvjganjgYbjgYsoZmFsc2Xjgb7jgZ/jga/nnIHnlaXmmYLjga9KT0lO44GX44Gq44GEKS5cblx0ICovXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgbGlzdChcblx0XHRwYXJhbXM6IHtcblx0XHRcdHJlcXVlc3RVc2VySWQ6IE1pVXNlclsnaWQnXSxcblx0XHR9LFxuXHRcdG9wdHM/OiB7XG5cdFx0XHRpZE9ubHk/OiBib29sZWFuO1xuXHRcdFx0am9pblVzZXI/OiBib29sZWFuO1xuXHRcdFx0am9pbkJhbm5lckZpbGU/OiBib29sZWFuO1xuXHRcdH0sXG5cdCk6IFByb21pc2U8TWlDaGFubmVsW10+IHtcblx0XHRpZiAob3B0cz8uaWRPbmx5KSB7XG5cdFx0XHRjb25zdCBxID0gdGhpcy5jaGFubmVsTXV0aW5nUmVwb3NpdG9yeS5jcmVhdGVRdWVyeUJ1aWxkZXIoJ2NoYW5uZWxfbXV0aW5nJylcblx0XHRcdFx0LnNlbGVjdCgnY2hhbm5lbF9tdXRpbmcuY2hhbm5lbElkJylcblx0XHRcdFx0LndoZXJlKCdjaGFubmVsX211dGluZy51c2VySWQgPSA6dXNlcklkJywgeyB1c2VySWQ6IHBhcmFtcy5yZXF1ZXN0VXNlcklkIH0pXG5cdFx0XHRcdC5hbmRXaGVyZShuZXcgQnJhY2tldHMocWIgPT4ge1xuXHRcdFx0XHRcdHFiLndoZXJlKCdjaGFubmVsX211dGluZy5leHBpcmVzQXQgSVMgTlVMTCcpXG5cdFx0XHRcdFx0XHQub3JXaGVyZSgnY2hhbm5lbF9tdXRpbmcuZXhwaXJlc0F0ID4gOm5vdycsIHsgbm93OiBuZXcgRGF0ZSgpIH0pO1xuXHRcdFx0XHR9KSk7XG5cblx0XHRcdHJldHVybiBxXG5cdFx0XHRcdC5nZXRSYXdNYW55PHsgY2hhbm5lbF9tdXRpbmdfY2hhbm5lbElkOiBzdHJpbmcgfT4oKVxuXHRcdFx0XHQudGhlbih4cyA9PiB4cy5tYXAoeCA9PiAoeyBpZDogeC5jaGFubmVsX211dGluZ19jaGFubmVsSWQgfSBhcyBNaUNoYW5uZWwpKSk7XG5cdFx0fSBlbHNlIHtcblx0XHRcdGNvbnN0IHEgPSB0aGlzLmNoYW5uZWxzUmVwb3NpdG9yeS5jcmVhdGVRdWVyeUJ1aWxkZXIoJ2NoYW5uZWwnKVxuXHRcdFx0XHQuaW5uZXJKb2luKCdjaGFubmVsX211dGluZycsICdjaGFubmVsX211dGluZycsICdjaGFubmVsX211dGluZy5jaGFubmVsSWQgPSBjaGFubmVsLmlkJylcblx0XHRcdFx0LndoZXJlKCdjaGFubmVsX211dGluZy51c2VySWQgPSA6dXNlcklkJywgeyB1c2VySWQ6IHBhcmFtcy5yZXF1ZXN0VXNlcklkIH0pXG5cdFx0XHRcdC5hbmRXaGVyZShuZXcgQnJhY2tldHMocWIgPT4ge1xuXHRcdFx0XHRcdHFiLndoZXJlKCdjaGFubmVsX211dGluZy5leHBpcmVzQXQgSVMgTlVMTCcpXG5cdFx0XHRcdFx0XHQub3JXaGVyZSgnY2hhbm5lbF9tdXRpbmcuZXhwaXJlc0F0ID4gOm5vdycsIHsgbm93OiBuZXcgRGF0ZSgpIH0pO1xuXHRcdFx0XHR9KSk7XG5cblx0XHRcdGlmIChvcHRzPy5qb2luVXNlcikge1xuXHRcdFx0XHRxLmlubmVySm9pbkFuZFNlbGVjdCgnY2hhbm5lbC51c2VyJywgJ3VzZXInKTtcblx0XHRcdH1cblxuXHRcdFx0aWYgKG9wdHM/LmpvaW5CYW5uZXJGaWxlKSB7XG5cdFx0XHRcdHEubGVmdEpvaW5BbmRTZWxlY3QoJ2NoYW5uZWwuYmFubmVyJywgJ2RyaXZlX2ZpbGUnKTtcblx0XHRcdH1cblxuXHRcdFx0cmV0dXJuIHEuZ2V0TWFueSgpO1xuXHRcdH1cblx0fVxuXG5cdC8qKlxuXHQgKiDmnJ/pmZDliIfjgozjga7jg4Hjg6Pjg7Pjg43jg6vjg5/jg6Xjg7zjg4jmg4XloLHjgpLlj5blvpfjgZnjgosuXG5cdCAqXG5cdCAqIEBwYXJhbSBbb3B0c11cblx0ICogQHBhcmFtIHsoYm9vbGVhbnx1bmRlZmluZWQpfSBbb3B0cy5qb2luVXNlcj11bmRlZmluZWRdIOODgeODo+ODs+ODjeODq+ODn+ODpeODvOODiOOCkuioreWumuOBl+OBn+ODpuODvOOCtuaDheWgseOCkkpPSU7jgZnjgovjgYvjganjgYbjgYsoZmFsc2Xjgb7jgZ/jga/nnIHnlaXmmYLjga9KT0lO44GX44Gq44GEKS5cblx0ICogQHBhcmFtIHsoYm9vbGVhbnx1bmRlZmluZWQpfSBbb3B0cy5qb2luQ2hhbm5lbD11bmRlZmluZWRdIOODn+ODpeODvOODiOWFiOOBruODgeODo+ODs+ODjeODq+aDheWgseOCkkpPSU7jgZnjgovjgYvjganjgYbjgYsoZmFsc2Xjgb7jgZ/jga/nnIHnlaXmmYLjga9KT0lO44GX44Gq44GEKS5cblx0ICovXG5cdHB1YmxpYyBhc3luYyBmaW5kRXhwaXJlZE11dGluZ3Mob3B0cz86IHtcblx0XHRqb2luVXNlcj86IGJvb2xlYW47XG5cdFx0am9pbkNoYW5uZWw/OiBib29sZWFuO1xuXHR9KTogUHJvbWlzZTxNaUNoYW5uZWxNdXRpbmdbXT4ge1xuXHRcdGNvbnN0IG5vdyA9IG5ldyBEYXRlKCk7XG5cdFx0Y29uc3QgcSA9IHRoaXMuY2hhbm5lbE11dGluZ1JlcG9zaXRvcnkuY3JlYXRlUXVlcnlCdWlsZGVyKCdjaGFubmVsX211dGluZycpXG5cdFx0XHQud2hlcmUoJ2NoYW5uZWxfbXV0aW5nLmV4cGlyZXNBdCA8IDpub3cnLCB7IG5vdyB9KTtcblxuXHRcdGlmIChvcHRzPy5qb2luVXNlcikge1xuXHRcdFx0cS5pbm5lckpvaW5BbmRTZWxlY3QoJ2NoYW5uZWxfbXV0aW5nLnVzZXInLCAndXNlcicpO1xuXHRcdH1cblxuXHRcdGlmIChvcHRzPy5qb2luQ2hhbm5lbCkge1xuXHRcdFx0cS5sZWZ0Sm9pbkFuZFNlbGVjdCgnY2hhbm5lbF9tdXRpbmcuY2hhbm5lbCcsICdjaGFubmVsJyk7XG5cdFx0fVxuXG5cdFx0cmV0dXJuIHEuZ2V0TWFueSgpO1xuXHR9XG5cblx0LyoqXG5cdCAqIOaXouOBq+ODn+ODpeODvOODiOOBleOCjOOBpuOBhOOCi+OBi+OBqeOBhuOBi+OCkuOCreODo+ODg+OCt+ODpeOBi+OCieWPluW+l+OBmeOCiy5cblx0ICogQHBhcmFtIHBhcmFtc1xuXHQgKiBAcGFyYW0gcGFyYW1zLnJlcXVlc3RVc2VySWRcblx0ICovXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgaXNNdXRlZChwYXJhbXM6IHtcblx0XHRyZXF1ZXN0VXNlcklkOiBNaVVzZXJbJ2lkJ10sXG5cdFx0dGFyZ2V0Q2hhbm5lbElkOiBNaUNoYW5uZWxbJ2lkJ10sXG5cdH0pOiBQcm9taXNlPGJvb2xlYW4+IHtcblx0XHRjb25zdCBtdXRlZENoYW5uZWxzID0gYXdhaXQgdGhpcy5tdXRpbmdDaGFubmVsc0NhY2hlLmdldChwYXJhbXMucmVxdWVzdFVzZXJJZCk7XG5cdFx0cmV0dXJuIChtdXRlZENoYW5uZWxzPy5oYXMocGFyYW1zLnRhcmdldENoYW5uZWxJZCkgPz8gZmFsc2UpO1xuXHR9XG5cblx0LyoqXG5cdCAqIOODgeODo+ODs+ODjeODq+OCkuODn+ODpeODvOODiOOBmeOCiy5cblx0ICogQHBhcmFtIHBhcmFtc1xuXHQgKiBAcGFyYW0geyhEYXRlfG51bGx8dW5kZWZpbmVkKX0gW3BhcmFtcy5leHBpcmVzQXRdIOODn+ODpeODvOODiOOBruacieWKueacn+mZkC4gbnVsbOOBvuOBn+OBr+ecgeeVpeaZguOBr+eEoeacn+mZkC5cblx0ICovXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgbXV0ZShwYXJhbXM6IHtcblx0XHRyZXF1ZXN0VXNlcklkOiBNaVVzZXJbJ2lkJ10sXG5cdFx0dGFyZ2V0Q2hhbm5lbElkOiBNaUNoYW5uZWxbJ2lkJ10sXG5cdFx0ZXhwaXJlc0F0PzogRGF0ZSB8IG51bGwsXG5cdH0pOiBQcm9taXNlPHZvaWQ+IHtcblx0XHRhd2FpdCB0aGlzLmNoYW5uZWxNdXRpbmdSZXBvc2l0b3J5Lmluc2VydCh7XG5cdFx0XHRpZDogdGhpcy5pZFNlcnZpY2UuZ2VuKCksXG5cdFx0XHR1c2VySWQ6IHBhcmFtcy5yZXF1ZXN0VXNlcklkLFxuXHRcdFx0Y2hhbm5lbElkOiBwYXJhbXMudGFyZ2V0Q2hhbm5lbElkLFxuXHRcdFx0ZXhwaXJlc0F0OiBwYXJhbXMuZXhwaXJlc0F0LFxuXHRcdH0pO1xuXG5cdFx0dGhpcy5nbG9iYWxFdmVudFNlcnZpY2UucHVibGlzaEludGVybmFsRXZlbnQoJ211dGVDaGFubmVsJywge1xuXHRcdFx0dXNlcklkOiBwYXJhbXMucmVxdWVzdFVzZXJJZCxcblx0XHRcdGNoYW5uZWxJZDogcGFyYW1zLnRhcmdldENoYW5uZWxJZCxcblx0XHR9KTtcblx0fVxuXG5cdC8qKlxuXHQgKiDjg4Hjg6Pjg7Pjg43jg6vjga7jg5/jg6Xjg7zjg4jjgpLop6PpmaTjgZnjgosuXG5cdCAqIEBwYXJhbSBwYXJhbXNcblx0ICovXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgdW5tdXRlKHBhcmFtczoge1xuXHRcdHJlcXVlc3RVc2VySWQ6IE1pVXNlclsnaWQnXSxcblx0XHR0YXJnZXRDaGFubmVsSWQ6IE1pQ2hhbm5lbFsnaWQnXSxcblx0fSk6IFByb21pc2U8dm9pZD4ge1xuXHRcdGF3YWl0IHRoaXMuY2hhbm5lbE11dGluZ1JlcG9zaXRvcnkuZGVsZXRlKHtcblx0XHRcdHVzZXJJZDogcGFyYW1zLnJlcXVlc3RVc2VySWQsXG5cdFx0XHRjaGFubmVsSWQ6IHBhcmFtcy50YXJnZXRDaGFubmVsSWQsXG5cdFx0fSk7XG5cblx0XHR0aGlzLmdsb2JhbEV2ZW50U2VydmljZS5wdWJsaXNoSW50ZXJuYWxFdmVudCgndW5tdXRlQ2hhbm5lbCcsIHtcblx0XHRcdHVzZXJJZDogcGFyYW1zLnJlcXVlc3RVc2VySWQsXG5cdFx0XHRjaGFubmVsSWQ6IHBhcmFtcy50YXJnZXRDaGFubmVsSWQsXG5cdFx0fSk7XG5cdH1cblxuXHQvKipcblx0ICog5pyf6ZmQ5YiH44KM44Gu44OB44Oj44Oz44ON44Or44Of44Ol44O844OI5oOF5aCx44KS5YmK6Zmk44GZ44KLLlxuXHQgKi9cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyBlcmFzZUV4cGlyZWRNdXRpbmdzKCk6IFByb21pc2U8dm9pZD4ge1xuXHRcdGNvbnN0IGV4cGlyZWRNdXRpbmdzID0gYXdhaXQgdGhpcy5maW5kRXhwaXJlZE11dGluZ3MoKTtcblx0XHRhd2FpdCB0aGlzLmNoYW5uZWxNdXRpbmdSZXBvc2l0b3J5LmRlbGV0ZSh7IGlkOiBJbihleHBpcmVkTXV0aW5ncy5tYXAoeCA9PiB4LmlkKSkgfSk7XG5cblx0XHRjb25zdCB1c2VySWRzID0gWy4uLm5ldyBTZXQoZXhwaXJlZE11dGluZ3MubWFwKHggPT4geC51c2VySWQpKV07XG5cdFx0Zm9yIChjb25zdCB1c2VySWQgb2YgdXNlcklkcykge1xuXHRcdFx0dGhpcy5tdXRpbmdDaGFubmVsc0NhY2hlLnJlZnJlc2godXNlcklkKS50aGVuKCk7XG5cdFx0fVxuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHByaXZhdGUgYXN5bmMgb25NZXNzYWdlKF86IHN0cmluZywgZGF0YTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPiB7XG5cdFx0Y29uc3Qgb2JqID0gSlNPTi5wYXJzZShkYXRhKTtcblxuXHRcdGlmIChvYmouY2hhbm5lbCA9PT0gJ2ludGVybmFsJykge1xuXHRcdFx0Y29uc3QgeyB0eXBlLCBib2R5IH0gPSBvYmoubWVzc2FnZSBhcyBHbG9iYWxFdmVudHNbJ2ludGVybmFsJ11bJ3BheWxvYWQnXTtcblx0XHRcdHN3aXRjaCAodHlwZSkge1xuXHRcdFx0XHRjYXNlICdtdXRlQ2hhbm5lbCc6IHtcblx0XHRcdFx0XHR0aGlzLm11dGluZ0NoYW5uZWxzQ2FjaGUucmVmcmVzaChib2R5LnVzZXJJZCkudGhlbigpO1xuXHRcdFx0XHRcdGJyZWFrO1xuXHRcdFx0XHR9XG5cdFx0XHRcdGNhc2UgJ3VubXV0ZUNoYW5uZWwnOiB7XG5cdFx0XHRcdFx0dGhpcy5tdXRpbmdDaGFubmVsc0NhY2hlLmRlbGV0ZShib2R5LnVzZXJJZCkudGhlbigpO1xuXHRcdFx0XHRcdGJyZWFrO1xuXHRcdFx0XHR9XG5cdFx0XHR9XG5cdFx0fVxuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBkaXNwb3NlKCk6IHZvaWQge1xuXHRcdHRoaXMubXV0aW5nQ2hhbm5lbHNDYWNoZS5kaXNwb3NlKCk7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIG9uQXBwbGljYXRpb25TaHV0ZG93bihzaWduYWw/OiBzdHJpbmcgfCB1bmRlZmluZWQpOiB2b2lkIHtcblx0XHR0aGlzLmRpc3Bvc2UoKTtcblx0fVxufVxuIl0sIm5hbWVzIjpbIkluamVjdCIsIkluamVjdGFibGUiLCJSZWRpcyIsIkJyYWNrZXRzIiwiSW4iLCJESSIsIklkU2VydmljZSIsIkdsb2JhbEV2ZW50U2VydmljZSIsImJpbmRUaGlzIiwiUmVkaXNLVkNhY2hlIiwiQ2hhbm5lbE11dGluZ1NlcnZpY2UiLCJtdXRpbmdDaGFubmVsc0NhY2hlIiwicmVkaXNDbGllbnQiLCJyZWRpc0ZvclN1YiIsImNoYW5uZWxzUmVwb3NpdG9yeSIsImNoYW5uZWxNdXRpbmdSZXBvc2l0b3J5IiwiaWRTZXJ2aWNlIiwiZ2xvYmFsRXZlbnRTZXJ2aWNlIiwibGlmZXRpbWUiLCJtZW1vcnlDYWNoZUxpZmV0aW1lIiwiZmV0Y2hlciIsInVzZXJJZCIsImZpbmQiLCJ3aGVyZSIsInNlbGVjdCIsInRoZW4iLCJ4cyIsIlNldCIsIm1hcCIsIngiLCJjaGFubmVsSWQiLCJ0b1JlZGlzQ29udmVydGVyIiwidmFsdWUiLCJKU09OIiwic3RyaW5naWZ5IiwiQXJyYXkiLCJmcm9tIiwiZnJvbVJlZGlzQ29udmVydGVyIiwicGFyc2UiLCJvbiIsIm9uTWVzc2FnZSIsImxpc3QiLCJwYXJhbXMiLCJvcHRzIiwiaWRPbmx5IiwicSIsImNyZWF0ZVF1ZXJ5QnVpbGRlciIsInJlcXVlc3RVc2VySWQiLCJhbmRXaGVyZSIsInFiIiwib3JXaGVyZSIsIm5vdyIsIkRhdGUiLCJnZXRSYXdNYW55IiwiaWQiLCJjaGFubmVsX211dGluZ19jaGFubmVsSWQiLCJpbm5lckpvaW4iLCJqb2luVXNlciIsImlubmVySm9pbkFuZFNlbGVjdCIsImpvaW5CYW5uZXJGaWxlIiwibGVmdEpvaW5BbmRTZWxlY3QiLCJnZXRNYW55IiwiZmluZEV4cGlyZWRNdXRpbmdzIiwiam9pbkNoYW5uZWwiLCJpc011dGVkIiwibXV0ZWRDaGFubmVscyIsImdldCIsImhhcyIsInRhcmdldENoYW5uZWxJZCIsIm11dGUiLCJpbnNlcnQiLCJnZW4iLCJleHBpcmVzQXQiLCJwdWJsaXNoSW50ZXJuYWxFdmVudCIsInVubXV0ZSIsImRlbGV0ZSIsImVyYXNlRXhwaXJlZE11dGluZ3MiLCJleHBpcmVkTXV0aW5ncyIsInVzZXJJZHMiLCJyZWZyZXNoIiwiXyIsImRhdGEiLCJvYmoiLCJjaGFubmVsIiwidHlwZSIsImJvZHkiLCJtZXNzYWdlIiwiZGlzcG9zZSIsIm9uQXBwbGljYXRpb25TaHV0ZG93biIsInNpZ25hbCIsInJlZGlzIl0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLE1BQU0sRUFBRUMsVUFBVSxRQUFRLGlCQUFpQjtBQUNwRCxPQUFPQyxXQUFXLFVBQVU7QUFDNUIsU0FBU0MsUUFBUSxFQUFFQyxFQUFFLFFBQVEsVUFBVTtBQUN2QyxTQUFTQyxFQUFFLFFBQVEsbUJBQWtCO0FBRXJDLFNBQVNDLFNBQVMsUUFBUSxpQkFBc0I7QUFDaEQsU0FBdUJDLGtCQUFrQixRQUFRLDBCQUErQjtBQUNoRixTQUFTQyxRQUFRLFFBQVEsbUJBQWtCO0FBQzNDLFNBQVNDLFlBQVksUUFBUSxtQkFBa0I7QUFHL0MsT0FBTyxNQUFNQzs7Ozs7OztJQUNMQyxvQkFBK0M7SUFFdEQsWUFDQyxBQUNRQyxXQUF3QixFQUNoQyxBQUNRQyxXQUF3QixFQUNoQyxBQUNRQyxrQkFBc0MsRUFDOUMsQUFDUUMsdUJBQWdELEVBQ3hELEFBQVFDLFNBQW9CLEVBQzVCLEFBQVFDLGtCQUFzQyxDQUM3QzthQVRPTCxjQUFBQTthQUVBQyxjQUFBQTthQUVBQyxxQkFBQUE7YUFFQUMsMEJBQUFBO2FBQ0FDLFlBQUFBO2FBQ0FDLHFCQUFBQTtRQUVSLElBQUksQ0FBQ04sbUJBQW1CLEdBQUcsSUFBSUYsYUFBMEIsSUFBSSxDQUFDRyxXQUFXLEVBQUUseUJBQXlCO1lBQ25HTSxVQUFVLE9BQU8sS0FBSztZQUN0QkMscUJBQXFCLE9BQU87WUFDNUJDLFNBQVMsQ0FBQ0MsU0FBVyxJQUFJLENBQUNOLHVCQUF1QixDQUFDTyxJQUFJLENBQUM7b0JBQ3REQyxPQUFPO3dCQUFFRixRQUFRQTtvQkFBTztvQkFDeEJHLFFBQVE7d0JBQUM7cUJBQVk7Z0JBQ3RCLEdBQUdDLElBQUksQ0FBQ0MsQ0FBQUEsS0FBTSxJQUFJQyxJQUFJRCxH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