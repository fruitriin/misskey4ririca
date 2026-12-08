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
            ref: 'QueueJob'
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
        state: {
            type: 'array',
            items: {
                type: 'string',
                enum: [
                    'active',
                    'wait',
                    'delayed',
                    'completed',
                    'failed',
                    'paused'
                ]
            }
        },
        search: {
            type: 'string'
        }
    },
    required: [
        'queue',
        'state'
    ]
};
export default class _class extends Endpoint {
    queueService;
    constructor(queueService){
        super(meta, paramDef, async (ps, me)=>{
            return this.queueService.queueGetJobs(ps.queue, ps.state, ps.search);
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

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9hZG1pbi9xdWV1ZS9qb2JzLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHsgRW5kcG9pbnQgfSBmcm9tICdAL3NlcnZlci9hcGkvZW5kcG9pbnQtYmFzZS5qcyc7XG5pbXBvcnQgeyBRVUVVRV9UWVBFUywgUXVldWVTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL1F1ZXVlU2VydmljZS5qcyc7XG5cbmV4cG9ydCBjb25zdCBtZXRhID0ge1xuXHR0YWdzOiBbJ2FkbWluJ10sXG5cblx0cmVxdWlyZUNyZWRlbnRpYWw6IHRydWUsXG5cdHJlcXVpcmVNb2RlcmF0b3I6IHRydWUsXG5cdGtpbmQ6ICdyZWFkOmFkbWluOnF1ZXVlJyxcblxuXHRyZXM6IHtcblx0XHR0eXBlOiAnYXJyYXknLFxuXHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdGl0ZW1zOiB7XG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdHJlZjogJ1F1ZXVlSm9iJyxcblx0XHR9LFxuXHR9LFxufSBhcyBjb25zdDtcblxuZXhwb3J0IGNvbnN0IHBhcmFtRGVmID0ge1xuXHR0eXBlOiAnb2JqZWN0Jyxcblx0cHJvcGVydGllczoge1xuXHRcdHF1ZXVlOiB7IHR5cGU6ICdzdHJpbmcnLCBlbnVtOiBRVUVVRV9UWVBFUyB9LFxuXHRcdHN0YXRlOiB7IHR5cGU6ICdhcnJheScsIGl0ZW1zOiB7IHR5cGU6ICdzdHJpbmcnLCBlbnVtOiBbJ2FjdGl2ZScsICd3YWl0JywgJ2RlbGF5ZWQnLCAnY29tcGxldGVkJywgJ2ZhaWxlZCcsICdwYXVzZWQnXSB9IH0sXG5cdFx0c2VhcmNoOiB7IHR5cGU6ICdzdHJpbmcnIH0sXG5cdH0sXG5cdHJlcXVpcmVkOiBbJ3F1ZXVlJywgJ3N0YXRlJ10sXG59IGFzIGNvbnN0O1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgZGVmYXVsdCBjbGFzcyBleHRlbmRzIEVuZHBvaW50PHR5cGVvZiBtZXRhLCB0eXBlb2YgcGFyYW1EZWY+IHsgLy8gZXNsaW50LWRpc2FibGUtbGluZSBpbXBvcnQvbm8tZGVmYXVsdC1leHBvcnRcblx0Y29uc3RydWN0b3IoXG5cdFx0cHJpdmF0ZSBxdWV1ZVNlcnZpY2U6IFF1ZXVlU2VydmljZSxcblx0KSB7XG5cdFx0c3VwZXIobWV0YSwgcGFyYW1EZWYsIGFzeW5jIChwcywgbWUpID0+IHtcblx0XHRcdHJldHVybiB0aGlzLnF1ZXVlU2VydmljZS5xdWV1ZUdldEpvYnMocHMucXVldWUsIHBzLnN0YXRlLCBwcy5zZWFyY2gpO1xuXHRcdH0pO1xuXHR9XG59XG4iXSwibmFtZXMiOlsiSW5qZWN0YWJsZSIsIkVuZHBvaW50IiwiUVVFVUVfVFlQRVMiLCJRdWV1ZVNlcnZpY2UiLCJtZXRhIiwidGFncyIsInJlcXVpcmVDcmVkZW50aWFsIiwicmVxdWlyZU1vZGVyYXRvciIsImtpbmQiLCJyZXMiLCJ0eXBlIiwib3B0aW9uYWwiLCJudWxsYWJsZSIsIml0ZW1zIiwicmVmIiwicGFyYW1EZWYiLCJwcm9wZXJ0aWVzIiwicXVldWUiLCJlbnVtIiwic3RhdGUiLCJzZWFyY2giLCJyZXF1aXJlZCIsInF1ZXVlU2VydmljZSIsInBzIiwibWUiLCJxdWV1ZUdldEpvYnMiXSwibWFwcGluZ3MiOiI7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLFVBQVUsUUFBUSxpQkFBaUI7QUFDNUMsU0FBU0MsUUFBUSxRQUFRLDRCQUFnQztBQUN6RCxTQUFTQyxXQUFXLEVBQUVDLFlBQVksUUFBUSxzQ0FBeUI7QUFFbkUsT0FBTyxNQUFNQyxPQUFPO0lBQ25CQyxNQUFNO1FBQUM7S0FBUTtJQUVmQyxtQkFBbUI7SUFDbkJDLGtCQUFrQjtJQUNsQkMsTUFBTTtJQUVOQyxLQUFLO1FBQ0pDLE1BQU07UUFDTkMsVUFBVTtRQUFPQyxVQUFVO1FBQzNCQyxPQUFPO1lBQ05GLFVBQVU7WUFBT0MsVUFBVTtZQUMzQkUsS0FBSztRQUNOO0lBQ0Q7QUFDRCxFQUFXO0FBRVgsT0FBTyxNQUFNQyxXQUFXO0lBQ3ZCTCxNQUFNO0lBQ05NLFlBQVk7UUFDWEMsT0FBTztZQUFFUCxNQUFNO1lBQVVRLE1BQU1oQjtRQUFZO1FBQzNDaUIsT0FBTztZQUFFVCxNQUFNO1lBQVNHLE9BQU87Z0JBQUVILE1BQU07Z0JBQVVRLE1BQU07b0JBQUM7b0JBQVU7b0JBQVE7b0JBQVc7b0JBQWE7b0JBQVU7aUJBQVM7WUFBQztRQUFFO1FBQ3hIRSxRQUFRO1lBQUVWLE1BQU07UUFBUztJQUMxQjtJQUNBVyxVQUFVO1FBQUM7UUFBUztLQUFRO0FBQzdCLEVBQVc7QUFHWCxlQUFlLHFCQUFjcEI7O0lBQzVCLFlBQ0MsQUFBUXFCLFlBQTBCLENBQ2pDO1FBQ0QsS0FBSyxDQUFDbEIsTUFBTVcsVUFBVSxPQUFPUSxJQUFJQztZQUNoQyxPQUFPLElBQUksQ0FBQ0YsWUFBWSxDQUFDRyxZQUFZLENBQUNGLEdBQUdOLEtBQUssRUFBRU0sR0FBR0osS0FBSyxFQUFFSSxHQUFHSCxNQUFNO1FBQ3BFLFNBSlFFLGVBQUFBO0lBS1Q7QUFDRCJ9