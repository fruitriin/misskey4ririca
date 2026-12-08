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
 */ import { setTimeout } from "node:timers/promises";
import * as Redis from "ioredis";
import { Inject, Injectable } from "@nestjs/common";
import { ReplyError } from "ioredis";
import { DI } from "../di-symbols.js";
import { bindThis } from "../decorators.js";
import { GlobalEventService } from "./GlobalEventService.js";
import { PushNotificationService } from "./PushNotificationService.js";
import { NotificationEntityService } from "./entities/NotificationEntityService.js";
import { IdService } from "./IdService.js";
import { CacheService } from "./CacheService.js";
import { UserListService } from "./UserListService.js";
import { trackPromise } from "../misc/promise-tracker.js";
export class NotificationService {
    config;
    redisClient;
    usersRepository;
    notificationEntityService;
    idService;
    globalEventService;
    pushNotificationService;
    cacheService;
    userListService;
    #shutdownController = new AbortController();
    constructor(config, redisClient, usersRepository, notificationEntityService, idService, globalEventService, pushNotificationService, cacheService, userListService){
        this.config = config;
        this.redisClient = redisClient;
        this.usersRepository = usersRepository;
        this.notificationEntityService = notificationEntityService;
        this.idService = idService;
        this.globalEventService = globalEventService;
        this.pushNotificationService = pushNotificationService;
        this.cacheService = cacheService;
        this.userListService = userListService;
    }
    async readAllNotification(userId, force = false) {
        const latestReadNotificationId = await this.redisClient.get(`latestReadNotification:${userId}`);
        const latestNotificationIdsRes = await this.redisClient.xrevrange(`notificationTimeline:${userId}`, '+', '-', 'COUNT', 1);
        const latestNotificationId = latestNotificationIdsRes[0]?.[0];
        if (latestNotificationId == null) return;
        this.redisClient.set(`latestReadNotification:${userId}`, latestNotificationId);
        if (force || latestReadNotificationId == null || latestReadNotificationId < latestNotificationId) {
            return this.postReadAllNotifications(userId);
        }
    }
    postReadAllNotifications(userId) {
        this.globalEventService.publishMainStream(userId, 'readAllNotifications');
        this.pushNotificationService.pushNotification(userId, 'readAllNotifications', undefined);
    }
    createNotification(notifieeId, type, data, notifierId) {
        trackPromise(this.#createNotificationInternal(notifieeId, type, data, notifierId));
    }
    async #createNotificationInternal(notifieeId, type, data, notifierId) {
        const profile = await this.cacheService.userProfileCache.fetch(notifieeId);
        // 古いMisskeyバージョンのキャッシュが残っている可能性がある
        // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
        const recieveConfig = (profile.notificationRecieveConfig ?? {})[type];
        if (recieveConfig?.type === 'never') {
            return null;
        }
        if (notifierId) {
            if (notifieeId === notifierId) {
                return null;
            }
            const mutings = await this.cacheService.userMutingsCache.fetch(notifieeId);
            if (mutings.has(notifierId)) {
                return null;
            }
            if (recieveConfig?.type === 'following') {
                const isFollowing = await this.cacheService.userFollowingsCache.fetch(notifieeId).then((followings)=>Object.hasOwn(followings, notifierId));
                if (!isFollowing) {
                    return null;
                }
            } else if (recieveConfig?.type === 'follower') {
                const isFollower = await this.cacheService.userFollowingsCache.fetch(notifierId).then((followings)=>Object.hasOwn(followings, notifieeId));
                if (!isFollower) {
                    return null;
                }
            } else if (recieveConfig?.type === 'mutualFollow') {
                const [isFollowing, isFollower] = await Promise.all([
                    this.cacheService.userFollowingsCache.fetch(notifieeId).then((followings)=>Object.hasOwn(followings, notifierId)),
                    this.cacheService.userFollowingsCache.fetch(notifierId).then((followings)=>Object.hasOwn(followings, notifieeId))
                ]);
                if (!(isFollowing && isFollower)) {
                    return null;
                }
            } else if (recieveConfig?.type === 'followingOrFollower') {
                const [isFollowing, isFollower] = await Promise.all([
                    this.cacheService.userFollowingsCache.fetch(notifieeId).then((followings)=>Object.hasOwn(followings, notifierId)),
                    this.cacheService.userFollowingsCache.fetch(notifierId).then((followings)=>Object.hasOwn(followings, notifieeId))
                ]);
                if (!isFollowing && !isFollower) {
                    return null;
                }
            } else if (recieveConfig?.type === 'list') {
                const isMember = await this.userListService.membersCache.fetch(recieveConfig.userListId).then((members)=>members.has(notifierId));
                if (!isMember) {
                    return null;
                }
            }
        }
        const createdAt = new Date();
        let notification;
        let redisId;
        do {
            notification = {
                id: this.idService.gen(),
                createdAt,
                type: type,
                ...notifierId ? {
                    notifierId
                } : {},
                ...data
            };
            try {
                redisId = await this.redisClient.xadd(`notificationTimeline:${notifieeId}`, 'MAXLEN', '~', this.config.perUserNotificationsMaxCount.toString(), this.toXListId(notification.id), 'data', JSON.stringify(notification));
            } catch (e) {
                // The ID specified in XADD is equal or smaller than the target stream top item で失敗することがあるのでリトライ
                if (e instanceof ReplyError) continue;
                throw e;
            }
            break;
        // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
        }while (true)
        const packed = await this.notificationEntityService.pack(notification, notifieeId, {});
        if (packed == null) return null;
        // Publish notification event
        this.globalEventService.publishMainStream(notifieeId, 'notification', packed);
        // 2秒経っても(今回作成した)通知が既読にならなかったら「未読の通知がありますよ」イベントを発行する
        // テスト通知の場合は即時発行
        const interval = notification.type === 'test' ? 0 : 2000;
        setTimeout(interval, 'unread notification', {
            signal: this.#shutdownController.signal
        }).then(async ()=>{
            const latestReadNotificationId = await this.redisClient.get(`latestReadNotification:${notifieeId}`);
            if (latestReadNotificationId && latestReadNotificationId >= redisId) return;
            this.globalEventService.publishMainStream(notifieeId, 'unreadNotification', packed);
            this.pushNotificationService.pushNotification(notifieeId, 'notification', packed);
            if (type === 'follow') this.emailNotificationFollow(notifieeId, await this.usersRepository.findOneByOrFail({
                id: notifierId
            }));
            if (type === 'receiveFollowRequest') this.emailNotificationReceiveFollowRequest(notifieeId, await this.usersRepository.findOneByOrFail({
                id: notifierId
            }));
        }, ()=>{});
        return notification;
    }
    // TODO
    //const locales = await import('i18n');
    // TODO: locale ファイルをクライアント用とサーバー用で分けたい
    async emailNotificationFollow(userId, follower) {
    /*
		const userProfile = await UserProfiles.findOneByOrFail({ userId: userId });
		if (!userProfile.email || !userProfile.emailNotificationTypes.includes('follow')) return;
		const locale = locales[userProfile.lang ?? 'ja-JP'];
		const i18n = new I18n(locale);
		// TODO: render user information html
		sendEmail(userProfile.email, i18n.t('_email._follow.title'), `${follower.name} (@${Acct.toString(follower)})`, `${follower.name} (@${Acct.toString(follower)})`);
		*/ }
    async emailNotificationReceiveFollowRequest(userId, follower) {
    /*
		const userProfile = await UserProfiles.findOneByOrFail({ userId: userId });
		if (!userProfile.email || !userProfile.emailNotificationTypes.includes('receiveFollowRequest')) return;
		const locale = locales[userProfile.lang ?? 'ja-JP'];
		const i18n = new I18n(locale);
		// TODO: render user information html
		sendEmail(userProfile.email, i18n.t('_email._receiveFollowRequest.title'), `${follower.name} (@${Acct.toString(follower)})`, `${follower.name} (@${Acct.toString(follower)})`);
		*/ }
    async flushAllNotifications(userId) {
        await Promise.all([
            this.redisClient.del(`notificationTimeline:${userId}`),
            this.redisClient.del(`latestReadNotification:${userId}`)
        ]);
        this.globalEventService.publishMainStream(userId, 'notificationFlushed');
    }
    dispose() {
        this.#shutdownController.abort();
    }
    toXListId(id) {
        const { date, additional } = this.idService.parseFull(id);
        return date.toString() + '-' + additional.toString();
    }
    async getNotifications(userId, { sinceId, untilId, limit = 20, includeTypes, excludeTypes }) {
        let sinceTime = sinceId ? this.toXListId(sinceId) : null;
        let untilTime = untilId ? this.toXListId(untilId) : null;
        let notifications;
        for(;;){
            let notificationsRes;
            // sinceidのみの場合は古い順、そうでない場合は新しい順。 QueryService.makePaginationQueryも参照
            if (sinceTime && !untilTime) {
                notificationsRes = await this.redisClient.xrange(`notificationTimeline:${userId}`, '(' + sinceTime, '+', 'COUNT', limit);
            } else {
                notificationsRes = await this.redisClient.xrevrange(`notificationTimeline:${userId}`, untilTime ? '(' + untilTime : '+', sinceTime ? '(' + sinceTime : '-', 'COUNT', limit);
            }
            if (notificationsRes.length === 0) {
                return [];
            }
            notifications = notificationsRes.map((x)=>JSON.parse(x[1][1]));
            if (includeTypes && includeTypes.length > 0) {
                notifications = notifications.filter((notification)=>includeTypes.includes(notification.type));
            } else if (excludeTypes && excludeTypes.length > 0) {
                notifications = notifications.filter((notification)=>!excludeTypes.includes(notification.type));
            }
            if (notifications.length !== 0) {
                break;
            }
            // フィルタしたことで通知が0件になった場合、次のページを取得する
            if (sinceId && !untilId) {
                sinceTime = notificationsRes[notificationsRes.length - 1][0];
            } else {
                untilTime = notificationsRes[notificationsRes.length - 1][0];
            }
        }
        return notifications;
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
        void 0
    ]),
    _ts_metadata("design:returntype", Promise)
], NotificationService.prototype, "readAllNotification", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object
    ]),
    _ts_metadata("design:returntype", void 0)
], NotificationService.prototype, "postReadAllNotifications", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        typeof T === "undefined" ? Object : T,
        typeof Omit === "undefined" ? Object : Omit,
        Object
    ]),
    _ts_metadata("design:returntype", void 0)
], NotificationService.prototype, "createNotification", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        typeof MiUser === "undefined" ? Object : MiUser
    ]),
    _ts_metadata("design:returntype", Promise)
], NotificationService.prototype, "emailNotificationFollow", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        typeof MiUser === "undefined" ? Object : MiUser
    ]),
    _ts_metadata("design:returntype", Promise)
], NotificationService.prototype, "emailNotificationReceiveFollowRequest", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], NotificationService.prototype, "flushAllNotifications", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", []),
    _ts_metadata("design:returntype", void 0)
], NotificationService.prototype, "dispose", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], NotificationService.prototype, "getNotifications", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object
    ]),
    _ts_metadata("design:returntype", void 0)
], NotificationService.prototype, "onApplicationShutdown", null);
NotificationService = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.config)),
    _ts_param(1, Inject(DI.redis)),
    _ts_param(2, Inject(DI.usersRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof Config === "undefined" ? Object : Config,
        typeof Redis === "undefined" || typeof Redis.Redis === "undefined" ? Object : Redis.Redis,
        typeof UsersRepository === "undefined" ? Object : UsersRepository,
        typeof NotificationEntityService === "undefined" ? Object : NotificationEntityService,
        typeof IdService === "undefined" ? Object : IdService,
        typeof GlobalEventService === "undefined" ? Object : GlobalEventService,
        typeof PushNotificationService === "undefined" ? Object : PushNotificationService,
        typeof CacheService === "undefined" ? Object : CacheService,
        typeof UserListService === "undefined" ? Object : UserListService
    ])
], NotificationService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9jb3JlL05vdGlmaWNhdGlvblNlcnZpY2UudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IHNldFRpbWVvdXQgfSBmcm9tICdub2RlOnRpbWVycy9wcm9taXNlcyc7XG5pbXBvcnQgKiBhcyBSZWRpcyBmcm9tICdpb3JlZGlzJztcbmltcG9ydCB7IEluamVjdCwgSW5qZWN0YWJsZSwgT25BcHBsaWNhdGlvblNodXRkb3duIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHsgSW4gfSBmcm9tICd0eXBlb3JtJztcbmltcG9ydCB7IFJlcGx5RXJyb3IgfSBmcm9tICdpb3JlZGlzJztcbmltcG9ydCB7IERJIH0gZnJvbSAnQC9kaS1zeW1ib2xzLmpzJztcbmltcG9ydCB0eXBlIHsgVXNlcnNSZXBvc2l0b3J5IH0gZnJvbSAnQC9tb2RlbHMvXy5qcyc7XG5pbXBvcnQgdHlwZSB7IE1pVXNlciB9IGZyb20gJ0AvbW9kZWxzL1VzZXIuanMnO1xuaW1wb3J0IHR5cGUgeyBNaU5vdGlmaWNhdGlvbiB9IGZyb20gJ0AvbW9kZWxzL05vdGlmaWNhdGlvbi5qcyc7XG5pbXBvcnQgeyBiaW5kVGhpcyB9IGZyb20gJ0AvZGVjb3JhdG9ycy5qcyc7XG5pbXBvcnQgeyBHbG9iYWxFdmVudFNlcnZpY2UgfSBmcm9tICdAL2NvcmUvR2xvYmFsRXZlbnRTZXJ2aWNlLmpzJztcbmltcG9ydCB7IFB1c2hOb3RpZmljYXRpb25TZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL1B1c2hOb3RpZmljYXRpb25TZXJ2aWNlLmpzJztcbmltcG9ydCB7IE5vdGlmaWNhdGlvbkVudGl0eVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvZW50aXRpZXMvTm90aWZpY2F0aW9uRW50aXR5U2VydmljZS5qcyc7XG5pbXBvcnQgeyBJZFNlcnZpY2UgfSBmcm9tICdAL2NvcmUvSWRTZXJ2aWNlLmpzJztcbmltcG9ydCB7IENhY2hlU2VydmljZSB9IGZyb20gJ0AvY29yZS9DYWNoZVNlcnZpY2UuanMnO1xuaW1wb3J0IHR5cGUgeyBDb25maWcgfSBmcm9tICdAL2NvbmZpZy5qcyc7XG5pbXBvcnQgeyBVc2VyTGlzdFNlcnZpY2UgfSBmcm9tICdAL2NvcmUvVXNlckxpc3RTZXJ2aWNlLmpzJztcbmltcG9ydCB7IEZpbHRlclVuaW9uQnlQcm9wZXJ0eSwgZ3JvdXBlZE5vdGlmaWNhdGlvblR5cGVzLCBvYnNvbGV0ZU5vdGlmaWNhdGlvblR5cGVzIH0gZnJvbSAnQC90eXBlcy5qcyc7XG5pbXBvcnQgeyB0cmFja1Byb21pc2UgfSBmcm9tICdAL21pc2MvcHJvbWlzZS10cmFja2VyLmpzJztcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGNsYXNzIE5vdGlmaWNhdGlvblNlcnZpY2UgaW1wbGVtZW50cyBPbkFwcGxpY2F0aW9uU2h1dGRvd24ge1xuXHQjc2h1dGRvd25Db250cm9sbGVyID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuXG5cdGNvbnN0cnVjdG9yKFxuXHRcdEBJbmplY3QoREkuY29uZmlnKVxuXHRcdHByaXZhdGUgY29uZmlnOiBDb25maWcsXG5cblx0XHRASW5qZWN0KERJLnJlZGlzKVxuXHRcdHByaXZhdGUgcmVkaXNDbGllbnQ6IFJlZGlzLlJlZGlzLFxuXG5cdFx0QEluamVjdChESS51c2Vyc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSB1c2Vyc1JlcG9zaXRvcnk6IFVzZXJzUmVwb3NpdG9yeSxcblxuXHRcdHByaXZhdGUgbm90aWZpY2F0aW9uRW50aXR5U2VydmljZTogTm90aWZpY2F0aW9uRW50aXR5U2VydmljZSxcblx0XHRwcml2YXRlIGlkU2VydmljZTogSWRTZXJ2aWNlLFxuXHRcdHByaXZhdGUgZ2xvYmFsRXZlbnRTZXJ2aWNlOiBHbG9iYWxFdmVudFNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBwdXNoTm90aWZpY2F0aW9uU2VydmljZTogUHVzaE5vdGlmaWNhdGlvblNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBjYWNoZVNlcnZpY2U6IENhY2hlU2VydmljZSxcblx0XHRwcml2YXRlIHVzZXJMaXN0U2VydmljZTogVXNlckxpc3RTZXJ2aWNlLFxuXHQpIHtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgcmVhZEFsbE5vdGlmaWNhdGlvbihcblx0XHR1c2VySWQ6IE1pVXNlclsnaWQnXSxcblx0XHRmb3JjZSA9IGZhbHNlLFxuXHQpIHtcblx0XHRjb25zdCBsYXRlc3RSZWFkTm90aWZpY2F0aW9uSWQgPSBhd2FpdCB0aGlzLnJlZGlzQ2xpZW50LmdldChgbGF0ZXN0UmVhZE5vdGlmaWNhdGlvbjoke3VzZXJJZH1gKTtcblxuXHRcdGNvbnN0IGxhdGVzdE5vdGlmaWNhdGlvbklkc1JlcyA9IGF3YWl0IHRoaXMucmVkaXNDbGllbnQueHJldnJhbmdlKFxuXHRcdFx0YG5vdGlmaWNhdGlvblRpbWVsaW5lOiR7dXNlcklkfWAsXG5cdFx0XHQnKycsXG5cdFx0XHQnLScsXG5cdFx0XHQnQ09VTlQnLCAxKTtcblx0XHRjb25zdCBsYXRlc3ROb3RpZmljYXRpb25JZCA9IGxhdGVzdE5vdGlmaWNhdGlvbklkc1Jlc1swXT8uWzBdO1xuXG5cdFx0aWYgKGxhdGVzdE5vdGlmaWNhdGlvbklkID09IG51bGwpIHJldHVybjtcblxuXHRcdHRoaXMucmVkaXNDbGllbnQuc2V0KGBsYXRlc3RSZWFkTm90aWZpY2F0aW9uOiR7dXNlcklkfWAsIGxhdGVzdE5vdGlmaWNhdGlvbklkKTtcblxuXHRcdGlmIChmb3JjZSB8fCBsYXRlc3RSZWFkTm90aWZpY2F0aW9uSWQgPT0gbnVsbCB8fCAobGF0ZXN0UmVhZE5vdGlmaWNhdGlvbklkIDwgbGF0ZXN0Tm90aWZpY2F0aW9uSWQpKSB7XG5cdFx0XHRyZXR1cm4gdGhpcy5wb3N0UmVhZEFsbE5vdGlmaWNhdGlvbnModXNlcklkKTtcblx0XHR9XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHJpdmF0ZSBwb3N0UmVhZEFsbE5vdGlmaWNhdGlvbnModXNlcklkOiBNaVVzZXJbJ2lkJ10pIHtcblx0XHR0aGlzLmdsb2JhbEV2ZW50U2VydmljZS5wdWJsaXNoTWFpblN0cmVhbSh1c2VySWQsICdyZWFkQWxsTm90aWZpY2F0aW9ucycpO1xuXHRcdHRoaXMucHVzaE5vdGlmaWNhdGlvblNlcnZpY2UucHVzaE5vdGlmaWNhdGlvbih1c2VySWQsICdyZWFkQWxsTm90aWZpY2F0aW9ucycsIHVuZGVmaW5lZCk7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGNyZWF0ZU5vdGlmaWNhdGlvbjxUIGV4dGVuZHMgTWlOb3RpZmljYXRpb25bJ3R5cGUnXT4oXG5cdFx0bm90aWZpZWVJZDogTWlVc2VyWydpZCddLFxuXHRcdHR5cGU6IFQsXG5cdFx0ZGF0YTogT21pdDxGaWx0ZXJVbmlvbkJ5UHJvcGVydHk8TWlOb3RpZmljYXRpb24sICd0eXBlJywgVD4sICd0eXBlJyB8ICdpZCcgfCAnY3JlYXRlZEF0JyB8ICdub3RpZmllcklkJz4sXG5cdFx0bm90aWZpZXJJZD86IE1pVXNlclsnaWQnXSB8IG51bGwsXG5cdCkge1xuXHRcdHRyYWNrUHJvbWlzZShcblx0XHRcdHRoaXMuI2NyZWF0ZU5vdGlmaWNhdGlvbkludGVybmFsKG5vdGlmaWVlSWQsIHR5cGUsIGRhdGEsIG5vdGlmaWVySWQpLFxuXHRcdCk7XG5cdH1cblxuXHRhc3luYyAjY3JlYXRlTm90aWZpY2F0aW9uSW50ZXJuYWw8VCBleHRlbmRzIE1pTm90aWZpY2F0aW9uWyd0eXBlJ10+KFxuXHRcdG5vdGlmaWVlSWQ6IE1pVXNlclsnaWQnXSxcblx0XHR0eXBlOiBULFxuXHRcdGRhdGE6IE9taXQ8RmlsdGVyVW5pb25CeVByb3BlcnR5PE1pTm90aWZpY2F0aW9uLCAndHlwZScsIFQ+LCAndHlwZScgfCAnaWQnIHwgJ2NyZWF0ZWRBdCcgfCAnbm90aWZpZXJJZCc+LFxuXHRcdG5vdGlmaWVySWQ/OiBNaVVzZXJbJ2lkJ10gfCBudWxsLFxuXHQpOiBQcm9taXNlPE1pTm90aWZpY2F0aW9uIHwgbnVsbD4ge1xuXHRcdGNvbnN0IHByb2ZpbGUgPSBhd2FpdCB0aGlzLmNhY2hlU2VydmljZS51c2VyUHJvZmlsZUNhY2hlLmZldGNoKG5vdGlmaWVlSWQpO1xuXG5cdFx0Ly8g5Y+k44GETWlzc2tleeODkOODvOOCuOODp+ODs+OBruOCreODo+ODg+OCt+ODpeOBjOaui+OBo+OBpuOBhOOCi+WPr+iDveaAp+OBjOOBguOCi1xuXHRcdC8vIGVzbGludC1kaXNhYmxlLW5leHQtbGluZSBAdHlwZXNjcmlwdC1lc2xpbnQvbm8tdW5uZWNlc3NhcnktY29uZGl0aW9uXG5cdFx0Y29uc3QgcmVjaWV2ZUNvbmZpZyA9IChwcm9maWxlLm5vdGlmaWNhdGlvblJlY2lldmVDb25maWcgPz8ge30pW3R5cGVdO1xuXHRcdGlmIChyZWNpZXZlQ29uZmlnPy50eXBlID09PSAnbmV2ZXInKSB7XG5cdFx0XHRyZXR1cm4gbnVsbDtcblx0XHR9XG5cblx0XHRpZiAobm90aWZpZXJJZCkge1xuXHRcdFx0aWYgKG5vdGlmaWVlSWQgPT09IG5vdGlmaWVySWQpIHtcblx0XHRcdFx0cmV0dXJuIG51bGw7XG5cdFx0XHR9XG5cblx0XHRcdGNvbnN0IG11dGluZ3MgPSBhd2FpdCB0aGlzLmNhY2hlU2VydmljZS51c2VyTXV0aW5nc0NhY2hlLmZldGNoKG5vdGlmaWVlSWQpO1xuXHRcdFx0aWYgKG11dGluZ3MuaGFzKG5vdGlmaWVySWQpKSB7XG5cdFx0XHRcdHJldHVybiBudWxsO1xuXHRcdFx0fVxuXG5cdFx0XHRpZiAocmVjaWV2ZUNvbmZpZz8udHlwZSA9PT0gJ2ZvbGxvd2luZycpIHtcblx0XHRcdFx0Y29uc3QgaXNGb2xsb3dpbmcgPSBhd2FpdCB0aGlzLmNhY2hlU2VydmljZS51c2VyRm9sbG93aW5nc0NhY2hlLmZldGNoKG5vdGlmaWVlSWQpLnRoZW4oZm9sbG93aW5ncyA9PiBPYmplY3QuaGFzT3duKGZvbGxvd2luZ3MsIG5vdGlmaWVySWQpKTtcblx0XHRcdFx0aWYgKCFpc0ZvbGxvd2luZykge1xuXHRcdFx0XHRcdHJldHVybiBudWxsO1xuXHRcdFx0XHR9XG5cdFx0XHR9IGVsc2UgaWYgKHJlY2lldmVDb25maWc/LnR5cGUgPT09ICdmb2xsb3dlcicpIHtcblx0XHRcdFx0Y29uc3QgaXNGb2xsb3dlciA9IGF3YWl0IHRoaXMuY2FjaGVTZXJ2aWNlLnVzZXJGb2xsb3dpbmdzQ2FjaGUuZmV0Y2gobm90aWZpZXJJZCkudGhlbihmb2xsb3dpbmdzID0+IE9iamVjdC5oYXNPd24oZm9sbG93aW5ncywgbm90aWZpZWVJZCkpO1xuXHRcdFx0XHRpZiAoIWlzRm9sbG93ZXIpIHtcblx0XHRcdFx0XHRyZXR1cm4gbnVsbDtcblx0XHRcdFx0fVxuXHRcdFx0fSBlbHNlIGlmIChyZWNpZXZlQ29uZmlnPy50eXBlID09PSAnbXV0dWFsRm9sbG93Jykge1xuXHRcdFx0XHRjb25zdCBbaXNGb2xsb3dpbmcsIGlzRm9sbG93ZXJdID0gYXdhaXQgUHJvbWlzZS5hbGwoW1xuXHRcdFx0XHRcdHRoaXMuY2FjaGVTZXJ2aWNlLnVzZXJGb2xsb3dpbmdzQ2FjaGUuZmV0Y2gobm90aWZpZWVJZCkudGhlbihmb2xsb3dpbmdzID0+IE9iamVjdC5oYXNPd24oZm9sbG93aW5ncywgbm90aWZpZXJJZCkpLFxuXHRcdFx0XHRcdHRoaXMuY2FjaGVTZXJ2aWNlLnVzZXJGb2xsb3dpbmdzQ2FjaGUuZmV0Y2gobm90aWZpZXJJZCkudGhlbihmb2xsb3dpbmdzID0+IE9iamVjdC5oYXNPd24oZm9sbG93aW5ncywgbm90aWZpZWVJZCkpLFxuXHRcdFx0XHRdKTtcblx0XHRcdFx0aWYgKCEoaXNGb2xsb3dpbmcgJiYgaXNGb2xsb3dlcikpIHtcblx0XHRcdFx0XHRyZXR1cm4gbnVsbDtcblx0XHRcdFx0fVxuXHRcdFx0fSBlbHNlIGlmIChyZWNpZXZlQ29uZmlnPy50eXBlID09PSAnZm9sbG93aW5nT3JGb2xsb3dlcicpIHtcblx0XHRcdFx0Y29uc3QgW2lzRm9sbG93aW5nLCBpc0ZvbGxvd2VyXSA9IGF3YWl0IFByb21pc2UuYWxsKFtcblx0XHRcdFx0XHR0aGlzLmNhY2hlU2VydmljZS51c2VyRm9sbG93aW5nc0NhY2hlLmZldGNoKG5vdGlmaWVlSWQpLnRoZW4oZm9sbG93aW5ncyA9PiBPYmplY3QuaGFzT3duKGZvbGxvd2luZ3MsIG5vdGlmaWVySWQpKSxcblx0XHRcdFx0XHR0aGlzLmNhY2hlU2VydmljZS51c2VyRm9sbG93aW5nc0NhY2hlLmZldGNoKG5vdGlmaWVySWQpLnRoZW4oZm9sbG93aW5ncyA9PiBPYmplY3QuaGFzT3duKGZvbGxvd2luZ3MsIG5vdGlmaWVlSWQpKSxcblx0XHRcdFx0XSk7XG5cdFx0XHRcdGlmICghaXNGb2xsb3dpbmcgJiYgIWlzRm9sbG93ZXIpIHtcblx0XHRcdFx0XHRyZXR1cm4gbnVsbDtcblx0XHRcdFx0fVxuXHRcdFx0fSBlbHNlIGlmIChyZWNpZXZlQ29uZmlnPy50eXBlID09PSAnbGlzdCcpIHtcblx0XHRcdFx0Y29uc3QgaXNNZW1iZXIgPSBhd2FpdCB0aGlzLnVzZXJMaXN0U2VydmljZS5tZW1iZXJzQ2FjaGUuZmV0Y2gocmVjaWV2ZUNvbmZpZy51c2VyTGlzdElkKS50aGVuKG1lbWJlcnMgPT4gbWVtYmVycy5oYXMobm90aWZpZXJJZCkpO1xuXHRcdFx0XHRpZiAoIWlzTWVtYmVyKSB7XG5cdFx0XHRcdFx0cmV0dXJuIG51bGw7XG5cdFx0XHRcdH1cblx0XHRcdH1cblx0XHR9XG5cblx0XHRjb25zdCBjcmVhdGVkQXQgPSBuZXcgRGF0ZSgpO1xuXHRcdGxldCBub3RpZmljYXRpb246IEZpbHRlclVuaW9uQnlQcm9wZXJ0eTxNaU5vdGlmaWNhdGlvbiwgJ3R5cGUnLCBUPjtcblx0XHRsZXQgcmVkaXNJZDogc3RyaW5nO1xuXG5cdFx0ZG8ge1xuXHRcdFx0bm90aWZpY2F0aW9uID0ge1xuXHRcdFx0XHRpZDogdGhpcy5pZFNlcnZpY2UuZ2VuKCksXG5cdFx0XHRcdGNyZWF0ZWRBdCxcblx0XHRcdFx0dHlwZTogdHlwZSxcblx0XHRcdFx0Li4uKG5vdGlmaWVySWQgPyB7XG5cdFx0XHRcdFx0bm90aWZpZXJJZCxcblx0XHRcdFx0fSA6IHt9KSxcblx0XHRcdFx0Li4uZGF0YSxcblx0XHRcdH0gYXMgdW5rbm93biBhcyBGaWx0ZXJVbmlvbkJ5UHJvcGVydHk8TWlOb3RpZmljYXRpb24sICd0eXBlJywgVD47XG5cblx0XHRcdHRyeSB7XG5cdFx0XHRcdHJlZGlzSWQgPSAoYXdhaXQgdGhpcy5yZWRpc0NsaWVudC54YWRkKFxuXHRcdFx0XHRcdGBub3RpZmljYXRpb25UaW1lbGluZToke25vdGlmaWVlSWR9YCxcblx0XHRcdFx0XHQnTUFYTEVOJywgJ34nLCB0aGlzLmNvbmZpZy5wZXJVc2VyTm90aWZpY2F0aW9uc01heENvdW50LnRvU3RyaW5nKCksXG5cdFx0XHRcdFx0dGhpcy50b1hMaXN0SWQobm90aWZpY2F0aW9uLmlkKSxcblx0XHRcdFx0XHQnZGF0YScsIEpTT04uc3RyaW5naWZ5KG5vdGlmaWNhdGlvbikpKSE7XG5cdFx0XHR9IGNhdGNoIChlKSB7XG5cdFx0XHRcdC8vIFRoZSBJRCBzcGVjaWZpZWQgaW4gWEFERCBpcyBlcXVhbCBvciBzbWFsbGVyIHRoYW4gdGhlIHRhcmdldCBzdHJlYW0gdG9wIGl0ZW0g44Gn5aSx5pWX44GZ44KL44GT44Go44GM44GC44KL44Gu44Gn44Oq44OI44Op44KkXG5cdFx0XHRcdGlmIChlIGluc3RhbmNlb2YgUmVwbHlFcnJvcikgY29udGludWU7XG5cdFx0XHRcdHRocm93IGU7XG5cdFx0XHR9XG5cblx0XHRcdGJyZWFrO1xuXHRcdFx0Ly8gZXNsaW50LWRpc2FibGUtbmV4dC1saW5lIEB0eXBlc2NyaXB0LWVzbGludC9uby11bm5lY2Vzc2FyeS1jb25kaXRpb25cblx0XHR9IHdoaWxlICh0cnVlKTtcblxuXHRcdGNvbnN0IHBhY2tlZCA9IGF3YWl0IHRoaXMubm90aWZpY2F0aW9uRW50aXR5U2VydmljZS5wYWNrKG5vdGlmaWNhdGlvbiwgbm90aWZpZWVJZCwge30pO1xuXG5cdFx0aWYgKHBhY2tlZCA9PSBudWxsKSByZXR1cm4gbnVsbDtcblxuXHRcdC8vIFB1Ymxpc2ggbm90aWZpY2F0aW9uIGV2ZW50XG5cdFx0dGhpcy5nbG9iYWxFdmVudFNlcnZpY2UucHVibGlzaE1haW5TdHJlYW0obm90aWZpZWVJZCwgJ25vdGlmaWNhdGlvbicsIHBhY2tlZCk7XG5cblx0XHQvLyAy56eS57WM44Gj44Gm44KCKOS7iuWbnuS9nOaIkOOBl+OBnynpgJrnn6XjgYzml6Loqq3jgavjgarjgonjgarjgYvjgaPjgZ/jgonjgIzmnKroqq3jga7pgJrnn6XjgYzjgYLjgorjgb7jgZnjgojjgI3jgqTjg5njg7Pjg4jjgpLnmbrooYzjgZnjgotcblx0XHQvLyDjg4bjgrnjg4jpgJrnn6Xjga7loLTlkIjjga/ljbPmmYLnmbrooYxcblx0XHRjb25zdCBpbnRlcnZhbCA9IG5vdGlmaWNhdGlvbi50eXBlID09PSAndGVzdCcgPyAwIDogMjAwMDtcblx0XHRzZXRUaW1lb3V0KGludGVydmFsLCAndW5yZWFkIG5vdGlmaWNhdGlvbicsIHsgc2lnbmFsOiB0aGlzLiNzaHV0ZG93bkNvbnRyb2xsZXIuc2lnbmFsIH0pLnRoZW4oYXN5bmMgKCkgPT4ge1xuXHRcdFx0Y29uc3QgbGF0ZXN0UmVhZE5vdGlmaWNhdGlvbklkID0gYXdhaXQgdGhpcy5yZWRpc0NsaWVudC5nZXQoYGxhdGVzdFJlYWROb3RpZmljYXRpb246JHtub3RpZmllZUlkfWApO1xuXHRcdFx0aWYgKGxhdGVzdFJlYWROb3RpZmljYXRpb25JZCAmJiAobGF0ZXN0UmVhZE5vdGlmaWNhdGlvbklkID49IHJlZGlzSWQpKSByZXR1cm47XG5cblx0XHRcdHRoaXMuZ2xvYmFsRXZlbnRTZXJ2aWNlLnB1Ymxpc2hNYWluU3RyZWFtKG5vdGlmaWVlSWQsICd1bnJlYWROb3RpZmljYXRpb24nLCBwYWNrZWQpO1xuXHRcdFx0dGhpcy5wdXNoTm90aWZpY2F0aW9uU2VydmljZS5wdXNoTm90aWZpY2F0aW9uKG5vdGlmaWVlSWQsICdub3RpZmljYXRpb24nLCBwYWNrZWQpO1xuXG5cdFx0XHRpZiAodHlwZSA9PT0gJ2ZvbGxvdycpIHRoaXMuZW1haWxOb3RpZmljYXRpb25Gb2xsb3cobm90aWZpZWVJZCwgYXdhaXQgdGhpcy51c2Vyc1JlcG9zaXRvcnkuZmluZE9uZUJ5T3JGYWlsKHsgaWQ6IG5vdGlmaWVySWQhIH0pKTtcblx0XHRcdGlmICh0eXBlID09PSAncmVjZWl2ZUZvbGxvd1JlcXVlc3QnKSB0aGlzLmVtYWlsTm90aWZpY2F0aW9uUmVjZWl2ZUZvbGxvd1JlcXVlc3Qobm90aWZpZWVJZCwgYXdhaXQgdGhpcy51c2Vyc1JlcG9zaXRvcnkuZmluZE9uZUJ5T3JGYWlsKHsgaWQ6IG5vdGlmaWVySWQhIH0pKTtcblx0XHR9LCAoKSA9PiB7IC8qIGFib3J0ZWQsIGlnbm9yZSBpdCAqLyB9KTtcblxuXHRcdHJldHVybiBub3RpZmljYXRpb247XG5cdH1cblxuXHQvLyBUT0RPXG5cdC8vY29uc3QgbG9jYWxlcyA9IGF3YWl0IGltcG9ydCgnaTE4bicpO1xuXG5cdC8vIFRPRE86IGxvY2FsZSDjg5XjgqHjgqTjg6vjgpLjgq/jg6njgqTjgqLjg7Pjg4jnlKjjgajjgrXjg7zjg5Djg7znlKjjgafliIbjgZHjgZ/jgYRcblxuXHRAYmluZFRoaXNcblx0cHJpdmF0ZSBhc3luYyBlbWFpbE5vdGlmaWNhdGlvbkZvbGxvdyh1c2VySWQ6IE1pVXNlclsnaWQnXSwgZm9sbG93ZXI6IE1pVXNlcikge1xuXHRcdC8qXG5cdFx0Y29uc3QgdXNlclByb2ZpbGUgPSBhd2FpdCBVc2VyUHJvZmlsZXMuZmluZE9uZUJ5T3JGYWlsKHsgdXNlcklkOiB1c2VySWQgfSk7XG5cdFx0aWYgKCF1c2VyUHJvZmlsZS5lbWFpbCB8fCAhdXNlclByb2ZpbGUuZW1haWxOb3RpZmljYXRpb25UeXBlcy5pbmNsdWRlcygnZm9sbG93JykpIHJldHVybjtcblx0XHRjb25zdCBsb2NhbGUgPSBsb2NhbGVzW3VzZXJQcm9maWxlLmxhbmcgPz8gJ2phLUpQJ107XG5cdFx0Y29uc3QgaTE4biA9IG5ldyBJMThuKGxvY2FsZSk7XG5cdFx0Ly8gVE9ETzogcmVuZGVyIHVzZXIgaW5mb3JtYXRpb24gaHRtbFxuXHRcdHNlbmRFbWFpbCh1c2VyUHJvZmlsZS5lbWFpbCwgaTE4bi50KCdfZW1haWwuX2ZvbGxvdy50aXRsZScpLCBgJHtmb2xsb3dlci5uYW1lfSAoQCR7QWNjdC50b1N0cmluZyhmb2xsb3dlcil9KWAsIGAke2ZvbGxvd2VyLm5hbWV9IChAJHtBY2N0LnRvU3RyaW5nKGZvbGxvd2VyKX0pYCk7XG5cdFx0Ki9cblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwcml2YXRlIGFzeW5jIGVtYWlsTm90aWZpY2F0aW9uUmVjZWl2ZUZvbGxvd1JlcXVlc3QodXNlcklkOiBNaVVzZXJbJ2lkJ10sIGZvbGxvd2VyOiBNaVVzZXIpIHtcblx0XHQvKlxuXHRcdGNvbnN0IHVzZXJQcm9maWxlID0gYXdhaXQgVXNlclByb2ZpbGVzLmZpbmRPbmVCeU9yRmFpbCh7IHVzZXJJZDogdXNlcklkIH0pO1xuXHRcdGlmICghdXNlclByb2ZpbGUuZW1haWwgfHwgIXVzZXJQcm9maWxlLmVtYWlsTm90aWZpY2F0aW9uVHlwZXMuaW5jbHVkZXMoJ3JlY2VpdmVGb2xsb3dSZXF1ZXN0JykpIHJldHVybjtcblx0XHRjb25zdCBsb2NhbGUgPSBsb2NhbGVzW3VzZXJQcm9maWxlLmxhbmcgPz8gJ2phLUpQJ107XG5cdFx0Y29uc3QgaTE4biA9IG5ldyBJMThuKGxvY2FsZSk7XG5cdFx0Ly8gVE9ETzogcmVuZGVyIHVzZXIgaW5mb3JtYXRpb24gaHRtbFxuXHRcdHNlbmRFbWFpbCh1c2VyUHJvZmlsZS5lbWFpbCwgaTE4bi50KCdfZW1haWwuX3JlY2VpdmVGb2xsb3dSZXF1ZXN0LnRpdGxlJyksIGAke2ZvbGxvd2VyLm5hbWV9IChAJHtBY2N0LnRvU3RyaW5nKGZvbGxvd2VyKX0pYCwgYCR7Zm9sbG93ZXIubmFtZX0gKEAke0FjY3QudG9TdHJpbmcoZm9sbG93ZXIpfSlgKTtcblx0XHQqL1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyBmbHVzaEFsbE5vdGlmaWNhdGlvbnModXNlcklkOiBNaVVzZXJbJ2lkJ10pIHtcblx0XHRhd2FpdCBQcm9taXNlLmFsbChbXG5cdFx0XHR0aGlzLnJlZGlzQ2xpZW50LmRlbChgbm90aWZpY2F0aW9uVGltZWxpbmU6JHt1c2VySWR9YCksXG5cdFx0XHR0aGlzLnJlZGlzQ2xpZW50LmRlbChgbGF0ZXN0UmVhZE5vdGlmaWNhdGlvbjoke3VzZXJJZH1gKSxcblx0XHRdKTtcblx0XHR0aGlzLmdsb2JhbEV2ZW50U2VydmljZS5wdWJsaXNoTWFpblN0cmVhbSh1c2VySWQsICdub3RpZmljYXRpb25GbHVzaGVkJyk7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGRpc3Bvc2UoKTogdm9pZCB7XG5cdFx0dGhpcy4jc2h1dGRvd25Db250cm9sbGVyLmFib3J0KCk7XG5cdH1cblxuXHRwcml2YXRlIHRvWExpc3RJZChpZDogc3RyaW5nKTogc3RyaW5nIHtcblx0XHRjb25zdCB7IGRhdGUsIGFkZGl0aW9uYWwgfSA9IHRoaXMuaWRTZXJ2aWNlLnBhcnNlRnVsbChpZCk7XG5cdFx0cmV0dXJuIGRhdGUudG9TdHJpbmcoKSArICctJyArIGFkZGl0aW9uYWwudG9TdHJpbmcoKTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgZ2V0Tm90aWZpY2F0aW9ucyhcblx0XHR1c2VySWQ6IE1pVXNlclsnaWQnXSxcblx0XHR7XG5cdFx0XHRzaW5jZUlkLFxuXHRcdFx0dW50aWxJZCxcblx0XHRcdGxpbWl0ID0gMjAsXG5cdFx0XHRpbmNsdWRlVHlwZXMsXG5cdFx0XHRleGNsdWRlVHlwZXMsXG5cdFx0fToge1xuXHRcdFx0c2luY2VJZD86IHN0cmluZyxcblx0XHRcdHVudGlsSWQ/OiBzdHJpbmcsXG5cdFx0XHRsaW1pdD86IG51bWJlcixcblx0XHRcdC8vIGFueSBleHRyYSB0eXBlcyBhcmUgYWxsb3dlZCwgdGhvc2UgYXJlIG5vLW9wXG5cdFx0XHRpbmNsdWRlVHlwZXM/OiAoTWlOb3RpZmljYXRpb25bJ3R5cGUnXSB8IHN0cmluZylbXSxcblx0XHRcdGV4Y2x1ZGVUeXBlcz86IChNaU5vdGlmaWNhdGlvblsndHlwZSddIHwgc3RyaW5nKVtdLFxuXHRcdH0sXG5cdCk6IFByb21pc2U8TWlOb3RpZmljYXRpb25bXT4ge1xuXHRcdGxldCBzaW5jZVRpbWUgPSBzaW5jZUlkID8gdGhpcy50b1hMaXN0SWQoc2luY2VJZCkgOiBudWxsO1xuXHRcdGxldCB1bnRpbFRpbWUgPSB1bnRpbElkID8gdGhpcy50b1hMaXN0SWQodW50aWxJZCkgOiBudWxsO1xuXG5cdFx0bGV0IG5vdGlmaWNhdGlvbnM6IE1pTm90aWZpY2F0aW9uW107XG5cdFx0Zm9yICg7IDspIHtcblx0XHRcdGxldCBub3RpZmljYXRpb25zUmVzOiBbaWQ6IHN0cmluZywgZmllbGRzOiBzdHJpbmdbXV1bXTtcblxuXHRcdFx0Ly8gc2luY2VpZOOBruOBv+OBruWgtOWQiOOBr+WPpOOBhOmghuOAgeOBneOBhuOBp+OBquOBhOWgtOWQiOOBr+aWsOOBl+OBhOmghuOAgiBRdWVyeVNlcnZpY2UubWFrZVBhZ2luYXRpb25RdWVyeeOCguWPgueFp1xuXHRcdFx0aWYgKHNpbmNlVGltZSAmJiAhdW50aWxUaW1lKSB7XG5cdFx0XHRcdG5vdGlmaWNhdGlvbnNSZXMgPSBhd2FpdCB0aGlzLnJlZGlzQ2xpZW50LnhyYW5nZShcblx0XHRcdFx0XHRgbm90aWZpY2F0aW9uVGltZWxpbmU6JHt1c2VySWR9YCxcblx0XHRcdFx0XHQnKCcgKyBzaW5jZVRpbWUsXG5cdFx0XHRcdFx0JysnLFxuXHRcdFx0XHRcdCdDT1VOVCcsIGxpbWl0KTtcblx0XHRcdH0gZWxzZSB7XG5cdFx0XHRcdG5vdGlmaWNhdGlvbnNSZXMgPSBhd2FpdCB0aGlzLnJlZGlzQ2xpZW50LnhyZXZyYW5nZShcblx0XHRcdFx0XHRgbm90aWZpY2F0aW9uVGltZWxpbmU6JHt1c2VySWR9YCxcblx0XHRcdFx0XHR1bnRpbFRpbWUgPyAnKCcgKyB1bnRpbFRpbWUgOiAnKycsXG5cdFx0XHRcdFx0c2luY2VUaW1lID8gJygnICsgc2luY2VUaW1lIDogJy0nLFxuXHRcdFx0XHRcdCdDT1VOVCcsIGxpbWl0KTtcblx0XHRcdH1cblxuXHRcdFx0aWYgKG5vdGlmaWNhdGlvbnNSZXMubGVuZ3RoID09PSAwKSB7XG5cdFx0XHRcdHJldHVybiBbXTtcblx0XHRcdH1cblxuXHRcdFx0bm90aWZpY2F0aW9ucyA9IG5vdGlmaWNhdGlvbnNSZXMubWFwKHggPT4gSlNPTi5wYXJzZSh4WzFdWzFdKSkgYXMgTWlOb3RpZmljYXRpb25bXTtcblxuXHRcdFx0aWYgKGluY2x1ZGVUeXBlcyAmJiBpbmNsdWRlVHlwZXMubGVuZ3RoID4gMCkge1xuXHRcdFx0XHRub3RpZmljYXRpb25zID0gbm90aWZpY2F0aW9ucy5maWx0ZXIobm90aWZpY2F0aW9uID0+IGluY2x1ZGVUeXBlcy5pbmNsdWRlcyhub3RpZmljYXRpb24udHlwZSkpO1xuXHRcdFx0fSBlbHNlIGlmIChleGNsdWRlVHlwZXMgJiYgZXhjbHVkZVR5cGVzLmxlbmd0aCA+IDApIHtcblx0XHRcdFx0bm90aWZpY2F0aW9ucyA9IG5vdGlmaWNhdGlvbnMuZmlsdGVyKG5vdGlmaWNhdGlvbiA9PiAhZXhjbHVkZVR5cGVzLmluY2x1ZGVzKG5vdGlmaWNhdGlvbi50eXBlKSk7XG5cdFx0XHR9XG5cblx0XHRcdGlmIChub3RpZmljYXRpb25zLmxlbmd0aCAhPT0gMCkge1xuXHRcdFx0XHQvLyDpgJrnn6XjgYzvvJHku7bku6XkuIrjgYLjgovloLTlkIjjga/ov5TjgZlcblx0XHRcdFx0YnJlYWs7XG5cdFx0XHR9XG5cblx0XHRcdC8vIOODleOCo+ODq+OCv+OBl+OBn+OBk+OBqOOBp+mAmuefpeOBjDDku7bjgavjgarjgaPjgZ/loLTlkIjjgIHmrKHjga7jg5rjg7zjgrjjgpLlj5blvpfjgZnjgotcblx0XHRcdGlmIChzaW5jZUlkICYmICF1bnRpbElkKSB7XG5cdFx0XHRcdHNpbmNlVGltZSA9IG5vdGlmaWNhdGlvbnNSZXNbbm90aWZpY2F0aW9uc1Jlcy5sZW5ndGggLSAxXVswXTtcblx0XHRcdH0gZWxzZSB7XG5cdFx0XHRcdHVudGlsVGltZSA9IG5vdGlmaWNhdGlvbnNSZXNbbm90aWZpY2F0aW9uc1Jlcy5sZW5ndGggLSAxXVswXTtcblx0XHRcdH1cblx0XHR9XG5cblx0XHRyZXR1cm4gbm90aWZpY2F0aW9ucztcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgb25BcHBsaWNhdGlvblNodXRkb3duKHNpZ25hbD86IHN0cmluZyB8IHVuZGVmaW5lZCk6IHZvaWQge1xuXHRcdHRoaXMuZGlzcG9zZSgpO1xuXHR9XG59XG4iXSwibmFtZXMiOlsic2V0VGltZW91dCIsIlJlZGlzIiwiSW5qZWN0IiwiSW5qZWN0YWJsZSIsIlJlcGx5RXJyb3IiLCJESSIsImJpbmRUaGlzIiwiR2xvYmFsRXZlbnRTZXJ2aWNlIiwiUHVzaE5vdGlmaWNhdGlvblNlcnZpY2UiLCJOb3RpZmljYXRpb25FbnRpdHlTZXJ2aWNlIiwiSWRTZXJ2aWNlIiwiQ2FjaGVTZXJ2aWNlIiwiVXNlckxpc3RTZXJ2aWNlIiwidHJhY2tQcm9taXNlIiwiTm90aWZpY2F0aW9uU2VydmljZSIsIkFib3J0Q29udHJvbGxlciIsImNvbmZpZyIsInJlZGlzQ2xpZW50IiwidXNlcnNSZXBvc2l0b3J5Iiwibm90aWZpY2F0aW9uRW50aXR5U2VydmljZSIsImlkU2VydmljZSIsImdsb2JhbEV2ZW50U2VydmljZSIsInB1c2hOb3RpZmljYXRpb25TZXJ2aWNlIiwiY2FjaGVTZXJ2aWNlIiwidXNlckxpc3RTZXJ2aWNlIiwicmVhZEFsbE5vdGlmaWNhdGlvbiIsInVzZXJJZCIsImZvcmNlIiwibGF0ZXN0UmVhZE5vdGlmaWNhdGlvbklkIiwiZ2V0IiwibGF0ZXN0Tm90aWZpY2F0aW9uSWRzUmVzIiwieHJldnJhbmdlIiwibGF0ZXN0Tm90aWZpY2F0aW9uSWQiLCJzZXQiLCJwb3N0UmVhZEFsbE5vdGlmaWNhdGlvbnMiLCJwdWJsaXNoTWFpblN0cmVhbSIsInB1c2hOb3RpZmljYXRpb24iLCJ1bmRlZmluZWQiLCJjcmVhdGVOb3RpZmljYXRpb24iLCJub3RpZmllZUlkIiwidHlwZSIsImRhdGEiLCJub3RpZmllcklkIiwicHJvZmlsZSIsInVzZXJQcm9maWxlQ2FjaGUiLCJmZXRjaCIsInJlY2lldmVDb25maWciLCJub3RpZmljYXRpb25SZWNpZXZlQ29uZmlnIiwibXV0aW5ncyIsInVzZXJNdXRpbmdzQ2FjaGUiLCJoYXMiLCJpc0ZvbGxvd2luZyIsInVzZXJGb2xsb3dpbmdzQ2FjaGUiLCJ0aGVuIiwiZm9sbG93aW5ncyIsIk9iamVjdCIsImhhc093biIsImlzRm9sbG93ZXIiLCJQcm9taXNlIiwiYWxsIiwiaXNNZW1iZXIiLCJtZW1iZXJzQ2FjaGUiLCJ1c2VyTGlzdElkIiwibWVtYmVycyIsImNyZWF0ZWRBdCIsIkRhdGUiLCJub3RpZmljYXRpb24iLCJyZWRpc0lkIiwiaWQiLCJnZW4iLCJ4YWRkIiwicGVyVXNlck5vdGlmaWNhdGlvbnNNYXhDb3VudCIsInRvU3RyaW5nIiwidG9YTGlzdElkIiwiSlNPTiIsInN0cmluZ2lmeSIsImUiLCJwYWNrZWQiLCJwYWNrIiwiaW50ZXJ2YWwiLCJzaWduYWwiLCJlbWFpbE5vdGlmaWNhdGlvbkZvbGxvdyIsImZpbmRPbmVCeU9yRmFpbCIsImVtYWlsTm90aWZpY2F0aW9uUmVjZWl2ZUZvbGxvd1JlcXVlc3QiLCJmb2xsb3dlciIsImZsdXNoQWxsTm90aWZpY2F0aW9ucyIsImRlbCIsImRpc3Bvc2UiLCJhYm9ydCIsImRhdGUiLCJhZGRpdGlvbmFsIiwicGFyc2VGdWxsIiwiZ2V0Tm90aWZpY2F0aW9ucyIsInNpbmNlSWQiLCJ1bnRpbElkIiwibGltaXQiLCJpbmNsdWRlVHlwZXMiLCJleGNsdWRlVHlwZXMiLCJzaW5jZVRpbWUiLCJ1bnRpbFRpbWUiLCJub3RpZmljYXRpb25zIiwibm90aWZpY2F0aW9uc1JlcyIsInhyYW5nZSIsImxlbmd0aCIsIm1hcCIsIngiLCJwYXJzZSIsImZpbHRlciIsImluY2x1ZGVzIiwib25BcHBsaWNhdGlvblNodXRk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