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
        optional: false,
        nullable: false,
        ref: 'QueueJob'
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
            return this.queueService.queueGetJob(ps.queue, ps.jobId);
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

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9hZG1pbi9xdWV1ZS9zaG93LWpvYi50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB7IEVuZHBvaW50IH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL2VuZHBvaW50LWJhc2UuanMnO1xuaW1wb3J0IHsgUVVFVUVfVFlQRVMsIFF1ZXVlU2VydmljZSB9IGZyb20gJ0AvY29yZS9RdWV1ZVNlcnZpY2UuanMnO1xuXG5leHBvcnQgY29uc3QgbWV0YSA9IHtcblx0dGFnczogWydhZG1pbiddLFxuXG5cdHJlcXVpcmVDcmVkZW50aWFsOiB0cnVlLFxuXHRyZXF1aXJlTW9kZXJhdG9yOiB0cnVlLFxuXHRraW5kOiAncmVhZDphZG1pbjpxdWV1ZScsXG5cblx0cmVzOiB7XG5cdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0cmVmOiAnUXVldWVKb2InLFxuXHR9LFxufSBhcyBjb25zdDtcblxuZXhwb3J0IGNvbnN0IHBhcmFtRGVmID0ge1xuXHR0eXBlOiAnb2JqZWN0Jyxcblx0cHJvcGVydGllczoge1xuXHRcdHF1ZXVlOiB7IHR5cGU6ICdzdHJpbmcnLCBlbnVtOiBRVUVVRV9UWVBFUyB9LFxuXHRcdGpvYklkOiB7IHR5cGU6ICdzdHJpbmcnIH0sXG5cdH0sXG5cdHJlcXVpcmVkOiBbJ3F1ZXVlJywgJ2pvYklkJ10sXG59IGFzIGNvbnN0O1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgZGVmYXVsdCBjbGFzcyBleHRlbmRzIEVuZHBvaW50PHR5cGVvZiBtZXRhLCB0eXBlb2YgcGFyYW1EZWY+IHsgLy8gZXNsaW50LWRpc2FibGUtbGluZSBpbXBvcnQvbm8tZGVmYXVsdC1leHBvcnRcblx0Y29uc3RydWN0b3IoXG5cdFx0cHJpdmF0ZSBxdWV1ZVNlcnZpY2U6IFF1ZXVlU2VydmljZSxcblx0KSB7XG5cdFx0c3VwZXIobWV0YSwgcGFyYW1EZWYsIGFzeW5jIChwcywgbWUpID0+IHtcblx0XHRcdHJldHVybiB0aGlzLnF1ZXVlU2VydmljZS5xdWV1ZUdldEpvYihwcy5xdWV1ZSwgcHMuam9iSWQpO1xuXHRcdH0pO1xuXHR9XG59XG4iXSwibmFtZXMiOlsiSW5qZWN0YWJsZSIsIkVuZHBvaW50IiwiUVVFVUVfVFlQRVMiLCJRdWV1ZVNlcnZpY2UiLCJtZXRhIiwidGFncyIsInJlcXVpcmVDcmVkZW50aWFsIiwicmVxdWlyZU1vZGVyYXRvciIsImtpbmQiLCJyZXMiLCJvcHRpb25hbCIsIm51bGxhYmxlIiwicmVmIiwicGFyYW1EZWYiLCJ0eXBlIiwicHJvcGVydGllcyIsInF1ZXVlIiwiZW51bSIsImpvYklkIiwicmVxdWlyZWQiLCJxdWV1ZVNlcnZpY2UiLCJwcyIsIm1lIiwicXVldWVHZXRKb2IiXSwibWFwcGluZ3MiOiI7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLFVBQVUsUUFBUSxpQkFBaUI7QUFDNUMsU0FBU0MsUUFBUSxRQUFRLDRCQUFnQztBQUN6RCxTQUFTQyxXQUFXLEVBQUVDLFlBQVksUUFBUSxzQ0FBeUI7QUFFbkUsT0FBTyxNQUFNQyxPQUFPO0lBQ25CQyxNQUFNO1FBQUM7S0FBUTtJQUVmQyxtQkFBbUI7SUFDbkJDLGtCQUFrQjtJQUNsQkMsTUFBTTtJQUVOQyxLQUFLO1FBQ0pDLFVBQVU7UUFBT0MsVUFBVTtRQUMzQkMsS0FBSztJQUNOO0FBQ0QsRUFBVztBQUVYLE9BQU8sTUFBTUMsV0FBVztJQUN2QkMsTUFBTTtJQUNOQyxZQUFZO1FBQ1hDLE9BQU87WUFBRUYsTUFBTTtZQUFVRyxNQUFNZjtRQUFZO1FBQzNDZ0IsT0FBTztZQUFFSixNQUFNO1FBQVM7SUFDekI7SUFDQUssVUFBVTtRQUFDO1FBQVM7S0FBUTtBQUM3QixFQUFXO0FBR1gsZUFBZSxxQkFBY2xCOztJQUM1QixZQUNDLEFBQVFtQixZQUEwQixDQUNqQztRQUNELEtBQUssQ0FBQ2hCLE1BQU1TLFVBQVUsT0FBT1EsSUFBSUM7WUFDaEMsT0FBTyxJQUFJLENBQUNGLFlBQVksQ0FBQ0csV0FBVyxDQUFDRixHQUFHTCxLQUFLLEVBQUVLLEdBQUdILEtBQUs7UUFDeEQsU0FKUUUsZUFBQUE7SUFLVDtBQUNEIn0=