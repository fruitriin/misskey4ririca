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
import { Endpoint } from "../../endpoint-base.js";
import { EmailService } from "../../../../core/EmailService.js";
export const meta = {
    tags: [
        'users'
    ],
    requireCredential: false,
    res: {
        type: 'object',
        optional: false,
        nullable: false,
        properties: {
            available: {
                type: 'boolean',
                optional: false,
                nullable: false
            },
            reason: {
                type: 'string',
                optional: false,
                nullable: true
            }
        }
    }
};
export const paramDef = {
    type: 'object',
    properties: {
        emailAddress: {
            type: 'string'
        }
    },
    required: [
        'emailAddress'
    ]
};
export default class _class extends Endpoint {
    emailService;
    constructor(emailService){
        super(meta, paramDef, async (ps, me)=>{
            return await this.emailService.validateEmailForAccount(ps.emailAddress);
        }), this.emailService = emailService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof EmailService === "undefined" ? Object : EmailService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9lbWFpbC1hZGRyZXNzL2F2YWlsYWJsZS50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB7IEVuZHBvaW50IH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL2VuZHBvaW50LWJhc2UuanMnO1xuaW1wb3J0IHsgRW1haWxTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL0VtYWlsU2VydmljZS5qcyc7XG5cbmV4cG9ydCBjb25zdCBtZXRhID0ge1xuXHR0YWdzOiBbJ3VzZXJzJ10sXG5cblx0cmVxdWlyZUNyZWRlbnRpYWw6IGZhbHNlLFxuXG5cdHJlczoge1xuXHRcdHR5cGU6ICdvYmplY3QnLFxuXHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdHByb3BlcnRpZXM6IHtcblx0XHRcdGF2YWlsYWJsZToge1xuXHRcdFx0XHR0eXBlOiAnYm9vbGVhbicsXG5cdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0fSxcblx0XHRcdHJlYXNvbjoge1xuXHRcdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogdHJ1ZSxcblx0XHRcdH0sXG5cdFx0fSxcblx0fSxcbn0gYXMgY29uc3Q7XG5cbmV4cG9ydCBjb25zdCBwYXJhbURlZiA9IHtcblx0dHlwZTogJ29iamVjdCcsXG5cdHByb3BlcnRpZXM6IHtcblx0XHRlbWFpbEFkZHJlc3M6IHsgdHlwZTogJ3N0cmluZycgfSxcblx0fSxcblx0cmVxdWlyZWQ6IFsnZW1haWxBZGRyZXNzJ10sXG59IGFzIGNvbnN0O1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgZGVmYXVsdCBjbGFzcyBleHRlbmRzIEVuZHBvaW50PHR5cGVvZiBtZXRhLCB0eXBlb2YgcGFyYW1EZWY+IHsgLy8gZXNsaW50LWRpc2FibGUtbGluZSBpbXBvcnQvbm8tZGVmYXVsdC1leHBvcnRcblx0Y29uc3RydWN0b3IoXG5cdFx0cHJpdmF0ZSBlbWFpbFNlcnZpY2U6IEVtYWlsU2VydmljZSxcblx0KSB7XG5cdFx0c3VwZXIobWV0YSwgcGFyYW1EZWYsIGFzeW5jIChwcywgbWUpID0+IHtcblx0XHRcdHJldHVybiBhd2FpdCB0aGlzLmVtYWlsU2VydmljZS52YWxpZGF0ZUVtYWlsRm9yQWNjb3VudChwcy5lbWFpbEFkZHJlc3MpO1xuXHRcdH0pO1xuXHR9XG59XG4iXSwibmFtZXMiOlsiSW5qZWN0YWJsZSIsIkVuZHBvaW50IiwiRW1haWxTZXJ2aWNlIiwibWV0YSIsInRhZ3MiLCJyZXF1aXJlQ3JlZGVudGlhbCIsInJlcyIsInR5cGUiLCJvcHRpb25hbCIsIm51bGxhYmxlIiwicHJvcGVydGllcyIsImF2YWlsYWJsZSIsInJlYXNvbiIsInBhcmFtRGVmIiwiZW1haWxBZGRyZXNzIiwicmVxdWlyZWQiLCJlbWFpbFNlcnZpY2UiLCJwcyIsIm1lIiwidmFsaWRhdGVFbWFpbEZvckFjY291bnQiXSwibWFwcGluZ3MiOiI7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLFVBQVUsUUFBUSxpQkFBaUI7QUFDNUMsU0FBU0MsUUFBUSxRQUFRLHlCQUFnQztBQUN6RCxTQUFTQyxZQUFZLFFBQVEsbUNBQXlCO0FBRXRELE9BQU8sTUFBTUMsT0FBTztJQUNuQkMsTUFBTTtRQUFDO0tBQVE7SUFFZkMsbUJBQW1CO0lBRW5CQyxLQUFLO1FBQ0pDLE1BQU07UUFDTkMsVUFBVTtRQUFPQyxVQUFVO1FBQzNCQyxZQUFZO1lBQ1hDLFdBQVc7Z0JBQ1ZKLE1BQU07Z0JBQ05DLFVBQVU7Z0JBQU9DLFVBQVU7WUFDNUI7WUFDQUcsUUFBUTtnQkFDUEwsTUFBTTtnQkFDTkMsVUFBVTtnQkFBT0MsVUFBVTtZQUM1QjtRQUNEO0lBQ0Q7QUFDRCxFQUFXO0FBRVgsT0FBTyxNQUFNSSxXQUFXO0lBQ3ZCTixNQUFNO0lBQ05HLFlBQVk7UUFDWEksY0FBYztZQUFFUCxNQUFNO1FBQVM7SUFDaEM7SUFDQVEsVUFBVTtRQUFDO0tBQWU7QUFDM0IsRUFBVztBQUdYLGVBQWUscUJBQWNkOztJQUM1QixZQUNDLEFBQVFlLFlBQTBCLENBQ2pDO1FBQ0QsS0FBSyxDQUFDYixNQUFNVSxVQUFVLE9BQU9JLElBQUlDO1lBQ2hDLE9BQU8sTUFBTSxJQUFJLENBQUNGLFlBQVksQ0FBQ0csdUJBQXVCLENBQUNGLEdBQUdILFlBQVk7UUFDdkUsU0FKUUUsZUFBQUE7SUFLVDtBQUNEIn0=