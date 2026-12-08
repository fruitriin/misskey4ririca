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
import { Brackets, EntityNotFoundError } from "typeorm";
import { DI } from "../di-symbols.js";
import { bindThis } from "../decorators.js";
import { IdService } from "./IdService.js";
import { AnnouncementEntityService } from "./entities/AnnouncementEntityService.js";
import { GlobalEventService } from "./GlobalEventService.js";
import { ModerationLogService } from "./ModerationLogService.js";
export class AnnouncementService {
    announcementsRepository;
    announcementReadsRepository;
    usersRepository;
    idService;
    globalEventService;
    moderationLogService;
    announcementEntityService;
    constructor(announcementsRepository, announcementReadsRepository, usersRepository, idService, globalEventService, moderationLogService, announcementEntityService){
        this.announcementsRepository = announcementsRepository;
        this.announcementReadsRepository = announcementReadsRepository;
        this.usersRepository = usersRepository;
        this.idService = idService;
        this.globalEventService = globalEventService;
        this.moderationLogService = moderationLogService;
        this.announcementEntityService = announcementEntityService;
    }
    async getReads(userId) {
        return this.announcementReadsRepository.findBy({
            userId: userId
        });
    }
    async getUnreadAnnouncements(user) {
        const readsQuery = this.announcementReadsRepository.createQueryBuilder('read').select('read.announcementId').where('read.userId = :userId', {
            userId: user.id
        });
        const q = this.announcementsRepository.createQueryBuilder('announcement').where('announcement.isActive = true').andWhere('announcement.silence = false').andWhere(new Brackets((qb)=>{
            qb.orWhere('announcement.userId = :userId', {
                userId: user.id
            });
            qb.orWhere('announcement.userId IS NULL');
        })).andWhere(new Brackets((qb)=>{
            qb.orWhere('announcement.forExistingUsers = false');
            qb.orWhere('announcement.id > :userId', {
                userId: user.id
            });
        })).andWhere(`announcement.id NOT IN (${readsQuery.getQuery()})`);
        q.setParameters(readsQuery.getParameters());
        return q.getMany();
    }
    async create(values, moderator) {
        const announcement = await this.announcementsRepository.insertOne({
            id: this.idService.gen(),
            updatedAt: null,
            title: values.title,
            text: values.text,
            imageUrl: values.imageUrl || null,
            icon: values.icon,
            display: values.display,
            forExistingUsers: values.forExistingUsers,
            silence: values.silence,
            needConfirmationToRead: values.needConfirmationToRead,
            userId: values.userId
        });
        const packed = await this.announcementEntityService.pack(announcement);
        if (values.userId) {
            this.globalEventService.publishMainStream(values.userId, 'announcementCreated', {
                announcement: packed
            });
            if (moderator) {
                const user = await this.usersRepository.findOneByOrFail({
                    id: values.userId
                });
                this.moderationLogService.log(moderator, 'createUserAnnouncement', {
                    announcementId: announcement.id,
                    announcement: announcement,
                    userId: values.userId,
                    userUsername: user.username,
                    userHost: user.host
                });
            }
        } else {
            this.globalEventService.publishBroadcastStream('announcementCreated', {
                announcement: packed
            });
            if (moderator) {
                this.moderationLogService.log(moderator, 'createGlobalAnnouncement', {
                    announcementId: announcement.id,
                    announcement: announcement
                });
            }
        }
        return {
            raw: announcement,
            packed: packed
        };
    }
    async update(announcement, values, moderator) {
        await this.announcementsRepository.update(announcement.id, {
            updatedAt: new Date(),
            title: values.title,
            text: values.text,
            /* eslint-disable-next-line @typescript-eslint/prefer-nullish-coalescing -- 空の文字列の場合、nullを渡すようにするため */ imageUrl: values.imageUrl || null,
            display: values.display,
            icon: values.icon,
            forExistingUsers: values.forExistingUsers,
            silence: values.silence,
            needConfirmationToRead: values.needConfirmationToRead,
            isActive: values.isActive
        });
        const after = await this.announcementsRepository.findOneByOrFail({
            id: announcement.id
        });
        if (moderator) {
            if (announcement.userId) {
                const user = await this.usersRepository.findOneByOrFail({
                    id: announcement.userId
                });
                this.moderationLogService.log(moderator, 'updateUserAnnouncement', {
                    announcementId: announcement.id,
                    before: announcement,
                    after: after,
                    userId: announcement.userId,
                    userUsername: user.username,
                    userHost: user.host
                });
            } else {
                this.moderationLogService.log(moderator, 'updateGlobalAnnouncement', {
                    announcementId: announcement.id,
                    before: announcement,
                    after: after
                });
            }
        }
    }
    async delete(announcement, moderator) {
        await this.announcementsRepository.delete(announcement.id);
        if (moderator) {
            if (announcement.userId) {
                const user = await this.usersRepository.findOneByOrFail({
                    id: announcement.userId
                });
                this.moderationLogService.log(moderator, 'deleteUserAnnouncement', {
                    announcementId: announcement.id,
                    announcement: announcement,
                    userId: announcement.userId,
                    userUsername: user.username,
                    userHost: user.host
                });
            } else {
                this.moderationLogService.log(moderator, 'deleteGlobalAnnouncement', {
                    announcementId: announcement.id,
                    announcement: announcement
                });
            }
        }
    }
    async getAnnouncement(announcementId, me) {
        const announcement = await this.announcementsRepository.findOneByOrFail({
            id: announcementId
        });
        if (me) {
            if (announcement.userId && announcement.userId !== me.id) {
                throw new EntityNotFoundError(this.announcementsRepository.metadata.target, {
                    id: announcementId
                });
            }
            const read = await this.announcementReadsRepository.findOneBy({
                announcementId: announcement.id,
                userId: me.id
            });
            return this.announcementEntityService.pack({
                ...announcement,
                isRead: read !== null
            }, me);
        } else {
            return this.announcementEntityService.pack(announcement, null);
        }
    }
    async read(user, announcementId) {
        try {
            await this.announcementReadsRepository.insert({
                id: this.idService.gen(),
                announcementId: announcementId,
                userId: user.id
            });
        } catch (_) {
            return;
        }
        const announcement = await this.announcementsRepository.findOneBy({
            id: announcementId
        });
        if (announcement != null && announcement.userId === user.id) {
            await this.announcementsRepository.update(announcementId, {
                isActive: false
            });
        }
        if ((await this.getUnreadAnnouncements(user)).length === 0) {
            this.globalEventService.publishMainStream(user.id, 'readAllAnnouncements');
        }
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], AnnouncementService.prototype, "getReads", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiUser === "undefined" ? Object : MiUser
    ]),
    _ts_metadata("design:returntype", Promise)
], AnnouncementService.prototype, "getUnreadAnnouncements", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof Partial === "undefined" ? Object : Partial,
        typeof MiUser === "undefined" ? Object : MiUser
    ]),
    _ts_metadata("design:returntype", Promise)
], AnnouncementService.prototype, "create", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiAnnouncement === "undefined" ? Object : MiAnnouncement,
        typeof Partial === "undefined" ? Object : Partial,
        typeof MiUser === "undefined" ? Object : MiUser
    ]),
    _ts_metadata("design:returntype", Promise)
], AnnouncementService.prototype, "update", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiAnnouncement === "undefined" ? Object : MiAnnouncement,
        typeof MiUser === "undefined" ? Object : MiUser
    ]),
    _ts_metadata("design:returntype", Promise)
], AnnouncementService.prototype, "delete", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], AnnouncementService.prototype, "getAnnouncement", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiUser === "undefined" ? Object : MiUser,
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], AnnouncementService.prototype, "read", null);
AnnouncementService = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.announcementsRepository)),
    _ts_param(1, Inject(DI.announcementReadsRepository)),
    _ts_param(2, Inject(DI.usersRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof AnnouncementsRepository === "undefined" ? Object : AnnouncementsRepository,
        typeof AnnouncementReadsRepository === "undefined" ? Object : AnnouncementReadsRepository,
        typeof UsersRepository === "undefined" ? Object : UsersRepository,
        typeof IdService === "undefined" ? Object : IdService,
        typeof GlobalEventService === "undefined" ? Object : GlobalEventService,
        typeof ModerationLogService === "undefined" ? Object : ModerationLogService,
        typeof AnnouncementEntityService === "undefined" ? Object : AnnouncementEntityService
    ])
], AnnouncementService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9jb3JlL0Fubm91bmNlbWVudFNlcnZpY2UudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEluamVjdCwgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB7IEJyYWNrZXRzLCBFbnRpdHlOb3RGb3VuZEVycm9yIH0gZnJvbSAndHlwZW9ybSc7XG5pbXBvcnQgeyBESSB9IGZyb20gJ0AvZGktc3ltYm9scy5qcyc7XG5pbXBvcnQgdHlwZSB7IE1pVXNlciB9IGZyb20gJ0AvbW9kZWxzL1VzZXIuanMnO1xuaW1wb3J0IHR5cGUgeyBBbm5vdW5jZW1lbnRSZWFkc1JlcG9zaXRvcnksIEFubm91bmNlbWVudHNSZXBvc2l0b3J5LCBNaUFubm91bmNlbWVudCwgTWlBbm5vdW5jZW1lbnRSZWFkLCBVc2Vyc1JlcG9zaXRvcnkgfSBmcm9tICdAL21vZGVscy9fLmpzJztcbmltcG9ydCB7IGJpbmRUaGlzIH0gZnJvbSAnQC9kZWNvcmF0b3JzLmpzJztcbmltcG9ydCB7IFBhY2tlZCB9IGZyb20gJ0AvbWlzYy9qc29uLXNjaGVtYS5qcyc7XG5pbXBvcnQgeyBJZFNlcnZpY2UgfSBmcm9tICdAL2NvcmUvSWRTZXJ2aWNlLmpzJztcbmltcG9ydCB7IEFubm91bmNlbWVudEVudGl0eVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvZW50aXRpZXMvQW5ub3VuY2VtZW50RW50aXR5U2VydmljZS5qcyc7XG5pbXBvcnQgeyBHbG9iYWxFdmVudFNlcnZpY2UgfSBmcm9tICdAL2NvcmUvR2xvYmFsRXZlbnRTZXJ2aWNlLmpzJztcbmltcG9ydCB7IE1vZGVyYXRpb25Mb2dTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL01vZGVyYXRpb25Mb2dTZXJ2aWNlLmpzJztcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGNsYXNzIEFubm91bmNlbWVudFNlcnZpY2Uge1xuXHRjb25zdHJ1Y3Rvcihcblx0XHRASW5qZWN0KERJLmFubm91bmNlbWVudHNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgYW5ub3VuY2VtZW50c1JlcG9zaXRvcnk6IEFubm91bmNlbWVudHNSZXBvc2l0b3J5LFxuXG5cdFx0QEluamVjdChESS5hbm5vdW5jZW1lbnRSZWFkc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSBhbm5vdW5jZW1lbnRSZWFkc1JlcG9zaXRvcnk6IEFubm91bmNlbWVudFJlYWRzUmVwb3NpdG9yeSxcblxuXHRcdEBJbmplY3QoREkudXNlcnNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgdXNlcnNSZXBvc2l0b3J5OiBVc2Vyc1JlcG9zaXRvcnksXG5cblx0XHRwcml2YXRlIGlkU2VydmljZTogSWRTZXJ2aWNlLFxuXHRcdHByaXZhdGUgZ2xvYmFsRXZlbnRTZXJ2aWNlOiBHbG9iYWxFdmVudFNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBtb2RlcmF0aW9uTG9nU2VydmljZTogTW9kZXJhdGlvbkxvZ1NlcnZpY2UsXG5cdFx0cHJpdmF0ZSBhbm5vdW5jZW1lbnRFbnRpdHlTZXJ2aWNlOiBBbm5vdW5jZW1lbnRFbnRpdHlTZXJ2aWNlLFxuXHQpIHtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgZ2V0UmVhZHModXNlcklkOiBNaVVzZXJbJ2lkJ10pOiBQcm9taXNlPE1pQW5ub3VuY2VtZW50UmVhZFtdPiB7XG5cdFx0cmV0dXJuIHRoaXMuYW5ub3VuY2VtZW50UmVhZHNSZXBvc2l0b3J5LmZpbmRCeSh7XG5cdFx0XHR1c2VySWQ6IHVzZXJJZCxcblx0XHR9KTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgZ2V0VW5yZWFkQW5ub3VuY2VtZW50cyh1c2VyOiBNaVVzZXIpOiBQcm9taXNlPE1pQW5ub3VuY2VtZW50W10+IHtcblx0XHRjb25zdCByZWFkc1F1ZXJ5ID0gdGhpcy5hbm5vdW5jZW1lbnRSZWFkc1JlcG9zaXRvcnkuY3JlYXRlUXVlcnlCdWlsZGVyKCdyZWFkJylcblx0XHRcdC5zZWxlY3QoJ3JlYWQuYW5ub3VuY2VtZW50SWQnKVxuXHRcdFx0LndoZXJlKCdyZWFkLnVzZXJJZCA9IDp1c2VySWQnLCB7IHVzZXJJZDogdXNlci5pZCB9KTtcblxuXHRcdGNvbnN0IHEgPSB0aGlzLmFubm91bmNlbWVudHNSZXBvc2l0b3J5LmNyZWF0ZVF1ZXJ5QnVpbGRlcignYW5ub3VuY2VtZW50Jylcblx0XHRcdC53aGVyZSgnYW5ub3VuY2VtZW50LmlzQWN0aXZlID0gdHJ1ZScpXG5cdFx0XHQuYW5kV2hlcmUoJ2Fubm91bmNlbWVudC5zaWxlbmNlID0gZmFsc2UnKVxuXHRcdFx0LmFuZFdoZXJlKG5ldyBCcmFja2V0cyhxYiA9PiB7XG5cdFx0XHRcdHFiLm9yV2hlcmUoJ2Fubm91bmNlbWVudC51c2VySWQgPSA6dXNlcklkJywgeyB1c2VySWQ6IHVzZXIuaWQgfSk7XG5cdFx0XHRcdHFiLm9yV2hlcmUoJ2Fubm91bmNlbWVudC51c2VySWQgSVMgTlVMTCcpO1xuXHRcdFx0fSkpXG5cdFx0XHQuYW5kV2hlcmUobmV3IEJyYWNrZXRzKHFiID0+IHtcblx0XHRcdFx0cWIub3JXaGVyZSgnYW5ub3VuY2VtZW50LmZvckV4aXN0aW5nVXNlcnMgPSBmYWxzZScpO1xuXHRcdFx0XHRxYi5vcldoZXJlKCdhbm5vdW5jZW1lbnQuaWQgPiA6dXNlcklkJywgeyB1c2VySWQ6IHVzZXIuaWQgfSk7XG5cdFx0XHR9KSlcblx0XHRcdC5hbmRXaGVyZShgYW5ub3VuY2VtZW50LmlkIE5PVCBJTiAoJHsgcmVhZHNRdWVyeS5nZXRRdWVyeSgpIH0pYCk7XG5cblx0XHRxLnNldFBhcmFtZXRlcnMocmVhZHNRdWVyeS5nZXRQYXJhbWV0ZXJzKCkpO1xuXG5cdFx0cmV0dXJuIHEuZ2V0TWFueSgpO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyBjcmVhdGUodmFsdWVzOiBQYXJ0aWFsPE1pQW5ub3VuY2VtZW50PiwgbW9kZXJhdG9yPzogTWlVc2VyKTogUHJvbWlzZTx7IHJhdzogTWlBbm5vdW5jZW1lbnQ7IHBhY2tlZDogUGFja2VkPCdBbm5vdW5jZW1lbnQnPiB9PiB7XG5cdFx0Y29uc3QgYW5ub3VuY2VtZW50ID0gYXdhaXQgdGhpcy5hbm5vdW5jZW1lbnRzUmVwb3NpdG9yeS5pbnNlcnRPbmUoe1xuXHRcdFx0aWQ6IHRoaXMuaWRTZXJ2aWNlLmdlbigpLFxuXHRcdFx0dXBkYXRlZEF0OiBudWxsLFxuXHRcdFx0dGl0bGU6IHZhbHVlcy50aXRsZSxcblx0XHRcdHRleHQ6IHZhbHVlcy50ZXh0LFxuXHRcdFx0aW1hZ2VVcmw6IHZhbHVlcy5pbWFnZVVybCB8fCBudWxsLFxuXHRcdFx0aWNvbjogdmFsdWVzLmljb24sXG5cdFx0XHRkaXNwbGF5OiB2YWx1ZXMuZGlzcGxheSxcblx0XHRcdGZvckV4aXN0aW5nVXNlcnM6IHZhbHVlcy5mb3JFeGlzdGluZ1VzZXJzLFxuXHRcdFx0c2lsZW5jZTogdmFsdWVzLnNpbGVuY2UsXG5cdFx0XHRuZWVkQ29uZmlybWF0aW9uVG9SZWFkOiB2YWx1ZXMubmVlZENvbmZpcm1hdGlvblRvUmVhZCxcblx0XHRcdHVzZXJJZDogdmFsdWVzLnVzZXJJZCxcblx0XHR9KTtcblxuXHRcdGNvbnN0IHBhY2tlZCA9IGF3YWl0IHRoaXMuYW5ub3VuY2VtZW50RW50aXR5U2VydmljZS5wYWNrKGFubm91bmNlbWVudCk7XG5cblx0XHRpZiAodmFsdWVzLnVzZXJJZCkge1xuXHRcdFx0dGhpcy5nbG9iYWxFdmVudFNlcnZpY2UucHVibGlzaE1haW5TdHJlYW0odmFsdWVzLnVzZXJJZCwgJ2Fubm91bmNlbWVudENyZWF0ZWQnLCB7XG5cdFx0XHRcdGFubm91bmNlbWVudDogcGFja2VkLFxuXHRcdFx0fSk7XG5cblx0XHRcdGlmIChtb2RlcmF0b3IpIHtcblx0XHRcdFx0Y29uc3QgdXNlciA9IGF3YWl0IHRoaXMudXNlcnNSZXBvc2l0b3J5LmZpbmRPbmVCeU9yRmFpbCh7IGlkOiB2YWx1ZXMudXNlcklkIH0pO1xuXHRcdFx0XHR0aGlzLm1vZGVyYXRpb25Mb2dTZXJ2aWNlLmxvZyhtb2RlcmF0b3IsICdjcmVhdGVVc2VyQW5ub3VuY2VtZW50Jywge1xuXHRcdFx0XHRcdGFubm91bmNlbWVudElkOiBhbm5vdW5jZW1lbnQuaWQsXG5cdFx0XHRcdFx0YW5ub3VuY2VtZW50OiBhbm5vdW5jZW1lbnQsXG5cdFx0XHRcdFx0dXNlcklkOiB2YWx1ZXMudXNlcklkLFxuXHRcdFx0XHRcdHVzZXJVc2VybmFtZTogdXNlci51c2VybmFtZSxcblx0XHRcdFx0XHR1c2VySG9zdDogdXNlci5ob3N0LFxuXHRcdFx0XHR9KTtcblx0XHRcdH1cblx0XHR9IGVsc2Uge1xuXHRcdFx0dGhpcy5nbG9iYWxFdmVudFNlcnZpY2UucHVibGlzaEJyb2FkY2FzdFN0cmVhbSgnYW5ub3VuY2VtZW50Q3JlYXRlZCcsIHtcblx0XHRcdFx0YW5ub3VuY2VtZW50OiBwYWNrZWQsXG5cdFx0XHR9KTtcblxuXHRcdFx0aWYgKG1vZGVyYXRvcikge1xuXHRcdFx0XHR0aGlzLm1vZGVyYXRpb25Mb2dTZXJ2aWNlLmxvZyhtb2RlcmF0b3IsICdjcmVhdGVHbG9iYWxBbm5vdW5jZW1lbnQnLCB7XG5cdFx0XHRcdFx0YW5ub3VuY2VtZW50SWQ6IGFubm91bmNlbWVudC5pZCxcblx0XHRcdFx0XHRhbm5vdW5jZW1lbnQ6IGFubm91bmNlbWVudCxcblx0XHRcdFx0fSk7XG5cdFx0XHR9XG5cdFx0fVxuXG5cdFx0cmV0dXJuIHtcblx0XHRcdHJhdzogYW5ub3VuY2VtZW50LFxuXHRcdFx0cGFja2VkOiBwYWNrZWQsXG5cdFx0fTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgdXBkYXRlKGFubm91bmNlbWVudDogTWlBbm5vdW5jZW1lbnQsIHZhbHVlczogUGFydGlhbDxNaUFubm91bmNlbWVudD4sIG1vZGVyYXRvcj86IE1pVXNlcik6IFByb21pc2U8dm9pZD4ge1xuXHRcdGF3YWl0IHRoaXMuYW5ub3VuY2VtZW50c1JlcG9zaXRvcnkudXBkYXRlKGFubm91bmNlbWVudC5pZCwge1xuXHRcdFx0dXBkYXRlZEF0OiBuZXcgRGF0ZSgpLFxuXHRcdFx0dGl0bGU6IHZhbHVlcy50aXRsZSxcblx0XHRcdHRleHQ6IHZhbHVlcy50ZXh0LFxuXHRcdFx0LyogZXNsaW50LWRpc2FibGUtbmV4dC1saW5lIEB0eXBlc2NyaXB0LWVzbGludC9wcmVmZXItbnVsbGlzaC1jb2FsZXNjaW5nIC0tIOepuuOBruaWh+Wtl+WIl+OBruWgtOWQiOOAgW51bGzjgpLmuKHjgZnjgojjgYbjgavjgZnjgovjgZ/jgoEgKi9cblx0XHRcdGltYWdlVXJsOiB2YWx1ZXMuaW1hZ2VVcmwgfHwgbnVsbCxcblx0XHRcdGRpc3BsYXk6IHZhbHVlcy5kaXNwbGF5LFxuXHRcdFx0aWNvbjogdmFsdWVzLmljb24sXG5cdFx0XHRmb3JFeGlzdGluZ1VzZXJzOiB2YWx1ZXMuZm9yRXhpc3RpbmdVc2Vycyxcblx0XHRcdHNpbGVuY2U6IHZhbHVlcy5zaWxlbmNlLFxuXHRcdFx0bmVlZENvbmZpcm1hdGlvblRvUmVhZDogdmFsdWVzLm5lZWRDb25maXJtYXRpb25Ub1JlYWQsXG5cdFx0XHRpc0FjdGl2ZTogdmFsdWVzLmlzQWN0aXZlLFxuXHRcdH0pO1xuXG5cdFx0Y29uc3QgYWZ0ZXIgPSBhd2FpdCB0aGlzLmFubm91bmNlbWVudHNSZXBvc2l0b3J5LmZpbmRPbmVCeU9yRmFpbCh7IGlkOiBhbm5vdW5jZW1lbnQuaWQgfSk7XG5cblx0XHRpZiAobW9kZXJhdG9yKSB7XG5cdFx0XHRpZiAoYW5ub3VuY2VtZW50LnVzZXJJZCkge1xuXHRcdFx0XHRjb25zdCB1c2VyID0gYXdhaXQgdGhpcy51c2Vyc1JlcG9zaXRvcnkuZmluZE9uZUJ5T3JGYWlsKHsgaWQ6IGFubm91bmNlbWVudC51c2VySWQgfSk7XG5cdFx0XHRcdHRoaXMubW9kZXJhdGlvbkxvZ1NlcnZpY2UubG9nKG1vZGVyYXRvciwgJ3VwZGF0ZVVzZXJBbm5vdW5jZW1lbnQnLCB7XG5cdFx0XHRcdFx0YW5ub3VuY2VtZW50SWQ6IGFubm91bmNlbWVudC5pZCxcblx0XHRcdFx0XHRiZWZvcmU6IGFubm91bmNlbWVudCxcblx0XHRcdFx0XHRhZnRlcjogYWZ0ZXIsXG5cdFx0XHRcdFx0dXNlcklkOiBhbm5vdW5jZW1lbnQudXNlcklkLFxuXHRcdFx0XHRcdHVzZXJVc2VybmFtZTogdXNlci51c2VybmFtZSxcblx0XHRcdFx0XHR1c2VySG9zdDogdXNlci5ob3N0LFxuXHRcdFx0XHR9KTtcblx0XHRcdH0gZWxzZSB7XG5cdFx0XHRcdHRoaXMubW9kZXJhdGlvbkxvZ1NlcnZpY2UubG9nKG1vZGVyYXRvciwgJ3VwZGF0ZUdsb2JhbEFubm91bmNlbWVudCcsIHtcblx0XHRcdFx0XHRhbm5vdW5jZW1lbnRJZDogYW5ub3VuY2VtZW50LmlkLFxuXHRcdFx0XHRcdGJlZm9yZTogYW5ub3VuY2VtZW50LFxuXHRcdFx0XHRcdGFmdGVyOiBhZnRlcixcblx0XHRcdFx0fSk7XG5cdFx0XHR9XG5cdFx0fVxuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyBkZWxldGUoYW5ub3VuY2VtZW50OiBNaUFubm91bmNlbWVudCwgbW9kZXJhdG9yPzogTWlVc2VyKTogUHJvbWlzZTx2b2lkPiB7XG5cdFx0YXdhaXQgdGhpcy5hbm5vdW5jZW1lbnRzUmVwb3NpdG9yeS5kZWxldGUoYW5ub3VuY2VtZW50LmlkKTtcblxuXHRcdGlmIChtb2RlcmF0b3IpIHtcblx0XHRcdGlmIChhbm5vdW5jZW1lbnQudXNlcklkKSB7XG5cdFx0XHRcdGNvbnN0IHVzZXIgPSBhd2FpdCB0aGlzLnVzZXJzUmVwb3NpdG9yeS5maW5kT25lQnlPckZhaWwoeyBpZDogYW5ub3VuY2VtZW50LnVzZXJJZCB9KTtcblx0XHRcdFx0dGhpcy5tb2RlcmF0aW9uTG9nU2VydmljZS5sb2cobW9kZXJhdG9yLCAnZGVsZXRlVXNlckFubm91bmNlbWVudCcsIHtcblx0XHRcdFx0XHRhbm5vdW5jZW1lbnRJZDogYW5ub3VuY2VtZW50LmlkLFxuXHRcdFx0XHRcdGFubm91bmNlbWVudDogYW5ub3VuY2VtZW50LFxuXHRcdFx0XHRcdHVzZXJJZDogYW5ub3VuY2VtZW50LnVzZXJJZCxcblx0XHRcdFx0XHR1c2VyVXNlcm5hbWU6IHVzZXIudXNlcm5hbWUsXG5cdFx0XHRcdFx0dXNlckhvc3Q6IHVzZXIuaG9zdCxcblx0XHRcdFx0fSk7XG5cdFx0XHR9IGVsc2Uge1xuXHRcdFx0XHR0aGlzLm1vZGVyYXRpb25Mb2dTZXJ2aWNlLmxvZyhtb2RlcmF0b3IsICdkZWxldGVHbG9iYWxBbm5vdW5jZW1lbnQnLCB7XG5cdFx0XHRcdFx0YW5ub3VuY2VtZW50SWQ6IGFubm91bmNlbWVudC5pZCxcblx0XHRcdFx0XHRhbm5vdW5jZW1lbnQ6IGFubm91bmNlbWVudCxcblx0XHRcdFx0fSk7XG5cdFx0XHR9XG5cdFx0fVxuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyBnZXRBbm5vdW5jZW1lbnQoYW5ub3VuY2VtZW50SWQ6IE1pQW5ub3VuY2VtZW50WydpZCddLCBtZTogTWlVc2VyIHwgbnVsbCk6IFByb21pc2U8UGFja2VkPCdBbm5vdW5jZW1lbnQnPj4ge1xuXHRcdGNvbnN0IGFubm91bmNlbWVudCA9IGF3YWl0IHRoaXMuYW5ub3VuY2VtZW50c1JlcG9zaXRvcnkuZmluZE9uZUJ5T3JGYWlsKHsgaWQ6IGFubm91bmNlbWVudElkIH0pO1xuXHRcdGlmIChtZSkge1xuXHRcdFx0aWYgKGFubm91bmNlbWVudC51c2VySWQgJiYgYW5ub3VuY2VtZW50LnVzZXJJZCAhPT0gbWUuaWQpIHtcblx0XHRcdFx0dGhyb3cgbmV3IEVudGl0eU5vdEZvdW5kRXJyb3IodGhpcy5hbm5vdW5jZW1lbnRzUmVwb3NpdG9yeS5tZXRhZGF0YS50YXJnZXQsIHsgaWQ6IGFubm91bmNlbWVudElkIH0pO1xuXHRcdFx0fVxuXG5cdFx0XHRjb25zdCByZWFkID0gYXdhaXQgdGhpcy5hbm5vdW5jZW1lbnRSZWFkc1JlcG9zaXRvcnkuZmluZE9uZUJ5KHtcblx0XHRcdFx0YW5ub3VuY2VtZW50SWQ6IGFubm91bmNlbWVudC5pZCxcblx0XHRcdFx0dXNlcklkOiBtZS5pZCxcblx0XHRcdH0pO1xuXHRcdFx0cmV0dXJuIHRoaXMuYW5ub3VuY2VtZW50RW50aXR5U2VydmljZS5wYWNrKHsgLi4uYW5ub3VuY2VtZW50LCBpc1JlYWQ6IHJlYWQgIT09IG51bGwgfSwgbWUpO1xuXHRcdH0gZWxzZSB7XG5cdFx0XHRyZXR1cm4gdGhpcy5hbm5vdW5jZW1lbnRFbnRpdHlTZXJ2aWNlLnBhY2soYW5ub3VuY2VtZW50LCBudWxsKTtcblx0XHR9XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIHJlYWQodXNlcjogTWlVc2VyLCBhbm5vdW5jZW1lbnRJZDogTWlBbm5vdW5jZW1lbnRbJ2lkJ10pOiBQcm9taXNlPHZvaWQ+IHtcblx0XHR0cnkge1xuXHRcdFx0YXdhaXQgdGhpcy5hbm5vdW5jZW1lbnRSZWFkc1JlcG9zaXRvcnkuaW5zZXJ0KHtcblx0XHRcdFx0aWQ6IHRoaXMuaWRTZXJ2aWNlLmdlbigpLFxuXHRcdFx0XHRhbm5vdW5jZW1lbnRJZDogYW5ub3VuY2VtZW50SWQsXG5cdFx0XHRcdHVzZXJJZDogdXNlci5pZCxcblx0XHRcdH0pO1xuXHRcdH0gY2F0Y2ggKF8pIHtcblx0XHRcdHJldHVybjtcblx0XHR9XG5cblx0XHRjb25zdCBhbm5vdW5jZW1lbnQgPSBhd2FpdCB0aGlzLmFubm91bmNlbWVudHNSZXBvc2l0b3J5LmZpbmRPbmVCeSh7IGlkOiBhbm5vdW5jZW1lbnRJZCB9KTtcblx0XHRpZiAoYW5ub3VuY2VtZW50ICE9IG51bGwgJiYgYW5ub3VuY2VtZW50LnVzZXJJZCA9PT0gdXNlci5pZCkge1xuXHRcdFx0YXdhaXQgdGhpcy5hbm5vdW5jZW1lbnRzUmVwb3NpdG9yeS51cGRhdGUoYW5ub3VuY2VtZW50SWQsIHtcblx0XHRcdFx0aXNBY3RpdmU6IGZhbHNlLFxuXHRcdFx0fSk7XG5cdFx0fVxuXG5cdFx0aWYgKChhd2FpdCB0aGlzLmdldFVucmVhZEFubm91bmNlbWVudHModXNlcikpLmxlbmd0aCA9PT0gMCkge1xuXHRcdFx0dGhpcy5nbG9iYWxFdmVudFNlcnZpY2UucHVibGlzaE1haW5TdHJlYW0odXNlci5pZCwgJ3JlYWRBbGxBbm5vdW5jZW1lbnRzJyk7XG5cdFx0fVxuXHR9XG59XG4iXSwibmFtZXMiOlsiSW5qZWN0IiwiSW5qZWN0YWJsZSIsIkJyYWNrZXRzIiwiRW50aXR5Tm90Rm91bmRFcnJvciIsIkRJIiwiYmluZFRoaXMiLCJJZFNlcnZpY2UiLCJBbm5vdW5jZW1lbnRFbnRpdHlTZXJ2aWNlIiwiR2xvYmFsRXZlbnRTZXJ2aWNlIiwiTW9kZXJhdGlvbkxvZ1NlcnZpY2UiLCJBbm5vdW5jZW1lbnRTZXJ2aWNlIiwiYW5ub3VuY2VtZW50c1JlcG9zaXRvcnkiLCJhbm5vdW5jZW1lbnRSZWFkc1JlcG9zaXRvcnkiLCJ1c2Vyc1JlcG9zaXRvcnkiLCJpZFNlcnZpY2UiLCJnbG9iYWxFdmVudFNlcnZpY2UiLCJtb2RlcmF0aW9uTG9nU2VydmljZSIsImFubm91bmNlbWVudEVudGl0eVNlcnZpY2UiLCJnZXRSZWFkcyIsInVzZXJJZCIsImZpbmRCeSIsImdldFVucmVhZEFubm91bmNlbWVudHMiLCJ1c2VyIiwicmVhZHNRdWVyeSIsImNyZWF0ZVF1ZXJ5QnVpbGRlciIsInNlbGVjdCIsIndoZXJlIiwiaWQiLCJxIiwiYW5kV2hlcmUiLCJxYiIsIm9yV2hlcmUiLCJnZXRRdWVyeSIsInNldFBhcmFtZXRlcnMiLCJnZXRQYXJhbWV0ZXJzIiwiZ2V0TWFueSIsImNyZWF0ZSIsInZhbHVlcyIsIm1vZGVyYXRvciIsImFubm91bmNlbWVudCIsImluc2VydE9uZSIsImdlbiIsInVwZGF0ZWRBdCIsInRpdGxlIiwidGV4dCIsImltYWdlVXJsIiwiaWNvbiIsImRpc3BsYXkiLCJmb3JFeGlzdGluZ1VzZXJzIiwic2lsZW5jZSIsIm5lZWRDb25maXJtYXRpb25Ub1JlYWQiLCJwYWNrZWQiLCJwYWNrIiwicHVibGlzaE1haW5TdHJlYW0iLCJmaW5kT25lQnlPckZhaWwiLCJsb2ciLCJhbm5vdW5jZW1lbnRJZCIsInVzZXJVc2VybmFtZSIsInVzZXJuYW1lIiwidXNlckhvc3QiLCJob3N0IiwicHVibGlzaEJyb2FkY2FzdFN0cmVhbSIsInJhdyIsInVwZGF0ZSIsIkRhdGUiLCJpc0FjdGl2ZSIsImFmdGVyIiwiYmVmb3JlIiwiZGVsZXRlIiwiZ2V0QW5ub3VuY2VtZW50IiwibWUiLCJtZXRhZGF0YSIsInRhcmdldCIsInJlYWQiLCJmaW5kT25lQnkiLCJpc1JlYWQiLCJpbnNlcnQiLCJfIiwibGVuZ3RoIl0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLE1BQU0sRUFBRUMsVUFBVSxRQUFRLGlCQUFpQjtBQUNwRCxTQUFTQyxRQUFRLEVBQUVDLG1CQUFtQixRQUFRLFVBQVU7QUFDeEQsU0FBU0MsRUFBRSxRQUFRLG1CQUFrQjtBQUdyQyxTQUFTQyxRQUFRLFFBQVEsbUJBQWtCO0FBRTNDLFNBQVNDLFNBQVMsUUFBUSxpQkFBc0I7QUFDaEQsU0FBU0MseUJBQXlCLFFBQVEsMENBQStDO0FBQ3pGLFNBQVNDLGtCQUFrQixRQUFRLDBCQUErQjtBQUNsRSxTQUFTQyxvQkFBb0IsUUFBUSw0QkFBaUM7QUFHdEUsT0FBTyxNQUFNQzs7Ozs7Ozs7SUFDWixZQUNDLEFBQ1FDLHVCQUFnRCxFQUV4RCxBQUNRQywyQkFBd0QsRUFFaEUsQUFDUUMsZUFBZ0MsRUFFeEMsQUFBUUMsU0FBb0IsRUFDNUIsQUFBUUMsa0JBQXNDLEVBQzlDLEFBQVFDLG9CQUEwQyxFQUNsRCxBQUFRQyx5QkFBb0QsQ0FDM0Q7YUFaT04sMEJBQUFBO2FBR0FDLDhCQUFBQTthQUdBQyxrQkFBQUE7YUFFQUMsWUFBQUE7YUFDQUMscUJBQUFBO2FBQ0FDLHVCQUFBQTthQUNBQyw0QkFBQUE7SUFFVDtJQUVBLE1BQ2FDLFNBQVNDLE1BQW9CLEVBQWlDO1FBQzFFLE9BQU8sSUFBSSxDQUFDUCwyQkFBMkIsQ0FBQ1EsTUFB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