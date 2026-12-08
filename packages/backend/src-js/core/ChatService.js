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
import { Brackets } from "typeorm";
import { DI } from "../di-symbols.js";
import { QueueService } from "./QueueService.js";
import { IdService } from "./IdService.js";
import { GlobalEventService } from "./GlobalEventService.js";
import { UserEntityService } from "./entities/UserEntityService.js";
import { ChatEntityService } from "./entities/ChatEntityService.js";
import { ApRendererService } from "./activitypub/ApRendererService.js";
import { PushNotificationService } from "./PushNotificationService.js";
import { bindThis } from "../decorators.js";
import { UserBlockingService } from "./UserBlockingService.js";
import { QueryService } from "./QueryService.js";
import { RoleService } from "./RoleService.js";
import { UserFollowingService } from "./UserFollowingService.js";
import { sqlLikeEscape } from "../misc/sql-like-escape.js";
import { CustomEmojiService } from "./CustomEmojiService.js";
import { emojiRegex } from "../misc/emoji-regex.js";
import { NotificationService } from "./NotificationService.js";
import { ModerationLogService } from "./ModerationLogService.js";
const MAX_ROOM_MEMBERS = 50;
const MAX_REACTIONS_PER_MESSAGE = 100;
const isCustomEmojiRegexp = /^:([\w+-]+)(?:@\.)?:$/;
// TODO: ReactionServiceのやつと共通化
function normalizeEmojiString(x) {
    const match = emojiRegex.exec(x);
    if (match) {
        // 合字を含む1つの絵文字
        const unicode = match[0];
        // 異体字セレクタ除去
        return unicode.match('\u200d') ? unicode : unicode.replace(/\ufe0f/g, '');
    } else {
        throw new Error('invalid emoji');
    }
}
export class ChatService {
    config;
    redisClient;
    usersRepository;
    chatMessagesRepository;
    chatApprovalsRepository;
    chatRoomsRepository;
    chatRoomInvitationsRepository;
    chatRoomMembershipsRepository;
    mutingsRepository;
    userEntityService;
    chatEntityService;
    idService;
    globalEventService;
    apRendererService;
    queueService;
    pushNotificationService;
    notificationService;
    userBlockingService;
    queryService;
    roleService;
    userFollowingService;
    customEmojiService;
    moderationLogService;
    constructor(config, redisClient, usersRepository, chatMessagesRepository, chatApprovalsRepository, chatRoomsRepository, chatRoomInvitationsRepository, chatRoomMembershipsRepository, mutingsRepository, userEntityService, chatEntityService, idService, globalEventService, apRendererService, queueService, pushNotificationService, notificationService, userBlockingService, queryService, roleService, userFollowingService, customEmojiService, moderationLogService){
        this.config = config;
        this.redisClient = redisClient;
        this.usersRepository = usersRepository;
        this.chatMessagesRepository = chatMessagesRepository;
        this.chatApprovalsRepository = chatApprovalsRepository;
        this.chatRoomsRepository = chatRoomsRepository;
        this.chatRoomInvitationsRepository = chatRoomInvitationsRepository;
        this.chatRoomMembershipsRepository = chatRoomMembershipsRepository;
        this.mutingsRepository = mutingsRepository;
        this.userEntityService = userEntityService;
        this.chatEntityService = chatEntityService;
        this.idService = idService;
        this.globalEventService = globalEventService;
        this.apRendererService = apRendererService;
        this.queueService = queueService;
        this.pushNotificationService = pushNotificationService;
        this.notificationService = notificationService;
        this.userBlockingService = userBlockingService;
        this.queryService = queryService;
        this.roleService = roleService;
        this.userFollowingService = userFollowingService;
        this.customEmojiService = customEmojiService;
        this.moderationLogService = moderationLogService;
    }
    async getChatAvailability(userId) {
        const policies = await this.roleService.getUserPolicies(userId);
        switch(policies.chatAvailability){
            case 'available':
                return {
                    read: true,
                    write: true
                };
            case 'readonly':
                return {
                    read: true,
                    write: false
                };
            case 'unavailable':
                return {
                    read: false,
                    write: false
                };
            default:
                throw new Error('invalid chat availability (unreachable)');
        }
    }
    /** getChatAvailabilityの糖衣。主にAPI呼び出し時に走らせて、権限的に問題ない場合はそのまま続行する */ async checkChatAvailability(userId, permission) {
        const policy = await this.getChatAvailability(userId);
        if (policy[permission] === false) {
            throw new Error('ROLE_PERMISSION_DENIED');
        }
    }
    async createMessageToUser(fromUser, toUser, params) {
        if (fromUser.id === toUser.id) {
            throw new Error('yourself');
        }
        const approvals = await this.chatApprovalsRepository.createQueryBuilder('approval').where(new Brackets((qb)=>{
            qb.where('approval.userId = :fromUserId', {
                fromUserId: fromUser.id
            }).andWhere('approval.otherId = :toUserId', {
                toUserId: toUser.id
            });
        })).orWhere(new Brackets((qb)=>{
            qb.where('approval.userId = :toUserId', {
                toUserId: toUser.id
            }).andWhere('approval.otherId = :fromUserId', {
                fromUserId: fromUser.id
            });
        })).take(2).getMany();
        const otherApprovedMe = approvals.some((approval)=>approval.userId === toUser.id);
        const iApprovedOther = approvals.some((approval)=>approval.userId === fromUser.id);
        if (!otherApprovedMe) {
            if (toUser.chatScope === 'none') {
                throw new Error('recipient is cannot chat (none)');
            } else if (toUser.chatScope === 'followers') {
                const isFollower = await this.userFollowingService.isFollowing(fromUser.id, toUser.id);
                if (!isFollower) {
                    throw new Error('recipient is cannot chat (followers)');
                }
            } else if (toUser.chatScope === 'following') {
                const isFollowing = await this.userFollowingService.isFollowing(toUser.id, fromUser.id);
                if (!isFollowing) {
                    throw new Error('recipient is cannot chat (following)');
                }
            } else if (toUser.chatScope === 'mutual') {
                const isMutual = await this.userFollowingService.isMutual(fromUser.id, toUser.id);
                if (!isMutual) {
                    throw new Error('recipient is cannot chat (mutual)');
                }
            }
        }
        if (!(await this.getChatAvailability(toUser.id)).write) {
            throw new Error('recipient is cannot chat (policy)');
        }
        const blocked = await this.userBlockingService.checkBlocked(toUser.id, fromUser.id);
        if (blocked) {
            throw new Error('blocked');
        }
        const message = {
            id: this.idService.gen(),
            fromUserId: fromUser.id,
            toUserId: toUser.id,
            text: params.text ? params.text.trim() : null,
            fileId: params.file ? params.file.id : null,
            reads: [],
            uri: params.uri ?? null
        };
        const inserted = await this.chatMessagesRepository.insertOne(message);
        // 相手を許可しておく
        if (!iApprovedOther) {
            this.chatApprovalsRepository.insertOne({
                id: this.idService.gen(),
                userId: fromUser.id,
                otherId: toUser.id
            });
        }
        const packedMessage = await this.chatEntityService.packMessageLiteFor1on1(inserted);
        if (this.userEntityService.isLocalUser(toUser)) {
            const redisPipeline = this.redisClient.pipeline();
            redisPipeline.set(`newUserChatMessageExists:${toUser.id}:${fromUser.id}`, message.id);
            redisPipeline.sadd(`newChatMessagesExists:${toUser.id}`, `user:${fromUser.id}`);
            redisPipeline.exec();
        }
        if (this.userEntityService.isLocalUser(fromUser)) {
            // 自分のストリーム
            this.globalEventService.publishChatUserStream(fromUser.id, toUser.id, 'message', packedMessage);
        }
        if (this.userEntityService.isLocalUser(toUser)) {
            // 相手のストリーム
            this.globalEventService.publishChatUserStream(toUser.id, fromUser.id, 'message', packedMessage);
        }
        // 3秒経っても既読にならなかったらイベント発行
        if (this.userEntityService.isLocalUser(toUser)) {
            setTimeout(async ()=>{
                const marker = await this.redisClient.get(`newUserChatMessageExists:${toUser.id}:${fromUser.id}`);
                if (marker == null) return; // 既読
                const packedMessageForTo = await this.chatEntityService.packMessageDetailed(inserted, toUser);
                this.globalEventService.publishMainStream(toUser.id, 'newChatMessage', packedMessageForTo);
                this.pushNotificationService.pushNotification(toUser.id, 'newChatMessage', packedMessageForTo);
            }, 3000);
        }
        return packedMessage;
    }
    async createMessageToRoom(fromUser, toRoom, params) {
        const memberships = (await this.chatRoomMembershipsRepository.findBy({
            roomId: toRoom.id
        })).map((m)=>({
                userId: m.userId,
                isMuted: m.isMuted
            })).concat({
            userId: toRoom.ownerId,
            isMuted: false
        });
        if (!memberships.some((member)=>member.userId === fromUser.id)) {
            throw new Error('you are not a member of the room');
        }
        const membershipsOtherThanMe = memberships.filter((member)=>member.userId !== fromUser.id);
        const message = {
            id: this.idService.gen(),
            fromUserId: fromUser.id,
            toRoomId: toRoom.id,
            text: params.text ? params.text.trim() : null,
            fileId: params.file ? params.file.id : null,
            reads: [],
            uri: params.uri ?? null
        };
        const inserted = await this.chatMessagesRepository.insertOne(message);
        const packedMessage = await this.chatEntityService.packMessageLiteForRoom(inserted);
        this.globalEventService.publishChatRoomStream(toRoom.id, 'message', packedMessage);
        const redisPipeline = this.redisClient.pipeline();
        for (const membership of membershipsOtherThanMe){
            if (membership.isMuted) continue;
            redisPipeline.set(`newRoomChatMessageExists:${membership.userId}:${toRoom.id}`, message.id);
            redisPipeline.sadd(`newChatMessagesExists:${membership.userId}`, `room:${toRoom.id}`);
        }
        redisPipeline.exec();
        // 3秒経っても既読にならなかったらイベント発行
        setTimeout(async ()=>{
            const redisPipeline = this.redisClient.pipeline();
            for (const membership of membershipsOtherThanMe){
                redisPipeline.get(`newRoomChatMessageExists:${membership.userId}:${toRoom.id}`);
            }
            const markers = await redisPipeline.exec();
            if (markers == null) throw new Error('redis error');
            if (markers.every((marker)=>marker[1] == null)) return;
            const packedMessageForTo = await this.chatEntityService.packMessageDetailed(inserted);
            for(let i = 0; i < membershipsOtherThanMe.length; i++){
                const marker = markers[i][1];
                if (marker == null) continue;
                this.globalEventService.publishMainStream(membershipsOtherThanMe[i].userId, 'newChatMessage', packedMessageForTo);
                this.pushNotificationService.pushNotification(membershipsOtherThanMe[i].userId, 'newChatMessage', packedMessageForTo);
            }
        }, 3000);
        return packedMessage;
    }
    async readUserChatMessage(readerId, senderId) {
        const redisPipeline = this.redisClient.pipeline();
        redisPipeline.del(`newUserChatMessageExists:${readerId}:${senderId}`);
        redisPipeline.srem(`newChatMessagesExists:${readerId}`, `user:${senderId}`);
        await redisPipeline.exec();
    }
    async readRoomChatMessage(readerId, roomId) {
        const redisPipeline = this.redisClient.pipeline();
        redisPipeline.del(`newRoomChatMessageExists:${readerId}:${roomId}`);
        redisPipeline.srem(`newChatMessagesExists:${readerId}`, `room:${roomId}`);
        await redisPipeline.exec();
    }
    async readAllChatMessages(readerId) {
        const redisPipeline = this.redisClient.pipeline();
        // TODO: newUserChatMessageExists とか newRoomChatMessageExists も消したい(けどキーの列挙が必要になって面倒)
        redisPipeline.del(`newChatMessagesExists:${readerId}`);
        await redisPipeline.exec();
    }
    findMessageById(messageId) {
        return this.chatMessagesRepository.findOneBy({
            id: messageId
        });
    }
    findMyMessageById(userId, messageId) {
        return this.chatMessagesRepository.findOneBy({
            id: messageId,
            fromUserId: userId
        });
    }
    async hasPermissionToViewRoomTimeline(meId, room) {
        if (await this.isRoomMember(room, meId)) {
            return true;
        } else {
            const iAmModerator = await this.roleService.isModerator({
                id: meId
            });
            if (iAmModerator) {
                return true;
            }
            return false;
        }
    }
    async deleteMessage(message) {
        await this.chatMessagesRepository.delete(message.id);
        if (message.toUserId) {
            const [fromUser, toUser] = await Promise.all([
                this.usersRepository.findOneByOrFail({
                    id: message.fromUserId
                }),
                this.usersRepository.findOneByOrFail({
                    id: message.toUserId
                })
            ]);
            if (this.userEntityService.isLocalUser(fromUser)) this.globalEventService.publishChatUserStream(message.fromUserId, message.toUserId, 'deleted', message.id);
            if (this.userEntityService.isLocalUser(toUser)) this.globalEventService.publishChatUserStream(message.toUserId, message.fromUserId, 'deleted', message.id);
            if (this.userEntityService.isLocalUser(fromUser) && this.userEntityService.isRemoteUser(toUser)) {
            //const activity = this.apRendererService.addContext(this.apRendererService.renderDelete(this.apRendererService.renderTombstone(`${this.config.url}/notes/${message.id}`), fromUser));
            //this.queueService.deliver(fromUser, activity, toUser.inbox);
            }
        } else if (message.toRoomId) {
            this.globalEventService.publishChatRoomStream(message.toRoomId, 'deleted', message.id);
        }
    }
    async userTimeline(meId, otherId, limit, sinceId, untilId) {
        const query = this.queryService.makePaginationQuery(this.chatMessagesRepository.createQueryBuilder('message'), sinceId, untilId).andWhere(new Brackets((qb)=>{
            qb.where(new Brackets((qb)=>{
                qb.where('message.fromUserId = :meId').andWhere('message.toUserId = :otherId');
            })).orWhere(new Brackets((qb)=>{
                qb.where('message.fromUserId = :otherId').andWhere('message.toUserId = :meId');
            }));
        })).setParameter('meId', meId).setParameter('otherId', otherId);
        const messages = await query.take(limit).getMany();
        return messages;
    }
    async roomTimeline(roomId, limit, sinceId, untilId) {
        const query = this.queryService.makePaginationQuery(this.chatMessagesRepository.createQueryBuilder('message'), sinceId, untilId).andWhere('message.toRoomId = :roomId', {
            roomId
        }).leftJoinAndSelect('message.file', 'file').leftJoinAndSelect('message.fromUser', 'fromUser');
        const messages = await query.take(limit).getMany();
        return messages;
    }
    async userHistory(meId, limit) {
        const history = [];
        const mutingQuery = this.mutingsRepository.createQueryBuilder('muting').select('muting.muteeId').where('muting.muterId = :muterId', {
            muterId: meId
        });
        for(let i = 0; i < limit; i++){
            const found = history.map((m)=>m.fromUserId === meId ? m.toUserId : m.fromUserId);
            const query = this.chatMessagesRepository.createQueryBuilder('message').orderBy('message.id', 'DESC').where(new Brackets((qb)=>{
                qb.where('message.fromUserId = :meId', {
                    meId: meId
                }).orWhere('message.toUserId = :meId', {
                    meId: meId
                });
            })).andWhere('message.toRoomId IS NULL').andWhere(`message.fromUserId NOT IN (${mutingQuery.getQuery()})`).andWhere(`message.toUserId NOT IN (${mutingQuery.getQuery()})`);
            if (found.length > 0) {
                query.andWhere('message.fromUserId NOT IN (:...found)', {
                    found: found
                });
                query.andWhere('message.toUserId NOT IN (:...found)', {
                    found: found
                });
            }
            query.setParameters(mutingQuery.getParameters());
            const message = await query.getOne();
            if (message) {
                history.push(message);
            } else {
                break;
            }
        }
        return history;
    }
    async roomHistory(meId, limit) {
        // TODO: 一回のクエリにまとめられるかも
        const [memberRoomIds, ownedRoomIds] = await Promise.all([
            this.chatRoomMembershipsRepository.findBy({
                userId: meId
            }).then((xs)=>xs.map((x)=>x.roomId)),
            this.chatRoomsRepository.findBy({
                ownerId: meId
            }).then((xs)=>xs.map((x)=>x.id))
        ]);
        const roomIds = memberRoomIds.concat(ownedRoomIds);
        if (memberRoomIds.length === 0 && ownedRoomIds.length === 0) {
            return [];
        }
        const history = [];
        for(let i = 0; i < limit; i++){
            const found = history.map((m)=>m.toRoomId);
            const query = this.chatMessagesRepository.createQueryBuilder('message').orderBy('message.id', 'DESC').where('message.toRoomId IN (:...roomIds)', {
                roomIds
            });
            if (found.length > 0) {
                query.andWhere('message.toRoomId NOT IN (:...found)', {
                    found: found
                });
            }
            const message = await query.getOne();
            if (message) {
                history.push(message);
            } else {
                break;
            }
        }
        return history;
    }
    async getUserReadStateMap(userId, otherIds) {
        const readStateMap = {};
        const redisPipeline = this.redisClient.pipeline();
        for (const otherId of otherIds){
            redisPipeline.get(`newUserChatMessageExists:${userId}:${otherId}`);
        }
        const markers = await redisPipeline.exec();
        if (markers == null) throw new Error('redis error');
        for(let i = 0; i < otherIds.length; i++){
            const marker = markers[i][1];
            readStateMap[otherIds[i]] = marker == null;
        }
        return readStateMap;
    }
    async getRoomReadStateMap(userId, roomIds) {
        const readStateMap = {};
        const redisPipeline = this.redisClient.pipeline();
        for (const roomId of roomIds){
            redisPipeline.get(`newRoomChatMessageExists:${userId}:${roomId}`);
        }
        const markers = await redisPipeline.exec();
        if (markers == null) throw new Error('redis error');
        for(let i = 0; i < roomIds.length; i++){
            const marker = markers[i][1];
            readStateMap[roomIds[i]] = marker == null;
        }
        return readStateMap;
    }
    async hasUnreadMessages(userId) {
        const card = await this.redisClient.scard(`newChatMessagesExists:${userId}`);
        return card > 0;
    }
    async createRoom(owner, params) {
        const room = {
            id: this.idService.gen(),
            name: params.name,
            description: params.description,
            ownerId: owner.id
        };
        const created = await this.chatRoomsRepository.insertOne(room);
        return created;
    }
    async hasPermissionToDeleteRoom(meId, room) {
        if (room.ownerId === meId) {
            return true;
        }
        const iAmModerator = await this.roleService.isModerator({
            id: meId
        });
        if (iAmModerator) {
            return true;
        }
        return false;
    }
    async deleteRoom(room, deleter) {
        const memberships = (await this.chatRoomMembershipsRepository.findBy({
            roomId: room.id
        })).map((m)=>({
                userId: m.userId
            })).concat({
            userId: room.ownerId
        });
        // 未読フラグ削除
        const redisPipeline = this.redisClient.pipeline();
        for (const membership of memberships){
            redisPipeline.del(`newRoomChatMessageExists:${membership.userId}:${room.id}`);
            redisPipeline.srem(`newChatMessagesExists:${membership.userId}`, `room:${room.id}`);
        }
        await redisPipeline.exec();
        await this.chatRoomsRepository.delete(room.id);
        if (deleter) {
            const deleterIsModerator = await this.roleService.isModerator(deleter);
            if (deleterIsModerator) {
                this.moderationLogService.log(deleter, 'deleteChatRoom', {
                    roomId: room.id,
                    room: room
                });
            }
        }
    }
    async findMyRoomById(ownerId, roomId) {
        return this.chatRoomsRepository.findOneBy({
            id: roomId,
            ownerId: ownerId
        });
    }
    async findRoomById(roomId) {
        return this.chatRoomsRepository.findOne({
            where: {
                id: roomId
            },
            relations: [
                'owner'
            ]
        });
    }
    async isRoomMember(room, userId) {
        if (room.ownerId === userId) return true;
        const membership = await this.chatRoomMembershipsRepository.findOneBy({
            roomId: room.id,
            userId
        });
        return membership != null;
    }
    async createRoomInvitation(inviterId, roomId, inviteeId) {
        if (inviterId === inviteeId) {
            throw new Error('yourself');
        }
        const room = await this.chatRoomsRepository.findOneByOrFail({
            id: roomId,
            ownerId: inviterId
        });
        if (await this.isRoomMember(room, inviteeId)) {
            throw new Error('already member');
        }
        const existingInvitation = await this.chatRoomInvitationsRepository.findOneBy({
            roomId,
            userId: inviteeId
        });
        if (existingInvitation) {
            throw new Error('already invited');
        }
        const membershipsCount = await this.chatRoomMembershipsRepository.countBy({
            roomId
        });
        if (membershipsCount >= MAX_ROOM_MEMBERS) {
            throw new Error('room is full');
        }
        // TODO: cehck block
        const invitation = {
            id: this.idService.gen(),
            roomId: room.id,
            userId: inviteeId
        };
        const created = await this.chatRoomInvitationsRepository.insertOne(invitation);
        this.notificationService.createNotification(inviteeId, 'chatRoomInvitationReceived', {
            invitationId: invitation.id
        }, inviterId);
        return created;
    }
    async getSentRoomInvitationsWithPagination(roomId, limit, sinceId, untilId) {
        const query = this.queryService.makePaginationQuery(this.chatRoomInvitationsRepository.createQueryBuilder('invitation'), sinceId, untilId).andWhere('invitation.roomId = :roomId', {
            roomId
        });
        const invitations = await query.take(limit).getMany();
        return invitations;
    }
    async getOwnedRoomsWithPagination(ownerId, limit, sinceId, untilId) {
        const query = this.queryService.makePaginationQuery(this.chatRoomsRepository.createQueryBuilder('room'), sinceId, untilId).andWhere('room.ownerId = :ownerId', {
            ownerId
        });
        const rooms = await query.take(limit).getMany();
        return rooms;
    }
    async getReceivedRoomInvitationsWithPagination(userId, limit, sinceId, untilId) {
        const query = this.queryService.makePaginationQuery(this.chatRoomInvitationsRepository.createQueryBuilder('invitation'), sinceId, untilId).andWhere('invitation.userId = :userId', {
            userId
        }).andWhere('invitation.ignored = FALSE');
        const invitations = await query.take(limit).getMany();
        return invitations;
    }
    async joinToRoom(userId, roomId) {
        const invitation = await this.chatRoomInvitationsRepository.findOneByOrFail({
            roomId,
            userId
        });
        const membershipsCount = await this.chatRoomMembershipsRepository.countBy({
            roomId
        });
        if (membershipsCount >= MAX_ROOM_MEMBERS) {
            throw new Error('room is full');
        }
        const membership = {
            id: this.idService.gen(),
            roomId: roomId,
            userId: userId
        };
        // TODO: transaction
        await this.chatRoomMembershipsRepository.insertOne(membership);
        await this.chatRoomInvitationsRepository.delete(invitation.id);
    }
    async ignoreRoomInvitation(userId, roomId) {
        const invitation = await this.chatRoomInvitationsRepository.findOneByOrFail({
            roomId,
            userId
        });
        await this.chatRoomInvitationsRepository.update(invitation.id, {
            ignored: true
        });
    }
    async leaveRoom(userId, roomId) {
        const membership = await this.chatRoomMembershipsRepository.findOneByOrFail({
            roomId,
            userId
        });
        await this.chatRoomMembershipsRepository.delete(membership.id);
        // 未読フラグを消す (「既読にする」というわけでもないのでreadメソッドは使わないでおく)
        const redisPipeline = this.redisClient.pipeline();
        redisPipeline.del(`newRoomChatMessageExists:${userId}:${roomId}`);
        redisPipeline.srem(`newChatMessagesExists:${userId}`, `room:${roomId}`);
        await redisPipeline.exec();
    }
    async muteRoom(userId, roomId, mute) {
        const membership = await this.chatRoomMembershipsRepository.findOneByOrFail({
            roomId,
            userId
        });
        await this.chatRoomMembershipsRepository.update(membership.id, {
            isMuted: mute
        });
    }
    async updateRoom(room, params) {
        return this.chatRoomsRepository.createQueryBuilder().update().set(params).where('id = :id', {
            id: room.id
        }).returning('*').execute().then((response)=>{
            return response.raw[0];
        });
    }
    async getRoomMembershipsWithPagination(roomId, limit, sinceId, untilId) {
        const query = this.queryService.makePaginationQuery(this.chatRoomMembershipsRepository.createQueryBuilder('membership'), sinceId, untilId).andWhere('membership.roomId = :roomId', {
            roomId
        });
        const memberships = await query.take(limit).getMany();
        return memberships;
    }
    async searchMessages(meId, query, limit, params) {
        const q = this.chatMessagesRepository.createQueryBuilder('message');
        if (params.userId) {
            q.andWhere(new Brackets((qb)=>{
                qb.where(new Brackets((qb)=>{
                    qb.where('message.fromUserId = :meId').andWhere('message.toUserId = :otherId');
                })).orWhere(new Brackets((qb)=>{
                    qb.where('message.fromUserId = :otherId').andWhere('message.toUserId = :meId');
                }));
            })).setParameter('meId', meId).setParameter('otherId', params.userId);
        } else if (params.roomId) {
            q.where('message.toRoomId = :roomId', {
                roomId: params.roomId
            });
        } else {
            const membershipsQuery = this.chatRoomMembershipsRepository.createQueryBuilder('membership').select('membership.roomId').where('membership.userId = :meId', {
                meId: meId
            });
            const ownedRoomsQuery = this.chatRoomsRepository.createQueryBuilder('room').select('room.id').where('room.ownerId = :meId', {
                meId
            });
            q.andWhere(new Brackets((qb)=>{
                qb.where('message.fromUserId = :meId').orWhere('message.toUserId = :meId').orWhere(`message.toRoomId IN (${membershipsQuery.getQuery()})`).orWhere(`message.toRoomId IN (${ownedRoomsQuery.getQuery()})`);
            }));
            q.setParameters(membershipsQuery.getParameters());
            q.setParameters(ownedRoomsQuery.getParameters());
        }
        q.andWhere('LOWER(message.text) LIKE :q', {
            q: `%${sqlLikeEscape(query.toLowerCase())}%`
        });
        q.leftJoinAndSelect('message.file', 'file');
        q.leftJoinAndSelect('message.fromUser', 'fromUser');
        q.leftJoinAndSelect('message.toUser', 'toUser');
        q.leftJoinAndSelect('message.toRoom', 'toRoom');
        q.leftJoinAndSelect('toRoom.owner', 'toRoomOwner');
        const messages = await q.orderBy('message.id', 'DESC').take(limit).getMany();
        return messages;
    }
    async react(messageId, userId, reaction_) {
        let reaction;
        const custom = reaction_.match(isCustomEmojiRegexp);
        if (custom == null) {
            reaction = normalizeEmojiString(reaction_);
        } else {
            const name = custom[1];
            const emoji = (await this.customEmojiService.localEmojisCache.fetch()).get(name);
            if (emoji == null) {
                throw new Error('no such emoji');
            } else {
                reaction = `:${name}:`;
            }
        }
        const message = await this.chatMessagesRepository.findOneByOrFail({
            id: messageId
        });
        if (message.fromUserId === userId) {
            throw new Error('cannot react to own message');
        }
        if (message.toRoomId === null && message.toUserId !== userId) {
            throw new Error('cannot react to others message');
        }
        if (message.reactions.length >= MAX_REACTIONS_PER_MESSAGE) {
            throw new Error('too many reactions');
        }
        const room = message.toRoomId ? await this.chatRoomsRepository.findOneByOrFail({
            id: message.toRoomId
        }) : null;
        if (room) {
            if (!await this.isRoomMember(room, userId)) {
                throw new Error('cannot react to others message');
            }
        }
        await this.chatMessagesRepository.createQueryBuilder().update().set({
            reactions: ()=>`array_append("reactions", '${userId}/${reaction}')`
        }).where('id = :id', {
            id: message.id
        }).execute();
        if (room) {
            this.globalEventService.publishChatRoomStream(room.id, 'react', {
                messageId: message.id,
                user: await this.userEntityService.pack(userId),
                reaction
            });
        } else {
            this.globalEventService.publishChatUserStream(message.fromUserId, message.toUserId, 'react', {
                messageId: message.id,
                reaction
            });
            this.globalEventService.publishChatUserStream(message.toUserId, message.fromUserId, 'react', {
                messageId: message.id,
                reaction
            });
        }
    }
    async unreact(messageId, userId, reaction_) {
        let reaction;
        const custom = reaction_.match(isCustomEmojiRegexp);
        if (custom == null) {
            reaction = normalizeEmojiString(reaction_);
        } else {
            const name = custom[1];
            reaction = `:${name}:`;
        }
        // NOTE: 自分のリアクションを(あれば)削除するだけなので諸々の権限チェックは必要なし
        const message = await this.chatMessagesRepository.findOneByOrFail({
            id: messageId
        });
        const room = message.toRoomId ? await this.chatRoomsRepository.findOneByOrFail({
            id: message.toRoomId
        }) : null;
        await this.chatMessagesRepository.createQueryBuilder().update().set({
            reactions: ()=>`array_remove("reactions", '${userId}/${reaction}')`
        }).where('id = :id', {
            id: message.id
        }).execute();
        // TODO: 実際に削除が行われたときのみイベントを発行する
        if (room) {
            this.globalEventService.publishChatRoomStream(room.id, 'unreact', {
                messageId: message.id,
                user: await this.userEntityService.pack(userId),
                reaction
            });
        } else {
            this.globalEventService.publishChatUserStream(message.fromUserId, message.toUserId, 'unreact', {
                messageId: message.id,
                reaction
            });
            this.globalEventService.publishChatUserStream(message.toUserId, message.fromUserId, 'unreact', {
                messageId: message.id,
                reaction
            });
        }
    }
    async getMyMemberships(userId, limit, sinceId, untilId) {
        const query = this.queryService.makePaginationQuery(this.chatRoomMembershipsRepository.createQueryBuilder('membership'), sinceId, untilId).andWhere('membership.userId = :userId', {
            userId
        });
        const memberships = await query.take(limit).getMany();
        return memberships;
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], ChatService.prototype, "getChatAvailability", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        String
    ]),
    _ts_metadata("design:returntype", Promise)
], ChatService.prototype, "checkChatAvailability", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        typeof MiUser === "undefined" ? Object : MiUser,
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], ChatService.prototype, "createMessageToUser", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        typeof MiChatRoom === "undefined" ? Object : MiChatRoom,
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], ChatService.prototype, "createMessageToRoom", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], ChatService.prototype, "readUserChatMessage", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], ChatService.prototype, "readRoomChatMessage", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], ChatService.prototype, "readAllChatMessages", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object
    ]),
    _ts_metadata("design:returntype", void 0)
], ChatService.prototype, "findMessageById", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        Object
    ]),
    _ts_metadata("design:returntype", void 0)
], ChatService.prototype, "findMyMessageById", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        typeof MiChatRoom === "undefined" ? Object : MiChatRoom
    ]),
    _ts_metadata("design:returntype", Promise)
], ChatService.prototype, "hasPermissionToViewRoomTimeline", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiChatMessage === "undefined" ? Object : MiChatMessage
    ]),
    _ts_metadata("design:returntype", Promise)
], ChatService.prototype, "deleteMessage", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        Object,
        Number,
        Object,
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], ChatService.prototype, "userTimeline", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        Number,
        Object,
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], ChatService.prototype, "roomTimeline", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        Number
    ]),
    _ts_metadata("design:returntype", Promise)
], ChatService.prototype, "userHistory", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        Number
    ]),
    _ts_metadata("design:returntype", Promise)
], ChatService.prototype, "roomHistory", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        Array
    ]),
    _ts_metadata("design:returntype", Promise)
], ChatService.prototype, "getUserReadStateMap", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        Array
    ]),
    _ts_metadata("design:returntype", Promise)
], ChatService.prototype, "getRoomReadStateMap", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], ChatService.prototype, "hasUnreadMessages", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiUser === "undefined" ? Object : MiUser,
        typeof Partial === "undefined" ? Object : Partial
    ]),
    _ts_metadata("design:returntype", Promise)
], ChatService.prototype, "createRoom", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        typeof MiChatRoom === "undefined" ? Object : MiChatRoom
    ]),
    _ts_metadata("design:returntype", Promise)
], ChatService.prototype, "hasPermissionToDeleteRoom", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiChatRoom === "undefined" ? Object : MiChatRoom,
        typeof MiUser === "undefined" ? Object : MiUser
    ]),
    _ts_metadata("design:returntype", Promise)
], ChatService.prototype, "deleteRoom", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], ChatService.prototype, "findMyRoomById", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], ChatService.prototype, "findRoomById", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiChatRoom === "undefined" ? Object : MiChatRoom,
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], ChatService.prototype, "isRoomMember", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        Object,
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], ChatService.prototype, "createRoomInvitation", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        Number,
        Object,
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], ChatService.prototype, "getSentRoomInvitationsWithPagination", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        Number,
        Object,
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], ChatService.prototype, "getOwnedRoomsWithPagination", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        Number,
        Object,
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], ChatService.prototype, "getReceivedRoomInvitationsWithPagination", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], ChatService.prototype, "joinToRoom", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], ChatService.prototype, "ignoreRoomInvitation", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], ChatService.prototype, "leaveRoom", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        Object,
        Boolean
    ]),
    _ts_metadata("design:returntype", Promise)
], ChatService.prototype, "muteRoom", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiChatRoom === "undefined" ? Object : MiChatRoom,
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], ChatService.prototype, "updateRoom", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        Number,
        Object,
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], ChatService.prototype, "getRoomMembershipsWithPagination", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        String,
        Number,
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], ChatService.prototype, "searchMessages", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        Object,
        String
    ]),
    _ts_metadata("design:returntype", Promise)
], ChatService.prototype, "react", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        Object,
        String
    ]),
    _ts_metadata("design:returntype", Promise)
], ChatService.prototype, "unreact", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        Number,
        Object,
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], ChatService.prototype, "getMyMemberships", null);
ChatService = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.config)),
    _ts_param(1, Inject(DI.redis)),
    _ts_param(2, Inject(DI.usersRepository)),
    _ts_param(3, Inject(DI.chatMessagesRepository)),
    _ts_param(4, Inject(DI.chatApprovalsRepository)),
    _ts_param(5, Inject(DI.chatRoomsRepository)),
    _ts_param(6, Inject(DI.chatRoomInvitationsRepository)),
    _ts_param(7, Inject(DI.chatRoomMembershipsRepository)),
    _ts_param(8, Inject(DI.mutingsRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof Config === "undefined" ? Object : Config,
        typeof Redis === "undefined" || typeof Redis.Redis === "undefined" ? Object : Redis.Redis,
        typeof UsersRepository === "undefined" ? Object : UsersRepository,
        typeof ChatMessagesRepository === "undefined" ? Object : ChatMessagesRepository,
        typeof ChatApprovalsRepository === "undefined" ? Object : ChatApprovalsRepository,
        typeof ChatRoomsRepository === "undefined" ? Object : ChatRoomsRepository,
        typeof ChatRoomInvitationsRepository === "undefined" ? Object : ChatRoomInvitationsRepository,
        typeof ChatRoomMembershipsRepository === "undefined" ? Object : ChatRoomMembershipsRepository,
        typeof MutingsRepository === "undefined" ? Object : MutingsRepository,
        typeof UserEntityService === "undefined" ? Object : UserEntityService,
        typeof ChatEntityService === "undefined" ? Object : ChatEntityService,
        typeof IdService === "undefined" ? Object : IdService,
        typeof GlobalEventService === "undefined" ? Object : GlobalEventService,
        typeof ApRendererService === "undefined" ? Object : ApRendererService,
        typeof QueueService === "undefined" ? Object : QueueService,
        typeof PushNotificationService === "undefined" ? Object : PushNotificationService,
        typeof NotificationService === "undefined" ? Object : NotificationService,
        typeof UserBlockingService === "undefined" ? Object : UserBlockingService,
        typeof QueryService === "undefined" ? Object : QueryService,
        typeof RoleService === "undefined" ? Object : RoleService,
        typeof UserFollowingService === "undefined" ? Object : UserFollowingService,
        typeof CustomEmojiService === "undefined" ? Object : CustomEmojiService,
        typeof ModerationLogService === "undefined" ? Object : ModerationLogService
    ])
], ChatService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9jb3JlL0NoYXRTZXJ2aWNlLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBJbmplY3QsIEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgKiBhcyBSZWRpcyBmcm9tICdpb3JlZGlzJztcbmltcG9ydCB7IEJyYWNrZXRzIH0gZnJvbSAndHlwZW9ybSc7XG5pbXBvcnQgeyBESSB9IGZyb20gJ0AvZGktc3ltYm9scy5qcyc7XG5pbXBvcnQgdHlwZSB7IENvbmZpZyB9IGZyb20gJ0AvY29uZmlnLmpzJztcbmltcG9ydCB7IFF1ZXVlU2VydmljZSB9IGZyb20gJ0AvY29yZS9RdWV1ZVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgSWRTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL0lkU2VydmljZS5qcyc7XG5pbXBvcnQgeyBHbG9iYWxFdmVudFNlcnZpY2UgfSBmcm9tICdAL2NvcmUvR2xvYmFsRXZlbnRTZXJ2aWNlLmpzJztcbmltcG9ydCB7IFVzZXJFbnRpdHlTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL2VudGl0aWVzL1VzZXJFbnRpdHlTZXJ2aWNlLmpzJztcbmltcG9ydCB7IENoYXRFbnRpdHlTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL2VudGl0aWVzL0NoYXRFbnRpdHlTZXJ2aWNlLmpzJztcbmltcG9ydCB7IEFwUmVuZGVyZXJTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL2FjdGl2aXR5cHViL0FwUmVuZGVyZXJTZXJ2aWNlLmpzJztcbmltcG9ydCB7IFB1c2hOb3RpZmljYXRpb25TZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL1B1c2hOb3RpZmljYXRpb25TZXJ2aWNlLmpzJztcbmltcG9ydCB7IGJpbmRUaGlzIH0gZnJvbSAnQC9kZWNvcmF0b3JzLmpzJztcbmltcG9ydCB0eXBlIHsgQ2hhdEFwcHJvdmFsc1JlcG9zaXRvcnksIENoYXRNZXNzYWdlc1JlcG9zaXRvcnksIENoYXRSb29tSW52aXRhdGlvbnNSZXBvc2l0b3J5LCBDaGF0Um9vbU1lbWJlcnNoaXBzUmVwb3NpdG9yeSwgQ2hhdFJvb21zUmVwb3NpdG9yeSwgTWlDaGF0TWVzc2FnZSwgTWlDaGF0Um9vbSwgTWlDaGF0Um9vbU1lbWJlcnNoaXAsIE1pRHJpdmVGaWxlLCBNaVVzZXIsIE11dGluZ3NSZXBvc2l0b3J5LCBVc2Vyc1JlcG9zaXRvcnkgfSBmcm9tICdAL21vZGVscy9fLmpzJztcbmltcG9ydCB7IFVzZXJCbG9ja2luZ1NlcnZpY2UgfSBmcm9tICdAL2NvcmUvVXNlckJsb2NraW5nU2VydmljZS5qcyc7XG5pbXBvcnQgeyBRdWVyeVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvUXVlcnlTZXJ2aWNlLmpzJztcbmltcG9ydCB7IFJvbGVTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL1JvbGVTZXJ2aWNlLmpzJztcbmltcG9ydCB7IFVzZXJGb2xsb3dpbmdTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL1VzZXJGb2xsb3dpbmdTZXJ2aWNlLmpzJztcbmltcG9ydCB7IE1pQ2hhdFJvb21JbnZpdGF0aW9uIH0gZnJvbSAnQC9tb2RlbHMvQ2hhdFJvb21JbnZpdGF0aW9uLmpzJztcbmltcG9ydCB7IFBhY2tlZCB9IGZyb20gJ0AvbWlzYy9qc29uLXNjaGVtYS5qcyc7XG5pbXBvcnQgeyBzcWxMaWtlRXNjYXBlIH0gZnJvbSAnQC9taXNjL3NxbC1saWtlLWVzY2FwZS5qcyc7XG5pbXBvcnQgeyBDdXN0b21FbW9qaVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvQ3VzdG9tRW1vamlTZXJ2aWNlLmpzJztcbmltcG9ydCB7IGVtb2ppUmVnZXggfSBmcm9tICdAL21pc2MvZW1vamktcmVnZXguanMnO1xuaW1wb3J0IHsgTm90aWZpY2F0aW9uU2VydmljZSB9IGZyb20gJ0AvY29yZS9Ob3RpZmljYXRpb25TZXJ2aWNlLmpzJztcbmltcG9ydCB7IE1vZGVyYXRpb25Mb2dTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL01vZGVyYXRpb25Mb2dTZXJ2aWNlLmpzJztcblxuY29uc3QgTUFYX1JPT01fTUVNQkVSUyA9IDUwO1xuY29uc3QgTUFYX1JFQUNUSU9OU19QRVJfTUVTU0FHRSA9IDEwMDtcbmNvbnN0IGlzQ3VzdG9tRW1vamlSZWdleHAgPSAvXjooW1xcdystXSspKD86QFxcLik/OiQvO1xuXG4vLyBUT0RPOiBSZWFjdGlvblNlcnZpY2Xjga7jgoTjgaTjgajlhbHpgJrljJZcbmZ1bmN0aW9uIG5vcm1hbGl6ZUVtb2ppU3RyaW5nKHg6IHN0cmluZykge1xuXHRjb25zdCBtYXRjaCA9IGVtb2ppUmVnZXguZXhlYyh4KTtcblx0aWYgKG1hdGNoKSB7XG5cdFx0Ly8g5ZCI5a2X44KS5ZCr44KAMeOBpOOBrue1teaWh+Wtl1xuXHRcdGNvbnN0IHVuaWNvZGUgPSBtYXRjaFswXTtcblxuXHRcdC8vIOeVsOS9k+Wtl+OCu+ODrOOCr+OCv+mZpOWOu1xuXHRcdHJldHVybiB1bmljb2RlLm1hdGNoKCdcXHUyMDBkJykgPyB1bmljb2RlIDogdW5pY29kZS5yZXBsYWNlKC9cXHVmZTBmL2csICcnKTtcblx0fSBlbHNlIHtcblx0XHR0aHJvdyBuZXcgRXJyb3IoJ2ludmFsaWQgZW1vamknKTtcblx0fVxufVxuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgY2xhc3MgQ2hhdFNlcnZpY2Uge1xuXHRjb25zdHJ1Y3Rvcihcblx0XHRASW5qZWN0KERJLmNvbmZpZylcblx0XHRwcml2YXRlIGNvbmZpZzogQ29uZmlnLFxuXG5cdFx0QEluamVjdChESS5yZWRpcylcblx0XHRwcml2YXRlIHJlZGlzQ2xpZW50OiBSZWRpcy5SZWRpcyxcblxuXHRcdEBJbmplY3QoREkudXNlcnNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgdXNlcnNSZXBvc2l0b3J5OiBVc2Vyc1JlcG9zaXRvcnksXG5cblx0XHRASW5qZWN0KERJLmNoYXRNZXNzYWdlc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSBjaGF0TWVzc2FnZXNSZXBvc2l0b3J5OiBDaGF0TWVzc2FnZXNSZXBvc2l0b3J5LFxuXG5cdFx0QEluamVjdChESS5jaGF0QXBwcm92YWxzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIGNoYXRBcHByb3ZhbHNSZXBvc2l0b3J5OiBDaGF0QXBwcm92YWxzUmVwb3NpdG9yeSxcblxuXHRcdEBJbmplY3QoREkuY2hhdFJvb21zUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIGNoYXRSb29tc1JlcG9zaXRvcnk6IENoYXRSb29tc1JlcG9zaXRvcnksXG5cblx0XHRASW5qZWN0KERJLmNoYXRSb29tSW52aXRhdGlvbnNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgY2hhdFJvb21JbnZpdGF0aW9uc1JlcG9zaXRvcnk6IENoYXRSb29tSW52aXRhdGlvbnNSZXBvc2l0b3J5LFxuXG5cdFx0QEluamVjdChESS5jaGF0Um9vbU1lbWJlcnNoaXBzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIGNoYXRSb29tTWVtYmVyc2hpcHNSZXBvc2l0b3J5OiBDaGF0Um9vbU1lbWJlcnNoaXBzUmVwb3NpdG9yeSxcblxuXHRcdEBJbmplY3QoREkubXV0aW5nc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSBtdXRpbmdzUmVwb3NpdG9yeTogTXV0aW5nc1JlcG9zaXRvcnksXG5cblx0XHRwcml2YXRlIHVzZXJFbnRpdHlTZXJ2aWNlOiBVc2VyRW50aXR5U2VydmljZSxcblx0XHRwcml2YXRlIGNoYXRFbnRpdHlTZXJ2aWNlOiBDaGF0RW50aXR5U2VydmljZSxcblx0XHRwcml2YXRlIGlkU2VydmljZTogSWRTZXJ2aWNlLFxuXHRcdHByaXZhdGUgZ2xvYmFsRXZlbnRTZXJ2aWNlOiBHbG9iYWxFdmVudFNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBhcFJlbmRlcmVyU2VydmljZTogQXBSZW5kZXJlclNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBxdWV1ZVNlcnZpY2U6IFF1ZXVlU2VydmljZSxcblx0XHRwcml2YXRlIHB1c2hOb3RpZmljYXRpb25TZXJ2aWNlOiBQdXNoTm90aWZpY2F0aW9uU2VydmljZSxcblx0XHRwcml2YXRlIG5vdGlmaWNhdGlvblNlcnZpY2U6IE5vdGlmaWNhdGlvblNlcnZpY2UsXG5cdFx0cHJpdmF0ZSB1c2VyQmxvY2tpbmdTZXJ2aWNlOiBVc2VyQmxvY2tpbmdTZXJ2aWNlLFxuXHRcdHByaXZhdGUgcXVlcnlTZXJ2aWNlOiBRdWVyeVNlcnZpY2UsXG5cdFx0cHJpdmF0ZSByb2xlU2VydmljZTogUm9sZVNlcnZpY2UsXG5cdFx0cHJpdmF0ZSB1c2VyRm9sbG93aW5nU2VydmljZTogVXNlckZvbGxvd2luZ1NlcnZpY2UsXG5cdFx0cHJpdmF0ZSBjdXN0b21FbW9qaVNlcnZpY2U6IEN1c3RvbUVtb2ppU2VydmljZSxcblx0XHRwcml2YXRlIG1vZGVyYXRpb25Mb2dTZXJ2aWNlOiBNb2RlcmF0aW9uTG9nU2VydmljZSxcblx0KSB7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIGdldENoYXRBdmFpbGFiaWxpdHkodXNlcklkOiBNaVVzZXJbJ2lkJ10pOiBQcm9taXNlPHsgcmVhZDogYm9vbGVhbjsgd3JpdGU6IGJvb2xlYW47IH0+IHtcblx0XHRjb25zdCBwb2xpY2llcyA9IGF3YWl0IHRoaXMucm9sZVNlcnZpY2UuZ2V0VXNlclBvbGljaWVzKHVzZXJJZCk7XG5cblx0XHRzd2l0Y2ggKHBvbGljaWVzLmNoYXRBdmFpbGFiaWxpdHkpIHtcblx0XHRcdGNhc2UgJ2F2YWlsYWJsZSc6XG5cdFx0XHRcdHJldHVybiB7XG5cdFx0XHRcdFx0cmVhZDogdHJ1ZSxcblx0XHRcdFx0XHR3cml0ZTogdHJ1ZSxcblx0XHRcdFx0fTtcblx0XHRcdGNhc2UgJ3JlYWRvbmx5Jzpcblx0XHRcdFx0cmV0dXJuIHtcblx0XHRcdFx0XHRyZWFkOiB0cnVlLFxuXHRcdFx0XHRcdHdyaXRlOiBmYWxzZSxcblx0XHRcdFx0fTtcblx0XHRcdGNhc2UgJ3VuYXZhaWxhYmxlJzpcblx0XHRcdFx0cmV0dXJuIHtcblx0XHRcdFx0XHRyZWFkOiBmYWxzZSxcblx0XHRcdFx0XHR3cml0ZTogZmFsc2UsXG5cdFx0XHRcdH07XG5cdFx0XHRkZWZhdWx0OlxuXHRcdFx0XHR0aHJvdyBuZXcgRXJyb3IoJ2ludmFsaWQgY2hhdCBhdmFpbGFiaWxpdHkgKHVucmVhY2hhYmxlKScpO1xuXHRcdH1cblx0fVxuXG5cdC8qKiBnZXRDaGF0QXZhaWxhYmlsaXR544Gu57OW6KGj44CC5Li744GrQVBJ5ZG844Gz5Ye644GX5pmC44Gr6LWw44KJ44Gb44Gm44CB5qip6ZmQ55qE44Gr5ZWP6aGM44Gq44GE5aC05ZCI44Gv44Gd44Gu44G+44G+57aa6KGM44GZ44KLICovXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgY2hlY2tDaGF0QXZhaWxhYmlsaXR5KHVzZXJJZDogTWlVc2VyWydpZCddLCBwZXJtaXNzaW9uOiAncmVhZCcgfCAnd3JpdGUnKSB7XG5cdFx0Y29uc3QgcG9saWN5ID0gYXdhaXQgdGhpcy5nZXRDaGF0QXZhaWxhYmlsaXR5KHVzZXJJZCk7XG5cdFx0aWYgKHBvbGljeVtwZXJtaXNzaW9uXSA9PT0gZmFsc2UpIHtcblx0XHRcdHRocm93IG5ldyBFcnJvcignUk9MRV9QRVJNSVNTSU9OX0RFTklFRCcpO1xuXHRcdH1cblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgY3JlYXRlTWVzc2FnZVRvVXNlcihmcm9tVXNlcjogeyBpZDogTWlVc2VyWydpZCddOyBob3N0OiBNaVVzZXJbJ2hvc3QnXTsgfSwgdG9Vc2VyOiBNaVVzZXIsIHBhcmFtczoge1xuXHRcdHRleHQ/OiBzdHJpbmcgfCBudWxsO1xuXHRcdGZpbGU/OiBNaURyaXZlRmlsZSB8IG51bGw7XG5cdFx0dXJpPzogc3RyaW5nIHwgbnVsbDtcblx0fSk6IFByb21pc2U8UGFja2VkPCdDaGF0TWVzc2FnZUxpdGVGb3Ixb24xJz4+IHtcblx0XHRpZiAoZnJvbVVzZXIuaWQgPT09IHRvVXNlci5pZCkge1xuXHRcdFx0dGhyb3cgbmV3IEVycm9yKCd5b3Vyc2VsZicpO1xuXHRcdH1cblxuXHRcdGNvbnN0IGFwcHJvdmFscyA9IGF3YWl0IHRoaXMuY2hhdEFwcHJvdmFsc1JlcG9zaXRvcnkuY3JlYXRlUXVlcnlCdWlsZGVyKCdhcHByb3ZhbCcpXG5cdFx0XHQud2hlcmUobmV3IEJyYWNrZXRzKHFiID0+IHsgLy8g6Ieq5YiG44GM55u45omL44KS6Kix5Y+v44GX44Gm44GE44KL44GLXG5cdFx0XHRcdHFiLndoZXJlKCdhcHByb3ZhbC51c2VySWQgPSA6ZnJvbVVzZXJJZCcsIHsgZnJvbVVzZXJJZDogZnJvbVVzZXIuaWQgfSlcblx0XHRcdFx0XHQuYW5kV2hlcmUoJ2FwcHJvdmFsLm90aGVySWQgPSA6dG9Vc2VySWQnLCB7IHRvVXNlcklkOiB0b1VzZXIuaWQgfSk7XG5cdFx0XHR9KSlcblx0XHRcdC5vcldoZXJlKG5ldyBCcmFja2V0cyhxYiA9PiB7IC8vIOebuOaJi+OBjOiHquWIhuOCkuioseWPr+OBl+OBpuOBhOOCi+OBi1xuXHRcdFx0XHRxYi53aGVyZSgnYXBwcm92YWwudXNlcklkID0gOnRvVXNlcklkJywgeyB0b1VzZXJJZDogdG9Vc2VyLmlkIH0pXG5cdFx0XHRcdFx0LmFuZFdoZXJlKCdhcHByb3ZhbC5vdGhlcklkID0gOmZyb21Vc2VySWQnLCB7IGZyb21Vc2VySWQ6IGZyb21Vc2VyLmlkIH0pO1xuXHRcdFx0fSkpXG5cdFx0XHQudGFrZSgyKVxuXHRcdFx0LmdldE1hbnkoKTtcblxuXHRcdGNvbnN0IG90aGVyQXBwcm92ZWRNZSA9IGFwcHJvdmFscy5zb21lKGFwcHJvdmFsID0+IGFwcHJvdmFsLnVzZXJJZCA9PT0gdG9Vc2VyLmlkKTtcblx0XHRjb25zdCBpQXBwcm92ZWRPdGhlciA9IGFwcHJvdmFscy5zb21lKGFwcHJvdmFsID0+IGFwcHJvdmFsLnVzZXJJZCA9PT0gZnJvbVVzZXIuaWQpO1xuXG5cdFx0aWYgKCFvdGhlckFwcHJvdmVkTWUpIHtcblx0XHRcdGlmICh0b1VzZXIuY2hhdFNjb3BlID09PSAnbm9uZScpIHtcblx0XHRcdFx0dGhyb3cgbmV3IEVycm9yKCdyZWNpcGllbnQgaXMgY2Fubm90IGNoYXQgKG5vbmUpJyk7XG5cdFx0XHR9IGVsc2UgaWYgKHRvVXNlci5jaGF0U2NvcGUgPT09ICdmb2xsb3dlcnMnKSB7XG5cdFx0XHRcdGNvbnN0IGlzRm9sbG93ZXIgPSBhd2FpdCB0aGlzLnVzZXJGb2xsb3dpbmdTZXJ2aWNlLmlzRm9sbG93aW5nKGZyb21Vc2VyLmlkLCB0b1VzZXIuaWQpO1xuXHRcdFx0XHRpZiAoIWlzRm9sbG93ZXIpIHtcblx0XHRcdFx0XHR0aHJvdyBuZXcgRXJyb3IoJ3JlY2lwaWVudCBpcyBjYW5ub3QgY2hhdCAoZm9sbG93ZXJzKScpO1xuXHRcdFx0XHR9XG5cdFx0XHR9IGVsc2UgaWYgKHRvVXNlci5jaGF0U2NvcGUgPT09ICdmb2xsb3dpbmcnKSB7XG5cdFx0XHRcdGNvbnN0IGlzRm9sbG93aW5nID0gYXdhaXQgdGhpcy51c2VyRm9sbG93aW5nU2VydmljZS5pc0ZvbGxvd2luZyh0b1VzZXIuaWQsIGZyb21Vc2VyLmlkKTtcblx0XHRcdFx0aWYgKCFpc0ZvbGxvd2luZykge1xuXHRcdFx0XHRcdHRocm93IG5ldyBFcnJvcigncmVjaXBpZW50IGlzIGNhbm5vdCBjaGF0IChmb2xsb3dpbmcpJyk7XG5cdFx0XHRcdH1cblx0XHRcdH0gZWxzZSBpZiAodG9Vc2VyLmNoYXRTY29wZSA9PT0gJ211dHVhbCcpIHtcblx0XHRcdFx0Y29uc3QgaXNNdXR1YWwgPSBhd2FpdCB0aGlzLnVzZXJGb2xsb3dpbmdTZXJ2aWNlLmlzTXV0dWFsKGZyb21Vc2VyLmlkLCB0b1VzZXIuaWQpO1xuXHRcdFx0XHRpZiAoIWlzTXV0dWFsKSB7XG5cdFx0XHRcdFx0dGhyb3cgbmV3IEVycm9yKCdyZWNpcGllbnQgaXMgY2Fubm90IGNoYXQgKG11dHVhbCknKTtcblx0XHRcdFx0fVxuXHRcdFx0fVxuXHRcdH1cblxuXHRcdGlmICghKGF3YWl0IHRoaXMuZ2V0Q2hhdEF2YWlsYWJpbGl0eSh0b1VzZXIuaWQpKS53cml0ZSkge1xuXHRcdFx0dGhyb3cgbmV3IEVycm9yKCdyZWNpcGllbnQgaXMgY2Fubm90IGNoYXQgKHBvbGljeSknKTtcblx0XHR9XG5cblx0XHRjb25zdCBibG9ja2VkID0gYXdhaXQgdGhpcy51c2VyQmxvY2tpbmdTZXJ2aWNlLmNoZWNrQmxvY2tlZCh0b1VzZXIuaWQsIGZyb21Vc2VyLmlkKTtcblx0XHRpZiAoYmxvY2tlZCkge1xuXHRcdFx0dGhyb3cgbmV3IEVycm9yKCdibG9ja2VkJyk7XG5cdFx0fVxuXG5cdFx0Y29uc3QgbWVzc2FnZSA9IHtcblx0XHRcdGlkOiB0aGlzLmlkU2VydmljZS5nZW4oKSxcblx0XHRcdGZyb21Vc2VySWQ6IGZyb21Vc2VyLmlkLFxuXHRcdFx0dG9Vc2VySWQ6IHRvVXNlci5pZCxcblx0XHRcdHRleHQ6IHBhcmFtcy50ZXh0ID8gcGFyYW1zLnRleHQudHJpbSgpIDogbnVsbCxcblx0XHRcdGZpbGVJZDogcGFyYW1zLmZpbGUgPyBwYXJhbXMuZmlsZS5pZCA6IG51bGwsXG5cdFx0XHRyZWFkczogW10sXG5cdFx0XHR1cmk6IHBhcmFtcy51cmkgPz8gbnVsbCxcblx0XHR9IHNhdGlzZmllcyBQYXJ0aWFsPE1pQ2hhdE1lc3NhZ2U+O1xuXG5cdFx0Y29uc3QgaW5zZXJ0ZWQgPSBhd2FpdCB0aGlzLmNoYXRNZXNzYWdlc1JlcG9zaXRvcnkuaW5zZXJ0T25lKG1lc3NhZ2UpO1xuXG5cdFx0Ly8g55u45omL44KS6Kix5Y+v44GX44Gm44GK44GPXG5cdFx0aWYgKCFpQXBwcm92ZWRPdGhlcikge1xuXHRcdFx0dGhpcy5jaGF0QXBwcm92YWxzUmVwb3NpdG9yeS5pbnNlcnRPbmUoe1xuXHRcdFx0XHRpZDogdGhpcy5pZFNlcnZpY2UuZ2VuKCksXG5cdFx0XHRcdHVzZXJJZDogZnJvbVVzZXIuaWQsXG5cdFx0XHRcdG90aGVySWQ6IHRvVXNlci5pZCxcblx0XHRcdH0pO1xuXHRcdH1cblxuXHRcdGNvbnN0IHBhY2tlZE1lc3NhZ2UgPSBhd2FpdCB0aGlzLmNoYXRFbnRpdHlTZXJ2aWNlLnBhY2tNZXNzYWdlTGl0ZUZvcjFvbjEoaW5zZXJ0ZWQpO1xuXG5cdFx0aWYgKHRoaXMudXNlckVudGl0eVNlcnZpY2UuaXNMb2NhbFVzZXIodG9Vc2VyKSkge1xuXHRcdFx0Y29uc3QgcmVkaXNQaXBlbGluZSA9IHRoaXMucmVkaXNDbGllbnQucGlwZWxpbmUoKTtcblx0XHRcdHJlZGlzUGlwZWxpbmUuc2V0KGBuZXdVc2VyQ2hhdE1lc3NhZ2VFeGlzdHM6JHt0b1VzZXIuaWR9OiR7ZnJvbVVzZXIuaWR9YCwgbWVzc2FnZS5pZCk7XG5cdFx0XHRyZWRpc1BpcGVsaW5lLnNhZGQoYG5ld0NoYXRNZXNzYWdlc0V4aXN0czoke3RvVXNlci5pZH1gLCBgdXNlcjoke2Zyb21Vc2VyLmlkfWApO1xuXHRcdFx0cmVkaXNQaXBlbGluZS5leGVjKCk7XG5cdFx0fVxuXG5cdFx0aWYgKHRoaXMudXNlckVudGl0eVNlcnZpY2UuaXNMb2NhbFVzZXIoZnJvbVVzZXIpKSB7XG5cdFx0XHQvLyDoh6rliIbjga7jgrnjg4jjg6rjg7zjg6Bcblx0XHRcdHRoaXMuZ2xvYmFsRXZlbnRTZXJ2aWNlLnB1Ymxpc2hDaGF0VXNlclN0cmVhbShmcm9tVXNlci5pZCwgdG9Vc2VyLmlkLCAnbWVzc2FnZScsIHBhY2tlZE1lc3NhZ2UpO1xuXHRcdH1cblxuXHRcdGlmICh0aGlzLnVzZXJFbnRpdHlTZXJ2aWNlLmlzTG9jYWxVc2VyKHRvVXNlcikpIHtcblx0XHRcdC8vIOebuOaJi+OBruOCueODiOODquODvOODoFxuXHRcdFx0dGhpcy5nbG9iYWxFdmVudFNlcnZpY2UucHVibGlzaENoYXRVc2VyU3RyZWFtKHRvVXNlci5pZCwgZnJvbVVzZXIuaWQsICdtZXNzYWdlJywgcGFja2VkTWVzc2FnZSk7XG5cdFx0fVxuXG5cdFx0Ly8gM+enkue1jOOBo+OBpuOCguaXouiqreOBq+OBquOCieOBquOBi+OBo+OBn+OCieOCpOODmeODs+ODiOeZuuihjFxuXHRcdGlmICh0aGlzLnVzZXJFbnRpdHlTZXJ2aWNlLmlzTG9jYWxVc2VyKHRvVXNlcikpIHtcblx0XHRcdHNldFRpbWVvdXQoYXN5bmMgKCkgPT4ge1xuXHRcdFx0XHRjb25zdCBtYXJrZXIgPSBhd2FpdCB0aGlzLnJlZGlzQ2xpZW50LmdldChgbmV3VXNlckNoYXRNZXNzYWdlRXhpc3RzOiR7dG9Vc2VyLmlkfToke2Zyb21Vc2VyLmlkfWApO1xuXG5cdFx0XHRcdGlmIChtYXJrZXIgPT0gbnVsbCkgcmV0dXJuOyAvLyDml6Loqq1cblxuXHRcdFx0XHRjb25zdCBwYWNrZWRNZXNzYWdlRm9yVG8gPSBhd2FpdCB0aGlzLmNoYXRFbnRpdHlTZXJ2aWNlLnBhY2tNZXNzYWdlRGV0YWlsZWQoaW5zZXJ0ZWQsIHRvVXNlcik7XG5cdFx0XHRcdHRoaXMuZ2xvYmFsRXZlbnRTZXJ2aWNlLnB1Ymxpc2hNYWluU3RyZWFtKHRvVXNlci5pZCwgJ25ld0NoYXRNZXNzYWdlJywgcGFja2VkTWVzc2FnZUZvclRvKTtcblx0XHRcdFx0dGhpcy5wdXNoTm90aWZpY2F0aW9uU2VydmljZS5wdXNoTm90aWZpY2F0aW9uKHRvVXNlci5pZCwgJ25ld0NoYXRNZXNzYWdlJywgcGFja2VkTWVzc2FnZUZvclRvKTtcblx0XHRcdH0sIDMwMDApO1xuXHRcdH1cblxuXHRcdHJldHVybiBwYWNrZWRNZXNzYWdlO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyBjcmVhdGVNZXNzYWdlVG9Sb29tKGZyb21Vc2VyOiB7IGlkOiBNaVVzZXJbJ2lkJ107IGhvc3Q6IE1pVXNlclsnaG9zdCddOyB9LCB0b1Jvb206IE1pQ2hhdFJvb20sIHBhcmFtczoge1xuXHRcdHRleHQ/OiBzdHJpbmcgfCBudWxsO1xuXHRcdGZpbGU/OiBNaURyaXZlRmlsZSB8IG51bGw7XG5cdFx0dXJpPzogc3RyaW5nIHwgbnVsbDtcblx0fSk6IFByb21pc2U8UGFja2VkPCdDaGF0TWVzc2FnZUxpdGVGb3JSb29tJz4+IHtcblx0XHRjb25zdCBtZW1iZXJzaGlwcyA9IChhd2FpdCB0aGlzLmNoYXRSb29tTWVtYmVyc2hpcHNSZXBvc2l0b3J5LmZpbmRCeSh7IHJvb21JZDogdG9Sb29tLmlkIH0pKS5tYXAobSA9PiAoe1xuXHRcdFx0dXNlcklkOiBtLnVzZXJJZCxcblx0XHRcdGlzTXV0ZWQ6IG0uaXNNdXRlZCxcblx0XHR9KSkuY29uY2F0KHsgLy8gb3duZXLjga9tZW1iZXJzaGlw44Os44Kz44O844OJ44KS5L2c44KJ44Gq44GE44Gf44KBXG5cdFx0XHR1c2VySWQ6IHRvUm9vbS5vd25lcklkLFxuXHRcdFx0aXNNdXRlZDogZmFsc2UsXG5cdFx0fSk7XG5cblx0XHRpZiAoIW1lbWJlcnNoaXBzLnNvbWUobWVtYmVyID0+IG1lbWJlci51c2VySWQgPT09IGZyb21Vc2VyLmlkKSkge1xuXHRcdFx0dGhyb3cgbmV3IEVycm9yKCd5b3UgYXJlIG5vdCBhIG1lbWJlciBvZiB0aGUgcm9vbScpO1xuXHRcdH1cblxuXHRcdGNvbnN0IG1lbWJlcnNoaXBzT3RoZXJUaGFuTWUgPSBtZW1iZXJzaGlwcy5maWx0ZXIobWVtYmVyID0+IG1lbWJlci51c2VySWQgIT09IGZyb21Vc2VyLmlkKTtcblxuXHRcdGNvbnN0IG1lc3NhZ2UgPSB7XG5cdFx0XHRpZDogdGhpcy5pZFNlcnZpY2UuZ2VuKCksXG5cdFx0XHRmcm9tVXNlcklkOiBmcm9tVXNlci5pZCxcblx0XHRcdHRvUm9vbUlkOiB0b1Jvb20uaWQsXG5cdFx0XHR0ZXh0OiBwYXJhbXMudGV4dCA/IHBhcmFtcy50ZXh0LnRyaW0oKSA6IG51bGwsXG5cdFx0XHRmaWxlSWQ6IHBhcmFtcy5maWxlID8gcGFyYW1zLmZpbGUuaWQgOiBudWxsLFxuXHRcdFx0cmVhZHM6IFtdLFxuXHRcdFx0dXJpOiBwYXJhbXMudXJpID8/IG51bGwsXG5cdFx0fSBzYXRpc2ZpZXMgUGFydGlhbDxNaUNoYXRNZXNzYWdlPjtcblxuXHRcdGNvbnN0IGluc2VydGVkID0gYXdhaXQgdGhpcy5jaGF0TWVzc2FnZXNSZXBvc2l0b3J5Lmluc2VydE9uZShtZXNzYWdlKTtcblxuXHRcdGNvbnN0IHBhY2tlZE1lc3NhZ2UgPSBhd2FpdCB0aGlzLmNoYXRFbnRpdHlTZXJ2aWNlLnBhY2tNZXNzYWdlTGl0ZUZvclJvb20oaW5zZXJ0ZWQpO1xuXG5cdFx0dGhpcy5nbG9iYWxFdmVudFNlcnZpY2UucHVibGlzaENoYXRSb29tU3RyZWFtKHRvUm9vbS5pZCwgJ21lc3NhZ2UnLCBwYWNrZWRNZXNzYWdlKTtcblxuXHRcdGNvbnN0IHJlZGlzUGlwZWxpbmUgPSB0aGlzLnJlZGlzQ2xpZW50LnBpcGVsaW5lKCk7XG5cdFx0Zm9yIChjb25zdCBtZW1iZXJzaGlwIG9mIG1lbWJlcnNoaXBzT3RoZXJUaGFuTWUpIHtcblx0XHRcdGlmIChtZW1iZXJzaGlwLmlzTXV0ZWQpIGNvbnRpbnVlO1xuXG5cdFx0XHRyZWRpc1BpcGVsaW5lLnNldChgbmV3Um9vbUNoYXRNZXNzYWdlRXhpc3RzOiR7bWVtYmVyc2hpcC51c2VySWR9OiR7dG9Sb29tLmlkfWAsIG1lc3NhZ2UuaWQpO1xuXHRcdFx0cmVkaXNQaXBlbGluZS5zYWRkKGBuZXdDaGF0TWVzc2FnZXNFeGlzdHM6JHttZW1iZXJzaGlwLnVzZXJJZH1gLCBgcm9vbToke3RvUm9vbS5pZH1gKTtcblx0XHR9XG5cdFx0cmVkaXNQaXBlbGluZS5leGVjKCk7XG5cblx0XHQvLyAz56eS57WM44Gj44Gm44KC5pei6Kqt44Gr44Gq44KJ44Gq44GL44Gj44Gf44KJ44Kk44OZ44Oz44OI55m66KGMXG5cdFx0c2V0VGltZW91dChhc3luYyAoKSA9PiB7XG5cdFx0XHRjb25zdCByZWRpc1BpcGVsaW5lID0gdGhpcy5yZWRpc0NsaWVudC5waXBlbGluZSgpO1xuXHRcdFx0Zm9yIChjb25zdCBtZW1iZXJzaGlwIG9mIG1lbWJlcnNoaXBzT3RoZXJUaGFuTWUpIHtcblx0XHRcdFx0cmVkaXNQaXBlbGluZS5nZXQoYG5ld1Jvb21DaGF0TWVzc2FnZUV4aXN0czoke21lbWJlcnNoaXAudXNlcklkfToke3RvUm9vbS5pZH1gKTtcblx0XHRcdH1cblx0XHRcdGNvbnN0IG1hcmtlcnMgPSBhd2FpdCByZWRpc1BpcGVsaW5lLmV4ZWMoKTtcblx0XHRcdGlmIChtYXJrZXJzID09IG51bGwpIHRocm93IG5ldyBFcnJvcigncmVkaXMgZXJyb3InKTtcblxuXHRcdFx0aWYgKG1hcmtlcnMuZXZlcnkobWFya2VyID0+IG1hcmtlclsxXSA9PSBudWxsKSkgcmV0dXJuO1xuXG5cdFx0XHRjb25zdCBwYWNrZWRNZXNzYWdlRm9yVG8gPSBhd2FpdCB0aGlzLmNoYXRFbnRpdHlTZXJ2aWNlLnBhY2tNZXNzYWdlRGV0YWlsZWQoaW5zZXJ0ZWQpO1xuXG5cdFx0XHRmb3IgKGxldCBpID0gMDsgaSA8IG1lbWJlcnNoaXBzT3RoZXJUaGFuTWUubGVuZ3RoOyBpKyspIHtcblx0XHRcdFx0Y29uc3QgbWFya2VyID0gbWFya2Vyc1tpXVsxXTtcblx0XHRcdFx0aWYgKG1hcmtlciA9PSBudWxsKSBjb250aW51ZTtcblxuXHRcdFx0XHR0aGlzLmdsb2JhbEV2ZW50U2VydmljZS5wdWJsaXNoTWFpblN0cmVhbShtZW1iZXJzaGlwc090aGVyVGhhbk1lW2ldLnVzZXJJZCwgJ25ld0NoYXRNZXNzYWdlJywgcGFja2VkTWVzc2FnZUZvclRvKTtcblx0XHRcdFx0dGhpcy5wdXNoTm90aWZpY2F0aW9uU2VydmljZS5wdXNoTm90aWZpY2F0aW9uKG1lbWJlcnNoaXBzT3RoZXJUaGFuTWVbaV0udXNlcklkLCAnbmV3Q2hhdE1lc3NhZ2UnLCBwYWNrZWRNZXNzYWdlRm9yVG8pO1xuXHRcdFx0fVxuXHRcdH0sIDMwMDApO1xuXG5cdFx0cmV0dXJuIHBhY2tlZE1lc3NhZ2U7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIHJlYWRVc2VyQ2hhdE1lc3NhZ2UoXG5cdFx0cmVhZGVySWQ6IE1pVXNlclsnaWQnXSxcblx0XHRzZW5kZXJJZDogTWlVc2VyWydpZCddLFxuXHQpOiBQcm9taXNlPHZvaWQ+IHtcblx0XHRjb25zdCByZWRpc1BpcGVsaW5lID0gdGhpcy5yZWRpc0NsaWVudC5waXBlbGluZSgpO1xuXHRcdHJlZGlzUGlwZWxpbmUuZGVsKGBuZXdVc2VyQ2hhdE1lc3NhZ2VFeGlzdHM6JHtyZWFkZXJJZH06JHtzZW5kZXJJZH1gKTtcblx0XHRyZWRpc1BpcGVsaW5lLnNyZW0oYG5ld0NoYXRNZXNzYWdlc0V4aXN0czoke3JlYWRlcklkfWAsIGB1c2VyOiR7c2VuZGVySWR9YCk7XG5cdFx0YXdhaXQgcmVkaXNQaXBlbGluZS5leGVjKCk7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIHJlYWRSb29tQ2hhdE1lc3NhZ2UoXG5cdFx0cmVhZGVySWQ6IE1pVXNlclsnaWQnXSxcblx0XHRyb29tSWQ6IE1pQ2hhdFJvb21bJ2lkJ10sXG5cdCk6IFByb21pc2U8dm9pZD4ge1xuXHRcdGNvbnN0IHJlZGlzUGlwZWxpbmUgPSB0aGlzLnJlZGlzQ2xpZW50LnBpcGVsaW5lKCk7XG5cdFx0cmVkaXNQaXBlbGluZS5kZWwoYG5ld1Jvb21DaGF0TWVzc2FnZUV4aXN0czoke3JlYWRlcklkfToke3Jvb21JZH1gKTtcblx0XHRyZWRpc1BpcGVsaW5lLnNyZW0oYG5ld0NoYXRNZXNzYWdlc0V4aXN0czoke3JlYWRlcklkfWAsIGByb29tOiR7cm9vbUlkfWApO1xuXHRcdGF3YWl0IHJlZGlzUGlwZWxpbmUuZXhlYygpO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyByZWFkQWxsQ2hhdE1lc3NhZ2VzKFxuXHRcdHJlYWRlcklkOiBNaVVzZXJbJ2lkJ10sXG5cdCk6IFByb21pc2U8dm9pZD4ge1xuXHRcdGNvbnN0IHJlZGlzUGlwZWxpbmUgPSB0aGlzLnJlZGlzQ2xpZW50LnBpcGVsaW5lKCk7XG5cdFx0Ly8gVE9ETzogbmV3VXNlckNoYXRNZXNzYWdlRXhpc3RzIOOBqOOBiyBuZXdSb29tQ2hhdE1lc3NhZ2VFeGlzdHMg44KC5raI44GX44Gf44GEKOOBkeOBqeOCreODvOOBruWIl+aMmeOBjOW/heimgeOBq+OBquOBo+OBpumdouWAkilcblx0XHRyZWRpc1BpcGVsaW5lLmRlbChgbmV3Q2hhdE1lc3NhZ2VzRXhpc3RzOiR7cmVhZGVySWR9YCk7XG5cdFx0YXdhaXQgcmVkaXNQaXBlbGluZS5leGVjKCk7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGZpbmRNZXNzYWdlQnlJZChtZXNzYWdlSWQ6IE1pQ2hhdE1lc3NhZ2VbJ2lkJ10pIHtcblx0XHRyZXR1cm4gdGhpcy5jaGF0TWVzc2FnZXNSZXBvc2l0b3J5LmZpbmRPbmVCeSh7IGlkOiBtZXNzYWdlSWQgfSk7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGZpbmRNeU1lc3NhZ2VCeUlkKHVzZXJJZDogTWlVc2VyWydpZCddLCBtZXNzYWdlSWQ6IE1pQ2hhdE1lc3NhZ2VbJ2lkJ10pIHtcblx0XHRyZXR1cm4gdGhpcy5jaGF0TWVzc2FnZXNSZXBvc2l0b3J5LmZpbmRPbmVCeSh7IGlkOiBtZXNzYWdlSWQsIGZyb21Vc2VySWQ6IHVzZXJJZCB9KTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgaGFzUGVybWlzc2lvblRvVmlld1Jvb21UaW1lbGluZShtZUlkOiBNaVVzZXJbJ2lkJ10sIHJvb206IE1pQ2hhdFJvb20pIHtcblx0XHRpZiAoYXdhaXQgdGhpcy5pc1Jvb21NZW1iZXIocm9vbSwgbWVJZCkpIHtcblx0XHRcdHJldHVybiB0cnVlO1xuXHRcdH0gZWxzZSB7XG5cdFx0XHRjb25zdCBpQW1Nb2RlcmF0b3IgPSBhd2FpdCB0aGlzLnJvbGVTZXJ2aWNlLmlzTW9kZXJhdG9yKHsgaWQ6IG1lSWQgfSk7XG5cdFx0XHRpZiAoaUFtTW9kZXJhdG9yKSB7XG5cdFx0XHRcdHJldHVybiB0cnVlO1xuXHRcdFx0fVxuXG5cdFx0XHRyZXR1cm4gZmFsc2U7XG5cdFx0fVxuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyBkZWxldGVNZXNzYWdlKG1lc3NhZ2U6IE1pQ2hhdE1lc3NhZ2UpIHtcblx0XHRhd2FpdCB0aGlzLmNoYXRNZXNzYWdlc1JlcG9zaXRvcnkuZGVsZXRlKG1lc3NhZ2UuaWQpO1xuXG5cdFx0aWYgKG1lc3NhZ2UudG9Vc2VySWQpIHtcblx0XHRcdGNvbnN0IFtmcm9tVXNlciwgdG9Vc2VyXSA9IGF3YWl0IFByb21pc2UuYWxsKFtcblx0XHRcdFx0dGhpcy51c2Vyc1JlcG9zaXRvcnkuZmluZE9uZUJ5T3JGYWlsKHsgaWQ6IG1lc3NhZ2UuZnJvbVVzZXJJZCB9KSxcblx0XHRcdFx0dGhpcy51c2Vyc1JlcG9zaXRvcnkuZmluZE9uZUJ5T3JGYWlsKHsgaWQ6IG1lc3NhZ2UudG9Vc2VySWQgfSksXG5cdFx0XHRdKTtcblxuXHRcdFx0aWYgKHRoaXMudXNlckVudGl0eVNlcnZpY2UuaXNMb2NhbFVzZXIoZnJvbVVzZXIpKSB0aGlzLmdsb2JhbEV2ZW50U2VydmljZS5wdWJsaXNoQ2hhdFVzZXJTdHJlYW0obWVzc2FnZS5mcm9tVXNlcklkLCBtZXNzYWdlLnRvVXNlcklkLCAnZGVsZXRlZCcsIG1lc3NhZ2UuaWQpO1xuXHRcdFx0aWYgKHRoaXMudXNlckVudGl0eVNlcnZpY2UuaXNMb2NhbFVzZXIodG9Vc2VyKSkgdGhpcy5nbG9iYWxFdmVudFNlcnZpY2UucHVibGlzaENoYXRVc2VyU3RyZWFtKG1lc3NhZ2UudG9Vc2VySWQsIG1lc3NhZ2UuZnJvbVVzZXJJZCwgJ2RlbGV0ZWQnLCBtZXNzYWdlLmlkKTtcblxuXHRcdFx0aWYgKHRoaXMudXNlckVudGl0eVNlcnZpY2UuaXNMb2NhbFVzZXIoZnJvbVVzZXIpICYmIHRoaXMudXNlckVudGl0eVNlcnZpY2UuaXNSZW1vdGVVc2VyKHRvVXNlcikpIHtcblx0XHRcdFx0Ly9jb25zdCBhY3Rpdml0eSA9IHRoaXMuYXBSZW5kZXJlclNlcnZpY2UuYWRkQ29udGV4dCh0aGlzLmFwUmVuZGVyZXJTZXJ2aWNlLnJlbmRlckRlbGV0ZSh0aGlzLmFwUmVuZGVyZXJTZXJ2aWNlLnJlbmRlclRvbWJzdG9uZShgJHt0aGlzLmNvbmZpZy51cmx9L25vdGVzLyR7bWVzc2FnZS5pZH1gKSwgZnJvbVVzZXIpKTtcblx0XHRcdFx0Ly90aGlzLnF1ZXVlU2VydmljZS5kZWxpdmVyKGZyb21Vc2VyLCBhY3Rpdml0eSwgdG9Vc2VyLmluYm94KTtcblx0XHRcdH1cblx0XHR9IGVsc2UgaWYgKG1lc3NhZ2UudG9Sb29tSWQpIHtcblx0XHRcdHRoaXMuZ2xvYmFsRXZlbnRTZXJ2aWNlLnB1Ymxpc2hDaGF0Um9vbVN0cmVhbShtZXNzYWdlLnRvUm9vbUlkLCAnZGVsZXRlZCcsIG1lc3NhZ2UuaWQpO1xuXHRcdH1cblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgdXNlclRpbWVsaW5lKG1lSWQ6IE1pVXNlclsnaWQnXSwgb3RoZXJJZDogTWlVc2VyWydpZCddLCBsaW1pdDogbnVtYmVyLCBzaW5jZUlkPzogTWlDaGF0TWVzc2FnZVsnaWQnXSB8IG51bGwsIHVudGlsSWQ/OiBNaUNoYXRNZXNzYWdlWydpZCddIHwgbnVsbCkge1xuXHRcdGNvbnN0IHF1ZXJ5ID0gdGhpcy5xdWVyeVNlcnZpY2UubWFrZVBhZ2luYXRpb25RdWVyeSh0aGlzLmNoYXRNZXNzYWdlc1JlcG9zaXRvcnkuY3JlYXRlUXVlcnlCdWlsZGVyKCdtZXNzYWdlJyksIHNpbmNlSWQsIHVudGlsSWQpXG5cdFx0XHQuYW5kV2hlcmUobmV3IEJyYWNrZXRzKHFiID0+IHtcblx0XHRcdFx0cWJcblx0XHRcdFx0XHQud2hlcmUobmV3IEJyYWNrZXRzKHFiID0+IHtcblx0XHRcdFx0XHRcdHFiXG5cdFx0XHRcdFx0XHRcdC53aGVyZSgnbWVzc2FnZS5mcm9tVXNlcklkID0gOm1lSWQnKVxuXHRcdFx0XHRcdFx0XHQuYW5kV2hlcmUoJ21lc3NhZ2UudG9Vc2VySWQgPSA6b3RoZXJJZCcpO1xuXHRcdFx0XHRcdH0pKVxuXHRcdFx0XHRcdC5vcldoZXJlKG5ldyBCcmFja2V0cyhxYiA9PiB7XG5cdFx0XHRcdFx0XHRxYlxuXHRcdFx0XHRcdFx0XHQud2hlcmUoJ21lc3NhZ2UuZnJvbVVzZXJJZCA9IDpvdGhlcklkJylcblx0XHRcdFx0XHRcdFx0LmFuZFdoZXJlKCdtZXNzYWdlLnRvVXNlcklkID0gOm1lSWQnKTtcblx0XHRcdFx0XHR9KSk7XG5cdFx0XHR9KSlcblx0XHRcdC5zZXRQYXJhbWV0ZXIoJ21lSWQnLCBtZUlkKVxuXHRcdFx0LnNldFBhcmFtZXRlcignb3RoZXJJZCcsIG90aGVySWQpO1xuXG5cdFx0Y29uc3QgbWVzc2FnZXMgPSBhd2FpdCBxdWVyeS50YWtlKGxpbWl0KS5nZXRNYW55KCk7XG5cblx0XHRyZXR1cm4gbWVzc2FnZXM7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIHJvb21UaW1lbGluZShyb29tSWQ6IE1pQ2hhdFJvb21bJ2lkJ10sIGxpbWl0OiBudW1iZXIsIHNpbmNlSWQ/OiBNaUNoYXRNZXNzYWdlWydpZCddIHwgbnVsbCwgdW50aWxJZD86IE1pQ2hhdE1lc3NhZ2VbJ2lkJ10gfCBudWxsKSB7XG5cdFx0Y29uc3QgcXVlcnkgPSB0aGlzLnF1ZXJ5U2VydmljZS5tYWtlUGFnaW5hdGlvblF1ZXJ5KHRoaXMuY2hhdE1lc3NhZ2VzUmVwb3NpdG9yeS5jcmVhdGVRdWVyeUJ1aWxkZXIoJ21lc3NhZ2UnKSwgc2luY2VJZCwgdW50aWxJZClcblx0XHRcdC5hbmRXaGVyZSgnbWVzc2FnZS50b1Jvb21JZCA9IDpyb29tSWQnLCB7IHJvb21JZCB9KVxuXHRcdFx0LmxlZnRKb2luQW5kU2VsZWN0KCdtZXNzYWdlLmZpbGUnLCAnZmlsZScpXG5cdFx0XHQubGVmdEpvaW5BbmRTZWxlY3QoJ21lc3NhZ2UuZnJvbVVzZXInLCAnZnJvbVVzZXInKTtcblxuXHRcdGNvbnN0IG1lc3NhZ2VzID0gYXdhaXQgcXVlcnkudGFrZShsaW1pdCkuZ2V0TWFueSgpO1xuXG5cdFx0cmV0dXJuIG1lc3NhZ2VzO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyB1c2VySGlzdG9yeShtZUlkOiBNaVVzZXJbJ2lkJ10sIGxpbWl0OiBudW1iZXIpOiBQcm9taXNlPE1pQ2hhdE1lc3NhZ2VbXT4ge1xuXHRcdGNvbnN0IGhpc3Rvcnk6IE1pQ2hhdE1lc3NhZ2VbXSA9IFtdO1xuXG5cdFx0Y29uc3QgbXV0aW5nUXVlcnkgPSB0aGlzLm11dGluZ3NSZXBvc2l0b3J5LmNyZWF0ZVF1ZXJ5QnVpbGRlcignbXV0aW5nJylcblx0XHRcdC5zZWxlY3QoJ211dGluZy5tdXRlZUlkJylcblx0XHRcdC53aGVyZSgnbXV0aW5nLm11dGVySWQgPSA6bXV0ZXJJZCcsIHsgbXV0ZXJJZDogbWVJZCB9KTtcblxuXHRcdGZvciAobGV0IGkgPSAwOyBpIDwgbGltaXQ7IGkrKykge1xuXHRcdFx0Y29uc3QgZm91bmQgPSBoaXN0b3J5Lm1hcChtID0+IChtLmZyb21Vc2VySWQgPT09IG1lSWQpID8gbS50b1VzZXJJZCEgOiBtLmZyb21Vc2VySWQhKTtcblxuXHRcdFx0Y29uc3QgcXVlcnkgPSB0aGlzLmNoYXRNZXNzYWdlc1JlcG9zaXRvcnkuY3JlYXRlUXVlcnlCdWlsZGVyKCdtZXNzYWdlJylcblx0XHRcdFx0Lm9yZGVyQnkoJ21lc3NhZ2UuaWQnLCAnREVTQycpXG5cdFx0XHRcdC53aGVyZShuZXcgQnJhY2tldHMocWIgPT4ge1xuXHRcdFx0XHRcdHFiXG5cdFx0XHRcdFx0XHQud2hlcmUoJ21lc3NhZ2UuZnJvbVVzZXJJZCA9IDptZUlkJywgeyBtZUlkOiBtZUlkIH0pXG5cdFx0XHRcdFx0XHQub3JXaGVyZSgnbWVzc2FnZS50b1VzZXJJZCA9IDptZUlkJywgeyBtZUlkOiBtZUlkIH0pO1xuXHRcdFx0XHR9KSlcblx0XHRcdFx0LmFuZFdoZXJlKCdtZXNzYWdlLnRvUm9vbUlkIElTIE5VTEwnKVxuXHRcdFx0XHQuYW5kV2hlcmUoYG1lc3NhZ2UuZnJvbVVzZXJJZCBOT1QgSU4gKCR7IG11dGluZ1F1ZXJ5LmdldFF1ZXJ5KCkgfSlgKVxuXHRcdFx0XHQuYW5kV2hlcmUoYG1lc3NhZ2UudG9Vc2VySWQgTk9UIElOICgkeyBtdXRpbmdRdWVyeS5nZXRRdWVyeSgpIH0pYCk7XG5cblx0XHRcdGlmIChmb3VuZC5sZW5ndGggPiAwKSB7XG5cdFx0XHRcdHF1ZXJ5LmFuZFdoZXJlKCdtZXNzYWdlLmZyb21Vc2VySWQgTk9UIElOICg6Li4uZm91bmQpJywgeyBmb3VuZDogZm91bmQgfSk7XG5cdFx0XHRcdHF1ZXJ5LmFuZFdoZXJlKCdtZXNzYWdlLnRvVXNlcklkIE5PVCBJTiAoOi4uLmZvdW5kKScsIHsgZm91bmQ6IGZvdW5kIH0pO1xuXHRcdFx0fVxuXG5cdFx0XHRxdWVyeS5zZXRQYXJhbWV0ZXJzKG11dGluZ1F1ZXJ5LmdldFBhcmFtZXRlcnMoKSk7XG5cblx0XHRcdGNvbnN0IG1lc3NhZ2UgPSBhd2FpdCBxdWVyeS5nZXRPbmUoKTtcblxuXHRcdFx0aWYgKG1lc3NhZ2UpIHtcblx0XHRcdFx0aGlzdG9yeS5wdXNoKG1lc3NhZ2UpO1xuXHRcdFx0fSBlbHNlIHtcblx0XHRcdFx0YnJlYWs7XG5cdFx0XHR9XG5cdFx0fVxuXG5cdFx0cmV0dXJuIGhpc3Rvcnk7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIHJvb21IaXN0b3J5KG1lSWQ6IE1pVXNlclsnaWQnXSwgbGltaXQ6IG51bWJlcik6IFByb21pc2U8TWlDaGF0TWVzc2FnZVtdPiB7XG5cdFx0Ly8gVE9ETzog5LiA5Zue44Gu44Kv44Ko44Oq44Gr44G+44Go44KB44KJ44KM44KL44GL44KCXG5cdFx0Y29uc3QgW21lbWJlclJvb21JZHMsIG93bmVkUm9vbUlkc10gPSBhd2FpdCBQcm9taXNlLmFsbChbXG5cdFx0XHR0aGlzLmNoYXRSb29tTWVtYmVyc2hpcHNSZXBvc2l0b3J5LmZpbmRCeSh7XG5cdFx0XHRcdHVzZXJJZDogbWVJZCxcblx0XHRcdH0pLnRoZW4oeHMgPT4geHMubWFwKHggPT4geC5yb29tSWQpKSxcblx0XHRcdHRoaXMuY2hhdFJvb21zUmVwb3NpdG9yeS5maW5kQnkoe1xuXHRcdFx0XHRvd25lcklkOiBtZUlkLFxuXHRcdFx0fSkudGhlbih4cyA9PiB4cy5tYXAoeCA9PiB4LmlkKSksXG5cdFx0XSk7XG5cblx0XHRjb25zdCByb29tSWRzID0gbWVtYmVyUm9vbUlkcy5jb25jYXQob3duZWRSb29tSWRzKTtcblxuXHRcdGlmIChtZW1iZXJSb29tSWRzLmxlbmd0aCA9PT0gMCAmJiBvd25lZFJvb21JZHMubGVuZ3RoID09PSAwKSB7XG5cdFx0XHRyZXR1cm4gW107XG5cdFx0fVxuXG5cdFx0Y29uc3QgaGlzdG9yeTogTWlDaGF0TWVzc2FnZVtdID0gW107XG5cblx0XHRmb3IgKGxldCBpID0gMDsgaSA8IGxpbWl0OyBpKyspIHtcblx0XHRcdGNvbnN0IGZvdW5kID0gaGlzdG9yeS5tYXAobSA9PiBtLnRvUm9vbUlkISk7XG5cblx0XHRcdGNvbnN0IHF1ZXJ5ID0gdGhpcy5jaGF0TWVzc2FnZXNSZXBvc2l0b3J5LmNyZWF0ZVF1ZXJ5QnVpbGRlcignbWVzc2FnZScpXG5cdFx0XHRcdC5vcmRlckJ5KCdtZXNzYWdlLmlkJywgJ0RFU0MnKVxuXHRcdFx0XHQud2hlcmUoJ21lc3NhZ2UudG9Sb29tSWQgSU4gKDouLi5yb29tSWRzKScsIHsgcm9vbUlkcyB9KTtcblxuXHRcdFx0aWYgKGZvdW5kLmxlbmd0aCA+IDApIHtcblx0XHRcdFx0cXVlcnkuYW5kV2hlcmUoJ21lc3NhZ2UudG9Sb29tSWQgTk9UIElOICg6Li4uZm91bmQpJywgeyBmb3VuZDogZm91bmQgfSk7XG5cdFx0XHR9XG5cblx0XHRcdGNvbnN0IG1lc3NhZ2UgPSBhd2FpdCBxdWVyeS5nZXRPbmUoKTtcblxuXHRcdFx0aWYgKG1lc3NhZ2UpIHtcblx0XHRcdFx0aGlzdG9yeS5wdXNoKG1lc3NhZ2UpO1xuXHRcdFx0fSBlbHNlIHtcblx0XHRcdFx0YnJlYWs7XG5cdFx0XHR9XG5cdFx0fVxuXG5cdFx0cmV0dXJuIGhpc3Rvcnk7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIGdldFVzZXJSZWFkU3RhdGVNYXAodXNlcklkOiBNaVVzZXJbJ2lkJ10sIG90aGVySWRzOiBNaVVzZXJbJ2lkJ11bXSkge1xuXHRcdGNvbnN0IHJlYWRTdGF0ZU1hcDogUmVjb3JkPE1pVXNlclsnaWQnXSwgYm9vbGVhbj4gPSB7fTtcblxuXHRcdGNvbnN0IHJlZGlzUGlwZWxpbmUgPSB0aGlzLnJlZGlzQ2xpZW50LnBpcGVsaW5lKCk7XG5cblx0XHRmb3IgKGNvbnN0IG90aGVySWQgb2Ygb3RoZXJJZHMpIHtcblx0XHRcdHJlZGlzUGlwZWxpbmUuZ2V0KGBuZXdVc2VyQ2hhdE1lc3NhZ2VFeGlzdHM6JHt1c2VySWR9OiR7b3RoZXJJZH1gKTtcblx0XHR9XG5cblx0XHRjb25zdCBtYXJrZXJzID0gYXdhaXQgcmVkaXNQaXBlbGluZS5leGVjKCk7XG5cdFx0aWYgKG1hcmtlcnMgPT0gbnVsbCkgdGhyb3cgbmV3IEVycm9yKCdyZWRpcyBlcnJvcicpO1xuXG5cdFx0Zm9yIChsZXQgaSA9IDA7IGkgPCBvdGhlcklkcy5sZW5ndGg7IGkrKykge1xuXHRcdFx0Y29uc3QgbWFya2VyID0gbWFya2Vyc1tpXVsxXTtcblx0XHRcdHJlYWRTdGF0ZU1hcFtvdGhlcklkc1tpXV0gPSBtYXJrZXIgPT0gbnVsbDtcblx0XHR9XG5cblx0XHRyZXR1cm4gcmVhZFN0YXRlTWFwO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyBnZXRSb29tUmVhZFN0YXRlTWFwKHVzZXJJZDogTWlVc2VyWydpZCddLCByb29tSWRzOiBNaUNoYXRSb29tWydpZCddW10pIHtcblx0XHRjb25zdCByZWFkU3RhdGVNYXA6IFJlY29yZDxNaUNoYXRSb29tWydpZCddLCBib29sZWFuPiA9IHt9O1xuXG5cdFx0Y29uc3QgcmVkaXNQaXBlbGluZSA9IHRoaXMucmVkaXNDbGllbnQucGlwZWxpbmUoKTtcblxuXHRcdGZvciAoY29uc3Qgcm9vbUlkIG9mIHJvb21JZHMpIHtcblx0XHRcdHJlZGlzUGlwZWxpbmUuZ2V0KGBuZXdSb29tQ2hhdE1lc3NhZ2VFeGlzdHM6JHt1c2VySWR9OiR7cm9vbUlkfWApO1xuXHRcdH1cblxuXHRcdGNvbnN0IG1hcmtlcnMgPSBhd2FpdCByZWRpc1BpcGVsaW5lLmV4ZWMoKTtcblx0XHRpZiAobWFya2VycyA9PSBudWxsKSB0aHJvdyBuZXcgRXJyb3IoJ3JlZGlzIGVycm9yJyk7XG5cblx0XHRmb3IgKGxldCBpID0gMDsgaSA8IHJvb21JZHMubGVuZ3RoOyBpKyspIHtcblx0XHRcdGNvbnN0IG1hcmtlciA9IG1hcmtlcnNbaV1bMV07XG5cdFx0XHRyZWFkU3RhdGVNYXBbcm9vbUlkc1tpXV0gPSBtYXJrZXIgPT0gbnVsbDtcblx0XHR9XG5cblx0XHRyZXR1cm4gcmVhZFN0YXRlTWFwO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyBoYXNVbnJlYWRNZXNzYWdlcyh1c2VySWQ6IE1pVXNlclsnaWQnXSkge1xuXHRcdGNvbnN0IGNhcmQgPSBhd2FpdCB0aGlzLnJlZGlzQ2xpZW50LnNjYXJkKGBuZXdDaGF0TWVzc2FnZXNFeGlzdHM6JHt1c2VySWR9YCk7XG5cdFx0cmV0dXJuIGNhcmQgPiAwO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyBjcmVhdGVSb29tKG93bmVyOiBNaVVzZXIsIHBhcmFtczogUGFydGlhbDx7XG5cdFx0bmFtZTogc3RyaW5nO1xuXHRcdGRlc2NyaXB0aW9uOiBzdHJpbmc7XG5cdH0+KSB7XG5cdFx0Y29uc3Qgcm9vbSA9IHtcblx0XHRcdGlkOiB0aGlzLmlkU2VydmljZS5nZW4oKSxcblx0XHRcdG5hbWU6IHBhcmFtcy5uYW1lLFxuXHRcdFx0ZGVzY3JpcHRpb246IHBhcmFtcy5kZXNjcmlwdGlvbixcblx0XHRcdG93bmVySWQ6IG93bmVyLmlkLFxuXHRcdH0gc2F0aXNmaWVzIFBhcnRpYWw8TWlDaGF0Um9vbT47XG5cblx0XHRjb25zdCBjcmVhdGVkID0gYXdhaXQgdGhpcy5jaGF0Um9vbXNSZXBvc2l0b3J5Lmluc2VydE9uZShyb29tKTtcblxuXHRcdHJldHVybiBjcmVhdGVkO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyBoYXNQZXJtaXNzaW9uVG9EZWxldGVSb29tKG1lSWQ6IE1pVXNlclsnaWQnXSwgcm9vbTogTWlDaGF0Um9vbSkge1xuXHRcdGlmIChyb29tLm93bmVySWQgPT09IG1lSWQpIHtcblx0XHRcdHJldHVybiB0cnVlO1xuXHRcdH1cblxuXHRcdGNvbnN0IGlBbU1vZGVyYXRvciA9IGF3YWl0IHRoaXMucm9sZVNlcnZpY2UuaXNNb2RlcmF0b3IoeyBpZDogbWVJZCB9KTtcblx0XHRpZiAoaUFtTW9kZXJhdG9yKSB7XG5cdFx0XHRyZXR1cm4gdHJ1ZTtcblx0XHR9XG5cblx0XHRyZXR1cm4gZmFsc2U7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIGRlbGV0ZVJvb20ocm9vbTogTWlDaGF0Um9vbSwgZGVsZXRlcj86IE1pVXNlcikge1xuXHRcdGNvbnN0IG1lbWJlcnNoaXBzID0gKGF3YWl0IHRoaXMuY2hhdFJvb21NZW1iZXJzaGlwc1JlcG9zaXRvcnkuZmluZEJ5KHsgcm9vbUlkOiByb29tLmlkIH0pKS5tYXAobSA9PiAoe1xuXHRcdFx0dXNlcklkOiBtLnVzZXJJZCxcblx0XHR9KSkuY29uY2F0KHsgLy8gb3duZXLjga9tZW1iZXJzaGlw44Os44Kz44O844OJ44KS5L2c44KJ44Gq44GE44Gf44KBXG5cdFx0XHR1c2VySWQ6IHJvb20ub3duZXJJZCxcblx0XHR9KTtcblxuXHRcdC8vIOacquiqreODleODqeOCsOWJiumZpFxuXHRcdGNvbnN0IHJlZGlzUGlwZWxpbmUgPSB0aGlzLnJlZGlzQ2xpZW50LnBpcGVsaW5lKCk7XG5cdFx0Zm9yIChjb25zdCBtZW1iZXJzaGlwIG9mIG1lbWJlcnNoaXBzKSB7XG5cdFx0XHRyZWRpc1BpcGVsaW5lLmRlbChgbmV3Um9vbUNoYXRNZXNzYWdlRXhpc3RzOiR7bWVtYmVyc2hpcC51c2VySWR9OiR7cm9vbS5pZH1gKTtcblx0XHRcdHJlZGlzUGlwZWxpbmUuc3JlbShgbmV3Q2hhdE1lc3NhZ2VzRXhpc3RzOiR7bWVtYmVyc2hpcC51c2VySWR9YCwgYHJvb206JHtyb29tLmlkfWApO1xuXHRcdH1cblx0XHRhd2FpdCByZWRpc1BpcGVsaW5lLmV4ZWMoKTtcblxuXHRcdGF3YWl0IHRoaXMuY2hhdFJvb21zUmVwb3NpdG9yeS5kZWxldGUocm9vbS5pZCk7XG5cblx0XHRpZiAoZGVsZXRlcikge1xuXHRcdFx0Y29uc3QgZGVsZXRlcklzTW9kZXJhdG9yID0gYXdhaXQgdGhpcy5yb2xlU2VydmljZS5pc01vZGVyYXRvcihkZWxldGVyKTtcblxuXHRcdFx0aWYgKGRlbGV0ZXJJc01vZGVyYXRvcikge1xuXHRcdFx0XHR0aGlzLm1vZGVyYXRpb25Mb2dTZXJ2aWNlLmxvZyhkZWxldGVyLCAnZGVsZXRlQ2hhdFJvb20nLCB7XG5cdFx0XHRcdFx0cm9vbUlkOiByb29tLmlkLFxuXHRcdFx0XHRcdHJvb206IHJvb20sXG5cdFx0XHRcdH0pO1xuXHRcdFx0fVxuXHRcdH1cblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgZmluZE15Um9vbUJ5SWQob3duZXJJZDogTWlVc2VyWydpZCddLCByb29tSWQ6IE1pQ2hhdFJvb21bJ2lkJ10pIHtcblx0XHRyZXR1cm4gdGhpcy5jaGF0Um9vbXNSZXBvc2l0b3J5LmZpbmRPbmVCeSh7IGlkOiByb29tSWQsIG93bmVySWQ6IG93bmVySWQgfSk7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIGZpbmRSb29tQnlJZChyb29tSWQ6IE1pQ2hhdFJvb21bJ2lkJ10pIHtcblx0XHRyZXR1cm4gdGhpcy5jaGF0Um9vbXNSZXBvc2l0b3J5LmZpbmRPbmUoeyB3aGVyZTogeyBpZDogcm9vbUlkIH0sIHJlbGF0aW9uczogWydvd25lciddIH0pO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyBpc1Jvb21NZW1iZXIocm9vbTogTWlDaGF0Um9vbSwgdXNlcklkOiBNaVVzZXJbJ2lkJ10pIHtcblx0XHRpZiAocm9vbS5vd25lcklkID09PSB1c2VySWQpIHJldHVybiB0cnVlO1xuXHRcdGNvbnN0IG1lbWJlcnNoaXAgPSBhd2FpdCB0aGlzLmNoYXRSb29tTWVtYmVyc2hpcHNSZXBvc2l0b3J5LmZpbmRPbmVCeSh7IHJvb21JZDogcm9vbS5pZCwgdXNlcklkIH0pO1xuXHRcdHJldHVybiBtZW1iZXJzaGlwICE9IG51bGw7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIGNyZWF0ZVJvb21JbnZpdGF0aW9uKGludml0ZXJJZDogTWlVc2VyWydpZCddLCByb29tSWQ6IE1pQ2hhdFJvb21bJ2lkJ10sIGludml0ZWVJZDogTWlVc2VyWydpZCddKSB7XG5cdFx0aWYgKGludml0ZXJJZCA9PT0gaW52aXRlZUlkKSB7XG5cdFx0XHR0aHJvdyBuZXcgRXJyb3IoJ3lvdXJzZWxmJyk7XG5cdFx0fVxuXG5cdFx0Y29uc3Qgcm9vbSA9IGF3YWl0IHRoaXMuY2hhdFJvb21zUmVwb3NpdG9yeS5maW5kT25lQnlPckZhaWwoeyBpZDogcm9vbUlkLCBvd25lcklkOiBpbnZpdGVySWQgfSk7XG5cblx0XHRpZiAoYXdhaXQgdGhpcy5pc1Jvb21NZW1iZXIocm9vbSwgaW52aXRlZUlkKSkge1xuXHRcdFx0dGhyb3cgbmV3IEVycm9yKCdhbHJlYWR5IG1lbWJlcicpO1xuXHRcdH1cblxuXHRcdGNvbnN0IGV4aXN0aW5nSW52aXRhdGlvbiA9IGF3YWl0IHRoaXMuY2hhdFJvb21JbnZpdGF0aW9uc1JlcG9zaXRvcnkuZmluZE9uZUJ5KHsgcm9vbUlkLCB1c2VySWQ6IGludml0ZWVJZCB9KTtcblx0XHRpZiAoZXhpc3RpbmdJbnZpdGF0aW9uKSB7XG5cdFx0XHR0aHJvdyBuZXcgRXJyb3IoJ2FscmVhZHkgaW52aXRlZCcpO1xuXHRcdH1cblxuXHRcdGNvbnN0IG1lbWJlcnNoaXBzQ291bnQgPSBhd2FpdCB0aGlzLmNoYXRSb29tTWVtYmVyc2hpcHNSZXBvc2l0b3J5LmNvdW50QnkoeyByb29tSWQgfSk7XG5cdFx0aWYgKG1lbWJlcnNoaXBzQ291bnQgPj0gTUFYX1JPT01fTUVNQkVSUykge1xuXHRcdFx0dGhyb3cgbmV3IEVycm9yKCdyb29tIGlzIGZ1bGwnKTtcblx0XHR9XG5cblx0XHQvLyBUT0RPOiBjZWhjayBibG9ja1xuXG5cdFx0Y29uc3QgaW52aXRhdGlvbiA9IHtcblx0XHRcdGlkOiB0aGlzLmlkU2VydmljZS5nZW4oKSxcblx0XHRcdHJvb21JZDogcm9vbS5pZCxcblx0XHRcdHVzZXJJZDogaW52aXRlZUlkLFxuXHRcdH0gc2F0aXNmaWVzIFBhcnRpYWw8TWlDaGF0Um9vbUludml0YXRpb24+O1xuXG5cdFx0Y29uc3QgY3JlYXRlZCA9IGF3YWl0IHRoaXMuY2hhdFJvb21JbnZpdGF0aW9uc1JlcG9zaXRvcnkuaW5zZXJ0T25lKGludml0YXRpb24pO1xuXG5cdFx0dGhpcy5ub3RpZmljYXRpb25TZXJ2aWNlLmNyZWF0ZU5vdGlmaWNhdGlvbihpbnZpdGVlSWQsICdjaGF0Um9vbUludml0YXRpb25SZWNlaXZlZCcsIHtcblx0XHRcdGludml0YXRpb25JZDogaW52aXRhdGlvbi5pZCxcblx0XHR9LCBpbnZpdGVySWQpO1xuXG5cdFx0cmV0dXJuIGNyZWF0ZWQ7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIGdldFNlbnRSb29tSW52aXRhdGlvbnNXaXRoUGFnaW5hdGlvbihyb29tSWQ6IE1pQ2hhdFJvb21bJ2lkJ10sIGxpbWl0OiBudW1iZXIsIHNpbmNlSWQ/OiBNaUNoYXRSb29tSW52aXRhdGlvblsnaWQnXSB8IG51bGwsIHVudGlsSWQ/OiBNaUNoYXRSb29tSW52aXRhdGlvblsnaWQnXSB8IG51bGwpIHtcblx0XHRjb25zdCBxdWVyeSA9IHRoaXMucXVlcnlTZXJ2aWNlLm1ha2VQYWdpbmF0aW9uUXVlcnkodGhpcy5jaGF0Um9vbUludml0YXRpb25zUmVwb3NpdG9yeS5jcmVhdGVRdWVyeUJ1aWxkZXIoJ2ludml0YXRpb24nKSwgc2luY2VJZCwgdW50aWxJZClcblx0XHRcdC5hbmRXaGVyZSgnaW52aXRhdGlvbi5yb29tSWQgPSA6cm9vbUlkJywgeyByb29tSWQgfSk7XG5cblx0XHRjb25zdCBpbnZpdGF0aW9ucyA9IGF3YWl0IHF1ZXJ5LnRha2UobGltaXQpLmdldE1hbnkoKTtcblxuXHRcdHJldHVybiBpbnZpdGF0aW9ucztcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgZ2V0T3duZWRSb29tc1dpdGhQYWdpbmF0aW9uKG93bmVySWQ6IE1pVXNlclsnaWQnXSwgbGltaXQ6IG51bWJlciwgc2luY2VJZD86IE1pQ2hhdFJvb21bJ2lkJ10gfCBudWxsLCB1bnRpbElkPzogTWlDaGF0Um9vbVsnaWQnXSB8IG51bGwpIHtcblx0XHRjb25zdCBxdWVyeSA9IHRoaXMucXVlcnlTZXJ2aWNlLm1ha2VQYWdpbmF0aW9uUXVlcnkodGhpcy5jaGF0Um9vbXNSZXBvc2l0b3J5LmNyZWF0ZVF1ZXJ5QnVpbGRlcigncm9vbScpLCBzaW5jZUlkLCB1bnRpbElkKVxuXHRcdFx0LmFuZFdoZXJlKCdyb29tLm93bmVySWQgPSA6b3duZXJJZCcsIHsgb3duZXJJZCB9KTtcblxuXHRcdGNvbnN0IHJvb21zID0gYXdhaXQgcXVlcnkudGFrZShsaW1pdCkuZ2V0TWFueSgpO1xuXG5cdFx0cmV0dXJuIHJvb21zO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyBnZXRSZWNlaXZlZFJvb21JbnZpdGF0aW9uc1dpdGhQYWdpbmF0aW9uKHVzZXJJZDogTWlVc2VyWydpZCddLCBsaW1pdDogbnVtYmVyLCBzaW5jZUlkPzogTWlDaGF0Um9vbUludml0YXRpb25bJ2lkJ10gfCBudWxsLCB1bnRpbElkPzogTWlDaGF0Um9vbUludml0YXRpb25bJ2lkJ10gfCBudWxsKSB7XG5cdFx0Y29uc3QgcXVlcnkgPSB0aGlzLnF1ZXJ5U2VydmljZS5tYWtlUGFnaW5hdGlvblF1ZXJ5KHRoaXMuY2hhdFJvb21JbnZpdGF0aW9uc1JlcG9zaXRvcnkuY3JlYXRlUXVlcnlCdWlsZGVyKCdpbnZpdGF0aW9uJyksIHNpbmNlSWQsIHVudGlsSWQpXG5cdFx0XHQuYW5kV2hlcmUoJ2ludml0YXRpb24udXNlcklkID0gOnVzZXJJZCcsIHsgdXNlcklkIH0pXG5cdFx0XHQuYW5kV2hlcmUoJ2ludml0YXRpb24uaWdub3JlZCA9IEZBTFNFJyk7XG5cblx0XHRjb25zdCBpbnZpdGF0aW9ucyA9IGF3YWl0IHF1ZXJ5LnRha2UobGltaXQpLmdldE1hbnkoKTtcblxuXHRcdHJldHVybiBpbnZpdGF0aW9ucztcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgam9pblRvUm9vbSh1c2VySWQ6IE1pVXNlclsnaWQnXSwgcm9vbUlkOiBNaUNoYXRSb29tWydpZCddKSB7XG5cdFx0Y29uc3QgaW52aXRhdGlvbiA9IGF3YWl0IHRoaXMuY2hhdFJvb21JbnZpdGF0aW9uc1JlcG9zaXRvcnkuZmluZE9uZUJ5T3JGYWlsKHsgcm9vbUlkLCB1c2VySWQgfSk7XG5cblx0XHRjb25zdCBtZW1iZXJzaGlwc0NvdW50ID0gYXdhaXQgdGhpcy5jaGF0Um9vbU1lbWJlcnNoaXBzUmVwb3NpdG9yeS5jb3VudEJ5KHsgcm9vbUlkIH0pO1xuXHRcdGlmIChtZW1iZXJzaGlwc0NvdW50ID49IE1BWF9ST09NX01FTUJFUlMpIHtcblx0XHRcdHRocm93IG5ldyBFcnJvcigncm9vbSBpcyBmdWxsJyk7XG5cdFx0fVxuXG5cdFx0Y29uc3QgbWVtYmVyc2hpcCA9IHtcblx0XHRcdGlkOiB0aGlzLmlkU2VydmljZS5nZW4oKSxcblx0XHRcdHJvb21JZDogcm9vbUlkLFxuXHRcdFx0dXNlcklkOiB1c2VySWQsXG5cdFx0fSBzYXRpc2ZpZXMgUGFydGlhbDxNaUNoYXRSb29tTWVtYmVyc2hpcD47XG5cblx0XHQvLyBUT0RPOiB0cmFuc2FjdGlvblxuXHRcdGF3YWl0IHRoaXMuY2hhdFJvb21NZW1iZXJzaGlwc1JlcG9zaXRvcnkuaW5zZXJ0T25lKG1lbWJlcnNoaXApO1xuXHRcdGF3YWl0IHRoaXMuY2hhdFJvb21JbnZpdGF0aW9uc1JlcG9zaXRvcnkuZGVsZXRlKGludml0YXRpb24uaWQpO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyBpZ25vcmVSb29tSW52aXRhdGlvbih1c2VySWQ6IE1pVXNlclsnaWQnXSwgcm9vbUlkOiBNaUNoYXRSb29tWydpZCddKSB7XG5cdFx0Y29uc3QgaW52aXRhdGlvbiA9IGF3YWl0IHRoaXMuY2hhdFJvb21JbnZpdGF0aW9uc1JlcG9zaXRvcnkuZmluZE9uZUJ5T3JGYWlsKHsgcm9vbUlkLCB1c2VySWQgfSk7XG5cdFx0YXdhaXQgdGhpcy5jaGF0Um9vbUludml0YXRpb25zUmVwb3NpdG9yeS51cGRhdGUoaW52aXRhdGlvbi5pZCwgeyBpZ25vcmVkOiB0cnVlIH0pO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyBsZWF2ZVJvb20odXNlcklkOiBNaVVzZXJbJ2lkJ10sIHJvb21JZDogTWlDaGF0Um9vbVsnaWQnXSkge1xuXHRcdGNvbnN0IG1lbWJlcnNoaXAgPSBhd2FpdCB0aGlzLmNoYXRSb29tTWVtYmVyc2hpcHNSZXBvc2l0b3J5LmZpbmRPbmVCeU9yRmFpbCh7IHJvb21JZCwgdXNlcklkIH0pO1xuXHRcdGF3YWl0IHRoaXMuY2hhdFJvb21NZW1iZXJzaGlwc1JlcG9zaXRvcnkuZGVsZXRlKG1lbWJlcnNoaXAuaWQpO1xuXG5cdFx0Ly8g5pyq6Kqt44OV44Op44Kw44KS5raI44GZICjjgIzml6Loqq3jgavjgZnjgovjgI3jgajjgYTjgYbjgo/jgZHjgafjgoLjgarjgYTjga7jgadyZWFk44Oh44K944OD44OJ44Gv5L2/44KP44Gq44GE44Gn44GK44GPKVxuXHRcdGNvbnN0IHJlZGlzUGlwZWxpbmUgPSB0aGlzLnJlZGlzQ2xpZW50LnBpcGVsaW5lKCk7XG5cdFx0cmVkaXNQaXBlbGluZS5kZWwoYG5ld1Jvb21DaGF0TWVzc2FnZUV4aXN0czoke3VzZXJJZH06JHtyb29tSWR9YCk7XG5cdFx0cmVkaXNQaXBlbGluZS5zcmVtKGBuZXdDaGF0TWVzc2FnZXNFeGlzdHM6JHt1c2VySWR9YCwgYHJvb206JHtyb29tSWR9YCk7XG5cdFx0YXdhaXQgcmVkaXNQaXBlbGluZS5leGVjKCk7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIG11dGVSb29tKHVzZXJJZDogTWlVc2VyWydpZCddLCByb29tSWQ6IE1pQ2hhdFJvb21bJ2lkJ10sIG11dGU6IGJvb2xlYW4pIHtcblx0XHRjb25zdCBtZW1iZXJzaGlwID0gYXdhaXQgdGhpcy5jaGF0Um9vbU1lbWJlcnNoaXBzUmVwb3NpdG9yeS5maW5kT25lQnlPckZhaWwoeyByb29tSWQsIHVzZXJJZCB9KTtcblx0XHRhd2FpdCB0aGlzLmNoYXRSb29tTWVtYmVyc2hpcHNSZXBvc2l0b3J5LnVwZGF0ZShtZW1iZXJzaGlwLmlkLCB7IGlzTXV0ZWQ6IG11dGUgfSk7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIHVwZGF0ZVJvb20ocm9vbTogTWlDaGF0Um9vbSwgcGFyYW1zOiB7XG5cdFx0bmFtZT86IHN0cmluZztcblx0XHRkZXNjcmlwdGlvbj86IHN0cmluZztcblx0fSk6IFByb21pc2U8TWlDaGF0Um9vbT4ge1xuXHRcdHJldHVybiB0aGlzLmNoYXRSb29tc1JlcG9zaXRvcnkuY3JlYXRlUXVlcnlCdWlsZGVyKCkudXBkYXRlKClcblx0XHRcdC5zZXQocGFyYW1zKVxuXHRcdFx0LndoZXJlKCdpZCA9IDppZCcsIHsgaWQ6IHJvb20uaWQgfSlcblx0XHRcdC5yZXR1cm5pbmcoJyonKVxuXHRcdFx0LmV4ZWN1dGUoKVxuXHRcdFx0LnRoZW4oKHJlc3BvbnNlKSA9PiB7XG5cdFx0XHRcdHJldHVybiByZXNwb25zZS5yYXdbMF07XG5cdFx0XHR9KTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgZ2V0Um9vbU1lbWJlcnNoaXBzV2l0aFBhZ2luYXRpb24ocm9vbUlkOiBNaUNoYXRSb29tWydpZCddLCBsaW1pdDogbnVtYmVyLCBzaW5jZUlkPzogTWlDaGF0Um9vbU1lbWJlcnNoaXBbJ2lkJ10gfCBudWxsLCB1bnRpbElkPzogTWlDaGF0Um9vbU1lbWJlcnNoaXBbJ2lkJ10gfCBudWxsKSB7XG5cdFx0Y29uc3QgcXVlcnkgPSB0aGlzLnF1ZXJ5U2VydmljZS5tYWtlUGFnaW5hdGlvblF1ZXJ5KHRoaXMuY2hhdFJvb21NZW1iZXJzaGlwc1JlcG9zaXRvcnkuY3JlYXRlUXVlcnlCdWlsZGVyKCdtZW1iZXJzaGlwJyksIHNpbmNlSWQsIHVudGlsSWQpXG5cdFx0XHQuYW5kV2hlcmUoJ21lbWJlcnNoaXAucm9vbUlkID0gOnJvb21JZCcsIHsgcm9vbUlkIH0pO1xuXG5cdFx0Y29uc3QgbWVtYmVyc2hpcHMgPSBhd2FpdCBxdWVyeS50YWtlKGxpbWl0KS5nZXRNYW55KCk7XG5cblx0XHRyZXR1cm4gbWVtYmVyc2hpcHM7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIHNlYXJjaE1lc3NhZ2VzKG1lSWQ6IE1pVXNlclsnaWQnXSwgcXVlcnk6IHN0cmluZywgbGltaXQ6IG51bWJlciwgcGFyYW1zOiB7XG5cdFx0dXNlcklkPzogTWlVc2VyWydpZCddIHwgbnVsbDtcblx0XHRyb29tSWQ/OiBNaUNoYXRSb29tWydpZCddIHwgbnVsbDtcblx0fSkge1xuXHRcdGNvbnN0IHEgPSB0aGlzLmNoYXRNZXNzYWdlc1JlcG9zaXRvcnkuY3JlYXRlUXVlcnlCdWlsZGVyKCdtZXNzYWdlJyk7XG5cblx0XHRpZiAocGFyYW1zLnVzZXJJZCkge1xuXHRcdFx0cS5hbmRXaGVyZShuZXcgQnJhY2tldHMocWIgPT4ge1xuXHRcdFx0XHRxYlxuXHRcdFx0XHRcdC53aGVyZShuZXcgQnJhY2tldHMocWIgPT4ge1xuXHRcdFx0XHRcdFx0cWJcblx0XHRcdFx0XHRcdFx0LndoZXJlKCdtZXNzYWdlLmZyb21Vc2VySWQgPSA6bWVJZCcpXG5cdFx0XHRcdFx0XHRcdC5hbmRXaGVyZSgnbWVzc2FnZS50b1VzZXJJZCA9IDpvdGhlcklkJyk7XG5cdFx0XHRcdFx0fSkpXG5cdFx0XHRcdFx0Lm9yV2hlcmUobmV3IEJyYWNrZXRzKHFiID0+IHtcblx0XHRcdFx0XHRcdHFiXG5cdFx0XHRcdFx0XHRcdC53aGVyZSgnbWVzc2FnZS5mcm9tVXNlcklkID0gOm90aGVySWQnKVxuXHRcdFx0XHRcdFx0XHQuYW5kV2hlcmUoJ21lc3NhZ2UudG9Vc2VySWQgPSA6bWVJZCcpO1xuXHRcdFx0XHRcdH0pKTtcblx0XHRcdH0pKVxuXHRcdFx0XHQuc2V0UGFyYW1ldGVyKCdtZUlkJywgbWVJZClcblx0XHRcdFx0LnNldFBhcmFtZXRlcignb3RoZXJJZCcsIHBhcmFtcy51c2VySWQpO1xuXHRcdH0gZWxzZSBpZiAocGFyYW1zLnJvb21JZCkge1xuXHRcdFx0cS53aGVyZSgnbWVzc2FnZS50b1Jvb21JZCA9IDpyb29tSWQnLCB7IHJvb21JZDogcGFyYW1zLnJvb21JZCB9KTtcblx0XHR9IGVsc2Uge1xuXHRcdFx0Y29uc3QgbWVtYmVyc2hpcHNRdWVyeSA9IHRoaXMuY2hhdFJvb21NZW1iZXJzaGlwc1JlcG9zaXRvcnkuY3JlYXRlUXVlcnlCdWlsZGVyKCdtZW1iZXJzaGlwJylcblx0XHRcdFx0LnNlbGVjdCgnbWVtYmVyc2hpcC5yb29tSWQnKVxuXHRcdFx0XHQud2hlcmUoJ21lbWJlcnNoaXAudXNlcklkID0gOm1lSWQnLCB7IG1lSWQ6IG1lSWQgfSk7XG5cblx0XHRcdGNvbnN0IG93bmVkUm9vbXNRdWVyeSA9IHRoaXMuY2hhdFJvb21zUmVwb3NpdG9yeS5jcmVhdGVRdWVyeUJ1aWxkZXIoJ3Jvb20nKVxuXHRcdFx0XHQuc2VsZWN0KCdyb29tLmlkJylcblx0XHRcdFx0LndoZXJlKCdyb29tLm93bmVySWQgPSA6bWVJZCcsIHsgbWVJZCB9KTtcblxuXHRcdFx0cS5hbmRXaGVyZShuZXcgQnJhY2tldHMocWIgPT4ge1xuXHRcdFx0XHRxYlxuXHRcdFx0XHRcdC53aGVyZSgnbWVzc2FnZS5mcm9tVXNlcklkID0gOm1lSWQnKVxuXHRcdFx0XHRcdC5vcldoZXJlKCdtZXNzYWdlLnRvVXNlcklkID0gOm1lSWQnKVxuXHRcdFx0XHRcdC5vcldoZXJlKGBtZXNzYWdlLnRvUm9vbUlkIElOICgke21lbWJlcnNoaXBzUXVlcnkuZ2V0UXVlcnkoKX0pYClcblx0XHRcdFx0XHQub3JXaGVyZShgbWVzc2FnZS50b1Jvb21JZCBJTiAoJHtvd25lZFJvb21zUXVlcnkuZ2V0UXVlcnkoKX0pYCk7XG5cdFx0XHR9KSk7XG5cblx0XHRcdHEuc2V0UGFyYW1ldGVycyhtZW1iZXJzaGlwc1F1ZXJ5LmdldFBhcmFtZXRlcnMoKSk7XG5cdFx0XHRxLnNldFBhcmFtZXRlcnMob3duZWRSb29tc1F1ZXJ5LmdldFBhcmFtZXRlcnMoKSk7XG5cdFx0fVxuXG5cdFx0cS5hbmRXaGVyZSgnTE9XRVIobWVzc2FnZS50ZXh0KSBMSUtFIDpxJywgeyBxOiBgJSR7IHNxbExpa2VFc2NhcGUocXVlcnkudG9Mb3dlckNhc2UoKSkgfSVgIH0pO1xuXG5cdFx0cS5sZWZ0Sm9pbkFuZFNlbGVjdCgnbWVzc2FnZS5maWxlJywgJ2ZpbGUnKTtcblx0XHRxLmxlZnRKb2luQW5kU2VsZWN0KCdtZXNzYWdlLmZyb21Vc2VyJywgJ2Zyb21Vc2VyJyk7XG5cdFx0cS5sZWZ0Sm9pbkFuZFNlbGVjdCgnbWVzc2FnZS50b1VzZXInLCAndG9Vc2VyJyk7XG5cdFx0cS5sZWZ0Sm9pbkFuZFNlbGVjdCgnbWVzc2FnZS50b1Jvb20nLCAndG9Sb29tJyk7XG5cdFx0cS5sZWZ0Sm9pbkFuZFNlbGVjdCgndG9Sb29tLm93bmVyJywgJ3RvUm9vbU93bmVyJyk7XG5cblx0XHRjb25zdCBtZXNzYWdlcyA9IGF3YWl0IHEub3JkZXJCeSgnbWVzc2FnZS5pZCcsICdERVNDJykudGFrZShsaW1pdCkuZ2V0TWFueSgpO1xuXG5cdFx0cmV0dXJuIG1lc3NhZ2VzO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyByZWFjdChtZXNzYWdlSWQ6IE1pQ2hhdE1lc3NhZ2VbJ2lkJ10sIHVzZXJJZDogTWlVc2VyWydpZCddLCByZWFjdGlvbl86IHN0cmluZykge1xuXHRcdGxldCByZWFjdGlvbjtcblxuXHRcdGNvbnN0IGN1c3RvbSA9IHJlYWN0aW9uXy5tYXRjaChpc0N1c3RvbUVtb2ppUmVnZXhwKTtcblxuXHRcdGlmIChjdXN0b20gPT0gbnVsbCkge1xuXHRcdFx0cmVhY3Rpb24gPSBub3JtYWxpemVFbW9qaVN0cmluZyhyZWFjdGlvbl8pO1xuXHRcdH0gZWxzZSB7XG5cdFx0XHRjb25zdCBuYW1lID0gY3VzdG9tWzFdO1xuXHRcdFx0Y29uc3QgZW1vamkgPSAoYXdhaXQgdGhpcy5jdXN0b21FbW9qaVNlcnZpY2UubG9jYWxFbW9qaXNDYWNoZS5mZXRjaCgpKS5nZXQobmFtZSk7XG5cblx0XHRcdGlmIChlbW9qaSA9PSBudWxsKSB7XG5cdFx0XHRcdHRocm93IG5ldyBFcnJvcignbm8gc3VjaCBlbW9qaScpO1xuXHRcdFx0fSBlbHNlIHtcblx0XHRcdFx0cmVhY3Rpb24gPSBgOiR7bmFtZX06YDtcblx0XHRcdH1cblx0XHR9XG5cblx0XHRjb25zdCBtZXNzYWdlID0gYXdhaXQgdGhpcy5jaGF0TWVzc2FnZXNSZXBvc2l0b3J5LmZpbmRPbmVCeU9yRmFpbCh7IGlkOiBtZXNzYWdlSWQgfSk7XG5cblx0XHRpZiAobWVzc2FnZS5mcm9tVXNlcklkID09PSB1c2VySWQpIHtcblx0XHRcdHRocm93IG5ldyBFcnJvcignY2Fubm90IHJlYWN0IHRvIG93biBtZXNzYWdlJyk7XG5cdFx0fVxuXG5cdFx0aWYgKG1lc3NhZ2UudG9Sb29tSWQgPT09IG51bGwgJiYgbWVzc2FnZS50b1VzZXJJZCAhPT0gdXNlcklkKSB7XG5cdFx0XHR0aHJvdyBuZXcgRXJyb3IoJ2Nhbm5vdCByZWFjdCB0byBvdGhlcnMgbWVzc2FnZScpO1xuXHRcdH1cblxuXHRcdGlmIChtZXNzYWdlLnJlYWN0aW9ucy5sZW5ndGggPj0gTUFYX1JFQUNUSU9OU19QRVJfTUVTU0FHRSkge1xuXHRcdFx0dGhyb3cgbmV3IEVycm9yKCd0b28gbWFueSByZWFjdGlvbnMnKTtcblx0XHR9XG5cblx0XHRjb25zdCByb29tID0gbWVzc2FnZS50b1Jvb21JZCA/IGF3YWl0IHRoaXMuY2hhdFJvb21zUmVwb3NpdG9yeS5maW5kT25lQnlPckZhaWwoeyBpZDogbWVzc2FnZS50b1Jvb21JZCB9KSA6IG51bGw7XG5cblx0XHRpZiAocm9vbSkge1xuXHRcdFx0aWYgKCFhd2FpdCB0aGlzLmlzUm9vbU1lbWJlcihyb29tLCB1c2VySWQpKSB7XG5cdFx0XHRcdHRocm93IG5ldyBFcnJvcignY2Fubm90IHJlYWN0IHRvIG90aGVycyBtZXNzYWdlJyk7XG5cdFx0XHR9XG5cdFx0fVxuXG5cdFx0YXdhaXQgdGhpcy5jaGF0TWVzc2FnZXNSZXBvc2l0b3J5LmNyZWF0ZVF1ZXJ5QnVpbGRlcigpLnVwZGF0ZSgpXG5cdFx0XHQuc2V0KHtcblx0XHRcdFx0cmVhY3Rpb25zOiAoKSA9PiBgYXJyYXlfYXBwZW5kKFwicmVhY3Rpb25zXCIsICcke3VzZXJJZH0vJHtyZWFjdGlvbn0nKWAsXG5cdFx0XHR9KVxuXHRcdFx0LndoZXJlKCdpZCA9IDppZCcsIHsgaWQ6IG1lc3NhZ2UuaWQgfSlcblx0XHRcdC5leGVjdXRlKCk7XG5cblx0XHRpZiAocm9vbSkge1xuXHRcdFx0dGhpcy5nbG9iYWxFdmVudFNlcnZpY2UucHVibGlzaENoYXRSb29tU3RyZWFtKHJvb20uaWQsICdyZWFjdCcsIHtcblx0XHRcdFx0bWVzc2FnZUlkOiBtZXNzYWdlLmlkLFxuXHRcdFx0XHR1c2VyOiBhd2FpdCB0aGlzLnVzZXJFbnRpdHlTZXJ2aWNlLnBhY2sodXNlcklkKSxcblx0XHRcdFx0cmVhY3Rpb24sXG5cdFx0XHR9KTtcblx0XHR9IGVsc2Uge1xuXHRcdFx0dGhpcy5nbG9iYWxFdmVudFNlcnZpY2UucHVibGlzaENoYXRVc2VyU3RyZWFtKG1lc3NhZ2UuZnJvbVVzZXJJZCwgbWVzc2FnZS50b1VzZXJJZCEsICdyZWFjdCcsIHtcblx0XHRcdFx0bWVzc2FnZUlkOiBtZXNzYWdlLmlkLFxuXHRcdFx0XHRyZWFjdGlvbixcblx0XHRcdH0pO1xuXHRcdFx0dGhpcy5nbG9iYWxFdmVudFNlcnZpY2UucHVibGlzaENoYXRVc2VyU3RyZWFtKG1lc3NhZ2UudG9Vc2VySWQhLCBtZXNzYWdlLmZyb21Vc2VySWQsICdyZWFjdCcsIHtcblx0XHRcdFx0bWVzc2FnZUlkOiBtZXNzYWdlLmlkLFxuXHRcdFx0XHRyZWFjdGlvbixcblx0XHRcdH0pO1xuXHRcdH1cblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgdW5yZWFjdChtZXNzYWdlSWQ6IE1pQ2hhdE1lc3NhZ2VbJ2lkJ10sIHVzZXJJZDogTWlVc2VyWydpZCddLCByZWFjdGlvbl86IHN0cmluZykge1xuXHRcdGxldCByZWFjdGlvbjtcblxuXHRcdGNvbnN0IGN1c3RvbSA9IHJlYWN0aW9uXy5tYXRjaChpc0N1c3RvbUVtb2ppUmVnZXhwKTtcblxuXHRcdGlmIChjdXN0b20gPT0gbnVsbCkge1xuXHRcdFx0cmVhY3Rpb24gPSBub3JtYWxpemVFbW9qaVN0cmluZyhyZWFjdGlvbl8pO1xuXHRcdH0gZWxzZSB7IC8vIOWJiumZpOOBleOCjOOBn+OCq+OCueOCv+ODoOe1teaWh+Wtl+OBruODquOCouOCr+OCt+ODp+ODs+OCkuWJiumZpOOBl+OBn+OBhOOBi+OCguOBl+OCjOOBquOBhOOBruOBp+e1teaWh+Wtl+OBruWtmOWcqOODgeOCp+ODg+OCr+OBr+OBmeOCi+W/heimgeOBquOBl1xuXHRcdFx0Y29uc3QgbmFtZSA9IGN1c3RvbVsxXTtcblx0XHRcdHJlYWN0aW9uID0gYDoke25hbWV9OmA7XG5cdFx0fVxuXG5cdFx0Ly8gTk9URTog6Ieq5YiG44Gu44Oq44Ki44Kv44K344On44Oz44KSKOOBguOCjOOBsCnliYrpmaTjgZnjgovjgaDjgZHjgarjga7jgafoq7jjgIXjga7mqKnpmZDjg4Hjgqfjg4Pjgq/jga/lv4XopoHjgarjgZdcblxuXHRcdGNvbnN0IG1lc3NhZ2UgPSBhd2FpdCB0aGlzLmNoYXRNZXNzYWdlc1JlcG9zaXRvcnkuZmluZE9uZUJ5T3JGYWlsKHsgaWQ6IG1lc3NhZ2VJZCB9KTtcblxuXHRcdGNvbnN0IHJvb20gPSBtZXNzYWdlLnRvUm9vbUlkID8gYXdhaXQgdGhpcy5jaGF0Um9vbXNSZXBvc2l0b3J5LmZpbmRPbmVCeU9yRmFpbCh7IGlkOiBtZXNzYWdlLnRvUm9vbUlkIH0pIDogbnVsbDtcblxuXHRcdGF3YWl0IHRoaXMuY2hhdE1lc3NhZ2VzUmVwb3NpdG9yeS5jcmVhdGVRdWVyeUJ1aWxkZXIoKS51cGRhdGUoKVxuXHRcdFx0LnNldCh7XG5cdFx0XHRcdHJlYWN0aW9uczogKCkgPT4gYGFycmF5X3JlbW92ZShcInJlYWN0aW9uc1wiLCAnJHt1c2VySWR9LyR7cmVhY3Rpb259JylgLFxuXHRcdFx0fSlcblx0XHRcdC53aGVyZSgnaWQgPSA6aWQnLCB7IGlkOiBtZXNzYWdlLmlkIH0pXG5cdFx0XHQuZXhlY3V0ZSgpO1xuXG5cdFx0Ly8gVE9ETzog5a6f6Zqb44Gr5YmK6Zmk44GM6KGM44KP44KM44Gf44Go44GN44Gu44G/44Kk44OZ44Oz44OI44KS55m66KGM44GZ44KLXG5cblx0XHRpZiAocm9vbSkge1xuXHRcdFx0dGhpcy5nbG9iYWxFdmVudFNlcnZpY2UucHVibGlzaENoYXRSb29tU3RyZWFtKHJvb20uaWQsICd1bnJlYWN0Jywge1xuXHRcdFx0XHRtZXNzYWdlSWQ6IG1lc3NhZ2UuaWQsXG5cdFx0XHRcdHVzZXI6IGF3YWl0IHRoaXMudXNlckVudGl0eVNlcnZpY2UucGFjayh1c2VySWQpLFxuXHRcdFx0XHRyZWFjdGlvbixcblx0XHRcdH0pO1xuXHRcdH0gZWxzZSB7XG5cdFx0XHR0aGlzLmdsb2JhbEV2ZW50U2VydmljZS5wdWJsaXNoQ2hhdFVzZXJTdHJlYW0obWVzc2FnZS5mcm9tVXNlcklkLCBtZXNzYWdlLnRvVXNlcklkISwgJ3VucmVhY3QnLCB7XG5cdFx0XHRcdG1lc3NhZ2VJZDogbWVzc2FnZS5pZCxcblx0XHRcdFx0cmVhY3Rpb24sXG5cdFx0XHR9KTtcblx0XHRcdHRoaXMuZ2xvYmFsRXZlbnRTZXJ2aWNlLnB1Ymxpc2hDaGF0VXNlclN0cmVhbShtZXNzYWdlLnRvVXNlcklkISwgbWVzc2FnZS5mcm9tVXNlcklkLCAndW5yZWFjdCcsIHtcblx0XHRcdFx0bWVzc2FnZUlkOiBtZXNzYWdlLmlkLFxuXHRcdFx0XHRyZWFjdGlvbixcblx0XHRcdH0pO1xuXHRcdH1cblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgZ2V0TXlNZW1iZXJzaGlwcyh1c2VySWQ6IE1pVXNlclsnaWQnXSwgbGltaXQ6IG51bWJlciwgc2luY2VJZD86IE1pQ2hhdFJvb21NZW1iZXJzaGlwWydpZCddIHwgbnVsbCwgdW50aWxJZD86IE1pQ2hhdFJvb21NZW1iZXJzaGlwWydpZCddIHwgbnVsbCkge1xuXHRcdGNvbnN0IHF1ZXJ5ID0gdGhpcy5xdWVyeVNlcnZpY2UubWFrZVBhZ2luYXRpb25RdWVyeSh0aGlzLmNoYXRSb29tTWVtYmVyc2hpcHNSZXBvc2l0b3J5LmNyZWF0ZVF1ZXJ5QnVpbGRlcignbWVtYmVyc2hpcCcpLCBzaW5jZUlkLCB1bnRpbElkKVxuXHRcdFx0LmFuZFdoZXJlKCdtZW1iZXJzaGlwLnVzZXJJZCA9IDp1c2VySWQnLCB7IHVzZXJJZCB9KTtcblxuXHRcdGNvbnN0IG1lbWJlcnNoaXBzID0gYXdhaXQgcXVlcnkudGFrZShsaW1pdCkuZ2V0TWFueSgpO1xuXG5cdFx0cmV0dXJuIG1lbWJlcnNoaXBzO1xuXHR9XG59XG4iXSwibmFtZXMiOlsiSW5qZWN0IiwiSW5qZWN0YWJsZSIsIlJlZGlzIiwiQnJhY2tldHMiLCJESSIsIlF1ZXVlU2VydmljZSIsIklkU2VydmljZSIsIkdsb2JhbEV2ZW50U2VydmljZSIsIlVzZXJFbnRpdHlTZXJ2aWNlIiwiQ2hhdEVudGl0eVNlcnZpY2UiLCJBcFJlbmRlcmVyU2VydmljZSIsIlB1c2hOb3RpZmljYXRpb25TZXJ2aWNlIiwiYmluZFRoaXMiLCJVc2VyQmxvY2tpbmdTZXJ2aWNlIiwiUXVlcnlTZXJ2aWNlIiwiUm9sZVNlcnZpY2UiLCJVc2VyRm9sbG93aW5nU2VydmljZSIsInNxbExpa2VFc2NhcGUiLCJDdXN0b21FbW9qaVNlcnZpY2UiLCJlbW9qaVJlZ2V4IiwiTm90aWZpY2F0aW9uU2VydmljZSIsIk1vZGVyYXRpb25Mb2dTZXJ2aWNlIiwiTUFYX1JPT01fTUVNQkVSUyIsIk1BWF9SRUFDVElPTlNfUEVSX01FU1NBR0UiLCJpc0N1c3RvbUVtb2ppUmVnZXhwIiwibm9ybWFsaXplRW1vamlTdHJpbmciLCJ4IiwibWF0Y2giLCJleGVjIiwidW5pY29kZSIsInJlcGxhY2UiLCJFcnJvciIsIkNoYXRTZXJ2aWNlIiwiY29uZmlnIiwicmVkaXNDbGllbnQiLCJ1c2Vyc1JlcG9zaXRvcnkiLCJjaGF0TWVzc2FnZXNSZXBvc2l0b3J5IiwiY2hhdEFwcHJvdmFsc1JlcG9zaXRvcnkiLCJjaGF0Um9vbXNSZXBvc2l0b3J5IiwiY2hhdFJvb21JbnZpdGF0aW9uc1JlcG9zaXRvcnkiLCJjaGF0Um9vbU1lbWJlcnNoaXBzUmVwb3NpdG9yeSIsIm11dGluZ3NSZXBvc2l0b3J5IiwidXNlckVudGl0eVNlcnZpY2UiLCJjaGF0RW50aXR5U2VydmljZSIsImlkU2VydmljZSIsImdsb2JhbEV2ZW50U2VydmljZSIsImFwUmVuZGVyZXJTZXJ2aWNlIiwicXVldWVTZXJ2aWNlIiwicHVzaE5vdGlmaWNhdGlvblNlcnZpY2UiLCJub3RpZmljYXRpb25TZXJ2aWNlIiwidXNlckJsb2NraW5nU2VydmljZSIsInF1ZXJ5U2VydmljZSIsInJvbGVTZXJ2aWNlIiwidXNlckZvbGxvd2luZ1NlcnZpY2UiLCJjdXN0b21FbW9qaVNlcnZpY2UiLCJtb2RlcmF0aW9uTG9nU2VydmljZSIsImdldENoYXRBdmFpbGFiaWxpdHkiLCJ1c2VySWQiLCJwb2xpY2llcyIsImdldFVzZXJQb2xpY2llcyIsImNoYXRBdmFpbGFiaWxpdHkiLCJyZWFkIiwid3JpdGUiLCJjaGVja0NoYXRBdmFpbGFiaWxpdHkiLCJwZXJtaXNzaW9uIiwicG9saWN5IiwiY3JlYXRlTWVzc2FnZVRvVXNlciIsImZyb21Vc2VyIiwidG9Vc2VyIiwicGFyYW1zIiwiaWQiLCJhcHByb3ZhbHMiLCJjcmVhdGVRdWVyeUJ1aWxkZXIiLCJ3aGVyZSIsInFiIiwiZnJvbVVzZXJJZCIsImFuZFdoZXJlIiwidG9Vc2VySWQiLCJvcldoZXJlIiwidGFrZSIsImdldE1hbnkiLCJvdGhlckFwcHJvdmVkTWUiLCJzb21lIiwiYXBwcm92YWwiLCJpQXBwcm92ZWRPdGhlciIsImNoYXRTY29wZSIsImlzRm9sbG93ZXIiLCJpc0ZvbGxvd2luZyIsImlzTXV0dWFsIiwiYmxvY2tlZCIsImNoZWNrQmxvY2tlZCIsIm1lc3NhZ2UiLCJnZW4iLCJ0ZXh0IiwidHJpbSIsImZpbGVJZCIsImZpbGUiLCJyZWFkcyIsInVyaSIsImluc2VydGVkIiwiaW5zZXJ0T25lIiwib3RoZXJJZCIsInBhY2tlZE1lc3NhZ2UiLCJwYWNrTWVzc2FnZUxpdGVGb3Ixb24xIiwiaXNMb2NhbFVzZXIiLCJyZWRpc1BpcGVsaW5lIiwicGlwZWxpbmUiLCJzZXQiLCJzYWRkIiwicHVibGlzaENoYXRVc2VyU3RyZWFtIiwic2V0VGltZW91dCIsIm1hcmtlciIsImdldCIsInBhY2tlZE1lc3NhZ2VGb3JUbyIsInBhY2tNZXNzYWdlRGV0YWlsZWQiLCJwdWJsaXNoTWFpblN0cmVhbSIsInB1c2hOb3RpZmljYXRpb24iLCJjcmVhdGVNZXNzYWdlVG9Sb29tIiwidG9Sb29tIiwibWVtYmVyc2hpcHMiLCJmaW5kQnkiLCJyb29tSWQiLCJtYXAiLCJtIiwiaXNNdXRlZCIsImNvbmNhdCIsIm93bmVySWQiLCJtZW1iZXIiLCJtZW1iZXJzaGlwc090aGVyVGhhbk1lIiwiZmlsdGVyIiwidG9Sb29tSWQiLCJwYWNrTWVzc2FnZUxpdGVGb3JSb29tIiwicHVibGlzaENoYXRSb29tU3RyZWFtIiwibWVtYmVyc2hpcCIsIm1hcmtlcnMiLCJldmVyeSIsImkiLCJsZW5ndGgiLCJyZWFkVXNlckNoYXRNZXNzYWdlIiwicmVhZGVySWQiLCJzZW5kZXJJZCIsImRlbCIsInNyZW0iLCJyZWFkUm9vbUNoYXRNZXNzYWdlIiwicmVhZEFsbENoYXRNZXNzYWdlcyIsImZpbmRNZXNzYWdlQnlJZCIsIm1lc3NhZ2VJZCIsImZpbmRPbmVCeSIsImZpbmRNeU1lc3NhZ2VCeUlkIiwiaGFzUGVybWlzc2lvblRvVmlld1Jvb21UaW1lbGluZSIsIm1lSWQiLCJyb29tIiwiaXNSb29tTWVtYmVyIiwiaUFtTW9kZXJhdG9yIiwiaXNNb2RlcmF0b3IiLCJkZWxldGVNZXNzYWdlIiwiZGVsZXRlIiwiUHJvbWlzZSIsImFsbCIsImZpbmRPbmVCeU9yRmFpbCIsImlzUmVtb3RlVXNlciIsInVzZXJUaW1lbGluZSIsImxpbWl0Iiwic2luY2VJZCIsInVudGlsSWQiLCJxdWVyeSIsIm1ha2VQYWdpbmF0aW9uUXVlcnkiLCJzZXRQYXJhbWV0ZXIiLCJtZXNzYWdlcyIsInJvb21UaW1lbGluZSIsImxlZnRKb2luQW5kU2VsZWN0IiwidXNlckhpc3RvcnkiLCJoaXN0b3J5IiwibXV0aW5nUXVlcnkiLCJzZWxlY3QiLCJtdXRlcklkIiwiZm91bmQiLCJvcmRlckJ5IiwiZ2V0UXVlcnkiLCJzZXRQYXJhbWV0ZXJzIiwiZ2V0UGFyYW1ldGVycyIsImdldE9uZSIsInB1c2giLCJyb29tSGlzdG9yeSIsIm1lbWJlclJvb21JZHMiLCJvd25lZFJvb21JZHMiLCJ0aGVuIiwieHMiLCJyb29tSWRzIiwiZ2V0VXNlclJlYWRTdGF0ZU1hcCIsIm90aGVySWRzIiwicmVhZFN0YXRlTWFwIiwiZ2V0Um9vbVJlYWRTdGF0ZU1hcCIsImhhc1VucmVhZE1lc3NhZ2VzIiwiY2FyZCIsInNjYXJkIiwiY3JlYXRlUm9vbSIsIm93bmVyIiwibmFtZSIsImRlc2NyaXB0aW9uIiwiY3JlYXRlZCIsImhhc1Blcm1pc3Npb25Ub0RlbGV0ZVJvb20iLCJkZWxldGVSb29tIiwiZGVsZXRlciIsImRlbGV0ZXJJc01vZGVyYXRvciIsImxvZyIsImZpbmRNeVJvb21CeUlkIiwiZmluZFJvb21CeUlkIiwiZmluZE9uZSIsInJlbGF0aW9ucyIsImNyZWF0ZVJvb21JbnZpdGF0aW9uIiwiaW52aXRlcklkIiwiaW52aXRlZUlkIiwiZXhpc3RpbmdJbnZpdGF0aW9uIiwibWVtYmVyc2hpcHNDb3VudCIsImNvdW50QnkiLCJpbnZpdGF0aW9uIiwiY3JlYXRlTm90aWZpY2F0aW9uIiwiaW52aXRhdGlvbklkIiwiZ2V0U2VudFJvb21JbnZpdGF0aW9uc1dpdGhQYWdpbmF0aW9uIiwiaW52aXRhdGlvbnMiLCJnZXRPd25lZFJvb21zV2l0aFBhZ2luYXRpb24iLCJyb29tcyIsImdldFJlY2VpdmVkUm9vbUludml0YXRpb25zV2l0aFBhZ2luYXRpb24iLCJqb2luVG9Sb29tIiwiaWdub3JlUm9vbUludml0YXRpb24iLCJ1cGRhdGUiLCJpZ25vcmVkIiwibGVhdmVSb29tIiwibXV0ZVJvb20iLCJtdXRlIiwidXBkYXRlUm9vbSIsInJldHVybmluZyIsImV4ZWN1dGUiLCJyZXNwb25zZSIsInJhdyIsImdldFJvb21NZW1iZXJzaGlwc1dpdGhQYWdpbmF0aW9uIiwic2VhcmNoTWVzc2FnZXMiLCJxIiwibWVtYmVyc2hpcHNRdWVyeSIsIm93bmVkUm9vbXNRdWVyeSIsInRvTG93ZXJDYXNlIiwicmVhY3QiLCJyZWFjdGlvbl8iLCJyZWFjdGlvbiIsImN1c3RvbSIsImVtb2ppIiwibG9jYWxFbW9qaXNDYWNoZSIsImZldGNoIiwicmVhY3Rpb25zIiwidXNlciIsInBhY2siLCJ1bnJlYWN0IiwiZ2V0TXlNZW1iZXJzaGlwcyIsInJlZGlzIl0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLE1BQU0sRUFBRUMsVUFBVSxRQUFRLGlCQUFpQjtBQUNwRCxZQUFZQyxXQUFXLFVBQVU7QUFDakMsU0FBU0MsUUFBUSxRQUFRLFVBQVU7QUFDbkMsU0FBU0MsRUFBRSxRQUFRLG1CQUFrQjtBQUVyQyxTQUFTQyxZQUFZLFFBQVEsb0JBQXlCO0FBQ3RELFNBQVNDLFNBQVMsUUFBUSxpQkFBc0I7QUFDaEQsU0FBU0Msa0JBQWtCLFFBQVEsMEJBQStCO0FBQ2xFLFNBQVNDLGlCQUFpQixRQUFRLGtDQUF1QztBQUN6RSxTQUFTQyxpQkFBaUIsUUFBUSxrQ0FBdUM7QUFDekUsU0FBU0MsaUJBQWlCLFFBQVEscUNBQTBDO0FBQzVFLFNBQVNDLHVCQUF1QixRQUFRLCtCQUFvQztBQUM1RSxTQUFTQyxRQUFRLFFBQVEsbUJBQWtCO0FBRTNDLFNBQVNDLG1CQUFtQixRQUFRLDJCQUFnQztBQUNwRSxTQUFTQyxZQUFZLFFBQVEsb0JBQXlCO0FBQ3RELFNBQVNDLFdBQVcsUUFBUSxtQkFBd0I7QUFDcEQsU0FBU0Msb0JBQW9CLFFBQVEsNEJBQWlDO0FBR3RFLFNBQVNDLGFBQWEsUUFBUSw2QkFBNEI7QUFDMUQsU0FBU0Msa0JBQWtCLFFBQVEsMEJBQStCO0FBQ2xFLFNBQVNDLFVBQVUsUUFBUSx5QkFBd0I7QUFDbkQsU0FBU0MsbUJBQW1CLFFBQVEsMkJBQWdDO0FBQ3BFLFNBQVNDLG9CQUFvQixRQUFRLDRCQUFpQztBQUV0RSxNQUFNQyxtQkFBbUI7QUFDekIsTUFBTUMsNEJBQTRCO0FBQ2xDLE1BQU1DLHNCQUFzQjtBQUU1QiwrQkFBK0I7QUFDL0IsU0FBU0MscUJBQXFCQyxDQUFTO0lBQ3RDLE1BQU1DLFFBQVFSLFdBQVdTLElBQUksQ0FBQ0Y7SUFDOUIsSUFBSUMsT0FBTztRQUNWLGNBQWM7UUFDZCxNQUFNRSxVQUFVRixLQUFLLENBQUMsRUFBRTtRQUV4QixZQUFZO1FBQ1osT0FBT0UsUUFBUUYsS0FBSyxDQUFDLFlBQVlFLFVBQVVBLFFBQVFDLE9BQU8sQ0FBQyxXQUFXO0lBQ3ZFLE9BQU87UUFDTixNQUFNLElBQUlDLE1BQU07SUFDakI7QUFDRDtBQUdBLE9BQU8sTUFBTUM7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztJQUNaLFlBQ0MsQUFDUUMsTUFBYyxFQUV0QixBQUNRQyxXQUF3QixFQUVoQyxBQUNRQyxlQUFnQyxFQUV4QyxBQUNRQyxzQkFBOEMsRUFFdEQsQUFDUUMsdUJBQWdELEVBRXhELEFBQ1FDLG1CQUF3QyxFQUVoRCxBQUNRQyw2QkFBNEQsRUFFcEUsQUFDUUMsNkJBQTRELEVBRXBFLEFBQ1FDLGlCQUFvQyxFQUU1QyxBQUFRQyxpQkFBb0MsRUFDNUMsQUFBUUMsaUJBQW9DLEVBQzVDLEFBQVFDLFNBQW9CLEVBQzVCLEFBQVFDLGtCQUFzQyxFQUM5QyxBQUFRQyxpQkFBb0MsRUFDNUMsQUFBUUMsWUFBMEIsRUFDbEMsQUFBUUMsdUJBQWdELEVBQ3hELEFBQVFDLG1CQUF3QyxFQUNoRCxBQUFRQyxtQkFBd0MsRUFDaEQsQUFBUUMsWUFBMEIsRUFDbEMsQUFBUUMsV0FBd0IsRUFDaEMsQUFBUUMsb0JBQTBDLEVBQ2xELEFBQVFDLGtCQUFzQyxFQUM5QyxBQUFRQyxvQkFBMEMsQ0FDakQ7YUF4Q090QixTQUFBQTthQUdBQyxjQUFBQTthQUdBQyxrQkFBQUE7YUFHQUMseUJBQUFBO2FBR0FDLDBCQUFBQTthQUdBQyxzQkFBQUE7YUFHQUMsZ0NBQUFBO2FBR0FDLGdDQUFBQTthQUdBQyxvQkFBQUE7YUFFQUMsb0JBQUFBO2FBQ0FDLG9CQUFBQTthQUNBQyxZQUFBQTthQUNBQyxxQkFBQUE7YUFDQUMsb0JBQUFBO2FBQ0FDLGVBQUFBO2FBQ0FDLDBCQUFBQTthQUNBQyxzQkFBQUE7YUFDQUMsc0JBQUFBO2FBQ0FDLGVBQUFBO2FBQ0FDLGNBQUFBO2FBQ0FDLHVCQUFBQTthQUNBQyxxQkFBQUE7YUFDQUMsdUJBQUFBO0lBRVQ7SUFFQSxNQUNhQyxvQkFBb0JDLE1BQW9CLEVBQStDO1FBQ25HLE1BQU1DLFdBQVcsTUFBTSxJQUFJLENBQUNOLFdBQVcsQ0FBQ08sZUFBZSxDQUFDRjtRQUV4RCxPQUFRQyxTQUFTRSxnQkFBZ0I7WUFDaEMsS0FBSztnQkFDSixPQUFPO29CQUNOQyxNQUFNO29CQUNOQyxPQUFPO2dCQUNSO1lBQ0QsS0FBSztnQkFDSixPQUFPO29CQUNORCxNQUFNO29CQUNOQyxPQUFPO2dCQUNSO1lBQ0QsS0FBSztnQkFDSixPQUFPO29CQUNORCxNQUFNO29CQUNOQyxPQUFPO2dCQUNSO1lBQ0Q7Z0JBQ0MsTUFBTSxJQUFJL0IsTUFBTTtRQUNsQjtJQUNEO0lBRUEsK0RBQStELEdBQy9ELE1BQ2FnQyxzQkFBc0JOLE1BQW9CLEVBQUVPLFVBQTRCLEVBQUU7UUFDdEYsTUFBTUMsU0FBUyxNQUFNLElBQUksQ0FBQ1QsbUJBQW1CLENBQUNDO1FBQzlDLElBQUlRLE1BQU0sQ0FBQ0QsV0FBVyxLQUFLLE9BQU87WUFDakMsTUFBTSxJQUFJakMsTUFBTTtRQUNqQjtJQUNEO0lBRUEsTUFDYW1DLG9CQUFvQkMsUUFBcUQsRUFBRUMsTUFBYyxFQUFFQyxNQUl2RyxFQUE2QztRQUM3QyxJQUFJRixTQUFTRyxFQUFFLEtBQUtGLE9BQU9FLEVBQUUsRUFBRTtZQUM5QixNQUFNLElBQUl2QyxNQUFNO1FBQ2pCO1FBRUEsTUFBTXdDLFlBQVksTUFBTSxJQUFJLENBQUNsQyx1QkFBdUIsQ0FBQ21DLGtCQUFrQixDQUFDLFlBQ3RFQyxLQUFLLENBQUMsSUFBSXRFLFNBQVN1RSxDQUFBQTtZQUNuQkEsR0FBR0QsS0FBSyxDQUFDLGlDQUFpQztnQkFBRUUsWUFBWVIsU0FBU0csRUFBRTtZQUFDLEdBQ2xFTSxRQUFRLENBQUMsZ0NBQWdDO2dCQUFFQyxVQUFVVCxPQUFPRSxFQUFFO1lBQUM7UUFDbEUsSUFDQ1EsT0FBTyxDQUFDLElBQUkzRSxTQUFTdUUsQ0FBQUE7WUFDckJBLEdBQUdELEtBQUssQ0FBQywrQkFBK0I7Z0JBQUVJLFVBQVVULE9BQU9FLEVBQUU7WUFBQyxHQUM1RE0sUUFBUSxDQUFDLGtDQUFrQztnQkFBRUQsWUFBWVIsU0FBU0csRUFBRTtZQUFDO1FBQ3hFLElBQ0NTLElBQUksQ0FBQyxHQUNMQyxPQUFPO1FBRVQsTUFBTUMsa0JBQWtCVixVQUFVVyxJQUFJLENBQUNDLENBQUFBLFdBQVlBLFNBQVMxQixNQUFNLEtBQUtXLE9BQU9FLEVBQUU7UUFDaEYsTUFBTWMsaUJBQWlCYixVQUFVVyxJQUFJLENBQUNDLENBQUFBLFdBQVlBLFNBQVMxQixNQUFNLEtBQUtVLFNBQVNHLEVBQUU7UUFFakYsSUFBSSxDQUFDVyxpQkFBaUI7WUFDckIsSUFBSWIsT0FBT2lCLFNBQVMsS0FBSyxRQUFRO2dCQUNoQyxNQUFNLElBQUl0RCxNQUFNO1lBQ2pCLE9BQU8sSUFBSXFDLE9BQU9pQixTQUFTLEtBQUssYUFBYTtnQkFDNUMsTUFBTUMsYUFBYSxNQUFNLElBQUksQ0FBQ2pDLG9CQUFvQixDQUFDa0MsV0FBVyxDQUFDcEIsU0FBU0csRUFBRSxFQUFFRixPQUFPRSxFQUFFO2dCQUNyRixJQUFJLENBQUNnQixZQUFZO29CQUNoQixNQUFNLElBQUl2RCxNQUFNO2dCQUNqQjtZQUNELE9BQU8sSUFBSXFDLE9BQU9pQixTQUFTLEtBQUssYUFBYTtnQkFDNUMsTUFBTUUsY0FBYyxNQUFNLElBQUksQ0FBQ2xDLG9CQUFvQixDQUFDa0MsV0FBVyxDQUFDbkIsT0FBT0UsRUFBRSxFQUFFSCxTQUFTRyxFQUFFO2dCQUN0RixJQUFJLENBQUNpQixhQUFhO29CQUNqQixNQUFNLElBQUl4RCxNQUFNO2dCQUNqQjtZQUNELE9BQU8sSUFBSXFDLE9BQU9pQixTQUFTLEtBQUssVUFBVTtnQkFDekMsTUFBTUcsV0FBVyxNQUFNLElBQUksQ0FBQ25DLG9CQUFvQixDQUFDbUMsUUFBUSxDQUFDckIsU0FBU0csRUFBRSxFQUFFRixPQUFPRSxFQUFFO2dCQUNoRixJQUFJLENBQUNrQixVQUFVO29CQUNkLE1BQU0sSUFBSXpELE1BQU07Z0JBQ2pCO1lBQ0Q7UUFDRDtRQUVBLElBQUksQ0FBQyxBQUFDLENBQUEsTUFBTSxJQUFJLENBQUN5QixtQkFBbUIsQ0FBQ1ksT0FBT0UsRUFBRSxDQUFBLEVBQUdSLEtBQUssRUFBRTtZQUN2RCxNQUFNLElBQUkvQixNQUFNO1FBQ2pCO1FBRUEsTUFBTTBELFVBQVUsTUFBTSxJQUFJLENBQUN2QyxtQkFBbUIsQ0FBQ3dDLFlBQVksQ0FBQ3RCLE9BQU9FLEVBQUUsRUFBRUgsU0FBU0csRUFBRTtRQUNsRixJQUFJbUIsU0FBUztZQUNaLE1BQU0sSUFBSTFELE1BQU07UUFDakI7UUFFQSxNQUFNNEQsVUFBVTtZQUNmckIsSUFBSSxJQUFJLENBQUMxQixTQUFTLENBQUNnRCxHQUFHO1lBQ3RCakIsWUFBWVIsU0FBU0csRUFBRTtZQUN2Qk8sVUFBVVQsT0FBT0UsRUFBRTtZQUNuQnVCLE1BQU14QixPQUFPd0IsSUFBSSxHQUFHeEIsT0FBT3dCLElBQUksQ0FBQ0MsSUFBSSxLQUFLO1lBQ3pDQyxRQUFRMUIsT0FBTzJCLElBQUksR0FBRzNCLE9BQU8yQixJQUFJLENBQUMxQixFQUFFLEdBQUc7WUFDdkMyQixPQUFPLEVBQUU7WUFDVEMsS0FBSzdCLE9BQU82QixHQUFHLElBQUk7UUFDcEI7UUFFQSxNQUFNQyxXQUFXLE1BQU0sSUFBSSxDQUFDL0Qsc0JBQXNCLENBQUNnRSxTQUFTLENBQUNUO1FBRTdELFlBQVk7UUFDWixJQUFJLENBQUNQLGdCQUFnQjtZQUNwQixJQUFJLENBQUMvQyx1QkFBdUIsQ0FBQytELFNBQVMsQ0FBQztnQkFDdEM5QixJQUFJLElBQUksQ0FBQzFCLFNBQVMsQ0FBQ2dELEdBQUc7Z0JBQ3RCbkMsUUFBUVUsU0FBU0csRUFBRTtnQkFDbkIrQixTQUFTakMsT0FBT0UsRUFBRTtZQUNuQjtRQUNEO1FBRUEsTUFBTWdDLGdCQUFnQixNQUFNLElBQUksQ0FBQzNELGlCQUFpQixDQUFDNEQsc0JBQXNCLENBQUNKO1FBRTFFLElBQUksSUFBSSxDQUFDekQsaUJBQWlCLENBQUM4RCxXQUFXLENBQUNwQyxTQUFTO1lBQy9DLE1BQU1xQyxnQkFBZ0IsSUFBSSxDQUFDdkUsV0FBVyxDQUFDd0UsUUFBUTtZQUMvQ0QsY0FBY0UsR0FBRyxDQUFDLENBQUMseUJBQXlCLEVBQUV2QyxPQUFPRSxFQUFFLENBQUMsQ0FBQyxFQUFFSCxTQUFTRyxFQUFFLEVBQUUsRUFBRXFCLFFBQVFyQixFQUFFO1lBQ3BGbUMsY0FBY0csSUFBSSxDQUFDLENBQUMsc0JBQXNCLEVBQUV4QyxPQUFPRSxFQUFFLEVBQUUsRUFBRSxDQUFDLEtBQUssRUFBRUgsU0FBU0csRUFBRSxFQUFFO1lBQzlFbUMsY0FBYzdFLElBQUk7UUFDbkI7UUFFQSxJQUFJLElBQUksQ0FBQ2MsaUJBQWlCLENBQUM4RCxXQUFXLENBQUNyQyxXQUFXO1lBQ2pELFdBQVc7WUFDWCxJQUFJLENBQUN0QixrQkFBa0IsQ0FBQ2dFLHFCQUFxQixDQUFDMUMsU0FBU0csRUFBRSxFQUFFRixPQUFPRSxFQUFFLEVBQUUsV0FBV2dDO1FBQ2xGO1FBRUEsSUFBSSxJQUFJLENBQUM1RCxpQkFBaUIsQ0FBQzhELFdBQVcsQ0FBQ3BDLFNBQVM7WUFDL0MsV0FBVztZQUNYLElBQUksQ0FBQ3ZCLGtCQUFrQixDQUFDZ0UscUJBQXFCLENBQUN6QyxPQUFPRSxFQUFFLEVBQUVILFNBQVNHLEVBQUUsRUFBRSxXQUFXZ0M7UUFDbEY7UUFFQSx5QkFBeUI7UUFDekIsSUFBSSxJQUFJLENBQUM1RCxpQkFBaUIsQ0FBQzhELFdBQVcsQ0FBQ3BDLFNBQVM7WUFDL0MwQyxXQUFXO2dCQUNWLE1BQU1DLFNBQVMsTUFBTSxJQUFJLENBQUM3RSxXQUFXLENBQUM4RSxHQUFHLENBQUMsQ0FBQyx5QkFBeUIsRUFBRTVDLE9BQU9FLEVBQUUsQ0FBQyxDQUFDLEVBQUVILFNBQVNHLEVBQUUsRUFBRTtnQkFFaEcsSUFBSXlDLFVBQVUsTUFBTSxRQUFRLEtBQUs7Z0JBRWpDLE1BQU1FLHFCQUFxQixNQUFNLElBQUksQ0FBQ3RFLGlCQUFpQixDQUFDdUUsbUJBQW1CLENBQUNmLFVBQVUvQjtnQkFDdEYsSUFBSSxDQUFDdkIsa0JBQWtCLENBQUNzRSxpQkFBaUIsQ0FBQy9DLE9BQU9FLEVBQUUsRUFBRSxrQkFBa0IyQztnQkFDdkUsSUFBSSxDQUFDakUsdUJBQXVCLENBQUNvRSxnQkFBZ0IsQ0FBQ2hELE9BQU9FLEVBQUUsRUFBRSxrQkFBa0IyQztZQUM1RSxHQUFHO1FBQ0o7UUFFQSxPQUFPWDtJQUNSO0lBRUEsTUFDYWUsb0JBQW9CbEQsUUFBcUQsRUFBRW1ELE1BQWtCLEVBQUVqRCxNQUkzRyxFQUE2QztRQUM3QyxNQUFNa0QsY0FBYyxBQUFDLENBQUEsTUFBTSxJQUFJLENBQUMvRSw2QkFBNkIsQ0FBQ2dGLE1BQU0sQ0FBQztZQUFFQyxRQUFRSCxPQUFPaEQsRUFBRTtRQUFDLEVBQUMsRUFBR29ELEdBQUcsQ0FBQ0MsQ0FBQUEsSUFBTSxDQUFBO2dCQUN0R2xFLFFBQVFrRSxFQUFFbEUsTUFBTTtnQkFDaEJtRSxTQUFTRCxFQUFFQyxPQUFPO1lBQ25CLENBQUEsR0FBSUMsTUFBTSxDQUFDO1lBQ1ZwRSxRQUFRNkQsT0FBT1EsT0FBTztZQUN0QkYsU0FBUztRQUNWO1FBRUEsSUFBSSxDQUFDTCxZQUFZckMsSUFBSSxDQUFDNkMsQ0FBQUEsU0FBVUEsT0FBT3RFLE1BQU0sS0FBS1UsU0FBU0csRUFBRSxHQUFHO1lBQy9ELE1BQU0sSUFBSXZDLE1BQU07UUFDakI7UUFFQSxNQUFNaUcseUJBQXlCVCxZQUFZVSxNQUFNLENBQUNGLENBQUFBLFNBQVVBLE9BQU90RSxNQUFNLEtBQUtVLFNBQVNHLEVBQUU7UUFFekYsTUFBTXFCLFVBQVU7WUFDZnJCLElBQUksSUFBSSxDQUFDMUIsU0FBUyxDQUFDZ0QsR0FBRztZQUN0QmpCLFlBQVlSLFNBQVNHLEVBQUU7WUFDdkI0RCxVQUFVWixPQUFPaEQsRUFBRTtZQUNuQnVCLE1BQU14QixPQUFPd0IsSUFBSSxHQUFHeEIsT0FBT3dCLElBQUksQ0FBQ0MsSUFBSSxLQUFLO1lBQ3pDQyxRQUFRMUIsT0FBTzJCLElBQUksR0FBRzNCLE9BQU8yQixJQUFJLENBQUMxQixFQUFFLEdBQUc7WUFDdkMyQixPQUFPLEVBQUU7WUFDVEMsS0FBSzdCLE9BQU82QixHQUFHLElBQUk7UUFDcEI7UUFFQSxNQUFNQyxXQUFXLE1BQU0sSUFBSSxDQUFDL0Qsc0JBQXNCLENBQUNnRSxTQUFTLENBQUNUO1FBRTdELE1BQU1XLGdCQUFnQixNQUFNLElBQUksQ0FBQzNELGlCQUFpQixDQUFDd0Ysc0JBQXNCLENBQUNoQztRQUUxRSxJQUFJLENBQUN0RCxrQkFBa0IsQ0FBQ3VGLHFCQUFxQixDQUFDZCxPQUFPaEQsRUFBRSxFQUFFLFdBQVdnQztRQUVwRSxNQUFNRyxnQkFBZ0IsSUFBSSxDQUFDdkUsV0FBVyxDQUFDd0UsUUFBUTtRQUMvQyxLQUFLLE1BQU0yQixjQUFjTCx1QkFBd0I7WUFDaEQsSUFBSUssV0FBV1QsT0FBTyxFQUFFO1lBRXhCbkIsY0FBY0UsR0FBRyxDQUFDLENBQUMseUJBQXlCLEVBQUUwQixXQUFXNUUsTUFBTSxDQUFDLENBQUMsRUFBRTZELE9BQU9oRCxFQUFFLEVBQUUsRUFBRXFCLFFBQVFyQixFQUFFO1lBQzFGbUMsY0FBY0csSUFBSSxDQUFDLENBQUMsc0JBQXNCLEVBQUV5QixXQUFXNUUsTUFBTSxFQUFFLEVBQUUsQ0FBQyxLQUFLLEVBQUU2RCxPQUFPaEQsRUFBRSxFQUFFO1FBQ3JGO1FBQ0FtQyxjQUFjN0UsSUFBSTtRQUVsQix5QkFBeUI7UUFDekJrRixXQUFXO1lBQ1YsTUFBTUwsZ0JBQWdCLElBQUksQ0FBQ3ZFLFdBQVcsQ0FBQ3dFLFFBQVE7WUFDL0MsS0FBSyxNQUFNMkIsY0FBY0wsdUJBQXdCO2dCQUNoRHZCLGNBQWNPLEdBQUcsQ0FBQyxDQUFDLHlCQUF5QixFQUFFcUIsV0FBVzVFLE1BQU0sQ0FBQyxDQUFDLEVBQUU2RCxPQUFPaEQsRUFBRSxFQUFFO1lBQy9FO1lBQ0EsTUFBTWdFLFVBQVUsTUFBTTdCLGNBQWM3RSxJQUFJO1lBQ3hDLElBQUkwRyxXQUFXLE1BQU0sTUFBTSxJQUFJdkcsTUFBTTtZQUVyQyxJQUFJdUcsUUFBUUMsS0FBSyxDQUFDeEIsQ0FBQUEsU0FBVUEsTUFBTSxDQUFDLEVBQUUsSUFBSSxPQUFPO1lBRWhELE1BQU1FLHFCQUFxQixNQUFNLElBQUksQ0FBQ3RFLGlCQUFpQixDQUFDdUUsbUJBQW1CLENBQUNmO1lBRTVFLElBQUssSUFBSXFDLElBQUksR0FBR0EsSUFBSVIsdUJBQXVCUyxNQUFNLEVBQUVELElBQUs7Z0JBQ3ZELE1BQU16QixTQUFTdUIsT0FBTyxDQUFDRSxFQUFFLENBQUMsRUFBRTtnQkFDNUIsSUFBSXpCLFVBQVUsTUFBTTtnQkFFcEIsSUFBSSxDQUFDbEUsa0JBQWtCLENBQUNzRSxpQkFBaUIsQ0FBQ2Esc0JBQXNCLENBQUNRLEVBQUUsQ0FBQy9FLE1BQU0sRUFBRSxrQkFBa0J3RDtnQkFDOUYsSUFBSSxDQUFDakUsdUJBQXVCLENBQUNvRSxnQkFBZ0IsQ0FBQ1ksc0JBQXNCLENBQUNRLEVBQUUsQ0FBQy9FLE1BQU0sRUFBRSxrQkFBa0J3RDtZQUNuRztRQUNELEdBQUc7UUFFSCxPQUFPWDtJQUNSO0lBRUEsTUFDYW9DLG9CQUNaQyxRQUFzQixFQUN0QkMsUUFBc0IsRUFDTjtRQUNoQixNQUFNbkMsZ0JBQWdCLElBQUksQ0FBQ3ZFLFdBQVcsQ0FBQ3dFLFFBQVE7UUFDL0NELGNBQWNvQyxHQUFHLENBQUMsQ0FBQyx5QkFBeUIsRUFBRUYsU0FBUyxDQUFDLEVBQUVDLFVBQVU7UUFDcEVuQyxjQUFjcUMsSUFBSSxDQUFDLENBQUMsc0JBQXNCLEVBQUVILFVBQVUsRUFBRSxDQUFDLEtBQUssRUFBRUMsVUFBVTtRQUMxRSxNQUFNbkMsY0FBYzdFLElBQUk7SUFDekI7SUFFQSxNQUNhbUgsb0JBQ1pKLFFBQXNCLEVBQ3RCbEIsTUFBd0IsRUFDUjtRQUNoQixNQUFNaEIsZ0JBQWdCLElBQUksQ0FBQ3ZFLFdBQVcsQ0FBQ3dFLFFBQVE7UUFDL0NELGNBQWNvQyxHQUFHLENBQUMsQ0FBQyx5QkFBeUIsRUFBRUYsU0FBUyxDQUFDLEVBQUVsQixRQUFRO1FBQ2xFaEIsY0FBY3FDLElBQUksQ0FBQyxDQUFDLHNCQUFzQixFQUFFSCxVQUFVLEVBQUUsQ0FBQyxLQUFLLEVBQUVsQixRQUFRO1FBQ3hFLE1BQU1oQixjQUFjN0UsSUFBSTtJQUN6QjtJQUVBLE1BQ2FvSCxvQkFDWkwsUUFBc0IsRUFDTjtRQUNoQixNQUFNbEMsZ0JBQWdCLElBQUksQ0FBQ3ZFLFdBQVcsQ0FBQ3dFLFFBQVE7UUFDL0MscUZBQXFGO1FBQ3JGRCxjQUFjb0MsR0FBRyxDQUFDLENBQUMsc0JBQXNCLEVBQUVGLFVBQVU7UUFDckQsTUFBTWxDLGNBQWM3RSxJQUFJO0lBQ3pCO0lBR09xSCxnQkFBZ0JDLFNBQThCLEVBQUU7UUFDdEQsT0FBTyxJQUFJLENBQUM5RyxzQkFBc0IsQ0FBQytHLFNBQVMsQ0FBQztZQUFFN0UsSUFBSTRFO1FBQVU7SUFDOUQ7SUFHT0Usa0JBQWtCM0YsTUFBb0IsRUFBRXlGLFNBQThCLEVBQUU7UUFDOUUsT0FBTyxJQUFJLENBQUM5RyxzQkFBc0IsQ0FBQytHLFNBQVMsQ0FBQztZQUFFN0UsSUFBSTRFO1lBQVd2RSxZQUFZbEI7UUFBTztJQUNsRjtJQUVBLE1BQ2E0RixnQ0FBZ0NDLElBQWtCLEVBQUVDLElBQWdCLEVBQUU7UUFDbEYsSUFBSSxNQUFNLElBQUksQ0FBQ0MsWUFBWSxDQUFDRCxNQUFNRCxPQUFPO1lBQ3hDLE9BQU87UUFDUixPQUFPO1lBQ04sTUFBTUcsZUFBZSxNQUFNLElBQUksQ0FBQ3JHLFdBQVcsQ0FBQ3NHLFdBQVcsQ0FBQztnQkFBRXBGLElBQUlnRjtZQUFLO1lBQ25FLElBQUlHLGNBQWM7Z0JBQ2pCLE9BQU87WUFDUjtZQUVBLE9BQU87UUFDUjtJQUNEO0lBRUEsTUFDYUUsY0FBY2hFLE9BQXNCLEVBQUU7UUFDbEQsTUFBTSxJQUFJLENBQUN2RCxzQkFBc0IsQ0FBQ3dILE1BQU0sQ0FBQ2pFLFFBQVFyQixFQUFFO1FBRW5ELElBQUlxQixRQUFRZCxRQUFRLEVBQUU7WUFDckIsTUFBTSxDQUFDVixVQUFVQyxPQUFPLEdBQUcsTUFBTXlGLFFBQVFDLEdBQUcsQ0FBQztnQkFDNUMsSUFBSSxDQUFDM0gsZUFBZSxDQUFDNEgsZUFBZSxDQUFDO29CQUFFekYsSUFBSXFCLFFBQVFoQixVQUFVO2dCQUFDO2dCQUM5RCxJQUFJLENBQUN4QyxlQUFlLENBQUM0SCxlQUFlLENBQUM7b0JBQUV6RixJQUFJcUIsUUFBUWQsUUFBUTtnQkFBQzthQUM1RDtZQUVELElBQUksSUFBSSxDQUFDbkMsaUJBQWlCLENBQUM4RCxXQUFXLENBQUNyQyxXQUFXLElBQUksQ0FBQ3RCLGtCQUFrQixDQUFDZ0UscUJBQXFCLENBQUNsQixRQUFRaEIsVUFBVSxFQUFFZ0IsUUFBUWQsUUFBUSxFQUFFLFdBQVdjLFFBQVFyQixFQUFFO1lBQzNKLElBQUksSUFBSSxDQUFDNUIsaUJBQWlCLENBQUM4RCxXQUFXLENBQUNwQyxTQUFTLElBQUksQ0FBQ3ZCLGtCQUFrQixDQUFDZ0UscUJBQXFCLENBQUNsQixRQUFRZCxRQUFRLEVBQUVjLFFBQVFoQixVQUFVLEVBQUUsV0FBV2dCLFFBQVFyQixFQUFFO1lBRXpKLElBQUksSUFBSSxDQUFDNUIsaUJBQWlCLENBQUM4RCxXQUFXLENBQUNyQyxhQUFhLElBQUksQ0FBQ3pCLGlCQUFpQixDQUFDc0gsWUFBWSxDQUFDNUYsU0FBUztZQUNoRyxzTEFBc0w7WUFDdEwsOERBQThEO1lBQy9EO1FBQ0QsT0FBTyxJQUFJdUIsUUFBUXVDLFFBQVEsRUFBRTtZQUM1QixJQUFJLENBQUNyRixrQkFBa0IsQ0FBQ3VGLHFCQUFxQixDQUFDekMsUUFBUXVDLFFBQVEsRUFBRSxXQUFXdkMsUUFBUXJCLEVBQUU7UUFDdEY7SUFDRDtJQUVBLE1BQ2EyRixhQUFhWCxJQUFrQixFQUFFakQsT0FBcUIsRUFBRTZELEtBQWEsRUFBRUMsT0FBb0MsRUFBRUMsT0FBb0MsRUFBRTtRQUMvSixNQUFNQyxRQUFRLElBQUksQ0FBQ2xILFlBQVksQ0FBQ21ILG1CQUFtQixDQUFDLElBQUksQ0FBQ2xJLHNCQUFzQixDQUFDb0Msa0JBQWtCLENBQUMsWUFBWTJGLFNBQVNDLFNBQ3RIeEYsUUFBUSxDQUFDLElBQUl6RSxTQUFTdUUsQ0FBQUE7WUFDdEJBLEdBQ0VELEtBQUssQ0FBQyxJQUFJdEUsU0FBU3VFLENBQUFBO2dCQUNuQkEsR0FDRUQsS0FBSyxDQUFDLDhCQUNORyxRQUFRLENBQUM7WUFDWixJQUNDRSxPQUFPLENBQUMsSUFBSTNFLFNBQVN1RSxDQUFBQTtnQkFDckJBLEdBQ0VELEtBQUssQ0FBQyxpQ0FDTkcsUUFBUSxDQUFDO1lBQ1o7UUFDRixJQUNDMkYsWUFBWSxDQUFDLFFBQVFqQixNQUNyQmlCLFlBQVksQ0FBQyxXQUFXbEU7UUFFMUIsTUFBTW1FLFdBQVcsTUFBTUgsTUFBTXRGLElBQUksQ0FBQ21GLE9BQU9sRixPQUFPO1FBRWhELE9BQU93RjtJQUNSO0lBRUEsTUFDYUMsYUFBYWhELE1BQXdCLEVBQUV5QyxLQUFhLEVBQUVDLE9BQW9DLEVBQUVDLE9BQW9DLEVBQUU7UUFDOUksTUFBTUMsUUFBUSxJQUFJLENBQUNsSCxZQUFZLENBQUNtSCxtQkFBbUIsQ0FBQyxJQUFJLENBQUNsSSxzQkFBc0IsQ0FBQ29DLGtCQUFrQixDQUFDLFlBQVkyRixTQUFTQyxTQUN0SHhGLFFBQVEsQ0FBQyw4QkFBOEI7WUFBRTZDO1FBQU8sR0FDaERpRCxpQkFBaUIsQ0FBQyxnQkFBZ0IsUUFDbENBLGlCQUFpQixDQUFDLG9CQUFvQjtRQUV4QyxNQUFNRixXQUFXLE1BQU1ILE1BQU10RixJQUFJLENBQUNtRixPQUFPbEYsT0FBTztRQUVoRCxPQUFPd0Y7SUFDUjtJQUVBLE1BQ2FHLFlBQVlyQixJQUFrQixFQUFFWSxLQUFhLEVBQTRCO1FBQ3JGLE1BQU1VLFVBQTJCLEVBQUU7UUFFbkMsTUFBTUMsY0FBYyxJQUFJLENBQUNwSSxpQkFBaUIsQ0FBQytCLGtCQUFrQixDQUFDLFVBQzVEc0csTUFBTSxDQUFDLGtCQUNQckcsS0FBSyxDQUFDLDZCQUE2QjtZQUFFc0csU0FBU3pCO1FBQUs7UUFFckQsSUFBSyxJQUFJZCxJQUFJLEdBQUdBLElBQUkwQixPQUFPMUIsSUFBSztZQUMvQixNQUFNd0MsUUFBUUosUUFBUWxELEdBQUcsQ0FBQ0MsQ0FBQUEsSUFBSyxBQUFDQSxFQUFFaEQsVUFBVSxLQUFLMkUsT0FBUTNCLEVBQUU5QyxRQUFRLEdBQUk4QyxFQUFFaEQsVUFBVTtZQUVuRixNQUFNMEYsUUFBUSxJQUFJLENBQUNqSSxzQkFBc0IsQ0FBQ29DLGtCQUFrQixDQUFDLFdBQzNEeUcsT0FBTyxDQUFDLGNBQWMsUUFDdEJ4RyxLQUFLLENBQUMsSUFBSXRFLFNBQVN1RSxDQUFBQTtnQkFDbkJBLEdBQ0VELEtBQUssQ0FBQyw4QkFBOEI7b0JBQUU2RSxNQUFNQTtnQkFBSyxHQUNqRHhFLE9BQU8sQ0FBQyw0QkFBNEI7b0JBQUV3RSxNQUFNQTtnQkFBSztZQUNwRCxJQUNDMUUsUUFBUSxDQUFDLDRCQUNUQSxRQUFRLENBQUMsQ0FBQywyQkFBMkIsRUFBR2lHLFlBQVlLLFFBQVEsR0FBSSxDQUFDLENBQUMsRUFDbEV0RyxRQUFRLENBQUMsQ0FBQyx5QkFBeUIsRUFBR2lHLFlBQVlLLFFBQVEsR0FBSSxDQUFDLENBQUM7WUFFbEUsSUFBSUYsTUFBTXZDLE1BQU0sR0FBRyxHQUFHO2dCQUNyQjRCLE1BQU16RixRQUFRLENBQUMseUNBQXlDO29CQUFFb0csT0FBT0E7Z0JBQU07Z0JBQ3ZFWCxNQUFNekYsUUFBUSxDQUFDLHVDQUF1QztvQkFBRW9HLE9BQU9BO2dCQUFNO1lBQ3RFO1lBRUFYLE1BQU1jLGFBQWEsQ0FBQ04sWUFBWU8sYUFBYTtZQUU3QyxNQUFNekYsVUFBVSxNQUFNMEUsTUFBTWdCLE1BQU07WUFFbEMsSUFBSTFGLFNBQVM7Z0JBQ1ppRixRQUFRVSxJQUFJLENBQUMzRjtZQUNkLE9BQU87Z0JBQ047WUFDRDtRQUNEO1FBRUEsT0FBT2lGO0lBQ1I7SUFFQSxNQUNhVyxZQUFZakMsSUFBa0IsRUFBRVksS0FBYSxFQUE0QjtRQUNyRix3QkFBd0I7UUFDeEIsTUFBTSxDQUFDc0IsZUFBZUMsYUFBYSxHQUFHLE1BQU01QixRQUFRQyxHQUFHLENBQUM7WUFDdkQsSUFBSSxDQUFDdEgsNkJBQTZCLENBQUNnRixNQUFNLENBQUM7Z0JBQ3pDL0QsUUFBUTZGO1lBQ1QsR0FBR29DLElBQUksQ0FBQ0MsQ0FBQUEsS0FBTUEsR0FBR2pFLEdBQUcsQ0FBQ2hHLENBQUFBLElBQUtBLEVBQUUrRixNQUFNO1lBQ2xDLElBQUksQ0FBQ25GLG1CQUFtQixDQUFDa0YsTUFBTSxDQUFDO2dCQUMvQk0sU0FBU3dCO1lBQ1YsR0FBR29DLElBQUksQ0FBQ0MsQ0FBQUEsS0FBTUEsR0FBR2pFLEdBQUcsQ0FBQ2hHLENBQUFBLElBQUtBLEVBQUU0QyxFQUFFO1NBQzlCO1FBRUQsTUFBTXNILFVBQVVKLGNBQWMzRCxNQUFNLENBQUM0RDtRQUVyQyxJQUFJRCxjQUFjL0MsTUFBTSxLQUFLLEtBQUtnRCxhQUFhaEQsTUFBTSxLQUFLLEdBQUc7WUFDNUQsT0FBTyxFQUFFO1FBQ1Y7UUFFQSxNQUFNbUMsVUFBMkIsRUFBRTtRQUVuQyxJQUFLLElBQUlwQyxJQUFJLEdBQUdBLElBQUkwQixPQUFPMUIsSUFBSztZQUMvQixNQUFNd0MsUUFBUUosUUFBUWxELEdBQUcsQ0FBQ0MsQ0FBQUEsSUFBS0EsRUFBRU8sUUFBUTtZQUV6QyxNQUFNbUMsUUFBUSxJQUFJLENBQUNqSSxzQkFBc0IsQ0FBQ29DLGtCQUFrQixDQUFDLFdBQzNEeUcsT0FBTyxDQUFDLGNBQWMsUUFDdEJ4RyxLQUFLLENBQUMscUNBQXFDO2dCQUFFbUg7WUFBUTtZQUV2RCxJQUFJWixNQUFNdkMsTUFBTSxHQUFHLEdBQUc7Z0JBQ3JCNEIsTUFBTXpGLFFBQVEsQ0FBQyx1Q0FBdUM7b0JBQUVvRyxPQUFPQTtnQkFBTTtZQUN0RTtZQUVBLE1BQU1yRixVQUFVLE1BQU0wRSxNQUFNZ0IsTUFBTTtZQUVsQyxJQUFJMUYsU0FBUztnQkFDWmlGLFFBQVFVLElBQUksQ0FBQzNGO1lBQ2QsT0FBTztnQkFDTjtZQUNEO1FBQ0Q7UUFFQSxPQUFPaUY7SUFDUjtJQUVBLE1BQ2FpQixvQkFBb0JwSSxNQUFvQixFQUFFcUksUUFBd0IsRUFBRTtRQUNoRixNQUFNQyxlQUE4QyxDQUFDO1FBRXJELE1BQU10RixnQkFBZ0IsSUFBSSxDQUFDdkUsV0FBVyxDQUFDd0UsUUFBUTtRQUUvQyxLQUFLLE1BQU1MLFdBQVd5RixTQUFVO1lBQy9CckYsY0FBY08sR0FBRyxDQUFDLENBQUMseUJBQXlCLEVBQUV2RCxPQUFPLENBQUMsRUFBRTRDLFNBQVM7UUFDbEU7UUFFQSxNQUFNaUMsVUFBVSxNQUFNN0IsY0FBYzdFLElBQUk7UUFDeEMsSUFBSTBHLFdBQVcsTUFBTSxNQUFNLElBQUl2RyxNQUFNO1FBRXJDLElBQUssSUFBSXlHLElBQUksR0FBR0EsSUFBSXNELFNBQVNyRCxNQUFNLEVBQUVELElBQUs7WUFDekMsTUFBTXpCLFNBQVN1QixPQUFPLENBQUNFLEVBQUUsQ0FBQyxFQUFFO1lBQzVCdUQsWUFBWSxDQUFDRCxRQUFRLENBQUN0RCxFQUFFLENBQUMsR0FBR3pCLFVBQVU7UUFDdkM7UUFFQSxPQUFPZ0Y7SUFDUjtJQUVBLE1BQ2FDLG9CQUFvQnZJLE1BQW9CLEVBQUVtSSxPQUEyQixFQUFFO1FBQ25GLE1BQU1HLGVBQWtELENBQUM7UUFFekQsTUFBTXRGLGdCQUFnQixJQUFJLENBQUN2RSxXQUFXLENBQUN3RSxRQUFRO1FBRS9DLEtBQUssTUFBTWUsVUFBVW1FLFFBQVM7WUFDN0JuRixjQUFjTyxHQUFHLENBQUMsQ0FBQyx5QkFBeUIsRUFBRXZELE9BQU8sQ0FBQyxFQUFFZ0UsUUFBUTtRQUNqRTtRQUVBLE1BQU1hLFVBQVUsTUFBTTdCLGNBQWM3RSxJQUFJO1FBQ3hDLElBQUkwRyxXQUFXLE1BQU0sTUFBTSxJQUFJdkcsTUFBTTtRQUVyQyxJQUFLLElBQUl5RyxJQUFJLEdBQUdBLElBQUlvRCxRQUFRbkQsTUFBTSxFQUFFRCxJQUFLO1lBQ3hDLE1BQU16QixTQUFTdUIsT0FBTyxDQUFDRSxFQUFFLENBQUMsRUFBRTtZQUM1QnVELFlBQVksQ0FBQ0gsT0FBTyxDQUFDcEQsRUFBRSxDQUFDLEdBQUd6QixVQUFVO1FBQ3RDO1FBRUEsT0FBT2dGO0lBQ1I7SUFFQSxNQUNhRSxrQkFBa0J4SSxNQUFvQixFQUFFO1FBQ3BELE1BQU15SSxPQUFPLE1BQU0sSUFBSSxDQUFDaEssV0FBVyxDQUFDaUssS0FBSyxDQUFDLENBQUMsc0JBQXNCLEVBQUUxSSxRQUFRO1FBQzNFLE9BQU95SSxPQUFPO0lBQ2Y7SUFFQSxNQUNhRSxXQUFXQyxLQUFhLEVBQUVoSSxNQUdyQyxFQUFFO1FBQ0gsTUFBTWtGLE9BQU87WUFDWmpGLElBQUksSUFBSSxDQUFDMUIsU0FBUyxDQUFDZ0QsR0FBRztZQUN0QjBHLE1BQU1qSSxPQUFPaUksSUFBSTtZQUNqQkMsYUFBYWxJLE9BQU9rSSxXQUFXO1lBQy9CekUsU0FBU3VFLE1BQU0vSCxFQUFFO1FBQ2xCO1FBRUEsTUFBTWtJLFVBQVUsTUFBTSxJQUFJLENBQUNsSyxtQkFBbUIsQ0FBQzhELFNBQVMsQ0FBQ21EO1FBRXpELE9BQU9pRDtJQUNSO0lBRUEsTUFDYUMsMEJBQTBCbkQsSUFBa0IsRUFBRUMsSUFBZ0IsRUFBRTtRQUM1RSxJQUFJQSxLQUFLekIsT0FBTyxLQUFLd0IsTUFBTTtZQUMxQixPQUFPO1FBQ1I7UUFFQSxNQUFNRyxlQUFlLE1BQU0sSUFBSSxDQUFDckcsV0FBVyxDQUFDc0csV0FBVyxDQUFDO1lBQUVwRixJQUFJZ0Y7UUFBSztRQUNuRSxJQUFJRyxjQUFjO1lBQ2pCLE9BQU87UUFDUjtRQUVBLE9BQU87SUFDUjtJQUVBLE1BQ2FpRCxXQUFXbkQsSUFBZ0IsRUFBRW9ELE9BQWdCLEVBQUU7UUFDM0QsTUFBTXBGLGNBQWMsQUFBQyxDQUFBLE1BQU0sSUFBSSxDQUFDL0UsNkJBQTZCLENBQUNnRixNQUFNLENBQUM7WUFBRUMsUUFBUThCLEtBQUtqRixFQUFFO1FBQUMsRUFBQyxFQUFHb0QsR0FBRyxDQUFDQyxDQUFBQSxJQUFNLENBQUE7Z0JBQ3BHbEUsUUFBUWtFLEVBQUVsRSxNQUFNO1lBQ2pCLENBQUEsR0FBSW9FLE1BQU0sQ0FBQztZQUNWcEUsUUFBUThGLEtBQUt6QixPQUFPO1FBQ3JCO1FBRUEsVUFBVTtRQUNWLE1BQU1yQixnQkFBZ0IsSUFBSSxDQUFDdkUsV0FBVyxDQUFDd0UsUUFBUTtRQUMvQyxLQUFLLE1BQU0yQixjQUFjZCxZQUFhO1lBQ3JDZCxjQUFjb0MsR0FBRyxDQUFDLENBQUMseUJBQXlCLEVBQUVSLFdBQVc1RSxNQUFNLENBQUMsQ0FBQyxFQUFFOEYsS0FBS2pGLEVBQUUsRUFBRTtZQUM1RW1DLGNBQWNxQyxJQUFJLENBQUMsQ0FBQyxzQkFBc0IsRUFBRVQsV0FBVzVFLE1BQU0sRUFBRSxFQUFFLENBQUMsS0FBSyxFQUFFOEYsS0FBS2pGLEVBQUUsRUFBRTtRQUNuRjtRQUNBLE1BQU1tQyxjQUFjN0UsSUFBSTtRQUV4QixNQUFNLElBQUksQ0FBQ1UsbUJBQW1CLENBQUNzSCxNQUFNLENBQUNMLEtBQUtqRixFQUFFO1FBRTdDLElBQUlxSSxTQUFTO1lBQ1osTUFBTUMscUJBQXFCLE1BQU0sSUFBSSxDQUFDeEosV0FBVyxDQUFDc0csV0FBVyxDQUFDaUQ7WUFFOUQsSUFBSUMsb0JBQW9CO2dCQUN2QixJQUFJLENBQUNySixvQkFBb0IsQ0FBQ3NKLEdBQUcsQ0FBQ0YsU0FBUyxrQkFBa0I7b0JBQ3hEbEYsUUFBUThCLEtBQUtqRixFQUFFO29CQUNmaUYsTUFBTUE7Z0JBQ1A7WUFDRDtRQUNEO0lBQ0Q7SUFFQSxNQUNhdUQsZUFBZWhGLE9BQXFCLEVBQUVMLE1BQXdCLEVBQUU7UUFDNUUsT0FBTyxJQUFJLENBQUNuRixtQkFBbUIsQ0FBQzZHLFNBQVMsQ0FBQztZQUFFN0UsSUFBSW1EO1lBQVFLLFNBQVNBO1FBQVE7SUFDMUU7SUFFQSxNQUNhaUYsYUFBYXRGLE1BQXdCLEVBQUU7UUFDbkQsT0FBTyxJQUFJLENBQUNuRixtQkFBbUIsQ0FBQzBLLE9BQU8sQ0FBQztZQUFFdkksT0FBTztnQkFBRUgsSUFBSW1EO1lBQU87WUFBR3dGLFdBQVc7Z0JBQUM7YUFBUTtRQUFDO0lBQ3ZGO0lBRUEsTUFDYXpELGFBQWFELElBQWdCLEVBQUU5RixNQUFvQixFQUFFO1FBQ2pFLElBQUk4RixLQUFLekIsT0FBTyxLQUFLckUsUUFBUSxPQUFPO1FBQ3BDLE1BQU00RSxhQUFhLE1BQU0sSUFBSSxDQUFDN0YsNkJBQTZCLENBQUMyRyxTQUFTLENBQUM7WUFBRTFCLFFBQVE4QixLQUFLakYsRUFBRTtZQUFFYjtRQUFPO1FBQ2hHLE9BQU80RSxjQUFjO0lBQ3RCO0lBRUEsTUFDYTZFLHFCQUFxQkMsU0FBdUIsRUFBRTFGLE1BQXdCLEVBQUUyRixTQUF1QixFQUFFO1FBQzdHLElBQUlELGNBQWNDLFdBQVc7WUFDNUIsTUFBTSxJQUFJckwsTUFBTTtRQUNqQjtRQUVBLE1BQU13SCxPQUFPLE1BQU0sSUFBSSxDQUFDakgsbUJBQW1CLENBQUN5SCxlQUFlLENBQUM7WUFBRXpGLElBQUltRDtZQUFRSyxTQUFTcUY7UUFBVTtRQUU3RixJQUFJLE1BQU0sSUFBSSxDQUFDM0QsWUFBWSxDQUFDRCxNQUFNNkQsWUFBWTtZQUM3QyxNQUFNLElBQUlyTCxNQUFNO1FBQ2pCO1FBRUEsTUFBTXNMLHFCQUFxQixNQUFNLElBQUksQ0FBQzlLLDZCQUE2QixDQUFDNEcsU0FBUyxDQUFDO1lBQUUxQjtZQUFRaEUsUUFBUTJKO1FBQVU7UUFDMUcsSUFBSUMsb0JBQW9CO1lBQ3ZCLE1BQU0sSUFBSXRMLE1BQU07UUFDakI7UUFFQSxNQUFNdUwsbUJBQW1CLE1BQU0sSUFBSSxDQUFDOUssNkJBQTZCLENBQUMrSyxPQUFPLENBQUM7WUFBRTlGO1FBQU87UUFDbkYsSUFBSTZGLG9CQUFvQmhNLGtCQUFrQjtZQUN6QyxNQUFNLElBQUlTLE1BQU07UUFDakI7UUFFQSxvQkFBb0I7UUFFcEIsTUFBTXlMLGFBQWE7WUFDbEJsSixJQUFJLElBQUksQ0FBQzFCLFNBQVMsQ0FBQ2dELEdBQUc7WUFDdEI2QixRQUFROEIsS0FBS2pGLEVBQUU7WUFDZmIsUUFBUTJKO1FBQ1Q7UUFFQSxNQUFNWixVQUFVLE1BQU0sSUFBSSxDQUFDakssNkJBQTZCLENBQUM2RCxTQUFTLENBQUNvSDtRQUVuRSxJQUFJLENBQUN2SyxtQkFBbUIsQ0FBQ3dLLGtCQUFrQixDQUFDTCxXQUFXLDhCQUE4QjtZQUNwRk0sY0FBY0YsV0FBV2xKLEVBQUU7UUFDNUIsR0FBRzZJO1FBRUgsT0FBT1g7SUFDUjtJQUVBLE1BQ2FtQixxQ0FBcUNsRyxNQUF3QixFQUFFeUMsS0FBYSxFQUFFQyxPQUEyQyxFQUFFQyxPQUEyQyxFQUFFO1FBQ3BMLE1BQU1DLFFBQVEsSUFBSSxDQUFDbEgsWUFBWSxDQUFDbUgsbUJBQW1CLENBQUMsSUFBSSxDQUFDL0gsNkJBQTZCLENBQUNpQyxrQkFBa0IsQ0FBQyxlQUFlMkYsU0FBU0MsU0FDaEl4RixRQUFRLENBQUMsK0JBQStCO1lBQUU2QztRQUFPO1FBRW5ELE1BQU1tRyxjQUFjLE1BQU12RCxNQUFNdEYsSUFBSSxDQUFDbUYsT0FBT2xGLE9BQU87UUFFbkQsT0FBTzRJO0lBQ1I7SUFFQSxNQUNhQyw0QkFBNEIvRixPQUFxQixFQUFFb0MsS0FBYSxFQUFFQyxPQUFpQyxFQUFFQyxPQUFpQyxFQUFFO1FBQ3BKLE1BQU1DLFFBQVEsSUFBSSxDQUFDbEgsWUFBWSxDQUFDbUgsbUJBQW1CLENBQUMsSUFBSSxDQUFDaEksbUJBQW1CLENBQUNrQyxrQkFBa0IsQ0FBQyxTQUFTMkYsU0FBU0MsU0FDaEh4RixRQUFRLENBQUMsMkJBQTJCO1lBQUVrRDtRQUFRO1FBRWhELE1BQU1nRyxRQUFRLE1BQU16RCxNQUFNdEYsSUFBSSxDQUFDbUYsT0FBT2xGLE9BQU87UUFFN0MsT0FBTzhJO0lBQ1I7SUFFQSxNQUNhQyx5Q0FBeUN0SyxNQUFvQixFQUFFeUcsS0FBYSxFQUFFQyxPQUEyQyxFQUFFQyxPQUEyQyxFQUFFO1FBQ3BMLE1BQU1DLFFBQVEsSUFBSSxDQUFDbEgsWUFBWSxDQUFDbUgsbUJBQW1CLENBQUMsSUFBSSxDQUFDL0gsNkJBQTZCLENBQUNpQyxrQkFBa0IsQ0FBQyxlQUFlMkYsU0FBU0MsU0FDaEl4RixRQUFRLENBQUMsK0JBQStCO1lBQUVuQjtRQUFPLEdBQ2pEbUIsUUFBUSxDQUFDO1FBRVgsTUFBTWdKLGNBQWMsTUFBTXZELE1BQU10RixJQUFJLENBQUNtRixPQUFPbEYsT0FBTztRQUVuRCxPQUFPNEk7SUFDUjtJQUVBLE1BQ2FJLFdBQVd2SyxNQUFvQixFQUFFZ0UsTUFBd0IsRUFBRTtRQUN2RSxNQUFNK0YsYUFBYSxNQUFNLElBQUksQ0FBQ2pMLDZCQUE2QixDQUFDd0gsZUFBZSxDQUFDO1lBQUV0QztZQUFRaEU7UUFBTztRQUU3RixNQUFNNkosbUJBQW1CLE1BQU0sSUFBSSxDQUFDOUssNkJBQTZCLENBQUMrSyxPQUFPLENBQUM7WUFBRTlGO1FBQU87UUFDbkYsSUFBSTZGLG9CQUFvQmhNLGtCQUFrQjtZQUN6QyxNQUFNLElBQUlTLE1BQU07UUFDakI7UUFFQSxNQUFNc0csYUFBYTtZQUNsQi9ELElBQUksSUFBSSxDQUFDMUIsU0FBUyxDQUFDZ0QsR0FBRztZQUN0QjZCLFFBQVFBO1lBQ1JoRSxRQUFRQTtRQUNUO1FBRUEsb0JBQW9CO1FBQ3BCLE1BQU0sSUFBSSxDQUFDakIsNkJBQTZCLENBQUM0RCxTQUFTLENBQUNpQztRQUNuRCxNQUFNLElBQUksQ0FBQzlGLDZCQUE2QixDQUFDcUgsTUFBTSxDQUFDNEQsV0FBV2xKLEVBQUU7SUFDOUQ7SUFFQSxNQUNhMkoscUJBQXFCeEssTUFBb0IsRUFBRWdFLE1BQXdCLEVBQUU7UUFDakYsTUFBTStGLGFBQWEsTUFBTSxJQUFJLENBQUNqTCw2QkFBNkIsQ0FBQ3dILGVBQWUsQ0FBQztZQUFFdEM7WUFBUWhFO1FBQU87UUFDN0YsTUFBTSxJQUFJLENBQUNsQiw2QkFBNkIsQ0FBQzJMLE1BQU0sQ0FBQ1YsV0FBV2xKLEVBQUUsRUFBRTtZQUFFNkosU0FBUztRQUFLO0lBQ2hGO0lBRUEsTUFDYUMsVUFBVTNLLE1BQW9CLEVBQUVnRSxNQUF3QixFQUFFO1FBQ3RFLE1BQU1ZLGFBQWEsTUFBTSxJQUFJLENBQUM3Riw2QkFBNkIsQ0FBQ3VILGVBQWUsQ0FBQztZQUFFdEM7WUFBUWhFO1FBQU87UUFDN0YsTUFBTSxJQUFJLENBQUNqQiw2QkFBNkIsQ0FBQ29ILE1BQU0sQ0FBQ3ZCLFdBQVcvRCxFQUFFO1FBRTdELGdEQUFnRDtRQUNoRCxNQUFNbUMsZ0JBQWdCLElBQUksQ0FBQ3ZFLFdBQVcsQ0FBQ3dFLFFBQVE7UUFDL0NELGNBQWNvQyxHQUFHLENBQUMsQ0FBQyx5QkFBeUIsRUFBRXBGLE9BQU8sQ0FBQyxFQUFFZ0UsUUFBUTtRQUNoRWhCLGNBQWNxQyxJQUFJLENBQUMsQ0FBQyxzQkFBc0IsRUFBRXJGLFFBQVEsRUFBRSxDQUFDLEtBQUssRUFBRWdFLFFBQVE7UUFDdEUsTUFBTWhCLGNBQWM3RSxJQUFJO0lBQ3pCO0lBRUEsTUFDYXlNLFNBQVM1SyxNQUFvQixFQUFFZ0UsTUFBd0IsRUFBRTZHLElBQWEsRUFBRTtRQUNwRixNQUFNakcsYUFBYSxNQUFNLElBQUksQ0FBQzdGLDZCQUE2QixDQUFDdUgsZUFBZSxDQUFDO1lBQUV0QztZQUFRaEU7UUFBTztRQUM3RixNQUFNLElBQUksQ0FBQ2pCLDZCQUE2QixDQUFDMEwsTUFBTSxDQUFDN0YsV0FBVy9ELEVBQUUsRUFBRTtZQUFFc0QsU0FBUzBHO1FBQUs7SUFDaEY7SUFFQSxNQUNhQyxXQUFXaEYsSUFBZ0IsRUFBRWxGLE1BR3pDLEVBQXVCO1FBQ3ZCLE9BQU8sSUFBSSxDQUFDL0IsbUJBQW1CLENBQUNrQyxrQkFBa0IsR0FBRzBKLE1BQU0sR0FDekR2SCxHQUFHLENBQUN0QyxRQUNKSSxLQUFLLENBQUMsWUFBWTtZQUFFSCxJQUFJaUYsS0FBS2pGLEVBQUU7UUFBQyxHQUNoQ2tLLFNBQVMsQ0FBQyxLQUNWQyxPQUFPLEdBQ1AvQyxJQUFJLENBQUMsQ0FBQ2dEO1lBQ04sT0FBT0EsU0FBU0MsR0FBRyxDQUFDLEVBQUU7UUFDdkI7SUFDRjtJQUVBLE1BQ2FDLGlDQUFpQ25ILE1BQXdCLEVBQUV5QyxLQUFhLEVBQUVDLE9BQTJDLEVBQUVDLE9BQTJDLEVBQUU7UUFDaEwsTUFBTUMsUUFBUSxJQUFJLENBQUNsSCxZQUFZLENBQUNtSCxtQkFBbUIsQ0FBQyxJQUFJLENBQUM5SCw2QkFBNkIsQ0FBQ2dDLGtCQUFrQixDQUFDLGVBQWUyRixTQUFTQyxTQUNoSXhGLFFBQVEsQ0FBQywrQkFBK0I7WUFBRTZDO1FBQU87UUFFbkQsTUFBTUYsY0FBYyxNQUFNOEMsTUFBTXRGLElBQUksQ0FBQ21GLE9BQU9sRixPQUFPO1FBRW5ELE9BQU91QztJQUNSO0lBRUEsTUFDYXNILGVBQWV2RixJQUFrQixFQUFFZSxLQUFhLEVBQUVILEtBQWEsRUFBRTdGLE1BRzdFLEVBQUU7UUFDRixNQUFNeUssSUFBSSxJQUFJLENBQUMxTSxzQkFBc0IsQ0FBQ29DLGtCQUFrQixDQUFDO1FBRXpELElBQUlILE9BQU9aLE1BQU0sRUFBRTtZQUNsQnFMLEVBQUVsSyxRQUFRLENBQUMsSUFBSXpFLFNBQVN1RSxDQUFBQTtnQkFDdkJBLEdBQ0VELEtBQUssQ0FBQyxJQUFJdEUsU0FBU3VFLENBQUFBO29CQUNuQkEsR0FDRUQsS0FBSyxDQUFDLDhCQUNORyxRQUFRLENBQUM7Z0JBQ1osSUFDQ0UsT0FBTyxDQUFDLElBQUkzRSxTQUFTdUUsQ0FBQUE7b0JBQ3JCQSxHQUNFRCxLQUFLLENBQUMsaUNBQ05HLFFBQVEsQ0FBQztnQkFDWjtZQUNGLElBQ0UyRixZQUFZLENBQUMsUUFBUWpCLE1BQ3JCaUIsWUFBWSxDQUFDLFdBQVdsRyxPQUFPWixNQUFNO1FBQ3hDLE9BQU8sSUFBSVksT0FBT29ELE1BQU0sRUFBRTtZQUN6QnFILEVBQUVySyxLQUFLLENBQUMsOEJBQThCO2dCQUFFZ0QsUUFBUXBELE9BQU9vRCxNQUFNO1lBQUM7UUFDL0QsT0FBTztZQUNOLE1BQU1zSCxtQkFBbUIsSUFBSSxDQUFDdk0sNkJBQTZCLENBQUNnQyxrQkFBa0IsQ0FBQyxjQUM3RXNHLE1BQU0sQ0FBQyxxQkFDUHJHLEtBQUssQ0FBQyw2QkFBNkI7Z0JBQUU2RSxNQUFNQTtZQUFLO1lBRWxELE1BQU0wRixrQkFBa0IsSUFBSSxDQUFDMU0sbUJBQW1CLENBQUNrQyxrQkFBa0IsQ0FBQyxRQUNsRXNHLE1BQU0sQ0FBQyxXQUNQckcsS0FBSyxDQUFDLHdCQUF3QjtnQkFBRTZFO1lBQUs7WUFFdkN3RixFQUFFbEssUUFBUSxDQUFDLElBQUl6RSxTQUFTdUUsQ0FBQUE7Z0JBQ3ZCQSxHQUNFRCxLQUFLLENBQUMsOEJBQ05LLE9BQU8sQ0FBQyw0QkFDUkEsT0FBTyxDQUFDLENBQUMscUJBQXFCLEVBQUVpSyxpQkFBaUI3RCxRQUFRLEdBQUcsQ0FBQyxDQUFDLEVBQzlEcEcsT0FBTyxDQUFDLENBQUMscUJBQXFCLEVBQUVrSyxnQkFBZ0I5RCxRQUFRLEdBQUcsQ0FBQyxDQUFDO1lBQ2hFO1lBRUE0RCxFQUFFM0QsYUFBYSxDQUFDNEQsaUJBQWlCM0QsYUFBYTtZQUM5QzBELEVBQUUzRCxhQUFhLENBQUM2RCxnQkFBZ0I1RCxhQUFhO1FBQzlDO1FBRUEwRCxFQUFFbEssUUFBUSxDQUFDLCtCQUErQjtZQUFFa0ssR0FBRyxDQUFDLENBQUMsRUFBRzdOLGNBQWNvSixNQUFNNEUsV0FBVyxJQUFLLENBQUMsQ0FBQztRQUFDO1FBRTNGSCxFQUFFcEUsaUJBQWlCLENBQUMsZ0JBQWdCO1FBQ3BDb0UsRUFBRXBFLGlCQUFpQixDQUFDLG9CQUFvQjtRQUN4Q29FLEVBQUVwRSxpQkFBaUIsQ0FBQyxrQkFBa0I7UUFDdENvRSxFQUFFcEUsaUJBQWlCLENBQUMsa0JBQWtCO1FBQ3RDb0UsRUFBRXBFLGlCQUFpQixDQUFDLGdCQUFnQjtRQUVwQyxNQUFNRixXQUFXLE1BQU1zRSxFQUFFN0QsT0FBTyxDQUFDLGNBQWMsUUFBUWxHLElBQUksQ0FBQ21GLE9BQU9sRixPQUFPO1FBRTFFLE9BQU93RjtJQUNSO0lBRUEsTUFDYTBFLE1BQU1oRyxTQUE4QixFQUFFekYsTUFBb0IsRUFBRTBMLFNBQWlCLEVBQUU7UUFDM0YsSUFBSUM7UUFFSixNQUFNQyxTQUFTRixVQUFVeE4sS0FBSyxDQUFDSDtRQUUvQixJQUFJNk4sVUFBVSxNQUFNO1lBQ25CRCxXQUFXM04scUJBQXFCME47UUFDakMsT0FBTztZQUNOLE1BQU03QyxPQUFPK0MsTUFBTSxDQUFDLEVBQUU7WUFDdEIsTUFBTUMsUUFBUSxBQUFDLENBQUEsTUFBTSxJQUFJLENBQUNoTSxrQkFBa0IsQ0FBQ2lNLGdCQUFnQixDQUFDQyxLQUFLLEVBQUMsRUFBR3hJLEdBQUcsQ0FBQ3NGO1lBRTNFLElBQUlnRCxTQUFTLE1BQU07Z0JBQ2xCLE1BQU0sSUFBSXZOLE1BQU07WUFDakIsT0FBTztnQkFDTnFOLFdBQVcsQ0FBQyxDQUFDLEVBQUU5QyxLQUFLLENBQUMsQ0FBQztZQUN2QjtRQUNEO1FBRUEsTUFBTTNHLFVBQVUsTUFBTSxJQUFJLENBQUN2RCxzQkFBc0IsQ0FBQzJILGVBQWUsQ0FBQztZQUFFekYsSUFBSTRFO1FBQVU7UUFFbEYsSUFBSXZELFFBQVFoQixVQUFVLEtBQUtsQixRQUFRO1lBQ2xDLE1BQU0sSUFBSTFCLE1BQU07UUFDakI7UUFFQSxJQUFJNEQsUUFBUXVDLFFBQVEsS0FBSyxRQUFRdkMsUUFBUWQsUUFBUSxLQUFLcEIsUUFBUTtZQUM3RCxNQUFNLElBQUkxQixNQUFNO1FBQ2pCO1FBRUEsSUFBSTRELFFBQVE4SixTQUFTLENBQUNoSCxNQUFNLElBQUlsSCwyQkFBMkI7WUFDMUQsTUFBTSxJQUFJUSxNQUFNO1FBQ2pCO1FBRUEsTUFBTXdILE9BQU81RCxRQUFRdUMsUUFBUSxHQUFHLE1BQU0sSUFBSSxDQUFDNUYsbUJBQW1CLENBQUN5SCxlQUFlLENBQUM7WUFBRXpGLElBQUlxQixRQUFRdUMsUUFBUTtRQUFDLEtBQUs7UUFFM0csSUFBSXFCLE1BQU07WUFDVCxJQUFJLENBQUMsTUFBTSxJQUFJLENBQUNDLFlBQVksQ0FBQ0QsTUFBTTlGLFNBQVM7Z0JBQzNDLE1BQU0sSUFBSTFCLE1BQU07WUFDakI7UUFDRDtRQUVBLE1BQU0sSUFBSSxDQUFDSyxzQkFBc0IsQ0FBQ29DLGtCQUFrQixHQUFHMEosTUFBTSxHQUMzRHZILEdBQUcsQ0FBQztZQUNKOEksV0FBVyxJQUFNLENBQUMsMkJBQTJCLEVBQUVoTSxPQUFPLENBQUMsRUFBRTJMLFNBQVMsRUFBRSxDQUFDO1FBQ3RFLEdBQ0MzSyxLQUFLLENBQUMsWUFBWTtZQUFFSCxJQUFJcUIsUUFBUXJCLEVBQUU7UUFBQyxHQUNuQ21LLE9BQU87UUFFVCxJQUFJbEYsTUFBTTtZQUNULElBQUksQ0FBQzFHLGtCQUFrQixDQUFDdUYscUJBQXFCLENBQUNtQixLQUFLakYsRUFBRSxFQUFFLFNBQVM7Z0JBQy9ENEUsV0FBV3ZELFFBQVFyQixFQUFFO2dCQUNyQm9MLE1BQU0sTUFBTSxJQUFJLENBQUNoTixpQkFBaUIsQ0FBQ2lOLElBQUksQ0FBQ2xNO2dCQUN4QzJMO1lBQ0Q7UUFDRCxPQUFPO1lBQ04sSUFBSSxDQUFDdk0sa0JBQWtCLENBQUNnRSxxQkFBcUIsQ0FBQ2xCLFFBQVFoQixVQUFVLEVBQUVnQixRQUFRZCxRQUFRLEVBQUcsU0FBUztnQkFDN0ZxRSxXQUFXdkQsUUFBUXJCLEVBQUU7Z0JBQ3JCOEs7WUFDRDtZQUNBLElBQUksQ0FBQ3ZNLGtCQUFrQixDQUFDZ0UscUJBQXFCLENBQUNsQixRQUFRZCxRQUFRLEVBQUdjLFFBQVFoQixVQUFVLEVBQUUsU0FBUztnQkFDN0Z1RSxXQUFXdkQsUUFBUXJCLEVBQUU7Z0JBQ3JCOEs7WUFDRDtRQUNEO0lBQ0Q7SUFFQSxNQUNhUSxRQUFRMUcsU0FBOEIsRUFBRXpGLE1BQW9CLEVBQUUwTCxTQUFpQixFQUFFO1FBQzdGLElBQUlDO1FBRUosTUFBTUMsU0FBU0YsVUFBVXhOLEtBQUssQ0FBQ0g7UUFFL0IsSUFBSTZOLFVBQVUsTUFBTTtZQUNuQkQsV0FBVzNOLHFCQUFxQjBOO1FBQ2pDLE9BQU87WUFDTixNQUFNN0MsT0FBTytDLE1BQU0sQ0FBQyxFQUFFO1lBQ3RCRCxXQUFXLENBQUMsQ0FBQyxFQUFFOUMsS0FBSyxDQUFDLENBQUM7UUFDdkI7UUFFQSwrQ0FBK0M7UUFFL0MsTUFBTTNHLFVBQVUsTUFBTSxJQUFJLENBQUN2RCxzQkFBc0IsQ0FBQzJILGVBQWUsQ0FBQztZQUFFekYsSUFBSTRFO1FBQVU7UUFFbEYsTUFBTUssT0FBTzVELFFBQVF1QyxRQUFRLEdBQUcsTUFBTSxJQUFJLENBQUM1RixtQkFBbUIsQ0FBQ3lILGVBQWUsQ0FBQztZQUFFekYsSUFBSXFCLFFBQVF1QyxRQUFRO1FBQUMsS0FBSztRQUUzRyxNQUFNLElBQUksQ0FBQzlGLHNCQUFzQixDQUFDb0Msa0JBQWtCLEdBQUcwSixNQUFNLEdBQzNEdkgsR0FBRyxDQUFDO1lBQ0o4SSxXQUFXLElBQU0sQ0FBQywyQkFBMkIsRUFBRWhNLE9BQU8sQ0FBQyxFQUFFMkwsU0FBUyxFQUFFLENBQUM7UUFDdEUsR0FDQzNLLEtBQUssQ0FBQyxZQUFZO1lBQUVILElBQUlxQixRQUFRckIsRUFBRTtRQUFDLEdBQ25DbUssT0FBTztRQUVULGdDQUFnQztRQUVoQyxJQUFJbEYsTUFBTTtZQUNULElBQUksQ0FBQzFHLGtCQUFrQixDQUFDdUYscUJBQXFCLENBQUNtQixLQUFLakYsRUFBRSxFQUFFLFdBQVc7Z0JBQ2pFNEUsV0FBV3ZELFFBQVFyQixFQUFFO2dCQUNyQm9MLE1BQU0sTUFBTSxJQUFJLENBQUNoTixpQkFBaUIsQ0FBQ2lOLElBQUksQ0FBQ2xNO2dCQUN4QzJMO1lBQ0Q7UUFDRCxPQUFPO1lBQ04sSUFBSSxDQUFDdk0sa0JBQWtCLENBQUNnRSxxQkFBcUIsQ0FBQ2xCLFFBQVFoQixVQUFVLEVBQUVnQixRQUFRZCxRQUFRLEVBQUcsV0FBVztnQkFDL0ZxRSxXQUFXdkQsUUFBUXJCLEVBQUU7Z0JBQ3JCOEs7WUFDRDtZQUNBLElBQUksQ0FBQ3ZNLGtCQUFrQixDQUFDZ0UscUJBQXFCLENBQUNsQixRQUFRZCxRQUFRLEVBQUdjLFFBQVFoQixVQUFVLEVBQUUsV0FBVztnQkFDL0Z1RSxXQUFXdkQsUUFBUXJCLEVBQUU7Z0JBQ3JCOEs7WUFDRDtRQUNEO0lBQ0Q7SUFFQSxNQUNhUyxpQkFBaUJwTSxNQUFvQixFQUFFeUcsS0FBYSxFQUFFQyxPQUEyQyxFQUFFQyxPQUEyQyxFQUFFO1FBQzVKLE1BQU1DLFFBQVEsSUFBSSxDQUFDbEgsWUFBWSxDQUFDbUgsbUJBQW1CLENBQUMsSUFBSSxDQUFDOUgsNkJBQTZCLENBQUNnQyxrQkFBa0IsQ0FBQyxlQUFlMkYsU0FBU0MsU0FDaEl4RixRQUFRLENBQUMsK0JBQStCO1lBQUVuQjtRQUFPO1FBRW5ELE1BQU04RCxjQUFjLE1BQU04QyxNQUFNdEYsSUFBSSxDQUFDbUYsT0FBT2xGLE9BQU87UUFFbkQsT0FBT3VDO0lBQ1I7QUFDRDs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7MkJBdDRCYXRGOzJCQUdBNk47MkJBR0EzTjsyQkFHQUM7MkJBR0FDOzJCQUdBQzsyQkFHQUM7MkJBR0FDOzJCQUdBQzs7OztxREFwQmdCLHVDQUFBIn0=