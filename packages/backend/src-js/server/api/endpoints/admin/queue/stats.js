function _ts_decorate(decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for(var i = decorators.length - 1; i >= 0; i--)if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
}
function _ts_metadata(k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
}
function _ts_param(paramIndex, decorator) {
    return function(target, key) {
        decorator(target, key, paramIndex);
    };
}
/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */ import { Inject, Injectable } from "@nestjs/common";
import { Endpoint } from "../../../endpoint-base.js";
export const meta = {
    tags: [
        'admin'
    ],
    requireCredential: true,
    requireModerator: true,
    kind: 'read:admin:emoji',
    res: {
        type: 'object',
        optional: false,
        nullable: false,
        properties: {
            deliver: {
                optional: false,
                nullable: false,
                ref: 'QueueCount'
            },
            inbox: {
                optional: false,
                nullable: false,
                ref: 'QueueCount'
            },
            db: {
                optional: false,
                nullable: false,
                ref: 'QueueCount'
            },
            objectStorage: {
                optional: false,
                nullable: false,
                ref: 'QueueCount'
            }
        }
    }
};
export const paramDef = {
    type: 'object',
    properties: {},
    required: []
};
export default class _class extends Endpoint {
    systemQueue;
    endedPollNotificationQueue;
    postScheduledNoteQueue;
    deliverQueue;
    inboxQueue;
    dbQueue;
    objectStorageQueue;
    userWebhookDeliverQueue;
    systemWebhookDeliverQueue;
    constructor(systemQueue, endedPollNotificationQueue, postScheduledNoteQueue, deliverQueue, inboxQueue, dbQueue, objectStorageQueue, userWebhookDeliverQueue, systemWebhookDeliverQueue){
        super(meta, paramDef, async (ps, me)=>{
            const deliverJobCounts = await this.deliverQueue.getJobCounts();
            const inboxJobCounts = await this.inboxQueue.getJobCounts();
            const dbJobCounts = await this.dbQueue.getJobCounts();
            const objectStorageJobCounts = await this.objectStorageQueue.getJobCounts();
            return {
                deliver: deliverJobCounts,
                inbox: inboxJobCounts,
                db: dbJobCounts,
                objectStorage: objectStorageJobCounts
            };
        }), this.systemQueue = systemQueue, this.endedPollNotificationQueue = endedPollNotificationQueue, this.postScheduledNoteQueue = postScheduledNoteQueue, this.deliverQueue = deliverQueue, this.inboxQueue = inboxQueue, this.dbQueue = dbQueue, this.objectStorageQueue = objectStorageQueue, this.userWebhookDeliverQueue = userWebhookDeliverQueue, this.systemWebhookDeliverQueue = systemWebhookDeliverQueue;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject('queue:system')),
    _ts_param(1, Inject('queue:endedPollNotification')),
    _ts_param(2, Inject('queue:postScheduledNote')),
    _ts_param(3, Inject('queue:deliver')),
    _ts_param(4, Inject('queue:inbox')),
    _ts_param(5, Inject('queue:db')),
    _ts_param(6, Inject('queue:objectStorage')),
    _ts_param(7, Inject('queue:userWebhookDeliver')),
    _ts_param(8, Inject('queue:systemWebhookDeliver')),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof SystemQueue === "undefined" ? Object : SystemQueue,
        typeof EndedPollNotificationQueue === "undefined" ? Object : EndedPollNotificationQueue,
        typeof PostScheduledNoteQueue === "undefined" ? Object : PostScheduledNoteQueue,
        typeof DeliverQueue === "undefined" ? Object : DeliverQueue,
        typeof InboxQueue === "undefined" ? Object : InboxQueue,
        typeof DbQueue === "undefined" ? Object : DbQueue,
        typeof ObjectStorageQueue === "undefined" ? Object : ObjectStorageQueue,
        typeof UserWebhookDeliverQueue === "undefined" ? Object : UserWebhookDeliverQueue,
        typeof SystemWebhookDeliverQueue === "undefined" ? Object : SystemWebhookDeliverQueue
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9hZG1pbi9xdWV1ZS9zdGF0cy50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0LCBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHsgRW5kcG9pbnQgfSBmcm9tICdAL3NlcnZlci9hcGkvZW5kcG9pbnQtYmFzZS5qcyc7XG5pbXBvcnQgdHlwZSB7IERiUXVldWUsIERlbGl2ZXJRdWV1ZSwgRW5kZWRQb2xsTm90aWZpY2F0aW9uUXVldWUsIFBvc3RTY2hlZHVsZWROb3RlUXVldWUsIEluYm94UXVldWUsIE9iamVjdFN0b3JhZ2VRdWV1ZSwgU3lzdGVtUXVldWUsIFVzZXJXZWJob29rRGVsaXZlclF1ZXVlLCBTeXN0ZW1XZWJob29rRGVsaXZlclF1ZXVlIH0gZnJvbSAnQC9jb3JlL1F1ZXVlTW9kdWxlLmpzJztcblxuZXhwb3J0IGNvbnN0IG1ldGEgPSB7XG5cdHRhZ3M6IFsnYWRtaW4nXSxcblxuXHRyZXF1aXJlQ3JlZGVudGlhbDogdHJ1ZSxcblx0cmVxdWlyZU1vZGVyYXRvcjogdHJ1ZSxcblx0a2luZDogJ3JlYWQ6YWRtaW46ZW1vamknLFxuXG5cdHJlczoge1xuXHRcdHR5cGU6ICdvYmplY3QnLFxuXHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdHByb3BlcnRpZXM6IHtcblx0XHRcdGRlbGl2ZXI6IHtcblx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRcdHJlZjogJ1F1ZXVlQ291bnQnLFxuXHRcdFx0fSxcblx0XHRcdGluYm94OiB7XG5cdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0XHRyZWY6ICdRdWV1ZUNvdW50Jyxcblx0XHRcdH0sXG5cdFx0XHRkYjoge1xuXHRcdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdFx0cmVmOiAnUXVldWVDb3VudCcsXG5cdFx0XHR9LFxuXHRcdFx0b2JqZWN0U3RvcmFnZToge1xuXHRcdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdFx0cmVmOiAnUXVldWVDb3VudCcsXG5cdFx0XHR9LFxuXHRcdH0sXG5cdH0sXG59IGFzIGNvbnN0O1xuXG5leHBvcnQgY29uc3QgcGFyYW1EZWYgPSB7XG5cdHR5cGU6ICdvYmplY3QnLFxuXHRwcm9wZXJ0aWVzOiB7fSxcblx0cmVxdWlyZWQ6IFtdLFxufSBhcyBjb25zdDtcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGRlZmF1bHQgY2xhc3MgZXh0ZW5kcyBFbmRwb2ludDx0eXBlb2YgbWV0YSwgdHlwZW9mIHBhcmFtRGVmPiB7IC8vIGVzbGludC1kaXNhYmxlLWxpbmUgaW1wb3J0L25vLWRlZmF1bHQtZXhwb3J0XG5cdGNvbnN0cnVjdG9yKFxuXHRcdEBJbmplY3QoJ3F1ZXVlOnN5c3RlbScpIHB1YmxpYyBzeXN0ZW1RdWV1ZTogU3lzdGVtUXVldWUsXG5cdFx0QEluamVjdCgncXVldWU6ZW5kZWRQb2xsTm90aWZpY2F0aW9uJykgcHVibGljIGVuZGVkUG9sbE5vdGlmaWNhdGlvblF1ZXVlOiBFbmRlZFBvbGxOb3RpZmljYXRpb25RdWV1ZSxcblx0XHRASW5qZWN0KCdxdWV1ZTpwb3N0U2NoZWR1bGVkTm90ZScpIHB1YmxpYyBwb3N0U2NoZWR1bGVkTm90ZVF1ZXVlOiBQb3N0U2NoZWR1bGVkTm90ZVF1ZXVlLFxuXHRcdEBJbmplY3QoJ3F1ZXVlOmRlbGl2ZXInKSBwdWJsaWMgZGVsaXZlclF1ZXVlOiBEZWxpdmVyUXVldWUsXG5cdFx0QEluamVjdCgncXVldWU6aW5ib3gnKSBwdWJsaWMgaW5ib3hRdWV1ZTogSW5ib3hRdWV1ZSxcblx0XHRASW5qZWN0KCdxdWV1ZTpkYicpIHB1YmxpYyBkYlF1ZXVlOiBEYlF1ZXVlLFxuXHRcdEBJbmplY3QoJ3F1ZXVlOm9iamVjdFN0b3JhZ2UnKSBwdWJsaWMgb2JqZWN0U3RvcmFnZVF1ZXVlOiBPYmplY3RTdG9yYWdlUXVldWUsXG5cdFx0QEluamVjdCgncXVldWU6dXNlcldlYmhvb2tEZWxpdmVyJykgcHVibGljIHVzZXJXZWJob29rRGVsaXZlclF1ZXVlOiBVc2VyV2ViaG9va0RlbGl2ZXJRdWV1ZSxcblx0XHRASW5qZWN0KCdxdWV1ZTpzeXN0ZW1XZWJob29rRGVsaXZlcicpIHB1YmxpYyBzeXN0ZW1XZWJob29rRGVsaXZlclF1ZXVlOiBTeXN0ZW1XZWJob29rRGVsaXZlclF1ZXVlLFxuXHQpIHtcblx0XHRzdXBlcihtZXRhLCBwYXJhbURlZiwgYXN5bmMgKHBzLCBtZSkgPT4ge1xuXHRcdFx0Y29uc3QgZGVsaXZlckpvYkNvdW50cyA9IGF3YWl0IHRoaXMuZGVsaXZlclF1ZXVlLmdldEpvYkNvdW50cygpO1xuXHRcdFx0Y29uc3QgaW5ib3hKb2JDb3VudHMgPSBhd2FpdCB0aGlzLmluYm94UXVldWUuZ2V0Sm9iQ291bnRzKCk7XG5cdFx0XHRjb25zdCBkYkpvYkNvdW50cyA9IGF3YWl0IHRoaXMuZGJRdWV1ZS5nZXRKb2JDb3VudHMoKTtcblx0XHRcdGNvbnN0IG9iamVjdFN0b3JhZ2VKb2JDb3VudHMgPSBhd2FpdCB0aGlzLm9iamVjdFN0b3JhZ2VRdWV1ZS5nZXRKb2JDb3VudHMoKTtcblxuXHRcdFx0cmV0dXJuIHtcblx0XHRcdFx0ZGVsaXZlcjogZGVsaXZlckpvYkNvdW50cyxcblx0XHRcdFx0aW5ib3g6IGluYm94Sm9iQ291bnRzLFxuXHRcdFx0XHRkYjogZGJKb2JDb3VudHMsXG5cdFx0XHRcdG9iamVjdFN0b3JhZ2U6IG9iamVjdFN0b3JhZ2VKb2JDb3VudHMsXG5cdFx0XHR9O1xuXHRcdH0pO1xuXHR9XG59XG4iXSwibmFtZXMiOlsiSW5qZWN0IiwiSW5qZWN0YWJsZSIsIkVuZHBvaW50IiwibWV0YSIsInRhZ3MiLCJyZXF1aXJlQ3JlZGVudGlhbCIsInJlcXVpcmVNb2RlcmF0b3IiLCJraW5kIiwicmVzIiwidHlwZSIsIm9wdGlvbmFsIiwibnVsbGFibGUiLCJwcm9wZXJ0aWVzIiwiZGVsaXZlciIsInJlZiIsImluYm94IiwiZGIiLCJvYmplY3RTdG9yYWdlIiwicGFyYW1EZWYiLCJyZXF1aXJlZCIsInN5c3RlbVF1ZXVlIiwiZW5kZWRQb2xsTm90aWZpY2F0aW9uUXVldWUiLCJwb3N0U2NoZWR1bGVkTm90ZVF1ZXVlIiwiZGVsaXZlclF1ZXVlIiwiaW5ib3hRdWV1ZSIsImRiUXVldWUiLCJvYmplY3RTdG9yYWdlUXVldWUiLCJ1c2VyV2ViaG9va0RlbGl2ZXJRdWV1ZSIsInN5c3RlbVdlYmhvb2tEZWxpdmVyUXVldWUiLCJwcyIsIm1lIiwiZGVsaXZlckpvYkNvdW50cyIsImdldEpvYkNvdW50cyIsImluYm94Sm9iQ291bnRzIiwiZGJKb2JDb3VudHMiLCJvYmplY3RTdG9yYWdlSm9iQ291bnRzIl0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLE1BQU0sRUFBRUMsVUFBVSxRQUFRLGlCQUFpQjtBQUNwRCxTQUFTQyxRQUFRLFFBQVEsNEJBQWdDO0FBR3pELE9BQU8sTUFBTUMsT0FBTztJQUNuQkMsTUFBTTtRQUFDO0tBQVE7SUFFZkMsbUJBQW1CO0lBQ25CQyxrQkFBa0I7SUFDbEJDLE1BQU07SUFFTkMsS0FBSztRQUNKQyxNQUFNO1FBQ05DLFVBQVU7UUFBT0MsVUFBVTtRQUMzQkMsWUFBWTtZQUNYQyxTQUFTO2dCQUNSSCxVQUFVO2dCQUFPQyxVQUFVO2dCQUMzQkcsS0FBSztZQUNOO1lBQ0FDLE9BQU87Z0JBQ05MLFVBQVU7Z0JBQU9DLFVBQVU7Z0JBQzNCRyxLQUFLO1lBQ047WUFDQUUsSUFBSTtnQkFDSE4sVUFBVTtnQkFBT0MsVUFBVTtnQkFDM0JHLEtBQUs7WUFDTjtZQUNBRyxlQUFlO2dCQUNkUCxVQUFVO2dCQUFPQyxVQUFVO2dCQUMzQkcsS0FBSztZQUNOO1FBQ0Q7SUFDRDtBQUNELEVBQVc7QUFFWCxPQUFPLE1BQU1JLFdBQVc7SUFDdkJULE1BQU07SUFDTkcsWUFBWSxDQUFDO0lBQ2JPLFVBQVUsRUFBRTtBQUNiLEVBQVc7QUFHWCxlQUFlLHFCQUFjakI7Ozs7Ozs7Ozs7SUFDNUIsWUFDQyxBQUErQmtCLFdBQXdCLEVBQ3ZELEFBQThDQywwQkFBc0QsRUFDcEcsQUFBMENDLHNCQUE4QyxFQUN4RixBQUFnQ0MsWUFBMEIsRUFDMUQsQUFBOEJDLFVBQXNCLEVBQ3BELEFBQTJCQyxPQUFnQixFQUMzQyxBQUFzQ0Msa0JBQXNDLEVBQzVFLEFBQTJDQyx1QkFBZ0QsRUFDM0YsQUFBNkNDLHlCQUFvRCxDQUNoRztRQUNELEtBQUssQ0FBQ3pCLE1BQU1lLFVBQVUsT0FBT1csSUFBSUM7WUFDaEMsTUFBTUMsbUJBQW1CLE1BQU0sSUFBSSxDQUFDUixZQUFZLENBQUNTLFlBQVk7WUFDN0QsTUFBTUMsaUJBQWlCLE1BQU0sSUFBSSxDQUFDVCxVQUFVLENBQUNRLFlBQVk7WUFDekQsTUFBTUUsY0FBYyxNQUFNLElBQUksQ0FBQ1QsT0FBTyxDQUFDTyxZQUFZO1lBQ25ELE1BQU1HLHlCQUF5QixNQUFNLElBQUksQ0FBQ1Qsa0JBQWtCLENBQUNNLFlBQVk7WUFFekUsT0FBTztnQkFDTm5CLFNBQVNrQjtnQkFDVGhCLE9BQU9rQjtnQkFDUGpCLElBQUlrQjtnQkFDSmpCLGVBQWVrQjtZQUNoQjtRQUNELFNBdEIrQmYsY0FBQUEsa0JBQ2VDLDZCQUFBQSxpQ0FDSkMseUJBQUFBLDZCQUNWQyxlQUFBQSxtQkFDRkMsYUFBQUEsaUJBQ0hDLFVBQUFBLGNBQ1dDLHFCQUFBQSx5QkFDS0MsMEJBQUFBLDhCQUNFQyw0QkFBQUE7SUFlOUM7QUFDRCJ9