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
import { IsNull, Not } from "typeorm";
import { DI } from "../../di-symbols.js";
import { QueueService } from "../QueueService.js";
import { UserEntityService } from "../entities/UserEntityService.js";
import { bindThis } from "../../decorators.js";
const isFollowers = (recipe)=>recipe.type === 'Followers';
const isDirect = (recipe)=>recipe.type === 'Direct';
class DeliverManager {
    userEntityService;
    followingsRepository;
    queueService;
    actor;
    activity;
    recipes = [];
    /**
	 * Constructor
	 * @param userEntityService
	 * @param followingsRepository
	 * @param queueService
	 * @param actor Actor
	 * @param activity Activity to deliver
	 */ constructor(userEntityService, followingsRepository, queueService, actor, activity){
        this.userEntityService = userEntityService;
        this.followingsRepository = followingsRepository;
        this.queueService = queueService;
        // 型で弾いてはいるが一応ローカルユーザーかチェック
        // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
        if (actor.host != null) throw new Error('actor.host must be null');
        // パフォーマンス向上のためキューに突っ込むのはidのみに絞る
        this.actor = {
            id: actor.id
        };
        this.activity = activity;
    }
    /**
	 * Add recipe for followers deliver
	 */ addFollowersRecipe() {
        const deliver = {
            type: 'Followers'
        };
        this.addRecipe(deliver);
    }
    /**
	 * Add recipe for direct deliver
	 * @param to To
	 */ addDirectRecipe(to) {
        const recipe = {
            type: 'Direct',
            to
        };
        this.addRecipe(recipe);
    }
    /**
	 * Add recipe
	 * @param recipe Recipe
	 */ addRecipe(recipe) {
        this.recipes.push(recipe);
    }
    /**
	 * Execute delivers
	 */ async execute() {
        // The value flags whether it is shared or not.
        // key: inbox URL, value: whether it is sharedInbox
        const inboxes = new Map();
        // build inbox list
        // Process follower recipes first to avoid duplication when processing direct recipes later.
        if (this.recipes.some((r)=>isFollowers(r))) {
            // followers deliver
            // TODO: SELECT DISTINCT ON ("followerSharedInbox") "followerSharedInbox" みたいな問い合わせにすればよりパフォーマンス向上できそう
            // ただ、sharedInboxがnullなリモートユーザーも稀におり、その対応ができなさそう？
            const followers = await this.followingsRepository.find({
                where: {
                    followeeId: this.actor.id,
                    followerHost: Not(IsNull())
                },
                select: {
                    followerSharedInbox: true,
                    followerInbox: true
                }
            });
            for (const following of followers){
                const inbox = following.followerSharedInbox ?? following.followerInbox;
                if (inbox === null) throw new Error('inbox is null');
                inboxes.set(inbox, following.followerSharedInbox != null);
            }
        }
        for (const recipe of this.recipes.filter(isDirect)){
            // check that shared inbox has not been added yet
            if (recipe.to.sharedInbox !== null && inboxes.has(recipe.to.sharedInbox)) continue;
            // check that they actually have an inbox
            if (recipe.to.inbox === null) continue;
            inboxes.set(recipe.to.inbox, false);
        }
        // deliver
        await this.queueService.deliverMany(this.actor, this.activity, inboxes);
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", []),
    _ts_metadata("design:returntype", void 0)
], DeliverManager.prototype, "addFollowersRecipe", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiRemoteUser === "undefined" ? Object : MiRemoteUser
    ]),
    _ts_metadata("design:returntype", void 0)
], DeliverManager.prototype, "addDirectRecipe", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof IRecipe === "undefined" ? Object : IRecipe
    ]),
    _ts_metadata("design:returntype", void 0)
], DeliverManager.prototype, "addRecipe", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", []),
    _ts_metadata("design:returntype", Promise)
], DeliverManager.prototype, "execute", null);
export class ApDeliverManagerService {
    followingsRepository;
    userEntityService;
    queueService;
    constructor(followingsRepository, userEntityService, queueService){
        this.followingsRepository = followingsRepository;
        this.userEntityService = userEntityService;
        this.queueService = queueService;
    }
    /**
	 * Deliver activity to followers
	 * @param actor
	 * @param activity Activity
	 */ async deliverToFollowers(actor, activity) {
        const manager = new DeliverManager(this.userEntityService, this.followingsRepository, this.queueService, actor, activity);
        manager.addFollowersRecipe();
        await manager.execute();
    }
    /**
	 * Deliver activity to user
	 * @param actor
	 * @param activity Activity
	 * @param to Target user
	 */ async deliverToUser(actor, activity, to) {
        const manager = new DeliverManager(this.userEntityService, this.followingsRepository, this.queueService, actor, activity);
        manager.addDirectRecipe(to);
        await manager.execute();
    }
    /**
	 * Deliver activity to users
	 * @param actor
	 * @param activity Activity
	 * @param targets Target users
	 */ async deliverToUsers(actor, activity, targets) {
        const manager = new DeliverManager(this.userEntityService, this.followingsRepository, this.queueService, actor, activity);
        for (const to of targets)manager.addDirectRecipe(to);
        await manager.execute();
    }
    createDeliverManager(actor, activity) {
        return new DeliverManager(this.userEntityService, this.followingsRepository, this.queueService, actor, activity);
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        typeof IActivity === "undefined" ? Object : IActivity
    ]),
    _ts_metadata("design:returntype", Promise)
], ApDeliverManagerService.prototype, "deliverToFollowers", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        typeof IActivity === "undefined" ? Object : IActivity,
        typeof MiRemoteUser === "undefined" ? Object : MiRemoteUser
    ]),
    _ts_metadata("design:returntype", Promise)
], ApDeliverManagerService.prototype, "deliverToUser", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        typeof IActivity === "undefined" ? Object : IActivity,
        Array
    ]),
    _ts_metadata("design:returntype", Promise)
], ApDeliverManagerService.prototype, "deliverToUsers", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        Object
    ]),
    _ts_metadata("design:returntype", typeof DeliverManager === "undefined" ? Object : DeliverManager)
], ApDeliverManagerService.prototype, "createDeliverManager", null);
ApDeliverManagerService = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.followingsRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof FollowingsRepository === "undefined" ? Object : FollowingsRepository,
        typeof UserEntityService === "undefined" ? Object : UserEntityService,
        typeof QueueService === "undefined" ? Object : QueueService
    ])
], ApDeliverManagerService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uL3NyYy9jb3JlL2FjdGl2aXR5cHViL0FwRGVsaXZlck1hbmFnZXJTZXJ2aWNlLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBJbmplY3QsIEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgeyBJc051bGwsIE5vdCB9IGZyb20gJ3R5cGVvcm0nO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuaW1wb3J0IHR5cGUgeyBGb2xsb3dpbmdzUmVwb3NpdG9yeSB9IGZyb20gJ0AvbW9kZWxzL18uanMnO1xuaW1wb3J0IHR5cGUgeyBNaUxvY2FsVXNlciwgTWlSZW1vdGVVc2VyLCBNaVVzZXIgfSBmcm9tICdAL21vZGVscy9Vc2VyLmpzJztcbmltcG9ydCB7IFF1ZXVlU2VydmljZSB9IGZyb20gJ0AvY29yZS9RdWV1ZVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgVXNlckVudGl0eVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvZW50aXRpZXMvVXNlckVudGl0eVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgYmluZFRoaXMgfSBmcm9tICdAL2RlY29yYXRvcnMuanMnO1xuaW1wb3J0IHR5cGUgeyBJQWN0aXZpdHkgfSBmcm9tICdAL2NvcmUvYWN0aXZpdHlwdWIvdHlwZS5qcyc7XG5pbXBvcnQgeyBUaGluVXNlciB9IGZyb20gJ0AvcXVldWUvdHlwZXMuanMnO1xuXG5pbnRlcmZhY2UgSVJlY2lwZSB7XG5cdHR5cGU6IHN0cmluZztcbn1cblxuaW50ZXJmYWNlIElGb2xsb3dlcnNSZWNpcGUgZXh0ZW5kcyBJUmVjaXBlIHtcblx0dHlwZTogJ0ZvbGxvd2Vycyc7XG59XG5cbmludGVyZmFjZSBJRGlyZWN0UmVjaXBlIGV4dGVuZHMgSVJlY2lwZSB7XG5cdHR5cGU6ICdEaXJlY3QnO1xuXHR0bzogTWlSZW1vdGVVc2VyO1xufVxuXG5jb25zdCBpc0ZvbGxvd2VycyA9IChyZWNpcGU6IElSZWNpcGUpOiByZWNpcGUgaXMgSUZvbGxvd2Vyc1JlY2lwZSA9PlxuXHRyZWNpcGUudHlwZSA9PT0gJ0ZvbGxvd2Vycyc7XG5cbmNvbnN0IGlzRGlyZWN0ID0gKHJlY2lwZTogSVJlY2lwZSk6IHJlY2lwZSBpcyBJRGlyZWN0UmVjaXBlID0+XG5cdHJlY2lwZS50eXBlID09PSAnRGlyZWN0JztcblxuY2xhc3MgRGVsaXZlck1hbmFnZXIge1xuXHRwcml2YXRlIGFjdG9yOiBUaGluVXNlcjtcblx0cHJpdmF0ZSBhY3Rpdml0eTogSUFjdGl2aXR5IHwgbnVsbDtcblx0cHJpdmF0ZSByZWNpcGVzOiBJUmVjaXBlW10gPSBbXTtcblxuXHQvKipcblx0ICogQ29uc3RydWN0b3Jcblx0ICogQHBhcmFtIHVzZXJFbnRpdHlTZXJ2aWNlXG5cdCAqIEBwYXJhbSBmb2xsb3dpbmdzUmVwb3NpdG9yeVxuXHQgKiBAcGFyYW0gcXVldWVTZXJ2aWNlXG5cdCAqIEBwYXJhbSBhY3RvciBBY3RvclxuXHQgKiBAcGFyYW0gYWN0aXZpdHkgQWN0aXZpdHkgdG8gZGVsaXZlclxuXHQgKi9cblx0Y29uc3RydWN0b3IoXG5cdFx0cHJpdmF0ZSB1c2VyRW50aXR5U2VydmljZTogVXNlckVudGl0eVNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBmb2xsb3dpbmdzUmVwb3NpdG9yeTogRm9sbG93aW5nc1JlcG9zaXRvcnksXG5cdFx0cHJpdmF0ZSBxdWV1ZVNlcnZpY2U6IFF1ZXVlU2VydmljZSxcblxuXHRcdGFjdG9yOiB7IGlkOiBNaVVzZXJbJ2lkJ107IGhvc3Q6IG51bGw7IH0sXG5cdFx0YWN0aXZpdHk6IElBY3Rpdml0eSB8IG51bGwsXG5cdCkge1xuXHRcdC8vIOWei+OBp+W8vuOBhOOBpuOBr+OBhOOCi+OBjOS4gOW/nOODreODvOOCq+ODq+ODpuODvOOCtuODvOOBi+ODgeOCp+ODg+OCr1xuXHRcdC8vIGVzbGludC1kaXNhYmxlLW5leHQtbGluZSBAdHlwZXNjcmlwdC1lc2xpbnQvbm8tdW5uZWNlc3NhcnktY29uZGl0aW9uXG5cdFx0aWYgKGFjdG9yLmhvc3QgIT0gbnVsbCkgdGhyb3cgbmV3IEVycm9yKCdhY3Rvci5ob3N0IG11c3QgYmUgbnVsbCcpO1xuXG5cdFx0Ly8g44OR44OV44Kp44O844Oe44Oz44K55ZCR5LiK44Gu44Gf44KB44Kt44Ol44O844Gr56qB44Gj6L6844KA44Gu44GvaWTjga7jgb/jgavntZ7jgotcblx0XHR0aGlzLmFjdG9yID0ge1xuXHRcdFx0aWQ6IGFjdG9yLmlkLFxuXHRcdH07XG5cdFx0dGhpcy5hY3Rpdml0eSA9IGFjdGl2aXR5O1xuXHR9XG5cblx0LyoqXG5cdCAqIEFkZCByZWNpcGUgZm9yIGZvbGxvd2VycyBkZWxpdmVyXG5cdCAqL1xuXHRAYmluZFRoaXNcblx0cHVibGljIGFkZEZvbGxvd2Vyc1JlY2lwZSgpOiB2b2lkIHtcblx0XHRjb25zdCBkZWxpdmVyOiBJRm9sbG93ZXJzUmVjaXBlID0ge1xuXHRcdFx0dHlwZTogJ0ZvbGxvd2VycycsXG5cdFx0fTtcblxuXHRcdHRoaXMuYWRkUmVjaXBlKGRlbGl2ZXIpO1xuXHR9XG5cblx0LyoqXG5cdCAqIEFkZCByZWNpcGUgZm9yIGRpcmVjdCBkZWxpdmVyXG5cdCAqIEBwYXJhbSB0byBUb1xuXHQgKi9cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhZGREaXJlY3RSZWNpcGUodG86IE1pUmVtb3RlVXNlcik6IHZvaWQge1xuXHRcdGNvbnN0IHJlY2lwZTogSURpcmVjdFJlY2lwZSA9IHtcblx0XHRcdHR5cGU6ICdEaXJlY3QnLFxuXHRcdFx0dG8sXG5cdFx0fTtcblxuXHRcdHRoaXMuYWRkUmVjaXBlKHJlY2lwZSk7XG5cdH1cblxuXHQvKipcblx0ICogQWRkIHJlY2lwZVxuXHQgKiBAcGFyYW0gcmVjaXBlIFJlY2lwZVxuXHQgKi9cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhZGRSZWNpcGUocmVjaXBlOiBJUmVjaXBlKTogdm9pZCB7XG5cdFx0dGhpcy5yZWNpcGVzLnB1c2gocmVjaXBlKTtcblx0fVxuXG5cdC8qKlxuXHQgKiBFeGVjdXRlIGRlbGl2ZXJzXG5cdCAqL1xuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIGV4ZWN1dGUoKTogUHJvbWlzZTx2b2lkPiB7XG5cdFx0Ly8gVGhlIHZhbHVlIGZsYWdzIHdoZXRoZXIgaXQgaXMgc2hhcmVkIG9yIG5vdC5cblx0XHQvLyBrZXk6IGluYm94IFVSTCwgdmFsdWU6IHdoZXRoZXIgaXQgaXMgc2hhcmVkSW5ib3hcblx0XHRjb25zdCBpbmJveGVzID0gbmV3IE1hcDxzdHJpbmcsIGJvb2xlYW4+KCk7XG5cblx0XHQvLyBidWlsZCBpbmJveCBsaXN0XG5cdFx0Ly8gUHJvY2VzcyBmb2xsb3dlciByZWNpcGVzIGZpcnN0IHRvIGF2b2lkIGR1cGxpY2F0aW9uIHdoZW4gcHJvY2Vzc2luZyBkaXJlY3QgcmVjaXBlcyBsYXRlci5cblx0XHRpZiAodGhpcy5yZWNpcGVzLnNvbWUociA9PiBpc0ZvbGxvd2VycyhyKSkpIHtcblx0XHRcdC8vIGZvbGxvd2VycyBkZWxpdmVyXG5cdFx0XHQvLyBUT0RPOiBTRUxFQ1QgRElTVElOQ1QgT04gKFwiZm9sbG93ZXJTaGFyZWRJbmJveFwiKSBcImZvbGxvd2VyU2hhcmVkSW5ib3hcIiDjgb/jgZ/jgYTjgarllY/jgYTlkIjjgo/jgZvjgavjgZnjgozjgbDjgojjgorjg5Hjg5Xjgqnjg7zjg57jg7PjgrnlkJHkuIrjgafjgY3jgZ3jgYZcblx0XHRcdC8vIOOBn+OBoOOAgXNoYXJlZEluYm9444GMbnVsbOOBquODquODouODvOODiOODpuODvOOCtuODvOOCgueogOOBq+OBiuOCiuOAgeOBneOBruWvvuW/nOOBjOOBp+OBjeOBquOBleOBneOBhu+8n1xuXHRcdFx0Y29uc3QgZm9sbG93ZXJzID0gYXdhaXQgdGhpcy5mb2xsb3dpbmdzUmVwb3NpdG9yeS5maW5kKHtcblx0XHRcdFx0d2hlcmU6IHtcblx0XHRcdFx0XHRmb2xsb3dlZUlkOiB0aGlzLmFjdG9yLmlkLFxuXHRcdFx0XHRcdGZvbGxvd2VySG9zdDogTm90KElzTnVsbCgpKSxcblx0XHRcdFx0fSxcblx0XHRcdFx0c2VsZWN0OiB7XG5cdFx0XHRcdFx0Zm9sbG93ZXJTaGFyZWRJbmJveDogdHJ1ZSxcblx0XHRcdFx0XHRmb2xsb3dlckluYm94OiB0cnVlLFxuXHRcdFx0XHR9LFxuXHRcdFx0fSk7XG5cblx0XHRcdGZvciAoY29uc3QgZm9sbG93aW5nIG9mIGZvbGxvd2Vycykge1xuXHRcdFx0XHRjb25zdCBpbmJveCA9IGZvbGxvd2luZy5mb2xsb3dlclNoYXJlZEluYm94ID8/IGZvbGxvd2luZy5mb2xsb3dlckluYm94O1xuXHRcdFx0XHRpZiAoaW5ib3ggPT09IG51bGwpIHRocm93IG5ldyBFcnJvcignaW5ib3ggaXMgbnVsbCcpO1xuXHRcdFx0XHRpbmJveGVzLnNldChpbmJveCwgZm9sbG93aW5nLmZvbGxvd2VyU2hhcmVkSW5ib3ggIT0gbnVsbCk7XG5cdFx0XHR9XG5cdFx0fVxuXG5cdFx0Zm9yIChjb25zdCByZWNpcGUgb2YgdGhpcy5yZWNpcGVzLmZpbHRlcihpc0RpcmVjdCkpIHtcblx0XHRcdC8vIGNoZWNrIHRoYXQgc2hhcmVkIGluYm94IGhhcyBub3QgYmVlbiBhZGRlZCB5ZXRcblx0XHRcdGlmIChyZWNpcGUudG8uc2hhcmVkSW5ib3ggIT09IG51bGwgJiYgaW5ib3hlcy5oYXMocmVjaXBlLnRvLnNoYXJlZEluYm94KSkgY29udGludWU7XG5cblx0XHRcdC8vIGNoZWNrIHRoYXQgdGhleSBhY3R1YWxseSBoYXZlIGFuIGluYm94XG5cdFx0XHRpZiAocmVjaXBlLnRvLmluYm94ID09PSBudWxsKSBjb250aW51ZTtcblxuXHRcdFx0aW5ib3hlcy5zZXQocmVjaXBlLnRvLmluYm94LCBmYWxzZSk7XG5cdFx0fVxuXG5cdFx0Ly8gZGVsaXZlclxuXHRcdGF3YWl0IHRoaXMucXVldWVTZXJ2aWNlLmRlbGl2ZXJNYW55KHRoaXMuYWN0b3IsIHRoaXMuYWN0aXZpdHksIGluYm94ZXMpO1xuXHR9XG59XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBjbGFzcyBBcERlbGl2ZXJNYW5hZ2VyU2VydmljZSB7XG5cdGNvbnN0cnVjdG9yKFxuXHRcdEBJbmplY3QoREkuZm9sbG93aW5nc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSBmb2xsb3dpbmdzUmVwb3NpdG9yeTogRm9sbG93aW5nc1JlcG9zaXRvcnksXG5cblx0XHRwcml2YXRlIHVzZXJFbnRpdHlTZXJ2aWNlOiBVc2VyRW50aXR5U2VydmljZSxcblx0XHRwcml2YXRlIHF1ZXVlU2VydmljZTogUXVldWVTZXJ2aWNlLFxuXHQpIHtcblx0fVxuXG5cdC8qKlxuXHQgKiBEZWxpdmVyIGFjdGl2aXR5IHRvIGZvbGxvd2Vyc1xuXHQgKiBAcGFyYW0gYWN0b3Jcblx0ICogQHBhcmFtIGFjdGl2aXR5IEFjdGl2aXR5XG5cdCAqL1xuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIGRlbGl2ZXJUb0ZvbGxvd2VycyhhY3RvcjogeyBpZDogTWlMb2NhbFVzZXJbJ2lkJ107IGhvc3Q6IG51bGw7IH0sIGFjdGl2aXR5OiBJQWN0aXZpdHkpOiBQcm9taXNlPHZvaWQ+IHtcblx0XHRjb25zdCBtYW5hZ2VyID0gbmV3IERlbGl2ZXJNYW5hZ2VyKFxuXHRcdFx0dGhpcy51c2VyRW50aXR5U2VydmljZSxcblx0XHRcdHRoaXMuZm9sbG93aW5nc1JlcG9zaXRvcnksXG5cdFx0XHR0aGlzLnF1ZXVlU2VydmljZSxcblx0XHRcdGFjdG9yLFxuXHRcdFx0YWN0aXZpdHksXG5cdFx0KTtcblx0XHRtYW5hZ2VyLmFkZEZvbGxvd2Vyc1JlY2lwZSgpO1xuXHRcdGF3YWl0IG1hbmFnZXIuZXhlY3V0ZSgpO1xuXHR9XG5cblx0LyoqXG5cdCAqIERlbGl2ZXIgYWN0aXZpdHkgdG8gdXNlclxuXHQgKiBAcGFyYW0gYWN0b3Jcblx0ICogQHBhcmFtIGFjdGl2aXR5IEFjdGl2aXR5XG5cdCAqIEBwYXJhbSB0byBUYXJnZXQgdXNlclxuXHQgKi9cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyBkZWxpdmVyVG9Vc2VyKGFjdG9yOiB7IGlkOiBNaUxvY2FsVXNlclsnaWQnXTsgaG9zdDogbnVsbDsgfSwgYWN0aXZpdHk6IElBY3Rpdml0eSwgdG86IE1pUmVtb3RlVXNlcik6IFByb21pc2U8dm9pZD4ge1xuXHRcdGNvbnN0IG1hbmFnZXIgPSBuZXcgRGVsaXZlck1hbmFnZXIoXG5cdFx0XHR0aGlzLnVzZXJFbnRpdHlTZXJ2aWNlLFxuXHRcdFx0dGhpcy5mb2xsb3dpbmdzUmVwb3NpdG9yeSxcblx0XHRcdHRoaXMucXVldWVTZXJ2aWNlLFxuXHRcdFx0YWN0b3IsXG5cdFx0XHRhY3Rpdml0eSxcblx0XHQpO1xuXHRcdG1hbmFnZXIuYWRkRGlyZWN0UmVjaXBlKHRvKTtcblx0XHRhd2FpdCBtYW5hZ2VyLmV4ZWN1dGUoKTtcblx0fVxuXG5cdC8qKlxuXHQgKiBEZWxpdmVyIGFjdGl2aXR5IHRvIHVzZXJzXG5cdCAqIEBwYXJhbSBhY3RvclxuXHQgKiBAcGFyYW0gYWN0aXZpdHkgQWN0aXZpdHlcblx0ICogQHBhcmFtIHRhcmdldHMgVGFyZ2V0IHVzZXJzXG5cdCAqL1xuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIGRlbGl2ZXJUb1VzZXJzKGFjdG9yOiB7IGlkOiBNaUxvY2FsVXNlclsnaWQnXTsgaG9zdDogbnVsbDsgfSwgYWN0aXZpdHk6IElBY3Rpdml0eSwgdGFyZ2V0czogTWlSZW1vdGVVc2VyW10pOiBQcm9taXNlPHZvaWQ+IHtcblx0XHRjb25zdCBtYW5hZ2VyID0gbmV3IERlbGl2ZXJNYW5hZ2VyKFxuXHRcdFx0dGhpcy51c2VyRW50aXR5U2VydmljZSxcblx0XHRcdHRoaXMuZm9sbG93aW5nc1JlcG9zaXRvcnksXG5cdFx0XHR0aGlzLnF1ZXVlU2VydmljZSxcblx0XHRcdGFjdG9yLFxuXHRcdFx0YWN0aXZpdHksXG5cdFx0KTtcblx0XHRmb3IgKGNvbnN0IHRvIG9mIHRhcmdldHMpIG1hbmFnZXIuYWRkRGlyZWN0UmVjaXBlKHRvKTtcblx0XHRhd2FpdCBtYW5hZ2VyLmV4ZWN1dGUoKTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgY3JlYXRlRGVsaXZlck1hbmFnZXIoYWN0b3I6IHsgaWQ6IE1pVXNlclsnaWQnXTsgaG9zdDogbnVsbDsgfSwgYWN0aXZpdHk6IElBY3Rpdml0eSB8IG51bGwpOiBEZWxpdmVyTWFuYWdlciB7XG5cdFx0cmV0dXJuIG5ldyBEZWxpdmVyTWFuYWdlcihcblx0XHRcdHRoaXMudXNlckVudGl0eVNlcnZpY2UsXG5cdFx0XHR0aGlzLmZvbGxvd2luZ3NSZXBvc2l0b3J5LFxuXHRcdFx0dGhpcy5xdWV1ZVNlcnZpY2UsXG5cblx0XHRcdGFjdG9yLFxuXHRcdFx0YWN0aXZpdHksXG5cdFx0KTtcblx0fVxufVxuIl0sIm5hbWVzIjpbIkluamVjdCIsIkluamVjdGFibGUiLCJJc051bGwiLCJOb3QiLCJESSIsIlF1ZXVlU2VydmljZSIsIlVzZXJFbnRpdHlTZXJ2aWNlIiwiYmluZFRoaXMiLCJpc0ZvbGxvd2VycyIsInJlY2lwZSIsInR5cGUiLCJpc0RpcmVjdCIsIkRlbGl2ZXJNYW5hZ2VyIiwiYWN0b3IiLCJhY3Rpdml0eSIsInJlY2lwZXMiLCJ1c2VyRW50aXR5U2VydmljZSIsImZvbGxvd2luZ3NSZXBvc2l0b3J5IiwicXVldWVTZXJ2aWNlIiwiaG9zdCIsIkVycm9yIiwiaWQiLCJhZGRGb2xsb3dlcnNSZWNpcGUiLCJkZWxpdmVyIiwiYWRkUmVjaXBlIiwiYWRkRGlyZWN0UmVjaXBlIiwidG8iLCJwdXNoIiwiZXhlY3V0ZSIsImluYm94ZXMiLCJNYXAiLCJzb21lIiwiciIsImZvbGxvd2VycyIsImZpbmQiLCJ3aGVyZSIsImZvbGxvd2VlSWQiLCJmb2xsb3dlckhvc3QiLCJzZWxlY3QiLCJmb2xsb3dlclNoYXJlZEluYm94IiwiZm9sbG93ZXJJbmJveCIsImZvbGxvd2luZyIsImluYm94Iiwic2V0IiwiZmlsdGVyIiwic2hhcmVkSW5ib3giLCJoYXMiLCJkZWxpdmVyTWFueSIsIkFwRGVsaXZlck1hbmFnZXJTZXJ2aWNlIiwiZGVsaXZlclRvRm9sbG93ZXJzIiwibWFuYWdlciIsImRlbGl2ZXJUb1VzZXIiLCJkZWxpdmVyVG9Vc2VycyIsInRhcmdldHMiLCJjcmVhdGVEZWxpdmVyTWFuYWdlciJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxNQUFNLEVBQUVDLFVBQVUsUUFBUSxpQkFBaUI7QUFDcEQsU0FBU0MsTUFBTSxFQUFFQyxHQUFHLFFBQVEsVUFBVTtBQUN0QyxTQUFTQyxFQUFFLFFBQVEsc0JBQWtCO0FBR3JDLFNBQVNDLFlBQVksUUFBUSxxQkFBeUI7QUFDdEQsU0FBU0MsaUJBQWlCLFFBQVEsbUNBQXVDO0FBQ3pFLFNBQVNDLFFBQVEsUUFBUSxzQkFBa0I7QUFpQjNDLE1BQU1DLGNBQWMsQ0FBQ0MsU0FDcEJBLE9BQU9DLElBQUksS0FBSztBQUVqQixNQUFNQyxXQUFXLENBQUNGLFNBQ2pCQSxPQUFPQyxJQUFJLEtBQUs7QUFFakIsTUFBTUU7Ozs7SUFDR0MsTUFBZ0I7SUFDaEJDLFNBQTJCO0lBQzNCQyxVQUFxQixFQUFFLENBQUM7SUFFaEM7Ozs7Ozs7RUFPQyxHQUNELFlBQ0MsQUFBUUMsaUJBQW9DLEVBQzVDLEFBQVFDLG9CQUEwQyxFQUNsRCxBQUFRQyxZQUEwQixFQUVsQ0wsS0FBd0MsRUFDeENDLFFBQTBCLENBQ3pCO2FBTk9FLG9CQUFBQTthQUNBQyx1QkFBQUE7YUFDQUMsZUFBQUE7UUFLUiwyQkFBMkI7UUFDM0IsdUVBQXVFO1FBQ3ZFLElBQUlMLE1BQU1NLElBQUksSUFBSSxNQUFNLE1BQU0sSUFBSUMsTUFBTTtRQUV4QyxnQ0FBZ0M7UUFDaEMsSUFBSSxDQUFDUCxLQUFLLEdBQUc7WUFDWlEsSUFBSVIsTUFBTVEsRUFBRTtRQUNiO1FBQ0EsSUFBSSxDQUFDUCxRQUFRLEdBQUdBO0lBQ2pCO0lBRUE7O0VBRUMsR0FDRCxBQUNPUSxxQkFBMkI7UUFDakMsTUFBTUMsVUFBNEI7WUFDakNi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