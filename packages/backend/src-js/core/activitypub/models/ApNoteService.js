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
 */ import { forwardRef, Inject, Injectable } from "@nestjs/common";
import { In } from "typeorm";
import * as Redis from "ioredis";
import { DI } from "../../../di-symbols.js";
import { acquireApObjectLock } from "../../../misc/distributed-lock.js";
import { toArray, toSingle, unique } from "../../../misc/prelude/array.js";
import { NoteCreateService } from "../../NoteCreateService.js";
import { IdService } from "../../IdService.js";
import { PollService } from "../../PollService.js";
import { StatusError } from "../../../misc/status-error.js";
import { UtilityService } from "../../UtilityService.js";
import { bindThis } from "../../../decorators.js";
import { checkHttps } from "../../../misc/check-https.js";
import { IdentifiableError } from "../../../misc/identifiable-error.js";
import { getOneApId, getApId, getOneApHrefNullable, validPost, isEmoji, getApType } from "../type.js";
import { ApLoggerService } from "../ApLoggerService.js";
import { ApMfmService } from "../ApMfmService.js";
import { ApDbResolverService } from "../ApDbResolverService.js";
import { ApResolverService } from "../ApResolverService.js";
import { ApAudienceService } from "../ApAudienceService.js";
import { ApPersonService } from "./ApPersonService.js";
import { extractApHashtags } from "./tag.js";
import { ApMentionService } from "./ApMentionService.js";
import { ApQuestionService } from "./ApQuestionService.js";
import { ApImageService } from "./ApImageService.js";
export class ApNoteService {
    config;
    meta;
    redisClient;
    pollsRepository;
    emojisRepository;
    idService;
    apMfmService;
    apResolverService;
    apPersonService;
    utilityService;
    apAudienceService;
    apMentionService;
    apImageService;
    apQuestionService;
    pollService;
    noteCreateService;
    apDbResolverService;
    apLoggerService;
    logger;
    constructor(config, meta, redisClient, pollsRepository, emojisRepository, idService, apMfmService, apResolverService, // 循環参照のため / for circular dependency
    apPersonService, utilityService, apAudienceService, apMentionService, apImageService, apQuestionService, pollService, noteCreateService, apDbResolverService, apLoggerService){
        this.config = config;
        this.meta = meta;
        this.redisClient = redisClient;
        this.pollsRepository = pollsRepository;
        this.emojisRepository = emojisRepository;
        this.idService = idService;
        this.apMfmService = apMfmService;
        this.apResolverService = apResolverService;
        this.apPersonService = apPersonService;
        this.utilityService = utilityService;
        this.apAudienceService = apAudienceService;
        this.apMentionService = apMentionService;
        this.apImageService = apImageService;
        this.apQuestionService = apQuestionService;
        this.pollService = pollService;
        this.noteCreateService = noteCreateService;
        this.apDbResolverService = apDbResolverService;
        this.apLoggerService = apLoggerService;
        this.logger = this.apLoggerService.logger;
    }
    validateNote(object, uri, actor) {
        const expectHost = this.utilityService.extractDbHost(uri);
        const apType = getApType(object);
        if (apType == null || !validPost.includes(apType)) {
            return new IdentifiableError('d450b8a9-48e4-4dab-ae36-f4db763fda7c', `invalid Note: invalid object type ${apType ?? 'undefined'}`);
        }
        if (object.id && this.utilityService.extractDbHost(object.id) !== expectHost) {
            return new IdentifiableError('d450b8a9-48e4-4dab-ae36-f4db763fda7c', `invalid Note: id has different host. expected: ${expectHost}, actual: ${this.utilityService.extractDbHost(object.id)}`);
        }
        const actualHost = object.attributedTo && this.utilityService.extractDbHost(getOneApId(object.attributedTo));
        if (object.attributedTo && actualHost !== expectHost) {
            return new IdentifiableError('d450b8a9-48e4-4dab-ae36-f4db763fda7c', `invalid Note: attributedTo has different host. expected: ${expectHost}, actual: ${actualHost}`);
        }
        if (object.published && !this.idService.isSafeT(new Date(object.published).valueOf())) {
            return new IdentifiableError('d450b8a9-48e4-4dab-ae36-f4db763fda7c', 'invalid Note: published timestamp is malformed');
        }
        if (actor) {
            const attribution = object.attributedTo ? getOneApId(object.attributedTo) : actor.uri;
            if (attribution !== actor.uri) {
                return new IdentifiableError('d450b8a9-48e4-4dab-ae36-f4db763fda7c', `invalid Note: attribution does not match the actor that send it. attribution: ${attribution}, actor: ${actor.uri}`);
            }
        }
        return null;
    }
    /**
	 * Noteをフェッチします。
	 *
	 * Misskeyに対象のNoteが登録されていればそれを返します。
	 */ async fetchNote(object) {
        return await this.apDbResolverService.getNoteFromApId(object);
    }
    /**
	 * Noteを作成します。
	 */ async createNote(value, actor, resolver, silent = false) {
        // eslint-disable-next-line no-param-reassign
        if (resolver == null) resolver = await this.apResolverService.createResolver();
        const object = await resolver.resolve(value);
        const entryUri = getApId(value);
        const err = this.validateNote(object, entryUri, actor);
        if (err) {
            this.logger.error(err.message, {
                resolver: {
                    history: resolver.getHistory()
                },
                value,
                object
            });
            throw err;
        }
        const note = object;
        this.logger.debug(`Note fetched: ${JSON.stringify(note, null, 2)}`);
        if (note.id == null) {
            throw new Error('Refusing to create note without id');
        }
        if (!checkHttps(note.id)) {
            throw new Error('unexpected schema of note.id: ' + note.id);
        }
        const url = getOneApHrefNullable(note.url);
        if (url && !checkHttps(url)) {
            throw new Error('unexpected schema of note url: ' + url);
        }
        this.logger.info(`Creating the Note: ${note.id}`);
        // 投稿者をフェッチ
        if (note.attributedTo == null) {
            throw new Error('invalid note.attributedTo: ' + note.attributedTo);
        }
        const uri = getOneApId(note.attributedTo);
        // ローカルで投稿者を検索し、もし凍結されていたらスキップ
        // eslint-disable-next-line no-param-reassign
        actor ??= await this.apPersonService.fetchPerson(uri);
        if (actor && actor.isSuspended) {
            throw new IdentifiableError('85ab9bd7-3a41-4530-959d-f07073900109', 'actor has been suspended');
        }
        const apMentions = await this.apMentionService.extractApMentions(note.tag, resolver);
        const apHashtags = extractApHashtags(note.tag);
        const cw = note.summary === '' ? null : note.summary;
        // テキストのパース
        let text = null;
        if (note.source?.mediaType === 'text/x.misskeymarkdown' && typeof note.source.content === 'string') {
            text = note.source.content;
        } else if (typeof note._misskey_content !== 'undefined') {
            text = note._misskey_content;
        } else if (typeof note.content === 'string') {
            text = this.apMfmService.htmlToMfm(note.content, note.tag);
        }
        const poll = await this.apQuestionService.extractPollFromQuestion(note, resolver).catch(()=>undefined);
        //#region Contents Check
        // 添付ファイルとユーザーをこのサーバーで登録する前に内容をチェックする
        /**
		 * 禁止ワードチェック
		 */ const hasProhibitedWords = this.noteCreateService.checkProhibitedWordsContain({
            cw,
            text,
            pollChoices: poll?.choices
        });
        if (hasProhibitedWords) {
            throw new IdentifiableError('689ee33f-f97c-479a-ac49-1b9f8140af99', 'Note contains prohibited words');
        }
        //#endregion
        // eslint-disable-next-line no-param-reassign
        actor ??= await this.apPersonService.resolvePerson(uri, resolver);
        // 解決した投稿者が凍結されていたらスキップ
        if (actor.isSuspended) {
            throw new IdentifiableError('85ab9bd7-3a41-4530-959d-f07073900109', 'actor has been suspended');
        }
        const noteAudience = await this.apAudienceService.parseAudience(actor, note.to, note.cc, resolver);
        let visibility = noteAudience.visibility;
        const visibleUsers = noteAudience.visibleUsers;
        // Audience (to, cc) が指定されてなかった場合
        if (visibility === 'specified' && visibleUsers.length === 0) {
            if (typeof value === 'string') {
                // こちらから匿名GET出来たものならばpublic
                visibility = 'public';
            }
        }
        // 添付ファイル
        const files = [];
        for (const attach of toArray(note.attachment)){
            attach.sensitive ??= note.sensitive;
            const file = await this.apImageService.resolveImage(actor, attach);
            if (file) files.push(file);
        }
        // リプライ
        const reply = note.inReplyTo ? await this.resolveNote(note.inReplyTo, {
            resolver
        }).then((x)=>{
            if (x == null) {
                this.logger.warn('Specified inReplyTo, but not found');
                throw new Error('inReplyTo not found');
            }
            return x;
        }).catch(async (err)=>{
            this.logger.warn(`Error in inReplyTo ${note.inReplyTo} - ${err.statusCode ?? err}`);
            throw err;
        }) : null;
        // 引用
        let quote = null;
        if (note._misskey_quote ?? note.quoteUrl) {
            const tryResolveNote = async (uri)=>{
                if (!/^https?:/.test(uri)) return {
                    status: 'permerror'
                };
                try {
                    const res = await this.resolveNote(uri);
                    if (res == null) return {
                        status: 'permerror'
                    };
                    return {
                        status: 'ok',
                        res
                    };
                } catch (e) {
                    return {
                        status: e instanceof StatusError && !e.isRetryable ? 'permerror' : 'temperror'
                    };
                }
            };
            const uris = unique([
                note._misskey_quote,
                note.quoteUrl
            ].filter((x)=>x != null));
            const results = await Promise.all(uris.map(tryResolveNote));
            quote = results.filter((x)=>x.status === 'ok').map((x)=>x.res).at(0);
            if (!quote) {
                if (results.some((x)=>x.status === 'temperror')) {
                    throw new Error('quote resolve failed');
                }
            }
        }
        // vote
        if (reply && reply.hasPoll) {
            const poll = await this.pollsRepository.findOneByOrFail({
                noteId: reply.id
            });
            const tryCreateVote = async (name, index)=>{
                if (poll.expiresAt && Date.now() > new Date(poll.expiresAt).getTime()) {
                    this.logger.warn(`vote to expired poll from AP: actor=${actor.username}@${actor.host}, note=${note.id}, choice=${name}`);
                } else if (index >= 0) {
                    this.logger.info(`vote from AP: actor=${actor.username}@${actor.host}, note=${note.id}, choice=${name}`);
                    await this.pollService.vote(actor, reply, index);
                    // リモートフォロワーにUpdate配信
                    this.pollService.deliverQuestionUpdate(reply.id);
                }
                return null;
            };
            if (note.name) {
                return await tryCreateVote(note.name, poll.choices.findIndex((x)=>x === note.name));
            }
        }
        const emojis = await this.extractEmojis(note.tag ?? [], actor.host).catch((e)=>{
            this.logger.info(`extractEmojis: ${e}`);
            return [];
        });
        const apEmojis = emojis.map((emoji)=>emoji.name);
        try {
            return await this.noteCreateService.create(actor, {
                createdAt: note.published ? new Date(note.published) : null,
                files,
                reply,
                renote: quote,
                name: note.name,
                cw,
                text,
                localOnly: false,
                visibility,
                visibleUsers,
                apMentions,
                apHashtags,
                apEmojis,
                poll,
                uri: note.id,
                url: url
            }, silent);
        } catch (err) {
            if (err.name !== 'duplicated') {
                throw err;
            }
            this.logger.info('The note is already inserted while creating itself, reading again');
            const duplicate = await this.fetchNote(value);
            if (!duplicate) {
                throw new Error('The note creation failed with duplication error even when there is no duplication');
            }
            return duplicate;
        }
    }
    /**
	 * Noteを解決します。
	 *
	 * Misskeyに対象のNoteが登録されていればそれを返し、そうでなければ
	 * リモートサーバーからフェッチしてMisskeyに登録しそれを返します。
	 */ async resolveNote(value, options = {}) {
        const uri = getApId(value);
        if (!this.utilityService.isFederationAllowedUri(uri)) {
            throw new StatusError('blocked host', 451);
        }
        const unlock = await acquireApObjectLock(this.redisClient, uri);
        try {
            //#region このサーバーに既に登録されていたらそれを返す
            const exist = await this.fetchNote(uri);
            if (exist) return exist;
            //#endregion
            if (this.utilityService.isUriLocal(uri)) {
                throw new StatusError('cannot resolve local note', 400, 'cannot resolve local note');
            }
            // リモートサーバーからフェッチしてきて登録
            // ここでuriの代わりに添付されてきたNote Objectが指定されていると、サーバーフェッチを経ずにノートが生成されるが
            // 添付されてきたNote Objectは偽装されている可能性があるため、常にuriを指定してサーバーフェッチを行う。
            const createFrom = options.sentFrom?.origin === new URL(uri).origin ? value : uri;
            return await this.createNote(createFrom, undefined, options.resolver, true);
        } finally{
            unlock();
        }
    }
    async extractEmojis(tags, host) {
        // eslint-disable-next-line no-param-reassign
        host = this.utilityService.toPuny(host);
        const eomjiTags = toArray(tags).filter(isEmoji);
        const existingEmojis = await this.emojisRepository.findBy({
            host,
            name: In(eomjiTags.map((tag)=>tag.name.replaceAll(':', '')))
        });
        return await Promise.all(eomjiTags.map(async (tag)=>{
            const name = tag.name.replaceAll(':', '');
            tag.icon = toSingle(tag.icon);
            const exists = existingEmojis.find((x)=>x.name === name);
            if (exists) {
                if (exists.updatedAt == null || tag.id != null && exists.uri == null || new Date(tag.updated) > exists.updatedAt || tag.icon.url !== exists.originalUrl) {
                    await this.emojisRepository.update({
                        host,
                        name
                    }, {
                        uri: tag.id,
                        originalUrl: tag.icon.url,
                        publicUrl: tag.icon.url,
                        updatedAt: new Date(),
                        // _misskey_license が存在しなければ `null`
                        license: tag._misskey_license?.freeText ?? null
                    });
                    const emoji = await this.emojisRepository.findOneBy({
                        host,
                        name
                    });
                    if (emoji == null) throw new Error('emoji update failed');
                    return emoji;
                }
                return exists;
            }
            this.logger.info(`register emoji host=${host}, name=${name}`);
            return await this.emojisRepository.insertOne({
                id: this.idService.gen(),
                host,
                name,
                uri: tag.id,
                originalUrl: tag.icon.url,
                publicUrl: tag.icon.url,
                updatedAt: new Date(),
                aliases: [],
                // _misskey_license が存在しなければ `null`
                license: tag._misskey_license?.freeText ?? null
            });
        }));
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof IObject === "undefined" ? Object : IObject,
        String,
        typeof MiRemoteUser === "undefined" ? Object : MiRemoteUser
    ]),
    _ts_metadata("design:returntype", Object)
], ApNoteService.prototype, "validateNote", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], ApNoteService.prototype, "fetchNote", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        typeof MiRemoteUser === "undefined" ? Object : MiRemoteUser,
        typeof Resolver === "undefined" ? Object : Resolver,
        void 0
    ]),
    _ts_metadata("design:returntype", Promise)
], ApNoteService.prototype, "createNote", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], ApNoteService.prototype, "resolveNote", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        String
    ]),
    _ts_metadata("design:returntype", Promise)
], ApNoteService.prototype, "extractEmojis", null);
ApNoteService = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.config)),
    _ts_param(1, Inject(DI.meta)),
    _ts_param(2, Inject(DI.redis)),
    _ts_param(3, Inject(DI.pollsRepository)),
    _ts_param(4, Inject(DI.emojisRepository)),
    _ts_param(8, Inject(forwardRef(()=>ApPersonService))),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof Config === "undefined" ? Object : Config,
        typeof MiMeta === "undefined" ? Object : MiMeta,
        typeof Redis === "undefined" || typeof Redis.Redis === "undefined" ? Object : Redis.Redis,
        typeof PollsRepository === "undefined" ? Object : PollsRepository,
        typeof EmojisRepository === "undefined" ? Object : EmojisRepository,
        typeof IdService === "undefined" ? Object : IdService,
        typeof ApMfmService === "undefined" ? Object : ApMfmService,
        typeof ApResolverService === "undefined" ? Object : ApResolverService,
        typeof ApPersonService === "undefined" ? Object : ApPersonService,
        typeof UtilityService === "undefined" ? Object : UtilityService,
        typeof ApAudienceService === "undefined" ? Object : ApAudienceService,
        typeof ApMentionService === "undefined" ? Object : ApMentionService,
        typeof ApImageService === "undefined" ? Object : ApImageService,
        typeof ApQuestionService === "undefined" ? Object : ApQuestionService,
        typeof PollService === "undefined" ? Object : PollService,
        typeof NoteCreateService === "undefined" ? Object : NoteCreateService,
        typeof ApDbResolverService === "undefined" ? Object : ApDbResolverService,
        typeof ApLoggerService === "undefined" ? Object : ApLoggerService
    ])
], ApNoteService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9jb3JlL2FjdGl2aXR5cHViL21vZGVscy9BcE5vdGVTZXJ2aWNlLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBmb3J3YXJkUmVmLCBJbmplY3QsIEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgeyBJbiB9IGZyb20gJ3R5cGVvcm0nO1xuaW1wb3J0ICogYXMgUmVkaXMgZnJvbSAnaW9yZWRpcyc7XG5pbXBvcnQgeyBESSB9IGZyb20gJ0AvZGktc3ltYm9scy5qcyc7XG5pbXBvcnQgdHlwZSB7IFBvbGxzUmVwb3NpdG9yeSwgRW1vamlzUmVwb3NpdG9yeSwgTWlNZXRhIH0gZnJvbSAnQC9tb2RlbHMvXy5qcyc7XG5pbXBvcnQgdHlwZSB7IENvbmZpZyB9IGZyb20gJ0AvY29uZmlnLmpzJztcbmltcG9ydCB0eXBlIHsgTWlSZW1vdGVVc2VyIH0gZnJvbSAnQC9tb2RlbHMvVXNlci5qcyc7XG5pbXBvcnQgdHlwZSB7IE1pTm90ZSB9IGZyb20gJ0AvbW9kZWxzL05vdGUuanMnO1xuaW1wb3J0IHsgYWNxdWlyZUFwT2JqZWN0TG9jayB9IGZyb20gJ0AvbWlzYy9kaXN0cmlidXRlZC1sb2NrLmpzJztcbmltcG9ydCB7IHRvQXJyYXksIHRvU2luZ2xlLCB1bmlxdWUgfSBmcm9tICdAL21pc2MvcHJlbHVkZS9hcnJheS5qcyc7XG5pbXBvcnQgdHlwZSB7IE1pRW1vamkgfSBmcm9tICdAL21vZGVscy9FbW9qaS5qcyc7XG5pbXBvcnQgdHlwZSB7IE1pRHJpdmVGaWxlIH0gZnJvbSAnQC9tb2RlbHMvRHJpdmVGaWxlLmpzJztcbmltcG9ydCB7IE5vdGVDcmVhdGVTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL05vdGVDcmVhdGVTZXJ2aWNlLmpzJztcbmltcG9ydCB0eXBlIExvZ2dlciBmcm9tICdAL2xvZ2dlci5qcyc7XG5pbXBvcnQgeyBJZFNlcnZpY2UgfSBmcm9tICdAL2NvcmUvSWRTZXJ2aWNlLmpzJztcbmltcG9ydCB7IFBvbGxTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL1BvbGxTZXJ2aWNlLmpzJztcbmltcG9ydCB7IFN0YXR1c0Vycm9yIH0gZnJvbSAnQC9taXNjL3N0YXR1cy1lcnJvci5qcyc7XG5pbXBvcnQgeyBVdGlsaXR5U2VydmljZSB9IGZyb20gJ0AvY29yZS9VdGlsaXR5U2VydmljZS5qcyc7XG5pbXBvcnQgeyBiaW5kVGhpcyB9IGZyb20gJ0AvZGVjb3JhdG9ycy5qcyc7XG5pbXBvcnQgeyBjaGVja0h0dHBzIH0gZnJvbSAnQC9taXNjL2NoZWNrLWh0dHBzLmpzJztcbmltcG9ydCB7IElkZW50aWZpYWJsZUVycm9yIH0gZnJvbSAnQC9taXNjL2lkZW50aWZpYWJsZS1lcnJvci5qcyc7XG5pbXBvcnQgeyBnZXRPbmVBcElkLCBnZXRBcElkLCBnZXRPbmVBcEhyZWZOdWxsYWJsZSwgdmFsaWRQb3N0LCBpc0Vtb2ppLCBnZXRBcFR5cGUgfSBmcm9tICcuLi90eXBlLmpzJztcbmltcG9ydCB7IEFwTG9nZ2VyU2VydmljZSB9IGZyb20gJy4uL0FwTG9nZ2VyU2VydmljZS5qcyc7XG5pbXBvcnQgeyBBcE1mbVNlcnZpY2UgfSBmcm9tICcuLi9BcE1mbVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgQXBEYlJlc29sdmVyU2VydmljZSB9IGZyb20gJy4uL0FwRGJSZXNvbHZlclNlcnZpY2UuanMnO1xuaW1wb3J0IHsgQXBSZXNvbHZlclNlcnZpY2UgfSBmcm9tICcuLi9BcFJlc29sdmVyU2VydmljZS5qcyc7XG5pbXBvcnQgeyBBcEF1ZGllbmNlU2VydmljZSB9IGZyb20gJy4uL0FwQXVkaWVuY2VTZXJ2aWNlLmpzJztcbmltcG9ydCB7IEFwUGVyc29uU2VydmljZSB9IGZyb20gJy4vQXBQZXJzb25TZXJ2aWNlLmpzJztcbmltcG9ydCB7IGV4dHJhY3RBcEhhc2h0YWdzIH0gZnJvbSAnLi90YWcuanMnO1xuaW1wb3J0IHsgQXBNZW50aW9uU2VydmljZSB9IGZyb20gJy4vQXBNZW50aW9uU2VydmljZS5qcyc7XG5pbXBvcnQgeyBBcFF1ZXN0aW9uU2VydmljZSB9IGZyb20gJy4vQXBRdWVzdGlvblNlcnZpY2UuanMnO1xuaW1wb3J0IHsgQXBJbWFnZVNlcnZpY2UgfSBmcm9tICcuL0FwSW1hZ2VTZXJ2aWNlLmpzJztcbmltcG9ydCB0eXBlIHsgUmVzb2x2ZXIgfSBmcm9tICcuLi9BcFJlc29sdmVyU2VydmljZS5qcyc7XG5pbXBvcnQgdHlwZSB7IElPYmplY3QsIElQb3N0IH0gZnJvbSAnLi4vdHlwZS5qcyc7XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBjbGFzcyBBcE5vdGVTZXJ2aWNlIHtcblx0cHJpdmF0ZSBsb2dnZXI6IExvZ2dlcjtcblxuXHRjb25zdHJ1Y3Rvcihcblx0XHRASW5qZWN0KERJLmNvbmZpZylcblx0XHRwcml2YXRlIGNvbmZpZzogQ29uZmlnLFxuXG5cdFx0QEluamVjdChESS5tZXRhKVxuXHRcdHByaXZhdGUgbWV0YTogTWlNZXRhLFxuXG5cdFx0QEluamVjdChESS5yZWRpcylcblx0XHRwcml2YXRlIHJlZGlzQ2xpZW50OiBSZWRpcy5SZWRpcyxcblxuXHRcdEBJbmplY3QoREkucG9sbHNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgcG9sbHNSZXBvc2l0b3J5OiBQb2xsc1JlcG9zaXRvcnksXG5cblx0XHRASW5qZWN0KERJLmVtb2ppc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSBlbW9qaXNSZXBvc2l0b3J5OiBFbW9qaXNSZXBvc2l0b3J5LFxuXG5cdFx0cHJpdmF0ZSBpZFNlcnZpY2U6IElkU2VydmljZSxcblx0XHRwcml2YXRlIGFwTWZtU2VydmljZTogQXBNZm1TZXJ2aWNlLFxuXHRcdHByaXZhdGUgYXBSZXNvbHZlclNlcnZpY2U6IEFwUmVzb2x2ZXJTZXJ2aWNlLFxuXG5cdFx0Ly8g5b6q55Kw5Y+C54Wn44Gu44Gf44KBIC8gZm9yIGNpcmN1bGFyIGRlcGVuZGVuY3lcblx0XHRASW5qZWN0KGZvcndhcmRSZWYoKCkgPT4gQXBQZXJzb25TZXJ2aWNlKSlcblx0XHRwcml2YXRlIGFwUGVyc29uU2VydmljZTogQXBQZXJzb25TZXJ2aWNlLFxuXG5cdFx0cHJpdmF0ZSB1dGlsaXR5U2VydmljZTogVXRpbGl0eVNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBhcEF1ZGllbmNlU2VydmljZTogQXBBdWRpZW5jZVNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBhcE1lbnRpb25TZXJ2aWNlOiBBcE1lbnRpb25TZXJ2aWNlLFxuXHRcdHByaXZhdGUgYXBJbWFnZVNlcnZpY2U6IEFwSW1hZ2VTZXJ2aWNlLFxuXHRcdHByaXZhdGUgYXBRdWVzdGlvblNlcnZpY2U6IEFwUXVlc3Rpb25TZXJ2aWNlLFxuXHRcdHByaXZhdGUgcG9sbFNlcnZpY2U6IFBvbGxTZXJ2aWNlLFxuXHRcdHByaXZhdGUgbm90ZUNyZWF0ZVNlcnZpY2U6IE5vdGVDcmVhdGVTZXJ2aWNlLFxuXHRcdHByaXZhdGUgYXBEYlJlc29sdmVyU2VydmljZTogQXBEYlJlc29sdmVyU2VydmljZSxcblx0XHRwcml2YXRlIGFwTG9nZ2VyU2VydmljZTogQXBMb2dnZXJTZXJ2aWNlLFxuXHQpIHtcblx0XHR0aGlzLmxvZ2dlciA9IHRoaXMuYXBMb2dnZXJTZXJ2aWNlLmxvZ2dlcjtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgdmFsaWRhdGVOb3RlKG9iamVjdDogSU9iamVjdCwgdXJpOiBzdHJpbmcsIGFjdG9yPzogTWlSZW1vdGVVc2VyKTogRXJyb3IgfCBudWxsIHtcblx0XHRjb25zdCBleHBlY3RIb3N0ID0gdGhpcy51dGlsaXR5U2VydmljZS5leHRyYWN0RGJIb3N0KHVyaSk7XG5cdFx0Y29uc3QgYXBUeXBlID0gZ2V0QXBUeXBlKG9iamVjdCk7XG5cblx0XHRpZiAoYXBUeXBlID09IG51bGwgfHwgIXZhbGlkUG9zdC5pbmNsdWRlcyhhcFR5cGUpKSB7XG5cdFx0XHRyZXR1cm4gbmV3IElkZW50aWZpYWJsZUVycm9yKCdkNDUwYjhhOS00OGU0LTRkYWItYWUzNi1mNGRiNzYzZmRhN2MnLCBgaW52YWxpZCBOb3RlOiBpbnZhbGlkIG9iamVjdCB0eXBlICR7YXBUeXBlID8/ICd1bmRlZmluZWQnfWApO1xuXHRcdH1cblxuXHRcdGlmIChvYmplY3QuaWQgJiYgdGhpcy51dGlsaXR5U2VydmljZS5leHRyYWN0RGJIb3N0KG9iamVjdC5pZCkgIT09IGV4cGVjdEhvc3QpIHtcblx0XHRcdHJldHVybiBuZXcgSWRlbnRpZmlhYmxlRXJyb3IoJ2Q0NTBiOGE5LTQ4ZTQtNGRhYi1hZTM2LWY0ZGI3NjNmZGE3YycsIGBpbnZhbGlkIE5vdGU6IGlkIGhhcyBkaWZmZXJlbnQgaG9zdC4gZXhwZWN0ZWQ6ICR7ZXhwZWN0SG9zdH0sIGFjdHVhbDogJHt0aGlzLnV0aWxpdHlTZXJ2aWNlLmV4dHJhY3REYkhvc3Qob2JqZWN0LmlkKX1gKTtcblx0XHR9XG5cblx0XHRjb25zdCBhY3R1YWxIb3N0ID0gb2JqZWN0LmF0dHJpYnV0ZWRUbyAmJiB0aGlzLnV0aWxpdHlTZXJ2aWNlLmV4dHJhY3REYkhvc3QoZ2V0T25lQXBJZChvYmplY3QuYXR0cmlidXRlZFRvKSk7XG5cdFx0aWYgKG9iamVjdC5hdHRyaWJ1dGVkVG8gJiYgYWN0dWFsSG9zdCAhPT0gZXhwZWN0SG9zdCkge1xuXHRcdFx0cmV0dXJuIG5ldyBJZGVudGlmaWFibGVFcnJvcignZDQ1MGI4YTktNDhlNC00ZGFiLWFlMzYtZjRkYjc2M2ZkYTdjJywgYGludmFsaWQgTm90ZTogYXR0cmlidXRlZFRvIGhhcyBkaWZmZXJlbnQgaG9zdC4gZXhwZWN0ZWQ6ICR7ZXhwZWN0SG9zdH0sIGFjdHVhbDogJHthY3R1YWxIb3N0fWApO1xuXHRcdH1cblxuXHRcdGlmIChvYmplY3QucHVibGlzaGVkICYmICF0aGlzLmlkU2VydmljZS5pc1NhZmVUKG5ldyBEYXRlKG9iamVjdC5wdWJsaXNoZWQpLnZhbHVlT2YoKSkpIHtcblx0XHRcdHJldHVybiBuZXcgSWRlbnRpZmlhYmxlRXJyb3IoJ2Q0NTBiOGE5LTQ4ZTQtNGRhYi1hZTM2LWY0ZGI3NjNmZGE3YycsICdpbnZhbGlkIE5vdGU6IHB1Ymxpc2hlZCB0aW1lc3RhbXAgaXMgbWFsZm9ybWVkJyk7XG5cdFx0fVxuXG5cdFx0aWYgKGFjdG9yKSB7XG5cdFx0XHRjb25zdCBhdHRyaWJ1dGlvbiA9IChvYmplY3QuYXR0cmlidXRlZFRvKSA/IGdldE9uZUFwSWQob2JqZWN0LmF0dHJpYnV0ZWRUbykgOiBhY3Rvci51cmk7XG5cblx0XHRcdGlmIChhdHRyaWJ1dGlvbiAhPT0gYWN0b3IudXJpKSB7XG5cdFx0XHRcdHJldHVybiBuZXcgSWRlbnRpZmlhYmxlRXJyb3IoJ2Q0NTBiOGE5LTQ4ZTQtNGRhYi1hZTM2LWY0ZGI3NjNmZGE3YycsIGBpbnZhbGlkIE5vdGU6IGF0dHJpYnV0aW9uIGRvZXMgbm90IG1hdGNoIHRoZSBhY3RvciB0aGF0IHNlbmQgaXQuIGF0dHJpYnV0aW9uOiAke2F0dHJpYnV0aW9ufSwgYWN0b3I6ICR7YWN0b3IudXJpfWApO1xuXHRcdFx0fVxuXHRcdH1cblxuXHRcdHJldHVybiBudWxsO1xuXHR9XG5cblx0LyoqXG5cdCAqIE5vdGXjgpLjg5Xjgqfjg4Pjg4HjgZfjgb7jgZnjgIJcblx0ICpcblx0ICogTWlzc2tleeOBq+WvvuixoeOBrk5vdGXjgYznmbvpjLLjgZXjgozjgabjgYTjgozjgbDjgZ3jgozjgpLov5TjgZfjgb7jgZnjgIJcblx0ICovXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgZmV0Y2hOb3RlKG9iamVjdDogc3RyaW5nIHwgSU9iamVjdCk6IFByb21pc2U8TWlOb3RlIHwgbnVsbD4ge1xuXHRcdHJldHVybiBhd2FpdCB0aGlzLmFwRGJSZXNvbHZlclNlcnZpY2UuZ2V0Tm90ZUZyb21BcElkKG9iamVjdCk7XG5cdH1cblxuXHQvKipcblx0ICogTm90ZeOCkuS9nOaIkOOBl+OBvuOBmeOAglxuXHQgKi9cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyBjcmVhdGVOb3RlKHZhbHVlOiBzdHJpbmcgfCBJT2JqZWN0LCBhY3Rvcj86IE1pUmVtb3RlVXNlciwgcmVzb2x2ZXI/OiBSZXNvbHZlciwgc2lsZW50ID0gZmFsc2UpOiBQcm9taXNlPE1pTm90ZSB8IG51bGw+IHtcblx0XHQvLyBlc2xpbnQtZGlzYWJsZS1uZXh0LWxpbmUgbm8tcGFyYW0tcmVhc3NpZ25cblx0XHRpZiAocmVzb2x2ZXIgPT0gbnVsbCkgcmVzb2x2ZXIgPSBhd2FpdCB0aGlzLmFwUmVzb2x2ZXJTZXJ2aWNlLmNyZWF0ZVJlc29sdmVyKCk7XG5cblx0XHRjb25zdCBvYmplY3QgPSBhd2FpdCByZXNvbHZlci5yZXNvbHZlKHZhbHVlKTtcblxuXHRcdGNvbnN0IGVudHJ5VXJpID0gZ2V0QXBJZCh2YWx1ZSk7XG5cdFx0Y29uc3QgZXJyID0gdGhpcy52YWxpZGF0ZU5vdGUob2JqZWN0LCBlbnRyeVVyaSwgYWN0b3IpO1xuXHRcdGlmIChlcnIpIHtcblx0XHRcdHRoaXMubG9nZ2VyLmVycm9yKGVyci5tZXNzYWdlLCB7XG5cdFx0XHRcdHJlc29sdmVyOiB7IGhpc3Rvcnk6IHJlc29sdmVyLmdldEhpc3RvcnkoKSB9LFxuXHRcdFx0XHR2YWx1ZSxcblx0XHRcdFx0b2JqZWN0LFxuXHRcdFx0fSk7XG5cdFx0XHR0aHJvdyBlcnI7XG5cdFx0fVxuXG5cdFx0Y29uc3Qgbm90ZSA9IG9iamVjdCBhcyBJUG9zdDtcblxuXHRcdHRoaXMubG9nZ2VyLmRlYnVnKGBOb3RlIGZldGNoZWQ6ICR7SlNPTi5zdHJpbmdpZnkobm90ZSwgbnVsbCwgMil9YCk7XG5cblx0XHRpZiAobm90ZS5pZCA9PSBudWxsKSB7XG5cdFx0XHR0aHJvdyBuZXcgRXJyb3IoJ1JlZnVzaW5nIHRvIGNyZWF0ZSBub3RlIHdpdGhvdXQgaWQnKTtcblx0XHR9XG5cblx0XHRpZiAoIWNoZWNrSHR0cHMobm90ZS5pZCkpIHtcblx0XHRcdHRocm93IG5ldyBFcnJvcigndW5leHBlY3RlZCBzY2hlbWEgb2Ygbm90ZS5pZDogJyArIG5vdGUuaWQpO1xuXHRcdH1cblxuXHRcdGNvbnN0IHVybCA9IGdldE9uZUFwSHJlZk51bGxhYmxlKG5vdGUudXJsKTtcblxuXHRcdGlmICh1cmwgJiYgIWNoZWNrSHR0cHModXJsKSkge1xuXHRcdFx0dGhyb3cgbmV3IEVycm9yKCd1bmV4cGVjdGVkIHNjaGVtYSBvZiBub3RlIHVybDogJyArIHVybCk7XG5cdFx0fVxuXG5cdFx0dGhpcy5sb2dnZXIuaW5mbyhgQ3JlYXRpbmcgdGhlIE5vdGU6ICR7bm90ZS5pZH1gKTtcblxuXHRcdC8vIOaKleeov+iAheOCkuODleOCp+ODg+ODgVxuXHRcdGlmIChub3RlLmF0dHJpYnV0ZWRUbyA9PSBudWxsKSB7XG5cdFx0XHR0aHJvdyBuZXcgRXJyb3IoJ2ludmFsaWQgbm90ZS5hdHRyaWJ1dGVkVG86ICcgKyBub3RlLmF0dHJpYnV0ZWRUbyk7XG5cdFx0fVxuXG5cdFx0Y29uc3QgdXJpID0gZ2V0T25lQXBJZChub3RlLmF0dHJpYnV0ZWRUbyk7XG5cblx0XHQvLyDjg63jg7zjgqvjg6vjgafmipXnqL/ogIXjgpLmpJzntKLjgZfjgIHjgoLjgZflh43ntZDjgZXjgozjgabjgYTjgZ/jgonjgrnjgq3jg4Pjg5dcblx0XHQvLyBlc2xpbnQtZGlzYWJsZS1uZXh0LWxpbmUgbm8tcGFyYW0tcmVhc3NpZ25cblx0XHRhY3RvciA/Pz0gYXdhaXQgdGhpcy5hcFBlcnNvblNlcnZpY2UuZmV0Y2hQZXJzb24odXJpKSBhcyBNaVJlbW90ZVVzZXIgfCB1bmRlZmluZWQ7XG5cdFx0aWYgKGFjdG9yICYmIGFjdG9yLmlzU3VzcGVuZGVkKSB7XG5cdFx0XHR0aHJvdyBuZXcgSWRlbnRpZmlhYmxlRXJyb3IoJzg1YWI5YmQ3LTNhNDEtNDUzMC05NTlkLWYwNzA3MzkwMDEwOScsICdhY3RvciBoYXMgYmVlbiBzdXNwZW5kZWQnKTtcblx0XHR9XG5cblx0XHRjb25zdCBhcE1lbnRpb25zID0gYXdhaXQgdGhpcy5hcE1lbnRpb25TZXJ2aWNlLmV4dHJhY3RBcE1lbnRpb25zKG5vdGUudGFnLCByZXNvbHZlcik7XG5cdFx0Y29uc3QgYXBIYXNodGFncyA9IGV4dHJhY3RBcEhhc2h0YWdzKG5vdGUudGFnKTtcblxuXHRcdGNvbnN0IGN3ID0gbm90ZS5zdW1tYXJ5ID09PSAnJyA/IG51bGwgOiBub3RlLnN1bW1hcnk7XG5cblx0XHQvLyDjg4bjgq3jgrnjg4jjga7jg5Hjg7zjgrlcblx0XHRsZXQgdGV4dDogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG5cdFx0aWYgKG5vdGUuc291cmNlPy5tZWRpYVR5cGUgPT09ICd0ZXh0L3gubWlzc2tleW1hcmtkb3duJyAmJiB0eXBlb2Ygbm90ZS5zb3VyY2UuY29udGVudCA9PT0gJ3N0cmluZycpIHtcblx0XHRcdHRleHQgPSBub3RlLnNvdXJjZS5jb250ZW50O1xuXHRcdH0gZWxzZSBpZiAodHlwZW9mIG5vdGUuX21pc3NrZXlfY29udGVudCAhPT0gJ3VuZGVmaW5lZCcpIHtcblx0XHRcdHRleHQgPSBub3RlLl9taXNza2V5X2NvbnRlbnQ7XG5cdFx0fSBlbHNlIGlmICh0eXBlb2Ygbm90ZS5jb250ZW50ID09PSAnc3RyaW5nJykge1xuXHRcdFx0dGV4dCA9IHRoaXMuYXBNZm1TZXJ2aWNlLmh0bWxUb01mbShub3RlLmNvbnRlbnQsIG5vdGUudGFnKTtcblx0XHR9XG5cblx0XHRjb25zdCBwb2xsID0gYXdhaXQgdGhpcy5hcFF1ZXN0aW9uU2VydmljZS5leHRyYWN0UG9sbEZyb21RdWVzdGlvbihub3RlLCByZXNvbHZlcikuY2F0Y2goKCkgPT4gdW5kZWZpbmVkKTtcblxuXHRcdC8vI3JlZ2lvbiBDb250ZW50cyBDaGVja1xuXHRcdC8vIOa3u+S7mOODleOCoeOCpOODq+OBqOODpuODvOOCtuODvOOCkuOBk+OBruOCteODvOODkOODvOOBp+eZu+mMsuOBmeOCi+WJjeOBq+WGheWuueOCkuODgeOCp+ODg+OCr+OBmeOCi1xuXHRcdC8qKlxuXHRcdCAqIOemgeatouODr+ODvOODieODgeOCp+ODg+OCr1xuXHRcdCAqL1xuXHRcdGNvbnN0IGhhc1Byb2hpYml0ZWRXb3JkcyA9IHRoaXMubm90ZUNyZWF0ZVNlcnZpY2UuY2hlY2tQcm9oaWJpdGVkV29yZHNDb250YWluKHsgY3csIHRleHQsIHBvbGxDaG9pY2VzOiBwb2xsPy5jaG9pY2VzIH0pO1xuXHRcdGlmIChoYXNQcm9oaWJpdGVkV29yZHMpIHtcblx0XHRcdHRocm93IG5ldyBJZGVudGlmaWFibGVFcnJvcignNjg5ZWUzM2YtZjk3Yy00NzlhLWFjNDktMWI5ZjgxNDBhZjk5JywgJ05vdGUgY29udGFpbnMgcHJvaGliaXRlZCB3b3JkcycpO1xuXHRcdH1cblx0XHQvLyNlbmRyZWdpb25cblxuXHRcdC8vIGVzbGludC1kaXNhYmxlLW5leHQtbGluZSBuby1wYXJhbS1yZWFzc2lnblxuXHRcdGFjdG9yID8/PSBhd2FpdCB0aGlzLmFwUGVyc29uU2VydmljZS5yZXNvbHZlUGVyc29uKHVyaSwgcmVzb2x2ZXIpIGFzIE1pUmVtb3RlVXNlcjtcblxuXHRcdC8vIOino+axuuOBl+OBn+aKleeov+iAheOBjOWHjee1kOOBleOCjOOBpuOBhOOBn+OCieOCueOCreODg+ODl1xuXHRcdGlmIChhY3Rvci5pc1N1c3BlbmRlZCkge1xuXHRcdFx0dGhyb3cgbmV3IElkZW50aWZpYWJsZUVycm9yKCc4NWFiOWJkNy0zYTQxLTQ1MzAtOTU5ZC1mMDcwNzM5MDAxMDknLCAnYWN0b3IgaGFzIGJlZW4gc3VzcGVuZGVkJyk7XG5cdFx0fVxuXG5cdFx0Y29uc3Qgbm90ZUF1ZGllbmNlID0gYXdhaXQgdGhpcy5hcEF1ZGllbmNlU2VydmljZS5wYXJzZUF1ZGllbmNlKGFjdG9yLCBub3RlLnRvLCBub3RlLmNjLCByZXNvbHZlcik7XG5cdFx0bGV0IHZpc2liaWxpdHkgPSBub3RlQXVkaWVuY2UudmlzaWJpbGl0eTtcblx0XHRjb25zdCB2aXNpYmxlVXNlcnMgPSBub3RlQXVkaWVuY2UudmlzaWJsZVVzZXJzO1xuXG5cdFx0Ly8gQXVkaWVuY2UgKHRvLCBjYykg44GM5oyH5a6a44GV44KM44Gm44Gq44GL44Gj44Gf5aC05ZCIXG5cdFx0aWYgKHZpc2liaWxpdHkgPT09ICdzcGVjaWZpZWQnICYmIHZpc2libGVVc2Vycy5sZW5ndGggPT09IDApIHtcblx0XHRcdGlmICh0eXBlb2YgdmFsdWUgPT09ICdzdHJpbmcnKSB7XHQvLyDlhaXlipvjgYxzdHJpbmfjgarjgonjgbByZXNvbHZlcuOBp0dFVOOBjOeZuueUn+OBl+OBpuOBhOOCi1xuXHRcdFx0XHQvLyDjgZPjgaHjgonjgYvjgonljL/lkI1HRVTlh7rmnaXjgZ/jgoLjga7jgarjgonjgbBwdWJsaWNcblx0XHRcdFx0dmlzaWJpbGl0eSA9ICdwdWJsaWMnO1xuXHRcdFx0fVxuXHRcdH1cblxuXHRcdC8vIOa3u+S7mOODleOCoeOCpOODq1xuXHRcdGNvbnN0IGZpbGVzOiBNaURyaXZlRmlsZVtdID0gW107XG5cblx0XHRmb3IgKGNvbnN0IGF0dGFjaCBvZiB0b0FycmF5KG5vdGUuYXR0YWNobWVudCkpIHtcblx0XHRcdGF0dGFjaC5zZW5zaXRpdmUgPz89IG5vdGUuc2Vuc2l0aXZlO1xuXHRcdFx0Y29uc3QgZmlsZSA9IGF3YWl0IHRoaXMuYXBJbWFnZVNlcnZpY2UucmVzb2x2ZUltYWdlKGFjdG9yLCBhdHRhY2gpO1xuXHRcdFx0aWYgKGZpbGUpIGZpbGVzLnB1c2goZmlsZSk7XG5cdFx0fVxuXG5cdFx0Ly8g44Oq44OX44Op44KkXG5cdFx0Y29uc3QgcmVwbHk6IE1pTm90ZSB8IG51bGwgPSBub3RlLmluUmVwbHlUb1xuXHRcdFx0PyBhd2FpdCB0aGlzLnJlc29sdmVOb3RlKG5vdGUuaW5SZXBseVRvLCB7IHJlc29sdmVyIH0pXG5cdFx0XHRcdC50aGVuKHggPT4ge1xuXHRcdFx0XHRcdGlmICh4ID09IG51bGwpIHtcblx0XHRcdFx0XHRcdHRoaXMubG9nZ2VyLndhcm4oJ1NwZWNpZmllZCBpblJlcGx5VG8sIGJ1dCBub3QgZm91bmQnKTtcblx0XHRcdFx0XHRcdHRocm93IG5ldyBFcnJvcignaW5SZXBseVRvIG5vdCBmb3VuZCcpO1xuXHRcdFx0XHRcdH1cblxuXHRcdFx0XHRcdHJldHVybiB4O1xuXHRcdFx0XHR9KVxuXHRcdFx0XHQuY2F0Y2goYXN5bmMgZXJyID0+IHtcblx0XHRcdFx0XHR0aGlzLmxvZ2dlci53YXJuKGBFcnJvciBpbiBpblJlcGx5VG8gJHtub3RlLmluUmVwbHlUb30gLSAke2Vyci5zdGF0dXNDb2RlID8/IGVycn1gKTtcblx0XHRcdFx0XHR0aHJvdyBlcnI7XG5cdFx0XHRcdH0pXG5cdFx0XHQ6IG51bGw7XG5cblx0XHQvLyDlvJXnlKhcblx0XHRsZXQgcXVvdGU6IE1pTm90ZSB8IHVuZGVmaW5lZCB8IG51bGwgPSBudWxsO1xuXG5cdFx0aWYgKG5vdGUuX21pc3NrZXlfcXVvdGUgPz8gbm90ZS5xdW90ZVVybCkge1xuXHRcdFx0Y29uc3QgdHJ5UmVzb2x2ZU5vdGUgPSBhc3luYyAodXJpOiBzdHJpbmcpOiBQcm9taXNlPFxuXHRcdFx0XHR8IHsgc3RhdHVzOiAnb2snOyByZXM6IE1pTm90ZSB9XG5cdFx0XHRcdHwgeyBzdGF0dXM6ICdwZXJtZXJyb3InIHwgJ3RlbXBlcnJvcicgfVxuXHRcdFx0PiA9PiB7XG5cdFx0XHRcdGlmICghL15odHRwcz86Ly50ZXN0KHVyaSkpIHJldHVybiB7IHN0YXR1czogJ3Blcm1lcnJvcicgfTtcblx0XHRcdFx0dHJ5IHtcblx0XHRcdFx0XHRjb25zdCByZXMgPSBhd2FpdCB0aGlzLnJlc29sdmVOb3RlKHVyaSk7XG5cdFx0XHRcdFx0aWYgKHJlcyA9PSBudWxsKSByZXR1cm4geyBzdGF0dXM6ICdwZXJtZXJyb3InIH07XG5cdFx0XHRcdFx0cmV0dXJuIHsgc3RhdHVzOiAnb2snLCByZXMgfTtcblx0XHRcdFx0fSBjYXRjaCAoZSkge1xuXHRcdFx0XHRcdHJldHVybiB7XG5cdFx0XHRcdFx0XHRzdGF0dXM6IChlIGluc3RhbmNlb2YgU3RhdHVzRXJyb3IgJiYgIWUuaXNSZXRyeWFibGUpID8gJ3Blcm1lcnJvcicgOiAndGVtcGVycm9yJyxcblx0XHRcdFx0XHR9O1xuXHRcdFx0XHR9XG5cdFx0XHR9O1xuXG5cdFx0XHRjb25zdCB1cmlzID0gdW5pcXVlKFtub3RlLl9taXNza2V5X3F1b3RlLCBub3RlLnF1b3RlVXJsXS5maWx0ZXIoeCA9PiB4ICE9IG51bGwpKTtcblx0XHRcdGNvbnN0IHJlc3VsdHMgPSBhd2FpdCBQcm9taXNlLmFsbCh1cmlzLm1hcCh0cnlSZXNvbHZlTm90ZSkpO1xuXG5cdFx0XHRxdW90ZSA9IHJlc3VsdHMuZmlsdGVyKCh4KTogeCBpcyB7IHN0YXR1czogJ29rJywgcmVzOiBNaU5vdGUgfSA9PiB4LnN0YXR1cyA9PT0gJ29rJykubWFwKHggPT4geC5yZXMpLmF0KDApO1xuXHRcdFx0aWYgKCFxdW90ZSkge1xuXHRcdFx0XHRpZiAocmVzdWx0cy5zb21lKHggPT4geC5zdGF0dXMgPT09ICd0ZW1wZXJyb3InKSkge1xuXHRcdFx0XHRcdHRocm93IG5ldyBFcnJvcigncXVvdGUgcmVzb2x2ZSBmYWlsZWQnKTtcblx0XHRcdFx0fVxuXHRcdFx0fVxuXHRcdH1cblxuXHRcdC8vIHZvdGVcblx0XHRpZiAocmVwbHkgJiYgcmVwbHkuaGFzUG9sbCkge1xuXHRcdFx0Y29uc3QgcG9sbCA9IGF3YWl0IHRoaXMucG9sbHNSZXBvc2l0b3J5LmZpbmRPbmVCeU9yRmFpbCh7IG5vdGVJZDogcmVwbHkuaWQgfSk7XG5cblx0XHRcdGNvbnN0IHRyeUNyZWF0ZVZvdGUgPSBhc3luYyAobmFtZTogc3RyaW5nLCBpbmRleDogbnVtYmVyKTogUHJvbWlzZTxudWxsPiA9PiB7XG5cdFx0XHRcdGlmIChwb2xsLmV4cGlyZXNBdCAmJiBEYXRlLm5vdygpID4gbmV3IERhdGUocG9sbC5leHBpcmVzQXQpLmdldFRpbWUoKSkge1xuXHRcdFx0XHRcdHRoaXMubG9nZ2VyLndhcm4oYHZvdGUgdG8gZXhwaXJlZCBwb2xsIGZyb20gQVA6IGFjdG9yPSR7YWN0b3IudXNlcm5hbWV9QCR7YWN0b3IuaG9zdH0sIG5vdGU9JHtub3RlLmlkfSwgY2hvaWNlPSR7bmFtZX1gKTtcblx0XHRcdFx0fSBlbHNlIGlmIChpbmRleCA+PSAwKSB7XG5cdFx0XHRcdFx0dGhpcy5sb2dnZXIuaW5mbyhgdm90ZSBmcm9tIEFQOiBhY3Rvcj0ke2FjdG9yLnVzZXJuYW1lfUAke2FjdG9yLmhvc3R9LCBub3RlPSR7bm90ZS5pZH0sIGNob2ljZT0ke25hbWV9YCk7XG5cdFx0XHRcdFx0YXdhaXQgdGhpcy5wb2xsU2VydmljZS52b3RlKGFjdG9yLCByZXBseSwgaW5kZXgpO1xuXG5cdFx0XHRcdFx0Ly8g44Oq44Oi44O844OI44OV44Kp44Ot44Ov44O844GrVXBkYXRl6YWN5L+hXG5cdFx0XHRcdFx0dGhpcy5wb2xsU2VydmljZS5kZWxpdmVyUXVlc3Rpb25VcGRhdGUocmVwbHkuaWQpO1xuXHRcdFx0XHR9XG5cdFx0XHRcdHJldHVybiBudWxsO1xuXHRcdFx0fTtcblxuXHRcdFx0aWYgKG5vdGUubmFtZSkge1xuXHRcdFx0XHRyZXR1cm4gYXdhaXQgdHJ5Q3JlYXRlVm90ZShub3RlLm5hbWUsIHBvbGwuY2hvaWNlcy5maW5kSW5kZXgoeCA9PiB4ID09PSBub3RlLm5hbWUpKTtcblx0XHRcdH1cblx0XHR9XG5cblx0XHRjb25zdCBlbW9qaXMgPSBhd2FpdCB0aGlzLmV4dHJhY3RFbW9qaXMobm90ZS50YWcgPz8gW10sIGFjdG9yLmhvc3QpLmNhdGNoKGUgPT4ge1xuXHRcdFx0dGhpcy5sb2dnZXIuaW5mbyhgZXh0cmFjdEVtb2ppczogJHtlfWApO1xuXHRcdFx0cmV0dXJuIFtdO1xuXHRcdH0pO1xuXG5cdFx0Y29uc3QgYXBFbW9qaXMgPSBlbW9qaXMubWFwKGVtb2ppID0+IGVtb2ppLm5hbWUpO1xuXG5cdFx0dHJ5IHtcblx0XHRcdHJldHVybiBhd2FpdCB0aGlzLm5vdGVDcmVhdGVTZXJ2aWNlLmNyZWF0ZShhY3Rvciwge1xuXHRcdFx0XHRjcmVhdGVkQXQ6IG5vdGUucHVibGlzaGVkID8gbmV3IERhdGUobm90ZS5wdWJsaXNoZWQpIDogbnVsbCxcblx0XHRcdFx0ZmlsZXMsXG5cdFx0XHRcdHJlcGx5LFxuXHRcdFx0XHRyZW5vdGU6IHF1b3RlLFxuXHRcdFx0XHRuYW1lOiBub3RlLm5hbWUsXG5cdFx0XHRcdGN3LFxuXHRcdFx0XHR0ZXh0LFxuXHRcdFx0XHRsb2NhbE9ubHk6IGZhbHNlLFxuXHRcdFx0XHR2aXNpYmlsaXR5LFxuXHRcdFx0XHR2aXNpYmxlVXNlcnMsXG5cdFx0XHRcdGFwTWVudGlvbnMsXG5cdFx0XHRcdGFwSGFzaHRhZ3MsXG5cdFx0XHRcdGFwRW1vamlzLFxuXHRcdFx0XHRwb2xsLFxuXHRcdFx0XHR1cmk6IG5vdGUuaWQsXG5cdFx0XHRcdHVybDogdXJsLFxuXHRcdFx0fSwgc2lsZW50KTtcblx0XHR9IGNhdGNoIChlcnI6IGFueSkge1xuXHRcdFx0aWYgKGVyci5uYW1lICE9PSAnZHVwbGljYXRlZCcpIHtcblx0XHRcdFx0dGhyb3cgZXJyO1xuXHRcdFx0fVxuXHRcdFx0dGhpcy5sb2dnZXIuaW5mbygnVGhlIG5vdGUgaXMgYWxyZWFkeSBpbnNlcnRlZCB3aGlsZSBjcmVhdGluZyBpdHNlbGYsIHJlYWRpbmcgYWdhaW4nKTtcblx0XHRcdGNvbnN0IGR1cGxpY2F0ZSA9IGF3YWl0IHRoaXMuZmV0Y2hOb3RlKHZhbHVlKTtcblx0XHRcdGlmICghZHVwbGljYXRlKSB7XG5cdFx0XHRcdHRocm93IG5ldyBFcnJvcignVGhlIG5vdGUgY3JlYXRpb24gZmFpbGVkIHdpdGggZHVwbGljYXRpb24gZXJyb3IgZXZlbiB3aGVuIHRoZXJlIGlzIG5vIGR1cGxpY2F0aW9uJyk7XG5cdFx0XHR9XG5cdFx0XHRyZXR1cm4gZHVwbGljYXRlO1xuXHRcdH1cblx0fVxuXG5cdC8qKlxuXHQgKiBOb3Rl44KS6Kej5rG644GX44G+44GZ44CCXG5cdCAqXG5cdCAqIE1pc3NrZXnjgavlr77osaHjga5Ob3Rl44GM55m76Yyy44GV44KM44Gm44GE44KM44Gw44Gd44KM44KS6L+U44GX44CB44Gd44GG44Gn44Gq44GR44KM44GwXG5cdCAqIOODquODouODvOODiOOCteODvOODkOODvOOBi+OCieODleOCp+ODg+ODgeOBl+OBpk1pc3NrZXnjgavnmbvpjLLjgZfjgZ3jgozjgpLov5TjgZfjgb7jgZnjgIJcblx0ICovXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgcmVzb2x2ZU5vdGUodmFsdWU6IHN0cmluZyB8IElPYmplY3QsIG9wdGlvbnM6IHsgc2VudEZyb20/OiBVUkwsIHJlc29sdmVyPzogUmVzb2x2ZXIgfSA9IHt9KTogUHJvbWlzZTxNaU5vdGUgfCBudWxsPiB7XG5cdFx0Y29uc3QgdXJpID0gZ2V0QXBJZCh2YWx1ZSk7XG5cblx0XHRpZiAoIXRoaXMudXRpbGl0eVNlcnZpY2UuaXNGZWRlcmF0aW9uQWxsb3dlZFVyaSh1cmkpKSB7XG5cdFx0XHR0aHJvdyBuZXcgU3RhdHVzRXJyb3IoJ2Jsb2NrZWQgaG9zdCcsIDQ1MSk7XG5cdFx0fVxuXG5cdFx0Y29uc3QgdW5sb2NrID0gYXdhaXQgYWNxdWlyZUFwT2JqZWN0TG9jayh0aGlzLnJlZGlzQ2xpZW50LCB1cmkpO1xuXG5cdFx0dHJ5IHtcblx0XHRcdC8vI3JlZ2lvbiDjgZPjga7jgrXjg7zjg5Djg7zjgavml6LjgavnmbvpjLLjgZXjgozjgabjgYTjgZ/jgonjgZ3jgozjgpLov5TjgZlcblx0XHRcdGNvbnN0IGV4aXN0ID0gYXdhaXQgdGhpcy5mZXRjaE5vdGUodXJpKTtcblx0XHRcdGlmIChleGlzdCkgcmV0dXJuIGV4aXN0O1xuXHRcdFx0Ly8jZW5kcmVnaW9uXG5cblx0XHRcdGlmICh0aGlzLnV0aWxpdHlTZXJ2aWNlLmlzVXJpTG9jYWwodXJpKSkge1xuXHRcdFx0XHR0aHJvdyBuZXcgU3RhdHVzRXJyb3IoJ2Nhbm5vdCByZXNvbHZlIGxvY2FsIG5vdGUnLCA0MDAsICdjYW5ub3QgcmVzb2x2ZSBsb2NhbCBub3RlJyk7XG5cdFx0XHR9XG5cblx0XHRcdC8vIOODquODouODvOODiOOCteODvOODkOODvOOBi+OCieODleOCp+ODg+ODgeOBl+OBpuOBjeOBpueZu+mMslxuXHRcdFx0Ly8g44GT44GT44GndXJp44Gu5Luj44KP44KK44Gr5re75LuY44GV44KM44Gm44GN44GfTm90ZSBPYmplY3TjgYzmjIflrprjgZXjgozjgabjgYTjgovjgajjgIHjgrXjg7zjg5Djg7zjg5Xjgqfjg4Pjg4HjgpLntYzjgZrjgavjg47jg7zjg4jjgYznlJ/miJDjgZXjgozjgovjgYxcblx0XHRcdC8vIOa3u+S7mOOBleOCjOOBpuOBjeOBn05vdGUgT2JqZWN044Gv5YG96KOF44GV44KM44Gm44GE44KL5Y+v6IO95oCn44GM44GC44KL44Gf44KB44CB5bi444GrdXJp44KS5oyH5a6a44GX44Gm44K144O844OQ44O844OV44Kn44OD44OB44KS6KGM44GG44CCXG5cdFx0XHRjb25zdCBjcmVhdGVGcm9tID0gb3B0aW9ucy5zZW50RnJvbT8ub3JpZ2luID09PSBuZXcgVVJMKHVyaSkub3JpZ2luID8gdmFsdWUgOiB1cmk7XG5cdFx0XHRyZXR1cm4gYXdhaXQgdGhpcy5jcmVhdGVOb3RlKGNyZWF0ZUZyb20sIHVuZGVmaW5lZCwgb3B0aW9ucy5yZXNvbHZlciwgdHJ1ZSk7XG5cdFx0fSBmaW5hbGx5IHtcblx0XHRcdHVubG9jaygpO1xuXHRcdH1cblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgZXh0cmFjdEVtb2ppcyh0YWdzOiBJT2JqZWN0IHwgSU9iamVjdFtdLCBob3N0OiBzdHJpbmcpOiBQcm9taXNlPE1pRW1vamlbXT4ge1xuXHRcdC8vIGVzbGludC1kaXNhYmxlLW5leHQtbGluZSBuby1wYXJhbS1yZWFzc2lnblxuXHRcdGhvc3QgPSB0aGlzLnV0aWxpdHlTZXJ2aWNlLnRvUHVueShob3N0KTtcblxuXHRcdGNvbnN0IGVvbWppVGFncyA9IHRvQXJyYXkodGFncykuZmlsdGVyKGlzRW1vamkpO1xuXG5cdFx0Y29uc3QgZXhpc3RpbmdFbW9qaXMgPSBhd2FpdCB0aGlzLmVtb2ppc1JlcG9zaXRvcnkuZmluZEJ5KHtcblx0XHRcdGhvc3QsXG5cdFx0XHRuYW1lOiBJbihlb21qaVRhZ3MubWFwKHRhZyA9PiB0YWcubmFtZS5yZXBsYWNlQWxsKCc6JywgJycpKSksXG5cdFx0fSk7XG5cblx0XHRyZXR1cm4gYXdhaXQgUHJvbWlzZS5hbGwoZW9tamlUYWdzLm1hcChhc3luYyB0YWcgPT4ge1xuXHRcdFx0Y29uc3QgbmFtZSA9IHRhZy5uYW1lLnJlcGxhY2VBbGwoJzonLCAnJyk7XG5cdFx0XHR0YWcuaWNvbiA9IHRvU2luZ2xlKHRhZy5pY29uKTtcblxuXHRcdFx0Y29uc3QgZXhpc3RzID0gZXhpc3RpbmdFbW9qaXMuZmluZCh4ID0+IHgubmFtZSA9PT0gbmFtZSk7XG5cblx0XHRcdGlmIChleGlzdHMpIHtcblx0XHRcdFx0aWYgKChleGlzdHMudXBkYXRlZEF0ID09IG51bGwpXG5cdFx0XHRcdFx0fHwgKHRhZy5pZCAhPSBudWxsICYmIGV4aXN0cy51cmkgPT0gbnVsbClcblx0XHRcdFx0XHR8fCAobmV3IERhdGUodGFnLnVwZGF0ZWQpID4gZXhpc3RzLnVwZGF0ZWRBdClcblx0XHRcdFx0XHR8fCAodGFnLmljb24udXJsICE9PSBleGlzdHMub3JpZ2luYWxVcmwpXG5cdFx0XHRcdCkge1xuXHRcdFx0XHRcdGF3YWl0IHRoaXMuZW1vamlzUmVwb3NpdG9yeS51cGRhdGUoe1xuXHRcdFx0XHRcdFx0aG9zdCxcblx0XHRcdFx0XHRcdG5hbWUsXG5cdFx0XHRcdFx0fSwge1xuXHRcdFx0XHRcdFx0dXJpOiB0YWcuaWQsXG5cdFx0XHRcdFx0XHRvcmlnaW5hbFVybDogdGFnLmljb24udXJsLFxuXHRcdFx0XHRcdFx0cHVibGljVXJsOiB0YWcuaWNvbi51cmwsXG5cdFx0XHRcdFx0XHR1cGRhdGVkQXQ6IG5ldyBEYXRlKCksXG5cdFx0XHRcdFx0XHQvLyBfbWlzc2tleV9saWNlbnNlIOOBjOWtmOWcqOOBl+OBquOBkeOCjOOBsCBgbnVsbGBcblx0XHRcdFx0XHRcdGxpY2Vuc2U6ICh0YWcuX21pc3NrZXlfbGljZW5zZT8uZnJlZVRleHQgPz8gbnVsbClcblx0XHRcdFx0XHR9KTtcblxuXHRcdFx0XHRcdGNvbnN0IGVtb2ppID0gYXdhaXQgdGhpcy5lbW9qaXNSZXBvc2l0b3J5LmZpbmRPbmVCeSh7IGhvc3QsIG5hbWUgfSk7XG5cdFx0XHRcdFx0aWYgKGVtb2ppID09IG51bGwpIHRocm93IG5ldyBFcnJvcignZW1vamkgdXBkYXRlIGZhaWxlZCcpO1xuXHRcdFx0XHRcdHJldHVybiBlbW9qaTtcblx0XHRcdFx0fVxuXG5cdFx0XHRcdHJldHVybiBleGlzdHM7XG5cdFx0XHR9XG5cblx0XHRcdHRoaXMubG9nZ2VyLmluZm8oYHJlZ2lzdGVyIGVtb2ppIGhvc3Q9JHtob3N0fSwgbmFtZT0ke25hbWV9YCk7XG5cblx0XHRcdHJldHVybiBhd2FpdCB0aGlzLmVtb2ppc1JlcG9zaXRvcnkuaW5zZXJ0T25lKHtcblx0XHRcdFx0aWQ6IHRoaXMuaWRTZXJ2aWNlLmdlbigpLFxuXHRcdFx0XHRob3N0LFxuXHRcdFx0XHRuYW1lLFxuXHRcdFx0XHR1cmk6IHRhZy5pZCxcblx0XHRcdFx0b3JpZ2luYWxVcmw6IHRhZy5pY29uLnVybCxcblx0XHRcdFx0cHVibGljVXJsOiB0YWcuaWNvbi51cmwsXG5cdFx0XHRcdHVwZGF0ZWRBdDogbmV3IERhdGUoKSxcblx0XHRcdFx0YWxpYXNlczogW10sXG5cdFx0XHRcdC8vIF9taXNza2V5X2xpY2Vuc2Ug44GM5a2Y5Zyo44GX44Gq44GR44KM44GwIGBudWxsYFxuXHRcdFx0XHRsaWNlbnNlOiAodGFnLl9taXNza2V5X2xpY2Vuc2U/LmZyZWVUZXh0ID8/IG51bGwpXG5cdFx0XHR9KTtcblx0XHR9KSk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJmb3J3YXJkUmVmIiwiSW5qZWN0IiwiSW5qZWN0YWJsZSIsIkluIiwiUmVkaXMiLCJESSIsImFjcXVpcmVBcE9iamVjdExvY2siLCJ0b0FycmF5IiwidG9TaW5nbGUiLCJ1bmlxdWUiLCJOb3RlQ3JlYXRlU2VydmljZSIsIklkU2VydmljZSIsIlBvbGxTZXJ2aWNlIiwiU3RhdHVzRXJyb3IiLCJVdGlsaXR5U2VydmljZSIsImJpbmRUaGlzIiwiY2hlY2tIdHRwcyIsIklkZW50aWZpYWJsZUVycm9yIiwiZ2V0T25lQXBJZCIsImdldEFwSWQiLCJnZXRPbmVBcEhyZWZOdWxsYWJsZSIsInZhbGlkUG9zdCIsImlzRW1vamkiLCJnZXRBcFR5cGUiLCJBcExvZ2dlclNlcnZpY2UiLCJBcE1mbVNlcnZpY2UiLCJBcERiUmVzb2x2ZXJTZXJ2aWNlIiwiQXBSZXNvbHZlclNlcnZpY2UiLCJBcEF1ZGllbmNlU2VydmljZSIsIkFwUGVyc29uU2VydmljZSIsImV4dHJhY3RBcEhhc2h0YWdzIiwiQXBNZW50aW9uU2VydmljZSIsIkFwUXVlc3Rpb25TZXJ2aWNlIiwiQXBJbWFnZVNlcnZpY2UiLCJBcE5vdGVTZXJ2aWNlIiwibG9nZ2VyIiwiY29uZmlnIiwibWV0YSIsInJlZGlzQ2xpZW50IiwicG9sbHNSZXBvc2l0b3J5IiwiZW1vamlzUmVwb3NpdG9yeSIsImlkU2VydmljZSIsImFwTWZtU2VydmljZSIsImFwUmVzb2x2ZXJTZXJ2aWNlIiwiYXBQZXJzb25TZXJ2aWNlIiwidXRpbGl0eVNlcnZpY2UiLCJhcEF1ZGllbmNlU2VydmljZSIsImFwTWVudGlvblNlcnZpY2UiLCJhcEltYWdlU2VydmljZSIsImFwUXVlc3Rpb25TZXJ2aWNlIiwicG9sbFNlcnZpY2UiLCJub3RlQ3JlYXRlU2VydmljZSIsImFwRGJSZXNvbHZlclNlcnZpY2UiLCJhcExvZ2dlclNlcnZpY2UiLCJ2YWxpZGF0ZU5vdGUiLCJvYmplY3QiLCJ1cmkiLCJhY3RvciIsImV4cGVjdEhvc3QiLCJleHRyYWN0RGJIb3N0IiwiYXBUeXBlIiwiaW5jbHVkZXMiLCJpZCIsImFjdHVhbEhvc3QiLCJhdHRyaWJ1dGVkVG8iLCJwdWJsaXNoZWQiLCJpc1NhZmVUIiwiRGF0ZSIsInZhbHVlT2YiLCJhdHRyaWJ1dGlvbiIsImZldGNoTm90ZSIsImdldE5vdGVGcm9tQXBJZCIsImNyZWF0ZU5vdGUiLCJ2YWx1ZSIsInJlc29sdmVyIiwic2lsZW50IiwiY3JlYXRlUmVzb2x2ZXIiLCJyZXNvbHZlIiwiZW50cnlVcmkiLCJlcnIiLCJlcnJvciIsIm1lc3NhZ2UiLCJoaXN0b3J5IiwiZ2V0SGlzdG9yeSIsIm5vdGUiLCJkZWJ1ZyIsIkpTT04iLCJzdHJpbmdpZnkiLCJFcnJvciIsInVybCIsImluZm8iLCJmZXRjaFBlcnNvbiIsImlzU3VzcGVuZGVkIiwiYXBNZW50aW9ucyIsImV4dHJhY3RBcE1lbnRpb25zIiwidGFnIiwiYXBIYXNodGFncyIsImN3Iiwic3VtbWFyeSIsInRleHQiLCJzb3VyY2UiLCJtZWRpYVR5cGUiLCJjb250ZW50IiwiX21pc3NrZXlfY29udGVudCIsImh0bWxUb01mbSIsInBvbGwiLCJleHRyYWN0UG9sbEZyb21RdWVzdGlvbiIsImNhdGNoIiwidW5kZWZpbmVkIiwiaGFzUHJvaGliaXRlZFdvcmRzIiwiY2hlY2tQcm9oaWJpdGVkV29yZHNDb250YWluIiwicG9sbENob2ljZXMiLCJjaG9pY2VzIiwicmVzb2x2ZVBlcnNvbiIsIm5vdGVBdWRpZW5jZSIsInBhcnNlQXVkaWVuY2UiLCJ0byIsImNjIiwidmlzaWJpbGl0eSIsInZpc2libGVVc2VycyIsImxlbmd0aCIsImZpbGVzIiwiYXR0YWNoIiwiYXR0YWNobWVudCIsInNlbnNpdGl2ZSIsImZpbGUiLCJyZXNvbHZlSW1hZ2UiLCJwdXNoIiwicmVwbHkiLCJpblJlcGx5VG8iLCJyZXNvbHZlTm90ZSIsInRoZW4iLCJ4Iiwid2FybiIsInN0YXR1c0NvZGUiLCJxdW90ZSIsIl9taXNza2V5X3F1b3RlIiwicXVvdGVVcmwiLCJ0cnlSZXNvbHZlTm90ZSIsInRlc3QiLCJzdGF0dXMiLCJyZXMiLCJlIiwiaXNSZXRyeWFibGUiLCJ1cmlzIiwiZmlsdGVyIiwicmVzdWx0cyIsIlByb21pc2UiLCJhbGwiLCJtYXAiLCJhdCIsInNvbWUiLCJoYXNQb2xsIiwiZmluZE9uZUJ5T3JGYWlsIiwibm90ZUlkIiwidHJ5Q3JlYXRlVm90ZSIsIm5hbWUiLCJpbmRleCIsImV4cGlyZXNBdCIsIm5vdyIsImdldFRpbWUiLCJ1c2VybmFtZSIsImhvc3QiLCJ2b3RlIiwiZGVsaXZlclF1ZXN0aW9uVXBkYXRlIiwiZmluZEluZGV4IiwiZW1vamlzIiwiZXh0cmFjdEVtb2ppcyIsImFwRW1vamlzIiwiZW1vamkiLCJjcmVhdGUiLCJjcmVhdGVkQXQiLCJyZW5vdGUiLCJsb2NhbE9ubHkiLCJkdXBsaWNhdGUiLCJvcHRpb25zIiwiaXNGZWRlcmF0aW9uQWxsb3dlZFVyaSIsInVubG9jayIsImV4aXN0IiwiaXNVcmlMb2NhbCIsImNyZWF0ZUZyb20iLCJzZW50RnJvbSIsIm9yaWdpbiIsIlVSTCIsInRhZ3MiLCJ0b1B1bnkiLCJlb21qaVRhZ3MiLCJleGlzdGluZ0Vtb2ppcyIsImZpbmRCeSIsInJlcGxhY2VBbGwiLCJpY29uIiwiZXhpc3RzIiwiZmluZCIsInVwZGF0ZWRBdCIsInVwZGF0ZWQiLCJvcmlnaW5hbFVybCIsInVwZGF0ZSIsInB1YmxpY1VybCIsImxpY2Vuc2UiLCJfbWlzc2tleV9saWNlbnNlIiwiZnJlZVRleHQiLCJmaW5kT25lQnkiLCJpbnNlcnRPbmUiLCJnZW4iLCJhbGlhc2VzIiwicmVkaXMiXSwibWFwcGluZ3MiOiI7Ozs7Ozs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBU0EsVUFBVSxFQUFFQyxNQUFNLEVBQUVDLFVBQVUsUUFBUSxpQkFBaUI7QUFDaEUsU0FBU0MsRUFBRSxRQUFRLFVBQVU7QUFDN0IsWUFBWUMsV0FBVyxVQUFVO0FBQ2pDLFNBQVNDLEVBQUUsUUFBUSx5QkFBa0I7QUFLckMsU0FBU0MsbUJBQW1CLFFBQVEsb0NBQTZCO0FBQ2pFLFNBQVNDLE9BQU8sRUFBRUMsUUFBUSxFQUFFQyxNQUFNLFFBQVEsaUNBQTBCO0FBR3BFLFNBQVNDLGlCQUFpQixRQUFRLDZCQUE4QjtBQUVoRSxTQUFTQyxTQUFTLFFBQVEscUJBQXNCO0FBQ2hELFNBQVNDLFdBQVcsUUFBUSx1QkFBd0I7QUFDcEQsU0FBU0MsV0FBVyxRQUFRLGdDQUF5QjtBQUNyRCxTQUFTQyxjQUFjLFFBQVEsMEJBQTJCO0FBQzFELFNBQVNDLFFBQVEsUUFBUSx5QkFBa0I7QUFDM0MsU0FBU0MsVUFBVSxRQUFRLCtCQUF3QjtBQUNuRCxTQUFTQyxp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