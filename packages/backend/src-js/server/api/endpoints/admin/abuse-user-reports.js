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
import { QueryService } from "../../../../core/QueryService.js";
import { DI } from "../../../../di-symbols.js";
import { AbuseUserReportEntityService } from "../../../../core/entities/AbuseUserReportEntityService.js";
export const meta = {
    tags: [
        'admin'
    ],
    requireCredential: true,
    requireModerator: true,
    kind: 'read:admin:abuse-user-reports',
    res: {
        type: 'array',
        optional: false,
        nullable: false,
        items: {
            type: 'object',
            optional: false,
            nullable: false,
            properties: {
                id: {
                    type: 'string',
                    nullable: false,
                    optional: false,
                    format: 'id',
                    example: 'xxxxxxxxxx'
                },
                createdAt: {
                    type: 'string',
                    nullable: false,
                    optional: false,
                    format: 'date-time'
                },
                comment: {
                    type: 'string',
                    nullable: false,
                    optional: false
                },
                resolved: {
                    type: 'boolean',
                    nullable: false,
                    optional: false,
                    example: false
                },
                reporterId: {
                    type: 'string',
                    nullable: false,
                    optional: false,
                    format: 'id'
                },
                targetUserId: {
                    type: 'string',
                    nullable: false,
                    optional: false,
                    format: 'id'
                },
                assigneeId: {
                    type: 'string',
                    nullable: true,
                    optional: false,
                    format: 'id'
                },
                reporter: {
                    type: 'object',
                    nullable: false,
                    optional: false,
                    ref: 'UserDetailedNotMe'
                },
                targetUser: {
                    type: 'object',
                    nullable: false,
                    optional: false,
                    ref: 'UserDetailedNotMe'
                },
                assignee: {
                    type: 'object',
                    nullable: true,
                    optional: false,
                    ref: 'UserDetailedNotMe'
                },
                forwarded: {
                    type: 'boolean',
                    nullable: false,
                    optional: false
                },
                resolvedAs: {
                    type: 'string',
                    nullable: true,
                    optional: false,
                    enum: [
                        'accept',
                        'reject',
                        null
                    ]
                },
                moderationNote: {
                    type: 'string',
                    nullable: false,
                    optional: false
                }
            }
        }
    }
};
export const paramDef = {
    type: 'object',
    properties: {
        limit: {
            type: 'integer',
            minimum: 1,
            maximum: 100,
            default: 10
        },
        sinceId: {
            type: 'string',
            format: 'misskey:id'
        },
        untilId: {
            type: 'string',
            format: 'misskey:id'
        },
        sinceDate: {
            type: 'integer'
        },
        untilDate: {
            type: 'integer'
        },
        state: {
            type: 'string',
            nullable: true,
            default: null
        },
        reporterOrigin: {
            type: 'string',
            enum: [
                'combined',
                'local',
                'remote'
            ],
            default: 'combined'
        },
        targetUserOrigin: {
            type: 'string',
            enum: [
                'combined',
                'local',
                'remote'
            ],
            default: 'combined'
        }
    },
    required: []
};
export default class _class extends Endpoint {
    abuseUserReportsRepository;
    abuseUserReportEntityService;
    queryService;
    constructor(abuseUserReportsRepository, abuseUserReportEntityService, queryService){
        super(meta, paramDef, async (ps, me)=>{
            const query = this.queryService.makePaginationQuery(this.abuseUserReportsRepository.createQueryBuilder('report'), ps.sinceId, ps.untilId, ps.sinceDate, ps.untilDate);
            switch(ps.state){
                case 'resolved':
                    query.andWhere('report.resolved = TRUE');
                    break;
                case 'unresolved':
                    query.andWhere('report.resolved = FALSE');
                    break;
            }
            switch(ps.reporterOrigin){
                case 'local':
                    query.andWhere('report.reporterHost IS NULL');
                    break;
                case 'remote':
                    query.andWhere('report.reporterHost IS NOT NULL');
                    break;
            }
            switch(ps.targetUserOrigin){
                case 'local':
                    query.andWhere('report.targetUserHost IS NULL');
                    break;
                case 'remote':
                    query.andWhere('report.targetUserHost IS NOT NULL');
                    break;
            }
            const reports = await query.limit(ps.limit).getMany();
            return await this.abuseUserReportEntityService.packMany(reports);
        }), this.abuseUserReportsRepository = abuseUserReportsRepository, this.abuseUserReportEntityService = abuseUserReportEntityService, this.queryService = queryService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.abuseUserReportsRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof AbuseUserReportsRepository === "undefined" ? Object : AbuseUserReportsRepository,
        typeof AbuseUserReportEntityService === "undefined" ? Object : AbuseUserReportEntityService,
        typeof QueryService === "undefined" ? Object : QueryService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9hZG1pbi9hYnVzZS11c2VyLXJlcG9ydHMudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEluamVjdCwgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB7IEVuZHBvaW50IH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL2VuZHBvaW50LWJhc2UuanMnO1xuaW1wb3J0IHR5cGUgeyBBYnVzZVVzZXJSZXBvcnRzUmVwb3NpdG9yeSB9IGZyb20gJ0AvbW9kZWxzL18uanMnO1xuaW1wb3J0IHsgUXVlcnlTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL1F1ZXJ5U2VydmljZS5qcyc7XG5pbXBvcnQgeyBESSB9IGZyb20gJ0AvZGktc3ltYm9scy5qcyc7XG5pbXBvcnQgeyBBYnVzZVVzZXJSZXBvcnRFbnRpdHlTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL2VudGl0aWVzL0FidXNlVXNlclJlcG9ydEVudGl0eVNlcnZpY2UuanMnO1xuXG5leHBvcnQgY29uc3QgbWV0YSA9IHtcblx0dGFnczogWydhZG1pbiddLFxuXG5cdHJlcXVpcmVDcmVkZW50aWFsOiB0cnVlLFxuXHRyZXF1aXJlTW9kZXJhdG9yOiB0cnVlLFxuXHRraW5kOiAncmVhZDphZG1pbjphYnVzZS11c2VyLXJlcG9ydHMnLFxuXG5cdHJlczoge1xuXHRcdHR5cGU6ICdhcnJheScsXG5cdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0aXRlbXM6IHtcblx0XHRcdHR5cGU6ICdvYmplY3QnLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRwcm9wZXJ0aWVzOiB7XG5cdFx0XHRcdGlkOiB7XG5cdFx0XHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRcdFx0bnVsbGFibGU6IGZhbHNlLCBvcHRpb25hbDogZmFsc2UsXG5cdFx0XHRcdFx0Zm9ybWF0OiAnaWQnLFxuXHRcdFx0XHRcdGV4YW1wbGU6ICd4eHh4eHh4eHh4Jyxcblx0XHRcdFx0fSxcblx0XHRcdFx0Y3JlYXRlZEF0OiB7XG5cdFx0XHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRcdFx0bnVsbGFibGU6IGZhbHNlLCBvcHRpb25hbDogZmFsc2UsXG5cdFx0XHRcdFx0Zm9ybWF0OiAnZGF0ZS10aW1lJyxcblx0XHRcdFx0fSxcblx0XHRcdFx0Y29tbWVudDoge1xuXHRcdFx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0XHRcdG51bGxhYmxlOiBmYWxzZSwgb3B0aW9uYWw6IGZhbHNlLFxuXHRcdFx0XHR9LFxuXHRcdFx0XHRyZXNvbHZlZDoge1xuXHRcdFx0XHRcdHR5cGU6ICdib29sZWFuJyxcblx0XHRcdFx0XHRudWxsYWJsZTogZmFsc2UsIG9wdGlvbmFsOiBmYWxzZSxcblx0XHRcdFx0XHRleGFtcGxlOiBmYWxzZSxcblx0XHRcdFx0fSxcblx0XHRcdFx0cmVwb3J0ZXJJZDoge1xuXHRcdFx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0XHRcdG51bGxhYmxlOiBmYWxzZSwgb3B0aW9uYWw6IGZhbHNlLFxuXHRcdFx0XHRcdGZvcm1hdDogJ2lkJyxcblx0XHRcdFx0fSxcblx0XHRcdFx0dGFyZ2V0VXNlcklkOiB7XG5cdFx0XHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRcdFx0bnVsbGFibGU6IGZhbHNlLCBvcHRpb25hbDogZmFsc2UsXG5cdFx0XHRcdFx0Zm9ybWF0OiAnaWQnLFxuXHRcdFx0XHR9LFxuXHRcdFx0XHRhc3NpZ25lZUlkOiB7XG5cdFx0XHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRcdFx0bnVsbGFibGU6IHRydWUsIG9wdGlvbmFsOiBmYWxzZSxcblx0XHRcdFx0XHRmb3JtYXQ6ICdpZCcsXG5cdFx0XHRcdH0sXG5cdFx0XHRcdHJlcG9ydGVyOiB7XG5cdFx0XHRcdFx0dHlwZTogJ29iamVjdCcsXG5cdFx0XHRcdFx0bnVsbGFibGU6IGZhbHNlLCBvcHRpb25hbDogZmFsc2UsXG5cdFx0XHRcdFx0cmVmOiAnVXNlckRldGFpbGVkTm90TWUnLFxuXHRcdFx0XHR9LFxuXHRcdFx0XHR0YXJnZXRVc2VyOiB7XG5cdFx0XHRcdFx0dHlwZTogJ29iamVjdCcsXG5cdFx0XHRcdFx0bnVsbGFibGU6IGZhbHNlLCBvcHRpb25hbDogZmFsc2UsXG5cdFx0XHRcdFx0cmVmOiAnVXNlckRldGFpbGVkTm90TWUnLFxuXHRcdFx0XHR9LFxuXHRcdFx0XHRhc3NpZ25lZToge1xuXHRcdFx0XHRcdHR5cGU6ICdvYmplY3QnLFxuXHRcdFx0XHRcdG51bGxhYmxlOiB0cnVlLCBvcHRpb25hbDogZmFsc2UsXG5cdFx0XHRcdFx0cmVmOiAnVXNlckRldGFpbGVkTm90TWUnLFxuXHRcdFx0XHR9LFxuXHRcdFx0XHRmb3J3YXJkZWQ6IHtcblx0XHRcdFx0XHR0eXBlOiAnYm9vbGVhbicsXG5cdFx0XHRcdFx0bnVsbGFibGU6IGZhbHNlLCBvcHRpb25hbDogZmFsc2UsXG5cdFx0XHRcdH0sXG5cdFx0XHRcdHJlc29sdmVkQXM6IHtcblx0XHRcdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdFx0XHRudWxsYWJsZTogdHJ1ZSwgb3B0aW9uYWw6IGZhbHNlLFxuXHRcdFx0XHRcdGVudW06IFsnYWNjZXB0JywgJ3JlamVjdCcsIG51bGxdLFxuXHRcdFx0XHR9LFxuXHRcdFx0XHRtb2RlcmF0aW9uTm90ZToge1xuXHRcdFx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0XHRcdG51bGxhYmxlOiBmYWxzZSwgb3B0aW9uYWw6IGZhbHNlLFxuXHRcdFx0XHR9LFxuXHRcdFx0fSxcblx0XHR9LFxuXHR9LFxufSBhcyBjb25zdDtcblxuZXhwb3J0IGNvbnN0IHBhcmFtRGVmID0ge1xuXHR0eXBlOiAnb2JqZWN0Jyxcblx0cHJvcGVydGllczoge1xuXHRcdGxpbWl0OiB7IHR5cGU6ICdpbnRlZ2VyJywgbWluaW11bTogMSwgbWF4aW11bTogMTAwLCBkZWZhdWx0OiAxMCB9LFxuXHRcdHNpbmNlSWQ6IHsgdHlwZTogJ3N0cmluZycsIGZvcm1hdDogJ21pc3NrZXk6aWQnIH0sXG5cdFx0dW50aWxJZDogeyB0eXBlOiAnc3RyaW5nJywgZm9ybWF0OiAnbWlzc2tleTppZCcgfSxcblx0XHRzaW5jZURhdGU6IHsgdHlwZTogJ2ludGVnZXInIH0sXG5cdFx0dW50aWxEYXRlOiB7IHR5cGU6ICdpbnRlZ2VyJyB9LFxuXHRcdHN0YXRlOiB7IHR5cGU6ICdzdHJpbmcnLCBudWxsYWJsZTogdHJ1ZSwgZGVmYXVsdDogbnVsbCB9LFxuXHRcdHJlcG9ydGVyT3JpZ2luOiB7IHR5cGU6ICdzdHJpbmcnLCBlbnVtOiBbJ2NvbWJpbmVkJywgJ2xvY2FsJywgJ3JlbW90ZSddLCBkZWZhdWx0OiAnY29tYmluZWQnIH0sXG5cdFx0dGFyZ2V0VXNlck9yaWdpbjogeyB0eXBlOiAnc3RyaW5nJywgZW51bTogWydjb21iaW5lZCcsICdsb2NhbCcsICdyZW1vdGUnXSwgZGVmYXVsdDogJ2NvbWJpbmVkJyB9LFxuXHR9LFxuXHRyZXF1aXJlZDogW10sXG59IGFzIGNvbnN0O1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgZGVmYXVsdCBjbGFzcyBleHRlbmRzIEVuZHBvaW50PHR5cGVvZiBtZXRhLCB0eXBlb2YgcGFyYW1EZWY+IHsgLy8gZXNsaW50LWRpc2FibGUtbGluZSBpbXBvcnQvbm8tZGVmYXVsdC1leHBvcnRcblx0Y29uc3RydWN0b3IoXG5cdFx0QEluamVjdChESS5hYnVzZVVzZXJSZXBvcnRzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIGFidXNlVXNlclJlcG9ydHNSZXBvc2l0b3J5OiBBYnVzZVVzZXJSZXBvcnRzUmVwb3NpdG9yeSxcblxuXHRcdHByaXZhdGUgYWJ1c2VVc2VyUmVwb3J0RW50aXR5U2VydmljZTogQWJ1c2VVc2VyUmVwb3J0RW50aXR5U2VydmljZSxcblx0XHRwcml2YXRlIHF1ZXJ5U2VydmljZTogUXVlcnlTZXJ2aWNlLFxuXHQpIHtcblx0XHRzdXBlcihtZXRhLCBwYXJhbURlZiwgYXN5bmMgKHBzLCBtZSkgPT4ge1xuXHRcdFx0Y29uc3QgcXVlcnkgPSB0aGlzLnF1ZXJ5U2VydmljZS5tYWtlUGFnaW5hdGlvblF1ZXJ5KHRoaXMuYWJ1c2VVc2VyUmVwb3J0c1JlcG9zaXRvcnkuY3JlYXRlUXVlcnlCdWlsZGVyKCdyZXBvcnQnKSwgcHMuc2luY2VJZCwgcHMudW50aWxJZCwgcHMuc2luY2VEYXRlLCBwcy51bnRpbERhdGUpO1xuXG5cdFx0XHRzd2l0Y2ggKHBzLnN0YXRlKSB7XG5cdFx0XHRcdGNhc2UgJ3Jlc29sdmVkJzogcXVlcnkuYW5kV2hlcmUoJ3JlcG9ydC5yZXNvbHZlZCA9IFRSVUUnKTsgYnJlYWs7XG5cdFx0XHRcdGNhc2UgJ3VucmVzb2x2ZWQnOiBxdWVyeS5hbmRXaGVyZSgncmVwb3J0LnJlc29sdmVkID0gRkFMU0UnKTsgYnJlYWs7XG5cdFx0XHR9XG5cblx0XHRcdHN3aXRjaCAocHMucmVwb3J0ZXJPcmlnaW4pIHtcblx0XHRcdFx0Y2FzZSAnbG9jYWwnOiBxdWVyeS5hbmRXaGVyZSgncmVwb3J0LnJlcG9ydGVySG9zdCBJUyBOVUxMJyk7IGJyZWFrO1xuXHRcdFx0XHRjYXNlICdyZW1vdGUnOiBxdWVyeS5hbmRXaGVyZSgncmVwb3J0LnJlcG9ydGVySG9zdCBJUyBOT1QgTlVMTCcpOyBicmVhaztcblx0XHRcdH1cblxuXHRcdFx0c3dpdGNoIChwcy50YXJnZXRVc2VyT3JpZ2luKSB7XG5cdFx0XHRcdGNhc2UgJ2xvY2FsJzogcXVlcnkuYW5kV2hlcmUoJ3JlcG9ydC50YXJnZXRVc2VySG9zdCBJUyBOVUxMJyk7IGJyZWFrO1xuXHRcdFx0XHRjYXNlICdyZW1vdGUnOiBxdWVyeS5hbmRXaGVyZSgncmVwb3J0LnRhcmdldFVzZXJIb3N0IElTIE5PVCBOVUxMJyk7IGJyZWFrO1xuXHRcdFx0fVxuXG5cdFx0XHRjb25zdCByZXBvcnRzID0gYXdhaXQgcXVlcnkubGltaXQocHMubGltaXQpLmdldE1hbnkoKTtcblxuXHRcdFx0cmV0dXJuIGF3YWl0IHRoaXMuYWJ1c2VVc2VyUmVwb3J0RW50aXR5U2VydmljZS5wYWNrTWFueShyZXBvcnRzKTtcblx0XHR9KTtcblx0fVxufVxuIl0sIm5hbWVzIjpbIkluamVjdCIsIkluamVjdGFibGUiLCJFbmRwb2ludCIsIlF1ZXJ5U2VydmljZSIsIkRJIiwiQWJ1c2VVc2VyUmVwb3J0RW50aXR5U2VydmljZSIsIm1ldGEiLCJ0YWdzIiwicmVxdWlyZUNyZWRlbnRpYWwiLCJyZXF1aXJlTW9kZXJhdG9yIiwia2luZCIsInJlcyIsInR5cGUiLCJvcHRpb25hbCIsIm51bGxhYmxlIiwiaXRlbXMiLCJwcm9wZXJ0aWVzIiwiaWQiLCJmb3JtYXQiLCJleGFtcGxlIiwiY3JlYXRlZEF0IiwiY29tbWVudCIsInJlc29sdmVkIiwicmVwb3J0ZXJJZCIsInRhcmdldFVzZXJJZCIsImFzc2lnbmVlSWQiLCJyZXBvcnRlciIsInJlZiIsInRhcmdldFVzZXIiLCJhc3NpZ25lZSIsImZvcndhcmRlZCIsInJlc29sdmVkQXMiLCJlbnVtIiwibW9kZXJhdGlvbk5vdGUiLCJwYXJhbURlZiIsImxpbWl0IiwibWluaW11bSIsIm1heGltdW0iLCJkZWZhdWx0Iiwic2luY2VJZCIsInVudGlsSWQiLCJzaW5jZURhdGUiLCJ1bnRpbERhdGUiLCJzdGF0ZSIsInJlcG9ydGVyT3JpZ2luIiwidGFyZ2V0VXNlck9yaWdpbiIsInJlcXVpcmVkIiwiYWJ1c2VVc2VyUmVwb3J0c1JlcG9zaXRvcnkiLCJhYnVzZVVzZXJSZXBvcnRFbnRpdHlTZXJ2aWNlIiwicXVlcnlTZXJ2aWNlIiwicHMiLCJtZSIsInF1ZXJ5IiwibWFrZVBhZ2luYXRpb25RdWVyeSIsImNyZWF0ZVF1ZXJ5QnVpbGRlciIsImFuZFdoZXJlIiwicmVwb3J0cyIsImdldE1hbnkiLCJwYWNrTWFueSJdLCJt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