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
 */ import * as crypto from "node:crypto";
import { Inject, Injectable } from "@nestjs/common";
import fastifyAccepts from "@fastify/accepts";
import httpSignature from "@peertube/http-signature";
import { Brackets, In, IsNull, LessThan, Not } from "typeorm";
import accepts from "accepts";
import vary from "vary";
import secureJson from "secure-json-parse";
import { DI } from "../di-symbols.js";
import * as url from "../misc/prelude/url.js";
import { ApRendererService } from "../core/activitypub/ApRendererService.js";
import { QueueService } from "../core/QueueService.js";
import { UserKeypairService } from "../core/UserKeypairService.js";
import { countIf } from "../misc/prelude/array.js";
import { QueryService } from "../core/QueryService.js";
import { UtilityService } from "../core/UtilityService.js";
import { UserEntityService } from "../core/entities/UserEntityService.js";
import { bindThis } from "../decorators.js";
import { isQuote, isRenote } from "../misc/is-renote.js";
import * as Acct from "../misc/acct.js";
import { FanoutTimelineEndpointService } from "../core/FanoutTimelineEndpointService.js";
const ACTIVITY_JSON = 'application/activity+json; charset=utf-8';
const LD_JSON = 'application/ld+json; profile="https://www.w3.org/ns/activitystreams"; charset=utf-8';
export class ActivityPubServerService {
    config;
    meta;
    usersRepository;
    userProfilesRepository;
    notesRepository;
    noteReactionsRepository;
    emojisRepository;
    userNotePiningsRepository;
    followingsRepository;
    followRequestsRepository;
    utilityService;
    userEntityService;
    apRendererService;
    queueService;
    userKeypairService;
    queryService;
    fanoutTimelineEndpointService;
    constructor(config, meta, usersRepository, userProfilesRepository, notesRepository, noteReactionsRepository, emojisRepository, userNotePiningsRepository, followingsRepository, followRequestsRepository, utilityService, userEntityService, apRendererService, queueService, userKeypairService, queryService, fanoutTimelineEndpointService){
        this.config = config;
        this.meta = meta;
        this.usersRepository = usersRepository;
        this.userProfilesRepository = userProfilesRepository;
        this.notesRepository = notesRepository;
        this.noteReactionsRepository = noteReactionsRepository;
        this.emojisRepository = emojisRepository;
        this.userNotePiningsRepository = userNotePiningsRepository;
        this.followingsRepository = followingsRepository;
        this.followRequestsRepository = followRequestsRepository;
        this.utilityService = utilityService;
        this.userEntityService = userEntityService;
        this.apRendererService = apRendererService;
        this.queueService = queueService;
        this.userKeypairService = userKeypairService;
        this.queryService = queryService;
        this.fanoutTimelineEndpointService = fanoutTimelineEndpointService;
    //this.createServer = this.createServer.bind(this);
    }
    setResponseType(request, reply) {
        const accept = request.accepts().type([
            ACTIVITY_JSON,
            LD_JSON
        ]);
        if (accept === LD_JSON) {
            reply.type(LD_JSON);
        } else {
            reply.type(ACTIVITY_JSON);
        }
    }
    /**
	 * Pack Create<Note> or Announce Activity
	 * @param note Note
	 */ async packActivity(note) {
        if (isRenote(note) && !isQuote(note)) {
            const renote = await this.notesRepository.findOneByOrFail({
                id: note.renoteId
            });
            return this.apRendererService.renderAnnounce(renote.uri ? renote.uri : `${this.config.url}/notes/${renote.id}`, note);
        }
        return this.apRendererService.renderCreate(await this.apRendererService.renderNote(note, false), note);
    }
    inbox(request, reply) {
        if (this.meta.federation === 'none') {
            reply.code(403);
            return;
        }
        let signature;
        try {
            signature = httpSignature.parseRequest(request.raw, {
                'headers': [
                    '(request-target)',
                    'host',
                    'date'
                ],
                authorizationHeaderName: 'signature'
            });
        } catch (_) {
            reply.code(401);
            return;
        }
        if (signature.params.headers.indexOf('host') === -1 || request.headers.host !== this.config.host) {
            // Host not specified or not match.
            reply.code(401);
            return;
        }
        if (signature.params.headers.indexOf('digest') === -1) {
            // Digest not found.
            reply.code(401);
            return;
        } else {
            const digest = request.headers.digest;
            if (typeof digest !== 'string') {
                // Huh?
                reply.code(401);
                return;
            }
            const re = /^([a-zA-Z0-9\-]+)=(.+)$/;
            const match = digest.match(re);
            if (match == null) {
                // Invalid digest
                reply.code(401);
                return;
            }
            const algo = match[1].toUpperCase();
            const digestValue = match[2];
            if (algo !== 'SHA-256') {
                // Unsupported digest algorithm
                reply.code(401);
                return;
            }
            if (request.rawBody == null) {
                // Bad request
                reply.code(400);
                return;
            }
            const hash = crypto.createHash('sha256').update(request.rawBody).digest('base64');
            if (hash !== digestValue) {
                // Invalid digest
                reply.code(401);
                return;
            }
        }
        this.queueService.inbox(request.body, signature);
        reply.code(202);
    }
    async followers(request, reply) {
        if (this.meta.federation === 'none') {
            reply.code(403);
            return;
        }
        const userId = request.params.user;
        const cursor = request.query.cursor;
        if (cursor != null && typeof cursor !== 'string') {
            reply.code(400);
            return;
        }
        const page = request.query.page === 'true';
        const user = await this.usersRepository.findOneBy({
            id: userId,
            host: IsNull()
        });
        if (user == null) {
            reply.code(404);
            return;
        }
        //#region Check ff visibility
        const profile = await this.userProfilesRepository.findOneByOrFail({
            userId: user.id
        });
        if (profile.followersVisibility === 'private') {
            reply.code(403);
            reply.header('Cache-Control', 'public, max-age=30');
            return;
        } else if (profile.followersVisibility === 'followers') {
            reply.code(403);
            reply.header('Cache-Control', 'public, max-age=30');
            return;
        }
        //#endregion
        const limit = 10;
        const partOf = `${this.config.url}/users/${userId}/followers`;
        if (page) {
            const query = {
                followeeId: user.id
            };
            // カーソルが指定されている場合
            if (cursor) {
                query.id = LessThan(cursor);
            }
            // Get followers
            const followings = await this.followingsRepository.find({
                where: query,
                take: limit + 1,
                order: {
                    id: -1
                }
            });
            // 「次のページ」があるかどうか
            const inStock = followings.length === limit + 1;
            if (inStock) followings.pop();
            const renderedFollowers = await Promise.all(followings.map((following)=>this.apRendererService.renderFollowUser(following.followerId)));
            const rendered = this.apRendererService.renderOrderedCollectionPage(`${partOf}?${url.query({
                page: 'true',
                cursor
            })}`, user.followersCount, renderedFollowers, partOf, undefined, inStock ? `${partOf}?${url.query({
                page: 'true',
                cursor: followings.at(-1).id
            })}` : undefined);
            this.setResponseType(request, reply);
            return this.apRendererService.addContext(rendered);
        } else {
            // index page
            const rendered = this.apRendererService.renderOrderedCollection(partOf, user.followersCount, `${partOf}?page=true`);
            reply.header('Cache-Control', 'public, max-age=180');
            this.setResponseType(request, reply);
            return this.apRendererService.addContext(rendered);
        }
    }
    async following(request, reply) {
        if (this.meta.federation === 'none') {
            reply.code(403);
            return;
        }
        const userId = request.params.user;
        const cursor = request.query.cursor;
        if (cursor != null && typeof cursor !== 'string') {
            reply.code(400);
            return;
        }
        const page = request.query.page === 'true';
        const user = await this.usersRepository.findOneBy({
            id: userId,
            host: IsNull()
        });
        if (user == null) {
            reply.code(404);
            return;
        }
        //#region Check ff visibility
        const profile = await this.userProfilesRepository.findOneByOrFail({
            userId: user.id
        });
        if (profile.followingVisibility === 'private') {
            reply.code(403);
            reply.header('Cache-Control', 'public, max-age=30');
            return;
        } else if (profile.followingVisibility === 'followers') {
            reply.code(403);
            reply.header('Cache-Control', 'public, max-age=30');
            return;
        }
        //#endregion
        const limit = 10;
        const partOf = `${this.config.url}/users/${userId}/following`;
        if (page) {
            const query = {
                followerId: user.id
            };
            // カーソルが指定されている場合
            if (cursor) {
                query.id = LessThan(cursor);
            }
            // Get followings
            const followings = await this.followingsRepository.find({
                where: query,
                take: limit + 1,
                order: {
                    id: -1
                }
            });
            // 「次のページ」があるかどうか
            const inStock = followings.length === limit + 1;
            if (inStock) followings.pop();
            const renderedFollowees = await Promise.all(followings.map((following)=>this.apRendererService.renderFollowUser(following.followeeId)));
            const rendered = this.apRendererService.renderOrderedCollectionPage(`${partOf}?${url.query({
                page: 'true',
                cursor
            })}`, user.followingCount, renderedFollowees, partOf, undefined, inStock ? `${partOf}?${url.query({
                page: 'true',
                cursor: followings.at(-1).id
            })}` : undefined);
            this.setResponseType(request, reply);
            return this.apRendererService.addContext(rendered);
        } else {
            // index page
            const rendered = this.apRendererService.renderOrderedCollection(partOf, user.followingCount, `${partOf}?page=true`);
            reply.header('Cache-Control', 'public, max-age=180');
            this.setResponseType(request, reply);
            return this.apRendererService.addContext(rendered);
        }
    }
    async featured(request, reply) {
        if (this.meta.federation === 'none') {
            reply.code(403);
            return;
        }
        const userId = request.params.user;
        const user = await this.usersRepository.findOneBy({
            id: userId,
            host: IsNull()
        });
        if (user == null) {
            reply.code(404);
            return;
        }
        const pinings = await this.userNotePiningsRepository.find({
            where: {
                userId: user.id
            },
            order: {
                id: 'DESC'
            }
        });
        const pinnedNotes = (await Promise.all(pinings.map((pining)=>this.notesRepository.findOneByOrFail({
                id: pining.noteId
            })))).filter((note)=>!note.localOnly && [
                'public',
                'home'
            ].includes(note.visibility));
        const renderedNotes = await Promise.all(pinnedNotes.map((note)=>this.apRendererService.renderNote(note)));
        const rendered = this.apRendererService.renderOrderedCollection(`${this.config.url}/users/${userId}/collections/featured`, renderedNotes.length, undefined, undefined, renderedNotes);
        reply.header('Cache-Control', 'public, max-age=180');
        this.setResponseType(request, reply);
        return this.apRendererService.addContext(rendered);
    }
    async outbox(request, reply) {
        if (this.meta.federation === 'none') {
            reply.code(403);
            return;
        }
        const userId = request.params.user;
        const sinceId = request.query.since_id;
        if (sinceId != null && typeof sinceId !== 'string') {
            reply.code(400);
            return;
        }
        const untilId = request.query.until_id;
        if (untilId != null && typeof untilId !== 'string') {
            reply.code(400);
            return;
        }
        const page = request.query.page === 'true';
        if (countIf((x)=>x != null, [
            sinceId,
            untilId
        ]) > 1) {
            reply.code(400);
            return;
        }
        const user = await this.usersRepository.findOneBy({
            id: userId,
            host: IsNull()
        });
        if (user == null) {
            reply.code(404);
            return;
        }
        const limit = 20;
        const partOf = `${this.config.url}/users/${userId}/outbox`;
        if (page) {
            const notes = this.meta.enableFanoutTimeline ? await this.fanoutTimelineEndpointService.getMiNotes({
                sinceId: sinceId ?? null,
                untilId: untilId ?? null,
                limit: limit,
                allowPartial: false,
                me: null,
                redisTimelines: [
                    `userTimeline:${user.id}`,
                    `userTimelineWithReplies:${user.id}`
                ],
                useDbFallback: true,
                ignoreAuthorFromMute: true,
                excludePureRenotes: false,
                noteFilter: (note)=>{
                    if (note.visibility !== 'home' && note.visibility !== 'public') return false;
                    if (note.localOnly) return false;
                    return true;
                },
                dbFallback: async (untilId, sinceId, limit)=>{
                    return await this.getUserNotesFromDb({
                        untilId,
                        sinceId,
                        limit,
                        userId: user.id
                    });
                }
            }) : await this.getUserNotesFromDb({
                untilId: untilId ?? null,
                sinceId: sinceId ?? null,
                limit,
                userId: user.id
            });
            if (sinceId) notes.reverse();
            const activities = await Promise.all(notes.map((note)=>this.packActivity(note)));
            const rendered = this.apRendererService.renderOrderedCollectionPage(`${partOf}?${url.query({
                page: 'true',
                since_id: sinceId,
                until_id: untilId
            })}`, user.notesCount, activities, partOf, notes.length ? `${partOf}?${url.query({
                page: 'true',
                since_id: notes[0].id
            })}` : undefined, notes.length ? `${partOf}?${url.query({
                page: 'true',
                until_id: notes.at(-1).id
            })}` : undefined);
            this.setResponseType(request, reply);
            return this.apRendererService.addContext(rendered);
        } else {
            // index page
            const rendered = this.apRendererService.renderOrderedCollection(partOf, user.notesCount, `${partOf}?page=true`, `${partOf}?page=true&since_id=000000000000000000000000`);
            reply.header('Cache-Control', 'public, max-age=180');
            this.setResponseType(request, reply);
            return this.apRendererService.addContext(rendered);
        }
    }
    async getUserNotesFromDb(ps) {
        return await this.queryService.makePaginationQuery(this.notesRepository.createQueryBuilder('note'), ps.sinceId, ps.untilId).andWhere('note.userId = :userId', {
            userId: ps.userId
        }).andWhere(new Brackets((qb)=>{
            qb.where('note.visibility = \'public\'').orWhere('note.visibility = \'home\'');
        })).andWhere('note.localOnly = FALSE').limit(ps.limit).getMany();
    }
    async userInfo(request, reply, user) {
        if (this.meta.federation === 'none') {
            reply.code(403);
            return;
        }
        if (user == null) {
            reply.code(404);
            return;
        }
        // リモートだったらリダイレクト
        if (user.host != null) {
            if (user.uri == null || this.utilityService.isSelfHost(user.host)) {
                reply.code(500);
                return;
            }
            reply.redirect(user.uri, 301);
            return;
        }
        reply.header('Cache-Control', 'public, max-age=180');
        this.setResponseType(request, reply);
        return this.apRendererService.addContext(await this.apRendererService.renderPerson(user));
    }
    createServer(fastify, options, done) {
        fastify.addConstraintStrategy({
            name: 'apOrHtml',
            storage () {
                const store = {};
                return {
                    get (key) {
                        return store[key] ?? null;
                    },
                    set (key, value) {
                        store[key] = value;
                    }
                };
            },
            deriveConstraint (request) {
                const accepted = accepts(request).type([
                    'html',
                    ACTIVITY_JSON,
                    LD_JSON
                ]);
                if (accepted === false) return null;
                return accepted !== 'html' ? 'ap' : 'html';
            }
        });
        const almostDefaultJsonParser = function(request, rawBody, done) {
            if (rawBody.length === 0) {
                const err = new Error('Body cannot be empty!');
                err.statusCode = 400;
                return done(err);
            }
            try {
                const json = secureJson.parse(rawBody.toString('utf8'), null, {
                    protoAction: 'ignore',
                    constructorAction: 'ignore'
                });
                done(null, json);
            } catch (err) {
                err.statusCode = 400;
                return done(err);
            }
        };
        fastify.register(fastifyAccepts);
        fastify.addContentTypeParser('application/activity+json', {
            parseAs: 'buffer'
        }, almostDefaultJsonParser);
        fastify.addContentTypeParser('application/ld+json', {
            parseAs: 'buffer'
        }, almostDefaultJsonParser);
        fastify.addHook('onRequest', (request, reply, done)=>{
            reply.header('Access-Control-Allow-Headers', 'Accept');
            reply.header('Access-Control-Allow-Methods', 'GET, OPTIONS');
            reply.header('Access-Control-Allow-Origin', '*');
            reply.header('Access-Control-Expose-Headers', 'Vary');
            done();
        });
        //#region Routing
        // inbox (limit: 64kb)
        fastify.post('/inbox', {
            config: {
                rawBody: true
            },
            bodyLimit: 1024 * 64
        }, async (request, reply)=>await this.inbox(request, reply));
        fastify.post('/users/:user/inbox', {
            config: {
                rawBody: true
            },
            bodyLimit: 1024 * 64
        }, async (request, reply)=>await this.inbox(request, reply));
        // note
        fastify.get('/notes/:note', {
            constraints: {
                apOrHtml: 'ap'
            }
        }, async (request, reply)=>{
            vary(reply.raw, 'Accept');
            if (this.meta.federation === 'none') {
                reply.code(403);
                return;
            }
            const note = await this.notesRepository.findOneBy({
                id: request.params.note,
                visibility: In([
                    'public',
                    'home'
                ]),
                localOnly: false
            });
            if (note == null) {
                reply.code(404);
                return;
            }
            // リモートだったらリダイレクト
            if (note.userHost != null) {
                if (note.uri == null || this.utilityService.isSelfHost(note.userHost)) {
                    reply.code(500);
                    return;
                }
                reply.redirect(note.uri);
                return;
            }
            reply.header('Cache-Control', 'public, max-age=180');
            this.setResponseType(request, reply);
            return this.apRendererService.addContext(await this.apRendererService.renderNote(note, false));
        });
        // note activity
        fastify.get('/notes/:note/activity', async (request, reply)=>{
            vary(reply.raw, 'Accept');
            if (this.meta.federation === 'none') {
                reply.code(403);
                return;
            }
            const note = await this.notesRepository.findOneBy({
                id: request.params.note,
                userHost: IsNull(),
                visibility: In([
                    'public',
                    'home'
                ]),
                localOnly: false
            });
            if (note == null) {
                reply.code(404);
                return;
            }
            reply.header('Cache-Control', 'public, max-age=180');
            this.setResponseType(request, reply);
            return this.apRendererService.addContext(await this.packActivity(note));
        });
        // outbox
        fastify.get('/users/:user/outbox', async (request, reply)=>await this.outbox(request, reply));
        // followers
        fastify.get('/users/:user/followers', async (request, reply)=>await this.followers(request, reply));
        // following
        fastify.get('/users/:user/following', async (request, reply)=>await this.following(request, reply));
        // featured
        fastify.get('/users/:user/collections/featured', async (request, reply)=>await this.featured(request, reply));
        // publickey
        fastify.get('/users/:user/publickey', async (request, reply)=>{
            if (this.meta.federation === 'none') {
                reply.code(403);
                return;
            }
            const userId = request.params.user;
            const user = await this.usersRepository.findOneBy({
                id: userId,
                host: IsNull()
            });
            if (user == null) {
                reply.code(404);
                return;
            }
            const keypair = await this.userKeypairService.getUserKeypair(user.id);
            if (this.userEntityService.isLocalUser(user)) {
                reply.header('Cache-Control', 'public, max-age=180');
                this.setResponseType(request, reply);
                return this.apRendererService.addContext(this.apRendererService.renderKey(user, keypair));
            } else {
                reply.code(400);
                return;
            }
        });
        fastify.get('/users/:user', {
            constraints: {
                apOrHtml: 'ap'
            }
        }, async (request, reply)=>{
            vary(reply.raw, 'Accept');
            if (this.meta.federation === 'none') {
                reply.code(403);
                return;
            }
            const userId = request.params.user;
            const user = await this.usersRepository.findOneBy({
                id: userId,
                isSuspended: false
            });
            return await this.userInfo(request, reply, user);
        });
        fastify.get('/@:acct', {
            constraints: {
                apOrHtml: 'ap'
            }
        }, async (request, reply)=>{
            vary(reply.raw, 'Accept');
            if (this.meta.federation === 'none') {
                reply.code(403);
                return;
            }
            const acct = Acct.parse(request.params.acct);
            const user = await this.usersRepository.findOneBy({
                usernameLower: acct.username.toLowerCase(),
                host: acct.host ?? IsNull(),
                isSuspended: false
            });
            return await this.userInfo(request, reply, user);
        });
        //#endregion
        // emoji
        fastify.get('/emojis/:emoji', async (request, reply)=>{
            if (this.meta.federation === 'none') {
                reply.code(403);
                return;
            }
            const emoji = await this.emojisRepository.findOneBy({
                host: IsNull(),
                name: request.params.emoji
            });
            if (emoji == null || emoji.localOnly) {
                reply.code(404);
                return;
            }
            reply.header('Cache-Control', 'public, max-age=180');
            this.setResponseType(request, reply);
            return this.apRendererService.addContext(await this.apRendererService.renderEmoji(emoji));
        });
        // like
        fastify.get('/likes/:like', async (request, reply)=>{
            if (this.meta.federation === 'none') {
                reply.code(403);
                return;
            }
            const reaction = await this.noteReactionsRepository.findOneBy({
                id: request.params.like
            });
            if (reaction == null) {
                reply.code(404);
                return;
            }
            const note = await this.notesRepository.findOneBy({
                id: reaction.noteId
            });
            if (note == null) {
                reply.code(404);
                return;
            }
            reply.header('Cache-Control', 'public, max-age=180');
            this.setResponseType(request, reply);
            return this.apRendererService.addContext(await this.apRendererService.renderLike(reaction, note));
        });
        // follow
        fastify.get('/follows/:follower/:followee', async (request, reply)=>{
            if (this.meta.federation === 'none') {
                reply.code(403);
                return;
            }
            // This may be used before the follow is completed, so we do not
            // check if the following exists.
            const [follower, followee] = await Promise.all([
                this.usersRepository.findOneBy({
                    id: request.params.follower,
                    host: IsNull()
                }),
                this.usersRepository.findOneBy({
                    id: request.params.followee,
                    host: Not(IsNull())
                })
            ]);
            if (follower == null || followee == null) {
                reply.code(404);
                return;
            }
            reply.header('Cache-Control', 'public, max-age=180');
            this.setResponseType(request, reply);
            return this.apRendererService.addContext(this.apRendererService.renderFollow(follower, followee));
        });
        // follow
        fastify.get('/follows/:followRequestId', async (request, reply)=>{
            if (this.meta.federation === 'none') {
                reply.code(403);
                return;
            }
            // This may be used before the follow is completed, so we do not
            // check if the following exists and only check if the follow request exists.
            const followRequest = await this.followRequestsRepository.findOneBy({
                id: request.params.followRequestId
            });
            if (followRequest == null) {
                reply.code(404);
                return;
            }
            const [follower, followee] = await Promise.all([
                this.usersRepository.findOneBy({
                    id: followRequest.followerId,
                    host: IsNull()
                }),
                this.usersRepository.findOneBy({
                    id: followRequest.followeeId,
                    host: Not(IsNull())
                })
            ]);
            if (follower == null || followee == null) {
                reply.code(404);
                return;
            }
            reply.header('Cache-Control', 'public, max-age=180');
            this.setResponseType(request, reply);
            return this.apRendererService.addContext(this.apRendererService.renderFollow(follower, followee));
        });
        done();
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof FastifyRequest === "undefined" ? Object : FastifyRequest,
        typeof FastifyReply === "undefined" ? Object : FastifyReply
    ]),
    _ts_metadata("design:returntype", void 0)
], ActivityPubServerService.prototype, "setResponseType", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiNote === "undefined" ? Object : MiNote
    ]),
    _ts_metadata("design:returntype", Promise)
], ActivityPubServerService.prototype, "packActivity", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof FastifyRequest === "undefined" ? Object : FastifyRequest,
        typeof FastifyReply === "undefined" ? Object : FastifyReply
    ]),
    _ts_metadata("design:returntype", void 0)
], ActivityPubServerService.prototype, "inbox", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof FastifyRequest === "undefined" ? Object : FastifyRequest,
        typeof FastifyReply === "undefined" ? Object : FastifyReply
    ]),
    _ts_metadata("design:returntype", Promise)
], ActivityPubServerService.prototype, "followers", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof FastifyRequest === "undefined" ? Object : FastifyRequest,
        typeof FastifyReply === "undefined" ? Object : FastifyReply
    ]),
    _ts_metadata("design:returntype", Promise)
], ActivityPubServerService.prototype, "following", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof FastifyRequest === "undefined" ? Object : FastifyRequest,
        typeof FastifyReply === "undefined" ? Object : FastifyReply
    ]),
    _ts_metadata("design:returntype", Promise)
], ActivityPubServerService.prototype, "featured", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof FastifyRequest === "undefined" ? Object : FastifyRequest,
        typeof FastifyReply === "undefined" ? Object : FastifyReply
    ]),
    _ts_metadata("design:returntype", Promise)
], ActivityPubServerService.prototype, "outbox", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], ActivityPubServerService.prototype, "getUserNotesFromDb", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof FastifyRequest === "undefined" ? Object : FastifyRequest,
        typeof FastifyReply === "undefined" ? Object : FastifyReply,
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], ActivityPubServerService.prototype, "userInfo", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof FastifyInstance === "undefined" ? Object : FastifyInstance,
        typeof FastifyPluginOptions === "undefined" ? Object : FastifyPluginOptions,
        Function
    ]),
    _ts_metadata("design:returntype", void 0)
], ActivityPubServerService.prototype, "createServer", null);
ActivityPubServerService = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.config)),
    _ts_param(1, Inject(DI.meta)),
    _ts_param(2, Inject(DI.usersRepository)),
    _ts_param(3, Inject(DI.userProfilesRepository)),
    _ts_param(4, Inject(DI.notesRepository)),
    _ts_param(5, Inject(DI.noteReactionsRepository)),
    _ts_param(6, Inject(DI.emojisRepository)),
    _ts_param(7, Inject(DI.userNotePiningsRepository)),
    _ts_param(8, Inject(DI.followingsRepository)),
    _ts_param(9, Inject(DI.followRequestsRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof Config === "undefined" ? Object : Config,
        typeof MiMeta === "undefined" ? Object : MiMeta,
        typeof UsersRepository === "undefined" ? Object : UsersRepository,
        typeof UserProfilesRepository === "undefined" ? Object : UserProfilesRepository,
        typeof NotesRepository === "undefined" ? Object : NotesRepository,
        typeof NoteReactionsRepository === "undefined" ? Object : NoteReactionsRepository,
        typeof EmojisRepository === "undefined" ? Object : EmojisRepository,
        typeof UserNotePiningsRepository === "undefined" ? Object : UserNotePiningsRepository,
        typeof FollowingsRepository === "undefined" ? Object : FollowingsRepository,
        typeof FollowRequestsRepository === "undefined" ? Object : FollowRequestsRepository,
        typeof UtilityService === "undefined" ? Object : UtilityService,
        typeof UserEntityService === "undefined" ? Object : UserEntityService,
        typeof ApRendererService === "undefined" ? Object : ApRendererService,
        typeof QueueService === "undefined" ? Object : QueueService,
        typeof UserKeypairService === "undefined" ? Object : UserKeypairService,
        typeof QueryService === "undefined" ? Object : QueryService,
        typeof FanoutTimelineEndpointService === "undefined" ? Object : FanoutTimelineEndpointService
    ])
], ActivityPubServerService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9zZXJ2ZXIvQWN0aXZpdHlQdWJTZXJ2ZXJTZXJ2aWNlLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgKiBhcyBjcnlwdG8gZnJvbSAnbm9kZTpjcnlwdG8nO1xuaW1wb3J0IHsgSW5jb21pbmdNZXNzYWdlIH0gZnJvbSAnbm9kZTpodHRwJztcbmltcG9ydCB7IEluamVjdCwgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCBmYXN0aWZ5QWNjZXB0cyBmcm9tICdAZmFzdGlmeS9hY2NlcHRzJztcbmltcG9ydCBodHRwU2lnbmF0dXJlIGZyb20gJ0BwZWVydHViZS9odHRwLXNpZ25hdHVyZSc7XG5pbXBvcnQgeyBCcmFja2V0cywgSW4sIElzTnVsbCwgTGVzc1RoYW4sIE5vdCB9IGZyb20gJ3R5cGVvcm0nO1xuaW1wb3J0IGFjY2VwdHMgZnJvbSAnYWNjZXB0cyc7XG5pbXBvcnQgdmFyeSBmcm9tICd2YXJ5JztcbmltcG9ydCBzZWN1cmVKc29uIGZyb20gJ3NlY3VyZS1qc29uLXBhcnNlJztcbmltcG9ydCB7IERJIH0gZnJvbSAnQC9kaS1zeW1ib2xzLmpzJztcbmltcG9ydCB0eXBlIHsgRm9sbG93aW5nc1JlcG9zaXRvcnksIE5vdGVzUmVwb3NpdG9yeSwgRW1vamlzUmVwb3NpdG9yeSwgTm90ZVJlYWN0aW9uc1JlcG9zaXRvcnksIFVzZXJQcm9maWxlc1JlcG9zaXRvcnksIFVzZXJOb3RlUGluaW5nc1JlcG9zaXRvcnksIFVzZXJzUmVwb3NpdG9yeSwgRm9sbG93UmVxdWVzdHNSZXBvc2l0b3J5LCBNaU1ldGEgfSBmcm9tICdAL21vZGVscy9fLmpzJztcbmltcG9ydCAqIGFzIHVybCBmcm9tICdAL21pc2MvcHJlbHVkZS91cmwuanMnO1xuaW1wb3J0IHR5cGUgeyBDb25maWcgfSBmcm9tICdAL2NvbmZpZy5qcyc7XG5pbXBvcnQgeyBBcFJlbmRlcmVyU2VydmljZSB9IGZyb20gJ0AvY29yZS9hY3Rpdml0eXB1Yi9BcFJlbmRlcmVyU2VydmljZS5qcyc7XG5pbXBvcnQgeyBRdWV1ZVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvUXVldWVTZXJ2aWNlLmpzJztcbmltcG9ydCB0eXBlIHsgTWlMb2NhbFVzZXIsIE1pUmVtb3RlVXNlciwgTWlVc2VyIH0gZnJvbSAnQC9tb2RlbHMvVXNlci5qcyc7XG5pbXBvcnQgeyBVc2VyS2V5cGFpclNlcnZpY2UgfSBmcm9tICdAL2NvcmUvVXNlcktleXBhaXJTZXJ2aWNlLmpzJztcbmltcG9ydCB0eXBlIHsgTWlGb2xsb3dpbmcgfSBmcm9tICdAL21vZGVscy9Gb2xsb3dpbmcuanMnO1xuaW1wb3J0IHsgY291bnRJZiB9IGZyb20gJ0AvbWlzYy9wcmVsdWRlL2FycmF5LmpzJztcbmltcG9ydCB0eXBlIHsgTWlOb3RlIH0gZnJvbSAnQC9tb2RlbHMvTm90ZS5qcyc7XG5pbXBvcnQgeyBRdWVyeVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvUXVlcnlTZXJ2aWNlLmpzJztcbmltcG9ydCB7IFV0aWxpdHlTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL1V0aWxpdHlTZXJ2aWNlLmpzJztcbmltcG9ydCB7IFVzZXJFbnRpdHlTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL2VudGl0aWVzL1VzZXJFbnRpdHlTZXJ2aWNlLmpzJztcbmltcG9ydCB7IGJpbmRUaGlzIH0gZnJvbSAnQC9kZWNvcmF0b3JzLmpzJztcbmltcG9ydCB7IElBY3Rpdml0eSB9IGZyb20gJ0AvY29yZS9hY3Rpdml0eXB1Yi90eXBlLmpzJztcbmltcG9ydCB7IGlzUXVvdGUsIGlzUmVub3RlIH0gZnJvbSAnQC9taXNjL2lzLXJlbm90ZS5qcyc7XG5pbXBvcnQgKiBhcyBBY2N0IGZyb20gJ0AvbWlzYy9hY2N0LmpzJztcbmltcG9ydCB7IEZhbm91dFRpbWVsaW5lRW5kcG9pbnRTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL0Zhbm91dFRpbWVsaW5lRW5kcG9pbnRTZXJ2aWNlLmpzJztcbmltcG9ydCB0eXBlIHsgRmFzdGlmeUluc3RhbmNlLCBGYXN0aWZ5UmVxdWVzdCwgRmFzdGlmeVJlcGx5LCBGYXN0aWZ5UGx1Z2luT3B0aW9ucywgRmFzdGlmeUJvZHlQYXJzZXIgfSBmcm9tICdmYXN0aWZ5JztcbmltcG9ydCB0eXBlIHsgRmluZE9wdGlvbnNXaGVyZSB9IGZyb20gJ3R5cGVvcm0nO1xuXG5jb25zdCBBQ1RJVklUWV9KU09OID0gJ2FwcGxpY2F0aW9uL2FjdGl2aXR5K2pzb247IGNoYXJzZXQ9dXRmLTgnO1xuY29uc3QgTERfSlNPTiA9ICdhcHBsaWNhdGlvbi9sZCtqc29uOyBwcm9maWxlPVwiaHR0cHM6Ly93d3cudzMub3JnL25zL2FjdGl2aXR5c3RyZWFtc1wiOyBjaGFyc2V0PXV0Zi04JztcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGNsYXNzIEFjdGl2aXR5UHViU2VydmVyU2VydmljZSB7XG5cdGNvbnN0cnVjdG9yKFxuXHRcdEBJbmplY3QoREkuY29uZmlnKVxuXHRcdHByaXZhdGUgY29uZmlnOiBDb25maWcsXG5cblx0XHRASW5qZWN0KERJLm1ldGEpXG5cdFx0cHJpdmF0ZSBtZXRhOiBNaU1ldGEsXG5cblx0XHRASW5qZWN0KERJLnVzZXJzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIHVzZXJzUmVwb3NpdG9yeTogVXNlcnNSZXBvc2l0b3J5LFxuXG5cdFx0QEluamVjdChESS51c2VyUHJvZmlsZXNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgdXNlclByb2ZpbGVzUmVwb3NpdG9yeTogVXNlclByb2ZpbGVzUmVwb3NpdG9yeSxcblxuXHRcdEBJbmplY3QoREkubm90ZXNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgbm90ZXNSZXBvc2l0b3J5OiBOb3Rlc1JlcG9zaXRvcnksXG5cblx0XHRASW5qZWN0KERJLm5vdGVSZWFjdGlvbnNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgbm90ZVJlYWN0aW9uc1JlcG9zaXRvcnk6IE5vdGVSZWFjdGlvbnNSZXBvc2l0b3J5LFxuXG5cdFx0QEluamVjdChESS5lbW9qaXNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgZW1vamlzUmVwb3NpdG9yeTogRW1vamlzUmVwb3NpdG9yeSxcblxuXHRcdEBJbmplY3QoREkudXNlck5vdGVQaW5pbmdzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIHVzZXJOb3RlUGluaW5nc1JlcG9zaXRvcnk6IFVzZXJOb3RlUGluaW5nc1JlcG9zaXRvcnksXG5cblx0XHRASW5qZWN0KERJLmZvbGxvd2luZ3NSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgZm9sbG93aW5nc1JlcG9zaXRvcnk6IEZvbGxvd2luZ3NSZXBvc2l0b3J5LFxuXG5cdFx0QEluamVjdChESS5mb2xsb3dSZXF1ZXN0c1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSBmb2xsb3dSZXF1ZXN0c1JlcG9zaXRvcnk6IEZvbGxvd1JlcXVlc3RzUmVwb3NpdG9yeSxcblxuXHRcdHByaXZhdGUgdXRpbGl0eVNlcnZpY2U6IFV0aWxpdHlTZXJ2aWNlLFxuXHRcdHByaXZhdGUgdXNlckVudGl0eVNlcnZpY2U6IFVzZXJFbnRpdHlTZXJ2aWNlLFxuXHRcdHByaXZhdGUgYXBSZW5kZXJlclNlcnZpY2U6IEFwUmVuZGVyZXJTZXJ2aWNlLFxuXHRcdHByaXZhdGUgcXVldWVTZXJ2aWNlOiBRdWV1ZVNlcnZpY2UsXG5cdFx0cHJpdmF0ZSB1c2VyS2V5cGFpclNlcnZpY2U6IFVzZXJLZXlwYWlyU2VydmljZSxcblx0XHRwcml2YXRlIHF1ZXJ5U2VydmljZTogUXVlcnlTZXJ2aWNlLFxuXHRcdHByaXZhdGUgZmFub3V0VGltZWxpbmVFbmRwb2ludFNlcnZpY2U6IEZhbm91dFRpbWVsaW5lRW5kcG9pbnRTZXJ2aWNlLFxuXHQpIHtcblx0XHQvL3RoaXMuY3JlYXRlU2VydmVyID0gdGhpcy5jcmVhdGVTZXJ2ZXIuYmluZCh0aGlzKTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwcml2YXRlIHNldFJlc3BvbnNlVHlwZShyZXF1ZXN0OiBGYXN0aWZ5UmVxdWVzdCwgcmVwbHk6IEZhc3RpZnlSZXBseSk6IHZvaWQge1xuXHRcdGNvbnN0IGFjY2VwdCA9IHJlcXVlc3QuYWNjZXB0cygpLnR5cGUoW0FDVElWSVRZX0pTT04sIExEX0pTT05dKTtcblx0XHRpZiAoYWNjZXB0ID09PSBMRF9KU09OKSB7XG5cdFx0XHRyZXBseS50eXBlKExEX0pTT04pO1xuXHRcdH0gZWxzZSB7XG5cdFx0XHRyZXBseS50eXBlKEFDVElWSVRZX0pTT04pO1xuXHRcdH1cblx0fVxuXG5cdC8qKlxuXHQgKiBQYWNrIENyZWF0ZTxOb3RlPiBvciBBbm5vdW5jZSBBY3Rpdml0eVxuXHQgKiBAcGFyYW0gbm90ZSBOb3RlXG5cdCAqL1xuXHRAYmluZFRoaXNcblx0cHJpdmF0ZSBhc3luYyBwYWNrQWN0aXZpdHkobm90ZTogTWlOb3RlKTogUHJvbWlzZTxhbnk+IHtcblx0XHRpZiAoaXNSZW5vdGUobm90ZSkgJiYgIWlzUXVvdGUobm90ZSkpIHtcblx0XHRcdGNvbnN0IHJlbm90ZSA9IGF3YWl0IHRoaXMubm90ZXNSZXBvc2l0b3J5LmZpbmRPbmVCeU9yRmFpbCh7IGlkOiBub3RlLnJlbm90ZUlkIH0pO1xuXHRcdFx0cmV0dXJuIHRoaXMuYXBSZW5kZXJlclNlcnZpY2UucmVuZGVyQW5ub3VuY2UocmVub3RlLnVyaSA/IHJlbm90ZS51cmkgOiBgJHt0aGlzLmNvbmZpZy51cmx9L25vdGVzLyR7cmVub3RlLmlkfWAsIG5vdGUpO1xuXHRcdH1cblxuXHRcdHJldHVybiB0aGlzLmFwUmVuZGVyZXJTZXJ2aWNlLnJlbmRlckNyZWF0ZShhd2FpdCB0aGlzLmFwUmVuZGVyZXJTZXJ2aWNlLnJlbmRlck5vdGUobm90ZSwgZmFsc2UpLCBub3RlKTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwcml2YXRlIGluYm94KHJlcXVlc3Q6IEZhc3RpZnlSZXF1ZXN0LCByZXBseTogRmFzdGlmeVJlcGx5KSB7XG5cdFx0aWYgKHRoaXMubWV0YS5mZWRlcmF0aW9uID09PSAnbm9uZScpIHtcblx0XHRcdHJlcGx5LmNvZGUoNDAzKTtcblx0XHRcdHJldHVybjtcblx0XHR9XG5cblx0XHRsZXQgc2lnbmF0dXJlO1xuXG5cdFx0dHJ5IHtcblx0XHRcdHNpZ25hdHVyZSA9IGh0dHBTaWduYXR1cmUucGFyc2VSZXF1ZXN0KHJlcXVlc3QucmF3LCB7ICdoZWFkZXJzJzogWycocmVxdWVzdC10YXJnZXQpJywgJ2hvc3QnLCAnZGF0ZSddLCBhdXRob3JpemF0aW9uSGVhZGVyTmFtZTogJ3NpZ25hdHVyZScgfSk7XG5cdFx0fSBjYXRjaCAoXykge1xuXHRcdFx0cmVwbHkuY29kZSg0MDEpO1xuXHRcdFx0cmV0dXJuO1xuXHRcdH1cblxuXHRcdGlmIChzaWduYXR1cmUucGFyYW1zLmhlYWRlcnMuaW5kZXhPZignaG9zdCcpID09PSAtMVxuXHRcdFx0fHwgcmVxdWVzdC5oZWFkZXJzLmhvc3QgIT09IHRoaXMuY29uZmlnLmhvc3QpIHtcblx0XHRcdC8vIEhvc3Qgbm90IHNwZWNpZmllZCBvciBub3QgbWF0Y2guXG5cdFx0XHRyZXBseS5jb2RlKDQwMSk7XG5cdFx0XHRyZXR1cm47XG5cdFx0fVxuXG5cdFx0aWYgKHNpZ25hdHVyZS5wYXJhbXMuaGVhZGVycy5pbmRleE9mKCdkaWdlc3QnKSA9PT0gLTEpIHtcblx0XHRcdC8vIERpZ2VzdCBub3QgZm91bmQuXG5cdFx0XHRyZXBseS5jb2RlKDQwMSk7XG5cdFx0XHRyZXR1cm47XG5cdFx0fSBlbHNlIHtcblx0XHRcdGNvbnN0IGRpZ2VzdCA9IHJlcXVlc3QuaGVhZGVycy5kaWdlc3Q7XG5cblx0XHRcdGlmICh0eXBlb2YgZGlnZXN0ICE9PSAnc3RyaW5nJykge1xuXHRcdFx0XHQvLyBIdWg/XG5cdFx0XHRcdHJlcGx5LmNvZGUoNDAxKTtcblx0XHRcdFx0cmV0dXJuO1xuXHRcdFx0fVxuXG5cdFx0XHRjb25zdCByZSA9IC9eKFthLXpBLVowLTlcXC1dKyk9KC4rKSQvO1xuXHRcdFx0Y29uc3QgbWF0Y2ggPSBkaWdlc3QubWF0Y2gocmUpO1xuXG5cdFx0XHRpZiAobWF0Y2ggPT0gbnVsbCkge1xuXHRcdFx0XHQvLyBJbnZhbGlkIGRpZ2VzdFxuXHRcdFx0XHRyZXBseS5jb2RlKDQwMSk7XG5cdFx0XHRcdHJldHVybjtcblx0XHRcdH1cblxuXHRcdFx0Y29uc3QgYWxnbyA9IG1hdGNoWzFdLnRvVXBwZXJDYXNlKCk7XG5cdFx0XHRjb25zdCBkaWdlc3RWYWx1ZSA9IG1hdGNoWzJdO1xuXG5cdFx0XHRpZiAoYWxnbyAhPT0gJ1NIQS0yNTYnKSB7XG5cdFx0XHRcdC8vIFVuc3VwcG9ydGVkIGRpZ2VzdCBhbGdvcml0aG1cblx0XHRcdFx0cmVwbHkuY29kZSg0MDEpO1xuXHRcdFx0XHRyZXR1cm47XG5cdFx0XHR9XG5cblx0XHRcdGlmIChyZXF1ZXN0LnJhd0JvZHkgPT0gbnVsbCkge1xuXHRcdFx0XHQvLyBCYWQgcmVxdWVzdFxuXHRcdFx0XHRyZXBseS5jb2RlKDQwMCk7XG5cdFx0XHRcdHJldHVybjtcblx0XHRcdH1cblxuXHRcdFx0Y29uc3QgaGFzaCA9IGNyeXB0by5jcmVhdGVIYXNoKCdzaGEyNTYnKS51cGRhdGUocmVxdWVzdC5yYXdCb2R5KS5kaWdlc3QoJ2Jhc2U2NCcpO1xuXG5cdFx0XHRpZiAoaGFzaCAhPT0gZGlnZXN0VmFsdWUpIHtcblx0XHRcdFx0Ly8gSW52YWxpZCBkaWdlc3Rcblx0XHRcdFx0cmVwbHkuY29kZSg0MDEpO1xuXHRcdFx0XHRyZXR1cm47XG5cdFx0XHR9XG5cdFx0fVxuXG5cdFx0dGhpcy5xdWV1ZVNlcnZpY2UuaW5ib3gocmVxdWVzdC5ib2R5IGFzIElBY3Rpdml0eSwgc2lnbmF0dXJlKTtcblxuXHRcdHJlcGx5LmNvZGUoMjAyKTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwcml2YXRlIGFzeW5jIGZvbGxvd2Vycyhcblx0XHRyZXF1ZXN0OiBGYXN0aWZ5UmVxdWVzdDx7IFBhcmFtczogeyB1c2VyOiBzdHJpbmc7IH07IFF1ZXJ5c3RyaW5nOiB7IGN1cnNvcj86IHN0cmluZzsgcGFnZT86IHN0cmluZzsgfTsgfT4sXG5cdFx0cmVwbHk6IEZhc3RpZnlSZXBseSxcblx0KSB7XG5cdFx0aWYgKHRoaXMubWV0YS5mZWRlcmF0aW9uID09PSAnbm9uZScpIHtcblx0XHRcdHJlcGx5LmNvZGUoNDAzKTtcblx0XHRcdHJldHVybjtcblx0XHR9XG5cblx0XHRjb25zdCB1c2VySWQgPSByZXF1ZXN0LnBhcmFtcy51c2VyO1xuXG5cdFx0Y29uc3QgY3Vyc29yID0gcmVxdWVzdC5xdWVyeS5jdXJzb3I7XG5cdFx0aWYgKGN1cnNvciAhPSBudWxsICYmIHR5cGVvZiBjdXJzb3IgIT09ICdzdHJpbmcnKSB7XG5cdFx0XHRyZXBseS5jb2RlKDQwMCk7XG5cdFx0XHRyZXR1cm47XG5cdFx0fVxuXG5cdFx0Y29uc3QgcGFnZSA9IHJlcXVlc3QucXVlcnkucGFnZSA9PT0gJ3RydWUnO1xuXG5cdFx0Y29uc3QgdXNlciA9IGF3YWl0IHRoaXMudXNlcnNSZXBvc2l0b3J5LmZpbmRPbmVCeSh7XG5cdFx0XHRpZDogdXNlcklkLFxuXHRcdFx0aG9zdDogSXNOdWxsKCksXG5cdFx0fSk7XG5cblx0XHRpZiAodXNlciA9PSBudWxsKSB7XG5cdFx0XHRyZXBseS5jb2RlKDQwNCk7XG5cdFx0XHRyZXR1cm47XG5cdFx0fVxuXG5cdFx0Ly8jcmVnaW9uIENoZWNrIGZmIHZpc2liaWxpdHlcblx0XHRjb25zdCBwcm9maWxlID0gYXdhaXQgdGhpcy51c2VyUHJvZmlsZXNSZXBvc2l0b3J5LmZpbmRPbmVCeU9yRmFpbCh7IHVzZXJJZDogdXNlci5pZCB9KTtcblxuXHRcdGlmIChwcm9maWxlLmZvbGxvd2Vyc1Zpc2liaWxpdHkgPT09ICdwcml2YXRlJykge1xuXHRcdFx0cmVwbHkuY29kZSg0MDMpO1xuXHRcdFx0cmVwbHkuaGVhZGVyKCdDYWNoZS1Db250cm9sJywgJ3B1YmxpYywgbWF4LWFnZT0zMCcpO1xuXHRcdFx0cmV0dXJuO1xuXHRcdH0gZWxzZSBpZiAocHJvZmlsZS5mb2xsb3dlcnNWaXNpYmlsaXR5ID09PSAnZm9sbG93ZXJzJykge1xuXHRcdFx0cmVwbHkuY29kZSg0MDMpO1xuXHRcdFx0cmVwbHkuaGVhZGVyKCdDYWNoZS1Db250cm9sJywgJ3B1YmxpYywgbWF4LWFnZT0zMCcpO1xuXHRcdFx0cmV0dXJuO1xuXHRcdH1cblx0XHQvLyNlbmRyZWdpb25cblxuXHRcdGNvbnN0IGxpbWl0ID0gMTA7XG5cdFx0Y29uc3QgcGFydE9mID0gYCR7dGhpcy5jb25maWcudXJsfS91c2Vycy8ke3VzZXJJZH0vZm9sbG93ZXJzYDtcblxuXHRcdGlmIChwYWdlKSB7XG5cdFx0XHRjb25zdCBxdWVyeSA9IHtcblx0XHRcdFx0Zm9sbG93ZWVJZDogdXNlci5pZCxcblx0XHRcdH0gYXMgRmluZE9wdGlvbnNXaGVyZTxNaUZvbGxvd2luZz47XG5cblx0XHRcdC8vIOOCq+ODvOOCveODq+OBjOaMh+WumuOBleOCjOOBpuOBhOOCi+WgtOWQiFxuXHRcdFx0aWYgKGN1cnNvcikge1xuXHRcdFx0XHRxdWVyeS5pZCA9IExlc3NUaGFuKGN1cnNvcik7XG5cdFx0XHR9XG5cblx0XHRcdC8vIEdldCBmb2xsb3dlcnNcblx0XHRcdGNvbnN0IGZvbGxvd2luZ3MgPSBhd2FpdCB0aGlzLmZvbGxvd2luZ3NSZXBvc2l0b3J5LmZpbmQoe1xuXHRcdFx0XHR3aGVyZTogcXVlcnksXG5cdFx0XHRcdHRha2U6IGxpbWl0ICsgMSxcblx0XHRcdFx0b3JkZXI6IHsgaWQ6IC0xIH0sXG5cdFx0XHR9KTtcblxuXHRcdFx0Ly8g44CM5qyh44Gu44Oa44O844K444CN44GM44GC44KL44GL44Gp44GG44GLXG5cdFx0XHRjb25zdCBpblN0b2NrID0gZm9sbG93aW5ncy5sZW5ndGggPT09IGxpbWl0ICsgMTtcblx0XHRcdGlmIChpblN0b2NrKSBmb2xsb3dpbmdzLnBvcCgpO1xuXG5cdFx0XHRjb25zdCByZW5kZXJlZEZvbGxvd2VycyA9IGF3YWl0IFByb21pc2UuYWxsKGZvbGxvd2luZ3MubWFwKGZvbGxvd2luZyA9PiB0aGlzLmFwUmVuZGVyZXJTZXJ2aWNlLnJlbmRlckZvbGxvd1VzZXIoZm9sbG93aW5nLmZvbGxvd2VySWQpKSk7XG5cdFx0XHRjb25zdCByZW5kZXJlZCA9IHRoaXMuYXBSZW5kZXJlclNlcnZpY2UucmVuZGVyT3JkZXJlZENvbGxlY3Rpb25QYWdlKFxuXHRcdFx0XHRgJHtwYXJ0T2Z9PyR7dXJsLnF1ZXJ5KHtcblx0XHRcdFx0XHRwYWdlOiAndHJ1ZScsXG5cdFx0XHRcdFx0Y3Vyc29yLFxuXHRcdFx0XHR9KX1gLFxuXHRcdFx0XHR1c2VyLmZvbGxvd2Vyc0NvdW50LCByZW5kZXJlZEZvbGxvd2VycywgcGFydE9mLFxuXHRcdFx0XHR1bmRlZmluZWQsXG5cdFx0XHRcdGluU3RvY2sgPyBgJHtwYXJ0T2Z9PyR7dXJsLnF1ZXJ5KHtcblx0XHRcdFx0XHRwYWdlOiAndHJ1ZScsXG5cdFx0XHRcdFx0Y3Vyc29yOiBmb2xsb3dpbmdzLmF0KC0xKSEuaWQsXG5cdFx0XHRcdH0pfWAgOiB1bmRlZmluZWQsXG5cdFx0XHQpO1xuXG5cdFx0XHR0aGlzLnNldFJlc3BvbnNlVHlwZShyZXF1ZXN0LCByZXBseSk7XG5cdFx0XHRyZXR1cm4gKHRoaXMuYXBSZW5kZXJlclNlcnZpY2UuYWRkQ29udGV4dChyZW5kZXJlZCkpO1xuXHRcdH0gZWxzZSB7XG5cdFx0XHQvLyBpbmRleCBwYWdlXG5cdFx0XHRjb25zdCByZW5kZXJlZCA9IHRoaXMuYXBSZW5kZXJlclNlcnZpY2UucmVuZGVyT3JkZXJlZENvbGxlY3Rpb24oXG5cdFx0XHRcdHBhcnRPZixcblx0XHRcdFx0dXNlci5mb2xsb3dlcnNDb3VudCxcblx0XHRcdFx0YCR7cGFydE9mfT9wYWdlPXRydWVgLFxuXHRcdFx0KTtcblx0XHRcdHJlcGx5LmhlYWRlcignQ2FjaGUtQ29udHJvbCcsICdwdWJsaWMsIG1heC1hZ2U9MTgwJyk7XG5cdFx0XHR0aGlzLnNldFJlc3BvbnNlVHlwZShyZXF1ZXN0LCByZXBseSk7XG5cdFx0XHRyZXR1cm4gKHRoaXMuYXBSZW5kZXJlclNlcnZpY2UuYWRkQ29udGV4dChyZW5kZXJlZCkpO1xuXHRcdH1cblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwcml2YXRlIGFzeW5jIGZvbGxvd2luZyhcblx0XHRyZXF1ZXN0OiBGYXN0aWZ5UmVxdWVzdDx7IFBhcmFtczogeyB1c2VyOiBzdHJpbmc7IH07IFF1ZXJ5c3RyaW5nOiB7IGN1cnNvcj86IHN0cmluZzsgcGFnZT86IHN0cmluZzsgfTsgfT4sXG5cdFx0cmVwbHk6IEZhc3RpZnlSZXBseSxcblx0KSB7XG5cdFx0aWYgKHRoaXMubWV0YS5mZWRlcmF0aW9uID09PSAnbm9uZScpIHtcblx0XHRcdHJlcGx5LmNvZGUoNDAzKTtcblx0XHRcdHJldHVybjtcblx0XHR9XG5cblx0XHRjb25zdCB1c2VySWQgPSByZXF1ZXN0LnBhcmFtcy51c2VyO1xuXG5cdFx0Y29uc3QgY3Vyc29yID0gcmVxdWVzdC5xdWVyeS5jdXJzb3I7XG5cdFx0aWYgKGN1cnNvciAhPSBudWxsICYmIHR5cGVvZiBjdXJzb3IgIT09ICdzdHJpbmcnKSB7XG5cdFx0XHRyZXBseS5jb2RlKDQwMCk7XG5cdFx0XHRyZXR1cm47XG5cdFx0fVxuXG5cdFx0Y29uc3QgcGFnZSA9IHJlcXVlc3QucXVlcnkucGFnZSA9PT0gJ3RydWUnO1xuXG5cdFx0Y29uc3QgdXNlciA9IGF3YWl0IHRoaXMudXNlcnNSZXBvc2l0b3J5LmZpbmRPbmVCeSh7XG5cdFx0XHRpZDogdXNlcklkLFxuXHRcdFx0aG9zdDogSXNOdWxsKCksXG5cdFx0fSk7XG5cblx0XHRpZiAodXNlciA9PSBudWxsKSB7XG5cdFx0XHRyZXBseS5jb2RlKDQwNCk7XG5cdFx0XHRyZXR1cm47XG5cdFx0fVxuXG5cdFx0Ly8jcmVnaW9uIENoZWNrIGZmIHZpc2liaWxpdHlcblx0XHRjb25zdCBwcm9maWxlID0gYXdhaXQgdGhpcy51c2VyUHJvZmlsZXNSZXBvc2l0b3J5LmZpbmRPbmVCeU9yRmFpbCh7IHVzZXJJZDogdXNlci5pZCB9KTtcblxuXHRcdGlmIChwcm9maWxlLmZvbGxvd2luZ1Zpc2liaWxpdHkgPT09ICdwcml2YXRlJykge1xuXHRcdFx0cmVwbHkuY29kZSg0MDMpO1xuXHRcdFx0cmVwbHkuaGVhZGVyKCdDYWNoZS1Db250cm9sJywgJ3B1YmxpYywgbWF4LWFnZT0zMCcpO1xuXHRcdFx0cmV0dXJuO1xuXHRcdH0gZWxzZSBpZiAocHJvZmlsZS5mb2xsb3dpbmdWaXNpYmlsaXR5ID09PSAnZm9sbG93ZXJzJykge1xuXHRcdFx0cmVwbHkuY29kZSg0MDMpO1xuXHRcdFx0cmVwbHkuaGVhZGVyKCdDYWNoZS1Db250cm9sJywgJ3B1YmxpYywgbWF4LWFnZT0zMCcpO1xuXHRcdFx0cmV0dXJuO1xuXHRcdH1cblx0XHQvLyNlbmRyZWdpb25cblxuXHRcdGNvbnN0IGxpbWl0ID0gMTA7XG5cdFx0Y29uc3QgcGFydE9mID0gYCR7dGhpcy5jb25maWcudXJsfS91c2Vycy8ke3VzZXJJZH0vZm9sbG93aW5nYDtcblxuXHRcdGlmIChwYWdlKSB7XG5cdFx0XHRjb25zdCBxdWVyeSA9IHtcblx0XHRcdFx0Zm9sbG93ZXJJZDogdXNlci5pZCxcblx0XHRcdH0gYXMgRmluZE9wdGlvbnNXaGVyZTxNaUZvbGxvd2luZz47XG5cblx0XHRcdC8vIOOCq+ODvOOCveODq+OBjOaMh+WumuOBleOCjOOBpuOBhOOCi+WgtOWQiFxuXHRcdFx0aWYgKGN1cnNvcikge1xuXHRcdFx0XHRxdWVyeS5pZCA9IExlc3NUaGFuKGN1cnNvcik7XG5cdFx0XHR9XG5cblx0XHRcdC8vIEdldCBmb2xsb3dpbmdzXG5cdFx0XHRjb25zdCBmb2xsb3dpbmdzID0gYXdhaXQgdGhpcy5mb2xsb3dpbmdzUmVwb3NpdG9yeS5maW5kKHtcblx0XHRcdFx0d2hlcmU6IHF1ZXJ5LFxuXHRcdFx0XHR0YWtlOiBsaW1pdCArIDEsXG5cdFx0XHRcdG9yZGVyOiB7IGlkOiAtMSB9LFxuXHRcdFx0fSk7XG5cblx0XHRcdC8vIOOAjOasoeOBruODmuODvOOCuOOAjeOBjOOBguOCi+OBi+OBqeOBhuOBi1xuXHRcdFx0Y29uc3QgaW5TdG9jayA9IGZvbGxvd2luZ3MubGVuZ3RoID09PSBsaW1pdCArIDE7XG5cdFx0XHRpZiAoaW5TdG9jaykgZm9sbG93aW5ncy5wb3AoKTtcblxuXHRcdFx0Y29uc3QgcmVuZGVyZWRGb2xsb3dlZXMgPSBhd2FpdCBQcm9taXNlLmFsbChmb2xsb3dpbmdzLm1hcChmb2xsb3dpbmcgPT4gdGhpcy5hcFJlbmRlcmVyU2VydmljZS5yZW5kZXJGb2xsb3dVc2VyKGZvbGxvd2luZy5mb2xsb3dlZUlkKSkpO1xuXHRcdFx0Y29uc3QgcmVuZGVyZWQgPSB0aGlzLmFwUmVuZGVyZXJTZXJ2aWNlLnJlbmRlck9yZGVyZWRDb2xsZWN0aW9uUGFnZShcblx0XHRcdFx0YCR7cGFydE9mfT8ke3VybC5xdWVyeSh7XG5cdFx0XHRcdFx0cGFnZTogJ3RydWUnLFxuXHRcdFx0XHRcdGN1cnNvcixcblx0XHRcdFx0fSl9YCxcblx0XHRcdFx0dXNlci5mb2xsb3dpbmdDb3VudCwgcmVuZGVyZWRGb2xsb3dlZXMsIHBhcnRPZixcblx0XHRcdFx0dW5kZWZpbmVkLFxuXHRcdFx0XHRpblN0b2NrID8gYCR7cGFydE9mfT8ke3VybC5xdWVyeSh7XG5cdFx0XHRcdFx0cGFnZTogJ3RydWUnLFxuXHRcdFx0XHRcdGN1cnNvcjogZm9sbG93aW5ncy5hdCgtMSkhLmlkLFxuXHRcdFx0XHR9KX1gIDogdW5kZWZpbmVkLFxuXHRcdFx0KTtcblxuXHRcdFx0dGhpcy5zZXRSZXNwb25zZVR5cGUocmVxdWVzdCwgcmVwbHkpO1xuXHRcdFx0cmV0dXJuICh0aGlzLmFwUmVuZGVyZXJTZXJ2aWNlLmFkZENvbnRleHQocmVuZGVyZWQpKTtcblx0XHR9IGVsc2Uge1xuXHRcdFx0Ly8gaW5kZXggcGFnZVxuXHRcdFx0Y29uc3QgcmVuZGVyZWQgPSB0aGlzLmFwUmVuZGVyZXJTZXJ2aWNlLnJlbmRlck9yZGVyZWRDb2xsZWN0aW9uKFxuXHRcdFx0XHRwYXJ0T2YsXG5cdFx0XHRcdHVzZXIuZm9sbG93aW5nQ291bnQsXG5cdFx0XHRcdGAke3BhcnRPZn0/cGFnZT10cnVlYCxcblx0XHRcdCk7XG5cdFx0XHRyZXBseS5oZWFkZXIoJ0NhY2hlLUNvbnRyb2wnLCAncHVibGljLCBtYXgtYWdlPTE4MCcpO1xuXHRcdFx0dGhpcy5zZXRSZXNwb25zZVR5cGUocmVxdWVzdCwgcmVwbHkpO1xuXHRcdFx0cmV0dXJuICh0aGlzLmFwUmVuZGVyZXJTZXJ2aWNlLmFkZENvbnRleHQocmVuZGVyZWQpKTtcblx0XHR9XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHJpdmF0ZSBhc3luYyBmZWF0dXJlZChyZXF1ZXN0OiBGYXN0aWZ5UmVxdWVzdDx7IFBhcmFtczogeyB1c2VyOiBzdHJpbmc7IH07IH0+LCByZXBseTogRmFzdGlmeVJlcGx5KSB7XG5cdFx0aWYgKHRoaXMubWV0YS5mZWRlcmF0aW9uID09PSAnbm9uZScpIHtcblx0XHRcdHJlcGx5LmNvZGUoNDAzKTtcblx0XHRcdHJldHVybjtcblx0XHR9XG5cblx0XHRjb25zdCB1c2VySWQgPSByZXF1ZXN0LnBhcmFtcy51c2VyO1xuXG5cdFx0Y29uc3QgdXNlciA9IGF3YWl0IHRoaXMudXNlcnNSZXBvc2l0b3J5LmZpbmRPbmVCeSh7XG5cdFx0XHRpZDogdXNlcklkLFxuXHRcdFx0aG9zdDogSXNOdWxsKCksXG5cdFx0fSk7XG5cblx0XHRpZiAodXNlciA9PSBudWxsKSB7XG5cdFx0XHRyZXBseS5jb2RlKDQwNCk7XG5cdFx0XHRyZXR1cm47XG5cdFx0fVxuXG5cdFx0Y29uc3QgcGluaW5ncyA9IGF3YWl0IHRoaXMudXNlck5vdGVQaW5pbmdzUmVwb3NpdG9yeS5maW5kKHtcblx0XHRcdHdoZXJlOiB7IHVzZXJJZDogdXNlci5pZCB9LFxuXHRcdFx0b3JkZXI6IHsgaWQ6ICdERVNDJyB9LFxuXHRcdH0pO1xuXG5cdFx0Y29uc3QgcGlubmVkTm90ZXMgPSAoYXdhaXQgUHJvbWlzZS5hbGwocGluaW5ncy5tYXAocGluaW5nID0+XG5cdFx0XHR0aGlzLm5vdGVzUmVwb3NpdG9yeS5maW5kT25lQnlPckZhaWwoeyBpZDogcGluaW5nLm5vdGVJZCB9KSkpKVxuXHRcdFx0LmZpbHRlcihub3RlID0+ICFub3RlLmxvY2FsT25seSAmJiBbJ3B1YmxpYycsICdob21lJ10uaW5jbHVkZXMobm90ZS52aXNpYmlsaXR5KSk7XG5cblx0XHRjb25zdCByZW5kZXJlZE5vdGVzID0gYXdhaXQgUHJvbWlzZS5hbGwocGlubmVkTm90ZXMubWFwKG5vdGUgPT4gdGhpcy5hcFJlbmRlcmVyU2VydmljZS5yZW5kZXJOb3RlKG5vdGUpKSk7XG5cblx0XHRjb25zdCByZW5kZXJlZCA9IHRoaXMuYXBSZW5kZXJlclNlcnZpY2UucmVuZGVyT3JkZXJlZENvbGxlY3Rpb24oXG5cdFx0XHRgJHt0aGlzLmNvbmZpZy51cmx9L3VzZXJzLyR7dXNlcklkfS9jb2xsZWN0aW9ucy9mZWF0dXJlZGAsXG5cdFx0XHRyZW5kZXJlZE5vdGVzLmxlbmd0aCxcblx0XHRcdHVuZGVmaW5lZCxcblx0XHRcdHVuZGVmaW5lZCxcblx0XHRcdHJlbmRlcmVkTm90ZXMsXG5cdFx0KTtcblxuXHRcdHJlcGx5LmhlYWRlcignQ2FjaGUtQ29udHJvbCcsICdwdWJsaWMsIG1heC1hZ2U9MTgwJyk7XG5cdFx0dGhpcy5zZXRSZXNwb25zZVR5cGUocmVxdWVzdCwgcmVwbHkpO1xuXHRcdHJldHVybiAodGhpcy5hcFJlbmRlcmVyU2VydmljZS5hZGRDb250ZXh0KHJlbmRlcmVkKSk7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHJpdmF0ZSBhc3luYyBvdXRib3goXG5cdFx0cmVxdWVzdDogRmFzdGlmeVJlcXVlc3Q8e1xuXHRcdFx0UGFyYW1zOiB7IHVzZXI6IHN0cmluZzsgfTtcblx0XHRcdFF1ZXJ5c3RyaW5nOiB7IHNpbmNlX2lkPzogc3RyaW5nOyB1bnRpbF9pZD86IHN0cmluZzsgcGFnZT86IHN0cmluZzsgfTtcblx0XHR9Pixcblx0XHRyZXBseTogRmFzdGlmeVJlcGx5LFxuXHQpIHtcblx0XHRpZiAodGhpcy5tZXRhLmZlZGVyYXRpb24gPT09ICdub25lJykge1xuXHRcdFx0cmVwbHkuY29kZSg0MDMpO1xuXHRcdFx0cmV0dXJuO1xuXHRcdH1cblxuXHRcdGNvbnN0IHVzZXJJZCA9IHJlcXVlc3QucGFyYW1zLnVzZXI7XG5cblx0XHRjb25zdCBzaW5jZUlkID0gcmVxdWVzdC5xdWVyeS5zaW5jZV9pZDtcblx0XHRpZiAoc2luY2VJZCAhPSBudWxsICYmIHR5cGVvZiBzaW5jZUlkICE9PSAnc3RyaW5nJykge1xuXHRcdFx0cmVwbHkuY29kZSg0MDApO1xuXHRcdFx0cmV0dXJuO1xuXHRcdH1cblxuXHRcdGNvbnN0IHVudGlsSWQgPSByZXF1ZXN0LnF1ZXJ5LnVudGlsX2lkO1xuXHRcdGlmICh1bnRpbElkICE9IG51bGwgJiYgdHlwZW9mIHVudGlsSWQgIT09ICdzdHJpbmcnKSB7XG5cdFx0XHRyZXBseS5jb2RlKDQwMCk7XG5cdFx0XHRyZXR1cm47XG5cdFx0fVxuXG5cdFx0Y29uc3QgcGFnZSA9IHJlcXVlc3QucXVlcnkucGFnZSA9PT0gJ3RydWUnO1xuXG5cdFx0aWYgKGNvdW50SWYoeCA9PiB4ICE9IG51bGwsIFtzaW5jZUlkLCB1bnRpbElkXSkgPiAxKSB7XG5cdFx0XHRyZXBseS5jb2RlKDQwMCk7XG5cdFx0XHRyZXR1cm47XG5cdFx0fVxuXG5cdFx0Y29uc3QgdXNlciA9IGF3YWl0IHRoaXMudXNlcnNSZXBvc2l0b3J5LmZpbmRPbmVCeSh7XG5cdFx0XHRpZDogdXNlcklkLFxuXHRcdFx0aG9zdDogSXNOdWxsKCksXG5cdFx0fSk7XG5cblx0XHRpZiAodXNlciA9PSBudWxsKSB7XG5cdFx0XHRyZXBseS5jb2RlKDQwNCk7XG5cdFx0XHRyZXR1cm47XG5cdFx0fVxuXG5cdFx0Y29uc3QgbGltaXQgPSAyMDtcblx0XHRjb25zdCBwYXJ0T2YgPSBgJHt0aGlzLmNvbmZpZy51cmx9L3VzZXJzLyR7dXNlcklkfS9vdXRib3hgO1xuXG5cdFx0aWYgKHBhZ2UpIHtcblx0XHRcdGNvbnN0IG5vdGVzID0gdGhpcy5tZXRhLmVuYWJsZUZhbm91dFRpbWVsaW5lID8gYXdhaXQgdGhpcy5mYW5vdXRUaW1lbGluZUVuZHBvaW50U2VydmljZS5nZXRNaU5vdGVzKHtcblx0XHRcdFx0c2luY2VJZDogc2luY2VJZCA/PyBudWxsLFxuXHRcdFx0XHR1bnRpbElkOiB1bnRpbElkID8/IG51bGwsXG5cdFx0XHRcdGxpbWl0OiBsaW1pdCxcblx0XHRcdFx0YWxsb3dQYXJ0aWFsOiBmYWxzZSwgLy8gUG9zc2libHkgdHJ1ZT8gSURLIGl0J3MgT0sgZm9yIG9yZGVyZWQgY29sbGVjdGlvbi5cblx0XHRcdFx0bWU6IG51bGwsXG5cdFx0XHRcdHJlZGlzVGltZWxpbmVzOiBbXG5cdFx0XHRcdFx0YHVzZXJUaW1lbGluZToke3VzZXIuaWR9YCxcblx0XHRcdFx0XHRgdXNlclRpbWVsaW5lV2l0aFJlcGxpZXM6JHt1c2VyLmlkfWAsXG5cdFx0XHRcdF0sXG5cdFx0XHRcdHVzZURiRmFsbGJhY2s6IHRydWUsXG5cdFx0XHRcdGlnbm9yZUF1dGhvckZyb21NdXRlOiB0cnVlLFxuXHRcdFx0XHRleGNsdWRlUHVyZVJlbm90ZXM6IGZhbHNlLFxuXHRcdFx0XHRub3RlRmlsdGVyOiAobm90ZSkgPT4ge1xuXHRcdFx0XHRcdGlmIChub3RlLnZpc2liaWxpdHkgIT09ICdob21lJyAmJiBub3RlLnZpc2liaWxpdHkgIT09ICdwdWJsaWMnKSByZXR1cm4gZmFsc2U7XG5cdFx0XHRcdFx0aWYgKG5vdGUubG9jYWxPbmx5KSByZXR1cm4gZmFsc2U7XG5cdFx0XHRcdFx0cmV0dXJuIHRydWU7XG5cdFx0XHRcdH0sXG5cdFx0XHRcdGRiRmFsbGJhY2s6IGFzeW5jICh1bnRpbElkLCBzaW5jZUlkLCBsaW1pdCkgPT4ge1xuXHRcdFx0XHRcdHJldHVybiBhd2FpdCB0aGlzLmdldFVzZXJOb3Rlc0Zyb21EYih7XG5cdFx0XHRcdFx0XHR1bnRpbElkLFxuXHRcdFx0XHRcdFx0c2luY2VJZCxcblx0XHRcdFx0XHRcdGxpbWl0LFxuXHRcdFx0XHRcdFx0dXNlcklkOiB1c2VyLmlkLFxuXHRcdFx0XHRcdH0pO1xuXHRcdFx0XHR9LFxuXHRcdFx0fSkgOiBhd2FpdCB0aGlzLmdldFVzZXJOb3Rlc0Zyb21EYih7XG5cdFx0XHRcdHVudGlsSWQ6IHVudGlsSWQgPz8gbnVsbCxcblx0XHRcdFx0c2luY2VJZDogc2luY2VJZCA/PyBudWxsLFxuXHRcdFx0XHRsaW1pdCxcblx0XHRcdFx0dXNlcklkOiB1c2VyLmlkLFxuXHRcdFx0fSk7XG5cblx0XHRcdGlmIChzaW5jZUlkKSBub3Rlcy5yZXZlcnNlKCk7XG5cblx0XHRcdGNvbnN0IGFjdGl2aXRpZXMgPSBhd2FpdCBQcm9taXNlLmFsbChub3Rlcy5tYXAobm90ZSA9PiB0aGlzLnBhY2tBY3Rpdml0eShub3RlKSkpO1xuXHRcdFx0Y29uc3QgcmVuZGVyZWQgPSB0aGlzLmFwUmVuZGVyZXJTZXJ2aWNlLnJlbmRlck9yZGVyZWRDb2xsZWN0aW9uUGFnZShcblx0XHRcdFx0YCR7cGFydE9mfT8ke3VybC5xdWVyeSh7XG5cdFx0XHRcdFx0cGFnZTogJ3RydWUnLFxuXHRcdFx0XHRcdHNpbmNlX2lkOiBzaW5jZUlkLFxuXHRcdFx0XHRcdHVudGlsX2lkOiB1bnRpbElkLFxuXHRcdFx0XHR9KX1gLFxuXHRcdFx0XHR1c2VyLm5vdGVzQ291bnQsIGFjdGl2aXRpZXMsIHBhcnRPZixcblx0XHRcdFx0bm90ZXMubGVuZ3RoID8gYCR7cGFydE9mfT8ke3VybC5xdWVyeSh7XG5cdFx0XHRcdFx0cGFnZTogJ3RydWUnLFxuXHRcdFx0XHRcdHNpbmNlX2lkOiBub3Rlc1swXS5pZCxcblx0XHRcdFx0fSl9YCA6IHVuZGVmaW5lZCxcblx0XHRcdFx0bm90ZXMubGVuZ3RoID8gYCR7cGFydE9mfT8ke3VybC5xdWVyeSh7XG5cdFx0XHRcdFx0cGFnZTogJ3RydWUnLFxuXHRcdFx0XHRcdHVudGlsX2lkOiBub3Rlcy5hdCgtMSkhLmlkLFxuXHRcdFx0XHR9KX1gIDogdW5kZWZpbmVkLFxuXHRcdFx0KTtcblxuXHRcdFx0dGhpcy5zZXRSZXNwb25zZVR5cGUocmVxdWVzdCwgcmVwbHkpO1xuXHRcdFx0cmV0dXJuICh0aGlzLmFwUmVuZGVyZXJTZXJ2aWNlLmFkZENvbnRleHQocmVuZGVyZWQpKTtcblx0XHR9IGVsc2Uge1xuXHRcdFx0Ly8gaW5kZXggcGFnZVxuXHRcdFx0Y29uc3QgcmVuZGVyZWQgPSB0aGlzLmFwUmVuZGVyZXJTZXJ2aWNlLnJlbmRlck9yZGVyZWRDb2xsZWN0aW9uKFxuXHRcdFx0XHRwYXJ0T2YsXG5cdFx0XHRcdHVzZXIubm90ZXNDb3VudCxcblx0XHRcdFx0YCR7cGFydE9mfT9wYWdlPXRydWVgLFxuXHRcdFx0XHRgJHtwYXJ0T2Z9P3BhZ2U9dHJ1ZSZzaW5jZV9pZD0wMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDBgLFxuXHRcdFx0KTtcblx0XHRcdHJlcGx5LmhlYWRlcignQ2FjaGUtQ29udHJvbCcsICdwdWJsaWMsIG1heC1hZ2U9MTgwJyk7XG5cdFx0XHR0aGlzLnNldFJlc3BvbnNlVHlwZShyZXF1ZXN0LCByZXBseSk7XG5cdFx0XHRyZXR1cm4gKHRoaXMuYXBSZW5kZXJlclNlcnZpY2UuYWRkQ29udGV4dChyZW5kZXJlZCkpO1xuXHRcdH1cblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwcml2YXRlIGFzeW5jIGdldFVzZXJOb3Rlc0Zyb21EYihwczoge1xuXHRcdHVudGlsSWQ6IHN0cmluZyB8IG51bGwsXG5cdFx0c2luY2VJZDogc3RyaW5nIHwgbnVsbCxcblx0XHRsaW1pdDogbnVtYmVyLFxuXHRcdHVzZXJJZDogTWlVc2VyWydpZCddLFxuXHR9KSB7XG5cdFx0cmV0dXJuIGF3YWl0IHRoaXMucXVlcnlTZXJ2aWNlLm1ha2VQYWdpbmF0aW9uUXVlcnkodGhpcy5ub3Rlc1JlcG9zaXRvcnkuY3JlYXRlUXVlcnlCdWlsZGVyKCdub3RlJyksIHBzLnNpbmNlSWQsIHBzLnVudGlsSWQpXG5cdFx0XHQuYW5kV2hlcmUoJ25vdGUudXNlcklkID0gOnVzZXJJZCcsIHsgdXNlcklkOiBwcy51c2VySWQgfSlcblx0XHRcdC5hbmRXaGVyZShuZXcgQnJhY2tldHMocWIgPT4ge1xuXHRcdFx0XHRxYlxuXHRcdFx0XHRcdC53aGVyZSgnbm90ZS52aXNpYmlsaXR5ID0gXFwncHVibGljXFwnJylcblx0XHRcdFx0XHQub3JXaGVyZSgnbm90ZS52aXNpYmlsaXR5ID0gXFwnaG9tZVxcJycpO1xuXHRcdFx0fSkpXG5cdFx0XHQuYW5kV2hlcmUoJ25vdGUubG9jYWxPbmx5ID0gRkFMU0UnKVxuXHRcdFx0LmxpbWl0KHBzLmxpbWl0KVxuXHRcdFx0LmdldE1hbnkoKTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwcml2YXRlIGFzeW5jIHVzZXJJbmZvKHJlcXVlc3Q6IEZhc3RpZnlSZXF1ZXN0LCByZXBseTogRmFzdGlmeVJlcGx5LCB1c2VyOiBNaVVzZXIgfCBudWxsKSB7XG5cdFx0aWYgKHRoaXMubWV0YS5mZWRlcmF0aW9uID09PSAnbm9uZScpIHtcblx0XHRcdHJlcGx5LmNvZGUoNDAzKTtcblx0XHRcdHJldHVybjtcblx0XHR9XG5cblx0XHRpZiAodXNlciA9PSBudWxsKSB7XG5cdFx0XHRyZXBseS5jb2RlKDQwNCk7XG5cdFx0XHRyZXR1cm47XG5cdFx0fVxuXG5cdFx0Ly8g44Oq44Oi44O844OI44Gg44Gj44Gf44KJ44Oq44OA44Kk44Os44Kv44OIXG5cdFx0aWYgKHVzZXIuaG9zdCAhPSBudWxsKSB7XG5cdFx0XHRpZiAodXNlci51cmkgPT0gbnVsbCB8fCB0aGlzLnV0aWxpdHlTZXJ2aWNlLmlzU2VsZkhvc3QodXNlci5ob3N0KSkge1xuXHRcdFx0XHRyZXBseS5jb2RlKDUwMCk7XG5cdFx0XHRcdHJldHVybjtcblx0XHRcdH1cblx0XHRcdHJlcGx5LnJlZGlyZWN0KHVzZXIudXJpLCAzMDEpO1xuXHRcdFx0cmV0dXJuO1xuXHRcdH1cblxuXHRcdHJlcGx5LmhlYWRlcignQ2FjaGUtQ29udHJvbCcsICdwdWJsaWMsIG1heC1hZ2U9MTgwJyk7XG5cdFx0dGhpcy5zZXRSZXNwb25zZVR5cGUocmVxdWVzdCwgcmVwbHkpO1xuXHRcdHJldHVybiAodGhpcy5hcFJlbmRlcmVyU2VydmljZS5hZGRDb250ZXh0KGF3YWl0IHRoaXMuYXBSZW5kZXJlclNlcnZpY2UucmVuZGVyUGVyc29uKHVzZXIgYXMgTWlMb2NhbFVzZXIpKSk7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGNyZWF0ZVNlcnZlcihmYXN0aWZ5OiBGYXN0aWZ5SW5zdGFuY2UsIG9wdGlvbnM6IEZhc3RpZnlQbHVnaW5PcHRpb25zLCBkb25lOiAoZXJyPzogRXJyb3IpID0+IHZvaWQpIHtcblx0XHRmYXN0aWZ5LmFkZENvbnN0cmFpbnRTdHJhdGVneSh7XG5cdFx0XHRuYW1lOiAnYXBPckh0bWwnLFxuXHRcdFx0c3RvcmFnZSgpIHtcblx0XHRcdFx0Y29uc3Qgc3RvcmUgPSB7fSBhcyBhbnk7XG5cdFx0XHRcdHJldHVybiB7XG5cdFx0XHRcdFx0Z2V0KGtleTogc3RyaW5nKSB7XG5cdFx0XHRcdFx0XHRyZXR1cm4gc3RvcmVba2V5XSA/PyBudWxsO1xuXHRcdFx0XHRcdH0sXG5cdFx0XHRcdFx0c2V0KGtleTogc3RyaW5nLCB2YWx1ZTogYW55KSB7XG5cdFx0XHRcdFx0XHRzdG9yZVtrZXldID0gdmFsdWU7XG5cdFx0XHRcdFx0fSxcblx0XHRcdFx0fTtcblx0XHRcdH0sXG5cdFx0XHRkZXJpdmVDb25zdHJhaW50KHJlcXVlc3Q6IEluY29taW5nTWVzc2FnZSkge1xuXHRcdFx0XHRjb25zdCBhY2NlcHRlZCA9IGFjY2VwdHMocmVxdWVzdCkudHlwZShbJ2h0bWwnLCBBQ1RJVklUWV9KU09OLCBMRF9KU09OXSk7XG5cdFx0XHRcdGlmIChhY2NlcHRlZCA9PT0gZmFsc2UpIHJldHVybiBudWxsO1xuXHRcdFx0XHRyZXR1cm4gYWNjZXB0ZWQgIT09ICdodG1sJyA/ICdhcCcgOiAnaHRtbCc7XG5cdFx0XHR9LFxuXHRcdH0pO1xuXG5cdFx0Y29uc3QgYWxtb3N0RGVmYXVsdEpzb25QYXJzZXI6IEZhc3RpZnlCb2R5UGFyc2VyPEJ1ZmZlcj4gPSBmdW5jdGlvbiAocmVxdWVzdCwgcmF3Qm9keSwgZG9uZSkge1xuXHRcdFx0aWYgKHJhd0JvZHkubGVuZ3RoID09PSAwKSB7XG5cdFx0XHRcdGNvbnN0IGVyciA9IG5ldyBFcnJvcignQm9keSBjYW5ub3QgYmUgZW1wdHkhJykgYXMgYW55O1xuXHRcdFx0XHRlcnIuc3RhdHVzQ29kZSA9IDQwMDtcblx0XHRcdFx0cmV0dXJuIGRvbmUoZXJyKTtcblx0XHRcdH1cblxuXHRcdFx0dHJ5IHtcblx0XHRcdFx0Y29uc3QganNvbiA9IHNlY3VyZUpzb24ucGFyc2UocmF3Qm9keS50b1N0cmluZygndXRmOCcpLCBudWxsLCB7XG5cdFx0XHRcdFx0cHJvdG9BY3Rpb246ICdpZ25vcmUnLFxuXHRcdFx0XHRcdGNvbnN0cnVjdG9yQWN0aW9uOiAnaWdub3JlJyxcblx0XHRcdFx0fSk7XG5cdFx0XHRcdGRvbmUobnVsbCwganNvbik7XG5cdFx0XHR9IGNhdGNoIChlcnI6IGFueSkge1xuXHRcdFx0XHRlcnIuc3RhdHVzQ29kZSA9IDQwMDtcblx0XHRcdFx0cmV0dXJuIGRvbmUoZXJyKTtcblx0XHRcdH1cblx0XHR9O1xuXG5cdFx0ZmFzdGlmeS5yZWdpc3RlcihmYXN0aWZ5QWNjZXB0cyk7XG5cdFx0ZmFzdGlmeS5hZGRDb250ZW50VHlwZVBhcnNlcignYXBwbGljYXRpb24vYWN0aXZpdHkranNvbicsIHsgcGFyc2VBczogJ2J1ZmZlcicgfSwgYWxtb3N0RGVmYXVsdEpzb25QYXJzZXIpO1xuXHRcdGZhc3RpZnkuYWRkQ29udGVudFR5cGVQYXJzZXIoJ2FwcGxpY2F0aW9uL2xkK2pzb24nLCB7IHBhcnNlQXM6ICdidWZmZXInIH0sIGFsbW9zdERlZmF1bHRKc29uUGFyc2VyKTtcblxuXHRcdGZhc3RpZnkuYWRkSG9vaygnb25SZXF1ZXN0JywgKHJlcXVlc3QsIHJlcGx5LCBkb25lKSA9PiB7XG5cdFx0XHRyZXBseS5oZWFkZXIoJ0FjY2Vzcy1Db250cm9sLUFsbG93LUhlYWRlcnMnLCAnQWNjZXB0Jyk7XG5cdFx0XHRyZXBseS5oZWFkZXIoJ0FjY2Vzcy1Db250cm9sLUFsbG93LU1ldGhvZHMnLCAnR0VULCBPUFRJT05TJyk7XG5cdFx0XHRyZXBseS5oZWFkZXIoJ0FjY2Vzcy1Db250cm9sLUFsbG93LU9yaWdpbicsICcqJyk7XG5cdFx0XHRyZXBseS5oZWFkZXIoJ0FjY2Vzcy1Db250cm9sLUV4cG9zZS1IZWFkZXJzJywgJ1ZhcnknKTtcblx0XHRcdGRvbmUoKTtcblx0XHR9KTtcblxuXHRcdC8vI3JlZ2lvbiBSb3V0aW5nXG5cdFx0Ly8gaW5ib3ggKGxpbWl0OiA2NGtiKVxuXHRcdGZhc3RpZnkucG9zdCgnL2luYm94JywgeyBjb25maWc6IHsgcmF3Qm9keTogdHJ1ZSB9LCBib2R5TGltaXQ6IDEwMjQgKiA2NCB9LCBhc3luYyAocmVxdWVzdCwgcmVwbHkpID0+IGF3YWl0IHRoaXMuaW5ib3gocmVxdWVzdCwgcmVwbHkpKTtcblx0XHRmYXN0aWZ5LnBvc3QoJy91c2Vycy86dXNlci9pbmJveCcsIHsgY29uZmlnOiB7IHJhd0JvZHk6IHRydWUgfSwgYm9keUxpbWl0OiAxMDI0ICogNjQgfSwgYXN5bmMgKHJlcXVlc3QsIHJlcGx5KSA9PiBhd2FpdCB0aGlzLmluYm94KHJlcXVlc3QsIHJlcGx5KSk7XG5cblx0XHQvLyBub3RlXG5cdFx0ZmFzdGlmeS5nZXQ8eyBQYXJhbXM6IHsgbm90ZTogc3RyaW5nOyB9IH0+KCcvbm90ZXMvOm5vdGUnLCB7IGNvbnN0cmFpbnRzOiB7IGFwT3JIdG1sOiAnYXAnIH0gfSwgYXN5bmMgKHJlcXVlc3QsIHJlcGx5KSA9PiB7XG5cdFx0XHR2YXJ5KHJlcGx5LnJhdywgJ0FjY2VwdCcpO1xuXG5cdFx0XHRpZiAodGhpcy5tZXRhLmZlZGVyYXRpb24gPT09ICdub25lJykge1xuXHRcdFx0XHRyZXBseS5jb2RlKDQwMyk7XG5cdFx0XHRcdHJldHVybjtcblx0XHRcdH1cblxuXHRcdFx0Y29uc3Qgbm90ZSA9IGF3YWl0IHRoaXMubm90ZXNSZXBvc2l0b3J5LmZpbmRPbmVCeSh7XG5cdFx0XHRcdGlkOiByZXF1ZXN0LnBhcmFtcy5ub3RlLFxuXHRcdFx0XHR2aXNpYmlsaXR5OiBJbihbJ3B1YmxpYycsICdob21lJ10pLFxuXHRcdFx0XHRsb2NhbE9ubHk6IGZhbHNlLFxuXHRcdFx0fSk7XG5cblx0XHRcdGlmIChub3RlID09IG51bGwpIHtcblx0XHRcdFx0cmVwbHkuY29kZSg0MDQpO1xuXHRcdFx0XHRyZXR1cm47XG5cdFx0XHR9XG5cblx0XHRcdC8vIOODquODouODvOODiOOBoOOBo+OBn+OCieODquODgOOCpOODrOOCr+ODiFxuXHRcdFx0aWYgKG5vdGUudXNlckhvc3QgIT0gbnVsbCkge1xuXHRcdFx0XHRpZiAobm90ZS51cmkgPT0gbnVsbCB8fCB0aGlzLnV0aWxpdHlTZXJ2aWNlLmlzU2VsZkhvc3Qobm90ZS51c2VySG9zdCkpIHtcblx0XHRcdFx0XHRyZXBseS5jb2RlKDUwMCk7XG5cdFx0XHRcdFx0cmV0dXJuO1xuXHRcdFx0XHR9XG5cdFx0XHRcdHJlcGx5LnJlZGlyZWN0KG5vdGUudXJpKTtcblx0XHRcdFx0cmV0dXJuO1xuXHRcdFx0fVxuXG5cdFx0XHRyZXBseS5oZWFkZXIoJ0NhY2hlLUNvbnRyb2wnLCAncHVibGljLCBtYXgtYWdlPTE4MCcpO1xuXHRcdFx0dGhpcy5zZXRSZXNwb25zZVR5cGUocmVxdWVzdCwgcmVwbHkpO1xuXHRcdFx0cmV0dXJuIHRoaXMuYXBSZW5kZXJlclNlcnZpY2UuYWRkQ29udGV4dChhd2FpdCB0aGlzLmFwUmVuZGVyZXJTZXJ2aWNlLnJlbmRlck5vdGUobm90ZSwgZmFsc2UpKTtcblx0XHR9KTtcblxuXHRcdC8vIG5vdGUgYWN0aXZpdHlcblx0XHRmYXN0aWZ5LmdldDx7IFBhcmFtczogeyBub3RlOiBzdHJpbmc7IH0gfT4oJy9ub3Rlcy86bm90ZS9hY3Rpdml0eScsIGFzeW5jIChyZXF1ZXN0LCByZXBseSkgPT4ge1xuXHRcdFx0dmFyeShyZXBseS5yYXcsICdBY2NlcHQnKTtcblxuXHRcdFx0aWYgKHRoaXMubWV0YS5mZWRlcmF0aW9uID09PSAnbm9uZScpIHtcblx0XHRcdFx0cmVwbHkuY29kZSg0MDMpO1xuXHRcdFx0XHRyZXR1cm47XG5cdFx0XHR9XG5cblx0XHRcdGNvbnN0IG5vdGUgPSBhd2FpdCB0aGlzLm5vdGVzUmVwb3NpdG9yeS5maW5kT25lQnkoe1xuXHRcdFx0XHRpZDogcmVxdWVzdC5wYXJhbXMubm90ZSxcblx0XHRcdFx0dXNlckhvc3Q6IElzTnVsbCgpLFxuXHRcdFx0XHR2aXNpYmlsaXR5OiBJbihbJ3B1YmxpYycsICdob21lJ10pLFxuXHRcdFx0XHRsb2NhbE9ubHk6IGZhbHNlLFxuXHRcdFx0fSk7XG5cblx0XHRcdGlmIChub3RlID09IG51bGwpIHtcblx0XHRcdFx0cmVwbHkuY29kZSg0MDQpO1xuXHRcdFx0XHRyZXR1cm47XG5cdFx0XHR9XG5cblx0XHRcdHJlcGx5LmhlYWRlcignQ2FjaGUtQ29udHJvbCcsICdwdWJsaWMsIG1heC1hZ2U9MTgwJyk7XG5cdFx0XHR0aGlzLnNldFJlc3BvbnNlVHlwZShyZXF1ZXN0LCByZXBseSk7XG5cdFx0XHRyZXR1cm4gKHRoaXMuYXBSZW5kZXJlclNlcnZpY2UuYWRkQ29udGV4dChhd2FpdCB0aGlzLnBhY2tBY3Rpdml0eShub3RlKSkpO1xuXHRcdH0pO1xuXG5cdFx0Ly8gb3V0Ym94XG5cdFx0ZmFzdGlmeS5nZXQ8e1xuXHRcdFx0UGFyYW1zOiB7IHVzZXI6IHN0cmluZzsgfTtcblx0XHRcdFF1ZXJ5c3RyaW5nOiB7IHNpbmNlX2lkPzogc3RyaW5nOyB1bnRpbF9pZD86IHN0cmluZzsgcGFnZT86IHN0cmluZzsgfTtcblx0XHR9PignL3VzZXJzLzp1c2VyL291dGJveCcsIGFzeW5jIChyZXF1ZXN0LCByZXBseSkgPT4gYXdhaXQgdGhpcy5vdXRib3gocmVxdWVzdCwgcmVwbHkpKTtcblxuXHRcdC8vIGZvbGxvd2Vyc1xuXHRcdGZhc3RpZnkuZ2V0PHtcblx0XHRcdFBhcmFtczogeyB1c2VyOiBzdHJpbmc7IH07XG5cdFx0XHRRdWVyeXN0cmluZzogeyBjdXJzb3I/OiBzdHJpbmc7IHBhZ2U/OiBzdHJpbmc7IH07XG5cdFx0fT4oJy91c2Vycy86dXNlci9mb2xsb3dlcnMnLCBhc3luYyAocmVxdWVzdCwgcmVwbHkpID0+IGF3YWl0IHRoaXMuZm9sbG93ZXJzKHJlcXVlc3QsIHJlcGx5KSk7XG5cblx0XHQvLyBmb2xsb3dpbmdcblx0XHRmYXN0aWZ5LmdldDx7XG5cdFx0XHRQYXJhbXM6IHsgdXNlcjogc3RyaW5nOyB9O1xuXHRcdFx0UXVlcnlzdHJpbmc6IHsgY3Vyc29yPzogc3RyaW5nOyBwYWdlPzogc3RyaW5nOyB9O1xuXHRcdH0+KCcvdXNlcnMvOnVzZXIvZm9sbG93aW5nJywgYXN5bmMgKHJlcXVlc3QsIHJlcGx5KSA9PiBhd2FpdCB0aGlzLmZvbGxvd2luZyhyZXF1ZXN0LCByZXBseSkpO1xuXG5cdFx0Ly8gZmVhdHVyZWRcblx0XHRmYXN0aWZ5LmdldDx7IFBhcmFtczogeyB1c2VyOiBzdHJpbmc7IH07IH0+KCcvdXNlcnMvOnVzZXIvY29sbGVjdGlvbnMvZmVhdHVyZWQnLCBhc3luYyAocmVxdWVzdCwgcmVwbHkpID0+IGF3YWl0IHRoaXMuZmVhdHVyZWQocmVxdWVzdCwgcmVwbHkpKTtcblxuXHRcdC8vIHB1YmxpY2tleVxuXHRcdGZhc3RpZnkuZ2V0PHsgUGFyYW1zOiB7IHVzZXI6IHN0cmluZzsgfSB9PignL3VzZXJzLzp1c2VyL3B1YmxpY2tleScsIGFzeW5jIChyZXF1ZXN0LCByZXBseSkgPT4ge1xuXHRcdFx0aWYgKHRoaXMubWV0YS5mZWRlcmF0aW9uID09PSAnbm9uZScpIHtcblx0XHRcdFx0cmVwbHkuY29kZSg0MDMpO1xuXHRcdFx0XHRyZXR1cm47XG5cdFx0XHR9XG5cblx0XHRcdGNvbnN0IHVzZXJJZCA9IHJlcXVlc3QucGFyYW1zLnVzZXI7XG5cblx0XHRcdGNvbnN0IHVzZXIgPSBhd2FpdCB0aGlzLnVzZXJzUmVwb3NpdG9yeS5maW5kT25lQnkoe1xuXHRcdFx0XHRpZDogdXNlcklkLFxuXHRcdFx0XHRob3N0OiBJc051bGwoKSxcblx0XHRcdH0pO1xuXG5cdFx0XHRpZiAodXNlciA9PSBudWxsKSB7XG5cdFx0XHRcdHJlcGx5LmNvZGUoNDA0KTtcblx0XHRcdFx0cmV0dXJuO1xuXHRcdFx0fVxuXG5cdFx0XHRjb25zdCBrZXlwYWlyID0gYXdhaXQgdGhpcy51c2VyS2V5cGFpclNlcnZpY2UuZ2V0VXNlcktleXBhaXIodXNlci5pZCk7XG5cblx0XHRcdGlmICh0aGlzLnVzZXJFbnRpdHlTZXJ2aWNlLmlzTG9jYWxVc2VyKHVzZXIpKSB7XG5cdFx0XHRcdHJlcGx5LmhlYWRlcignQ2FjaGUtQ29udHJvbCcsICdwdWJsaWMsIG1heC1hZ2U9MTgwJyk7XG5cdFx0XHRcdHRoaXMuc2V0UmVzcG9uc2VUeXBlKHJlcXVlc3QsIHJlcGx5KTtcblx0XHRcdFx0cmV0dXJuICh0aGlzLmFwUmVuZGVyZXJTZXJ2aWNlLmFkZENvbnRleHQodGhpcy5hcFJlbmRlcmVyU2VydmljZS5yZW5kZXJLZXkodXNlciwga2V5cGFpcikpKTtcblx0XHRcdH0gZWxzZSB7XG5cdFx0XHRcdHJlcGx5LmNvZGUoNDAwKTtcblx0XHRcdFx0cmV0dXJuO1xuXHRcdFx0fVxuXHRcdH0pO1xuXG5cdFx0ZmFzdGlmeS5nZXQ8eyBQYXJhbXM6IHsgdXNlcjogc3RyaW5nOyB9IH0+KCcvdXNlcnMvOnVzZXInLCB7IGNvbnN0cmFpbnRzOiB7IGFwT3JIdG1sOiAnYXAnIH0gfSwgYXN5bmMgKHJlcXVlc3QsIHJlcGx5KSA9PiB7XG5cdFx0XHR2YXJ5KHJlcGx5LnJhdywgJ0FjY2VwdCcpO1xuXG5cdFx0XHRpZiAodGhpcy5tZXRhLmZlZGVyYXRpb24gPT09ICdub25lJykge1xuXHRcdFx0XHRyZXBseS5jb2RlKDQwMyk7XG5cdFx0XHRcdHJldHVybjtcblx0XHRcdH1cblxuXHRcdFx0Y29uc3QgdXNlcklkID0gcmVxdWVzdC5wYXJhbXMudXNlcjtcblxuXHRcdFx0Y29uc3QgdXNlciA9IGF3YWl0IHRoaXMudXNlcnNSZXBvc2l0b3J5LmZpbmRPbmVCeSh7XG5cdFx0XHRcdGlkOiB1c2VySWQsXG5cdFx0XHRcdGlzU3VzcGVuZGVkOiBmYWxzZSxcblx0XHRcdH0pO1xuXG5cdFx0XHRyZXR1cm4gYXdhaXQgdGhpcy51c2VySW5mbyhyZXF1ZXN0LCByZXBseSwgdXNlcik7XG5cdFx0fSk7XG5cblx0XHRmYXN0aWZ5LmdldDx7IFBhcmFtczogeyBhY2N0OiBzdHJpbmc7IH0gfT4oJy9AOmFjY3QnLCB7IGNvbnN0cmFpbnRzOiB7IGFwT3JIdG1sOiAnYXAnIH0gfSwgYXN5bmMgKHJlcXVlc3QsIHJlcGx5KSA9PiB7XG5cdFx0XHR2YXJ5KHJlcGx5LnJhdywgJ0FjY2VwdCcpO1xuXG5cdFx0XHRpZiAodGhpcy5tZXRhLmZlZGVyYXRpb24gPT09ICdub25lJykge1xuXHRcdFx0XHRyZXBseS5jb2RlKDQwMyk7XG5cdFx0XHRcdHJldHVybjtcblx0XHRcdH1cblxuXHRcdFx0Y29uc3QgYWNjdCA9IEFjY3QucGFyc2UocmVxdWVzdC5wYXJhbXMuYWNjdCk7XG5cblx0XHRcdGNvbnN0IHVzZXIgPSBhd2FpdCB0aGlzLnVzZXJzUmVwb3NpdG9yeS5maW5kT25lQnkoe1xuXHRcdFx0XHR1c2VybmFtZUxvd2VyOiBhY2N0LnVzZXJuYW1lLnRvTG93ZXJDYXNlKCksXG5cdFx0XHRcdGhvc3Q6IGFjY3QuaG9zdCA/PyBJc051bGwoKSxcblx0XHRcdFx0aXNTdXNwZW5kZWQ6IGZhbHNlLFxuXHRcdFx0fSk7XG5cblx0XHRcdHJldHVybiBhd2FpdCB0aGlzLnVzZXJJbmZvKHJlcXVlc3QsIHJlcGx5LCB1c2VyKTtcblx0XHR9KTtcblx0XHQvLyNlbmRyZWdpb25cblxuXHRcdC8vIGVtb2ppXG5cdFx0ZmFzdGlmeS5nZXQ8eyBQYXJhbXM6IHsgZW1vamk6IHN0cmluZzsgfSB9PignL2Vtb2ppcy86ZW1vamknLCBhc3luYyAocmVxdWVzdCwgcmVwbHkpID0+IHtcblx0XHRcdGlmICh0aGlzLm1ldGEuZmVkZXJhdGlvbiA9PT0gJ25vbmUnKSB7XG5cdFx0XHRcdHJlcGx5LmNvZGUoNDAzKTtcblx0XHRcdFx0cmV0dXJuO1xuXHRcdFx0fVxuXG5cdFx0XHRjb25zdCBlbW9qaSA9IGF3YWl0IHRoaXMuZW1vamlzUmVwb3NpdG9yeS5maW5kT25lQnkoe1xuXHRcdFx0XHRob3N0OiBJc051bGwoKSxcblx0XHRcdFx0bmFtZTogcmVxdWVzdC5wYXJhbXMuZW1vamksXG5cdFx0XHR9KTtcblxuXHRcdFx0aWYgKGVtb2ppID09IG51bGwgfHwgZW1vamkubG9jYWxPbmx5KSB7XG5cdFx0XHRcdHJlcGx5LmNvZGUoNDA0KTtcblx0XHRcdFx0cmV0dXJuO1xuXHRcdFx0fVxuXG5cdFx0XHRyZXBseS5oZWFkZXIoJ0NhY2hlLUNvbnRyb2wnLCAncHVibGljLCBtYXgtYWdlPTE4MCcpO1xuXHRcdFx0dGhpcy5zZXRSZXNwb25zZVR5cGUocmVxdWVzdCwgcmVwbHkpO1xuXHRcdFx0cmV0dXJuICh0aGlzLmFwUmVuZGVyZXJTZXJ2aWNlLmFkZENvbnRleHQoYXdhaXQgdGhpcy5hcFJlbmRlcmVyU2VydmljZS5yZW5kZXJFbW9qaShlbW9qaSkpKTtcblx0XHR9KTtcblxuXHRcdC8vIGxpa2Vcblx0XHRmYXN0aWZ5LmdldDx7IFBhcmFtczogeyBsaWtlOiBzdHJpbmc7IH0gfT4oJy9saWtlcy86bGlrZScsIGFzeW5jIChyZXF1ZXN0LCByZXBseSkgPT4ge1xuXHRcdFx0aWYgKHRoaXMubWV0YS5mZWRlcmF0aW9uID09PSAnbm9uZScpIHtcblx0XHRcdFx0cmVwbHkuY29kZSg0MDMpO1xuXHRcdFx0XHRyZXR1cm47XG5cdFx0XHR9XG5cblx0XHRcdGNvbnN0IHJlYWN0aW9uID0gYXdhaXQgdGhpcy5ub3RlUmVhY3Rpb25zUmVwb3NpdG9yeS5maW5kT25lQnkoeyBpZDogcmVxdWVzdC5wYXJhbXMubGlrZSB9KTtcblxuXHRcdFx0aWYgKHJlYWN0aW9uID09IG51bGwpIHtcblx0XHRcdFx0cmVwbHkuY29kZSg0MDQpO1xuXHRcdFx0XHRyZXR1cm47XG5cdFx0XHR9XG5cblx0XHRcdGNvbnN0IG5vdGUgPSBhd2FpdCB0aGlzLm5vdGVzUmVwb3NpdG9yeS5maW5kT25lQnkoeyBpZDogcmVhY3Rpb24ubm90ZUlkIH0pO1xuXG5cdFx0XHRpZiAobm90ZSA9PSBudWxsKSB7XG5cdFx0XHRcdHJlcGx5LmNvZGUoNDA0KTtcblx0XHRcdFx0cmV0dXJuO1xuXHRcdFx0fVxuXG5cdFx0XHRyZXBseS5oZWFkZXIoJ0NhY2hlLUNvbnRyb2wnLCAncHVibGljLCBtYXgtYWdlPTE4MCcpO1xuXHRcdFx0dGhpcy5zZXRSZXNwb25zZVR5cGUocmVxdWVzdCwgcmVwbHkpO1xuXHRcdFx0cmV0dXJuICh0aGlzLmFwUmVuZGVyZXJTZXJ2aWNlLmFkZENvbnRleHQoYXdhaXQgdGhpcy5hcFJlbmRlcmVyU2VydmljZS5yZW5kZXJMaWtlKHJlYWN0aW9uLCBub3RlKSkpO1xuXHRcdH0pO1xuXG5cdFx0Ly8gZm9sbG93XG5cdFx0ZmFzdGlmeS5nZXQ8eyBQYXJhbXM6IHsgZm9sbG93ZXI6IHN0cmluZzsgZm9sbG93ZWU6IHN0cmluZzsgfSB9PignL2ZvbGxvd3MvOmZvbGxvd2VyLzpmb2xsb3dlZScsIGFzeW5jIChyZXF1ZXN0LCByZXBseSkgPT4ge1xuXHRcdFx0aWYgKHRoaXMubWV0YS5mZWRlcmF0aW9uID09PSAnbm9uZScpIHtcblx0XHRcdFx0cmVwbHkuY29kZSg0MDMpO1xuXHRcdFx0XHRyZXR1cm47XG5cdFx0XHR9XG5cblx0XHRcdC8vIFRoaXMgbWF5IGJlIHVzZWQgYmVmb3JlIHRoZSBmb2xsb3cgaXMgY29tcGxldGVkLCBzbyB3ZSBkbyBub3Rcblx0XHRcdC8vIGNoZWNrIGlmIHRoZSBmb2xsb3dpbmcgZXhpc3RzLlxuXG5cdFx0XHRjb25zdCBbZm9sbG93ZXIsIGZvbGxvd2VlXSA9IGF3YWl0IFByb21pc2UuYWxsKFtcblx0XHRcdFx0dGhpcy51c2Vyc1JlcG9zaXRvcnkuZmluZE9uZUJ5KHtcblx0XHRcdFx0XHRpZDogcmVxdWVzdC5wYXJhbXMuZm9sbG93ZXIsXG5cdFx0XHRcdFx0aG9zdDogSXNOdWxsKCksXG5cdFx0XHRcdH0pLFxuXHRcdFx0XHR0aGlzLnVzZXJzUmVwb3NpdG9yeS5maW5kT25lQnkoe1xuXHRcdFx0XHRcdGlkOiByZXF1ZXN0LnBhcmFtcy5mb2xsb3dlZSxcblx0XHRcdFx0XHRob3N0OiBOb3QoSXNOdWxsKCkpLFxuXHRcdFx0XHR9KSxcblx0XHRcdF0pIGFzIFtNaUxvY2FsVXNlciB8IE1pUmVtb3RlVXNlciB8IG51bGwsIE1pTG9jYWxVc2VyIHwgTWlSZW1vdGVVc2VyIHwgbnVsbF07XG5cblx0XHRcdGlmIChmb2xsb3dlciA9PSBudWxsIHx8IGZvbGxvd2VlID09IG51bGwpIHtcblx0XHRcdFx0cmVwbHkuY29kZSg0MDQpO1xuXHRcdFx0XHRyZXR1cm47XG5cdFx0XHR9XG5cblx0XHRcdHJlcGx5LmhlYWRlcignQ2FjaGUtQ29udHJvbCcsICdwdWJsaWMsIG1heC1hZ2U9MTgwJyk7XG5cdFx0XHR0aGlzLnNldFJlc3BvbnNlVHlwZShyZXF1ZXN0LCByZXBseSk7XG5cdFx0XHRyZXR1cm4gKHRoaXMuYXBSZW5kZXJlclNlcnZpY2UuYWRkQ29udGV4dCh0aGlzLmFwUmVuZGVyZXJTZXJ2aWNlLnJlbmRlckZvbGxvdyhmb2xsb3dlciwgZm9sbG93ZWUpKSk7XG5cdFx0fSk7XG5cblx0XHQvLyBmb2xsb3dcblx0XHRmYXN0aWZ5LmdldDx7IFBhcmFtczogeyBmb2xsb3dSZXF1ZXN0SWQ6IHN0cmluZzsgfSB9PignL2ZvbGxvd3MvOmZvbGxvd1JlcXVlc3RJZCcsIGFzeW5jIChyZXF1ZXN0LCByZXBseSkgPT4ge1xuXHRcdFx0aWYgKHRoaXMubWV0YS5mZWRlcmF0aW9uID09PSAnbm9uZScpIHtcblx0XHRcdFx0cmVwbHkuY29kZSg0MDMpO1xuXHRcdFx0XHRyZXR1cm47XG5cdFx0XHR9XG5cblx0XHRcdC8vIFRoaXMgbWF5IGJlIHVzZWQgYmVmb3JlIHRoZSBmb2xsb3cgaXMgY29tcGxldGVkLCBzbyB3ZSBkbyBub3Rcblx0XHRcdC8vIGNoZWNrIGlmIHRoZSBmb2xsb3dpbmcgZXhpc3RzIGFuZCBvbmx5IGNoZWNrIGlmIHRoZSBmb2xsb3cgcmVxdWVzdCBleGlzdHMuXG5cblx0XHRcdGNvbnN0IGZvbGxvd1JlcXVlc3QgPSBhd2FpdCB0aGlzLmZvbGxvd1JlcXVlc3RzUmVwb3NpdG9yeS5maW5kT25lQnkoe1xuXHRcdFx0XHRpZDogcmVxdWVzdC5wYXJhbXMuZm9sbG93UmVxdWVzdElkLFxuXHRcdFx0fSk7XG5cblx0XHRcdGlmIChmb2xsb3dSZXF1ZXN0ID09IG51bGwpIHtcblx0XHRcdFx0cmVwbHkuY29kZSg0MDQpO1xuXHRcdFx0XHRyZXR1cm47XG5cdFx0XHR9XG5cblx0XHRcdGNvbnN0IFtmb2xsb3dlciwgZm9sbG93ZWVdID0gYXdhaXQgUHJvbWlzZS5hbGwoW1xuXHRcdFx0XHR0aGlzLnVzZXJzUmVwb3NpdG9yeS5maW5kT25lQnkoe1xuXHRcdFx0XHRcdGlkOiBmb2xsb3dSZXF1ZXN0LmZvbGxvd2VySWQsXG5cdFx0XHRcdFx0aG9zdDogSXNOdWxsKCksXG5cdFx0XHRcdH0pLFxuXHRcdFx0XHR0aGlzLnVzZXJzUmVwb3NpdG9yeS5maW5kT25lQnkoe1xuXHRcdFx0XHRcdGlkOiBmb2xsb3dSZXF1ZXN0LmZvbGxvd2VlSWQsXG5cdFx0XHRcdFx0aG9zdDogTm90KElzTnVsbCgpKSxcblx0XHRcdFx0fSksXG5cdFx0XHRdKSBhcyBbTWlMb2NhbFVzZXIgfCBNaVJlbW90ZVVzZXIgfCBudWxsLCBNaUxvY2FsVXNlciB8IE1pUmVtb3RlVXNlciB8IG51bGxdO1xuXG5cdFx0XHRpZiAoZm9sbG93ZXIgPT0gbnVsbCB8fCBmb2xsb3dlZSA9PSBudWxsKSB7XG5cdFx0XHRcdHJlcGx5LmNvZGUoNDA0KTtcblx0XHRcdFx0cmV0dXJuO1xuXHRcdFx0fVxuXG5cdFx0XHRyZXBseS5oZWFkZXIoJ0NhY2hlLUNvbnRyb2wnLCAncHVibGljLCBtYXgtYWdlPTE4MCcpO1xuXHRcdFx0dGhpcy5zZXRSZXNwb25zZVR5cGUocmVxdWVzdCwgcmVwbHkpO1xuXHRcdFx0cmV0dXJuICh0aGlzLmFwUmVuZGVyZXJTZXJ2aWNlLmFkZENvbnRleHQodGhpcy5hcFJlbmRlcmVyU2VydmljZS5yZW5kZXJGb2xsb3coZm9sbG93ZXIsIGZvbGxvd2VlKSkpO1xuXHRcdH0pO1xuXG5cdFx0ZG9uZSgpO1xuXHR9XG59XG4iXSwibmFtZXMiOlsiY3J5cHRvIiwiSW5qZWN0IiwiSW5qZWN0YWJsZSIsImZhc3RpZnlBY2NlcHRzIiwiaHR0cFNpZ25hdHVyZSIsIkJyYWNrZXRzIiwiSW4iLCJJc051bGwiLCJMZXNzVGhhbiIsIk5vdCIsImFjY2VwdHMiLCJ2YXJ5Iiwic2VjdXJlSnNvbiIsIkRJIiwidXJsIiwiQXBSZW5kZXJlclNlcnZpY2UiLCJRdWV1ZVNlcnZpY2UiLCJVc2VyS2V5cGFpclNlcnZpY2UiLCJjb3VudElmIiwiUXVlcnlTZXJ2aWNlIiwiVXRpbGl0eVNlcnZpY2UiLCJVc2VyRW50aXR5U2VydmljZSIsImJpbmRUaGlzIiwiaXNRdW90ZSIsImlzUmVub3RlIiwiQWNjdCIsIkZhbm91dFRpbWVsaW5lRW5kcG9pbnRTZXJ2aWNlIiwiQUNUSVZJVFlfSlNPTiIsIkxEX0pTT04iLCJBY3Rpdml0eVB1YlNlcnZlclNlcnZpY2UiLCJjb25maWciLCJtZXRhIiwidXNlcnNSZXBvc2l0b3J5IiwidXNlclByb2ZpbGVzUmVwb3NpdG9yeSIsIm5vdGVzUmVwb3NpdG9yeSIsIm5vdGVSZWFjdGlvbnNSZXBvc2l0b3J5IiwiZW1vamlzUmVwb3NpdG9yeSIsInVzZXJOb3RlUGluaW5nc1JlcG9zaXRvcnkiLCJmb2xsb3dpbmdzUmVwb3NpdG9yeSIsImZvbGxvd1JlcXVlc3RzUmVwb3NpdG9yeSIsInV0aWxpdHlTZXJ2aWNlIiwidXNlckVudGl0eVNlcnZpY2UiLCJhcFJlbmRlcmVyU2VydmljZSIsInF1ZXVlU2VydmljZSIsInVzZXJLZXlwYWlyU2VydmljZSIsInF1ZXJ5U2VydmljZSIsImZhbm91dFRpbWVsaW5lRW5kcG9pbnRTZXJ2aWNlIiwic2V0UmVzcG9uc2VUeXBlIiwicmVxdWVzdCIsInJlcGx5IiwiYWNjZXB0IiwidHlwZSIsInBhY2tBY3Rpdml0eSIsIm5vdGUiLCJyZW5vdGUiLCJmaW5kT25lQnlPckZhaWwiLCJpZCIsInJlbm90ZUlkIiwicmVuZGVyQW5ub3VuY2UiLCJ1cmkiLCJyZW5kZXJDcmVhdGUiLCJyZW5kZXJOb3RlIiwiaW5ib3giLCJmZWRlcmF0aW9uIiwiY29kZSIsInNpZ25hdHVyZSIsInBhcnNlUmVxdWVzdCIsInJhdyIsImF1dGhvcml6YXRpb25IZWFkZXJOYW1lIiwiXyIsInBhcmFtcyIsImhlYWRlcnMiLCJpbmRleE9mIiwiaG9zdCIsImRpZ2VzdCIsInJlIiwibWF0Y2giLCJhbGdvIiwidG9VcHBlckNhc2UiLCJkaWdlc3RWYWx1ZSIsInJhd0JvZHkiLCJoYXNoIiwiY3JlYXRlSGFzaCIsInVwZGF0ZSIsImJvZHkiLCJmb2xsb3dlcnMiLCJ1c2VySWQiLCJ1c2VyIiwiY3Vyc29yIiwicXVlcnkiLCJwYWdlIiwiZmluZE9uZUJ5IiwicHJvZmlsZSIsImZvbGxvd2Vyc1Zpc2liaWxpdHkiLCJoZWFkZXIiLCJsaW1pdCIsInBhcnRPZiIsImZvbGxvd2VlSWQiLCJmb2xsb3dpbmdzIiwiZmluZCIsIndoZXJlIiwidGFrZSIsIm9yZGVyIiwiaW5TdG9jayIsImxlbmd0aCIsInBvcCIsInJlbmRlcmVkRm9sbG93ZXJzIiwiUHJvbWlzZSIsImFsbCIsIm1hcCIsImZvbGxvd2luZyIsInJlbmRlckZvbGxvd1VzZXIiLCJmb2xsb3dlcklkIiwicmVuZGVyZWQiLCJyZW5kZXJPcmRlcmVkQ29sbGVjdGlvblBhZ2UiLCJmb2xsb3dlcnNDb3VudCIsInVuZGVmaW5lZCIsImF0IiwiYWRkQ29udGV4dCIsInJlbmRlck9yZGVyZWRDb2xsZWN0aW9uIiwiZm9sbG93aW5nVmlzaWJpbGl0eSIsInJlbmRlcmVkRm9sbG93ZWVzIiwiZm9sbG93aW5nQ291bnQiLCJmZWF0dXJlZCIsInBpbmluZ3MiLCJwaW5uZWROb3RlcyIsInBpbmluZyIsIm5vdGVJZCIsImZpbHRlciIsImxvY2FsT25seSIsImluY2x1ZGVzIiwidmlzaWJpbGl0eSIsInJlbmRlcmVkTm90ZXMiLCJvdXRib3giLCJzaW5jZUlkIiwic2luY2VfaWQiLCJ1bnRpbElkIiwidW50aWxfaWQiLCJ4Iiwibm90ZXMiLCJlbmFibGVGYW5vdXRUaW1lbGluZSIsImdldE1pTm90ZXMiLCJhbGxvd1BhcnRpYWwiLCJtZSIsInJlZGlzVGltZWxpbmVzIiwidXNlRGJGYWxsYmFjayIsImlnbm9yZUF1dGhvckZyb21NdXRlIiwiZXhjbHVkZVB1cmVSZW5vdGVzIiwibm90ZUZpbHRlciIsImRiRmFsbGJhY2siLCJnZXRVc2VyTm90ZXNGcm9tRGIiLCJyZXZlcnNlIiwiYWN0aXZpdGllcyIsIm5vdGVzQ291bnQiLCJwcyIsIm1ha2VQYWdpbmF0aW9uUXVlcnkiLCJjcmVhdGVRdWVyeUJ1aWxkZXIiLCJhbmRXaGVyZSIsInFiIiwib3JXaGVyZSIsImdldE1hbnkiLCJ1c2VySW5mbyIsImlzU2VsZkhvc3QiLCJyZWRpcmVjdCIsInJlbmRlclBlcnNvbiIsImNyZWF0ZVNlcnZlciIsImZhc3RpZnkiLCJvcHRpb25zIiwiZG9uZSIsImFkZENvbnN0cmFpbnRTdHJhdGVneSIsIm5hbWUiLCJzdG9yYWdlIiwic3RvcmUiLCJnZXQiLCJrZXkiLCJzZXQiLCJ2YWx1ZSIsImRlcml2ZUNvbnN0cmFpbnQiLCJhY2NlcHRlZCIsImFsbW9zdERlZmF1bHRKc29uUGFyc2VyIiwiZXJyIiwiRXJyb3IiLCJzdGF0dXNDb2RlIiwianNvbiIsInBhcnNlIiwidG9TdHJpbmciLCJwcm90b0FjdGlvbiIsImNvbnN0cnVjdG9yQWN0aW9uIiwicmVnaXN0ZXIiLCJhZGRDb250ZW50VHlwZVBhcnNlciIsInBhcnNlQXMiLCJhZGRIb29rIiwicG9zdCIsImJvZHlMaW1pdCIsImNvbnN0cmFpbnRzIiwiYXBPckh0bWwiLCJ1c2VySG9zdCIsImtleXBhaXIiLCJnZXRVc2VyS2V5cGFpciIsImlzTG9jYWxVc2VyIiwicmVuZGVyS2V5IiwiaXNTdXNwZW5kZWQiLCJhY2N0IiwidXNlcm5hbWVMb3dlciIsInVzZXJuYW1lIiwidG9Mb3dlckNhc2UiLCJlbW9qaSIsInJlbmRlckVtb2ppIiwicmVhY3Rpb24iLCJsaWtlIiwicmVuZGVyTGlrZSIsImZvbGxvd2VyIiwiZm9sbG93ZWUiLCJyZW5kZXJGb2xsb3ciLCJmb2xsb3dSZXF1ZXN0IiwiZm9sbG93UmVxdWVzdElkIl0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFlBQVlBLFlBQVksY0FBYztBQUV0QyxTQUFTQyxNQUFNLEVBQUVDLFVBQVUsUUFBUSxpQkFBaUI7QUFDcEQsT0FBT0Msb0JBQW9CLG1CQUFtQjtBQUM5QyxPQUFPQyxtQkFBbUIsMkJBQTJCO0FBQ3JELFNBQVNDLFFBQVEsRUFBRUMsRUFBRSxFQUFFQyxNQUFNLEVBQUVDLFFBQVEsRUFBRUMsR0FBRyxRQUFRLFVBQVU7QUFDOUQsT0FBT0MsYUFBYSxVQUFVO0FBQzlCLE9BQU9DLFVBQVUsT0FBTztBQUN4QixPQUFPQyxnQkFBZ0Isb0JBQW9CO0FBQzNDLFNBQVNDLEVBQUUsUUFBUSxtQkFBa0I7QUFFckMsWUFBWUMsU0FBUyx5QkFBd0I7QUFFN0MsU0FBU0MsaUJBQWlCLFFBQVEsMkNBQTBDO0FBQzVFLFNBQVNDLFlBQVksUUFBUSwwQkFBeUI7QUFFdEQsU0FBU0Msa0JBQWtCLFFBQVEsZ0NBQStCO0FBRWxFLFNBQVNDLE9BQU8sUUFBUSwyQkFBMEI7QUFFbEQsU0FBU0MsWUFBWSxRQUFRLDBCQUF5QjtBQUN0RCxTQUFTQyxjQUFjLFFBQVEsNEJBQTJCO0FBQzFELFNBQVNDLGlCQUFpQixRQUFRLHdDQUF1QztBQUN6RSxTQUFTQyxRQUFRLFFBQVEsbUJBQWtCO0FBRTNDLFNBQVNDLE9BQU8sRUFBRUMsUUFBUSxRQUFRLHVCQUFzQjtBQUN4RCxZQUFZQyxVQUFVLGtCQUFpQjtBQUN2QyxTQUFTQyw2QkFBNkIsUUFBUSwyQ0FBMEM7QUFJeEYsTUFBTUMsZ0JBQWdCO0FBQ3RCLE1BQU1DLFVBQVU7QUFHaEIsT0FBTyxNQUFNQzs7Ozs7Ozs7Ozs7Ozs7Ozs7O0lBQ1osWUFDQyxBQUNRQyxNQUFjLEVBRXRCLEFBQ1FDLElBQVksRUFFcEIsQUFDUUMsZUFBZ0MsRUFFeEMsQUFDUUMsc0JBQThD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