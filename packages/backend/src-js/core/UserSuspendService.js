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
import { GlobalEventService } from "./GlobalEventService.js";
import { DI } from "../di-symbols.js";
import { ApRendererService } from "./activitypub/ApRendererService.js";
import { UserEntityService } from "./entities/UserEntityService.js";
import { bindThis } from "../decorators.js";
import { ModerationLogService } from "./ModerationLogService.js";
export class UserSuspendService {
    usersRepository;
    followingsRepository;
    followRequestsRepository;
    userEntityService;
    queueService;
    globalEventService;
    apRendererService;
    moderationLogService;
    constructor(usersRepository, followingsRepository, followRequestsRepository, userEntityService, queueService, globalEventService, apRendererService, moderationLogService){
        this.usersRepository = usersRepository;
        this.followingsRepository = followingsRepository;
        this.followRequestsRepository = followRequestsRepository;
        this.userEntityService = userEntityService;
        this.queueService = queueService;
        this.globalEventService = globalEventService;
        this.apRendererService = apRendererService;
        this.moderationLogService = moderationLogService;
    }
    async suspend(user, moderator) {
        await this.usersRepository.update(user.id, {
            isSuspended: true
        });
        this.moderationLogService.log(moderator, 'suspend', {
            userId: user.id,
            userUsername: user.username,
            userHost: user.host
        });
        (async ()=>{
            await this.postSuspend(user).catch((_)=>{});
            await this.unFollowAll(user).catch((_)=>{});
        })();
    }
    async unsuspend(user, moderator) {
        await this.usersRepository.update(user.id, {
            isSuspended: false
        });
        this.moderationLogService.log(moderator, 'unsuspend', {
            userId: user.id,
            userUsername: user.username,
            userHost: user.host
        });
        (async ()=>{
            await this.postUnsuspend(user).catch((_)=>{});
        })();
    }
    async postSuspend(user) {
        this.globalEventService.publishInternalEvent('userChangeSuspendedState', {
            id: user.id,
            isSuspended: true
        });
        this.followRequestsRepository.delete({
            followeeId: user.id
        });
        this.followRequestsRepository.delete({
            followerId: user.id
        });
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
        }
    }
    async postUnsuspend(user) {
        this.globalEventService.publishInternalEvent('userChangeSuspendedState', {
            id: user.id,
            isSuspended: false
        });
        if (this.userEntityService.isLocalUser(user)) {
            // 知り得る全SharedInboxにUndo Delete配信
            const content = this.apRendererService.addContext(this.apRendererService.renderUndo(this.apRendererService.renderDelete(this.userEntityService.genLocalUserUri(user.id), user), user));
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
        }
    }
    async unFollowAll(follower) {
        const followings = await this.followingsRepository.find({
            where: {
                followerId: follower.id,
                followeeId: Not(IsNull())
            }
        });
        const jobs = [];
        for (const following of followings){
            if (following.followeeId && following.followerId) {
                jobs.push({
                    from: {
                        id: following.followerId
                    },
                    to: {
                        id: following.followeeId
                    },
                    silent: true
                });
            }
        }
        this.queueService.createUnfollowJob(jobs);
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiUser === "undefined" ? Object : MiUser,
        typeof MiUser === "undefined" ? Object : MiUser
    ]),
    _ts_metadata("design:returntype", Promise)
], UserSuspendService.prototype, "suspend", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiUser === "undefined" ? Object : MiUser,
        typeof MiUser === "undefined" ? Object : MiUser
    ]),
    _ts_metadata("design:returntype", Promise)
], UserSuspendService.prototype, "unsuspend", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], UserSuspendService.prototype, "postSuspend", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiUser === "undefined" ? Object : MiUser
    ]),
    _ts_metadata("design:returntype", Promise)
], UserSuspendService.prototype, "postUnsuspend", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiUser === "undefined" ? Object : MiUser
    ]),
    _ts_metadata("design:returntype", Promise)
], UserSuspendService.prototype, "unFollowAll", null);
UserSuspendService = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.usersRepository)),
    _ts_param(1, Inject(DI.followingsRepository)),
    _ts_param(2, Inject(DI.followRequestsRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof UsersRepository === "undefined" ? Object : UsersRepository,
        typeof FollowingsRepository === "undefined" ? Object : FollowingsRepository,
        typeof FollowRequestsRepository === "undefined" ? Object : FollowRequestsRepository,
        typeof UserEntityService === "undefined" ? Object : UserEntityService,
        typeof QueueService === "undefined" ? Object : QueueService,
        typeof GlobalEventService === "undefined" ? Object : GlobalEventService,
        typeof ApRendererService === "undefined" ? Object : ApRendererService,
        typeof ModerationLogService === "undefined" ? Object : ModerationLogService
    ])
], UserSuspendService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9jb3JlL1VzZXJTdXNwZW5kU2VydmljZS50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0LCBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHsgTm90LCBJc051bGwgfSBmcm9tICd0eXBlb3JtJztcbmltcG9ydCB0eXBlIHsgRm9sbG93aW5nc1JlcG9zaXRvcnksIEZvbGxvd1JlcXVlc3RzUmVwb3NpdG9yeSwgVXNlcnNSZXBvc2l0b3J5IH0gZnJvbSAnQC9tb2RlbHMvXy5qcyc7XG5pbXBvcnQgdHlwZSB7IE1pVXNlciB9IGZyb20gJ0AvbW9kZWxzL1VzZXIuanMnO1xuaW1wb3J0IHsgUXVldWVTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL1F1ZXVlU2VydmljZS5qcyc7XG5pbXBvcnQgeyBHbG9iYWxFdmVudFNlcnZpY2UgfSBmcm9tICdAL2NvcmUvR2xvYmFsRXZlbnRTZXJ2aWNlLmpzJztcbmltcG9ydCB7IERJIH0gZnJvbSAnQC9kaS1zeW1ib2xzLmpzJztcbmltcG9ydCB7IEFwUmVuZGVyZXJTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL2FjdGl2aXR5cHViL0FwUmVuZGVyZXJTZXJ2aWNlLmpzJztcbmltcG9ydCB7IFVzZXJFbnRpdHlTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL2VudGl0aWVzL1VzZXJFbnRpdHlTZXJ2aWNlLmpzJztcbmltcG9ydCB7IGJpbmRUaGlzIH0gZnJvbSAnQC9kZWNvcmF0b3JzLmpzJztcbmltcG9ydCB7IFJlbGF0aW9uc2hpcEpvYkRhdGEgfSBmcm9tICdAL3F1ZXVlL3R5cGVzLmpzJztcbmltcG9ydCB7IE1vZGVyYXRpb25Mb2dTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL01vZGVyYXRpb25Mb2dTZXJ2aWNlLmpzJztcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGNsYXNzIFVzZXJTdXNwZW5kU2VydmljZSB7XG5cdGNvbnN0cnVjdG9yKFxuXHRcdEBJbmplY3QoREkudXNlcnNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgdXNlcnNSZXBvc2l0b3J5OiBVc2Vyc1JlcG9zaXRvcnksXG5cblx0XHRASW5qZWN0KERJLmZvbGxvd2luZ3NSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgZm9sbG93aW5nc1JlcG9zaXRvcnk6IEZvbGxvd2luZ3NSZXBvc2l0b3J5LFxuXG5cdFx0QEluamVjdChESS5mb2xsb3dSZXF1ZXN0c1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSBmb2xsb3dSZXF1ZXN0c1JlcG9zaXRvcnk6IEZvbGxvd1JlcXVlc3RzUmVwb3NpdG9yeSxcblxuXHRcdHByaXZhdGUgdXNlckVudGl0eVNlcnZpY2U6IFVzZXJFbnRpdHlTZXJ2aWNlLFxuXHRcdHByaXZhdGUgcXVldWVTZXJ2aWNlOiBRdWV1ZVNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBnbG9iYWxFdmVudFNlcnZpY2U6IEdsb2JhbEV2ZW50U2VydmljZSxcblx0XHRwcml2YXRlIGFwUmVuZGVyZXJTZXJ2aWNlOiBBcFJlbmRlcmVyU2VydmljZSxcblx0XHRwcml2YXRlIG1vZGVyYXRpb25Mb2dTZXJ2aWNlOiBNb2RlcmF0aW9uTG9nU2VydmljZSxcblx0KSB7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIHN1c3BlbmQodXNlcjogTWlVc2VyLCBtb2RlcmF0b3I6IE1pVXNlcik6IFByb21pc2U8dm9pZD4ge1xuXHRcdGF3YWl0IHRoaXMudXNlcnNSZXBvc2l0b3J5LnVwZGF0ZSh1c2VyLmlkLCB7XG5cdFx0XHRpc1N1c3BlbmRlZDogdHJ1ZSxcblx0XHR9KTtcblxuXHRcdHRoaXMubW9kZXJhdGlvbkxvZ1NlcnZpY2UubG9nKG1vZGVyYXRvciwgJ3N1c3BlbmQnLCB7XG5cdFx0XHR1c2VySWQ6IHVzZXIuaWQsXG5cdFx0XHR1c2VyVXNlcm5hbWU6IHVzZXIudXNlcm5hbWUsXG5cdFx0XHR1c2VySG9zdDogdXNlci5ob3N0LFxuXHRcdH0pO1xuXG5cdFx0KGFzeW5jICgpID0+IHtcblx0XHRcdGF3YWl0IHRoaXMucG9zdFN1c3BlbmQodXNlcikuY2F0Y2goXyA9PiB7fSk7XG5cdFx0XHRhd2FpdCB0aGlzLnVuRm9sbG93QWxsKHVzZXIpLmNhdGNoKF8gPT4ge30pO1xuXHRcdH0pKCk7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIHVuc3VzcGVuZCh1c2VyOiBNaVVzZXIsIG1vZGVyYXRvcjogTWlVc2VyKTogUHJvbWlzZTx2b2lkPiB7XG5cdFx0YXdhaXQgdGhpcy51c2Vyc1JlcG9zaXRvcnkudXBkYXRlKHVzZXIuaWQsIHtcblx0XHRcdGlzU3VzcGVuZGVkOiBmYWxzZSxcblx0XHR9KTtcblxuXHRcdHRoaXMubW9kZXJhdGlvbkxvZ1NlcnZpY2UubG9nKG1vZGVyYXRvciwgJ3Vuc3VzcGVuZCcsIHtcblx0XHRcdHVzZXJJZDogdXNlci5pZCxcblx0XHRcdHVzZXJVc2VybmFtZTogdXNlci51c2VybmFtZSxcblx0XHRcdHVzZXJIb3N0OiB1c2VyLmhvc3QsXG5cdFx0fSk7XG5cblx0XHQoYXN5bmMgKCkgPT4ge1xuXHRcdFx0YXdhaXQgdGhpcy5wb3N0VW5zdXNwZW5kKHVzZXIpLmNhdGNoKF8gPT4ge30pO1xuXHRcdH0pKCk7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHJpdmF0ZSBhc3luYyBwb3N0U3VzcGVuZCh1c2VyOiB7IGlkOiBNaVVzZXJbJ2lkJ107IGhvc3Q6IE1pVXNlclsnaG9zdCddIH0pOiBQcm9taXNlPHZvaWQ+IHtcblx0XHR0aGlzLmdsb2JhbEV2ZW50U2VydmljZS5wdWJsaXNoSW50ZXJuYWxFdmVudCgndXNlckNoYW5nZVN1c3BlbmRlZFN0YXRlJywgeyBpZDogdXNlci5pZCwgaXNTdXNwZW5kZWQ6IHRydWUgfSk7XG5cblx0XHR0aGlzLmZvbGxvd1JlcXVlc3RzUmVwb3NpdG9yeS5kZWxldGUoe1xuXHRcdFx0Zm9sbG93ZWVJZDogdXNlci5pZCxcblx0XHR9KTtcblx0XHR0aGlzLmZvbGxvd1JlcXVlc3RzUmVwb3NpdG9yeS5kZWxldGUoe1xuXHRcdFx0Zm9sbG93ZXJJZDogdXNlci5pZCxcblx0XHR9KTtcblxuXHRcdGlmICh0aGlzLnVzZXJFbnRpdHlTZXJ2aWNlLmlzTG9jYWxVc2VyKHVzZXIpKSB7XG5cdFx0XHQvLyDnn6XjgorlvpfjgovlhahTaGFyZWRJbmJveOOBq0RlbGV0ZemFjeS/oVxuXHRcdFx0Y29uc3QgY29udGVudCA9IHRoaXMuYXBSZW5kZXJlclNlcnZpY2UuYWRkQ29udGV4dCh0aGlzLmFwUmVuZGVyZXJTZXJ2aWNlLnJlbmRlckRlbGV0ZSh0aGlzLnVzZXJFbnRpdHlTZXJ2aWNlLmdlbkxvY2FsVXNlclVyaSh1c2VyLmlkKSwgdXNlcikpO1xuXG5cdFx0XHRjb25zdCBxdWV1ZTogc3RyaW5nW10gPSBbXTtcblxuXHRcdFx0Y29uc3QgZm9sbG93aW5ncyA9IGF3YWl0IHRoaXMuZm9sbG93aW5nc1JlcG9zaXRvcnkuZmluZCh7XG5cdFx0XHRcdHdoZXJlOiBbXG5cdFx0XHRcdFx0eyBmb2xsb3dlclNoYXJlZEluYm94OiBOb3QoSXNOdWxsKCkpIH0sXG5cdFx0XHRcdFx0eyBmb2xsb3dlZVNoYXJlZEluYm94OiBOb3QoSXNOdWxsKCkpIH0sXG5cdFx0XHRcdF0sXG5cdFx0XHRcdHNlbGVjdDogWydmb2xsb3dlclNoYXJlZEluYm94JywgJ2ZvbGxvd2VlU2hhcmVkSW5ib3gnXSxcblx0XHRcdH0pO1xuXG5cdFx0XHRjb25zdCBpbmJveGVzID0gZm9sbG93aW5ncy5tYXAoeCA9PiB4LmZvbGxvd2VyU2hhcmVkSW5ib3ggPz8geC5mb2xsb3dlZVNoYXJlZEluYm94KTtcblxuXHRcdFx0Zm9yIChjb25zdCBpbmJveCBvZiBpbmJveGVzKSB7XG5cdFx0XHRcdGlmIChpbmJveCAhPSBudWxsICYmICFxdWV1ZS5pbmNsdWRlcyhpbmJveCkpIHF1ZXVlLnB1c2goaW5ib3gpO1xuXHRcdFx0fVxuXG5cdFx0XHRmb3IgKGNvbnN0IGluYm94IG9mIHF1ZXVlKSB7XG5cdFx0XHRcdHRoaXMucXVldWVTZXJ2aWNlLmRlbGl2ZXIodXNlciwgY29udGVudCwgaW5ib3gsIHRydWUpO1xuXHRcdFx0fVxuXHRcdH1cblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwcml2YXRlIGFzeW5jIHBvc3RVbnN1c3BlbmQodXNlcjogTWlVc2VyKTogUHJvbWlzZTx2b2lkPiB7XG5cdFx0dGhpcy5nbG9iYWxFdmVudFNlcnZpY2UucHVibGlzaEludGVybmFsRXZlbnQoJ3VzZXJDaGFuZ2VTdXNwZW5kZWRTdGF0ZScsIHsgaWQ6IHVzZXIuaWQsIGlzU3VzcGVuZGVkOiBmYWxzZSB9KTtcblxuXHRcdGlmICh0aGlzLnVzZXJFbnRpdHlTZXJ2aWNlLmlzTG9jYWxVc2VyKHVzZXIpKSB7XG5cdFx0XHQvLyDnn6XjgorlvpfjgovlhahTaGFyZWRJbmJveOOBq1VuZG8gRGVsZXRl6YWN5L+hXG5cdFx0XHRjb25zdCBjb250ZW50ID0gdGhpcy5hcFJlbmRlcmVyU2VydmljZS5hZGRDb250ZXh0KHRoaXMuYXBSZW5kZXJlclNlcnZpY2UucmVuZGVyVW5kbyh0aGlzLmFwUmVuZGVyZXJTZXJ2aWNlLnJlbmRlckRlbGV0ZSh0aGlzLnVzZXJFbnRpdHlTZXJ2aWNlLmdlbkxvY2FsVXNlclVyaSh1c2VyLmlkKSwgdXNlciksIHVzZXIpKTtcblxuXHRcdFx0Y29uc3QgcXVldWU6IHN0cmluZ1tdID0gW107XG5cblx0XHRcdGNvbnN0IGZvbGxvd2luZ3MgPSBhd2FpdCB0aGlzLmZvbGxvd2luZ3NSZXBvc2l0b3J5LmZpbmQoe1xuXHRcdFx0XHR3aGVyZTogW1xuXHRcdFx0XHRcdHsgZm9sbG93ZXJTaGFyZWRJbmJveDogTm90KElzTnVsbCgpKSB9LFxuXHRcdFx0XHRcdHsgZm9sbG93ZWVTaGFyZWRJbmJveDogTm90KElzTnVsbCgpKSB9LFxuXHRcdFx0XHRdLFxuXHRcdFx0XHRzZWxlY3Q6IFsnZm9sbG93ZXJTaGFyZWRJbmJveCcsICdmb2xsb3dlZVNoYXJlZEluYm94J10sXG5cdFx0XHR9KTtcblxuXHRcdFx0Y29uc3QgaW5ib3hlcyA9IGZvbGxvd2luZ3MubWFwKHggPT4geC5mb2xsb3dlclNoYXJlZEluYm94ID8/IHguZm9sbG93ZWVTaGFyZWRJbmJveCk7XG5cblx0XHRcdGZvciAoY29uc3QgaW5ib3ggb2YgaW5ib3hlcykge1xuXHRcdFx0XHRpZiAoaW5ib3ggIT0gbnVsbCAmJiAhcXVldWUuaW5jbHVkZXMoaW5ib3gpKSBxdWV1ZS5wdXNoKGluYm94KTtcblx0XHRcdH1cblxuXHRcdFx0Zm9yIChjb25zdCBpbmJveCBvZiBxdWV1ZSkge1xuXHRcdFx0XHR0aGlzLnF1ZXVlU2VydmljZS5kZWxpdmVyKHVzZXIgYXMgYW55LCBjb250ZW50LCBpbmJveCwgdHJ1ZSk7XG5cdFx0XHR9XG5cdFx0fVxuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHByaXZhdGUgYXN5bmMgdW5Gb2xsb3dBbGwoZm9sbG93ZXI6IE1pVXNlcikge1xuXHRcdGNvbnN0IGZvbGxvd2luZ3MgPSBhd2FpdCB0aGlzLmZvbGxvd2luZ3NSZXBvc2l0b3J5LmZpbmQoe1xuXHRcdFx0d2hlcmU6IHtcblx0XHRcdFx0Zm9sbG93ZXJJZDogZm9sbG93ZXIuaWQsXG5cdFx0XHRcdGZvbGxvd2VlSWQ6IE5vdChJc051bGwoKSksXG5cdFx0XHR9LFxuXHRcdH0pO1xuXG5cdFx0Y29uc3Qgam9iczogUmVsYXRpb25zaGlwSm9iRGF0YVtdID0gW107XG5cdFx0Zm9yIChjb25zdCBmb2xsb3dpbmcgb2YgZm9sbG93aW5ncykge1xuXHRcdFx0aWYgKGZvbGxvd2luZy5mb2xsb3dlZUlkICYmIGZvbGxvd2luZy5mb2xsb3dlcklkKSB7XG5cdFx0XHRcdGpvYnMucHVzaCh7XG5cdFx0XHRcdFx0ZnJvbTogeyBpZDogZm9sbG93aW5nLmZvbGxvd2VySWQgfSxcblx0XHRcdFx0XHR0bzogeyBpZDogZm9sbG93aW5nLmZvbGxvd2VlSWQgfSxcblx0XHRcdFx0XHRzaWxlbnQ6IHRydWUsXG5cdFx0XHRcdH0pO1xuXHRcdFx0fVxuXHRcdH1cblx0XHR0aGlzLnF1ZXVlU2VydmljZS5jcmVhdGVVbmZvbGxvd0pvYihqb2JzKTtcblx0fVxufVxuIl0sIm5hbWVzIjpbIkluamVjdCIsIkluamVjdGFibGUiLCJOb3QiLCJJc051bGwiLCJRdWV1ZVNlcnZpY2UiLCJHbG9iYWxFdmVudFNlcnZpY2UiLCJESSIsIkFwUmVuZGVyZXJTZXJ2aWNlIiwiVXNlckVudGl0eVNlcnZpY2UiLCJiaW5kVGhpcyIsIk1vZGVyYXRpb25Mb2dTZXJ2aWNlIiwiVXNlclN1c3BlbmRTZXJ2aWNlIiwidXNlcnNSZXBvc2l0b3J5IiwiZm9sbG93aW5nc1JlcG9zaXRvcnkiLCJmb2xsb3dSZXF1ZXN0c1JlcG9zaXRvcnkiLCJ1c2VyRW50aXR5U2VydmljZSIsInF1ZXVlU2VydmljZSIsImdsb2JhbEV2ZW50U2VydmljZSIsImFwUmVuZGVyZXJTZXJ2aWNlIiwibW9kZXJhdGlvbkxvZ1NlcnZpY2UiLCJzdXNwZW5kIiwidXNlciIsIm1vZGVyYXRvciIsInVwZGF0ZSIsImlkIiwiaXNTdXNwZW5kZWQiLCJsb2ciLCJ1c2VySWQiLCJ1c2VyVXNlcm5hbWUiLCJ1c2VybmFtZSIsInVzZXJIb3N0IiwiaG9zdCIsInBvc3RTdXNwZW5kIiwiY2F0Y2giLCJfIiwidW5Gb2xsb3dBbGwiLCJ1bnN1c3BlbmQiLCJwb3N0VW5zdXNwZW5kIiwicHVibGlzaEludGVybmFsRXZlbnQiLCJkZWxldGUiLCJmb2xsb3dlZUlkIiwiZm9sbG93ZXJJZCIsImlzTG9jYWxVc2VyIiwiY29udGVudCIsImFkZENvbnRleHQiLCJyZW5kZXJEZWxldGUiLCJnZW5Mb2NhbFVzZXJVcmkiLCJxdWV1ZSIsImZvbGxvd2luZ3MiLCJmaW5kIiwid2hlcmUiLCJmb2xsb3dlclNoYXJlZEluYm94IiwiZm9sbG93ZWVTaGFyZWRJbmJveCIsInNlbGVjdCIsImluYm94ZXMiLCJtYXAiLCJ4IiwiaW5ib3giLCJpbmNsdWRlcyIsInB1c2giLCJkZWxpdmVyIiwicmVuZGVyVW5kbyIsImZvbGxvd2VyIiwiam9icyIsImZvbGxvd2luZyIsImZyb20iLCJ0byIsInNpbGVudCIsImNyZWF0ZVVuZm9sbG93Sm9iIl0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLE1BQU0sRUFBRUMsVUFBVSxRQUFRLGlCQUFpQjtBQUNwRCxTQUFTQyxHQUFHLEVBQUVDLE1BQU0sUUFBUSxVQUFVO0FBR3RDLFNBQVNDLFlBQVksUUFBUSxvQkFBeUI7QUFDdEQsU0FBU0Msa0JBQWtCLFFBQVEsMEJBQStCO0FBQ2xFLFNBQVNDLEVBQUUsUUFBUSxtQkFBa0I7QUFDckMsU0FBU0MsaUJBQWlCLFFBQVEscUNBQTBDO0FBQzVFLFNBQVNDLGlCQUFpQixRQUFRLGtDQUF1QztBQUN6RSxTQUFTQyxRQUFRLFFBQVEsbUJBQWtCO0FBRTNDLFNBQVNDLG9CQUFvQixRQUFRLDRCQUFpQztBQUd0RSxPQUFPLE1BQU1DOzs7Ozs7Ozs7SUFDWixZQUNDLEFBQ1FDLGVBQWdDLEVBRXhDLEFBQ1FDLG9CQUEwQyxFQUVsRCxBQUNRQyx3QkFBa0QsRUFFMUQsQUFBUUMsaUJBQW9DLEVBQzVDLEFBQVFDLFlBQTBCLEVBQ2xDLEFBQVFDLGtCQUFzQyxFQUM5QyxBQUFRQyxpQkFBb0MsRUFDNUMsQUFBUUMsb0JBQTBDLENBQ2pEO2FBYk9QLGtCQUFBQTthQUdBQyx1QkFBQUE7YUFHQUMsMkJBQUFBO2FBRUFDLG9CQUFBQTthQUNBQyxlQUFBQTthQUNBQyxxQkFBQUE7YUFDQUMsb0JBQUFBO2FBQ0FDLHVCQUFBQTtJQUVUO0lBRUEsTUFDYUMsUUFBUUMsSUFBWSxFQUFFQyxTQUFpQixFQUFpQjtRQUNwRSxNQUFNLElBQUksQ0FBQ1YsZUFBZSxDQUFDVyxNQUFNLENBQUNGLEtBQUtHLEVBQUUsRUFBRTtZQUMxQ0MsYUFBYTtRQUNkO1FBRUEsSUFBSSxDQUFDTixvQkFBb0IsQ0FBQ08sR0FBRyxDQUFDSixXQUFXLFdBQVc7WUFDbkRLLFFBQVFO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