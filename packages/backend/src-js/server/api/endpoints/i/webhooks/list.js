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
import { DI } from "../../../../../di-symbols.js";
// TODO: UserWebhook schemaの適用
export const meta = {
    tags: [
        'webhooks',
        'account'
    ],
    requireCredential: true,
    kind: 'read:account',
    res: {
        type: 'array',
        items: {
            type: 'object',
            ref: 'UserWebhook'
        }
    }
};
export const paramDef = {
    type: 'object',
    properties: {},
    required: []
};
export default class _class extends Endpoint {
    webhooksRepository;
    constructor(webhooksRepository){
        super(meta, paramDef, async (ps, me)=>{
            const webhooks = await this.webhooksRepository.findBy({
                userId: me.id
            });
            return webhooks.map((webhook)=>({
                    id: webhook.id,
                    userId: webhook.userId,
                    name: webhook.name,
                    on: webhook.on,
                    url: webhook.url,
                    secret: webhook.secret,
                    active: webhook.active,
                    latestSentAt: webhook.latestSentAt ? webhook.latestSentAt.toISOString() : null,
                    latestStatus: webhook.latestStatus
                }));
        }), this.webhooksRepository = webhooksRepository;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.webhooksRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof WebhooksRepository === "undefined" ? Object : WebhooksRepository
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9pL3dlYmhvb2tzL2xpc3QudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEluamVjdCwgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB7IEVuZHBvaW50IH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL2VuZHBvaW50LWJhc2UuanMnO1xuaW1wb3J0IHsgd2ViaG9va0V2ZW50VHlwZXMgfSBmcm9tICdAL21vZGVscy9XZWJob29rLmpzJztcbmltcG9ydCB0eXBlIHsgV2ViaG9va3NSZXBvc2l0b3J5IH0gZnJvbSAnQC9tb2RlbHMvXy5qcyc7XG5pbXBvcnQgeyBESSB9IGZyb20gJ0AvZGktc3ltYm9scy5qcyc7XG5cbi8vIFRPRE86IFVzZXJXZWJob29rIHNjaGVtYeOBrumBqeeUqFxuZXhwb3J0IGNvbnN0IG1ldGEgPSB7XG5cdHRhZ3M6IFsnd2ViaG9va3MnLCAnYWNjb3VudCddLFxuXG5cdHJlcXVpcmVDcmVkZW50aWFsOiB0cnVlLFxuXG5cdGtpbmQ6ICdyZWFkOmFjY291bnQnLFxuXG5cdHJlczoge1xuXHRcdHR5cGU6ICdhcnJheScsXG5cdFx0aXRlbXM6IHtcblx0XHRcdHR5cGU6ICdvYmplY3QnLFxuXHRcdFx0cmVmOiAnVXNlcldlYmhvb2snLFxuXHRcdH0sXG5cdH0sXG59IGFzIGNvbnN0O1xuXG5leHBvcnQgY29uc3QgcGFyYW1EZWYgPSB7XG5cdHR5cGU6ICdvYmplY3QnLFxuXHRwcm9wZXJ0aWVzOiB7fSxcblx0cmVxdWlyZWQ6IFtdLFxufSBhcyBjb25zdDtcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGRlZmF1bHQgY2xhc3MgZXh0ZW5kcyBFbmRwb2ludDx0eXBlb2YgbWV0YSwgdHlwZW9mIHBhcmFtRGVmPiB7IC8vIGVzbGludC1kaXNhYmxlLWxpbmUgaW1wb3J0L25vLWRlZmF1bHQtZXhwb3J0XG5cdGNvbnN0cnVjdG9yKFxuXHRcdEBJbmplY3QoREkud2ViaG9va3NSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgd2ViaG9va3NSZXBvc2l0b3J5OiBXZWJob29rc1JlcG9zaXRvcnksXG5cdCkge1xuXHRcdHN1cGVyKG1ldGEsIHBhcmFtRGVmLCBhc3luYyAocHMsIG1lKSA9PiB7XG5cdFx0XHRjb25zdCB3ZWJob29rcyA9IGF3YWl0IHRoaXMud2ViaG9va3NSZXBvc2l0b3J5LmZpbmRCeSh7XG5cdFx0XHRcdHVzZXJJZDogbWUuaWQsXG5cdFx0XHR9KTtcblxuXHRcdFx0cmV0dXJuIHdlYmhvb2tzLm1hcCh3ZWJob29rID0+ICh7XG5cdFx0XHRcdGlkOiB3ZWJob29rLmlkLFxuXHRcdFx0XHR1c2VySWQ6IHdlYmhvb2sudXNlcklkLFxuXHRcdFx0XHRuYW1lOiB3ZWJob29rLm5hbWUsXG5cdFx0XHRcdG9uOiB3ZWJob29rLm9uLFxuXHRcdFx0XHR1cmw6IHdlYmhvb2sudXJsLFxuXHRcdFx0XHRzZWNyZXQ6IHdlYmhvb2suc2VjcmV0LFxuXHRcdFx0XHRhY3RpdmU6IHdlYmhvb2suYWN0aXZlLFxuXHRcdFx0XHRsYXRlc3RTZW50QXQ6IHdlYmhvb2subGF0ZXN0U2VudEF0ID8gd2ViaG9vay5sYXRlc3RTZW50QXQudG9JU09TdHJpbmcoKSA6IG51bGwsXG5cdFx0XHRcdGxhdGVzdFN0YXR1czogd2ViaG9vay5sYXRlc3RTdGF0dXMsXG5cdFx0XHR9KSk7XG5cdFx0fSk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJJbmplY3QiLCJJbmplY3RhYmxlIiwiRW5kcG9pbnQiLCJESSIsIm1ldGEiLCJ0YWdzIiwicmVxdWlyZUNyZWRlbnRpYWwiLCJraW5kIiwicmVzIiwidHlwZSIsIml0ZW1zIiwicmVmIiwicGFyYW1EZWYiLCJwcm9wZXJ0aWVzIiwicmVxdWlyZWQiLCJ3ZWJob29rc1JlcG9zaXRvcnkiLCJwcyIsIm1lIiwid2ViaG9va3MiLCJmaW5kQnkiLCJ1c2VySWQiLCJpZCIsIm1hcCIsIndlYmhvb2siLCJuYW1lIiwib24iLCJ1cmwiLCJzZWNyZXQiLCJhY3RpdmUiLCJsYXRlc3RTZW50QXQiLCJ0b0lTT1N0cmluZyIsImxhdGVzdFN0YXR1cyJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxNQUFNLEVBQUVDLFVBQVUsUUFBUSxpQkFBaUI7QUFDcEQsU0FBU0MsUUFBUSxRQUFRLDRCQUFnQztBQUd6RCxTQUFTQyxFQUFFLFFBQVEsK0JBQWtCO0FBRXJDLDhCQUE4QjtBQUM5QixPQUFPLE1BQU1DLE9BQU87SUFDbkJDLE1BQU07UUFBQztRQUFZO0tBQVU7SUFFN0JDLG1CQUFtQjtJQUVuQkMsTUFBTTtJQUVOQyxLQUFLO1FBQ0pDLE1BQU07UUFDTkMsT0FBTztZQUNORCxNQUFNO1lBQ05FLEtBQUs7UUFDTjtJQUNEO0FBQ0QsRUFBVztBQUVYLE9BQU8sTUFBTUMsV0FBVztJQUN2QkgsTUFBTTtJQUNOSSxZQUFZLENBQUM7SUFDYkMsVUFBVSxFQUFFO0FBQ2IsRUFBVztBQUdYLGVBQWUscUJBQWNaOztJQUM1QixZQUNDLEFBQ1FhLGtCQUFzQyxDQUM3QztRQUNELEtBQUssQ0FBQ1gsTUFBTVEsVUFBVSxPQUFPSSxJQUFJQztZQUNoQyxNQUFNQyxXQUFXLE1BQU0sSUFBSSxDQUFDSCxrQkFBa0IsQ0FBQ0ksTUFBTSxDQUFDO2dCQUNyREMsUUFBUUgsR0FBR0ksRUFBRTtZQUNkO1lBRUEsT0FBT0gsU0FBU0ksR0FBRyxDQUFDQyxDQUFBQSxVQUFZLENBQUE7b0JBQy9CRixJQUFJRSxRQUFRRixFQUFFO29CQUNkRCxRQUFRRyxRQUFRSCxNQUFNO29CQUN0QkksTUFBTUQsUUFBUUMsSUFBSTtvQkFDbEJDLElBQUlGLFFBQVFFLEVBQUU7b0JBQ2RDLEtBQUtILFFBQVFHLEdBQUc7b0JBQ2hCQyxRQUFRSixRQUFRSSxNQUFNO29CQUN0QkMsUUFBUUwsUUFBUUssTUFBTTtvQkFDdEJDLGNBQWNOLFFBQVFNLFlBQVksR0FBR04sUUFBUU0sWUFBWSxDQUFDQyxXQUFXLEtBQUs7b0JBQzFFQyxjQUFjUixRQUFRUSxZQUFZO2dCQUNuQyxDQUFBO1FBQ0QsU0FsQlFoQixxQkFBQUE7SUFtQlQ7QUFDRDs7OzJCQXJCYUEifQ==