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
import { Endpoint } from "../../../endpoint-base.js";
import { IdService } from "../../../../../core/IdService.js";
import { webhookEventTypes } from "../../../../../models/Webhook.js";
import { GlobalEventService } from "../../../../../core/GlobalEventService.js";
import { DI } from "../../../../../di-symbols.js";
import { RoleService } from "../../../../../core/RoleService.js";
import { ApiError } from "../../../error.js";
// TODO: UserWebhook schemaの適用
export const meta = {
    tags: [
        'webhooks'
    ],
    requireCredential: true,
    kind: 'write:account',
    errors: {
        tooManyWebhooks: {
            message: 'You cannot create webhook any more.',
            code: 'TOO_MANY_WEBHOOKS',
            id: '87a9bb19-111e-4e37-81d3-a3e7426453b0'
        }
    },
    res: {
        type: 'object',
        properties: {
            id: {
                type: 'string',
                format: 'misskey:id'
            },
            userId: {
                type: 'string',
                format: 'misskey:id'
            },
            name: {
                type: 'string'
            },
            on: {
                type: 'array',
                items: {
                    type: 'string',
                    enum: webhookEventTypes
                }
            },
            url: {
                type: 'string'
            },
            secret: {
                type: 'string'
            },
            active: {
                type: 'boolean'
            },
            latestSentAt: {
                type: 'string',
                format: 'date-time',
                nullable: true
            },
            latestStatus: {
                type: 'integer',
                nullable: true
            }
        }
    }
};
export const paramDef = {
    type: 'object',
    properties: {
        name: {
            type: 'string',
            minLength: 1,
            maxLength: 100
        },
        url: {
            type: 'string',
            minLength: 1,
            maxLength: 1024
        },
        secret: {
            type: 'string',
            maxLength: 1024,
            default: ''
        },
        on: {
            type: 'array',
            items: {
                type: 'string',
                enum: webhookEventTypes
            }
        }
    },
    required: [
        'name',
        'url',
        'on'
    ]
};
export default class _class extends Endpoint {
    webhooksRepository;
    idService;
    globalEventService;
    roleService;
    constructor(webhooksRepository, idService, globalEventService, roleService){
        super(meta, paramDef, async (ps, me)=>{
            const currentWebhooksCount = await this.webhooksRepository.countBy({
                userId: me.id
            });
            if (currentWebhooksCount >= (await this.roleService.getUserPolicies(me.id)).webhookLimit) {
                throw new ApiError(meta.errors.tooManyWebhooks);
            }
            const webhook = await this.webhooksRepository.insertOne({
                id: this.idService.gen(),
                userId: me.id,
                name: ps.name,
                url: ps.url,
                secret: ps.secret,
                on: ps.on
            });
            this.globalEventService.publishInternalEvent('webhookCreated', webhook);
            return {
                id: webhook.id,
                userId: webhook.userId,
                name: webhook.name,
                on: webhook.on,
                url: webhook.url,
                secret: webhook.secret,
                active: webhook.active,
                latestSentAt: webhook.latestSentAt ? webhook.latestSentAt.toISOString() : null,
                latestStatus: webhook.latestStatus
            };
        }), this.webhooksRepository = webhooksRepository, this.idService = idService, this.globalEventService = globalEventService, this.roleService = roleService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.webhooksRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof WebhooksRepository === "undefined" ? Object : WebhooksRepository,
        typeof IdService === "undefined" ? Object : IdService,
        typeof GlobalEventService === "undefined" ? Object : GlobalEventService,
        typeof RoleService === "undefined" ? Object : RoleService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9pL3dlYmhvb2tzL2NyZWF0ZS50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0LCBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHsgRW5kcG9pbnQgfSBmcm9tICdAL3NlcnZlci9hcGkvZW5kcG9pbnQtYmFzZS5qcyc7XG5pbXBvcnQgeyBJZFNlcnZpY2UgfSBmcm9tICdAL2NvcmUvSWRTZXJ2aWNlLmpzJztcbmltcG9ydCB0eXBlIHsgV2ViaG9va3NSZXBvc2l0b3J5IH0gZnJvbSAnQC9tb2RlbHMvXy5qcyc7XG5pbXBvcnQgeyB3ZWJob29rRXZlbnRUeXBlcyB9IGZyb20gJ0AvbW9kZWxzL1dlYmhvb2suanMnO1xuaW1wb3J0IHsgR2xvYmFsRXZlbnRTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL0dsb2JhbEV2ZW50U2VydmljZS5qcyc7XG5pbXBvcnQgeyBESSB9IGZyb20gJ0AvZGktc3ltYm9scy5qcyc7XG5pbXBvcnQgeyBSb2xlU2VydmljZSB9IGZyb20gJ0AvY29yZS9Sb2xlU2VydmljZS5qcyc7XG5pbXBvcnQgeyBBcGlFcnJvciB9IGZyb20gJ0Avc2VydmVyL2FwaS9lcnJvci5qcyc7XG5cbi8vIFRPRE86IFVzZXJXZWJob29rIHNjaGVtYeOBrumBqeeUqFxuZXhwb3J0IGNvbnN0IG1ldGEgPSB7XG5cdHRhZ3M6IFsnd2ViaG9va3MnXSxcblxuXHRyZXF1aXJlQ3JlZGVudGlhbDogdHJ1ZSxcblxuXHRraW5kOiAnd3JpdGU6YWNjb3VudCcsXG5cblx0ZXJyb3JzOiB7XG5cdFx0dG9vTWFueVdlYmhvb2tzOiB7XG5cdFx0XHRtZXNzYWdlOiAnWW91IGNhbm5vdCBjcmVhdGUgd2ViaG9vayBhbnkgbW9yZS4nLFxuXHRcdFx0Y29kZTogJ1RPT19NQU5ZX1dFQkhPT0tTJyxcblx0XHRcdGlkOiAnODdhOWJiMTktMTExZS00ZTM3LTgxZDMtYTNlNzQyNjQ1M2IwJyxcblx0XHR9LFxuXHR9LFxuXG5cdHJlczoge1xuXHRcdHR5cGU6ICdvYmplY3QnLFxuXHRcdHByb3BlcnRpZXM6IHtcblx0XHRcdGlkOiB7XG5cdFx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0XHRmb3JtYXQ6ICdtaXNza2V5OmlkJyxcblx0XHRcdH0sXG5cdFx0XHR1c2VySWQ6IHtcblx0XHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRcdGZvcm1hdDogJ21pc3NrZXk6aWQnLFxuXHRcdFx0fSxcblx0XHRcdG5hbWU6IHsgdHlwZTogJ3N0cmluZycgfSxcblx0XHRcdG9uOiB7XG5cdFx0XHRcdHR5cGU6ICdhcnJheScsXG5cdFx0XHRcdGl0ZW1zOiB7XG5cdFx0XHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRcdFx0ZW51bTogd2ViaG9va0V2ZW50VHlwZXMsXG5cdFx0XHRcdH0sXG5cdFx0XHR9LFxuXHRcdFx0dXJsOiB7IHR5cGU6ICdzdHJpbmcnIH0sXG5cdFx0XHRzZWNyZXQ6IHsgdHlwZTogJ3N0cmluZycgfSxcblx0XHRcdGFjdGl2ZTogeyB0eXBlOiAnYm9vbGVhbicgfSxcblx0XHRcdGxhdGVzdFNlbnRBdDogeyB0eXBlOiAnc3RyaW5nJywgZm9ybWF0OiAnZGF0ZS10aW1lJywgbnVsbGFibGU6IHRydWUgfSxcblx0XHRcdGxhdGVzdFN0YXR1czogeyB0eXBlOiAnaW50ZWdlcicsIG51bGxhYmxlOiB0cnVlIH0sXG5cdFx0fSxcblx0fSxcbn0gYXMgY29uc3Q7XG5cbmV4cG9ydCBjb25zdCBwYXJhbURlZiA9IHtcblx0dHlwZTogJ29iamVjdCcsXG5cdHByb3BlcnRpZXM6IHtcblx0XHRuYW1lOiB7IHR5cGU6ICdzdHJpbmcnLCBtaW5MZW5ndGg6IDEsIG1heExlbmd0aDogMTAwIH0sXG5cdFx0dXJsOiB7IHR5cGU6ICdzdHJpbmcnLCBtaW5MZW5ndGg6IDEsIG1heExlbmd0aDogMTAyNCB9LFxuXHRcdHNlY3JldDogeyB0eXBlOiAnc3RyaW5nJywgbWF4TGVuZ3RoOiAxMDI0LCBkZWZhdWx0OiAnJyB9LFxuXHRcdG9uOiB7IHR5cGU6ICdhcnJheScsIGl0ZW1zOiB7XG5cdFx0XHR0eXBlOiAnc3RyaW5nJywgZW51bTogd2ViaG9va0V2ZW50VHlwZXMsXG5cdFx0fSB9LFxuXHR9LFxuXHRyZXF1aXJlZDogWyduYW1lJywgJ3VybCcsICdvbiddLFxufSBhcyBjb25zdDtcblxuLy8gVE9ETzog44Ot44K444OD44Kv44KS44K144O844OT44K544Gr5YiH44KK5Ye644GZXG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBkZWZhdWx0IGNsYXNzIGV4dGVuZHMgRW5kcG9pbnQ8dHlwZW9mIG1ldGEsIHR5cGVvZiBwYXJhbURlZj4geyAvLyBlc2xpbnQtZGlzYWJsZS1saW5lIGltcG9ydC9uby1kZWZhdWx0LWV4cG9ydFxuXHRjb25zdHJ1Y3Rvcihcblx0XHRASW5qZWN0KERJLndlYmhvb2tzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIHdlYmhvb2tzUmVwb3NpdG9yeTogV2ViaG9va3NSZXBvc2l0b3J5LFxuXG5cdFx0cHJpdmF0ZSBpZFNlcnZpY2U6IElkU2VydmljZSxcblx0XHRwcml2YXRlIGdsb2JhbEV2ZW50U2VydmljZTogR2xvYmFsRXZlbnRTZXJ2aWNlLFxuXHRcdHByaXZhdGUgcm9sZVNlcnZpY2U6IFJvbGVTZXJ2aWNlLFxuXHQpIHtcblx0XHRzdXBlcihtZXRhLCBwYXJhbURlZiwgYXN5bmMgKHBzLCBtZSkgPT4ge1xuXHRcdFx0Y29uc3QgY3VycmVudFdlYmhvb2tzQ291bnQgPSBhd2FpdCB0aGlzLndlYmhvb2tzUmVwb3NpdG9yeS5jb3VudEJ5KHtcblx0XHRcdFx0dXNlcklkOiBtZS5pZCxcblx0XHRcdH0pO1xuXHRcdFx0aWYgKGN1cnJlbnRXZWJob29rc0NvdW50ID49IChhd2FpdCB0aGlzLnJvbGVTZXJ2aWNlLmdldFVzZXJQb2xpY2llcyhtZS5pZCkpLndlYmhvb2tMaW1pdCkge1xuXHRcdFx0XHR0aHJvdyBuZXcgQXBpRXJyb3IobWV0YS5lcnJvcnMudG9vTWFueVdlYmhvb2tzKTtcblx0XHRcdH1cblxuXHRcdFx0Y29uc3Qgd2ViaG9vayA9IGF3YWl0IHRoaXMud2ViaG9va3NSZXBvc2l0b3J5Lmluc2VydE9uZSh7XG5cdFx0XHRcdGlkOiB0aGlzLmlkU2VydmljZS5nZW4oKSxcblx0XHRcdFx0dXNlcklkOiBtZS5pZCxcblx0XHRcdFx0bmFtZTogcHMubmFtZSxcblx0XHRcdFx0dXJsOiBwcy51cmwsXG5cdFx0XHRcdHNlY3JldDogcHMuc2VjcmV0LFxuXHRcdFx0XHRvbjogcHMub24sXG5cdFx0XHR9KTtcblxuXHRcdFx0dGhpcy5nbG9iYWxFdmVudFNlcnZpY2UucHVibGlzaEludGVybmFsRXZlbnQoJ3dlYmhvb2tDcmVhdGVkJywgd2ViaG9vayk7XG5cblx0XHRcdHJldHVybiB7XG5cdFx0XHRcdGlkOiB3ZWJob29rLmlkLFxuXHRcdFx0XHR1c2VySWQ6IHdlYmhvb2sudXNlcklkLFxuXHRcdFx0XHRuYW1lOiB3ZWJob29rLm5hbWUsXG5cdFx0XHRcdG9uOiB3ZWJob29rLm9uLFxuXHRcdFx0XHR1cmw6IHdlYmhvb2sudXJsLFxuXHRcdFx0XHRzZWNyZXQ6IHdlYmhvb2suc2VjcmV0LFxuXHRcdFx0XHRhY3RpdmU6IHdlYmhvb2suYWN0aXZlLFxuXHRcdFx0XHRsYXRlc3RTZW50QXQ6IHdlYmhvb2subGF0ZXN0U2VudEF0ID8gd2ViaG9vay5sYXRlc3RTZW50QXQudG9JU09TdHJpbmcoKSA6IG51bGwsXG5cdFx0XHRcdGxhdGVzdFN0YXR1czogd2ViaG9vay5sYXRlc3RTdGF0dXMsXG5cdFx0XHR9O1xuXHRcdH0pO1xuXHR9XG59XG4iXSwibmFtZXMiOlsiSW5qZWN0IiwiSW5qZWN0YWJsZSIsIkVuZHBvaW50IiwiSWRTZXJ2aWNlIiwid2ViaG9va0V2ZW50VHlwZXMiLCJHbG9iYWxFdmVudFNlcnZpY2UiLCJESSIsIlJvbGVTZXJ2aWNlIiwiQXBpRXJyb3IiLCJtZXRhIiwidGFncyIsInJlcXVpcmVDcmVkZW50aWFsIiwia2luZCIsImVycm9ycyIsInRvb01hbnlXZWJob29rcyIsIm1lc3NhZ2UiLCJjb2RlIiwiaWQiLCJyZXMiLCJ0eXBlIiwicHJvcGVydGllcyIsImZvcm1hdCIsInVzZXJJZCIsIm5hbWUiLCJvbiIsIml0ZW1zIiwiZW51bSIsInVybCIsInNlY3JldCIsImFjdGl2ZSIsImxhdGVzdFNlbnRBdCIsIm51bGxhYmxlIiwibGF0ZXN0U3RhdHVzIiwicGFyYW1EZWYiLCJtaW5MZW5ndGgiLCJtYXhMZW5ndGgiLCJkZWZhdWx0IiwicmVxdWlyZWQiLCJ3ZWJob29rc1JlcG9zaXRvcnkiLCJpZFNlcnZpY2UiLCJnbG9iYWxFdmVudFNlcnZpY2UiLCJyb2xlU2VydmljZSIsInBzIiwibWUiLCJjdXJyZW50V2ViaG9va3NDb3VudCIsImNvdW50QnkiLCJnZXRVc2VyUG9saWNpZXMiLCJ3ZWJob29rTGltaXQiLCJ3ZWJob29rIiwiaW5zZXJ0T25lIiwiZ2VuIiwicHVibGlzaEludGVybmFsRXZlbnQiLCJ0b0lTT1N0cmluZyJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxNQUFNLEVBQUVDLFVBQVUsUUFBUSxpQkFBaUI7QUFDcEQsU0FBU0MsUUFBUSxRQUFRLDRCQUFnQztBQUN6RCxTQUFTQyxTQUFTLFFBQVEsbUNBQXNCO0FBRWhELFNBQVNDLGlCQUFpQixRQUFRLG1DQUFzQjtBQUN4RCxTQUFTQyxrQkFBa0IsUUFBUSw0Q0FBK0I7QUFDbEUsU0FBU0MsRUFBRSxRQUFRLCtCQUFrQjtBQUNyQyxTQUFTQyxXQUFXLFFBQVEscUNBQXdCO0FBQ3BELFNBQVNDLFFBQVEsUUFBUSxvQkFBd0I7QUFFakQsOEJBQThCO0FBQzlCLE9BQU8sTUFBTUMsT0FBTztJQUNuQkMsTUFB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