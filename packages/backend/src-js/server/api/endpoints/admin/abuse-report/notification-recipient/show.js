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
import { ApiError } from "../../../../error.js";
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
        type: 'object',
        ref: 'AbuseReportNotificationRecipient'
    },
    errors: {
        noSuchRecipient: {
            message: 'No such recipient.',
            code: 'NO_SUCH_RECIPIENT',
            id: '013de6a8-f757-04cb-4d73-cc2a7e3368e4',
            kind: 'server',
            httpStatusCode: 404
        }
    }
};
export const paramDef = {
    type: 'object',
    properties: {
        id: {
            type: 'string',
            format: 'misskey:id'
        }
    },
    required: [
        'id'
    ]
};
export default class _class extends Endpoint {
    abuseReportNotificationService;
    abuseReportNotificationRecipientEntityService;
    constructor(abuseReportNotificationService, abuseReportNotificationRecipientEntityService){
        super(meta, paramDef, async (ps)=>{
            const recipients = await this.abuseReportNotificationService.fetchRecipients({
                ids: [
                    ps.id
                ]
            });
            if (recipients.length === 0) {
                throw new ApiError(meta.errors.noSuchRecipient);
            }
            return this.abuseReportNotificationRecipientEntityService.pack(recipients[0]);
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

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9hZG1pbi9hYnVzZS1yZXBvcnQvbm90aWZpY2F0aW9uLXJlY2lwaWVudC9zaG93LnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHsgRW5kcG9pbnQgfSBmcm9tICdAL3NlcnZlci9hcGkvZW5kcG9pbnQtYmFzZS5qcyc7XG5pbXBvcnQge1xuXHRBYnVzZVJlcG9ydE5vdGlmaWNhdGlvblJlY2lwaWVudEVudGl0eVNlcnZpY2UsXG59IGZyb20gJ0AvY29yZS9lbnRpdGllcy9BYnVzZVJlcG9ydE5vdGlmaWNhdGlvblJlY2lwaWVudEVudGl0eVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgQWJ1c2VSZXBvcnROb3RpZmljYXRpb25TZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL0FidXNlUmVwb3J0Tm90aWZpY2F0aW9uU2VydmljZS5qcyc7XG5pbXBvcnQgeyBBcGlFcnJvciB9IGZyb20gJ0Avc2VydmVyL2FwaS9lcnJvci5qcyc7XG5cbmV4cG9ydCBjb25zdCBtZXRhID0ge1xuXHR0YWdzOiBbJ2FkbWluJywgJ2FidXNlLXJlcG9ydCcsICdub3RpZmljYXRpb24tcmVjaXBpZW50J10sXG5cblx0cmVxdWlyZUNyZWRlbnRpYWw6IHRydWUsXG5cdHJlcXVpcmVNb2RlcmF0b3I6IHRydWUsXG5cdHNlY3VyZTogdHJ1ZSxcblx0a2luZDogJ3JlYWQ6YWRtaW46YWJ1c2UtcmVwb3J0Om5vdGlmaWNhdGlvbi1yZWNpcGllbnQnLFxuXG5cdHJlczoge1xuXHRcdHR5cGU6ICdvYmplY3QnLFxuXHRcdHJlZjogJ0FidXNlUmVwb3J0Tm90aWZpY2F0aW9uUmVjaXBpZW50Jyxcblx0fSxcblxuXHRlcnJvcnM6IHtcblx0XHRub1N1Y2hSZWNpcGllbnQ6IHtcblx0XHRcdG1lc3NhZ2U6ICdObyBzdWNoIHJlY2lwaWVudC4nLFxuXHRcdFx0Y29kZTogJ05PX1NVQ0hfUkVDSVBJRU5UJyxcblx0XHRcdGlkOiAnMDEzZGU2YTgtZjc1Ny0wNGNiLTRkNzMtY2MyYTdlMzM2OGU0Jyxcblx0XHRcdGtpbmQ6ICdzZXJ2ZXInLFxuXHRcdFx0aHR0cFN0YXR1c0NvZGU6IDQwNCxcblx0XHR9LFxuXHR9LFxufSBhcyBjb25zdDtcblxuZXhwb3J0IGNvbnN0IHBhcmFtRGVmID0ge1xuXHR0eXBlOiAnb2JqZWN0Jyxcblx0cHJvcGVydGllczoge1xuXHRcdGlkOiB7XG5cdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdGZvcm1hdDogJ21pc3NrZXk6aWQnLFxuXHRcdH0sXG5cdH0sXG5cdHJlcXVpcmVkOiBbJ2lkJ10sXG59IGFzIGNvbnN0O1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgZGVmYXVsdCBjbGFzcyBleHRlbmRzIEVuZHBvaW50PHR5cGVvZiBtZXRhLCB0eXBlb2YgcGFyYW1EZWY+IHsgLy8gZXNsaW50LWRpc2FibGUtbGluZSBpbXBvcnQvbm8tZGVmYXVsdC1leHBvcnRcblx0Y29uc3RydWN0b3IoXG5cdFx0cHJpdmF0ZSBhYnVzZVJlcG9ydE5vdGlmaWNhdGlvblNlcnZpY2U6IEFidXNlUmVwb3J0Tm90aWZpY2F0aW9uU2VydmljZSxcblx0XHRwcml2YXRlIGFidXNlUmVwb3J0Tm90aWZpY2F0aW9uUmVjaXBpZW50RW50aXR5U2VydmljZTogQWJ1c2VSZXBvcnROb3RpZmljYXRpb25SZWNpcGllbnRFbnRpdHlTZXJ2aWNlLFxuXHQpIHtcblx0XHRzdXBlcihtZXRhLCBwYXJhbURlZiwgYXN5bmMgKHBzKSA9PiB7XG5cdFx0XHRjb25zdCByZWNpcGllbnRzID0gYXdhaXQgdGhpcy5hYnVzZVJlcG9ydE5vdGlmaWNhdGlvblNlcnZpY2UuZmV0Y2hSZWNpcGllbnRzKHsgaWRzOiBbcHMuaWRdIH0pO1xuXHRcdFx0aWYgKHJlY2lwaWVudHMubGVuZ3RoID09PSAwKSB7XG5cdFx0XHRcdHRocm93IG5ldyBBcGlFcnJvcihtZXRhLmVycm9ycy5ub1N1Y2hSZWNpcGllbnQpO1xuXHRcdFx0fVxuXG5cdFx0XHRyZXR1cm4gdGhpcy5hYnVzZVJlcG9ydE5vdGlmaWNhdGlvblJlY2lwaWVudEVudGl0eVNlcnZpY2UucGFjayhyZWNpcGllbnRzWzBdKTtcblx0XHR9KTtcblx0fVxufVxuIl0sIm5hbWVzIjpbIkluamVjdGFibGUiLCJFbmRwb2ludCIsIkFidXNlUmVwb3J0Tm90aWZpY2F0aW9uUmVjaXBpZW50RW50aXR5U2VydmljZSIsIkFidXNlUmVwb3J0Tm90aWZpY2F0aW9uU2VydmljZSIsIkFwaUVycm9yIiwibWV0YSIsInRhZ3MiLCJyZXF1aXJlQ3JlZGVudGlhbCIsInJlcXVpcmVNb2RlcmF0b3IiLCJzZWN1cmUiLCJraW5kIiwicmVzIiwidHlwZSIsInJlZiIsImVycm9ycyIsIm5vU3VjaFJlY2lwaWVudCIsIm1lc3NhZ2UiLCJjb2RlIiwiaWQiLCJodHRwU3RhdHVzQ29kZSIsInBhcmFtRGVmIiwicHJvcGVydGllcyIsImZvcm1hdCIsInJlcXVpcmVkIiwiYWJ1c2VSZXBvcnROb3RpZmljYXRpb25TZXJ2aWNlIiwiYWJ1c2VSZXBvcnROb3RpZmljYXRpb25SZWNpcGllbnRFbnRpdHlTZXJ2aWNlIiwicHMiLCJyZWNpcGllbnRzIiwiZmV0Y2hSZWNpcGllbnRzIiwiaWRzIiwibGVuZ3RoIiwicGFjayJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBU0EsVUFBVSxRQUFRLGlCQUFpQjtBQUM1QyxTQUFTQyxRQUFRLFFBQVEsK0JBQWdDO0FBQ3pELFNBQ0NDLDZDQUE2QyxRQUN2QyxtRkFBbUU7QUFDMUUsU0FBU0MsOEJBQThCLFFBQVEsMkRBQTJDO0FBQzFGLFNBQVNDLFFBQVEsUUFBUSx1QkFBd0I7QUFFakQsT0FBTyxNQUFNQyxPQUFPO0lBQ25CQyxNQUFNO1FBQUM7UUFBUztRQUFnQjtLQUF5QjtJQUV6REMsbUJBQW1CO0lBQ25CQyxrQkFBa0I7SUFDbEJDLFFBQVE7SUFDUkMsTUFBTTtJQUVOQyxLQUFLO1FBQ0pDLE1BQU07UUFDTkMsS0FBSztJQUNOO0lBRUFDLFFBQVE7UUFDUEMsaUJBQWlCO1lBQ2hCQyxTQUFTO1lBQ1RDLE1BQU07WUFDTkMsSUFBSTtZQUNKUixNQUFNO1lBQ05TLGdCQUFnQjtRQUNqQjtJQUNEO0FBQ0QsRUFBVztBQUVYLE9BQU8sTUFBTUMsV0FBVztJQUN2QlIsTUFBTTtJQUNOUyxZQUFZO1FBQ1hILElBQUk7WUFDSE4sTUFBTTtZQUNOVSxRQUFRO1FBQ1Q7SUFDRDtJQUNBQyxVQUFVO1FBQUM7S0FBSztBQUNqQixFQUFXO0FBR1gsZUFBZSxxQkFBY3RCOzs7SUFDNUIsWUFDQyxBQUFRdUIsOEJBQThELEVBQ3RFLEFBQVFDLDZDQUE0RixDQUNuRztRQUNELEtBQUssQ0FBQ3BCLE1BQU1lLFVBQVUsT0FBT007WUFDNUIsTUFBTUMsYUFBYSxNQUFNLElBQUksQ0FBQ0gsOEJBQThCLENBQUNJLGVBQWUsQ0FBQztnQkFBRUMsS0FBSztvQkFBQ0gsR0FBR1IsRUFBRTtpQkFBQztZQUFDO1lBQzVGLElBQUlTLFdBQVdHLE1BQU0sS0FBSyxHQUFHO2dCQUM1QixNQUFNLElBQUkxQixTQUFTQyxLQUFLUyxNQUFNLENBQUNDLGVBQWU7WUFDL0M7WUFFQSxPQUFPLElBQUksQ0FBQ1UsNkNBQTZDLENBQUNNLElBQUksQ0FBQ0osVUFBVSxDQUFDLEVBQUU7UUFDN0UsU0FWUUgsaUNBQUFBLHFDQUNBQyxnREFBQUE7SUFVVDtBQUNEIn0=