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
import { In } from "typeorm";
import { DI } from "../di-symbols.js";
import { bindThis } from "../decorators.js";
import { AbuseReportNotificationService } from "./AbuseReportNotificationService.js";
import { QueueService } from "./QueueService.js";
import { ApRendererService } from "./activitypub/ApRendererService.js";
import { ModerationLogService } from "./ModerationLogService.js";
import { SystemAccountService } from "./SystemAccountService.js";
import { IdService } from "./IdService.js";
export class AbuseReportService {
    abuseUserReportsRepository;
    usersRepository;
    idService;
    abuseReportNotificationService;
    queueService;
    systemAccountService;
    apRendererService;
    moderationLogService;
    constructor(abuseUserReportsRepository, usersRepository, idService, abuseReportNotificationService, queueService, systemAccountService, apRendererService, moderationLogService){
        this.abuseUserReportsRepository = abuseUserReportsRepository;
        this.usersRepository = usersRepository;
        this.idService = idService;
        this.abuseReportNotificationService = abuseReportNotificationService;
        this.queueService = queueService;
        this.systemAccountService = systemAccountService;
        this.apRendererService = apRendererService;
        this.moderationLogService = moderationLogService;
    }
    /**
	 * ユーザからの通報をDBに記録し、その内容を下記の手段で管理者各位に通知する.
	 * - 管理者用Redisイベント
	 * - EMail（モデレータ権限所有者ユーザ＋metaテーブルに設定されているメールアドレス）
	 * - SystemWebhook
	 *
	 * @param params 通報内容. もし複数件の通報に対応した時のために、あらかじめ複数件を処理できる前提で考える
	 * @see AbuseReportNotificationService.notify
	 */ async report(params) {
        const entities = params.map((param)=>{
            return {
                id: this.idService.gen(),
                targetUserId: param.targetUserId,
                targetUserHost: param.targetUserHost,
                reporterId: param.reporterId,
                reporterHost: param.reporterHost,
                comment: param.comment
            };
        });
        const reports = Array.of();
        for (const entity of entities){
            const report = await this.abuseUserReportsRepository.insertOne(entity);
            reports.push(report);
        }
        return Promise.all([
            this.abuseReportNotificationService.notifyAdminStream(reports),
            this.abuseReportNotificationService.notifySystemWebhook(reports, 'abuseReport'),
            this.abuseReportNotificationService.notifyMail(reports)
        ]);
    }
    /**
	 * 通報を解決し、その内容を下記の手段で管理者各位に通知する.
	 * - SystemWebhook
	 *
	 * @param params 通報内容. もし複数件の通報に対応した時のために、あらかじめ複数件を処理できる前提で考える
	 * @param moderator 通報を処理したユーザ
	 * @see AbuseReportNotificationService.notify
	 */ async resolve(params, moderator) {
        const paramsMap = new Map(params.map((it)=>[
                it.reportId,
                it
            ]));
        const reports = await this.abuseUserReportsRepository.findBy({
            id: In(params.map((it)=>it.reportId))
        });
        for (const report of reports){
            // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
            const ps = paramsMap.get(report.id);
            await this.abuseUserReportsRepository.update(report.id, {
                resolved: true,
                assigneeId: moderator.id,
                resolvedAs: ps.resolvedAs
            });
            this.moderationLogService.log(moderator, 'resolveAbuseReport', {
                reportId: report.id,
                report: report,
                resolvedAs: ps.resolvedAs
            });
        }
        return this.abuseUserReportsRepository.findBy({
            id: In(reports.map((it)=>it.id))
        }).then((reports)=>this.abuseReportNotificationService.notifySystemWebhook(reports, 'abuseReportResolved'));
    }
    async forward(reportId, moderator) {
        const report = await this.abuseUserReportsRepository.findOneByOrFail({
            id: reportId
        });
        if (report.targetUserHost == null) {
            throw new Error('The target user host is null.');
        }
        if (report.forwarded) {
            throw new Error('The report has already been forwarded.');
        }
        await this.abuseUserReportsRepository.update(report.id, {
            forwarded: true
        });
        const actor = await this.systemAccountService.fetch('actor');
        const targetUser = await this.usersRepository.findOneByOrFail({
            id: report.targetUserId
        });
        const flag = this.apRendererService.renderFlag(actor, targetUser.uri, report.comment);
        const contextAssignedFlag = this.apRendererService.addContext(flag);
        this.queueService.deliver(actor, contextAssignedFlag, targetUser.inbox, false);
        this.moderationLogService.log(moderator, 'forwardAbuseReport', {
            reportId: report.id,
            report: report
        });
    }
    async update(reportId, params, moderator) {
        const report = await this.abuseUserReportsRepository.findOneByOrFail({
            id: reportId
        });
        await this.abuseUserReportsRepository.update(report.id, {
            moderationNote: params.moderationNote
        });
        if (params.moderationNote != null && report.moderationNote !== params.moderationNote) {
            this.moderationLogService.log(moderator, 'updateAbuseReportNote', {
                reportId: report.id,
                report: report,
                before: report.moderationNote,
                after: params.moderationNote
            });
        }
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Array
    ]),
    _ts_metadata("design:returntype", Promise)
], AbuseReportService.prototype, "report", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Array,
        typeof MiUser === "undefined" ? Object : MiUser
    ]),
    _ts_metadata("design:returntype", Promise)
], AbuseReportService.prototype, "resolve", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        typeof MiUser === "undefined" ? Object : MiUser
    ]),
    _ts_metadata("design:returntype", Promise)
], AbuseReportService.prototype, "forward", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        Object,
        typeof MiUser === "undefined" ? Object : MiUser
    ]),
    _ts_metadata("design:returntype", Promise)
], AbuseReportService.prototype, "update", null);
AbuseReportService = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.abuseUserReportsRepository)),
    _ts_param(1, Inject(DI.usersRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof AbuseUserReportsRepository === "undefined" ? Object : AbuseUserReportsRepository,
        typeof UsersRepository === "undefined" ? Object : UsersRepository,
        typeof IdService === "undefined" ? Object : IdService,
        typeof AbuseReportNotificationService === "undefined" ? Object : AbuseReportNotificationService,
        typeof QueueService === "undefined" ? Object : QueueService,
        typeof SystemAccountService === "undefined" ? Object : SystemAccountService,
        typeof ApRendererService === "undefined" ? Object : ApRendererService,
        typeof ModerationLogService === "undefined" ? Object : ModerationLogService
    ])
], AbuseReportService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9jb3JlL0FidXNlUmVwb3J0U2VydmljZS50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0LCBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHsgSW4gfSBmcm9tICd0eXBlb3JtJztcbmltcG9ydCB7IERJIH0gZnJvbSAnQC9kaS1zeW1ib2xzLmpzJztcbmltcG9ydCB7IGJpbmRUaGlzIH0gZnJvbSAnQC9kZWNvcmF0b3JzLmpzJztcbmltcG9ydCB0eXBlIHsgQWJ1c2VVc2VyUmVwb3J0c1JlcG9zaXRvcnksIE1pQWJ1c2VVc2VyUmVwb3J0LCBNaVVzZXIsIFVzZXJzUmVwb3NpdG9yeSB9IGZyb20gJ0AvbW9kZWxzL18uanMnO1xuaW1wb3J0IHsgQWJ1c2VSZXBvcnROb3RpZmljYXRpb25TZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL0FidXNlUmVwb3J0Tm90aWZpY2F0aW9uU2VydmljZS5qcyc7XG5pbXBvcnQgeyBRdWV1ZVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvUXVldWVTZXJ2aWNlLmpzJztcbmltcG9ydCB7IEFwUmVuZGVyZXJTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL2FjdGl2aXR5cHViL0FwUmVuZGVyZXJTZXJ2aWNlLmpzJztcbmltcG9ydCB7IE1vZGVyYXRpb25Mb2dTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL01vZGVyYXRpb25Mb2dTZXJ2aWNlLmpzJztcbmltcG9ydCB7IFN5c3RlbUFjY291bnRTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL1N5c3RlbUFjY291bnRTZXJ2aWNlLmpzJztcbmltcG9ydCB7IElkU2VydmljZSB9IGZyb20gJy4vSWRTZXJ2aWNlLmpzJztcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGNsYXNzIEFidXNlUmVwb3J0U2VydmljZSB7XG5cdGNvbnN0cnVjdG9yKFxuXHRcdEBJbmplY3QoREkuYWJ1c2VVc2VyUmVwb3J0c1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSBhYnVzZVVzZXJSZXBvcnRzUmVwb3NpdG9yeTogQWJ1c2VVc2VyUmVwb3J0c1JlcG9zaXRvcnksXG5cblx0XHRASW5qZWN0KERJLnVzZXJzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIHVzZXJzUmVwb3NpdG9yeTogVXNlcnNSZXBvc2l0b3J5LFxuXG5cdFx0cHJpdmF0ZSBpZFNlcnZpY2U6IElkU2VydmljZSxcblx0XHRwcml2YXRlIGFidXNlUmVwb3J0Tm90aWZpY2F0aW9uU2VydmljZTogQWJ1c2VSZXBvcnROb3RpZmljYXRpb25TZXJ2aWNlLFxuXHRcdHByaXZhdGUgcXVldWVTZXJ2aWNlOiBRdWV1ZVNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBzeXN0ZW1BY2NvdW50U2VydmljZTogU3lzdGVtQWNjb3VudFNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBhcFJlbmRlcmVyU2VydmljZTogQXBSZW5kZXJlclNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBtb2RlcmF0aW9uTG9nU2VydmljZTogTW9kZXJhdGlvbkxvZ1NlcnZpY2UsXG5cdCkge1xuXHR9XG5cblx0LyoqXG5cdCAqIOODpuODvOOCtuOBi+OCieOBrumAmuWgseOCkkRC44Gr6KiY6Yyy44GX44CB44Gd44Gu5YaF5a6544KS5LiL6KiY44Gu5omL5q6144Gn566h55CG6ICF5ZCE5L2N44Gr6YCa55+l44GZ44KLLlxuXHQgKiAtIOeuoeeQhuiAheeUqFJlZGlz44Kk44OZ44Oz44OIXG5cdCAqIC0gRU1haWzvvIjjg6Ljg4fjg6zjg7zjgr/mqKnpmZDmiYDmnInogIXjg6bjg7zjgrbvvIttZXRh44OG44O844OW44Or44Gr6Kit5a6a44GV44KM44Gm44GE44KL44Oh44O844Or44Ki44OJ44Os44K577yJXG5cdCAqIC0gU3lzdGVtV2ViaG9va1xuXHQgKlxuXHQgKiBAcGFyYW0gcGFyYW1zIOmAmuWgseWGheWuuS4g44KC44GX6KSH5pWw5Lu244Gu6YCa5aCx44Gr5a++5b+c44GX44Gf5pmC44Gu44Gf44KB44Gr44CB44GC44KJ44GL44GY44KB6KSH5pWw5Lu244KS5Yem55CG44Gn44GN44KL5YmN5o+Q44Gn6ICD44GI44KLXG5cdCAqIEBzZWUgQWJ1c2VSZXBvcnROb3RpZmljYXRpb25TZXJ2aWNlLm5vdGlmeVxuXHQgKi9cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyByZXBvcnQocGFyYW1zOiB7XG5cdFx0dGFyZ2V0VXNlcklkOiBNaUFidXNlVXNlclJlcG9ydFsndGFyZ2V0VXNlcklkJ10sXG5cdFx0dGFyZ2V0VXNlckhvc3Q6IE1pQWJ1c2VVc2VyUmVwb3J0Wyd0YXJnZXRVc2VySG9zdCddLFxuXHRcdHJlcG9ydGVySWQ6IE1pQWJ1c2VVc2VyUmVwb3J0WydyZXBvcnRlcklkJ10sXG5cdFx0cmVwb3J0ZXJIb3N0OiBNaUFidXNlVXNlclJlcG9ydFsncmVwb3J0ZXJIb3N0J10sXG5cdFx0Y29tbWVudDogc3RyaW5nLFxuXHR9W10pIHtcblx0XHRjb25zdCBlbnRpdGllcyA9IHBhcmFtcy5tYXAocGFyYW0gPT4ge1xuXHRcdFx0cmV0dXJuIHtcblx0XHRcdFx0aWQ6IHRoaXMuaWRTZXJ2aWNlLmdlbigpLFxuXHRcdFx0XHR0YXJnZXRVc2VySWQ6IHBhcmFtLnRhcmdldFVzZXJJZCxcblx0XHRcdFx0dGFyZ2V0VXNlckhvc3Q6IHBhcmFtLnRhcmdldFVzZXJIb3N0LFxuXHRcdFx0XHRyZXBvcnRlcklkOiBwYXJhbS5yZXBvcnRlcklkLFxuXHRcdFx0XHRyZXBvcnRlckhvc3Q6IHBhcmFtLnJlcG9ydGVySG9zdCxcblx0XHRcdFx0Y29tbWVudDogcGFyYW0uY29tbWVudCxcblx0XHRcdH07XG5cdFx0fSk7XG5cblx0XHRjb25zdCByZXBvcnRzID0gQXJyYXkub2Y8TWlBYnVzZVVzZXJSZXBvcnQ+KCk7XG5cdFx0Zm9yIChjb25zdCBlbnRpdHkgb2YgZW50aXRpZXMpIHtcblx0XHRcdGNvbnN0IHJlcG9ydCA9IGF3YWl0IHRoaXMuYWJ1c2VVc2VyUmVwb3J0c1JlcG9zaXRvcnkuaW5zZXJ0T25lKGVudGl0eSk7XG5cdFx0XHRyZXBvcnRzLnB1c2gocmVwb3J0KTtcblx0XHR9XG5cblx0XHRyZXR1cm4gUHJvbWlzZS5hbGwoW1xuXHRcdFx0dGhpcy5hYnVzZVJlcG9ydE5vdGlmaWNhdGlvblNlcnZpY2Uubm90aWZ5QWRtaW5TdHJlYW0ocmVwb3J0cyksXG5cdFx0XHR0aGlzLmFidXNlUmVwb3J0Tm90aWZpY2F0aW9uU2VydmljZS5ub3RpZnlTeXN0ZW1XZWJob29rKHJlcG9ydHMsICdhYnVzZVJlcG9ydCcpLFxuXHRcdFx0dGhpcy5hYnVzZVJlcG9ydE5vdGlmaWNhdGlvblNlcnZpY2Uubm90aWZ5TWFpbChyZXBvcnRzKSxcblx0XHRdKTtcblx0fVxuXG5cdC8qKlxuXHQgKiDpgJrloLHjgpLop6PmsbrjgZfjgIHjgZ3jga7lhoXlrrnjgpLkuIvoqJjjga7miYvmrrXjgafnrqHnkIbogIXlkITkvY3jgavpgJrnn6XjgZnjgosuXG5cdCAqIC0gU3lzdGVtV2ViaG9va1xuXHQgKlxuXHQgKiBAcGFyYW0gcGFyYW1zIOmAmuWgseWGheWuuS4g44KC44GX6KSH5pWw5Lu244Gu6YCa5aCx44Gr5a++5b+c44GX44Gf5pmC44Gu44Gf44KB44Gr44CB44GC44KJ44GL44GY44KB6KSH5pWw5Lu244KS5Yem55CG44Gn44GN44KL5YmN5o+Q44Gn6ICD44GI44KLXG5cdCAqIEBwYXJhbSBtb2RlcmF0b3Ig6YCa5aCx44KS5Yem55CG44GX44Gf44Om44O844K2XG5cdCAqIEBzZWUgQWJ1c2VSZXBvcnROb3RpZmljYXRpb25TZXJ2aWNlLm5vdGlmeVxuXHQgKi9cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyByZXNvbHZlKFxuXHRcdHBhcmFtczoge1xuXHRcdFx0cmVwb3J0SWQ6IHN0cmluZztcblx0XHRcdHJlc29sdmVkQXM6IE1pQWJ1c2VVc2VyUmVwb3J0WydyZXNvbHZlZEFzJ107XG5cdFx0fVtdLFxuXHRcdG1vZGVyYXRvcjogTWlVc2VyLFxuXHQpIHtcblx0XHRjb25zdCBwYXJhbXNNYXAgPSBuZXcgTWFwKHBhcmFtcy5tYXAoaXQgPT4gW2l0LnJlcG9ydElkLCBpdF0pKTtcblx0XHRjb25zdCByZXBvcnRzID0gYXdhaXQgdGhpcy5hYnVzZVVzZXJSZXBvcnRzUmVwb3NpdG9yeS5maW5kQnkoe1xuXHRcdFx0aWQ6IEluKHBhcmFtcy5tYXAoaXQgPT4gaXQucmVwb3J0SWQpKSxcblx0XHR9KTtcblxuXHRcdGZvciAoY29uc3QgcmVwb3J0IG9mIHJlcG9ydHMpIHtcblx0XHRcdC8vIGVzbGludC1kaXNhYmxlLW5leHQtbGluZSBAdHlwZXNjcmlwdC1lc2xpbnQvbm8tbm9uLW51bGwtYXNzZXJ0aW9uXG5cdFx0XHRjb25zdCBwcyA9IHBhcmFtc01hcC5nZXQocmVwb3J0LmlkKSE7XG5cblx0XHRcdGF3YWl0IHRoaXMuYWJ1c2VVc2VyUmVwb3J0c1JlcG9zaXRvcnkudXBkYXRlKHJlcG9ydC5pZCwge1xuXHRcdFx0XHRyZXNvbHZlZDogdHJ1ZSxcblx0XHRcdFx0YXNzaWduZWVJZDogbW9kZXJhdG9yLmlkLFxuXHRcdFx0XHRyZXNvbHZlZEFzOiBwcy5yZXNvbHZlZEFzLFxuXHRcdFx0fSk7XG5cblx0XHRcdHRoaXMubW9kZXJhdGlvbkxvZ1NlcnZpY2Vcblx0XHRcdFx0LmxvZyhtb2RlcmF0b3IsICdyZXNvbHZlQWJ1c2VSZXBvcnQnLCB7XG5cdFx0XHRcdFx0cmVwb3J0SWQ6IHJlcG9ydC5pZCxcblx0XHRcdFx0XHRyZXBvcnQ6IHJlcG9ydCxcblx0XHRcdFx0XHRyZXNvbHZlZEFzOiBwcy5yZXNvbHZlZEFzLFxuXHRcdFx0XHR9KTtcblx0XHR9XG5cblx0XHRyZXR1cm4gdGhpcy5hYnVzZVVzZXJSZXBvcnRzUmVwb3NpdG9yeS5maW5kQnkoeyBpZDogSW4ocmVwb3J0cy5tYXAoaXQgPT4gaXQuaWQpKSB9KVxuXHRcdFx0LnRoZW4ocmVwb3J0cyA9PiB0aGlzLmFidXNlUmVwb3J0Tm90aWZpY2F0aW9uU2VydmljZS5ub3RpZnlTeXN0ZW1XZWJob29rKHJlcG9ydHMsICdhYnVzZVJlcG9ydFJlc29sdmVkJykpO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyBmb3J3YXJkKFxuXHRcdHJlcG9ydElkOiBNaUFidXNlVXNlclJlcG9ydFsnaWQnXSxcblx0XHRtb2RlcmF0b3I6IE1pVXNlcixcblx0KSB7XG5cdFx0Y29uc3QgcmVwb3J0ID0gYXdhaXQgdGhpcy5hYnVzZVVzZXJSZXBvcnRzUmVwb3NpdG9yeS5maW5kT25lQnlPckZhaWwoeyBpZDogcmVwb3J0SWQgfSk7XG5cblx0XHRpZiAocmVwb3J0LnRhcmdldFVzZXJIb3N0ID09IG51bGwpIHtcblx0XHRcdHRocm93IG5ldyBFcnJvcignVGhlIHRhcmdldCB1c2VyIGhvc3QgaXMgbnVsbC4nKTtcblx0XHR9XG5cblx0XHRpZiAocmVwb3J0LmZvcndhcmRlZCkge1xuXHRcdFx0dGhyb3cgbmV3IEVycm9yKCdUaGUgcmVwb3J0IGhhcyBhbHJlYWR5IGJlZW4gZm9yd2FyZGVkLicpO1xuXHRcdH1cblxuXHRcdGF3YWl0IHRoaXMuYWJ1c2VVc2VyUmVwb3J0c1JlcG9zaXRvcnkudXBkYXRlKHJlcG9ydC5pZCwge1xuXHRcdFx0Zm9yd2FyZGVkOiB0cnVlLFxuXHRcdH0pO1xuXG5cdFx0Y29uc3QgYWN0b3IgPSBhd2FpdCB0aGlzLnN5c3RlbUFjY291bnRTZXJ2aWNlLmZldGNoKCdhY3RvcicpO1xuXHRcdGNvbnN0IHRhcmdldFVzZXIgPSBhd2FpdCB0aGlzLnVzZXJzUmVwb3NpdG9yeS5maW5kT25lQnlPckZhaWwoeyBpZDogcmVwb3J0LnRhcmdldFVzZXJJZCB9KTtcblxuXHRcdGNvbnN0IGZsYWcgPSB0aGlzLmFwUmVuZGVyZXJTZXJ2aWNlLnJlbmRlckZsYWcoYWN0b3IsIHRhcmdldFVzZXIudXJpISwgcmVwb3J0LmNvbW1lbnQpO1xuXHRcdGNvbnN0IGNvbnRleHRBc3NpZ25lZEZsYWcgPSB0aGlzLmFwUmVuZGVyZXJTZXJ2aWNlLmFkZENvbnRleHQoZmxhZyk7XG5cdFx0dGhpcy5xdWV1ZVNlcnZpY2UuZGVsaXZlcihhY3RvciwgY29udGV4dEFzc2lnbmVkRmxhZywgdGFyZ2V0VXNlci5pbmJveCwgZmFsc2UpO1xuXG5cdFx0dGhpcy5tb2RlcmF0aW9uTG9nU2VydmljZVxuXHRcdFx0LmxvZyhtb2RlcmF0b3IsICdmb3J3YXJkQWJ1c2VSZXBvcnQnLCB7XG5cdFx0XHRcdHJlcG9ydElkOiByZXBvcnQuaWQsXG5cdFx0XHRcdHJlcG9ydDogcmVwb3J0LFxuXHRcdFx0fSk7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIHVwZGF0ZShcblx0XHRyZXBvcnRJZDogTWlBYnVzZVVzZXJSZXBvcnRbJ2lkJ10sXG5cdFx0cGFyYW1zOiB7XG5cdFx0XHRtb2RlcmF0aW9uTm90ZT86IE1pQWJ1c2VVc2VyUmVwb3J0Wydtb2RlcmF0aW9uTm90ZSddO1xuXHRcdH0sXG5cdFx0bW9kZXJhdG9yOiBNaVVzZXIsXG5cdCkge1xuXHRcdGNvbnN0IHJlcG9ydCA9IGF3YWl0IHRoaXMuYWJ1c2VVc2VyUmVwb3J0c1JlcG9zaXRvcnkuZmluZE9uZUJ5T3JGYWlsKHsgaWQ6IHJlcG9ydElkIH0pO1xuXG5cdFx0YXdhaXQgdGhpcy5hYnVzZVVzZXJSZXBvcnRzUmVwb3NpdG9yeS51cGRhdGUocmVwb3J0LmlkLCB7XG5cdFx0XHRtb2RlcmF0aW9uTm90ZTogcGFyYW1zLm1vZGVyYXRpb25Ob3RlLFxuXHRcdH0pO1xuXG5cdFx0aWYgKHBhcmFtcy5tb2RlcmF0aW9uTm90ZSAhPSBudWxsICYmIHJlcG9ydC5tb2RlcmF0aW9uTm90ZSAhPT0gcGFyYW1zLm1vZGVyYXRpb25Ob3RlKSB7XG5cdFx0XHR0aGlzLm1vZGVyYXRpb25Mb2dTZXJ2aWNlLmxvZyhtb2RlcmF0b3IsICd1cGRhdGVBYnVzZVJlcG9ydE5vdGUnLCB7XG5cdFx0XHRcdHJlcG9ydElkOiByZXBvcnQuaWQsXG5cdFx0XHRcdHJlcG9ydDogcmVwb3J0LFxuXHRcdFx0XHRiZWZvcmU6IHJlcG9ydC5tb2RlcmF0aW9uTm90ZSxcblx0XHRcdFx0YWZ0ZXI6IHBhcmFtcy5tb2RlcmF0aW9uTm90ZSxcblx0XHRcdH0pO1xuXHRcdH1cblx0fVxufVxuIl0sIm5hbWVzIjpbIkluamVjdCIsIkluamVjdGFibGUiLCJJbiIsIkRJIiwiYmluZFRoaXMiLCJBYnVzZVJlcG9ydE5vdGlmaWNhdGlvblNlcnZpY2UiLCJRdWV1ZVNlcnZpY2UiLCJBcFJlbmRlcmVyU2VydmljZSIsIk1vZGVyYXRpb25Mb2dTZXJ2aWNlIiwiU3lzdGVtQWNjb3VudFNlcnZpY2UiLCJJZFNlcnZpY2UiLCJBYnVzZVJlcG9ydFNlcnZpY2UiLCJhYnVzZVVzZXJSZXBvcnRzUmVwb3NpdG9yeSIsInVzZXJzUmVwb3NpdG9yeSIsImlkU2VydmljZSIsImFidXNlUmVwb3J0Tm90aWZpY2F0aW9uU2VydmljZSIsInF1ZXVlU2VydmljZSIsInN5c3RlbUFjY291bnRTZXJ2aWNlIiwiYXBSZW5kZXJlclNlcnZpY2UiLCJtb2RlcmF0aW9uTG9nU2VydmljZSIsInJlcG9ydCIsInBhcmFtcyIsImVudGl0aWVzIiwibWFwIiwicGFyYW0iLCJpZCIsImdlbiIsInRhcmdldFVzZXJJZCIsInRhcmdldFVzZXJIb3N0IiwicmVwb3J0ZXJJZCIsInJlcG9ydGVySG9zdCIsImNvbW1lbnQiLCJyZXBvcnRzIiwiQXJyYXkiLCJvZiIsImVudGl0eSIsImluc2VydE9uZSIsInB1c2giLCJQcm9taXNlIiwiYWxsIiwibm90aWZ5QWRtaW5TdHJlYW0iLCJub3RpZnlTeXN0ZW1XZWJob29rIiwibm90aWZ5TWFpbCIsInJlc29sdmUiLCJtb2RlcmF0b3IiLCJwYXJhbXNNYXAiLCJNYXAiLCJpdCIsInJlcG9ydElkIiwiZmluZEJ5IiwicHMiLCJnZXQiLCJ1cGRhdGUiLCJyZXNvbHZlZCIsImFzc2lnbmVlSWQiLCJyZXNvbHZlZEFzIiwibG9nIiwidGhlbiIsImZvcndhcmQiLCJmaW5kT25lQnlPckZhaWwiLCJFcnJvciIsImZvcndhcmRlZCIsImFjdG9yIiwiZmV0Y2giLCJ0YXJnZXRVc2VyIiwiZmxhZyIsInJlbmRlckZsYWciLCJ1cmkiLCJjb250ZXh0QXNzaWduZWRGbGFnIiwiYWRkQ29udGV4dCIsImRlbGl2ZXIiLCJpbmJveCIsIm1vZGVyYXRpb25Ob3RlIiwiYmVmb3JlIiwiYWZ0ZXIiXSwibWFwcGluZ3MiOiI7Ozs7Ozs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBU0EsTUFBTSxFQUFFQyxVQUFVLFFBQVEsaUJBQWlCO0FBQ3BELFNBQVNDLEVBQUUsUUFBUSxVQUFVO0FBQzdCLFNBQVNDLEVBQUUsUUFBUSxtQkFBa0I7QUFDckMsU0FBU0MsUUFBUSxRQUFRLG1CQUFrQjtBQUUzQyxTQUFTQyw4QkFBOEIsUUFBUSxzQ0FBMkM7QUFDMUYsU0FBU0MsWUFBWSxRQUFRLG9CQUF5QjtBQUN0RCxTQUFTQyxpQkFBaUIsUUFBUSxxQ0FBMEM7QUFDNUUsU0FBU0Msb0JBQW9CLFFBQVEsNEJBQWlDO0FBQ3RFLFNBQVNDLG9CQUFvQixRQUFRLDRCQUFpQztBQUN0RSxTQUFTQyxTQUFTLFFBQVEsaUJBQWlCO0FBRzNDLE9BQU8sTUFBTUM7Ozs7Ozs7OztJQUNaLFlBQ0MsQUFDUUMsMEJBQXNELEVBRTlELEFBQ1FDLGVBQWdDLEVBRXhDLEFBQVFDLFNBQW9CLEVBQzVCLEFBQVFDLDhCQUE4RCxFQUN0RSxBQUFRQyxZQUEwQixFQUNsQyxBQUFRQyxvQkFBMEMsRUFDbEQsQUFBUUMsaUJBQW9DLEVBQzVDLEFBQVFDLG9CQUEwQyxDQUNqRDthQVhPUCw2QkFBQUE7YUFHQUMsa0JBQUFBO2FBRUFDLFlBQUFBO2FBQ0FDLGlDQUFBQTthQUNBQyxlQUFBQTthQUNBQyx1QkFBQUE7YUFDQUMsb0JBQUFBO2FBQ0FDLHVCQUFBQTtJQUVUO0lBRUE7Ozs7Ozs7O0VBUUMsR0FDRCxNQUNhQyxPQUFPQyxNQU1qQixFQUFFO1FBQ0osTUFBTUMsV0FBV0QsT0FBT0UsR0FBRyxDQUFDQyxDQUFBQTtZQUMzQixPQUFPO2dCQUNOQyxJQUFJLElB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