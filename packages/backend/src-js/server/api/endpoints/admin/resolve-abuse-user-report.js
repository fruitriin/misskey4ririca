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
            id: 'ac3794dd-2ce4-d878-e546-73c60c06b398',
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
        resolvedAs: {
            type: 'string',
            enum: [
                'accept',
                'reject',
                null
            ],
            nullable: true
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
            await this.abuseReportService.resolve([
                {
                    reportId: report.id,
                    resolvedAs: ps.resolvedAs ?? null
                }
            ], me);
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

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9hZG1pbi9yZXNvbHZlLWFidXNlLXVzZXItcmVwb3J0LnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBJbmplY3QsIEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgeyBFbmRwb2ludCB9IGZyb20gJ0Avc2VydmVyL2FwaS9lbmRwb2ludC1iYXNlLmpzJztcbmltcG9ydCB0eXBlIHsgQWJ1c2VVc2VyUmVwb3J0c1JlcG9zaXRvcnkgfSBmcm9tICdAL21vZGVscy9fLmpzJztcbmltcG9ydCB7IERJIH0gZnJvbSAnQC9kaS1zeW1ib2xzLmpzJztcbmltcG9ydCB7IEFwaUVycm9yIH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL2Vycm9yLmpzJztcbmltcG9ydCB7IEFidXNlUmVwb3J0U2VydmljZSB9IGZyb20gJ0AvY29yZS9BYnVzZVJlcG9ydFNlcnZpY2UuanMnO1xuXG5leHBvcnQgY29uc3QgbWV0YSA9IHtcblx0dGFnczogWydhZG1pbiddLFxuXG5cdHJlcXVpcmVDcmVkZW50aWFsOiB0cnVlLFxuXHRyZXF1aXJlTW9kZXJhdG9yOiB0cnVlLFxuXHRraW5kOiAnd3JpdGU6YWRtaW46cmVzb2x2ZS1hYnVzZS11c2VyLXJlcG9ydCcsXG5cblx0ZXJyb3JzOiB7XG5cdFx0bm9TdWNoQWJ1c2VSZXBvcnQ6IHtcblx0XHRcdG1lc3NhZ2U6ICdObyBzdWNoIGFidXNlIHJlcG9ydC4nLFxuXHRcdFx0Y29kZTogJ05PX1NVQ0hfQUJVU0VfUkVQT1JUJyxcblx0XHRcdGlkOiAnYWMzNzk0ZGQtMmNlNC1kODc4LWU1NDYtNzNjNjBjMDZiMzk4Jyxcblx0XHRcdGtpbmQ6ICdzZXJ2ZXInLFxuXHRcdFx0aHR0cFN0YXR1c0NvZGU6IDQwNCxcblx0XHR9LFxuXHR9LFxufSBhcyBjb25zdDtcblxuZXhwb3J0IGNvbnN0IHBhcmFtRGVmID0ge1xuXHR0eXBlOiAnb2JqZWN0Jyxcblx0cHJvcGVydGllczoge1xuXHRcdHJlcG9ydElkOiB7IHR5cGU6ICdzdHJpbmcnLCBmb3JtYXQ6ICdtaXNza2V5OmlkJyB9LFxuXHRcdHJlc29sdmVkQXM6IHsgdHlwZTogJ3N0cmluZycsIGVudW06IFsnYWNjZXB0JywgJ3JlamVjdCcsIG51bGxdLCBudWxsYWJsZTogdHJ1ZSB9LFxuXHR9LFxuXHRyZXF1aXJlZDogWydyZXBvcnRJZCddLFxufSBhcyBjb25zdDtcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGRlZmF1bHQgY2xhc3MgZXh0ZW5kcyBFbmRwb2ludDx0eXBlb2YgbWV0YSwgdHlwZW9mIHBhcmFtRGVmPiB7IC8vIGVzbGludC1kaXNhYmxlLWxpbmUgaW1wb3J0L25vLWRlZmF1bHQtZXhwb3J0XG5cdGNvbnN0cnVjdG9yKFxuXHRcdEBJbmplY3QoREkuYWJ1c2VVc2VyUmVwb3J0c1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSBhYnVzZVVzZXJSZXBvcnRzUmVwb3NpdG9yeTogQWJ1c2VVc2VyUmVwb3J0c1JlcG9zaXRvcnksXG5cdFx0cHJpdmF0ZSBhYnVzZVJlcG9ydFNlcnZpY2U6IEFidXNlUmVwb3J0U2VydmljZSxcblx0KSB7XG5cdFx0c3VwZXIobWV0YSwgcGFyYW1EZWYsIGFzeW5jIChwcywgbWUpID0+IHtcblx0XHRcdGNvbnN0IHJlcG9ydCA9IGF3YWl0IHRoaXMuYWJ1c2VVc2VyUmVwb3J0c1JlcG9zaXRvcnkuZmluZE9uZUJ5KHsgaWQ6IHBzLnJlcG9ydElkIH0pO1xuXHRcdFx0aWYgKCFyZXBvcnQpIHtcblx0XHRcdFx0dGhyb3cgbmV3IEFwaUVycm9yKG1ldGEuZXJyb3JzLm5vU3VjaEFidXNlUmVwb3J0KTtcblx0XHRcdH1cblxuXHRcdFx0YXdhaXQgdGhpcy5hYnVzZVJlcG9ydFNlcnZpY2UucmVzb2x2ZShbeyByZXBvcnRJZDogcmVwb3J0LmlkLCByZXNvbHZlZEFzOiBwcy5yZXNvbHZlZEFzID8/IG51bGwgfV0sIG1lKTtcblx0XHR9KTtcblx0fVxufVxuIl0sIm5hbWVzIjpbIkluamVjdCIsIkluamVjdGFibGUiLCJFbmRwb2ludCIsIkRJIiwiQXBpRXJyb3IiLCJBYnVzZVJlcG9ydFNlcnZpY2UiLCJtZXRhIiwidGFncyIsInJlcXVpcmVDcmVkZW50aWFsIiwicmVxdWlyZU1vZGVyYXRvciIsImtpbmQiLCJlcnJvcnMiLCJub1N1Y2hBYnVzZVJlcG9ydCIsIm1lc3NhZ2UiLCJjb2RlIiwiaWQiLCJodHRwU3RhdHVzQ29kZSIsInBhcmFtRGVmIiwidHlwZSIsInByb3BlcnRpZXMiLCJyZXBvcnRJZCIsImZvcm1hdCIsInJlc29sdmVkQXMiLCJlbnVtIiwibnVsbGFibGUiLCJyZXF1aXJlZCIsImFidXNlVXNlclJlcG9ydHNSZXBvc2l0b3J5IiwiYWJ1c2VSZXBvcnRTZXJ2aWNlIiwicHMiLCJtZSIsInJlcG9ydCIsImZpbmRPbmVCeSIsInJlc29sdmUiXSwibWFwcGluZ3MiOiI7Ozs7Ozs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBU0EsTUFBTSxFQUFFQyxVQUFVLFFBQVEsaUJBQWlCO0FBQ3BELFNBQVNDLFFBQVEsUUFBUSx5QkFBZ0M7QUFFekQsU0FBU0MsRUFBRSxRQUFRLDRCQUFrQjtBQUNyQyxTQUFTQyxRQUFRLFFBQVEsaUJBQXdCO0FBQ2pELFNBQVNDLGtCQUFrQixRQUFRLHlDQUErQjtBQUVsRSxPQUFPLE1BQU1DLE9BQU87SUFDbkJDLE1BQU07UUFBQztLQUFRO0lBRWZDLG1CQUFtQjtJQUNuQkMsa0JBQWtCO0lBQ2xCQyxNQUFNO0lBRU5DLFFBQVE7UUFDUEMsbUJBQW1CO1lBQ2xCQyxTQUFTO1lBQ1RDLE1BQU07WUFDTkMsSUFBSTtZQUNKTCxNQUFNO1lBQ05NLGdCQUFnQjtRQUNqQjtJQUNEO0FBQ0QsRUFBVztBQUVYLE9BQU8sTUFBTUMsV0FBVztJQUN2QkMsTUFBTTtJQUNOQyxZQUFZO1FBQ1hDLFVBQVU7WUFBRUYsTUFBTTtZQUFVRyxRQUFRO1FBQWE7UUFDakRDLFlBQVk7WUFBRUosTUFBTTtZQUFVSyxNQUFNO2dCQUFDO2dCQUFVO2dCQUFVO2FBQUs7WUFBRUMsVUFBVTtRQUFLO0lBQ2hGO0lBQ0FDLFVBQVU7UUFBQztLQUFXO0FBQ3ZCLEVBQVc7QUFHWCxlQUFlLHFCQUFjdkI7OztJQUM1QixZQUNDLEFBQ1F3QiwwQkFBc0QsRUFDOUQsQUFBUUMsa0JBQXNDLENBQzdDO1FBQ0QsS0FBSyxDQUFDckIsTUFBTVcsVUFBVSxPQUFPVyxJQUFJQztZQUNoQyxNQUFNQyxTQUFTLE1BQU0sSUFBSSxDQUFDSiwwQkFBMEIsQ0FBQ0ssU0FBUyxDQUFDO2dCQUFFaEIsSUFBSWEsR0FBR1IsUUFBUTtZQUFDO1lBQ2pGLElBQUksQ0FBQ1UsUUFBUTtnQkFDWixNQUFNLElBQUkxQixTQUFTRSxLQUFLSyxNQUFNLENBQUNDLGlCQUFpQjtZQUNqRDtZQUVBLE1BQU0sSUFBSSxDQUFDZSxrQkFBa0IsQ0FBQ0ssT0FBTyxDQUFDO2dCQUFDO29CQUFFWixVQUFVVSxPQUFPZixFQUFFO29CQUFFTyxZQUFZTSxHQUFHTixVQUFVLElBQUk7Z0JBQUs7YUFBRSxFQUFFTztRQUNyRyxTQVZRSCw2QkFBQUEsaUNBQ0FDLHFCQUFBQTtJQVVUO0FBQ0Q7OzsyQkFiYUQifQ==