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
import { EntityNotFoundError, In } from "typeorm";
import { ModuleRef } from "@nestjs/core";
import { DI } from "../../di-symbols.js";
import { awaitAll } from "../../misc/prelude/await-all.js";
import { bindThis } from "../../decorators.js";
import { DebounceLoader } from "../../misc/loader.js";
import { shouldHideNoteByTime } from "../../misc/should-hide-note-by-time.js";
// is-renote.tsとよしなにリンク
function isPureRenote(note) {
    return note.renote != null && note.reply == null && note.text == null && note.cw == null && (note.fileIds == null || note.fileIds.length === 0) && !note.hasPoll;
}
function getAppearNoteIds(notes) {
    const appearNoteIds = new Set();
    for (const note of notes){
        if (isPureRenote(note)) {
            appearNoteIds.add(note.renoteId);
        } else {
            appearNoteIds.add(note.id);
        }
    }
    return appearNoteIds;
}
async function nullIfEntityNotFound(promise) {
    try {
        return await promise;
    } catch (err) {
        if (err instanceof EntityNotFoundError) {
            return null;
        }
        throw err;
    }
}
export class NoteEntityService {
    moduleRef;
    meta;
    usersRepository;
    notesRepository;
    followingsRepository;
    pollsRepository;
    pollVotesRepository;
    noteReactionsRepository;
    channelsRepository;
    userEntityService;
    driveFileEntityService;
    customEmojiService;
    reactionService;
    reactionsBufferingService;
    idService;
    cacheService;
    noteLoader = new DebounceLoader(this.findNoteOrFail);
    constructor(moduleRef, meta, usersRepository, notesRepository, followingsRepository, pollsRepository, pollVotesRepository, noteReactionsRepository, channelsRepository){
        this.moduleRef = moduleRef;
        this.meta = meta;
        this.usersRepository = usersRepository;
        this.notesRepository = notesRepository;
        this.followingsRepository = followingsRepository;
        this.pollsRepository = pollsRepository;
        this.pollVotesRepository = pollVotesRepository;
        this.noteReactionsRepository = noteReactionsRepository;
        this.channelsRepository = channelsRepository;
    }
    onModuleInit() {
        this.userEntityService = this.moduleRef.get('UserEntityService');
        this.driveFileEntityService = this.moduleRef.get('DriveFileEntityService');
        this.customEmojiService = this.moduleRef.get('CustomEmojiService');
        this.reactionService = this.moduleRef.get('ReactionService');
        this.reactionsBufferingService = this.moduleRef.get('ReactionsBufferingService');
        this.idService = this.moduleRef.get('IdService');
        this.cacheService = this.moduleRef.get('CacheService');
    }
    treatVisibility(packedNote) {
        if (packedNote.visibility === 'public' || packedNote.visibility === 'home') {
            const followersOnlyBefore = packedNote.user.makeNotesFollowersOnlyBefore;
            if (shouldHideNoteByTime(followersOnlyBefore, packedNote.createdAt)) {
                packedNote.visibility = 'followers';
            }
        }
        return packedNote.visibility;
    }
    async shouldHideNote(packedNote, meId) {
        if (meId === packedNote.userId) return false;
        // TODO: isVisibleForMe を使うようにしても良さそう(型違うけど)
        if (packedNote.user.requireSigninToViewContents && meId == null) {
            return true;
        }
        const hiddenBefore = packedNote.user.makeNotesHiddenBefore;
        if (shouldHideNoteByTime(hiddenBefore, packedNote.createdAt)) {
            return true;
        }
        // visibility が specified かつ自分が指定されていなかったら非表示
        if (packedNote.visibility === 'specified') {
            if (meId == null) {
                return true;
            } else {
                // 指定されているかどうか
                const specified = packedNote.visibleUserIds.some((id)=>meId === id);
                if (!specified) {
                    return true;
                }
            }
        }
        // visibility が followers かつ自分が投稿者のフォロワーでなかったら非表示
        if (packedNote.visibility === 'followers') {
            if (meId == null) {
                return true;
            } else if (packedNote.reply && meId === packedNote.reply.userId) {
                // 自分の投稿に対するリプライ
                return false;
            } else if (packedNote.mentions && packedNote.mentions.some((id)=>meId === id)) {
                // 自分へのメンション
                return false;
            } else {
                // フォロワーかどうか
                const followings = await this.cacheService.userFollowingsCache.fetch(meId);
                if (!Object.hasOwn(followings, packedNote.userId)) {
                    return true;
                }
            }
        }
        return false;
    }
    hideNote(packedNote) {
        packedNote.visibleUserIds = undefined;
        packedNote.fileIds = [];
        packedNote.files = [];
        packedNote.text = null;
        packedNote.poll = undefined;
        packedNote.cw = null;
        packedNote.isHidden = true;
    // TODO: hiddenReason みたいなのを提供しても良さそう
    }
    async populatePoll(note, meId) {
        const poll = await this.pollsRepository.findOneByOrFail({
            noteId: note.id
        });
        const choices = poll.choices.map((c)=>({
                text: c,
                votes: poll.votes[poll.choices.indexOf(c)],
                isVoted: false
            }));
        if (meId) {
            if (poll.multiple) {
                const votes = await this.pollVotesRepository.findBy({
                    userId: meId,
                    noteId: note.id
                });
                const myChoices = votes.map((v)=>v.choice);
                for (const myChoice of myChoices){
                    choices[myChoice].isVoted = true;
                }
            } else {
                const vote = await this.pollVotesRepository.findOneBy({
                    userId: meId,
                    noteId: note.id
                });
                if (vote) {
                    choices[vote.choice].isVoted = true;
                }
            }
        }
        return {
            multiple: poll.multiple,
            expiresAt: poll.expiresAt?.toISOString() ?? null,
            choices
        };
    }
    async populateMyReaction(note, meId, _hint_) {
        if (_hint_?.myReactions) {
            const reaction = _hint_.myReactions.get(note.id);
            if (reaction) {
                return this.reactionService.convertLegacyReaction(reaction);
            } else {
                return undefined;
            }
        }
        const reactionsCount = Object.values(note.reactions).reduce((a, b)=>a + b, 0);
        if (reactionsCount === 0) return undefined;
        if (note.reactionAndUserPairCache && reactionsCount <= note.reactionAndUserPairCache.length) {
            const pair = note.reactionAndUserPairCache.find((p)=>p.startsWith(meId));
            if (pair) {
                return this.reactionService.convertLegacyReaction(pair.split('/')[1]);
            } else {
                return undefined;
            }
        }
        // パフォーマンスのためノートが作成されてから2秒以上経っていない場合はリアクションを取得しない
        if (this.idService.parse(note.id).date.getTime() + 2000 > Date.now()) {
            return undefined;
        }
        const reaction = await this.noteReactionsRepository.findOneBy({
            userId: meId,
            noteId: note.id
        });
        if (reaction) {
            return this.reactionService.convertLegacyReaction(reaction.reaction);
        }
        return undefined;
    }
    async isVisibleForMe(note, meId) {
        // This code must always be synchronized with the checks in QueryService.generateVisibilityQuery.
        // visibility が specified かつ自分が指定されていなかったら非表示
        if (note.visibility === 'specified') {
            if (meId == null) {
                return false;
            } else if (meId === note.userId) {
                return true;
            } else {
                // 指定されているかどうか
                return note.visibleUserIds.some((id)=>meId === id);
            }
        }
        // visibility が followers かつ自分が投稿者のフォロワーでなかったら非表示
        if (note.visibility === 'followers') {
            if (meId == null) {
                return false;
            } else if (meId === note.userId) {
                return true;
            } else if (note.reply && meId === note.reply.userId) {
                // 自分の投稿に対するリプライ
                return true;
            } else if (note.mentions && note.mentions.some((id)=>meId === id)) {
                // 自分へのメンション
                return true;
            } else {
                // フォロワーかどうか
                const [following, user] = await Promise.all([
                    this.followingsRepository.count({
                        where: {
                            followeeId: note.userId,
                            followerId: meId
                        },
                        take: 1
                    }),
                    this.usersRepository.findOneByOrFail({
                        id: meId
                    })
                ]);
                /* If we know the following, everyhting is fine.

				But if we do not know the following, it might be that both the
				author of the note and the author of the like are remote users,
				in which case we can never know the following. Instead we have
				to assume that the users are following each other.
				*/ return following > 0 || note.userHost != null && user.host != null;
            }
        }
        return true;
    }
    async packAttachedFiles(fileIds, packedFiles) {
        const missingIds = [];
        for (const id of fileIds){
            if (!packedFiles.has(id)) missingIds.push(id);
        }
        if (missingIds.length) {
            const additionalMap = await this.driveFileEntityService.packManyByIdsMap(missingIds);
            for (const [k, v] of additionalMap){
                packedFiles.set(k, v);
            }
        }
        return fileIds.map((id)=>packedFiles.get(id)).filter((x)=>x != null);
    }
    async pack(src, me, options) {
        const opts = Object.assign({
            detail: true,
            skipHide: false,
            withReactionAndUserPairCache: false
        }, options);
        const meId = me ? me.id : null;
        const note = typeof src === 'object' ? src : await this.noteLoader.load(src);
        const host = note.userHost;
        const bufferedReactions = opts._hint_?.bufferedReactions != null ? opts._hint_.bufferedReactions.get(note.id) ?? {
            deltas: {},
            pairs: []
        } : this.meta.enableReactionsBuffering ? await this.reactionsBufferingService.get(note.id) : {
            deltas: {},
            pairs: []
        };
        const reactions = this.reactionService.convertLegacyReactions(this.reactionsBufferingService.mergeReactions(note.reactions, bufferedReactions.deltas ?? {}));
        const reactionAndUserPairCache = note.reactionAndUserPairCache.concat(bufferedReactions.pairs.map((x)=>x.join('/')));
        let text = note.text;
        if (note.name && (note.url ?? note.uri)) {
            text = `【${note.name}】\n${(note.text ?? '').trim()}\n\n${note.url ?? note.uri}`;
        }
        const channel = note.channelId ? note.channel ? note.channel : await this.channelsRepository.findOneBy({
            id: note.channelId
        }) : null;
        const reactionEmojiNames = Object.keys(reactions).filter((x)=>x.startsWith(':') && x.includes('@') && !x.includes('@.')) // リモートカスタム絵文字のみ
        .map((x)=>this.reactionService.decodeReaction(x).reaction.replaceAll(':', ''));
        const packedFiles = options?._hint_?.packedFiles;
        const packedUsers = options?._hint_?.packedUsers;
        const packed = await awaitAll({
            id: note.id,
            createdAt: this.idService.parse(note.id).date.toISOString(),
            userId: note.userId,
            user: packedUsers?.get(note.userId) ?? this.userEntityService.pack(note.user ?? note.userId, me),
            text: text,
            cw: note.cw,
            visibility: note.visibility,
            localOnly: note.localOnly,
            reactionAcceptance: note.reactionAcceptance,
            visibleUserIds: note.visibility === 'specified' ? note.visibleUserIds : undefined,
            renoteCount: note.renoteCount,
            repliesCount: note.repliesCount,
            reactionCount: Object.values(reactions).reduce((a, b)=>a + b, 0),
            reactions: reactions,
            reactionEmojis: this.customEmojiService.populateEmojis(reactionEmojiNames, host),
            reactionAndUserPairCache: opts.withReactionAndUserPairCache ? reactionAndUserPairCache : undefined,
            emojis: host != null ? this.customEmojiService.populateEmojis(note.emojis, host) : undefined,
            tags: note.tags.length > 0 ? note.tags : undefined,
            fileIds: note.fileIds,
            files: packedFiles != null ? this.packAttachedFiles(note.fileIds, packedFiles) : this.driveFileEntityService.packManyByIds(note.fileIds),
            replyId: note.replyId,
            renoteId: note.renoteId,
            channelId: note.channelId ?? undefined,
            channel: channel ? {
                id: channel.id,
                name: channel.name,
                color: channel.color,
                isSensitive: channel.isSensitive,
                allowRenoteToExternal: channel.allowRenoteToExternal,
                userId: channel.userId
            } : undefined,
            mentions: note.mentions.length > 0 ? note.mentions : undefined,
            hasPoll: note.hasPoll || undefined,
            uri: note.uri ?? undefined,
            url: note.url ?? undefined,
            ...opts.detail ? {
                clippedCount: note.clippedCount,
                // そもそもJOINしていない場合はundefined、JOINしたけど存在していなかった場合はnullで区別される
                reply: note.replyId && note.reply === null ? null : note.replyId ? nullIfEntityNotFound(this.pack(note.reply ?? note.replyId, me, {
                    detail: false,
                    skipHide: opts.skipHide,
                    withReactionAndUserPairCache: opts.withReactionAndUserPairCache,
                    _hint_: options?._hint_
                })) : undefined,
                // そもそもJOINしていない場合はundefined、JOINしたけど存在していなかった場合はnullで区別される
                renote: note.renoteId && note.renote === null ? null : note.renoteId ? nullIfEntityNotFound(this.pack(note.renote ?? note.renoteId, me, {
                    detail: true,
                    skipHide: opts.skipHide,
                    withReactionAndUserPairCache: opts.withReactionAndUserPairCache,
                    _hint_: options?._hint_
                })) : undefined,
                poll: note.hasPoll ? this.populatePoll(note, meId) : undefined,
                ...meId && Object.keys(reactions).length > 0 ? {
                    myReaction: this.populateMyReaction({
                        id: note.id,
                        reactions: reactions,
                        reactionAndUserPairCache: reactionAndUserPairCache
                    }, meId, options?._hint_)
                } : {}
            } : {}
        });
        this.treatVisibility(packed);
        if (!opts.skipHide && await this.shouldHideNote(packed, meId)) {
            this.hideNote(packed);
        }
        return packed;
    }
    async packMany(notes, me, options) {
        if (notes.length === 0) return [];
        const bufferedReactions = this.meta.enableReactionsBuffering ? await this.reactionsBufferingService.getMany([
            ...getAppearNoteIds(notes)
        ]) : null;
        const meId = me ? me.id : null;
        const myReactionsMap = new Map();
        if (meId) {
            const idsNeedFetchMyReaction = new Set();
            // パフォーマンスのためノートが作成されてから2秒以上経っていない場合はリアクションを取得しない
            const oldId = this.idService.gen(Date.now() - 2000);
            for (const note of notes){
                if (isPureRenote(note)) {
                    const reactionsCount = Object.values(this.reactionsBufferingService.mergeReactions(note.renote.reactions, bufferedReactions?.get(note.renote.id)?.deltas ?? {})).reduce((a, b)=>a + b, 0);
                    if (reactionsCount === 0) {
                        myReactionsMap.set(note.renote.id, null);
                    } else if (reactionsCount <= note.renote.reactionAndUserPairCache.length + (bufferedReactions?.get(note.renote.id)?.pairs.length ?? 0)) {
                        const pairInBuffer = bufferedReactions?.get(note.renote.id)?.pairs.find((p)=>p[0] === meId);
                        if (pairInBuffer) {
                            myReactionsMap.set(note.renote.id, pairInBuffer[1]);
                        } else {
                            const pair = note.renote.reactionAndUserPairCache.find((p)=>p.startsWith(meId));
                            myReactionsMap.set(note.renote.id, pair ? pair.split('/')[1] : null);
                        }
                    } else {
                        idsNeedFetchMyReaction.add(note.renote.id);
                    }
                } else {
                    if (note.id < oldId) {
                        const reactionsCount = Object.values(this.reactionsBufferingService.mergeReactions(note.reactions, bufferedReactions?.get(note.id)?.deltas ?? {})).reduce((a, b)=>a + b, 0);
                        if (reactionsCount === 0) {
                            myReactionsMap.set(note.id, null);
                        } else if (reactionsCount <= note.reactionAndUserPairCache.length + (bufferedReactions?.get(note.id)?.pairs.length ?? 0)) {
                            const pairInBuffer = bufferedReactions?.get(note.id)?.pairs.find((p)=>p[0] === meId);
                            if (pairInBuffer) {
                                myReactionsMap.set(note.id, pairInBuffer[1]);
                            } else {
                                const pair = note.reactionAndUserPairCache.find((p)=>p.startsWith(meId));
                                myReactionsMap.set(note.id, pair ? pair.split('/')[1] : null);
                            }
                        } else {
                            idsNeedFetchMyReaction.add(note.id);
                        }
                    } else {
                        myReactionsMap.set(note.id, null);
                    }
                }
            }
            const myReactions = idsNeedFetchMyReaction.size > 0 ? await this.noteReactionsRepository.findBy({
                userId: meId,
                noteId: In(Array.from(idsNeedFetchMyReaction))
            }) : [];
            for (const id of idsNeedFetchMyReaction){
                myReactionsMap.set(id, myReactions.find((reaction)=>reaction.noteId === id)?.reaction ?? null);
            }
        }
        await this.customEmojiService.prefetchEmojis(this.aggregateNoteEmojis(notes));
        // TODO: 本当は renote とか reply がないのに renoteId とか replyId があったらここで解決しておく
        const fileIds = notes.map((n)=>[
                n.fileIds,
                n.renote?.fileIds,
                n.reply?.fileIds
            ]).flat(2).filter((x)=>x != null);
        const packedFiles = fileIds.length > 0 ? await this.driveFileEntityService.packManyByIdsMap(fileIds) : new Map();
        const users = [
            ...notes.map(({ user, userId })=>user ?? userId),
            ...notes.map(({ replyUserId })=>replyUserId).filter((x)=>x != null),
            ...notes.map(({ renoteUserId })=>renoteUserId).filter((x)=>x != null)
        ];
        const packedUsers = await this.userEntityService.packMany(users, me).then((users)=>new Map(users.map((u)=>[
                    u.id,
                    u
                ])));
        return await Promise.all(notes.map((n)=>this.pack(n, me, {
                ...options,
                _hint_: {
                    bufferedReactions,
                    myReactions: myReactionsMap,
                    packedFiles,
                    packedUsers
                }
            })));
    }
    aggregateNoteEmojis(notes) {
        let emojis = [];
        for (const note of notes){
            emojis = emojis.concat(note.emojis.map((e)=>this.customEmojiService.parseEmojiStr(e, note.userHost)));
            if (note.renote) {
                emojis = emojis.concat(note.renote.emojis.map((e)=>this.customEmojiService.parseEmojiStr(e, note.renote.userHost)));
                if (note.renote.user) {
                    emojis = emojis.concat(note.renote.user.emojis.map((e)=>this.customEmojiService.parseEmojiStr(e, note.renote.userHost)));
                }
            }
            const customReactions = Object.keys(note.reactions).map((x)=>this.reactionService.decodeReaction(x)).filter((x)=>x.name != null);
            emojis = emojis.concat(customReactions);
            if (note.user) {
                emojis = emojis.concat(note.user.emojis.map((e)=>this.customEmojiService.parseEmojiStr(e, note.userHost)));
            }
        }
        return emojis.filter((x)=>x.name != null && x.host != null);
    }
    findNoteOrFail(id) {
        return this.notesRepository.findOneOrFail({
            where: {
                id
            },
            relations: [
                'user',
                'renote',
                'reply'
            ]
        });
    }
    async fetchDiffs(noteIds) {
        if (noteIds.length === 0) return [];
        const notes = await this.notesRepository.find({
            where: {
                id: In(noteIds)
            },
            select: {
                id: true,
                userHost: true,
                reactions: true,
                reactionAndUserPairCache: true
            }
        });
        const bufferedReactionsMap = this.meta.enableReactionsBuffering ? await this.reactionsBufferingService.getMany(noteIds) : null;
        const packings = notes.map((note)=>{
            const bufferedReactions = bufferedReactionsMap?.get(note.id);
            //const reactionAndUserPairCache = note.reactionAndUserPairCache.concat(bufferedReactions.pairs.map(x => x.join('/')));
            const reactions = this.reactionService.convertLegacyReactions(this.reactionsBufferingService.mergeReactions(note.reactions, bufferedReactions?.deltas ?? {}));
            const reactionEmojiNames = Object.keys(reactions).filter((x)=>x.startsWith(':') && x.includes('@') && !x.includes('@.')) // リモートカスタム絵文字のみ
            .map((x)=>this.reactionService.decodeReaction(x).reaction.replaceAll(':', ''));
            return this.customEmojiService.populateEmojis(reactionEmojiNames, note.userHost).then((reactionEmojis)=>({
                    id: note.id,
                    reactions,
                    reactionEmojis
                }));
        });
        return await Promise.all(packings);
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof Packed === "undefined" ? Object : Packed
    ]),
    _ts_metadata("design:returntype", Object)
], NoteEntityService.prototype, "treatVisibility", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof Packed === "undefined" ? Object : Packed,
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], NoteEntityService.prototype, "shouldHideNote", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof Packed === "undefined" ? Object : Packed
    ]),
    _ts_metadata("design:returntype", void 0)
], NoteEntityService.prototype, "hideNote", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiNote === "undefined" ? Object : MiNote,
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], NoteEntityService.prototype, "populatePoll", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        Object,
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], NoteEntityService.prototype, "populateMyReaction", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiNote === "undefined" ? Object : MiNote,
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], NoteEntityService.prototype, "isVisibleForMe", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        typeof Map === "undefined" ? Object : Map
    ]),
    _ts_metadata("design:returntype", Promise)
], NoteEntityService.prototype, "packAttachedFiles", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        Object,
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], NoteEntityService.prototype, "pack", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Array,
        Object,
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], NoteEntityService.prototype, "packMany", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Array
    ]),
    _ts_metadata("design:returntype", void 0)
], NoteEntityService.prototype, "aggregateNoteEmojis", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        String
    ]),
    _ts_metadata("design:returntype", typeof Promise === "undefined" ? Object : Promise)
], NoteEntityService.prototype, "findNoteOrFail", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Array
    ]),
    _ts_metadata("design:returntype", Promise)
], NoteEntityService.prototype, "fetchDiffs", null);
NoteEntityService = _ts_decorate([
    Injectable(),
    _ts_param(1, Inject(DI.meta)),
    _ts_param(2, Inject(DI.usersRepository)),
    _ts_param(3, Inject(DI.notesRepository)),
    _ts_param(4, Inject(DI.followingsRepository)),
    _ts_param(5, Inject(DI.pollsRepository)),
    _ts_param(6, Inject(DI.pollVotesRepository)),
    _ts_param(7, Inject(DI.noteReactionsRepository)),
    _ts_param(8, Inject(DI.channelsRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof ModuleRef === "undefined" ? Object : ModuleRef,
        typeof MiMeta === "undefined" ? Object : MiMeta,
        typeof UsersRepository === "undefined" ? Object : UsersRepository,
        typeof NotesRepository === "undefined" ? Object : NotesRepository,
        typeof FollowingsRepository === "undefined" ? Object : FollowingsRepository,
        typeof PollsRepository === "undefined" ? Object : PollsRepository,
        typeof PollVotesRepository === "undefined" ? Object : PollVotesRepository,
        typeof NoteReactionsRepository === "undefined" ? Object : NoteReactionsRepository,
        typeof ChannelsRepository === "undefined" ? Object : ChannelsRepository
    ])
], NoteEntityService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uL3NyYy9jb3JlL2VudGl0aWVzL05vdGVFbnRpdHlTZXJ2aWNlLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBJbmplY3QsIEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgeyBFbnRpdHlOb3RGb3VuZEVycm9yLCBJbiB9IGZyb20gJ3R5cGVvcm0nO1xuaW1wb3J0IHsgTW9kdWxlUmVmIH0gZnJvbSAnQG5lc3Rqcy9jb3JlJztcbmltcG9ydCB7IERJIH0gZnJvbSAnQC9kaS1zeW1ib2xzLmpzJztcbmltcG9ydCB0eXBlIHsgUGFja2VkIH0gZnJvbSAnQC9taXNjL2pzb24tc2NoZW1hLmpzJztcbmltcG9ydCB7IGF3YWl0QWxsIH0gZnJvbSAnQC9taXNjL3ByZWx1ZGUvYXdhaXQtYWxsLmpzJztcbmltcG9ydCB0eXBlIHsgTWlVc2VyIH0gZnJvbSAnQC9tb2RlbHMvVXNlci5qcyc7XG5pbXBvcnQgdHlwZSB7IE1pTm90ZSB9IGZyb20gJ0AvbW9kZWxzL05vdGUuanMnO1xuaW1wb3J0IHR5cGUgeyBVc2Vyc1JlcG9zaXRvcnksIE5vdGVzUmVwb3NpdG9yeSwgRm9sbG93aW5nc1JlcG9zaXRvcnksIFBvbGxzUmVwb3NpdG9yeSwgUG9sbFZvdGVzUmVwb3NpdG9yeSwgTm90ZVJlYWN0aW9uc1JlcG9zaXRvcnksIENoYW5uZWxzUmVwb3NpdG9yeSwgTWlNZXRhIH0gZnJvbSAnQC9tb2RlbHMvXy5qcyc7XG5pbXBvcnQgeyBiaW5kVGhpcyB9IGZyb20gJ0AvZGVjb3JhdG9ycy5qcyc7XG5pbXBvcnQgeyBEZWJvdW5jZUxvYWRlciB9IGZyb20gJ0AvbWlzYy9sb2FkZXIuanMnO1xuaW1wb3J0IHsgSWRTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL0lkU2VydmljZS5qcyc7XG5pbXBvcnQgeyBzaG91bGRIaWRlTm90ZUJ5VGltZSB9IGZyb20gJ0AvbWlzYy9zaG91bGQtaGlkZS1ub3RlLWJ5LXRpbWUuanMnO1xuaW1wb3J0IHsgUmVhY3Rpb25zQnVmZmVyaW5nU2VydmljZSB9IGZyb20gJ0AvY29yZS9SZWFjdGlvbnNCdWZmZXJpbmdTZXJ2aWNlLmpzJztcbmltcG9ydCB7IENhY2hlU2VydmljZSB9IGZyb20gJ0AvY29yZS9DYWNoZVNlcnZpY2UuanMnO1xuaW1wb3J0IHR5cGUgeyBPbk1vZHVsZUluaXQgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgdHlwZSB7IEN1c3RvbUVtb2ppU2VydmljZSB9IGZyb20gJy4uL0N1c3RvbUVtb2ppU2VydmljZS5qcyc7XG5pbXBvcnQgdHlwZSB7IFJlYWN0aW9uU2VydmljZSB9IGZyb20gJy4uL1JlYWN0aW9uU2VydmljZS5qcyc7XG5pbXBvcnQgdHlwZSB7IFVzZXJFbnRpdHlTZXJ2aWNlIH0gZnJvbSAnLi9Vc2VyRW50aXR5U2VydmljZS5qcyc7XG5pbXBvcnQgdHlwZSB7IERyaXZlRmlsZUVudGl0eVNlcnZpY2UgfSBmcm9tICcuL0RyaXZlRmlsZUVudGl0eVNlcnZpY2UuanMnO1xuXG4vLyBpcy1yZW5vdGUudHPjgajjgojjgZfjgarjgavjg6rjg7Pjgq9cbmZ1bmN0aW9uIGlzUHVyZVJlbm90ZShub3RlOiBNaU5vdGUpOiBub3RlIGlzIE1pTm90ZSAmIHsgcmVub3RlSWQ6IE1pTm90ZVsnaWQnXTsgcmVub3RlOiBNaU5vdGUgfSB7XG5cdHJldHVybiAoXG5cdFx0bm90ZS5yZW5vdGUgIT0gbnVsbCAmJlxuXHRcdG5vdGUucmVwbHkgPT0gbnVsbCAmJlxuXHRcdG5vdGUudGV4dCA9PSBudWxsICYmXG5cdFx0bm90ZS5jdyA9PSBudWxsICYmXG5cdFx0KG5vdGUuZmlsZUlkcyA9PSBudWxsIHx8IG5vdGUuZmlsZUlkcy5sZW5ndGggPT09IDApICYmXG5cdFx0IW5vdGUuaGFzUG9sbFxuXHQpO1xufVxuXG5mdW5jdGlvbiBnZXRBcHBlYXJOb3RlSWRzKG5vdGVzOiBNaU5vdGVbXSk6IFNldDxzdHJpbmc+IHtcblx0Y29uc3QgYXBwZWFyTm90ZUlkcyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuXHRmb3IgKGNvbnN0IG5vdGUgb2Ygbm90ZXMpIHtcblx0XHRpZiAoaXNQdXJlUmVub3RlKG5vdGUpKSB7XG5cdFx0XHRhcHBlYXJOb3RlSWRzLmFkZChub3RlLnJlbm90ZUlkKTtcblx0XHR9IGVsc2Uge1xuXHRcdFx0YXBwZWFyTm90ZUlkcy5hZGQobm90ZS5pZCk7XG5cdFx0fVxuXHR9XG5cdHJldHVybiBhcHBlYXJOb3RlSWRzO1xufVxuXG5hc3luYyBmdW5jdGlvbiBudWxsSWZFbnRpdHlOb3RGb3VuZDxUPihwcm9taXNlOiBQcm9taXNlPFQ+KTogUHJvbWlzZTxUIHwgbnVsbD4ge1xuXHR0cnkge1xuXHRcdHJldHVybiBhd2FpdCBwcm9taXNlO1xuXHR9IGNhdGNoIChlcnIpIHtcblx0XHRpZiAoZXJyIGluc3RhbmNlb2YgRW50aXR5Tm90Rm91bmRFcnJvcikge1xuXHRcdFx0cmV0dXJuIG51bGw7XG5cdFx0fVxuXHRcdHRocm93IGVycjtcblx0fVxufVxuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgY2xhc3MgTm90ZUVudGl0eVNlcnZpY2UgaW1wbGVtZW50cyBPbk1vZHVsZUluaXQge1xuXHRwcml2YXRlIHVzZXJFbnRpdHlTZXJ2aWNlOiBVc2VyRW50aXR5U2VydmljZTtcblx0cHJpdmF0ZSBkcml2ZUZpbGVFbnRpdHlTZXJ2aWNlOiBEcml2ZUZpbGVFbnRpdHlTZXJ2aWNlO1xuXHRwcml2YXRlIGN1c3RvbUVtb2ppU2VydmljZTogQ3VzdG9tRW1vamlTZXJ2aWNlO1xuXHRwcml2YXRlIHJlYWN0aW9uU2VydmljZTogUmVhY3Rpb25TZXJ2aWNlO1xuXHRwcml2YXRlIHJlYWN0aW9uc0J1ZmZlcmluZ1NlcnZpY2U6IFJlYWN0aW9uc0J1ZmZlcmluZ1NlcnZpY2U7XG5cdHByaXZhdGUgaWRTZXJ2aWNlOiBJZFNlcnZpY2U7XG5cdHByaXZhdGUgY2FjaGVTZXJ2aWNlOiBDYWNoZVNlcnZpY2U7XG5cdHByaXZhdGUgbm90ZUxvYWRlciA9IG5ldyBEZWJvdW5jZUxvYWRlcih0aGlzLmZpbmROb3RlT3JGYWlsKTtcblxuXHRjb25zdHJ1Y3Rvcihcblx0XHRwcml2YXRlIG1vZHVsZVJlZjogTW9kdWxlUmVmLFxuXG5cdFx0QEluamVjdChESS5tZXRhKVxuXHRcdHByaXZhdGUgbWV0YTogTWlNZXRhLFxuXG5cdFx0QEluamVjdChESS51c2Vyc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSB1c2Vyc1JlcG9zaXRvcnk6IFVzZXJzUmVwb3NpdG9yeSxcblxuXHRcdEBJbmplY3QoREkubm90ZXNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgbm90ZXNSZXBvc2l0b3J5OiBOb3Rlc1JlcG9zaXRvcnksXG5cblx0XHRASW5qZWN0KERJLmZvbGxvd2luZ3NSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgZm9sbG93aW5nc1JlcG9zaXRvcnk6IEZvbGxvd2luZ3NSZXBvc2l0b3J5LFxuXG5cdFx0QEluamVjdChESS5wb2xsc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSBwb2xsc1JlcG9zaXRvcnk6IFBvbGxzUmVwb3NpdG9yeSxcblxuXHRcdEBJbmplY3QoREkucG9sbFZvdGVzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIHBvbGxWb3Rlc1JlcG9zaXRvcnk6IFBvbGxWb3Rlc1JlcG9zaXRvcnksXG5cblx0XHRASW5qZWN0KERJLm5vdGVSZWFjdGlvbnNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgbm90ZVJlYWN0aW9uc1JlcG9zaXRvcnk6IE5vdGVSZWFjdGlvbnNSZXBvc2l0b3J5LFxuXG5cdFx0QEluamVjdChESS5jaGFubmVsc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSBjaGFubmVsc1JlcG9zaXRvcnk6IENoYW5uZWxzUmVwb3NpdG9yeSxcblxuXHRcdC8vcHJpdmF0ZSB1c2VyRW50aXR5U2VydmljZTogVXNlckVudGl0eVNlcnZpY2UsXG5cdFx0Ly9wcml2YXRlIGRyaXZlRmlsZUVudGl0eVNlcnZpY2U6IERyaXZlRmlsZUVudGl0eVNlcnZpY2UsXG5cdFx0Ly9wcml2YXRlIGN1c3RvbUVtb2ppU2VydmljZTogQ3VzdG9tRW1vamlTZXJ2aWNlLFxuXHRcdC8vcHJpdmF0ZSByZWFjdGlvblNlcnZpY2U6IFJlYWN0aW9uU2VydmljZSxcblx0XHQvL3ByaXZhdGUgcmVhY3Rpb25zQnVmZmVyaW5nU2VydmljZTogUmVhY3Rpb25zQnVmZmVyaW5nU2VydmljZSxcblx0XHQvL3ByaXZhdGUgaWRTZXJ2aWNlOiBJZFNlcnZpY2UsXG5cdFx0Ly9wcml2YXRlIGNhY2hlU2VydmljZTogQ2FjaGVTZXJ2aWNlLFxuXHQpIHtcblx0fVxuXG5cdG9uTW9kdWxlSW5pdCgpIHtcblx0XHR0aGlzLnVzZXJFbnRpdHlTZXJ2aWNlID0gdGhpcy5tb2R1bGVSZWYuZ2V0KCdVc2VyRW50aXR5U2VydmljZScpO1xuXHRcdHRoaXMuZHJpdmVGaWxlRW50aXR5U2VydmljZSA9IHRoaXMubW9kdWxlUmVmLmdldCgnRHJpdmVGaWxlRW50aXR5U2VydmljZScpO1xuXHRcdHRoaXMuY3VzdG9tRW1vamlTZXJ2aWNlID0gdGhpcy5tb2R1bGVSZWYuZ2V0KCdDdXN0b21FbW9qaVNlcnZpY2UnKTtcblx0XHR0aGlzLnJlYWN0aW9uU2VydmljZSA9IHRoaXMubW9kdWxlUmVmLmdldCgnUmVhY3Rpb25TZXJ2aWNlJyk7XG5cdFx0dGhpcy5yZWFjdGlvbnNCdWZmZXJpbmdTZXJ2aWNlID0gdGhpcy5tb2R1bGVSZWYuZ2V0KCdSZWFjdGlvbnNCdWZmZXJpbmdTZXJ2aWNlJyk7XG5cdFx0dGhpcy5pZFNlcnZpY2UgPSB0aGlzLm1vZHVsZVJlZi5nZXQoJ0lkU2VydmljZScpO1xuXHRcdHRoaXMuY2FjaGVTZXJ2aWNlID0gdGhpcy5tb2R1bGVSZWYuZ2V0KCdDYWNoZVNlcnZpY2UnKTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwcml2YXRlIHRyZWF0VmlzaWJpbGl0eShwYWNrZWROb3RlOiBQYWNrZWQ8J05vdGUnPik6IFBhY2tlZDwnTm90ZSc+Wyd2aXNpYmlsaXR5J10ge1xuXHRcdGlmIChwYWNrZWROb3RlLnZpc2liaWxpdHkgPT09ICdwdWJsaWMnIHx8IHBhY2tlZE5vdGUudmlzaWJpbGl0eSA9PT0gJ2hvbWUnKSB7XG5cdFx0XHRjb25zdCBmb2xsb3dlcnNPbmx5QmVmb3JlID0gcGFja2VkTm90ZS51c2VyLm1ha2VOb3Rlc0ZvbGxvd2Vyc09ubHlCZWZvcmU7XG5cdFx0XHRpZiAoc2hvdWxkSGlkZU5vdGVCeVRpbWUoZm9sbG93ZXJzT25seUJlZm9yZSwgcGFja2VkTm90ZS5jcmVhdGVkQXQpKSB7XG5cdFx0XHRcdHBhY2tlZE5vdGUudmlzaWJpbGl0eSA9ICdmb2xsb3dlcnMnO1xuXHRcdFx0fVxuXHRcdH1cblx0XHRyZXR1cm4gcGFja2VkTm90ZS52aXNpYmlsaXR5O1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyBzaG91bGRIaWRlTm90ZShwYWNrZWROb3RlOiBQYWNrZWQ8J05vdGUnPiwgbWVJZDogTWlVc2VyWydpZCddIHwgbnVsbCk6IFByb21pc2U8Ym9vbGVhbj4ge1xuXHRcdGlmIChtZUlkID09PSBwYWNrZWROb3RlLnVzZXJJZCkgcmV0dXJuIGZhbHNlO1xuXHRcdC8vIFRPRE86IGlzVmlzaWJsZUZvck1lIOOCkuS9v+OBhuOCiOOBhuOBq+OBl+OBpuOCguiJr+OBleOBneOBhijlnovpgZXjgYbjgZHjgakpXG5cblx0XHRpZiAocGFja2VkTm90ZS51c2VyLnJlcXVpcmVTaWduaW5Ub1ZpZXdDb250ZW50cyAmJiBtZUlkID09IG51bGwpIHtcblx0XHRcdHJldHVybiB0cnVlO1xuXHRcdH1cblxuXHRcdGNvbnN0IGhpZGRlbkJlZm9yZSA9IHBhY2tlZE5vdGUudXNlci5tYWtlTm90ZXNIaWRkZW5CZWZvcmU7XG5cdFx0aWYgKHNob3VsZEhpZGVOb3RlQnlUaW1lKGhpZGRlbkJlZm9yZSwgcGFja2VkTm90ZS5jcmVhdGVkQXQpKSB7XG5cdFx0XHRyZXR1cm4gdHJ1ZTtcblx0XHR9XG5cblx0XHQvLyB2aXNpYmlsaXR5IOOBjCBzcGVjaWZpZWQg44GL44Gk6Ieq5YiG44GM5oyH5a6a44GV44KM44Gm44GE44Gq44GL44Gj44Gf44KJ6Z2e6KGo56S6XG5cdFx0aWYgKHBhY2tlZE5vdGUudmlzaWJpbGl0eSA9PT0gJ3NwZWNpZmllZCcpIHtcblx0XHRcdGlmIChtZUlkID09IG51bGwpIHtcblx0XHRcdFx0cmV0dXJuIHRydWU7XG5cdFx0XHR9IGVsc2Uge1xuXHRcdFx0XHQvLyDmjIflrprjgZXjgozjgabjgYTjgovjgYvjganjgYbjgYtcblx0XHRcdFx0Y29uc3Qgc3BlY2lmaWVkID0gcGFja2VkTm90ZS52aXNpYmxlVXNlcklkcyEuc29tZShpZCA9PiBtZUlkID09PSBpZCk7XG5cblx0XHRcdFx0aWYgKCFzcGVjaWZpZWQpIHtcblx0XHRcdFx0XHRyZXR1cm4gdHJ1ZTtcblx0XHRcdFx0fVxuXHRcdFx0fVxuXHRcdH1cblxuXHRcdC8vIHZpc2liaWxpdHkg44GMIGZvbGxvd2VycyDjgYvjgaToh6rliIbjgYzmipXnqL/ogIXjga7jg5Xjgqnjg63jg6/jg7zjgafjgarjgYvjgaPjgZ/jgonpnZ7ooajnpLpcblx0XHRpZiAocGFja2VkTm90ZS52aXNpYmlsaXR5ID09PSAnZm9sbG93ZXJzJykge1xuXHRcdFx0aWYgKG1lSWQgPT0gbnVsbCkge1xuXHRcdFx0XHRyZXR1cm4gdHJ1ZTtcblx0XHRcdH0gZWxzZSBpZiAocGFja2VkTm90ZS5yZXBseSAmJiAobWVJZCA9PT0gcGFja2VkTm90ZS5yZXBseS51c2VySWQpKSB7XG5cdFx0XHRcdC8vIOiHquWIhuOBruaKleeov+OBq+WvvuOBmeOCi+ODquODl+ODqeOCpFxuXHRcdFx0XHRyZXR1cm4gZmFsc2U7XG5cdFx0XHR9IGVsc2UgaWYgKHBhY2tlZE5vdGUubWVudGlvbnMgJiYgcGFja2VkTm90ZS5tZW50aW9ucy5zb21lKGlkID0+IG1lSWQgPT09IGlkKSkge1xuXHRcdFx0XHQvLyDoh6rliIbjgbjjga7jg6Hjg7Pjgrfjg6fjg7Ncblx0XHRcdFx0cmV0dXJuIGZhbHNlO1xuXHRcdFx0fSBlbHNlIHtcblx0XHRcdFx0Ly8g44OV44Kp44Ot44Ov44O844GL44Gp44GG44GLXG5cdFx0XHRcdGNvbnN0IGZvbGxvd2luZ3MgPSBhd2FpdCB0aGlzLmNhY2hlU2VydmljZS51c2VyRm9sbG93aW5nc0NhY2hlLmZldGNoKG1lSWQpO1xuXHRcdFx0XHRpZiAoIU9iamVjdC5oYXNPd24oZm9sbG93aW5ncywgcGFja2VkTm90ZS51c2VySWQpKSB7XG5cdFx0XHRcdFx0cmV0dXJuIHRydWU7XG5cdFx0XHRcdH1cblx0XHRcdH1cblx0XHR9XG5cblx0XHRyZXR1cm4gZmFsc2U7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGhpZGVOb3RlKHBhY2tlZE5vdGU6IFBhY2tlZDwnTm90ZSc+KTogdm9pZCB7XG5cdFx0cGFja2VkTm90ZS52aXNpYmxlVXNlcklkcyA9IHVuZGVmaW5lZDtcblx0XHRwYWNrZWROb3RlLmZpbGVJZHMgPSBbXTtcblx0XHRwYWNrZWROb3RlLmZpbGVzID0gW107XG5cdFx0cGFja2VkTm90ZS50ZXh0ID0gbnVsbDtcblx0XHRwYWNrZWROb3RlLnBvbGwgPSB1bmRlZmluZWQ7XG5cdFx0cGFja2VkTm90ZS5jdyA9IG51bGw7XG5cdFx0cGFja2VkTm90ZS5pc0hpZGRlbiA9IHRydWU7XG5cdFx0Ly8gVE9ETzogaGlkZGVuUmVhc29uIOOBv+OBn+OBhOOBquOBruOCkuaPkOS+m+OBl+OBpuOCguiJr+OBleOBneOBhlxuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHByaXZhdGUgYXN5bmMgcG9wdWxhdGVQb2xsKG5vdGU6IE1pTm90ZSwgbWVJZDogTWlVc2VyWydpZCddIHwgbnVsbCkge1xuXHRcdGNvbnN0IHBvbGwgPSBhd2FpdCB0aGlzLnBvbGxzUmVwb3NpdG9yeS5maW5kT25lQnlPckZhaWwoeyBub3RlSWQ6IG5vdGUuaWQgfSk7XG5cdFx0Y29uc3QgY2hvaWNlcyA9IHBvbGwuY2hvaWNlcy5tYXAoYyA9PiAoe1xuXHRcdFx0dGV4dDogYyxcblx0XHRcdHZvdGVzOiBwb2xsLnZvdGVzW3BvbGwuY2hvaWNlcy5pbmRleE9mKGMpXSxcblx0XHRcdGlzVm90ZWQ6IGZhbHNlLFxuXHRcdH0pKTtcblxuXHRcdGlmIChtZUlkKSB7XG5cdFx0XHRpZiAocG9sbC5tdWx0aXBsZSkge1xuXHRcdFx0XHRjb25zdCB2b3RlcyA9IGF3YWl0IHRoaXMucG9sbFZvdGVzUmVwb3NpdG9yeS5maW5kQnkoe1xuXHRcdFx0XHRcdHVzZXJJZDogbWVJZCxcblx0XHRcdFx0XHRub3RlSWQ6IG5vdGUuaWQsXG5cdFx0XHRcdH0pO1xuXG5cdFx0XHRcdGNvbnN0IG15Q2hvaWNlcyA9IHZvdGVzLm1hcCh2ID0+IHYuY2hvaWNlKTtcblx0XHRcdFx0Zm9yIChjb25zdCBteUNob2ljZSBvZiBteUNob2ljZXMpIHtcblx0XHRcdFx0XHRjaG9pY2VzW215Q2hvaWNlXS5pc1ZvdGVkID0gdHJ1ZTtcblx0XHRcdFx0fVxuXHRcdFx0fSBlbHNlIHtcblx0XHRcdFx0Y29uc3Qgdm90ZSA9IGF3YWl0IHRoaXMucG9sbFZvdGVzUmVwb3NpdG9yeS5maW5kT25lQnkoe1xuXHRcdFx0XHRcdHVzZXJJZDogbWVJZCxcblx0XHRcdFx0XHRub3RlSWQ6IG5vdGUuaWQsXG5cdFx0XHRcdH0pO1xuXG5cdFx0XHRcdGlmICh2b3RlKSB7XG5cdFx0XHRcdFx0Y2hvaWNlc1t2b3RlLmNob2ljZV0uaXNWb3RlZCA9IHRydWU7XG5cdFx0XHRcdH1cblx0XHRcdH1cblx0XHR9XG5cblx0XHRyZXR1cm4ge1xuXHRcdFx0bXVsdGlwbGU6IHBvbGwubXVsdGlwbGUsXG5cdFx0XHRleHBpcmVzQXQ6IHBvbGwuZXhwaXJlc0F0Py50b0lTT1N0cmluZygpID8/IG51bGwsXG5cdFx0XHRjaG9pY2VzLFxuXHRcdH07XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIHBvcHVsYXRlTXlSZWFjdGlvbihub3RlOiB7IGlkOiBNaU5vdGVbJ2lkJ107IHJlYWN0aW9uczogTWlOb3RlWydyZWFjdGlvbnMnXTsgcmVhY3Rpb25BbmRVc2VyUGFpckNhY2hlPzogTWlOb3RlWydyZWFjdGlvbkFuZFVzZXJQYWlyQ2FjaGUnXTsgfSwgbWVJZDogTWlVc2VyWydpZCddLCBfaGludF8/OiB7XG5cdFx0bXlSZWFjdGlvbnM6IE1hcDxNaU5vdGVbJ2lkJ10sIHN0cmluZyB8IG51bGw+O1xuXHR9KSB7XG5cdFx0aWYgKF9oaW50Xz8ubXlSZWFjdGlvbnMpIHtcblx0XHRcdGNvbnN0IHJlYWN0aW9uID0gX2hpbnRfLm15UmVhY3Rpb25zLmdldChub3RlLmlkKTtcblx0XHRcdGlmIChyZWFjdGlvbikge1xuXHRcdFx0XHRyZXR1cm4gdGhpcy5yZWFjdGlvblNlcnZpY2UuY29udmVydExlZ2FjeVJlYWN0aW9uKHJlYWN0aW9uKTtcblx0XHRcdH0gZWxzZSB7XG5cdFx0XHRcdHJldHVybiB1bmRlZmluZWQ7XG5cdFx0XHR9XG5cdFx0fVxuXG5cdFx0Y29uc3QgcmVhY3Rpb25zQ291bnQgPSBPYmplY3QudmFsdWVzKG5vdGUucmVhY3Rpb25zKS5yZWR1Y2UoKGEsIGIpID0+IGEgKyBiLCAwKTtcblx0XHRpZiAocmVhY3Rpb25zQ291bnQgPT09IDApIHJldHVybiB1bmRlZmluZWQ7XG5cdFx0aWYgKG5vdGUucmVhY3Rpb25BbmRVc2VyUGFpckNhY2hlICYmIHJlYWN0aW9uc0NvdW50IDw9IG5vdGUucmVhY3Rpb25BbmRVc2VyUGFpckNhY2hlLmxlbmd0aCkge1xuXHRcdFx0Y29uc3QgcGFpciA9IG5vdGUucmVhY3Rpb25BbmRVc2VyUGFpckNhY2hlLmZpbmQocCA9PiBwLnN0YXJ0c1dpdGgobWVJZCkpO1xuXHRcdFx0aWYgKHBhaXIpIHtcblx0XHRcdFx0cmV0dXJuIHRoaXMucmVhY3Rpb25TZXJ2aWNlLmNvbnZlcnRMZWdhY3lSZWFjdGlvbihwYWlyLnNwbGl0KCcvJylbMV0pO1xuXHRcdFx0fSBlbHNlIHtcblx0XHRcdFx0cmV0dXJuIHVuZGVmaW5lZDtcblx0XHRcdH1cblx0XHR9XG5cblx0XHQvLyDjg5Hjg5Xjgqnjg7zjg57jg7Pjgrnjga7jgZ/jgoHjg47jg7zjg4jjgYzkvZzmiJDjgZXjgozjgabjgYvjgoky56eS5Lul5LiK57WM44Gj44Gm44GE44Gq44GE5aC05ZCI44Gv44Oq44Ki44Kv44K344On44Oz44KS5Y+W5b6X44GX44Gq44GEXG5cdFx0aWYgKHRoaXMuaWRTZXJ2aWNlLnBhcnNlKG5vdGUuaWQpLmRhdGUuZ2V0VGltZSgpICsgMjAwMCA+IERhdGUubm93KCkpIHtcblx0XHRcdHJldHVybiB1bmRlZmluZWQ7XG5cdFx0fVxuXG5cdFx0Y29uc3QgcmVhY3Rpb24gPSBhd2FpdCB0aGlzLm5vdGVSZWFjdGlvbnNSZXBvc2l0b3J5LmZpbmRPbmVCeSh7XG5cdFx0XHR1c2VySWQ6IG1lSWQsXG5cdFx0XHRub3RlSWQ6IG5vdGUuaWQsXG5cdFx0fSk7XG5cblx0XHRpZiAocmVhY3Rpb24pIHtcblx0XHRcdHJldHVybiB0aGlzLnJlYWN0aW9uU2VydmljZS5jb252ZXJ0TGVnYWN5UmVhY3Rpb24ocmVhY3Rpb24ucmVhY3Rpb24pO1xuXHRcdH1cblxuXHRcdHJldHVybiB1bmRlZmluZWQ7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIGlzVmlzaWJsZUZvck1lKG5vdGU6IE1pTm90ZSwgbWVJZDogTWlVc2VyWydpZCddIHwgbnVsbCk6IFByb21pc2U8Ym9vbGVhbj4ge1xuXHRcdC8vIFRoaXMgY29kZSBtdXN0IGFsd2F5cyBiZSBzeW5jaHJvbml6ZWQgd2l0aCB0aGUgY2hlY2tzIGluIFF1ZXJ5U2VydmljZS5nZW5lcmF0ZVZpc2liaWxpdHlRdWVyeS5cblx0XHQvLyB2aXNpYmlsaXR5IOOBjCBzcGVjaWZpZWQg44GL44Gk6Ieq5YiG44GM5oyH5a6a44GV44KM44Gm44GE44Gq44GL44Gj44Gf44KJ6Z2e6KGo56S6XG5cdFx0aWYgKG5vdGUudmlzaWJpbGl0eSA9PT0gJ3NwZWNpZmllZCcpIHtcblx0XHRcdGlmIChtZUlkID09IG51bGwpIHtcblx0XHRcdFx0cmV0dXJuIGZhbHNlO1xuXHRcdFx0fSBlbHNlIGlmIChtZUlkID09PSBub3RlLnVzZXJJZCkge1xuXHRcdFx0XHRyZXR1cm4gdHJ1ZTtcblx0XHRcdH0gZWxzZSB7XG5cdFx0XHRcdC8vIOaMh+WumuOBleOCjOOBpuOBhOOCi+OBi+OBqeOBhuOBi1xuXHRcdFx0XHRyZXR1cm4gbm90ZS52aXNpYmxlVXNlcklkcy5zb21lKGlkID0+IG1lSWQgPT09IGlkKTtcblx0XHRcdH1cblx0XHR9XG5cblx0XHQvLyB2aXNpYmlsaXR5IOOBjCBmb2xsb3dlcnMg44GL44Gk6Ieq5YiG44GM5oqV56i/6ICF44Gu44OV44Kp44Ot44Ov44O844Gn44Gq44GL44Gj44Gf44KJ6Z2e6KGo56S6XG5cdFx0aWYgKG5vdGUudmlzaWJpbGl0eSA9PT0gJ2ZvbGxvd2VycycpIHtcblx0XHRcdGlmIChtZUlkID09IG51bGwpIHtcblx0XHRcdFx0cmV0dXJuIGZhbHNlO1xuXHRcdFx0fSBlbHNlIGlmIChtZUlkID09PSBub3RlLnVzZXJJZCkge1xuXHRcdFx0XHRyZXR1cm4gdHJ1ZTtcblx0XHRcdH0gZWxzZSBpZiAobm90ZS5yZXBseSAmJiAobWVJZCA9PT0gbm90ZS5yZXBseS51c2VySWQpKSB7XG5cdFx0XHRcdC8vIOiHquWIhuOBruaKleeov+OBq+WvvuOBmeOCi+ODquODl+ODqeOCpFxuXHRcdFx0XHRyZXR1cm4gdHJ1ZTtcblx0XHRcdH0gZWxzZSBpZiAobm90ZS5tZW50aW9ucyAmJiBub3RlLm1lbnRpb25zLnNvbWUoaWQgPT4gbWVJZCA9PT0gaWQpKSB7XG5cdFx0XHRcdC8vIOiHquWIhuOBuOOBruODoeODs+OCt+ODp+ODs1xuXHRcdFx0XHRyZXR1cm4gdHJ1ZTtcblx0XHRcdH0gZWxzZSB7XG5cdFx0XHRcdC8vIOODleOCqeODreODr+ODvOOBi+OBqeOBhuOBi1xuXHRcdFx0XHRjb25zdCBbZm9sbG93aW5nLCB1c2VyXSA9IGF3YWl0IFByb21pc2UuYWxsKFtcblx0XHRcdFx0XHR0aGlzLmZvbGxvd2luZ3NSZXBvc2l0b3J5LmNvdW50KHtcblx0XHRcdFx0XHRcdHdoZXJlOiB7XG5cdFx0XHRcdFx0XHRcdGZvbGxvd2VlSWQ6IG5vdGUudXNlcklkLFxuXHRcdFx0XHRcdFx0XHRmb2xsb3dlcklkOiBtZUlkLFxuXHRcdFx0XHRcdFx0fSxcblx0XHRcdFx0XHRcdHRha2U6IDEsXG5cdFx0XHRcdFx0fSksXG5cdFx0XHRcdFx0dGhpcy51c2Vyc1JlcG9zaXRvcnkuZmluZE9uZUJ5T3JGYWlsKHsgaWQ6IG1lSWQgfSksXG5cdFx0XHRcdF0pO1xuXG5cdFx0XHRcdC8qIElmIHdlIGtub3cgdGhlIGZvbGxvd2luZywgZXZlcnlodGluZyBpcyBmaW5lLlxuXG5cdFx0XHRcdEJ1dCBpZiB3ZSBkbyBub3Qga25vdyB0aGUgZm9sbG93aW5nLCBpdCBtaWdodCBiZSB0aGF0IGJvdGggdGhlXG5cdFx0XHRcdGF1dGhvciBvZiB0aGUgbm90ZSBhbmQgdGhlIGF1dGhvciBvZiB0aGUgbGlrZSBhcmUgcmVtb3RlIHVzZXJzLFxuXHRcdFx0XHRpbiB3aGljaCBjYXNlIHdlIGNhbiBuZXZlciBrbm93IHRoZSBmb2xsb3dpbmcuIEluc3RlYWQgd2UgaGF2ZVxuXHRcdFx0XHR0byBhc3N1bWUgdGhhdCB0aGUgdXNlcnMgYXJlIGZvbGxvd2luZyBlYWNoIG90aGVyLlxuXHRcdFx0XHQqL1xuXHRcdFx0XHRyZXR1cm4gZm9sbG93aW5nID4gMCB8fCAobm90ZS51c2VySG9zdCAhPSBudWxsICYmIHVzZXIuaG9zdCAhPSBudWxsKTtcblx0XHRcdH1cblx0XHR9XG5cblx0XHRyZXR1cm4gdHJ1ZTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgcGFja0F0dGFjaGVkRmlsZXMoZmlsZUlkczogTWlOb3RlWydmaWxlSWRzJ10sIHBhY2tlZEZpbGVzOiBNYXA8TWlOb3RlWydmaWxlSWRzJ11bbnVtYmVyXSwgUGFja2VkPCdEcml2ZUZpbGUnPiB8IG51bGw+KTogUHJvbWlzZTxQYWNrZWQ8J0RyaXZlRmlsZSc+W10+IHtcblx0XHRjb25zdCBtaXNzaW5nSWRzID0gW107XG5cdFx0Zm9yIChjb25zdCBpZCBvZiBmaWxlSWRzKSB7XG5cdFx0XHRpZiAoIXBhY2tlZEZpbGVzLmhhcyhpZCkpIG1pc3NpbmdJZHMucHVzaChpZCk7XG5cdFx0fVxuXHRcdGlmIChtaXNzaW5nSWRzLmxlbmd0aCkge1xuXHRcdFx0Y29uc3QgYWRkaXRpb25hbE1hcCA9IGF3YWl0IHRoaXMuZHJpdmVGaWxlRW50aXR5U2VydmljZS5wYWNrTWFueUJ5SWRzTWFwKG1pc3NpbmdJZHMpO1xuXHRcdFx0Zm9yIChjb25zdCBbaywgdl0gb2YgYWRkaXRpb25hbE1hcCkge1xuXHRcdFx0XHRwYWNrZWRGaWxlcy5zZXQoaywgdik7XG5cdFx0XHR9XG5cdFx0fVxuXHRcdHJldHVybiBmaWxlSWRzLm1hcChpZCA9PiBwYWNrZWRGaWxlcy5nZXQoaWQpKS5maWx0ZXIoeCA9PiB4ICE9IG51bGwpO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyBwYWNrKFxuXHRcdHNyYzogTWlOb3RlWydpZCddIHwgTWlOb3RlLFxuXHRcdG1lPzogeyBpZDogTWlVc2VyWydpZCddIH0gfCBudWxsIHwgdW5kZWZpbmVkLFxuXHRcdG9wdGlvbnM/OiB7XG5cdFx0XHRkZXRhaWw/OiBib29sZWFuO1xuXHRcdFx0c2tpcEhpZGU/OiBib29sZWFuO1xuXHRcdFx0d2l0aFJlYWN0aW9uQW5kVXNlclBhaXJDYWNoZT86IGJvb2xlYW47XG5cdFx0XHRfaGludF8/OiB7XG5cdFx0XHRcdGJ1ZmZlcmVkUmVhY3Rpb25zOiBNYXA8TWlOb3RlWydpZCddLCB7IGRlbHRhczogUmVjb3JkPHN0cmluZywgbnVtYmVyPjsgcGFpcnM6IChbTWlVc2VyWydpZCddLCBzdHJpbmddKVtdIH0+IHwgbnVsbDtcblx0XHRcdFx0bXlSZWFjdGlvbnM6IE1hcDxNaU5vdGVbJ2lkJ10sIHN0cmluZyB8IG51bGw+O1xuXHRcdFx0XHRwYWNrZWRGaWxlczogTWFwPE1pTm90ZVsnZmlsZUlkcyddW251bWJlcl0sIFBhY2tlZDwnRHJpdmVGaWxlJz4gfCBudWxsPjtcblx0XHRcdFx0cGFja2VkVXNlcnM6IE1hcDxNaVVzZXJbJ2lkJ10sIFBhY2tlZDwnVXNlckxpdGUnPj5cblx0XHRcdH07XG5cdFx0fSxcblx0KTogUHJvbWlzZTxQYWNrZWQ8J05vdGUnPj4ge1xuXHRcdGNvbnN0IG9wdHMgPSBPYmplY3QuYXNzaWduKHtcblx0XHRcdGRldGFpbDogdHJ1ZSxcblx0XHRcdHNraXBIaWRlOiBmYWxzZSxcblx0XHRcdHdpdGhSZWFjdGlvbkFuZFVzZXJQYWlyQ2FjaGU6IGZhbHNlLFxuXHRcdH0sIG9wdGlvbnMpO1xuXG5cdFx0Y29uc3QgbWVJZCA9IG1lID8gbWUuaWQgOiBudWxsO1xuXHRcdGNvbnN0IG5vdGUgPSB0eXBlb2Ygc3JjID09PSAnb2JqZWN0JyA/IHNyYyA6IGF3YWl0IHRoaXMubm90ZUxvYWRlci5sb2FkKHNyYyk7XG5cdFx0Y29uc3QgaG9zdCA9IG5vdGUudXNlckhvc3Q7XG5cblx0XHRjb25zdCBidWZmZXJlZFJlYWN0aW9ucyA9IG9wdHMuX2hpbnRfPy5idWZmZXJlZFJlYWN0aW9ucyAhPSBudWxsXG5cdFx0XHQ/IChvcHRzLl9oaW50Xy5idWZmZXJlZFJlYWN0aW9ucy5nZXQobm90ZS5pZCkgPz8geyBkZWx0YXM6IHt9LCBwYWlyczogW10gfSlcblx0XHRcdDogdGhpcy5tZXRhLmVuYWJsZVJlYWN0aW9uc0J1ZmZlcmluZ1xuXHRcdFx0XHQ/IGF3YWl0IHRoaXMucmVhY3Rpb25zQnVmZmVyaW5nU2VydmljZS5nZXQobm90ZS5pZClcblx0XHRcdFx0OiB7IGRlbHRhczoge30sIHBhaXJzOiBbXSB9O1xuXHRcdGNvbnN0IHJlYWN0aW9ucyA9IHRoaXMucmVhY3Rpb25TZXJ2aWNlLmNvbnZlcnRMZWdhY3lSZWFjdGlvbnModGhpcy5yZWFjdGlvbnNCdWZmZXJpbmdTZXJ2aWNlLm1lcmdlUmVhY3Rpb25zKG5vdGUucmVhY3Rpb25zLCBidWZmZXJlZFJlYWN0aW9ucy5kZWx0YXMgPz8ge30pKTtcblxuXHRcdGNvbnN0IHJlYWN0aW9uQW5kVXNlclBhaXJDYWNoZSA9IG5vdGUucmVhY3Rpb25BbmRVc2VyUGFpckNhY2hlLmNvbmNhdChidWZmZXJlZFJlYWN0aW9ucy5wYWlycy5tYXAoeCA9PiB4LmpvaW4oJy8nKSkpO1xuXG5cdFx0bGV0IHRleHQgPSBub3RlLnRleHQ7XG5cblx0XHRpZiAobm90ZS5uYW1lICYmIChub3RlLnVybCA/PyBub3RlLnVyaSkpIHtcblx0XHRcdHRleHQgPSBg44CQJHtub3RlLm5hbWV944CRXFxuJHsobm90ZS50ZXh0ID8/ICcnKS50cmltKCl9XFxuXFxuJHtub3RlLnVybCA/PyBub3RlLnVyaX1gO1xuXHRcdH1cblxuXHRcdGNvbnN0IGNoYW5uZWwgPSBub3RlLmNoYW5uZWxJZFxuXHRcdFx0PyBub3RlLmNoYW5uZWxcblx0XHRcdFx0PyBub3RlLmNoYW5uZWxcblx0XHRcdFx0OiBhd2FpdCB0aGlzLmNoYW5uZWxzUmVwb3NpdG9yeS5maW5kT25lQnkoeyBpZDogbm90ZS5jaGFubmVsSWQgfSlcblx0XHRcdDogbnVsbDtcblxuXHRcdGNvbnN0IHJlYWN0aW9uRW1vamlOYW1lcyA9IE9iamVjdC5rZXlzKHJlYWN0aW9ucylcblx0XHRcdC5maWx0ZXIoeCA9PiB4LnN0YXJ0c1dpdGgoJzonKSAmJiB4LmluY2x1ZGVzKCdAJykgJiYgIXguaW5jbHVkZXMoJ0AuJykpIC8vIOODquODouODvOODiOOCq+OCueOCv+ODoOe1teaWh+Wtl+OBruOBv1xuXHRcdFx0Lm1hcCh4ID0+IHRoaXMucmVhY3Rpb25TZXJ2aWNlLmRlY29kZVJlYWN0aW9uKHgpLnJlYWN0aW9uLnJlcGxhY2VBbGwoJzonLCAnJykpO1xuXHRcdGNvbnN0IHBhY2tlZEZpbGVzID0gb3B0aW9ucz8uX2hpbnRfPy5wYWNrZWRGaWxlcztcblx0XHRjb25zdCBwYWNrZWRVc2VycyA9IG9wdGlvbnM/Ll9oaW50Xz8ucGFja2VkVXNlcnM7XG5cblx0XHRjb25zdCBwYWNrZWQ6IFBhY2tlZDwnTm90ZSc+ID0gYXdhaXQgYXdhaXRBbGwoe1xuXHRcdFx0aWQ6IG5vdGUuaWQsXG5cdFx0XHRjcmVhdGVkQXQ6IHRoaXMuaWRTZXJ2aWNlLnBhcnNlKG5vdGUuaWQpLmRhdGUudG9JU09TdHJpbmcoKSxcblx0XHRcdHVzZXJJZDogbm90ZS51c2VySWQsXG5cdFx0XHR1c2VyOiBwYWNrZWRVc2Vycz8uZ2V0KG5vdGUudXNlcklkKSA/PyB0aGlzLnVzZXJFbnRpdHlTZXJ2aWNlLnBhY2sobm90ZS51c2VyID8/IG5vdGUudXNlcklkLCBtZSksXG5cdFx0XHR0ZXh0OiB0ZXh0LFxuXHRcdFx0Y3c6IG5vdGUuY3csXG5cdFx0XHR2aXNpYmlsaXR5OiBub3RlLnZpc2liaWxpdHksXG5cdFx0XHRsb2NhbE9ubHk6IG5vdGUubG9jYWxPbmx5LFxuXHRcdFx0cmVhY3Rpb25BY2NlcHRhbmNlOiBub3RlLnJlYWN0aW9uQWNjZXB0YW5jZSxcblx0XHRcdHZpc2libGVVc2VySWRzOiBub3RlLnZpc2liaWxpdHkgPT09ICdzcGVjaWZpZWQnID8gbm90ZS52aXNpYmxlVXNlcklkcyA6IHVuZGVmaW5lZCxcblx0XHRcdHJlbm90ZUNvdW50OiBub3RlLnJlbm90ZUNvdW50LFxuXHRcdFx0cmVwbGllc0NvdW50OiBub3RlLnJlcGxpZXNDb3VudCxcblx0XHRcdHJlYWN0aW9uQ291bnQ6IE9iamVjdC52YWx1ZXMocmVhY3Rpb25zKS5yZWR1Y2UoKGEsIGIpID0+IGEgKyBiLCAwKSxcblx0XHRcdHJlYWN0aW9uczogcmVhY3Rpb25zLFxuXHRcdFx0cmVhY3Rpb25FbW9qaXM6IHRoaXMuY3VzdG9tRW1vamlTZXJ2aWNlLnBvcHVsYXRlRW1vamlzKHJlYWN0aW9uRW1vamlOYW1lcywgaG9zdCksXG5cdFx0XHRyZWFjdGlvbkFuZFVzZXJQYWlyQ2FjaGU6IG9wdHMud2l0aFJlYWN0aW9uQW5kVXNlclBhaXJDYWNoZSA/IHJlYWN0aW9uQW5kVXNlclBhaXJDYWNoZSA6IHVuZGVmaW5lZCxcblx0XHRcdGVtb2ppczogaG9zdCAhPSBudWxsID8gdGhpcy5jdXN0b21FbW9qaVNlcnZpY2UucG9wdWxhdGVFbW9qaXMobm90ZS5lbW9qaXMsIGhvc3QpIDogdW5kZWZpbmVkLFxuXHRcdFx0dGFnczogbm90ZS50YWdzLmxlbmd0aCA+IDAgPyBub3RlLnRhZ3MgOiB1bmRlZmluZWQsXG5cdFx0XHRmaWxlSWRzOiBub3RlLmZpbGVJZHMsXG5cdFx0XHRmaWxlczogcGFja2VkRmlsZXMgIT0gbnVsbCA/IHRoaXMucGFja0F0dGFjaGVkRmlsZXMobm90ZS5maWxlSWRzLCBwYWNrZWRGaWxlcykgOiB0aGlzLmRyaXZlRmlsZUVudGl0eVNlcnZpY2UucGFja01hbnlCeUlkcyhub3RlLmZpbGVJZHMpLFxuXHRcdFx0cmVwbHlJZDogbm90ZS5yZXBseUlkLFxuXHRcdFx0cmVub3RlSWQ6IG5vdGUucmVub3RlSWQsXG5cdFx0XHRjaGFubmVsSWQ6IG5vdGUuY2hhbm5lbElkID8/IHVuZGVmaW5lZCxcblx0XHRcdGNoYW5uZWw6IGNoYW5uZWwgPyB7XG5cdFx0XHRcdGlkOiBjaGFubmVsLmlkLFxuXHRcdFx0XHRuYW1lOiBjaGFubmVsLm5hbWUsXG5cdFx0XHRcdGNvbG9yOiBjaGFubmVsLmNvbG9yLFxuXHRcdFx0XHRpc1NlbnNpdGl2ZTogY2hhbm5lbC5pc1NlbnNpdGl2ZSxcblx0XHRcdFx0YWxsb3dSZW5vdGVUb0V4dGVybmFsOiBjaGFubmVsLmFsbG93UmVub3RlVG9FeHRlcm5hbCxcblx0XHRcdFx0dXNlcklkOiBjaGFubmVsLnVzZXJJZCxcblx0XHRcdH0gOiB1bmRlZmluZWQsXG5cdFx0XHRtZW50aW9uczogbm90ZS5tZW50aW9ucy5sZW5ndGggPiAwID8gbm90ZS5tZW50aW9ucyA6IHVuZGVmaW5lZCxcblx0XHRcdGhhc1BvbGw6IG5vdGUuaGFzUG9sbCB8fCB1bmRlZmluZWQsXG5cdFx0XHR1cmk6IG5vdGUudXJpID8/IHVuZGVmaW5lZCxcblx0XHRcdHVybDogbm90ZS51cmwgPz8gdW5kZWZpbmVkLFxuXG5cdFx0XHQuLi4ob3B0cy5kZXRhaWwgPyB7XG5cdFx0XHRcdGNsaXBwZWRDb3VudDogbm90ZS5jbGlwcGVkQ291bnQsXG5cblx0XHRcdFx0Ly8g44Gd44KC44Gd44KCSk9JTuOBl+OBpuOBhOOBquOBhOWgtOWQiOOBr3VuZGVmaW5lZOOAgUpPSU7jgZfjgZ/jgZHjganlrZjlnKjjgZfjgabjgYTjgarjgYvjgaPjgZ/loLTlkIjjga9udWxs44Gn5Yy65Yil44GV44KM44KLXG5cdFx0XHRcdHJlcGx5OiAobm90ZS5yZXBseUlkICYmIG5vdGUucmVwbHkgPT09IG51bGwpID8gbnVsbCA6IG5vdGUucmVwbHlJZCA/IG51bGxJZkVudGl0eU5vdEZvdW5kKHRoaXMucGFjayhub3RlLnJlcGx5ID8/IG5vdGUucmVwbHlJZCwgbWUsIHtcblx0XHRcdFx0XHRkZXRhaWw6IGZhbHNlLFxuXHRcdFx0XHRcdHNraXBIaWRlOiBvcHRzLnNraXBIaWRlLFxuXHRcdFx0XHRcdHdpdGhSZWFjdGlvbkFuZFVzZXJQYWlyQ2FjaGU6IG9wdHMud2l0aFJlYWN0aW9uQW5kVXNlclBhaXJDYWNoZSxcblx0XHRcdFx0XHRfaGludF86IG9wdGlvbnM/Ll9oaW50Xyxcblx0XHRcdFx0fSkpIDogdW5kZWZpbmVkLFxuXG5cdFx0XHRcdC8vIOOBneOCguOBneOCgkpPSU7jgZfjgabjgYTjgarjgYTloLTlkIjjga91bmRlZmluZWTjgIFKT0lO44GX44Gf44GR44Gp5a2Y5Zyo44GX44Gm44GE44Gq44GL44Gj44Gf5aC05ZCI44GvbnVsbOOBp+WMuuWIpeOBleOCjOOCi1xuXHRcdFx0XHRyZW5vdGU6IChub3RlLnJlbm90ZUlkICYmIG5vdGUucmVub3RlID09PSBudWxsKSA/IG51bGwgOiBub3RlLnJlbm90ZUlkID8gbnVsbElmRW50aXR5Tm90Rm91bmQodGhpcy5wYWNrKG5vdGUucmVub3RlID8/IG5vdGUucmVub3RlSWQsIG1lLCB7XG5cdFx0XHRcdFx0ZGV0YWlsOiB0cnVlLFxuXHRcdFx0XHRcdHNraXBIaWRlOiBvcHRzLnNraXBIaWRlLFxuXHRcdFx0XHRcdHdpdGhSZWFjdGlvbkFuZFVzZXJQYWlyQ2FjaGU6IG9wdHMud2l0aFJlYWN0aW9uQW5kVXNlclBhaXJDYWNoZSxcblx0XHRcdFx0XHRfaGludF86IG9wdGlvbnM/Ll9oaW50Xyxcblx0XHRcdFx0fSkpIDogdW5kZWZpbmVkLFxuXG5cdFx0XHRcdHBvbGw6IG5vdGUuaGFzUG9sbCA/IHRoaXMucG9wdWxhdGVQb2xsKG5vdGUsIG1lSWQpIDogdW5kZWZpbmVkLFxuXG5cdFx0XHRcdC4uLihtZUlkICYmIE9iamVjdC5rZXlzKHJlYWN0aW9ucykubGVuZ3RoID4gMCA/IHtcblx0XHRcdFx0XHRteVJlYWN0aW9uOiB0aGlzLnBvcHVsYXRlTXlSZWFjdGlvbih7XG5cdFx0XHRcdFx0XHRpZDogbm90ZS5pZCxcblx0XHRcdFx0XHRcdHJlYWN0aW9uczogcmVhY3Rpb25zLFxuXHRcdFx0XHRcdFx0cmVhY3Rpb25BbmRVc2VyUGFpckNhY2hlOiByZWFjdGlvbkFuZFVzZXJQYWlyQ2FjaGUsXG5cdFx0XHRcdFx0fSwgbWVJZCwgb3B0aW9ucz8uX2hpbnRfKSxcblx0XHRcdFx0fSA6IHt9KSxcblx0XHRcdH0gOiB7fSksXG5cdFx0fSk7XG5cblx0XHR0aGlzLnRyZWF0VmlzaWJpbGl0eShwYWNrZWQpO1xuXG5cdFx0aWYgKCFvcHRzLnNraXBIaWRlICYmIGF3YWl0IHRoaXMuc2hvdWxkSGlkZU5vdGUocGFja2VkLCBtZUlkKSkge1xuXHRcdFx0dGhpcy5oaWRlTm90ZShwYWNrZWQpO1xuXHRcdH1cblxuXHRcdHJldHVybiBwYWNrZWQ7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIHBhY2tNYW55KFxuXHRcdG5vdGVzOiBNaU5vdGVbXSxcblx0XHRtZT86IHsgaWQ6IE1pVXNlclsnaWQnXSB9IHwgbnVsbCB8IHVuZGVmaW5lZCxcblx0XHRvcHRpb25zPzoge1xuXHRcdFx0ZGV0YWlsPzogYm9vbGVhbjtcblx0XHRcdHNraXBIaWRlPzogYm9vbGVhbjtcblx0XHR9LFxuXHQpIHtcblx0XHRpZiAobm90ZXMubGVuZ3RoID09PSAwKSByZXR1cm4gW107XG5cblx0XHRjb25zdCBidWZmZXJlZFJlYWN0aW9ucyA9IHRoaXMubWV0YS5lbmFibGVSZWFjdGlvbnNCdWZmZXJpbmcgPyBhd2FpdCB0aGlzLnJlYWN0aW9uc0J1ZmZlcmluZ1NlcnZpY2UuZ2V0TWFueShbLi4uZ2V0QXBwZWFyTm90ZUlkcyhub3RlcyldKSA6IG51bGw7XG5cblx0XHRjb25zdCBtZUlkID0gbWUgPyBtZS5pZCA6IG51bGw7XG5cdFx0Y29uc3QgbXlSZWFjdGlvbnNNYXAgPSBuZXcgTWFwPE1pTm90ZVsnaWQnXSwgc3RyaW5nIHwgbnVsbD4oKTtcblx0XHRpZiAobWVJZCkge1xuXHRcdFx0Y29uc3QgaWRzTmVlZEZldGNoTXlSZWFjdGlvbiA9IG5ldyBTZXQ8TWlOb3RlWydpZCddPigpO1xuXG5cdFx0XHQvLyDjg5Hjg5Xjgqnjg7zjg57jg7Pjgrnjga7jgZ/jgoHjg47jg7zjg4jjgYzkvZzmiJDjgZXjgozjgabjgYvjgoky56eS5Lul5LiK57WM44Gj44Gm44GE44Gq44GE5aC05ZCI44Gv44Oq44Ki44Kv44K344On44Oz44KS5Y+W5b6X44GX44Gq44GEXG5cdFx0XHRjb25zdCBvbGRJZCA9IHRoaXMuaWRTZXJ2aWNlLmdlbihEYXRlLm5vdygpIC0gMjAwMCk7XG5cblx0XHRcdGZvciAoY29uc3Qgbm90ZSBvZiBub3Rlcykge1xuXHRcdFx0XHRpZiAoaXNQdXJlUmVub3RlKG5vdGUpKSB7XG5cdFx0XHRcdFx0Y29uc3QgcmVhY3Rpb25zQ291bnQgPSBPYmplY3QudmFsdWVzKHRoaXMucmVhY3Rpb25zQnVmZmVyaW5nU2VydmljZS5tZXJnZVJlYWN0aW9ucyhub3RlLnJlbm90ZS5yZWFjdGlvbnMsIGJ1ZmZlcmVkUmVhY3Rpb25zPy5nZXQobm90ZS5yZW5vdGUuaWQpPy5kZWx0YXMgPz8ge30pKS5yZWR1Y2UoKGEsIGIpID0+IGEgKyBiLCAwKTtcblx0XHRcdFx0XHRpZiAocmVhY3Rpb25zQ291bnQgPT09IDApIHtcblx0XHRcdFx0XHRcdG15UmVhY3Rpb25zTWFwLnNldChub3RlLnJlbm90ZS5pZCwgbnVsbCk7XG5cdFx0XHRcdFx0fSBlbHNlIGlmIChyZWFjdGlvbnNDb3VudCA8PSBub3RlLnJlbm90ZS5yZWFjdGlvbkFuZFVzZXJQYWlyQ2FjaGUubGVuZ3RoICsgKGJ1ZmZlcmVkUmVhY3Rpb25zPy5nZXQobm90ZS5yZW5vdGUuaWQpPy5wYWlycy5sZW5ndGggPz8gMCkpIHtcblx0XHRcdFx0XHRcdGNvbnN0IHBhaXJJbkJ1ZmZlciA9IGJ1ZmZlcmVkUmVhY3Rpb25zPy5nZXQobm90ZS5yZW5vdGUuaWQpPy5wYWlycy5maW5kKHAgPT4gcFswXSA9PT0gbWVJZCk7XG5cdFx0XHRcdFx0XHRpZiAocGFpckluQnVmZmVyKSB7XG5cdFx0XHRcdFx0XHRcdG15UmVhY3Rpb25zTWFwLnNldChub3RlLnJlbm90ZS5pZCwgcGFpckluQnVmZmVyWzFdKTtcblx0XHRcdFx0XHRcdH0gZWxzZSB7XG5cdFx0XHRcdFx0XHRcdGNvbnN0IHBhaXIgPSBub3RlLnJlbm90ZS5yZWFjdGlvbkFuZFVzZXJQYWlyQ2FjaGUuZmluZChwID0+IHAuc3RhcnRzV2l0aChtZUlkKSk7XG5cdFx0XHRcdFx0XHRcdG15UmVhY3Rpb25zTWFwLnNldChub3RlLnJlbm90ZS5pZCwgcGFpciA/IHBhaXIuc3BsaXQoJy8nKVsxXSA6IG51bGwpO1xuXHRcdFx0XHRcdFx0fVxuXHRcdFx0XHRcdH0gZWxzZSB7XG5cdFx0XHRcdFx0XHRpZHNOZWVkRmV0Y2hNeVJlYWN0aW9uLmFkZChub3RlLnJlbm90ZS5pZCk7XG5cdFx0XHRcdFx0fVxuXHRcdFx0XHR9IGVsc2Uge1xuXHRcdFx0XHRcdGlmIChub3RlLmlkIDwgb2xkSWQpIHtcblx0XHRcdFx0XHRcdGNvbnN0IHJlYWN0aW9uc0NvdW50ID0gT2JqZWN0LnZhbHVlcyh0aGlzLnJlYWN0aW9uc0J1ZmZlcmluZ1NlcnZpY2UubWVyZ2VSZWFjdGlvbnMobm90ZS5yZWFjdGlvbnMsIGJ1ZmZlcmVkUmVhY3Rpb25zPy5nZXQobm90ZS5pZCk/LmRlbHRhcyA/PyB7fSkpLnJlZHVjZSgoYSwgYikgPT4gYSArIGIsIDApO1xuXHRcdFx0XHRcdFx0aWYgKHJlYWN0aW9uc0NvdW50ID09PSAwKSB7XG5cdFx0XHRcdFx0XHRcdG15UmVhY3Rpb25zTWFwLnNldChub3RlLmlkLCBudWxsKTtcblx0XHRcdFx0XHRcdH0gZWxzZSBpZiAocmVhY3Rpb25zQ291bnQgPD0gbm90ZS5yZWFjdGlvbkFuZFVzZXJQYWlyQ2FjaGUubGVuZ3RoICsgKGJ1ZmZlcmVkUmVhY3Rpb25zPy5nZXQobm90ZS5pZCk/LnBhaXJzLmxlbmd0aCA/PyAwKSkge1xuXHRcdFx0XHRcdFx0XHRjb25zdCBwYWlySW5CdWZmZXIgPSBidWZmZXJlZFJlYWN0aW9ucz8uZ2V0KG5vdGUuaWQpPy5wYWlycy5maW5kKHAgPT4gcFswXSA9PT0gbWVJZCk7XG5cdFx0XHRcdFx0XHRcdGlmIChwYWlySW5CdWZmZXIpIHtcblx0XHRcdFx0XHRcdFx0XHRteVJlYWN0aW9uc01hcC5zZXQobm90ZS5pZCwgcGFpckluQnVmZmVyWzFdKTtcblx0XHRcdFx0XHRcdFx0fSBlbHNlIHtcblx0XHRcdFx0XHRcdFx0XHRjb25zdCBwYWlyID0gbm90ZS5yZWFjdGlvbkFuZFVzZXJQYWlyQ2FjaGUuZmluZChwID0+IHAuc3RhcnRzV2l0aChtZUlkKSk7XG5cdFx0XHRcdFx0XHRcdFx0bXlSZWFjdGlvbnNNYXAuc2V0KG5vdGUuaWQsIHBhaXIgPyBwYWlyLnNwbGl0KCcvJylbMV0gOiBudWxsKTtcblx0XHRcdFx0XHRcdFx0fVxuXHRcdFx0XHRcdFx0fSBlbHNlIHtcblx0XHRcdFx0XHRcdFx0aWRzTmVlZEZldGNoTXlSZWFjdGlvbi5hZGQobm90ZS5pZCk7XG5cdFx0XHRcdFx0XHR9XG5cdFx0XHRcdFx0fSBlbHNlIHtcblx0XHRcdFx0XHRcdG15UmVhY3Rpb25zTWFwLnNldChub3RlLmlkLCBudWxsKTtcblx0XHRcdFx0XHR9XG5cdFx0XHRcdH1cblx0XHRcdH1cblxuXHRcdFx0Y29uc3QgbXlSZWFjdGlvbnMgPSBpZHNOZWVkRmV0Y2hNeVJlYWN0aW9uLnNpemUgPiAwID8gYXdhaXQgdGhpcy5ub3RlUmVhY3Rpb25zUmVwb3NpdG9yeS5maW5kQnkoe1xuXHRcdFx0XHR1c2VySWQ6IG1lSWQsXG5cdFx0XHRcdG5vdGVJZDogSW4oQXJyYXkuZnJvbShpZHNOZWVkRmV0Y2hNeVJlYWN0aW9uKSksXG5cdFx0XHR9KSA6IFtdO1xuXG5cdFx0XHRmb3IgKGNvbnN0IGlkIG9mIGlkc05lZWRGZXRjaE15UmVhY3Rpb24pIHtcblx0XHRcdFx0bXlSZWFjdGlvbnNNYXAuc2V0KGlkLCBteVJlYWN0aW9ucy5maW5kKHJlYWN0aW9uID0+IHJlYWN0aW9uLm5vdGVJZCA9PT0gaWQpPy5yZWFjdGlvbiA/PyBudWxsKTtcblx0XHRcdH1cblx0XHR9XG5cblx0XHRhd2FpdCB0aGlzLmN1c3RvbUVtb2ppU2VydmljZS5wcmVmZXRjaEVtb2ppcyh0aGlzLmFnZ3JlZ2F0ZU5vdGVFbW9qaXMobm90ZXMpKTtcblx0XHQvLyBUT0RPOiDmnKzlvZPjga8gcmVub3RlIOOBqOOBiyByZXBseSDjgYzjgarjgYTjga7jgasgcmVub3RlSWQg44Go44GLIHJlcGx5SWQg44GM44GC44Gj44Gf44KJ44GT44GT44Gn6Kej5rG644GX44Gm44GK44GPXG5cdFx0Y29uc3QgZmlsZUlkcyA9IG5vdGVzLm1hcChuID0+IFtuLmZpbGVJZHMsIG4ucmVub3RlPy5maWxlSWRzLCBuLnJlcGx5Py5maWxlSWRzXSkuZmxhdCgyKS5maWx0ZXIoeCA9PiB4ICE9IG51bGwpO1xuXHRcdGNvbnN0IHBhY2tlZEZpbGVzID0gZmlsZUlkcy5sZW5ndGggPiAwID8gYXdhaXQgdGhpcy5kcml2ZUZpbGVFbnRpdHlTZXJ2aWNlLnBhY2tNYW55QnlJZHNNYXAoZmlsZUlkcykgOiBuZXcgTWFwKCk7XG5cdFx0Y29uc3QgdXNlcnMgPSBbXG5cdFx0XHQuLi5ub3Rlcy5tYXAoKHsgdXNlciwgdXNlcklkIH0pID0+IHVzZXIgPz8gdXNlcklkKSxcblx0XHRcdC4uLm5vdGVzLm1hcCgoeyByZXBseVVzZXJJZCB9KSA9PiByZXBseVVzZXJJZCkuZmlsdGVyKHggPT4geCAhPSBudWxsKSxcblx0XHRcdC4uLm5vdGVzLm1hcCgoeyByZW5vdGVVc2VySWQgfSkgPT4gcmVub3RlVXNlcklkKS5maWx0ZXIoeCA9PiB4ICE9IG51bGwpLFxuXHRcdF07XG5cdFx0Y29uc3QgcGFja2VkVXNlcnMgPSBhd2FpdCB0aGlzLnVzZXJFbnRpdHlTZXJ2aWNlLnBhY2tNYW55KHVzZXJzLCBtZSlcblx0XHRcdC50aGVuKHVzZXJzID0+IG5ldyBNYXAodXNlcnMubWFwKHUgPT4gW3UuaWQsIHVdKSkpO1xuXG5cdFx0cmV0dXJuIGF3YWl0IFByb21pc2UuYWxsKG5vdGVzLm1hcChuID0+IHRoaXMucGFjayhuLCBtZSwge1xuXHRcdFx0Li4ub3B0aW9ucyxcblx0XHRcdF9oaW50Xzoge1xuXHRcdFx0XHRidWZmZXJlZFJlYWN0aW9ucyxcblx0XHRcdFx0bXlSZWFjdGlvbnM6IG15UmVhY3Rpb25zTWFwLFxuXHRcdFx0XHRwYWNrZWRGaWxlcyxcblx0XHRcdFx0cGFja2VkVXNlcnMsXG5cdFx0XHR9LFxuXHRcdH0pKSk7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGFnZ3JlZ2F0ZU5vdGVFbW9qaXMobm90ZXM6IE1pTm90ZVtdKSB7XG5cdFx0bGV0IGVtb2ppczogeyBuYW1lOiBzdHJpbmcgfCBudWxsOyBob3N0OiBzdHJpbmcgfCBudWxsOyB9W10gPSBbXTtcblx0XHRmb3IgKGNvbnN0IG5vdGUgb2Ygbm90ZXMpIHtcblx0XHRcdGVtb2ppcyA9IGVtb2ppcy5jb25jYXQobm90ZS5lbW9qaXNcblx0XHRcdFx0Lm1hcChlID0+IHRoaXMuY3VzdG9tRW1vamlTZXJ2aWNlLnBhcnNlRW1vamlTdHIoZSwgbm90ZS51c2VySG9zdCkpKTtcblx0XHRcdGlmIChub3RlLnJlbm90ZSkge1xuXHRcdFx0XHRlbW9qaXMgPSBlbW9qaXMuY29uY2F0KG5vdGUucmVub3RlLmVtb2ppc1xuXHRcdFx0XHRcdC5tYXAoZSA9PiB0aGlzLmN1c3RvbUVtb2ppU2VydmljZS5wYXJzZUVtb2ppU3RyKGUsIG5vdGUucmVub3RlIS51c2VySG9zdCkpKTtcblx0XHRcdFx0aWYgKG5vdGUucmVub3RlLnVzZXIpIHtcblx0XHRcdFx0XHRlbW9qaXMgPSBlbW9qaXMuY29uY2F0KG5vdGUucmVub3RlLnVzZXIuZW1vamlzXG5cdFx0XHRcdFx0XHQubWFwKGUgPT4gdGhpcy5jdXN0b21FbW9qaVNlcnZpY2UucGFyc2VFbW9qaVN0cihlLCBub3RlLnJlbm90ZSEudXNlckhvc3QpKSk7XG5cdFx0XHRcdH1cblx0XHRcdH1cblx0XHRcdGNvbnN0IGN1c3RvbVJlYWN0aW9ucyA9IE9iamVjdC5rZXlzKG5vdGUucmVhY3Rpb25zKS5tYXAoeCA9PiB0aGlzLnJlYWN0aW9uU2VydmljZS5kZWNvZGVSZWFjdGlvbih4KSkuZmlsdGVyKHggPT4geC5uYW1lICE9IG51bGwpIGFzIHR5cGVvZiBlbW9qaXM7XG5cdFx0XHRlbW9qaXMgPSBlbW9qaXMuY29uY2F0KGN1c3RvbVJlYWN0aW9ucyk7XG5cdFx0XHRpZiAobm90ZS51c2VyKSB7XG5cdFx0XHRcdGVtb2ppcyA9IGVtb2ppcy5jb25jYXQobm90ZS51c2VyLmVtb2ppc1xuXHRcdFx0XHRcdC5tYXAoZSA9PiB0aGlzLmN1c3RvbUVtb2ppU2VydmljZS5wYXJzZUVtb2ppU3RyKGUsIG5vdGUudXNlckhvc3QpKSk7XG5cdFx0XHR9XG5cdFx0fVxuXHRcdHJldHVybiBlbW9qaXMuZmlsdGVyKHggPT4geC5uYW1lICE9IG51bGwgJiYgeC5ob3N0ICE9IG51bGwpIGFzIHsgbmFtZTogc3RyaW5nOyBob3N0OiBzdHJpbmc7IH1bXTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwcml2YXRlIGZpbmROb3RlT3JGYWlsKGlkOiBzdHJpbmcpOiBQcm9taXNlPE1pTm90ZT4ge1xuXHRcdHJldHVybiB0aGlzLm5vdGVzUmVwb3NpdG9yeS5maW5kT25lT3JGYWlsKHtcblx0XHRcdHdoZXJlOiB7IGlkIH0sXG5cdFx0XHRyZWxhdGlvbnM6IFsndXNlcicsICdyZW5vdGUnLCAncmVwbHknXSxcblx0XHR9KTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgZmV0Y2hEaWZmcyhub3RlSWRzOiBNaU5vdGVbJ2lkJ11bXSkge1xuXHRcdGlmIChub3RlSWRzLmxlbmd0aCA9PT0gMCkgcmV0dXJuIFtdO1xuXG5cdFx0Y29uc3Qgbm90ZXMgPSBhd2FpdCB0aGlzLm5vdGVzUmVwb3NpdG9yeS5maW5kKHtcblx0XHRcdHdoZXJlOiB7XG5cdFx0XHRcdGlkOiBJbihub3RlSWRzKSxcblx0XHRcdH0sXG5cdFx0XHRzZWxlY3Q6IHtcblx0XHRcdFx0aWQ6IHRydWUsXG5cdFx0XHRcdHVzZXJIb3N0OiB0cnVlLFxuXHRcdFx0XHRyZWFjdGlvbnM6IHRydWUsXG5cdFx0XHRcdHJlYWN0aW9uQW5kVXNlclBhaXJDYWNoZTogdHJ1ZSxcblx0XHRcdH0sXG5cdFx0fSk7XG5cblx0XHRjb25zdCBidWZmZXJlZFJlYWN0aW9uc01hcCA9IHRoaXMubWV0YS5lbmFibGVSZWFjdGlvbnNCdWZmZXJpbmcgPyBhd2FpdCB0aGlzLnJlYWN0aW9uc0J1ZmZlcmluZ1NlcnZpY2UuZ2V0TWFueShub3RlSWRzKSA6IG51bGw7XG5cblx0XHRjb25zdCBwYWNraW5ncyA9IG5vdGVzLm1hcChub3RlID0+IHtcblx0XHRcdGNvbnN0IGJ1ZmZlcmVkUmVhY3Rpb25zID0gYnVmZmVyZWRSZWFjdGlvbnNNYXA/LmdldChub3RlLmlkKTtcblx0XHRcdC8vY29uc3QgcmVhY3Rpb25BbmRVc2VyUGFpckNhY2hlID0gbm90ZS5yZWFjdGlvbkFuZFVzZXJQYWlyQ2FjaGUuY29uY2F0KGJ1ZmZlcmVkUmVhY3Rpb25zLnBhaXJzLm1hcCh4ID0+IHguam9pbignLycpKSk7XG5cblx0XHRcdGNvbnN0IHJlYWN0aW9ucyA9IHRoaXMucmVhY3Rpb25TZXJ2aWNlLmNvbnZlcnRMZWdhY3lSZWFjdGlvbnModGhpcy5yZWFjdGlvbnNCdWZmZXJpbmdTZXJ2aWNlLm1lcmdlUmVhY3Rpb25zKG5vdGUucmVhY3Rpb25zLCBidWZmZXJlZFJlYWN0aW9ucz8uZGVsdGFzID8/IHt9KSk7XG5cblx0XHRcdGNvbnN0IHJlYWN0aW9uRW1vamlOYW1lcyA9IE9iamVjdC5rZXlzKHJlYWN0aW9ucylcblx0XHRcdFx0LmZpbHRlcih4ID0+IHguc3RhcnRzV2l0aCgnOicpICYmIHguaW5jbHVkZXMoJ0AnKSAmJiAheC5pbmNsdWRlcygnQC4nKSkgLy8g44Oq44Oi44O844OI44Kr44K544K/44Og57W15paH5a2X44Gu44G/XG5cdFx0XHRcdC5tYXAoeCA9PiB0aGlzLnJlYWN0aW9uU2VydmljZS5kZWNvZGVSZWFjdGlvbih4KS5yZWFjdGlvbi5yZXBsYWNlQWxsKCc6JywgJycpKTtcblxuXHRcdFx0cmV0dXJuIHRoaXMuY3VzdG9tRW1vamlTZXJ2aWNlLnBvcHVsYXRlRW1vamlzKHJlYWN0aW9uRW1vamlOYW1lcywgbm90ZS51c2VySG9zdCkudGhlbihyZWFjdGlvbkVtb2ppcyA9PiAoe1xuXHRcdFx0XHRpZDogbm90ZS5pZCxcblx0XHRcdFx0cmVhY3Rpb25zLFxuXHRcdFx0XHRyZWFjdGlvbkVtb2ppcyxcblx0XHRcdH0pKTtcblx0XHR9KTtcblxuXHRcdHJldHVybiBhd2FpdCBQcm9taXNlLmFsbChwYWNraW5ncyk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJJbmplY3QiLCJJbmplY3RhYmxlIiwiRW50aXR5Tm90Rm91bmRFcnJvciIsIkluIiwiTW9kdWxlUmVmIiwiREkiLCJhd2FpdEFsbCIsImJpbmRUaGlzIiwiRGVib3VuY2VMb2FkZXIiLCJzaG91bGRIaWRlTm90ZUJ5VGltZSIsImlzUHVyZVJlbm90ZSIsIm5vdGUiLCJyZW5vdGUiLCJyZXBseSIsInRleHQiLCJjdyIsImZpbGVJZHMiLCJsZW5ndGgiLCJoYXNQb2xsIiwiZ2V0QXBwZWFyTm90ZUlkcyIsIm5vdGVzIiwiYXBwZWFyTm90ZUlkcyIsIlNldCIsImFkZCIsInJlbm90ZUlkIiwiaWQiLCJudWxsSWZFbnRpdHlOb3RGb3VuZCIsInByb21pc2UiLCJlcnIiLCJOb3RlRW50aXR5U2VydmljZSIsInVzZXJFbnRpdHlTZXJ2aWNlIiwiZHJpdmVGaWxlRW50aXR5U2VydmljZSIsImN1c3RvbUVtb2ppU2VydmljZSIsInJlYWN0aW9uU2VydmljZSIsInJlYWN0aW9uc0J1ZmZlcmluZ1NlcnZpY2UiLCJpZFNlcnZpY2UiLCJjYWNoZVNlcnZpY2UiLCJub3RlTG9hZGVyIiwiZmluZE5vdGVPckZhaWwiLCJtb2R1bGVSZWYiLCJtZXRhIiwidXNlcnNSZXBvc2l0b3J5Iiwibm90ZXNSZXBvc2l0b3J5IiwiZm9sbG93aW5nc1JlcG9zaXRvcnkiLCJwb2xsc1JlcG9zaXRvcnkiLCJwb2xsVm90ZXNSZXBvc2l0b3J5Iiwibm90ZVJlYWN0aW9uc1JlcG9zaXRvcnkiLCJjaGFubmVsc1JlcG9zaXRvcnkiLCJvbk1vZHVsZUluaXQiLCJnZXQiLCJ0cmVhdFZpc2liaWxpdHkiLCJwYWNrZWROb3RlIiwidmlzaWJpbGl0eSIsImZvbGxvd2Vyc09ubHlCZWZvcmUiLCJ1c2VyIiwibWFrZU5vdGVzRm9sbG93ZXJzT25seUJlZm9yZSIsImNyZWF0ZWRBdCIsInNob3VsZEhpZGVOb3RlIiwibWVJZCIsInVzZXJJZCIsInJlcXVpcmVTaWduaW5Ub1ZpZXdDb250ZW50cyIsImhpZGRlbkJlZm9yZSIsIm1ha2VOb3Rlc0hpZGRlbkJlZm9yZSIsInNwZWNpZmllZCIsInZpc2libGVVc2VySWRzIiwic29tZSIsIm1lbnRpb25zIiwiZm9sbG93aW5ncyIsInVzZXJGb2xsb3dpbmdzQ2FjaGUiLCJmZXRjaCIsIk9iamVjdCIsImhhc093biIsImhpZGVOb3RlIiwidW5kZWZpbmVkIiwiZmlsZXMiLCJwb2xsIiwiaXNIaWRkZW4iLCJwb3B1bGF0ZVBvbGwiLCJmaW5kT25lQnlPckZhaWwiLCJub3RlSWQiLCJjaG9pY2VzIiwibWFwIiwiYyIsInZvdGVzIiwiaW5kZXhPZiIsImlzVm90ZWQiLCJtdWx0aXBsZSIsImZpbmRCeSIsIm15Q2hvaWNlcyIsInYiLCJjaG9pY2UiLCJteUNob2ljZSIsInZvdGUiLCJmaW5kT25lQnkiLCJleHBpcmVzQXQiLCJ0b0lTT1N0cmluZyIsInBvcHVsYXRlTXlSZWFjdGlvbiIsIl9oaW50XyIsIm15UmVhY3Rpb25zIiwicmVhY3Rpb24iLCJjb252ZXJ0TGVnYWN5UmVhY3Rpb24iLCJyZWFjdGlvbnNDb3VudCIsInZhbHVlcyIsInJlYWN0aW9ucyIsInJlZHVjZSIsImEiLCJiIiwicmVhY3Rpb25BbmRVc2VyUGFpckNhY2hlIiwicGFpciIsImZpbmQiLCJwIiwic3RhcnRzV2l0aCIsInNwbGl0IiwicGFyc2UiLCJkYXRlIiwiZ2V0VGltZSIsIkRhdGUiLCJub3ciLCJpc1Zpc2libGVGb3JNZSIsImZvbGxvd2luZyIsIlByb21pc2UiLCJhbGwiLCJjb3VudCIsIndoZXJlIiwiZm9sbG93ZWVJZCIsImZvbGxvd2VySWQiLCJ0YWtlIiwidXNlckhvc3QiLCJob3N0IiwicGFja0F0dGFjaGVkRmlsZXMiLCJwYWNrZWRGaWxlcyIsIm1pc3NpbmdJZHMiLCJoYXMiLCJwdXNoIiwiYWRkaXRpb25hbE1hcCIsInBhY2tNYW55QnlJZHNNYXAiLCJrIiwic2V0IiwiZmlsdGVyIiwieCIsInBhY2siLCJzcmMiLCJtZSIsIm9wdGlvbnMiLCJvcHRzIiwiYXNzaWduIiwiZGV0YWlsIiwic2tpcEhpZGUiLCJ3aXRoUmVhY3Rpb25BbmRVc2VyUGFpckNhY2hlIiwibG9hZCIsImJ1ZmZlcmVkUmVhY3Rpb25zIiwiZGVsdGFzIiwicGFpcnMiLCJlbmFibGVSZWFjdGlvbnNCdWZmZXJpbmciLCJjb252ZXJ0TGVnYWN5UmVhY3Rpb25zIiwibWVyZ2VSZWFjdGlvbnMiLCJjb25jYXQiLCJqb2luIiwibmFtZSIsInVybCIsInVyaSIsInRyaW0iLCJjaGFubmVsIiwiY2hhbm5lbElkIiwicmVhY3Rpb25FbW9qaU5hbWVzIiwia2V5cyIsImluY2x1ZGVzIiwiZGVjb2RlUmVhY3Rpb24iLCJyZXBsYWNlQWxsIiwicGFja2VkVXNlcnMiLCJwYWNrZWQiLCJsb2NhbE9ubHkiLCJyZWFjdGlvbkFjY2VwdGFuY2UiLCJyZW5vdGVDb3VudCIsInJlcGxpZXNDb3VudCIsInJlYWN0aW9uQ291bnQiLCJyZWFjdGlvbkVtb2ppcyIsInBvcHVsYXRlRW1vamlzIiwiZW1vamlzIiwidGFncyIsInBhY2tNYW55QnlJZHMiLCJyZXBseUlkIiwiY29sb3IiLCJpc1NlbnNpdGl2ZSIsImFsbG93UmVub3RlVG9FeHRlcm5hbCIsImNsaXBwZWRDb3VudCIsIm15UmVhY3Rpb24iLCJwYWNrTWFueSIsImdldE1hbnkiLCJteVJlYWN0aW9uc01hcCIsIk1hcCIsImlkc05lZWRGZXRjaE15UmVhY3Rpb24iLCJvbGRJZCIsImdlbiIsInBhaXJJbkJ1ZmZlciIsInNpemUiLCJBcnJheSIsImZyb20iLCJwcmVmZXRjaEVtb2ppcyIsImFnZ3JlZ2F0ZU5vdGVFbW9qaXMiLCJuIiwiZmxhdCIsInVzZXJzIiwicmVwbHlVc2VySWQiLCJyZW5vdGVVc2VySWQiLCJ0aGVuIiwidSIsImUiLCJwYXJzZUVtb2ppU3RyIiwiY3VzdG9tUmVhY3Rpb25zIiwiZmluZE9uZU9yRmFpbCIsInJlbGF0aW9ucyIsImZldGNoRGlmZnMiLCJub3RlSWRzIiwic2VsZWN0IiwiYnVmZmVyZWRSZWFjdGlvbnNNYXAiLCJwYWNraW5ncyJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxNQUFNLEVBQUVDLFVBQVUsUUFBUSxpQkFBaUI7QUFDcEQsU0FBU0MsbUJBQW1CLEVBQUVDLEVBQUUsUUFBUSxVQUFVO0FBQ2xELFNBQVNDLFNBQVMsUUFBUSxlQUFlO0FBQ3pDLFNBQVNDLEVBQUUsUUFBUSxzQkFBa0I7QUFFckMsU0FBU0MsUUFBUSxRQUFRLGtDQUE4QjtBQUl2RCxTQUFTQyxRQUFRLFFBQVEsc0JBQWtCO0FBQzNDLFNBQVNDLGNBQWMsUUFBUSx1QkFBbUI7QUFFbEQsU0FBU0Msb0JBQW9CLFFBQVEseUNBQXFDO0FBUzFFLHVCQUF1QjtBQUN2QixTQUFTQyxhQUFhQyxJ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