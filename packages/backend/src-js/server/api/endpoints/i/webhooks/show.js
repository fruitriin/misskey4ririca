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
import { ApiError } from "../../../error.js";
// TODO: UserWebhook schemaの適用
export const meta = {
    tags: [
        'webhooks'
    ],
    requireCredential: true,
    kind: 'read:account',
    errors: {
        noSuchWebhook: {
            message: 'No such webhook.',
            code: 'NO_SUCH_WEBHOOK',
            id: '50f614d9-3047-4f7e-90d8-ad6b2d5fb098'
        }
    },
    res: {
        type: 'object',
        ref: 'UserWebhook'
    }
};
export const paramDef = {
    type: 'object',
    properties: {
        webhookId: {
            type: 'string',
            format: 'misskey:id'
        }
    },
    required: [
        'webhookId'
    ]
};
export default class _class extends Endpoint {
    webhooksRepository;
    constructor(webhooksRepository){
        super(meta, paramDef, async (ps, me)=>{
            const webhook = await this.webhooksRepository.findOneBy({
                id: ps.webhookId,
                userId: me.id
            });
            if (webhook == null) {
                throw new ApiError(meta.errors.noSuchWebhook);
            }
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

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9pL3dlYmhvb2tzL3Nob3cudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEluamVjdCwgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB7IEVuZHBvaW50IH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL2VuZHBvaW50LWJhc2UuanMnO1xuaW1wb3J0IHsgd2ViaG9va0V2ZW50VHlwZXMgfSBmcm9tICdAL21vZGVscy9XZWJob29rLmpzJztcbmltcG9ydCB0eXBlIHsgV2ViaG9va3NSZXBvc2l0b3J5IH0gZnJvbSAnQC9tb2RlbHMvXy5qcyc7XG5pbXBvcnQgeyBESSB9IGZyb20gJ0AvZGktc3ltYm9scy5qcyc7XG5pbXBvcnQgeyBBcGlFcnJvciB9IGZyb20gJy4uLy4uLy4uL2Vycm9yLmpzJztcblxuLy8gVE9ETzogVXNlcldlYmhvb2sgc2NoZW1h44Gu6YGp55SoXG5leHBvcnQgY29uc3QgbWV0YSA9IHtcblx0dGFnczogWyd3ZWJob29rcyddLFxuXG5cdHJlcXVpcmVDcmVkZW50aWFsOiB0cnVlLFxuXG5cdGtpbmQ6ICdyZWFkOmFjY291bnQnLFxuXG5cdGVycm9yczoge1xuXHRcdG5vU3VjaFdlYmhvb2s6IHtcblx0XHRcdG1lc3NhZ2U6ICdObyBzdWNoIHdlYmhvb2suJyxcblx0XHRcdGNvZGU6ICdOT19TVUNIX1dFQkhPT0snLFxuXHRcdFx0aWQ6ICc1MGY2MTRkOS0zMDQ3LTRmN2UtOTBkOC1hZDZiMmQ1ZmIwOTgnLFxuXHRcdH0sXG5cdH0sXG5cblx0cmVzOiB7XG5cdFx0dHlwZTogJ29iamVjdCcsXG5cdFx0cmVmOiAnVXNlcldlYmhvb2snLFxuXHR9LFxufSBhcyBjb25zdDtcblxuZXhwb3J0IGNvbnN0IHBhcmFtRGVmID0ge1xuXHR0eXBlOiAnb2JqZWN0Jyxcblx0cHJvcGVydGllczoge1xuXHRcdHdlYmhvb2tJZDogeyB0eXBlOiAnc3RyaW5nJywgZm9ybWF0OiAnbWlzc2tleTppZCcgfSxcblx0fSxcblx0cmVxdWlyZWQ6IFsnd2ViaG9va0lkJ10sXG59IGFzIGNvbnN0O1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgZGVmYXVsdCBjbGFzcyBleHRlbmRzIEVuZHBvaW50PHR5cGVvZiBtZXRhLCB0eXBlb2YgcGFyYW1EZWY+IHsgLy8gZXNsaW50LWRpc2FibGUtbGluZSBpbXBvcnQvbm8tZGVmYXVsdC1leHBvcnRcblx0Y29uc3RydWN0b3IoXG5cdFx0QEluamVjdChESS53ZWJob29rc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSB3ZWJob29rc1JlcG9zaXRvcnk6IFdlYmhvb2tzUmVwb3NpdG9yeSxcblx0KSB7XG5cdFx0c3VwZXIobWV0YSwgcGFyYW1EZWYsIGFzeW5jIChwcywgbWUpID0+IHtcblx0XHRcdGNvbnN0IHdlYmhvb2sgPSBhd2FpdCB0aGlzLndlYmhvb2tzUmVwb3NpdG9yeS5maW5kT25lQnkoe1xuXHRcdFx0XHRpZDogcHMud2ViaG9va0lkLFxuXHRcdFx0XHR1c2VySWQ6IG1lLmlkLFxuXHRcdFx0fSk7XG5cblx0XHRcdGlmICh3ZWJob29rID09IG51bGwpIHtcblx0XHRcdFx0dGhyb3cgbmV3IEFwaUVycm9yKG1ldGEuZXJyb3JzLm5vU3VjaFdlYmhvb2spO1xuXHRcdFx0fVxuXG5cdFx0XHRyZXR1cm4ge1xuXHRcdFx0XHRpZDogd2ViaG9vay5pZCxcblx0XHRcdFx0dXNlcklkOiB3ZWJob29rLnVzZXJJZCxcblx0XHRcdFx0bmFtZTogd2ViaG9vay5uYW1lLFxuXHRcdFx0XHRvbjogd2ViaG9vay5vbixcblx0XHRcdFx0dXJsOiB3ZWJob29rLnVybCxcblx0XHRcdFx0c2VjcmV0OiB3ZWJob29rLnNlY3JldCxcblx0XHRcdFx0YWN0aXZlOiB3ZWJob29rLmFjdGl2ZSxcblx0XHRcdFx0bGF0ZXN0U2VudEF0OiB3ZWJob29rLmxhdGVzdFNlbnRBdCA/IHdlYmhvb2subGF0ZXN0U2VudEF0LnRvSVNPU3RyaW5nKCkgOiBudWxsLFxuXHRcdFx0XHRsYXRlc3RTdGF0dXM6IHdlYmhvb2subGF0ZXN0U3RhdHVzLFxuXHRcdFx0fTtcblx0XHR9KTtcblx0fVxufVxuIl0sIm5hbWVzIjpbIkluamVjdCIsIkluamVjdGFibGUiLCJFbmRwb2ludCIsIkRJIiwiQXBpRXJyb3IiLCJtZXRhIiwidGFncyIsInJlcXVpcmVDcmVkZW50aWFsIiwia2luZCIsImVycm9ycyIsIm5vU3VjaFdlYmhvb2siLCJtZXNzYWdlIiwiY29kZSIsImlkIiwicmVzIiwidHlwZSIsInJlZiIsInBhcmFtRGVmIiwicHJvcGVydGllcyIsIndlYmhvb2tJZCIsImZvcm1hdCIsInJlcXVpcmVkIiwid2ViaG9va3NSZXBvc2l0b3J5IiwicHMiLCJtZSIsIndlYmhvb2siLCJmaW5kT25lQnkiLCJ1c2VySWQiLCJuYW1lIiwib24iLCJ1cmwiLCJzZWNyZXQiLCJhY3RpdmUiLCJsYXRlc3RTZW50QXQiLCJ0b0lTT1N0cmluZyIsImxhdGVzdFN0YXR1cyJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxNQUFNLEVBQUVDLFVBQVUsUUFBUSxpQkFBaUI7QUFDcEQsU0FBU0MsUUFBUSxRQUFRLDRCQUFnQztBQUd6RCxTQUFTQyxFQUFFLFFBQVEsK0JBQWtCO0FBQ3JDLFNBQVNDLFFBQVEsUUFBUSxvQkFBb0I7QUFFN0MsOEJBQThCO0FBQzlCLE9BQU8sTUFBTUMsT0FBTztJQUNuQkMsTUFBTTtRQUFDO0tBQVc7SUFFbEJDLG1CQUFtQjtJQUVuQkMsTUFBTTtJQUVOQyxRQUFRO1FBQ1BDLGVBQWU7WUFDZEMsU0FBUztZQUNUQyxNQUFNO1lBQ05DLElBQUk7UUFDTDtJQUNEO0lBRUFDLEtBQUs7UUFDSkMsTUFBTTtRQUNOQyxLQUFLO0lBQ047QUFDRCxFQUFXO0FBRVgsT0FBTyxNQUFNQyxXQUFXO0lBQ3ZCRixNQUFNO0lBQ05HLFlBQVk7UUFDWEMsV0FBVztZQUFFSixNQUFNO1lBQVVLLFFBQVE7UUFBYTtJQUNuRDtJQUNBQyxVQUFVO1FBQUM7S0FBWTtBQUN4QixFQUFXO0FBR1gsZUFBZSxxQkFBY25COztJQUM1QixZQUNDLEFBQ1FvQixrQkFBc0MsQ0FDN0M7UUFDRCxLQUFLLENBQUNqQixNQUFNWSxVQUFVLE9BQU9NLElBQUlDO1lBQ2hDLE1BQU1DLFVBQVUsTUFBTSxJQUFJLENBQUNILGtCQUFrQixDQUFDSSxTQUFTLENBQUM7Z0JBQ3ZEYixJQUFJVSxHQUFHSixTQUFTO2dCQUNoQlEsUUFBUUgsR0FBR1gsRUFBRTtZQUNkO1lBRUEsSUFBSVksV0FBVyxNQUFNO2dCQUNwQixNQUFNLElBQUlyQixTQUFTQyxLQUFLSSxNQUFNLENBQUNDLGFBQWE7WUFDN0M7WUFFQSxPQUFPO2dCQUNORyxJQUFJWSxRQUFRWixFQUFFO2dCQUNkYyxRQUFRRixRQUFRRSxNQUFNO2dCQUN0QkMsTUFBTUgsUUFBUUcsSUFBSTtnQkFDbEJDLElBQUlKLFFBQVFJLEVBQUU7Z0JBQ2RDLEtBQUtMLFFBQVFLLEdBQUc7Z0JBQ2hCQyxRQUFRTixRQUFRTSxNQUFNO2dCQUN0QkMsUUFBUVAsUUFBUU8sTUFBTTtnQkFDdEJDLGNBQWNSLFFBQVFRLFlBQVksR0FBR1IsUUFBUVEsWUFBWSxDQUFDQyxXQUFXLEtBQUs7Z0JBQzFFQyxjQUFjVixRQUFRVSxZQUFZO1lBQ25DO1FBQ0QsU0F2QlFiLHFCQUFBQTtJQXdCVDtBQUNEOzs7MkJBMUJhQSJ9