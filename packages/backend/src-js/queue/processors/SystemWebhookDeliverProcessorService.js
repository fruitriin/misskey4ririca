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
import * as Bull from "bullmq";
import { DI } from "../../di-symbols.js";
import { HttpRequestService } from "../../core/HttpRequestService.js";
import { StatusError } from "../../misc/status-error.js";
import { bindThis } from "../../decorators.js";
import { QueueLoggerService } from "../QueueLoggerService.js";
export class SystemWebhookDeliverProcessorService {
    config;
    systemWebhooksRepository;
    httpRequestService;
    queueLoggerService;
    logger;
    constructor(config, systemWebhooksRepository, httpRequestService, queueLoggerService){
        this.config = config;
        this.systemWebhooksRepository = systemWebhooksRepository;
        this.httpRequestService = httpRequestService;
        this.queueLoggerService = queueLoggerService;
        this.logger = this.queueLoggerService.logger.createSubLogger('webhook');
    }
    async process(job) {
        try {
            this.logger.debug(`delivering ${job.data.webhookId}`);
            const res = await this.httpRequestService.send(job.data.to, {
                method: 'POST',
                headers: {
                    'User-Agent': 'Misskey-Hooks',
                    'X-Misskey-Host': this.config.host,
                    'X-Misskey-Hook-Id': job.data.webhookId,
                    'X-Misskey-Hook-Secret': job.data.secret,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    server: this.config.url,
                    hookId: job.data.webhookId,
                    eventId: job.data.eventId,
                    createdAt: job.data.createdAt,
                    type: job.data.type,
                    body: job.data.content
                })
            });
            this.systemWebhooksRepository.update({
                id: job.data.webhookId
            }, {
                latestSentAt: new Date(),
                latestStatus: res.status
            });
            return 'Success';
        } catch (res) {
            this.logger.error(res);
            this.systemWebhooksRepository.update({
                id: job.data.webhookId
            }, {
                latestSentAt: new Date(),
                latestStatus: res instanceof StatusError ? res.statusCode : 1
            });
            if (res instanceof StatusError) {
                // 4xx
                if (!res.isRetryable) {
                    throw new Bull.UnrecoverableError(`${res.statusCode} ${res.statusMessage}`);
                }
                // 5xx etc.
                throw new Error(`${res.statusCode} ${res.statusMessage}`);
            } else {
                // DNS error, socket error, timeout ...
                throw res;
            }
        }
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof Bull === "undefined" || typeof Bull.Job === "undefined" ? Object : Bull.Job
    ]),
    _ts_metadata("design:returntype", Promise)
], SystemWebhookDeliverProcessorService.prototype, "process", null);
SystemWebhookDeliverProcessorService = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.config)),
    _ts_param(1, Inject(DI.systemWebhooksRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof Config === "undefined" ? Object : Config,
        typeof SystemWebhooksRepository === "undefined" ? Object : SystemWebhooksRepository,
        typeof HttpRequestService === "undefined" ? Object : HttpRequestService,
        typeof QueueLoggerService === "undefined" ? Object : QueueLoggerService
    ])
], SystemWebhookDeliverProcessorService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uL3NyYy9xdWV1ZS9wcm9jZXNzb3JzL1N5c3RlbVdlYmhvb2tEZWxpdmVyUHJvY2Vzc29yU2VydmljZS50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0LCBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0ICogYXMgQnVsbCBmcm9tICdidWxsbXEnO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuaW1wb3J0IHR5cGUgeyBTeXN0ZW1XZWJob29rc1JlcG9zaXRvcnkgfSBmcm9tICdAL21vZGVscy9fLmpzJztcbmltcG9ydCB0eXBlIHsgQ29uZmlnIH0gZnJvbSAnQC9jb25maWcuanMnO1xuaW1wb3J0IHR5cGUgTG9nZ2VyIGZyb20gJ0AvbG9nZ2VyLmpzJztcbmltcG9ydCB7IEh0dHBSZXF1ZXN0U2VydmljZSB9IGZyb20gJ0AvY29yZS9IdHRwUmVxdWVzdFNlcnZpY2UuanMnO1xuaW1wb3J0IHsgU3RhdHVzRXJyb3IgfSBmcm9tICdAL21pc2Mvc3RhdHVzLWVycm9yLmpzJztcbmltcG9ydCB7IGJpbmRUaGlzIH0gZnJvbSAnQC9kZWNvcmF0b3JzLmpzJztcbmltcG9ydCB7IFF1ZXVlTG9nZ2VyU2VydmljZSB9IGZyb20gJy4uL1F1ZXVlTG9nZ2VyU2VydmljZS5qcyc7XG5pbXBvcnQgeyBTeXN0ZW1XZWJob29rRGVsaXZlckpvYkRhdGEgfSBmcm9tICcuLi90eXBlcy5qcyc7XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBjbGFzcyBTeXN0ZW1XZWJob29rRGVsaXZlclByb2Nlc3NvclNlcnZpY2Uge1xuXHRwcml2YXRlIGxvZ2dlcjogTG9nZ2VyO1xuXG5cdGNvbnN0cnVjdG9yKFxuXHRcdEBJbmplY3QoREkuY29uZmlnKVxuXHRcdHByaXZhdGUgY29uZmlnOiBDb25maWcsXG5cblx0XHRASW5qZWN0KERJLnN5c3RlbVdlYmhvb2tzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIHN5c3RlbVdlYmhvb2tzUmVwb3NpdG9yeTogU3lzdGVtV2ViaG9va3NSZXBvc2l0b3J5LFxuXG5cdFx0cHJpdmF0ZSBodHRwUmVxdWVzdFNlcnZpY2U6IEh0dHBSZXF1ZXN0U2VydmljZSxcblx0XHRwcml2YXRlIHF1ZXVlTG9nZ2VyU2VydmljZTogUXVldWVMb2dnZXJTZXJ2aWNlLFxuXHQpIHtcblx0XHR0aGlzLmxvZ2dlciA9IHRoaXMucXVldWVMb2dnZXJTZXJ2aWNlLmxvZ2dlci5jcmVhdGVTdWJMb2dnZXIoJ3dlYmhvb2snKTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgcHJvY2Vzcyhqb2I6IEJ1bGwuSm9iPFN5c3RlbVdlYmhvb2tEZWxpdmVySm9iRGF0YT4pOiBQcm9taXNlPHN0cmluZz4ge1xuXHRcdHRyeSB7XG5cdFx0XHR0aGlzLmxvZ2dlci5kZWJ1ZyhgZGVsaXZlcmluZyAke2pvYi5kYXRhLndlYmhvb2tJZH1gKTtcblxuXHRcdFx0Y29uc3QgcmVzID0gYXdhaXQgdGhpcy5odHRwUmVxdWVzdFNlcnZpY2Uuc2VuZChqb2IuZGF0YS50bywge1xuXHRcdFx0XHRtZXRob2Q6ICdQT1NUJyxcblx0XHRcdFx0aGVhZGVyczoge1xuXHRcdFx0XHRcdCdVc2VyLUFnZW50JzogJ01pc3NrZXktSG9va3MnLFxuXHRcdFx0XHRcdCdYLU1pc3NrZXktSG9zdCc6IHRoaXMuY29uZmlnLmhvc3QsXG5cdFx0XHRcdFx0J1gtTWlzc2tleS1Ib29rLUlkJzogam9iLmRhdGEud2ViaG9va0lkLFxuXHRcdFx0XHRcdCdYLU1pc3NrZXktSG9vay1TZWNyZXQnOiBqb2IuZGF0YS5zZWNyZXQsXG5cdFx0XHRcdFx0J0NvbnRlbnQtVHlwZSc6ICdhcHBsaWNhdGlvbi9qc29uJyxcblx0XHRcdFx0fSxcblx0XHRcdFx0Ym9keTogSlNPTi5zdHJpbmdpZnkoe1xuXHRcdFx0XHRcdHNlcnZlcjogdGhpcy5jb25maWcudXJsLFxuXHRcdFx0XHRcdGhvb2tJZDogam9iLmRhdGEud2ViaG9va0lkLFxuXHRcdFx0XHRcdGV2ZW50SWQ6IGpvYi5kYXRhLmV2ZW50SWQsXG5cdFx0XHRcdFx0Y3JlYXRlZEF0OiBqb2IuZGF0YS5jcmVhdGVkQXQsXG5cdFx0XHRcdFx0dHlwZTogam9iLmRhdGEudHlwZSxcblx0XHRcdFx0XHRib2R5OiBqb2IuZGF0YS5jb250ZW50LFxuXHRcdFx0XHR9KSxcblx0XHRcdH0pO1xuXG5cdFx0XHR0aGlzLnN5c3RlbVdlYmhvb2tzUmVwb3NpdG9yeS51cGRhdGUoeyBpZDogam9iLmRhdGEud2ViaG9va0lkIH0sIHtcblx0XHRcdFx0bGF0ZXN0U2VudEF0OiBuZXcgRGF0ZSgpLFxuXHRcdFx0XHRsYXRlc3RTdGF0dXM6IHJlcy5zdGF0dXMsXG5cdFx0XHR9KTtcblxuXHRcdFx0cmV0dXJuICdTdWNjZXNzJztcblx0XHR9IGNhdGNoIChyZXMpIHtcblx0XHRcdHRoaXMubG9nZ2VyLmVycm9yKHJlcyBhcyBFcnJvcik7XG5cblx0XHRcdHRoaXMuc3lzdGVtV2ViaG9va3NSZXBvc2l0b3J5LnVwZGF0ZSh7IGlkOiBqb2IuZGF0YS53ZWJob29rSWQgfSwge1xuXHRcdFx0XHRsYXRlc3RTZW50QXQ6IG5ldyBEYXRlKCksXG5cdFx0XHRcdGxhdGVzdFN0YXR1czogcmVzIGluc3RhbmNlb2YgU3RhdHVzRXJyb3IgPyByZXMuc3RhdHVzQ29kZSA6IDEsXG5cdFx0XHR9KTtcblxuXHRcdFx0aWYgKHJlcyBpbnN0YW5jZW9mIFN0YXR1c0Vycm9yKSB7XG5cdFx0XHRcdC8vIDR4eFxuXHRcdFx0XHRpZiAoIXJlcy5pc1JldHJ5YWJsZSkge1xuXHRcdFx0XHRcdHRocm93IG5ldyBCdWxsLlVucmVjb3ZlcmFibGVFcnJvcihgJHtyZXMuc3RhdHVzQ29kZX0gJHtyZXMuc3RhdHVzTWVzc2FnZX1gKTtcblx0XHRcdFx0fVxuXG5cdFx0XHRcdC8vIDV4eCBldGMuXG5cdFx0XHRcdHRocm93IG5ldyBFcnJvcihgJHtyZXMuc3RhdHVzQ29kZX0gJHtyZXMuc3RhdHVzTWVzc2FnZX1gKTtcblx0XHRcdH0gZWxzZSB7XG5cdFx0XHRcdC8vIEROUyBlcnJvciwgc29ja2V0IGVycm9yLCB0aW1lb3V0IC4uLlxuXHRcdFx0XHR0aHJvdyByZXM7XG5cdFx0XHR9XG5cdFx0fVxuXHR9XG59XG4iXSwibmFtZXMiOlsiSW5qZWN0IiwiSW5qZWN0YWJsZSIsIkJ1bGwiLCJESSIsIkh0dHBSZXF1ZXN0U2VydmljZSIsIlN0YXR1c0Vycm9yIiwiYmluZFRoaXMiLCJRdWV1ZUxvZ2dlclNlcnZpY2UiLCJTeXN0ZW1XZWJob29rRGVsaXZlclByb2Nlc3NvclNlcnZpY2UiLCJsb2dnZXIiLCJjb25maWciLCJzeXN0ZW1XZWJob29rc1JlcG9zaXRvcnkiLCJodHRwUmVxdWVzdFNlcnZpY2UiLCJxdWV1ZUxvZ2dlclNlcnZpY2UiLCJjcmVhdGVTdWJMb2dnZXIiLCJwcm9jZXNzIiwiam9iIiwiZGVidWciLCJkYXRhIiwid2ViaG9va0lkIiwicmVzIiwic2VuZCIsInRvIiwibWV0aG9kIiwiaGVhZGVycyIsImhvc3QiLCJzZWNyZXQiLCJib2R5IiwiSlNPTiIsInN0cmluZ2lmeSIsInNlcnZlciIsInVybCIsImhvb2tJZCIsImV2ZW50SWQiLCJjcmVhdGVkQXQiLCJ0eXBlIiwiY29udGVudCIsInVwZGF0ZSIsImlkIiwibGF0ZXN0U2VudEF0IiwiRGF0ZSIsImxhdGVzdFN0YXR1cyIsInN0YXR1cyIsImVycm9yIiwic3RhdHVzQ29kZSIsImlzUmV0cnlhYmxlIiwiVW5yZWNvdmVyYWJsZUVycm9yIiwic3RhdHVzTWVzc2FnZSIsIkVycm9yIl0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLE1BQU0sRUFBRUMsVUFBVSxRQUFRLGlCQUFpQjtBQUNwRCxZQUFZQyxVQUFVLFNBQVM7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