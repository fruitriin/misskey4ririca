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
import { CustomEmojiService } from "../../../../../core/CustomEmojiService.js";
export const meta = {
    tags: [
        'admin'
    ],
    requireCredential: true,
    requiredRolePolicy: 'canManageCustomEmojis',
    kind: 'write:admin:emoji',
    errors: {
        noSuchEmoji: {
            message: 'No such emoji.',
            code: 'NO_SUCH_EMOJI',
            id: 'be83669b-773a-44b7-b1f8-e5e5170ac3c2'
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
    customEmojiService;
    constructor(customEmojiService){
        super(meta, paramDef, async (ps, me)=>{
            await this.customEmojiService.delete(ps.id, me);
        }), this.customEmojiService = customEmojiService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof CustomEmojiService === "undefined" ? Object : CustomEmojiService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9hZG1pbi9lbW9qaS9kZWxldGUudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgeyBFbmRwb2ludCB9IGZyb20gJ0Avc2VydmVyL2FwaS9lbmRwb2ludC1iYXNlLmpzJztcbmltcG9ydCB7IEN1c3RvbUVtb2ppU2VydmljZSB9IGZyb20gJ0AvY29yZS9DdXN0b21FbW9qaVNlcnZpY2UuanMnO1xuXG5leHBvcnQgY29uc3QgbWV0YSA9IHtcblx0dGFnczogWydhZG1pbiddLFxuXG5cdHJlcXVpcmVDcmVkZW50aWFsOiB0cnVlLFxuXHRyZXF1aXJlZFJvbGVQb2xpY3k6ICdjYW5NYW5hZ2VDdXN0b21FbW9qaXMnLFxuXHRraW5kOiAnd3JpdGU6YWRtaW46ZW1vamknLFxuXG5cdGVycm9yczoge1xuXHRcdG5vU3VjaEVtb2ppOiB7XG5cdFx0XHRtZXNzYWdlOiAnTm8gc3VjaCBlbW9qaS4nLFxuXHRcdFx0Y29kZTogJ05PX1NVQ0hfRU1PSkknLFxuXHRcdFx0aWQ6ICdiZTgzNjY5Yi03NzNhLTQ0YjctYjFmOC1lNWU1MTcwYWMzYzInLFxuXHRcdH0sXG5cdH0sXG59IGFzIGNvbnN0O1xuXG5leHBvcnQgY29uc3QgcGFyYW1EZWYgPSB7XG5cdHR5cGU6ICdvYmplY3QnLFxuXHRwcm9wZXJ0aWVzOiB7XG5cdFx0aWQ6IHsgdHlwZTogJ3N0cmluZycsIGZvcm1hdDogJ21pc3NrZXk6aWQnIH0sXG5cdH0sXG5cdHJlcXVpcmVkOiBbJ2lkJ10sXG59IGFzIGNvbnN0O1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgZGVmYXVsdCBjbGFzcyBleHRlbmRzIEVuZHBvaW50PHR5cGVvZiBtZXRhLCB0eXBlb2YgcGFyYW1EZWY+IHsgLy8gZXNsaW50LWRpc2FibGUtbGluZSBpbXBvcnQvbm8tZGVmYXVsdC1leHBvcnRcblx0Y29uc3RydWN0b3IoXG5cdFx0cHJpdmF0ZSBjdXN0b21FbW9qaVNlcnZpY2U6IEN1c3RvbUVtb2ppU2VydmljZSxcblx0KSB7XG5cdFx0c3VwZXIobWV0YSwgcGFyYW1EZWYsIGFzeW5jIChwcywgbWUpID0+IHtcblx0XHRcdGF3YWl0IHRoaXMuY3VzdG9tRW1vamlTZXJ2aWNlLmRlbGV0ZShwcy5pZCwgbWUpO1xuXHRcdH0pO1xuXHR9XG59XG4iXSwibmFtZXMiOlsiSW5qZWN0YWJsZSIsIkVuZHBvaW50IiwiQ3VzdG9tRW1vamlTZXJ2aWNlIiwibWV0YSIsInRhZ3MiLCJyZXF1aXJlQ3JlZGVudGlhbCIsInJlcXVpcmVkUm9sZVBvbGljeSIsImtpbmQiLCJlcnJvcnMiLCJub1N1Y2hFbW9qaSIsIm1lc3NhZ2UiLCJjb2RlIiwiaWQiLCJwYXJhbURlZiIsInR5cGUiLCJwcm9wZXJ0aWVzIiwiZm9ybWF0IiwicmVxdWlyZWQiLCJjdXN0b21FbW9qaVNlcnZpY2UiLCJwcyIsIm1lIiwiZGVsZXRlIl0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxVQUFVLFFBQVEsaUJBQWlCO0FBQzVDLFNBQVNDLFFBQVEsUUFBUSw0QkFBZ0M7QUFDekQsU0FBU0Msa0JBQWtCLFFBQVEsNENBQStCO0FBRWxFLE9BQU8sTUFBTUMsT0FBTztJQUNuQkMsTUFBTTtRQUFDO0tBQVE7SUFFZkMsbUJBQW1CO0lBQ25CQyxvQkFBb0I7SUFDcEJDLE1BQU07SUFFTkMsUUFBUTtRQUNQQyxhQUFhO1lBQ1pDLFNBQVM7WUFDVEMsTUFBTTtZQUNOQyxJQUFJO1FBQ0w7SUFDRDtBQUNELEVBQVc7QUFFWCxPQUFPLE1BQU1DLFdBQVc7SUFDdkJDLE1BQU07SUFDTkMsWUFBWTtRQUNYSCxJQUFJO1lBQUVFLE1BQU07WUFBVUUsUUFBUTtRQUFhO0lBQzVDO0lBQ0FDLFVBQVU7UUFBQztLQUFLO0FBQ2pCLEVBQVc7QUFHWCxlQUFlLHFCQUFjaEI7O0lBQzVCLFlBQ0MsQUFBUWlCLGtCQUFzQyxDQUM3QztRQUNELEtBQUssQ0FBQ2YsTUFBTVUsVUFBVSxPQUFPTSxJQUFJQztZQUNoQyxNQUFNLElBQUksQ0FBQ0Ysa0JBQWtCLENBQUNHLE1BQU0sQ0FBQ0YsR0FBR1AsRUFBRSxFQUFFUTtRQUM3QyxTQUpRRixxQkFBQUE7SUFLVDtBQUNEIn0=