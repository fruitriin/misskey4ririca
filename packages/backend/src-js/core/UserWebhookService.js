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
import { QueueService } from "./QueueService.js";
export class UserWebhookService {
    redisForSub;
    webhooksRepository;
    queueService;
    activeWebhooksFetched = false;
    activeWebhooks = [];
    constructor(redisForSub, webhooksRepository, queueService){
        this.redisForSub = redisForSub;
        this.webhooksRepository = webhooksRepository;
        this.queueService = queueService;
        this.redisForSub.on('message', this.onMessage);
    }
    async getActiveWebhooks() {
        if (!this.activeWebhooksFetched) {
            this.activeWebhooks = await this.webhooksRepository.findBy({
                active: true
            });
            this.activeWebhooksFetched = true;
        }
        return this.activeWebhooks;
    }
    /**
	 * UserWebhook の一覧を取得する.
	 */ fetchWebhooks(params) {
        const query = this.webhooksRepository.createQueryBuilder('webhook');
        if (params) {
            if (params.ids && params.ids.length > 0) {
                query.andWhere('webhook.id IN (:...ids)', {
                    ids: params.ids
                });
            }
            if (params.isActive !== undefined) {
                query.andWhere('webhook.active = :isActive', {
                    isActive: params.isActive
                });
            }
            if (params.on && params.on.length > 0) {
                query.andWhere(':on <@ webhook.on', {
                    on: params.on
                });
            }
        }
        return query.getMany();
    }
    /**
	 * UserWebhook をWebhook配送キューに追加する
	 * @see QueueService.userWebhookDeliver
	 */ async enqueueUserWebhook(userId, type, content) {
        const webhooks = await this.getActiveWebhooks().then((webhooks)=>webhooks.filter((webhook)=>webhook.userId === userId && webhook.on.includes(type)));
        return Promise.all(webhooks.map((webhook)=>{
            return this.queueService.userWebhookDeliver(webhook, type, content);
        }));
    }
    async onMessage(_, data) {
        const obj = JSON.parse(data);
        if (obj.channel !== 'internal') {
            return;
        }
        const { type, body } = obj.message;
        switch(type){
            case 'webhookCreated':
                {
                    if (body.active) {
                        this.activeWebhooks.push({
                            ...body,
                            latestSentAt: body.latestSentAt ? new Date(body.latestSentAt) : null,
                            user: null
                        });
                    }
                    break;
                }
            case 'webhookUpdated':
                {
                    if (body.active) {
                        const i = this.activeWebhooks.findIndex((a)=>a.id === body.id);
                        if (i > -1) {
                            this.activeWebhooks[i] = {
                                ...body,
                                latestSentAt: body.latestSentAt ? new Date(body.latestSentAt) : null,
                                user: null
                            };
                        } else {
                            this.activeWebhooks.push({
                                ...body,
                                latestSentAt: body.latestSentAt ? new Date(body.latestSentAt) : null,
                                user: null
                            });
                        }
                    } else {
                        this.activeWebhooks = this.activeWebhooks.filter((a)=>a.id !== body.id);
                    }
                    break;
                }
            case 'webhookDeleted':
                {
                    this.activeWebhooks = this.activeWebhooks.filter((a)=>a.id !== body.id);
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
], UserWebhookService.prototype, "getActiveWebhooks", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object
    ]),
    _ts_metadata("design:returntype", typeof Promise === "undefined" ? Object : Promise)
], UserWebhookService.prototype, "fetchWebhooks", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        typeof T === "undefined" ? Object : T,
        typeof UserWebhookPayload === "undefined" ? Object : UserWebhookPayload
    ]),
    _ts_metadata("design:returntype", Promise)
], UserWebhookService.prototype, "enqueueUserWebhook", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        String,
        String
    ]),
    _ts_metadata("design:returntype", Promise)
], UserWebhookService.prototype, "onMessage", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", []),
    _ts_metadata("design:returntype", void 0)
], UserWebhookService.prototype, "dispose", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object
    ]),
    _ts_metadata("design:returntype", void 0)
], UserWebhookService.prototype, "onApplicationShutdown", null);
UserWebhookService = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.redisForSub)),
    _ts_param(1, Inject(DI.webhooksRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof Redis === "undefined" || typeof Redis.Redis === "undefined" ? Object : Redis.Redis,
        typeof WebhooksRepository === "undefined" ? Object : WebhooksRepository,
        typeof QueueService === "undefined" ? Object : QueueService
    ])
], UserWebhookService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9jb3JlL1VzZXJXZWJob29rU2VydmljZS50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0LCBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0ICogYXMgUmVkaXMgZnJvbSAnaW9yZWRpcyc7XG5pbXBvcnQgeyBNaVVzZXIsIHR5cGUgV2ViaG9va3NSZXBvc2l0b3J5IH0gZnJvbSAnQC9tb2RlbHMvXy5qcyc7XG5pbXBvcnQgeyBNaVdlYmhvb2ssIFdlYmhvb2tFdmVudFR5cGVzIH0gZnJvbSAnQC9tb2RlbHMvV2ViaG9vay5qcyc7XG5pbXBvcnQgeyBESSB9IGZyb20gJ0AvZGktc3ltYm9scy5qcyc7XG5pbXBvcnQgeyBiaW5kVGhpcyB9IGZyb20gJ0AvZGVjb3JhdG9ycy5qcyc7XG5pbXBvcnQgeyBHbG9iYWxFdmVudHMgfSBmcm9tICdAL2NvcmUvR2xvYmFsRXZlbnRTZXJ2aWNlLmpzJztcbmltcG9ydCB0eXBlIHsgUGFja2VkIH0gZnJvbSAnQC9taXNjL2pzb24tc2NoZW1hLmpzJztcbmltcG9ydCB7IFF1ZXVlU2VydmljZSB9IGZyb20gJ0AvY29yZS9RdWV1ZVNlcnZpY2UuanMnO1xuaW1wb3J0IHR5cGUgeyBPbkFwcGxpY2F0aW9uU2h1dGRvd24gfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5cbmV4cG9ydCB0eXBlIFVzZXJXZWJob29rUGF5bG9hZDxUIGV4dGVuZHMgV2ViaG9va0V2ZW50VHlwZXM+ID1cblx0VCBleHRlbmRzICdub3RlJyB8ICdyZXBseScgfCAncmVub3RlJyB8ICdtZW50aW9uJyA/IHtcblx0XHRub3RlOiBQYWNrZWQ8J05vdGUnPixcblx0fSA6XG5cdFQgZXh0ZW5kcyAnZm9sbG93JyB8ICd1bmZvbGxvdycgPyB7XG5cdFx0dXNlcjogUGFja2VkPCdVc2VyRGV0YWlsZWROb3RNZSc+LFxuXHR9IDpcblx0VCBleHRlbmRzICdmb2xsb3dlZCcgPyB7XG5cdFx0dXNlcjogUGFja2VkPCdVc2VyTGl0ZSc+LFxuXHR9IDogbmV2ZXI7XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBjbGFzcyBVc2VyV2ViaG9va1NlcnZpY2UgaW1wbGVtZW50cyBPbkFwcGxpY2F0aW9uU2h1dGRvd24ge1xuXHRwcml2YXRlIGFjdGl2ZVdlYmhvb2tzRmV0Y2hlZCA9IGZhbHNlO1xuXHRwcml2YXRlIGFjdGl2ZVdlYmhvb2tzOiBNaVdlYmhvb2tbXSA9IFtdO1xuXG5cdGNvbnN0cnVjdG9yKFxuXHRcdEBJbmplY3QoREkucmVkaXNGb3JTdWIpXG5cdFx0cHJpdmF0ZSByZWRpc0ZvclN1YjogUmVkaXMuUmVkaXMsXG5cdFx0QEluamVjdChESS53ZWJob29rc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSB3ZWJob29rc1JlcG9zaXRvcnk6IFdlYmhvb2tzUmVwb3NpdG9yeSxcblx0XHRwcml2YXRlIHF1ZXVlU2VydmljZTogUXVldWVTZXJ2aWNlLFxuXHQpIHtcblx0XHR0aGlzLnJlZGlzRm9yU3ViLm9uKCdtZXNzYWdlJywgdGhpcy5vbk1lc3NhZ2UpO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyBnZXRBY3RpdmVXZWJob29rcygpIHtcblx0XHRpZiAoIXRoaXMuYWN0aXZlV2ViaG9va3NGZXRjaGVkKSB7XG5cdFx0XHR0aGlzLmFjdGl2ZVdlYmhvb2tzID0gYXdhaXQgdGhpcy53ZWJob29rc1JlcG9zaXRvcnkuZmluZEJ5KHtcblx0XHRcdFx0YWN0aXZlOiB0cnVlLFxuXHRcdFx0fSk7XG5cdFx0XHR0aGlzLmFjdGl2ZVdlYmhvb2tzRmV0Y2hlZCA9IHRydWU7XG5cdFx0fVxuXG5cdFx0cmV0dXJuIHRoaXMuYWN0aXZlV2ViaG9va3M7XG5cdH1cblxuXHQvKipcblx0ICogVXNlcldlYmhvb2sg44Gu5LiA6Kan44KS5Y+W5b6X44GZ44KLLlxuXHQgKi9cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBmZXRjaFdlYmhvb2tzKHBhcmFtcz86IHtcblx0XHRpZHM/OiBNaVdlYmhvb2tbJ2lkJ11bXTtcblx0XHRpc0FjdGl2ZT86IE1pV2ViaG9va1snYWN0aXZlJ107XG5cdFx0b24/OiBNaVdlYmhvb2tbJ29uJ107XG5cdH0pOiBQcm9taXNlPE1pV2ViaG9va1tdPiB7XG5cdFx0Y29uc3QgcXVlcnkgPSB0aGlzLndlYmhvb2tzUmVwb3NpdG9yeS5jcmVhdGVRdWVyeUJ1aWxkZXIoJ3dlYmhvb2snKTtcblx0XHRpZiAocGFyYW1zKSB7XG5cdFx0XHRpZiAocGFyYW1zLmlkcyAmJiBwYXJhbXMuaWRzLmxlbmd0aCA+IDApIHtcblx0XHRcdFx0cXVlcnkuYW5kV2hlcmUoJ3dlYmhvb2suaWQgSU4gKDouLi5pZHMpJywgeyBpZHM6IHBhcmFtcy5pZHMgfSk7XG5cdFx0XHR9XG5cdFx0XHRpZiAocGFyYW1zLmlzQWN0aXZlICE9PSB1bmRlZmluZWQpIHtcblx0XHRcdFx0cXVlcnkuYW5kV2hlcmUoJ3dlYmhvb2suYWN0aXZlID0gOmlzQWN0aXZlJywgeyBpc0FjdGl2ZTogcGFyYW1zLmlzQWN0aXZlIH0pO1xuXHRcdFx0fVxuXHRcdFx0aWYgKHBhcmFtcy5vbiAmJiBwYXJhbXMub24ubGVuZ3RoID4gMCkge1xuXHRcdFx0XHRxdWVyeS5hbmRXaGVyZSgnOm9uIDxAIHdlYmhvb2sub24nLCB7IG9uOiBwYXJhbXMub24gfSk7XG5cdFx0XHR9XG5cdFx0fVxuXG5cdFx0cmV0dXJuIHF1ZXJ5LmdldE1hbnkoKTtcblx0fVxuXG5cdC8qKlxuXHQgKiBVc2VyV2ViaG9vayDjgpJXZWJob29r6YWN6YCB44Kt44Ol44O844Gr6L+95Yqg44GZ44KLXG5cdCAqIEBzZWUgUXVldWVTZXJ2aWNlLnVzZXJXZWJob29rRGVsaXZlclxuXHQgKi9cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyBlbnF1ZXVlVXNlcldlYmhvb2s8VCBleHRlbmRzIFdlYmhvb2tFdmVudFR5cGVzPihcblx0XHR1c2VySWQ6IE1pVXNlclsnaWQnXSxcblx0XHR0eXBlOiBULFxuXHRcdGNvbnRlbnQ6IFVzZXJXZWJob29rUGF5bG9hZDxUPixcblx0KSB7XG5cdFx0Y29uc3Qgd2ViaG9va3MgPSBhd2FpdCB0aGlzLmdldEFjdGl2ZVdlYmhvb2tzKClcblx0XHRcdC50aGVuKHdlYmhvb2tzID0+IHdlYmhvb2tzLmZpbHRlcih3ZWJob29rID0+IHdlYmhvb2sudXNlcklkID09PSB1c2VySWQgJiYgd2ViaG9vay5vbi5pbmNsdWRlcyh0eXBlKSkpO1xuXHRcdHJldHVybiBQcm9taXNlLmFsbChcblx0XHRcdHdlYmhvb2tzLm1hcCh3ZWJob29rID0+IHtcblx0XHRcdFx0cmV0dXJuIHRoaXMucXVldWVTZXJ2aWNlLnVzZXJXZWJob29rRGVsaXZlcih3ZWJob29rLCB0eXBlLCBjb250ZW50KTtcblx0XHRcdH0pLFxuXHRcdCk7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHJpdmF0ZSBhc3luYyBvbk1lc3NhZ2UoXzogc3RyaW5nLCBkYXRhOiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcblx0XHRjb25zdCBvYmogPSBKU09OLnBhcnNlKGRhdGEpO1xuXHRcdGlmIChvYmouY2hhbm5lbCAhPT0gJ2ludGVybmFsJykge1xuXHRcdFx0cmV0dXJuO1xuXHRcdH1cblxuXHRcdGNvbnN0IHsgdHlwZSwgYm9keSB9ID0gb2JqLm1lc3NhZ2UgYXMgR2xvYmFsRXZlbnRzWydpbnRlcm5hbCddWydwYXlsb2FkJ107XG5cdFx0c3dpdGNoICh0eXBlKSB7XG5cdFx0XHRjYXNlICd3ZWJob29rQ3JlYXRlZCc6IHtcblx0XHRcdFx0aWYgKGJvZHkuYWN0aXZlKSB7XG5cdFx0XHRcdFx0dGhpcy5hY3RpdmVXZWJob29rcy5wdXNoKHsgLy8gVE9ETzog44GT44Gu44GC44Gf44KK44Gu44OH44K344Oq44Ki44Op44Kk44K65Yem55CG44Gv5ZCEbW9kZWzjg5XjgqHjgqTjg6vlhoXjgavplqLmlbDjgajjgZfjgaZleHBvcnTjgZfjgZ/jgYRcblx0XHRcdFx0XHRcdC4uLmJvZHksXG5cdFx0XHRcdFx0XHRsYXRlc3RTZW50QXQ6IGJvZHkubGF0ZXN0U2VudEF0ID8gbmV3IERhdGUoYm9keS5sYXRlc3RTZW50QXQpIDogbnVsbCxcblx0XHRcdFx0XHRcdHVzZXI6IG51bGwsIC8vIGpvaW7jgarjgqvjg6njg6Djga/pgJrluLjlj5bjgaPjgabjgZPjgarjgYTjga7jgadcblx0XHRcdFx0XHR9KTtcblx0XHRcdFx0fVxuXHRcdFx0XHRicmVhaztcblx0XHRcdH1cblx0XHRcdGNhc2UgJ3dlYmhvb2tVcGRhdGVkJzoge1xuXHRcdFx0XHRpZiAoYm9keS5hY3RpdmUpIHtcblx0XHRcdFx0XHRjb25zdCBpID0gdGhpcy5hY3RpdmVXZWJob29rcy5maW5kSW5kZXgoYSA9PiBhLmlkID09PSBib2R5LmlkKTtcblx0XHRcdFx0XHRpZiAoaSA+IC0xKSB7XG5cdFx0XHRcdFx0XHR0aGlzLmFjdGl2ZVdlYmhvb2tzW2ldID0geyAvLyBUT0RPOiDjgZPjga7jgYLjgZ/jgorjga7jg4fjgrfjg6rjgqLjg6njgqTjgrrlh6bnkIbjga/lkIRtb2RlbOODleOCoeOCpOODq+WGheOBq+mWouaVsOOBqOOBl+OBpmV4cG9ydOOBl+OBn+OBhFxuXHRcdFx0XHRcdFx0XHQuLi5ib2R5LFxuXHRcdFx0XHRcdFx0XHRsYXRlc3RTZW50QXQ6IGJvZHkubGF0ZXN0U2VudEF0ID8gbmV3IERhdGUoYm9keS5sYXRlc3RTZW50QXQpIDogbnVsbCxcblx0XHRcdFx0XHRcdFx0dXNlcjogbnVsbCwgLy8gam9pbuOBquOCq+ODqeODoOOBr+mAmuW4uOWPluOBo+OBpuOBk+OBquOBhOOBruOBp1xuXHRcdFx0XHRcdFx0fTtcblx0XHRcdFx0XHR9IGVsc2Uge1xuXHRcdFx0XHRcdFx0dGhpcy5hY3RpdmVXZWJob29rcy5wdXNoKHsgLy8gVE9ETzog44GT44Gu44GC44Gf44KK44Gu44OH44K344Oq44Ki44Op44Kk44K65Yem55CG44Gv5ZCEbW9kZWzjg5XjgqHjgqTjg6vlhoXjgavplqLmlbDjgajjgZfjgaZleHBvcnTjgZfjgZ/jgYRcblx0XHRcdFx0XHRcdFx0Li4uYm9keSxcblx0XHRcdFx0XHRcdFx0bGF0ZXN0U2VudEF0OiBib2R5LmxhdGVzdFNlbnRBdCA/IG5ldyBEYXRlKGJvZHkubGF0ZXN0U2VudEF0KSA6IG51bGwsXG5cdFx0XHRcdFx0XHRcdHVzZXI6IG51bGwsIC8vIGpvaW7jgarjgqvjg6njg6Djga/pgJrluLjlj5bjgaPjgabjgZPjgarjgYTjga7jgadcblx0XHRcdFx0XHRcdH0pO1xuXHRcdFx0XHRcdH1cblx0XHRcdFx0fSBlbHNlIHtcblx0XHRcdFx0XHR0aGlzLmFjdGl2ZVdlYmhvb2tzID0gdGhpcy5hY3RpdmVXZWJob29rcy5maWx0ZXIoYSA9PiBhLmlkICE9PSBib2R5LmlkKTtcblx0XHRcdFx0fVxuXHRcdFx0XHRicmVhaztcblx0XHRcdH1cblx0XHRcdGNhc2UgJ3dlYmhvb2tEZWxldGVkJzoge1xuXHRcdFx0XHR0aGlzLmFjdGl2ZVdlYmhvb2tzID0gdGhpcy5hY3RpdmVXZWJob29rcy5maWx0ZXIoYSA9PiBhLmlkICE9PSBib2R5LmlkKTtcblx0XHRcdFx0YnJlYWs7XG5cdFx0XHR9XG5cdFx0XHRkZWZhdWx0OlxuXHRcdFx0XHRicmVhaztcblx0XHR9XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGRpc3Bvc2UoKTogdm9pZCB7XG5cdFx0dGhpcy5yZWRpc0ZvclN1Yi5vZmYoJ21lc3NhZ2UnLCB0aGlzLm9uTWVzc2FnZSk7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIG9uQXBwbGljYXRpb25TaHV0ZG93bihzaWduYWw/OiBzdHJpbmcgfCB1bmRlZmluZWQpOiB2b2lkIHtcblx0XHR0aGlzLmRpc3Bvc2UoKTtcblx0fVxufVxuIl0sIm5hbWVzIjpbIkluamVjdCIsIkluamVjdGFibGUiLCJSZWRpcyIsIkRJIiwiYmluZFRoaXMiLCJRdWV1ZVNlcnZpY2UiLCJVc2VyV2ViaG9va1NlcnZpY2UiLCJhY3RpdmVXZWJob29rc0ZldGNoZWQiLCJhY3RpdmVXZWJob29rcyIsInJlZGlzRm9yU3ViIiwid2ViaG9va3NSZXBvc2l0b3J5IiwicXVldWVTZXJ2aWNlIiwib24iLCJvbk1lc3NhZ2UiLCJnZXRBY3RpdmVXZWJob29rcyIsImZpbmRCeSIsImFjdGl2ZSIsImZldGNoV2ViaG9va3MiLCJwYXJhbXMiLCJxdWVyeSIsImNyZWF0ZVF1ZXJ5QnVpbGRlciIsImlkcyIsImxlbmd0aCIsImFuZFdoZXJlIiwiaXNBY3RpdmUiLCJ1bmRlZmluZWQiLCJnZXRNYW55IiwiZW5xdWV1ZVVzZXJXZWJob29rIiwidXNlcklkIiwidHlwZSIsImNvbnRlbnQiLCJ3ZWJob29rcyIsInRoZW4iLCJmaWx0ZXIiLCJ3ZWJob29rIiwiaW5jbHVkZXMiLCJQcm9taXNlIiwiYWxsIiwibWFwIiwidXNlcldlYmhvb2tEZWxpdmVyIiwiXyIsImRhdGEiLCJvYmoiLCJKU09OIiwicGFyc2UiLCJjaGFubmVsIiwiYm9keSIsIm1lc3NhZ2UiLCJwdXNoIiwibGF0ZXN0U2VudEF0IiwiRGF0ZSIsInVzZXIiLCJpIiwiZmluZEluZGV4IiwiYSIsImlkIiwiZGlzcG9zZSIsIm9mZiIsIm9uQXBwbGljYXRpb25TaHV0ZG93biIsInNpZ25hbCJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxNQUFNLEVBQUVDLFVBQVUsUUFBUSxpQkFBaUI7QUFDcEQsWUFBWUMsV0FBVyxVQUFVO0FBR2pDLFNBQVNDLEVBQUUsUUFBUSxtQkFBa0I7QUFDckMsU0FBU0MsUUFBUSxRQUFRLG1CQUFrQjtBQUczQyxTQUFTQyxZQUFZLFFBQVEsb0JBQXlCO0FBZXRELE9BQU8sTUFBTUM7Ozs7SUFDSkMsd0JBQXdCLE1BQU07SUFDOUJDLGlCQUE4QixFQUFFLENBQUM7SUFFekMsWUFDQyxBQUNRQyxXQUF3QixFQUNoQyxBQUNRQyxrQkFBc0MsRUFDOUMsQUFBUUMsWUFBMEIsQ0FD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