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
import { DI } from "../di-symbols.js";
import { IdentifiableError } from "../misc/identifiable-error.js";
import { IdService } from "./IdService.js";
import { isDuplicateKeyValueError } from "../misc/is-duplicate-key-value-error.js";
import { GlobalEventService } from "./GlobalEventService.js";
import { NotificationService } from "./NotificationService.js";
import PerUserReactionsChart from "./chart/charts/per-user-reactions.js";
import { emojiRegex } from "../misc/emoji-regex.js";
import { ApDeliverManagerService } from "./activitypub/ApDeliverManagerService.js";
import { NoteEntityService } from "./entities/NoteEntityService.js";
import { UserEntityService } from "./entities/UserEntityService.js";
import { ApRendererService } from "./activitypub/ApRendererService.js";
import { bindThis } from "../decorators.js";
import { UtilityService } from "./UtilityService.js";
import { UserBlockingService } from "./UserBlockingService.js";
import { CustomEmojiService } from "./CustomEmojiService.js";
import { RoleService } from "./RoleService.js";
import { FeaturedService } from "./FeaturedService.js";
import { trackPromise } from "../misc/promise-tracker.js";
import { isQuote, isRenote } from "../misc/is-renote.js";
import { ReactionsBufferingService } from "./ReactionsBufferingService.js";
import { PER_NOTE_REACTION_USER_PAIR_CACHE_MAX } from "../const.js";
const FALLBACK = '\u2764';
const legacies = {
    'like': '👍',
    'love': '\u2764',
    'laugh': '😆',
    'hmm': '🤔',
    'surprise': '😮',
    'congrats': '🎉',
    'angry': '💢',
    'confused': '😥',
    'rip': '😇',
    'pudding': '🍮',
    'star': '⭐'
};
const isCustomEmojiRegexp = /^:([\w+-]+)(?:@\.)?:$/;
const decodeCustomEmojiRegexp = /^:([\w+-]+)(?:@([\w.-]+))?:$/;
export class ReactionService {
    meta;
    usersRepository;
    notesRepository;
    noteReactionsRepository;
    emojisRepository;
    utilityService;
    customEmojiService;
    roleService;
    userEntityService;
    noteEntityService;
    userBlockingService;
    reactionsBufferingService;
    idService;
    featuredService;
    globalEventService;
    apRendererService;
    apDeliverManagerService;
    notificationService;
    perUserReactionsChart;
    constructor(meta, usersRepository, notesRepository, noteReactionsRepository, emojisRepository, utilityService, customEmojiService, roleService, userEntityService, noteEntityService, userBlockingService, reactionsBufferingService, idService, featuredService, globalEventService, apRendererService, apDeliverManagerService, notificationService, perUserReactionsChart){
        this.meta = meta;
        this.usersRepository = usersRepository;
        this.notesRepository = notesRepository;
        this.noteReactionsRepository = noteReactionsRepository;
        this.emojisRepository = emojisRepository;
        this.utilityService = utilityService;
        this.customEmojiService = customEmojiService;
        this.roleService = roleService;
        this.userEntityService = userEntityService;
        this.noteEntityService = noteEntityService;
        this.userBlockingService = userBlockingService;
        this.reactionsBufferingService = reactionsBufferingService;
        this.idService = idService;
        this.featuredService = featuredService;
        this.globalEventService = globalEventService;
        this.apRendererService = apRendererService;
        this.apDeliverManagerService = apDeliverManagerService;
        this.notificationService = notificationService;
        this.perUserReactionsChart = perUserReactionsChart;
    }
    async create(user, note, _reaction) {
        // Check blocking
        if (note.userId !== user.id) {
            const blocked = await this.userBlockingService.checkBlocked(note.userId, user.id);
            if (blocked) {
                throw new IdentifiableError('e70412a4-7197-4726-8e74-f3e0deb92aa7');
            }
        }
        // check visibility
        if (!await this.noteEntityService.isVisibleForMe(note, user.id)) {
            throw new IdentifiableError('68e9d2d1-48bf-42c2-b90a-b20e09fd3d48', 'Note not accessible for you.');
        }
        // Check if note is Renote
        if (isRenote(note) && !isQuote(note)) {
            throw new IdentifiableError('12c35529-3c79-4327-b1cc-e2cf63a71925', 'You cannot react to Renote.');
        }
        let reaction = _reaction ?? FALLBACK;
        if (note.reactionAcceptance === 'likeOnly' || (note.reactionAcceptance === 'likeOnlyForRemote' || note.reactionAcceptance === 'nonSensitiveOnlyForLocalLikeOnlyForRemote') && user.host != null) {
            reaction = '\u2764';
        } else if (_reaction != null) {
            const custom = reaction.match(isCustomEmojiRegexp);
            if (custom) {
                const reacterHost = this.utilityService.toPunyNullable(user.host);
                const name = custom[1];
                const emoji = reacterHost == null ? (await this.customEmojiService.localEmojisCache.fetch()).get(name) : await this.emojisRepository.findOneBy({
                    host: reacterHost,
                    name
                });
                if (emoji) {
                    if (emoji.roleIdsThatCanBeUsedThisEmojiAsReaction.length === 0 || (await this.roleService.getUserRoles(user.id)).some((r)=>emoji.roleIdsThatCanBeUsedThisEmojiAsReaction.includes(r.id))) {
                        reaction = reacterHost ? `:${name}@${reacterHost}:` : `:${name}:`;
                        // センシティブ
                        if ((note.reactionAcceptance === 'nonSensitiveOnly' || note.reactionAcceptance === 'nonSensitiveOnlyForLocalLikeOnlyForRemote') && emoji.isSensitive) {
                            reaction = FALLBACK;
                        }
                        // for media silenced host, custom emoji reactions are not allowed
                        if (reacterHost != null && this.utilityService.isMediaSilencedHost(this.meta.mediaSilencedHosts, reacterHost)) {
                            reaction = FALLBACK;
                        }
                    } else {
                        // リアクションとして使う権限がない
                        reaction = FALLBACK;
                    }
                } else {
                    reaction = FALLBACK;
                }
            } else {
                reaction = this.normalize(reaction);
            }
        }
        const record = {
            id: this.idService.gen(),
            noteId: note.id,
            userId: user.id,
            reaction
        };
        try {
            await this.noteReactionsRepository.insert(record);
        } catch (e) {
            if (isDuplicateKeyValueError(e)) {
                const exists = await this.noteReactionsRepository.findOneByOrFail({
                    noteId: note.id,
                    userId: user.id
                });
                if (exists.reaction !== reaction) {
                    // 別のリアクションがすでにされていたら置き換える
                    await this.delete(user, note);
                    await this.noteReactionsRepository.insert(record);
                } else {
                    // 同じリアクションがすでにされていたらエラー
                    throw new IdentifiableError('51c42bb4-931a-456b-bff7-e5a8a70dd298');
                }
            } else {
                throw e;
            }
        }
        // Increment reactions count
        if (this.meta.enableReactionsBuffering) {
            await this.reactionsBufferingService.create(note.id, user.id, reaction, note.reactionAndUserPairCache);
        } else {
            const sql = `jsonb_set("reactions", '{${reaction}}', (COALESCE("reactions"->>'${reaction}', '0')::int + 1)::text::jsonb)`;
            await this.notesRepository.createQueryBuilder().update().set({
                reactions: ()=>sql,
                ...note.reactionAndUserPairCache.length < PER_NOTE_REACTION_USER_PAIR_CACHE_MAX ? {
                    reactionAndUserPairCache: ()=>`array_append("reactionAndUserPairCache", '${user.id}/${reaction}')`
                } : {}
            }).where('id = :id', {
                id: note.id
            }).execute();
        }
        // 30%の確率、セルフではない、3日以内に投稿されたノートの場合ハイライト用ランキング更新
        if (Math.random() < 0.3 && note.userId !== user.id && Date.now() - this.idService.parse(note.id).date.getTime() < 1000 * 60 * 60 * 24 * 3) {
            if (note.channelId != null) {
                if (note.replyId == null) {
                    this.featuredService.updateInChannelNotesRanking(note.channelId, note.id, 1);
                }
            } else {
                if (note.visibility === 'public' && note.userHost == null && note.replyId == null) {
                    this.featuredService.updateGlobalNotesRanking(note.id, 1);
                    this.featuredService.updatePerUserNotesRanking(note.userId, note.id, 1);
                }
            }
        }
        if (this.meta.enableChartsForRemoteUser || user.host == null) {
            this.perUserReactionsChart.update(user, note);
        }
        // カスタム絵文字リアクションだったら絵文字情報も送る
        const decodedReaction = this.decodeReaction(reaction);
        const customEmoji = decodedReaction.name == null ? null : decodedReaction.host == null ? (await this.customEmojiService.localEmojisCache.fetch()).get(decodedReaction.name) : await this.emojisRepository.findOne({
            where: {
                name: decodedReaction.name,
                host: decodedReaction.host
            }
        });
        this.globalEventService.publishNoteStream(note, 'reacted', {
            reaction: decodedReaction.reaction,
            emoji: customEmoji != null ? {
                name: customEmoji.host ? `${customEmoji.name}@${customEmoji.host}` : `${customEmoji.name}@.`,
                // || emoji.originalUrl してるのは後方互換性のため（publicUrlはstringなので??はだめ）
                url: customEmoji.publicUrl || customEmoji.originalUrl
            } : null,
            userId: user.id
        });
        // リアクションされたユーザーがローカルユーザーなら通知を作成
        if (note.userHost === null) {
            this.notificationService.createNotification(note.userId, 'reaction', {
                noteId: note.id,
                reaction: reaction
            }, user.id);
        }
        //#region 配信
        if (this.userEntityService.isLocalUser(user) && !note.localOnly) {
            const content = this.apRendererService.addContext(await this.apRendererService.renderLike(record, note));
            const dm = this.apDeliverManagerService.createDeliverManager(user, content);
            if (note.userHost !== null) {
                const reactee = await this.usersRepository.findOneBy({
                    id: note.userId
                });
                dm.addDirectRecipe(reactee);
            }
            if ([
                'public',
                'home',
                'followers'
            ].includes(note.visibility)) {
                dm.addFollowersRecipe();
            } else if (note.visibility === 'specified') {
                const visibleUsers = await Promise.all(note.visibleUserIds.map((id)=>this.usersRepository.findOneBy({
                        id
                    })));
                for (const u of visibleUsers.filter((u)=>u && this.userEntityService.isRemoteUser(u))){
                    dm.addDirectRecipe(u);
                }
            }
            trackPromise(dm.execute());
        }
    //#endregion
    }
    async delete(user, note) {
        // if already unreacted
        const exist = await this.noteReactionsRepository.findOneBy({
            noteId: note.id,
            userId: user.id
        });
        if (exist == null) {
            throw new IdentifiableError('60527ec9-b4cb-4a88-a6bd-32d3ad26817d', 'not reacted');
        }
        // Delete reaction
        const result = await this.noteReactionsRepository.delete(exist.id);
        if (result.affected !== 1) {
            throw new IdentifiableError('60527ec9-b4cb-4a88-a6bd-32d3ad26817d', 'not reacted');
        }
        // Decrement reactions count
        if (this.meta.enableReactionsBuffering) {
            await this.reactionsBufferingService.delete(note.id, user.id, exist.reaction);
        } else {
            const sql = `jsonb_set("reactions", '{${exist.reaction}}', (COALESCE("reactions"->>'${exist.reaction}', '0')::int - 1)::text::jsonb)`;
            await this.notesRepository.createQueryBuilder().update().set({
                reactions: ()=>sql,
                reactionAndUserPairCache: ()=>`array_remove("reactionAndUserPairCache", '${user.id}/${exist.reaction}')`
            }).where('id = :id', {
                id: note.id
            }).execute();
        }
        this.globalEventService.publishNoteStream(note, 'unreacted', {
            reaction: this.decodeReaction(exist.reaction).reaction,
            userId: user.id
        });
        //#region 配信
        if (this.userEntityService.isLocalUser(user) && !note.localOnly) {
            const content = this.apRendererService.addContext(this.apRendererService.renderUndo(await this.apRendererService.renderLike(exist, note), user));
            const dm = this.apDeliverManagerService.createDeliverManager(user, content);
            if (note.userHost !== null) {
                const reactee = await this.usersRepository.findOneBy({
                    id: note.userId
                });
                dm.addDirectRecipe(reactee);
            }
            dm.addFollowersRecipe();
            trackPromise(dm.execute());
        }
    //#endregion
    }
    /**
	 * - 文字列タイプのレガシーな形式のリアクションを現在の形式に変換する
	 * - ローカルのリアクションのホストを `@.` にする（`decodeReaction()`の効果）
	 */ convertLegacyReaction(reaction) {
        reaction = this.decodeReaction(reaction).reaction;
        if (Object.keys(legacies).includes(reaction)) return legacies[reaction];
        return reaction;
    }
    // TODO: 廃止
    /**
	 * - 文字列タイプのレガシーな形式のリアクションを現在の形式に変換する
	 * - ローカルのリアクションのホストを `@.` にする（`decodeReaction()`の効果）
	 * - データベース上には存在する「0個のリアクションがついている」という情報を削除する
	 */ convertLegacyReactions(reactions) {
        return Object.entries(reactions).filter(([, count])=>{
            // `ReactionService.prototype.delete`ではリアクション削除時に、
            // `MiNote['reactions']`のエントリの値をデクリメントしているが、
            // デクリメントしているだけなのでエントリ自体は0を値として持つ形で残り続ける。
            // そのため、この処理がなければ、「0個のリアクションがついている」ということになってしまう。
            return count > 0;
        }).map(([reaction, count])=>{
            const key = this.convertLegacyReaction(reaction);
            return [
                key,
                count
            ];
        }).reduce((acc, [key, count])=>{
            // unchecked indexed access
            const prevCount = acc[key];
            acc[key] = (prevCount ?? 0) + count;
            return acc;
        }, {});
    }
    normalize(reaction) {
        if (reaction == null) return FALLBACK;
        // 文字列タイプのリアクションを絵文字に変換
        if (Object.keys(legacies).includes(reaction)) return legacies[reaction];
        // Unicode絵文字
        const match = emojiRegex.exec(reaction);
        if (match) {
            // 合字を含む1つの絵文字
            const unicode = match[0];
            // 異体字セレクタ除去
            return unicode.match('\u200d') ? unicode : unicode.replace(/\ufe0f/g, '');
        }
        return FALLBACK;
    }
    decodeReaction(str) {
        const custom = str.match(decodeCustomEmojiRegexp);
        if (custom) {
            const name = custom[1];
            const host = custom[2] ?? null;
            return {
                reaction: `:${name}@${host ?? '.'}:`,
                name,
                host
            };
        }
        return {
            reaction: str,
            name: undefined,
            host: undefined
        };
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        typeof MiNote === "undefined" ? Object : MiNote,
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], ReactionService.prototype, "create", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        typeof MiNote === "undefined" ? Object : MiNote
    ]),
    _ts_metadata("design:returntype", Promise)
], ReactionService.prototype, "delete", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        String
    ]),
    _ts_metadata("design:returntype", String)
], ReactionService.prototype, "convertLegacyReaction", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object
    ]),
    _ts_metadata("design:returntype", Object)
], ReactionService.prototype, "convertLegacyReactions", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object
    ]),
    _ts_metadata("design:returntype", String)
], ReactionService.prototype, "normalize", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        String
    ]),
    _ts_metadata("design:returntype", typeof DecodedReaction === "undefined" ? Object : DecodedReaction)
], ReactionService.prototype, "decodeReaction", null);
ReactionService = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.meta)),
    _ts_param(1, Inject(DI.usersRepository)),
    _ts_param(2, Inject(DI.notesRepository)),
    _ts_param(3, Inject(DI.noteReactionsRepository)),
    _ts_param(4, Inject(DI.emojisRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiMeta === "undefined" ? Object : MiMeta,
        typeof UsersRepository === "undefined" ? Object : UsersRepository,
        typeof NotesRepository === "undefined" ? Object : NotesRepository,
        typeof NoteReactionsRepository === "undefined" ? Object : NoteReactionsRepository,
        typeof EmojisRepository === "undefined" ? Object : EmojisRepository,
        typeof UtilityService === "undefined" ? Object : UtilityService,
        typeof CustomEmojiService === "undefined" ? Object : CustomEmojiService,
        typeof RoleService === "undefined" ? Object : RoleService,
        typeof UserEntityService === "undefined" ? Object : UserEntityService,
        typeof NoteEntityService === "undefined" ? Object : NoteEntityService,
        typeof UserBlockingService === "undefined" ? Object : UserBlockingService,
        typeof ReactionsBufferingService === "undefined" ? Object : ReactionsBufferingService,
        typeof IdService === "undefined" ? Object : IdService,
        typeof FeaturedService === "undefined" ? Object : FeaturedService,
        typeof GlobalEventService === "undefined" ? Object : GlobalEventService,
        typeof ApRendererService === "undefined" ? Object : ApRendererService,
        typeof ApDeliverManagerService === "undefined" ? Object : ApDeliverManagerService,
        typeof NotificationService === "undefined" ? Object : NotificationService,
        typeof PerUserReactionsChart === "undefined" ? Object : PerUserReactionsChart
    ])
], ReactionService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9jb3JlL1JlYWN0aW9uU2VydmljZS50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0LCBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuaW1wb3J0IHR5cGUgeyBFbW9qaXNSZXBvc2l0b3J5LCBOb3RlUmVhY3Rpb25zUmVwb3NpdG9yeSwgVXNlcnNSZXBvc2l0b3J5LCBOb3Rlc1JlcG9zaXRvcnksIE1pTWV0YSB9IGZyb20gJ0AvbW9kZWxzL18uanMnO1xuaW1wb3J0IHsgSWRlbnRpZmlhYmxlRXJyb3IgfSBmcm9tICdAL21pc2MvaWRlbnRpZmlhYmxlLWVycm9yLmpzJztcbmltcG9ydCB0eXBlIHsgTWlSZW1vdGVVc2VyLCBNaVVzZXIgfSBmcm9tICdAL21vZGVscy9Vc2VyLmpzJztcbmltcG9ydCB0eXBlIHsgTWlOb3RlIH0gZnJvbSAnQC9tb2RlbHMvTm90ZS5qcyc7XG5pbXBvcnQgeyBJZFNlcnZpY2UgfSBmcm9tICdAL2NvcmUvSWRTZXJ2aWNlLmpzJztcbmltcG9ydCB0eXBlIHsgTWlOb3RlUmVhY3Rpb24gfSBmcm9tICdAL21vZGVscy9Ob3RlUmVhY3Rpb24uanMnO1xuaW1wb3J0IHsgaXNEdXBsaWNhdGVLZXlWYWx1ZUVycm9yIH0gZnJvbSAnQC9taXNjL2lzLWR1cGxpY2F0ZS1rZXktdmFsdWUtZXJyb3IuanMnO1xuaW1wb3J0IHsgR2xvYmFsRXZlbnRTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL0dsb2JhbEV2ZW50U2VydmljZS5qcyc7XG5pbXBvcnQgeyBOb3RpZmljYXRpb25TZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL05vdGlmaWNhdGlvblNlcnZpY2UuanMnO1xuaW1wb3J0IFBlclVzZXJSZWFjdGlvbnNDaGFydCBmcm9tICdAL2NvcmUvY2hhcnQvY2hhcnRzL3Blci11c2VyLXJlYWN0aW9ucy5qcyc7XG5pbXBvcnQgeyBlbW9qaVJlZ2V4IH0gZnJvbSAnQC9taXNjL2Vtb2ppLXJlZ2V4LmpzJztcbmltcG9ydCB7IEFwRGVsaXZlck1hbmFnZXJTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL2FjdGl2aXR5cHViL0FwRGVsaXZlck1hbmFnZXJTZXJ2aWNlLmpzJztcbmltcG9ydCB7IE5vdGVFbnRpdHlTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL2VudGl0aWVzL05vdGVFbnRpdHlTZXJ2aWNlLmpzJztcbmltcG9ydCB7IFVzZXJFbnRpdHlTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL2VudGl0aWVzL1VzZXJFbnRpdHlTZXJ2aWNlLmpzJztcbmltcG9ydCB7IEFwUmVuZGVyZXJTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL2FjdGl2aXR5cHViL0FwUmVuZGVyZXJTZXJ2aWNlLmpzJztcbmltcG9ydCB7IGJpbmRUaGlzIH0gZnJvbSAnQC9kZWNvcmF0b3JzLmpzJztcbmltcG9ydCB7IFV0aWxpdHlTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL1V0aWxpdHlTZXJ2aWNlLmpzJztcbmltcG9ydCB7IFVzZXJCbG9ja2luZ1NlcnZpY2UgfSBmcm9tICdAL2NvcmUvVXNlckJsb2NraW5nU2VydmljZS5qcyc7XG5pbXBvcnQgeyBDdXN0b21FbW9qaVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvQ3VzdG9tRW1vamlTZXJ2aWNlLmpzJztcbmltcG9ydCB7IFJvbGVTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL1JvbGVTZXJ2aWNlLmpzJztcbmltcG9ydCB7IEZlYXR1cmVkU2VydmljZSB9IGZyb20gJ0AvY29yZS9GZWF0dXJlZFNlcnZpY2UuanMnO1xuaW1wb3J0IHsgdHJhY2tQcm9taXNlIH0gZnJvbSAnQC9taXNjL3Byb21pc2UtdHJhY2tlci5qcyc7XG5pbXBvcnQgeyBpc1F1b3RlLCBpc1Jlbm90ZSB9IGZyb20gJ0AvbWlzYy9pcy1yZW5vdGUuanMnO1xuaW1wb3J0IHsgUmVhY3Rpb25zQnVmZmVyaW5nU2VydmljZSB9IGZyb20gJ0AvY29yZS9SZWFjdGlvbnNCdWZmZXJpbmdTZXJ2aWNlLmpzJztcbmltcG9ydCB7IFBFUl9OT1RFX1JFQUNUSU9OX1VTRVJfUEFJUl9DQUNIRV9NQVggfSBmcm9tICdAL2NvbnN0LmpzJztcblxuY29uc3QgRkFMTEJBQ0sgPSAnXFx1Mjc2NCc7XG5cbmNvbnN0IGxlZ2FjaWVzOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmc+ID0ge1xuXHQnbGlrZSc6ICfwn5GNJyxcblx0J2xvdmUnOiAnXFx1Mjc2NCcsIC8vIOODj+ODvOODiOOAgeeVsOS9k+Wtl+OCu+ODrOOCr+OCv+OCkuWFpeOCjOOBquOBhFxuXHQnbGF1Z2gnOiAn8J+YhicsXG5cdCdobW0nOiAn8J+klCcsXG5cdCdzdXJwcmlzZSc6ICfwn5iuJyxcblx0J2NvbmdyYXRzJzogJ/CfjoknLFxuXHQnYW5ncnknOiAn8J+SoicsXG5cdCdjb25mdXNlZCc6ICfwn5ilJyxcblx0J3JpcCc6ICfwn5iHJyxcblx0J3B1ZGRpbmcnOiAn8J+NricsXG5cdCdzdGFyJzogJ+KtkCcsXG59O1xuXG50eXBlIERlY29kZWRSZWFjdGlvbiA9IHtcblx0LyoqXG5cdCAqIOODquOCouOCr+OCt+ODp+ODs+WQjSAoVW5pY29kZSBFbW9qaSBvciAnOm5hbWVAaG9zdG5hbWUnIG9yICc6bmFtZUAuJylcblx0ICovXG5cdHJlYWN0aW9uOiBzdHJpbmc7XG5cblx0LyoqXG5cdCAqIG5hbWUgKOOCq+OCueOCv+ODoOe1teaWh+Wtl+OBruWgtOWQiG5hbWUsIEVtb2pp44Kv44Ko44Oq44Gr5L2/44GGKVxuXHQgKi9cblx0bmFtZT86IHN0cmluZztcblxuXHQvKipcblx0ICogaG9zdCAo44Kr44K544K/44Og57W15paH5a2X44Gu5aC05ZCIaG9zdCwgRW1vamnjgq/jgqjjg6rjgavkvb/jgYYpXG5cdCAqL1xuXHRob3N0Pzogc3RyaW5nIHwgbnVsbDtcbn07XG5cbmNvbnN0IGlzQ3VzdG9tRW1vamlSZWdleHAgPSAvXjooW1xcdystXSspKD86QFxcLik/OiQvO1xuY29uc3QgZGVjb2RlQ3VzdG9tRW1vamlSZWdleHAgPSAvXjooW1xcdystXSspKD86QChbXFx3Li1dKykpPzokLztcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGNsYXNzIFJlYWN0aW9uU2VydmljZSB7XG5cdGNvbnN0cnVjdG9yKFxuXHRcdEBJbmplY3QoREkubWV0YSlcblx0XHRwcml2YXRlIG1ldGE6IE1pTWV0YSxcblxuXHRcdEBJbmplY3QoREkudXNlcnNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgdXNlcnNSZXBvc2l0b3J5OiBVc2Vyc1JlcG9zaXRvcnksXG5cblx0XHRASW5qZWN0KERJLm5vdGVzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIG5vdGVzUmVwb3NpdG9yeTogTm90ZXNSZXBvc2l0b3J5LFxuXG5cdFx0QEluamVjdChESS5ub3RlUmVhY3Rpb25zUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIG5vdGVSZWFjdGlvbnNSZXBvc2l0b3J5OiBOb3RlUmVhY3Rpb25zUmVwb3NpdG9yeSxcblxuXHRcdEBJbmplY3QoREkuZW1vamlzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIGVtb2ppc1JlcG9zaXRvcnk6IEVtb2ppc1JlcG9zaXRvcnksXG5cblx0XHRwcml2YXRlIHV0aWxpdHlTZXJ2aWNlOiBVdGlsaXR5U2VydmljZSxcblx0XHRwcml2YXRlIGN1c3RvbUVtb2ppU2VydmljZTogQ3VzdG9tRW1vamlTZXJ2aWNlLFxuXHRcdHByaXZhdGUgcm9sZVNlcnZpY2U6IFJvbGVTZXJ2aWNlLFxuXHRcdHByaXZhdGUgdXNlckVudGl0eVNlcnZpY2U6IFVzZXJFbnRpdHlTZXJ2aWNlLFxuXHRcdHByaXZhdGUgbm90ZUVudGl0eVNlcnZpY2U6IE5vdGVFbnRpdHlTZXJ2aWNlLFxuXHRcdHByaXZhdGUgdXNlckJsb2NraW5nU2VydmljZTogVXNlckJsb2NraW5nU2VydmljZSxcblx0XHRwcml2YXRlIHJlYWN0aW9uc0J1ZmZlcmluZ1NlcnZpY2U6IFJlYWN0aW9uc0J1ZmZlcmluZ1NlcnZpY2UsXG5cdFx0cHJpdmF0ZSBpZFNlcnZpY2U6IElkU2VydmljZSxcblx0XHRwcml2YXRlIGZlYXR1cmVkU2VydmljZTogRmVhdHVyZWRTZXJ2aWNlLFxuXHRcdHByaXZhdGUgZ2xvYmFsRXZlbnRTZXJ2aWNlOiBHbG9iYWxFdmVudFNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBhcFJlbmRlcmVyU2VydmljZTogQXBSZW5kZXJlclNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBhcERlbGl2ZXJNYW5hZ2VyU2VydmljZTogQXBEZWxpdmVyTWFuYWdlclNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBub3RpZmljYXRpb25TZXJ2aWNlOiBOb3RpZmljYXRpb25TZXJ2aWNlLFxuXHRcdHByaXZhdGUgcGVyVXNlclJlYWN0aW9uc0NoYXJ0OiBQZXJVc2VyUmVhY3Rpb25zQ2hhcnQsXG5cdCkge1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyBjcmVhdGUodXNlcjogeyBpZDogTWlVc2VyWydpZCddOyBob3N0OiBNaVVzZXJbJ2hvc3QnXTsgaXNCb3Q6IE1pVXNlclsnaXNCb3QnXSB9LCBub3RlOiBNaU5vdGUsIF9yZWFjdGlvbj86IHN0cmluZyB8IG51bGwpIHtcblx0XHQvLyBDaGVjayBibG9ja2luZ1xuXHRcdGlmIChub3RlLnVzZXJJZCAhPT0gdXNlci5pZCkge1xuXHRcdFx0Y29uc3QgYmxvY2tlZCA9IGF3YWl0IHRoaXMudXNlckJsb2NraW5nU2VydmljZS5jaGVja0Jsb2NrZWQobm90ZS51c2VySWQsIHVzZXIuaWQpO1xuXHRcdFx0aWYgKGJsb2NrZWQpIHtcblx0XHRcdFx0dGhyb3cgbmV3IElkZW50aWZpYWJsZUVycm9yKCdlNzA0MTJhNC03MTk3LTQ3MjYtOGU3NC1mM2UwZGViOTJhYTcnKTtcblx0XHRcdH1cblx0XHR9XG5cblx0XHQvLyBjaGVjayB2aXNpYmlsaXR5XG5cdFx0aWYgKCFhd2FpdCB0aGlzLm5vdGVFbnRpdHlTZXJ2aWNlLmlzVmlzaWJsZUZvck1lKG5vdGUsIHVzZXIuaWQpKSB7XG5cdFx0XHR0aHJvdyBuZXcgSWRlbnRpZmlhYmxlRXJyb3IoJzY4ZTlkMmQxLTQ4YmYtNDJjMi1iOTBhLWIyMGUwOWZkM2Q0OCcsICdOb3RlIG5vdCBhY2Nlc3NpYmxlIGZvciB5b3UuJyk7XG5cdFx0fVxuXG5cdFx0Ly8gQ2hlY2sgaWYgbm90ZSBpcyBSZW5vdGVcblx0XHRpZiAoaXNSZW5vdGUobm90ZSkgJiYgIWlzUXVvdGUobm90ZSkpIHtcblx0XHRcdHRocm93IG5ldyBJZGVudGlmaWFibGVFcnJvcignMTJjMzU1MjktM2M3OS00MzI3LWIxY2MtZTJjZjYzYTcxOTI1JywgJ1lvdSBjYW5ub3QgcmVhY3QgdG8gUmVub3RlLicpO1xuXHRcdH1cblxuXHRcdGxldCByZWFjdGlvbiA9IF9yZWFjdGlvbiA/PyBGQUxMQkFDSztcblxuXHRcdGlmIChub3RlLnJlYWN0aW9uQWNjZXB0YW5jZSA9PT0gJ2xpa2VPbmx5JyB8fCAoKG5vdGUucmVhY3Rpb25BY2NlcHRhbmNlID09PSAnbGlrZU9ubHlGb3JSZW1vdGUnIHx8IG5vdGUucmVhY3Rpb25BY2NlcHRhbmNlID09PSAnbm9uU2Vuc2l0aXZlT25seUZvckxvY2FsTGlrZU9ubHlGb3JSZW1vdGUnKSAmJiAodXNlci5ob3N0ICE9IG51bGwpKSkge1xuXHRcdFx0cmVhY3Rpb24gPSAnXFx1Mjc2NCc7XG5cdFx0fSBlbHNlIGlmIChfcmVhY3Rpb24gIT0gbnVsbCkge1xuXHRcdFx0Y29uc3QgY3VzdG9tID0gcmVhY3Rpb24ubWF0Y2goaXNDdXN0b21FbW9qaVJlZ2V4cCk7XG5cdFx0XHRpZiAoY3VzdG9tKSB7XG5cdFx0XHRcdGNvbnN0IHJlYWN0ZXJIb3N0ID0gdGhpcy51dGlsaXR5U2VydmljZS50b1B1bnlOdWxsYWJsZSh1c2VyLmhvc3QpO1xuXG5cdFx0XHRcdGNvbnN0IG5hbWUgPSBjdXN0b21bMV07XG5cdFx0XHRcdGNvbnN0IGVtb2ppID0gcmVhY3Rlckhvc3QgPT0gbnVsbFxuXHRcdFx0XHRcdD8gKGF3YWl0IHRoaXMuY3VzdG9tRW1vamlTZXJ2aWNlLmxvY2FsRW1vamlzQ2FjaGUuZmV0Y2goKSkuZ2V0KG5hbWUpXG5cdFx0XHRcdFx0OiBhd2FpdCB0aGlzLmVtb2ppc1JlcG9zaXRvcnkuZmluZE9uZUJ5KHtcblx0XHRcdFx0XHRcdGhvc3Q6IHJlYWN0ZXJIb3N0LFxuXHRcdFx0XHRcdFx0bmFtZSxcblx0XHRcdFx0XHR9KTtcblxuXHRcdFx0XHRpZiAoZW1vamkpIHtcblx0XHRcdFx0XHRpZiAoZW1vamkucm9sZUlkc1RoYXRDYW5CZVVzZWRUaGlzRW1vamlBc1JlYWN0aW9uLmxlbmd0aCA9PT0gMCB8fCAoYXdhaXQgdGhpcy5yb2xlU2VydmljZS5nZXRVc2VyUm9sZXModXNlci5pZCkpLnNvbWUociA9PiBlbW9qaS5yb2xlSWRzVGhhdENhbkJlVXNlZFRoaXNFbW9qaUFzUmVhY3Rpb24uaW5jbHVkZXMoci5pZCkpKSB7XG5cdFx0XHRcdFx0XHRyZWFjdGlvbiA9IHJlYWN0ZXJIb3N0ID8gYDoke25hbWV9QCR7cmVhY3Rlckhvc3R9OmAgOiBgOiR7bmFtZX06YDtcblxuXHRcdFx0XHRcdFx0Ly8g44K744Oz44K344OG44Kj44OWXG5cdFx0XHRcdFx0XHRpZiAoKG5vdGUucmVhY3Rpb25BY2NlcHRhbmNlID09PSAnbm9uU2Vuc2l0aXZlT25seScgfHwgbm90ZS5yZWFjdGlvbkFjY2VwdGFuY2UgPT09ICdub25TZW5zaXRpdmVPbmx5Rm9yTG9jYWxMaWtlT25seUZvclJlbW90ZScpICYmIGVtb2ppLmlzU2Vuc2l0aXZlKSB7XG5cdFx0XHRcdFx0XHRcdHJlYWN0aW9uID0gRkFMTEJBQ0s7XG5cdFx0XHRcdFx0XHR9XG5cblx0XHRcdFx0XHRcdC8vIGZvciBtZWRpYSBzaWxlbmNlZCBob3N0LCBjdXN0b20gZW1vamkgcmVhY3Rpb25zIGFyZSBub3QgYWxsb3dlZFxuXHRcdFx0XHRcdFx0aWYgKHJlYWN0ZXJIb3N0ICE9IG51bGwgJiYgdGhpcy51dGlsaXR5U2VydmljZS5pc01lZGlhU2lsZW5jZWRIb3N0KHRoaXMubWV0YS5tZWRpYVNpbGVuY2VkSG9zdHMsIHJlYWN0ZXJIb3N0KSkge1xuXHRcdFx0XHRcdFx0XHRyZWFjdGlvbiA9IEZBTExCQUNLO1xuXHRcdFx0XHRcdFx0fVxuXHRcdFx0XHRcdH0gZWxzZSB7XG5cdFx0XHRcdFx0XHQvLyDjg6rjgqLjgq/jgrfjg6fjg7PjgajjgZfjgabkvb/jgYbmqKnpmZDjgYzjgarjgYRcblx0XHRcdFx0XHRcdHJlYWN0aW9uID0gRkFMTEJBQ0s7XG5cdFx0XHRcdFx0fVxuXHRcdFx0XHR9IGVsc2Uge1xuXHRcdFx0XHRcdHJlYWN0aW9uID0gRkFMTEJBQ0s7XG5cdFx0XHRcdH1cblx0XHRcdH0gZWxzZSB7XG5cdFx0XHRcdHJlYWN0aW9uID0gdGhpcy5ub3JtYWxpemUocmVhY3Rpb24pO1xuXHRcdFx0fVxuXHRcdH1cblxuXHRcdGNvbnN0IHJlY29yZDogTWlOb3RlUmVhY3Rpb24gPSB7XG5cdFx0XHRpZDogdGhpcy5pZFNlcnZpY2UuZ2VuKCksXG5cdFx0XHRub3RlSWQ6IG5vdGUuaWQsXG5cdFx0XHR1c2VySWQ6IHVzZXIuaWQsXG5cdFx0XHRyZWFjdGlvbixcblx0XHR9O1xuXG5cdFx0dHJ5IHtcblx0XHRcdGF3YWl0IHRoaXMubm90ZVJlYWN0aW9uc1JlcG9zaXRvcnkuaW5zZXJ0KHJlY29yZCk7XG5cdFx0fSBjYXRjaCAoZSkge1xuXHRcdFx0aWYgKGlzRHVwbGljYXRlS2V5VmFsdWVFcnJvcihlKSkge1xuXHRcdFx0XHRjb25zdCBleGlzdHMgPSBhd2FpdCB0aGlzLm5vdGVSZWFjdGlvbnNSZXBvc2l0b3J5LmZpbmRPbmVCeU9yRmFpbCh7XG5cdFx0XHRcdFx0bm90ZUlkOiBub3RlLmlkLFxuXHRcdFx0XHRcdHVzZXJJZDogdXNlci5pZCxcblx0XHRcdFx0fSk7XG5cblx0XHRcdFx0aWYgKGV4aXN0cy5yZWFjdGlvbiAhPT0gcmVhY3Rpb24pIHtcblx0XHRcdFx0XHQvLyDliKXjga7jg6rjgqLjgq/jgrfjg6fjg7PjgYzjgZnjgafjgavjgZXjgozjgabjgYTjgZ/jgonnva7jgY3mj5vjgYjjgotcblx0XHRcdFx0XHRhd2FpdCB0aGlzLmRlbGV0ZSh1c2VyLCBub3RlKTtcblx0XHRcdFx0XHRhd2FpdCB0aGlzLm5vdGVSZWFjdGlvbnNSZXBvc2l0b3J5Lmluc2VydChyZWNvcmQpO1xuXHRcdFx0XHR9IGVsc2Uge1xuXHRcdFx0XHRcdC8vIOWQjOOBmOODquOCouOCr+OCt+ODp+ODs+OBjOOBmeOBp+OBq+OBleOCjOOBpuOBhOOBn+OCieOCqOODqeODvFxuXHRcdFx0XHRcdHRocm93IG5ldyBJZGVudGlmaWFibGVFcnJvcignNTFjNDJiYjQtOTMxYS00NTZiLWJmZjctZTVhOGE3MGRkMjk4Jyk7XG5cdFx0XHRcdH1cblx0XHRcdH0gZWxzZSB7XG5cdFx0XHRcdHRocm93IGU7XG5cdFx0XHR9XG5cdFx0fVxuXG5cdFx0Ly8gSW5jcmVtZW50IHJlYWN0aW9ucyBjb3VudFxuXHRcdGlmICh0aGlzLm1ldGEuZW5hYmxlUmVhY3Rpb25zQnVmZmVyaW5nKSB7XG5cdFx0XHRhd2FpdCB0aGlzLnJlYWN0aW9uc0J1ZmZlcmluZ1NlcnZpY2UuY3JlYXRlKG5vdGUuaWQsIHVzZXIuaWQsIHJlYWN0aW9uLCBub3RlLnJlYWN0aW9uQW5kVXNlclBhaXJDYWNoZSk7XG5cdFx0fSBlbHNlIHtcblx0XHRcdGNvbnN0IHNxbCA9IGBqc29uYl9zZXQoXCJyZWFjdGlvbnNcIiwgJ3ske3JlYWN0aW9ufX0nLCAoQ09BTEVTQ0UoXCJyZWFjdGlvbnNcIi0+Picke3JlYWN0aW9ufScsICcwJyk6OmludCArIDEpOjp0ZXh0Ojpqc29uYilgO1xuXHRcdFx0YXdhaXQgdGhpcy5ub3Rlc1JlcG9zaXRvcnkuY3JlYXRlUXVlcnlCdWlsZGVyKCkudXBkYXRlKClcblx0XHRcdFx0LnNldCh7XG5cdFx0XHRcdFx0cmVhY3Rpb25zOiAoKSA9PiBzcWwsXG5cdFx0XHRcdFx0Li4uKG5vdGUucmVhY3Rpb25BbmRVc2VyUGFpckNhY2hlLmxlbmd0aCA8IFBFUl9OT1RFX1JFQUNUSU9OX1VTRVJfUEFJUl9DQUNIRV9NQVggPyB7XG5cdFx0XHRcdFx0XHRyZWFjdGlvbkFuZFVzZXJQYWlyQ2FjaGU6ICgpID0+IGBhcnJheV9hcHBlbmQoXCJyZWFjdGlvbkFuZFVzZXJQYWlyQ2FjaGVcIiwgJyR7dXNlci5pZH0vJHtyZWFjdGlvbn0nKWAsXG5cdFx0XHRcdFx0fSA6IHt9KSxcblx0XHRcdFx0fSlcblx0XHRcdFx0LndoZXJlKCdpZCA9IDppZCcsIHsgaWQ6IG5vdGUuaWQgfSlcblx0XHRcdFx0LmV4ZWN1dGUoKTtcblx0XHR9XG5cblx0XHQvLyAzMCXjga7norrnjofjgIHjgrvjg6vjg5Xjgafjga/jgarjgYTjgIEz5pel5Lul5YaF44Gr5oqV56i/44GV44KM44Gf44OO44O844OI44Gu5aC05ZCI44OP44Kk44Op44Kk44OI55So44Op44Oz44Kt44Oz44Kw5pu05pawXG5cdFx0aWYgKFxuXHRcdFx0TWF0aC5yYW5kb20oKSA8IDAuMyAmJlxuXHRcdFx0bm90ZS51c2VySWQgIT09IHVzZXIuaWQgJiZcblx0XHRcdChEYXRlLm5vdygpIC0gdGhpcy5pZFNlcnZpY2UucGFyc2Uobm90ZS5pZCkuZGF0ZS5nZXRUaW1lKCkpIDwgMTAwMCAqIDYwICogNjAgKiAyNCAqIDNcblx0XHQpIHtcblx0XHRcdGlmIChub3RlLmNoYW5uZWxJZCAhPSBudWxsKSB7XG5cdFx0XHRcdGlmIChub3RlLnJlcGx5SWQgPT0gbnVsbCkge1xuXHRcdFx0XHRcdHRoaXMuZmVhdHVyZWRTZXJ2aWNlLnVwZGF0ZUluQ2hhbm5lbE5vdGVzUmFua2luZyhub3RlLmNoYW5uZWxJZCwgbm90ZS5pZCwgMSk7XG5cdFx0XHRcdH1cblx0XHRcdH0gZWxzZSB7XG5cdFx0XHRcdGlmIChub3RlLnZpc2liaWxpdHkgPT09ICdwdWJsaWMnICYmIG5vdGUudXNlckhvc3QgPT0gbnVsbCAmJiBub3RlLnJlcGx5SWQgPT0gbnVsbCkge1xuXHRcdFx0XHRcdHRoaXMuZmVhdHVyZWRTZXJ2aWNlLnVwZGF0ZUdsb2JhbE5vdGVzUmFua2luZyhub3RlLmlkLCAxKTtcblx0XHRcdFx0XHR0aGlzLmZlYXR1cmVkU2VydmljZS51cGRhdGVQZXJVc2VyTm90ZXNSYW5raW5nKG5vdGUudXNlcklkLCBub3RlLmlkLCAxKTtcblx0XHRcdFx0fVxuXHRcdFx0fVxuXHRcdH1cblxuXHRcdGlmICh0aGlzLm1ldGEuZW5hYmxlQ2hhcnRzRm9yUmVtb3RlVXNlciB8fCAodXNlci5ob3N0ID09IG51bGwpKSB7XG5cdFx0XHR0aGlzLnBlclVzZXJSZWFjdGlvbnNDaGFydC51cGRhdGUodXNlciwgbm90ZSk7XG5cdFx0fVxuXG5cdFx0Ly8g44Kr44K544K/44Og57W15paH5a2X44Oq44Ki44Kv44K344On44Oz44Gg44Gj44Gf44KJ57W15paH5a2X5oOF5aCx44KC6YCB44KLXG5cdFx0Y29uc3QgZGVjb2RlZFJlYWN0aW9uID0gdGhpcy5kZWNvZGVSZWFjdGlvbihyZWFjdGlvbik7XG5cblx0XHRjb25zdCBjdXN0b21FbW9qaSA9IGRlY29kZWRSZWFjdGlvbi5uYW1lID09IG51bGwgPyBudWxsIDogZGVjb2RlZFJlYWN0aW9uLmhvc3QgPT0gbnVsbFxuXHRcdFx0PyAoYXdhaXQgdGhpcy5jdXN0b21FbW9qaVNlcnZpY2UubG9jYWxFbW9qaXNDYWNoZS5mZXRjaCgpKS5nZXQoZGVjb2RlZFJlYWN0aW9uLm5hbWUpXG5cdFx0XHQ6IGF3YWl0IHRoaXMuZW1vamlzUmVwb3NpdG9yeS5maW5kT25lKFxuXHRcdFx0XHR7XG5cdFx0XHRcdFx0d2hlcmU6IHtcblx0XHRcdFx0XHRcdG5hbWU6IGRlY29kZWRSZWFjdGlvbi5uYW1lLFxuXHRcdFx0XHRcdFx0aG9zdDogZGVjb2RlZFJlYWN0aW9uLmhvc3QsXG5cdFx0XHRcdFx0fSxcblx0XHRcdFx0fSk7XG5cblx0XHR0aGlzLmdsb2JhbEV2ZW50U2VydmljZS5wdWJsaXNoTm90ZVN0cmVhbShub3RlLCAncmVhY3RlZCcsIHtcblx0XHRcdHJlYWN0aW9uOiBkZWNvZGVkUmVhY3Rpb24ucmVhY3Rpb24sXG5cdFx0XHRlbW9qaTogY3VzdG9tRW1vamkgIT0gbnVsbCA/IHtcblx0XHRcdFx0bmFtZTogY3VzdG9tRW1vamkuaG9zdCA/IGAke2N1c3RvbUVtb2ppLm5hbWV9QCR7Y3VzdG9tRW1vamkuaG9zdH1gIDogYCR7Y3VzdG9tRW1vamkubmFtZX1ALmAsXG5cdFx0XHRcdC8vIHx8IGVtb2ppLm9yaWdpbmFsVXJsIOOBl+OBpuOCi+OBruOBr+W+jOaWueS6kuaPm+aAp+OBruOBn+OCge+8iHB1YmxpY1VybOOBr3N0cmluZ+OBquOBruOBpz8/44Gv44Gg44KB77yJXG5cdFx0XHRcdHVybDogY3VzdG9tRW1vamkucHVibGljVXJsIHx8IGN1c3RvbUVtb2ppLm9yaWdpbmFsVXJsLFxuXHRcdFx0fSA6IG51bGwsXG5cdFx0XHR1c2VySWQ6IHVzZXIuaWQsXG5cdFx0fSk7XG5cblx0XHQvLyDjg6rjgqLjgq/jgrfjg6fjg7PjgZXjgozjgZ/jg6bjg7zjgrbjg7zjgYzjg63jg7zjgqvjg6vjg6bjg7zjgrbjg7zjgarjgonpgJrnn6XjgpLkvZzmiJBcblx0XHRpZiAobm90ZS51c2VySG9zdCA9PT0gbnVsbCkge1xuXHRcdFx0dGhpcy5ub3RpZmljYXRpb25TZXJ2aWNlLmNyZWF0ZU5vdGlmaWNhdGlvbihub3RlLnVzZXJJZCwgJ3JlYWN0aW9uJywge1xuXHRcdFx0XHRub3RlSWQ6IG5vdGUuaWQsXG5cdFx0XHRcdHJlYWN0aW9uOiByZWFjdGlvbixcblx0XHRcdH0sIHVzZXIuaWQpO1xuXHRcdH1cblxuXHRcdC8vI3JlZ2lvbiDphY3kv6Fcblx0XHRpZiAodGhpcy51c2VyRW50aXR5U2VydmljZS5pc0xvY2FsVXNlcih1c2VyKSAmJiAhbm90ZS5sb2NhbE9ubHkpIHtcblx0XHRcdGNvbnN0IGNvbnRlbnQgPSB0aGlzLmFwUmVuZGVyZXJTZXJ2aWNlLmFkZENvbnRleHQoYXdhaXQgdGhpcy5hcFJlbmRlcmVyU2VydmljZS5yZW5kZXJMaWtlKHJlY29yZCwgbm90ZSkpO1xuXHRcdFx0Y29uc3QgZG0gPSB0aGlzLmFwRGVsaXZlck1hbmFnZXJTZXJ2aWNlLmNyZWF0ZURlbGl2ZXJNYW5hZ2VyKHVzZXIsIGNvbnRlbnQpO1xuXHRcdFx0aWYgKG5vdGUudXNlckhvc3QgIT09IG51bGwpIHtcblx0XHRcdFx0Y29uc3QgcmVhY3RlZSA9IGF3YWl0IHRoaXMudXNlcnNSZXBvc2l0b3J5LmZpbmRPbmVCeSh7IGlkOiBub3RlLnVzZXJJZCB9KTtcblx0XHRcdFx0ZG0uYWRkRGlyZWN0UmVjaXBlKHJlYWN0ZWUgYXMgTWlSZW1vdGVVc2VyKTtcblx0XHRcdH1cblxuXHRcdFx0aWYgKFsncHVibGljJywgJ2hvbWUnLCAnZm9sbG93ZXJzJ10uaW5jbHVkZXMobm90ZS52aXNpYmlsaXR5KSkge1xuXHRcdFx0XHRkbS5hZGRGb2xsb3dlcnNSZWNpcGUoKTtcblx0XHRcdH0gZWxzZSBpZiAobm90ZS52aXNpYmlsaXR5ID09PSAnc3BlY2lmaWVkJykge1xuXHRcdFx0XHRjb25zdCB2aXNpYmxlVXNlcnMgPSBhd2FpdCBQcm9taXNlLmFsbChub3RlLnZpc2libGVVc2VySWRzLm1hcChpZCA9PiB0aGlzLnVzZXJzUmVwb3NpdG9yeS5maW5kT25lQnkoeyBpZCB9KSkpO1xuXHRcdFx0XHRmb3IgKGNvbnN0IHUgb2YgdmlzaWJsZVVzZXJzLmZpbHRlcih1ID0+IHUgJiYgdGhpcy51c2VyRW50aXR5U2VydmljZS5pc1JlbW90ZVVzZXIodSkpKSB7XG5cdFx0XHRcdFx0ZG0uYWRkRGlyZWN0UmVjaXBlKHUgYXMgTWlSZW1vdGVVc2VyKTtcblx0XHRcdFx0fVxuXHRcdFx0fVxuXG5cdFx0XHR0cmFja1Byb21pc2UoZG0uZXhlY3V0ZSgpKTtcblx0XHR9XG5cdFx0Ly8jZW5kcmVnaW9uXG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIGRlbGV0ZSh1c2VyOiB7IGlkOiBNaVVzZXJbJ2lkJ107IGhvc3Q6IE1pVXNlclsnaG9zdCddOyBpc0JvdDogTWlVc2VyWydpc0JvdCddOyB9LCBub3RlOiBNaU5vdGUpIHtcblx0XHQvLyBpZiBhbHJlYWR5IHVucmVhY3RlZFxuXHRcdGNvbnN0IGV4aXN0ID0gYXdhaXQgdGhpcy5ub3RlUmVhY3Rpb25zUmVwb3NpdG9yeS5maW5kT25lQnkoe1xuXHRcdFx0bm90ZUlkOiBub3RlLmlkLFxuXHRcdFx0dXNlcklkOiB1c2VyLmlkLFxuXHRcdH0pO1xuXG5cdFx0aWYgKGV4aXN0ID09IG51bGwpIHtcblx0XHRcdHRocm93IG5ldyBJZGVudGlmaWFibGVFcnJvcignNjA1MjdlYzktYjRjYi00YTg4LWE2YmQtMzJkM2FkMjY4MTdkJywgJ25vdCByZWFjdGVkJyk7XG5cdFx0fVxuXG5cdFx0Ly8gRGVsZXRlIHJlYWN0aW9uXG5cdFx0Y29uc3QgcmVzdWx0ID0gYXdhaXQgdGhpcy5ub3RlUmVhY3Rpb25zUmVwb3NpdG9yeS5kZWxldGUoZXhpc3QuaWQpO1xuXG5cdFx0aWYgKHJlc3VsdC5hZmZlY3RlZCAhPT0gMSkge1xuXHRcdFx0dGhyb3cgbmV3IElkZW50aWZpYWJsZUVycm9yKCc2MDUyN2VjOS1iNGNiLTRhODgtYTZiZC0zMmQzYWQyNjgxN2QnLCAnbm90IHJlYWN0ZWQnKTtcblx0XHR9XG5cblx0XHQvLyBEZWNyZW1lbnQgcmVhY3Rpb25zIGNvdW50XG5cdFx0aWYgKHRoaXMubWV0YS5lbmFibGVSZWFjdGlvbnNCdWZmZXJpbmcpIHtcblx0XHRcdGF3YWl0IHRoaXMucmVhY3Rpb25zQnVmZmVyaW5nU2VydmljZS5kZWxldGUobm90ZS5pZCwgdXNlci5pZCwgZXhpc3QucmVhY3Rpb24pO1xuXHRcdH0gZWxzZSB7XG5cdFx0XHRjb25zdCBzcWwgPSBganNvbmJfc2V0KFwicmVhY3Rpb25zXCIsICd7JHtleGlzdC5yZWFjdGlvbn19JywgKENPQUxFU0NFKFwicmVhY3Rpb25zXCItPj4nJHtleGlzdC5yZWFjdGlvbn0nLCAnMCcpOjppbnQgLSAxKTo6dGV4dDo6anNvbmIpYDtcblx0XHRcdGF3YWl0IHRoaXMubm90ZXNSZXBvc2l0b3J5LmNyZWF0ZVF1ZXJ5QnVpbGRlcigpLnVwZGF0ZSgpXG5cdFx0XHRcdC5zZXQoe1xuXHRcdFx0XHRcdHJlYWN0aW9uczogKCkgPT4gc3FsLFxuXHRcdFx0XHRcdHJlYWN0aW9uQW5kVXNlclBhaXJDYWNoZTogKCkgPT4gYGFycmF5X3JlbW92ZShcInJlYWN0aW9uQW5kVXNlclBhaXJDYWNoZVwiLCAnJHt1c2VyLmlkfS8ke2V4aXN0LnJlYWN0aW9ufScpYCxcblx0XHRcdFx0fSlcblx0XHRcdFx0LndoZXJlKCdpZCA9IDppZCcsIHsgaWQ6IG5vdGUuaWQgfSlcblx0XHRcdFx0LmV4ZWN1dGUoKTtcblx0XHR9XG5cblx0XHR0aGlzLmdsb2JhbEV2ZW50U2VydmljZS5wdWJsaXNoTm90ZVN0cmVhbShub3RlLCAndW5yZWFjdGVkJywge1xuXHRcdFx0cmVhY3Rpb246IHRoaXMuZGVjb2RlUmVhY3Rpb24oZXhpc3QucmVhY3Rpb24pLnJlYWN0aW9uLFxuXHRcdFx0dXNlcklkOiB1c2VyLmlkLFxuXHRcdH0pO1xuXG5cdFx0Ly8jcmVnaW9uIOmFjeS/oVxuXHRcdGlmICh0aGlzLnVzZXJFbnRpdHlTZXJ2aWNlLmlzTG9jYWxVc2VyKHVzZXIpICYmICFub3RlLmxvY2FsT25seSkge1xuXHRcdFx0Y29uc3QgY29udGVudCA9IHRoaXMuYXBSZW5kZXJlclNlcnZpY2UuYWRkQ29udGV4dCh0aGlzLmFwUmVuZGVyZXJTZXJ2aWNlLnJlbmRlclVuZG8oYXdhaXQgdGhpcy5hcFJlbmRlcmVyU2VydmljZS5yZW5kZXJMaWtlKGV4aXN0LCBub3RlKSwgdXNlcikpO1xuXHRcdFx0Y29uc3QgZG0gPSB0aGlzLmFwRGVsaXZlck1hbmFnZXJTZXJ2aWNlLmNyZWF0ZURlbGl2ZXJNYW5hZ2VyKHVzZXIsIGNvbnRlbnQpO1xuXHRcdFx0aWYgKG5vdGUudXNlckhvc3QgIT09IG51bGwpIHtcblx0XHRcdFx0Y29uc3QgcmVhY3RlZSA9IGF3YWl0IHRoaXMudXNlcnNSZXBvc2l0b3J5LmZpbmRPbmVCeSh7IGlkOiBub3RlLnVzZXJJZCB9KTtcblx0XHRcdFx0ZG0uYWRkRGlyZWN0UmVjaXBlKHJlYWN0ZWUgYXMgTWlSZW1vdGVVc2VyKTtcblx0XHRcdH1cblx0XHRcdGRtLmFkZEZvbGxvd2Vyc1JlY2lwZSgpO1xuXHRcdFx0dHJhY2tQcm9taXNlKGRtLmV4ZWN1dGUoKSk7XG5cdFx0fVxuXHRcdC8vI2VuZHJlZ2lvblxuXHR9XG5cblx0LyoqXG5cdCAqIC0g5paH5a2X5YiX44K/44Kk44OX44Gu44Os44Ks44K344O844Gq5b2i5byP44Gu44Oq44Ki44Kv44K344On44Oz44KS54++5Zyo44Gu5b2i5byP44Gr5aSJ5o+b44GZ44KLXG5cdCAqIC0g44Ot44O844Kr44Or44Gu44Oq44Ki44Kv44K344On44Oz44Gu44Ob44K544OI44KSIGBALmAg44Gr44GZ44KL77yIYGRlY29kZVJlYWN0aW9uKClg44Gu5Yq55p6c77yJXG5cdCAqL1xuXHRAYmluZFRoaXNcblx0cHVibGljIGNvbnZlcnRMZWdhY3lSZWFjdGlvbihyZWFjdGlvbjogc3RyaW5nKTogc3RyaW5nIHtcblx0XHRyZWFjdGlvbiA9IHRoaXMuZGVjb2RlUmVhY3Rpb24ocmVhY3Rpb24pLnJlYWN0aW9uO1xuXHRcdGlmIChPYmplY3Qua2V5cyhsZWdhY2llcykuaW5jbHVkZXMocmVhY3Rpb24pKSByZXR1cm4gbGVnYWNpZXNbcmVhY3Rpb25dO1xuXHRcdHJldHVybiByZWFjdGlvbjtcblx0fVxuXG5cdC8vIFRPRE86IOW7g+atolxuXHQvKipcblx0ICogLSDmloflrZfliJfjgr/jgqTjg5fjga7jg6zjgqzjgrfjg7zjgarlvaLlvI/jga7jg6rjgqLjgq/jgrfjg6fjg7PjgpLnj77lnKjjga7lvaLlvI/jgavlpInmj5vjgZnjgotcblx0ICogLSDjg63jg7zjgqvjg6vjga7jg6rjgqLjgq/jgrfjg6fjg7Pjga7jg5vjgrnjg4jjgpIgYEAuYCDjgavjgZnjgovvvIhgZGVjb2RlUmVhY3Rpb24oKWDjga7lirnmnpzvvIlcblx0ICogLSDjg4fjg7zjgr/jg5njg7zjgrnkuIrjgavjga/lrZjlnKjjgZnjgovjgIww5YCL44Gu44Oq44Ki44Kv44K344On44Oz44GM44Gk44GE44Gm44GE44KL44CN44Go44GE44GG5oOF5aCx44KS5YmK6Zmk44GZ44KLXG5cdCAqL1xuXHRAYmluZFRoaXNcblx0cHVibGljIGNvbnZlcnRMZWdhY3lSZWFjdGlvbnMocmVhY3Rpb25zOiBNaU5vdGVbJ3JlYWN0aW9ucyddKTogTWlOb3RlWydyZWFjdGlvbnMnXSB7XG5cdFx0cmV0dXJuIE9iamVjdC5lbnRyaWVzKHJlYWN0aW9ucylcblx0XHRcdC5maWx0ZXIoKFssIGNvdW50XSkgPT4ge1xuXHRcdFx0XHQvLyBgUmVhY3Rpb25TZXJ2aWNlLnByb3RvdHlwZS5kZWxldGVg44Gn44Gv44Oq44Ki44Kv44K344On44Oz5YmK6Zmk5pmC44Gr44CBXG5cdFx0XHRcdC8vIGBNaU5vdGVbJ3JlYWN0aW9ucyddYOOBruOCqOODs+ODiOODquOBruWApOOCkuODh+OCr+ODquODoeODs+ODiOOBl+OBpuOBhOOCi+OBjOOAgVxuXHRcdFx0XHQvLyDjg4fjgq/jg6rjg6Hjg7Pjg4jjgZfjgabjgYTjgovjgaDjgZHjgarjga7jgafjgqjjg7Pjg4jjg6roh6rkvZPjga8w44KS5YCk44Go44GX44Gm5oyB44Gk5b2i44Gn5q6L44KK57aa44GR44KL44CCXG5cdFx0XHRcdC8vIOOBneOBruOBn+OCgeOAgeOBk+OBruWHpueQhuOBjOOBquOBkeOCjOOBsOOAgeOAjDDlgIvjga7jg6rjgqLjgq/jgrfjg6fjg7PjgYzjgaTjgYTjgabjgYTjgovjgI3jgajjgYTjgYbjgZPjgajjgavjgarjgaPjgabjgZfjgb7jgYbjgIJcblx0XHRcdFx0cmV0dXJuIGNvdW50ID4gMDtcblx0XHRcdH0pXG5cdFx0XHQubWFwKChbcmVhY3Rpb24sIGNvdW50XSkgPT4ge1xuXHRcdFx0XHRjb25zdCBrZXkgPSB0aGlzLmNvbnZlcnRMZWdhY3lSZWFjdGlvbihyZWFjdGlvbik7XG5cblx0XHRcdFx0cmV0dXJuIFtrZXksIGNvdW50XSBhcyBjb25zdDtcblx0XHRcdH0pXG5cdFx0XHQucmVkdWNlPE1pTm90ZVsncmVhY3Rpb25zJ10+KChhY2MsIFtrZXksIGNvdW50XSkgPT4ge1xuXHRcdFx0XHQvLyB1bmNoZWNrZWQgaW5kZXhlZCBhY2Nlc3Ncblx0XHRcdFx0Y29uc3QgcHJldkNvdW50ID0gYWNjW2tleV0gYXMgbnVtYmVyIHwgdW5kZWZpbmVkO1xuXG5cdFx0XHRcdGFjY1trZXldID0gKHByZXZDb3VudCA/PyAwKSArIGNvdW50O1xuXG5cdFx0XHRcdHJldHVybiBhY2M7XG5cdFx0XHR9LCB7fSk7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIG5vcm1hbGl6ZShyZWFjdGlvbjogc3RyaW5nIHwgbnVsbCk6IHN0cmluZyB7XG5cdFx0aWYgKHJlYWN0aW9uID09IG51bGwpIHJldHVybiBGQUxMQkFDSztcblxuXHRcdC8vIOaWh+Wtl+WIl+OCv+OCpOODl+OBruODquOCouOCr+OCt+ODp+ODs+OCkue1teaWh+Wtl+OBq+WkieaPm1xuXHRcdGlmIChPYmplY3Qua2V5cyhsZWdhY2llcykuaW5jbHVkZXMocmVhY3Rpb24pKSByZXR1cm4gbGVnYWNpZXNbcmVhY3Rpb25dO1xuXG5cdFx0Ly8gVW5pY29kZee1teaWh+Wtl1xuXHRcdGNvbnN0IG1hdGNoID0gZW1vamlSZWdleC5leGVjKHJlYWN0aW9uKTtcblx0XHRpZiAobWF0Y2gpIHtcblx0XHRcdC8vIOWQiOWtl+OCkuWQq+OCgDHjgaTjga7ntbXmloflrZdcblx0XHRcdGNvbnN0IHVuaWNvZGUgPSBtYXRjaFswXTtcblxuXHRcdFx0Ly8g55Ww5L2T5a2X44K744Os44Kv44K/6Zmk5Y67XG5cdFx0XHRyZXR1cm4gdW5pY29kZS5tYXRjaCgnXFx1MjAwZCcpID8gdW5pY29kZSA6IHVuaWNvZGUucmVwbGFjZSgvXFx1ZmUwZi9nLCAnJyk7XG5cdFx0fVxuXG5cdFx0cmV0dXJuIEZBTExCQUNLO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBkZWNvZGVSZWFjdGlvbihzdHI6IHN0cmluZyk6IERlY29kZWRSZWFjdGlvbiB7XG5cdFx0Y29uc3QgY3VzdG9tID0gc3RyLm1hdGNoKGRlY29kZUN1c3RvbUVtb2ppUmVnZXhwKTtcblxuXHRcdGlmIChjdXN0b20pIHtcblx0XHRcdGNvbnN0IG5hbWUgPSBjdXN0b21bMV07XG5cdFx0XHRjb25zdCBob3N0ID0gY3VzdG9tWzJdID8/IG51bGw7XG5cblx0XHRcdHJldHVybiB7XG5cdFx0XHRcdHJlYWN0aW9uOiBgOiR7bmFtZX1AJHtob3N0ID8/ICcuJ306YCxcdC8vIOODreODvOOCq+ODq+WIhuOBr0Dku6XpmY3jgpLnnIHnlaXjgZnjgovjga7jgafjga/jgarjgY8u44Gr44GZ44KLXG5cdFx0XHRcdG5hbWUsXG5cdFx0XHRcdGhvc3QsXG5cdFx0XHR9O1xuXHRcdH1cblxuXHRcdHJldHVybiB7XG5cdFx0XHRyZWFjdGlvbjogc3RyLFxuXHRcdFx0bmFtZTogdW5kZWZpbmVkLFxuXHRcdFx0aG9zdDogdW5kZWZpbmVkLFxuXHRcdH07XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJJbmplY3QiLCJJbmplY3RhYmxlIiwiREkiLCJJZGVudGlmaWFibGVFcnJvciIsIklkU2VydmljZSIsImlzRHVwbGljYXRlS2V5VmFsdWVFcnJvciIsIkdsb2JhbEV2ZW50U2VydmljZSIsIk5vdGlmaWNhdGlvblNlcnZpY2UiLCJQZXJVc2VyUmVhY3Rpb25zQ2hhcnQiLCJlbW9qaVJlZ2V4IiwiQXBEZWxpdmVyTWFuYWdlclNlcnZpY2UiLCJOb3RlRW50aXR5U2VydmljZSIsIlVzZXJFbnRpdHlTZXJ2aWNlIiwiQXBSZW5kZXJlclNlcnZpY2UiLCJiaW5kVGhpcyIsIlV0aWxpdHlTZXJ2aWNlIiwiVXNlckJsb2NraW5nU2VydmljZSIsIkN1c3RvbUVtb2ppU2VydmljZSIsIlJvbGVTZXJ2aWNlIiwiRmVhdHVyZWRTZXJ2aWNlIiwidHJhY2tQcm9taXNlIiwiaXNRdW90ZSIsImlzUmVub3RlIiwiUmVhY3Rpb25zQnVmZmVyaW5nU2VydmljZSIsIlBFUl9OT1RFX1JFQUNUSU9OX1VTRVJfUEFJUl9DQUNIRV9NQVgiLCJGQUxMQkFDSyIsImxlZ2FjaWVzIiwiaXNDdXN0b21FbW9qaVJlZ2V4cCIsImRlY29kZUN1c3RvbUVtb2ppUmVnZXhwIiwiUmVhY3Rpb25TZXJ2aWNlIiwibWV0YSIsInVzZXJzUmVwb3NpdG9yeSIsIm5vdGVzUmVwb3NpdG9yeSIsIm5vdGVSZWFjdGlvbnNSZXBvc2l0b3J5IiwiZW1vamlzUmVwb3NpdG9yeSIsInV0aWxpdHlTZXJ2aWNlIiwiY3VzdG9tRW1vamlTZXJ2aWNlIiwicm9sZVNlcnZpY2UiLCJ1c2VyRW50aXR5U2VydmljZSIsIm5vdGVFbnRpdHlTZXJ2aWNlIiwidXNlckJsb2NraW5nU2VydmljZSIsInJlYWN0aW9uc0J1ZmZlcmluZ1NlcnZpY2UiLCJpZFNlcnZpY2UiLCJmZWF0dXJlZFNlcnZpY2UiLCJnbG9iYWxFdmVudFNlcnZpY2UiLCJhcFJlbmRlcmVyU2VydmljZSIsImFwRGVsaXZlck1hbmFnZXJTZXJ2aWNlIiwibm90aWZpY2F0aW9uU2VydmljZSIsInBlclVzZXJSZWFjdGlvbnNDaGFydCIsImNyZWF0ZSIsInVzZXIiLCJub3RlIiwiX3JlYWN0aW9uIiwidXNlcklkIiwiaWQiLCJibG9ja2VkIiwiY2hlY2tCbG9ja2VkIiwiaXNWaXNpYmxlRm9yTWUiLCJyZWFjdGlvbiIsInJlYWN0aW9uQWNjZXB0YW5jZSIsImhvc3QiLCJjdXN0b20iLCJtYXRjaCIsInJlYWN0ZXJIb3N0IiwidG9QdW55TnVsbGFibGUiLCJuYW1lIiwiZW1vamkiLCJsb2NhbEVtb2ppc0NhY2hlIiwiZmV0Y2giLCJnZXQiLCJmaW5kT25lQnkiLCJyb2xlSWRzVGhhdENhbkJlVXNlZFRoaXNFbW9qaUFzUmVhY3Rpb24iLCJsZW5ndGgiLCJnZXRVc2VyUm9sZXMiLCJzb21lIiwiciIsImluY2x1ZGVzIiwiaXNTZW5zaXRpdmUiLCJpc01lZGlhU2lsZW5jZWRIb3N0IiwibWVkaWFTaWxlbmNlZEhvc3RzIiwibm9ybWFsaXplIiwicmVjb3JkIiwiZ2VuIiwibm90ZUlkIiwiaW5zZXJ0IiwiZSIsImV4aXN0cyIsImZpbmRPbmVCeU9yRmFpbCIsImRlbGV0ZSIsImVuYWJsZVJlYWN0aW9uc0J1ZmZlcmluZyIsInJlYWN0aW9uQW5kVXNlclBhaXJDYWNoZSIsInNxbCIsImNyZWF0ZVF1ZXJ5QnVpbGRlciIsInVwZGF0ZSIsInNldCIsInJlYWN0aW9ucyIsIndoZXJlIiwiZXhlY3V0ZSIsIk1hdGgiLCJyYW5kb20iLCJEYXRlIiwibm93IiwicGFyc2UiLCJkYXRlIiwiZ2V0VGltZSIsImNoYW5uZWxJZCIsInJlcGx5SWQiLCJ1cGRhdGVJbkNoYW5uZWxOb3Rlc1JhbmtpbmciLCJ2aXNpYmlsaXR5IiwidXNlckhvc3QiLCJ1cGRhdGVHbG9iYWxOb3Rlc1JhbmtpbmciLCJ1cGRhdGVQZXJVc2VyTm90ZXNSYW5raW5nIiwiZW5hYmxlQ2hhcnRzRm9yUmVtb3RlVXNlciIsImRlY29kZWRSZWFjdGlvbiIsImRlY29kZVJlYWN0aW9uIiwiY3VzdG9tRW1vamkiLCJmaW5kT25lIiwicHVibGlzaE5vdGVTdHJlYW0iLCJ1cmwiLCJwdWJsaWNVcmwiLCJvcmlnaW5hbFVybCIsImNyZWF0ZU5vdGlmaWNhdGlvbiIsImlzTG9jYWxVc2VyIiwibG9jYWxPbmx5IiwiY29udGVudCIsImFkZENvbnRleHQiLCJyZW5kZXJMaWtlIiwiZG0iLCJjcmVhdGVEZWxpdmVyTWFuYWdlciIsInJlYWN0ZWUiLCJhZGREaXJlY3RSZWNpcGUiLCJhZGRGb2xsb3dlcnNSZWNpcGUiLCJ2aXNpYmxlVXNlcnMiLCJQcm9taXNlIiwiYWxsIiwidmlzaWJsZVVzZXJJZHMiLCJtYXAiLCJ1IiwiZmlsdGVyIiwiaXNSZW1vdGVVc2VyIiwiZXhpc3QiLCJyZXN1bHQiLCJhZmZlY3RlZCIsInJlbmRlclVuZG8iLCJjb252ZXJ0TGVnYWN5UmVhY3Rpb24iLCJPYmplY3QiLCJrZXlzIiwiY29udmVydExlZ2FjeVJlYWN0aW9ucyIsImVudHJpZXMiLCJjb3VudCIsImtleSIsInJlZHVjZSIsImFjYyIsInByZXZDb3VudCIsImV4ZWMiLCJ1bmljb2RlIiwicmVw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