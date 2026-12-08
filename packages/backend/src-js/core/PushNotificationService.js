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
import push from "web-push";
import * as Redis from "ioredis";
import { DI } from "../di-symbols.js";
import { getNoteSummary } from "../misc/get-note-summary.js";
import { bindThis } from "../decorators.js";
import { RedisKVCache } from "../misc/cache.js";
// Reduce length because push message servers have character limits
function truncateBody(type, body) {
    if (typeof body !== 'object') return body;
    return {
        ...body,
        ...'note' in body && body.note ? {
            note: {
                ...body.note,
                // textをgetNoteSummaryしたものに置き換える
                text: getNoteSummary('type' in body && body.type === 'renote' ? body.note.renote : body.note),
                cw: undefined,
                reply: undefined,
                renote: undefined,
                user: type === 'notification' ? undefined : body.note.user
            }
        } : {}
    };
}
export class PushNotificationService {
    config;
    meta;
    redisClient;
    swSubscriptionsRepository;
    subscriptionsCache;
    constructor(config, meta, redisClient, swSubscriptionsRepository){
        this.config = config;
        this.meta = meta;
        this.redisClient = redisClient;
        this.swSubscriptionsRepository = swSubscriptionsRepository;
        this.subscriptionsCache = new RedisKVCache(this.redisClient, 'userSwSubscriptions', {
            lifetime: 1000 * 60 * 60 * 1,
            memoryCacheLifetime: 1000 * 60 * 3,
            fetcher: (key)=>this.swSubscriptionsRepository.findBy({
                    userId: key
                }),
            toRedisConverter: (value)=>JSON.stringify(value),
            fromRedisConverter: (value)=>JSON.parse(value)
        });
    }
    async pushNotification(userId, type, body) {
        if (!this.meta.enableServiceWorker || this.meta.swPublicKey == null || this.meta.swPrivateKey == null) return;
        // アプリケーションの連絡先と、サーバーサイドの鍵ペアの情報を登録
        push.setVapidDetails(this.config.url, this.meta.swPublicKey, this.meta.swPrivateKey);
        const subscriptions = await this.subscriptionsCache.fetch(userId);
        for (const subscription of subscriptions){
            if ([
                'readAllNotifications'
            ].includes(type) && !subscription.sendReadMessage) continue;
            const pushSubscription = {
                endpoint: subscription.endpoint,
                keys: {
                    auth: subscription.auth,
                    p256dh: subscription.publickey
                }
            };
            push.sendNotification(pushSubscription, JSON.stringify({
                type,
                body: type === 'notification' || type === 'unreadAntennaNote' ? truncateBody(type, body) : body,
                userId,
                dateTime: Date.now()
            }), {
                proxy: this.config.proxy
            }).catch((err)=>{
                //swLogger.info(err.statusCode);
                //swLogger.info(err.headers);
                //swLogger.info(err.body);
                if (err.statusCode === 410) {
                    this.swSubscriptionsRepository.delete({
                        userId: userId,
                        endpoint: subscription.endpoint,
                        auth: subscription.auth,
                        publickey: subscription.publickey
                    }).then(()=>{
                        this.refreshCache(userId);
                    });
                }
            });
        }
    }
    refreshCache(userId) {
        this.subscriptionsCache.refresh(userId);
    }
    dispose() {
        this.subscriptionsCache.dispose();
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
        typeof T === "undefined" ? Object : T,
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], PushNotificationService.prototype, "pushNotification", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        String
    ]),
    _ts_metadata("design:returntype", void 0)
], PushNotificationService.prototype, "refreshCache", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", []),
    _ts_metadata("design:returntype", void 0)
], PushNotificationService.prototype, "dispose", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object
    ]),
    _ts_metadata("design:returntype", void 0)
], PushNotificationService.prototype, "onApplicationShutdown", null);
PushNotificationService = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.config)),
    _ts_param(1, Inject(DI.meta)),
    _ts_param(2, Inject(DI.redis)),
    _ts_param(3, Inject(DI.swSubscriptionsRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof Config === "undefined" ? Object : Config,
        typeof MiMeta === "undefined" ? Object : MiMeta,
        typeof Redis === "undefined" || typeof Redis.Redis === "undefined" ? Object : Redis.Redis,
        typeof SwSubscriptionsRepository === "undefined" ? Object : SwSubscriptionsRepository
    ])
], PushNotificationService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9jb3JlL1B1c2hOb3RpZmljYXRpb25TZXJ2aWNlLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBJbmplY3QsIEluamVjdGFibGUsIE9uQXBwbGljYXRpb25TaHV0ZG93biB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCBwdXNoIGZyb20gJ3dlYi1wdXNoJztcbmltcG9ydCAqIGFzIFJlZGlzIGZyb20gJ2lvcmVkaXMnO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuaW1wb3J0IHR5cGUgeyBDb25maWcgfSBmcm9tICdAL2NvbmZpZy5qcyc7XG5pbXBvcnQgdHlwZSB7IFBhY2tlZCB9IGZyb20gJ0AvbWlzYy9qc29uLXNjaGVtYS5qcyc7XG5pbXBvcnQgeyBnZXROb3RlU3VtbWFyeSB9IGZyb20gJ0AvbWlzYy9nZXQtbm90ZS1zdW1tYXJ5LmpzJztcbmltcG9ydCB0eXBlIHsgTWlNZXRhLCBNaVN3U3Vic2NyaXB0aW9uLCBTd1N1YnNjcmlwdGlvbnNSZXBvc2l0b3J5IH0gZnJvbSAnQC9tb2RlbHMvXy5qcyc7XG5pbXBvcnQgeyBiaW5kVGhpcyB9IGZyb20gJ0AvZGVjb3JhdG9ycy5qcyc7XG5pbXBvcnQgeyBSZWRpc0tWQ2FjaGUgfSBmcm9tICdAL21pc2MvY2FjaGUuanMnO1xuXG4vLyBEZWZpbmVkIGFsc28gcGFja2FnZXMvc3cvdHlwZXMudHMjTDEzXG50eXBlIFB1c2hOb3RpZmljYXRpb25zVHlwZXMgPSB7XG5cdCdub3RpZmljYXRpb24nOiBQYWNrZWQ8J05vdGlmaWNhdGlvbic+O1xuXHQndW5yZWFkQW50ZW5uYU5vdGUnOiB7XG5cdFx0YW50ZW5uYTogeyBpZDogc3RyaW5nLCBuYW1lOiBzdHJpbmcgfTtcblx0XHRub3RlOiBQYWNrZWQ8J05vdGUnPjtcblx0fTtcblx0J3JlYWRBbGxOb3RpZmljYXRpb25zJzogdW5kZWZpbmVkO1xuXHRuZXdDaGF0TWVzc2FnZTogUGFja2VkPCdDaGF0TWVzc2FnZSc+O1xufTtcblxuLy8gUmVkdWNlIGxlbmd0aCBiZWNhdXNlIHB1c2ggbWVzc2FnZSBzZXJ2ZXJzIGhhdmUgY2hhcmFjdGVyIGxpbWl0c1xuZnVuY3Rpb24gdHJ1bmNhdGVCb2R5PFQgZXh0ZW5kcyBrZXlvZiBQdXNoTm90aWZpY2F0aW9uc1R5cGVzPih0eXBlOiBULCBib2R5OiBQdXNoTm90aWZpY2F0aW9uc1R5cGVzW1RdKTogUHVzaE5vdGlmaWNhdGlvbnNUeXBlc1tUXSB7XG5cdGlmICh0eXBlb2YgYm9keSAhPT0gJ29iamVjdCcpIHJldHVybiBib2R5O1xuXG5cdHJldHVybiB7XG5cdFx0Li4uYm9keSxcblx0XHQuLi4oKCdub3RlJyBpbiBib2R5ICYmIGJvZHkubm90ZSkgPyB7XG5cdFx0XHRub3RlOiB7XG5cdFx0XHRcdC4uLmJvZHkubm90ZSxcblx0XHRcdFx0Ly8gdGV4dOOCkmdldE5vdGVTdW1tYXJ544GX44Gf44KC44Gu44Gr572u44GN5o+b44GI44KLXG5cdFx0XHRcdHRleHQ6IGdldE5vdGVTdW1tYXJ5KCgndHlwZScgaW4gYm9keSAmJiBib2R5LnR5cGUgPT09ICdyZW5vdGUnKSA/IGJvZHkubm90ZS5yZW5vdGUgYXMgUGFja2VkPCdOb3RlJz4gOiBib2R5Lm5vdGUpLFxuXG5cdFx0XHRcdGN3OiB1bmRlZmluZWQsXG5cdFx0XHRcdHJlcGx5OiB1bmRlZmluZWQsXG5cdFx0XHRcdHJlbm90ZTogdW5kZWZpbmVkLFxuXHRcdFx0XHR1c2VyOiB0eXBlID09PSAnbm90aWZpY2F0aW9uJyA/IHVuZGVmaW5lZCBhcyBhbnkgOiBib2R5Lm5vdGUudXNlcixcblx0XHRcdH0sXG5cdFx0fSA6IHt9KSxcblx0fTtcbn1cblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGNsYXNzIFB1c2hOb3RpZmljYXRpb25TZXJ2aWNlIGltcGxlbWVudHMgT25BcHBsaWNhdGlvblNodXRkb3duIHtcblx0cHJpdmF0ZSBzdWJzY3JpcHRpb25zQ2FjaGU6IFJlZGlzS1ZDYWNoZTxNaVN3U3Vic2NyaXB0aW9uW10+O1xuXG5cdGNvbnN0cnVjdG9yKFxuXHRcdEBJbmplY3QoREkuY29uZmlnKVxuXHRcdHByaXZhdGUgY29uZmlnOiBDb25maWcsXG5cblx0XHRASW5qZWN0KERJLm1ldGEpXG5cdFx0cHJpdmF0ZSBtZXRhOiBNaU1ldGEsXG5cblx0XHRASW5qZWN0KERJLnJlZGlzKVxuXHRcdHByaXZhdGUgcmVkaXNDbGllbnQ6IFJlZGlzLlJlZGlzLFxuXG5cdFx0QEluamVjdChESS5zd1N1YnNjcmlwdGlvbnNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgc3dTdWJzY3JpcHRpb25zUmVwb3NpdG9yeTogU3dTdWJzY3JpcHRpb25zUmVwb3NpdG9yeSxcblx0KSB7XG5cdFx0dGhpcy5zdWJzY3JpcHRpb25zQ2FjaGUgPSBuZXcgUmVkaXNLVkNhY2hlPE1pU3dTdWJzY3JpcHRpb25bXT4odGhpcy5yZWRpc0NsaWVudCwgJ3VzZXJTd1N1YnNjcmlwdGlvbnMnLCB7XG5cdFx0XHRsaWZldGltZTogMTAwMCAqIDYwICogNjAgKiAxLCAvLyAxaFxuXHRcdFx0bWVtb3J5Q2FjaGVMaWZldGltZTogMTAwMCAqIDYwICogMywgLy8gM21cblx0XHRcdGZldGNoZXI6IChrZXkpID0+IHRoaXMuc3dTdWJzY3JpcHRpb25zUmVwb3NpdG9yeS5maW5kQnkoeyB1c2VySWQ6IGtleSB9KSxcblx0XHRcdHRvUmVkaXNDb252ZXJ0ZXI6ICh2YWx1ZSkgPT4gSlNPTi5zdHJpbmdpZnkodmFsdWUpLFxuXHRcdFx0ZnJvbVJlZGlzQ29udmVydGVyOiAodmFsdWUpID0+IEpTT04ucGFyc2UodmFsdWUpLFxuXHRcdH0pO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyBwdXNoTm90aWZpY2F0aW9uPFQgZXh0ZW5kcyBrZXlvZiBQdXNoTm90aWZpY2F0aW9uc1R5cGVzPih1c2VySWQ6IHN0cmluZywgdHlwZTogVCwgYm9keTogUHVzaE5vdGlmaWNhdGlvbnNUeXBlc1tUXSkge1xuXHRcdGlmICghdGhpcy5tZXRhLmVuYWJsZVNlcnZpY2VXb3JrZXIgfHwgdGhpcy5tZXRhLnN3UHVibGljS2V5ID09IG51bGwgfHwgdGhpcy5tZXRhLnN3UHJpdmF0ZUtleSA9PSBudWxsKSByZXR1cm47XG5cblx0XHQvLyDjgqLjg5fjg6rjgrHjg7zjgrfjg6fjg7Pjga7pgKPntaHlhYjjgajjgIHjgrXjg7zjg5Djg7zjgrXjgqTjg4njga7pjbXjg5rjgqLjga7mg4XloLHjgpLnmbvpjLJcblx0XHRwdXNoLnNldFZhcGlkRGV0YWlscyh0aGlzLmNvbmZpZy51cmwsXG5cdFx0XHR0aGlzLm1ldGEuc3dQdWJsaWNLZXksXG5cdFx0XHR0aGlzLm1ldGEuc3dQcml2YXRlS2V5KTtcblxuXHRcdGNvbnN0IHN1YnNjcmlwdGlvbnMgPSBhd2FpdCB0aGlzLnN1YnNjcmlwdGlvbnNDYWNoZS5mZXRjaCh1c2VySWQpO1xuXG5cdFx0Zm9yIChjb25zdCBzdWJzY3JpcHRpb24gb2Ygc3Vic2NyaXB0aW9ucykge1xuXHRcdFx0aWYgKFtcblx0XHRcdFx0J3JlYWRBbGxOb3RpZmljYXRpb25zJyxcblx0XHRcdF0uaW5jbHVkZXModHlwZSkgJiYgIXN1YnNjcmlwdGlvbi5zZW5kUmVhZE1lc3NhZ2UpIGNvbnRpbnVlO1xuXG5cdFx0XHRjb25zdCBwdXNoU3Vic2NyaXB0aW9uID0ge1xuXHRcdFx0XHRlbmRwb2ludDogc3Vic2NyaXB0aW9uLmVuZHBvaW50LFxuXHRcdFx0XHRrZXlzOiB7XG5cdFx0XHRcdFx0YXV0aDogc3Vic2NyaXB0aW9uLmF1dGgsXG5cdFx0XHRcdFx0cDI1NmRoOiBzdWJzY3JpcHRpb24ucHVibGlja2V5LFxuXHRcdFx0XHR9LFxuXHRcdFx0fTtcblxuXHRcdFx0cHVzaC5zZW5kTm90aWZpY2F0aW9uKHB1c2hTdWJzY3JpcHRpb24sIEpTT04uc3RyaW5naWZ5KHtcblx0XHRcdFx0dHlwZSxcblx0XHRcdFx0Ym9keTogKHR5cGUgPT09ICdub3RpZmljYXRpb24nIHx8IHR5cGUgPT09ICd1bnJlYWRBbnRlbm5hTm90ZScpID8gdHJ1bmNhdGVCb2R5KHR5cGUsIGJvZHkpIDogYm9keSxcblx0XHRcdFx0dXNlcklkLFxuXHRcdFx0XHRkYXRlVGltZTogRGF0ZS5ub3coKSxcblx0XHRcdH0pLCB7XG5cdFx0XHRcdHByb3h5OiB0aGlzLmNvbmZpZy5wcm94eSxcblx0XHRcdH0pLmNhdGNoKChlcnI6IGFueSkgPT4ge1xuXHRcdFx0XHQvL3N3TG9nZ2VyLmluZm8oZXJyLnN0YXR1c0NvZGUpO1xuXHRcdFx0XHQvL3N3TG9nZ2VyLmluZm8oZXJyLmhlYWRlcnMpO1xuXHRcdFx0XHQvL3N3TG9nZ2VyLmluZm8oZXJyLmJvZHkpO1xuXG5cdFx0XHRcdGlmIChlcnIuc3RhdHVzQ29kZSA9PT0gNDEwKSB7XG5cdFx0XHRcdFx0dGhpcy5zd1N1YnNjcmlwdGlvbnNSZXBvc2l0b3J5LmRlbGV0ZSh7XG5cdFx0XHRcdFx0XHR1c2VySWQ6IHVzZXJJZCxcblx0XHRcdFx0XHRcdGVuZHBvaW50OiBzdWJzY3JpcHRpb24uZW5kcG9pbnQsXG5cdFx0XHRcdFx0XHRhdXRoOiBzdWJzY3JpcHRpb24uYXV0aCxcblx0XHRcdFx0XHRcdHB1YmxpY2tleTogc3Vic2NyaXB0aW9uLnB1YmxpY2tleSxcblx0XHRcdFx0XHR9KS50aGVuKCgpID0+IHtcblx0XHRcdFx0XHRcdHRoaXMucmVmcmVzaENhY2hlKHVzZXJJZCk7XG5cdFx0XHRcdFx0fSk7XG5cdFx0XHRcdH1cblx0XHRcdH0pO1xuXHRcdH1cblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgcmVmcmVzaENhY2hlKHVzZXJJZDogc3RyaW5nKTogdm9pZCB7XG5cdFx0dGhpcy5zdWJzY3JpcHRpb25zQ2FjaGUucmVmcmVzaCh1c2VySWQpO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBkaXNwb3NlKCk6IHZvaWQge1xuXHRcdHRoaXMuc3Vic2NyaXB0aW9uc0NhY2hlLmRpc3Bvc2UoKTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgb25BcHBsaWNhdGlvblNodXRkb3duKHNpZ25hbD86IHN0cmluZyB8IHVuZGVmaW5lZCk6IHZvaWQge1xuXHRcdHRoaXMuZGlzcG9zZSgpO1xuXHR9XG59XG4iXSwibmFtZXMiOlsiSW5qZWN0IiwiSW5qZWN0YWJsZSIsInB1c2giLCJSZWRpcyIsIkRJIiwiZ2V0Tm90ZVN1bW1hcnkiLCJiaW5kVGhpcyIsIlJlZGlzS1ZDYWNoZSIsInRydW5jYXRlQm9keSIsInR5cGUiLCJib2R5Iiwibm90ZSIsInRleHQiLCJyZW5vdGUiLCJjdyIsInVuZGVmaW5lZCIsInJlcGx5IiwidXNlciIsIlB1c2hOb3RpZmljYXRpb25TZXJ2aWNlIiwic3Vic2NyaXB0aW9uc0NhY2hlIiwiY29uZmlnIiwibWV0YSIsInJlZGlzQ2xpZW50Iiwic3dTdWJzY3JpcHRpb25zUmVwb3NpdG9yeSIsImxpZmV0aW1lIiwibWVtb3J5Q2FjaGVMaWZldGltZSIsImZldGNoZXIiLCJrZXkiLCJmaW5kQnkiLCJ1c2VySWQiLCJ0b1JlZGlzQ29udmVydGVyIiwidmFsdWUiLCJKU09OIiwic3RyaW5naWZ5IiwiZnJvbVJlZGlzQ29udmVydGVyIiwicGFyc2UiLCJwdXNoTm90aWZpY2F0aW9uIiwiZW5hYmxlU2VydmljZVdvcmtlciIsInN3UHVibGljS2V5Iiwic3dQcml2YXRlS2V5Iiwic2V0VmFwaWREZXRhaWxzIiwidXJsIiwic3Vic2NyaXB0aW9ucyIsImZldGNoIiwic3Vic2NyaXB0aW9uIiwiaW5jbHVkZXMiLCJzZW5kUmVhZE1lc3NhZ2UiLCJwdXNoU3Vic2NyaXB0aW9uIiwiZW5kcG9pbnQiLCJrZXlzIiwiYXV0aCIsInAyNTZkaCIsInB1YmxpY2tleSIsInNlbmROb3RpZmljYXRpb24iLCJkYXRlVGltZSIsIkRhdGUiLCJub3ciLCJwcm94eSIsImNhdGNoIiwiZXJyIiwic3RhdHVzQ29kZSIsImRlbGV0ZSIsInRoZW4iLCJyZWZyZXNoQ2FjaGUiLCJyZWZyZXNoIiwiZGlzcG9zZSIsIm9uQXBwbGljYXRpb25TaHV0ZG93biIsInNpZ25hbCIsInJlZGlzIl0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLE1BQU0sRUFBRUMsVUFBVSxRQUErQixpQkFBaUI7QUFDM0UsT0FBT0MsVUFBVSxXQUFXO0FBQzVCLFlBQVlDLFdBQVcsVUFBVTtBQUNqQyxTQUFTQyxFQUFFLFFBQVEsbUJBQWtCO0FBR3JDLFNBQVNDLGNBQWMsUUFBUSw4QkFBNkI7QUFFNUQsU0FBU0MsUUFBUSxRQUFRLG1CQUFrQjtBQUMzQyxTQUFTQyxZQUFZLFFBQVEsbUJBQWtCO0FBYS9DLG1FQUFtRTtBQUNuRSxTQUFTQyxhQUFxREMsSUFBTyxFQUFFQyxJQUErQjtJQUNyRyxJQUFJLE9BQU9BLFNBQVMsVUFBVSxPQUFPQTtJQUVyQyxPQUFPO1FBQ04sR0FBR0EsSUFBSTtRQUNQLEdBQUksQUFBQyxVQUFVQSxRQUFRQSxLQUFLQyxJQUFJLEdBQUk7WUFDbkNBLE1BQU07Z0JBQ0wsR0FBR0QsS0FBS0MsSUFBSTtnQkFDWixnQ0FBZ0M7Z0JBQ2hDQyxNQUFNUCxlQUFlLEFBQUMsVUFBVUssUUFBUUEsS0FBS0QsSUFBSSxLQUFLLFdBQVlDLEtBQUtDLElBQUksQ0FBQ0UsTUFBTSxHQUFxQkgsS0FBS0MsSUFBSTtnQkFFaEhHLElBQUlDO2dCQUNKQyxPQUFPRDtnQkFDUEYsUUFBUUU7Z0JBQ1JFLE1BQU1SLFNBQVMsaUJBQWlCTSxZQUFtQkwsS0FBS0MsSUFBSSxDQUFDTSxJQUFJO1lBQ2xFO1FBQ0QsSUFBSSxDQUFDLENBQUM7SUFDUDtBQUNEO0FBR0EsT0FBTyxNQUFNQzs7Ozs7SUFDSkMsbUJBQXFEO0lBRTdELFlBQ0MsQUFDUUMsTUFBYyxFQUV0QixBQUNRQyxJQUFZLEVBRXBCLEFBQ1FDLFdBQXdCLEVBRWhDLEFBQ1FDLHlCQUFvRCxDQUMzRDthQVZPSCxTQUFBQTthQUdBQyxPQUFBQTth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