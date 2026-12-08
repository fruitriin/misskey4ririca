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
        state: {
            type: 'string',
            enum: [
                '*',
                'completed',
                'wait',
                'active',
                'paused',
                'prioritized',
                'delayed',
                'failed'
            ]
        }
    },
    required: [
        'queue',
        'state'
    ]
};
export default class _class extends Endpoint {
    moderationLogService;
    queueService;
    constructor(moderationLogService, queueService){
        super(meta, paramDef, async (ps, me)=>{
            this.queueService.queueClear(ps.queue, ps.state);
            this.moderationLogService.log(me, 'clearQueue');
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

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9hZG1pbi9xdWV1ZS9jbGVhci50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB7IEVuZHBvaW50IH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL2VuZHBvaW50LWJhc2UuanMnO1xuaW1wb3J0IHsgTW9kZXJhdGlvbkxvZ1NlcnZpY2UgfSBmcm9tICdAL2NvcmUvTW9kZXJhdGlvbkxvZ1NlcnZpY2UuanMnO1xuaW1wb3J0IHsgUVVFVUVfVFlQRVMsIFF1ZXVlU2VydmljZSB9IGZyb20gJ0AvY29yZS9RdWV1ZVNlcnZpY2UuanMnO1xuXG5leHBvcnQgY29uc3QgbWV0YSA9IHtcblx0dGFnczogWydhZG1pbiddLFxuXG5cdHJlcXVpcmVDcmVkZW50aWFsOiB0cnVlLFxuXHRyZXF1aXJlTW9kZXJhdG9yOiB0cnVlLFxuXHRraW5kOiAnd3JpdGU6YWRtaW46cXVldWUnLFxufSBhcyBjb25zdDtcblxuZXhwb3J0IGNvbnN0IHBhcmFtRGVmID0ge1xuXHR0eXBlOiAnb2JqZWN0Jyxcblx0cHJvcGVydGllczoge1xuXHRcdHF1ZXVlOiB7IHR5cGU6ICdzdHJpbmcnLCBlbnVtOiBRVUVVRV9UWVBFUyB9LFxuXHRcdHN0YXRlOiB7IHR5cGU6ICdzdHJpbmcnLCBlbnVtOiBbJyonLCAnY29tcGxldGVkJywgJ3dhaXQnLCAnYWN0aXZlJywgJ3BhdXNlZCcsICdwcmlvcml0aXplZCcsICdkZWxheWVkJywgJ2ZhaWxlZCddIH0sXG5cdH0sXG5cdHJlcXVpcmVkOiBbJ3F1ZXVlJywgJ3N0YXRlJ10sXG59IGFzIGNvbnN0O1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgZGVmYXVsdCBjbGFzcyBleHRlbmRzIEVuZHBvaW50PHR5cGVvZiBtZXRhLCB0eXBlb2YgcGFyYW1EZWY+IHsgLy8gZXNsaW50LWRpc2FibGUtbGluZSBpbXBvcnQvbm8tZGVmYXVsdC1leHBvcnRcblx0Y29uc3RydWN0b3IoXG5cdFx0cHJpdmF0ZSBtb2RlcmF0aW9uTG9nU2VydmljZTogTW9kZXJhdGlvbkxvZ1NlcnZpY2UsXG5cdFx0cHJpdmF0ZSBxdWV1ZVNlcnZpY2U6IFF1ZXVlU2VydmljZSxcblx0KSB7XG5cdFx0c3VwZXIobWV0YSwgcGFyYW1EZWYsIGFzeW5jIChwcywgbWUpID0+IHtcblx0XHRcdHRoaXMucXVldWVTZXJ2aWNlLnF1ZXVlQ2xlYXIocHMucXVldWUsIHBzLnN0YXRlKTtcblxuXHRcdFx0dGhpcy5tb2RlcmF0aW9uTG9nU2VydmljZS5sb2cobWUsICdjbGVhclF1ZXVlJyk7XG5cdFx0fSk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJJbmplY3RhYmxlIiwiRW5kcG9pbnQiLCJNb2RlcmF0aW9uTG9nU2VydmljZSIsIlFVRVVFX1RZUEVTIiwiUXVldWVTZXJ2aWNlIiwibWV0YSIsInRhZ3MiLCJyZXF1aXJlQ3JlZGVudGlhbCIsInJlcXVpcmVNb2RlcmF0b3IiLCJraW5kIiwicGFyYW1EZWYiLCJ0eXBlIiwicHJvcGVydGllcyIsInF1ZXVlIiwiZW51bSIsInN0YXRlIiwicmVxdWlyZWQiLCJtb2RlcmF0aW9uTG9nU2VydmljZSIsInF1ZXVlU2VydmljZSIsInBzIiwibWUiLCJxdWV1ZUNsZWFyIiwibG9nIl0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxVQUFVLFFBQVEsaUJBQWlCO0FBQzVDLFNBQVNDLFFBQVEsUUFBUSw0QkFBZ0M7QUFDekQsU0FBU0Msb0JBQW9CLFFBQVEsOENBQWlDO0FBQ3RFLFNBQVNDLFdBQVcsRUFBRUMsWUFBWSxRQUFRLHNDQUF5QjtBQUVuRSxPQUFPLE1BQU1DLE9BQU87SUFDbkJDLE1BQU07UUFBQztLQUFRO0lBRWZDLG1CQUFtQjtJQUNuQkMsa0JBQWtCO0lBQ2xCQyxNQUFNO0FBQ1AsRUFBVztBQUVYLE9BQU8sTUFBTUMsV0FBVztJQUN2QkMsTUFBTTtJQUNOQyxZQUFZO1FBQ1hDLE9BQU87WUFBRUYsTUFBTTtZQUFVRyxNQUFNWDtRQUFZO1FBQzNDWSxPQUFPO1lBQUVKLE1BQU07WUFBVUcsTUFBTTtnQkFBQztnQkFBSztnQkFBYTtnQkFBUTtnQkFBVTtnQkFBVTtnQkFBZTtnQkFBVzthQUFTO1FBQUM7SUFDbkg7SUFDQUUsVUFBVTtRQUFDO1FBQVM7S0FBUTtBQUM3QixFQUFXO0FBR1gsZUFBZSxxQkFBY2Y7OztJQUM1QixZQUNDLEFBQVFnQixvQkFBMEMsRUFDbEQsQUFBUUMsWUFBMEIsQ0FDakM7UUFDRCxLQUFLLENBQUNiLE1BQU1LLFVBQVUsT0FBT1MsSUFBSUM7WUFDaEMsSUFBSSxDQUFDRixZQUFZLENBQUNHLFVBQVUsQ0FBQ0YsR0FBR04sS0FBSyxFQUFFTSxHQUFHSixLQUFLO1lBRS9DLElBQUksQ0FBQ0Usb0JBQW9CLENBQUNLLEdBQUcsQ0FBQ0YsSUFBSTtRQUNuQyxTQVBRSCx1QkFBQUEsMkJBQ0FDLGVBQUFBO0lBT1Q7QUFDRCJ9