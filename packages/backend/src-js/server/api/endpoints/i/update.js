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
 */ import RE2 from "re2";
import * as mfm from "mfm-js";
import { Inject, Injectable } from "@nestjs/common";
import ms from "ms";
import * as htmlParser from "node-html-parser";
import { extractCustomEmojisFromMfm } from "../../../../misc/extract-custom-emojis-from-mfm.js";
import { extractHashtags } from "../../../../misc/extract-hashtags.js";
import * as Acct from "../../../../misc/acct.js";
import { birthdaySchema, descriptionSchema, followedMessageSchema, locationSchema, nameSchema } from "../../../../models/User.js";
import { normalizeForSearch } from "../../../../misc/normalize-for-search.js";
import { langmap } from "../../../../misc/langmap.js";
import { Endpoint } from "../../endpoint-base.js";
import { UserEntityService } from "../../../../core/entities/UserEntityService.js";
import { GlobalEventService } from "../../../../core/GlobalEventService.js";
import { UserFollowingService } from "../../../../core/UserFollowingService.js";
import { AccountUpdateService } from "../../../../core/AccountUpdateService.js";
import { UtilityService } from "../../../../core/UtilityService.js";
import { HashtagService } from "../../../../core/HashtagService.js";
import { DI } from "../../../../di-symbols.js";
import { RoleService } from "../../../../core/RoleService.js";
import { CacheService } from "../../../../core/CacheService.js";
import { RemoteUserResolveService } from "../../../../core/RemoteUserResolveService.js";
import { DriveFileEntityService } from "../../../../core/entities/DriveFileEntityService.js";
import { HttpRequestService } from "../../../../core/HttpRequestService.js";
import { safeForSql } from "../../../../misc/safe-for-sql.js";
import { AvatarDecorationService } from "../../../../core/AvatarDecorationService.js";
import { notificationRecieveConfig } from "../../../../models/json-schema/user.js";
import { ApiLoggerService } from "../../ApiLoggerService.js";
import { ApiError } from "../../error.js";
export const meta = {
    tags: [
        'account'
    ],
    requireCredential: true,
    kind: 'write:account',
    limit: {
        duration: ms('1hour'),
        max: 20
    },
    errors: {
        noSuchAvatar: {
            message: 'No such avatar file.',
            code: 'NO_SUCH_AVATAR',
            id: '539f3a45-f215-4f81-a9a8-31293640207f'
        },
        noSuchBanner: {
            message: 'No such banner file.',
            code: 'NO_SUCH_BANNER',
            id: '0d8f5629-f210-41c2-9433-735831a58595'
        },
        avatarNotAnImage: {
            message: 'The file specified as an avatar is not an image.',
            code: 'AVATAR_NOT_AN_IMAGE',
            id: 'f419f9f8-2f4d-46b1-9fb4-49d3a2fd7191'
        },
        bannerNotAnImage: {
            message: 'The file specified as a banner is not an image.',
            code: 'BANNER_NOT_AN_IMAGE',
            id: '75aedb19-2afd-4e6d-87fc-67941256fa60'
        },
        noSuchPage: {
            message: 'No such page.',
            code: 'NO_SUCH_PAGE',
            id: '8e01b590-7eb9-431b-a239-860e086c408e'
        },
        invalidRegexp: {
            message: 'Invalid Regular Expression.',
            code: 'INVALID_REGEXP',
            id: '0d786918-10df-41cd-8f33-8dec7d9a89a5'
        },
        tooManyMutedWords: {
            message: 'Too many muted words.',
            code: 'TOO_MANY_MUTED_WORDS',
            id: '010665b1-a211-42d2-bc64-8f6609d79785'
        },
        noSuchUser: {
            message: 'No such user.',
            code: 'NO_SUCH_USER',
            id: 'fcd2eef9-a9b2-4c4f-8624-038099e90aa5'
        },
        uriNull: {
            message: 'User ActivityPup URI is null.',
            code: 'URI_NULL',
            id: 'bf326f31-d430-4f97-9933-5d61e4d48a23'
        },
        forbiddenToSetYourself: {
            message: 'You can\'t set yourself as your own alias.',
            code: 'FORBIDDEN_TO_SET_YOURSELF',
            id: '25c90186-4ab0-49c8-9bba-a1fa6c202ba4'
        },
        restrictedByRole: {
            message: 'This feature is restricted by your role.',
            code: 'RESTRICTED_BY_ROLE',
            id: '8feff0ba-5ab5-585b-31f4-4df816663fad'
        },
        nameContainsProhibitedWords: {
            message: 'Your new name contains prohibited words.',
            code: 'YOUR_NAME_CONTAINS_PROHIBITED_WORDS',
            id: '0b3f9f6a-2f4d-4b1f-9fb4-49d3a2fd7191',
            httpStatusCode: 422
        }
    },
    res: {
        type: 'object',
        optional: false,
        nullable: false,
        ref: 'MeDetailed'
    }
};
const muteWords = {
    type: 'array',
    items: {
        oneOf: [
            {
                type: 'array',
                items: {
                    type: 'string'
                }
            },
            {
                type: 'string'
            }
        ]
    }
};
export const paramDef = {
    type: 'object',
    properties: {
        name: {
            ...nameSchema,
            nullable: true
        },
        description: {
            ...descriptionSchema,
            nullable: true
        },
        followedMessage: {
            ...followedMessageSchema,
            nullable: true
        },
        location: {
            ...locationSchema,
            nullable: true
        },
        birthday: {
            ...birthdaySchema,
            nullable: true
        },
        lang: {
            type: 'string',
            enum: [
                null,
                ...Object.keys(langmap)
            ],
            nullable: true
        },
        avatarId: {
            type: 'string',
            format: 'misskey:id',
            nullable: true
        },
        avatarDecorations: {
            type: 'array',
            maxItems: 16,
            items: {
                type: 'object',
                properties: {
                    id: {
                        type: 'string',
                        format: 'misskey:id'
                    },
                    angle: {
                        type: 'number',
                        nullable: true,
                        maximum: 0.5,
                        minimum: -0.5
                    },
                    flipH: {
                        type: 'boolean',
                        nullable: true
                    },
                    offsetX: {
                        type: 'number',
                        nullable: true,
                        maximum: 0.25,
                        minimum: -0.25
                    },
                    offsetY: {
                        type: 'number',
                        nullable: true,
                        maximum: 0.25,
                        minimum: -0.25
                    }
                },
                required: [
                    'id'
                ]
            }
        },
        bannerId: {
            type: 'string',
            format: 'misskey:id',
            nullable: true
        },
        fields: {
            type: 'array',
            minItems: 0,
            maxItems: 16,
            items: {
                type: 'object',
                properties: {
                    name: {
                        type: 'string'
                    },
                    value: {
                        type: 'string'
                    }
                },
                required: [
                    'name',
                    'value'
                ]
            }
        },
        isLocked: {
            type: 'boolean'
        },
        isExplorable: {
            type: 'boolean'
        },
        hideOnlineStatus: {
            type: 'boolean'
        },
        publicReactions: {
            type: 'boolean'
        },
        carefulBot: {
            type: 'boolean'
        },
        autoAcceptFollowed: {
            type: 'boolean'
        },
        noCrawle: {
            type: 'boolean'
        },
        preventAiLearning: {
            type: 'boolean'
        },
        requireSigninToViewContents: {
            type: 'boolean'
        },
        makeNotesFollowersOnlyBefore: {
            type: 'integer',
            nullable: true
        },
        makeNotesHiddenBefore: {
            type: 'integer',
            nullable: true
        },
        isBot: {
            type: 'boolean'
        },
        isCat: {
            type: 'boolean'
        },
        injectFeaturedNote: {
            type: 'boolean'
        },
        receiveAnnouncementEmail: {
            type: 'boolean'
        },
        alwaysMarkNsfw: {
            type: 'boolean'
        },
        autoSensitive: {
            type: 'boolean'
        },
        followingVisibility: {
            type: 'string',
            enum: [
                'public',
                'followers',
                'private'
            ]
        },
        followersVisibility: {
            type: 'string',
            enum: [
                'public',
                'followers',
                'private'
            ]
        },
        chatScope: {
            type: 'string',
            enum: [
                'everyone',
                'followers',
                'following',
                'mutual',
                'none'
            ]
        },
        pinnedPageId: {
            type: 'string',
            format: 'misskey:id',
            nullable: true
        },
        mutedWords: muteWords,
        hardMutedWords: muteWords,
        mutedInstances: {
            type: 'array',
            items: {
                type: 'string'
            }
        },
        notificationRecieveConfig: {
            type: 'object',
            nullable: false,
            properties: {
                note: notificationRecieveConfig,
                follow: notificationRecieveConfig,
                mention: notificationRecieveConfig,
                reply: notificationRecieveConfig,
                renote: notificationRecieveConfig,
                quote: notificationRecieveConfig,
                reaction: notificationRecieveConfig,
                pollEnded: notificationRecieveConfig,
                scheduledNotePosted: notificationRecieveConfig,
                scheduledNotePostFailed: notificationRecieveConfig,
                receiveFollowRequest: notificationRecieveConfig,
                followRequestAccepted: notificationRecieveConfig,
                roleAssigned: notificationRecieveConfig,
                chatRoomInvitationReceived: notificationRecieveConfig,
                achievementEarned: notificationRecieveConfig,
                app: notificationRecieveConfig,
                test: notificationRecieveConfig
            }
        },
        emailNotificationTypes: {
            type: 'array',
            items: {
                type: 'string'
            }
        },
        alsoKnownAs: {
            type: 'array',
            maxItems: 10,
            uniqueItems: true,
            items: {
                type: 'string'
            }
        }
    }
};
export default class _class extends Endpoint {
    config;
    instanceMeta;
    usersRepository;
    userProfilesRepository;
    driveFilesRepository;
    pagesRepository;
    userEntityService;
    driveFileEntityService;
    globalEventService;
    userFollowingService;
    accountUpdateService;
    remoteUserResolveService;
    apiLoggerService;
    hashtagService;
    roleService;
    cacheService;
    httpRequestService;
    avatarDecorationService;
    utilityService;
    constructor(config, instanceMeta, usersRepository, userProfilesRepository, driveFilesRepository, pagesRepository, userEntityService, driveFileEntityService, globalEventService, userFollowingService, accountUpdateService, remoteUserResolveService, apiLoggerService, hashtagService, roleService, cacheService, httpRequestService, avatarDecorationService, utilityService){
        super(meta, paramDef, async (ps, _user, token)=>{
            const user = await this.usersRepository.findOneByOrFail({
                id: _user.id
            });
            const isSecure = token == null;
            const updates = {};
            const profileUpdates = {};
            const profile = await this.userProfilesRepository.findOneByOrFail({
                userId: user.id
            });
            let policies = null;
            if (ps.name !== undefined) {
                if (ps.name === null) {
                    updates.name = null;
                } else {
                    const trimmedName = ps.name.trim();
                    updates.name = trimmedName === '' ? null : trimmedName;
                }
            }
            if (ps.description !== undefined) profileUpdates.description = ps.description;
            if (ps.followedMessage !== undefined) profileUpdates.followedMessage = ps.followedMessage;
            if (ps.lang !== undefined) profileUpdates.lang = ps.lang;
            if (ps.location !== undefined) profileUpdates.location = ps.location;
            if (ps.birthday !== undefined) profileUpdates.birthday = ps.birthday;
            if (ps.followingVisibility !== undefined) profileUpdates.followingVisibility = ps.followingVisibility;
            if (ps.followersVisibility !== undefined) profileUpdates.followersVisibility = ps.followersVisibility;
            if (ps.chatScope !== undefined) updates.chatScope = ps.chatScope;
            function checkMuteWordCount(mutedWords, limit) {
                const count = (arr)=>{
                    let length = 0;
                    for (const item of arr){
                        if (typeof item === 'string') {
                            length += item.length;
                        } else if (Array.isArray(item)) {
                            for (const subItem of item){
                                length += subItem.length;
                            }
                        }
                    }
                    return length;
                };
                const length = count(mutedWords);
                if (length > limit) {
                    throw new ApiError(meta.errors.tooManyMutedWords);
                }
            }
            function validateMuteWordRegex(mutedWords) {
                for (const mutedWord of mutedWords){
                    if (typeof mutedWord !== 'string') continue;
                    const regexp = mutedWord.match(/^\/(.+)\/(.*)$/);
                    if (!regexp) throw new ApiError(meta.errors.invalidRegexp);
                    try {
                        new RE2(regexp[1], regexp[2]);
                    } catch (_) {
                        throw new ApiError(meta.errors.invalidRegexp);
                    }
                }
            }
            if (ps.mutedWords !== undefined) {
                policies ??= await this.roleService.getUserPolicies(user.id);
                checkMuteWordCount(ps.mutedWords, policies.wordMuteLimit);
                validateMuteWordRegex(ps.mutedWords);
                profileUpdates.mutedWords = ps.mutedWords;
                profileUpdates.enableWordMute = ps.mutedWords.length > 0;
            }
            if (ps.hardMutedWords !== undefined) {
                policies ??= await this.roleService.getUserPolicies(user.id);
                checkMuteWordCount(ps.hardMutedWords, policies.wordMuteLimit);
                validateMuteWordRegex(ps.hardMutedWords);
                profileUpdates.hardMutedWords = ps.hardMutedWords;
            }
            if (ps.mutedInstances !== undefined) profileUpdates.mutedInstances = ps.mutedInstances;
            if (ps.notificationRecieveConfig !== undefined) profileUpdates.notificationRecieveConfig = ps.notificationRecieveConfig;
            if (typeof ps.isLocked === 'boolean') updates.isLocked = ps.isLocked;
            if (typeof ps.isExplorable === 'boolean') updates.isExplorable = ps.isExplorable;
            if (typeof ps.hideOnlineStatus === 'boolean') updates.hideOnlineStatus = ps.hideOnlineStatus;
            if (typeof ps.publicReactions === 'boolean') profileUpdates.publicReactions = ps.publicReactions;
            if (typeof ps.isBot === 'boolean') updates.isBot = ps.isBot;
            if (typeof ps.carefulBot === 'boolean') profileUpdates.carefulBot = ps.carefulBot;
            if (typeof ps.autoAcceptFollowed === 'boolean') profileUpdates.autoAcceptFollowed = ps.autoAcceptFollowed;
            if (typeof ps.noCrawle === 'boolean') profileUpdates.noCrawle = ps.noCrawle;
            if (typeof ps.preventAiLearning === 'boolean') profileUpdates.preventAiLearning = ps.preventAiLearning;
            if (typeof ps.requireSigninToViewContents === 'boolean') updates.requireSigninToViewContents = ps.requireSigninToViewContents;
            if (typeof ps.makeNotesFollowersOnlyBefore === 'number' || ps.makeNotesFollowersOnlyBefore === null) updates.makeNotesFollowersOnlyBefore = ps.makeNotesFollowersOnlyBefore;
            if (typeof ps.makeNotesHiddenBefore === 'number' || ps.makeNotesHiddenBefore === null) updates.makeNotesHiddenBefore = ps.makeNotesHiddenBefore;
            if (typeof ps.isCat === 'boolean') updates.isCat = ps.isCat;
            if (typeof ps.injectFeaturedNote === 'boolean') profileUpdates.injectFeaturedNote = ps.injectFeaturedNote;
            if (typeof ps.receiveAnnouncementEmail === 'boolean') profileUpdates.receiveAnnouncementEmail = ps.receiveAnnouncementEmail;
            if (typeof ps.alwaysMarkNsfw === 'boolean') {
                policies ??= await this.roleService.getUserPolicies(user.id);
                if (policies.alwaysMarkNsfw) throw new ApiError(meta.errors.restrictedByRole);
                profileUpdates.alwaysMarkNsfw = ps.alwaysMarkNsfw;
            }
            if (typeof ps.autoSensitive === 'boolean') profileUpdates.autoSensitive = ps.autoSensitive;
            if (ps.emailNotificationTypes !== undefined) profileUpdates.emailNotificationTypes = ps.emailNotificationTypes;
            if (ps.avatarId) {
                policies ??= await this.roleService.getUserPolicies(user.id);
                if (!policies.canUpdateBioMedia) throw new ApiError(meta.errors.restrictedByRole);
                const avatar = await this.driveFilesRepository.findOneBy({
                    id: ps.avatarId
                });
                if (avatar == null || avatar.userId !== user.id) throw new ApiError(meta.errors.noSuchAvatar);
                if (!avatar.type.startsWith('image/')) throw new ApiError(meta.errors.avatarNotAnImage);
                updates.avatarId = avatar.id;
                updates.avatarUrl = this.driveFileEntityService.getPublicUrl(avatar, 'avatar');
                updates.avatarBlurhash = avatar.blurhash;
            } else if (ps.avatarId === null) {
                updates.avatarId = null;
                updates.avatarUrl = null;
                updates.avatarBlurhash = null;
            }
            if (ps.bannerId) {
                policies ??= await this.roleService.getUserPolicies(user.id);
                if (!policies.canUpdateBioMedia) throw new ApiError(meta.errors.restrictedByRole);
                const banner = await this.driveFilesRepository.findOneBy({
                    id: ps.bannerId
                });
                if (banner == null || banner.userId !== user.id) throw new ApiError(meta.errors.noSuchBanner);
                if (!banner.type.startsWith('image/')) throw new ApiError(meta.errors.bannerNotAnImage);
                updates.bannerId = banner.id;
                updates.bannerUrl = this.driveFileEntityService.getPublicUrl(banner);
                updates.bannerBlurhash = banner.blurhash;
            } else if (ps.bannerId === null) {
                updates.bannerId = null;
                updates.bannerUrl = null;
                updates.bannerBlurhash = null;
            }
            if (ps.avatarDecorations) {
                policies ??= await this.roleService.getUserPolicies(user.id);
                const decorations = await this.avatarDecorationService.getAll(true);
                const myRoles = await this.roleService.getUserRoles(user.id);
                const allRoles = await this.roleService.getRoles();
                const decorationIds = decorations.filter((d)=>d.roleIdsThatCanBeUsedThisDecoration.filter((roleId)=>allRoles.some((r)=>r.id === roleId)).length === 0 || myRoles.some((r)=>d.roleIdsThatCanBeUsedThisDecoration.includes(r.id))).map((d)=>d.id);
                if (ps.avatarDecorations.length > policies.avatarDecorationLimit) throw new ApiError(meta.errors.restrictedByRole);
                updates.avatarDecorations = ps.avatarDecorations.filter((d)=>decorationIds.includes(d.id)).map((d)=>({
                        id: d.id,
                        angle: d.angle ?? 0,
                        flipH: d.flipH ?? false,
                        offsetX: d.offsetX ?? 0,
                        offsetY: d.offsetY ?? 0
                    }));
            }
            if (ps.pinnedPageId) {
                const page = await this.pagesRepository.findOneBy({
                    id: ps.pinnedPageId
                });
                if (page == null || page.userId !== user.id) throw new ApiError(meta.errors.noSuchPage);
                profileUpdates.pinnedPageId = page.id;
            } else if (ps.pinnedPageId === null) {
                profileUpdates.pinnedPageId = null;
            }
            if (ps.fields) {
                profileUpdates.fields = ps.fields.filter((x)=>typeof x.name === 'string' && x.name.trim() !== '' && typeof x.value === 'string' && x.value.trim() !== '').map((x)=>{
                    return {
                        name: x.name.trim(),
                        value: x.value.trim()
                    };
                });
            }
            if (ps.alsoKnownAs) {
                if (_user.movedToUri) {
                    throw new ApiError({
                        message: 'You have moved your account.',
                        code: 'YOUR_ACCOUNT_MOVED',
                        id: '56f20ec9-fd06-4fa5-841b-edd6d7d4fa31',
                        httpStatusCode: 403
                    });
                }
                // Parse user's input into the old account
                const newAlsoKnownAs = new Set();
                for (const line of ps.alsoKnownAs){
                    if (!line) throw new ApiError(meta.errors.noSuchUser);
                    const { username, host } = Acct.parse(line);
                    // Retrieve the old account
                    const knownAs = await this.remoteUserResolveService.resolveUser(username, host).catch((e)=>{
                        this.apiLoggerService.logger.warn(`failed to resolve dstination user: ${e}`);
                        throw new ApiError(meta.errors.noSuchUser);
                    });
                    if (knownAs.id === _user.id) throw new ApiError(meta.errors.forbiddenToSetYourself);
                    const toUrl = this.userEntityService.getUserUri(knownAs);
                    if (!toUrl) throw new ApiError(meta.errors.uriNull);
                    newAlsoKnownAs.add(toUrl);
                }
                updates.alsoKnownAs = newAlsoKnownAs.size > 0 ? Array.from(newAlsoKnownAs) : null;
            }
            //#region emojis/tags
            let emojis = [];
            let tags = [];
            const newName = updates.name === undefined ? user.name : updates.name;
            const newDescription = profileUpdates.description === undefined ? profile.description : profileUpdates.description;
            const newFields = profileUpdates.fields === undefined ? profile.fields : profileUpdates.fields;
            const newFollowedMessage = profileUpdates.followedMessage === undefined ? profile.followedMessage : profileUpdates.followedMessage;
            if (newName != null) {
                let hasProhibitedWords = false;
                if (!await this.roleService.isModerator(user)) {
                    hasProhibitedWords = this.utilityService.isKeyWordIncluded(newName, this.instanceMeta.prohibitedWordsForNameOfUser);
                }
                if (hasProhibitedWords) {
                    throw new ApiError(meta.errors.nameContainsProhibitedWords);
                }
                const tokens = mfm.parseSimple(newName);
                emojis = emojis.concat(extractCustomEmojisFromMfm(tokens));
            }
            if (newDescription != null) {
                const tokens = mfm.parse(newDescription);
                emojis = emojis.concat(extractCustomEmojisFromMfm(tokens));
                tags = extractHashtags(tokens).map((tag)=>normalizeForSearch(tag)).splice(0, 32);
            }
            for (const field of newFields){
                const nameTokens = mfm.parseSimple(field.name);
                const valueTokens = mfm.parseSimple(field.value);
                emojis = emojis.concat([
                    ...extractCustomEmojisFromMfm(nameTokens),
                    ...extractCustomEmojisFromMfm(valueTokens)
                ]);
            }
            if (newFollowedMessage != null) {
                const tokens = mfm.parse(newFollowedMessage);
                emojis = emojis.concat(extractCustomEmojisFromMfm(tokens));
            }
            updates.emojis = emojis;
            updates.tags = tags;
            // ハッシュタグ更新
            this.hashtagService.updateUsertags(user, tags);
            //#endregion
            if (Object.keys(updates).length > 0) {
                await this.usersRepository.update(user.id, updates);
                this.globalEventService.publishInternalEvent('localUserUpdated', {
                    id: user.id
                });
            }
            await this.userProfilesRepository.update(user.id, {
                ...profileUpdates,
                verifiedLinks: []
            });
            const iObj = await this.userEntityService.pack(user.id, user, {
                schema: 'MeDetailed',
                includeSecrets: isSecure
            });
            const updatedProfile = await this.userProfilesRepository.findOneByOrFail({
                userId: user.id
            });
            this.cacheService.userProfileCache.set(user.id, updatedProfile);
            // Publish meUpdated event
            this.globalEventService.publishMainStream(user.id, 'meUpdated', iObj);
            // 鍵垢を解除したとき、溜まっていたフォローリクエストがあるならすべて承認
            if (user.isLocked && ps.isLocked === false) {
                this.userFollowingService.acceptAllFollowRequests(user);
            }
            // フォロワーにUpdateを配信
            this.accountUpdateService.publishToFollowers(user.id);
            const urls = updatedProfile.fields.filter((x)=>x.value.startsWith('https://'));
            for (const url of urls){
                this.verifyLink(url.value, user);
            }
            return iObj;
        }), this.config = config, this.instanceMeta = instanceMeta, this.usersRepository = usersRepository, this.userProfilesRepository = userProfilesRepository, this.driveFilesRepository = driveFilesRepository, this.pagesRepository = pagesRepository, this.userEntityService = userEntityService, this.driveFileEntityService = driveFileEntityService, this.globalEventService = globalEventService, this.userFollowingService = userFollowingService, this.accountUpdateService = accountUpdateService, this.remoteUserResolveService = remoteUserResolveService, this.apiLoggerService = apiLoggerService, this.hashtagService = hashtagService, this.roleService = roleService, this.cacheService = cacheService, this.httpRequestService = httpRequestService, this.avatarDecorationService = avatarDecorationService, this.utilityService = utilityService;
    }
    async verifyLink(url, user) {
        if (!safeForSql(url)) return;
        try {
            const html = await this.httpRequestService.getHtml(url);
            const doc = htmlParser.parse(html);
            const myLink = `${this.config.url}/@${user.username}`;
            const aEls = Array.from(doc.getElementsByTagName('a'));
            const linkEls = Array.from(doc.getElementsByTagName('link'));
            const includesMyLink = aEls.some((a)=>a.attributes.href === myLink);
            const includesRelMeLinks = [
                ...aEls,
                ...linkEls
            ].some((link)=>link.attributes.rel?.split(/\s+/).includes('me') && link.attributes.href === myLink);
            if (includesMyLink || includesRelMeLinks) {
                await this.userProfilesRepository.createQueryBuilder('profile').update().where('userId = :userId', {
                    userId: user.id
                }).set({
                    verifiedLinks: ()=>`array_append("verifiedLinks", '${url}')`
                }).execute();
            }
        } catch (_) {
        // なにもしない
        }
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.config)),
    _ts_param(1, Inject(DI.meta)),
    _ts_param(2, Inject(DI.usersRepository)),
    _ts_param(3, Inject(DI.userProfilesRepository)),
    _ts_param(4, Inject(DI.driveFilesRepository)),
    _ts_param(5, Inject(DI.pagesRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof Config === "undefined" ? Object : Config,
        typeof MiMeta === "undefined" ? Object : MiMeta,
        typeof UsersRepository === "undefined" ? Object : UsersRepository,
        typeof UserProfilesRepository === "undefined" ? Object : UserProfilesRepository,
        typeof DriveFilesRepository === "undefined" ? Object : DriveFilesRepository,
        typeof PagesRepository === "undefined" ? Object : PagesRepository,
        typeof UserEntityService === "undefined" ? Object : UserEntityService,
        typeof DriveFileEntityService === "undefined" ? Object : DriveFileEntityService,
        typeof GlobalEventService === "undefined" ? Object : GlobalEventService,
        typeof UserFollowingService === "undefined" ? Object : UserFollowingService,
        typeof AccountUpdateService === "undefined" ? Object : AccountUpdateService,
        typeof RemoteUserResolveService === "undefined" ? Object : RemoteUserResolveService,
        typeof ApiLoggerService === "undefined" ? Object : ApiLoggerService,
        typeof HashtagService === "undefined" ? Object : HashtagService,
        typeof RoleService === "undefined" ? Object : RoleService,
        typeof CacheService === "undefined" ? Object : CacheService,
        typeof HttpRequestService === "undefined" ? Object : HttpRequestService,
        typeof AvatarDecorationService === "undefined" ? Object : AvatarDecorationService,
        typeof UtilityService === "undefined" ? Object : UtilityService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9pL3VwZGF0ZS50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IFJFMiBmcm9tICdyZTInO1xuaW1wb3J0ICogYXMgbWZtIGZyb20gJ21mbS1qcyc7XG5pbXBvcnQgeyBJbmplY3QsIEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgbXMgZnJvbSAnbXMnO1xuaW1wb3J0ICogYXMgaHRtbFBhcnNlciBmcm9tICdub2RlLWh0bWwtcGFyc2VyJztcbmltcG9ydCB7IGV4dHJhY3RDdXN0b21FbW9qaXNGcm9tTWZtIH0gZnJvbSAnQC9taXNjL2V4dHJhY3QtY3VzdG9tLWVtb2ppcy1mcm9tLW1mbS5qcyc7XG5pbXBvcnQgeyBleHRyYWN0SGFzaHRhZ3MgfSBmcm9tICdAL21pc2MvZXh0cmFjdC1oYXNodGFncy5qcyc7XG5pbXBvcnQgKiBhcyBBY2N0IGZyb20gJ0AvbWlzYy9hY2N0LmpzJztcbmltcG9ydCB0eXBlIHsgVXNlcnNSZXBvc2l0b3J5LCBEcml2ZUZpbGVzUmVwb3NpdG9yeSwgTWlNZXRhLCBVc2VyUHJvZmlsZXNSZXBvc2l0b3J5LCBQYWdlc1JlcG9zaXRvcnkgfSBmcm9tICdAL21vZGVscy9fLmpzJztcbmltcG9ydCB0eXBlIHsgTWlMb2NhbFVzZXIsIE1pVXNlciB9IGZyb20gJ0AvbW9kZWxzL1VzZXIuanMnO1xuaW1wb3J0IHsgYmlydGhkYXlTY2hlbWEsIGRlc2NyaXB0aW9uU2NoZW1hLCBmb2xsb3dlZE1lc3NhZ2VTY2hlbWEsIGxvY2F0aW9uU2NoZW1hLCBuYW1lU2NoZW1hIH0gZnJvbSAnQC9tb2RlbHMvVXNlci5qcyc7XG5pbXBvcnQgdHlwZSB7IE1pVXNlclByb2ZpbGUgfSBmcm9tICdAL21vZGVscy9Vc2VyUHJvZmlsZS5qcyc7XG5pbXBvcnQgeyBub3JtYWxpemVGb3JTZWFyY2ggfSBmcm9tICdAL21pc2Mvbm9ybWFsaXplLWZvci1zZWFyY2guanMnO1xuaW1wb3J0IHsgbGFuZ21hcCB9IGZyb20gJ0AvbWlzYy9sYW5nbWFwLmpzJztcbmltcG9ydCB7IEVuZHBvaW50IH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL2VuZHBvaW50LWJhc2UuanMnO1xuaW1wb3J0IHsgVXNlckVudGl0eVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvZW50aXRpZXMvVXNlckVudGl0eVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgR2xvYmFsRXZlbnRTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL0dsb2JhbEV2ZW50U2VydmljZS5qcyc7XG5pbXBvcnQgeyBVc2VyRm9sbG93aW5nU2VydmljZSB9IGZyb20gJ0AvY29yZS9Vc2VyRm9sbG93aW5nU2VydmljZS5qcyc7XG5pbXBvcnQgeyBBY2NvdW50VXBkYXRlU2VydmljZSB9IGZyb20gJ0AvY29yZS9BY2NvdW50VXBkYXRlU2VydmljZS5qcyc7XG5pbXBvcnQgeyBVdGlsaXR5U2VydmljZSB9IGZyb20gJ0AvY29yZS9VdGlsaXR5U2VydmljZS5qcyc7XG5pbXBvcnQgeyBIYXNodGFnU2VydmljZSB9IGZyb20gJ0AvY29yZS9IYXNodGFnU2VydmljZS5qcyc7XG5pbXBvcnQgeyBESSB9IGZyb20gJ0AvZGktc3ltYm9scy5qcyc7XG5pbXBvcnQgeyBSb2xlUG9saWNpZXMsIFJvbGVTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL1JvbGVTZXJ2aWNlLmpzJztcbmltcG9ydCB7IENhY2hlU2VydmljZSB9IGZyb20gJ0AvY29yZS9DYWNoZVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgUmVtb3RlVXNlclJlc29sdmVTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL1JlbW90ZVVzZXJSZXNvbHZlU2VydmljZS5qcyc7XG5pbXBvcnQgeyBEcml2ZUZpbGVFbnRpdHlTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL2VudGl0aWVzL0RyaXZlRmlsZUVudGl0eVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgSHR0cFJlcXVlc3RTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL0h0dHBSZXF1ZXN0U2VydmljZS5qcyc7XG5pbXBvcnQgdHlwZSB7IENvbmZpZyB9IGZyb20gJ0AvY29uZmlnLmpzJztcbmltcG9ydCB7IHNhZmVGb3JTcWwgfSBmcm9tICdAL21pc2Mvc2FmZS1mb3Itc3FsLmpzJztcbmltcG9ydCB7IEF2YXRhckRlY29yYXRpb25TZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL0F2YXRhckRlY29yYXRpb25TZXJ2aWNlLmpzJztcbmltcG9ydCB7IG5vdGlmaWNhdGlvblJlY2lldmVDb25maWcgfSBmcm9tICdAL21vZGVscy9qc29uLXNjaGVtYS91c2VyLmpzJztcbmltcG9ydCB7IEFwaUxvZ2dlclNlcnZpY2UgfSBmcm9tICcuLi8uLi9BcGlMb2dnZXJTZXJ2aWNlLmpzJztcbmltcG9ydCB7IEFwaUVycm9yIH0gZnJvbSAnLi4vLi4vZXJyb3IuanMnO1xuXG5leHBvcnQgY29uc3QgbWV0YSA9IHtcblx0dGFnczogWydhY2NvdW50J10sXG5cblx0cmVxdWlyZUNyZWRlbnRpYWw6IHRydWUsXG5cblx0a2luZDogJ3dyaXRlOmFjY291bnQnLFxuXG5cdGxpbWl0OiB7XG5cdFx0ZHVyYXRpb246IG1zKCcxaG91cicpLFxuXHRcdG1heDogMjAsXG5cdH0sXG5cblx0ZXJyb3JzOiB7XG5cdFx0bm9TdWNoQXZhdGFyOiB7XG5cdFx0XHRtZXNzYWdlOiAnTm8gc3VjaCBhdmF0YXIgZmlsZS4nLFxuXHRcdFx0Y29kZTogJ05PX1NVQ0hfQVZBVEFSJyxcblx0XHRcdGlkOiAnNTM5ZjNhNDUtZjIxNS00ZjgxLWE5YTgtMzEyOTM2NDAyMDdmJyxcblx0XHR9LFxuXG5cdFx0bm9TdWNoQmFubmVyOiB7XG5cdFx0XHRtZXNzYWdlOiAnTm8gc3VjaCBiYW5uZXIgZmlsZS4nLFxuXHRcdFx0Y29kZTogJ05PX1NVQ0hfQkFOTkVSJyxcblx0XHRcdGlkOiAnMGQ4ZjU2MjktZjIxMC00MWMyLTk0MzMtNzM1ODMxYTU4NTk1Jyxcblx0XHR9LFxuXG5cdFx0YXZhdGFyTm90QW5JbWFnZToge1xuXHRcdFx0bWVzc2FnZTogJ1RoZSBmaWxlIHNwZWNpZmllZCBhcyBhbiBhdmF0YXIgaXMgbm90IGFuIGltYWdlLicsXG5cdFx0XHRjb2RlOiAnQVZBVEFSX05PVF9BTl9JTUFHRScsXG5cdFx0XHRpZDogJ2Y0MTlmOWY4LTJmNGQtNDZiMS05ZmI0LTQ5ZDNhMmZkNzE5MScsXG5cdFx0fSxcblxuXHRcdGJhbm5lck5vdEFuSW1hZ2U6IHtcblx0XHRcdG1lc3NhZ2U6ICdUaGUgZmlsZSBzcGVjaWZpZWQgYXMgYSBiYW5uZXIgaXMgbm90IGFuIGltYWdlLicsXG5cdFx0XHRjb2RlOiAnQkFOTkVSX05PVF9BTl9JTUFHRScsXG5cdFx0XHRpZDogJzc1YWVkYjE5LTJhZmQtNGU2ZC04N2ZjLTY3OTQxMjU2ZmE2MCcsXG5cdFx0fSxcblxuXHRcdG5vU3VjaFBhZ2U6IHtcblx0XHRcdG1lc3NhZ2U6ICdObyBzdWNoIHBhZ2UuJyxcblx0XHRcdGNvZGU6ICdOT19TVUNIX1BBR0UnLFxuXHRcdFx0aWQ6ICc4ZTAxYjU5MC03ZWI5LTQzMWItYTIzOS04NjBlMDg2YzQwOGUnLFxuXHRcdH0sXG5cblx0XHRpbnZhbGlkUmVnZXhwOiB7XG5cdFx0XHRtZXNzYWdlOiAnSW52YWxpZCBSZWd1bGFyIEV4cHJlc3Npb24uJyxcblx0XHRcdGNvZGU6ICdJTlZBTElEX1JFR0VYUCcsXG5cdFx0XHRpZDogJzBkNzg2OTE4LTEwZGYtNDFjZC04ZjMzLThkZWM3ZDlhODlhNScsXG5cdFx0fSxcblxuXHRcdHRvb01hbnlNdXRlZFdvcmRzOiB7XG5cdFx0XHRtZXNzYWdlOiAnVG9vIG1hbnkgbXV0ZWQgd29yZHMuJyxcblx0XHRcdGNvZGU6ICdUT09fTUFOWV9NVVRFRF9XT1JEUycsXG5cdFx0XHRpZDogJzAxMDY2NWIxLWEyMTEtNDJkMi1iYzY0LThmNjYwOWQ3OTc4NScsXG5cdFx0fSxcblxuXHRcdG5vU3VjaFVzZXI6IHtcblx0XHRcdG1lc3NhZ2U6ICdObyBzdWNoIHVzZXIuJyxcblx0XHRcdGNvZGU6ICdOT19TVUNIX1VTRVInLFxuXHRcdFx0aWQ6ICdmY2QyZWVmOS1hOWIyLTRjNGYtODYyNC0wMzgwOTllOTBhYTUnLFxuXHRcdH0sXG5cblx0XHR1cmlOdWxsOiB7XG5cdFx0XHRtZXNzYWdlOiAnVXNlciBBY3Rpdml0eVB1cCBVUkkgaXMgbnVsbC4nLFxuXHRcdFx0Y29kZTogJ1VSSV9OVUxMJyxcblx0XHRcdGlkOiAnYmYzMjZmMzEtZDQzMC00Zjk3LTk5MzMtNWQ2MWU0ZDQ4YTIzJyxcblx0XHR9LFxuXG5cdFx0Zm9yYmlkZGVuVG9TZXRZb3Vyc2VsZjoge1xuXHRcdFx0bWVzc2FnZTogJ1lvdSBjYW5cXCd0IHNldCB5b3Vyc2VsZiBhcyB5b3VyIG93biBhbGlhcy4nLFxuXHRcdFx0Y29kZTogJ0ZPUkJJRERFTl9UT19TRVRfWU9VUlNFTEYnLFxuXHRcdFx0aWQ6ICcyNWM5MDE4Ni00YWIwLTQ5YzgtOWJiYS1hMWZhNmMyMDJiYTQnLFxuXHRcdH0sXG5cblx0XHRyZXN0cmljdGVkQnlSb2xlOiB7XG5cdFx0XHRtZXNzYWdlOiAnVGhpcyBmZWF0dXJlIGlzIHJlc3RyaWN0ZWQgYnkgeW91ciByb2xlLicsXG5cdFx0XHRjb2RlOiAnUkVTVFJJQ1RFRF9CWV9ST0xFJyxcblx0XHRcdGlkOiAnOGZlZmYwYmEtNWFiNS01ODViLTMxZjQtNGRmODE2NjYzZmFkJyxcblx0XHR9LFxuXG5cdFx0bmFtZUNvbnRhaW5zUHJvaGliaXRlZFdvcmRzOiB7XG5cdFx0XHRtZXNzYWdlOiAnWW91ciBuZXcgbmFtZSBjb250YWlucyBwcm9oaWJpdGVkIHdvcmRzLicsXG5cdFx0XHRjb2RlOiAnWU9VUl9OQU1FX0NPTlRBSU5TX1BST0hJQklURURfV09SRFMnLFxuXHRcdFx0aWQ6ICcwYjNmOWY2YS0yZjRkLTRiMWYtOWZiNC00OWQzYTJmZDcxOTEnLFxuXHRcdFx0aHR0cFN0YXR1c0NvZGU6IDQyMixcblx0XHR9LFxuXHR9LFxuXG5cdHJlczoge1xuXHRcdHR5cGU6ICdvYmplY3QnLFxuXHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdHJlZjogJ01lRGV0YWlsZWQnLFxuXHR9LFxufSBhcyBjb25zdDtcblxuY29uc3QgbXV0ZVdvcmRzID0geyB0eXBlOiAnYXJyYXknLCBpdGVtczogeyBvbmVPZjogW1xuXHR7IHR5cGU6ICdhcnJheScsIGl0ZW1zOiB7IHR5cGU6ICdzdHJpbmcnIH0gfSxcblx0eyB0eXBlOiAnc3RyaW5nJyB9LFxuXSB9IH0gYXMgY29uc3Q7XG5cbmV4cG9ydCBjb25zdCBwYXJhbURlZiA9IHtcblx0dHlwZTogJ29iamVjdCcsXG5cdHByb3BlcnRpZXM6IHtcblx0XHRuYW1lOiB7IC4uLm5hbWVTY2hlbWEsIG51bGxhYmxlOiB0cnVlIH0sXG5cdFx0ZGVzY3JpcHRpb246IHsgLi4uZGVzY3JpcHRpb25TY2hlbWEsIG51bGxhYmxlOiB0cnVlIH0sXG5cdFx0Zm9sbG93ZWRNZXNzYWdlOiB7IC4uLmZvbGxvd2VkTWVzc2FnZVNjaGVtYSwgbnVsbGFibGU6IHRydWUgfSxcblx0XHRsb2NhdGlvbjogeyAuLi5sb2NhdGlvblNjaGVtYSwgbnVsbGFibGU6IHRydWUgfSxcblx0XHRiaXJ0aGRheTogeyAuLi5iaXJ0aGRheVNjaGVtYSwgbnVsbGFibGU6IHRydWUgfSxcblx0XHRsYW5nOiB7IHR5cGU6ICdzdHJpbmcnLCBlbnVtOiBbbnVsbCwgLi4uT2JqZWN0LmtleXMobGFuZ21hcCldIGFzIHN0cmluZ1tdLCBudWxsYWJsZTogdHJ1ZSB9LFxuXHRcdGF2YXRhcklkOiB7IHR5cGU6ICdzdHJpbmcnLCBmb3JtYXQ6ICdtaXNza2V5OmlkJywgbnVsbGFibGU6IHRydWUgfSxcblx0XHRhdmF0YXJEZWNvcmF0aW9uczogeyB0eXBlOiAnYXJyYXknLCBtYXhJdGVtczogMTYsIGl0ZW1zOiB7XG5cdFx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRcdHByb3BlcnRpZXM6IHtcblx0XHRcdFx0aWQ6IHsgdHlwZTogJ3N0cmluZycsIGZvcm1hdDogJ21pc3NrZXk6aWQnIH0sXG5cdFx0XHRcdGFuZ2xlOiB7IHR5cGU6ICdudW1iZXInLCBudWxsYWJsZTogdHJ1ZSwgbWF4aW11bTogMC41LCBtaW5pbXVtOiAtMC41IH0sXG5cdFx0XHRcdGZsaXBIOiB7IHR5cGU6ICdib29sZWFuJywgbnVsbGFibGU6IHRydWUgfSxcblx0XHRcdFx0b2Zmc2V0WDogeyB0eXBlOiAnbnVtYmVyJywgbnVsbGFibGU6IHRydWUsIG1heGltdW06IDAuMjUsIG1pbmltdW06IC0wLjI1IH0sXG5cdFx0XHRcdG9mZnNldFk6IHsgdHlwZTogJ251bWJlcicsIG51bGxhYmxlOiB0cnVlLCBtYXhpbXVtOiAwLjI1LCBtaW5pbXVtOiAtMC4yNSB9LFxuXHRcdFx0fSxcblx0XHRcdHJlcXVpcmVkOiBbJ2lkJ10sXG5cdFx0fSB9LFxuXHRcdGJhbm5lcklkOiB7IHR5cGU6ICdzdHJpbmcnLCBmb3JtYXQ6ICdtaXNza2V5OmlkJywgbnVsbGFibGU6IHRydWUgfSxcblx0XHRmaWVsZHM6IHtcblx0XHRcdHR5cGU6ICdhcnJheScsXG5cdFx0XHRtaW5JdGVtczogMCxcblx0XHRcdG1heEl0ZW1zOiAxNixcblx0XHRcdGl0ZW1zOiB7XG5cdFx0XHRcdHR5cGU6ICdvYmplY3QnLFxuXHRcdFx0XHRwcm9wZXJ0aWVzOiB7XG5cdFx0XHRcdFx0bmFtZTogeyB0eXBlOiAnc3RyaW5nJyB9LFxuXHRcdFx0XHRcdHZhbHVlOiB7IHR5cGU6ICdzdHJpbmcnIH0sXG5cdFx0XHRcdH0sXG5cdFx0XHRcdHJlcXVpcmVkOiBbJ25hbWUnLCAndmFsdWUnXSxcblx0XHRcdH0sXG5cdFx0fSxcblx0XHRpc0xvY2tlZDogeyB0eXBlOiAnYm9vbGVhbicgfSxcblx0XHRpc0V4cGxvcmFibGU6IHsgdHlwZTogJ2Jvb2xlYW4nIH0sXG5cdFx0aGlkZU9ubGluZVN0YXR1czogeyB0eXBlOiAnYm9vbGVhbicgfSxcblx0XHRwdWJsaWNSZWFjdGlvbnM6IHsgdHlwZTogJ2Jvb2xlYW4nIH0sXG5cdFx0Y2FyZWZ1bEJvdDogeyB0eXBlOiAnYm9vbGVhbicgfSxcblx0XHRhdXRvQWNjZXB0Rm9sbG93ZWQ6IHsgdHlwZTogJ2Jvb2xlYW4nIH0sXG5cdFx0bm9DcmF3bGU6IHsgdHlwZTogJ2Jvb2xlYW4nIH0sXG5cdFx0cHJldmVudEFpTGVhcm5pbmc6IHsgdHlwZTogJ2Jvb2xlYW4nIH0sXG5cdFx0cmVxdWlyZVNpZ25pblRvVmlld0NvbnRlbnRzOiB7IHR5cGU6ICdib29sZWFuJyB9LFxuXHRcdG1ha2VOb3Rlc0ZvbGxvd2Vyc09ubHlCZWZvcmU6IHsgdHlwZTogJ2ludGVnZXInLCBudWxsYWJsZTogdHJ1ZSB9LFxuXHRcdG1ha2VOb3Rlc0hpZGRlbkJlZm9yZTogeyB0eXBlOiAnaW50ZWdlcicsIG51bGxhYmxlOiB0cnVlIH0sXG5cdFx0aXNCb3Q6IHsgdHlwZTogJ2Jvb2xlYW4nIH0sXG5cdFx0aXNDYXQ6IHsgdHlwZTogJ2Jvb2xlYW4nIH0sXG5cdFx0aW5qZWN0RmVhdHVyZWROb3RlOiB7IHR5cGU6ICdib29sZWFuJyB9LFxuXHRcdHJlY2VpdmVBbm5vdW5jZW1lbnRFbWFpbDogeyB0eXBlOiAnYm9vbGVhbicgfSxcblx0XHRhbHdheXNNYXJrTnNmdzogeyB0eXBlOiAnYm9vbGVhbicgfSxcblx0XHRhdXRvU2Vuc2l0aXZlOiB7IHR5cGU6ICdib29sZWFuJyB9LFxuXHRcdGZvbGxvd2luZ1Zpc2liaWxpdHk6IHsgdHlwZTogJ3N0cmluZycsIGVudW06IFsncHVibGljJywgJ2ZvbGxvd2VycycsICdwcml2YXRlJ10gfSxcblx0XHRmb2xsb3dlcnNWaXNpYmlsaXR5OiB7IHR5cGU6ICdzdHJpbmcnLCBlbnVtOiBbJ3B1YmxpYycsICdmb2xsb3dlcnMnLCAncHJpdmF0ZSddIH0sXG5cdFx0Y2hhdFNjb3BlOiB7IHR5cGU6ICdzdHJpbmcnLCBlbnVtOiBbJ2V2ZXJ5b25lJywgJ2ZvbGxvd2VycycsICdmb2xsb3dpbmcnLCAnbXV0dWFsJywgJ25vbmUnXSB9LFxuXHRcdHBpbm5lZFBhZ2VJZDogeyB0eXBlOiAnc3RyaW5nJywgZm9ybWF0OiAnbWlzc2tleTppZCcsIG51bGxhYmxlOiB0cnVlIH0sXG5cdFx0bXV0ZWRXb3JkczogbXV0ZVdvcmRzLFxuXHRcdGhhcmRNdXRlZFdvcmRzOiBtdXRlV29yZHMsXG5cdFx0bXV0ZWRJbnN0YW5jZXM6IHsgdHlwZTogJ2FycmF5JywgaXRlbXM6IHtcblx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdH0gfSxcblx0XHRub3RpZmljYXRpb25SZWNpZXZlQ29uZmlnOiB7XG5cdFx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRcdG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdHByb3BlcnRpZXM6IHtcblx0XHRcdFx0bm90ZTogbm90aWZpY2F0aW9uUmVjaWV2ZUNvbmZpZyxcblx0XHRcdFx0Zm9sbG93OiBub3RpZmljYXRpb25SZWNpZXZlQ29uZmlnLFxuXHRcdFx0XHRtZW50aW9uOiBub3RpZmljYXRpb25SZWNpZXZlQ29uZmlnLFxuXHRcdFx0XHRyZXBseTogbm90aWZpY2F0aW9uUmVjaWV2ZUNvbmZpZyxcblx0XHRcdFx0cmVub3RlOiBub3RpZmljYXRpb25SZWNpZXZlQ29uZmlnLFxuXHRcdFx0XHRxdW90ZTogbm90aWZpY2F0aW9uUmVjaWV2ZUNvbmZpZyxcblx0XHRcdFx0cmVhY3Rpb246IG5vdGlmaWNhdGlvblJlY2lldmVDb25maWcsXG5cdFx0XHRcdHBvbGxFbmRlZDogbm90aWZpY2F0aW9uUmVjaWV2ZUNvbmZpZyxcblx0XHRcdFx0c2NoZWR1bGVkTm90ZVBvc3RlZDogbm90aWZpY2F0aW9uUmVjaWV2ZUNvbmZpZyxcblx0XHRcdFx0c2NoZWR1bGVkTm90ZVBvc3RGYWlsZWQ6IG5vdGlmaWNhdGlvblJlY2lldmVDb25maWcsXG5cdFx0XHRcdHJlY2VpdmVGb2xsb3dSZXF1ZXN0OiBub3RpZmljYXRpb25SZWNpZXZlQ29uZmlnLFxuXHRcdFx0XHRmb2xsb3dSZXF1ZXN0QWNjZXB0ZWQ6IG5vdGlmaWNhdGlvblJlY2lldmVDb25maWcsXG5cdFx0XHRcdHJvbGVBc3NpZ25lZDogbm90aWZpY2F0aW9uUmVjaWV2ZUNvbmZpZyxcblx0XHRcdFx0Y2hhdFJvb21JbnZpdGF0aW9uUmVjZWl2ZWQ6IG5vdGlmaWNhdGlvblJlY2lldmVDb25maWcsXG5cdFx0XHRcdGFjaGlldmVtZW50RWFybmVkOiBub3RpZmljYXRpb25SZWNpZXZlQ29uZmlnLFxuXHRcdFx0XHRhcHA6IG5vdGlmaWNhdGlvblJlY2lldmVDb25maWcsXG5cdFx0XHRcdHRlc3Q6IG5vdGlmaWNhdGlvblJlY2lldmVDb25maWcsXG5cdFx0XHR9LFxuXHRcdH0sXG5cdFx0ZW1haWxOb3RpZmljYXRpb25UeXBlczogeyB0eXBlOiAnYXJyYXknLCBpdGVtczoge1xuXHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0fSB9LFxuXHRcdGFsc29Lbm93bkFzOiB7XG5cdFx0XHR0eXBlOiAnYXJyYXknLFxuXHRcdFx0bWF4SXRlbXM6IDEwLFxuXHRcdFx0dW5pcXVlSXRlbXM6IHRydWUsXG5cdFx0XHRpdGVtczogeyB0eXBlOiAnc3RyaW5nJyB9LFxuXHRcdH0sXG5cdH0sXG59IGFzIGNvbnN0O1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgZGVmYXVsdCBjbGFzcyBleHRlbmRzIEVuZHBvaW50PHR5cGVvZiBtZXRhLCB0eXBlb2YgcGFyYW1EZWY+IHsgLy8gZXNsaW50LWRpc2FibGUtbGluZSBpbXBvcnQvbm8tZGVmYXVsdC1leHBvcnRcblx0Y29uc3RydWN0b3IoXG5cdFx0QEluamVjdChESS5jb25maWcpXG5cdFx0cHJpdmF0ZSBjb25maWc6IENvbmZpZyxcblxuXHRcdEBJbmplY3QoREkubWV0YSlcblx0XHRwcml2YXRlIGluc3RhbmNlTWV0YTogTWlNZXRhLFxuXG5cdFx0QEluamVjdChESS51c2Vyc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSB1c2Vyc1JlcG9zaXRvcnk6IFVzZXJzUmVwb3NpdG9yeSxcblxuXHRcdEBJbmplY3QoREkudXNlclByb2ZpbGVzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIHVzZXJQcm9maWxlc1JlcG9zaXRvcnk6IFVzZXJQcm9maWxlc1JlcG9zaXRvcnksXG5cblx0XHRASW5qZWN0KERJLmRyaXZlRmlsZXNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgZHJpdmVGaWxlc1JlcG9zaXRvcnk6IERyaXZlRmlsZXNSZXBvc2l0b3J5LFxuXG5cdFx0QEluamVjdChESS5wYWdlc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSBwYWdlc1JlcG9zaXRvcnk6IFBhZ2VzUmVwb3NpdG9yeSxcblxuXHRcdHByaXZhdGUgdXNlckVudGl0eVNlcnZpY2U6IFVzZXJFbnRpdHlTZXJ2aWNlLFxuXHRcdHByaXZhdGUgZHJpdmVGaWxlRW50aXR5U2VydmljZTogRHJpdmVGaWxlRW50aXR5U2VydmljZSxcblx0XHRwcml2YXRlIGdsb2JhbEV2ZW50U2VydmljZTogR2xvYmFsRXZlbnRTZXJ2aWNlLFxuXHRcdHByaXZhdGUgdXNlckZvbGxvd2luZ1NlcnZpY2U6IFVzZXJGb2xsb3dpbmdTZXJ2aWNlLFxuXHRcdHByaXZhdGUgYWNjb3VudFVwZGF0ZVNlcnZpY2U6IEFjY291bnRVcGRhdGVTZXJ2aWNlLFxuXHRcdHByaXZhdGUgcmVtb3RlVXNlclJlc29sdmVTZXJ2aWNlOiBSZW1vdGVVc2VyUmVzb2x2ZVNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBhcGlMb2dnZXJTZXJ2aWNlOiBBcGlMb2dnZXJTZXJ2aWNlLFxuXHRcdHByaXZhdGUgaGFzaHRhZ1NlcnZpY2U6IEhhc2h0YWdTZXJ2aWNlLFxuXHRcdHByaXZhdGUgcm9sZVNlcnZpY2U6IFJvbGVTZXJ2aWNlLFxuXHRcdHByaXZhdGUgY2FjaGVTZXJ2aWNlOiBDYWNoZVNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBodHRwUmVxdWVzdFNlcnZpY2U6IEh0dHBSZXF1ZXN0U2VydmljZSxcblx0XHRwcml2YXRlIGF2YXRhckRlY29yYXRpb25TZXJ2aWNlOiBBdmF0YXJEZWNvcmF0aW9uU2VydmljZSxcblx0XHRwcml2YXRlIHV0aWxpdHlTZXJ2aWNlOiBVdGlsaXR5U2VydmljZSxcblx0KSB7XG5cdFx0c3VwZXIobWV0YSwgcGFyYW1EZWYsIGFzeW5jIChwcywgX3VzZXIsIHRva2VuKSA9PiB7XG5cdFx0XHRjb25zdCB1c2VyID0gYXdhaXQgdGhpcy51c2Vyc1JlcG9zaXRvcnkuZmluZE9uZUJ5T3JGYWlsKHsgaWQ6IF91c2VyLmlkIH0pIGFzIE1pTG9jYWxVc2VyO1xuXHRcdFx0Y29uc3QgaXNTZWN1cmUgPSB0b2tlbiA9PSBudWxsO1xuXG5cdFx0XHRjb25zdCB1cGRhdGVzID0ge30gYXMgUGFydGlhbDxNaVVzZXI+O1xuXHRcdFx0Y29uc3QgcHJvZmlsZVVwZGF0ZXMgPSB7fSBhcyBQYXJ0aWFsPE1pVXNlclByb2ZpbGU+O1xuXG5cdFx0XHRjb25zdCBwcm9maWxlID0gYXdhaXQgdGhpcy51c2VyUHJvZmlsZXNSZXBvc2l0b3J5LmZpbmRPbmVCeU9yRmFpbCh7IHVzZXJJZDogdXNlci5pZCB9KTtcblx0XHRcdGxldCBwb2xpY2llczogUm9sZVBvbGljaWVzIHwgbnVsbCA9IG51bGw7XG5cblx0XHRcdGlmIChwcy5uYW1lICE9PSB1bmRlZmluZWQpIHtcblx0XHRcdFx0aWYgKHBzLm5hbWUgPT09IG51bGwpIHtcblx0XHRcdFx0XHR1cGRhdGVzLm5hbWUgPSBudWxsO1xuXHRcdFx0XHR9IGVsc2Uge1xuXHRcdFx0XHRcdGNvbnN0IHRyaW1tZWROYW1lID0gcHMubmFtZS50cmltKCk7XG5cdFx0XHRcdFx0dXBkYXRlcy5uYW1lID0gdHJpbW1lZE5hbWUgPT09ICcnID8gbnVsbCA6IHRyaW1tZWROYW1lO1xuXHRcdFx0XHR9XG5cdFx0XHR9XG5cdFx0XHRpZiAocHMuZGVzY3JpcHRpb24gIT09IHVuZGVmaW5lZCkgcHJvZmlsZVVwZGF0ZXMuZGVzY3JpcHRpb24gPSBwcy5kZXNjcmlwdGlvbjtcblx0XHRcdGlmIChwcy5mb2xsb3dlZE1lc3NhZ2UgIT09IHVuZGVmaW5lZCkgcHJvZmlsZVVwZGF0ZXMuZm9sbG93ZWRNZXNzYWdlID0gcHMuZm9sbG93ZWRNZXNzYWdlO1xuXHRcdFx0aWYgKHBzLmxhbmcgIT09IHVuZGVmaW5lZCkgcHJvZmlsZVVwZGF0ZXMubGFuZyA9IHBzLmxhbmc7XG5cdFx0XHRpZiAocHMubG9jYXRpb24gIT09IHVuZGVmaW5lZCkgcHJvZmlsZVVwZGF0ZXMubG9jYXRpb24gPSBwcy5sb2NhdGlvbjtcblx0XHRcdGlmIChwcy5iaXJ0aGRheSAhPT0gdW5kZWZpbmVkKSBwcm9maWxlVXBkYXRlcy5iaXJ0aGRheSA9IHBzLmJpcnRoZGF5O1xuXHRcdFx0aWYgKHBzLmZvbGxvd2luZ1Zpc2liaWxpdHkgIT09IHVuZGVmaW5lZCkgcHJvZmlsZVVwZGF0ZXMuZm9sbG93aW5nVmlzaWJpbGl0eSA9IHBzLmZvbGxvd2luZ1Zpc2liaWxpdHk7XG5cdFx0XHRpZiAocHMuZm9sbG93ZXJzVmlzaWJpbGl0eSAhPT0gdW5kZWZpbmVkKSBwcm9maWxlVXBkYXRlcy5mb2xsb3dlcnNWaXNpYmlsaXR5ID0gcHMuZm9sbG93ZXJzVmlzaWJpbGl0eTtcblx0XHRcdGlmIChwcy5jaGF0U2NvcGUgIT09IHVuZGVmaW5lZCkgdXBkYXRlcy5jaGF0U2NvcGUgPSBwcy5jaGF0U2NvcGU7XG5cblx0XHRcdGZ1bmN0aW9uIGNoZWNrTXV0ZVdvcmRDb3VudChtdXRlZFdvcmRzOiAoc3RyaW5nW10gfCBzdHJpbmcpW10sIGxpbWl0OiBudW1iZXIpIHtcblx0XHRcdFx0Y29uc3QgY291bnQgPSAoYXJyOiAoc3RyaW5nW10gfCBzdHJpbmcpW10pID0+IHtcblx0XHRcdFx0XHRsZXQgbGVuZ3RoID0gMDtcblx0XHRcdFx0XHRmb3IgKGNvbnN0IGl0ZW0gb2YgYXJyKSB7XG5cdFx0XHRcdFx0XHRpZiAodHlwZW9mIGl0ZW0gPT09ICdzdHJpbmcnKSB7XG5cdFx0XHRcdFx0XHRcdGxlbmd0aCArPSBpdGVtLmxlbmd0aDtcblx0XHRcdFx0XHRcdH0gZWxzZSBpZiAoQXJyYXkuaXNBcnJheShpdGVtKSkge1xuXHRcdFx0XHRcdFx0XHRmb3IgKGNvbnN0IHN1Ykl0ZW0gb2YgaXRlbSkge1xuXHRcdFx0XHRcdFx0XHRcdGxlbmd0aCArPSBzdWJJdGVtLmxlbmd0aDtcblx0XHRcdFx0XHRcdFx0fVxuXHRcdFx0XHRcdFx0fVxuXHRcdFx0XHRcdH1cblx0XHRcdFx0XHRyZXR1cm4gbGVuZ3RoO1xuXHRcdFx0XHR9O1xuXHRcdFx0XHRjb25zdCBsZW5ndGggPSBjb3VudChtdXRlZFdvcmRzKTtcblx0XHRcdFx0aWYgKGxlbmd0aCA+IGxpbWl0KSB7XG5cdFx0XHRcdFx0dGhyb3cgbmV3IEFwaUVycm9yKG1ldGEuZXJyb3JzLnRvb01hbnlNdXRlZFdvcmRzKTtcblx0XHRcdFx0fVxuXHRcdFx0fVxuXG5cdFx0XHRmdW5jdGlvbiB2YWxpZGF0ZU11dGVXb3JkUmVnZXgobXV0ZWRXb3JkczogKHN0cmluZ1tdIHwgc3RyaW5nKVtdKSB7XG5cdFx0XHRcdGZvciAoY29uc3QgbXV0ZWRXb3JkIG9mIG11dGVkV29yZHMpIHtcblx0XHRcdFx0XHRpZiAodHlwZW9mIG11dGVkV29yZCAhPT0gJ3N0cmluZycpIGNvbnRpbnVlO1xuXG5cdFx0XHRcdFx0Y29uc3QgcmVnZXhwID0gbXV0ZWRXb3JkLm1hdGNoKC9eXFwvKC4rKVxcLyguKikkLyk7XG5cdFx0XHRcdFx0aWYgKCFyZWdleHApIHRocm93IG5ldyBBcGlFcnJvcihtZXRhLmVycm9ycy5pbnZhbGlkUmVnZXhwKTtcblxuXHRcdFx0XHRcdHRyeSB7XG5cdFx0XHRcdFx0XHRuZXcgUkUyKHJlZ2V4cFsxXSwgcmVnZXhwWzJdKTtcblx0XHRcdFx0XHR9IGNhdGNoIChfKSB7XG5cdFx0XHRcdFx0XHR0aHJvdyBuZXcgQXBpRXJyb3IobWV0YS5lcnJvcnMuaW52YWxpZFJlZ2V4cCk7XG5cdFx0XHRcdFx0fVxuXHRcdFx0XHR9XG5cdFx0XHR9XG5cblx0XHRcdGlmIChwcy5tdXRlZFdvcmRzICE9PSB1bmRlZmluZWQpIHtcblx0XHRcdFx0cG9saWNpZXMgPz89IGF3YWl0IHRoaXMucm9sZVNlcnZpY2UuZ2V0VXNlclBvbGljaWVzKHVzZXIuaWQpO1xuXHRcdFx0XHRjaGVja011dGVXb3JkQ291bnQocHMubXV0ZWRXb3JkcywgcG9saWNpZXMud29yZE11dGVMaW1pdCk7XG5cdFx0XHRcdHZhbGlkYXRlTXV0ZVdvcmRSZWdleChwcy5tdXRlZFdvcmRzKTtcblxuXHRcdFx0XHRwcm9maWxlVXBkYXRlcy5tdXRlZFdvcmRzID0gcHMubXV0ZWRXb3Jkcztcblx0XHRcdFx0cHJvZmlsZVVwZGF0ZXMuZW5hYmxlV29yZE11dGUgPSBwcy5tdXRlZFdvcmRzLmxlbmd0aCA+IDA7XG5cdFx0XHR9XG5cdFx0XHRpZiAocHMuaGFyZE11dGVkV29yZHMgIT09IHVuZGVmaW5lZCkge1xuXHRcdFx0XHRwb2xpY2llcyA/Pz0gYXdhaXQgdGhpcy5yb2xlU2VydmljZS5nZXRVc2VyUG9saWNpZXModXNlci5pZCk7XG5cdFx0XHRcdGNoZWNrTXV0ZVdvcmRDb3VudChwcy5oYXJkTXV0ZWRXb3JkcywgcG9saWNpZXMud29yZE11dGVMaW1pdCk7XG5cdFx0XHRcdHZhbGlkYXRlTXV0ZVdvcmRSZWdleChwcy5oYXJkTXV0ZWRXb3Jkcyk7XG5cdFx0XHRcdHByb2ZpbGVVcGRhdGVzLmhhcmRNdXRlZFdvcmRzID0gcHMuaGFyZE11dGVkV29yZHM7XG5cdFx0XHR9XG5cdFx0XHRpZiAocHMubXV0ZWRJbnN0YW5jZXMgIT09IHVuZGVmaW5lZCkgcHJvZmlsZVVwZGF0ZXMubXV0ZWRJbnN0YW5jZXMgPSBwcy5tdXRlZEluc3RhbmNlcztcblx0XHRcdGlmIChwcy5ub3RpZmljYXRpb25SZWNpZXZlQ29uZmlnICE9PSB1bmRlZmluZWQpIHByb2ZpbGVVcGRhdGVzLm5vdGlmaWNhdGlvblJlY2lldmVDb25maWcgPSBwcy5ub3RpZmljYXRpb25SZWNpZXZlQ29uZmlnO1xuXHRcdFx0aWYgKHR5cGVvZiBwcy5pc0xvY2tlZCA9PT0gJ2Jvb2xlYW4nKSB1cGRhdGVzLmlzTG9ja2VkID0gcHMuaXNMb2NrZWQ7XG5cdFx0XHRpZiAodHlwZW9mIHBzLmlzRXhwbG9yYWJsZSA9PT0gJ2Jvb2xlYW4nKSB1cGRhdGVzLmlzRXhwbG9yYWJsZSA9IHBzLmlzRXhwbG9yYWJsZTtcblx0XHRcdGlmICh0eXBlb2YgcHMuaGlkZU9ubGluZVN0YXR1cyA9PT0gJ2Jvb2xlYW4nKSB1cGRhdGVzLmhpZGVPbmxpbmVTdGF0dXMgPSBwcy5oaWRlT25saW5lU3RhdHVzO1xuXHRcdFx0aWYgKHR5cGVvZiBwcy5wdWJsaWNSZWFjdGlvbnMgPT09ICdib29sZWFuJykgcHJvZmlsZVVwZGF0ZXMucHVibGljUmVhY3Rpb25zID0gcHMucHVibGljUmVhY3Rpb25zO1xuXHRcdFx0aWYgKHR5cGVvZiBwcy5pc0JvdCA9PT0gJ2Jvb2xlYW4nKSB1cGRhdGVzLmlzQm90ID0gcHMuaXNCb3Q7XG5cdFx0XHRpZiAodHlwZW9mIHBzLmNhcmVmdWxCb3QgPT09ICdib29sZWFuJykgcHJvZmlsZVVwZGF0ZXMuY2FyZWZ1bEJvdCA9IHBzLmNhcmVmdWxCb3Q7XG5cdFx0XHRpZiAodHlwZW9mIHBzLmF1dG9BY2NlcHRGb2xsb3dlZCA9PT0gJ2Jvb2xlYW4nKSBwcm9maWxlVXBkYXRlcy5hdXRvQWNjZXB0Rm9sbG93ZWQgPSBwcy5hdXRvQWNjZXB0Rm9sbG93ZWQ7XG5cdFx0XHRpZiAodHlwZW9mIHBzLm5vQ3Jhd2xlID09PSAnYm9vbGVhbicpIHByb2ZpbGVVcGRhdGVzLm5vQ3Jhd2xlID0gcHMubm9DcmF3bGU7XG5cdFx0XHRpZiAodHlwZW9mIHBzLnByZXZlbnRBaUxlYXJuaW5nID09PSAnYm9vbGVhbicpIHByb2ZpbGVVcGRhdGVzLnByZXZlbnRBaUxlYXJuaW5nID0gcHMucHJldmVudEFpTGVhcm5pbmc7XG5cdFx0XHRpZiAodHlwZW9mIHBzLnJlcXVpcmVTaWduaW5Ub1ZpZXdDb250ZW50cyA9PT0gJ2Jvb2xlYW4nKSB1cGRhdGVzLnJlcXVpcmVTaWduaW5Ub1ZpZXdDb250ZW50cyA9IHBzLnJlcXVpcmVTaWduaW5Ub1ZpZXdDb250ZW50cztcblx0XHRcdGlmICgodHlwZW9mIHBzLm1ha2VOb3Rlc0ZvbGxvd2Vyc09ubHlCZWZvcmUgPT09ICdudW1iZXInKSB8fCAocHMubWFrZU5vdGVzRm9sbG93ZXJzT25seUJlZm9yZSA9PT0gbnVsbCkpIHVwZGF0ZXMubWFrZU5vdGVzRm9sbG93ZXJzT25seUJlZm9yZSA9IHBzLm1ha2VOb3Rlc0ZvbGxvd2Vyc09ubHlCZWZvcmU7XG5cdFx0XHRpZiAoKHR5cGVvZiBwcy5tYWtlTm90ZXNIaWRkZW5CZWZvcmUgPT09ICdudW1iZXInKSB8fCAocHMubWFrZU5vdGVzSGlkZGVuQmVmb3JlID09PSBudWxsKSkgdXBkYXRlcy5tYWtlTm90ZXNIaWRkZW5CZWZvcmUgPSBwcy5tYWtlTm90ZXNIaWRkZW5CZWZvcmU7XG5cdFx0XHRpZiAodHlwZW9mIHBzLmlzQ2F0ID09PSAnYm9vbGVhbicpIHVwZGF0ZXMuaXNDYXQgPSBwcy5pc0NhdDtcblx0XHRcdGlmICh0eXBlb2YgcHMuaW5qZWN0RmVhdHVyZWROb3RlID09PSAnYm9vbGVhbicpIHByb2ZpbGVVcGRhdGVzLmluamVjdEZlYXR1cmVkTm90ZSA9IHBzLmluamVjdEZlYXR1cmVkTm90ZTtcblx0XHRcdGlmICh0eXBlb2YgcHMucmVjZWl2ZUFubm91bmNlbWVudEVtYWlsID09PSAnYm9vbGVhbicpIHByb2ZpbGVVcGRhdGVzLnJlY2VpdmVBbm5vdW5jZW1lbnRFbWFpbCA9IHBzLnJlY2VpdmVBbm5vdW5jZW1lbnRFbWFpbDtcblx0XHRcdGlmICh0eXBlb2YgcHMuYWx3YXlzTWFya05zZncgPT09ICdib29sZWFuJykge1xuXHRcdFx0XHRwb2xpY2llcyA/Pz0gYXdhaXQgdGhpcy5yb2xlU2VydmljZS5nZXRVc2VyUG9saWNpZXModXNlci5pZCk7XG5cdFx0XHRcdGlmIChwb2xpY2llcy5hbHdheXNNYXJrTnNmdykgdGhyb3cgbmV3IEFwaUVycm9yKG1ldGEuZXJyb3JzLnJlc3RyaWN0ZWRCeVJvbGUpO1xuXHRcdFx0XHRwcm9maWxlVXBkYXRlcy5hbHdheXNNYXJrTnNmdyA9IHBzLmFsd2F5c01hcmtOc2Z3O1xuXHRcdFx0fVxuXHRcdFx0aWYgKHR5cGVvZiBwcy5hdXRvU2Vuc2l0aXZlID09PSAnYm9vbGVhbicpIHByb2ZpbGVVcGRhdGVzLmF1dG9TZW5zaXRpdmUgPSBwcy5hdXRvU2Vuc2l0aXZlO1xuXHRcdFx0aWYgKHBzLmVtYWlsTm90aWZpY2F0aW9uVHlwZXMgIT09IHVuZGVmaW5lZCkgcHJvZmlsZVVwZGF0ZXMuZW1haWxOb3RpZmljYXRpb25UeXBlcyA9IHBzLmVtYWlsTm90aWZpY2F0aW9uVHlwZXM7XG5cblx0XHRcdGlmIChwcy5hdmF0YXJJZCkge1xuXHRcdFx0XHRwb2xpY2llcyA/Pz0gYXdhaXQgdGhpcy5yb2xlU2VydmljZS5nZXRVc2VyUG9saWNpZXModXNlci5pZCk7XG5cdFx0XHRcdGlmICghcG9saWNpZXMuY2FuVXBkYXRlQmlvTWVkaWEpIHRocm93IG5ldyBBcGlFcnJvcihtZXRhLmVycm9ycy5yZXN0cmljdGVkQnlSb2xlKTtcblxuXHRcdFx0XHRjb25zdCBhdmF0YXIgPSBhd2FpdCB0aGlzLmRyaXZlRmlsZXNSZXBvc2l0b3J5LmZpbmRPbmVCeSh7IGlkOiBwcy5hdmF0YXJJZCB9KTtcblxuXHRcdFx0XHRpZiAoYXZhdGFyID09IG51bGwgfHwgYXZhdGFyLnVzZXJJZCAhPT0gdXNlci5pZCkgdGhyb3cgbmV3IEFwaUVycm9yKG1ldGEuZXJyb3JzLm5vU3VjaEF2YXRhcik7XG5cdFx0XHRcdGlmICghYXZhdGFyLnR5cGUuc3RhcnRzV2l0aCgnaW1hZ2UvJykpIHRocm93IG5ldyBBcGlFcnJvcihtZXRhLmVycm9ycy5hdmF0YXJOb3RBbkltYWdlKTtcblxuXHRcdFx0XHR1cGRhdGVzLmF2YXRhcklkID0gYXZhdGFyLmlkO1xuXHRcdFx0XHR1cGRhdGVzLmF2YXRhclVybCA9IHRoaXMuZHJpdmVGaWxlRW50aXR5U2VydmljZS5nZXRQdWJsaWNVcmwoYXZhdGFyLCAnYXZhdGFyJyk7XG5cdFx0XHRcdHVwZGF0ZXMuYXZhdGFyQmx1cmhhc2ggPSBhdmF0YXIuYmx1cmhhc2g7XG5cdFx0XHR9IGVsc2UgaWYgKHBzLmF2YXRhcklkID09PSBudWxsKSB7XG5cdFx0XHRcdHVwZGF0ZXMuYXZhdGFySWQgPSBudWxsO1xuXHRcdFx0XHR1cGRhdGVzLmF2YXRhclVybCA9IG51bGw7XG5cdFx0XHRcdHVwZGF0ZXMuYXZhdGFyQmx1cmhhc2ggPSBudWxsO1xuXHRcdFx0fVxuXG5cdFx0XHRpZiAocHMuYmFubmVySWQpIHtcblx0XHRcdFx0cG9saWNpZXMgPz89IGF3YWl0IHRoaXMucm9sZVNlcnZpY2UuZ2V0VXNlclBvbGljaWVzKHVzZXIuaWQpO1xuXHRcdFx0XHRpZiAoIXBvbGljaWVzLmNhblVwZGF0ZUJpb01lZGlhKSB0aHJvdyBuZXcgQXBpRXJyb3IobWV0YS5lcnJvcnMucmVzdHJpY3RlZEJ5Um9sZSk7XG5cblx0XHRcdFx0Y29uc3QgYmFubmVyID0gYXdhaXQgdGhpcy5kcml2ZUZpbGVzUmVwb3NpdG9yeS5maW5kT25lQnkoeyBpZDogcHMuYmFubmVySWQgfSk7XG5cblx0XHRcdFx0aWYgKGJhbm5lciA9PSBudWxsIHx8IGJhbm5lci51c2VySWQgIT09IHVzZXIuaWQpIHRocm93IG5ldyBBcGlFcnJvcihtZXRhLmVycm9ycy5ub1N1Y2hCYW5uZXIpO1xuXHRcdFx0XHRpZiAoIWJhbm5lci50eXBlLnN0YXJ0c1dpdGgoJ2ltYWdlLycpKSB0aHJvdyBuZXcgQXBpRXJyb3IobWV0YS5lcnJvcnMuYmFubmVyTm90QW5JbWFnZSk7XG5cblx0XHRcdFx0dXBkYXRlcy5iYW5uZXJJZCA9IGJhbm5lci5pZDtcblx0XHRcdFx0dXBkYXRlcy5iYW5uZXJVcmwgPSB0aGlzLmRyaXZlRmlsZUVudGl0eVNlcnZpY2UuZ2V0UHVibGljVXJsKGJhbm5lcik7XG5cdFx0XHRcdHVwZGF0ZXMuYmFubmVyQmx1cmhhc2ggPSBiYW5uZXIuYmx1cmhhc2g7XG5cdFx0XHR9IGVsc2UgaWYgKHBzLmJhbm5lcklkID09PSBudWxsKSB7XG5cdFx0XHRcdHVwZGF0ZXMuYmFubmVySWQgPSBudWxsO1xuXHRcdFx0XHR1cGRhdGVzLmJhbm5lclVybCA9IG51bGw7XG5cdFx0XHRcdHVwZGF0ZXMuYmFubmVyQmx1cmhhc2ggPSBudWxsO1xuXHRcdFx0fVxuXG5cdFx0XHRpZiAocHMuYXZhdGFyRGVjb3JhdGlvbnMpIHtcblx0XHRcdFx0cG9saWNpZXMgPz89IGF3YWl0IHRoaXMucm9sZVNlcnZpY2UuZ2V0VXNlclBvbGljaWVzKHVzZXIuaWQpO1xuXHRcdFx0XHRjb25zdCBkZWNvcmF0aW9ucyA9IGF3YWl0IHRoaXMuYXZhdGFyRGVjb3JhdGlvblNlcnZpY2UuZ2V0QWxsKHRydWUpO1xuXHRcdFx0XHRjb25zdCBteVJvbGVzID0gYXdhaXQgdGhpcy5yb2xlU2VydmljZS5nZXRVc2VyUm9sZXModXNlci5pZCk7XG5cdFx0XHRcdGNvbnN0IGFsbFJvbGVzID0gYXdhaXQgdGhpcy5yb2xlU2VydmljZS5nZXRSb2xlcygpO1xuXHRcdFx0XHRjb25zdCBkZWNvcmF0aW9uSWRzID0gZGVjb3JhdGlvbnNcblx0XHRcdFx0XHQuZmlsdGVyKGQgPT4gZC5yb2xlSWRzVGhhdENhbkJlVXNlZFRoaXNEZWNvcmF0aW9uLmZpbHRlcihyb2xlSWQgPT4gYWxsUm9sZXMuc29tZShyID0+IHIuaWQgPT09IHJvbGVJZCkpLmxlbmd0aCA9PT0gMCB8fCBteVJvbGVzLnNvbWUociA9PiBkLnJvbGVJZHNUaGF0Q2FuQmVVc2VkVGhpc0RlY29yYXRpb24uaW5jbHVkZXMoci5pZCkpKVxuXHRcdFx0XHRcdC5tYXAoZCA9PiBkLmlkKTtcblxuXHRcdFx0XHRpZiAocHMuYXZhdGFyRGVjb3JhdGlvbnMubGVuZ3RoID4gcG9saWNpZXMuYXZhdGFyRGVjb3JhdGlvbkxpbWl0KSB0aHJvdyBuZXcgQXBpRXJyb3IobWV0YS5lcnJvcnMucmVzdHJpY3RlZEJ5Um9sZSk7XG5cblx0XHRcdFx0dXBkYXRlcy5hdmF0YXJEZWNvcmF0aW9ucyA9IHBzLmF2YXRhckRlY29yYXRpb25zLmZpbHRlcihkID0+IGRlY29yYXRpb25JZHMuaW5jbHVkZXMoZC5pZCkpLm1hcChkID0+ICh7XG5cdFx0XHRcdFx0aWQ6IGQuaWQsXG5cdFx0XHRcdFx0YW5nbGU6IGQuYW5nbGUgPz8gMCxcblx0XHRcdFx0XHRmbGlwSDogZC5mbGlwSCA/PyBmYWxzZSxcblx0XHRcdFx0XHRvZmZzZXRYOiBkLm9mZnNldFggPz8gMCxcblx0XHRcdFx0XHRvZmZzZXRZOiBkLm9mZnNldFkgPz8gMCxcblx0XHRcdFx0fSkpO1xuXHRcdFx0fVxuXG5cdFx0XHRpZiAocHMucGlubmVkUGFnZUlkKSB7XG5cdFx0XHRcdGNvbnN0IHBhZ2UgPSBhd2FpdCB0aGlzLnBhZ2VzUmVwb3NpdG9yeS5maW5kT25lQnkoeyBpZDogcHMucGlubmVkUGFnZUlkIH0pO1xuXG5cdFx0XHRcdGlmIChwYWdlID09IG51bGwgfHwgcGFnZS51c2VySWQgIT09IHVzZXIuaWQpIHRocm93IG5ldyBBcGlFcnJvcihtZXRhLmVycm9ycy5ub1N1Y2hQYWdlKTtcblxuXHRcdFx0XHRwcm9maWxlVXBkYXRlcy5waW5uZWRQYWdlSWQgPSBwYWdlLmlkO1xuXHRcdFx0fSBlbHNlIGlmIChwcy5waW5uZWRQYWdlSWQgPT09IG51bGwpIHtcblx0XHRcdFx0cHJvZmlsZVVwZGF0ZXMucGlubmVkUGFnZUlkID0gbnVsbDtcblx0XHRcdH1cblxuXHRcdFx0aWYgKHBzLmZpZWxkcykge1xuXHRcdFx0XHRwcm9maWxlVXBkYXRlcy5maWVsZHMgPSBwcy5maWVsZHNcblx0XHRcdFx0XHQuZmlsdGVyKHggPT4gdHlwZW9mIHgubmFtZSA9PT0gJ3N0cmluZycgJiYgeC5uYW1lLnRyaW0oKSAhPT0gJycgJiYgdHlwZW9mIHgudmFsdWUgPT09ICdzdHJpbmcnICYmIHgudmFsdWUudHJpbSgpICE9PSAnJylcblx0XHRcdFx0XHQubWFwKHggPT4ge1xuXHRcdFx0XHRcdFx0cmV0dXJuIHsgbmFtZTogeC5uYW1lLnRyaW0oKSwgdmFsdWU6IHgudmFsdWUudHJpbSgpIH07XG5cdFx0XHRcdFx0fSk7XG5cdFx0XHR9XG5cblx0XHRcdGlmIChwcy5hbHNvS25vd25Bcykge1xuXHRcdFx0XHRpZiAoX3VzZXIubW92ZWRUb1VyaSkge1xuXHRcdFx0XHRcdHRocm93IG5ldyBBcGlFcnJvcih7XG5cdFx0XHRcdFx0XHRtZXNzYWdlOiAnWW91IGhhdmUgbW92ZWQgeW91ciBhY2NvdW50LicsXG5cdFx0XHRcdFx0XHRjb2RlOiAnWU9VUl9BQ0NPVU5UX01PVkVEJyxcblx0XHRcdFx0XHRcdGlkOiAnNTZmMjBlYzktZmQwNi00ZmE1LTg0MWItZWRkNmQ3ZDRmYTMxJyxcblx0XHRcdFx0XHRcdGh0dHBTdGF0dXNDb2RlOiA0MDMsXG5cdFx0XHRcdFx0fSk7XG5cdFx0XHRcdH1cblxuXHRcdFx0XHQvLyBQYXJzZSB1c2VyJ3MgaW5wdXQgaW50byB0aGUgb2xkIGFjY291bnRcblx0XHRcdFx0Y29uc3QgbmV3QWxzb0tub3duQXMgPSBuZXcgU2V0PHN0cmluZz4oKTtcblx0XHRcdFx0Zm9yIChjb25zdCBsaW5lIG9mIHBzLmFsc29Lbm93bkFzKSB7XG5cdFx0XHRcdFx0aWYgKCFsaW5lKSB0aHJvdyBuZXcgQXBpRXJyb3IobWV0YS5lcnJvcnMubm9TdWNoVXNlcik7XG5cdFx0XHRcdFx0Y29uc3QgeyB1c2VybmFtZSwgaG9zdCB9ID0gQWNjdC5wYXJzZShsaW5lKTtcblxuXHRcdFx0XHRcdC8vIFJldHJpZXZlIHRoZSBvbGQgYWNjb3VudFxuXHRcdFx0XHRcdGNvbnN0IGtub3duQXMgPSBhd2FpdCB0aGlzLnJlbW90ZVVzZXJSZXNvbHZlU2VydmljZS5yZXNvbHZlVXNlcih1c2VybmFtZSwgaG9zdCkuY2F0Y2goKGUpID0+IHtcblx0XHRcdFx0XHRcdHRoaXMuYXBpTG9nZ2VyU2VydmljZS5sb2dnZXIud2FybihgZmFpbGVkIHRvIHJlc29sdmUgZHN0aW5hdGlvbiB1c2VyOiAke2V9YCk7XG5cdFx0XHRcdFx0XHR0aHJvdyBuZXcgQXBpRXJyb3IobWV0YS5lcnJvcnMubm9TdWNoVXNlcik7XG5cdFx0XHRcdFx0fSk7XG5cdFx0XHRcdFx0aWYgKGtub3duQXMuaWQgPT09IF91c2VyLmlkKSB0aHJvdyBuZXcgQXBpRXJyb3IobWV0YS5lcnJvcnMuZm9yYmlkZGVuVG9TZXRZb3Vyc2VsZik7XG5cblx0XHRcdFx0XHRjb25zdCB0b1VybCA9IHRoaXMudXNlckVudGl0eVNlcnZpY2UuZ2V0VXNlclVyaShrbm93bkFzKTtcblx0XHRcdFx0XHRpZiAoIXRvVXJsKSB0aHJvdyBuZXcgQXBpRXJyb3IobWV0YS5lcnJvcnMudXJpTnVsbCk7XG5cblx0XHRcdFx0XHRuZXdBbHNvS25vd25Bcy5hZGQodG9VcmwpO1xuXHRcdFx0XHR9XG5cblx0XHRcdFx0dXBkYXRlcy5hbHNvS25vd25BcyA9IG5ld0Fsc29Lbm93bkFzLnNpemUgPiAwID8gQXJyYXkuZnJvbShuZXdBbHNvS25vd25BcykgOiBudWxsO1xuXHRcdFx0fVxuXG5cdFx0XHQvLyNyZWdpb24gZW1vamlzL3RhZ3NcblxuXHRcdFx0bGV0IGVtb2ppcyA9IFtdIGFzIHN0cmluZ1tdO1xuXHRcdFx0bGV0IHRhZ3MgPSBbXSBhcyBzdHJpbmdbXTtcblxuXHRcdFx0Y29uc3QgbmV3TmFtZSA9IHVwZGF0ZXMubmFtZSA9PT0gdW5kZWZpbmVkID8gdXNlci5uYW1lIDogdXBkYXRlcy5uYW1lO1xuXHRcdFx0Y29uc3QgbmV3RGVzY3JpcHRpb24gPSBwcm9maWxlVXBkYXRlcy5kZXNjcmlwdGlvbiA9PT0gdW5kZWZpbmVkID8gcHJvZmlsZS5kZXNjcmlwdGlvbiA6IHByb2ZpbGVVcGRhdGVzLmRlc2NyaXB0aW9uO1xuXHRcdFx0Y29uc3QgbmV3RmllbGRzID0gcHJvZmlsZVVwZGF0ZXMuZmllbGRzID09PSB1bmRlZmluZWQgPyBwcm9maWxlLmZpZWxkcyA6IHByb2ZpbGVVcGRhdGVzLmZpZWxkcztcblx0XHRcdGNvbnN0IG5ld0ZvbGxvd2VkTWVzc2FnZSA9IHByb2ZpbGVVcGRhdGVzLmZvbGxvd2VkTWVzc2FnZSA9PT0gdW5kZWZpbmVkID8gcHJvZmlsZS5mb2xsb3dlZE1lc3NhZ2UgOiBwcm9maWxlVXBkYXRlcy5mb2xsb3dlZE1lc3NhZ2U7XG5cblx0XHRcdGlmIChuZXdOYW1lICE9IG51bGwpIHtcblx0XHRcdFx0bGV0IGhhc1Byb2hpYml0ZWRXb3JkcyA9IGZhbHNlO1xuXHRcdFx0XHRpZiAoIWF3YWl0IHRoaXMucm9sZVNlcnZpY2UuaXNNb2RlcmF0b3IodXNlcikpIHtcblx0XHRcdFx0XHRoYXNQcm9oaWJpdGVkV29yZHMgPSB0aGlzLnV0aWxpdHlTZXJ2aWNlLmlzS2V5V29yZEluY2x1ZGVkKG5ld05hbWUsIHRoaXMuaW5zdGFuY2VNZXRhLnByb2hpYml0ZWRXb3Jkc0Zvck5hbWVPZlVzZXIpO1xuXHRcdFx0XHR9XG5cdFx0XHRcdGlmIChoYXNQcm9oaWJpdGVkV29yZHMpIHtcblx0XHRcdFx0XHR0aHJvdyBuZXcgQXBpRXJyb3IobWV0YS5lcnJvcnMubmFtZUNvbnRhaW5zUHJvaGliaXRlZFdvcmRzKTtcblx0XHRcdFx0fVxuXG5cdFx0XHRcdGNvbnN0IHRva2VucyA9IG1mbS5wYXJzZVNpbXBsZShuZXdOYW1lKTtcblx0XHRcdFx0ZW1vamlzID0gZW1vamlzLmNvbmNhdChleHRyYWN0Q3VzdG9tRW1vamlzRnJvbU1mbSh0b2tlbnMpKTtcblx0XHRcdH1cblxuXHRcdFx0aWYgKG5ld0Rlc2NyaXB0aW9uICE9IG51bGwpIHtcblx0XHRcdFx0Y29uc3QgdG9rZW5zID0gbWZtLnBhcnNlKG5ld0Rlc2NyaXB0aW9uKTtcblx0XHRcdFx0ZW1vamlzID0gZW1vamlzLmNvbmNhdChleHRyYWN0Q3VzdG9tRW1vamlzRnJvbU1mbSh0b2tlbnMpKTtcblx0XHRcdFx0dGFncyA9IGV4dHJhY3RIYXNodGFncyh0b2tlbnMpLm1hcCh0YWcgPT4gbm9ybWFsaXplRm9yU2VhcmNoKHRhZykpLnNwbGljZSgwLCAzMik7XG5cdFx0XHR9XG5cblx0XHRcdGZvciAoY29uc3QgZmllbGQgb2YgbmV3RmllbGRzKSB7XG5cdFx0XHRcdGNvbnN0IG5hbWVUb2tlbnMgPSBtZm0ucGFyc2VTaW1wbGUoZmllbGQubmFtZSk7XG5cdFx0XHRcdGNvbnN0IHZhbHVlVG9rZW5zID0gbWZtLnBhcnNlU2ltcGxlKGZpZWxkLnZhbHVlKTtcblx0XHRcdFx0ZW1vamlzID0gZW1vamlzLmNvbmNhdChbXG5cdFx0XHRcdFx0Li4uZXh0cmFjdEN1c3RvbUVtb2ppc0Zyb21NZm0obmFtZVRva2VucyksXG5cdFx0XHRcdFx0Li4uZXh0cmFjdEN1c3RvbUVtb2ppc0Zyb21NZm0odmFsdWVUb2tlbnMpLFxuXHRcdFx0XHRdKTtcblx0XHRcdH1cblxuXHRcdFx0aWYgKG5ld0ZvbGxvd2VkTWVzc2FnZSAhPSBudWxsKSB7XG5cdFx0XHRcdGNvbnN0IHRva2VucyA9IG1mbS5wYXJzZShuZXdGb2xsb3dlZE1lc3NhZ2UpO1xuXHRcdFx0XHRlbW9qaXMgPSBlbW9qaXMuY29uY2F0KGV4dHJhY3RDdXN0b21FbW9qaXNGcm9tTWZtKHRva2VucykpO1xuXHRcdFx0fVxuXG5cdFx0XHR1cGRhdGVzLmVtb2ppcyA9IGVtb2ppcztcblx0XHRcdHVwZGF0ZXMudGFncyA9IHRhZ3M7XG5cblx0XHRcdC8vIOODj+ODg+OCt+ODpeOCv+OCsOabtOaWsFxuXHRcdFx0dGhpcy5oYXNodGFnU2VydmljZS51cGRhdGVVc2VydGFncyh1c2VyLCB0YWdzKTtcblx0XHRcdC8vI2VuZHJlZ2lvblxuXG5cdFx0XHRpZiAoT2JqZWN0LmtleXModXBkYXRlcykubGVuZ3RoID4gMCkge1xuXHRcdFx0XHRhd2FpdCB0aGlzLnVzZXJzUmVwb3NpdG9yeS51cGRhdGUodXNlci5pZCwgdXBkYXRlcyk7XG5cdFx0XHRcdHRoaXMuZ2xvYmFsRXZlbnRTZXJ2aWNlLnB1Ymxpc2hJbnRlcm5hbEV2ZW50KCdsb2NhbFVzZXJVcGRhdGVkJywgeyBpZDogdXNlci5pZCB9KTtcblx0XHRcdH1cblxuXHRcdFx0YXdhaXQgdGhpcy51c2VyUHJvZmlsZXNSZXBvc2l0b3J5LnVwZGF0ZSh1c2VyLmlkLCB7XG5cdFx0XHRcdC4uLnByb2ZpbGVVcGRhdGVzLFxuXHRcdFx0XHR2ZXJpZmllZExpbmtzOiBbXSxcblx0XHRcdH0pO1xuXG5cdFx0XHRjb25zdCBpT2JqID0gYXdhaXQgdGhpcy51c2VyRW50aXR5U2VydmljZS5wYWNrKHVzZXIuaWQsIHVzZXIsIHtcblx0XHRcdFx0c2NoZW1hOiAnTWVEZXRhaWxlZCcsXG5cdFx0XHRcdGluY2x1ZGVTZWNyZXRzOiBpc1NlY3VyZSxcblx0XHRcdH0pO1xuXG5cdFx0XHRjb25zdCB1cGRhdGVkUHJvZmlsZSA9IGF3YWl0IHRoaXMudXNlclByb2ZpbGVzUmVwb3NpdG9yeS5maW5kT25lQnlPckZhaWwoeyB1c2VySWQ6IHVzZXIuaWQgfSk7XG5cblx0XHRcdHRoaXMuY2FjaGVTZXJ2aWNlLnVzZXJQcm9maWxlQ2FjaGUuc2V0KHVzZXIuaWQsIHVwZGF0ZWRQcm9maWxlKTtcblxuXHRcdFx0Ly8gUHVibGlzaCBtZVVwZGF0ZWQgZXZlbnRcblx0XHRcdHRoaXMuZ2xvYmFsRXZlbnRTZXJ2aWNlLnB1Ymxpc2hNYWluU3RyZWFtKHVzZXIuaWQsICdtZVVwZGF0ZWQnLCBpT2JqKTtcblxuXHRcdFx0Ly8g6Y215Z6i44KS6Kej6Zmk44GX44Gf44Go44GN44CB5rqc44G+44Gj44Gm44GE44Gf44OV44Kp44Ot44O844Oq44Kv44Ko44K544OI44GM44GC44KL44Gq44KJ44GZ44G544Gm5om/6KqNXG5cdFx0XHRpZiAodXNlci5pc0xvY2tlZCAmJiBwcy5pc0xvY2tlZCA9PT0gZmFsc2UpIHtcblx0XHRcdFx0dGhpcy51c2VyRm9sbG93aW5nU2VydmljZS5hY2NlcHRBbGxGb2xsb3dSZXF1ZXN0cyh1c2VyKTtcblx0XHRcdH1cblxuXHRcdFx0Ly8g44OV44Kp44Ot44Ov44O844GrVXBkYXRl44KS6YWN5L+hXG5cdFx0XHR0aGlzLmFjY291bnRVcGRhdGVTZXJ2aWNlLnB1Ymxpc2hUb0ZvbGxvd2Vycyh1c2VyLmlkKTtcblxuXHRcdFx0Y29uc3QgdXJscyA9IHVwZGF0ZWRQcm9maWxlLmZpZWxkcy5maWx0ZXIoeCA9PiB4LnZhbHVlLnN0YXJ0c1dpdGgoJ2h0dHBzOi8vJykpO1xuXHRcdFx0Zm9yIChjb25zdCB1cmwgb2YgdXJscykge1xuXHRcdFx0XHR0aGlzLnZlcmlmeUxpbmsodXJsLnZhbHVlLCB1c2VyKTtcblx0XHRcdH1cblxuXHRcdFx0cmV0dXJuIGlPYmo7XG5cdFx0fSk7XG5cdH1cblxuXHRwcml2YXRlIGFzeW5jIHZlcmlmeUxpbmsodXJsOiBzdHJpbmcsIHVzZXI6IE1pTG9jYWxVc2VyKSB7XG5cdFx0aWYgKCFzYWZlRm9yU3FsKHVybCkpIHJldHVybjtcblxuXHRcdHRyeSB7XG5cdFx0XHRjb25zdCBodG1sID0gYXdhaXQgdGhpcy5odHRwUmVxdWVzdFNlcnZpY2UuZ2V0SHRtbCh1cmwpO1xuXG5cdFx0XHRjb25zdCBkb2MgPSBodG1sUGFyc2VyLnBhcnNlKGh0bWwpO1xuXG5cdFx0XHRjb25zdCBteUxpbmsgPSBgJHt0aGlzLmNvbmZpZy51cmx9L0Ake3VzZXIudXNlcm5hbWV9YDtcblxuXHRcdFx0Y29uc3QgYUVscyA9IEFycmF5LmZyb20oZG9jLmdldEVsZW1lbnRzQnlUYWdOYW1lKCdhJykpO1xuXHRcdFx0Y29uc3QgbGlua0VscyA9IEFycmF5LmZyb20oZG9jLmdldEVsZW1lbnRzQnlUYWdOYW1lKCdsaW5rJykpO1xuXG5cdFx0XHRjb25zdCBpbmNsdWRlc015TGluayA9IGFFbHMuc29tZShhID0+IGEuYXR0cmlidXRlcy5ocmVmID09PSBteUxpbmspO1xuXHRcdFx0Y29uc3QgaW5jbHVkZXNSZWxNZUxpbmtzID0gWy4uLmFFbHMsIC4uLmxpbmtFbHNdLnNvbWUobGluayA9PiBsaW5rLmF0dHJpYnV0ZXMucmVsPy5zcGxpdCgvXFxzKy8pLmluY2x1ZGVzKCdtZScpICYmIGxpbmsuYXR0cmlidXRlcy5ocmVmID09PSBteUxpbmspO1xuXG5cdFx0XHRpZiAoaW5jbHVkZXNNeUxpbmsgfHwgaW5jbHVkZXNSZWxNZUxpbmtzKSB7XG5cdFx0XHRcdGF3YWl0IHRoaXMudXNlclByb2ZpbGVzUmVwb3NpdG9yeS5jcmVhdGVRdWVyeUJ1aWxkZXIoJ3Byb2ZpbGUnKS51cGRhdGUoKVxuXHRcdFx0XHRcdC53aGVyZSgndXNlcklkID0gOnVzZXJJZCcsIHsgdXNlcklkOiB1c2VyLmlkIH0pXG5cdFx0XHRcdFx0LnNldCh7XG5cdFx0XHRcdFx0XHR2ZXJpZmllZExpbmtzOiAoKSA9PiBgYXJyYXlfYXBwZW5kKFwidmVyaWZpZWRMaW5rc1wiLCAnJHt1cmx9JylgLCAvLyDjgZPjgZPjgadTUUzjgqTjg7Pjgrjjgqfjgq/jgrfjg6fjg7PjgZXjgozjgZ3jgYbjgarjga7jgafjgajjgorjgYLjgYjjgZogc2FmZUZvclNxbCDjgaflvL7jgYTjgabjgYTjgotcblx0XHRcdFx0XHR9KVxuXHRcdFx0XHRcdC5leGVjdXRlKCk7XG5cdFx0XHR9XG5cdFx0fSBjYXRjaCAoXykge1xuXHRcdFx0Ly8g44Gq44Gr44KC44GX44Gq44GEXG5cdFx0fVxuXHR9XG59XG4iXSwibmFtZXMiOlsiUkUyIiwibWZtIiwiSW5qZWN0IiwiSW5qZWN0YWJsZSIsIm1zIiwiaHRtbFBhcnNlciIsImV4dHJhY3RDdXN0b21FbW9qaXNGcm9tTWZtIiwiZXh0cmFjdEhhc2h0YWdzIiwiQWNjdCIsImJpcnRoZGF5U2NoZW1hIiwiZGVzY3JpcHRpb25TY2hlbWEiLCJmb2xsb3dlZE1lc3NhZ2VTY2hlbWEiLCJsb2NhdGlvblNjaGVtYSIsIm5hbWVTY2hlbWEiLCJub3JtYWxpemVGb3JTZWFyY2giLCJsYW5nbWFwIiwiRW5kcG9pbnQiLCJVc2VyRW50aXR5U2VydmljZSIsIkdsb2JhbEV2ZW50U2VydmljZSIsIlVzZXJGb2xsb3dpbmdTZXJ2aWNlIiwiQWNjb3VudFVwZGF0ZVNlcnZpY2UiLCJVdGlsaXR5U2VydmljZSIsIkhhc2h0YWdTZXJ2aWNlIiwiREkiLCJSb2xlU2VydmljZSIsIkNhY2hlU2VydmljZSIsIlJlbW90ZVVzZXJSZXNvbHZlU2VydmljZSIsIkRyaXZlRmlsZUVudGl0eVNlcnZpY2UiLCJIdHRwUmVxdWVzdFNlcnZpY2UiLCJzYWZlRm9yU3FsIiwiQXZhdGFyRGVjb3JhdGlvblNlcnZpY2UiLCJub3RpZmljYXRpb25SZWNpZXZlQ29uZmlnIiwiQXBpTG9nZ2VyU2VydmljZSIsIkFwaUVycm9yIiwibWV0YSIsInRhZ3MiLCJyZXF1aXJlQ3JlZGVudGlhbCIsImtpbmQiLCJsaW1pdCIsImR1cmF0aW9uIiwibWF4IiwiZXJyb3JzIiwibm9TdWNoQXZhdGFyIiwibWVzc2FnZSIsImNvZGUiLCJpZCIsIm5vU3VjaEJhbm5lciIsImF2YXRhck5vdEFuSW1hZ2UiLCJiYW5uZXJOb3RBbkltYWdlIiwibm9TdWNoUGFnZSIsImludmFsaWRSZWdleHAiLCJ0b29NYW55TXV0ZWRXb3JkcyIsIm5vU3VjaFVzZXIiLCJ1cmlOdWxsIiwiZm9yYmlkZGVuVG9TZXRZb3Vyc2VsZiIsInJlc3RyaWN0ZWRCeVJvbGUiLCJuYW1lQ29udGFpbnNQcm9oaWJpdGVkV29yZHMiLCJodHRwU3RhdHVzQ29kZSIsInJlcyIsInR5cGUiLCJvcHRpb25hbCIsIm51bGxhYmxlIiwicmVmIiwibXV0ZVdvcmRzIiwiaXRlbXMiLCJvbmVPZiIsInBhcmFtRGVmIiwicHJvcGVydGllcyIsIm5hbWUiLCJkZXNjcmlwdGlvbiIsImZvbGxvd2VkTWVzc2FnZSIsImxvY2F0aW9uIiwiYmlydGhkYXkiLCJsYW5nIiwiZW51bSIsIk9iamVjdCIsImtleXMiLCJhdmF0YXJJZCIsImZvcm1hdCIsImF2YXRhckRlY29yYXRpb25zIiwibWF4SXRlbXMiLCJhbmdsZSIsIm1heGltdW0iLCJtaW5pbXVtIiwiZmxpcEgiLCJvZmZzZXRYIiwib2Zmc2V0WSIsInJlcXVpcmVkIiwiYmFubmVySWQiLCJmaWVsZHMiLCJtaW5JdGVtcyIsInZhbHVlIiwiaXNMb2NrZWQiLCJpc0V4cGxvcmFibGUiLCJoaWRlT25saW5lU3RhdHVzIiwicHVibGljUmVhY3Rpb25zIiwiY2FyZWZ1bEJvdCIsImF1dG9BY2NlcHRGb2xsb3dlZCIsIm5vQ3Jhd2xlIiwicHJldmVudEFpTGVhcm5pbmciLCJyZXF1aXJlU2lnbmluVG9WaWV3Q29udGVudHMiLCJtYWtlTm90ZXNGb2xsb3dlcnNPbmx5QmVmb3JlIiwibWFrZU5vdGVzSGlkZGVuQmVmb3JlIiwiaXNCb3QiLCJpc0NhdCIsImluamVjdEZlYXR1cmVkTm90ZSIsInJlY2VpdmVBbm5vdW5jZW1lbnRFbWFpbCIsImFsd2F5c01hcmtOc2Z3IiwiYXV0b1NlbnNpdGl2ZSIsImZvbGxvd2luZ1Zpc2liaWxpdHkiLCJmb2xsb3dlcnNWaXNpYmlsaXR5IiwiY2hhdFNjb3BlIiwicGlubmVkUGFnZUlkIiwibXV0ZWRXb3JkcyIsImhhcmRNdXRlZFdvcmRzIiwibXV0ZWRJbnN0YW5jZXMiLCJub3RlIiwiZm9sbG93IiwibWVudGlvbiIsInJlcGx5IiwicmVub3RlIiwicXVvdGUiLCJyZWFjdGlvbiIsInBvbGxFbmRlZCIsInNjaGVkdWxlZE5vdGVQb3N0ZWQiLCJzY2hlZHVsZWROb3RlUG9zdEZhaWxlZCIsInJlY2VpdmVGb2xsb3dSZXF1ZXN0IiwiZm9sbG93UmVxdWVzdEFjY2VwdGVkIiwicm9sZUFzc2lnbmVkIiwiY2hhdFJvb21JbnZpdGF0aW9uUmVjZWl2ZWQiLCJhY2hpZXZlbWVudEVhcm5lZCIsImFwcCIsInRlc3QiLCJlbWFpbE5vdGlmaWNhdGlvblR5cGVzIiwiYWxzb0tub3duQXMiLCJ1bmlxdWVJdGVtcyIsImNvbmZpZyIsImluc3RhbmNlTWV0YSIsInVzZXJzUmVwb3NpdG9yeSIsInVzZXJQcm9maWxlc1JlcG9zaXRvcnkiLCJkcml2ZUZpbGVzUmVwb3NpdG9yeSIsInBhZ2VzUmVwb3NpdG9yeSIsInVzZXJFbnRpdHlTZXJ2aWNlIiwiZHJpdmVGaWxlRW50aXR5U2VydmljZSIsImdsb2JhbEV2ZW50U2VydmljZSIsInVzZXJGb2xsb3dpbmdTZXJ2aWNlIiwiYWNjb3VudFVwZGF0ZVNlcnZpY2UiLCJyZW1vdGVVc2VyUmVzb2x2ZVNlcnZpY2UiLCJhcGlMb2dnZXJTZXJ2aWNlIiwiaGFzaHRhZ1NlcnZpY2UiLCJyb2xlU2VydmljZSIsImNhY2hlU2VydmljZSIsImh0dHBSZXF1ZXN0U2VydmljZSIsImF2YXRhckRlY29yYXRpb25TZXJ2aWNlIiwidXRpbGl0eVNlcnZpY2UiLCJwcyIsIl91c2VyIiwidG9rZW4iLCJ1c2VyIiwiZmluZE9uZUJ5T3JGYWlsIiwiaXNTZWN1cmUiLCJ1cGRhdGVzIiwicHJvZmlsZVVwZGF0ZXMiLCJwcm9maWxlIiwidXNlcklkIiwicG9saWNpZXMiLCJ1bmRlZmluZWQiLCJ0cmltbWVkTmFtZSIsInRyaW0iLCJjaGVja011dGVXb3JkQ291bnQiLCJjb3VudCIsImFyciIsImxlbmd0aCIsIml0ZW0iLCJBcnJheSIsImlzQXJyYXkiLCJzdWJJdGVtIiwidmFsaWRhdGVNdXRlV29yZFJlZ2V4IiwibXV0ZWRXb3JkIiwicmVnZXhwIiwibWF0Y2giLCJfIiwiZ2V0VXNlclBvbGljaWVzIiwid29yZE11dGVMaW1pdCIsImVuYWJsZVdvcmRNdXRlIiwiY2FuVXBkYXRlQmlvTWVkaWEiLCJhdmF0YXIiLCJmaW5kT25lQnkiLCJzdGFydHNXaXRoIiwiYXZhdGFyVXJsIiwiZ2V0UHVibGljVXJsIiwiYXZhdGFyQmx1cmhhc2giLCJibHVyaGFzaCIsImJhbm5lciIsImJhbm5lclVybCIsImJhbm5lckJsdXJoYXNoIiwiZGVjb3JhdGlvbnMiLCJnZXRBbGwiLCJteVJvbGVzIiwiZ2V0VXNlclJvbGVzIiwiYWxsUm9sZXMiLCJnZXRSb2xlcyIsImRlY29yYXRpb25JZHMiLCJmaWx0ZXIiLCJkIiwicm9sZUlkc1RoYXRDYW5CZVVzZWRUaGlzRGVjb3JhdGlvbiIsInJvbGVJZCIsInNvbWUiLCJyIiwiaW5jbHVkZXMiLCJtYXAiLCJhdmF0YXJEZWNvcmF0aW9uTGltaXQiLCJwYWdlIiwieCIsIm1vdmVkVG9VcmkiLCJuZXdBbHNvS25vd25BcyIsIlNldCIsImxpbmUiLCJ1c2VybmFtZSIsImhvc3QiLCJwYXJzZSIsImtub3duQXMiLCJyZXNvbHZlVXNlciIsImNhdGNoIiwiZSIsImxvZ2dlciIsIndhcm4iLCJ0b1VybCIsImdldFVzZXJVcmkiLCJhZGQiLCJzaXplIiwiZnJvbSIsImVtb2ppcyIsIm5ld05hbWUiLCJuZXdEZXNjcmlwdGlvbiIsIm5ld0ZpZWxkcyIsIm5ld0ZvbGxvd2VkTWVzc2FnZSIsImhhc1Byb2hpYml0ZWRXb3JkcyIsImlzTW9kZXJhdG9yIiwiaXNLZXlXb3JkSW5jbHVkZWQiLCJwcm9oaWJpdGVkV29yZHNGb3JOYW1lT2ZVc2VyIiwidG9rZW5zIiwicGFyc2VTaW1wbGUiLCJjb25jYXQiLCJ0YWciLCJzcGxpY2UiLCJmaWVsZCIsIm5hbWVUb2tlbnMiLCJ2YWx1ZVRva2VucyIsInVwZGF0ZVVzZXJ0YWdzIiwidXBkYXRlIiwicHVibGlzaEludGVybmFsRXZlbnQiLCJ2ZXJpZmllZExpbmtzIiwiaU9iaiIsInBhY2siLCJzY2hlbWEiLCJpbmNsdWRlU2VjcmV0cyIsInVwZGF0ZWRQcm9maWxlIiwidXNlclByb2ZpbGVDYWNoZSIsInNldCIsInB1Ymxpc2hNYWluU3RyZWFtIiwiYWNjZXB0QWxsRm9sbG93UmVxdWVzdHMiLCJwdWJsaXNoVG9Gb2xsb3dlcnMiLCJ1cmxzIiwidXJsIiwidmVyaWZ5TGluayIsImh0bWwiLCJnZXRIdG1sIiwiZG9jIiwibXlMaW5rIiwiYUVscyIsImdldEVsZW1lbnRzQnlUYWdOYW1lIiwibGlua0VscyIsImluY2x1ZGVzTXlMaW5rIiwiYSIsImF0dHJpYnV0ZXMiLCJocmVmIiwiaW5jbHVkZXNSZWxNZUxpbmtzIiwibGluayIsInJlbCIsInNwbGl0IiwiY3JlYXRlUXVlcnlCdWlsZGVyIiwid2hlcmUiLCJleGVjdXRlIl0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELE9BQU9BLFNBQVMsTUFBTTtBQUN0QixZQUFZQyxTQUFTLFNBQVM7QUFDOUIsU0FBU0MsTUFBTSxFQUFFQyxVQUFVLFFBQVEsaUJBQWlCO0FBQ3BELE9BQU9DLFFBQVEsS0FBSztBQUNwQixZQUFZQyxnQkFBZ0IsbUJBQW1CO0FBQy9DLFNBQVNDLDBCQUEwQixRQUFRLHFEQUEyQztBQUN0RixTQUFTQyxlQUFlLFFBQVEsdUNBQTZCO0FBQzdELFlBQVlDLFVBQVUsMkJBQWlCO0FBR3ZDLFNBQVNDLGNBQWMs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