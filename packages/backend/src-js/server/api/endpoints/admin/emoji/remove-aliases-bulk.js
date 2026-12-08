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
        aliases: {
            type: 'array',
            items: {
                type: 'string'
            }
        }
    },
    required: [
        'ids',
        'aliases'
    ]
};
export default class _class extends Endpoint {
    customEmojiService;
    constructor(customEmojiService){
        super(meta, paramDef, async (ps, me)=>{
            await this.customEmojiService.removeAliasesBulk(ps.ids, ps.aliases);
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

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9hZG1pbi9lbW9qaS9yZW1vdmUtYWxpYXNlcy1idWxrLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHsgRW5kcG9pbnQgfSBmcm9tICdAL3NlcnZlci9hcGkvZW5kcG9pbnQtYmFzZS5qcyc7XG5pbXBvcnQgeyBDdXN0b21FbW9qaVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvQ3VzdG9tRW1vamlTZXJ2aWNlLmpzJztcblxuZXhwb3J0IGNvbnN0IG1ldGEgPSB7XG5cdHRhZ3M6IFsnYWRtaW4nXSxcblxuXHRyZXF1aXJlQ3JlZGVudGlhbDogdHJ1ZSxcblx0cmVxdWlyZWRSb2xlUG9saWN5OiAnY2FuTWFuYWdlQ3VzdG9tRW1vamlzJyxcblx0a2luZDogJ3dyaXRlOmFkbWluOmVtb2ppJyxcbn0gYXMgY29uc3Q7XG5cbmV4cG9ydCBjb25zdCBwYXJhbURlZiA9IHtcblx0dHlwZTogJ29iamVjdCcsXG5cdHByb3BlcnRpZXM6IHtcblx0XHRpZHM6IHsgdHlwZTogJ2FycmF5JywgaXRlbXM6IHtcblx0XHRcdHR5cGU6ICdzdHJpbmcnLCBmb3JtYXQ6ICdtaXNza2V5OmlkJyxcblx0XHR9IH0sXG5cdFx0YWxpYXNlczogeyB0eXBlOiAnYXJyYXknLCBpdGVtczoge1xuXHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0fSB9LFxuXHR9LFxuXHRyZXF1aXJlZDogWydpZHMnLCAnYWxpYXNlcyddLFxufSBhcyBjb25zdDtcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGRlZmF1bHQgY2xhc3MgZXh0ZW5kcyBFbmRwb2ludDx0eXBlb2YgbWV0YSwgdHlwZW9mIHBhcmFtRGVmPiB7IC8vIGVzbGludC1kaXNhYmxlLWxpbmUgaW1wb3J0L25vLWRlZmF1bHQtZXhwb3J0XG5cdGNvbnN0cnVjdG9yKFxuXHRcdHByaXZhdGUgY3VzdG9tRW1vamlTZXJ2aWNlOiBDdXN0b21FbW9qaVNlcnZpY2UsXG5cdCkge1xuXHRcdHN1cGVyKG1ldGEsIHBhcmFtRGVmLCBhc3luYyAocHMsIG1lKSA9PiB7XG5cdFx0XHRhd2FpdCB0aGlzLmN1c3RvbUVtb2ppU2VydmljZS5yZW1vdmVBbGlhc2VzQnVsayhwcy5pZHMsIHBzLmFsaWFzZXMpO1xuXHRcdH0pO1xuXHR9XG59XG4iXSwibmFtZXMiOlsiSW5qZWN0YWJsZSIsIkVuZHBvaW50IiwiQ3VzdG9tRW1vamlTZXJ2aWNlIiwibWV0YSIsInRhZ3MiLCJyZXF1aXJlQ3JlZGVudGlhbCIsInJlcXVpcmVkUm9sZVBvbGljeSIsImtpbmQiLCJwYXJhbURlZiIsInR5cGUiLCJwcm9wZXJ0aWVzIiwiaWRzIiwiaXRlbXMiLCJmb3JtYXQiLCJhbGlhc2VzIiwicmVxdWlyZWQiLCJjdXN0b21FbW9qaVNlcnZpY2UiLCJwcyIsIm1lIiwicmVtb3ZlQWxpYXNlc0J1bGsiXSwibWFwcGluZ3MiOiI7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLFVBQVUsUUFBUSxpQkFBaUI7QUFDNUMsU0FBU0MsUUFBUSxRQUFRLDRCQUFnQztBQUN6RCxTQUFTQyxrQkFBa0IsUUFBUSw0Q0FBK0I7QUFFbEUsT0FBTyxNQUFNQyxPQUFPO0lBQ25CQyxNQUFNO1FBQUM7S0FBUTtJQUVmQyxtQkFBbUI7SUFDbkJDLG9CQUFvQjtJQUNwQkMsTUFBTTtBQUNQLEVBQVc7QUFFWCxPQUFPLE1BQU1DLFdBQVc7SUFDdkJDLE1BQU07SUFDTkMsWUFBWTtRQUNYQyxLQUFLO1lBQUVGLE1BQU07WUFBU0csT0FBTztnQkFDNUJILE1BQU07Z0JBQVVJLFFBQVE7WUFDekI7UUFBRTtRQUNGQyxTQUFTO1lBQUVMLE1BQU07WUFBU0csT0FBTztnQkFDaENILE1BQU07WUFDUDtRQUFFO0lBQ0g7SUFDQU0sVUFBVTtRQUFDO1FBQU87S0FBVTtBQUM3QixFQUFXO0FBR1gsZUFBZSxxQkFBY2Q7O0lBQzVCLFlBQ0MsQUFBUWUsa0JBQXNDLENBQzdDO1FBQ0QsS0FBSyxDQUFDYixNQUFNSyxVQUFVLE9BQU9TLElBQUlDO1lBQ2hDLE1BQU0sSUFBSSxDQUFDRixrQkFBa0IsQ0FBQ0csaUJBQWlCLENBQUNGLEdBQUdOLEdBQUcsRUFBRU0sR0FBR0gsT0FBTztRQUNuRSxTQUpRRSxxQkFBQUE7SUFLVDtBQUNEIn0=