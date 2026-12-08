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
export class UserWebhookDeliverProcessorService {
    config;
    webhooksRepository;
    httpRequestService;
    queueLoggerService;
    logger;
    constructor(config, webhooksRepository, httpRequestService, queueLoggerService){
        this.config = config;
        this.webhooksRepository = webhooksRepository;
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
                    userId: job.data.userId,
                    eventId: job.data.eventId,
                    createdAt: job.data.createdAt,
                    type: job.data.type,
                    body: job.data.content
                })
            });
            this.webhooksRepository.update({
                id: job.data.webhookId
            }, {
                latestSentAt: new Date(),
                latestStatus: res.status
            });
            return 'Success';
        } catch (res) {
            this.webhooksRepository.update({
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
], UserWebhookDeliverProcessorService.prototype, "process", null);
UserWebhookDeliverProcessorService = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.config)),
    _ts_param(1, Inject(DI.webhooksRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof Config === "undefined" ? Object : Config,
        typeof WebhooksRepository === "undefined" ? Object : WebhooksRepository,
        typeof HttpRequestService === "undefined" ? Object : HttpRequestService,
        typeof QueueLoggerService === "undefined" ? Object : QueueLoggerService
    ])
], UserWebhookDeliverProcessorService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uL3NyYy9xdWV1ZS9wcm9jZXNzb3JzL1VzZXJXZWJob29rRGVsaXZlclByb2Nlc3NvclNlcnZpY2UudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEluamVjdCwgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCAqIGFzIEJ1bGwgZnJvbSAnYnVsbG1xJztcbmltcG9ydCB7IERJIH0gZnJvbSAnQC9kaS1zeW1ib2xzLmpzJztcbmltcG9ydCB0eXBlIHsgV2ViaG9va3NSZXBvc2l0b3J5IH0gZnJvbSAnQC9tb2RlbHMvXy5qcyc7XG5pbXBvcnQgdHlwZSB7IENvbmZpZyB9IGZyb20gJ0AvY29uZmlnLmpzJztcbmltcG9ydCB0eXBlIExvZ2dlciBmcm9tICdAL2xvZ2dlci5qcyc7XG5pbXBvcnQgeyBIdHRwUmVxdWVzdFNlcnZpY2UgfSBmcm9tICdAL2NvcmUvSHR0cFJlcXVlc3RTZXJ2aWNlLmpzJztcbmltcG9ydCB7IFN0YXR1c0Vycm9yIH0gZnJvbSAnQC9taXNjL3N0YXR1cy1lcnJvci5qcyc7XG5pbXBvcnQgeyBiaW5kVGhpcyB9IGZyb20gJ0AvZGVjb3JhdG9ycy5qcyc7XG5pbXBvcnQgeyBRdWV1ZUxvZ2dlclNlcnZpY2UgfSBmcm9tICcuLi9RdWV1ZUxvZ2dlclNlcnZpY2UuanMnO1xuaW1wb3J0IHsgVXNlcldlYmhvb2tEZWxpdmVySm9iRGF0YSB9IGZyb20gJy4uL3R5cGVzLmpzJztcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGNsYXNzIFVzZXJXZWJob29rRGVsaXZlclByb2Nlc3NvclNlcnZpY2Uge1xuXHRwcml2YXRlIGxvZ2dlcjogTG9nZ2VyO1xuXG5cdGNvbnN0cnVjdG9yKFxuXHRcdEBJbmplY3QoREkuY29uZmlnKVxuXHRcdHByaXZhdGUgY29uZmlnOiBDb25maWcsXG5cblx0XHRASW5qZWN0KERJLndlYmhvb2tzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIHdlYmhvb2tzUmVwb3NpdG9yeTogV2ViaG9va3NSZXBvc2l0b3J5LFxuXG5cdFx0cHJpdmF0ZSBodHRwUmVxdWVzdFNlcnZpY2U6IEh0dHBSZXF1ZXN0U2VydmljZSxcblx0XHRwcml2YXRlIHF1ZXVlTG9nZ2VyU2VydmljZTogUXVldWVMb2dnZXJTZXJ2aWNlLFxuXHQpIHtcblx0XHR0aGlzLmxvZ2dlciA9IHRoaXMucXVldWVMb2dnZXJTZXJ2aWNlLmxvZ2dlci5jcmVhdGVTdWJMb2dnZXIoJ3dlYmhvb2snKTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgcHJvY2Vzcyhqb2I6IEJ1bGwuSm9iPFVzZXJXZWJob29rRGVsaXZlckpvYkRhdGE+KTogUHJvbWlzZTxzdHJpbmc+IHtcblx0XHR0cnkge1xuXHRcdFx0dGhpcy5sb2dnZXIuZGVidWcoYGRlbGl2ZXJpbmcgJHtqb2IuZGF0YS53ZWJob29rSWR9YCk7XG5cblx0XHRcdGNvbnN0IHJlcyA9IGF3YWl0IHRoaXMuaHR0cFJlcXVlc3RTZXJ2aWNlLnNlbmQoam9iLmRhdGEudG8sIHtcblx0XHRcdFx0bWV0aG9kOiAnUE9TVCcsXG5cdFx0XHRcdGhlYWRlcnM6IHtcblx0XHRcdFx0XHQnVXNlci1BZ2VudCc6ICdNaXNza2V5LUhvb2tzJyxcblx0XHRcdFx0XHQnWC1NaXNza2V5LUhvc3QnOiB0aGlzLmNvbmZpZy5ob3N0LFxuXHRcdFx0XHRcdCdYLU1pc3NrZXktSG9vay1JZCc6IGpvYi5kYXRhLndlYmhvb2tJZCxcblx0XHRcdFx0XHQnWC1NaXNza2V5LUhvb2stU2VjcmV0Jzogam9iLmRhdGEuc2VjcmV0LFxuXHRcdFx0XHRcdCdDb250ZW50LVR5cGUnOiAnYXBwbGljYXRpb24vanNvbicsXG5cdFx0XHRcdH0sXG5cdFx0XHRcdGJvZHk6IEpTT04uc3RyaW5naWZ5KHtcblx0XHRcdFx0XHRzZXJ2ZXI6IHRoaXMuY29uZmlnLnVybCxcblx0XHRcdFx0XHRob29rSWQ6IGpvYi5kYXRhLndlYmhvb2tJZCxcblx0XHRcdFx0XHR1c2VySWQ6IGpvYi5kYXRhLnVzZXJJZCxcblx0XHRcdFx0XHRldmVudElkOiBqb2IuZGF0YS5ldmVudElkLFxuXHRcdFx0XHRcdGNyZWF0ZWRBdDogam9iLmRhdGEuY3JlYXRlZEF0LFxuXHRcdFx0XHRcdHR5cGU6IGpvYi5kYXRhLnR5cGUsXG5cdFx0XHRcdFx0Ym9keTogam9iLmRhdGEuY29udGVudCxcblx0XHRcdFx0fSksXG5cdFx0XHR9KTtcblxuXHRcdFx0dGhpcy53ZWJob29rc1JlcG9zaXRvcnkudXBkYXRlKHsgaWQ6IGpvYi5kYXRhLndlYmhvb2tJZCB9LCB7XG5cdFx0XHRcdGxhdGVzdFNlbnRBdDogbmV3IERhdGUoKSxcblx0XHRcdFx0bGF0ZXN0U3RhdHVzOiByZXMuc3RhdHVzLFxuXHRcdFx0fSk7XG5cblx0XHRcdHJldHVybiAnU3VjY2Vzcyc7XG5cdFx0fSBjYXRjaCAocmVzKSB7XG5cdFx0XHR0aGlzLndlYmhvb2tzUmVwb3NpdG9yeS51cGRhdGUoeyBpZDogam9iLmRhdGEud2ViaG9va0lkIH0sIHtcblx0XHRcdFx0bGF0ZXN0U2VudEF0OiBuZXcgRGF0ZSgpLFxuXHRcdFx0XHRsYXRlc3RTdGF0dXM6IHJlcyBpbnN0YW5jZW9mIFN0YXR1c0Vycm9yID8gcmVzLnN0YXR1c0NvZGUgOiAxLFxuXHRcdFx0fSk7XG5cblx0XHRcdGlmIChyZXMgaW5zdGFuY2VvZiBTdGF0dXNFcnJvcikge1xuXHRcdFx0XHQvLyA0eHhcblx0XHRcdFx0aWYgKCFyZXMuaXNSZXRyeWFibGUpIHtcblx0XHRcdFx0XHR0aHJvdyBuZXcgQnVsbC5VbnJlY292ZXJhYmxlRXJyb3IoYCR7cmVzLnN0YXR1c0NvZGV9ICR7cmVzLnN0YXR1c01lc3NhZ2V9YCk7XG5cdFx0XHRcdH1cblxuXHRcdFx0XHQvLyA1eHggZXRjLlxuXHRcdFx0XHR0aHJvdyBuZXcgRXJyb3IoYCR7cmVzLnN0YXR1c0NvZGV9ICR7cmVzLnN0YXR1c01lc3NhZ2V9YCk7XG5cdFx0XHR9IGVsc2Uge1xuXHRcdFx0XHQvLyBETlMgZXJyb3IsIHNvY2tldCBlcnJvciwgdGltZW91dCAuLi5cblx0XHRcdFx0dGhyb3cgcmVzO1xuXHRcdFx0fVxuXHRcdH1cblx0fVxufVxuIl0sIm5hbWVzIjpbIkluamVjdCIsIkluamVjdGFibGUiLCJCdWxsIiwiREkiLCJIdHRwUmVxdWVzdFNlcnZpY2UiLCJTdGF0dXNFcnJvciIsImJpbmRUaGlzIiwiUXVldWVMb2dnZXJTZXJ2aWNlIiwiVXNlcldlYmhvb2tEZWxpdmVyUHJvY2Vzc29yU2VydmljZSIsImxvZ2dlciIsImNvbmZpZyIsIndlYmhvb2tzUmVwb3NpdG9yeSIsImh0dHBSZXF1ZXN0U2VydmljZSIsInF1ZXVlTG9nZ2VyU2VydmljZSIsImNyZWF0ZVN1YkxvZ2dlciIsInByb2Nlc3MiLCJqb2IiLCJkZWJ1ZyIsImRhdGEiLCJ3ZWJob29rSWQiLCJyZXMiLCJzZW5kIiwidG8iLCJtZXRob2QiLCJoZWFkZXJzIiwiaG9zdCIsInNlY3JldCIsImJvZHkiLCJKU09OIiwic3RyaW5naWZ5Iiwic2VydmVyIiwidXJsIiwiaG9va0lkIiwidXNlcklkIiwiZXZlbnRJZCIsImNyZWF0ZWRBdCIsInR5cGUiLCJjb250ZW50IiwidXBkYXRlIiwiaWQiLCJsYXRlc3RTZW50QXQiLCJEYXRlIiwibGF0ZXN0U3RhdHVzIiwic3RhdHVzIiwic3RhdHVzQ29kZSIsImlzUmV0cnlhYmxlIiwiVW5yZWNvdmVyYWJsZUVycm9yIiwic3RhdHVzTWVzc2FnZSIsIkVycm9yIl0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLE1BQU0sRUFBRUMsVUFBVSxRQUFRLGlCQUFpQjtBQUNwRCxZQUFZQyxVQUFVLFNBQVM7QUFDL0IsU0FBU0MsRUFBRSxRQUFRLHNCQUFrQjtBQUlyQyxTQUFTQyxrQkFBa0IsUUFBUSxtQ0FBK0I7QUFDbEUsU0FBU0MsV0FBVyxRQUFRLDZCQUF5QjtBQUNyRCxTQUFTQyxRQUFRLFFBQVEsc0JBQWtCO0FBQzNDLFNBQVNDLGtCQUFrQixRQUFRLDJCQUEyQjtBQUk5RCxPQUFPLE1BQU1DOzs7OztJQUNKQyxPQUFlO0lBRXZCLFlBQ0MsQUFDUUMsTUFBYyxFQUV0QixBQUNRQyxrQkFBc0MsRUFFOUMsQUFBUUMsa0JBQXNDLEVBQzlDLEFBQVFDLGtCQUFzQyxDQUM3QzthQVBPSCxTQUFBQTthQUdBQyxxQkFBQUE7YUFFQUMscUJBQUFBO2FBQ0FDLHFCQUFBQTtRQUVSLElBQUksQ0FBQ0osTUFBTSxHQUFHLElBQUksQ0FBQ0ksa0JBQWtCLENBQUNKLE1BQU0sQ0FBQ0ssZUFBZSxDQUFDO0lBQzlEO0lBRUEsTUFDYUMsUUFBUUMsR0FBd0MsRUFBbUI7UUFDL0UsSUFBSTtZQUNILElBQUksQ0FBQ1AsTUFBTSxDQUFDUSxLQUFLLENBQUMsQ0FBQyxXQUFXLEVBQUVELElBQUlFLElBQUksQ0FBQ0MsU0FBUyxFQUFFO1lBRXBELE1BQU1DLE1BQU0sTUFBTSxJQUFJLENBQUNSLGtCQUFrQixDQUFDUyxJQUFJLENBQUNMLElBQUlFLElBQUksQ0FBQ0ksRUFBRSxFQUFFO2dCQUMzREMsUUFBUTtnQkFDUkMsU0FBUztvQkFDUixjQUFjO29CQUNkLGtCQUFrQixJQUFJLENBQUNkLE1BQU0sQ0FBQ2UsSUFBSTtvQkFDbEMscUJBQXFCVCxJQUFJRSxJQUFJLENBQUNDLFNBQVM7b0JBQ3ZDLHlCQUF5QkgsSUFBSUUsSUFBSSxDQUFDUSxNQUFNO29CQUN4QyxnQkFBZ0I7Z0JBQ2pCO2dCQUNBQyxNQUFNQyxLQUFLQyxTQUFTLENBQUM7b0JBQ3BCQyxRQUFRLElBQUksQ0FBQ3BCLE1BQU0sQ0FBQ3FCLEdBQUc7b0JBQ3ZCQyxRQUFRaEIsSUFBSUUsSUFBSSxDQUFDQyxTQUFTO29CQUMxQmMsUUFBUWpCLElBQUlFLElBQUksQ0FBQ2UsTUFBTTtvQkFDdkJDLFNBQVNsQixJQUFJRSxJQUFJLENBQUNnQixPQUFPO29CQUN6QkMsV0FBV25CLElBQUlFLElBQUksQ0FBQ2lCLFNBQVM7b0JBQzdCQyxNQUFNcEIsSUFBSUUsSUFBSSxDQUFDa0IsSUFBSTtvQkFDbkJULE1BQU1YLElBQUlFLElBQUksQ0FBQ21CLE9BQU87Z0JBQ3ZCO1lBQ0Q7WUFFQSxJQUFJLENBQUMxQixrQkFBa0IsQ0FBQzJCLE1BQU0sQ0FBQztnQkFBRUMsSUFBSXZCLElBQUlFLElBQUksQ0FBQ0MsU0FBUztZQUFDLEdBQUc7Z0JBQzFEcUIsY0FBYyxJQUFJQztnQkFDbEJDLGNBQWN0QixJQUFJdUIsTUFBTTtZQUN6QjtZQUVBLE9BQU87UUFDUixFQUFFLE9BQU92QixLQUFLO1lBQ2IsSUFBSSxDQUFDVCxrQkFBa0IsQ0FBQzJCLE1BQU0sQ0FBQztnQkFBRUMsSUFBSXZCLElBQUlFLElBQUksQ0FBQ0MsU0FBUztZQUFDLEdBQUc7Z0JBQzFEcUIsY0FBYyxJQUFJQztnQkFDbEJDLGNBQWN0QixlQUFlZixjQUFjZSxJQUFJd0IsVUFBVSxHQUFHO1lBQzdEO1lBRUEsSUFBSXhCLGVBQWVmLGFBQWE7Z0JBQy9CLE1BQU07Z0JBQ04sSUFBSSxDQUFDZSxJQUFJeUIsV0FBVyxFQUFFO29CQUNyQixNQUFNLElBQUkzQyxLQUFLNEMsa0JBQWtCLENBQUMsR0FBRzFCLElBQUl3QixVQUFVLENBQUMsQ0FBQyxFQUFFeEIsSUFBSTJCLGFBQWEsRUFBRTtnQkFDM0U7Z0JBRUEsV0FBVztnQkFDWCxNQUFNLElBQUlDLE1BQU0sR0FBRzVCLElBQUl3QixVQUFVLENBQUMsQ0FBQyxFQUFFeEIsSUFBSTJCLGFBQWEsRUFBRTtZQUN6RCxPQUFPO2dCQUNOLHVDQUF1QztnQkFDdkMsTUFBTTNCO1lBQ1A7UUFDRDtJQUNEO0FBQ0Q7Ozs7O21EQWxEZ0Msb0NBQUE7Ozs7OzsyQkFibkJWOzJCQUdBQyJ9