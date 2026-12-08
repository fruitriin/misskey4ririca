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
import { webhookEventTypes } from "../../../../../models/Webhook.js";
import { GlobalEventService } from "../../../../../core/GlobalEventService.js";
import { DI } from "../../../../../di-symbols.js";
import { ApiError } from "../../../error.js";
export const meta = {
    tags: [
        'webhooks'
    ],
    requireCredential: true,
    kind: 'write:account',
    errors: {
        noSuchWebhook: {
            message: 'No such webhook.',
            code: 'NO_SUCH_WEBHOOK',
            id: 'fb0fea69-da18-45b1-828d-bd4fd1612518'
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
            nullable: true,
            maxLength: 1024
        },
        on: {
            type: 'array',
            items: {
                type: 'string',
                enum: webhookEventTypes
            }
        },
        active: {
            type: 'boolean'
        }
    },
    required: [
        'webhookId'
    ]
};
export default class _class extends Endpoint {
    webhooksRepository;
    globalEventService;
    constructor(webhooksRepository, globalEventService){
        super(meta, paramDef, async (ps, me)=>{
            const webhook = await this.webhooksRepository.findOneBy({
                id: ps.webhookId,
                userId: me.id
            });
            if (webhook == null) {
                throw new ApiError(meta.errors.noSuchWebhook);
            }
            await this.webhooksRepository.update(webhook.id, {
                name: ps.name,
                url: ps.url,
                secret: ps.secret === null ? '' : ps.secret,
                on: ps.on,
                active: ps.active
            });
            const updated = await this.webhooksRepository.findOneByOrFail({
                id: ps.webhookId
            });
            this.globalEventService.publishInternalEvent('webhookUpdated', updated);
        }), this.webhooksRepository = webhooksRepository, this.globalEventService = globalEventService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.webhooksRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof WebhooksRepository === "undefined" ? Object : WebhooksRepository,
        typeof GlobalEventService === "undefined" ? Object : GlobalEventService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9pL3dlYmhvb2tzL3VwZGF0ZS50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0LCBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHsgRW5kcG9pbnQgfSBmcm9tICdAL3NlcnZlci9hcGkvZW5kcG9pbnQtYmFzZS5qcyc7XG5pbXBvcnQgdHlwZSB7IFdlYmhvb2tzUmVwb3NpdG9yeSB9IGZyb20gJ0AvbW9kZWxzL18uanMnO1xuaW1wb3J0IHsgd2ViaG9va0V2ZW50VHlwZXMgfSBmcm9tICdAL21vZGVscy9XZWJob29rLmpzJztcbmltcG9ydCB7IEdsb2JhbEV2ZW50U2VydmljZSB9IGZyb20gJ0AvY29yZS9HbG9iYWxFdmVudFNlcnZpY2UuanMnO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuaW1wb3J0IHsgQXBpRXJyb3IgfSBmcm9tICcuLi8uLi8uLi9lcnJvci5qcyc7XG5cbmV4cG9ydCBjb25zdCBtZXRhID0ge1xuXHR0YWdzOiBbJ3dlYmhvb2tzJ10sXG5cblx0cmVxdWlyZUNyZWRlbnRpYWw6IHRydWUsXG5cblx0a2luZDogJ3dyaXRlOmFjY291bnQnLFxuXG5cdGVycm9yczoge1xuXHRcdG5vU3VjaFdlYmhvb2s6IHtcblx0XHRcdG1lc3NhZ2U6ICdObyBzdWNoIHdlYmhvb2suJyxcblx0XHRcdGNvZGU6ICdOT19TVUNIX1dFQkhPT0snLFxuXHRcdFx0aWQ6ICdmYjBmZWE2OS1kYTE4LTQ1YjEtODI4ZC1iZDRmZDE2MTI1MTgnLFxuXHRcdH0sXG5cdH0sXG5cbn0gYXMgY29uc3Q7XG5cbmV4cG9ydCBjb25zdCBwYXJhbURlZiA9IHtcblx0dHlwZTogJ29iamVjdCcsXG5cdHByb3BlcnRpZXM6IHtcblx0XHR3ZWJob29rSWQ6IHsgdHlwZTogJ3N0cmluZycsIGZvcm1hdDogJ21pc3NrZXk6aWQnIH0sXG5cdFx0bmFtZTogeyB0eXBlOiAnc3RyaW5nJywgbWluTGVuZ3RoOiAxLCBtYXhMZW5ndGg6IDEwMCB9LFxuXHRcdHVybDogeyB0eXBlOiAnc3RyaW5nJywgbWluTGVuZ3RoOiAxLCBtYXhMZW5ndGg6IDEwMjQgfSxcblx0XHRzZWNyZXQ6IHsgdHlwZTogJ3N0cmluZycsIG51bGxhYmxlOiB0cnVlLCBtYXhMZW5ndGg6IDEwMjQgfSxcblx0XHRvbjogeyB0eXBlOiAnYXJyYXknLCBpdGVtczoge1xuXHRcdFx0dHlwZTogJ3N0cmluZycsIGVudW06IHdlYmhvb2tFdmVudFR5cGVzLFxuXHRcdH0gfSxcblx0XHRhY3RpdmU6IHsgdHlwZTogJ2Jvb2xlYW4nIH0sXG5cdH0sXG5cdHJlcXVpcmVkOiBbJ3dlYmhvb2tJZCddLFxufSBhcyBjb25zdDtcblxuLy8gVE9ETzog44Ot44K444OD44Kv44KS44K144O844OT44K544Gr5YiH44KK5Ye644GZXG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBkZWZhdWx0IGNsYXNzIGV4dGVuZHMgRW5kcG9pbnQ8dHlwZW9mIG1ldGEsIHR5cGVvZiBwYXJhbURlZj4geyAvLyBlc2xpbnQtZGlzYWJsZS1saW5lIGltcG9ydC9uby1kZWZhdWx0LWV4cG9ydFxuXHRjb25zdHJ1Y3Rvcihcblx0XHRASW5qZWN0KERJLndlYmhvb2tzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIHdlYmhvb2tzUmVwb3NpdG9yeTogV2ViaG9va3NSZXBvc2l0b3J5LFxuXG5cdFx0cHJpdmF0ZSBnbG9iYWxFdmVudFNlcnZpY2U6IEdsb2JhbEV2ZW50U2VydmljZSxcblx0KSB7XG5cdFx0c3VwZXIobWV0YSwgcGFyYW1EZWYsIGFzeW5jIChwcywgbWUpID0+IHtcblx0XHRcdGNvbnN0IHdlYmhvb2sgPSBhd2FpdCB0aGlzLndlYmhvb2tzUmVwb3NpdG9yeS5maW5kT25lQnkoe1xuXHRcdFx0XHRpZDogcHMud2ViaG9va0lkLFxuXHRcdFx0XHR1c2VySWQ6IG1lLmlkLFxuXHRcdFx0fSk7XG5cblx0XHRcdGlmICh3ZWJob29rID09IG51bGwpIHtcblx0XHRcdFx0dGhyb3cgbmV3IEFwaUVycm9yKG1ldGEuZXJyb3JzLm5vU3VjaFdlYmhvb2spO1xuXHRcdFx0fVxuXG5cdFx0XHRhd2FpdCB0aGlzLndlYmhvb2tzUmVwb3NpdG9yeS51cGRhdGUod2ViaG9vay5pZCwge1xuXHRcdFx0XHRuYW1lOiBwcy5uYW1lLFxuXHRcdFx0XHR1cmw6IHBzLnVybCxcblx0XHRcdFx0c2VjcmV0OiBwcy5zZWNyZXQgPT09IG51bGwgPyAnJyA6IHBzLnNlY3JldCxcblx0XHRcdFx0b246IHBzLm9uLFxuXHRcdFx0XHRhY3RpdmU6IHBzLmFjdGl2ZSxcblx0XHRcdH0pO1xuXG5cdFx0XHRjb25zdCB1cGRhdGVkID0gYXdhaXQgdGhpcy53ZWJob29rc1JlcG9zaXRvcnkuZmluZE9uZUJ5T3JGYWlsKHtcblx0XHRcdFx0aWQ6IHBzLndlYmhvb2tJZCxcblx0XHRcdH0pO1xuXG5cdFx0XHR0aGlzLmdsb2JhbEV2ZW50U2VydmljZS5wdWJsaXNoSW50ZXJuYWxFdmVudCgnd2ViaG9va1VwZGF0ZWQnLCB1cGRhdGVkKTtcblx0XHR9KTtcblx0fVxufVxuIl0sIm5hbWVzIjpbIkluamVjdCIsIkluamVjdGFibGUiLCJFbmRwb2ludCIsIndlYmhvb2tFdmVudFR5cGVzIiwiR2xvYmFsRXZlbnRTZXJ2aWNlIiwiREkiLCJBcGlFcnJvciIsIm1ldGEiLCJ0YWdzIiwicmVxdWlyZUNyZWRlbnRpYWwiLCJraW5kIiwiZXJyb3JzIiwibm9TdWNoV2ViaG9vayIsIm1lc3NhZ2UiLCJjb2RlIiwiaWQiLCJwYXJhbURlZiIsInR5cGUiLCJwcm9wZXJ0aWVzIiwid2ViaG9va0lkIiwiZm9ybWF0IiwibmFtZSIsIm1pbkxlbmd0aCIsIm1heExlbmd0aCIsInVybCIsInNlY3JldCIsIm51bGxhYmxlIiwib24iLCJpdGVtcyIsImVudW0iLCJhY3RpdmUiLCJyZXF1aXJlZCIsIndlYmhvb2tzUmVwb3NpdG9yeSIsImdsb2JhbEV2ZW50U2VydmljZSIsInBzIiwibWUiLCJ3ZWJob29rIiwiZmluZE9uZUJ5IiwidXNlcklkIiwidXBkYXRlIiwidXBkYXRlZCIsImZpbmRPbmVCeU9yRmFpbCIsInB1Ymxpc2hJbnRlcm5hbEV2ZW50Il0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLE1BQU0sRUFBRUMsVUFBVSxRQUFRLGlCQUFpQjtBQUNwRCxTQUFTQyxRQUFRLFFBQVEsNEJBQWdDO0FBRXpELFNBQVNDLGlCQUFpQixRQUFRLG1DQUFzQjtBQUN4RCxTQUFTQyxrQkFBa0IsUUFBUSw0Q0FBK0I7QUFDbEUsU0FBU0MsRUFBRSxRQUFRLCtCQUFrQjtBQUNyQyxTQUFTQyxRQUFRLFFBQVEsb0JBQW9CO0FBRTdDLE9BQU8sTUFBTUMsT0FBTztJQUNuQkMsTUFBTTtRQUFDO0tBQVc7SUFFbEJDLG1CQUFtQjtJQUVuQkMsTUFBTTtJQUVOQyxRQUFRO1FBQ1BDLGVBQWU7WUFDZEMsU0FBUztZQUNUQyxNQUFNO1lBQ05DLElBQUk7UUFDTDtJQUNEO0FBRUQsRUFBVztBQUVYLE9BQU8sTUFBTUMsV0FBVztJQUN2QkMsTUFBTTtJQUNOQyxZQUFZO1FBQ1hDLFdBQVc7WUFBRUYsTUFBTTtZQUFVRyxRQUFRO1FBQWE7UUFDbERDLE1BQU07WUFBRUosTUFBTTtZQUFVSyxXQUFXO1lBQUdDLFdBQVc7UUFBSTtRQUNyREMsS0FBSztZQUFFUCxNQUFNO1lBQVVLLFdBQVc7WUFBR0MsV0FBVztRQUFLO1FBQ3JERSxRQUFRO1lBQUVSLE1BQU07WUFBVVMsVUFBVTtZQUFNSCxXQUFXO1FBQUs7UUFDMURJLElBQUk7WUFBRVYsTUFBTTtZQUFTVyxPQUFPO2dCQUMzQlgsTUFBTTtnQkFBVVksTUFBTTFCO1lBQ3ZCO1FBQUU7UUFDRjJCLFFBQVE7WUFBRWIsTUFBTTtRQUFVO0lBQzNCO0lBQ0FjLFVBQVU7UUFBQztLQUFZO0FBQ3hCLEVBQVc7QUFLWCxlQUFlLHFCQUFjN0I7OztJQUM1QixZQUNDLEFBQ1E4QixrQkFBc0MsRUFFOUMsQUFBUUMsa0JBQXNDLENBQzdDO1FBQ0QsS0FBSyxDQUFDMUIsTUFBTVMsVUFBVSxPQUFPa0IsSUFBSUM7WUFDaEMsTUFBTUMsVUFBVSxNQUFNLElBQUksQ0FBQ0osa0JBQWtCLENBQUNLLFNBQVMsQ0FBQztnQkFDdkR0QixJQUFJbUIsR0FBR2YsU0FBUztnQkFDaEJtQixRQUFRSCxHQUFHcEIsRUFBRTtZQUNkO1lBRUEsSUFBSXFCLFdBQVcsTUFBTTtnQkFDcEIsTUFBTSxJQUFJOUIsU0FBU0MsS0FBS0ksTUFBTSxDQUFDQyxhQUFhO1lBQzdDO1lBRUEsTUFBTSxJQUFJLENBQUNvQixrQkFBa0IsQ0FBQ08sTUFBTSxDQUFDSCxRQUFRckIsRUFBRSxFQUFFO2dCQUNoRE0sTUFBTWEsR0FBR2IsSUFBSTtnQkFDYkcsS0FBS1UsR0FBR1YsR0FBRztnQkFDWEMsUUFBUVMsR0FBR1QsTUFBTSxLQUFLLE9BQU8sS0FBS1MsR0FBR1QsTUFBTTtnQkFDM0NFLElBQUlPLEdBQUdQLEVBQUU7Z0JBQ1RHLFFBQVFJLEdBQUdKLE1BQU07WUFDbEI7WUFFQSxNQUFNVSxVQUFVLE1BQU0sSUFBSSxDQUFDUixrQkFBa0IsQ0FBQ1MsZUFBZSxDQUFDO2dCQUM3RDFCLElBQUltQixHQUFHZixTQUFTO1lBQ2pCO1lBRUEsSUFBSSxDQUFDYyxrQkFBa0IsQ0FBQ1Msb0JBQW9CLENBQUMsa0JBQWtCRjtRQUNoRSxTQTNCUVIscUJBQUFBLHlCQUVBQyxxQkFBQUE7SUEwQlQ7QUFDRDs7OzJCQTlCYUQifQ==