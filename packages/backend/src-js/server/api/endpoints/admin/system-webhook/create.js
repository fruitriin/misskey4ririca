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
            const result = await this.systemWebhookService.createSystemWebhook({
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

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9hZG1pbi9zeXN0ZW0td2ViaG9vay9jcmVhdGUudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgeyBFbmRwb2ludCB9IGZyb20gJ0Avc2VydmVyL2FwaS9lbmRwb2ludC1iYXNlLmpzJztcbmltcG9ydCB7IFN5c3RlbVdlYmhvb2tFbnRpdHlTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL2VudGl0aWVzL1N5c3RlbVdlYmhvb2tFbnRpdHlTZXJ2aWNlLmpzJztcbmltcG9ydCB7IHN5c3RlbVdlYmhvb2tFdmVudFR5cGVzIH0gZnJvbSAnQC9tb2RlbHMvU3lzdGVtV2ViaG9vay5qcyc7XG5pbXBvcnQgeyBTeXN0ZW1XZWJob29rU2VydmljZSB9IGZyb20gJ0AvY29yZS9TeXN0ZW1XZWJob29rU2VydmljZS5qcyc7XG5cbmV4cG9ydCBjb25zdCBtZXRhID0ge1xuXHR0YWdzOiBbJ2FkbWluJywgJ3N5c3RlbS13ZWJob29rJ10sXG5cblx0cmVxdWlyZUNyZWRlbnRpYWw6IHRydWUsXG5cdHJlcXVpcmVNb2RlcmF0b3I6IHRydWUsXG5cdHNlY3VyZTogdHJ1ZSxcblx0a2luZDogJ3dyaXRlOmFkbWluOnN5c3RlbS13ZWJob29rJyxcblxuXHRyZXM6IHtcblx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRyZWY6ICdTeXN0ZW1XZWJob29rJyxcblx0fSxcbn0gYXMgY29uc3Q7XG5cbmV4cG9ydCBjb25zdCBwYXJhbURlZiA9IHtcblx0dHlwZTogJ29iamVjdCcsXG5cdHByb3BlcnRpZXM6IHtcblx0XHRpc0FjdGl2ZToge1xuXHRcdFx0dHlwZTogJ2Jvb2xlYW4nLFxuXHRcdH0sXG5cdFx0bmFtZToge1xuXHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRtaW5MZW5ndGg6IDEsXG5cdFx0XHRtYXhMZW5ndGg6IDI1NSxcblx0XHR9LFxuXHRcdG9uOiB7XG5cdFx0XHR0eXBlOiAnYXJyYXknLFxuXHRcdFx0aXRlbXM6IHtcblx0XHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRcdGVudW06IHN5c3RlbVdlYmhvb2tFdmVudFR5cGVzLFxuXHRcdFx0fSxcblx0XHR9LFxuXHRcdHVybDoge1xuXHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRtaW5MZW5ndGg6IDEsXG5cdFx0XHRtYXhMZW5ndGg6IDEwMjQsXG5cdFx0fSxcblx0XHRzZWNyZXQ6IHtcblx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0bWF4TGVuZ3RoOiAxMDI0LFxuXHRcdFx0ZGVmYXVsdDogJycsXG5cdFx0fSxcblx0fSxcblx0cmVxdWlyZWQ6IFtcblx0XHQnaXNBY3RpdmUnLFxuXHRcdCduYW1lJyxcblx0XHQnb24nLFxuXHRcdCd1cmwnLFxuXHRdLFxufSBhcyBjb25zdDtcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGRlZmF1bHQgY2xhc3MgZXh0ZW5kcyBFbmRwb2ludDx0eXBlb2YgbWV0YSwgdHlwZW9mIHBhcmFtRGVmPiB7IC8vIGVzbGludC1kaXNhYmxlLWxpbmUgaW1wb3J0L25vLWRlZmF1bHQtZXhwb3J0XG5cdGNvbnN0cnVjdG9yKFxuXHRcdHByaXZhdGUgc3lzdGVtV2ViaG9va1NlcnZpY2U6IFN5c3RlbVdlYmhvb2tTZXJ2aWNlLFxuXHRcdHByaXZhdGUgc3lzdGVtV2ViaG9va0VudGl0eVNlcnZpY2U6IFN5c3RlbVdlYmhvb2tFbnRpdHlTZXJ2aWNlLFxuXHQpIHtcblx0XHRzdXBlcihtZXRhLCBwYXJhbURlZiwgYXN5bmMgKHBzLCBtZSkgPT4ge1xuXHRcdFx0Y29uc3QgcmVzdWx0ID0gYXdhaXQgdGhpcy5zeXN0ZW1XZWJob29rU2VydmljZS5jcmVhdGVTeXN0ZW1XZWJob29rKFxuXHRcdFx0XHR7XG5cdFx0XHRcdFx0aXNBY3RpdmU6IHBzLmlzQWN0aXZlLFxuXHRcdFx0XHRcdG5hbWU6IHBzLm5hbWUsXG5cdFx0XHRcdFx0b246IHBzLm9uLFxuXHRcdFx0XHRcdHVybDogcHMudXJsLFxuXHRcdFx0XHRcdHNlY3JldDogcHMuc2VjcmV0LFxuXHRcdFx0XHR9LFxuXHRcdFx0XHRtZSxcblx0XHRcdCk7XG5cblx0XHRcdHJldHVybiB0aGlzLnN5c3RlbVdlYmhvb2tFbnRpdHlTZXJ2aWNlLnBhY2socmVzdWx0KTtcblx0XHR9KTtcblx0fVxufVxuIl0sIm5hbWVzIjpbIkluamVjdGFibGUiLCJFbmRwb2ludCIsIlN5c3RlbVdlYmhvb2tFbnRpdHlTZXJ2aWNlIiwic3lzdGVtV2ViaG9va0V2ZW50VHlwZXMiLCJTeXN0ZW1XZWJob29rU2VydmljZSIsIm1ldGEiLCJ0YWdzIiwicmVxdWlyZUNyZWRlbnRpYWwiLCJyZXF1aXJlTW9kZXJhdG9yIiwic2VjdXJlIiwia2luZCIsInJlcyIsInR5cGUiLCJyZWYiLCJwYXJhbURlZiIsInByb3BlcnRpZXMiLCJpc0FjdGl2ZSIsIm5hbWUiLCJtaW5MZW5ndGgiLCJtYXhMZW5ndGgiLCJvbiIsIml0ZW1zIiwiZW51bSIsInVybCIsInNlY3JldCIsImRlZmF1bHQiLCJyZXF1aXJlZCIsInN5c3RlbVdlYmhvb2tTZXJ2aWNlIiwic3lzdGVtV2ViaG9va0VudGl0eVNlcnZpY2UiLCJwcyIsIm1lIiwicmVzdWx0IiwiY3JlYXRlU3lzdGVtV2ViaG9vayIsInBhY2siXSwibWFwcGluZ3MiOiI7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLFVBQVUsUUFBUSxpQkFBaUI7QUFDNUMsU0FBU0MsUUFBUSxRQUFRLDRCQUFnQztBQUN6RCxTQUFTQywwQkFBMEIsUUFBUSw2REFBZ0Q7QUFDM0YsU0FBU0MsdUJBQXVCLFFBQVEseUNBQTRCO0FBQ3BFLFNBQVNDLG9CQUFvQixRQUFRLDhDQUFpQztBQUV0RSxPQUFPLE1BQU1DLE9BQU87SUFDbkJDLE1BQU07UUFBQztRQUFTO0tBQWlCO0lBRWpDQyxtQkFBbUI7SUFDbkJDLGtCQUFrQjtJQUNsQkMsUUFBUTtJQUNSQyxNQUFNO0lBRU5DLEtBQUs7UUFDSkMsTUFBTTtRQUNOQyxLQUFLO0lBQ047QUFDRCxFQUFXO0FBRVgsT0FBTyxNQUFNQyxXQUFXO0lBQ3ZCRixNQUFNO0lBQ05HLFlBQVk7UUFDWEMsVUFBVTtZQUNUSixNQUFNO1FBQ1A7UUFDQUssTUFBTTtZQUNMTCxNQUFNO1lBQ05NLFdBQVc7WUFDWEMsV0FBVztRQUNaO1FBQ0FDLElBQUk7WUFDSFIsTUFBTTtZQUNOUyxPQUFPO2dCQUNOVCxNQUFNO2dCQUNOVSxNQUFNbkI7WUFDUDtRQUNEO1FBQ0FvQixLQUFLO1lBQ0pYLE1BQU07WUFDTk0sV0FBVztZQUNYQyxXQUFXO1FBQ1o7UUFDQUssUUFBUTtZQUNQWixNQUFNO1lBQ05PLFdBQVc7WUFDWE0sU0FBUztRQUNWO0lBQ0Q7SUFDQUMsVUFBVTtRQUNUO1FBQ0E7UUFDQTtRQUNBO0tBQ0E7QUFDRixFQUFXO0FBR1gsZUFBZSxxQkFBY3pCOzs7SUFDNUIsWUFDQyxBQUFRMEIsb0JBQTBDLEVBQ2xELEFBQVFDLDBCQUFzRCxDQUM3RDtRQUNELEtBQUssQ0FBQ3ZCLE1BQU1TLFVBQVUsT0FBT2UsSUFBSUM7WUFDaEMsTUFBTUMsU0FBUyxNQUFNLElBQUksQ0FBQ0osb0JBQW9CLENBQUNLLG1CQUFtQixDQUNqRTtnQkFDQ2hCLFVBQVVhLEdBQUdiLFFBQVE7Z0JBQ3JCQyxNQUFNWSxHQUFHWixJQUFJO2dCQUNiRyxJQUFJUyxHQUFHVCxFQUFFO2dCQUNURyxLQUFLTSxHQUFHTixHQUFHO2dCQUNYQyxRQUFRSyxHQUFHTCxNQUFNO1lBQ2xCLEdBQ0FNO1lBR0QsT0FBTyxJQUFJLENBQUNGLDBCQUEwQixDQUFDSyxJQUFJLENBQUNGO1FBQzdDLFNBaEJRSix1QkFBQUEsMkJBQ0FDLDZCQUFBQTtJQWdCVDtBQUNEIn0=