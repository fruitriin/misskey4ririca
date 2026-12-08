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
import { In } from "typeorm";
import { ModuleRef } from "@nestjs/core";
import { MemoryKVCache, MemorySingleCache } from "../misc/cache.js";
import { DI } from "../di-symbols.js";
import { bindThis } from "../decorators.js";
import { CacheService } from "./CacheService.js";
import { UserEntityService } from "./entities/UserEntityService.js";
import { GlobalEventService } from "./GlobalEventService.js";
import { IdService } from "./IdService.js";
import { ModerationLogService } from "./ModerationLogService.js";
import { FanoutTimelineService } from "./FanoutTimelineService.js";
import { NotificationService } from "./NotificationService.js";
export const DEFAULT_POLICIES = {
    gtlAvailable: true,
    ltlAvailable: true,
    canPublicNote: true,
    mentionLimit: 20,
    canInvite: false,
    inviteLimit: 0,
    inviteLimitCycle: 60 * 24 * 7,
    inviteExpirationTime: 0,
    canManageCustomEmojis: false,
    canManageAvatarDecorations: false,
    canSearchNotes: false,
    canSearchUsers: true,
    canUseTranslator: true,
    canHideAds: false,
    driveCapacityMb: 100,
    maxFileSizeMb: 30,
    alwaysMarkNsfw: false,
    canUpdateBioMedia: true,
    pinLimit: 5,
    antennaLimit: 5,
    wordMuteLimit: 200,
    webhookLimit: 3,
    clipLimit: 10,
    noteEachClipsLimit: 200,
    userListLimit: 10,
    userEachUserListsLimit: 50,
    rateLimitFactor: 1,
    avatarDecorationLimit: 1,
    canImportAntennas: false,
    canImportBlocking: false,
    canImportFollowing: false,
    canImportMuting: false,
    canImportUserLists: false,
    chatAvailability: 'available',
    uploadableFileTypes: [
        'text/*',
        'application/json',
        'image/*',
        'video/*',
        'audio/*'
    ],
    noteDraftLimit: 10,
    scheduledNoteLimit: 1,
    watermarkAvailable: true
};
export class RoleService {
    moduleRef;
    meta;
    redisForTimelines;
    redisForSub;
    usersRepository;
    rolesRepository;
    roleAssignmentsRepository;
    cacheService;
    userEntityService;
    globalEventService;
    idService;
    moderationLogService;
    fanoutTimelineService;
    rolesCache;
    roleAssignmentByUserIdCache;
    notificationService;
    static AlreadyAssignedError = class extends Error {
    };
    static NotAssignedError = class extends Error {
    };
    constructor(moduleRef, meta, redisForTimelines, redisForSub, usersRepository, rolesRepository, roleAssignmentsRepository, cacheService, userEntityService, globalEventService, idService, moderationLogService, fanoutTimelineService){
        this.moduleRef = moduleRef;
        this.meta = meta;
        this.redisForTimelines = redisForTimelines;
        this.redisForSub = redisForSub;
        this.usersRepository = usersRepository;
        this.rolesRepository = rolesRepository;
        this.roleAssignmentsRepository = roleAssignmentsRepository;
        this.cacheService = cacheService;
        this.userEntityService = userEntityService;
        this.globalEventService = globalEventService;
        this.idService = idService;
        this.moderationLogService = moderationLogService;
        this.fanoutTimelineService = fanoutTimelineService;
        this.rolesCache = new MemorySingleCache(1000 * 60 * 60); // 1h
        this.roleAssignmentByUserIdCache = new MemoryKVCache(1000 * 60 * 5); // 5m
        this.redisForSub.on('message', this.onMessage);
    }
    async onModuleInit() {
        this.notificationService = this.moduleRef.get(NotificationService.name);
    }
    async onMessage(_, data) {
        const obj = JSON.parse(data);
        if (obj.channel === 'internal') {
            const { type, body } = obj.message;
            switch(type){
                case 'roleCreated':
                    {
                        const cached = this.rolesCache.get();
                        if (cached) {
                            cached.push({
                                ...body,
                                updatedAt: new Date(body.updatedAt),
                                lastUsedAt: new Date(body.lastUsedAt)
                            });
                        }
                        break;
                    }
                case 'roleUpdated':
                    {
                        const cached = this.rolesCache.get();
                        if (cached) {
                            const i = cached.findIndex((x)=>x.id === body.id);
                            if (i > -1) {
                                cached[i] = {
                                    ...body,
                                    updatedAt: new Date(body.updatedAt),
                                    lastUsedAt: new Date(body.lastUsedAt)
                                };
                            }
                        }
                        break;
                    }
                case 'roleDeleted':
                    {
                        const cached = this.rolesCache.get();
                        if (cached) {
                            this.rolesCache.set(cached.filter((x)=>x.id !== body.id));
                        }
                        break;
                    }
                case 'userRoleAssigned':
                    {
                        const cached = this.roleAssignmentByUserIdCache.get(body.userId);
                        if (cached) {
                            cached.push({
                                ...body,
                                expiresAt: body.expiresAt ? new Date(body.expiresAt) : null,
                                user: null,
                                role: null
                            });
                        }
                        break;
                    }
                case 'userRoleUnassigned':
                    {
                        const cached = this.roleAssignmentByUserIdCache.get(body.userId);
                        if (cached) {
                            this.roleAssignmentByUserIdCache.set(body.userId, cached.filter((x)=>x.id !== body.id));
                        }
                        break;
                    }
                default:
                    break;
            }
        }
    }
    evalCond(user, roles, value) {
        try {
            switch(value.type){
                // ～かつ～
                case 'and':
                    {
                        return value.values.every((v)=>this.evalCond(user, roles, v));
                    }
                // ～または～
                case 'or':
                    {
                        return value.values.some((v)=>this.evalCond(user, roles, v));
                    }
                // ～ではない
                case 'not':
                    {
                        return !this.evalCond(user, roles, value.value);
                    }
                // マニュアルロールがアサインされている
                case 'roleAssignedTo':
                    {
                        return roles.some((r)=>r.id === value.roleId);
                    }
                // ローカルユーザのみ
                case 'isLocal':
                    {
                        return this.userEntityService.isLocalUser(user);
                    }
                // リモートユーザのみ
                case 'isRemote':
                    {
                        return this.userEntityService.isRemoteUser(user);
                    }
                // サスペンド済みユーザである
                case 'isSuspended':
                    {
                        return user.isSuspended;
                    }
                // 鍵アカウントユーザである
                case 'isLocked':
                    {
                        return user.isLocked;
                    }
                // botユーザである
                case 'isBot':
                    {
                        return user.isBot;
                    }
                // 猫である
                case 'isCat':
                    {
                        return user.isCat;
                    }
                // 「ユーザを見つけやすくする」が有効なアカウント
                case 'isExplorable':
                    {
                        return user.isExplorable;
                    }
                // ユーザが作成されてから指定期間経過した
                case 'createdLessThan':
                    {
                        return this.idService.parse(user.id).date.getTime() > Date.now() - value.sec * 1000;
                    }
                // ユーザが作成されてから指定期間経っていない
                case 'createdMoreThan':
                    {
                        return this.idService.parse(user.id).date.getTime() < Date.now() - value.sec * 1000;
                    }
                // フォロワー数が指定値以下
                case 'followersLessThanOrEq':
                    {
                        return user.followersCount <= value.value;
                    }
                // フォロワー数が指定値以上
                case 'followersMoreThanOrEq':
                    {
                        return user.followersCount >= value.value;
                    }
                // フォロー数が指定値以下
                case 'followingLessThanOrEq':
                    {
                        return user.followingCount <= value.value;
                    }
                // フォロー数が指定値以上
                case 'followingMoreThanOrEq':
                    {
                        return user.followingCount >= value.value;
                    }
                // ノート数が指定値以下
                case 'notesLessThanOrEq':
                    {
                        return user.notesCount <= value.value;
                    }
                // ノート数が指定値以上
                case 'notesMoreThanOrEq':
                    {
                        return user.notesCount >= value.value;
                    }
                default:
                    return false;
            }
        } catch (_) {
            // TODO: log error
            return false;
        }
    }
    async getRoles() {
        const roles = await this.rolesCache.fetch(()=>this.rolesRepository.findBy({}));
        return roles;
    }
    async getUserAssigns(userId) {
        const now = Date.now();
        let assigns = await this.roleAssignmentByUserIdCache.fetch(userId, ()=>this.roleAssignmentsRepository.findBy({
                userId
            }));
        // 期限切れのロールを除外
        assigns = assigns.filter((a)=>a.expiresAt == null || a.expiresAt.getTime() > now);
        return assigns;
    }
    async getUserRoles(userId) {
        const roles = await this.rolesCache.fetch(()=>this.rolesRepository.findBy({}));
        const assigns = await this.getUserAssigns(userId);
        const assignedRoles = roles.filter((r)=>assigns.map((x)=>x.roleId).includes(r.id));
        const user = roles.some((r)=>r.target === 'conditional') ? await this.cacheService.findUserById(userId) : null;
        const matchedCondRoles = roles.filter((r)=>r.target === 'conditional' && this.evalCond(user, assignedRoles, r.condFormula));
        return [
            ...assignedRoles,
            ...matchedCondRoles
        ];
    }
    /**
	 * 指定ユーザーのバッジロール一覧取得
	 */ async getUserBadgeRoles(userId) {
        const now = Date.now();
        let assigns = await this.roleAssignmentByUserIdCache.fetch(userId, ()=>this.roleAssignmentsRepository.findBy({
                userId
            }));
        // 期限切れのロールを除外
        assigns = assigns.filter((a)=>a.expiresAt == null || a.expiresAt.getTime() > now);
        const roles = await this.rolesCache.fetch(()=>this.rolesRepository.findBy({}));
        const assignedRoles = roles.filter((r)=>assigns.map((x)=>x.roleId).includes(r.id));
        const assignedBadgeRoles = assignedRoles.filter((r)=>r.asBadge);
        const badgeCondRoles = roles.filter((r)=>r.asBadge && r.target === 'conditional');
        if (badgeCondRoles.length > 0) {
            const user = roles.some((r)=>r.target === 'conditional') ? await this.cacheService.findUserById(userId) : null;
            const matchedBadgeCondRoles = badgeCondRoles.filter((r)=>this.evalCond(user, assignedRoles, r.condFormula));
            return [
                ...assignedBadgeRoles,
                ...matchedBadgeCondRoles
            ];
        } else {
            return assignedBadgeRoles;
        }
    }
    async getUserPolicies(userId) {
        const basePolicies = {
            ...DEFAULT_POLICIES,
            ...this.meta.policies
        };
        if (userId == null) return basePolicies;
        const roles = await this.getUserRoles(userId);
        function calc(name, aggregate) {
            if (roles.length === 0) return basePolicies[name];
            const policies = roles.map((role)=>role.policies[name] ?? {
                    priority: 0,
                    useDefault: true
                });
            const p2 = policies.filter((policy)=>policy.priority === 2);
            if (p2.length > 0) return aggregate(p2.map((policy)=>policy.useDefault ? basePolicies[name] : policy.value));
            const p1 = policies.filter((policy)=>policy.priority === 1);
            if (p1.length > 0) return aggregate(p1.map((policy)=>policy.useDefault ? basePolicies[name] : policy.value));
            return aggregate(policies.map((policy)=>policy.useDefault ? basePolicies[name] : policy.value));
        }
        function aggregateChatAvailability(vs) {
            if (vs.some((v)=>v === 'available')) return 'available';
            if (vs.some((v)=>v === 'readonly')) return 'readonly';
            return 'unavailable';
        }
        return {
            gtlAvailable: calc('gtlAvailable', (vs)=>vs.some((v)=>v === true)),
            ltlAvailable: calc('ltlAvailable', (vs)=>vs.some((v)=>v === true)),
            canPublicNote: calc('canPublicNote', (vs)=>vs.some((v)=>v === true)),
            mentionLimit: calc('mentionLimit', (vs)=>Math.max(...vs)),
            canInvite: calc('canInvite', (vs)=>vs.some((v)=>v === true)),
            inviteLimit: calc('inviteLimit', (vs)=>Math.max(...vs)),
            inviteLimitCycle: calc('inviteLimitCycle', (vs)=>Math.max(...vs)),
            inviteExpirationTime: calc('inviteExpirationTime', (vs)=>Math.max(...vs)),
            canManageCustomEmojis: calc('canManageCustomEmojis', (vs)=>vs.some((v)=>v === true)),
            canManageAvatarDecorations: calc('canManageAvatarDecorations', (vs)=>vs.some((v)=>v === true)),
            canSearchNotes: calc('canSearchNotes', (vs)=>vs.some((v)=>v === true)),
            canSearchUsers: calc('canSearchUsers', (vs)=>vs.some((v)=>v === true)),
            canUseTranslator: calc('canUseTranslator', (vs)=>vs.some((v)=>v === true)),
            canHideAds: calc('canHideAds', (vs)=>vs.some((v)=>v === true)),
            driveCapacityMb: calc('driveCapacityMb', (vs)=>Math.max(...vs)),
            maxFileSizeMb: calc('maxFileSizeMb', (vs)=>Math.max(...vs)),
            alwaysMarkNsfw: calc('alwaysMarkNsfw', (vs)=>vs.some((v)=>v === true)),
            canUpdateBioMedia: calc('canUpdateBioMedia', (vs)=>vs.some((v)=>v === true)),
            pinLimit: calc('pinLimit', (vs)=>Math.max(...vs)),
            antennaLimit: calc('antennaLimit', (vs)=>Math.max(...vs)),
            wordMuteLimit: calc('wordMuteLimit', (vs)=>Math.max(...vs)),
            webhookLimit: calc('webhookLimit', (vs)=>Math.max(...vs)),
            clipLimit: calc('clipLimit', (vs)=>Math.max(...vs)),
            noteEachClipsLimit: calc('noteEachClipsLimit', (vs)=>Math.max(...vs)),
            userListLimit: calc('userListLimit', (vs)=>Math.max(...vs)),
            userEachUserListsLimit: calc('userEachUserListsLimit', (vs)=>Math.max(...vs)),
            rateLimitFactor: calc('rateLimitFactor', (vs)=>Math.max(...vs)),
            avatarDecorationLimit: calc('avatarDecorationLimit', (vs)=>Math.max(...vs)),
            canImportAntennas: calc('canImportAntennas', (vs)=>vs.some((v)=>v === true)),
            canImportBlocking: calc('canImportBlocking', (vs)=>vs.some((v)=>v === true)),
            canImportFollowing: calc('canImportFollowing', (vs)=>vs.some((v)=>v === true)),
            canImportMuting: calc('canImportMuting', (vs)=>vs.some((v)=>v === true)),
            canImportUserLists: calc('canImportUserLists', (vs)=>vs.some((v)=>v === true)),
            chatAvailability: calc('chatAvailability', aggregateChatAvailability),
            uploadableFileTypes: calc('uploadableFileTypes', (vs)=>{
                const set = new Set();
                for (const v of vs){
                    for (const type of v){
                        if (type.trim() === '') continue;
                        set.add(type.trim());
                    }
                }
                return [
                    ...set
                ];
            }),
            noteDraftLimit: calc('noteDraftLimit', (vs)=>Math.max(...vs)),
            scheduledNoteLimit: calc('scheduledNoteLimit', (vs)=>Math.max(...vs)),
            watermarkAvailable: calc('watermarkAvailable', (vs)=>vs.some((v)=>v === true))
        };
    }
    async isModerator(user) {
        if (user == null) return false;
        return this.meta.rootUserId === user.id || (await this.getUserRoles(user.id)).some((r)=>r.isModerator || r.isAdministrator);
    }
    async isAdministrator(user) {
        if (user == null) return false;
        return this.meta.rootUserId === user.id || (await this.getUserRoles(user.id)).some((r)=>r.isAdministrator);
    }
    async isExplorable(role) {
        if (role == null) return false;
        const check = await this.rolesRepository.findOneBy({
            id: role.id
        });
        if (check == null) return false;
        return check.isExplorable;
    }
    /**
	 * モデレーター権限のロールが割り当てられているユーザID一覧を取得する.
	 *
	 * @param opts.includeAdmins 管理者権限も含めるか(デフォルト: true)
	 * @param opts.includeRoot rootユーザも含めるか(デフォルト: false)
	 * @param opts.excludeExpire 期限切れのロールを除外するか(デフォルト: false)
	 */ async getModeratorIds(opts) {
        const includeAdmins = opts?.includeAdmins ?? true;
        const includeRoot = opts?.includeRoot ?? false;
        const excludeExpire = opts?.excludeExpire ?? false;
        const roles = await this.rolesCache.fetch(()=>this.rolesRepository.findBy({}));
        const moderatorRoles = includeAdmins ? roles.filter((r)=>r.isModerator || r.isAdministrator) : roles.filter((r)=>r.isModerator);
        const assigns = moderatorRoles.length > 0 ? await this.roleAssignmentsRepository.findBy({
            roleId: In(moderatorRoles.map((r)=>r.id))
        }) : [];
        // Setを経由して重複を除去（ユーザIDは重複する可能性があるので）
        const now = Date.now();
        const resultSet = new Set(assigns.filter((it)=>excludeExpire ? it.expiresAt == null || it.expiresAt.getTime() > now : true).map((a)=>a.userId));
        if (includeRoot && this.meta.rootUserId) {
            resultSet.add(this.meta.rootUserId);
        }
        return [
            ...resultSet
        ].sort((x, y)=>x.localeCompare(y));
    }
    async getModerators(opts) {
        const ids = await this.getModeratorIds(opts);
        return ids.length > 0 ? await this.usersRepository.findBy({
            id: In(ids)
        }) : [];
    }
    async getAdministratorIds() {
        const roles = await this.rolesCache.fetch(()=>this.rolesRepository.findBy({}));
        const administratorRoles = roles.filter((r)=>r.isAdministrator);
        const assigns = administratorRoles.length > 0 ? await this.roleAssignmentsRepository.findBy({
            roleId: In(administratorRoles.map((r)=>r.id))
        }) : [];
        // TODO: isRootなアカウントも含める
        return assigns.map((a)=>a.userId);
    }
    async getAdministrators() {
        const ids = await this.getAdministratorIds();
        const users = ids.length > 0 ? await this.usersRepository.findBy({
            id: In(ids)
        }) : [];
        return users;
    }
    async assign(userId, roleId, expiresAt = null, moderator) {
        const now = Date.now();
        const role = await this.rolesRepository.findOneByOrFail({
            id: roleId
        });
        const existing = await this.roleAssignmentsRepository.findOneBy({
            roleId: roleId,
            userId: userId
        });
        if (existing) {
            if (existing.expiresAt && existing.expiresAt.getTime() < now) {
                await this.roleAssignmentsRepository.delete({
                    roleId: roleId,
                    userId: userId
                });
            } else {
                throw new RoleService.AlreadyAssignedError();
            }
        }
        const created = await this.roleAssignmentsRepository.insertOne({
            id: this.idService.gen(now),
            expiresAt: expiresAt,
            roleId: roleId,
            userId: userId
        });
        this.rolesRepository.update(roleId, {
            lastUsedAt: new Date()
        });
        this.globalEventService.publishInternalEvent('userRoleAssigned', created);
        const user = await this.usersRepository.findOneByOrFail({
            id: userId
        });
        if (role.isPublic && user.host === null) {
            this.notificationService.createNotification(userId, 'roleAssigned', {
                roleId: roleId
            });
        }
        if (moderator) {
            this.moderationLogService.log(moderator, 'assignRole', {
                roleId: roleId,
                roleName: role.name,
                userId: userId,
                userUsername: user.username,
                userHost: user.host,
                expiresAt: expiresAt ? expiresAt.toISOString() : null
            });
        }
    }
    async unassign(userId, roleId, moderator) {
        const now = new Date();
        const existing = await this.roleAssignmentsRepository.findOneBy({
            roleId,
            userId
        });
        if (existing == null) {
            throw new RoleService.NotAssignedError();
        } else if (existing.expiresAt && existing.expiresAt.getTime() < now.getTime()) {
            await this.roleAssignmentsRepository.delete({
                roleId: roleId,
                userId: userId
            });
            throw new RoleService.NotAssignedError();
        }
        await this.roleAssignmentsRepository.delete(existing.id);
        this.rolesRepository.update(roleId, {
            lastUsedAt: now
        });
        this.globalEventService.publishInternalEvent('userRoleUnassigned', existing);
        if (moderator) {
            const [user, role] = await Promise.all([
                this.usersRepository.findOneByOrFail({
                    id: userId
                }),
                this.rolesRepository.findOneByOrFail({
                    id: roleId
                })
            ]);
            this.moderationLogService.log(moderator, 'unassignRole', {
                roleId: roleId,
                roleName: role.name,
                userId: userId,
                userUsername: user.username,
                userHost: user.host
            });
        }
    }
    async addNoteToRoleTimeline(note) {
        const roles = await this.getUserRoles(note.userId);
        const redisPipeline = this.redisForTimelines.pipeline();
        for (const role of roles){
            this.fanoutTimelineService.push(`roleTimeline:${role.id}`, note.id, 1000, redisPipeline);
            this.globalEventService.publishRoleTimelineStream(role.id, 'note', note);
        }
        redisPipeline.exec();
    }
    async create(values, moderator) {
        const date = new Date();
        const created = await this.rolesRepository.insertOne({
            id: this.idService.gen(date.getTime()),
            updatedAt: date,
            lastUsedAt: date,
            name: values.name,
            description: values.description,
            color: values.color,
            iconUrl: values.iconUrl,
            target: values.target,
            condFormula: values.condFormula,
            isPublic: values.isPublic,
            isAdministrator: values.isAdministrator,
            isModerator: values.isModerator,
            isExplorable: values.isExplorable,
            asBadge: values.asBadge,
            preserveAssignmentOnMoveAccount: values.preserveAssignmentOnMoveAccount,
            canEditMembersByModerator: values.canEditMembersByModerator,
            displayOrder: values.displayOrder,
            policies: values.policies
        });
        this.globalEventService.publishInternalEvent('roleCreated', created);
        if (moderator) {
            this.moderationLogService.log(moderator, 'createRole', {
                roleId: created.id,
                role: created
            });
        }
        return created;
    }
    async update(role, params, moderator) {
        const date = new Date();
        await this.rolesRepository.update(role.id, {
            updatedAt: date,
            ...params
        });
        const updated = await this.rolesRepository.findOneByOrFail({
            id: role.id
        });
        this.globalEventService.publishInternalEvent('roleUpdated', updated);
        if (moderator) {
            this.moderationLogService.log(moderator, 'updateRole', {
                roleId: role.id,
                before: role,
                after: updated
            });
        }
    }
    async delete(role, moderator) {
        await this.rolesRepository.delete({
            id: role.id
        });
        this.globalEventService.publishInternalEvent('roleDeleted', role);
        if (moderator) {
            this.moderationLogService.log(moderator, 'deleteRole', {
                roleId: role.id,
                role: role
            });
        }
    }
    dispose() {
        this.redisForSub.off('message', this.onMessage);
        this.roleAssignmentByUserIdCache.dispose();
    }
    onApplicationShutdown(signal) {
        this.dispose();
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        String,
        String
    ]),
    _ts_metadata("design:returntype", Promise)
], RoleService.prototype, "onMessage", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiUser === "undefined" ? Object : MiUser,
        Array,
        typeof RoleCondFormulaValue === "undefined" ? Object : RoleCondFormulaValue
    ]),
    _ts_metadata("design:returntype", Boolean)
], RoleService.prototype, "evalCond", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", []),
    _ts_metadata("design:returntype", Promise)
], RoleService.prototype, "getRoles", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], RoleService.prototype, "getUserAssigns", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], RoleService.prototype, "getUserRoles", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], RoleService.prototype, "getUserBadgeRoles", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], RoleService.prototype, "getUserPolicies", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], RoleService.prototype, "isModerator", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], RoleService.prototype, "isAdministrator", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], RoleService.prototype, "isExplorable", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], RoleService.prototype, "getModeratorIds", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], RoleService.prototype, "getModerators", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", []),
    _ts_metadata("design:returntype", Promise)
], RoleService.prototype, "getAdministratorIds", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", []),
    _ts_metadata("design:returntype", Promise)
], RoleService.prototype, "getAdministrators", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        Object,
        Object,
        typeof MiUser === "undefined" ? Object : MiUser
    ]),
    _ts_metadata("design:returntype", Promise)
], RoleService.prototype, "assign", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        Object,
        typeof MiUser === "undefined" ? Object : MiUser
    ]),
    _ts_metadata("design:returntype", Promise)
], RoleService.prototype, "unassign", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof Packed === "undefined" ? Object : Packed
    ]),
    _ts_metadata("design:returntype", Promise)
], RoleService.prototype, "addNoteToRoleTimeline", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof Partial === "undefined" ? Object : Partial,
        typeof MiUser === "undefined" ? Object : MiUser
    ]),
    _ts_metadata("design:returntype", Promise)
], RoleService.prototype, "create", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiRole === "undefined" ? Object : MiRole,
        typeof Partial === "undefined" ? Object : Partial,
        typeof MiUser === "undefined" ? Object : MiUser
    ]),
    _ts_metadata("design:returntype", Promise)
], RoleService.prototype, "update", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiRole === "undefined" ? Object : MiRole,
        typeof MiUser === "undefined" ? Object : MiUser
    ]),
    _ts_metadata("design:returntype", Promise)
], RoleService.prototype, "delete", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", []),
    _ts_metadata("design:returntype", void 0)
], RoleService.prototype, "dispose", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object
    ]),
    _ts_metadata("design:returntype", void 0)
], RoleService.prototype, "onApplicationShutdown", null);
RoleService = _ts_decorate([
    Injectable(),
    _ts_param(1, Inject(DI.meta)),
    _ts_param(2, Inject(DI.redisForTimelines)),
    _ts_param(3, Inject(DI.redisForSub)),
    _ts_param(4, Inject(DI.usersRepository)),
    _ts_param(5, Inject(DI.rolesRepository)),
    _ts_param(6, Inject(DI.roleAssignmentsRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof ModuleRef === "undefined" ? Object : ModuleRef,
        typeof MiMeta === "undefined" ? Object : MiMeta,
        typeof Redis === "undefined" || typeof Redis.Redis === "undefined" ? Object : Redis.Redis,
        typeof Redis === "undefined" || typeof Redis.Redis === "undefined" ? Object : Redis.Redis,
        typeof UsersRepository === "undefined" ? Object : UsersRepository,
        typeof RolesRepository === "undefined" ? Object : RolesRepository,
        typeof RoleAssignmentsRepository === "undefined" ? Object : RoleAssignmentsRepository,
        typeof CacheService === "undefined" ? Object : CacheService,
        typeof UserEntityService === "undefined" ? Object : UserEntityService,
        typeof GlobalEventService === "undefined" ? Object : GlobalEventService,
        typeof IdService === "undefined" ? Object : IdService,
        typeof ModerationLogService === "undefined" ? Object : ModerationLogService,
        typeof FanoutTimelineService === "undefined" ? Object : FanoutTimelineService
    ])
], RoleService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9jb3JlL1JvbGVTZXJ2aWNlLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBJbmplY3QsIEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgKiBhcyBSZWRpcyBmcm9tICdpb3JlZGlzJztcbmltcG9ydCB7IEluIH0gZnJvbSAndHlwZW9ybSc7XG5pbXBvcnQgeyBNb2R1bGVSZWYgfSBmcm9tICdAbmVzdGpzL2NvcmUnO1xuaW1wb3J0IHR5cGUge1xuXHRNaU1ldGEsXG5cdE1pUm9sZSxcblx0TWlSb2xlQXNzaWdubWVudCxcblx0Um9sZUFzc2lnbm1lbnRzUmVwb3NpdG9yeSxcblx0Um9sZXNSZXBvc2l0b3J5LFxuXHRVc2Vyc1JlcG9zaXRvcnksXG59IGZyb20gJ0AvbW9kZWxzL18uanMnO1xuaW1wb3J0IHsgTWVtb3J5S1ZDYWNoZSwgTWVtb3J5U2luZ2xlQ2FjaGUgfSBmcm9tICdAL21pc2MvY2FjaGUuanMnO1xuaW1wb3J0IHR5cGUgeyBNaVVzZXIgfSBmcm9tICdAL21vZGVscy9Vc2VyLmpzJztcbmltcG9ydCB7IERJIH0gZnJvbSAnQC9kaS1zeW1ib2xzLmpzJztcbmltcG9ydCB7IGJpbmRUaGlzIH0gZnJvbSAnQC9kZWNvcmF0b3JzLmpzJztcbmltcG9ydCB7IENhY2hlU2VydmljZSB9IGZyb20gJ0AvY29yZS9DYWNoZVNlcnZpY2UuanMnO1xuaW1wb3J0IHR5cGUgeyBSb2xlQ29uZEZvcm11bGFWYWx1ZSB9IGZyb20gJ0AvbW9kZWxzL1JvbGUuanMnO1xuaW1wb3J0IHsgVXNlckVudGl0eVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvZW50aXRpZXMvVXNlckVudGl0eVNlcnZpY2UuanMnO1xuaW1wb3J0IHR5cGUgeyBHbG9iYWxFdmVudHMgfSBmcm9tICdAL2NvcmUvR2xvYmFsRXZlbnRTZXJ2aWNlLmpzJztcbmltcG9ydCB7IEdsb2JhbEV2ZW50U2VydmljZSB9IGZyb20gJ0AvY29yZS9HbG9iYWxFdmVudFNlcnZpY2UuanMnO1xuaW1wb3J0IHsgSWRTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL0lkU2VydmljZS5qcyc7XG5pbXBvcnQgeyBNb2RlcmF0aW9uTG9nU2VydmljZSB9IGZyb20gJ0AvY29yZS9Nb2RlcmF0aW9uTG9nU2VydmljZS5qcyc7XG5pbXBvcnQgdHlwZSB7IFBhY2tlZCB9IGZyb20gJ0AvbWlzYy9qc29uLXNjaGVtYS5qcyc7XG5pbXBvcnQgeyBGYW5vdXRUaW1lbGluZVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvRmFub3V0VGltZWxpbmVTZXJ2aWNlLmpzJztcbmltcG9ydCB7IE5vdGlmaWNhdGlvblNlcnZpY2UgfSBmcm9tICdAL2NvcmUvTm90aWZpY2F0aW9uU2VydmljZS5qcyc7XG5pbXBvcnQgdHlwZSB7IE9uQXBwbGljYXRpb25TaHV0ZG93biwgT25Nb2R1bGVJbml0IH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuXG4vLyBtaXNza2V5LWpzIOOBriByb2xlUG9saWNpZXMg44Go5ZCM5pyf44GZ44G544GXXG5leHBvcnQgdHlwZSBSb2xlUG9saWNpZXMgPSB7XG5cdGd0bEF2YWlsYWJsZTogYm9vbGVhbjtcblx0bHRsQXZhaWxhYmxlOiBib29sZWFuO1xuXHRjYW5QdWJsaWNOb3RlOiBib29sZWFuO1xuXHRtZW50aW9uTGltaXQ6IG51bWJlcjtcblx0Y2FuSW52aXRlOiBib29sZWFuO1xuXHRpbnZpdGVMaW1pdDogbnVtYmVyO1xuXHRpbnZpdGVMaW1pdEN5Y2xlOiBudW1iZXI7XG5cdGludml0ZUV4cGlyYXRpb25UaW1lOiBudW1iZXI7XG5cdGNhbk1hbmFnZUN1c3RvbUVtb2ppczogYm9vbGVhbjtcblx0Y2FuTWFuYWdlQXZhdGFyRGVjb3JhdGlvbnM6IGJvb2xlYW47XG5cdGNhblNlYXJjaE5vdGVzOiBib29sZWFuO1xuXHRjYW5TZWFyY2hVc2VyczogYm9vbGVhbjtcblx0Y2FuVXNlVHJhbnNsYXRvcjogYm9vbGVhbjtcblx0Y2FuSGlkZUFkczogYm9vbGVhbjtcblx0ZHJpdmVDYXBhY2l0eU1iOiBudW1iZXI7XG5cdG1heEZpbGVTaXplTWI6IG51bWJlcjtcblx0YWx3YXlzTWFya05zZnc6IGJvb2xlYW47XG5cdGNhblVwZGF0ZUJpb01lZGlhOiBib29sZWFuO1xuXHRwaW5MaW1pdDogbnVtYmVyO1xuXHRhbnRlbm5hTGltaXQ6IG51bWJlcjtcblx0d29yZE11dGVMaW1pdDogbnVtYmVyO1xuXHR3ZWJob29rTGltaXQ6IG51bWJlcjtcblx0Y2xpcExpbWl0OiBudW1iZXI7XG5cdG5vdGVFYWNoQ2xpcHNMaW1pdDogbnVtYmVyO1xuXHR1c2VyTGlzdExpbWl0OiBudW1iZXI7XG5cdHVzZXJFYWNoVXNlckxpc3RzTGltaXQ6IG51bWJlcjtcblx0cmF0ZUxpbWl0RmFjdG9yOiBudW1iZXI7XG5cdGF2YXRhckRlY29yYXRpb25MaW1pdDogbnVtYmVyO1xuXHRjYW5JbXBvcnRBbnRlbm5hczogYm9vbGVhbjtcblx0Y2FuSW1wb3J0QmxvY2tpbmc6IGJvb2xlYW47XG5cdGNhbkltcG9ydEZvbGxvd2luZzogYm9vbGVhbjtcblx0Y2FuSW1wb3J0TXV0aW5nOiBib29sZWFuO1xuXHRjYW5JbXBvcnRVc2VyTGlzdHM6IGJvb2xlYW47XG5cdGNoYXRBdmFpbGFiaWxpdHk6ICdhdmFpbGFibGUnIHwgJ3JlYWRvbmx5JyB8ICd1bmF2YWlsYWJsZSc7XG5cdHVwbG9hZGFibGVGaWxlVHlwZXM6IHN0cmluZ1tdO1xuXHRub3RlRHJhZnRMaW1pdDogbnVtYmVyO1xuXHRzY2hlZHVsZWROb3RlTGltaXQ6IG51bWJlcjtcblx0d2F0ZXJtYXJrQXZhaWxhYmxlOiBib29sZWFuO1xufTtcblxuZXhwb3J0IGNvbnN0IERFRkFVTFRfUE9MSUNJRVM6IFJvbGVQb2xpY2llcyA9IHtcblx0Z3RsQXZhaWxhYmxlOiB0cnVlLFxuXHRsdGxBdmFpbGFibGU6IHRydWUsXG5cdGNhblB1YmxpY05vdGU6IHRydWUsXG5cdG1lbnRpb25MaW1pdDogMjAsXG5cdGNhbkludml0ZTogZmFsc2UsXG5cdGludml0ZUxpbWl0OiAwLFxuXHRpbnZpdGVMaW1pdEN5Y2xlOiA2MCAqIDI0ICogNyxcblx0aW52aXRlRXhwaXJhdGlvblRpbWU6IDAsXG5cdGNhbk1hbmFnZUN1c3RvbUVtb2ppczogZmFsc2UsXG5cdGNhbk1hbmFnZUF2YXRhckRlY29yYXRpb25zOiBmYWxzZSxcblx0Y2FuU2VhcmNoTm90ZXM6IGZhbHNlLFxuXHRjYW5TZWFyY2hVc2VyczogdHJ1ZSxcblx0Y2FuVXNlVHJhbnNsYXRvcjogdHJ1ZSxcblx0Y2FuSGlkZUFkczogZmFsc2UsXG5cdGRyaXZlQ2FwYWNpdHlNYjogMTAwLFxuXHRtYXhGaWxlU2l6ZU1iOiAzMCxcblx0YWx3YXlzTWFya05zZnc6IGZhbHNlLFxuXHRjYW5VcGRhdGVCaW9NZWRpYTogdHJ1ZSxcblx0cGluTGltaXQ6IDUsXG5cdGFudGVubmFMaW1pdDogNSxcblx0d29yZE11dGVMaW1pdDogMjAwLFxuXHR3ZWJob29rTGltaXQ6IDMsXG5cdGNsaXBMaW1pdDogMTAsXG5cdG5vdGVFYWNoQ2xpcHNMaW1pdDogMjAwLFxuXHR1c2VyTGlzdExpbWl0OiAxMCxcblx0dXNlckVhY2hVc2VyTGlzdHNMaW1pdDogNTAsXG5cdHJhdGVMaW1pdEZhY3RvcjogMSxcblx0YXZhdGFyRGVjb3JhdGlvbkxpbWl0OiAxLFxuXHRjYW5JbXBvcnRBbnRlbm5hczogZmFsc2UsXG5cdGNhbkltcG9ydEJsb2NraW5nOiBmYWxzZSxcblx0Y2FuSW1wb3J0Rm9sbG93aW5nOiBmYWxzZSxcblx0Y2FuSW1wb3J0TXV0aW5nOiBmYWxzZSxcblx0Y2FuSW1wb3J0VXNlckxpc3RzOiBmYWxzZSxcblx0Y2hhdEF2YWlsYWJpbGl0eTogJ2F2YWlsYWJsZScsXG5cdHVwbG9hZGFibGVGaWxlVHlwZXM6IFtcblx0XHQndGV4dC8qJyxcblx0XHQnYXBwbGljYXRpb24vanNvbicsXG5cdFx0J2ltYWdlLyonLFxuXHRcdCd2aWRlby8qJyxcblx0XHQnYXVkaW8vKicsXG5cdF0sXG5cdG5vdGVEcmFmdExpbWl0OiAxMCxcblx0c2NoZWR1bGVkTm90ZUxpbWl0OiAxLFxuXHR3YXRlcm1hcmtBdmFpbGFibGU6IHRydWUsXG59O1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgY2xhc3MgUm9sZVNlcnZpY2UgaW1wbGVtZW50cyBPbkFwcGxpY2F0aW9uU2h1dGRvd24sIE9uTW9kdWxlSW5pdCB7XG5cdHByaXZhdGUgcm9sZXNDYWNoZTogTWVtb3J5U2luZ2xlQ2FjaGU8TWlSb2xlW10+O1xuXHRwcml2YXRlIHJvbGVBc3NpZ25tZW50QnlVc2VySWRDYWNoZTogTWVtb3J5S1ZDYWNoZTxNaVJvbGVBc3NpZ25tZW50W10+O1xuXHRwcml2YXRlIG5vdGlmaWNhdGlvblNlcnZpY2U6IE5vdGlmaWNhdGlvblNlcnZpY2U7XG5cblx0cHVibGljIHN0YXRpYyBBbHJlYWR5QXNzaWduZWRFcnJvciA9IGNsYXNzIGV4dGVuZHMgRXJyb3Ige307XG5cdHB1YmxpYyBzdGF0aWMgTm90QXNzaWduZWRFcnJvciA9IGNsYXNzIGV4dGVuZHMgRXJyb3Ige307XG5cblx0Y29uc3RydWN0b3IoXG5cdFx0cHJpdmF0ZSBtb2R1bGVSZWY6IE1vZHVsZVJlZixcblxuXHRcdEBJbmplY3QoREkubWV0YSlcblx0XHRwcml2YXRlIG1ldGE6IE1pTWV0YSxcblxuXHRcdEBJbmplY3QoREkucmVkaXNGb3JUaW1lbGluZXMpXG5cdFx0cHJpdmF0ZSByZWRpc0ZvclRpbWVsaW5lczogUmVkaXMuUmVkaXMsXG5cblx0XHRASW5qZWN0KERJLnJlZGlzRm9yU3ViKVxuXHRcdHByaXZhdGUgcmVkaXNGb3JTdWI6IFJlZGlzLlJlZGlzLFxuXG5cdFx0QEluamVjdChESS51c2Vyc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSB1c2Vyc1JlcG9zaXRvcnk6IFVzZXJzUmVwb3NpdG9yeSxcblxuXHRcdEBJbmplY3QoREkucm9sZXNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgcm9sZXNSZXBvc2l0b3J5OiBSb2xlc1JlcG9zaXRvcnksXG5cblx0XHRASW5qZWN0KERJLnJvbGVBc3NpZ25tZW50c1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSByb2xlQXNzaWdubWVudHNSZXBvc2l0b3J5OiBSb2xlQXNzaWdubWVudHNSZXBvc2l0b3J5LFxuXG5cdFx0cHJpdmF0ZSBjYWNoZVNlcnZpY2U6IENhY2hlU2VydmljZSxcblx0XHRwcml2YXRlIHVzZXJFbnRpdHlTZXJ2aWNlOiBVc2VyRW50aXR5U2VydmljZSxcblx0XHRwcml2YXRlIGdsb2JhbEV2ZW50U2VydmljZTogR2xvYmFsRXZlbnRTZXJ2aWNlLFxuXHRcdHByaXZhdGUgaWRTZXJ2aWNlOiBJZFNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBtb2RlcmF0aW9uTG9nU2VydmljZTogTW9kZXJhdGlvbkxvZ1NlcnZpY2UsXG5cdFx0cHJpdmF0ZSBmYW5vdXRUaW1lbGluZVNlcnZpY2U6IEZhbm91dFRpbWVsaW5lU2VydmljZSxcblx0KSB7XG5cdFx0dGhpcy5yb2xlc0NhY2hlID0gbmV3IE1lbW9yeVNpbmdsZUNhY2hlPE1pUm9sZVtdPigxMDAwICogNjAgKiA2MCk7IC8vIDFoXG5cdFx0dGhpcy5yb2xlQXNzaWdubWVudEJ5VXNlcklkQ2FjaGUgPSBuZXcgTWVtb3J5S1ZDYWNoZTxNaVJvbGVBc3NpZ25tZW50W10+KDEwMDAgKiA2MCAqIDUpOyAvLyA1bVxuXG5cdFx0dGhpcy5yZWRpc0ZvclN1Yi5vbignbWVzc2FnZScsIHRoaXMub25NZXNzYWdlKTtcblx0fVxuXG5cdGFzeW5jIG9uTW9kdWxlSW5pdCgpIHtcblx0XHR0aGlzLm5vdGlmaWNhdGlvblNlcnZpY2UgPSB0aGlzLm1vZHVsZVJlZi5nZXQoTm90aWZpY2F0aW9uU2VydmljZS5uYW1lKTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwcml2YXRlIGFzeW5jIG9uTWVzc2FnZShfOiBzdHJpbmcsIGRhdGE6IHN0cmluZyk6IFByb21pc2U8dm9pZD4ge1xuXHRcdGNvbnN0IG9iaiA9IEpTT04ucGFyc2UoZGF0YSk7XG5cblx0XHRpZiAob2JqLmNoYW5uZWwgPT09ICdpbnRlcm5hbCcpIHtcblx0XHRcdGNvbnN0IHsgdHlwZSwgYm9keSB9ID0gb2JqLm1lc3NhZ2UgYXMgR2xvYmFsRXZlbnRzWydpbnRlcm5hbCddWydwYXlsb2FkJ107XG5cdFx0XHRzd2l0Y2ggKHR5cGUpIHtcblx0XHRcdFx0Y2FzZSAncm9sZUNyZWF0ZWQnOiB7XG5cdFx0XHRcdFx0Y29uc3QgY2FjaGVkID0gdGhpcy5yb2xlc0NhY2hlLmdldCgpO1xuXHRcdFx0XHRcdGlmIChjYWNoZWQpIHtcblx0XHRcdFx0XHRcdGNhY2hlZC5wdXNoKHtcblx0XHRcdFx0XHRcdFx0Li4uYm9keSxcblx0XHRcdFx0XHRcdFx0dXBkYXRlZEF0OiBuZXcgRGF0ZShib2R5LnVwZGF0ZWRBdCksXG5cdFx0XHRcdFx0XHRcdGxhc3RVc2VkQXQ6IG5ldyBEYXRlKGJvZHkubGFzdFVzZWRBdCksXG5cdFx0XHRcdFx0XHR9KTtcblx0XHRcdFx0XHR9XG5cdFx0XHRcdFx0YnJlYWs7XG5cdFx0XHRcdH1cblx0XHRcdFx0Y2FzZSAncm9sZVVwZGF0ZWQnOiB7XG5cdFx0XHRcdFx0Y29uc3QgY2FjaGVkID0gdGhpcy5yb2xlc0NhY2hlLmdldCgpO1xuXHRcdFx0XHRcdGlmIChjYWNoZWQpIHtcblx0XHRcdFx0XHRcdGNvbnN0IGkgPSBjYWNoZWQuZmluZEluZGV4KHggPT4geC5pZCA9PT0gYm9keS5pZCk7XG5cdFx0XHRcdFx0XHRpZiAoaSA+IC0xKSB7XG5cdFx0XHRcdFx0XHRcdGNhY2hlZFtpXSA9IHtcblx0XHRcdFx0XHRcdFx0XHQuLi5ib2R5LFxuXHRcdFx0XHRcdFx0XHRcdHVwZGF0ZWRBdDogbmV3IERhdGUoYm9keS51cGRhdGVkQXQpLFxuXHRcdFx0XHRcdFx0XHRcdGxhc3RVc2VkQXQ6IG5ldyBEYXRlKGJvZHkubGFzdFVzZWRBdCksXG5cdFx0XHRcdFx0XHRcdH07XG5cdFx0XHRcdFx0XHR9XG5cdFx0XHRcdFx0fVxuXHRcdFx0XHRcdGJyZWFrO1xuXHRcdFx0XHR9XG5cdFx0XHRcdGNhc2UgJ3JvbGVEZWxldGVkJzoge1xuXHRcdFx0XHRcdGNvbnN0IGNhY2hlZCA9IHRoaXMucm9sZXNDYWNoZS5nZXQoKTtcblx0XHRcdFx0XHRpZiAoY2FjaGVkKSB7XG5cdFx0XHRcdFx0XHR0aGlzLnJvbGVzQ2FjaGUuc2V0KGNhY2hlZC5maWx0ZXIoeCA9PiB4LmlkICE9PSBib2R5LmlkKSk7XG5cdFx0XHRcdFx0fVxuXHRcdFx0XHRcdGJyZWFrO1xuXHRcdFx0XHR9XG5cdFx0XHRcdGNhc2UgJ3VzZXJSb2xlQXNzaWduZWQnOiB7XG5cdFx0XHRcdFx0Y29uc3QgY2FjaGVkID0gdGhpcy5yb2xlQXNzaWdubWVudEJ5VXNlcklkQ2FjaGUuZ2V0KGJvZHkudXNlcklkKTtcblx0XHRcdFx0XHRpZiAoY2FjaGVkKSB7XG5cdFx0XHRcdFx0XHRjYWNoZWQucHVzaCh7IC8vIFRPRE86IOOBk+OBruOBguOBn+OCiuOBruODh+OCt+ODquOCouODqeOCpOOCuuWHpueQhuOBr+WQhG1vZGVs44OV44Kh44Kk44Or5YaF44Gr6Zai5pWw44Go44GX44GmZXhwb3J044GX44Gf44GEXG5cdFx0XHRcdFx0XHRcdC4uLmJvZHksXG5cdFx0XHRcdFx0XHRcdGV4cGlyZXNBdDogYm9keS5leHBpcmVzQXQgPyBuZXcgRGF0ZShib2R5LmV4cGlyZXNBdCkgOiBudWxsLFxuXHRcdFx0XHRcdFx0XHR1c2VyOiBudWxsLCAvLyBqb2lu44Gq44Kr44Op44Og44Gv6YCa5bi45Y+W44Gj44Gm44GT44Gq44GE44Gu44GnXG5cdFx0XHRcdFx0XHRcdHJvbGU6IG51bGwsIC8vIGpvaW7jgarjgqvjg6njg6Djga/pgJrluLjlj5bjgaPjgabjgZPjgarjgYTjga7jgadcblx0XHRcdFx0XHRcdH0pO1xuXHRcdFx0XHRcdH1cblx0XHRcdFx0XHRicmVhaztcblx0XHRcdFx0fVxuXHRcdFx0XHRjYXNlICd1c2VyUm9sZVVuYXNzaWduZWQnOiB7XG5cdFx0XHRcdFx0Y29uc3QgY2FjaGVkID0gdGhpcy5yb2xlQXNzaWdubWVudEJ5VXNlcklkQ2FjaGUuZ2V0KGJvZHkudXNlcklkKTtcblx0XHRcdFx0XHRpZiAoY2FjaGVkKSB7XG5cdFx0XHRcdFx0XHR0aGlzLnJvbGVBc3NpZ25tZW50QnlVc2VySWRDYWNoZS5zZXQoYm9keS51c2VySWQsIGNhY2hlZC5maWx0ZXIoeCA9PiB4LmlkICE9PSBib2R5LmlkKSk7XG5cdFx0XHRcdFx0fVxuXHRcdFx0XHRcdGJyZWFrO1xuXHRcdFx0XHR9XG5cdFx0XHRcdGRlZmF1bHQ6XG5cdFx0XHRcdFx0YnJlYWs7XG5cdFx0XHR9XG5cdFx0fVxuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHByaXZhdGUgZXZhbENvbmQodXNlcjogTWlVc2VyLCByb2xlczogTWlSb2xlW10sIHZhbHVlOiBSb2xlQ29uZEZvcm11bGFWYWx1ZSk6IGJvb2xlYW4ge1xuXHRcdHRyeSB7XG5cdFx0XHRzd2l0Y2ggKHZhbHVlLnR5cGUpIHtcblx0XHRcdFx0Ly8g772e44GL44Gk772eXG5cdFx0XHRcdGNhc2UgJ2FuZCc6IHtcblx0XHRcdFx0XHRyZXR1cm4gdmFsdWUudmFsdWVzLmV2ZXJ5KHYgPT4gdGhpcy5ldmFsQ29uZCh1c2VyLCByb2xlcywgdikpO1xuXHRcdFx0XHR9XG5cdFx0XHRcdC8vIO+9nuOBvuOBn+OBr++9nlxuXHRcdFx0XHRjYXNlICdvcic6IHtcblx0XHRcdFx0XHRyZXR1cm4gdmFsdWUudmFsdWVzLnNvbWUodiA9PiB0aGlzLmV2YWxDb25kKHVzZXIsIHJvbGVzLCB2KSk7XG5cdFx0XHRcdH1cblx0XHRcdFx0Ly8g772e44Gn44Gv44Gq44GEXG5cdFx0XHRcdGNhc2UgJ25vdCc6IHtcblx0XHRcdFx0XHRyZXR1cm4gIXRoaXMuZXZhbENvbmQodXNlciwgcm9sZXMsIHZhbHVlLnZhbHVlKTtcblx0XHRcdFx0fVxuXHRcdFx0XHQvLyDjg57jg4vjg6XjgqLjg6vjg63jg7zjg6vjgYzjgqLjgrXjgqTjg7PjgZXjgozjgabjgYTjgotcblx0XHRcdFx0Y2FzZSAncm9sZUFzc2lnbmVkVG8nOiB7XG5cdFx0XHRcdFx0cmV0dXJuIHJvbGVzLnNvbWUociA9PiByLmlkID09PSB2YWx1ZS5yb2xlSWQpO1xuXHRcdFx0XHR9XG5cdFx0XHRcdC8vIOODreODvOOCq+ODq+ODpuODvOOCtuOBruOBv1xuXHRcdFx0XHRjYXNlICdpc0xvY2FsJzoge1xuXHRcdFx0XHRcdHJldHVybiB0aGlzLnVzZXJFbnRpdHlTZXJ2aWNlLmlzTG9jYWxVc2VyKHVzZXIpO1xuXHRcdFx0XHR9XG5cdFx0XHRcdC8vIOODquODouODvOODiOODpuODvOOCtuOBruOBv1xuXHRcdFx0XHRjYXNlICdpc1JlbW90ZSc6IHtcblx0XHRcdFx0XHRyZXR1cm4gdGhpcy51c2VyRW50aXR5U2VydmljZS5pc1JlbW90ZVVzZXIodXNlcik7XG5cdFx0XHRcdH1cblx0XHRcdFx0Ly8g44K144K544Oa44Oz44OJ5riI44G/44Om44O844K244Gn44GC44KLXG5cdFx0XHRcdGNhc2UgJ2lzU3VzcGVuZGVkJzoge1xuXHRcdFx0XHRcdHJldHVybiB1c2VyLmlzU3VzcGVuZGVkO1xuXHRcdFx0XHR9XG5cdFx0XHRcdC8vIOmNteOCouOCq+OCpuODs+ODiOODpuODvOOCtuOBp+OBguOCi1xuXHRcdFx0XHRjYXNlICdpc0xvY2tlZCc6IHtcblx0XHRcdFx0XHRyZXR1cm4gdXNlci5pc0xvY2tlZDtcblx0XHRcdFx0fVxuXHRcdFx0XHQvLyBib3Tjg6bjg7zjgrbjgafjgYLjgotcblx0XHRcdFx0Y2FzZSAnaXNCb3QnOiB7XG5cdFx0XHRcdFx0cmV0dXJuIHVzZXIuaXNCb3Q7XG5cdFx0XHRcdH1cblx0XHRcdFx0Ly8g54yr44Gn44GC44KLXG5cdFx0XHRcdGNhc2UgJ2lzQ2F0Jzoge1xuXHRcdFx0XHRcdHJldHVybiB1c2VyLmlzQ2F0O1xuXHRcdFx0XHR9XG5cdFx0XHRcdC8vIOOAjOODpuODvOOCtuOCkuimi+OBpOOBkeOChOOBmeOBj+OBmeOCi+OAjeOBjOacieWKueOBquOCouOCq+OCpuODs+ODiFxuXHRcdFx0XHRjYXNlICdpc0V4cGxvcmFibGUnOiB7XG5cdFx0XHRcdFx0cmV0dXJuIHVzZXIuaXNFeHBsb3JhYmxlO1xuXHRcdFx0XHR9XG5cdFx0XHRcdC8vIOODpuODvOOCtuOBjOS9nOaIkOOBleOCjOOBpuOBi+OCieaMh+Wumuacn+mWk+e1jOmBjuOBl+OBn1xuXHRcdFx0XHRjYXNlICdjcmVhdGVkTGVzc1RoYW4nOiB7XG5cdFx0XHRcdFx0cmV0dXJuIHRoaXMuaWRTZXJ2aWNlLnBhcnNlKHVzZXIuaWQpLmRhdGUuZ2V0VGltZSgpID4gKERhdGUubm93KCkgLSAodmFsdWUuc2VjICogMTAwMCkpO1xuXHRcdFx0XHR9XG5cdFx0XHRcdC8vIOODpuODvOOCtuOBjOS9nOaIkOOBleOCjOOBpuOBi+OCieaMh+Wumuacn+mWk+e1jOOBo+OBpuOBhOOBquOBhFxuXHRcdFx0XHRjYXNlICdjcmVhdGVkTW9yZVRoYW4nOiB7XG5cdFx0XHRcdFx0cmV0dXJuIHRoaXMuaWRTZXJ2aWNlLnBhcnNlKHVzZXIuaWQpLmRhdGUuZ2V0VGltZSgpIDwgKERhdGUubm93KCkgLSAodmFsdWUuc2VjICogMTAwMCkpO1xuXHRcdFx0XHR9XG5cdFx0XHRcdC8vIOODleOCqeODreODr+ODvOaVsOOBjOaMh+WumuWApOS7peS4i1xuXHRcdFx0XHRjYXNlICdmb2xsb3dlcnNMZXNzVGhhbk9yRXEnOiB7XG5cdFx0XHRcdFx0cmV0dXJuIHVzZXIuZm9sbG93ZXJzQ291bnQgPD0gdmFsdWUudmFsdWU7XG5cdFx0XHRcdH1cblx0XHRcdFx0Ly8g44OV44Kp44Ot44Ov44O85pWw44GM5oyH5a6a5YCk5Lul5LiKXG5cdFx0XHRcdGNhc2UgJ2ZvbGxvd2Vyc01vcmVUaGFuT3JFcSc6IHtcblx0XHRcdFx0XHRyZXR1cm4gdXNlci5mb2xsb3dlcnNDb3VudCA+PSB2YWx1ZS52YWx1ZTtcblx0XHRcdFx0fVxuXHRcdFx0XHQvLyDjg5Xjgqnjg63jg7zmlbDjgYzmjIflrprlgKTku6XkuItcblx0XHRcdFx0Y2FzZSAnZm9sbG93aW5nTGVzc1RoYW5PckVxJzoge1xuXHRcdFx0XHRcdHJldHVybiB1c2VyLmZvbGxvd2luZ0NvdW50IDw9IHZhbHVlLnZhbHVlO1xuXHRcdFx0XHR9XG5cdFx0XHRcdC8vIOODleOCqeODreODvOaVsOOBjOaMh+WumuWApOS7peS4ilxuXHRcdFx0XHRjYXNlICdmb2xsb3dpbmdNb3JlVGhhbk9yRXEnOiB7XG5cdFx0XHRcdFx0cmV0dXJuIHVzZXIuZm9sbG93aW5nQ291bnQgPj0gdmFsdWUudmFsdWU7XG5cdFx0XHRcdH1cblx0XHRcdFx0Ly8g44OO44O844OI5pWw44GM5oyH5a6a5YCk5Lul5LiLXG5cdFx0XHRcdGNhc2UgJ25vdGVzTGVzc1RoYW5PckVxJzoge1xuXHRcdFx0XHRcdHJldHVybiB1c2VyLm5vdGVzQ291bnQgPD0gdmFsdWUudmFsdWU7XG5cdFx0XHRcdH1cblx0XHRcdFx0Ly8g44OO44O844OI5pWw44GM5oyH5a6a5YCk5Lul5LiKXG5cdFx0XHRcdGNhc2UgJ25vdGVzTW9yZVRoYW5PckVxJzoge1xuXHRcdFx0XHRcdHJldHVybiB1c2VyLm5vdGVzQ291bnQgPj0gdmFsdWUudmFsdWU7XG5cdFx0XHRcdH1cblx0XHRcdFx0ZGVmYXVsdDpcblx0XHRcdFx0XHRyZXR1cm4gZmFsc2U7XG5cdFx0XHR9XG5cdFx0fSBjYXRjaCAoXykge1xuXHRcdFx0Ly8gVE9ETzogbG9nIGVycm9yXG5cdFx0XHRyZXR1cm4gZmFsc2U7XG5cdFx0fVxuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyBnZXRSb2xlcygpIHtcblx0XHRjb25zdCByb2xlcyA9IGF3YWl0IHRoaXMucm9sZXNDYWNoZS5mZXRjaCgoKSA9PiB0aGlzLnJvbGVzUmVwb3NpdG9yeS5maW5kQnkoe30pKTtcblx0XHRyZXR1cm4gcm9sZXM7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIGdldFVzZXJBc3NpZ25zKHVzZXJJZDogTWlVc2VyWydpZCddKSB7XG5cdFx0Y29uc3Qgbm93ID0gRGF0ZS5ub3coKTtcblx0XHRsZXQgYXNzaWducyA9IGF3YWl0IHRoaXMucm9sZUFzc2lnbm1lbnRCeVVzZXJJZENhY2hlLmZldGNoKHVzZXJJZCwgKCkgPT4gdGhpcy5yb2xlQXNzaWdubWVudHNSZXBvc2l0b3J5LmZpbmRCeSh7IHVzZXJJZCB9KSk7XG5cdFx0Ly8g5pyf6ZmQ5YiH44KM44Gu44Ot44O844Or44KS6Zmk5aSWXG5cdFx0YXNzaWducyA9IGFzc2lnbnMuZmlsdGVyKGEgPT4gYS5leHBpcmVzQXQgPT0gbnVsbCB8fCAoYS5leHBpcmVzQXQuZ2V0VGltZSgpID4gbm93KSk7XG5cdFx0cmV0dXJuIGFzc2lnbnM7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIGdldFVzZXJSb2xlcyh1c2VySWQ6IE1pVXNlclsnaWQnXSkge1xuXHRcdGNvbnN0IHJvbGVzID0gYXdhaXQgdGhpcy5yb2xlc0NhY2hlLmZldGNoKCgpID0+IHRoaXMucm9sZXNSZXBvc2l0b3J5LmZpbmRCeSh7fSkpO1xuXHRcdGNvbnN0IGFzc2lnbnMgPSBhd2FpdCB0aGlzLmdldFVzZXJBc3NpZ25zKHVzZXJJZCk7XG5cdFx0Y29uc3QgYXNzaWduZWRSb2xlcyA9IHJvbGVzLmZpbHRlcihyID0+IGFzc2lnbnMubWFwKHggPT4geC5yb2xlSWQpLmluY2x1ZGVzKHIuaWQpKTtcblx0XHRjb25zdCB1c2VyID0gcm9sZXMuc29tZShyID0+IHIudGFyZ2V0ID09PSAnY29uZGl0aW9uYWwnKSA/IGF3YWl0IHRoaXMuY2FjaGVTZXJ2aWNlLmZpbmRVc2VyQnlJZCh1c2VySWQpIDogbnVsbDtcblx0XHRjb25zdCBtYXRjaGVkQ29uZFJvbGVzID0gcm9sZXMuZmlsdGVyKHIgPT4gci50YXJnZXQgPT09ICdjb25kaXRpb25hbCcgJiYgdGhpcy5ldmFsQ29uZCh1c2VyISwgYXNzaWduZWRSb2xlcywgci5jb25kRm9ybXVsYSkpO1xuXHRcdHJldHVybiBbLi4uYXNzaWduZWRSb2xlcywgLi4ubWF0Y2hlZENvbmRSb2xlc107XG5cdH1cblxuXHQvKipcblx0ICog5oyH5a6a44Om44O844K244O844Gu44OQ44OD44K444Ot44O844Or5LiA6Kan5Y+W5b6XXG5cdCAqL1xuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIGdldFVzZXJCYWRnZVJvbGVzKHVzZXJJZDogTWlVc2VyWydpZCddKSB7XG5cdFx0Y29uc3Qgbm93ID0gRGF0ZS5ub3coKTtcblx0XHRsZXQgYXNzaWducyA9IGF3YWl0IHRoaXMucm9sZUFzc2lnbm1lbnRCeVVzZXJJZENhY2hlLmZldGNoKHVzZXJJZCwgKCkgPT4gdGhpcy5yb2xlQXNzaWdubWVudHNSZXBvc2l0b3J5LmZpbmRCeSh7IHVzZXJJZCB9KSk7XG5cdFx0Ly8g5pyf6ZmQ5YiH44KM44Gu44Ot44O844Or44KS6Zmk5aSWXG5cdFx0YXNzaWducyA9IGFzc2lnbnMuZmlsdGVyKGEgPT4gYS5leHBpcmVzQXQgPT0gbnVsbCB8fCAoYS5leHBpcmVzQXQuZ2V0VGltZSgpID4gbm93KSk7XG5cdFx0Y29uc3Qgcm9sZXMgPSBhd2FpdCB0aGlzLnJvbGVzQ2FjaGUuZmV0Y2goKCkgPT4gdGhpcy5yb2xlc1JlcG9zaXRvcnkuZmluZEJ5KHt9KSk7XG5cdFx0Y29uc3QgYXNzaWduZWRSb2xlcyA9IHJvbGVzLmZpbHRlcihyID0+IGFzc2lnbnMubWFwKHggPT4geC5yb2xlSWQpLmluY2x1ZGVzKHIuaWQpKTtcblx0XHRjb25zdCBhc3NpZ25lZEJhZGdlUm9sZXMgPSBhc3NpZ25lZFJvbGVzLmZpbHRlcihyID0+IHIuYXNCYWRnZSk7XG5cdFx0Y29uc3QgYmFkZ2VDb25kUm9sZXMgPSByb2xlcy5maWx0ZXIociA9PiByLmFzQmFkZ2UgJiYgKHIudGFyZ2V0ID09PSAnY29uZGl0aW9uYWwnKSk7XG5cdFx0aWYgKGJhZGdlQ29uZFJvbGVzLmxlbmd0aCA+IDApIHtcblx0XHRcdGNvbnN0IHVzZXIgPSByb2xlcy5zb21lKHIgPT4gci50YXJnZXQgPT09ICdjb25kaXRpb25hbCcpID8gYXdhaXQgdGhpcy5jYWNoZVNlcnZpY2UuZmluZFVzZXJCeUlkKHVzZXJJZCkgOiBudWxsO1xuXHRcdFx0Y29uc3QgbWF0Y2hlZEJhZGdlQ29uZFJvbGVzID0gYmFkZ2VDb25kUm9sZXMuZmlsdGVyKHIgPT4gdGhpcy5ldmFsQ29uZCh1c2VyISwgYXNzaWduZWRSb2xlcywgci5jb25kRm9ybXVsYSkpO1xuXHRcdFx0cmV0dXJuIFsuLi5hc3NpZ25lZEJhZGdlUm9sZXMsIC4uLm1hdGNoZWRCYWRnZUNvbmRSb2xlc107XG5cdFx0fSBlbHNlIHtcblx0XHRcdHJldHVybiBhc3NpZ25lZEJhZGdlUm9sZXM7XG5cdFx0fVxuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyBnZXRVc2VyUG9saWNpZXModXNlcklkOiBNaVVzZXJbJ2lkJ10gfCBudWxsKTogUHJvbWlzZTxSb2xlUG9saWNpZXM+IHtcblx0XHRjb25zdCBiYXNlUG9saWNpZXMgPSB7IC4uLkRFRkFVTFRfUE9MSUNJRVMsIC4uLnRoaXMubWV0YS5wb2xpY2llcyB9O1xuXG5cdFx0aWYgKHVzZXJJZCA9PSBudWxsKSByZXR1cm4gYmFzZVBvbGljaWVzO1xuXG5cdFx0Y29uc3Qgcm9sZXMgPSBhd2FpdCB0aGlzLmdldFVzZXJSb2xlcyh1c2VySWQpO1xuXG5cdFx0ZnVuY3Rpb24gY2FsYzxUIGV4dGVuZHMga2V5b2YgUm9sZVBvbGljaWVzPihuYW1lOiBULCBhZ2dyZWdhdGU6ICh2YWx1ZXM6IFJvbGVQb2xpY2llc1tUXVtdKSA9PiBSb2xlUG9saWNpZXNbVF0pIHtcblx0XHRcdGlmIChyb2xlcy5sZW5ndGggPT09IDApIHJldHVybiBiYXNlUG9saWNpZXNbbmFtZV07XG5cblx0XHRcdGNvbnN0IHBvbGljaWVzID0gcm9sZXMubWFwKHJvbGUgPT4gcm9sZS5wb2xpY2llc1tuYW1lXSA/PyB7IHByaW9yaXR5OiAwLCB1c2VEZWZhdWx0OiB0cnVlIH0pO1xuXG5cdFx0XHRjb25zdCBwMiA9IHBvbGljaWVzLmZpbHRlcihwb2xpY3kgPT4gcG9saWN5LnByaW9yaXR5ID09PSAyKTtcblx0XHRcdGlmIChwMi5sZW5ndGggPiAwKSByZXR1cm4gYWdncmVnYXRlKHAyLm1hcChwb2xpY3kgPT4gcG9saWN5LnVzZURlZmF1bHQgPyBiYXNlUG9saWNpZXNbbmFtZV0gOiBwb2xpY3kudmFsdWUpKTtcblxuXHRcdFx0Y29uc3QgcDEgPSBwb2xpY2llcy5maWx0ZXIocG9saWN5ID0+IHBvbGljeS5wcmlvcml0eSA9PT0gMSk7XG5cdFx0XHRpZiAocDEubGVuZ3RoID4gMCkgcmV0dXJuIGFnZ3JlZ2F0ZShwMS5tYXAocG9saWN5ID0+IHBvbGljeS51c2VEZWZhdWx0ID8gYmFzZVBvbGljaWVzW25hbWVdIDogcG9saWN5LnZhbHVlKSk7XG5cblx0XHRcdHJldHVybiBhZ2dyZWdhdGUocG9saWNpZXMubWFwKHBvbGljeSA9PiBwb2xpY3kudXNlRGVmYXVsdCA/IGJhc2VQb2xpY2llc1tuYW1lXSA6IHBvbGljeS52YWx1ZSkpO1xuXHRcdH1cblxuXHRcdGZ1bmN0aW9uIGFnZ3JlZ2F0ZUNoYXRBdmFpbGFiaWxpdHkodnM6IFJvbGVQb2xpY2llc1snY2hhdEF2YWlsYWJpbGl0eSddW10pIHtcblx0XHRcdGlmICh2cy5zb21lKHYgPT4gdiA9PT0gJ2F2YWlsYWJsZScpKSByZXR1cm4gJ2F2YWlsYWJsZSc7XG5cdFx0XHRpZiAodnMuc29tZSh2ID0+IHYgPT09ICdyZWFkb25seScpKSByZXR1cm4gJ3JlYWRvbmx5Jztcblx0XHRcdHJldHVybiAndW5hdmFpbGFibGUnO1xuXHRcdH1cblxuXHRcdHJldHVybiB7XG5cdFx0XHRndGxBdmFpbGFibGU6IGNhbGMoJ2d0bEF2YWlsYWJsZScsIHZzID0+IHZzLnNvbWUodiA9PiB2ID09PSB0cnVlKSksXG5cdFx0XHRsdGxBdmFpbGFibGU6IGNhbGMoJ2x0bEF2YWlsYWJsZScsIHZzID0+IHZzLnNvbWUodiA9PiB2ID09PSB0cnVlKSksXG5cdFx0XHRjYW5QdWJsaWNOb3RlOiBjYWxjKCdjYW5QdWJsaWNOb3RlJywgdnMgPT4gdnMuc29tZSh2ID0+IHYgPT09IHRydWUpKSxcblx0XHRcdG1lbnRpb25MaW1pdDogY2FsYygnbWVudGlvbkxpbWl0JywgdnMgPT4gTWF0aC5tYXgoLi4udnMpKSxcblx0XHRcdGNhbkludml0ZTogY2FsYygnY2FuSW52aXRlJywgdnMgPT4gdnMuc29tZSh2ID0+IHYgPT09IHRydWUpKSxcblx0XHRcdGludml0ZUxpbWl0OiBjYWxjKCdpbnZpdGVMaW1pdCcsIHZzID0+IE1hdGgubWF4KC4uLnZzKSksXG5cdFx0XHRpbnZpdGVMaW1pdEN5Y2xlOiBjYWxjKCdpbnZpdGVMaW1pdEN5Y2xlJywgdnMgPT4gTWF0aC5tYXgoLi4udnMpKSxcblx0XHRcdGludml0ZUV4cGlyYXRpb25UaW1lOiBjYWxjKCdpbnZpdGVFeHBpcmF0aW9uVGltZScsIHZzID0+IE1hdGgubWF4KC4uLnZzKSksXG5cdFx0XHRjYW5NYW5hZ2VDdXN0b21FbW9qaXM6IGNhbGMoJ2Nhbk1hbmFnZUN1c3RvbUVtb2ppcycsIHZzID0+IHZzLnNvbWUodiA9PiB2ID09PSB0cnVlKSksXG5cdFx0XHRjYW5NYW5hZ2VBdmF0YXJEZWNvcmF0aW9uczogY2FsYygnY2FuTWFuYWdlQXZhdGFyRGVjb3JhdGlvbnMnLCB2cyA9PiB2cy5zb21lKHYgPT4gdiA9PT0gdHJ1ZSkpLFxuXHRcdFx0Y2FuU2VhcmNoTm90ZXM6IGNhbGMoJ2NhblNlYXJjaE5vdGVzJywgdnMgPT4gdnMuc29tZSh2ID0+IHYgPT09IHRydWUpKSxcblx0XHRcdGNhblNlYXJjaFVzZXJzOiBjYWxjKCdjYW5TZWFyY2hVc2VycycsIHZzID0+IHZzLnNvbWUodiA9PiB2ID09PSB0cnVlKSksXG5cdFx0XHRjYW5Vc2VUcmFuc2xhdG9yOiBjYWxjKCdjYW5Vc2VUcmFuc2xhdG9yJywgdnMgPT4gdnMuc29tZSh2ID0+IHYgPT09IHRydWUpKSxcblx0XHRcdGNhbkhpZGVBZHM6IGNhbGMoJ2NhbkhpZGVBZHMnLCB2cyA9PiB2cy5zb21lKHYgPT4gdiA9PT0gdHJ1ZSkpLFxuXHRcdFx0ZHJpdmVDYXBhY2l0eU1iOiBjYWxjKCdkcml2ZUNhcGFjaXR5TWInLCB2cyA9PiBNYXRoLm1heCguLi52cykpLFxuXHRcdFx0bWF4RmlsZVNpemVNYjogY2FsYygnbWF4RmlsZVNpemVNYicsIHZzID0+IE1hdGgubWF4KC4uLnZzKSksXG5cdFx0XHRhbHdheXNNYXJrTnNmdzogY2FsYygnYWx3YXlzTWFya05zZncnLCB2cyA9PiB2cy5zb21lKHYgPT4gdiA9PT0gdHJ1ZSkpLFxuXHRcdFx0Y2FuVXBkYXRlQmlvTWVkaWE6IGNhbGMoJ2NhblVwZGF0ZUJpb01lZGlhJywgdnMgPT4gdnMuc29tZSh2ID0+IHYgPT09IHRydWUpKSxcblx0XHRcdHBpbkxpbWl0OiBjYWxjKCdwaW5MaW1pdCcsIHZzID0+IE1hdGgubWF4KC4uLnZzKSksXG5cdFx0XHRhbnRlbm5hTGltaXQ6IGNhbGMoJ2FudGVubmFMaW1pdCcsIHZzID0+IE1hdGgubWF4KC4uLnZzKSksXG5cdFx0XHR3b3JkTXV0ZUxpbWl0OiBjYWxjKCd3b3JkTXV0ZUxpbWl0JywgdnMgPT4gTWF0aC5tYXgoLi4udnMpKSxcblx0XHRcdHdlYmhvb2tMaW1pdDogY2FsYygnd2ViaG9va0xpbWl0JywgdnMgPT4gTWF0aC5tYXgoLi4udnMpKSxcblx0XHRcdGNsaXBMaW1pdDogY2FsYygnY2xpcExpbWl0JywgdnMgPT4gTWF0aC5tYXgoLi4udnMpKSxcblx0XHRcdG5vdGVFYWNoQ2xpcHNMaW1pdDogY2FsYygnbm90ZUVhY2hDbGlwc0xpbWl0JywgdnMgPT4gTWF0aC5tYXgoLi4udnMpKSxcblx0XHRcdHVzZXJMaXN0TGltaXQ6IGNhbGMoJ3VzZXJMaXN0TGltaXQnLCB2cyA9PiBNYXRoLm1heCguLi52cykpLFxuXHRcdFx0dXNlckVhY2hVc2VyTGlzdHNMaW1pdDogY2FsYygndXNlckVhY2hVc2VyTGlzdHNMaW1pdCcsIHZzID0+IE1hdGgubWF4KC4uLnZzKSksXG5cdFx0XHRyYXRlTGltaXRGYWN0b3I6IGNhbGMoJ3JhdGVMaW1pdEZhY3RvcicsIHZzID0+IE1hdGgubWF4KC4uLnZzKSksXG5cdFx0XHRhdmF0YXJEZWNvcmF0aW9uTGltaXQ6IGNhbGMoJ2F2YXRhckRlY29yYXRpb25MaW1pdCcsIHZzID0+IE1hdGgubWF4KC4uLnZzKSksXG5cdFx0XHRjYW5JbXBvcnRBbnRlbm5hczogY2FsYygnY2FuSW1wb3J0QW50ZW5uYXMnLCB2cyA9PiB2cy5zb21lKHYgPT4gdiA9PT0gdHJ1ZSkpLFxuXHRcdFx0Y2FuSW1wb3J0QmxvY2tpbmc6IGNhbGMoJ2NhbkltcG9ydEJsb2NraW5nJywgdnMgPT4gdnMuc29tZSh2ID0+IHYgPT09IHRydWUpKSxcblx0XHRcdGNhbkltcG9ydEZvbGxvd2luZzogY2FsYygnY2FuSW1wb3J0Rm9sbG93aW5nJywgdnMgPT4gdnMuc29tZSh2ID0+IHYgPT09IHRydWUpKSxcblx0XHRcdGNhbkltcG9ydE11dGluZzogY2FsYygnY2FuSW1wb3J0TXV0aW5nJywgdnMgPT4gdnMuc29tZSh2ID0+IHYgPT09IHRydWUpKSxcblx0XHRcdGNhbkltcG9ydFVzZXJMaXN0czogY2FsYygnY2FuSW1wb3J0VXNlckxpc3RzJywgdnMgPT4gdnMuc29tZSh2ID0+IHYgPT09IHRydWUpKSxcblx0XHRcdGNoYXRBdmFpbGFiaWxpdHk6IGNhbGMoJ2NoYXRBdmFpbGFiaWxpdHknLCBhZ2dyZWdhdGVDaGF0QXZhaWxhYmlsaXR5KSxcblx0XHRcdHVwbG9hZGFibGVGaWxlVHlwZXM6IGNhbGMoJ3VwbG9hZGFibGVGaWxlVHlwZXMnLCB2cyA9PiB7XG5cdFx0XHRcdGNvbnN0IHNldCA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuXHRcdFx0XHRmb3IgKGNvbnN0IHYgb2YgdnMpIHtcblx0XHRcdFx0XHRmb3IgKGNvbnN0IHR5cGUgb2Ygdikge1xuXHRcdFx0XHRcdFx0aWYgKHR5cGUudHJpbSgpID09PSAnJykgY29udGludWU7XG5cdFx0XHRcdFx0XHRzZXQuYWRkKHR5cGUudHJpbSgpKTtcblx0XHRcdFx0XHR9XG5cdFx0XHRcdH1cblx0XHRcdFx0cmV0dXJuIFsuLi5zZXRdO1xuXHRcdFx0fSksXG5cdFx0XHRub3RlRHJhZnRMaW1pdDogY2FsYygnbm90ZURyYWZ0TGltaXQnLCB2cyA9PiBNYXRoLm1heCguLi52cykpLFxuXHRcdFx0c2NoZWR1bGVkTm90ZUxpbWl0OiBjYWxjKCdzY2hlZHVsZWROb3RlTGltaXQnLCB2cyA9PiBNYXRoLm1heCguLi52cykpLFxuXHRcdFx0d2F0ZXJtYXJrQXZhaWxhYmxlOiBjYWxjKCd3YXRlcm1hcmtBdmFpbGFibGUnLCB2cyA9PiB2cy5zb21lKHYgPT4gdiA9PT0gdHJ1ZSkpLFxuXHRcdH07XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIGlzTW9kZXJhdG9yKHVzZXI6IHsgaWQ6IE1pVXNlclsnaWQnXSB9IHwgbnVsbCk6IFByb21pc2U8Ym9vbGVhbj4ge1xuXHRcdGlmICh1c2VyID09IG51bGwpIHJldHVybiBmYWxzZTtcblx0XHRyZXR1cm4gKHRoaXMubWV0YS5yb290VXNlcklkID09PSB1c2VyLmlkKSB8fCAoYXdhaXQgdGhpcy5nZXRVc2VyUm9sZXModXNlci5pZCkpLnNvbWUociA9PiByLmlzTW9kZXJhdG9yIHx8IHIuaXNBZG1pbmlzdHJhdG9yKTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgaXNBZG1pbmlzdHJhdG9yKHVzZXI6IHsgaWQ6IE1pVXNlclsnaWQnXSB9IHwgbnVsbCk6IFByb21pc2U8Ym9vbGVhbj4ge1xuXHRcdGlmICh1c2VyID09IG51bGwpIHJldHVybiBmYWxzZTtcblx0XHRyZXR1cm4gKHRoaXMubWV0YS5yb290VXNlcklkID09PSB1c2VyLmlkKSB8fCAoYXdhaXQgdGhpcy5nZXRVc2VyUm9sZXModXNlci5pZCkpLnNvbWUociA9PiByLmlzQWRtaW5pc3RyYXRvcik7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIGlzRXhwbG9yYWJsZShyb2xlOiB7IGlkOiBNaVJvbGVbJ2lkJ10gfSB8IG51bGwpOiBQcm9taXNlPGJvb2xlYW4+IHtcblx0XHRpZiAocm9sZSA9PSBudWxsKSByZXR1cm4gZmFsc2U7XG5cdFx0Y29uc3QgY2hlY2sgPSBhd2FpdCB0aGlzLnJvbGVzUmVwb3NpdG9yeS5maW5kT25lQnkoeyBpZDogcm9sZS5pZCB9KTtcblx0XHRpZiAoY2hlY2sgPT0gbnVsbCkgcmV0dXJuIGZhbHNlO1xuXHRcdHJldHVybiBjaGVjay5pc0V4cGxvcmFibGU7XG5cdH1cblxuXHQvKipcblx0ICog44Oi44OH44Os44O844K/44O85qip6ZmQ44Gu44Ot44O844Or44GM5Ymy44KK5b2T44Gm44KJ44KM44Gm44GE44KL44Om44O844K2SUTkuIDopqfjgpLlj5blvpfjgZnjgosuXG5cdCAqXG5cdCAqIEBwYXJhbSBvcHRzLmluY2x1ZGVBZG1pbnMg566h55CG6ICF5qip6ZmQ44KC5ZCr44KB44KL44GLKOODh+ODleOCqeODq+ODiDogdHJ1ZSlcblx0ICogQHBhcmFtIG9wdHMuaW5jbHVkZVJvb3Qgcm9vdOODpuODvOOCtuOCguWQq+OCgeOCi+OBiyjjg4fjg5Xjgqnjg6vjg4g6IGZhbHNlKVxuXHQgKiBAcGFyYW0gb3B0cy5leGNsdWRlRXhwaXJlIOacn+mZkOWIh+OCjOOBruODreODvOODq+OCkumZpOWkluOBmeOCi+OBiyjjg4fjg5Xjgqnjg6vjg4g6IGZhbHNlKVxuXHQgKi9cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyBnZXRNb2RlcmF0b3JJZHMob3B0cz86IHtcblx0XHRpbmNsdWRlQWRtaW5zPzogYm9vbGVhbixcblx0XHRpbmNsdWRlUm9vdD86IGJvb2xlYW4sXG5cdFx0ZXhjbHVkZUV4cGlyZT86IGJvb2xlYW4sXG5cdH0pOiBQcm9taXNlPE1pVXNlclsnaWQnXVtdPiB7XG5cdFx0Y29uc3QgaW5jbHVkZUFkbWlucyA9IG9wdHM/LmluY2x1ZGVBZG1pbnMgPz8gdHJ1ZTtcblx0XHRjb25zdCBpbmNsdWRlUm9vdCA9IG9wdHM/LmluY2x1ZGVSb290ID8/IGZhbHNlO1xuXHRcdGNvbnN0IGV4Y2x1ZGVFeHBpcmUgPSBvcHRzPy5leGNsdWRlRXhwaXJlID8/IGZhbHNlO1xuXG5cdFx0Y29uc3Qgcm9sZXMgPSBhd2FpdCB0aGlzLnJvbGVzQ2FjaGUuZmV0Y2goKCkgPT4gdGhpcy5yb2xlc1JlcG9zaXRvcnkuZmluZEJ5KHt9KSk7XG5cdFx0Y29uc3QgbW9kZXJhdG9yUm9sZXMgPSBpbmNsdWRlQWRtaW5zXG5cdFx0XHQ/IHJvbGVzLmZpbHRlcihyID0+IHIuaXNNb2RlcmF0b3IgfHwgci5pc0FkbWluaXN0cmF0b3IpXG5cdFx0XHQ6IHJvbGVzLmZpbHRlcihyID0+IHIuaXNNb2RlcmF0b3IpO1xuXG5cdFx0Y29uc3QgYXNzaWducyA9IG1vZGVyYXRvclJvbGVzLmxlbmd0aCA+IDBcblx0XHRcdD8gYXdhaXQgdGhpcy5yb2xlQXNzaWdubWVudHNSZXBvc2l0b3J5LmZpbmRCeSh7IHJvbGVJZDogSW4obW9kZXJhdG9yUm9sZXMubWFwKHIgPT4gci5pZCkpIH0pXG5cdFx0XHQ6IFtdO1xuXG5cdFx0Ly8gU2V044KS57WM55Sx44GX44Gm6YeN6KSH44KS6Zmk5Y6777yI44Om44O844K2SUTjga/ph43opIfjgZnjgovlj6/og73mgKfjgYzjgYLjgovjga7jgafvvIlcblx0XHRjb25zdCBub3cgPSBEYXRlLm5vdygpO1xuXHRcdGNvbnN0IHJlc3VsdFNldCA9IG5ldyBTZXQoXG5cdFx0XHRhc3NpZ25zXG5cdFx0XHRcdC5maWx0ZXIoaXQgPT5cblx0XHRcdFx0XHQoZXhjbHVkZUV4cGlyZSlcblx0XHRcdFx0XHRcdD8gKGl0LmV4cGlyZXNBdCA9PSBudWxsIHx8IGl0LmV4cGlyZXNBdC5nZXRUaW1lKCkgPiBub3cpXG5cdFx0XHRcdFx0XHQ6IHRydWUsXG5cdFx0XHRcdClcblx0XHRcdFx0Lm1hcChhID0+IGEudXNlcklkKSxcblx0XHQpO1xuXG5cdFx0aWYgKGluY2x1ZGVSb290ICYmIHRoaXMubWV0YS5yb290VXNlcklkKSB7XG5cdFx0XHRyZXN1bHRTZXQuYWRkKHRoaXMubWV0YS5yb290VXNlcklkKTtcblx0XHR9XG5cblx0XHRyZXR1cm4gWy4uLnJlc3VsdFNldF0uc29ydCgoeCwgeSkgPT4geC5sb2NhbGVDb21wYXJlKHkpKTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgZ2V0TW9kZXJhdG9ycyhvcHRzPzoge1xuXHRcdGluY2x1ZGVBZG1pbnM/OiBib29sZWFuLFxuXHRcdGluY2x1ZGVSb290PzogYm9vbGVhbixcblx0XHRleGNsdWRlRXhwaXJlPzogYm9vbGVhbixcblx0fSk6IFByb21pc2U8TWlVc2VyW10+IHtcblx0XHRjb25zdCBpZHMgPSBhd2FpdCB0aGlzLmdldE1vZGVyYXRvcklkcyhvcHRzKTtcblx0XHRyZXR1cm4gaWRzLmxlbmd0aCA+IDBcblx0XHRcdD8gYXdhaXQgdGhpcy51c2Vyc1JlcG9zaXRvcnkuZmluZEJ5KHtcblx0XHRcdFx0aWQ6IEluKGlkcyksXG5cdFx0XHR9KVxuXHRcdFx0OiBbXTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgZ2V0QWRtaW5pc3RyYXRvcklkcygpOiBQcm9taXNlPE1pVXNlclsnaWQnXVtdPiB7XG5cdFx0Y29uc3Qgcm9sZXMgPSBhd2FpdCB0aGlzLnJvbGVzQ2FjaGUuZmV0Y2goKCkgPT4gdGhpcy5yb2xlc1JlcG9zaXRvcnkuZmluZEJ5KHt9KSk7XG5cdFx0Y29uc3QgYWRtaW5pc3RyYXRvclJvbGVzID0gcm9sZXMuZmlsdGVyKHIgPT4gci5pc0FkbWluaXN0cmF0b3IpO1xuXHRcdGNvbnN0IGFzc2lnbnMgPSBhZG1pbmlzdHJhdG9yUm9sZXMubGVuZ3RoID4gMCA/IGF3YWl0IHRoaXMucm9sZUFzc2lnbm1lbnRzUmVwb3NpdG9yeS5maW5kQnkoe1xuXHRcdFx0cm9sZUlkOiBJbihhZG1pbmlzdHJhdG9yUm9sZXMubWFwKHIgPT4gci5pZCkpLFxuXHRcdH0pIDogW107XG5cdFx0Ly8gVE9ETzogaXNSb29044Gq44Ki44Kr44Km44Oz44OI44KC5ZCr44KB44KLXG5cdFx0cmV0dXJuIGFzc2lnbnMubWFwKGEgPT4gYS51c2VySWQpO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyBnZXRBZG1pbmlzdHJhdG9ycygpOiBQcm9taXNlPE1pVXNlcltdPiB7XG5cdFx0Y29uc3QgaWRzID0gYXdhaXQgdGhpcy5nZXRBZG1pbmlzdHJhdG9ySWRzKCk7XG5cdFx0Y29uc3QgdXNlcnMgPSBpZHMubGVuZ3RoID4gMCA/IGF3YWl0IHRoaXMudXNlcnNSZXBvc2l0b3J5LmZpbmRCeSh7XG5cdFx0XHRpZDogSW4oaWRzKSxcblx0XHR9KSA6IFtdO1xuXHRcdHJldHVybiB1c2Vycztcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgYXNzaWduKHVzZXJJZDogTWlVc2VyWydpZCddLCByb2xlSWQ6IE1pUm9sZVsnaWQnXSwgZXhwaXJlc0F0OiBEYXRlIHwgbnVsbCA9IG51bGwsIG1vZGVyYXRvcj86IE1pVXNlcik6IFByb21pc2U8dm9pZD4ge1xuXHRcdGNvbnN0IG5vdyA9IERhdGUubm93KCk7XG5cblx0XHRjb25zdCByb2xlID0gYXdhaXQgdGhpcy5yb2xlc1JlcG9zaXRvcnkuZmluZE9uZUJ5T3JGYWlsKHsgaWQ6IHJvbGVJZCB9KTtcblxuXHRcdGNvbnN0IGV4aXN0aW5nID0gYXdhaXQgdGhpcy5yb2xlQXNzaWdubWVudHNSZXBvc2l0b3J5LmZpbmRPbmVCeSh7XG5cdFx0XHRyb2xlSWQ6IHJvbGVJZCxcblx0XHRcdHVzZXJJZDogdXNlcklkLFxuXHRcdH0pO1xuXG5cdFx0aWYgKGV4aXN0aW5nKSB7XG5cdFx0XHRpZiAoZXhpc3RpbmcuZXhwaXJlc0F0ICYmIChleGlzdGluZy5leHBpcmVzQXQuZ2V0VGltZSgpIDwgbm93KSkge1xuXHRcdFx0XHRhd2FpdCB0aGlzLnJvbGVBc3NpZ25tZW50c1JlcG9zaXRvcnkuZGVsZXRlKHtcblx0XHRcdFx0XHRyb2xlSWQ6IHJvbGVJZCxcblx0XHRcdFx0XHR1c2VySWQ6IHVzZXJJZCxcblx0XHRcdFx0fSk7XG5cdFx0XHR9IGVsc2Uge1xuXHRcdFx0XHR0aHJvdyBuZXcgUm9sZVNlcnZpY2UuQWxyZWFkeUFzc2lnbmVkRXJyb3IoKTtcblx0XHRcdH1cblx0XHR9XG5cblx0XHRjb25zdCBjcmVhdGVkID0gYXdhaXQgdGhpcy5yb2xlQXNzaWdubWVudHNSZXBvc2l0b3J5Lmluc2VydE9uZSh7XG5cdFx0XHRpZDogdGhpcy5pZFNlcnZpY2UuZ2VuKG5vdyksXG5cdFx0XHRleHBpcmVzQXQ6IGV4cGlyZXNBdCxcblx0XHRcdHJvbGVJZDogcm9sZUlkLFxuXHRcdFx0dXNlcklkOiB1c2VySWQsXG5cdFx0fSk7XG5cblx0XHR0aGlzLnJvbGVzUmVwb3NpdG9yeS51cGRhdGUocm9sZUlkLCB7XG5cdFx0XHRsYXN0VXNlZEF0OiBuZXcgRGF0ZSgpLFxuXHRcdH0pO1xuXG5cdFx0dGhpcy5nbG9iYWxFdmVudFNlcnZpY2UucHVibGlzaEludGVybmFsRXZlbnQoJ3VzZXJSb2xlQXNzaWduZWQnLCBjcmVhdGVkKTtcblxuXHRcdGNvbnN0IHVzZXIgPSBhd2FpdCB0aGlzLnVzZXJzUmVwb3NpdG9yeS5maW5kT25lQnlPckZhaWwoeyBpZDogdXNlcklkIH0pO1xuXG5cdFx0aWYgKHJvbGUuaXNQdWJsaWMgJiYgdXNlci5ob3N0ID09PSBudWxsKSB7XG5cdFx0XHR0aGlzLm5vdGlmaWNhdGlvblNlcnZpY2UuY3JlYXRlTm90aWZpY2F0aW9uKHVzZXJJZCwgJ3JvbGVBc3NpZ25lZCcsIHtcblx0XHRcdFx0cm9sZUlkOiByb2xlSWQsXG5cdFx0XHR9KTtcblx0XHR9XG5cblx0XHRpZiAobW9kZXJhdG9yKSB7XG5cdFx0XHR0aGlzLm1vZGVyYXRpb25Mb2dTZXJ2aWNlLmxvZyhtb2RlcmF0b3IsICdhc3NpZ25Sb2xlJywge1xuXHRcdFx0XHRyb2xlSWQ6IHJvbGVJZCxcblx0XHRcdFx0cm9sZU5hbWU6IHJvbGUubmFtZSxcblx0XHRcdFx0dXNlcklkOiB1c2VySWQsXG5cdFx0XHRcdHVzZXJVc2VybmFtZTogdXNlci51c2VybmFtZSxcblx0XHRcdFx0dXNlckhvc3Q6IHVzZXIuaG9zdCxcblx0XHRcdFx0ZXhwaXJlc0F0OiBleHBpcmVzQXQgPyBleHBpcmVzQXQudG9JU09TdHJpbmcoKSA6IG51bGwsXG5cdFx0XHR9KTtcblx0XHR9XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIHVuYXNzaWduKHVzZXJJZDogTWlVc2VyWydpZCddLCByb2xlSWQ6IE1pUm9sZVsnaWQnXSwgbW9kZXJhdG9yPzogTWlVc2VyKTogUHJvbWlzZTx2b2lkPiB7XG5cdFx0Y29uc3Qgbm93ID0gbmV3IERhdGUoKTtcblxuXHRcdGNvbnN0IGV4aXN0aW5nID0gYXdhaXQgdGhpcy5yb2xlQXNzaWdubWVudHNSZXBvc2l0b3J5LmZpbmRPbmVCeSh7IHJvbGVJZCwgdXNlcklkIH0pO1xuXHRcdGlmIChleGlzdGluZyA9PSBudWxsKSB7XG5cdFx0XHR0aHJvdyBuZXcgUm9sZVNlcnZpY2UuTm90QXNzaWduZWRFcnJvcigpO1xuXHRcdH0gZWxzZSBpZiAoZXhpc3RpbmcuZXhwaXJlc0F0ICYmIChleGlzdGluZy5leHBpcmVzQXQuZ2V0VGltZSgpIDwgbm93LmdldFRpbWUoKSkpIHtcblx0XHRcdGF3YWl0IHRoaXMucm9sZUFzc2lnbm1lbnRzUmVwb3NpdG9yeS5kZWxldGUoe1xuXHRcdFx0XHRyb2xlSWQ6IHJvbGVJZCxcblx0XHRcdFx0dXNlcklkOiB1c2VySWQsXG5cdFx0XHR9KTtcblx0XHRcdHRocm93IG5ldyBSb2xlU2VydmljZS5Ob3RBc3NpZ25lZEVycm9yKCk7XG5cdFx0fVxuXG5cdFx0YXdhaXQgdGhpcy5yb2xlQXNzaWdubWVudHNSZXBvc2l0b3J5LmRlbGV0ZShleGlzdGluZy5pZCk7XG5cblx0XHR0aGlzLnJvbGVzUmVwb3NpdG9yeS51cGRhdGUocm9sZUlkLCB7XG5cdFx0XHRsYXN0VXNlZEF0OiBub3csXG5cdFx0fSk7XG5cblx0XHR0aGlzLmdsb2JhbEV2ZW50U2VydmljZS5wdWJsaXNoSW50ZXJuYWxFdmVudCgndXNlclJvbGVVbmFzc2lnbmVkJywgZXhpc3RpbmcpO1xuXG5cdFx0aWYgKG1vZGVyYXRvcikge1xuXHRcdFx0Y29uc3QgW3VzZXIsIHJvbGVdID0gYXdhaXQgUHJvbWlzZS5hbGwoW1xuXHRcdFx0XHR0aGlzLnVzZXJzUmVwb3NpdG9yeS5maW5kT25lQnlPckZhaWwoeyBpZDogdXNlcklkIH0pLFxuXHRcdFx0XHR0aGlzLnJvbGVzUmVwb3NpdG9yeS5maW5kT25lQnlPckZhaWwoeyBpZDogcm9sZUlkIH0pLFxuXHRcdFx0XSk7XG5cdFx0XHR0aGlzLm1vZGVyYXRpb25Mb2dTZXJ2aWNlLmxvZyhtb2RlcmF0b3IsICd1bmFzc2lnblJvbGUnLCB7XG5cdFx0XHRcdHJvbGVJZDogcm9sZUlkLFxuXHRcdFx0XHRyb2xlTmFtZTogcm9sZS5uYW1lLFxuXHRcdFx0XHR1c2VySWQ6IHVzZXJJZCxcblx0XHRcdFx0dXNlclVzZXJuYW1lOiB1c2VyLnVzZXJuYW1lLFxuXHRcdFx0XHR1c2VySG9zdDogdXNlci5ob3N0LFxuXHRcdFx0fSk7XG5cdFx0fVxuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyBhZGROb3RlVG9Sb2xlVGltZWxpbmUobm90ZTogUGFja2VkPCdOb3RlJz4pOiBQcm9taXNlPHZvaWQ+IHtcblx0XHRjb25zdCByb2xlcyA9IGF3YWl0IHRoaXMuZ2V0VXNlclJvbGVzKG5vdGUudXNlcklkKTtcblxuXHRcdGNvbnN0IHJlZGlzUGlwZWxpbmUgPSB0aGlzLnJlZGlzRm9yVGltZWxpbmVzLnBpcGVsaW5lKCk7XG5cblx0XHRmb3IgKGNvbnN0IHJvbGUgb2Ygcm9sZXMpIHtcblx0XHRcdHRoaXMuZmFub3V0VGltZWxpbmVTZXJ2aWNlLnB1c2goYHJvbGVUaW1lbGluZToke3JvbGUuaWR9YCwgbm90ZS5pZCwgMTAwMCwgcmVkaXNQaXBlbGluZSk7XG5cdFx0XHR0aGlzLmdsb2JhbEV2ZW50U2VydmljZS5wdWJsaXNoUm9sZVRpbWVsaW5lU3RyZWFtKHJvbGUuaWQsICdub3RlJywgbm90ZSk7XG5cdFx0fVxuXG5cdFx0cmVkaXNQaXBlbGluZS5leGVjKCk7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIGNyZWF0ZSh2YWx1ZXM6IFBhcnRpYWw8TWlSb2xlPiwgbW9kZXJhdG9yPzogTWlVc2VyKTogUHJvbWlzZTxNaVJvbGU+IHtcblx0XHRjb25zdCBkYXRlID0gbmV3IERhdGUoKTtcblx0XHRjb25zdCBjcmVhdGVkID0gYXdhaXQgdGhpcy5yb2xlc1JlcG9zaXRvcnkuaW5zZXJ0T25lKHtcblx0XHRcdGlkOiB0aGlzLmlkU2VydmljZS5nZW4oZGF0ZS5nZXRUaW1lKCkpLFxuXHRcdFx0dXBkYXRlZEF0OiBkYXRlLFxuXHRcdFx0bGFzdFVzZWRBdDogZGF0ZSxcblx0XHRcdG5hbWU6IHZhbHVlcy5uYW1lLFxuXHRcdFx0ZGVzY3JpcHRpb246IHZhbHVlcy5kZXNjcmlwdGlvbixcblx0XHRcdGNvbG9yOiB2YWx1ZXMuY29sb3IsXG5cdFx0XHRpY29uVXJsOiB2YWx1ZXMuaWNvblVybCxcblx0XHRcdHRhcmdldDogdmFsdWVzLnRhcmdldCxcblx0XHRcdGNvbmRGb3JtdWxhOiB2YWx1ZXMuY29uZEZvcm11bGEsXG5cdFx0XHRpc1B1YmxpYzogdmFsdWVzLmlzUHVibGljLFxuXHRcdFx0aXNBZG1pbmlzdHJhdG9yOiB2YWx1ZXMuaXNBZG1pbmlzdHJhdG9yLFxuXHRcdFx0aXNNb2RlcmF0b3I6IHZhbHVlcy5pc01vZGVyYXRvcixcblx0XHRcdGlzRXhwbG9yYWJsZTogdmFsdWVzLmlzRXhwbG9yYWJsZSxcblx0XHRcdGFzQmFkZ2U6IHZhbHVlcy5hc0JhZGdlLFxuXHRcdFx0cHJlc2VydmVBc3NpZ25tZW50T25Nb3ZlQWNjb3VudDogdmFsdWVzLnByZXNlcnZlQXNzaWdubWVudE9uTW92ZUFjY291bnQsXG5cdFx0XHRjYW5FZGl0TWVtYmVyc0J5TW9kZXJhdG9yOiB2YWx1ZXMuY2FuRWRpdE1lbWJlcnNCeU1vZGVyYXRvcixcblx0XHRcdGRpc3BsYXlPcmRlcjogdmFsdWVzLmRpc3BsYXlPcmRlcixcblx0XHRcdHBvbGljaWVzOiB2YWx1ZXMucG9saWNpZXMsXG5cdFx0fSk7XG5cblx0XHR0aGlzLmdsb2JhbEV2ZW50U2VydmljZS5wdWJsaXNoSW50ZXJuYWxFdmVudCgncm9sZUNyZWF0ZWQnLCBjcmVhdGVkKTtcblxuXHRcdGlmIChtb2RlcmF0b3IpIHtcblx0XHRcdHRoaXMubW9kZXJhdGlvbkxvZ1NlcnZpY2UubG9nKG1vZGVyYXRvciwgJ2NyZWF0ZVJvbGUnLCB7XG5cdFx0XHRcdHJvbGVJZDogY3JlYXRlZC5pZCxcblx0XHRcdFx0cm9sZTogY3JlYXRlZCxcblx0XHRcdH0pO1xuXHRcdH1cblxuXHRcdHJldHVybiBjcmVhdGVkO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyB1cGRhdGUocm9sZTogTWlSb2xlLCBwYXJhbXM6IFBhcnRpYWw8TWlSb2xlPiwgbW9kZXJhdG9yPzogTWlVc2VyKTogUHJvbWlzZTx2b2lkPiB7XG5cdFx0Y29uc3QgZGF0ZSA9IG5ldyBEYXRlKCk7XG5cdFx0YXdhaXQgdGhpcy5yb2xlc1JlcG9zaXRvcnkudXBkYXRlKHJvbGUuaWQsIHtcblx0XHRcdHVwZGF0ZWRBdDogZGF0ZSxcblx0XHRcdC4uLnBhcmFtcyxcblx0XHR9KTtcblxuXHRcdGNvbnN0IHVwZGF0ZWQgPSBhd2FpdCB0aGlzLnJvbGVzUmVwb3NpdG9yeS5maW5kT25lQnlPckZhaWwoeyBpZDogcm9sZS5pZCB9KTtcblx0XHR0aGlzLmdsb2JhbEV2ZW50U2VydmljZS5wdWJsaXNoSW50ZXJuYWxFdmVudCgncm9sZVVwZGF0ZWQnLCB1cGRhdGVkKTtcblxuXHRcdGlmIChtb2RlcmF0b3IpIHtcblx0XHRcdHRoaXMubW9kZXJhdGlvbkxvZ1NlcnZpY2UubG9nKG1vZGVyYXRvciwgJ3VwZGF0ZVJvbGUnLCB7XG5cdFx0XHRcdHJvbGVJZDogcm9sZS5pZCxcblx0XHRcdFx0YmVmb3JlOiByb2xlLFxuXHRcdFx0XHRhZnRlcjogdXBkYXRlZCxcblx0XHRcdH0pO1xuXHRcdH1cblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgZGVsZXRlKHJvbGU6IE1pUm9sZSwgbW9kZXJhdG9yPzogTWlVc2VyKTogUHJvbWlzZTx2b2lkPiB7XG5cdFx0YXdhaXQgdGhpcy5yb2xlc1JlcG9zaXRvcnkuZGVsZXRlKHsgaWQ6IHJvbGUuaWQgfSk7XG5cdFx0dGhpcy5nbG9iYWxFdmVudFNlcnZpY2UucHVibGlzaEludGVybmFsRXZlbnQoJ3JvbGVEZWxldGVkJywgcm9sZSk7XG5cblx0XHRpZiAobW9kZXJhdG9yKSB7XG5cdFx0XHR0aGlzLm1vZGVyYXRpb25Mb2dTZXJ2aWNlLmxvZyhtb2RlcmF0b3IsICdkZWxldGVSb2xlJywge1xuXHRcdFx0XHRyb2xlSWQ6IHJvbGUuaWQsXG5cdFx0XHRcdHJvbGU6IHJvbGUsXG5cdFx0XHR9KTtcblx0XHR9XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGRpc3Bvc2UoKTogdm9pZCB7XG5cdFx0dGhpcy5yZWRpc0ZvclN1Yi5vZmYoJ21lc3NhZ2UnLCB0aGlzLm9uTWVzc2FnZSk7XG5cdFx0dGhpcy5yb2xlQXNzaWdubWVudEJ5VXNlcklkQ2FjaGUuZGlzcG9zZSgpO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBvbkFwcGxpY2F0aW9uU2h1dGRvd24oc2lnbmFsPzogc3RyaW5nIHwgdW5kZWZpbmVkKTogdm9pZCB7XG5cdFx0dGhpcy5kaXNwb3NlKCk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJJbmplY3QiLCJJbmplY3RhYmxlIiwiUmVkaXMiLCJJbiIsIk1vZHVsZVJlZiIsIk1lbW9yeUtWQ2FjaGUiLCJNZW1vcnlTaW5nbGVDYWNoZSIsIkRJIiwiYmluZFRoaXMiLCJDYWNoZVNlcnZpY2UiLCJVc2VyRW50aXR5U2VydmljZSIsIkdsb2JhbEV2ZW50U2VydmljZSIsIklkU2VydmljZSIsIk1vZGVyYXRpb25Mb2dTZXJ2aWNlIiwiRmFub3V0VGltZWxpbmVTZXJ2aWNlIiwiTm90aWZpY2F0aW9uU2VydmljZSIsIkRFRkFVTFRfUE9MSUNJRVMiLCJndGxBdmFpbGFibGUiLCJsdGxBdmFpbGFibGUiLCJjYW5QdWJsaWNOb3RlIiwibWVudGlvbkxpbWl0IiwiY2FuSW52aXRlIiwiaW52aXRlTGltaXQiLCJpbnZpdGVMaW1pdEN5Y2xlIiwiaW52aXRlRXhwaXJhdGlvblRpbWUiLCJjYW5NYW5hZ2VDdXN0b21FbW9qaXMiLCJjYW5NYW5hZ2VBdmF0YXJEZWNvcmF0aW9ucyIsImNhblNlYXJjaE5vdGVzIiwiY2FuU2VhcmNoVXNlcnMiLCJjYW5Vc2VUcmFuc2xhdG9yIiwiY2FuSGlkZUFkcyIsImRyaXZlQ2FwYWNpdHlNYiIsIm1heEZpbGVTaXplTWIiLCJhbHdheXNNYXJrTnNmdyIsImNhblVwZGF0ZUJpb01lZGlhIiwicGluTGltaXQiLCJhbnRlbm5hTGltaXQiLCJ3b3JkTXV0ZUxpbWl0Iiwid2ViaG9va0xpbWl0IiwiY2xpcExpbWl0Iiwibm90ZUVhY2hDbGlwc0xpbWl0IiwidXNlckxpc3RMaW1pdCIsInVzZXJFYWNoVXNlckxpc3RzTGltaXQiLCJyYXRlTGltaXRGYWN0b3IiLCJhdmF0YXJEZWNvcmF0aW9uTGltaXQiLCJjYW5JbXBvcnRBbnRlbm5hcyIsImNhbkltcG9ydEJsb2NraW5nIiwiY2FuSW1wb3J0Rm9sbG93aW5nIiwiY2FuSW1wb3J0TXV0aW5nIiwiY2FuSW1wb3J0VXNlckxpc3RzIiwiY2hhdEF2YWlsYWJpbGl0eSIsInVwbG9hZGFibGVGaWxlVHlwZXMiLCJub3RlRHJhZnRMaW1pdCIsInNjaGVkdWxlZE5vdGVMaW1pdCIsIndhdGVybWFya0F2YWlsYWJsZSIsIlJvbGVTZXJ2aWNlIiwicm9sZXNDYWNoZSIsInJvbGVBc3NpZ25tZW50QnlVc2VySWRDYWNoZSIsIm5vdGlmaWNhdGlvblNlcnZpY2UiLCJBbHJlYWR5QXNzaWduZWRFcnJvciIsIkVycm9yIiwiTm90QXNzaWduZWRFcnJvciIsIm1vZHVsZVJlZiIsIm1ldGEiLCJyZWRpc0ZvclRpbWVsaW5lcyIsInJlZGlzRm9yU3ViIiwidXNlcnNSZXBvc2l0b3J5Iiwicm9sZXNSZXBvc2l0b3J5Iiwicm9sZUFzc2lnbm1lbnRzUmVwb3NpdG9yeSIsImNhY2hlU2VydmljZSIsInVzZXJFbnRpdHlTZXJ2aWNlIiwiZ2xvYmFsRXZlbnRTZXJ2aWNlIiwiaWRTZXJ2aWNlIiwibW9kZXJhdGlvbkxvZ1NlcnZpY2UiLCJmYW5vdXRUaW1lbGluZVNlcnZpY2UiLCJvbiIsIm9uTWVzc2FnZSIsIm9uTW9kdWxlSW5pdCIsImdldCIsIm5hbWUiLCJfIiwiZGF0YSIsIm9iaiIsIkpTT04iLCJwYXJzZSIsImNoYW5uZWwiLCJ0eXBlIiwiYm9keSIsIm1lc3NhZ2UiLCJjYWNoZWQiLCJwdXNoIiwidXBkYXRlZEF0IiwiRGF0ZSIsImxhc3RVc2VkQXQiLCJpIiwiZmluZEluZGV4IiwieCIsImlkIiwic2V0IiwiZmlsdGVyIiwidXNlcklkIiwiZXhwaXJlc0F0IiwidXNlciIsInJvbGUiLCJldmFsQ29uZCIsInJvbGVzIiwidmFsdWUiLCJ2YWx1ZXMiLCJldmVyeSIsInYiLCJzb21lIiwiciIsInJvbGVJZCIsImlzTG9jYWxVc2VyIiwiaXNSZW1vdGVVc2VyIiwiaXNTdXNwZW5kZWQiLCJpc0xvY2tlZCIsImlzQm90IiwiaXNDYXQiLCJpc0V4cGxvcmFibGUiLCJkYXRlIiwiZ2V0VGltZSIsIm5vdyIsInNlYyIsImZvbGxvd2Vyc0NvdW50IiwiZm9sbG93aW5nQ291bnQiLCJub3Rlc0NvdW50IiwiZ2V0Um9sZXMiLCJmZXRjaCIsImZpbmRCeSIsImdldFVzZXJBc3NpZ25zIiwiYXNzaWducyIsImEiLCJnZXRVc2VyUm9sZXMiLCJhc3NpZ25lZFJvbGVzIiwibWFwIiwiaW5jbHVkZXMiLCJ0YXJnZXQiLCJmaW5kVXNlckJ5SWQiLCJtYXRjaGVkQ29uZFJvbGVzIiwiY29uZEZvcm11bGEiLCJnZXRVc2VyQmFkZ2VSb2xlcyIsImFzc2lnbmVkQmFkZ2VSb2xlcyIsImFzQmFkZ2UiLCJiYWRnZUNvbmRSb2xlcyIsImxlbmd0aCIsIm1hdGNoZWRCYWRnZUNvbmRSb2xlcyIsImdldFVzZXJQb2xpY2llcyIsImJhc2VQb2xpY2llcyIsInBvbGljaWVzIiwiY2FsYyIsImFnZ3JlZ2F0ZSIsInByaW9yaXR5IiwidXNlRGVmYXVsdCIsInAyIiwicG9saWN5IiwicDEiLCJhZ2dyZWdhdGVDaGF0QXZhaWxhYmlsaXR5IiwidnMiLCJNYXRoIiwibWF4IiwiU2V0IiwidHJpbSIsImFkZCIsImlzTW9kZXJhdG9yIiwicm9vdFVzZXJJZCIsImlzQWRtaW5pc3RyYXRvciIsImNoZWNrIiwiZmluZE9uZUJ5IiwiZ2V0TW9kZXJhdG9ySWRzIiwib3B0cyIsImluY2x1ZGVBZG1pbnMiLCJpbmNsdWRlUm9vdCIsImV4Y2x1ZGVFeHBpcmUiLCJtb2RlcmF0b3JSb2xlcyIsInJlc3VsdFNldCIsIml0Iiwic29ydCIsInkiLCJsb2NhbGVDb21wYXJlIiwiZ2V0TW9kZXJhdG9ycyIsImlkcyIsImdldEFkbWluaXN0cmF0b3JJZHMiLCJhZG1pbmlzdHJhdG9yUm9sZXMiLCJnZXRBZG1pbmlzdHJhdG9ycyIsInVzZXJzIiwiYXNzaWduIiwibW9kZXJhdG9yIiwiZmluZE9uZUJ5T3JGYWlsIiwiZXhpc3RpbmciLCJkZWxldGUiLCJjcmVhdGVkIiwiaW5zZXJ0T25lIiwiZ2VuIiwidXBkYXRlIiwicHVibGlzaEludGVybmFsRXZlbnQiLCJpc1B1YmxpYyIsImhvc3QiLCJjcmVhdGVOb3RpZmljYXRpb24iLCJsb2ciLCJyb2xlTmFtZSIsInVzZXJVc2VybmFtZSIsInVzZXJuYW1lIiwidXNlckhvc3QiLCJ0b0lTT1N0cmluZyIsInVuYXNzaWduIiwiUHJvbWlzZSIsImFsbCIsImFkZE5vdGVUb1JvbGVUaW1lbGluZSIsIm5vdGUiLCJyZWRpc1BpcGVsaW5lIiwicGlwZWxpbmUiLCJwdWJsaXNoUm9sZVRpbWVsaW5lU3RyZWFtIiwiZXhlYyIsImNyZWF0ZSIsImRlc2NyaXB0aW9uIiwiY29sb3IiLCJpY29uVXJsIiwicHJlc2VydmVBc3NpZ25tZW50T25Nb3ZlQWNjb3VudCIsImNhbkVkaXRNZW1iZXJzQnlNb2RlcmF0b3IiLCJkaXNwbGF5T3JkZXIiLCJwYXJhbXMiLCJ1cGRhdGVkIiwiYmVmb3JlIiwiYWZ0ZXIiLCJkaXNwb3NlIiwib2ZmIiwib25BcHBsaWNhdGlvblNodXRkb3duIiwic2lnbmFsIl0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLE1BQU0sRUFBRUMsVUFBVSxRQUFRLGlCQUFpQjtBQUNwRCxZQUFZQyxXQUFXLFVBQVU7QUFDakMsU0FBU0MsRUFBRSxRQUFRLFVBQVU7QUFDN0IsU0FBU0MsU0FBUyxRQUFRLGVBQWU7QUFTekMsU0FBU0MsYUFBYSxFQUFFQyxpQkFBaUIsUUFBUSxtQkFBa0I7QUFFbkUsU0FBU0MsRUFBRSxRQUFRLG1CQUFrQjtBQUNyQyxTQUFTQyxRQUFRLFFBQVEsbUJBQWtCO0FBQzNDLFNBQVNDLFlBQVksUUFBUSxvQkFBeUI7QUFFdEQsU0FBU0MsaUJBQWlCLFFBQVEsa0NBQXVDO0FBRXpFLFNBQVNDLGtCQUFrQixRQUFRLDBCQUErQjtBQUNsRSxTQUFTQyxTQUFTLFFBQVEsaUJBQXNCO0FBQ2hELFNBQVNDLG9CQUFvQixRQUFRLDRCQUFpQztBQUV0RSxTQUFTQyxxQkFBcUIsUUFBUSw2QkFBa0M7QUFDeEUsU0FBU0MsbUJBQW1CLFFBQVEsMkJBQWdDO0FBNkNwRSxPQUFPLE1BQU1DLG1CQUFpQztJQUM3Q0MsY0FBYztJQUNkQyxjQUFjO0lBQ2RDLGVBQWU7SUFDZkMsY0FBYztJQUNkQyxXQUFXO0lBQ1hDLGFBQWE7SUFDYkMsa0JBQWtCLEtBQUssS0FBSztJQUM1QkMsc0JBQXNCO0lBQ3RCQyx1QkFBdUI7SUFDdkJDLDRCQUE0QjtJQUM1QkMsZ0JBQWdCO0lBQ2hCQyxnQkFBZ0I7SUFDaEJDLGtCQUFrQjtJQUNsQkMsWUFBWTtJQUNaQyxpQkFBaUI7SUFDakJDLGVBQWU7SUFDZkMsZ0JBQWdCO0lBQ2hCQyxtQkFBbUI7SUFDbkJDLFVBQVU7SUFDVkMsY0FBYztJQUNkQyxlQUFlO0lBQ2ZDLGNBQWM7SUFDZEMsV0FBVztJQUNYQyxvQkFBb0I7SUFDcEJDLGVBQWU7SUFDZkMsd0JBQXdCO0lBQ3hCQyxpQkFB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