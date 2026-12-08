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
 */ import * as WebSocket from "ws";
import { ContextIdFactory, ModuleRef, REQUEST } from "@nestjs/core";
import { Inject, Injectable, Scope } from "@nestjs/common";
import { isJsonObject } from "../../../misc/json-value.js";
import { ChannelMutingService } from "../../../core/ChannelMutingService.js";
import { ChannelFollowingService } from "../../../core/ChannelFollowingService.js";
import { CacheService } from "../../../core/CacheService.js";
import { bindThis } from "../../../decorators.js";
import { NotificationService } from "../../../core/NotificationService.js";
import { MainChannel } from "./channels/main.js";
import { HomeTimelineChannel } from "./channels/home-timeline.js";
import { LocalTimelineChannel } from "./channels/local-timeline.js";
import { HybridTimelineChannel } from "./channels/hybrid-timeline.js";
import { GlobalTimelineChannel } from "./channels/global-timeline.js";
import { UserListChannel } from "./channels/user-list.js";
import { HashtagChannel } from "./channels/hashtag.js";
import { RoleTimelineChannel } from "./channels/role-timeline.js";
import { AntennaChannel } from "./channels/antenna.js";
import { ChannelChannel } from "./channels/channel.js";
import { DriveChannel } from "./channels/drive.js";
import { ServerStatsChannel } from "./channels/server-stats.js";
import { QueueStatsChannel } from "./channels/queue-stats.js";
import { AdminChannel } from "./channels/admin.js";
import { ChatUserChannel } from "./channels/chat-user.js";
import { ChatRoomChannel } from "./channels/chat-room.js";
import { ReversiChannel } from "./channels/reversi.js";
import { ReversiGameChannel } from "./channels/reversi-game.js";
const MAX_CHANNELS_PER_CONNECTION = 32;
export default class Connection {
    moduleRef;
    notificationService;
    cacheService;
    channelFollowingService;
    channelMutingService;
    user;
    token;
    wsConnection;
    subscriber;
    channels = new Map();
    subscribingNotes = {};
    userProfile = null;
    following = {};
    followingChannels = new Set();
    mutingChannels = new Set();
    userIdsWhoMeMuting = new Set();
    userIdsWhoBlockingMe = new Set();
    userIdsWhoMeMutingRenotes = new Set();
    userMutedInstances = new Set();
    fetchIntervalId = null;
    constructor(moduleRef, notificationService, cacheService, channelFollowingService, channelMutingService, request){
        this.moduleRef = moduleRef;
        this.notificationService = notificationService;
        this.cacheService = cacheService;
        this.channelFollowingService = channelFollowingService;
        this.channelMutingService = channelMutingService;
        if (request.user) this.user = request.user;
        if (request.token) this.token = request.token;
    }
    async fetch() {
        if (this.user == null) return;
        const [userProfile, following, followingChannels, mutingChannels, userIdsWhoMeMuting, userIdsWhoBlockingMe, userIdsWhoMeMutingRenotes] = await Promise.all([
            this.cacheService.userProfileCache.fetch(this.user.id),
            this.cacheService.userFollowingsCache.fetch(this.user.id),
            this.channelFollowingService.userFollowingChannelsCache.fetch(this.user.id),
            this.channelMutingService.mutingChannelsCache.fetch(this.user.id),
            this.cacheService.userMutingsCache.fetch(this.user.id),
            this.cacheService.userBlockedCache.fetch(this.user.id),
            this.cacheService.renoteMutingsCache.fetch(this.user.id)
        ]);
        this.userProfile = userProfile;
        this.following = following;
        this.followingChannels = followingChannels;
        this.mutingChannels = mutingChannels;
        this.userIdsWhoMeMuting = userIdsWhoMeMuting;
        this.userIdsWhoBlockingMe = userIdsWhoBlockingMe;
        this.userIdsWhoMeMutingRenotes = userIdsWhoMeMutingRenotes;
        this.userMutedInstances = new Set(userProfile.mutedInstances);
    }
    async init() {
        if (this.user != null) {
            await this.fetch();
            if (!this.fetchIntervalId) {
                this.fetchIntervalId = setInterval(this.fetch, 1000 * 10);
            }
        }
    }
    async listen(subscriber, wsConnection) {
        this.subscriber = subscriber;
        this.wsConnection = wsConnection;
        this.wsConnection.on('message', this.onWsConnectionMessage);
        this.subscriber.on('broadcast', (data)=>{
            this.onBroadcastMessage(data);
        });
    }
    /**
	 * クライアントからメッセージ受信時
	 */ async onWsConnectionMessage(data) {
        let obj;
        try {
            obj = JSON.parse(data.toString());
        } catch (_) {
            return;
        }
        const { type, body } = obj;
        switch(type){
            case 'readNotification':
                this.onReadNotification(body);
                break;
            case 'subNote':
                this.onSubscribeNote(body);
                break;
            case 's':
                this.onSubscribeNote(body);
                break; // alias
            case 'sr':
                this.onSubscribeNote(body);
                break;
            case 'unsubNote':
                this.onUnsubscribeNote(body);
                break;
            case 'un':
                this.onUnsubscribeNote(body);
                break; // alias
            case 'connect':
                this.onChannelConnectRequested(body);
                break;
            case 'disconnect':
                this.onChannelDisconnectRequested(body);
                break;
            case 'channel':
                this.onChannelMessageRequested(body);
                break;
            case 'ch':
                this.onChannelMessageRequested(body);
                break; // alias
        }
    }
    onBroadcastMessage(data) {
        this.sendMessageToWs(data.type, data.body);
    }
    onReadNotification(payload) {
        this.notificationService.readAllNotification(this.user.id);
    }
    /**
	 * 投稿購読要求時
	 */ onSubscribeNote(payload) {
        if (!isJsonObject(payload)) return;
        if (!payload.id || typeof payload.id !== 'string') return;
        const current = this.subscribingNotes[payload.id] ?? 0;
        const updated = current + 1;
        this.subscribingNotes[payload.id] = updated;
        if (updated === 1) {
            this.subscriber.on(`noteStream:${payload.id}`, this.onNoteStreamMessage);
        }
    }
    /**
	 * 投稿購読解除要求時
	 */ onUnsubscribeNote(payload) {
        if (!isJsonObject(payload)) return;
        if (!payload.id || typeof payload.id !== 'string') return;
        const current = this.subscribingNotes[payload.id];
        if (current == null) return;
        const updated = current - 1;
        this.subscribingNotes[payload.id] = updated;
        if (updated <= 0) {
            delete this.subscribingNotes[payload.id];
            this.subscriber.off(`noteStream:${payload.id}`, this.onNoteStreamMessage);
        }
    }
    async onNoteStreamMessage(data) {
        // 自分自身ではないかつ
        if (data.body.userId !== this.user?.id) {
            // 公開範囲が指名で自分が含まれてない
            if (data.body.visibility === 'specified' && (this.user == null || !data.body.visibleUserIds.includes(this.user.id))) {
                return;
            }
            // 公開範囲がフォロワーで自分がフォロワーでない
            if (data.body.visibility === 'followers' && !Object.hasOwn(this.following, data.body.userId)) {
                return;
            }
        }
        this.sendMessageToWs('noteUpdated', {
            id: data.body.id,
            type: data.type,
            body: data.body.body
        });
    }
    /**
	 * チャンネル接続要求時
	 */ onChannelConnectRequested(payload) {
        if (!isJsonObject(payload)) return;
        const { channel, id, params, pong } = payload;
        if (typeof id !== 'string') return;
        if (typeof channel !== 'string') return;
        if (typeof pong !== 'boolean' && typeof pong !== 'undefined' && pong !== null) return;
        if (typeof params !== 'undefined' && !isJsonObject(params)) return;
        this.connectChannel(id, params, channel, pong ?? undefined);
    }
    /**
	 * チャンネル切断要求時
	 */ onChannelDisconnectRequested(payload) {
        if (!isJsonObject(payload)) return;
        const { id } = payload;
        if (typeof id !== 'string') return;
        this.disconnectChannel(id);
    }
    /**
	 * クライアントにメッセージ送信
	 */ sendMessageToWs(type, payload) {
        this.wsConnection.send(JSON.stringify({
            type: type,
            body: payload
        }));
    }
    /**
	 * チャンネルに接続
	 */ async connectChannel(id, params, channel, pong = false) {
        if (this.channels.has(id)) {
            this.disconnectChannel(id);
        }
        if (this.channels.size >= MAX_CHANNELS_PER_CONNECTION) {
            return;
        }
        const channelConstructor = this.getChannelConstructor(channel);
        if (channelConstructor.requireCredential && this.user == null) {
            return;
        }
        if (this.token && (channelConstructor.kind && !this.token.permission.some((p)=>p === channelConstructor.kind) || !channelConstructor.kind && channelConstructor.requireCredential)) {
            return;
        }
        // 共有可能チャンネルに接続しようとしていて、かつそのチャンネルに既に接続していたら無意味なので無視
        if (channelConstructor.shouldShare) {
            for (const c of this.channels.values()){
                if (c.chName === channel) {
                    return;
                }
            }
        }
        const contextId = ContextIdFactory.create();
        this.moduleRef.registerRequestByContextId({
            id: id,
            connection: this
        }, contextId);
        const ch = await this.moduleRef.create(channelConstructor, contextId);
        this.channels.set(ch.id, ch);
        const valid = await ch.init(params ?? {});
        if (typeof valid === 'boolean' && !valid) {
            // 初期化処理の結果、接続拒否されたので切断
            this.disconnectChannel(id);
            return;
        }
        if (pong) {
            this.sendMessageToWs('connected', {
                id: id
            });
        }
    }
    getChannelConstructor(name) {
        switch(name){
            case 'main':
                return MainChannel;
            case 'homeTimeline':
                return HomeTimelineChannel;
            case 'localTimeline':
                return LocalTimelineChannel;
            case 'hybridTimeline':
                return HybridTimelineChannel;
            case 'globalTimeline':
                return GlobalTimelineChannel;
            case 'userList':
                return UserListChannel;
            case 'hashtag':
                return HashtagChannel;
            case 'roleTimeline':
                return RoleTimelineChannel;
            case 'antenna':
                return AntennaChannel;
            case 'channel':
                return ChannelChannel;
            case 'drive':
                return DriveChannel;
            case 'serverStats':
                return ServerStatsChannel;
            case 'queueStats':
                return QueueStatsChannel;
            case 'admin':
                return AdminChannel;
            case 'chatUser':
                return ChatUserChannel;
            case 'chatRoom':
                return ChatRoomChannel;
            case 'reversi':
                return ReversiChannel;
            case 'reversiGame':
                return ReversiGameChannel;
            default:
                throw new Error(`no such channel: ${name}`);
        }
    }
    /**
	 * チャンネルから切断
	 * @param id チャンネルコネクションID
	 */ disconnectChannel(id) {
        const channel = this.channels.get(id);
        if (channel) {
            if (channel.dispose) channel.dispose();
            this.channels.delete(id);
        }
    }
    /**
	 * チャンネルへメッセージ送信要求時
	 * @param data メッセージ
	 */ onChannelMessageRequested(data) {
        if (!isJsonObject(data)) return;
        if (typeof data.id !== 'string') return;
        if (typeof data.type !== 'string') return;
        if (typeof data.body === 'undefined') return;
        const channel = this.channels.get(data.id);
        if (channel != null && channel.onMessage != null) {
            channel.onMessage(data.type, data.body);
        }
    }
    /**
	 * ストリームが切れたとき
	 */ dispose() {
        if (this.fetchIntervalId) clearInterval(this.fetchIntervalId);
        for (const c of this.channels.values()){
            if (c.dispose) c.dispose();
        }
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", []),
    _ts_metadata("design:returntype", Promise)
], Connection.prototype, "fetch", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", []),
    _ts_metadata("design:returntype", Promise)
], Connection.prototype, "init", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof EventEmitter === "undefined" ? Object : EventEmitter,
        typeof WebSocket === "undefined" || typeof WebSocket.WebSocket === "undefined" ? Object : WebSocket.WebSocket
    ]),
    _ts_metadata("design:returntype", Promise)
], Connection.prototype, "listen", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof WebSocket === "undefined" || typeof WebSocket.RawData === "undefined" ? Object : WebSocket.RawData
    ]),
    _ts_metadata("design:returntype", Promise)
], Connection.prototype, "onWsConnectionMessage", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object
    ]),
    _ts_metadata("design:returntype", void 0)
], Connection.prototype, "onBroadcastMessage", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object
    ]),
    _ts_metadata("design:returntype", void 0)
], Connection.prototype, "onReadNotification", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object
    ]),
    _ts_metadata("design:returntype", void 0)
], Connection.prototype, "onSubscribeNote", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object
    ]),
    _ts_metadata("design:returntype", void 0)
], Connection.prototype, "onUnsubscribeNote", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], Connection.prototype, "onNoteStreamMessage", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object
    ]),
    _ts_metadata("design:returntype", void 0)
], Connection.prototype, "onChannelConnectRequested", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object
    ]),
    _ts_metadata("design:returntype", void 0)
], Connection.prototype, "onChannelDisconnectRequested", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        String,
        typeof JsonObject === "undefined" ? Object : JsonObject
    ]),
    _ts_metadata("design:returntype", void 0)
], Connection.prototype, "sendMessageToWs", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        String,
        Object,
        String,
        void 0
    ]),
    _ts_metadata("design:returntype", Promise)
], Connection.prototype, "connectChannel", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        String
    ]),
    _ts_metadata("design:returntype", typeof ChannelConstructor === "undefined" ? Object : ChannelConstructor)
], Connection.prototype, "getChannelConstructor", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        String
    ]),
    _ts_metadata("design:returntype", void 0)
], Connection.prototype, "disconnectChannel", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object
    ]),
    _ts_metadata("design:returntype", void 0)
], Connection.prototype, "onChannelMessageRequested", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", []),
    _ts_metadata("design:returntype", void 0)
], Connection.prototype, "dispose", null);
Connection = _ts_decorate([
    Injectable({
        scope: Scope.TRANSIENT
    }),
    _ts_param(5, Inject(REQUEST)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof ModuleRef === "undefined" ? Object : ModuleRef,
        typeof NotificationService === "undefined" ? Object : NotificationService,
        typeof CacheService === "undefined" ? Object : CacheService,
        typeof ChannelFollowingService === "undefined" ? Object : ChannelFollowingService,
        typeof ChannelMutingService === "undefined" ? Object : ChannelMutingService,
        typeof ConnectionRequest === "undefined" ? Object : ConnectionRequest
    ])
], Connection);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL3N0cmVhbS9Db25uZWN0aW9uLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgKiBhcyBXZWJTb2NrZXQgZnJvbSAnd3MnO1xuaW1wb3J0IHsgQ29udGV4dElkRmFjdG9yeSwgTW9kdWxlUmVmLCBSRVFVRVNUIH0gZnJvbSAnQG5lc3Rqcy9jb3JlJztcbmltcG9ydCB7IEluamVjdCwgSW5qZWN0YWJsZSwgU2NvcGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgeyBpc0pzb25PYmplY3QgfSBmcm9tICdAL21pc2MvanNvbi12YWx1ZS5qcyc7XG5pbXBvcnQgdHlwZSB7IEpzb25PYmplY3QsIEpzb25WYWx1ZSB9IGZyb20gJ0AvbWlzYy9qc29uLXZhbHVlLmpzJztcbmltcG9ydCB7IENoYW5uZWxNdXRpbmdTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL0NoYW5uZWxNdXRpbmdTZXJ2aWNlLmpzJztcbmltcG9ydCB7IENoYW5uZWxGb2xsb3dpbmdTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL0NoYW5uZWxGb2xsb3dpbmdTZXJ2aWNlLmpzJztcbmltcG9ydCB0eXBlIHsgR2xvYmFsRXZlbnRzLCBTdHJlYW1FdmVudEVtaXR0ZXIgfSBmcm9tICdAL2NvcmUvR2xvYmFsRXZlbnRTZXJ2aWNlLmpzJztcbmltcG9ydCB7IE1pRm9sbG93aW5nLCBNaVVzZXJQcm9maWxlIH0gZnJvbSAnQC9tb2RlbHMvXy5qcyc7XG5pbXBvcnQgeyBDYWNoZVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvQ2FjaGVTZXJ2aWNlLmpzJztcbmltcG9ydCB7IGJpbmRUaGlzIH0gZnJvbSAnQC9kZWNvcmF0b3JzLmpzJztcbmltcG9ydCB7IE5vdGlmaWNhdGlvblNlcnZpY2UgfSBmcm9tICdAL2NvcmUvTm90aWZpY2F0aW9uU2VydmljZS5qcyc7XG5pbXBvcnQgdHlwZSB7IE1pQWNjZXNzVG9rZW4gfSBmcm9tICdAL21vZGVscy9BY2Nlc3NUb2tlbi5qcyc7XG5pbXBvcnQgdHlwZSB7IE1pVXNlciB9IGZyb20gJ0AvbW9kZWxzL1VzZXIuanMnO1xuaW1wb3J0IHsgTWFpbkNoYW5uZWwgfSBmcm9tICdAL3NlcnZlci9hcGkvc3RyZWFtL2NoYW5uZWxzL21haW4uanMnO1xuaW1wb3J0IHsgSG9tZVRpbWVsaW5lQ2hhbm5lbCB9IGZyb20gJ0Avc2VydmVyL2FwaS9zdHJlYW0vY2hhbm5lbHMvaG9tZS10aW1lbGluZS5qcyc7XG5pbXBvcnQgeyBMb2NhbFRpbWVsaW5lQ2hhbm5lbCB9IGZyb20gJ0Avc2VydmVyL2FwaS9zdHJlYW0vY2hhbm5lbHMvbG9jYWwtdGltZWxpbmUuanMnO1xuaW1wb3J0IHsgSHlicmlkVGltZWxpbmVDaGFubmVsIH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL3N0cmVhbS9jaGFubmVscy9oeWJyaWQtdGltZWxpbmUuanMnO1xuaW1wb3J0IHsgR2xvYmFsVGltZWxpbmVDaGFubmVsIH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL3N0cmVhbS9jaGFubmVscy9nbG9iYWwtdGltZWxpbmUuanMnO1xuaW1wb3J0IHsgVXNlckxpc3RDaGFubmVsIH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL3N0cmVhbS9jaGFubmVscy91c2VyLWxpc3QuanMnO1xuaW1wb3J0IHsgSGFzaHRhZ0NoYW5uZWwgfSBmcm9tICdAL3NlcnZlci9hcGkvc3RyZWFtL2NoYW5uZWxzL2hhc2h0YWcuanMnO1xuaW1wb3J0IHsgUm9sZVRpbWVsaW5lQ2hhbm5lbCB9IGZyb20gJ0Avc2VydmVyL2FwaS9zdHJlYW0vY2hhbm5lbHMvcm9sZS10aW1lbGluZS5qcyc7XG5pbXBvcnQgeyBBbnRlbm5hQ2hhbm5lbCB9IGZyb20gJ0Avc2VydmVyL2FwaS9zdHJlYW0vY2hhbm5lbHMvYW50ZW5uYS5qcyc7XG5pbXBvcnQgeyBDaGFubmVsQ2hhbm5lbCB9IGZyb20gJ0Avc2VydmVyL2FwaS9zdHJlYW0vY2hhbm5lbHMvY2hhbm5lbC5qcyc7XG5pbXBvcnQgeyBEcml2ZUNoYW5uZWwgfSBmcm9tICdAL3NlcnZlci9hcGkvc3RyZWFtL2NoYW5uZWxzL2RyaXZlLmpzJztcbmltcG9ydCB7IFNlcnZlclN0YXRzQ2hhbm5lbCB9IGZyb20gJ0Avc2VydmVyL2FwaS9zdHJlYW0vY2hhbm5lbHMvc2VydmVyLXN0YXRzLmpzJztcbmltcG9ydCB7IFF1ZXVlU3RhdHNDaGFubmVsIH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL3N0cmVhbS9jaGFubmVscy9xdWV1ZS1zdGF0cy5qcyc7XG5pbXBvcnQgeyBBZG1pbkNoYW5uZWwgfSBmcm9tICdAL3NlcnZlci9hcGkvc3RyZWFtL2NoYW5uZWxzL2FkbWluLmpzJztcbmltcG9ydCB7IENoYXRVc2VyQ2hhbm5lbCB9IGZyb20gJ0Avc2VydmVyL2FwaS9zdHJlYW0vY2hhbm5lbHMvY2hhdC11c2VyLmpzJztcbmltcG9ydCB7IENoYXRSb29tQ2hhbm5lbCB9IGZyb20gJ0Avc2VydmVyL2FwaS9zdHJlYW0vY2hhbm5lbHMvY2hhdC1yb29tLmpzJztcbmltcG9ydCB7IFJldmVyc2lDaGFubmVsIH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL3N0cmVhbS9jaGFubmVscy9yZXZlcnNpLmpzJztcbmltcG9ydCB7IFJldmVyc2lHYW1lQ2hhbm5lbCB9IGZyb20gJ0Avc2VydmVyL2FwaS9zdHJlYW0vY2hhbm5lbHMvcmV2ZXJzaS1nYW1lLmpzJztcbmltcG9ydCB0eXBlIHsgQ2hhbm5lbFJlcXVlc3QgfSBmcm9tICcuL2NoYW5uZWwuanMnO1xuaW1wb3J0IHR5cGUgeyBDaGFubmVsQ29uc3RydWN0b3IgfSBmcm9tICcuL2NoYW5uZWwuanMnO1xuaW1wb3J0IHR5cGUgQ2hhbm5lbCBmcm9tICcuL2NoYW5uZWwuanMnO1xuaW1wb3J0IHR5cGUgeyBFdmVudEVtaXR0ZXIgfSBmcm9tICdldmVudHMnO1xuXG5jb25zdCBNQVhfQ0hBTk5FTFNfUEVSX0NPTk5FQ1RJT04gPSAzMjtcblxuLyoqXG4gKiBNYWluIHN0cmVhbSBjb25uZWN0aW9uXG4gKi9cblxuQEluamVjdGFibGUoeyBzY29wZTogU2NvcGUuVFJBTlNJRU5UIH0pXG5leHBvcnQgZGVmYXVsdCBjbGFzcyBDb25uZWN0aW9uIHtcblx0cHVibGljIHVzZXI/OiBNaVVzZXI7XG5cdHB1YmxpYyB0b2tlbj86IE1pQWNjZXNzVG9rZW47XG5cdHByaXZhdGUgd3NDb25uZWN0aW9uOiBXZWJTb2NrZXQuV2ViU29ja2V0O1xuXHRwdWJsaWMgc3Vic2NyaWJlcjogU3RyZWFtRXZlbnRFbWl0dGVyO1xuXHRwcml2YXRlIGNoYW5uZWxzOiBNYXA8c3RyaW5nLCBDaGFubmVsPiA9IG5ldyBNYXAoKTtcblx0cHJpdmF0ZSBzdWJzY3JpYmluZ05vdGVzOiBQYXJ0aWFsPFJlY29yZDxzdHJpbmcsIG51bWJlcj4+ID0ge307XG5cdHB1YmxpYyB1c2VyUHJvZmlsZTogTWlVc2VyUHJvZmlsZSB8IG51bGwgPSBudWxsO1xuXHRwdWJsaWMgZm9sbG93aW5nOiBSZWNvcmQ8c3RyaW5nLCBQaWNrPE1pRm9sbG93aW5nLCAnd2l0aFJlcGxpZXMnPiB8IHVuZGVmaW5lZD4gPSB7fTtcblx0cHVibGljIGZvbGxvd2luZ0NoYW5uZWxzOiBTZXQ8c3RyaW5nPiA9IG5ldyBTZXQoKTtcblx0cHVibGljIG11dGluZ0NoYW5uZWxzOiBTZXQ8c3RyaW5nPiA9IG5ldyBTZXQoKTtcblx0cHVibGljIHVzZXJJZHNXaG9NZU11dGluZzogU2V0PHN0cmluZz4gPSBuZXcgU2V0KCk7XG5cdHB1YmxpYyB1c2VySWRzV2hvQmxvY2tpbmdNZTogU2V0PHN0cmluZz4gPSBuZXcgU2V0KCk7XG5cdHB1YmxpYyB1c2VySWRzV2hvTWVNdXRpbmdSZW5vdGVzOiBTZXQ8c3RyaW5nPiA9IG5ldyBTZXQoKTtcblx0cHVibGljIHVzZXJNdXRlZEluc3RhbmNlczogU2V0PHN0cmluZz4gPSBuZXcgU2V0KCk7XG5cdHByaXZhdGUgZmV0Y2hJbnRlcnZhbElkOiBOb2RlSlMuVGltZW91dCB8IG51bGwgPSBudWxsO1xuXG5cdGNvbnN0cnVjdG9yKFxuXHRcdHByaXZhdGUgbW9kdWxlUmVmOiBNb2R1bGVSZWYsXG5cdFx0cHJpdmF0ZSBub3RpZmljYXRpb25TZXJ2aWNlOiBOb3RpZmljYXRpb25TZXJ2aWNlLFxuXHRcdHByaXZhdGUgY2FjaGVTZXJ2aWNlOiBDYWNoZVNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBjaGFubmVsRm9sbG93aW5nU2VydmljZTogQ2hhbm5lbEZvbGxvd2luZ1NlcnZpY2UsXG5cdFx0cHJpdmF0ZSBjaGFubmVsTXV0aW5nU2VydmljZTogQ2hhbm5lbE11dGluZ1NlcnZpY2UsXG5cdFx0QEluamVjdChSRVFVRVNUKVxuXHRcdHJlcXVlc3Q6IENvbm5lY3Rpb25SZXF1ZXN0LFxuXHQpIHtcblx0XHRpZiAocmVxdWVzdC51c2VyKSB0aGlzLnVzZXIgPSByZXF1ZXN0LnVzZXI7XG5cdFx0aWYgKHJlcXVlc3QudG9rZW4pIHRoaXMudG9rZW4gPSByZXF1ZXN0LnRva2VuO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyBmZXRjaCgpIHtcblx0XHRpZiAodGhpcy51c2VyID09IG51bGwpIHJldHVybjtcblx0XHRjb25zdCBbXG5cdFx0XHR1c2VyUHJvZmlsZSxcblx0XHRcdGZvbGxvd2luZyxcblx0XHRcdGZvbGxvd2luZ0NoYW5uZWxzLFxuXHRcdFx0bXV0aW5nQ2hhbm5lbHMsXG5cdFx0XHR1c2VySWRzV2hvTWVNdXRpbmcsXG5cdFx0XHR1c2VySWRzV2hvQmxvY2tpbmdNZSxcblx0XHRcdHVzZXJJZHNXaG9NZU11dGluZ1Jlbm90ZXMsXG5cdFx0XSA9IGF3YWl0IFByb21pc2UuYWxsKFtcblx0XHRcdHRoaXMuY2FjaGVTZXJ2aWNlLnVzZXJQcm9maWxlQ2FjaGUuZmV0Y2godGhpcy51c2VyLmlkKSxcblx0XHRcdHRoaXMuY2FjaGVTZXJ2aWNlLnVzZXJGb2xsb3dpbmdzQ2FjaGUuZmV0Y2godGhpcy51c2VyLmlkKSxcblx0XHRcdHRoaXMuY2hhbm5lbEZvbGxvd2luZ1NlcnZpY2UudXNlckZvbGxvd2luZ0NoYW5uZWxzQ2FjaGUuZmV0Y2godGhpcy51c2VyLmlkKSxcblx0XHRcdHRoaXMuY2hhbm5lbE11dGluZ1NlcnZpY2UubXV0aW5nQ2hhbm5lbHNDYWNoZS5mZXRjaCh0aGlzLnVzZXIuaWQpLFxuXHRcdFx0dGhpcy5jYWNoZVNlcnZpY2UudXNlck11dGluZ3NDYWNoZS5mZXRjaCh0aGlzLnVzZXIuaWQpLFxuXHRcdFx0dGhpcy5jYWNoZVNlcnZpY2UudXNlckJsb2NrZWRDYWNoZS5mZXRjaCh0aGlzLnVzZXIuaWQpLFxuXHRcdFx0dGhpcy5jYWNoZVNlcnZpY2UucmVub3RlTXV0aW5nc0NhY2hlLmZldGNoKHRoaXMudXNlci5pZCksXG5cdFx0XSk7XG5cdFx0dGhpcy51c2VyUHJvZmlsZSA9IHVzZXJQcm9maWxlO1xuXHRcdHRoaXMuZm9sbG93aW5nID0gZm9sbG93aW5nO1xuXHRcdHRoaXMuZm9sbG93aW5nQ2hhbm5lbHMgPSBmb2xsb3dpbmdDaGFubmVscztcblx0XHR0aGlzLm11dGluZ0NoYW5uZWxzID0gbXV0aW5nQ2hhbm5lbHM7XG5cdFx0dGhpcy51c2VySWRzV2hvTWVNdXRpbmcgPSB1c2VySWRzV2hvTWVNdXRpbmc7XG5cdFx0dGhpcy51c2VySWRzV2hvQmxvY2tpbmdNZSA9IHVzZXJJZHNXaG9CbG9ja2luZ01lO1xuXHRcdHRoaXMudXNlcklkc1dob01lTXV0aW5nUmVub3RlcyA9IHVzZXJJZHNXaG9NZU11dGluZ1Jlbm90ZXM7XG5cdFx0dGhpcy51c2VyTXV0ZWRJbnN0YW5jZXMgPSBuZXcgU2V0KHVzZXJQcm9maWxlLm11dGVkSW5zdGFuY2VzKTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgaW5pdCgpIHtcblx0XHRpZiAodGhpcy51c2VyICE9IG51bGwpIHtcblx0XHRcdGF3YWl0IHRoaXMuZmV0Y2goKTtcblxuXHRcdFx0aWYgKCF0aGlzLmZldGNoSW50ZXJ2YWxJZCkge1xuXHRcdFx0XHR0aGlzLmZldGNoSW50ZXJ2YWxJZCA9IHNldEludGVydmFsKHRoaXMuZmV0Y2gsIDEwMDAgKiAxMCk7XG5cdFx0XHR9XG5cdFx0fVxuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyBsaXN0ZW4oc3Vic2NyaWJlcjogRXZlbnRFbWl0dGVyLCB3c0Nvbm5lY3Rpb246IFdlYlNvY2tldC5XZWJTb2NrZXQpIHtcblx0XHR0aGlzLnN1YnNjcmliZXIgPSBzdWJzY3JpYmVyO1xuXG5cdFx0dGhpcy53c0Nvbm5lY3Rpb24gPSB3c0Nvbm5lY3Rpb247XG5cdFx0dGhpcy53c0Nvbm5lY3Rpb24ub24oJ21lc3NhZ2UnLCB0aGlzLm9uV3NDb25uZWN0aW9uTWVzc2FnZSk7XG5cblx0XHR0aGlzLnN1YnNjcmliZXIub24oJ2Jyb2FkY2FzdCcsIGRhdGEgPT4ge1xuXHRcdFx0dGhpcy5vbkJyb2FkY2FzdE1lc3NhZ2UoZGF0YSk7XG5cdFx0fSk7XG5cdH1cblxuXHQvKipcblx0ICog44Kv44Op44Kk44Ki44Oz44OI44GL44KJ44Oh44OD44K744O844K45Y+X5L+h5pmCXG5cdCAqL1xuXHRAYmluZFRoaXNcblx0cHJpdmF0ZSBhc3luYyBvbldzQ29ubmVjdGlvbk1lc3NhZ2UoZGF0YTogV2ViU29ja2V0LlJhd0RhdGEpIHtcblx0XHRsZXQgb2JqOiBKc29uT2JqZWN0O1xuXG5cdFx0dHJ5IHtcblx0XHRcdG9iaiA9IEpTT04ucGFyc2UoZGF0YS50b1N0cmluZygpKTtcblx0XHR9IGNhdGNoIChfKSB7XG5cdFx0XHRyZXR1cm47XG5cdFx0fVxuXG5cdFx0Y29uc3QgeyB0eXBlLCBib2R5IH0gPSBvYmo7XG5cblx0XHRzd2l0Y2ggKHR5cGUpIHtcblx0XHRcdGNhc2UgJ3JlYWROb3RpZmljYXRpb24nOiB0aGlzLm9uUmVhZE5vdGlmaWNhdGlvbihib2R5KTsgYnJlYWs7XG5cdFx0XHRjYXNlICdzdWJOb3RlJzogdGhpcy5vblN1YnNjcmliZU5vdGUoYm9keSk7IGJyZWFrO1xuXHRcdFx0Y2FzZSAncyc6IHRoaXMub25TdWJzY3JpYmVOb3RlKGJvZHkpOyBicmVhazsgLy8gYWxpYXNcblx0XHRcdGNhc2UgJ3NyJzogdGhpcy5vblN1YnNjcmliZU5vdGUoYm9keSk7IGJyZWFrO1xuXHRcdFx0Y2FzZSAndW5zdWJOb3RlJzogdGhpcy5vblVuc3Vic2NyaWJlTm90ZShib2R5KTsgYnJlYWs7XG5cdFx0XHRjYXNlICd1bic6IHRoaXMub25VbnN1YnNjcmliZU5vdGUoYm9keSk7IGJyZWFrOyAvLyBhbGlhc1xuXHRcdFx0Y2FzZSAnY29ubmVjdCc6IHRoaXMub25DaGFubmVsQ29ubmVjdFJlcXVlc3RlZChib2R5KTsgYnJlYWs7XG5cdFx0XHRjYXNlICdkaXNjb25uZWN0JzogdGhpcy5vbkNoYW5uZWxEaXNjb25uZWN0UmVxdWVzdGVkKGJvZHkpOyBicmVhaztcblx0XHRcdGNhc2UgJ2NoYW5uZWwnOiB0aGlzLm9uQ2hhbm5lbE1lc3NhZ2VSZXF1ZXN0ZWQoYm9keSk7IGJyZWFrO1xuXHRcdFx0Y2FzZSAnY2gnOiB0aGlzLm9uQ2hhbm5lbE1lc3NhZ2VSZXF1ZXN0ZWQoYm9keSk7IGJyZWFrOyAvLyBhbGlhc1xuXHRcdH1cblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwcml2YXRlIG9uQnJvYWRjYXN0TWVzc2FnZShkYXRhOiBHbG9iYWxFdmVudHNbJ2Jyb2FkY2FzdCddWydwYXlsb2FkJ10pIHtcblx0XHR0aGlzLnNlbmRNZXNzYWdlVG9XcyhkYXRhLnR5cGUsIGRhdGEuYm9keSk7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHJpdmF0ZSBvblJlYWROb3RpZmljYXRpb24ocGF5bG9hZDogSnNvblZhbHVlIHwgdW5kZWZpbmVkKSB7XG5cdFx0dGhpcy5ub3RpZmljYXRpb25TZXJ2aWNlLnJlYWRBbGxOb3RpZmljYXRpb24odGhpcy51c2VyIS5pZCk7XG5cdH1cblxuXHQvKipcblx0ICog5oqV56i/6LO86Kqt6KaB5rGC5pmCXG5cdCAqL1xuXHRAYmluZFRoaXNcblx0cHJpdmF0ZSBvblN1YnNjcmliZU5vdGUocGF5bG9hZDogSnNvblZhbHVlIHwgdW5kZWZpbmVkKSB7XG5cdFx0aWYgKCFpc0pzb25PYmplY3QocGF5bG9hZCkpIHJldHVybjtcblx0XHRpZiAoIXBheWxvYWQuaWQgfHwgdHlwZW9mIHBheWxvYWQuaWQgIT09ICdzdHJpbmcnKSByZXR1cm47XG5cblx0XHRjb25zdCBjdXJyZW50ID0gdGhpcy5zdWJzY3JpYmluZ05vdGVzW3BheWxvYWQuaWRdID8/IDA7XG5cdFx0Y29uc3QgdXBkYXRlZCA9IGN1cnJlbnQgKyAxO1xuXHRcdHRoaXMuc3Vic2NyaWJpbmdOb3Rlc1twYXlsb2FkLmlkXSA9IHVwZGF0ZWQ7XG5cblx0XHRpZiAodXBkYXRlZCA9PT0gMSkge1xuXHRcdFx0dGhpcy5zdWJzY3JpYmVyLm9uKGBub3RlU3RyZWFtOiR7cGF5bG9hZC5pZH1gLCB0aGlzLm9uTm90ZVN0cmVhbU1lc3NhZ2UpO1xuXHRcdH1cblx0fVxuXG5cdC8qKlxuXHQgKiDmipXnqL/os7zoqq3op6PpmaTopoHmsYLmmYJcblx0ICovXG5cdEBiaW5kVGhpc1xuXHRwcml2YXRlIG9uVW5zdWJzY3JpYmVOb3RlKHBheWxvYWQ6IEpzb25WYWx1ZSB8IHVuZGVmaW5lZCkge1xuXHRcdGlmICghaXNKc29uT2JqZWN0KHBheWxvYWQpKSByZXR1cm47XG5cdFx0aWYgKCFwYXlsb2FkLmlkIHx8IHR5cGVvZiBwYXlsb2FkLmlkICE9PSAnc3RyaW5nJykgcmV0dXJuO1xuXG5cdFx0Y29uc3QgY3VycmVudCA9IHRoaXMuc3Vic2NyaWJpbmdOb3Rlc1twYXlsb2FkLmlkXTtcblx0XHRpZiAoY3VycmVudCA9PSBudWxsKSByZXR1cm47XG5cdFx0Y29uc3QgdXBkYXRlZCA9IGN1cnJlbnQgLSAxO1xuXHRcdHRoaXMuc3Vic2NyaWJpbmdOb3Rlc1twYXlsb2FkLmlkXSA9IHVwZGF0ZWQ7XG5cdFx0aWYgKHVwZGF0ZWQgPD0gMCkge1xuXHRcdFx0ZGVsZXRlIHRoaXMuc3Vic2NyaWJpbmdOb3Rlc1twYXlsb2FkLmlkXTtcblx0XHRcdHRoaXMuc3Vic2NyaWJlci5vZmYoYG5vdGVTdHJlYW06JHtwYXlsb2FkLmlkfWAsIHRoaXMub25Ob3RlU3RyZWFtTWVzc2FnZSk7XG5cdFx0fVxuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHByaXZhdGUgYXN5bmMgb25Ob3RlU3RyZWFtTWVzc2FnZShkYXRhOiBHbG9iYWxFdmVudHNbJ25vdGUnXVsncGF5bG9hZCddKSB7XG5cdFx0Ly8g6Ieq5YiG6Ieq6Lqr44Gn44Gv44Gq44GE44GL44GkXG5cdFx0aWYgKGRhdGEuYm9keS51c2VySWQgIT09IHRoaXMudXNlcj8uaWQpIHtcblx0XHRcdC8vIOWFrOmWi+evhOWbsuOBjOaMh+WQjeOBp+iHquWIhuOBjOWQq+OBvuOCjOOBpuOBquOBhFxuXHRcdFx0aWYgKGRhdGEuYm9keS52aXNpYmlsaXR5ID09PSAnc3BlY2lmaWVkJyAmJiAodGhpcy51c2VyID09IG51bGwgfHwgIWRhdGEuYm9keS52aXNpYmxlVXNlcklkcy5pbmNsdWRlcyh0aGlzLnVzZXIuaWQpKSkge1xuXHRcdFx0XHRyZXR1cm47XG5cdFx0XHR9XG5cblx0XHRcdC8vIOWFrOmWi+evhOWbsuOBjOODleOCqeODreODr+ODvOOBp+iHquWIhuOBjOODleOCqeODreODr+ODvOOBp+OBquOBhFxuXHRcdFx0aWYgKGRhdGEuYm9keS52aXNpYmlsaXR5ID09PSAnZm9sbG93ZXJzJyAmJiAhT2JqZWN0Lmhhc093bih0aGlzLmZvbGxvd2luZywgZGF0YS5ib2R5LnVzZXJJZCkpIHtcblx0XHRcdFx0cmV0dXJuO1xuXHRcdFx0fVxuXHRcdH1cblxuXHRcdHRoaXMuc2VuZE1lc3NhZ2VUb1dzKCdub3RlVXBkYXRlZCcsIHtcblx0XHRcdGlkOiBkYXRhLmJvZHkuaWQsXG5cdFx0XHR0eXBlOiBkYXRhLnR5cGUsXG5cdFx0XHRib2R5OiBkYXRhLmJvZHkuYm9keSxcblx0XHR9KTtcblx0fVxuXG5cdC8qKlxuXHQgKiDjg4Hjg6Pjg7Pjg43jg6vmjqXntpropoHmsYLmmYJcblx0ICovXG5cdEBiaW5kVGhpc1xuXHRwcml2YXRlIG9uQ2hhbm5lbENvbm5lY3RSZXF1ZXN0ZWQocGF5bG9hZDogSnNvblZhbHVlIHwgdW5kZWZpbmVkKSB7XG5cdFx0aWYgKCFpc0pzb25PYmplY3QocGF5bG9hZCkpIHJldHVybjtcblx0XHRjb25zdCB7IGNoYW5uZWwsIGlkLCBwYXJhbXMsIHBvbmcgfSA9IHBheWxvYWQ7XG5cdFx0aWYgKHR5cGVvZiBpZCAhPT0gJ3N0cmluZycpIHJldHVybjtcblx0XHRpZiAodHlwZW9mIGNoYW5uZWwgIT09ICdzdHJpbmcnKSByZXR1cm47XG5cdFx0aWYgKHR5cGVvZiBwb25nICE9PSAnYm9vbGVhbicgJiYgdHlwZW9mIHBvbmcgIT09ICd1bmRlZmluZWQnICYmIHBvbmcgIT09IG51bGwpIHJldHVybjtcblx0XHRpZiAodHlwZW9mIHBhcmFtcyAhPT0gJ3VuZGVmaW5lZCcgJiYgIWlzSnNvbk9iamVjdChwYXJhbXMpKSByZXR1cm47XG5cdFx0dGhpcy5jb25uZWN0Q2hhbm5lbChpZCwgcGFyYW1zLCBjaGFubmVsLCBwb25nID8/IHVuZGVmaW5lZCk7XG5cdH1cblxuXHQvKipcblx0ICog44OB44Oj44Oz44ON44Or5YiH5pat6KaB5rGC5pmCXG5cdCAqL1xuXHRAYmluZFRoaXNcblx0cHJpdmF0ZSBvbkNoYW5uZWxEaXNjb25uZWN0UmVxdWVzdGVkKHBheWxvYWQ6IEpzb25WYWx1ZSB8IHVuZGVmaW5lZCkge1xuXHRcdGlmICghaXNKc29uT2JqZWN0KHBheWxvYWQpKSByZXR1cm47XG5cdFx0Y29uc3QgeyBpZCB9ID0gcGF5bG9hZDtcblx0XHRpZiAodHlwZW9mIGlkICE9PSAnc3RyaW5nJykgcmV0dXJuO1xuXHRcdHRoaXMuZGlzY29ubmVjdENoYW5uZWwoaWQpO1xuXHR9XG5cblx0LyoqXG5cdCAqIOOCr+ODqeOCpOOCouODs+ODiOOBq+ODoeODg+OCu+ODvOOCuOmAgeS/oVxuXHQgKi9cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBzZW5kTWVzc2FnZVRvV3ModHlwZTogc3RyaW5nLCBwYXlsb2FkOiBKc29uT2JqZWN0KSB7XG5cdFx0dGhpcy53c0Nvbm5lY3Rpb24uc2VuZChKU09OLnN0cmluZ2lmeSh7XG5cdFx0XHR0eXBlOiB0eXBlLFxuXHRcdFx0Ym9keTogcGF5bG9hZCxcblx0XHR9KSk7XG5cdH1cblxuXHQvKipcblx0ICog44OB44Oj44Oz44ON44Or44Gr5o6l57aaXG5cdCAqL1xuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIGNvbm5lY3RDaGFubmVsKGlkOiBzdHJpbmcsIHBhcmFtczogSnNvbk9iamVjdCB8IHVuZGVmaW5lZCwgY2hhbm5lbDogc3RyaW5nLCBwb25nID0gZmFsc2UpIHtcblx0XHRpZiAodGhpcy5jaGFubmVscy5oYXMoaWQpKSB7XG5cdFx0XHR0aGlzLmRpc2Nvbm5lY3RDaGFubmVsKGlkKTtcblx0XHR9XG5cblx0XHRpZiAodGhpcy5jaGFubmVscy5zaXplID49IE1BWF9DSEFOTkVMU19QRVJfQ09OTkVDVElPTikge1xuXHRcdFx0cmV0dXJuO1xuXHRcdH1cblxuXHRcdGNvbnN0IGNoYW5uZWxDb25zdHJ1Y3RvciA9IHRoaXMuZ2V0Q2hhbm5lbENvbnN0cnVjdG9yKGNoYW5uZWwpO1xuXG5cdFx0aWYgKGNoYW5uZWxDb25zdHJ1Y3Rvci5yZXF1aXJlQ3JlZGVudGlhbCAmJiB0aGlzLnVzZXIgPT0gbnVsbCkge1xuXHRcdFx0cmV0dXJuO1xuXHRcdH1cblxuXHRcdGlmICh0aGlzLnRva2VuICYmICgoY2hhbm5lbENvbnN0cnVjdG9yLmtpbmQgJiYgIXRoaXMudG9rZW4ucGVybWlzc2lvbi5zb21lKHAgPT4gcCA9PT0gY2hhbm5lbENvbnN0cnVjdG9yLmtpbmQpKVxuXHRcdFx0fHwgKCFjaGFubmVsQ29uc3RydWN0b3Iua2luZCAmJiBjaGFubmVsQ29uc3RydWN0b3IucmVxdWlyZUNyZWRlbnRpYWwpKSkge1xuXHRcdFx0cmV0dXJuO1xuXHRcdH1cblxuXHRcdC8vIOWFseacieWPr+iDveODgeODo+ODs+ODjeODq+OBq+aOpee2muOBl+OCiOOBhuOBqOOBl+OBpuOBhOOBpuOAgeOBi+OBpOOBneOBruODgeODo+ODs+ODjeODq+OBq+aXouOBq+aOpee2muOBl+OBpuOBhOOBn+OCieeEoeaEj+WRs+OBquOBruOBp+eEoeimllxuXHRcdGlmIChjaGFubmVsQ29uc3RydWN0b3Iuc2hvdWxkU2hhcmUpIHtcblx0XHRcdGZvciAoY29uc3QgYyBvZiB0aGlzLmNoYW5uZWxzLnZhbHVlcygpKSB7XG5cdFx0XHRcdGlmIChjLmNoTmFtZSA9PT0gY2hhbm5lbCkge1xuXHRcdFx0XHRcdHJldHVybjtcblx0XHRcdFx0fVxuXHRcdFx0fVxuXHRcdH1cblxuXHRcdGNvbnN0IGNvbnRleHRJZCA9IENvbnRleHRJZEZhY3RvcnkuY3JlYXRlKCk7XG5cdFx0dGhpcy5tb2R1bGVSZWYucmVnaXN0ZXJSZXF1ZXN0QnlDb250ZXh0SWQ8Q2hhbm5lbFJlcXVlc3Q+KHtcblx0XHRcdGlkOiBpZCxcblx0XHRcdGNvbm5lY3Rpb246IHRoaXMsXG5cdFx0fSwgY29udGV4dElkKTtcblx0XHRjb25zdCBjaDogQ2hhbm5lbCA9IGF3YWl0IHRoaXMubW9kdWxlUmVmLmNyZWF0ZTxDaGFubmVsPihjaGFubmVsQ29uc3RydWN0b3IsIGNvbnRleHRJZCk7XG5cblx0XHR0aGlzLmNoYW5uZWxzLnNldChjaC5pZCwgY2gpO1xuXHRcdGNvbnN0IHZhbGlkID0gYXdhaXQgY2guaW5pdChwYXJhbXMgPz8ge30pO1xuXHRcdGlmICh0eXBlb2YgdmFsaWQgPT09ICdib29sZWFuJyAmJiAhdmFsaWQpIHtcblx0XHRcdC8vIOWIneacn+WMluWHpueQhuOBrue1kOaenOOAgeaOpee2muaLkuWQpuOBleOCjOOBn+OBruOBp+WIh+aWrVxuXHRcdFx0dGhpcy5kaXNjb25uZWN0Q2hhbm5lbChpZCk7XG5cdFx0XHRyZXR1cm47XG5cdFx0fVxuXG5cdFx0aWYgKHBvbmcpIHtcblx0XHRcdHRoaXMuc2VuZE1lc3NhZ2VUb1dzKCdjb25uZWN0ZWQnLCB7XG5cdFx0XHRcdGlkOiBpZCxcblx0XHRcdH0pO1xuXHRcdH1cblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgZ2V0Q2hhbm5lbENvbnN0cnVjdG9yKG5hbWU6IHN0cmluZyk6IENoYW5uZWxDb25zdHJ1Y3Rvcjxib29sZWFuPiB7XG5cdFx0c3dpdGNoIChuYW1lKSB7XG5cdFx0XHRjYXNlICdtYWluJzogcmV0dXJuIE1haW5DaGFubmVsO1xuXHRcdFx0Y2FzZSAnaG9tZVRpbWVsaW5lJzogcmV0dXJuIEhvbWVUaW1lbGluZUNoYW5uZWw7XG5cdFx0XHRjYXNlICdsb2NhbFRpbWVsaW5lJzogcmV0dXJuIExvY2FsVGltZWxpbmVDaGFubmVsO1xuXHRcdFx0Y2FzZSAnaHlicmlkVGltZWxpbmUnOiByZXR1cm4gSHlicmlkVGltZWxpbmVDaGFubmVsO1xuXHRcdFx0Y2FzZSAnZ2xvYmFsVGltZWxpbmUnOiByZXR1cm4gR2xvYmFsVGltZWxpbmVDaGFubmVsO1xuXHRcdFx0Y2FzZSAndXNlckxpc3QnOiByZXR1cm4gVXNlckxpc3RDaGFubmVsO1xuXHRcdFx0Y2FzZSAnaGFzaHRhZyc6IHJldHVybiBIYXNodGFnQ2hhbm5lbDtcblx0XHRcdGNhc2UgJ3JvbGVUaW1lbGluZSc6IHJldHVybiBSb2xlVGltZWxpbmVDaGFubmVsO1xuXHRcdFx0Y2FzZSAnYW50ZW5uYSc6IHJldHVybiBBbnRlbm5hQ2hhbm5lbDtcblx0XHRcdGNhc2UgJ2NoYW5uZWwnOiByZXR1cm4gQ2hhbm5lbENoYW5uZWw7XG5cdFx0XHRjYXNlICdkcml2ZSc6IHJldHVybiBEcml2ZUNoYW5uZWw7XG5cdFx0XHRjYXNlICdzZXJ2ZXJTdGF0cyc6IHJldHVybiBTZXJ2ZXJTdGF0c0NoYW5uZWw7XG5cdFx0XHRjYXNlICdxdWV1ZVN0YXRzJzogcmV0dXJuIFF1ZXVlU3RhdHNDaGFubmVsO1xuXHRcdFx0Y2FzZSAnYWRtaW4nOiByZXR1cm4gQWRtaW5DaGFubmVsO1xuXHRcdFx0Y2FzZSAnY2hhdFVzZXInOiByZXR1cm4gQ2hhdFVzZXJDaGFubmVsO1xuXHRcdFx0Y2FzZSAnY2hhdFJvb20nOiByZXR1cm4gQ2hhdFJvb21DaGFubmVsO1xuXHRcdFx0Y2FzZSAncmV2ZXJzaSc6IHJldHVybiBSZXZlcnNpQ2hhbm5lbDtcblx0XHRcdGNhc2UgJ3JldmVyc2lHYW1lJzogcmV0dXJuIFJldmVyc2lHYW1lQ2hhbm5lbDtcblxuXHRcdFx0ZGVmYXVsdDpcblx0XHRcdFx0dGhyb3cgbmV3IEVycm9yKGBubyBzdWNoIGNoYW5uZWw6ICR7bmFtZX1gKTtcblx0XHR9XG5cdH1cblxuXHQvKipcblx0ICog44OB44Oj44Oz44ON44Or44GL44KJ5YiH5patXG5cdCAqIEBwYXJhbSBpZCDjg4Hjg6Pjg7Pjg43jg6vjgrPjg43jgq/jgrfjg6fjg7NJRFxuXHQgKi9cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBkaXNjb25uZWN0Q2hhbm5lbChpZDogc3RyaW5nKSB7XG5cdFx0Y29uc3QgY2hhbm5lbCA9IHRoaXMuY2hhbm5lbHMuZ2V0KGlkKTtcblxuXHRcdGlmIChjaGFubmVsKSB7XG5cdFx0XHRpZiAoY2hhbm5lbC5kaXNwb3NlKSBjaGFubmVsLmRpc3Bvc2UoKTtcblx0XHRcdHRoaXMuY2hhbm5lbHMuZGVsZXRlKGlkKTtcblx0XHR9XG5cdH1cblxuXHQvKipcblx0ICog44OB44Oj44Oz44ON44Or44G444Oh44OD44K744O844K46YCB5L+h6KaB5rGC5pmCXG5cdCAqIEBwYXJhbSBkYXRhIOODoeODg+OCu+ODvOOCuFxuXHQgKi9cblx0QGJpbmRUaGlzXG5cdHByaXZhdGUgb25DaGFubmVsTWVzc2FnZVJlcXVlc3RlZChkYXRhOiBKc29uVmFsdWUgfCB1bmRlZmluZWQpIHtcblx0XHRpZiAoIWlzSnNvbk9iamVjdChkYXRhKSkgcmV0dXJuO1xuXHRcdGlmICh0eXBlb2YgZGF0YS5pZCAhPT0gJ3N0cmluZycpIHJldHVybjtcblx0XHRpZiAodHlwZW9mIGRhdGEudHlwZSAhPT0gJ3N0cmluZycpIHJldHVybjtcblx0XHRpZiAodHlwZW9mIGRhdGEuYm9keSA9PT0gJ3VuZGVmaW5lZCcpIHJldHVybjtcblxuXHRcdGNvbnN0IGNoYW5uZWwgPSB0aGlzLmNoYW5uZWxzLmdldChkYXRhLmlkKTtcblx0XHRpZiAoY2hhbm5lbCAhPSBudWxsICYmIGNoYW5uZWwub25NZXNzYWdlICE9IG51bGwpIHtcblx0XHRcdGNoYW5uZWwub25NZXNzYWdlKGRhdGEudHlwZSwgZGF0YS5ib2R5KTtcblx0XHR9XG5cdH1cblxuXHQvKipcblx0ICog44K544OI44Oq44O844Og44GM5YiH44KM44Gf44Go44GNXG5cdCAqL1xuXHRAYmluZFRoaXNcblx0cHVibGljIGRpc3Bvc2UoKSB7XG5cdFx0aWYgKHRoaXMuZmV0Y2hJbnRlcnZhbElkKSBjbGVhckludGVydmFsKHRoaXMuZmV0Y2hJbnRlcnZhbElkKTtcblx0XHRmb3IgKGNvbnN0IGMgb2YgdGhpcy5jaGFubmVscy52YWx1ZXMoKSkge1xuXHRcdFx0aWYgKGMuZGlzcG9zZSkgYy5kaXNwb3NlKCk7XG5cdFx0fVxuXHR9XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgQ29ubmVjdGlvblJlcXVlc3Qge1xuXHR1c2VyOiBNaVVzZXIgfCBudWxsIHwgdW5kZWZpbmVkLFxuXHR0b2tlbjogTWlBY2Nlc3NUb2tlbiB8IG51bGwgfCB1bmRlZmluZWQsXG59XG4iXSwibmFtZXMiOlsiV2ViU29ja2V0IiwiQ29udGV4dElkRmFjdG9yeSIsIk1vZHVsZVJlZiIsIlJFUVVFU1QiLCJJbmplY3QiLCJJbmplY3RhYmxlIiwiU2NvcGUiLCJpc0pzb25PYmplY3QiLCJDaGFubmVsTXV0aW5nU2VydmljZSIsIkNoYW5uZWxGb2xsb3dpbmdTZXJ2aWNlIiwiQ2FjaGVTZXJ2aWNlIiwiYmluZFRoaXMiLCJOb3RpZmljYXRpb25TZXJ2aWNlIiwiTWFpbkNoYW5uZWwiLCJIb21lVGltZWxpbmVDaGFubmVsIiwiTG9jYWxUaW1lbGluZUNoYW5uZWwiLCJIeWJyaWRUaW1lbGluZUNoYW5uZWwiLCJHbG9iYWxUaW1lbGluZUNoYW5uZWwiLCJVc2VyTGlzdENoYW5uZWwiLCJIYXNodGFnQ2hhbm5lbCIsIlJvbGVUaW1lbGluZUNoYW5uZWwiLCJBbnRlbm5hQ2hhbm5lbCIsIkNoYW5uZWxDaGFubmVsIiwiRHJpdmVDaGFubmVsIiwiU2VydmVyU3RhdHNDaGFubmVsIiwiUXVldWVTdGF0c0NoYW5uZWwiLCJBZG1pbkNoYW5uZWwiLCJDaGF0VXNlckNoYW5uZWwiLCJDaGF0Um9vbUNoYW5uZWwiLCJSZXZlcnNpQ2hhbm5lbCIsIlJldmVyc2lHYW1lQ2hhbm5lbCIsIk1BWF9DSEFOTkVMU19QRVJfQ09OTkVDVElPTiIsIkNvbm5lY3Rpb24iLCJ1c2VyIiwidG9rZW4iLCJ3c0Nvbm5lY3Rpb24iLCJzdWJzY3JpYmVyIiwiY2hhbm5lbHMiLCJNYXAiLCJzdWJzY3JpYmluZ05vdGVzIiwidXNlclByb2ZpbGUiLCJmb2xsb3dpbmciLCJmb2xsb3dpbmdDaGFubmVscyIsIlNldCIsIm11dGluZ0NoYW5uZWxzIiwidXNlcklkc1dob01lTXV0aW5nIiwidXNlcklkc1dob0Jsb2NraW5nTWUiLCJ1c2VySWRzV2hvTWVNdXRpbmdSZW5vdGVzIiwidXNlck11dGVkSW5zdGFuY2VzIiwiZmV0Y2hJbnRlcnZhbElkIiwibW9kdWxlUmVmIiwibm90aWZpY2F0aW9uU2VydmljZSIsImNhY2hlU2VydmljZSIsImNoYW5uZWxGb2xsb3dpbmdTZXJ2aWNlIiwiY2hhbm5lbE11dGluZ1NlcnZpY2UiLCJyZXF1ZXN0IiwiZmV0Y2giLCJQcm9taXNlIiwiYWxsIiwidXNlclByb2ZpbGVDYWNoZSIsImlkIiwidXNlckZvbGxvd2luZ3NDYWNoZSIsInVzZXJGb2xsb3dpbmdDaGFubmVsc0NhY2hlIiwibXV0aW5nQ2hhbm5lbHNDYWNoZSIsInVzZXJNdXRpbmdzQ2FjaGUiLCJ1c2VyQmxvY2tlZENhY2hlIiwicmVub3RlTXV0aW5nc0NhY2hlIiwibXV0ZWRJbnN0YW5jZXMiLCJpbml0Iiwic2V0SW50ZXJ2YWwiLCJsaXN0ZW4iLCJvbiIsIm9uV3NDb25uZWN0aW9uTWVzc2FnZSIsImRhdGEiLCJvbkJyb2FkY2FzdE1lc3NhZ2UiLCJvYmoiLCJKU09OIiwicGFyc2UiLCJ0b1N0cmluZyIsIl8iLCJ0eXBlIiwiYm9keSIsIm9uUmVhZE5vdGlmaWNhdGlvbiIsIm9uU3Vic2NyaWJlTm90ZSIsIm9uVW5zdWJzY3JpYmVOb3RlIiwib25DaGFubmVsQ29ubmVjdFJlcXVlc3RlZCIsIm9uQ2hhbm5lbERpc2Nvbm5lY3RSZXF1ZXN0ZWQiLCJvbkNoYW5uZWxNZXNzYWdlUmVxdWVzdGVkIiwic2VuZE1lc3NhZ2VUb1dzIiwicGF5bG9hZCIsInJlYWRBbGxOb3RpZmljYXRpb24iLCJjdXJyZW50IiwidXBkYXRlZCIsIm9uTm90ZVN0cmVhbU1lc3NhZ2UiLCJvZmYiLCJ1c2VySWQiLCJ2aXNpYmlsaXR5IiwidmlzaWJsZVVzZXJJZHMiLCJpbmNsdWRlcyIsIk9iamVjdCIsImhhc093biIsImNoYW5uZWwiLCJwYXJhbXMiLCJwb25nIiwiY29ubmVjdENoYW5uZWwiLCJ1bmRlZmluZWQiLCJkaXNjb25uZWN0Q2hhbm5lbCIsInNlbmQiLCJzdHJpbmdpZnkiLCJoYXMiLCJzaXplIiwiY2hhbm5lbENvbnN0cnVjdG9yIiwiZ2V0Q2hhbm5lbENvbnN0cnVjdG9yIiwicmVxdWlyZUNyZWRlbnRpYWwiLCJraW5kIiwicGVybWlzc2lvbiIsInNvbWUiLCJwIiwic2hvdWxkU2hhcmUiLCJjIiwidmFsdWVzIiwiY2hOYW1lIiwiY29udGV4dElkIiwiY3JlYXRlIiwicmVnaXN0ZXJSZXF1ZXN0QnlDb250ZXh0SWQiLCJjb25uZWN0aW9uIiwiY2giLCJzZXQiLCJ2YWxpZCIsIm5hbWUiLCJFcnJvciIsImdldCIsImRpc3Bvc2UiLCJkZWxldGUiLCJvbk1lc3NhZ2UiLCJjbGVhckludGVydmFsIiwic2NvcGUiLCJUUkFOU0lFTlQiXSwibWFwcGluZ3MiOiI7Ozs7Ozs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsWUFBWUEsZUFBZSxLQUFLO0FBQ2hDLFNBQVNDLGdCQUFnQixFQUFFQyxTQUFTLEVBQUVDLE9BQU8sUUFBUSxlQUFlO0FBQ3BFLFNBQVNDLE1BQU0sRUFBRUMsVUFBVSxFQUFFQyxLQUFLLFFBQVEsaUJBQWlCO0FBQzNELFNBQVNDLFlBQVksUUFBUSw4QkFBdUI7QUFFcEQsU0FBU0Msb0JBQW9CLFFBQVEsd0NBQWlDO0FBQ3RFLFNBQVNDLHVCQUF1QixRQUFRLDJDQUFvQztBQUc1RSxTQUFTQyxZQUFZLFFBQVEsZ0NBQXlCO0FBQ3RELFNBQVNDLFFBQVEsUUFBUSx5QkFBa0I7QUFDM0MsU0FBU0MsbUJBQW1CLFFBQVEsdUNBQWdDO0FBR3BFLFNBQVNDLFdBQVcsUUFBUSxxQkFBdUM7QUFDbkUsU0FBU0MsbUJBQW1CLFFBQVEsOEJBQWdEO0FBQ3BGLFNBQVNDLG9CQUFvQixRQUFRLCtCQUFpRDtBQUN0RixTQUFTQyxxQkFBcUIsUUFBUSxnQ0FBa0Q7QUFDeEYsU0FBU0MscUJBQXFCLFFBQVEsZ0NBQWtEO0FBQ3hGLFNBQVNDLGVBQWUsUUFBUSwwQkFBNEM7QUFDNUUsU0FBU0MsY0FBYyxRQUFRLHdCQUEwQztBQUN6RSxTQUFTQyxtQkFBbUIsUUFBUSw4QkFBZ0Q7QUFDcEYsU0FBU0MsY0FBYyxRQUFRLHdCQUEwQztBQUN6RSxTQUFTQyxjQUFjLFFBQVEsd0JBQTBDO0FBQ3pFLFNBQVNDLFlBQVksUUFBUSxzQkFBd0M7QUFDckUsU0FBU0Msa0JBQWtCLFFBQVEsNkJBQStDO0FBQ2xGLFNBQVNDLGlCQUFpQixRQUFRLDRCQUE4QztBQUNoRixTQUFTQyxZQUFZLFFBQVEsc0JBQXdDO0FBQ3JFLFNBQVNDLGVBQWUsUUFBUSwwQkFBNEM7QUFDNUUsU0FBU0MsZUFBZSxRQUFRLDBCQUE0QztBQUM1RSxTQUFTQyxjQUFjLFFBQVEsd0JBQTBDO0FBQ3pFLFNBQVNDLGtCQUFrQixRQUFRLDZCQUErQztBQU1sRixNQUFNQyw4QkFBOEI7QUFPcEMsZUFBZSxNQUFNQzs7Ozs7O0lBQ2JDLEtBQWM7SUFDZEMsTUFBc0I7SUFDckJDLGFBQWtDO0lBQ25DQyxXQUErQjtJQUM5QkMsV0FBaUMsSUFBSUMsTUFBTTtJQUMzQ0MsbUJBQW9ELENBQUMsRUFBRTtJQUN4REMsY0FBb0MsS0FBSztJQUN6Q0MsWUFBMEUsQ0FBQyxFQUFFO0lBQzdFQyxvQkFBaUMsSUFBSUMsTUFBTTtJQUMzQ0MsaUJBQThCLElBQUlELE1BQU07SUFDeENFLHFCQUFrQyxJQUFJRixNQUFNO0lBQzVDRyx1QkFBb0MsSUFBSUgsTUFBTTtJQUM5Q0ksNEJBQXlDLElBQUlKLE1BQU07SUFDbkRLLHFCQUFrQyxJQUFJTCxNQUFNO0lBQzNDTSxrQkFBeUMsS0FBSztJQUV0RCxZQUNDLEFBQVFDLFNBQW9CLEVBQzVCLEFBQVFDLG1CQUF3QyxFQUNoRCxBQUFRQyxZQUEwQixFQUNsQyxBQUFRQyx1QkFBZ0QsRUFDeEQsQUFBUUMsb0JBQTBDLEVBQ2xELEFBQ0FDLE9BQTBCLENBQ3pCO2FBUE9MLFlBQUFBO2FBQ0FDLHNCQUFBQTthQUNBQyxlQUFBQTthQUNBQywwQkFBQUE7YUFDQUMsdUJBQUFBO1FBSVIsSUFBSUMsUUFBUXRCLElBQUksRUFBRSxJQUFJLENBQUNBLElBQUksR0FBR3NCLFFBQVF0QixJQUFJO1FBQzFDLElBQUlzQixRQUFRckIsS0FBSyxFQUFFLElBQUksQ0FBQ0EsS0FBSyxHQUFHcUIsUUFBUXJCLEtBQUs7SUFDOUM7SUFFQSxNQUNhc0IsUUFBUTtRQUNwQixJQUFJLElBQUksQ0FBQ3ZCLElBQUksSUFBSSxNQUFNO1FBQ3ZCLE1BQU0sQ0FDTE8sYUFDQUMsV0FDQUMsbUJBQ0FFLGdCQUNBQyxvQkFDQUMsc0JBQ0FDLDBCQUNBLEdBQUcsTUFBTVUsUUFBUUMsR0FBRyxDQUFDO1lBQ3JCLElBQUksQ0FBQ04sWUFBWSxDQUFDTyxnQkFBZ0IsQ0FBQ0gsS0FBSyxDQUFDLElBQUksQ0FBQ3ZCLElBQUksQ0FBQzJCLEVBQUU7WUFDckQsSUFBSSxDQUFDUixZQUFZLENBQUNTLG1CQUFtQixDQUFDTCxLQUFLLENBQUMsSUFBSSxDQUFDdkIsSUFBSSxDQUFDMkIsRUFBRTtZQUN4RCxJQUFJLENBQUNQLHVCQUF1QixDQUFDUywwQkFBMEIsQ0FBQ04sS0FBSyxDQUFDLElBQUksQ0FBQ3ZCLElBQUksQ0FBQzJCLEVBQUU7WUFDMUUsSUFBSSxDQUFDTixvQkFBb0IsQ0FBQ1MsbUJBQW1CLENBQUNQLEtBQUssQ0FBQyxJQUFJLENBQUN2QixJQUFJLENBQUMyQixFQUFFO1lBQ2hFLElBQUksQ0FBQ1IsWUFBWSxDQUFDWSxnQkFBZ0IsQ0FBQ1IsS0FBSyxDQUFDLElBQUksQ0FBQ3ZCLElBQUksQ0FBQzJCLEVBQUU7WUFDckQsSUFBSSxDQUFDUixZQUFZLENBQUNhLGdCQUFnQixDQUFDVCxLQUFLLENBQUMsSUFBSSxDQUFDdkIsSUFBSSxDQUFDMkIsRUFBRTtZQUNyRCxJQUFJLENBQUNSLFlBQVksQ0FBQ2Msa0JBQWtCLENBQUNWLEtBQUssQ0FBQyxJQUFJLENBQUN2QixJQUFJLENBQUMyQixFQUFFO1NBQ3ZEO1FBQ0QsSUFBSSxDQUFDcEIsV0FBVyxHQUFHQTtRQUNuQixJQUFJLENBQUNDLFNBQVMsR0FBR0E7UUFDakIsSUFBSSxDQUFDQyxpQkFBaUIsR0FBR0E7UUFDekIsSUFBSSxDQUFDRSxjQUFjLEdBQUdBO1FBQ3RCLElBQUksQ0FBQ0Msa0JBQWtCLEdBQUdBO1FBQzFCLElBQUksQ0FBQ0Msb0JBQW9CLEdBQUdBO1FBQzVCLElBQUksQ0FBQ0MseUJBQXlCLEdBQUdBO1FBQ2pDLElBQUksQ0FBQ0Msa0JBQWtCLEdBQUcsSUFBSUwsSUFBSUgsWUFBWTJCLGNBQWM7SUFDN0Q7SUFFQSxNQUNhQyxPQUFPO1FBQ25CLElBQUksSUFBSSxDQUFDbkMsSUFBSSxJQUFJLE1BQU07WUFDdEIsTUFBTSxJQUFJLENBQUN1QixLQUFLO1lBRWhCLElBQUksQ0FBQyxJQUFJLENBQUNQLGVBQWUsRUFBRTtnQkFDMUIsSUFBSSxDQUFDQSxlQUFlLEdBQUdvQixZQUFZLElBQUksQ0FBQ2IsS0FBSyxFQUFFLE9BQU87WUFDdkQ7UUFDRDtJQUNEO0lBRUEsTUFDYWMsT0FBT2xDLFVBQXdCLEVBQUVELFlBQWlDLEVBQUU7UUFDaEYsSUFBSSxDQUFDQyxVQUFVLEdBQUdBO1FBRWxCLElBQUksQ0FBQ0QsWUFBWSxHQUFHQTtRQUNwQixJQUFJLENBQUNBLFlBQVksQ0FBQ29DLEVBQUUsQ0FBQyxXQUFXLElBQUksQ0FBQ0MscUJBQXFCO1FBRTFELElBQUksQ0FBQ3BDLFVBQVUsQ0FBQ21DLEVBQUUsQ0FBQyxhQUFhRSxDQUFBQTtZQUMvQixJQUFJLENBQUNDLGtCQUFrQixDQUFDRDtRQUN6QjtJQUNEO0lBRUE7O0VBRUMsR0FDRCxNQUNjRCxzQkFBc0JDLElBQXVCLEVBQUU7UUFDNUQsSUFBSUU7UUFFSixJQUFJO1lBQ0hBLE1BQU1DLEtBQUtDLEtBQUssQ0FBQ0osS0FBS0ssUUFBUTtRQUMvQixFQUFFLE9BQU9DLEdBQUc7WUFDWDtRQUNEO1FBRUEsTUFBTSxFQUFFQyxJQUFJLEVBQUVDLElBQUksRUFBRSxHQUFHTjtRQUV2QixPQUFRSztZQUNQLEtBQUs7Z0JBQW9CLElBQUksQ0FBQ0Usa0JBQWtCLENBQUNEO2dCQUFPO1lBQ3hELEtBQUs7Z0JBQVcsSUFBSSxDQUFDRSxlQUFlLENBQUNGO2dCQUFPO1lBQzVDLEtBQUs7Z0JBQUssSUFBSSxDQUFDRSxlQUFlLENBQUNGO2dCQUFPLE9BQU8sUUFBUTtZQUNyRCxLQUFLO2dCQUFNLElBQUksQ0FBQ0UsZUFBZSxDQUFDRjtnQkFBTztZQUN2QyxLQUFLO2dCQUFhLElBQUksQ0FBQ0csaUJBQWlCLENBQUNIO2dCQUFPO1lBQ2hELEtBQUs7Z0JBQU0sSUFBSSxDQUFDRyxpQkFBaUIsQ0FBQ0g7Z0JBQU8sT0FBTyxRQUFRO1lBQ3hELEtBQUs7Z0JBQVcsSUFBSSxDQUFDSSx5QkFBeUIsQ0FBQ0o7Z0JBQU87WUFDdEQsS0FBSztnQkFBYyxJQUFJLENBQUNLLDRCQUE0QixDQUFDTDtnQkFBTztZQUM1RCxLQUFLO2dCQUFXLElBQUksQ0FBQ00seUJBQXlCLENBQUNOO2dCQUFPO1lBQ3RELEtBQUs7Z0JBQU0sSUFBSSxDQUFDTSx5QkFBeUIsQ0FBQ047Z0JBQU8sT0FBTyxRQUFRO1FBQ2pFO0lBQ0Q7SUFHUVAsbUJBQW1CRCxJQUEwQyxFQUFFO1FBQ3RFLElBQUksQ0FBQ2UsZUFBZSxDQUFDZixLQUFLTyxJQUFJLEVBQUVQLEtBQUtRLElBQUk7SUFDMUM7SUFHUUMsbUJBQW1CTyxPQUE4QixFQUFFO1FBQzFELElBQUksQ0FBQ3RDLG1CQUFtQixDQUFDdUMsbUJBQW1CLENBQUMsSUFBSSxDQUFDekQsSUFBSSxDQUFFMkIsRUFBRTtJQUMzRDtJQUVBOztFQUVDLEdBQ0QsQUFDUXVCLGdCQUFnQk0sT0FBOEIsRUFBRTtRQUN2RCxJQUFJLENBQUNsRixhQUFha0YsVUFBVTtRQUM1QixJQUFJLENBQUNBLFFBQVE3QixFQUFFLElBQUksT0FBTzZCLFFBQVE3QixFQUFFLEtBQUssVUFBVTtRQUVuRCxNQUFNK0IsVUFBVSxJQUFJLENBQUNwRCxnQkFBZ0IsQ0FBQ2tELFFBQVE3QixFQUFFLENBQUMsSUFBSTtRQUNyRCxNQUFNZ0MsVUFBVUQsVUFBVTtRQUMxQixJQUFJLENBQUNwRCxnQkFBZ0IsQ0FBQ2tELFFBQVE3QixFQUFFLENBQUMsR0FBR2dDO1FBRXBDLElBQUlBLFlBQVksR0FBRztZQUNsQixJQUFJLENBQUN4RCxVQUFVLENBQUNtQyxFQUFFLENBQUMsQ0FBQyxXQUFXLEVBQUVrQixRQUFRN0IsRUFBRSxFQUFFLEVBQUUsSUFBSSxDQUFDaUMsbUJBQW1CO1FBQ3hFO0lBQ0Q7SUFFQTs7RUFFQyxHQUNELEFBQ1FULGtCQUFrQkssT0FBOEIsRUFBRTtRQUN6RCxJQUFJLENBQUNsRixhQUFha0YsVUFBVTtRQUM1QixJQUFJLENBQUNBLFFBQVE3QixFQUFFLElBQUksT0FBTzZCLFFBQVE3QixFQUFFLEtBQUssVUFBVTtRQUVuRCxNQUFNK0IsVUFBVSxJQUFJLENBQUNwRCxnQkFBZ0IsQ0FBQ2tELFFBQVE3QixFQUFFLENBQUM7UUFDakQsSUFBSStCLFdBQVcsTUFBTTtRQUNyQixNQUFNQyxVQUFVRCxVQUFVO1FBQzFCLElBQUksQ0FBQ3BELGdCQUFnQixDQUFDa0QsUUFBUTdCLEVBQUUsQ0FBQyxHQUFHZ0M7UUFDcEMsSUFBSUEsV0FBVyxHQUFHO1lBQ2pCLE9BQU8sSUFBSSxDQUFDckQsZ0JBQWdCLENBQUNrRCxRQUFRN0IsRUFBRSxDQUFDO1lBQ3hDLElBQUksQ0FBQ3hCLFVBQVUsQ0FBQzBELEdBQUcsQ0FBQyxDQUFDLFdBQVcsRUFBRUwsUUFBUTdCLEVBQUUsRUFBRSxFQUFFLElBQUksQ0FBQ2lDLG1CQUFtQjtRQUN6RTtJQUNEO0lBRUEsTUFDY0Esb0JBQW9CcEIsSUFBcUMsRUFBRTtRQUN4RSxhQUFhO1FBQ2IsSUFBSUEsS0FBS1EsSUFBSSxDQUFDYyxNQUFNLEtBQUssSUFBSSxDQUFDOUQsSUFBSSxFQUFFMkIsSUFBSTtZQUN2QyxvQkFBb0I7WUFDcEIsSUFBSWEsS0FBS1EsSUFBSSxDQUFDZSxVQUFVLEtBQUssZUFBZ0IsQ0FBQSxJQUFJLENBQUMvRCxJQUFJLElBQUksUUFBUSxDQUFDd0MsS0FBS1EsSUFBSSxDQUFDZ0IsY0FBYyxDQUFDQyxRQUFRLENBQUMsSUFBSSxDQUFDakUsSUFBSSxDQUFDMkIsRUFBRSxDQUFBLEdBQUk7Z0JBQ3BIO1lBQ0Q7WUFFQSx5QkFBeUI7WUFDekIsSUFBSWEsS0FBS1EsSUFBSSxDQUFDZSxVQUFVLEtBQUssZUFBZSxDQUFDRyxPQUFPQyxNQUFNLENBQUMsSUFBSSxDQUFDM0QsU0FBUyxFQUFFZ0MsS0FBS1EsSUFBSSxDQUFDYyxNQUFNLEdBQUc7Z0JBQzdGO1lBQ0Q7UUFDRDtRQUVBLElBQUksQ0FBQ1AsZUFBZSxDQUFDLGVBQWU7WUFDbkM1QixJQUFJYSxLQUFLUSxJQUFJLENBQUNyQixFQUFFO1lBQ2hCb0IsTUFBTVAsS0FBS08sSUFBSTtZQUNmQyxNQUFNUixLQUFLUSxJQUFJLENBQUNBLElBQUk7UUFDckI7SUFDRDtJQUVBOztFQUVDLEdBQ0QsQUFDUUksMEJBQTBCSSxPQUE4QixFQUFFO1FBQ2pFLElBQUksQ0FBQ2xGLGFBQWFrRixVQUFVO1FBQzVCLE1BQU0sRUFBRVksT0FBTyxFQUFFekMsRUFBRSxFQUFFMEMsTUFBTSxFQUFFQyxJQUFJLEVBQUUsR0FBR2Q7UUFDdEMsSUFBSSxPQUFPN0IsT0FBTyxVQUFVO1FBQzVCLElBQUksT0FBT3lDLFlBQVksVUFBVTtRQUNqQyxJQUFJLE9BQU9FLFNBQVMsYUFBYSxPQUFPQSxTQUFTLGVBQWVBLFNBQVMsTUFBTTtRQUMvRSxJQUFJLE9BQU9ELFdBQVcsZUFBZSxDQUFDL0YsYUFBYStGLFNBQVM7UUFDNUQsSUFBSSxDQUFDRSxjQUFjLENBQUM1QyxJQUFJMEMsUUFBUUQsU0FBU0UsUUFBUUU7SUFDbEQ7SUFFQTs7RUFFQyxHQUNELEFBQ1FuQiw2QkFBNkJHLE9BQThCLEVBQUU7UUFDcEUsSUFBSSxDQUFDbEYsYUFBYWtGLFVBQVU7UUFDNUIsTUFBTSxFQUFFN0IsRUFBRSxFQUFFLEdBQUc2QjtRQUNmLElBQUksT0FBTzdCLE9BQU8sVUFBVTtRQUM1QixJQUFJLENBQUM4QyxpQkFBaUIsQ0FBQzlDO0lBQ3hCO0lBRUE7O0VBRUMsR0FDRCxBQUNPNEIsZ0JBQWdCUixJQUFZLEVBQUVTLE9BQW1CLEVBQUU7UUFDekQsSUFBSSxDQUFDdEQsWUFBWSxDQUFDd0UsSUFBSSxDQUFDL0IsS0FBS2dDLFNBQVMsQ0FBQztZQUNyQzVCLE1BQU1BO1lBQ05DLE1BQU1RO1FBQ1A7SUFDRDtJQUVBOztFQUVDLEdBQ0QsTUFDYWUsZUFBZTVDLEVBQVUsRUFBRTBDLE1BQThCLEVBQUVELE9BQWUsRUFBRUUsT0FBTyxLQUFLLEVBQUU7UUFDdEcsSUFBSSxJQUFJLENBQUNsRSxRQUFRLENBQUN3RSxHQUFHLENBQUNqRCxLQUFLO1lBQzFCLElBQUksQ0FBQzhDLGlCQUFpQixDQUFDOUM7UUFDeEI7UUFFQSxJQUFJLElBQUksQ0FBQ3ZCLFFBQVEsQ0FBQ3lFLElBQUksSUFBSS9FLDZCQUE2QjtZQUN0RDtRQUNEO1FBRUEsTUFBTWdGLHFCQUFxQixJQUFJLENBQUNDLHFCQUFxQixDQUFDWDtRQUV0RCxJQUFJVSxtQkFBbUJFLGlCQUFpQixJQUFJLElBQUksQ0FBQ2hGLElBQUksSUFBSSxNQUFNO1lBQzlEO1FBQ0Q7UUFFQSxJQUFJLElBQUksQ0FBQ0MsS0FBSyxJQUFLLENBQUEsQUFBQzZFLG1CQUFtQkcsSUFBSSxJQUFJLENBQUMsSUFBSSxDQUFDaEYsS0FBSyxDQUFDaUYsVUFBVSxDQUFDQyxJQUFJLENBQUNDLENBQUFBLElBQUtBLE1BQU1OLG1CQUFtQkcsSUFBSSxLQUN4RyxDQUFDSCxtQkFBbUJHLElBQUksSUFBSUgsbUJBQW1CRSxpQkFBaUIsR0FBSTtZQUN4RTtRQUNEO1FBRUEsbURBQW1EO1FBQ25ELElBQUlGLG1CQUFtQk8sV0FBVyxFQUFFO1lBQ25DLEtBQUssTUFBTUMsS0FBSyxJQUFJLENBQUNsRixRQUFRLENBQUNtRixNQUFNLEdBQUk7Z0JBQ3ZDLElBQUlELEVBQUVFLE1BQU0sS0FBS3BCLFNBQVM7b0JBQ3pCO2dCQUNEO1lBQ0Q7UUFDRDtRQUVBLE1BQU1xQixZQUFZekgsaUJBQWlCMEgsTUFBTTtRQUN6QyxJQUFJLENBQUN6RSxTQUFTLENBQUMwRSwwQkFBMEIsQ0FBaUI7WUFDekRoRSxJQUFJQTtZQUNKaUUsWUFBWSxJQUFJO1FBQ2pCLEdBQUdIO1FBQ0gsTUFBTUksS0FBYyxNQUFNLElBQUksQ0FBQzVFLFNBQVMsQ0FBQ3lFLE1BQU0sQ0FBVVosb0JBQW9CVztRQUU3RSxJQUFJLENBQUNyRixRQUFRLENBQUMwRixHQUFHLENBQUNELEdBQUdsRSxFQUFFLEVBQUVrRTtRQUN6QixNQUFNRSxRQUFRLE1BQU1GLEdBQUcxRCxJQUFJLENBQUNrQyxVQUFVLENBQUM7UUFDdkMsSUFBSSxPQUFPMEIsVUFBVSxhQUFhLENBQUNBLE9BQU87WUFDekMsdUJBQXVCO1lBQ3ZCLElBQUksQ0FBQ3RCLGlCQUFpQixDQUFDOUM7WUFDdkI7UUFDRDtRQUVBLElBQUkyQyxNQUFNO1lBQ1QsSUFBSSxDQUFDZixlQUFlLENBQUMsYUFBYTtnQkFDakM1QixJQUFJQTtZQUNMO1FBQ0Q7SUFDRDtJQUdPb0Qsc0JBQXNCaUIsSUFBWSxFQUErQjtRQUN2RSxPQUFRQTtZQUNQLEtBQUs7Z0JBQVEsT0FBT3BIO1lBQ3BCLEtBQUs7Z0JBQWdCLE9BQU9DO1lBQzVCLEtBQUs7Z0JBQWlCLE9BQU9DO1lBQzdCLEtBQUs7Z0JBQWtCLE9BQU9DO1lBQzlCLEtBQUs7Z0JBQWtCLE9BQU9DO1lBQzlCLEtBQUs7Z0JBQVksT0FBT0M7WUFDeEIsS0FBSztnQkFBVyxPQUFPQztZQUN2QixLQUFLO2dCQUFnQixPQUFPQztZQUM1QixLQUFLO2dCQUFXLE9BQU9DO1lBQ3ZCLEtBQUs7Z0JBQVcsT0FBT0M7WUFDdkIsS0FBSztnQkFBUyxPQUFPQztZQUNyQixLQUFLO2dCQUFlLE9BQU9DO1lBQzNCLEtBQUs7Z0JBQWMsT0FBT0M7WUFDMUIsS0FBSztnQkFBUyxPQUFPQztZQUNyQixLQUFLO2dCQUFZLE9BQU9DO1lBQ3hCLEtBQUs7Z0JBQVksT0FBT0M7WUFDeEIsS0FBSztnQkFBVyxPQUFPQztZQUN2QixLQUFLO2dCQUFlLE9BQU9DO1lBRTNCO2dCQUNDLE1BQU0sSUFBSW9HLE1BQU0sQ0FBQyxpQkFBaUIsRUFBRUQsTUFBTTtRQUM1QztJQUNEO0lBRUE7OztFQUdDLEdBQ0QsQUFDT3ZCLGtCQUFrQjlDLEVBQVUsRUFBRTtRQUNwQyxNQUFNeUMsVUFBVSxJQUFJLENBQUNoRSxRQUFRLENBQUM4RixHQUFHLENBQUN2RTtRQUVsQyxJQUFJeUMsU0FBUztZQUNaLElBQUlBLFFBQVErQixPQUFPLEVBQUUvQixRQUFRK0IsT0FBTztZQUNwQyxJQUFJLENBQUMvRixRQUFRLENBQUNnRyxNQUFNLENBQUN6RTtRQUN0QjtJQUNEO0lBRUE7OztFQUdDLEdBQ0QsQUFDUTJCLDBCQUEwQmQsSUFBMkIsRUFBRTtRQUM5RCxJQUFJLENBQUNsRSxhQUFha0UsT0FBTztRQUN6QixJQUFJLE9BQU9BLEtBQUtiLEVBQUUsS0FBSyxVQUFVO1FBQ2pDLElBQUksT0FBT2EsS0FBS08sSUFBSSxLQUFLLFVBQVU7UUFDbkMsSUFBSSxPQUFPUCxLQUFLUSxJQUFJLEtBQUssYUFBYTtRQUV0QyxNQUFNb0IsVUFBVSxJQUFJLENBQUNoRSxRQUFRLENBQUM4RixHQUFHLENBQUMxRCxLQUFLYixFQUFFO1FBQ3pDLElBQUl5QyxXQUFXLFFBQVFBLFFBQVFpQyxTQUFTLElBQUksTUFBTTtZQUNqRGpDLFFBQVFpQyxTQUFTLENBQUM3RCxLQUFLTyxJQUFJLEVBQUVQLEtBQUtRLElBQUk7UUFDdkM7SUFDRDtJQUVBOztFQUVDLEdBQ0QsQUFDT21ELFVBQVU7UUFDaEIsSUFBSSxJQUFJLENBQUNuRixlQUFlLEVBQUVzRixjQUFjLElBQUksQ0FBQ3RGLGVBQWU7UUFDNUQsS0FBSyxNQUFNc0UsS0FBSyxJQUFJLENBQUNsRixRQUFRLENBQUNtRixNQUFNLEdBQUk7WUFDdkMsSUFBSUQsRUFBRWEsT0FBTyxFQUFFYixFQUFFYSxPQUFPO1FBQ3pCO0lBQ0Q7QUFDRDs7Ozs7Ozs7Ozs7Ozs7Ozs7OzZEQTFRdUUsK0NBQUE7Ozs7Ozs7OzZEQWVsQiw2Q0FBQTs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztRQXhGdkNJLE9BQU9sSSxNQUFNbUksU0FBUyJ9