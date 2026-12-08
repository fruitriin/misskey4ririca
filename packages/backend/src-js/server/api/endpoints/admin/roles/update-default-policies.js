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
import { GlobalEventService } from "../../../../../core/GlobalEventService.js";
import { MetaService } from "../../../../../core/MetaService.js";
import { ModerationLogService } from "../../../../../core/ModerationLogService.js";
export const meta = {
    tags: [
        'admin',
        'role'
    ],
    requireCredential: true,
    requireAdmin: true,
    kind: 'write:admin:roles'
};
export const paramDef = {
    type: 'object',
    properties: {
        policies: {
            type: 'object'
        }
    },
    required: [
        'policies'
    ]
};
export default class _class extends Endpoint {
    metaService;
    globalEventService;
    moderationLogService;
    constructor(metaService, globalEventService, moderationLogService){
        super(meta, paramDef, async (ps, me)=>{
            const before = await this.metaService.fetch(true);
            await this.metaService.update({
                policies: ps.policies
            });
            const after = await this.metaService.fetch(true);
            this.globalEventService.publishInternalEvent('policiesUpdated', after.policies);
            this.moderationLogService.log(me, 'updateServerSettings', {
                before: before.policies,
                after: after.policies
            });
        }), this.metaService = metaService, this.globalEventService = globalEventService, this.moderationLogService = moderationLogService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MetaService === "undefined" ? Object : MetaService,
        typeof GlobalEventService === "undefined" ? Object : GlobalEventService,
        typeof ModerationLogService === "undefined" ? Object : ModerationLogService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9hZG1pbi9yb2xlcy91cGRhdGUtZGVmYXVsdC1wb2xpY2llcy50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB7IEVuZHBvaW50IH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL2VuZHBvaW50LWJhc2UuanMnO1xuaW1wb3J0IHsgR2xvYmFsRXZlbnRTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL0dsb2JhbEV2ZW50U2VydmljZS5qcyc7XG5pbXBvcnQgeyBNZXRhU2VydmljZSB9IGZyb20gJ0AvY29yZS9NZXRhU2VydmljZS5qcyc7XG5pbXBvcnQgeyBNb2RlcmF0aW9uTG9nU2VydmljZSB9IGZyb20gJ0AvY29yZS9Nb2RlcmF0aW9uTG9nU2VydmljZS5qcyc7XG5cbmV4cG9ydCBjb25zdCBtZXRhID0ge1xuXHR0YWdzOiBbJ2FkbWluJywgJ3JvbGUnXSxcblxuXHRyZXF1aXJlQ3JlZGVudGlhbDogdHJ1ZSxcblx0cmVxdWlyZUFkbWluOiB0cnVlLFxuXHRraW5kOiAnd3JpdGU6YWRtaW46cm9sZXMnLFxufSBhcyBjb25zdDtcblxuZXhwb3J0IGNvbnN0IHBhcmFtRGVmID0ge1xuXHR0eXBlOiAnb2JqZWN0Jyxcblx0cHJvcGVydGllczoge1xuXHRcdHBvbGljaWVzOiB7XG5cdFx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHR9LFxuXHR9LFxuXHRyZXF1aXJlZDogW1xuXHRcdCdwb2xpY2llcycsXG5cdF0sXG59IGFzIGNvbnN0O1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgZGVmYXVsdCBjbGFzcyBleHRlbmRzIEVuZHBvaW50PHR5cGVvZiBtZXRhLCB0eXBlb2YgcGFyYW1EZWY+IHsgLy8gZXNsaW50LWRpc2FibGUtbGluZSBpbXBvcnQvbm8tZGVmYXVsdC1leHBvcnRcblx0Y29uc3RydWN0b3IoXG5cdFx0cHJpdmF0ZSBtZXRhU2VydmljZTogTWV0YVNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBnbG9iYWxFdmVudFNlcnZpY2U6IEdsb2JhbEV2ZW50U2VydmljZSxcblx0XHRwcml2YXRlIG1vZGVyYXRpb25Mb2dTZXJ2aWNlOiBNb2RlcmF0aW9uTG9nU2VydmljZSxcblx0KSB7XG5cdFx0c3VwZXIobWV0YSwgcGFyYW1EZWYsIGFzeW5jIChwcywgbWUpID0+IHtcblx0XHRcdGNvbnN0IGJlZm9yZSA9IGF3YWl0IHRoaXMubWV0YVNlcnZpY2UuZmV0Y2godHJ1ZSk7XG5cblx0XHRcdGF3YWl0IHRoaXMubWV0YVNlcnZpY2UudXBkYXRlKHtcblx0XHRcdFx0cG9saWNpZXM6IHBzLnBvbGljaWVzLFxuXHRcdFx0fSk7XG5cblx0XHRcdGNvbnN0IGFmdGVyID0gYXdhaXQgdGhpcy5tZXRhU2VydmljZS5mZXRjaCh0cnVlKTtcblxuXHRcdFx0dGhpcy5nbG9iYWxFdmVudFNlcnZpY2UucHVibGlzaEludGVybmFsRXZlbnQoJ3BvbGljaWVzVXBkYXRlZCcsIGFmdGVyLnBvbGljaWVzKTtcblx0XHRcdHRoaXMubW9kZXJhdGlvbkxvZ1NlcnZpY2UubG9nKG1lLCAndXBkYXRlU2VydmVyU2V0dGluZ3MnLCB7XG5cdFx0XHRcdGJlZm9yZTogYmVmb3JlLnBvbGljaWVzLFxuXHRcdFx0XHRhZnRlcjogYWZ0ZXIucG9saWNpZXMsXG5cdFx0XHR9KTtcblx0XHR9KTtcblx0fVxufVxuIl0sIm5hbWVzIjpbIkluamVjdGFibGUiLCJFbmRwb2ludCIsIkdsb2JhbEV2ZW50U2VydmljZSIsIk1ldGFTZXJ2aWNlIiwiTW9kZXJhdGlvbkxvZ1NlcnZpY2UiLCJtZXRhIiwidGFncyIsInJlcXVpcmVDcmVkZW50aWFsIiwicmVxdWlyZUFkbWluIiwia2luZCIsInBhcmFtRGVmIiwidHlwZSIsInByb3BlcnRpZXMiLCJwb2xpY2llcyIsInJlcXVpcmVkIiwibWV0YVNlcnZpY2UiLCJnbG9iYWxFdmVudFNlcnZpY2UiLCJtb2RlcmF0aW9uTG9nU2VydmljZSIsInBzIiwibWUiLCJiZWZvcmUiLCJmZXRjaCIsInVwZGF0ZSIsImFmdGVyIiwicHVibGlzaEludGVybmFsRXZlbnQiLCJsb2ciXSwibWFwcGluZ3MiOiI7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLFVBQVUsUUFBUSxpQkFBaUI7QUFDNUMsU0FBU0MsUUFBUSxRQUFRLDRCQUFnQztBQUN6RCxTQUFTQyxrQkFBa0IsUUFBUSw0Q0FBK0I7QUFDbEUsU0FBU0MsV0FBVyxRQUFRLHFDQUF3QjtBQUNwRCxTQUFTQyxvQkFBb0IsUUFBUSw4Q0FBaUM7QUFFdEUsT0FBTyxNQUFNQyxPQUFPO0lBQ25CQyxNQUFNO1FBQUM7UUFBUztLQUFPO0lBRXZCQyxtQkFBbUI7SUFDbkJDLGNBQWM7SUFDZEMsTUFBTTtBQUNQLEVBQVc7QUFFWCxPQUFPLE1BQU1DLFdBQVc7SUFDdkJDLE1BQU07SUFDTkMsWUFBWTtRQUNYQyxVQUFVO1lBQ1RGLE1BQU07UUFDUDtJQUNEO0lBQ0FHLFVBQVU7UUFDVDtLQUNBO0FBQ0YsRUFBVztBQUdYLGVBQWUscUJBQWNiOzs7O0lBQzVCLFlBQ0MsQUFBUWMsV0FBd0IsRUFDaEMsQUFBUUMsa0JBQXNDLEVBQzlDLEFBQVFDLG9CQUEwQyxDQUNqRDtRQUNELEtBQUssQ0FBQ1osTUFBTUssVUFBVSxPQUFPUSxJQUFJQztZQUNoQyxNQUFNQyxTQUFTLE1BQU0sSUFBSSxDQUFDTCxXQUFXLENBQUNNLEtBQUssQ0FBQztZQUU1QyxNQUFNLElBQUksQ0FBQ04sV0FBVyxDQUFDTyxNQUFNLENBQUM7Z0JBQzdCVCxVQUFVSyxHQUFHTCxRQUFRO1lBQ3RCO1lBRUEsTUFBTVUsUUFBUSxNQUFNLElBQUksQ0FBQ1IsV0FBVyxDQUFDTSxLQUFLLENBQUM7WUFFM0MsSUFBSSxDQUFDTCxrQkFBa0IsQ0FBQ1Esb0JBQW9CLENBQUMsbUJBQW1CRCxNQUFNVixRQUFRO1lBQzlFLElBQUksQ0FBQ0ksb0JBQW9CLENBQUNRLEdBQUcsQ0FBQ04sSUFBSSx3QkFBd0I7Z0JBQ3pEQyxRQUFRQSxPQUFPUCxRQUFRO2dCQUN2QlUsT0FBT0EsTUFBTVYsUUFBUTtZQUN0QjtRQUNELFNBbEJRRSxjQUFBQSxrQkFDQUMscUJBQUFBLHlCQUNBQyx1QkFBQUE7SUFpQlQ7QUFDRCJ9