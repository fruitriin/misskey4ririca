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
import { Endpoint } from "../../../../endpoint-base.js";
import { AbuseReportNotificationRecipientEntityService } from "../../../../../../core/entities/AbuseReportNotificationRecipientEntityService.js";
import { AbuseReportNotificationService } from "../../../../../../core/AbuseReportNotificationService.js";
export const meta = {
    tags: [
        'admin',
        'abuse-report',
        'notification-recipient'
    ],
    requireCredential: true,
    requireModerator: true,
    secure: true,
    kind: 'read:admin:abuse-report:notification-recipient',
    res: {
        type: 'array',
        items: {
            type: 'object',
            ref: 'AbuseReportNotificationRecipient'
        }
    }
};
export const paramDef = {
    type: 'object',
    properties: {
        method: {
            type: 'array',
            items: {
                type: 'string',
                enum: [
                    'email',
                    'webhook'
                ]
            }
        }
    },
    required: []
};
export default class _class extends Endpoint {
    abuseReportNotificationService;
    abuseReportNotificationRecipientEntityService;
    constructor(abuseReportNotificationService, abuseReportNotificationRecipientEntityService){
        super(meta, paramDef, async (ps)=>{
            const recipients = await this.abuseReportNotificationService.fetchRecipients({
                method: ps.method
            });
            return this.abuseReportNotificationRecipientEntityService.packMany(recipients);
        }), this.abuseReportNotificationService = abuseReportNotificationService, this.abuseReportNotificationRecipientEntityService = abuseReportNotificationRecipientEntityService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof AbuseReportNotificationService === "undefined" ? Object : AbuseReportNotificationService,
        typeof AbuseReportNotificationRecipientEntityService === "undefined" ? Object : AbuseReportNotificationRecipientEntityService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9hZG1pbi9hYnVzZS1yZXBvcnQvbm90aWZpY2F0aW9uLXJlY2lwaWVudC9saXN0LnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHsgRW5kcG9pbnQgfSBmcm9tICdAL3NlcnZlci9hcGkvZW5kcG9pbnQtYmFzZS5qcyc7XG5pbXBvcnQge1xuXHRBYnVzZVJlcG9ydE5vdGlmaWNhdGlvblJlY2lwaWVudEVudGl0eVNlcnZpY2UsXG59IGZyb20gJ0AvY29yZS9lbnRpdGllcy9BYnVzZVJlcG9ydE5vdGlmaWNhdGlvblJlY2lwaWVudEVudGl0eVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgQWJ1c2VSZXBvcnROb3RpZmljYXRpb25TZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL0FidXNlUmVwb3J0Tm90aWZpY2F0aW9uU2VydmljZS5qcyc7XG5cbmV4cG9ydCBjb25zdCBtZXRhID0ge1xuXHR0YWdzOiBbJ2FkbWluJywgJ2FidXNlLXJlcG9ydCcsICdub3RpZmljYXRpb24tcmVjaXBpZW50J10sXG5cblx0cmVxdWlyZUNyZWRlbnRpYWw6IHRydWUsXG5cdHJlcXVpcmVNb2RlcmF0b3I6IHRydWUsXG5cdHNlY3VyZTogdHJ1ZSxcblx0a2luZDogJ3JlYWQ6YWRtaW46YWJ1c2UtcmVwb3J0Om5vdGlmaWNhdGlvbi1yZWNpcGllbnQnLFxuXG5cdHJlczoge1xuXHRcdHR5cGU6ICdhcnJheScsXG5cdFx0aXRlbXM6IHtcblx0XHRcdHR5cGU6ICdvYmplY3QnLFxuXHRcdFx0cmVmOiAnQWJ1c2VSZXBvcnROb3RpZmljYXRpb25SZWNpcGllbnQnLFxuXHRcdH0sXG5cdH0sXG59IGFzIGNvbnN0O1xuXG5leHBvcnQgY29uc3QgcGFyYW1EZWYgPSB7XG5cdHR5cGU6ICdvYmplY3QnLFxuXHRwcm9wZXJ0aWVzOiB7XG5cdFx0bWV0aG9kOiB7XG5cdFx0XHR0eXBlOiAnYXJyYXknLFxuXHRcdFx0aXRlbXM6IHtcblx0XHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRcdGVudW06IFsnZW1haWwnLCAnd2ViaG9vayddLFxuXHRcdFx0fSxcblx0XHR9LFxuXHR9LFxuXHRyZXF1aXJlZDogW10sXG59IGFzIGNvbnN0O1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgZGVmYXVsdCBjbGFzcyBleHRlbmRzIEVuZHBvaW50PHR5cGVvZiBtZXRhLCB0eXBlb2YgcGFyYW1EZWY+IHsgLy8gZXNsaW50LWRpc2FibGUtbGluZSBpbXBvcnQvbm8tZGVmYXVsdC1leHBvcnRcblx0Y29uc3RydWN0b3IoXG5cdFx0cHJpdmF0ZSBhYnVzZVJlcG9ydE5vdGlmaWNhdGlvblNlcnZpY2U6IEFidXNlUmVwb3J0Tm90aWZpY2F0aW9uU2VydmljZSxcblx0XHRwcml2YXRlIGFidXNlUmVwb3J0Tm90aWZpY2F0aW9uUmVjaXBpZW50RW50aXR5U2VydmljZTogQWJ1c2VSZXBvcnROb3RpZmljYXRpb25SZWNpcGllbnRFbnRpdHlTZXJ2aWNlLFxuXHQpIHtcblx0XHRzdXBlcihtZXRhLCBwYXJhbURlZiwgYXN5bmMgKHBzKSA9PiB7XG5cdFx0XHRjb25zdCByZWNpcGllbnRzID0gYXdhaXQgdGhpcy5hYnVzZVJlcG9ydE5vdGlmaWNhdGlvblNlcnZpY2UuZmV0Y2hSZWNpcGllbnRzKHsgbWV0aG9kOiBwcy5tZXRob2QgfSk7XG5cdFx0XHRyZXR1cm4gdGhpcy5hYnVzZVJlcG9ydE5vdGlmaWNhdGlvblJlY2lwaWVudEVudGl0eVNlcnZpY2UucGFja01hbnkocmVjaXBpZW50cyk7XG5cdFx0fSk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJJbmplY3RhYmxlIiwiRW5kcG9pbnQiLCJBYnVzZVJlcG9ydE5vdGlmaWNhdGlvblJlY2lwaWVudEVudGl0eVNlcnZpY2UiLCJBYnVzZVJlcG9ydE5vdGlmaWNhdGlvblNlcnZpY2UiLCJtZXRhIiwidGFncyIsInJlcXVpcmVDcmVkZW50aWFsIiwicmVxdWlyZU1vZGVyYXRvciIsInNlY3VyZSIsImtpbmQiLCJyZXMiLCJ0eXBlIiwiaXRlbXMiLCJyZWYiLCJwYXJhbURlZiIsInByb3BlcnRpZXMiLCJtZXRob2QiLCJlbnVtIiwicmVxdWlyZWQiLCJhYnVzZVJlcG9ydE5vdGlmaWNhdGlvblNlcnZpY2UiLCJhYnVzZVJlcG9ydE5vdGlmaWNhdGlvblJlY2lwaWVudEVudGl0eVNlcnZpY2UiLCJwcyIsInJlY2lwaWVudHMiLCJmZXRjaFJlY2lwaWVudHMiLCJwYWNrTWFueSJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBU0EsVUFBVSxRQUFRLGlCQUFpQjtBQUM1QyxTQUFTQyxRQUFRLFFBQVEsK0JBQWdDO0FBQ3pELFNBQ0NDLDZDQUE2QyxRQUN2QyxtRkFBbUU7QUFDMUUsU0FBU0MsOEJBQThCLFFBQVEsMkRBQTJDO0FBRTFGLE9BQU8sTUFBTUMsT0FBTztJQUNuQkMsTUFBTTtRQUFDO1FBQVM7UUFBZ0I7S0FBeUI7SUFFekRDLG1CQUFtQjtJQUNuQkMsa0JBQWtCO0lBQ2xCQyxRQUFRO0lBQ1JDLE1BQU07SUFFTkMsS0FBSztRQUNKQyxNQUFNO1FBQ05DLE9BQU87WUFDTkQsTUFBTTtZQUNORSxLQUFLO1FBQ047SUFDRDtBQUNELEVBQVc7QUFFWCxPQUFPLE1BQU1DLFdBQVc7SUFDdkJILE1BQU07SUFDTkksWUFBWTtRQUNYQyxRQUFRO1lBQ1BMLE1BQU07WUFDTkMsT0FBTztnQkFDTkQsTUFBTTtnQkFDTk0sTUFBTTtvQkFBQztvQkFBUztpQkFBVTtZQUMzQjtRQUNEO0lBQ0Q7SUFDQUMsVUFBVSxFQUFFO0FBQ2IsRUFBVztBQUdYLGVBQWUscUJBQWNqQjs7O0lBQzVCLFlBQ0MsQUFBUWtCLDhCQUE4RCxFQUN0RSxBQUFRQyw2Q0FBNEYsQ0FDbkc7UUFDRCxLQUFLLENBQUNoQixNQUFNVSxVQUFVLE9BQU9PO1lBQzVCLE1BQU1DLGFBQWEsTUFBTSxJQUFJLENBQUNILDhCQUE4QixDQUFDSSxlQUFlLENBQUM7Z0JBQUVQLFFBQVFLLEdBQUdMLE1BQU07WUFBQztZQUNqRyxPQUFPLElBQUksQ0FBQ0ksNkNBQTZDLENBQUNJLFFBQVEsQ0FBQ0Y7UUFDcEUsU0FOUUgsaUNBQUFBLHFDQUNBQyxnREFBQUE7SUFNVDtBQUNEIn0=