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
import { IdService } from "../../../../core/IdService.js";
import { Endpoint } from "../../endpoint-base.js";
import { DI } from "../../../../di-symbols.js";
import { PushNotificationService } from "../../../../core/PushNotificationService.js";
export const meta = {
    tags: [
        'account'
    ],
    requireCredential: true,
    secure: true,
    description: 'Register to receive push notifications.',
    res: {
        type: 'object',
        optional: false,
        nullable: false,
        properties: {
            state: {
                type: 'string',
                optional: true,
                nullable: false,
                enum: [
                    'already-subscribed',
                    'subscribed'
                ]
            },
            key: {
                type: 'string',
                optional: false,
                nullable: true
            },
            userId: {
                type: 'string',
                optional: false,
                nullable: false
            },
            endpoint: {
                type: 'string',
                optional: false,
                nullable: false
            },
            sendReadMessage: {
                type: 'boolean',
                optional: false,
                nullable: false
            }
        }
    }
};
export const paramDef = {
    type: 'object',
    properties: {
        endpoint: {
            type: 'string'
        },
        auth: {
            type: 'string'
        },
        publickey: {
            type: 'string'
        },
        sendReadMessage: {
            type: 'boolean',
            default: false
        }
    },
    required: [
        'endpoint',
        'auth',
        'publickey'
    ]
};
export default class _class extends Endpoint {
    serverSettings;
    swSubscriptionsRepository;
    idService;
    pushNotificationService;
    constructor(serverSettings, swSubscriptionsRepository, idService, pushNotificationService){
        super(meta, paramDef, async (ps, me)=>{
            // if already subscribed
            const exist = await this.swSubscriptionsRepository.findOneBy({
                userId: me.id,
                endpoint: ps.endpoint,
                auth: ps.auth,
                publickey: ps.publickey
            });
            if (exist != null) {
                return {
                    state: 'already-subscribed',
                    key: this.serverSettings.swPublicKey,
                    userId: me.id,
                    endpoint: exist.endpoint,
                    sendReadMessage: exist.sendReadMessage
                };
            }
            await this.swSubscriptionsRepository.insert({
                id: this.idService.gen(),
                userId: me.id,
                endpoint: ps.endpoint,
                auth: ps.auth,
                publickey: ps.publickey,
                sendReadMessage: ps.sendReadMessage
            });
            this.pushNotificationService.refreshCache(me.id);
            return {
                state: 'subscribed',
                key: this.serverSettings.swPublicKey,
                userId: me.id,
                endpoint: ps.endpoint,
                sendReadMessage: ps.sendReadMessage
            };
        }), this.serverSettings = serverSettings, this.swSubscriptionsRepository = swSubscriptionsRepository, this.idService = idService, this.pushNotificationService = pushNotificationService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.meta)),
    _ts_param(1, Inject(DI.swSubscriptionsRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiMeta === "undefined" ? Object : MiMeta,
        typeof SwSubscriptionsRepository === "undefined" ? Object : SwSubscriptionsRepository,
        typeof IdService === "undefined" ? Object : IdService,
        typeof PushNotificationService === "undefined" ? Object : PushNotificationService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9zdy9yZWdpc3Rlci50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0LCBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHsgSWRTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL0lkU2VydmljZS5qcyc7XG5pbXBvcnQgdHlwZSB7IE1pTWV0YSwgU3dTdWJzY3JpcHRpb25zUmVwb3NpdG9yeSB9IGZyb20gJ0AvbW9kZWxzL18uanMnO1xuaW1wb3J0IHsgRW5kcG9pbnQgfSBmcm9tICdAL3NlcnZlci9hcGkvZW5kcG9pbnQtYmFzZS5qcyc7XG5pbXBvcnQgeyBESSB9IGZyb20gJ0AvZGktc3ltYm9scy5qcyc7XG5pbXBvcnQgeyBQdXNoTm90aWZpY2F0aW9uU2VydmljZSB9IGZyb20gJ0AvY29yZS9QdXNoTm90aWZpY2F0aW9uU2VydmljZS5qcyc7XG5cbmV4cG9ydCBjb25zdCBtZXRhID0ge1xuXHR0YWdzOiBbJ2FjY291bnQnXSxcblxuXHRyZXF1aXJlQ3JlZGVudGlhbDogdHJ1ZSxcblx0c2VjdXJlOiB0cnVlLFxuXG5cdGRlc2NyaXB0aW9uOiAnUmVnaXN0ZXIgdG8gcmVjZWl2ZSBwdXNoIG5vdGlmaWNhdGlvbnMuJyxcblxuXHRyZXM6IHtcblx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRwcm9wZXJ0aWVzOiB7XG5cdFx0XHRzdGF0ZToge1xuXHRcdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdFx0b3B0aW9uYWw6IHRydWUsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdFx0ZW51bTogWydhbHJlYWR5LXN1YnNjcmliZWQnLCAnc3Vic2NyaWJlZCddLFxuXHRcdFx0fSxcblx0XHRcdGtleToge1xuXHRcdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogdHJ1ZSxcblx0XHRcdH0sXG5cdFx0XHR1c2VySWQ6IHtcblx0XHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0fSxcblx0XHRcdGVuZHBvaW50OiB7XG5cdFx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdH0sXG5cdFx0XHRzZW5kUmVhZE1lc3NhZ2U6IHtcblx0XHRcdFx0dHlwZTogJ2Jvb2xlYW4nLFxuXHRcdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdH0sXG5cdFx0fSxcblx0fSxcbn0gYXMgY29uc3Q7XG5cbmV4cG9ydCBjb25zdCBwYXJhbURlZiA9IHtcblx0dHlwZTogJ29iamVjdCcsXG5cdHByb3BlcnRpZXM6IHtcblx0XHRlbmRwb2ludDogeyB0eXBlOiAnc3RyaW5nJyB9LFxuXHRcdGF1dGg6IHsgdHlwZTogJ3N0cmluZycgfSxcblx0XHRwdWJsaWNrZXk6IHsgdHlwZTogJ3N0cmluZycgfSxcblx0XHRzZW5kUmVhZE1lc3NhZ2U6IHsgdHlwZTogJ2Jvb2xlYW4nLCBkZWZhdWx0OiBmYWxzZSB9LFxuXHR9LFxuXHRyZXF1aXJlZDogWydlbmRwb2ludCcsICdhdXRoJywgJ3B1YmxpY2tleSddLFxufSBhcyBjb25zdDtcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGRlZmF1bHQgY2xhc3MgZXh0ZW5kcyBFbmRwb2ludDx0eXBlb2YgbWV0YSwgdHlwZW9mIHBhcmFtRGVmPiB7IC8vIGVzbGludC1kaXNhYmxlLWxpbmUgaW1wb3J0L25vLWRlZmF1bHQtZXhwb3J0XG5cdGNvbnN0cnVjdG9yKFxuXHRcdEBJbmplY3QoREkubWV0YSlcblx0XHRwcml2YXRlIHNlcnZlclNldHRpbmdzOiBNaU1ldGEsXG5cblx0XHRASW5qZWN0KERJLnN3U3Vic2NyaXB0aW9uc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSBzd1N1YnNjcmlwdGlvbnNSZXBvc2l0b3J5OiBTd1N1YnNjcmlwdGlvbnNSZXBvc2l0b3J5LFxuXG5cdFx0cHJpdmF0ZSBpZFNlcnZpY2U6IElkU2VydmljZSxcblx0XHRwcml2YXRlIHB1c2hOb3RpZmljYXRpb25TZXJ2aWNlOiBQdXNoTm90aWZpY2F0aW9uU2VydmljZSxcblx0KSB7XG5cdFx0c3VwZXIobWV0YSwgcGFyYW1EZWYsIGFzeW5jIChwcywgbWUpID0+IHtcblx0XHRcdC8vIGlmIGFscmVhZHkgc3Vic2NyaWJlZFxuXHRcdFx0Y29uc3QgZXhpc3QgPSBhd2FpdCB0aGlzLnN3U3Vic2NyaXB0aW9uc1JlcG9zaXRvcnkuZmluZE9uZUJ5KHtcblx0XHRcdFx0dXNlcklkOiBtZS5pZCxcblx0XHRcdFx0ZW5kcG9pbnQ6IHBzLmVuZHBvaW50LFxuXHRcdFx0XHRhdXRoOiBwcy5hdXRoLFxuXHRcdFx0XHRwdWJsaWNrZXk6IHBzLnB1YmxpY2tleSxcblx0XHRcdH0pO1xuXG5cdFx0XHRpZiAoZXhpc3QgIT0gbnVsbCkge1xuXHRcdFx0XHRyZXR1cm4ge1xuXHRcdFx0XHRcdHN0YXRlOiAnYWxyZWFkeS1zdWJzY3JpYmVkJyBhcyBjb25zdCxcblx0XHRcdFx0XHRrZXk6IHRoaXMuc2VydmVyU2V0dGluZ3Muc3dQdWJsaWNLZXksXG5cdFx0XHRcdFx0dXNlcklkOiBtZS5pZCxcblx0XHRcdFx0XHRlbmRwb2ludDogZXhpc3QuZW5kcG9pbnQsXG5cdFx0XHRcdFx0c2VuZFJlYWRNZXNzYWdlOiBleGlzdC5zZW5kUmVhZE1lc3NhZ2UsXG5cdFx0XHRcdH07XG5cdFx0XHR9XG5cblx0XHRcdGF3YWl0IHRoaXMuc3dTdWJzY3JpcHRpb25zUmVwb3NpdG9yeS5pbnNlcnQoe1xuXHRcdFx0XHRpZDogdGhpcy5pZFNlcnZpY2UuZ2VuKCksXG5cdFx0XHRcdHVzZXJJZDogbWUuaWQsXG5cdFx0XHRcdGVuZHBvaW50OiBwcy5lbmRwb2ludCxcblx0XHRcdFx0YXV0aDogcHMuYXV0aCxcblx0XHRcdFx0cHVibGlja2V5OiBwcy5wdWJsaWNrZXksXG5cdFx0XHRcdHNlbmRSZWFkTWVzc2FnZTogcHMuc2VuZFJlYWRNZXNzYWdlLFxuXHRcdFx0fSk7XG5cblx0XHRcdHRoaXMucHVzaE5vdGlmaWNhdGlvblNlcnZpY2UucmVmcmVzaENhY2hlKG1lLmlkKTtcblxuXHRcdFx0cmV0dXJuIHtcblx0XHRcdFx0c3RhdGU6ICdzdWJzY3JpYmVkJyBhcyBjb25zdCxcblx0XHRcdFx0a2V5OiB0aGlzLnNlcnZlclNldHRpbmdzLnN3UHVibGljS2V5LFxuXHRcdFx0XHR1c2VySWQ6IG1lLmlkLFxuXHRcdFx0XHRlbmRwb2ludDogcHMuZW5kcG9pbnQsXG5cdFx0XHRcdHNlbmRSZWFkTWVzc2FnZTogcHMuc2VuZFJlYWRNZXNzYWdlLFxuXHRcdFx0fTtcblx0XHR9KTtcblx0fVxufVxuIl0sIm5hbWVzIjpbIkluamVjdCIsIkluamVjdGFibGUiLCJJZFNlcnZpY2UiLCJFbmRwb2ludCIsIkRJIiwiUHVzaE5vdGlmaWNhdGlvblNlcnZpY2UiLCJtZXRhIiwidGFncyIsInJlcXVpcmVDcmVkZW50aWFsIiwic2VjdXJlIiwiZGVzY3JpcHRpb24iLCJyZXMiLCJ0eXBlIiwib3B0aW9uYWwiLCJudWxsYWJsZSIsInByb3BlcnRpZXMiLCJzdGF0ZSIsImVudW0iLCJrZXkiLCJ1c2VySWQiLCJlbmRwb2ludCIsInNlbmRSZWFkTWVzc2FnZSIsInBhcmFtRGVmIiwiYXV0aCIsInB1YmxpY2tleSIsImRlZmF1bHQiLCJyZXF1aXJlZCIsInNlcnZlclNldHRpbmdzIiwic3dTdWJzY3JpcHRpb25zUmVwb3NpdG9yeSIsImlkU2VydmljZSIsInB1c2hOb3RpZmljYXRpb25TZXJ2aWNlIiwicHMiLCJtZSIsImV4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