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
import { Endpoint } from "../../endpoint-base.js";
import { DI } from "../../../../di-symbols.js";
import { ApiError } from "../../error.js";
import { AbuseReportService } from "../../../../core/AbuseReportService.js";
export const meta = {
    tags: [
        'admin'
    ],
    requireCredential: true,
    requireModerator: true,
    kind: 'write:admin:resolve-abuse-user-report',
    errors: {
        noSuchAbuseReport: {
            message: 'No such abuse report.',
            code: 'NO_SUCH_ABUSE_REPORT',
            id: '15f51cf5-46d1-4b1d-a618-b35bcbed0662',
            kind: 'server',
            httpStatusCode: 404
        }
    }
};
export const paramDef = {
    type: 'object',
    properties: {
        reportId: {
            type: 'string',
            format: 'misskey:id'
        },
        moderationNote: {
            type: 'string'
        }
    },
    required: [
        'reportId'
    ]
};
export default class _class extends Endpoint {
    abuseUserReportsRepository;
    abuseReportService;
    constructor(abuseUserReportsRepository, abuseReportService){
        super(meta, paramDef, async (ps, me)=>{
            const report = await this.abuseUserReportsRepository.findOneBy({
                id: ps.reportId
            });
            if (!report) {
                throw new ApiError(meta.errors.noSuchAbuseReport);
            }
            await this.abuseReportService.update(report.id, {
                moderationNote: ps.moderationNote
            }, me);
        }), this.abuseUserReportsRepository = abuseUserReportsRepository, this.abuseReportService = abuseReportService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.abuseUserReportsRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof AbuseUserReportsRepository === "undefined" ? Object : AbuseUserReportsRepository,
        typeof AbuseReportService === "undefined" ? Object : AbuseReportService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9hZG1pbi91cGRhdGUtYWJ1c2UtdXNlci1yZXBvcnQudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEluamVjdCwgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB7IEVuZHBvaW50IH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL2VuZHBvaW50LWJhc2UuanMnO1xuaW1wb3J0IHR5cGUgeyBBYnVzZVVzZXJSZXBvcnRzUmVwb3NpdG9yeSB9IGZyb20gJ0AvbW9kZWxzL18uanMnO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuaW1wb3J0IHsgQXBpRXJyb3IgfSBmcm9tICdAL3NlcnZlci9hcGkvZXJyb3IuanMnO1xuaW1wb3J0IHsgQWJ1c2VSZXBvcnRTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL0FidXNlUmVwb3J0U2VydmljZS5qcyc7XG5cbmV4cG9ydCBjb25zdCBtZXRhID0ge1xuXHR0YWdzOiBbJ2FkbWluJ10sXG5cblx0cmVxdWlyZUNyZWRlbnRpYWw6IHRydWUsXG5cdHJlcXVpcmVNb2RlcmF0b3I6IHRydWUsXG5cdGtpbmQ6ICd3cml0ZTphZG1pbjpyZXNvbHZlLWFidXNlLXVzZXItcmVwb3J0JyxcblxuXHRlcnJvcnM6IHtcblx0XHRub1N1Y2hBYnVzZVJlcG9ydDoge1xuXHRcdFx0bWVzc2FnZTogJ05vIHN1Y2ggYWJ1c2UgcmVwb3J0LicsXG5cdFx0XHRjb2RlOiAnTk9fU1VDSF9BQlVTRV9SRVBPUlQnLFxuXHRcdFx0aWQ6ICcxNWY1MWNmNS00NmQxLTRiMWQtYTYxOC1iMzViY2JlZDA2NjInLFxuXHRcdFx0a2luZDogJ3NlcnZlcicsXG5cdFx0XHRodHRwU3RhdHVzQ29kZTogNDA0LFxuXHRcdH0sXG5cdH0sXG59IGFzIGNvbnN0O1xuXG5leHBvcnQgY29uc3QgcGFyYW1EZWYgPSB7XG5cdHR5cGU6ICdvYmplY3QnLFxuXHRwcm9wZXJ0aWVzOiB7XG5cdFx0cmVwb3J0SWQ6IHsgdHlwZTogJ3N0cmluZycsIGZvcm1hdDogJ21pc3NrZXk6aWQnIH0sXG5cdFx0bW9kZXJhdGlvbk5vdGU6IHsgdHlwZTogJ3N0cmluZycgfSxcblx0fSxcblx0cmVxdWlyZWQ6IFsncmVwb3J0SWQnXSxcbn0gYXMgY29uc3Q7XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBkZWZhdWx0IGNsYXNzIGV4dGVuZHMgRW5kcG9pbnQ8dHlwZW9mIG1ldGEsIHR5cGVvZiBwYXJhbURlZj4geyAvLyBlc2xpbnQtZGlzYWJsZS1saW5lIGltcG9ydC9uby1kZWZhdWx0LWV4cG9ydFxuXHRjb25zdHJ1Y3Rvcihcblx0XHRASW5qZWN0KERJLmFidXNlVXNlclJlcG9ydHNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgYWJ1c2VVc2VyUmVwb3J0c1JlcG9zaXRvcnk6IEFidXNlVXNlclJlcG9ydHNSZXBvc2l0b3J5LFxuXHRcdHByaXZhdGUgYWJ1c2VSZXBvcnRTZXJ2aWNlOiBBYnVzZVJlcG9ydFNlcnZpY2UsXG5cdCkge1xuXHRcdHN1cGVyKG1ldGEsIHBhcmFtRGVmLCBhc3luYyAocHMsIG1lKSA9PiB7XG5cdFx0XHRjb25zdCByZXBvcnQgPSBhd2FpdCB0aGlzLmFidXNlVXNlclJlcG9ydHNSZXBvc2l0b3J5LmZpbmRPbmVCeSh7IGlkOiBwcy5yZXBvcnRJZCB9KTtcblx0XHRcdGlmICghcmVwb3J0KSB7XG5cdFx0XHRcdHRocm93IG5ldyBBcGlFcnJvcihtZXRhLmVycm9ycy5ub1N1Y2hBYnVzZVJlcG9ydCk7XG5cdFx0XHR9XG5cblx0XHRcdGF3YWl0IHRoaXMuYWJ1c2VSZXBvcnRTZXJ2aWNlLnVwZGF0ZShyZXBvcnQuaWQsIHtcblx0XHRcdFx0bW9kZXJhdGlvbk5vdGU6IHBzLm1vZGVyYXRpb25Ob3RlLFxuXHRcdFx0fSwgbWUpO1xuXHRcdH0pO1xuXHR9XG59XG4iXSwibmFtZXMiOlsiSW5qZWN0IiwiSW5qZWN0YWJsZSIsIkVuZHBvaW50IiwiREkiLCJBcGlFcnJvciIsIkFidXNlUmVwb3J0U2VydmljZSIsIm1ldGEiLCJ0YWdzIiwicmVxdWlyZUNyZWRlbnRpYWwiLCJyZXF1aXJlTW9kZXJhdG9yIiwia2luZCIsImVycm9ycyIsIm5vU3VjaEFidXNlUmVwb3J0IiwibWVzc2FnZSIsImNvZGUiLCJpZCIsImh0dHBTdGF0dXNDb2RlIiwicGFyYW1EZWYiLCJ0eXBlIiwicHJvcGVydGllcyIsInJlcG9ydElkIiwiZm9ybWF0IiwibW9kZXJhdGlvbk5vdGUiLCJyZXF1aXJlZCIsImFidXNlVXNlclJlcG9ydHNSZXBvc2l0b3J5IiwiYWJ1c2VSZXBvcnRTZXJ2aWNlIiwicHMiLCJtZSIsInJlcG9ydCIsImZpbmRPbmVCeSIsInVwZGF0ZSJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxNQUFNLEVBQUVDLFVBQVUsUUFBUSxpQkFBaUI7QUFDcEQsU0FBU0MsUUFBUSxRQUFRLHlCQUFnQztBQUV6RCxTQUFTQyxFQUFFLFFBQVEsNEJBQWtCO0FBQ3JDLFNBQVNDLFFBQVEsUUFBUSxpQkFBd0I7QUFDakQsU0FBU0Msa0JBQWtCLFFBQVEseUNBQStCO0FBRWxFLE9BQU8sTUFBTUMsT0FBTztJQUNuQkMsTUFBTTtRQUFDO0tBQVE7SUFFZkMsbUJBQW1CO0lBQ25CQyxrQkFBa0I7SUFDbEJDLE1BQU07SUFFTkMsUUFBUTtRQUNQQyxtQkFBbUI7WUFDbEJDLFNBQVM7WUFDVEMsTUFBTTtZQUNOQyxJQUFJO1lBQ0pMLE1BQU07WUFDTk0sZ0JBQWdCO1FBQ2pCO0lBQ0Q7QUFDRCxFQUFXO0FBRVgsT0FBTyxNQUFNQyxXQUFXO0lBQ3ZCQyxNQUFNO0lBQ05DLFlBQVk7UUFDWEMsVUFBVTtZQUFFRixNQUFNO1lBQVVHLFFBQVE7UUFBYTtRQUNqREMsZ0JBQWdCO1lBQUVKLE1BQU07UUFBUztJQUNsQztJQUNBSyxVQUFVO1FBQUM7S0FBVztBQUN2QixFQUFXO0FBR1gsZUFBZSxxQkFBY3JCOzs7SUFDNUIsWUFDQyxBQUNRc0IsMEJBQXNELEVBQzlELEFBQVFDLGtCQUFzQyxDQUM3QztRQUNELEtBQUssQ0FBQ25CLE1BQU1XLFVBQVUsT0FBT1MsSUFBSUM7WUFDaEMsTUFBTUMsU0FBUyxNQUFNLElBQUksQ0FBQ0osMEJBQTBCLENBQUNLLFNBQVMsQ0FBQztnQkFBRWQsSUFBSVcsR0FBR04sUUFBUTtZQUFDO1lBQ2pGLElBQUksQ0FBQ1EsUUFBUTtnQkFDWixNQUFNLElBQUl4QixTQUFTRSxLQUFLSyxNQUFNLENBQUNDLGlCQUFpQjtZQUNqRDtZQUVBLE1BQU0sSUFBSSxDQUFDYSxrQkFBa0IsQ0FBQ0ssTUFBTSxDQUFDRixPQUFPYixFQUFFLEVBQUU7Z0JBQy9DTyxnQkFBZ0JJLEdBQUdKLGNBQWM7WUFDbEMsR0FBR0s7UUFDSixTQVpRSCw2QkFBQUEsaUNBQ0FDLHFCQUFBQTtJQVlUO0FBQ0Q7OzsyQkFmYUQifQ==