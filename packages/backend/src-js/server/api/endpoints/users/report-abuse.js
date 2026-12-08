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
import { GetterService } from "../../GetterService.js";
import { RoleService } from "../../../../core/RoleService.js";
import { AbuseReportService } from "../../../../core/AbuseReportService.js";
import { ApiError } from "../../error.js";
export const meta = {
    tags: [
        'users'
    ],
    requireCredential: true,
    kind: 'write:report-abuse',
    description: 'File a report.',
    errors: {
        noSuchUser: {
            message: 'No such user.',
            code: 'NO_SUCH_USER',
            id: '1acefcb5-0959-43fd-9685-b48305736cb5'
        },
        cannotReportYourself: {
            message: 'Cannot report yourself.',
            code: 'CANNOT_REPORT_YOURSELF',
            id: '1e13149e-b1e8-43cf-902e-c01dbfcb202f'
        },
        cannotReportAdmin: {
            message: 'Cannot report the admin.',
            code: 'CANNOT_REPORT_THE_ADMIN',
            id: '35e166f5-05fb-4f87-a2d5-adb42676d48f'
        }
    }
};
export const paramDef = {
    type: 'object',
    properties: {
        userId: {
            type: 'string',
            format: 'misskey:id'
        },
        comment: {
            type: 'string',
            minLength: 1,
            maxLength: 2048
        }
    },
    required: [
        'userId',
        'comment'
    ]
};
export default class _class extends Endpoint {
    getterService;
    roleService;
    abuseReportService;
    constructor(getterService, roleService, abuseReportService){
        super(meta, paramDef, async (ps, me)=>{
            // Lookup user
            const targetUser = await this.getterService.getUser(ps.userId).catch((err)=>{
                if (err.id === '15348ddd-432d-49c2-8a5a-8069753becff') throw new ApiError(meta.errors.noSuchUser);
                throw err;
            });
            if (targetUser.id === me.id) {
                throw new ApiError(meta.errors.cannotReportYourself);
            }
            if (await this.roleService.isAdministrator(targetUser)) {
                throw new ApiError(meta.errors.cannotReportAdmin);
            }
            await this.abuseReportService.report([
                {
                    targetUserId: targetUser.id,
                    targetUserHost: targetUser.host,
                    reporterId: me.id,
                    reporterHost: null,
                    comment: ps.comment
                }
            ]);
        }), this.getterService = getterService, this.roleService = roleService, this.abuseReportService = abuseReportService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof GetterService === "undefined" ? Object : GetterService,
        typeof RoleService === "undefined" ? Object : RoleService,
        typeof AbuseReportService === "undefined" ? Object : AbuseReportService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy91c2Vycy9yZXBvcnQtYWJ1c2UudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgeyBFbmRwb2ludCB9IGZyb20gJ0Avc2VydmVyL2FwaS9lbmRwb2ludC1iYXNlLmpzJztcbmltcG9ydCB7IEdldHRlclNlcnZpY2UgfSBmcm9tICdAL3NlcnZlci9hcGkvR2V0dGVyU2VydmljZS5qcyc7XG5pbXBvcnQgeyBSb2xlU2VydmljZSB9IGZyb20gJ0AvY29yZS9Sb2xlU2VydmljZS5qcyc7XG5pbXBvcnQgeyBBYnVzZVJlcG9ydFNlcnZpY2UgfSBmcm9tICdAL2NvcmUvQWJ1c2VSZXBvcnRTZXJ2aWNlLmpzJztcbmltcG9ydCB7IEFwaUVycm9yIH0gZnJvbSAnLi4vLi4vZXJyb3IuanMnO1xuXG5leHBvcnQgY29uc3QgbWV0YSA9IHtcblx0dGFnczogWyd1c2VycyddLFxuXG5cdHJlcXVpcmVDcmVkZW50aWFsOiB0cnVlLFxuXHRraW5kOiAnd3JpdGU6cmVwb3J0LWFidXNlJyxcblxuXHRkZXNjcmlwdGlvbjogJ0ZpbGUgYSByZXBvcnQuJyxcblxuXHRlcnJvcnM6IHtcblx0XHRub1N1Y2hVc2VyOiB7XG5cdFx0XHRtZXNzYWdlOiAnTm8gc3VjaCB1c2VyLicsXG5cdFx0XHRjb2RlOiAnTk9fU1VDSF9VU0VSJyxcblx0XHRcdGlkOiAnMWFjZWZjYjUtMDk1OS00M2ZkLTk2ODUtYjQ4MzA1NzM2Y2I1Jyxcblx0XHR9LFxuXG5cdFx0Y2Fubm90UmVwb3J0WW91cnNlbGY6IHtcblx0XHRcdG1lc3NhZ2U6ICdDYW5ub3QgcmVwb3J0IHlvdXJzZWxmLicsXG5cdFx0XHRjb2RlOiAnQ0FOTk9UX1JFUE9SVF9ZT1VSU0VMRicsXG5cdFx0XHRpZDogJzFlMTMxNDllLWIxZTgtNDNjZi05MDJlLWMwMWRiZmNiMjAyZicsXG5cdFx0fSxcblxuXHRcdGNhbm5vdFJlcG9ydEFkbWluOiB7XG5cdFx0XHRtZXNzYWdlOiAnQ2Fubm90IHJlcG9ydCB0aGUgYWRtaW4uJyxcblx0XHRcdGNvZGU6ICdDQU5OT1RfUkVQT1JUX1RIRV9BRE1JTicsXG5cdFx0XHRpZDogJzM1ZTE2NmY1LTA1ZmItNGY4Ny1hMmQ1LWFkYjQyNjc2ZDQ4ZicsXG5cdFx0fSxcblx0fSxcbn0gYXMgY29uc3Q7XG5cbmV4cG9ydCBjb25zdCBwYXJhbURlZiA9IHtcblx0dHlwZTogJ29iamVjdCcsXG5cdHByb3BlcnRpZXM6IHtcblx0XHR1c2VySWQ6IHsgdHlwZTogJ3N0cmluZycsIGZvcm1hdDogJ21pc3NrZXk6aWQnIH0sXG5cdFx0Y29tbWVudDogeyB0eXBlOiAnc3RyaW5nJywgbWluTGVuZ3RoOiAxLCBtYXhMZW5ndGg6IDIwNDggfSxcblx0fSxcblx0cmVxdWlyZWQ6IFsndXNlcklkJywgJ2NvbW1lbnQnXSxcbn0gYXMgY29uc3Q7XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBkZWZhdWx0IGNsYXNzIGV4dGVuZHMgRW5kcG9pbnQ8dHlwZW9mIG1ldGEsIHR5cGVvZiBwYXJhbURlZj4geyAvLyBlc2xpbnQtZGlzYWJsZS1saW5lIGltcG9ydC9uby1kZWZhdWx0LWV4cG9ydFxuXHRjb25zdHJ1Y3Rvcihcblx0XHRwcml2YXRlIGdldHRlclNlcnZpY2U6IEdldHRlclNlcnZpY2UsXG5cdFx0cHJpdmF0ZSByb2xlU2VydmljZTogUm9sZVNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBhYnVzZVJlcG9ydFNlcnZpY2U6IEFidXNlUmVwb3J0U2VydmljZSxcblx0KSB7XG5cdFx0c3VwZXIobWV0YSwgcGFyYW1EZWYsIGFzeW5jIChwcywgbWUpID0+IHtcblx0XHRcdC8vIExvb2t1cCB1c2VyXG5cdFx0XHRjb25zdCB0YXJnZXRVc2VyID0gYXdhaXQgdGhpcy5nZXR0ZXJTZXJ2aWNlLmdldFVzZXIocHMudXNlcklkKS5jYXRjaChlcnIgPT4ge1xuXHRcdFx0XHRpZiAoZXJyLmlkID09PSAnMTUzNDhkZGQtNDMyZC00OWMyLThhNWEtODA2OTc1M2JlY2ZmJykgdGhyb3cgbmV3IEFwaUVycm9yKG1ldGEuZXJyb3JzLm5vU3VjaFVzZXIpO1xuXHRcdFx0XHR0aHJvdyBlcnI7XG5cdFx0XHR9KTtcblxuXHRcdFx0aWYgKHRhcmdldFVzZXIuaWQgPT09IG1lLmlkKSB7XG5cdFx0XHRcdHRocm93IG5ldyBBcGlFcnJvcihtZXRhLmVycm9ycy5jYW5ub3RSZXBvcnRZb3Vyc2VsZik7XG5cdFx0XHR9XG5cblx0XHRcdGlmIChhd2FpdCB0aGlzLnJvbGVTZXJ2aWNlLmlzQWRtaW5pc3RyYXRvcih0YXJnZXRVc2VyKSkge1xuXHRcdFx0XHR0aHJvdyBuZXcgQXBpRXJyb3IobWV0YS5lcnJvcnMuY2Fubm90UmVwb3J0QWRtaW4pO1xuXHRcdFx0fVxuXG5cdFx0XHRhd2FpdCB0aGlzLmFidXNlUmVwb3J0U2VydmljZS5yZXBvcnQoW3tcblx0XHRcdFx0dGFyZ2V0VXNlcklkOiB0YXJnZXRVc2VyLmlkLFxuXHRcdFx0XHR0YXJnZXRVc2VySG9zdDogdGFyZ2V0VXNlci5ob3N0LFxuXHRcdFx0XHRyZXBvcnRlcklkOiBtZS5pZCxcblx0XHRcdFx0cmVwb3J0ZXJIb3N0OiBudWxsLFxuXHRcdFx0XHRjb21tZW50OiBwcy5jb21tZW50LFxuXHRcdFx0fV0pO1xuXHRcdH0pO1xuXHR9XG59XG4iXSwibmFtZXMiOlsiSW5qZWN0YWJsZSIsIkVuZHBvaW50IiwiR2V0dGVyU2VydmljZSIsIlJvbGVTZXJ2aWNlIiwiQWJ1c2VSZXBvcnRTZXJ2aWNlIiwiQXBpRXJyb3IiLCJtZXRhIiwidGFncyIsInJlcXVpcmVDcmVkZW50aWFsIiwia2luZCIsImRlc2NyaXB0aW9uIiwiZXJyb3JzIiwibm9TdWNoVXNlciIsIm1lc3NhZ2UiLCJjb2RlIiwiaWQiLCJjYW5ub3RSZXBvcnRZb3Vyc2VsZiIsImNhbm5vdFJlcG9ydEFkbWluIiwicGFyYW1EZWYiLCJ0eXBlIiwicHJvcGVydGllcyIsInVzZXJJZCIsImZvcm1hdCIsImNvbW1lbnQiLCJtaW5MZW5ndGgiLCJtYXhMZW5ndGgiLCJyZXF1aXJlZCIsImdldHRlclNlcnZpY2UiLCJyb2xlU2VydmljZSIsImFidXNlUmVwb3J0U2VydmljZSIsInBzIiwibWUiLCJ0YXJnZXRVc2VyIiwiZ2V0VXNlciIsImNhdGNoIiwiZXJyIiwiaXNBZG1pbmlzdHJhdG9yIiwicmVwb3J0IiwidGFyZ2V0VXNlcklkIiwidGFyZ2V0VXNlckhvc3QiLCJob3N0IiwicmVwb3J0ZXJJZCIsInJlcG9ydGVySG9zdCJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBU0EsVUFBVSxRQUFRLGlCQUFpQjtBQUM1QyxTQUFTQyxRQUFRLFFBQVEseUJBQWdDO0FBQ3pELFNBQVNDLGFBQWEsUUFBUSx5QkFBZ0M7QUFDOUQsU0FBU0MsV0FBVyxRQUFRLGtDQUF3QjtBQUNwRCxTQUFTQyxrQkFBa0IsUUFBUSx5Q0FBK0I7QUFDbEUsU0FBU0MsUUFBUSxRQUFRLGlCQUFpQjtBQUUxQyxPQUFPLE1BQU1DLE9BQU87SUFDbkJDLE1BQU07UUFBQztLQUFRO0lBRWZDLG1CQUFtQjtJQUNuQkMsTUFBTTtJQUVOQyxhQUFhO0lBRWJDLFFBQVE7UUFDUEMsWUFBWTtZQUNYQyxTQUFTO1lBQ1RDLE1BQU07WUFDTkMsSUFBSTtRQUNMO1FBRUFDLHNCQUFzQjtZQUNyQkgsU0FBUztZQUNUQyxNQUFNO1lBQ05DLElBQUk7UUFDTDtRQUVBRSxtQkFBbUI7WUFDbEJKLFNBQVM7WUFDVEMsTUFBTTtZQUNOQyxJQUFJO1FBQ0w7SUFDRDtBQUNELEVBQVc7QUFFWCxPQUFPLE1BQU1HLFdBQVc7SUFDdkJDLE1BQU07SUFDTkMsWUFBWTtRQUNYQyxRQUFRO1lBQUVGLE1BQU07WUFBVUcsUUFBUTtRQUFhO1FBQy9DQyxTQUFTO1lBQUVKLE1BQU07WUFBVUssV0FBVztZQUFHQyxXQUFXO1FBQUs7SUFDMUQ7SUFDQUMsVUFBVTtRQUFDO1FBQVU7S0FBVTtBQUNoQyxFQUFXO0FBR1gsZUFBZSxxQkFBY3pCOzs7O0lBQzVCLFlBQ0MsQUFBUTBCLGFBQTRCLEVBQ3BDLEFBQVFDLFdBQXdCLEVBQ2hDLEFBQVFDLGtCQUFzQyxDQUM3QztRQUNELEtBQUssQ0FBQ3ZCLE1BQU1ZLFVBQVUsT0FBT1ksSUFBSUM7WUFDaEMsY0FBYztZQUNkLE1BQU1DLGFBQWEsTUFBTSxJQUFJLENBQUNMLGFBQWEsQ0FBQ00sT0FBTyxDQUFDSCxHQUFHVCxNQUFNLEVBQUVhLEtBQUssQ0FBQ0MsQ0FBQUE7Z0JBQ3BFLElBQUlBLElBQUlwQixFQUFFLEtBQUssd0NBQXdDLE1BQU0sSUFBSVYsU0FBU0MsS0FBS0ssTUFBTSxDQUFDQyxVQUFVO2dCQUNoRyxNQUFNdUI7WUFDUDtZQUVBLElBQUlILFdBQVdqQixFQUFFLEtBQUtnQixHQUFHaEIsRUFBRSxFQUFFO2dCQUM1QixNQUFNLElBQUlWLFNBQVNDLEtBQUtLLE1BQU0sQ0FBQ0ssb0JBQW9CO1lBQ3BEO1lBRUEsSUFBSSxNQUFNLElBQUksQ0FBQ1ksV0FBVyxDQUFDUSxlQUFlLENBQUNKLGFBQWE7Z0JBQ3ZELE1BQU0sSUFBSTNCLFNBQVNDLEtBQUtLLE1BQU0sQ0FBQ00saUJBQWlCO1lBQ2pEO1lBRUEsTUFBTSxJQUFJLENBQUNZLGtCQUFrQixDQUFDUSxNQUFNLENBQUM7Z0JBQUM7b0JBQ3JDQyxjQUFjTixXQUFXakIsRUFBRTtvQkFDM0J3QixnQkFBZ0JQLFdBQVdRLElBQUk7b0JBQy9CQyxZQUFZVixHQUFHaEIsRUFBRTtvQkFDakIyQixjQUFjO29CQUNkbkIsU0FBU08sR0FBR1AsT0FBTztnQkFDcEI7YUFBRTtRQUNILFNBMUJRSSxnQkFBQUEsb0JBQ0FDLGNBQUFBLGtCQUNBQyxxQkFBQUE7SUF5QlQ7QUFDRCJ9