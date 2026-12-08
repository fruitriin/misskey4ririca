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
import { In } from "typeorm";
import * as Redis from "ioredis";
import { DI } from "../../di-symbols.js";
import { UserFollowingService } from "../UserFollowingService.js";
import { ReactionService } from "../ReactionService.js";
import { RelayService } from "../RelayService.js";
import { NotePiningService } from "../NotePiningService.js";
import { UserBlockingService } from "../UserBlockingService.js";
import { NoteDeleteService } from "../NoteDeleteService.js";
import { NoteCreateService } from "../NoteCreateService.js";
import { acquireApObjectLock } from "../../misc/distributed-lock.js";
import { concat, toArray, toSingle, unique } from "../../misc/prelude/array.js";
import { IdService } from "../IdService.js";
import { StatusError } from "../../misc/status-error.js";
import { UtilityService } from "../UtilityService.js";
import { NoteEntityService } from "../entities/NoteEntityService.js";
import { UserEntityService } from "../entities/UserEntityService.js";
import { QueueService } from "../QueueService.js";
import { bindThis } from "../../decorators.js";
import { GlobalEventService } from "../GlobalEventService.js";
import { AbuseReportService } from "../AbuseReportService.js";
import { IdentifiableError } from "../../misc/identifiable-error.js";
import { getApHrefNullable, getApId, getApIds, getApType, isAccept, isActor, isAdd, isAnnounce, isBlock, isCollection, isCollectionOrOrderedCollection, isCreate, isDelete, isFlag, isFollow, isLike, isMove, isPost, isReject, isRemove, isTombstone, isUndo, isUpdate, validActor, validPost } from "./type.js";
import { ApNoteService } from "./models/ApNoteService.js";
import { ApLoggerService } from "./ApLoggerService.js";
import { ApDbResolverService } from "./ApDbResolverService.js";
import { ApResolverService } from "./ApResolverService.js";
import { ApAudienceService } from "./ApAudienceService.js";
import { ApPersonService } from "./models/ApPersonService.js";
import { ApQuestionService } from "./models/ApQuestionService.js";
export class ApInboxService {
    config;
    redisClient;
    usersRepository;
    notesRepository;
    followingsRepository;
    followRequestsRepository;
    userEntityService;
    noteEntityService;
    utilityService;
    idService;
    abuseReportService;
    userFollowingService;
    apAudienceService;
    reactionService;
    relayService;
    notePiningService;
    userBlockingService;
    noteCreateService;
    noteDeleteService;
    apResolverService;
    apDbResolverService;
    apLoggerService;
    apNoteService;
    apPersonService;
    apQuestionService;
    queueService;
    globalEventService;
    logger;
    constructor(config, redisClient, usersRepository, notesRepository, followingsRepository, followRequestsRepository, userEntityService, noteEntityService, utilityService, idService, abuseReportService, userFollowingService, apAudienceService, reactionService, relayService, notePiningService, userBlockingService, noteCreateService, noteDeleteService, apResolverService, apDbResolverService, apLoggerService, apNoteService, apPersonService, apQuestionService, queueService, globalEventService){
        this.config = config;
        this.redisClient = redisClient;
        this.usersRepository = usersRepository;
        this.notesRepository = notesRepository;
        this.followingsRepository = followingsRepository;
        this.followRequestsRepository = followRequestsRepository;
        this.userEntityService = userEntityService;
        this.noteEntityService = noteEntityService;
        this.utilityService = utilityService;
        this.idService = idService;
        this.abuseReportService = abuseReportService;
        this.userFollowingService = userFollowingService;
        this.apAudienceService = apAudienceService;
        this.reactionService = reactionService;
        this.relayService = relayService;
        this.notePiningService = notePiningService;
        this.userBlockingService = userBlockingService;
        this.noteCreateService = noteCreateService;
        this.noteDeleteService = noteDeleteService;
        this.apResolverService = apResolverService;
        this.apDbResolverService = apDbResolverService;
        this.apLoggerService = apLoggerService;
        this.apNoteService = apNoteService;
        this.apPersonService = apPersonService;
        this.apQuestionService = apQuestionService;
        this.queueService = queueService;
        this.globalEventService = globalEventService;
        this.logger = this.apLoggerService.logger;
    }
    async performActivity(actor, activity, resolver) {
        let result = undefined;
        if (isCollectionOrOrderedCollection(activity)) {
            const results = [];
            // eslint-disable-next-line no-param-reassign
            resolver ??= await this.apResolverService.createResolver();
            const items = toArray(isCollection(activity) ? activity.items : activity.orderedItems);
            if (items.length >= resolver.getRecursionLimit()) {
                throw new Error(`skipping activity: collection would surpass recursion limit: ${this.utilityService.extractDbHost(actor.uri)}`);
            }
            for (const item of items){
                const act = await resolver.resolve(item);
                if (act.id == null || this.utilityService.extractDbHost(act.id) !== this.utilityService.extractDbHost(actor.uri)) {
                    this.logger.debug('skipping activity: activity id is null or mismatching');
                    continue;
                }
                try {
                    results.push([
                        getApId(item),
                        await this.performOneActivity(actor, act, resolver)
                    ]);
                } catch (err) {
                    if (err instanceof Error || typeof err === 'string') {
                        this.logger.error(err);
                    } else {
                        throw err;
                    }
                }
            }
            const hasReason = results.some(([, reason])=>reason != null && !reason.startsWith('ok'));
            if (hasReason) {
                result = results.map(([id, reason])=>`${id}: ${reason}`).join('\n');
            }
        } else {
            result = await this.performOneActivity(actor, activity, resolver);
        }
        // ついでにリモートユーザーの情報が古かったら更新しておく
        if (actor.uri) {
            if (actor.lastFetchedAt == null || Date.now() - actor.lastFetchedAt.getTime() > 1000 * 60 * 60 * 24) {
                setImmediate(()=>{
                    // 同一ユーザーの情報を再度処理するので、使用済みのresolverを再利用してはいけない
                    this.apPersonService.updatePerson(actor.uri);
                });
            }
        }
        return result;
    }
    async performOneActivity(actor, activity, resolver) {
        if (actor.isSuspended) return;
        if (isCreate(activity)) {
            return await this.create(actor, activity, resolver);
        } else if (isDelete(activity)) {
            return await this.delete(actor, activity);
        } else if (isUpdate(activity)) {
            return await this.update(actor, activity, resolver);
        } else if (isFollow(activity)) {
            return await this.follow(actor, activity);
        } else if (isAccept(activity)) {
            return await this.accept(actor, activity, resolver);
        } else if (isReject(activity)) {
            return await this.reject(actor, activity, resolver);
        } else if (isAdd(activity)) {
            return await this.add(actor, activity, resolver);
        } else if (isRemove(activity)) {
            return await this.remove(actor, activity, resolver);
        } else if (isAnnounce(activity)) {
            return await this.announce(actor, activity, resolver);
        } else if (isLike(activity)) {
            return await this.like(actor, activity);
        } else if (isUndo(activity)) {
            return await this.undo(actor, activity, resolver);
        } else if (isBlock(activity)) {
            return await this.block(actor, activity);
        } else if (isFlag(activity)) {
            return await this.flag(actor, activity);
        } else if (isMove(activity)) {
            return await this.move(actor, activity, resolver);
        } else {
            return `unrecognized activity type: ${activity.type}`;
        }
    }
    async follow(actor, activity) {
        const followee = await this.apDbResolverService.getUserFromApId(activity.object);
        if (followee == null) {
            return 'skip: followee not found';
        }
        if (followee.host != null) {
            return 'skip: フォローしようとしているユーザーはローカルユーザーではありません';
        }
        // don't queue because the sender may attempt again when timeout
        await this.userFollowingService.follow(actor, followee, {
            requestId: activity.id
        });
        return 'ok';
    }
    async like(actor, activity) {
        const targetUri = getApId(activity.object);
        const note = await this.apNoteService.fetchNote(targetUri);
        if (!note) return `skip: target note not found ${targetUri}`;
        await this.apNoteService.extractEmojis(activity.tag ?? [], actor.host).catch(()=>null);
        try {
            await this.reactionService.create(actor, note, activity._misskey_reaction ?? activity.content ?? activity.name);
            return 'ok';
        } catch (err) {
            if (err instanceof IdentifiableError && err.id === '51c42bb4-931a-456b-bff7-e5a8a70dd298') {
                return 'skip: already reacted';
            } else {
                throw err;
            }
        }
    }
    async accept(actor, activity, resolver) {
        const uri = activity.id ?? activity;
        this.logger.info(`Accept: ${uri}`);
        // eslint-disable-next-line no-param-reassign
        resolver ??= await this.apResolverService.createResolver();
        const object = await resolver.resolve(activity.object).catch((err)=>{
            this.logger.error(`Resolution failed: ${err}`);
            throw err;
        });
        if (isFollow(object)) return await this.acceptFollow(actor, object);
        return `skip: Unknown Accept type: ${getApType(object)}`;
    }
    async acceptFollow(actor, activity) {
        // ※ activityはこっちから投げたフォローリクエストなので、activity.actorは存在するローカルユーザーである必要がある
        const follower = await this.apDbResolverService.getUserFromApId(activity.actor);
        if (follower == null) {
            return 'skip: follower not found';
        }
        if (follower.host != null) {
            return 'skip: follower is not a local user';
        }
        // relay
        const match = activity.id?.match(/follow-relay\/(\w+)/);
        if (match) {
            return await this.relayService.relayAccepted(match[1]);
        }
        await this.userFollowingService.acceptFollowRequest(actor, follower);
        return 'ok';
    }
    async add(actor, activity, resolver) {
        if (actor.uri !== activity.actor) {
            return 'invalid actor';
        }
        if (activity.target == null) {
            return 'target is null';
        }
        if (activity.target === actor.featured) {
            const note = await this.apNoteService.resolveNote(activity.object, {
                resolver
            });
            if (note == null) return 'note not found';
            await this.notePiningService.addPinned(actor, note.id);
            return;
        }
        return `unknown target: ${activity.target}`;
    }
    async announce(actor, activity, resolver) {
        const uri = getApId(activity);
        this.logger.info(`Announce: ${uri}`);
        // eslint-disable-next-line no-param-reassign
        resolver ??= await this.apResolverService.createResolver();
        if (!activity.object) return 'skip: activity has no object property';
        const targetUri = getApId(activity.object);
        if (targetUri.startsWith('bear:')) return 'skip: bearcaps url not supported.';
        const target = await resolver.resolve(activity.object).catch((e)=>{
            this.logger.error(`Resolution failed: ${e}`);
            throw e;
        });
        if (isPost(target)) return await this.announceNote(actor, activity, target);
        return `skip: unknown object type ${getApType(target)}`;
    }
    async announceNote(actor, activity, target, resolver) {
        const uri = getApId(activity);
        if (actor.isSuspended) {
            return;
        }
        // アナウンス先が許可されているかチェック
        if (!this.utilityService.isFederationAllowedUri(uri)) return;
        const unlock = await acquireApObjectLock(this.redisClient, uri);
        try {
            // 既に同じURIを持つものが登録されていないかチェック
            const exist = await this.apNoteService.fetchNote(uri);
            if (exist) {
                return;
            }
            // Announce対象をresolve
            let renote;
            try {
                renote = await this.apNoteService.resolveNote(target, {
                    resolver
                });
                if (renote == null) return 'announce target is null';
            } catch (err) {
                // 対象が4xxならスキップ
                if (err instanceof StatusError) {
                    if (!err.isRetryable) {
                        return `Ignored announce target ${target.id} - ${err.statusCode}`;
                    }
                    return `Error in announce target ${target.id} - ${err.statusCode}`;
                }
                throw err;
            }
            if (!await this.noteEntityService.isVisibleForMe(renote, actor.id)) {
                return 'skip: invalid actor for this activity';
            }
            this.logger.info(`Creating the (Re)Note: ${uri}`);
            const activityAudience = await this.apAudienceService.parseAudience(actor, activity.to, activity.cc, resolver);
            const createdAt = activity.published ? new Date(activity.published) : null;
            if (createdAt && createdAt < this.idService.parse(renote.id).date) {
                return 'skip: malformed createdAt';
            }
            await this.noteCreateService.create(actor, {
                createdAt,
                renote,
                visibility: activityAudience.visibility,
                visibleUsers: activityAudience.visibleUsers,
                uri
            });
        } finally{
            unlock();
        }
    }
    async block(actor, activity) {
        // ※ activity.objectにブロック対象があり、それは存在するローカルユーザーのはず
        const blockee = await this.apDbResolverService.getUserFromApId(activity.object);
        if (blockee == null) {
            return 'skip: blockee not found';
        }
        if (blockee.host != null) {
            return 'skip: ブロックしようとしているユーザーはローカルユーザーではありません';
        }
        await this.userBlockingService.block(await this.usersRepository.findOneByOrFail({
            id: actor.id
        }), await this.usersRepository.findOneByOrFail({
            id: blockee.id
        }));
        return 'ok';
    }
    async create(actor, activity, resolver) {
        const uri = getApId(activity);
        this.logger.info(`Create: ${uri}`);
        if (!activity.object) return 'skip: activity has no object property';
        const targetUri = getApId(activity.object);
        if (targetUri.startsWith('bear:')) return 'skip: bearcaps url not supported.';
        // copy audiences between activity <=> object.
        if (typeof activity.object === 'object') {
            const to = unique(concat([
                toArray(activity.to),
                toArray(activity.object.to)
            ]));
            const cc = unique(concat([
                toArray(activity.cc),
                toArray(activity.object.cc)
            ]));
            activity.to = to;
            activity.cc = cc;
            activity.object.to = to;
            activity.object.cc = cc;
        }
        // If there is no attributedTo, use Activity actor.
        if (typeof activity.object === 'object' && !activity.object.attributedTo) {
            activity.object.attributedTo = activity.actor;
        }
        // eslint-disable-next-line no-param-reassign
        resolver ??= await this.apResolverService.createResolver();
        const object = await resolver.resolve(activity.object).catch((e)=>{
            this.logger.error(`Resolution failed: ${e}`);
            throw e;
        });
        if (isPost(object)) {
            await this.createNote(resolver, actor, object, false, activity);
        } else {
            return `Unknown type: ${getApType(object)}`;
        }
    }
    async createNote(resolver, actor, note, silent = false, activity) {
        const uri = getApId(note);
        if (typeof note === 'object') {
            if (actor.uri !== note.attributedTo) {
                return 'skip: actor.uri !== note.attributedTo';
            }
            if (typeof note.id === 'string') {
                if (this.utilityService.extractDbHost(actor.uri) !== this.utilityService.extractDbHost(note.id)) {
                    return 'skip: host in actor.uri !== note.id';
                }
            } else {
                return 'skip: note.id is not a string';
            }
        }
        const unlock = await acquireApObjectLock(this.redisClient, uri);
        try {
            const exist = await this.apNoteService.fetchNote(note);
            if (exist) return 'skip: note exists';
            await this.apNoteService.createNote(note, actor, resolver, silent);
            return 'ok';
        } catch (err) {
            if (err instanceof StatusError && !err.isRetryable) {
                return `skip ${err.statusCode}`;
            } else {
                throw err;
            }
        } finally{
            unlock();
        }
    }
    async delete(actor, activity) {
        if (actor.uri !== activity.actor) {
            return 'invalid actor';
        }
        // 削除対象objectのtype
        let formerType;
        if (typeof activity.object === 'string') {
            // typeが不明だけど、どうせ消えてるのでremote resolveしない
            formerType = undefined;
        } else {
            const object = activity.object;
            if (isTombstone(object)) {
                formerType = toSingle(object.formerType);
            } else {
                formerType = toSingle(object.type);
            }
        }
        const uri = getApId(activity.object);
        // type不明でもactorとobjectが同じならばそれはPersonに違いない
        if (!formerType && actor.uri === uri) {
            formerType = 'Person';
        }
        // それでもなかったらおそらくNote
        if (!formerType) {
            formerType = 'Note';
        }
        if (validPost.includes(formerType)) {
            return await this.deleteNote(actor, uri);
        } else if (validActor.includes(formerType)) {
            return await this.deleteActor(actor, uri);
        } else {
            return `Unknown type ${formerType}`;
        }
    }
    async deleteActor(actor, uri) {
        this.logger.info(`Deleting the Actor: ${uri}`);
        if (actor.uri !== uri) {
            return `skip: delete actor ${actor.uri} !== ${uri}`;
        }
        if (!(await this.usersRepository.update({
            id: actor.id,
            isDeleted: false
        }, {
            isDeleted: true
        })).affected) {
            return 'skip: already deleted or actor not found';
        }
        const job = await this.queueService.createDeleteAccountJob(actor);
        this.globalEventService.publishInternalEvent('remoteUserUpdated', {
            id: actor.id
        });
        return `ok: queued ${job.name} ${job.id}`;
    }
    async deleteNote(actor, uri) {
        this.logger.info(`Deleting the Note: ${uri}`);
        const unlock = await acquireApObjectLock(this.redisClient, uri);
        try {
            const note = await this.apDbResolverService.getNoteFromApId(uri);
            if (note == null) {
                return 'message not found';
            }
            if (note.userId !== actor.id) {
                return '投稿を削除しようとしているユーザーは投稿の作成者ではありません';
            }
            await this.noteDeleteService.delete(actor, note);
            return 'ok: note deleted';
        } finally{
            unlock();
        }
    }
    async flag(actor, activity) {
        // objectは `(User|Note) | (User|Note)[]` だけど、全パターンDBスキーマと対応させられないので
        // 対象ユーザーは一番最初のユーザー として あとはコメントとして格納する
        const uris = getApIds(activity.object);
        const userIds = uris.filter((uri)=>uri.startsWith(this.config.url + '/users/')).map((uri)=>uri.split('/').at(-1)).filter((x)=>x != null);
        const users = await this.usersRepository.findBy({
            id: In(userIds)
        });
        if (users.length < 1) return 'skip';
        await this.abuseReportService.report([
            {
                targetUserId: users[0].id,
                targetUserHost: users[0].host,
                reporterId: actor.id,
                reporterHost: actor.host,
                comment: `${activity.content}\n${JSON.stringify(uris, null, 2)}`
            }
        ]);
        return 'ok';
    }
    async reject(actor, activity, resolver) {
        const uri = activity.id ?? activity;
        this.logger.info(`Reject: ${uri}`);
        // eslint-disable-next-line no-param-reassign
        resolver ??= await this.apResolverService.createResolver();
        const object = await resolver.resolve(activity.object).catch((e)=>{
            this.logger.error(`Resolution failed: ${e}`);
            throw e;
        });
        if (isFollow(object)) return await this.rejectFollow(actor, object);
        return `skip: Unknown Reject type: ${getApType(object)}`;
    }
    async rejectFollow(actor, activity) {
        // ※ activityはこっちから投げたフォローリクエストなので、activity.actorは存在するローカルユーザーである必要がある
        const follower = await this.apDbResolverService.getUserFromApId(activity.actor);
        if (follower == null) {
            return 'skip: follower not found';
        }
        if (!this.userEntityService.isLocalUser(follower)) {
            return 'skip: follower is not a local user';
        }
        // relay
        const match = activity.id?.match(/follow-relay\/(\w+)/);
        if (match) {
            return await this.relayService.relayRejected(match[1]);
        }
        await this.userFollowingService.remoteReject(actor, follower);
        return 'ok';
    }
    async remove(actor, activity, resolver) {
        if (actor.uri !== activity.actor) {
            return 'invalid actor';
        }
        if (activity.target == null) {
            return 'target is null';
        }
        if (activity.target === actor.featured) {
            const note = await this.apNoteService.resolveNote(activity.object, {
                resolver
            });
            if (note == null) return 'note not found';
            await this.notePiningService.removePinned(actor, note.id);
            return;
        }
        return `unknown target: ${activity.target}`;
    }
    async undo(actor, activity, resolver) {
        if (actor.uri !== activity.actor) {
            return 'invalid actor';
        }
        const uri = activity.id ?? activity;
        this.logger.info(`Undo: ${uri}`);
        // eslint-disable-next-line no-param-reassign
        resolver ??= await this.apResolverService.createResolver();
        const object = await resolver.resolve(activity.object).catch((e)=>{
            this.logger.error(`Resolution failed: ${e}`);
            throw e;
        });
        // don't queue because the sender may attempt again when timeout
        if (isFollow(object)) return await this.undoFollow(actor, object);
        if (isBlock(object)) return await this.undoBlock(actor, object);
        if (isLike(object)) return await this.undoLike(actor, object);
        if (isAnnounce(object)) return await this.undoAnnounce(actor, object);
        if (isAccept(object)) return await this.undoAccept(actor, object);
        return `skip: unknown object type ${getApType(object)}`;
    }
    async undoAccept(actor, activity) {
        const follower = await this.apDbResolverService.getUserFromApId(activity.object);
        if (follower == null) {
            return 'skip: follower not found';
        }
        const isFollowing = await this.followingsRepository.exists({
            where: {
                followerId: follower.id,
                followeeId: actor.id
            }
        });
        if (isFollowing) {
            await this.userFollowingService.unfollow(follower, actor);
            return 'ok: unfollowed';
        }
        return 'skip: フォローされていない';
    }
    async undoAnnounce(actor, activity) {
        const uri = getApId(activity);
        const note = await this.notesRepository.findOneBy({
            uri,
            userId: actor.id
        });
        if (!note) return 'skip: no such Announce';
        await this.noteDeleteService.delete(actor, note);
        return 'ok: deleted';
    }
    async undoBlock(actor, activity) {
        const blockee = await this.apDbResolverService.getUserFromApId(activity.object);
        if (blockee == null) {
            return 'skip: blockee not found';
        }
        if (blockee.host != null) {
            return 'skip: ブロック解除しようとしているユーザーはローカルユーザーではありません';
        }
        await this.userBlockingService.unblock(await this.usersRepository.findOneByOrFail({
            id: actor.id
        }), blockee);
        return 'ok';
    }
    async undoFollow(actor, activity) {
        const followee = await this.apDbResolverService.getUserFromApId(activity.object);
        if (followee == null) {
            return 'skip: followee not found';
        }
        if (followee.host != null) {
            return 'skip: フォロー解除しようとしているユーザーはローカルユーザーではありません';
        }
        const requestExist = await this.followRequestsRepository.exists({
            where: {
                followerId: actor.id,
                followeeId: followee.id
            }
        });
        const isFollowing = await this.followingsRepository.exists({
            where: {
                followerId: actor.id,
                followeeId: followee.id
            }
        });
        if (requestExist) {
            await this.userFollowingService.cancelFollowRequest(followee, actor);
            return 'ok: follow request canceled';
        }
        if (isFollowing) {
            await this.userFollowingService.unfollow(actor, followee);
            return 'ok: unfollowed';
        }
        return 'skip: リクエストもフォローもされていない';
    }
    async undoLike(actor, activity) {
        const targetUri = getApId(activity.object);
        const note = await this.apNoteService.fetchNote(targetUri);
        if (!note) return `skip: target note not found ${targetUri}`;
        await this.reactionService.delete(actor, note).catch((e)=>{
            if (e.id === '60527ec9-b4cb-4a88-a6bd-32d3ad26817d') return;
            throw e;
        });
        return 'ok';
    }
    async update(actor, activity, resolver) {
        if (actor.uri !== activity.actor) {
            return 'skip: invalid actor';
        }
        this.logger.debug('Update');
        // eslint-disable-next-line no-param-reassign
        resolver ??= await this.apResolverService.createResolver();
        const object = await resolver.resolve(activity.object).catch((e)=>{
            this.logger.error(`Resolution failed: ${e}`);
            throw e;
        });
        if (isActor(object)) {
            await this.apPersonService.updatePerson(actor.uri, resolver, object);
            return 'ok: Person updated';
        } else if (getApType(object) === 'Question') {
            await this.apQuestionService.updateQuestion(object, actor, resolver).catch((err)=>console.error(err));
            return 'ok: Question updated';
        } else {
            return `skip: Unknown type: ${getApType(object)}`;
        }
    }
    async move(actor, activity, resolver) {
        // fetch the new and old accounts
        const targetUri = getApHrefNullable(activity.target);
        if (!targetUri) return 'skip: invalid activity target';
        return await this.apPersonService.updatePerson(actor.uri, resolver) ?? 'skip: nothing to do';
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiRemoteUser === "undefined" ? Object : MiRemoteUser,
        typeof IObject === "undefined" ? Object : IObject,
        typeof Resolver === "undefined" ? Object : Resolver
    ]),
    _ts_metadata("design:returntype", Promise)
], ApInboxService.prototype, "performActivity", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiRemoteUser === "undefined" ? Object : MiRemoteUser,
        typeof IObject === "undefined" ? Object : IObject,
        typeof Resolver === "undefined" ? Object : Resolver
    ]),
    _ts_metadata("design:returntype", Promise)
], ApInboxService.prototype, "performOneActivity", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiRemoteUser === "undefined" ? Object : MiRemoteUser,
        typeof IFollow === "undefined" ? Object : IFollow
    ]),
    _ts_metadata("design:returntype", Promise)
], ApInboxService.prototype, "follow", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiRemoteUser === "undefined" ? Object : MiRemoteUser,
        typeof ILike === "undefined" ? Object : ILike
    ]),
    _ts_metadata("design:returntype", Promise)
], ApInboxService.prototype, "like", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiRemoteUser === "undefined" ? Object : MiRemoteUser,
        typeof IAccept === "undefined" ? Object : IAccept,
        typeof Resolver === "undefined" ? Object : Resolver
    ]),
    _ts_metadata("design:returntype", Promise)
], ApInboxService.prototype, "accept", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiRemoteUser === "undefined" ? Object : MiRemoteUser,
        typeof IFollow === "undefined" ? Object : IFollow
    ]),
    _ts_metadata("design:returntype", Promise)
], ApInboxService.prototype, "acceptFollow", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiRemoteUser === "undefined" ? Object : MiRemoteUser,
        typeof IAdd === "undefined" ? Object : IAdd,
        typeof Resolver === "undefined" ? Object : Resolver
    ]),
    _ts_metadata("design:returntype", Promise)
], ApInboxService.prototype, "add", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiRemoteUser === "undefined" ? Object : MiRemoteUser,
        typeof IAnnounce === "undefined" ? Object : IAnnounce,
        typeof Resolver === "undefined" ? Object : Resolver
    ]),
    _ts_metadata("design:returntype", Promise)
], ApInboxService.prototype, "announce", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiRemoteUser === "undefined" ? Object : MiRemoteUser,
        typeof IAnnounce === "undefined" ? Object : IAnnounce,
        typeof IPost === "undefined" ? Object : IPost,
        typeof Resolver === "undefined" ? Object : Resolver
    ]),
    _ts_metadata("design:returntype", Promise)
], ApInboxService.prototype, "announceNote", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiRemoteUser === "undefined" ? Object : MiRemoteUser,
        typeof IBlock === "undefined" ? Object : IBlock
    ]),
    _ts_metadata("design:returntype", Promise)
], ApInboxService.prototype, "block", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiRemoteUser === "undefined" ? Object : MiRemoteUser,
        typeof ICreate === "undefined" ? Object : ICreate,
        typeof Resolver === "undefined" ? Object : Resolver
    ]),
    _ts_metadata("design:returntype", Promise)
], ApInboxService.prototype, "create", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof Resolver === "undefined" ? Object : Resolver,
        typeof MiRemoteUser === "undefined" ? Object : MiRemoteUser,
        typeof IObject === "undefined" ? Object : IObject,
        void 0,
        typeof ICreate === "undefined" ? Object : ICreate
    ]),
    _ts_metadata("design:returntype", Promise)
], ApInboxService.prototype, "createNote", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiRemoteUser === "undefined" ? Object : MiRemoteUser,
        typeof IDelete === "undefined" ? Object : IDelete
    ]),
    _ts_metadata("design:returntype", Promise)
], ApInboxService.prototype, "delete", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiRemoteUser === "undefined" ? Object : MiRemoteUser,
        String
    ]),
    _ts_metadata("design:returntype", Promise)
], ApInboxService.prototype, "deleteActor", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiRemoteUser === "undefined" ? Object : MiRemoteUser,
        String
    ]),
    _ts_metadata("design:returntype", Promise)
], ApInboxService.prototype, "deleteNote", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiRemoteUser === "undefined" ? Object : MiRemoteUser,
        typeof IFlag === "undefined" ? Object : IFlag
    ]),
    _ts_metadata("design:returntype", Promise)
], ApInboxService.prototype, "flag", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiRemoteUser === "undefined" ? Object : MiRemoteUser,
        typeof IReject === "undefined" ? Object : IReject,
        typeof Resolver === "undefined" ? Object : Resolver
    ]),
    _ts_metadata("design:returntype", Promise)
], ApInboxService.prototype, "reject", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiRemoteUser === "undefined" ? Object : MiRemoteUser,
        typeof IFollow === "undefined" ? Object : IFollow
    ]),
    _ts_metadata("design:returntype", Promise)
], ApInboxService.prototype, "rejectFollow", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiRemoteUser === "undefined" ? Object : MiRemoteUser,
        typeof IRemove === "undefined" ? Object : IRemove,
        typeof Resolver === "undefined" ? Object : Resolver
    ]),
    _ts_metadata("design:returntype", Promise)
], ApInboxService.prototype, "remove", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiRemoteUser === "undefined" ? Object : MiRemoteUser,
        typeof IUndo === "undefined" ? Object : IUndo,
        typeof Resolver === "undefined" ? Object : Resolver
    ]),
    _ts_metadata("design:returntype", Promise)
], ApInboxService.prototype, "undo", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiRemoteUser === "undefined" ? Object : MiRemoteUser,
        typeof IAccept === "undefined" ? Object : IAccept
    ]),
    _ts_metadata("design:returntype", Promise)
], ApInboxService.prototype, "undoAccept", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiRemoteUser === "undefined" ? Object : MiRemoteUser,
        typeof IAnnounce === "undefined" ? Object : IAnnounce
    ]),
    _ts_metadata("design:returntype", Promise)
], ApInboxService.prototype, "undoAnnounce", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiRemoteUser === "undefined" ? Object : MiRemoteUser,
        typeof IBlock === "undefined" ? Object : IBlock
    ]),
    _ts_metadata("design:returntype", Promise)
], ApInboxService.prototype, "undoBlock", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiRemoteUser === "undefined" ? Object : MiRemoteUser,
        typeof IFollow === "undefined" ? Object : IFollow
    ]),
    _ts_metadata("design:returntype", Promise)
], ApInboxService.prototype, "undoFollow", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiRemoteUser === "undefined" ? Object : MiRemoteUser,
        typeof ILike === "undefined" ? Object : ILike
    ]),
    _ts_metadata("design:returntype", Promise)
], ApInboxService.prototype, "undoLike", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiRemoteUser === "undefined" ? Object : MiRemoteUser,
        typeof IUpdate === "undefined" ? Object : IUpdate,
        typeof Resolver === "undefined" ? Object : Resolver
    ]),
    _ts_metadata("design:returntype", Promise)
], ApInboxService.prototype, "update", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiRemoteUser === "undefined" ? Object : MiRemoteUser,
        typeof IMove === "undefined" ? Object : IMove,
        typeof Resolver === "undefined" ? Object : Resolver
    ]),
    _ts_metadata("design:returntype", Promise)
], ApInboxService.prototype, "move", null);
ApInboxService = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.config)),
    _ts_param(1, Inject(DI.redis)),
    _ts_param(2, Inject(DI.usersRepository)),
    _ts_param(3, Inject(DI.notesRepository)),
    _ts_param(4, Inject(DI.followingsRepository)),
    _ts_param(5, Inject(DI.followRequestsRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof Config === "undefined" ? Object : Config,
        typeof Redis === "undefined" || typeof Redis.Redis === "undefined" ? Object : Redis.Redis,
        typeof UsersRepository === "undefined" ? Object : UsersRepository,
        typeof NotesRepository === "undefined" ? Object : NotesRepository,
        typeof FollowingsRepository === "undefined" ? Object : FollowingsRepository,
        typeof FollowRequestsRepository === "undefined" ? Object : FollowRequestsRepository,
        typeof UserEntityService === "undefined" ? Object : UserEntityService,
        typeof NoteEntityService === "undefined" ? Object : NoteEntityService,
        typeof UtilityService === "undefined" ? Object : UtilityService,
        typeof IdService === "undefined" ? Object : IdService,
        typeof AbuseReportService === "undefined" ? Object : AbuseReportService,
        typeof UserFollowingService === "undefined" ? Object : UserFollowingService,
        typeof ApAudienceService === "undefined" ? Object : ApAudienceService,
        typeof ReactionService === "undefined" ? Object : ReactionService,
        typeof RelayService === "undefined" ? Object : RelayService,
        typeof NotePiningService === "undefined" ? Object : NotePiningService,
        typeof UserBlockingService === "undefined" ? Object : UserBlockingService,
        typeof NoteCreateService === "undefined" ? Object : NoteCreateService,
        typeof NoteDeleteService === "undefined" ? Object : NoteDeleteService,
        typeof ApResolverService === "undefined" ? Object : ApResolverService,
        typeof ApDbResolverService === "undefined" ? Object : ApDbResolverService,
        typeof ApLoggerService === "undefined" ? Object : ApLoggerService,
        typeof ApNoteService === "undefined" ? Object : ApNoteService,
        typeof ApPersonService === "undefined" ? Object : ApPersonService,
        typeof ApQuestionService === "undefined" ? Object : ApQuestionService,
        typeof QueueService === "undefined" ? Object : QueueService,
        typeof GlobalEventService === "undefined" ? Object : GlobalEventService
    ])
], ApInboxService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uL3NyYy9jb3JlL2FjdGl2aXR5cHViL0FwSW5ib3hTZXJ2aWNlLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBJbmplY3QsIEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgeyBJbiB9IGZyb20gJ3R5cGVvcm0nO1xuaW1wb3J0ICogYXMgUmVkaXMgZnJvbSAnaW9yZWRpcyc7XG5pbXBvcnQgeyBESSB9IGZyb20gJ0AvZGktc3ltYm9scy5qcyc7XG5pbXBvcnQgdHlwZSB7IENvbmZpZyB9IGZyb20gJ0AvY29uZmlnLmpzJztcbmltcG9ydCB7IFVzZXJGb2xsb3dpbmdTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL1VzZXJGb2xsb3dpbmdTZXJ2aWNlLmpzJztcbmltcG9ydCB7IFJlYWN0aW9uU2VydmljZSB9IGZyb20gJ0AvY29yZS9SZWFjdGlvblNlcnZpY2UuanMnO1xuaW1wb3J0IHsgUmVsYXlTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL1JlbGF5U2VydmljZS5qcyc7XG5pbXBvcnQgeyBOb3RlUGluaW5nU2VydmljZSB9IGZyb20gJ0AvY29yZS9Ob3RlUGluaW5nU2VydmljZS5qcyc7XG5pbXBvcnQgeyBVc2VyQmxvY2tpbmdTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL1VzZXJCbG9ja2luZ1NlcnZpY2UuanMnO1xuaW1wb3J0IHsgTm90ZURlbGV0ZVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvTm90ZURlbGV0ZVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgTm90ZUNyZWF0ZVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvTm90ZUNyZWF0ZVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgYWNxdWlyZUFwT2JqZWN0TG9jayB9IGZyb20gJ0AvbWlzYy9kaXN0cmlidXRlZC1sb2NrLmpzJztcbmltcG9ydCB7IGNvbmNhdCwgdG9BcnJheSwgdG9TaW5nbGUsIHVuaXF1ZSB9IGZyb20gJ0AvbWlzYy9wcmVsdWRlL2FycmF5LmpzJztcbmltcG9ydCB0eXBlIExvZ2dlciBmcm9tICdAL2xvZ2dlci5qcyc7XG5pbXBvcnQgeyBJZFNlcnZpY2UgfSBmcm9tICdAL2NvcmUvSWRTZXJ2aWNlLmpzJztcbmltcG9ydCB7IFN0YXR1c0Vycm9yIH0gZnJvbSAnQC9taXNjL3N0YXR1cy1lcnJvci5qcyc7XG5pbXBvcnQgeyBVdGlsaXR5U2VydmljZSB9IGZyb20gJ0AvY29yZS9VdGlsaXR5U2VydmljZS5qcyc7XG5pbXBvcnQgeyBOb3RlRW50aXR5U2VydmljZSB9IGZyb20gJ0AvY29yZS9lbnRpdGllcy9Ob3RlRW50aXR5U2VydmljZS5qcyc7XG5pbXBvcnQgeyBVc2VyRW50aXR5U2VydmljZSB9IGZyb20gJ0AvY29yZS9lbnRpdGllcy9Vc2VyRW50aXR5U2VydmljZS5qcyc7XG5pbXBvcnQgeyBRdWV1ZVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvUXVldWVTZXJ2aWNlLmpzJztcbmltcG9ydCB0eXBlIHsgVXNlcnNSZXBvc2l0b3J5LCBOb3Rlc1JlcG9zaXRvcnksIEZvbGxvd2luZ3NSZXBvc2l0b3J5LCBBYnVzZVVzZXJSZXBvcnRzUmVwb3NpdG9yeSwgRm9sbG93UmVxdWVzdHNSZXBvc2l0b3J5LCBNaU1ldGEgfSBmcm9tICdAL21vZGVscy9fLmpzJztcbmltcG9ydCB7IGJpbmRUaGlzIH0gZnJvbSAnQC9kZWNvcmF0b3JzLmpzJztcbmltcG9ydCB0eXBlIHsgTWlSZW1vdGVVc2VyIH0gZnJvbSAnQC9tb2RlbHMvVXNlci5qcyc7XG5pbXBvcnQgeyBHbG9iYWxFdmVudFNlcnZpY2UgfSBmcm9tICdAL2NvcmUvR2xvYmFsRXZlbnRTZXJ2aWNlLmpzJztcbmltcG9ydCB7IEFidXNlUmVwb3J0U2VydmljZSB9IGZyb20gJ0AvY29yZS9BYnVzZVJlcG9ydFNlcnZpY2UuanMnO1xuaW1wb3J0IHsgSWRlbnRpZmlhYmxlRXJyb3IgfSBmcm9tICdAL21pc2MvaWRlbnRpZmlhYmxlLWVycm9yLmpzJztcbmltcG9ydCB7IGdldEFwSHJlZk51bGxhYmxlLCBnZXRBcElkLCBnZXRBcElkcywgZ2V0QXBUeXBlLCBpc0FjY2VwdCwgaXNBY3RvciwgaXNBZGQsIGlzQW5ub3VuY2UsIGlzQmxvY2ssIGlzQ29sbGVjdGlvbiwgaXNDb2xsZWN0aW9uT3JPcmRlcmVkQ29sbGVjdGlvbiwgaXNDcmVhdGUsIGlzRGVsZXRlLCBpc0ZsYWcsIGlzRm9sbG93LCBpc0xpa2UsIGlzTW92ZSwgaXNQb3N0LCBpc1JlamVjdCwgaXNSZW1vdmUsIGlzVG9tYnN0b25lLCBpc1VuZG8sIGlzVXBkYXRlLCB2YWxpZEFjdG9yLCB2YWxpZFBvc3QgfSBmcm9tICcuL3R5cGUuanMnO1xuaW1wb3J0IHsgQXBOb3RlU2VydmljZSB9IGZyb20gJy4vbW9kZWxzL0FwTm90ZVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgQXBMb2dnZXJTZXJ2aWNlIH0gZnJvbSAnLi9BcExvZ2dlclNlcnZpY2UuanMnO1xuaW1wb3J0IHsgQXBEYlJlc29sdmVyU2VydmljZSB9IGZyb20gJy4vQXBEYlJlc29sdmVyU2VydmljZS5qcyc7XG5pbXBvcnQgeyBBcFJlc29sdmVyU2VydmljZSB9IGZyb20gJy4vQXBSZXNvbHZlclNlcnZpY2UuanMnO1xuaW1wb3J0IHsgQXBBdWRpZW5jZVNlcnZpY2UgfSBmcm9tICcuL0FwQXVkaWVuY2VTZXJ2aWNlLmpzJztcbmltcG9ydCB7IEFwUGVyc29uU2VydmljZSB9IGZyb20gJy4vbW9kZWxzL0FwUGVyc29uU2VydmljZS5qcyc7XG5pbXBvcnQgeyBBcFF1ZXN0aW9uU2VydmljZSB9IGZyb20gJy4vbW9kZWxzL0FwUXVlc3Rpb25TZXJ2aWNlLmpzJztcbmltcG9ydCB0eXBlIHsgUmVzb2x2ZXIgfSBmcm9tICcuL0FwUmVzb2x2ZXJTZXJ2aWNlLmpzJztcbmltcG9ydCB0eXBlIHsgSUFjY2VwdCwgSUFkZCwgSUFubm91bmNlLCBJQmxvY2ssIElDcmVhdGUsIElEZWxldGUsIElGbGFnLCBJRm9sbG93LCBJTGlrZSwgSU9iamVjdCwgSVJlamVjdCwgSVJlbW92ZSwgSVVuZG8sIElVcGRhdGUsIElNb3ZlLCBJUG9zdCB9IGZyb20gJy4vdHlwZS5qcyc7XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBjbGFzcyBBcEluYm94U2VydmljZSB7XG5cdHByaXZhdGUgbG9nZ2VyOiBMb2dnZXI7XG5cblx0Y29uc3RydWN0b3IoXG5cdFx0QEluamVjdChESS5jb25maWcpXG5cdFx0cHJpdmF0ZSBjb25maWc6IENvbmZpZyxcblxuXHRcdEBJbmplY3QoREkucmVkaXMpXG5cdFx0cHJpdmF0ZSByZWRpc0NsaWVudDogUmVkaXMuUmVkaXMsXG5cblx0XHRASW5qZWN0KERJLnVzZXJzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIHVzZXJzUmVwb3NpdG9yeTogVXNlcnNSZXBvc2l0b3J5LFxuXG5cdFx0QEluamVjdChESS5ub3Rlc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSBub3Rlc1JlcG9zaXRvcnk6IE5vdGVzUmVwb3NpdG9yeSxcblxuXHRcdEBJbmplY3QoREkuZm9sbG93aW5nc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSBmb2xsb3dpbmdzUmVwb3NpdG9yeTogRm9sbG93aW5nc1JlcG9zaXRvcnksXG5cblx0XHRASW5qZWN0KERJLmZvbGxvd1JlcXVlc3RzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIGZvbGxvd1JlcXVlc3RzUmVwb3NpdG9yeTogRm9sbG93UmVxdWVzdHNSZXBvc2l0b3J5LFxuXG5cdFx0cHJpdmF0ZSB1c2VyRW50aXR5U2VydmljZTogVXNlckVudGl0eVNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBub3RlRW50aXR5U2VydmljZTogTm90ZUVudGl0eVNlcnZpY2UsXG5cdFx0cHJpdmF0ZSB1dGlsaXR5U2VydmljZTogVXRpbGl0eVNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBpZFNlcnZpY2U6IElkU2VydmljZSxcblx0XHRwcml2YXRlIGFidXNlUmVwb3J0U2VydmljZTogQWJ1c2VSZXBvcnRTZXJ2aWNlLFxuXHRcdHByaXZhdGUgdXNlckZvbGxvd2luZ1NlcnZpY2U6IFVzZXJGb2xsb3dpbmdTZXJ2aWNlLFxuXHRcdHByaXZhdGUgYXBBdWRpZW5jZVNlcnZpY2U6IEFwQXVkaWVuY2VTZXJ2aWNlLFxuXHRcdHByaXZhdGUgcmVhY3Rpb25TZXJ2aWNlOiBSZWFjdGlvblNlcnZpY2UsXG5cdFx0cHJpdmF0ZSByZWxheVNlcnZpY2U6IFJlbGF5U2VydmljZSxcblx0XHRwcml2YXRlIG5vdGVQaW5pbmdTZXJ2aWNlOiBOb3RlUGluaW5nU2VydmljZSxcblx0XHRwcml2YXRlIHVzZXJCbG9ja2luZ1NlcnZpY2U6IFVzZXJCbG9ja2luZ1NlcnZpY2UsXG5cdFx0cHJpdmF0ZSBub3RlQ3JlYXRlU2VydmljZTogTm90ZUNyZWF0ZVNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBub3RlRGVsZXRlU2VydmljZTogTm90ZURlbGV0ZVNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBhcFJlc29sdmVyU2VydmljZTogQXBSZXNvbHZlclNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBhcERiUmVzb2x2ZXJTZXJ2aWNlOiBBcERiUmVzb2x2ZXJTZXJ2aWNlLFxuXHRcdHByaXZhdGUgYXBMb2dnZXJTZXJ2aWNlOiBBcExvZ2dlclNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBhcE5vdGVTZXJ2aWNlOiBBcE5vdGVTZXJ2aWNlLFxuXHRcdHByaXZhdGUgYXBQZXJzb25TZXJ2aWNlOiBBcFBlcnNvblNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBhcFF1ZXN0aW9uU2VydmljZTogQXBRdWVzdGlvblNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBxdWV1ZVNlcnZpY2U6IFF1ZXVlU2VydmljZSxcblx0XHRwcml2YXRlIGdsb2JhbEV2ZW50U2VydmljZTogR2xvYmFsRXZlbnRTZXJ2aWNlLFxuXHQpIHtcblx0XHR0aGlzLmxvZ2dlciA9IHRoaXMuYXBMb2dnZXJTZXJ2aWNlLmxvZ2dlcjtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgcGVyZm9ybUFjdGl2aXR5KGFjdG9yOiBNaVJlbW90ZVVzZXIsIGFjdGl2aXR5OiBJT2JqZWN0LCByZXNvbHZlcj86IFJlc29sdmVyKTogUHJvbWlzZTxzdHJpbmcgfCB2b2lkPiB7XG5cdFx0bGV0IHJlc3VsdCA9IHVuZGVmaW5lZCBhcyBzdHJpbmcgfCB2b2lkO1xuXHRcdGlmIChpc0NvbGxlY3Rpb25Pck9yZGVyZWRDb2xsZWN0aW9uKGFjdGl2aXR5KSkge1xuXHRcdFx0Y29uc3QgcmVzdWx0cyA9IFtdIGFzIFtzdHJpbmcsIHN0cmluZyB8IHZvaWRdW107XG5cdFx0XHQvLyBlc2xpbnQtZGlzYWJsZS1uZXh0LWxpbmUgbm8tcGFyYW0tcmVhc3NpZ25cblx0XHRcdHJlc29sdmVyID8/PSBhd2FpdCB0aGlzLmFwUmVzb2x2ZXJTZXJ2aWNlLmNyZWF0ZVJlc29sdmVyKCk7XG5cblx0XHRcdGNvbnN0IGl0ZW1zID0gdG9BcnJheShpc0NvbGxlY3Rpb24oYWN0aXZpdHkpID8gYWN0aXZpdHkuaXRlbXMgOiBhY3Rpdml0eS5vcmRlcmVkSXRlbXMpO1xuXHRcdFx0aWYgKGl0ZW1zLmxlbmd0aCA+PSByZXNvbHZlci5nZXRSZWN1cnNpb25MaW1pdCgpKSB7XG5cdFx0XHRcdHRocm93IG5ldyBFcnJvcihgc2tpcHBpbmcgYWN0aXZpdHk6IGNvbGxlY3Rpb24gd291bGQgc3VycGFzcyByZWN1cnNpb24gbGltaXQ6ICR7dGhpcy51dGlsaXR5U2VydmljZS5leHRyYWN0RGJIb3N0KGFjdG9yLnVyaSl9YCk7XG5cdFx0XHR9XG5cblx0XHRcdGZvciAoY29uc3QgaXRlbSBvZiBpdGVtcykge1xuXHRcdFx0XHRjb25zdCBhY3QgPSBhd2FpdCByZXNvbHZlci5yZXNvbHZlKGl0ZW0pO1xuXHRcdFx0XHRpZiAoYWN0LmlkID09IG51bGwgfHwgdGhpcy51dGlsaXR5U2VydmljZS5leHRyYWN0RGJIb3N0KGFjdC5pZCkgIT09IHRoaXMudXRpbGl0eVNlcnZpY2UuZXh0cmFjdERiSG9zdChhY3Rvci51cmkpKSB7XG5cdFx0XHRcdFx0dGhpcy5sb2dnZXIuZGVidWcoJ3NraXBwaW5nIGFjdGl2aXR5OiBhY3Rpdml0eSBpZCBpcyBudWxsIG9yIG1pc21hdGNoaW5nJyk7XG5cdFx0XHRcdFx0Y29udGludWU7XG5cdFx0XHRcdH1cblx0XHRcdFx0dHJ5IHtcblx0XHRcdFx0XHRyZXN1bHRzLnB1c2goW2dldEFwSWQoaXRlbSksIGF3YWl0IHRoaXMucGVyZm9ybU9uZUFjdGl2aXR5KGFjdG9yLCBhY3QsIHJlc29sdmVyKV0pO1xuXHRcdFx0XHR9IGNhdGNoIChlcnIpIHtcblx0XHRcdFx0XHRpZiAoZXJyIGluc3RhbmNlb2YgRXJyb3IgfHwgdHlwZW9mIGVyciA9PT0gJ3N0cmluZycpIHtcblx0XHRcdFx0XHRcdHRoaXMubG9nZ2VyLmVycm9yKGVycik7XG5cdFx0XHRcdFx0fSBlbHNlIHtcblx0XHRcdFx0XHRcdHRocm93IGVycjtcblx0XHRcdFx0XHR9XG5cdFx0XHRcdH1cblx0XHRcdH1cblxuXHRcdFx0Y29uc3QgaGFzUmVhc29uID0gcmVzdWx0cy5zb21lKChbLCByZWFzb25dKSA9PiAocmVhc29uICE9IG51bGwgJiYgIXJlYXNvbi5zdGFydHNXaXRoKCdvaycpKSk7XG5cdFx0XHRpZiAoaGFzUmVhc29uKSB7XG5cdFx0XHRcdHJlc3VsdCA9IHJlc3VsdHMubWFwKChbaWQsIHJlYXNvbl0pID0+IGAke2lkfTogJHtyZWFzb259YCkuam9pbignXFxuJyk7XG5cdFx0XHR9XG5cdFx0fSBlbHNlIHtcblx0XHRcdHJlc3VsdCA9IGF3YWl0IHRoaXMucGVyZm9ybU9uZUFjdGl2aXR5KGFjdG9yLCBhY3Rpdml0eSwgcmVzb2x2ZXIpO1xuXHRcdH1cblxuXHRcdC8vIOOBpOOBhOOBp+OBq+ODquODouODvOODiOODpuODvOOCtuODvOOBruaDheWgseOBjOWPpOOBi+OBo+OBn+OCieabtOaWsOOBl+OBpuOBiuOBj1xuXHRcdGlmIChhY3Rvci51cmkpIHtcblx0XHRcdGlmIChhY3Rvci5sYXN0RmV0Y2hlZEF0ID09IG51bGwgfHwgRGF0ZS5ub3coKSAtIGFjdG9yLmxhc3RGZXRjaGVkQXQuZ2V0VGltZSgpID4gMTAwMCAqIDYwICogNjAgKiAyNCkge1xuXHRcdFx0XHRzZXRJbW1lZGlhdGUoKCkgPT4ge1xuXHRcdFx0XHRcdC8vIOWQjOS4gOODpuODvOOCtuODvOOBruaDheWgseOCkuWGjeW6puWHpueQhuOBmeOCi+OBruOBp+OAgeS9v+eUqOa4iOOBv+OBrnJlc29sdmVy44KS5YaN5Yip55So44GX44Gm44Gv44GE44GR44Gq44GEXG5cdFx0XHRcdFx0dGhpcy5hcFBlcnNvblNlcnZpY2UudXBkYXRlUGVyc29uKGFjdG9yLnVyaSk7XG5cdFx0XHRcdH0pO1xuXHRcdFx0fVxuXHRcdH1cblx0XHRyZXR1cm4gcmVzdWx0O1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyBwZXJmb3JtT25lQWN0aXZpdHkoYWN0b3I6IE1pUmVtb3RlVXNlciwgYWN0aXZpdHk6IElPYmplY3QsIHJlc29sdmVyPzogUmVzb2x2ZXIpOiBQcm9taXNlPHN0cmluZyB8IHZvaWQ+IHtcblx0XHRpZiAoYWN0b3IuaXNTdXNwZW5kZWQpIHJldHVybjtcblxuXHRcdGlmIChpc0NyZWF0ZShhY3Rpdml0eSkpIHtcblx0XHRcdHJldHVybiBhd2FpdCB0aGlzLmNyZWF0ZShhY3RvciwgYWN0aXZpdHksIHJlc29sdmVyKTtcblx0XHR9IGVsc2UgaWYgKGlzRGVsZXRlKGFjdGl2aXR5KSkge1xuXHRcdFx0cmV0dXJuIGF3YWl0IHRoaXMuZGVsZXRlKGFjdG9yLCBhY3Rpdml0eSk7XG5cdFx0fSBlbHNlIGlmIChpc1VwZGF0ZShhY3Rpdml0eSkpIHtcblx0XHRcdHJldHVybiBhd2FpdCB0aGlzLnVwZGF0ZShhY3RvciwgYWN0aXZpdHksIHJlc29sdmVyKTtcblx0XHR9IGVsc2UgaWYgKGlzRm9sbG93KGFjdGl2aXR5KSkge1xuXHRcdFx0cmV0dXJuIGF3YWl0IHRoaXMuZm9sbG93KGFjdG9yLCBhY3Rpdml0eSk7XG5cdFx0fSBlbHNlIGlmIChpc0FjY2VwdChhY3Rpdml0eSkpIHtcblx0XHRcdHJldHVybiBhd2FpdCB0aGlzLmFjY2VwdChhY3RvciwgYWN0aXZpdHksIHJlc29sdmVyKTtcblx0XHR9IGVsc2UgaWYgKGlzUmVqZWN0KGFjdGl2aXR5KSkge1xuXHRcdFx0cmV0dXJuIGF3YWl0IHRoaXMucmVqZWN0KGFjdG9yLCBhY3Rpdml0eSwgcmVzb2x2ZXIpO1xuXHRcdH0gZWxzZSBpZiAoaXNBZGQoYWN0aXZpdHkpKSB7XG5cdFx0XHRyZXR1cm4gYXdhaXQgdGhpcy5hZGQoYWN0b3IsIGFjdGl2aXR5LCByZXNvbHZlcik7XG5cdFx0fSBlbHNlIGlmIChpc1JlbW92ZShhY3Rpdml0eSkpIHtcblx0XHRcdHJldHVybiBhd2FpdCB0aGlzLnJlbW92ZShhY3RvciwgYWN0aXZpdHksIHJlc29sdmVyKTtcblx0XHR9IGVsc2UgaWYgKGlzQW5ub3VuY2UoYWN0aXZpdHkpKSB7XG5cdFx0XHRyZXR1cm4gYXdhaXQgdGhpcy5hbm5vdW5jZShhY3RvciwgYWN0aXZpdHksIHJlc29sdmVyKTtcblx0XHR9IGVsc2UgaWYgKGlzTGlrZShhY3Rpdml0eSkpIHtcblx0XHRcdHJldHVybiBhd2FpdCB0aGlzLmxpa2UoYWN0b3IsIGFjdGl2aXR5KTtcblx0XHR9IGVsc2UgaWYgKGlzVW5kbyhhY3Rpdml0eSkpIHtcblx0XHRcdHJldHVybiBhd2FpdCB0aGlzLnVuZG8oYWN0b3IsIGFjdGl2aXR5LCByZXNvbHZlcik7XG5cdFx0fSBlbHNlIGlmIChpc0Jsb2NrKGFjdGl2aXR5KSkge1xuXHRcdFx0cmV0dXJuIGF3YWl0IHRoaXMuYmxvY2soYWN0b3IsIGFjdGl2aXR5KTtcblx0XHR9IGVsc2UgaWYgKGlzRmxhZyhhY3Rpdml0eSkpIHtcblx0XHRcdHJldHVybiBhd2FpdCB0aGlzLmZsYWcoYWN0b3IsIGFjdGl2aXR5KTtcblx0XHR9IGVsc2UgaWYgKGlzTW92ZShhY3Rpdml0eSkpIHtcblx0XHRcdHJldHVybiBhd2FpdCB0aGlzLm1vdmUoYWN0b3IsIGFjdGl2aXR5LCByZXNvbHZlcik7XG5cdFx0fSBlbHNlIHtcblx0XHRcdHJldHVybiBgdW5yZWNvZ25pemVkIGFjdGl2aXR5IHR5cGU6ICR7YWN0aXZpdHkudHlwZX1gO1xuXHRcdH1cblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwcml2YXRlIGFzeW5jIGZvbGxvdyhhY3RvcjogTWlSZW1vdGVVc2VyLCBhY3Rpdml0eTogSUZvbGxvdyk6IFByb21pc2U8c3RyaW5nPiB7XG5cdFx0Y29uc3QgZm9sbG93ZWUgPSBhd2FpdCB0aGlzLmFwRGJSZXNvbHZlclNlcnZpY2UuZ2V0VXNlckZyb21BcElkKGFjdGl2aXR5Lm9iamVjdCk7XG5cblx0XHRpZiAoZm9sbG93ZWUgPT0gbnVsbCkge1xuXHRcdFx0cmV0dXJuICdza2lwOiBmb2xsb3dlZSBub3QgZm91bmQnO1xuXHRcdH1cblxuXHRcdGlmIChmb2xsb3dlZS5ob3N0ICE9IG51bGwpIHtcblx0XHRcdHJldHVybiAnc2tpcDog44OV44Kp44Ot44O844GX44KI44GG44Go44GX44Gm44GE44KL44Om44O844K244O844Gv44Ot44O844Kr44Or44Om44O844K244O844Gn44Gv44GC44KK44G+44Gb44KTJztcblx0XHR9XG5cblx0XHQvLyBkb24ndCBxdWV1ZSBiZWNhdXNlIHRoZSBzZW5kZXIgbWF5IGF0dGVtcHQgYWdhaW4gd2hlbiB0aW1lb3V0XG5cdFx0YXdhaXQgdGhpcy51c2VyRm9sbG93aW5nU2VydmljZS5mb2xsb3coYWN0b3IsIGZvbGxvd2VlLCB7IHJlcXVlc3RJZDogYWN0aXZpdHkuaWQgfSk7XG5cdFx0cmV0dXJuICdvayc7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHJpdmF0ZSBhc3luYyBsaWtlKGFjdG9yOiBNaVJlbW90ZVVzZXIsIGFjdGl2aXR5OiBJTGlrZSk6IFByb21pc2U8c3RyaW5nPiB7XG5cdFx0Y29uc3QgdGFyZ2V0VXJpID0gZ2V0QXBJZChhY3Rpdml0eS5vYmplY3QpO1xuXG5cdFx0Y29uc3Qgbm90ZSA9IGF3YWl0IHRoaXMuYXBOb3RlU2VydmljZS5mZXRjaE5vdGUodGFyZ2V0VXJpKTtcblx0XHRpZiAoIW5vdGUpIHJldHVybiBgc2tpcDogdGFyZ2V0IG5vdGUgbm90IGZvdW5kICR7dGFyZ2V0VXJpfWA7XG5cblx0XHRhd2FpdCB0aGlzLmFwTm90ZVNlcnZpY2UuZXh0cmFjdEVtb2ppcyhhY3Rpdml0eS50YWcgPz8gW10sIGFjdG9yLmhvc3QpLmNhdGNoKCgpID0+IG51bGwpO1xuXG5cdFx0dHJ5IHtcblx0XHRcdGF3YWl0IHRoaXMucmVhY3Rpb25TZXJ2aWNlLmNyZWF0ZShhY3Rvciwgbm90ZSwgYWN0aXZpdHkuX21pc3NrZXlfcmVhY3Rpb24gPz8gYWN0aXZpdHkuY29udGVudCA/PyBhY3Rpdml0eS5uYW1lKTtcblx0XHRcdHJldHVybiAnb2snO1xuXHRcdH0gY2F0Y2ggKGVycikge1xuXHRcdFx0aWYgKGVyciBpbnN0YW5jZW9mIElkZW50aWZpYWJsZUVycm9yICYmIGVyci5pZCA9PT0gJzUxYzQyYmI0LTkzMWEtNDU2Yi1iZmY3LWU1YThhNzBkZDI5OCcpIHtcblx0XHRcdFx0cmV0dXJuICdza2lwOiBhbHJlYWR5IHJlYWN0ZWQnO1xuXHRcdFx0fSBlbHNlIHtcblx0XHRcdFx0dGhyb3cgZXJyO1xuXHRcdFx0fVxuXHRcdH1cblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwcml2YXRlIGFzeW5jIGFjY2VwdChhY3RvcjogTWlSZW1vdGVVc2VyLCBhY3Rpdml0eTogSUFjY2VwdCwgcmVzb2x2ZXI/OiBSZXNvbHZlcik6IFByb21pc2U8c3RyaW5nPiB7XG5cdFx0Y29uc3QgdXJpID0gYWN0aXZpdHkuaWQgPz8gYWN0aXZpdHk7XG5cblx0XHR0aGlzLmxvZ2dlci5pbmZvKGBBY2NlcHQ6ICR7dXJpfWApO1xuXG5cdFx0Ly8gZXNsaW50LWRpc2FibGUtbmV4dC1saW5lIG5vLXBhcmFtLXJlYXNzaWduXG5cdFx0cmVzb2x2ZXIgPz89IGF3YWl0IHRoaXMuYXBSZXNvbHZlclNlcnZpY2UuY3JlYXRlUmVzb2x2ZXIoKTtcblxuXHRcdGNvbnN0IG9iamVjdCA9IGF3YWl0IHJlc29sdmVyLnJlc29sdmUoYWN0aXZpdHkub2JqZWN0KS5jYXRjaChlcnIgPT4ge1xuXHRcdFx0dGhpcy5sb2dnZXIuZXJyb3IoYFJlc29sdXRpb24gZmFpbGVkOiAke2Vycn1gKTtcblx0XHRcdHRocm93IGVycjtcblx0XHR9KTtcblxuXHRcdGlmIChpc0ZvbGxvdyhvYmplY3QpKSByZXR1cm4gYXdhaXQgdGhpcy5hY2NlcHRGb2xsb3coYWN0b3IsIG9iamVjdCk7XG5cblx0XHRyZXR1cm4gYHNraXA6IFVua25vd24gQWNjZXB0IHR5cGU6ICR7Z2V0QXBUeXBlKG9iamVjdCl9YDtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwcml2YXRlIGFzeW5jIGFjY2VwdEZvbGxvdyhhY3RvcjogTWlSZW1vdGVVc2VyLCBhY3Rpdml0eTogSUZvbGxvdyk6IFByb21pc2U8c3RyaW5nPiB7XG5cdFx0Ly8g4oC7IGFjdGl2aXR544Gv44GT44Gj44Gh44GL44KJ5oqV44GS44Gf44OV44Kp44Ot44O844Oq44Kv44Ko44K544OI44Gq44Gu44Gn44CBYWN0aXZpdHkuYWN0b3Ljga/lrZjlnKjjgZnjgovjg63jg7zjgqvjg6vjg6bjg7zjgrbjg7zjgafjgYLjgovlv4XopoHjgYzjgYLjgotcblxuXHRcdGNvbnN0IGZvbGxvd2VyID0gYXdhaXQgdGhpcy5hcERiUmVzb2x2ZXJTZXJ2aWNlLmdldFVzZXJGcm9tQXBJZChhY3Rpdml0eS5hY3Rvcik7XG5cblx0XHRpZiAoZm9sbG93ZXIgPT0gbnVsbCkge1xuXHRcdFx0cmV0dXJuICdza2lwOiBmb2xsb3dlciBub3QgZm91bmQnO1xuXHRcdH1cblxuXHRcdGlmIChmb2xsb3dlci5ob3N0ICE9IG51bGwpIHtcblx0XHRcdHJldHVybiAnc2tpcDogZm9sbG93ZXIgaXMgbm90IGEgbG9jYWwgdXNlcic7XG5cdFx0fVxuXG5cdFx0Ly8gcmVsYXlcblx0XHRjb25zdCBtYXRjaCA9IGFjdGl2aXR5LmlkPy5tYXRjaCgvZm9sbG93LXJlbGF5XFwvKFxcdyspLyk7XG5cdFx0aWYgKG1hdGNoKSB7XG5cdFx0XHRyZXR1cm4gYXdhaXQgdGhpcy5yZWxheVNlcnZpY2UucmVsYXlBY2NlcHRlZChtYXRjaFsxXSk7XG5cdFx0fVxuXG5cdFx0YXdhaXQgdGhpcy51c2VyRm9sbG93aW5nU2VydmljZS5hY2NlcHRGb2xsb3dSZXF1ZXN0KGFjdG9yLCBmb2xsb3dlcik7XG5cdFx0cmV0dXJuICdvayc7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHJpdmF0ZSBhc3luYyBhZGQoYWN0b3I6IE1pUmVtb3RlVXNlciwgYWN0aXZpdHk6IElBZGQsIHJlc29sdmVyPzogUmVzb2x2ZXIpOiBQcm9taXNlPHN0cmluZyB8IHZvaWQ+IHtcblx0XHRpZiAoYWN0b3IudXJpICE9PSBhY3Rpdml0eS5hY3Rvcikge1xuXHRcdFx0cmV0dXJuICdpbnZhbGlkIGFjdG9yJztcblx0XHR9XG5cblx0XHRpZiAoYWN0aXZpdHkudGFyZ2V0ID09IG51bGwpIHtcblx0XHRcdHJldHVybiAndGFyZ2V0IGlzIG51bGwnO1xuXHRcdH1cblxuXHRcdGlmIChhY3Rpdml0eS50YXJnZXQgPT09IGFjdG9yLmZlYXR1cmVkKSB7XG5cdFx0XHRjb25zdCBub3RlID0gYXdhaXQgdGhpcy5hcE5vdGVTZXJ2aWNlLnJlc29sdmVOb3RlKGFjdGl2aXR5Lm9iamVjdCwgeyByZXNvbHZlciB9KTtcblx0XHRcdGlmIChub3RlID09IG51bGwpIHJldHVybiAnbm90ZSBub3QgZm91bmQnO1xuXHRcdFx0YXdhaXQgdGhpcy5ub3RlUGluaW5nU2VydmljZS5hZGRQaW5uZWQoYWN0b3IsIG5vdGUuaWQpO1xuXHRcdFx0cmV0dXJuO1xuXHRcdH1cblxuXHRcdHJldHVybiBgdW5rbm93biB0YXJnZXQ6ICR7YWN0aXZpdHkudGFyZ2V0fWA7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHJpdmF0ZSBhc3luYyBhbm5vdW5jZShhY3RvcjogTWlSZW1vdGVVc2VyLCBhY3Rpdml0eTogSUFubm91bmNlLCByZXNvbHZlcj86IFJlc29sdmVyKTogUHJvbWlzZTxzdHJpbmcgfCB2b2lkPiB7XG5cdFx0Y29uc3QgdXJpID0gZ2V0QXBJZChhY3Rpdml0eSk7XG5cblx0XHR0aGlzLmxvZ2dlci5pbmZvKGBBbm5vdW5jZTogJHt1cml9YCk7XG5cblx0XHQvLyBlc2xpbnQtZGlzYWJsZS1uZXh0LWxpbmUgbm8tcGFyYW0tcmVhc3NpZ25cblx0XHRyZXNvbHZlciA/Pz0gYXdhaXQgdGhpcy5hcFJlc29sdmVyU2VydmljZS5jcmVhdGVSZXNvbHZlcigpO1xuXG5cdFx0aWYgKCFhY3Rpdml0eS5vYmplY3QpIHJldHVybiAnc2tpcDogYWN0aXZpdHkgaGFzIG5vIG9iamVjdCBwcm9wZXJ0eSc7XG5cdFx0Y29uc3QgdGFyZ2V0VXJpID0gZ2V0QXBJZChhY3Rpdml0eS5vYmplY3QpO1xuXHRcdGlmICh0YXJnZXRVcmkuc3RhcnRzV2l0aCgnYmVhcjonKSkgcmV0dXJuICdza2lwOiBiZWFyY2FwcyB1cmwgbm90IHN1cHBvcnRlZC4nO1xuXG5cdFx0Y29uc3QgdGFyZ2V0ID0gYXdhaXQgcmVzb2x2ZXIucmVzb2x2ZShhY3Rpdml0eS5vYmplY3QpLmNhdGNoKGUgPT4ge1xuXHRcdFx0dGhpcy5sb2dnZXIuZXJyb3IoYFJlc29sdXRpb24gZmFpbGVkOiAke2V9YCk7XG5cdFx0XHR0aHJvdyBlO1xuXHRcdH0pO1xuXG5cdFx0aWYgKGlzUG9zdCh0YXJnZXQpKSByZXR1cm4gYXdhaXQgdGhpcy5hbm5vdW5jZU5vdGUoYWN0b3IsIGFjdGl2aXR5LCB0YXJnZXQpO1xuXG5cdFx0cmV0dXJuIGBza2lwOiB1bmtub3duIG9iamVjdCB0eXBlICR7Z2V0QXBUeXBlKHRhcmdldCl9YDtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwcml2YXRlIGFzeW5jIGFubm91bmNlTm90ZShhY3RvcjogTWlSZW1vdGVVc2VyLCBhY3Rpdml0eTogSUFubm91bmNlLCB0YXJnZXQ6IElQb3N0LCByZXNvbHZlcj86IFJlc29sdmVyKTogUHJvbWlzZTxzdHJpbmcgfCB2b2lkPiB7XG5cdFx0Y29uc3QgdXJpID0gZ2V0QXBJZChhY3Rpdml0eSk7XG5cblx0XHRpZiAoYWN0b3IuaXNTdXNwZW5kZWQpIHtcblx0XHRcdHJldHVybjtcblx0XHR9XG5cblx0XHQvLyDjgqLjg4rjgqbjg7PjgrnlhYjjgYzoqLHlj6/jgZXjgozjgabjgYTjgovjgYvjg4Hjgqfjg4Pjgq9cblx0XHRpZiAoIXRoaXMudXRpbGl0eVNlcnZpY2UuaXNGZWRlcmF0aW9uQWxsb3dlZFVyaSh1cmkpKSByZXR1cm47XG5cblx0XHRjb25zdCB1bmxvY2sgPSBhd2FpdCBhY3F1aXJlQXBPYmplY3RMb2NrKHRoaXMucmVkaXNDbGllbnQsIHVyaSk7XG5cblx0XHR0cnkge1xuXHRcdFx0Ly8g5pei44Gr5ZCM44GYVVJJ44KS5oyB44Gk44KC44Gu44GM55m76Yyy44GV44KM44Gm44GE44Gq44GE44GL44OB44Kn44OD44KvXG5cdFx0XHRjb25zdCBleGlzdCA9IGF3YWl0IHRoaXMuYXBOb3RlU2VydmljZS5mZXRjaE5vdGUodXJpKTtcblx0XHRcdGlmIChleGlzdCkge1xuXHRcdFx0XHRyZXR1cm47XG5cdFx0XHR9XG5cblx0XHRcdC8vIEFubm91bmNl5a++6LGh44KScmVzb2x2ZVxuXHRcdFx0bGV0IHJlbm90ZTtcblx0XHRcdHRyeSB7XG5cdFx0XHRcdHJlbm90ZSA9IGF3YWl0IHRoaXMuYXBOb3RlU2VydmljZS5yZXNvbHZlTm90ZSh0YXJnZXQsIHsgcmVzb2x2ZXIgfSk7XG5cdFx0XHRcdGlmIChyZW5vdGUgPT0gbnVsbCkgcmV0dXJuICdhbm5vdW5jZSB0YXJnZXQgaXMgbnVsbCc7XG5cdFx0XHR9IGNhdGNoIChlcnIpIHtcblx0XHRcdFx0Ly8g5a++6LGh44GMNHh444Gq44KJ44K544Kt44OD44OXXG5cdFx0XHRcdGlmIChlcnIgaW5zdGFuY2VvZiBTdGF0dXNFcnJvcikge1xuXHRcdFx0XHRcdGlmICghZXJyLmlzUmV0cnlhYmxlKSB7XG5cdFx0XHRcdFx0XHRyZXR1cm4gYElnbm9yZWQgYW5ub3VuY2UgdGFyZ2V0ICR7dGFyZ2V0LmlkfSAtICR7ZXJyLnN0YXR1c0NvZGV9YDtcblx0XHRcdFx0XHR9XG5cdFx0XHRcdFx0cmV0dXJuIGBFcnJvciBpbiBhbm5vdW5jZSB0YXJnZXQgJHt0YXJnZXQuaWR9IC0gJHtlcnIuc3RhdHVzQ29kZX1gO1xuXHRcdFx0XHR9XG5cdFx0XHRcdHRocm93IGVycjtcblx0XHRcdH1cblxuXHRcdFx0aWYgKCFhd2FpdCB0aGlzLm5vdGVFbnRpdHlTZXJ2aWNlLmlzVmlzaWJsZUZvck1lKHJlbm90ZSwgYWN0b3IuaWQpKSB7XG5cdFx0XHRcdHJldHVybiAnc2tpcDogaW52YWxpZCBhY3RvciBmb3IgdGhpcyBhY3Rpdml0eSc7XG5cdFx0XHR9XG5cblx0XHRcdHRoaXMubG9nZ2VyLmluZm8oYENyZWF0aW5nIHRoZSAoUmUpTm90ZTogJHt1cml9YCk7XG5cblx0XHRcdGNvbnN0IGFjdGl2aXR5QXVkaWVuY2UgPSBhd2FpdCB0aGlzLmFwQXVkaWVuY2VTZXJ2aWNlLnBhcnNlQXVkaWVuY2UoYWN0b3IsIGFjdGl2aXR5LnRvLCBhY3Rpdml0eS5jYywgcmVzb2x2ZXIpO1xuXHRcdFx0Y29uc3QgY3JlYXRlZEF0ID0gYWN0aXZpdHkucHVibGlzaGVkID8gbmV3IERhdGUoYWN0aXZpdHkucHVibGlzaGVkKSA6IG51bGw7XG5cblx0XHRcdGlmIChjcmVhdGVkQXQgJiYgY3JlYXRlZEF0IDwgdGhpcy5pZFNlcnZpY2UucGFyc2UocmVub3RlLmlkKS5kYXRlKSB7XG5cdFx0XHRcdHJldHVybiAnc2tpcDogbWFsZm9ybWVkIGNyZWF0ZWRBdCc7XG5cdFx0XHR9XG5cblx0XHRcdGF3YWl0IHRoaXMubm90ZUNyZWF0ZVNlcnZpY2UuY3JlYXRlKGFjdG9yLCB7XG5cdFx0XHRcdGNyZWF0ZWRBdCxcblx0XHRcdFx0cmVub3RlLFxuXHRcdFx0XHR2aXNpYmlsaXR5OiBhY3Rpdml0eUF1ZGllbmNlLnZpc2liaWxpdHksXG5cdFx0XHRcdHZpc2libGVVc2VyczogYWN0aXZpdHlBdWRpZW5jZS52aXNpYmxlVXNlcnMsXG5cdFx0XHRcdHVyaSxcblx0XHRcdH0pO1xuXHRcdH0gZmluYWxseSB7XG5cdFx0XHR1bmxvY2soKTtcblx0XHR9XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHJpdmF0ZSBhc3luYyBibG9jayhhY3RvcjogTWlSZW1vdGVVc2VyLCBhY3Rpdml0eTogSUJsb2NrKTogUHJvbWlzZTxzdHJpbmc+IHtcblx0XHQvLyDigLsgYWN0aXZpdHkub2JqZWN044Gr44OW44Ot44OD44Kv5a++6LGh44GM44GC44KK44CB44Gd44KM44Gv5a2Y5Zyo44GZ44KL44Ot44O844Kr44Or44Om44O844K244O844Gu44Gv44GaXG5cblx0XHRjb25zdCBibG9ja2VlID0gYXdhaXQgdGhpcy5hcERiUmVzb2x2ZXJTZXJ2aWNlLmdldFVzZXJGcm9tQXBJZChhY3Rpdml0eS5vYmplY3QpO1xuXG5cdFx0aWYgKGJsb2NrZWUgPT0gbnVsbCkge1xuXHRcdFx0cmV0dXJuICdza2lwOiBibG9ja2VlIG5vdCBmb3VuZCc7XG5cdFx0fVxuXG5cdFx0aWYgKGJsb2NrZWUuaG9zdCAhPSBudWxsKSB7XG5cdFx0XHRyZXR1cm4gJ3NraXA6IOODluODreODg+OCr+OBl+OCiOOBhuOBqOOBl+OBpuOBhOOCi+ODpuODvOOCtuODvOOBr+ODreODvOOCq+ODq+ODpuODvOOCtuODvOOBp+OBr+OBguOCiuOBvuOBm+OCkyc7XG5cdFx0fVxuXG5cdFx0YXdhaXQgdGhpcy51c2VyQmxvY2tpbmdTZXJ2aWNlLmJsb2NrKGF3YWl0IHRoaXMudXNlcnNSZXBvc2l0b3J5LmZpbmRPbmVCeU9yRmFpbCh7IGlkOiBhY3Rvci5pZCB9KSwgYXdhaXQgdGhpcy51c2Vyc1JlcG9zaXRvcnkuZmluZE9uZUJ5T3JGYWlsKHsgaWQ6IGJsb2NrZWUuaWQgfSkpO1xuXHRcdHJldHVybiAnb2snO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHByaXZhdGUgYXN5bmMgY3JlYXRlKGFjdG9yOiBNaVJlbW90ZVVzZXIsIGFjdGl2aXR5OiBJQ3JlYXRlLCByZXNvbHZlcj86IFJlc29sdmVyKTogUHJvbWlzZTxzdHJpbmcgfCB2b2lkPiB7XG5cdFx0Y29uc3QgdXJpID0gZ2V0QXBJZChhY3Rpdml0eSk7XG5cblx0XHR0aGlzLmxvZ2dlci5pbmZvKGBDcmVhdGU6ICR7dXJpfWApO1xuXG5cdFx0aWYgKCFhY3Rpdml0eS5vYmplY3QpIHJldHVybiAnc2tpcDogYWN0aXZpdHkgaGFzIG5vIG9iamVjdCBwcm9wZXJ0eSc7XG5cdFx0Y29uc3QgdGFyZ2V0VXJpID0gZ2V0QXBJZChhY3Rpdml0eS5vYmplY3QpO1xuXHRcdGlmICh0YXJnZXRVcmkuc3RhcnRzV2l0aCgnYmVhcjonKSkgcmV0dXJuICdza2lwOiBiZWFyY2FwcyB1cmwgbm90IHN1cHBvcnRlZC4nO1xuXG5cdFx0Ly8gY29weSBhdWRpZW5jZXMgYmV0d2VlbiBhY3Rpdml0eSA8PT4gb2JqZWN0LlxuXHRcdGlmICh0eXBlb2YgYWN0aXZpdHkub2JqZWN0ID09PSAnb2JqZWN0Jykge1xuXHRcdFx0Y29uc3QgdG8gPSB1bmlxdWUoY29uY2F0KFt0b0FycmF5KGFjdGl2aXR5LnRvKSwgdG9BcnJheShhY3Rpdml0eS5vYmplY3QudG8pXSkpO1xuXHRcdFx0Y29uc3QgY2MgPSB1bmlxdWUoY29uY2F0KFt0b0FycmF5KGFjdGl2aXR5LmNjKSwgdG9BcnJheShhY3Rpdml0eS5vYmplY3QuY2MpXSkpO1xuXG5cdFx0XHRhY3Rpdml0eS50byA9IHRvO1xuXHRcdFx0YWN0aXZpdHkuY2MgPSBjYztcblx0XHRcdGFjdGl2aXR5Lm9iamVjdC50byA9IHRvO1xuXHRcdFx0YWN0aXZpdHkub2JqZWN0LmNjID0gY2M7XG5cdFx0fVxuXG5cdFx0Ly8gSWYgdGhlcmUgaXMgbm8gYXR0cmlidXRlZFRvLCB1c2UgQWN0aXZpdHkgYWN0b3IuXG5cdFx0aWYgKHR5cGVvZiBhY3Rpdml0eS5vYmplY3QgPT09ICdvYmplY3QnICYmICFhY3Rpdml0eS5vYmplY3QuYXR0cmlidXRlZFRvKSB7XG5cdFx0XHRhY3Rpdml0eS5vYmplY3QuYXR0cmlidXRlZFRvID0gYWN0aXZpdHkuYWN0b3I7XG5cdFx0fVxuXG5cdFx0Ly8gZXNsaW50LWRpc2FibGUtbmV4dC1saW5lIG5vLXBhcmFtLXJlYXNzaWduXG5cdFx0cmVzb2x2ZXIgPz89IGF3YWl0IHRoaXMuYXBSZXNvbHZlclNlcnZpY2UuY3JlYXRlUmVzb2x2ZXIoKTtcblxuXHRcdGNvbnN0IG9iamVjdCA9IGF3YWl0IHJlc29sdmVyLnJlc29sdmUoYWN0aXZpdHkub2JqZWN0KS5jYXRjaChlID0+IHtcblx0XHRcdHRoaXMubG9nZ2VyLmVycm9yKGBSZXNvbHV0aW9uIGZhaWxlZDogJHtlfWApO1xuXHRcdFx0dGhyb3cgZTtcblx0XHR9KTtcblxuXHRcdGlmIChpc1Bvc3Qob2JqZWN0KSkge1xuXHRcdFx0YXdhaXQgdGhpcy5jcmVhdGVOb3RlKHJlc29sdmVyLCBhY3Rvciwgb2JqZWN0LCBmYWxzZSwgYWN0aXZpdHkpO1xuXHRcdH0gZWxzZSB7XG5cdFx0XHRyZXR1cm4gYFVua25vd24gdHlwZTogJHtnZXRBcFR5cGUob2JqZWN0KX1gO1xuXHRcdH1cblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwcml2YXRlIGFzeW5jIGNyZWF0ZU5vdGUocmVzb2x2ZXI6IFJlc29sdmVyLCBhY3RvcjogTWlSZW1vdGVVc2VyLCBub3RlOiBJT2JqZWN0LCBzaWxlbnQgPSBmYWxzZSwgYWN0aXZpdHk/OiBJQ3JlYXRlKTogUHJvbWlzZTxzdHJpbmc+IHtcblx0XHRjb25zdCB1cmkgPSBnZXRBcElkKG5vdGUpO1xuXG5cdFx0aWYgKHR5cGVvZiBub3RlID09PSAnb2JqZWN0Jykge1xuXHRcdFx0aWYgKGFjdG9yLnVyaSAhPT0gbm90ZS5hdHRyaWJ1dGVkVG8pIHtcblx0XHRcdFx0cmV0dXJuICdza2lwOiBhY3Rvci51cmkgIT09IG5vdGUuYXR0cmlidXRlZFRvJztcblx0XHRcdH1cblxuXHRcdFx0aWYgKHR5cGVvZiBub3RlLmlkID09PSAnc3RyaW5nJykge1xuXHRcdFx0XHRpZiAodGhpcy51dGlsaXR5U2VydmljZS5leHRyYWN0RGJIb3N0KGFjdG9yLnVyaSkgIT09IHRoaXMudXRpbGl0eVNlcnZpY2UuZXh0cmFjdERiSG9zdChub3RlLmlkKSkge1xuXHRcdFx0XHRcdHJldHVybiAnc2tpcDogaG9zdCBpbiBhY3Rvci51cmkgIT09IG5vdGUuaWQnO1xuXHRcdFx0XHR9XG5cdFx0XHR9IGVsc2Uge1xuXHRcdFx0XHRyZXR1cm4gJ3NraXA6IG5vdGUuaWQgaXMgbm90IGEgc3RyaW5nJztcblx0XHRcdH1cblx0XHR9XG5cblx0XHRjb25zdCB1bmxvY2sgPSBhd2FpdCBhY3F1aXJlQXBPYmplY3RMb2NrKHRoaXMucmVkaXNDbGllbnQsIHVyaSk7XG5cblx0XHR0cnkge1xuXHRcdFx0Y29uc3QgZXhpc3QgPSBhd2FpdCB0aGlzLmFwTm90ZVNlcnZpY2UuZmV0Y2hOb3RlKG5vdGUpO1xuXHRcdFx0aWYgKGV4aXN0KSByZXR1cm4gJ3NraXA6IG5vdGUgZXhpc3RzJztcblxuXHRcdFx0YXdhaXQgdGhpcy5hcE5vdGVTZXJ2aWNlLmNyZWF0ZU5vdGUobm90ZSwgYWN0b3IsIHJlc29sdmVyLCBzaWxlbnQpO1xuXHRcdFx0cmV0dXJuICdvayc7XG5cdFx0fSBjYXRjaCAoZXJyKSB7XG5cdFx0XHRpZiAoZXJyIGluc3RhbmNlb2YgU3RhdHVzRXJyb3IgJiYgIWVyci5pc1JldHJ5YWJsZSkge1xuXHRcdFx0XHRyZXR1cm4gYHNraXAgJHtlcnIuc3RhdHVzQ29kZX1gO1xuXHRcdFx0fSBlbHNlIHtcblx0XHRcdFx0dGhyb3cgZXJyO1xuXHRcdFx0fVxuXHRcdH0gZmluYWxseSB7XG5cdFx0XHR1bmxvY2soKTtcblx0XHR9XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHJpdmF0ZSBhc3luYyBkZWxldGUoYWN0b3I6IE1pUmVtb3RlVXNlciwgYWN0aXZpdHk6IElEZWxldGUpOiBQcm9taXNlPHN0cmluZz4ge1xuXHRcdGlmIChhY3Rvci51cmkgIT09IGFjdGl2aXR5LmFjdG9yKSB7XG5cdFx0XHRyZXR1cm4gJ2ludmFsaWQgYWN0b3InO1xuXHRcdH1cblxuXHRcdC8vIOWJiumZpOWvvuixoW9iamVjdOOBrnR5cGVcblx0XHRsZXQgZm9ybWVyVHlwZTogc3RyaW5nIHwgdW5kZWZpbmVkO1xuXG5cdFx0aWYgKHR5cGVvZiBhY3Rpdml0eS5vYmplY3QgPT09ICdzdHJpbmcnKSB7XG5cdFx0XHQvLyB0eXBl44GM5LiN5piO44Gg44GR44Gp44CB44Gp44GG44Gb5raI44GI44Gm44KL44Gu44GncmVtb3RlIHJlc29sdmXjgZfjgarjgYRcblx0XHRcdGZvcm1lclR5cGUgPSB1bmRlZmluZWQ7XG5cdFx0fSBlbHNlIHtcblx0XHRcdGNvbnN0IG9iamVjdCA9IGFjdGl2aXR5Lm9iamVjdDtcblx0XHRcdGlmIChpc1RvbWJzdG9uZShvYmplY3QpKSB7XG5cdFx0XHRcdGZvcm1lclR5cGUgPSB0b1NpbmdsZShvYmplY3QuZm9ybWVyVHlwZSk7XG5cdFx0XHR9IGVsc2Uge1xuXHRcdFx0XHRmb3JtZXJUeXBlID0gdG9TaW5nbGUob2JqZWN0LnR5cGUpO1xuXHRcdFx0fVxuXHRcdH1cblxuXHRcdGNvbnN0IHVyaSA9IGdldEFwSWQoYWN0aXZpdHkub2JqZWN0KTtcblxuXHRcdC8vIHR5cGXkuI3mmI7jgafjgoJhY3RvcuOBqG9iamVjdOOBjOWQjOOBmOOBquOCieOBsOOBneOCjOOBr1BlcnNvbuOBq+mBleOBhOOBquOBhFxuXHRcdGlmICghZm9ybWVyVHlwZSAmJiBhY3Rvci51cmkgPT09IHVyaSkge1xuXHRcdFx0Zm9ybWVyVHlwZSA9ICdQZXJzb24nO1xuXHRcdH1cblxuXHRcdC8vIOOBneOCjOOBp+OCguOBquOBi+OBo+OBn+OCieOBiuOBneOCieOBj05vdGVcblx0XHRpZiAoIWZvcm1lclR5cGUpIHtcblx0XHRcdGZvcm1lclR5cGUgPSAnTm90ZSc7XG5cdFx0fVxuXG5cdFx0aWYgKHZhbGlkUG9zdC5pbmNsdWRlcyhmb3JtZXJUeXBlKSkge1xuXHRcdFx0cmV0dXJuIGF3YWl0IHRoaXMuZGVsZXRlTm90ZShhY3RvciwgdXJpKTtcblx0XHR9IGVsc2UgaWYgKHZhbGlkQWN0b3IuaW5jbHVkZXMoZm9ybWVyVHlwZSkpIHtcblx0XHRcdHJldHVybiBhd2FpdCB0aGlzLmRlbGV0ZUFjdG9yKGFjdG9yLCB1cmkpO1xuXHRcdH0gZWxzZSB7XG5cdFx0XHRyZXR1cm4gYFVua25vd24gdHlwZSAke2Zvcm1lclR5cGV9YDtcblx0XHR9XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHJpdmF0ZSBhc3luYyBkZWxldGVBY3RvcihhY3RvcjogTWlSZW1vdGVVc2VyLCB1cmk6IHN0cmluZyk6IFByb21pc2U8c3RyaW5nPiB7XG5cdFx0dGhpcy5sb2dnZXIuaW5mbyhgRGVsZXRpbmcgdGhlIEFjdG9yOiAke3VyaX1gKTtcblxuXHRcdGlmIChhY3Rvci51cmkgIT09IHVyaSkge1xuXHRcdFx0cmV0dXJuIGBza2lwOiBkZWxldGUgYWN0b3IgJHthY3Rvci51cml9ICE9PSAke3VyaX1gO1xuXHRcdH1cblxuXHRcdGlmICghKGF3YWl0IHRoaXMudXNlcnNSZXBvc2l0b3J5LnVwZGF0ZSh7IGlkOiBhY3Rvci5pZCwgaXNEZWxldGVkOiBmYWxzZSB9LCB7IGlzRGVsZXRlZDogdHJ1ZSB9KSkuYWZmZWN0ZWQpIHtcblx0XHRcdHJldHVybiAnc2tpcDogYWxyZWFkeSBkZWxldGVkIG9yIGFjdG9yIG5vdCBmb3VuZCc7XG5cdFx0fVxuXG5cdFx0Y29uc3Qgam9iID0gYXdhaXQgdGhpcy5xdWV1ZVNlcnZpY2UuY3JlYXRlRGVsZXRlQWNjb3VudEpvYihhY3Rvcik7XG5cblx0XHR0aGlzLmdsb2JhbEV2ZW50U2VydmljZS5wdWJsaXNoSW50ZXJuYWxFdmVudCgncmVtb3RlVXNlclVwZGF0ZWQnLCB7IGlkOiBhY3Rvci5pZCB9KTtcblxuXHRcdHJldHVybiBgb2s6IHF1ZXVlZCAke2pvYi5uYW1lfSAke2pvYi5pZH1gO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHByaXZhdGUgYXN5bmMgZGVsZXRlTm90ZShhY3RvcjogTWlSZW1vdGVVc2VyLCB1cmk6IHN0cmluZyk6IFByb21pc2U8c3RyaW5nPiB7XG5cdFx0dGhpcy5sb2dnZXIuaW5mbyhgRGVsZXRpbmcgdGhlIE5vdGU6ICR7dXJpfWApO1xuXG5cdFx0Y29uc3QgdW5sb2NrID0gYXdhaXQgYWNxdWlyZUFwT2JqZWN0TG9jayh0aGlzLnJlZGlzQ2xpZW50LCB1cmkpO1xuXG5cdFx0dHJ5IHtcblx0XHRcdGNvbnN0IG5vdGUgPSBhd2FpdCB0aGlzLmFwRGJSZXNvbHZlclNlcnZpY2UuZ2V0Tm90ZUZyb21BcElkKHVyaSk7XG5cblx0XHRcdGlmIChub3RlID09IG51bGwpIHtcblx0XHRcdFx0cmV0dXJuICdtZXNzYWdlIG5vdCBmb3VuZCc7XG5cdFx0XHR9XG5cblx0XHRcdGlmIChub3RlLnVzZXJJZCAhPT0gYWN0b3IuaWQpIHtcblx0XHRcdFx0cmV0dXJuICfmipXnqL/jgpLliYrpmaTjgZfjgojjgYbjgajjgZfjgabjgYTjgovjg6bjg7zjgrbjg7zjga/mipXnqL/jga7kvZzmiJDogIXjgafjga/jgYLjgorjgb7jgZvjgpMnO1xuXHRcdFx0fVxuXG5cdFx0XHRhd2FpdCB0aGlzLm5vdGVEZWxldGVTZXJ2aWNlLmRlbGV0ZShhY3Rvciwgbm90ZSk7XG5cdFx0XHRyZXR1cm4gJ29rOiBub3RlIGRlbGV0ZWQnO1xuXHRcdH0gZmluYWxseSB7XG5cdFx0XHR1bmxvY2soKTtcblx0XHR9XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHJpdmF0ZSBhc3luYyBmbGFnKGFjdG9yOiBNaVJlbW90ZVVzZXIsIGFjdGl2aXR5OiBJRmxhZyk6IFByb21pc2U8c3RyaW5nPiB7XG5cdFx0Ly8gb2JqZWN044GvIGAoVXNlcnxOb3RlKSB8IChVc2VyfE5vdGUpW11gIOOBoOOBkeOBqeOAgeWFqOODkeOCv+ODvOODs0RC44K544Kt44O844Oe44Go5a++5b+c44GV44Gb44KJ44KM44Gq44GE44Gu44GnXG5cdFx0Ly8g5a++6LGh44Om44O844K244O844Gv5LiA55Wq5pyA5Yid44Gu44Om44O844K244O8IOOBqOOBl+OBpiDjgYLjgajjga/jgrPjg6Hjg7Pjg4jjgajjgZfjgabmoLzntI3jgZnjgotcblx0XHRjb25zdCB1cmlzID0gZ2V0QXBJZHMoYWN0aXZpdHkub2JqZWN0KTtcblxuXHRcdGNvbnN0IHVzZXJJZHMgPSB1cmlzXG5cdFx0XHQuZmlsdGVyKHVyaSA9PiB1cmkuc3RhcnRzV2l0aCh0aGlzLmNvbmZpZy51cmwgKyAnL3VzZXJzLycpKVxuXHRcdFx0Lm1hcCh1cmkgPT4gdXJpLnNwbGl0KCcvJykuYXQoLTEpKVxuXHRcdFx0LmZpbHRlcih4ID0+IHggIT0gbnVsbCk7XG5cdFx0Y29uc3QgdXNlcnMgPSBhd2FpdCB0aGlzLnVzZXJzUmVwb3NpdG9yeS5maW5kQnkoe1xuXHRcdFx0aWQ6IEluKHVzZXJJZHMpLFxuXHRcdH0pO1xuXHRcdGlmICh1c2Vycy5sZW5ndGggPCAxKSByZXR1cm4gJ3NraXAnO1xuXG5cdFx0YXdhaXQgdGhpcy5hYnVzZVJlcG9ydFNlcnZpY2UucmVwb3J0KFt7XG5cdFx0XHR0YXJnZXRVc2VySWQ6IHVzZXJzWzBdLmlkLFxuXHRcdFx0dGFyZ2V0VXNlckhvc3Q6IHVzZXJzWzBdLmhvc3QsXG5cdFx0XHRyZXBvcnRlcklkOiBhY3Rvci5pZCxcblx0XHRcdHJlcG9ydGVySG9zdDogYWN0b3IuaG9zdCxcblx0XHRcdGNvbW1lbnQ6IGAke2FjdGl2aXR5LmNvbnRlbnR9XFxuJHtKU09OLnN0cmluZ2lmeSh1cmlzLCBudWxsLCAyKX1gLFxuXHRcdH1dKTtcblxuXHRcdHJldHVybiAnb2snO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHByaXZhdGUgYXN5bmMgcmVqZWN0KGFjdG9yOiBNaVJlbW90ZVVzZXIsIGFjdGl2aXR5OiBJUmVqZWN0LCByZXNvbHZlcj86IFJlc29sdmVyKTogUHJvbWlzZTxzdHJpbmc+IHtcblx0XHRjb25zdCB1cmkgPSBhY3Rpdml0eS5pZCA/PyBhY3Rpdml0eTtcblxuXHRcdHRoaXMubG9nZ2VyLmluZm8oYFJlamVjdDogJHt1cml9YCk7XG5cblx0XHQvLyBlc2xpbnQtZGlzYWJsZS1uZXh0LWxpbmUgbm8tcGFyYW0tcmVhc3NpZ25cblx0XHRyZXNvbHZlciA/Pz0gYXdhaXQgdGhpcy5hcFJlc29sdmVyU2VydmljZS5jcmVhdGVSZXNvbHZlcigpO1xuXG5cdFx0Y29uc3Qgb2JqZWN0ID0gYXdhaXQgcmVzb2x2ZXIucmVzb2x2ZShhY3Rpdml0eS5vYmplY3QpLmNhdGNoKGUgPT4ge1xuXHRcdFx0dGhpcy5sb2dnZXIuZXJyb3IoYFJlc29sdXRpb24gZmFpbGVkOiAke2V9YCk7XG5cdFx0XHR0aHJvdyBlO1xuXHRcdH0pO1xuXG5cdFx0aWYgKGlzRm9sbG93KG9iamVjdCkpIHJldHVybiBhd2FpdCB0aGlzLnJlamVjdEZvbGxvdyhhY3Rvciwgb2JqZWN0KTtcblxuXHRcdHJldHVybiBgc2tpcDogVW5rbm93biBSZWplY3QgdHlwZTogJHtnZXRBcFR5cGUob2JqZWN0KX1gO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHByaXZhdGUgYXN5bmMgcmVqZWN0Rm9sbG93KGFjdG9yOiBNaVJlbW90ZVVzZXIsIGFjdGl2aXR5OiBJRm9sbG93KTogUHJvbWlzZTxzdHJpbmc+IHtcblx0XHQvLyDigLsgYWN0aXZpdHnjga/jgZPjgaPjgaHjgYvjgonmipXjgZLjgZ/jg5Xjgqnjg63jg7zjg6rjgq/jgqjjgrnjg4jjgarjga7jgafjgIFhY3Rpdml0eS5hY3RvcuOBr+WtmOWcqOOBmeOCi+ODreODvOOCq+ODq+ODpuODvOOCtuODvOOBp+OBguOCi+W/heimgeOBjOOBguOCi1xuXG5cdFx0Y29uc3QgZm9sbG93ZXIgPSBhd2FpdCB0aGlzLmFwRGJSZXNvbHZlclNlcnZpY2UuZ2V0VXNlckZyb21BcElkKGFjdGl2aXR5LmFjdG9yKTtcblxuXHRcdGlmIChmb2xsb3dlciA9PSBudWxsKSB7XG5cdFx0XHRyZXR1cm4gJ3NraXA6IGZvbGxvd2VyIG5vdCBmb3VuZCc7XG5cdFx0fVxuXG5cdFx0aWYgKCF0aGlzLnVzZXJFbnRpdHlTZXJ2aWNlLmlzTG9jYWxVc2VyKGZvbGxvd2VyKSkge1xuXHRcdFx0cmV0dXJuICdza2lwOiBmb2xsb3dlciBpcyBub3QgYSBsb2NhbCB1c2VyJztcblx0XHR9XG5cblx0XHQvLyByZWxheVxuXHRcdGNvbnN0IG1hdGNoID0gYWN0aXZpdHkuaWQ/Lm1hdGNoKC9mb2xsb3ctcmVsYXlcXC8oXFx3KykvKTtcblx0XHRpZiAobWF0Y2gpIHtcblx0XHRcdHJldHVybiBhd2FpdCB0aGlzLnJlbGF5U2VydmljZS5yZWxheVJlamVjdGVkKG1hdGNoWzFdKTtcblx0XHR9XG5cblx0XHRhd2FpdCB0aGlzLnVzZXJGb2xsb3dpbmdTZXJ2aWNlLnJlbW90ZVJlamVjdChhY3RvciwgZm9sbG93ZXIpO1xuXHRcdHJldHVybiAnb2snO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHByaXZhdGUgYXN5bmMgcmVtb3ZlKGFjdG9yOiBNaVJlbW90ZVVzZXIsIGFjdGl2aXR5OiBJUmVtb3ZlLCByZXNvbHZlcj86IFJlc29sdmVyKTogUHJvbWlzZTxzdHJpbmcgfCB2b2lkPiB7XG5cdFx0aWYgKGFjdG9yLnVyaSAhPT0gYWN0aXZpdHkuYWN0b3IpIHtcblx0XHRcdHJldHVybiAnaW52YWxpZCBhY3Rvcic7XG5cdFx0fVxuXG5cdFx0aWYgKGFjdGl2aXR5LnRhcmdldCA9PSBudWxsKSB7XG5cdFx0XHRyZXR1cm4gJ3RhcmdldCBpcyBudWxsJztcblx0XHR9XG5cblx0XHRpZiAoYWN0aXZpdHkudGFyZ2V0ID09PSBhY3Rvci5mZWF0dXJlZCkge1xuXHRcdFx0Y29uc3Qgbm90ZSA9IGF3YWl0IHRoaXMuYXBOb3RlU2VydmljZS5yZXNvbHZlTm90ZShhY3Rpdml0eS5vYmplY3QsIHsgcmVzb2x2ZXIgfSk7XG5cdFx0XHRpZiAobm90ZSA9PSBudWxsKSByZXR1cm4gJ25vdGUgbm90IGZvdW5kJztcblx0XHRcdGF3YWl0IHRoaXMubm90ZVBpbmluZ1NlcnZpY2UucmVtb3ZlUGlubmVkKGFjdG9yLCBub3RlLmlkKTtcblx0XHRcdHJldHVybjtcblx0XHR9XG5cblx0XHRyZXR1cm4gYHVua25vd24gdGFyZ2V0OiAke2FjdGl2aXR5LnRhcmdldH1gO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHByaXZhdGUgYXN5bmMgdW5kbyhhY3RvcjogTWlSZW1vdGVVc2VyLCBhY3Rpdml0eTogSVVuZG8sIHJlc29sdmVyPzogUmVzb2x2ZXIpOiBQcm9taXNlPHN0cmluZz4ge1xuXHRcdGlmIChhY3Rvci51cmkgIT09IGFjdGl2aXR5LmFjdG9yKSB7XG5cdFx0XHRyZXR1cm4gJ2ludmFsaWQgYWN0b3InO1xuXHRcdH1cblxuXHRcdGNvbnN0IHVyaSA9IGFjdGl2aXR5LmlkID8/IGFjdGl2aXR5O1xuXG5cdFx0dGhpcy5sb2dnZXIuaW5mbyhgVW5kbzogJHt1cml9YCk7XG5cblx0XHQvLyBlc2xpbnQtZGlzYWJsZS1uZXh0LWxpbmUgbm8tcGFyYW0tcmVhc3NpZ25cblx0XHRyZXNvbHZlciA/Pz0gYXdhaXQgdGhpcy5hcFJlc29sdmVyU2VydmljZS5jcmVhdGVSZXNvbHZlcigpO1xuXG5cdFx0Y29uc3Qgb2JqZWN0ID0gYXdhaXQgcmVzb2x2ZXIucmVzb2x2ZShhY3Rpdml0eS5vYmplY3QpLmNhdGNoKGUgPT4ge1xuXHRcdFx0dGhpcy5sb2dnZXIuZXJyb3IoYFJlc29sdXRpb24gZmFpbGVkOiAke2V9YCk7XG5cdFx0XHR0aHJvdyBlO1xuXHRcdH0pO1xuXG5cdFx0Ly8gZG9uJ3QgcXVldWUgYmVjYXVzZSB0aGUgc2VuZGVyIG1heSBhdHRlbXB0IGFnYWluIHdoZW4gdGltZW91dFxuXHRcdGlmIChpc0ZvbGxvdyhvYmplY3QpKSByZXR1cm4gYXdhaXQgdGhpcy51bmRvRm9sbG93KGFjdG9yLCBvYmplY3QpO1xuXHRcdGlmIChpc0Jsb2NrKG9iamVjdCkpIHJldHVybiBhd2FpdCB0aGlzLnVuZG9CbG9jayhhY3Rvciwgb2JqZWN0KTtcblx0XHRpZiAoaXNMaWtlKG9iamVjdCkpIHJldHVybiBhd2FpdCB0aGlzLnVuZG9MaWtlKGFjdG9yLCBvYmplY3QpO1xuXHRcdGlmIChpc0Fubm91bmNlKG9iamVjdCkpIHJldHVybiBhd2FpdCB0aGlzLnVuZG9Bbm5vdW5jZShhY3Rvciwgb2JqZWN0KTtcblx0XHRpZiAoaXNBY2NlcHQob2JqZWN0KSkgcmV0dXJuIGF3YWl0IHRoaXMudW5kb0FjY2VwdChhY3Rvciwgb2JqZWN0KTtcblxuXHRcdHJldHVybiBgc2tpcDogdW5rbm93biBvYmplY3QgdHlwZSAke2dldEFwVHlwZShvYmplY3QpfWA7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHJpdmF0ZSBhc3luYyB1bmRvQWNjZXB0KGFjdG9yOiBNaVJlbW90ZVVzZXIsIGFjdGl2aXR5OiBJQWNjZXB0KTogUHJvbWlzZTxzdHJpbmc+IHtcblx0XHRjb25zdCBmb2xsb3dlciA9IGF3YWl0IHRoaXMuYXBEYlJlc29sdmVyU2VydmljZS5nZXRVc2VyRnJvbUFwSWQoYWN0aXZpdHkub2JqZWN0KTtcblx0XHRpZiAoZm9sbG93ZXIgPT0gbnVsbCkge1xuXHRcdFx0cmV0dXJuICdza2lwOiBmb2xsb3dlciBub3QgZm91bmQnO1xuXHRcdH1cblxuXHRcdGNvbnN0IGlzRm9sbG93aW5nID0gYXdhaXQgdGhpcy5mb2xsb3dpbmdzUmVwb3NpdG9yeS5leGlzdHMoe1xuXHRcdFx0d2hlcmU6IHtcblx0XHRcdFx0Zm9sbG93ZXJJZDogZm9sbG93ZXIuaWQsXG5cdFx0XHRcdGZvbGxvd2VlSWQ6IGFjdG9yLmlkLFxuXHRcdFx0fSxcblx0XHR9KTtcblxuXHRcdGlmIChpc0ZvbGxvd2luZykge1xuXHRcdFx0YXdhaXQgdGhpcy51c2VyRm9sbG93aW5nU2VydmljZS51bmZvbGxvdyhmb2xsb3dlciwgYWN0b3IpO1xuXHRcdFx0cmV0dXJuICdvazogdW5mb2xsb3dlZCc7XG5cdFx0fVxuXG5cdFx0cmV0dXJuICdza2lwOiDjg5Xjgqnjg63jg7zjgZXjgozjgabjgYTjgarjgYQnO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHByaXZhdGUgYXN5bmMgdW5kb0Fubm91bmNlKGFjdG9yOiBNaVJlbW90ZVVzZXIsIGFjdGl2aXR5OiBJQW5ub3VuY2UpOiBQcm9taXNlPHN0cmluZz4ge1xuXHRcdGNvbnN0IHVyaSA9IGdldEFwSWQoYWN0aXZpdHkpO1xuXG5cdFx0Y29uc3Qgbm90ZSA9IGF3YWl0IHRoaXMubm90ZXNSZXBvc2l0b3J5LmZpbmRPbmVCeSh7XG5cdFx0XHR1cmksXG5cdFx0XHR1c2VySWQ6IGFjdG9yLmlkLFxuXHRcdH0pO1xuXG5cdFx0aWYgKCFub3RlKSByZXR1cm4gJ3NraXA6IG5vIHN1Y2ggQW5ub3VuY2UnO1xuXG5cdFx0YXdhaXQgdGhpcy5ub3RlRGVsZXRlU2VydmljZS5kZWxldGUoYWN0b3IsIG5vdGUpO1xuXHRcdHJldHVybiAnb2s6IGRlbGV0ZWQnO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHByaXZhdGUgYXN5bmMgdW5kb0Jsb2NrKGFjdG9yOiBNaVJlbW90ZVVzZXIsIGFjdGl2aXR5OiBJQmxvY2spOiBQcm9taXNlPHN0cmluZz4ge1xuXHRcdGNvbnN0IGJsb2NrZWUgPSBhd2FpdCB0aGlzLmFwRGJSZXNvbHZlclNlcnZpY2UuZ2V0VXNlckZyb21BcElkKGFjdGl2aXR5Lm9iamVjdCk7XG5cblx0XHRpZiAoYmxvY2tlZSA9PSBudWxsKSB7XG5cdFx0XHRyZXR1cm4gJ3NraXA6IGJsb2NrZWUgbm90IGZvdW5kJztcblx0XHR9XG5cblx0XHRpZiAoYmxvY2tlZS5ob3N0ICE9IG51bGwpIHtcblx0XHRcdHJldHVybiAnc2tpcDog44OW44Ot44OD44Kv6Kej6Zmk44GX44KI44GG44Go44GX44Gm44GE44KL44Om44O844K244O844Gv44Ot44O844Kr44Or44Om44O844K244O844Gn44Gv44GC44KK44G+44Gb44KTJztcblx0XHR9XG5cblx0XHRhd2FpdCB0aGlzLnVzZXJCbG9ja2luZ1NlcnZpY2UudW5ibG9jayhhd2FpdCB0aGlzLnVzZXJzUmVwb3NpdG9yeS5maW5kT25lQnlPckZhaWwoeyBpZDogYWN0b3IuaWQgfSksIGJsb2NrZWUpO1xuXHRcdHJldHVybiAnb2snO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHByaXZhdGUgYXN5bmMgdW5kb0ZvbGxvdyhhY3RvcjogTWlSZW1vdGVVc2VyLCBhY3Rpdml0eTogSUZvbGxvdyk6IFByb21pc2U8c3RyaW5nPiB7XG5cdFx0Y29uc3QgZm9sbG93ZWUgPSBhd2FpdCB0aGlzLmFwRGJSZXNvbHZlclNlcnZpY2UuZ2V0VXNlckZyb21BcElkKGFjdGl2aXR5Lm9iamVjdCk7XG5cdFx0aWYgKGZvbGxvd2VlID09IG51bGwpIHtcblx0XHRcdHJldHVybiAnc2tpcDogZm9sbG93ZWUgbm90IGZvdW5kJztcblx0XHR9XG5cblx0XHRpZiAoZm9sbG93ZWUuaG9zdCAhPSBudWxsKSB7XG5cdFx0XHRyZXR1cm4gJ3NraXA6IOODleOCqeODreODvOino+mZpOOBl+OCiOOBhuOBqOOBl+OBpuOBhOOCi+ODpuODvOOCtuODvOOBr+ODreODvOOCq+ODq+ODpuODvOOCtuODvOOBp+OBr+OBguOCiuOBvuOBm+OCkyc7XG5cdFx0fVxuXG5cdFx0Y29uc3QgcmVxdWVzdEV4aXN0ID0gYXdhaXQgdGhpcy5mb2xsb3dSZXF1ZXN0c1JlcG9zaXRvcnkuZXhpc3RzKHtcblx0XHRcdHdoZXJlOiB7XG5cdFx0XHRcdGZvbGxvd2VySWQ6IGFjdG9yLmlkLFxuXHRcdFx0XHRmb2xsb3dlZUlkOiBmb2xsb3dlZS5pZCxcblx0XHRcdH0sXG5cdFx0fSk7XG5cblx0XHRjb25zdCBpc0ZvbGxvd2luZyA9IGF3YWl0IHRoaXMuZm9sbG93aW5nc1JlcG9zaXRvcnkuZXhpc3RzKHtcblx0XHRcdHdoZXJlOiB7XG5cdFx0XHRcdGZvbGxvd2VySWQ6IGFjdG9yLmlkLFxuXHRcdFx0XHRmb2xsb3dlZUlkOiBmb2xsb3dlZS5pZCxcblx0XHRcdH0sXG5cdFx0fSk7XG5cblx0XHRpZiAocmVxdWVzdEV4aXN0KSB7XG5cdFx0XHRhd2FpdCB0aGlzLnVzZXJGb2xsb3dpbmdTZXJ2aWNlLmNhbmNlbEZvbGxvd1JlcXVlc3QoZm9sbG93ZWUsIGFjdG9yKTtcblx0XHRcdHJldHVybiAnb2s6IGZvbGxvdyByZXF1ZXN0IGNhbmNlbGVkJztcblx0XHR9XG5cblx0XHRpZiAoaXNGb2xsb3dpbmcpIHtcblx0XHRcdGF3YWl0IHRoaXMudXNlckZvbGxvd2luZ1NlcnZpY2UudW5mb2xsb3coYWN0b3IsIGZvbGxvd2VlKTtcblx0XHRcdHJldHVybiAnb2s6IHVuZm9sbG93ZWQnO1xuXHRcdH1cblxuXHRcdHJldHVybiAnc2tpcDog44Oq44Kv44Ko44K544OI44KC44OV44Kp44Ot44O844KC44GV44KM44Gm44GE44Gq44GEJztcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwcml2YXRlIGFzeW5jIHVuZG9MaWtlKGFjdG9yOiBNaVJlbW90ZVVzZXIsIGFjdGl2aXR5OiBJTGlrZSk6IFByb21pc2U8c3RyaW5nPiB7XG5cdFx0Y29uc3QgdGFyZ2V0VXJpID0gZ2V0QXBJZChhY3Rpdml0eS5vYmplY3QpO1xuXG5cdFx0Y29uc3Qgbm90ZSA9IGF3YWl0IHRoaXMuYXBOb3RlU2VydmljZS5mZXRjaE5vdGUodGFyZ2V0VXJpKTtcblx0XHRpZiAoIW5vdGUpIHJldHVybiBgc2tpcDogdGFyZ2V0IG5vdGUgbm90IGZvdW5kICR7dGFyZ2V0VXJpfWA7XG5cblx0XHRhd2FpdCB0aGlzLnJlYWN0aW9uU2VydmljZS5kZWxldGUoYWN0b3IsIG5vdGUpLmNhdGNoKGUgPT4ge1xuXHRcdFx0aWYgKGUuaWQgPT09ICc2MDUyN2VjOS1iNGNiLTRhODgtYTZiZC0zMmQzYWQyNjgxN2QnKSByZXR1cm47XG5cdFx0XHR0aHJvdyBlO1xuXHRcdH0pO1xuXG5cdFx0cmV0dXJuICdvayc7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHJpdmF0ZSBhc3luYyB1cGRhdGUoYWN0b3I6IE1pUmVtb3RlVXNlciwgYWN0aXZpdHk6IElVcGRhdGUsIHJlc29sdmVyPzogUmVzb2x2ZXIpOiBQcm9taXNlPHN0cmluZz4ge1xuXHRcdGlmIChhY3Rvci51cmkgIT09IGFjdGl2aXR5LmFjdG9yKSB7XG5cdFx0XHRyZXR1cm4gJ3NraXA6IGludmFsaWQgYWN0b3InO1xuXHRcdH1cblxuXHRcdHRoaXMubG9nZ2VyLmRlYnVnKCdVcGRhdGUnKTtcblxuXHRcdC8vIGVzbGludC1kaXNhYmxlLW5leHQtbGluZSBuby1wYXJhbS1yZWFzc2lnblxuXHRcdHJlc29sdmVyID8/PSBhd2FpdCB0aGlzLmFwUmVzb2x2ZXJTZXJ2aWNlLmNyZWF0ZVJlc29sdmVyKCk7XG5cblx0XHRjb25zdCBvYmplY3QgPSBhd2FpdCByZXNvbHZlci5yZXNvbHZlKGFjdGl2aXR5Lm9iamVjdCkuY2F0Y2goZSA9PiB7XG5cdFx0XHR0aGlzLmxvZ2dlci5lcnJvcihgUmVzb2x1dGlvbiBmYWlsZWQ6ICR7ZX1gKTtcblx0XHRcdHRocm93IGU7XG5cdFx0fSk7XG5cblx0XHRpZiAoaXNBY3RvcihvYmplY3QpKSB7XG5cdFx0XHRhd2FpdCB0aGlzLmFwUGVyc29uU2VydmljZS51cGRhdGVQZXJzb24oYWN0b3IudXJpLCByZXNvbHZlciwgb2JqZWN0KTtcblx0XHRcdHJldHVybiAnb2s6IFBlcnNvbiB1cGRhdGVkJztcblx0XHR9IGVsc2UgaWYgKGdldEFwVHlwZShvYmplY3QpID09PSAnUXVlc3Rpb24nKSB7XG5cdFx0XHRhd2FpdCB0aGlzLmFwUXVlc3Rpb25TZXJ2aWNlLnVwZGF0ZVF1ZXN0aW9uKG9iamVjdCwgYWN0b3IsIHJlc29sdmVyKS5jYXRjaChlcnIgPT4gY29uc29sZS5lcnJvcihlcnIpKTtcblx0XHRcdHJldHVybiAnb2s6IFF1ZXN0aW9uIHVwZGF0ZWQnO1xuXHRcdH0gZWxzZSB7XG5cdFx0XHRyZXR1cm4gYHNraXA6IFVua25vd24gdHlwZTogJHtnZXRBcFR5cGUob2JqZWN0KX1gO1xuXHRcdH1cblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwcml2YXRlIGFzeW5jIG1vdmUoYWN0b3I6IE1pUmVtb3RlVXNlciwgYWN0aXZpdHk6IElNb3ZlLCByZXNvbHZlcj86IFJlc29sdmVyKTogUHJvbWlzZTxzdHJpbmc+IHtcblx0XHQvLyBmZXRjaCB0aGUgbmV3IGFuZCBvbGQgYWNjb3VudHNcblx0XHRjb25zdCB0YXJnZXRVcmkgPSBnZXRBcEhyZWZOdWxsYWJsZShhY3Rpdml0eS50YXJnZXQpO1xuXHRcdGlmICghdGFyZ2V0VXJpKSByZXR1cm4gJ3NraXA6IGludmFsaWQgYWN0aXZpdHkgdGFyZ2V0JztcblxuXHRcdHJldHVybiBhd2FpdCB0aGlzLmFwUGVyc29uU2VydmljZS51cGRhdGVQZXJzb24oYWN0b3IudXJpLCByZXNvbHZlcikgPz8gJ3NraXA6IG5vdGhpbmcgdG8gZG8nO1xuXHR9XG59XG4iXSwibmFtZXMiOlsiSW5qZWN0IiwiSW5qZWN0YWJsZSIsIkluIiwiUmVkaXMiLCJESSIsIlVzZXJGb2xsb3dpbmdTZXJ2aWNlIiwiUmVhY3Rpb25TZXJ2aWNlIiwiUmVsYXlTZXJ2aWNlIiwiTm90ZVBpbmluZ1NlcnZpY2UiLCJVc2VyQmxvY2tpbmdTZXJ2aWNlIiwiTm90ZURlbGV0ZVNlcnZpY2UiLCJOb3RlQ3JlYXRlU2VydmljZSIsImFjcXVpcmVBcE9iamVjdExvY2siLCJjb25jYXQiLCJ0b0FycmF5IiwidG9TaW5nbGUiLCJ1bmlxdWUiLCJJZFNlcnZpY2UiLCJTdGF0dXNFcnJvciIsIlV0aWxpdHlTZXJ2aWNlIiwiTm90ZUVudGl0eVNlcnZpY2UiLCJVc2VyRW50aXR5U2VydmljZSIsIlF1ZXVlU2VydmljZSIsImJpbmRUaGlzIiwiR2xvYmFsRXZlbnRTZXJ2aWNlIiwiQWJ1c2VSZXBvcnRTZXJ2aWNlIiwiSWRlbnRpZmlhYmxlRXJyb3IiLCJnZXRBcEhyZWZOdWxsYWJsZSIsImdldEFwSWQiLCJnZXRBcElkcyIsImdldEFwVHlwZSIsImlzQWNjZXB0IiwiaXNBY3RvciIsImlzQWRkIiwiaXNBbm5vdW5jZSIsImlzQmxvY2siLCJpc0NvbGxlY3Rpb24iLCJpc0NvbGxlY3Rpb25Pck9yZGVyZWRDb2xsZWN0aW9uIiwiaXNDcmVhdGUiLCJpc0RlbGV0ZSIsImlzRmxhZyIsImlzRm9sbG93IiwiaXNMaWtlIiwiaXNNb3ZlIiwiaXNQb3N0IiwiaXNSZWplY3QiLCJpc1JlbW92ZSIsImlzVG9tYnN0b25lIiwiaXNVbmRvIiwiaXNVcGRhdGUiLCJ2YWxpZEFjdG9yIiwidmFsaWRQb3N0IiwiQXBOb3RlU2VydmljZSIsIkFwTG9nZ2VyU2VydmljZSIsIkFwRGJSZXNvbHZlclNlcnZpY2UiLCJBcFJlc29sdmVyU2VydmljZSIsIkFwQXVkaWVuY2VTZXJ2aWNlIiwiQXBQZXJzb25TZXJ2aWNlIiwiQXBRdWVzdGlvblNlcnZpY2UiLCJBcEluYm94U2VydmljZSIsImxvZ2dlciIsImNvbmZpZyIsInJlZGlzQ2xpZW50IiwidXNlcnNSZXBvc2l0b3J5Iiwibm90ZXNSZXBvc2l0b3J5IiwiZm9sbG93aW5nc1JlcG9zaXRvcnkiLCJmb2xsb3dSZXF1ZXN0c1JlcG9zaXRvcnkiLCJ1c2VyRW50aXR5U2VydmljZSIsIm5vdGVFbnRpdHlTZXJ2aWNlIiwidXRpbGl0eVNlcnZpY2UiLCJpZFNlcnZpY2UiLCJhYnVzZVJlcG9ydFNlcnZpY2UiLCJ1c2VyRm9sbG93aW5nU2VydmljZSIsImFwQXVkaWVuY2VTZXJ2aWNlIiwicmVhY3Rpb25TZXJ2aWNlIiwicmVsYXlTZXJ2aWNlIiwibm90ZVBpbmluZ1NlcnZpY2UiLCJ1c2VyQmxvY2tpbmdTZXJ2aWNlIiwibm90ZUNyZWF0ZVNlcnZpY2UiLCJub3RlRGVsZXRlU2VydmljZSIsImFwUmVzb2x2ZXJTZXJ2aWNlIiwiYXBEYlJlc29sdmVyU2VydmljZSIsImFwTG9nZ2VyU2VydmljZSIsImFwTm90ZVNlcnZpY2UiLCJhcFBlcnNvblNlcnZpY2UiLCJhcFF1ZXN0aW9uU2VydmljZSIsInF1ZXVlU2VydmljZSIsImdsb2JhbEV2ZW50U2VydmljZSIsInBlcmZvcm1BY3Rpdml0eSIsImFjdG9yIiwiYWN0aXZpdHkiLCJyZXNvbHZlciIsInJlc3VsdCIsInVuZGVmaW5lZCIsInJlc3VsdHMiLCJjcmVhdGVSZXNvbHZlciIsIml0ZW1zIiwib3JkZXJlZEl0ZW1zIiwibGVuZ3RoIiwiZ2V0UmVjdXJzaW9uTGltaXQiLCJFcnJvciIsImV4dHJhY3REYkhvc3QiLCJ1cmkiLCJpdGVtIiwiYWN0IiwicmVzb2x2ZSIsImlkIiwiZGVidWciLCJwdXNoIiwicGVyZm9ybU9uZUFjdGl2aXR5IiwiZXJyIiwiZXJyb3IiLCJoYXNSZWFzb24iLCJzb21lIiwicmVhc29uIiwic3RhcnRzV2l0aCIsIm1hcCIsImpvaW4iLCJsYXN0RmV0Y2hlZEF0IiwiRGF0ZSIsIm5vdyIsImdldFRpbWUiLCJzZXRJbW1lZGlhdGUiLCJ1cGRhdGVQZXJzb24iLCJpc1N1c3BlbmRlZCIsImNyZWF0ZSIsImRlbGV0ZSIsInVwZGF0ZSIsImZvbGxvdyIsImFjY2VwdCIsInJlamVjdCIsImFkZCIsInJlbW92ZSIsImFubm91bmNlIiwibGlrZSIsInVuZG8iLCJibG9jayIsImZsYWciLCJtb3ZlIiwidHlwZSIsImZvbGxvd2VlIiwiZ2V0VXNlckZyb21BcElkIiwib2JqZWN0IiwiaG9zdCIsInJlcXVlc3RJZCIsInRhcmdldFVyaSIsIm5vdGUiLCJmZXRjaE5vdGUiLCJleHRyYWN0RW1vamlzIiwidGFnIiwiY2F0Y2giLCJfbWlzc2tleV9yZWFjdGlvbiIsImNvbnRlbnQiLCJuYW1lIiwiaW5mbyIsImFjY2VwdEZvbGxvdyIsImZvbGxvd2VyIiwibWF0Y2giLCJyZWxheUFjY2VwdGVkIiwiYWNjZXB0Rm9sbG93UmVxdWVzdCIsInRhcmdldCIsImZlYXR1cmVkIiwicmVzb2x2ZU5vdGUiLCJhZGRQaW5uZWQiLCJlIiwiYW5ub3VuY2VOb3RlIiwiaXNGZWRlcmF0aW9uQWxsb3dlZFVyaSIsInVubG9jayIsImV4aXN0IiwicmVub3RlIiwiaXNSZXRyeWFibGUiLCJzdGF0dXNDb2RlIiwiaXNWaXNpYmxlRm9yTWUiLCJhY3Rpdml0eUF1ZGllbmNlIiwicGFyc2VBdWRpZW5jZSIsInRvIiwiY2MiLCJjcmVhdGVkQXQiLCJwdWJsaXNoZWQiLCJwYXJzZSIsImRhdGUiLCJ2aXNpYmlsaXR5IiwidmlzaWJsZVVzZXJzIiwiYmxvY2tlZSIsImZpbmRPbmVCeU9yRmFpbCIsImF0dHJpYnV0ZWRUbyIsImNyZWF0ZU5vdGUiLCJzaWxlbnQiLCJmb3JtZXJUeXBlIiwiaW5jbHVkZXMiLCJkZWxldGVOb3RlIiwiZGVsZXRlQWN0b3IiLCJpc0RlbGV0ZWQiLCJhZmZlY3RlZCIsImpvYiIsImNyZWF0ZURlbGV0ZUFjY291bnRKb2IiLCJwdWJsaXNoSW50ZXJuYWxFdmVudCIsImdldE5vdGVGcm9tQXBJZCIsInVzZXJJZCIsInVyaXMiLCJ1c2VySWRzIiwiZmlsdGVyIiwidXJsIiwic3BsaXQiLCJhdCIsIngiLCJ1c2VycyIsImZpbmRCeSIsInJlcG9ydCIsInRhcmdldFVzZXJJZCIsInRhcmdldFVzZXJIb3N0IiwicmVwb3J0ZXJJZCIsInJlcG9ydGVySG9zdCIsImNvbW1lbnQiLCJKU09OIiwic3RyaW5naWZ5IiwicmVqZWN0Rm9sbG93IiwiaXNMb2NhbFVzZXIiLCJyZWxheVJlamVjdGVkIiwicmVtb3RlUmVqZWN0IiwicmVtb3ZlUGlubmVkIiwidW5kb0ZvbGxvdyIsInVuZG9CbG9jayIsInVuZG9MaWtlIiwidW5kb0Fubm91bmNlIiwidW5kb0FjY2VwdCIsImlzRm9sbG93aW5nIiwiZXhpc3RzIiwid2hlcmUiLCJmb2xsb3dlcklkIiwiZm9sbG93ZWVJZCIsInVuZm9sbG93IiwiZmluZE9uZUJ5IiwidW5ibG9jayIsInJlcXVlc3RFeGlzdCIsImNhbmNlbEZvbGxvd1JlcXVlc3QiLCJ1cGRhdGVRdWVzdGlvbiIsImNvbnNvbGUiLCJyZWRpcyJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxNQUFNLEVBQUVDLFVBQVUsUUFBUSxpQkFBaUI7QUFDcEQsU0FBU0MsRUFBRSxRQUFRLFVBQVU7QUFDN0IsWUFBWUMsV0FBVyxVQUFVO0FBQ2pDLFNBQVNDLEVBQUUsUUFBUSxzQkFBa0I7QUFFckMsU0FBU0Msb0JBQW9CLFFBQVEsNkJBQWlDO0FBQ3RFLFNBQVNDLGVBQWUsUUFBUSx3QkFBNEI7QUFDNUQsU0FBU0MsWUFBWSxRQUFRLHFCQUF5QjtBQUN0RCxTQUFTQyxpQkFBaUIsUUFBUSwwQkFBOEI7QUFDaEUsU0FBU0MsbUJBQW1CLFFBQVEsNEJBQWdDO0FBQ3BFLFNBQVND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TUFBTWEsR0FBRyxLQUFLWixTQUFTRCxLQUFLLEVBQUU7WUFDakMsT0FBTztRQUNSO1FBRUEsSUFBSSxDQUFDN0IsTUFBTSxDQUFDK0MsS0FBSyxDQUFDO1FBRWxCLDZDQUE2QztRQUM3Q2hCLGFBQWEsTUFBTSxJQUFJLENBQUNYLGlCQUFpQixDQUFDZSxjQUFjO1FBRXhELE1BQU0rQyxTQUFTLE1BQU1uRCxTQUFTYyxPQUFPLENBQUNmLFNBQVNvRCxNQUFNLEVBQUVRLEtBQUssQ0FBQ2MsQ0FBQUE7WUFDNUQsSUFBSSxDQUFDeEcsTUFBTSxDQUFDbUQsS0FBSyxDQUFDLENBQUMsbUJBQW1CLEVBQUVxRCxHQUFHO1lBQzNDLE1BQU1BO1FBQ1A7UUFFQSxJQUFJcEksUUFBUThHLFNBQVM7WUFDcEIsTUFBTSxJQUFJLENBQUMxRCxlQUFlLENBQUN1QyxZQUFZLENBQUNsQyxNQUFNYSxHQUFHLEVBQUVYLFVBQVVtRDtZQUM3RCxPQUFPO1FBQ1IsT0FBTyxJQUFJaEgsVUFBVWdILFlBQVksWUFBWTtZQUM1QyxNQUFNLElBQUksQ0FBQ3pELGlCQUFpQixDQUFDdUosY0FBYyxDQUFDOUYsUUFBUXJELE9BQU9FLFVBQVUyRCxLQUFLLENBQUN4QyxDQUFBQSxNQUFPK0gsUUFBUTlILEtBQUssQ0FBQ0Q7WUFDaEcsT0FBTztRQUNSLE9BQU87WUFDTixPQUFPLENBQUMsb0JBQW9CLEVBQUVoRixVQUFVZ0gsU0FBUztRQUNsRDtJQUNEO0lBRUEsTUFDY0osS0FBS2pELEtBQW1CLEVBQUVDLFFBQWUsRUFBRUMsUUFBbUIsRUFBbUI7UUFDOUYsaUNBQWlDO1FBQ2pDLE1BQU1zRCxZQUFZdEgsa0JBQWtCK0QsU0FBU3NFLE1BQU07UUFDbkQsSUFBSSxDQUFDZixXQUFXLE9BQU87UUFFdkIsT0FBTyxNQUFNLElBQUksQ0FBQzdELGVBQWUsQ0FBQ3VDLFlBQVksQ0FBQ2xDLE1BQU1hLEdBQUcsRUFBRVgsYUFBYTtJQUN4RTtBQUNEOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OzJCQWx2QmE5QjsyQkFHQWlMOzJCQUdBL0s7MkJBR0FDOzJCQUdBQzsyQkFHQUM7Ozs7cURBWGdCLHVDQUFBIn0=