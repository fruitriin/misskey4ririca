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
import { Endpoint } from "../../../../endpoint-base.js";
import { ApiError } from "../../../../error.js";
import { AbuseReportNotificationRecipientEntityService } from "../../../../../../core/entities/AbuseReportNotificationRecipientEntityService.js";
import { AbuseReportNotificationService } from "../../../../../../core/AbuseReportNotificationService.js";
import { DI } from "../../../../../../di-symbols.js";
export const meta = {
    tags: [
        'admin',
        'abuse-report',
        'notification-recipient'
    ],
    requireCredential: true,
    requireModerator: true,
    secure: true,
    kind: 'write:admin:abuse-report:notification-recipient',
    res: {
        type: 'object',
        ref: 'AbuseReportNotificationRecipient'
    },
    errors: {
        correlationCheckEmail: {
            message: 'If "method" is email, "userId" must be set.',
            code: 'CORRELATION_CHECK_EMAIL',
            id: '348bb8ae-575a-6fe9-4327-5811999def8f',
            httpStatusCode: 400
        },
        correlationCheckWebhook: {
            message: 'If "method" is webhook, "systemWebhookId" must be set.',
            code: 'CORRELATION_CHECK_WEBHOOK',
            id: 'b0c15051-de2d-29ef-260c-9585cddd701a',
            httpStatusCode: 400
        },
        emailAddressNotSet: {
            message: 'Email address is not set.',
            code: 'EMAIL_ADDRESS_NOT_SET',
            id: '7cc1d85e-2f58-fc31-b644-3de8d0d3421f',
            httpStatusCode: 400
        }
    }
};
export const paramDef = {
    type: 'object',
    properties: {
        id: {
            type: 'string',
            format: 'misskey:id'
        },
        isActive: {
            type: 'boolean'
        },
        name: {
            type: 'string',
            minLength: 1,
            maxLength: 255
        },
        method: {
            type: 'string',
            enum: [
                'email',
                'webhook'
            ]
        },
        userId: {
            type: 'string',
            format: 'misskey:id'
        },
        systemWebhookId: {
            type: 'string',
            format: 'misskey:id'
        }
    },
    required: [
        'id',
        'isActive',
        'name',
        'method'
    ]
};
export default class _class extends Endpoint {
    userProfilesRepository;
    abuseReportNotificationService;
    abuseReportNotificationRecipientEntityService;
    constructor(userProfilesRepository, abuseReportNotificationService, abuseReportNotificationRecipientEntityService){
        super(meta, paramDef, async (ps, me)=>{
            if (ps.method === 'email') {
                const userProfile = await this.userProfilesRepository.findOneBy({
                    userId: ps.userId
                });
                if (!ps.userId || !userProfile) {
                    throw new ApiError(meta.errors.correlationCheckEmail);
                }
                if (!userProfile.email || !userProfile.emailVerified) {
                    throw new ApiError(meta.errors.emailAddressNotSet);
                }
            }
            if (ps.method === 'webhook' && !ps.systemWebhookId) {
                throw new ApiError(meta.errors.correlationCheckWebhook);
            }
            const userId = ps.method === 'email' ? ps.userId : null;
            const systemWebhookId = ps.method === 'webhook' ? ps.systemWebhookId : null;
            const result = await this.abuseReportNotificationService.updateRecipient({
                id: ps.id,
                isActive: ps.isActive,
                name: ps.name,
                method: ps.method,
                userId: userId ?? null,
                systemWebhookId: systemWebhookId ?? null
            }, me);
            return this.abuseReportNotificationRecipientEntityService.pack(result);
        }), this.userProfilesRepository = userProfilesRepository, this.abuseReportNotificationService = abuseReportNotificationService, this.abuseReportNotificationRecipientEntityService = abuseReportNotificationRecipientEntityService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.userProfilesRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof UserProfilesRepository === "undefined" ? Object : UserProfilesRepository,
        typeof AbuseReportNotificationService === "undefined" ? Object : AbuseReportNotificationService,
        typeof AbuseReportNotificationRecipientEntityService === "undefined" ? Object : AbuseReportNotificationRecipientEntityService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9hZG1pbi9hYnVzZS1yZXBvcnQvbm90aWZpY2F0aW9uLXJlY2lwaWVudC91cGRhdGUudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEluamVjdCwgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB7IEVuZHBvaW50IH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL2VuZHBvaW50LWJhc2UuanMnO1xuaW1wb3J0IHsgQXBpRXJyb3IgfSBmcm9tICdAL3NlcnZlci9hcGkvZXJyb3IuanMnO1xuaW1wb3J0IHtcblx0QWJ1c2VSZXBvcnROb3RpZmljYXRpb25SZWNpcGllbnRFbnRpdHlTZXJ2aWNlLFxufSBmcm9tICdAL2NvcmUvZW50aXRpZXMvQWJ1c2VSZXBvcnROb3RpZmljYXRpb25SZWNpcGllbnRFbnRpdHlTZXJ2aWNlLmpzJztcbmltcG9ydCB7IEFidXNlUmVwb3J0Tm90aWZpY2F0aW9uU2VydmljZSB9IGZyb20gJ0AvY29yZS9BYnVzZVJlcG9ydE5vdGlmaWNhdGlvblNlcnZpY2UuanMnO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuaW1wb3J0IHR5cGUgeyBVc2VyUHJvZmlsZXNSZXBvc2l0b3J5IH0gZnJvbSAnQC9tb2RlbHMvXy5qcyc7XG5cbmV4cG9ydCBjb25zdCBtZXRhID0ge1xuXHR0YWdzOiBbJ2FkbWluJywgJ2FidXNlLXJlcG9ydCcsICdub3RpZmljYXRpb24tcmVjaXBpZW50J10sXG5cblx0cmVxdWlyZUNyZWRlbnRpYWw6IHRydWUsXG5cdHJlcXVpcmVNb2RlcmF0b3I6IHRydWUsXG5cdHNlY3VyZTogdHJ1ZSxcblx0a2luZDogJ3dyaXRlOmFkbWluOmFidXNlLXJlcG9ydDpub3RpZmljYXRpb24tcmVjaXBpZW50JyxcblxuXHRyZXM6IHtcblx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRyZWY6ICdBYnVzZVJlcG9ydE5vdGlmaWNhdGlvblJlY2lwaWVudCcsXG5cdH0sXG5cblx0ZXJyb3JzOiB7XG5cdFx0Y29ycmVsYXRpb25DaGVja0VtYWlsOiB7XG5cdFx0XHRtZXNzYWdlOiAnSWYgXCJtZXRob2RcIiBpcyBlbWFpbCwgXCJ1c2VySWRcIiBtdXN0IGJlIHNldC4nLFxuXHRcdFx0Y29kZTogJ0NPUlJFTEFUSU9OX0NIRUNLX0VNQUlMJyxcblx0XHRcdGlkOiAnMzQ4YmI4YWUtNTc1YS02ZmU5LTQzMjctNTgxMTk5OWRlZjhmJyxcblx0XHRcdGh0dHBTdGF0dXNDb2RlOiA0MDAsXG5cdFx0fSxcblx0XHRjb3JyZWxhdGlvbkNoZWNrV2ViaG9vazoge1xuXHRcdFx0bWVzc2FnZTogJ0lmIFwibWV0aG9kXCIgaXMgd2ViaG9vaywgXCJzeXN0ZW1XZWJob29rSWRcIiBtdXN0IGJlIHNldC4nLFxuXHRcdFx0Y29kZTogJ0NPUlJFTEFUSU9OX0NIRUNLX1dFQkhPT0snLFxuXHRcdFx0aWQ6ICdiMGMxNTA1MS1kZTJkLTI5ZWYtMjYwYy05NTg1Y2RkZDcwMWEnLFxuXHRcdFx0aHR0cFN0YXR1c0NvZGU6IDQwMCxcblx0XHR9LFxuXHRcdGVtYWlsQWRkcmVzc05vdFNldDoge1xuXHRcdFx0bWVzc2FnZTogJ0VtYWlsIGFkZHJlc3MgaXMgbm90IHNldC4nLFxuXHRcdFx0Y29kZTogJ0VNQUlMX0FERFJFU1NfTk9UX1NFVCcsXG5cdFx0XHRpZDogJzdjYzFkODVlLTJmNTgtZmMzMS1iNjQ0LTNkZThkMGQzNDIxZicsXG5cdFx0XHRodHRwU3RhdHVzQ29kZTogNDAwLFxuXHRcdH0sXG5cdH0sXG59IGFzIGNvbnN0O1xuXG5leHBvcnQgY29uc3QgcGFyYW1EZWYgPSB7XG5cdHR5cGU6ICdvYmplY3QnLFxuXHRwcm9wZXJ0aWVzOiB7XG5cdFx0aWQ6IHtcblx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0Zm9ybWF0OiAnbWlzc2tleTppZCcsXG5cdFx0fSxcblx0XHRpc0FjdGl2ZToge1xuXHRcdFx0dHlwZTogJ2Jvb2xlYW4nLFxuXHRcdH0sXG5cdFx0bmFtZToge1xuXHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRtaW5MZW5ndGg6IDEsXG5cdFx0XHRtYXhMZW5ndGg6IDI1NSxcblx0XHR9LFxuXHRcdG1ldGhvZDoge1xuXHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRlbnVtOiBbJ2VtYWlsJywgJ3dlYmhvb2snXSxcblx0XHR9LFxuXHRcdHVzZXJJZDoge1xuXHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRmb3JtYXQ6ICdtaXNza2V5OmlkJyxcblx0XHR9LFxuXHRcdHN5c3RlbVdlYmhvb2tJZDoge1xuXHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRmb3JtYXQ6ICdtaXNza2V5OmlkJyxcblx0XHR9LFxuXHR9LFxuXHRyZXF1aXJlZDogW1xuXHRcdCdpZCcsXG5cdFx0J2lzQWN0aXZlJyxcblx0XHQnbmFtZScsXG5cdFx0J21ldGhvZCcsXG5cdF0sXG59IGFzIGNvbnN0O1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgZGVmYXVsdCBjbGFzcyBleHRlbmRzIEVuZHBvaW50PHR5cGVvZiBtZXRhLCB0eXBlb2YgcGFyYW1EZWY+IHsgLy8gZXNsaW50LWRpc2FibGUtbGluZSBpbXBvcnQvbm8tZGVmYXVsdC1leHBvcnRcblx0Y29uc3RydWN0b3IoXG5cdFx0QEluamVjdChESS51c2VyUHJvZmlsZXNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgdXNlclByb2ZpbGVzUmVwb3NpdG9yeTogVXNlclByb2ZpbGVzUmVwb3NpdG9yeSxcblx0XHRwcml2YXRlIGFidXNlUmVwb3J0Tm90aWZpY2F0aW9uU2VydmljZTogQWJ1c2VSZXBvcnROb3RpZmljYXRpb25TZXJ2aWNlLFxuXHRcdHByaXZhdGUgYWJ1c2VSZXBvcnROb3RpZmljYXRpb25SZWNpcGllbnRFbnRpdHlTZXJ2aWNlOiBBYnVzZVJlcG9ydE5vdGlmaWNhdGlvblJlY2lwaWVudEVudGl0eVNlcnZpY2UsXG5cdCkge1xuXHRcdHN1cGVyKG1ldGEsIHBhcmFtRGVmLCBhc3luYyAocHMsIG1lKSA9PiB7XG5cdFx0XHRpZiAocHMubWV0aG9kID09PSAnZW1haWwnKSB7XG5cdFx0XHRcdGNvbnN0IHVzZXJQcm9maWxlID0gYXdhaXQgdGhpcy51c2VyUHJvZmlsZXNSZXBvc2l0b3J5LmZpbmRPbmVCeSh7IHVzZXJJZDogcHMudXNlcklkIH0pO1xuXHRcdFx0XHRpZiAoIXBzLnVzZXJJZCB8fCAhdXNlclByb2ZpbGUpIHtcblx0XHRcdFx0XHR0aHJvdyBuZXcgQXBpRXJyb3IobWV0YS5lcnJvcnMuY29ycmVsYXRpb25DaGVja0VtYWlsKTtcblx0XHRcdFx0fVxuXG5cdFx0XHRcdGlmICghdXNlclByb2ZpbGUuZW1haWwgfHwgIXVzZXJQcm9maWxlLmVtYWlsVmVyaWZpZWQpIHtcblx0XHRcdFx0XHR0aHJvdyBuZXcgQXBpRXJyb3IobWV0YS5lcnJvcnMuZW1haWxBZGRyZXNzTm90U2V0KTtcblx0XHRcdFx0fVxuXHRcdFx0fVxuXG5cdFx0XHRpZiAocHMubWV0aG9kID09PSAnd2ViaG9vaycgJiYgIXBzLnN5c3RlbVdlYmhvb2tJZCkge1xuXHRcdFx0XHR0aHJvdyBuZXcgQXBpRXJyb3IobWV0YS5lcnJvcnMuY29ycmVsYXRpb25DaGVja1dlYmhvb2spO1xuXHRcdFx0fVxuXG5cdFx0XHRjb25zdCB1c2VySWQgPSBwcy5tZXRob2QgPT09ICdlbWFpbCcgPyBwcy51c2VySWQgOiBudWxsO1xuXHRcdFx0Y29uc3Qgc3lzdGVtV2ViaG9va0lkID0gcHMubWV0aG9kID09PSAnd2ViaG9vaycgPyBwcy5zeXN0ZW1XZWJob29rSWQgOiBudWxsO1xuXHRcdFx0Y29uc3QgcmVzdWx0ID0gYXdhaXQgdGhpcy5hYnVzZVJlcG9ydE5vdGlmaWNhdGlvblNlcnZpY2UudXBkYXRlUmVjaXBpZW50KFxuXHRcdFx0XHR7XG5cdFx0XHRcdFx0aWQ6IHBzLmlkLFxuXHRcdFx0XHRcdGlzQWN0aXZlOiBwcy5pc0FjdGl2ZSxcblx0XHRcdFx0XHRuYW1lOiBwcy5uYW1lLFxuXHRcdFx0XHRcdG1ldGhvZDogcHMubWV0aG9kLFxuXHRcdFx0XHRcdHVzZXJJZDogdXNlcklkID8/IG51bGwsXG5cdFx0XHRcdFx0c3lzdGVtV2ViaG9va0lkOiBzeXN0ZW1XZWJob29rSWQgPz8gbnVsbCxcblx0XHRcdFx0fSxcblx0XHRcdFx0bWUsXG5cdFx0XHQpO1xuXG5cdFx0XHRyZXR1cm4gdGhpcy5hYnVzZVJlcG9ydE5vdGlmaWNhdGlvblJlY2lwaWVudEVudGl0eVNlcnZpY2UucGFjayhyZXN1bHQpO1xuXHRcdH0pO1xuXHR9XG59XG4iXSwibmFtZXMiOlsiSW5qZWN0IiwiSW5qZWN0YWJsZSIsIkVuZHBvaW50IiwiQXBpRXJyb3IiLCJBYnVzZVJlcG9ydE5vdGlmaWNhdGlvblJlY2lwaWVudEVudGl0eVNlcnZpY2UiLCJBYnVzZVJlcG9ydE5vdGlmaWNhdGlvblNlcnZpY2UiLCJESSIsIm1ldGEiLCJ0YWdzIiwicmVxdWlyZUNyZWRlbnRpYWwiLCJyZXF1aXJlTW9kZXJhdG9yIiwic2VjdXJlIiwia2luZCIsInJlcyIsInR5cGUiLCJyZWYiLCJlcnJvcnMiLCJjb3JyZWxhdGlvbkNoZWNrRW1haWwiLCJtZXNzYWdlIiwiY29kZSIsImlkIiwiaHR0cFN0YXR1c0NvZGUiLCJjb3JyZWxhdGlvbkNoZWNrV2ViaG9vayIsImVtYWlsQWRkcmVzc05vdFNldCIsInBhcmFtRGVmIiwicHJvcGVydGllcyIsImZvcm1hdCIsImlzQWN0aXZlIiwibmFtZSIsIm1pbkxlbmd0aCIsIm1heExlbmd0aCIsIm1ldGhvZCIsImVudW0iLCJ1c2VySWQiLCJzeXN0ZW1XZWJob29rSWQiLCJyZXF1aXJlZCIsInVzZXJQcm9maWxlc1JlcG9zaXRvcnkiLCJhYnVzZVJlcG9ydE5vdGlmaWNhdGlvblNlcnZpY2UiLCJhYnVzZVJlcG9ydE5vdGlmaWNhdGlvblJlY2lwaWVudEVudGl0eVNlcnZpY2UiLCJwcyIsIm1lIiwidXNlclByb2ZpbGUiLCJmaW5kT25lQnkiLCJlbWFpbCIsImVtYWlsVmVyaWZpZWQiLCJyZXN1bHQiLCJ1cGRhdGVSZWNpcGllbnQiLCJwYWNrIl0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLE1BQU0sRUFBRUMsVUFBVSxRQUFRLGlCQUFpQjtBQUNwRCxTQUFTQyxRQUFRLFFBQVEsK0JBQWdDO0FBQ3pELFNBQVNDLFFBQVEsUUFBUSx1QkFBd0I7QUFDakQsU0FDQ0MsNkNBQTZDLFFBQ3ZDLG1GQUFtRTtBQUMxRSxTQUFTQyw4QkFBOEIsUUFBUSwyREFBMkM7QUFDMUYsU0FBU0MsRUFBRSxRQUFRLGtDQUFrQjtBQUdyQyxPQUFPLE1BQU1DLE9BQU87SUFDbkJDLE1BQU07UUFBQztRQUFTO1FBQWdCO0tBQXlCO0lBRXpEQyxtQkFBbUI7SUFDbkJDLGtCQUFrQjtJQUNsQkMsUUFBUTtJQUNSQyxNQUFNO0lBRU5DLEtBQUs7UUFDSkMsTUFBTTtRQUNOQyxLQUFLO0lBQ047SUFFQUMsUUFBUTtRQUNQQyx1QkFBdUI7WUFDdEJDLFNBQVM7WUFDVEMsTUFBTTtZQUNOQyxJQUFJO1lBQ0pDLGdCQUFnQjtRQUNqQjtRQUNBQyx5QkFBeUI7WUFDeEJKLFNBQVM7WUFDVEMsTUFBTTtZQUNOQyxJQUFJO1lBQ0pDLGdCQUFnQjtRQUNqQjtRQUNBRSxvQkFBb0I7WUFDbkJMLFNBQVM7WUFDVEMsTUFBTTtZQUNOQyxJQUFJO1lBQ0pDLGdCQUFnQjtRQUNqQjtJQUNEO0FBQ0QsRUFBVztBQUVYLE9BQU8sTUFBTUcsV0FBVztJQUN2QlYsTUFBTTtJQUNOVyxZQUFZO1FBQ1hMLElBQUk7WUFDSE4sTUFBTTtZQUNOWSxRQUFRO1FBQ1Q7UUFDQUMsVUFBVTtZQUNUYixNQUFNO1FBQ1A7UUFDQWMsTUFBTTtZQUNMZCxNQUFNO1lBQ05lLFdBQVc7WUFDWEMsV0FBVztRQUNaO1FBQ0FDLFFBQVE7WUFDUGpCLE1BQU07WUFDTmtCLE1BQU07Z0JBQUM7Z0JBQVM7YUFBVTtRQUMzQjtRQUNBQyxRQUFRO1lBQ1BuQixNQUFNO1lBQ05ZLFFBQVE7UUFDVDtRQUNBUSxpQkFBaUI7WUFDaEJwQixNQUFNO1lBQ05ZLFFBQVE7UUFDVDtJQUNEO0lBQ0FTLFVBQVU7UUFDVDtRQUNBO1FBQ0E7UUFDQTtLQUNBO0FBQ0YsRUFBVztBQUdYLGVBQWUscUJBQWNqQzs7OztJQUM1QixZQUNDLEFBQ1FrQyxzQkFBOEMsRUFDdEQsQUFBUUMsOEJBQThELEVBQ3RFLEFBQVFDLDZDQUE0RixDQUNuRztRQUNELEtBQUssQ0FBQy9CLE1BQU1pQixVQUFVLE9BQU9lLElBQUlDO1lBQ2hDLElBQUlELEdBQUdSLE1BQU0sS0FBSyxTQUFTO2dCQUMxQixNQUFNVSxjQUFjLE1BQU0sSUFBSSxDQUFDTCxzQkFBc0IsQ0FBQ00sU0FBUyxDQUFDO29CQUFFVCxRQUFRTSxHQUFHTixNQUFNO2dCQUFDO2dCQUNwRixJQUFJLENBQUNNLEdBQUdOLE1BQU0sSUFBSSxDQUFDUSxhQUFhO29CQUMvQixNQUFNLElBQUl0QyxTQUFTSSxLQUFLUyxNQUFNLENBQUNDLHFCQUFxQjtnQkFDckQ7Z0JBRUEsSUFBSSxDQUFDd0IsWUFBWUUsS0FBSyxJQUFJLENBQUNGLFlBQVlHLGFBQWEsRUFBRTtvQkFDckQsTUFBTSxJQUFJekMsU0FBU0ksS0FBS1MsTUFBTSxDQUFDTyxrQkFBa0I7Z0JBQ2xEO1lBQ0Q7WUFFQSxJQUFJZ0IsR0FBR1IsTUFBTSxLQUFLLGFBQWEsQ0FBQ1EsR0FBR0wsZUFBZSxFQUFFO2dCQUNuRCxNQUFNLElBQUkvQixTQUFTSSxLQUFLUyxNQUFNLENBQUNNLHVCQUF1QjtZQUN2RDtZQUVBLE1BQU1XLFNBQVNNLEdBQUdSLE1BQU0sS0FBSyxVQUFVUSxHQUFHTixNQUFNLEdBQUc7WUFDbkQsTUFBTUMsa0JBQWtCSyxHQUFHUixNQUFNLEtBQUssWUFBWVEsR0FBR0wsZUFBZSxHQUFHO1lBQ3ZFLE1BQU1XLFNBQVMsTUFBTSxJQUFJLENBQUNSLDhCQUE4QixDQUFDUyxlQUFlLENBQ3ZFO2dCQUNDMUIsSUFBSW1CLEdBQUduQixFQUFFO2dCQUNUTyxVQUFVWSxHQUFHWixRQUFRO2dCQUNyQkMsTUFBTVcsR0FBR1gsSUFBSTtnQkFDYkcsUUFBUVEsR0FBR1IsTUFBTTtnQkFDakJFLFFBQVFBLFVBQVU7Z0JBQ2xCQyxpQkFBaUJBLG1CQUFtQjtZQUNyQyxHQUNBTTtZQUdELE9BQU8sSUFBSSxDQUFDRiw2Q0FBNkMsQ0FBQ1MsSUFBSSxDQUFDRjtRQUNoRSxTQW5DUVQseUJBQUFBLDZCQUNBQyxpQ0FBQUEscUNBQ0FDLGdEQUFBQTtJQWtDVDtBQUNEOzs7MkJBdENhRiJ9