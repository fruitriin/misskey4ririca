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
            const result = await this.abuseReportNotificationService.createRecipient({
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

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9hZG1pbi9hYnVzZS1yZXBvcnQvbm90aWZpY2F0aW9uLXJlY2lwaWVudC9jcmVhdGUudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEluamVjdCwgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB7IEVuZHBvaW50IH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL2VuZHBvaW50LWJhc2UuanMnO1xuaW1wb3J0IHsgQXBpRXJyb3IgfSBmcm9tICdAL3NlcnZlci9hcGkvZXJyb3IuanMnO1xuaW1wb3J0IHtcblx0QWJ1c2VSZXBvcnROb3RpZmljYXRpb25SZWNpcGllbnRFbnRpdHlTZXJ2aWNlLFxufSBmcm9tICdAL2NvcmUvZW50aXRpZXMvQWJ1c2VSZXBvcnROb3RpZmljYXRpb25SZWNpcGllbnRFbnRpdHlTZXJ2aWNlLmpzJztcbmltcG9ydCB7IEFidXNlUmVwb3J0Tm90aWZpY2F0aW9uU2VydmljZSB9IGZyb20gJ0AvY29yZS9BYnVzZVJlcG9ydE5vdGlmaWNhdGlvblNlcnZpY2UuanMnO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuaW1wb3J0IHR5cGUgeyBVc2VyUHJvZmlsZXNSZXBvc2l0b3J5IH0gZnJvbSAnQC9tb2RlbHMvXy5qcyc7XG5cbmV4cG9ydCBjb25zdCBtZXRhID0ge1xuXHR0YWdzOiBbJ2FkbWluJywgJ2FidXNlLXJlcG9ydCcsICdub3RpZmljYXRpb24tcmVjaXBpZW50J10sXG5cblx0cmVxdWlyZUNyZWRlbnRpYWw6IHRydWUsXG5cdHJlcXVpcmVNb2RlcmF0b3I6IHRydWUsXG5cdHNlY3VyZTogdHJ1ZSxcblx0a2luZDogJ3dyaXRlOmFkbWluOmFidXNlLXJlcG9ydDpub3RpZmljYXRpb24tcmVjaXBpZW50JyxcblxuXHRyZXM6IHtcblx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRyZWY6ICdBYnVzZVJlcG9ydE5vdGlmaWNhdGlvblJlY2lwaWVudCcsXG5cdH0sXG5cblx0ZXJyb3JzOiB7XG5cdFx0Y29ycmVsYXRpb25DaGVja0VtYWlsOiB7XG5cdFx0XHRtZXNzYWdlOiAnSWYgXCJtZXRob2RcIiBpcyBlbWFpbCwgXCJ1c2VySWRcIiBtdXN0IGJlIHNldC4nLFxuXHRcdFx0Y29kZTogJ0NPUlJFTEFUSU9OX0NIRUNLX0VNQUlMJyxcblx0XHRcdGlkOiAnMzQ4YmI4YWUtNTc1YS02ZmU5LTQzMjctNTgxMTk5OWRlZjhmJyxcblx0XHRcdGh0dHBTdGF0dXNDb2RlOiA0MDAsXG5cdFx0fSxcblx0XHRjb3JyZWxhdGlvbkNoZWNrV2ViaG9vazoge1xuXHRcdFx0bWVzc2FnZTogJ0lmIFwibWV0aG9kXCIgaXMgd2ViaG9vaywgXCJzeXN0ZW1XZWJob29rSWRcIiBtdXN0IGJlIHNldC4nLFxuXHRcdFx0Y29kZTogJ0NPUlJFTEFUSU9OX0NIRUNLX1dFQkhPT0snLFxuXHRcdFx0aWQ6ICdiMGMxNTA1MS1kZTJkLTI5ZWYtMjYwYy05NTg1Y2RkZDcwMWEnLFxuXHRcdFx0aHR0cFN0YXR1c0NvZGU6IDQwMCxcblx0XHR9LFxuXHRcdGVtYWlsQWRkcmVzc05vdFNldDoge1xuXHRcdFx0bWVzc2FnZTogJ0VtYWlsIGFkZHJlc3MgaXMgbm90IHNldC4nLFxuXHRcdFx0Y29kZTogJ0VNQUlMX0FERFJFU1NfTk9UX1NFVCcsXG5cdFx0XHRpZDogJzdjYzFkODVlLTJmNTgtZmMzMS1iNjQ0LTNkZThkMGQzNDIxZicsXG5cdFx0XHRodHRwU3RhdHVzQ29kZTogNDAwLFxuXHRcdH0sXG5cdH0sXG59IGFzIGNvbnN0O1xuXG5leHBvcnQgY29uc3QgcGFyYW1EZWYgPSB7XG5cdHR5cGU6ICdvYmplY3QnLFxuXHRwcm9wZXJ0aWVzOiB7XG5cdFx0aXNBY3RpdmU6IHtcblx0XHRcdHR5cGU6ICdib29sZWFuJyxcblx0XHR9LFxuXHRcdG5hbWU6IHtcblx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0bWluTGVuZ3RoOiAxLFxuXHRcdFx0bWF4TGVuZ3RoOiAyNTUsXG5cdFx0fSxcblx0XHRtZXRob2Q6IHtcblx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0ZW51bTogWydlbWFpbCcsICd3ZWJob29rJ10sXG5cdFx0fSxcblx0XHR1c2VySWQ6IHtcblx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0Zm9ybWF0OiAnbWlzc2tleTppZCcsXG5cdFx0fSxcblx0XHRzeXN0ZW1XZWJob29rSWQ6IHtcblx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0Zm9ybWF0OiAnbWlzc2tleTppZCcsXG5cdFx0fSxcblx0fSxcblx0cmVxdWlyZWQ6IFtcblx0XHQnaXNBY3RpdmUnLFxuXHRcdCduYW1lJyxcblx0XHQnbWV0aG9kJyxcblx0XSxcbn0gYXMgY29uc3Q7XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBkZWZhdWx0IGNsYXNzIGV4dGVuZHMgRW5kcG9pbnQ8dHlwZW9mIG1ldGEsIHR5cGVvZiBwYXJhbURlZj4geyAvLyBlc2xpbnQtZGlzYWJsZS1saW5lIGltcG9ydC9uby1kZWZhdWx0LWV4cG9ydFxuXHRjb25zdHJ1Y3Rvcihcblx0XHRASW5qZWN0KERJLnVzZXJQcm9maWxlc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSB1c2VyUHJvZmlsZXNSZXBvc2l0b3J5OiBVc2VyUHJvZmlsZXNSZXBvc2l0b3J5LFxuXHRcdHByaXZhdGUgYWJ1c2VSZXBvcnROb3RpZmljYXRpb25TZXJ2aWNlOiBBYnVzZVJlcG9ydE5vdGlmaWNhdGlvblNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBhYnVzZVJlcG9ydE5vdGlmaWNhdGlvblJlY2lwaWVudEVudGl0eVNlcnZpY2U6IEFidXNlUmVwb3J0Tm90aWZpY2F0aW9uUmVjaXBpZW50RW50aXR5U2VydmljZSxcblx0KSB7XG5cdFx0c3VwZXIobWV0YSwgcGFyYW1EZWYsIGFzeW5jIChwcywgbWUpID0+IHtcblx0XHRcdGlmIChwcy5tZXRob2QgPT09ICdlbWFpbCcpIHtcblx0XHRcdFx0Y29uc3QgdXNlclByb2ZpbGUgPSBhd2FpdCB0aGlzLnVzZXJQcm9maWxlc1JlcG9zaXRvcnkuZmluZE9uZUJ5KHsgdXNlcklkOiBwcy51c2VySWQgfSk7XG5cdFx0XHRcdGlmICghcHMudXNlcklkIHx8ICF1c2VyUHJvZmlsZSkge1xuXHRcdFx0XHRcdHRocm93IG5ldyBBcGlFcnJvcihtZXRhLmVycm9ycy5jb3JyZWxhdGlvbkNoZWNrRW1haWwpO1xuXHRcdFx0XHR9XG5cblx0XHRcdFx0aWYgKCF1c2VyUHJvZmlsZS5lbWFpbCB8fCAhdXNlclByb2ZpbGUuZW1haWxWZXJpZmllZCkge1xuXHRcdFx0XHRcdHRocm93IG5ldyBBcGlFcnJvcihtZXRhLmVycm9ycy5lbWFpbEFkZHJlc3NOb3RTZXQpO1xuXHRcdFx0XHR9XG5cdFx0XHR9XG5cblx0XHRcdGlmIChwcy5tZXRob2QgPT09ICd3ZWJob29rJyAmJiAhcHMuc3lzdGVtV2ViaG9va0lkKSB7XG5cdFx0XHRcdHRocm93IG5ldyBBcGlFcnJvcihtZXRhLmVycm9ycy5jb3JyZWxhdGlvbkNoZWNrV2ViaG9vayk7XG5cdFx0XHR9XG5cblx0XHRcdGNvbnN0IHVzZXJJZCA9IHBzLm1ldGhvZCA9PT0gJ2VtYWlsJyA/IHBzLnVzZXJJZCA6IG51bGw7XG5cdFx0XHRjb25zdCBzeXN0ZW1XZWJob29rSWQgPSBwcy5tZXRob2QgPT09ICd3ZWJob29rJyA/IHBzLnN5c3RlbVdlYmhvb2tJZCA6IG51bGw7XG5cdFx0XHRjb25zdCByZXN1bHQgPSBhd2FpdCB0aGlzLmFidXNlUmVwb3J0Tm90aWZpY2F0aW9uU2VydmljZS5jcmVhdGVSZWNpcGllbnQoXG5cdFx0XHRcdHtcblx0XHRcdFx0XHRpc0FjdGl2ZTogcHMuaXNBY3RpdmUsXG5cdFx0XHRcdFx0bmFtZTogcHMubmFtZSxcblx0XHRcdFx0XHRtZXRob2Q6IHBzLm1ldGhvZCxcblx0XHRcdFx0XHR1c2VySWQ6IHVzZXJJZCA/PyBudWxsLFxuXHRcdFx0XHRcdHN5c3RlbVdlYmhvb2tJZDogc3lzdGVtV2ViaG9va0lkID8/IG51bGwsXG5cdFx0XHRcdH0sXG5cdFx0XHRcdG1lLFxuXHRcdFx0KTtcblxuXHRcdFx0cmV0dXJuIHRoaXMuYWJ1c2VSZXBvcnROb3RpZmljYXRpb25SZWNpcGllbnRFbnRpdHlTZXJ2aWNlLnBhY2socmVzdWx0KTtcblx0XHR9KTtcblx0fVxufVxuIl0sIm5hbWVzIjpbIkluamVjdCIsIkluamVjdGFibGUiLCJFbmRwb2ludCIsIkFwaUVycm9yIiwiQWJ1c2VSZXBvcnROb3RpZmljYXRpb25SZWNpcGllbnRFbnRpdHlTZXJ2aWNlIiwiQWJ1c2VSZXBvcnROb3RpZmljYXRpb25TZXJ2aWNlIiwiREkiLCJtZXRhIiwidGFncyIsInJlcXVpcmVDcmVkZW50aWFsIiwicmVxdWlyZU1vZGVyYXRvciIsInNlY3VyZSIsImtpbmQiLCJyZXMiLCJ0eXBlIiwicmVmIiwiZXJyb3JzIiwiY29ycmVsYXRpb25DaGVja0VtYWlsIiwibWVzc2FnZSIsImNvZGUiLCJpZCIsImh0dHBTdGF0dXNDb2RlIiwiY29ycmVsYXRpb25DaGVja1dlYmhvb2siLCJlbWFpbEFkZHJlc3NOb3RTZXQiLCJwYXJhbURlZiIsInByb3BlcnRpZXMiLCJpc0FjdGl2ZSIsIm5hbWUiLCJtaW5MZW5ndGgiLCJtYXhMZW5ndGgiLCJtZXRob2QiLCJlbnVtIiwidXNlcklkIiwiZm9ybWF0Iiwic3lzdGVtV2ViaG9va0lkIiwicmVxdWlyZWQiLCJ1c2VyUHJvZmlsZXNSZXBvc2l0b3J5IiwiYWJ1c2VSZXBvcnROb3RpZmljYXRpb25TZXJ2aWNlIiwiYWJ1c2VSZXBvcnROb3RpZmljYXRpb25SZWNpcGllbnRFbnRpdHlTZXJ2aWNlIiwicHMiLCJtZSIsInVzZXJQcm9maWxlIiwiZmluZE9uZUJ5IiwiZW1haWwiLCJlbWFpbFZlcmlmaWVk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