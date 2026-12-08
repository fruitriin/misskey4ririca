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
import { IsNull, In, MoreThan, Not } from "typeorm";
import { bindThis } from "../decorators.js";
import { DI } from "../di-symbols.js";
import { IdService } from "./IdService.js";
import { GlobalEventService } from "./GlobalEventService.js";
import { QueueService } from "./QueueService.js";
import { RelayService } from "./RelayService.js";
import { ApPersonService } from "./activitypub/models/ApPersonService.js";
import { ApDeliverManagerService } from "./activitypub/ApDeliverManagerService.js";
import { ApRendererService } from "./activitypub/ApRendererService.js";
import { UserEntityService } from "./entities/UserEntityService.js";
import { FederatedInstanceService } from "./FederatedInstanceService.js";
import InstanceChart from "./chart/charts/instance.js";
import PerUserFollowingChart from "./chart/charts/per-user-following.js";
import { SystemAccountService } from "./SystemAccountService.js";
import { RoleService } from "./RoleService.js";
import { AntennaService } from "./AntennaService.js";
export class AccountMoveService {
    meta;
    usersRepository;
    followingsRepository;
    blockingsRepository;
    mutingsRepository;
    userListMembershipsRepository;
    instancesRepository;
    userEntityService;
    idService;
    apPersonService;
    apRendererService;
    apDeliverManagerService;
    globalEventService;
    perUserFollowingChart;
    federatedInstanceService;
    instanceChart;
    relayService;
    queueService;
    systemAccountService;
    roleService;
    antennaService;
    constructor(meta, usersRepository, followingsRepository, blockingsRepository, mutingsRepository, userListMembershipsRepository, instancesRepository, userEntityService, idService, apPersonService, apRendererService, apDeliverManagerService, globalEventService, perUserFollowingChart, federatedInstanceService, instanceChart, relayService, queueService, systemAccountService, roleService, antennaService){
        this.meta = meta;
        this.usersRepository = usersRepository;
        this.followingsRepository = followingsRepository;
        this.blockingsRepository = blockingsRepository;
        this.mutingsRepository = mutingsRepository;
        this.userListMembershipsRepository = userListMembershipsRepository;
        this.instancesRepository = instancesRepository;
        this.userEntityService = userEntityService;
        this.idService = idService;
        this.apPersonService = apPersonService;
        this.apRendererService = apRendererService;
        this.apDeliverManagerService = apDeliverManagerService;
        this.globalEventService = globalEventService;
        this.perUserFollowingChart = perUserFollowingChart;
        this.federatedInstanceService = federatedInstanceService;
        this.instanceChart = instanceChart;
        this.relayService = relayService;
        this.queueService = queueService;
        this.systemAccountService = systemAccountService;
        this.roleService = roleService;
        this.antennaService = antennaService;
    }
    /**
	 * Move a local account to a new account.
	 *
	 * After delivering Move activity, its local followers unfollow the old account and then follow the new one.
	 */ async moveFromLocal(src, dst) {
        const _srcUri = this.userEntityService.getUserUri(src);
        const dstUri = this.userEntityService.getUserUri(dst);
        // add movedToUri to indicate that the user has moved
        const update = {};
        update.alsoKnownAs = src.alsoKnownAs?.includes(dstUri) ? src.alsoKnownAs : src.alsoKnownAs?.concat([
            dstUri
        ]) ?? [
            dstUri
        ];
        update.movedToUri = dstUri;
        update.movedAt = new Date();
        await this.usersRepository.update(src.id, update);
        Object.assign(src, update);
        // Update cache
        this.globalEventService.publishInternalEvent('localUserUpdated', src);
        const srcPerson = await this.apRendererService.renderPerson(src);
        const updateAct = this.apRendererService.addContext(this.apRendererService.renderUpdate(srcPerson, src));
        await this.apDeliverManagerService.deliverToFollowers(src, updateAct);
        this.relayService.deliverToRelays(src, updateAct);
        // Deliver Move activity to the followers of the old account
        const moveAct = this.apRendererService.addContext(this.apRendererService.renderMove(src, dst));
        await this.apDeliverManagerService.deliverToFollowers(src, moveAct);
        // Publish meUpdated event
        const iObj = await this.userEntityService.pack(src.id, src, {
            schema: 'MeDetailed',
            includeSecrets: true
        });
        this.globalEventService.publishMainStream(src.id, 'meUpdated', iObj);
        // Unfollow after 24 hours
        const followings = await this.followingsRepository.findBy({
            followerId: src.id
        });
        this.queueService.createDelayedUnfollowJob(followings.map((following)=>({
                from: {
                    id: src.id
                },
                to: {
                    id: following.followeeId
                }
            })), process.env.NODE_ENV === 'test' ? 10000 : 1000 * 60 * 60 * 24);
        await this.postMoveProcess(src, dst);
        return iObj;
    }
    async postMoveProcess(src, dst) {
        // Copy blockings and mutings, and update lists
        try {
            await Promise.all([
                this.copyBlocking(src, dst),
                this.copyMutings(src, dst),
                this.copyRoles(src, dst),
                this.updateLists(src, dst),
                this.antennaService.onMoveAccount(src, dst)
            ]);
        } catch  {
        /* skip if any error happens */ }
        // follow the new account
        const proxy = await this.systemAccountService.fetch('proxy');
        const followings = await this.followingsRepository.findBy({
            followeeId: src.id,
            followerHost: IsNull(),
            followerId: Not(proxy.id)
        });
        const followJobs = followings.map((following)=>({
                from: {
                    id: following.followerId
                },
                to: {
                    id: dst.id
                }
            }));
        // Decrease following count instead of unfollowing.
        try {
            await this.adjustFollowingCounts(followJobs.map((job)=>job.from.id), src);
        } catch  {
        /* skip if any error happens */ }
        // Should be queued because this can cause a number of follow per one move.
        this.queueService.createFollowJob(followJobs);
    }
    async copyBlocking(src, dst) {
        // Followers shouldn't overlap with blockers, but the destination account, different from the blockee (i.e., old account), may have followed the local user before moving.
        // So block the destination account here.
        const srcBlockings = await this.blockingsRepository.findBy({
            blockeeId: src.id
        });
        const dstBlockings = await this.blockingsRepository.findBy({
            blockeeId: dst.id
        });
        const blockerIds = dstBlockings.map((blocking)=>blocking.blockerId);
        // reblock the destination account
        const blockJobs = [];
        for (const blocking of srcBlockings){
            if (blockerIds.includes(blocking.blockerId)) continue; // skip if already blocked
            blockJobs.push({
                from: {
                    id: blocking.blockerId
                },
                to: {
                    id: dst.id
                }
            });
        }
        // no need to unblock the old account because it may be still functional
        this.queueService.createBlockJob(blockJobs);
    }
    async copyMutings(src, dst) {
        // Insert new mutings with the same values except mutee
        const oldMutings = await this.mutingsRepository.findBy([
            {
                muteeId: src.id,
                expiresAt: IsNull()
            },
            {
                muteeId: src.id,
                expiresAt: MoreThan(new Date())
            }
        ]);
        if (oldMutings.length === 0) return;
        // Check if the destination account is already indefinitely muted by the muter
        const existingMutingsMuterUserIds = await this.mutingsRepository.findBy({
            muteeId: dst.id,
            expiresAt: IsNull()
        }).then((mutings)=>mutings.map((muting)=>muting.muterId));
        const newMutings = new Map();
        // 重複しないようにIDを生成
        const genId = ()=>{
            let id;
            do {
                id = this.idService.gen();
            }while (newMutings.has(id))
            return id;
        };
        for (const muting of oldMutings){
            if (existingMutingsMuterUserIds.includes(muting.muterId)) continue; // skip if already muted indefinitely
            newMutings.set(genId(), {
                ...muting,
                muteeId: dst.id
            });
        }
        const arrayToInsert = Array.from(newMutings.entries()).map((entry)=>({
                ...entry[1],
                id: entry[0]
            }));
        await this.mutingsRepository.insert(arrayToInsert);
    }
    async copyRoles(src, dst) {
        // Insert new roles with the same values except userId
        // role service may have cache for roles so retrieve roles from service
        const [oldRoleAssignments, roles] = await Promise.all([
            this.roleService.getUserAssigns(src.id),
            this.roleService.getRoles()
        ]);
        if (oldRoleAssignments.length === 0) return;
        // No promise all since the only async operation is writing to the database
        for (const oldRoleAssignment of oldRoleAssignments){
            const role = roles.find((x)=>x.id === oldRoleAssignment.roleId);
            if (role == null) continue; // Very unlikely however removing role may cause this case
            if (!role.preserveAssignmentOnMoveAccount) continue;
            try {
                await this.roleService.assign(dst.id, role.id, oldRoleAssignment.expiresAt);
            } catch (e) {
                if (e instanceof RoleService.AlreadyAssignedError) continue;
                throw e;
            }
        }
    }
    /**
	 * Update lists while moving accounts.
	 *   - No removal of the old account from the lists
	 *   - Users number limit is not checked
	 *
	 * @param src ThinUser (old account)
	 * @param dst User (new account)
	 * @returns Promise<void>
	 */ async updateLists(src, dst) {
        // Return if there is no list to be updated.
        const oldMemberships = await this.userListMembershipsRepository.find({
            where: {
                userId: src.id
            }
        });
        if (oldMemberships.length === 0) return;
        const existingUserListIds = await this.userListMembershipsRepository.find({
            where: {
                userId: dst.id
            }
        }).then((memberships)=>memberships.map((membership)=>membership.userListId));
        const newMemberships = new Map();
        // 重複しないようにIDを生成
        const genId = ()=>{
            let id;
            do {
                id = this.idService.gen();
            }while (newMemberships.has(id))
            return id;
        };
        for (const membership of oldMemberships){
            if (existingUserListIds.includes(membership.userListId)) continue; // skip if dst exists in this user's list
            newMemberships.set(genId(), {
                userId: dst.id,
                userListId: membership.userListId,
                userListUserId: membership.userListUserId
            });
        }
        const arrayToInsert = Array.from(newMemberships.entries()).map((entry)=>({
                ...entry[1],
                id: entry[0]
            }));
        await this.userListMembershipsRepository.insert(arrayToInsert);
        // Have the proxy account follow the new account in the same way as UserListService.push
        if (this.userEntityService.isRemoteUser(dst)) {
            const proxy = await this.systemAccountService.fetch('proxy');
            this.queueService.createFollowJob([
                {
                    from: {
                        id: proxy.id
                    },
                    to: {
                        id: dst.id
                    }
                }
            ]);
        }
    }
    async adjustFollowingCounts(localFollowerIds, oldAccount) {
        if (localFollowerIds.length === 0) return;
        // Set the old account's following and followers counts to 0.
        await this.usersRepository.update({
            id: oldAccount.id
        }, {
            followersCount: 0,
            followingCount: 0
        });
        // Decrease following counts of local followers by 1.
        await this.usersRepository.decrement({
            id: In(localFollowerIds)
        }, 'followingCount', 1);
        // Decrease follower counts of local followees by 1.
        const oldFollowings = await this.followingsRepository.findBy({
            followerId: oldAccount.id
        });
        if (oldFollowings.length > 0) {
            await this.usersRepository.decrement({
                id: In(oldFollowings.map((following)=>following.followeeId))
            }, 'followersCount', 1);
        }
        // Update instance stats by decreasing remote followers count by the number of local followers who were following the old account.
        if (this.meta.enableStatsForFederatedInstances) {
            if (this.userEntityService.isRemoteUser(oldAccount)) {
                this.federatedInstanceService.fetchOrRegister(oldAccount.host).then(async (i)=>{
                    this.instancesRepository.decrement({
                        id: i.id
                    }, 'followersCount', localFollowerIds.length);
                    if (this.meta.enableChartsForFederatedInstances) {
                        this.instanceChart.updateFollowers(i.host, false);
                    }
                });
            }
        }
        // FIXME: expensive?
        for (const followerId of localFollowerIds){
            this.perUserFollowingChart.update({
                id: followerId,
                host: null
            }, oldAccount, false);
        }
    }
    /**
	 * dstユーザーのalsoKnownAsをfetchPersonしていき、本当にmovedToUrlをdstに指定するユーザーが存在するのかを調べる
	 *
	 * @param dst movedToUrlを指定するユーザー
	 * @param check
	 * @param instant checkがtrueであるユーザーが最初に見つかったら即座にreturnするかどうか
	 * @returns Promise<LocalUser | RemoteUser | null>
	 */ async validateAlsoKnownAs(dst, check = ()=>true, instant = false) {
        let resultUser = null;
        if (this.userEntityService.isRemoteUser(dst)) {
            if (Date.now() - (dst.lastFetchedAt?.getTime() ?? 0) > 10 * 1000) {
                await this.apPersonService.updatePerson(dst.uri);
            }
            dst = await this.apPersonService.fetchPerson(dst.uri) ?? dst;
        }
        if (!dst.alsoKnownAs || dst.alsoKnownAs.length === 0) return null;
        const dstUri = this.userEntityService.getUserUri(dst);
        for (const srcUri of dst.alsoKnownAs){
            try {
                let src = await this.apPersonService.fetchPerson(srcUri);
                if (!src) continue; // oldAccountを探してもこのサーバーに存在しない場合はフォロー関係もないということなのでスルー
                if (this.userEntityService.isRemoteUser(dst)) {
                    if (Date.now() - (src.lastFetchedAt?.getTime() ?? 0) > 10 * 1000) {
                        await this.apPersonService.updatePerson(srcUri);
                    }
                    src = await this.apPersonService.fetchPerson(srcUri) ?? src;
                }
                if (src.movedToUri === dstUri) {
                    if (await check(resultUser, src)) {
                        resultUser = src;
                    }
                    if (instant && resultUser) return resultUser;
                }
            } catch  {
            /* skip if any error happens */ }
        }
        return resultUser;
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiLocalUser === "undefined" ? Object : MiLocalUser,
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], AccountMoveService.prototype, "moveFromLocal", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiUser === "undefined" ? Object : MiUser,
        typeof MiUser === "undefined" ? Object : MiUser
    ]),
    _ts_metadata("design:returntype", Promise)
], AccountMoveService.prototype, "postMoveProcess", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof ThinUser === "undefined" ? Object : ThinUser,
        typeof ThinUser === "undefined" ? Object : ThinUser
    ]),
    _ts_metadata("design:returntype", Promise)
], AccountMoveService.prototype, "copyBlocking", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof ThinUser === "undefined" ? Object : ThinUser,
        typeof ThinUser === "undefined" ? Object : ThinUser
    ]),
    _ts_metadata("design:returntype", Promise)
], AccountMoveService.prototype, "copyMutings", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof ThinUser === "undefined" ? Object : ThinUser,
        typeof ThinUser === "undefined" ? Object : ThinUser
    ]),
    _ts_metadata("design:returntype", Promise)
], AccountMoveService.prototype, "copyRoles", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof ThinUser === "undefined" ? Object : ThinUser,
        typeof MiUser === "undefined" ? Object : MiUser
    ]),
    _ts_metadata("design:returntype", Promise)
], AccountMoveService.prototype, "updateLists", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Array,
        typeof MiUser === "undefined" ? Object : MiUser
    ]),
    _ts_metadata("design:returntype", Promise)
], AccountMoveService.prototype, "adjustFollowingCounts", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        Function,
        void 0
    ]),
    _ts_metadata("design:returntype", Promise)
], AccountMoveService.prototype, "validateAlsoKnownAs", null);
AccountMoveService = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.meta)),
    _ts_param(1, Inject(DI.usersRepository)),
    _ts_param(2, Inject(DI.followingsRepository)),
    _ts_param(3, Inject(DI.blockingsRepository)),
    _ts_param(4, Inject(DI.mutingsRepository)),
    _ts_param(5, Inject(DI.userListMembershipsRepository)),
    _ts_param(6, Inject(DI.instancesRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiMeta === "undefined" ? Object : MiMeta,
        typeof UsersRepository === "undefined" ? Object : UsersRepository,
        typeof FollowingsRepository === "undefined" ? Object : FollowingsRepository,
        typeof BlockingsRepository === "undefined" ? Object : BlockingsRepository,
        typeof MutingsRepository === "undefined" ? Object : MutingsRepository,
        typeof UserListMembershipsRepository === "undefined" ? Object : UserListMembershipsRepository,
        typeof InstancesRepository === "undefined" ? Object : InstancesRepository,
        typeof UserEntityService === "undefined" ? Object : UserEntityService,
        typeof IdService === "undefined" ? Object : IdService,
        typeof ApPersonService === "undefined" ? Object : ApPersonService,
        typeof ApRendererService === "undefined" ? Object : ApRendererService,
        typeof ApDeliverManagerService === "undefined" ? Object : ApDeliverManagerService,
        typeof GlobalEventService === "undefined" ? Object : GlobalEventService,
        typeof PerUserFollowingChart === "undefined" ? Object : PerUserFollowingChart,
        typeof FederatedInstanceService === "undefined" ? Object : FederatedInstanceService,
        typeof InstanceChart === "undefined" ? Object : InstanceChart,
        typeof RelayService === "undefined" ? Object : RelayService,
        typeof QueueService === "undefined" ? Object : QueueService,
        typeof SystemAccountService === "undefined" ? Object : SystemAccountService,
        typeof RoleService === "undefined" ? Object : RoleService,
        typeof AntennaService === "undefined" ? Object : AntennaService
    ])
], AccountMoveService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9jb3JlL0FjY291bnRNb3ZlU2VydmljZS50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0LCBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHsgSXNOdWxsLCBJbiwgTW9yZVRoYW4sIE5vdCB9IGZyb20gJ3R5cGVvcm0nO1xuXG5pbXBvcnQgeyBiaW5kVGhpcyB9IGZyb20gJ0AvZGVjb3JhdG9ycy5qcyc7XG5pbXBvcnQgeyBESSB9IGZyb20gJ0AvZGktc3ltYm9scy5qcyc7XG5pbXBvcnQgdHlwZSB7IE1pTG9jYWxVc2VyLCBNaVJlbW90ZVVzZXIsIE1pVXNlciB9IGZyb20gJ0AvbW9kZWxzL1VzZXIuanMnO1xuaW1wb3J0IHR5cGUgeyBCbG9ja2luZ3NSZXBvc2l0b3J5LCBGb2xsb3dpbmdzUmVwb3NpdG9yeSwgSW5zdGFuY2VzUmVwb3NpdG9yeSwgTWlNZXRhLCBNdXRpbmdzUmVwb3NpdG9yeSwgVXNlckxpc3RNZW1iZXJzaGlwc1JlcG9zaXRvcnksIFVzZXJzUmVwb3NpdG9yeSB9IGZyb20gJ0AvbW9kZWxzL18uanMnO1xuaW1wb3J0IHR5cGUgeyBSZWxhdGlvbnNoaXBKb2JEYXRhLCBUaGluVXNlciB9IGZyb20gJ0AvcXVldWUvdHlwZXMuanMnO1xuXG5pbXBvcnQgeyBJZFNlcnZpY2UgfSBmcm9tICdAL2NvcmUvSWRTZXJ2aWNlLmpzJztcbmltcG9ydCB7IEdsb2JhbEV2ZW50U2VydmljZSB9IGZyb20gJ0AvY29yZS9HbG9iYWxFdmVudFNlcnZpY2UuanMnO1xuaW1wb3J0IHsgUXVldWVTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL1F1ZXVlU2VydmljZS5qcyc7XG5pbXBvcnQgeyBSZWxheVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvUmVsYXlTZXJ2aWNlLmpzJztcbmltcG9ydCB7IEFwUGVyc29uU2VydmljZSB9IGZyb20gJ0AvY29yZS9hY3Rpdml0eXB1Yi9tb2RlbHMvQXBQZXJzb25TZXJ2aWNlLmpzJztcbmltcG9ydCB7IEFwRGVsaXZlck1hbmFnZXJTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL2FjdGl2aXR5cHViL0FwRGVsaXZlck1hbmFnZXJTZXJ2aWNlLmpzJztcbmltcG9ydCB7IEFwUmVuZGVyZXJTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL2FjdGl2aXR5cHViL0FwUmVuZGVyZXJTZXJ2aWNlLmpzJztcbmltcG9ydCB7IFVzZXJFbnRpdHlTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL2VudGl0aWVzL1VzZXJFbnRpdHlTZXJ2aWNlLmpzJztcbmltcG9ydCB7IEZlZGVyYXRlZEluc3RhbmNlU2VydmljZSB9IGZyb20gJ0AvY29yZS9GZWRlcmF0ZWRJbnN0YW5jZVNlcnZpY2UuanMnO1xuaW1wb3J0IEluc3RhbmNlQ2hhcnQgZnJvbSAnQC9jb3JlL2NoYXJ0L2NoYXJ0cy9pbnN0YW5jZS5qcyc7XG5pbXBvcnQgUGVyVXNlckZvbGxvd2luZ0NoYXJ0IGZyb20gJ0AvY29yZS9jaGFydC9jaGFydHMvcGVyLXVzZXItZm9sbG93aW5nLmpzJztcbmltcG9ydCB7IFN5c3RlbUFjY291bnRTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL1N5c3RlbUFjY291bnRTZXJ2aWNlLmpzJztcbmltcG9ydCB7IFJvbGVTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL1JvbGVTZXJ2aWNlLmpzJztcbmltcG9ydCB7IEFudGVubmFTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL0FudGVubmFTZXJ2aWNlLmpzJztcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGNsYXNzIEFjY291bnRNb3ZlU2VydmljZSB7XG5cdGNvbnN0cnVjdG9yKFxuXHRcdEBJbmplY3QoREkubWV0YSlcblx0XHRwcml2YXRlIG1ldGE6IE1pTWV0YSxcblxuXHRcdEBJbmplY3QoREkudXNlcnNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgdXNlcnNSZXBvc2l0b3J5OiBVc2Vyc1JlcG9zaXRvcnksXG5cblx0XHRASW5qZWN0KERJLmZvbGxvd2luZ3NSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgZm9sbG93aW5nc1JlcG9zaXRvcnk6IEZvbGxvd2luZ3NSZXBvc2l0b3J5LFxuXG5cdFx0QEluamVjdChESS5ibG9ja2luZ3NSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgYmxvY2tpbmdzUmVwb3NpdG9yeTogQmxvY2tpbmdzUmVwb3NpdG9yeSxcblxuXHRcdEBJbmplY3QoREkubXV0aW5nc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSBtdXRpbmdzUmVwb3NpdG9yeTogTXV0aW5nc1JlcG9zaXRvcnksXG5cblx0XHRASW5qZWN0KERJLnVzZXJMaXN0TWVtYmVyc2hpcHNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgdXNlckxpc3RNZW1iZXJzaGlwc1JlcG9zaXRvcnk6IFVzZXJMaXN0TWVtYmVyc2hpcHNSZXBvc2l0b3J5LFxuXG5cdFx0QEluamVjdChESS5pbnN0YW5jZXNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgaW5zdGFuY2VzUmVwb3NpdG9yeTogSW5zdGFuY2VzUmVwb3NpdG9yeSxcblxuXHRcdHByaXZhdGUgdXNlckVudGl0eVNlcnZpY2U6IFVzZXJFbnRpdHlTZXJ2aWNlLFxuXHRcdHByaXZhdGUgaWRTZXJ2aWNlOiBJZFNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBhcFBlcnNvblNlcnZpY2U6IEFwUGVyc29uU2VydmljZSxcblx0XHRwcml2YXRlIGFwUmVuZGVyZXJTZXJ2aWNlOiBBcFJlbmRlcmVyU2VydmljZSxcblx0XHRwcml2YXRlIGFwRGVsaXZlck1hbmFnZXJTZXJ2aWNlOiBBcERlbGl2ZXJNYW5hZ2VyU2VydmljZSxcblx0XHRwcml2YXRlIGdsb2JhbEV2ZW50U2VydmljZTogR2xvYmFsRXZlbnRTZXJ2aWNlLFxuXHRcdHByaXZhdGUgcGVyVXNlckZvbGxvd2luZ0NoYXJ0OiBQZXJVc2VyRm9sbG93aW5nQ2hhcnQsXG5cdFx0cHJpdmF0ZSBmZWRlcmF0ZWRJbnN0YW5jZVNlcnZpY2U6IEZlZGVyYXRlZEluc3RhbmNlU2VydmljZSxcblx0XHRwcml2YXRlIGluc3RhbmNlQ2hhcnQ6IEluc3RhbmNlQ2hhcnQsXG5cdFx0cHJpdmF0ZSByZWxheVNlcnZpY2U6IFJlbGF5U2VydmljZSxcblx0XHRwcml2YXRlIHF1ZXVlU2VydmljZTogUXVldWVTZXJ2aWNlLFxuXHRcdHByaXZhdGUgc3lzdGVtQWNjb3VudFNlcnZpY2U6IFN5c3RlbUFjY291bnRTZXJ2aWNlLFxuXHRcdHByaXZhdGUgcm9sZVNlcnZpY2U6IFJvbGVTZXJ2aWNlLFxuXHRcdHByaXZhdGUgYW50ZW5uYVNlcnZpY2U6IEFudGVubmFTZXJ2aWNlLFxuXHQpIHtcblx0fVxuXG5cdC8qKlxuXHQgKiBNb3ZlIGEgbG9jYWwgYWNjb3VudCB0byBhIG5ldyBhY2NvdW50LlxuXHQgKlxuXHQgKiBBZnRlciBkZWxpdmVyaW5nIE1vdmUgYWN0aXZpdHksIGl0cyBsb2NhbCBmb2xsb3dlcnMgdW5mb2xsb3cgdGhlIG9sZCBhY2NvdW50IGFuZCB0aGVuIGZvbGxvdyB0aGUgbmV3IG9uZS5cblx0ICovXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgbW92ZUZyb21Mb2NhbChzcmM6IE1pTG9jYWxVc2VyLCBkc3Q6IE1pTG9jYWxVc2VyIHwgTWlSZW1vdGVVc2VyKTogUHJvbWlzZTx1bmtub3duPiB7XG5cdFx0Y29uc3QgX3NyY1VyaSA9IHRoaXMudXNlckVudGl0eVNlcnZpY2UuZ2V0VXNlclVyaShzcmMpO1xuXHRcdGNvbnN0IGRzdFVyaSA9IHRoaXMudXNlckVudGl0eVNlcnZpY2UuZ2V0VXNlclVyaShkc3QpO1xuXG5cdFx0Ly8gYWRkIG1vdmVkVG9VcmkgdG8gaW5kaWNhdGUgdGhhdCB0aGUgdXNlciBoYXMgbW92ZWRcblx0XHRjb25zdCB1cGRhdGUgPSB7fSBhcyBQYXJ0aWFsPE1pTG9jYWxVc2VyPjtcblx0XHR1cGRhdGUuYWxzb0tub3duQXMgPSBzcmMuYWxzb0tub3duQXM/LmluY2x1ZGVzKGRzdFVyaSkgPyBzcmMuYWxzb0tub3duQXMgOiBzcmMuYWxzb0tub3duQXM/LmNvbmNhdChbZHN0VXJpXSkgPz8gW2RzdFVyaV07XG5cdFx0dXBkYXRlLm1vdmVkVG9VcmkgPSBkc3RVcmk7XG5cdFx0dXBkYXRlLm1vdmVkQXQgPSBuZXcgRGF0ZSgpO1xuXHRcdGF3YWl0IHRoaXMudXNlcnNSZXBvc2l0b3J5LnVwZGF0ZShzcmMuaWQsIHVwZGF0ZSk7XG5cdFx0T2JqZWN0LmFzc2lnbihzcmMsIHVwZGF0ZSk7XG5cblx0XHQvLyBVcGRhdGUgY2FjaGVcblx0XHR0aGlzLmdsb2JhbEV2ZW50U2VydmljZS5wdWJsaXNoSW50ZXJuYWxFdmVudCgnbG9jYWxVc2VyVXBkYXRlZCcsIHNyYyk7XG5cblx0XHRjb25zdCBzcmNQZXJzb24gPSBhd2FpdCB0aGlzLmFwUmVuZGVyZXJTZXJ2aWNlLnJlbmRlclBlcnNvbihzcmMpO1xuXHRcdGNvbnN0IHVwZGF0ZUFjdCA9IHRoaXMuYXBSZW5kZXJlclNlcnZpY2UuYWRkQ29udGV4dCh0aGlzLmFwUmVuZGVyZXJTZXJ2aWNlLnJlbmRlclVwZGF0ZShzcmNQZXJzb24sIHNyYykpO1xuXHRcdGF3YWl0IHRoaXMuYXBEZWxpdmVyTWFuYWdlclNlcnZpY2UuZGVsaXZlclRvRm9sbG93ZXJzKHNyYywgdXBkYXRlQWN0KTtcblx0XHR0aGlzLnJlbGF5U2VydmljZS5kZWxpdmVyVG9SZWxheXMoc3JjLCB1cGRhdGVBY3QpO1xuXG5cdFx0Ly8gRGVsaXZlciBNb3ZlIGFjdGl2aXR5IHRvIHRoZSBmb2xsb3dlcnMgb2YgdGhlIG9sZCBhY2NvdW50XG5cdFx0Y29uc3QgbW92ZUFjdCA9IHRoaXMuYXBSZW5kZXJlclNlcnZpY2UuYWRkQ29udGV4dCh0aGlzLmFwUmVuZGVyZXJTZXJ2aWNlLnJlbmRlck1vdmUoc3JjLCBkc3QpKTtcblx0XHRhd2FpdCB0aGlzLmFwRGVsaXZlck1hbmFnZXJTZXJ2aWNlLmRlbGl2ZXJUb0ZvbGxvd2VycyhzcmMsIG1vdmVBY3QpO1xuXG5cdFx0Ly8gUHVibGlzaCBtZVVwZGF0ZWQgZXZlbnRcblx0XHRjb25zdCBpT2JqID0gYXdhaXQgdGhpcy51c2VyRW50aXR5U2VydmljZS5wYWNrKHNyYy5pZCwgc3JjLCB7IHNjaGVtYTogJ01lRGV0YWlsZWQnLCBpbmNsdWRlU2VjcmV0czogdHJ1ZSB9KTtcblx0XHR0aGlzLmdsb2JhbEV2ZW50U2VydmljZS5wdWJsaXNoTWFpblN0cmVhbShzcmMuaWQsICdtZVVwZGF0ZWQnLCBpT2JqKTtcblxuXHRcdC8vIFVuZm9sbG93IGFmdGVyIDI0IGhvdXJzXG5cdFx0Y29uc3QgZm9sbG93aW5ncyA9IGF3YWl0IHRoaXMuZm9sbG93aW5nc1JlcG9zaXRvcnkuZmluZEJ5KHtcblx0XHRcdGZvbGxvd2VySWQ6IHNyYy5pZCxcblx0XHR9KTtcblx0XHR0aGlzLnF1ZXVlU2VydmljZS5jcmVhdGVEZWxheWVkVW5mb2xsb3dKb2IoZm9sbG93aW5ncy5tYXAoZm9sbG93aW5nID0+ICh7XG5cdFx0XHRmcm9tOiB7IGlkOiBzcmMuaWQgfSxcblx0XHRcdHRvOiB7IGlkOiBmb2xsb3dpbmcuZm9sbG93ZWVJZCB9LFxuXHRcdH0pKSwgcHJvY2Vzcy5lbnYuTk9ERV9FTlYgPT09ICd0ZXN0JyA/IDEwMDAwIDogMTAwMCAqIDYwICogNjAgKiAyNCk7XG5cblx0XHRhd2FpdCB0aGlzLnBvc3RNb3ZlUHJvY2VzcyhzcmMsIGRzdCk7XG5cblx0XHRyZXR1cm4gaU9iajtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgcG9zdE1vdmVQcm9jZXNzKHNyYzogTWlVc2VyLCBkc3Q6IE1pVXNlcik6IFByb21pc2U8dm9pZD4ge1xuXHRcdC8vIENvcHkgYmxvY2tpbmdzIGFuZCBtdXRpbmdzLCBhbmQgdXBkYXRlIGxpc3RzXG5cdFx0dHJ5IHtcblx0XHRcdGF3YWl0IFByb21pc2UuYWxsKFtcblx0XHRcdFx0dGhpcy5jb3B5QmxvY2tpbmcoc3JjLCBkc3QpLFxuXHRcdFx0XHR0aGlzLmNvcHlNdXRpbmdzKHNyYywgZHN0KSxcblx0XHRcdFx0dGhpcy5jb3B5Um9sZXMoc3JjLCBkc3QpLFxuXHRcdFx0XHR0aGlzLnVwZGF0ZUxpc3RzKHNyYywgZHN0KSxcblx0XHRcdFx0dGhpcy5hbnRlbm5hU2VydmljZS5vbk1vdmVBY2NvdW50KHNyYywgZHN0KSxcblx0XHRcdF0pO1xuXHRcdH0gY2F0Y2gge1xuXHRcdFx0Lyogc2tpcCBpZiBhbnkgZXJyb3IgaGFwcGVucyAqL1xuXHRcdH1cblxuXHRcdC8vIGZvbGxvdyB0aGUgbmV3IGFjY291bnRcblx0XHRjb25zdCBwcm94eSA9IGF3YWl0IHRoaXMuc3lzdGVtQWNjb3VudFNlcnZpY2UuZmV0Y2goJ3Byb3h5Jyk7XG5cdFx0Y29uc3QgZm9sbG93aW5ncyA9IGF3YWl0IHRoaXMuZm9sbG93aW5nc1JlcG9zaXRvcnkuZmluZEJ5KHtcblx0XHRcdGZvbGxvd2VlSWQ6IHNyYy5pZCxcblx0XHRcdGZvbGxvd2VySG9zdDogSXNOdWxsKCksIC8vIGZvbGxvd2VyIGlzIGxvY2FsXG5cdFx0XHRmb2xsb3dlcklkOiBOb3QocHJveHkuaWQpLFxuXHRcdH0pO1xuXHRcdGNvbnN0IGZvbGxvd0pvYnMgPSBmb2xsb3dpbmdzLm1hcChmb2xsb3dpbmcgPT4gKHtcblx0XHRcdGZyb206IHsgaWQ6IGZvbGxvd2luZy5mb2xsb3dlcklkIH0sXG5cdFx0XHR0bzogeyBpZDogZHN0LmlkIH0sXG5cdFx0fSkpIGFzIFJlbGF0aW9uc2hpcEpvYkRhdGFbXTtcblxuXHRcdC8vIERlY3JlYXNlIGZvbGxvd2luZyBjb3VudCBpbnN0ZWFkIG9mIHVuZm9sbG93aW5nLlxuXHRcdHRyeSB7XG5cdFx0XHRhd2FpdCB0aGlzLmFkanVzdEZvbGxvd2luZ0NvdW50cyhmb2xsb3dKb2JzLm1hcChqb2IgPT4gam9iLmZyb20uaWQpLCBzcmMpO1xuXHRcdH0gY2F0Y2gge1xuXHRcdFx0Lyogc2tpcCBpZiBhbnkgZXJyb3IgaGFwcGVucyAqL1xuXHRcdH1cblxuXHRcdC8vIFNob3VsZCBiZSBxdWV1ZWQgYmVjYXVzZSB0aGlzIGNhbiBjYXVzZSBhIG51bWJlciBvZiBmb2xsb3cgcGVyIG9uZSBtb3ZlLlxuXHRcdHRoaXMucXVldWVTZXJ2aWNlLmNyZWF0ZUZvbGxvd0pvYihmb2xsb3dKb2JzKTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgY29weUJsb2NraW5nKHNyYzogVGhpblVzZXIsIGRzdDogVGhpblVzZXIpOiBQcm9taXNlPHZvaWQ+IHtcblx0XHQvLyBGb2xsb3dlcnMgc2hvdWxkbid0IG92ZXJsYXAgd2l0aCBibG9ja2VycywgYnV0IHRoZSBkZXN0aW5hdGlvbiBhY2NvdW50LCBkaWZmZXJlbnQgZnJvbSB0aGUgYmxvY2tlZSAoaS5lLiwgb2xkIGFjY291bnQpLCBtYXkgaGF2ZSBmb2xsb3dlZCB0aGUgbG9jYWwgdXNlciBiZWZvcmUgbW92aW5nLlxuXHRcdC8vIFNvIGJsb2NrIHRoZSBkZXN0aW5hdGlvbiBhY2NvdW50IGhlcmUuXG5cdFx0Y29uc3Qgc3JjQmxvY2tpbmdzID0gYXdhaXQgdGhpcy5ibG9ja2luZ3NSZXBvc2l0b3J5LmZpbmRCeSh7IGJsb2NrZWVJZDogc3JjLmlkIH0pO1xuXHRcdGNvbnN0IGRzdEJsb2NraW5ncyA9IGF3YWl0IHRoaXMuYmxvY2tpbmdzUmVwb3NpdG9yeS5maW5kQnkoeyBibG9ja2VlSWQ6IGRzdC5pZCB9KTtcblx0XHRjb25zdCBibG9ja2VySWRzID0gZHN0QmxvY2tpbmdzLm1hcChibG9ja2luZyA9PiBibG9ja2luZy5ibG9ja2VySWQpO1xuXHRcdC8vIHJlYmxvY2sgdGhlIGRlc3RpbmF0aW9uIGFjY291bnRcblx0XHRjb25zdCBibG9ja0pvYnM6IFJlbGF0aW9uc2hpcEpvYkRhdGFbXSA9IFtdO1xuXHRcdGZvciAoY29uc3QgYmxvY2tpbmcgb2Ygc3JjQmxvY2tpbmdzKSB7XG5cdFx0XHRpZiAoYmxvY2tlcklkcy5pbmNsdWRlcyhibG9ja2luZy5ibG9ja2VySWQpKSBjb250aW51ZTsgLy8gc2tpcCBpZiBhbHJlYWR5IGJsb2NrZWRcblx0XHRcdGJsb2NrSm9icy5wdXNoKHsgZnJvbTogeyBpZDogYmxvY2tpbmcuYmxvY2tlcklkIH0sIHRvOiB7IGlkOiBkc3QuaWQgfSB9KTtcblx0XHR9XG5cdFx0Ly8gbm8gbmVlZCB0byB1bmJsb2NrIHRoZSBvbGQgYWNjb3VudCBiZWNhdXNlIGl0IG1heSBiZSBzdGlsbCBmdW5jdGlvbmFsXG5cdFx0dGhpcy5xdWV1ZVNlcnZpY2UuY3JlYXRlQmxvY2tKb2IoYmxvY2tKb2JzKTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgY29weU11dGluZ3Moc3JjOiBUaGluVXNlciwgZHN0OiBUaGluVXNlcik6IFByb21pc2U8dm9pZD4ge1xuXHRcdC8vIEluc2VydCBuZXcgbXV0aW5ncyB3aXRoIHRoZSBzYW1lIHZhbHVlcyBleGNlcHQgbXV0ZWVcblx0XHRjb25zdCBvbGRNdXRpbmdzID0gYXdhaXQgdGhpcy5tdXRpbmdzUmVwb3NpdG9yeS5maW5kQnkoW1xuXHRcdFx0eyBtdXRlZUlkOiBzcmMuaWQsIGV4cGlyZXNBdDogSXNOdWxsKCkgfSxcblx0XHRcdHsgbXV0ZWVJZDogc3JjLmlkLCBleHBpcmVzQXQ6IE1vcmVUaGFuKG5ldyBEYXRlKCkpIH0sXG5cdFx0XSk7XG5cdFx0aWYgKG9sZE11dGluZ3MubGVuZ3RoID09PSAwKSByZXR1cm47XG5cblx0XHQvLyBDaGVjayBpZiB0aGUgZGVzdGluYXRpb24gYWNjb3VudCBpcyBhbHJlYWR5IGluZGVmaW5pdGVseSBtdXRlZCBieSB0aGUgbXV0ZXJcblx0XHRjb25zdCBleGlzdGluZ011dGluZ3NNdXRlclVzZXJJZHMgPSBhd2FpdCB0aGlzLm11dGluZ3NSZXBvc2l0b3J5LmZpbmRCeShcblx0XHRcdHsgbXV0ZWVJZDogZHN0LmlkLCBleHBpcmVzQXQ6IElzTnVsbCgpIH0sXG5cdFx0KS50aGVuKG11dGluZ3MgPT4gbXV0aW5ncy5tYXAobXV0aW5nID0+IG11dGluZy5tdXRlcklkKSk7XG5cblx0XHRjb25zdCBuZXdNdXRpbmdzOiBNYXA8c3RyaW5nLCB7IG11dGVySWQ6IHN0cmluZzsgbXV0ZWVJZDogc3RyaW5nOyBleHBpcmVzQXQ6IERhdGUgfCBudWxsOyB9PiA9IG5ldyBNYXAoKTtcblxuXHRcdC8vIOmHjeikh+OBl+OBquOBhOOCiOOBhuOBq0lE44KS55Sf5oiQXG5cdFx0Y29uc3QgZ2VuSWQgPSAoKTogc3RyaW5nID0+IHtcblx0XHRcdGxldCBpZDogc3RyaW5nO1xuXHRcdFx0ZG8ge1xuXHRcdFx0XHRpZCA9IHRoaXMuaWRTZXJ2aWNlLmdlbigpO1xuXHRcdFx0fSB3aGlsZSAobmV3TXV0aW5ncy5oYXMoaWQpKTtcblx0XHRcdHJldHVybiBpZDtcblx0XHR9O1xuXHRcdGZvciAoY29uc3QgbXV0aW5nIG9mIG9sZE11dGluZ3MpIHtcblx0XHRcdGlmIChleGlzdGluZ011dGluZ3NNdXRlclVzZXJJZHMuaW5jbHVkZXMobXV0aW5nLm11dGVySWQpKSBjb250aW51ZTsgLy8gc2tpcCBpZiBhbHJlYWR5IG11dGVkIGluZGVmaW5pdGVseVxuXHRcdFx0bmV3TXV0aW5ncy5zZXQoZ2VuSWQoKSwge1xuXHRcdFx0XHQuLi5tdXRpbmcsXG5cdFx0XHRcdG11dGVlSWQ6IGRzdC5pZCxcblx0XHRcdH0pO1xuXHRcdH1cblxuXHRcdGNvbnN0IGFycmF5VG9JbnNlcnQgPSBBcnJheS5mcm9tKG5ld011dGluZ3MuZW50cmllcygpKS5tYXAoZW50cnkgPT4gKHsgLi4uZW50cnlbMV0sIGlkOiBlbnRyeVswXSB9KSk7XG5cdFx0YXdhaXQgdGhpcy5tdXRpbmdzUmVwb3NpdG9yeS5pbnNlcnQoYXJyYXlUb0luc2VydCk7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIGNvcHlSb2xlcyhzcmM6IFRoaW5Vc2VyLCBkc3Q6IFRoaW5Vc2VyKTogUHJvbWlzZTx2b2lkPiB7XG5cdFx0Ly8gSW5zZXJ0IG5ldyByb2xlcyB3aXRoIHRoZSBzYW1lIHZhbHVlcyBleGNlcHQgdXNlcklkXG5cdFx0Ly8gcm9sZSBzZXJ2aWNlIG1heSBoYXZlIGNhY2hlIGZvciByb2xlcyBzbyByZXRyaWV2ZSByb2xlcyBmcm9tIHNlcnZpY2Vcblx0XHRjb25zdCBbb2xkUm9sZUFzc2lnbm1lbnRzLCByb2xlc10gPSBhd2FpdCBQcm9taXNlLmFsbChbXG5cdFx0XHR0aGlzLnJvbGVTZXJ2aWNlLmdldFVzZXJBc3NpZ25zKHNyYy5pZCksXG5cdFx0XHR0aGlzLnJvbGVTZXJ2aWNlLmdldFJvbGVzKCksXG5cdFx0XSk7XG5cblx0XHRpZiAob2xkUm9sZUFzc2lnbm1lbnRzLmxlbmd0aCA9PT0gMCkgcmV0dXJuO1xuXG5cdFx0Ly8gTm8gcHJvbWlzZSBhbGwgc2luY2UgdGhlIG9ubHkgYXN5bmMgb3BlcmF0aW9uIGlzIHdyaXRpbmcgdG8gdGhlIGRhdGFiYXNlXG5cdFx0Zm9yIChjb25zdCBvbGRSb2xlQXNzaWdubWVudCBvZiBvbGRSb2xlQXNzaWdubWVudHMpIHtcblx0XHRcdGNvbnN0IHJvbGUgPSByb2xlcy5maW5kKHggPT4geC5pZCA9PT0gb2xkUm9sZUFzc2lnbm1lbnQucm9sZUlkKTtcblx0XHRcdGlmIChyb2xlID09IG51bGwpIGNvbnRpbnVlOyAvLyBWZXJ5IHVubGlrZWx5IGhvd2V2ZXIgcmVtb3Zpbmcgcm9sZSBtYXkgY2F1c2UgdGhpcyBjYXNlXG5cdFx0XHRpZiAoIXJvbGUucHJlc2VydmVBc3NpZ25tZW50T25Nb3ZlQWNjb3VudCkgY29udGludWU7XG5cblx0XHRcdHRyeSB7XG5cdFx0XHRcdGF3YWl0IHRoaXMucm9sZVNlcnZpY2UuYXNzaWduKGRzdC5pZCwgcm9sZS5pZCwgb2xkUm9sZUFzc2lnbm1lbnQuZXhwaXJlc0F0KTtcblx0XHRcdH0gY2F0Y2ggKGUpIHtcblx0XHRcdFx0aWYgKGUgaW5zdGFuY2VvZiBSb2xlU2VydmljZS5BbHJlYWR5QXNzaWduZWRFcnJvcikgY29udGludWU7XG5cdFx0XHRcdHRocm93IGU7XG5cdFx0XHR9XG5cdFx0fVxuXHR9XG5cblx0LyoqXG5cdCAqIFVwZGF0ZSBsaXN0cyB3aGlsZSBtb3ZpbmcgYWNjb3VudHMuXG5cdCAqICAgLSBObyByZW1vdmFsIG9mIHRoZSBvbGQgYWNjb3VudCBmcm9tIHRoZSBsaXN0c1xuXHQgKiAgIC0gVXNlcnMgbnVtYmVyIGxpbWl0IGlzIG5vdCBjaGVja2VkXG5cdCAqXG5cdCAqIEBwYXJhbSBzcmMgVGhpblVzZXIgKG9sZCBhY2NvdW50KVxuXHQgKiBAcGFyYW0gZHN0IFVzZXIgKG5ldyBhY2NvdW50KVxuXHQgKiBAcmV0dXJucyBQcm9taXNlPHZvaWQ+XG5cdCAqL1xuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIHVwZGF0ZUxpc3RzKHNyYzogVGhpblVzZXIsIGRzdDogTWlVc2VyKTogUHJvbWlzZTx2b2lkPiB7XG5cdFx0Ly8gUmV0dXJuIGlmIHRoZXJlIGlzIG5vIGxpc3QgdG8gYmUgdXBkYXRlZC5cblx0XHRjb25zdCBvbGRNZW1iZXJzaGlwcyA9IGF3YWl0IHRoaXMudXNlckxpc3RNZW1iZXJzaGlwc1JlcG9zaXRvcnkuZmluZCh7XG5cdFx0XHR3aGVyZToge1xuXHRcdFx0XHR1c2VySWQ6IHNyYy5pZCxcblx0XHRcdH0sXG5cdFx0fSk7XG5cdFx0aWYgKG9sZE1lbWJlcnNoaXBzLmxlbmd0aCA9PT0gMCkgcmV0dXJuO1xuXG5cdFx0Y29uc3QgZXhpc3RpbmdVc2VyTGlzdElkcyA9IGF3YWl0IHRoaXMudXNlckxpc3RNZW1iZXJzaGlwc1JlcG9zaXRvcnkuZmluZCh7XG5cdFx0XHR3aGVyZToge1xuXHRcdFx0XHR1c2VySWQ6IGRzdC5pZCxcblx0XHRcdH0sXG5cdFx0fSkudGhlbihtZW1iZXJzaGlwcyA9PiBtZW1iZXJzaGlwcy5tYXAobWVtYmVyc2hpcCA9PiBtZW1iZXJzaGlwLnVzZXJMaXN0SWQpKTtcblxuXHRcdGNvbnN0IG5ld01lbWJlcnNoaXBzOiBNYXA8c3RyaW5nLCB7IHVzZXJJZDogc3RyaW5nOyB1c2VyTGlzdElkOiBzdHJpbmc7IHVzZXJMaXN0VXNlcklkOiBzdHJpbmc7IH0+ID0gbmV3IE1hcCgpO1xuXG5cdFx0Ly8g6YeN6KSH44GX44Gq44GE44KI44GG44GrSUTjgpLnlJ/miJBcblx0XHRjb25zdCBnZW5JZCA9ICgpOiBzdHJpbmcgPT4ge1xuXHRcdFx0bGV0IGlkOiBzdHJpbmc7XG5cdFx0XHRkbyB7XG5cdFx0XHRcdGlkID0gdGhpcy5pZFNlcnZpY2UuZ2VuKCk7XG5cdFx0XHR9IHdoaWxlIChuZXdNZW1iZXJzaGlwcy5oYXMoaWQpKTtcblx0XHRcdHJldHVybiBpZDtcblx0XHR9O1xuXHRcdGZvciAoY29uc3QgbWVtYmVyc2hpcCBvZiBvbGRNZW1iZXJzaGlwcykge1xuXHRcdFx0aWYgKGV4aXN0aW5nVXNlckxpc3RJZHMuaW5jbHVkZXMobWVtYmVyc2hpcC51c2VyTGlzdElkKSkgY29udGludWU7IC8vIHNraXAgaWYgZHN0IGV4aXN0cyBpbiB0aGlzIHVzZXIncyBsaXN0XG5cdFx0XHRuZXdNZW1iZXJzaGlwcy5zZXQoZ2VuSWQoKSwge1xuXHRcdFx0XHR1c2VySWQ6IGRzdC5pZCxcblx0XHRcdFx0dXNlckxpc3RJZDogbWVtYmVyc2hpcC51c2VyTGlzdElkLFxuXHRcdFx0XHR1c2VyTGlzdFVzZXJJZDogbWVtYmVyc2hpcC51c2VyTGlzdFVzZXJJZCxcblx0XHRcdH0pO1xuXHRcdH1cblxuXHRcdGNvbnN0IGFycmF5VG9JbnNlcnQgPSBBcnJheS5mcm9tKG5ld01lbWJlcnNoaXBzLmVudHJpZXMoKSkubWFwKGVudHJ5ID0+ICh7IC4uLmVudHJ5WzFdLCBpZDogZW50cnlbMF0gfSkpO1xuXHRcdGF3YWl0IHRoaXMudXNlckxpc3RNZW1iZXJzaGlwc1JlcG9zaXRvcnkuaW5zZXJ0KGFycmF5VG9JbnNlcnQpO1xuXG5cdFx0Ly8gSGF2ZSB0aGUgcHJveHkgYWNjb3VudCBmb2xsb3cgdGhlIG5ldyBhY2NvdW50IGluIHRoZSBzYW1lIHdheSBhcyBVc2VyTGlzdFNlcnZpY2UucHVzaFxuXHRcdGlmICh0aGlzLnVzZXJFbnRpdHlTZXJ2aWNlLmlzUmVtb3RlVXNlcihkc3QpKSB7XG5cdFx0XHRjb25zdCBwcm94eSA9IGF3YWl0IHRoaXMuc3lzdGVtQWNjb3VudFNlcnZpY2UuZmV0Y2goJ3Byb3h5Jyk7XG5cdFx0XHR0aGlzLnF1ZXVlU2VydmljZS5jcmVhdGVGb2xsb3dKb2IoW3sgZnJvbTogeyBpZDogcHJveHkuaWQgfSwgdG86IHsgaWQ6IGRzdC5pZCB9IH1dKTtcblx0XHR9XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHJpdmF0ZSBhc3luYyBhZGp1c3RGb2xsb3dpbmdDb3VudHMobG9jYWxGb2xsb3dlcklkczogc3RyaW5nW10sIG9sZEFjY291bnQ6IE1pVXNlcik6IFByb21pc2U8dm9pZD4ge1xuXHRcdGlmIChsb2NhbEZvbGxvd2VySWRzLmxlbmd0aCA9PT0gMCkgcmV0dXJuO1xuXG5cdFx0Ly8gU2V0IHRoZSBvbGQgYWNjb3VudCdzIGZvbGxvd2luZyBhbmQgZm9sbG93ZXJzIGNvdW50cyB0byAwLlxuXHRcdGF3YWl0IHRoaXMudXNlcnNSZXBvc2l0b3J5LnVwZGF0ZSh7IGlkOiBvbGRBY2NvdW50LmlkIH0sIHsgZm9sbG93ZXJzQ291bnQ6IDAsIGZvbGxvd2luZ0NvdW50OiAwIH0pO1xuXG5cdFx0Ly8gRGVjcmVhc2UgZm9sbG93aW5nIGNvdW50cyBvZiBsb2NhbCBmb2xsb3dlcnMgYnkgMS5cblx0XHRhd2FpdCB0aGlzLnVzZXJzUmVwb3NpdG9yeS5kZWNyZW1lbnQoeyBpZDogSW4obG9jYWxGb2xsb3dlcklkcykgfSwgJ2ZvbGxvd2luZ0NvdW50JywgMSk7XG5cblx0XHQvLyBEZWNyZWFzZSBmb2xsb3dlciBjb3VudHMgb2YgbG9jYWwgZm9sbG93ZWVzIGJ5IDEuXG5cdFx0Y29uc3Qgb2xkRm9sbG93aW5ncyA9IGF3YWl0IHRoaXMuZm9sbG93aW5nc1JlcG9zaXRvcnkuZmluZEJ5KHsgZm9sbG93ZXJJZDogb2xkQWNjb3VudC5pZCB9KTtcblx0XHRpZiAob2xkRm9sbG93aW5ncy5sZW5ndGggPiAwKSB7XG5cdFx0XHRhd2FpdCB0aGlzLnVzZXJzUmVwb3NpdG9yeS5kZWNyZW1lbnQoeyBpZDogSW4ob2xkRm9sbG93aW5ncy5tYXAoZm9sbG93aW5nID0+IGZvbGxvd2luZy5mb2xsb3dlZUlkKSkgfSwgJ2ZvbGxvd2Vyc0NvdW50JywgMSk7XG5cdFx0fVxuXG5cdFx0Ly8gVXBkYXRlIGluc3RhbmNlIHN0YXRzIGJ5IGRlY3JlYXNpbmcgcmVtb3RlIGZvbGxvd2VycyBjb3VudCBieSB0aGUgbnVtYmVyIG9mIGxvY2FsIGZvbGxvd2VycyB3aG8gd2VyZSBmb2xsb3dpbmcgdGhlIG9sZCBhY2NvdW50LlxuXHRcdGlmICh0aGlzLm1ldGEuZW5hYmxlU3RhdHNGb3JGZWRlcmF0ZWRJbnN0YW5jZXMpIHtcblx0XHRcdGlmICh0aGlzLnVzZXJFbnRpdHlTZXJ2aWNlLmlzUmVtb3RlVXNlcihvbGRBY2NvdW50KSkge1xuXHRcdFx0XHR0aGlzLmZlZGVyYXRlZEluc3RhbmNlU2VydmljZS5mZXRjaE9yUmVnaXN0ZXIob2xkQWNjb3VudC5ob3N0KS50aGVuKGFzeW5jIGkgPT4ge1xuXHRcdFx0XHRcdHRoaXMuaW5zdGFuY2VzUmVwb3NpdG9yeS5kZWNyZW1lbnQoeyBpZDogaS5pZCB9LCAnZm9sbG93ZXJzQ291bnQnLCBsb2NhbEZvbGxvd2VySWRzLmxlbmd0aCk7XG5cdFx0XHRcdFx0aWYgKHRoaXMubWV0YS5lbmFibGVDaGFydHNGb3JGZWRlcmF0ZWRJbnN0YW5jZXMpIHtcblx0XHRcdFx0XHRcdHRoaXMuaW5zdGFuY2VDaGFydC51cGRhdGVGb2xsb3dlcnMoaS5ob3N0LCBmYWxzZSk7XG5cdFx0XHRcdFx0fVxuXHRcdFx0XHR9KTtcblx0XHRcdH1cblx0XHR9XG5cblx0XHQvLyBGSVhNRTogZXhwZW5zaXZlP1xuXHRcdGZvciAoY29uc3QgZm9sbG93ZXJJZCBvZiBsb2NhbEZvbGxvd2VySWRzKSB7XG5cdFx0XHR0aGlzLnBlclVzZXJGb2xsb3dpbmdDaGFydC51cGRhdGUoeyBpZDogZm9sbG93ZXJJZCwgaG9zdDogbnVsbCB9LCBvbGRBY2NvdW50LCBmYWxzZSk7XG5cdFx0fVxuXHR9XG5cblx0LyoqXG5cdCAqIGRzdOODpuODvOOCtuODvOOBrmFsc29Lbm93bkFz44KSZmV0Y2hQZXJzb27jgZfjgabjgYTjgY3jgIHmnKzlvZPjgattb3ZlZFRvVXJs44KSZHN044Gr5oyH5a6a44GZ44KL44Om44O844K244O844GM5a2Y5Zyo44GZ44KL44Gu44GL44KS6Kq/44G544KLXG5cdCAqXG5cdCAqIEBwYXJhbSBkc3QgbW92ZWRUb1VybOOCkuaMh+WumuOBmeOCi+ODpuODvOOCtuODvFxuXHQgKiBAcGFyYW0gY2hlY2tcblx0ICogQHBhcmFtIGluc3RhbnQgY2hlY2vjgYx0cnVl44Gn44GC44KL44Om44O844K244O844GM5pyA5Yid44Gr6KaL44Gk44GL44Gj44Gf44KJ5Y2z5bqn44GrcmV0dXJu44GZ44KL44GL44Gp44GG44GLXG5cdCAqIEByZXR1cm5zIFByb21pc2U8TG9jYWxVc2VyIHwgUmVtb3RlVXNlciB8IG51bGw+XG5cdCAqL1xuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIHZhbGlkYXRlQWxzb0tub3duQXMoXG5cdFx0ZHN0OiBNaUxvY2FsVXNlciB8IE1pUmVtb3RlVXNlcixcblx0XHRjaGVjazogKG9sZFVzZXI6IE1pTG9jYWxVc2VyIHwgTWlSZW1vdGVVc2VyIHwgbnVsbCwgbmV3VXNlcjogTWlMb2NhbFVzZXIgfCBNaVJlbW90ZVVzZXIpID0+IGJvb2xlYW4gfCBQcm9taXNlPGJvb2xlYW4+ID0gKCkgPT4gdHJ1ZSxcblx0XHRpbnN0YW50ID0gZmFsc2UsXG5cdCk6IFByb21pc2U8TWlMb2NhbFVzZXIgfCBNaVJlbW90ZVVzZXIgfCBudWxsPiB7XG5cdFx0bGV0IHJlc3VsdFVzZXI6IE1pTG9jYWxVc2VyIHwgTWlSZW1vdGVVc2VyIHwgbnVsbCA9IG51bGw7XG5cblx0XHRpZiAodGhpcy51c2VyRW50aXR5U2VydmljZS5pc1JlbW90ZVVzZXIoZHN0KSkge1xuXHRcdFx0aWYgKERhdGUubm93KCkgLSAoZHN0Lmxhc3RGZXRjaGVkQXQ/LmdldFRpbWUoKSA/PyAwKSA+IDEwICogMTAwMCkge1xuXHRcdFx0XHRhd2FpdCB0aGlzLmFwUGVyc29uU2VydmljZS51cGRhdGVQZXJzb24oZHN0LnVyaSk7XG5cdFx0XHR9XG5cdFx0XHRkc3QgPSBhd2FpdCB0aGlzLmFwUGVyc29uU2VydmljZS5mZXRjaFBlcnNvbihkc3QudXJpKSA/PyBkc3Q7XG5cdFx0fVxuXG5cdFx0aWYgKCFkc3QuYWxzb0tub3duQXMgfHwgZHN0LmFsc29Lbm93bkFzLmxlbmd0aCA9PT0gMCkgcmV0dXJuIG51bGw7XG5cblx0XHRjb25zdCBkc3RVcmkgPSB0aGlzLnVzZXJFbnRpdHlTZXJ2aWNlLmdldFVzZXJVcmkoZHN0KTtcblxuXHRcdGZvciAoY29uc3Qgc3JjVXJpIG9mIGRzdC5hbHNvS25vd25Bcykge1xuXHRcdFx0dHJ5IHtcblx0XHRcdFx0bGV0IHNyYyA9IGF3YWl0IHRoaXMuYXBQZXJzb25TZXJ2aWNlLmZldGNoUGVyc29uKHNyY1VyaSk7XG5cdFx0XHRcdGlmICghc3JjKSBjb250aW51ZTsgLy8gb2xkQWNjb3VudOOCkuaOouOBl+OBpuOCguOBk+OBruOCteODvOODkOODvOOBq+WtmOWcqOOBl+OBquOBhOWgtOWQiOOBr+ODleOCqeODreODvOmWouS/guOCguOBquOBhOOBqOOBhOOBhuOBk+OBqOOBquOBruOBp+OCueODq+ODvFxuXG5cdFx0XHRcdGlmICh0aGlzLnVzZXJFbnRpdHlTZXJ2aWNlLmlzUmVtb3RlVXNlcihkc3QpKSB7XG5cdFx0XHRcdFx0aWYgKERhdGUubm93KCkgLSAoc3JjLmxhc3RGZXRjaGVkQXQ/LmdldFRpbWUoKSA/PyAwKSA+IDEwICogMTAwMCkge1xuXHRcdFx0XHRcdFx0YXdhaXQgdGhpcy5hcFBlcnNvblNlcnZpY2UudXBkYXRlUGVyc29uKHNyY1VyaSk7XG5cdFx0XHRcdFx0fVxuXG5cdFx0XHRcdFx0c3JjID0gYXdhaXQgdGhpcy5hcFBlcnNvblNlcnZpY2UuZmV0Y2hQZXJzb24oc3JjVXJpKSA/PyBzcmM7XG5cdFx0XHRcdH1cblxuXHRcdFx0XHRpZiAoc3JjLm1vdmVkVG9VcmkgPT09IGRzdFVyaSkge1xuXHRcdFx0XHRcdGlmIChhd2FpdCBjaGVjayhyZXN1bHRVc2VyLCBzcmMpKSB7XG5cdFx0XHRcdFx0XHRyZXN1bHRVc2VyID0gc3JjO1xuXHRcdFx0XHRcdH1cblx0XHRcdFx0XHRpZiAoaW5zdGFudCAmJiByZXN1bHRVc2VyKSByZXR1cm4gcmVzdWx0VXNlcjtcblx0XHRcdFx0fVxuXHRcdFx0fSBjYXRjaCB7XG5cdFx0XHRcdC8qIHNraXAgaWYgYW55IGVycm9yIGhhcHBlbnMgKi9cblx0XHRcdH1cblx0XHR9XG5cblx0XHRyZXR1cm4gcmVzdWx0VXNlcjtcblx0fVxufVxuIl0sIm5hbWVzIjpbIkluamVjdCIsIkluamVjdGFibGUiLCJJc051bGwiLCJJbiIsIk1vcmVUaGFuIiwiTm90IiwiYmluZFRoaXMiLCJESSIsIklkU2VydmljZSIsIkdsb2JhbEV2ZW50U2VydmljZSIsIlF1ZXVlU2VydmljZSIsIlJlbGF5U2VydmljZSIsIkFwUGVyc29uU2VydmljZSIsIkFwRGVsaXZlck1hbmFnZXJTZXJ2aWNlIiwiQXBSZW5kZXJlclNlcnZpY2UiLCJVc2VyRW50aXR5U2VydmljZSIsIkZlZGVyYXRlZEluc3RhbmNlU2VydmljZSIsIkluc3RhbmNlQ2hhcnQiLCJQZXJVc2VyRm9sbG93aW5nQ2hhcnQiLCJTeXN0ZW1BY2NvdW50U2VydmljZSIsIlJvbGVTZXJ2aWNlIiwiQW50ZW5uYVNlcnZpY2UiLCJBY2NvdW50TW92ZVNlcnZpY2UiLCJtZXRhIiwidXNlcnNSZXBvc2l0b3J5IiwiZm9sbG93aW5nc1JlcG9zaXRvcnkiLCJibG9ja2luZ3NSZXBvc2l0b3J5IiwibXV0aW5nc1JlcG9zaXRvcnkiLCJ1c2VyTGlzdE1lbWJlcnNoaXBzUmVwb3NpdG9yeSIsImluc3RhbmNlc1JlcG9zaXRvcnkiLCJ1c2VyRW50aXR5U2VydmljZSIsImlkU2VydmljZSIsImFwUGVyc29uU2VydmljZSIsImFwUmVuZGVyZXJTZXJ2aWNlIiwiYXBEZWxpdmVyTWFuYWdlclNlcnZpY2UiLCJnbG9iYWxFdmVudFNlcnZpY2UiLCJwZXJVc2VyRm9sbG93aW5nQ2hhcnQiLCJmZWRlcmF0ZWRJbnN0YW5jZVNlcnZpY2UiLCJpbnN0YW5jZUNoYXJ0IiwicmVsYXlTZXJ2aWNlIiwicXVldWVTZXJ2aWNlIiwic3lzdGVtQWNjb3VudFNlcnZpY2UiLCJyb2xlU2VydmljZSIsImFudGVubmFTZXJ2aWNlIiwibW92ZUZyb21Mb2NhbCIsInNyYyIsImRzdCIsIl9zcmNVcmkiLCJnZXRVc2VyVXJpIiwiZHN0VXJpIiwidXBkYXRlIiwiYWxzb0tub3duQXMiLCJpbmNsdWRlcyIsImNvbmNhdCIsIm1vdmVkVG9VcmkiLCJtb3ZlZEF0IiwiRGF0ZSIsImlkIiwiT2JqZWN0IiwiYXNzaWduIiwicHVibGlzaEludGVybmFsRXZlbnQiLCJzcmNQZXJzb24iLCJyZW5kZXJQZXJzb24iLCJ1cGRhdGVBY3QiLCJhZGRDb250ZXh0IiwicmVuZGVyVXBkYXRlIiwiZGVsaXZlclRvRm9sbG93ZXJzIiwiZGVsaXZlclRvUmVsYXlzIiwibW92ZUFjdCIsInJlbmRlck1vdmUiLCJpT2JqIiwicGFjayIsInNjaGVtYSIsImluY2x1ZGVTZWNyZXRzIiwicHVibGlzaE1haW5TdHJlYW0iLCJmb2xsb3dpbmdzIiwiZmluZEJ5IiwiZm9sbG93ZXJJZCIsImNyZWF0ZURlbGF5ZWRVbmZvbGxvd0pvYiIsIm1hcCIsImZvbGxvd2luZyIsImZyb20iLCJ0byIsImZvbGxvd2VlSWQiLCJwcm9jZXNzIiwiZW52IiwiTk9ERV9FTlYiLCJwb3N0TW92ZVByb2Nlc3MiLCJQcm9taXNlIiwiYWxsIiwiY29weUJsb2NraW5nIiwiY29weU11dGluZ3MiLCJjb3B5Um9sZXMiLCJ1cGRhdGVMaXN0cyIsIm9uTW92ZUFjY291bnQiLCJwcm94eSIsImZldGNoIiwiZm9sbG93ZXJIb3N0IiwiZm9sbG93Sm9icyIsImFkanVzdEZvbGxvd2luZ0NvdW50cyIsImpvYiIsImNyZWF0ZUZvbGxvd0pvYiIsInNyY0Jsb2NraW5ncyIsImJsb2NrZWVJZCIsImRzdEJsb2NraW5ncyIsImJsb2NrZXJJZHMiLCJibG9ja2luZyIsImJsb2NrZXJJZCIsImJsb2NrSm9icyIsInB1c2giLCJjcmVhdGVCbG9ja0pvYiIsIm9sZE11dGluZ3MiLCJtdXRlZUlkIiwiZXhwaXJlc0F0IiwibGVuZ3RoIiwiZXhpc3RpbmdNdXRpbmdzTXV0ZXJVc2VySWRzIiwidGhlbiIsIm11dGluZ3MiLCJtdXRpbmciLCJtdXRlcklkIiwibmV3TXV0aW5ncyIsIk1hcCIsImdlbklkIiwiZ2VuIiwiaGFzIiwic2V0IiwiYXJyYXlUb0luc2VydCIsIkFycmF5IiwiZW50cmllcyIsImVudHJ5IiwiaW5zZXJ0Iiwib2xkUm9sZUFzc2lnbm1lbnRzIiwicm9sZXMiLCJnZXRVc2VyQXNzaWducyIsImdldFJvbGVzIiwib2xkUm9sZUFzc2lnbm1lbnQiLCJyb2xlIiwiZmluZCIsIngiLCJyb2xlSWQiLCJwcmVzZXJ2ZUFzc2lnbm1lbnRPbk1vdmVBY2NvdW50IiwiZSIsIkFscmVhZHlBc3NpZ25lZEVycm9yIiwib2xkTWVtYmVyc2hpcHMiLCJ3aGVyZSIsInVzZXJJZCIsImV4aXN0aW5nVXNlckxpc3RJZHMiLCJtZW1iZXJzaGlwcyIsIm1lbWJlcnNoaXAiLCJ1c2VyTGlzdElkIiwibmV3TWVtYmVyc2hpcHMiLCJ1c2VyTGlzdFVzZXJJZCIsImlzUmVtb3RlVXNlciIsImxvY2FsRm9sbG93ZXJJZHMiLCJvbGRBY2NvdW50IiwiZm9sbG93ZXJzQ291bnQiLCJmb2xsb3dpbmdDb3VudCIsImRlY3JlbWVudCIsIm9sZEZvbGxvd2luZ3MiLCJlbmFibGVTdGF0c0ZvckZlZGVyYXRlZEluc3RhbmNlcyIsImZldGNoT3JSZWdpc3RlciIsImhvc3QiLCJpIiwiZW5hYmxlQ2hhcnRzRm9yRmVkZXJhdGVkSW5zdGFuY2VzIiwidXBkYXRlRm9sbG93ZXJzIiwidmFsaWRhdGVBbHNvS25vd25BcyIsImNoZWNrIiwiaW5zdGFudCIsInJlc3VsdFVzZXIiLCJub3ciLCJsYXN0RmV0Y2hlZEF0IiwiZ2V0VGltZSIsInVwZGF0ZVBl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