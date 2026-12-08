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
import { DI } from "../../di-symbols.js";
import { awaitAll } from "../../misc/prelude/await-all.js";
import { bindThis } from "../../decorators.js";
import { IdService } from "../IdService.js";
import { UserEntityService } from "./UserEntityService.js";
export class AbuseUserReportEntityService {
    abuseUserReportsRepository;
    userEntityService;
    idService;
    constructor(abuseUserReportsRepository, userEntityService, idService){
        this.abuseUserReportsRepository = abuseUserReportsRepository;
        this.userEntityService = userEntityService;
        this.idService = idService;
    }
    async pack(src, hint) {
        const report = typeof src === 'object' ? src : await this.abuseUserReportsRepository.findOneByOrFail({
            id: src
        });
        return await awaitAll({
            id: report.id,
            createdAt: this.idService.parse(report.id).date.toISOString(),
            comment: report.comment,
            resolved: report.resolved,
            reporterId: report.reporterId,
            targetUserId: report.targetUserId,
            assigneeId: report.assigneeId,
            reporter: hint?.packedReporter ?? this.userEntityService.pack(report.reporter ?? report.reporterId, null, {
                schema: 'UserDetailedNotMe'
            }),
            targetUser: hint?.packedTargetUser ?? this.userEntityService.pack(report.targetUser ?? report.targetUserId, null, {
                schema: 'UserDetailedNotMe'
            }),
            assignee: report.assigneeId ? hint?.packedAssignee ?? this.userEntityService.pack(report.assignee ?? report.assigneeId, null, {
                schema: 'UserDetailedNotMe'
            }) : null,
            forwarded: report.forwarded,
            resolvedAs: report.resolvedAs,
            moderationNote: report.moderationNote
        });
    }
    async packMany(reports) {
        const _reporters = reports.map(({ reporter, reporterId })=>reporter ?? reporterId);
        const _targetUsers = reports.map(({ targetUser, targetUserId })=>targetUser ?? targetUserId);
        const _assignees = reports.map(({ assignee, assigneeId })=>assignee ?? assigneeId).filter((x)=>x != null);
        const _userMap = await this.userEntityService.packMany([
            ..._reporters,
            ..._targetUsers,
            ..._assignees
        ], null, {
            schema: 'UserDetailedNotMe'
        }).then((users)=>new Map(users.map((u)=>[
                    u.id,
                    u
                ])));
        return Promise.all(reports.map((report)=>{
            const packedReporter = _userMap.get(report.reporterId);
            const packedTargetUser = _userMap.get(report.targetUserId);
            const packedAssignee = report.assigneeId != null ? _userMap.get(report.assigneeId) : undefined;
            return this.pack(report, {
                packedReporter,
                packedTargetUser,
                packedAssignee
            });
        }));
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], AbuseUserReportEntityService.prototype, "pack", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Array
    ]),
    _ts_metadata("design:returntype", Promise)
], AbuseUserReportEntityService.prototype, "packMany", null);
AbuseUserReportEntityService = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.abuseUserReportsRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof AbuseUserReportsRepository === "undefined" ? Object : AbuseUserReportsRepository,
        typeof UserEntityService === "undefined" ? Object : UserEntityService,
        typeof IdService === "undefined" ? Object : IdService
    ])
], AbuseUserReportEntityService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uL3NyYy9jb3JlL2VudGl0aWVzL0FidXNlVXNlclJlcG9ydEVudGl0eVNlcnZpY2UudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEluamVjdCwgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB7IERJIH0gZnJvbSAnQC9kaS1zeW1ib2xzLmpzJztcbmltcG9ydCB0eXBlIHsgQWJ1c2VVc2VyUmVwb3J0c1JlcG9zaXRvcnkgfSBmcm9tICdAL21vZGVscy9fLmpzJztcbmltcG9ydCB7IGF3YWl0QWxsIH0gZnJvbSAnQC9taXNjL3ByZWx1ZGUvYXdhaXQtYWxsLmpzJztcbmltcG9ydCB0eXBlIHsgTWlBYnVzZVVzZXJSZXBvcnQgfSBmcm9tICdAL21vZGVscy9BYnVzZVVzZXJSZXBvcnQuanMnO1xuaW1wb3J0IHsgYmluZFRoaXMgfSBmcm9tICdAL2RlY29yYXRvcnMuanMnO1xuaW1wb3J0IHsgSWRTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL0lkU2VydmljZS5qcyc7XG5pbXBvcnQgdHlwZSB7IFBhY2tlZCB9IGZyb20gJ0AvbWlzYy9qc29uLXNjaGVtYS5qcyc7XG5pbXBvcnQgeyBVc2VyRW50aXR5U2VydmljZSB9IGZyb20gJy4vVXNlckVudGl0eVNlcnZpY2UuanMnO1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgY2xhc3MgQWJ1c2VVc2VyUmVwb3J0RW50aXR5U2VydmljZSB7XG5cdGNvbnN0cnVjdG9yKFxuXHRcdEBJbmplY3QoREkuYWJ1c2VVc2VyUmVwb3J0c1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSBhYnVzZVVzZXJSZXBvcnRzUmVwb3NpdG9yeTogQWJ1c2VVc2VyUmVwb3J0c1JlcG9zaXRvcnksXG5cblx0XHRwcml2YXRlIHVzZXJFbnRpdHlTZXJ2aWNlOiBVc2VyRW50aXR5U2VydmljZSxcblx0XHRwcml2YXRlIGlkU2VydmljZTogSWRTZXJ2aWNlLFxuXHQpIHtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgcGFjayhcblx0XHRzcmM6IE1pQWJ1c2VVc2VyUmVwb3J0WydpZCddIHwgTWlBYnVzZVVzZXJSZXBvcnQsXG5cdFx0aGludD86IHtcblx0XHRcdHBhY2tlZFJlcG9ydGVyPzogUGFja2VkPCdVc2VyRGV0YWlsZWROb3RNZSc+LFxuXHRcdFx0cGFja2VkVGFyZ2V0VXNlcj86IFBhY2tlZDwnVXNlckRldGFpbGVkTm90TWUnPixcblx0XHRcdHBhY2tlZEFzc2lnbmVlPzogUGFja2VkPCdVc2VyRGV0YWlsZWROb3RNZSc+LFxuXHRcdH0sXG5cdCkge1xuXHRcdGNvbnN0IHJlcG9ydCA9IHR5cGVvZiBzcmMgPT09ICdvYmplY3QnID8gc3JjIDogYXdhaXQgdGhpcy5hYnVzZVVzZXJSZXBvcnRzUmVwb3NpdG9yeS5maW5kT25lQnlPckZhaWwoeyBpZDogc3JjIH0pO1xuXG5cdFx0cmV0dXJuIGF3YWl0IGF3YWl0QWxsKHtcblx0XHRcdGlkOiByZXBvcnQuaWQsXG5cdFx0XHRjcmVhdGVkQXQ6IHRoaXMuaWRTZXJ2aWNlLnBhcnNlKHJlcG9ydC5pZCkuZGF0ZS50b0lTT1N0cmluZygpLFxuXHRcdFx0Y29tbWVudDogcmVwb3J0LmNvbW1lbnQsXG5cdFx0XHRyZXNvbHZlZDogcmVwb3J0LnJlc29sdmVkLFxuXHRcdFx0cmVwb3J0ZXJJZDogcmVwb3J0LnJlcG9ydGVySWQsXG5cdFx0XHR0YXJnZXRVc2VySWQ6IHJlcG9ydC50YXJnZXRVc2VySWQsXG5cdFx0XHRhc3NpZ25lZUlkOiByZXBvcnQuYXNzaWduZWVJZCxcblx0XHRcdHJlcG9ydGVyOiBoaW50Py5wYWNrZWRSZXBvcnRlciA/PyB0aGlzLnVzZXJFbnRpdHlTZXJ2aWNlLnBhY2socmVwb3J0LnJlcG9ydGVyID8/IHJlcG9ydC5yZXBvcnRlcklkLCBudWxsLCB7XG5cdFx0XHRcdHNjaGVtYTogJ1VzZXJEZXRhaWxlZE5vdE1lJyxcblx0XHRcdH0pLFxuXHRcdFx0dGFyZ2V0VXNlcjogaGludD8ucGFja2VkVGFyZ2V0VXNlciA/PyB0aGlzLnVzZXJFbnRpdHlTZXJ2aWNlLnBhY2socmVwb3J0LnRhcmdldFVzZXIgPz8gcmVwb3J0LnRhcmdldFVzZXJJZCwgbnVsbCwge1xuXHRcdFx0XHRzY2hlbWE6ICdVc2VyRGV0YWlsZWROb3RNZScsXG5cdFx0XHR9KSxcblx0XHRcdGFzc2lnbmVlOiByZXBvcnQuYXNzaWduZWVJZCA/IGhpbnQ/LnBhY2tlZEFzc2lnbmVlID8/IHRoaXMudXNlckVudGl0eVNlcnZpY2UucGFjayhyZXBvcnQuYXNzaWduZWUgPz8gcmVwb3J0LmFzc2lnbmVlSWQsIG51bGwsIHtcblx0XHRcdFx0c2NoZW1hOiAnVXNlckRldGFpbGVkTm90TWUnLFxuXHRcdFx0fSkgOiBudWxsLFxuXHRcdFx0Zm9yd2FyZGVkOiByZXBvcnQuZm9yd2FyZGVkLFxuXHRcdFx0cmVzb2x2ZWRBczogcmVwb3J0LnJlc29sdmVkQXMsXG5cdFx0XHRtb2RlcmF0aW9uTm90ZTogcmVwb3J0Lm1vZGVyYXRpb25Ob3RlLFxuXHRcdH0pO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyBwYWNrTWFueShcblx0XHRyZXBvcnRzOiBNaUFidXNlVXNlclJlcG9ydFtdLFxuXHQpIHtcblx0XHRjb25zdCBfcmVwb3J0ZXJzID0gcmVwb3J0cy5tYXAoKHsgcmVwb3J0ZXIsIHJlcG9ydGVySWQgfSkgPT4gcmVwb3J0ZXIgPz8gcmVwb3J0ZXJJZCk7XG5cdFx0Y29uc3QgX3RhcmdldFVzZXJzID0gcmVwb3J0cy5tYXAoKHsgdGFyZ2V0VXNlciwgdGFyZ2V0VXNlcklkIH0pID0+IHRhcmdldFVzZXIgPz8gdGFyZ2V0VXNlcklkKTtcblx0XHRjb25zdCBfYXNzaWduZWVzID0gcmVwb3J0cy5tYXAoKHsgYXNzaWduZWUsIGFzc2lnbmVlSWQgfSkgPT4gYXNzaWduZWUgPz8gYXNzaWduZWVJZCkuZmlsdGVyKHggPT4geCAhPSBudWxsKTtcblx0XHRjb25zdCBfdXNlck1hcCA9IGF3YWl0IHRoaXMudXNlckVudGl0eVNlcnZpY2UucGFja01hbnkoXG5cdFx0XHRbLi4uX3JlcG9ydGVycywgLi4uX3RhcmdldFVzZXJzLCAuLi5fYXNzaWduZWVzXSxcblx0XHRcdG51bGwsXG5cdFx0XHR7IHNjaGVtYTogJ1VzZXJEZXRhaWxlZE5vdE1lJyB9LFxuXHRcdCkudGhlbih1c2VycyA9PiBuZXcgTWFwKHVzZXJzLm1hcCh1ID0+IFt1LmlkLCB1XSkpKTtcblx0XHRyZXR1cm4gUHJvbWlzZS5hbGwoXG5cdFx0XHRyZXBvcnRzLm1hcChyZXBvcnQgPT4ge1xuXHRcdFx0XHRjb25zdCBwYWNrZWRSZXBvcnRlciA9IF91c2VyTWFwLmdldChyZXBvcnQucmVwb3J0ZXJJZCk7XG5cdFx0XHRcdGNvbnN0IHBhY2tlZFRhcmdldFVzZXIgPSBfdXNlck1hcC5nZXQocmVwb3J0LnRhcmdldFVzZXJJZCk7XG5cdFx0XHRcdGNvbnN0IHBhY2tlZEFzc2lnbmVlID0gcmVwb3J0LmFzc2lnbmVlSWQgIT0gbnVsbCA/IF91c2VyTWFwLmdldChyZXBvcnQuYXNzaWduZWVJZCkgOiB1bmRlZmluZWQ7XG5cdFx0XHRcdHJldHVybiB0aGlzLnBhY2socmVwb3J0LCB7IHBhY2tlZFJlcG9ydGVyLCBwYWNrZWRUYXJnZXRVc2VyLCBwYWNrZWRBc3NpZ25lZSB9KTtcblx0XHRcdH0pLFxuXHRcdCk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJJbmplY3QiLCJJbmplY3RhYmxlIiwiREkiLCJhd2FpdEFsbCIsImJpbmRUaGlzIiwiSWRTZXJ2aWNlIiwiVXNlckVudGl0eVNlcnZpY2UiLCJBYnVzZVVzZXJSZXBvcnRFbnRpdHlTZXJ2aWNlIiwiYWJ1c2VVc2VyUmVwb3J0c1JlcG9zaXRvcnkiLCJ1c2VyRW50aXR5U2VydmljZSIsImlkU2VydmljZSIsInBhY2siLCJzcmMiLCJoaW50IiwicmVwb3J0IiwiZmluZE9uZUJ5T3JGYWlsIiwiaWQiLCJjcmVhdGVkQXQiLCJwYXJzZSIsImRhdGUiLCJ0b0lTT1N0cmluZyIsImNvbW1lbnQiLCJyZXNvbHZlZCIsInJlcG9ydGVySWQiLCJ0YXJnZXRVc2VySWQiLCJhc3NpZ25lZUlkIiwicmVwb3J0ZXIiLCJwYWNrZWRSZXBvcnRlciIsInNjaGVtYSIsInRhcmdldFVzZXIiLCJwYWNrZWRUYXJnZXRVc2VyIiwiYXNzaWduZWUiLCJwYWNrZWRBc3NpZ25lZSIsImZvcndhcmRlZCIsInJlc29sdmVkQXMiLCJtb2RlcmF0aW9uTm90ZSIsInBhY2tNYW55IiwicmVwb3J0cyIsIl9yZXBvcnRlcnMiLCJtYXAiLCJfdGFyZ2V0VXNlcnMiLCJfYXNzaWduZWVzIiwiZmlsdGVyIiwieCIsIl91c2VyTWFwIiwidGhlbiIsInVzZXJzIiwiTWFwIiwidSIsIlByb21pc2UiLCJhbGwiLCJnZXQiLCJ1bmRlZmluZWQiXSwibWFwcGluZ3MiOiI7Ozs7Ozs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBU0EsTUFBTSxFQUFFQyxVQUFVLFFBQVEsaUJBQWlCO0FBQ3BELFNBQVNDLEVBQUUsUUFBUSxzQkFBa0I7QUFFckMsU0FBU0MsUUFBUSxRQUFRLGtDQUE4QjtBQUV2RCxTQUFTQyxRQUFRLFFBQVEsc0JBQWtCO0FBQzNDLFNBQVNDLFNBQVMsUUFBUSxrQkFBc0I7QUFFaEQsU0FBU0MsaUJBQWlCLFFBQVEseUJBQXlCO0FBRzNELE9BQU8sTUFBTUM7Ozs7SUFDWixZQUNDLEFBQ1FDLDBCQUFzRCxFQUU5RCxBQUFRQyxpQkFBb0MsRUFDNUMsQUFBUUMsU0FBb0IsQ0FDM0I7YUFKT0YsNkJBQUFBO2FBRUFDLG9CQUFBQTthQUNBQyxZQUFBQTtJQUVUO0lBRUEsTUFDYUMsS0FDWkMsR0FBZ0QsRUFDaERDLElBSUMsRUFDQTtRQUNELE1BQU1DLFNBQVMsT0FBT0YsUUFBUSxXQUFXQSxNQUFNLE1BQU0sSUFBSSxDQUFDSiwwQkFBMEIsQ0FBQ08sZUFBZSxDQUFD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