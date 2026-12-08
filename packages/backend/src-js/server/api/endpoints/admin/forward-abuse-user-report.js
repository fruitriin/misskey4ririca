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
            id: '8763e21b-d9bc-40be-acf6-54c1a6986493',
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
            await this.abuseReportService.forward(report.id, me);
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

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9hZG1pbi9mb3J3YXJkLWFidXNlLXVzZXItcmVwb3J0LnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBJbmplY3QsIEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgeyBFbmRwb2ludCB9IGZyb20gJ0Avc2VydmVyL2FwaS9lbmRwb2ludC1iYXNlLmpzJztcbmltcG9ydCB0eXBlIHsgQWJ1c2VVc2VyUmVwb3J0c1JlcG9zaXRvcnkgfSBmcm9tICdAL21vZGVscy9fLmpzJztcbmltcG9ydCB7IERJIH0gZnJvbSAnQC9kaS1zeW1ib2xzLmpzJztcbmltcG9ydCB7IEFwaUVycm9yIH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL2Vycm9yLmpzJztcbmltcG9ydCB7IEFidXNlUmVwb3J0U2VydmljZSB9IGZyb20gJ0AvY29yZS9BYnVzZVJlcG9ydFNlcnZpY2UuanMnO1xuXG5leHBvcnQgY29uc3QgbWV0YSA9IHtcblx0dGFnczogWydhZG1pbiddLFxuXG5cdHJlcXVpcmVDcmVkZW50aWFsOiB0cnVlLFxuXHRyZXF1aXJlTW9kZXJhdG9yOiB0cnVlLFxuXHRraW5kOiAnd3JpdGU6YWRtaW46cmVzb2x2ZS1hYnVzZS11c2VyLXJlcG9ydCcsXG5cblx0ZXJyb3JzOiB7XG5cdFx0bm9TdWNoQWJ1c2VSZXBvcnQ6IHtcblx0XHRcdG1lc3NhZ2U6ICdObyBzdWNoIGFidXNlIHJlcG9ydC4nLFxuXHRcdFx0Y29kZTogJ05PX1NVQ0hfQUJVU0VfUkVQT1JUJyxcblx0XHRcdGlkOiAnODc2M2UyMWItZDliYy00MGJlLWFjZjYtNTRjMWE2OTg2NDkzJyxcblx0XHRcdGtpbmQ6ICdzZXJ2ZXInLFxuXHRcdFx0aHR0cFN0YXR1c0NvZGU6IDQwNCxcblx0XHR9LFxuXHR9LFxufSBhcyBjb25zdDtcblxuZXhwb3J0IGNvbnN0IHBhcmFtRGVmID0ge1xuXHR0eXBlOiAnb2JqZWN0Jyxcblx0cHJvcGVydGllczoge1xuXHRcdHJlcG9ydElkOiB7IHR5cGU6ICdzdHJpbmcnLCBmb3JtYXQ6ICdtaXNza2V5OmlkJyB9LFxuXHR9LFxuXHRyZXF1aXJlZDogWydyZXBvcnRJZCddLFxufSBhcyBjb25zdDtcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGRlZmF1bHQgY2xhc3MgZXh0ZW5kcyBFbmRwb2ludDx0eXBlb2YgbWV0YSwgdHlwZW9mIHBhcmFtRGVmPiB7IC8vIGVzbGludC1kaXNhYmxlLWxpbmUgaW1wb3J0L25vLWRlZmF1bHQtZXhwb3J0XG5cdGNvbnN0cnVjdG9yKFxuXHRcdEBJbmplY3QoREkuYWJ1c2VVc2VyUmVwb3J0c1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSBhYnVzZVVzZXJSZXBvcnRzUmVwb3NpdG9yeTogQWJ1c2VVc2VyUmVwb3J0c1JlcG9zaXRvcnksXG5cdFx0cHJpdmF0ZSBhYnVzZVJlcG9ydFNlcnZpY2U6IEFidXNlUmVwb3J0U2VydmljZSxcblx0KSB7XG5cdFx0c3VwZXIobWV0YSwgcGFyYW1EZWYsIGFzeW5jIChwcywgbWUpID0+IHtcblx0XHRcdGNvbnN0IHJlcG9ydCA9IGF3YWl0IHRoaXMuYWJ1c2VVc2VyUmVwb3J0c1JlcG9zaXRvcnkuZmluZE9uZUJ5KHsgaWQ6IHBzLnJlcG9ydElkIH0pO1xuXHRcdFx0aWYgKCFyZXBvcnQpIHtcblx0XHRcdFx0dGhyb3cgbmV3IEFwaUVycm9yKG1ldGEuZXJyb3JzLm5vU3VjaEFidXNlUmVwb3J0KTtcblx0XHRcdH1cblxuXHRcdFx0YXdhaXQgdGhpcy5hYnVzZVJlcG9ydFNlcnZpY2UuZm9yd2FyZChyZXBvcnQuaWQsIG1lKTtcblx0XHR9KTtcblx0fVxufVxuIl0sIm5hbWVzIjpbIkluamVjdCIsIkluamVjdGFibGUiLCJFbmRwb2ludCIsIkRJIiwiQXBpRXJyb3IiLCJBYnVzZVJlcG9ydFNlcnZpY2UiLCJtZXRhIiwidGFncyIsInJlcXVpcmVDcmVkZW50aWFsIiwicmVxdWlyZU1vZGVyYXRvciIsImtpbmQiLCJlcnJvcnMiLCJub1N1Y2hBYnVzZVJlcG9ydCIsIm1lc3NhZ2UiLCJjb2RlIiwiaWQiLCJodHRwU3RhdHVzQ29kZSIsInBhcmFtRGVmIiwidHlwZSIsInByb3BlcnRpZXMiLCJyZXBvcnRJZCIsImZvcm1hdCIsInJlcXVpcmVkIiwiYWJ1c2VVc2VyUmVwb3J0c1JlcG9zaXRvcnkiLCJhYnVzZVJlcG9ydFNlcnZpY2UiLCJwcyIsIm1lIiwicmVwb3J0IiwiZmluZE9uZUJ5IiwiZm9yd2FyZCJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxNQUFNLEVBQUVDLFVBQVUsUUFBUSxpQkFBaUI7QUFDcEQsU0FBU0MsUUFBUSxRQUFRLHlCQUFnQztBQUV6RCxTQUFTQyxFQUFFLFFBQVEsNEJBQWtCO0FBQ3JDLFNBQVNDLFFBQVEsUUFBUSxpQkFBd0I7QUFDakQsU0FBU0Msa0JBQWtCLFFBQVEseUNBQStCO0FBRWxFLE9BQU8sTUFBTUMsT0FBTztJQUNuQkMsTUFBTTtRQUFDO0tBQVE7SUFFZkMsbUJBQW1CO0lBQ25CQyxrQkFBa0I7SUFDbEJDLE1BQU07SUFFTkMsUUFBUTtRQUNQQyxtQkFBbUI7WUFDbEJDLFNBQVM7WUFDVEMsTUFBTTtZQUNOQyxJQUFJO1lBQ0pMLE1BQU07WUFDTk0sZ0JBQWdCO1FBQ2pCO0lBQ0Q7QUFDRCxFQUFXO0FBRVgsT0FBTyxNQUFNQyxXQUFXO0lBQ3ZCQyxNQUFNO0lBQ05DLFlBQVk7UUFDWEMsVUFBVTtZQUFFRixNQUFNO1lBQVVHLFFBQVE7UUFBYTtJQUNsRDtJQUNBQyxVQUFVO1FBQUM7S0FBVztBQUN2QixFQUFXO0FBR1gsZUFBZSxxQkFBY3BCOzs7SUFDNUIsWUFDQyxBQUNRcUIsMEJBQXNELEVBQzlELEFBQVFDLGtCQUFzQyxDQUM3QztRQUNELEtBQUssQ0FBQ2xCLE1BQU1XLFVBQVUsT0FBT1EsSUFBSUM7WUFDaEMsTUFBTUMsU0FBUyxNQUFNLElBQUksQ0FBQ0osMEJBQTBCLENBQUNLLFNBQVMsQ0FBQztnQkFBRWIsSUFBSVUsR0FBR0wsUUFBUTtZQUFDO1lBQ2pGLElBQUksQ0FBQ08sUUFBUTtnQkFDWixNQUFNLElBQUl2QixTQUFTRSxLQUFLSyxNQUFNLENBQUNDLGlCQUFpQjtZQUNqRDtZQUVBLE1BQU0sSUFBSSxDQUFDWSxrQkFBa0IsQ0FBQ0ssT0FBTyxDQUFDRixPQUFPWixFQUFFLEVBQUVXO1FBQ2xELFNBVlFILDZCQUFBQSxpQ0FDQUMscUJBQUFBO0lBVVQ7QUFDRDs7OzJCQWJhRCJ9