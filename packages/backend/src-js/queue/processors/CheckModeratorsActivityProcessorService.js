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
import { bindThis } from "../../decorators.js";
import { MetaService } from "../../core/MetaService.js";
import { RoleService } from "../../core/RoleService.js";
import { EmailService } from "../../core/EmailService.js";
import { DI } from "../../di-symbols.js";
import { SystemWebhookService } from "../../core/SystemWebhookService.js";
import { AnnouncementService } from "../../core/AnnouncementService.js";
import { QueueLoggerService } from "../QueueLoggerService.js";
// モデレーターが不在と判断する日付の閾値
const MODERATOR_INACTIVITY_LIMIT_DAYS = 7;
// 警告通知やログ出力を行う残日数の閾値
const MODERATOR_INACTIVITY_WARNING_REMAINING_DAYS = 2;
// 期限から6時間ごとに通知を行う
const MODERATOR_INACTIVITY_WARNING_NOTIFY_INTERVAL_HOURS = 6;
const ONE_HOUR_MILLI_SEC = 1000 * 60 * 60;
const ONE_DAY_MILLI_SEC = ONE_HOUR_MILLI_SEC * 24;
function generateModeratorInactivityMail(remainingTime) {
    const subject = 'Moderator Inactivity Warning / モデレーター不在の通知';
    const timeVariant = remainingTime.asDays === 0 ? `${remainingTime.asHours} hours` : `${remainingTime.asDays} days`;
    const timeVariantJa = remainingTime.asDays === 0 ? `${remainingTime.asHours} 時間` : `${remainingTime.asDays} 日間`;
    const message = [
        'To Moderators,',
        '',
        `A moderator has been inactive for a period of time. If there are ${timeVariant} of inactivity left, it will switch to invitation only.`,
        'If you do not wish to move to invitation only, you must log into Misskey and update your last active date and time.',
        '',
        '---------------',
        '',
        'To モデレーター各位',
        '',
        `モデレーターが一定期間活動していないようです。あと${timeVariantJa}活動していない状態が続くと招待制に切り替わります。`,
        '招待制に切り替わることを望まない場合は、Misskeyにログインして最終アクティブ日時を更新してください。',
        ''
    ];
    const html = message.join('<br>');
    const text = message.join('\n');
    return {
        subject,
        html,
        text
    };
}
function generateInvitationOnlyChangedMail() {
    const subject = 'Change to Invitation-Only / 招待制に変更されました';
    const message = [
        'To Moderators,',
        '',
        `Changed to invitation only because no moderator activity was detected for ${MODERATOR_INACTIVITY_LIMIT_DAYS} days.`,
        'To cancel the invitation only, you need to access the control panel.',
        '',
        '---------------',
        '',
        'To モデレーター各位',
        '',
        `モデレーターの活動が${MODERATOR_INACTIVITY_LIMIT_DAYS}日間検出されなかったため、招待制に変更されました。`,
        '招待制を解除するには、コントロールパネルにアクセスする必要があります。',
        ''
    ];
    const html = message.join('<br>');
    const text = message.join('\n');
    return {
        subject,
        html,
        text
    };
}
export class CheckModeratorsActivityProcessorService {
    userProfilesRepository;
    metaService;
    roleService;
    emailService;
    announcementService;
    systemWebhookService;
    queueLoggerService;
    logger;
    constructor(userProfilesRepository, metaService, roleService, emailService, announcementService, systemWebhookService, queueLoggerService){
        this.userProfilesRepository = userProfilesRepository;
        this.metaService = metaService;
        this.roleService = roleService;
        this.emailService = emailService;
        this.announcementService = announcementService;
        this.systemWebhookService = systemWebhookService;
        this.queueLoggerService = queueLoggerService;
        this.logger = this.queueLoggerService.logger.createSubLogger('check-moderators-activity');
    }
    async process() {
        this.logger.info('start.');
        const meta = await this.metaService.fetch(false);
        if (!meta.disableRegistration) {
            await this.processImpl();
        } else {
            this.logger.info('is already invitation only.');
        }
        this.logger.succ('finish.');
    }
    async processImpl() {
        const evaluateResult = await this.evaluateModeratorsInactiveDays();
        if (evaluateResult.isModeratorsInactive) {
            this.logger.warn(`The moderator has been inactive for ${MODERATOR_INACTIVITY_LIMIT_DAYS} days. We will move to invitation only.`);
            await this.changeToInvitationOnly();
            await this.notifyChangeToInvitationOnly();
        } else {
            const remainingTime = evaluateResult.remainingTime;
            if (remainingTime.asDays <= MODERATOR_INACTIVITY_WARNING_REMAINING_DAYS) {
                const timeVariant = remainingTime.asDays === 0 ? `${remainingTime.asHours} hours` : `${remainingTime.asDays} days`;
                this.logger.warn(`A moderator has been inactive for a period of time. If you are inactive for an additional ${timeVariant}, it will switch to invitation only.`);
                if (remainingTime.asHours % MODERATOR_INACTIVITY_WARNING_NOTIFY_INTERVAL_HOURS === 0) {
                    // ジョブの実行頻度と同等だと通知が多すぎるため期限から6時間ごとに通知する
                    // つまり、のこり2日を切ったら6時間ごとに通知が送られる
                    await this.notifyInactiveModeratorsWarning(remainingTime);
                }
            }
        }
    }
    /**
	 * モデレーターが不在であるかどうかを確認する。trueの場合はモデレーターが不在である。
	 * isModerator, isAdministrator, isRootのいずれかがtrueのユーザを対象に、
	 * {@link MiUser.lastActiveDate}の値が実行日時の{@link MODERATOR_INACTIVITY_LIMIT_DAYS}日前よりも古いユーザがいるかどうかを確認する。
	 * {@link MiUser.lastActiveDate}がnullの場合は、そのユーザは確認の対象外とする。
	 *
	 * -----
	 *
	 * ### サンプルパターン
	 * - 実行日時: 2022-01-30 12:00:00
	 * - 判定基準: 2022-01-23 12:00:00（実行日時の{@link MODERATOR_INACTIVITY_LIMIT_DAYS}日前）
	 *
	 * #### パターン①
	 * - モデレータA: lastActiveDate = 2022-01-20 00:00:00 ※アウト
	 * - モデレータB: lastActiveDate = 2022-01-23 12:00:00 ※セーフ（判定基準と同値なのでギリギリ残り0日）
	 * - モデレータC: lastActiveDate = 2022-01-23 11:59:59 ※アウト（残り-1日）
	 * - モデレータD: lastActiveDate = null
	 *
	 * この場合、モデレータBのアクティビティのみ判定基準日よりも古くないため、モデレーターが在席と判断される。
	 *
	 * #### パターン②
	 * - モデレータA: lastActiveDate = 2022-01-20 00:00:00 ※アウト
	 * - モデレータB: lastActiveDate = 2022-01-22 12:00:00 ※アウト（残り-1日）
	 * - モデレータC: lastActiveDate = 2022-01-23 11:59:59 ※アウト（残り-1日）
	 * - モデレータD: lastActiveDate = null
	 *
	 * この場合、モデレータA, B, Cのアクティビティは判定基準日よりも古いため、モデレーターが不在と判断される。
	 */ async evaluateModeratorsInactiveDays() {
        const today = new Date();
        const inactivePeriod = new Date(today);
        inactivePeriod.setDate(today.getDate() - MODERATOR_INACTIVITY_LIMIT_DAYS);
        const moderators = await this.fetchModerators().then((it)=>it.filter((it)=>it.lastActiveDate != null));
        const inactiveModerators = moderators// eslint-disable-next-line @typescript-eslint/no-non-null-assertion
        .filter((it)=>it.lastActiveDate.getTime() < inactivePeriod.getTime());
        // 残りの猶予を示したいので、最終アクティブ日時が一番若いモデレータの日数を基準に猶予を計算する
        // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
        const newestLastActiveDate = new Date(Math.max(...moderators.map((it)=>it.lastActiveDate.getTime())));
        const remainingTime = newestLastActiveDate.getTime() - inactivePeriod.getTime();
        const remainingTimeAsDays = Math.floor(remainingTime / ONE_DAY_MILLI_SEC);
        const remainingTimeAsHours = Math.floor(remainingTime / ONE_HOUR_MILLI_SEC);
        return {
            isModeratorsInactive: inactiveModerators.length === moderators.length,
            inactiveModerators,
            remainingTime: {
                time: remainingTime,
                asHours: remainingTimeAsHours,
                asDays: remainingTimeAsDays
            }
        };
    }
    async changeToInvitationOnly() {
        await this.metaService.update({
            disableRegistration: true
        });
    }
    async notifyInactiveModeratorsWarning(remainingTime) {
        // -- モデレータへのメール送信
        const moderators = await this.fetchModerators();
        const moderatorProfiles = await this.userProfilesRepository.findBy({
            userId: In(moderators.map((it)=>it.id))
        }).then((it)=>new Map(it.map((it)=>[
                    it.userId,
                    it
                ])));
        const mail = generateModeratorInactivityMail(remainingTime);
        for (const moderator of moderators){
            const profile = moderatorProfiles.get(moderator.id);
            if (profile && profile.email && profile.emailVerified) {
                this.emailService.sendEmail(profile.email, mail.subject, mail.html, mail.text);
            }
        }
        // -- SystemWebhook
        return this.systemWebhookService.enqueueSystemWebhook('inactiveModeratorsWarning', {
            remainingTime: remainingTime
        });
    }
    async notifyChangeToInvitationOnly() {
        // -- モデレータへのメールとお知らせ（個人向け）送信
        const moderators = await this.fetchModerators();
        const moderatorProfiles = await this.userProfilesRepository.findBy({
            userId: In(moderators.map((it)=>it.id))
        }).then((it)=>new Map(it.map((it)=>[
                    it.userId,
                    it
                ])));
        const mail = generateInvitationOnlyChangedMail();
        for (const moderator of moderators){
            this.announcementService.create({
                title: mail.subject,
                text: mail.text,
                forExistingUsers: true,
                needConfirmationToRead: true,
                userId: moderator.id
            });
            const profile = moderatorProfiles.get(moderator.id);
            if (profile && profile.email && profile.emailVerified) {
                this.emailService.sendEmail(profile.email, mail.subject, mail.html, mail.text);
            }
        }
        // -- SystemWebhook
        return this.systemWebhookService.enqueueSystemWebhook('inactiveModeratorsInvitationOnlyChanged', {});
    }
    async fetchModerators() {
        // TODO: モデレーター以外にも特別な権限を持つユーザーがいる場合は考慮する
        return this.roleService.getModerators({
            includeAdmins: true,
            includeRoot: true,
            excludeExpire: true
        });
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", []),
    _ts_metadata("design:returntype", Promise)
], CheckModeratorsActivityProcessorService.prototype, "process", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", []),
    _ts_metadata("design:returntype", Promise)
], CheckModeratorsActivityProcessorService.prototype, "processImpl", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", []),
    _ts_metadata("design:returntype", Promise)
], CheckModeratorsActivityProcessorService.prototype, "evaluateModeratorsInactiveDays", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", []),
    _ts_metadata("design:returntype", Promise)
], CheckModeratorsActivityProcessorService.prototype, "changeToInvitationOnly", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof ModeratorInactivityRemainingTime === "undefined" ? Object : ModeratorInactivityRemainingTime
    ]),
    _ts_metadata("design:returntype", Promise)
], CheckModeratorsActivityProcessorService.prototype, "notifyInactiveModeratorsWarning", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", []),
    _ts_metadata("design:returntype", Promise)
], CheckModeratorsActivityProcessorService.prototype, "notifyChangeToInvitationOnly", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", []),
    _ts_metadata("design:returntype", Promise)
], CheckModeratorsActivityProcessorService.prototype, "fetchModerators", null);
CheckModeratorsActivityProcessorService = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.userProfilesRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof UserProfilesRepository === "undefined" ? Object : UserProfilesRepository,
        typeof MetaService === "undefined" ? Object : MetaService,
        typeof RoleService === "undefined" ? Object : RoleService,
        typeof EmailService === "undefined" ? Object : EmailService,
        typeof AnnouncementService === "undefined" ? Object : AnnouncementService,
        typeof SystemWebhookService === "undefined" ? Object : SystemWebhookService,
        typeof QueueLoggerService === "undefined" ? Object : QueueLoggerService
    ])
], CheckModeratorsActivityProcessorService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uL3NyYy9xdWV1ZS9wcm9jZXNzb3JzL0NoZWNrTW9kZXJhdG9yc0FjdGl2aXR5UHJvY2Vzc29yU2VydmljZS50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0LCBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHsgSW4gfSBmcm9tICd0eXBlb3JtJztcbmltcG9ydCB0eXBlIExvZ2dlciBmcm9tICdAL2xvZ2dlci5qcyc7XG5pbXBvcnQgeyBiaW5kVGhpcyB9IGZyb20gJ0AvZGVjb3JhdG9ycy5qcyc7XG5pbXBvcnQgeyBNZXRhU2VydmljZSB9IGZyb20gJ0AvY29yZS9NZXRhU2VydmljZS5qcyc7XG5pbXBvcnQgeyBSb2xlU2VydmljZSB9IGZyb20gJ0AvY29yZS9Sb2xlU2VydmljZS5qcyc7XG5pbXBvcnQgeyBFbWFpbFNlcnZpY2UgfSBmcm9tICdAL2NvcmUvRW1haWxTZXJ2aWNlLmpzJztcbmltcG9ydCB7IE1pVXNlciwgdHlwZSBVc2VyUHJvZmlsZXNSZXBvc2l0b3J5IH0gZnJvbSAnQC9tb2RlbHMvXy5qcyc7XG5pbXBvcnQgeyBESSB9IGZyb20gJ0AvZGktc3ltYm9scy5qcyc7XG5pbXBvcnQgeyBTeXN0ZW1XZWJob29rU2VydmljZSB9IGZyb20gJ0AvY29yZS9TeXN0ZW1XZWJob29rU2VydmljZS5qcyc7XG5pbXBvcnQgeyBBbm5vdW5jZW1lbnRTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL0Fubm91bmNlbWVudFNlcnZpY2UuanMnO1xuaW1wb3J0IHsgUXVldWVMb2dnZXJTZXJ2aWNlIH0gZnJvbSAnLi4vUXVldWVMb2dnZXJTZXJ2aWNlLmpzJztcblxuLy8g44Oi44OH44Os44O844K/44O844GM5LiN5Zyo44Go5Yik5pat44GZ44KL5pel5LuY44Gu6Za+5YCkXG5jb25zdCBNT0RFUkFUT1JfSU5BQ1RJVklUWV9MSU1JVF9EQVlTID0gNztcbi8vIOitpuWRiumAmuefpeOChOODreOCsOWHuuWKm+OCkuihjOOBhuaui+aXpeaVsOOBrumWvuWApFxuY29uc3QgTU9ERVJBVE9SX0lOQUNUSVZJVFlfV0FSTklOR19SRU1BSU5JTkdfREFZUyA9IDI7XG4vLyDmnJ/pmZDjgYvjgok25pmC6ZaT44GU44Go44Gr6YCa55+l44KS6KGM44GGXG5jb25zdCBNT0RFUkFUT1JfSU5BQ1RJVklUWV9XQVJOSU5HX05PVElGWV9JTlRFUlZBTF9IT1VSUyA9IDY7XG5jb25zdCBPTkVfSE9VUl9NSUxMSV9TRUMgPSAxMDAwICogNjAgKiA2MDtcbmNvbnN0IE9ORV9EQVlfTUlMTElfU0VDID0gT05FX0hPVVJfTUlMTElfU0VDICogMjQ7XG5cbmV4cG9ydCB0eXBlIE1vZGVyYXRvckluYWN0aXZpdHlFdmFsdWF0aW9uUmVzdWx0ID0ge1xuXHRpc01vZGVyYXRvcnNJbmFjdGl2ZTogYm9vbGVhbjtcblx0aW5hY3RpdmVNb2RlcmF0b3JzOiBNaVVzZXJbXTtcblx0cmVtYWluaW5nVGltZTogTW9kZXJhdG9ySW5hY3Rpdml0eVJlbWFpbmluZ1RpbWU7XG59O1xuXG5leHBvcnQgdHlwZSBNb2RlcmF0b3JJbmFjdGl2aXR5UmVtYWluaW5nVGltZSA9IHtcblx0dGltZTogbnVtYmVyO1xuXHRhc0hvdXJzOiBudW1iZXI7XG5cdGFzRGF5czogbnVtYmVyO1xufTtcblxuZnVuY3Rpb24gZ2VuZXJhdGVNb2RlcmF0b3JJbmFjdGl2aXR5TWFpbChyZW1haW5pbmdUaW1lOiBNb2RlcmF0b3JJbmFjdGl2aXR5UmVtYWluaW5nVGltZSkge1xuXHRjb25zdCBzdWJqZWN0ID0gJ01vZGVyYXRvciBJbmFjdGl2aXR5IFdhcm5pbmcgLyDjg6Ljg4fjg6zjg7zjgr/jg7zkuI3lnKjjga7pgJrnn6UnO1xuXG5cdGNvbnN0IHRpbWVWYXJpYW50ID0gcmVtYWluaW5nVGltZS5hc0RheXMgPT09IDAgPyBgJHtyZW1haW5pbmdUaW1lLmFzSG91cnN9IGhvdXJzYCA6IGAke3JlbWFpbmluZ1RpbWUuYXNEYXlzfSBkYXlzYDtcblx0Y29uc3QgdGltZVZhcmlhbnRKYSA9IHJlbWFpbmluZ1RpbWUuYXNEYXlzID09PSAwID8gYCR7cmVtYWluaW5nVGltZS5hc0hvdXJzfSDmmYLplpNgIDogYCR7cmVtYWluaW5nVGltZS5hc0RheXN9IOaXpemWk2A7XG5cdGNvbnN0IG1lc3NhZ2UgPSBbXG5cdFx0J1RvIE1vZGVyYXRvcnMsJyxcblx0XHQnJyxcblx0XHRgQSBtb2RlcmF0b3IgaGFzIGJlZW4gaW5hY3RpdmUgZm9yIGEgcGVyaW9kIG9mIHRpbWUuIElmIHRoZXJlIGFyZSAke3RpbWVWYXJpYW50fSBvZiBpbmFjdGl2aXR5IGxlZnQsIGl0IHdpbGwgc3dpdGNoIHRvIGludml0YXRpb24gb25seS5gLFxuXHRcdCdJZiB5b3UgZG8gbm90IHdpc2ggdG8gbW92ZSB0byBpbnZpdGF0aW9uIG9ubHksIHlvdSBtdXN0IGxvZyBpbnRvIE1pc3NrZXkgYW5kIHVwZGF0ZSB5b3VyIGxhc3QgYWN0aXZlIGRhdGUgYW5kIHRpbWUuJyxcblx0XHQnJyxcblx0XHQnLS0tLS0tLS0tLS0tLS0tJyxcblx0XHQnJyxcblx0XHQnVG8g44Oi44OH44Os44O844K/44O85ZCE5L2NJyxcblx0XHQnJyxcblx0XHRg44Oi44OH44Os44O844K/44O844GM5LiA5a6a5pyf6ZaT5rS75YuV44GX44Gm44GE44Gq44GE44KI44GG44Gn44GZ44CC44GC44GoJHt0aW1lVmFyaWFudEphfea0u+WLleOBl+OBpuOBhOOBquOBhOeKtuaFi+OBjOe2muOBj+OBqOaLm+W+heWItuOBq+WIh+OCiuabv+OCj+OCiuOBvuOBmeOAgmAsXG5cdFx0J+aLm+W+heWItuOBq+WIh+OCiuabv+OCj+OCi+OBk+OBqOOCkuacm+OBvuOBquOBhOWgtOWQiOOBr+OAgU1pc3NrZXnjgavjg63jgrDjgqTjg7PjgZfjgabmnIDntYLjgqLjgq/jg4bjgqPjg5bml6XmmYLjgpLmm7TmlrDjgZfjgabjgY/jgaDjgZXjgYTjgIInLFxuXHRcdCcnLFxuXHRdO1xuXG5cdGNvbnN0IGh0bWwgPSBtZXNzYWdlLmpvaW4oJzxicj4nKTtcblx0Y29uc3QgdGV4dCA9IG1lc3NhZ2Uuam9pbignXFxuJyk7XG5cblx0cmV0dXJuIHtcblx0XHRzdWJqZWN0LFxuXHRcdGh0bWwsXG5cdFx0dGV4dCxcblx0fTtcbn1cblxuZnVuY3Rpb24gZ2VuZXJhdGVJbnZpdGF0aW9uT25seUNoYW5nZWRNYWlsKCkge1xuXHRjb25zdCBzdWJqZWN0ID0gJ0NoYW5nZSB0byBJbnZpdGF0aW9uLU9ubHkgLyDmi5vlvoXliLbjgavlpInmm7TjgZXjgozjgb7jgZfjgZ8nO1xuXG5cdGNvbnN0IG1lc3NhZ2UgPSBbXG5cdFx0J1RvIE1vZGVyYXRvcnMsJyxcblx0XHQnJyxcblx0XHRgQ2hhbmdlZCB0byBpbnZpdGF0aW9uIG9ubHkgYmVjYXVzZSBubyBtb2RlcmF0b3IgYWN0aXZpdHkgd2FzIGRldGVjdGVkIGZvciAke01PREVSQVRPUl9JTkFDVElWSVRZX0xJTUlUX0RBWVN9IGRheXMuYCxcblx0XHQnVG8gY2FuY2VsIHRoZSBpbnZpdGF0aW9uIG9ubHksIHlvdSBuZWVkIHRvIGFjY2VzcyB0aGUgY29udHJvbCBwYW5lbC4nLFxuXHRcdCcnLFxuXHRcdCctLS0tLS0tLS0tLS0tLS0nLFxuXHRcdCcnLFxuXHRcdCdUbyDjg6Ljg4fjg6zjg7zjgr/jg7zlkITkvY0nLFxuXHRcdCcnLFxuXHRcdGDjg6Ljg4fjg6zjg7zjgr/jg7zjga7mtLvli5XjgYwke01PREVSQVRPUl9JTkFDVElWSVRZX0xJTUlUX0RBWVN95pel6ZaT5qSc5Ye644GV44KM44Gq44GL44Gj44Gf44Gf44KB44CB5oub5b6F5Yi244Gr5aSJ5pu044GV44KM44G+44GX44Gf44CCYCxcblx0XHQn5oub5b6F5Yi244KS6Kej6Zmk44GZ44KL44Gr44Gv44CB44Kz44Oz44OI44Ot44O844Or44OR44ON44Or44Gr44Ki44Kv44K744K544GZ44KL5b+F6KaB44GM44GC44KK44G+44GZ44CCJyxcblx0XHQnJyxcblx0XTtcblxuXHRjb25zdCBodG1sID0gbWVzc2FnZS5qb2luKCc8YnI+Jyk7XG5cdGNvbnN0IHRleHQgPSBtZXNzYWdlLmpvaW4oJ1xcbicpO1xuXG5cdHJldHVybiB7XG5cdFx0c3ViamVjdCxcblx0XHRodG1sLFxuXHRcdHRleHQsXG5cdH07XG59XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBjbGFzcyBDaGVja01vZGVyYXRvcnNBY3Rpdml0eVByb2Nlc3NvclNlcnZpY2Uge1xuXHRwcml2YXRlIGxvZ2dlcjogTG9nZ2VyO1xuXG5cdGNvbnN0cnVjdG9yKFxuXHRcdEBJbmplY3QoREkudXNlclByb2ZpbGVzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIHVzZXJQcm9maWxlc1JlcG9zaXRvcnk6IFVzZXJQcm9maWxlc1JlcG9zaXRvcnksXG5cdFx0cHJpdmF0ZSBtZXRhU2VydmljZTogTWV0YVNlcnZpY2UsXG5cdFx0cHJpdmF0ZSByb2xlU2VydmljZTogUm9sZVNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBlbWFpbFNlcnZpY2U6IEVtYWlsU2VydmljZSxcblx0XHRwcml2YXRlIGFubm91bmNlbWVudFNlcnZpY2U6IEFubm91bmNlbWVudFNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBzeXN0ZW1XZWJob29rU2VydmljZTogU3lzdGVtV2ViaG9va1NlcnZpY2UsXG5cdFx0cHJpdmF0ZSBxdWV1ZUxvZ2dlclNlcnZpY2U6IFF1ZXVlTG9nZ2VyU2VydmljZSxcblx0KSB7XG5cdFx0dGhpcy5sb2dnZXIgPSB0aGlzLnF1ZXVlTG9nZ2VyU2VydmljZS5sb2dnZXIuY3JlYXRlU3ViTG9nZ2VyKCdjaGVjay1tb2RlcmF0b3JzLWFjdGl2aXR5Jyk7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIHByb2Nlc3MoKTogUHJvbWlzZTx2b2lkPiB7XG5cdFx0dGhpcy5sb2dnZXIuaW5mbygnc3RhcnQuJyk7XG5cblx0XHRjb25zdCBtZXRhID0gYXdhaXQgdGhpcy5tZXRhU2VydmljZS5mZXRjaChmYWxzZSk7XG5cdFx0aWYgKCFtZXRhLmRpc2FibGVSZWdpc3RyYXRpb24pIHtcblx0XHRcdGF3YWl0IHRoaXMucHJvY2Vzc0ltcGwoKTtcblx0XHR9IGVsc2Uge1xuXHRcdFx0dGhpcy5sb2dnZXIuaW5mbygnaXMgYWxyZWFkeSBpbnZpdGF0aW9uIG9ubHkuJyk7XG5cdFx0fVxuXG5cdFx0dGhpcy5sb2dnZXIuc3VjYygnZmluaXNoLicpO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHByaXZhdGUgYXN5bmMgcHJvY2Vzc0ltcGwoKSB7XG5cdFx0Y29uc3QgZXZhbHVhdGVSZXN1bHQgPSBhd2FpdCB0aGlzLmV2YWx1YXRlTW9kZXJhdG9yc0luYWN0aXZlRGF5cygpO1xuXHRcdGlmIChldmFsdWF0ZVJlc3VsdC5pc01vZGVyYXRvcnNJbmFjdGl2ZSkge1xuXHRcdFx0dGhpcy5sb2dnZXIud2FybihgVGhlIG1vZGVyYXRvciBoYXMgYmVlbiBpbmFjdGl2ZSBmb3IgJHtNT0RFUkFUT1JfSU5BQ1RJVklUWV9MSU1JVF9EQVlTfSBkYXlzLiBXZSB3aWxsIG1vdmUgdG8gaW52aXRhdGlvbiBvbmx5LmApO1xuXG5cdFx0XHRhd2FpdCB0aGlzLmNoYW5nZVRvSW52aXRhdGlvbk9ubHkoKTtcblx0XHRcdGF3YWl0IHRoaXMubm90aWZ5Q2hhbmdlVG9JbnZpdGF0aW9uT25seSgpO1xuXHRcdH0gZWxzZSB7XG5cdFx0XHRjb25zdCByZW1haW5pbmdUaW1lID0gZXZhbHVhdGVSZXN1bHQucmVtYWluaW5nVGltZTtcblx0XHRcdGlmIChyZW1haW5pbmdUaW1lLmFzRGF5cyA8PSBNT0RFUkFUT1JfSU5BQ1RJVklUWV9XQVJOSU5HX1JFTUFJTklOR19EQVlTKSB7XG5cdFx0XHRcdGNvbnN0IHRpbWVWYXJpYW50ID0gcmVtYWluaW5nVGltZS5hc0RheXMgPT09IDAgPyBgJHtyZW1haW5pbmdUaW1lLmFzSG91cnN9IGhvdXJzYCA6IGAke3JlbWFpbmluZ1RpbWUuYXNEYXlzfSBkYXlzYDtcblx0XHRcdFx0dGhpcy5sb2dnZXIud2FybihgQSBtb2RlcmF0b3IgaGFzIGJlZW4gaW5hY3RpdmUgZm9yIGEgcGVyaW9kIG9mIHRpbWUuIElmIHlvdSBhcmUgaW5hY3RpdmUgZm9yIGFuIGFkZGl0aW9uYWwgJHt0aW1lVmFyaWFudH0sIGl0IHdpbGwgc3dpdGNoIHRvIGludml0YXRpb24gb25seS5gKTtcblxuXHRcdFx0XHRpZiAocmVtYWluaW5nVGltZS5hc0hvdXJzICUgTU9ERVJBVE9SX0lOQUNUSVZJVFlfV0FSTklOR19OT1RJRllfSU5URVJWQUxfSE9VUlMgPT09IDApIHtcblx0XHRcdFx0XHQvLyDjgrjjg6fjg5bjga7lrp/ooYzpoLvluqbjgajlkIznrYnjgaDjgajpgJrnn6XjgYzlpJrjgZnjgY7jgovjgZ/jgoHmnJ/pmZDjgYvjgok25pmC6ZaT44GU44Go44Gr6YCa55+l44GZ44KLXG5cdFx0XHRcdFx0Ly8g44Gk44G+44KK44CB44Gu44GT44KKMuaXpeOCkuWIh+OBo+OBn+OCiTbmmYLplpPjgZTjgajjgavpgJrnn6XjgYzpgIHjgonjgozjgotcblx0XHRcdFx0XHRhd2FpdCB0aGlzLm5vdGlmeUluYWN0aXZlTW9kZXJhdG9yc1dhcm5pbmcocmVtYWluaW5nVGltZSk7XG5cdFx0XHRcdH1cblx0XHRcdH1cblx0XHR9XG5cdH1cblxuXHQvKipcblx0ICog44Oi44OH44Os44O844K/44O844GM5LiN5Zyo44Gn44GC44KL44GL44Gp44GG44GL44KS56K66KqN44GZ44KL44CCdHJ1ZeOBruWgtOWQiOOBr+ODouODh+ODrOODvOOCv+ODvOOBjOS4jeWcqOOBp+OBguOCi+OAglxuXHQgKiBpc01vZGVyYXRvciwgaXNBZG1pbmlzdHJhdG9yLCBpc1Jvb3Tjga7jgYTjgZrjgozjgYvjgYx0cnVl44Gu44Om44O844K244KS5a++6LGh44Gr44CBXG5cdCAqIHtAbGluayBNaVVzZXIubGFzdEFjdGl2ZURhdGV944Gu5YCk44GM5a6f6KGM5pel5pmC44Gue0BsaW5rIE1PREVSQVRPUl9JTkFDVElWSVRZX0xJTUlUX0RBWVN95pel5YmN44KI44KK44KC5Y+k44GE44Om44O844K244GM44GE44KL44GL44Gp44GG44GL44KS56K66KqN44GZ44KL44CCXG5cdCAqIHtAbGluayBNaVVzZXIubGFzdEFjdGl2ZURhdGV944GMbnVsbOOBruWgtOWQiOOBr+OAgeOBneOBruODpuODvOOCtuOBr+eiuuiqjeOBruWvvuixoeWkluOBqOOBmeOCi+OAglxuXHQgKlxuXHQgKiAtLS0tLVxuXHQgKlxuXHQgKiAjIyMg44K144Oz44OX44Or44OR44K/44O844OzXG5cdCAqIC0g5a6f6KGM5pel5pmCOiAyMDIyLTAxLTMwIDEyOjAwOjAwXG5cdCAqIC0g5Yik5a6a5Z+65rqWOiAyMDIyLTAxLTIzIDEyOjAwOjAw77yI5a6f6KGM5pel5pmC44Gue0BsaW5rIE1PREVSQVRPUl9JTkFDVElWSVRZX0xJTUlUX0RBWVN95pel5YmN77yJXG5cdCAqXG5cdCAqICMjIyMg44OR44K/44O844Oz4pGgXG5cdCAqIC0g44Oi44OH44Os44O844K/QTogbGFzdEFjdGl2ZURhdGUgPSAyMDIyLTAxLTIwIDAwOjAwOjAwIOKAu+OCouOCpuODiFxuXHQgKiAtIOODouODh+ODrOODvOOCv0I6IGxhc3RBY3RpdmVEYXRlID0gMjAyMi0wMS0yMyAxMjowMDowMCDigLvjgrvjg7zjg5XvvIjliKTlrprln7rmupbjgajlkIzlgKTjgarjga7jgafjgq7jg6rjgq7jg6rmrovjgoow5pel77yJXG5cdCAqIC0g44Oi44OH44Os44O844K/QzogbGFzdEFjdGl2ZURhdGUgPSAyMDIyLTAxLTIzIDExOjU5OjU5IOKAu+OCouOCpuODiO+8iOaui+OCii0x5pel77yJXG5cdCAqIC0g44Oi44OH44Os44O844K/RDogbGFzdEFjdGl2ZURhdGUgPSBudWxsXG5cdCAqXG5cdCAqIOOBk+OBruWgtOWQiOOAgeODouODh+ODrOODvOOCv0Ljga7jgqLjgq/jg4bjgqPjg5Pjg4bjgqPjga7jgb/liKTlrprln7rmupbml6XjgojjgorjgoLlj6TjgY/jgarjgYTjgZ/jgoHjgIHjg6Ljg4fjg6zjg7zjgr/jg7zjgYzlnKjluK3jgajliKTmlq3jgZXjgozjgovjgIJcblx0ICpcblx0ICogIyMjIyDjg5Hjgr/jg7zjg7PikaFcblx0ICogLSDjg6Ljg4fjg6zjg7zjgr9BOiBsYXN0QWN0aXZlRGF0ZSA9IDIwMjItMDEtMjAgMDA6MDA6MDAg4oC744Ki44Km44OIXG5cdCAqIC0g44Oi44OH44Os44O844K/QjogbGFzdEFjdGl2ZURhdGUgPSAyMDIyLTAxLTIyIDEyOjAwOjAwIOKAu+OCouOCpuODiO+8iOaui+OCii0x5pel77yJXG5cdCAqIC0g44Oi44OH44Os44O844K/QzogbGFzdEFjdGl2ZURhdGUgPSAyMDIyLTAxLTIzIDExOjU5OjU5IOKAu+OCouOCpuODiO+8iOaui+OCii0x5pel77yJXG5cdCAqIC0g44Oi44OH44Os44O844K/RDogbGFzdEFjdGl2ZURhdGUgPSBudWxsXG5cdCAqXG5cdCAqIOOBk+OBruWgtOWQiOOAgeODouODh+ODrOODvOOCv0EsIEIsIEPjga7jgqLjgq/jg4bjgqPjg5Pjg4bjgqPjga/liKTlrprln7rmupbml6XjgojjgorjgoLlj6TjgYTjgZ/jgoHjgIHjg6Ljg4fjg6zjg7zjgr/jg7zjgYzkuI3lnKjjgajliKTmlq3jgZXjgozjgovjgIJcblx0ICovXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgZXZhbHVhdGVNb2RlcmF0b3JzSW5hY3RpdmVEYXlzKCk6IFByb21pc2U8TW9kZXJhdG9ySW5hY3Rpdml0eUV2YWx1YXRpb25SZXN1bHQ+IHtcblx0XHRjb25zdCB0b2RheSA9IG5ldyBEYXRlKCk7XG5cdFx0Y29uc3QgaW5hY3RpdmVQZXJpb2QgPSBuZXcgRGF0ZSh0b2RheSk7XG5cdFx0aW5hY3RpdmVQZXJpb2Quc2V0RGF0ZSh0b2RheS5nZXREYXRlKCkgLSBNT0RFUkFUT1JfSU5BQ1RJVklUWV9MSU1JVF9EQVlTKTtcblxuXHRcdGNvbnN0IG1vZGVyYXRvcnMgPSBhd2FpdCB0aGlzLmZldGNoTW9kZXJhdG9ycygpXG5cdFx0XHQudGhlbihpdCA9PiBpdC5maWx0ZXIoaXQgPT4gaXQubGFzdEFjdGl2ZURhdGUgIT0gbnVsbCkpO1xuXHRcdGNvbnN0IGluYWN0aXZlTW9kZXJhdG9ycyA9IG1vZGVyYXRvcnNcblx0XHRcdC8vIGVzbGludC1kaXNhYmxlLW5leHQtbGluZSBAdHlwZXNjcmlwdC1lc2xpbnQvbm8tbm9uLW51bGwtYXNzZXJ0aW9uXG5cdFx0XHQuZmlsdGVyKGl0ID0+IGl0Lmxhc3RBY3RpdmVEYXRlIS5nZXRUaW1lKCkgPCBpbmFjdGl2ZVBlcmlvZC5nZXRUaW1lKCkpO1xuXG5cdFx0Ly8g5q6L44KK44Gu54y25LqI44KS56S644GX44Gf44GE44Gu44Gn44CB5pyA57WC44Ki44Kv44OG44Kj44OW5pel5pmC44GM5LiA55Wq6Iul44GE44Oi44OH44Os44O844K/44Gu5pel5pWw44KS5Z+65rqW44Gr54y25LqI44KS6KiI566X44GZ44KLXG5cdFx0Ly8gZXNsaW50LWRpc2FibGUtbmV4dC1saW5lIEB0eXBlc2NyaXB0LWVzbGludC9uby1ub24tbnVsbC1hc3NlcnRpb25cblx0XHRjb25zdCBuZXdlc3RMYXN0QWN0aXZlRGF0ZSA9IG5ldyBEYXRlKE1hdGgubWF4KC4uLm1vZGVyYXRvcnMubWFwKGl0ID0+IGl0Lmxhc3RBY3RpdmVEYXRlIS5nZXRUaW1lKCkpKSk7XG5cdFx0Y29uc3QgcmVtYWluaW5nVGltZSA9IG5ld2VzdExhc3RBY3RpdmVEYXRlLmdldFRpbWUoKSAtIGluYWN0aXZlUGVyaW9kLmdldFRpbWUoKTtcblx0XHRjb25zdCByZW1haW5pbmdUaW1lQXNEYXlzID0gTWF0aC5mbG9vcihyZW1haW5pbmdUaW1lIC8gT05FX0RBWV9NSUxMSV9TRUMpO1xuXHRcdGNvbnN0IHJlbWFpbmluZ1RpbWVBc0hvdXJzID0gTWF0aC5mbG9vcigocmVtYWluaW5nVGltZSAvIE9ORV9IT1VSX01JTExJX1NFQykpO1xuXG5cdFx0cmV0dXJuIHtcblx0XHRcdGlzTW9kZXJhdG9yc0luYWN0aXZlOiBpbmFjdGl2ZU1vZGVyYXRvcnMubGVuZ3RoID09PSBtb2RlcmF0b3JzLmxlbmd0aCxcblx0XHRcdGluYWN0aXZlTW9kZXJhdG9ycyxcblx0XHRcdHJlbWFpbmluZ1RpbWU6IHtcblx0XHRcdFx0dGltZTogcmVtYWluaW5nVGltZSxcblx0XHRcdFx0YXNIb3VyczogcmVtYWluaW5nVGltZUFzSG91cnMsXG5cdFx0XHRcdGFzRGF5czogcmVtYWluaW5nVGltZUFzRGF5cyxcblx0XHRcdH0sXG5cdFx0fTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwcml2YXRlIGFzeW5jIGNoYW5nZVRvSW52aXRhdGlvbk9ubHkoKSB7XG5cdFx0YXdhaXQgdGhpcy5tZXRhU2VydmljZS51cGRhdGUoeyBkaXNhYmxlUmVnaXN0cmF0aW9uOiB0cnVlIH0pO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyBub3RpZnlJbmFjdGl2ZU1vZGVyYXRvcnNXYXJuaW5nKHJlbWFpbmluZ1RpbWU6IE1vZGVyYXRvckluYWN0aXZpdHlSZW1haW5pbmdUaW1lKSB7XG5cdFx0Ly8gLS0g44Oi44OH44Os44O844K/44G444Gu44Oh44O844Or6YCB5L+hXG5cblx0XHRjb25zdCBtb2RlcmF0b3JzID0gYXdhaXQgdGhpcy5mZXRjaE1vZGVyYXRvcnMoKTtcblx0XHRjb25zdCBtb2RlcmF0b3JQcm9maWxlcyA9IGF3YWl0IHRoaXMudXNlclByb2ZpbGVzUmVwb3NpdG9yeVxuXHRcdFx0LmZpbmRCeSh7IHVzZXJJZDogSW4obW9kZXJhdG9ycy5tYXAoaXQgPT4gaXQuaWQpKSB9KVxuXHRcdFx0LnRoZW4oaXQgPT4gbmV3IE1hcChpdC5tYXAoaXQgPT4gW2l0LnVzZXJJZCwgaXRdKSkpO1xuXG5cdFx0Y29uc3QgbWFpbCA9IGdlbmVyYXRlTW9kZXJhdG9ySW5hY3Rpdml0eU1haWwocmVtYWluaW5nVGltZSk7XG5cdFx0Zm9yIChjb25zdCBtb2RlcmF0b3Igb2YgbW9kZXJhdG9ycykge1xuXHRcdFx0Y29uc3QgcHJvZmlsZSA9IG1vZGVyYXRvclByb2ZpbGVzLmdldChtb2RlcmF0b3IuaWQpO1xuXHRcdFx0aWYgKHByb2ZpbGUgJiYgcHJvZmlsZS5lbWFpbCAmJiBwcm9maWxlLmVtYWlsVmVyaWZpZWQpIHtcblx0XHRcdFx0dGhpcy5lbWFpbFNlcnZpY2Uuc2VuZEVtYWlsKHByb2ZpbGUuZW1haWwsIG1haWwuc3ViamVjdCwgbWFpbC5odG1sLCBtYWlsLnRleHQpO1xuXHRcdFx0fVxuXHRcdH1cblxuXHRcdC8vIC0tIFN5c3RlbVdlYmhvb2tcblxuXHRcdHJldHVybiB0aGlzLnN5c3RlbVdlYmhvb2tTZXJ2aWNlLmVucXVldWVTeXN0ZW1XZWJob29rKFxuXHRcdFx0J2luYWN0aXZlTW9kZXJhdG9yc1dhcm5pbmcnLFxuXHRcdFx0eyByZW1haW5pbmdUaW1lOiByZW1haW5pbmdUaW1lIH0sXG5cdFx0KTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgbm90aWZ5Q2hhbmdlVG9JbnZpdGF0aW9uT25seSgpIHtcblx0XHQvLyAtLSDjg6Ljg4fjg6zjg7zjgr/jgbjjga7jg6Hjg7zjg6vjgajjgYrnn6XjgonjgZvvvIjlgIvkurrlkJHjgZHvvInpgIHkv6FcblxuXHRcdGNvbnN0IG1vZGVyYXRvcnMgPSBhd2FpdCB0aGlzLmZldGNoTW9kZXJhdG9ycygpO1xuXHRcdGNvbnN0IG1vZGVyYXRvclByb2ZpbGVzID0gYXdhaXQgdGhpcy51c2VyUHJvZmlsZXNSZXBvc2l0b3J5XG5cdFx0XHQuZmluZEJ5KHsgdXNlcklkOiBJbihtb2RlcmF0b3JzLm1hcChpdCA9PiBpdC5pZCkpIH0pXG5cdFx0XHQudGhlbihpdCA9PiBuZXcgTWFwKGl0Lm1hcChpdCA9PiBbaXQudXNlcklkLCBpdF0pKSk7XG5cblx0XHRjb25zdCBtYWlsID0gZ2VuZXJhdGVJbnZpdGF0aW9uT25seUNoYW5nZWRNYWlsKCk7XG5cdFx0Zm9yIChjb25zdCBtb2RlcmF0b3Igb2YgbW9kZXJhdG9ycykge1xuXHRcdFx0dGhpcy5hbm5vdW5jZW1lbnRTZXJ2aWNlLmNyZWF0ZSh7XG5cdFx0XHRcdHRpdGxlOiBtYWlsLnN1YmplY3QsXG5cdFx0XHRcdHRleHQ6IG1haWwudGV4dCxcblx0XHRcdFx0Zm9yRXhpc3RpbmdVc2VyczogdHJ1ZSxcblx0XHRcdFx0bmVlZENvbmZpcm1hdGlvblRvUmVhZDogdHJ1ZSxcblx0XHRcdFx0dXNlcklkOiBtb2RlcmF0b3IuaWQsXG5cdFx0XHR9KTtcblxuXHRcdFx0Y29uc3QgcHJvZmlsZSA9IG1vZGVyYXRvclByb2ZpbGVzLmdldChtb2RlcmF0b3IuaWQpO1xuXHRcdFx0aWYgKHByb2ZpbGUgJiYgcHJvZmlsZS5lbWFpbCAmJiBwcm9maWxlLmVtYWlsVmVyaWZpZWQpIHtcblx0XHRcdFx0dGhpcy5lbWFpbFNlcnZpY2Uuc2VuZEVtYWlsKHByb2ZpbGUuZW1haWwsIG1haWwuc3ViamVjdCwgbWFpbC5odG1sLCBtYWlsLnRleHQpO1xuXHRcdFx0fVxuXHRcdH1cblxuXHRcdC8vIC0tIFN5c3RlbVdlYmhvb2tcblxuXHRcdHJldHVybiB0aGlzLnN5c3RlbVdlYmhvb2tTZXJ2aWNlLmVucXVldWVTeXN0ZW1XZWJob29rKFxuXHRcdFx0J2luYWN0aXZlTW9kZXJhdG9yc0ludml0YXRpb25Pbmx5Q2hhbmdlZCcsXG5cdFx0XHR7fSxcblx0XHQpO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHByaXZhdGUgYXN5bmMgZmV0Y2hNb2RlcmF0b3JzKCkge1xuXHRcdC8vIFRPRE86IOODouODh+ODrOODvOOCv+ODvOS7peWkluOBq+OCgueJueWIpeOBquaoqemZkOOCkuaMgeOBpOODpuODvOOCtuODvOOBjOOBhOOCi+WgtOWQiOOBr+iAg+aFruOBmeOCi1xuXHRcdHJldHVybiB0aGlzLnJvbGVTZXJ2aWNlLmdldE1vZGVyYXRvcnMoe1xuXHRcdFx0aW5jbHVkZUFkbWluczogdHJ1ZSxcblx0XHRcdGluY2x1ZGVSb290OiB0cnVlLFxuXHRcdFx0ZXhjbHVkZUV4cGlyZTogdHJ1ZSxcblx0XHR9KTtcblx0fVxufVxuIl0sIm5hbWVzIjpbIkluamVjdCIsIkluamVjdGFibGUiLCJJbiIsImJpbmRUaGlzIiwiTWV0YVNlcnZpY2UiLCJSb2xlU2VydmljZSIsIkVtYWlsU2VydmljZSIsIkRJIiwiU3lzdGVtV2ViaG9va1NlcnZpY2UiLCJBbm5vdW5jZW1lbnRTZXJ2aWNlIiwiUXVldWVMb2dnZXJTZXJ2aWNlIiwiTU9ERVJBVE9SX0lOQUNUSVZJVFlfTElNSVRfREFZUyIsIk1PREVSQVRPUl9JTkFDVElWSVRZX1dBUk5JTkdfUkVNQUlOSU5HX0RBWVMiLCJNT0RFUkFUT1JfSU5BQ1RJVklUWV9XQVJOSU5HX05PVElGWV9JTlRFUlZBTF9IT1VSUyIsIk9ORV9IT1VSX01JTExJX1NFQyIsIk9ORV9EQVlfTUlMTElfU0VDIiwiZ2VuZXJhdGVNb2RlcmF0b3JJbmFjdGl2aXR5TWFpbCIsInJlbWFpbmluZ1RpbWUiLCJzdWJqZWN0IiwidGltZVZhcmlhbnQiLCJhc0RheXMiLCJhc0hvdXJzIiwidGltZVZhcmlhbnRKYSIsIm1lc3NhZ2UiLCJodG1sIiwiam9pbiIsInRleHQiLCJnZW5lcmF0ZUludml0YXRpb25Pbmx5Q2hhbmdlZE1haWwiLCJDaGVja01vZGVyYXRvcnNBY3Rpdml0eVByb2Nlc3NvclNlcnZpY2UiLCJsb2dnZXIiLCJ1c2VyUHJvZmlsZXNSZXBvc2l0b3J5IiwibWV0YVNlcnZpY2UiLCJyb2xlU2VydmljZSIsImVtYWlsU2VydmljZSIsImFubm91bmNlbWVudFNlcnZpY2UiLCJzeXN0ZW1XZWJob29rU2VydmljZSIsInF1ZXVlTG9nZ2VyU2VydmljZSIsImNyZWF0ZVN1YkxvZ2dlciIsInByb2Nlc3MiLCJpbmZvIiwibWV0YSIsImZldGNoIiwiZGlzYWJsZVJlZ2lzdHJhdGlvbiIsInByb2Nlc3NJbXBsIiwic3VjYyIsImV2YWx1YXRlUmVzdWx0IiwiZXZhbHVhdGVNb2RlcmF0b3JzSW5hY3RpdmVEYXlzIiwiaXNNb2RlcmF0b3JzSW5hY3RpdmUiLCJ3YXJuIiwiY2hhbmdlVG9JbnZpdGF0aW9uT25seSIsIm5vdGlmeUNoYW5nZVRvSW52aXRhdGlvbk9ubHkiLCJub3RpZnlJbmFjdGl2ZU1vZGVyYXRvcnNXYXJuaW5nIiwidG9kYXkiLCJEYXRlIiwiaW5hY3RpdmVQZXJpb2QiLCJzZXREYXRlIiwiZ2V0RGF0ZSIsIm1vZGVyYXRvcnMiLCJmZXRjaE1vZGVyYXRvcnMiLCJ0aGVuIiwiaXQiLCJmaWx0ZXIiLCJsYXN0QWN0aXZlRGF0ZSIsImluYWN0aXZlTW9kZXJhdG9ycyIsImdldFRpbWUiLCJuZXdlc3RMYXN0QWN0aXZlRGF0ZSIsIk1hdGgiLCJtYXgiLCJtYXAiLCJyZW1haW5pbmdUaW1lQXNEYXlzIiwiZmxvb3IiLCJyZW1haW5pbmdUaW1lQXNIb3VycyIsImxlbmd0aCIsInRpbWUiLCJ1cGRhdGUiLCJtb2RlcmF0b3JQcm9maWxlcyIsImZpbmRCeSIsInVzZXJJZCIsImlkIiwiTWFwIiwibWFpbCIsIm1vZGVyYXRvciIsInByb2ZpbGUiLCJnZXQiLCJlbWFpbCIsImVtYWlsVmVyaWZpZWQiLCJzZW5kRW1haWwiLCJlbnF1ZXVlU3lzdGVtV2ViaG9vayIsImNyZWF0ZSIsInRpdGxlIiwiZm9yRXhpc3RpbmdVc2VycyIsIm5lZWRDb25maXJtYXRpb25Ub1JlYWQiLCJnZXRNb2RlcmF0b3JzIiwiaW5jbHVkZUFkbWlucyIsImluY2x1ZGVSb290IiwiZXhjbHVkZUV4cGlyZSJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxNQUFNLEVBQUVDLFVBQVUsUUFBUSxpQkFBaUI7QUFDcEQsU0FBU0MsRUFBRSxRQUFRLFVBQVU7QUFFN0IsU0FBU0MsUUFBUSxRQUFRLHNCQUFrQjtBQUMzQyxTQUFTQyxXQUFXLFFBQVEsNEJBQXdCO0FBQ3BELFNBQVNDLFdBQVcsUUFBUSw0QkFBd0I7QUFDcEQsU0FBU0MsWUFBWSxRQUFRLDZCQUF5QjtBQUV0RCxTQUFTQyxFQUFFLFFBQVEsc0JBQWtCO0FBQ3JDLFNBQVNDLG9CQUFvQixRQUFRLHFDQUFpQztBQUN0RSxTQUFTQyxtQkFBbUIsUUFBUSxvQ0FBZ0M7QUFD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