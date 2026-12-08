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
import { NotificationService } from "../../../../core/NotificationService.js";
export const meta = {
    tags: [
        'notifications'
    ],
    requireCredential: true,
    kind: 'write:notifications',
    limit: {
        duration: 1000 * 60,
        max: 10
    }
};
export const paramDef = {
    type: 'object',
    properties: {},
    required: []
};
export default class _class extends Endpoint {
    notificationService;
    constructor(notificationService){
        super(meta, paramDef, async (ps, user)=>{
            this.notificationService.createNotification(user.id, 'test', {});
        }), this.notificationService = notificationService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof NotificationService === "undefined" ? Object : NotificationService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9ub3RpZmljYXRpb25zL3Rlc3Qtbm90aWZpY2F0aW9uLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHsgRW5kcG9pbnQgfSBmcm9tICdAL3NlcnZlci9hcGkvZW5kcG9pbnQtYmFzZS5qcyc7XG5pbXBvcnQgeyBOb3RpZmljYXRpb25TZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL05vdGlmaWNhdGlvblNlcnZpY2UuanMnO1xuXG5leHBvcnQgY29uc3QgbWV0YSA9IHtcblx0dGFnczogWydub3RpZmljYXRpb25zJ10sXG5cblx0cmVxdWlyZUNyZWRlbnRpYWw6IHRydWUsXG5cblx0a2luZDogJ3dyaXRlOm5vdGlmaWNhdGlvbnMnLFxuXG5cdGxpbWl0OiB7XG5cdFx0ZHVyYXRpb246IDEwMDAgKiA2MCxcblx0XHRtYXg6IDEwLFxuXHR9LFxufSBhcyBjb25zdDtcblxuZXhwb3J0IGNvbnN0IHBhcmFtRGVmID0ge1xuXHR0eXBlOiAnb2JqZWN0Jyxcblx0cHJvcGVydGllczoge30sXG5cdHJlcXVpcmVkOiBbXSxcbn0gYXMgY29uc3Q7XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBkZWZhdWx0IGNsYXNzIGV4dGVuZHMgRW5kcG9pbnQ8dHlwZW9mIG1ldGEsIHR5cGVvZiBwYXJhbURlZj4geyAvLyBlc2xpbnQtZGlzYWJsZS1saW5lIGltcG9ydC9uby1kZWZhdWx0LWV4cG9ydFxuXHRjb25zdHJ1Y3Rvcihcblx0XHRwcml2YXRlIG5vdGlmaWNhdGlvblNlcnZpY2U6IE5vdGlmaWNhdGlvblNlcnZpY2UsXG5cdCkge1xuXHRcdHN1cGVyKG1ldGEsIHBhcmFtRGVmLCBhc3luYyAocHMsIHVzZXIpID0+IHtcblx0XHRcdHRoaXMubm90aWZpY2F0aW9uU2VydmljZS5jcmVhdGVOb3RpZmljYXRpb24odXNlci5pZCwgJ3Rlc3QnLCB7fSk7XG5cdFx0fSk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJJbmplY3RhYmxlIiwiRW5kcG9pbnQiLCJOb3RpZmljYXRpb25TZXJ2aWNlIiwibWV0YSIsInRhZ3MiLCJyZXF1aXJlQ3JlZGVudGlhbCIsImtpbmQiLCJsaW1pdCIsImR1cmF0aW9uIiwibWF4IiwicGFyYW1EZWYiLCJ0eXBlIiwicHJvcGVydGllcyIsInJlcXVpcmVkIiwibm90aWZpY2F0aW9uU2VydmljZSIsInBzIiwidXNlciIsImNyZWF0ZU5vdGlmaWNhdGlvbiIsImlkIl0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxVQUFVLFFBQVEsaUJBQWlCO0FBQzVDLFNBQVNDLFFBQVEsUUFBUSx5QkFBZ0M7QUFDekQsU0FBU0MsbUJBQW1CLFFBQVEsMENBQWdDO0FBRXBFLE9BQU8sTUFBTUMsT0FBTztJQUNuQkMsTUFBTTtRQUFDO0tBQWdCO0lBRXZCQyxtQkFBbUI7SUFFbkJDLE1BQU07SUFFTkMsT0FBTztRQUNOQyxVQUFVLE9BQU87UUFDakJDLEtBQUs7SUFDTjtBQUNELEVBQVc7QUFFWCxPQUFPLE1BQU1DLFdBQVc7SUFDdkJDLE1BQU07SUFDTkMsWUFBWSxDQUFDO0lBQ2JDLFVBQVUsRUFBRTtBQUNiLEVBQVc7QUFHWCxlQUFlLHFCQUFjWjs7SUFDNUIsWUFDQyxBQUFRYSxtQkFBd0MsQ0FDL0M7UUFDRCxLQUFLLENBQUNYLE1BQU1PLFVBQVUsT0FBT0ssSUFBSUM7WUFDaEMsSUFBSSxDQUFDRixtQkFBbUIsQ0FBQ0csa0JBQWtCLENBQUNELEtBQUtFLEVBQUUsRUFBRSxRQUFRLENBQUM7UUFDL0QsU0FKUUosc0JBQUFBO0lBS1Q7QUFDRCJ9