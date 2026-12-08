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
import { Brackets, IsNull } from "typeorm";
import { IdentifiableError } from "../misc/identifiable-error.js";
import { QueueService } from "./QueueService.js";
import PerUserFollowingChart from "./chart/charts/per-user-following.js";
import { GlobalEventService } from "./GlobalEventService.js";
import { IdService } from "./IdService.js";
import { isDuplicateKeyValueError } from "../misc/is-duplicate-key-value-error.js";
import InstanceChart from "./chart/charts/instance.js";
import { FederatedInstanceService } from "./FederatedInstanceService.js";
import { UserWebhookService } from "./UserWebhookService.js";
import { NotificationService } from "./NotificationService.js";
import { DI } from "../di-symbols.js";
import { UserEntityService } from "./entities/UserEntityService.js";
import { ApRendererService } from "./activitypub/ApRendererService.js";
import { bindThis } from "../decorators.js";
import { CacheService } from "./CacheService.js";
import { AccountMoveService } from "./AccountMoveService.js";
import { UtilityService } from "./UtilityService.js";
import Logger from "../logger.js";
const logger = new Logger('following/create');
export class UserFollowingService {
    moduleRef;
    config;
    meta;
    usersRepository;
    userProfilesRepository;
    followingsRepository;
    followRequestsRepository;
    instancesRepository;
    cacheService;
    utilityService;
    userEntityService;
    idService;
    queueService;
    globalEventService;
    notificationService;
    federatedInstanceService;
    webhookService;
    apRendererService;
    accountMoveService;
    perUserFollowingChart;
    instanceChart;
    userBlockingService;
    constructor(moduleRef, config, meta, usersRepository, userProfilesRepository, followingsRepository, followRequestsRepository, instancesRepository, cacheService, utilityService, userEntityService, idService, queueService, globalEventService, notificationService, federatedInstanceService, webhookService, apRendererService, accountMoveService, perUserFollowingChart, instanceChart){
        this.moduleRef = moduleRef;
        this.config = config;
        this.meta = meta;
        this.usersRepository = usersRepository;
        this.userProfilesRepository = userProfilesRepository;
        this.followingsRepository = followingsRepository;
        this.followRequestsRepository = followRequestsRepository;
        this.instancesRepository = instancesRepository;
        this.cacheService = cacheService;
        this.utilityService = utilityService;
        this.userEntityService = userEntityService;
        this.idService = idService;
        this.queueService = queueService;
        this.globalEventService = globalEventService;
        this.notificationService = notificationService;
        this.federatedInstanceService = federatedInstanceService;
        this.webhookService = webhookService;
        this.apRendererService = apRendererService;
        this.accountMoveService = accountMoveService;
        this.perUserFollowingChart = perUserFollowingChart;
        this.instanceChart = instanceChart;
    }
    onModuleInit() {
        this.userBlockingService = this.moduleRef.get('UserBlockingService');
    }
    async deliverAccept(follower, followee, requestId) {
        const content = this.apRendererService.addContext(this.apRendererService.renderAccept(this.apRendererService.renderFollow(follower, followee, requestId), followee));
        this.queueService.deliver(followee, content, follower.inbox, false);
    }
    async follow(_follower, _followee, { requestId, silent = false, withReplies } = {}) {
        /**
		 * 必ず最新のユーザー情報を取得する
		 */ const [follower, followee] = await Promise.all([
            this.usersRepository.findOneByOrFail({
                id: _follower.id
            }),
            this.usersRepository.findOneByOrFail({
                id: _followee.id
            })
        ]);
        if (this.userEntityService.isRemoteUser(follower) && this.userEntityService.isRemoteUser(followee)) {
            // What?
            throw new Error('Remote user cannot follow remote user.');
        }
        // check blocking
        const [blocking, blocked] = await Promise.all([
            this.userBlockingService.checkBlocked(follower.id, followee.id),
            this.userBlockingService.checkBlocked(followee.id, follower.id)
        ]);
        if (this.userEntityService.isRemoteUser(follower) && this.userEntityService.isLocalUser(followee) && blocked) {
            // リモートフォローを受けてブロックしていた場合は、エラーにするのではなくRejectを送り返しておしまい。
            const content = this.apRendererService.addContext(this.apRendererService.renderReject(this.apRendererService.renderFollow(follower, followee, requestId), followee));
            this.queueService.deliver(followee, content, follower.inbox, false);
            return;
        } else if (this.userEntityService.isRemoteUser(follower) && this.userEntityService.isLocalUser(followee) && blocking) {
            // リモートフォローを受けてブロックされているはずの場合だったら、ブロック解除しておく。
            await this.userBlockingService.unblock(follower, followee);
        } else {
            // それ以外は単純に例外
            if (blocking) throw new IdentifiableError('710e8fb0-b8c3-4922-be49-d5d93d8e6a6e', 'blocking');
            if (blocked) throw new IdentifiableError('3338392a-f764-498d-8855-db939dcf8c48', 'blocked');
        }
        if (await this.followingsRepository.exists({
            where: {
                followerId: follower.id,
                followeeId: followee.id
            }
        })) {
            // すでにフォロー関係が存在している場合
            if (this.userEntityService.isRemoteUser(follower) && this.userEntityService.isLocalUser(followee)) {
                // リモート → ローカル: acceptを送り返しておしまい
                this.deliverAccept(follower, followee, requestId);
                return;
            }
            if (this.userEntityService.isLocalUser(follower)) {
                // ローカル → リモート/ローカル: 例外
                throw new IdentifiableError('ec3f65c0-a9d1-47d9-8791-b2e7b9dcdced', 'already following');
            }
        }
        const followeeProfile = await this.userProfilesRepository.findOneByOrFail({
            userId: followee.id
        });
        // フォロー対象が鍵アカウントである or
        // フォロワーがBotであり、フォロー対象がBotからのフォローに慎重である or
        // フォロワーがローカルユーザーであり、フォロー対象がリモートユーザーである or
        // フォロワーがローカルユーザーであり、フォロー対象がサイレンスされているサーバーである
        // 上記のいずれかに当てはまる場合はすぐフォローせずにフォローリクエストを発行しておく
        if (followee.isLocked || followeeProfile.carefulBot && follower.isBot || this.userEntityService.isLocalUser(follower) && this.userEntityService.isRemoteUser(followee) && process.env.FORCE_FOLLOW_REMOTE_USER_FOR_TESTING !== 'true' || this.userEntityService.isLocalUser(followee) && this.userEntityService.isRemoteUser(follower) && this.utilityService.isSilencedHost(this.meta.silencedHosts, follower.host)) {
            let autoAccept = false;
            // 鍵アカウントであっても、既にフォローされていた場合はスルー
            const isFollowing = await this.followingsRepository.exists({
                where: {
                    followerId: follower.id,
                    followeeId: followee.id
                }
            });
            if (isFollowing) {
                autoAccept = true;
            }
            // フォローしているユーザーは自動承認オプション
            if (!autoAccept && this.userEntityService.isLocalUser(followee) && followeeProfile.autoAcceptFollowed) {
                const isFollowed = await this.followingsRepository.exists({
                    where: {
                        followerId: followee.id,
                        followeeId: follower.id
                    }
                });
                if (isFollowed) autoAccept = true;
            }
            // Automatically accept if the follower is an account who has moved and the locked followee had accepted the old account.
            if (followee.isLocked && !autoAccept) {
                autoAccept = !!await this.accountMoveService.validateAlsoKnownAs(follower, (oldSrc, newSrc)=>this.followingsRepository.exists({
                        where: {
                            followeeId: followee.id,
                            followerId: newSrc.id
                        }
                    }), true);
            }
            if (!autoAccept) {
                await this.createFollowRequest(follower, followee, requestId, withReplies);
                return;
            }
        }
        await this.insertFollowingDoc(followee, follower, silent, withReplies);
        if (this.userEntityService.isRemoteUser(follower) && this.userEntityService.isLocalUser(followee)) {
            this.deliverAccept(follower, followee, requestId);
        }
    }
    async insertFollowingDoc(followee, follower, silent = false, withReplies) {
        if (follower.id === followee.id) return;
        let alreadyFollowed = false;
        await this.followingsRepository.insert({
            id: this.idService.gen(),
            followerId: follower.id,
            followeeId: followee.id,
            withReplies: withReplies,
            // 非正規化
            followerHost: follower.host,
            followerInbox: this.userEntityService.isRemoteUser(follower) ? follower.inbox : null,
            followerSharedInbox: this.userEntityService.isRemoteUser(follower) ? follower.sharedInbox : null,
            followeeHost: followee.host,
            followeeInbox: this.userEntityService.isRemoteUser(followee) ? followee.inbox : null,
            followeeSharedInbox: this.userEntityService.isRemoteUser(followee) ? followee.sharedInbox : null
        }).catch((err)=>{
            if (isDuplicateKeyValueError(err) && this.userEntityService.isRemoteUser(follower) && this.userEntityService.isLocalUser(followee)) {
                logger.info(`Insert duplicated ignore. ${follower.id} => ${followee.id}`);
                alreadyFollowed = true;
            } else {
                throw err;
            }
        });
        this.cacheService.userFollowingsCache.refresh(follower.id);
        const requestExist = await this.followRequestsRepository.exists({
            where: {
                followeeId: followee.id,
                followerId: follower.id
            }
        });
        if (requestExist) {
            await this.followRequestsRepository.delete({
                followeeId: followee.id,
                followerId: follower.id
            });
        }
        if (alreadyFollowed) return;
        // 通知を作成
        if (follower.host === null) {
            const profile = await this.cacheService.userProfileCache.fetch(followee.id);
            this.notificationService.createNotification(follower.id, 'followRequestAccepted', {
                message: profile.followedMessage
            }, followee.id);
        }
        this.globalEventService.publishInternalEvent('follow', {
            followerId: follower.id,
            followeeId: followee.id
        });
        const [followeeUser, followerUser] = await Promise.all([
            this.usersRepository.findOneByOrFail({
                id: followee.id
            }),
            this.usersRepository.findOneByOrFail({
                id: follower.id
            })
        ]);
        // Neither followee nor follower has moved.
        if (!followeeUser.movedToUri && !followerUser.movedToUri) {
            //#region Increment counts
            await Promise.all([
                this.usersRepository.increment({
                    id: follower.id
                }, 'followingCount', 1),
                this.usersRepository.increment({
                    id: followee.id
                }, 'followersCount', 1)
            ]);
            //#endregion
            //#region Update instance stats
            if (this.meta.enableStatsForFederatedInstances) {
                if (this.userEntityService.isRemoteUser(follower) && this.userEntityService.isLocalUser(followee)) {
                    this.federatedInstanceService.fetchOrRegister(follower.host).then(async (i)=>{
                        this.instancesRepository.increment({
                            id: i.id
                        }, 'followingCount', 1);
                        if (this.meta.enableChartsForFederatedInstances) {
                            this.instanceChart.updateFollowing(i.host, true);
                        }
                    });
                } else if (this.userEntityService.isLocalUser(follower) && this.userEntityService.isRemoteUser(followee)) {
                    this.federatedInstanceService.fetchOrRegister(followee.host).then(async (i)=>{
                        this.instancesRepository.increment({
                            id: i.id
                        }, 'followersCount', 1);
                        if (this.meta.enableChartsForFederatedInstances) {
                            this.instanceChart.updateFollowers(i.host, true);
                        }
                    });
                }
            }
            //#endregion
            this.perUserFollowingChart.update(follower, followee, true);
        }
        if (this.userEntityService.isLocalUser(follower) && !silent) {
            // Publish follow event
            this.userEntityService.pack(followee.id, follower, {
                schema: 'UserDetailedNotMe'
            }).then(async (packed)=>{
                this.globalEventService.publishMainStream(follower.id, 'follow', packed);
                this.webhookService.enqueueUserWebhook(follower.id, 'follow', {
                    user: packed
                });
            });
        }
        // Publish followed event
        if (this.userEntityService.isLocalUser(followee)) {
            this.userEntityService.pack(follower.id, followee).then(async (packed)=>{
                this.globalEventService.publishMainStream(followee.id, 'followed', packed);
                this.webhookService.enqueueUserWebhook(followee.id, 'followed', {
                    user: packed
                });
            });
            // 通知を作成
            this.notificationService.createNotification(followee.id, 'follow', {}, follower.id);
        }
    }
    async unfollow(follower, followee, silent = false) {
        const following = await this.followingsRepository.findOne({
            relations: {
                follower: true,
                followee: true
            },
            where: {
                followerId: follower.id,
                followeeId: followee.id
            }
        });
        if (following === null || !following.follower || !following.followee) {
            logger.warn('フォロー解除がリクエストされましたがフォローしていませんでした');
            return;
        }
        await this.followingsRepository.delete(following.id);
        this.cacheService.userFollowingsCache.refresh(follower.id);
        this.decrementFollowing(following.follower, following.followee);
        if (!silent && this.userEntityService.isLocalUser(follower)) {
            // Publish unfollow event
            this.userEntityService.pack(followee.id, follower, {
                schema: 'UserDetailedNotMe'
            }).then(async (packed)=>{
                this.globalEventService.publishMainStream(follower.id, 'unfollow', packed);
                this.webhookService.enqueueUserWebhook(follower.id, 'unfollow', {
                    user: packed
                });
            });
        }
        if (this.userEntityService.isLocalUser(follower) && this.userEntityService.isRemoteUser(followee)) {
            const content = this.apRendererService.addContext(this.apRendererService.renderUndo(this.apRendererService.renderFollow(follower, followee), follower));
            this.queueService.deliver(follower, content, followee.inbox, false);
        }
        if (this.userEntityService.isLocalUser(followee) && this.userEntityService.isRemoteUser(follower)) {
            // local user has null host
            const content = this.apRendererService.addContext(this.apRendererService.renderReject(this.apRendererService.renderFollow(follower, followee), followee));
            this.queueService.deliver(followee, content, follower.inbox, false);
        }
    }
    async decrementFollowing(follower, followee) {
        this.globalEventService.publishInternalEvent('unfollow', {
            followerId: follower.id,
            followeeId: followee.id
        });
        // Neither followee nor follower has moved.
        if (!follower.movedToUri && !followee.movedToUri) {
            //#region Decrement following / followers counts
            await Promise.all([
                this.usersRepository.decrement({
                    id: follower.id
                }, 'followingCount', 1),
                this.usersRepository.decrement({
                    id: followee.id
                }, 'followersCount', 1)
            ]);
            //#endregion
            //#region Update instance stats
            if (this.meta.enableStatsForFederatedInstances) {
                if (this.userEntityService.isRemoteUser(follower) && this.userEntityService.isLocalUser(followee)) {
                    this.federatedInstanceService.fetchOrRegister(follower.host).then(async (i)=>{
                        this.instancesRepository.decrement({
                            id: i.id
                        }, 'followingCount', 1);
                        if (this.meta.enableChartsForFederatedInstances) {
                            this.instanceChart.updateFollowing(i.host, false);
                        }
                    });
                } else if (this.userEntityService.isLocalUser(follower) && this.userEntityService.isRemoteUser(followee)) {
                    this.federatedInstanceService.fetchOrRegister(followee.host).then(async (i)=>{
                        this.instancesRepository.decrement({
                            id: i.id
                        }, 'followersCount', 1);
                        if (this.meta.enableChartsForFederatedInstances) {
                            this.instanceChart.updateFollowers(i.host, false);
                        }
                    });
                }
            }
            //#endregion
            this.perUserFollowingChart.update(follower, followee, false);
        } else {
            // Adjust following/followers counts
            for (const user of [
                follower,
                followee
            ]){
                if (user.movedToUri) continue; // No need to update if the user has already moved.
                const nonMovedFollowees = await this.followingsRepository.count({
                    relations: {
                        followee: true
                    },
                    where: {
                        followerId: user.id,
                        followee: {
                            movedToUri: IsNull()
                        }
                    }
                });
                const nonMovedFollowers = await this.followingsRepository.count({
                    relations: {
                        follower: true
                    },
                    where: {
                        followeeId: user.id,
                        follower: {
                            movedToUri: IsNull()
                        }
                    }
                });
                await this.usersRepository.update({
                    id: user.id
                }, {
                    followingCount: nonMovedFollowees,
                    followersCount: nonMovedFollowers
                });
            }
        // TODO: adjust charts
        }
    }
    async createFollowRequest(follower, followee, requestId, withReplies) {
        if (follower.id === followee.id) return;
        // check blocking
        const [blocking, blocked] = await Promise.all([
            this.userBlockingService.checkBlocked(follower.id, followee.id),
            this.userBlockingService.checkBlocked(followee.id, follower.id)
        ]);
        if (blocking) throw new Error('blocking');
        if (blocked) throw new Error('blocked');
        // Remove old follow requests before creating a new one.
        await this.followRequestsRepository.delete({
            followeeId: followee.id,
            followerId: follower.id
        });
        const followRequest = await this.followRequestsRepository.insertOne({
            id: this.idService.gen(),
            followerId: follower.id,
            followeeId: followee.id,
            requestId,
            withReplies,
            // 非正規化
            followerHost: follower.host,
            followerInbox: this.userEntityService.isRemoteUser(follower) ? follower.inbox : undefined,
            followerSharedInbox: this.userEntityService.isRemoteUser(follower) ? follower.sharedInbox : undefined,
            followeeHost: followee.host,
            followeeInbox: this.userEntityService.isRemoteUser(followee) ? followee.inbox : undefined,
            followeeSharedInbox: this.userEntityService.isRemoteUser(followee) ? followee.sharedInbox : undefined
        });
        // Publish receiveRequest event
        if (this.userEntityService.isLocalUser(followee)) {
            this.userEntityService.pack(follower.id, followee).then((packed)=>this.globalEventService.publishMainStream(followee.id, 'receiveFollowRequest', packed));
            this.userEntityService.pack(followee.id, followee, {
                schema: 'MeDetailed'
            }).then((packed)=>this.globalEventService.publishMainStream(followee.id, 'meUpdated', packed));
            // 通知を作成
            this.notificationService.createNotification(followee.id, 'receiveFollowRequest', {}, follower.id);
        }
        if (this.userEntityService.isLocalUser(follower) && this.userEntityService.isRemoteUser(followee)) {
            const content = this.apRendererService.addContext(this.apRendererService.renderFollow(follower, followee, requestId ?? `${this.config.url}/follows/${followRequest.id}`));
            this.queueService.deliver(follower, content, followee.inbox, false);
        }
    }
    async cancelFollowRequest(followee, follower) {
        if (this.userEntityService.isRemoteUser(followee)) {
            const content = this.apRendererService.addContext(this.apRendererService.renderUndo(this.apRendererService.renderFollow(follower, followee), follower));
            if (this.userEntityService.isLocalUser(follower)) {
                this.queueService.deliver(follower, content, followee.inbox, false);
            }
        }
        const requestExist = await this.followRequestsRepository.exists({
            where: {
                followeeId: followee.id,
                followerId: follower.id
            }
        });
        if (!requestExist) {
            throw new IdentifiableError('17447091-ce07-46dd-b331-c1fd4f15b1e7', 'request not found');
        }
        await this.followRequestsRepository.delete({
            followeeId: followee.id,
            followerId: follower.id
        });
        this.userEntityService.pack(followee.id, followee, {
            schema: 'MeDetailed'
        }).then((packed)=>this.globalEventService.publishMainStream(followee.id, 'meUpdated', packed));
    }
    async acceptFollowRequest(followee, follower) {
        const request = await this.followRequestsRepository.findOneBy({
            followeeId: followee.id,
            followerId: follower.id
        });
        if (request == null) {
            throw new IdentifiableError('8884c2dd-5795-4ac9-b27e-6a01d38190f9', 'No follow request.');
        }
        await this.insertFollowingDoc(followee, follower, false, request.withReplies);
        if (this.userEntityService.isRemoteUser(follower) && this.userEntityService.isLocalUser(followee)) {
            this.deliverAccept(follower, followee, request.requestId ?? undefined);
        }
        this.userEntityService.pack(followee.id, followee, {
            schema: 'MeDetailed'
        }).then((packed)=>this.globalEventService.publishMainStream(followee.id, 'meUpdated', packed));
    }
    async acceptAllFollowRequests(user) {
        const requests = await this.followRequestsRepository.findBy({
            followeeId: user.id
        });
        for (const request of requests){
            const follower = await this.usersRepository.findOneByOrFail({
                id: request.followerId
            });
            this.acceptFollowRequest(user, follower);
        }
    }
    /**
	 * API following/request/reject
	 */ async rejectFollowRequest(user, follower) {
        if (this.userEntityService.isRemoteUser(follower)) {
            this.deliverReject(user, follower);
        }
        await this.removeFollowRequest(user, follower);
        if (this.userEntityService.isLocalUser(follower)) {
            this.publishUnfollow(user, follower);
        }
    }
    /**
	 * API following/reject
	 */ async rejectFollow(user, follower) {
        if (this.userEntityService.isRemoteUser(follower)) {
            this.deliverReject(user, follower);
        }
        await this.removeFollow(user, follower);
        if (this.userEntityService.isLocalUser(follower)) {
            this.publishUnfollow(user, follower);
        }
    }
    /**
	 * AP Reject/Follow
	 */ async remoteReject(actor, follower) {
        await this.removeFollowRequest(actor, follower);
        await this.removeFollow(actor, follower);
        this.publishUnfollow(actor, follower);
    }
    /**
	 * Remove follow request record
	 */ async removeFollowRequest(followee, follower) {
        const request = await this.followRequestsRepository.findOneBy({
            followeeId: followee.id,
            followerId: follower.id
        });
        if (!request) return;
        await this.followRequestsRepository.delete(request.id);
    }
    /**
	 * Remove follow record
	 */ async removeFollow(followee, follower) {
        const following = await this.followingsRepository.findOne({
            relations: {
                followee: true,
                follower: true
            },
            where: {
                followeeId: followee.id,
                followerId: follower.id
            }
        });
        if (!following || !following.followee || !following.follower) return;
        await this.followingsRepository.delete(following.id);
        this.decrementFollowing(following.follower, following.followee);
    }
    /**
	 * Deliver Reject to remote
	 */ async deliverReject(followee, follower) {
        const request = await this.followRequestsRepository.findOneBy({
            followeeId: followee.id,
            followerId: follower.id
        });
        const content = this.apRendererService.addContext(this.apRendererService.renderReject(this.apRendererService.renderFollow(follower, followee, request?.requestId ?? undefined), followee));
        this.queueService.deliver(followee, content, follower.inbox, false);
    }
    /**
	 * Publish unfollow to local
	 */ async publishUnfollow(followee, follower) {
        const packedFollowee = await this.userEntityService.pack(followee.id, follower, {
            schema: 'UserDetailedNotMe'
        });
        this.globalEventService.publishMainStream(follower.id, 'unfollow', packedFollowee);
        this.webhookService.enqueueUserWebhook(follower.id, 'unfollow', {
            user: packedFollowee
        });
    }
    getFollowees(userId) {
        return this.followingsRepository.createQueryBuilder('following').select('following.followeeId').where('following.followerId = :followerId', {
            followerId: userId
        }).getMany();
    }
    isFollowing(followerId, followeeId) {
        return this.followingsRepository.exists({
            where: {
                followerId,
                followeeId
            }
        });
    }
    async isMutual(aUserId, bUserId) {
        const count = await this.followingsRepository.createQueryBuilder('following').where(new Brackets((qb)=>{
            qb.where('following.followerId = :aUserId', {
                aUserId
            }).andWhere('following.followeeId = :bUserId', {
                bUserId
            });
        })).orWhere(new Brackets((qb)=>{
            qb.where('following.followerId = :bUserId', {
                bUserId
            }).andWhere('following.followeeId = :aUserId', {
                aUserId
            });
        })).getCount();
        return count === 2;
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiRemoteUser === "undefined" ? Object : MiRemoteUser,
        typeof MiPartialLocalUser === "undefined" ? Object : MiPartialLocalUser,
        String
    ]),
    _ts_metadata("design:returntype", Promise)
], UserFollowingService.prototype, "deliverAccept", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof ThinUser === "undefined" ? Object : ThinUser,
        typeof ThinUser === "undefined" ? Object : ThinUser,
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], UserFollowingService.prototype, "follow", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        Object,
        void 0,
        Boolean
    ]),
    _ts_metadata("design:returntype", Promise)
], UserFollowingService.prototype, "insertFollowingDoc", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        Object,
        void 0
    ]),
    _ts_metadata("design:returntype", Promise)
], UserFollowingService.prototype, "unfollow", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiUser === "undefined" ? Object : MiUser,
        typeof MiUser === "undefined" ? Object : MiUser
    ]),
    _ts_metadata("design:returntype", Promise)
], UserFollowingService.prototype, "decrementFollowing", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        Object,
        String,
        Boolean
    ]),
    _ts_metadata("design:returntype", Promise)
], UserFollowingService.prototype, "createFollowRequest", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], UserFollowingService.prototype, "cancelFollowRequest", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        typeof MiUser === "undefined" ? Object : MiUser
    ]),
    _ts_metadata("design:returntype", Promise)
], UserFollowingService.prototype, "acceptFollowRequest", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], UserFollowingService.prototype, "acceptAllFollowRequests", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof Local === "undefined" ? Object : Local,
        typeof Both === "undefined" ? Object : Both
    ]),
    _ts_metadata("design:returntype", Promise)
], UserFollowingService.prototype, "rejectFollowRequest", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof Local === "undefined" ? Object : Local,
        typeof Both === "undefined" ? Object : Both
    ]),
    _ts_metadata("design:returntype", Promise)
], UserFollowingService.prototype, "rejectFollow", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof Remote === "undefined" ? Object : Remote,
        typeof Local === "undefined" ? Object : Local
    ]),
    _ts_metadata("design:returntype", Promise)
], UserFollowingService.prototype, "remoteReject", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof Both === "undefined" ? Object : Both,
        typeof Both === "undefined" ? Object : Both
    ]),
    _ts_metadata("design:returntype", Promise)
], UserFollowingService.prototype, "removeFollowRequest", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof Both === "undefined" ? Object : Both,
        typeof Both === "undefined" ? Object : Both
    ]),
    _ts_metadata("design:returntype", Promise)
], UserFollowingService.prototype, "removeFollow", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof Local === "undefined" ? Object : Local,
        typeof Remote === "undefined" ? Object : Remote
    ]),
    _ts_metadata("design:returntype", Promise)
], UserFollowingService.prototype, "deliverReject", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof Both === "undefined" ? Object : Both,
        typeof Local === "undefined" ? Object : Local
    ]),
    _ts_metadata("design:returntype", Promise)
], UserFollowingService.prototype, "publishUnfollow", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object
    ]),
    _ts_metadata("design:returntype", void 0)
], UserFollowingService.prototype, "getFollowees", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        Object
    ]),
    _ts_metadata("design:returntype", void 0)
], UserFollowingService.prototype, "isFollowing", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], UserFollowingService.prototype, "isMutual", null);
UserFollowingService = _ts_decorate([
    Injectable(),
    _ts_param(1, Inject(DI.config)),
    _ts_param(2, Inject(DI.meta)),
    _ts_param(3, Inject(DI.usersRepository)),
    _ts_param(4, Inject(DI.userProfilesRepository)),
    _ts_param(5, Inject(DI.followingsRepository)),
    _ts_param(6, Inject(DI.followRequestsRepository)),
    _ts_param(7, Inject(DI.instancesRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof ModuleRef === "undefined" ? Object : ModuleRef,
        typeof Config === "undefined" ? Object : Config,
        typeof MiMeta === "undefined" ? Object : MiMeta,
        typeof UsersRepository === "undefined" ? Object : UsersRepository,
        typeof UserProfilesRepository === "undefined" ? Object : UserProfilesRepository,
        typeof FollowingsRepository === "undefined" ? Object : FollowingsRepository,
        typeof FollowRequestsRepository === "undefined" ? Object : FollowRequestsRepository,
        typeof InstancesRepository === "undefined" ? Object : InstancesRepository,
        typeof CacheService === "undefined" ? Object : CacheService,
        typeof UtilityService === "undefined" ? Object : UtilityService,
        typeof UserEntityService === "undefined" ? Object : UserEntityService,
        typeof IdService === "undefined" ? Object : IdService,
        typeof QueueService === "undefined" ? Object : QueueService,
        typeof GlobalEventService === "undefined" ? Object : GlobalEventService,
        typeof NotificationService === "undefined" ? Object : NotificationService,
        typeof FederatedInstanceService === "undefined" ? Object : FederatedInstanceService,
        typeof UserWebhookService === "undefined" ? Object : UserWebhookService,
        typeof ApRendererService === "undefined" ? Object : ApRendererService,
        typeof AccountMoveService === "undefined" ? Object : AccountMoveService,
        typeof PerUserFollowingChart === "undefined" ? Object : PerUserFollowingChart,
        typeof InstanceChart === "undefined" ? Object : InstanceChart
    ])
], UserFollowingService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9jb3JlL1VzZXJGb2xsb3dpbmdTZXJ2aWNlLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBJbmplY3QsIEluamVjdGFibGUsIE9uTW9kdWxlSW5pdCB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB7IE1vZHVsZVJlZiB9IGZyb20gJ0BuZXN0anMvY29yZSc7XG5pbXBvcnQgeyBCcmFja2V0cywgSXNOdWxsIH0gZnJvbSAndHlwZW9ybSc7XG5pbXBvcnQgdHlwZSB7IE1pTG9jYWxVc2VyLCBNaVBhcnRpYWxMb2NhbFVzZXIsIE1pUGFydGlhbFJlbW90ZVVzZXIsIE1pUmVtb3RlVXNlciwgTWlVc2VyIH0gZnJvbSAnQC9tb2RlbHMvVXNlci5qcyc7XG5pbXBvcnQgeyBJZGVudGlmaWFibGVFcnJvciB9IGZyb20gJ0AvbWlzYy9pZGVudGlmaWFibGUtZXJyb3IuanMnO1xuaW1wb3J0IHsgUXVldWVTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL1F1ZXVlU2VydmljZS5qcyc7XG5pbXBvcnQgUGVyVXNlckZvbGxvd2luZ0NoYXJ0IGZyb20gJ0AvY29yZS9jaGFydC9jaGFydHMvcGVyLXVzZXItZm9sbG93aW5nLmpzJztcbmltcG9ydCB7IEdsb2JhbEV2ZW50U2VydmljZSB9IGZyb20gJ0AvY29yZS9HbG9iYWxFdmVudFNlcnZpY2UuanMnO1xuaW1wb3J0IHsgSWRTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL0lkU2VydmljZS5qcyc7XG5pbXBvcnQgeyBpc0R1cGxpY2F0ZUtleVZhbHVlRXJyb3IgfSBmcm9tICdAL21pc2MvaXMtZHVwbGljYXRlLWtleS12YWx1ZS1lcnJvci5qcyc7XG5pbXBvcnQgSW5zdGFuY2VDaGFydCBmcm9tICdAL2NvcmUvY2hhcnQvY2hhcnRzL2luc3RhbmNlLmpzJztcbmltcG9ydCB7IEZlZGVyYXRlZEluc3RhbmNlU2VydmljZSB9IGZyb20gJ0AvY29yZS9GZWRlcmF0ZWRJbnN0YW5jZVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgVXNlcldlYmhvb2tTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL1VzZXJXZWJob29rU2VydmljZS5qcyc7XG5pbXBvcnQgeyBOb3RpZmljYXRpb25TZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL05vdGlmaWNhdGlvblNlcnZpY2UuanMnO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuaW1wb3J0IHR5cGUgeyBGb2xsb3dpbmdzUmVwb3NpdG9yeSwgRm9sbG93UmVxdWVzdHNSZXBvc2l0b3J5LCBJbnN0YW5jZXNSZXBvc2l0b3J5LCBNaU1ldGEsIFVzZXJQcm9maWxlc1JlcG9zaXRvcnksIFVzZXJzUmVwb3NpdG9yeSB9IGZyb20gJ0AvbW9kZWxzL18uanMnO1xuaW1wb3J0IHsgVXNlckVudGl0eVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvZW50aXRpZXMvVXNlckVudGl0eVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgQXBSZW5kZXJlclNlcnZpY2UgfSBmcm9tICdAL2NvcmUvYWN0aXZpdHlwdWIvQXBSZW5kZXJlclNlcnZpY2UuanMnO1xuaW1wb3J0IHsgYmluZFRoaXMgfSBmcm9tICdAL2RlY29yYXRvcnMuanMnO1xuaW1wb3J0IHsgVXNlckJsb2NraW5nU2VydmljZSB9IGZyb20gJ0AvY29yZS9Vc2VyQmxvY2tpbmdTZXJ2aWNlLmpzJztcbmltcG9ydCB7IENhY2hlU2VydmljZSB9IGZyb20gJ0AvY29yZS9DYWNoZVNlcnZpY2UuanMnO1xuaW1wb3J0IHR5cGUgeyBDb25maWcgfSBmcm9tICdAL2NvbmZpZy5qcyc7XG5pbXBvcnQgeyBBY2NvdW50TW92ZVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvQWNjb3VudE1vdmVTZXJ2aWNlLmpzJztcbmltcG9ydCB7IFV0aWxpdHlTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL1V0aWxpdHlTZXJ2aWNlLmpzJztcbmltcG9ydCB0eXBlIHsgVGhpblVzZXIgfSBmcm9tICdAL3F1ZXVlL3R5cGVzLmpzJztcbmltcG9ydCBMb2dnZXIgZnJvbSAnLi4vbG9nZ2VyLmpzJztcblxuY29uc3QgbG9nZ2VyID0gbmV3IExvZ2dlcignZm9sbG93aW5nL2NyZWF0ZScpO1xuXG50eXBlIExvY2FsID0gTWlMb2NhbFVzZXIgfCB7XG5cdGlkOiBNaUxvY2FsVXNlclsnaWQnXTtcblx0aG9zdDogTWlMb2NhbFVzZXJbJ2hvc3QnXTtcblx0dXJpOiBNaUxvY2FsVXNlclsndXJpJ11cbn07XG50eXBlIFJlbW90ZSA9IE1pUmVtb3RlVXNlciB8IHtcblx0aWQ6IE1pUmVtb3RlVXNlclsnaWQnXTtcblx0aG9zdDogTWlSZW1vdGVVc2VyWydob3N0J107XG5cdHVyaTogTWlSZW1vdGVVc2VyWyd1cmknXTtcblx0aW5ib3g6IE1pUmVtb3RlVXNlclsnaW5ib3gnXTtcbn07XG50eXBlIEJvdGggPSBMb2NhbCB8IFJlbW90ZTtcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGNsYXNzIFVzZXJGb2xsb3dpbmdTZXJ2aWNlIGltcGxlbWVudHMgT25Nb2R1bGVJbml0IHtcblx0cHJpdmF0ZSB1c2VyQmxvY2tpbmdTZXJ2aWNlOiBVc2VyQmxvY2tpbmdTZXJ2aWNlO1xuXG5cdGNvbnN0cnVjdG9yKFxuXHRcdHByaXZhdGUgbW9kdWxlUmVmOiBNb2R1bGVSZWYsXG5cblx0XHRASW5qZWN0KERJLmNvbmZpZylcblx0XHRwcml2YXRlIGNvbmZpZzogQ29uZmlnLFxuXG5cdFx0QEluamVjdChESS5tZXRhKVxuXHRcdHByaXZhdGUgbWV0YTogTWlNZXRhLFxuXG5cdFx0QEluamVjdChESS51c2Vyc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSB1c2Vyc1JlcG9zaXRvcnk6IFVzZXJzUmVwb3NpdG9yeSxcblxuXHRcdEBJbmplY3QoREkudXNlclByb2ZpbGVzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIHVzZXJQcm9maWxlc1JlcG9zaXRvcnk6IFVzZXJQcm9maWxlc1JlcG9zaXRvcnksXG5cblx0XHRASW5qZWN0KERJLmZvbGxvd2luZ3NSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgZm9sbG93aW5nc1JlcG9zaXRvcnk6IEZvbGxvd2luZ3NSZXBvc2l0b3J5LFxuXG5cdFx0QEluamVjdChESS5mb2xsb3dSZXF1ZXN0c1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSBmb2xsb3dSZXF1ZXN0c1JlcG9zaXRvcnk6IEZvbGxvd1JlcXVlc3RzUmVwb3NpdG9yeSxcblxuXHRcdEBJbmplY3QoREkuaW5zdGFuY2VzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIGluc3RhbmNlc1JlcG9zaXRvcnk6IEluc3RhbmNlc1JlcG9zaXRvcnksXG5cblx0XHRwcml2YXRlIGNhY2hlU2VydmljZTogQ2FjaGVTZXJ2aWNlLFxuXHRcdHByaXZhdGUgdXRpbGl0eVNlcnZpY2U6IFV0aWxpdHlTZXJ2aWNlLFxuXHRcdHByaXZhdGUgdXNlckVudGl0eVNlcnZpY2U6IFVzZXJFbnRpdHlTZXJ2aWNlLFxuXHRcdHByaXZhdGUgaWRTZXJ2aWNlOiBJZFNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBxdWV1ZVNlcnZpY2U6IFF1ZXVlU2VydmljZSxcblx0XHRwcml2YXRlIGdsb2JhbEV2ZW50U2VydmljZTogR2xvYmFsRXZlbnRTZXJ2aWNlLFxuXHRcdHByaXZhdGUgbm90aWZpY2F0aW9uU2VydmljZTogTm90aWZpY2F0aW9uU2VydmljZSxcblx0XHRwcml2YXRlIGZlZGVyYXRlZEluc3RhbmNlU2VydmljZTogRmVkZXJhdGVkSW5zdGFuY2VTZXJ2aWNlLFxuXHRcdHByaXZhdGUgd2ViaG9va1NlcnZpY2U6IFVzZXJXZWJob29rU2VydmljZSxcblx0XHRwcml2YXRlIGFwUmVuZGVyZXJTZXJ2aWNlOiBBcFJlbmRlcmVyU2VydmljZSxcblx0XHRwcml2YXRlIGFjY291bnRNb3ZlU2VydmljZTogQWNjb3VudE1vdmVTZXJ2aWNlLFxuXHRcdHByaXZhdGUgcGVyVXNlckZvbGxvd2luZ0NoYXJ0OiBQZXJVc2VyRm9sbG93aW5nQ2hhcnQsXG5cdFx0cHJpdmF0ZSBpbnN0YW5jZUNoYXJ0OiBJbnN0YW5jZUNoYXJ0LFxuXHQpIHtcblx0fVxuXG5cdG9uTW9kdWxlSW5pdCgpIHtcblx0XHR0aGlzLnVzZXJCbG9ja2luZ1NlcnZpY2UgPSB0aGlzLm1vZHVsZVJlZi5nZXQoJ1VzZXJCbG9ja2luZ1NlcnZpY2UnKTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgZGVsaXZlckFjY2VwdChmb2xsb3dlcjogTWlSZW1vdGVVc2VyLCBmb2xsb3dlZTogTWlQYXJ0aWFsTG9jYWxVc2VyLCByZXF1ZXN0SWQ/OiBzdHJpbmcpIHtcblx0XHRjb25zdCBjb250ZW50ID0gdGhpcy5hcFJlbmRlcmVyU2VydmljZS5hZGRDb250ZXh0KHRoaXMuYXBSZW5kZXJlclNlcnZpY2UucmVuZGVyQWNjZXB0KHRoaXMuYXBSZW5kZXJlclNlcnZpY2UucmVuZGVyRm9sbG93KGZvbGxvd2VyLCBmb2xsb3dlZSwgcmVxdWVzdElkKSwgZm9sbG93ZWUpKTtcblx0XHR0aGlzLnF1ZXVlU2VydmljZS5kZWxpdmVyKGZvbGxvd2VlLCBjb250ZW50LCBmb2xsb3dlci5pbmJveCwgZmFsc2UpO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyBmb2xsb3coXG5cdFx0X2ZvbGxvd2VyOiBUaGluVXNlcixcblx0XHRfZm9sbG93ZWU6IFRoaW5Vc2VyLFxuXHRcdHsgcmVxdWVzdElkLCBzaWxlbnQgPSBmYWxzZSwgd2l0aFJlcGxpZXMgfToge1xuXHRcdFx0cmVxdWVzdElkPzogc3RyaW5nLFxuXHRcdFx0c2lsZW50PzogYm9vbGVhbixcblx0XHRcdHdpdGhSZXBsaWVzPzogYm9vbGVhbixcblx0XHR9ID0ge30sXG5cdCk6IFByb21pc2U8dm9pZD4ge1xuXHRcdC8qKlxuXHRcdCAqIOW/heOBmuacgOaWsOOBruODpuODvOOCtuODvOaDheWgseOCkuWPluW+l+OBmeOCi1xuXHRcdCAqL1xuXHRcdGNvbnN0IFtmb2xsb3dlciwgZm9sbG93ZWVdID0gYXdhaXQgUHJvbWlzZS5hbGwoW1xuXHRcdFx0dGhpcy51c2Vyc1JlcG9zaXRvcnkuZmluZE9uZUJ5T3JGYWlsKHsgaWQ6IF9mb2xsb3dlci5pZCB9KSxcblx0XHRcdHRoaXMudXNlcnNSZXBvc2l0b3J5LmZpbmRPbmVCeU9yRmFpbCh7IGlkOiBfZm9sbG93ZWUuaWQgfSksXG5cdFx0XSkgYXMgW01pTG9jYWxVc2VyIHwgTWlSZW1vdGVVc2VyLCBNaUxvY2FsVXNlciB8IE1pUmVtb3RlVXNlcl07XG5cblx0XHRpZiAodGhpcy51c2VyRW50aXR5U2VydmljZS5pc1JlbW90ZVVzZXIoZm9sbG93ZXIpICYmIHRoaXMudXNlckVudGl0eVNlcnZpY2UuaXNSZW1vdGVVc2VyKGZvbGxvd2VlKSkge1xuXHRcdFx0Ly8gV2hhdD9cblx0XHRcdHRocm93IG5ldyBFcnJvcignUmVtb3RlIHVzZXIgY2Fubm90IGZvbGxvdyByZW1vdGUgdXNlci4nKTtcblx0XHR9XG5cblx0XHQvLyBjaGVjayBibG9ja2luZ1xuXHRcdGNvbnN0IFtibG9ja2luZywgYmxvY2tlZF0gPSBhd2FpdCBQcm9taXNlLmFsbChbXG5cdFx0XHR0aGlzLnVzZXJCbG9ja2luZ1NlcnZpY2UuY2hlY2tCbG9ja2VkKGZvbGxvd2VyLmlkLCBmb2xsb3dlZS5pZCksXG5cdFx0XHR0aGlzLnVzZXJCbG9ja2luZ1NlcnZpY2UuY2hlY2tCbG9ja2VkKGZvbGxvd2VlLmlkLCBmb2xsb3dlci5pZCksXG5cdFx0XSk7XG5cblx0XHRpZiAodGhpcy51c2VyRW50aXR5U2VydmljZS5pc1JlbW90ZVVzZXIoZm9sbG93ZXIpICYmIHRoaXMudXNlckVudGl0eVNlcnZpY2UuaXNMb2NhbFVzZXIoZm9sbG93ZWUpICYmIGJsb2NrZWQpIHtcblx0XHRcdC8vIOODquODouODvOODiOODleOCqeODreODvOOCkuWPl+OBkeOBpuODluODreODg+OCr+OBl+OBpuOBhOOBn+WgtOWQiOOBr+OAgeOCqOODqeODvOOBq+OBmeOCi+OBruOBp+OBr+OBquOBj1JlamVjdOOCkumAgeOCiui/lOOBl+OBpuOBiuOBl+OBvuOBhOOAglxuXHRcdFx0Y29uc3QgY29udGVudCA9IHRoaXMuYXBSZW5kZXJlclNlcnZpY2UuYWRkQ29udGV4dCh0aGlzLmFwUmVuZGVyZXJTZXJ2aWNlLnJlbmRlclJlamVjdCh0aGlzLmFwUmVuZGVyZXJTZXJ2aWNlLnJlbmRlckZvbGxvdyhmb2xsb3dlciwgZm9sbG93ZWUsIHJlcXVlc3RJZCksIGZvbGxvd2VlKSk7XG5cdFx0XHR0aGlzLnF1ZXVlU2VydmljZS5kZWxpdmVyKGZvbGxvd2VlLCBjb250ZW50LCBmb2xsb3dlci5pbmJveCwgZmFsc2UpO1xuXHRcdFx0cmV0dXJuO1xuXHRcdH0gZWxzZSBpZiAodGhpcy51c2VyRW50aXR5U2VydmljZS5pc1JlbW90ZVVzZXIoZm9sbG93ZXIpICYmIHRoaXMudXNlckVudGl0eVNlcnZpY2UuaXNMb2NhbFVzZXIoZm9sbG93ZWUpICYmIGJsb2NraW5nKSB7XG5cdFx0XHQvLyDjg6rjg6Ljg7zjg4jjg5Xjgqnjg63jg7zjgpLlj5fjgZHjgabjg5bjg63jg4Pjgq/jgZXjgozjgabjgYTjgovjga/jgZrjga7loLTlkIjjgaDjgaPjgZ/jgonjgIHjg5bjg63jg4Pjgq/op6PpmaTjgZfjgabjgYrjgY/jgIJcblx0XHRcdGF3YWl0IHRoaXMudXNlckJsb2NraW5nU2VydmljZS51bmJsb2NrKGZvbGxvd2VyLCBmb2xsb3dlZSk7XG5cdFx0fSBlbHNlIHtcblx0XHRcdC8vIOOBneOCjOS7peWkluOBr+WNmOe0lOOBq+S+i+WkllxuXHRcdFx0aWYgKGJsb2NraW5nKSB0aHJvdyBuZXcgSWRlbnRpZmlhYmxlRXJyb3IoJzcxMGU4ZmIwLWI4YzMtNDkyMi1iZTQ5LWQ1ZDkzZDhlNmE2ZScsICdibG9ja2luZycpO1xuXHRcdFx0aWYgKGJsb2NrZWQpIHRocm93IG5ldyBJZGVudGlmaWFibGVFcnJvcignMzMzODM5MmEtZjc2NC00OThkLTg4NTUtZGI5MzlkY2Y4YzQ4JywgJ2Jsb2NrZWQnKTtcblx0XHR9XG5cblx0XHRpZiAoYXdhaXQgdGhpcy5mb2xsb3dpbmdzUmVwb3NpdG9yeS5leGlzdHMoe1xuXHRcdFx0d2hlcmU6IHtcblx0XHRcdFx0Zm9sbG93ZXJJZDogZm9sbG93ZXIuaWQsXG5cdFx0XHRcdGZvbGxvd2VlSWQ6IGZvbGxvd2VlLmlkLFxuXHRcdFx0fSxcblx0XHR9KSkge1xuXHRcdFx0Ly8g44GZ44Gn44Gr44OV44Kp44Ot44O86Zai5L+C44GM5a2Y5Zyo44GX44Gm44GE44KL5aC05ZCIXG5cdFx0XHRpZiAodGhpcy51c2VyRW50aXR5U2VydmljZS5pc1JlbW90ZVVzZXIoZm9sbG93ZXIpICYmIHRoaXMudXNlckVudGl0eVNlcnZpY2UuaXNMb2NhbFVzZXIoZm9sbG93ZWUpKSB7XG5cdFx0XHRcdC8vIOODquODouODvOODiCDihpIg44Ot44O844Kr44OrOiBhY2NlcHTjgpLpgIHjgorov5TjgZfjgabjgYrjgZfjgb7jgYRcblx0XHRcdFx0dGhpcy5kZWxpdmVyQWNjZXB0KGZvbGxvd2VyLCBmb2xsb3dlZSwgcmVxdWVzdElkKTtcblx0XHRcdFx0cmV0dXJuO1xuXHRcdFx0fVxuXHRcdFx0aWYgKHRoaXMudXNlckVudGl0eVNlcnZpY2UuaXNMb2NhbFVzZXIoZm9sbG93ZXIpKSB7XG5cdFx0XHRcdC8vIOODreODvOOCq+ODqyDihpIg44Oq44Oi44O844OIL+ODreODvOOCq+ODqzog5L6L5aSWXG5cdFx0XHRcdHRocm93IG5ldyBJZGVudGlmaWFibGVFcnJvcignZWMzZjY1YzAtYTlkMS00N2Q5LTg3OTEtYjJlN2I5ZGNkY2VkJywgJ2FscmVhZHkgZm9sbG93aW5nJyk7XG5cdFx0XHR9XG5cdFx0fVxuXG5cdFx0Y29uc3QgZm9sbG93ZWVQcm9maWxlID0gYXdhaXQgdGhpcy51c2VyUHJvZmlsZXNSZXBvc2l0b3J5LmZpbmRPbmVCeU9yRmFpbCh7IHVzZXJJZDogZm9sbG93ZWUuaWQgfSk7XG5cdFx0Ly8g44OV44Kp44Ot44O85a++6LGh44GM6Y2144Ki44Kr44Km44Oz44OI44Gn44GC44KLIG9yXG5cdFx0Ly8g44OV44Kp44Ot44Ov44O844GMQm9044Gn44GC44KK44CB44OV44Kp44Ot44O85a++6LGh44GMQm9044GL44KJ44Gu44OV44Kp44Ot44O844Gr5oWO6YeN44Gn44GC44KLIG9yXG5cdFx0Ly8g44OV44Kp44Ot44Ov44O844GM44Ot44O844Kr44Or44Om44O844K244O844Gn44GC44KK44CB44OV44Kp44Ot44O85a++6LGh44GM44Oq44Oi44O844OI44Om44O844K244O844Gn44GC44KLIG9yXG5cdFx0Ly8g44OV44Kp44Ot44Ov44O844GM44Ot44O844Kr44Or44Om44O844K244O844Gn44GC44KK44CB44OV44Kp44Ot44O85a++6LGh44GM44K144Kk44Os44Oz44K544GV44KM44Gm44GE44KL44K144O844OQ44O844Gn44GC44KLXG5cdFx0Ly8g5LiK6KiY44Gu44GE44Ga44KM44GL44Gr5b2T44Gm44Gv44G+44KL5aC05ZCI44Gv44GZ44GQ44OV44Kp44Ot44O844Gb44Ga44Gr44OV44Kp44Ot44O844Oq44Kv44Ko44K544OI44KS55m66KGM44GX44Gm44GK44GPXG5cdFx0aWYgKFxuXHRcdFx0Zm9sbG93ZWUuaXNMb2NrZWQgfHxcblx0XHRcdChmb2xsb3dlZVByb2ZpbGUuY2FyZWZ1bEJvdCAmJiBmb2xsb3dlci5pc0JvdCkgfHxcblx0XHRcdCh0aGlzLnVzZXJFbnRpdHlTZXJ2aWNlLmlzTG9jYWxVc2VyKGZvbGxvd2VyKSAmJiB0aGlzLnVzZXJFbnRpdHlTZXJ2aWNlLmlzUmVtb3RlVXNlcihmb2xsb3dlZSkgJiYgcHJvY2Vzcy5lbnYuRk9SQ0VfRk9MTE9XX1JFTU9URV9VU0VSX0ZPUl9URVNUSU5HICE9PSAndHJ1ZScpIHx8XG5cdFx0XHQodGhpcy51c2VyRW50aXR5U2VydmljZS5pc0xvY2FsVXNlcihmb2xsb3dlZSkgJiYgdGhpcy51c2VyRW50aXR5U2VydmljZS5pc1JlbW90ZVVzZXIoZm9sbG93ZXIpICYmIHRoaXMudXRpbGl0eVNlcnZpY2UuaXNTaWxlbmNlZEhvc3QodGhpcy5tZXRhLnNpbGVuY2VkSG9zdHMsIGZvbGxvd2VyLmhvc3QpKVxuXHRcdCkge1xuXHRcdFx0bGV0IGF1dG9BY2NlcHQgPSBmYWxzZTtcblxuXHRcdFx0Ly8g6Y2144Ki44Kr44Km44Oz44OI44Gn44GC44Gj44Gm44KC44CB5pei44Gr44OV44Kp44Ot44O844GV44KM44Gm44GE44Gf5aC05ZCI44Gv44K544Or44O8XG5cdFx0XHRjb25zdCBpc0ZvbGxvd2luZyA9IGF3YWl0IHRoaXMuZm9sbG93aW5nc1JlcG9zaXRvcnkuZXhpc3RzKHtcblx0XHRcdFx0d2hlcmU6IHtcblx0XHRcdFx0XHRmb2xsb3dlcklkOiBmb2xsb3dlci5pZCxcblx0XHRcdFx0XHRmb2xsb3dlZUlkOiBmb2xsb3dlZS5pZCxcblx0XHRcdFx0fSxcblx0XHRcdH0pO1xuXHRcdFx0aWYgKGlzRm9sbG93aW5nKSB7XG5cdFx0XHRcdGF1dG9BY2NlcHQgPSB0cnVlO1xuXHRcdFx0fVxuXG5cdFx0XHQvLyDjg5Xjgqnjg63jg7zjgZfjgabjgYTjgovjg6bjg7zjgrbjg7zjga/oh6rli5Xmib/oqo3jgqrjg5fjgrfjg6fjg7Ncblx0XHRcdGlmICghYXV0b0FjY2VwdCAmJiAodGhpcy51c2VyRW50aXR5U2VydmljZS5pc0xvY2FsVXNlcihmb2xsb3dlZSkgJiYgZm9sbG93ZWVQcm9maWxlLmF1dG9BY2NlcHRGb2xsb3dlZCkpIHtcblx0XHRcdFx0Y29uc3QgaXNGb2xsb3dlZCA9IGF3YWl0IHRoaXMuZm9sbG93aW5nc1JlcG9zaXRvcnkuZXhpc3RzKHtcblx0XHRcdFx0XHR3aGVyZToge1xuXHRcdFx0XHRcdFx0Zm9sbG93ZXJJZDogZm9sbG93ZWUuaWQsXG5cdFx0XHRcdFx0XHRmb2xsb3dlZUlkOiBmb2xsb3dlci5pZCxcblx0XHRcdFx0XHR9LFxuXHRcdFx0XHR9KTtcblxuXHRcdFx0XHRpZiAoaXNGb2xsb3dlZCkgYXV0b0FjY2VwdCA9IHRydWU7XG5cdFx0XHR9XG5cblx0XHRcdC8vIEF1dG9tYXRpY2FsbHkgYWNjZXB0IGlmIHRoZSBmb2xsb3dlciBpcyBhbiBhY2NvdW50IHdobyBoYXMgbW92ZWQgYW5kIHRoZSBsb2NrZWQgZm9sbG93ZWUgaGFkIGFjY2VwdGVkIHRoZSBvbGQgYWNjb3VudC5cblx0XHRcdGlmIChmb2xsb3dlZS5pc0xvY2tlZCAmJiAhYXV0b0FjY2VwdCkge1xuXHRcdFx0XHRhdXRvQWNjZXB0ID0gISEoYXdhaXQgdGhpcy5hY2NvdW50TW92ZVNlcnZpY2UudmFsaWRhdGVBbHNvS25vd25Bcyhcblx0XHRcdFx0XHRmb2xsb3dlcixcblx0XHRcdFx0XHQob2xkU3JjLCBuZXdTcmMpID0+IHRoaXMuZm9sbG93aW5nc1JlcG9zaXRvcnkuZXhpc3RzKHtcblx0XHRcdFx0XHRcdHdoZXJlOiB7XG5cdFx0XHRcdFx0XHRcdGZvbGxvd2VlSWQ6IGZvbGxvd2VlLmlkLFxuXHRcdFx0XHRcdFx0XHRmb2xsb3dlcklkOiBuZXdTcmMuaWQsXG5cdFx0XHRcdFx0XHR9LFxuXHRcdFx0XHRcdH0pLFxuXHRcdFx0XHRcdHRydWUsXG5cdFx0XHRcdCkpO1xuXHRcdFx0fVxuXG5cdFx0XHRpZiAoIWF1dG9BY2NlcHQpIHtcblx0XHRcdFx0YXdhaXQgdGhpcy5jcmVhdGVGb2xsb3dSZXF1ZXN0KGZvbGxvd2VyLCBmb2xsb3dlZSwgcmVxdWVzdElkLCB3aXRoUmVwbGllcyk7XG5cdFx0XHRcdHJldHVybjtcblx0XHRcdH1cblx0XHR9XG5cblx0XHRhd2FpdCB0aGlzLmluc2VydEZvbGxvd2luZ0RvYyhmb2xsb3dlZSwgZm9sbG93ZXIsIHNpbGVudCwgd2l0aFJlcGxpZXMpO1xuXG5cdFx0aWYgKHRoaXMudXNlckVudGl0eVNlcnZpY2UuaXNSZW1vdGVVc2VyKGZvbGxvd2VyKSAmJiB0aGlzLnVzZXJFbnRpdHlTZXJ2aWNlLmlzTG9jYWxVc2VyKGZvbGxvd2VlKSkge1xuXHRcdFx0dGhpcy5kZWxpdmVyQWNjZXB0KGZvbGxvd2VyLCBmb2xsb3dlZSwgcmVxdWVzdElkKTtcblx0XHR9XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHJpdmF0ZSBhc3luYyBpbnNlcnRGb2xsb3dpbmdEb2MoXG5cdFx0Zm9sbG93ZWU6IHtcblx0XHRcdGlkOiBNaVVzZXJbJ2lkJ107IGhvc3Q6IE1pVXNlclsnaG9zdCddOyB1cmk6IE1pVXNlclsnaG9zdCddOyBpbmJveDogTWlVc2VyWydpbmJveCddOyBzaGFyZWRJbmJveDogTWlVc2VyWydzaGFyZWRJbmJveCddXG5cdFx0fSxcblx0XHRmb2xsb3dlcjoge1xuXHRcdFx0aWQ6IE1pVXNlclsnaWQnXTsgaG9zdDogTWlVc2VyWydob3N0J107IHVyaTogTWlVc2VyWydob3N0J107IGluYm94OiBNaVVzZXJbJ2luYm94J107IHNoYXJlZEluYm94OiBNaVVzZXJbJ3NoYXJlZEluYm94J11cblx0XHR9LFxuXHRcdHNpbGVudCA9IGZhbHNlLFxuXHRcdHdpdGhSZXBsaWVzPzogYm9vbGVhbixcblx0KTogUHJvbWlzZTx2b2lkPiB7XG5cdFx0aWYgKGZvbGxvd2VyLmlkID09PSBmb2xsb3dlZS5pZCkgcmV0dXJuO1xuXG5cdFx0bGV0IGFscmVhZHlGb2xsb3dlZCA9IGZhbHNlIGFzIGJvb2xlYW47XG5cblx0XHRhd2FpdCB0aGlzLmZvbGxvd2luZ3NSZXBvc2l0b3J5Lmluc2VydCh7XG5cdFx0XHRpZDogdGhpcy5pZFNlcnZpY2UuZ2VuKCksXG5cdFx0XHRmb2xsb3dlcklkOiBmb2xsb3dlci5pZCxcblx0XHRcdGZvbGxvd2VlSWQ6IGZvbGxvd2VlLmlkLFxuXHRcdFx0d2l0aFJlcGxpZXM6IHdpdGhSZXBsaWVzLFxuXG5cdFx0XHQvLyDpnZ7mraPopo/ljJZcblx0XHRcdGZvbGxvd2VySG9zdDogZm9sbG93ZXIuaG9zdCxcblx0XHRcdGZvbGxvd2VySW5ib3g6IHRoaXMudXNlckVudGl0eVNlcnZpY2UuaXNSZW1vdGVVc2VyKGZvbGxvd2VyKSA/IGZvbGxvd2VyLmluYm94IDogbnVsbCxcblx0XHRcdGZvbGxvd2VyU2hhcmVkSW5ib3g6IHRoaXMudXNlckVudGl0eVNlcnZpY2UuaXNSZW1vdGVVc2VyKGZvbGxvd2VyKSA/IGZvbGxvd2VyLnNoYXJlZEluYm94IDogbnVsbCxcblx0XHRcdGZvbGxvd2VlSG9zdDogZm9sbG93ZWUuaG9zdCxcblx0XHRcdGZvbGxvd2VlSW5ib3g6IHRoaXMudXNlckVudGl0eVNlcnZpY2UuaXNSZW1vdGVVc2VyKGZvbGxvd2VlKSA/IGZvbGxvd2VlLmluYm94IDogbnVsbCxcblx0XHRcdGZvbGxvd2VlU2hhcmVkSW5ib3g6IHRoaXMudXNlckVudGl0eVNlcnZpY2UuaXNSZW1vdGVVc2VyKGZvbGxvd2VlKSA/IGZvbGxvd2VlLnNoYXJlZEluYm94IDogbnVsbCxcblx0XHR9KS5jYXRjaChlcnIgPT4ge1xuXHRcdFx0aWYgKGlzRHVwbGljYXRlS2V5VmFsdWVFcnJvcihlcnIpICYmIHRoaXMudXNlckVudGl0eVNlcnZpY2UuaXNSZW1vdGVVc2VyKGZvbGxvd2VyKSAmJiB0aGlzLnVzZXJFbnRpdHlTZXJ2aWNlLmlzTG9jYWxVc2VyKGZvbGxvd2VlKSkge1xuXHRcdFx0XHRsb2dnZXIuaW5mbyhgSW5zZXJ0IGR1cGxpY2F0ZWQgaWdub3JlLiAke2ZvbGxvd2VyLmlkfSA9PiAke2ZvbGxvd2VlLmlkfWApO1xuXHRcdFx0XHRhbHJlYWR5Rm9sbG93ZWQgPSB0cnVlO1xuXHRcdFx0fSBlbHNlIHtcblx0XHRcdFx0dGhyb3cgZXJyO1xuXHRcdFx0fVxuXHRcdH0pO1xuXG5cdFx0dGhpcy5jYWNoZVNlcnZpY2UudXNlckZvbGxvd2luZ3NDYWNoZS5yZWZyZXNoKGZvbGxvd2VyLmlkKTtcblxuXHRcdGNvbnN0IHJlcXVlc3RFeGlzdCA9IGF3YWl0IHRoaXMuZm9sbG93UmVxdWVzdHNSZXBvc2l0b3J5LmV4aXN0cyh7XG5cdFx0XHR3aGVyZToge1xuXHRcdFx0XHRmb2xsb3dlZUlkOiBmb2xsb3dlZS5pZCxcblx0XHRcdFx0Zm9sbG93ZXJJZDogZm9sbG93ZXIuaWQsXG5cdFx0XHR9LFxuXHRcdH0pO1xuXG5cdFx0aWYgKHJlcXVlc3RFeGlzdCkge1xuXHRcdFx0YXdhaXQgdGhpcy5mb2xsb3dSZXF1ZXN0c1JlcG9zaXRvcnkuZGVsZXRlKHtcblx0XHRcdFx0Zm9sbG93ZWVJZDogZm9sbG93ZWUuaWQsXG5cdFx0XHRcdGZvbGxvd2VySWQ6IGZvbGxvd2VyLmlkLFxuXHRcdFx0fSk7XG5cdFx0fVxuXG5cdFx0aWYgKGFscmVhZHlGb2xsb3dlZCkgcmV0dXJuO1xuXG5cdFx0Ly8g6YCa55+l44KS5L2c5oiQXG5cdFx0aWYgKGZvbGxvd2VyLmhvc3QgPT09IG51bGwpIHtcblx0XHRcdGNvbnN0IHByb2ZpbGUgPSBhd2FpdCB0aGlzLmNhY2hlU2VydmljZS51c2VyUHJvZmlsZUNhY2hlLmZldGNoKGZvbGxvd2VlLmlkKTtcblxuXHRcdFx0dGhpcy5ub3RpZmljYXRpb25TZXJ2aWNlLmNyZWF0ZU5vdGlmaWNhdGlvbihmb2xsb3dlci5pZCwgJ2ZvbGxvd1JlcXVlc3RBY2NlcHRlZCcsIHtcblx0XHRcdFx0bWVzc2FnZTogcHJvZmlsZS5mb2xsb3dlZE1lc3NhZ2UsXG5cdFx0XHR9LCBmb2xsb3dlZS5pZCk7XG5cdFx0fVxuXG5cdFx0dGhpcy5nbG9iYWxFdmVudFNlcnZpY2UucHVibGlzaEludGVybmFsRXZlbnQoJ2ZvbGxvdycsIHsgZm9sbG93ZXJJZDogZm9sbG93ZXIuaWQsIGZvbGxvd2VlSWQ6IGZvbGxvd2VlLmlkIH0pO1xuXG5cdFx0Y29uc3QgW2ZvbGxvd2VlVXNlciwgZm9sbG93ZXJVc2VyXSA9IGF3YWl0IFByb21pc2UuYWxsKFtcblx0XHRcdHRoaXMudXNlcnNSZXBvc2l0b3J5LmZpbmRPbmVCeU9yRmFpbCh7IGlkOiBmb2xsb3dlZS5pZCB9KSxcblx0XHRcdHRoaXMudXNlcnNSZXBvc2l0b3J5LmZpbmRPbmVCeU9yRmFpbCh7IGlkOiBmb2xsb3dlci5pZCB9KSxcblx0XHRdKTtcblxuXHRcdC8vIE5laXRoZXIgZm9sbG93ZWUgbm9yIGZvbGxvd2VyIGhhcyBtb3ZlZC5cblx0XHRpZiAoIWZvbGxvd2VlVXNlci5tb3ZlZFRvVXJpICYmICFmb2xsb3dlclVzZXIubW92ZWRUb1VyaSkge1xuXHRcdFx0Ly8jcmVnaW9uIEluY3JlbWVudCBjb3VudHNcblx0XHRcdGF3YWl0IFByb21pc2UuYWxsKFtcblx0XHRcdFx0dGhpcy51c2Vyc1JlcG9zaXRvcnkuaW5jcmVtZW50KHsgaWQ6IGZvbGxvd2VyLmlkIH0sICdmb2xsb3dpbmdDb3VudCcsIDEpLFxuXHRcdFx0XHR0aGlzLnVzZXJzUmVwb3NpdG9yeS5pbmNyZW1lbnQoeyBpZDogZm9sbG93ZWUuaWQgfSwgJ2ZvbGxvd2Vyc0NvdW50JywgMSksXG5cdFx0XHRdKTtcblx0XHRcdC8vI2VuZHJlZ2lvblxuXG5cdFx0XHQvLyNyZWdpb24gVXBkYXRlIGluc3RhbmNlIHN0YXRzXG5cdFx0XHRpZiAodGhpcy5tZXRhLmVuYWJsZVN0YXRzRm9yRmVkZXJhdGVkSW5zdGFuY2VzKSB7XG5cdFx0XHRcdGlmICh0aGlzLnVzZXJFbnRpdHlTZXJ2aWNlLmlzUmVtb3RlVXNlcihmb2xsb3dlcikgJiYgdGhpcy51c2VyRW50aXR5U2VydmljZS5pc0xvY2FsVXNlcihmb2xsb3dlZSkpIHtcblx0XHRcdFx0XHR0aGlzLmZlZGVyYXRlZEluc3RhbmNlU2VydmljZS5mZXRjaE9yUmVnaXN0ZXIoZm9sbG93ZXIuaG9zdCkudGhlbihhc3luYyBpID0+IHtcblx0XHRcdFx0XHRcdHRoaXMuaW5zdGFuY2VzUmVwb3NpdG9yeS5pbmNyZW1lbnQoeyBpZDogaS5pZCB9LCAnZm9sbG93aW5nQ291bnQnLCAxKTtcblx0XHRcdFx0XHRcdGlmICh0aGlzLm1ldGEuZW5hYmxlQ2hhcnRzRm9yRmVkZXJhdGVkSW5zdGFuY2VzKSB7XG5cdFx0XHRcdFx0XHRcdHRoaXMuaW5zdGFuY2VDaGFydC51cGRhdGVGb2xsb3dpbmcoaS5ob3N0LCB0cnVlKTtcblx0XHRcdFx0XHRcdH1cblx0XHRcdFx0XHR9KTtcblx0XHRcdFx0fSBlbHNlIGlmICh0aGlzLnVzZXJFbnRpdHlTZXJ2aWNlLmlzTG9jYWxVc2VyKGZvbGxvd2VyKSAmJiB0aGlzLnVzZXJFbnRpdHlTZXJ2aWNlLmlzUmVtb3RlVXNlcihmb2xsb3dlZSkpIHtcblx0XHRcdFx0XHR0aGlzLmZlZGVyYXRlZEluc3RhbmNlU2VydmljZS5mZXRjaE9yUmVnaXN0ZXIoZm9sbG93ZWUuaG9zdCkudGhlbihhc3luYyBpID0+IHtcblx0XHRcdFx0XHRcdHRoaXMuaW5zdGFuY2VzUmVwb3NpdG9yeS5pbmNyZW1lbnQoeyBpZDogaS5pZCB9LCAnZm9sbG93ZXJzQ291bnQnLCAxKTtcblx0XHRcdFx0XHRcdGlmICh0aGlzLm1ldGEuZW5hYmxlQ2hhcnRzRm9yRmVkZXJhdGVkSW5zdGFuY2VzKSB7XG5cdFx0XHRcdFx0XHRcdHRoaXMuaW5zdGFuY2VDaGFydC51cGRhdGVGb2xsb3dlcnMoaS5ob3N0LCB0cnVlKTtcblx0XHRcdFx0XHRcdH1cblx0XHRcdFx0XHR9KTtcblx0XHRcdFx0fVxuXHRcdFx0fVxuXHRcdFx0Ly8jZW5kcmVnaW9uXG5cblx0XHRcdHRoaXMucGVyVXNlckZvbGxvd2luZ0NoYXJ0LnVwZGF0ZShmb2xsb3dlciwgZm9sbG93ZWUsIHRydWUpO1xuXHRcdH1cblxuXHRcdGlmICh0aGlzLnVzZXJFbnRpdHlTZXJ2aWNlLmlzTG9jYWxVc2VyKGZvbGxvd2VyKSAmJiAhc2lsZW50KSB7XG5cdFx0XHQvLyBQdWJsaXNoIGZvbGxvdyBldmVudFxuXHRcdFx0dGhpcy51c2VyRW50aXR5U2VydmljZS5wYWNrKGZvbGxvd2VlLmlkLCBmb2xsb3dlciwge1xuXHRcdFx0XHRzY2hlbWE6ICdVc2VyRGV0YWlsZWROb3RNZScsXG5cdFx0XHR9KS50aGVuKGFzeW5jIHBhY2tlZCA9PiB7XG5cdFx0XHRcdHRoaXMuZ2xvYmFsRXZlbnRTZXJ2aWNlLnB1Ymxpc2hNYWluU3RyZWFtKGZvbGxvd2VyLmlkLCAnZm9sbG93JywgcGFja2VkKTtcblx0XHRcdFx0dGhpcy53ZWJob29rU2VydmljZS5lbnF1ZXVlVXNlcldlYmhvb2soZm9sbG93ZXIuaWQsICdmb2xsb3cnLCB7IHVzZXI6IHBhY2tlZCB9KTtcblx0XHRcdH0pO1xuXHRcdH1cblxuXHRcdC8vIFB1Ymxpc2ggZm9sbG93ZWQgZXZlbnRcblx0XHRpZiAodGhpcy51c2VyRW50aXR5U2VydmljZS5pc0xvY2FsVXNlcihmb2xsb3dlZSkpIHtcblx0XHRcdHRoaXMudXNlckVudGl0eVNlcnZpY2UucGFjayhmb2xsb3dlci5pZCwgZm9sbG93ZWUpLnRoZW4oYXN5bmMgcGFja2VkID0+IHtcblx0XHRcdFx0dGhpcy5nbG9iYWxFdmVudFNlcnZpY2UucHVibGlzaE1haW5TdHJlYW0oZm9sbG93ZWUuaWQsICdmb2xsb3dlZCcsIHBhY2tlZCk7XG5cdFx0XHRcdHRoaXMud2ViaG9va1NlcnZpY2UuZW5xdWV1ZVVzZXJXZWJob29rKGZvbGxvd2VlLmlkLCAnZm9sbG93ZWQnLCB7IHVzZXI6IHBhY2tlZCB9KTtcblx0XHRcdH0pO1xuXG5cdFx0XHQvLyDpgJrnn6XjgpLkvZzmiJBcblx0XHRcdHRoaXMubm90aWZpY2F0aW9uU2VydmljZS5jcmVhdGVOb3RpZmljYXRpb24oZm9sbG93ZWUuaWQsICdmb2xsb3cnLCB7XG5cdFx0XHR9LCBmb2xsb3dlci5pZCk7XG5cdFx0fVxuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyB1bmZvbGxvdyhcblx0XHRmb2xsb3dlcjoge1xuXHRcdFx0aWQ6IE1pVXNlclsnaWQnXTsgaG9zdDogTWlVc2VyWydob3N0J107IHVyaTogTWlVc2VyWydob3N0J107IGluYm94OiBNaVVzZXJbJ2luYm94J107IHNoYXJlZEluYm94OiBNaVVzZXJbJ3NoYXJlZEluYm94J107XG5cdFx0fSxcblx0XHRmb2xsb3dlZToge1xuXHRcdFx0aWQ6IE1pVXNlclsnaWQnXTsgaG9zdDogTWlVc2VyWydob3N0J107IHVyaTogTWlVc2VyWydob3N0J107IGluYm94OiBNaVVzZXJbJ2luYm94J107IHNoYXJlZEluYm94OiBNaVVzZXJbJ3NoYXJlZEluYm94J107XG5cdFx0fSxcblx0XHRzaWxlbnQgPSBmYWxzZSxcblx0KTogUHJvbWlzZTx2b2lkPiB7XG5cdFx0Y29uc3QgZm9sbG93aW5nID0gYXdhaXQgdGhpcy5mb2xsb3dpbmdzUmVwb3NpdG9yeS5maW5kT25lKHtcblx0XHRcdHJlbGF0aW9uczoge1xuXHRcdFx0XHRmb2xsb3dlcjogdHJ1ZSxcblx0XHRcdFx0Zm9sbG93ZWU6IHRydWUsXG5cdFx0XHR9LFxuXHRcdFx0d2hlcmU6IHtcblx0XHRcdFx0Zm9sbG93ZXJJZDogZm9sbG93ZXIuaWQsXG5cdFx0XHRcdGZvbGxvd2VlSWQ6IGZvbGxvd2VlLmlkLFxuXHRcdFx0fSxcblx0XHR9KTtcblxuXHRcdGlmIChmb2xsb3dpbmcgPT09IG51bGwgfHwgIWZvbGxvd2luZy5mb2xsb3dlciB8fCAhZm9sbG93aW5nLmZvbGxvd2VlKSB7XG5cdFx0XHRsb2dnZXIud2Fybign44OV44Kp44Ot44O86Kej6Zmk44GM44Oq44Kv44Ko44K544OI44GV44KM44G+44GX44Gf44GM44OV44Kp44Ot44O844GX44Gm44GE44G+44Gb44KT44Gn44GX44GfJyk7XG5cdFx0XHRyZXR1cm47XG5cdFx0fVxuXG5cdFx0YXdhaXQgdGhpcy5mb2xsb3dpbmdzUmVwb3NpdG9yeS5kZWxldGUoZm9sbG93aW5nLmlkKTtcblxuXHRcdHRoaXMuY2FjaGVTZXJ2aWNlLnVzZXJGb2xsb3dpbmdzQ2FjaGUucmVmcmVzaChmb2xsb3dlci5pZCk7XG5cblx0XHR0aGlzLmRlY3JlbWVudEZvbGxvd2luZyhmb2xsb3dpbmcuZm9sbG93ZXIsIGZvbGxvd2luZy5mb2xsb3dlZSk7XG5cblx0XHRpZiAoIXNpbGVudCAmJiB0aGlzLnVzZXJFbnRpdHlTZXJ2aWNlLmlzTG9jYWxVc2VyKGZvbGxvd2VyKSkge1xuXHRcdFx0Ly8gUHVibGlzaCB1bmZvbGxvdyBldmVudFxuXHRcdFx0dGhpcy51c2VyRW50aXR5U2VydmljZS5wYWNrKGZvbGxvd2VlLmlkLCBmb2xsb3dlciwge1xuXHRcdFx0XHRzY2hlbWE6ICdVc2VyRGV0YWlsZWROb3RNZScsXG5cdFx0XHR9KS50aGVuKGFzeW5jIHBhY2tlZCA9PiB7XG5cdFx0XHRcdHRoaXMuZ2xvYmFsRXZlbnRTZXJ2aWNlLnB1Ymxpc2hNYWluU3RyZWFtKGZvbGxvd2VyLmlkLCAndW5mb2xsb3cnLCBwYWNrZWQpO1xuXHRcdFx0XHR0aGlzLndlYmhvb2tTZXJ2aWNlLmVucXVldWVVc2VyV2ViaG9vayhmb2xsb3dlci5pZCwgJ3VuZm9sbG93JywgeyB1c2VyOiBwYWNrZWQgfSk7XG5cdFx0XHR9KTtcblx0XHR9XG5cblx0XHRpZiAodGhpcy51c2VyRW50aXR5U2VydmljZS5pc0xvY2FsVXNlcihmb2xsb3dlcikgJiYgdGhpcy51c2VyRW50aXR5U2VydmljZS5pc1JlbW90ZVVzZXIoZm9sbG93ZWUpKSB7XG5cdFx0XHRjb25zdCBjb250ZW50ID0gdGhpcy5hcFJlbmRlcmVyU2VydmljZS5hZGRDb250ZXh0KHRoaXMuYXBSZW5kZXJlclNlcnZpY2UucmVuZGVyVW5kbyh0aGlzLmFwUmVuZGVyZXJTZXJ2aWNlLnJlbmRlckZvbGxvdyhmb2xsb3dlciBhcyBNaVBhcnRpYWxMb2NhbFVzZXIsIGZvbGxvd2VlIGFzIE1pUGFydGlhbFJlbW90ZVVzZXIpLCBmb2xsb3dlcikpO1xuXHRcdFx0dGhpcy5xdWV1ZVNlcnZpY2UuZGVsaXZlcihmb2xsb3dlciwgY29udGVudCwgZm9sbG93ZWUuaW5ib3gsIGZhbHNlKTtcblx0XHR9XG5cblx0XHRpZiAodGhpcy51c2VyRW50aXR5U2VydmljZS5pc0xvY2FsVXNlcihmb2xsb3dlZSkgJiYgdGhpcy51c2VyRW50aXR5U2VydmljZS5pc1JlbW90ZVVzZXIoZm9sbG93ZXIpKSB7XG5cdFx0XHQvLyBsb2NhbCB1c2VyIGhhcyBudWxsIGhvc3Rcblx0XHRcdGNvbnN0IGNvbnRlbnQgPSB0aGlzLmFwUmVuZGVyZXJTZXJ2aWNlLmFkZENvbnRleHQodGhpcy5hcFJlbmRlcmVyU2VydmljZS5yZW5kZXJSZWplY3QodGhpcy5hcFJlbmRlcmVyU2VydmljZS5yZW5kZXJGb2xsb3coZm9sbG93ZXIgYXMgTWlQYXJ0aWFsUmVtb3RlVXNlciwgZm9sbG93ZWUgYXMgTWlQYXJ0aWFsTG9jYWxVc2VyKSwgZm9sbG93ZWUpKTtcblx0XHRcdHRoaXMucXVldWVTZXJ2aWNlLmRlbGl2ZXIoZm9sbG93ZWUsIGNvbnRlbnQsIGZvbGxvd2VyLmluYm94LCBmYWxzZSk7XG5cdFx0fVxuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHByaXZhdGUgYXN5bmMgZGVjcmVtZW50Rm9sbG93aW5nKFxuXHRcdGZvbGxvd2VyOiBNaVVzZXIsXG5cdFx0Zm9sbG93ZWU6IE1pVXNlcixcblx0KTogUHJvbWlzZTx2b2lkPiB7XG5cdFx0dGhpcy5nbG9iYWxFdmVudFNlcnZpY2UucHVibGlzaEludGVybmFsRXZlbnQoJ3VuZm9sbG93JywgeyBmb2xsb3dlcklkOiBmb2xsb3dlci5pZCwgZm9sbG93ZWVJZDogZm9sbG93ZWUuaWQgfSk7XG5cblx0XHQvLyBOZWl0aGVyIGZvbGxvd2VlIG5vciBmb2xsb3dlciBoYXMgbW92ZWQuXG5cdFx0aWYgKCFmb2xsb3dlci5tb3ZlZFRvVXJpICYmICFmb2xsb3dlZS5tb3ZlZFRvVXJpKSB7XG5cdFx0XHQvLyNyZWdpb24gRGVjcmVtZW50IGZvbGxvd2luZyAvIGZvbGxvd2VycyBjb3VudHNcblx0XHRcdGF3YWl0IFByb21pc2UuYWxsKFtcblx0XHRcdFx0dGhpcy51c2Vyc1JlcG9zaXRvcnkuZGVjcmVtZW50KHsgaWQ6IGZvbGxvd2VyLmlkIH0sICdmb2xsb3dpbmdDb3VudCcsIDEpLFxuXHRcdFx0XHR0aGlzLnVzZXJzUmVwb3NpdG9yeS5kZWNyZW1lbnQoeyBpZDogZm9sbG93ZWUuaWQgfSwgJ2ZvbGxvd2Vyc0NvdW50JywgMSksXG5cdFx0XHRdKTtcblx0XHRcdC8vI2VuZHJlZ2lvblxuXG5cdFx0XHQvLyNyZWdpb24gVXBkYXRlIGluc3RhbmNlIHN0YXRzXG5cdFx0XHRpZiAodGhpcy5tZXRhLmVuYWJsZVN0YXRzRm9yRmVkZXJhdGVkSW5zdGFuY2VzKSB7XG5cdFx0XHRcdGlmICh0aGlzLnVzZXJFbnRpdHlTZXJ2aWNlLmlzUmVtb3RlVXNlcihmb2xsb3dlcikgJiYgdGhpcy51c2VyRW50aXR5U2VydmljZS5pc0xvY2FsVXNlcihmb2xsb3dlZSkpIHtcblx0XHRcdFx0XHR0aGlzLmZlZGVyYXRlZEluc3RhbmNlU2VydmljZS5mZXRjaE9yUmVnaXN0ZXIoZm9sbG93ZXIuaG9zdCkudGhlbihhc3luYyBpID0+IHtcblx0XHRcdFx0XHRcdHRoaXMuaW5zdGFuY2VzUmVwb3NpdG9yeS5kZWNyZW1lbnQoeyBpZDogaS5pZCB9LCAnZm9sbG93aW5nQ291bnQnLCAxKTtcblx0XHRcdFx0XHRcdGlmICh0aGlzLm1ldGEuZW5hYmxlQ2hhcnRzRm9yRmVkZXJhdGVkSW5zdGFuY2VzKSB7XG5cdFx0XHRcdFx0XHRcdHRoaXMuaW5zdGFuY2VDaGFydC51cGRhdGVGb2xsb3dpbmcoaS5ob3N0LCBmYWxzZSk7XG5cdFx0XHRcdFx0XHR9XG5cdFx0XHRcdFx0fSk7XG5cdFx0XHRcdH0gZWxzZSBpZiAodGhpcy51c2VyRW50aXR5U2VydmljZS5pc0xvY2FsVXNlcihmb2xsb3dlcikgJiYgdGhpcy51c2VyRW50aXR5U2VydmljZS5pc1JlbW90ZVVzZXIoZm9sbG93ZWUpKSB7XG5cdFx0XHRcdFx0dGhpcy5mZWRlcmF0ZWRJbnN0YW5jZVNlcnZpY2UuZmV0Y2hPclJlZ2lzdGVyKGZvbGxvd2VlLmhvc3QpLnRoZW4oYXN5bmMgaSA9PiB7XG5cdFx0XHRcdFx0XHR0aGlzLmluc3RhbmNlc1JlcG9zaXRvcnkuZGVjcmVtZW50KHsgaWQ6IGkuaWQgfSwgJ2ZvbGxvd2Vyc0NvdW50JywgMSk7XG5cdFx0XHRcdFx0XHRpZiAodGhpcy5tZXRhLmVuYWJsZUNoYXJ0c0ZvckZlZGVyYXRlZEluc3RhbmNlcykge1xuXHRcdFx0XHRcdFx0XHR0aGlzLmluc3RhbmNlQ2hhcnQudXBkYXRlRm9sbG93ZXJzKGkuaG9zdCwgZmFsc2UpO1xuXHRcdFx0XHRcdFx0fVxuXHRcdFx0XHRcdH0pO1xuXHRcdFx0XHR9XG5cdFx0XHR9XG5cdFx0XHQvLyNlbmRyZWdpb25cblxuXHRcdFx0dGhpcy5wZXJVc2VyRm9sbG93aW5nQ2hhcnQudXBkYXRlKGZvbGxvd2VyLCBmb2xsb3dlZSwgZmFsc2UpO1xuXHRcdH0gZWxzZSB7XG5cdFx0XHQvLyBBZGp1c3QgZm9sbG93aW5nL2ZvbGxvd2VycyBjb3VudHNcblx0XHRcdGZvciAoY29uc3QgdXNlciBvZiBbZm9sbG93ZXIsIGZvbGxvd2VlXSkge1xuXHRcdFx0XHRpZiAodXNlci5tb3ZlZFRvVXJpKSBjb250aW51ZTsgLy8gTm8gbmVlZCB0byB1cGRhdGUgaWYgdGhlIHVzZXIgaGFzIGFscmVhZHkgbW92ZWQuXG5cblx0XHRcdFx0Y29uc3Qgbm9uTW92ZWRGb2xsb3dlZXMgPSBhd2FpdCB0aGlzLmZvbGxvd2luZ3NSZXBvc2l0b3J5LmNvdW50KHtcblx0XHRcdFx0XHRyZWxhdGlvbnM6IHtcblx0XHRcdFx0XHRcdGZvbGxvd2VlOiB0cnVlLFxuXHRcdFx0XHRcdH0sXG5cdFx0XHRcdFx0d2hlcmU6IHtcblx0XHRcdFx0XHRcdGZvbGxvd2VySWQ6IHVzZXIuaWQsXG5cdFx0XHRcdFx0XHRmb2xsb3dlZToge1xuXHRcdFx0XHRcdFx0XHRtb3ZlZFRvVXJpOiBJc051bGwoKSxcblx0XHRcdFx0XHRcdH0sXG5cdFx0XHRcdFx0fSxcblx0XHRcdFx0fSk7XG5cdFx0XHRcdGNvbnN0IG5vbk1vdmVkRm9sbG93ZXJzID0gYXdhaXQgdGhpcy5mb2xsb3dpbmdzUmVwb3NpdG9yeS5jb3VudCh7XG5cdFx0XHRcdFx0cmVsYXRpb25zOiB7XG5cdFx0XHRcdFx0XHRmb2xsb3dlcjogdHJ1ZSxcblx0XHRcdFx0XHR9LFxuXHRcdFx0XHRcdHdoZXJlOiB7XG5cdFx0XHRcdFx0XHRmb2xsb3dlZUlkOiB1c2VyLmlkLFxuXHRcdFx0XHRcdFx0Zm9sbG93ZXI6IHtcblx0XHRcdFx0XHRcdFx0bW92ZWRUb1VyaTogSXNOdWxsKCksXG5cdFx0XHRcdFx0XHR9LFxuXHRcdFx0XHRcdH0sXG5cdFx0XHRcdH0pO1xuXHRcdFx0XHRhd2FpdCB0aGlzLnVzZXJzUmVwb3NpdG9yeS51cGRhdGUoXG5cdFx0XHRcdFx0eyBpZDogdXNlci5pZCB9LFxuXHRcdFx0XHRcdHsgZm9sbG93aW5nQ291bnQ6IG5vbk1vdmVkRm9sbG93ZWVzLCBmb2xsb3dlcnNDb3VudDogbm9uTW92ZWRGb2xsb3dlcnMgfSxcblx0XHRcdFx0KTtcblx0XHRcdH1cblxuXHRcdFx0Ly8gVE9ETzogYWRqdXN0IGNoYXJ0c1xuXHRcdH1cblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgY3JlYXRlRm9sbG93UmVxdWVzdChcblx0XHRmb2xsb3dlcjoge1xuXHRcdFx0aWQ6IE1pVXNlclsnaWQnXTsgaG9zdDogTWlVc2VyWydob3N0J107IHVyaTogTWlVc2VyWydob3N0J107IGluYm94OiBNaVVzZXJbJ2luYm94J107IHNoYXJlZEluYm94OiBNaVVzZXJbJ3NoYXJlZEluYm94J107XG5cdFx0fSxcblx0XHRmb2xsb3dlZToge1xuXHRcdFx0aWQ6IE1pVXNlclsnaWQnXTsgaG9zdDogTWlVc2VyWydob3N0J107IHVyaTogTWlVc2VyWydob3N0J107IGluYm94OiBNaVVzZXJbJ2luYm94J107IHNoYXJlZEluYm94OiBNaVVzZXJbJ3NoYXJlZEluYm94J107XG5cdFx0fSxcblx0XHRyZXF1ZXN0SWQ/OiBzdHJpbmcsXG5cdFx0d2l0aFJlcGxpZXM/OiBib29sZWFuLFxuXHQpOiBQcm9taXNlPHZvaWQ+IHtcblx0XHRpZiAoZm9sbG93ZXIuaWQgPT09IGZvbGxvd2VlLmlkKSByZXR1cm47XG5cblx0XHQvLyBjaGVjayBibG9ja2luZ1xuXHRcdGNvbnN0IFtibG9ja2luZywgYmxvY2tlZF0gPSBhd2FpdCBQcm9taXNlLmFsbChbXG5cdFx0XHR0aGlzLnVzZXJCbG9ja2luZ1NlcnZpY2UuY2hlY2tCbG9ja2VkKGZvbGxvd2VyLmlkLCBmb2xsb3dlZS5pZCksXG5cdFx0XHR0aGlzLnVzZXJCbG9ja2luZ1NlcnZpY2UuY2hlY2tCbG9ja2VkKGZvbGxvd2VlLmlkLCBmb2xsb3dlci5pZCksXG5cdFx0XSk7XG5cblx0XHRpZiAoYmxvY2tpbmcpIHRocm93IG5ldyBFcnJvcignYmxvY2tpbmcnKTtcblx0XHRpZiAoYmxvY2tlZCkgdGhyb3cgbmV3IEVycm9yKCdibG9ja2VkJyk7XG5cblx0XHQvLyBSZW1vdmUgb2xkIGZvbGxvdyByZXF1ZXN0cyBiZWZvcmUgY3JlYXRpbmcgYSBuZXcgb25lLlxuXHRcdGF3YWl0IHRoaXMuZm9sbG93UmVxdWVzdHNSZXBvc2l0b3J5LmRlbGV0ZSh7XG5cdFx0XHRmb2xsb3dlZUlkOiBmb2xsb3dlZS5pZCxcblx0XHRcdGZvbGxvd2VySWQ6IGZvbGxvd2VyLmlkLFxuXHRcdH0pO1xuXG5cdFx0Y29uc3QgZm9sbG93UmVxdWVzdCA9IGF3YWl0IHRoaXMuZm9sbG93UmVxdWVzdHNSZXBvc2l0b3J5Lmluc2VydE9uZSh7XG5cdFx0XHRpZDogdGhpcy5pZFNlcnZpY2UuZ2VuKCksXG5cdFx0XHRmb2xsb3dlcklkOiBmb2xsb3dlci5pZCxcblx0XHRcdGZvbGxvd2VlSWQ6IGZvbGxvd2VlLmlkLFxuXHRcdFx0cmVxdWVzdElkLFxuXHRcdFx0d2l0aFJlcGxpZXMsXG5cblx0XHRcdC8vIOmdnuato+imj+WMllxuXHRcdFx0Zm9sbG93ZXJIb3N0OiBmb2xsb3dlci5ob3N0LFxuXHRcdFx0Zm9sbG93ZXJJbmJveDogdGhpcy51c2VyRW50aXR5U2VydmljZS5pc1JlbW90ZVVzZXIoZm9sbG93ZXIpID8gZm9sbG93ZXIuaW5ib3ggOiB1bmRlZmluZWQsXG5cdFx0XHRmb2xsb3dlclNoYXJlZEluYm94OiB0aGlzLnVzZXJFbnRpdHlTZXJ2aWNlLmlzUmVtb3RlVXNlcihmb2xsb3dlcikgPyBmb2xsb3dlci5zaGFyZWRJbmJveCA6IHVuZGVmaW5lZCxcblx0XHRcdGZvbGxvd2VlSG9zdDogZm9sbG93ZWUuaG9zdCxcblx0XHRcdGZvbGxvd2VlSW5ib3g6IHRoaXMudXNlckVudGl0eVNlcnZpY2UuaXNSZW1vdGVVc2VyKGZvbGxvd2VlKSA/IGZvbGxvd2VlLmluYm94IDogdW5kZWZpbmVkLFxuXHRcdFx0Zm9sbG93ZWVTaGFyZWRJbmJveDogdGhpcy51c2VyRW50aXR5U2VydmljZS5pc1JlbW90ZVVzZXIoZm9sbG93ZWUpID8gZm9sbG93ZWUuc2hhcmVkSW5ib3ggOiB1bmRlZmluZWQsXG5cdFx0fSk7XG5cblx0XHQvLyBQdWJsaXNoIHJlY2VpdmVSZXF1ZXN0IGV2ZW50XG5cdFx0aWYgKHRoaXMudXNlckVudGl0eVNlcnZpY2UuaXNMb2NhbFVzZXIoZm9sbG93ZWUpKSB7XG5cdFx0XHR0aGlzLnVzZXJFbnRpdHlTZXJ2aWNlLnBhY2soZm9sbG93ZXIuaWQsIGZvbGxvd2VlKS50aGVuKHBhY2tlZCA9PiB0aGlzLmdsb2JhbEV2ZW50U2VydmljZS5wdWJsaXNoTWFpblN0cmVhbShmb2xsb3dlZS5pZCwgJ3JlY2VpdmVGb2xsb3dSZXF1ZXN0JywgcGFja2VkKSk7XG5cblx0XHRcdHRoaXMudXNlckVudGl0eVNlcnZpY2UucGFjayhmb2xsb3dlZS5pZCwgZm9sbG93ZWUsIHtcblx0XHRcdFx0c2NoZW1hOiAnTWVEZXRhaWxlZCcsXG5cdFx0XHR9KS50aGVuKHBhY2tlZCA9PiB0aGlzLmdsb2JhbEV2ZW50U2VydmljZS5wdWJsaXNoTWFpblN0cmVhbShmb2xsb3dlZS5pZCwgJ21lVXBkYXRlZCcsIHBhY2tlZCkpO1xuXG5cdFx0XHQvLyDpgJrnn6XjgpLkvZzmiJBcblx0XHRcdHRoaXMubm90aWZpY2F0aW9uU2VydmljZS5jcmVhdGVOb3RpZmljYXRpb24oZm9sbG93ZWUuaWQsICdyZWNlaXZlRm9sbG93UmVxdWVzdCcsIHtcblx0XHRcdH0sIGZvbGxvd2VyLmlkKTtcblx0XHR9XG5cblx0XHRpZiAodGhpcy51c2VyRW50aXR5U2VydmljZS5pc0xvY2FsVXNlcihmb2xsb3dlcikgJiYgdGhpcy51c2VyRW50aXR5U2VydmljZS5pc1JlbW90ZVVzZXIoZm9sbG93ZWUpKSB7XG5cdFx0XHRjb25zdCBjb250ZW50ID0gdGhpcy5hcFJlbmRlcmVyU2VydmljZS5hZGRDb250ZXh0KHRoaXMuYXBSZW5kZXJlclNlcnZpY2UucmVuZGVyRm9sbG93KGZvbGxvd2VyIGFzIE1pUGFydGlhbExvY2FsVXNlciwgZm9sbG93ZWUgYXMgTWlQYXJ0aWFsUmVtb3RlVXNlciwgcmVxdWVzdElkID8/IGAke3RoaXMuY29uZmlnLnVybH0vZm9sbG93cy8ke2ZvbGxvd1JlcXVlc3QuaWR9YCkpO1xuXHRcdFx0dGhpcy5xdWV1ZVNlcnZpY2UuZGVsaXZlcihmb2xsb3dlciwgY29udGVudCwgZm9sbG93ZWUuaW5ib3gsIGZhbHNlKTtcblx0XHR9XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIGNhbmNlbEZvbGxvd1JlcXVlc3QoXG5cdFx0Zm9sbG93ZWU6IHtcblx0XHRcdGlkOiBNaVVzZXJbJ2lkJ107IGhvc3Q6IE1pVXNlclsnaG9zdCddOyB1cmk6IE1pVXNlclsnaG9zdCddOyBpbmJveDogTWlVc2VyWydpbmJveCddXG5cdFx0fSxcblx0XHRmb2xsb3dlcjoge1xuXHRcdFx0aWQ6IE1pVXNlclsnaWQnXTsgaG9zdDogTWlVc2VyWydob3N0J107IHVyaTogTWlVc2VyWydob3N0J11cblx0XHR9LFxuXHQpOiBQcm9taXNlPHZvaWQ+IHtcblx0XHRpZiAodGhpcy51c2VyRW50aXR5U2VydmljZS5pc1JlbW90ZVVzZXIoZm9sbG93ZWUpKSB7XG5cdFx0XHRjb25zdCBjb250ZW50ID0gdGhpcy5hcFJlbmRlcmVyU2VydmljZS5hZGRDb250ZXh0KHRoaXMuYXBSZW5kZXJlclNlcnZpY2UucmVuZGVyVW5kbyh0aGlzLmFwUmVuZGVyZXJTZXJ2aWNlLnJlbmRlckZvbGxvdyhmb2xsb3dlciBhcyBNaVBhcnRpYWxMb2NhbFVzZXIgfCBNaVBhcnRpYWxSZW1vdGVVc2VyLCBmb2xsb3dlZSBhcyBNaVBhcnRpYWxSZW1vdGVVc2VyKSwgZm9sbG93ZXIpKTtcblxuXHRcdFx0aWYgKHRoaXMudXNlckVudGl0eVNlcnZpY2UuaXNMb2NhbFVzZXIoZm9sbG93ZXIpKSB7IC8vIOacrOadpeOBk+OBruODgeOCp+ODg+OCr+OBr+S4jeimgeOBoOOBkeOBqVRT44Gr5oCS44KJ44KM44KL44Gu44GnXG5cdFx0XHRcdHRoaXMucXVldWVTZXJ2aWNlLmRlbGl2ZXIoZm9sbG93ZXIsIGNvbnRlbnQsIGZvbGxvd2VlLmluYm94LCBmYWxzZSk7XG5cdFx0XHR9XG5cdFx0fVxuXG5cdFx0Y29uc3QgcmVxdWVzdEV4aXN0ID0gYXdhaXQgdGhpcy5mb2xsb3dSZXF1ZXN0c1JlcG9zaXRvcnkuZXhpc3RzKHtcblx0XHRcdHdoZXJlOiB7XG5cdFx0XHRcdGZvbGxvd2VlSWQ6IGZvbGxvd2VlLmlkLFxuXHRcdFx0XHRmb2xsb3dlcklkOiBmb2xsb3dlci5pZCxcblx0XHRcdH0sXG5cdFx0fSk7XG5cblx0XHRpZiAoIXJlcXVlc3RFeGlzdCkge1xuXHRcdFx0dGhyb3cgbmV3IElkZW50aWZpYWJsZUVycm9yKCcxNzQ0NzA5MS1jZTA3LTQ2ZGQtYjMzMS1jMWZkNGYxNWIxZTcnLCAncmVxdWVzdCBub3QgZm91bmQnKTtcblx0XHR9XG5cblx0XHRhd2FpdCB0aGlzLmZvbGxvd1JlcXVlc3RzUmVwb3NpdG9yeS5kZWxldGUoe1xuXHRcdFx0Zm9sbG93ZWVJZDogZm9sbG93ZWUuaWQsXG5cdFx0XHRmb2xsb3dlcklkOiBmb2xsb3dlci5pZCxcblx0XHR9KTtcblxuXHRcdHRoaXMudXNlckVudGl0eVNlcnZpY2UucGFjayhmb2xsb3dlZS5pZCwgZm9sbG93ZWUsIHtcblx0XHRcdHNjaGVtYTogJ01lRGV0YWlsZWQnLFxuXHRcdH0pLnRoZW4ocGFja2VkID0+IHRoaXMuZ2xvYmFsRXZlbnRTZXJ2aWNlLnB1Ymxpc2hNYWluU3RyZWFtKGZvbGxvd2VlLmlkLCAnbWVVcGRhdGVkJywgcGFja2VkKSk7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIGFjY2VwdEZvbGxvd1JlcXVlc3QoXG5cdFx0Zm9sbG93ZWU6IHtcblx0XHRcdGlkOiBNaVVzZXJbJ2lkJ107IGhvc3Q6IE1pVXNlclsnaG9zdCddOyB1cmk6IE1pVXNlclsnaG9zdCddOyBpbmJveDogTWlVc2VyWydpbmJveCddOyBzaGFyZWRJbmJveDogTWlVc2VyWydzaGFyZWRJbmJveCddO1xuXHRcdH0sXG5cdFx0Zm9sbG93ZXI6IE1pVXNlcixcblx0KTogUHJvbWlzZTx2b2lkPiB7XG5cdFx0Y29uc3QgcmVxdWVzdCA9IGF3YWl0IHRoaXMuZm9sbG93UmVxdWVzdHNSZXBvc2l0b3J5LmZpbmRPbmVCeSh7XG5cdFx0XHRmb2xsb3dlZUlkOiBmb2xsb3dlZS5pZCxcblx0XHRcdGZvbGxvd2VySWQ6IGZvbGxvd2VyLmlkLFxuXHRcdH0pO1xuXG5cdFx0aWYgKHJlcXVlc3QgPT0gbnVsbCkge1xuXHRcdFx0dGhyb3cgbmV3IElkZW50aWZpYWJsZUVycm9yKCc4ODg0YzJkZC01Nzk1LTRhYzktYjI3ZS02YTAxZDM4MTkwZjknLCAnTm8gZm9sbG93IHJlcXVlc3QuJyk7XG5cdFx0fVxuXG5cdFx0YXdhaXQgdGhpcy5pbnNlcnRGb2xsb3dpbmdEb2MoZm9sbG93ZWUsIGZvbGxvd2VyLCBmYWxzZSwgcmVxdWVzdC53aXRoUmVwbGllcyk7XG5cblx0XHRpZiAodGhpcy51c2VyRW50aXR5U2VydmljZS5pc1JlbW90ZVVzZXIoZm9sbG93ZXIpICYmIHRoaXMudXNlckVudGl0eVNlcnZpY2UuaXNMb2NhbFVzZXIoZm9sbG93ZWUpKSB7XG5cdFx0XHR0aGlzLmRlbGl2ZXJBY2NlcHQoZm9sbG93ZXIsIGZvbGxvd2VlIGFzIE1pUGFydGlhbExvY2FsVXNlciwgcmVxdWVzdC5yZXF1ZXN0SWQgPz8gdW5kZWZpbmVkKTtcblx0XHR9XG5cblx0XHR0aGlzLnVzZXJFbnRpdHlTZXJ2aWNlLnBhY2soZm9sbG93ZWUuaWQsIGZvbGxvd2VlLCB7XG5cdFx0XHRzY2hlbWE6ICdNZURldGFpbGVkJyxcblx0XHR9KS50aGVuKHBhY2tlZCA9PiB0aGlzLmdsb2JhbEV2ZW50U2VydmljZS5wdWJsaXNoTWFpblN0cmVhbShmb2xsb3dlZS5pZCwgJ21lVXBkYXRlZCcsIHBhY2tlZCkpO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyBhY2NlcHRBbGxGb2xsb3dSZXF1ZXN0cyhcblx0XHR1c2VyOiB7XG5cdFx0XHRpZDogTWlVc2VyWydpZCddOyBob3N0OiBNaVVzZXJbJ2hvc3QnXTsgdXJpOiBNaVVzZXJbJ2hvc3QnXTsgaW5ib3g6IE1pVXNlclsnaW5ib3gnXTsgc2hhcmVkSW5ib3g6IE1pVXNlclsnc2hhcmVkSW5ib3gnXTtcblx0XHR9LFxuXHQpOiBQcm9taXNlPHZvaWQ+IHtcblx0XHRjb25zdCByZXF1ZXN0cyA9IGF3YWl0IHRoaXMuZm9sbG93UmVxdWVzdHNSZXBvc2l0b3J5LmZpbmRCeSh7XG5cdFx0XHRmb2xsb3dlZUlkOiB1c2VyLmlkLFxuXHRcdH0pO1xuXG5cdFx0Zm9yIChjb25zdCByZXF1ZXN0IG9mIHJlcXVlc3RzKSB7XG5cdFx0XHRjb25zdCBmb2xsb3dlciA9IGF3YWl0IHRoaXMudXNlcnNSZXBvc2l0b3J5LmZpbmRPbmVCeU9yRmFpbCh7IGlkOiByZXF1ZXN0LmZvbGxvd2VySWQgfSk7XG5cdFx0XHR0aGlzLmFjY2VwdEZvbGxvd1JlcXVlc3QodXNlciwgZm9sbG93ZXIpO1xuXHRcdH1cblx0fVxuXG5cdC8qKlxuXHQgKiBBUEkgZm9sbG93aW5nL3JlcXVlc3QvcmVqZWN0XG5cdCAqL1xuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIHJlamVjdEZvbGxvd1JlcXVlc3QodXNlcjogTG9jYWwsIGZvbGxvd2VyOiBCb3RoKTogUHJvbWlzZTx2b2lkPiB7XG5cdFx0aWYgKHRoaXMudXNlckVudGl0eVNlcnZpY2UuaXNSZW1vdGVVc2VyKGZvbGxvd2VyKSkge1xuXHRcdFx0dGhpcy5kZWxpdmVyUmVqZWN0KHVzZXIsIGZvbGxvd2VyKTtcblx0XHR9XG5cblx0XHRhd2FpdCB0aGlzLnJlbW92ZUZvbGxvd1JlcXVlc3QodXNlciwgZm9sbG93ZXIpO1xuXG5cdFx0aWYgKHRoaXMudXNlckVudGl0eVNlcnZpY2UuaXNMb2NhbFVzZXIoZm9sbG93ZXIpKSB7XG5cdFx0XHR0aGlzLnB1Ymxpc2hVbmZvbGxvdyh1c2VyLCBmb2xsb3dlcik7XG5cdFx0fVxuXHR9XG5cblx0LyoqXG5cdCAqIEFQSSBmb2xsb3dpbmcvcmVqZWN0XG5cdCAqL1xuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIHJlamVjdEZvbGxvdyh1c2VyOiBMb2NhbCwgZm9sbG93ZXI6IEJvdGgpOiBQcm9taXNlPHZvaWQ+IHtcblx0XHRpZiAodGhpcy51c2VyRW50aXR5U2VydmljZS5pc1JlbW90ZVVzZXIoZm9sbG93ZXIpKSB7XG5cdFx0XHR0aGlzLmRlbGl2ZXJSZWplY3QodXNlciwgZm9sbG93ZXIpO1xuXHRcdH1cblxuXHRcdGF3YWl0IHRoaXMucmVtb3ZlRm9sbG93KHVzZXIsIGZvbGxvd2VyKTtcblxuXHRcdGlmICh0aGlzLnVzZXJFbnRpdHlTZXJ2aWNlLmlzTG9jYWxVc2VyKGZvbGxvd2VyKSkge1xuXHRcdFx0dGhpcy5wdWJsaXNoVW5mb2xsb3codXNlciwgZm9sbG93ZXIpO1xuXHRcdH1cblx0fVxuXG5cdC8qKlxuXHQgKiBBUCBSZWplY3QvRm9sbG93XG5cdCAqL1xuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIHJlbW90ZVJlamVjdChhY3RvcjogUmVtb3RlLCBmb2xsb3dlcjogTG9jYWwpOiBQcm9taXNlPHZvaWQ+IHtcblx0XHRhd2FpdCB0aGlzLnJlbW92ZUZvbGxvd1JlcXVlc3QoYWN0b3IsIGZvbGxvd2VyKTtcblx0XHRhd2FpdCB0aGlzLnJlbW92ZUZvbGxvdyhhY3RvciwgZm9sbG93ZXIpO1xuXHRcdHRoaXMucHVibGlzaFVuZm9sbG93KGFjdG9yLCBmb2xsb3dlcik7XG5cdH1cblxuXHQvKipcblx0ICogUmVtb3ZlIGZvbGxvdyByZXF1ZXN0IHJlY29yZFxuXHQgKi9cblx0QGJpbmRUaGlzXG5cdHByaXZhdGUgYXN5bmMgcmVtb3ZlRm9sbG93UmVxdWVzdChmb2xsb3dlZTogQm90aCwgZm9sbG93ZXI6IEJvdGgpOiBQcm9taXNlPHZvaWQ+IHtcblx0XHRjb25zdCByZXF1ZXN0ID0gYXdhaXQgdGhpcy5mb2xsb3dSZXF1ZXN0c1JlcG9zaXRvcnkuZmluZE9uZUJ5KHtcblx0XHRcdGZvbGxvd2VlSWQ6IGZvbGxvd2VlLmlkLFxuXHRcdFx0Zm9sbG93ZXJJZDogZm9sbG93ZXIuaWQsXG5cdFx0fSk7XG5cblx0XHRpZiAoIXJlcXVlc3QpIHJldHVybjtcblxuXHRcdGF3YWl0IHRoaXMuZm9sbG93UmVxdWVzdHNSZXBvc2l0b3J5LmRlbGV0ZShyZXF1ZXN0LmlkKTtcblx0fVxuXG5cdC8qKlxuXHQgKiBSZW1vdmUgZm9sbG93IHJlY29yZFxuXHQgKi9cblx0QGJpbmRUaGlzXG5cdHByaXZhdGUgYXN5bmMgcmVtb3ZlRm9sbG93KGZvbGxvd2VlOiBCb3RoLCBmb2xsb3dlcjogQm90aCk6IFByb21pc2U8dm9pZD4ge1xuXHRcdGNvbnN0IGZvbGxvd2luZyA9IGF3YWl0IHRoaXMuZm9sbG93aW5nc1JlcG9zaXRvcnkuZmluZE9uZSh7XG5cdFx0XHRyZWxhdGlvbnM6IHtcblx0XHRcdFx0Zm9sbG93ZWU6IHRydWUsXG5cdFx0XHRcdGZvbGxvd2VyOiB0cnVlLFxuXHRcdFx0fSxcblx0XHRcdHdoZXJlOiB7XG5cdFx0XHRcdGZvbGxvd2VlSWQ6IGZvbGxvd2VlLmlkLFxuXHRcdFx0XHRmb2xsb3dlcklkOiBmb2xsb3dlci5pZCxcblx0XHRcdH0sXG5cdFx0fSk7XG5cblx0XHRpZiAoIWZvbGxvd2luZyB8fCAhZm9sbG93aW5nLmZvbGxvd2VlIHx8ICFmb2xsb3dpbmcuZm9sbG93ZXIpIHJldHVybjtcblxuXHRcdGF3YWl0IHRoaXMuZm9sbG93aW5nc1JlcG9zaXRvcnkuZGVsZXRlKGZvbGxvd2luZy5pZCk7XG5cblx0XHR0aGlzLmRlY3JlbWVudEZvbGxvd2luZyhmb2xsb3dpbmcuZm9sbG93ZXIsIGZvbGxvd2luZy5mb2xsb3dlZSk7XG5cdH1cblxuXHQvKipcblx0ICogRGVsaXZlciBSZWplY3QgdG8gcmVtb3RlXG5cdCAqL1xuXHRAYmluZFRoaXNcblx0cHJpdmF0ZSBhc3luYyBkZWxpdmVyUmVqZWN0KGZvbGxvd2VlOiBMb2NhbCwgZm9sbG93ZXI6IFJlbW90ZSk6IFByb21pc2U8dm9pZD4ge1xuXHRcdGNvbnN0IHJlcXVlc3QgPSBhd2FpdCB0aGlzLmZvbGxvd1JlcXVlc3RzUmVwb3NpdG9yeS5maW5kT25lQnkoe1xuXHRcdFx0Zm9sbG93ZWVJZDogZm9sbG93ZWUuaWQsXG5cdFx0XHRmb2xsb3dlcklkOiBmb2xsb3dlci5pZCxcblx0XHR9KTtcblxuXHRcdGNvbnN0IGNvbnRlbnQgPSB0aGlzLmFwUmVuZGVyZXJTZXJ2aWNlLmFkZENvbnRleHQodGhpcy5hcFJlbmRlcmVyU2VydmljZS5yZW5kZXJSZWplY3QodGhpcy5hcFJlbmRlcmVyU2VydmljZS5yZW5kZXJGb2xsb3coZm9sbG93ZXIsIGZvbGxvd2VlLCByZXF1ZXN0Py5yZXF1ZXN0SWQgPz8gdW5kZWZpbmVkKSwgZm9sbG93ZWUpKTtcblx0XHR0aGlzLnF1ZXVlU2VydmljZS5kZWxpdmVyKGZvbGxvd2VlLCBjb250ZW50LCBmb2xsb3dlci5pbmJveCwgZmFsc2UpO1xuXHR9XG5cblx0LyoqXG5cdCAqIFB1Ymxpc2ggdW5mb2xsb3cgdG8gbG9jYWxcblx0ICovXG5cdEBiaW5kVGhpc1xuXHRwcml2YXRlIGFzeW5jIHB1Ymxpc2hVbmZvbGxvdyhmb2xsb3dlZTogQm90aCwgZm9sbG93ZXI6IExvY2FsKTogUHJvbWlzZTx2b2lkPiB7XG5cdFx0Y29uc3QgcGFja2VkRm9sbG93ZWUgPSBhd2FpdCB0aGlzLnVzZXJFbnRpdHlTZXJ2aWNlLnBhY2soZm9sbG93ZWUuaWQsIGZvbGxvd2VyLCB7XG5cdFx0XHRzY2hlbWE6ICdVc2VyRGV0YWlsZWROb3RNZScsXG5cdFx0fSk7XG5cblx0XHR0aGlzLmdsb2JhbEV2ZW50U2VydmljZS5wdWJsaXNoTWFpblN0cmVhbShmb2xsb3dlci5pZCwgJ3VuZm9sbG93JywgcGFja2VkRm9sbG93ZWUpO1xuXHRcdHRoaXMud2ViaG9va1NlcnZpY2UuZW5xdWV1ZVVzZXJXZWJob29rKGZvbGxvd2VyLmlkLCAndW5mb2xsb3cnLCB7IHVzZXI6IHBhY2tlZEZvbGxvd2VlIH0pO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBnZXRGb2xsb3dlZXModXNlcklkOiBNaVVzZXJbJ2lkJ10pIHtcblx0XHRyZXR1cm4gdGhpcy5mb2xsb3dpbmdzUmVwb3NpdG9yeS5jcmVhdGVRdWVyeUJ1aWxkZXIoJ2ZvbGxvd2luZycpXG5cdFx0XHQuc2VsZWN0KCdmb2xsb3dpbmcuZm9sbG93ZWVJZCcpXG5cdFx0XHQud2hlcmUoJ2ZvbGxvd2luZy5mb2xsb3dlcklkID0gOmZvbGxvd2VySWQnLCB7IGZvbGxvd2VySWQ6IHVzZXJJZCB9KVxuXHRcdFx0LmdldE1hbnkoKTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgaXNGb2xsb3dpbmcoZm9sbG93ZXJJZDogTWlVc2VyWydpZCddLCBmb2xsb3dlZUlkOiBNaVVzZXJbJ2lkJ10pIHtcblx0XHRyZXR1cm4gdGhpcy5mb2xsb3dpbmdzUmVwb3NpdG9yeS5leGlzdHMoe1xuXHRcdFx0d2hlcmU6IHtcblx0XHRcdFx0Zm9sbG93ZXJJZCxcblx0XHRcdFx0Zm9sbG93ZWVJZCxcblx0XHRcdH0sXG5cdFx0fSk7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIGlzTXV0dWFsKGFVc2VySWQ6IE1pVXNlclsnaWQnXSwgYlVzZXJJZDogTWlVc2VyWydpZCddKSB7XG5cdFx0Y29uc3QgY291bnQgPSBhd2FpdCB0aGlzLmZvbGxvd2luZ3NSZXBvc2l0b3J5LmNyZWF0ZVF1ZXJ5QnVpbGRlcignZm9sbG93aW5nJylcblx0XHRcdC53aGVyZShuZXcgQnJhY2tldHMocWIgPT4ge1xuXHRcdFx0XHRxYi53aGVyZSgnZm9sbG93aW5nLmZvbGxvd2VySWQgPSA6YVVzZXJJZCcsIHsgYVVzZXJJZCB9KVxuXHRcdFx0XHRcdC5hbmRXaGVyZSgnZm9sbG93aW5nLmZvbGxvd2VlSWQgPSA6YlVzZXJJZCcsIHsgYlVzZXJJZCB9KTtcblx0XHRcdH0pKVxuXHRcdFx0Lm9yV2hlcmUobmV3IEJyYWNrZXRzKHFiID0+IHtcblx0XHRcdFx0cWIud2hlcmUoJ2ZvbGxvd2luZy5mb2xsb3dlcklkID0gOmJVc2VySWQnLCB7IGJVc2VySWQgfSlcblx0XHRcdFx0XHQuYW5kV2hlcmUoJ2ZvbGxvd2luZy5mb2xsb3dlZUlkID0gOmFVc2VySWQnLCB7IGFVc2VySWQgfSk7XG5cdFx0XHR9KSlcblx0XHRcdC5nZXRDb3VudCgpO1xuXG5cdFx0cmV0dXJuIGNvdW50ID09PSAyO1xuXHR9XG59XG4iXSwibmFtZXMiOlsiSW5qZWN0IiwiSW5qZWN0YWJsZSIsIk1vZHVsZVJlZiIsIkJyYWNrZXRzIiwiSXNOdWxsIiwiSWRlbnRpZmlhYmxlRXJyb3IiLCJRdWV1ZVNlcnZpY2UiLCJQZXJVc2VyRm9sbG93aW5nQ2hhcnQiLCJHbG9iYWxFdmVudFNlcnZpY2UiLCJJZFNlcnZpY2UiLCJpc0R1cGxpY2F0ZUtleVZhbHVlRXJyb3IiLCJJbnN0YW5jZUNoYXJ0IiwiRmVkZXJhdGVkSW5zdGFuY2VTZXJ2aWNlIiwiVXNlcldlYmhvb2tTZXJ2aWNlIiwiTm90aWZpY2F0aW9uU2VydmljZSIsIkRJIiwiVXNlckVudGl0eVNlcnZpY2UiLCJBcFJlbmRlcmVyU2VydmljZSIsImJpbmRUaGlzIiwiQ2FjaGVTZXJ2aWNlIiwiQWNjb3VudE1vdmVTZXJ2aWNlIiwiVXRpbGl0eVNlcnZpY2UiLCJMb2dnZXIiLCJsb2dnZXIiLCJVc2VyRm9sbG93aW5nU2VydmljZSIsInVzZXJCbG9ja2luZ1NlcnZpY2UiLCJtb2R1bGVSZWYiLCJjb25maWciLCJtZXRhIiwidXNlcnNSZXBvc2l0b3J5IiwidXNlclByb2ZpbGVzUmVwb3NpdG9yeSIsImZvbGxvd2luZ3NSZXBvc2l0b3J5IiwiZm9sbG93UmVxdWVzdHNSZXBvc2l0b3J5IiwiaW5zdGFuY2VzUmVwb3NpdG9yeSIsImNhY2hlU2VydmljZSIsInV0aWxpdHlTZXJ2aWNlIiwidXNlckVudGl0eVNlcnZpY2UiLCJpZFNlcnZpY2UiLCJxdWV1ZVNlcnZpY2UiLCJnbG9iYWxFdmVudFNlcnZpY2UiLCJub3RpZmljYXRpb25TZXJ2aWNlIiwiZmVkZXJhdGVkSW5zdGFuY2VTZXJ2aWNlIiwid2ViaG9va1NlcnZpY2UiLCJhcFJlbmRlcmVyU2VydmljZSIsImFjY291bnRNb3ZlU2VydmljZSIsInBlclVzZXJGb2xsb3dpbmdDaGFydCIsImluc3RhbmNlQ2hhcnQiLCJvbk1vZHVsZUluaXQiLCJnZXQiLCJkZWxpdmVyQWNjZXB0IiwiZm9sbG93ZXIiLCJmb2xsb3dlZSIsInJlcXVlc3RJZCIsImNvbnRlbnQiLCJhZGRDb250ZXh0IiwicmVuZGVyQWNjZXB0IiwicmVuZGVyRm9sbG93IiwiZGVsaXZlciIsImluYm94IiwiZm9sbG93IiwiX2ZvbGxvd2VyIiwiX2ZvbGxvd2VlIiwic2lsZW50Iiwid2l0aFJlcGxpZXMiLCJQcm9taXNlIiwiYWxsIiwiZmluZE9uZUJ5T3JGYWlsIiwiaWQiLCJpc1JlbW90ZVVzZXIiLCJFcnJvciIsImJsb2NraW5nIiwiYmxvY2tlZCIsImNoZWNrQmxvY2tlZCIsImlzTG9jYWxVc2VyIiwicmVuZGVyUmVqZWN0IiwidW5ibG9jayIsImV4aXN0cyIsIndoZXJlIiwiZm9sbG93ZXJJZCIsImZvbGxvd2VlSWQiLCJmb2xsb3dlZVByb2ZpbGUiLCJ1c2VySWQiLCJpc0xvY2tlZCIsImNhcmVmdWxCb3QiLCJpc0JvdCIsInByb2Nlc3MiLCJlbnYiLCJGT1JDRV9GT0xMT1dfUkVNT1RFX1VTRVJfRk9SX1RFU1RJTkciLCJpc1NpbGVuY2VkSG9zdCIsInNpbGVuY2VkSG9zdHMiLCJob3N0IiwiYXV0b0FjY2VwdCIsImlzRm9sbG93aW5nIiwiYXV0b0FjY2VwdEZvbGxvd2VkIiwiaXNGb2xsb3dlZCIsInZhbGlkYXRlQWxzb0tub3duQXMiLCJvbGRTcmMiLCJuZXdTcmMiLCJjcmVhdGVGb2xsb3dSZXF1ZXN0IiwiaW5zZXJ0Rm9sbG93aW5nRG9jIiwiYWxyZWFkeUZvbGxvd2VkIiwiaW5zZXJ0IiwiZ2VuIiwiZm9sbG93ZXJIb3N0IiwiZm9sbG93ZXJJbmJveCIsImZvbGxvd2VyU2hhcmVkSW5ib3giLCJzaGFyZWRJbmJveCIsImZvbGxvd2VlSG9zdCIsImZvbGxvd2VlSW5ib3giLCJmb2xsb3dlZVNoYXJlZEluYm94IiwiY2F0Y2giLCJlcnIiLCJpbmZvIiwidXNlckZvbGxvd2luZ3NDYWNoZSIsInJlZnJlc2giLCJyZXF1ZXN0RXhpc3QiLCJkZWxldGUiLCJwcm9maWxlIiwidXNlclByb2ZpbGVDYWNoZSIsImZldGNoIiwiY3JlYXRlTm90aWZpY2F0aW9uIiwibWVzc2FnZSIsImZvbGxvd2VkTWVzc2FnZSIsInB1Ymxpc2hJbnRlcm5hbEV2ZW50IiwiZm9sbG93ZWVVc2VyIiwiZm9sbG93ZXJVc2VyIiwibW92ZWRUb1VyaSIsImluY3JlbWVudCIsImVuYWJsZVN0YXRzRm9yRmVkZXJhdGVkSW5zdGFuY2VzIiwiZmV0Y2hPclJlZ2lzdGVyIiwidGhlbiIsImkiLCJlbmFibGVDaGFydHNGb3JGZWRlcmF0ZWRJbnN0YW5jZXMiLCJ1cGRhdGVGb2xsb3dpbmciLCJ1cGRhdGVGb2xsb3dlcnMiLCJ1cGRhdGUiLCJwYWNrIiwic2NoZW1hIiwicGFja2VkIiwicHVibGlzaE1haW5TdHJlYW0iLCJlbnF1ZXVlVXNlcldlYmhvb2siLCJ1c2VyIiwidW5mb2xsb3ciLCJmb2xsb3dpbmciLCJmaW5kT25lIiwicmVsYXRpb25zIiwid2FybiIsImRlY3JlbWVudEZvbGxvd2luZyIsInJlbmRlclVuZG8iLCJkZWNyZW1lbnQiLCJub25Nb3ZlZEZvbGxvd2VlcyIsImNvdW50Iiwibm9uTW92ZWRGb2xsb3dlcnMiLCJmb2xsb3dpbmdDb3VudCIsImZvbGxvd2Vyc0NvdW50IiwiZm9sbG93UmVxdWVzdCIsImluc2VydE9uZSIsInVuZGVmaW5lZCIsInVybCIsImNhbmNlbEZvbGxvd1JlcXVlc3QiLCJhY2NlcHRGb2xsb3dSZXF1ZXN0IiwicmVxdWVzdCIsImZpbmRPbmVCeSIsImFjY2VwdEFsbEZvbGxvd1JlcXVlc3RzIiwicmVxdWVzdHMiLCJmaW5kQnkiLCJyZWplY3RGb2xsb3dSZXF1ZXN0IiwiZGVsaXZlclJlamVjdCIsInJlbW92ZUZvbGxvd1JlcXVlc3QiLCJwdWJsaXNoVW5mb2xsb3ciLCJyZWplY3RGb2xsb3ciLCJyZW1vdmVGb2xsb3ciLCJyZW1vdGVSZWplY3QiLCJhY3RvciIsInBhY2tlZEZvbGxvd2VlIiwiZ2V0Rm9sbG93ZWVzIiwiY3JlYXRlUXVlcnlCdWlsZGVyIiwic2VsZWN0IiwiZ2V0TWFueSIsImlzTXV0dWFsIiwiYVVzZXJJZCIsImJVc2VySWQiLCJxYiIsImFuZFdoZXJlIiwib3JXaGVyZSIsImdldENvdW50Il0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLE1BQU0sRUFBRUMsVUFBVSxRQUFzQixpQkFBaUI7QUFDbEUsU0FBU0MsU0FBUyxRQUFRLGVBQWU7QUFDekMsU0FBU0MsUUFBUSxFQUFFQyxNQUFNLFFBQVEsVUFBVTtBQUUzQyxTQUFTQyxpQkFBaUIsUUFBUSxnQ0FBK0I7QUFDakUsU0FBU0MsWUFBWSxRQUFRLG9CQUF5QjtBQUN0RCxPQUFPQywyQkFBMkIsdUNBQTRDO0FBQzlFLFNBQVNDLGtCQUFrQixRQUFRLDBCQUErQjtBQUNsRSxTQUFTQyxTQUFTLFFBQVEsaUJBQXNCO0FBQ2hELFNBQVNDLHdCQUF3QixRQUFRLDBDQUF5QztBQUNsRixPQUFPQyxtQkFBbUIsNkJBQWtDO0FBQzVELFNBQVNDLHdCQUF3QixRQUFRLGdDQUFxQztBQUM5RSxTQUFTQyxrQkFBa0IsUUFBUSwwQkFBK0I7QUFDbEUsU0FBU0MsbUJBQW1CLFFBQVEsMkJBQWdDO0FBQ3BFLFNBQVNDLEVBQUUsUUFBUSxtQkFBa0I7QUFFckMsU0FBU0MsaUJBQWlCLFFBQVEsa0NBQXVDO0FBQ3pFLFNBQVNDLGlCQUFpQixRQUFRLHFDQUEwQztBQUM1RSxTQUFTQyxRQUFRLFFBQVEsbUJBQWtCO0FBRTNDLFNBQVNDLFlBQVksUUFBUSxvQkFBeUI7QUFFdEQsU0FBU0Msa0JBQWtCLFFBQVEsMEJBQStCO0FBQ2xFLFNBQVNDLGNBQWMsUUFBUSxzQkFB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