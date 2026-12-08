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
import { bindThis } from "../decorators.js";
import { GlobalEventService } from "./GlobalEventService.js";
import { MiSystemWebhook } from "../models/SystemWebhook.js";
import { IdService } from "./IdService.js";
import { QueueService } from "./QueueService.js";
import { ModerationLogService } from "./ModerationLogService.js";
export class SystemWebhookService {
    redisForSub;
    systemWebhooksRepository;
    idService;
    queueService;
    moderationLogService;
    globalEventService;
    activeSystemWebhooksFetched = false;
    activeSystemWebhooks = [];
    constructor(redisForSub, systemWebhooksRepository, idService, queueService, moderationLogService, globalEventService){
        this.redisForSub = redisForSub;
        this.systemWebhooksRepository = systemWebhooksRepository;
        this.idService = idService;
        this.queueService = queueService;
        this.moderationLogService = moderationLogService;
        this.globalEventService = globalEventService;
        this.redisForSub.on('message', this.onMessage);
    }
    async fetchActiveSystemWebhooks() {
        if (!this.activeSystemWebhooksFetched) {
            this.activeSystemWebhooks = await this.systemWebhooksRepository.findBy({
                isActive: true
            });
            this.activeSystemWebhooksFetched = true;
        }
        return this.activeSystemWebhooks;
    }
    /**
	 * SystemWebhook の一覧を取得する.
	 */ fetchSystemWebhooks(params) {
        const query = this.systemWebhooksRepository.createQueryBuilder('systemWebhook');
        if (params) {
            if (params.ids && params.ids.length > 0) {
                query.andWhere('systemWebhook.id IN (:...ids)', {
                    ids: params.ids
                });
            }
            if (params.isActive !== undefined) {
                query.andWhere('systemWebhook.isActive = :isActive', {
                    isActive: params.isActive
                });
            }
            if (params.on && params.on.length > 0) {
                query.andWhere(':on <@ systemWebhook.on', {
                    on: params.on
                });
            }
        }
        return query.getMany();
    }
    /**
	 * SystemWebhook を作成する.
	 */ async createSystemWebhook(params, updater) {
        const id = this.idService.gen();
        await this.systemWebhooksRepository.insert({
            ...params,
            id
        });
        const webhook = await this.systemWebhooksRepository.findOneByOrFail({
            id
        });
        this.globalEventService.publishInternalEvent('systemWebhookCreated', webhook);
        this.moderationLogService.log(updater, 'createSystemWebhook', {
            systemWebhookId: webhook.id,
            webhook: webhook
        });
        return webhook;
    }
    /**
	 * SystemWebhook を更新する.
	 */ async updateSystemWebhook(params, updater) {
        const beforeEntity = await this.systemWebhooksRepository.findOneByOrFail({
            id: params.id
        });
        await this.systemWebhooksRepository.update(beforeEntity.id, {
            updatedAt: new Date(),
            isActive: params.isActive,
            name: params.name,
            on: params.on,
            url: params.url,
            secret: params.secret
        });
        const afterEntity = await this.systemWebhooksRepository.findOneByOrFail({
            id: beforeEntity.id
        });
        this.globalEventService.publishInternalEvent('systemWebhookUpdated', afterEntity);
        this.moderationLogService.log(updater, 'updateSystemWebhook', {
            systemWebhookId: beforeEntity.id,
            before: beforeEntity,
            after: afterEntity
        });
        return afterEntity;
    }
    /**
	 * SystemWebhook を削除する.
	 */ async deleteSystemWebhook(id, updater) {
        const webhook = await this.systemWebhooksRepository.findOneByOrFail({
            id
        });
        await this.systemWebhooksRepository.delete(id);
        this.globalEventService.publishInternalEvent('systemWebhookDeleted', webhook);
        this.moderationLogService.log(updater, 'deleteSystemWebhook', {
            systemWebhookId: webhook.id,
            webhook
        });
    }
    /**
	 * SystemWebhook をWebhook配送キューに追加する
	 * @see QueueService.systemWebhookDeliver
	 */ async enqueueSystemWebhook(type, content, opts) {
        const webhooks = await this.fetchActiveSystemWebhooks().then((webhooks)=>{
            return webhooks.filter((webhook)=>!opts?.excludes?.includes(webhook.id) && webhook.on.includes(type));
        });
        return Promise.all(webhooks.map((webhook)=>{
            return this.queueService.systemWebhookDeliver(webhook, type, content);
        }));
    }
    async onMessage(_, data) {
        const obj = JSON.parse(data);
        if (obj.channel !== 'internal') {
            return;
        }
        const { type, body } = obj.message;
        switch(type){
            case 'systemWebhookCreated':
                {
                    if (body.isActive) {
                        this.activeSystemWebhooks.push(MiSystemWebhook.deserialize(body));
                    }
                    break;
                }
            case 'systemWebhookUpdated':
                {
                    if (body.isActive) {
                        const i = this.activeSystemWebhooks.findIndex((a)=>a.id === body.id);
                        if (i > -1) {
                            this.activeSystemWebhooks[i] = MiSystemWebhook.deserialize(body);
                        } else {
                            this.activeSystemWebhooks.push(MiSystemWebhook.deserialize(body));
                        }
                    } else {
                        this.activeSystemWebhooks = this.activeSystemWebhooks.filter((a)=>a.id !== body.id);
                    }
                    break;
                }
            case 'systemWebhookDeleted':
                {
                    this.activeSystemWebhooks = this.activeSystemWebhooks.filter((a)=>a.id !== body.id);
                    break;
                }
            default:
                break;
        }
    }
    dispose() {
        this.redisForSub.off('message', this.onMessage);
    }
    onApplicationShutdown(signal) {
        this.dispose();
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", []),
    _ts_metadata("design:returntype", Promise)
], SystemWebhookService.prototype, "fetchActiveSystemWebhooks", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object
    ]),
    _ts_metadata("design:returntype", typeof Promise === "undefined" ? Object : Promise)
], SystemWebhookService.prototype, "fetchSystemWebhooks", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        typeof MiUser === "undefined" ? Object : MiUser
    ]),
    _ts_metadata("design:returntype", Promise)
], SystemWebhookService.prototype, "createSystemWebhook", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        typeof MiUser === "undefined" ? Object : MiUser
    ]),
    _ts_metadata("design:returntype", Promise)
], SystemWebhookService.prototype, "updateSystemWebhook", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        typeof MiUser === "undefined" ? Object : MiUser
    ]),
    _ts_metadata("design:returntype", Promise)
], SystemWebhookService.prototype, "deleteSystemWebhook", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof T === "undefined" ? Object : T,
        typeof SystemWebhookPayload === "undefined" ? Object : SystemWebhookPayload,
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], SystemWebhookService.prototype, "enqueueSystemWebhook", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        String,
        String
    ]),
    _ts_metadata("design:returntype", Promise)
], SystemWebhookService.prototype, "onMessage", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", []),
    _ts_metadata("design:returntype", void 0)
], SystemWebhookService.prototype, "dispose", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object
    ]),
    _ts_metadata("design:returntype", void 0)
], SystemWebhookService.prototype, "onApplicationShutdown", null);
SystemWebhookService = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.redisForSub)),
    _ts_param(1, Inject(DI.systemWebhooksRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof Redis === "undefined" || typeof Redis.Redis === "undefined" ? Object : Redis.Redis,
        typeof SystemWebhooksRepository === "undefined" ? Object : SystemWebhooksRepository,
        typeof IdService === "undefined" ? Object : IdService,
        typeof QueueService === "undefined" ? Object : QueueService,
        typeof ModerationLogService === "undefined" ? Object : ModerationLogService,
        typeof GlobalEventService === "undefined" ? Object : GlobalEventService
    ])
], SystemWebhookService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9jb3JlL1N5c3RlbVdlYmhvb2tTZXJ2aWNlLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBJbmplY3QsIEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgKiBhcyBSZWRpcyBmcm9tICdpb3JlZGlzJztcbmltcG9ydCB0eXBlIHsgTWlVc2VyLCBTeXN0ZW1XZWJob29rc1JlcG9zaXRvcnkgfSBmcm9tICdAL21vZGVscy9fLmpzJztcbmltcG9ydCB7IERJIH0gZnJvbSAnQC9kaS1zeW1ib2xzLmpzJztcbmltcG9ydCB7IGJpbmRUaGlzIH0gZnJvbSAnQC9kZWNvcmF0b3JzLmpzJztcbmltcG9ydCB7IEdsb2JhbEV2ZW50cywgR2xvYmFsRXZlbnRTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL0dsb2JhbEV2ZW50U2VydmljZS5qcyc7XG5pbXBvcnQgeyBNaVN5c3RlbVdlYmhvb2ssIHR5cGUgU3lzdGVtV2ViaG9va0V2ZW50VHlwZSB9IGZyb20gJ0AvbW9kZWxzL1N5c3RlbVdlYmhvb2suanMnO1xuaW1wb3J0IHsgSWRTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL0lkU2VydmljZS5qcyc7XG5pbXBvcnQgeyBRdWV1ZVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvUXVldWVTZXJ2aWNlLmpzJztcbmltcG9ydCB7IE1vZGVyYXRpb25Mb2dTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL01vZGVyYXRpb25Mb2dTZXJ2aWNlLmpzJztcbmltcG9ydCB7IExvZ2dlclNlcnZpY2UgfSBmcm9tICdAL2NvcmUvTG9nZ2VyU2VydmljZS5qcyc7XG5pbXBvcnQgTG9nZ2VyIGZyb20gJ0AvbG9nZ2VyLmpzJztcbmltcG9ydCB7IFBhY2tlZCB9IGZyb20gJ0AvbWlzYy9qc29uLXNjaGVtYS5qcyc7XG5pbXBvcnQgeyBBYnVzZVJlcG9ydFJlc29sdmVUeXBlIH0gZnJvbSAnQC9tb2RlbHMvQWJ1c2VVc2VyUmVwb3J0LmpzJztcbmltcG9ydCB7IE1vZGVyYXRvckluYWN0aXZpdHlSZW1haW5pbmdUaW1lIH0gZnJvbSAnQC9xdWV1ZS9wcm9jZXNzb3JzL0NoZWNrTW9kZXJhdG9yc0FjdGl2aXR5UHJvY2Vzc29yU2VydmljZS5qcyc7XG5pbXBvcnQgdHlwZSB7IE9uQXBwbGljYXRpb25TaHV0ZG93biB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcblxuZXhwb3J0IHR5cGUgQWJ1c2VSZXBvcnRQYXlsb2FkID0ge1xuXHRpZDogc3RyaW5nO1xuXHR0YXJnZXRVc2VySWQ6IHN0cmluZztcblx0dGFyZ2V0VXNlcjogUGFja2VkPCdVc2VyTGl0ZSc+IHwgbnVsbDtcblx0dGFyZ2V0VXNlckhvc3Q6IHN0cmluZyB8IG51bGw7XG5cdHJlcG9ydGVySWQ6IHN0cmluZztcblx0cmVwb3J0ZXI6IFBhY2tlZDwnVXNlckxpdGUnPiB8IG51bGw7XG5cdHJlcG9ydGVySG9zdDogc3RyaW5nIHwgbnVsbDtcblx0YXNzaWduZWVJZDogc3RyaW5nIHwgbnVsbDtcblx0YXNzaWduZWU6IFBhY2tlZDwnVXNlckxpdGUnPiB8IG51bGw7XG5cdHJlc29sdmVkOiBib29sZWFuO1xuXHRmb3J3YXJkZWQ6IGJvb2xlYW47XG5cdGNvbW1lbnQ6IHN0cmluZztcblx0bW9kZXJhdGlvbk5vdGU6IHN0cmluZztcblx0cmVzb2x2ZWRBczogQWJ1c2VSZXBvcnRSZXNvbHZlVHlwZSB8IG51bGw7XG59O1xuXG5leHBvcnQgdHlwZSBJbmFjdGl2ZU1vZGVyYXRvcnNXYXJuaW5nUGF5bG9hZCA9IHtcblx0cmVtYWluaW5nVGltZTogTW9kZXJhdG9ySW5hY3Rpdml0eVJlbWFpbmluZ1RpbWU7XG59O1xuXG5leHBvcnQgdHlwZSBTeXN0ZW1XZWJob29rUGF5bG9hZDxUIGV4dGVuZHMgU3lzdGVtV2ViaG9va0V2ZW50VHlwZT4gPVxuXHRUIGV4dGVuZHMgJ2FidXNlUmVwb3J0JyB8ICdhYnVzZVJlcG9ydFJlc29sdmVkJyA/IEFidXNlUmVwb3J0UGF5bG9hZCA6XG5cdFQgZXh0ZW5kcyAndXNlckNyZWF0ZWQnID8gUGFja2VkPCdVc2VyTGl0ZSc+IDpcblx0VCBleHRlbmRzICdpbmFjdGl2ZU1vZGVyYXRvcnNXYXJuaW5nJyA/IEluYWN0aXZlTW9kZXJhdG9yc1dhcm5pbmdQYXlsb2FkIDpcblx0VCBleHRlbmRzICdpbmFjdGl2ZU1vZGVyYXRvcnNJbnZpdGF0aW9uT25seUNoYW5nZWQnID8gUmVjb3JkPHN0cmluZywgbmV2ZXI+IDpcblx0XHRuZXZlcjtcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGNsYXNzIFN5c3RlbVdlYmhvb2tTZXJ2aWNlIGltcGxlbWVudHMgT25BcHBsaWNhdGlvblNodXRkb3duIHtcblx0cHJpdmF0ZSBhY3RpdmVTeXN0ZW1XZWJob29rc0ZldGNoZWQgPSBmYWxzZTtcblx0cHJpdmF0ZSBhY3RpdmVTeXN0ZW1XZWJob29rczogTWlTeXN0ZW1XZWJob29rW10gPSBbXTtcblxuXHRjb25zdHJ1Y3Rvcihcblx0XHRASW5qZWN0KERJLnJlZGlzRm9yU3ViKVxuXHRcdHByaXZhdGUgcmVkaXNGb3JTdWI6IFJlZGlzLlJlZGlzLFxuXHRcdEBJbmplY3QoREkuc3lzdGVtV2ViaG9va3NSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgc3lzdGVtV2ViaG9va3NSZXBvc2l0b3J5OiBTeXN0ZW1XZWJob29rc1JlcG9zaXRvcnksXG5cdFx0cHJpdmF0ZSBpZFNlcnZpY2U6IElkU2VydmljZSxcblx0XHRwcml2YXRlIHF1ZXVlU2VydmljZTogUXVldWVTZXJ2aWNlLFxuXHRcdHByaXZhdGUgbW9kZXJhdGlvbkxvZ1NlcnZpY2U6IE1vZGVyYXRpb25Mb2dTZXJ2aWNlLFxuXHRcdHByaXZhdGUgZ2xvYmFsRXZlbnRTZXJ2aWNlOiBHbG9iYWxFdmVudFNlcnZpY2UsXG5cdCkge1xuXHRcdHRoaXMucmVkaXNGb3JTdWIub24oJ21lc3NhZ2UnLCB0aGlzLm9uTWVzc2FnZSk7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIGZldGNoQWN0aXZlU3lzdGVtV2ViaG9va3MoKSB7XG5cdFx0aWYgKCF0aGlzLmFjdGl2ZVN5c3RlbVdlYmhvb2tzRmV0Y2hlZCkge1xuXHRcdFx0dGhpcy5hY3RpdmVTeXN0ZW1XZWJob29rcyA9IGF3YWl0IHRoaXMuc3lzdGVtV2ViaG9va3NSZXBvc2l0b3J5LmZpbmRCeSh7XG5cdFx0XHRcdGlzQWN0aXZlOiB0cnVlLFxuXHRcdFx0fSk7XG5cdFx0XHR0aGlzLmFjdGl2ZVN5c3RlbVdlYmhvb2tzRmV0Y2hlZCA9IHRydWU7XG5cdFx0fVxuXG5cdFx0cmV0dXJuIHRoaXMuYWN0aXZlU3lzdGVtV2ViaG9va3M7XG5cdH1cblxuXHQvKipcblx0ICogU3lzdGVtV2ViaG9vayDjga7kuIDopqfjgpLlj5blvpfjgZnjgosuXG5cdCAqL1xuXHRAYmluZFRoaXNcblx0cHVibGljIGZldGNoU3lzdGVtV2ViaG9va3MocGFyYW1zPzoge1xuXHRcdGlkcz86IE1pU3lzdGVtV2ViaG9va1snaWQnXVtdO1xuXHRcdGlzQWN0aXZlPzogTWlTeXN0ZW1XZWJob29rWydpc0FjdGl2ZSddO1xuXHRcdG9uPzogTWlTeXN0ZW1XZWJob29rWydvbiddO1xuXHR9KTogUHJvbWlzZTxNaVN5c3RlbVdlYmhvb2tbXT4ge1xuXHRcdGNvbnN0IHF1ZXJ5ID0gdGhpcy5zeXN0ZW1XZWJob29rc1JlcG9zaXRvcnkuY3JlYXRlUXVlcnlCdWlsZGVyKCdzeXN0ZW1XZWJob29rJyk7XG5cdFx0aWYgKHBhcmFtcykge1xuXHRcdFx0aWYgKHBhcmFtcy5pZHMgJiYgcGFyYW1zLmlkcy5sZW5ndGggPiAwKSB7XG5cdFx0XHRcdHF1ZXJ5LmFuZFdoZXJlKCdzeXN0ZW1XZWJob29rLmlkIElOICg6Li4uaWRzKScsIHsgaWRzOiBwYXJhbXMuaWRzIH0pO1xuXHRcdFx0fVxuXHRcdFx0aWYgKHBhcmFtcy5pc0FjdGl2ZSAhPT0gdW5kZWZpbmVkKSB7XG5cdFx0XHRcdHF1ZXJ5LmFuZFdoZXJlKCdzeXN0ZW1XZWJob29rLmlzQWN0aXZlID0gOmlzQWN0aXZlJywgeyBpc0FjdGl2ZTogcGFyYW1zLmlzQWN0aXZlIH0pO1xuXHRcdFx0fVxuXHRcdFx0aWYgKHBhcmFtcy5vbiAmJiBwYXJhbXMub24ubGVuZ3RoID4gMCkge1xuXHRcdFx0XHRxdWVyeS5hbmRXaGVyZSgnOm9uIDxAIHN5c3RlbVdlYmhvb2sub24nLCB7IG9uOiBwYXJhbXMub24gfSk7XG5cdFx0XHR9XG5cdFx0fVxuXG5cdFx0cmV0dXJuIHF1ZXJ5LmdldE1hbnkoKTtcblx0fVxuXG5cdC8qKlxuXHQgKiBTeXN0ZW1XZWJob29rIOOCkuS9nOaIkOOBmeOCiy5cblx0ICovXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgY3JlYXRlU3lzdGVtV2ViaG9vayhcblx0XHRwYXJhbXM6IHtcblx0XHRcdGlzQWN0aXZlOiBNaVN5c3RlbVdlYmhvb2tbJ2lzQWN0aXZlJ107XG5cdFx0XHRuYW1lOiBNaVN5c3RlbVdlYmhvb2tbJ25hbWUnXTtcblx0XHRcdG9uOiBNaVN5c3RlbVdlYmhvb2tbJ29uJ107XG5cdFx0XHR1cmw6IE1pU3lzdGVtV2ViaG9va1sndXJsJ107XG5cdFx0XHRzZWNyZXQ6IE1pU3lzdGVtV2ViaG9va1snc2VjcmV0J107XG5cdFx0fSxcblx0XHR1cGRhdGVyOiBNaVVzZXIsXG5cdCk6IFByb21pc2U8TWlTeXN0ZW1XZWJob29rPiB7XG5cdFx0Y29uc3QgaWQgPSB0aGlzLmlkU2VydmljZS5nZW4oKTtcblx0XHRhd2FpdCB0aGlzLnN5c3RlbVdlYmhvb2tzUmVwb3NpdG9yeS5pbnNlcnQoe1xuXHRcdFx0Li4ucGFyYW1zLFxuXHRcdFx0aWQsXG5cdFx0fSk7XG5cblx0XHRjb25zdCB3ZWJob29rID0gYXdhaXQgdGhpcy5zeXN0ZW1XZWJob29rc1JlcG9zaXRvcnkuZmluZE9uZUJ5T3JGYWlsKHsgaWQgfSk7XG5cdFx0dGhpcy5nbG9iYWxFdmVudFNlcnZpY2UucHVibGlzaEludGVybmFsRXZlbnQoJ3N5c3RlbVdlYmhvb2tDcmVhdGVkJywgd2ViaG9vayk7XG5cdFx0dGhpcy5tb2RlcmF0aW9uTG9nU2VydmljZVxuXHRcdFx0LmxvZyh1cGRhdGVyLCAnY3JlYXRlU3lzdGVtV2ViaG9vaycsIHtcblx0XHRcdFx0c3lzdGVtV2ViaG9va0lkOiB3ZWJob29rLmlkLFxuXHRcdFx0XHR3ZWJob29rOiB3ZWJob29rLFxuXHRcdFx0fSk7XG5cblx0XHRyZXR1cm4gd2ViaG9vaztcblx0fVxuXG5cdC8qKlxuXHQgKiBTeXN0ZW1XZWJob29rIOOCkuabtOaWsOOBmeOCiy5cblx0ICovXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgdXBkYXRlU3lzdGVtV2ViaG9vayhcblx0XHRwYXJhbXM6IHtcblx0XHRcdGlkOiBNaVN5c3RlbVdlYmhvb2tbJ2lkJ107XG5cdFx0XHRpc0FjdGl2ZTogTWlTeXN0ZW1XZWJob29rWydpc0FjdGl2ZSddO1xuXHRcdFx0bmFtZTogTWlTeXN0ZW1XZWJob29rWyduYW1lJ107XG5cdFx0XHRvbjogTWlTeXN0ZW1XZWJob29rWydvbiddO1xuXHRcdFx0dXJsOiBNaVN5c3RlbVdlYmhvb2tbJ3VybCddO1xuXHRcdFx0c2VjcmV0OiBNaVN5c3RlbVdlYmhvb2tbJ3NlY3JldCddO1xuXHRcdH0sXG5cdFx0dXBkYXRlcjogTWlVc2VyLFxuXHQpOiBQcm9taXNlPE1pU3lzdGVtV2ViaG9vaz4ge1xuXHRcdGNvbnN0IGJlZm9yZUVudGl0eSA9IGF3YWl0IHRoaXMuc3lzdGVtV2ViaG9va3NSZXBvc2l0b3J5LmZpbmRPbmVCeU9yRmFpbCh7IGlkOiBwYXJhbXMuaWQgfSk7XG5cdFx0YXdhaXQgdGhpcy5zeXN0ZW1XZWJob29rc1JlcG9zaXRvcnkudXBkYXRlKGJlZm9yZUVudGl0eS5pZCwge1xuXHRcdFx0dXBkYXRlZEF0OiBuZXcgRGF0ZSgpLFxuXHRcdFx0aXNBY3RpdmU6IHBhcmFtcy5pc0FjdGl2ZSxcblx0XHRcdG5hbWU6IHBhcmFtcy5uYW1lLFxuXHRcdFx0b246IHBhcmFtcy5vbixcblx0XHRcdHVybDogcGFyYW1zLnVybCxcblx0XHRcdHNlY3JldDogcGFyYW1zLnNlY3JldCxcblx0XHR9KTtcblxuXHRcdGNvbnN0IGFmdGVyRW50aXR5ID0gYXdhaXQgdGhpcy5zeXN0ZW1XZWJob29rc1JlcG9zaXRvcnkuZmluZE9uZUJ5T3JGYWlsKHsgaWQ6IGJlZm9yZUVudGl0eS5pZCB9KTtcblx0XHR0aGlzLmdsb2JhbEV2ZW50U2VydmljZS5wdWJsaXNoSW50ZXJuYWxFdmVudCgnc3lzdGVtV2ViaG9va1VwZGF0ZWQnLCBhZnRlckVudGl0eSk7XG5cdFx0dGhpcy5tb2RlcmF0aW9uTG9nU2VydmljZVxuXHRcdFx0LmxvZyh1cGRhdGVyLCAndXBkYXRlU3lzdGVtV2ViaG9vaycsIHtcblx0XHRcdFx0c3lzdGVtV2ViaG9va0lkOiBiZWZvcmVFbnRpdHkuaWQsXG5cdFx0XHRcdGJlZm9yZTogYmVmb3JlRW50aXR5LFxuXHRcdFx0XHRhZnRlcjogYWZ0ZXJFbnRpdHksXG5cdFx0XHR9KTtcblxuXHRcdHJldHVybiBhZnRlckVudGl0eTtcblx0fVxuXG5cdC8qKlxuXHQgKiBTeXN0ZW1XZWJob29rIOOCkuWJiumZpOOBmeOCiy5cblx0ICovXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgZGVsZXRlU3lzdGVtV2ViaG9vayhpZDogTWlTeXN0ZW1XZWJob29rWydpZCddLCB1cGRhdGVyOiBNaVVzZXIpIHtcblx0XHRjb25zdCB3ZWJob29rID0gYXdhaXQgdGhpcy5zeXN0ZW1XZWJob29rc1JlcG9zaXRvcnkuZmluZE9uZUJ5T3JGYWlsKHsgaWQgfSk7XG5cdFx0YXdhaXQgdGhpcy5zeXN0ZW1XZWJob29rc1JlcG9zaXRvcnkuZGVsZXRlKGlkKTtcblxuXHRcdHRoaXMuZ2xvYmFsRXZlbnRTZXJ2aWNlLnB1Ymxpc2hJbnRlcm5hbEV2ZW50KCdzeXN0ZW1XZWJob29rRGVsZXRlZCcsIHdlYmhvb2spO1xuXHRcdHRoaXMubW9kZXJhdGlvbkxvZ1NlcnZpY2Vcblx0XHRcdC5sb2codXBkYXRlciwgJ2RlbGV0ZVN5c3RlbVdlYmhvb2snLCB7XG5cdFx0XHRcdHN5c3RlbVdlYmhvb2tJZDogd2ViaG9vay5pZCxcblx0XHRcdFx0d2ViaG9vayxcblx0XHRcdH0pO1xuXHR9XG5cblx0LyoqXG5cdCAqIFN5c3RlbVdlYmhvb2sg44KSV2ViaG9va+mFjemAgeOCreODpeODvOOBq+i/veWKoOOBmeOCi1xuXHQgKiBAc2VlIFF1ZXVlU2VydmljZS5zeXN0ZW1XZWJob29rRGVsaXZlclxuXHQgKi9cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyBlbnF1ZXVlU3lzdGVtV2ViaG9vazxUIGV4dGVuZHMgU3lzdGVtV2ViaG9va0V2ZW50VHlwZT4oXG5cdFx0dHlwZTogVCxcblx0XHRjb250ZW50OiBTeXN0ZW1XZWJob29rUGF5bG9hZDxUPixcblx0XHRvcHRzPzoge1xuXHRcdFx0ZXhjbHVkZXM/OiBNaVN5c3RlbVdlYmhvb2tbJ2lkJ11bXTtcblx0XHR9LFxuXHQpIHtcblx0XHRjb25zdCB3ZWJob29rcyA9IGF3YWl0IHRoaXMuZmV0Y2hBY3RpdmVTeXN0ZW1XZWJob29rcygpXG5cdFx0XHQudGhlbih3ZWJob29rcyA9PiB7XG5cdFx0XHRcdHJldHVybiB3ZWJob29rcy5maWx0ZXIod2ViaG9vayA9PiAhb3B0cz8uZXhjbHVkZXM/LmluY2x1ZGVzKHdlYmhvb2suaWQpICYmIHdlYmhvb2sub24uaW5jbHVkZXModHlwZSkpO1xuXHRcdFx0fSk7XG5cdFx0cmV0dXJuIFByb21pc2UuYWxsKFxuXHRcdFx0d2ViaG9va3MubWFwKHdlYmhvb2sgPT4ge1xuXHRcdFx0XHRyZXR1cm4gdGhpcy5xdWV1ZVNlcnZpY2Uuc3lzdGVtV2ViaG9va0RlbGl2ZXIod2ViaG9vaywgdHlwZSwgY29udGVudCk7XG5cdFx0XHR9KSxcblx0XHQpO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHByaXZhdGUgYXN5bmMgb25NZXNzYWdlKF86IHN0cmluZywgZGF0YTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPiB7XG5cdFx0Y29uc3Qgb2JqID0gSlNPTi5wYXJzZShkYXRhKTtcblx0XHRpZiAob2JqLmNoYW5uZWwgIT09ICdpbnRlcm5hbCcpIHtcblx0XHRcdHJldHVybjtcblx0XHR9XG5cblx0XHRjb25zdCB7IHR5cGUsIGJvZHkgfSA9IG9iai5tZXNzYWdlIGFzIEdsb2JhbEV2ZW50c1snaW50ZXJuYWwnXVsncGF5bG9hZCddO1xuXHRcdHN3aXRjaCAodHlwZSkge1xuXHRcdFx0Y2FzZSAnc3lzdGVtV2ViaG9va0NyZWF0ZWQnOiB7XG5cdFx0XHRcdGlmIChib2R5LmlzQWN0aXZlKSB7XG5cdFx0XHRcdFx0dGhpcy5hY3RpdmVTeXN0ZW1XZWJob29rcy5wdXNoKE1pU3lzdGVtV2ViaG9vay5kZXNlcmlhbGl6ZShib2R5KSk7XG5cdFx0XHRcdH1cblx0XHRcdFx0YnJlYWs7XG5cdFx0XHR9XG5cdFx0XHRjYXNlICdzeXN0ZW1XZWJob29rVXBkYXRlZCc6IHtcblx0XHRcdFx0aWYgKGJvZHkuaXNBY3RpdmUpIHtcblx0XHRcdFx0XHRjb25zdCBpID0gdGhpcy5hY3RpdmVTeXN0ZW1XZWJob29rcy5maW5kSW5kZXgoYSA9PiBhLmlkID09PSBib2R5LmlkKTtcblx0XHRcdFx0XHRpZiAoaSA+IC0xKSB7XG5cdFx0XHRcdFx0XHR0aGlzLmFjdGl2ZVN5c3RlbVdlYmhvb2tzW2ldID0gTWlTeXN0ZW1XZWJob29rLmRlc2VyaWFsaXplKGJvZHkpO1xuXHRcdFx0XHRcdH0gZWxzZSB7XG5cdFx0XHRcdFx0XHR0aGlzLmFjdGl2ZVN5c3RlbVdlYmhvb2tzLnB1c2goTWlTeXN0ZW1XZWJob29rLmRlc2VyaWFsaXplKGJvZHkpKTtcblx0XHRcdFx0XHR9XG5cdFx0XHRcdH0gZWxzZSB7XG5cdFx0XHRcdFx0dGhpcy5hY3RpdmVTeXN0ZW1XZWJob29rcyA9IHRoaXMuYWN0aXZlU3lzdGVtV2ViaG9va3MuZmlsdGVyKGEgPT4gYS5pZCAhPT0gYm9keS5pZCk7XG5cdFx0XHRcdH1cblx0XHRcdFx0YnJlYWs7XG5cdFx0XHR9XG5cdFx0XHRjYXNlICdzeXN0ZW1XZWJob29rRGVsZXRlZCc6IHtcblx0XHRcdFx0dGhpcy5hY3RpdmVTeXN0ZW1XZWJob29rcyA9IHRoaXMuYWN0aXZlU3lzdGVtV2ViaG9va3MuZmlsdGVyKGEgPT4gYS5pZCAhPT0gYm9keS5pZCk7XG5cdFx0XHRcdGJyZWFrO1xuXHRcdFx0fVxuXHRcdFx0ZGVmYXVsdDpcblx0XHRcdFx0YnJlYWs7XG5cdFx0fVxuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBkaXNwb3NlKCk6IHZvaWQge1xuXHRcdHRoaXMucmVkaXNGb3JTdWIub2ZmKCdtZXNzYWdlJywgdGhpcy5vbk1lc3NhZ2UpO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBvbkFwcGxpY2F0aW9uU2h1dGRvd24oc2lnbmFsPzogc3RyaW5nIHwgdW5kZWZpbmVkKTogdm9pZCB7XG5cdFx0dGhpcy5kaXNwb3NlKCk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJJbmplY3QiLCJJbmplY3RhYmxlIiwiUmVkaXMiLCJESSIsImJpbmRUaGlzIiwiR2xvYmFsRXZlbnRTZXJ2aWNlIiwiTWlTeXN0ZW1XZWJob29rIiwiSWRTZXJ2aWNlIiwiUXVldWVTZXJ2aWNlIiwiTW9kZXJhdGlvbkxvZ1NlcnZpY2UiLCJTeXN0ZW1XZWJob29rU2VydmljZSIsImFjdGl2ZVN5c3RlbVdlYmhvb2tzRmV0Y2hlZCIsImFjdGl2ZVN5c3RlbVdlYmhvb2tzIiwicmVkaXNGb3JTdWIiLCJzeXN0ZW1XZWJob29rc1JlcG9zaXRvcnkiLCJpZFNlcnZpY2UiLCJxdWV1ZVNlcnZpY2UiLCJtb2RlcmF0aW9uTG9nU2VydmljZSIsImdsb2JhbEV2ZW50U2VydmljZSIsIm9uIiwib25NZXNzYWdlIiwiZmV0Y2hBY3RpdmVTeXN0ZW1XZWJob29rcyIsImZpbmRCeSIsImlzQWN0aXZlIiwiZmV0Y2hTeXN0ZW1XZWJob29rcyIsInBhcmFtcyIsInF1ZXJ5IiwiY3JlYXRlUXVlcnlCdWlsZGVyIiwiaWRzIiwibGVuZ3RoIiwiYW5kV2hlcmUiLCJ1bmRlZmluZWQiLCJnZXRNYW55IiwiY3JlYXRlU3lzdGVtV2ViaG9vayIsInVwZGF0ZXIiLCJpZCIsImdlbiIsImluc2VydCIsIndlYmhvb2siLCJmaW5kT25lQnlPckZhaWwiLCJwdWJsaXNoSW50ZXJuYWxFdmVudCIsImxvZyIsInN5c3RlbVdlYmhvb2tJZCIsInVwZGF0ZVN5c3RlbVdlYmhvb2siLCJiZWZvcmVFbnRpdHkiLCJ1cGRhdGUiLCJ1cGRhdGVkQXQiLCJEYXRlIiwibmFtZSIsInVybCIsInNlY3JldCIsImFmdGVyRW50aXR5IiwiYmVmb3JlIiwiYWZ0ZXIiLCJkZWxldGVTeXN0ZW1XZWJob29rIiwiZGVsZXRlIiwiZW5xdWV1ZVN5c3RlbVdlYmhvb2siLCJ0eXBlIiwiY29udGVudCIsIm9wdHMiLCJ3ZWJob29rcyIsInRoZW4iLCJmaWx0ZXIiLCJleGNsdWRlcyIsImluY2x1ZGVzIiwiUHJvbWlzZSIsImFsbCIsIm1hcCIsInN5c3RlbVdlYmhvb2tEZWxpdmVyIiwiXyIsImRhdGEiLCJvYmoiLCJKU09OIiwicGFyc2UiLCJjaGFubmVsIiwiYm9keSIsIm1lc3NhZ2UiLCJwdXNoIiwiZGVzZXJpYWxpemUiLCJpIiwiZmluZEluZGV4IiwiYSIsImRpc3Bvc2UiLCJvZmYiLCJvbkFwcGxpY2F0aW9uU2h1dGRvd24iLCJzaWduYWwiXSwibWFwcGluZ3MiOiI7Ozs7Ozs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBU0EsTUFBTSxFQUFFQyxVQUFVLFFBQVEsaUJBQWlCO0FBQ3BELFlBQVlDLFdBQVcsVUFBVTtBQUVqQyxTQUFTQyxFQUFFLFFBQVEsbUJBQWtCO0FBQ3JDLFNBQVNDLFFBQVEsUUFBUSxtQkFBa0I7QUFDM0MsU0FBdUJDLGtCQUFrQixRQUFRLDBCQUErQjtBQUNoRixTQUFTQyxlQUFlLFFBQXFDLDZCQUE0QjtBQUN6RixTQUFTQyxTQUFTLFFBQVEsaUJBQXNCO0FBQ2hELFNBQVNDLFlBQVksUUFBUSxvQkFBeUI7QUFDdEQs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