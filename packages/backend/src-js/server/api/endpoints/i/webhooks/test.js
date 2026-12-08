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
import { webhookEventTypes } from "../../../../../models/Webhook.js";
import { WebhookTestService } from "../../../../../core/WebhookTestService.js";
import { ApiError } from "../../../error.js";
export const meta = {
    tags: [
        'webhooks'
    ],
    requireCredential: true,
    secure: true,
    kind: 'read:account',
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
            enum: webhookEventTypes
        },
        override: {
            type: 'object',
            properties: {
                url: {
                    type: 'string'
                },
                secret: {
                    type: 'string'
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
        super(meta, paramDef, async (ps, me)=>{
            try {
                await this.webhookTestService.testUserWebhook({
                    webhookId: ps.webhookId,
                    type: ps.type,
                    override: ps.override
                }, me);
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

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9pL3dlYmhvb2tzL3Rlc3QudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgbXMgZnJvbSAnbXMnO1xuaW1wb3J0IHsgRW5kcG9pbnQgfSBmcm9tICdAL3NlcnZlci9hcGkvZW5kcG9pbnQtYmFzZS5qcyc7XG5pbXBvcnQgeyB3ZWJob29rRXZlbnRUeXBlcyB9IGZyb20gJ0AvbW9kZWxzL1dlYmhvb2suanMnO1xuaW1wb3J0IHsgV2ViaG9va1Rlc3RTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL1dlYmhvb2tUZXN0U2VydmljZS5qcyc7XG5pbXBvcnQgeyBBcGlFcnJvciB9IGZyb20gJ0Avc2VydmVyL2FwaS9lcnJvci5qcyc7XG5cbmV4cG9ydCBjb25zdCBtZXRhID0ge1xuXHR0YWdzOiBbJ3dlYmhvb2tzJ10sXG5cblx0cmVxdWlyZUNyZWRlbnRpYWw6IHRydWUsXG5cdHNlY3VyZTogdHJ1ZSxcblx0a2luZDogJ3JlYWQ6YWNjb3VudCcsXG5cblx0bGltaXQ6IHtcblx0XHRkdXJhdGlvbjogbXMoJzE1bWluJyksXG5cdFx0bWF4OiA2MCxcblx0fSxcblxuXHRlcnJvcnM6IHtcblx0XHRub1N1Y2hXZWJob29rOiB7XG5cdFx0XHRtZXNzYWdlOiAnTm8gc3VjaCB3ZWJob29rLicsXG5cdFx0XHRjb2RlOiAnTk9fU1VDSF9XRUJIT09LJyxcblx0XHRcdGlkOiAnMGM1MjE0OWMtZTkxMy0xOGY4LTVkYzctNzQ4NzBiZmUwY2Y5Jyxcblx0XHR9LFxuXHR9LFxufSBhcyBjb25zdDtcblxuZXhwb3J0IGNvbnN0IHBhcmFtRGVmID0ge1xuXHR0eXBlOiAnb2JqZWN0Jyxcblx0cHJvcGVydGllczoge1xuXHRcdHdlYmhvb2tJZDoge1xuXHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRmb3JtYXQ6ICdtaXNza2V5OmlkJyxcblx0XHR9LFxuXHRcdHR5cGU6IHtcblx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0ZW51bTogd2ViaG9va0V2ZW50VHlwZXMsXG5cdFx0fSxcblx0XHRvdmVycmlkZToge1xuXHRcdFx0dHlwZTogJ29iamVjdCcsXG5cdFx0XHRwcm9wZXJ0aWVzOiB7XG5cdFx0XHRcdHVybDogeyB0eXBlOiAnc3RyaW5nJyB9LFxuXHRcdFx0XHRzZWNyZXQ6IHsgdHlwZTogJ3N0cmluZycgfSxcblx0XHRcdH0sXG5cdFx0fSxcblx0fSxcblx0cmVxdWlyZWQ6IFsnd2ViaG9va0lkJywgJ3R5cGUnXSxcbn0gYXMgY29uc3Q7XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBkZWZhdWx0IGNsYXNzIGV4dGVuZHMgRW5kcG9pbnQ8dHlwZW9mIG1ldGEsIHR5cGVvZiBwYXJhbURlZj4geyAvLyBlc2xpbnQtZGlzYWJsZS1saW5lIGltcG9ydC9uby1kZWZhdWx0LWV4cG9ydFxuXHRjb25zdHJ1Y3Rvcihcblx0XHRwcml2YXRlIHdlYmhvb2tUZXN0U2VydmljZTogV2ViaG9va1Rlc3RTZXJ2aWNlLFxuXHQpIHtcblx0XHRzdXBlcihtZXRhLCBwYXJhbURlZiwgYXN5bmMgKHBzLCBtZSkgPT4ge1xuXHRcdFx0dHJ5IHtcblx0XHRcdFx0YXdhaXQgdGhpcy53ZWJob29rVGVzdFNlcnZpY2UudGVzdFVzZXJXZWJob29rKHtcblx0XHRcdFx0XHR3ZWJob29rSWQ6IHBzLndlYmhvb2tJZCxcblx0XHRcdFx0XHR0eXBlOiBwcy50eXBlLFxuXHRcdFx0XHRcdG92ZXJyaWRlOiBwcy5vdmVycmlkZSxcblx0XHRcdFx0fSwgbWUpO1xuXHRcdFx0fSBjYXRjaCAoZSkge1xuXHRcdFx0XHRpZiAoZSBpbnN0YW5jZW9mIFdlYmhvb2tUZXN0U2VydmljZS5Ob1N1Y2hXZWJob29rRXJyb3IpIHtcblx0XHRcdFx0XHR0aHJvdyBuZXcgQXBpRXJyb3IobWV0YS5lcnJvcnMubm9TdWNoV2ViaG9vayk7XG5cdFx0XHRcdH1cblx0XHRcdFx0dGhyb3cgZTtcblx0XHRcdH1cblx0XHR9KTtcblx0fVxufVxuIl0sIm5hbWVzIjpbIkluamVjdGFibGUiLCJtcyIsIkVuZHBvaW50Iiwid2ViaG9va0V2ZW50VHlwZXMiLCJXZWJob29rVGVzdFNlcnZpY2UiLCJBcGlFcnJvciIsIm1ldGEiLCJ0YWdzIiwicmVxdWlyZUNyZWRlbnRpYWwiLCJzZWN1cmUiLCJraW5kIiwibGltaXQiLCJkdXJhdGlvbiIsIm1heCIsImVycm9ycyIsIm5vU3VjaFdlYmhvb2siLCJtZXNzYWdlIiwiY29kZSIsImlkIiwicGFyYW1EZWYiLCJ0eXBlIiwicHJvcGVydGllcyIsIndlYmhvb2tJZCIsImZvcm1hdCIsImVudW0iLCJvdmVycmlkZSIsInVybCIsInNlY3JldCIsInJlcXVpcmVkIiwid2ViaG9va1Rlc3RTZXJ2aWNlIiwicHMiLCJtZSIsInRlc3RVc2VyV2ViaG9vayIsImUiLCJOb1N1Y2hXZWJob29rRXJyb3IiXSwibWFwcGluZ3MiOiI7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLFVBQVUsUUFBUSxpQkFBaUI7QUFDNUMsT0FBT0MsUUFBUSxLQUFLO0FBQ3BCLFNBQVNDLFFBQVEsUUFBUSw0QkFBZ0M7QUFDekQsU0FBU0MsaUJBQWlCLFFBQVEsbUNBQXNCO0FBQ3hELFNBQVNDLGtCQUFrQixRQUFRLDRDQUErQjtBQUNsRSxTQUFTQyxRQUFRLFFBQVEsb0JBQXdCO0FBRWpELE9BQU8sTUFBTUMsT0FBTztJQUNuQkMsTUFBTTtRQUFDO0tBQVc7SUFFbEJDLG1CQUFtQjtJQUNuQkMsUUFBUTtJQUNSQyxNQUFNO0lBRU5DLE9BQU87UUFDTkMsVUFBVVgsR0FBRztRQUNiWSxLQUFLO0lBQ047SUFFQUMsUUFBUTtRQUNQQyxlQUFlO1lBQ2RDLFNBQVM7WUFDVEMsTUFBTTtZQUNOQyxJQUFJO1FBQ0w7SUFDRDtBQUNELEVBQVc7QUFFWCxPQUFPLE1BQU1DLFdBQVc7SUFDdkJDLE1BQU07SUFDTkMsWUFBWTtRQUNYQyxXQUFXO1lBQ1ZGLE1BQU07WUFDTkcsUUFBUTtRQUNUO1FBQ0FILE1BQU07WUFDTEEsTUFBTTtZQUNOSSxNQUFNckI7UUFDUDtRQUNBc0IsVUFBVTtZQUNUTCxNQUFNO1lBQ05DLFlBQVk7Z0JBQ1hLLEtBQUs7b0JBQUVOLE1BQU07Z0JBQVM7Z0JBQ3RCTyxRQUFRO29CQUFFUCxNQUFNO2dCQUFTO1lBQzFCO1FBQ0Q7SUFDRDtJQUNBUSxVQUFVO1FBQUM7UUFBYTtLQUFPO0FBQ2hDLEVBQVc7QUFHWCxlQUFlLHFCQUFjMUI7O0lBQzVCLFlBQ0MsQUFBUTJCLGtCQUFzQyxDQUM3QztRQUNELEtBQUssQ0FBQ3ZCLE1BQU1hLFVBQVUsT0FBT1csSUFBSUM7WUFDaEMsSUFBSTtnQkFDSCxNQUFNLElBQUksQ0FBQ0Ysa0JBQWtCLENBQUNHLGVBQWUsQ0FBQztvQkFDN0NWLFdBQVdRLEdBQUdSLFNBQVM7b0JBQ3ZCRixNQUFNVSxHQUFHVixJQUFJO29CQUNiSyxVQUFVSyxHQUFHTCxRQUFRO2dCQUN0QixHQUFHTTtZQUNKLEVBQUUsT0FBT0UsR0FBRztnQkFDWCxJQUFJQSxhQUFhN0IsbUJBQW1COEIsa0JBQWtCLEVBQUU7b0JBQ3ZELE1BQU0sSUFBSTdCLFNBQVNDLEtBQUtRLE1BQU0sQ0FBQ0MsYUFBYTtnQkFDN0M7Z0JBQ0EsTUFBTWtCO1lBQ1A7UUFDRCxTQWZRSixxQkFBQUE7SUFnQlQ7QUFDRCJ9