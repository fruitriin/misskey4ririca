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
import { AvatarDecorationService } from "../../../../../core/AvatarDecorationService.js";
export const meta = {
    tags: [
        'admin'
    ],
    requireCredential: true,
    requiredRolePolicy: 'canManageAvatarDecorations',
    kind: 'write:admin:avatar-decorations',
    errors: {}
};
export const paramDef = {
    type: 'object',
    properties: {
        id: {
            type: 'string',
            format: 'misskey:id'
        },
        name: {
            type: 'string',
            minLength: 1
        },
        description: {
            type: 'string'
        },
        url: {
            type: 'string',
            minLength: 1
        },
        roleIdsThatCanBeUsedThisDecoration: {
            type: 'array',
            items: {
                type: 'string'
            }
        }
    },
    required: [
        'id'
    ]
};
export default class _class extends Endpoint {
    avatarDecorationService;
    constructor(avatarDecorationService){
        super(meta, paramDef, async (ps, me)=>{
            await this.avatarDecorationService.update(ps.id, {
                name: ps.name,
                description: ps.description,
                url: ps.url,
                roleIdsThatCanBeUsedThisDecoration: ps.roleIdsThatCanBeUsedThisDecoration
            }, me);
        }), this.avatarDecorationService = avatarDecorationService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof AvatarDecorationService === "undefined" ? Object : AvatarDecorationService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9hZG1pbi9hdmF0YXItZGVjb3JhdGlvbnMvdXBkYXRlLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBJbmplY3QsIEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgeyBFbmRwb2ludCB9IGZyb20gJ0Avc2VydmVyL2FwaS9lbmRwb2ludC1iYXNlLmpzJztcbmltcG9ydCB7IERJIH0gZnJvbSAnQC9kaS1zeW1ib2xzLmpzJztcbmltcG9ydCB7IEF2YXRhckRlY29yYXRpb25TZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL0F2YXRhckRlY29yYXRpb25TZXJ2aWNlLmpzJztcbmltcG9ydCB7IEFwaUVycm9yIH0gZnJvbSAnLi4vLi4vLi4vZXJyb3IuanMnO1xuXG5leHBvcnQgY29uc3QgbWV0YSA9IHtcblx0dGFnczogWydhZG1pbiddLFxuXG5cdHJlcXVpcmVDcmVkZW50aWFsOiB0cnVlLFxuXHRyZXF1aXJlZFJvbGVQb2xpY3k6ICdjYW5NYW5hZ2VBdmF0YXJEZWNvcmF0aW9ucycsXG5cdGtpbmQ6ICd3cml0ZTphZG1pbjphdmF0YXItZGVjb3JhdGlvbnMnLFxuXG5cdGVycm9yczoge1xuXHR9LFxufSBhcyBjb25zdDtcblxuZXhwb3J0IGNvbnN0IHBhcmFtRGVmID0ge1xuXHR0eXBlOiAnb2JqZWN0Jyxcblx0cHJvcGVydGllczoge1xuXHRcdGlkOiB7IHR5cGU6ICdzdHJpbmcnLCBmb3JtYXQ6ICdtaXNza2V5OmlkJyB9LFxuXHRcdG5hbWU6IHsgdHlwZTogJ3N0cmluZycsIG1pbkxlbmd0aDogMSB9LFxuXHRcdGRlc2NyaXB0aW9uOiB7IHR5cGU6ICdzdHJpbmcnIH0sXG5cdFx0dXJsOiB7IHR5cGU6ICdzdHJpbmcnLCBtaW5MZW5ndGg6IDEgfSxcblx0XHRyb2xlSWRzVGhhdENhbkJlVXNlZFRoaXNEZWNvcmF0aW9uOiB7IHR5cGU6ICdhcnJheScsIGl0ZW1zOiB7XG5cdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHR9IH0sXG5cdH0sXG5cdHJlcXVpcmVkOiBbJ2lkJ10sXG59IGFzIGNvbnN0O1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgZGVmYXVsdCBjbGFzcyBleHRlbmRzIEVuZHBvaW50PHR5cGVvZiBtZXRhLCB0eXBlb2YgcGFyYW1EZWY+IHsgLy8gZXNsaW50LWRpc2FibGUtbGluZSBpbXBvcnQvbm8tZGVmYXVsdC1leHBvcnRcblx0Y29uc3RydWN0b3IoXG5cdFx0cHJpdmF0ZSBhdmF0YXJEZWNvcmF0aW9uU2VydmljZTogQXZhdGFyRGVjb3JhdGlvblNlcnZpY2UsXG5cdCkge1xuXHRcdHN1cGVyKG1ldGEsIHBhcmFtRGVmLCBhc3luYyAocHMsIG1lKSA9PiB7XG5cdFx0XHRhd2FpdCB0aGlzLmF2YXRhckRlY29yYXRpb25TZXJ2aWNlLnVwZGF0ZShwcy5pZCwge1xuXHRcdFx0XHRuYW1lOiBwcy5uYW1lLFxuXHRcdFx0XHRkZXNjcmlwdGlvbjogcHMuZGVzY3JpcHRpb24sXG5cdFx0XHRcdHVybDogcHMudXJsLFxuXHRcdFx0XHRyb2xlSWRzVGhhdENhbkJlVXNlZFRoaXNEZWNvcmF0aW9uOiBwcy5yb2xlSWRzVGhhdENhbkJlVXNlZFRoaXNEZWNvcmF0aW9uLFxuXHRcdFx0fSwgbWUpO1xuXHRcdH0pO1xuXHR9XG59XG4iXSwibmFtZXMiOlsiSW5qZWN0YWJsZSIsIkVuZHBvaW50IiwiQXZhdGFyRGVjb3JhdGlvblNlcnZpY2UiLCJtZXRhIiwidGFncyIsInJlcXVpcmVDcmVkZW50aWFsIiwicmVxdWlyZWRSb2xlUG9saWN5Iiwia2luZCIsImVycm9ycyIsInBhcmFtRGVmIiwidHlwZSIsInByb3BlcnRpZXMiLCJpZCIsImZvcm1hdCIsIm5hbWUiLCJtaW5MZW5ndGgiLCJkZXNjcmlwdGlvbiIsInVybCIsInJvbGVJZHNUaGF0Q2FuQmVVc2VkVGhpc0RlY29yYXRpb24iLCJpdGVtcyIsInJlcXVpcmVkIiwiYXZhdGFyRGVjb3JhdGlvblNlcnZpY2UiLCJwcyIsIm1lIiwidXBkYXRlIl0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFpQkEsVUFBVSxRQUFRLGlCQUFpQjtBQUNwRCxTQUFTQyxRQUFRLFFBQVEsNEJBQWdDO0FBRXpELFNBQVNDLHVCQUF1QixRQUFRLGlEQUFvQztBQUc1RSxPQUFPLE1BQU1DLE9BQU87SUFDbkJDLE1BQU07UUFBQztLQUFRO0lBRWZDLG1CQUFtQjtJQUNuQkMsb0JBQW9CO0lBQ3BCQyxNQUFNO0lBRU5DLFFBQVEsQ0FDUjtBQUNELEVBQVc7QUFFWCxPQUFPLE1BQU1DLFdBQVc7SUFDdkJDLE1BQU07SUFDTkMsWUFBWTtRQUNYQyxJQUFJO1lBQUVGLE1BQU07WUFBVUcsUUFBUTtRQUFhO1FBQzNDQyxNQUFNO1lBQUVKLE1BQU07WUFBVUssV0FBVztRQUFFO1FBQ3JDQyxhQUFhO1lBQUVOLE1BQU07UUFBUztRQUM5Qk8sS0FBSztZQUFFUCxNQUFNO1lBQVVLLFdBQVc7UUFBRTtRQUNwQ0csb0NBQW9DO1lBQUVSLE1BQU07WUFBU1MsT0FBTztnQkFDM0RULE1BQU07WUFDUDtRQUFFO0lBQ0g7SUFDQVUsVUFBVTtRQUFDO0tBQUs7QUFDakIsRUFBVztBQUdYLGVBQWUscUJBQWNuQjs7SUFDNUIsWUFDQyxBQUFRb0IsdUJBQWdELENBQ3ZEO1FBQ0QsS0FBSyxDQUFDbEIsTUFBTU0sVUFBVSxPQUFPYSxJQUFJQztZQUNoQyxNQUFNLElBQUksQ0FBQ0YsdUJBQXVCLENBQUNHLE1BQU0sQ0FBQ0YsR0FBR1YsRUFBRSxFQUFFO2dCQUNoREUsTUFBTVEsR0FBR1IsSUFBSTtnQkFDYkUsYUFBYU0sR0FBR04sV0FBVztnQkFDM0JDLEtBQUtLLEdBQUdMLEdBQUc7Z0JBQ1hDLG9DQUFvQ0ksR0FBR0osa0NBQWtDO1lBQzFFLEdBQUdLO1FBQ0osU0FUUUYsMEJBQUFBO0lBVVQ7QUFDRCJ9