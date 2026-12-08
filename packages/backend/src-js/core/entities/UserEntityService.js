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
import * as Redis from "ioredis";
import _Ajv from "ajv";
import { ModuleRef } from "@nestjs/core";
import { In } from "typeorm";
import { DI } from "../../di-symbols.js";
import { awaitAll } from "../../misc/prelude/await-all.js";
import { USER_ACTIVE_THRESHOLD, USER_ONLINE_THRESHOLD } from "../../const.js";
import { birthdaySchema, descriptionSchema, localUsernameSchema, locationSchema, nameSchema, passwordSchema } from "../../models/User.js";
import { bindThis } from "../../decorators.js";
const Ajv = _Ajv.default;
const ajv = new Ajv();
function isLocalUser(user) {
    return user.host == null;
}
function isRemoteUser(user) {
    return !isLocalUser(user);
}
export class UserEntityService {
    moduleRef;
    config;
    meta;
    redisClient;
    usersRepository;
    userSecurityKeysRepository;
    followingsRepository;
    followRequestsRepository;
    blockingsRepository;
    mutingsRepository;
    renoteMutingsRepository;
    userNotePiningsRepository;
    userProfilesRepository;
    userMemosRepository;
    apPersonService;
    noteEntityService;
    pageEntityService;
    customEmojiService;
    announcementService;
    roleService;
    federatedInstanceService;
    idService;
    avatarDecorationService;
    chatService;
    constructor(moduleRef, config, meta, redisClient, usersRepository, userSecurityKeysRepository, followingsRepository, followRequestsRepository, blockingsRepository, mutingsRepository, renoteMutingsRepository, userNotePiningsRepository, userProfilesRepository, userMemosRepository){
        this.moduleRef = moduleRef;
        this.config = config;
        this.meta = meta;
        this.redisClient = redisClient;
        this.usersRepository = usersRepository;
        this.userSecurityKeysRepository = userSecurityKeysRepository;
        this.followingsRepository = followingsRepository;
        this.followRequestsRepository = followRequestsRepository;
        this.blockingsRepository = blockingsRepository;
        this.mutingsRepository = mutingsRepository;
        this.renoteMutingsRepository = renoteMutingsRepository;
        this.userNotePiningsRepository = userNotePiningsRepository;
        this.userProfilesRepository = userProfilesRepository;
        this.userMemosRepository = userMemosRepository;
    }
    onModuleInit() {
        this.apPersonService = this.moduleRef.get('ApPersonService');
        this.noteEntityService = this.moduleRef.get('NoteEntityService');
        this.pageEntityService = this.moduleRef.get('PageEntityService');
        this.customEmojiService = this.moduleRef.get('CustomEmojiService');
        this.announcementService = this.moduleRef.get('AnnouncementService');
        this.roleService = this.moduleRef.get('RoleService');
        this.federatedInstanceService = this.moduleRef.get('FederatedInstanceService');
        this.idService = this.moduleRef.get('IdService');
        this.avatarDecorationService = this.moduleRef.get('AvatarDecorationService');
        this.chatService = this.moduleRef.get('ChatService');
    }
    //#region Validators
    validateLocalUsername = ajv.compile(localUsernameSchema);
    validatePassword = ajv.compile(passwordSchema);
    validateName = ajv.compile(nameSchema);
    validateDescription = ajv.compile(descriptionSchema);
    validateLocation = ajv.compile(locationSchema);
    validateBirthday = ajv.compile(birthdaySchema);
    //#endregion
    isLocalUser = isLocalUser;
    isRemoteUser = isRemoteUser;
    async getRelation(me, target) {
        const [following, isFollowed, hasPendingFollowRequestFromYou, hasPendingFollowRequestToYou, isBlocking, isBlocked, isMuted, isRenoteMuted] = await Promise.all([
            this.followingsRepository.findOneBy({
                followerId: me,
                followeeId: target
            }),
            this.followingsRepository.exists({
                where: {
                    followerId: target,
                    followeeId: me
                }
            }),
            this.followRequestsRepository.exists({
                where: {
                    followerId: me,
                    followeeId: target
                }
            }),
            this.followRequestsRepository.exists({
                where: {
                    followerId: target,
                    followeeId: me
                }
            }),
            this.blockingsRepository.exists({
                where: {
                    blockerId: me,
                    blockeeId: target
                }
            }),
            this.blockingsRepository.exists({
                where: {
                    blockerId: target,
                    blockeeId: me
                }
            }),
            this.mutingsRepository.exists({
                where: {
                    muterId: me,
                    muteeId: target
                }
            }),
            this.renoteMutingsRepository.exists({
                where: {
                    muterId: me,
                    muteeId: target
                }
            })
        ]);
        return {
            id: target,
            following,
            isFollowing: following != null,
            isFollowed,
            hasPendingFollowRequestFromYou,
            hasPendingFollowRequestToYou,
            isBlocking,
            isBlocked,
            isMuted,
            isRenoteMuted
        };
    }
    async getRelations(me, targets) {
        const [followers, followees, followersRequests, followeesRequests, blockers, blockees, muters, renoteMuters] = await Promise.all([
            this.followingsRepository.findBy({
                followerId: me
            }).then((f)=>new Map(f.map((it)=>[
                        it.followeeId,
                        it
                    ]))),
            this.followingsRepository.createQueryBuilder('f').select('f.followerId').where('f.followeeId = :me', {
                me
            }).getRawMany().then((it)=>it.map((it)=>it.f_followerId)),
            this.followRequestsRepository.createQueryBuilder('f').select('f.followeeId').where('f.followerId = :me', {
                me
            }).getRawMany().then((it)=>it.map((it)=>it.f_followeeId)),
            this.followRequestsRepository.createQueryBuilder('f').select('f.followerId').where('f.followeeId = :me', {
                me
            }).getRawMany().then((it)=>it.map((it)=>it.f_followerId)),
            this.blockingsRepository.createQueryBuilder('b').select('b.blockeeId').where('b.blockerId = :me', {
                me
            }).getRawMany().then((it)=>it.map((it)=>it.b_blockeeId)),
            this.blockingsRepository.createQueryBuilder('b').select('b.blockerId').where('b.blockeeId = :me', {
                me
            }).getRawMany().then((it)=>it.map((it)=>it.b_blockerId)),
            this.mutingsRepository.createQueryBuilder('m').select('m.muteeId').where('m.muterId = :me', {
                me
            }).getRawMany().then((it)=>it.map((it)=>it.m_muteeId)),
            this.renoteMutingsRepository.createQueryBuilder('m').select('m.muteeId').where('m.muterId = :me', {
                me
            }).getRawMany().then((it)=>it.map((it)=>it.m_muteeId))
        ]);
        return new Map(targets.map((target)=>{
            const following = followers.get(target) ?? null;
            return [
                target,
                {
                    id: target,
                    following: following,
                    isFollowing: following != null,
                    isFollowed: followees.includes(target),
                    hasPendingFollowRequestFromYou: followersRequests.includes(target),
                    hasPendingFollowRequestToYou: followeesRequests.includes(target),
                    isBlocking: blockers.includes(target),
                    isBlocked: blockees.includes(target),
                    isMuted: muters.includes(target),
                    isRenoteMuted: renoteMuters.includes(target)
                }
            ];
        }));
    }
    async getHasUnreadAntenna(userId) {
        /*
		const myAntennas = (await this.antennaService.getAntennas()).filter(a => a.userId === userId);

		const isUnread = (myAntennas.length > 0 ? await this.antennaNotesRepository.exists({
			where: {
				antennaId: In(myAntennas.map(x => x.id)),
				read: false,
			},
		}) : false);

		return isUnread;
		*/ return false; // TODO
    }
    async getNotificationsInfo(userId) {
        const response = {
            hasUnread: false,
            unreadCount: 0
        };
        const latestReadNotificationId = await this.redisClient.get(`latestReadNotification:${userId}`);
        if (!latestReadNotificationId) {
            response.unreadCount = await this.redisClient.xlen(`notificationTimeline:${userId}`);
        } else {
            const latestNotificationIdsRes = await this.redisClient.xrevrange(`notificationTimeline:${userId}`, '+', latestReadNotificationId);
            response.unreadCount = latestNotificationIdsRes.length - 1 >= 0 ? latestNotificationIdsRes.length - 1 : 0;
        }
        if (response.unreadCount > 0) {
            response.hasUnread = true;
        }
        return response;
    }
    async getHasPendingReceivedFollowRequest(userId) {
        const count = await this.followRequestsRepository.countBy({
            followeeId: userId
        });
        return count > 0;
    }
    getOnlineStatus(user) {
        if (user.hideOnlineStatus) return 'unknown';
        if (user.lastActiveDate == null) return 'unknown';
        const elapsed = Date.now() - user.lastActiveDate.getTime();
        return elapsed < USER_ONLINE_THRESHOLD ? 'online' : elapsed < USER_ACTIVE_THRESHOLD ? 'active' : 'offline';
    }
    getIdenticonUrl(user) {
        if ((user.host == null || user.host === this.config.host) && user.username.includes('.') && this.meta.iconUrl) {
            return this.meta.iconUrl;
        } else {
            return `${this.config.url}/identicon/${user.username.toLowerCase()}@${user.host ?? this.config.host}`;
        }
    }
    getUserUri(user) {
        return this.isRemoteUser(user) ? user.uri : this.genLocalUserUri(user.id);
    }
    genLocalUserUri(userId) {
        return `${this.config.url}/users/${userId}`;
    }
    async pack(src, me, options) {
        const opts = Object.assign({
            schema: 'UserLite',
            includeSecrets: false
        }, options);
        const user = typeof src === 'object' ? src : await this.usersRepository.findOneByOrFail({
            id: src
        });
        const isDetailed = opts.schema !== 'UserLite';
        const meId = me ? me.id : null;
        const isMe = meId === user.id;
        const iAmModerator = me ? await this.roleService.isModerator(me) : false;
        const profile = isDetailed ? opts.userProfile ?? await this.userProfilesRepository.findOneByOrFail({
            userId: user.id
        }) : null;
        let relation = null;
        if (meId && !isMe && isDetailed) {
            if (opts.userRelations) {
                relation = opts.userRelations.get(user.id) ?? null;
            } else {
                relation = await this.getRelation(meId, user.id);
            }
        }
        let memo = null;
        if (isDetailed && meId) {
            if (opts.userMemos) {
                memo = opts.userMemos.get(user.id) ?? null;
            } else {
                memo = await this.userMemosRepository.findOneBy({
                    userId: meId,
                    targetUserId: user.id
                }).then((row)=>row?.memo ?? null);
            }
        }
        let pins = [];
        if (isDetailed) {
            if (opts.pinNotes) {
                pins = opts.pinNotes.get(user.id) ?? [];
            } else {
                pins = await this.userNotePiningsRepository.createQueryBuilder('pin').where('pin.userId = :userId', {
                    userId: user.id
                }).innerJoinAndSelect('pin.note', 'note').orderBy('pin.id', 'DESC').getMany();
            }
        }
        const followingCount = profile == null ? null : profile.followingVisibility === 'public' || isMe || iAmModerator ? user.followingCount : profile.followingVisibility === 'followers' && relation && relation.isFollowing ? user.followingCount : null;
        const followersCount = profile == null ? null : profile.followersVisibility === 'public' || isMe || iAmModerator ? user.followersCount : profile.followersVisibility === 'followers' && relation && relation.isFollowing ? user.followersCount : null;
        const isModerator = isMe && isDetailed ? this.roleService.isModerator(user) : undefined;
        const isAdmin = isMe && isDetailed ? this.roleService.isAdministrator(user) : undefined;
        const unreadAnnouncements = isMe && isDetailed ? (await this.announcementService.getUnreadAnnouncements(user)).map((announcement)=>({
                createdAt: this.idService.parse(announcement.id).date.toISOString(),
                ...announcement
            })) : null;
        const notificationsInfo = isMe && isDetailed ? await this.getNotificationsInfo(user.id) : null;
        // TODO: 例えば avatarUrl: true など間違った型を設定しても型エラーにならないのをどうにかする(ジェネリクス使わない方法で実装するしかなさそう？)
        const packed = {
            id: user.id,
            name: user.name,
            username: user.username,
            host: user.host,
            avatarUrl: (user.avatarId == null ? null : user.avatarUrl) ?? this.getIdenticonUrl(user),
            avatarBlurhash: user.avatarId == null ? null : user.avatarBlurhash,
            avatarDecorations: user.avatarDecorations.length > 0 ? this.avatarDecorationService.getAll().then((decorations)=>user.avatarDecorations.filter((ud)=>decorations.some((d)=>d.id === ud.id)).map((ud)=>({
                        id: ud.id,
                        angle: ud.angle || undefined,
                        flipH: ud.flipH || undefined,
                        offsetX: ud.offsetX || undefined,
                        offsetY: ud.offsetY || undefined,
                        url: decorations.find((d)=>d.id === ud.id).url
                    }))) : [],
            isBot: user.isBot,
            isCat: user.isCat,
            requireSigninToViewContents: user.requireSigninToViewContents === false ? undefined : true,
            makeNotesFollowersOnlyBefore: user.makeNotesFollowersOnlyBefore ?? undefined,
            makeNotesHiddenBefore: user.makeNotesHiddenBefore ?? undefined,
            instance: user.host ? this.federatedInstanceService.federatedInstanceCache.fetch(user.host).then((instance)=>instance ? {
                    name: instance.name,
                    softwareName: instance.softwareName,
                    softwareVersion: instance.softwareVersion,
                    iconUrl: instance.iconUrl,
                    faviconUrl: instance.faviconUrl,
                    themeColor: instance.themeColor
                } : undefined) : undefined,
            emojis: this.customEmojiService.populateEmojis(user.emojis, user.host),
            onlineStatus: this.getOnlineStatus(user),
            // パフォーマンス上の理由で、明示的に設定しない場合はローカルユーザーのみ取得
            badgeRoles: this.meta.showRoleBadgesOfRemoteUsers || user.host == null ? this.roleService.getUserBadgeRoles(user.id).then((rs)=>rs.filter((r)=>r.isPublic || iAmModerator).sort((a, b)=>b.displayOrder - a.displayOrder).map((r)=>({
                        name: r.name,
                        iconUrl: r.iconUrl,
                        displayOrder: r.displayOrder
                    }))) : undefined,
            ...isDetailed ? {
                url: profile.url,
                uri: user.uri,
                movedTo: user.movedToUri ? this.apPersonService.resolvePerson(user.movedToUri).then((user)=>user.id).catch(()=>null) : null,
                alsoKnownAs: user.alsoKnownAs ? Promise.all(user.alsoKnownAs.map((uri)=>this.apPersonService.fetchPerson(uri).then((user)=>user?.id).catch(()=>null))).then((xs)=>xs.length === 0 ? null : xs.filter((x)=>x != null)) : null,
                createdAt: this.idService.parse(user.id).date.toISOString(),
                updatedAt: user.updatedAt ? user.updatedAt.toISOString() : null,
                lastFetchedAt: user.lastFetchedAt ? user.lastFetchedAt.toISOString() : null,
                bannerUrl: user.bannerId == null ? null : user.bannerUrl,
                bannerBlurhash: user.bannerId == null ? null : user.bannerBlurhash,
                isLocked: user.isLocked,
                isSilenced: this.roleService.getUserPolicies(user.id).then((r)=>!r.canPublicNote),
                isSuspended: user.isSuspended,
                description: profile.description,
                location: profile.location,
                birthday: profile.birthday,
                lang: profile.lang,
                fields: profile.fields,
                verifiedLinks: profile.verifiedLinks,
                followersCount: followersCount ?? 0,
                followingCount: followingCount ?? 0,
                notesCount: user.notesCount,
                pinnedNoteIds: pins.map((pin)=>pin.noteId),
                pinnedNotes: this.noteEntityService.packMany(pins.map((pin)=>pin.note), me, {
                    detail: true
                }),
                pinnedPageId: profile.pinnedPageId,
                pinnedPage: profile.pinnedPageId ? this.pageEntityService.pack(profile.pinnedPageId, me) : null,
                publicReactions: this.isLocalUser(user) ? profile.publicReactions : false,
                followersVisibility: profile.followersVisibility,
                followingVisibility: profile.followingVisibility,
                chatScope: user.chatScope,
                canChat: this.roleService.getUserPolicies(user.id).then((r)=>r.chatAvailability === 'available'),
                roles: this.roleService.getUserRoles(user.id).then((roles)=>roles.filter((role)=>role.isPublic).sort((a, b)=>b.displayOrder - a.displayOrder).map((role)=>({
                            id: role.id,
                            name: role.name,
                            color: role.color,
                            iconUrl: role.iconUrl,
                            description: role.description,
                            isModerator: role.isModerator,
                            isAdministrator: role.isAdministrator,
                            displayOrder: role.displayOrder
                        }))),
                memo: memo,
                moderationNote: iAmModerator ? profile.moderationNote ?? '' : undefined
            } : {},
            ...isDetailed && (isMe || iAmModerator) ? {
                twoFactorEnabled: profile.twoFactorEnabled,
                usePasswordLessLogin: profile.usePasswordLessLogin,
                securityKeys: profile.twoFactorEnabled ? this.userSecurityKeysRepository.countBy({
                    userId: user.id
                }).then((result)=>result >= 1) : false
            } : {},
            ...isDetailed && isMe ? {
                avatarId: user.avatarId,
                bannerId: user.bannerId,
                followedMessage: profile.followedMessage,
                isModerator: isModerator,
                isAdmin: isAdmin,
                injectFeaturedNote: profile.injectFeaturedNote,
                receiveAnnouncementEmail: profile.receiveAnnouncementEmail,
                alwaysMarkNsfw: profile.alwaysMarkNsfw,
                autoSensitive: profile.autoSensitive,
                carefulBot: profile.carefulBot,
                autoAcceptFollowed: profile.autoAcceptFollowed,
                noCrawle: profile.noCrawle,
                preventAiLearning: profile.preventAiLearning,
                isExplorable: user.isExplorable,
                isDeleted: user.isDeleted,
                twoFactorBackupCodesStock: profile?.twoFactorBackupSecret?.length === 5 ? 'full' : (profile?.twoFactorBackupSecret?.length ?? 0) > 0 ? 'partial' : 'none',
                hideOnlineStatus: user.hideOnlineStatus,
                hasUnreadSpecifiedNotes: false,
                hasUnreadMentions: false,
                hasUnreadChatMessages: this.chatService.hasUnreadMessages(user.id),
                hasUnreadAnnouncement: unreadAnnouncements.length > 0,
                unreadAnnouncements,
                hasUnreadAntenna: this.getHasUnreadAntenna(user.id),
                hasUnreadChannel: false,
                hasUnreadNotification: notificationsInfo?.hasUnread,
                hasPendingReceivedFollowRequest: this.getHasPendingReceivedFollowRequest(user.id),
                unreadNotificationsCount: notificationsInfo?.unreadCount,
                mutedWords: profile.mutedWords,
                hardMutedWords: profile.hardMutedWords,
                mutedInstances: profile.mutedInstances,
                mutingNotificationTypes: [],
                notificationRecieveConfig: profile.notificationRecieveConfig,
                emailNotificationTypes: profile.emailNotificationTypes,
                achievements: profile.achievements,
                loggedInDays: profile.loggedInDates.length,
                policies: this.roleService.getUserPolicies(user.id)
            } : {},
            ...opts.includeSecrets ? {
                email: profile.email,
                emailVerified: profile.emailVerified,
                securityKeysList: profile.twoFactorEnabled ? this.userSecurityKeysRepository.find({
                    where: {
                        userId: user.id
                    },
                    select: {
                        id: true,
                        name: true,
                        lastUsed: true
                    }
                }) : []
            } : {},
            ...relation ? {
                isFollowing: relation.isFollowing,
                isFollowed: relation.isFollowed,
                hasPendingFollowRequestFromYou: relation.hasPendingFollowRequestFromYou,
                hasPendingFollowRequestToYou: relation.hasPendingFollowRequestToYou,
                isBlocking: relation.isBlocking,
                isBlocked: relation.isBlocked,
                isMuted: relation.isMuted,
                isRenoteMuted: relation.isRenoteMuted,
                notify: relation.following?.notify ?? 'none',
                withReplies: relation.following?.withReplies ?? false,
                followedMessage: relation.isFollowing ? profile.followedMessage : undefined
            } : {}
        };
        return await awaitAll(packed);
    }
    async packMany(users, me, options) {
        // -- IDのみの要素を補完して完全なエンティティ一覧を作る
        const _users = users.filter((user)=>typeof user !== 'string');
        if (_users.length !== users.length) {
            _users.push(...await this.usersRepository.findBy({
                id: In(users.filter((user)=>typeof user === 'string'))
            }));
        }
        const _userIds = _users.map((u)=>u.id);
        // -- 実行者の有無や指定スキーマの種別によって要否が異なる値群を取得
        let profilesMap = new Map();
        let userRelations = new Map();
        let userMemos = new Map();
        let pinNotes = new Map();
        if (options?.schema !== 'UserLite') {
            profilesMap = await this.userProfilesRepository.findBy({
                userId: In(_userIds)
            }).then((profiles)=>new Map(profiles.map((p)=>[
                        p.userId,
                        p
                    ])));
            const meId = me ? me.id : null;
            if (meId) {
                userMemos = await this.userMemosRepository.findBy({
                    userId: meId
                }).then((memos)=>new Map(memos.map((memo)=>[
                            memo.targetUserId,
                            memo.memo
                        ])));
                if (_userIds.length > 0) {
                    userRelations = await this.getRelations(meId, _userIds);
                    pinNotes = await this.userNotePiningsRepository.createQueryBuilder('pin').where('pin.userId IN (:...userIds)', {
                        userIds: _userIds
                    }).innerJoinAndSelect('pin.note', 'note').getMany().then((pinsNotes)=>{
                        const map = new Map();
                        for (const note of pinsNotes){
                            const notes = map.get(note.userId) ?? [];
                            notes.push(note);
                            map.set(note.userId, notes);
                        }
                        for (const [, notes] of map.entries()){
                            // pack側ではDESCで取得しているので、それに合わせて降順に並び替えておく
                            notes.sort((a, b)=>b.id.localeCompare(a.id));
                        }
                        return map;
                    });
                }
            }
        }
        return Promise.all(_users.map((u)=>this.pack(u, me, {
                ...options,
                userProfile: profilesMap?.get(u.id),
                userRelations: userRelations,
                userMemos: userMemos,
                pinNotes: pinNotes
            })));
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
], UserEntityService.prototype, "getRelation", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        Array
    ]),
    _ts_metadata("design:returntype", Promise)
], UserEntityService.prototype, "getRelations", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], UserEntityService.prototype, "getHasUnreadAntenna", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], UserEntityService.prototype, "getNotificationsInfo", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], UserEntityService.prototype, "getHasPendingReceivedFollowRequest", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiUser === "undefined" ? Object : MiUser
    ]),
    _ts_metadata("design:returntype", String)
], UserEntityService.prototype, "getOnlineStatus", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiUser === "undefined" ? Object : MiUser
    ]),
    _ts_metadata("design:returntype", String)
], UserEntityService.prototype, "getIdenticonUrl", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object
    ]),
    _ts_metadata("design:returntype", String)
], UserEntityService.prototype, "getUserUri", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        String
    ]),
    _ts_metadata("design:returntype", String)
], UserEntityService.prototype, "genLocalUserUri", null);
UserEntityService = _ts_decorate([
    Injectable(),
    _ts_param(1, Inject(DI.config)),
    _ts_param(2, Inject(DI.meta)),
    _ts_param(3, Inject(DI.redis)),
    _ts_param(4, Inject(DI.usersRepository)),
    _ts_param(5, Inject(DI.userSecurityKeysRepository)),
    _ts_param(6, Inject(DI.followingsRepository)),
    _ts_param(7, Inject(DI.followRequestsRepository)),
    _ts_param(8, Inject(DI.blockingsRepository)),
    _ts_param(9, Inject(DI.mutingsRepository)),
    _ts_param(10, Inject(DI.renoteMutingsRepository)),
    _ts_param(11, Inject(DI.userNotePiningsRepository)),
    _ts_param(12, Inject(DI.userProfilesRepository)),
    _ts_param(13, Inject(DI.userMemosRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof ModuleRef === "undefined" ? Object : ModuleRef,
        typeof Config === "undefined" ? Object : Config,
        typeof MiMeta === "undefined" ? Object : MiMeta,
        typeof Redis === "undefined" || typeof Redis.Redis === "undefined" ? Object : Redis.Redis,
        typeof UsersRepository === "undefined" ? Object : UsersRepository,
        typeof UserSecurityKeysRepository === "undefined" ? Object : UserSecurityKeysRepository,
        typeof FollowingsRepository === "undefined" ? Object : FollowingsRepository,
        typeof FollowRequestsRepository === "undefined" ? Object : FollowRequestsRepository,
        typeof BlockingsRepository === "undefined" ? Object : BlockingsRepository,
        typeof MutingsRepository === "undefined" ? Object : MutingsRepository,
        typeof RenoteMutingsRepository === "undefined" ? Object : RenoteMutingsRepository,
        typeof UserNotePiningsRepository === "undefined" ? Object : UserNotePiningsRepository,
        typeof UserProfilesRepository === "undefined" ? Object : UserProfilesRepository,
        typeof UserMemoRepository === "undefined" ? Object : UserMemoRepository
    ])
], UserEntityService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uL3NyYy9jb3JlL2VudGl0aWVzL1VzZXJFbnRpdHlTZXJ2aWNlLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBJbmplY3QsIEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgKiBhcyBSZWRpcyBmcm9tICdpb3JlZGlzJztcbmltcG9ydCBfQWp2IGZyb20gJ2Fqdic7XG5pbXBvcnQgeyBNb2R1bGVSZWYgfSBmcm9tICdAbmVzdGpzL2NvcmUnO1xuaW1wb3J0IHsgSW4gfSBmcm9tICd0eXBlb3JtJztcbmltcG9ydCB7IERJIH0gZnJvbSAnQC9kaS1zeW1ib2xzLmpzJztcbmltcG9ydCB0eXBlIHsgQ29uZmlnIH0gZnJvbSAnQC9jb25maWcuanMnO1xuaW1wb3J0IHR5cGUgeyBQYWNrZWQgfSBmcm9tICdAL21pc2MvanNvbi1zY2hlbWEuanMnO1xuaW1wb3J0IHR5cGUgeyBQcm9taXNlYWJsZSB9IGZyb20gJ0AvbWlzYy9wcmVsdWRlL2F3YWl0LWFsbC5qcyc7XG5pbXBvcnQgeyBhd2FpdEFsbCB9IGZyb20gJ0AvbWlzYy9wcmVsdWRlL2F3YWl0LWFsbC5qcyc7XG5pbXBvcnQgeyBVU0VSX0FDVElWRV9USFJFU0hPTEQsIFVTRVJfT05MSU5FX1RIUkVTSE9MRCB9IGZyb20gJ0AvY29uc3QuanMnO1xuaW1wb3J0IHR5cGUgeyBNaUxvY2FsVXNlciwgTWlQYXJ0aWFsTG9jYWxVc2VyLCBNaVBhcnRpYWxSZW1vdGVVc2VyLCBNaVJlbW90ZVVzZXIsIE1pVXNlciB9IGZyb20gJ0AvbW9kZWxzL1VzZXIuanMnO1xuaW1wb3J0IHtcblx0YmlydGhkYXlTY2hlbWEsXG5cdGRlc2NyaXB0aW9uU2NoZW1hLFxuXHRsb2NhbFVzZXJuYW1lU2NoZW1hLFxuXHRsb2NhdGlvblNjaGVtYSxcblx0bmFtZVNjaGVtYSxcblx0cGFzc3dvcmRTY2hlbWEsXG59IGZyb20gJ0AvbW9kZWxzL1VzZXIuanMnO1xuaW1wb3J0IHR5cGUge1xuXHRCbG9ja2luZ3NSZXBvc2l0b3J5LFxuXHRGb2xsb3dpbmdzUmVwb3NpdG9yeSxcblx0Rm9sbG93UmVxdWVzdHNSZXBvc2l0b3J5LFxuXHRNaUZvbGxvd2luZyxcblx0TWlNZXRhLFxuXHRNaVVzZXJOb3RlUGluaW5nLFxuXHRNaVVzZXJQcm9maWxlLFxuXHRNdXRpbmdzUmVwb3NpdG9yeSxcblx0UmVub3RlTXV0aW5nc1JlcG9zaXRvcnksXG5cdFVzZXJNZW1vUmVwb3NpdG9yeSxcblx0VXNlck5vdGVQaW5pbmdzUmVwb3NpdG9yeSxcblx0VXNlclByb2ZpbGVzUmVwb3NpdG9yeSxcblx0VXNlclNlY3VyaXR5S2V5c1JlcG9zaXRvcnksXG5cdFVzZXJzUmVwb3NpdG9yeSxcbn0gZnJvbSAnQC9tb2RlbHMvXy5qcyc7XG5pbXBvcnQgeyBiaW5kVGhpcyB9IGZyb20gJ0AvZGVjb3JhdG9ycy5qcyc7XG5pbXBvcnQgeyBSb2xlU2VydmljZSB9IGZyb20gJ0AvY29yZS9Sb2xlU2VydmljZS5qcyc7XG5pbXBvcnQgeyBBcFBlcnNvblNlcnZpY2UgfSBmcm9tICdAL2NvcmUvYWN0aXZpdHlwdWIvbW9kZWxzL0FwUGVyc29uU2VydmljZS5qcyc7XG5pbXBvcnQgeyBGZWRlcmF0ZWRJbnN0YW5jZVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvRmVkZXJhdGVkSW5zdGFuY2VTZXJ2aWNlLmpzJztcbmltcG9ydCB7IElkU2VydmljZSB9IGZyb20gJ0AvY29yZS9JZFNlcnZpY2UuanMnO1xuaW1wb3J0IHR5cGUgeyBBbm5vdW5jZW1lbnRTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL0Fubm91bmNlbWVudFNlcnZpY2UuanMnO1xuaW1wb3J0IHR5cGUgeyBDdXN0b21FbW9qaVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvQ3VzdG9tRW1vamlTZXJ2aWNlLmpzJztcbmltcG9ydCB7IEF2YXRhckRlY29yYXRpb25TZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL0F2YXRhckRlY29yYXRpb25TZXJ2aWNlLmpzJztcbmltcG9ydCB7IENoYXRTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL0NoYXRTZXJ2aWNlLmpzJztcbmltcG9ydCB0eXBlIHsgT25Nb2R1bGVJbml0IH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHR5cGUgeyBOb3RlRW50aXR5U2VydmljZSB9IGZyb20gJy4vTm90ZUVudGl0eVNlcnZpY2UuanMnO1xuaW1wb3J0IHR5cGUgeyBQYWdlRW50aXR5U2VydmljZSB9IGZyb20gJy4vUGFnZUVudGl0eVNlcnZpY2UuanMnO1xuXG5jb25zdCBBanYgPSBfQWp2LmRlZmF1bHQ7XG5jb25zdCBhanYgPSBuZXcgQWp2KCk7XG5cbmZ1bmN0aW9uIGlzTG9jYWxVc2VyKHVzZXI6IE1pVXNlcik6IHVzZXIgaXMgTWlMb2NhbFVzZXI7XG5mdW5jdGlvbiBpc0xvY2FsVXNlcjxUIGV4dGVuZHMgeyBob3N0OiBNaVVzZXJbJ2hvc3QnXSB9Pih1c2VyOiBUKTogdXNlciBpcyAoVCAmIHsgaG9zdDogbnVsbDsgfSk7XG5cbmZ1bmN0aW9uIGlzTG9jYWxVc2VyKHVzZXI6IE1pVXNlciB8IHsgaG9zdDogTWlVc2VyWydob3N0J10gfSk6IGJvb2xlYW4ge1xuXHRyZXR1cm4gdXNlci5ob3N0ID09IG51bGw7XG59XG5cbmZ1bmN0aW9uIGlzUmVtb3RlVXNlcih1c2VyOiBNaVVzZXIpOiB1c2VyIGlzIE1pUmVtb3RlVXNlcjtcbmZ1bmN0aW9uIGlzUmVtb3RlVXNlcjxUIGV4dGVuZHMgeyBob3N0OiBNaVVzZXJbJ2hvc3QnXSB9Pih1c2VyOiBUKTogdXNlciBpcyAoVCAmIHsgaG9zdDogc3RyaW5nOyB9KTtcblxuZnVuY3Rpb24gaXNSZW1vdGVVc2VyKHVzZXI6IE1pVXNlciB8IHsgaG9zdDogTWlVc2VyWydob3N0J10gfSk6IGJvb2xlYW4ge1xuXHRyZXR1cm4gIWlzTG9jYWxVc2VyKHVzZXIpO1xufVxuXG5leHBvcnQgdHlwZSBVc2VyUmVsYXRpb24gPSB7XG5cdGlkOiBNaVVzZXJbJ2lkJ11cblx0Zm9sbG93aW5nOiBNaUZvbGxvd2luZyB8IG51bGwsXG5cdGlzRm9sbG93aW5nOiBib29sZWFuXG5cdGlzRm9sbG93ZWQ6IGJvb2xlYW5cblx0aGFzUGVuZGluZ0ZvbGxvd1JlcXVlc3RGcm9tWW91OiBib29sZWFuXG5cdGhhc1BlbmRpbmdGb2xsb3dSZXF1ZXN0VG9Zb3U6IGJvb2xlYW5cblx0aXNCbG9ja2luZzogYm9vbGVhblxuXHRpc0Jsb2NrZWQ6IGJvb2xlYW5cblx0aXNNdXRlZDogYm9vbGVhblxuXHRpc1Jlbm90ZU11dGVkOiBib29sZWFuXG59O1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgY2xhc3MgVXNlckVudGl0eVNlcnZpY2UgaW1wbGVtZW50cyBPbk1vZHVsZUluaXQge1xuXHRwcml2YXRlIGFwUGVyc29uU2VydmljZTogQXBQZXJzb25TZXJ2aWNlO1xuXHRwcml2YXRlIG5vdGVFbnRpdHlTZXJ2aWNlOiBOb3RlRW50aXR5U2VydmljZTtcblx0cHJpdmF0ZSBwYWdlRW50aXR5U2VydmljZTogUGFnZUVudGl0eVNlcnZpY2U7XG5cdHByaXZhdGUgY3VzdG9tRW1vamlTZXJ2aWNlOiBDdXN0b21FbW9qaVNlcnZpY2U7XG5cdHByaXZhdGUgYW5ub3VuY2VtZW50U2VydmljZTogQW5ub3VuY2VtZW50U2VydmljZTtcblx0cHJpdmF0ZSByb2xlU2VydmljZTogUm9sZVNlcnZpY2U7XG5cdHByaXZhdGUgZmVkZXJhdGVkSW5zdGFuY2VTZXJ2aWNlOiBGZWRlcmF0ZWRJbnN0YW5jZVNlcnZpY2U7XG5cdHByaXZhdGUgaWRTZXJ2aWNlOiBJZFNlcnZpY2U7XG5cdHByaXZhdGUgYXZhdGFyRGVjb3JhdGlvblNlcnZpY2U6IEF2YXRhckRlY29yYXRpb25TZXJ2aWNlO1xuXHRwcml2YXRlIGNoYXRTZXJ2aWNlOiBDaGF0U2VydmljZTtcblxuXHRjb25zdHJ1Y3Rvcihcblx0XHRwcml2YXRlIG1vZHVsZVJlZjogTW9kdWxlUmVmLFxuXG5cdFx0QEluamVjdChESS5jb25maWcpXG5cdFx0cHJpdmF0ZSBjb25maWc6IENvbmZpZyxcblxuXHRcdEBJbmplY3QoREkubWV0YSlcblx0XHRwcml2YXRlIG1ldGE6IE1pTWV0YSxcblxuXHRcdEBJbmplY3QoREkucmVkaXMpXG5cdFx0cHJpdmF0ZSByZWRpc0NsaWVudDogUmVkaXMuUmVkaXMsXG5cblx0XHRASW5qZWN0KERJLnVzZXJzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIHVzZXJzUmVwb3NpdG9yeTogVXNlcnNSZXBvc2l0b3J5LFxuXG5cdFx0QEluamVjdChESS51c2VyU2VjdXJpdHlLZXlzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIHVzZXJTZWN1cml0eUtleXNSZXBvc2l0b3J5OiBVc2VyU2VjdXJpdHlLZXlzUmVwb3NpdG9yeSxcblxuXHRcdEBJbmplY3QoREkuZm9sbG93aW5nc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSBmb2xsb3dpbmdzUmVwb3NpdG9yeTogRm9sbG93aW5nc1JlcG9zaXRvcnksXG5cblx0XHRASW5qZWN0KERJLmZvbGxvd1JlcXVlc3RzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIGZvbGxvd1JlcXVlc3RzUmVwb3NpdG9yeTogRm9sbG93UmVxdWVzdHNSZXBvc2l0b3J5LFxuXG5cdFx0QEluamVjdChESS5ibG9ja2luZ3NSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgYmxvY2tpbmdzUmVwb3NpdG9yeTogQmxvY2tpbmdzUmVwb3NpdG9yeSxcblxuXHRcdEBJbmplY3QoREkubXV0aW5nc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSBtdXRpbmdzUmVwb3NpdG9yeTogTXV0aW5nc1JlcG9zaXRvcnksXG5cblx0XHRASW5qZWN0KERJLnJlbm90ZU11dGluZ3NSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgcmVub3RlTXV0aW5nc1JlcG9zaXRvcnk6IFJlbm90ZU11dGluZ3NSZXBvc2l0b3J5LFxuXG5cdFx0QEluamVjdChESS51c2VyTm90ZVBpbmluZ3NSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgdXNlck5vdGVQaW5pbmdzUmVwb3NpdG9yeTogVXNlck5vdGVQaW5pbmdzUmVwb3NpdG9yeSxcblxuXHRcdEBJbmplY3QoREkudXNlclByb2ZpbGVzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIHVzZXJQcm9maWxlc1JlcG9zaXRvcnk6IFVzZXJQcm9maWxlc1JlcG9zaXRvcnksXG5cblx0XHRASW5qZWN0KERJLnVzZXJNZW1vc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSB1c2VyTWVtb3NSZXBvc2l0b3J5OiBVc2VyTWVtb1JlcG9zaXRvcnksXG5cdCkge1xuXHR9XG5cblx0b25Nb2R1bGVJbml0KCkge1xuXHRcdHRoaXMuYXBQZXJzb25TZXJ2aWNlID0gdGhpcy5tb2R1bGVSZWYuZ2V0KCdBcFBlcnNvblNlcnZpY2UnKTtcblx0XHR0aGlzLm5vdGVFbnRpdHlTZXJ2aWNlID0gdGhpcy5tb2R1bGVSZWYuZ2V0KCdOb3RlRW50aXR5U2VydmljZScpO1xuXHRcdHRoaXMucGFnZUVudGl0eVNlcnZpY2UgPSB0aGlzLm1vZHVsZVJlZi5nZXQoJ1BhZ2VFbnRpdHlTZXJ2aWNlJyk7XG5cdFx0dGhpcy5jdXN0b21FbW9qaVNlcnZpY2UgPSB0aGlzLm1vZHVsZVJlZi5nZXQoJ0N1c3RvbUVtb2ppU2VydmljZScpO1xuXHRcdHRoaXMuYW5ub3VuY2VtZW50U2VydmljZSA9IHRoaXMubW9kdWxlUmVmLmdldCgnQW5ub3VuY2VtZW50U2VydmljZScpO1xuXHRcdHRoaXMucm9sZVNlcnZpY2UgPSB0aGlzLm1vZHVsZVJlZi5nZXQoJ1JvbGVTZXJ2aWNlJyk7XG5cdFx0dGhpcy5mZWRlcmF0ZWRJbnN0YW5jZVNlcnZpY2UgPSB0aGlzLm1vZHVsZVJlZi5nZXQoJ0ZlZGVyYXRlZEluc3RhbmNlU2VydmljZScpO1xuXHRcdHRoaXMuaWRTZXJ2aWNlID0gdGhpcy5tb2R1bGVSZWYuZ2V0KCdJZFNlcnZpY2UnKTtcblx0XHR0aGlzLmF2YXRhckRlY29yYXRpb25TZXJ2aWNlID0gdGhpcy5tb2R1bGVSZWYuZ2V0KCdBdmF0YXJEZWNvcmF0aW9uU2VydmljZScpO1xuXHRcdHRoaXMuY2hhdFNlcnZpY2UgPSB0aGlzLm1vZHVsZVJlZi5nZXQoJ0NoYXRTZXJ2aWNlJyk7XG5cdH1cblxuXHQvLyNyZWdpb24gVmFsaWRhdG9yc1xuXHRwdWJsaWMgdmFsaWRhdGVMb2NhbFVzZXJuYW1lID0gYWp2LmNvbXBpbGUobG9jYWxVc2VybmFtZVNjaGVtYSk7XG5cdHB1YmxpYyB2YWxpZGF0ZVBhc3N3b3JkID0gYWp2LmNvbXBpbGUocGFzc3dvcmRTY2hlbWEpO1xuXHRwdWJsaWMgdmFsaWRhdGVOYW1lID0gYWp2LmNvbXBpbGUobmFtZVNjaGVtYSk7XG5cdHB1YmxpYyB2YWxpZGF0ZURlc2NyaXB0aW9uID0gYWp2LmNvbXBpbGUoZGVzY3JpcHRpb25TY2hlbWEpO1xuXHRwdWJsaWMgdmFsaWRhdGVMb2NhdGlvbiA9IGFqdi5jb21waWxlKGxvY2F0aW9uU2NoZW1hKTtcblx0cHVibGljIHZhbGlkYXRlQmlydGhkYXkgPSBhanYuY29tcGlsZShiaXJ0aGRheVNjaGVtYSk7XG5cdC8vI2VuZHJlZ2lvblxuXG5cdHB1YmxpYyBpc0xvY2FsVXNlciA9IGlzTG9jYWxVc2VyO1xuXHRwdWJsaWMgaXNSZW1vdGVVc2VyID0gaXNSZW1vdGVVc2VyO1xuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgZ2V0UmVsYXRpb24obWU6IE1pVXNlclsnaWQnXSwgdGFyZ2V0OiBNaVVzZXJbJ2lkJ10pOiBQcm9taXNlPFVzZXJSZWxhdGlvbj4ge1xuXHRcdGNvbnN0IFtcblx0XHRcdGZvbGxvd2luZyxcblx0XHRcdGlzRm9sbG93ZWQsXG5cdFx0XHRoYXNQZW5kaW5nRm9sbG93UmVxdWVzdEZyb21Zb3UsXG5cdFx0XHRoYXNQZW5kaW5nRm9sbG93UmVxdWVzdFRvWW91LFxuXHRcdFx0aXNCbG9ja2luZyxcblx0XHRcdGlzQmxvY2tlZCxcblx0XHRcdGlzTXV0ZWQsXG5cdFx0XHRpc1Jlbm90ZU11dGVkLFxuXHRcdF0gPSBhd2FpdCBQcm9taXNlLmFsbChbXG5cdFx0XHR0aGlzLmZvbGxvd2luZ3NSZXBvc2l0b3J5LmZpbmRPbmVCeSh7XG5cdFx0XHRcdGZvbGxvd2VySWQ6IG1lLFxuXHRcdFx0XHRmb2xsb3dlZUlkOiB0YXJnZXQsXG5cdFx0XHR9KSxcblx0XHRcdHRoaXMuZm9sbG93aW5nc1JlcG9zaXRvcnkuZXhpc3RzKHtcblx0XHRcdFx0d2hlcmU6IHtcblx0XHRcdFx0XHRmb2xsb3dlcklkOiB0YXJnZXQsXG5cdFx0XHRcdFx0Zm9sbG93ZWVJZDogbWUsXG5cdFx0XHRcdH0sXG5cdFx0XHR9KSxcblx0XHRcdHRoaXMuZm9sbG93UmVxdWVzdHNSZXBvc2l0b3J5LmV4aXN0cyh7XG5cdFx0XHRcdHdoZXJlOiB7XG5cdFx0XHRcdFx0Zm9sbG93ZXJJZDogbWUsXG5cdFx0XHRcdFx0Zm9sbG93ZWVJZDogdGFyZ2V0LFxuXHRcdFx0XHR9LFxuXHRcdFx0fSksXG5cdFx0XHR0aGlzLmZvbGxvd1JlcXVlc3RzUmVwb3NpdG9yeS5leGlzdHMoe1xuXHRcdFx0XHR3aGVyZToge1xuXHRcdFx0XHRcdGZvbGxvd2VySWQ6IHRhcmdldCxcblx0XHRcdFx0XHRmb2xsb3dlZUlkOiBtZSxcblx0XHRcdFx0fSxcblx0XHRcdH0pLFxuXHRcdFx0dGhpcy5ibG9ja2luZ3NSZXBvc2l0b3J5LmV4aXN0cyh7XG5cdFx0XHRcdHdoZXJlOiB7XG5cdFx0XHRcdFx0YmxvY2tlcklkOiBtZSxcblx0XHRcdFx0XHRibG9ja2VlSWQ6IHRhcmdldCxcblx0XHRcdFx0fSxcblx0XHRcdH0pLFxuXHRcdFx0dGhpcy5ibG9ja2luZ3NSZXBvc2l0b3J5LmV4aXN0cyh7XG5cdFx0XHRcdHdoZXJlOiB7XG5cdFx0XHRcdFx0YmxvY2tlcklkOiB0YXJnZXQsXG5cdFx0XHRcdFx0YmxvY2tlZUlkOiBtZSxcblx0XHRcdFx0fSxcblx0XHRcdH0pLFxuXHRcdFx0dGhpcy5tdXRpbmdzUmVwb3NpdG9yeS5leGlzdHMoe1xuXHRcdFx0XHR3aGVyZToge1xuXHRcdFx0XHRcdG11dGVySWQ6IG1lLFxuXHRcdFx0XHRcdG11dGVlSWQ6IHRhcmdldCxcblx0XHRcdFx0fSxcblx0XHRcdH0pLFxuXHRcdFx0dGhpcy5yZW5vdGVNdXRpbmdzUmVwb3NpdG9yeS5leGlzdHMoe1xuXHRcdFx0XHR3aGVyZToge1xuXHRcdFx0XHRcdG11dGVySWQ6IG1lLFxuXHRcdFx0XHRcdG11dGVlSWQ6IHRhcmdldCxcblx0XHRcdFx0fSxcblx0XHRcdH0pLFxuXHRcdF0pO1xuXG5cdFx0cmV0dXJuIHtcblx0XHRcdGlkOiB0YXJnZXQsXG5cdFx0XHRmb2xsb3dpbmcsXG5cdFx0XHRpc0ZvbGxvd2luZzogZm9sbG93aW5nICE9IG51bGwsXG5cdFx0XHRpc0ZvbGxvd2VkLFxuXHRcdFx0aGFzUGVuZGluZ0ZvbGxvd1JlcXVlc3RGcm9tWW91LFxuXHRcdFx0aGFzUGVuZGluZ0ZvbGxvd1JlcXVlc3RUb1lvdSxcblx0XHRcdGlzQmxvY2tpbmcsXG5cdFx0XHRpc0Jsb2NrZWQsXG5cdFx0XHRpc011dGVkLFxuXHRcdFx0aXNSZW5vdGVNdXRlZCxcblx0XHR9O1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyBnZXRSZWxhdGlvbnMobWU6IE1pVXNlclsnaWQnXSwgdGFyZ2V0czogTWlVc2VyWydpZCddW10pOiBQcm9taXNlPE1hcDxNaVVzZXJbJ2lkJ10sIFVzZXJSZWxhdGlvbj4+IHtcblx0XHRjb25zdCBbXG5cdFx0XHRmb2xsb3dlcnMsXG5cdFx0XHRmb2xsb3dlZXMsXG5cdFx0XHRmb2xsb3dlcnNSZXF1ZXN0cyxcblx0XHRcdGZvbGxvd2Vlc1JlcXVlc3RzLFxuXHRcdFx0YmxvY2tlcnMsXG5cdFx0XHRibG9ja2Vlcyxcblx0XHRcdG11dGVycyxcblx0XHRcdHJlbm90ZU11dGVycyxcblx0XHRdID0gYXdhaXQgUHJvbWlzZS5hbGwoW1xuXHRcdFx0dGhpcy5mb2xsb3dpbmdzUmVwb3NpdG9yeS5maW5kQnkoeyBmb2xsb3dlcklkOiBtZSB9KVxuXHRcdFx0XHQudGhlbihmID0+IG5ldyBNYXAoZi5tYXAoaXQgPT4gW2l0LmZvbGxvd2VlSWQsIGl0XSkpKSxcblx0XHRcdHRoaXMuZm9sbG93aW5nc1JlcG9zaXRvcnkuY3JlYXRlUXVlcnlCdWlsZGVyKCdmJylcblx0XHRcdFx0LnNlbGVjdCgnZi5mb2xsb3dlcklkJylcblx0XHRcdFx0LndoZXJlKCdmLmZvbGxvd2VlSWQgPSA6bWUnLCB7IG1lIH0pXG5cdFx0XHRcdC5nZXRSYXdNYW55PHsgZl9mb2xsb3dlcklkOiBzdHJpbmcgfT4oKVxuXHRcdFx0XHQudGhlbihpdCA9PiBpdC5tYXAoaXQgPT4gaXQuZl9mb2xsb3dlcklkKSksXG5cdFx0XHR0aGlzLmZvbGxvd1JlcXVlc3RzUmVwb3NpdG9yeS5jcmVhdGVRdWVyeUJ1aWxkZXIoJ2YnKVxuXHRcdFx0XHQuc2VsZWN0KCdmLmZvbGxvd2VlSWQnKVxuXHRcdFx0XHQud2hlcmUoJ2YuZm9sbG93ZXJJZCA9IDptZScsIHsgbWUgfSlcblx0XHRcdFx0LmdldFJhd01hbnk8eyBmX2ZvbGxvd2VlSWQ6IHN0cmluZyB9PigpXG5cdFx0XHRcdC50aGVuKGl0ID0+IGl0Lm1hcChpdCA9PiBpdC5mX2ZvbGxvd2VlSWQpKSxcblx0XHRcdHRoaXMuZm9sbG93UmVxdWVzdHNSZXBvc2l0b3J5LmNyZWF0ZVF1ZXJ5QnVpbGRlcignZicpXG5cdFx0XHRcdC5zZWxlY3QoJ2YuZm9sbG93ZXJJZCcpXG5cdFx0XHRcdC53aGVyZSgnZi5mb2xsb3dlZUlkID0gOm1lJywgeyBtZSB9KVxuXHRcdFx0XHQuZ2V0UmF3TWFueTx7IGZfZm9sbG93ZXJJZDogc3RyaW5nIH0+KClcblx0XHRcdFx0LnRoZW4oaXQgPT4gaXQubWFwKGl0ID0+IGl0LmZfZm9sbG93ZXJJZCkpLFxuXHRcdFx0dGhpcy5ibG9ja2luZ3NSZXBvc2l0b3J5LmNyZWF0ZVF1ZXJ5QnVpbGRlcignYicpXG5cdFx0XHRcdC5zZWxlY3QoJ2IuYmxvY2tlZUlkJylcblx0XHRcdFx0LndoZXJlKCdiLmJsb2NrZXJJZCA9IDptZScsIHsgbWUgfSlcblx0XHRcdFx0LmdldFJhd01hbnk8eyBiX2Jsb2NrZWVJZDogc3RyaW5nIH0+KClcblx0XHRcdFx0LnRoZW4oaXQgPT4gaXQubWFwKGl0ID0+IGl0LmJfYmxvY2tlZUlkKSksXG5cdFx0XHR0aGlzLmJsb2NraW5nc1JlcG9zaXRvcnkuY3JlYXRlUXVlcnlCdWlsZGVyKCdiJylcblx0XHRcdFx0LnNlbGVjdCgnYi5ibG9ja2VySWQnKVxuXHRcdFx0XHQud2hlcmUoJ2IuYmxvY2tlZUlkID0gOm1lJywgeyBtZSB9KVxuXHRcdFx0XHQuZ2V0UmF3TWFueTx7IGJfYmxvY2tlcklkOiBzdHJpbmcgfT4oKVxuXHRcdFx0XHQudGhlbihpdCA9PiBpdC5tYXAoaXQgPT4gaXQuYl9ibG9ja2VySWQpKSxcblx0XHRcdHRoaXMubXV0aW5nc1JlcG9zaXRvcnkuY3JlYXRlUXVlcnlCdWlsZGVyKCdtJylcblx0XHRcdFx0LnNlbGVjdCgnbS5tdXRlZUlkJylcblx0XHRcdFx0LndoZXJlKCdtLm11dGVySWQgPSA6bWUnLCB7IG1lIH0pXG5cdFx0XHRcdC5nZXRSYXdNYW55PHsgbV9tdXRlZUlkOiBzdHJpbmcgfT4oKVxuXHRcdFx0XHQudGhlbihpdCA9PiBpdC5tYXAoaXQgPT4gaXQubV9tdXRlZUlkKSksXG5cdFx0XHR0aGlzLnJlbm90ZU11dGluZ3NSZXBvc2l0b3J5LmNyZWF0ZVF1ZXJ5QnVpbGRlcignbScpXG5cdFx0XHRcdC5zZWxlY3QoJ20ubXV0ZWVJZCcpXG5cdFx0XHRcdC53aGVyZSgnbS5tdXRlcklkID0gOm1lJywgeyBtZSB9KVxuXHRcdFx0XHQuZ2V0UmF3TWFueTx7IG1fbXV0ZWVJZDogc3RyaW5nIH0+KClcblx0XHRcdFx0LnRoZW4oaXQgPT4gaXQubWFwKGl0ID0+IGl0Lm1fbXV0ZWVJZCkpLFxuXHRcdF0pO1xuXG5cdFx0cmV0dXJuIG5ldyBNYXAoXG5cdFx0XHR0YXJnZXRzLm1hcCh0YXJnZXQgPT4ge1xuXHRcdFx0XHRjb25zdCBmb2xsb3dpbmcgPSBmb2xsb3dlcnMuZ2V0KHRhcmdldCkgPz8gbnVsbDtcblxuXHRcdFx0XHRyZXR1cm4gW1xuXHRcdFx0XHRcdHRhcmdldCxcblx0XHRcdFx0XHR7XG5cdFx0XHRcdFx0XHRpZDogdGFyZ2V0LFxuXHRcdFx0XHRcdFx0Zm9sbG93aW5nOiBmb2xsb3dpbmcsXG5cdFx0XHRcdFx0XHRpc0ZvbGxvd2luZzogZm9sbG93aW5nICE9IG51bGwsXG5cdFx0XHRcdFx0XHRpc0ZvbGxvd2VkOiBmb2xsb3dlZXMuaW5jbHVkZXModGFyZ2V0KSxcblx0XHRcdFx0XHRcdGhhc1BlbmRpbmdGb2xsb3dSZXF1ZXN0RnJvbVlvdTogZm9sbG93ZXJzUmVxdWVzdHMuaW5jbHVkZXModGFyZ2V0KSxcblx0XHRcdFx0XHRcdGhhc1BlbmRpbmdGb2xsb3dSZXF1ZXN0VG9Zb3U6IGZvbGxvd2Vlc1JlcXVlc3RzLmluY2x1ZGVzKHRhcmdldCksXG5cdFx0XHRcdFx0XHRpc0Jsb2NraW5nOiBibG9ja2Vycy5pbmNsdWRlcyh0YXJnZXQpLFxuXHRcdFx0XHRcdFx0aXNCbG9ja2VkOiBibG9ja2Vlcy5pbmNsdWRlcyh0YXJnZXQpLFxuXHRcdFx0XHRcdFx0aXNNdXRlZDogbXV0ZXJzLmluY2x1ZGVzKHRhcmdldCksXG5cdFx0XHRcdFx0XHRpc1Jlbm90ZU11dGVkOiByZW5vdGVNdXRlcnMuaW5jbHVkZXModGFyZ2V0KSxcblx0XHRcdFx0XHR9LFxuXHRcdFx0XHRdO1xuXHRcdFx0fSksXG5cdFx0KTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgZ2V0SGFzVW5yZWFkQW50ZW5uYSh1c2VySWQ6IE1pVXNlclsnaWQnXSk6IFByb21pc2U8Ym9vbGVhbj4ge1xuXHRcdC8qXG5cdFx0Y29uc3QgbXlBbnRlbm5hcyA9IChhd2FpdCB0aGlzLmFudGVubmFTZXJ2aWNlLmdldEFudGVubmFzKCkpLmZpbHRlcihhID0+IGEudXNlcklkID09PSB1c2VySWQpO1xuXG5cdFx0Y29uc3QgaXNVbnJlYWQgPSAobXlBbnRlbm5hcy5sZW5ndGggPiAwID8gYXdhaXQgdGhpcy5hbnRlbm5hTm90ZXNSZXBvc2l0b3J5LmV4aXN0cyh7XG5cdFx0XHR3aGVyZToge1xuXHRcdFx0XHRhbnRlbm5hSWQ6IEluKG15QW50ZW5uYXMubWFwKHggPT4geC5pZCkpLFxuXHRcdFx0XHRyZWFkOiBmYWxzZSxcblx0XHRcdH0sXG5cdFx0fSkgOiBmYWxzZSk7XG5cblx0XHRyZXR1cm4gaXNVbnJlYWQ7XG5cdFx0Ki9cblx0XHRyZXR1cm4gZmFsc2U7IC8vIFRPRE9cblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgZ2V0Tm90aWZpY2F0aW9uc0luZm8odXNlcklkOiBNaVVzZXJbJ2lkJ10pOiBQcm9taXNlPHtcblx0XHRoYXNVbnJlYWQ6IGJvb2xlYW47XG5cdFx0dW5yZWFkQ291bnQ6IG51bWJlcjtcblx0fT4ge1xuXHRcdGNvbnN0IHJlc3BvbnNlID0ge1xuXHRcdFx0aGFzVW5yZWFkOiBmYWxzZSxcblx0XHRcdHVucmVhZENvdW50OiAwLFxuXHRcdH07XG5cblx0XHRjb25zdCBsYXRlc3RSZWFkTm90aWZpY2F0aW9uSWQgPSBhd2FpdCB0aGlzLnJlZGlzQ2xpZW50LmdldChgbGF0ZXN0UmVhZE5vdGlmaWNhdGlvbjoke3VzZXJJZH1gKTtcblxuXHRcdGlmICghbGF0ZXN0UmVhZE5vdGlmaWNhdGlvbklkKSB7XG5cdFx0XHRyZXNwb25zZS51bnJlYWRDb3VudCA9IGF3YWl0IHRoaXMucmVkaXNDbGllbnQueGxlbihgbm90aWZpY2F0aW9uVGltZWxpbmU6JHt1c2VySWR9YCk7XG5cdFx0fSBlbHNlIHtcblx0XHRcdGNvbnN0IGxhdGVzdE5vdGlmaWNhdGlvbklkc1JlcyA9IGF3YWl0IHRoaXMucmVkaXNDbGllbnQueHJldnJhbmdlKFxuXHRcdFx0XHRgbm90aWZpY2F0aW9uVGltZWxpbmU6JHt1c2VySWR9YCxcblx0XHRcdFx0JysnLFxuXHRcdFx0XHRsYXRlc3RSZWFkTm90aWZpY2F0aW9uSWQsXG5cdFx0XHQpO1xuXG5cdFx0XHRyZXNwb25zZS51bnJlYWRDb3VudCA9IChsYXRlc3ROb3RpZmljYXRpb25JZHNSZXMubGVuZ3RoIC0gMSA+PSAwKSA/IGxhdGVzdE5vdGlmaWNhdGlvbklkc1Jlcy5sZW5ndGggLSAxIDogMDtcblx0XHR9XG5cblx0XHRpZiAocmVzcG9uc2UudW5yZWFkQ291bnQgPiAwKSB7XG5cdFx0XHRyZXNwb25zZS5oYXNVbnJlYWQgPSB0cnVlO1xuXHRcdH1cblxuXHRcdHJldHVybiByZXNwb25zZTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgZ2V0SGFzUGVuZGluZ1JlY2VpdmVkRm9sbG93UmVxdWVzdCh1c2VySWQ6IE1pVXNlclsnaWQnXSk6IFByb21pc2U8Ym9vbGVhbj4ge1xuXHRcdGNvbnN0IGNvdW50ID0gYXdhaXQgdGhpcy5mb2xsb3dSZXF1ZXN0c1JlcG9zaXRvcnkuY291bnRCeSh7XG5cdFx0XHRmb2xsb3dlZUlkOiB1c2VySWQsXG5cdFx0fSk7XG5cblx0XHRyZXR1cm4gY291bnQgPiAwO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBnZXRPbmxpbmVTdGF0dXModXNlcjogTWlVc2VyKTogJ3Vua25vd24nIHwgJ29ubGluZScgfCAnYWN0aXZlJyB8ICdvZmZsaW5lJyB7XG5cdFx0aWYgKHVzZXIuaGlkZU9ubGluZVN0YXR1cykgcmV0dXJuICd1bmtub3duJztcblx0XHRpZiAodXNlci5sYXN0QWN0aXZlRGF0ZSA9PSBudWxsKSByZXR1cm4gJ3Vua25vd24nO1xuXHRcdGNvbnN0IGVsYXBzZWQgPSBEYXRlLm5vdygpIC0gdXNlci5sYXN0QWN0aXZlRGF0ZS5nZXRUaW1lKCk7XG5cdFx0cmV0dXJuIChcblx0XHRcdGVsYXBzZWQgPCBVU0VSX09OTElORV9USFJFU0hPTEQgPyAnb25saW5lJyA6XG5cdFx0XHRlbGFwc2VkIDwgVVNFUl9BQ1RJVkVfVEhSRVNIT0xEID8gJ2FjdGl2ZScgOlxuXHRcdFx0J29mZmxpbmUnXG5cdFx0KTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgZ2V0SWRlbnRpY29uVXJsKHVzZXI6IE1pVXNlcik6IHN0cmluZyB7XG5cdFx0aWYgKCh1c2VyLmhvc3QgPT0gbnVsbCB8fCB1c2VyLmhvc3QgPT09IHRoaXMuY29uZmlnLmhvc3QpICYmIHVzZXIudXNlcm5hbWUuaW5jbHVkZXMoJy4nKSAmJiB0aGlzLm1ldGEuaWNvblVybCkgeyAvLyDjg63jg7zjgqvjg6vjga7jgrfjgrnjg4bjg6DjgqLjgqvjgqbjg7Pjg4jjga7loLTlkIhcblx0XHRcdHJldHVybiB0aGlzLm1ldGEuaWNvblVybDtcblx0XHR9IGVsc2Uge1xuXHRcdFx0cmV0dXJuIGAke3RoaXMuY29uZmlnLnVybH0vaWRlbnRpY29uLyR7dXNlci51c2VybmFtZS50b0xvd2VyQ2FzZSgpfUAke3VzZXIuaG9zdCA/PyB0aGlzLmNvbmZpZy5ob3N0fWA7XG5cdFx0fVxuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBnZXRVc2VyVXJpKHVzZXI6IE1pTG9jYWxVc2VyIHwgTWlQYXJ0aWFsTG9jYWxVc2VyIHwgTWlSZW1vdGVVc2VyIHwgTWlQYXJ0aWFsUmVtb3RlVXNlcik6IHN0cmluZyB7XG5cdFx0cmV0dXJuIHRoaXMuaXNSZW1vdGVVc2VyKHVzZXIpXG5cdFx0XHQ/IHVzZXIudXJpIDogdGhpcy5nZW5Mb2NhbFVzZXJVcmkodXNlci5pZCk7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGdlbkxvY2FsVXNlclVyaSh1c2VySWQ6IHN0cmluZyk6IHN0cmluZyB7XG5cdFx0cmV0dXJuIGAke3RoaXMuY29uZmlnLnVybH0vdXNlcnMvJHt1c2VySWR9YDtcblx0fVxuXG5cdHB1YmxpYyBhc3luYyBwYWNrPFMgZXh0ZW5kcyAnTWVEZXRhaWxlZCcgfCAnVXNlckRldGFpbGVkTm90TWUnIHwgJ1VzZXJEZXRhaWxlZCcgfCAnVXNlckxpdGUnID0gJ1VzZXJMaXRlJz4oXG5cdFx0c3JjOiBNaVVzZXJbJ2lkJ10gfCBNaVVzZXIsXG5cdFx0bWU/OiB7IGlkOiBNaVVzZXJbJ2lkJ107IH0gfCBudWxsIHwgdW5kZWZpbmVkLFxuXHRcdG9wdGlvbnM/OiB7XG5cdFx0XHRzY2hlbWE/OiBTLFxuXHRcdFx0aW5jbHVkZVNlY3JldHM/OiBib29sZWFuLFxuXHRcdFx0dXNlclByb2ZpbGU/OiBNaVVzZXJQcm9maWxlLFxuXHRcdFx0dXNlclJlbGF0aW9ucz86IE1hcDxNaVVzZXJbJ2lkJ10sIFVzZXJSZWxhdGlvbj4sXG5cdFx0XHR1c2VyTWVtb3M/OiBNYXA8TWlVc2VyWydpZCddLCBzdHJpbmcgfCBudWxsPixcblx0XHRcdHBpbk5vdGVzPzogTWFwPE1pVXNlclsnaWQnXSwgTWlVc2VyTm90ZVBpbmluZ1tdPixcblx0XHR9LFxuXHQpOiBQcm9taXNlPFBhY2tlZDxTPj4ge1xuXHRcdGNvbnN0IG9wdHMgPSBPYmplY3QuYXNzaWduKHtcblx0XHRcdHNjaGVtYTogJ1VzZXJMaXRlJyxcblx0XHRcdGluY2x1ZGVTZWNyZXRzOiBmYWxzZSxcblx0XHR9LCBvcHRpb25zKTtcblxuXHRcdGNvbnN0IHVzZXIgPSB0eXBlb2Ygc3JjID09PSAnb2JqZWN0JyA/IHNyYyA6IGF3YWl0IHRoaXMudXNlcnNSZXBvc2l0b3J5LmZpbmRPbmVCeU9yRmFpbCh7IGlkOiBzcmMgfSk7XG5cblx0XHRjb25zdCBpc0RldGFpbGVkID0gb3B0cy5zY2hlbWEgIT09ICdVc2VyTGl0ZSc7XG5cdFx0Y29uc3QgbWVJZCA9IG1lID8gbWUuaWQgOiBudWxsO1xuXHRcdGNvbnN0IGlzTWUgPSBtZUlkID09PSB1c2VyLmlkO1xuXHRcdGNvbnN0IGlBbU1vZGVyYXRvciA9IG1lID8gYXdhaXQgdGhpcy5yb2xlU2VydmljZS5pc01vZGVyYXRvcihtZSBhcyBNaVVzZXIpIDogZmFsc2U7XG5cblx0XHRjb25zdCBwcm9maWxlID0gaXNEZXRhaWxlZFxuXHRcdFx0PyAob3B0cy51c2VyUHJvZmlsZSA/PyBhd2FpdCB0aGlzLnVzZXJQcm9maWxlc1JlcG9zaXRvcnkuZmluZE9uZUJ5T3JGYWlsKHsgdXNlcklkOiB1c2VyLmlkIH0pKVxuXHRcdFx0OiBudWxsO1xuXG5cdFx0bGV0IHJlbGF0aW9uOiBVc2VyUmVsYXRpb24gfCBudWxsID0gbnVsbDtcblx0XHRpZiAobWVJZCAmJiAhaXNNZSAmJiBpc0RldGFpbGVkKSB7XG5cdFx0XHRpZiAob3B0cy51c2VyUmVsYXRpb25zKSB7XG5cdFx0XHRcdHJlbGF0aW9uID0gb3B0cy51c2VyUmVsYXRpb25zLmdldCh1c2VyLmlkKSA/PyBudWxsO1xuXHRcdFx0fSBlbHNlIHtcblx0XHRcdFx0cmVsYXRpb24gPSBhd2FpdCB0aGlzLmdldFJlbGF0aW9uKG1lSWQsIHVzZXIuaWQpO1xuXHRcdFx0fVxuXHRcdH1cblxuXHRcdGxldCBtZW1vOiBzdHJpbmcgfCBudWxsID0gbnVsbDtcblx0XHRpZiAoaXNEZXRhaWxlZCAmJiBtZUlkKSB7XG5cdFx0XHRpZiAob3B0cy51c2VyTWVtb3MpIHtcblx0XHRcdFx0bWVtbyA9IG9wdHMudXNlck1lbW9zLmdldCh1c2VyLmlkKSA/PyBudWxsO1xuXHRcdFx0fSBlbHNlIHtcblx0XHRcdFx0bWVtbyA9IGF3YWl0IHRoaXMudXNlck1lbW9zUmVwb3NpdG9yeS5maW5kT25lQnkoeyB1c2VySWQ6IG1lSWQsIHRhcmdldFVzZXJJZDogdXNlci5pZCB9KVxuXHRcdFx0XHRcdC50aGVuKHJvdyA9PiByb3c/Lm1lbW8gPz8gbnVsbCk7XG5cdFx0XHR9XG5cdFx0fVxuXG5cdFx0bGV0IHBpbnM6IE1pVXNlck5vdGVQaW5pbmdbXSA9IFtdO1xuXHRcdGlmIChpc0RldGFpbGVkKSB7XG5cdFx0XHRpZiAob3B0cy5waW5Ob3Rlcykge1xuXHRcdFx0XHRwaW5zID0gb3B0cy5waW5Ob3Rlcy5nZXQodXNlci5pZCkgPz8gW107XG5cdFx0XHR9IGVsc2Uge1xuXHRcdFx0XHRwaW5zID0gYXdhaXQgdGhpcy51c2VyTm90ZVBpbmluZ3NSZXBvc2l0b3J5LmNyZWF0ZVF1ZXJ5QnVpbGRlcigncGluJylcblx0XHRcdFx0XHQud2hlcmUoJ3Bpbi51c2VySWQgPSA6dXNlcklkJywgeyB1c2VySWQ6IHVzZXIuaWQgfSlcblx0XHRcdFx0XHQuaW5uZXJKb2luQW5kU2VsZWN0KCdwaW4ubm90ZScsICdub3RlJylcblx0XHRcdFx0XHQub3JkZXJCeSgncGluLmlkJywgJ0RFU0MnKVxuXHRcdFx0XHRcdC5nZXRNYW55KCk7XG5cdFx0XHR9XG5cdFx0fVxuXG5cdFx0Y29uc3QgZm9sbG93aW5nQ291bnQgPSBwcm9maWxlID09IG51bGwgPyBudWxsIDpcblx0XHRcdChwcm9maWxlLmZvbGxvd2luZ1Zpc2liaWxpdHkgPT09ICdwdWJsaWMnKSB8fCBpc01lIHx8IGlBbU1vZGVyYXRvciA/IHVzZXIuZm9sbG93aW5nQ291bnQgOlxuXHRcdFx0KHByb2ZpbGUuZm9sbG93aW5nVmlzaWJpbGl0eSA9PT0gJ2ZvbGxvd2VycycpICYmIChyZWxhdGlvbiAmJiByZWxhdGlvbi5pc0ZvbGxvd2luZykgPyB1c2VyLmZvbGxvd2luZ0NvdW50IDpcblx0XHRcdG51bGw7XG5cblx0XHRjb25zdCBmb2xsb3dlcnNDb3VudCA9IHByb2ZpbGUgPT0gbnVsbCA/IG51bGwgOlxuXHRcdFx0KHByb2ZpbGUuZm9sbG93ZXJzVmlzaWJpbGl0eSA9PT0gJ3B1YmxpYycpIHx8IGlzTWUgfHwgaUFtTW9kZXJhdG9yID8gdXNlci5mb2xsb3dlcnNDb3VudCA6XG5cdFx0XHQocHJvZmlsZS5mb2xsb3dlcnNWaXNpYmlsaXR5ID09PSAnZm9sbG93ZXJzJykgJiYgKHJlbGF0aW9uICYmIHJlbGF0aW9uLmlzRm9sbG93aW5nKSA/IHVzZXIuZm9sbG93ZXJzQ291bnQgOlxuXHRcdFx0bnVsbDtcblxuXHRcdGNvbnN0IGlzTW9kZXJhdG9yID0gaXNNZSAmJiBpc0RldGFpbGVkID8gdGhpcy5yb2xlU2VydmljZS5pc01vZGVyYXRvcih1c2VyKSA6IHVuZGVmaW5lZDtcblx0XHRjb25zdCBpc0FkbWluID0gaXNNZSAmJiBpc0RldGFpbGVkID8gdGhpcy5yb2xlU2VydmljZS5pc0FkbWluaXN0cmF0b3IodXNlcikgOiB1bmRlZmluZWQ7XG5cdFx0Y29uc3QgdW5yZWFkQW5ub3VuY2VtZW50cyA9IGlzTWUgJiYgaXNEZXRhaWxlZCA/XG5cdFx0XHQoYXdhaXQgdGhpcy5hbm5vdW5jZW1lbnRTZXJ2aWNlLmdldFVucmVhZEFubm91bmNlbWVudHModXNlcikpLm1hcCgoYW5ub3VuY2VtZW50KSA9PiAoe1xuXHRcdFx0XHRjcmVhdGVkQXQ6IHRoaXMuaWRTZXJ2aWNlLnBhcnNlKGFubm91bmNlbWVudC5pZCkuZGF0ZS50b0lTT1N0cmluZygpLFxuXHRcdFx0XHQuLi5hbm5vdW5jZW1lbnQsXG5cdFx0XHR9KSkgOiBudWxsO1xuXG5cdFx0Y29uc3Qgbm90aWZpY2F0aW9uc0luZm8gPSBpc01lICYmIGlzRGV0YWlsZWQgPyBhd2FpdCB0aGlzLmdldE5vdGlmaWNhdGlvbnNJbmZvKHVzZXIuaWQpIDogbnVsbDtcblxuXHRcdC8vIFRPRE86IOS+i+OBiOOBsCBhdmF0YXJVcmw6IHRydWUg44Gq44Gp6ZaT6YGV44Gj44Gf5Z6L44KS6Kit5a6a44GX44Gm44KC5Z6L44Ko44Op44O844Gr44Gq44KJ44Gq44GE44Gu44KS44Gp44GG44Gr44GL44GZ44KLKOOCuOOCp+ODjeODquOCr+OCueS9v+OCj+OBquOBhOaWueazleOBp+Wun+ijheOBmeOCi+OBl+OBi+OBquOBleOBneOBhu+8nylcblx0XHRjb25zdCBwYWNrZWQgPSB7XG5cdFx0XHRpZDogdXNlci5pZCxcblx0XHRcdG5hbWU6IHVzZXIubmFtZSxcblx0XHRcdHVzZXJuYW1lOiB1c2VyLnVzZXJuYW1lLFxuXHRcdFx0aG9zdDogdXNlci5ob3N0LFxuXHRcdFx0YXZhdGFyVXJsOiAodXNlci5hdmF0YXJJZCA9PSBudWxsID8gbnVsbCA6IHVzZXIuYXZhdGFyVXJsKSA/PyB0aGlzLmdldElkZW50aWNvblVybCh1c2VyKSxcblx0XHRcdGF2YXRhckJsdXJoYXNoOiAodXNlci5hdmF0YXJJZCA9PSBudWxsID8gbnVsbCA6IHVzZXIuYXZhdGFyQmx1cmhhc2gpLFxuXHRcdFx0YXZhdGFyRGVjb3JhdGlvbnM6IHVzZXIuYXZhdGFyRGVjb3JhdGlvbnMubGVuZ3RoID4gMCA/IHRoaXMuYXZhdGFyRGVjb3JhdGlvblNlcnZpY2UuZ2V0QWxsKCkudGhlbihkZWNvcmF0aW9ucyA9PiB1c2VyLmF2YXRhckRlY29yYXRpb25zLmZpbHRlcih1ZCA9PiBkZWNvcmF0aW9ucy5zb21lKGQgPT4gZC5pZCA9PT0gdWQuaWQpKS5tYXAodWQgPT4gKHtcblx0XHRcdFx0aWQ6IHVkLmlkLFxuXHRcdFx0XHRhbmdsZTogdWQuYW5nbGUgfHwgdW5kZWZpbmVkLFxuXHRcdFx0XHRmbGlwSDogdWQuZmxpcEggfHwgdW5kZWZpbmVkLFxuXHRcdFx0XHRvZmZzZXRYOiB1ZC5vZmZzZXRYIHx8IHVuZGVmaW5lZCxcblx0XHRcdFx0b2Zmc2V0WTogdWQub2Zmc2V0WSB8fCB1bmRlZmluZWQsXG5cdFx0XHRcdHVybDogZGVjb3JhdGlvbnMuZmluZChkID0+IGQuaWQgPT09IHVkLmlkKSEudXJsLFxuXHRcdFx0fSkpKSA6IFtdLFxuXHRcdFx0aXNCb3Q6IHVzZXIuaXNCb3QsXG5cdFx0XHRpc0NhdDogdXNlci5pc0NhdCxcblx0XHRcdHJlcXVpcmVTaWduaW5Ub1ZpZXdDb250ZW50czogdXNlci5yZXF1aXJlU2lnbmluVG9WaWV3Q29udGVudHMgPT09IGZhbHNlID8gdW5kZWZpbmVkIDogdHJ1ZSxcblx0XHRcdG1ha2VOb3Rlc0ZvbGxvd2Vyc09ubHlCZWZvcmU6IHVzZXIubWFrZU5vdGVzRm9sbG93ZXJzT25seUJlZm9yZSA/PyB1bmRlZmluZWQsXG5cdFx0XHRtYWtlTm90ZXNIaWRkZW5CZWZvcmU6IHVzZXIubWFrZU5vdGVzSGlkZGVuQmVmb3JlID8/IHVuZGVmaW5lZCxcblx0XHRcdGluc3RhbmNlOiB1c2VyLmhvc3QgPyB0aGlzLmZlZGVyYXRlZEluc3RhbmNlU2VydmljZS5mZWRlcmF0ZWRJbnN0YW5jZUNhY2hlLmZldGNoKHVzZXIuaG9zdCkudGhlbihpbnN0YW5jZSA9PiBpbnN0YW5jZSA/IHtcblx0XHRcdFx0bmFtZTogaW5zdGFuY2UubmFtZSxcblx0XHRcdFx0c29mdHdhcmVOYW1lOiBpbnN0YW5jZS5zb2Z0d2FyZU5hbWUsXG5cdFx0XHRcdHNvZnR3YXJlVmVyc2lvbjogaW5zdGFuY2Uuc29mdHdhcmVWZXJzaW9uLFxuXHRcdFx0XHRpY29uVXJsOiBpbnN0YW5jZS5pY29uVXJsLFxuXHRcdFx0XHRmYXZpY29uVXJsOiBpbnN0YW5jZS5mYXZpY29uVXJsLFxuXHRcdFx0XHR0aGVtZUNvbG9yOiBpbnN0YW5jZS50aGVtZUNvbG9yLFxuXHRcdFx0fSA6IHVuZGVmaW5lZCkgOiB1bmRlZmluZWQsXG5cdFx0XHRlbW9qaXM6IHRoaXMuY3VzdG9tRW1vamlTZXJ2aWNlLnBvcHVsYXRlRW1vamlzKHVzZXIuZW1vamlzLCB1c2VyLmhvc3QpLFxuXHRcdFx0b25saW5lU3RhdHVzOiB0aGlzLmdldE9ubGluZVN0YXR1cyh1c2VyKSxcblx0XHRcdC8vIOODkeODleOCqeODvOODnuODs+OCueS4iuOBrueQhueUseOBp+OAgeaYjuekuueahOOBq+ioreWumuOBl+OBquOBhOWgtOWQiOOBr+ODreODvOOCq+ODq+ODpuODvOOCtuODvOOBruOBv+WPluW+l1xuXHRcdFx0YmFkZ2VSb2xlczogKHRoaXMubWV0YS5zaG93Um9sZUJhZGdlc09mUmVtb3RlVXNlcnMgfHwgdXNlci5ob3N0ID09IG51bGwpID8gdGhpcy5yb2xlU2VydmljZS5nZXRVc2VyQmFkZ2VSb2xlcyh1c2VyLmlkKS50aGVuKChycykgPT4gcnNcblx0XHRcdFx0LmZpbHRlcigocikgPT4gci5pc1B1YmxpYyB8fCBpQW1Nb2RlcmF0b3IpXG5cdFx0XHRcdC5zb3J0KChhLCBiKSA9PiBiLmRpc3BsYXlPcmRlciAtIGEuZGlzcGxheU9yZGVyKVxuXHRcdFx0XHQubWFwKChyKSA9PiAoe1xuXHRcdFx0XHRcdG5hbWU6IHIubmFtZSxcblx0XHRcdFx0XHRpY29uVXJsOiByLmljb25VcmwsXG5cdFx0XHRcdFx0ZGlzcGxheU9yZGVyOiByLmRpc3BsYXlPcmRlcixcblx0XHRcdFx0fSkpLFxuXHRcdFx0KSA6IHVuZGVmaW5lZCxcblxuXHRcdFx0Li4uKGlzRGV0YWlsZWQgPyB7XG5cdFx0XHRcdHVybDogcHJvZmlsZSEudXJsLFxuXHRcdFx0XHR1cmk6IHVzZXIudXJpLFxuXHRcdFx0XHRtb3ZlZFRvOiB1c2VyLm1vdmVkVG9VcmkgPyB0aGlzLmFwUGVyc29uU2VydmljZS5yZXNvbHZlUGVyc29uKHVzZXIubW92ZWRUb1VyaSkudGhlbih1c2VyID0+IHVzZXIuaWQpLmNhdGNoKCgpID0+IG51bGwpIDogbnVsbCxcblx0XHRcdFx0YWxzb0tub3duQXM6IHVzZXIuYWxzb0tub3duQXNcblx0XHRcdFx0XHQ/IFByb21pc2UuYWxsKHVzZXIuYWxzb0tub3duQXMubWFwKHVyaSA9PiB0aGlzLmFwUGVyc29uU2VydmljZS5mZXRjaFBlcnNvbih1cmkpLnRoZW4odXNlciA9PiB1c2VyPy5pZCkuY2F0Y2goKCkgPT4gbnVsbCkpKVxuXHRcdFx0XHRcdFx0LnRoZW4oeHMgPT4geHMubGVuZ3RoID09PSAwID8gbnVsbCA6IHhzLmZpbHRlcih4ID0+IHggIT0gbnVsbCkpXG5cdFx0XHRcdFx0OiBudWxsLFxuXHRcdFx0XHRjcmVhdGVkQXQ6IHRoaXMuaWRTZXJ2aWNlLnBhcnNlKHVzZXIuaWQpLmRhdGUudG9JU09TdHJpbmcoKSxcblx0XHRcdFx0dXBkYXRlZEF0OiB1c2VyLnVwZGF0ZWRBdCA/IHVzZXIudXBkYXRlZEF0LnRvSVNPU3RyaW5nKCkgOiBudWxsLFxuXHRcdFx0XHRsYXN0RmV0Y2hlZEF0OiB1c2VyLmxhc3RGZXRjaGVkQXQgPyB1c2VyLmxhc3RGZXRjaGVkQXQudG9JU09TdHJpbmcoKSA6IG51bGwsXG5cdFx0XHRcdGJhbm5lclVybDogdXNlci5iYW5uZXJJZCA9PSBudWxsID8gbnVsbCA6IHVzZXIuYmFubmVyVXJsLFxuXHRcdFx0XHRiYW5uZXJCbHVyaGFzaDogdXNlci5iYW5uZXJJZCA9PSBudWxsID8gbnVsbCA6IHVzZXIuYmFubmVyQmx1cmhhc2gsXG5cdFx0XHRcdGlzTG9ja2VkOiB1c2VyLmlzTG9ja2VkLFxuXHRcdFx0XHRpc1NpbGVuY2VkOiB0aGlzLnJvbGVTZXJ2aWNlLmdldFVzZXJQb2xpY2llcyh1c2VyLmlkKS50aGVuKHIgPT4gIXIuY2FuUHVibGljTm90ZSksXG5cdFx0XHRcdGlzU3VzcGVuZGVkOiB1c2VyLmlzU3VzcGVuZGVkLFxuXHRcdFx0XHRkZXNjcmlwdGlvbjogcHJvZmlsZSEuZGVzY3JpcHRpb24sXG5cdFx0XHRcdGxvY2F0aW9uOiBwcm9maWxlIS5sb2NhdGlvbixcblx0XHRcdFx0YmlydGhkYXk6IHByb2ZpbGUhLmJpcnRoZGF5LFxuXHRcdFx0XHRsYW5nOiBwcm9maWxlIS5sYW5nLFxuXHRcdFx0XHRmaWVsZHM6IHByb2ZpbGUhLmZpZWxkcyxcblx0XHRcdFx0dmVyaWZpZWRMaW5rczogcHJvZmlsZSEudmVyaWZpZWRMaW5rcyxcblx0XHRcdFx0Zm9sbG93ZXJzQ291bnQ6IGZvbGxvd2Vyc0NvdW50ID8/IDAsXG5cdFx0XHRcdGZvbGxvd2luZ0NvdW50OiBmb2xsb3dpbmdDb3VudCA/PyAwLFxuXHRcdFx0XHRub3Rlc0NvdW50OiB1c2VyLm5vdGVzQ291bnQsXG5cdFx0XHRcdHBpbm5lZE5vdGVJZHM6IHBpbnMubWFwKHBpbiA9PiBwaW4ubm90ZUlkKSxcblx0XHRcdFx0cGlubmVkTm90ZXM6IHRoaXMubm90ZUVudGl0eVNlcnZpY2UucGFja01hbnkocGlucy5tYXAocGluID0+IHBpbi5ub3RlISksIG1lLCB7XG5cdFx0XHRcdFx0ZGV0YWlsOiB0cnVlLFxuXHRcdFx0XHR9KSxcblx0XHRcdFx0cGlubmVkUGFnZUlkOiBwcm9maWxlIS5waW5uZWRQYWdlSWQsXG5cdFx0XHRcdHBpbm5lZFBhZ2U6IHByb2ZpbGUhLnBpbm5lZFBhZ2VJZCA/IHRoaXMucGFnZUVudGl0eVNlcnZpY2UucGFjayhwcm9maWxlIS5waW5uZWRQYWdlSWQsIG1lKSA6IG51bGwsXG5cdFx0XHRcdHB1YmxpY1JlYWN0aW9uczogdGhpcy5pc0xvY2FsVXNlcih1c2VyKSA/IHByb2ZpbGUhLnB1YmxpY1JlYWN0aW9ucyA6IGZhbHNlLCAvLyBodHRwczovL2dpdGh1Yi5jb20vbWlzc2tleS1kZXYvbWlzc2tleS9pc3N1ZXMvMTI5NjRcblx0XHRcdFx0Zm9sbG93ZXJzVmlzaWJpbGl0eTogcHJvZmlsZSEuZm9sbG93ZXJzVmlzaWJpbGl0eSxcblx0XHRcdFx0Zm9sbG93aW5nVmlzaWJpbGl0eTogcHJvZmlsZSEuZm9sbG93aW5nVmlzaWJpbGl0eSxcblx0XHRcdFx0Y2hhdFNjb3BlOiB1c2VyLmNoYXRTY29wZSxcblx0XHRcdFx0Y2FuQ2hhdDogdGhpcy5yb2xlU2VydmljZS5nZXRVc2VyUG9saWNpZXModXNlci5pZCkudGhlbihyID0+IHIuY2hhdEF2YWlsYWJpbGl0eSA9PT0gJ2F2YWlsYWJsZScpLFxuXHRcdFx0XHRyb2xlczogdGhpcy5yb2xlU2VydmljZS5nZXRVc2VyUm9sZXModXNlci5pZCkudGhlbihyb2xlcyA9PiByb2xlcy5maWx0ZXIocm9sZSA9PiByb2xlLmlzUHVibGljKS5zb3J0KChhLCBiKSA9PiBiLmRpc3BsYXlPcmRlciAtIGEuZGlzcGxheU9yZGVyKS5tYXAocm9sZSA9PiAoe1xuXHRcdFx0XHRcdGlkOiByb2xlLmlkLFxuXHRcdFx0XHRcdG5hbWU6IHJvbGUubmFtZSxcblx0XHRcdFx0XHRjb2xvcjogcm9sZS5jb2xvcixcblx0XHRcdFx0XHRpY29uVXJsOiByb2xlLmljb25VcmwsXG5cdFx0XHRcdFx0ZGVzY3JpcHRpb246IHJvbGUuZGVzY3JpcHRpb24sXG5cdFx0XHRcdFx0aXNNb2RlcmF0b3I6IHJvbGUuaXNNb2RlcmF0b3IsXG5cdFx0XHRcdFx0aXNBZG1pbmlzdHJhdG9yOiByb2xlLmlzQWRtaW5pc3RyYXRvcixcblx0XHRcdFx0XHRkaXNwbGF5T3JkZXI6IHJvbGUuZGlzcGxheU9yZGVyLFxuXHRcdFx0XHR9KSkpLFxuXHRcdFx0XHRtZW1vOiBtZW1vLFxuXHRcdFx0XHRtb2RlcmF0aW9uTm90ZTogaUFtTW9kZXJhdG9yID8gKHByb2ZpbGUhLm1vZGVyYXRpb25Ob3RlID8/ICcnKSA6IHVuZGVmaW5lZCxcblx0XHRcdH0gOiB7fSksXG5cblx0XHRcdC4uLihpc0RldGFpbGVkICYmIChpc01lIHx8IGlBbU1vZGVyYXRvcikgPyB7XG5cdFx0XHRcdHR3b0ZhY3RvckVuYWJsZWQ6IHByb2ZpbGUhLnR3b0ZhY3RvckVuYWJsZWQsXG5cdFx0XHRcdHVzZVBhc3N3b3JkTGVzc0xvZ2luOiBwcm9maWxlIS51c2VQYXNzd29yZExlc3NMb2dpbixcblx0XHRcdFx0c2VjdXJpdHlLZXlzOiBwcm9maWxlIS50d29GYWN0b3JFbmFibGVkXG5cdFx0XHRcdFx0PyB0aGlzLnVzZXJTZWN1cml0eUtleXNSZXBvc2l0b3J5LmNvdW50QnkoeyB1c2VySWQ6IHVzZXIuaWQgfSkudGhlbihyZXN1bHQgPT4gcmVzdWx0ID49IDEpXG5cdFx0XHRcdFx0OiBmYWxzZSxcblx0XHRcdH0gOiB7fSksXG5cblx0XHRcdC4uLihpc0RldGFpbGVkICYmIGlzTWUgPyB7XG5cdFx0XHRcdGF2YXRhcklkOiB1c2VyLmF2YXRhcklkLFxuXHRcdFx0XHRiYW5uZXJJZDogdXNlci5iYW5uZXJJZCxcblx0XHRcdFx0Zm9sbG93ZWRNZXNzYWdlOiBwcm9maWxlIS5mb2xsb3dlZE1lc3NhZ2UsXG5cdFx0XHRcdGlzTW9kZXJhdG9yOiBpc01vZGVyYXRvcixcblx0XHRcdFx0aXNBZG1pbjogaXNBZG1pbixcblx0XHRcdFx0aW5qZWN0RmVhdHVyZWROb3RlOiBwcm9maWxlIS5pbmplY3RGZWF0dXJlZE5vdGUsXG5cdFx0XHRcdHJlY2VpdmVBbm5vdW5jZW1lbnRFbWFpbDogcHJvZmlsZSEucmVjZWl2ZUFubm91bmNlbWVudEVtYWlsLFxuXHRcdFx0XHRhbHdheXNNYXJrTnNmdzogcHJvZmlsZSEuYWx3YXlzTWFya05zZncsXG5cdFx0XHRcdGF1dG9TZW5zaXRpdmU6IHByb2ZpbGUhLmF1dG9TZW5zaXRpdmUsXG5cdFx0XHRcdGNhcmVmdWxCb3Q6IHByb2ZpbGUhLmNhcmVmdWxCb3QsXG5cdFx0XHRcdGF1dG9BY2NlcHRGb2xsb3dlZDogcHJvZmlsZSEuYXV0b0FjY2VwdEZvbGxvd2VkLFxuXHRcdFx0XHRub0NyYXdsZTogcHJvZmlsZSEubm9DcmF3bGUsXG5cdFx0XHRcdHByZXZlbnRBaUxlYXJuaW5nOiBwcm9maWxlIS5wcmV2ZW50QWlMZWFybmluZyxcblx0XHRcdFx0aXNFeHBsb3JhYmxlOiB1c2VyLmlzRXhwbG9yYWJsZSxcblx0XHRcdFx0aXNEZWxldGVkOiB1c2VyLmlzRGVsZXRlZCxcblx0XHRcdFx0dHdvRmFjdG9yQmFja3VwQ29kZXNTdG9jazogcHJvZmlsZT8udHdvRmFjdG9yQmFja3VwU2VjcmV0Py5sZW5ndGggPT09IDUgPyAnZnVsbCcgOiAocHJvZmlsZT8udHdvRmFjdG9yQmFja3VwU2VjcmV0Py5sZW5ndGggPz8gMCkgPiAwID8gJ3BhcnRpYWwnIDogJ25vbmUnLFxuXHRcdFx0XHRoaWRlT25saW5lU3RhdHVzOiB1c2VyLmhpZGVPbmxpbmVTdGF0dXMsXG5cdFx0XHRcdGhhc1VucmVhZFNwZWNpZmllZE5vdGVzOiBmYWxzZSwgLy8g5b6M5pa55LqS5o+b5oCn44Gu44Gf44KBXG5cdFx0XHRcdGhhc1VucmVhZE1lbnRpb25zOiBmYWxzZSwgLy8g5b6M5pa55LqS5o+b5oCn44Gu44Gf44KBXG5cdFx0XHRcdGhhc1VucmVhZENoYXRNZXNzYWdlczogdGhpcy5jaGF0U2VydmljZS5oYXNVbnJlYWRNZXNzYWdlcyh1c2VyLmlkKSxcblx0XHRcdFx0aGFzVW5yZWFkQW5ub3VuY2VtZW50OiB1bnJlYWRBbm5vdW5jZW1lbnRzIS5sZW5ndGggPiAwLFxuXHRcdFx0XHR1bnJlYWRBbm5vdW5jZW1lbnRzLFxuXHRcdFx0XHRoYXNVbnJlYWRBbnRlbm5hOiB0aGlzLmdldEhhc1VucmVhZEFudGVubmEodXNlci5pZCksXG5cdFx0XHRcdGhhc1VucmVhZENoYW5uZWw6IGZhbHNlLCAvLyDlvozmlrnkupLmj5vmgKfjga7jgZ/jgoFcblx0XHRcdFx0aGFzVW5yZWFkTm90aWZpY2F0aW9uOiBub3RpZmljYXRpb25zSW5mbz8uaGFzVW5yZWFkLCAvLyDlvozmlrnkupLmj5vmgKfjga7jgZ/jgoFcblx0XHRcdFx0aGFzUGVuZGluZ1JlY2VpdmVkRm9sbG93UmVxdWVzdDogdGhpcy5nZXRIYXNQZW5kaW5nUmVjZWl2ZWRGb2xsb3dSZXF1ZXN0KHVzZXIuaWQpLFxuXHRcdFx0XHR1bnJlYWROb3RpZmljYXRpb25zQ291bnQ6IG5vdGlmaWNhdGlvbnNJbmZvPy51bnJlYWRDb3VudCxcblx0XHRcdFx0bXV0ZWRXb3JkczogcHJvZmlsZSEubXV0ZWRXb3Jkcyxcblx0XHRcdFx0aGFyZE11dGVkV29yZHM6IHByb2ZpbGUhLmhhcmRNdXRlZFdvcmRzLFxuXHRcdFx0XHRtdXRlZEluc3RhbmNlczogcHJvZmlsZSEubXV0ZWRJbnN0YW5jZXMsXG5cdFx0XHRcdG11dGluZ05vdGlmaWNhdGlvblR5cGVzOiBbXSwgLy8g5b6M5pa55LqS5o+b5oCn44Gu44Gf44KBXG5cdFx0XHRcdG5vdGlmaWNhdGlvblJlY2lldmVDb25maWc6IHByb2ZpbGUhLm5vdGlmaWNhdGlvblJlY2lldmVDb25maWcsXG5cdFx0XHRcdGVtYWlsTm90aWZpY2F0aW9uVHlwZXM6IHByb2ZpbGUhLmVtYWlsTm90aWZpY2F0aW9uVHlwZXMsXG5cdFx0XHRcdGFjaGlldmVtZW50czogcHJvZmlsZSEuYWNoaWV2ZW1lbnRzLFxuXHRcdFx0XHRsb2dnZWRJbkRheXM6IHByb2ZpbGUhLmxvZ2dlZEluRGF0ZXMubGVuZ3RoLFxuXHRcdFx0XHRwb2xpY2llczogdGhpcy5yb2xlU2VydmljZS5nZXRVc2VyUG9saWNpZXModXNlci5pZCksXG5cdFx0XHR9IDoge30pLFxuXG5cdFx0XHQuLi4ob3B0cy5pbmNsdWRlU2VjcmV0cyA/IHtcblx0XHRcdFx0ZW1haWw6IHByb2ZpbGUhLmVtYWlsLFxuXHRcdFx0XHRlbWFpbFZlcmlmaWVkOiBwcm9maWxlIS5lbWFpbFZlcmlmaWVkLFxuXHRcdFx0XHRzZWN1cml0eUtleXNMaXN0OiBwcm9maWxlIS50d29GYWN0b3JFbmFibGVkXG5cdFx0XHRcdFx0PyB0aGlzLnVzZXJTZWN1cml0eUtleXNSZXBvc2l0b3J5LmZpbmQoe1xuXHRcdFx0XHRcdFx0d2hlcmU6IHtcblx0XHRcdFx0XHRcdFx0dXNlcklkOiB1c2VyLmlkLFxuXHRcdFx0XHRcdFx0fSxcblx0XHRcdFx0XHRcdHNlbGVjdDoge1xuXHRcdFx0XHRcdFx0XHRpZDogdHJ1ZSxcblx0XHRcdFx0XHRcdFx0bmFtZTogdHJ1ZSxcblx0XHRcdFx0XHRcdFx0bGFzdFVzZWQ6IHRydWUsXG5cdFx0XHRcdFx0XHR9LFxuXHRcdFx0XHRcdH0pXG5cdFx0XHRcdFx0OiBbXSxcblx0XHRcdH0gOiB7fSksXG5cblx0XHRcdC4uLihyZWxhdGlvbiA/IHtcblx0XHRcdFx0aXNGb2xsb3dpbmc6IHJlbGF0aW9uLmlzRm9sbG93aW5nLFxuXHRcdFx0XHRpc0ZvbGxvd2VkOiByZWxhdGlvbi5pc0ZvbGxvd2VkLFxuXHRcdFx0XHRoYXNQZW5kaW5nRm9sbG93UmVxdWVzdEZyb21Zb3U6IHJlbGF0aW9uLmhhc1BlbmRpbmdGb2xsb3dSZXF1ZXN0RnJvbVlvdSxcblx0XHRcdFx0aGFzUGVuZGluZ0ZvbGxvd1JlcXVlc3RUb1lvdTogcmVsYXRpb24uaGFzUGVuZGluZ0ZvbGxvd1JlcXVlc3RUb1lvdSxcblx0XHRcdFx0aXNCbG9ja2luZzogcmVsYXRpb24uaXNCbG9ja2luZyxcblx0XHRcdFx0aXNCbG9ja2VkOiByZWxhdGlvbi5pc0Jsb2NrZWQsXG5cdFx0XHRcdGlzTXV0ZWQ6IHJlbGF0aW9uLmlzTXV0ZWQsXG5cdFx0XHRcdGlzUmVub3RlTXV0ZWQ6IHJlbGF0aW9uLmlzUmVub3RlTXV0ZWQsXG5cdFx0XHRcdG5vdGlmeTogcmVsYXRpb24uZm9sbG93aW5nPy5ub3RpZnkgPz8gJ25vbmUnLFxuXHRcdFx0XHR3aXRoUmVwbGllczogcmVsYXRpb24uZm9sbG93aW5nPy53aXRoUmVwbGllcyA/PyBmYWxzZSxcblx0XHRcdFx0Zm9sbG93ZWRNZXNzYWdlOiByZWxhdGlvbi5pc0ZvbGxvd2luZyA/IHByb2ZpbGUhLmZvbGxvd2VkTWVzc2FnZSA6IHVuZGVmaW5lZCxcblx0XHRcdH0gOiB7fSksXG5cdFx0fSBhcyBQcm9taXNlYWJsZTxQYWNrZWQ8Uz4+O1xuXG5cdFx0cmV0dXJuIGF3YWl0IGF3YWl0QWxsKHBhY2tlZCk7XG5cdH1cblxuXHRwdWJsaWMgYXN5bmMgcGFja01hbnk8UyBleHRlbmRzICdNZURldGFpbGVkJyB8ICdVc2VyRGV0YWlsZWROb3RNZScgfCAnVXNlckRldGFpbGVkJyB8ICdVc2VyTGl0ZScgPSAnVXNlckxpdGUnPihcblx0XHR1c2VyczogKE1pVXNlclsnaWQnXSB8IE1pVXNlcilbXSxcblx0XHRtZT86IHsgaWQ6IE1pVXNlclsnaWQnXSB9IHwgbnVsbCB8IHVuZGVmaW5lZCxcblx0XHRvcHRpb25zPzoge1xuXHRcdFx0c2NoZW1hPzogUyxcblx0XHRcdGluY2x1ZGVTZWNyZXRzPzogYm9vbGVhbixcblx0XHR9LFxuXHQpOiBQcm9taXNlPFBhY2tlZDxTPltdPiB7XG5cdFx0Ly8gLS0gSUTjga7jgb/jga7opoHntKDjgpLoo5zlrozjgZfjgablrozlhajjgarjgqjjg7Pjg4bjgqPjg4bjgqPkuIDopqfjgpLkvZzjgotcblxuXHRcdGNvbnN0IF91c2VycyA9IHVzZXJzLmZpbHRlcigodXNlcik6IHVzZXIgaXMgTWlVc2VyID0+IHR5cGVvZiB1c2VyICE9PSAnc3RyaW5nJyk7XG5cdFx0aWYgKF91c2Vycy5sZW5ndGggIT09IHVzZXJzLmxlbmd0aCkge1xuXHRcdFx0X3VzZXJzLnB1c2goXG5cdFx0XHRcdC4uLmF3YWl0IHRoaXMudXNlcnNSZXBvc2l0b3J5LmZpbmRCeSh7XG5cdFx0XHRcdFx0aWQ6IEluKHVzZXJzLmZpbHRlcigodXNlcik6IHVzZXIgaXMgc3RyaW5nID0+IHR5cGVvZiB1c2VyID09PSAnc3RyaW5nJykpLFxuXHRcdFx0XHR9KSxcblx0XHRcdCk7XG5cdFx0fVxuXHRcdGNvbnN0IF91c2VySWRzID0gX3VzZXJzLm1hcCh1ID0+IHUuaWQpO1xuXG5cdFx0Ly8gLS0g5a6f6KGM6ICF44Gu5pyJ54Sh44KE5oyH5a6a44K544Kt44O844Oe44Gu56iu5Yil44Gr44KI44Gj44Gm6KaB5ZCm44GM55Ww44Gq44KL5YCk576k44KS5Y+W5b6XXG5cblx0XHRsZXQgcHJvZmlsZXNNYXA6IE1hcDxNaVVzZXJbJ2lkJ10sIE1pVXNlclByb2ZpbGU+ID0gbmV3IE1hcCgpO1xuXHRcdGxldCB1c2VyUmVsYXRpb25zOiBNYXA8TWlVc2VyWydpZCddLCBVc2VyUmVsYXRpb24+ID0gbmV3IE1hcCgpO1xuXHRcdGxldCB1c2VyTWVtb3M6IE1hcDxNaVVzZXJbJ2lkJ10sIHN0cmluZyB8IG51bGw+ID0gbmV3IE1hcCgpO1xuXHRcdGxldCBwaW5Ob3RlczogTWFwPE1pVXNlclsnaWQnXSwgTWlVc2VyTm90ZVBpbmluZ1tdPiA9IG5ldyBNYXAoKTtcblxuXHRcdGlmIChvcHRpb25zPy5zY2hlbWEgIT09ICdVc2VyTGl0ZScpIHtcblx0XHRcdHByb2ZpbGVzTWFwID0gYXdhaXQgdGhpcy51c2VyUHJvZmlsZXNSZXBvc2l0b3J5LmZpbmRCeSh7IHVzZXJJZDogSW4oX3VzZXJJZHMpIH0pXG5cdFx0XHRcdC50aGVuKHByb2ZpbGVzID0+IG5ldyBNYXAocHJvZmlsZXMubWFwKHAgPT4gW3AudXNlcklkLCBwXSkpKTtcblxuXHRcdFx0Y29uc3QgbWVJZCA9IG1lID8gbWUuaWQgOiBudWxsO1xuXHRcdFx0aWYgKG1lSWQpIHtcblx0XHRcdFx0dXNlck1lbW9zID0gYXdhaXQgdGhpcy51c2VyTWVtb3NSZXBvc2l0b3J5LmZpbmRCeSh7IHVzZXJJZDogbWVJZCB9KVxuXHRcdFx0XHRcdC50aGVuKG1lbW9zID0+IG5ldyBNYXAobWVtb3MubWFwKG1lbW8gPT4gW21lbW8udGFyZ2V0VXNlcklkLCBtZW1vLm1lbW9dKSkpO1xuXG5cdFx0XHRcdGlmIChfdXNlcklkcy5sZW5ndGggPiAwKSB7XG5cdFx0XHRcdFx0dXNlclJlbGF0aW9ucyA9IGF3YWl0IHRoaXMuZ2V0UmVsYXRpb25zKG1lSWQsIF91c2VySWRzKTtcblx0XHRcdFx0XHRwaW5Ob3RlcyA9IGF3YWl0IHRoaXMudXNlck5vdGVQaW5pbmdzUmVwb3NpdG9yeS5jcmVhdGVRdWVyeUJ1aWxkZXIoJ3BpbicpXG5cdFx0XHRcdFx0XHQud2hlcmUoJ3Bpbi51c2VySWQgSU4gKDouLi51c2VySWRzKScsIHsgdXNlcklkczogX3VzZXJJZHMgfSlcblx0XHRcdFx0XHRcdC5pbm5lckpvaW5BbmRTZWxlY3QoJ3Bpbi5ub3RlJywgJ25vdGUnKVxuXHRcdFx0XHRcdFx0LmdldE1hbnkoKVxuXHRcdFx0XHRcdFx0LnRoZW4ocGluc05vdGVzID0+IHtcblx0XHRcdFx0XHRcdFx0Y29uc3QgbWFwID0gbmV3IE1hcDxNaVVzZXJbJ2lkJ10sIE1pVXNlck5vdGVQaW5pbmdbXT4oKTtcblx0XHRcdFx0XHRcdFx0Zm9yIChjb25zdCBub3RlIG9mIHBpbnNOb3Rlcykge1xuXHRcdFx0XHRcdFx0XHRcdGNvbnN0IG5vdGVzID0gbWFwLmdldChub3RlLnVzZXJJZCkgPz8gW107XG5cdFx0XHRcdFx0XHRcdFx0bm90ZXMucHVzaChub3RlKTtcblx0XHRcdFx0XHRcdFx0XHRtYXAuc2V0KG5vdGUudXNlcklkLCBub3Rlcyk7XG5cdFx0XHRcdFx0XHRcdH1cblx0XHRcdFx0XHRcdFx0Zm9yIChjb25zdCBbLCBub3Rlc10gb2YgbWFwLmVudHJpZXMoKSkge1xuXHRcdFx0XHRcdFx0XHRcdC8vIHBhY2vlgbTjgafjga9ERVND44Gn5Y+W5b6X44GX44Gm44GE44KL44Gu44Gn44CB44Gd44KM44Gr5ZCI44KP44Gb44Gm6ZmN6aCG44Gr5Lim44Gz5pu/44GI44Gm44GK44GPXG5cdFx0XHRcdFx0XHRcdFx0bm90ZXMuc29ydCgoYSwgYikgPT4gYi5pZC5sb2NhbGVDb21wYXJlKGEuaWQpKTtcblx0XHRcdFx0XHRcdFx0fVxuXHRcdFx0XHRcdFx0XHRyZXR1cm4gbWFwO1xuXHRcdFx0XHRcdFx0fSk7XG5cdFx0XHRcdH1cblx0XHRcdH1cblx0XHR9XG5cblx0XHRyZXR1cm4gUHJvbWlzZS5hbGwoXG5cdFx0XHRfdXNlcnMubWFwKHUgPT4gdGhpcy5wYWNrKFxuXHRcdFx0XHR1LFxuXHRcdFx0XHRtZSxcblx0XHRcdFx0e1xuXHRcdFx0XHRcdC4uLm9wdGlvbnMsXG5cdFx0XHRcdFx0dXNlclByb2ZpbGU6IHByb2ZpbGVzTWFwPy5nZXQodS5pZCksXG5cdFx0XHRcdFx0dXNlclJlbGF0aW9uczogdXNlclJlbGF0aW9ucyxcblx0XHRcdFx0XHR1c2VyTWVtb3M6IHVzZXJNZW1vcyxcblx0XHRcdFx0XHRwaW5Ob3RlczogcGluTm90ZXMsXG5cdFx0XHRcdH0sXG5cdFx0XHQpKSxcblx0XHQpO1xuXHR9XG59XG4iXSwibmFtZXMiOlsiSW5qZWN0IiwiSW5qZWN0YWJsZSIsIlJlZGlzIiwiX0FqdiIsIk1vZHVsZVJlZiIsIkluIiwiREkiLCJhd2FpdEFsbCIsIlVTRVJfQUNUSVZFX1RIUkVTSE9MRCIsIlVTRVJfT05MSU5FX1RIUkVTSE9MRCIsImJpcnRoZGF5U2NoZW1hIiwiZGVzY3JpcHRpb25TY2hlbWEiLCJsb2NhbFVzZXJuYW1lU2NoZW1hIiwibG9jYXRpb25TY2hlbWEiLCJuYW1lU2NoZW1hIiwicGFzc3dvcmRTY2hlbWEiLCJiaW5kVGhpcyIsIkFqdiIsImRlZmF1bHQiLCJhanYiLCJpc0xvY2FsVXNlciIsInVzZXIiLCJob3N0IiwiaXNSZW1vdGVVc2VyIiwiVXNlckVudGl0eVNlcnZpY2UiLCJhcFBlcnNvblNlcnZpY2UiLCJub3RlRW50aXR5U2VydmljZSIsInBhZ2VFbnRpdHlTZXJ2aWNlIiwiY3VzdG9tRW1vamlTZXJ2aWNlIiwiYW5ub3VuY2VtZW50U2VydmljZSIsInJvbGVTZXJ2aWNlIiwiZmVkZXJhdGVkSW5zdGFuY2VTZXJ2aWNlIiwiaWRTZXJ2aWNlIiwiYXZhdGFyRGVjb3JhdGlvblNlcnZpY2UiLCJjaGF0U2VydmljZSIsIm1vZHVsZVJlZiIsImNvbmZpZyIsIm1ldGEiLCJyZWRpc0NsaWVudCIsInVzZXJzUmVwb3NpdG9yeSIsInVzZXJTZWN1cml0eUtleXNSZXBvc2l0b3J5IiwiZm9sbG93aW5nc1JlcG9zaXRvcnkiLCJmb2xsb3dSZXF1ZXN0c1JlcG9zaXRvcnkiLCJibG9ja2luZ3NSZXBvc2l0b3J5IiwibXV0aW5nc1JlcG9zaXRvcnkiLCJyZW5vdGVNdXRpbmdzUmVwb3NpdG9yeSIsInVzZXJOb3RlUGluaW5nc1JlcG9zaXRvcnkiLCJ1c2VyUHJvZmlsZXNSZXBvc2l0b3J5IiwidXNlck1lbW9zUmVwb3NpdG9yeSIsIm9uTW9kdWxlSW5pdCIsImdldCIsInZhbGlkYXRlTG9jYWxVc2VybmFtZSIsImNvbXBpbGUiLCJ2YWxpZGF0ZVBhc3N3b3JkIiwidmFsaWRhdGVOYW1lIiwidmFsaWRhdGVEZXNjcmlwdGlvbiIsInZhbGlkYXRlTG9jYXRpb24iLCJ2YWxpZGF0ZUJpcnRoZGF5IiwiZ2V0UmVsYXRpb24iLCJtZSIsInRhcmdldCIsImZvbGxvd2luZyIsImlzRm9sbG93ZWQiLCJoYXNQZW5kaW5nRm9sbG93UmVxdWVzdEZyb21Zb3UiLCJoYXNQZW5kaW5nRm9sbG93UmVxdWVzdFRvWW91IiwiaXNCbG9ja2luZyIsImlzQmxvY2tlZCIsImlzTXV0ZWQiLCJpc1Jlbm90ZU11dGVkIiwiUHJvbWlzZSIsImFsbCIsImZpbmRPbmVCeSIsImZvbGxvd2VySWQiLCJmb2xsb3dlZUlkIiwiZXhpc3RzIiwid2hlcmUiLCJibG9ja2VySWQiLCJibG9ja2VlSWQiLCJtdXRlcklkIiwibXV0ZWVJZCIsImlkIiwiaXNGb2xsb3dpbmciLCJnZXRSZWxhdGlvbnMiLCJ0YXJnZXRzIiwiZm9sbG93ZXJzIiwiZm9sbG93ZWVzIiwiZm9sbG93ZXJzUmVxdWVzdHMiLCJmb2xsb3dlZXNSZXF1ZXN0cyIsImJsb2NrZXJzIiwiYmxvY2tlZXMiLCJtdXRlcnMiLCJyZW5vdGVNdXRlcnMiLCJmaW5kQnkiLCJ0aGVuIiwiZiIsIk1hcCIsIm1hcCIsIml0IiwiY3JlYXRlUXVlcnlCdWlsZGVyIiwic2VsZWN0IiwiZ2V0UmF3TWFueSIsImZfZm9sbG93ZXJJZCIsImZfZm9sbG93ZWVJZCIsImJfYmxvY2tlZUlkIiwiYl9ibG9ja2VySWQiLCJtX211dGVlSWQiLCJpbmNsdWRlcyIsImdldEhhc1VucmVhZEFudGVubmEiLCJ1c2VySWQiLCJnZXROb3RpZmljYXRpb25zSW5mbyIsInJlc3BvbnNlIiwiaGFzVW5yZWFkIiwidW5yZWFkQ291bnQiLCJsYXRlc3RSZWFkTm90aWZpY2F0aW9uSWQiLCJ4bGVuIiwibGF0ZXN0Tm90aWZpY2F0aW9uSWRzUmVzIiwieHJldnJhbmdlIiwibGVuZ3RoIiwiZ2V0SGFzUGVuZGluZ1JlY2VpdmVkRm9sbG93UmVxdWVzdCIsImNvdW50IiwiY291bnRCeSIsImdldE9ubGluZVN0YXR1cyIsImhpZGVPbmxpbmVTdGF0dXMiLCJsYXN0QWN0aXZlRGF0ZSIsImVsYXBzZWQiLCJEYXRlIiwibm93IiwiZ2V0VGltZSIsImdldElkZW50aWNvblVybCIsInVzZXJuYW1lIiwiaWNvblVybCIsInVybCIsInRvTG93ZXJDYXNlIiwiZ2V0VXNlclVyaSIsInVyaSIsImdlbkxvY2FsVXNlclVyaSIsInBhY2siLCJzcmMiLCJvcHRpb25zIiwib3B0cyIsIk9iamVjdCIsImFzc2lnbiIsInNjaGVtYSIsImluY2x1ZGVTZWNyZXRzIiwiZmluZE9uZUJ5T3JGYWlsIiwiaXNEZXRhaWxlZCIsIm1lSWQiLCJpc01lIiwiaUFtTW9kZXJhdG9yIiwiaXNNb2RlcmF0b3IiLCJwcm9maWxlIiwidXNlclByb2ZpbGUiLCJyZWxhdGlvbiIsInVzZXJSZWxhdGlvbnMiLCJtZW1vIiwidXNlck1lbW9zIiwidGFyZ2V0VXNlcklkIiwicm93IiwicGlucyIsInBpbk5vdGVzIiwiaW5uZXJKb2luQW5kU2VsZWN0Iiwib3JkZXJCeSIsImdldE1hbnkiLCJmb2xsb3dpbmdDb3VudCIsImZvbGxvd2luZ1Zpc2liaWxpdHkiLCJmb2xsb3dlcnNDb3VudCIsImZvbGxvd2Vyc1Zpc2liaWxpdHkiLCJ1bmRlZmluZWQiLCJpc0FkbWluIiwiaXNBZG1pbmlzdHJhdG9yIiwidW5yZWFkQW5ub3VuY2VtZW50cyIsImdldFVucmVhZEFubm91bmNlbWVudHMiLCJhbm5vdW5jZW1lbnQiLCJjcmVhdGVkQXQiLCJwYXJzZSIsImRhdGUiLCJ0b0lTT1N0cmluZyIsIm5vdGlmaWNhdGlvbnNJbmZvIiwicGFja2VkIiwibmFtZSIsImF2YXRhclVybCIsImF2YXRhcklkIiwiYXZhdGFyQmx1cmhhc2giLCJhdmF0YXJEZWNvcmF0aW9ucyIsImdldEFsbCIsImRlY29yYXRpb25zIiwiZmlsdGVyIiwidWQiLCJzb21lIiwiZCIsImFuZ2xlIiwiZmxpcEgiLCJvZmZzZXRYIiwib2Zmc2V0WSIsImZpbmQiLCJpc0JvdCIsImlzQ2F0IiwicmVxdWlyZVNpZ25pblRvVmlld0NvbnRlbnRzIiwibWFrZU5vdGVzRm9sbG93ZXJzT25seUJlZm9yZSIsIm1ha2VOb3Rlc0hpZGRlbkJlZm9yZSIsImluc3RhbmNlIiwiZmVkZXJhdGVkSW5zdGFuY2VDYWNoZSIsImZldGNoIiwic29mdHdhcmVOYW1lIiwic29mdHdhcmVWZXJzaW9uIiwiZmF2aWNvblVybCIsInRoZW1lQ29sb3IiLCJlbW9qaXMiLCJwb3B1bGF0ZUVtb2ppcyIsIm9ubGluZVN0YXR1cyIsImJhZGdlUm9sZXMiLCJzaG93Um9sZUJhZGdlc09mUmVtb3RlVXNlcnMiLCJnZXRVc2VyQmFkZ2VSb2xlcyIsInJzIiwiciIsImlzUHVibGljIiwic29ydCIsImEiLCJiIiwiZGlzcGxheU9yZGVyIiwibW92ZWRUbyIsIm1vdmVkVG9VcmkiLCJyZXNvbHZlUGVyc29uIiwiY2F0Y2giLCJhbHNvS25vd25BcyIsImZldGNoUGVyc29uIiwieHMiLCJ4IiwidXBkYXRlZEF0IiwibGFzdEZldGNoZWRBdCIsImJhbm5lclVybCIsImJhbm5lcklkIiwiYmFubmVyQmx1cmhhc2giLCJpc0xvY2tlZCIsImlzU2lsZW5jZWQiLCJnZXRVc2VyUG9saWNpZXMiLCJjYW5QdWJsaWNOb3RlIiwiaXNTdXNwZW5kZWQiLCJkZXNjcmlwdGlvbiIsImxvY2F0aW9uIiwiYmlydGhkYXkiLCJsYW5nIiwiZmllbGRzIiwidmVyaWZpZWRMaW5rcyIsIm5vdGVzQ291bnQiLCJwaW5uZWROb3RlSWRzIiwicGluIiwibm90ZUlkIiwicGlubmVkTm90ZXMiLCJwYWNrTWFueSIsIm5vdGUiLCJkZXRhaWwiLCJwaW5uZWRQYWdlSWQiLCJwaW5uZWRQYWdlIiwicHVibGljUmVhY3Rpb25zIiwiY2hhdFNjb3BlIiwiY2FuQ2hhdCIsImNoYXRBdmFpbGFiaWxpdHkiLCJyb2xlcyIsImdldFVzZXJSb2xlcyIsInJvbGUiLCJjb2xvciIsIm1vZGVyYXRpb25Ob3RlIiwidHdvRmFjdG9yRW5hYmxlZCIsInVzZVBhc3N3b3JkTGVzc0xvZ2luIiwic2VjdXJpdHlLZXlzIiwicmVzdWx0IiwiZm9sbG93ZWRNZXNzYWdlIiwiaW5qZWN0RmVhdHVyZWROb3RlIiwicmVjZWl2ZUFubm91bmNlbWVudEVtYWlsIiwiYWx3YXlzTWFya05zZnciLCJhdXRvU2Vuc2l0aXZlIiwiY2FyZWZ1bEJvdCIsImF1dG9BY2NlcHRGb2xsb3dlZCIsIm5vQ3Jhd2xlIiwicHJldmVudEFpTGVhcm5pbmciLCJpc0V4cGxvcmFibGUiLCJpc0RlbGV0ZWQiLCJ0d29GYWN0b3JCYWNrdXBDb2Rlc1N0b2NrIiwidHdvRmFjdG9yQmFja3VwU2VjcmV0IiwiaGFzVW5yZWFkU3BlY2lmaWVkTm90ZXMiLCJoYXNVbnJlYWRNZW50aW9ucyIsImhhc1VucmVhZENoYXRNZXNzYWdlcyIsImhhc1VucmVhZE1lc3NhZ2VzIiwiaGFzVW5yZWFkQW5ub3VuY2VtZW50IiwiaGFzVW5yZWFkQW50ZW5uYSIsImhhc1VucmVhZENoYW5uZWwiLCJoYXNVbnJlYWROb3RpZmljYXRpb24iLCJoYXNQZW5kaW5nUmVjZWl2ZWRGb2xsb3dSZXF1ZXN0IiwidW5yZWFkTm90aWZpY2F0aW9uc0NvdW50IiwibXV0ZWRXb3JkcyIsImhhcmRNdXRlZFdvcmRzIiwibXV0ZWRJbnN0YW5jZXMiLCJtdXRpbmdOb3RpZmljYXRpb25UeXBlcyIsIm5vdGlmaWNhdGlvblJlY2lldmVDb25maWciLCJlbWFpbE5vdGlmaWNhdGlvblR5cGVzIiwiYWNoaWV2ZW1lbnRzIiwibG9nZ2VkSW5EYXlzIiwibG9nZ2VkSW5EYXRlcyIsInBvbGljaWVzIiwiZW1haWwiLCJlbWFpbFZlcmlmaWVkIiwic2VjdXJpdHlLZXlzTGlzdCIsImxhc3RVc2VkIiwibm90aWZ5Iiwid2l0aFJlcGxpZXMiLCJ1c2VycyIsIl91c2VycyIsInB1c2giLCJfdXNlcklkcyIsInUiLCJwcm9maWxlc01hcCIsInByb2ZpbGVzIiwicCIsIm1lbW9zIiwidXNlcklkcyIsInBpbnNOb3RlcyIsIm5vdGVzIiwic2V0IiwiZW50cmllcyIsImxvY2FsZUNvbXBhcmUiLCJyZWRpcyJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxNQUFNLEVBQUVDLFVBQVUsUUFBUSxpQkFBaUI7QUFDcEQsWUFBWUMsV0FBVyxVQUFVO0FBQ2pDLE9BQU9DLFVBQVUsTUFBTTtBQUN2QixTQUFTQyxTQUFTLFFBQVEsZUFBZTtBQUN6QyxTQUFTQyxFQUFFLFFBQVEsVUFBVTtBQUM3QixTQUFTQyxFQUFFLFFBQVEsc0JBQWtCO0FBSXJDLFNBQVNDLFFBQVEsUUFBUSxrQ0FBOEI7QUFDdkQsU0FBU0MscUJBQXFCLEVBQUVDLHFCQUFxQixRQUFRLGlCQUFhO0FBRTFFLFNBQ0NDLGNBQWMsRUFDZEMsaUJBQWlCLEVBQ2pCQyxtQkFBbUIsRUFDbkJDLGNBQWMsRUFDZEMsVUFBVSxFQUNWQyxjQUFjLFFBQ1IsdUJBQW1CO0FBaUIxQixTQUFTQyxRQUFRLFFBQVEsc0JBQWtCO0FBYTNDLE1BQU1DLE1BQU1kLEtBQUtlLE9BQU87QUFDeEIsTUFBTUMsTUFBTSxJQUFJRjtBQUtoQixTQUFTRyxZQUFZQyxJQUF1QztJQUMzRCxPQUFPQSxLQUFLQyxJQUFJLElBQUk7QUFDckI7QUFLQSxTQUFTQyxhQUFhRixJQUF1QztJQUM1RCxPQUFPLENBQUNELFlBQVlDO0FBQ3JCO0FBZ0JBLE9BQU8sTUFBTUc7Ozs7Ozs7Ozs7Ozs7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