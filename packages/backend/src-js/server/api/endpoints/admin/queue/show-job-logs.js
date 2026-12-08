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
import { QUEUE_TYPES, QueueService } from "../../../../../core/QueueService.js";
export const meta = {
    tags: [
        'admin'
    ],
    requireCredential: true,
    requireModerator: true,
    kind: 'read:admin:queue',
    res: {
        type: 'array',
        optional: false,
        nullable: false,
        items: {
            optional: false,
            nullable: false,
            type: 'string'
        }
    }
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
    queueService;
    constructor(queueService){
        super(meta, paramDef, async (ps, me)=>{
            return this.queueService.queueGetJobLogs(ps.queue, ps.jobId);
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

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9hZG1pbi9xdWV1ZS9zaG93LWpvYi1sb2dzLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHsgRW5kcG9pbnQgfSBmcm9tICdAL3NlcnZlci9hcGkvZW5kcG9pbnQtYmFzZS5qcyc7XG5pbXBvcnQgeyBRVUVVRV9UWVBFUywgUXVldWVTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL1F1ZXVlU2VydmljZS5qcyc7XG5cbmV4cG9ydCBjb25zdCBtZXRhID0ge1xuXHR0YWdzOiBbJ2FkbWluJ10sXG5cblx0cmVxdWlyZUNyZWRlbnRpYWw6IHRydWUsXG5cdHJlcXVpcmVNb2RlcmF0b3I6IHRydWUsXG5cdGtpbmQ6ICdyZWFkOmFkbWluOnF1ZXVlJyxcblxuXHRyZXM6IHtcblx0XHR0eXBlOiAnYXJyYXknLFxuXHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdGl0ZW1zOiB7XG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdH0sXG5cdH0sXG59IGFzIGNvbnN0O1xuXG5leHBvcnQgY29uc3QgcGFyYW1EZWYgPSB7XG5cdHR5cGU6ICdvYmplY3QnLFxuXHRwcm9wZXJ0aWVzOiB7XG5cdFx0cXVldWU6IHsgdHlwZTogJ3N0cmluZycsIGVudW06IFFVRVVFX1RZUEVTIH0sXG5cdFx0am9iSWQ6IHsgdHlwZTogJ3N0cmluZycgfSxcblx0fSxcblx0cmVxdWlyZWQ6IFsncXVldWUnLCAnam9iSWQnXSxcbn0gYXMgY29uc3Q7XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBkZWZhdWx0IGNsYXNzIGV4dGVuZHMgRW5kcG9pbnQ8dHlwZW9mIG1ldGEsIHR5cGVvZiBwYXJhbURlZj4geyAvLyBlc2xpbnQtZGlzYWJsZS1saW5lIGltcG9ydC9uby1kZWZhdWx0LWV4cG9ydFxuXHRjb25zdHJ1Y3Rvcihcblx0XHRwcml2YXRlIHF1ZXVlU2VydmljZTogUXVldWVTZXJ2aWNlLFxuXHQpIHtcblx0XHRzdXBlcihtZXRhLCBwYXJhbURlZiwgYXN5bmMgKHBzLCBtZSkgPT4ge1xuXHRcdFx0cmV0dXJuIHRoaXMucXVldWVTZXJ2aWNlLnF1ZXVlR2V0Sm9iTG9ncyhwcy5xdWV1ZSwgcHMuam9iSWQpO1xuXHRcdH0pO1xuXHR9XG59XG4iXSwibmFtZXMiOlsiSW5qZWN0YWJsZSIsIkVuZHBvaW50IiwiUVVFVUVfVFlQRVMiLCJRdWV1ZVNlcnZpY2UiLCJtZXRhIiwidGFncyIsInJlcXVpcmVDcmVkZW50aWFsIiwicmVxdWlyZU1vZGVyYXRvciIsImtpbmQiLCJyZXMiLCJ0eXBlIiwib3B0aW9uYWwiLCJudWxsYWJsZSIsIml0ZW1zIiwicGFyYW1EZWYiLCJwcm9wZXJ0aWVzIiwicXVldWUiLCJlbnVtIiwiam9iSWQiLCJyZXF1aXJlZCIsInF1ZXVlU2VydmljZSIsInBzIiwibWUiLCJxdWV1ZUdldEpvYkxvZ3MiXSwibWFwcGluZ3MiOiI7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLFVBQVUsUUFBUSxpQkFBaUI7QUFDNUMsU0FBU0MsUUFBUSxRQUFRLDRCQUFnQztBQUN6RCxTQUFTQyxXQUFXLEVBQUVDLFlBQVksUUFBUSxzQ0FBeUI7QUFFbkUsT0FBTyxNQUFNQyxPQUFPO0lBQ25CQyxNQUFNO1FBQUM7S0FBUTtJQUVmQyxtQkFBbUI7SUFDbkJDLGtCQUFrQjtJQUNsQkMsTUFBTTtJQUVOQyxLQUFLO1FBQ0pDLE1BQU07UUFDTkMsVUFBVTtRQUFPQyxVQUFVO1FBQzNCQyxPQUFPO1lBQ05GLFVBQVU7WUFBT0MsVUFBVTtZQUMzQkYsTUFBTTtRQUNQO0lBQ0Q7QUFDRCxFQUFXO0FBRVgsT0FBTyxNQUFNSSxXQUFXO0lBQ3ZCSixNQUFNO0lBQ05LLFlBQVk7UUFDWEMsT0FBTztZQUFFTixNQUFNO1lBQVVPLE1BQU1mO1FBQVk7UUFDM0NnQixPQUFPO1lBQUVSLE1BQU07UUFBUztJQUN6QjtJQUNBUyxVQUFVO1FBQUM7UUFBUztLQUFRO0FBQzdCLEVBQVc7QUFHWCxlQUFlLHFCQUFjbEI7O0lBQzVCLFlBQ0MsQUFBUW1CLFlBQTBCLENBQ2pDO1FBQ0QsS0FBSyxDQUFDaEIsTUFBTVUsVUFBVSxPQUFPTyxJQUFJQztZQUNoQyxPQUFPLElBQUksQ0FBQ0YsWUFBWSxDQUFDRyxlQUFlLENBQUNGLEdBQUdMLEtBQUssRUFBRUssR0FBR0gsS0FBSztRQUM1RCxTQUpRRSxlQUFBQTtJQUtUO0FBQ0QifQ==