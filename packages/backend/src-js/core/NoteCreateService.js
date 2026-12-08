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
 */ import { setImmediate } from "node:timers/promises";
import * as mfm from "mfm-js";
import { In, DataSource, IsNull, LessThan } from "typeorm";
import * as Redis from "ioredis";
import { Inject, Injectable } from "@nestjs/common";
import { extractMentions } from "../misc/extract-mentions.js";
import { extractCustomEmojisFromMfm } from "../misc/extract-custom-emojis-from-mfm.js";
import { extractHashtags } from "../misc/extract-hashtags.js";
import { MiNote } from "../models/Note.js";
import { concat } from "../misc/prelude/array.js";
import { IdService } from "./IdService.js";
import { MiPoll } from "../models/Poll.js";
import { isDuplicateKeyValueError } from "../misc/is-duplicate-key-value-error.js";
import { normalizeForSearch } from "../misc/normalize-for-search.js";
import { RelayService } from "./RelayService.js";
import { FederatedInstanceService } from "./FederatedInstanceService.js";
import { DI } from "../di-symbols.js";
import NotesChart from "./chart/charts/notes.js";
import PerUserNotesChart from "./chart/charts/per-user-notes.js";
import InstanceChart from "./chart/charts/instance.js";
import ActiveUsersChart from "./chart/charts/active-users.js";
import { GlobalEventService } from "./GlobalEventService.js";
import { NotificationService } from "./NotificationService.js";
import { UserWebhookService } from "./UserWebhookService.js";
import { HashtagService } from "./HashtagService.js";
import { AntennaService } from "./AntennaService.js";
import { QueueService } from "./QueueService.js";
import { NoteEntityService } from "./entities/NoteEntityService.js";
import { UserEntityService } from "./entities/UserEntityService.js";
import { ApRendererService } from "./activitypub/ApRendererService.js";
import { ApDeliverManagerService } from "./activitypub/ApDeliverManagerService.js";
import { RemoteUserResolveService } from "./RemoteUserResolveService.js";
import { bindThis } from "../decorators.js";
import { DB_MAX_NOTE_TEXT_LENGTH } from "../const.js";
import { RoleService } from "./RoleService.js";
import { SearchService } from "./SearchService.js";
import { FeaturedService } from "./FeaturedService.js";
import { FanoutTimelineService } from "./FanoutTimelineService.js";
import { UtilityService } from "./UtilityService.js";
import { UserBlockingService } from "./UserBlockingService.js";
import { isReply } from "../misc/is-reply.js";
import { trackPromise } from "../misc/promise-tracker.js";
import { IdentifiableError } from "../misc/identifiable-error.js";
import { CollapsedQueue } from "../misc/collapsed-queue.js";
import { CacheService } from "./CacheService.js";
import { isQuote, isRenote } from "../misc/is-renote.js";
class NotificationManager {
    mutingsRepository;
    notificationService;
    notifier;
    note;
    queue;
    constructor(mutingsRepository, notificationService, notifier, note){
        this.mutingsRepository = mutingsRepository;
        this.notificationService = notificationService;
        this.notifier = notifier;
        this.note = note;
        this.queue = [];
    }
    push(notifiee, reason) {
        // 自分自身へは通知しない
        if (this.notifier.id === notifiee) return;
        const exist = this.queue.find((x)=>x.target === notifiee);
        if (exist) {
            // 「メンションされているかつ返信されている」場合は、メンションとしての通知ではなく返信としての通知にする
            if (reason !== 'mention') {
                exist.reason = reason;
            }
        } else {
            this.queue.push({
                reason: reason,
                target: notifiee
            });
        }
    }
    async notify() {
        for (const x of this.queue){
            if (x.reason === 'renote') {
                this.notificationService.createNotification(x.target, 'renote', {
                    noteId: this.note.id,
                    targetNoteId: this.note.renoteId
                }, this.notifier.id);
            } else {
                this.notificationService.createNotification(x.target, x.reason, {
                    noteId: this.note.id
                }, this.notifier.id);
            }
        }
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        typeof NotificationType === "undefined" ? Object : NotificationType
    ]),
    _ts_metadata("design:returntype", void 0)
], NotificationManager.prototype, "push", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", []),
    _ts_metadata("design:returntype", Promise)
], NotificationManager.prototype, "notify", null);
export class NoteCreateService {
    config;
    meta;
    db;
    redisForTimelines;
    usersRepository;
    notesRepository;
    mutingsRepository;
    instancesRepository;
    userProfilesRepository;
    userListMembershipsRepository;
    channelsRepository;
    noteThreadMutingsRepository;
    followingsRepository;
    channelFollowingsRepository;
    blockingsRepository;
    driveFilesRepository;
    userEntityService;
    noteEntityService;
    idService;
    globalEventService;
    queueService;
    fanoutTimelineService;
    notificationService;
    relayService;
    federatedInstanceService;
    hashtagService;
    antennaService;
    webhookService;
    featuredService;
    remoteUserResolveService;
    apDeliverManagerService;
    apRendererService;
    roleService;
    searchService;
    notesChart;
    perUserNotesChart;
    activeUsersChart;
    instanceChart;
    utilityService;
    userBlockingService;
    cacheService;
    #shutdownController = new AbortController();
    updateNotesCountQueue;
    constructor(config, meta, db, redisForTimelines, usersRepository, notesRepository, mutingsRepository, instancesRepository, userProfilesRepository, userListMembershipsRepository, channelsRepository, noteThreadMutingsRepository, followingsRepository, channelFollowingsRepository, blockingsRepository, driveFilesRepository, userEntityService, noteEntityService, idService, globalEventService, queueService, fanoutTimelineService, notificationService, relayService, federatedInstanceService, hashtagService, antennaService, webhookService, featuredService, remoteUserResolveService, apDeliverManagerService, apRendererService, roleService, searchService, notesChart, perUserNotesChart, activeUsersChart, instanceChart, utilityService, userBlockingService, cacheService){
        this.config = config;
        this.meta = meta;
        this.db = db;
        this.redisForTimelines = redisForTimelines;
        this.usersRepository = usersRepository;
        this.notesRepository = notesRepository;
        this.mutingsRepository = mutingsRepository;
        this.instancesRepository = instancesRepository;
        this.userProfilesRepository = userProfilesRepository;
        this.userListMembershipsRepository = userListMembershipsRepository;
        this.channelsRepository = channelsRepository;
        this.noteThreadMutingsRepository = noteThreadMutingsRepository;
        this.followingsRepository = followingsRepository;
        this.channelFollowingsRepository = channelFollowingsRepository;
        this.blockingsRepository = blockingsRepository;
        this.driveFilesRepository = driveFilesRepository;
        this.userEntityService = userEntityService;
        this.noteEntityService = noteEntityService;
        this.idService = idService;
        this.globalEventService = globalEventService;
        this.queueService = queueService;
        this.fanoutTimelineService = fanoutTimelineService;
        this.notificationService = notificationService;
        this.relayService = relayService;
        this.federatedInstanceService = federatedInstanceService;
        this.hashtagService = hashtagService;
        this.antennaService = antennaService;
        this.webhookService = webhookService;
        this.featuredService = featuredService;
        this.remoteUserResolveService = remoteUserResolveService;
        this.apDeliverManagerService = apDeliverManagerService;
        this.apRendererService = apRendererService;
        this.roleService = roleService;
        this.searchService = searchService;
        this.notesChart = notesChart;
        this.perUserNotesChart = perUserNotesChart;
        this.activeUsersChart = activeUsersChart;
        this.instanceChart = instanceChart;
        this.utilityService = utilityService;
        this.userBlockingService = userBlockingService;
        this.cacheService = cacheService;
        this.updateNotesCountQueue = new CollapsedQueue(process.env.NODE_ENV !== 'test' ? 60 * 1000 * 5 : 0, this.collapseNotesCount, this.performUpdateNotesCount);
    }
    async fetchAndCreate(user, data) {
        const visibleUsers = data.visibleUserIds.length > 0 ? await this.usersRepository.findBy({
            id: In(data.visibleUserIds)
        }) : [];
        let files = [];
        if (data.fileIds.length > 0) {
            files = await this.driveFilesRepository.createQueryBuilder('file').where('file.userId = :userId AND file.id IN (:...fileIds)', {
                userId: user.id,
                fileIds: data.fileIds
            }).orderBy('array_position(ARRAY[:...fileIds], "id"::text)').setParameters({
                fileIds: data.fileIds
            }).getMany();
            if (files.length !== data.fileIds.length) {
                throw new IdentifiableError('801c046c-5bf5-4234-ad2b-e78fc20a2ac7', 'No such file');
            }
        }
        let renote = null;
        if (data.renoteId != null) {
            // Fetch renote to note
            renote = await this.notesRepository.findOne({
                where: {
                    id: data.renoteId
                },
                relations: [
                    'user',
                    'renote',
                    'reply'
                ]
            });
            if (renote == null) {
                throw new IdentifiableError('53983c56-e163-45a6-942f-4ddc485d4290', 'No such renote target');
            } else if (isRenote(renote) && !isQuote(renote)) {
                throw new IdentifiableError('bde24c37-121f-4e7d-980d-cec52f599f02', 'Cannot renote pure renote');
            }
            // Check blocking
            if (renote.userId !== user.id) {
                const blockExist = await this.blockingsRepository.exists({
                    where: {
                        blockerId: renote.userId,
                        blockeeId: user.id
                    }
                });
                if (blockExist) {
                    throw new IdentifiableError('2b4fe776-4414-4a2d-ae39-f3418b8fd4d3', 'You have been blocked by the user');
                }
            }
            if (renote.visibility === 'followers' && renote.userId !== user.id) {
                // 他人のfollowers noteはreject
                throw new IdentifiableError('90b9d6f0-893a-4fef-b0f1-e9a33989f71a', 'Renote target visibility');
            } else if (renote.visibility === 'specified') {
                // specified / direct noteはreject
                throw new IdentifiableError('48d7a997-da5c-4716-b3c3-92db3f37bf7d', 'Renote target visibility');
            }
            if (renote.channelId && renote.channelId !== data.channelId) {
                // チャンネルのノートに対しリノート要求がきたとき、チャンネル外へのリノート可否をチェック
                // リノートのユースケースのうち、チャンネル内→チャンネル外は少数だと考えられるため、JOINはせず必要な時に都度取得する
                const renoteChannel = await this.channelsRepository.findOneBy({
                    id: renote.channelId
                });
                if (renoteChannel == null) {
                    // リノートしたいノートが書き込まれているチャンネルが無い
                    throw new IdentifiableError('b060f9a6-8909-4080-9e0b-94d9fa6f6a77', 'No such channel');
                } else if (!renoteChannel.allowRenoteToExternal) {
                    // リノート作成のリクエストだが、対象チャンネルがリノート禁止だった場合
                    throw new IdentifiableError('7e435f4a-780d-4cfc-a15a-42519bd6fb67', 'Channel does not allow renote to external');
                }
            }
        }
        let reply = null;
        if (data.replyId != null) {
            // Fetch reply
            reply = await this.notesRepository.findOne({
                where: {
                    id: data.replyId
                },
                relations: [
                    'user'
                ]
            });
            if (reply == null) {
                throw new IdentifiableError('60142edb-1519-408e-926d-4f108d27bee0', 'No such reply target');
            } else if (isRenote(reply) && !isQuote(reply)) {
                throw new IdentifiableError('f089e4e2-c0e7-4f60-8a23-e5a6bf786b36', 'Cannot reply to pure renote');
            } else if (!await this.noteEntityService.isVisibleForMe(reply, user.id)) {
                throw new IdentifiableError('11cd37b3-a411-4f77-8633-c580ce6a8dce', 'No such reply target');
            } else if (reply.visibility === 'specified' && data.visibility !== 'specified') {
                throw new IdentifiableError('ced780a1-2012-4caf-bc7e-a95a291294cb', 'Cannot reply to specified note with different visibility');
            }
            // Check blocking
            if (reply.userId !== user.id) {
                const blockExist = await this.blockingsRepository.exists({
                    where: {
                        blockerId: reply.userId,
                        blockeeId: user.id
                    }
                });
                if (blockExist) {
                    throw new IdentifiableError('b0df6025-f2e8-44b4-a26a-17ad99104612', 'You have been blocked by the user');
                }
            }
        }
        if (data.poll) {
            if (data.poll.expiresAt != null) {
                if (data.poll.expiresAt.getTime() < Date.now()) {
                    throw new IdentifiableError('0c11c11e-0c8d-48e7-822c-76ccef660068', 'Poll expiration must be future time');
                }
            }
        }
        let channel = null;
        if (data.channelId != null) {
            channel = await this.channelsRepository.findOneBy({
                id: data.channelId,
                isArchived: false
            });
            if (channel == null) {
                throw new IdentifiableError('bfa3905b-25f5-4894-b430-da331a490e4b', 'No such channel');
            }
        }
        return this.create(user, {
            createdAt: data.createdAt,
            files: files,
            poll: data.poll,
            text: data.text,
            reply,
            renote,
            cw: data.cw,
            localOnly: data.localOnly,
            reactionAcceptance: data.reactionAcceptance,
            visibility: data.visibility,
            visibleUsers,
            channel,
            apMentions: data.apMentions,
            apHashtags: data.apHashtags,
            apEmojis: data.apEmojis
        });
    }
    async create(user, data, silent = false) {
        // チャンネル外にリプライしたら対象のスコープに合わせる
        // (クライアントサイドでやっても良い処理だと思うけどとりあえずサーバーサイドで)
        if (data.reply && data.channel && data.reply.channelId !== data.channel.id) {
            if (data.reply.channelId) {
                data.channel = await this.channelsRepository.findOneBy({
                    id: data.reply.channelId
                });
            } else {
                data.channel = null;
            }
        }
        // チャンネル内にリプライしたら対象のスコープに合わせる
        // (クライアントサイドでやっても良い処理だと思うけどとりあえずサーバーサイドで)
        if (data.reply && data.channel == null && data.reply.channelId) {
            data.channel = await this.channelsRepository.findOneBy({
                id: data.reply.channelId
            });
        }
        if (data.createdAt == null) data.createdAt = new Date();
        if (data.visibility == null) data.visibility = 'public';
        if (data.localOnly == null) data.localOnly = false;
        if (data.channel != null) data.visibility = 'public';
        if (data.channel != null) data.visibleUsers = [];
        if (data.channel != null) data.localOnly = true;
        if (data.visibility === 'public' && data.channel == null) {
            const sensitiveWords = this.meta.sensitiveWords;
            if (this.utilityService.isKeyWordIncluded(data.cw ?? data.text ?? '', sensitiveWords)) {
                data.visibility = 'home';
            } else if ((await this.roleService.getUserPolicies(user.id)).canPublicNote === false) {
                data.visibility = 'home';
            }
        }
        const hasProhibitedWords = this.checkProhibitedWordsContain({
            cw: data.cw,
            text: data.text,
            pollChoices: data.poll?.choices
        }, this.meta.prohibitedWords);
        if (hasProhibitedWords) {
            throw new IdentifiableError('689ee33f-f97c-479a-ac49-1b9f8140af99', 'Note contains prohibited words');
        }
        const inSilencedInstance = this.utilityService.isSilencedHost(this.meta.silencedHosts, user.host);
        if (data.visibility === 'public' && inSilencedInstance && user.host !== null) {
            data.visibility = 'home';
        }
        if (data.renote) {
            switch(data.renote.visibility){
                case 'public':
                    break;
                case 'home':
                    // home noteはhome以下にrenote可能
                    if (data.visibility === 'public') {
                        data.visibility = 'home';
                    }
                    break;
                case 'followers':
                    // 他人のfollowers noteはreject
                    if (data.renote.userId !== user.id) {
                        throw new Error('Renote target is not public or home');
                    }
                    // Renote対象がfollowersならfollowersにする
                    data.visibility = 'followers';
                    break;
                case 'specified':
                    // specified / direct noteはreject
                    throw new Error('Renote target is not public or home');
            }
        }
        // Check blocking
        if (this.isRenote(data) && !this.isQuote(data)) {
            if (data.renote.userHost === null) {
                if (data.renote.userId !== user.id) {
                    const blocked = await this.userBlockingService.checkBlocked(data.renote.userId, user.id);
                    if (blocked) {
                        throw new Error('blocked');
                    }
                }
            }
        }
        // 返信対象がpublicではないならhomeにする
        if (data.reply && data.reply.visibility !== 'public' && data.visibility === 'public') {
            data.visibility = 'home';
        }
        // ローカルのみをRenoteしたらローカルのみにする
        if (data.renote && data.renote.localOnly && data.channel == null) {
            data.localOnly = true;
        }
        // ローカルのみにリプライしたらローカルのみにする
        if (data.reply && data.reply.localOnly && data.channel == null) {
            data.localOnly = true;
        }
        if (data.text) {
            if (data.text.length > DB_MAX_NOTE_TEXT_LENGTH) {
                data.text = data.text.slice(0, DB_MAX_NOTE_TEXT_LENGTH);
            }
            data.text = data.text.trim();
            if (data.text === '') {
                data.text = null;
            }
        } else {
            data.text = null;
        }
        let tags = data.apHashtags;
        let emojis = data.apEmojis;
        let mentionedUsers = data.apMentions;
        // Parse MFM if needed
        if (!tags || !emojis || !mentionedUsers) {
            const tokens = data.text ? mfm.parse(data.text) : [];
            const cwTokens = data.cw ? mfm.parse(data.cw) : [];
            const choiceTokens = data.poll && data.poll.choices ? concat(data.poll.choices.map((choice)=>mfm.parse(choice))) : [];
            const combinedTokens = tokens.concat(cwTokens).concat(choiceTokens);
            tags = data.apHashtags ?? extractHashtags(combinedTokens);
            emojis = data.apEmojis ?? extractCustomEmojisFromMfm(combinedTokens);
            mentionedUsers = data.apMentions ?? await this.extractMentionedUsers(user, combinedTokens);
        }
        // if the host is media-silenced, custom emojis are not allowed
        if (this.utilityService.isMediaSilencedHost(this.meta.mediaSilencedHosts, user.host)) emojis = [];
        tags = tags.filter((tag)=>Array.from(tag).length <= 128).splice(0, 32);
        if (data.reply && user.id !== data.reply.userId && !mentionedUsers.some((u)=>u.id === data.reply.userId)) {
            mentionedUsers.push(await this.usersRepository.findOneByOrFail({
                id: data.reply.userId
            }));
        }
        if (data.visibility === 'specified') {
            if (data.visibleUsers == null) throw new Error('invalid param');
            for (const u of data.visibleUsers){
                if (!mentionedUsers.some((x)=>x.id === u.id)) {
                    mentionedUsers.push(u);
                }
            }
            if (data.reply && !data.visibleUsers.some((x)=>x.id === data.reply.userId)) {
                data.visibleUsers.push(await this.usersRepository.findOneByOrFail({
                    id: data.reply.userId
                }));
            }
        }
        if (mentionedUsers.length > 0 && mentionedUsers.length > (await this.roleService.getUserPolicies(user.id)).mentionLimit) {
            throw new IdentifiableError('9f466dab-c856-48cd-9e65-ff90ff750580', 'Note contains too many mentions');
        }
        const note = await this.insertNote(user, data, tags, emojis, mentionedUsers);
        setImmediate('post created', {
            signal: this.#shutdownController.signal
        }).then(()=>this.postNoteCreated(note, user, data, silent, tags, mentionedUsers), ()=>{});
        return note;
    }
    async insertNote(user, data, tags, emojis, mentionedUsers) {
        const insert = new MiNote({
            id: this.idService.gen(data.createdAt?.getTime()),
            fileIds: data.files ? data.files.map((file)=>file.id) : [],
            replyId: data.reply ? data.reply.id : null,
            renoteId: data.renote ? data.renote.id : null,
            channelId: data.channel ? data.channel.id : null,
            threadId: data.reply ? data.reply.threadId ? data.reply.threadId : data.reply.id : null,
            name: data.name,
            text: data.text,
            hasPoll: data.poll != null,
            cw: data.cw ?? null,
            tags: tags.map((tag)=>normalizeForSearch(tag)),
            emojis,
            userId: user.id,
            localOnly: data.localOnly,
            reactionAcceptance: data.reactionAcceptance ?? null,
            visibility: data.visibility,
            visibleUserIds: data.visibility === 'specified' ? data.visibleUsers ? data.visibleUsers.map((u)=>u.id) : [] : [],
            attachedFileTypes: data.files ? data.files.map((file)=>file.type) : [],
            // 以下非正規化データ
            replyUserId: data.reply ? data.reply.userId : null,
            replyUserHost: data.reply ? data.reply.userHost : null,
            renoteUserId: data.renote ? data.renote.userId : null,
            renoteUserHost: data.renote ? data.renote.userHost : null,
            renoteChannelId: data.renote ? data.renote.channelId : null,
            userHost: user.host
        });
        if (data.uri != null) insert.uri = data.uri;
        if (data.url != null) insert.url = data.url;
        // Append mentions data
        if (mentionedUsers.length > 0) {
            insert.mentions = mentionedUsers.map((u)=>u.id);
            const profiles = await this.userProfilesRepository.findBy({
                userId: In(insert.mentions)
            });
            insert.mentionedRemoteUsers = JSON.stringify(mentionedUsers.filter((u)=>this.userEntityService.isRemoteUser(u)).map((u)=>{
                const profile = profiles.find((p)=>p.userId === u.id);
                const url = profile != null ? profile.url : null;
                return {
                    uri: u.uri,
                    url: url ?? undefined,
                    username: u.username,
                    host: u.host
                };
            }));
        }
        // 投稿を作成
        try {
            if (insert.hasPoll) {
                // Start transaction
                await this.db.transaction(async (transactionalEntityManager)=>{
                    await transactionalEntityManager.insert(MiNote, insert);
                    const poll = new MiPoll({
                        noteId: insert.id,
                        choices: data.poll.choices,
                        expiresAt: data.poll.expiresAt,
                        multiple: data.poll.multiple,
                        votes: new Array(data.poll.choices.length).fill(0),
                        noteVisibility: insert.visibility,
                        userId: user.id,
                        userHost: user.host,
                        channelId: insert.channelId
                    });
                    await transactionalEntityManager.insert(MiPoll, poll);
                });
            } else {
                await this.notesRepository.insert(insert);
            }
            return {
                ...insert,
                reply: data.reply ?? null,
                renote: data.renote ?? null
            };
        } catch (e) {
            // duplicate key error
            if (isDuplicateKeyValueError(e)) {
                const err = new Error('Duplicated note');
                err.name = 'duplicated';
                throw err;
            }
            console.error(e);
            throw e;
        }
    }
    async postNoteCreated(note, user, data, silent, tags, mentionedUsers) {
        this.notesChart.update(note, true);
        if (note.visibility !== 'specified' && (this.meta.enableChartsForRemoteUser || user.host == null)) {
            this.perUserNotesChart.update(user, note, true);
        }
        // Register host
        if (this.meta.enableStatsForFederatedInstances) {
            if (this.userEntityService.isRemoteUser(user)) {
                this.federatedInstanceService.fetchOrRegister(user.host).then(async (i)=>{
                    this.updateNotesCountQueue.enqueue(i.id, 1);
                    if (this.meta.enableChartsForFederatedInstances) {
                        this.instanceChart.updateNote(i.host, note, true);
                    }
                });
            }
        }
        // ハッシュタグ更新
        if (data.visibility === 'public' || data.visibility === 'home') {
            this.hashtagService.updateHashtags(user, tags);
        }
        // Increment notes count (user)
        this.incNotesCountOfUser(user);
        this.pushToTl(note, user);
        this.antennaService.addNoteToAntennas({
            ...note,
            channel: data.channel ?? null
        }, user);
        if (data.reply) {
            this.saveReply(data.reply, note);
        }
        if (data.reply == null) {
            // TODO: キャッシュ
            this.followingsRepository.findBy({
                followeeId: user.id,
                notify: 'normal'
            }).then(async (followings)=>{
                if (note.visibility !== 'specified') {
                    const isPureRenote = this.isRenote(data) && !this.isQuote(data) ? true : false;
                    for (const following of followings){
                        // TODO: ワードミュート考慮
                        let isRenoteMuted = false;
                        if (isPureRenote) {
                            const userIdsWhoMeMutingRenotes = await this.cacheService.renoteMutingsCache.fetch(following.followerId);
                            isRenoteMuted = userIdsWhoMeMutingRenotes.has(user.id);
                        }
                        if (!isRenoteMuted) {
                            this.notificationService.createNotification(following.followerId, 'note', {
                                noteId: note.id
                            }, user.id);
                        }
                    }
                }
            });
        }
        if (data.renote && data.renote.userId !== user.id && !user.isBot) {
            this.incRenoteCount(data.renote);
        }
        if (data.poll && data.poll.expiresAt) {
            const delay = data.poll.expiresAt.getTime() - Date.now();
            this.queueService.endedPollNotificationQueue.add(note.id, {
                noteId: note.id
            }, {
                delay,
                removeOnComplete: {
                    age: 3600 * 24 * 7,
                    count: 30
                },
                removeOnFail: {
                    age: 3600 * 24 * 7,
                    count: 100
                }
            });
        }
        if (!silent) {
            if (this.userEntityService.isLocalUser(user)) this.activeUsersChart.write(user);
            // Pack the note
            const noteObj = await this.noteEntityService.pack(note, null, {
                skipHide: true,
                withReactionAndUserPairCache: true
            });
            this.globalEventService.publishNotesStream(noteObj);
            this.roleService.addNoteToRoleTimeline(noteObj);
            this.webhookService.enqueueUserWebhook(user.id, 'note', {
                note: noteObj
            });
            const nm = new NotificationManager(this.mutingsRepository, this.notificationService, user, note);
            await this.createMentionedEvents(mentionedUsers, note, nm);
            // If has in reply to note
            if (data.reply) {
                // 通知
                if (data.reply.userHost === null) {
                    const isThreadMuted = await this.noteThreadMutingsRepository.exists({
                        where: {
                            userId: data.reply.userId,
                            threadId: data.reply.threadId ?? data.reply.id
                        }
                    });
                    if (!isThreadMuted) {
                        nm.push(data.reply.userId, 'reply');
                        this.globalEventService.publishMainStream(data.reply.userId, 'reply', noteObj);
                        this.webhookService.enqueueUserWebhook(data.reply.userId, 'reply', {
                            note: noteObj
                        });
                    }
                }
            }
            // If it is renote
            if (this.isRenote(data)) {
                const type = this.isQuote(data) ? 'quote' : 'renote';
                // Notify
                if (data.renote.userHost === null) {
                    nm.push(data.renote.userId, type);
                }
                // Publish event
                if (user.id !== data.renote.userId && data.renote.userHost === null) {
                    this.globalEventService.publishMainStream(data.renote.userId, 'renote', noteObj);
                    this.webhookService.enqueueUserWebhook(data.renote.userId, 'renote', {
                        note: noteObj
                    });
                }
            }
            nm.notify();
            //#region AP deliver
            if (!data.localOnly && this.userEntityService.isLocalUser(user)) {
                (async ()=>{
                    const noteActivity = await this.renderNoteOrRenoteActivity(data, note);
                    const dm = this.apDeliverManagerService.createDeliverManager(user, noteActivity);
                    // メンションされたリモートユーザーに配送
                    for (const u of mentionedUsers.filter((u)=>this.userEntityService.isRemoteUser(u))){
                        dm.addDirectRecipe(u);
                    }
                    // 投稿がリプライかつ投稿者がローカルユーザーかつリプライ先の投稿の投稿者がリモートユーザーなら配送
                    if (data.reply && data.reply.userHost !== null) {
                        const u = await this.usersRepository.findOneBy({
                            id: data.reply.userId
                        });
                        if (u && this.userEntityService.isRemoteUser(u)) dm.addDirectRecipe(u);
                    }
                    // 投稿がRenoteかつ投稿者がローカルユーザーかつRenote元の投稿の投稿者がリモートユーザーなら配送
                    if (data.renote && data.renote.userHost !== null) {
                        const u = await this.usersRepository.findOneBy({
                            id: data.renote.userId
                        });
                        if (u && this.userEntityService.isRemoteUser(u)) dm.addDirectRecipe(u);
                    }
                    // フォロワーに配送
                    if ([
                        'public',
                        'home',
                        'followers'
                    ].includes(note.visibility)) {
                        dm.addFollowersRecipe();
                    }
                    if ([
                        'public'
                    ].includes(note.visibility)) {
                        this.relayService.deliverToRelays(user, noteActivity);
                    }
                    trackPromise(dm.execute());
                })();
            }
        //#endregion
        }
        if (data.channel) {
            this.channelsRepository.increment({
                id: data.channel.id
            }, 'notesCount', 1);
            this.channelsRepository.update(data.channel.id, {
                lastNotedAt: new Date()
            });
            this.notesRepository.countBy({
                userId: user.id,
                channelId: data.channel.id
            }).then((count)=>{
                // この処理が行われるのはノート作成後なので、ノートが一つしかなかったら最初の投稿だと判断できる
                // TODO: とはいえノートを削除して何回も投稿すればその分だけインクリメントされる雑さもあるのでどうにかしたい
                if (count === 1) {
                    this.channelsRepository.increment({
                        id: data.channel.id
                    }, 'usersCount', 1);
                }
            });
        }
        // Register to search database
        this.index(note);
    }
    isRenote(note) {
        return note.renote != null;
    }
    isQuote(note) {
        // NOTE: SYNC WITH misc/is-quote.ts
        return note.text != null || note.reply != null || note.cw != null || note.poll != null || note.files != null && note.files.length > 0;
    }
    incRenoteCount(renote) {
        this.notesRepository.createQueryBuilder().update().set({
            renoteCount: ()=>'"renoteCount" + 1'
        }).where('id = :id', {
            id: renote.id
        }).execute();
        // 30%の確率、3日以内に投稿されたノートの場合ハイライト用ランキング更新
        if (Math.random() < 0.3 && Date.now() - this.idService.parse(renote.id).date.getTime() < 1000 * 60 * 60 * 24 * 3) {
            if (renote.channelId != null) {
                if (renote.replyId == null) {
                    this.featuredService.updateInChannelNotesRanking(renote.channelId, renote.id, 5);
                }
            } else {
                if (renote.visibility === 'public' && renote.userHost == null && renote.replyId == null) {
                    this.featuredService.updateGlobalNotesRanking(renote.id, 5);
                    this.featuredService.updatePerUserNotesRanking(renote.userId, renote.id, 5);
                }
            }
        }
    }
    async createMentionedEvents(mentionedUsers, note, nm) {
        for (const u of mentionedUsers.filter((u)=>this.userEntityService.isLocalUser(u))){
            const isThreadMuted = await this.noteThreadMutingsRepository.exists({
                where: {
                    userId: u.id,
                    threadId: note.threadId ?? note.id
                }
            });
            if (isThreadMuted) {
                continue;
            }
            const detailPackedNote = await this.noteEntityService.pack(note, u, {
                detail: true
            });
            this.globalEventService.publishMainStream(u.id, 'mention', detailPackedNote);
            this.webhookService.enqueueUserWebhook(u.id, 'mention', {
                note: detailPackedNote
            });
            // Create notification
            nm.push(u.id, 'mention');
        }
    }
    saveReply(reply, note) {
        this.notesRepository.increment({
            id: reply.id
        }, 'repliesCount', 1);
    }
    async renderNoteOrRenoteActivity(data, note) {
        if (data.localOnly) return null;
        const content = this.isRenote(data) && !this.isQuote(data) ? this.apRendererService.renderAnnounce(data.renote.uri ? data.renote.uri : `${this.config.url}/notes/${data.renote.id}`, note) : this.apRendererService.renderCreate(await this.apRendererService.renderNote(note, false), note);
        return this.apRendererService.addContext(content);
    }
    index(note) {
        if (note.text == null && note.cw == null) return;
        this.searchService.indexNote(note);
    }
    incNotesCountOfUser(user) {
        this.usersRepository.createQueryBuilder().update().set({
            updatedAt: new Date(),
            notesCount: ()=>'"notesCount" + 1'
        }).where('id = :id', {
            id: user.id
        }).execute();
    }
    async extractMentionedUsers(user, tokens) {
        if (tokens == null) return [];
        const mentions = extractMentions(tokens);
        let mentionedUsers = (await Promise.all(mentions.map((m)=>this.remoteUserResolveService.resolveUser(m.username, m.host ?? user.host).catch(()=>null)))).filter((x)=>x != null);
        // Drop duplicate users
        mentionedUsers = mentionedUsers.filter((u, i, self)=>i === self.findIndex((u2)=>u.id === u2.id));
        return mentionedUsers;
    }
    async pushToTl(note, user) {
        if (!this.meta.enableFanoutTimeline) return;
        const r = this.redisForTimelines.pipeline();
        if (note.channelId) {
            this.fanoutTimelineService.push(`channelTimeline:${note.channelId}`, note.id, this.config.perChannelMaxNoteCacheCount, r);
            this.fanoutTimelineService.push(`userTimelineWithChannel:${user.id}`, note.id, note.userHost == null ? this.meta.perLocalUserUserTimelineCacheMax : this.meta.perRemoteUserUserTimelineCacheMax, r);
            const channelFollowings = await this.channelFollowingsRepository.find({
                where: {
                    followeeId: note.channelId
                },
                select: [
                    'followerId'
                ]
            });
            for (const channelFollowing of channelFollowings){
                this.fanoutTimelineService.push(`homeTimeline:${channelFollowing.followerId}`, note.id, this.meta.perUserHomeTimelineCacheMax, r);
                if (note.fileIds.length > 0) {
                    this.fanoutTimelineService.push(`homeTimelineWithFiles:${channelFollowing.followerId}`, note.id, this.meta.perUserHomeTimelineCacheMax / 2, r);
                }
            }
        } else {
            // TODO: キャッシュ？
            // eslint-disable-next-line prefer-const
            let [followings, userListMemberships] = await Promise.all([
                this.followingsRepository.find({
                    where: {
                        followeeId: user.id,
                        followerHost: IsNull(),
                        isFollowerHibernated: false
                    },
                    select: [
                        'followerId',
                        'withReplies'
                    ]
                }),
                this.userListMembershipsRepository.find({
                    where: {
                        userId: user.id
                    },
                    select: [
                        'userListId',
                        'userListUserId',
                        'withReplies'
                    ]
                })
            ]);
            if (note.visibility === 'followers') {
                // TODO: 重そうだから何とかしたい Set 使う？
                userListMemberships = userListMemberships.filter((x)=>x.userListUserId === user.id || followings.some((f)=>f.followerId === x.userListUserId));
            }
            // TODO: あまりにも数が多いと redisPipeline.exec に失敗する(理由は不明)ため、3万件程度を目安に分割して実行するようにする
            for (const following of followings){
                // 基本的にvisibleUserIdsには自身のidが含まれている前提であること
                if (note.visibility === 'specified' && !note.visibleUserIds.some((v)=>v === following.followerId)) continue;
                // 「自分自身への返信 or そのフォロワーへの返信」のどちらでもない場合
                if (isReply(note, following.followerId)) {
                    if (!following.withReplies) continue;
                }
                this.fanoutTimelineService.push(`homeTimeline:${following.followerId}`, note.id, this.meta.perUserHomeTimelineCacheMax, r);
                if (note.fileIds.length > 0) {
                    this.fanoutTimelineService.push(`homeTimelineWithFiles:${following.followerId}`, note.id, this.meta.perUserHomeTimelineCacheMax / 2, r);
                }
            }
            for (const userListMembership of userListMemberships){
                // ダイレクトのとき、そのリストが対象外のユーザーの場合
                if (note.visibility === 'specified' && note.userId !== userListMembership.userListUserId && !note.visibleUserIds.some((v)=>v === userListMembership.userListUserId)) continue;
                // 「自分自身への返信 or そのリストの作成者への返信」のどちらでもない場合
                if (isReply(note, userListMembership.userListUserId)) {
                    if (!userListMembership.withReplies) continue;
                }
                this.fanoutTimelineService.push(`userListTimeline:${userListMembership.userListId}`, note.id, this.meta.perUserListTimelineCacheMax, r);
                if (note.fileIds.length > 0) {
                    this.fanoutTimelineService.push(`userListTimelineWithFiles:${userListMembership.userListId}`, note.id, this.meta.perUserListTimelineCacheMax / 2, r);
                }
            }
            // 自分自身のHTL
            if (note.userHost == null) {
                if (note.visibility !== 'specified' || !note.visibleUserIds.some((v)=>v === user.id)) {
                    this.fanoutTimelineService.push(`homeTimeline:${user.id}`, note.id, this.meta.perUserHomeTimelineCacheMax, r);
                    if (note.fileIds.length > 0) {
                        this.fanoutTimelineService.push(`homeTimelineWithFiles:${user.id}`, note.id, this.meta.perUserHomeTimelineCacheMax / 2, r);
                    }
                }
            }
            // 自分自身以外への返信
            if (isReply(note)) {
                this.fanoutTimelineService.push(`userTimelineWithReplies:${user.id}`, note.id, note.userHost == null ? this.meta.perLocalUserUserTimelineCacheMax : this.meta.perRemoteUserUserTimelineCacheMax, r);
                if (note.visibility === 'public' && note.userHost == null) {
                    this.fanoutTimelineService.push('localTimelineWithReplies', note.id, 300, r);
                    if (note.replyUserHost == null) {
                        this.fanoutTimelineService.push(`localTimelineWithReplyTo:${note.replyUserId}`, note.id, 300 / 10, r);
                    }
                }
            } else {
                this.fanoutTimelineService.push(`userTimeline:${user.id}`, note.id, note.userHost == null ? this.meta.perLocalUserUserTimelineCacheMax : this.meta.perRemoteUserUserTimelineCacheMax, r);
                if (note.fileIds.length > 0) {
                    this.fanoutTimelineService.push(`userTimelineWithFiles:${user.id}`, note.id, note.userHost == null ? this.meta.perLocalUserUserTimelineCacheMax / 2 : this.meta.perRemoteUserUserTimelineCacheMax / 2, r);
                }
                if (note.visibility === 'public' && note.userHost == null) {
                    this.fanoutTimelineService.push('localTimeline', note.id, 1000, r);
                    if (note.fileIds.length > 0) {
                        this.fanoutTimelineService.push('localTimelineWithFiles', note.id, 500, r);
                    }
                }
            }
            if (Math.random() < 0.1) {
                process.nextTick(()=>{
                    this.checkHibernation(followings);
                });
            }
        }
        r.exec();
    }
    async checkHibernation(followings) {
        if (followings.length === 0) return;
        const shuffle = (array)=>{
            for(let i = array.length - 1; i > 0; i--){
                const j = Math.floor(Math.random() * (i + 1));
                [array[i], array[j]] = [
                    array[j],
                    array[i]
                ];
            }
            return array;
        };
        // ランダムに最大1000件サンプリング
        const samples = shuffle(followings).slice(0, Math.min(followings.length, 1000));
        const hibernatedUsers = await this.usersRepository.find({
            where: {
                id: In(samples.map((x)=>x.followerId)),
                lastActiveDate: LessThan(new Date(Date.now() - 1000 * 60 * 60 * 24 * 50))
            },
            select: [
                'id'
            ]
        });
        if (hibernatedUsers.length > 0) {
            this.usersRepository.update({
                id: In(hibernatedUsers.map((x)=>x.id))
            }, {
                isHibernated: true
            });
            this.followingsRepository.update({
                followerId: In(hibernatedUsers.map((x)=>x.id))
            }, {
                isFollowerHibernated: true
            });
        }
    }
    checkProhibitedWordsContain(content, prohibitedWords) {
        if (prohibitedWords == null) {
            prohibitedWords = this.meta.prohibitedWords;
        }
        if (this.utilityService.isKeyWordIncluded(this.utilityService.concatNoteContentsForKeyWordCheck(content), prohibitedWords)) {
            return true;
        }
        return false;
    }
    collapseNotesCount(oldValue, newValue) {
        return oldValue + newValue;
    }
    async performUpdateNotesCount(id, incrBy) {
        await this.instancesRepository.increment({
            id: id
        }, 'notesCount', incrBy);
    }
    async dispose() {
        this.#shutdownController.abort();
        await this.updateNotesCountQueue.performAllNow();
    }
    async onApplicationShutdown(signal) {
        await this.dispose();
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], NoteCreateService.prototype, "fetchAndCreate", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        typeof Option === "undefined" ? Object : Option,
        void 0
    ]),
    _ts_metadata("design:returntype", Promise)
], NoteCreateService.prototype, "create", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        typeof Option === "undefined" ? Object : Option,
        Array,
        Array,
        Array
    ]),
    _ts_metadata("design:returntype", Promise)
], NoteCreateService.prototype, "insertNote", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiNote === "undefined" ? Object : MiNote,
        Object,
        typeof Option === "undefined" ? Object : Option,
        Boolean,
        Array,
        Array
    ]),
    _ts_metadata("design:returntype", Promise)
], NoteCreateService.prototype, "postNoteCreated", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof Option === "undefined" ? Object : Option
    ]),
    _ts_metadata("design:returntype", Boolean)
], NoteCreateService.prototype, "isRenote", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object
    ]),
    _ts_metadata("design:returntype", Boolean)
], NoteCreateService.prototype, "isQuote", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiNote === "undefined" ? Object : MiNote
    ]),
    _ts_metadata("design:returntype", void 0)
], NoteCreateService.prototype, "incRenoteCount", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Array,
        typeof MiNote === "undefined" ? Object : MiNote,
        typeof NotificationManager === "undefined" ? Object : NotificationManager
    ]),
    _ts_metadata("design:returntype", Promise)
], NoteCreateService.prototype, "createMentionedEvents", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiNote === "undefined" ? Object : MiNote,
        typeof MiNote === "undefined" ? Object : MiNote
    ]),
    _ts_metadata("design:returntype", void 0)
], NoteCreateService.prototype, "saveReply", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof Option === "undefined" ? Object : Option,
        typeof MiNote === "undefined" ? Object : MiNote
    ]),
    _ts_metadata("design:returntype", Promise)
], NoteCreateService.prototype, "renderNoteOrRenoteActivity", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiNote === "undefined" ? Object : MiNote
    ]),
    _ts_metadata("design:returntype", void 0)
], NoteCreateService.prototype, "index", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object
    ]),
    _ts_metadata("design:returntype", void 0)
], NoteCreateService.prototype, "incNotesCountOfUser", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        Array
    ]),
    _ts_metadata("design:returntype", Promise)
], NoteCreateService.prototype, "extractMentionedUsers", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiNote === "undefined" ? Object : MiNote,
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], NoteCreateService.prototype, "pushToTl", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Array
    ]),
    _ts_metadata("design:returntype", Promise)
], NoteCreateService.prototype, "checkHibernation", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Number,
        Number
    ]),
    _ts_metadata("design:returntype", void 0)
], NoteCreateService.prototype, "collapseNotesCount", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        Number
    ]),
    _ts_metadata("design:returntype", Promise)
], NoteCreateService.prototype, "performUpdateNotesCount", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", []),
    _ts_metadata("design:returntype", Promise)
], NoteCreateService.prototype, "dispose", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], NoteCreateService.prototype, "onApplicationShutdown", null);
NoteCreateService = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.config)),
    _ts_param(1, Inject(DI.meta)),
    _ts_param(2, Inject(DI.db)),
    _ts_param(3, Inject(DI.redisForTimelines)),
    _ts_param(4, Inject(DI.usersRepository)),
    _ts_param(5, Inject(DI.notesRepository)),
    _ts_param(6, Inject(DI.mutingsRepository)),
    _ts_param(7, Inject(DI.instancesRepository)),
    _ts_param(8, Inject(DI.userProfilesRepository)),
    _ts_param(9, Inject(DI.userListMembershipsRepository)),
    _ts_param(10, Inject(DI.channelsRepository)),
    _ts_param(11, Inject(DI.noteThreadMutingsRepository)),
    _ts_param(12, Inject(DI.followingsRepository)),
    _ts_param(13, Inject(DI.channelFollowingsRepository)),
    _ts_param(14, Inject(DI.blockingsRepository)),
    _ts_param(15, Inject(DI.driveFilesRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof Config === "undefined" ? Object : Config,
        typeof MiMeta === "undefined" ? Object : MiMeta,
        typeof DataSource === "undefined" ? Object : DataSource,
        typeof Redis === "undefined" || typeof Redis.Redis === "undefined" ? Object : Redis.Redis,
        typeof UsersRepository === "undefined" ? Object : UsersRepository,
        typeof NotesRepository === "undefined" ? Object : NotesRepository,
        typeof MutingsRepository === "undefined" ? Object : MutingsRepository,
        typeof InstancesRepository === "undefined" ? Object : InstancesRepository,
        typeof UserProfilesRepository === "undefined" ? Object : UserProfilesRepository,
        typeof UserListMembershipsRepository === "undefined" ? Object : UserListMembershipsRepository,
        typeof ChannelsRepository === "undefined" ? Object : ChannelsRepository,
        typeof NoteThreadMutingsRepository === "undefined" ? Object : NoteThreadMutingsRepository,
        typeof FollowingsRepository === "undefined" ? Object : FollowingsRepository,
        typeof ChannelFollowingsRepository === "undefined" ? Object : ChannelFollowingsRepository,
        typeof BlockingsRepository === "undefined" ? Object : BlockingsRepository,
        typeof DriveFilesRepository === "undefined" ? Object : DriveFilesRepository,
        typeof UserEntityService === "undefined" ? Object : UserEntityService,
        typeof NoteEntityService === "undefined" ? Object : NoteEntityService,
        typeof IdService === "undefined" ? Object : IdService,
        typeof GlobalEventService === "undefined" ? Object : GlobalEventService,
        typeof QueueService === "undefined" ? Object : QueueService,
        typeof FanoutTimelineService === "undefined" ? Object : FanoutTimelineService,
        typeof NotificationService === "undefined" ? Object : NotificationService,
        typeof RelayService === "undefined" ? Object : RelayService,
        typeof FederatedInstanceService === "undefined" ? Object : FederatedInstanceService,
        typeof HashtagService === "undefined" ? Object : HashtagService,
        typeof AntennaService === "undefined" ? Object : AntennaService,
        typeof UserWebhookService === "undefined" ? Object : UserWebhookService,
        typeof FeaturedService === "undefined" ? Object : FeaturedService,
        typeof RemoteUserResolveService === "undefined" ? Object : RemoteUserResolveService,
        typeof ApDeliverManagerService === "undefined" ? Object : ApDeliverManagerService,
        typeof ApRendererService === "undefined" ? Object : ApRendererService,
        typeof RoleService === "undefined" ? Object : RoleService,
        typeof SearchService === "undefined" ? Object : SearchService,
        typeof NotesChart === "undefined" ? Object : NotesChart,
        typeof PerUserNotesChart === "undefined" ? Object : PerUserNotesChart,
        typeof ActiveUsersChart === "undefined" ? Object : ActiveUsersChart,
        typeof InstanceChart === "undefined" ? Object : InstanceChart,
        typeof UtilityService === "undefined" ? Object : UtilityService,
        typeof UserBlockingService === "undefined" ? Object : UserBlockingService,
        typeof CacheService === "undefined" ? Object : CacheService
    ])
], NoteCreateService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9jb3JlL05vdGVDcmVhdGVTZXJ2aWNlLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBzZXRJbW1lZGlhdGUgfSBmcm9tICdub2RlOnRpbWVycy9wcm9taXNlcyc7XG5pbXBvcnQgKiBhcyBtZm0gZnJvbSAnbWZtLWpzJztcbmltcG9ydCB7IEluLCBEYXRhU291cmNlLCBJc051bGwsIExlc3NUaGFuIH0gZnJvbSAndHlwZW9ybSc7XG5pbXBvcnQgKiBhcyBSZWRpcyBmcm9tICdpb3JlZGlzJztcbmltcG9ydCB7IEluamVjdCwgSW5qZWN0YWJsZSwgT25BcHBsaWNhdGlvblNodXRkb3duIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHsgZXh0cmFjdE1lbnRpb25zIH0gZnJvbSAnQC9taXNjL2V4dHJhY3QtbWVudGlvbnMuanMnO1xuaW1wb3J0IHsgZXh0cmFjdEN1c3RvbUVtb2ppc0Zyb21NZm0gfSBmcm9tICdAL21pc2MvZXh0cmFjdC1jdXN0b20tZW1vamlzLWZyb20tbWZtLmpzJztcbmltcG9ydCB7IGV4dHJhY3RIYXNodGFncyB9IGZyb20gJ0AvbWlzYy9leHRyYWN0LWhhc2h0YWdzLmpzJztcbmltcG9ydCB0eXBlIHsgSU1lbnRpb25lZFJlbW90ZVVzZXJzIH0gZnJvbSAnQC9tb2RlbHMvTm90ZS5qcyc7XG5pbXBvcnQgeyBNaU5vdGUgfSBmcm9tICdAL21vZGVscy9Ob3RlLmpzJztcbmltcG9ydCB0eXBlIHsgQmxvY2tpbmdzUmVwb3NpdG9yeSwgQ2hhbm5lbEZvbGxvd2luZ3NSZXBvc2l0b3J5LCBDaGFubmVsc1JlcG9zaXRvcnksIERyaXZlRmlsZXNSZXBvc2l0b3J5LCBGb2xsb3dpbmdzUmVwb3NpdG9yeSwgSW5zdGFuY2VzUmVwb3NpdG9yeSwgTWlGb2xsb3dpbmcsIE1pTWV0YSwgTXV0aW5nc1JlcG9zaXRvcnksIE5vdGVzUmVwb3NpdG9yeSwgTm90ZVRocmVhZE11dGluZ3NSZXBvc2l0b3J5LCBVc2VyTGlzdE1lbWJlcnNoaXBzUmVwb3NpdG9yeSwgVXNlclByb2ZpbGVzUmVwb3NpdG9yeSwgVXNlcnNSZXBvc2l0b3J5IH0gZnJvbSAnQC9tb2RlbHMvXy5qcyc7XG5pbXBvcnQgdHlwZSB7IE1pRHJpdmVGaWxlIH0gZnJvbSAnQC9tb2RlbHMvRHJpdmVGaWxlLmpzJztcbmltcG9ydCB0eXBlIHsgTWlBcHAgfSBmcm9tICdAL21vZGVscy9BcHAuanMnO1xuaW1wb3J0IHsgY29uY2F0IH0gZnJvbSAnQC9taXNjL3ByZWx1ZGUvYXJyYXkuanMnO1xuaW1wb3J0IHsgSWRTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL0lkU2VydmljZS5qcyc7XG5pbXBvcnQgdHlwZSB7IE1pVXNlciwgTWlMb2NhbFVzZXIsIE1pUmVtb3RlVXNlciB9IGZyb20gJ0AvbW9kZWxzL1VzZXIuanMnO1xuaW1wb3J0IHR5cGUgeyBJUG9sbCB9IGZyb20gJ0AvbW9kZWxzL1BvbGwuanMnO1xuaW1wb3J0IHsgTWlQb2xsIH0gZnJvbSAnQC9tb2RlbHMvUG9sbC5qcyc7XG5pbXBvcnQgeyBpc0R1cGxpY2F0ZUtleVZhbHVlRXJyb3IgfSBmcm9tICdAL21pc2MvaXMtZHVwbGljYXRlLWtleS12YWx1ZS1lcnJvci5qcyc7XG5pbXBvcnQgdHlwZSB7IE1pQ2hhbm5lbCB9IGZyb20gJ0AvbW9kZWxzL0NoYW5uZWwuanMnO1xuaW1wb3J0IHsgbm9ybWFsaXplRm9yU2VhcmNoIH0gZnJvbSAnQC9taXNjL25vcm1hbGl6ZS1mb3Itc2VhcmNoLmpzJztcbmltcG9ydCB7IFJlbGF5U2VydmljZSB9IGZyb20gJ0AvY29yZS9SZWxheVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgRmVkZXJhdGVkSW5zdGFuY2VTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL0ZlZGVyYXRlZEluc3RhbmNlU2VydmljZS5qcyc7XG5pbXBvcnQgeyBESSB9IGZyb20gJ0AvZGktc3ltYm9scy5qcyc7XG5pbXBvcnQgdHlwZSB7IENvbmZpZyB9IGZyb20gJ0AvY29uZmlnLmpzJztcbmltcG9ydCBOb3Rlc0NoYXJ0IGZyb20gJ0AvY29yZS9jaGFydC9jaGFydHMvbm90ZXMuanMnO1xuaW1wb3J0IFBlclVzZXJOb3Rlc0NoYXJ0IGZyb20gJ0AvY29yZS9jaGFydC9jaGFydHMvcGVyLXVzZXItbm90ZXMuanMnO1xuaW1wb3J0IEluc3RhbmNlQ2hhcnQgZnJvbSAnQC9jb3JlL2NoYXJ0L2NoYXJ0cy9pbnN0YW5jZS5qcyc7XG5pbXBvcnQgQWN0aXZlVXNlcnNDaGFydCBmcm9tICdAL2NvcmUvY2hhcnQvY2hhcnRzL2FjdGl2ZS11c2Vycy5qcyc7XG5pbXBvcnQgeyBHbG9iYWxFdmVudFNlcnZpY2UgfSBmcm9tICdAL2NvcmUvR2xvYmFsRXZlbnRTZXJ2aWNlLmpzJztcbmltcG9ydCB7IE5vdGlmaWNhdGlvblNlcnZpY2UgfSBmcm9tICdAL2NvcmUvTm90aWZpY2F0aW9uU2VydmljZS5qcyc7XG5pbXBvcnQgeyBVc2VyV2ViaG9va1NlcnZpY2UgfSBmcm9tICdAL2NvcmUvVXNlcldlYmhvb2tTZXJ2aWNlLmpzJztcbmltcG9ydCB7IEhhc2h0YWdTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL0hhc2h0YWdTZXJ2aWNlLmpzJztcbmltcG9ydCB7IEFudGVubmFTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL0FudGVubmFTZXJ2aWNlLmpzJztcbmltcG9ydCB7IFF1ZXVlU2VydmljZSB9IGZyb20gJ0AvY29yZS9RdWV1ZVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgTm90ZUVudGl0eVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvZW50aXRpZXMvTm90ZUVudGl0eVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgVXNlckVudGl0eVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvZW50aXRpZXMvVXNlckVudGl0eVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgQXBSZW5kZXJlclNlcnZpY2UgfSBmcm9tICdAL2NvcmUvYWN0aXZpdHlwdWIvQXBSZW5kZXJlclNlcnZpY2UuanMnO1xuaW1wb3J0IHsgQXBEZWxpdmVyTWFuYWdlclNlcnZpY2UgfSBmcm9tICdAL2NvcmUvYWN0aXZpdHlwdWIvQXBEZWxpdmVyTWFuYWdlclNlcnZpY2UuanMnO1xuaW1wb3J0IHsgUmVtb3RlVXNlclJlc29sdmVTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL1JlbW90ZVVzZXJSZXNvbHZlU2VydmljZS5qcyc7XG5pbXBvcnQgeyBiaW5kVGhpcyB9IGZyb20gJ0AvZGVjb3JhdG9ycy5qcyc7XG5pbXBvcnQgeyBEQl9NQVhfTk9URV9URVhUX0xFTkdUSCB9IGZyb20gJ0AvY29uc3QuanMnO1xuaW1wb3J0IHsgUm9sZVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvUm9sZVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgU2VhcmNoU2VydmljZSB9IGZyb20gJ0AvY29yZS9TZWFyY2hTZXJ2aWNlLmpzJztcbmltcG9ydCB7IEZlYXR1cmVkU2VydmljZSB9IGZyb20gJ0AvY29yZS9GZWF0dXJlZFNlcnZpY2UuanMnO1xuaW1wb3J0IHsgRmFub3V0VGltZWxpbmVTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL0Zhbm91dFRpbWVsaW5lU2VydmljZS5qcyc7XG5pbXBvcnQgeyBVdGlsaXR5U2VydmljZSB9IGZyb20gJ0AvY29yZS9VdGlsaXR5U2VydmljZS5qcyc7XG5pbXBvcnQgeyBVc2VyQmxvY2tpbmdTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL1VzZXJCbG9ja2luZ1NlcnZpY2UuanMnO1xuaW1wb3J0IHsgaXNSZXBseSB9IGZyb20gJ0AvbWlzYy9pcy1yZXBseS5qcyc7XG5pbXBvcnQgeyB0cmFja1Byb21pc2UgfSBmcm9tICdAL21pc2MvcHJvbWlzZS10cmFja2VyLmpzJztcbmltcG9ydCB7IElkZW50aWZpYWJsZUVycm9yIH0gZnJvbSAnQC9taXNjL2lkZW50aWZpYWJsZS1lcnJvci5qcyc7XG5pbXBvcnQgeyBDb2xsYXBzZWRRdWV1ZSB9IGZyb20gJ0AvbWlzYy9jb2xsYXBzZWQtcXVldWUuanMnO1xuaW1wb3J0IHsgQ2FjaGVTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL0NhY2hlU2VydmljZS5qcyc7XG5pbXBvcnQgeyBpc1F1b3RlLCBpc1Jlbm90ZSB9IGZyb20gJ0AvbWlzYy9pcy1yZW5vdGUuanMnO1xuXG50eXBlIE5vdGlmaWNhdGlvblR5cGUgPSAncmVwbHknIHwgJ3Jlbm90ZScgfCAncXVvdGUnIHwgJ21lbnRpb24nO1xuXG5jbGFzcyBOb3RpZmljYXRpb25NYW5hZ2VyIHtcblx0cHJpdmF0ZSBub3RpZmllcjogeyBpZDogTWlVc2VyWydpZCddOyB9O1xuXHRwcml2YXRlIG5vdGU6IE1pTm90ZTtcblx0cHJpdmF0ZSBxdWV1ZToge1xuXHRcdHRhcmdldDogTWlMb2NhbFVzZXJbJ2lkJ107XG5cdFx0cmVhc29uOiBOb3RpZmljYXRpb25UeXBlO1xuXHR9W107XG5cblx0Y29uc3RydWN0b3IoXG5cdFx0cHJpdmF0ZSBtdXRpbmdzUmVwb3NpdG9yeTogTXV0aW5nc1JlcG9zaXRvcnksXG5cdFx0cHJpdmF0ZSBub3RpZmljYXRpb25TZXJ2aWNlOiBOb3RpZmljYXRpb25TZXJ2aWNlLFxuXHRcdG5vdGlmaWVyOiB7IGlkOiBNaVVzZXJbJ2lkJ107IH0sXG5cdFx0bm90ZTogTWlOb3RlLFxuXHQpIHtcblx0XHR0aGlzLm5vdGlmaWVyID0gbm90aWZpZXI7XG5cdFx0dGhpcy5ub3RlID0gbm90ZTtcblx0XHR0aGlzLnF1ZXVlID0gW107XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIHB1c2gobm90aWZpZWU6IE1pTG9jYWxVc2VyWydpZCddLCByZWFzb246IE5vdGlmaWNhdGlvblR5cGUpIHtcblx0XHQvLyDoh6rliIboh6rouqvjgbjjga/pgJrnn6XjgZfjgarjgYRcblx0XHRpZiAodGhpcy5ub3RpZmllci5pZCA9PT0gbm90aWZpZWUpIHJldHVybjtcblxuXHRcdGNvbnN0IGV4aXN0ID0gdGhpcy5xdWV1ZS5maW5kKHggPT4geC50YXJnZXQgPT09IG5vdGlmaWVlKTtcblxuXHRcdGlmIChleGlzdCkge1xuXHRcdFx0Ly8g44CM44Oh44Oz44K344On44Oz44GV44KM44Gm44GE44KL44GL44Gk6L+U5L+h44GV44KM44Gm44GE44KL44CN5aC05ZCI44Gv44CB44Oh44Oz44K344On44Oz44Go44GX44Gm44Gu6YCa55+l44Gn44Gv44Gq44GP6L+U5L+h44Go44GX44Gm44Gu6YCa55+l44Gr44GZ44KLXG5cdFx0XHRpZiAocmVhc29uICE9PSAnbWVudGlvbicpIHtcblx0XHRcdFx0ZXhpc3QucmVhc29uID0gcmVhc29uO1xuXHRcdFx0fVxuXHRcdH0gZWxzZSB7XG5cdFx0XHR0aGlzLnF1ZXVlLnB1c2goe1xuXHRcdFx0XHRyZWFzb246IHJlYXNvbixcblx0XHRcdFx0dGFyZ2V0OiBub3RpZmllZSxcblx0XHRcdH0pO1xuXHRcdH1cblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgbm90aWZ5KCkge1xuXHRcdGZvciAoY29uc3QgeCBvZiB0aGlzLnF1ZXVlKSB7XG5cdFx0XHRpZiAoeC5yZWFzb24gPT09ICdyZW5vdGUnKSB7XG5cdFx0XHRcdHRoaXMubm90aWZpY2F0aW9uU2VydmljZS5jcmVhdGVOb3RpZmljYXRpb24oeC50YXJnZXQsICdyZW5vdGUnLCB7XG5cdFx0XHRcdFx0bm90ZUlkOiB0aGlzLm5vdGUuaWQsXG5cdFx0XHRcdFx0dGFyZ2V0Tm90ZUlkOiB0aGlzLm5vdGUucmVub3RlSWQhLFxuXHRcdFx0XHR9LCB0aGlzLm5vdGlmaWVyLmlkKTtcblx0XHRcdH0gZWxzZSB7XG5cdFx0XHRcdHRoaXMubm90aWZpY2F0aW9uU2VydmljZS5jcmVhdGVOb3RpZmljYXRpb24oeC50YXJnZXQsIHgucmVhc29uLCB7XG5cdFx0XHRcdFx0bm90ZUlkOiB0aGlzLm5vdGUuaWQsXG5cdFx0XHRcdH0sIHRoaXMubm90aWZpZXIuaWQpO1xuXHRcdFx0fVxuXHRcdH1cblx0fVxufVxuXG50eXBlIE1pbmltdW1Vc2VyID0ge1xuXHRpZDogTWlVc2VyWydpZCddO1xuXHRob3N0OiBNaVVzZXJbJ2hvc3QnXTtcblx0dXNlcm5hbWU6IE1pVXNlclsndXNlcm5hbWUnXTtcblx0dXJpOiBNaVVzZXJbJ3VyaSddO1xufTtcblxudHlwZSBPcHRpb24gPSB7XG5cdGNyZWF0ZWRBdD86IERhdGUgfCBudWxsO1xuXHRuYW1lPzogc3RyaW5nIHwgbnVsbDtcblx0dGV4dD86IHN0cmluZyB8IG51bGw7XG5cdHJlcGx5PzogTWlOb3RlIHwgbnVsbDtcblx0cmVub3RlPzogTWlOb3RlIHwgbnVsbDtcblx0ZmlsZXM/OiBNaURyaXZlRmlsZVtdIHwgbnVsbDtcblx0cG9sbD86IElQb2xsIHwgbnVsbDtcblx0bG9jYWxPbmx5PzogYm9vbGVhbiB8IG51bGw7XG5cdHJlYWN0aW9uQWNjZXB0YW5jZT86IE1pTm90ZVsncmVhY3Rpb25BY2NlcHRhbmNlJ107XG5cdGN3Pzogc3RyaW5nIHwgbnVsbDtcblx0dmlzaWJpbGl0eT86IHN0cmluZztcblx0dmlzaWJsZVVzZXJzPzogTWluaW11bVVzZXJbXSB8IG51bGw7XG5cdGNoYW5uZWw/OiBNaUNoYW5uZWwgfCBudWxsO1xuXHRhcE1lbnRpb25zPzogTWluaW11bVVzZXJbXSB8IG51bGw7XG5cdGFwSGFzaHRhZ3M/OiBzdHJpbmdbXSB8IG51bGw7XG5cdGFwRW1vamlzPzogc3RyaW5nW10gfCBudWxsO1xuXHR1cmk/OiBzdHJpbmcgfCBudWxsO1xuXHR1cmw/OiBzdHJpbmcgfCBudWxsO1xuXHRhcHA/OiBNaUFwcCB8IG51bGw7XG59O1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgY2xhc3MgTm90ZUNyZWF0ZVNlcnZpY2UgaW1wbGVtZW50cyBPbkFwcGxpY2F0aW9uU2h1dGRvd24ge1xuXHQjc2h1dGRvd25Db250cm9sbGVyID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuXHRwcml2YXRlIHVwZGF0ZU5vdGVzQ291bnRRdWV1ZTogQ29sbGFwc2VkUXVldWU8TWlOb3RlWydpZCddLCBudW1iZXI+O1xuXG5cdGNvbnN0cnVjdG9yKFxuXHRcdEBJbmplY3QoREkuY29uZmlnKVxuXHRcdHByaXZhdGUgY29uZmlnOiBDb25maWcsXG5cblx0XHRASW5qZWN0KERJLm1ldGEpXG5cdFx0cHJpdmF0ZSBtZXRhOiBNaU1ldGEsXG5cblx0XHRASW5qZWN0KERJLmRiKVxuXHRcdHByaXZhdGUgZGI6IERhdGFTb3VyY2UsXG5cblx0XHRASW5qZWN0KERJLnJlZGlzRm9yVGltZWxpbmVzKVxuXHRcdHByaXZhdGUgcmVkaXNGb3JUaW1lbGluZXM6IFJlZGlzLlJlZGlzLFxuXG5cdFx0QEluamVjdChESS51c2Vyc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSB1c2Vyc1JlcG9zaXRvcnk6IFVzZXJzUmVwb3NpdG9yeSxcblxuXHRcdEBJbmplY3QoREkubm90ZXNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgbm90ZXNSZXBvc2l0b3J5OiBOb3Rlc1JlcG9zaXRvcnksXG5cblx0XHRASW5qZWN0KERJLm11dGluZ3NSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgbXV0aW5nc1JlcG9zaXRvcnk6IE11dGluZ3NSZXBvc2l0b3J5LFxuXG5cdFx0QEluamVjdChESS5pbnN0YW5jZXNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgaW5zdGFuY2VzUmVwb3NpdG9yeTogSW5zdGFuY2VzUmVwb3NpdG9yeSxcblxuXHRcdEBJbmplY3QoREkudXNlclByb2ZpbGVzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIHVzZXJQcm9maWxlc1JlcG9zaXRvcnk6IFVzZXJQcm9maWxlc1JlcG9zaXRvcnksXG5cblx0XHRASW5qZWN0KERJLnVzZXJMaXN0TWVtYmVyc2hpcHNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgdXNlckxpc3RNZW1iZXJzaGlwc1JlcG9zaXRvcnk6IFVzZXJMaXN0TWVtYmVyc2hpcHNSZXBvc2l0b3J5LFxuXG5cdFx0QEluamVjdChESS5jaGFubmVsc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSBjaGFubmVsc1JlcG9zaXRvcnk6IENoYW5uZWxzUmVwb3NpdG9yeSxcblxuXHRcdEBJbmplY3QoREkubm90ZVRocmVhZE11dGluZ3NSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgbm90ZVRocmVhZE11dGluZ3NSZXBvc2l0b3J5OiBOb3RlVGhyZWFkTXV0aW5nc1JlcG9zaXRvcnksXG5cblx0XHRASW5qZWN0KERJLmZvbGxvd2luZ3NSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgZm9sbG93aW5nc1JlcG9zaXRvcnk6IEZvbGxvd2luZ3NSZXBvc2l0b3J5LFxuXG5cdFx0QEluamVjdChESS5jaGFubmVsRm9sbG93aW5nc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSBjaGFubmVsRm9sbG93aW5nc1JlcG9zaXRvcnk6IENoYW5uZWxGb2xsb3dpbmdzUmVwb3NpdG9yeSxcblxuXHRcdEBJbmplY3QoREkuYmxvY2tpbmdzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIGJsb2NraW5nc1JlcG9zaXRvcnk6IEJsb2NraW5nc1JlcG9zaXRvcnksXG5cblx0XHRASW5qZWN0KERJLmRyaXZlRmlsZXNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgZHJpdmVGaWxlc1JlcG9zaXRvcnk6IERyaXZlRmlsZXNSZXBvc2l0b3J5LFxuXG5cdFx0cHJpdmF0ZSB1c2VyRW50aXR5U2VydmljZTogVXNlckVudGl0eVNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBub3RlRW50aXR5U2VydmljZTogTm90ZUVudGl0eVNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBpZFNlcnZpY2U6IElkU2VydmljZSxcblx0XHRwcml2YXRlIGdsb2JhbEV2ZW50U2VydmljZTogR2xvYmFsRXZlbnRTZXJ2aWNlLFxuXHRcdHByaXZhdGUgcXVldWVTZXJ2aWNlOiBRdWV1ZVNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBmYW5vdXRUaW1lbGluZVNlcnZpY2U6IEZhbm91dFRpbWVsaW5lU2VydmljZSxcblx0XHRwcml2YXRlIG5vdGlmaWNhdGlvblNlcnZpY2U6IE5vdGlmaWNhdGlvblNlcnZpY2UsXG5cdFx0cHJpdmF0ZSByZWxheVNlcnZpY2U6IFJlbGF5U2VydmljZSxcblx0XHRwcml2YXRlIGZlZGVyYXRlZEluc3RhbmNlU2VydmljZTogRmVkZXJhdGVkSW5zdGFuY2VTZXJ2aWNlLFxuXHRcdHByaXZhdGUgaGFzaHRhZ1NlcnZpY2U6IEhhc2h0YWdTZXJ2aWNlLFxuXHRcdHByaXZhdGUgYW50ZW5uYVNlcnZpY2U6IEFudGVubmFTZXJ2aWNlLFxuXHRcdHByaXZhdGUgd2ViaG9va1NlcnZpY2U6IFVzZXJXZWJob29rU2VydmljZSxcblx0XHRwcml2YXRlIGZlYXR1cmVkU2VydmljZTogRmVhdHVyZWRTZXJ2aWNlLFxuXHRcdHByaXZhdGUgcmVtb3RlVXNlclJlc29sdmVTZXJ2aWNlOiBSZW1vdGVVc2VyUmVzb2x2ZVNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBhcERlbGl2ZXJNYW5hZ2VyU2VydmljZTogQXBEZWxpdmVyTWFuYWdlclNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBhcFJlbmRlcmVyU2VydmljZTogQXBSZW5kZXJlclNlcnZpY2UsXG5cdFx0cHJpdmF0ZSByb2xlU2VydmljZTogUm9sZVNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBzZWFyY2hTZXJ2aWNlOiBTZWFyY2hTZXJ2aWNlLFxuXHRcdHByaXZhdGUgbm90ZXNDaGFydDogTm90ZXNDaGFydCxcblx0XHRwcml2YXRlIHBlclVzZXJOb3Rlc0NoYXJ0OiBQZXJVc2VyTm90ZXNDaGFydCxcblx0XHRwcml2YXRlIGFjdGl2ZVVzZXJzQ2hhcnQ6IEFjdGl2ZVVzZXJzQ2hhcnQsXG5cdFx0cHJpdmF0ZSBpbnN0YW5jZUNoYXJ0OiBJbnN0YW5jZUNoYXJ0LFxuXHRcdHByaXZhdGUgdXRpbGl0eVNlcnZpY2U6IFV0aWxpdHlTZXJ2aWNlLFxuXHRcdHByaXZhdGUgdXNlckJsb2NraW5nU2VydmljZTogVXNlckJsb2NraW5nU2VydmljZSxcblx0XHRwcml2YXRlIGNhY2hlU2VydmljZTogQ2FjaGVTZXJ2aWNlLFxuXHQpIHtcblx0XHR0aGlzLnVwZGF0ZU5vdGVzQ291bnRRdWV1ZSA9IG5ldyBDb2xsYXBzZWRRdWV1ZShwcm9jZXNzLmVudi5OT0RFX0VOViAhPT0gJ3Rlc3QnID8gNjAgKiAxMDAwICogNSA6IDAsIHRoaXMuY29sbGFwc2VOb3Rlc0NvdW50LCB0aGlzLnBlcmZvcm1VcGRhdGVOb3Rlc0NvdW50KTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgZmV0Y2hBbmRDcmVhdGUodXNlcjoge1xuXHRcdGlkOiBNaVVzZXJbJ2lkJ107XG5cdFx0dXNlcm5hbWU6IE1pVXNlclsndXNlcm5hbWUnXTtcblx0XHRob3N0OiBNaVVzZXJbJ2hvc3QnXTtcblx0XHRpc0JvdDogTWlVc2VyWydpc0JvdCddO1xuXHRcdGlzQ2F0OiBNaVVzZXJbJ2lzQ2F0J107XG5cdH0sIGRhdGE6IHtcblx0XHRjcmVhdGVkQXQ6IERhdGU7XG5cdFx0cmVwbHlJZDogTWlOb3RlWydpZCddIHwgbnVsbDtcblx0XHRyZW5vdGVJZDogTWlOb3RlWydpZCddIHwgbnVsbDtcblx0XHRmaWxlSWRzOiBNaURyaXZlRmlsZVsnaWQnXVtdO1xuXHRcdHRleHQ6IHN0cmluZyB8IG51bGw7XG5cdFx0Y3c6IHN0cmluZyB8IG51bGw7XG5cdFx0dmlzaWJpbGl0eTogc3RyaW5nO1xuXHRcdHZpc2libGVVc2VySWRzOiBNaVVzZXJbJ2lkJ11bXTtcblx0XHRjaGFubmVsSWQ6IE1pQ2hhbm5lbFsnaWQnXSB8IG51bGw7XG5cdFx0bG9jYWxPbmx5OiBib29sZWFuO1xuXHRcdHJlYWN0aW9uQWNjZXB0YW5jZTogTWlOb3RlWydyZWFjdGlvbkFjY2VwdGFuY2UnXTtcblx0XHRwb2xsOiBJUG9sbCB8IG51bGw7XG5cdFx0YXBNZW50aW9ucz86IE1pbmltdW1Vc2VyW10gfCBudWxsO1xuXHRcdGFwSGFzaHRhZ3M/OiBzdHJpbmdbXSB8IG51bGw7XG5cdFx0YXBFbW9qaXM/OiBzdHJpbmdbXSB8IG51bGw7XG5cdH0pOiBQcm9taXNlPE1pTm90ZT4ge1xuXHRcdGNvbnN0IHZpc2libGVVc2VycyA9IGRhdGEudmlzaWJsZVVzZXJJZHMubGVuZ3RoID4gMCA/IGF3YWl0IHRoaXMudXNlcnNSZXBvc2l0b3J5LmZpbmRCeSh7XG5cdFx0XHRpZDogSW4oZGF0YS52aXNpYmxlVXNlcklkcyksXG5cdFx0fSkgOiBbXTtcblxuXHRcdGxldCBmaWxlczogTWlEcml2ZUZpbGVbXSA9IFtdO1xuXHRcdGlmIChkYXRhLmZpbGVJZHMubGVuZ3RoID4gMCkge1xuXHRcdFx0ZmlsZXMgPSBhd2FpdCB0aGlzLmRyaXZlRmlsZXNSZXBvc2l0b3J5LmNyZWF0ZVF1ZXJ5QnVpbGRlcignZmlsZScpXG5cdFx0XHRcdC53aGVyZSgnZmlsZS51c2VySWQgPSA6dXNlcklkIEFORCBmaWxlLmlkIElOICg6Li4uZmlsZUlkcyknLCB7XG5cdFx0XHRcdFx0dXNlcklkOiB1c2VyLmlkLFxuXHRcdFx0XHRcdGZpbGVJZHM6IGRhdGEuZmlsZUlkcyxcblx0XHRcdFx0fSlcblx0XHRcdFx0Lm9yZGVyQnkoJ2FycmF5X3Bvc2l0aW9uKEFSUkFZWzouLi5maWxlSWRzXSwgXCJpZFwiOjp0ZXh0KScpXG5cdFx0XHRcdC5zZXRQYXJhbWV0ZXJzKHsgZmlsZUlkczogZGF0YS5maWxlSWRzIH0pXG5cdFx0XHRcdC5nZXRNYW55KCk7XG5cblx0XHRcdGlmIChmaWxlcy5sZW5ndGggIT09IGRhdGEuZmlsZUlkcy5sZW5ndGgpIHtcblx0XHRcdFx0dGhyb3cgbmV3IElkZW50aWZpYWJsZUVycm9yKCc4MDFjMDQ2Yy01YmY1LTQyMzQtYWQyYi1lNzhmYzIwYTJhYzcnLCAnTm8gc3VjaCBmaWxlJyk7XG5cdFx0XHR9XG5cdFx0fVxuXG5cdFx0bGV0IHJlbm90ZTogTWlOb3RlIHwgbnVsbCA9IG51bGw7XG5cdFx0aWYgKGRhdGEucmVub3RlSWQgIT0gbnVsbCkge1xuXHRcdFx0Ly8gRmV0Y2ggcmVub3RlIHRvIG5vdGVcblx0XHRcdHJlbm90ZSA9IGF3YWl0IHRoaXMubm90ZXNSZXBvc2l0b3J5LmZpbmRPbmUoe1xuXHRcdFx0XHR3aGVyZTogeyBpZDogZGF0YS5yZW5vdGVJZCB9LFxuXHRcdFx0XHRyZWxhdGlvbnM6IFsndXNlcicsICdyZW5vdGUnLCAncmVwbHknXSxcblx0XHRcdH0pO1xuXG5cdFx0XHRpZiAocmVub3RlID09IG51bGwpIHtcblx0XHRcdFx0dGhyb3cgbmV3IElkZW50aWZpYWJsZUVycm9yKCc1Mzk4M2M1Ni1lMTYzLTQ1YTYtOTQyZi00ZGRjNDg1ZDQyOTAnLCAnTm8gc3VjaCByZW5vdGUgdGFyZ2V0Jyk7XG5cdFx0XHR9IGVsc2UgaWYgKGlzUmVub3RlKHJlbm90ZSkgJiYgIWlzUXVvdGUocmVub3RlKSkge1xuXHRcdFx0XHR0aHJvdyBuZXcgSWRlbnRpZmlhYmxlRXJyb3IoJ2JkZTI0YzM3LTEyMWYtNGU3ZC05ODBkLWNlYzUyZjU5OWYwMicsICdDYW5ub3QgcmVub3RlIHB1cmUgcmVub3RlJyk7XG5cdFx0XHR9XG5cblx0XHRcdC8vIENoZWNrIGJsb2NraW5nXG5cdFx0XHRpZiAocmVub3RlLnVzZXJJZCAhPT0gdXNlci5pZCkge1xuXHRcdFx0XHRjb25zdCBibG9ja0V4aXN0ID0gYXdhaXQgdGhpcy5ibG9ja2luZ3NSZXBvc2l0b3J5LmV4aXN0cyh7XG5cdFx0XHRcdFx0d2hlcmU6IHtcblx0XHRcdFx0XHRcdGJsb2NrZXJJZDogcmVub3RlLnVzZXJJZCxcblx0XHRcdFx0XHRcdGJsb2NrZWVJZDogdXNlci5pZCxcblx0XHRcdFx0XHR9LFxuXHRcdFx0XHR9KTtcblx0XHRcdFx0aWYgKGJsb2NrRXhpc3QpIHtcblx0XHRcdFx0XHR0aHJvdyBuZXcgSWRlbnRpZmlhYmxlRXJyb3IoJzJiNGZlNzc2LTQ0MTQtNGEyZC1hZTM5LWYzNDE4YjhmZDRkMycsICdZb3UgaGF2ZSBiZWVuIGJsb2NrZWQgYnkgdGhlIHVzZXInKTtcblx0XHRcdFx0fVxuXHRcdFx0fVxuXG5cdFx0XHRpZiAocmVub3RlLnZpc2liaWxpdHkgPT09ICdmb2xsb3dlcnMnICYmIHJlbm90ZS51c2VySWQgIT09IHVzZXIuaWQpIHtcblx0XHRcdFx0Ly8g5LuW5Lq644GuZm9sbG93ZXJzIG5vdGXjga9yZWplY3Rcblx0XHRcdFx0dGhyb3cgbmV3IElkZW50aWZpYWJsZUVycm9yKCc5MGI5ZDZmMC04OTNhLTRmZWYtYjBmMS1lOWEzMzk4OWY3MWEnLCAnUmVub3RlIHRhcmdldCB2aXNpYmlsaXR5Jyk7XG5cdFx0XHR9IGVsc2UgaWYgKHJlbm90ZS52aXNpYmlsaXR5ID09PSAnc3BlY2lmaWVkJykge1xuXHRcdFx0XHQvLyBzcGVjaWZpZWQgLyBkaXJlY3Qgbm90ZeOBr3JlamVjdFxuXHRcdFx0XHR0aHJvdyBuZXcgSWRlbnRpZmlhYmxlRXJyb3IoJzQ4ZDdhOTk3LWRhNWMtNDcxNi1iM2MzLTkyZGIzZjM3YmY3ZCcsICdSZW5vdGUgdGFyZ2V0IHZpc2liaWxpdHknKTtcblx0XHRcdH1cblxuXHRcdFx0aWYgKHJlbm90ZS5jaGFubmVsSWQgJiYgcmVub3RlLmNoYW5uZWxJZCAhPT0gZGF0YS5jaGFubmVsSWQpIHtcblx0XHRcdFx0Ly8g44OB44Oj44Oz44ON44Or44Gu44OO44O844OI44Gr5a++44GX44Oq44OO44O844OI6KaB5rGC44GM44GN44Gf44Go44GN44CB44OB44Oj44Oz44ON44Or5aSW44G444Gu44Oq44OO44O844OI5Y+v5ZCm44KS44OB44Kn44OD44KvXG5cdFx0XHRcdC8vIOODquODjuODvOODiOOBruODpuODvOOCueOCseODvOOCueOBruOBhuOBoeOAgeODgeODo+ODs+ODjeODq+WGheKGkuODgeODo+ODs+ODjeODq+WkluOBr+WwkeaVsOOBoOOBqOiAg+OBiOOCieOCjOOCi+OBn+OCgeOAgUpPSU7jga/jgZvjgZrlv4XopoHjgarmmYLjgavpg73luqblj5blvpfjgZnjgotcblx0XHRcdFx0Y29uc3QgcmVub3RlQ2hhbm5lbCA9IGF3YWl0IHRoaXMuY2hhbm5lbHNSZXBvc2l0b3J5LmZpbmRPbmVCeSh7IGlkOiByZW5vdGUuY2hhbm5lbElkIH0pO1xuXHRcdFx0XHRpZiAocmVub3RlQ2hhbm5lbCA9PSBudWxsKSB7XG5cdFx0XHRcdFx0Ly8g44Oq44OO44O844OI44GX44Gf44GE44OO44O844OI44GM5pu444GN6L6844G+44KM44Gm44GE44KL44OB44Oj44Oz44ON44Or44GM54Sh44GEXG5cdFx0XHRcdFx0dGhyb3cgbmV3IElkZW50aWZpYWJsZUVycm9yKCdiMDYwZjlhNi04OTA5LTQwODAtOWUwYi05NGQ5ZmE2ZjZhNzcnLCAnTm8gc3VjaCBjaGFubmVsJyk7XG5cdFx0XHRcdH0gZWxzZSBpZiAoIXJlbm90ZUNoYW5uZWwuYWxsb3dSZW5vdGVUb0V4dGVybmFsKSB7XG5cdFx0XHRcdFx0Ly8g44Oq44OO44O844OI5L2c5oiQ44Gu44Oq44Kv44Ko44K544OI44Gg44GM44CB5a++6LGh44OB44Oj44Oz44ON44Or44GM44Oq44OO44O844OI56aB5q2i44Gg44Gj44Gf5aC05ZCIXG5cdFx0XHRcdFx0dGhyb3cgbmV3IElkZW50aWZpYWJsZUVycm9yKCc3ZTQzNWY0YS03ODBkLTRjZmMtYTE1YS00MjUxOWJkNmZiNjcnLCAnQ2hhbm5lbCBkb2VzIG5vdCBhbGxvdyByZW5vdGUgdG8gZXh0ZXJuYWwnKTtcblx0XHRcdFx0fVxuXHRcdFx0fVxuXHRcdH1cblxuXHRcdGxldCByZXBseTogTWlOb3RlIHwgbnVsbCA9IG51bGw7XG5cdFx0aWYgKGRhdGEucmVwbHlJZCAhPSBudWxsKSB7XG5cdFx0XHQvLyBGZXRjaCByZXBseVxuXHRcdFx0cmVwbHkgPSBhd2FpdCB0aGlzLm5vdGVzUmVwb3NpdG9yeS5maW5kT25lKHtcblx0XHRcdFx0d2hlcmU6IHsgaWQ6IGRhdGEucmVwbHlJZCB9LFxuXHRcdFx0XHRyZWxhdGlvbnM6IFsndXNlciddLFxuXHRcdFx0fSk7XG5cblx0XHRcdGlmIChyZXBseSA9PSBudWxsKSB7XG5cdFx0XHRcdHRocm93IG5ldyBJZGVudGlmaWFibGVFcnJvcignNjAxNDJlZGItMTUxOS00MDhlLTkyNmQtNGYxMDhkMjdiZWUwJywgJ05vIHN1Y2ggcmVwbHkgdGFyZ2V0Jyk7XG5cdFx0XHR9IGVsc2UgaWYgKGlzUmVub3RlKHJlcGx5KSAmJiAhaXNRdW90ZShyZXBseSkpIHtcblx0XHRcdFx0dGhyb3cgbmV3IElkZW50aWZpYWJsZUVycm9yKCdmMDg5ZTRlMi1jMGU3LTRmNjAtOGEyMy1lNWE2YmY3ODZiMzYnLCAnQ2Fubm90IHJlcGx5IHRvIHB1cmUgcmVub3RlJyk7XG5cdFx0XHR9IGVsc2UgaWYgKCFhd2FpdCB0aGlzLm5vdGVFbnRpdHlTZXJ2aWNlLmlzVmlzaWJsZUZvck1lKHJlcGx5LCB1c2VyLmlkKSkge1xuXHRcdFx0XHR0aHJvdyBuZXcgSWRlbnRpZmlhYmxlRXJyb3IoJzExY2QzN2IzLWE0MTEtNGY3Ny04NjMzLWM1ODBjZTZhOGRjZScsICdObyBzdWNoIHJlcGx5IHRhcmdldCcpO1xuXHRcdFx0fSBlbHNlIGlmIChyZXBseS52aXNpYmlsaXR5ID09PSAnc3BlY2lmaWVkJyAmJiBkYXRhLnZpc2liaWxpdHkgIT09ICdzcGVjaWZpZWQnKSB7XG5cdFx0XHRcdHRocm93IG5ldyBJZGVudGlmaWFibGVFcnJvcignY2VkNzgwYTEtMjAxMi00Y2FmLWJjN2UtYTk1YTI5MTI5NGNiJywgJ0Nhbm5vdCByZXBseSB0byBzcGVjaWZpZWQgbm90ZSB3aXRoIGRpZmZlcmVudCB2aXNpYmlsaXR5Jyk7XG5cdFx0XHR9XG5cblx0XHRcdC8vIENoZWNrIGJsb2NraW5nXG5cdFx0XHRpZiAocmVwbHkudXNlcklkICE9PSB1c2VyLmlkKSB7XG5cdFx0XHRcdGNvbnN0IGJsb2NrRXhpc3QgPSBhd2FpdCB0aGlzLmJsb2NraW5nc1JlcG9zaXRvcnkuZXhpc3RzKHtcblx0XHRcdFx0XHR3aGVyZToge1xuXHRcdFx0XHRcdFx0YmxvY2tlcklkOiByZXBseS51c2VySWQsXG5cdFx0XHRcdFx0XHRibG9ja2VlSWQ6IHVzZXIuaWQsXG5cdFx0XHRcdFx0fSxcblx0XHRcdFx0fSk7XG5cdFx0XHRcdGlmIChibG9ja0V4aXN0KSB7XG5cdFx0XHRcdFx0dGhyb3cgbmV3IElkZW50aWZpYWJsZUVycm9yKCdiMGRmNjAyNS1mMmU4LTQ0YjQtYTI2YS0xN2FkOTkxMDQ2MTInLCAnWW91IGhhdmUgYmVlbiBibG9ja2VkIGJ5IHRoZSB1c2VyJyk7XG5cdFx0XHRcdH1cblx0XHRcdH1cblx0XHR9XG5cblx0XHRpZiAoZGF0YS5wb2xsKSB7XG5cdFx0XHRpZiAoZGF0YS5wb2xsLmV4cGlyZXNBdCAhPSBudWxsKSB7XG5cdFx0XHRcdGlmIChkYXRhLnBvbGwuZXhwaXJlc0F0LmdldFRpbWUoKSA8IERhdGUubm93KCkpIHtcblx0XHRcdFx0XHR0aHJvdyBuZXcgSWRlbnRpZmlhYmxlRXJyb3IoJzBjMTFjMTFlLTBjOGQtNDhlNy04MjJjLTc2Y2NlZjY2MDA2OCcsICdQb2xsIGV4cGlyYXRpb24gbXVzdCBiZSBmdXR1cmUgdGltZScpO1xuXHRcdFx0XHR9XG5cdFx0XHR9XG5cdFx0fVxuXG5cdFx0bGV0IGNoYW5uZWw6IE1pQ2hhbm5lbCB8IG51bGwgPSBudWxsO1xuXHRcdGlmIChkYXRhLmNoYW5uZWxJZCAhPSBudWxsKSB7XG5cdFx0XHRjaGFubmVsID0gYXdhaXQgdGhpcy5jaGFubmVsc1JlcG9zaXRvcnkuZmluZE9uZUJ5KHsgaWQ6IGRhdGEuY2hhbm5lbElkLCBpc0FyY2hpdmVkOiBmYWxzZSB9KTtcblxuXHRcdFx0aWYgKGNoYW5uZWwgPT0gbnVsbCkge1xuXHRcdFx0XHR0aHJvdyBuZXcgSWRlbnRpZmlhYmxlRXJyb3IoJ2JmYTM5MDViLTI1ZjUtNDg5NC1iNDMwLWRhMzMxYTQ5MGU0YicsICdObyBzdWNoIGNoYW5uZWwnKTtcblx0XHRcdH1cblx0XHR9XG5cblx0XHRyZXR1cm4gdGhpcy5jcmVhdGUodXNlciwge1xuXHRcdFx0Y3JlYXRlZEF0OiBkYXRhLmNyZWF0ZWRBdCxcblx0XHRcdGZpbGVzOiBmaWxlcyxcblx0XHRcdHBvbGw6IGRhdGEucG9sbCxcblx0XHRcdHRleHQ6IGRhdGEudGV4dCxcblx0XHRcdHJlcGx5LFxuXHRcdFx0cmVub3RlLFxuXHRcdFx0Y3c6IGRhdGEuY3csXG5cdFx0XHRsb2NhbE9ubHk6IGRhdGEubG9jYWxPbmx5LFxuXHRcdFx0cmVhY3Rpb25BY2NlcHRhbmNlOiBkYXRhLnJlYWN0aW9uQWNjZXB0YW5jZSxcblx0XHRcdHZpc2liaWxpdHk6IGRhdGEudmlzaWJpbGl0eSxcblx0XHRcdHZpc2libGVVc2Vycyxcblx0XHRcdGNoYW5uZWwsXG5cdFx0XHRhcE1lbnRpb25zOiBkYXRhLmFwTWVudGlvbnMsXG5cdFx0XHRhcEhhc2h0YWdzOiBkYXRhLmFwSGFzaHRhZ3MsXG5cdFx0XHRhcEVtb2ppczogZGF0YS5hcEVtb2ppcyxcblx0XHR9KTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgY3JlYXRlKHVzZXI6IHtcblx0XHRpZDogTWlVc2VyWydpZCddO1xuXHRcdHVzZXJuYW1lOiBNaVVzZXJbJ3VzZXJuYW1lJ107XG5cdFx0aG9zdDogTWlVc2VyWydob3N0J107XG5cdFx0aXNCb3Q6IE1pVXNlclsnaXNCb3QnXTtcblx0XHRpc0NhdDogTWlVc2VyWydpc0NhdCddO1xuXHR9LCBkYXRhOiBPcHRpb24sIHNpbGVudCA9IGZhbHNlKTogUHJvbWlzZTxNaU5vdGU+IHtcblx0XHQvLyDjg4Hjg6Pjg7Pjg43jg6vlpJbjgavjg6rjg5fjg6njgqTjgZfjgZ/jgonlr77osaHjga7jgrnjgrPjg7zjg5fjgavlkIjjgo/jgZvjgotcblx0XHQvLyAo44Kv44Op44Kk44Ki44Oz44OI44K144Kk44OJ44Gn44KE44Gj44Gm44KC6Imv44GE5Yem55CG44Gg44Go5oCd44GG44GR44Gp44Go44KK44GC44GI44Ga44K144O844OQ44O844K144Kk44OJ44GnKVxuXHRcdGlmIChkYXRhLnJlcGx5ICYmIGRhdGEuY2hhbm5lbCAmJiBkYXRhLnJlcGx5LmNoYW5uZWxJZCAhPT0gZGF0YS5jaGFubmVsLmlkKSB7XG5cdFx0XHRpZiAoZGF0YS5yZXBseS5jaGFubmVsSWQpIHtcblx0XHRcdFx0ZGF0YS5jaGFubmVsID0gYXdhaXQgdGhpcy5jaGFubmVsc1JlcG9zaXRvcnkuZmluZE9uZUJ5KHsgaWQ6IGRhdGEucmVwbHkuY2hhbm5lbElkIH0pO1xuXHRcdFx0fSBlbHNlIHtcblx0XHRcdFx0ZGF0YS5jaGFubmVsID0gbnVsbDtcblx0XHRcdH1cblx0XHR9XG5cblx0XHQvLyDjg4Hjg6Pjg7Pjg43jg6vlhoXjgavjg6rjg5fjg6njgqTjgZfjgZ/jgonlr77osaHjga7jgrnjgrPjg7zjg5fjgavlkIjjgo/jgZvjgotcblx0XHQvLyAo44Kv44Op44Kk44Ki44Oz44OI44K144Kk44OJ44Gn44KE44Gj44Gm44KC6Imv44GE5Yem55CG44Gg44Go5oCd44GG44GR44Gp44Go44KK44GC44GI44Ga44K144O844OQ44O844K144Kk44OJ44GnKVxuXHRcdGlmIChkYXRhLnJlcGx5ICYmIChkYXRhLmNoYW5uZWwgPT0gbnVsbCkgJiYgZGF0YS5yZXBseS5jaGFubmVsSWQpIHtcblx0XHRcdGRhdGEuY2hhbm5lbCA9IGF3YWl0IHRoaXMuY2hhbm5lbHNSZXBvc2l0b3J5LmZpbmRPbmVCeSh7IGlkOiBkYXRhLnJlcGx5LmNoYW5uZWxJZCB9KTtcblx0XHR9XG5cblx0XHRpZiAoZGF0YS5jcmVhdGVkQXQgPT0gbnVsbCkgZGF0YS5jcmVhdGVkQXQgPSBuZXcgRGF0ZSgpO1xuXHRcdGlmIChkYXRhLnZpc2liaWxpdHkgPT0gbnVsbCkgZGF0YS52aXNpYmlsaXR5ID0gJ3B1YmxpYyc7XG5cdFx0aWYgKGRhdGEubG9jYWxPbmx5ID09IG51bGwpIGRhdGEubG9jYWxPbmx5ID0gZmFsc2U7XG5cdFx0aWYgKGRhdGEuY2hhbm5lbCAhPSBudWxsKSBkYXRhLnZpc2liaWxpdHkgPSAncHVibGljJztcblx0XHRpZiAoZGF0YS5jaGFubmVsICE9IG51bGwpIGRhdGEudmlzaWJsZVVzZXJzID0gW107XG5cdFx0aWYgKGRhdGEuY2hhbm5lbCAhPSBudWxsKSBkYXRhLmxvY2FsT25seSA9IHRydWU7XG5cblx0XHRpZiAoZGF0YS52aXNpYmlsaXR5ID09PSAncHVibGljJyAmJiBkYXRhLmNoYW5uZWwgPT0gbnVsbCkge1xuXHRcdFx0Y29uc3Qgc2Vuc2l0aXZlV29yZHMgPSB0aGlzLm1ldGEuc2Vuc2l0aXZlV29yZHM7XG5cdFx0XHRpZiAodGhpcy51dGlsaXR5U2VydmljZS5pc0tleVdvcmRJbmNsdWRlZChkYXRhLmN3ID8/IGRhdGEudGV4dCA/PyAnJywgc2Vuc2l0aXZlV29yZHMpKSB7XG5cdFx0XHRcdGRhdGEudmlzaWJpbGl0eSA9ICdob21lJztcblx0XHRcdH0gZWxzZSBpZiAoKGF3YWl0IHRoaXMucm9sZVNlcnZpY2UuZ2V0VXNlclBvbGljaWVzKHVzZXIuaWQpKS5jYW5QdWJsaWNOb3RlID09PSBmYWxzZSkge1xuXHRcdFx0XHRkYXRhLnZpc2liaWxpdHkgPSAnaG9tZSc7XG5cdFx0XHR9XG5cdFx0fVxuXG5cdFx0Y29uc3QgaGFzUHJvaGliaXRlZFdvcmRzID0gdGhpcy5jaGVja1Byb2hpYml0ZWRXb3Jkc0NvbnRhaW4oe1xuXHRcdFx0Y3c6IGRhdGEuY3csXG5cdFx0XHR0ZXh0OiBkYXRhLnRleHQsXG5cdFx0XHRwb2xsQ2hvaWNlczogZGF0YS5wb2xsPy5jaG9pY2VzLFxuXHRcdH0sIHRoaXMubWV0YS5wcm9oaWJpdGVkV29yZHMpO1xuXG5cdFx0aWYgKGhhc1Byb2hpYml0ZWRXb3Jkcykge1xuXHRcdFx0dGhyb3cgbmV3IElkZW50aWZpYWJsZUVycm9yKCc2ODllZTMzZi1mOTdjLTQ3OWEtYWM0OS0xYjlmODE0MGFmOTknLCAnTm90ZSBjb250YWlucyBwcm9oaWJpdGVkIHdvcmRzJyk7XG5cdFx0fVxuXG5cdFx0Y29uc3QgaW5TaWxlbmNlZEluc3RhbmNlID0gdGhpcy51dGlsaXR5U2VydmljZS5pc1NpbGVuY2VkSG9zdCh0aGlzLm1ldGEuc2lsZW5jZWRIb3N0cywgdXNlci5ob3N0KTtcblxuXHRcdGlmIChkYXRhLnZpc2liaWxpdHkgPT09ICdwdWJsaWMnICYmIGluU2lsZW5jZWRJbnN0YW5jZSAmJiB1c2VyLmhvc3QgIT09IG51bGwpIHtcblx0XHRcdGRhdGEudmlzaWJpbGl0eSA9ICdob21lJztcblx0XHR9XG5cblx0XHRpZiAoZGF0YS5yZW5vdGUpIHtcblx0XHRcdHN3aXRjaCAoZGF0YS5yZW5vdGUudmlzaWJpbGl0eSkge1xuXHRcdFx0XHRjYXNlICdwdWJsaWMnOlxuXHRcdFx0XHRcdC8vIHB1YmxpYyBub3Rl44Gv54Sh5p2h5Lu244GrcmVub3Rl5Y+v6IO9XG5cdFx0XHRcdFx0YnJlYWs7XG5cdFx0XHRcdGNhc2UgJ2hvbWUnOlxuXHRcdFx0XHRcdC8vIGhvbWUgbm90ZeOBr2hvbWXku6XkuIvjgatyZW5vdGXlj6/og71cblx0XHRcdFx0XHRpZiAoZGF0YS52aXNpYmlsaXR5ID09PSAncHVibGljJykge1xuXHRcdFx0XHRcdFx0ZGF0YS52aXNpYmlsaXR5ID0gJ2hvbWUnO1xuXHRcdFx0XHRcdH1cblx0XHRcdFx0XHRicmVhaztcblx0XHRcdFx0Y2FzZSAnZm9sbG93ZXJzJzpcblx0XHRcdFx0XHQvLyDku5bkurrjga5mb2xsb3dlcnMgbm90ZeOBr3JlamVjdFxuXHRcdFx0XHRcdGlmIChkYXRhLnJlbm90ZS51c2VySWQgIT09IHVzZXIuaWQpIHtcblx0XHRcdFx0XHRcdHRocm93IG5ldyBFcnJvcignUmVub3RlIHRhcmdldCBpcyBub3QgcHVibGljIG9yIGhvbWUnKTtcblx0XHRcdFx0XHR9XG5cblx0XHRcdFx0XHQvLyBSZW5vdGXlr77osaHjgYxmb2xsb3dlcnPjgarjgolmb2xsb3dlcnPjgavjgZnjgotcblx0XHRcdFx0XHRkYXRhLnZpc2liaWxpdHkgPSAnZm9sbG93ZXJzJztcblx0XHRcdFx0XHRicmVhaztcblx0XHRcdFx0Y2FzZSAnc3BlY2lmaWVkJzpcblx0XHRcdFx0XHQvLyBzcGVjaWZpZWQgLyBkaXJlY3Qgbm90ZeOBr3JlamVjdFxuXHRcdFx0XHRcdHRocm93IG5ldyBFcnJvcignUmVub3RlIHRhcmdldCBpcyBub3QgcHVibGljIG9yIGhvbWUnKTtcblx0XHRcdH1cblx0XHR9XG5cblx0XHQvLyBDaGVjayBibG9ja2luZ1xuXHRcdGlmICh0aGlzLmlzUmVub3RlKGRhdGEpICYmICF0aGlzLmlzUXVvdGUoZGF0YSkpIHtcblx0XHRcdGlmIChkYXRhLnJlbm90ZS51c2VySG9zdCA9PT0gbnVsbCkge1xuXHRcdFx0XHRpZiAoZGF0YS5yZW5vdGUudXNlcklkICE9PSB1c2VyLmlkKSB7XG5cdFx0XHRcdFx0Y29uc3QgYmxvY2tlZCA9IGF3YWl0IHRoaXMudXNlckJsb2NraW5nU2VydmljZS5jaGVja0Jsb2NrZWQoZGF0YS5yZW5vdGUudXNlcklkLCB1c2VyLmlkKTtcblx0XHRcdFx0XHRpZiAoYmxvY2tlZCkge1xuXHRcdFx0XHRcdFx0dGhyb3cgbmV3IEVycm9yKCdibG9ja2VkJyk7XG5cdFx0XHRcdFx0fVxuXHRcdFx0XHR9XG5cdFx0XHR9XG5cdFx0fVxuXG5cdFx0Ly8g6L+U5L+h5a++6LGh44GMcHVibGlj44Gn44Gv44Gq44GE44Gq44KJaG9tZeOBq+OBmeOCi1xuXHRcdGlmIChkYXRhLnJlcGx5ICYmIGRhdGEucmVwbHkudmlzaWJpbGl0eSAhPT0gJ3B1YmxpYycgJiYgZGF0YS52aXNpYmlsaXR5ID09PSAncHVibGljJykge1xuXHRcdFx0ZGF0YS52aXNpYmlsaXR5ID0gJ2hvbWUnO1xuXHRcdH1cblxuXHRcdC8vIOODreODvOOCq+ODq+OBruOBv+OCklJlbm90ZeOBl+OBn+OCieODreODvOOCq+ODq+OBruOBv+OBq+OBmeOCi1xuXHRcdGlmIChkYXRhLnJlbm90ZSAmJiBkYXRhLnJlbm90ZS5sb2NhbE9ubHkgJiYgZGF0YS5jaGFubmVsID09IG51bGwpIHtcblx0XHRcdGRhdGEubG9jYWxPbmx5ID0gdHJ1ZTtcblx0XHR9XG5cblx0XHQvLyDjg63jg7zjgqvjg6vjga7jgb/jgavjg6rjg5fjg6njgqTjgZfjgZ/jgonjg63jg7zjgqvjg6vjga7jgb/jgavjgZnjgotcblx0XHRpZiAoZGF0YS5yZXBseSAmJiBkYXRhLnJlcGx5LmxvY2FsT25seSAmJiBkYXRhLmNoYW5uZWwgPT0gbnVsbCkge1xuXHRcdFx0ZGF0YS5sb2NhbE9ubHkgPSB0cnVlO1xuXHRcdH1cblxuXHRcdGlmIChkYXRhLnRleHQpIHtcblx0XHRcdGlmIChkYXRhLnRleHQubGVuZ3RoID4gREJfTUFYX05PVEVfVEVYVF9MRU5HVEgpIHtcblx0XHRcdFx0ZGF0YS50ZXh0ID0gZGF0YS50ZXh0LnNsaWNlKDAsIERCX01BWF9OT1RFX1RFWFRfTEVOR1RIKTtcblx0XHRcdH1cblx0XHRcdGRhdGEudGV4dCA9IGRhdGEudGV4dC50cmltKCk7XG5cdFx0XHRpZiAoZGF0YS50ZXh0ID09PSAnJykge1xuXHRcdFx0XHRkYXRhLnRleHQgPSBudWxsO1xuXHRcdFx0fVxuXHRcdH0gZWxzZSB7XG5cdFx0XHRkYXRhLnRleHQgPSBudWxsO1xuXHRcdH1cblxuXHRcdGxldCB0YWdzID0gZGF0YS5hcEhhc2h0YWdzO1xuXHRcdGxldCBlbW9qaXMgPSBkYXRhLmFwRW1vamlzO1xuXHRcdGxldCBtZW50aW9uZWRVc2VycyA9IGRhdGEuYXBNZW50aW9ucztcblxuXHRcdC8vIFBhcnNlIE1GTSBpZiBuZWVkZWRcblx0XHRpZiAoIXRhZ3MgfHwgIWVtb2ppcyB8fCAhbWVudGlvbmVkVXNlcnMpIHtcblx0XHRcdGNvbnN0IHRva2VucyA9IChkYXRhLnRleHQgPyBtZm0ucGFyc2UoZGF0YS50ZXh0KSEgOiBbXSk7XG5cdFx0XHRjb25zdCBjd1Rva2VucyA9IGRhdGEuY3cgPyBtZm0ucGFyc2UoZGF0YS5jdykhIDogW107XG5cdFx0XHRjb25zdCBjaG9pY2VUb2tlbnMgPSBkYXRhLnBvbGwgJiYgZGF0YS5wb2xsLmNob2ljZXNcblx0XHRcdFx0PyBjb25jYXQoZGF0YS5wb2xsLmNob2ljZXMubWFwKGNob2ljZSA9PiBtZm0ucGFyc2UoY2hvaWNlKSEpKVxuXHRcdFx0XHQ6IFtdO1xuXG5cdFx0XHRjb25zdCBjb21iaW5lZFRva2VucyA9IHRva2Vucy5jb25jYXQoY3dUb2tlbnMpLmNvbmNhdChjaG9pY2VUb2tlbnMpO1xuXG5cdFx0XHR0YWdzID0gZGF0YS5hcEhhc2h0YWdzID8/IGV4dHJhY3RIYXNodGFncyhjb21iaW5lZFRva2Vucyk7XG5cblx0XHRcdGVtb2ppcyA9IGRhdGEuYXBFbW9qaXMgPz8gZXh0cmFjdEN1c3RvbUVtb2ppc0Zyb21NZm0oY29tYmluZWRUb2tlbnMpO1xuXG5cdFx0XHRtZW50aW9uZWRVc2VycyA9IGRhdGEuYXBNZW50aW9ucyA/PyBhd2FpdCB0aGlzLmV4dHJhY3RNZW50aW9uZWRVc2Vycyh1c2VyLCBjb21iaW5lZFRva2Vucyk7XG5cdFx0fVxuXG5cdFx0Ly8gaWYgdGhlIGhvc3QgaXMgbWVkaWEtc2lsZW5jZWQsIGN1c3RvbSBlbW9qaXMgYXJlIG5vdCBhbGxvd2VkXG5cdFx0aWYgKHRoaXMudXRpbGl0eVNlcnZpY2UuaXNNZWRpYVNpbGVuY2VkSG9zdCh0aGlzLm1ldGEubWVkaWFTaWxlbmNlZEhvc3RzLCB1c2VyLmhvc3QpKSBlbW9qaXMgPSBbXTtcblxuXHRcdHRhZ3MgPSB0YWdzLmZpbHRlcih0YWcgPT4gQXJyYXkuZnJvbSh0YWcpLmxlbmd0aCA8PSAxMjgpLnNwbGljZSgwLCAzMik7XG5cblx0XHRpZiAoZGF0YS5yZXBseSAmJiAodXNlci5pZCAhPT0gZGF0YS5yZXBseS51c2VySWQpICYmICFtZW50aW9uZWRVc2Vycy5zb21lKHUgPT4gdS5pZCA9PT0gZGF0YS5yZXBseSEudXNlcklkKSkge1xuXHRcdFx0bWVudGlvbmVkVXNlcnMucHVzaChhd2FpdCB0aGlzLnVzZXJzUmVwb3NpdG9yeS5maW5kT25lQnlPckZhaWwoeyBpZDogZGF0YS5yZXBseSEudXNlcklkIH0pKTtcblx0XHR9XG5cblx0XHRpZiAoZGF0YS52aXNpYmlsaXR5ID09PSAnc3BlY2lmaWVkJykge1xuXHRcdFx0aWYgKGRhdGEudmlzaWJsZVVzZXJzID09IG51bGwpIHRocm93IG5ldyBFcnJvcignaW52YWxpZCBwYXJhbScpO1xuXG5cdFx0XHRmb3IgKGNvbnN0IHUgb2YgZGF0YS52aXNpYmxlVXNlcnMpIHtcblx0XHRcdFx0aWYgKCFtZW50aW9uZWRVc2Vycy5zb21lKHggPT4geC5pZCA9PT0gdS5pZCkpIHtcblx0XHRcdFx0XHRtZW50aW9uZWRVc2Vycy5wdXNoKHUpO1xuXHRcdFx0XHR9XG5cdFx0XHR9XG5cblx0XHRcdGlmIChkYXRhLnJlcGx5ICYmICFkYXRhLnZpc2libGVVc2Vycy5zb21lKHggPT4geC5pZCA9PT0gZGF0YS5yZXBseSEudXNlcklkKSkge1xuXHRcdFx0XHRkYXRhLnZpc2libGVVc2Vycy5wdXNoKGF3YWl0IHRoaXMudXNlcnNSZXBvc2l0b3J5LmZpbmRPbmVCeU9yRmFpbCh7IGlkOiBkYXRhLnJlcGx5IS51c2VySWQgfSkpO1xuXHRcdFx0fVxuXHRcdH1cblxuXHRcdGlmIChtZW50aW9uZWRVc2Vycy5sZW5ndGggPiAwICYmIG1lbnRpb25lZFVzZXJzLmxlbmd0aCA+IChhd2FpdCB0aGlzLnJvbGVTZXJ2aWNlLmdldFVzZXJQb2xpY2llcyh1c2VyLmlkKSkubWVudGlvbkxpbWl0KSB7XG5cdFx0XHR0aHJvdyBuZXcgSWRlbnRpZmlhYmxlRXJyb3IoJzlmNDY2ZGFiLWM4NTYtNDhjZC05ZTY1LWZmOTBmZjc1MDU4MCcsICdOb3RlIGNvbnRhaW5zIHRvbyBtYW55IG1lbnRpb25zJyk7XG5cdFx0fVxuXG5cdFx0Y29uc3Qgbm90ZSA9IGF3YWl0IHRoaXMuaW5zZXJ0Tm90ZSh1c2VyLCBkYXRhLCB0YWdzLCBlbW9qaXMsIG1lbnRpb25lZFVzZXJzKTtcblxuXHRcdHNldEltbWVkaWF0ZSgncG9zdCBjcmVhdGVkJywgeyBzaWduYWw6IHRoaXMuI3NodXRkb3duQ29udHJvbGxlci5zaWduYWwgfSkudGhlbihcblx0XHRcdCgpID0+IHRoaXMucG9zdE5vdGVDcmVhdGVkKG5vdGUsIHVzZXIsIGRhdGEsIHNpbGVudCwgdGFncyEsIG1lbnRpb25lZFVzZXJzISksXG5cdFx0XHQoKSA9PiB7IC8qIGFib3J0ZWQsIGlnbm9yZSB0aGlzICovIH0sXG5cdFx0KTtcblxuXHRcdHJldHVybiBub3RlO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHByaXZhdGUgYXN5bmMgaW5zZXJ0Tm90ZSh1c2VyOiB7IGlkOiBNaVVzZXJbJ2lkJ107IGhvc3Q6IE1pVXNlclsnaG9zdCddOyB9LCBkYXRhOiBPcHRpb24sIHRhZ3M6IHN0cmluZ1tdLCBlbW9qaXM6IHN0cmluZ1tdLCBtZW50aW9uZWRVc2VyczogTWluaW11bVVzZXJbXSkge1xuXHRcdGNvbnN0IGluc2VydCA9IG5ldyBNaU5vdGUoe1xuXHRcdFx0aWQ6IHRoaXMuaWRTZXJ2aWNlLmdlbihkYXRhLmNyZWF0ZWRBdD8uZ2V0VGltZSgpKSxcblx0XHRcdGZpbGVJZHM6IGRhdGEuZmlsZXMgPyBkYXRhLmZpbGVzLm1hcChmaWxlID0+IGZpbGUuaWQpIDogW10sXG5cdFx0XHRyZXBseUlkOiBkYXRhLnJlcGx5ID8gZGF0YS5yZXBseS5pZCA6IG51bGwsXG5cdFx0XHRyZW5vdGVJZDogZGF0YS5yZW5vdGUgPyBkYXRhLnJlbm90ZS5pZCA6IG51bGwsXG5cdFx0XHRjaGFubmVsSWQ6IGRhdGEuY2hhbm5lbCA/IGRhdGEuY2hhbm5lbC5pZCA6IG51bGwsXG5cdFx0XHR0aHJlYWRJZDogZGF0YS5yZXBseVxuXHRcdFx0XHQ/IGRhdGEucmVwbHkudGhyZWFkSWRcblx0XHRcdFx0XHQ/IGRhdGEucmVwbHkudGhyZWFkSWRcblx0XHRcdFx0XHQ6IGRhdGEucmVwbHkuaWRcblx0XHRcdFx0OiBudWxsLFxuXHRcdFx0bmFtZTogZGF0YS5uYW1lLFxuXHRcdFx0dGV4dDogZGF0YS50ZXh0LFxuXHRcdFx0aGFzUG9sbDogZGF0YS5wb2xsICE9IG51bGwsXG5cdFx0XHRjdzogZGF0YS5jdyA/PyBudWxsLFxuXHRcdFx0dGFnczogdGFncy5tYXAodGFnID0+IG5vcm1hbGl6ZUZvclNlYXJjaCh0YWcpKSxcblx0XHRcdGVtb2ppcyxcblx0XHRcdHVzZXJJZDogdXNlci5pZCxcblx0XHRcdGxvY2FsT25seTogZGF0YS5sb2NhbE9ubHkhLFxuXHRcdFx0cmVhY3Rpb25BY2NlcHRhbmNlOiBkYXRhLnJlYWN0aW9uQWNjZXB0YW5jZSA/PyBudWxsLFxuXHRcdFx0dmlzaWJpbGl0eTogZGF0YS52aXNpYmlsaXR5IGFzIGFueSxcblx0XHRcdHZpc2libGVVc2VySWRzOiBkYXRhLnZpc2liaWxpdHkgPT09ICdzcGVjaWZpZWQnXG5cdFx0XHRcdD8gZGF0YS52aXNpYmxlVXNlcnNcblx0XHRcdFx0XHQ/IGRhdGEudmlzaWJsZVVzZXJzLm1hcCh1ID0+IHUuaWQpXG5cdFx0XHRcdFx0OiBbXVxuXHRcdFx0XHQ6IFtdLFxuXG5cdFx0XHRhdHRhY2hlZEZpbGVUeXBlczogZGF0YS5maWxlcyA/IGRhdGEuZmlsZXMubWFwKGZpbGUgPT4gZmlsZS50eXBlKSA6IFtdLFxuXG5cdFx0XHQvLyDku6XkuIvpnZ7mraPopo/ljJbjg4fjg7zjgr9cblx0XHRcdHJlcGx5VXNlcklkOiBkYXRhLnJlcGx5ID8gZGF0YS5yZXBseS51c2VySWQgOiBudWxsLFxuXHRcdFx0cmVwbHlVc2VySG9zdDogZGF0YS5yZXBseSA/IGRhdGEucmVwbHkudXNlckhvc3QgOiBudWxsLFxuXHRcdFx0cmVub3RlVXNlcklkOiBkYXRhLnJlbm90ZSA/IGRhdGEucmVub3RlLnVzZXJJZCA6IG51bGwsXG5cdFx0XHRyZW5vdGVVc2VySG9zdDogZGF0YS5yZW5vdGUgPyBkYXRhLnJlbm90ZS51c2VySG9zdCA6IG51bGwsXG5cdFx0XHRyZW5vdGVDaGFubmVsSWQ6IGRhdGEucmVub3RlID8gZGF0YS5yZW5vdGUuY2hhbm5lbElkIDogbnVsbCxcblx0XHRcdHVzZXJIb3N0OiB1c2VyLmhvc3QsXG5cdFx0fSk7XG5cblx0XHRpZiAoZGF0YS51cmkgIT0gbnVsbCkgaW5zZXJ0LnVyaSA9IGRhdGEudXJpO1xuXHRcdGlmIChkYXRhLnVybCAhPSBudWxsKSBpbnNlcnQudXJsID0gZGF0YS51cmw7XG5cblx0XHQvLyBBcHBlbmQgbWVudGlvbnMgZGF0YVxuXHRcdGlmIChtZW50aW9uZWRVc2Vycy5sZW5ndGggPiAwKSB7XG5cdFx0XHRpbnNlcnQubWVudGlvbnMgPSBtZW50aW9uZWRVc2Vycy5tYXAodSA9PiB1LmlkKTtcblx0XHRcdGNvbnN0IHByb2ZpbGVzID0gYXdhaXQgdGhpcy51c2VyUHJvZmlsZXNSZXBvc2l0b3J5LmZpbmRCeSh7IHVzZXJJZDogSW4oaW5zZXJ0Lm1lbnRpb25zKSB9KTtcblx0XHRcdGluc2VydC5tZW50aW9uZWRSZW1vdGVVc2VycyA9IEpTT04uc3RyaW5naWZ5KG1lbnRpb25lZFVzZXJzLmZpbHRlcih1ID0+IHRoaXMudXNlckVudGl0eVNlcnZpY2UuaXNSZW1vdGVVc2VyKHUpKS5tYXAodSA9PiB7XG5cdFx0XHRcdGNvbnN0IHByb2ZpbGUgPSBwcm9maWxlcy5maW5kKHAgPT4gcC51c2VySWQgPT09IHUuaWQpO1xuXHRcdFx0XHRjb25zdCB1cmwgPSBwcm9maWxlICE9IG51bGwgPyBwcm9maWxlLnVybCA6IG51bGw7XG5cdFx0XHRcdHJldHVybiB7XG5cdFx0XHRcdFx0dXJpOiB1LnVyaSxcblx0XHRcdFx0XHR1cmw6IHVybCA/PyB1bmRlZmluZWQsXG5cdFx0XHRcdFx0dXNlcm5hbWU6IHUudXNlcm5hbWUsXG5cdFx0XHRcdFx0aG9zdDogdS5ob3N0LFxuXHRcdFx0XHR9IGFzIElNZW50aW9uZWRSZW1vdGVVc2Vyc1swXTtcblx0XHRcdH0pKTtcblx0XHR9XG5cblx0XHQvLyDmipXnqL/jgpLkvZzmiJBcblx0XHR0cnkge1xuXHRcdFx0aWYgKGluc2VydC5oYXNQb2xsKSB7XG5cdFx0XHRcdC8vIFN0YXJ0IHRyYW5zYWN0aW9uXG5cdFx0XHRcdGF3YWl0IHRoaXMuZGIudHJhbnNhY3Rpb24oYXN5bmMgdHJhbnNhY3Rpb25hbEVudGl0eU1hbmFnZXIgPT4ge1xuXHRcdFx0XHRcdGF3YWl0IHRyYW5zYWN0aW9uYWxFbnRpdHlNYW5hZ2VyLmluc2VydChNaU5vdGUsIGluc2VydCk7XG5cblx0XHRcdFx0XHRjb25zdCBwb2xsID0gbmV3IE1pUG9sbCh7XG5cdFx0XHRcdFx0XHRub3RlSWQ6IGluc2VydC5pZCxcblx0XHRcdFx0XHRcdGNob2ljZXM6IGRhdGEucG9sbCEuY2hvaWNlcyxcblx0XHRcdFx0XHRcdGV4cGlyZXNBdDogZGF0YS5wb2xsIS5leHBpcmVzQXQsXG5cdFx0XHRcdFx0XHRtdWx0aXBsZTogZGF0YS5wb2xsIS5tdWx0aXBsZSxcblx0XHRcdFx0XHRcdHZvdGVzOiBuZXcgQXJyYXkoZGF0YS5wb2xsIS5jaG9pY2VzLmxlbmd0aCkuZmlsbCgwKSxcblx0XHRcdFx0XHRcdG5vdGVWaXNpYmlsaXR5OiBpbnNlcnQudmlzaWJpbGl0eSxcblx0XHRcdFx0XHRcdHVzZXJJZDogdXNlci5pZCxcblx0XHRcdFx0XHRcdHVzZXJIb3N0OiB1c2VyLmhvc3QsXG5cdFx0XHRcdFx0XHRjaGFubmVsSWQ6IGluc2VydC5jaGFubmVsSWQsXG5cdFx0XHRcdFx0fSk7XG5cblx0XHRcdFx0XHRhd2FpdCB0cmFuc2FjdGlvbmFsRW50aXR5TWFuYWdlci5pbnNlcnQoTWlQb2xsLCBwb2xsKTtcblx0XHRcdFx0fSk7XG5cdFx0XHR9IGVsc2Uge1xuXHRcdFx0XHRhd2FpdCB0aGlzLm5vdGVzUmVwb3NpdG9yeS5pbnNlcnQoaW5zZXJ0KTtcblx0XHRcdH1cblxuXHRcdFx0cmV0dXJuIHtcblx0XHRcdFx0Li4uaW5zZXJ0LFxuXHRcdFx0XHRyZXBseTogZGF0YS5yZXBseSA/PyBudWxsLFxuXHRcdFx0XHRyZW5vdGU6IGRhdGEucmVub3RlID8/IG51bGwsXG5cdFx0XHR9O1xuXHRcdH0gY2F0Y2ggKGUpIHtcblx0XHRcdC8vIGR1cGxpY2F0ZSBrZXkgZXJyb3Jcblx0XHRcdGlmIChpc0R1cGxpY2F0ZUtleVZhbHVlRXJyb3IoZSkpIHtcblx0XHRcdFx0Y29uc3QgZXJyID0gbmV3IEVycm9yKCdEdXBsaWNhdGVkIG5vdGUnKTtcblx0XHRcdFx0ZXJyLm5hbWUgPSAnZHVwbGljYXRlZCc7XG5cdFx0XHRcdHRocm93IGVycjtcblx0XHRcdH1cblxuXHRcdFx0Y29uc29sZS5lcnJvcihlKTtcblxuXHRcdFx0dGhyb3cgZTtcblx0XHR9XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHJpdmF0ZSBhc3luYyBwb3N0Tm90ZUNyZWF0ZWQobm90ZTogTWlOb3RlLCB1c2VyOiB7XG5cdFx0aWQ6IE1pVXNlclsnaWQnXTtcblx0XHR1c2VybmFtZTogTWlVc2VyWyd1c2VybmFtZSddO1xuXHRcdGhvc3Q6IE1pVXNlclsnaG9zdCddO1xuXHRcdGlzQm90OiBNaVVzZXJbJ2lzQm90J107XG5cdH0sIGRhdGE6IE9wdGlvbiwgc2lsZW50OiBib29sZWFuLCB0YWdzOiBzdHJpbmdbXSwgbWVudGlvbmVkVXNlcnM6IE1pbmltdW1Vc2VyW10pIHtcblx0XHR0aGlzLm5vdGVzQ2hhcnQudXBkYXRlKG5vdGUsIHRydWUpO1xuXHRcdGlmIChub3RlLnZpc2liaWxpdHkgIT09ICdzcGVjaWZpZWQnICYmICh0aGlzLm1ldGEuZW5hYmxlQ2hhcnRzRm9yUmVtb3RlVXNlciB8fCAodXNlci5ob3N0ID09IG51bGwpKSkge1xuXHRcdFx0dGhpcy5wZXJVc2VyTm90ZXNDaGFydC51cGRhdGUodXNlciwgbm90ZSwgdHJ1ZSk7XG5cdFx0fVxuXG5cdFx0Ly8gUmVnaXN0ZXIgaG9zdFxuXHRcdGlmICh0aGlzLm1ldGEuZW5hYmxlU3RhdHNGb3JGZWRlcmF0ZWRJbnN0YW5jZXMpIHtcblx0XHRcdGlmICh0aGlzLnVzZXJFbnRpdHlTZXJ2aWNlLmlzUmVtb3RlVXNlcih1c2VyKSkge1xuXHRcdFx0XHR0aGlzLmZlZGVyYXRlZEluc3RhbmNlU2VydmljZS5mZXRjaE9yUmVnaXN0ZXIodXNlci5ob3N0KS50aGVuKGFzeW5jIGkgPT4ge1xuXHRcdFx0XHRcdHRoaXMudXBkYXRlTm90ZXNDb3VudFF1ZXVlLmVucXVldWUoaS5pZCwgMSk7XG5cdFx0XHRcdFx0aWYgKHRoaXMubWV0YS5lbmFibGVDaGFydHNGb3JGZWRlcmF0ZWRJbnN0YW5jZXMpIHtcblx0XHRcdFx0XHRcdHRoaXMuaW5zdGFuY2VDaGFydC51cGRhdGVOb3RlKGkuaG9zdCwgbm90ZSwgdHJ1ZSk7XG5cdFx0XHRcdFx0fVxuXHRcdFx0XHR9KTtcblx0XHRcdH1cblx0XHR9XG5cblx0XHQvLyDjg4/jg4Pjgrfjg6Xjgr/jgrDmm7TmlrBcblx0XHRpZiAoZGF0YS52aXNpYmlsaXR5ID09PSAncHVibGljJyB8fCBkYXRhLnZpc2liaWxpdHkgPT09ICdob21lJykge1xuXHRcdFx0dGhpcy5oYXNodGFnU2VydmljZS51cGRhdGVIYXNodGFncyh1c2VyLCB0YWdzKTtcblx0XHR9XG5cblx0XHQvLyBJbmNyZW1lbnQgbm90ZXMgY291bnQgKHVzZXIpXG5cdFx0dGhpcy5pbmNOb3Rlc0NvdW50T2ZVc2VyKHVzZXIpO1xuXG5cdFx0dGhpcy5wdXNoVG9UbChub3RlLCB1c2VyKTtcblxuXHRcdHRoaXMuYW50ZW5uYVNlcnZpY2UuYWRkTm90ZVRvQW50ZW5uYXMoe1xuXHRcdFx0Li4ubm90ZSxcblx0XHRcdGNoYW5uZWw6IGRhdGEuY2hhbm5lbCA/PyBudWxsLFxuXHRcdH0sIHVzZXIpO1xuXG5cdFx0aWYgKGRhdGEucmVwbHkpIHtcblx0XHRcdHRoaXMuc2F2ZVJlcGx5KGRhdGEucmVwbHksIG5vdGUpO1xuXHRcdH1cblxuXHRcdGlmIChkYXRhLnJlcGx5ID09IG51bGwpIHtcblx0XHRcdC8vIFRPRE86IOOCreODo+ODg+OCt+ODpVxuXHRcdFx0dGhpcy5mb2xsb3dpbmdzUmVwb3NpdG9yeS5maW5kQnkoe1xuXHRcdFx0XHRmb2xsb3dlZUlkOiB1c2VyLmlkLFxuXHRcdFx0XHRub3RpZnk6ICdub3JtYWwnLFxuXHRcdFx0fSkudGhlbihhc3luYyBmb2xsb3dpbmdzID0+IHtcblx0XHRcdFx0aWYgKG5vdGUudmlzaWJpbGl0eSAhPT0gJ3NwZWNpZmllZCcpIHtcblx0XHRcdFx0XHRjb25zdCBpc1B1cmVSZW5vdGUgPSB0aGlzLmlzUmVub3RlKGRhdGEpICYmICF0aGlzLmlzUXVvdGUoZGF0YSkgPyB0cnVlIDogZmFsc2U7XG5cdFx0XHRcdFx0Zm9yIChjb25zdCBmb2xsb3dpbmcgb2YgZm9sbG93aW5ncykge1xuXHRcdFx0XHRcdFx0Ly8gVE9ETzog44Ov44O844OJ44Of44Ol44O844OI6ICD5oWuXG5cdFx0XHRcdFx0XHRsZXQgaXNSZW5vdGVNdXRlZCA9IGZhbHNlO1xuXHRcdFx0XHRcdFx0aWYgKGlzUHVyZVJlbm90ZSkge1xuXHRcdFx0XHRcdFx0XHRjb25zdCB1c2VySWRzV2hvTWVNdXRpbmdSZW5vdGVzID0gYXdhaXQgdGhpcy5jYWNoZVNlcnZpY2UucmVub3RlTXV0aW5nc0NhY2hlLmZldGNoKGZvbGxvd2luZy5mb2xsb3dlcklkKTtcblx0XHRcdFx0XHRcdFx0aXNSZW5vdGVNdXRlZCA9IHVzZXJJZHNXaG9NZU11dGluZ1Jlbm90ZXMuaGFzKHVzZXIuaWQpO1xuXHRcdFx0XHRcdFx0fVxuXHRcdFx0XHRcdFx0aWYgKCFpc1Jlbm90ZU11dGVkKSB7XG5cdFx0XHRcdFx0XHRcdHRoaXMubm90aWZpY2F0aW9uU2VydmljZS5jcmVhdGVOb3RpZmljYXRpb24oZm9sbG93aW5nLmZvbGxvd2VySWQsICdub3RlJywge1xuXHRcdFx0XHRcdFx0XHRcdG5vdGVJZDogbm90ZS5pZCxcblx0XHRcdFx0XHRcdFx0fSwgdXNlci5pZCk7XG5cdFx0XHRcdFx0XHR9XG5cdFx0XHRcdFx0fVxuXHRcdFx0XHR9XG5cdFx0XHR9KTtcblx0XHR9XG5cblx0XHRpZiAoZGF0YS5yZW5vdGUgJiYgZGF0YS5yZW5vdGUudXNlcklkICE9PSB1c2VyLmlkICYmICF1c2VyLmlzQm90KSB7XG5cdFx0XHR0aGlzLmluY1Jlbm90ZUNvdW50KGRhdGEucmVub3RlKTtcblx0XHR9XG5cblx0XHRpZiAoZGF0YS5wb2xsICYmIGRhdGEucG9sbC5leHBpcmVzQXQpIHtcblx0XHRcdGNvbnN0IGRlbGF5ID0gZGF0YS5wb2xsLmV4cGlyZXNBdC5nZXRUaW1lKCkgLSBEYXRlLm5vdygpO1xuXHRcdFx0dGhpcy5xdWV1ZVNlcnZpY2UuZW5kZWRQb2xsTm90aWZpY2F0aW9uUXVldWUuYWRkKG5vdGUuaWQsIHtcblx0XHRcdFx0bm90ZUlkOiBub3RlLmlkLFxuXHRcdFx0fSwge1xuXHRcdFx0XHRkZWxheSxcblx0XHRcdFx0cmVtb3ZlT25Db21wbGV0ZToge1xuXHRcdFx0XHRcdGFnZTogMzYwMCAqIDI0ICogNywgLy8ga2VlcCB1cCB0byA3IGRheXNcblx0XHRcdFx0XHRjb3VudDogMzAsXG5cdFx0XHRcdH0sXG5cdFx0XHRcdHJlbW92ZU9uRmFpbDoge1xuXHRcdFx0XHRcdGFnZTogMzYwMCAqIDI0ICogNywgLy8ga2VlcCB1cCB0byA3IGRheXNcblx0XHRcdFx0XHRjb3VudDogMTAwLFxuXHRcdFx0XHR9LFxuXHRcdFx0fSk7XG5cdFx0fVxuXG5cdFx0aWYgKCFzaWxlbnQpIHtcblx0XHRcdGlmICh0aGlzLnVzZXJFbnRpdHlTZXJ2aWNlLmlzTG9jYWxVc2VyKHVzZXIpKSB0aGlzLmFjdGl2ZVVzZXJzQ2hhcnQud3JpdGUodXNlcik7XG5cblx0XHRcdC8vIFBhY2sgdGhlIG5vdGVcblx0XHRcdGNvbnN0IG5vdGVPYmogPSBhd2FpdCB0aGlzLm5vdGVFbnRpdHlTZXJ2aWNlLnBhY2sobm90ZSwgbnVsbCwgeyBza2lwSGlkZTogdHJ1ZSwgd2l0aFJlYWN0aW9uQW5kVXNlclBhaXJDYWNoZTogdHJ1ZSB9KTtcblxuXHRcdFx0dGhpcy5nbG9iYWxFdmVudFNlcnZpY2UucHVibGlzaE5vdGVzU3RyZWFtKG5vdGVPYmopO1xuXG5cdFx0XHR0aGlzLnJvbGVTZXJ2aWNlLmFkZE5vdGVUb1JvbGVUaW1lbGluZShub3RlT2JqKTtcblxuXHRcdFx0dGhpcy53ZWJob29rU2VydmljZS5lbnF1ZXVlVXNlcldlYmhvb2sodXNlci5pZCwgJ25vdGUnLCB7IG5vdGU6IG5vdGVPYmogfSk7XG5cblx0XHRcdGNvbnN0IG5tID0gbmV3IE5vdGlmaWNhdGlvbk1hbmFnZXIodGhpcy5tdXRpbmdzUmVwb3NpdG9yeSwgdGhpcy5ub3RpZmljYXRpb25TZXJ2aWNlLCB1c2VyLCBub3RlKTtcblxuXHRcdFx0YXdhaXQgdGhpcy5jcmVhdGVNZW50aW9uZWRFdmVudHMobWVudGlvbmVkVXNlcnMsIG5vdGUsIG5tKTtcblxuXHRcdFx0Ly8gSWYgaGFzIGluIHJlcGx5IHRvIG5vdGVcblx0XHRcdGlmIChkYXRhLnJlcGx5KSB7XG5cdFx0XHRcdC8vIOmAmuefpVxuXHRcdFx0XHRpZiAoZGF0YS5yZXBseS51c2VySG9zdCA9PT0gbnVsbCkge1xuXHRcdFx0XHRcdGNvbnN0IGlzVGhyZWFkTXV0ZWQgPSBhd2FpdCB0aGlzLm5vdGVUaHJlYWRNdXRpbmdzUmVwb3NpdG9yeS5leGlzdHMoe1xuXHRcdFx0XHRcdFx0d2hlcmU6IHtcblx0XHRcdFx0XHRcdFx0dXNlcklkOiBkYXRhLnJlcGx5LnVzZXJJZCxcblx0XHRcdFx0XHRcdFx0dGhyZWFkSWQ6IGRhdGEucmVwbHkudGhyZWFkSWQgPz8gZGF0YS5yZXBseS5pZCxcblx0XHRcdFx0XHRcdH0sXG5cdFx0XHRcdFx0fSk7XG5cblx0XHRcdFx0XHRpZiAoIWlzVGhyZWFkTXV0ZWQpIHtcblx0XHRcdFx0XHRcdG5tLnB1c2goZGF0YS5yZXBseS51c2VySWQsICdyZXBseScpO1xuXHRcdFx0XHRcdFx0dGhpcy5nbG9iYWxFdmVudFNlcnZpY2UucHVibGlzaE1haW5TdHJlYW0oZGF0YS5yZXBseS51c2VySWQsICdyZXBseScsIG5vdGVPYmopO1xuXHRcdFx0XHRcdFx0dGhpcy53ZWJob29rU2VydmljZS5lbnF1ZXVlVXNlcldlYmhvb2soZGF0YS5yZXBseS51c2VySWQsICdyZXBseScsIHsgbm90ZTogbm90ZU9iaiB9KTtcblx0XHRcdFx0XHR9XG5cdFx0XHRcdH1cblx0XHRcdH1cblxuXHRcdFx0Ly8gSWYgaXQgaXMgcmVub3RlXG5cdFx0XHRpZiAodGhpcy5pc1Jlbm90ZShkYXRhKSkge1xuXHRcdFx0XHRjb25zdCB0eXBlID0gdGhpcy5pc1F1b3RlKGRhdGEpID8gJ3F1b3RlJyA6ICdyZW5vdGUnO1xuXG5cdFx0XHRcdC8vIE5vdGlmeVxuXHRcdFx0XHRpZiAoZGF0YS5yZW5vdGUudXNlckhvc3QgPT09IG51bGwpIHtcblx0XHRcdFx0XHRubS5wdXNoKGRhdGEucmVub3RlLnVzZXJJZCwgdHlwZSk7XG5cdFx0XHRcdH1cblxuXHRcdFx0XHQvLyBQdWJsaXNoIGV2ZW50XG5cdFx0XHRcdGlmICgodXNlci5pZCAhPT0gZGF0YS5yZW5vdGUudXNlcklkKSAmJiBkYXRhLnJlbm90ZS51c2VySG9zdCA9PT0gbnVsbCkge1xuXHRcdFx0XHRcdHRoaXMuZ2xvYmFsRXZlbnRTZXJ2aWNlLnB1Ymxpc2hNYWluU3RyZWFtKGRhdGEucmVub3RlLnVzZXJJZCwgJ3Jlbm90ZScsIG5vdGVPYmopO1xuXHRcdFx0XHRcdHRoaXMud2ViaG9va1NlcnZpY2UuZW5xdWV1ZVVzZXJXZWJob29rKGRhdGEucmVub3RlLnVzZXJJZCwgJ3Jlbm90ZScsIHsgbm90ZTogbm90ZU9iaiB9KTtcblx0XHRcdFx0fVxuXHRcdFx0fVxuXG5cdFx0XHRubS5ub3RpZnkoKTtcblxuXHRcdFx0Ly8jcmVnaW9uIEFQIGRlbGl2ZXJcblx0XHRcdGlmICghZGF0YS5sb2NhbE9ubHkgJiYgdGhpcy51c2VyRW50aXR5U2VydmljZS5pc0xvY2FsVXNlcih1c2VyKSkge1xuXHRcdFx0XHQoYXN5bmMgKCkgPT4ge1xuXHRcdFx0XHRcdGNvbnN0IG5vdGVBY3Rpdml0eSA9IGF3YWl0IHRoaXMucmVuZGVyTm90ZU9yUmVub3RlQWN0aXZpdHkoZGF0YSwgbm90ZSk7XG5cdFx0XHRcdFx0Y29uc3QgZG0gPSB0aGlzLmFwRGVsaXZlck1hbmFnZXJTZXJ2aWNlLmNyZWF0ZURlbGl2ZXJNYW5hZ2VyKHVzZXIsIG5vdGVBY3Rpdml0eSk7XG5cblx0XHRcdFx0XHQvLyDjg6Hjg7Pjgrfjg6fjg7PjgZXjgozjgZ/jg6rjg6Ljg7zjg4jjg6bjg7zjgrbjg7zjgavphY3pgIFcblx0XHRcdFx0XHRmb3IgKGNvbnN0IHUgb2YgbWVudGlvbmVkVXNlcnMuZmlsdGVyKHUgPT4gdGhpcy51c2VyRW50aXR5U2VydmljZS5pc1JlbW90ZVVzZXIodSkpKSB7XG5cdFx0XHRcdFx0XHRkbS5hZGREaXJlY3RSZWNpcGUodSBhcyBNaVJlbW90ZVVzZXIpO1xuXHRcdFx0XHRcdH1cblxuXHRcdFx0XHRcdC8vIOaKleeov+OBjOODquODl+ODqeOCpOOBi+OBpOaKleeov+iAheOBjOODreODvOOCq+ODq+ODpuODvOOCtuODvOOBi+OBpOODquODl+ODqeOCpOWFiOOBruaKleeov+OBruaKleeov+iAheOBjOODquODouODvOODiOODpuODvOOCtuODvOOBquOCiemFjemAgVxuXHRcdFx0XHRcdGlmIChkYXRhLnJlcGx5ICYmIGRhdGEucmVwbHkudXNlckhvc3QgIT09IG51bGwpIHtcblx0XHRcdFx0XHRcdGNvbnN0IHUgPSBhd2FpdCB0aGlzLnVzZXJzUmVwb3NpdG9yeS5maW5kT25lQnkoeyBpZDogZGF0YS5yZXBseS51c2VySWQgfSk7XG5cdFx0XHRcdFx0XHRpZiAodSAmJiB0aGlzLnVzZXJFbnRpdHlTZXJ2aWNlLmlzUmVtb3RlVXNlcih1KSkgZG0uYWRkRGlyZWN0UmVjaXBlKHUpO1xuXHRcdFx0XHRcdH1cblxuXHRcdFx0XHRcdC8vIOaKleeov+OBjFJlbm90ZeOBi+OBpOaKleeov+iAheOBjOODreODvOOCq+ODq+ODpuODvOOCtuODvOOBi+OBpFJlbm90ZeWFg+OBruaKleeov+OBruaKleeov+iAheOBjOODquODouODvOODiOODpuODvOOCtuODvOOBquOCiemFjemAgVxuXHRcdFx0XHRcdGlmIChkYXRhLnJlbm90ZSAmJiBkYXRhLnJlbm90ZS51c2VySG9zdCAhPT0gbnVsbCkge1xuXHRcdFx0XHRcdFx0Y29uc3QgdSA9IGF3YWl0IHRoaXMudXNlcnNSZXBvc2l0b3J5LmZpbmRPbmVCeSh7IGlkOiBkYXRhLnJlbm90ZS51c2VySWQgfSk7XG5cdFx0XHRcdFx0XHRpZiAodSAmJiB0aGlzLnVzZXJFbnRpdHlTZXJ2aWNlLmlzUmVtb3RlVXNlcih1KSkgZG0uYWRkRGlyZWN0UmVjaXBlKHUpO1xuXHRcdFx0XHRcdH1cblxuXHRcdFx0XHRcdC8vIOODleOCqeODreODr+ODvOOBq+mFjemAgVxuXHRcdFx0XHRcdGlmIChbJ3B1YmxpYycsICdob21lJywgJ2ZvbGxvd2VycyddLmluY2x1ZGVzKG5vdGUudmlzaWJpbGl0eSkpIHtcblx0XHRcdFx0XHRcdGRtLmFkZEZvbGxvd2Vyc1JlY2lwZSgpO1xuXHRcdFx0XHRcdH1cblxuXHRcdFx0XHRcdGlmIChbJ3B1YmxpYyddLmluY2x1ZGVzKG5vdGUudmlzaWJpbGl0eSkpIHtcblx0XHRcdFx0XHRcdHRoaXMucmVsYXlTZXJ2aWNlLmRlbGl2ZXJUb1JlbGF5cyh1c2VyLCBub3RlQWN0aXZpdHkpO1xuXHRcdFx0XHRcdH1cblxuXHRcdFx0XHRcdHRyYWNrUHJvbWlzZShkbS5leGVjdXRlKCkpO1xuXHRcdFx0XHR9KSgpO1xuXHRcdFx0fVxuXHRcdFx0Ly8jZW5kcmVnaW9uXG5cdFx0fVxuXG5cdFx0aWYgKGRhdGEuY2hhbm5lbCkge1xuXHRcdFx0dGhpcy5jaGFubmVsc1JlcG9zaXRvcnkuaW5jcmVtZW50KHsgaWQ6IGRhdGEuY2hhbm5lbC5pZCB9LCAnbm90ZXNDb3VudCcsIDEpO1xuXHRcdFx0dGhpcy5jaGFubmVsc1JlcG9zaXRvcnkudXBkYXRlKGRhdGEuY2hhbm5lbC5pZCwge1xuXHRcdFx0XHRsYXN0Tm90ZWRBdDogbmV3IERhdGUoKSxcblx0XHRcdH0pO1xuXG5cdFx0XHR0aGlzLm5vdGVzUmVwb3NpdG9yeS5jb3VudEJ5KHtcblx0XHRcdFx0dXNlcklkOiB1c2VyLmlkLFxuXHRcdFx0XHRjaGFubmVsSWQ6IGRhdGEuY2hhbm5lbC5pZCxcblx0XHRcdH0pLnRoZW4oY291bnQgPT4ge1xuXHRcdFx0XHQvLyDjgZPjga7lh6bnkIbjgYzooYzjgo/jgozjgovjga7jga/jg47jg7zjg4jkvZzmiJDlvozjgarjga7jgafjgIHjg47jg7zjg4jjgYzkuIDjgaTjgZfjgYvjgarjgYvjgaPjgZ/jgonmnIDliJ3jga7mipXnqL/jgaDjgajliKTmlq3jgafjgY3jgotcblx0XHRcdFx0Ly8gVE9ETzog44Go44Gv44GE44GI44OO44O844OI44KS5YmK6Zmk44GX44Gm5L2V5Zue44KC5oqV56i/44GZ44KM44Gw44Gd44Gu5YiG44Gg44GR44Kk44Oz44Kv44Oq44Oh44Oz44OI44GV44KM44KL6ZuR44GV44KC44GC44KL44Gu44Gn44Gp44GG44Gr44GL44GX44Gf44GEXG5cdFx0XHRcdGlmIChjb3VudCA9PT0gMSkge1xuXHRcdFx0XHRcdHRoaXMuY2hhbm5lbHNSZXBvc2l0b3J5LmluY3JlbWVudCh7IGlkOiBkYXRhLmNoYW5uZWwhLmlkIH0sICd1c2Vyc0NvdW50JywgMSk7XG5cdFx0XHRcdH1cblx0XHRcdH0pO1xuXHRcdH1cblxuXHRcdC8vIFJlZ2lzdGVyIHRvIHNlYXJjaCBkYXRhYmFzZVxuXHRcdHRoaXMuaW5kZXgobm90ZSk7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHJpdmF0ZSBpc1Jlbm90ZShub3RlOiBPcHRpb24pOiBub3RlIGlzIE9wdGlvbiAmIHsgcmVub3RlOiBNaU5vdGUgfSB7XG5cdFx0cmV0dXJuIG5vdGUucmVub3RlICE9IG51bGw7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHJpdmF0ZSBpc1F1b3RlKG5vdGU6IE9wdGlvbiAmIHsgcmVub3RlOiBNaU5vdGUgfSk6IG5vdGUgaXMgT3B0aW9uICYgeyByZW5vdGU6IE1pTm90ZSB9ICYgKFxuXHRcdHsgdGV4dDogc3RyaW5nIH0gfCB7IGN3OiBzdHJpbmcgfSB8IHsgcmVwbHk6IE1pTm90ZSB9IHwgeyBwb2xsOiBJUG9sbCB9IHwgeyBmaWxlczogTWlEcml2ZUZpbGVbXSB9XG5cdCkge1xuXHRcdC8vIE5PVEU6IFNZTkMgV0lUSCBtaXNjL2lzLXF1b3RlLnRzXG5cdFx0cmV0dXJuIG5vdGUudGV4dCAhPSBudWxsIHx8XG5cdFx0XHRub3RlLnJlcGx5ICE9IG51bGwgfHxcblx0XHRcdG5vdGUuY3cgIT0gbnVsbCB8fFxuXHRcdFx0bm90ZS5wb2xsICE9IG51bGwgfHxcblx0XHRcdChub3RlLmZpbGVzICE9IG51bGwgJiYgbm90ZS5maWxlcy5sZW5ndGggPiAwKTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwcml2YXRlIGluY1Jlbm90ZUNvdW50KHJlbm90ZTogTWlOb3RlKSB7XG5cdFx0dGhpcy5ub3Rlc1JlcG9zaXRvcnkuY3JlYXRlUXVlcnlCdWlsZGVyKCkudXBkYXRlKClcblx0XHRcdC5zZXQoe1xuXHRcdFx0XHRyZW5vdGVDb3VudDogKCkgPT4gJ1wicmVub3RlQ291bnRcIiArIDEnLFxuXHRcdFx0fSlcblx0XHRcdC53aGVyZSgnaWQgPSA6aWQnLCB7IGlkOiByZW5vdGUuaWQgfSlcblx0XHRcdC5leGVjdXRlKCk7XG5cblx0XHQvLyAzMCXjga7norrnjofjgIEz5pel5Lul5YaF44Gr5oqV56i/44GV44KM44Gf44OO44O844OI44Gu5aC05ZCI44OP44Kk44Op44Kk44OI55So44Op44Oz44Kt44Oz44Kw5pu05pawXG5cdFx0aWYgKE1hdGgucmFuZG9tKCkgPCAwLjMgJiYgKERhdGUubm93KCkgLSB0aGlzLmlkU2VydmljZS5wYXJzZShyZW5vdGUuaWQpLmRhdGUuZ2V0VGltZSgpKSA8IDEwMDAgKiA2MCAqIDYwICogMjQgKiAzKSB7XG5cdFx0XHRpZiAocmVub3RlLmNoYW5uZWxJZCAhPSBudWxsKSB7XG5cdFx0XHRcdGlmIChyZW5vdGUucmVwbHlJZCA9PSBudWxsKSB7XG5cdFx0XHRcdFx0dGhpcy5mZWF0dXJlZFNlcnZpY2UudXBkYXRlSW5DaGFubmVsTm90ZXNSYW5raW5nKHJlbm90ZS5jaGFubmVsSWQsIHJlbm90ZS5pZCwgNSk7XG5cdFx0XHRcdH1cblx0XHRcdH0gZWxzZSB7XG5cdFx0XHRcdGlmIChyZW5vdGUudmlzaWJpbGl0eSA9PT0gJ3B1YmxpYycgJiYgcmVub3RlLnVzZXJIb3N0ID09IG51bGwgJiYgcmVub3RlLnJlcGx5SWQgPT0gbnVsbCkge1xuXHRcdFx0XHRcdHRoaXMuZmVhdHVyZWRTZXJ2aWNlLnVwZGF0ZUdsb2JhbE5vdGVzUmFua2luZyhyZW5vdGUuaWQsIDUpO1xuXHRcdFx0XHRcdHRoaXMuZmVhdHVyZWRTZXJ2aWNlLnVwZGF0ZVBlclVzZXJOb3Rlc1JhbmtpbmcocmVub3RlLnVzZXJJZCwgcmVub3RlLmlkLCA1KTtcblx0XHRcdFx0fVxuXHRcdFx0fVxuXHRcdH1cblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwcml2YXRlIGFzeW5jIGNyZWF0ZU1lbnRpb25lZEV2ZW50cyhtZW50aW9uZWRVc2VyczogTWluaW11bVVzZXJbXSwgbm90ZTogTWlOb3RlLCBubTogTm90aWZpY2F0aW9uTWFuYWdlcikge1xuXHRcdGZvciAoY29uc3QgdSBvZiBtZW50aW9uZWRVc2Vycy5maWx0ZXIodSA9PiB0aGlzLnVzZXJFbnRpdHlTZXJ2aWNlLmlzTG9jYWxVc2VyKHUpKSkge1xuXHRcdFx0Y29uc3QgaXNUaHJlYWRNdXRlZCA9IGF3YWl0IHRoaXMubm90ZVRocmVhZE11dGluZ3NSZXBvc2l0b3J5LmV4aXN0cyh7XG5cdFx0XHRcdHdoZXJlOiB7XG5cdFx0XHRcdFx0dXNlcklkOiB1LmlkLFxuXHRcdFx0XHRcdHRocmVhZElkOiBub3RlLnRocmVhZElkID8/IG5vdGUuaWQsXG5cdFx0XHRcdH0sXG5cdFx0XHR9KTtcblxuXHRcdFx0aWYgKGlzVGhyZWFkTXV0ZWQpIHtcblx0XHRcdFx0Y29udGludWU7XG5cdFx0XHR9XG5cblx0XHRcdGNvbnN0IGRldGFpbFBhY2tlZE5vdGUgPSBhd2FpdCB0aGlzLm5vdGVFbnRpdHlTZXJ2aWNlLnBhY2sobm90ZSwgdSwge1xuXHRcdFx0XHRkZXRhaWw6IHRydWUsXG5cdFx0XHR9KTtcblxuXHRcdFx0dGhpcy5nbG9iYWxFdmVudFNlcnZpY2UucHVibGlzaE1haW5TdHJlYW0odS5pZCwgJ21lbnRpb24nLCBkZXRhaWxQYWNrZWROb3RlKTtcblx0XHRcdHRoaXMud2ViaG9va1NlcnZpY2UuZW5xdWV1ZVVzZXJXZWJob29rKHUuaWQsICdtZW50aW9uJywgeyBub3RlOiBkZXRhaWxQYWNrZWROb3RlIH0pO1xuXG5cdFx0XHQvLyBDcmVhdGUgbm90aWZpY2F0aW9uXG5cdFx0XHRubS5wdXNoKHUuaWQsICdtZW50aW9uJyk7XG5cdFx0fVxuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHByaXZhdGUgc2F2ZVJlcGx5KHJlcGx5OiBNaU5vdGUsIG5vdGU6IE1pTm90ZSkge1xuXHRcdHRoaXMubm90ZXNSZXBvc2l0b3J5LmluY3JlbWVudCh7IGlkOiByZXBseS5pZCB9LCAncmVwbGllc0NvdW50JywgMSk7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHJpdmF0ZSBhc3luYyByZW5kZXJOb3RlT3JSZW5vdGVBY3Rpdml0eShkYXRhOiBPcHRpb24sIG5vdGU6IE1pTm90ZSkge1xuXHRcdGlmIChkYXRhLmxvY2FsT25seSkgcmV0dXJuIG51bGw7XG5cblx0XHRjb25zdCBjb250ZW50ID0gdGhpcy5pc1Jlbm90ZShkYXRhKSAmJiAhdGhpcy5pc1F1b3RlKGRhdGEpXG5cdFx0XHQ/IHRoaXMuYXBSZW5kZXJlclNlcnZpY2UucmVuZGVyQW5ub3VuY2UoZGF0YS5yZW5vdGUudXJpID8gZGF0YS5yZW5vdGUudXJpIDogYCR7dGhpcy5jb25maWcudXJsfS9ub3Rlcy8ke2RhdGEucmVub3RlLmlkfWAsIG5vdGUpXG5cdFx0XHQ6IHRoaXMuYXBSZW5kZXJlclNlcnZpY2UucmVuZGVyQ3JlYXRlKGF3YWl0IHRoaXMuYXBSZW5kZXJlclNlcnZpY2UucmVuZGVyTm90ZShub3RlLCBmYWxzZSksIG5vdGUpO1xuXG5cdFx0cmV0dXJuIHRoaXMuYXBSZW5kZXJlclNlcnZpY2UuYWRkQ29udGV4dChjb250ZW50KTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwcml2YXRlIGluZGV4KG5vdGU6IE1pTm90ZSkge1xuXHRcdGlmIChub3RlLnRleHQgPT0gbnVsbCAmJiBub3RlLmN3ID09IG51bGwpIHJldHVybjtcblxuXHRcdHRoaXMuc2VhcmNoU2VydmljZS5pbmRleE5vdGUobm90ZSk7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHJpdmF0ZSBpbmNOb3Rlc0NvdW50T2ZVc2VyKHVzZXI6IHsgaWQ6IE1pVXNlclsnaWQnXTsgfSkge1xuXHRcdHRoaXMudXNlcnNSZXBvc2l0b3J5LmNyZWF0ZVF1ZXJ5QnVpbGRlcigpLnVwZGF0ZSgpXG5cdFx0XHQuc2V0KHtcblx0XHRcdFx0dXBkYXRlZEF0OiBuZXcgRGF0ZSgpLFxuXHRcdFx0XHRub3Rlc0NvdW50OiAoKSA9PiAnXCJub3Rlc0NvdW50XCIgKyAxJyxcblx0XHRcdH0pXG5cdFx0XHQud2hlcmUoJ2lkID0gOmlkJywgeyBpZDogdXNlci5pZCB9KVxuXHRcdFx0LmV4ZWN1dGUoKTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwcml2YXRlIGFzeW5jIGV4dHJhY3RNZW50aW9uZWRVc2Vycyh1c2VyOiB7IGhvc3Q6IE1pVXNlclsnaG9zdCddOyB9LCB0b2tlbnM6IG1mbS5NZm1Ob2RlW10pOiBQcm9taXNlPE1pVXNlcltdPiB7XG5cdFx0aWYgKHRva2VucyA9PSBudWxsKSByZXR1cm4gW107XG5cblx0XHRjb25zdCBtZW50aW9ucyA9IGV4dHJhY3RNZW50aW9ucyh0b2tlbnMpO1xuXHRcdGxldCBtZW50aW9uZWRVc2VycyA9IChhd2FpdCBQcm9taXNlLmFsbChtZW50aW9ucy5tYXAobSA9PlxuXHRcdFx0dGhpcy5yZW1vdGVVc2VyUmVzb2x2ZVNlcnZpY2UucmVzb2x2ZVVzZXIobS51c2VybmFtZSwgbS5ob3N0ID8/IHVzZXIuaG9zdCkuY2F0Y2goKCkgPT4gbnVsbCksXG5cdFx0KSkpLmZpbHRlcih4ID0+IHggIT0gbnVsbCk7XG5cblx0XHQvLyBEcm9wIGR1cGxpY2F0ZSB1c2Vyc1xuXHRcdG1lbnRpb25lZFVzZXJzID0gbWVudGlvbmVkVXNlcnMuZmlsdGVyKCh1LCBpLCBzZWxmKSA9PlxuXHRcdFx0aSA9PT0gc2VsZi5maW5kSW5kZXgodTIgPT4gdS5pZCA9PT0gdTIuaWQpLFxuXHRcdCk7XG5cblx0XHRyZXR1cm4gbWVudGlvbmVkVXNlcnM7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHJpdmF0ZSBhc3luYyBwdXNoVG9UbChub3RlOiBNaU5vdGUsIHVzZXI6IHsgaWQ6IE1pVXNlclsnaWQnXTsgaG9zdDogTWlVc2VyWydob3N0J107IH0pIHtcblx0XHRpZiAoIXRoaXMubWV0YS5lbmFibGVGYW5vdXRUaW1lbGluZSkgcmV0dXJuO1xuXG5cdFx0Y29uc3QgciA9IHRoaXMucmVkaXNGb3JUaW1lbGluZXMucGlwZWxpbmUoKTtcblxuXHRcdGlmIChub3RlLmNoYW5uZWxJZCkge1xuXHRcdFx0dGhpcy5mYW5vdXRUaW1lbGluZVNlcnZpY2UucHVzaChgY2hhbm5lbFRpbWVsaW5lOiR7bm90ZS5jaGFubmVsSWR9YCwgbm90ZS5pZCwgdGhpcy5jb25maWcucGVyQ2hhbm5lbE1heE5vdGVDYWNoZUNvdW50LCByKTtcblxuXHRcdFx0dGhpcy5mYW5vdXRUaW1lbGluZVNlcnZpY2UucHVzaChgdXNlclRpbWVsaW5lV2l0aENoYW5uZWw6JHt1c2VyLmlkfWAsIG5vdGUuaWQsIG5vdGUudXNlckhvc3QgPT0gbnVsbCA/IHRoaXMubWV0YS5wZXJMb2NhbFVzZXJVc2VyVGltZWxpbmVDYWNoZU1heCA6IHRoaXMubWV0YS5wZXJSZW1vdGVVc2VyVXNlclRpbWVsaW5lQ2FjaGVNYXgsIHIpO1xuXG5cdFx0XHRjb25zdCBjaGFubmVsRm9sbG93aW5ncyA9IGF3YWl0IHRoaXMuY2hhbm5lbEZvbGxvd2luZ3NSZXBvc2l0b3J5LmZpbmQoe1xuXHRcdFx0XHR3aGVyZToge1xuXHRcdFx0XHRcdGZvbGxvd2VlSWQ6IG5vdGUuY2hhbm5lbElkLFxuXHRcdFx0XHR9LFxuXHRcdFx0XHRzZWxlY3Q6IFsnZm9sbG93ZXJJZCddLFxuXHRcdFx0fSk7XG5cblx0XHRcdGZvciAoY29uc3QgY2hhbm5lbEZvbGxvd2luZyBvZiBjaGFubmVsRm9sbG93aW5ncykge1xuXHRcdFx0XHR0aGlzLmZhbm91dFRpbWVsaW5lU2VydmljZS5wdXNoKGBob21lVGltZWxpbmU6JHtjaGFubmVsRm9sbG93aW5nLmZvbGxvd2VySWR9YCwgbm90ZS5pZCwgdGhpcy5tZXRhLnBlclVzZXJIb21lVGltZWxpbmVDYWNoZU1heCwgcik7XG5cdFx0XHRcdGlmIChub3RlLmZpbGVJZHMubGVuZ3RoID4gMCkge1xuXHRcdFx0XHRcdHRoaXMuZmFub3V0VGltZWxpbmVTZXJ2aWNlLnB1c2goYGhvbWVUaW1lbGluZVdpdGhGaWxlczoke2NoYW5uZWxGb2xsb3dpbmcuZm9sbG93ZXJJZH1gLCBub3RlLmlkLCB0aGlzLm1ldGEucGVyVXNlckhvbWVUaW1lbGluZUNhY2hlTWF4IC8gMiwgcik7XG5cdFx0XHRcdH1cblx0XHRcdH1cblx0XHR9IGVsc2Uge1xuXHRcdFx0Ly8gVE9ETzog44Kt44Oj44OD44K344Ol77yfXG5cdFx0XHQvLyBlc2xpbnQtZGlzYWJsZS1uZXh0LWxpbmUgcHJlZmVyLWNvbnN0XG5cdFx0XHRsZXQgW2ZvbGxvd2luZ3MsIHVzZXJMaXN0TWVtYmVyc2hpcHNdID0gYXdhaXQgUHJvbWlzZS5hbGwoW1xuXHRcdFx0XHR0aGlzLmZvbGxvd2luZ3NSZXBvc2l0b3J5LmZpbmQoe1xuXHRcdFx0XHRcdHdoZXJlOiB7XG5cdFx0XHRcdFx0XHRmb2xsb3dlZUlkOiB1c2VyLmlkLFxuXHRcdFx0XHRcdFx0Zm9sbG93ZXJIb3N0OiBJc051bGwoKSxcblx0XHRcdFx0XHRcdGlzRm9sbG93ZXJIaWJlcm5hdGVkOiBmYWxzZSxcblx0XHRcdFx0XHR9LFxuXHRcdFx0XHRcdHNlbGVjdDogWydmb2xsb3dlcklkJywgJ3dpdGhSZXBsaWVzJ10sXG5cdFx0XHRcdH0pLFxuXHRcdFx0XHR0aGlzLnVzZXJMaXN0TWVtYmVyc2hpcHNSZXBvc2l0b3J5LmZpbmQoe1xuXHRcdFx0XHRcdHdoZXJlOiB7XG5cdFx0XHRcdFx0XHR1c2VySWQ6IHVzZXIuaWQsXG5cdFx0XHRcdFx0fSxcblx0XHRcdFx0XHRzZWxlY3Q6IFsndXNlckxpc3RJZCcsICd1c2VyTGlzdFVzZXJJZCcsICd3aXRoUmVwbGllcyddLFxuXHRcdFx0XHR9KSxcblx0XHRcdF0pO1xuXG5cdFx0XHRpZiAobm90ZS52aXNpYmlsaXR5ID09PSAnZm9sbG93ZXJzJykge1xuXHRcdFx0XHQvLyBUT0RPOiDph43jgZ3jgYbjgaDjgYvjgonkvZXjgajjgYvjgZfjgZ/jgYQgU2V0IOS9v+OBhu+8n1xuXHRcdFx0XHR1c2VyTGlzdE1lbWJlcnNoaXBzID0gdXNlckxpc3RNZW1iZXJzaGlwcy5maWx0ZXIoeCA9PiB4LnVzZXJMaXN0VXNlcklkID09PSB1c2VyLmlkIHx8IGZvbGxvd2luZ3Muc29tZShmID0+IGYuZm9sbG93ZXJJZCA9PT0geC51c2VyTGlzdFVzZXJJZCkpO1xuXHRcdFx0fVxuXG5cdFx0XHQvLyBUT0RPOiDjgYLjgb7jgorjgavjgoLmlbDjgYzlpJrjgYTjgaggcmVkaXNQaXBlbGluZS5leGVjIOOBq+WkseaVl+OBmeOCiyjnkIbnlLHjga/kuI3mmI4p44Gf44KB44CBM+S4h+S7tueoi+W6puOCkuebruWuieOBq+WIhuWJsuOBl+OBpuWun+ihjOOBmeOCi+OCiOOBhuOBq+OBmeOCi1xuXHRcdFx0Zm9yIChjb25zdCBmb2xsb3dpbmcgb2YgZm9sbG93aW5ncykge1xuXHRcdFx0XHQvLyDln7rmnKznmoTjgat2aXNpYmxlVXNlcklkc+OBq+OBr+iHqui6q+OBrmlk44GM5ZCr44G+44KM44Gm44GE44KL5YmN5o+Q44Gn44GC44KL44GT44GoXG5cdFx0XHRcdGlmIChub3RlLnZpc2liaWxpdHkgPT09ICdzcGVjaWZpZWQnICYmICFub3RlLnZpc2libGVVc2VySWRzLnNvbWUodiA9PiB2ID09PSBmb2xsb3dpbmcuZm9sbG93ZXJJZCkpIGNvbnRpbnVlO1xuXG5cdFx0XHRcdC8vIOOAjOiHquWIhuiHqui6q+OBuOOBrui/lOS/oSBvciDjgZ3jga7jg5Xjgqnjg63jg6/jg7zjgbjjga7ov5Tkv6HjgI3jga7jganjgaHjgonjgafjgoLjgarjgYTloLTlkIhcblx0XHRcdFx0aWYgKGlzUmVwbHkobm90ZSwgZm9sbG93aW5nLmZvbGxvd2VySWQpKSB7XG5cdFx0XHRcdFx0aWYgKCFmb2xsb3dpbmcud2l0aFJlcGxpZXMpIGNvbnRpbnVlO1xuXHRcdFx0XHR9XG5cblx0XHRcdFx0dGhpcy5mYW5vdXRUaW1lbGluZVNlcnZpY2UucHVzaChgaG9tZVRpbWVsaW5lOiR7Zm9sbG93aW5nLmZvbGxvd2VySWR9YCwgbm90ZS5pZCwgdGhpcy5tZXRhLnBlclVzZXJIb21lVGltZWxpbmVDYWNoZU1heCwgcik7XG5cdFx0XHRcdGlmIChub3RlLmZpbGVJZHMubGVuZ3RoID4gMCkge1xuXHRcdFx0XHRcdHRoaXMuZmFub3V0VGltZWxpbmVTZXJ2aWNlLnB1c2goYGhvbWVUaW1lbGluZVdpdGhGaWxlczoke2ZvbGxvd2luZy5mb2xsb3dlcklkfWAsIG5vdGUuaWQsIHRoaXMubWV0YS5wZXJVc2VySG9tZVRpbWVsaW5lQ2FjaGVNYXggLyAyLCByKTtcblx0XHRcdFx0fVxuXHRcdFx0fVxuXG5cdFx0XHRmb3IgKGNvbnN0IHVzZXJMaXN0TWVtYmVyc2hpcCBvZiB1c2VyTGlzdE1lbWJlcnNoaXBzKSB7XG5cdFx0XHRcdC8vIOODgOOCpOODrOOCr+ODiOOBruOBqOOBjeOAgeOBneOBruODquOCueODiOOBjOWvvuixoeWkluOBruODpuODvOOCtuODvOOBruWgtOWQiFxuXHRcdFx0XHRpZiAoXG5cdFx0XHRcdFx0bm90ZS52aXNpYmlsaXR5ID09PSAnc3BlY2lmaWVkJyAmJlxuXHRcdFx0XHRcdG5vdGUudXNlcklkICE9PSB1c2VyTGlzdE1lbWJlcnNoaXAudXNlckxpc3RVc2VySWQgJiZcblx0XHRcdFx0XHQhbm90ZS52aXNpYmxlVXNlcklkcy5zb21lKHYgPT4gdiA9PT0gdXNlckxpc3RNZW1iZXJzaGlwLnVzZXJMaXN0VXNlcklkKVxuXHRcdFx0XHQpIGNvbnRpbnVlO1xuXG5cdFx0XHRcdC8vIOOAjOiHquWIhuiHqui6q+OBuOOBrui/lOS/oSBvciDjgZ3jga7jg6rjgrnjg4jjga7kvZzmiJDogIXjgbjjga7ov5Tkv6HjgI3jga7jganjgaHjgonjgafjgoLjgarjgYTloLTlkIhcblx0XHRcdFx0aWYgKGlzUmVwbHkobm90ZSwgdXNlckxpc3RNZW1iZXJzaGlwLnVzZXJMaXN0VXNlcklkKSkge1xuXHRcdFx0XHRcdGlmICghdXNlckxpc3RNZW1iZXJzaGlwLndpdGhSZXBsaWVzKSBjb250aW51ZTtcblx0XHRcdFx0fVxuXG5cdFx0XHRcdHRoaXMuZmFub3V0VGltZWxpbmVTZXJ2aWNlLnB1c2goYHVzZXJMaXN0VGltZWxpbmU6JHt1c2VyTGlzdE1lbWJlcnNoaXAudXNlckxpc3RJZH1gLCBub3RlLmlkLCB0aGlzLm1ldGEucGVyVXNlckxpc3RUaW1lbGluZUNhY2hlTWF4LCByKTtcblx0XHRcdFx0aWYgKG5vdGUuZmlsZUlkcy5sZW5ndGggPiAwKSB7XG5cdFx0XHRcdFx0dGhpcy5mYW5vdXRUaW1lbGluZVNlcnZpY2UucHVzaChgdXNlckxpc3RUaW1lbGluZVdpdGhGaWxlczoke3VzZXJMaXN0TWVtYmVyc2hpcC51c2VyTGlzdElkfWAsIG5vdGUuaWQsIHRoaXMubWV0YS5wZXJVc2VyTGlzdFRpbWVsaW5lQ2FjaGVNYXggLyAyLCByKTtcblx0XHRcdFx0fVxuXHRcdFx0fVxuXG5cdFx0XHQvLyDoh6rliIboh6rouqvjga5IVExcblx0XHRcdGlmIChub3RlLnVzZXJIb3N0ID09IG51bGwpIHtcblx0XHRcdFx0aWYgKG5vdGUudmlzaWJpbGl0eSAhPT0gJ3NwZWNpZmllZCcgfHwgIW5vdGUudmlzaWJsZVVzZXJJZHMuc29tZSh2ID0+IHYgPT09IHVzZXIuaWQpKSB7XG5cdFx0XHRcdFx0dGhpcy5mYW5vdXRUaW1lbGluZVNlcnZpY2UucHVzaChgaG9tZVRpbWVsaW5lOiR7dXNlci5pZH1gLCBub3RlLmlkLCB0aGlzLm1ldGEucGVyVXNlckhvbWVUaW1lbGluZUNhY2hlTWF4LCByKTtcblx0XHRcdFx0XHRpZiAobm90ZS5maWxlSWRzLmxlbmd0aCA+IDApIHtcblx0XHRcdFx0XHRcdHRoaXMuZmFub3V0VGltZWxpbmVTZXJ2aWNlLnB1c2goYGhvbWVUaW1lbGluZVdpdGhGaWxlczoke3VzZXIuaWR9YCwgbm90ZS5pZCwgdGhpcy5tZXRhLnBlclVzZXJIb21lVGltZWxpbmVDYWNoZU1heCAvIDIsIHIpO1xuXHRcdFx0XHRcdH1cblx0XHRcdFx0fVxuXHRcdFx0fVxuXG5cdFx0XHQvLyDoh6rliIboh6rouqvku6XlpJbjgbjjga7ov5Tkv6Fcblx0XHRcdGlmIChpc1JlcGx5KG5vdGUpKSB7XG5cdFx0XHRcdHRoaXMuZmFub3V0VGltZWxpbmVTZXJ2aWNlLnB1c2goYHVzZXJUaW1lbGluZVdpdGhSZXBsaWVzOiR7dXNlci5pZH1gLCBub3RlLmlkLCBub3RlLnVzZXJIb3N0ID09IG51bGwgPyB0aGlzLm1ldGEucGVyTG9jYWxVc2VyVXNlclRpbWVsaW5lQ2FjaGVNYXggOiB0aGlzLm1ldGEucGVyUmVtb3RlVXNlclVzZXJUaW1lbGluZUNhY2hlTWF4LCByKTtcblxuXHRcdFx0XHRpZiAobm90ZS52aXNpYmlsaXR5ID09PSAncHVibGljJyAmJiBub3RlLnVzZXJIb3N0ID09IG51bGwpIHtcblx0XHRcdFx0XHR0aGlzLmZhbm91dFRpbWVsaW5lU2VydmljZS5wdXNoKCdsb2NhbFRpbWVsaW5lV2l0aFJlcGxpZXMnLCBub3RlLmlkLCAzMDAsIHIpO1xuXHRcdFx0XHRcdGlmIChub3RlLnJlcGx5VXNlckhvc3QgPT0gbnVsbCkge1xuXHRcdFx0XHRcdFx0dGhpcy5mYW5vdXRUaW1lbGluZVNlcnZpY2UucHVzaChgbG9jYWxUaW1lbGluZVdpdGhSZXBseVRvOiR7bm90ZS5yZXBseVVzZXJJZH1gLCBub3RlLmlkLCAzMDAgLyAxMCwgcik7XG5cdFx0XHRcdFx0fVxuXHRcdFx0XHR9XG5cdFx0XHR9IGVsc2Uge1xuXHRcdFx0XHR0aGlzLmZhbm91dFRpbWVsaW5lU2VydmljZS5wdXNoKGB1c2VyVGltZWxpbmU6JHt1c2VyLmlkfWAsIG5vdGUuaWQsIG5vdGUudXNlckhvc3QgPT0gbnVsbCA/IHRoaXMubWV0YS5wZXJMb2NhbFVzZXJVc2VyVGltZWxpbmVDYWNoZU1heCA6IHRoaXMubWV0YS5wZXJSZW1vdGVVc2VyVXNlclRpbWVsaW5lQ2FjaGVNYXgsIHIpO1xuXHRcdFx0XHRpZiAobm90ZS5maWxlSWRzLmxlbmd0aCA+IDApIHtcblx0XHRcdFx0XHR0aGlzLmZhbm91dFRpbWVsaW5lU2VydmljZS5wdXNoKGB1c2VyVGltZWxpbmVXaXRoRmlsZXM6JHt1c2VyLmlkfWAsIG5vdGUuaWQsIG5vdGUudXNlckhvc3QgPT0gbnVsbCA/IHRoaXMubWV0YS5wZXJMb2NhbFVzZXJVc2VyVGltZWxpbmVDYWNoZU1heCAvIDIgOiB0aGlzLm1ldGEucGVyUmVtb3RlVXNlclVzZXJUaW1lbGluZUNhY2hlTWF4IC8gMiwgcik7XG5cdFx0XHRcdH1cblxuXHRcdFx0XHRpZiAobm90ZS52aXNpYmlsaXR5ID09PSAncHVibGljJyAmJiBub3RlLnVzZXJIb3N0ID09IG51bGwpIHtcblx0XHRcdFx0XHR0aGlzLmZhbm91dFRpbWVsaW5lU2VydmljZS5wdXNoKCdsb2NhbFRpbWVsaW5lJywgbm90ZS5pZCwgMTAwMCwgcik7XG5cdFx0XHRcdFx0aWYgKG5vdGUuZmlsZUlkcy5sZW5ndGggPiAwKSB7XG5cdFx0XHRcdFx0XHR0aGlzLmZhbm91dFRpbWVsaW5lU2VydmljZS5wdXNoKCdsb2NhbFRpbWVsaW5lV2l0aEZpbGVzJywgbm90ZS5pZCwgNTAwLCByKTtcblx0XHRcdFx0XHR9XG5cdFx0XHRcdH1cblx0XHRcdH1cblxuXHRcdFx0aWYgKE1hdGgucmFuZG9tKCkgPCAwLjEpIHtcblx0XHRcdFx0cHJvY2Vzcy5uZXh0VGljaygoKSA9PiB7XG5cdFx0XHRcdFx0dGhpcy5jaGVja0hpYmVybmF0aW9uKGZvbGxvd2luZ3MpO1xuXHRcdFx0XHR9KTtcblx0XHRcdH1cblx0XHR9XG5cblx0XHRyLmV4ZWMoKTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgY2hlY2tIaWJlcm5hdGlvbihmb2xsb3dpbmdzOiBNaUZvbGxvd2luZ1tdKSB7XG5cdFx0aWYgKGZvbGxvd2luZ3MubGVuZ3RoID09PSAwKSByZXR1cm47XG5cblx0XHRjb25zdCBzaHVmZmxlID0gKGFycmF5OiBNaUZvbGxvd2luZ1tdKSA9PiB7XG5cdFx0XHRmb3IgKGxldCBpID0gYXJyYXkubGVuZ3RoIC0gMTsgaSA+IDA7IGktLSkge1xuXHRcdFx0XHRjb25zdCBqID0gTWF0aC5mbG9vcihNYXRoLnJhbmRvbSgpICogKGkgKyAxKSk7XG5cdFx0XHRcdFthcnJheVtpXSwgYXJyYXlbal1dID0gW2FycmF5W2pdLCBhcnJheVtpXV07XG5cdFx0XHR9XG5cdFx0XHRyZXR1cm4gYXJyYXk7XG5cdFx0fTtcblxuXHRcdC8vIOODqeODs+ODgOODoOOBq+acgOWkpzEwMDDku7bjgrXjg7Pjg5fjg6rjg7PjgrBcblx0XHRjb25zdCBzYW1wbGVzID0gc2h1ZmZsZShmb2xsb3dpbmdzKS5zbGljZSgwLCBNYXRoLm1pbihmb2xsb3dpbmdzLmxlbmd0aCwgMTAwMCkpO1xuXG5cdFx0Y29uc3QgaGliZXJuYXRlZFVzZXJzID0gYXdhaXQgdGhpcy51c2Vyc1JlcG9zaXRvcnkuZmluZCh7XG5cdFx0XHR3aGVyZToge1xuXHRcdFx0XHRpZDogSW4oc2FtcGxlcy5tYXAoeCA9PiB4LmZvbGxvd2VySWQpKSxcblx0XHRcdFx0bGFzdEFjdGl2ZURhdGU6IExlc3NUaGFuKG5ldyBEYXRlKERhdGUubm93KCkgLSAoMTAwMCAqIDYwICogNjAgKiAyNCAqIDUwKSkpLFxuXHRcdFx0fSxcblx0XHRcdHNlbGVjdDogWydpZCddLFxuXHRcdH0pO1xuXG5cdFx0aWYgKGhpYmVybmF0ZWRVc2Vycy5sZW5ndGggPiAwKSB7XG5cdFx0XHR0aGlzLnVzZXJzUmVwb3NpdG9yeS51cGRhdGUoe1xuXHRcdFx0XHRpZDogSW4oaGliZXJuYXRlZFVzZXJzLm1hcCh4ID0+IHguaWQpKSxcblx0XHRcdH0sIHtcblx0XHRcdFx0aXNIaWJlcm5hdGVkOiB0cnVlLFxuXHRcdFx0fSk7XG5cblx0XHRcdHRoaXMuZm9sbG93aW5nc1JlcG9zaXRvcnkudXBkYXRlKHtcblx0XHRcdFx0Zm9sbG93ZXJJZDogSW4oaGliZXJuYXRlZFVzZXJzLm1hcCh4ID0+IHguaWQpKSxcblx0XHRcdH0sIHtcblx0XHRcdFx0aXNGb2xsb3dlckhpYmVybmF0ZWQ6IHRydWUsXG5cdFx0XHR9KTtcblx0XHR9XG5cdH1cblxuXHRwdWJsaWMgY2hlY2tQcm9oaWJpdGVkV29yZHNDb250YWluKGNvbnRlbnQ6IFBhcmFtZXRlcnM8VXRpbGl0eVNlcnZpY2VbJ2NvbmNhdE5vdGVDb250ZW50c0ZvcktleVdvcmRDaGVjayddPlswXSwgcHJvaGliaXRlZFdvcmRzPzogc3RyaW5nW10pIHtcblx0XHRpZiAocHJvaGliaXRlZFdvcmRzID09IG51bGwpIHtcblx0XHRcdHByb2hpYml0ZWRXb3JkcyA9IHRoaXMubWV0YS5wcm9oaWJpdGVkV29yZHM7XG5cdFx0fVxuXG5cdFx0aWYgKFxuXHRcdFx0dGhpcy51dGlsaXR5U2VydmljZS5pc0tleVdvcmRJbmNsdWRlZChcblx0XHRcdFx0dGhpcy51dGlsaXR5U2VydmljZS5jb25jYXROb3RlQ29udGVudHNGb3JLZXlXb3JkQ2hlY2soY29udGVudCksXG5cdFx0XHRcdHByb2hpYml0ZWRXb3Jkcyxcblx0XHRcdClcblx0XHQpIHtcblx0XHRcdHJldHVybiB0cnVlO1xuXHRcdH1cblxuXHRcdHJldHVybiBmYWxzZTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwcml2YXRlIGNvbGxhcHNlTm90ZXNDb3VudChvbGRWYWx1ZTogbnVtYmVyLCBuZXdWYWx1ZTogbnVtYmVyKSB7XG5cdFx0cmV0dXJuIG9sZFZhbHVlICsgbmV3VmFsdWU7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHJpdmF0ZSBhc3luYyBwZXJmb3JtVXBkYXRlTm90ZXNDb3VudChpZDogTWlOb3RlWydpZCddLCBpbmNyQnk6IG51bWJlcikge1xuXHRcdGF3YWl0IHRoaXMuaW5zdGFuY2VzUmVwb3NpdG9yeS5pbmNyZW1lbnQoeyBpZDogaWQgfSwgJ25vdGVzQ291bnQnLCBpbmNyQnkpO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyBkaXNwb3NlKCk6IFByb21pc2U8dm9pZD4ge1xuXHRcdHRoaXMuI3NodXRkb3duQ29udHJvbGxlci5hYm9ydCgpO1xuXHRcdGF3YWl0IHRoaXMudXBkYXRlTm90ZXNDb3VudFF1ZXVlLnBlcmZvcm1BbGxOb3coKTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgb25BcHBsaWNhdGlvblNodXRkb3duKHNpZ25hbD86IHN0cmluZyB8IHVuZGVmaW5lZCk6IFByb21pc2U8dm9pZD4ge1xuXHRcdGF3YWl0IHRoaXMuZGlzcG9zZSgpO1xuXHR9XG59XG4iXSwibmFtZXMiOlsic2V0SW1tZWRpYXRlIiwibWZtIiwiSW4iLCJEYXRhU291cmNlIiwiSXNOdWxsIiwiTGVzc1RoYW4iLCJSZWRpcyIsIkluamVjdCIsIkluamVjdGFibGUiLCJleHRyYWN0TWVudGlvbnMiLCJleHRyYWN0Q3VzdG9tRW1vamlzRnJvbU1mbSIsImV4dHJhY3RIYXNodGFncyIsIk1pTm90ZSIsImNvbmNhdCIsIklkU2VydmljZSIsIk1pUG9sbCIsImlzRHVwbGljYXRlS2V5VmFsdWVFcnJvciIsIm5vcm1hbGl6ZUZvclNlYXJjaCIsIlJlbGF5U2VydmljZSIsIkZlZGVyYXRlZEluc3RhbmNlU2VydmljZSIsIkRJIiwiTm90ZXNDaGFydCIsIlBlclVzZXJOb3Rlc0NoYXJ0IiwiSW5zdGFuY2VDaGFydCIsIkFjdGl2ZVVzZXJzQ2hhcnQiLCJHbG9iYWxFdmVudFNlcnZpY2UiLCJOb3RpZmljYXRpb25TZXJ2aWNlIiwiVXNlcldlYmhvb2tTZXJ2aWNlIiwiSGFzaHRhZ1NlcnZpY2UiLCJBbnRlbm5hU2VydmljZSIsIlF1ZXVlU2VydmljZSIsIk5vdGVFbnRpdHlTZXJ2aWNlIiwiVXNlckVudGl0eVNlcnZpY2UiLCJBcFJlbmRlcmVyU2VydmljZSIsIkFwRGVsaXZlck1hbmFnZXJTZXJ2aWNlIiwiUmVtb3RlVXNlclJlc29sdmVTZXJ2aWNlIiwiYmluZFRoaXMiLCJEQl9NQVhfTk9URV9URVhUX0xFTkdUSCIsIlJvbGVTZXJ2aWNlIiwiU2VhcmNoU2VydmljZSIsIkZlYXR1cmVkU2VydmljZSIsIkZhbm91dFRpbWVsaW5lU2VydmljZSIsIlV0aWxpdHlTZXJ2aWNlIiwiVXNlckJsb2NraW5nU2VydmljZSIsImlzUmVwbHkiLCJ0cmFja1Byb21pc2UiLCJJZGVudGlmaWFibGVFcnJvciIsIkNvbGxhcHNlZFF1ZXVlIiwiQ2FjaGVTZXJ2aWNlIiwiaXNRdW90ZSIsImlzUmVub3RlIiwiTm90aWZpY2F0aW9uTWFuYWdlciIsIm5vdGlmaWVyIiwibm90ZSIsInF1ZXVlIiwibXV0aW5nc1JlcG9zaXRvcnkiLCJub3RpZmljYXRpb25TZXJ2aWNlIiwicHVzaCIsIm5vdGlmaWVlIiwicmVhc29uIiwiaWQiLCJleGlzdCIsImZpbmQiLCJ4IiwidGFyZ2V0Iiwibm90aWZ5IiwiY3JlYXRlTm90aWZpY2F0aW9uIiwibm90ZUlkIiwidGFyZ2V0Tm90ZUlkIiwicmVub3RlSWQiLCJOb3RlQ3JlYXRlU2VydmljZSIsIkFib3J0Q29udHJvbGxlciIsInVwZGF0ZU5vdGVzQ291bnRRdWV1ZSIsImNvbmZpZyIsIm1ldGEiLCJkYiIsInJlZGlzRm9yVGltZWxpbmVzIiwidXNlcnNSZXBvc2l0b3J5Iiwibm90ZXNSZXBvc2l0b3J5IiwiaW5zdGFuY2VzUmVwb3NpdG9yeSIsInVzZXJQcm9maWxlc1JlcG9zaXRvcnkiLCJ1c2VyTGlzdE1lbWJlcnNoaXBzUmVwb3NpdG9yeSIsImNoYW5uZWxzUmVwb3NpdG9yeSIsIm5vdGVUaHJlYWRNdXRpbmdzUmVwb3NpdG9yeSIsImZvbGxvd2luZ3NSZXBvc2l0b3J5IiwiY2hhbm5lbEZvbGxvd2luZ3NSZXBvc2l0b3J5IiwiYmxvY2tpbmdzUmVwb3NpdG9yeSIsImRyaXZlRmlsZXNSZXBvc2l0b3J5IiwidXNlckVudGl0eVNlcnZpY2UiLCJub3RlRW50aXR5U2VydmljZSIsImlkU2VydmljZSIsImdsb2JhbEV2ZW50U2VydmljZSIsInF1ZXVlU2VydmljZSIsImZhbm91dFRpbWVsaW5lU2VydmljZSIsInJlbGF5U2VydmljZSIsImZlZGVyYXRlZEluc3RhbmNlU2VydmljZSIsImhhc2h0YWdTZXJ2aWNlIiwiYW50ZW5uYVNlcnZpY2UiLCJ3ZWJob29rU2VydmljZSIsImZlYXR1cmVkU2VydmljZSIsInJlbW90ZVVzZXJSZXNvbHZlU2VydmljZSIsImFwRGVsaXZlck1hbmFnZXJTZXJ2aWNlIiwiYXBSZW5kZXJlclNlcnZpY2UiLCJyb2xlU2VydmljZSIsInNlYXJjaFNlcnZpY2UiLCJub3Rlc0NoYXJ0IiwicGVyVXNlck5vdGVzQ2hhcnQiLCJhY3RpdmVVc2Vyc0NoYXJ0IiwiaW5zdGFuY2VDaGFydCIsInV0aWxpdHlTZXJ2aWNlIiwidXNlckJsb2NraW5nU2VydmljZSIsImNhY2hlU2VydmljZSIsInByb2Nlc3MiLCJlbnYiLCJOT0RFX0VOViIsImNvbGxhcHNlTm90ZXNDb3VudCIsInBlcmZvcm1VcGRhdGVOb3Rlc0NvdW50IiwiZmV0Y2hBbmRDcmVhdGUiLCJ1c2VyIiwiZGF0YSIsInZpc2libGVVc2VycyIsInZpc2libGVVc2VySWRzIiwibGVuZ3RoIiwiZmluZEJ5IiwiZmlsZXMiLCJmaWxlSWRzIiwiY3JlYXRlUXVlcnlCdWlsZGVyIiwid2hlcmUiLCJ1c2VySWQiLCJvcmRlckJ5Iiwic2V0UGFyYW1ldGVycyIsImdldE1hbnkiLCJyZW5vdGUiLCJmaW5kT25lIiwicmVsYXRpb25zIiwiYmxvY2tFeGlzdCIsImV4aXN0cyIsImJsb2NrZXJJZCIsImJsb2NrZWVJZCIsInZpc2liaWxpdHkiLCJjaGFubmVsSWQiLCJyZW5vdGVDaGFubmVsIiwiZmluZE9uZUJ5IiwiYWxsb3dSZW5vdGVUb0V4dGVybmFsIiwicmVwbHkiLCJyZXBseUlkIiwiaXNWaXNpYmxlRm9yTWUiLCJwb2xsIiwiZXhwaXJlc0F0IiwiZ2V0VGltZSIsIkRhdGUiLCJub3ciLCJjaGFubmVsIiwiaXNBcmNoaXZlZCIsImNyZWF0ZSIsImNyZWF0ZWRBdCIsInRleHQiLCJjdyIsImxvY2FsT25seSIsInJlYWN0aW9uQWNjZXB0YW5jZSIsImFwTWVudGlvbnMiLCJhcEhhc2h0YWdzIiwiYXBFbW9qaXMiLCJzaWxlbnQiLCJzZW5zaXRpdmVXb3JkcyIsImlzS2V5V29yZEluY2x1ZGVkIiwiZ2V0VXNlclBvbGljaWVzIiwiY2FuUHVibGljTm90ZSIsImhhc1Byb2hpYml0ZWRXb3JkcyIsImNoZWNrUHJvaGliaXRlZFdvcmRzQ29udGFpbiIsInBvbGxDaG9pY2VzIiwiY2hvaWNlcyIsInByb2hpYml0ZWRXb3JkcyIsImluU2lsZW5jZWRJbnN0YW5jZSIsImlzU2lsZW5jZWRIb3N0Iiwic2lsZW5jZWRIb3N0cyIsImhvc3QiLCJFcnJvciIsInVzZXJIb3N0IiwiYmxvY2tlZCIsImNoZWNrQmxvY2tlZCIsInNsaWNlIiwidHJpbSIsInRhZ3MiLCJlbW9qaXMiLCJtZW50aW9uZWRVc2VycyIsInRva2VucyIsInBhcnNlIiwiY3dUb2tlbnMiLCJjaG9pY2VUb2tlbnMiLCJtYXAiLCJjaG9pY2UiLCJjb21iaW5lZFRva2VucyIsImV4dHJhY3RNZW50aW9uZWRVc2VycyIsImlzTWVkaWFTaWxlbmNlZEhvc3QiLCJtZWRpYVNpbGVuY2VkSG9zdHMiLCJmaWx0ZXIiLCJ0YWciLCJBcnJheSIsImZyb20iLCJzcGxpY2UiLCJzb21lIiwidSIsImZpbmRPbmVCeU9yRmFpbCIsIm1lbnRpb25MaW1pdCIsImluc2VydE5vdGUiLCJzaWduYWwiLCJ0aGVuIiwicG9zdE5vdGVDcmVhdGVkIiwiaW5zZXJ0IiwiZ2VuIiwiZmlsZSIsInRocmVhZElkIiwibmFtZSIsImhhc1BvbGwiLCJhdHRhY2hlZEZpbGVUeXBlcyIsInR5cGUiLCJyZXBseVVzZXJJZCIsInJlcGx5VXNlckhvc3QiLCJyZW5vdGVVc2VySWQiLCJyZW5vdGVVc2VySG9zdCIsInJlbm90ZUNoYW5uZWxJZCIsInVyaSIsInVybCIsIm1lbnRpb25zIiwicHJvZmlsZXMiLCJtZW50aW9uZWRSZW1vdGVVc2VycyIsIkpTT04iLCJzdHJpbmdpZnkiLCJpc1JlbW90ZVVzZXIiLCJwcm9maWxlIiwicCIsInVuZGVmaW5lZCIsInVzZXJuYW1lIiwidHJhbnNhY3Rpb24iLCJ0cmFuc2FjdGlvbmFsRW50aXR5TWFuYWdlciIsIm11bHRpcGxlIiwidm90ZXMiLCJmaWxsIiwibm90ZVZpc2liaWxpdHkiLCJlIiwiZXJyIiwiY29uc29sZSIsImVycm9yIiwidXBkYXRlIiwiZW5hYmxlQ2hhcnRzRm9yUmVtb3RlVXNlciIsImVuYWJsZVN0YXRzRm9yRmVkZXJhdGVkSW5zdGFuY2VzIiwiZmV0Y2hPclJlZ2lzdGVyIiwiaSIsImVucXVldWUiLCJlbmFibGVDaGFydHNGb3JGZWRlcmF0ZWRJbnN0YW5jZXMiLCJ1cGRhdGVOb3RlIiwidXBkYXRlSGFzaHRhZ3MiLCJpbmNOb3Rlc0NvdW50T2ZVc2VyIiwicHVzaFRvVGwiLCJhZGROb3RlVG9BbnRlbm5hcyIsInNhdmVSZXBseSIsImZvbGxvd2VlSWQiLCJmb2xsb3dpbmdzIiwiaXNQdXJlUmVub3RlIiwiZm9sbG93aW5nIiwiaXNSZW5vdGVNdXRlZCIsInVzZXJJZHNXaG9NZU11dGluZ1Jlbm90ZXMiLCJyZW5vdGVNdXRpbmdzQ2FjaGUiLCJmZXRjaCIsImZvbGxvd2VySWQiLCJoYXMiLCJpc0JvdCIsImluY1Jlbm90ZUNvdW50IiwiZGVsYXkiLCJlbmRlZFBvbGxOb3RpZmljYXRpb25RdWV1ZSIsImFkZCIsInJlbW92ZU9uQ29tcGxldGUiLCJhZ2UiLCJjb3VudCIsInJlbW92ZU9uRmFpbCIsImlzTG9jYWxVc2VyIiwid3JpdGUiLCJub3RlT2JqIiwicGFjayIsInNraXBIaWRlIiwid2l0aFJlYWN0aW9uQW5kVXNlclBhaXJDYWNoZSIsInB1Ymxpc2hOb3Rlc1N0cmVhbSIsImFkZE5vdGVUb1JvbGVUaW1lbGluZSIsImVucXVldWVVc2VyV2ViaG9vayIsIm5tIiwiY3JlYXRlTWVudGlvbmVkRXZlbnRzIiwiaXNUaHJlYWRNdXRlZCIsInB1Ymxpc2hNYWluU3RyZWFtIiwibm90ZUFjdGl2aXR5IiwicmVuZGVyTm90ZU9yUmVub3RlQWN0aXZpdHkiLCJkbSIsImNyZWF0ZURlbGl2ZXJNYW5hZ2VyIiwiYWRkRGlyZWN0UmVjaXBlIiwiaW5jbHVkZXMiLCJhZGRGb2xsb3dlcnNSZWNpcGUiLCJkZWxpdmVyVG9SZWxheXMiLCJleGVjdXRlIiwiaW5jcmVtZW50IiwibGFzdE5vdGVkQXQiLCJjb3VudEJ5IiwiaW5kZXgiLCJzZXQiLCJyZW5vdGVDb3VudCIsIk1hdGgiLCJyYW5kb20iLCJkYXRlIiwidXBkYXRlSW5DaGFubmVsTm90ZXNSYW5raW5nIiwidXBkYXRlR2xvYmFsTm90ZXNSYW5raW5nIiwidXBkYXRlUGVyVXNlck5vdGVzUmFua2luZyIsImRldGFpbFBhY2tlZE5vdGUiLCJkZXRhaWwiLCJjb250ZW50IiwicmVuZGVyQW5ub3VuY2UiLCJyZW5kZXJDcmVhdGUiLCJyZW5kZXJOb3RlIiwiYWRkQ29udGV4dCIsImluZGV4Tm90ZSIsInVwZGF0ZWRBdCIsIm5vdGVzQ291bnQiLCJQcm9taXNlIiwiYWxsIiwibSIsInJlc29sdmVVc2VyIiwiY2F0Y2giLCJzZWxmIiwiZmluZEluZGV4IiwidTIiLCJlbmFibGVGYW5vdXRUaW1lbGluZSIsInIiLCJwaXBlbGluZSIsInBlckNoYW5uZWxNYXhOb3RlQ2FjaGVDb3VudCIsInBlckxvY2FsVXNlclVzZXJUaW1lbGluZUNhY2hlTWF4IiwicGVyUmVtb3RlVXNlclVzZXJUaW1lbGluZUNhY2hlTWF4IiwiY2hhbm5lbEZvbGxvd2luZ3MiLCJzZWxlY3QiLCJjaGFubmVsRm9sbG93aW5nIiwicGVyVXNlckhvbWVUaW1lbGluZUNhY2hlTWF4IiwidXNlckxpc3RNZW1iZXJzaGlwcyIsImZvbGxvd2VySG9zdCIsImlzRm9sbG93ZXJIaWJlcm5hdGVkIiwidXNlckxpc3RVc2VySWQiLCJmIiwidiIsIndpdGhSZXBsaWVzIiwidXNlckxpc3RNZW1iZXJzaGlwIiwidXNlckxpc3RJZCIsInBlclVzZXJMaXN0VGltZWxpbmVDYWNoZU1heCIsIm5leHRUaWNrIiwiY2hlY2tIaWJlcm5hdGlvbiIsImV4ZWMiLCJzaHVmZmxlIiwiYXJyYXkiLCJqIiwiZmxvb3IiLCJzYW1wbGVzIiwibWluIiwiaGliZXJuYXRlZFVzZXJzIiwibGFzdEFjdGl2ZURhdGUiLCJpc0hpYmVybmF0ZWQiLCJjb25jYXROb3RlQ29udGVudHNGb3JLZXlXb3JkQ2hlY2siLCJvbGRWYWx1ZSIsIm5ld1ZhbHVlIiwiaW5jckJ5IiwiZGlzcG9zZSIsImFib3J0IiwicGVyZm9ybUFsbE5vdyIsIm9uQXBwbGljYXRpb25TaHV0ZG93biJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFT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