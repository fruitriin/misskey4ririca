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
import ms from "ms";
import { Endpoint } from "../../endpoint-base.js";
import { QueueService } from "../../../../core/QueueService.js";
export const meta = {
    secure: true,
    requireCredential: true,
    limit: {
        duration: ms('1hour'),
        max: 1
    }
};
export const paramDef = {
    type: 'object',
    properties: {
        excludeMuting: {
            type: 'boolean',
            default: false
        },
        excludeInactive: {
            type: 'boolean',
            default: false
        }
    },
    required: []
};
export default class _class extends Endpoint {
    queueService;
    constructor(queueService){
        super(meta, paramDef, async (ps, me)=>{
            this.queueService.createExportFollowingJob(me, ps.excludeMuting, ps.excludeInactive);
        }), this.queueService = queueService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof QueueService === "undefined" ? Object : QueueService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9pL2V4cG9ydC1mb2xsb3dpbmcudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgbXMgZnJvbSAnbXMnO1xuaW1wb3J0IHsgRW5kcG9pbnQgfSBmcm9tICdAL3NlcnZlci9hcGkvZW5kcG9pbnQtYmFzZS5qcyc7XG5pbXBvcnQgeyBRdWV1ZVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvUXVldWVTZXJ2aWNlLmpzJztcblxuZXhwb3J0IGNvbnN0IG1ldGEgPSB7XG5cdHNlY3VyZTogdHJ1ZSxcblx0cmVxdWlyZUNyZWRlbnRpYWw6IHRydWUsXG5cdGxpbWl0OiB7XG5cdFx0ZHVyYXRpb246IG1zKCcxaG91cicpLFxuXHRcdG1heDogMSxcblx0fSxcbn0gYXMgY29uc3Q7XG5cbmV4cG9ydCBjb25zdCBwYXJhbURlZiA9IHtcblx0dHlwZTogJ29iamVjdCcsXG5cdHByb3BlcnRpZXM6IHtcblx0XHRleGNsdWRlTXV0aW5nOiB7IHR5cGU6ICdib29sZWFuJywgZGVmYXVsdDogZmFsc2UgfSxcblx0XHRleGNsdWRlSW5hY3RpdmU6IHsgdHlwZTogJ2Jvb2xlYW4nLCBkZWZhdWx0OiBmYWxzZSB9LFxuXHR9LFxuXHRyZXF1aXJlZDogW10sXG59IGFzIGNvbnN0O1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgZGVmYXVsdCBjbGFzcyBleHRlbmRzIEVuZHBvaW50PHR5cGVvZiBtZXRhLCB0eXBlb2YgcGFyYW1EZWY+IHsgLy8gZXNsaW50LWRpc2FibGUtbGluZSBpbXBvcnQvbm8tZGVmYXVsdC1leHBvcnRcblx0Y29uc3RydWN0b3IoXG5cdFx0cHJpdmF0ZSBxdWV1ZVNlcnZpY2U6IFF1ZXVlU2VydmljZSxcblx0KSB7XG5cdFx0c3VwZXIobWV0YSwgcGFyYW1EZWYsIGFzeW5jIChwcywgbWUpID0+IHtcblx0XHRcdHRoaXMucXVldWVTZXJ2aWNlLmNyZWF0ZUV4cG9ydEZvbGxvd2luZ0pvYihtZSwgcHMuZXhjbHVkZU11dGluZywgcHMuZXhjbHVkZUluYWN0aXZlKTtcblx0XHR9KTtcblx0fVxufVxuIl0sIm5hbWVzIjpbIkluamVjdGFibGUiLCJtcyIsIkVuZHBvaW50IiwiUXVldWVTZXJ2aWNlIiwibWV0YSIsInNlY3VyZSIsInJlcXVpcmVDcmVkZW50aWFsIiwibGltaXQiLCJkdXJhdGlvbiIsIm1heCIsInBhcmFtRGVmIiwidHlwZSIsInByb3BlcnRpZXMiLCJleGNsdWRlTXV0aW5nIiwiZGVmYXVsdCIsImV4Y2x1ZGVJbmFjdGl2ZSIsInJlcXVpcmVkIiwicXVldWVTZXJ2aWNlIiwicHMiLCJtZSIsImNyZWF0ZUV4cG9ydEZvbGxvd2luZ0pvYiJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBU0EsVUFBVSxRQUFRLGlCQUFpQjtBQUM1QyxPQUFPQyxRQUFRLEtBQUs7QUFDcEIsU0FBU0MsUUFBUSxRQUFRLHlCQUFnQztBQUN6RCxTQUFTQyxZQUFZLFFBQVEsbUNBQXlCO0FBRXRELE9BQU8sTUFBTUMsT0FBTztJQUNuQkMsUUFBUTtJQUNSQyxtQkFBbUI7SUFDbkJDLE9BQU87UUFDTkMsVUFBVVAsR0FBRztRQUNiUSxLQUFLO0lBQ047QUFDRCxFQUFXO0FBRVgsT0FBTyxNQUFNQyxXQUFXO0lBQ3ZCQyxNQUFNO0lBQ05DLFlBQVk7UUFDWEMsZUFBZTtZQUFFRixNQUFNO1lBQVdHLFNBQVM7UUFBTTtRQUNqREMsaUJBQWlCO1lBQUVKLE1BQU07WUFBV0csU0FBUztRQUFNO0lBQ3BEO0lBQ0FFLFVBQVUsRUFBRTtBQUNiLEVBQVc7QUFHWCxlQUFlLHFCQUFjZDs7SUFDNUIsWUFDQyxBQUFRZSxZQUEwQixDQUNqQztRQUNELEtBQUssQ0FBQ2IsTUFBTU0sVUFBVSxPQUFPUSxJQUFJQztZQUNoQyxJQUFJLENBQUNGLFlBQVksQ0FBQ0csd0JBQXdCLENBQUNELElBQUlELEdBQUdMLGFBQWEsRUFBRUssR0FBR0gsZUFBZTtRQUNwRixTQUpRRSxlQUFBQTtJQUtUO0FBQ0QifQ==