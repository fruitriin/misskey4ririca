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
import { MiNote, MiUser } from "../models/_.js";
import { bindThis } from "../decorators.js";
import { SystemWebhookService } from "./SystemWebhookService.js";
import { CustomEmojiService } from "./CustomEmojiService.js";
import { UserWebhookService } from "./UserWebhookService.js";
import { QueueService } from "./QueueService.js";
const oneDayMillis = 24 * 60 * 60 * 1000;
function generateDummyUser(override) {
    return {
        id: 'dummy-user-1',
        updatedAt: new Date(Date.now() - oneDayMillis * 7),
        lastFetchedAt: new Date(Date.now() - oneDayMillis * 5),
        lastActiveDate: new Date(Date.now() - oneDayMillis * 3),
        hideOnlineStatus: false,
        username: 'dummy1',
        usernameLower: 'dummy1',
        name: 'DummyUser1',
        followersCount: 10,
        followingCount: 5,
        movedToUri: null,
        movedAt: null,
        alsoKnownAs: null,
        notesCount: 30,
        avatarId: null,
        avatar: null,
        bannerId: null,
        banner: null,
        avatarUrl: null,
        bannerUrl: null,
        avatarBlurhash: null,
        bannerBlurhash: null,
        avatarDecorations: [],
        tags: [],
        isSuspended: false,
        isLocked: false,
        isBot: false,
        isCat: true,
        isExplorable: true,
        isHibernated: false,
        isDeleted: false,
        requireSigninToViewContents: false,
        makeNotesFollowersOnlyBefore: null,
        makeNotesHiddenBefore: null,
        chatScope: 'mutual',
        emojis: [],
        score: 0,
        host: null,
        inbox: null,
        sharedInbox: null,
        featured: null,
        uri: null,
        followersUri: null,
        token: null,
        ...override
    };
}
function generateDummyNote(override) {
    return {
        id: 'dummy-note-1',
        replyId: null,
        reply: null,
        renoteId: null,
        renote: null,
        threadId: null,
        text: 'This is a dummy note for testing purposes.',
        name: null,
        cw: null,
        userId: 'dummy-user-1',
        user: null,
        localOnly: true,
        reactionAcceptance: 'likeOnly',
        renoteCount: 10,
        repliesCount: 5,
        clippedCount: 0,
        pageCount: 0,
        reactions: {},
        visibility: 'public',
        uri: null,
        url: null,
        fileIds: [],
        attachedFileTypes: [],
        visibleUserIds: [],
        mentions: [],
        mentionedRemoteUsers: '[]',
        reactionAndUserPairCache: [],
        emojis: [],
        tags: [],
        hasPoll: false,
        channelId: null,
        channel: null,
        userHost: null,
        replyUserId: null,
        replyUserHost: null,
        renoteUserId: null,
        renoteUserHost: null,
        renoteChannelId: null,
        ...override
    };
}
const dummyUser1 = generateDummyUser();
const dummyUser2 = generateDummyUser({
    id: 'dummy-user-2',
    updatedAt: new Date(Date.now() - oneDayMillis * 30),
    lastFetchedAt: new Date(Date.now() - oneDayMillis),
    lastActiveDate: new Date(Date.now() - oneDayMillis),
    username: 'dummy2',
    usernameLower: 'dummy2',
    name: 'DummyUser2',
    followersCount: 40,
    followingCount: 50,
    notesCount: 900
});
const dummyUser3 = generateDummyUser({
    id: 'dummy-user-3',
    updatedAt: new Date(Date.now() - oneDayMillis * 15),
    lastFetchedAt: new Date(Date.now() - oneDayMillis * 2),
    lastActiveDate: new Date(Date.now() - oneDayMillis * 2),
    username: 'dummy3',
    usernameLower: 'dummy3',
    name: 'DummyUser3',
    followersCount: 60,
    followingCount: 70,
    notesCount: 15900
});
export class WebhookTestService {
    customEmojiService;
    userWebhookService;
    systemWebhookService;
    queueService;
    static NoSuchWebhookError = class extends Error {
    };
    constructor(customEmojiService, userWebhookService, systemWebhookService, queueService){
        this.customEmojiService = customEmojiService;
        this.userWebhookService = userWebhookService;
        this.systemWebhookService = systemWebhookService;
        this.queueService = queueService;
    }
    /**
	 * UserWebhookのテスト送信を行う.
	 * 送信されるペイロードはいずれもダミーの値で、実際にはデータベース上に存在しない.
	 *
	 * また、この関数経由で送信されるWebhookは以下の設定を無視する.
	 * - Webhookそのものの有効・無効設定（active）
	 * - 送信対象イベント（on）に関する設定
	 */ async testUserWebhook(params, sender) {
        const webhooks = await this.userWebhookService.fetchWebhooks({
            ids: [
                params.webhookId
            ]
        }).then((it)=>it.filter((it)=>it.userId === sender?.id));
        if (webhooks.length === 0) {
            throw new WebhookTestService.NoSuchWebhookError();
        }
        const webhook = webhooks[0];
        const send = (type, contents)=>{
            const merged = {
                ...webhook,
                ...params.override
            };
            // テスト目的なのでUserWebhookServiceの機能を経由せず直接キューに追加する（チェック処理などをスキップする意図）.
            // また、Jobの試行回数も1回だけ.
            this.queueService.userWebhookDeliver(merged, type, contents, {
                attempts: 1
            });
        };
        const dummyNote1 = generateDummyNote({
            userId: dummyUser1.id,
            user: dummyUser1
        });
        const dummyReply1 = generateDummyNote({
            id: 'dummy-reply-1',
            replyId: dummyNote1.id,
            reply: dummyNote1,
            userId: dummyUser1.id,
            user: dummyUser1
        });
        const dummyRenote1 = generateDummyNote({
            id: 'dummy-renote-1',
            renoteId: dummyNote1.id,
            renote: dummyNote1,
            userId: dummyUser2.id,
            user: dummyUser2,
            text: null
        });
        const dummyMention1 = generateDummyNote({
            id: 'dummy-mention-1',
            userId: dummyUser1.id,
            user: dummyUser1,
            text: `@${dummyUser2.username} This is a mention to you.`,
            mentions: [
                dummyUser2.id
            ]
        });
        switch(params.type){
            case 'note':
                {
                    send('note', {
                        note: await this.toPackedNote(dummyNote1)
                    });
                    break;
                }
            case 'reply':
                {
                    send('reply', {
                        note: await this.toPackedNote(dummyReply1)
                    });
                    break;
                }
            case 'renote':
                {
                    send('renote', {
                        note: await this.toPackedNote(dummyRenote1)
                    });
                    break;
                }
            case 'mention':
                {
                    send('mention', {
                        note: await this.toPackedNote(dummyMention1)
                    });
                    break;
                }
            case 'follow':
                {
                    send('follow', {
                        user: await this.toPackedUserDetailedNotMe(dummyUser1)
                    });
                    break;
                }
            case 'followed':
                {
                    send('followed', {
                        user: await this.toPackedUserLite(dummyUser2)
                    });
                    break;
                }
            case 'unfollow':
                {
                    send('unfollow', {
                        user: await this.toPackedUserDetailedNotMe(dummyUser3)
                    });
                    break;
                }
            // まだ実装されていない (#9485)
            case 'reaction':
                return;
            default:
                {
                    const _exhaustiveAssertion = params.type;
                    return;
                }
        }
    }
    /**
	 * SystemWebhookのテスト送信を行う.
	 * 送信されるペイロードはいずれもダミーの値で、実際にはデータベース上に存在しない.
	 *
	 * また、この関数経由で送信されるWebhookは以下の設定を無視する.
	 * - Webhookそのものの有効・無効設定（isActive）
	 * - 送信対象イベント（on）に関する設定
	 */ async testSystemWebhook(params) {
        const webhooks = await this.systemWebhookService.fetchSystemWebhooks({
            ids: [
                params.webhookId
            ]
        });
        if (webhooks.length === 0) {
            throw new WebhookTestService.NoSuchWebhookError();
        }
        const webhook = webhooks[0];
        const send = (type, contents)=>{
            const merged = {
                ...webhook,
                ...params.override
            };
            // テスト目的なのでSystemWebhookServiceの機能を経由せず直接キューに追加する（チェック処理などをスキップする意図）.
            // また、Jobの試行回数も1回だけ.
            this.queueService.systemWebhookDeliver(merged, type, contents, {
                attempts: 1
            });
        };
        switch(params.type){
            case 'abuseReport':
                {
                    send('abuseReport', await this.generateAbuseReport({
                        targetUserId: dummyUser1.id,
                        targetUser: dummyUser1,
                        reporterId: dummyUser2.id,
                        reporter: dummyUser2
                    }));
                    break;
                }
            case 'abuseReportResolved':
                {
                    send('abuseReportResolved', await this.generateAbuseReport({
                        targetUserId: dummyUser1.id,
                        targetUser: dummyUser1,
                        reporterId: dummyUser2.id,
                        reporter: dummyUser2,
                        assigneeId: dummyUser3.id,
                        assignee: dummyUser3,
                        resolved: true
                    }));
                    break;
                }
            case 'userCreated':
                {
                    send('userCreated', await this.toPackedUserLite(dummyUser1));
                    break;
                }
            case 'inactiveModeratorsWarning':
                {
                    const dummyTime = {
                        time: 100000,
                        asDays: 1,
                        asHours: 24
                    };
                    send('inactiveModeratorsWarning', {
                        remainingTime: dummyTime
                    });
                    break;
                }
            case 'inactiveModeratorsInvitationOnlyChanged':
                {
                    send('inactiveModeratorsInvitationOnlyChanged', {});
                    break;
                }
            default:
                {
                    const _exhaustiveAssertion = params.type;
                    return;
                }
        }
    }
    async generateAbuseReport(override) {
        const result = {
            id: 'dummy-abuse-report1',
            targetUserId: 'dummy-target-user',
            targetUser: null,
            reporterId: 'dummy-reporter-user',
            reporter: null,
            assigneeId: null,
            assignee: null,
            resolved: false,
            forwarded: false,
            comment: 'This is a dummy report for testing purposes.',
            targetUserHost: null,
            reporterHost: null,
            resolvedAs: null,
            moderationNote: 'foo',
            ...override
        };
        return {
            ...result,
            targetUser: result.targetUser ? await this.toPackedUserLite(result.targetUser) : null,
            reporter: result.reporter ? await this.toPackedUserLite(result.reporter) : null,
            assignee: result.assignee ? await this.toPackedUserLite(result.assignee) : null
        };
    }
    async toPackedNote(note, detail = true, override) {
        return {
            id: note.id,
            createdAt: new Date().toISOString(),
            deletedAt: null,
            text: note.text,
            cw: note.cw,
            userId: note.userId,
            user: await this.toPackedUserLite(note.user ?? generateDummyUser()),
            replyId: note.replyId,
            renoteId: note.renoteId,
            isHidden: false,
            visibility: note.visibility,
            mentions: note.mentions,
            visibleUserIds: note.visibleUserIds,
            fileIds: note.fileIds,
            files: [],
            tags: note.tags,
            poll: null,
            emojis: await this.customEmojiService.populateEmojis(note.emojis, note.userHost),
            channelId: note.channelId,
            channel: note.channel,
            localOnly: note.localOnly,
            reactionAcceptance: note.reactionAcceptance,
            reactionEmojis: {},
            reactions: {},
            reactionCount: 0,
            renoteCount: note.renoteCount,
            repliesCount: note.repliesCount,
            uri: note.uri ?? undefined,
            url: note.url ?? undefined,
            reactionAndUserPairCache: note.reactionAndUserPairCache,
            ...detail ? {
                clippedCount: note.clippedCount,
                reply: note.reply ? await this.toPackedNote(note.reply, false) : null,
                renote: note.renote ? await this.toPackedNote(note.renote, true) : null,
                myReaction: null
            } : {},
            ...override
        };
    }
    async toPackedUserLite(user, override) {
        return {
            id: user.id,
            name: user.name,
            username: user.username,
            host: user.host,
            avatarUrl: (user.avatarId == null ? null : user.avatarUrl) ?? '',
            avatarBlurhash: user.avatarId == null ? null : user.avatarBlurhash,
            avatarDecorations: user.avatarDecorations.map((it)=>({
                    id: it.id,
                    angle: it.angle,
                    flipH: it.flipH,
                    url: 'https://example.com/dummy-image001.png',
                    offsetX: it.offsetX,
                    offsetY: it.offsetY
                })),
            isBot: user.isBot,
            isCat: user.isCat,
            emojis: await this.customEmojiService.populateEmojis(user.emojis, user.host),
            onlineStatus: 'active',
            badgeRoles: [],
            ...override
        };
    }
    async toPackedUserDetailedNotMe(user, override) {
        return {
            ...await this.toPackedUserLite(user),
            url: null,
            uri: null,
            movedTo: null,
            alsoKnownAs: [],
            createdAt: new Date().toISOString(),
            updatedAt: user.updatedAt?.toISOString() ?? null,
            lastFetchedAt: user.lastFetchedAt?.toISOString() ?? null,
            bannerUrl: user.bannerId == null ? null : user.bannerUrl,
            bannerBlurhash: user.bannerId == null ? null : user.bannerBlurhash,
            isLocked: user.isLocked,
            isSilenced: false,
            isSuspended: user.isSuspended,
            description: null,
            location: null,
            birthday: null,
            lang: null,
            fields: [],
            verifiedLinks: [],
            followersCount: user.followersCount,
            followingCount: user.followingCount,
            notesCount: user.notesCount,
            pinnedNoteIds: [],
            pinnedNotes: [],
            pinnedPageId: null,
            pinnedPage: null,
            publicReactions: true,
            followersVisibility: 'public',
            followingVisibility: 'public',
            chatScope: 'mutual',
            canChat: true,
            twoFactorEnabled: false,
            usePasswordLessLogin: false,
            securityKeys: false,
            roles: [],
            memo: null,
            moderationNote: undefined,
            isFollowing: false,
            isFollowed: false,
            hasPendingFollowRequestFromYou: false,
            hasPendingFollowRequestToYou: false,
            isBlocking: false,
            isBlocked: false,
            isMuted: false,
            isRenoteMuted: false,
            notify: 'none',
            withReplies: true,
            ...override
        };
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
], WebhookTestService.prototype, "testUserWebhook", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], WebhookTestService.prototype, "testSystemWebhook", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof Partial === "undefined" ? Object : Partial
    ]),
    _ts_metadata("design:returntype", Promise)
], WebhookTestService.prototype, "generateAbuseReport", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiNote === "undefined" ? Object : MiNote,
        void 0,
        typeof Packed === "undefined" ? Object : Packed
    ]),
    _ts_metadata("design:returntype", Promise)
], WebhookTestService.prototype, "toPackedNote", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiUser === "undefined" ? Object : MiUser,
        typeof Packed === "undefined" ? Object : Packed
    ]),
    _ts_metadata("design:returntype", Promise)
], WebhookTestService.prototype, "toPackedUserLite", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiUser === "undefined" ? Object : MiUser,
        typeof Packed === "undefined" ? Object : Packed
    ]),
    _ts_metadata("design:returntype", Promise)
], WebhookTestService.prototype, "toPackedUserDetailedNotMe", null);
WebhookTestService = _ts_decorate([
    Injectable(),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof CustomEmojiService === "undefined" ? Object : CustomEmojiService,
        typeof UserWebhookService === "undefined" ? Object : UserWebhookService,
        typeof SystemWebhookService === "undefined" ? Object : SystemWebhookService,
        typeof QueueService === "undefined" ? Object : QueueService
    ])
], WebhookTestService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9jb3JlL1dlYmhvb2tUZXN0U2VydmljZS50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB7IE1pQWJ1c2VVc2VyUmVwb3J0LCBNaU5vdGUsIE1pVXNlciwgTWlXZWJob29rIH0gZnJvbSAnQC9tb2RlbHMvXy5qcyc7XG5pbXBvcnQgeyBiaW5kVGhpcyB9IGZyb20gJ0AvZGVjb3JhdG9ycy5qcyc7XG5pbXBvcnQgeyBNaVN5c3RlbVdlYmhvb2ssIHR5cGUgU3lzdGVtV2ViaG9va0V2ZW50VHlwZSB9IGZyb20gJ0AvbW9kZWxzL1N5c3RlbVdlYmhvb2suanMnO1xuaW1wb3J0IHsgdHlwZSBBYnVzZVJlcG9ydFBheWxvYWQsIFN5c3RlbVdlYmhvb2tQYXlsb2FkLCBTeXN0ZW1XZWJob29rU2VydmljZSB9IGZyb20gJ0AvY29yZS9TeXN0ZW1XZWJob29rU2VydmljZS5qcyc7XG5pbXBvcnQgeyB0eXBlIFBhY2tlZCB9IGZyb20gJ0AvbWlzYy9qc29uLXNjaGVtYS5qcyc7XG5pbXBvcnQgeyB0eXBlIFdlYmhvb2tFdmVudFR5cGVzIH0gZnJvbSAnQC9tb2RlbHMvV2ViaG9vay5qcyc7XG5pbXBvcnQgeyBDdXN0b21FbW9qaVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvQ3VzdG9tRW1vamlTZXJ2aWNlLmpzJztcbmltcG9ydCB7IHR5cGUgVXNlcldlYmhvb2tQYXlsb2FkLCBVc2VyV2ViaG9va1NlcnZpY2UgfSBmcm9tICdAL2NvcmUvVXNlcldlYmhvb2tTZXJ2aWNlLmpzJztcbmltcG9ydCB7IFF1ZXVlU2VydmljZSB9IGZyb20gJ0AvY29yZS9RdWV1ZVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgTW9kZXJhdG9ySW5hY3Rpdml0eVJlbWFpbmluZ1RpbWUgfSBmcm9tICdAL3F1ZXVlL3Byb2Nlc3NvcnMvQ2hlY2tNb2RlcmF0b3JzQWN0aXZpdHlQcm9jZXNzb3JTZXJ2aWNlLmpzJztcblxuY29uc3Qgb25lRGF5TWlsbGlzID0gMjQgKiA2MCAqIDYwICogMTAwMDtcblxuZnVuY3Rpb24gZ2VuZXJhdGVEdW1teVVzZXIob3ZlcnJpZGU/OiBQYXJ0aWFsPE1pVXNlcj4pOiBNaVVzZXIge1xuXHRyZXR1cm4ge1xuXHRcdGlkOiAnZHVtbXktdXNlci0xJyxcblx0XHR1cGRhdGVkQXQ6IG5ldyBEYXRlKERhdGUubm93KCkgLSBvbmVEYXlNaWxsaXMgKiA3KSxcblx0XHRsYXN0RmV0Y2hlZEF0OiBuZXcgRGF0ZShEYXRlLm5vdygpIC0gb25lRGF5TWlsbGlzICogNSksXG5cdFx0bGFzdEFjdGl2ZURhdGU6IG5ldyBEYXRlKERhdGUubm93KCkgLSBvbmVEYXlNaWxsaXMgKiAzKSxcblx0XHRoaWRlT25saW5lU3RhdHVzOiBmYWxzZSxcblx0XHR1c2VybmFtZTogJ2R1bW15MScsXG5cdFx0dXNlcm5hbWVMb3dlcjogJ2R1bW15MScsXG5cdFx0bmFtZTogJ0R1bW15VXNlcjEnLFxuXHRcdGZvbGxvd2Vyc0NvdW50OiAxMCxcblx0XHRmb2xsb3dpbmdDb3VudDogNSxcblx0XHRtb3ZlZFRvVXJpOiBudWxsLFxuXHRcdG1vdmVkQXQ6IG51bGwsXG5cdFx0YWxzb0tub3duQXM6IG51bGwsXG5cdFx0bm90ZXNDb3VudDogMzAsXG5cdFx0YXZhdGFySWQ6IG51bGwsXG5cdFx0YXZhdGFyOiBudWxsLFxuXHRcdGJhbm5lcklkOiBudWxsLFxuXHRcdGJhbm5lcjogbnVsbCxcblx0XHRhdmF0YXJVcmw6IG51bGwsXG5cdFx0YmFubmVyVXJsOiBudWxsLFxuXHRcdGF2YXRhckJsdXJoYXNoOiBudWxsLFxuXHRcdGJhbm5lckJsdXJoYXNoOiBudWxsLFxuXHRcdGF2YXRhckRlY29yYXRpb25zOiBbXSxcblx0XHR0YWdzOiBbXSxcblx0XHRpc1N1c3BlbmRlZDogZmFsc2UsXG5cdFx0aXNMb2NrZWQ6IGZhbHNlLFxuXHRcdGlzQm90OiBmYWxzZSxcblx0XHRpc0NhdDogdHJ1ZSxcblx0XHRpc0V4cGxvcmFibGU6IHRydWUsXG5cdFx0aXNIaWJlcm5hdGVkOiBmYWxzZSxcblx0XHRpc0RlbGV0ZWQ6IGZhbHNlLFxuXHRcdHJlcXVpcmVTaWduaW5Ub1ZpZXdDb250ZW50czogZmFsc2UsXG5cdFx0bWFrZU5vdGVzRm9sbG93ZXJzT25seUJlZm9yZTogbnVsbCxcblx0XHRtYWtlTm90ZXNIaWRkZW5CZWZvcmU6IG51bGwsXG5cdFx0Y2hhdFNjb3BlOiAnbXV0dWFsJyxcblx0XHRlbW9qaXM6IFtdLFxuXHRcdHNjb3JlOiAwLFxuXHRcdGhvc3Q6IG51bGwsXG5cdFx0aW5ib3g6IG51bGwsXG5cdFx0c2hhcmVkSW5ib3g6IG51bGwsXG5cdFx0ZmVhdHVyZWQ6IG51bGwsXG5cdFx0dXJpOiBudWxsLFxuXHRcdGZvbGxvd2Vyc1VyaTogbnVsbCxcblx0XHR0b2tlbjogbnVsbCxcblx0XHQuLi5vdmVycmlkZSxcblx0fTtcbn1cblxuZnVuY3Rpb24gZ2VuZXJhdGVEdW1teU5vdGUob3ZlcnJpZGU/OiBQYXJ0aWFsPE1pTm90ZT4pOiBNaU5vdGUge1xuXHRyZXR1cm4ge1xuXHRcdGlkOiAnZHVtbXktbm90ZS0xJyxcblx0XHRyZXBseUlkOiBudWxsLFxuXHRcdHJlcGx5OiBudWxsLFxuXHRcdHJlbm90ZUlkOiBudWxsLFxuXHRcdHJlbm90ZTogbnVsbCxcblx0XHR0aHJlYWRJZDogbnVsbCxcblx0XHR0ZXh0OiAnVGhpcyBpcyBhIGR1bW15IG5vdGUgZm9yIHRlc3RpbmcgcHVycG9zZXMuJyxcblx0XHRuYW1lOiBudWxsLFxuXHRcdGN3OiBudWxsLFxuXHRcdHVzZXJJZDogJ2R1bW15LXVzZXItMScsXG5cdFx0dXNlcjogbnVsbCxcblx0XHRsb2NhbE9ubHk6IHRydWUsXG5cdFx0cmVhY3Rpb25BY2NlcHRhbmNlOiAnbGlrZU9ubHknLFxuXHRcdHJlbm90ZUNvdW50OiAxMCxcblx0XHRyZXBsaWVzQ291bnQ6IDUsXG5cdFx0Y2xpcHBlZENvdW50OiAwLFxuXHRcdHBhZ2VDb3VudDogMCxcblx0XHRyZWFjdGlvbnM6IHt9LFxuXHRcdHZpc2liaWxpdHk6ICdwdWJsaWMnLFxuXHRcdHVyaTogbnVsbCxcblx0XHR1cmw6IG51bGwsXG5cdFx0ZmlsZUlkczogW10sXG5cdFx0YXR0YWNoZWRGaWxlVHlwZXM6IFtdLFxuXHRcdHZpc2libGVVc2VySWRzOiBbXSxcblx0XHRtZW50aW9uczogW10sXG5cdFx0bWVudGlvbmVkUmVtb3RlVXNlcnM6ICdbXScsXG5cdFx0cmVhY3Rpb25BbmRVc2VyUGFpckNhY2hlOiBbXSxcblx0XHRlbW9qaXM6IFtdLFxuXHRcdHRhZ3M6IFtdLFxuXHRcdGhhc1BvbGw6IGZhbHNlLFxuXHRcdGNoYW5uZWxJZDogbnVsbCxcblx0XHRjaGFubmVsOiBudWxsLFxuXHRcdHVzZXJIb3N0OiBudWxsLFxuXHRcdHJlcGx5VXNlcklkOiBudWxsLFxuXHRcdHJlcGx5VXNlckhvc3Q6IG51bGwsXG5cdFx0cmVub3RlVXNlcklkOiBudWxsLFxuXHRcdHJlbm90ZVVzZXJIb3N0OiBudWxsLFxuXHRcdHJlbm90ZUNoYW5uZWxJZDogbnVsbCxcblx0XHQuLi5vdmVycmlkZSxcblx0fTtcbn1cblxuY29uc3QgZHVtbXlVc2VyMSA9IGdlbmVyYXRlRHVtbXlVc2VyKCk7XG5jb25zdCBkdW1teVVzZXIyID0gZ2VuZXJhdGVEdW1teVVzZXIoe1xuXHRpZDogJ2R1bW15LXVzZXItMicsXG5cdHVwZGF0ZWRBdDogbmV3IERhdGUoRGF0ZS5ub3coKSAtIG9uZURheU1pbGxpcyAqIDMwKSxcblx0bGFzdEZldGNoZWRBdDogbmV3IERhdGUoRGF0ZS5ub3coKSAtIG9uZURheU1pbGxpcyksXG5cdGxhc3RBY3RpdmVEYXRlOiBuZXcgRGF0ZShEYXRlLm5vdygpIC0gb25lRGF5TWlsbGlzKSxcblx0dXNlcm5hbWU6ICdkdW1teTInLFxuXHR1c2VybmFtZUxvd2VyOiAnZHVtbXkyJyxcblx0bmFtZTogJ0R1bW15VXNlcjInLFxuXHRmb2xsb3dlcnNDb3VudDogNDAsXG5cdGZvbGxvd2luZ0NvdW50OiA1MCxcblx0bm90ZXNDb3VudDogOTAwLFxufSk7XG5jb25zdCBkdW1teVVzZXIzID0gZ2VuZXJhdGVEdW1teVVzZXIoe1xuXHRpZDogJ2R1bW15LXVzZXItMycsXG5cdHVwZGF0ZWRBdDogbmV3IERhdGUoRGF0ZS5ub3coKSAtIG9uZURheU1pbGxpcyAqIDE1KSxcblx0bGFzdEZldGNoZWRBdDogbmV3IERhdGUoRGF0ZS5ub3coKSAtIG9uZURheU1pbGxpcyAqIDIpLFxuXHRsYXN0QWN0aXZlRGF0ZTogbmV3IERhdGUoRGF0ZS5ub3coKSAtIG9uZURheU1pbGxpcyAqIDIpLFxuXHR1c2VybmFtZTogJ2R1bW15MycsXG5cdHVzZXJuYW1lTG93ZXI6ICdkdW1teTMnLFxuXHRuYW1lOiAnRHVtbXlVc2VyMycsXG5cdGZvbGxvd2Vyc0NvdW50OiA2MCxcblx0Zm9sbG93aW5nQ291bnQ6IDcwLFxuXHRub3Rlc0NvdW50OiAxNTkwMCxcbn0pO1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgY2xhc3MgV2ViaG9va1Rlc3RTZXJ2aWNlIHtcblx0cHVibGljIHN0YXRpYyBOb1N1Y2hXZWJob29rRXJyb3IgPSBjbGFzcyBleHRlbmRzIEVycm9yIHtcblx0fTtcblxuXHRjb25zdHJ1Y3Rvcihcblx0XHRwcml2YXRlIGN1c3RvbUVtb2ppU2VydmljZTogQ3VzdG9tRW1vamlTZXJ2aWNlLFxuXHRcdHByaXZhdGUgdXNlcldlYmhvb2tTZXJ2aWNlOiBVc2VyV2ViaG9va1NlcnZpY2UsXG5cdFx0cHJpdmF0ZSBzeXN0ZW1XZWJob29rU2VydmljZTogU3lzdGVtV2ViaG9va1NlcnZpY2UsXG5cdFx0cHJpdmF0ZSBxdWV1ZVNlcnZpY2U6IFF1ZXVlU2VydmljZSxcblx0KSB7XG5cdH1cblxuXHQvKipcblx0ICogVXNlcldlYmhvb2vjga7jg4bjgrnjg4jpgIHkv6HjgpLooYzjgYYuXG5cdCAqIOmAgeS/oeOBleOCjOOCi+ODmuOCpOODreODvOODieOBr+OBhOOBmuOCjOOCguODgOODn+ODvOOBruWApOOBp+OAgeWun+mam+OBq+OBr+ODh+ODvOOCv+ODmeODvOOCueS4iuOBq+WtmOWcqOOBl+OBquOBhC5cblx0ICpcblx0ICog44G+44Gf44CB44GT44Gu6Zai5pWw57WM55Sx44Gn6YCB5L+h44GV44KM44KLV2ViaG9va+OBr+S7peS4i+OBruioreWumuOCkueEoeimluOBmeOCiy5cblx0ICogLSBXZWJob29r44Gd44Gu44KC44Gu44Gu5pyJ5Yq544O754Sh5Yq56Kit5a6a77yIYWN0aXZl77yJXG5cdCAqIC0g6YCB5L+h5a++6LGh44Kk44OZ44Oz44OI77yIb27vvInjgavplqLjgZnjgovoqK3lrppcblx0ICovXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgdGVzdFVzZXJXZWJob29rPFQgZXh0ZW5kcyBXZWJob29rRXZlbnRUeXBlcz4oXG5cdFx0cGFyYW1zOiB7XG5cdFx0XHR3ZWJob29rSWQ6IE1pV2ViaG9va1snaWQnXSxcblx0XHRcdHR5cGU6IFQsXG5cdFx0XHRvdmVycmlkZT86IFBhcnRpYWw8T21pdDxNaVdlYmhvb2ssICdpZCc+Pixcblx0XHR9LFxuXHRcdHNlbmRlcjogTWlVc2VyIHwgbnVsbCxcblx0KSB7XG5cdFx0Y29uc3Qgd2ViaG9va3MgPSBhd2FpdCB0aGlzLnVzZXJXZWJob29rU2VydmljZS5mZXRjaFdlYmhvb2tzKHsgaWRzOiBbcGFyYW1zLndlYmhvb2tJZF0gfSlcblx0XHRcdC50aGVuKGl0ID0+IGl0LmZpbHRlcihpdCA9PiBpdC51c2VySWQgPT09IHNlbmRlcj8uaWQpKTtcblx0XHRpZiAod2ViaG9va3MubGVuZ3RoID09PSAwKSB7XG5cdFx0XHR0aHJvdyBuZXcgV2ViaG9va1Rlc3RTZXJ2aWNlLk5vU3VjaFdlYmhvb2tFcnJvcigpO1xuXHRcdH1cblxuXHRcdGNvbnN0IHdlYmhvb2sgPSB3ZWJob29rc1swXTtcblx0XHRjb25zdCBzZW5kID0gPFUgZXh0ZW5kcyBXZWJob29rRXZlbnRUeXBlcz4odHlwZTogVSwgY29udGVudHM6IFVzZXJXZWJob29rUGF5bG9hZDxVPikgPT4ge1xuXHRcdFx0Y29uc3QgbWVyZ2VkID0ge1xuXHRcdFx0XHQuLi53ZWJob29rLFxuXHRcdFx0XHQuLi5wYXJhbXMub3ZlcnJpZGUsXG5cdFx0XHR9O1xuXG5cdFx0XHQvLyDjg4bjgrnjg4jnm67nmoTjgarjga7jgadVc2VyV2ViaG9va1NlcnZpY2Xjga7mqZ/og73jgpLntYznlLHjgZvjgZrnm7TmjqXjgq3jg6Xjg7zjgavov73liqDjgZnjgovvvIjjg4Hjgqfjg4Pjgq/lh6bnkIbjgarjganjgpLjgrnjgq3jg4Pjg5fjgZnjgovmhI/lm7PvvIkuXG5cdFx0XHQvLyDjgb7jgZ/jgIFKb2Ljga7oqabooYzlm57mlbDjgoIx5Zue44Gg44GRLlxuXHRcdFx0dGhpcy5xdWV1ZVNlcnZpY2UudXNlcldlYmhvb2tEZWxpdmVyKG1lcmdlZCwgdHlwZSwgY29udGVudHMsIHsgYXR0ZW1wdHM6IDEgfSk7XG5cdFx0fTtcblxuXHRcdGNvbnN0IGR1bW15Tm90ZTEgPSBnZW5lcmF0ZUR1bW15Tm90ZSh7XG5cdFx0XHR1c2VySWQ6IGR1bW15VXNlcjEuaWQsXG5cdFx0XHR1c2VyOiBkdW1teVVzZXIxLFxuXHRcdH0pO1xuXHRcdGNvbnN0IGR1bW15UmVwbHkxID0gZ2VuZXJhdGVEdW1teU5vdGUoe1xuXHRcdFx0aWQ6ICdkdW1teS1yZXBseS0xJyxcblx0XHRcdHJlcGx5SWQ6IGR1bW15Tm90ZTEuaWQsXG5cdFx0XHRyZXBseTogZHVtbXlOb3RlMSxcblx0XHRcdHVzZXJJZDogZHVtbXlVc2VyMS5pZCxcblx0XHRcdHVzZXI6IGR1bW15VXNlcjEsXG5cdFx0fSk7XG5cdFx0Y29uc3QgZHVtbXlSZW5vdGUxID0gZ2VuZXJhdGVEdW1teU5vdGUoe1xuXHRcdFx0aWQ6ICdkdW1teS1yZW5vdGUtMScsXG5cdFx0XHRyZW5vdGVJZDogZHVtbXlOb3RlMS5pZCxcblx0XHRcdHJlbm90ZTogZHVtbXlOb3RlMSxcblx0XHRcdHVzZXJJZDogZHVtbXlVc2VyMi5pZCxcblx0XHRcdHVzZXI6IGR1bW15VXNlcjIsXG5cdFx0XHR0ZXh0OiBudWxsLFxuXHRcdH0pO1xuXHRcdGNvbnN0IGR1bW15TWVudGlvbjEgPSBnZW5lcmF0ZUR1bW15Tm90ZSh7XG5cdFx0XHRpZDogJ2R1bW15LW1lbnRpb24tMScsXG5cdFx0XHR1c2VySWQ6IGR1bW15VXNlcjEuaWQsXG5cdFx0XHR1c2VyOiBkdW1teVVzZXIxLFxuXHRcdFx0dGV4dDogYEAke2R1bW15VXNlcjIudXNlcm5hbWV9IFRoaXMgaXMgYSBtZW50aW9uIHRvIHlvdS5gLFxuXHRcdFx0bWVudGlvbnM6IFtkdW1teVVzZXIyLmlkXSxcblx0XHR9KTtcblxuXHRcdHN3aXRjaCAocGFyYW1zLnR5cGUpIHtcblx0XHRcdGNhc2UgJ25vdGUnOiB7XG5cdFx0XHRcdHNlbmQoJ25vdGUnLCB7IG5vdGU6IGF3YWl0IHRoaXMudG9QYWNrZWROb3RlKGR1bW15Tm90ZTEpIH0pO1xuXHRcdFx0XHRicmVhaztcblx0XHRcdH1cblx0XHRcdGNhc2UgJ3JlcGx5Jzoge1xuXHRcdFx0XHRzZW5kKCdyZXBseScsIHsgbm90ZTogYXdhaXQgdGhpcy50b1BhY2tlZE5vdGUoZHVtbXlSZXBseTEpIH0pO1xuXHRcdFx0XHRicmVhaztcblx0XHRcdH1cblx0XHRcdGNhc2UgJ3Jlbm90ZSc6IHtcblx0XHRcdFx0c2VuZCgncmVub3RlJywgeyBub3RlOiBhd2FpdCB0aGlzLnRvUGFja2VkTm90ZShkdW1teVJlbm90ZTEpIH0pO1xuXHRcdFx0XHRicmVhaztcblx0XHRcdH1cblx0XHRcdGNhc2UgJ21lbnRpb24nOiB7XG5cdFx0XHRcdHNlbmQoJ21lbnRpb24nLCB7IG5vdGU6IGF3YWl0IHRoaXMudG9QYWNrZWROb3RlKGR1bW15TWVudGlvbjEpIH0pO1xuXHRcdFx0XHRicmVhaztcblx0XHRcdH1cblx0XHRcdGNhc2UgJ2ZvbGxvdyc6IHtcblx0XHRcdFx0c2VuZCgnZm9sbG93JywgeyB1c2VyOiBhd2FpdCB0aGlzLnRvUGFja2VkVXNlckRldGFpbGVkTm90TWUoZHVtbXlVc2VyMSkgfSk7XG5cdFx0XHRcdGJyZWFrO1xuXHRcdFx0fVxuXHRcdFx0Y2FzZSAnZm9sbG93ZWQnOiB7XG5cdFx0XHRcdHNlbmQoJ2ZvbGxvd2VkJywgeyB1c2VyOiBhd2FpdCB0aGlzLnRvUGFja2VkVXNlckxpdGUoZHVtbXlVc2VyMikgfSk7XG5cdFx0XHRcdGJyZWFrO1xuXHRcdFx0fVxuXHRcdFx0Y2FzZSAndW5mb2xsb3cnOiB7XG5cdFx0XHRcdHNlbmQoJ3VuZm9sbG93JywgeyB1c2VyOiBhd2FpdCB0aGlzLnRvUGFja2VkVXNlckRldGFpbGVkTm90TWUoZHVtbXlVc2VyMykgfSk7XG5cdFx0XHRcdGJyZWFrO1xuXHRcdFx0fVxuXHRcdFx0Ly8g44G+44Gg5a6f6KOF44GV44KM44Gm44GE44Gq44GEICgjOTQ4NSlcblx0XHRcdGNhc2UgJ3JlYWN0aW9uJzpcblx0XHRcdFx0cmV0dXJuO1xuXHRcdFx0ZGVmYXVsdDoge1xuXHRcdFx0XHRjb25zdCBfZXhoYXVzdGl2ZUFzc2VydGlvbjogbmV2ZXIgPSBwYXJhbXMudHlwZTtcblx0XHRcdFx0cmV0dXJuO1xuXHRcdFx0fVxuXHRcdH1cblx0fVxuXG5cdC8qKlxuXHQgKiBTeXN0ZW1XZWJob29r44Gu44OG44K544OI6YCB5L+h44KS6KGM44GGLlxuXHQgKiDpgIHkv6HjgZXjgozjgovjg5rjgqTjg63jg7zjg4njga/jgYTjgZrjgozjgoLjg4Djg5/jg7zjga7lgKTjgafjgIHlrp/pmpvjgavjga/jg4fjg7zjgr/jg5njg7zjgrnkuIrjgavlrZjlnKjjgZfjgarjgYQuXG5cdCAqXG5cdCAqIOOBvuOBn+OAgeOBk+OBrumWouaVsOe1jOeUseOBp+mAgeS/oeOBleOCjOOCi1dlYmhvb2vjga/ku6XkuIvjga7oqK3lrprjgpLnhKHoppbjgZnjgosuXG5cdCAqIC0gV2ViaG9va+OBneOBruOCguOBruOBruacieWKueODu+eEoeWKueioreWumu+8iGlzQWN0aXZl77yJXG5cdCAqIC0g6YCB5L+h5a++6LGh44Kk44OZ44Oz44OI77yIb27vvInjgavplqLjgZnjgovoqK3lrppcblx0ICovXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgdGVzdFN5c3RlbVdlYmhvb2s8VCBleHRlbmRzIFN5c3RlbVdlYmhvb2tFdmVudFR5cGU+KFxuXHRcdHBhcmFtczoge1xuXHRcdFx0d2ViaG9va0lkOiBNaVN5c3RlbVdlYmhvb2tbJ2lkJ10sXG5cdFx0XHR0eXBlOiBULFxuXHRcdFx0b3ZlcnJpZGU/OiBQYXJ0aWFsPE9taXQ8TWlTeXN0ZW1XZWJob29rLCAnaWQnPj4sXG5cdFx0fSxcblx0KSB7XG5cdFx0Y29uc3Qgd2ViaG9va3MgPSBhd2FpdCB0aGlzLnN5c3RlbVdlYmhvb2tTZXJ2aWNlLmZldGNoU3lzdGVtV2ViaG9va3MoeyBpZHM6IFtwYXJhbXMud2ViaG9va0lkXSB9KTtcblx0XHRpZiAod2ViaG9va3MubGVuZ3RoID09PSAwKSB7XG5cdFx0XHR0aHJvdyBuZXcgV2ViaG9va1Rlc3RTZXJ2aWNlLk5vU3VjaFdlYmhvb2tFcnJvcigpO1xuXHRcdH1cblxuXHRcdGNvbnN0IHdlYmhvb2sgPSB3ZWJob29rc1swXTtcblx0XHRjb25zdCBzZW5kID0gPFUgZXh0ZW5kcyBTeXN0ZW1XZWJob29rRXZlbnRUeXBlPih0eXBlOiBVLCBjb250ZW50czogU3lzdGVtV2ViaG9va1BheWxvYWQ8VT4pID0+IHtcblx0XHRcdGNvbnN0IG1lcmdlZCA9IHtcblx0XHRcdFx0Li4ud2ViaG9vayxcblx0XHRcdFx0Li4ucGFyYW1zLm92ZXJyaWRlLFxuXHRcdFx0fTtcblxuXHRcdFx0Ly8g44OG44K544OI55uu55qE44Gq44Gu44GnU3lzdGVtV2ViaG9va1NlcnZpY2Xjga7mqZ/og73jgpLntYznlLHjgZvjgZrnm7TmjqXjgq3jg6Xjg7zjgavov73liqDjgZnjgovvvIjjg4Hjgqfjg4Pjgq/lh6bnkIbjgarjganjgpLjgrnjgq3jg4Pjg5fjgZnjgovmhI/lm7PvvIkuXG5cdFx0XHQvLyDjgb7jgZ/jgIFKb2Ljga7oqabooYzlm57mlbDjgoIx5Zue44Gg44GRLlxuXHRcdFx0dGhpcy5xdWV1ZVNlcnZpY2Uuc3lzdGVtV2ViaG9va0RlbGl2ZXIobWVyZ2VkLCB0eXBlLCBjb250ZW50cywgeyBhdHRlbXB0czogMSB9KTtcblx0XHR9O1xuXG5cdFx0c3dpdGNoIChwYXJhbXMudHlwZSkge1xuXHRcdFx0Y2FzZSAnYWJ1c2VSZXBvcnQnOiB7XG5cdFx0XHRcdHNlbmQoJ2FidXNlUmVwb3J0JywgYXdhaXQgdGhpcy5nZW5lcmF0ZUFidXNlUmVwb3J0KHtcblx0XHRcdFx0XHR0YXJnZXRVc2VySWQ6IGR1bW15VXNlcjEuaWQsXG5cdFx0XHRcdFx0dGFyZ2V0VXNlcjogZHVtbXlVc2VyMSxcblx0XHRcdFx0XHRyZXBvcnRlcklkOiBkdW1teVVzZXIyLmlkLFxuXHRcdFx0XHRcdHJlcG9ydGVyOiBkdW1teVVzZXIyLFxuXHRcdFx0XHR9KSk7XG5cdFx0XHRcdGJyZWFrO1xuXHRcdFx0fVxuXHRcdFx0Y2FzZSAnYWJ1c2VSZXBvcnRSZXNvbHZlZCc6IHtcblx0XHRcdFx0c2VuZCgnYWJ1c2VSZXBvcnRSZXNvbHZlZCcsIGF3YWl0IHRoaXMuZ2VuZXJhdGVBYnVzZVJlcG9ydCh7XG5cdFx0XHRcdFx0dGFyZ2V0VXNlcklkOiBkdW1teVVzZXIxLmlkLFxuXHRcdFx0XHRcdHRhcmdldFVzZXI6IGR1bW15VXNlcjEsXG5cdFx0XHRcdFx0cmVwb3J0ZXJJZDogZHVtbXlVc2VyMi5pZCxcblx0XHRcdFx0XHRyZXBvcnRlcjogZHVtbXlVc2VyMixcblx0XHRcdFx0XHRhc3NpZ25lZUlkOiBkdW1teVVzZXIzLmlkLFxuXHRcdFx0XHRcdGFzc2lnbmVlOiBkdW1teVVzZXIzLFxuXHRcdFx0XHRcdHJlc29sdmVkOiB0cnVlLFxuXHRcdFx0XHR9KSk7XG5cdFx0XHRcdGJyZWFrO1xuXHRcdFx0fVxuXHRcdFx0Y2FzZSAndXNlckNyZWF0ZWQnOiB7XG5cdFx0XHRcdHNlbmQoJ3VzZXJDcmVhdGVkJywgYXdhaXQgdGhpcy50b1BhY2tlZFVzZXJMaXRlKGR1bW15VXNlcjEpKTtcblx0XHRcdFx0YnJlYWs7XG5cdFx0XHR9XG5cdFx0XHRjYXNlICdpbmFjdGl2ZU1vZGVyYXRvcnNXYXJuaW5nJzoge1xuXHRcdFx0XHRjb25zdCBkdW1teVRpbWU6IE1vZGVyYXRvckluYWN0aXZpdHlSZW1haW5pbmdUaW1lID0ge1xuXHRcdFx0XHRcdHRpbWU6IDEwMDAwMCxcblx0XHRcdFx0XHRhc0RheXM6IDEsXG5cdFx0XHRcdFx0YXNIb3VyczogMjQsXG5cdFx0XHRcdH07XG5cblx0XHRcdFx0c2VuZCgnaW5hY3RpdmVNb2RlcmF0b3JzV2FybmluZycsIHtcblx0XHRcdFx0XHRyZW1haW5pbmdUaW1lOiBkdW1teVRpbWUsXG5cdFx0XHRcdH0pO1xuXHRcdFx0XHRicmVhaztcblx0XHRcdH1cblx0XHRcdGNhc2UgJ2luYWN0aXZlTW9kZXJhdG9yc0ludml0YXRpb25Pbmx5Q2hhbmdlZCc6IHtcblx0XHRcdFx0c2VuZCgnaW5hY3RpdmVNb2RlcmF0b3JzSW52aXRhdGlvbk9ubHlDaGFuZ2VkJywge30pO1xuXHRcdFx0XHRicmVhaztcblx0XHRcdH1cblx0XHRcdGRlZmF1bHQ6IHtcblx0XHRcdFx0Y29uc3QgX2V4aGF1c3RpdmVBc3NlcnRpb246IG5ldmVyID0gcGFyYW1zLnR5cGU7XG5cdFx0XHRcdHJldHVybjtcblx0XHRcdH1cblx0XHR9XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHJpdmF0ZSBhc3luYyBnZW5lcmF0ZUFidXNlUmVwb3J0KG92ZXJyaWRlPzogUGFydGlhbDxNaUFidXNlVXNlclJlcG9ydD4pOiBQcm9taXNlPEFidXNlUmVwb3J0UGF5bG9hZD4ge1xuXHRcdGNvbnN0IHJlc3VsdDogTWlBYnVzZVVzZXJSZXBvcnQgPSB7XG5cdFx0XHRpZDogJ2R1bW15LWFidXNlLXJlcG9ydDEnLFxuXHRcdFx0dGFyZ2V0VXNlcklkOiAnZHVtbXktdGFyZ2V0LXVzZXInLFxuXHRcdFx0dGFyZ2V0VXNlcjogbnVsbCxcblx0XHRcdHJlcG9ydGVySWQ6ICdkdW1teS1yZXBvcnRlci11c2VyJyxcblx0XHRcdHJlcG9ydGVyOiBudWxsLFxuXHRcdFx0YXNzaWduZWVJZDogbnVsbCxcblx0XHRcdGFzc2lnbmVlOiBudWxsLFxuXHRcdFx0cmVzb2x2ZWQ6IGZhbHNlLFxuXHRcdFx0Zm9yd2FyZGVkOiBmYWxzZSxcblx0XHRcdGNvbW1lbnQ6ICdUaGlzIGlzIGEgZHVtbXkgcmVwb3J0IGZvciB0ZXN0aW5nIHB1cnBvc2VzLicsXG5cdFx0XHR0YXJnZXRVc2VySG9zdDogbnVsbCxcblx0XHRcdHJlcG9ydGVySG9zdDogbnVsbCxcblx0XHRcdHJlc29sdmVkQXM6IG51bGwsXG5cdFx0XHRtb2RlcmF0aW9uTm90ZTogJ2ZvbycsXG5cdFx0XHQuLi5vdmVycmlkZSxcblx0XHR9O1xuXG5cdFx0cmV0dXJuIHtcblx0XHRcdC4uLnJlc3VsdCxcblx0XHRcdHRhcmdldFVzZXI6IHJlc3VsdC50YXJnZXRVc2VyID8gYXdhaXQgdGhpcy50b1BhY2tlZFVzZXJMaXRlKHJlc3VsdC50YXJnZXRVc2VyKSA6IG51bGwsXG5cdFx0XHRyZXBvcnRlcjogcmVzdWx0LnJlcG9ydGVyID8gYXdhaXQgdGhpcy50b1BhY2tlZFVzZXJMaXRlKHJlc3VsdC5yZXBvcnRlcikgOiBudWxsLFxuXHRcdFx0YXNzaWduZWU6IHJlc3VsdC5hc3NpZ25lZSA/IGF3YWl0IHRoaXMudG9QYWNrZWRVc2VyTGl0ZShyZXN1bHQuYXNzaWduZWUpIDogbnVsbCxcblx0XHR9O1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHByaXZhdGUgYXN5bmMgdG9QYWNrZWROb3RlKG5vdGU6IE1pTm90ZSwgZGV0YWlsID0gdHJ1ZSwgb3ZlcnJpZGU/OiBQYWNrZWQ8J05vdGUnPik6IFByb21pc2U8UGFja2VkPCdOb3RlJz4+IHtcblx0XHRyZXR1cm4ge1xuXHRcdFx0aWQ6IG5vdGUuaWQsXG5cdFx0XHRjcmVhdGVkQXQ6IG5ldyBEYXRlKCkudG9JU09TdHJpbmcoKSxcblx0XHRcdGRlbGV0ZWRBdDogbnVsbCxcblx0XHRcdHRleHQ6IG5vdGUudGV4dCxcblx0XHRcdGN3OiBub3RlLmN3LFxuXHRcdFx0dXNlcklkOiBub3RlLnVzZXJJZCxcblx0XHRcdHVzZXI6IGF3YWl0IHRoaXMudG9QYWNrZWRVc2VyTGl0ZShub3RlLnVzZXIgPz8gZ2VuZXJhdGVEdW1teVVzZXIoKSksXG5cdFx0XHRyZXBseUlkOiBub3RlLnJlcGx5SWQsXG5cdFx0XHRyZW5vdGVJZDogbm90ZS5yZW5vdGVJZCxcblx0XHRcdGlzSGlkZGVuOiBmYWxzZSxcblx0XHRcdHZpc2liaWxpdHk6IG5vdGUudmlzaWJpbGl0eSxcblx0XHRcdG1lbnRpb25zOiBub3RlLm1lbnRpb25zLFxuXHRcdFx0dmlzaWJsZVVzZXJJZHM6IG5vdGUudmlzaWJsZVVzZXJJZHMsXG5cdFx0XHRmaWxlSWRzOiBub3RlLmZpbGVJZHMsXG5cdFx0XHRmaWxlczogW10sXG5cdFx0XHR0YWdzOiBub3RlLnRhZ3MsXG5cdFx0XHRwb2xsOiBudWxsLFxuXHRcdFx0ZW1vamlzOiBhd2FpdCB0aGlzLmN1c3RvbUVtb2ppU2VydmljZS5wb3B1bGF0ZUVtb2ppcyhub3RlLmVtb2ppcywgbm90ZS51c2VySG9zdCksXG5cdFx0XHRjaGFubmVsSWQ6IG5vdGUuY2hhbm5lbElkLFxuXHRcdFx0Y2hhbm5lbDogbm90ZS5jaGFubmVsLFxuXHRcdFx0bG9jYWxPbmx5OiBub3RlLmxvY2FsT25seSxcblx0XHRcdHJlYWN0aW9uQWNjZXB0YW5jZTogbm90ZS5yZWFjdGlvbkFjY2VwdGFuY2UsXG5cdFx0XHRyZWFjdGlvbkVtb2ppczoge30sXG5cdFx0XHRyZWFjdGlvbnM6IHt9LFxuXHRcdFx0cmVhY3Rpb25Db3VudDogMCxcblx0XHRcdHJlbm90ZUNvdW50OiBub3RlLnJlbm90ZUNvdW50LFxuXHRcdFx0cmVwbGllc0NvdW50OiBub3RlLnJlcGxpZXNDb3VudCxcblx0XHRcdHVyaTogbm90ZS51cmkgPz8gdW5kZWZpbmVkLFxuXHRcdFx0dXJsOiBub3RlLnVybCA/PyB1bmRlZmluZWQsXG5cdFx0XHRyZWFjdGlvbkFuZFVzZXJQYWlyQ2FjaGU6IG5vdGUucmVhY3Rpb25BbmRVc2VyUGFpckNhY2hlLFxuXHRcdFx0Li4uKGRldGFpbCA/IHtcblx0XHRcdFx0Y2xpcHBlZENvdW50OiBub3RlLmNsaXBwZWRDb3VudCxcblx0XHRcdFx0cmVwbHk6IG5vdGUucmVwbHkgPyBhd2FpdCB0aGlzLnRvUGFja2VkTm90ZShub3RlLnJlcGx5LCBmYWxzZSkgOiBudWxsLFxuXHRcdFx0XHRyZW5vdGU6IG5vdGUucmVub3RlID8gYXdhaXQgdGhpcy50b1BhY2tlZE5vdGUobm90ZS5yZW5vdGUsIHRydWUpIDogbnVsbCxcblx0XHRcdFx0bXlSZWFjdGlvbjogbnVsbCxcblx0XHRcdH0gOiB7fSksXG5cdFx0XHQuLi5vdmVycmlkZSxcblx0XHR9O1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHByaXZhdGUgYXN5bmMgdG9QYWNrZWRVc2VyTGl0ZSh1c2VyOiBNaVVzZXIsIG92ZXJyaWRlPzogUGFja2VkPCdVc2VyTGl0ZSc+KTogUHJvbWlzZTxQYWNrZWQ8J1VzZXJMaXRlJz4+IHtcblx0XHRyZXR1cm4ge1xuXHRcdFx0aWQ6IHVzZXIuaWQsXG5cdFx0XHRuYW1lOiB1c2VyLm5hbWUsXG5cdFx0XHR1c2VybmFtZTogdXNlci51c2VybmFtZSxcblx0XHRcdGhvc3Q6IHVzZXIuaG9zdCxcblx0XHRcdGF2YXRhclVybDogKHVzZXIuYXZhdGFySWQgPT0gbnVsbCA/IG51bGwgOiB1c2VyLmF2YXRhclVybCkgPz8gJycsXG5cdFx0XHRhdmF0YXJCbHVyaGFzaDogdXNlci5hdmF0YXJJZCA9PSBudWxsID8gbnVsbCA6IHVzZXIuYXZhdGFyQmx1cmhhc2gsXG5cdFx0XHRhdmF0YXJEZWNvcmF0aW9uczogdXNlci5hdmF0YXJEZWNvcmF0aW9ucy5tYXAoaXQgPT4gKHtcblx0XHRcdFx0aWQ6IGl0LmlkLFxuXHRcdFx0XHRhbmdsZTogaXQuYW5nbGUsXG5cdFx0XHRcdGZsaXBIOiBpdC5mbGlwSCxcblx0XHRcdFx0dXJsOiAnaHR0cHM6Ly9leGFtcGxlLmNvbS9kdW1teS1pbWFnZTAwMS5wbmcnLFxuXHRcdFx0XHRvZmZzZXRYOiBpdC5vZmZzZXRYLFxuXHRcdFx0XHRvZmZzZXRZOiBpdC5vZmZzZXRZLFxuXHRcdFx0fSkpLFxuXHRcdFx0aXNCb3Q6IHVzZXIuaXNCb3QsXG5cdFx0XHRpc0NhdDogdXNlci5pc0NhdCxcblx0XHRcdGVtb2ppczogYXdhaXQgdGhpcy5jdXN0b21FbW9qaVNlcnZpY2UucG9wdWxhdGVFbW9qaXModXNlci5lbW9qaXMsIHVzZXIuaG9zdCksXG5cdFx0XHRvbmxpbmVTdGF0dXM6ICdhY3RpdmUnLFxuXHRcdFx0YmFkZ2VSb2xlczogW10sXG5cdFx0XHQuLi5vdmVycmlkZSxcblx0XHR9O1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHByaXZhdGUgYXN5bmMgdG9QYWNrZWRVc2VyRGV0YWlsZWROb3RNZSh1c2VyOiBNaVVzZXIsIG92ZXJyaWRlPzogUGFja2VkPCdVc2VyRGV0YWlsZWROb3RNZSc+KTogUHJvbWlzZTxQYWNrZWQ8J1VzZXJEZXRhaWxlZE5vdE1lJz4+IHtcblx0XHRyZXR1cm4ge1xuXHRcdFx0Li4uYXdhaXQgdGhpcy50b1BhY2tlZFVzZXJMaXRlKHVzZXIpLFxuXHRcdFx0dXJsOiBudWxsLFxuXHRcdFx0dXJpOiBudWxsLFxuXHRcdFx0bW92ZWRUbzogbnVsbCxcblx0XHRcdGFsc29Lbm93bkFzOiBbXSxcblx0XHRcdGNyZWF0ZWRBdDogbmV3IERhdGUoKS50b0lTT1N0cmluZygpLFxuXHRcdFx0dXBkYXRlZEF0OiB1c2VyLnVwZGF0ZWRBdD8udG9JU09TdHJpbmcoKSA/PyBudWxsLFxuXHRcdFx0bGFzdEZldGNoZWRBdDogdXNlci5sYXN0RmV0Y2hlZEF0Py50b0lTT1N0cmluZygpID8/IG51bGwsXG5cdFx0XHRiYW5uZXJVcmw6IHVzZXIuYmFubmVySWQgPT0gbnVsbCA/IG51bGwgOiB1c2VyLmJhbm5lclVybCxcblx0XHRcdGJhbm5lckJsdXJoYXNoOiB1c2VyLmJhbm5lcklkID09IG51bGwgPyBudWxsIDogdXNlci5iYW5uZXJCbHVyaGFzaCxcblx0XHRcdGlzTG9ja2VkOiB1c2VyLmlzTG9ja2VkLFxuXHRcdFx0aXNTaWxlbmNlZDogZmFsc2UsXG5cdFx0XHRpc1N1c3BlbmRlZDogdXNlci5pc1N1c3BlbmRlZCxcblx0XHRcdGRlc2NyaXB0aW9uOiBudWxsLFxuXHRcdFx0bG9jYXRpb246IG51bGwsXG5cdFx0XHRiaXJ0aGRheTogbnVsbCxcblx0XHRcdGxhbmc6IG51bGwsXG5cdFx0XHRmaWVsZHM6IFtdLFxuXHRcdFx0dmVyaWZpZWRMaW5rczogW10sXG5cdFx0XHRmb2xsb3dlcnNDb3VudDogdXNlci5mb2xsb3dlcnNDb3VudCxcblx0XHRcdGZvbGxvd2luZ0NvdW50OiB1c2VyLmZvbGxvd2luZ0NvdW50LFxuXHRcdFx0bm90ZXNDb3VudDogdXNlci5ub3Rlc0NvdW50LFxuXHRcdFx0cGlubmVkTm90ZUlkczogW10sXG5cdFx0XHRwaW5uZWROb3RlczogW10sXG5cdFx0XHRwaW5uZWRQYWdlSWQ6IG51bGwsXG5cdFx0XHRwaW5uZWRQYWdlOiBudWxsLFxuXHRcdFx0cHVibGljUmVhY3Rpb25zOiB0cnVlLFxuXHRcdFx0Zm9sbG93ZXJzVmlzaWJpbGl0eTogJ3B1YmxpYycsXG5cdFx0XHRmb2xsb3dpbmdWaXNpYmlsaXR5OiAncHVibGljJyxcblx0XHRcdGNoYXRTY29wZTogJ211dHVhbCcsXG5cdFx0XHRjYW5DaGF0OiB0cnVlLFxuXHRcdFx0dHdvRmFjdG9yRW5hYmxlZDogZmFsc2UsXG5cdFx0XHR1c2VQYXNzd29yZExlc3NMb2dpbjogZmFsc2UsXG5cdFx0XHRzZWN1cml0eUtleXM6IGZhbHNlLFxuXHRcdFx0cm9sZXM6IFtdLFxuXHRcdFx0bWVtbzogbnVsbCxcblx0XHRcdG1vZGVyYXRpb25Ob3RlOiB1bmRlZmluZWQsXG5cdFx0XHRpc0ZvbGxvd2luZzogZmFsc2UsXG5cdFx0XHRpc0ZvbGxvd2VkOiBmYWxzZSxcblx0XHRcdGhhc1BlbmRpbmdGb2xsb3dSZXF1ZXN0RnJvbVlvdTogZmFsc2UsXG5cdFx0XHRoYXNQZW5kaW5nRm9sbG93UmVxdWVzdFRvWW91OiBmYWxzZSxcblx0XHRcdGlzQmxvY2tpbmc6IGZhbHNlLFxuXHRcdFx0aXNCbG9ja2VkOiBmYWxzZSxcblx0XHRcdGlzTXV0ZWQ6IGZhbHNlLFxuXHRcdFx0aXNSZW5vdGVNdXRlZDogZmFsc2UsXG5cdFx0XHRub3RpZnk6ICdub25lJyxcblx0XHRcdHdpdGhSZXBsaWVzOiB0cnVlLFxuXHRcdFx0Li4ub3ZlcnJpZGUsXG5cdFx0fTtcblx0fVxufVxuIl0sIm5hbWVzIjpbIkluamVjdGFibGUiLCJNaU5vdGUiLCJNaVVzZXIiLCJiaW5kVGhpcyIsIlN5c3RlbVdlYmhvb2tTZXJ2aWNlIiwiQ3VzdG9tRW1vamlTZXJ2aWNlIiwiVXNlcldlYmhvb2tTZXJ2aWNlIiwiUXVldWVTZXJ2aWNlIiwib25lRGF5TWlsbGlzIiwiZ2VuZXJhdGVEdW1teVVzZXIiLCJvdmVycmlkZSIsImlkIiwidXBkYXRlZEF0IiwiRGF0ZSIsIm5vdyIsImxhc3RGZXRjaGVkQXQiLCJsYXN0QWN0aXZlRGF0ZSIsImhpZGVPbmxpbmVTdGF0dXMiLCJ1c2VybmFtZSIsInVzZXJuYW1lTG93ZXIiLCJuYW1lIiwiZm9sbG93ZXJzQ291bnQiLCJmb2xsb3dpbmdDb3VudCIsIm1vdmVkVG9VcmkiLCJtb3ZlZEF0IiwiYWxzb0tub3duQXMiLCJub3Rlc0NvdW50IiwiYXZhdGFySWQiLCJhdmF0YXIiLCJiYW5uZXJJZCIsImJhbm5lciIsImF2YXRhclVybCIsImJhbm5lclVybCIsImF2YXRhckJsdXJoYXNoIiwiYmFubmVyQmx1cmhhc2giLCJhdmF0YXJEZWNvcmF0aW9ucyIsInRhZ3MiLCJpc1N1c3BlbmRlZCIsImlzTG9ja2VkIiwiaXNCb3QiLCJpc0NhdCIsImlzRXhwbG9yYWJsZSIsImlzSGliZXJuYXRlZCIsImlzRGVsZXRlZCIsInJlcXVpcmVTaWduaW5Ub1ZpZXdDb250ZW50cyIsIm1ha2VOb3Rlc0ZvbGxvd2Vyc09ubHlCZWZvcmUiLCJtYWtlTm90ZXNIaWRkZW5CZWZvcmUiLCJjaGF0U2NvcGUiLCJlbW9qaXMiLCJzY29yZSIsImhvc3QiLCJpbmJveCIsInNoYXJlZEluYm94IiwiZmVhdHVyZWQiLCJ1cmkiLCJmb2xsb3dlcnNVcmkiLCJ0b2tlbiIsImdlbmVyYXRlRHVtbXlOb3RlIiwicmVwbHlJZCIsInJlcGx5IiwicmVub3RlSWQiLCJyZW5vdGUiLCJ0aHJlYWRJZCIsInRleHQiLCJjdyIsInVzZXJJZCIsInVzZXIiLCJsb2NhbE9ubHkiLCJyZWFjdGlvbkFjY2VwdGFuY2UiLCJyZW5vdGVDb3VudCIsInJlcGxpZXNDb3VudCIsImNsaXBwZWRDb3VudCIsInBhZ2VDb3VudCIsInJlYWN0aW9ucyIsInZpc2liaWxpdHkiLCJ1cmwiLCJmaWxlSWRzIiwiYXR0YWNoZWRGaWxlVHlwZXMiLCJ2aXNpYmxlVXNlcklkcyIsIm1lbnRpb25zIiwibWVudGlvbmVkUmVtb3RlVXNlcnMiLCJyZWFjdGlvbkFuZFVzZXJQYWlyQ2FjaGUiLCJoYXNQb2xsIiwiY2hhbm5lbElkIiwiY2hhbm5lbCIsInVzZXJIb3N0IiwicmVwbHlVc2VySWQiLCJyZXBseVVzZXJIb3N0IiwicmVub3RlVXNlcklkIiwicmVub3RlVXNlckhvc3QiLCJyZW5vdGVDaGFubmVsSWQiLCJkdW1teVVzZXIxIiwiZHVtbXlVc2VyMiIsImR1bW15VXNlcjMiLCJXZWJob29rVGVzdFNlcnZpY2UiLCJOb1N1Y2hXZWJob29rRXJyb3IiLCJFcnJvciIsImN1c3RvbUVtb2ppU2VydmljZSIsInVzZXJXZWJob29rU2VydmljZSIsInN5c3RlbVdlYmhvb2tTZXJ2aWNlIiwicXVldWVTZXJ2aWNlIiwidGVzdFVzZXJXZWJob29rIiwicGFyYW1zIiwic2VuZGVyIiwid2ViaG9va3MiLCJmZXRjaFdlYmhvb2tzIiwiaWRzIiwid2ViaG9va0lkIiwidGhlbiIsIml0IiwiZmlsdGVyIiwibGVuZ3RoIiwid2ViaG9vayIsInNlbmQiLCJ0eXBlIiwiY29udGVudHMiLCJtZXJnZWQiLCJ1c2VyV2ViaG9va0RlbGl2ZXIiLCJhdHRlbXB0cyIsImR1bW15Tm90ZTEiLCJkdW1teVJlcGx5MSIsImR1bW15UmVub3RlMSIsImR1bW15TWVudGlvbjEiLCJub3RlIiwidG9QYWNrZWROb3RlIiwidG9QYWNrZWRVc2VyRGV0YWlsZWROb3RNZSIsInRvUGFja2VkVXNlckxpdGUiLCJfZXhoYXVzdGl2ZUFzc2VydGlvbiIsInRlc3RTeXN0ZW1XZWJob29rIiwiZmV0Y2hTeXN0ZW1XZWJob29rcyIsInN5c3RlbVdlYmhvb2tEZWxpdmVyIiwiZ2VuZXJhdGVBYnVzZVJlcG9ydCIsInRhcmdldFVzZXJJZCIsInRhcmdldFVzZXIiLCJyZXBvcnRlcklkIiwicmVwb3J0ZXIiLCJhc3NpZ25lZUlkIiwiYXNzaWduZWUiLCJyZXNvbHZlZCIsImR1bW15VGltZSIsInRpbWUiLCJhc0RheXMiLCJhc0hvdXJzIiwicmVtYWluaW5nVGltZSIsInJlc3VsdCIsImZvcndhcmRlZCIsImNvbW1lbnQiLCJ0YXJnZXRVc2VySG9zdCIsInJlcG9ydGVySG9zdCIsInJlc29sdmVkQXMiLCJtb2RlcmF0aW9uTm90ZSIsImRldGFpbCIsImNyZWF0ZWRBdCIsInRvSVNPU3RyaW5nIiwiZGVsZXRlZEF0IiwiaXNIaWRkZW4iLCJmaWxlcyIsInBvbGwiLCJwb3B1bGF0ZUVtb2ppcyIsInJlYWN0aW9uRW1vamlzIiwicmVhY3Rpb25Db3VudCIsInVuZGVmaW5lZCIsIm15UmVhY3Rpb24iLCJtYXAiLCJhbmdsZSIsImZsaXBIIiwib2Zmc2V0WCIsIm9mZnNldFkiLCJvbmxpbmVTdGF0dXMiLCJiYWRnZVJvbGVzIiwibW92ZWRUbyIsImlzU2lsZW5jZWQiLCJkZXNjcmlwdGlvbiIsImxvY2F0aW9uIiwiYmlydGhkYXkiLCJsYW5nIiwiZmllbGRzIiwidmVyaWZpZWRMaW5rcyIsInBpbm5lZE5vdGVJZHMiLCJwaW5uZWROb3RlcyIsInBpbm5lZFBhZ2VJZCIsInBpbm5lZFBhZ2UiLCJwdWJsaWNSZWFjdGlvbnMiLCJmb2xsb3dlcnNWaXNpYmlsaXR5IiwiZm9sbG93aW5nVmlzaWJpbGl0eSIsImNhbkNoYXQiLCJ0d29GYWN0b3JFbmFibGVkIiwidXNlUGFzc3dvcmRMZXNzTG9naW4iLCJzZWN1cml0eUtleXMiLCJyb2xlcyIsIm1lbW8iLCJpc0ZvbGxvd2luZyIsImlzRm9sbG93ZWQiLCJoYXNQZW5kaW5nRm9sbG93UmVxdWVzdEZyb21Zb3UiLCJoYXNQZW5kaW5nRm9sbG93UmVxdWVzdFRvWW91IiwiaXNCbG9ja2luZyIsImlzQmxvY2tlZCIsImlzTXV0ZWQiLCJpc1Jlbm90ZU11dGVkIiwibm90aWZ5Iiwid2l0aFJlcGxpZXMiXSwibWFwcGluZ3MiOiI7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLFVBQVUsUUFBUSxpQkFBaUI7QUFDNUMsU0FBNEJDLE1BQU0sRUFBRUMsTUFBTSxRQUFtQixpQkFBZ0I7QUFDN0UsU0FBU0MsUUFBUSxRQUFRLG1CQUFrQjtBQUUzQyxTQUF3REMsb0JBQW9CLFFBQVEsNEJBQWlDO0FBR3JILFNBQVNDLGtCQUFrQixRQUFRLDBCQUErQjtBQUNsRSxTQUFrQ0Msa0JBQWtCLFFBQVEsMEJBQStCO0FBQzNGLFNBQVNDLFlBQVksUUFBUSxvQkFBeUI7QUFHdEQsTUFBTUMsZUFBZSxLQUFLLEtBQUssS0FBSztBQUVwQyxTQUFTQyxrQkFBa0JDLFFBQTBCO0lBQ3BELE9BQU87UUFDTkMsSUFBSTtRQUNKQyxXQUFXLElBQUlDLEtBQUtBLEtBQUtDLEdBQUcsS0FBS04sZUFBZTtRQUNoRE8sZUFBZSxJQUFJRixLQUFLQSxLQUFLQyxHQUFHLEtBQUtOLGVBQWU7UUFDcERRLGdCQUFnQixJQUFJSCxLQUFLQSxLQUFLQyxHQUFHLEtBQUtOLGVBQWU7UUFDckRTLGtCQUFrQjtRQUNsQkMsVUFBVTtRQUNWQyxlQUFlO1FBQ2ZDLE1BQU07UUFDTkMsZ0JBQWdCO1FBQ2hCQyxnQkFBZ0I7UUFDaEJDLFlBQVk7UUFDWkMsU0FBUztRQUNUQyxhQUFhO1FBQ2JDLFlBQVk7UUFDWkMsVUFBVTtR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