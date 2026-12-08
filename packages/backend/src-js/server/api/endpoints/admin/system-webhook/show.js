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
import { Endpoint } from "../../../endpoint-base.js";
import { SystemWebhookEntityService } from "../../../../../core/entities/SystemWebhookEntityService.js";
import { ApiError } from "../../../error.js";
import { SystemWebhookService } from "../../../../../core/SystemWebhookService.js";
export const meta = {
    tags: [
        'admin',
        'system-webhook'
    ],
    requireCredential: true,
    requireModerator: true,
    secure: true,
    kind: 'write:admin:system-webhook',
    res: {
        type: 'object',
        ref: 'SystemWebhook'
    },
    errors: {
        noSuchSystemWebhook: {
            message: 'No such SystemWebhook.',
            code: 'NO_SUCH_SYSTEM_WEBHOOK',
            id: '38dd1ffe-04b4-6ff5-d8ba-4e6a6ae22c9d',
            kind: 'server',
            httpStatusCode: 404
        }
    }
};
export const paramDef = {
    type: 'object',
    properties: {
        id: {
            type: 'string',
            format: 'misskey:id'
        }
    },
    required: [
        'id'
    ]
};
export default class _class extends Endpoint {
    systemWebhookService;
    systemWebhookEntityService;
    constructor(systemWebhookService, systemWebhookEntityService){
        super(meta, paramDef, async (ps)=>{
            const webhooks = await this.systemWebhookService.fetchSystemWebhooks({
                ids: [
                    ps.id
                ]
            });
            if (webhooks.length === 0) {
                throw new ApiError(meta.errors.noSuchSystemWebhook);
            }
            return this.systemWebhookEntityService.pack(webhooks[0]);
        }), this.systemWebhookService = systemWebhookService, this.systemWebhookEntityService = systemWebhookEntityService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof SystemWebhookService === "undefined" ? Object : SystemWebhookService,
        typeof SystemWebhookEntityService === "undefined" ? Object : SystemWebhookEntityService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9hZG1pbi9zeXN0ZW0td2ViaG9vay9zaG93LnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHsgRW5kcG9pbnQgfSBmcm9tICdAL3NlcnZlci9hcGkvZW5kcG9pbnQtYmFzZS5qcyc7XG5pbXBvcnQgeyBTeXN0ZW1XZWJob29rRW50aXR5U2VydmljZSB9IGZyb20gJ0AvY29yZS9lbnRpdGllcy9TeXN0ZW1XZWJob29rRW50aXR5U2VydmljZS5qcyc7XG5pbXBvcnQgeyBBcGlFcnJvciB9IGZyb20gJ0Avc2VydmVyL2FwaS9lcnJvci5qcyc7XG5pbXBvcnQgeyBTeXN0ZW1XZWJob29rU2VydmljZSB9IGZyb20gJ0AvY29yZS9TeXN0ZW1XZWJob29rU2VydmljZS5qcyc7XG5cbmV4cG9ydCBjb25zdCBtZXRhID0ge1xuXHR0YWdzOiBbJ2FkbWluJywgJ3N5c3RlbS13ZWJob29rJ10sXG5cblx0cmVxdWlyZUNyZWRlbnRpYWw6IHRydWUsXG5cdHJlcXVpcmVNb2RlcmF0b3I6IHRydWUsXG5cdHNlY3VyZTogdHJ1ZSxcblx0a2luZDogJ3dyaXRlOmFkbWluOnN5c3RlbS13ZWJob29rJyxcblxuXHRyZXM6IHtcblx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRyZWY6ICdTeXN0ZW1XZWJob29rJyxcblx0fSxcblxuXHRlcnJvcnM6IHtcblx0XHRub1N1Y2hTeXN0ZW1XZWJob29rOiB7XG5cdFx0XHRtZXNzYWdlOiAnTm8gc3VjaCBTeXN0ZW1XZWJob29rLicsXG5cdFx0XHRjb2RlOiAnTk9fU1VDSF9TWVNURU1fV0VCSE9PSycsXG5cdFx0XHRpZDogJzM4ZGQxZmZlLTA0YjQtNmZmNS1kOGJhLTRlNmE2YWUyMmM5ZCcsXG5cdFx0XHRraW5kOiAnc2VydmVyJyxcblx0XHRcdGh0dHBTdGF0dXNDb2RlOiA0MDQsXG5cdFx0fSxcblx0fSxcbn0gYXMgY29uc3Q7XG5cbmV4cG9ydCBjb25zdCBwYXJhbURlZiA9IHtcblx0dHlwZTogJ29iamVjdCcsXG5cdHByb3BlcnRpZXM6IHtcblx0XHRpZDoge1xuXHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRmb3JtYXQ6ICdtaXNza2V5OmlkJyxcblx0XHR9LFxuXHR9LFxuXHRyZXF1aXJlZDogWydpZCddLFxufSBhcyBjb25zdDtcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGRlZmF1bHQgY2xhc3MgZXh0ZW5kcyBFbmRwb2ludDx0eXBlb2YgbWV0YSwgdHlwZW9mIHBhcmFtRGVmPiB7IC8vIGVzbGludC1kaXNhYmxlLWxpbmUgaW1wb3J0L25vLWRlZmF1bHQtZXhwb3J0XG5cdGNvbnN0cnVjdG9yKFxuXHRcdHByaXZhdGUgc3lzdGVtV2ViaG9va1NlcnZpY2U6IFN5c3RlbVdlYmhvb2tTZXJ2aWNlLFxuXHRcdHByaXZhdGUgc3lzdGVtV2ViaG9va0VudGl0eVNlcnZpY2U6IFN5c3RlbVdlYmhvb2tFbnRpdHlTZXJ2aWNlLFxuXHQpIHtcblx0XHRzdXBlcihtZXRhLCBwYXJhbURlZiwgYXN5bmMgKHBzKSA9PiB7XG5cdFx0XHRjb25zdCB3ZWJob29rcyA9IGF3YWl0IHRoaXMuc3lzdGVtV2ViaG9va1NlcnZpY2UuZmV0Y2hTeXN0ZW1XZWJob29rcyh7IGlkczogW3BzLmlkXSB9KTtcblx0XHRcdGlmICh3ZWJob29rcy5sZW5ndGggPT09IDApIHtcblx0XHRcdFx0dGhyb3cgbmV3IEFwaUVycm9yKG1ldGEuZXJyb3JzLm5vU3VjaFN5c3RlbVdlYmhvb2spO1xuXHRcdFx0fVxuXG5cdFx0XHRyZXR1cm4gdGhpcy5zeXN0ZW1XZWJob29rRW50aXR5U2VydmljZS5wYWNrKHdlYmhvb2tzWzBdKTtcblx0XHR9KTtcblx0fVxufVxuIl0sIm5hbWVzIjpbIkluamVjdGFibGUiLCJFbmRwb2ludCIsIlN5c3RlbVdlYmhvb2tFbnRpdHlTZXJ2aWNlIiwiQXBpRXJyb3IiLCJTeXN0ZW1XZWJob29rU2VydmljZSIsIm1ldGEiLCJ0YWdzIiwicmVxdWlyZUNyZWRlbnRpYWwiLCJyZXF1aXJlTW9kZXJhdG9yIiwic2VjdXJlIiwia2luZCIsInJlcyIsInR5cGUiLCJyZWYiLCJlcnJvcnMiLCJub1N1Y2hTeXN0ZW1XZWJob29rIiwibWVzc2FnZSIsImNvZGUiLCJpZCIsImh0dHBTdGF0dXNDb2RlIiwicGFyYW1EZWYiLCJwcm9wZXJ0aWVzIiwiZm9ybWF0IiwicmVxdWlyZWQiLCJzeXN0ZW1XZWJob29rU2VydmljZSIsInN5c3RlbVdlYmhvb2tFbnRpdHlTZXJ2aWNlIiwicHMiLCJ3ZWJob29rcyIsImZldGNoU3lzdGVtV2ViaG9va3MiLCJpZHMiLCJsZW5ndGgiLCJwYWNrIl0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxVQUFVLFFBQVEsaUJBQWlCO0FBQzVDLFNBQVNDLFFBQVEsUUFBUSw0QkFBZ0M7QUFDekQsU0FBU0MsMEJBQTBCLFFBQVEsNkRBQWdEO0FBQzNGLFNBQVNDLFFBQVEsUUFBUSxvQkFBd0I7QUFDakQsU0FBU0Msb0JBQW9CLFFBQVEsOENBQWlDO0FBRXRFLE9BQU8sTUFBTUMsT0FBTztJQUNuQkMsTUFBTTtRQUFDO1FBQVM7S0FBaUI7SUFFakNDLG1CQUFtQjtJQUNuQkMsa0JBQWtCO0lBQ2xCQyxRQUFRO0lBQ1JDLE1BQU07SUFFTkMsS0FBSztRQUNKQyxNQUFNO1FBQ05DLEtBQUs7SUFDTjtJQUVBQyxRQUFRO1FBQ1BDLHFCQUFxQjtZQUNwQkMsU0FBUztZQUNUQyxNQUFNO1lBQ05DLElBQUk7WUFDSlIsTUFBTTtZQUNOUyxnQkFBZ0I7UUFDakI7SUFDRDtBQUNELEVBQVc7QUFFWCxPQUFPLE1BQU1DLFdBQVc7SUFDdkJSLE1BQU07SUFDTlMsWUFBWTtRQUNYSCxJQUFJO1lBQ0hOLE1BQU07WUFDTlUsUUFBUTtRQUNUO0lBQ0Q7SUFDQUMsVUFBVTtRQUFDO0tBQUs7QUFDakIsRUFBVztBQUdYLGVBQWUscUJBQWN0Qjs7O0lBQzVCLFlBQ0MsQUFBUXVCLG9CQUEwQyxFQUNsRCxBQUFRQywwQkFBc0QsQ0FDN0Q7UUFDRCxLQUFLLENBQUNwQixNQUFNZSxVQUFVLE9BQU9NO1lBQzVCLE1BQU1DLFdBQVcsTUFBTSxJQUFJLENBQUNILG9CQUFvQixDQUFDSSxtQkFBbUIsQ0FBQztnQkFBRUMsS0FBSztvQkFBQ0gsR0FBR1IsRUFBRTtpQkFBQztZQUFDO1lBQ3BGLElBQUlTLFNBQVNHLE1BQU0sS0FBSyxHQUFHO2dCQUMxQixNQUFNLElBQUkzQixTQUFTRSxLQUFLUyxNQUFNLENBQUNDLG1CQUFtQjtZQUNuRDtZQUVBLE9BQU8sSUFBSSxDQUFDVSwwQkFBMEIsQ0FBQ00sSUFBSSxDQUFDSixRQUFRLENBQUMsRUFBRTtRQUN4RCxTQVZRSCx1QkFBQUEsMkJBQ0FDLDZCQUFBQTtJQVVUO0FBQ0QifQ==