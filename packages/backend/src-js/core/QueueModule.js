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
 */ import { Inject, Module } from "@nestjs/common";
import * as Bull from "bullmq";
import { DI } from "../di-symbols.js";
import { baseQueueOptions, QUEUE } from "../queue/const.js";
import { allSettled } from "../misc/promise-tracker.js";
const $system = {
    provide: 'queue:system',
    useFactory: (config)=>new Bull.Queue(QUEUE.SYSTEM, baseQueueOptions(config, QUEUE.SYSTEM)),
    inject: [
        DI.config
    ]
};
const $endedPollNotification = {
    provide: 'queue:endedPollNotification',
    useFactory: (config)=>new Bull.Queue(QUEUE.ENDED_POLL_NOTIFICATION, baseQueueOptions(config, QUEUE.ENDED_POLL_NOTIFICATION)),
    inject: [
        DI.config
    ]
};
const $postScheduledNote = {
    provide: 'queue:postScheduledNote',
    useFactory: (config)=>new Bull.Queue(QUEUE.POST_SCHEDULED_NOTE, baseQueueOptions(config, QUEUE.POST_SCHEDULED_NOTE)),
    inject: [
        DI.config
    ]
};
const $deliver = {
    provide: 'queue:deliver',
    useFactory: (config)=>new Bull.Queue(QUEUE.DELIVER, baseQueueOptions(config, QUEUE.DELIVER)),
    inject: [
        DI.config
    ]
};
const $inbox = {
    provide: 'queue:inbox',
    useFactory: (config)=>new Bull.Queue(QUEUE.INBOX, baseQueueOptions(config, QUEUE.INBOX)),
    inject: [
        DI.config
    ]
};
const $db = {
    provide: 'queue:db',
    useFactory: (config)=>new Bull.Queue(QUEUE.DB, baseQueueOptions(config, QUEUE.DB)),
    inject: [
        DI.config
    ]
};
const $relationship = {
    provide: 'queue:relationship',
    useFactory: (config)=>new Bull.Queue(QUEUE.RELATIONSHIP, baseQueueOptions(config, QUEUE.RELATIONSHIP)),
    inject: [
        DI.config
    ]
};
const $objectStorage = {
    provide: 'queue:objectStorage',
    useFactory: (config)=>new Bull.Queue(QUEUE.OBJECT_STORAGE, baseQueueOptions(config, QUEUE.OBJECT_STORAGE)),
    inject: [
        DI.config
    ]
};
const $userWebhookDeliver = {
    provide: 'queue:userWebhookDeliver',
    useFactory: (config)=>new Bull.Queue(QUEUE.USER_WEBHOOK_DELIVER, baseQueueOptions(config, QUEUE.USER_WEBHOOK_DELIVER)),
    inject: [
        DI.config
    ]
};
const $systemWebhookDeliver = {
    provide: 'queue:systemWebhookDeliver',
    useFactory: (config)=>new Bull.Queue(QUEUE.SYSTEM_WEBHOOK_DELIVER, baseQueueOptions(config, QUEUE.SYSTEM_WEBHOOK_DELIVER)),
    inject: [
        DI.config
    ]
};
export class QueueModule {
    systemQueue;
    endedPollNotificationQueue;
    postScheduledNoteQueue;
    deliverQueue;
    inboxQueue;
    dbQueue;
    relationshipQueue;
    objectStorageQueue;
    userWebhookDeliverQueue;
    systemWebhookDeliverQueue;
    constructor(systemQueue, endedPollNotificationQueue, postScheduledNoteQueue, deliverQueue, inboxQueue, dbQueue, relationshipQueue, objectStorageQueue, userWebhookDeliverQueue, systemWebhookDeliverQueue){
        this.systemQueue = systemQueue;
        this.endedPollNotificationQueue = endedPollNotificationQueue;
        this.postScheduledNoteQueue = postScheduledNoteQueue;
        this.deliverQueue = deliverQueue;
        this.inboxQueue = inboxQueue;
        this.dbQueue = dbQueue;
        this.relationshipQueue = relationshipQueue;
        this.objectStorageQueue = objectStorageQueue;
        this.userWebhookDeliverQueue = userWebhookDeliverQueue;
        this.systemWebhookDeliverQueue = systemWebhookDeliverQueue;
    }
    async dispose() {
        // Wait for all potential queue jobs
        await allSettled();
        // And then close all queues
        await Promise.all([
            this.systemQueue.close(),
            this.endedPollNotificationQueue.close(),
            this.postScheduledNoteQueue.close(),
            this.deliverQueue.close(),
            this.inboxQueue.close(),
            this.dbQueue.close(),
            this.relationshipQueue.close(),
            this.objectStorageQueue.close(),
            this.userWebhookDeliverQueue.close(),
            this.systemWebhookDeliverQueue.close()
        ]);
    }
    async onApplicationShutdown(signal) {
        await this.dispose();
    }
}
QueueModule = _ts_decorate([
    Module({
        imports: [],
        providers: [
            $system,
            $endedPollNotification,
            $postScheduledNote,
            $deliver,
            $inbox,
            $db,
            $relationship,
            $objectStorage,
            $userWebhookDeliver,
            $systemWebhookDeliver
        ],
        exports: [
            $system,
            $endedPollNotification,
            $postScheduledNote,
            $deliver,
            $inbox,
            $db,
            $relationship,
            $objectStorage,
            $userWebhookDeliver,
            $systemWebhookDeliver
        ]
    }),
    _ts_param(0, Inject('queue:system')),
    _ts_param(1, Inject('queue:endedPollNotification')),
    _ts_param(2, Inject('queue:postScheduledNote')),
    _ts_param(3, Inject('queue:deliver')),
    _ts_param(4, Inject('queue:inbox')),
    _ts_param(5, Inject('queue:db')),
    _ts_param(6, Inject('queue:relationship')),
    _ts_param(7, Inject('queue:objectStorage')),
    _ts_param(8, Inject('queue:userWebhookDeliver')),
    _ts_param(9, Inject('queue:systemWebhookDeliver')),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof SystemQueue === "undefined" ? Object : SystemQueue,
        typeof EndedPollNotificationQueue === "undefined" ? Object : EndedPollNotificationQueue,
        typeof PostScheduledNoteQueue === "undefined" ? Object : PostScheduledNoteQueue,
        typeof DeliverQueue === "undefined" ? Object : DeliverQueue,
        typeof InboxQueue === "undefined" ? Object : InboxQueue,
        typeof DbQueue === "undefined" ? Object : DbQueue,
        typeof RelationshipQueue === "undefined" ? Object : RelationshipQueue,
        typeof ObjectStorageQueue === "undefined" ? Object : ObjectStorageQueue,
        typeof UserWebhookDeliverQueue === "undefined" ? Object : UserWebhookDeliverQueue,
        typeof SystemWebhookDeliverQueue === "undefined" ? Object : SystemWebhookDeliverQueue
    ])
], QueueModule);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9jb3JlL1F1ZXVlTW9kdWxlLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBJbmplY3QsIE1vZHVsZSwgT25BcHBsaWNhdGlvblNodXRkb3duIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0ICogYXMgQnVsbCBmcm9tICdidWxsbXEnO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuaW1wb3J0IHR5cGUgeyBDb25maWcgfSBmcm9tICdAL2NvbmZpZy5qcyc7XG5pbXBvcnQgeyBiYXNlUXVldWVPcHRpb25zLCBRVUVVRSB9IGZyb20gJ0AvcXVldWUvY29uc3QuanMnO1xuaW1wb3J0IHsgYWxsU2V0dGxlZCB9IGZyb20gJ0AvbWlzYy9wcm9taXNlLXRyYWNrZXIuanMnO1xuaW1wb3J0IHtcblx0RGVsaXZlckpvYkRhdGEsXG5cdEVuZGVkUG9sbE5vdGlmaWNhdGlvbkpvYkRhdGEsXG5cdEluYm94Sm9iRGF0YSxcblx0UmVsYXRpb25zaGlwSm9iRGF0YSxcblx0VXNlcldlYmhvb2tEZWxpdmVySm9iRGF0YSxcblx0U3lzdGVtV2ViaG9va0RlbGl2ZXJKb2JEYXRhLFxuXHRQb3N0U2NoZWR1bGVkTm90ZUpvYkRhdGEsXG59IGZyb20gJy4uL3F1ZXVlL3R5cGVzLmpzJztcbmltcG9ydCB0eXBlIHsgUHJvdmlkZXIgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5cbmV4cG9ydCB0eXBlIFN5c3RlbVF1ZXVlID0gQnVsbC5RdWV1ZTxSZWNvcmQ8c3RyaW5nLCB1bmtub3duPj47XG5leHBvcnQgdHlwZSBFbmRlZFBvbGxOb3RpZmljYXRpb25RdWV1ZSA9IEJ1bGwuUXVldWU8RW5kZWRQb2xsTm90aWZpY2F0aW9uSm9iRGF0YT47XG5leHBvcnQgdHlwZSBQb3N0U2NoZWR1bGVkTm90ZVF1ZXVlID0gQnVsbC5RdWV1ZTxQb3N0U2NoZWR1bGVkTm90ZUpvYkRhdGE+O1xuZXhwb3J0IHR5cGUgRGVsaXZlclF1ZXVlID0gQnVsbC5RdWV1ZTxEZWxpdmVySm9iRGF0YT47XG5leHBvcnQgdHlwZSBJbmJveFF1ZXVlID0gQnVsbC5RdWV1ZTxJbmJveEpvYkRhdGE+O1xuZXhwb3J0IHR5cGUgRGJRdWV1ZSA9IEJ1bGwuUXVldWU7XG5leHBvcnQgdHlwZSBSZWxhdGlvbnNoaXBRdWV1ZSA9IEJ1bGwuUXVldWU8UmVsYXRpb25zaGlwSm9iRGF0YT47XG5leHBvcnQgdHlwZSBPYmplY3RTdG9yYWdlUXVldWUgPSBCdWxsLlF1ZXVlO1xuZXhwb3J0IHR5cGUgVXNlcldlYmhvb2tEZWxpdmVyUXVldWUgPSBCdWxsLlF1ZXVlPFVzZXJXZWJob29rRGVsaXZlckpvYkRhdGE+O1xuZXhwb3J0IHR5cGUgU3lzdGVtV2ViaG9va0RlbGl2ZXJRdWV1ZSA9IEJ1bGwuUXVldWU8U3lzdGVtV2ViaG9va0RlbGl2ZXJKb2JEYXRhPjtcblxuY29uc3QgJHN5c3RlbTogUHJvdmlkZXIgPSB7XG5cdHByb3ZpZGU6ICdxdWV1ZTpzeXN0ZW0nLFxuXHR1c2VGYWN0b3J5OiAoY29uZmlnOiBDb25maWcpID0+IG5ldyBCdWxsLlF1ZXVlKFFVRVVFLlNZU1RFTSwgYmFzZVF1ZXVlT3B0aW9ucyhjb25maWcsIFFVRVVFLlNZU1RFTSkpLFxuXHRpbmplY3Q6IFtESS5jb25maWddLFxufTtcblxuY29uc3QgJGVuZGVkUG9sbE5vdGlmaWNhdGlvbjogUHJvdmlkZXIgPSB7XG5cdHByb3ZpZGU6ICdxdWV1ZTplbmRlZFBvbGxOb3RpZmljYXRpb24nLFxuXHR1c2VGYWN0b3J5OiAoY29uZmlnOiBDb25maWcpID0+IG5ldyBCdWxsLlF1ZXVlKFFVRVVFLkVOREVEX1BPTExfTk9USUZJQ0FUSU9OLCBiYXNlUXVldWVPcHRpb25zKGNvbmZpZywgUVVFVUUuRU5ERURfUE9MTF9OT1RJRklDQVRJT04pKSxcblx0aW5qZWN0OiBbREkuY29uZmlnXSxcbn07XG5cbmNvbnN0ICRwb3N0U2NoZWR1bGVkTm90ZTogUHJvdmlkZXIgPSB7XG5cdHByb3ZpZGU6ICdxdWV1ZTpwb3N0U2NoZWR1bGVkTm90ZScsXG5cdHVzZUZhY3Rvcnk6IChjb25maWc6IENvbmZpZykgPT4gbmV3IEJ1bGwuUXVldWUoUVVFVUUuUE9TVF9TQ0hFRFVMRURfTk9URSwgYmFzZVF1ZXVlT3B0aW9ucyhjb25maWcsIFFVRVVFLlBPU1RfU0NIRURVTEVEX05PVEUpKSxcblx0aW5qZWN0OiBbREkuY29uZmlnXSxcbn07XG5cbmNvbnN0ICRkZWxpdmVyOiBQcm92aWRlciA9IHtcblx0cHJvdmlkZTogJ3F1ZXVlOmRlbGl2ZXInLFxuXHR1c2VGYWN0b3J5OiAoY29uZmlnOiBDb25maWcpID0+IG5ldyBCdWxsLlF1ZXVlKFFVRVVFLkRFTElWRVIsIGJhc2VRdWV1ZU9wdGlvbnMoY29uZmlnLCBRVUVVRS5ERUxJVkVSKSksXG5cdGluamVjdDogW0RJLmNvbmZpZ10sXG59O1xuXG5jb25zdCAkaW5ib3g6IFByb3ZpZGVyID0ge1xuXHRwcm92aWRlOiAncXVldWU6aW5ib3gnLFxuXHR1c2VGYWN0b3J5OiAoY29uZmlnOiBDb25maWcpID0+IG5ldyBCdWxsLlF1ZXVlKFFVRVVFLklOQk9YLCBiYXNlUXVldWVPcHRpb25zKGNvbmZpZywgUVVFVUUuSU5CT1gpKSxcblx0aW5qZWN0OiBbREkuY29uZmlnXSxcbn07XG5cbmNvbnN0ICRkYjogUHJvdmlkZXIgPSB7XG5cdHByb3ZpZGU6ICdxdWV1ZTpkYicsXG5cdHVzZUZhY3Rvcnk6IChjb25maWc6IENvbmZpZykgPT4gbmV3IEJ1bGwuUXVldWUoUVVFVUUuREIsIGJhc2VRdWV1ZU9wdGlvbnMoY29uZmlnLCBRVUVVRS5EQikpLFxuXHRpbmplY3Q6IFtESS5jb25maWddLFxufTtcblxuY29uc3QgJHJlbGF0aW9uc2hpcDogUHJvdmlkZXIgPSB7XG5cdHByb3ZpZGU6ICdxdWV1ZTpyZWxhdGlvbnNoaXAnLFxuXHR1c2VGYWN0b3J5OiAoY29uZmlnOiBDb25maWcpID0+IG5ldyBCdWxsLlF1ZXVlKFFVRVVFLlJFTEFUSU9OU0hJUCwgYmFzZVF1ZXVlT3B0aW9ucyhjb25maWcsIFFVRVVFLlJFTEFUSU9OU0hJUCkpLFxuXHRpbmplY3Q6IFtESS5jb25maWddLFxufTtcblxuY29uc3QgJG9iamVjdFN0b3JhZ2U6IFByb3ZpZGVyID0ge1xuXHRwcm92aWRlOiAncXVldWU6b2JqZWN0U3RvcmFnZScsXG5cdHVzZUZhY3Rvcnk6IChjb25maWc6IENvbmZpZykgPT4gbmV3IEJ1bGwuUXVldWUoUVVFVUUuT0JKRUNUX1NUT1JBR0UsIGJhc2VRdWV1ZU9wdGlvbnMoY29uZmlnLCBRVUVVRS5PQkpFQ1RfU1RPUkFHRSkpLFxuXHRpbmplY3Q6IFtESS5jb25maWddLFxufTtcblxuY29uc3QgJHVzZXJXZWJob29rRGVsaXZlcjogUHJvdmlkZXIgPSB7XG5cdHByb3ZpZGU6ICdxdWV1ZTp1c2VyV2ViaG9va0RlbGl2ZXInLFxuXHR1c2VGYWN0b3J5OiAoY29uZmlnOiBDb25maWcpID0+IG5ldyBCdWxsLlF1ZXVlKFFVRVVFLlVTRVJfV0VCSE9PS19ERUxJVkVSLCBiYXNlUXVldWVPcHRpb25zKGNvbmZpZywgUVVFVUUuVVNFUl9XRUJIT09LX0RFTElWRVIpKSxcblx0aW5qZWN0OiBbREkuY29uZmlnXSxcbn07XG5cbmNvbnN0ICRzeXN0ZW1XZWJob29rRGVsaXZlcjogUHJvdmlkZXIgPSB7XG5cdHByb3ZpZGU6ICdxdWV1ZTpzeXN0ZW1XZWJob29rRGVsaXZlcicsXG5cdHVzZUZhY3Rvcnk6IChjb25maWc6IENvbmZpZykgPT4gbmV3IEJ1bGwuUXVldWUoUVVFVUUuU1lTVEVNX1dFQkhPT0tfREVMSVZFUiwgYmFzZVF1ZXVlT3B0aW9ucyhjb25maWcsIFFVRVVFLlNZU1RFTV9XRUJIT09LX0RFTElWRVIpKSxcblx0aW5qZWN0OiBbREkuY29uZmlnXSxcbn07XG5cbkBNb2R1bGUoe1xuXHRpbXBvcnRzOiBbXG5cdF0sXG5cdHByb3ZpZGVyczogW1xuXHRcdCRzeXN0ZW0sXG5cdFx0JGVuZGVkUG9sbE5vdGlmaWNhdGlvbixcblx0XHQkcG9zdFNjaGVkdWxlZE5vdGUsXG5cdFx0JGRlbGl2ZXIsXG5cdFx0JGluYm94LFxuXHRcdCRkYixcblx0XHQkcmVsYXRpb25zaGlwLFxuXHRcdCRvYmplY3RTdG9yYWdlLFxuXHRcdCR1c2VyV2ViaG9va0RlbGl2ZXIsXG5cdFx0JHN5c3RlbVdlYmhvb2tEZWxpdmVyLFxuXHRdLFxuXHRleHBvcnRzOiBbXG5cdFx0JHN5c3RlbSxcblx0XHQkZW5kZWRQb2xsTm90aWZpY2F0aW9uLFxuXHRcdCRwb3N0U2NoZWR1bGVkTm90ZSxcblx0XHQkZGVsaXZlcixcblx0XHQkaW5ib3gsXG5cdFx0JGRiLFxuXHRcdCRyZWxhdGlvbnNoaXAsXG5cdFx0JG9iamVjdFN0b3JhZ2UsXG5cdFx0JHVzZXJXZWJob29rRGVsaXZlcixcblx0XHQkc3lzdGVtV2ViaG9va0RlbGl2ZXIsXG5cdF0sXG59KVxuZXhwb3J0IGNsYXNzIFF1ZXVlTW9kdWxlIGltcGxlbWVudHMgT25BcHBsaWNhdGlvblNodXRkb3duIHtcblx0Y29uc3RydWN0b3IoXG5cdFx0QEluamVjdCgncXVldWU6c3lzdGVtJykgcHVibGljIHN5c3RlbVF1ZXVlOiBTeXN0ZW1RdWV1ZSxcblx0XHRASW5qZWN0KCdxdWV1ZTplbmRlZFBvbGxOb3RpZmljYXRpb24nKSBwdWJsaWMgZW5kZWRQb2xsTm90aWZpY2F0aW9uUXVldWU6IEVuZGVkUG9sbE5vdGlmaWNhdGlvblF1ZXVlLFxuXHRcdEBJbmplY3QoJ3F1ZXVlOnBvc3RTY2hlZHVsZWROb3RlJykgcHVibGljIHBvc3RTY2hlZHVsZWROb3RlUXVldWU6IFBvc3RTY2hlZHVsZWROb3RlUXVldWUsXG5cdFx0QEluamVjdCgncXVldWU6ZGVsaXZlcicpIHB1YmxpYyBkZWxpdmVyUXVldWU6IERlbGl2ZXJRdWV1ZSxcblx0XHRASW5qZWN0KCdxdWV1ZTppbmJveCcpIHB1YmxpYyBpbmJveFF1ZXVlOiBJbmJveFF1ZXVlLFxuXHRcdEBJbmplY3QoJ3F1ZXVlOmRiJykgcHVibGljIGRiUXVldWU6IERiUXVldWUsXG5cdFx0QEluamVjdCgncXVldWU6cmVsYXRpb25zaGlwJykgcHVibGljIHJlbGF0aW9uc2hpcFF1ZXVlOiBSZWxhdGlvbnNoaXBRdWV1ZSxcblx0XHRASW5qZWN0KCdxdWV1ZTpvYmplY3RTdG9yYWdlJykgcHVibGljIG9iamVjdFN0b3JhZ2VRdWV1ZTogT2JqZWN0U3RvcmFnZVF1ZXVlLFxuXHRcdEBJbmplY3QoJ3F1ZXVlOnVzZXJXZWJob29rRGVsaXZlcicpIHB1YmxpYyB1c2VyV2ViaG9va0RlbGl2ZXJRdWV1ZTogVXNlcldlYmhvb2tEZWxpdmVyUXVldWUsXG5cdFx0QEluamVjdCgncXVldWU6c3lzdGVtV2ViaG9va0RlbGl2ZXInKSBwdWJsaWMgc3lzdGVtV2ViaG9va0RlbGl2ZXJRdWV1ZTogU3lzdGVtV2ViaG9va0RlbGl2ZXJRdWV1ZSxcblx0KSB7fVxuXG5cdHB1YmxpYyBhc3luYyBkaXNwb3NlKCk6IFByb21pc2U8dm9pZD4ge1xuXHRcdC8vIFdhaXQgZm9yIGFsbCBwb3RlbnRpYWwgcXVldWUgam9ic1xuXHRcdGF3YWl0IGFsbFNldHRsZWQoKTtcblx0XHQvLyBBbmQgdGhlbiBjbG9zZSBhbGwgcXVldWVzXG5cdFx0YXdhaXQgUHJvbWlzZS5hbGwoW1xuXHRcdFx0dGhpcy5zeXN0ZW1RdWV1ZS5jbG9zZSgpLFxuXHRcdFx0dGhpcy5lbmRlZFBvbGxOb3RpZmljYXRpb25RdWV1ZS5jbG9zZSgpLFxuXHRcdFx0dGhpcy5wb3N0U2NoZWR1bGVkTm90ZVF1ZXVlLmNsb3NlKCksXG5cdFx0XHR0aGlzLmRlbGl2ZXJRdWV1ZS5jbG9zZSgpLFxuXHRcdFx0dGhpcy5pbmJveFF1ZXVlLmNsb3NlKCksXG5cdFx0XHR0aGlzLmRiUXVldWUuY2xvc2UoKSxcblx0XHRcdHRoaXMucmVsYXRpb25zaGlwUXVldWUuY2xvc2UoKSxcblx0XHRcdHRoaXMub2JqZWN0U3RvcmFnZVF1ZXVlLmNsb3NlKCksXG5cdFx0XHR0aGlzLnVzZXJXZWJob29rRGVsaXZlclF1ZXVlLmNsb3NlKCksXG5cdFx0XHR0aGlzLnN5c3RlbVdlYmhvb2tEZWxpdmVyUXVldWUuY2xvc2UoKSxcblx0XHRdKTtcblx0fVxuXG5cdGFzeW5jIG9uQXBwbGljYXRpb25TaHV0ZG93bihzaWduYWw6IHN0cmluZyk6IFByb21pc2U8dm9pZD4ge1xuXHRcdGF3YWl0IHRoaXMuZGlzcG9zZSgpO1xuXHR9XG59XG4iXSwibmFtZXMiOlsiSW5qZWN0IiwiTW9kdWxlIiwiQnVsbCIsIkRJIiwiYmFzZVF1ZXVlT3B0aW9ucyIsIlFVRVVFIiwiYWxsU2V0dGxlZCIsIiRzeXN0ZW0iLCJwcm92aWRlIiwidXNlRmFjdG9yeSIsImNvbmZpZyIsIlF1ZXVlIiwiU1lTVEVNIiwiaW5qZWN0IiwiJGVuZGVkUG9sbE5vdGlmaWNhdGlvbiIsIkVOREVEX1BPTExfTk9USUZJQ0FUSU9OIiwiJHBvc3RTY2hlZHVsZWROb3RlIiwiUE9TVF9TQ0hFRFVMRURfTk9URSIsIiRkZWxpdmVyIiwiREVMSVZFUiIsIiRpbmJveCIsIklOQk9YIiwiJGRiIiwiREIiLCIkcmVsYXRpb25zaGlwIiwiUkVMQVRJT05TSElQIiwiJG9iamVjdFN0b3JhZ2UiLCJPQkpFQ1RfU1RPUkFHRSIsIiR1c2VyV2ViaG9va0RlbGl2ZXIiLCJVU0VSX1dFQkhPT0tfREVMSVZFUiIsIiRzeXN0ZW1XZWJob29rRGVsaXZlciIsIlNZU1RFTV9XRUJIT09LX0RFTElWRVIiLCJRdWV1ZU1vZHVsZSIsInN5c3RlbVF1ZXVlIiwiZW5kZWRQb2xsTm90aWZpY2F0aW9uUXVldWUiLCJwb3N0U2NoZWR1bGVkTm90ZVF1ZXVlIiwiZGVsaXZlclF1ZXVlIiwiaW5ib3hRdWV1ZSIsImRiUXVldWUiLCJyZWxhdGlvbnNoaXBRdWV1ZSIsIm9iamVjdFN0b3JhZ2VRdWV1ZSIsInVzZXJXZWJob29rRGVsaXZlclF1ZXVlIiwic3lzdGVtV2ViaG9va0RlbGl2ZXJRdWV1ZSIsImRpc3Bvc2UiLCJQcm9taXNlIiwiYWxsIiwiY2xvc2UiLCJvbkFwcGxpY2F0aW9uU2h1dGRvd24iLCJzaWduYWwiLCJpbXBvcnRzIiwicHJvdmlkZXJzIiwiZXhwb3J0cyJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxNQUFNLEVBQUVDLE1BQU0sUUFBK0IsaUJBQWlCO0FBQ3ZFLFlBQVlDLFVBQVUsU0FBUztBQUMvQixTQUFTQyxFQUFFLFFBQVEsbUJBQWtCO0FBRXJDLFNBQVNDLGdCQUFnQixFQUFFQyxLQUFLLFFBQVEsb0JBQW1CO0FBQzNELFNBQVNDLFVBQVUsUUFBUSw2QkFBNEI7QUF1QnZELE1BQU1DLFVBQW9CO0lBQ3pCQyxTQUFTO0lBQ1RDLFlBQVksQ0FBQ0MsU0FBbUIsSUFBSVIsS0FBS1MsS0FBSyxDQUFDTixNQUFNTyxNQUFNLEVBQUVSLGlCQUFpQk0sUUFBUUwsTUFBTU8sTUFBTTtJQUNsR0MsUUFBUTtRQUFDVixHQUFHTyxNQUFNO0tBQUM7QUFDcEI7QUFFQSxNQUFNSSx5QkFBbUM7SUFDeENOLFNBQVM7SUFDVEMsWUFBWSxDQUFDQyxTQUFtQixJQUFJUixLQUFLUyxLQUFLLENBQUNOLE1BQU1VLHVCQUF1QixFQUFFWCxpQkFBaUJNLFFBQVFMLE1BQU1VLHVCQUF1QjtJQUNwSUYsUUFBUTtRQUFDVixHQUFHTyxNQUFNO0tBQUM7QUFDcEI7QUFFQSxNQUFNTSxxQkFBK0I7SUFDcENSLFNBQVM7SUFDVEMsWUFBWSxDQUFDQyxTQUFtQixJQUFJUixLQUFLUyxLQUFLLENBQUNOLE1BQU1ZLG1CQUFtQixFQUFFYixpQkFBaUJNLFFBQVFMLE1BQU1ZLG1CQUFtQjtJQUM1SEosUUFBUTtRQUFDVixHQUFHTyxNQUFNO0tBQUM7QUFDcEI7QUFFQSxNQUFNUSxXQUFxQjtJQUMxQlYsU0FBUztJQUNUQyxZQUFZLENBQUNDLFNBQW1CLElBQUlSLEtBQUtTLEtBQUssQ0FBQ04sTUFBTWMsT0FBTyxFQUFFZixpQkFBaUJNLFFBQVFMLE1BQU1jLE9BQU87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