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
import { ModerationLogService } from "../../../../../core/ModerationLogService.js";
import { QUEUE_TYPES, QueueService } from "../../../../../core/QueueService.js";
export const meta = {
    tags: [
        'admin'
    ],
    requireCredential: true,
    requireModerator: true,
    kind: 'write:admin:queue'
};
export const paramDef = {
    type: 'object',
    properties: {
        queue: {
            type: 'string',
            enum: QUEUE_TYPES
        }
    },
    required: [
        'queue'
    ]
};
export default class _class extends Endpoint {
    moderationLogService;
    queueService;
    constructor(moderationLogService, queueService){
        super(meta, paramDef, async (ps, me)=>{
            this.queueService.queuePromoteJobs(ps.queue);
            this.moderationLogService.log(me, 'promoteQueue');
        }), this.moderationLogService = moderationLogService, this.queueService = queueService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof ModerationLogService === "undefined" ? Object : ModerationLogService,
        typeof QueueService === "undefined" ? Object : QueueService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9hZG1pbi9xdWV1ZS9wcm9tb3RlLWpvYnMudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgeyBFbmRwb2ludCB9IGZyb20gJ0Avc2VydmVyL2FwaS9lbmRwb2ludC1iYXNlLmpzJztcbmltcG9ydCB7IE1vZGVyYXRpb25Mb2dTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL01vZGVyYXRpb25Mb2dTZXJ2aWNlLmpzJztcbmltcG9ydCB7IFFVRVVFX1RZUEVTLCBRdWV1ZVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvUXVldWVTZXJ2aWNlLmpzJztcblxuZXhwb3J0IGNvbnN0IG1ldGEgPSB7XG5cdHRhZ3M6IFsnYWRtaW4nXSxcblxuXHRyZXF1aXJlQ3JlZGVudGlhbDogdHJ1ZSxcblx0cmVxdWlyZU1vZGVyYXRvcjogdHJ1ZSxcblx0a2luZDogJ3dyaXRlOmFkbWluOnF1ZXVlJyxcbn0gYXMgY29uc3Q7XG5cbmV4cG9ydCBjb25zdCBwYXJhbURlZiA9IHtcblx0dHlwZTogJ29iamVjdCcsXG5cdHByb3BlcnRpZXM6IHtcblx0XHRxdWV1ZTogeyB0eXBlOiAnc3RyaW5nJywgZW51bTogUVVFVUVfVFlQRVMgfSxcblx0fSxcblx0cmVxdWlyZWQ6IFsncXVldWUnXSxcbn0gYXMgY29uc3Q7XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBkZWZhdWx0IGNsYXNzIGV4dGVuZHMgRW5kcG9pbnQ8dHlwZW9mIG1ldGEsIHR5cGVvZiBwYXJhbURlZj4geyAvLyBlc2xpbnQtZGlzYWJsZS1saW5lIGltcG9ydC9uby1kZWZhdWx0LWV4cG9ydFxuXHRjb25zdHJ1Y3Rvcihcblx0XHRwcml2YXRlIG1vZGVyYXRpb25Mb2dTZXJ2aWNlOiBNb2RlcmF0aW9uTG9nU2VydmljZSxcblx0XHRwcml2YXRlIHF1ZXVlU2VydmljZTogUXVldWVTZXJ2aWNlLFxuXHQpIHtcblx0XHRzdXBlcihtZXRhLCBwYXJhbURlZiwgYXN5bmMgKHBzLCBtZSkgPT4ge1xuXHRcdFx0dGhpcy5xdWV1ZVNlcnZpY2UucXVldWVQcm9tb3RlSm9icyhwcy5xdWV1ZSk7XG5cblx0XHRcdHRoaXMubW9kZXJhdGlvbkxvZ1NlcnZpY2UubG9nKG1lLCAncHJvbW90ZVF1ZXVlJyk7XG5cdFx0fSk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJJbmplY3RhYmxlIiwiRW5kcG9pbnQiLCJNb2RlcmF0aW9uTG9nU2VydmljZSIsIlFVRVVFX1RZUEVTIiwiUXVldWVTZXJ2aWNlIiwibWV0YSIsInRhZ3MiLCJyZXF1aXJlQ3JlZGVudGlhbCIsInJlcXVpcmVNb2RlcmF0b3IiLCJraW5kIiwicGFyYW1EZWYiLCJ0eXBlIiwicHJvcGVydGllcyIsInF1ZXVlIiwiZW51bSIsInJlcXVpcmVkIiwibW9kZXJhdGlvbkxvZ1NlcnZpY2UiLCJxdWV1ZVNlcnZpY2UiLCJwcyIsIm1lIiwicXVldWVQcm9tb3RlSm9icyIsImxvZyJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBU0EsVUFBVSxRQUFRLGlCQUFpQjtBQUM1QyxTQUFTQyxRQUFRLFFBQVEsNEJBQWdDO0FBQ3pELFNBQVNDLG9CQUFvQixRQUFRLDhDQUFpQztBQUN0RSxTQUFTQyxXQUFXLEVBQUVDLFlBQVksUUFBUSxzQ0FBeUI7QUFFbkUsT0FBTyxNQUFNQyxPQUFPO0lBQ25CQyxNQUFNO1FBQUM7S0FBUTtJQUVmQyxtQkFBbUI7SUFDbkJDLGtCQUFrQjtJQUNsQkMsTUFBTTtBQUNQLEVBQVc7QUFFWCxPQUFPLE1BQU1DLFdBQVc7SUFDdkJDLE1BQU07SUFDTkMsWUFBWTtRQUNYQyxPQUFPO1lBQUVGLE1BQU07WUFBVUcsTUFBTVg7UUFBWTtJQUM1QztJQUNBWSxVQUFVO1FBQUM7S0FBUTtBQUNwQixFQUFXO0FBR1gsZUFBZSxxQkFBY2Q7OztJQUM1QixZQUNDLEFBQVFlLG9CQUEwQyxFQUNsRCxBQUFRQyxZQUEwQixDQUNqQztRQUNELEtBQUssQ0FBQ1osTUFBTUssVUFBVSxPQUFPUSxJQUFJQztZQUNoQyxJQUFJLENBQUNGLFlBQVksQ0FBQ0csZ0JBQWdCLENBQUNGLEdBQUdMLEtBQUs7WUFFM0MsSUFBSSxDQUFDRyxvQkFBb0IsQ0FBQ0ssR0FBRyxDQUFDRixJQUFJO1FBQ25DLFNBUFFILHVCQUFBQSwyQkFDQUMsZUFBQUE7SUFPVDtBQUNEIn0=