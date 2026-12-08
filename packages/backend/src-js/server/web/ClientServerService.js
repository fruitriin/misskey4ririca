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
 */ import { randomUUID } from "node:crypto";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import * as fs from "node:fs";
import { Inject, Injectable } from "@nestjs/common";
import ms from "ms";
import sharp from "sharp";
import { In, IsNull } from "typeorm";
import fastifyStatic from "@fastify/static";
import fastifyProxy from "@fastify/http-proxy";
import vary from "vary";
import { DI } from "../../di-symbols.js";
import * as Acct from "../../misc/acct.js";
import { UserEntityService } from "../../core/entities/UserEntityService.js";
import { NoteEntityService } from "../../core/entities/NoteEntityService.js";
import { PageEntityService } from "../../core/entities/PageEntityService.js";
import { GalleryPostEntityService } from "../../core/entities/GalleryPostEntityService.js";
import { ClipEntityService } from "../../core/entities/ClipEntityService.js";
import { ChannelEntityService } from "../../core/entities/ChannelEntityService.js";
import { handleRequestRedirectToOmitSearch } from "../../misc/fastify-hook-handlers.js";
import { htmlSafeJsonStringify } from "../../misc/json-stringify-html-safe.js";
import { bindThis } from "../../decorators.js";
import { FlashEntityService } from "../../core/entities/FlashEntityService.js";
import { ReversiGameEntityService } from "../../core/entities/ReversiGameEntityService.js";
import { AnnouncementEntityService } from "../../core/entities/AnnouncementEntityService.js";
import { FeedService } from "./FeedService.js";
import { UrlPreviewService } from "./UrlPreviewService.js";
import { ClientLoggerService } from "./ClientLoggerService.js";
import { HtmlTemplateService } from "./HtmlTemplateService.js";
import { BasePage } from "./views/base.js";
import { UserPage } from "./views/user.js";
import { NotePage } from "./views/note.js";
import { PagePage } from "./views/page.js";
import { ClipPage } from "./views/clip.js";
import { FlashPage } from "./views/flash.js";
import { GalleryPostPage } from "./views/gallery-post.js";
import { ChannelPage } from "./views/channel.js";
import { ReversiGamePage } from "./views/reversi-game.js";
import { AnnouncementPage } from "./views/announcement.js";
import { BaseEmbed } from "./views/base-embed.js";
import { InfoCardPage } from "./views/info-card.js";
import { BiosPage } from "./views/bios.js";
import { CliPage } from "./views/cli.js";
import { FlushPage } from "./views/flush.js";
import { ErrorPage } from "./views/error.js";
const _filename = fileURLToPath(import.meta.url);
const _dirname = dirname(_filename);
let rootDir = _dirname;
// 見つかるまで上に遡る
while(!fs.existsSync(resolve(rootDir, 'packages'))){
    const parentDir = dirname(rootDir);
    if (parentDir === rootDir) {
        throw new Error('Cannot find root directory');
    }
    rootDir = parentDir;
}
const backendRootDir = resolve(rootDir, 'packages/backend');
const frontendRootDir = resolve(rootDir, 'packages/frontend');
const staticAssets = resolve(backendRootDir, 'assets');
const clientAssets = resolve(frontendRootDir, 'assets');
const assets = resolve(rootDir, 'built/_frontend_dist_');
const swAssets = resolve(rootDir, 'built/_sw_dist_');
const fluentEmojisDir = resolve(rootDir, 'fluent-emojis/dist');
const twemojiDir = resolve(backendRootDir, 'node_modules/@discordapp/twemoji/dist/svg');
const frontendViteOut = resolve(rootDir, 'built/_frontend_vite_');
const frontendEmbedViteOut = resolve(rootDir, 'built/_frontend_embed_vite_');
const tarball = resolve(rootDir, 'built/tarball');
export class ClientServerService {
    config;
    meta;
    usersRepository;
    userProfilesRepository;
    notesRepository;
    galleryPostsRepository;
    channelsRepository;
    clipsRepository;
    pagesRepository;
    flashsRepository;
    reversiGamesRepository;
    announcementsRepository;
    flashEntityService;
    userEntityService;
    noteEntityService;
    pageEntityService;
    galleryPostEntityService;
    clipEntityService;
    channelEntityService;
    reversiGameEntityService;
    announcementEntityService;
    urlPreviewService;
    feedService;
    htmlTemplateService;
    clientLoggerService;
    logger;
    constructor(config, meta, usersRepository, userProfilesRepository, notesRepository, galleryPostsRepository, channelsRepository, clipsRepository, pagesRepository, flashsRepository, reversiGamesRepository, announcementsRepository, flashEntityService, userEntityService, noteEntityService, pageEntityService, galleryPostEntityService, clipEntityService, channelEntityService, reversiGameEntityService, announcementEntityService, urlPreviewService, feedService, htmlTemplateService, clientLoggerService){
        this.config = config;
        this.meta = meta;
        this.usersRepository = usersRepository;
        this.userProfilesRepository = userProfilesRepository;
        this.notesRepository = notesRepository;
        this.galleryPostsRepository = galleryPostsRepository;
        this.channelsRepository = channelsRepository;
        this.clipsRepository = clipsRepository;
        this.pagesRepository = pagesRepository;
        this.flashsRepository = flashsRepository;
        this.reversiGamesRepository = reversiGamesRepository;
        this.announcementsRepository = announcementsRepository;
        this.flashEntityService = flashEntityService;
        this.userEntityService = userEntityService;
        this.noteEntityService = noteEntityService;
        this.pageEntityService = pageEntityService;
        this.galleryPostEntityService = galleryPostEntityService;
        this.clipEntityService = clipEntityService;
        this.channelEntityService = channelEntityService;
        this.reversiGameEntityService = reversiGameEntityService;
        this.announcementEntityService = announcementEntityService;
        this.urlPreviewService = urlPreviewService;
        this.feedService = feedService;
        this.htmlTemplateService = htmlTemplateService;
        this.clientLoggerService = clientLoggerService;
    //this.createServer = this.createServer.bind(this);
    }
    async manifestHandler(reply) {
        let manifest = {
            // 空文字列の場合右辺を使いたいため
            // eslint-disable-next-line @typescript-eslint/prefer-nullish-coalescing
            'short_name': this.meta.shortName || this.meta.name || this.config.host,
            // 空文字列の場合右辺を使いたいため
            // eslint-disable-next-line @typescript-eslint/prefer-nullish-coalescing
            'name': this.meta.name || this.config.host,
            'start_url': '/',
            'display': 'standalone',
            'background_color': '#313a42',
            // 空文字列の場合右辺を使いたいため
            // eslint-disable-next-line @typescript-eslint/prefer-nullish-coalescing
            'theme_color': this.meta.themeColor || '#86b300',
            'icons': [
                {
                    // 空文字列の場合右辺を使いたいため
                    // eslint-disable-next-line @typescript-eslint/prefer-nullish-coalescing
                    'src': this.meta.app192IconUrl || '/static-assets/icons/192.png',
                    'sizes': '192x192',
                    'type': 'image/png',
                    'purpose': 'maskable'
                },
                {
                    // 空文字列の場合右辺を使いたいため
                    // eslint-disable-next-line @typescript-eslint/prefer-nullish-coalescing
                    'src': this.meta.app512IconUrl || '/static-assets/icons/512.png',
                    'sizes': '512x512',
                    'type': 'image/png',
                    'purpose': 'maskable'
                },
                {
                    'src': '/static-assets/splash.png',
                    'sizes': '300x300',
                    'type': 'image/png',
                    'purpose': 'any'
                }
            ],
            'share_target': {
                'action': '/share/',
                'method': 'GET',
                'enctype': 'application/x-www-form-urlencoded',
                'params': {
                    'title': 'title',
                    'text': 'text',
                    'url': 'url'
                }
            },
            'shortcuts': [
                {
                    'name': 'Safemode',
                    'url': '/?safemode=true'
                }
            ]
        };
        manifest = {
            ...manifest,
            ...JSON.parse(this.meta.manifestJsonOverride === '' ? '{}' : this.meta.manifestJsonOverride)
        };
        reply.header('Cache-Control', 'max-age=300');
        return manifest;
    }
    createServer(fastify, options, done) {
        const configUrl = new URL(this.config.url);
        fastify.addHook('onRequest', (request, reply, done)=>{
            // クリックジャッキング防止のためiFrameの中に入れられないようにする
            reply.header('X-Frame-Options', 'DENY');
            done();
        });
        //#region vite assets
        if (this.config.frontendEmbedManifestExists) {
            console.log(`[ClientServerService] Using built frontend vite assets. ${frontendViteOut}`);
            fastify.register((fastify, options, done)=>{
                fastify.register(fastifyStatic, {
                    root: frontendViteOut,
                    prefix: '/vite/',
                    maxAge: ms('30 days'),
                    immutable: true,
                    decorateReply: false
                });
                fastify.register(fastifyStatic, {
                    root: frontendEmbedViteOut,
                    prefix: '/embed_vite/',
                    maxAge: ms('30 days'),
                    immutable: true,
                    decorateReply: false
                });
                fastify.addHook('onRequest', handleRequestRedirectToOmitSearch);
                done();
            });
        } else {
            console.log('[ClientServerService] Proxying to Vite dev server.');
            const urlOriginWithoutPort = configUrl.origin.replace(/:\d+$/, '');
            const port = process.env.VITE_PORT ?? '5173';
            fastify.register(fastifyProxy, {
                upstream: urlOriginWithoutPort + ':' + port,
                prefix: '/vite',
                rewritePrefix: '/vite'
            });
            const embedPort = process.env.EMBED_VITE_PORT ?? '5174';
            fastify.register(fastifyProxy, {
                upstream: urlOriginWithoutPort + ':' + embedPort,
                prefix: '/embed_vite',
                rewritePrefix: '/embed_vite'
            });
        }
        //#endregion
        //#region static assets
        fastify.register(fastifyStatic, {
            root: staticAssets,
            prefix: '/static-assets/',
            maxAge: ms('7 days'),
            decorateReply: false
        });
        fastify.register(fastifyStatic, {
            root: clientAssets,
            prefix: '/client-assets/',
            maxAge: ms('7 days'),
            decorateReply: false
        });
        fastify.register(fastifyStatic, {
            root: assets,
            prefix: '/assets/',
            maxAge: ms('7 days'),
            decorateReply: false
        });
        fastify.register((fastify, options, done)=>{
            fastify.register(fastifyStatic, {
                root: tarball,
                prefix: '/tarball/',
                maxAge: ms('30 days'),
                immutable: true,
                decorateReply: false
            });
            fastify.addHook('onRequest', handleRequestRedirectToOmitSearch);
            done();
        });
        fastify.get('/favicon.ico', async (request, reply)=>{
            return reply.sendFile('/favicon.ico', staticAssets);
        });
        fastify.get('/apple-touch-icon.png', async (request, reply)=>{
            return reply.sendFile('/apple-touch-icon.png', staticAssets);
        });
        fastify.get('/fluent-emoji/:path(.*)', async (request, reply)=>{
            const path = request.params.path;
            if (!path.match(/^[0-9a-f-]+\.png$/)) {
                reply.code(404);
                return;
            }
            reply.header('Content-Security-Policy', 'default-src \'none\'; style-src \'unsafe-inline\'');
            return reply.sendFile(path, fluentEmojisDir, {
                maxAge: ms('30 days')
            });
        });
        fastify.get('/twemoji/:path(.*)', async (request, reply)=>{
            const path = request.params.path;
            if (!path.match(/^[0-9a-f-]+\.svg$/)) {
                reply.code(404);
                return;
            }
            reply.header('Content-Security-Policy', 'default-src \'none\'; style-src \'unsafe-inline\'');
            return reply.sendFile(path, twemojiDir, {
                maxAge: ms('30 days')
            });
        });
        fastify.get('/twemoji-badge/:path(.*)', async (request, reply)=>{
            const path = request.params.path;
            if (!path.match(/^[0-9a-f-]+\.png$/)) {
                reply.code(404);
                return;
            }
            const mask = await sharp(`${twemojiDir}/${path.replace('.png', '')}.svg`, {
                density: 1000
            }).resize(488, 488).greyscale().normalise().linear(1.75, -128 * 1.75 + 128) // 1.75x contrast
            .flatten({
                background: '#000'
            }).extend({
                top: 12,
                bottom: 12,
                left: 12,
                right: 12,
                background: '#000'
            }).toColorspace('b-w').png().toBuffer();
            const buffer = await sharp({
                create: {
                    width: 512,
                    height: 512,
                    channels: 4,
                    background: {
                        r: 0,
                        g: 0,
                        b: 0,
                        alpha: 0
                    }
                }
            }).pipelineColorspace('b-w').boolean(mask, 'eor').resize(96, 96).png().toBuffer();
            reply.header('Content-Security-Policy', 'default-src \'none\'; style-src \'unsafe-inline\'');
            reply.header('Cache-Control', 'max-age=2592000');
            reply.header('Content-Type', 'image/png');
            return buffer;
        });
        // ServiceWorker
        fastify.get('/sw.js', async (request, reply)=>{
            return await reply.sendFile('/sw.js', swAssets, {
                maxAge: ms('10 minutes')
            });
        });
        // Manifest
        fastify.get('/manifest.json', async (request, reply)=>await this.manifestHandler(reply));
        // Embed Javascript
        fastify.get('/embed.js', async (request, reply)=>{
            return await reply.sendFile('/embed.js', staticAssets, {
                maxAge: ms('1 day')
            });
        });
        fastify.get('/robots.txt', async (request, reply)=>{
            return await reply.sendFile('/robots.txt', staticAssets);
        });
        // OpenSearch XML
        fastify.get('/opensearch.xml', async (request, reply)=>{
            const name = this.meta.name ?? 'Misskey';
            let content = '';
            content += '<OpenSearchDescription xmlns="http://a9.com/-/spec/opensearch/1.1/" xmlns:moz="http://www.mozilla.org/2006/browser/search/">';
            content += `<ShortName>${name}</ShortName>`;
            content += `<Description>${name} Search</Description>`;
            content += '<InputEncoding>UTF-8</InputEncoding>';
            content += `<Image width="16" height="16" type="image/x-icon">${this.config.url}/favicon.ico</Image>`;
            content += `<Url type="text/html" template="${this.config.url}/search?q={searchTerms}"/>`;
            content += '</OpenSearchDescription>';
            reply.header('Content-Type', 'application/opensearchdescription+xml');
            return await reply.send(content);
        });
        //#endregion
        const renderBase = async (reply, data = {})=>{
            reply.header('Cache-Control', 'public, max-age=30');
            return await HtmlTemplateService.replyHtml(reply, BasePage({
                img: this.meta.bannerUrl ?? undefined,
                title: this.meta.name ?? 'Misskey',
                desc: this.meta.description ?? undefined,
                ...await this.htmlTemplateService.getCommonData(),
                ...data
            }));
        };
        // URL preview endpoint
        fastify.get('/url', (request, reply)=>this.urlPreviewService.handle(request, reply));
        const getFeed = async (acct)=>{
            const { username, host } = Acct.parse(acct);
            const user = await this.usersRepository.findOneBy({
                usernameLower: username.toLowerCase(),
                host: host ?? IsNull(),
                isSuspended: false,
                requireSigninToViewContents: false
            });
            return user && await this.feedService.packFeed(user);
        };
        // Atom
        fastify.get('/@:user.atom', async (request, reply)=>{
            if (request.params.user == null) return await renderBase(reply);
            const feed = await getFeed(request.params.user);
            if (feed) {
                reply.header('Content-Type', 'application/atom+xml; charset=utf-8');
                return feed.atom1();
            } else {
                reply.code(404);
                return;
            }
        });
        // RSS
        fastify.get('/@:user.rss', async (request, reply)=>{
            if (request.params.user == null) return await renderBase(reply);
            const feed = await getFeed(request.params.user);
            if (feed) {
                reply.header('Content-Type', 'application/rss+xml; charset=utf-8');
                return feed.rss2();
            } else {
                reply.code(404);
                return;
            }
        });
        // JSON
        fastify.get('/@:user.json', async (request, reply)=>{
            if (request.params.user == null) return await renderBase(reply);
            const feed = await getFeed(request.params.user);
            if (feed) {
                reply.header('Content-Type', 'application/json; charset=utf-8');
                return feed.json1();
            } else {
                reply.code(404);
                return;
            }
        });
        //#region SSR
        // User
        fastify.get('/@:user/:sub?', async (request, reply)=>{
            const { username, host } = Acct.parse(request.params.user);
            const user = await this.usersRepository.findOneBy({
                usernameLower: username.toLowerCase(),
                host: host ?? IsNull(),
                isSuspended: false
            });
            vary(reply.raw, 'Accept');
            if (user != null && (this.meta.ugcVisibilityForVisitor === 'all' || this.meta.ugcVisibilityForVisitor === 'local' && user.host == null)) {
                const profile = await this.userProfilesRepository.findOneByOrFail({
                    userId: user.id
                });
                reply.header('Cache-Control', 'public, max-age=15');
                if (profile.preventAiLearning) {
                    reply.header('X-Robots-Tag', 'noimageai');
                    reply.header('X-Robots-Tag', 'noai');
                }
                const _user = await this.userEntityService.pack(user, null, {
                    schema: 'UserDetailed',
                    userProfile: profile
                });
                return await HtmlTemplateService.replyHtml(reply, UserPage({
                    user: _user,
                    profile,
                    sub: request.params.sub,
                    ...await this.htmlTemplateService.getCommonData(),
                    clientCtxJson: htmlSafeJsonStringify({
                        user: _user
                    })
                }));
            } else {
                // リモートユーザーなので
                // モデレータがAPI経由で参照可能にするために404にはしない
                return await renderBase(reply);
            }
        });
        fastify.get('/users/:user', async (request, reply)=>{
            const user = await this.usersRepository.findOneBy({
                id: request.params.user,
                host: IsNull(),
                isSuspended: false
            });
            if (user == null) {
                reply.code(404);
                return;
            }
            vary(reply.raw, 'Accept');
            reply.redirect(`/@${user.username}${user.host == null ? '' : '@' + user.host}`);
        });
        // Note
        fastify.get('/notes/:note', async (request, reply)=>{
            vary(reply.raw, 'Accept');
            const note = await this.notesRepository.findOne({
                where: {
                    id: request.params.note,
                    visibility: In([
                        'public',
                        'home'
                    ])
                },
                relations: [
                    'user',
                    'reply',
                    'renote'
                ]
            });
            if (note && !note.user.requireSigninToViewContents && (this.meta.ugcVisibilityForVisitor === 'all' || this.meta.ugcVisibilityForVisitor === 'local' && note.userHost == null)) {
                const _note = await this.noteEntityService.pack(note);
                const profile = await this.userProfilesRepository.findOneByOrFail({
                    userId: note.userId
                });
                reply.header('Cache-Control', 'public, max-age=15');
                if (profile.preventAiLearning) {
                    reply.header('X-Robots-Tag', 'noimageai');
                    reply.header('X-Robots-Tag', 'noai');
                }
                return await HtmlTemplateService.replyHtml(reply, NotePage({
                    note: _note,
                    profile,
                    ...await this.htmlTemplateService.getCommonData(),
                    clientCtxJson: htmlSafeJsonStringify({
                        note: _note
                    })
                }));
            } else {
                return await renderBase(reply);
            }
        });
        // Page
        fastify.get('/@:user/pages/:page', async (request, reply)=>{
            const { username, host } = Acct.parse(request.params.user);
            const user = await this.usersRepository.findOneBy({
                usernameLower: username.toLowerCase(),
                host: host ?? IsNull()
            });
            if (user == null) return;
            const page = await this.pagesRepository.findOneBy({
                name: request.params.page,
                userId: user.id
            });
            if (page) {
                const _page = await this.pageEntityService.pack(page);
                const profile = await this.userProfilesRepository.findOneByOrFail({
                    userId: page.userId
                });
                if ([
                    'public'
                ].includes(page.visibility)) {
                    reply.header('Cache-Control', 'public, max-age=15');
                } else {
                    reply.header('Cache-Control', 'private, max-age=0, must-revalidate');
                }
                if (profile.preventAiLearning) {
                    reply.header('X-Robots-Tag', 'noimageai');
                    reply.header('X-Robots-Tag', 'noai');
                }
                return await HtmlTemplateService.replyHtml(reply, PagePage({
                    page: _page,
                    profile,
                    ...await this.htmlTemplateService.getCommonData()
                }));
            } else {
                return await renderBase(reply);
            }
        });
        // Flash
        fastify.get('/play/:id', async (request, reply)=>{
            const flash = await this.flashsRepository.findOneBy({
                id: request.params.id
            });
            if (flash) {
                const _flash = await this.flashEntityService.pack(flash);
                const profile = await this.userProfilesRepository.findOneByOrFail({
                    userId: flash.userId
                });
                reply.header('Cache-Control', 'public, max-age=15');
                if (profile.preventAiLearning) {
                    reply.header('X-Robots-Tag', 'noimageai');
                    reply.header('X-Robots-Tag', 'noai');
                }
                return await HtmlTemplateService.replyHtml(reply, FlashPage({
                    flash: _flash,
                    profile,
                    ...await this.htmlTemplateService.getCommonData()
                }));
            } else {
                return await renderBase(reply);
            }
        });
        // Clip
        fastify.get('/clips/:clip', async (request, reply)=>{
            const clip = await this.clipsRepository.findOneBy({
                id: request.params.clip
            });
            if (clip && clip.isPublic) {
                const _clip = await this.clipEntityService.pack(clip);
                const profile = await this.userProfilesRepository.findOneByOrFail({
                    userId: clip.userId
                });
                reply.header('Cache-Control', 'public, max-age=15');
                if (profile.preventAiLearning) {
                    reply.header('X-Robots-Tag', 'noimageai');
                    reply.header('X-Robots-Tag', 'noai');
                }
                return await HtmlTemplateService.replyHtml(reply, ClipPage({
                    clip: _clip,
                    profile,
                    ...await this.htmlTemplateService.getCommonData(),
                    clientCtxJson: htmlSafeJsonStringify({
                        clip: _clip
                    })
                }));
            } else {
                return await renderBase(reply);
            }
        });
        // Gallery post
        fastify.get('/gallery/:post', async (request, reply)=>{
            const post = await this.galleryPostsRepository.findOneBy({
                id: request.params.post
            });
            if (post) {
                const _post = await this.galleryPostEntityService.pack(post);
                const profile = await this.userProfilesRepository.findOneByOrFail({
                    userId: post.userId
                });
                reply.header('Cache-Control', 'public, max-age=15');
                if (profile.preventAiLearning) {
                    reply.header('X-Robots-Tag', 'noimageai');
                    reply.header('X-Robots-Tag', 'noai');
                }
                return await HtmlTemplateService.replyHtml(reply, GalleryPostPage({
                    galleryPost: _post,
                    profile,
                    ...await this.htmlTemplateService.getCommonData()
                }));
            } else {
                return await renderBase(reply);
            }
        });
        // Channel
        fastify.get('/channels/:channel', async (request, reply)=>{
            const channel = await this.channelsRepository.findOneBy({
                id: request.params.channel
            });
            if (channel) {
                const _channel = await this.channelEntityService.pack(channel);
                reply.header('Cache-Control', 'public, max-age=15');
                return await HtmlTemplateService.replyHtml(reply, ChannelPage({
                    channel: _channel,
                    ...await this.htmlTemplateService.getCommonData()
                }));
            } else {
                return await renderBase(reply);
            }
        });
        // Reversi game
        fastify.get('/reversi/g/:game', async (request, reply)=>{
            const game = await this.reversiGamesRepository.findOneBy({
                id: request.params.game
            });
            if (game) {
                const _game = await this.reversiGameEntityService.packDetail(game);
                reply.header('Cache-Control', 'public, max-age=3600');
                return await HtmlTemplateService.replyHtml(reply, ReversiGamePage({
                    reversiGame: _game,
                    ...await this.htmlTemplateService.getCommonData()
                }));
            } else {
                return await renderBase(reply);
            }
        });
        // 個別お知らせページ
        fastify.get('/announcements/:announcementId', async (request, reply)=>{
            const announcement = await this.announcementsRepository.findOneBy({
                id: request.params.announcementId,
                userId: IsNull()
            });
            if (announcement) {
                const _announcement = await this.announcementEntityService.pack(announcement);
                reply.header('Cache-Control', 'public, max-age=3600');
                return await HtmlTemplateService.replyHtml(reply, AnnouncementPage({
                    announcement: _announcement,
                    ...await this.htmlTemplateService.getCommonData()
                }));
            } else {
                return await renderBase(reply);
            }
        });
        //#endregion
        //#region noindex pages
        // Tags
        fastify.get('/tags/:tag', async (request, reply)=>{
            return await renderBase(reply, {
                noindex: true
            });
        });
        // User with Tags
        fastify.get('/user-tags/:tag', async (request, reply)=>{
            return await renderBase(reply, {
                noindex: true
            });
        });
        //#endregion
        //#region embed pages
        fastify.get('/embed/user-timeline/:user', async (request, reply)=>{
            reply.removeHeader('X-Frame-Options');
            const user = await this.usersRepository.findOneBy({
                id: request.params.user
            });
            if (user == null) return;
            if (user.host != null) return;
            const _user = await this.userEntityService.pack(user);
            reply.header('Cache-Control', 'public, max-age=3600');
            return await HtmlTemplateService.replyHtml(reply, BaseEmbed({
                title: this.meta.name ?? 'Misskey',
                ...await this.htmlTemplateService.getCommonData(),
                embedCtxJson: htmlSafeJsonStringify({
                    user: _user
                })
            }));
        });
        fastify.get('/embed/notes/:note', async (request, reply)=>{
            reply.removeHeader('X-Frame-Options');
            const note = await this.notesRepository.findOne({
                where: {
                    id: request.params.note
                },
                relations: [
                    'user',
                    'reply',
                    'renote'
                ]
            });
            if (note == null) return;
            if ([
                'specified',
                'followers'
            ].includes(note.visibility)) return;
            if (note.userHost != null) return;
            const _note = await this.noteEntityService.pack(note, null, {
                detail: true
            });
            reply.header('Cache-Control', 'public, max-age=3600');
            return await HtmlTemplateService.replyHtml(reply, BaseEmbed({
                title: this.meta.name ?? 'Misskey',
                ...await this.htmlTemplateService.getCommonData(),
                embedCtxJson: htmlSafeJsonStringify({
                    note: _note
                })
            }));
        });
        fastify.get('/embed/clips/:clip', async (request, reply)=>{
            reply.removeHeader('X-Frame-Options');
            const clip = await this.clipsRepository.findOneBy({
                id: request.params.clip
            });
            if (clip == null) return;
            const _clip = await this.clipEntityService.pack(clip);
            reply.header('Cache-Control', 'public, max-age=3600');
            return await HtmlTemplateService.replyHtml(reply, BaseEmbed({
                title: this.meta.name ?? 'Misskey',
                ...await this.htmlTemplateService.getCommonData(),
                embedCtxJson: htmlSafeJsonStringify({
                    clip: _clip
                })
            }));
        });
        fastify.get('/embed/*', async (request, reply)=>{
            reply.removeHeader('X-Frame-Options');
            reply.header('Cache-Control', 'public, max-age=3600');
            return await HtmlTemplateService.replyHtml(reply, BaseEmbed({
                title: this.meta.name ?? 'Misskey',
                ...await this.htmlTemplateService.getCommonData()
            }));
        });
        fastify.get('/_info_card_', async (request, reply)=>{
            reply.removeHeader('X-Frame-Options');
            return await HtmlTemplateService.replyHtml(reply, InfoCardPage({
                version: this.config.version,
                config: this.config,
                meta: this.meta
            }));
        });
        //#endregion
        fastify.get('/bios', async (request, reply)=>{
            return await HtmlTemplateService.replyHtml(reply, BiosPage({
                version: this.config.version
            }));
        });
        fastify.get('/cli', async (request, reply)=>{
            return await HtmlTemplateService.replyHtml(reply, CliPage({
                version: this.config.version
            }));
        });
        fastify.get('/flush', async (request, reply)=>{
            let sendHeader = true;
            if (request.headers['origin']) {
                const originURL = new URL(request.headers['origin']);
                if (originURL.protocol !== 'https:') {
                    sendHeader = false;
                }
                if (originURL.host !== configUrl.host) {
                    sendHeader = false;
                }
            }
            if (sendHeader) {
                reply.header('Clear-Site-Data', '"*"');
            }
            reply.header('Set-Cookie', 'http-flush-failed=1; Path=/flush; Max-Age=60');
            return await HtmlTemplateService.replyHtml(reply, FlushPage());
        });
        // streamingに非WebSocketリクエストが来た場合にbase htmlをキャシュ付きで返すと、Proxy等でそのパスがキャッシュされておかしくなる
        fastify.get('/streaming', async (request, reply)=>{
            reply.code(503);
            reply.header('Cache-Control', 'private, max-age=0');
        });
        // Render base html for all requests
        fastify.get('*', async (request, reply)=>{
            return await renderBase(reply);
        });
        fastify.setErrorHandler(async (error, request, reply)=>{
            const errId = randomUUID();
            this.clientLoggerService.logger.error(`Internal error occurred in ${request.routeOptions.url}: ${error.message}`, {
                path: request.routeOptions.url,
                params: request.params,
                query: request.query,
                code: error.name,
                stack: error.stack,
                id: errId
            });
            reply.code(500);
            reply.header('Cache-Control', 'max-age=10, must-revalidate');
            return await HtmlTemplateService.replyHtml(reply, ErrorPage({
                code: error.code,
                id: errId
            }));
        });
        done();
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof FastifyReply === "undefined" ? Object : FastifyReply
    ]),
    _ts_metadata("design:returntype", Promise)
], ClientServerService.prototype, "manifestHandler", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof FastifyInstance === "undefined" ? Object : FastifyInstance,
        typeof FastifyPluginOptions === "undefined" ? Object : FastifyPluginOptions,
        Function
    ]),
    _ts_metadata("design:returntype", void 0)
], ClientServerService.prototype, "createServer", null);
ClientServerService = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.config)),
    _ts_param(1, Inject(DI.meta)),
    _ts_param(2, Inject(DI.usersRepository)),
    _ts_param(3, Inject(DI.userProfilesRepository)),
    _ts_param(4, Inject(DI.notesRepository)),
    _ts_param(5, Inject(DI.galleryPostsRepository)),
    _ts_param(6, Inject(DI.channelsRepository)),
    _ts_param(7, Inject(DI.clipsRepository)),
    _ts_param(8, Inject(DI.pagesRepository)),
    _ts_param(9, Inject(DI.flashsRepository)),
    _ts_param(10, Inject(DI.reversiGamesRepository)),
    _ts_param(11, Inject(DI.announcementsRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof Config === "undefined" ? Object : Config,
        typeof MiMeta === "undefined" ? Object : MiMeta,
        typeof UsersRepository === "undefined" ? Object : UsersRepository,
        typeof UserProfilesRepository === "undefined" ? Object : UserProfilesRepository,
        typeof NotesRepository === "undefined" ? Object : NotesRepository,
        typeof GalleryPostsRepository === "undefined" ? Object : GalleryPostsRepository,
        typeof ChannelsRepository === "undefined" ? Object : ChannelsRepository,
        typeof ClipsRepository === "undefined" ? Object : ClipsRepository,
        typeof PagesRepository === "undefined" ? Object : PagesRepository,
        typeof FlashsRepository === "undefined" ? Object : FlashsRepository,
        typeof ReversiGamesRepository === "undefined" ? Object : ReversiGamesRepository,
        typeof AnnouncementsRepository === "undefined" ? Object : AnnouncementsRepository,
        typeof FlashEntityService === "undefined" ? Object : FlashEntityService,
        typeof UserEntityService === "undefined" ? Object : UserEntityService,
        typeof NoteEntityService === "undefined" ? Object : NoteEntityService,
        typeof PageEntityService === "undefined" ? Object : PageEntityService,
        typeof GalleryPostEntityService === "undefined" ? Object : GalleryPostEntityService,
        typeof ClipEntityService === "undefined" ? Object : ClipEntityService,
        typeof ChannelEntityService === "undefined" ? Object : ChannelEntityService,
        typeof ReversiGameEntityService === "undefined" ? Object : ReversiGameEntityService,
        typeof AnnouncementEntityService === "undefined" ? Object : AnnouncementEntityService,
        typeof UrlPreviewService === "undefined" ? Object : UrlPreviewService,
        typeof FeedService === "undefined" ? Object : FeedService,
        typeof HtmlTemplateService === "undefined" ? Object : HtmlTemplateService,
        typeof ClientLoggerService === "undefined" ? Object : ClientLoggerService
    ])
], ClientServerService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uL3NyYy9zZXJ2ZXIvd2ViL0NsaWVudFNlcnZlclNlcnZpY2UudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IHJhbmRvbVVVSUQgfSBmcm9tICdub2RlOmNyeXB0byc7XG5pbXBvcnQgeyBkaXJuYW1lLCByZXNvbHZlIH0gZnJvbSAnbm9kZTpwYXRoJztcbmltcG9ydCB7IGZpbGVVUkxUb1BhdGggfSBmcm9tICdub2RlOnVybCc7XG5pbXBvcnQgKiBhcyBmcyBmcm9tICdub2RlOmZzJztcbmltcG9ydCB7IEluamVjdCwgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCBtcyBmcm9tICdtcyc7XG5pbXBvcnQgc2hhcnAgZnJvbSAnc2hhcnAnO1xuaW1wb3J0IHsgSW4sIElzTnVsbCB9IGZyb20gJ3R5cGVvcm0nO1xuaW1wb3J0IGZhc3RpZnlTdGF0aWMgZnJvbSAnQGZhc3RpZnkvc3RhdGljJztcbmltcG9ydCBmYXN0aWZ5UHJveHkgZnJvbSAnQGZhc3RpZnkvaHR0cC1wcm94eSc7XG5pbXBvcnQgdmFyeSBmcm9tICd2YXJ5JztcbmltcG9ydCB0eXBlIHsgQ29uZmlnIH0gZnJvbSAnQC9jb25maWcuanMnO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuaW1wb3J0ICogYXMgQWNjdCBmcm9tICdAL21pc2MvYWNjdC5qcyc7XG5pbXBvcnQgeyBVc2VyRW50aXR5U2VydmljZSB9IGZyb20gJ0AvY29yZS9lbnRpdGllcy9Vc2VyRW50aXR5U2VydmljZS5qcyc7XG5pbXBvcnQgeyBOb3RlRW50aXR5U2VydmljZSB9IGZyb20gJ0AvY29yZS9lbnRpdGllcy9Ob3RlRW50aXR5U2VydmljZS5qcyc7XG5pbXBvcnQgeyBQYWdlRW50aXR5U2VydmljZSB9IGZyb20gJ0AvY29yZS9lbnRpdGllcy9QYWdlRW50aXR5U2VydmljZS5qcyc7XG5pbXBvcnQgeyBHYWxsZXJ5UG9zdEVudGl0eVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvZW50aXRpZXMvR2FsbGVyeVBvc3RFbnRpdHlTZXJ2aWNlLmpzJztcbmltcG9ydCB7IENsaXBFbnRpdHlTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL2VudGl0aWVzL0NsaXBFbnRpdHlTZXJ2aWNlLmpzJztcbmltcG9ydCB7IENoYW5uZWxFbnRpdHlTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL2VudGl0aWVzL0NoYW5uZWxFbnRpdHlTZXJ2aWNlLmpzJztcbmltcG9ydCB0eXBlIHtcblx0QW5ub3VuY2VtZW50c1JlcG9zaXRvcnksXG5cdENoYW5uZWxzUmVwb3NpdG9yeSxcblx0Q2xpcHNSZXBvc2l0b3J5LFxuXHRGbGFzaHNSZXBvc2l0b3J5LFxuXHRHYWxsZXJ5UG9zdHNSZXBvc2l0b3J5LFxuXHRNaU1ldGEsXG5cdE5vdGVzUmVwb3NpdG9yeSxcblx0UGFnZXNSZXBvc2l0b3J5LFxuXHRSZXZlcnNpR2FtZXNSZXBvc2l0b3J5LFxuXHRVc2VyUHJvZmlsZXNSZXBvc2l0b3J5LFxuXHRVc2Vyc1JlcG9zaXRvcnksXG59IGZyb20gJ0AvbW9kZWxzL18uanMnO1xuaW1wb3J0IHR5cGUgTG9nZ2VyIGZyb20gJ0AvbG9nZ2VyLmpzJztcbmltcG9ydCB7IGhhbmRsZVJlcXVlc3RSZWRpcmVjdFRvT21pdFNlYXJjaCB9IGZyb20gJ0AvbWlzYy9mYXN0aWZ5LWhvb2staGFuZGxlcnMuanMnO1xuaW1wb3J0IHsgaHRtbFNhZmVKc29uU3RyaW5naWZ5IH0gZnJvbSAnQC9taXNjL2pzb24tc3RyaW5naWZ5LWh0bWwtc2FmZS5qcyc7XG5pbXBvcnQgeyBiaW5kVGhpcyB9IGZyb20gJ0AvZGVjb3JhdG9ycy5qcyc7XG5pbXBvcnQgeyBGbGFzaEVudGl0eVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvZW50aXRpZXMvRmxhc2hFbnRpdHlTZXJ2aWNlLmpzJztcbmltcG9ydCB7IFJldmVyc2lHYW1lRW50aXR5U2VydmljZSB9IGZyb20gJ0AvY29yZS9lbnRpdGllcy9SZXZlcnNpR2FtZUVudGl0eVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgQW5ub3VuY2VtZW50RW50aXR5U2VydmljZSB9IGZyb20gJ0AvY29yZS9lbnRpdGllcy9Bbm5vdW5jZW1lbnRFbnRpdHlTZXJ2aWNlLmpzJztcbmltcG9ydCB7IEZlZWRTZXJ2aWNlIH0gZnJvbSAnLi9GZWVkU2VydmljZS5qcyc7XG5pbXBvcnQgeyBVcmxQcmV2aWV3U2VydmljZSB9IGZyb20gJy4vVXJsUHJldmlld1NlcnZpY2UuanMnO1xuaW1wb3J0IHsgQ2xpZW50TG9nZ2VyU2VydmljZSB9IGZyb20gJy4vQ2xpZW50TG9nZ2VyU2VydmljZS5qcyc7XG5pbXBvcnQgeyBIdG1sVGVtcGxhdGVTZXJ2aWNlIH0gZnJvbSAnLi9IdG1sVGVtcGxhdGVTZXJ2aWNlLmpzJztcblxuaW1wb3J0IHsgQmFzZVBhZ2UgfSBmcm9tICcuL3ZpZXdzL2Jhc2UuanMnO1xuaW1wb3J0IHsgVXNlclBhZ2UgfSBmcm9tICcuL3ZpZXdzL3VzZXIuanMnO1xuaW1wb3J0IHsgTm90ZVBhZ2UgfSBmcm9tICcuL3ZpZXdzL25vdGUuanMnO1xuaW1wb3J0IHsgUGFnZVBhZ2UgfSBmcm9tICcuL3ZpZXdzL3BhZ2UuanMnO1xuaW1wb3J0IHsgQ2xpcFBhZ2UgfSBmcm9tICcuL3ZpZXdzL2NsaXAuanMnO1xuaW1wb3J0IHsgRmxhc2hQYWdlIH0gZnJvbSAnLi92aWV3cy9mbGFzaC5qcyc7XG5pbXBvcnQgeyBHYWxsZXJ5UG9zdFBhZ2UgfSBmcm9tICcuL3ZpZXdzL2dhbGxlcnktcG9zdC5qcyc7XG5pbXBvcnQgeyBDaGFubmVsUGFnZSB9IGZyb20gJy4vdmlld3MvY2hhbm5lbC5qcyc7XG5pbXBvcnQgeyBSZXZlcnNpR2FtZVBhZ2UgfSBmcm9tICcuL3ZpZXdzL3JldmVyc2ktZ2FtZS5qcyc7XG5pbXBvcnQgeyBBbm5vdW5jZW1lbnRQYWdlIH0gZnJvbSAnLi92aWV3cy9hbm5vdW5jZW1lbnQuanMnO1xuaW1wb3J0IHsgQmFzZUVtYmVkIH0gZnJvbSAnLi92aWV3cy9iYXNlLWVtYmVkLmpzJztcbmltcG9ydCB7IEluZm9DYXJkUGFnZSB9IGZyb20gJy4vdmlld3MvaW5mby1jYXJkLmpzJztcbmltcG9ydCB7IEJpb3NQYWdlIH0gZnJvbSAnLi92aWV3cy9iaW9zLmpzJztcbmltcG9ydCB7IENsaVBhZ2UgfSBmcm9tICcuL3ZpZXdzL2NsaS5qcyc7XG5pbXBvcnQgeyBGbHVzaFBhZ2UgfSBmcm9tICcuL3ZpZXdzL2ZsdXNoLmpzJztcbmltcG9ydCB7IEVycm9yUGFnZSB9IGZyb20gJy4vdmlld3MvZXJyb3IuanMnO1xuXG5pbXBvcnQgdHlwZSB7IEZhc3RpZnlFcnJvciwgRmFzdGlmeUluc3RhbmNlLCBGYXN0aWZ5UGx1Z2luT3B0aW9ucywgRmFzdGlmeVJlcGx5IH0gZnJvbSAnZmFzdGlmeSc7XG5cbmNvbnN0IF9maWxlbmFtZSA9IGZpbGVVUkxUb1BhdGgoaW1wb3J0Lm1ldGEudXJsKTtcbmNvbnN0IF9kaXJuYW1lID0gZGlybmFtZShfZmlsZW5hbWUpO1xuXG5sZXQgcm9vdERpciA9IF9kaXJuYW1lO1xuLy8g6KaL44Gk44GL44KL44G+44Gn5LiK44Gr6YGh44KLXG53aGlsZSAoIWZzLmV4aXN0c1N5bmMocmVzb2x2ZShyb290RGlyLCAncGFja2FnZXMnKSkpIHtcblx0Y29uc3QgcGFyZW50RGlyID0gZGlybmFtZShyb290RGlyKTtcblx0aWYgKHBhcmVudERpciA9PT0gcm9vdERpcikge1xuXHRcdHRocm93IG5ldyBFcnJvcignQ2Fubm90IGZpbmQgcm9vdCBkaXJlY3RvcnknKTtcblx0fVxuXHRyb290RGlyID0gcGFyZW50RGlyO1xufVxuXG5jb25zdCBiYWNrZW5kUm9vdERpciA9IHJlc29sdmUocm9vdERpciwgJ3BhY2thZ2VzL2JhY2tlbmQnKTtcbmNvbnN0IGZyb250ZW5kUm9vdERpciA9IHJlc29sdmUocm9vdERpciwgJ3BhY2thZ2VzL2Zyb250ZW5kJyk7XG5cbmNvbnN0IHN0YXRpY0Fzc2V0cyA9IHJlc29sdmUoYmFja2VuZFJvb3REaXIsICdhc3NldHMnKTtcbmNvbnN0IGNsaWVudEFzc2V0cyA9IHJlc29sdmUoZnJvbnRlbmRSb290RGlyLCAnYXNzZXRzJyk7XG5jb25zdCBhc3NldHMgPSByZXNvbHZlKHJvb3REaXIsICdidWlsdC9fZnJvbnRlbmRfZGlzdF8nKTtcbmNvbnN0IHN3QXNzZXRzID0gcmVzb2x2ZShyb290RGlyLCAnYnVpbHQvX3N3X2Rpc3RfJyk7XG5jb25zdCBmbHVlbnRFbW9qaXNEaXIgPSByZXNvbHZlKHJvb3REaXIsICdmbHVlbnQtZW1vamlzL2Rpc3QnKTtcbmNvbnN0IHR3ZW1vamlEaXIgPSByZXNvbHZlKGJhY2tlbmRSb290RGlyLCAnbm9kZV9tb2R1bGVzL0BkaXNjb3JkYXBwL3R3ZW1vamkvZGlzdC9zdmcnKTtcbmNvbnN0IGZyb250ZW5kVml0ZU91dCA9IHJlc29sdmUocm9vdERpciwgJ2J1aWx0L19mcm9udGVuZF92aXRlXycpO1xuY29uc3QgZnJvbnRlbmRFbWJlZFZpdGVPdXQgPSByZXNvbHZlKHJvb3REaXIsICdidWlsdC9fZnJvbnRlbmRfZW1iZWRfdml0ZV8nKTtcbmNvbnN0IHRhcmJhbGwgPSByZXNvbHZlKHJvb3REaXIsICdidWlsdC90YXJiYWxsJyk7XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBjbGFzcyBDbGllbnRTZXJ2ZXJTZXJ2aWNlIHtcblx0cHJpdmF0ZSBsb2dnZXI6IExvZ2dlcjtcblxuXHRjb25zdHJ1Y3Rvcihcblx0XHRASW5qZWN0KERJLmNvbmZpZylcblx0XHRwcml2YXRlIGNvbmZpZzogQ29uZmlnLFxuXG5cdFx0QEluamVjdChESS5tZXRhKVxuXHRcdHByaXZhdGUgbWV0YTogTWlNZXRhLFxuXG5cdFx0QEluamVjdChESS51c2Vyc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSB1c2Vyc1JlcG9zaXRvcnk6IFVzZXJzUmVwb3NpdG9yeSxcblxuXHRcdEBJbmplY3QoREkudXNlclByb2ZpbGVzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIHVzZXJQcm9maWxlc1JlcG9zaXRvcnk6IFVzZXJQcm9maWxlc1JlcG9zaXRvcnksXG5cblx0XHRASW5qZWN0KERJLm5vdGVzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIG5vdGVzUmVwb3NpdG9yeTogTm90ZXNSZXBvc2l0b3J5LFxuXG5cdFx0QEluamVjdChESS5nYWxsZXJ5UG9zdHNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgZ2FsbGVyeVBvc3RzUmVwb3NpdG9yeTogR2FsbGVyeVBvc3RzUmVwb3NpdG9yeSxcblxuXHRcdEBJbmplY3QoREkuY2hhbm5lbHNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgY2hhbm5lbHNSZXBvc2l0b3J5OiBDaGFubmVsc1JlcG9zaXRvcnksXG5cblx0XHRASW5qZWN0KERJLmNsaXBzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIGNsaXBzUmVwb3NpdG9yeTogQ2xpcHNSZXBvc2l0b3J5LFxuXG5cdFx0QEluamVjdChESS5wYWdlc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSBwYWdlc1JlcG9zaXRvcnk6IFBhZ2VzUmVwb3NpdG9yeSxcblxuXHRcdEBJbmplY3QoREkuZmxhc2hzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIGZsYXNoc1JlcG9zaXRvcnk6IEZsYXNoc1JlcG9zaXRvcnksXG5cblx0XHRASW5qZWN0KERJLnJldmVyc2lHYW1lc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSByZXZlcnNpR2FtZXNSZXBvc2l0b3J5OiBSZXZlcnNpR2FtZXNSZXBvc2l0b3J5LFxuXG5cdFx0QEluamVjdChESS5hbm5vdW5jZW1lbnRzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIGFubm91bmNlbWVudHNSZXBvc2l0b3J5OiBBbm5vdW5jZW1lbnRzUmVwb3NpdG9yeSxcblxuXHRcdHByaXZhdGUgZmxhc2hFbnRpdHlTZXJ2aWNlOiBGbGFzaEVudGl0eVNlcnZpY2UsXG5cdFx0cHJpdmF0ZSB1c2VyRW50aXR5U2VydmljZTogVXNlckVudGl0eVNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBub3RlRW50aXR5U2VydmljZTogTm90ZUVudGl0eVNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBwYWdlRW50aXR5U2VydmljZTogUGFnZUVudGl0eVNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBnYWxsZXJ5UG9zdEVudGl0eVNlcnZpY2U6IEdhbGxlcnlQb3N0RW50aXR5U2VydmljZSxcblx0XHRwcml2YXRlIGNsaXBFbnRpdHlTZXJ2aWNlOiBDbGlwRW50aXR5U2VydmljZSxcblx0XHRwcml2YXRlIGNoYW5uZWxFbnRpdHlTZXJ2aWNlOiBDaGFubmVsRW50aXR5U2VydmljZSxcblx0XHRwcml2YXRlIHJldmVyc2lHYW1lRW50aXR5U2VydmljZTogUmV2ZXJzaUdhbWVFbnRpdHlTZXJ2aWNlLFxuXHRcdHByaXZhdGUgYW5ub3VuY2VtZW50RW50aXR5U2VydmljZTogQW5ub3VuY2VtZW50RW50aXR5U2VydmljZSxcblx0XHRwcml2YXRlIHVybFByZXZpZXdTZXJ2aWNlOiBVcmxQcmV2aWV3U2VydmljZSxcblx0XHRwcml2YXRlIGZlZWRTZXJ2aWNlOiBGZWVkU2VydmljZSxcblx0XHRwcml2YXRlIGh0bWxUZW1wbGF0ZVNlcnZpY2U6IEh0bWxUZW1wbGF0ZVNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBjbGllbnRMb2dnZXJTZXJ2aWNlOiBDbGllbnRMb2dnZXJTZXJ2aWNlLFxuXHQpIHtcblx0XHQvL3RoaXMuY3JlYXRlU2VydmVyID0gdGhpcy5jcmVhdGVTZXJ2ZXIuYmluZCh0aGlzKTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwcml2YXRlIGFzeW5jIG1hbmlmZXN0SGFuZGxlcihyZXBseTogRmFzdGlmeVJlcGx5KSB7XG5cdFx0bGV0IG1hbmlmZXN0ID0ge1xuXHRcdFx0Ly8g56m65paH5a2X5YiX44Gu5aC05ZCI5Y+z6L6644KS5L2/44GE44Gf44GE44Gf44KBXG5cdFx0XHQvLyBlc2xpbnQtZGlzYWJsZS1uZXh0LWxpbmUgQHR5cGVzY3JpcHQtZXNsaW50L3ByZWZlci1udWxsaXNoLWNvYWxlc2Npbmdcblx0XHRcdCdzaG9ydF9uYW1lJzogdGhpcy5tZXRhLnNob3J0TmFtZSB8fCB0aGlzLm1ldGEubmFtZSB8fCB0aGlzLmNvbmZpZy5ob3N0LFxuXHRcdFx0Ly8g56m65paH5a2X5YiX44Gu5aC05ZCI5Y+z6L6644KS5L2/44GE44Gf44GE44Gf44KBXG5cdFx0XHQvLyBlc2xpbnQtZGlzYWJsZS1uZXh0LWxpbmUgQHR5cGVzY3JpcHQtZXNsaW50L3ByZWZlci1udWxsaXNoLWNvYWxlc2Npbmdcblx0XHRcdCduYW1lJzogdGhpcy5tZXRhLm5hbWUgfHwgdGhpcy5jb25maWcuaG9zdCxcblx0XHRcdCdzdGFydF91cmwnOiAnLycsXG5cdFx0XHQnZGlzcGxheSc6ICdzdGFuZGFsb25lJyxcblx0XHRcdCdiYWNrZ3JvdW5kX2NvbG9yJzogJyMzMTNhNDInLFxuXHRcdFx0Ly8g56m65paH5a2X5YiX44Gu5aC05ZCI5Y+z6L6644KS5L2/44GE44Gf44GE44Gf44KBXG5cdFx0XHQvLyBlc2xpbnQtZGlzYWJsZS1uZXh0LWxpbmUgQHR5cGVzY3JpcHQtZXNsaW50L3ByZWZlci1udWxsaXNoLWNvYWxlc2Npbmdcblx0XHRcdCd0aGVtZV9jb2xvcic6IHRoaXMubWV0YS50aGVtZUNvbG9yIHx8ICcjODZiMzAwJyxcblx0XHRcdCdpY29ucyc6IFt7XG5cdFx0XHRcdC8vIOepuuaWh+Wtl+WIl+OBruWgtOWQiOWPs+i+uuOCkuS9v+OBhOOBn+OBhOOBn+OCgVxuXHRcdFx0XHQvLyBlc2xpbnQtZGlzYWJsZS1uZXh0LWxpbmUgQHR5cGVzY3JpcHQtZXNsaW50L3ByZWZlci1udWxsaXNoLWNvYWxlc2Npbmdcblx0XHRcdFx0J3NyYyc6IHRoaXMubWV0YS5hcHAxOTJJY29uVXJsIHx8ICcvc3RhdGljLWFzc2V0cy9pY29ucy8xOTIucG5nJyxcblx0XHRcdFx0J3NpemVzJzogJzE5MngxOTInLFxuXHRcdFx0XHQndHlwZSc6ICdpbWFnZS9wbmcnLFxuXHRcdFx0XHQncHVycG9zZSc6ICdtYXNrYWJsZScsXG5cdFx0XHR9LCB7XG5cdFx0XHRcdC8vIOepuuaWh+Wtl+WIl+OBruWgtOWQiOWPs+i+uuOCkuS9v+OBhOOBn+OBhOOBn+OCgVxuXHRcdFx0XHQvLyBlc2xpbnQtZGlzYWJsZS1uZXh0LWxpbmUgQHR5cGVzY3JpcHQtZXNsaW50L3ByZWZlci1udWxsaXNoLWNvYWxlc2Npbmdcblx0XHRcdFx0J3NyYyc6IHRoaXMubWV0YS5hcHA1MTJJY29uVXJsIHx8ICcvc3RhdGljLWFzc2V0cy9pY29ucy81MTIucG5nJyxcblx0XHRcdFx0J3NpemVzJzogJzUxMng1MTInLFxuXHRcdFx0XHQndHlwZSc6ICdpbWFnZS9wbmcnLFxuXHRcdFx0XHQncHVycG9zZSc6ICdtYXNrYWJsZScsXG5cdFx0XHR9LCB7XG5cdFx0XHRcdCdzcmMnOiAnL3N0YXRpYy1hc3NldHMvc3BsYXNoLnBuZycsXG5cdFx0XHRcdCdzaXplcyc6ICczMDB4MzAwJyxcblx0XHRcdFx0J3R5cGUnOiAnaW1hZ2UvcG5nJyxcblx0XHRcdFx0J3B1cnBvc2UnOiAnYW55Jyxcblx0XHRcdH1dLFxuXHRcdFx0J3NoYXJlX3RhcmdldCc6IHtcblx0XHRcdFx0J2FjdGlvbic6ICcvc2hhcmUvJyxcblx0XHRcdFx0J21ldGhvZCc6ICdHRVQnLFxuXHRcdFx0XHQnZW5jdHlwZSc6ICdhcHBsaWNhdGlvbi94LXd3dy1mb3JtLXVybGVuY29kZWQnLFxuXHRcdFx0XHQncGFyYW1zJzoge1xuXHRcdFx0XHRcdCd0aXRsZSc6ICd0aXRsZScsXG5cdFx0XHRcdFx0J3RleHQnOiAndGV4dCcsXG5cdFx0XHRcdFx0J3VybCc6ICd1cmwnLFxuXHRcdFx0XHR9LFxuXHRcdFx0fSxcblx0XHRcdCdzaG9ydGN1dHMnOiBbe1xuXHRcdFx0XHQnbmFtZSc6ICdTYWZlbW9kZScsXG5cdFx0XHRcdCd1cmwnOiAnLz9zYWZlbW9kZT10cnVlJyxcblx0XHRcdH1dLFxuXHRcdH07XG5cblx0XHRtYW5pZmVzdCA9IHtcblx0XHRcdC4uLm1hbmlmZXN0LFxuXHRcdFx0Li4uSlNPTi5wYXJzZSh0aGlzLm1ldGEubWFuaWZlc3RKc29uT3ZlcnJpZGUgPT09ICcnID8gJ3t9JyA6IHRoaXMubWV0YS5tYW5pZmVzdEpzb25PdmVycmlkZSksXG5cdFx0fTtcblxuXHRcdHJlcGx5LmhlYWRlcignQ2FjaGUtQ29udHJvbCcsICdtYXgtYWdlPTMwMCcpO1xuXHRcdHJldHVybiAobWFuaWZlc3QpO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBjcmVhdGVTZXJ2ZXIoZmFzdGlmeTogRmFzdGlmeUluc3RhbmNlLCBvcHRpb25zOiBGYXN0aWZ5UGx1Z2luT3B0aW9ucywgZG9uZTogKGVycj86IEVycm9yKSA9PiB2b2lkKSB7XG5cdFx0Y29uc3QgY29uZmlnVXJsID0gbmV3IFVSTCh0aGlzLmNvbmZpZy51cmwpO1xuXG5cdFx0ZmFzdGlmeS5hZGRIb29rKCdvblJlcXVlc3QnLCAocmVxdWVzdCwgcmVwbHksIGRvbmUpID0+IHtcblx0XHRcdC8vIOOCr+ODquODg+OCr+OCuOODo+ODg+OCreODs+OCsOmYsuatouOBruOBn+OCgWlGcmFtZeOBruS4reOBq+WFpeOCjOOCieOCjOOBquOBhOOCiOOBhuOBq+OBmeOCi1xuXHRcdFx0cmVwbHkuaGVhZGVyKCdYLUZyYW1lLU9wdGlvbnMnLCAnREVOWScpO1xuXHRcdFx0ZG9uZSgpO1xuXHRcdH0pO1xuXG5cdFx0Ly8jcmVnaW9uIHZpdGUgYXNzZXRzXG5cdFx0aWYgKHRoaXMuY29uZmlnLmZyb250ZW5kRW1iZWRNYW5pZmVzdEV4aXN0cykge1xuXHRcdFx0Y29uc29sZS5sb2coYFtDbGllbnRTZXJ2ZXJTZXJ2aWNlXSBVc2luZyBidWlsdCBmcm9udGVuZCB2aXRlIGFzc2V0cy4gJHtmcm9udGVuZFZpdGVPdXR9YCk7XG5cdFx0XHRmYXN0aWZ5LnJlZ2lzdGVyKChmYXN0aWZ5LCBvcHRpb25zLCBkb25lKSA9PiB7XG5cdFx0XHRcdGZhc3RpZnkucmVnaXN0ZXIoZmFzdGlmeVN0YXRpYywge1xuXHRcdFx0XHRcdHJvb3Q6IGZyb250ZW5kVml0ZU91dCxcblx0XHRcdFx0XHRwcmVmaXg6ICcvdml0ZS8nLFxuXHRcdFx0XHRcdG1heEFnZTogbXMoJzMwIGRheXMnKSxcblx0XHRcdFx0XHRpbW11dGFibGU6IHRydWUsXG5cdFx0XHRcdFx0ZGVjb3JhdGVSZXBseTogZmFsc2UsXG5cdFx0XHRcdH0pO1xuXHRcdFx0XHRmYXN0aWZ5LnJlZ2lzdGVyKGZhc3RpZnlTdGF0aWMsIHtcblx0XHRcdFx0XHRyb290OiBmcm9udGVuZEVtYmVkVml0ZU91dCxcblx0XHRcdFx0XHRwcmVmaXg6ICcvZW1iZWRfdml0ZS8nLFxuXHRcdFx0XHRcdG1heEFnZTogbXMoJzMwIGRheXMnKSxcblx0XHRcdFx0XHRpbW11dGFibGU6IHRydWUsXG5cdFx0XHRcdFx0ZGVjb3JhdGVSZXBseTogZmFsc2UsXG5cdFx0XHRcdH0pO1xuXHRcdFx0XHRmYXN0aWZ5LmFkZEhvb2soJ29uUmVxdWVzdCcsIGhhbmRsZVJlcXVlc3RSZWRpcmVjdFRvT21pdFNlYXJjaCk7XG5cdFx0XHRcdGRvbmUoKTtcblx0XHRcdH0pO1xuXHRcdH0gZWxzZSB7XG5cdFx0XHRjb25zb2xlLmxvZygnW0NsaWVudFNlcnZlclNlcnZpY2VdIFByb3h5aW5nIHRvIFZpdGUgZGV2IHNlcnZlci4nKTtcblx0XHRcdGNvbnN0IHVybE9yaWdpbldpdGhvdXRQb3J0ID0gY29uZmlnVXJsLm9yaWdpbi5yZXBsYWNlKC86XFxkKyQvLCAnJyk7XG5cblx0XHRcdGNvbnN0IHBvcnQgPSAocHJvY2Vzcy5lbnYuVklURV9QT1JUID8/ICc1MTczJyk7XG5cdFx0XHRmYXN0aWZ5LnJlZ2lzdGVyKGZhc3RpZnlQcm94eSwge1xuXHRcdFx0XHR1cHN0cmVhbTogdXJsT3JpZ2luV2l0aG91dFBvcnQgKyAnOicgKyBwb3J0LFxuXHRcdFx0XHRwcmVmaXg6ICcvdml0ZScsXG5cdFx0XHRcdHJld3JpdGVQcmVmaXg6ICcvdml0ZScsXG5cdFx0XHR9KTtcblxuXHRcdFx0Y29uc3QgZW1iZWRQb3J0ID0gKHByb2Nlc3MuZW52LkVNQkVEX1ZJVEVfUE9SVCA/PyAnNTE3NCcpO1xuXHRcdFx0ZmFzdGlmeS5yZWdpc3RlcihmYXN0aWZ5UHJveHksIHtcblx0XHRcdFx0dXBzdHJlYW06IHVybE9yaWdpbldpdGhvdXRQb3J0ICsgJzonICsgZW1iZWRQb3J0LFxuXHRcdFx0XHRwcmVmaXg6ICcvZW1iZWRfdml0ZScsXG5cdFx0XHRcdHJld3JpdGVQcmVmaXg6ICcvZW1iZWRfdml0ZScsXG5cdFx0XHR9KTtcblx0XHR9XG5cdFx0Ly8jZW5kcmVnaW9uXG5cblx0XHQvLyNyZWdpb24gc3RhdGljIGFzc2V0c1xuXG5cdFx0ZmFzdGlmeS5yZWdpc3RlcihmYXN0aWZ5U3RhdGljLCB7XG5cdFx0XHRyb290OiBzdGF0aWNBc3NldHMsXG5cdFx0XHRwcmVmaXg6ICcvc3RhdGljLWFzc2V0cy8nLFxuXHRcdFx0bWF4QWdlOiBtcygnNyBkYXlzJyksXG5cdFx0XHRkZWNvcmF0ZVJlcGx5OiBmYWxzZSxcblx0XHR9KTtcblxuXHRcdGZhc3RpZnkucmVnaXN0ZXIoZmFzdGlmeVN0YXRpYywge1xuXHRcdFx0cm9vdDogY2xpZW50QXNzZXRzLFxuXHRcdFx0cHJlZml4OiAnL2NsaWVudC1hc3NldHMvJyxcblx0XHRcdG1heEFnZTogbXMoJzcgZGF5cycpLFxuXHRcdFx0ZGVjb3JhdGVSZXBseTogZmFsc2UsXG5cdFx0fSk7XG5cblx0XHRmYXN0aWZ5LnJlZ2lzdGVyKGZhc3RpZnlTdGF0aWMsIHtcblx0XHRcdHJvb3Q6IGFzc2V0cyxcblx0XHRcdHByZWZpeDogJy9hc3NldHMvJyxcblx0XHRcdG1heEFnZTogbXMoJzcgZGF5cycpLFxuXHRcdFx0ZGVjb3JhdGVSZXBseTogZmFsc2UsXG5cdFx0fSk7XG5cblx0XHRmYXN0aWZ5LnJlZ2lzdGVyKChmYXN0aWZ5LCBvcHRpb25zLCBkb25lKSA9PiB7XG5cdFx0XHRmYXN0aWZ5LnJlZ2lzdGVyKGZhc3RpZnlTdGF0aWMsIHtcblx0XHRcdFx0cm9vdDogdGFyYmFsbCxcblx0XHRcdFx0cHJlZml4OiAnL3RhcmJhbGwvJyxcblx0XHRcdFx0bWF4QWdlOiBtcygnMzAgZGF5cycpLFxuXHRcdFx0XHRpbW11dGFibGU6IHRydWUsXG5cdFx0XHRcdGRlY29yYXRlUmVwbHk6IGZhbHNlLFxuXHRcdFx0fSk7XG5cdFx0XHRmYXN0aWZ5LmFkZEhvb2soJ29uUmVxdWVzdCcsIGhhbmRsZVJlcXVlc3RSZWRpcmVjdFRvT21pdFNlYXJjaCk7XG5cdFx0XHRkb25lKCk7XG5cdFx0fSk7XG5cblx0XHRmYXN0aWZ5LmdldCgnL2Zhdmljb24uaWNvJywgYXN5bmMgKHJlcXVlc3QsIHJlcGx5KSA9PiB7XG5cdFx0XHRyZXR1cm4gcmVwbHkuc2VuZEZpbGUoJy9mYXZpY29uLmljbycsIHN0YXRpY0Fzc2V0cyk7XG5cdFx0fSk7XG5cblx0XHRmYXN0aWZ5LmdldCgnL2FwcGxlLXRvdWNoLWljb24ucG5nJywgYXN5bmMgKHJlcXVlc3QsIHJlcGx5KSA9PiB7XG5cdFx0XHRyZXR1cm4gcmVwbHkuc2VuZEZpbGUoJy9hcHBsZS10b3VjaC1pY29uLnBuZycsIHN0YXRpY0Fzc2V0cyk7XG5cdFx0fSk7XG5cblx0XHRmYXN0aWZ5LmdldDx7IFBhcmFtczogeyBwYXRoOiBzdHJpbmcgfSB9PignL2ZsdWVudC1lbW9qaS86cGF0aCguKiknLCBhc3luYyAocmVxdWVzdCwgcmVwbHkpID0+IHtcblx0XHRcdGNvbnN0IHBhdGggPSByZXF1ZXN0LnBhcmFtcy5wYXRoO1xuXG5cdFx0XHRpZiAoIXBhdGgubWF0Y2goL15bMC05YS1mLV0rXFwucG5nJC8pKSB7XG5cdFx0XHRcdHJlcGx5LmNvZGUoNDA0KTtcblx0XHRcdFx0cmV0dXJuO1xuXHRcdFx0fVxuXG5cdFx0XHRyZXBseS5oZWFkZXIoJ0NvbnRlbnQtU2VjdXJpdHktUG9saWN5JywgJ2RlZmF1bHQtc3JjIFxcJ25vbmVcXCc7IHN0eWxlLXNyYyBcXCd1bnNhZmUtaW5saW5lXFwnJyk7XG5cblx0XHRcdHJldHVybiByZXBseS5zZW5kRmlsZShwYXRoLCBmbHVlbnRFbW9qaXNEaXIsIHtcblx0XHRcdFx0bWF4QWdlOiBtcygnMzAgZGF5cycpLFxuXHRcdFx0fSk7XG5cdFx0fSk7XG5cblx0XHRmYXN0aWZ5LmdldDx7IFBhcmFtczogeyBwYXRoOiBzdHJpbmcgfSB9PignL3R3ZW1vamkvOnBhdGgoLiopJywgYXN5bmMgKHJlcXVlc3QsIHJlcGx5KSA9PiB7XG5cdFx0XHRjb25zdCBwYXRoID0gcmVxdWVzdC5wYXJhbXMucGF0aDtcblxuXHRcdFx0aWYgKCFwYXRoLm1hdGNoKC9eWzAtOWEtZi1dK1xcLnN2ZyQvKSkge1xuXHRcdFx0XHRyZXBseS5jb2RlKDQwNCk7XG5cdFx0XHRcdHJldHVybjtcblx0XHRcdH1cblxuXHRcdFx0cmVwbHkuaGVhZGVyKCdDb250ZW50LVNlY3VyaXR5LVBvbGljeScsICdkZWZhdWx0LXNyYyBcXCdub25lXFwnOyBzdHlsZS1zcmMgXFwndW5zYWZlLWlubGluZVxcJycpO1xuXG5cdFx0XHRyZXR1cm4gcmVwbHkuc2VuZEZpbGUocGF0aCwgdHdlbW9qaURpciwge1xuXHRcdFx0XHRtYXhBZ2U6IG1zKCczMCBkYXlzJyksXG5cdFx0XHR9KTtcblx0XHR9KTtcblxuXHRcdGZhc3RpZnkuZ2V0PHsgUGFyYW1zOiB7IHBhdGg6IHN0cmluZyB9IH0+KCcvdHdlbW9qaS1iYWRnZS86cGF0aCguKiknLCBhc3luYyAocmVxdWVzdCwgcmVwbHkpID0+IHtcblx0XHRcdGNvbnN0IHBhdGggPSByZXF1ZXN0LnBhcmFtcy5wYXRoO1xuXG5cdFx0XHRpZiAoIXBhdGgubWF0Y2goL15bMC05YS1mLV0rXFwucG5nJC8pKSB7XG5cdFx0XHRcdHJlcGx5LmNvZGUoNDA0KTtcblx0XHRcdFx0cmV0dXJuO1xuXHRcdFx0fVxuXG5cdFx0XHRjb25zdCBtYXNrID0gYXdhaXQgc2hhcnAoXG5cdFx0XHRcdGAke3R3ZW1vamlEaXJ9LyR7cGF0aC5yZXBsYWNlKCcucG5nJywgJycpfS5zdmdgLFxuXHRcdFx0XHR7IGRlbnNpdHk6IDEwMDAgfSxcblx0XHRcdClcblx0XHRcdFx0LnJlc2l6ZSg0ODgsIDQ4OClcblx0XHRcdFx0LmdyZXlzY2FsZSgpXG5cdFx0XHRcdC5ub3JtYWxpc2UoKVxuXHRcdFx0XHQubGluZWFyKDEuNzUsIC0oMTI4ICogMS43NSkgKyAxMjgpIC8vIDEuNzV4IGNvbnRyYXN0XG5cdFx0XHRcdC5mbGF0dGVuKHsgYmFja2dyb3VuZDogJyMwMDAnIH0pXG5cdFx0XHRcdC5leHRlbmQoe1xuXHRcdFx0XHRcdHRvcDogMTIsXG5cdFx0XHRcdFx0Ym90dG9tOiAxMixcblx0XHRcdFx0XHRsZWZ0OiAxMixcblx0XHRcdFx0XHRyaWdodDogMTIsXG5cdFx0XHRcdFx0YmFja2dyb3VuZDogJyMwMDAnLFxuXHRcdFx0XHR9KVxuXHRcdFx0XHQudG9Db2xvcnNwYWNlKCdiLXcnKVxuXHRcdFx0XHQucG5nKClcblx0XHRcdFx0LnRvQnVmZmVyKCk7XG5cblx0XHRcdGNvbnN0IGJ1ZmZlciA9IGF3YWl0IHNoYXJwKHtcblx0XHRcdFx0Y3JlYXRlOiB7IHdpZHRoOiA1MTIsIGhlaWdodDogNTEyLCBjaGFubmVsczogNCwgYmFja2dyb3VuZDogeyByOiAwLCBnOiAwLCBiOiAwLCBhbHBoYTogMCB9IH0sXG5cdFx0XHR9KVxuXHRcdFx0XHQucGlwZWxpbmVDb2xvcnNwYWNlKCdiLXcnKVxuXHRcdFx0XHQuYm9vbGVhbihtYXNrLCAnZW9yJylcblx0XHRcdFx0LnJlc2l6ZSg5NiwgOTYpXG5cdFx0XHRcdC5wbmcoKVxuXHRcdFx0XHQudG9CdWZmZXIoKTtcblxuXHRcdFx0cmVwbHkuaGVhZGVyKCdDb250ZW50LVNlY3VyaXR5LVBvbGljeScsICdkZWZhdWx0LXNyYyBcXCdub25lXFwnOyBzdHlsZS1zcmMgXFwndW5zYWZlLWlubGluZVxcJycpO1xuXHRcdFx0cmVwbHkuaGVhZGVyKCdDYWNoZS1Db250cm9sJywgJ21heC1hZ2U9MjU5MjAwMCcpO1xuXHRcdFx0cmVwbHkuaGVhZGVyKCdDb250ZW50LVR5cGUnLCAnaW1hZ2UvcG5nJyk7XG5cdFx0XHRyZXR1cm4gYnVmZmVyO1xuXHRcdH0pO1xuXG5cdFx0Ly8gU2VydmljZVdvcmtlclxuXHRcdGZhc3RpZnkuZ2V0KCcvc3cuanMnLCBhc3luYyAocmVxdWVzdCwgcmVwbHkpID0+IHtcblx0XHRcdHJldHVybiBhd2FpdCByZXBseS5zZW5kRmlsZSgnL3N3LmpzJywgc3dBc3NldHMsIHtcblx0XHRcdFx0bWF4QWdlOiBtcygnMTAgbWludXRlcycpLFxuXHRcdFx0fSk7XG5cdFx0fSk7XG5cblx0XHQvLyBNYW5pZmVzdFxuXHRcdGZhc3RpZnkuZ2V0KCcvbWFuaWZlc3QuanNvbicsIGFzeW5jIChyZXF1ZXN0LCByZXBseSkgPT4gYXdhaXQgdGhpcy5tYW5pZmVzdEhhbmRsZXIocmVwbHkpKTtcblxuXHRcdC8vIEVtYmVkIEphdmFzY3JpcHRcblx0XHRmYXN0aWZ5LmdldCgnL2VtYmVkLmpzJywgYXN5bmMgKHJlcXVlc3QsIHJlcGx5KSA9PiB7XG5cdFx0XHRyZXR1cm4gYXdhaXQgcmVwbHkuc2VuZEZpbGUoJy9lbWJlZC5qcycsIHN0YXRpY0Fzc2V0cywge1xuXHRcdFx0XHRtYXhBZ2U6IG1zKCcxIGRheScpLFxuXHRcdFx0fSk7XG5cdFx0fSk7XG5cblx0XHRmYXN0aWZ5LmdldCgnL3JvYm90cy50eHQnLCBhc3luYyAocmVxdWVzdCwgcmVwbHkpID0+IHtcblx0XHRcdHJldHVybiBhd2FpdCByZXBseS5zZW5kRmlsZSgnL3JvYm90cy50eHQnLCBzdGF0aWNBc3NldHMpO1xuXHRcdH0pO1xuXG5cdFx0Ly8gT3BlblNlYXJjaCBYTUxcblx0XHRmYXN0aWZ5LmdldCgnL29wZW5zZWFyY2gueG1sJywgYXN5bmMgKHJlcXVlc3QsIHJlcGx5KSA9PiB7XG5cdFx0XHRjb25zdCBuYW1lID0gdGhpcy5tZXRhLm5hbWUgPz8gJ01pc3NrZXknO1xuXHRcdFx0bGV0IGNvbnRlbnQgPSAnJztcblx0XHRcdGNvbnRlbnQgKz0gJzxPcGVuU2VhcmNoRGVzY3JpcHRpb24geG1sbnM9XCJodHRwOi8vYTkuY29tLy0vc3BlYy9vcGVuc2VhcmNoLzEuMS9cIiB4bWxuczptb3o9XCJodHRwOi8vd3d3Lm1vemlsbGEub3JnLzIwMDYvYnJvd3Nlci9zZWFyY2gvXCI+Jztcblx0XHRcdGNvbnRlbnQgKz0gYDxTaG9ydE5hbWU+JHtuYW1lfTwvU2hvcnROYW1lPmA7XG5cdFx0XHRjb250ZW50ICs9IGA8RGVzY3JpcHRpb24+JHtuYW1lfSBTZWFyY2g8L0Rlc2NyaXB0aW9uPmA7XG5cdFx0XHRjb250ZW50ICs9ICc8SW5wdXRFbmNvZGluZz5VVEYtODwvSW5wdXRFbmNvZGluZz4nO1xuXHRcdFx0Y29udGVudCArPSBgPEltYWdlIHdpZHRoPVwiMTZcIiBoZWlnaHQ9XCIxNlwiIHR5cGU9XCJpbWFnZS94LWljb25cIj4ke3RoaXMuY29uZmlnLnVybH0vZmF2aWNvbi5pY288L0ltYWdlPmA7XG5cdFx0XHRjb250ZW50ICs9IGA8VXJsIHR5cGU9XCJ0ZXh0L2h0bWxcIiB0ZW1wbGF0ZT1cIiR7dGhpcy5jb25maWcudXJsfS9zZWFyY2g/cT17c2VhcmNoVGVybXN9XCIvPmA7XG5cdFx0XHRjb250ZW50ICs9ICc8L09wZW5TZWFyY2hEZXNjcmlwdGlvbj4nO1xuXG5cdFx0XHRyZXBseS5oZWFkZXIoJ0NvbnRlbnQtVHlwZScsICdhcHBsaWNhdGlvbi9vcGVuc2VhcmNoZGVzY3JpcHRpb24reG1sJyk7XG5cdFx0XHRyZXR1cm4gYXdhaXQgcmVwbHkuc2VuZChjb250ZW50KTtcblx0XHR9KTtcblxuXHRcdC8vI2VuZHJlZ2lvblxuXG5cdFx0Y29uc3QgcmVuZGVyQmFzZSA9IGFzeW5jIChyZXBseTogRmFzdGlmeVJlcGx5LCBkYXRhOiBQYXJ0aWFsPFBhcmFtZXRlcnM8dHlwZW9mIEJhc2VQYWdlPlswXT4gPSB7fSkgPT4ge1xuXHRcdFx0cmVwbHkuaGVhZGVyKCdDYWNoZS1Db250cm9sJywgJ3B1YmxpYywgbWF4LWFnZT0zMCcpO1xuXHRcdFx0cmV0dXJuIGF3YWl0IEh0bWxUZW1wbGF0ZVNlcnZpY2UucmVwbHlIdG1sKHJlcGx5LCBCYXNlUGFnZSh7XG5cdFx0XHRcdGltZzogdGhpcy5tZXRhLmJhbm5lclVybCA/PyB1bmRlZmluZWQsXG5cdFx0XHRcdHRpdGxlOiB0aGlzLm1ldGEubmFtZSA/PyAnTWlzc2tleScsXG5cdFx0XHRcdGRlc2M6IHRoaXMubWV0YS5kZXNjcmlwdGlvbiA/PyB1bmRlZmluZWQsXG5cdFx0XHRcdC4uLmF3YWl0IHRoaXMuaHRtbFRlbXBsYXRlU2VydmljZS5nZXRDb21tb25EYXRhKCksXG5cdFx0XHRcdC4uLmRhdGEsXG5cdFx0XHR9KSk7XG5cdFx0fTtcblxuXHRcdC8vIFVSTCBwcmV2aWV3IGVuZHBvaW50XG5cdFx0ZmFzdGlmeS5nZXQ8eyBRdWVyeXN0cmluZzogeyB1cmw6IHN0cmluZzsgbGFuZzogc3RyaW5nOyB9IH0+KCcvdXJsJywgKHJlcXVlc3QsIHJlcGx5KSA9PiB0aGlzLnVybFByZXZpZXdTZXJ2aWNlLmhhbmRsZShyZXF1ZXN0LCByZXBseSkpO1xuXG5cdFx0Y29uc3QgZ2V0RmVlZCA9IGFzeW5jIChhY2N0OiBzdHJpbmcpID0+IHtcblx0XHRcdGNvbnN0IHsgdXNlcm5hbWUsIGhvc3QgfSA9IEFjY3QucGFyc2UoYWNjdCk7XG5cdFx0XHRjb25zdCB1c2VyID0gYXdhaXQgdGhpcy51c2Vyc1JlcG9zaXRvcnkuZmluZE9uZUJ5KHtcblx0XHRcdFx0dXNlcm5hbWVMb3dlcjogdXNlcm5hbWUudG9Mb3dlckNhc2UoKSxcblx0XHRcdFx0aG9zdDogaG9zdCA/PyBJc051bGwoKSxcblx0XHRcdFx0aXNTdXNwZW5kZWQ6IGZhbHNlLFxuXHRcdFx0XHRyZXF1aXJlU2lnbmluVG9WaWV3Q29udGVudHM6IGZhbHNlLFxuXHRcdFx0fSk7XG5cblx0XHRcdHJldHVybiB1c2VyICYmIGF3YWl0IHRoaXMuZmVlZFNlcnZpY2UucGFja0ZlZWQodXNlcik7XG5cdFx0fTtcblxuXHRcdC8vIEF0b21cblx0XHRmYXN0aWZ5LmdldDx7IFBhcmFtczogeyB1c2VyPzogc3RyaW5nOyB9IH0+KCcvQDp1c2VyLmF0b20nLCBhc3luYyAocmVxdWVzdCwgcmVwbHkpID0+IHtcblx0XHRcdGlmIChyZXF1ZXN0LnBhcmFtcy51c2VyID09IG51bGwpIHJldHVybiBhd2FpdCByZW5kZXJCYXNlKHJlcGx5KTtcblxuXHRcdFx0Y29uc3QgZmVlZCA9IGF3YWl0IGdldEZlZWQocmVxdWVzdC5wYXJhbXMudXNlcik7XG5cblx0XHRcdGlmIChmZWVkKSB7XG5cdFx0XHRcdHJlcGx5LmhlYWRlcignQ29udGVudC1UeXBlJywgJ2FwcGxpY2F0aW9uL2F0b20reG1sOyBjaGFyc2V0PXV0Zi04Jyk7XG5cdFx0XHRcdHJldHVybiBmZWVkLmF0b20xKCk7XG5cdFx0XHR9IGVsc2Uge1xuXHRcdFx0XHRyZXBseS5jb2RlKDQwNCk7XG5cdFx0XHRcdHJldHVybjtcblx0XHRcdH1cblx0XHR9KTtcblxuXHRcdC8vIFJTU1xuXHRcdGZhc3RpZnkuZ2V0PHsgUGFyYW1zOiB7IHVzZXI/OiBzdHJpbmc7IH0gfT4oJy9AOnVzZXIucnNzJywgYXN5bmMgKHJlcXVlc3QsIHJlcGx5KSA9PiB7XG5cdFx0XHRpZiAocmVxdWVzdC5wYXJhbXMudXNlciA9PSBudWxsKSByZXR1cm4gYXdhaXQgcmVuZGVyQmFzZShyZXBseSk7XG5cblx0XHRcdGNvbnN0IGZlZWQgPSBhd2FpdCBnZXRGZWVkKHJlcXVlc3QucGFyYW1zLnVzZXIpO1xuXG5cdFx0XHRpZiAoZmVlZCkge1xuXHRcdFx0XHRyZXBseS5oZWFkZXIoJ0NvbnRlbnQtVHlwZScsICdhcHBsaWNhdGlvbi9yc3MreG1sOyBjaGFyc2V0PXV0Zi04Jyk7XG5cdFx0XHRcdHJldHVybiBmZWVkLnJzczIoKTtcblx0XHRcdH0gZWxzZSB7XG5cdFx0XHRcdHJlcGx5LmNvZGUoNDA0KTtcblx0XHRcdFx0cmV0dXJuO1xuXHRcdFx0fVxuXHRcdH0pO1xuXG5cdFx0Ly8gSlNPTlxuXHRcdGZhc3RpZnkuZ2V0PHsgUGFyYW1zOiB7IHVzZXI/OiBzdHJpbmc7IH0gfT4oJy9AOnVzZXIuanNvbicsIGFzeW5jIChyZXF1ZXN0LCByZXBseSkgPT4ge1xuXHRcdFx0aWYgKHJlcXVlc3QucGFyYW1zLnVzZXIgPT0gbnVsbCkgcmV0dXJuIGF3YWl0IHJlbmRlckJhc2UocmVwbHkpO1xuXG5cdFx0XHRjb25zdCBmZWVkID0gYXdhaXQgZ2V0RmVlZChyZXF1ZXN0LnBhcmFtcy51c2VyKTtcblxuXHRcdFx0aWYgKGZlZWQpIHtcblx0XHRcdFx0cmVwbHkuaGVhZGVyKCdDb250ZW50LVR5cGUnLCAnYXBwbGljYXRpb24vanNvbjsgY2hhcnNldD11dGYtOCcpO1xuXHRcdFx0XHRyZXR1cm4gZmVlZC5qc29uMSgpO1xuXHRcdFx0fSBlbHNlIHtcblx0XHRcdFx0cmVwbHkuY29kZSg0MDQpO1xuXHRcdFx0XHRyZXR1cm47XG5cdFx0XHR9XG5cdFx0fSk7XG5cblx0XHQvLyNyZWdpb24gU1NSXG5cdFx0Ly8gVXNlclxuXHRcdGZhc3RpZnkuZ2V0PHsgUGFyYW1zOiB7IHVzZXI6IHN0cmluZzsgc3ViPzogc3RyaW5nOyB9IH0+KCcvQDp1c2VyLzpzdWI/JywgYXN5bmMgKHJlcXVlc3QsIHJlcGx5KSA9PiB7XG5cdFx0XHRjb25zdCB7IHVzZXJuYW1lLCBob3N0IH0gPSBBY2N0LnBhcnNlKHJlcXVlc3QucGFyYW1zLnVzZXIpO1xuXHRcdFx0Y29uc3QgdXNlciA9IGF3YWl0IHRoaXMudXNlcnNSZXBvc2l0b3J5LmZpbmRPbmVCeSh7XG5cdFx0XHRcdHVzZXJuYW1lTG93ZXI6IHVzZXJuYW1lLnRvTG93ZXJDYXNlKCksXG5cdFx0XHRcdGhvc3Q6IGhvc3QgPz8gSXNOdWxsKCksXG5cdFx0XHRcdGlzU3VzcGVuZGVkOiBmYWxzZSxcblx0XHRcdH0pO1xuXG5cdFx0XHR2YXJ5KHJlcGx5LnJhdywgJ0FjY2VwdCcpO1xuXG5cdFx0XHRpZiAoXG5cdFx0XHRcdHVzZXIgIT0gbnVsbCAmJiAoXG5cdFx0XHRcdFx0dGhpcy5tZXRhLnVnY1Zpc2liaWxpdHlGb3JWaXNpdG9yID09PSAnYWxsJyB8fFxuXHRcdFx0XHRcdFx0KHRoaXMubWV0YS51Z2NWaXNpYmlsaXR5Rm9yVmlzaXRvciA9PT0gJ2xvY2FsJyAmJiB1c2VyLmhvc3QgPT0gbnVsbClcblx0XHRcdFx0KVxuXHRcdFx0KSB7XG5cdFx0XHRcdGNvbnN0IHByb2ZpbGUgPSBhd2FpdCB0aGlzLnVzZXJQcm9maWxlc1JlcG9zaXRvcnkuZmluZE9uZUJ5T3JGYWlsKHsgdXNlcklkOiB1c2VyLmlkIH0pO1xuXG5cdFx0XHRcdHJlcGx5LmhlYWRlcignQ2FjaGUtQ29udHJvbCcsICdwdWJsaWMsIG1heC1hZ2U9MTUnKTtcblx0XHRcdFx0aWYgKHByb2ZpbGUucHJldmVudEFpTGVhcm5pbmcpIHtcblx0XHRcdFx0XHRyZXBseS5oZWFkZXIoJ1gtUm9ib3RzLVRhZycsICdub2ltYWdlYWknKTtcblx0XHRcdFx0XHRyZXBseS5oZWFkZXIoJ1gtUm9ib3RzLVRhZycsICdub2FpJyk7XG5cdFx0XHRcdH1cblxuXHRcdFx0XHRjb25zdCBfdXNlciA9IGF3YWl0IHRoaXMudXNlckVudGl0eVNlcnZpY2UucGFjayh1c2VyLCBudWxsLCB7XG5cdFx0XHRcdFx0c2NoZW1hOiAnVXNlckRldGFpbGVkJyxcblx0XHRcdFx0XHR1c2VyUHJvZmlsZTogcHJvZmlsZSxcblx0XHRcdFx0fSk7XG5cblx0XHRcdFx0cmV0dXJuIGF3YWl0IEh0bWxUZW1wbGF0ZVNlcnZpY2UucmVwbHlIdG1sKHJlcGx5LCBVc2VyUGFnZSh7XG5cdFx0XHRcdFx0dXNlcjogX3VzZXIsXG5cdFx0XHRcdFx0cHJvZmlsZSxcblx0XHRcdFx0XHRzdWI6IHJlcXVlc3QucGFyYW1zLnN1Yixcblx0XHRcdFx0XHQuLi5hd2FpdCB0aGlzLmh0bWxUZW1wbGF0ZVNlcnZpY2UuZ2V0Q29tbW9uRGF0YSgpLFxuXHRcdFx0XHRcdGNsaWVudEN0eEpzb246IGh0bWxTYWZlSnNvblN0cmluZ2lmeSh7XG5cdFx0XHRcdFx0XHR1c2VyOiBfdXNlcixcblx0XHRcdFx0XHR9KSxcblx0XHRcdFx0fSkpO1xuXHRcdFx0fSBlbHNlIHtcblx0XHRcdFx0Ly8g44Oq44Oi44O844OI44Om44O844K244O844Gq44Gu44GnXG5cdFx0XHRcdC8vIOODouODh+ODrOODvOOCv+OBjEFQSee1jOeUseOBp+WPgueFp+WPr+iDveOBq+OBmeOCi+OBn+OCgeOBqzQwNOOBq+OBr+OBl+OBquOBhFxuXHRcdFx0XHRyZXR1cm4gYXdhaXQgcmVuZGVyQmFzZShyZXBseSk7XG5cdFx0XHR9XG5cdFx0fSk7XG5cblx0XHRmYXN0aWZ5LmdldDx7IFBhcmFtczogeyB1c2VyOiBzdHJpbmc7IH0gfT4oJy91c2Vycy86dXNlcicsIGFzeW5jIChyZXF1ZXN0LCByZXBseSkgPT4ge1xuXHRcdFx0Y29uc3QgdXNlciA9IGF3YWl0IHRoaXMudXNlcnNSZXBvc2l0b3J5LmZpbmRPbmVCeSh7XG5cdFx0XHRcdGlkOiByZXF1ZXN0LnBhcmFtcy51c2VyLFxuXHRcdFx0XHRob3N0OiBJc051bGwoKSxcblx0XHRcdFx0aXNTdXNwZW5kZWQ6IGZhbHNlLFxuXHRcdFx0fSk7XG5cblx0XHRcdGlmICh1c2VyID09IG51bGwpIHtcblx0XHRcdFx0cmVwbHkuY29kZSg0MDQpO1xuXHRcdFx0XHRyZXR1cm47XG5cdFx0XHR9XG5cblx0XHRcdHZhcnkocmVwbHkucmF3LCAnQWNjZXB0Jyk7XG5cblx0XHRcdHJlcGx5LnJlZGlyZWN0KGAvQCR7dXNlci51c2VybmFtZX0keyB1c2VyLmhvc3QgPT0gbnVsbCA/ICcnIDogJ0AnICsgdXNlci5ob3N0fWApO1xuXHRcdH0pO1xuXG5cdFx0Ly8gTm90ZVxuXHRcdGZhc3RpZnkuZ2V0PHsgUGFyYW1zOiB7IG5vdGU6IHN0cmluZzsgfSB9PignL25vdGVzLzpub3RlJywgYXN5bmMgKHJlcXVlc3QsIHJlcGx5KSA9PiB7XG5cdFx0XHR2YXJ5KHJlcGx5LnJhdywgJ0FjY2VwdCcpO1xuXG5cdFx0XHRjb25zdCBub3RlID0gYXdhaXQgdGhpcy5ub3Rlc1JlcG9zaXRvcnkuZmluZE9uZSh7XG5cdFx0XHRcdHdoZXJlOiB7XG5cdFx0XHRcdFx0aWQ6IHJlcXVlc3QucGFyYW1zLm5vdGUsXG5cdFx0XHRcdFx0dmlzaWJpbGl0eTogSW4oWydwdWJsaWMnLCAnaG9tZSddKSxcblx0XHRcdFx0fSxcblx0XHRcdFx0cmVsYXRpb25zOiBbJ3VzZXInLCAncmVwbHknLCAncmVub3RlJ10sXG5cdFx0XHR9KTtcblxuXHRcdFx0aWYgKFxuXHRcdFx0XHRub3RlICYmXG5cdFx0XHRcdCFub3RlLnVzZXIhLnJlcXVpcmVTaWduaW5Ub1ZpZXdDb250ZW50cyAmJlxuXHRcdFx0XHQodGhpcy5tZXRhLnVnY1Zpc2liaWxpdHlGb3JWaXNpdG9yID09PSAnYWxsJyB8fFxuXHRcdFx0XHRcdCh0aGlzLm1ldGEudWdjVmlzaWJpbGl0eUZvclZpc2l0b3IgPT09ICdsb2NhbCcgJiYgbm90ZS51c2VySG9zdCA9PSBudWxsKVxuXHRcdFx0XHQpXG5cdFx0XHQpIHtcblx0XHRcdFx0Y29uc3QgX25vdGUgPSBhd2FpdCB0aGlzLm5vdGVFbnRpdHlTZXJ2aWNlLnBhY2sobm90ZSk7XG5cdFx0XHRcdGNvbnN0IHByb2ZpbGUgPSBhd2FpdCB0aGlzLnVzZXJQcm9maWxlc1JlcG9zaXRvcnkuZmluZE9uZUJ5T3JGYWlsKHsgdXNlcklkOiBub3RlLnVzZXJJZCB9KTtcblx0XHRcdFx0cmVwbHkuaGVhZGVyKCdDYWNoZS1Db250cm9sJywgJ3B1YmxpYywgbWF4LWFnZT0xNScpO1xuXHRcdFx0XHRpZiAocHJvZmlsZS5wcmV2ZW50QWlMZWFybmluZykge1xuXHRcdFx0XHRcdHJlcGx5LmhlYWRlcignWC1Sb2JvdHMtVGFnJywgJ25vaW1hZ2VhaScpO1xuXHRcdFx0XHRcdHJlcGx5LmhlYWRlcignWC1Sb2JvdHMtVGFnJywgJ25vYWknKTtcblx0XHRcdFx0fVxuXHRcdFx0XHRyZXR1cm4gYXdhaXQgSHRtbFRlbXBsYXRlU2VydmljZS5yZXBseUh0bWwocmVwbHksIE5vdGVQYWdlKHtcblx0XHRcdFx0XHRub3RlOiBfbm90ZSxcblx0XHRcdFx0XHRwcm9maWxlLFxuXHRcdFx0XHRcdC4uLmF3YWl0IHRoaXMuaHRtbFRlbXBsYXRlU2VydmljZS5nZXRDb21tb25EYXRhKCksXG5cdFx0XHRcdFx0Y2xpZW50Q3R4SnNvbjogaHRtbFNhZmVKc29uU3RyaW5naWZ5KHtcblx0XHRcdFx0XHRcdG5vdGU6IF9ub3RlLFxuXHRcdFx0XHRcdH0pLFxuXHRcdFx0XHR9KSk7XG5cdFx0XHR9IGVsc2Uge1xuXHRcdFx0XHRyZXR1cm4gYXdhaXQgcmVuZGVyQmFzZShyZXBseSk7XG5cdFx0XHR9XG5cdFx0fSk7XG5cblx0XHQvLyBQYWdlXG5cdFx0ZmFzdGlmeS5nZXQ8eyBQYXJhbXM6IHsgdXNlcjogc3RyaW5nOyBwYWdlOiBzdHJpbmc7IH0gfT4oJy9AOnVzZXIvcGFnZXMvOnBhZ2UnLCBhc3luYyAocmVxdWVzdCwgcmVwbHkpID0+IHtcblx0XHRcdGNvbnN0IHsgdXNlcm5hbWUsIGhvc3QgfSA9IEFjY3QucGFyc2UocmVxdWVzdC5wYXJhbXMudXNlcik7XG5cdFx0XHRjb25zdCB1c2VyID0gYXdhaXQgdGhpcy51c2Vyc1JlcG9zaXRvcnkuZmluZE9uZUJ5KHtcblx0XHRcdFx0dXNlcm5hbWVMb3dlcjogdXNlcm5hbWUudG9Mb3dlckNhc2UoKSxcblx0XHRcdFx0aG9zdDogaG9zdCA/PyBJc051bGwoKSxcblx0XHRcdH0pO1xuXG5cdFx0XHRpZiAodXNlciA9PSBudWxsKSByZXR1cm47XG5cblx0XHRcdGNvbnN0IHBhZ2UgPSBhd2FpdCB0aGlzLnBhZ2VzUmVwb3NpdG9yeS5maW5kT25lQnkoe1xuXHRcdFx0XHRuYW1lOiByZXF1ZXN0LnBhcmFtcy5wYWdlLFxuXHRcdFx0XHR1c2VySWQ6IHVzZXIuaWQsXG5cdFx0XHR9KTtcblxuXHRcdFx0aWYgKHBhZ2UpIHtcblx0XHRcdFx0Y29uc3QgX3BhZ2UgPSBhd2FpdCB0aGlzLnBhZ2VFbnRpdHlTZXJ2aWNlLnBhY2socGFnZSk7XG5cdFx0XHRcdGNvbnN0IHByb2ZpbGUgPSBhd2FpdCB0aGlzLnVzZXJQcm9maWxlc1JlcG9zaXRvcnkuZmluZE9uZUJ5T3JGYWlsKHsgdXNlcklkOiBwYWdlLnVzZXJJZCB9KTtcblx0XHRcdFx0aWYgKFsncHVibGljJ10uaW5jbHVkZXMocGFnZS52aXNpYmlsaXR5KSkge1xuXHRcdFx0XHRcdHJlcGx5LmhlYWRlcignQ2FjaGUtQ29udHJvbCcsICdwdWJsaWMsIG1heC1hZ2U9MTUnKTtcblx0XHRcdFx0fSBlbHNlIHtcblx0XHRcdFx0XHRyZXBseS5oZWFkZXIoJ0NhY2hlLUNvbnRyb2wnLCAncHJpdmF0ZSwgbWF4LWFnZT0wLCBtdXN0LXJldmFsaWRhdGUnKTtcblx0XHRcdFx0fVxuXHRcdFx0XHRpZiAocHJvZmlsZS5wcmV2ZW50QWlMZWFybmluZykge1xuXHRcdFx0XHRcdHJlcGx5LmhlYWRlcignWC1Sb2JvdHMtVGFnJywgJ25vaW1hZ2VhaScpO1xuXHRcdFx0XHRcdHJlcGx5LmhlYWRlcignWC1Sb2JvdHMtVGFnJywgJ25vYWknKTtcblx0XHRcdFx0fVxuXHRcdFx0XHRyZXR1cm4gYXdhaXQgSHRtbFRlbXBsYXRlU2VydmljZS5yZXBseUh0bWwocmVwbHksIFBhZ2VQYWdlKHtcblx0XHRcdFx0XHRwYWdlOiBfcGFnZSxcblx0XHRcdFx0XHRwcm9maWxlLFxuXHRcdFx0XHRcdC4uLmF3YWl0IHRoaXMuaHRtbFRlbXBsYXRlU2VydmljZS5nZXRDb21tb25EYXRhKCksXG5cdFx0XHRcdH0pKTtcblx0XHRcdH0gZWxzZSB7XG5cdFx0XHRcdHJldHVybiBhd2FpdCByZW5kZXJCYXNlKHJlcGx5KTtcblx0XHRcdH1cblx0XHR9KTtcblxuXHRcdC8vIEZsYXNoXG5cdFx0ZmFzdGlmeS5nZXQ8eyBQYXJhbXM6IHsgaWQ6IHN0cmluZzsgfSB9PignL3BsYXkvOmlkJywgYXN5bmMgKHJlcXVlc3QsIHJlcGx5KSA9PiB7XG5cdFx0XHRjb25zdCBmbGFzaCA9IGF3YWl0IHRoaXMuZmxhc2hzUmVwb3NpdG9yeS5maW5kT25lQnkoe1xuXHRcdFx0XHRpZDogcmVxdWVzdC5wYXJhbXMuaWQsXG5cdFx0XHR9KTtcblxuXHRcdFx0aWYgKGZsYXNoKSB7XG5cdFx0XHRcdGNvbnN0IF9mbGFzaCA9IGF3YWl0IHRoaXMuZmxhc2hFbnRpdHlTZXJ2aWNlLnBhY2soZmxhc2gpO1xuXHRcdFx0XHRjb25zdCBwcm9maWxlID0gYXdhaXQgdGhpcy51c2VyUHJvZmlsZXNSZXBvc2l0b3J5LmZpbmRPbmVCeU9yRmFpbCh7IHVzZXJJZDogZmxhc2gudXNlcklkIH0pO1xuXHRcdFx0XHRyZXBseS5oZWFkZXIoJ0NhY2hlLUNvbnRyb2wnLCAncHVibGljLCBtYXgtYWdlPTE1Jyk7XG5cdFx0XHRcdGlmIChwcm9maWxlLnByZXZlbnRBaUxlYXJuaW5nKSB7XG5cdFx0XHRcdFx0cmVwbHkuaGVhZGVyKCdYLVJvYm90cy1UYWcnLCAnbm9pbWFnZWFpJyk7XG5cdFx0XHRcdFx0cmVwbHkuaGVhZGVyKCdYLVJvYm90cy1UYWcnLCAnbm9haScpO1xuXHRcdFx0XHR9XG5cdFx0XHRcdHJldHVybiBhd2FpdCBIdG1sVGVtcGxhdGVTZXJ2aWNlLnJlcGx5SHRtbChyZXBseSwgRmxhc2hQYWdlKHtcblx0XHRcdFx0XHRmbGFzaDogX2ZsYXNoLFxuXHRcdFx0XHRcdHByb2ZpbGUsXG5cdFx0XHRcdFx0Li4uYXdhaXQgdGhpcy5odG1sVGVtcGxhdGVTZXJ2aWNlLmdldENvbW1vbkRhdGEoKSxcblx0XHRcdFx0fSkpO1xuXHRcdFx0fSBlbHNlIHtcblx0XHRcdFx0cmV0dXJuIGF3YWl0IHJlbmRlckJhc2UocmVwbHkpO1xuXHRcdFx0fVxuXHRcdH0pO1xuXG5cdFx0Ly8gQ2xpcFxuXHRcdGZhc3RpZnkuZ2V0PHsgUGFyYW1zOiB7IGNsaXA6IHN0cmluZzsgfSB9PignL2NsaXBzLzpjbGlwJywgYXN5bmMgKHJlcXVlc3QsIHJlcGx5KSA9PiB7XG5cdFx0XHRjb25zdCBjbGlwID0gYXdhaXQgdGhpcy5jbGlwc1JlcG9zaXRvcnkuZmluZE9uZUJ5KHtcblx0XHRcdFx0aWQ6IHJlcXVlc3QucGFyYW1zLmNsaXAsXG5cdFx0XHR9KTtcblxuXHRcdFx0aWYgKGNsaXAgJiYgY2xpcC5pc1B1YmxpYykge1xuXHRcdFx0XHRjb25zdCBfY2xpcCA9IGF3YWl0IHRoaXMuY2xpcEVudGl0eVNlcnZpY2UucGFjayhjbGlwKTtcblx0XHRcdFx0Y29uc3QgcHJvZmlsZSA9IGF3YWl0IHRoaXMudXNlclByb2ZpbGVzUmVwb3NpdG9yeS5maW5kT25lQnlPckZhaWwoeyB1c2VySWQ6IGNsaXAudXNlcklkIH0pO1xuXHRcdFx0XHRyZXBseS5oZWFkZXIoJ0NhY2hlLUNvbnRyb2wnLCAncHVibGljLCBtYXgtYWdlPTE1Jyk7XG5cdFx0XHRcdGlmIChwcm9maWxlLnByZXZlbnRBaUxlYXJuaW5nKSB7XG5cdFx0XHRcdFx0cmVwbHkuaGVhZGVyKCdYLVJvYm90cy1UYWcnLCAnbm9pbWFnZWFpJyk7XG5cdFx0XHRcdFx0cmVwbHkuaGVhZGVyKCdYLVJvYm90cy1UYWcnLCAnbm9haScpO1xuXHRcdFx0XHR9XG5cdFx0XHRcdHJldHVybiBhd2FpdCBIdG1sVGVtcGxhdGVTZXJ2aWNlLnJlcGx5SHRtbChyZXBseSwgQ2xpcFBhZ2Uoe1xuXHRcdFx0XHRcdGNsaXA6IF9jbGlwLFxuXHRcdFx0XHRcdHByb2ZpbGUsXG5cdFx0XHRcdFx0Li4uYXdhaXQgdGhpcy5odG1sVGVtcGxhdGVTZXJ2aWNlLmdldENvbW1vbkRhdGEoKSxcblx0XHRcdFx0XHRjbGllbnRDdHhKc29uOiBodG1sU2FmZUpzb25TdHJpbmdpZnkoe1xuXHRcdFx0XHRcdFx0Y2xpcDogX2NsaXAsXG5cdFx0XHRcdFx0fSksXG5cdFx0XHRcdH0pKTtcblx0XHRcdH0gZWxzZSB7XG5cdFx0XHRcdHJldHVybiBhd2FpdCByZW5kZXJCYXNlKHJlcGx5KTtcblx0XHRcdH1cblx0XHR9KTtcblxuXHRcdC8vIEdhbGxlcnkgcG9zdFxuXHRcdGZhc3RpZnkuZ2V0PHsgUGFyYW1zOiB7IHBvc3Q6IHN0cmluZzsgfSB9PignL2dhbGxlcnkvOnBvc3QnLCBhc3luYyAocmVxdWVzdCwgcmVwbHkpID0+IHtcblx0XHRcdGNvbnN0IHBvc3QgPSBhd2FpdCB0aGlzLmdhbGxlcnlQb3N0c1JlcG9zaXRvcnkuZmluZE9uZUJ5KHsgaWQ6IHJlcXVlc3QucGFyYW1zLnBvc3QgfSk7XG5cblx0XHRcdGlmIChwb3N0KSB7XG5cdFx0XHRcdGNvbnN0IF9wb3N0ID0gYXdhaXQgdGhpcy5nYWxsZXJ5UG9zdEVudGl0eVNlcnZpY2UucGFjayhwb3N0KTtcblx0XHRcdFx0Y29uc3QgcHJvZmlsZSA9IGF3YWl0IHRoaXMudXNlclByb2ZpbGVzUmVwb3NpdG9yeS5maW5kT25lQnlPckZhaWwoeyB1c2VySWQ6IHBvc3QudXNlcklkIH0pO1xuXHRcdFx0XHRyZXBseS5oZWFkZXIoJ0NhY2hlLUNvbnRyb2wnLCAncHVibGljLCBtYXgtYWdlPTE1Jyk7XG5cdFx0XHRcdGlmIChwcm9maWxlLnByZXZlbnRBaUxlYXJuaW5nKSB7XG5cdFx0XHRcdFx0cmVwbHkuaGVhZGVyKCdYLVJvYm90cy1UYWcnLCAnbm9pbWFnZWFpJyk7XG5cdFx0XHRcdFx0cmVwbHkuaGVhZGVyKCdYLVJvYm90cy1UYWcnLCAnbm9haScpO1xuXHRcdFx0XHR9XG5cdFx0XHRcdHJldHVybiBhd2FpdCBIdG1sVGVtcGxhdGVTZXJ2aWNlLnJlcGx5SHRtbChyZXBseSwgR2FsbGVyeVBvc3RQYWdlKHtcblx0XHRcdFx0XHRnYWxsZXJ5UG9zdDogX3Bvc3QsXG5cdFx0XHRcdFx0cHJvZmlsZSxcblx0XHRcdFx0XHQuLi5hd2FpdCB0aGlzLmh0bWxUZW1wbGF0ZVNlcnZpY2UuZ2V0Q29tbW9uRGF0YSgpLFxuXHRcdFx0XHR9KSk7XG5cdFx0XHR9IGVsc2Uge1xuXHRcdFx0XHRyZXR1cm4gYXdhaXQgcmVuZGVyQmFzZShyZXBseSk7XG5cdFx0XHR9XG5cdFx0fSk7XG5cblx0XHQvLyBDaGFubmVsXG5cdFx0ZmFzdGlmeS5nZXQ8eyBQYXJhbXM6IHsgY2hhbm5lbDogc3RyaW5nOyB9IH0+KCcvY2hhbm5lbHMvOmNoYW5uZWwnLCBhc3luYyAocmVxdWVzdCwgcmVwbHkpID0+IHtcblx0XHRcdGNvbnN0IGNoYW5uZWwgPSBhd2FpdCB0aGlzLmNoYW5uZWxzUmVwb3NpdG9yeS5maW5kT25lQnkoe1xuXHRcdFx0XHRpZDogcmVxdWVzdC5wYXJhbXMuY2hhbm5lbCxcblx0XHRcdH0pO1xuXG5cdFx0XHRpZiAoY2hhbm5lbCkge1xuXHRcdFx0XHRjb25zdCBfY2hhbm5lbCA9IGF3YWl0IHRoaXMuY2hhbm5lbEVudGl0eVNlcnZpY2UucGFjayhjaGFubmVsKTtcblx0XHRcdFx0cmVwbHkuaGVhZGVyKCdDYWNoZS1Db250cm9sJywgJ3B1YmxpYywgbWF4LWFnZT0xNScpO1xuXHRcdFx0XHRyZXR1cm4gYXdhaXQgSHRtbFRlbXBsYXRlU2VydmljZS5yZXBseUh0bWwocmVwbHksIENoYW5uZWxQYWdlKHtcblx0XHRcdFx0XHRjaGFubmVsOiBfY2hhbm5lbCxcblx0XHRcdFx0XHQuLi5hd2FpdCB0aGlzLmh0bWxUZW1wbGF0ZVNlcnZpY2UuZ2V0Q29tbW9uRGF0YSgpLFxuXHRcdFx0XHR9KSk7XG5cdFx0XHR9IGVsc2Uge1xuXHRcdFx0XHRyZXR1cm4gYXdhaXQgcmVuZGVyQmFzZShyZXBseSk7XG5cdFx0XHR9XG5cdFx0fSk7XG5cblx0XHQvLyBSZXZlcnNpIGdhbWVcblx0XHRmYXN0aWZ5LmdldDx7IFBhcmFtczogeyBnYW1lOiBzdHJpbmc7IH0gfT4oJy9yZXZlcnNpL2cvOmdhbWUnLCBhc3luYyAocmVxdWVzdCwgcmVwbHkpID0+IHtcblx0XHRcdGNvbnN0IGdhbWUgPSBhd2FpdCB0aGlzLnJldmVyc2lHYW1lc1JlcG9zaXRvcnkuZmluZE9uZUJ5KHtcblx0XHRcdFx0aWQ6IHJlcXVlc3QucGFyYW1zLmdhbWUsXG5cdFx0XHR9KTtcblxuXHRcdFx0aWYgKGdhbWUpIHtcblx0XHRcdFx0Y29uc3QgX2dhbWUgPSBhd2FpdCB0aGlzLnJldmVyc2lHYW1lRW50aXR5U2VydmljZS5wYWNrRGV0YWlsKGdhbWUpO1xuXHRcdFx0XHRyZXBseS5oZWFkZXIoJ0NhY2hlLUNvbnRyb2wnLCAncHVibGljLCBtYXgtYWdlPTM2MDAnKTtcblx0XHRcdFx0cmV0dXJuIGF3YWl0IEh0bWxUZW1wbGF0ZVNlcnZpY2UucmVwbHlIdG1sKHJlcGx5LCBSZXZlcnNpR2FtZVBhZ2Uoe1xuXHRcdFx0XHRcdHJldmVyc2lHYW1lOiBfZ2FtZSxcblx0XHRcdFx0XHQuLi5hd2FpdCB0aGlzLmh0bWxUZW1wbGF0ZVNlcnZpY2UuZ2V0Q29tbW9uRGF0YSgpLFxuXHRcdFx0XHR9KSk7XG5cdFx0XHR9IGVsc2Uge1xuXHRcdFx0XHRyZXR1cm4gYXdhaXQgcmVuZGVyQmFzZShyZXBseSk7XG5cdFx0XHR9XG5cdFx0fSk7XG5cblx0XHQvLyDlgIvliKXjgYrnn6XjgonjgZvjg5rjg7zjgrhcblx0XHRmYXN0aWZ5LmdldDx7IFBhcmFtczogeyBhbm5vdW5jZW1lbnRJZDogc3RyaW5nOyB9IH0+KCcvYW5ub3VuY2VtZW50cy86YW5ub3VuY2VtZW50SWQnLCBhc3luYyAocmVxdWVzdCwgcmVwbHkpID0+IHtcblx0XHRcdGNvbnN0IGFubm91bmNlbWVudCA9IGF3YWl0IHRoaXMuYW5ub3VuY2VtZW50c1JlcG9zaXRvcnkuZmluZE9uZUJ5KHtcblx0XHRcdFx0aWQ6IHJlcXVlc3QucGFyYW1zLmFubm91bmNlbWVudElkLFxuXHRcdFx0XHR1c2VySWQ6IElzTnVsbCgpLFxuXHRcdFx0fSk7XG5cblx0XHRcdGlmIChhbm5vdW5jZW1lbnQpIHtcblx0XHRcdFx0Y29uc3QgX2Fubm91bmNlbWVudCA9IGF3YWl0IHRoaXMuYW5ub3VuY2VtZW50RW50aXR5U2VydmljZS5wYWNrKGFubm91bmNlbWVudCk7XG5cdFx0XHRcdHJlcGx5LmhlYWRlcignQ2FjaGUtQ29udHJvbCcsICdwdWJsaWMsIG1heC1hZ2U9MzYwMCcpO1xuXHRcdFx0XHRyZXR1cm4gYXdhaXQgSHRtbFRlbXBsYXRlU2VydmljZS5yZXBseUh0bWwocmVwbHksIEFubm91bmNlbWVudFBhZ2Uoe1xuXHRcdFx0XHRcdGFubm91bmNlbWVudDogX2Fubm91bmNlbWVudCxcblx0XHRcdFx0XHQuLi5hd2FpdCB0aGlzLmh0bWxUZW1wbGF0ZVNlcnZpY2UuZ2V0Q29tbW9uRGF0YSgpLFxuXHRcdFx0XHR9KSk7XG5cdFx0XHR9IGVsc2Uge1xuXHRcdFx0XHRyZXR1cm4gYXdhaXQgcmVuZGVyQmFzZShyZXBseSk7XG5cdFx0XHR9XG5cdFx0fSk7XG5cdFx0Ly8jZW5kcmVnaW9uXG5cblx0XHQvLyNyZWdpb24gbm9pbmRleCBwYWdlc1xuXHRcdC8vIFRhZ3Ncblx0XHRmYXN0aWZ5LmdldDx7IFBhcmFtczogeyBjbGlwOiBzdHJpbmc7IH0gfT4oJy90YWdzLzp0YWcnLCBhc3luYyAocmVxdWVzdCwgcmVwbHkpID0+IHtcblx0XHRcdHJldHVybiBhd2FpdCByZW5kZXJCYXNlKHJlcGx5LCB7IG5vaW5kZXg6IHRydWUgfSk7XG5cdFx0fSk7XG5cblx0XHQvLyBVc2VyIHdpdGggVGFnc1xuXHRcdGZhc3RpZnkuZ2V0PHsgUGFyYW1zOiB7IGNsaXA6IHN0cmluZzsgfSB9PignL3VzZXItdGFncy86dGFnJywgYXN5bmMgKHJlcXVlc3QsIHJlcGx5KSA9PiB7XG5cdFx0XHRyZXR1cm4gYXdhaXQgcmVuZGVyQmFzZShyZXBseSwgeyBub2luZGV4OiB0cnVlIH0pO1xuXHRcdH0pO1xuXHRcdC8vI2VuZHJlZ2lvblxuXG5cdFx0Ly8jcmVnaW9uIGVtYmVkIHBhZ2VzXG5cdFx0ZmFzdGlmeS5nZXQ8eyBQYXJhbXM6IHsgdXNlcjogc3RyaW5nOyB9IH0+KCcvZW1iZWQvdXNlci10aW1lbGluZS86dXNlcicsIGFzeW5jIChyZXF1ZXN0LCByZXBseSkgPT4ge1xuXHRcdFx0cmVwbHkucmVtb3ZlSGVhZGVyKCdYLUZyYW1lLU9wdGlvbnMnKTtcblxuXHRcdFx0Y29uc3QgdXNlciA9IGF3YWl0IHRoaXMudXNlcnNSZXBvc2l0b3J5LmZpbmRPbmVCeSh7XG5cdFx0XHRcdGlkOiByZXF1ZXN0LnBhcmFtcy51c2VyLFxuXHRcdFx0fSk7XG5cblx0XHRcdGlmICh1c2VyID09IG51bGwpIHJldHVybjtcblx0XHRcdGlmICh1c2VyLmhvc3QgIT0gbnVsbCkgcmV0dXJuO1xuXG5cdFx0XHRjb25zdCBfdXNlciA9IGF3YWl0IHRoaXMudXNlckVudGl0eVNlcnZpY2UucGFjayh1c2VyKTtcblxuXHRcdFx0cmVwbHkuaGVhZGVyKCdDYWNoZS1Db250cm9sJywgJ3B1YmxpYywgbWF4LWFnZT0zNjAwJyk7XG5cdFx0XHRyZXR1cm4gYXdhaXQgSHRtbFRlbXBsYXRlU2VydmljZS5yZXBseUh0bWwocmVwbHksIEJhc2VFbWJlZCh7XG5cdFx0XHRcdHRpdGxlOiB0aGlzLm1ldGEubmFtZSA/PyAnTWlzc2tleScsXG5cdFx0XHRcdC4uLmF3YWl0IHRoaXMuaHRtbFRlbXBsYXRlU2VydmljZS5nZXRDb21tb25EYXRhKCksXG5cdFx0XHRcdGVtYmVkQ3R4SnNvbjogaHRtbFNhZmVKc29uU3RyaW5naWZ5KHtcblx0XHRcdFx0XHR1c2VyOiBfdXNlcixcblx0XHRcdFx0fSksXG5cdFx0XHR9KSk7XG5cdFx0fSk7XG5cblx0XHRmYXN0aWZ5LmdldDx7IFBhcmFtczogeyBub3RlOiBzdHJpbmc7IH0gfT4oJy9lbWJlZC9ub3Rlcy86bm90ZScsIGFzeW5jIChyZXF1ZXN0LCByZXBseSkgPT4ge1xuXHRcdFx0cmVwbHkucmVtb3ZlSGVhZGVyKCdYLUZyYW1lLU9wdGlvbnMnKTtcblxuXHRcdFx0Y29uc3Qgbm90ZSA9IGF3YWl0IHRoaXMubm90ZXNSZXBvc2l0b3J5LmZpbmRPbmUoe1xuXHRcdFx0XHR3aGVyZToge1xuXHRcdFx0XHRcdGlkOiByZXF1ZXN0LnBhcmFtcy5ub3RlLFxuXHRcdFx0XHR9LFxuXHRcdFx0XHRyZWxhdGlvbnM6IFsndXNlcicsICdyZXBseScsICdyZW5vdGUnXSxcblx0XHRcdH0pO1xuXG5cdFx0XHRpZiAobm90ZSA9PSBudWxsKSByZXR1cm47XG5cdFx0XHRpZiAoWydzcGVjaWZpZWQnLCAnZm9sbG93ZXJzJ10uaW5jbHVkZXMobm90ZS52aXNpYmlsaXR5KSkgcmV0dXJuO1xuXHRcdFx0aWYgKG5vdGUudXNlckhvc3QgIT0gbnVsbCkgcmV0dXJuO1xuXG5cdFx0XHRjb25zdCBfbm90ZSA9IGF3YWl0IHRoaXMubm90ZUVudGl0eVNlcnZpY2UucGFjayhub3RlLCBudWxsLCB7IGRldGFpbDogdHJ1ZSB9KTtcblxuXHRcdFx0cmVwbHkuaGVhZGVyKCdDYWNoZS1Db250cm9sJywgJ3B1YmxpYywgbWF4LWFnZT0zNjAwJyk7XG5cdFx0XHRyZXR1cm4gYXdhaXQgSHRtbFRlbXBsYXRlU2VydmljZS5yZXBseUh0bWwocmVwbHksIEJhc2VFbWJlZCh7XG5cdFx0XHRcdHRpdGxlOiB0aGlzLm1ldGEubmFtZSA/PyAnTWlzc2tleScsXG5cdFx0XHRcdC4uLmF3YWl0IHRoaXMuaHRtbFRlbXBsYXRlU2VydmljZS5nZXRDb21tb25EYXRhKCksXG5cdFx0XHRcdGVtYmVkQ3R4SnNvbjogaHRtbFNhZmVKc29uU3RyaW5naWZ5KHtcblx0XHRcdFx0XHRub3RlOiBfbm90ZSxcblx0XHRcdFx0fSksXG5cdFx0XHR9KSk7XG5cdFx0fSk7XG5cblx0XHRmYXN0aWZ5LmdldDx7IFBhcmFtczogeyBjbGlwOiBzdHJpbmc7IH0gfT4oJy9lbWJlZC9jbGlwcy86Y2xpcCcsIGFzeW5jIChyZXF1ZXN0LCByZXBseSkgPT4ge1xuXHRcdFx0cmVwbHkucmVtb3ZlSGVhZGVyKCdYLUZyYW1lLU9wdGlvbnMnKTtcblxuXHRcdFx0Y29uc3QgY2xpcCA9IGF3YWl0IHRoaXMuY2xpcHNSZXBvc2l0b3J5LmZpbmRPbmVCeSh7XG5cdFx0XHRcdGlkOiByZXF1ZXN0LnBhcmFtcy5jbGlwLFxuXHRcdFx0fSk7XG5cblx0XHRcdGlmIChjbGlwID09IG51bGwpIHJldHVybjtcblxuXHRcdFx0Y29uc3QgX2NsaXAgPSBhd2FpdCB0aGlzLmNsaXBFbnRpdHlTZXJ2aWNlLnBhY2soY2xpcCk7XG5cblx0XHRcdHJlcGx5LmhlYWRlcignQ2FjaGUtQ29udHJvbCcsICdwdWJsaWMsIG1heC1hZ2U9MzYwMCcpO1xuXHRcdFx0cmV0dXJuIGF3YWl0IEh0bWxUZW1wbGF0ZVNlcnZpY2UucmVwbHlIdG1sKHJlcGx5LCBCYXNlRW1iZWQoe1xuXHRcdFx0XHR0aXRsZTogdGhpcy5tZXRhLm5hbWUgPz8gJ01pc3NrZXknLFxuXHRcdFx0XHQuLi5hd2FpdCB0aGlzLmh0bWxUZW1wbGF0ZVNlcnZpY2UuZ2V0Q29tbW9uRGF0YSgpLFxuXHRcdFx0XHRlbWJlZEN0eEpzb246IGh0bWxTYWZlSnNvblN0cmluZ2lmeSh7XG5cdFx0XHRcdFx0Y2xpcDogX2NsaXAsXG5cdFx0XHRcdH0pLFxuXHRcdFx0fSkpO1xuXHRcdH0pO1xuXG5cdFx0ZmFzdGlmeS5nZXQoJy9lbWJlZC8qJywgYXN5bmMgKHJlcXVlc3QsIHJlcGx5KSA9PiB7XG5cdFx0XHRyZXBseS5yZW1vdmVIZWFkZXIoJ1gtRnJhbWUtT3B0aW9ucycpO1xuXG5cdFx0XHRyZXBseS5oZWFkZXIoJ0NhY2hlLUNvbnRyb2wnLCAncHVibGljLCBtYXgtYWdlPTM2MDAnKTtcblx0XHRcdHJldHVybiBhd2FpdCBIdG1sVGVtcGxhdGVTZXJ2aWNlLnJlcGx5SHRtbChyZXBseSwgQmFzZUVtYmVkKHtcblx0XHRcdFx0dGl0bGU6IHRoaXMubWV0YS5uYW1lID8/ICdNaXNza2V5Jyxcblx0XHRcdFx0Li4uYXdhaXQgdGhpcy5odG1sVGVtcGxhdGVTZXJ2aWNlLmdldENvbW1vbkRhdGEoKSxcblx0XHRcdH0pKTtcblx0XHR9KTtcblxuXHRcdGZhc3RpZnkuZ2V0KCcvX2luZm9fY2FyZF8nLCBhc3luYyAocmVxdWVzdCwgcmVwbHkpID0+IHtcblx0XHRcdHJlcGx5LnJlbW92ZUhlYWRlcignWC1GcmFtZS1PcHRpb25zJyk7XG5cblx0XHRcdHJldHVybiBhd2FpdCBIdG1sVGVtcGxhdGVTZXJ2aWNlLnJlcGx5SHRtbChyZXBseSwgSW5mb0NhcmRQYWdlKHtcblx0XHRcdFx0dmVyc2lvbjogdGhpcy5jb25maWcudmVyc2lvbixcblx0XHRcdFx0Y29uZmlnOiB0aGlzLmNvbmZpZyxcblx0XHRcdFx0bWV0YTogdGhpcy5tZXRhLFxuXHRcdFx0fSkpO1xuXHRcdH0pO1xuXHRcdC8vI2VuZHJlZ2lvblxuXG5cdFx0ZmFzdGlmeS5nZXQoJy9iaW9zJywgYXN5bmMgKHJlcXVlc3QsIHJlcGx5KSA9PiB7XG5cdFx0XHRyZXR1cm4gYXdhaXQgSHRtbFRlbXBsYXRlU2VydmljZS5yZXBseUh0bWwocmVwbHksIEJpb3NQYWdlKHtcblx0XHRcdFx0dmVyc2lvbjogdGhpcy5jb25maWcudmVyc2lvbixcblx0XHRcdH0pKTtcblx0XHR9KTtcblxuXHRcdGZhc3RpZnkuZ2V0KCcvY2xpJywgYXN5bmMgKHJlcXVlc3QsIHJlcGx5KSA9PiB7XG5cdFx0XHRyZXR1cm4gYXdhaXQgSHRtbFRlbXBsYXRlU2VydmljZS5yZXBseUh0bWwocmVwbHksIENsaVBhZ2Uoe1xuXHRcdFx0XHR2ZXJzaW9uOiB0aGlzLmNvbmZpZy52ZXJzaW9uLFxuXHRcdFx0fSkpO1xuXHRcdH0pO1xuXG5cdFx0ZmFzdGlmeS5nZXQoJy9mbHVzaCcsIGFzeW5jIChyZXF1ZXN0LCByZXBseSkgPT4ge1xuXHRcdFx0bGV0IHNlbmRIZWFkZXIgPSB0cnVlO1xuXG5cdFx0XHRpZiAocmVxdWVzdC5oZWFkZXJzWydvcmlnaW4nXSkge1xuXHRcdFx0XHRjb25zdCBvcmlnaW5VUkwgPSBuZXcgVVJMKHJlcXVlc3QuaGVhZGVyc1snb3JpZ2luJ10pO1xuXHRcdFx0XHRpZiAob3JpZ2luVVJMLnByb3RvY29sICE9PSAnaHR0cHM6JykgeyAvLyBDbGVhci1TaXRlLURhdGEgb25seSBzdXBwb3J0cyBodHRwc1xuXHRcdFx0XHRcdHNlbmRIZWFkZXIgPSBmYWxzZTtcblx0XHRcdFx0fVxuXHRcdFx0XHRpZiAob3JpZ2luVVJMLmhvc3QgIT09IGNvbmZpZ1VybC5ob3N0KSB7XG5cdFx0XHRcdFx0c2VuZEhlYWRlciA9IGZhbHNlO1xuXHRcdFx0XHR9XG5cdFx0XHR9XG5cblx0XHRcdGlmIChzZW5kSGVhZGVyKSB7XG5cdFx0XHRcdHJlcGx5LmhlYWRlcignQ2xlYXItU2l0ZS1EYXRhJywgJ1wiKlwiJyk7XG5cdFx0XHR9XG5cdFx0XHRyZXBseS5oZWFkZXIoJ1NldC1Db29raWUnLCAnaHR0cC1mbHVzaC1mYWlsZWQ9MTsgUGF0aD0vZmx1c2g7IE1heC1BZ2U9NjAnKTtcblx0XHRcdHJldHVybiBhd2FpdCBIdG1sVGVtcGxhdGVTZXJ2aWNlLnJlcGx5SHRtbChyZXBseSwgRmx1c2hQYWdlKCkpO1xuXHRcdH0pO1xuXG5cdFx0Ly8gc3RyZWFtaW5n44Gr6Z2eV2ViU29ja2V044Oq44Kv44Ko44K544OI44GM5p2l44Gf5aC05ZCI44GrYmFzZSBodG1s44KS44Kt44Oj44K344Ol5LuY44GN44Gn6L+U44GZ44Go44CBUHJveHnnrYnjgafjgZ3jga7jg5HjgrnjgYzjgq3jg6Pjg4Pjgrfjg6XjgZXjgozjgabjgYrjgYvjgZfjgY/jgarjgotcblx0XHRmYXN0aWZ5LmdldCgnL3N0cmVhbWluZycsIGFzeW5jIChyZXF1ZXN0LCByZXBseSkgPT4ge1xuXHRcdFx0cmVwbHkuY29kZSg1MDMpO1xuXHRcdFx0cmVwbHkuaGVhZGVyKCdDYWNoZS1Db250cm9sJywgJ3ByaXZhdGUsIG1heC1hZ2U9MCcpO1xuXHRcdH0pO1xuXG5cdFx0Ly8gUmVuZGVyIGJhc2UgaHRtbCBmb3IgYWxsIHJlcXVlc3RzXG5cdFx0ZmFzdGlmeS5nZXQoJyonLCBhc3luYyAocmVxdWVzdCwgcmVwbHkpID0+IHtcblx0XHRcdHJldHVybiBhd2FpdCByZW5kZXJCYXNlKHJlcGx5KTtcblx0XHR9KTtcblxuXHRcdGZhc3RpZnkuc2V0RXJyb3JIYW5kbGVyPEZhc3RpZnlFcnJvcj4oYXN5bmMgKGVycm9yLCByZXF1ZXN0LCByZXBseSkgPT4ge1xuXHRcdFx0Y29uc3QgZXJySWQgPSByYW5kb21VVUlEKCk7XG5cdFx0XHR0aGlzLmNsaWVudExvZ2dlclNlcnZpY2UubG9nZ2VyLmVycm9yKGBJbnRlcm5hbCBlcnJvciBvY2N1cnJlZCBpbiAke3JlcXVlc3Qucm91dGVPcHRpb25zLnVybH06ICR7ZXJyb3IubWVzc2FnZX1gLCB7XG5cdFx0XHRcdHBhdGg6IHJlcXVlc3Qucm91dGVPcHRpb25zLnVybCxcblx0XHRcdFx0cGFyYW1zOiByZXF1ZXN0LnBhcmFtcyxcblx0XHRcdFx0cXVlcnk6IHJlcXVlc3QucXVlcnksXG5cdFx0XHRcdGNvZGU6IGVycm9yLm5hbWUsXG5cdFx0XHRcdHN0YWNrOiBlcnJvci5zdGFjayxcblx0XHRcdFx0aWQ6IGVycklkLFxuXHRcdFx0fSk7XG5cdFx0XHRyZXBseS5jb2RlKDUwMCk7XG5cdFx0XHRyZXBseS5oZWFkZXIoJ0NhY2hlLUNvbnRyb2wnLCAnbWF4LWFnZT0xMCwgbXVzdC1yZXZhbGlkYXRlJyk7XG5cdFx0XHRyZXR1cm4gYXdhaXQgSHRtbFRlbXBsYXRlU2VydmljZS5yZXBseUh0bWwocmVwbHksIEVycm9yUGFnZSh7XG5cdFx0XHRcdGNvZGU6IGVycm9yLmNvZGUsXG5cdFx0XHRcdGlkOiBlcnJJZCxcblx0XHRcdH0pKTtcblx0XHR9KTtcblxuXHRcdGRvbmUoKTtcblx0fVxufVxuIl0sIm5hbWVzIjpbInJhbmRvbVVVSUQiLCJkaXJuYW1lIiwicmVzb2x2ZSIsImZpbGVVUkxUb1BhdGgiLCJmcyIsIkluamVjdCIsIkluamVjdGFibGUiLCJtcyIsInNoYXJwIiwiSW4iLCJJc051bGwiLCJmYXN0aWZ5U3RhdGljIiwiZmFzdGlmeVByb3h5IiwidmFyeSIsIkRJIiwiQWNjdCIsIlVzZXJFbnRpdHlTZXJ2aWNlIiwiTm90ZUVudGl0eVNlcnZpY2UiLCJQYWdlRW50aXR5U2VydmljZSIsIkdhbGxlcnlQb3N0RW50aXR5U2VydmljZSIsIkNsaXBFbnRpdHlTZXJ2aWNlIiwiQ2hhbm5lbEVudGl0eVNlcnZpY2UiLCJoYW5kbGVSZXF1ZXN0UmVkaXJlY3RUb09taXRTZWFyY2giLCJodG1sU2FmZUpzb25TdHJpbmdpZnkiLCJiaW5kVGhpcyIsIkZsYXNoRW50aXR5U2VydmljZSIsIlJldmVyc2lHYW1lRW50aXR5U2VydmljZSIsIkFubm91bmNlbWVudEVudGl0eVNlcnZpY2UiLCJGZWVkU2VydmljZSIsIlVybFByZXZpZXdTZXJ2aWNlIiwiQ2xpZW50TG9nZ2VyU2VydmljZSIsIkh0bWxUZW1wbGF0ZVNlcnZpY2UiLCJCYXNlUGFnZSIsIlVzZXJQYWdlIiwiTm90ZVBhZ2UiLCJQYWdlUGFnZSIsIkNsaXBQYWdlIiwiRmxhc2hQYWdlIiwiR2FsbGVyeVBvc3RQYWdlIiwiQ2hhbm5lbFBhZ2UiLCJSZXZlcnNpR2FtZVBhZ2UiLCJBbm5vdW5jZW1lbnRQYWdlIiwiQmFzZUVtYmVkIiwiSW5mb0NhcmRQYWdlIiwiQmlvc1BhZ2UiLCJDbGlQYWdlIiwiRmx1c2hQYWdlIiwiRXJyb3JQYWdlIiwiX2ZpbGVuYW1lIiwidXJsIiwiX2Rpcm5hbWUiLCJyb290RGlyIiwiZXhpc3RzU3luYyIsInBhcmVudERpciIsIkVycm9yIiwiYmFja2VuZFJvb3REaXIiLCJmcm9udGVuZFJvb3REaXIiLCJzdGF0aWNBc3NldHMiLCJjbGllbnRBc3NldHMiLCJhc3NldHMiLCJzd0Fzc2V0cyIsImZsdWVudEVtb2ppc0RpciIsInR3ZW1vamlEaXIiLCJmcm9udGVuZFZpdGVPdXQiLCJmcm9udGVuZEVtYmVkVml0ZU91dCIsInRhcmJhbGwiLCJDbGllbnRTZXJ2ZXJTZXJ2aWNlIiwibG9nZ2VyIiwiY29uZmlnIiwibWV0YSIsInVzZXJzUmVwb3NpdG9yeSIsInVzZXJQcm9maWxlc1JlcG9zaXRvcnkiLCJub3Rlc1JlcG9zaXRvcnkiLCJnYWxsZXJ5UG9zdHNSZXBvc2l0b3J5IiwiY2hhbm5lbHNSZXBvc2l0b3J5IiwiY2xpcHNSZXBvc2l0b3J5IiwicGFnZXNSZXBvc2l0b3J5IiwiZmxhc2hzUmVwb3NpdG9yeSIsInJldmVyc2lHYW1lc1JlcG9zaXRvcnkiLCJhbm5vdW5jZW1lbnRzUmVwb3NpdG9yeSIsImZsYXNoRW50aXR5U2VydmljZSIsInVzZXJFbnRpdHlTZXJ2aWNlIiwibm90ZUVudGl0eVNlcnZpY2UiLCJwYWdlRW50aXR5U2VydmljZSIsImdhbGxlcnlQb3N0RW50aXR5U2VydmljZSIsImNsaXBFbnRpdHlTZXJ2aWNlIiwiY2hhbm5lbEVudGl0eVNlcnZpY2UiLCJyZXZlcnNpR2FtZUVudGl0eVNlcnZpY2UiLCJhbm5vdW5jZW1lbnRFbnRpdHlTZXJ2aWNlIiwidXJsUHJldmlld1NlcnZpY2UiLCJmZWVkU2VydmljZSIsImh0bWxUZW1wbGF0ZVNlcnZpY2UiLCJjbGllbnRMb2dnZXJTZXJ2aWNlIiwibWFuaWZlc3RIYW5kbGVyIiwicmVwbHkiLCJtYW5pZmVzdCIsInNob3J0TmFtZSIsIm5hbWUiLCJob3N0IiwidGhlbWVDb2xvciIsImFwcDE5Mkljb25VcmwiLCJhcHA1MTJJY29uVXJsIiwiSlNPTiIsInBhcnNlIiwibWFuaWZlc3RKc29uT3ZlcnJpZGUiLCJoZWFkZXIiLCJjcmVhdGVTZXJ2ZXIiLCJmYXN0aWZ5Iiwib3B0aW9ucyIsImRvbmUiLCJjb25maWdVcmwiLCJVUkwiLCJhZGRIb29rIiwicmVxdWVzdCIsImZyb250ZW5kRW1iZWRNYW5pZmVzdEV4aXN0cyIsImNvbnNvbGUiLCJsb2ciLCJyZWdpc3RlciIsInJvb3QiLCJwcmVmaXgiLCJtYXhBZ2UiLCJpbW11dGFibGUiLCJkZWNvcmF0ZVJlcGx5IiwidXJsT3JpZ2luV2l0aG91dFBvcnQiLCJvcmlnaW4iLCJyZXBsYWNlIiwicG9ydCIsInByb2Nlc3MiLCJlbnYiLCJWSVRFX1BPUlQiLCJ1cHN0cmVhbSIsInJld3JpdGVQcmVmaXgiLCJlbWJlZFBvcnQiLCJFTUJFRF9WSVRFX1BPUlQiLCJnZXQiLCJzZW5kRmlsZSIsInBhdGgiLCJwYXJhbXMiLCJtYXRjaCIsImNvZGUiLCJtYXNrIiwiZGVuc2l0eSIsInJlc2l6ZSIsImdyZXlzY2FsZSIsIm5vcm1hbGlzZSIsImxpbmVhciIsImZsYXR0ZW4iLCJiYWNrZ3JvdW5kIiwiZXh0ZW5kIiwidG9wIiwiYm90dG9tIiwibGVmdCIsInJpZ2h0IiwidG9Db2xvcnNwYWNlIiwicG5nIiwidG9CdWZmZXIiLCJidWZmZXIiLCJjcmVhdGUiLCJ3aWR0aCIsImhlaWdodCIsImNoYW5uZWxzIiwiciIsImciLCJiIiwiYWxwaGEiLCJwaXBlbGluZUNvbG9yc3BhY2UiLCJib29sZWFuIiwiY29udGVudCIsInNlbmQiLCJyZW5kZXJCYXNlIiwiZGF0YSIsInJlcGx5SHRtbCIsImltZyIsImJhbm5lclVybCIsInVuZGVmaW5lZCIsInRpdGxlIiwiZGVzYyIsImRlc2NyaXB0aW9uIiwiZ2V0Q29tbW9uRGF0YSIsImhhbmRsZSIsImdldEZlZWQiLCJhY2N0IiwidXNlcm5hbWUiLCJ1c2VyIiwiZmluZE9uZUJ5IiwidXNlcm5hbWVMb3dlciIsInRvTG93ZXJDYXNlIiwiaXNTdXNwZW5kZWQiLCJyZXF1aXJlU2lnbmluVG9WaWV3Q29udGVudHMiLCJwYWNrRmVlZCIsImZlZWQiLCJhdG9tMSIsInJzczIiLCJqc29uMSIsInJhdyIsInVnY1Zpc2liaWxpdHlGb3JWaXNpdG9yIiwicHJvZmlsZSIsImZpbmRPbmVCeU9yRmFpbCIsInVzZXJJZCIsImlkIiwicHJldmVudEFpTGVhcm5pbmciLCJfdXNlciIsInBhY2siLCJzY2hlbWEiLCJ1c2VyUHJvZmlsZSIsInN1YiIsImNsaWVudEN0eEpzb24iLCJyZWRpcmVjdCIsIm5vdGUiLCJmaW5kT25lIiwid2hlcmUiLCJ2aXNpYmlsaXR5IiwicmVsYXRpb25zIiwidXNlckhvc3QiLCJfbm90ZSIsInBhZ2UiLCJfcGFnZSIsImluY2x1ZGVzIiwiZmxhc2giLCJfZmxhc2giLCJjbGlwIiwiaXNQdWJsaWMiLCJfY2xpcCIsInBvc3QiLCJfcG9zdCIsImdhbGxlcnlQb3N0IiwiY2hhbm5lbCIsIl9jaGFubmVsIiwiZ2FtZSIsIl9nYW1lIiwicGFja0RldGFpbCIsInJldmVyc2lHYW1lIiwiYW5ub3VuY2VtZW50IiwiYW5ub3VuY2VtZW50SWQiLCJfYW5ub3VuY2VtZW50Iiwibm9pbmRleCIsInJlbW92ZUhlYWRlciIsImVtYmVkQ3R4SnNvbiIsImRldGFpbCIsInZlcnNpb24iLCJzZW5kSGVhZGVyIiwiaGVhZGVycyIsIm9yaWdpblVSTCIsInByb3RvY29sIiwic2V0RXJyb3JIYW5kbGVyIiwiZXJyb3IiLCJlcnJJZCIsInJvdXRlT3B0aW9ucyIsIm1lc3NhZ2UiLCJxdWVyeSIsInN0YWNrIl0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLFVBQVUsUUFBUSxjQUFjO0FBQ3pDLFNBQVNDLE9BQU8sRUFBRUMsT0FBTyxRQUFRLFlBQVk7QUFDN0MsU0FBU0MsYUFBYSxRQUFRLFdBQVc7QUFDekMsWUFBWUMsUUFBUSxVQUFVO0FBQzlCLFNBQVNDLE1BQU0sRUFBRUMsVUFBVSxRQUFRLGlCQUFpQjtBQUNwRCxPQUFPQyxRQUFRLEtBQUs7QUFDcEIsT0FBT0MsV0FBVyxRQUFRO0FBQzFCLFNBQVNDLEVBQUUsRUFBRUMsTUFBTSxRQUFRLFVBQVU7QUFDckMsT0FBT0MsbUJBQW1CLGtCQUFrQjtBQUM1QyxPQUFPQyxrQkFBa0Isc0JBQXNCO0FBQy9DLE9BQU9DLFVBQVUsT0FBTztBQUV4QixTQUFTQyxFQUFFLFFBQVEsc0JBQWtCO0FBQ3JDLFlBQVlDLFVBQVUscUJBQWlCO0FBQ3ZDLFNBQVNDLGlCQUFpQixRQUFRLDJDQUF1QztBQUN6RSxTQUFTQyxpQkFBaUIsUUFBUSwyQ0FBdUM7QUFDekUsU0FBU0MsaUJBQWlCLFFBQVEsMkNBQXVDO0FBQ3pFLFNBQVNDLHdCQUF3QixRQUFRLGtEQUE4QztBQUN2RixTQUFTQyxpQkFBaUIsUUFBUSwyQ0FBdUM7QUFDekUsU0FBU0Msb0JBQW9CLFFBQVEsOENBQTBDO0FBZS9FLFNBQVNDLGlDQUFpQyxRQUFRLHNDQUFrQztBQUNwRixTQUFTQyxxQkFBcUIsUUFBUSx5Q0FBcUM7QUFDM0UsU0FBU0MsUUFBUSxRQUFRLHNCQUFrQjtBQUMzQyxTQUFTQyxrQkFBa0IsUUFBUSw0Q0FBd0M7QUFDM0UsU0FBU0Msd0JBQXdCLFFBQVEsa0RBQThDO0FBQ3ZGLFNBQVNDLHlCQUF5QixRQUFRLG1EQUErQztBQUN6RixTQUFTQyxXQUFXLFFBQVEsbUJBQW1CO0FBQy9DLFNBQVNDLGlCQUFpQixRQUFRLHlCQUF5QjtBQUMzRCxTQUFTQyxtQkFBbUIsUUFBUSwyQkFBMkI7QUFDL0QsU0FBU0MsbUJBQW1CLFFBQVEsMkJBQTJCO0FBRS9ELFNBQVNDLFFBQVEsUUFBUSxrQkFBa0I7QUFDM0MsU0FBU0MsUUFBUSxRQUFRLGtCQUFrQjtBQUMzQyxTQUFTQyxRQUFRLFFBQVEsa0JBQWtCO0FBQzNDLFNBQVNDLFFBQVEsUUFBUSxrQkFBa0I7QUFDM0MsU0FBU0MsUUFBUSxRQUFRLGtCQUFrQjtBQUMzQyxTQUFTQyxTQUFTLFFBQVEsbUJBQW1CO0FBQzdDLFNBQVNDLGVBQWUsUUFBUSwwQkFBMEI7QUFDMUQsU0FBU0MsV0FBVyxRQUFRLHFCQUFxQjtBQUNqRCxTQUFTQyxlQUFlLFFBQVEsMEJBQTBCO0FBQzFELFNBQVNDLGdCQUFnQixRQUFRLDBCQUEwQjtBQUMzRCxTQUFTQyxTQUFTLFFBQVEsd0JBQXdCO0FBQ2xELFNBQVNDLFlBQVksUUFBUSx1QkFBdUI7QUFDcEQsU0FBU0MsUUFBUSxRQUFRLGtCQUFrQjtBQUMzQyxTQUFTQyxPQUFPLFFBQVEsaUJBQWlCO0FBQ3pDLFNBQVNDLFNBQVMsUUFBUSxtQkFBbUI7QUFDN0MsU0FBU0MsU0FBUyxRQUFRLG1CQUFtQjtBQUk3QyxNQUFNQyxZQUFZN0MsY0FBYyxZQUFZOEMsR0FBRztBQUMvQyxNQUFNQyxXQUFXakQsUUFBUStDO0FBRXpCLElBQUlHLFVBQVVEO0FBQ2QsYUFBYTtBQUNiLE1BQU8sQ0FBQzlDLEdBQUdnRCxVQUFVLENBQUNsRCxRQUFRaUQsU0FBUyxhQUFjO0lBQ3BELE1BQU1FLFlBQVlwRCxRQUFRa0Q7SUFDMUIsSUFBSUUsY0FBY0YsU0FBUztRQUMxQixNQUFNLElBQUlHLE1BQU07SUFDakI7SUFDQUgsVUFBVUU7QUFDWDtBQUVBLE1BQU1FLGlCQUFpQnJELFFBQVFpRCxTQUFTO0FBQ3hDLE1BQU1LLGtCQUFrQnRELFFBQVFpRCxTQUFTO0FBRXpDLE1BQU1NLGVBQWV2RCxRQUFRcUQsZ0JBQWdCO0FBQzdDLE1BQU1HLGVBQWV4RCxRQUFRc0QsaUJBQWlCO0FBQzlDLE1BQU1HLFNBQVN6RCxRQUFRaUQsU0FBUztBQUNoQyxNQUFNUyxXQUFXMUQsUUFBUWlELFNBQVM7QUFDbEMsTUFBTVUsa0JBQWtCM0QsUUFBUWlELFNBQVM7QUFDekMsTUFBTVcsYUFBYTVELFFBQVFxRCxnQkFBZ0I7QUFDM0MsTUFBTVEsa0JBQWtCN0QsUUFBUWlELFNBQVM7QUFDekMsTUFBTWEsdUJBQXVCOUQsUUFBUWlELFNBQVM7QUFDOUMsTUFBTWMsVUFBVS9ELFFBQVFpRCxTQUFTO0FBR2pDLE9BQU8sTUFBTWU7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0lBQ0pDLE9BQWU7SUFFdkIsWUFDQyxBQUNRQyxNQUFjLEVBRXRCLEFBQ1FDLElBQVksRUFFcEIsQUFDUUMsZUFBZ0MsRUFFeEMsQUFDUUMsc0JBQThDLEVBRXRELEFBQ1FDLGVBQWdDLEVBRXhDLEFBQ1FDLHNCQUE4QyxFQUV0RCxBQUNRQyxrQkFBc0MsRUFFOUMsQUFDUUMsZUFBZ0MsRUFFeEMsQUFDUUMsZUFBZ0MsRUFFeEMsQUFDUUMsZ0JBQWtDLEVBRTFDLEFBQ1FDLHNCQUE4QyxFQUV0RCxBQUNRQyx1QkFBZ0QsRUFFeEQsQUFBUUMsa0JBQXNDLEVBQzlDLEFBQVFDLGlCQUFvQyxFQUM1QyxBQUFRQyxpQkFBb0MsRUFDNUMsQUFBUUMsaUJBQW9DLEVBQzVDLEFBQVFDLHdCQUFrRCxFQUMxRCxBQUFRQyxpQkFBb0MsRUFDNUMsQUFBUUMsb0JBQTBDLEVBQ2xELEFBQVFDLHdCQUFrRCxFQUMxRCxBQUFRQyx5QkFBb0QsRUFDNUQsQUFBUUMsaUJBQW9DLEVBQzVDLEFBQVFDLFdBQXdCLEVBQ2hDLEFBQVFDLG1CQUF3QyxFQUNoRCxBQUFRQyxtQkFBd0MsQ0FDL0M7YUFoRE94QixTQUFBQTthQUdBQyxPQUFBQTthQUdBQyxrQkFBQUE7YUFHQUMseUJBQUFBO2FBR0FDLGtCQUFBQTthQUdBQyx5QkFBQUE7YUFHQUMscUJBQUFBO2FBR0FDLGtCQUFBQTthQUdBQyxrQkFBQUE7YUFHQUMsbUJBQUFBO2FBR0FDLHlCQUFBQTthQUdBQywwQkFBQUE7YUFFQUMscUJBQUFBO2FBQ0FDLG9CQUFBQTthQUNBQyxvQkFBQUE7YUFDQUMsb0JBQUFBO2FBQ0FDLDJCQUFBQTthQUNBQyxvQkFBQUE7YUFDQUMsdUJBQUFBO2FBQ0FDLDJCQUFBQTthQUNBQyw0QkFBQUE7YUFDQUMsb0JBQUFBO2FBQ0FDLGNBQUFBO2FBQ0FDLHNCQUFBQTthQUNBQyxzQkFBQUE7SUFFUixtREFBbUQ7SUFDcEQ7SUFFQSxNQUNjQyxnQkFBZ0JDLEtBQW1CLEVBQUU7UUFDbEQsSUFBSUMsV0FBVztZQUNkLG1CQUFtQjtZQUNuQix3RUFBd0U7WUFDeEUsY0FBYyxJQUFJLENBQUMxQixJQUFJLENBQUMyQixTQUFTLElBQUksSUFBSSxDQUFDM0IsSUFBSSxDQUFDNEIsSUFBSSxJQUFJLElBQUksQ0FBQzdCLE1BQU0sQ0FBQzhCLElBQUk7WUFDdkUsbUJBQW1CO1lBQ25CLHdFQUF3RTtZQUN4RSxRQUFRLElBQUksQ0FBQzdCLElBQUksQ0FBQzRCLElBQUksSUFBSSxJQUFJLENBQUM3QixNQUFNLENBQUM4QixJQUFJO1lBQzFDLGFBQWE7WUFDYixXQUFXO1lBQ1gsb0JBQW9CO1lBQ3BCLG1CQUFtQjtZQUNuQix3RUFBd0U7WUFDeEUsZUFBZSxJQUFJLENBQUM3QixJQUFJLENBQUM4QixVQUFVLElBQUk7WUFDdkMsU0FBUztnQkFBQztvQkFDVCxtQkFBbUI7b0JBQ25CLHdFQUF3RTtvQkFDeEUsT0FBTyxJQUFJLENBQUM5QixJQUFJLENBQUMrQixhQUFhLElBQUk7b0JBQ2xDLFNBQVM7b0JBQ1QsUUFBUTtvQkFDUixXQUFXO2dCQUNaO2dCQUFHO29CQUNGLG1CQUFtQjtvQkFDbkIsd0VBQXdFO29CQUN4RSxPQUFPLElBQUksQ0FBQy9CLElBQUksQ0FBQ2dDLGFBQWEsSUFBSTtvQkFDbEMsU0FBUztvQkFDVCxRQUFRO29CQUNSLFdBQVc7Z0JBQ1o7Z0JBQUc7b0JBQ0YsT0FBTztvQkFDUCxTQUFTO29CQUNULFFBQVE7b0JBQ1IsV0FBVztnQkFDWjthQUFFO1lBQ0YsZ0JBQWdCO2dCQUNmLFVBQVU7Z0JBQ1YsVUFBVTtnQkFDVixXQUFXO2dCQUNYLFVBQVU7b0JBQ1QsU0FBUztvQkFDVCxRQUFRO29CQUNSLE9BQU87Z0JBQ1I7WUFDRDtZQUNBLGFBQWE7Z0JBQUM7b0JBQ2IsUUFBUTtvQkFDUixPQUFPO2dCQUNSO2FBQUU7UUFDSDtRQUVBTixXQUFXO1lBQ1YsR0FBR0EsUUFBUTtZQUNYLEdBQUdPLEtBQUtDLEtBQUssQ0FBQyxJQUFJLENBQUNsQyxJQUFJLENBQUNtQyxvQkFBb0IsS0FBSyxLQUFLLE9BQU8sSUFBSSxDQUFDbkMsSUFBSSxDQUFDbUMsb0JBQW9CLENBQUM7UUFDN0Y7UUFFQVYsTUFBTVcsTUFBTSxDQUFDLGlCQUFpQjtRQUM5QixPQUFRVjtJQUNUO0lBR09XLGFBQWFDLE9BQXdCLEVBQUVDLE9BQTZCLEVBQUVDLElBQTJCLEVBQUU7UUFDekcsTUFBTUMsWUFBWSxJQUFJQyxJQUFJLElBQUksQ0FBQzNDLE1BQU0sQ0FBQ25CLEdBQUc7UUFFekMwRCxRQUFRSyxPQUFPLENBQUMsYUFBYSxDQUFDQyxTQUFTbkIsT0FBT2U7WUFDN0Msc0NBQXNDO1lBQ3RDZixNQUFNVyxNQUFNLENBQUMsbUJBQW1CO1lBQ2hDSTtRQUNEO1FBRUEscUJBQXFCO1FBQ3JCLElBQUksSUFBSSxDQUFDekMsTUFBTSxDQUFDOEMsMkJBQTJCLEVBQUU7WUFDNUNDLFFBQVFDLEdBQUcsQ0FBQyxDQUFDLHdEQUF3RCxFQUFFckQsaUJBQWlCO1lBQ3hGNEMsUUFBUVUsUUFBUSxDQUFDLENBQUNWLFNBQVNDLFNBQVNDO2dCQUNuQ0YsUUFBUVUsUUFBUSxDQUFDMUcsZUFBZTtvQkFDL0IyRyxNQUFNdkQ7b0JBQ053RCxRQUFRO29CQUNSQyxRQUFRakgsR0FBRztvQkFDWGtILFdBQVc7b0JBQ1hDLGVBQWU7Z0JBQ2hCO2dCQUNBZixRQUFRVSxRQUFRLENBQUMxRyxlQUFlO29CQUMvQjJHLE1BQU10RDtvQkFDTnVELFFBQVE7b0JBQ1JDLFFBQVFqSCxHQUFHO29CQUNYa0gsV0FBVztvQkFDWEMsZUFBZTtnQkFDaEI7Z0JBQ0FmLFFBQVFLLE9BQU8sQ0FBQyxhQUFhMUY7Z0JBQzdCdUY7WUFDRDtRQUNELE9BQU87WUFDTk0sUUFBUUMsR0FBRyxDQUFDO1lBQ1osTUFBTU8sdUJBQXVCYixVQUFVYyxNQUFNLENBQUNDLE9BQU8sQ0FBQyxTQUFTO1lBRS9ELE1BQU1DLE9BQVFDLFFBQVFDLEdBQUcsQ0FBQ0MsU0FBUyxJQUFJO1lBQ3ZDdEIsUUFBUVUsUUFBUSxDQUFDekcsY0FBYztnQkFDOUJzSCxVQUFVUCx1QkFBdUIsTUFBTUc7Z0JBQ3ZDUCxRQUFRO2dCQUNSWSxlQUFlO1lBQ2hCO1lBRUEsTUFBTUMsWUFBYUwsUUFBUUMsR0FBRyxDQUFDSyxlQUFlLElBQUk7WUFDbEQxQixRQUFRVSxRQUFRLENBQUN6RyxjQUFjO2dCQUM5QnNILFVBQVVQLHVCQUF1QixNQUFNUztnQkFDdkNiLFFBQVE7Z0JBQ1JZLGVBQWU7WUFDaEI7UUFDRDtRQUNBLFlBQVk7UUFFWix1QkFBdUI7UUFFdkJ4QixRQUFRVSxRQUFRLENBQUMxRyxlQUFlO1lBQy9CMkcsTUFBTTdEO1lBQ044RCxRQUFRO1lBQ1JDLFFBQVFqSCxHQUFHO1lBQ1htSCxlQUFlO1FBQ2hCO1FBRUFmLFFBQVFVLFFBQVEsQ0FBQzFHLGVBQWU7WUFDL0IyRyxNQUFNNUQ7WUFDTjZELFFBQVE7WUFDUkMsUUFBUWpILEdBQUc7WUFDWG1ILGVBQWU7UUFDaEI7UUFFQWYsUUFBUVUsUUFBUSxDQUFDMUcsZUFBZTtZQUMvQjJHLE1BQU0zRDtZQUNONEQsUUFBUTtZQUNSQyxRQUFRakgsR0FBRztZQUNYbUgsZUFBZTtRQUNoQjtRQUVBZixRQUFRVSxRQUFRLENBQUMsQ0FBQ1YsU0FBU0MsU0FBU0M7WUFDbkNGLFFBQVFVLFFBQVEsQ0FBQzFHLGVBQWU7Z0JBQy9CMkcsTUFBTXJEO2dCQUNOc0QsUUFBUTtnQkFDUkMsUUFBUWpILEdBQUc7Z0JBQ1hrSCxXQUFXO2dCQUNYQyxlQUFlO1lBQ2hCO1lBQ0FmLFFBQVFLLE9BQU8sQ0FBQyxhQUFhMUY7WUFDN0J1RjtRQUNEO1FBRUFGLFFBQVEyQixHQUFHLENBQUMsZ0JBQWdCLE9BQU9yQixTQUFTbkI7WUFDM0MsT0FBT0EsTUFBTXlDLFFBQVEsQ0FBQyxnQkFBZ0I5RTtRQUN2QztRQUVBa0QsUUFBUTJCLEdBQUcsQ0FBQyx5QkFBeUIsT0FBT3JCLFNBQVNuQjtZQUNwRCxPQUFPQSxNQUFNeUMsUUFBUSxDQUFDLHlCQUF5QjlFO1FBQ2hEO1FBRUFrRCxRQUFRMkIsR0FBRyxDQUErQiwyQkFBMkIsT0FBT3JCLFNBQVNuQjtZQUNwRixNQUFNMEMsT0FBT3ZCLFFBQVF3QixNQUFNLENBQUNELElBQUk7WUFFaEMsSUFBSSxDQUFDQSxLQUFLRSxLQUFLLENBQUMsc0JBQXNCO2dCQUNyQzVDLE1BQU02QyxJQUFJLENBQUM7Z0JBQ1g7WUFDRDtZQUVBN0MsTUFBTVcsTUFBTSxDQUFDLDJCQUEyQjtZQUV4QyxPQUFPWCxNQUFNeUMsUUFBUSxDQUFDQyxNQUFNM0UsaUJBQWlCO2dCQUM1QzJELFFBQVFqSCxHQUFHO1lBQ1o7UUFDRDtRQUVBb0csUUFBUTJCLEdBQUcsQ0FBK0Isc0JBQXNCLE9BQU9yQixTQUFTbkI7WUFDL0UsTUFBTTBDLE9BQU92QixRQUFRd0IsTUFBTSxDQUFDRCxJQUFJO1lBRWhDLElBQUksQ0FBQ0EsS0FBS0UsS0FBSyxDQUFDLHNCQUFzQjtnQkFDckM1QyxNQUFNNkMsSUFBSSxDQUFDO2dCQUNYO1lBQ0Q7WUFFQTdDLE1BQU1XLE1BQU0sQ0FBQywyQkFBMkI7WUFFeEMsT0FBT1gsTUFBTXlDLFFBQVEsQ0FBQ0MsTUFBTTFFLFlBQVk7Z0JBQ3ZDMEQsUUFBUWpILEdBQUc7WUFDWjtRQUNEO1FBRUFvRyxRQUFRMkIsR0FBRyxDQUErQiw0QkFBNEIsT0FBT3JCLFNBQVNuQjtZQUNyRixNQUFNMEMsT0FBT3ZCLFFBQVF3QixNQUFNLENBQUNELElBQUk7WUFFaEMsSUFBSSxDQUFDQSxLQUFLRSxLQUFLLENBQUMsc0JBQXNCO2dCQUNyQzVDLE1BQU02QyxJQUFJLENBQUM7Z0JBQ1g7WUFDRDtZQUVBLE1BQU1DLE9BQU8sTUFBTXBJLE1BQ2xCLEdBQUdzRCxXQUFXLENBQUMsRUFBRTBFLEtBQUtYLE9BQU8sQ0FBQyxRQUFRLElBQUksSUFBSSxDQUFDLEVBQy9DO2dCQUFFZ0IsU0FBUztZQUFLLEdBRWZDLE1BQU0sQ0FBQyxLQUFLLEtBQ1pDLFNBQVMsR0FDVEMsU0FBUyxHQUNUQyxNQUFNLENBQUMsTUFBTSxDQUFFLE1BQU0sT0FBUSxLQUFLLGlCQUFpQjthQUNuREMsT0FBTyxDQUFDO2dCQUFFQyxZQUFZO1lBQU8sR0FDN0JDLE1BQU0sQ0FBQztnQkFDUEMsS0FBSztnQkFDTEMsUUFBUTtnQkFDUkMsTUFBTTtnQkFDTkMsT0FBTztnQkFDUEwsWUFBWTtZQUNiLEdBQ0NNLFlBQVksQ0FBQyxPQUNiQyxHQUFHLEdBQ0hDLFFBQVE7WUFFVixNQUFNQyxTQUFTLE1BQU1wSixNQUFNO2dCQUMxQnFKLFFBQVE7b0JBQUVDLE9BQU87b0JBQUtDLFFBQVE7b0JBQUtDLFVBQVU7b0JBQUdiLFlBQVk7d0JBQUVjLEdBQUc7d0JBQUdDLEdBQUc7d0JBQUdDLEdBQUc7d0JBQUdDLE9BQU87b0JBQUU7Z0JBQUU7WUFDNUYsR0FDRUMsa0JBQWtCLENBQUMsT0FDbkJDLE9BQU8sQ0FBQzFCLE1BQU0sT0FDZEUsTUFBTSxDQUFDLElBQUksSUFDWFksR0FBRyxHQUNIQyxRQUFRO1lBRVY3RCxNQUFNVyxNQUFNLENBQUMsMkJBQTJCO1lBQ3hDWCxNQUFNVyxNQUFNLENBQUMsaUJBQWlCO1lBQzlCWCxNQUFNVyxNQUFNLENBQUMsZ0JBQWdCO1lBQzdCLE9BQU9tRDtRQUNSO1FBRUEsZ0JBQWdCO1FBQ2hCakQsUUFBUTJCLEdBQUcsQ0FBQyxVQUFVLE9BQU9yQixTQUFTbkI7WUFDckMsT0FBTyxNQUFNQSxNQUFNeUMsUUFBUSxDQUFDLFVBQVUzRSxVQUFVO2dCQUMvQzRELFFBQVFqSCxHQUFHO1lBQ1o7UUFDRDtRQUVBLFdBQVc7UUFDWG9HLFFBQVEyQixHQUFHLENBQUMsa0JBQWtCLE9BQU9yQixTQUFTbkIsUUFBVSxNQUFNLElBQUksQ0FBQ0QsZUFBZSxDQUFDQztRQUVuRixtQkFBbUI7UUFDbkJhLFFBQVEyQixHQUFHLENBQUMsYUFBYSxPQUFPckIsU0FBU25CO1lBQ3hDLE9BQU8sTUFBTUEsTUFBTXlDLFFBQVEsQ0FBQyxhQUFhOUUsY0FBYztnQkFDdEQrRCxRQUFRakgsR0FBRztZQUNaO1FBQ0Q7UUFFQW9HLFFBQVEyQixHQUFHLENBQUMsZUFBZSxPQUFPckIsU0FBU25CO1lBQzFDLE9BQU8sTUFBTUEsTUFBTXlDLFFBQVEsQ0FBQyxlQUFlOUU7UUFDNUM7UUFFQSxpQkFBaUI7UUFDakJrRCxRQUFRMkIsR0FBRyxDQUFDLG1CQUFtQixPQUFPckIsU0FBU25CO1lBQzlDLE1BQU1HLE9BQU8sSUFBSSxDQUFDNUIsSUFBSSxDQUFDNEIsSUFBSSxJQUFJO1lBQy9CLElBQUlzRSxVQUFVO1lBQ2RBLFdBQVc7WUFDWEEsV0FBVyxDQUFDLFdBQVcsRUFBRXRFLEtBQUssWUFBWSxDQUFDO1lBQzNDc0UsV0FBVyxDQUFDLGFBQWEsRUFBRXRFLEtBQUsscUJBQXFCLENBQUM7WUFDdERzRSxXQUFXO1lBQ1hBLFdBQVcsQ0FBQyxrREFBa0QsRUFBRSxJQUFJLENBQUNuRyxNQUFNLENBQUNuQixHQUFHLENBQUMsb0JBQW9CLENBQUM7WUFDckdzSCxXQUFXLENBQUMsZ0NBQWdDLEVBQUUsSUFBSSxDQUFDbkcsTUFBTSxDQUFDbkIsR0FBRyxDQUFDLDBCQUEwQixDQUFDO1lBQ3pGc0gsV0FBVztZQUVYekUsTUFBTVcsTUFBTSxDQUFDLGdCQUFnQjtZQUM3QixPQUFPLE1BQU1YLE1BQU0wRSxJQUFJLENBQUNEO1FBQ3pCO1FBRUEsWUFBWTtRQUVaLE1BQU1FLGFBQWEsT0FBTzNFLE9BQXFCNEUsT0FBZ0QsQ0FBQyxDQUFDO1lBQ2hHNUUsTUFBTVcsTUFBTSxDQUFDLGlCQUFpQjtZQUM5QixPQUFPLE1BQU0xRSxvQkFBb0I0SSxTQUFTLENBQUM3RSxPQUFPOUQsU0FBUztnQkFDMUQ0SSxLQUFLLElBQUksQ0FBQ3ZHLElBQUksQ0FBQ3dHLFNBQVMsSUFBSUM7Z0JBQzVCQyxPQUFPLElBQUksQ0FBQzFHLElBQUksQ0FBQzRCLElBQUksSUFBSTtnQkFDekIrRSxNQUFNLElBQUksQ0FBQzNHLElBQUksQ0FBQzRHLFdBQVcsSUFBSUg7Z0JBQy9CLEdBQUcsTUFBTSxJQUFJLENBQUNuRixtQkFBbUIsQ0FBQ3VGLGFBQWEsRUFBRTtnQkFDakQsR0FBR1IsSUFBSTtZQUNSO1FBQ0Q7UUFFQSx1QkFBdUI7UUFDdkIvRCxRQUFRMkIsR0FBRyxDQUFrRCxRQUFRLENBQUNyQixTQUFTbkIsUUFBVSxJQUFJLENBQUNMLGlCQUFpQixDQUFDMEYsTUFBTSxDQUFDbEUsU0FBU25CO1FBRWhJLE1BQU1zRixVQUFVLE9BQU9DO1lBQ3RCLE1BQU0sRUFBRUMsUUFBUSxFQUFFcEYsSUFBSSxFQUFFLEdBQUduRixLQUFLd0YsS0FBSyxDQUFDOEU7WUFDdEMsTUFBTUUsT0FBTyxNQUFNLElBQUksQ0FBQ2pILGVBQWUsQ0FBQ2tILFNBQVMsQ0FBQztnQkFDakRDLGVBQWVILFNBQVNJLFdBQVc7Z0JBQ25DeEYsTUFBTUEsUUFBUXhGO2dCQUNkaUwsYUFBYTtnQkFDYkMsNkJBQTZCO1lBQzlCO1lBRUEsT0FBT0wsUUFBUSxNQUFNLElBQUksQ0FBQzdGLFdBQVcsQ0FBQ21HLFFBQVEsQ0FBQ047UUFDaEQ7UUFFQSxPQUFPO1FBQ1A1RSxRQUFRMkIsR0FBRyxDQUFpQyxnQkFBZ0IsT0FBT3JCLFNBQVNuQjtZQUMzRSxJQUFJbUIsUUFBUXdCLE1BQU0sQ0FBQzhDLElBQUksSUFBSSxNQUFNLE9BQU8sTUFBTWQsV0FBVzNFO1lBRXpELE1BQU1nRyxPQUFPLE1BQU1WLFFBQVFuRSxRQUFRd0IsTUFBTSxDQUFDOEMsSUFBSTtZQUU5QyxJQUFJTyxNQUFNO2dCQUNUaEcsTUFBTVcsTUFBTSxDQUFDLGdCQUFnQjtnQkFDN0IsT0FBT3FGLEtBQUtDLEtBQUs7WUFDbEIsT0FBTztnQkFDTmpHLE1BQU02QyxJQUFJLENBQUM7Z0JBQ1g7WUFDRDtRQUNEO1FBRUEsTUFBTTtRQUNOaEMsUUFBUTJCLEdBQUcsQ0FBaUMsZUFBZSxPQUFPckIsU0FBU25CO1lBQzFFLElBQUltQixRQUFRd0IsTUFBTSxDQUFDOEMsSUFBSSxJQUFJLE1BQU0sT0FBTyxNQUFNZCxXQUFXM0U7WUFFekQsTUFBTWdHLE9BQU8sTUFBTVYsUUFBUW5FLFFBQVF3QixNQUFNLENBQUM4QyxJQUFJO1lBRTlDLElBQUlPLE1BQU07Z0JBQ1RoRyxNQUFNVyxNQUFNLENBQUMsZ0JBQWdCO2dCQUM3QixPQUFPcUYsS0FBS0UsSUFBSTtZQUNqQixPQUFPO2dCQUNObEcsTUFBTTZDLElBQUksQ0FBQztnQkFDWDtZQUNEO1FBQ0Q7UUFFQSxPQUFPO1FBQ1BoQyxRQUFRMkIsR0FBRyxDQUFpQyxnQkFBZ0IsT0FBT3JCLFNBQVNuQjtZQUMzRSxJQUFJbUIsUUFBUXdCLE1BQU0sQ0FBQzhDLElBQUksSUFBSSxNQUFNLE9BQU8sTUFBTWQsV0FBVzNFO1lBRXpELE1BQU1nRyxPQUFPLE1BQU1WLFFBQVFuRSxRQUFRd0IsTUFBTSxDQUFDOEMsSUFBSTtZQUU5QyxJQUFJTyxNQUFNO2dCQUNUaEcsTUFBTVcsTUFBTSxDQUFDLGdCQUFnQjtnQkFDN0IsT0FBT3FGLEtBQUtHLEtBQUs7WUFDbEIsT0FBTztnQkFDTm5HLE1BQU02QyxJQUFJLENBQUM7Z0JBQ1g7WUFDRDtRQUNEO1FBRUEsYUFBYTtRQUNiLE9BQU87UUFDUGhDLFFBQVEyQixHQUFHLENBQThDLGlCQUFpQixPQUFPckIsU0FBU25CO1lBQ3pGLE1BQU0sRUFBRXdGLFFBQVEsRUFBRXBGLElBQUksRUFBRSxHQUFHbkYsS0FBS3dGLEtBQUssQ0FBQ1UsUUFBUXdCLE1BQU0sQ0FBQzhDLElBQUk7WUFDekQsTUFBTUEsT0FBTyxNQUFNLElBQUksQ0FBQ2pILGVBQWUsQ0FBQ2tILFNBQVMsQ0FBQztnQkFDakRDLGVBQWVILFNBQVNJLFdBQVc7Z0JBQ25DeEYsTUFBTUEsUUFBUXhGO2dCQUNkaUwsYUFBYTtZQUNkO1lBRUE5SyxLQUFLaUYsTUFBTW9HLEdBQUcsRUFBRTtZQUVoQixJQUNDWCxRQUFRLFFBQ1AsQ0FBQSxJQUFJLENBQUNsSCxJQUFJLENBQUM4SCx1QkFBdUIsS0FBSyxTQUNwQyxJQUFJLENBQUM5SCxJQUFJLENBQUM4SCx1QkFBdUIsS0FBSyxXQUFXWixLQUFLckYsSUFBSSxJQUFJLElBQUksR0FFcEU7Z0JBQ0QsTUFBTWtHLFVBQVUsTUFBTSxJQUFJLENBQUM3SCxzQkFBc0IsQ0FBQzhILGVBQWUsQ0FBQztvQkFBRUMsUUFBUWYsS0FBS2dCLEVBQUU7Z0JBQUM7Z0JBRXBGekcsTUFBTVcsTUFBTSxDQUFDLGlCQUFpQjtnQkFDOUIsSUFBSTJGLFFBQVFJLGlCQUFpQixFQUFFO29CQUM5QjFHLE1BQU1XLE1BQU0sQ0FBQyxnQkFBZ0I7b0JBQzdCWCxNQUFNVyxNQUFNLENBQUMsZ0JBQWdCO2dCQUM5QjtnQkFFQSxNQUFNZ0csUUFBUSxNQUFNLElBQUksQ0FBQ3hILGlCQUFpQixDQUFDeUgsSUFBSSxDQUFDbkIsTUFBTSxNQUFNO29CQUMzRG9CLFFBQVE7b0JBQ1JDLGFBQWFSO2dCQUNkO2dCQUVBLE9BQU8sTUFBTXJLLG9CQUFvQjRJLFNBQVMsQ0FBQzdFLE9BQU83RCxTQUFTO29CQUMxRHNKLE1BQU1rQjtvQkFDTkw7b0JBQ0FTLEtBQUs1RixRQUFRd0IsTUFBTSxDQUFDb0UsR0FBRztvQkFDdkIsR0FBRyxNQUFNLElBQUksQ0FBQ2xILG1CQUFtQixDQUFDdUYsYUFBYSxFQUFFO29CQUNqRDRCLGVBQWV2TCxzQkFBc0I7d0JBQ3BDZ0ssTUFBTWtCO29CQUNQO2dCQUNEO1lBQ0QsT0FBTztnQkFDTixjQUFjO2dCQUNkLGlDQUFpQztnQkFDakMsT0FBTyxNQUFNaEMsV0FBVzNFO1lBQ3pCO1FBQ0Q7UUFFQWEsUUFBUTJCLEdBQUcsQ0FBZ0MsZ0JBQWdCLE9BQU9yQixTQUFTbkI7WUFDMUUsTUFBTXlGLE9BQU8sTUFBTSxJQUFJLENBQUNqSCxlQUFlLENBQUNrSCxTQUFTLENBQUM7Z0JBQ2pEZSxJQUFJdEYsUUFBUXdCLE1BQU0sQ0FBQzhDLElBQUk7Z0JBQ3ZCckYsTUFBTXhGO2dCQUNOaUwsYUFBYTtZQUNkO1lBRUEsSUFBSUosUUFBUSxNQUFNO2dCQUNqQnpGLE1BQU02QyxJQUFJLENBQUM7Z0JBQ1g7WUFDRDtZQUVBOUgsS0FBS2lGLE1BQU1vRyxHQUFHLEVBQUU7WUFFaEJwRyxNQUFNaUgsUUFBUSxDQUFDLENBQUMsRUFBRSxFQUFFeEIsS0FBS0QsUUFBUSxHQUFJQyxLQUFLckYsSUFBSSxJQUFJLE9BQU8sS0FBSyxNQUFNcUYsS0FBS3JGLElBQUksRUFBRTtRQUNoRjtRQUVBLE9BQU87UUFDUFMsUUFBUTJCLEdBQUcsQ0FBZ0MsZ0JBQWdCLE9BQU9yQixTQUFTbkI7WUFDMUVqRixLQUFLaUYsTUFBTW9HLEdBQUcsRUFBRTtZQUVoQixNQUFNYyxPQUFPLE1BQU0sSUFBSSxDQUFDeEksZUFBZSxDQUFDeUksT0FBTyxDQUFDO2dCQUMvQ0MsT0FBTztvQkFDTlgsSUFBSXRGLFFBQVF3QixNQUFNLENBQUN1RSxJQUFJO29CQUN2QkcsWUFBWTFNLEdBQUc7d0JBQUM7d0JBQVU7cUJBQU87Z0JBQ2xDO2dCQUNBMk0sV0FBVztvQkFBQztvQkFBUTtvQkFBUztpQkFBUztZQUN2QztZQUVBLElBQ0NKLFFBQ0EsQ0FBQ0EsS0FBS3pCLElBQUksQ0FBRUssMkJBQTJCLElBQ3RDLENBQUEsSUFBSSxDQUFDdkgsSUFBSSxDQUFDOEgsdUJBQXVCLEtBQUssU0FDckMsSUFBSSxDQUFDOUgsSUFBSSxDQUFDOEgsdUJBQXVCLEtBQUssV0FBV2EsS0FBS0ssUUFBUSxJQUFJLElBQUksR0FFdkU7Z0JBQ0QsTUFBTUMsUUFBUSxNQUFNLElBQUksQ0FBQ3BJLGlCQUFpQixDQUFDd0gsSUFBSSxDQUFDTTtnQkFDaEQsTUFBTVosVUFBVSxNQUFNLElBQUksQ0FBQzdILHNCQUFzQixDQUFDOEgsZUFBZSxDQUFDO29CQUFFQyxRQUFRVSxLQUFLVixNQUFNO2dCQUFDO2dCQUN4RnhHLE1BQU1XLE1BQU0sQ0FBQyxpQkFBaUI7Z0JBQzlCLElBQUkyRixRQUFRSSxpQkFBaUIsRUFBRTtvQkFDOUIxRyxNQUFNVyxNQUFNLENBQUMsZ0JBQWdCO29CQUM3QlgsTUFBTVcsTUFBTSxDQUFDLGdCQUFnQjtnQkFDOUI7Z0JBQ0EsT0FBTyxNQUFNMUUsb0JBQW9CNEksU0FBUyxDQUFDN0UsT0FBTzVELFNBQVM7b0JBQzFEOEssTUFBTU07b0JBQ05sQjtvQkFDQSxHQUFHLE1BQU0sSUFBSSxDQUFDekcsbUJBQW1CLENBQUN1RixhQUFhLEVBQUU7b0JBQ2pENEIsZUFBZXZMLHNCQUFzQjt3QkFDcEN5TCxNQUFNTTtvQkFDUDtnQkFDRDtZQUNELE9BQU87Z0JBQ04sT0FBTyxNQUFNN0MsV0FBVzNFO1lBQ3pCO1FBQ0Q7UUFFQSxPQUFPO1FBQ1BhLFFBQVEyQixHQUFHLENBQThDLHVCQUF1QixPQUFPckIsU0FBU25CO1lBQy9GLE1BQU0sRUFBRXdGLFFBQVEsRUFBRXBGLElBQUksRUFBRSxHQUFHbkYsS0FBS3dGLEtBQUssQ0FBQ1UsUUFBUXdCLE1BQU0sQ0FBQzhDLElBQUk7WUFDekQsTUFBTUEsT0FBTyxNQUFNLElBQUksQ0FBQ2pILGVBQWUsQ0FBQ2tILFNBQVMsQ0FBQztnQkFDakRDLGVBQWVILFNBQVNJLFdBQVc7Z0JBQ25DeEYsTUFBTUEsUUFBUXhGO1lBQ2Y7WUFFQSxJQUFJNkssUUFBUSxNQUFNO1lBRWxCLE1BQU1nQyxPQUFPLE1BQU0sSUFBSSxDQUFDM0ksZUFBZSxDQUFDNEcsU0FBUyxDQUFDO2dCQUNqRHZGLE1BQU1nQixRQUFRd0IsTUFBTSxDQUFDOEUsSUFBSTtnQkFDekJqQixRQUFRZixLQUFLZ0IsRUFBRTtZQUNoQjtZQUVBLElBQUlnQixNQUFNO2dCQUNULE1BQU1DLFFBQVEsTUFBTSxJQUFJLENBQUNySSxpQkFBaUIsQ0FBQ3VILElBQUksQ0FBQ2E7Z0JBQ2hELE1BQU1uQixVQUFVLE1BQU0sSUFBSSxDQUFDN0gsc0JBQXNCLENBQUM4SCxlQUFlLENBQUM7b0JBQUVDLFFBQVFpQixLQUFLakIsTUFBTTtnQkFBQztnQkFDeEYsSUFBSTtvQkFBQztpQkFBUyxDQUFDbUIsUUFBUSxDQUFDRixLQUFLSixVQUFVLEdBQUc7b0JBQ3pDckgsTUFBTVcsTUFBTSxDQUFDLGlCQUFpQjtnQkFDL0IsT0FBTztvQkFDTlgsTUFBTVcsTUFBTSxDQUFDLGlCQUFpQjtnQkFDL0I7Z0JBQ0EsSUFBSTJGLFFBQVFJLGlCQUFpQixFQUFFO29CQUM5QjFHLE1BQU1XLE1BQU0sQ0FBQyxnQkFBZ0I7b0JBQzdCWCxNQUFNVyxNQUFNLENBQUMsZ0JBQWdCO2dCQUM5QjtnQkFDQSxPQUFPLE1BQU0xRSxvQkFBb0I0SSxTQUFTLENBQUM3RSxPQUFPM0QsU0FBUztvQkFDMURvTCxNQUFNQztvQkFDTnBCO29CQUNBLEdBQUcsTUFBTSxJQUFJLENBQUN6RyxtQkFBbUIsQ0FBQ3VGLGFBQWEsRUFBRTtnQkFDbEQ7WUFDRCxPQUFPO2dCQUNOLE9BQU8sTUFBTVQsV0FBVzNFO1lBQ3pCO1FBQ0Q7UUFFQSxRQUFRO1FBQ1JhLFFBQVEyQixHQUFHLENBQThCLGFBQWEsT0FBT3JCLFNBQVNuQjtZQUNyRSxNQUFNNEgsUUFBUSxNQUFNLElBQUksQ0FBQzdJLGdCQUFnQixDQUFDMkcsU0FBUyxDQUFDO2dCQUNuRGUsSUFBSXRGLFFBQVF3QixNQUFNLENBQUM4RCxFQUFFO1lBQ3RCO1lBRUEsSUFBSW1CLE9BQU87Z0JBQ1YsTUFBTUMsU0FBUyxNQUFNLElBQUksQ0FBQzNJLGtCQUFrQixDQUFDMEgsSUFBSSxDQUFDZ0I7Z0JBQ2xELE1BQU10QixVQUFVLE1BQU0sSUFBSSxDQUFDN0gsc0JBQXNCLENBQUM4SCxlQUFlLENBQUM7b0JBQUVDLFFBQVFvQixNQUFNcEIsTUFBTTtnQkFBQztnQkFDekZ4RyxNQUFNVyxNQUFNLENBQUMsaUJBQWlCO2dCQUM5QixJQUFJMkYsUUFBUUksaUJBQWlCLEVBQUU7b0JBQzlCMUcsTUFBTVcsTUFBTSxDQUFDLGdCQUFnQjtvQkFDN0JYLE1BQU1XLE1BQU0sQ0FBQyxnQkFBZ0I7Z0JBQzlCO2dCQUNBLE9BQU8sTUFBTTFFLG9CQUFvQjRJLFNBQVMsQ0FBQzdFLE9BQU96RCxVQUFVO29CQUMzRHFMLE9BQU9DO29CQUNQdkI7b0JBQ0EsR0FBRyxNQUFNLElBQUksQ0FBQ3pHLG1CQUFtQixDQUFDdUYsYUFBYSxFQUFFO2dCQUNsRDtZQUNELE9BQU87Z0JBQ04sT0FBTyxNQUFNVCxXQUFXM0U7WUFDekI7UUFDRDtRQUVBLE9BQU87UUFDUGEsUUFBUTJCLEdBQUcsQ0FBZ0MsZ0JBQWdCLE9BQU9yQixTQUFTbkI7WUFDMUUsTUFBTThILE9BQU8sTUFBTSxJQUFJLENBQUNqSixlQUFlLENBQUM2RyxTQUFTLENBQUM7Z0JBQ2pEZSxJQUFJdEYsUUFBUXdCLE1BQU0sQ0FBQ21GLElBQUk7WUFDeEI7WUFFQSxJQUFJQSxRQUFRQSxLQUFLQyxRQUFRLEVBQUU7Z0JBQzFCLE1BQU1DLFFBQVEsTUFBTSxJQUFJLENBQUN6SSxpQkFBaUIsQ0FBQ3FILElBQUksQ0FBQ2tCO2dCQUNoRCxNQUFNeEIsVUFBVSxNQUFNLElBQUksQ0FBQzdILHNCQUFzQixDQUFDOEgsZUFBZSxDQUFDO29CQUFFQyxRQUFRc0IsS0FBS3RCLE1BQU07Z0JBQUM7Z0JBQ3hGeEcsTUFBTVcsTUFBTSxDQUFDLGlCQUFpQjtnQkFDOUIsSUFBSTJGLFFBQVFJLGlCQUFpQixFQUFFO29CQUM5QjFHLE1BQU1XLE1BQU0sQ0FBQyxnQkFBZ0I7b0JBQzdCWCxNQUFNVyxNQUFNLENBQUMsZ0JBQWdCO2dCQUM5QjtnQkFDQSxPQUFPLE1BQU0xRSxvQkFBb0I0SSxTQUFTLENBQUM3RSxPQUFPMUQsU0FBUztvQkFDMUR3TCxNQUFNRTtvQkFDTjFCO29CQUNBLEdBQUcsTUFBTSxJQUFJLENBQUN6RyxtQkFBbUIsQ0FBQ3VGLGFBQWEsRUFBRTtvQkFDakQ0QixlQUFldkwsc0JBQXNCO3dCQUNwQ3FNLE1BQU1FO29CQUNQO2dCQUNEO1lBQ0QsT0FBTztnQkFDTixPQUFPLE1BQU1yRCxXQUFXM0U7WUFDekI7UUFDRDtRQUVBLGVBQWU7UUFDZmEsUUFBUTJCLEdBQUcsQ0FBZ0Msa0JBQWtCLE9BQU9yQixTQUFTbkI7WUFDNUUsTUFBTWlJLE9BQU8sTUFBTSxJQUFJLENBQUN0SixzQkFBc0IsQ0FBQytHLFNBQVMsQ0FBQztnQkFBRWUsSUFBSXRGLFFBQVF3QixNQUFNLENBQUNzRixJQUFJO1lBQUM7WUFFbkYsSUFBSUEsTUFBTTtnQkFDVCxNQUFNQyxRQUFRLE1BQU0sSUFBSSxDQUFDNUksd0JBQXdCLENBQUNzSCxJQUFJLENBQUNxQjtnQkFDdkQsTUFBTTNCLFVBQVUsTUFBTSxJQUFJLENBQUM3SCxzQkFBc0IsQ0FBQzhILGVBQWUsQ0FBQztvQkFBRUMsUUFBUXlCLEtBQUt6QixNQUFNO2dCQUFDO2dCQUN4RnhHLE1BQU1XLE1BQU0sQ0FBQyxpQkFBaUI7Z0JBQzlCLElBQUkyRixRQUFRSSxpQkFBaUIsRUFBRTtvQkFDOUIxRyxNQUFNVyxNQUFNLENBQUMsZ0JBQWdCO29CQUM3QlgsTUFBTVcsTUFBTSxDQUFDLGdCQUFnQjtnQkFDOUI7Z0JBQ0EsT0FBTyxNQUFNMUUsb0JBQW9CNEksU0FBUyxDQUFDN0UsT0FBT3hELGdCQUFnQjtvQkFDakUyTCxhQUFhRDtvQkFDYjVCO29CQUNBLEdBQUcsTUFBTSxJQUFJLENBQUN6RyxtQkFBbUIsQ0FBQ3VGLGFBQWEsRUFBRTtnQkFDbEQ7WUFDRCxPQUFPO2dCQUNOLE9BQU8sTUFBTVQsV0FBVzNFO1lBQ3pCO1FBQ0Q7UUFFQSxVQUFVO1FBQ1ZhLFFBQVEyQixHQUFHLENBQW1DLHNCQUFzQixPQUFPckIsU0FBU25CO1lBQ25GLE1BQU1vSSxVQUFVLE1BQU0sSUFBSSxDQUFDeEosa0JBQWtCLENBQUM4RyxTQUFTLENBQUM7Z0JBQ3ZEZSxJQUFJdEYsUUFBUXdCLE1BQU0sQ0FBQ3lGLE9BQU87WUFDM0I7WUFFQSxJQUFJQSxTQUFTO2dCQUNaLE1BQU1DLFdBQVcsTUFBTSxJQUFJLENBQUM3SSxvQkFBb0IsQ0FBQ29ILElBQUksQ0FBQ3dCO2dCQUN0RHBJLE1BQU1XLE1BQU0sQ0FBQyxpQkFBaUI7Z0JBQzlCLE9BQU8sTUFBTTFFLG9CQUFvQjRJLFNBQVMsQ0FBQzdFLE9BQU92RCxZQUFZO29CQUM3RDJMLFNBQVNDO29CQUNULEdBQUcsTUFBTSxJQUFJLENBQUN4SSxtQkFBbUIsQ0FBQ3VGLGFBQWEsRUFBRTtnQkFDbEQ7WUFDRCxPQUFPO2dCQUNOLE9BQU8sTUFBTVQsV0FBVzNFO1lBQ3pCO1FBQ0Q7UUFFQSxlQUFlO1FBQ2ZhLFFBQVEyQixHQUFHLENBQWdDLG9CQUFvQixPQUFPckIsU0FBU25CO1lBQzlFLE1BQU1zSSxPQUFPLE1BQU0sSUFBSSxDQUFDdEosc0JBQXNCLENBQUMwRyxTQUFTLENBQUM7Z0JBQ3hEZSxJQUFJdEYsUUFBUXdCLE1BQU0sQ0FBQzJGLElBQUk7WUFDeEI7WUFFQSxJQUFJQSxNQUFNO2dCQUNULE1BQU1DLFFBQVEsTUFBTSxJQUFJLENBQUM5SSx3QkFBd0IsQ0FBQytJLFVBQVUsQ0FBQ0Y7Z0JBQzdEdEksTUFBTVcsTUFBTSxDQUFDLGlCQUFpQjtnQkFDOUIsT0FBTyxNQUFNMUUsb0JBQW9CNEksU0FBUyxDQUFDN0UsT0FBT3RELGdCQUFnQjtvQkFDakUrTCxhQUFhRjtvQkFDYixHQUFHLE1BQU0sSUFBSSxDQUFDMUksbUJBQW1CLENBQUN1RixhQUFhLEVBQUU7Z0JBQ2xEO1lBQ0QsT0FBTztnQkFDTixPQUFPLE1BQU1ULFdBQVczRTtZQUN6QjtRQUNEO1FBRUEsWUFBWTtRQUNaYSxRQUFRMkIsR0FBRyxDQUEwQyxrQ0FBa0MsT0FBT3JCLFNBQVNuQjtZQUN0RyxNQUFNMEksZUFBZSxNQUFNLElBQUksQ0FBQ3pKLHVCQUF1QixDQUFDeUcsU0FBUyxDQUFDO2dCQUNqRWUsSUFBSXRGLFFBQVF3QixNQUFNLENBQUNnRyxjQUFjO2dCQUNqQ25DLFFBQVE1TDtZQUNUO1lBRUEsSUFBSThOLGNBQWM7Z0JBQ2pCLE1BQU1FLGdCQUFnQixNQUFNLElBQUksQ0FBQ2xKLHlCQUF5QixDQUFDa0gsSUFBSSxDQUFDOEI7Z0JBQ2hFMUksTUFBTVcsTUFBTSxDQUFDLGlCQUFpQjtnQkFDOUIsT0FBTyxNQUFNMUUsb0JBQW9CNEksU0FBUyxDQUFDN0UsT0FBT3JELGlCQUFpQjtvQkFDbEUrTCxjQUFjRTtvQkFDZCxHQUFHLE1BQU0sSUFBSSxDQUFDL0ksbUJBQW1CLENBQUN1RixhQUFhLEVBQUU7Z0JBQ2xEO1lBQ0QsT0FBTztnQkFDTixPQUFPLE1BQU1ULFdBQVczRTtZQUN6QjtRQUNEO1FBQ0EsWUFBWTtRQUVaLHVCQUF1QjtRQUN2QixPQUFPO1FBQ1BhLFFBQVEyQixHQUFHLENBQWdDLGNBQWMsT0FBT3JCLFNBQVNuQjtZQUN4RSxPQUFPLE1BQU0yRSxXQUFXM0UsT0FBTztnQkFBRTZJLFNBQVM7WUFBSztRQUNoRDtRQUVBLGlCQUFpQjtRQUNqQmhJLFFBQVEyQixHQUFHLENBQWdDLG1CQUFtQixPQUFPckIsU0FBU25CO1lBQzdFLE9BQU8sTUFBTTJFLFdBQVczRSxPQUFPO2dCQUFFNkksU0FBUztZQUFLO1FBQ2hEO1FBQ0EsWUFBWTtRQUVaLHFCQUFxQjtRQUNyQmhJLFFBQVEyQixHQUFHLENBQWdDLDhCQUE4QixPQUFPckIsU0FBU25CO1lBQ3hGQSxNQUFNOEksWUFBWSxDQUFDO1lBRW5CLE1BQU1yRCxPQUFPLE1BQU0sSUFBSSxDQUFDakgsZUFBZSxDQUFDa0gsU0FBUyxDQUFDO2dCQUNqRGUsSUFBSXRGLFFBQVF3QixNQUFNLENBQUM4QyxJQUFJO1lBQ3hCO1lBRUEsSUFBSUEsUUFBUSxNQUFNO1lBQ2xCLElBQUlBLEtBQUtyRixJQUFJLElBQUksTUFBTTtZQUV2QixNQUFNdUcsUUFBUSxNQUFNLElBQUksQ0FBQ3hILGlCQUFpQixDQUFDeUgsSUFBSSxDQUFDbkI7WUFFaER6RixNQUFNVyxNQUFNLENBQUMsaUJBQWlCO1lBQzlCLE9BQU8sTUFBTTFFLG9CQUFvQjRJLFNBQVMsQ0FBQzdFLE9BQU9wRCxVQUFVO2dCQUMzRHFJLE9BQU8sSUFBSSxDQUFDMUcsSUFBSSxDQUFDNEIsSUFBSSxJQUFJO2dCQUN6QixHQUFHLE1BQU0sSUFBSSxDQUFDTixtQkFBbUIsQ0FBQ3VGLGFBQWEsRUFBRTtnQkFDakQyRCxjQUFjdE4sc0JBQXNCO29CQUNuQ2dLLE1BQU1rQjtnQkFDUDtZQUNEO1FBQ0Q7UUFFQTlGLFFBQVEyQixHQUFHLENBQWdDLHNCQUFzQixPQUFPckIsU0FBU25CO1lBQ2hGQSxNQUFNOEksWUFBWSxDQUFDO1lBRW5CLE1BQU01QixPQUFPLE1BQU0sSUFBSSxDQUFDeEksZUFBZSxDQUFDeUksT0FBTyxDQUFDO2dCQUMvQ0MsT0FBTztvQkFDTlgsSUFBSXRGLFFBQVF3QixNQUFNLENBQUN1RSxJQUFJO2dCQUN4QjtnQkFDQUksV0FBVztvQkFBQztvQkFBUTtvQkFBUztpQkFBUztZQUN2QztZQUVBLElBQUlKLFFBQVEsTUFBTTtZQUNsQixJQUFJO2dCQUFDO2dCQUFhO2FBQVksQ0FBQ1MsUUFBUSxDQUFDVCxLQUFLRyxVQUFVLEdBQUc7WUFDMUQsSUFBSUgsS0FBS0ssUUFBUSxJQUFJLE1BQU07WUFFM0IsTUFBTUMsUUFBUSxNQUFNLElBQUksQ0FBQ3BJLGlCQUFpQixDQUFDd0gsSUFBSSxDQUFDTSxNQUFNLE1BQU07Z0JBQUU4QixRQUFRO1lBQUs7WUFFM0VoSixNQUFNVyxNQUFNLENBQUMsaUJBQWlCO1lBQzlCLE9BQU8sTUFBTTFFLG9CQUFvQjRJLFNBQVMsQ0FBQzdFLE9BQU9wRCxVQUFVO2dCQUMzRHFJLE9BQU8sSUFBSSxDQUFDMUcsSUFBSSxDQUFDNEIsSUFBSSxJQUFJO2dCQUN6QixHQUFHLE1BQU0sSUFBSSxDQUFDTixtQkFBbUIsQ0FBQ3VGLGFBQWEsRUFBRTtnQkFDakQyRCxjQUFjdE4sc0JBQXNCO29CQUNuQ3lMLE1BQU1NO2dCQUNQO1lBQ0Q7UUFDRDtRQUVBM0csUUFBUTJCLEdBQUcsQ0FBZ0Msc0JBQXNCLE9BQU9yQixTQUFTbkI7WUFDaEZBLE1BQU04SSxZQUFZLENBQUM7WUFFbkIsTUFBTWhCLE9BQU8sTUFBTSxJQUFJLENBQUNqSixlQUFlLENBQUM2RyxTQUFTLENBQUM7Z0JBQ2pEZSxJQUFJdEYsUUFBUXdCLE1BQU0sQ0FBQ21GLElBQUk7WUFDeEI7WUFFQSxJQUFJQSxRQUFRLE1BQU07WUFFbEIsTUFBTUUsUUFBUSxNQUFNLElBQUksQ0FBQ3pJLGlCQUFpQixDQUFDcUgsSUFBSSxDQUFDa0I7WUFFaEQ5SCxNQUFNVyxNQUFNLENBQUMsaUJBQWlCO1lBQzlCLE9BQU8sTUFBTTFFLG9CQUFvQjRJLFNBQVMsQ0FBQzdFLE9BQU9wRCxVQUFVO2dCQUMzRHFJLE9BQU8sSUFBSSxDQUFDMUcsSUFBSSxDQUFDNEIsSUFBSSxJQUFJO2dCQUN6QixHQUFHLE1BQU0sSUFBSSxDQUFDTixtQkFBbUIsQ0FBQ3VGLGFBQWEsRUFBRTtnQkFDakQyRCxjQUFjdE4sc0JBQXNCO29CQUNuQ3FNLE1BQU1FO2dCQUNQO1lBQ0Q7UUFDRDtRQUVBbkgsUUFBUTJCLEdBQUcsQ0FBQyxZQUFZLE9BQU9yQixTQUFTbkI7WUFDdkNBLE1BQU04SSxZQUFZLENBQUM7WUFFbkI5SSxNQUFNVyxNQUFNLENBQUMsaUJBQWlCO1lBQzlCLE9BQU8sTUFBTTFFLG9CQUFvQjRJLFNBQVMsQ0FBQzdFLE9BQU9wRCxVQUFVO2dCQUMzRHFJLE9BQU8sSUFBSSxDQUFDMUcsSUFBSSxDQUFDNEIsSUFBSSxJQUFJO2dCQUN6QixHQUFHLE1BQU0sSUFBSSxDQUFDTixtQkFBbUIsQ0FBQ3VGLGFBQWEsRUFBRTtZQUNsRDtRQUNEO1FBRUF2RSxRQUFRMkIsR0FBRyxDQUFDLGdCQUFnQixPQUFPckIsU0FBU25CO1lBQzNDQSxNQUFNOEksWUFBWSxDQUFDO1lBRW5CLE9BQU8sTUFBTTdNLG9CQUFvQjRJLFNBQVMsQ0FBQzdFLE9BQU9uRCxhQUFhO2dCQUM5RG9NLFNBQVMsSUFBSSxDQUFDM0ssTUFBTSxDQUFDMkssT0FBTztnQkFDNUIzSyxRQUFRLElBQUksQ0FBQ0EsTUFBTTtnQkFDbkJDLE1BQU0sSUFBSSxDQUFDQSxJQUFJO1lBQ2hCO1FBQ0Q7UUFDQSxZQUFZO1FBRVpzQyxRQUFRMkIsR0FBRyxDQUFDLFNBQVMsT0FBT3JCLFNBQVNuQjtZQUNwQyxPQUFPLE1BQU0vRCxvQkFBb0I0SSxTQUFTLENBQUM3RSxPQUFPbEQsU0FBUztnQkFDMURtTSxTQUFTLElBQUksQ0FBQzNLLE1BQU0sQ0FBQzJLLE9BQU87WUFDN0I7UUFDRDtRQUVBcEksUUFBUTJCLEdBQUcsQ0FBQyxRQUFRLE9BQU9yQixTQUFTbkI7WUFDbkMsT0FBTyxNQUFNL0Qsb0JBQW9CNEksU0FBUyxDQUFDN0UsT0FBT2pELFFBQVE7Z0JBQ3pEa00sU0FBUyxJQUFJLENBQUMzSyxNQUFNLENBQUMySyxPQUFPO1lBQzdCO1FBQ0Q7UUFFQXBJLFFBQVEyQixHQUFHLENBQUMsVUFBVSxPQUFPckIsU0FBU25CO1lBQ3JDLElBQUlrSixhQUFhO1lBRWpCLElBQUkvSCxRQUFRZ0ksT0FBTyxDQUFDLFNBQVMsRUFBRTtnQkFDOUIsTUFBTUMsWUFBWSxJQUFJbkksSUFBSUUsUUFBUWdJLE9BQU8sQ0FBQyxTQUFTO2dCQUNuRCxJQUFJQyxVQUFVQyxRQUFRLEtBQUssVUFBVTtvQkFDcENILGFBQWE7Z0JBQ2Q7Z0JBQ0EsSUFBSUUsVUFBVWhKLElBQUksS0FBS1ksVUFBVVosSUFBSSxFQUFFO29CQUN0QzhJLGFBQWE7Z0JBQ2Q7WUFDRDtZQUVBLElBQUlBLFlBQVk7Z0JBQ2ZsSixNQUFNVyxNQUFNLENBQUMsbUJBQW1CO1lBQ2pDO1lBQ0FYLE1BQU1XLE1BQU0sQ0FBQyxjQUFjO1lBQzNCLE9BQU8sTUFBTTFFLG9CQUFvQjRJLFNBQVMsQ0FBQzdFLE9BQU9oRDtRQUNuRDtRQUVBLGlGQUFpRjtRQUNqRjZELFFBQVEyQixHQUFHLENBQUMsY0FBYyxPQUFPckIsU0FBU25CO1lBQ3pDQSxNQUFNNkMsSUFBSSxDQUFDO1lBQ1g3QyxNQUFNVyxNQUFNLENBQUMsaUJBQWlCO1FBQy9CO1FBRUEsb0NBQW9DO1FBQ3BDRSxRQUFRMkIsR0FBRyxDQUFDLEtBQUssT0FBT3JCLFNBQVNuQjtZQUNoQyxPQUFPLE1BQU0yRSxXQUFXM0U7UUFDekI7UUFFQWEsUUFBUXlJLGVBQWUsQ0FBZSxPQUFPQyxPQUFPcEksU0FBU25CO1lBQzVELE1BQU13SixRQUFRdFA7WUFDZCxJQUFJLENBQUM0RixtQkFBbUIsQ0FBQ3pCLE1BQU0sQ0FBQ2tMLEtBQUssQ0FBQyxDQUFDLDJCQUEyQixFQUFFcEksUUFBUXNJLFlBQVksQ0FBQ3RNLEdBQUcsQ0FBQyxFQUFFLEVBQUVvTSxNQUFNRyxPQUFPLEVBQUUsRUFBRTtnQkFDakhoSCxNQUFNdkIsUUFBUXNJLFlBQVksQ0FBQ3RNLEdBQUc7Z0JBQzlCd0YsUUFBUXhCLFFBQVF3QixNQUFNO2dCQUN0QmdILE9BQU94SSxRQUFRd0ksS0FBSztnQkFDcEI5RyxNQUFNMEcsTUFBTXBKLElBQUk7Z0JBQ2hCeUosT0FBT0wsTUFBTUssS0FBSztnQkFDbEJuRCxJQUFJK0M7WUFDTDtZQUNBeEosTUFBTTZDLElBQUksQ0FBQztZQUNYN0MsTUFBTVcsTUFBTSxDQUFDLGlCQUFpQjtZQUM5QixPQUFPLE1BQU0xRSxvQkFBb0I0SSxTQUFTLENBQUM3RSxPQUFPL0MsVUFBVTtnQkFDM0Q0RixNQUFNMEcsTUFBTTFHLElBQUk7Z0JBQ2hCNEQsSUFBSStDO1lBQ0w7UUFDRDtRQUVBekk7SUFDRDtBQUNEOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7MkJBenpCYXpDOzJCQUdBQzsyQkFHQUM7MkJBR0FDOzJCQUdBQzsyQkFHQUM7MkJBR0FDOzJCQUdBQzsyQkFHQUM7MkJBR0FDOzRCQUdBQzs0QkFHQUMifQ==