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
import { SystemWebhookEntityService } from "../../../../../core/entities/SystemWebhookEntityService.js";
import { systemWebhookEventTypes } from "../../../../../models/SystemWebhook.js";
import { SystemWebhookService } from "../../../../../core/SystemWebhookService.js";
export const meta = {
    tags: [
        'admin',
        'system-webhook'
    ],
    requireCredential: true,
    requireModerator: true,
    secure: true,
    kind: 'write:admin:system-webhook',
    res: {
        type: 'object',
        ref: 'SystemWebhook'
    }
};
export const paramDef = {
    type: 'object',
    properties: {
        id: {
            type: 'string',
            format: 'misskey:id'
        },
        isActive: {
            type: 'boolean'
        },
        name: {
            type: 'string',
            minLength: 1,
            maxLength: 255
        },
        on: {
            type: 'array',
            items: {
                type: 'string',
                enum: systemWebhookEventTypes
            }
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
        }
    },
    required: [
        'id',
        'isActive',
        'name',
        'on',
        'url'
    ]
};
export default class _class extends Endpoint {
    systemWebhookService;
    systemWebhookEntityService;
    constructor(systemWebhookService, systemWebhookEntityService){
        super(meta, paramDef, async (ps, me)=>{
            const result = await this.systemWebhookService.updateSystemWebhook({
                id: ps.id,
                isActive: ps.isActive,
                name: ps.name,
                on: ps.on,
                url: ps.url,
                secret: ps.secret
            }, me);
            return this.systemWebhookEntityService.pack(result);
        }), this.systemWebhookService = systemWebhookService, this.systemWebhookEntityService = systemWebhookEntityService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof SystemWebhookService === "undefined" ? Object : SystemWebhookService,
        typeof SystemWebhookEntityService === "undefined" ? Object : SystemWebhookEntityService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9hZG1pbi9zeXN0ZW0td2ViaG9vay91cGRhdGUudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgeyBFbmRwb2ludCB9IGZyb20gJ0Avc2VydmVyL2FwaS9lbmRwb2ludC1iYXNlLmpzJztcbmltcG9ydCB7IFN5c3RlbVdlYmhvb2tFbnRpdHlTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL2VudGl0aWVzL1N5c3RlbVdlYmhvb2tFbnRpdHlTZXJ2aWNlLmpzJztcbmltcG9ydCB7IHN5c3RlbVdlYmhvb2tFdmVudFR5cGVzIH0gZnJvbSAnQC9tb2RlbHMvU3lzdGVtV2ViaG9vay5qcyc7XG5pbXBvcnQgeyBTeXN0ZW1XZWJob29rU2VydmljZSB9IGZyb20gJ0AvY29yZS9TeXN0ZW1XZWJob29rU2VydmljZS5qcyc7XG5cbmV4cG9ydCBjb25zdCBtZXRhID0ge1xuXHR0YWdzOiBbJ2FkbWluJywgJ3N5c3RlbS13ZWJob29rJ10sXG5cblx0cmVxdWlyZUNyZWRlbnRpYWw6IHRydWUsXG5cdHJlcXVpcmVNb2RlcmF0b3I6IHRydWUsXG5cdHNlY3VyZTogdHJ1ZSxcblx0a2luZDogJ3dyaXRlOmFkbWluOnN5c3RlbS13ZWJob29rJyxcblxuXHRyZXM6IHtcblx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRyZWY6ICdTeXN0ZW1XZWJob29rJyxcblx0fSxcbn0gYXMgY29uc3Q7XG5cbmV4cG9ydCBjb25zdCBwYXJhbURlZiA9IHtcblx0dHlwZTogJ29iamVjdCcsXG5cdHByb3BlcnRpZXM6IHtcblx0XHRpZDoge1xuXHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRmb3JtYXQ6ICdtaXNza2V5OmlkJyxcblx0XHR9LFxuXHRcdGlzQWN0aXZlOiB7XG5cdFx0XHR0eXBlOiAnYm9vbGVhbicsXG5cdFx0fSxcblx0XHRuYW1lOiB7XG5cdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdG1pbkxlbmd0aDogMSxcblx0XHRcdG1heExlbmd0aDogMjU1LFxuXHRcdH0sXG5cdFx0b246IHtcblx0XHRcdHR5cGU6ICdhcnJheScsXG5cdFx0XHRpdGVtczoge1xuXHRcdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdFx0ZW51bTogc3lzdGVtV2ViaG9va0V2ZW50VHlwZXMsXG5cdFx0XHR9LFxuXHRcdH0sXG5cdFx0dXJsOiB7XG5cdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdG1pbkxlbmd0aDogMSxcblx0XHRcdG1heExlbmd0aDogMTAyNCxcblx0XHR9LFxuXHRcdHNlY3JldDoge1xuXHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRtYXhMZW5ndGg6IDEwMjQsXG5cdFx0XHRkZWZhdWx0OiAnJyxcblx0XHR9LFxuXHR9LFxuXHRyZXF1aXJlZDogW1xuXHRcdCdpZCcsXG5cdFx0J2lzQWN0aXZlJyxcblx0XHQnbmFtZScsXG5cdFx0J29uJyxcblx0XHQndXJsJyxcblx0XSxcbn0gYXMgY29uc3Q7XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBkZWZhdWx0IGNsYXNzIGV4dGVuZHMgRW5kcG9pbnQ8dHlwZW9mIG1ldGEsIHR5cGVvZiBwYXJhbURlZj4geyAvLyBlc2xpbnQtZGlzYWJsZS1saW5lIGltcG9ydC9uby1kZWZhdWx0LWV4cG9ydFxuXHRjb25zdHJ1Y3Rvcihcblx0XHRwcml2YXRlIHN5c3RlbVdlYmhvb2tTZXJ2aWNlOiBTeXN0ZW1XZWJob29rU2VydmljZSxcblx0XHRwcml2YXRlIHN5c3RlbVdlYmhvb2tFbnRpdHlTZXJ2aWNlOiBTeXN0ZW1XZWJob29rRW50aXR5U2VydmljZSxcblx0KSB7XG5cdFx0c3VwZXIobWV0YSwgcGFyYW1EZWYsIGFzeW5jIChwcywgbWUpID0+IHtcblx0XHRcdGNvbnN0IHJlc3VsdCA9IGF3YWl0IHRoaXMuc3lzdGVtV2ViaG9va1NlcnZpY2UudXBkYXRlU3lzdGVtV2ViaG9vayhcblx0XHRcdFx0e1xuXHRcdFx0XHRcdGlkOiBwcy5pZCxcblx0XHRcdFx0XHRpc0FjdGl2ZTogcHMuaXNBY3RpdmUsXG5cdFx0XHRcdFx0bmFtZTogcHMubmFtZSxcblx0XHRcdFx0XHRvbjogcHMub24sXG5cdFx0XHRcdFx0dXJsOiBwcy51cmwsXG5cdFx0XHRcdFx0c2VjcmV0OiBwcy5zZWNyZXQsXG5cdFx0XHRcdH0sXG5cdFx0XHRcdG1lLFxuXHRcdFx0KTtcblxuXHRcdFx0cmV0dXJuIHRoaXMuc3lzdGVtV2ViaG9va0VudGl0eVNlcnZpY2UucGFjayhyZXN1bHQpO1xuXHRcdH0pO1xuXHR9XG59XG4iXSwibmFtZXMiOlsiSW5qZWN0YWJsZSIsIkVuZHBvaW50IiwiU3lzdGVtV2ViaG9va0VudGl0eVNlcnZpY2UiLCJzeXN0ZW1XZWJob29rRXZlbnRUeXBlcyIsIlN5c3RlbVdlYmhvb2tTZXJ2aWNlIiwibWV0YSIsInRhZ3MiLCJyZXF1aXJlQ3JlZGVudGlhbCIsInJlcXVpcmVNb2RlcmF0b3IiLCJzZWN1cmUiLCJraW5kIiwicmVzIiwidHlwZSIsInJlZiIsInBhcmFtRGVmIiwicHJvcGVydGllcyIsImlkIiwiZm9ybWF0IiwiaXNBY3RpdmUiLCJuYW1lIiwibWluTGVuZ3RoIiwibWF4TGVuZ3RoIiwib24iLCJpdGVtcyIsImVudW0iLCJ1cmwiLCJzZWNyZXQiLCJkZWZhdWx0IiwicmVxdWlyZWQiLCJzeXN0ZW1XZWJob29rU2VydmljZSIsInN5c3RlbVdlYmhvb2tFbnRpdHlTZXJ2aWNlIiwicHMiLCJtZSIsInJlc3VsdCIsInVwZGF0ZVN5c3RlbVdlYmhvb2siLCJwYWNrIl0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxVQUFVLFFBQVEsaUJBQWlCO0FBQzVDLFNBQVNDLFFBQVEsUUFBUSw0QkFBZ0M7QUFDekQsU0FBU0MsMEJBQTBCLFFBQVEsNkRBQWdEO0FBQzNGLFNBQVNDLHVCQUF1QixRQUFRLHlDQUE0QjtBQUNwRSxTQUFTQyxvQkFBb0IsUUFBUSw4Q0FBaUM7QUFFdEUsT0FBTyxNQUFNQyxPQUFPO0lBQ25CQyxNQUFNO1FBQUM7UUFBUztLQUFpQjtJQUVqQ0MsbUJBQW1CO0lBQ25CQyxrQkFBa0I7SUFDbEJDLFFBQVE7SUFDUkMsTUFBTTtJQUVOQyxLQUFLO1FBQ0pDLE1BQU07UUFDTkMsS0FBSztJQUNOO0FBQ0QsRUFBVztBQUVYLE9BQU8sTUFBTUMsV0FBVztJQUN2QkYsTUFBTTtJQUNORyxZQUFZO1FBQ1hDLElBQUk7WUFDSEosTUFBTTtZQUNOSyxRQUFRO1FBQ1Q7UUFDQUMsVUFBVTtZQUNUTixNQUFNO1FBQ1A7UUFDQU8sTUFBTTtZQUNMUCxNQUFNO1lBQ05RLFdBQVc7WUFDWEMsV0FBVztRQUNaO1FBQ0FDLElBQUk7WUFDSFYsTUFBTTtZQUNOVyxPQUFPO2dCQUNOWCxNQUFNO2dCQUNOWSxNQUFNckI7WUFDUDtRQUNEO1FBQ0FzQixLQUFLO1lBQ0piLE1BQU07WUFDTlEsV0FBVztZQUNYQyxXQUFXO1FBQ1o7UUFDQUssUUFBUTtZQUNQZCxNQUFNO1lBQ05TLFdBQVc7WUFDWE0sU0FBUztRQUNWO0lBQ0Q7SUFDQUMsVUFBVTtRQUNUO1FBQ0E7UUFDQTtRQUNBO1FBQ0E7S0FDQTtBQUNGLEVBQVc7QUFHWCxlQUFlLHFCQUFjM0I7OztJQUM1QixZQUNDLEFBQVE0QixvQkFBMEMsRUFDbEQsQUFBUUMsMEJBQXNELENBQzdEO1FBQ0QsS0FBSyxDQUFDekIsTUFBTVMsVUFBVSxPQUFPaUIsSUFBSUM7WUFDaEMsTUFBTUMsU0FBUyxNQUFNLElBQUksQ0FBQ0osb0JBQW9CLENBQUNLLG1CQUFtQixDQUNqRTtnQkFDQ2xCLElBQUllLEdBQUdmLEVBQUU7Z0JBQ1RFLFVBQVVhLEdBQUdiLFFBQVE7Z0JBQ3JCQyxNQUFNWSxHQUFHWixJQUFJO2dCQUNiRyxJQUFJUyxHQUFHVCxFQUFFO2dCQUNURyxLQUFLTSxHQUFHTixHQUFHO2dCQUNYQyxRQUFRSyxHQUFHTCxNQUFNO1lBQ2xCLEdBQ0FNO1lBR0QsT0FBTyxJQUFJLENBQUNGLDBCQUEwQixDQUFDSyxJQUFJLENBQUNGO1FBQzdDLFNBakJRSix1QkFBQUEsMkJBQ0FDLDZCQUFBQTtJQWlCVDtBQUNEIn0=