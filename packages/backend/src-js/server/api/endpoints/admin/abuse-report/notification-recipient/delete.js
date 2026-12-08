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
    kind: 'write:admin:abuse-report:notification-recipient'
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
    constructor(abuseReportNotificationService){
        super(meta, paramDef, async (ps, me)=>{
            await this.abuseReportNotificationService.deleteRecipient(ps.id, me);
        }), this.abuseReportNotificationService = abuseReportNotificationService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof AbuseReportNotificationService === "undefined" ? Object : AbuseReportNotificationService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9hZG1pbi9hYnVzZS1yZXBvcnQvbm90aWZpY2F0aW9uLXJlY2lwaWVudC9kZWxldGUudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgeyBFbmRwb2ludCB9IGZyb20gJ0Avc2VydmVyL2FwaS9lbmRwb2ludC1iYXNlLmpzJztcbmltcG9ydCB7IEFidXNlUmVwb3J0Tm90aWZpY2F0aW9uU2VydmljZSB9IGZyb20gJ0AvY29yZS9BYnVzZVJlcG9ydE5vdGlmaWNhdGlvblNlcnZpY2UuanMnO1xuXG5leHBvcnQgY29uc3QgbWV0YSA9IHtcblx0dGFnczogWydhZG1pbicsICdhYnVzZS1yZXBvcnQnLCAnbm90aWZpY2F0aW9uLXJlY2lwaWVudCddLFxuXG5cdHJlcXVpcmVDcmVkZW50aWFsOiB0cnVlLFxuXHRyZXF1aXJlTW9kZXJhdG9yOiB0cnVlLFxuXHRzZWN1cmU6IHRydWUsXG5cdGtpbmQ6ICd3cml0ZTphZG1pbjphYnVzZS1yZXBvcnQ6bm90aWZpY2F0aW9uLXJlY2lwaWVudCcsXG59IGFzIGNvbnN0O1xuXG5leHBvcnQgY29uc3QgcGFyYW1EZWYgPSB7XG5cdHR5cGU6ICdvYmplY3QnLFxuXHRwcm9wZXJ0aWVzOiB7XG5cdFx0aWQ6IHtcblx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0Zm9ybWF0OiAnbWlzc2tleTppZCcsXG5cdFx0fSxcblx0fSxcblx0cmVxdWlyZWQ6IFtcblx0XHQnaWQnLFxuXHRdLFxufSBhcyBjb25zdDtcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGRlZmF1bHQgY2xhc3MgZXh0ZW5kcyBFbmRwb2ludDx0eXBlb2YgbWV0YSwgdHlwZW9mIHBhcmFtRGVmPiB7IC8vIGVzbGludC1kaXNhYmxlLWxpbmUgaW1wb3J0L25vLWRlZmF1bHQtZXhwb3J0XG5cdGNvbnN0cnVjdG9yKFxuXHRcdHByaXZhdGUgYWJ1c2VSZXBvcnROb3RpZmljYXRpb25TZXJ2aWNlOiBBYnVzZVJlcG9ydE5vdGlmaWNhdGlvblNlcnZpY2UsXG5cdCkge1xuXHRcdHN1cGVyKG1ldGEsIHBhcmFtRGVmLCBhc3luYyAocHMsIG1lKSA9PiB7XG5cdFx0XHRhd2FpdCB0aGlzLmFidXNlUmVwb3J0Tm90aWZpY2F0aW9uU2VydmljZS5kZWxldGVSZWNpcGllbnQoXG5cdFx0XHRcdHBzLmlkLFxuXHRcdFx0XHRtZSxcblx0XHRcdCk7XG5cdFx0fSk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJJbmplY3RhYmxlIiwiRW5kcG9pbnQiLCJBYnVzZVJlcG9ydE5vdGlmaWNhdGlvblNlcnZpY2UiLCJtZXRhIiwidGFncyIsInJlcXVpcmVDcmVkZW50aWFsIiwicmVxdWlyZU1vZGVyYXRvciIsInNlY3VyZSIsImtpbmQiLCJwYXJhbURlZiIsInR5cGUiLCJwcm9wZXJ0aWVzIiwiaWQiLCJmb3JtYXQiLCJyZXF1aXJlZCIsImFidXNlUmVwb3J0Tm90aWZpY2F0aW9uU2VydmljZSIsInBzIiwibWUiLCJkZWxldGVSZWNpcGllbnQiXSwibWFwcGluZ3MiOiI7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLFVBQVUsUUFBUSxpQkFBaUI7QUFDNUMsU0FBU0MsUUFBUSxRQUFRLCtCQUFnQztBQUN6RCxTQUFTQyw4QkFBOEIsUUFBUSwyREFBMkM7QUFFMUYsT0FBTyxNQUFNQyxPQUFPO0lBQ25CQyxNQUFNO1FBQUM7UUFBUztRQUFnQjtLQUF5QjtJQUV6REMsbUJBQW1CO0lBQ25CQyxrQkFBa0I7SUFDbEJDLFFBQVE7SUFDUkMsTUFBTTtBQUNQLEVBQVc7QUFFWCxPQUFPLE1BQU1DLFdBQVc7SUFDdkJDLE1BQU07SUFDTkMsWUFBWTtRQUNYQyxJQUFJO1lBQ0hGLE1BQU07WUFDTkcsUUFBUTtRQUNUO0lBQ0Q7SUFDQUMsVUFBVTtRQUNUO0tBQ0E7QUFDRixFQUFXO0FBR1gsZUFBZSxxQkFBY2I7O0lBQzVCLFlBQ0MsQUFBUWMsOEJBQThELENBQ3JFO1FBQ0QsS0FBSyxDQUFDWixNQUFNTSxVQUFVLE9BQU9PLElBQUlDO1lBQ2hDLE1BQU0sSUFBSSxDQUFDRiw4QkFBOEIsQ0FBQ0csZUFBZSxDQUN4REYsR0FBR0osRUFBRSxFQUNMSztRQUVGLFNBUFFGLGlDQUFBQTtJQVFUO0FBQ0QifQ==