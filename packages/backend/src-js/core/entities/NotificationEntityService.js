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
import { ModuleRef } from "@nestjs/core";
import { In } from "typeorm";
import { DI } from "../../di-symbols.js";
import { awaitAll } from "../../misc/prelude/await-all.js";
import { bindThis } from "../../decorators.js";
import { CacheService } from "../CacheService.js";
const NOTE_REQUIRED_NOTIFICATION_TYPES = new Set([
    'note',
    'mention',
    'reply',
    'renote',
    'renote:grouped',
    'quote',
    'reaction',
    'reaction:grouped',
    'pollEnded',
    'scheduledNotePosted'
]);
export class NotificationEntityService {
    moduleRef;
    notesRepository;
    usersRepository;
    followRequestsRepository;
    cacheService;
    userEntityService;
    noteEntityService;
    roleEntityService;
    chatEntityService;
    constructor(moduleRef, notesRepository, usersRepository, followRequestsRepository, cacheService){
        this.moduleRef = moduleRef;
        this.notesRepository = notesRepository;
        this.usersRepository = usersRepository;
        this.followRequestsRepository = followRequestsRepository;
        this.cacheService = cacheService;
    }
    onModuleInit() {
        this.userEntityService = this.moduleRef.get('UserEntityService');
        this.noteEntityService = this.moduleRef.get('NoteEntityService');
        this.roleEntityService = this.moduleRef.get('RoleEntityService');
        this.chatEntityService = this.moduleRef.get('ChatEntityService');
    }
    /**
	 * 通知をパックする共通処理
	*/ async #packInternal(src, meId, options, hint) {
        const notification = src;
        if (options.checkValidNotifier !== false && !await this.#isValidNotifier(notification, meId)) return null;
        const needsNote = NOTE_REQUIRED_NOTIFICATION_TYPES.has(notification.type) && 'noteId' in notification;
        const noteIfNeed = needsNote ? hint?.packedNotes != null ? hint.packedNotes.get(notification.noteId) : this.noteEntityService.pack(notification.noteId, {
            id: meId
        }, {
            detail: true
        }) : undefined;
        // if the note has been deleted, don't show this notification
        if (needsNote && !noteIfNeed) return null;
        const needsUser = 'notifierId' in notification;
        const userIfNeed = needsUser ? hint?.packedUsers != null ? hint.packedUsers.get(notification.notifierId) : this.userEntityService.pack(notification.notifierId, {
            id: meId
        }) : undefined;
        // if the user has been deleted, don't show this notification
        if (needsUser && !userIfNeed) return null;
        //#region Grouped notifications
        if (notification.type === 'reaction:grouped') {
            const reactions = (await Promise.all(notification.reactions.map(async (reaction)=>{
                const user = hint?.packedUsers != null ? hint.packedUsers.get(reaction.userId) : await this.userEntityService.pack(reaction.userId, {
                    id: meId
                });
                return {
                    user,
                    reaction: reaction.reaction
                };
            }))).filter((r)=>r.user != null);
            // if all users have been deleted, don't show this notification
            if (reactions.length === 0) {
                return null;
            }
            return await awaitAll({
                id: notification.id,
                createdAt: new Date(notification.createdAt).toISOString(),
                type: notification.type,
                note: noteIfNeed,
                reactions
            });
        } else if (notification.type === 'renote:grouped') {
            const users = (await Promise.all(notification.userIds.map((userId)=>{
                const packedUser = hint?.packedUsers != null ? hint.packedUsers.get(userId) : null;
                if (packedUser) {
                    return packedUser;
                }
                return this.userEntityService.pack(userId, {
                    id: meId
                });
            }))).filter((x)=>x != null);
            // if all users have been deleted, don't show this notification
            if (users.length === 0) {
                return null;
            }
            return await awaitAll({
                id: notification.id,
                createdAt: new Date(notification.createdAt).toISOString(),
                type: notification.type,
                note: noteIfNeed,
                users
            });
        }
        //#endregion
        const needsRole = notification.type === 'roleAssigned';
        const role = needsRole ? await this.roleEntityService.pack(notification.roleId) : undefined;
        // if the role has been deleted, don't show this notification
        if (needsRole && !role) {
            return null;
        }
        const needsChatRoomInvitation = notification.type === 'chatRoomInvitationReceived';
        const chatRoomInvitation = needsChatRoomInvitation ? await this.chatEntityService.packRoomInvitation(notification.invitationId, {
            id: meId
        }).catch(()=>null) : undefined;
        // if the invitation has been deleted, don't show this notification
        if (needsChatRoomInvitation && !chatRoomInvitation) {
            return null;
        }
        return await awaitAll({
            id: notification.id,
            createdAt: new Date(notification.createdAt).toISOString(),
            type: notification.type,
            userId: 'notifierId' in notification ? notification.notifierId : undefined,
            ...userIfNeed != null ? {
                user: userIfNeed
            } : {},
            ...noteIfNeed != null ? {
                note: noteIfNeed
            } : {},
            ...notification.type === 'reaction' ? {
                reaction: notification.reaction
            } : {},
            ...notification.type === 'roleAssigned' ? {
                role: role
            } : {},
            ...notification.type === 'chatRoomInvitationReceived' ? {
                invitation: chatRoomInvitation
            } : {},
            ...notification.type === 'followRequestAccepted' ? {
                message: notification.message
            } : {},
            ...notification.type === 'achievementEarned' ? {
                achievement: notification.achievement
            } : {},
            ...notification.type === 'exportCompleted' ? {
                exportedEntity: notification.exportedEntity,
                fileId: notification.fileId
            } : {},
            ...notification.type === 'app' ? {
                body: notification.customBody,
                header: notification.customHeader,
                icon: notification.customIcon
            } : {}
        });
    }
    async #packManyInternal(notifications, meId) {
        if (notifications.length === 0) return [];
        let validNotifications = notifications;
        validNotifications = await this.#filterValidNotifier(validNotifications, meId);
        const noteIds = validNotifications.map((x)=>'noteId' in x ? x.noteId : null).filter((x)=>x != null);
        const notes = noteIds.length > 0 ? await this.notesRepository.find({
            where: {
                id: In(noteIds)
            },
            relations: [
                'user',
                'reply',
                'reply.user',
                'renote',
                'renote.user'
            ]
        }) : [];
        const packedNotesArray = await this.noteEntityService.packMany(notes, {
            id: meId
        }, {
            detail: true
        });
        const packedNotes = new Map(packedNotesArray.map((p)=>[
                p.id,
                p
            ]));
        validNotifications = validNotifications.filter((x)=>!('noteId' in x) || packedNotes.has(x.noteId));
        const userIds = [];
        for (const notification of validNotifications){
            if ('notifierId' in notification) userIds.push(notification.notifierId);
            if (notification.type === 'reaction:grouped') userIds.push(...notification.reactions.map((x)=>x.userId));
            if (notification.type === 'renote:grouped') userIds.push(...notification.userIds);
        }
        const users = userIds.length > 0 ? await this.usersRepository.find({
            where: {
                id: In(userIds)
            }
        }) : [];
        const packedUsersArray = await this.userEntityService.packMany(users, {
            id: meId
        });
        const packedUsers = new Map(packedUsersArray.map((p)=>[
                p.id,
                p
            ]));
        // 既に解決されたフォローリクエストの通知を除外
        const followRequestNotifications = validNotifications.filter((x)=>x.type === 'receiveFollowRequest');
        if (followRequestNotifications.length > 0) {
            const reqs = await this.followRequestsRepository.find({
                where: {
                    followerId: In(followRequestNotifications.map((x)=>x.notifierId))
                }
            });
            validNotifications = validNotifications.filter((x)=>x.type !== 'receiveFollowRequest' || reqs.some((r)=>r.followerId === x.notifierId));
        }
        const packPromises = validNotifications.map((x)=>{
            return this.pack(x, meId, {
                checkValidNotifier: false
            }, {
                packedNotes,
                packedUsers
            });
        });
        return (await Promise.all(packPromises)).filter((x)=>x != null);
    }
    async pack(src, meId, options, hint) {
        return await this.#packInternal(src, meId, options, hint);
    }
    async packMany(notifications, meId) {
        return await this.#packManyInternal(notifications, meId);
    }
    async packGroupedMany(notifications, meId) {
        return await this.#packManyInternal(notifications, meId);
    }
    /**
	 * notifierが存在するか、ミュートされていないか、サスペンドされていないかを確認するvalidator
	 */ #validateNotifier(notification, userIdsWhoMeMuting, userMutedInstances, notifiers) {
        if (!('notifierId' in notification)) return true;
        if (userIdsWhoMeMuting.has(notification.notifierId)) return false;
        const notifier = notifiers.find((x)=>x.id === notification.notifierId) ?? null;
        if (notifier == null) return false;
        if (notifier.host && userMutedInstances.has(notifier.host)) return false;
        if (notifier.isSuspended) return false;
        return true;
    }
    /**
	 * notifierが存在するか、ミュートされていないか、サスペンドされていないかを実際に確認する
	 */ async #isValidNotifier(notification, meId) {
        return (await this.#filterValidNotifier([
            notification
        ], meId)).length === 1;
    }
    /**
	 * notifierが存在するか、ミュートされていないか、サスペンドされていないかを実際に複数確認する
	 */ async #filterValidNotifier(notifications, meId) {
        const [userIdsWhoMeMuting, userMutedInstances] = await Promise.all([
            this.cacheService.userMutingsCache.fetch(meId),
            this.cacheService.userProfileCache.fetch(meId).then((p)=>new Set(p.mutedInstances))
        ]);
        const notifierIds = notifications.map((notification)=>'notifierId' in notification ? notification.notifierId : null).filter((x)=>x != null);
        const notifiers = notifierIds.length > 0 ? await this.usersRepository.find({
            where: {
                id: In(notifierIds)
            }
        }) : [];
        const filteredNotifications = (await Promise.all(notifications.map(async (notification)=>{
            const isValid = this.#validateNotifier(notification, userIdsWhoMeMuting, userMutedInstances, notifiers);
            return isValid ? notification : null;
        }))).filter((x)=>x != null);
        return filteredNotifications;
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        Object,
        Object,
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], NotificationEntityService.prototype, "pack", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Array,
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], NotificationEntityService.prototype, "packMany", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Array,
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], NotificationEntityService.prototype, "packGroupedMany", null);
NotificationEntityService = _ts_decorate([
    Injectable(),
    _ts_param(1, Inject(DI.notesRepository)),
    _ts_param(2, Inject(DI.usersRepository)),
    _ts_param(3, Inject(DI.followRequestsRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof ModuleRef === "undefined" ? Object : ModuleRef,
        typeof NotesRepository === "undefined" ? Object : NotesRepository,
        typeof UsersRepository === "undefined" ? Object : UsersRepository,
        typeof FollowRequestsRepository === "undefined" ? Object : FollowRequestsRepository,
        typeof CacheService === "undefined" ? Object : CacheService
    ])
], NotificationEntityService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uL3NyYy9jb3JlL2VudGl0aWVzL05vdGlmaWNhdGlvbkVudGl0eVNlcnZpY2UudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEluamVjdCwgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB7IE1vZHVsZVJlZiB9IGZyb20gJ0BuZXN0anMvY29yZSc7XG5pbXBvcnQgeyBJbiB9IGZyb20gJ3R5cGVvcm0nO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuaW1wb3J0IHR5cGUgeyBGb2xsb3dSZXF1ZXN0c1JlcG9zaXRvcnksIE5vdGVzUmVwb3NpdG9yeSwgTWlVc2VyLCBVc2Vyc1JlcG9zaXRvcnkgfSBmcm9tICdAL21vZGVscy9fLmpzJztcbmltcG9ydCB7IGF3YWl0QWxsIH0gZnJvbSAnQC9taXNjL3ByZWx1ZGUvYXdhaXQtYWxsLmpzJztcbmltcG9ydCB0eXBlIHsgTWlHcm91cGVkTm90aWZpY2F0aW9uLCBNaU5vdGlmaWNhdGlvbiB9IGZyb20gJ0AvbW9kZWxzL05vdGlmaWNhdGlvbi5qcyc7XG5pbXBvcnQgdHlwZSB7IE1pTm90ZSB9IGZyb20gJ0AvbW9kZWxzL05vdGUuanMnO1xuaW1wb3J0IHR5cGUgeyBQYWNrZWQgfSBmcm9tICdAL21pc2MvanNvbi1zY2hlbWEuanMnO1xuaW1wb3J0IHsgYmluZFRoaXMgfSBmcm9tICdAL2RlY29yYXRvcnMuanMnO1xuaW1wb3J0IHsgRmlsdGVyVW5pb25CeVByb3BlcnR5LCBncm91cGVkTm90aWZpY2F0aW9uVHlwZXMgfSBmcm9tICdAL3R5cGVzLmpzJztcbmltcG9ydCB7IENhY2hlU2VydmljZSB9IGZyb20gJ0AvY29yZS9DYWNoZVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgUm9sZUVudGl0eVNlcnZpY2UgfSBmcm9tICcuL1JvbGVFbnRpdHlTZXJ2aWNlLmpzJztcbmltcG9ydCB7IENoYXRFbnRpdHlTZXJ2aWNlIH0gZnJvbSAnLi9DaGF0RW50aXR5U2VydmljZS5qcyc7XG5pbXBvcnQgdHlwZSB7IE9uTW9kdWxlSW5pdCB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB0eXBlIHsgVXNlckVudGl0eVNlcnZpY2UgfSBmcm9tICcuL1VzZXJFbnRpdHlTZXJ2aWNlLmpzJztcbmltcG9ydCB0eXBlIHsgTm90ZUVudGl0eVNlcnZpY2UgfSBmcm9tICcuL05vdGVFbnRpdHlTZXJ2aWNlLmpzJztcblxuY29uc3QgTk9URV9SRVFVSVJFRF9OT1RJRklDQVRJT05fVFlQRVMgPSBuZXcgU2V0KFtcblx0J25vdGUnLFxuXHQnbWVudGlvbicsXG5cdCdyZXBseScsXG5cdCdyZW5vdGUnLFxuXHQncmVub3RlOmdyb3VwZWQnLFxuXHQncXVvdGUnLFxuXHQncmVhY3Rpb24nLFxuXHQncmVhY3Rpb246Z3JvdXBlZCcsXG5cdCdwb2xsRW5kZWQnLFxuXHQnc2NoZWR1bGVkTm90ZVBvc3RlZCcsXG5dIGFzICh0eXBlb2YgZ3JvdXBlZE5vdGlmaWNhdGlvblR5cGVzW251bWJlcl0pW10pO1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgY2xhc3MgTm90aWZpY2F0aW9uRW50aXR5U2VydmljZSBpbXBsZW1lbnRzIE9uTW9kdWxlSW5pdCB7XG5cdHByaXZhdGUgdXNlckVudGl0eVNlcnZpY2U6IFVzZXJFbnRpdHlTZXJ2aWNlO1xuXHRwcml2YXRlIG5vdGVFbnRpdHlTZXJ2aWNlOiBOb3RlRW50aXR5U2VydmljZTtcblx0cHJpdmF0ZSByb2xlRW50aXR5U2VydmljZTogUm9sZUVudGl0eVNlcnZpY2U7XG5cdHByaXZhdGUgY2hhdEVudGl0eVNlcnZpY2U6IENoYXRFbnRpdHlTZXJ2aWNlO1xuXG5cdGNvbnN0cnVjdG9yKFxuXHRcdHByaXZhdGUgbW9kdWxlUmVmOiBNb2R1bGVSZWYsXG5cblx0XHRASW5qZWN0KERJLm5vdGVzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIG5vdGVzUmVwb3NpdG9yeTogTm90ZXNSZXBvc2l0b3J5LFxuXG5cdFx0QEluamVjdChESS51c2Vyc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSB1c2Vyc1JlcG9zaXRvcnk6IFVzZXJzUmVwb3NpdG9yeSxcblxuXHRcdEBJbmplY3QoREkuZm9sbG93UmVxdWVzdHNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgZm9sbG93UmVxdWVzdHNSZXBvc2l0b3J5OiBGb2xsb3dSZXF1ZXN0c1JlcG9zaXRvcnksXG5cblx0XHRwcml2YXRlIGNhY2hlU2VydmljZTogQ2FjaGVTZXJ2aWNlLFxuXHQpIHtcblx0fVxuXG5cdG9uTW9kdWxlSW5pdCgpIHtcblx0XHR0aGlzLnVzZXJFbnRpdHlTZXJ2aWNlID0gdGhpcy5tb2R1bGVSZWYuZ2V0KCdVc2VyRW50aXR5U2VydmljZScpO1xuXHRcdHRoaXMubm90ZUVudGl0eVNlcnZpY2UgPSB0aGlzLm1vZHVsZVJlZi5nZXQoJ05vdGVFbnRpdHlTZXJ2aWNlJyk7XG5cdFx0dGhpcy5yb2xlRW50aXR5U2VydmljZSA9IHRoaXMubW9kdWxlUmVmLmdldCgnUm9sZUVudGl0eVNlcnZpY2UnKTtcblx0XHR0aGlzLmNoYXRFbnRpdHlTZXJ2aWNlID0gdGhpcy5tb2R1bGVSZWYuZ2V0KCdDaGF0RW50aXR5U2VydmljZScpO1xuXHR9XG5cblx0LyoqXG5cdCAqIOmAmuefpeOCkuODkeODg+OCr+OBmeOCi+WFsemAmuWHpueQhlxuXHQqL1xuXHRhc3luYyAjcGFja0ludGVybmFsIDxUIGV4dGVuZHMgTWlOb3RpZmljYXRpb24gfCBNaUdyb3VwZWROb3RpZmljYXRpb24+IChcblx0XHRzcmM6IFQsXG5cdFx0bWVJZDogTWlVc2VyWydpZCddLFxuXHRcdG9wdGlvbnM6IHtcblx0XHRcdGNoZWNrVmFsaWROb3RpZmllcj86IGJvb2xlYW47XG5cdFx0fSxcblx0XHRoaW50Pzoge1xuXHRcdFx0cGFja2VkTm90ZXM6IE1hcDxNaU5vdGVbJ2lkJ10sIFBhY2tlZDwnTm90ZSc+Pjtcblx0XHRcdHBhY2tlZFVzZXJzOiBNYXA8TWlVc2VyWydpZCddLCBQYWNrZWQ8J1VzZXJMaXRlJz4+O1xuXHRcdH0sXG5cdCk6IFByb21pc2U8UGFja2VkPCdOb3RpZmljYXRpb24nPiB8IG51bGw+IHtcblx0XHRjb25zdCBub3RpZmljYXRpb24gPSBzcmM7XG5cblx0XHRpZiAob3B0aW9ucy5jaGVja1ZhbGlkTm90aWZpZXIgIT09IGZhbHNlICYmICEoYXdhaXQgdGhpcy4jaXNWYWxpZE5vdGlmaWVyKG5vdGlmaWNhdGlvbiwgbWVJZCkpKSByZXR1cm4gbnVsbDtcblxuXHRcdGNvbnN0IG5lZWRzTm90ZSA9IE5PVEVfUkVRVUlSRURfTk9USUZJQ0FUSU9OX1RZUEVTLmhhcyhub3RpZmljYXRpb24udHlwZSkgJiYgJ25vdGVJZCcgaW4gbm90aWZpY2F0aW9uO1xuXHRcdGNvbnN0IG5vdGVJZk5lZWQgPSBuZWVkc05vdGUgPyAoXG5cdFx0XHRoaW50Py5wYWNrZWROb3RlcyAhPSBudWxsXG5cdFx0XHRcdD8gaGludC5wYWNrZWROb3Rlcy5nZXQobm90aWZpY2F0aW9uLm5vdGVJZClcblx0XHRcdFx0OiB0aGlzLm5vdGVFbnRpdHlTZXJ2aWNlLnBhY2sobm90aWZpY2F0aW9uLm5vdGVJZCwgeyBpZDogbWVJZCB9LCB7XG5cdFx0XHRcdFx0ZGV0YWlsOiB0cnVlLFxuXHRcdFx0XHR9KVxuXHRcdCkgOiB1bmRlZmluZWQ7XG5cdFx0Ly8gaWYgdGhlIG5vdGUgaGFzIGJlZW4gZGVsZXRlZCwgZG9uJ3Qgc2hvdyB0aGlzIG5vdGlmaWNhdGlvblxuXHRcdGlmIChuZWVkc05vdGUgJiYgIW5vdGVJZk5lZWQpIHJldHVybiBudWxsO1xuXG5cdFx0Y29uc3QgbmVlZHNVc2VyID0gJ25vdGlmaWVySWQnIGluIG5vdGlmaWNhdGlvbjtcblx0XHRjb25zdCB1c2VySWZOZWVkID0gbmVlZHNVc2VyID8gKFxuXHRcdFx0aGludD8ucGFja2VkVXNlcnMgIT0gbnVsbFxuXHRcdFx0XHQ/IGhpbnQucGFja2VkVXNlcnMuZ2V0KG5vdGlmaWNhdGlvbi5ub3RpZmllcklkKVxuXHRcdFx0XHQ6IHRoaXMudXNlckVudGl0eVNlcnZpY2UucGFjayhub3RpZmljYXRpb24ubm90aWZpZXJJZCwgeyBpZDogbWVJZCB9KVxuXHRcdCkgOiB1bmRlZmluZWQ7XG5cdFx0Ly8gaWYgdGhlIHVzZXIgaGFzIGJlZW4gZGVsZXRlZCwgZG9uJ3Qgc2hvdyB0aGlzIG5vdGlmaWNhdGlvblxuXHRcdGlmIChuZWVkc1VzZXIgJiYgIXVzZXJJZk5lZWQpIHJldHVybiBudWxsO1xuXG5cdFx0Ly8jcmVnaW9uIEdyb3VwZWQgbm90aWZpY2F0aW9uc1xuXHRcdGlmIChub3RpZmljYXRpb24udHlwZSA9PT0gJ3JlYWN0aW9uOmdyb3VwZWQnKSB7XG5cdFx0XHRjb25zdCByZWFjdGlvbnMgPSAoYXdhaXQgUHJvbWlzZS5hbGwobm90aWZpY2F0aW9uLnJlYWN0aW9ucy5tYXAoYXN5bmMgcmVhY3Rpb24gPT4ge1xuXHRcdFx0XHRjb25zdCB1c2VyID0gaGludD8ucGFja2VkVXNlcnMgIT0gbnVsbFxuXHRcdFx0XHRcdD8gaGludC5wYWNrZWRVc2Vycy5nZXQocmVhY3Rpb24udXNlcklkKSFcblx0XHRcdFx0XHQ6IGF3YWl0IHRoaXMudXNlckVudGl0eVNlcnZpY2UucGFjayhyZWFjdGlvbi51c2VySWQsIHsgaWQ6IG1lSWQgfSk7XG5cdFx0XHRcdHJldHVybiB7XG5cdFx0XHRcdFx0dXNlcixcblx0XHRcdFx0XHRyZWFjdGlvbjogcmVhY3Rpb24ucmVhY3Rpb24sXG5cdFx0XHRcdH07XG5cdFx0XHR9KSkpLmZpbHRlcihyID0+IHIudXNlciAhPSBudWxsKTtcblx0XHRcdC8vIGlmIGFsbCB1c2VycyBoYXZlIGJlZW4gZGVsZXRlZCwgZG9uJ3Qgc2hvdyB0aGlzIG5vdGlmaWNhdGlvblxuXHRcdFx0aWYgKHJlYWN0aW9ucy5sZW5ndGggPT09IDApIHtcblx0XHRcdFx0cmV0dXJuIG51bGw7XG5cdFx0XHR9XG5cblx0XHRcdHJldHVybiBhd2FpdCBhd2FpdEFsbCh7XG5cdFx0XHRcdGlkOiBub3RpZmljYXRpb24uaWQsXG5cdFx0XHRcdGNyZWF0ZWRBdDogbmV3IERhdGUobm90aWZpY2F0aW9uLmNyZWF0ZWRBdCkudG9JU09TdHJpbmcoKSxcblx0XHRcdFx0dHlwZTogbm90aWZpY2F0aW9uLnR5cGUsXG5cdFx0XHRcdG5vdGU6IG5vdGVJZk5lZWQsXG5cdFx0XHRcdHJlYWN0aW9ucyxcblx0XHRcdH0pO1xuXHRcdH0gZWxzZSBpZiAobm90aWZpY2F0aW9uLnR5cGUgPT09ICdyZW5vdGU6Z3JvdXBlZCcpIHtcblx0XHRcdGNvbnN0IHVzZXJzID0gKGF3YWl0IFByb21pc2UuYWxsKG5vdGlmaWNhdGlvbi51c2VySWRzLm1hcCh1c2VySWQgPT4ge1xuXHRcdFx0XHRjb25zdCBwYWNrZWRVc2VyID0gaGludD8ucGFja2VkVXNlcnMgIT0gbnVsbCA/IGhpbnQucGFja2VkVXNlcnMuZ2V0KHVzZXJJZCkgOiBudWxsO1xuXHRcdFx0XHRpZiAocGFja2VkVXNlcikge1xuXHRcdFx0XHRcdHJldHVybiBwYWNrZWRVc2VyO1xuXHRcdFx0XHR9XG5cblx0XHRcdFx0cmV0dXJuIHRoaXMudXNlckVudGl0eVNlcnZpY2UucGFjayh1c2VySWQsIHsgaWQ6IG1lSWQgfSk7XG5cdFx0XHR9KSkpLmZpbHRlcih4ID0+IHggIT0gbnVsbCk7XG5cdFx0XHQvLyBpZiBhbGwgdXNlcnMgaGF2ZSBiZWVuIGRlbGV0ZWQsIGRvbid0IHNob3cgdGhpcyBub3RpZmljYXRpb25cblx0XHRcdGlmICh1c2Vycy5sZW5ndGggPT09IDApIHtcblx0XHRcdFx0cmV0dXJuIG51bGw7XG5cdFx0XHR9XG5cblx0XHRcdHJldHVybiBhd2FpdCBhd2FpdEFsbCh7XG5cdFx0XHRcdGlkOiBub3RpZmljYXRpb24uaWQsXG5cdFx0XHRcdGNyZWF0ZWRBdDogbmV3IERhdGUobm90aWZpY2F0aW9uLmNyZWF0ZWRBdCkudG9JU09TdHJpbmcoKSxcblx0XHRcdFx0dHlwZTogbm90aWZpY2F0aW9uLnR5cGUsXG5cdFx0XHRcdG5vdGU6IG5vdGVJZk5lZWQsXG5cdFx0XHRcdHVzZXJzLFxuXHRcdFx0fSk7XG5cdFx0fVxuXHRcdC8vI2VuZHJlZ2lvblxuXG5cdFx0Y29uc3QgbmVlZHNSb2xlID0gbm90aWZpY2F0aW9uLnR5cGUgPT09ICdyb2xlQXNzaWduZWQnO1xuXHRcdGNvbnN0IHJvbGUgPSBuZWVkc1JvbGUgPyBhd2FpdCB0aGlzLnJvbGVFbnRpdHlTZXJ2aWNlLnBhY2sobm90aWZpY2F0aW9uLnJvbGVJZCkgOiB1bmRlZmluZWQ7XG5cdFx0Ly8gaWYgdGhlIHJvbGUgaGFzIGJlZW4gZGVsZXRlZCwgZG9uJ3Qgc2hvdyB0aGlzIG5vdGlmaWNhdGlvblxuXHRcdGlmIChuZWVkc1JvbGUgJiYgIXJvbGUpIHtcblx0XHRcdHJldHVybiBudWxsO1xuXHRcdH1cblxuXHRcdGNvbnN0IG5lZWRzQ2hhdFJvb21JbnZpdGF0aW9uID0gbm90aWZpY2F0aW9uLnR5cGUgPT09ICdjaGF0Um9vbUludml0YXRpb25SZWNlaXZlZCc7XG5cdFx0Y29uc3QgY2hhdFJvb21JbnZpdGF0aW9uID0gbmVlZHNDaGF0Um9vbUludml0YXRpb24gPyBhd2FpdCB0aGlzLmNoYXRFbnRpdHlTZXJ2aWNlLnBhY2tSb29tSW52aXRhdGlvbihub3RpZmljYXRpb24uaW52aXRhdGlvbklkLCB7IGlkOiBtZUlkIH0pLmNhdGNoKCgpID0+IG51bGwpIDogdW5kZWZpbmVkO1xuXHRcdC8vIGlmIHRoZSBpbnZpdGF0aW9uIGhhcyBiZWVuIGRlbGV0ZWQsIGRvbid0IHNob3cgdGhpcyBub3RpZmljYXRpb25cblx0XHRpZiAobmVlZHNDaGF0Um9vbUludml0YXRpb24gJiYgIWNoYXRSb29tSW52aXRhdGlvbikge1xuXHRcdFx0cmV0dXJuIG51bGw7XG5cdFx0fVxuXG5cdFx0cmV0dXJuIGF3YWl0IGF3YWl0QWxsKHtcblx0XHRcdGlkOiBub3RpZmljYXRpb24uaWQsXG5cdFx0XHRjcmVhdGVkQXQ6IG5ldyBEYXRlKG5vdGlmaWNhdGlvbi5jcmVhdGVkQXQpLnRvSVNPU3RyaW5nKCksXG5cdFx0XHR0eXBlOiBub3RpZmljYXRpb24udHlwZSxcblx0XHRcdHVzZXJJZDogJ25vdGlmaWVySWQnIGluIG5vdGlmaWNhdGlvbiA/IG5vdGlmaWNhdGlvbi5ub3RpZmllcklkIDogdW5kZWZpbmVkLFxuXHRcdFx0Li4uKHVzZXJJZk5lZWQgIT0gbnVsbCA/IHsgdXNlcjogdXNlcklmTmVlZCB9IDoge30pLFxuXHRcdFx0Li4uKG5vdGVJZk5lZWQgIT0gbnVsbCA/IHsgbm90ZTogbm90ZUlmTmVlZCB9IDoge30pLFxuXHRcdFx0Li4uKG5vdGlmaWNhdGlvbi50eXBlID09PSAncmVhY3Rpb24nID8ge1xuXHRcdFx0XHRyZWFjdGlvbjogbm90aWZpY2F0aW9uLnJlYWN0aW9uLFxuXHRcdFx0fSA6IHt9KSxcblx0XHRcdC4uLihub3RpZmljYXRpb24udHlwZSA9PT0gJ3JvbGVBc3NpZ25lZCcgPyB7XG5cdFx0XHRcdHJvbGU6IHJvbGUsXG5cdFx0XHR9IDoge30pLFxuXHRcdFx0Li4uKG5vdGlmaWNhdGlvbi50eXBlID09PSAnY2hhdFJvb21JbnZpdGF0aW9uUmVjZWl2ZWQnID8ge1xuXHRcdFx0XHRpbnZpdGF0aW9uOiBjaGF0Um9vbUludml0YXRpb24sXG5cdFx0XHR9IDoge30pLFxuXHRcdFx0Li4uKG5vdGlmaWNhdGlvbi50eXBlID09PSAnZm9sbG93UmVxdWVzdEFjY2VwdGVkJyA/IHtcblx0XHRcdFx0bWVzc2FnZTogbm90aWZpY2F0aW9uLm1lc3NhZ2UsXG5cdFx0XHR9IDoge30pLFxuXHRcdFx0Li4uKG5vdGlmaWNhdGlvbi50eXBlID09PSAnYWNoaWV2ZW1lbnRFYXJuZWQnID8ge1xuXHRcdFx0XHRhY2hpZXZlbWVudDogbm90aWZpY2F0aW9uLmFjaGlldmVtZW50LFxuXHRcdFx0fSA6IHt9KSxcblx0XHRcdC4uLihub3RpZmljYXRpb24udHlwZSA9PT0gJ2V4cG9ydENvbXBsZXRlZCcgPyB7XG5cdFx0XHRcdGV4cG9ydGVkRW50aXR5OiBub3RpZmljYXRpb24uZXhwb3J0ZWRFbnRpdHksXG5cdFx0XHRcdGZpbGVJZDogbm90aWZpY2F0aW9uLmZpbGVJZCxcblx0XHRcdH0gOiB7fSksXG5cdFx0XHQuLi4obm90aWZpY2F0aW9uLnR5cGUgPT09ICdhcHAnID8ge1xuXHRcdFx0XHRib2R5OiBub3RpZmljYXRpb24uY3VzdG9tQm9keSxcblx0XHRcdFx0aGVhZGVyOiBub3RpZmljYXRpb24uY3VzdG9tSGVhZGVyLFxuXHRcdFx0XHRpY29uOiBub3RpZmljYXRpb24uY3VzdG9tSWNvbixcblx0XHRcdH0gOiB7fSksXG5cdFx0fSk7XG5cdH1cblxuXHRhc3luYyAjcGFja01hbnlJbnRlcm5hbCA8VCBleHRlbmRzIE1pTm90aWZpY2F0aW9uIHwgTWlHcm91cGVkTm90aWZpY2F0aW9uPlx0KFxuXHRcdG5vdGlmaWNhdGlvbnM6IFRbXSxcblx0XHRtZUlkOiBNaVVzZXJbJ2lkJ10sXG5cdCk6IFByb21pc2U8VFtdPiB7XG5cdFx0aWYgKG5vdGlmaWNhdGlvbnMubGVuZ3RoID09PSAwKSByZXR1cm4gW107XG5cblx0XHRsZXQgdmFsaWROb3RpZmljYXRpb25zID0gbm90aWZpY2F0aW9ucztcblxuXHRcdHZhbGlkTm90aWZpY2F0aW9ucyA9IGF3YWl0IHRoaXMuI2ZpbHRlclZhbGlkTm90aWZpZXIodmFsaWROb3RpZmljYXRpb25zLCBtZUlkKTtcblxuXHRcdGNvbnN0IG5vdGVJZHMgPSB2YWxpZE5vdGlmaWNhdGlvbnMubWFwKHggPT4gJ25vdGVJZCcgaW4geCA/IHgubm90ZUlkIDogbnVsbCkuZmlsdGVyKHggPT4geCAhPSBudWxsKTtcblx0XHRjb25zdCBub3RlcyA9IG5vdGVJZHMubGVuZ3RoID4gMCA/IGF3YWl0IHRoaXMubm90ZXNSZXBvc2l0b3J5LmZpbmQoe1xuXHRcdFx0d2hlcmU6IHsgaWQ6IEluKG5vdGVJZHMpIH0sXG5cdFx0XHRyZWxhdGlvbnM6IFsndXNlcicsICdyZXBseScsICdyZXBseS51c2VyJywgJ3Jlbm90ZScsICdyZW5vdGUudXNlciddLFxuXHRcdH0pIDogW107XG5cdFx0Y29uc3QgcGFja2VkTm90ZXNBcnJheSA9IGF3YWl0IHRoaXMubm90ZUVudGl0eVNlcnZpY2UucGFja01hbnkobm90ZXMsIHsgaWQ6IG1lSWQgfSwge1xuXHRcdFx0ZGV0YWlsOiB0cnVlLFxuXHRcdH0pO1xuXHRcdGNvbnN0IHBhY2tlZE5vdGVzID0gbmV3IE1hcChwYWNrZWROb3Rlc0FycmF5Lm1hcChwID0+IFtwLmlkLCBwXSkpO1xuXG5cdFx0dmFsaWROb3RpZmljYXRpb25zID0gdmFsaWROb3RpZmljYXRpb25zLmZpbHRlcih4ID0+ICEoJ25vdGVJZCcgaW4geCkgfHwgcGFja2VkTm90ZXMuaGFzKHgubm90ZUlkKSk7XG5cblx0XHRjb25zdCB1c2VySWRzID0gW107XG5cdFx0Zm9yIChjb25zdCBub3RpZmljYXRpb24gb2YgdmFsaWROb3RpZmljYXRpb25zKSB7XG5cdFx0XHRpZiAoJ25vdGlmaWVySWQnIGluIG5vdGlmaWNhdGlvbikgdXNlcklkcy5wdXNoKG5vdGlmaWNhdGlvbi5ub3RpZmllcklkKTtcblx0XHRcdGlmIChub3RpZmljYXRpb24udHlwZSA9PT0gJ3JlYWN0aW9uOmdyb3VwZWQnKSB1c2VySWRzLnB1c2goLi4ubm90aWZpY2F0aW9uLnJlYWN0aW9ucy5tYXAoeCA9PiB4LnVzZXJJZCkpO1xuXHRcdFx0aWYgKG5vdGlmaWNhdGlvbi50eXBlID09PSAncmVub3RlOmdyb3VwZWQnKSB1c2VySWRzLnB1c2goLi4ubm90aWZpY2F0aW9uLnVzZXJJZHMpO1xuXHRcdH1cblx0XHRjb25zdCB1c2VycyA9IHVzZXJJZHMubGVuZ3RoID4gMCA/IGF3YWl0IHRoaXMudXNlcnNSZXBvc2l0b3J5LmZpbmQoe1xuXHRcdFx0d2hlcmU6IHsgaWQ6IEluKHVzZXJJZHMpIH0sXG5cdFx0fSkgOiBbXTtcblx0XHRjb25zdCBwYWNrZWRVc2Vyc0FycmF5ID0gYXdhaXQgdGhpcy51c2VyRW50aXR5U2VydmljZS5wYWNrTWFueSh1c2VycywgeyBpZDogbWVJZCB9KTtcblx0XHRjb25zdCBwYWNrZWRVc2VycyA9IG5ldyBNYXAocGFja2VkVXNlcnNBcnJheS5tYXAocCA9PiBbcC5pZCwgcF0pKTtcblxuXHRcdC8vIOaXouOBq+ino+axuuOBleOCjOOBn+ODleOCqeODreODvOODquOCr+OCqOOCueODiOOBrumAmuefpeOCkumZpOWkllxuXHRcdGNvbnN0IGZvbGxvd1JlcXVlc3ROb3RpZmljYXRpb25zID0gdmFsaWROb3RpZmljYXRpb25zLmZpbHRlcigoeCk6IHggaXMgRmlsdGVyVW5pb25CeVByb3BlcnR5PFQsICd0eXBlJywgJ3JlY2VpdmVGb2xsb3dSZXF1ZXN0Jz4gPT4geC50eXBlID09PSAncmVjZWl2ZUZvbGxvd1JlcXVlc3QnKTtcblx0XHRpZiAoZm9sbG93UmVxdWVzdE5vdGlmaWNhdGlvbnMubGVuZ3RoID4gMCkge1xuXHRcdFx0Y29uc3QgcmVxcyA9IGF3YWl0IHRoaXMuZm9sbG93UmVxdWVzdHNSZXBvc2l0b3J5LmZpbmQoe1xuXHRcdFx0XHR3aGVyZTogeyBmb2xsb3dlcklkOiBJbihmb2xsb3dSZXF1ZXN0Tm90aWZpY2F0aW9ucy5tYXAoeCA9PiB4Lm5vdGlmaWVySWQpKSB9LFxuXHRcdFx0fSk7XG5cdFx0XHR2YWxpZE5vdGlmaWNhdGlvbnMgPSB2YWxpZE5vdGlmaWNhdGlvbnMuZmlsdGVyKHggPT4gKHgudHlwZSAhPT0gJ3JlY2VpdmVGb2xsb3dSZXF1ZXN0JykgfHwgcmVxcy5zb21lKHIgPT4gci5mb2xsb3dlcklkID09PSB4Lm5vdGlmaWVySWQpKTtcblx0XHR9XG5cblx0XHRjb25zdCBwYWNrUHJvbWlzZXMgPSB2YWxpZE5vdGlmaWNhdGlvbnMubWFwKHggPT4ge1xuXHRcdFx0cmV0dXJuIHRoaXMucGFjayhcblx0XHRcdFx0eCxcblx0XHRcdFx0bWVJZCxcblx0XHRcdFx0eyBjaGVja1ZhbGlkTm90aWZpZXI6IGZhbHNlIH0sXG5cdFx0XHRcdHsgcGFja2VkTm90ZXMsIHBhY2tlZFVzZXJzIH0sXG5cdFx0XHQpO1xuXHRcdH0pO1xuXG5cdFx0cmV0dXJuIChhd2FpdCBQcm9taXNlLmFsbChwYWNrUHJvbWlzZXMpKS5maWx0ZXIoeCA9PiB4ICE9IG51bGwpO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyBwYWNrKFxuXHRcdHNyYzogTWlOb3RpZmljYXRpb24gfCBNaUdyb3VwZWROb3RpZmljYXRpb24sXG5cdFx0bWVJZDogTWlVc2VyWydpZCddLFxuXG5cdFx0b3B0aW9uczoge1xuXHRcdFx0Y2hlY2tWYWxpZE5vdGlmaWVyPzogYm9vbGVhbjtcblx0XHR9LFxuXHRcdGhpbnQ/OiB7XG5cdFx0XHRwYWNrZWROb3RlczogTWFwPE1pTm90ZVsnaWQnXSwgUGFja2VkPCdOb3RlJz4+O1xuXHRcdFx0cGFja2VkVXNlcnM6IE1hcDxNaVVzZXJbJ2lkJ10sIFBhY2tlZDwnVXNlckxpdGUnPj47XG5cdFx0fSxcblx0KTogUHJvbWlzZTxQYWNrZWQ8J05vdGlmaWNhdGlvbic+IHwgbnVsbD4ge1xuXHRcdHJldHVybiBhd2FpdCB0aGlzLiNwYWNrSW50ZXJuYWwoc3JjLCBtZUlkLCBvcHRpb25zLCBoaW50KTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgcGFja01hbnkoXG5cdFx0bm90aWZpY2F0aW9uczogTWlOb3RpZmljYXRpb25bXSxcblx0XHRtZUlkOiBNaVVzZXJbJ2lkJ10sXG5cdCk6IFByb21pc2U8TWlOb3RpZmljYXRpb25bXT4ge1xuXHRcdHJldHVybiBhd2FpdCB0aGlzLiNwYWNrTWFueUludGVybmFsKG5vdGlmaWNhdGlvbnMsIG1lSWQpO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyBwYWNrR3JvdXBlZE1hbnkoXG5cdFx0bm90aWZpY2F0aW9uczogTWlHcm91cGVkTm90aWZpY2F0aW9uW10sXG5cdFx0bWVJZDogTWlVc2VyWydpZCddLFxuXHQpOiBQcm9taXNlPE1pR3JvdXBlZE5vdGlmaWNhdGlvbltdPiB7XG5cdFx0cmV0dXJuIGF3YWl0IHRoaXMuI3BhY2tNYW55SW50ZXJuYWwobm90aWZpY2F0aW9ucywgbWVJZCk7XG5cdH1cblxuXHQvKipcblx0ICogbm90aWZpZXLjgYzlrZjlnKjjgZnjgovjgYvjgIHjg5/jg6Xjg7zjg4jjgZXjgozjgabjgYTjgarjgYTjgYvjgIHjgrXjgrnjg5rjg7Pjg4njgZXjgozjgabjgYTjgarjgYTjgYvjgpLnorroqo3jgZnjgot2YWxpZGF0b3Jcblx0ICovXG5cdCN2YWxpZGF0ZU5vdGlmaWVyIDxUIGV4dGVuZHMgTWlOb3RpZmljYXRpb24gfCBNaUdyb3VwZWROb3RpZmljYXRpb24+IChcblx0XHRub3RpZmljYXRpb246IFQsXG5cdFx0dXNlcklkc1dob01lTXV0aW5nOiBTZXQ8TWlVc2VyWydpZCddPixcblx0XHR1c2VyTXV0ZWRJbnN0YW5jZXM6IFNldDxzdHJpbmc+LFxuXHRcdG5vdGlmaWVyczogTWlVc2VyW10sXG5cdCk6IGJvb2xlYW4ge1xuXHRcdGlmICghKCdub3RpZmllcklkJyBpbiBub3RpZmljYXRpb24pKSByZXR1cm4gdHJ1ZTtcblx0XHRpZiAodXNlcklkc1dob01lTXV0aW5nLmhhcyhub3RpZmljYXRpb24ubm90aWZpZXJJZCkpIHJldHVybiBmYWxzZTtcblxuXHRcdGNvbnN0IG5vdGlmaWVyID0gbm90aWZpZXJzLmZpbmQoeCA9PiB4LmlkID09PSBub3RpZmljYXRpb24ubm90aWZpZXJJZCkgPz8gbnVsbDtcblxuXHRcdGlmIChub3RpZmllciA9PSBudWxsKSByZXR1cm4gZmFsc2U7XG5cdFx0aWYgKG5vdGlmaWVyLmhvc3QgJiYgdXNlck11dGVkSW5zdGFuY2VzLmhhcyhub3RpZmllci5ob3N0KSkgcmV0dXJuIGZhbHNlO1xuXG5cdFx0aWYgKG5vdGlmaWVyLmlzU3VzcGVuZGVkKSByZXR1cm4gZmFsc2U7XG5cblx0XHRyZXR1cm4gdHJ1ZTtcblx0fVxuXG5cdC8qKlxuXHQgKiBub3RpZmllcuOBjOWtmOWcqOOBmeOCi+OBi+OAgeODn+ODpeODvOODiOOBleOCjOOBpuOBhOOBquOBhOOBi+OAgeOCteOCueODmuODs+ODieOBleOCjOOBpuOBhOOBquOBhOOBi+OCkuWun+mam+OBq+eiuuiqjeOBmeOCi1xuXHQgKi9cblx0YXN5bmMgI2lzVmFsaWROb3RpZmllcihcblx0XHRub3RpZmljYXRpb246IE1pTm90aWZpY2F0aW9uIHwgTWlHcm91cGVkTm90aWZpY2F0aW9uLFxuXHRcdG1lSWQ6IE1pVXNlclsnaWQnXSxcblx0KTogUHJvbWlzZTxib29sZWFuPiB7XG5cdFx0cmV0dXJuIChhd2FpdCB0aGlzLiNmaWx0ZXJWYWxpZE5vdGlmaWVyKFtub3RpZmljYXRpb25dLCBtZUlkKSkubGVuZ3RoID09PSAxO1xuXHR9XG5cblx0LyoqXG5cdCAqIG5vdGlmaWVy44GM5a2Y5Zyo44GZ44KL44GL44CB44Of44Ol44O844OI44GV44KM44Gm44GE44Gq44GE44GL44CB44K144K544Oa44Oz44OJ44GV44KM44Gm44GE44Gq44GE44GL44KS5a6f6Zqb44Gr6KSH5pWw56K66KqN44GZ44KLXG5cdCAqL1xuXHRhc3luYyAjZmlsdGVyVmFsaWROb3RpZmllciA8VCBleHRlbmRzIE1pTm90aWZpY2F0aW9uIHwgTWlHcm91cGVkTm90aWZpY2F0aW9uPiAoXG5cdFx0bm90aWZpY2F0aW9uczogVFtdLFxuXHRcdG1lSWQ6IE1pVXNlclsnaWQnXSxcblx0KTogUHJvbWlzZTxUW10+IHtcblx0XHRjb25zdCBbXG5cdFx0XHR1c2VySWRzV2hvTWVNdXRpbmcsXG5cdFx0XHR1c2VyTXV0ZWRJbnN0YW5jZXMsXG5cdFx0XSA9IGF3YWl0IFByb21pc2UuYWxsKFtcblx0XHRcdHRoaXMuY2FjaGVTZXJ2aWNlLnVzZXJNdXRpbmdzQ2FjaGUuZmV0Y2gobWVJZCksXG5cdFx0XHR0aGlzLmNhY2hlU2VydmljZS51c2VyUHJvZmlsZUNhY2hlLmZldGNoKG1lSWQpLnRoZW4ocCA9PiBuZXcgU2V0KHAubXV0ZWRJbnN0YW5jZXMpKSxcblx0XHRdKTtcblxuXHRcdGNvbnN0IG5vdGlmaWVySWRzID0gbm90aWZpY2F0aW9ucy5tYXAobm90aWZpY2F0aW9uID0+ICdub3RpZmllcklkJyBpbiBub3RpZmljYXRpb24gPyBub3RpZmljYXRpb24ubm90aWZpZXJJZCA6IG51bGwpLmZpbHRlcih4ID0+IHggIT0gbnVsbCk7XG5cdFx0Y29uc3Qgbm90aWZpZXJzID0gbm90aWZpZXJJZHMubGVuZ3RoID4gMCA/IGF3YWl0IHRoaXMudXNlcnNSZXBvc2l0b3J5LmZpbmQoe1xuXHRcdFx0d2hlcmU6IHsgaWQ6IEluKG5vdGlmaWVySWRzKSB9LFxuXHRcdH0pIDogW107XG5cblx0XHRjb25zdCBmaWx0ZXJlZE5vdGlmaWNhdGlvbnMgPSAoKGF3YWl0IFByb21pc2UuYWxsKG5vdGlmaWNhdGlvbnMubWFwKGFzeW5jIChub3RpZmljYXRpb24pID0+IHtcblx0XHRcdGNvbnN0IGlzVmFsaWQgPSB0aGlzLiN2YWxpZGF0ZU5vdGlmaWVyKG5vdGlmaWNhdGlvbiwgdXNlcklkc1dob01lTXV0aW5nLCB1c2VyTXV0ZWRJbnN0YW5jZXMsIG5vdGlmaWVycyk7XG5cdFx0XHRyZXR1cm4gaXNWYWxpZCA/IG5vdGlmaWNhdGlvbiA6IG51bGw7XG5cdFx0fSkpKSBhcyBbVCB8IG51bGxdICkuZmlsdGVyKHggPT4geCAhPSBudWxsKTtcblxuXHRcdHJldHVybiBmaWx0ZXJlZE5vdGlmaWNhdGlvbnM7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJJbmplY3QiLCJJbmplY3RhYmxlIiwiTW9kdWxlUmVmIiwiSW4iLCJESSIsImF3YWl0QWxsIiwiYmluZFRoaXMiLCJDYWNoZVNlcnZpY2UiLCJOT1RFX1JFUVVJUkVEX05PVElGSUNBVElPTl9UWVBFUyIsIlNldCIsIk5vdGlmaWNhdGlvbkVudGl0eVNlcnZpY2UiLCJ1c2VyRW50aXR5U2VydmljZSIsIm5vdGVFbnRpdHlTZXJ2aWNlIiwicm9sZUVudGl0eVNlcnZpY2UiLCJjaGF0RW50aXR5U2VydmljZSIsIm1vZHVsZVJlZiIsIm5vdGVzUmVwb3NpdG9yeSIsInVzZXJzUmVwb3NpdG9yeSIsImZvbGxvd1JlcXVlc3RzUmVwb3NpdG9yeSIsImNhY2hlU2VydmljZSIsIm9uTW9kdWxlSW5pdCIsImdldCIsInNyYyIsIm1lSWQiLCJvcHRpb25zIiwiaGludCIsIm5vdGlmaWNhdGlvbiIsImNoZWNrVmFsaWROb3RpZmllciIsIm5lZWRzTm90ZSIsImhhcyIsInR5cGUiLCJub3RlSWZOZWVkIiwicGFja2VkTm90ZXMiLCJub3RlSWQiLCJwYWNrIiwiaWQiLCJkZXRhaWwiLCJ1bmRlZmluZWQiLCJuZWVkc1VzZXIiLCJ1c2VySWZOZWVkIiwicGFja2VkVXNlcnMiLCJub3RpZmllcklkIiwicmVhY3Rpb25zIiwiUHJvbWlzZSIsImFsbCIsIm1hcCIsInJlYWN0aW9uIiwidXNlciIsInVzZXJJZCIsImZpbHRlciIsInIiLCJsZW5ndGgiLCJjcmVhdGVkQXQiLCJEYXRlIiwidG9JU09TdHJpbmciLCJub3RlIiwidXNlcnMiLCJ1c2VySWRzIiwicGFja2VkVXNlciIsIngiLCJuZWVkc1JvbGUiLCJyb2xlIiwicm9sZUlkIiwibmVlZHNDaGF0Um9vbUludml0YXRpb24iLCJjaGF0Um9vbUludml0YXRpb24iLCJwYWNrUm9vbUludml0YXRpb24iLCJpbnZpdGF0aW9uSWQiLCJjYXRjaCIsImludml0YXRpb24iLCJtZXNzYWdlIiwiYWNoaWV2ZW1lbnQiLCJleHBvcnRlZEVudGl0eSIsImZpbGVJZCIsImJvZHkiLCJjdXN0b21Cb2R5IiwiaGVhZGVyIiwiY3VzdG9tSGVhZGVyIiwiaWNvbiIsImN1c3RvbUljb24iLCJub3RpZmljYXRpb25zIiwidmFsaWROb3RpZmljYXRpb25zIiwibm90ZUlkcyIsIm5vdGVzIiwiZmluZCIsIndoZXJlIiwicmVsYXRpb25zIiwicGFja2VkTm90ZXNBcnJheSIsInBhY2tNYW55IiwiTWFwIiwicCIsInB1c2giLCJwYWNrZWRVc2Vyc0FycmF5IiwiZm9sbG93UmVxdWVzdE5vdGlmaWNhdGlvbnMiLCJyZXFzIiwiZm9sbG93ZXJJZCIsInNvbWUiLCJwYWNrUHJvbWlzZXMiLCJwYWNrR3JvdXBlZE1hbnkiLCJ1c2VySWRzV2hvTWVNdXRpbmciLCJ1c2VyTXV0ZWRJbnN0YW5jZXMiLCJub3RpZmllcnMiLCJub3RpZmllciIsImhvc3QiLCJpc1N1c3BlbmRlZCIsInVzZXJNdXRpbmdzQ2FjaGUiLCJmZXRjaCIsInVzZXJQcm9maWxlQ2FjaGUiLCJ0aGVuIiwibXV0ZWRJbnN0YW5jZXMiLCJub3RpZmllcklkcyIsImZpbHRlcmVkTm90aWZpY2F0aW9ucyIsImlzVmFsaWQiXSwibWFwcGluZ3MiOiI7Ozs7Ozs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBU0EsTUFBTSxFQUFFQyxVQUFVLFFBQVEsaUJBQWlCO0FBQ3BELFNBQVNDLFNBQVMsUUFBUSxlQUFlO0FBQ3pDLFNBQVNDLEVBQUUsUUFBUSxVQUFVO0FBQzdCLFNBQVNDLEVBQUUsUUFBUSxzQkFBa0I7QUFFckMsU0FBU0MsUUFBUSxRQUFRLGtDQUE4QjtBQUl2RCxTQUFTQyxRQUFRLFFBQVEsc0JBQWtCO0FBRTNDLFNBQVNDLFlBQVksUUFBUSxxQkFBeUI7QUFPdEQsTUFBTUMsbUNBQW1DLElBQUlDLElBQUk7SUFDaEQ7SUFDQTtJQUNBO0lBQ0E7SUFDQTtJQUNBO0lBQ0E7SUFDQTtJQUNBO0lBQ0E7Q0FDQTtBQUdELE9BQU8sTUFBTUM7Ozs7OztJQUNKQyxrQkFBcUM7SUFDckNDLGtCQUFxQztJQUNyQ0Msa0JBQXFDO0lBQ3JDQyxrQkFBcUM7SUFFN0MsWUFDQyxBQUFRQyxTQUFvQixFQUU1QixBQUNRQyxlQUFnQyxFQUV4QyxBQUNRQyxlQUFnQyxFQUV4QyxBQUNRQyx3QkFBa0QsRUFFMUQsQUFBUUMsWUFBMEIsQ0FDakM7YUFaT0osWUFBQUE7YUFHQUMsa0JBQUFBO2FBR0FDLGtCQUFBQTthQUdBQywyQkFBQUE7YUFFQUMsZUFBQUE7SUFFVDtJQUVBQyxlQUFlO1FBQ2QsSUFBSSxDQUFDVCxpQkFBaUIsR0FBRyxJQUFJLENBQUNJLFNBQVMsQ0FBQ00sR0FBRyxDQUFDO1FBQzVDLElBQUksQ0FBQ1Qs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