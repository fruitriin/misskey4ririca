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
 */ // https://github.com/typeorm/typeorm/issues/2400
import pg from "pg";
import { DataSource } from "typeorm";
import ms from "ms";
import { entities as charts } from "./core/chart/entities.js";
import MisskeyLogger from "./logger.js";
import { bindThis } from "./decorators.js";
import { MiAbuseUserReport } from "./models/AbuseUserReport.js";
import { MiAbuseReportNotificationRecipient } from "./models/AbuseReportNotificationRecipient.js";
import { MiAccessToken } from "./models/AccessToken.js";
import { MiAd } from "./models/Ad.js";
import { MiAnnouncement } from "./models/Announcement.js";
import { MiAnnouncementRead } from "./models/AnnouncementRead.js";
import { MiAntenna } from "./models/Antenna.js";
import { MiApp } from "./models/App.js";
import { MiAvatarDecoration } from "./models/AvatarDecoration.js";
import { MiAuthSession } from "./models/AuthSession.js";
import { MiBlocking } from "./models/Blocking.js";
import { MiChannelFollowing } from "./models/ChannelFollowing.js";
import { MiChannelFavorite } from "./models/ChannelFavorite.js";
import { MiChannelMuting } from "./models/ChannelMuting.js";
import { MiClip } from "./models/Clip.js";
import { MiClipNote } from "./models/ClipNote.js";
import { MiClipFavorite } from "./models/ClipFavorite.js";
import { MiDriveFile } from "./models/DriveFile.js";
import { MiDriveFolder } from "./models/DriveFolder.js";
import { MiEmoji } from "./models/Emoji.js";
import { MiFollowing } from "./models/Following.js";
import { MiFollowRequest } from "./models/FollowRequest.js";
import { MiGalleryLike } from "./models/GalleryLike.js";
import { MiGalleryPost } from "./models/GalleryPost.js";
import { MiHashtag } from "./models/Hashtag.js";
import { MiInstance } from "./models/Instance.js";
import { MiMeta } from "./models/Meta.js";
import { MiModerationLog } from "./models/ModerationLog.js";
import { MiMuting } from "./models/Muting.js";
import { MiRenoteMuting } from "./models/RenoteMuting.js";
import { MiNote } from "./models/Note.js";
import { MiNoteFavorite } from "./models/NoteFavorite.js";
import { MiNoteReaction } from "./models/NoteReaction.js";
import { MiNoteThreadMuting } from "./models/NoteThreadMuting.js";
import { MiNoteDraft } from "./models/NoteDraft.js";
import { MiPage } from "./models/Page.js";
import { MiPageLike } from "./models/PageLike.js";
import { MiPasswordResetRequest } from "./models/PasswordResetRequest.js";
import { MiPoll } from "./models/Poll.js";
import { MiPollVote } from "./models/PollVote.js";
import { MiPromoNote } from "./models/PromoNote.js";
import { MiPromoRead } from "./models/PromoRead.js";
import { MiRegistrationTicket } from "./models/RegistrationTicket.js";
import { MiRegistryItem } from "./models/RegistryItem.js";
import { MiRelay } from "./models/Relay.js";
import { MiSignin } from "./models/Signin.js";
import { MiSwSubscription } from "./models/SwSubscription.js";
import { MiUsedUsername } from "./models/UsedUsername.js";
import { MiUser } from "./models/User.js";
import { MiUserIp } from "./models/UserIp.js";
import { MiUserKeypair } from "./models/UserKeypair.js";
import { MiUserList } from "./models/UserList.js";
import { MiUserListFavorite } from "./models/UserListFavorite.js";
import { MiUserListMembership } from "./models/UserListMembership.js";
import { MiUserNotePining } from "./models/UserNotePining.js";
import { MiUserPending } from "./models/UserPending.js";
import { MiUserProfile } from "./models/UserProfile.js";
import { MiUserPublickey } from "./models/UserPublickey.js";
import { MiUserSecurityKey } from "./models/UserSecurityKey.js";
import { MiWebhook } from "./models/Webhook.js";
import { MiSystemWebhook } from "./models/SystemWebhook.js";
import { MiChannel } from "./models/Channel.js";
import { MiRetentionAggregation } from "./models/RetentionAggregation.js";
import { MiRole } from "./models/Role.js";
import { MiRoleAssignment } from "./models/RoleAssignment.js";
import { MiFlash } from "./models/Flash.js";
import { MiFlashLike } from "./models/FlashLike.js";
import { MiUserMemo } from "./models/UserMemo.js";
import { MiChatMessage } from "./models/ChatMessage.js";
import { MiChatRoom } from "./models/ChatRoom.js";
import { MiChatRoomMembership } from "./models/ChatRoomMembership.js";
import { MiChatRoomInvitation } from "./models/ChatRoomInvitation.js";
import { MiBubbleGameRecord } from "./models/BubbleGameRecord.js";
import { MiReversiGame } from "./models/ReversiGame.js";
import { MiChatApproval } from "./models/ChatApproval.js";
import { MiSystemAccount } from "./models/SystemAccount.js";
pg.types.setTypeParser(20, Number);
export const dbLogger = new MisskeyLogger('db');
const sqlLogger = dbLogger.createSubLogger('sql', 'gray');
function truncateSql(sql) {
    return sql.length > 100 ? `${sql.substring(0, 100)}...` : sql;
}
function stringifyParameter(param) {
    if (param instanceof Date) {
        return param.toISOString();
    } else {
        return param;
    }
}
class MyCustomLogger {
    props;
    constructor(props = {}){
        this.props = props;
    }
    transformQueryLog(sql, opts) {
        let modded = opts?.prefix ? opts.prefix + sql : sql;
        if (!this.props.disableQueryTruncation) {
            modded = truncateSql(modded);
        }
        return modded;
    }
    transformParameters(parameters) {
        if (this.props.enableQueryParamLogging && parameters && parameters.length > 0) {
            return parameters.map(stringifyParameter);
        }
        return undefined;
    }
    logQuery(query, parameters, queryRunner) {
        const prefix = this.props.printReplicationMode && queryRunner ? `[${queryRunner.getReplicationMode()}] ` : undefined;
        sqlLogger.info(this.transformQueryLog(query, {
            prefix
        }), this.transformParameters(parameters));
    }
    logQueryError(error, query, parameters, queryRunner) {
        const prefix = this.props.printReplicationMode && queryRunner ? `[${queryRunner.getReplicationMode()}] ` : undefined;
        sqlLogger.error(this.transformQueryLog(query, {
            prefix
        }), this.transformParameters(parameters));
    }
    logQuerySlow(time, query, parameters, queryRunner) {
        const prefix = this.props.printReplicationMode && queryRunner ? `[${queryRunner.getReplicationMode()}] ` : undefined;
        sqlLogger.warn(this.transformQueryLog(query, {
            prefix
        }), this.transformParameters(parameters));
    }
    logSchemaBuild(message) {
        sqlLogger.info(message);
    }
    log(message) {
        sqlLogger.info(message);
    }
    logMigration(message) {
        sqlLogger.info(message);
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        String,
        Object
    ]),
    _ts_metadata("design:returntype", void 0)
], MyCustomLogger.prototype, "transformQueryLog", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Array
    ]),
    _ts_metadata("design:returntype", void 0)
], MyCustomLogger.prototype, "transformParameters", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        String,
        Array,
        typeof QueryRunner === "undefined" ? Object : QueryRunner
    ]),
    _ts_metadata("design:returntype", void 0)
], MyCustomLogger.prototype, "logQuery", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        String,
        String,
        Array,
        typeof QueryRunner === "undefined" ? Object : QueryRunner
    ]),
    _ts_metadata("design:returntype", void 0)
], MyCustomLogger.prototype, "logQueryError", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Number,
        String,
        Array,
        typeof QueryRunner === "undefined" ? Object : QueryRunner
    ]),
    _ts_metadata("design:returntype", void 0)
], MyCustomLogger.prototype, "logQuerySlow", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        String
    ]),
    _ts_metadata("design:returntype", void 0)
], MyCustomLogger.prototype, "logSchemaBuild", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        String
    ]),
    _ts_metadata("design:returntype", void 0)
], MyCustomLogger.prototype, "log", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        String
    ]),
    _ts_metadata("design:returntype", void 0)
], MyCustomLogger.prototype, "logMigration", null);
export const entities = [
    MiAnnouncement,
    MiAnnouncementRead,
    MiMeta,
    MiInstance,
    MiApp,
    MiAvatarDecoration,
    MiAuthSession,
    MiAccessToken,
    MiUser,
    MiUserProfile,
    MiUserKeypair,
    MiUserPublickey,
    MiUserList,
    MiUserListFavorite,
    MiUserListMembership,
    MiUserNotePining,
    MiUserSecurityKey,
    MiUsedUsername,
    MiFollowing,
    MiFollowRequest,
    MiMuting,
    MiRenoteMuting,
    MiBlocking,
    MiNote,
    MiNoteFavorite,
    MiNoteReaction,
    MiNoteThreadMuting,
    MiNoteDraft,
    MiPage,
    MiPageLike,
    MiGalleryPost,
    MiGalleryLike,
    MiDriveFile,
    MiDriveFolder,
    MiPoll,
    MiPollVote,
    MiEmoji,
    MiHashtag,
    MiSwSubscription,
    MiSystemAccount,
    MiAbuseUserReport,
    MiAbuseReportNotificationRecipient,
    MiRegistrationTicket,
    MiSignin,
    MiModerationLog,
    MiClip,
    MiClipNote,
    MiClipFavorite,
    MiAntenna,
    MiPromoNote,
    MiPromoRead,
    MiRelay,
    MiChannel,
    MiChannelFollowing,
    MiChannelFavorite,
    MiChannelMuting,
    MiRegistryItem,
    MiAd,
    MiPasswordResetRequest,
    MiUserPending,
    MiWebhook,
    MiSystemWebhook,
    MiUserIp,
    MiRetentionAggregation,
    MiRole,
    MiRoleAssignment,
    MiFlash,
    MiFlashLike,
    MiUserMemo,
    MiChatMessage,
    MiChatRoom,
    MiChatRoomMembership,
    MiChatRoomInvitation,
    MiChatApproval,
    MiBubbleGameRecord,
    MiReversiGame,
    ...charts
];
const log = process.env.NODE_ENV !== 'production';
export function createPostgresDataSource(config) {
    return new DataSource({
        type: 'postgres',
        host: config.db.host,
        port: config.db.port,
        username: config.db.user,
        password: config.db.pass,
        database: config.db.db,
        extra: {
            statement_timeout: ms('1 minute'),
            ...config.db.extra
        },
        ...config.dbReplications ? {
            replication: {
                master: {
                    host: config.db.host,
                    port: config.db.port,
                    username: config.db.user,
                    password: config.db.pass,
                    database: config.db.db
                },
                slaves: config.dbSlaves.map((rep)=>({
                        host: rep.host,
                        port: rep.port,
                        username: rep.user,
                        password: rep.pass,
                        database: rep.db
                    }))
            }
        } : {},
        synchronize: process.env.NODE_ENV === 'test',
        dropSchema: process.env.NODE_ENV === 'test',
        cache: !config.db.disableCache && process.env.NODE_ENV !== 'test' ? {
            type: 'ioredis',
            options: {
                host: config.redis.host,
                port: config.redis.port,
                family: config.redis.family ?? 0,
                password: config.redis.pass,
                keyPrefix: `${config.redis.prefix}:query:`,
                db: config.redis.db ?? 0
            }
        } : false,
        logging: log,
        logger: log ? new MyCustomLogger({
            disableQueryTruncation: config.logging?.sql?.disableQueryTruncation,
            enableQueryParamLogging: config.logging?.sql?.enableQueryParamLogging,
            printReplicationMode: !!config.dbReplications
        }) : undefined,
        maxQueryExecutionTime: 300,
        entities: entities,
        migrations: [
            '../../migration/*.js'
        ]
    });
}

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uL3NyYy9wb3N0Z3Jlcy50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuLy8gaHR0cHM6Ly9naXRodWIuY29tL3R5cGVvcm0vdHlwZW9ybS9pc3N1ZXMvMjQwMFxuaW1wb3J0IHBnIGZyb20gJ3BnJztcbmltcG9ydCB7IERhdGFTb3VyY2UsIExvZ2dlciwgdHlwZSBRdWVyeVJ1bm5lciB9IGZyb20gJ3R5cGVvcm0nO1xuaW1wb3J0IG1zIGZyb20gJ21zJztcbmltcG9ydCB7IGVudGl0aWVzIGFzIGNoYXJ0cyB9IGZyb20gJ0AvY29yZS9jaGFydC9lbnRpdGllcy5qcyc7XG5pbXBvcnQgeyBDb25maWcgfSBmcm9tICdAL2NvbmZpZy5qcyc7XG5pbXBvcnQgTWlzc2tleUxvZ2dlciBmcm9tICdAL2xvZ2dlci5qcyc7XG5pbXBvcnQgeyBiaW5kVGhpcyB9IGZyb20gJ0AvZGVjb3JhdG9ycy5qcyc7XG5cbmltcG9ydCB7IE1pQWJ1c2VVc2VyUmVwb3J0IH0gZnJvbSAnQC9tb2RlbHMvQWJ1c2VVc2VyUmVwb3J0LmpzJztcbmltcG9ydCB7IE1pQWJ1c2VSZXBvcnROb3RpZmljYXRpb25SZWNpcGllbnQgfSBmcm9tICdAL21vZGVscy9BYnVzZVJlcG9ydE5vdGlmaWNhdGlvblJlY2lwaWVudC5qcyc7XG5pbXBvcnQgeyBNaUFjY2Vzc1Rva2VuIH0gZnJvbSAnQC9tb2RlbHMvQWNjZXNzVG9rZW4uanMnO1xuaW1wb3J0IHsgTWlBZCB9IGZyb20gJ0AvbW9kZWxzL0FkLmpzJztcbmltcG9ydCB7IE1pQW5ub3VuY2VtZW50IH0gZnJvbSAnQC9tb2RlbHMvQW5ub3VuY2VtZW50LmpzJztcbmltcG9ydCB7IE1pQW5ub3VuY2VtZW50UmVhZCB9IGZyb20gJ0AvbW9kZWxzL0Fubm91bmNlbWVudFJlYWQuanMnO1xuaW1wb3J0IHsgTWlBbnRlbm5hIH0gZnJvbSAnQC9tb2RlbHMvQW50ZW5uYS5qcyc7XG5pbXBvcnQgeyBNaUFwcCB9IGZyb20gJ0AvbW9kZWxzL0FwcC5qcyc7XG5pbXBvcnQgeyBNaUF2YXRhckRlY29yYXRpb24gfSBmcm9tICdAL21vZGVscy9BdmF0YXJEZWNvcmF0aW9uLmpzJztcbmltcG9ydCB7IE1pQXV0aFNlc3Npb24gfSBmcm9tICdAL21vZGVscy9BdXRoU2Vzc2lvbi5qcyc7XG5pbXBvcnQgeyBNaUJsb2NraW5nIH0gZnJvbSAnQC9tb2RlbHMvQmxvY2tpbmcuanMnO1xuaW1wb3J0IHsgTWlDaGFubmVsRm9sbG93aW5nIH0gZnJvbSAnQC9tb2RlbHMvQ2hhbm5lbEZvbGxvd2luZy5qcyc7XG5pbXBvcnQgeyBNaUNoYW5uZWxGYXZvcml0ZSB9IGZyb20gJ0AvbW9kZWxzL0NoYW5uZWxGYXZvcml0ZS5qcyc7XG5pbXBvcnQgeyBNaUNoYW5uZWxNdXRpbmcgfSBmcm9tICdAL21vZGVscy9DaGFubmVsTXV0aW5nLmpzJztcbmltcG9ydCB7IE1pQ2xpcCB9IGZyb20gJ0AvbW9kZWxzL0NsaXAuanMnO1xuaW1wb3J0IHsgTWlDbGlwTm90ZSB9IGZyb20gJ0AvbW9kZWxzL0NsaXBOb3RlLmpzJztcbmltcG9ydCB7IE1pQ2xpcEZhdm9yaXRlIH0gZnJvbSAnQC9tb2RlbHMvQ2xpcEZhdm9yaXRlLmpzJztcbmltcG9ydCB7IE1pRHJpdmVGaWxlIH0gZnJvbSAnQC9tb2RlbHMvRHJpdmVGaWxlLmpzJztcbmltcG9ydCB7IE1pRHJpdmVGb2xkZXIgfSBmcm9tICdAL21vZGVscy9Ecml2ZUZvbGRlci5qcyc7XG5pbXBvcnQgeyBNaUVtb2ppIH0gZnJvbSAnQC9tb2RlbHMvRW1vamkuanMnO1xuaW1wb3J0IHsgTWlGb2xsb3dpbmcgfSBmcm9tICdAL21vZGVscy9Gb2xsb3dpbmcuanMnO1xuaW1wb3J0IHsgTWlGb2xsb3dSZXF1ZXN0IH0gZnJvbSAnQC9tb2RlbHMvRm9sbG93UmVxdWVzdC5qcyc7XG5pbXBvcnQgeyBNaUdhbGxlcnlMaWtlIH0gZnJvbSAnQC9tb2RlbHMvR2FsbGVyeUxpa2UuanMnO1xuaW1wb3J0IHsgTWlHYWxsZXJ5UG9zdCB9IGZyb20gJ0AvbW9kZWxzL0dhbGxlcnlQb3N0LmpzJztcbmltcG9ydCB7IE1pSGFzaHRhZyB9IGZyb20gJ0AvbW9kZWxzL0hhc2h0YWcuanMnO1xuaW1wb3J0IHsgTWlJbnN0YW5jZSB9IGZyb20gJ0AvbW9kZWxzL0luc3RhbmNlLmpzJztcbmltcG9ydCB7IE1pTWV0YSB9IGZyb20gJ0AvbW9kZWxzL01ldGEuanMnO1xuaW1wb3J0IHsgTWlNb2RlcmF0aW9uTG9nIH0gZnJvbSAnQC9tb2RlbHMvTW9kZXJhdGlvbkxvZy5qcyc7XG5pbXBvcnQgeyBNaU11dGluZyB9IGZyb20gJ0AvbW9kZWxzL011dGluZy5qcyc7XG5pbXBvcnQgeyBNaVJlbm90ZU11dGluZyB9IGZyb20gJ0AvbW9kZWxzL1Jlbm90ZU11dGluZy5qcyc7XG5pbXBvcnQgeyBNaU5vdGUgfSBmcm9tICdAL21vZGVscy9Ob3RlLmpzJztcbmltcG9ydCB7IE1pTm90ZUZhdm9yaXRlIH0gZnJvbSAnQC9tb2RlbHMvTm90ZUZhdm9yaXRlLmpzJztcbmltcG9ydCB7IE1pTm90ZVJlYWN0aW9uIH0gZnJvbSAnQC9tb2RlbHMvTm90ZVJlYWN0aW9uLmpzJztcbmltcG9ydCB7IE1pTm90ZVRocmVhZE11dGluZyB9IGZyb20gJ0AvbW9kZWxzL05vdGVUaHJlYWRNdXRpbmcuanMnO1xuaW1wb3J0IHsgTWlOb3RlRHJhZnQgfSBmcm9tICdAL21vZGVscy9Ob3RlRHJhZnQuanMnO1xuaW1wb3J0IHsgTWlQYWdlIH0gZnJvbSAnQC9tb2RlbHMvUGFnZS5qcyc7XG5pbXBvcnQgeyBNaVBhZ2VMaWtlIH0gZnJvbSAnQC9tb2RlbHMvUGFnZUxpa2UuanMnO1xuaW1wb3J0IHsgTWlQYXNzd29yZFJlc2V0UmVxdWVzdCB9IGZyb20gJ0AvbW9kZWxzL1Bhc3N3b3JkUmVzZXRSZXF1ZXN0LmpzJztcbmltcG9ydCB7IE1pUG9sbCB9IGZyb20gJ0AvbW9kZWxzL1BvbGwuanMnO1xuaW1wb3J0IHsgTWlQb2xsVm90ZSB9IGZyb20gJ0AvbW9kZWxzL1BvbGxWb3RlLmpzJztcbmltcG9ydCB7IE1pUHJvbW9Ob3RlIH0gZnJvbSAnQC9tb2RlbHMvUHJvbW9Ob3RlLmpzJztcbmltcG9ydCB7IE1pUHJvbW9SZWFkIH0gZnJvbSAnQC9tb2RlbHMvUHJvbW9SZWFkLmpzJztcbmltcG9ydCB7IE1pUmVnaXN0cmF0aW9uVGlja2V0IH0gZnJvbSAnQC9tb2RlbHMvUmVnaXN0cmF0aW9uVGlja2V0LmpzJztcbmltcG9ydCB7IE1pUmVnaXN0cnlJdGVtIH0gZnJvbSAnQC9tb2RlbHMvUmVnaXN0cnlJdGVtLmpzJztcbmltcG9ydCB7IE1pUmVsYXkgfSBmcm9tICdAL21vZGVscy9SZWxheS5qcyc7XG5pbXBvcnQgeyBNaVNpZ25pbiB9IGZyb20gJ0AvbW9kZWxzL1NpZ25pbi5qcyc7XG5pbXBvcnQgeyBNaVN3U3Vic2NyaXB0aW9uIH0gZnJvbSAnQC9tb2RlbHMvU3dTdWJzY3JpcHRpb24uanMnO1xuaW1wb3J0IHsgTWlVc2VkVXNlcm5hbWUgfSBmcm9tICdAL21vZGVscy9Vc2VkVXNlcm5hbWUuanMnO1xuaW1wb3J0IHsgTWlVc2VyIH0gZnJvbSAnQC9tb2RlbHMvVXNlci5qcyc7XG5pbXBvcnQgeyBNaVVzZXJJcCB9IGZyb20gJ0AvbW9kZWxzL1VzZXJJcC5qcyc7XG5pbXBvcnQgeyBNaVVzZXJLZXlwYWlyIH0gZnJvbSAnQC9tb2RlbHMvVXNlcktleXBhaXIuanMnO1xuaW1wb3J0IHsgTWlVc2VyTGlzdCB9IGZyb20gJ0AvbW9kZWxzL1VzZXJMaXN0LmpzJztcbmltcG9ydCB7IE1pVXNlckxpc3RGYXZvcml0ZSB9IGZyb20gJ0AvbW9kZWxzL1VzZXJMaXN0RmF2b3JpdGUuanMnO1xuaW1wb3J0IHsgTWlVc2VyTGlzdE1lbWJlcnNoaXAgfSBmcm9tICdAL21vZGVscy9Vc2VyTGlzdE1lbWJlcnNoaXAuanMnO1xuaW1wb3J0IHsgTWlVc2VyTm90ZVBpbmluZyB9IGZyb20gJ0AvbW9kZWxzL1VzZXJOb3RlUGluaW5nLmpzJztcbmltcG9ydCB7IE1pVXNlclBlbmRpbmcgfSBmcm9tICdAL21vZGVscy9Vc2VyUGVuZGluZy5qcyc7XG5pbXBvcnQgeyBNaVVzZXJQcm9maWxlIH0gZnJvbSAnQC9tb2RlbHMvVXNlclByb2ZpbGUuanMnO1xuaW1wb3J0IHsgTWlVc2VyUHVibGlja2V5IH0gZnJvbSAnQC9tb2RlbHMvVXNlclB1YmxpY2tleS5qcyc7XG5pbXBvcnQgeyBNaVVzZXJTZWN1cml0eUtleSB9IGZyb20gJ0AvbW9kZWxzL1VzZXJTZWN1cml0eUtleS5qcyc7XG5pbXBvcnQgeyBNaVdlYmhvb2sgfSBmcm9tICdAL21vZGVscy9XZWJob29rLmpzJztcbmltcG9ydCB7IE1pU3lzdGVtV2ViaG9vayB9IGZyb20gJ0AvbW9kZWxzL1N5c3RlbVdlYmhvb2suanMnO1xuaW1wb3J0IHsgTWlDaGFubmVsIH0gZnJvbSAnQC9tb2RlbHMvQ2hhbm5lbC5qcyc7XG5pbXBvcnQgeyBNaVJldGVudGlvbkFnZ3JlZ2F0aW9uIH0gZnJvbSAnQC9tb2RlbHMvUmV0ZW50aW9uQWdncmVnYXRpb24uanMnO1xuaW1wb3J0IHsgTWlSb2xlIH0gZnJvbSAnQC9tb2RlbHMvUm9sZS5qcyc7XG5pbXBvcnQgeyBNaVJvbGVBc3NpZ25tZW50IH0gZnJvbSAnQC9tb2RlbHMvUm9sZUFzc2lnbm1lbnQuanMnO1xuaW1wb3J0IHsgTWlGbGFzaCB9IGZyb20gJ0AvbW9kZWxzL0ZsYXNoLmpzJztcbmltcG9ydCB7IE1pRmxhc2hMaWtlIH0gZnJvbSAnQC9tb2RlbHMvRmxhc2hMaWtlLmpzJztcbmltcG9ydCB7IE1pVXNlck1lbW8gfSBmcm9tICdAL21vZGVscy9Vc2VyTWVtby5qcyc7XG5pbXBvcnQgeyBNaUNoYXRNZXNzYWdlIH0gZnJvbSAnQC9tb2RlbHMvQ2hhdE1lc3NhZ2UuanMnO1xuaW1wb3J0IHsgTWlDaGF0Um9vbSB9IGZyb20gJ0AvbW9kZWxzL0NoYXRSb29tLmpzJztcbmltcG9ydCB7IE1pQ2hhdFJvb21NZW1iZXJzaGlwIH0gZnJvbSAnQC9tb2RlbHMvQ2hhdFJvb21NZW1iZXJzaGlwLmpzJztcbmltcG9ydCB7IE1pQ2hhdFJvb21JbnZpdGF0aW9uIH0gZnJvbSAnQC9tb2RlbHMvQ2hhdFJvb21JbnZpdGF0aW9uLmpzJztcbmltcG9ydCB7IE1pQnViYmxlR2FtZVJlY29yZCB9IGZyb20gJ0AvbW9kZWxzL0J1YmJsZUdhbWVSZWNvcmQuanMnO1xuaW1wb3J0IHsgTWlSZXZlcnNpR2FtZSB9IGZyb20gJ0AvbW9kZWxzL1JldmVyc2lHYW1lLmpzJztcbmltcG9ydCB7IE1pQ2hhdEFwcHJvdmFsIH0gZnJvbSAnQC9tb2RlbHMvQ2hhdEFwcHJvdmFsLmpzJztcbmltcG9ydCB7IE1pU3lzdGVtQWNjb3VudCB9IGZyb20gJ0AvbW9kZWxzL1N5c3RlbUFjY291bnQuanMnO1xuXG5wZy50eXBlcy5zZXRUeXBlUGFyc2VyKDIwLCBOdW1iZXIpO1xuXG5leHBvcnQgY29uc3QgZGJMb2dnZXIgPSBuZXcgTWlzc2tleUxvZ2dlcignZGInKTtcblxuY29uc3Qgc3FsTG9nZ2VyID0gZGJMb2dnZXIuY3JlYXRlU3ViTG9nZ2VyKCdzcWwnLCAnZ3JheScpO1xuXG5leHBvcnQgdHlwZSBMb2dnZXJQcm9wcyA9IHtcblx0ZGlzYWJsZVF1ZXJ5VHJ1bmNhdGlvbj86IGJvb2xlYW47XG5cdGVuYWJsZVF1ZXJ5UGFyYW1Mb2dnaW5nPzogYm9vbGVhbjtcblx0cHJpbnRSZXBsaWNhdGlvbk1vZGU/OiBib29sZWFuLFxufTtcblxuZnVuY3Rpb24gdHJ1bmNhdGVTcWwoc3FsOiBzdHJpbmcpIHtcblx0cmV0dXJuIHNxbC5sZW5ndGggPiAxMDAgPyBgJHtzcWwuc3Vic3RyaW5nKDAsIDEwMCl9Li4uYCA6IHNxbDtcbn1cblxuZnVuY3Rpb24gc3RyaW5naWZ5UGFyYW1ldGVyKHBhcmFtOiBhbnkpIHtcblx0aWYgKHBhcmFtIGluc3RhbmNlb2YgRGF0ZSkge1xuXHRcdHJldHVybiBwYXJhbS50b0lTT1N0cmluZygpO1xuXHR9IGVsc2Uge1xuXHRcdHJldHVybiBwYXJhbTtcblx0fVxufVxuXG5jbGFzcyBNeUN1c3RvbUxvZ2dlciBpbXBsZW1lbnRzIExvZ2dlciB7XG5cdGNvbnN0cnVjdG9yKHByaXZhdGUgcHJvcHM6IExvZ2dlclByb3BzID0ge30pIHtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwcml2YXRlIHRyYW5zZm9ybVF1ZXJ5TG9nKHNxbDogc3RyaW5nLCBvcHRzPzoge1xuXHRcdHByZWZpeD86IHN0cmluZztcblx0fSkge1xuXHRcdGxldCBtb2RkZWQgPSBvcHRzPy5wcmVmaXggPyBvcHRzLnByZWZpeCArIHNxbCA6IHNxbDtcblx0XHRpZiAoIXRoaXMucHJvcHMuZGlzYWJsZVF1ZXJ5VHJ1bmNhdGlvbikge1xuXHRcdFx0bW9kZGVkID0gdHJ1bmNhdGVTcWwobW9kZGVkKTtcblx0XHR9XG5cblx0XHRyZXR1cm4gbW9kZGVkO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHByaXZhdGUgdHJhbnNmb3JtUGFyYW1ldGVycyhwYXJhbWV0ZXJzPzogYW55W10pIHtcblx0XHRpZiAodGhpcy5wcm9wcy5lbmFibGVRdWVyeVBhcmFtTG9nZ2luZyAmJiBwYXJhbWV0ZXJzICYmIHBhcmFtZXRlcnMubGVuZ3RoID4gMCkge1xuXHRcdFx0cmV0dXJuIHBhcmFtZXRlcnMubWFwKHN0cmluZ2lmeVBhcmFtZXRlcik7XG5cdFx0fVxuXG5cdFx0cmV0dXJuIHVuZGVmaW5lZDtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgbG9nUXVlcnkocXVlcnk6IHN0cmluZywgcGFyYW1ldGVycz86IGFueVtdLCBxdWVyeVJ1bm5lcj86IFF1ZXJ5UnVubmVyKSB7XG5cdFx0Y29uc3QgcHJlZml4ID0gKHRoaXMucHJvcHMucHJpbnRSZXBsaWNhdGlvbk1vZGUgJiYgcXVlcnlSdW5uZXIpXG5cdFx0XHQ/IGBbJHtxdWVyeVJ1bm5lci5nZXRSZXBsaWNhdGlvbk1vZGUoKX1dIGBcblx0XHRcdDogdW5kZWZpbmVkO1xuXHRcdHNxbExvZ2dlci5pbmZvKHRoaXMudHJhbnNmb3JtUXVlcnlMb2cocXVlcnksIHsgcHJlZml4IH0pLCB0aGlzLnRyYW5zZm9ybVBhcmFtZXRlcnMocGFyYW1ldGVycykpO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBsb2dRdWVyeUVycm9yKGVycm9yOiBzdHJpbmcsIHF1ZXJ5OiBzdHJpbmcsIHBhcmFtZXRlcnM/OiBhbnlbXSwgcXVlcnlSdW5uZXI/OiBRdWVyeVJ1bm5lcikge1xuXHRcdGNvbnN0IHByZWZpeCA9ICh0aGlzLnByb3BzLnByaW50UmVwbGljYXRpb25Nb2RlICYmIHF1ZXJ5UnVubmVyKVxuXHRcdFx0PyBgWyR7cXVlcnlSdW5uZXIuZ2V0UmVwbGljYXRpb25Nb2RlKCl9XSBgXG5cdFx0XHQ6IHVuZGVmaW5lZDtcblx0XHRzcWxMb2dnZXIuZXJyb3IodGhpcy50cmFuc2Zvcm1RdWVyeUxvZyhxdWVyeSwgeyBwcmVmaXggfSksIHRoaXMudHJhbnNmb3JtUGFyYW1ldGVycyhwYXJhbWV0ZXJzKSk7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGxvZ1F1ZXJ5U2xvdyh0aW1lOiBudW1iZXIsIHF1ZXJ5OiBzdHJpbmcsIHBhcmFtZXRlcnM/OiBhbnlbXSwgcXVlcnlSdW5uZXI/OiBRdWVyeVJ1bm5lcikge1xuXHRcdGNvbnN0IHByZWZpeCA9ICh0aGlzLnByb3BzLnByaW50UmVwbGljYXRpb25Nb2RlICYmIHF1ZXJ5UnVubmVyKVxuXHRcdFx0PyBgWyR7cXVlcnlSdW5uZXIuZ2V0UmVwbGljYXRpb25Nb2RlKCl9XSBgXG5cdFx0XHQ6IHVuZGVmaW5lZDtcblx0XHRzcWxMb2dnZXIud2Fybih0aGlzLnRyYW5zZm9ybVF1ZXJ5TG9nKHF1ZXJ5LCB7IHByZWZpeCB9KSwgdGhpcy50cmFuc2Zvcm1QYXJhbWV0ZXJzKHBhcmFtZXRlcnMpKTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgbG9nU2NoZW1hQnVpbGQobWVzc2FnZTogc3RyaW5nKSB7XG5cdFx0c3FsTG9nZ2VyLmluZm8obWVzc2FnZSk7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGxvZyhtZXNzYWdlOiBzdHJpbmcpIHtcblx0XHRzcWxMb2dnZXIuaW5mbyhtZXNzYWdlKTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgbG9nTWlncmF0aW9uKG1lc3NhZ2U6IHN0cmluZykge1xuXHRcdHNxbExvZ2dlci5pbmZvKG1lc3NhZ2UpO1xuXHR9XG59XG5cbmV4cG9ydCBjb25zdCBlbnRpdGllcyA9IFtcblx0TWlBbm5vdW5jZW1lbnQsXG5cdE1pQW5ub3VuY2VtZW50UmVhZCxcblx0TWlNZXRhLFxuXHRNaUluc3RhbmNlLFxuXHRNaUFwcCxcblx0TWlBdmF0YXJEZWNvcmF0aW9uLFxuXHRNaUF1dGhTZXNzaW9uLFxuXHRNaUFjY2Vzc1Rva2VuLFxuXHRNaVVzZXIsXG5cdE1pVXNlclByb2ZpbGUsXG5cdE1pVXNlcktleXBhaXIsXG5cdE1pVXNlclB1YmxpY2tleSxcblx0TWlVc2VyTGlzdCxcblx0TWlVc2VyTGlzdEZhdm9yaXRlLFxuXHRNaVVzZXJMaXN0TWVtYmVyc2hpcCxcblx0TWlVc2VyTm90ZVBpbmluZyxcblx0TWlVc2VyU2VjdXJpdHlLZXksXG5cdE1pVXNlZFVzZXJuYW1lLFxuXHRNaUZvbGxvd2luZyxcblx0TWlGb2xsb3dSZXF1ZXN0LFxuXHRNaU11dGluZyxcblx0TWlSZW5vdGVNdXRpbmcsXG5cdE1pQmxvY2tpbmcsXG5cdE1pTm90ZSxcblx0TWlOb3RlRmF2b3JpdGUsXG5cdE1pTm90ZVJlYWN0aW9uLFxuXHRNaU5vdGVUaHJlYWRNdXRpbmcsXG5cdE1pTm90ZURyYWZ0LFxuXHRNaVBhZ2UsXG5cdE1pUGFnZUxpa2UsXG5cdE1pR2FsbGVyeVBvc3QsXG5cdE1pR2FsbGVyeUxpa2UsXG5cdE1pRHJpdmVGaWxlLFxuXHRNaURyaXZlRm9sZGVyLFxuXHRNaVBvbGwsXG5cdE1pUG9sbFZvdGUsXG5cdE1pRW1vamksXG5cdE1pSGFzaHRhZyxcblx0TWlTd1N1YnNjcmlwdGlvbixcblx0TWlTeXN0ZW1BY2NvdW50LFxuXHRNaUFidXNlVXNlclJlcG9ydCxcblx0TWlBYnVzZVJlcG9ydE5vdGlmaWNhdGlvblJlY2lwaWVudCxcblx0TWlSZWdpc3RyYXRpb25UaWNrZXQsXG5cdE1pU2lnbmluLFxuXHRNaU1vZGVyYXRpb25Mb2csXG5cdE1pQ2xpcCxcblx0TWlDbGlwTm90ZSxcblx0TWlDbGlwRmF2b3JpdGUsXG5cdE1pQW50ZW5uYSxcblx0TWlQcm9tb05vdGUsXG5cdE1pUHJvbW9SZWFkLFxuXHRNaVJlbGF5LFxuXHRNaUNoYW5uZWwsXG5cdE1pQ2hhbm5lbEZvbGxvd2luZyxcblx0TWlDaGFubmVsRmF2b3JpdGUsXG5cdE1pQ2hhbm5lbE11dGluZyxcblx0TWlSZWdpc3RyeUl0ZW0sXG5cdE1pQWQsXG5cdE1pUGFzc3dvcmRSZXNldFJlcXVlc3QsXG5cdE1pVXNlclBlbmRpbmcsXG5cdE1pV2ViaG9vayxcblx0TWlTeXN0ZW1XZWJob29rLFxuXHRNaVVzZXJJcCxcblx0TWlSZXRlbnRpb25BZ2dyZWdhdGlvbixcblx0TWlSb2xlLFxuXHRNaVJvbGVBc3NpZ25tZW50LFxuXHRNaUZsYXNoLFxuXHRNaUZsYXNoTGlrZSxcblx0TWlVc2VyTWVtbyxcblx0TWlDaGF0TWVzc2FnZSxcblx0TWlDaGF0Um9vbSxcblx0TWlDaGF0Um9vbU1lbWJlcnNoaXAsXG5cdE1pQ2hhdFJvb21JbnZpdGF0aW9uLFxuXHRNaUNoYXRBcHByb3ZhbCxcblx0TWlCdWJibGVHYW1lUmVjb3JkLFxuXHRNaVJldmVyc2lHYW1lLFxuXHQuLi5jaGFydHMsXG5dO1xuXG5jb25zdCBsb2cgPSBwcm9jZXNzLmVudi5OT0RFX0VOViAhPT0gJ3Byb2R1Y3Rpb24nO1xuXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlUG9zdGdyZXNEYXRhU291cmNlKGNvbmZpZzogQ29uZmlnKSB7XG5cdHJldHVybiBuZXcgRGF0YVNvdXJjZSh7XG5cdFx0dHlwZTogJ3Bvc3RncmVzJyxcblx0XHRob3N0OiBjb25maWcuZGIuaG9zdCxcblx0XHRwb3J0OiBjb25maWcuZGIucG9ydCxcblx0XHR1c2VybmFtZTogY29uZmlnLmRiLnVzZXIsXG5cdFx0cGFzc3dvcmQ6IGNvbmZpZy5kYi5wYXNzLFxuXHRcdGRhdGFiYXNlOiBjb25maWcuZGIuZGIsXG5cdFx0ZXh0cmE6IHtcblx0XHRcdHN0YXRlbWVudF90aW1lb3V0OiBtcygnMSBtaW51dGUnKSxcblx0XHRcdC4uLmNvbmZpZy5kYi5leHRyYSxcblx0XHR9LFxuXHRcdC4uLihjb25maWcuZGJSZXBsaWNhdGlvbnMgPyB7XG5cdFx0XHRyZXBsaWNhdGlvbjoge1xuXHRcdFx0XHRtYXN0ZXI6IHtcblx0XHRcdFx0XHRob3N0OiBjb25maWcuZGIuaG9zdCxcblx0XHRcdFx0XHRwb3J0OiBjb25maWcuZGIucG9ydCxcblx0XHRcdFx0XHR1c2VybmFtZTogY29uZmlnLmRiLnVzZXIsXG5cdFx0XHRcdFx0cGFzc3dvcmQ6IGNvbmZpZy5kYi5wYXNzLFxuXHRcdFx0XHRcdGRhdGFiYXNlOiBjb25maWcuZGIuZGIsXG5cdFx0XHRcdH0sXG5cdFx0XHRcdHNsYXZlczogY29uZmlnLmRiU2xhdmVzIS5tYXAocmVwID0+ICh7XG5cdFx0XHRcdFx0aG9zdDogcmVwLmhvc3QsXG5cdFx0XHRcdFx0cG9ydDogcmVwLnBvcnQsXG5cdFx0XHRcdFx0dXNlcm5hbWU6IHJlcC51c2VyLFxuXHRcdFx0XHRcdHBhc3N3b3JkOiByZXAucGFzcyxcblx0XHRcdFx0XHRkYXRhYmFzZTogcmVwLmRiLFxuXHRcdFx0XHR9KSksXG5cdFx0XHR9LFxuXHRcdH0gOiB7fSksXG5cdFx0c3luY2hyb25pemU6IHByb2Nlc3MuZW52Lk5PREVfRU5WID09PSAndGVzdCcsXG5cdFx0ZHJvcFNjaGVtYTogcHJvY2Vzcy5lbnYuTk9ERV9FTlYgPT09ICd0ZXN0Jyxcblx0XHRjYWNoZTogIWNvbmZpZy5kYi5kaXNhYmxlQ2FjaGUgJiYgcHJvY2Vzcy5lbnYuTk9ERV9FTlYgIT09ICd0ZXN0JyA/IHsgLy8gZGLjgpJjbG9zZeOBl+OBpuOCguS9leaVheOBi3JlZGlz44Gu44Kz44ON44Kv44K344On44Oz44GM5YaF6YOo55qE44Gr5q6L44KK57aa44GR44KL44KI44GG44Gn44CB44OG44K544OI44Gu6Zqb44Gr5pSv6Zqc44GM5Ye644KL44Gf44KB54Sh5Yq544Gr44GZ44KLKOOCreODo+ODg+OCt+ODpeOCguWQq+OCgeOBpuODhuOCueODiOOBl+OBn+OBhOOBn+OCgeacrOW9k+OBr+acieWKueOBq+OBl+OBn+OBhOOBjC4uLilcblx0XHRcdHR5cGU6ICdpb3JlZGlzJyxcblx0XHRcdG9wdGlvbnM6IHtcblx0XHRcdFx0aG9zdDogY29uZmlnLnJlZGlzLmhvc3QsXG5cdFx0XHRcdHBvcnQ6IGNvbmZpZy5yZWRpcy5wb3J0LFxuXHRcdFx0XHRmYW1pbHk6IGNvbmZpZy5yZWRpcy5mYW1pbHkgPz8gMCxcblx0XHRcdFx0cGFzc3dvcmQ6IGNvbmZpZy5yZWRpcy5wYXNzLFxuXHRcdFx0XHRrZXlQcmVmaXg6IGAke2NvbmZpZy5yZWRpcy5wcmVmaXh9OnF1ZXJ5OmAsXG5cdFx0XHRcdGRiOiBjb25maWcucmVkaXMuZGIgPz8gMCxcblx0XHRcdH0sXG5cdFx0fSA6IGZhbHNlLFxuXHRcdGxvZ2dpbmc6IGxvZyxcblx0XHRsb2dnZXI6IGxvZ1xuXHRcdFx0PyBuZXcgTXlDdXN0b21Mb2dnZXIoe1xuXHRcdFx0XHRkaXNhYmxlUXVlcnlUcnVuY2F0aW9uOiBjb25maWcubG9nZ2luZz8uc3FsPy5kaXNhYmxlUXVlcnlUcnVuY2F0aW9uLFxuXHRcdFx0XHRlbmFibGVRdWVyeVBhcmFtTG9nZ2luZzogY29uZmlnLmxvZ2dpbmc/LnNxbD8uZW5hYmxlUXVlcnlQYXJhbUxvZ2dpbmcsXG5cdFx0XHRcdHByaW50UmVwbGljYXRpb25Nb2RlOiAhIWNvbmZpZy5kYlJlcGxpY2F0aW9ucyxcblx0XHRcdH0pXG5cdFx0XHQ6IHVuZGVmaW5lZCxcblx0XHRtYXhRdWVyeUV4ZWN1dGlvblRpbWU6IDMwMCxcblx0XHRlbnRpdGllczogZW50aXRpZXMsXG5cdFx0bWlncmF0aW9uczogWycuLi8uLi9taWdyYXRpb24vKi5qcyddLFxuXHR9KTtcbn1cbiJdLCJuYW1lcyI6WyJwZyIsIkRhdGFTb3VyY2UiLCJtcyIsImVudGl0aWVzIiwiY2hhcnRzIiwiTWlzc2tleUxvZ2dlciIsImJpbmRUaGlzIiwiTWlBYnVzZVVzZXJSZXBvcnQiLCJNaUFidXNlUmVwb3J0Tm90aWZpY2F0aW9uUmVjaXBpZW50IiwiTWlBY2Nlc3NUb2tlbiIsIk1pQWQiLCJNaUFubm91bmNlbWVudCIsIk1pQW5ub3VuY2VtZW50UmVhZCIsIk1pQW50ZW5uYSIsIk1pQXBwIiwiTWlBdmF0YXJEZWNvcmF0aW9uIiwiTWlBdXRoU2Vzc2lvbiIsIk1pQmxvY2tpbmciLCJNaUNoYW5uZWxGb2xsb3dpbmciLCJNaUNoYW5uZWxGYXZvcml0ZSIsIk1pQ2hhbm5lbE11dGluZyIsIk1pQ2xpcCIsIk1pQ2xpcE5vdGUiLCJNaUNsaXBGYXZvcml0ZSIsIk1pRHJpdmVGaWxlIiwiTWlEcml2ZUZvbGRlciIsIk1pRW1vamkiLCJNaUZvbGxvd2luZyIsIk1pRm9sbG93UmVxdWVzdCIsIk1pR2FsbGVyeUxpa2UiLCJNaUdhbGxlcnlQb3N0IiwiTWlIYXNodGFnIiwiTWlJbnN0YW5jZSIsIk1pTWV0YSIsIk1pTW9kZXJhdGlvbkxvZyIsIk1pTXV0aW5nIiwiTWlSZW5vdGVNdXRpbmciLCJNaU5vdGUiLCJNaU5vdGVGYXZvcml0ZSIsIk1pTm90ZVJlYWN0aW9uIiwiTWlOb3RlVGhyZWFkTXV0aW5nIiwiTWlOb3RlRHJhZnQiLCJNaVBhZ2UiLCJNaVBhZ2VMaWtlIiwiTWlQYXNzd29yZFJlc2V0UmVxdWVzdCIsIk1pUG9sbCIsIk1pUG9sbFZvdGUiLCJNaVByb21vTm90ZSIsIk1pUHJvbW9SZWFkIiwiTWlSZWdpc3RyYXRpb25UaWNrZXQiLCJNaVJlZ2lzdHJ5SXRlbSIsIk1pUmVsYXkiLCJNaVNpZ25pbiIsIk1pU3dTdWJzY3JpcHRpb24iLCJNaVVzZWRVc2VybmFtZSIsIk1pVXNlciIsIk1pVXNlcklwIiwiTWlVc2VyS2V5cGFpciIsIk1pVXNlckxpc3QiLCJNaVVzZXJMaXN0RmF2b3JpdGUiLCJNaVVzZXJMaXN0TWVtYmVyc2hpcCIsIk1pVXNlck5vdGVQaW5pbmciLCJNaVVzZXJQZW5kaW5nIiwiTWlVc2VyUHJvZmlsZSIsIk1pVXNlclB1YmxpY2tleSIsIk1pVXNlclNlY3VyaXR5S2V5IiwiTWlXZWJob29rIiwiTWlTeXN0ZW1XZWJob29rIiwiTWlDaGFubmVsIiwiTWlSZXRlbnRpb25BZ2dyZWdhdGlvbiIsIk1pUm9sZSIsIk1pUm9sZUFzc2lnbm1lbnQiLCJNaUZsYXNoIiwiTWlGbGFzaExpa2UiLCJNaVVzZXJNZW1vIiwiTWlDaGF0TWVzc2FnZSIsIk1pQ2hhdFJvb20iLCJNaUNoYXRSb29tTWVtYmVyc2hpcCIsIk1pQ2hhdFJvb21JbnZpdGF0aW9uIiwiTWlCdWJibGVHYW1lUmVjb3JkIiwiTWlSZXZlcnNpR2FtZSIsIk1pQ2hhdEFwcHJvdmFsIiwiTWlTeXN0ZW1BY2NvdW50IiwidHlwZXMiLCJzZXRUeXBlUGFyc2VyIiwiTnVtYmVyIiwiZGJMb2dnZXIiLCJzcWxMb2dnZXIiLCJjcmVhdGVTdWJMb2dnZXIiLCJ0cnVuY2F0ZVNxbCIsInNxbCIsImxlbmd0aCIsInN1YnN0cmluZyIsInN0cmluZ2lmeVBhcmFtZXRlciIsInBhcmFtIiwiRGF0ZSIsInRvSVNPU3RyaW5nIiwiTXlDdXN0b21Mb2dnZXIiLCJwcm9wcyIsInRyYW5zZm9ybVF1ZXJ5TG9nIiwib3B0cyIsIm1vZGRlZCIsInByZWZpeCIsImRpc2FibGVRdWVyeVRydW5jYXRpb24iLCJ0cmFuc2Zvcm1QYXJhbWV0ZXJzIiwicGFyYW1ldGVycyIsImVuYWJsZVF1ZXJ5UGFyYW1Mb2dnaW5nIiwibWFwIiwidW5kZWZpbmVkIiwibG9nUXVlcnkiLCJxdWVyeSIsInF1ZXJ5UnVubmVyIiwicHJpbnRSZXBsaWNhdGlvbk1vZGUiLCJnZXRSZXBsaWNhdGlvbk1vZGUiLCJpbmZvIiwibG9nUXVlcnlFcnJvciIsImVycm9yIiwibG9nUXVlcnlTbG93IiwidGltZSIsIndhcm4iLCJsb2dTY2hlbWFCdWlsZCIsIm1lc3NhZ2UiLCJsb2ciLCJsb2dNaWdyYXRpb24iLCJwcm9jZXNzIiwiZW52IiwiTk9ERV9FTlYiLCJjcmVhdGVQb3N0Z3Jlc0RhdGFTb3VyY2UiLCJjb25maWciLCJ0eXBlIiwiaG9zdCIsImRiIiwicG9ydCIsInVzZXJuYW1lIiwidXNlciIsInBhc3N3b3JkIiwicGFzcyIsImRhdGFiYXNlIiwiZXh0cmEiLCJzdGF0ZW1lbnRfdGltZW91dCIsImRiUmVwbGljYXRpb25zIiwicmVwbGljYXRpb24iLCJtYXN0ZXIiLCJzbGF2ZXMiLCJkYlNsYXZlcyIsInJlcCIsInN5bmNocm9uaXplIiwiZHJvcFNjaGVtYSIsImNhY2hlIiwiZGlzYWJsZUNhY2hlIiwib3B0aW9ucyIsInJlZGlzIiwiZmFtaWx5Iiwia2V5UHJlZml4IiwibG9nZ2luZyIsImxvZ2dlciIsIm1heFF1ZXJ5RXhlY3V0aW9uVGltZSIsIm1pZ3JhdGlvbnMiXSwibWFwcGluZ3MiOiI7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELGlEQUFpRDtBQUNqRCxPQUFPQSxRQUFRLEtBQUs7QUFDcEIsU0FBU0MsVUFBVSxRQUFrQyxVQUFVO0FBQy9ELE9BQU9DLFFBQVEsS0FBSztBQUNwQixTQUFTQyxZQUFZQyxNQUFNLFFBQVEsMkJBQTJCO0FBRTlELE9BQU9DLG1CQUFtQixjQUFjO0FBQ3hDLFNBQVNDLFFBQVEsUUFBUSxrQkFBa0I7QUFFM0MsU0FBU0MsaUJBQWlCLFFBQVEsOEJBQThCO0FBQ2hFLFNBQVNDLGtDQUFrQyxRQUFRLCtDQUErQztBQUNsRyxTQUFTQyxhQUFhLFFBQVEsMEJBQTBCO0FBQ3hELFNBQVNDLElBQUksUUFBUSxpQkFBaUI7QUFDdEMsU0FBU0MsY0FBYyxRQUFRLDJCQUEyQjtBQUMxRCxTQUFTQyxrQkFBa0IsUUFBUSwrQkFBK0I7QUFDbEUsU0FBU0MsU0FBUyxRQUFRLHNCQUFzQjtBQUNoRCxTQUFTQyxLQUFLLFFBQVEsa0JBQWtCO0FBQ3hDLFNBQVNDLGtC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