function _ts_decorate(decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for(var i = decorators.length - 1; i >= 0; i--)if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
}
function _ts_metadata(k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
}
/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */ import { Injectable } from "@nestjs/common";
import ms from "ms";
import { Endpoint } from "../../../endpoint-base.js";
import { WebhookTestService } from "../../../../../core/WebhookTestService.js";
import { ApiError } from "../../../error.js";
import { systemWebhookEventTypes } from "../../../../../models/SystemWebhook.js";
export const meta = {
    tags: [
        'webhooks'
    ],
    requireCredential: true,
    requireModerator: true,
    secure: true,
    kind: 'read:admin:system-webhook',
    limit: {
        duration: ms('15min'),
        max: 60
    },
    errors: {
        noSuchWebhook: {
            message: 'No such webhook.',
            code: 'NO_SUCH_WEBHOOK',
            id: '0c52149c-e913-18f8-5dc7-74870bfe0cf9'
        }
    }
};
export const paramDef = {
    type: 'object',
    properties: {
        webhookId: {
            type: 'string',
            format: 'misskey:id'
        },
        type: {
            type: 'string',
            enum: systemWebhookEventTypes
        },
        override: {
            type: 'object',
            properties: {
                url: {
                    type: 'string',
                    nullable: false
                },
                secret: {
                    type: 'string',
                    nullable: false
                }
            }
        }
    },
    required: [
        'webhookId',
        'type'
    ]
};
export default class _class extends Endpoint {
    webhookTestService;
    constructor(webhookTestService){
        super(meta, paramDef, async (ps)=>{
            try {
                await this.webhookTestService.testSystemWebhook({
                    webhookId: ps.webhookId,
                    type: ps.type,
                    override: ps.override
                });
            } catch (e) {
                if (e instanceof WebhookTestService.NoSuchWebhookError) {
                    throw new ApiError(meta.errors.noSuchWebhook);
                }
                throw e;
            }
        }), this.webhookTestService = webhookTestService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof WebhookTestService === "undefined" ? Object : WebhookTestService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9hZG1pbi9zeXN0ZW0td2ViaG9vay90ZXN0LnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IG1zIGZyb20gJ21zJztcbmltcG9ydCB7IEVuZHBvaW50IH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL2VuZHBvaW50LWJhc2UuanMnO1xuaW1wb3J0IHsgV2ViaG9va1Rlc3RTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL1dlYmhvb2tUZXN0U2VydmljZS5qcyc7XG5pbXBvcnQgeyBBcGlFcnJvciB9IGZyb20gJ0Avc2VydmVyL2FwaS9lcnJvci5qcyc7XG5pbXBvcnQgeyBzeXN0ZW1XZWJob29rRXZlbnRUeXBlcyB9IGZyb20gJ0AvbW9kZWxzL1N5c3RlbVdlYmhvb2suanMnO1xuXG5leHBvcnQgY29uc3QgbWV0YSA9IHtcblx0dGFnczogWyd3ZWJob29rcyddLFxuXG5cdHJlcXVpcmVDcmVkZW50aWFsOiB0cnVlLFxuXHRyZXF1aXJlTW9kZXJhdG9yOiB0cnVlLFxuXHRzZWN1cmU6IHRydWUsXG5cdGtpbmQ6ICdyZWFkOmFkbWluOnN5c3RlbS13ZWJob29rJyxcblxuXHRsaW1pdDoge1xuXHRcdGR1cmF0aW9uOiBtcygnMTVtaW4nKSxcblx0XHRtYXg6IDYwLFxuXHR9LFxuXG5cdGVycm9yczoge1xuXHRcdG5vU3VjaFdlYmhvb2s6IHtcblx0XHRcdG1lc3NhZ2U6ICdObyBzdWNoIHdlYmhvb2suJyxcblx0XHRcdGNvZGU6ICdOT19TVUNIX1dFQkhPT0snLFxuXHRcdFx0aWQ6ICcwYzUyMTQ5Yy1lOTEzLTE4ZjgtNWRjNy03NDg3MGJmZTBjZjknLFxuXHRcdH0sXG5cdH0sXG59IGFzIGNvbnN0O1xuXG5leHBvcnQgY29uc3QgcGFyYW1EZWYgPSB7XG5cdHR5cGU6ICdvYmplY3QnLFxuXHRwcm9wZXJ0aWVzOiB7XG5cdFx0d2ViaG9va0lkOiB7XG5cdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdGZvcm1hdDogJ21pc3NrZXk6aWQnLFxuXHRcdH0sXG5cdFx0dHlwZToge1xuXHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRlbnVtOiBzeXN0ZW1XZWJob29rRXZlbnRUeXBlcyxcblx0XHR9LFxuXHRcdG92ZXJyaWRlOiB7XG5cdFx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRcdHByb3BlcnRpZXM6IHtcblx0XHRcdFx0dXJsOiB7IHR5cGU6ICdzdHJpbmcnLCBudWxsYWJsZTogZmFsc2UgfSxcblx0XHRcdFx0c2VjcmV0OiB7IHR5cGU6ICdzdHJpbmcnLCBudWxsYWJsZTogZmFsc2UgfSxcblx0XHRcdH0sXG5cdFx0fSxcblx0fSxcblx0cmVxdWlyZWQ6IFsnd2ViaG9va0lkJywgJ3R5cGUnXSxcbn0gYXMgY29uc3Q7XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBkZWZhdWx0IGNsYXNzIGV4dGVuZHMgRW5kcG9pbnQ8dHlwZW9mIG1ldGEsIHR5cGVvZiBwYXJhbURlZj4geyAvLyBlc2xpbnQtZGlzYWJsZS1saW5lIGltcG9ydC9uby1kZWZhdWx0LWV4cG9ydFxuXHRjb25zdHJ1Y3Rvcihcblx0XHRwcml2YXRlIHdlYmhvb2tUZXN0U2VydmljZTogV2ViaG9va1Rlc3RTZXJ2aWNlLFxuXHQpIHtcblx0XHRzdXBlcihtZXRhLCBwYXJhbURlZiwgYXN5bmMgKHBzKSA9PiB7XG5cdFx0XHR0cnkge1xuXHRcdFx0XHRhd2FpdCB0aGlzLndlYmhvb2tUZXN0U2VydmljZS50ZXN0U3lzdGVtV2ViaG9vayh7XG5cdFx0XHRcdFx0d2ViaG9va0lkOiBwcy53ZWJob29rSWQsXG5cdFx0XHRcdFx0dHlwZTogcHMudHlwZSxcblx0XHRcdFx0XHRvdmVycmlkZTogcHMub3ZlcnJpZGUsXG5cdFx0XHRcdH0pO1xuXHRcdFx0fSBjYXRjaCAoZSkge1xuXHRcdFx0XHRpZiAoZSBpbnN0YW5jZW9mIFdlYmhvb2tUZXN0U2VydmljZS5Ob1N1Y2hXZWJob29rRXJyb3IpIHtcblx0XHRcdFx0XHR0aHJvdyBuZXcgQXBpRXJyb3IobWV0YS5lcnJvcnMubm9TdWNoV2ViaG9vayk7XG5cdFx0XHRcdH1cblx0XHRcdFx0dGhyb3cgZTtcblx0XHRcdH1cblx0XHR9KTtcblx0fVxufVxuIl0sIm5hbWVzIjpbIkluamVjdGFibGUiLCJtcyIsIkVuZHBvaW50IiwiV2ViaG9va1Rlc3RTZXJ2aWNlIiwiQXBpRXJyb3IiLCJzeXN0ZW1XZWJob29rRXZlbnRUeXBlcyIsIm1ldGEiLCJ0YWdzIiwicmVxdWlyZUNyZWRlbnRpYWwiLCJyZXF1aXJlTW9kZXJhdG9yIiwic2VjdXJlIiwia2luZCIsImxpbWl0IiwiZHVyYXRpb24iLCJtYXgiLCJlcnJvcnMiLCJub1N1Y2hXZWJob29rIiwibWVzc2FnZSIsImNvZGUiLCJpZCIsInBhcmFtRGVmIiwidHlwZSIsInByb3BlcnRpZXMiLCJ3ZWJob29rSWQiLCJmb3JtYXQiLCJlbnVtIiwib3ZlcnJpZGUiLCJ1cmwiLCJudWxsYWJsZSIsInNlY3JldCIsInJlcXVpcmVkIiwid2ViaG9va1Rlc3RTZXJ2aWNlIiwicHMiLCJ0ZXN0U3lzdGVtV2ViaG9vayIsImUiLCJOb1N1Y2hXZWJob29rRXJyb3IiXSwibWFwcGluZ3MiOiI7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLFVBQVUsUUFBUSxpQkFBaUI7QUFDNUMsT0FBT0MsUUFBUSxLQUFLO0FBQ3BCLFNBQVNDLFFBQVEsUUFBUSw0QkFBZ0M7QUFDekQsU0FBU0Msa0JBQWtCLFFBQVEsNENBQStCO0FBQ2xFLFNBQVNDLFFBQVEsUUFBUSxvQkFBd0I7QUFDakQsU0FBU0MsdUJBQXVCLFFBQVEseUNBQTRCO0FBRXBFLE9BQU8sTUFBTUMsT0FBTztJQUNuQkMsTUFBTTtRQUFDO0tBQVc7SUFFbEJDLG1CQUFtQjtJQUNuQkMsa0JBQWtCO0lBQ2xCQyxRQUFRO0lBQ1JDLE1BQU07SUFFTkMsT0FBTztRQUNOQyxVQUFVWixHQUFHO1FBQ2JhLEtBQUs7SUFDTjtJQUVBQyxRQUFRO1FBQ1BDLGVBQWU7WUFDZEMsU0FBUztZQUNUQyxNQUFNO1lBQ05DLElBQUk7UUFDTDtJQUNEO0FBQ0QsRUFBVztBQUVYLE9BQU8sTUFBTUMsV0FBVztJQUN2QkMsTUFBTTtJQUNOQyxZQUFZO1FBQ1hDLFdBQVc7WUFDVkYsTUFBTTtZQUNORyxRQUFRO1FBQ1Q7UUFDQUgsTUFBTTtZQUNMQSxNQUFNO1lBQ05JLE1BQU1wQjtRQUNQO1FBQ0FxQixVQUFVO1lBQ1RMLE1BQU07WUFDTkMsWUFBWTtnQkFDWEssS0FBSztvQkFBRU4sTUFBTTtvQkFBVU8sVUFBVTtnQkFBTTtnQkFDdkNDLFFBQVE7b0JBQUVSLE1BQU07b0JBQVVPLFVBQVU7Z0JBQU07WUFDM0M7UUFDRDtJQUNEO0lBQ0FFLFVBQVU7UUFBQztRQUFhO0tBQU87QUFDaEMsRUFBVztBQUdYLGVBQWUscUJBQWM1Qjs7SUFDNUIsWUFDQyxBQUFRNkIsa0JBQXNDLENBQzdDO1FBQ0QsS0FBSyxDQUFDekIsTUFBTWMsVUFBVSxPQUFPWTtZQUM1QixJQUFJO2dCQUNILE1BQU0sSUFBSSxDQUFDRCxrQkFBa0IsQ0FBQ0UsaUJBQWlCLENBQUM7b0JBQy9DVixXQUFXUyxHQUFHVCxTQUFTO29CQUN2QkYsTUFBTVcsR0FBR1gsSUFBSTtvQkFDYkssVUFBVU0sR0FBR04sUUFBUTtnQkFDdEI7WUFDRCxFQUFFLE9BQU9RLEdBQUc7Z0JBQ1gsSUFBSUEsYUFBYS9CLG1CQUFtQmdDLGtCQUFrQixFQUFFO29CQUN2RCxNQUFNLElBQUkvQixTQUFTRSxLQUFLUyxNQUFNLENBQUNDLGFBQWE7Z0JBQzdDO2dCQUNBLE1BQU1rQjtZQUNQO1FBQ0QsU0FmUUgscUJBQUFBO0lBZ0JUO0FBQ0QifQ==