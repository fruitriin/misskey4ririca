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
        },
        jobId: {
            type: 'string'
        }
    },
    required: [
        'queue',
        'jobId'
    ]
};
export default class _class extends Endpoint {
    moderationLogService;
    queueService;
    constructor(moderationLogService, queueService){
        super(meta, paramDef, async (ps, me)=>{
            this.queueService.queueRetryJob(ps.queue, ps.jobId);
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

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9hZG1pbi9xdWV1ZS9yZXRyeS1qb2IudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgeyBFbmRwb2ludCB9IGZyb20gJ0Avc2VydmVyL2FwaS9lbmRwb2ludC1iYXNlLmpzJztcbmltcG9ydCB7IE1vZGVyYXRpb25Mb2dTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL01vZGVyYXRpb25Mb2dTZXJ2aWNlLmpzJztcbmltcG9ydCB7IFFVRVVFX1RZUEVTLCBRdWV1ZVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvUXVldWVTZXJ2aWNlLmpzJztcblxuZXhwb3J0IGNvbnN0IG1ldGEgPSB7XG5cdHRhZ3M6IFsnYWRtaW4nXSxcblxuXHRyZXF1aXJlQ3JlZGVudGlhbDogdHJ1ZSxcblx0cmVxdWlyZU1vZGVyYXRvcjogdHJ1ZSxcblx0a2luZDogJ3dyaXRlOmFkbWluOnF1ZXVlJyxcbn0gYXMgY29uc3Q7XG5cbmV4cG9ydCBjb25zdCBwYXJhbURlZiA9IHtcblx0dHlwZTogJ29iamVjdCcsXG5cdHByb3BlcnRpZXM6IHtcblx0XHRxdWV1ZTogeyB0eXBlOiAnc3RyaW5nJywgZW51bTogUVVFVUVfVFlQRVMgfSxcblx0XHRqb2JJZDogeyB0eXBlOiAnc3RyaW5nJyB9LFxuXHR9LFxuXHRyZXF1aXJlZDogWydxdWV1ZScsICdqb2JJZCddLFxufSBhcyBjb25zdDtcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGRlZmF1bHQgY2xhc3MgZXh0ZW5kcyBFbmRwb2ludDx0eXBlb2YgbWV0YSwgdHlwZW9mIHBhcmFtRGVmPiB7IC8vIGVzbGludC1kaXNhYmxlLWxpbmUgaW1wb3J0L25vLWRlZmF1bHQtZXhwb3J0XG5cdGNvbnN0cnVjdG9yKFxuXHRcdHByaXZhdGUgbW9kZXJhdGlvbkxvZ1NlcnZpY2U6IE1vZGVyYXRpb25Mb2dTZXJ2aWNlLFxuXHRcdHByaXZhdGUgcXVldWVTZXJ2aWNlOiBRdWV1ZVNlcnZpY2UsXG5cdCkge1xuXHRcdHN1cGVyKG1ldGEsIHBhcmFtRGVmLCBhc3luYyAocHMsIG1lKSA9PiB7XG5cdFx0XHR0aGlzLnF1ZXVlU2VydmljZS5xdWV1ZVJldHJ5Sm9iKHBzLnF1ZXVlLCBwcy5qb2JJZCk7XG5cdFx0fSk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJJbmplY3RhYmxlIiwiRW5kcG9pbnQiLCJNb2RlcmF0aW9uTG9nU2VydmljZSIsIlFVRVVFX1RZUEVTIiwiUXVldWVTZXJ2aWNlIiwibWV0YSIsInRhZ3MiLCJyZXF1aXJlQ3JlZGVudGlhbCIsInJlcXVpcmVNb2RlcmF0b3IiLCJraW5kIiwicGFyYW1EZWYiLCJ0eXBlIiwicHJvcGVydGllcyIsInF1ZXVlIiwiZW51bSIsImpvYklkIiwicmVxdWlyZWQiLCJtb2RlcmF0aW9uTG9nU2VydmljZSIsInF1ZXVlU2VydmljZSIsInBzIiwibWUiLCJxdWV1ZVJldHJ5Sm9iIl0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxVQUFVLFFBQVEsaUJBQWlCO0FBQzVDLFNBQVNDLFFBQVEsUUFBUSw0QkFBZ0M7QUFDekQsU0FBU0Msb0JBQW9CLFFBQVEsOENBQWlDO0FBQ3RFLFNBQVNDLFdBQVcsRUFBRUMsWUFBWSxRQUFRLHNDQUF5QjtBQUVuRSxPQUFPLE1BQU1DLE9BQU87SUFDbkJDLE1BQU07UUFBQztLQUFRO0lBRWZDLG1CQUFtQjtJQUNuQkMsa0JBQWtCO0lBQ2xCQyxNQUFNO0FBQ1AsRUFBVztBQUVYLE9BQU8sTUFBTUMsV0FBVztJQUN2QkMsTUFBTTtJQUNOQyxZQUFZO1FBQ1hDLE9BQU87WUFBRUYsTUFBTTtZQUFVRyxNQUFNWDtRQUFZO1FBQzNDWSxPQUFPO1lBQUVKLE1BQU07UUFBUztJQUN6QjtJQUNBSyxVQUFVO1FBQUM7UUFBUztLQUFRO0FBQzdCLEVBQVc7QUFHWCxlQUFlLHFCQUFjZjs7O0lBQzVCLFlBQ0MsQUFBUWdCLG9CQUEwQyxFQUNsRCxBQUFRQyxZQUEwQixDQUNqQztRQUNELEtBQUssQ0FBQ2IsTUFBTUssVUFBVSxPQUFPUyxJQUFJQztZQUNoQyxJQUFJLENBQUNGLFlBQVksQ0FBQ0csYUFBYSxDQUFDRixHQUFHTixLQUFLLEVBQUVNLEdBQUdKLEtBQUs7UUFDbkQsU0FMUUUsdUJBQUFBLDJCQUNBQyxlQUFBQTtJQUtUO0FBQ0QifQ==