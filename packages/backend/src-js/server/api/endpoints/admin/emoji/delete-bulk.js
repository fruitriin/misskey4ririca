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
            await this.customEmojiService.deleteBulk(ps.ids, me);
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

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9hZG1pbi9lbW9qaS9kZWxldGUtYnVsay50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB7IEVuZHBvaW50IH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL2VuZHBvaW50LWJhc2UuanMnO1xuaW1wb3J0IHsgQ3VzdG9tRW1vamlTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL0N1c3RvbUVtb2ppU2VydmljZS5qcyc7XG5cbmV4cG9ydCBjb25zdCBtZXRhID0ge1xuXHR0YWdzOiBbJ2FkbWluJ10sXG5cblx0cmVxdWlyZUNyZWRlbnRpYWw6IHRydWUsXG5cdHJlcXVpcmVkUm9sZVBvbGljeTogJ2Nhbk1hbmFnZUN1c3RvbUVtb2ppcycsXG5cdGtpbmQ6ICd3cml0ZTphZG1pbjplbW9qaScsXG59IGFzIGNvbnN0O1xuXG5leHBvcnQgY29uc3QgcGFyYW1EZWYgPSB7XG5cdHR5cGU6ICdvYmplY3QnLFxuXHRwcm9wZXJ0aWVzOiB7XG5cdFx0aWRzOiB7IHR5cGU6ICdhcnJheScsIGl0ZW1zOiB7XG5cdFx0XHR0eXBlOiAnc3RyaW5nJywgZm9ybWF0OiAnbWlzc2tleTppZCcsXG5cdFx0fSB9LFxuXHR9LFxuXHRyZXF1aXJlZDogWydpZHMnXSxcbn0gYXMgY29uc3Q7XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBkZWZhdWx0IGNsYXNzIGV4dGVuZHMgRW5kcG9pbnQ8dHlwZW9mIG1ldGEsIHR5cGVvZiBwYXJhbURlZj4geyAvLyBlc2xpbnQtZGlzYWJsZS1saW5lIGltcG9ydC9uby1kZWZhdWx0LWV4cG9ydFxuXHRjb25zdHJ1Y3Rvcihcblx0XHRwcml2YXRlIGN1c3RvbUVtb2ppU2VydmljZTogQ3VzdG9tRW1vamlTZXJ2aWNlLFxuXHQpIHtcblx0XHRzdXBlcihtZXRhLCBwYXJhbURlZiwgYXN5bmMgKHBzLCBtZSkgPT4ge1xuXHRcdFx0YXdhaXQgdGhpcy5jdXN0b21FbW9qaVNlcnZpY2UuZGVsZXRlQnVsayhwcy5pZHMsIG1lKTtcblx0XHR9KTtcblx0fVxufVxuIl0sIm5hbWVzIjpbIkluamVjdGFibGUiLCJFbmRwb2ludCIsIkN1c3RvbUVtb2ppU2VydmljZSIsIm1ldGEiLCJ0YWdzIiwicmVxdWlyZUNyZWRlbnRpYWwiLCJyZXF1aXJlZFJvbGVQb2xpY3kiLCJraW5kIiwicGFyYW1EZWYiLCJ0eXBlIiwicHJvcGVydGllcyIsImlkcyIsIml0ZW1zIiwiZm9ybWF0IiwicmVxdWlyZWQiLCJjdXN0b21FbW9qaVNlcnZpY2UiLCJwcyIsIm1lIiwiZGVsZXRlQnVsayJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBU0EsVUFBVSxRQUFRLGlCQUFpQjtBQUM1QyxTQUFTQyxRQUFRLFFBQVEsNEJBQWdDO0FBQ3pELFNBQVNDLGtCQUFrQixRQUFRLDRDQUErQjtBQUVsRSxPQUFPLE1BQU1DLE9BQU87SUFDbkJDLE1BQU07UUFBQztLQUFRO0lBRWZDLG1CQUFtQjtJQUNuQkMsb0JBQW9CO0lBQ3BCQyxNQUFNO0FBQ1AsRUFBVztBQUVYLE9BQU8sTUFBTUMsV0FBVztJQUN2QkMsTUFBTTtJQUNOQyxZQUFZO1FBQ1hDLEtBQUs7WUFBRUYsTUFBTTtZQUFTRyxPQUFPO2dCQUM1QkgsTUFBTTtnQkFBVUksUUFBUTtZQUN6QjtRQUFFO0lBQ0g7SUFDQUMsVUFBVTtRQUFDO0tBQU07QUFDbEIsRUFBVztBQUdYLGVBQWUscUJBQWNiOztJQUM1QixZQUNDLEFBQVFjLGtCQUFzQyxDQUM3QztRQUNELEtBQUssQ0FBQ1osTUFBTUssVUFBVSxPQUFPUSxJQUFJQztZQUNoQyxNQUFNLElBQUksQ0FBQ0Ysa0JBQWtCLENBQUNHLFVBQVUsQ0FBQ0YsR0FBR0wsR0FBRyxFQUFFTTtRQUNsRCxTQUpRRixxQkFBQUE7SUFLVDtBQUNEIn0=