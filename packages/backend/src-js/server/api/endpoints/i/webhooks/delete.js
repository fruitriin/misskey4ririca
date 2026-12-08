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
            id: 'bae73e5a-5522-4965-ae19-3a8688e71d82'
        }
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
            await this.webhooksRepository.delete(webhook.id);
            this.globalEventService.publishInternalEvent('webhookDeleted', webhook);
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

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9pL3dlYmhvb2tzL2RlbGV0ZS50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0LCBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHsgRW5kcG9pbnQgfSBmcm9tICdAL3NlcnZlci9hcGkvZW5kcG9pbnQtYmFzZS5qcyc7XG5pbXBvcnQgdHlwZSB7IFdlYmhvb2tzUmVwb3NpdG9yeSB9IGZyb20gJ0AvbW9kZWxzL18uanMnO1xuaW1wb3J0IHsgR2xvYmFsRXZlbnRTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL0dsb2JhbEV2ZW50U2VydmljZS5qcyc7XG5pbXBvcnQgeyBESSB9IGZyb20gJ0AvZGktc3ltYm9scy5qcyc7XG5pbXBvcnQgeyBBcGlFcnJvciB9IGZyb20gJy4uLy4uLy4uL2Vycm9yLmpzJztcblxuZXhwb3J0IGNvbnN0IG1ldGEgPSB7XG5cdHRhZ3M6IFsnd2ViaG9va3MnXSxcblxuXHRyZXF1aXJlQ3JlZGVudGlhbDogdHJ1ZSxcblxuXHRraW5kOiAnd3JpdGU6YWNjb3VudCcsXG5cblx0ZXJyb3JzOiB7XG5cdFx0bm9TdWNoV2ViaG9vazoge1xuXHRcdFx0bWVzc2FnZTogJ05vIHN1Y2ggd2ViaG9vay4nLFxuXHRcdFx0Y29kZTogJ05PX1NVQ0hfV0VCSE9PSycsXG5cdFx0XHRpZDogJ2JhZTczZTVhLTU1MjItNDk2NS1hZTE5LTNhODY4OGU3MWQ4MicsXG5cdFx0fSxcblx0fSxcbn0gYXMgY29uc3Q7XG5cbmV4cG9ydCBjb25zdCBwYXJhbURlZiA9IHtcblx0dHlwZTogJ29iamVjdCcsXG5cdHByb3BlcnRpZXM6IHtcblx0XHR3ZWJob29rSWQ6IHsgdHlwZTogJ3N0cmluZycsIGZvcm1hdDogJ21pc3NrZXk6aWQnIH0sXG5cdH0sXG5cdHJlcXVpcmVkOiBbJ3dlYmhvb2tJZCddLFxufSBhcyBjb25zdDtcblxuLy8gVE9ETzog44Ot44K444OD44Kv44KS44K144O844OT44K544Gr5YiH44KK5Ye644GZXG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBkZWZhdWx0IGNsYXNzIGV4dGVuZHMgRW5kcG9pbnQ8dHlwZW9mIG1ldGEsIHR5cGVvZiBwYXJhbURlZj4geyAvLyBlc2xpbnQtZGlzYWJsZS1saW5lIGltcG9ydC9uby1kZWZhdWx0LWV4cG9ydFxuXHRjb25zdHJ1Y3Rvcihcblx0XHRASW5qZWN0KERJLndlYmhvb2tzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIHdlYmhvb2tzUmVwb3NpdG9yeTogV2ViaG9va3NSZXBvc2l0b3J5LFxuXG5cdFx0cHJpdmF0ZSBnbG9iYWxFdmVudFNlcnZpY2U6IEdsb2JhbEV2ZW50U2VydmljZSxcblx0KSB7XG5cdFx0c3VwZXIobWV0YSwgcGFyYW1EZWYsIGFzeW5jIChwcywgbWUpID0+IHtcblx0XHRcdGNvbnN0IHdlYmhvb2sgPSBhd2FpdCB0aGlzLndlYmhvb2tzUmVwb3NpdG9yeS5maW5kT25lQnkoe1xuXHRcdFx0XHRpZDogcHMud2ViaG9va0lkLFxuXHRcdFx0XHR1c2VySWQ6IG1lLmlkLFxuXHRcdFx0fSk7XG5cblx0XHRcdGlmICh3ZWJob29rID09IG51bGwpIHtcblx0XHRcdFx0dGhyb3cgbmV3IEFwaUVycm9yKG1ldGEuZXJyb3JzLm5vU3VjaFdlYmhvb2spO1xuXHRcdFx0fVxuXG5cdFx0XHRhd2FpdCB0aGlzLndlYmhvb2tzUmVwb3NpdG9yeS5kZWxldGUod2ViaG9vay5pZCk7XG5cblx0XHRcdHRoaXMuZ2xvYmFsRXZlbnRTZXJ2aWNlLnB1Ymxpc2hJbnRlcm5hbEV2ZW50KCd3ZWJob29rRGVsZXRlZCcsIHdlYmhvb2spO1xuXHRcdH0pO1xuXHR9XG59XG4iXSwibmFtZXMiOlsiSW5qZWN0IiwiSW5qZWN0YWJsZSIsIkVuZHBvaW50IiwiR2xvYmFsRXZlbnRTZXJ2aWNlIiwiREkiLCJBcGlFcnJvciIsIm1ldGEiLCJ0YWdzIiwicmVxdWlyZUNyZWRlbnRpYWwiLCJraW5kIiwiZXJyb3JzIiwibm9TdWNoV2ViaG9vayIsIm1lc3NhZ2UiLCJjb2RlIiwiaWQiLCJwYXJhbURlZiIsInR5cGUiLCJwcm9wZXJ0aWVzIiwid2ViaG9va0lkIiwiZm9ybWF0IiwicmVxdWlyZWQiLCJ3ZWJob29rc1JlcG9zaXRvcnkiLCJnbG9iYWxFdmVudFNlcnZpY2UiLCJwcyIsIm1lIiwid2ViaG9vayIsImZpbmRPbmVCeSIsInVzZXJJZCIsImRlbGV0ZSIsInB1Ymxpc2hJbnRlcm5hbEV2ZW50Il0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLE1BQU0sRUFBRUMsVUFBVSxRQUFRLGlCQUFpQjtBQUNwRCxTQUFTQyxRQUFRLFFBQVEsNEJBQWdDO0FBRXpELFNBQVNDLGtCQUFrQixRQUFRLDRDQUErQjtBQUNsRSxTQUFTQyxFQUFFLFFBQVEsK0JBQWtCO0FBQ3JDLFNBQVNDLFFBQVEsUUFBUSxvQkFBb0I7QUFFN0MsT0FBTyxNQUFNQyxPQUFPO0lBQ25CQyxNQUFNO1FBQUM7S0FBVztJQUVsQkMsbUJBQW1CO0lBRW5CQyxNQUFNO0lBRU5DLFFBQVE7UUFDUEMsZUFBZTtZQUNkQyxTQUFTO1lBQ1RDLE1BQU07WUFDTkMsSUFBSTtRQUNMO0lBQ0Q7QUFDRCxFQUFXO0FBRVgsT0FBTyxNQUFNQyxXQUFXO0lBQ3ZCQyxNQUFNO0lBQ05DLFlBQVk7UUFDWEMsV0FBVztZQUFFRixNQUFNO1lBQVVHLFFBQVE7UUFBYTtJQUNuRDtJQUNBQyxVQUFVO1FBQUM7S0FBWTtBQUN4QixFQUFXO0FBS1gsZUFBZSxxQkFBY2xCOzs7SUFDNUIsWUFDQyxBQUNRbUIsa0JBQXNDLEVBRTlDLEFBQVFDLGtCQUFzQyxDQUM3QztRQUNELEtBQUssQ0FBQ2hCLE1BQU1TLFVBQVUsT0FBT1EsSUFBSUM7WUFDaEMsTUFBTUMsVUFBVSxNQUFNLElBQUksQ0FBQ0osa0JBQWtCLENBQUNLLFNBQVMsQ0FBQztnQkFDdkRaLElBQUlTLEdBQUdMLFNBQVM7Z0JBQ2hCUyxRQUFRSCxHQUFHVixFQUFFO1lBQ2Q7WUFFQSxJQUFJVyxXQUFXLE1BQU07Z0JBQ3BCLE1BQU0sSUFBSXBCLFNBQVNDLEtBQUtJLE1BQU0sQ0FBQ0MsYUFBYTtZQUM3QztZQUVBLE1BQU0sSUFBSSxDQUFDVSxrQkFBa0IsQ0FBQ08sTUFBTSxDQUFDSCxRQUFRWCxFQUFFO1lBRS9DLElBQUksQ0FBQ1Esa0JBQWtCLENBQUNPLG9CQUFvQixDQUFDLGtCQUFrQko7UUFDaEUsU0FqQlFKLHFCQUFBQSx5QkFFQUMscUJBQUFBO0lBZ0JUO0FBQ0Q7OzsyQkFwQmFEIn0=