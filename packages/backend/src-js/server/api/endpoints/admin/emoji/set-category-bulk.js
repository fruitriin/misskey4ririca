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
    kind: 'write:admin:emoji'
};
export const paramDef = {
    type: 'object',
    properties: {
        ids: {
            type: 'array',
            items: {
                type: 'string',
                format: 'misskey:id'
            }
        },
        category: {
            type: 'string',
            nullable: true,
            description: 'Use `null` to reset the category.'
        }
    },
    required: [
        'ids'
    ]
};
export default class _class extends Endpoint {
    customEmojiService;
    constructor(customEmojiService){
        super(meta, paramDef, async (ps, me)=>{
            await this.customEmojiService.setCategoryBulk(ps.ids, ps.category ?? null);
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

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9hZG1pbi9lbW9qaS9zZXQtY2F0ZWdvcnktYnVsay50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB7IEVuZHBvaW50IH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL2VuZHBvaW50LWJhc2UuanMnO1xuaW1wb3J0IHsgQ3VzdG9tRW1vamlTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL0N1c3RvbUVtb2ppU2VydmljZS5qcyc7XG5cbmV4cG9ydCBjb25zdCBtZXRhID0ge1xuXHR0YWdzOiBbJ2FkbWluJ10sXG5cblx0cmVxdWlyZUNyZWRlbnRpYWw6IHRydWUsXG5cdHJlcXVpcmVkUm9sZVBvbGljeTogJ2Nhbk1hbmFnZUN1c3RvbUVtb2ppcycsXG5cdGtpbmQ6ICd3cml0ZTphZG1pbjplbW9qaScsXG59IGFzIGNvbnN0O1xuXG5leHBvcnQgY29uc3QgcGFyYW1EZWYgPSB7XG5cdHR5cGU6ICdvYmplY3QnLFxuXHRwcm9wZXJ0aWVzOiB7XG5cdFx0aWRzOiB7IHR5cGU6ICdhcnJheScsIGl0ZW1zOiB7XG5cdFx0XHR0eXBlOiAnc3RyaW5nJywgZm9ybWF0OiAnbWlzc2tleTppZCcsXG5cdFx0fSB9LFxuXHRcdGNhdGVnb3J5OiB7XG5cdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdG51bGxhYmxlOiB0cnVlLFxuXHRcdFx0ZGVzY3JpcHRpb246ICdVc2UgYG51bGxgIHRvIHJlc2V0IHRoZSBjYXRlZ29yeS4nLFxuXHRcdH0sXG5cdH0sXG5cdHJlcXVpcmVkOiBbJ2lkcyddLFxufSBhcyBjb25zdDtcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGRlZmF1bHQgY2xhc3MgZXh0ZW5kcyBFbmRwb2ludDx0eXBlb2YgbWV0YSwgdHlwZW9mIHBhcmFtRGVmPiB7IC8vIGVzbGludC1kaXNhYmxlLWxpbmUgaW1wb3J0L25vLWRlZmF1bHQtZXhwb3J0XG5cdGNvbnN0cnVjdG9yKFxuXHRcdHByaXZhdGUgY3VzdG9tRW1vamlTZXJ2aWNlOiBDdXN0b21FbW9qaVNlcnZpY2UsXG5cdCkge1xuXHRcdHN1cGVyKG1ldGEsIHBhcmFtRGVmLCBhc3luYyAocHMsIG1lKSA9PiB7XG5cdFx0XHRhd2FpdCB0aGlzLmN1c3RvbUVtb2ppU2VydmljZS5zZXRDYXRlZ29yeUJ1bGsocHMuaWRzLCBwcy5jYXRlZ29yeSA/PyBudWxsKTtcblx0XHR9KTtcblx0fVxufVxuIl0sIm5hbWVzIjpbIkluamVjdGFibGUiLCJFbmRwb2ludCIsIkN1c3RvbUVtb2ppU2VydmljZSIsIm1ldGEiLCJ0YWdzIiwicmVxdWlyZUNyZWRlbnRpYWwiLCJyZXF1aXJlZFJvbGVQb2xpY3kiLCJraW5kIiwicGFyYW1EZWYiLCJ0eXBlIiwicHJvcGVydGllcyIsImlkcyIsIml0ZW1zIiwiZm9ybWF0IiwiY2F0ZWdvcnkiLCJudWxsYWJsZSIsImRlc2NyaXB0aW9uIiwicmVxdWlyZWQiLCJjdXN0b21FbW9qaVNlcnZpY2UiLCJwcyIsIm1lIiwic2V0Q2F0ZWdvcnlCdWxrIl0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxVQUFVLFFBQVEsaUJBQWlCO0FBQzVDLFNBQVNDLFFBQVEsUUFBUSw0QkFBZ0M7QUFDekQsU0FBU0Msa0JBQWtCLFFBQVEsNENBQStCO0FBRWxFLE9BQU8sTUFBTUMsT0FBTztJQUNuQkMsTUFBTTtRQUFDO0tBQVE7SUFFZkMsbUJBQW1CO0lBQ25CQyxvQkFBb0I7SUFDcEJDLE1BQU07QUFDUCxFQUFXO0FBRVgsT0FBTyxNQUFNQyxXQUFXO0lBQ3ZCQyxNQUFNO0lBQ05DLFlBQVk7UUFDWEMsS0FBSztZQUFFRixNQUFNO1lBQVNHLE9BQU87Z0JBQzVCSCxNQUFNO2dCQUFVSSxRQUFRO1lBQ3pCO1FBQUU7UUFDRkMsVUFBVTtZQUNUTCxNQUFNO1lBQ05NLFVBQVU7WUFDVkMsYUFBYTtRQUNkO0lBQ0Q7SUFDQUMsVUFBVTtRQUFDO0tBQU07QUFDbEIsRUFBVztBQUdYLGVBQWUscUJBQWNoQjs7SUFDNUIsWUFDQyxBQUFRaUIsa0JBQXNDLENBQzdDO1FBQ0QsS0FBSyxDQUFDZixNQUFNSyxVQUFVLE9BQU9XLElBQUlDO1lBQ2hDLE1BQU0sSUFBSSxDQUFDRixrQkFBa0IsQ0FBQ0csZUFBZSxDQUFDRixHQUFHUixHQUFHLEVBQUVRLEdBQUdMLFFBQVEsSUFBSTtRQUN0RSxTQUpRSSxxQkFBQUE7SUFLVDtBQUNEIn0=