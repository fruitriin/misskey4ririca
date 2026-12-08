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
import { Brackets, In, IsNull, Not } from "typeorm";
import * as Redis from "ioredis";
import sanitizeHtml from "sanitize-html";
import { DI } from "../di-symbols.js";
import { bindThis } from "../decorators.js";
import { GlobalEventService } from "./GlobalEventService.js";
import { EmailService } from "./EmailService.js";
import { RoleService } from "./RoleService.js";
import { ModerationLogService } from "./ModerationLogService.js";
import { SystemWebhookService } from "./SystemWebhookService.js";
import { UserEntityService } from "./entities/UserEntityService.js";
import { IdService } from "./IdService.js";
export class AbuseReportNotificationService {
    meta;
    abuseReportNotificationRecipientRepository;
    redisForSub;
    idService;
    roleService;
    systemWebhookService;
    emailService;
    moderationLogService;
    globalEventService;
    userEntityService;
    constructor(meta, abuseReportNotificationRecipientRepository, redisForSub, idService, roleService, systemWebhookService, emailService, moderationLogService, globalEventService, userEntityService){
        this.meta = meta;
        this.abuseReportNotificationRecipientRepository = abuseReportNotificationRecipientRepository;
        this.redisForSub = redisForSub;
        this.idService = idService;
        this.roleService = roleService;
        this.systemWebhookService = systemWebhookService;
        this.emailService = emailService;
        this.moderationLogService = moderationLogService;
        this.globalEventService = globalEventService;
        this.userEntityService = userEntityService;
        this.redisForSub.on('message', this.onMessage);
    }
    /**
	 * 管理者用Redisイベントを用いて{@link abuseReports}の内容を管理者各位に通知する.
	 * 通知先ユーザは{@link getModeratorIds}の取得結果に依る.
	 *
	 * @see RoleService.getModeratorIds
	 * @see GlobalEventService.publishAdminStream
	 */ async notifyAdminStream(abuseReports) {
        if (abuseReports.length <= 0) {
            return;
        }
        const moderatorIds = await this.roleService.getModeratorIds({
            includeAdmins: true,
            excludeExpire: true
        });
        for (const moderatorId of moderatorIds){
            for (const abuseReport of abuseReports){
                this.globalEventService.publishAdminStream(moderatorId, 'newAbuseUserReport', {
                    id: abuseReport.id,
                    targetUserId: abuseReport.targetUserId,
                    reporterId: abuseReport.reporterId,
                    comment: abuseReport.comment
                });
            }
        }
    }
    /**
	 * Mailを用いて{@link abuseReports}の内容を管理者各位に通知する.
	 * メールアドレスの送信先は以下の通り.
	 * - モデレータ権限所有者ユーザ(設定画面からメールアドレスの設定を行っているユーザに限る)
	 * - metaテーブルに設定されているメールアドレス
	 *
	 * @see EmailService.sendEmail
	 */ async notifyMail(abuseReports) {
        if (abuseReports.length <= 0) {
            return;
        }
        const recipientEMailAddresses = await this.fetchEMailRecipients().then((it)=>it.filter((it)=>it.isActive && it.userProfile?.emailVerified).map((it)=>it.userProfile?.email).filter((x)=>x != null));
        recipientEMailAddresses.push(...this.meta.email ? [
            this.meta.email
        ] : []);
        if (recipientEMailAddresses.length <= 0) {
            return;
        }
        for (const mailAddress of recipientEMailAddresses){
            await Promise.all(abuseReports.map((it)=>{
                // TODO: 送信処理はJobQueue化したい
                return this.emailService.sendEmail(mailAddress, 'New Abuse Report', sanitizeHtml(it.comment), sanitizeHtml(it.comment));
            }));
        }
    }
    /**
	 * SystemWebhookを用いて{@link abuseReports}の内容を管理者各位に通知する.
	 * ここではJobQueueへのエンキューのみを行うため、即時実行されない.
	 *
	 * @see SystemWebhookService.enqueueSystemWebhook
	 */ async notifySystemWebhook(abuseReports, type) {
        if (abuseReports.length <= 0) {
            return;
        }
        const usersMap = await this.userEntityService.packMany([
            ...new Set([
                ...abuseReports.map((it)=>it.reporter ?? it.reporterId),
                ...abuseReports.map((it)=>it.targetUser ?? it.targetUserId),
                ...abuseReports.map((it)=>it.assignee ?? it.assigneeId)
            ].filter((x)=>x != null))
        ], null, {
            schema: 'UserLite'
        }).then((it)=>new Map(it.map((it)=>[
                    it.id,
                    it
                ])));
        const convertedReports = abuseReports.map((it)=>{
            return {
                ...it,
                reporter: usersMap.get(it.reporterId) ?? null,
                targetUser: usersMap.get(it.targetUserId) ?? null,
                assignee: it.assigneeId ? usersMap.get(it.assigneeId) ?? null : null
            };
        });
        const inactiveRecipients = await this.fetchWebhookRecipients().then((it)=>it.filter((it)=>!it.isActive));
        const withoutWebhookIds = inactiveRecipients.map((it)=>it.systemWebhookId).filter((x)=>x != null);
        return Promise.all(convertedReports.map((it)=>{
            return this.systemWebhookService.enqueueSystemWebhook(type, it, {
                excludes: withoutWebhookIds
            });
        }));
    }
    /**
	 * 通報の通知先一覧を取得する.
	 *
	 * @param {Object} [params] クエリの取得条件
	 * @param {Object} [params.method] 取得する通知先の通知方法
	 * @param {Object} [opts] 動作時の詳細なオプション
	 * @param {boolean} [opts.removeUnauthorized] 副作用としてモデレータ権限を持たない送信先ユーザをDBから削除するかどうか(default: true)
	 * @param {boolean} [opts.joinUser] 通知先のユーザ情報をJOINするかどうか(default: false)
	 * @param {boolean} [opts.joinSystemWebhook] 通知先のSystemWebhook情報をJOINするかどうか(default: false)
	 * @see removeUnauthorizedRecipientUsers
	 */ async fetchRecipients(params, opts) {
        const query = this.abuseReportNotificationRecipientRepository.createQueryBuilder('recipient');
        if (opts?.joinUser) {
            query.innerJoinAndSelect('user', 'user', 'recipient.userId = user.id');
            query.innerJoinAndSelect('recipient.userProfile', 'userProfile');
        }
        if (opts?.joinSystemWebhook) {
            query.innerJoinAndSelect('recipient.systemWebhook', 'systemWebhook');
        }
        if (params?.ids) {
            query.andWhere({
                id: In(params.ids)
            });
        }
        if (params?.method) {
            query.andWhere(new Brackets((qb)=>{
                if (params.method?.includes('email')) {
                    qb.orWhere({
                        method: 'email',
                        userId: Not(IsNull())
                    });
                }
                if (params.method?.includes('webhook')) {
                    qb.orWhere({
                        method: 'webhook',
                        userId: IsNull()
                    });
                }
            }));
        }
        const recipients = await query.getMany();
        if (recipients.length <= 0) {
            return [];
        }
        // アサイン有効期限切れはイベントで拾えないので、このタイミングでチェック及び削除（オプション）
        return opts?.removeUnauthorized ?? true ? await this.removeUnauthorizedRecipientUsers(recipients) : recipients;
    }
    /**
	 * EMailの通知先一覧を取得する.
	 * リレーション先の{@link MiUser}および{@link MiUserProfile}も同時に取得する.
	 *
	 * @param {Object} [opts]
	 * @param {boolean} [opts.removeUnauthorized] 副作用としてモデレータ権限を持たない送信先ユーザをDBから削除するかどうか(default: true)
	 * @see removeUnauthorizedRecipientUsers
	 */ async fetchEMailRecipients(opts) {
        return this.fetchRecipients({
            method: [
                'email'
            ]
        }, {
            joinUser: true,
            ...opts
        });
    }
    /**
	 * Webhookの通知先一覧を取得する.
	 * リレーション先の{@link MiSystemWebhook}も同時に取得する.
	 */ fetchWebhookRecipients() {
        return this.fetchRecipients({
            method: [
                'webhook'
            ]
        }, {
            joinSystemWebhook: true
        });
    }
    /**
	 * 通知先を作成する.
	 */ async createRecipient(params, updater) {
        const id = this.idService.gen();
        await this.abuseReportNotificationRecipientRepository.insert({
            ...params,
            id
        });
        const created = await this.abuseReportNotificationRecipientRepository.findOneByOrFail({
            id: id
        });
        this.moderationLogService.log(updater, 'createAbuseReportNotificationRecipient', {
            recipientId: id,
            recipient: created
        });
        return created;
    }
    /**
	 * 通知先を更新する.
	 */ async updateRecipient(params, updater) {
        const beforeEntity = await this.abuseReportNotificationRecipientRepository.findOneByOrFail({
            id: params.id
        });
        await this.abuseReportNotificationRecipientRepository.update(params.id, {
            isActive: params.isActive,
            updatedAt: new Date(),
            name: params.name,
            method: params.method,
            userId: params.userId,
            systemWebhookId: params.systemWebhookId
        });
        const afterEntity = await this.abuseReportNotificationRecipientRepository.findOneByOrFail({
            id: params.id
        });
        this.moderationLogService.log(updater, 'updateAbuseReportNotificationRecipient', {
            recipientId: params.id,
            before: beforeEntity,
            after: afterEntity
        });
        return afterEntity;
    }
    /**
	 * 通知先を削除する.
	 */ async deleteRecipient(id, updater) {
        const entity = await this.abuseReportNotificationRecipientRepository.findBy({
            id
        });
        await this.abuseReportNotificationRecipientRepository.delete(id);
        this.moderationLogService.log(updater, 'deleteAbuseReportNotificationRecipient', {
            recipientId: id,
            recipient: entity
        });
    }
    /**
	 * モデレータ権限を持たない(*1)通知先ユーザを削除する.
	 *
	 * *1: 以下の両方を満たすものの事を言う
	 * - 通知先にユーザIDが設定されている
	 * - 付与ロールにモデレータ権限がない or アサインの有効期限が切れている
	 *
	 * @param recipients 通知先一覧の配列
	 * @returns {@lisk recipients}からモデレータ権限を持たない通知先を削除した配列
	 */ async removeUnauthorizedRecipientUsers(recipients) {
        const userRecipients = recipients.filter((it)=>it.userId !== null);
        const recipientUserIds = new Set(userRecipients.map((it)=>it.userId).filter((x)=>x != null));
        if (recipientUserIds.size <= 0) {
            // ユーザが通知先として設定されていない場合、この関数での処理を行うべきレコードが無い
            return recipients;
        }
        // モデレータ権限の有無で通知先設定を振り分ける
        const authorizedUserIds = await this.roleService.getModeratorIds({
            includeAdmins: true,
            excludeExpire: true
        });
        const authorizedUserRecipients = Array.of();
        const unauthorizedUserRecipients = Array.of();
        for (const recipient of userRecipients){
            // eslint-disable-next-line
            if (authorizedUserIds.includes(recipient.userId)) {
                authorizedUserRecipients.push(recipient);
            } else {
                unauthorizedUserRecipients.push(recipient);
            }
        }
        // モデレータ権限を持たない通知先をDBから削除する
        if (unauthorizedUserRecipients.length > 0) {
            await this.abuseReportNotificationRecipientRepository.delete(unauthorizedUserRecipients.map((it)=>it.id));
        }
        const nonUserRecipients = recipients.filter((it)=>it.userId === null);
        return [
            ...nonUserRecipients,
            ...authorizedUserRecipients
        ].sort((a, b)=>a.id.localeCompare(b.id));
    }
    async onMessage(_, data) {
        const obj = JSON.parse(data);
        if (obj.channel !== 'internal') {
            return;
        }
        const { type } = obj.message;
        switch(type){
            case 'roleUpdated':
            case 'roleDeleted':
            case 'userRoleUnassigned':
                {
                    // 場合によってはキャッシュ更新よりも先にここが呼ばれてしまう可能性があるのでnextTickで遅延実行
                    process.nextTick(async ()=>{
                        const recipients = await this.abuseReportNotificationRecipientRepository.findBy({
                            userId: Not(IsNull())
                        });
                        await this.removeUnauthorizedRecipientUsers(recipients);
                    });
                    break;
                }
            default:
                {
                    break;
                }
        }
    }
    dispose() {
        this.redisForSub.off('message', this.onMessage);
    }
    onApplicationShutdown(signal) {
        this.dispose();
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Array
    ]),
    _ts_metadata("design:returntype", Promise)
], AbuseReportNotificationService.prototype, "notifyAdminStream", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Array
    ]),
    _ts_metadata("design:returntype", Promise)
], AbuseReportNotificationService.prototype, "notifyMail", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Array,
        String
    ]),
    _ts_metadata("design:returntype", Promise)
], AbuseReportNotificationService.prototype, "notifySystemWebhook", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], AbuseReportNotificationService.prototype, "fetchRecipients", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], AbuseReportNotificationService.prototype, "fetchEMailRecipients", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", []),
    _ts_metadata("design:returntype", typeof Promise === "undefined" ? Object : Promise)
], AbuseReportNotificationService.prototype, "fetchWebhookRecipients", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        typeof MiUser === "undefined" ? Object : MiUser
    ]),
    _ts_metadata("design:returntype", Promise)
], AbuseReportNotificationService.prototype, "createRecipient", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        typeof MiUser === "undefined" ? Object : MiUser
    ]),
    _ts_metadata("design:returntype", Promise)
], AbuseReportNotificationService.prototype, "updateRecipient", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        typeof MiUser === "undefined" ? Object : MiUser
    ]),
    _ts_metadata("design:returntype", Promise)
], AbuseReportNotificationService.prototype, "deleteRecipient", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Array
    ]),
    _ts_metadata("design:returntype", Promise)
], AbuseReportNotificationService.prototype, "removeUnauthorizedRecipientUsers", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        String,
        String
    ]),
    _ts_metadata("design:returntype", Promise)
], AbuseReportNotificationService.prototype, "onMessage", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", []),
    _ts_metadata("design:returntype", void 0)
], AbuseReportNotificationService.prototype, "dispose", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object
    ]),
    _ts_metadata("design:returntype", void 0)
], AbuseReportNotificationService.prototype, "onApplicationShutdown", null);
AbuseReportNotificationService = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.meta)),
    _ts_param(1, Inject(DI.abuseReportNotificationRecipientRepository)),
    _ts_param(2, Inject(DI.redisForSub)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiMeta === "undefined" ? Object : MiMeta,
        typeof AbuseReportNotificationRecipientRepository === "undefined" ? Object : AbuseReportNotificationRecipientRepository,
        typeof Redis === "undefined" || typeof Redis.Redis === "undefined" ? Object : Redis.Redis,
        typeof IdService === "undefined" ? Object : IdService,
        typeof RoleService === "undefined" ? Object : RoleService,
        typeof SystemWebhookService === "undefined" ? Object : SystemWebhookService,
        typeof EmailService === "undefined" ? Object : EmailService,
        typeof ModerationLogService === "undefined" ? Object : ModerationLogService,
        typeof GlobalEventService === "undefined" ? Object : GlobalEventService,
        typeof UserEntityService === "undefined" ? Object : UserEntityService
    ])
], AbuseReportNotificationService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9jb3JlL0FidXNlUmVwb3J0Tm90aWZpY2F0aW9uU2VydmljZS50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0LCBJbmplY3RhYmxlLCB0eXBlIE9uQXBwbGljYXRpb25TaHV0ZG93biB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB7IEJyYWNrZXRzLCBJbiwgSXNOdWxsLCBOb3QgfSBmcm9tICd0eXBlb3JtJztcbmltcG9ydCAqIGFzIFJlZGlzIGZyb20gJ2lvcmVkaXMnO1xuaW1wb3J0IHNhbml0aXplSHRtbCBmcm9tICdzYW5pdGl6ZS1odG1sJztcbmltcG9ydCB7IERJIH0gZnJvbSAnQC9kaS1zeW1ib2xzLmpzJztcbmltcG9ydCB7IGJpbmRUaGlzIH0gZnJvbSAnQC9kZWNvcmF0b3JzLmpzJztcbmltcG9ydCB7IEdsb2JhbEV2ZW50cywgR2xvYmFsRXZlbnRTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL0dsb2JhbEV2ZW50U2VydmljZS5qcyc7XG5pbXBvcnQgdHlwZSB7XG5cdEFidXNlUmVwb3J0Tm90aWZpY2F0aW9uUmVjaXBpZW50UmVwb3NpdG9yeSxcblx0TWlBYnVzZVJlcG9ydE5vdGlmaWNhdGlvblJlY2lwaWVudCxcblx0TWlBYnVzZVVzZXJSZXBvcnQsXG5cdE1pTWV0YSxcblx0TWlVc2VyLFxufSBmcm9tICdAL21vZGVscy9fLmpzJztcbmltcG9ydCB7IEVtYWlsU2VydmljZSB9IGZyb20gJ0AvY29yZS9FbWFpbFNlcnZpY2UuanMnO1xuaW1wb3J0IHsgUm9sZVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvUm9sZVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgUmVjaXBpZW50TWV0aG9kIH0gZnJvbSAnQC9tb2RlbHMvQWJ1c2VSZXBvcnROb3RpZmljYXRpb25SZWNpcGllbnQuanMnO1xuaW1wb3J0IHsgTW9kZXJhdGlvbkxvZ1NlcnZpY2UgfSBmcm9tICdAL2NvcmUvTW9kZXJhdGlvbkxvZ1NlcnZpY2UuanMnO1xuaW1wb3J0IHsgU3lzdGVtV2ViaG9va1NlcnZpY2UgfSBmcm9tICdAL2NvcmUvU3lzdGVtV2ViaG9va1NlcnZpY2UuanMnO1xuaW1wb3J0IHsgVXNlckVudGl0eVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvZW50aXRpZXMvVXNlckVudGl0eVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgSWRTZXJ2aWNlIH0gZnJvbSAnLi9JZFNlcnZpY2UuanMnO1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgY2xhc3MgQWJ1c2VSZXBvcnROb3RpZmljYXRpb25TZXJ2aWNlIGltcGxlbWVudHMgT25BcHBsaWNhdGlvblNodXRkb3duIHtcblx0Y29uc3RydWN0b3IoXG5cdFx0QEluamVjdChESS5tZXRhKVxuXHRcdHByaXZhdGUgbWV0YTogTWlNZXRhLFxuXG5cdFx0QEluamVjdChESS5hYnVzZVJlcG9ydE5vdGlmaWNhdGlvblJlY2lwaWVudFJlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSBhYnVzZVJlcG9ydE5vdGlmaWNhdGlvblJlY2lwaWVudFJlcG9zaXRvcnk6IEFidXNlUmVwb3J0Tm90aWZpY2F0aW9uUmVjaXBpZW50UmVwb3NpdG9yeSxcblxuXHRcdEBJbmplY3QoREkucmVkaXNGb3JTdWIpXG5cdFx0cHJpdmF0ZSByZWRpc0ZvclN1YjogUmVkaXMuUmVkaXMsXG5cblx0XHRwcml2YXRlIGlkU2VydmljZTogSWRTZXJ2aWNlLFxuXHRcdHByaXZhdGUgcm9sZVNlcnZpY2U6IFJvbGVTZXJ2aWNlLFxuXHRcdHByaXZhdGUgc3lzdGVtV2ViaG9va1NlcnZpY2U6IFN5c3RlbVdlYmhvb2tTZXJ2aWNlLFxuXHRcdHByaXZhdGUgZW1haWxTZXJ2aWNlOiBFbWFpbFNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBtb2RlcmF0aW9uTG9nU2VydmljZTogTW9kZXJhdGlvbkxvZ1NlcnZpY2UsXG5cdFx0cHJpdmF0ZSBnbG9iYWxFdmVudFNlcnZpY2U6IEdsb2JhbEV2ZW50U2VydmljZSxcblx0XHRwcml2YXRlIHVzZXJFbnRpdHlTZXJ2aWNlOiBVc2VyRW50aXR5U2VydmljZSxcblx0KSB7XG5cdFx0dGhpcy5yZWRpc0ZvclN1Yi5vbignbWVzc2FnZScsIHRoaXMub25NZXNzYWdlKTtcblx0fVxuXG5cdC8qKlxuXHQgKiDnrqHnkIbogIXnlKhSZWRpc+OCpOODmeODs+ODiOOCkueUqOOBhOOBpntAbGluayBhYnVzZVJlcG9ydHN944Gu5YaF5a6544KS566h55CG6ICF5ZCE5L2N44Gr6YCa55+l44GZ44KLLlxuXHQgKiDpgJrnn6XlhYjjg6bjg7zjgrbjga97QGxpbmsgZ2V0TW9kZXJhdG9ySWRzfeOBruWPluW+l+e1kOaenOOBq+S+neOCiy5cblx0ICpcblx0ICogQHNlZSBSb2xlU2VydmljZS5nZXRNb2RlcmF0b3JJZHNcblx0ICogQHNlZSBHbG9iYWxFdmVudFNlcnZpY2UucHVibGlzaEFkbWluU3RyZWFtXG5cdCAqL1xuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIG5vdGlmeUFkbWluU3RyZWFtKGFidXNlUmVwb3J0czogTWlBYnVzZVVzZXJSZXBvcnRbXSkge1xuXHRcdGlmIChhYnVzZVJlcG9ydHMubGVuZ3RoIDw9IDApIHtcblx0XHRcdHJldHVybjtcblx0XHR9XG5cblx0XHRjb25zdCBtb2RlcmF0b3JJZHMgPSBhd2FpdCB0aGlzLnJvbGVTZXJ2aWNlLmdldE1vZGVyYXRvcklkcyh7XG5cdFx0XHRpbmNsdWRlQWRtaW5zOiB0cnVlLFxuXHRcdFx0ZXhjbHVkZUV4cGlyZTogdHJ1ZSxcblx0XHR9KTtcblxuXHRcdGZvciAoY29uc3QgbW9kZXJhdG9ySWQgb2YgbW9kZXJhdG9ySWRzKSB7XG5cdFx0XHRmb3IgKGNvbnN0IGFidXNlUmVwb3J0IG9mIGFidXNlUmVwb3J0cykge1xuXHRcdFx0XHR0aGlzLmdsb2JhbEV2ZW50U2VydmljZS5wdWJsaXNoQWRtaW5TdHJlYW0oXG5cdFx0XHRcdFx0bW9kZXJhdG9ySWQsXG5cdFx0XHRcdFx0J25ld0FidXNlVXNlclJlcG9ydCcsXG5cdFx0XHRcdFx0e1xuXHRcdFx0XHRcdFx0aWQ6IGFidXNlUmVwb3J0LmlkLFxuXHRcdFx0XHRcdFx0dGFyZ2V0VXNlcklkOiBhYnVzZVJlcG9ydC50YXJnZXRVc2VySWQsXG5cdFx0XHRcdFx0XHRyZXBvcnRlcklkOiBhYnVzZVJlcG9ydC5yZXBvcnRlcklkLFxuXHRcdFx0XHRcdFx0Y29tbWVudDogYWJ1c2VSZXBvcnQuY29tbWVudCxcblx0XHRcdFx0XHR9LFxuXHRcdFx0XHQpO1xuXHRcdFx0fVxuXHRcdH1cblx0fVxuXG5cdC8qKlxuXHQgKiBNYWls44KS55So44GE44Gme0BsaW5rIGFidXNlUmVwb3J0c33jga7lhoXlrrnjgpLnrqHnkIbogIXlkITkvY3jgavpgJrnn6XjgZnjgosuXG5cdCAqIOODoeODvOODq+OCouODieODrOOCueOBrumAgeS/oeWFiOOBr+S7peS4i+OBrumAmuOCii5cblx0ICogLSDjg6Ljg4fjg6zjg7zjgr/mqKnpmZDmiYDmnInogIXjg6bjg7zjgrYo6Kit5a6a55S76Z2i44GL44KJ44Oh44O844Or44Ki44OJ44Os44K544Gu6Kit5a6a44KS6KGM44Gj44Gm44GE44KL44Om44O844K244Gr6ZmQ44KLKVxuXHQgKiAtIG1ldGHjg4bjg7zjg5bjg6vjgavoqK3lrprjgZXjgozjgabjgYTjgovjg6Hjg7zjg6vjgqLjg4njg6zjgrlcblx0ICpcblx0ICogQHNlZSBFbWFpbFNlcnZpY2Uuc2VuZEVtYWlsXG5cdCAqL1xuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIG5vdGlmeU1haWwoYWJ1c2VSZXBvcnRzOiBNaUFidXNlVXNlclJlcG9ydFtdKSB7XG5cdFx0aWYgKGFidXNlUmVwb3J0cy5sZW5ndGggPD0gMCkge1xuXHRcdFx0cmV0dXJuO1xuXHRcdH1cblxuXHRcdGNvbnN0IHJlY2lwaWVudEVNYWlsQWRkcmVzc2VzID0gYXdhaXQgdGhpcy5mZXRjaEVNYWlsUmVjaXBpZW50cygpLnRoZW4oaXQgPT4gaXRcblx0XHRcdC5maWx0ZXIoaXQgPT4gaXQuaXNBY3RpdmUgJiYgaXQudXNlclByb2ZpbGU/LmVtYWlsVmVyaWZpZWQpXG5cdFx0XHQubWFwKGl0ID0+IGl0LnVzZXJQcm9maWxlPy5lbWFpbClcblx0XHRcdC5maWx0ZXIoeCA9PiB4ICE9IG51bGwpLFxuXHRcdCk7XG5cblx0XHRyZWNpcGllbnRFTWFpbEFkZHJlc3Nlcy5wdXNoKFxuXHRcdFx0Li4uKHRoaXMubWV0YS5lbWFpbCA/IFt0aGlzLm1ldGEuZW1haWxdIDogW10pLFxuXHRcdCk7XG5cblx0XHRpZiAocmVjaXBpZW50RU1haWxBZGRyZXNzZXMubGVuZ3RoIDw9IDApIHtcblx0XHRcdHJldHVybjtcblx0XHR9XG5cblx0XHRmb3IgKGNvbnN0IG1haWxBZGRyZXNzIG9mIHJlY2lwaWVudEVNYWlsQWRkcmVzc2VzKSB7XG5cdFx0XHRhd2FpdCBQcm9taXNlLmFsbChcblx0XHRcdFx0YWJ1c2VSZXBvcnRzLm1hcChpdCA9PiB7XG5cdFx0XHRcdFx0Ly8gVE9ETzog6YCB5L+h5Yem55CG44GvSm9iUXVldWXljJbjgZfjgZ/jgYRcblx0XHRcdFx0XHRyZXR1cm4gdGhpcy5lbWFpbFNlcnZpY2Uuc2VuZEVtYWlsKFxuXHRcdFx0XHRcdFx0bWFpbEFkZHJlc3MsXG5cdFx0XHRcdFx0XHQnTmV3IEFidXNlIFJlcG9ydCcsXG5cdFx0XHRcdFx0XHRzYW5pdGl6ZUh0bWwoaXQuY29tbWVudCksXG5cdFx0XHRcdFx0XHRzYW5pdGl6ZUh0bWwoaXQuY29tbWVudCksXG5cdFx0XHRcdFx0KTtcblx0XHRcdFx0fSksXG5cdFx0XHQpO1xuXHRcdH1cblx0fVxuXG5cdC8qKlxuXHQgKiBTeXN0ZW1XZWJob29r44KS55So44GE44Gme0BsaW5rIGFidXNlUmVwb3J0c33jga7lhoXlrrnjgpLnrqHnkIbogIXlkITkvY3jgavpgJrnn6XjgZnjgosuXG5cdCAqIOOBk+OBk+OBp+OBr0pvYlF1ZXVl44G444Gu44Ko44Oz44Kt44Ol44O844Gu44G/44KS6KGM44GG44Gf44KB44CB5Y2z5pmC5a6f6KGM44GV44KM44Gq44GELlxuXHQgKlxuXHQgKiBAc2VlIFN5c3RlbVdlYmhvb2tTZXJ2aWNlLmVucXVldWVTeXN0ZW1XZWJob29rXG5cdCAqL1xuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIG5vdGlmeVN5c3RlbVdlYmhvb2soXG5cdFx0YWJ1c2VSZXBvcnRzOiBNaUFidXNlVXNlclJlcG9ydFtdLFxuXHRcdHR5cGU6ICdhYnVzZVJlcG9ydCcgfCAnYWJ1c2VSZXBvcnRSZXNvbHZlZCcsXG5cdCkge1xuXHRcdGlmIChhYnVzZVJlcG9ydHMubGVuZ3RoIDw9IDApIHtcblx0XHRcdHJldHVybjtcblx0XHR9XG5cblx0XHRjb25zdCB1c2Vyc01hcCA9IGF3YWl0IHRoaXMudXNlckVudGl0eVNlcnZpY2UucGFja01hbnkoXG5cdFx0XHRbXG5cdFx0XHRcdC4uLm5ldyBTZXQoW1xuXHRcdFx0XHRcdC4uLmFidXNlUmVwb3J0cy5tYXAoaXQgPT4gaXQucmVwb3J0ZXIgPz8gaXQucmVwb3J0ZXJJZCksXG5cdFx0XHRcdFx0Li4uYWJ1c2VSZXBvcnRzLm1hcChpdCA9PiBpdC50YXJnZXRVc2VyID8/IGl0LnRhcmdldFVzZXJJZCksXG5cdFx0XHRcdFx0Li4uYWJ1c2VSZXBvcnRzLm1hcChpdCA9PiBpdC5hc3NpZ25lZSA/PyBpdC5hc3NpZ25lZUlkKSxcblx0XHRcdFx0XS5maWx0ZXIoeCA9PiB4ICE9IG51bGwpKSxcblx0XHRcdF0sXG5cdFx0XHRudWxsLFxuXHRcdFx0eyBzY2hlbWE6ICdVc2VyTGl0ZScgfSxcblx0XHQpLnRoZW4oaXQgPT4gbmV3IE1hcChpdC5tYXAoaXQgPT4gW2l0LmlkLCBpdF0pKSk7XG5cdFx0Y29uc3QgY29udmVydGVkUmVwb3J0cyA9IGFidXNlUmVwb3J0cy5tYXAoaXQgPT4ge1xuXHRcdFx0cmV0dXJuIHtcblx0XHRcdFx0Li4uaXQsXG5cdFx0XHRcdHJlcG9ydGVyOiB1c2Vyc01hcC5nZXQoaXQucmVwb3J0ZXJJZCkgPz8gbnVsbCxcblx0XHRcdFx0dGFyZ2V0VXNlcjogdXNlcnNNYXAuZ2V0KGl0LnRhcmdldFVzZXJJZCkgPz8gbnVsbCxcblx0XHRcdFx0YXNzaWduZWU6IGl0LmFzc2lnbmVlSWQgPyAodXNlcnNNYXAuZ2V0KGl0LmFzc2lnbmVlSWQpID8/IG51bGwpIDogbnVsbCxcblx0XHRcdH07XG5cdFx0fSk7XG5cblx0XHRjb25zdCBpbmFjdGl2ZVJlY2lwaWVudHMgPSBhd2FpdCB0aGlzLmZldGNoV2ViaG9va1JlY2lwaWVudHMoKVxuXHRcdFx0LnRoZW4oaXQgPT4gaXQuZmlsdGVyKGl0ID0+ICFpdC5pc0FjdGl2ZSkpO1xuXHRcdGNvbnN0IHdpdGhvdXRXZWJob29rSWRzID0gaW5hY3RpdmVSZWNpcGllbnRzXG5cdFx0XHQubWFwKGl0ID0+IGl0LnN5c3RlbVdlYmhvb2tJZClcblx0XHRcdC5maWx0ZXIoeCA9PiB4ICE9IG51bGwpO1xuXHRcdHJldHVybiBQcm9taXNlLmFsbChcblx0XHRcdGNvbnZlcnRlZFJlcG9ydHMubWFwKGl0ID0+IHtcblx0XHRcdFx0cmV0dXJuIHRoaXMuc3lzdGVtV2ViaG9va1NlcnZpY2UuZW5xdWV1ZVN5c3RlbVdlYmhvb2soXG5cdFx0XHRcdFx0dHlwZSxcblx0XHRcdFx0XHRpdCxcblx0XHRcdFx0XHR7XG5cdFx0XHRcdFx0XHRleGNsdWRlczogd2l0aG91dFdlYmhvb2tJZHMsXG5cdFx0XHRcdFx0fSxcblx0XHRcdFx0KTtcblx0XHRcdH0pLFxuXHRcdCk7XG5cdH1cblxuXHQvKipcblx0ICog6YCa5aCx44Gu6YCa55+l5YWI5LiA6Kan44KS5Y+W5b6X44GZ44KLLlxuXHQgKlxuXHQgKiBAcGFyYW0ge09iamVjdH0gW3BhcmFtc10g44Kv44Ko44Oq44Gu5Y+W5b6X5p2h5Lu2XG5cdCAqIEBwYXJhbSB7T2JqZWN0fSBbcGFyYW1zLm1ldGhvZF0g5Y+W5b6X44GZ44KL6YCa55+l5YWI44Gu6YCa55+l5pa55rOVXG5cdCAqIEBwYXJhbSB7T2JqZWN0fSBbb3B0c10g5YuV5L2c5pmC44Gu6Kmz57Sw44Gq44Kq44OX44K344On44OzXG5cdCAqIEBwYXJhbSB7Ym9vbGVhbn0gW29wdHMucmVtb3ZlVW5hdXRob3JpemVkXSDlia/kvZznlKjjgajjgZfjgabjg6Ljg4fjg6zjg7zjgr/mqKnpmZDjgpLmjIHjgZ/jgarjgYTpgIHkv6HlhYjjg6bjg7zjgrbjgpJEQuOBi+OCieWJiumZpOOBmeOCi+OBi+OBqeOBhuOBiyhkZWZhdWx0OiB0cnVlKVxuXHQgKiBAcGFyYW0ge2Jvb2xlYW59IFtvcHRzLmpvaW5Vc2VyXSDpgJrnn6XlhYjjga7jg6bjg7zjgrbmg4XloLHjgpJKT0lO44GZ44KL44GL44Gp44GG44GLKGRlZmF1bHQ6IGZhbHNlKVxuXHQgKiBAcGFyYW0ge2Jvb2xlYW59IFtvcHRzLmpvaW5TeXN0ZW1XZWJob29rXSDpgJrnn6XlhYjjga5TeXN0ZW1XZWJob29r5oOF5aCx44KSSk9JTuOBmeOCi+OBi+OBqeOBhuOBiyhkZWZhdWx0OiBmYWxzZSlcblx0ICogQHNlZSByZW1vdmVVbmF1dGhvcml6ZWRSZWNpcGllbnRVc2Vyc1xuXHQgKi9cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyBmZXRjaFJlY2lwaWVudHMoXG5cdFx0cGFyYW1zPzoge1xuXHRcdFx0aWRzPzogTWlBYnVzZVJlcG9ydE5vdGlmaWNhdGlvblJlY2lwaWVudFsnaWQnXVtdLFxuXHRcdFx0bWV0aG9kPzogUmVjaXBpZW50TWV0aG9kW10sXG5cdFx0fSxcblx0XHRvcHRzPzoge1xuXHRcdFx0cmVtb3ZlVW5hdXRob3JpemVkPzogYm9vbGVhbixcblx0XHRcdGpvaW5Vc2VyPzogYm9vbGVhbixcblx0XHRcdGpvaW5TeXN0ZW1XZWJob29rPzogYm9vbGVhbixcblx0XHR9LFxuXHQpOiBQcm9taXNlPE1pQWJ1c2VSZXBvcnROb3RpZmljYXRpb25SZWNpcGllbnRbXT4ge1xuXHRcdGNvbnN0IHF1ZXJ5ID0gdGhpcy5hYnVzZVJlcG9ydE5vdGlmaWNhdGlvblJlY2lwaWVudFJlcG9zaXRvcnkuY3JlYXRlUXVlcnlCdWlsZGVyKCdyZWNpcGllbnQnKTtcblxuXHRcdGlmIChvcHRzPy5qb2luVXNlcikge1xuXHRcdFx0cXVlcnkuaW5uZXJKb2luQW5kU2VsZWN0KCd1c2VyJywgJ3VzZXInLCAncmVjaXBpZW50LnVzZXJJZCA9IHVzZXIuaWQnKTtcblx0XHRcdHF1ZXJ5LmlubmVySm9pbkFuZFNlbGVjdCgncmVjaXBpZW50LnVzZXJQcm9maWxlJywgJ3VzZXJQcm9maWxlJyk7XG5cdFx0fVxuXG5cdFx0aWYgKG9wdHM/LmpvaW5TeXN0ZW1XZWJob29rKSB7XG5cdFx0XHRxdWVyeS5pbm5lckpvaW5BbmRTZWxlY3QoJ3JlY2lwaWVudC5zeXN0ZW1XZWJob29rJywgJ3N5c3RlbVdlYmhvb2snKTtcblx0XHR9XG5cblx0XHRpZiAocGFyYW1zPy5pZHMpIHtcblx0XHRcdHF1ZXJ5LmFuZFdoZXJlKHsgaWQ6IEluKHBhcmFtcy5pZHMpIH0pO1xuXHRcdH1cblxuXHRcdGlmIChwYXJhbXM/Lm1ldGhvZCkge1xuXHRcdFx0cXVlcnkuYW5kV2hlcmUobmV3IEJyYWNrZXRzKHFiID0+IHtcblx0XHRcdFx0aWYgKHBhcmFtcy5tZXRob2Q/LmluY2x1ZGVzKCdlbWFpbCcpKSB7XG5cdFx0XHRcdFx0cWIub3JXaGVyZSh7IG1ldGhvZDogJ2VtYWlsJywgdXNlcklkOiBOb3QoSXNOdWxsKCkpIH0pO1xuXHRcdFx0XHR9XG5cdFx0XHRcdGlmIChwYXJhbXMubWV0aG9kPy5pbmNsdWRlcygnd2ViaG9vaycpKSB7XG5cdFx0XHRcdFx0cWIub3JXaGVyZSh7IG1ldGhvZDogJ3dlYmhvb2snLCB1c2VySWQ6IElzTnVsbCgpIH0pO1xuXHRcdFx0XHR9XG5cdFx0XHR9KSk7XG5cdFx0fVxuXG5cdFx0Y29uc3QgcmVjaXBpZW50cyA9IGF3YWl0IHF1ZXJ5LmdldE1hbnkoKTtcblx0XHRpZiAocmVjaXBpZW50cy5sZW5ndGggPD0gMCkge1xuXHRcdFx0cmV0dXJuIFtdO1xuXHRcdH1cblxuXHRcdC8vIOOCouOCteOCpOODs+acieWKueacn+mZkOWIh+OCjOOBr+OCpOODmeODs+ODiOOBp+aLvuOBiOOBquOBhOOBruOBp+OAgeOBk+OBruOCv+OCpOODn+ODs+OCsOOBp+ODgeOCp+ODg+OCr+WPiuOBs+WJiumZpO+8iOOCquODl+OCt+ODp+ODs++8iVxuXHRcdHJldHVybiAob3B0cz8ucmVtb3ZlVW5hdXRob3JpemVkID8/IHRydWUpXG5cdFx0XHQ/IGF3YWl0IHRoaXMucmVtb3ZlVW5hdXRob3JpemVkUmVjaXBpZW50VXNlcnMocmVjaXBpZW50cylcblx0XHRcdDogcmVjaXBpZW50cztcblx0fVxuXG5cdC8qKlxuXHQgKiBFTWFpbOOBrumAmuefpeWFiOS4gOimp+OCkuWPluW+l+OBmeOCiy5cblx0ICog44Oq44Os44O844K344On44Oz5YWI44Gue0BsaW5rIE1pVXNlcn3jgYrjgojjgbN7QGxpbmsgTWlVc2VyUHJvZmlsZX3jgoLlkIzmmYLjgavlj5blvpfjgZnjgosuXG5cdCAqXG5cdCAqIEBwYXJhbSB7T2JqZWN0fSBbb3B0c11cblx0ICogQHBhcmFtIHtib29sZWFufSBbb3B0cy5yZW1vdmVVbmF1dGhvcml6ZWRdIOWJr+S9nOeUqOOBqOOBl+OBpuODouODh+ODrOODvOOCv+aoqemZkOOCkuaMgeOBn+OBquOBhOmAgeS/oeWFiOODpuODvOOCtuOCkkRC44GL44KJ5YmK6Zmk44GZ44KL44GL44Gp44GG44GLKGRlZmF1bHQ6IHRydWUpXG5cdCAqIEBzZWUgcmVtb3ZlVW5hdXRob3JpemVkUmVjaXBpZW50VXNlcnNcblx0ICovXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgZmV0Y2hFTWFpbFJlY2lwaWVudHMob3B0cz86IHtcblx0XHRyZW1vdmVVbmF1dGhvcml6ZWQ/OiBib29sZWFuXG5cdH0pOiBQcm9taXNlPE1pQWJ1c2VSZXBvcnROb3RpZmljYXRpb25SZWNpcGllbnRbXT4ge1xuXHRcdHJldHVybiB0aGlzLmZldGNoUmVjaXBpZW50cyh7IG1ldGhvZDogWydlbWFpbCddIH0sIHsgam9pblVzZXI6IHRydWUsIC4uLm9wdHMgfSk7XG5cdH1cblxuXHQvKipcblx0ICogV2ViaG9va+OBrumAmuefpeWFiOS4gOimp+OCkuWPluW+l+OBmeOCiy5cblx0ICog44Oq44Os44O844K344On44Oz5YWI44Gue0BsaW5rIE1pU3lzdGVtV2ViaG9va33jgoLlkIzmmYLjgavlj5blvpfjgZnjgosuXG5cdCAqL1xuXHRAYmluZFRoaXNcblx0cHVibGljIGZldGNoV2ViaG9va1JlY2lwaWVudHMoKTogUHJvbWlzZTxNaUFidXNlUmVwb3J0Tm90aWZpY2F0aW9uUmVjaXBpZW50W10+IHtcblx0XHRyZXR1cm4gdGhpcy5mZXRjaFJlY2lwaWVudHMoeyBtZXRob2Q6IFsnd2ViaG9vayddIH0sIHsgam9pblN5c3RlbVdlYmhvb2s6IHRydWUgfSk7XG5cdH1cblxuXHQvKipcblx0ICog6YCa55+l5YWI44KS5L2c5oiQ44GZ44KLLlxuXHQgKi9cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyBjcmVhdGVSZWNpcGllbnQoXG5cdFx0cGFyYW1zOiB7XG5cdFx0XHRpc0FjdGl2ZTogTWlBYnVzZVJlcG9ydE5vdGlmaWNhdGlvblJlY2lwaWVudFsnaXNBY3RpdmUnXTtcblx0XHRcdG5hbWU6IE1pQWJ1c2VSZXBvcnROb3RpZmljYXRpb25SZWNpcGllbnRbJ25hbWUnXTtcblx0XHRcdG1ldGhvZDogTWlBYnVzZVJlcG9ydE5vdGlmaWNhdGlvblJlY2lwaWVudFsnbWV0aG9kJ107XG5cdFx0XHR1c2VySWQ6IE1pQWJ1c2VSZXBvcnROb3RpZmljYXRpb25SZWNpcGllbnRbJ3VzZXJJZCddO1xuXHRcdFx0c3lzdGVtV2ViaG9va0lkOiBNaUFidXNlUmVwb3J0Tm90aWZpY2F0aW9uUmVjaXBpZW50WydzeXN0ZW1XZWJob29rSWQnXTtcblx0XHR9LFxuXHRcdHVwZGF0ZXI6IE1pVXNlcixcblx0KTogUHJvbWlzZTxNaUFidXNlUmVwb3J0Tm90aWZpY2F0aW9uUmVjaXBpZW50PiB7XG5cdFx0Y29uc3QgaWQgPSB0aGlzLmlkU2VydmljZS5nZW4oKTtcblx0XHRhd2FpdCB0aGlzLmFidXNlUmVwb3J0Tm90aWZpY2F0aW9uUmVjaXBpZW50UmVwb3NpdG9yeS5pbnNlcnQoe1xuXHRcdFx0Li4ucGFyYW1zLFxuXHRcdFx0aWQsXG5cdFx0fSk7XG5cblx0XHRjb25zdCBjcmVhdGVkID0gYXdhaXQgdGhpcy5hYnVzZVJlcG9ydE5vdGlmaWNhdGlvblJlY2lwaWVudFJlcG9zaXRvcnkuZmluZE9uZUJ5T3JGYWlsKHsgaWQ6IGlkIH0pO1xuXG5cdFx0dGhpcy5tb2RlcmF0aW9uTG9nU2VydmljZVxuXHRcdFx0LmxvZyh1cGRhdGVyLCAnY3JlYXRlQWJ1c2VSZXBvcnROb3RpZmljYXRpb25SZWNpcGllbnQnLCB7XG5cdFx0XHRcdHJlY2lwaWVudElkOiBpZCxcblx0XHRcdFx0cmVjaXBpZW50OiBjcmVhdGVkLFxuXHRcdFx0fSk7XG5cblx0XHRyZXR1cm4gY3JlYXRlZDtcblx0fVxuXG5cdC8qKlxuXHQgKiDpgJrnn6XlhYjjgpLmm7TmlrDjgZnjgosuXG5cdCAqL1xuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIHVwZGF0ZVJlY2lwaWVudChcblx0XHRwYXJhbXM6IHtcblx0XHRcdGlkOiBNaUFidXNlUmVwb3J0Tm90aWZpY2F0aW9uUmVjaXBpZW50WydpZCddO1xuXHRcdFx0aXNBY3RpdmU6IE1pQWJ1c2VSZXBvcnROb3RpZmljYXRpb25SZWNpcGllbnRbJ2lzQWN0aXZlJ107XG5cdFx0XHRuYW1lOiBNaUFidXNlUmVwb3J0Tm90aWZpY2F0aW9uUmVjaXBpZW50WyduYW1lJ107XG5cdFx0XHRtZXRob2Q6IE1pQWJ1c2VSZXBvcnROb3RpZmljYXRpb25SZWNpcGllbnRbJ21ldGhvZCddO1xuXHRcdFx0dXNlcklkOiBNaUFidXNlUmVwb3J0Tm90aWZpY2F0aW9uUmVjaXBpZW50Wyd1c2VySWQnXTtcblx0XHRcdHN5c3RlbVdlYmhvb2tJZDogTWlBYnVzZVJlcG9ydE5vdGlmaWNhdGlvblJlY2lwaWVudFsnc3lzdGVtV2ViaG9va0lkJ107XG5cdFx0fSxcblx0XHR1cGRhdGVyOiBNaVVzZXIsXG5cdCk6IFByb21pc2U8TWlBYnVzZVJlcG9ydE5vdGlmaWNhdGlvblJlY2lwaWVudD4ge1xuXHRcdGNvbnN0IGJlZm9yZUVudGl0eSA9IGF3YWl0IHRoaXMuYWJ1c2VSZXBvcnROb3RpZmljYXRpb25SZWNpcGllbnRSZXBvc2l0b3J5LmZpbmRPbmVCeU9yRmFpbCh7IGlkOiBwYXJhbXMuaWQgfSk7XG5cblx0XHRhd2FpdCB0aGlzLmFidXNlUmVwb3J0Tm90aWZpY2F0aW9uUmVjaXBpZW50UmVwb3NpdG9yeS51cGRhdGUocGFyYW1zLmlkLCB7XG5cdFx0XHRpc0FjdGl2ZTogcGFyYW1zLmlzQWN0aXZlLFxuXHRcdFx0dXBkYXRlZEF0OiBuZXcgRGF0ZSgpLFxuXHRcdFx0bmFtZTogcGFyYW1zLm5hbWUsXG5cdFx0XHRtZXRob2Q6IHBhcmFtcy5tZXRob2QsXG5cdFx0XHR1c2VySWQ6IHBhcmFtcy51c2VySWQsXG5cdFx0XHRzeXN0ZW1XZWJob29rSWQ6IHBhcmFtcy5zeXN0ZW1XZWJob29rSWQsXG5cdFx0fSk7XG5cblx0XHRjb25zdCBhZnRlckVudGl0eSA9IGF3YWl0IHRoaXMuYWJ1c2VSZXBvcnROb3RpZmljYXRpb25SZWNpcGllbnRSZXBvc2l0b3J5LmZpbmRPbmVCeU9yRmFpbCh7IGlkOiBwYXJhbXMuaWQgfSk7XG5cblx0XHR0aGlzLm1vZGVyYXRpb25Mb2dTZXJ2aWNlXG5cdFx0XHQubG9nKHVwZGF0ZXIsICd1cGRhdGVBYnVzZVJlcG9ydE5vdGlmaWNhdGlvblJlY2lwaWVudCcsIHtcblx0XHRcdFx0cmVjaXBpZW50SWQ6IHBhcmFtcy5pZCxcblx0XHRcdFx0YmVmb3JlOiBiZWZvcmVFbnRpdHksXG5cdFx0XHRcdGFmdGVyOiBhZnRlckVudGl0eSxcblx0XHRcdH0pO1xuXG5cdFx0cmV0dXJuIGFmdGVyRW50aXR5O1xuXHR9XG5cblx0LyoqXG5cdCAqIOmAmuefpeWFiOOCkuWJiumZpOOBmeOCiy5cblx0ICovXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgZGVsZXRlUmVjaXBpZW50KFxuXHRcdGlkOiBNaUFidXNlUmVwb3J0Tm90aWZpY2F0aW9uUmVjaXBpZW50WydpZCddLFxuXHRcdHVwZGF0ZXI6IE1pVXNlcixcblx0KSB7XG5cdFx0Y29uc3QgZW50aXR5ID0gYXdhaXQgdGhpcy5hYnVzZVJlcG9ydE5vdGlmaWNhdGlvblJlY2lwaWVudFJlcG9zaXRvcnkuZmluZEJ5KHsgaWQgfSk7XG5cblx0XHRhd2FpdCB0aGlzLmFidXNlUmVwb3J0Tm90aWZpY2F0aW9uUmVjaXBpZW50UmVwb3NpdG9yeS5kZWxldGUoaWQpO1xuXG5cdFx0dGhpcy5tb2RlcmF0aW9uTG9nU2VydmljZVxuXHRcdFx0LmxvZyh1cGRhdGVyLCAnZGVsZXRlQWJ1c2VSZXBvcnROb3RpZmljYXRpb25SZWNpcGllbnQnLCB7XG5cdFx0XHRcdHJlY2lwaWVudElkOiBpZCxcblx0XHRcdFx0cmVjaXBpZW50OiBlbnRpdHksXG5cdFx0XHR9KTtcblx0fVxuXG5cdC8qKlxuXHQgKiDjg6Ljg4fjg6zjg7zjgr/mqKnpmZDjgpLmjIHjgZ/jgarjgYQoKjEp6YCa55+l5YWI44Om44O844K244KS5YmK6Zmk44GZ44KLLlxuXHQgKlxuXHQgKiAqMTog5Lul5LiL44Gu5Lih5pa544KS5rqA44Gf44GZ44KC44Gu44Gu5LqL44KS6KiA44GGXG5cdCAqIC0g6YCa55+l5YWI44Gr44Om44O844K2SUTjgYzoqK3lrprjgZXjgozjgabjgYTjgotcblx0ICogLSDku5jkuI7jg63jg7zjg6vjgavjg6Ljg4fjg6zjg7zjgr/mqKnpmZDjgYzjgarjgYQgb3Ig44Ki44K144Kk44Oz44Gu5pyJ5Yq55pyf6ZmQ44GM5YiH44KM44Gm44GE44KLXG5cdCAqXG5cdCAqIEBwYXJhbSByZWNpcGllbnRzIOmAmuefpeWFiOS4gOimp+OBrumFjeWIl1xuXHQgKiBAcmV0dXJucyB7QGxpc2sgcmVjaXBpZW50c33jgYvjgonjg6Ljg4fjg6zjg7zjgr/mqKnpmZDjgpLmjIHjgZ/jgarjgYTpgJrnn6XlhYjjgpLliYrpmaTjgZfjgZ/phY3liJdcblx0ICovXG5cdEBiaW5kVGhpc1xuXHRwcml2YXRlIGFzeW5jIHJlbW92ZVVuYXV0aG9yaXplZFJlY2lwaWVudFVzZXJzKHJlY2lwaWVudHM6IE1pQWJ1c2VSZXBvcnROb3RpZmljYXRpb25SZWNpcGllbnRbXSk6IFByb21pc2U8TWlBYnVzZVJlcG9ydE5vdGlmaWNhdGlvblJlY2lwaWVudFtdPiB7XG5cdFx0Y29uc3QgdXNlclJlY2lwaWVudHMgPSByZWNpcGllbnRzLmZpbHRlcihpdCA9PiBpdC51c2VySWQgIT09IG51bGwpO1xuXHRcdGNvbnN0IHJlY2lwaWVudFVzZXJJZHMgPSBuZXcgU2V0KHVzZXJSZWNpcGllbnRzLm1hcChpdCA9PiBpdC51c2VySWQpLmZpbHRlcih4ID0+IHggIT0gbnVsbCkpO1xuXHRcdGlmIChyZWNpcGllbnRVc2VySWRzLnNpemUgPD0gMCkge1xuXHRcdFx0Ly8g44Om44O844K244GM6YCa55+l5YWI44Go44GX44Gm6Kit5a6a44GV44KM44Gm44GE44Gq44GE5aC05ZCI44CB44GT44Gu6Zai5pWw44Gn44Gu5Yem55CG44KS6KGM44GG44G544GN44Os44Kz44O844OJ44GM54Sh44GEXG5cdFx0XHRyZXR1cm4gcmVjaXBpZW50cztcblx0XHR9XG5cblx0XHQvLyDjg6Ljg4fjg6zjg7zjgr/mqKnpmZDjga7mnInnhKHjgafpgJrnn6XlhYjoqK3lrprjgpLmjK/jgorliIbjgZHjgotcblx0XHRjb25zdCBhdXRob3JpemVkVXNlcklkcyA9IGF3YWl0IHRoaXMucm9sZVNlcnZpY2UuZ2V0TW9kZXJhdG9ySWRzKHtcblx0XHRcdGluY2x1ZGVBZG1pbnM6IHRydWUsXG5cdFx0XHRleGNsdWRlRXhwaXJlOiB0cnVlLFxuXHRcdH0pO1xuXHRcdGNvbnN0IGF1dGhvcml6ZWRVc2VyUmVjaXBpZW50cyA9IEFycmF5Lm9mPE1pQWJ1c2VSZXBvcnROb3RpZmljYXRpb25SZWNpcGllbnQ+KCk7XG5cdFx0Y29uc3QgdW5hdXRob3JpemVkVXNlclJlY2lwaWVudHMgPSBBcnJheS5vZjxNaUFidXNlUmVwb3J0Tm90aWZpY2F0aW9uUmVjaXBpZW50PigpO1xuXHRcdGZvciAoY29uc3QgcmVjaXBpZW50IG9mIHVzZXJSZWNpcGllbnRzKSB7XG5cdFx0XHQvLyBlc2xpbnQtZGlzYWJsZS1uZXh0LWxpbmVcblx0XHRcdGlmIChhdXRob3JpemVkVXNlcklkcy5pbmNsdWRlcyhyZWNpcGllbnQudXNlcklkISkpIHtcblx0XHRcdFx0YXV0aG9yaXplZFVzZXJSZWNpcGllbnRzLnB1c2gocmVjaXBpZW50KTtcblx0XHRcdH0gZWxzZSB7XG5cdFx0XHRcdHVuYXV0aG9yaXplZFVzZXJSZWNpcGllbnRzLnB1c2gocmVjaXBpZW50KTtcblx0XHRcdH1cblx0XHR9XG5cblx0XHQvLyDjg6Ljg4fjg6zjg7zjgr/mqKnpmZDjgpLmjIHjgZ/jgarjgYTpgJrnn6XlhYjjgpJEQuOBi+OCieWJiumZpOOBmeOCi1xuXHRcdGlmICh1bmF1dGhvcml6ZWRVc2VyUmVjaXBpZW50cy5sZW5ndGggPiAwKSB7XG5cdFx0XHRhd2FpdCB0aGlzLmFidXNlUmVwb3J0Tm90aWZpY2F0aW9uUmVjaXBpZW50UmVwb3NpdG9yeS5kZWxldGUodW5hdXRob3JpemVkVXNlclJlY2lwaWVudHMubWFwKGl0ID0+IGl0LmlkKSk7XG5cdFx0fVxuXHRcdGNvbnN0IG5vblVzZXJSZWNpcGllbnRzID0gcmVjaXBpZW50cy5maWx0ZXIoaXQgPT4gaXQudXNlcklkID09PSBudWxsKTtcblx0XHRyZXR1cm4gWy4uLm5vblVzZXJSZWNpcGllbnRzLCAuLi5hdXRob3JpemVkVXNlclJlY2lwaWVudHNdLnNvcnQoKGEsIGIpID0+IGEuaWQubG9jYWxlQ29tcGFyZShiLmlkKSk7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHJpdmF0ZSBhc3luYyBvbk1lc3NhZ2UoXzogc3RyaW5nLCBkYXRhOiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcblx0XHRjb25zdCBvYmogPSBKU09OLnBhcnNlKGRhdGEpO1xuXHRcdGlmIChvYmouY2hhbm5lbCAhPT0gJ2ludGVybmFsJykge1xuXHRcdFx0cmV0dXJuO1xuXHRcdH1cblxuXHRcdGNvbnN0IHsgdHlwZSB9ID0gb2JqLm1lc3NhZ2UgYXMgR2xvYmFsRXZlbnRzWydpbnRlcm5hbCddWydwYXlsb2FkJ107XG5cdFx0c3dpdGNoICh0eXBlKSB7XG5cdFx0XHRjYXNlICdyb2xlVXBkYXRlZCc6XG5cdFx0XHRjYXNlICdyb2xlRGVsZXRlZCc6XG5cdFx0XHRjYXNlICd1c2VyUm9sZVVuYXNzaWduZWQnOiB7XG5cdFx0XHRcdC8vIOWgtOWQiOOBq+OCiOOBo+OBpuOBr+OCreODo+ODg+OCt+ODpeabtOaWsOOCiOOCiuOCguWFiOOBq+OBk+OBk+OBjOWRvOOBsOOCjOOBpuOBl+OBvuOBhuWPr+iDveaAp+OBjOOBguOCi+OBruOBp25leHRUaWNr44Gn6YGF5bu25a6f6KGMXG5cdFx0XHRcdHByb2Nlc3MubmV4dFRpY2soYXN5bmMgKCkgPT4ge1xuXHRcdFx0XHRcdGNvbnN0IHJlY2lwaWVudHMgPSBhd2FpdCB0aGlzLmFidXNlUmVwb3J0Tm90aWZpY2F0aW9uUmVjaXBpZW50UmVwb3NpdG9yeS5maW5kQnkoe1xuXHRcdFx0XHRcdFx0dXNlcklkOiBOb3QoSXNOdWxsKCkpLFxuXHRcdFx0XHRcdH0pO1xuXHRcdFx0XHRcdGF3YWl0IHRoaXMucmVtb3ZlVW5hdXRob3JpemVkUmVjaXBpZW50VXNlcnMocmVjaXBpZW50cyk7XG5cdFx0XHRcdH0pO1xuXHRcdFx0XHRicmVhaztcblx0XHRcdH1cblx0XHRcdGRlZmF1bHQ6IHtcblx0XHRcdFx0YnJlYWs7XG5cdFx0XHR9XG5cdFx0fVxuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBkaXNwb3NlKCk6IHZvaWQge1xuXHRcdHRoaXMucmVkaXNGb3JTdWIub2ZmKCdtZXNzYWdlJywgdGhpcy5vbk1lc3NhZ2UpO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBvbkFwcGxpY2F0aW9uU2h1dGRvd24oc2lnbmFsPzogc3RyaW5nIHwgdW5kZWZpbmVkKTogdm9pZCB7XG5cdFx0dGhpcy5kaXNwb3NlKCk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJJbmplY3QiLCJJbmplY3RhYmxlIiwiQnJhY2tldHMiLCJJbiIsIklzTnVsbCIsIk5vdCIsIlJlZGlzIiwic2FuaXRpemVIdG1sIiwiREkiLCJiaW5kVGhpcyIsIkdsb2JhbEV2ZW50U2VydmljZSIsIkVtYWlsU2VydmljZSIsIlJvbGVTZXJ2aWNlIiwiTW9kZXJhdGlvbkxvZ1NlcnZpY2UiLCJTeXN0ZW1XZWJob29rU2VydmljZSIsIlVzZXJFbnRpdHlTZXJ2aWNlIiwiSWRTZXJ2aWNlIiwiQWJ1c2VSZXBvcnROb3RpZmljYXRpb25TZXJ2aWNlIiwibWV0YSIsImFidXNlUmVwb3J0Tm90aWZpY2F0aW9uUmVjaXBpZW50UmVwb3NpdG9yeSIsInJlZGlzRm9yU3ViIiwiaWRTZXJ2aWNlIiwicm9sZVNlcnZpY2UiLCJzeXN0ZW1XZWJob29rU2VydmljZSIsImVtYWlsU2VydmljZSIsIm1vZGVyYXRpb25Mb2dTZXJ2aWNlIiwiZ2xvYmFsRXZlbnRTZXJ2aWNlIiwidXNlckVudGl0eVNlcnZpY2UiLCJvbiIsIm9uTWVzc2FnZSIsIm5vdGlmeUFkbWluU3RyZWFtIiwiYWJ1c2VSZXBvcnRzIiwibGVuZ3RoIiwibW9kZXJhdG9ySWRzIiwiZ2V0TW9kZXJhdG9ySWRzIiwiaW5jbHVkZUFkbWlucyIsImV4Y2x1ZGVFeHBpcmUiLCJtb2RlcmF0b3JJZCIsImFidXNlUmVwb3J0IiwicHVibGlzaEFkbWluU3RyZWFtIiwiaWQiLCJ0YXJnZXRVc2VySWQiLCJyZXBvcnRlcklkIiwiY29tbWVudCIsIm5vdGlmeU1haWwiLCJyZWNpcGllbnRFTWFpbEFkZHJlc3NlcyIsImZldGNoRU1haWxSZWNpcGllbnRzIiwidGhlbiIsIml0IiwiZmlsdGVyIiwiaXNBY3RpdmUiLCJ1c2VyUHJvZmlsZSIsImVtYWlsVmVyaWZpZWQiLCJtYXAiLCJlbWFpbCIsIngiLCJwdXNoIiwibWFpbEFkZHJlc3MiLCJQcm9taXNlIiwiYWxsIiwic2VuZEVtYWlsIiwibm90aWZ5U3lzdGVtV2ViaG9vayIsInR5cGUiLCJ1c2Vyc01hcCIsInBhY2tNYW55IiwiU2V0IiwicmVwb3J0ZXIiLCJ0YXJnZXRVc2VyIiwiYXNzaWduZWUiLCJhc3NpZ25lZUlkIiwic2NoZW1hIiwiTWFwIiwiY29udmVydGVkUmVwb3J0cyIsImdldCIsImluYWN0aXZlUmVjaXBpZW50cyIsImZldGNoV2ViaG9va1JlY2lwaWVudHMiLCJ3aXRob3V0V2ViaG9va0lkcyIsInN5c3RlbVdlYmhvb2tJZCIsImVucXVldWVTeXN0ZW1XZWJob29rIiwiZXhjbHVkZXMiLCJmZXRjaFJlY2lwaWVudHMiLCJwYXJhbXMiLCJvcHRzIiwicXVlcnkiLCJjcmVhdGVRdWVyeUJ1aWxkZXIiLCJqb2luVXNlciIsImlubmVySm9pbkFuZFNlbGVjdCIsImpvaW5TeXN0ZW1XZWJob29rIiwiaWRzIiwiYW5kV2hlcmUiLCJtZXRob2QiLCJxYiIsImluY2x1ZGVzIiwib3JXaGVyZSIsInVzZXJJZCIsInJlY2lwaWVudHMiLCJnZXRNYW55IiwicmVtb3ZlVW5hdXRob3JpemVkIiwicmVtb3ZlVW5hdXRob3JpemVkUmVjaXBpZW50VXNlcnMiLCJjcmVhdGVSZWNpcGllbnQiLCJ1cGRhdGVyIiwiZ2VuIiwiaW5zZXJ0IiwiY3JlYXRlZCIsImZpbmRPbmVCeU9yRmFpbCIsImxvZyIsInJlY2lwaWVudElkIiwicmVjaXBpZW50IiwidXBkYXRlUmVjaXBpZW50IiwiYmVmb3JlRW50aXR5IiwidXBkYXRlIiwidXBkYXRlZEF0IiwiRGF0ZSIsIm5hbWUiLCJhZnRlckVudGl0eSIsImJlZm9yZSIsImFmdGVyIiwiZGVsZXRlUmVjaXBpZW50IiwiZW50aXR5IiwiZmluZEJ5IiwiZGVsZXRlIiwidXNlclJlY2lwaWVudHMiLCJyZWNpcGllbnRVc2VySWRzIiwic2l6ZSIsImF1dGhvcml6ZWRVc2VySWRzIiwiYXV0aG9yaXplZFVzZXJSZWNpcGllbnRzIiwiQXJyYXkiLCJvZiIsInVuYXV0aG9yaXplZFVzZXJSZWNpcGllbnRzIiwibm9uVXNlclJlY2lwaWVudHMiLCJzb3J0IiwiYSIsImIiLCJsb2NhbGVDb21wYXJlIiwiXyIsImRhdGEiLCJvYmoiLCJKU09OIiwicGFyc2UiLCJjaGFubmVsIiwibWVzc2FnZSIsInByb2Nlc3MiLCJuZXh0VGljayIsImRpc3Bvc2UiLCJvZmYiLCJvbkFwcGxpY2F0aW9uU2h1dGRvd24iLCJzaWduYWwiXSwibWFwcGluZ3MiOiI7Ozs7Ozs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBU0EsTUFBTSxFQUFFQyxVQUFVLFFBQW9DLGlCQUFpQjtBQUNoRixTQUFTQyxRQUFRLEVBQUVDLEVBQUUsRUFBRUMsTUFBTSxFQUFFQyxHQUFHLFFBQVEsVUFBVTtBQUNwRCxZQUFZQyxXQUFXLFVBQVU7QUFDakMsT0FBT0Msa0JBQWtCLGdCQUFnQjtBQUN6QyxTQUFTQyxFQUFFLFFBQVEsbUJBQWtCO0FBQ3JDLFNBQVNDLFFBQVEsUUFBUSxtQkFBa0I7QUFDM0MsU0FBdUJDLGtCQUFrQixRQUFRLDBCQUErQjtBQVFoRixTQUFTQyxZQUFZLFFBQVEsb0JBQXlCO0FBQ3RELFNBQVNDLFdBQVcsUUFBUSxtQkFBd0I7QUFFcEQsU0FBU0Msb0JBQW9CLFFBQVEsNEJBQWlDO0FBQ3RFLFNBQVNDLG9CQUFvQixRQUFRLDRCQUFpQztBQUN0RSxTQUFTQyxpQkFBaUIsUUFBUSxrQ0FBdUM7QUFDekUsU0FBU0MsU0FBUyxRQUFRLGlCQUFpQjtBQUczQyxPQUFPLE1BQU1DOzs7Ozs7Ozs7OztJQUNaLFlBQ0MsQUFDUUMsSUFBWSxFQUVwQixBQUNRQywwQ0FBc0YsRUFFOUYsQUFDUUMsV0FBd0IsRUFFaEMsQUFBUUMsU0FBb0IsRUFDNUIsQUFBUUMsV0FBd0IsRUFDaEMsQUFBUUMsb0JBQTBDLEVBQ2xELEFBQVFDLFlBQTBCLEVBQ2xDLEFBQVFDLG9CQUEwQyxFQUNsRCxBQUFRQyxrQkFBc0MsRUFDOUMsQUFBUUMsaUJBQW9DLENBQzNDO2FBZk9ULE9BQUFBO2FBR0FDLDZDQUFBQTthQUdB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