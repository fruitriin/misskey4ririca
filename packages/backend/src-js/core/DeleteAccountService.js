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
import { Not, IsNull } from "typeorm";
import { QueueService } from "./QueueService.js";
import { DI } from "../di-symbols.js";
import { bindThis } from "../decorators.js";
import { GlobalEventService } from "./GlobalEventService.js";
import { UserEntityService } from "./entities/UserEntityService.js";
import { ApRendererService } from "./activitypub/ApRendererService.js";
import { ModerationLogService } from "./ModerationLogService.js";
import { SystemAccountService } from "./SystemAccountService.js";
export class DeleteAccountService {
    meta;
    usersRepository;
    followingsRepository;
    userEntityService;
    apRendererService;
    queueService;
    globalEventService;
    moderationLogService;
    systemAccountService;
    constructor(meta, usersRepository, followingsRepository, userEntityService, apRendererService, queueService, globalEventService, moderationLogService, systemAccountService){
        this.meta = meta;
        this.usersRepository = usersRepository;
        this.followingsRepository = followingsRepository;
        this.userEntityService = userEntityService;
        this.apRendererService = apRendererService;
        this.queueService = queueService;
        this.globalEventService = globalEventService;
        this.moderationLogService = moderationLogService;
        this.systemAccountService = systemAccountService;
    }
    async deleteAccount(user, moderator) {
        if (this.meta.rootUserId === user.id) throw new Error('cannot delete a root account');
        const _user = await this.usersRepository.findOneByOrFail({
            id: user.id
        });
        if (user.host === null && _user.username.includes('.')) {
            throw new Error('cannot delete a system account');
        }
        if (moderator != null) {
            this.moderationLogService.log(moderator, 'deleteAccount', {
                userId: user.id,
                userUsername: _user.username,
                userHost: user.host
            });
        }
        // 物理削除する前にDelete activityを送信する
        if (this.userEntityService.isLocalUser(user)) {
            // 知り得る全SharedInboxにDelete配信
            const content = this.apRendererService.addContext(this.apRendererService.renderDelete(this.userEntityService.genLocalUserUri(user.id), user));
            const queue = [];
            const followings = await this.followingsRepository.find({
                where: [
                    {
                        followerSharedInbox: Not(IsNull())
                    },
                    {
                        followeeSharedInbox: Not(IsNull())
                    }
                ],
                select: [
                    'followerSharedInbox',
                    'followeeSharedInbox'
                ]
            });
            const inboxes = followings.map((x)=>x.followerSharedInbox ?? x.followeeSharedInbox);
            for (const inbox of inboxes){
                if (inbox != null && !queue.includes(inbox)) queue.push(inbox);
            }
            for (const inbox of queue){
                this.queueService.deliver(user, content, inbox, true);
            }
            this.queueService.createDeleteAccountJob(user, {
                soft: false
            });
        } else {
            // リモートユーザーの削除は、完全にDBから物理削除してしまうと再度連合してきてアカウントが復活する可能性があるため、soft指定する
            this.queueService.createDeleteAccountJob(user, {
                soft: true
            });
        }
        await this.usersRepository.update(user.id, {
            isDeleted: true
        });
        this.globalEventService.publishInternalEvent('userChangeDeletedState', {
            id: user.id,
            isDeleted: true
        });
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        typeof MiUser === "undefined" ? Object : MiUser
    ]),
    _ts_metadata("design:returntype", Promise)
], DeleteAccountService.prototype, "deleteAccount", null);
DeleteAccountService = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.meta)),
    _ts_param(1, Inject(DI.usersRepository)),
    _ts_param(2, Inject(DI.followingsRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiMeta === "undefined" ? Object : MiMeta,
        typeof UsersRepository === "undefined" ? Object : UsersRepository,
        typeof FollowingsRepository === "undefined" ? Object : FollowingsRepository,
        typeof UserEntityService === "undefined" ? Object : UserEntityService,
        typeof ApRendererService === "undefined" ? Object : ApRendererService,
        typeof QueueService === "undefined" ? Object : QueueService,
        typeof GlobalEventService === "undefined" ? Object : GlobalEventService,
        typeof ModerationLogService === "undefined" ? Object : ModerationLogService,
        typeof SystemAccountService === "undefined" ? Object : SystemAccountService
    ])
], DeleteAccountService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9jb3JlL0RlbGV0ZUFjY291bnRTZXJ2aWNlLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBJbmplY3QsIEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgeyBOb3QsIElzTnVsbCB9IGZyb20gJ3R5cGVvcm0nO1xuaW1wb3J0IHR5cGUgeyBGb2xsb3dpbmdzUmVwb3NpdG9yeSwgTWlNZXRhLCBNaVVzZXIsIFVzZXJzUmVwb3NpdG9yeSB9IGZyb20gJ0AvbW9kZWxzL18uanMnO1xuaW1wb3J0IHsgUXVldWVTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL1F1ZXVlU2VydmljZS5qcyc7XG5pbXBvcnQgeyBESSB9IGZyb20gJ0AvZGktc3ltYm9scy5qcyc7XG5pbXBvcnQgeyBiaW5kVGhpcyB9IGZyb20gJ0AvZGVjb3JhdG9ycy5qcyc7XG5pbXBvcnQgeyBHbG9iYWxFdmVudFNlcnZpY2UgfSBmcm9tICdAL2NvcmUvR2xvYmFsRXZlbnRTZXJ2aWNlLmpzJztcbmltcG9ydCB7IFVzZXJFbnRpdHlTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL2VudGl0aWVzL1VzZXJFbnRpdHlTZXJ2aWNlLmpzJztcbmltcG9ydCB7IEFwUmVuZGVyZXJTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL2FjdGl2aXR5cHViL0FwUmVuZGVyZXJTZXJ2aWNlLmpzJztcbmltcG9ydCB7IE1vZGVyYXRpb25Mb2dTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL01vZGVyYXRpb25Mb2dTZXJ2aWNlLmpzJztcbmltcG9ydCB7IFN5c3RlbUFjY291bnRTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL1N5c3RlbUFjY291bnRTZXJ2aWNlLmpzJztcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGNsYXNzIERlbGV0ZUFjY291bnRTZXJ2aWNlIHtcblx0Y29uc3RydWN0b3IoXG5cdFx0QEluamVjdChESS5tZXRhKVxuXHRcdHByaXZhdGUgbWV0YTogTWlNZXRhLFxuXG5cdFx0QEluamVjdChESS51c2Vyc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSB1c2Vyc1JlcG9zaXRvcnk6IFVzZXJzUmVwb3NpdG9yeSxcblxuXHRcdEBJbmplY3QoREkuZm9sbG93aW5nc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSBmb2xsb3dpbmdzUmVwb3NpdG9yeTogRm9sbG93aW5nc1JlcG9zaXRvcnksXG5cblx0XHRwcml2YXRlIHVzZXJFbnRpdHlTZXJ2aWNlOiBVc2VyRW50aXR5U2VydmljZSxcblx0XHRwcml2YXRlIGFwUmVuZGVyZXJTZXJ2aWNlOiBBcFJlbmRlcmVyU2VydmljZSxcblx0XHRwcml2YXRlIHF1ZXVlU2VydmljZTogUXVldWVTZXJ2aWNlLFxuXHRcdHByaXZhdGUgZ2xvYmFsRXZlbnRTZXJ2aWNlOiBHbG9iYWxFdmVudFNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBtb2RlcmF0aW9uTG9nU2VydmljZTogTW9kZXJhdGlvbkxvZ1NlcnZpY2UsXG5cdFx0cHJpdmF0ZSBzeXN0ZW1BY2NvdW50U2VydmljZTogU3lzdGVtQWNjb3VudFNlcnZpY2UsXG5cdCkge1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyBkZWxldGVBY2NvdW50KHVzZXI6IHtcblx0XHRpZDogc3RyaW5nO1xuXHRcdGhvc3Q6IHN0cmluZyB8IG51bGw7XG5cdH0sIG1vZGVyYXRvcj86IE1pVXNlcik6IFByb21pc2U8dm9pZD4ge1xuXHRcdGlmICh0aGlzLm1ldGEucm9vdFVzZXJJZCA9PT0gdXNlci5pZCkgdGhyb3cgbmV3IEVycm9yKCdjYW5ub3QgZGVsZXRlIGEgcm9vdCBhY2NvdW50Jyk7XG5cblx0XHRjb25zdCBfdXNlciA9IGF3YWl0IHRoaXMudXNlcnNSZXBvc2l0b3J5LmZpbmRPbmVCeU9yRmFpbCh7IGlkOiB1c2VyLmlkIH0pO1xuXG5cdFx0aWYgKHVzZXIuaG9zdCA9PT0gbnVsbCAmJiBfdXNlci51c2VybmFtZS5pbmNsdWRlcygnLicpKSB7XG5cdFx0XHR0aHJvdyBuZXcgRXJyb3IoJ2Nhbm5vdCBkZWxldGUgYSBzeXN0ZW0gYWNjb3VudCcpO1xuXHRcdH1cblxuXHRcdGlmIChtb2RlcmF0b3IgIT0gbnVsbCkge1xuXHRcdFx0dGhpcy5tb2RlcmF0aW9uTG9nU2VydmljZS5sb2cobW9kZXJhdG9yLCAnZGVsZXRlQWNjb3VudCcsIHtcblx0XHRcdFx0dXNlcklkOiB1c2VyLmlkLFxuXHRcdFx0XHR1c2VyVXNlcm5hbWU6IF91c2VyLnVzZXJuYW1lLFxuXHRcdFx0XHR1c2VySG9zdDogdXNlci5ob3N0LFxuXHRcdFx0fSk7XG5cdFx0fVxuXG5cdFx0Ly8g54mp55CG5YmK6Zmk44GZ44KL5YmN44GrRGVsZXRlIGFjdGl2aXR544KS6YCB5L+h44GZ44KLXG5cdFx0aWYgKHRoaXMudXNlckVudGl0eVNlcnZpY2UuaXNMb2NhbFVzZXIodXNlcikpIHtcblx0XHRcdC8vIOefpeOCiuW+l+OCi+WFqFNoYXJlZEluYm9444GrRGVsZXRl6YWN5L+hXG5cdFx0XHRjb25zdCBjb250ZW50ID0gdGhpcy5hcFJlbmRlcmVyU2VydmljZS5hZGRDb250ZXh0KHRoaXMuYXBSZW5kZXJlclNlcnZpY2UucmVuZGVyRGVsZXRlKHRoaXMudXNlckVudGl0eVNlcnZpY2UuZ2VuTG9jYWxVc2VyVXJpKHVzZXIuaWQpLCB1c2VyKSk7XG5cblx0XHRcdGNvbnN0IHF1ZXVlOiBzdHJpbmdbXSA9IFtdO1xuXG5cdFx0XHRjb25zdCBmb2xsb3dpbmdzID0gYXdhaXQgdGhpcy5mb2xsb3dpbmdzUmVwb3NpdG9yeS5maW5kKHtcblx0XHRcdFx0d2hlcmU6IFtcblx0XHRcdFx0XHR7IGZvbGxvd2VyU2hhcmVkSW5ib3g6IE5vdChJc051bGwoKSkgfSxcblx0XHRcdFx0XHR7IGZvbGxvd2VlU2hhcmVkSW5ib3g6IE5vdChJc051bGwoKSkgfSxcblx0XHRcdFx0XSxcblx0XHRcdFx0c2VsZWN0OiBbJ2ZvbGxvd2VyU2hhcmVkSW5ib3gnLCAnZm9sbG93ZWVTaGFyZWRJbmJveCddLFxuXHRcdFx0fSk7XG5cblx0XHRcdGNvbnN0IGluYm94ZXMgPSBmb2xsb3dpbmdzLm1hcCh4ID0+IHguZm9sbG93ZXJTaGFyZWRJbmJveCA/PyB4LmZvbGxvd2VlU2hhcmVkSW5ib3gpO1xuXG5cdFx0XHRmb3IgKGNvbnN0IGluYm94IG9mIGluYm94ZXMpIHtcblx0XHRcdFx0aWYgKGluYm94ICE9IG51bGwgJiYgIXF1ZXVlLmluY2x1ZGVzKGluYm94KSkgcXVldWUucHVzaChpbmJveCk7XG5cdFx0XHR9XG5cblx0XHRcdGZvciAoY29uc3QgaW5ib3ggb2YgcXVldWUpIHtcblx0XHRcdFx0dGhpcy5xdWV1ZVNlcnZpY2UuZGVsaXZlcih1c2VyLCBjb250ZW50LCBpbmJveCwgdHJ1ZSk7XG5cdFx0XHR9XG5cblx0XHRcdHRoaXMucXVldWVTZXJ2aWNlLmNyZWF0ZURlbGV0ZUFjY291bnRKb2IodXNlciwge1xuXHRcdFx0XHRzb2Z0OiBmYWxzZSxcblx0XHRcdH0pO1xuXHRcdH0gZWxzZSB7XG5cdFx0XHQvLyDjg6rjg6Ljg7zjg4jjg6bjg7zjgrbjg7zjga7liYrpmaTjga/jgIHlrozlhajjgatEQuOBi+OCieeJqeeQhuWJiumZpOOBl+OBpuOBl+OBvuOBhuOBqOWGjeW6pumAo+WQiOOBl+OBpuOBjeOBpuOCouOCq+OCpuODs+ODiOOBjOW+qea0u+OBmeOCi+WPr+iDveaAp+OBjOOBguOCi+OBn+OCgeOAgXNvZnTmjIflrprjgZnjgotcblx0XHRcdHRoaXMucXVldWVTZXJ2aWNlLmNyZWF0ZURlbGV0ZUFjY291bnRKb2IodXNlciwge1xuXHRcdFx0XHRzb2Z0OiB0cnVlLFxuXHRcdFx0fSk7XG5cdFx0fVxuXG5cdFx0YXdhaXQgdGhpcy51c2Vyc1JlcG9zaXRvcnkudXBkYXRlKHVzZXIuaWQsIHtcblx0XHRcdGlzRGVsZXRlZDogdHJ1ZSxcblx0XHR9KTtcblxuXHRcdHRoaXMuZ2xvYmFsRXZlbnRTZXJ2aWNlLnB1Ymxpc2hJbnRlcm5hbEV2ZW50KCd1c2VyQ2hhbmdlRGVsZXRlZFN0YXRlJywgeyBpZDogdXNlci5pZCwgaXNEZWxldGVkOiB0cnVlIH0pO1xuXHR9XG59XG4iXSwibmFtZXMiOlsiSW5qZWN0IiwiSW5qZWN0YWJsZSIsIk5vdCIsIklzTnVsbCIsIlF1ZXVlU2VydmljZSIsIkRJIiwiYmluZFRoaXMiLCJHbG9iYWxFdmVudFNlcnZpY2UiLCJVc2VyRW50aXR5U2VydmljZSIsIkFwUmVuZGVyZXJTZXJ2aWNlIiwiTW9kZXJhdGlvbkxvZ1NlcnZpY2UiLCJTeXN0ZW1BY2NvdW50U2VydmljZSIsIkRlbGV0ZUFjY291bnRTZXJ2aWNlIiwibWV0YSIsInVzZXJzUmVwb3NpdG9yeSIsImZvbGxvd2luZ3NSZXBvc2l0b3J5IiwidXNlckVudGl0eVNlcnZpY2UiLCJhcFJlbmRlcmVyU2VydmljZSIsInF1ZXVlU2VydmljZSIsImdsb2JhbEV2ZW50U2VydmljZSIsIm1vZGVyYXRpb25Mb2dTZXJ2aWNlIiwic3lzdGVtQWNjb3VudFNlcnZpY2UiLCJkZWxldGVBY2NvdW50IiwidXNlciIsIm1vZGVyYXRvciIsInJvb3RVc2VySWQiLCJpZCIsIkVycm9yIiwiX3VzZXIiLCJmaW5kT25lQnlPckZhaWwiLCJob3N0IiwidXNlcm5hbWUiLCJpbmNsdWRlcyIsImxvZyIsInVzZXJJZCIsInVzZXJVc2VybmFtZSIsInVzZXJIb3N0IiwiaXNMb2NhbFVzZXIiLCJjb250ZW50IiwiYWRkQ29udGV4dCIsInJlbmRlckRlbGV0ZSIsImdlbkxvY2FsVXNlclVyaSIsInF1ZXVlIiwiZm9sbG93aW5ncyIsImZpbmQiLCJ3aGVyZSIsImZvbGxvd2VyU2hhcmVkSW5ib3giLCJmb2xsb3dlZVNoYXJlZEluYm94Iiwic2VsZWN0IiwiaW5ib3hlcyIsIm1hcCIsIngiLCJpbmJveCIsInB1c2giLCJkZWxpdmVyIiwiY3JlYXRlRGVsZXRlQWNjb3VudEpvYiIsInNvZnQiLCJ1cGRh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