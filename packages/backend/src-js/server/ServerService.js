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
 */ import cluster from "node:cluster";
import * as fs from "node:fs";
import { fileURLToPath } from "node:url";
import { Inject, Injectable } from "@nestjs/common";
import Fastify from "fastify";
import fastifyStatic from "@fastify/static";
import fastifyRawBody from "fastify-raw-body";
import { IsNull } from "typeorm";
import { GlobalEventService } from "../core/GlobalEventService.js";
import { DI } from "../di-symbols.js";
import * as Acct from "../misc/acct.js";
import { genIdenticon } from "../misc/gen-identicon.js";
import { UserEntityService } from "../core/entities/UserEntityService.js";
import { LoggerService } from "../core/LoggerService.js";
import { bindThis } from "../decorators.js";
import { ActivityPubServerService } from "./ActivityPubServerService.js";
import { NodeinfoServerService } from "./NodeinfoServerService.js";
import { ApiServerService } from "./api/ApiServerService.js";
import { StreamingApiServerService } from "./api/StreamingApiServerService.js";
import { WellKnownServerService } from "./WellKnownServerService.js";
import { FileServerService } from "./FileServerService.js";
import { HealthServerService } from "./HealthServerService.js";
import { ClientServerService } from "./web/ClientServerService.js";
import { OpenApiServerService } from "./api/openapi/OpenApiServerService.js";
import { OAuth2ProviderService } from "./oauth/OAuth2ProviderService.js";
const _dirname = fileURLToPath(new URL('.', import.meta.url));
export class ServerService {
    config;
    meta;
    usersRepository;
    userProfilesRepository;
    emojisRepository;
    userEntityService;
    apiServerService;
    openApiServerService;
    streamingApiServerService;
    activityPubServerService;
    wellKnownServerService;
    nodeinfoServerService;
    fileServerService;
    healthServerService;
    clientServerService;
    globalEventService;
    loggerService;
    oauth2ProviderService;
    logger;
    #fastify;
    constructor(config, meta, usersRepository, userProfilesRepository, emojisRepository, userEntityService, apiServerService, openApiServerService, streamingApiServerService, activityPubServerService, wellKnownServerService, nodeinfoServerService, fileServerService, healthServerService, clientServerService, globalEventService, loggerService, oauth2ProviderService){
        this.config = config;
        this.meta = meta;
        this.usersRepository = usersRepository;
        this.userProfilesRepository = userProfilesRepository;
        this.emojisRepository = emojisRepository;
        this.userEntityService = userEntityService;
        this.apiServerService = apiServerService;
        this.openApiServerService = openApiServerService;
        this.streamingApiServerService = streamingApiServerService;
        this.activityPubServerService = activityPubServerService;
        this.wellKnownServerService = wellKnownServerService;
        this.nodeinfoServerService = nodeinfoServerService;
        this.fileServerService = fileServerService;
        this.healthServerService = healthServerService;
        this.clientServerService = clientServerService;
        this.globalEventService = globalEventService;
        this.loggerService = loggerService;
        this.oauth2ProviderService = oauth2ProviderService;
        this.logger = this.loggerService.getLogger('server', 'gray');
    }
    async launch() {
        const fastify = Fastify({
            trustProxy: this.config.trustProxy,
            logger: false
        });
        this.#fastify = fastify;
        // HSTS
        // 6months (15552000sec)
        if (this.config.url.startsWith('https') && !this.config.disableHsts) {
            fastify.addHook('onRequest', (request, reply, done)=>{
                reply.header('strict-transport-security', 'max-age=15552000; preload');
                done();
            });
        }
        // Register raw-body parser for ActivityPub HTTP signature validation.
        await fastify.register(fastifyRawBody, {
            global: false,
            encoding: null,
            runFirst: true
        });
        // Register non-serving static server so that the child services can use reply.sendFile.
        // `root` here is just a placeholder and each call must use its own `rootPath`.
        fastify.register(fastifyStatic, {
            root: _dirname,
            serve: false
        });
        // if the requester looks like to be performing an ActivityPub object lookup, reject all external redirects
        //
        // this will break lookup that involve copying a URL from a third-party server, like trying to lookup http://charlie.example.com/@alice@alice.com
        //
        // this is not required by standard but protect us from peers that did not validate final URL.
        if (!this.meta.allowExternalApRedirect) {
            const maybeApLookupRegex = /application\/activity\+json|application\/ld\+json.+activitystreams/i;
            fastify.addHook('onSend', (request, reply, _, done)=>{
                const location = reply.getHeader('location');
                if (reply.statusCode < 300 || reply.statusCode >= 400 || typeof location !== 'string') {
                    done();
                    return;
                }
                if (!maybeApLookupRegex.test(request.headers.accept ?? '')) {
                    done();
                    return;
                }
                const effectiveLocation = process.env.NODE_ENV === 'production' ? location : location.replace(/^http:\/\//, 'https://');
                if (effectiveLocation.startsWith(`https://${this.config.host}/`)) {
                    done();
                    return;
                }
                reply.status(406);
                reply.removeHeader('location');
                reply.header('content-type', 'text/plain; charset=utf-8');
                reply.header('link', `<${encodeURI(location)}>; rel="canonical"`);
                done(null, [
                    'Refusing to relay remote ActivityPub object lookup.',
                    '',
                    `Please remove 'application/activity+json' and 'application/ld+json' from the Accept header or fetch using the authoritative URL at ${location}.`
                ].join('\n'));
            });
        }
        fastify.register(this.apiServerService.createServer, {
            prefix: '/api'
        });
        fastify.register(this.openApiServerService.createServer);
        fastify.register(this.fileServerService.createServer);
        fastify.register(this.activityPubServerService.createServer);
        fastify.register(this.nodeinfoServerService.createServer);
        fastify.register(this.wellKnownServerService.createServer);
        fastify.register(this.oauth2ProviderService.createServer, {
            prefix: '/oauth'
        });
        fastify.register(this.oauth2ProviderService.createTokenServer, {
            prefix: '/oauth/token'
        });
        fastify.register(this.healthServerService.createServer, {
            prefix: '/healthz'
        });
        fastify.get('/emoji/:path(.*)', async (request, reply)=>{
            const path = request.params.path;
            reply.header('Cache-Control', 'public, max-age=86400');
            if (!path.match(/^[a-zA-Z0-9\-_@\.]+?\.webp$/)) {
                reply.code(404);
                return;
            }
            const emojiPath = path.replace(/\.webp$/i, '');
            const pathChunks = emojiPath.split('@');
            if (pathChunks.length > 2) {
                reply.code(400);
                return;
            }
            const name = pathChunks.shift();
            const host = pathChunks.pop();
            const emoji = await this.emojisRepository.findOneBy({
                // `@.` is the spec of ReactionService.decodeReaction
                host: host === undefined || host === '.' ? IsNull() : host,
                name: name
            });
            reply.header('Content-Security-Policy', 'default-src \'none\'; style-src \'unsafe-inline\'');
            if (emoji == null) {
                if ('fallback' in request.query) {
                    return await reply.redirect('/static-assets/emoji-unknown.png');
                } else {
                    reply.code(404);
                    return;
                }
            }
            let url;
            if ('badge' in request.query) {
                url = new URL(`${this.config.mediaProxy}/emoji.png`);
                // || emoji.originalUrl してるのは後方互換性のため（publicUrlはstringなので??はだめ）
                url.searchParams.set('url', emoji.publicUrl || emoji.originalUrl);
                url.searchParams.set('badge', '1');
            } else {
                url = new URL(`${this.config.mediaProxy}/emoji.webp`);
                // || emoji.originalUrl してるのは後方互換性のため（publicUrlはstringなので??はだめ）
                url.searchParams.set('url', emoji.publicUrl || emoji.originalUrl);
                url.searchParams.set('emoji', '1');
                if ('static' in request.query) url.searchParams.set('static', '1');
            }
            return await reply.redirect(url.toString(), 301);
        });
        fastify.get('/avatar/@:acct', async (request, reply)=>{
            const { username, host } = Acct.parse(request.params.acct);
            const user = await this.usersRepository.findOne({
                where: {
                    usernameLower: username.toLowerCase(),
                    host: host == null || host === this.config.host ? IsNull() : host,
                    isSuspended: false
                }
            });
            reply.header('Cache-Control', 'public, max-age=86400');
            if (user) {
                reply.redirect((user.avatarId == null ? null : user.avatarUrl) ?? this.userEntityService.getIdenticonUrl(user));
            } else {
                reply.redirect('/static-assets/user-unknown.png');
            }
        });
        fastify.get('/identicon/:x', async (request, reply)=>{
            reply.header('Content-Type', 'image/png');
            reply.header('Cache-Control', 'public, max-age=86400');
            if (this.meta.enableIdenticonGeneration) {
                return await genIdenticon(request.params.x);
            } else {
                return reply.redirect('/static-assets/avatar.png');
            }
        });
        fastify.register(this.clientServerService.createServer);
        this.streamingApiServerService.attach(fastify.server);
        fastify.server.on('error', (err)=>{
            switch(err.code){
                case 'EACCES':
                    this.logger.error(`You do not have permission to listen on port ${this.config.port}.`);
                    break;
                case 'EADDRINUSE':
                    this.logger.error(`Port ${this.config.port} is already in use by another process.`);
                    break;
                default:
                    this.logger.error(err);
                    break;
            }
            if (cluster.isWorker) {
                process.send('listenFailed');
            } else {
                // disableClustering
                process.exit(1);
            }
        });
        if (this.config.socket) {
            if (fs.existsSync(this.config.socket)) {
                fs.unlinkSync(this.config.socket);
            }
            fastify.listen({
                path: this.config.socket
            }, (err, address)=>{
                if (this.config.chmodSocket) {
                    fs.chmodSync(this.config.socket, this.config.chmodSocket);
                }
            });
        } else {
            fastify.listen({
                port: this.config.port,
                host: '0.0.0.0'
            });
        }
        await fastify.ready();
    }
    async dispose() {
        await this.streamingApiServerService.detach();
        await this.#fastify.close();
    }
    /**
	 * Get the Fastify instance for testing.
	 */ get fastify() {
        return this.#fastify;
    }
    async onApplicationShutdown(signal) {
        await this.dispose();
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", []),
    _ts_metadata("design:returntype", Promise)
], ServerService.prototype, "launch", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", []),
    _ts_metadata("design:returntype", Promise)
], ServerService.prototype, "dispose", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        String
    ]),
    _ts_metadata("design:returntype", Promise)
], ServerService.prototype, "onApplicationShutdown", null);
ServerService = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.config)),
    _ts_param(1, Inject(DI.meta)),
    _ts_param(2, Inject(DI.usersRepository)),
    _ts_param(3, Inject(DI.userProfilesRepository)),
    _ts_param(4, Inject(DI.emojisRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof Config === "undefined" ? Object : Config,
        typeof MiMeta === "undefined" ? Object : MiMeta,
        typeof UsersRepository === "undefined" ? Object : UsersRepository,
        typeof UserProfilesRepository === "undefined" ? Object : UserProfilesRepository,
        typeof EmojisRepository === "undefined" ? Object : EmojisRepository,
        typeof UserEntityService === "undefined" ? Object : UserEntityService,
        typeof ApiServerService === "undefined" ? Object : ApiServerService,
        typeof OpenApiServerService === "undefined" ? Object : OpenApiServerService,
        typeof StreamingApiServerService === "undefined" ? Object : StreamingApiServerService,
        typeof ActivityPubServerService === "undefined" ? Object : ActivityPubServerService,
        typeof WellKnownServerService === "undefined" ? Object : WellKnownServerService,
        typeof NodeinfoServerService === "undefined" ? Object : NodeinfoServerService,
        typeof FileServerService === "undefined" ? Object : FileServerService,
        typeof HealthServerService === "undefined" ? Object : HealthServerService,
        typeof ClientServerService === "undefined" ? Object : ClientServerService,
        typeof GlobalEventService === "undefined" ? Object : GlobalEventService,
        typeof LoggerService === "undefined" ? Object : LoggerService,
        typeof OAuth2ProviderService === "undefined" ? Object : OAuth2ProviderService
    ])
], ServerService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9zZXJ2ZXIvU2VydmVyU2VydmljZS50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IGNsdXN0ZXIgZnJvbSAnbm9kZTpjbHVzdGVyJztcbmltcG9ydCAqIGFzIGZzIGZyb20gJ25vZGU6ZnMnO1xuaW1wb3J0IHsgZmlsZVVSTFRvUGF0aCB9IGZyb20gJ25vZGU6dXJsJztcbmltcG9ydCB7IEluamVjdCwgSW5qZWN0YWJsZSwgT25BcHBsaWNhdGlvblNodXRkb3duIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IEZhc3RpZnksIHsgdHlwZSBGYXN0aWZ5SW5zdGFuY2UgfSBmcm9tICdmYXN0aWZ5JztcbmltcG9ydCBmYXN0aWZ5U3RhdGljIGZyb20gJ0BmYXN0aWZ5L3N0YXRpYyc7XG5pbXBvcnQgZmFzdGlmeVJhd0JvZHkgZnJvbSAnZmFzdGlmeS1yYXctYm9keSc7XG5pbXBvcnQgeyBJc051bGwgfSBmcm9tICd0eXBlb3JtJztcbmltcG9ydCB7IEdsb2JhbEV2ZW50U2VydmljZSB9IGZyb20gJ0AvY29yZS9HbG9iYWxFdmVudFNlcnZpY2UuanMnO1xuaW1wb3J0IHR5cGUgeyBDb25maWcgfSBmcm9tICdAL2NvbmZpZy5qcyc7XG5pbXBvcnQgdHlwZSB7IEVtb2ppc1JlcG9zaXRvcnksIE1pTWV0YSwgVXNlclByb2ZpbGVzUmVwb3NpdG9yeSwgVXNlcnNSZXBvc2l0b3J5IH0gZnJvbSAnQC9tb2RlbHMvXy5qcyc7XG5pbXBvcnQgeyBESSB9IGZyb20gJ0AvZGktc3ltYm9scy5qcyc7XG5pbXBvcnQgdHlwZSBMb2dnZXIgZnJvbSAnQC9sb2dnZXIuanMnO1xuaW1wb3J0ICogYXMgQWNjdCBmcm9tICdAL21pc2MvYWNjdC5qcyc7XG5pbXBvcnQgeyBnZW5JZGVudGljb24gfSBmcm9tICdAL21pc2MvZ2VuLWlkZW50aWNvbi5qcyc7XG5pbXBvcnQgeyBVc2VyRW50aXR5U2VydmljZSB9IGZyb20gJ0AvY29yZS9lbnRpdGllcy9Vc2VyRW50aXR5U2VydmljZS5qcyc7XG5pbXBvcnQgeyBMb2dnZXJTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL0xvZ2dlclNlcnZpY2UuanMnO1xuaW1wb3J0IHsgYmluZFRoaXMgfSBmcm9tICdAL2RlY29yYXRvcnMuanMnO1xuaW1wb3J0IHsgQWN0aXZpdHlQdWJTZXJ2ZXJTZXJ2aWNlIH0gZnJvbSAnLi9BY3Rpdml0eVB1YlNlcnZlclNlcnZpY2UuanMnO1xuaW1wb3J0IHsgTm9kZWluZm9TZXJ2ZXJTZXJ2aWNlIH0gZnJvbSAnLi9Ob2RlaW5mb1NlcnZlclNlcnZpY2UuanMnO1xuaW1wb3J0IHsgQXBpU2VydmVyU2VydmljZSB9IGZyb20gJy4vYXBpL0FwaVNlcnZlclNlcnZpY2UuanMnO1xuaW1wb3J0IHsgU3RyZWFtaW5nQXBpU2VydmVyU2VydmljZSB9IGZyb20gJy4vYXBpL1N0cmVhbWluZ0FwaVNlcnZlclNlcnZpY2UuanMnO1xuaW1wb3J0IHsgV2VsbEtub3duU2VydmVyU2VydmljZSB9IGZyb20gJy4vV2VsbEtub3duU2VydmVyU2VydmljZS5qcyc7XG5pbXBvcnQgeyBGaWxlU2VydmVyU2VydmljZSB9IGZyb20gJy4vRmlsZVNlcnZlclNlcnZpY2UuanMnO1xuaW1wb3J0IHsgSGVhbHRoU2VydmVyU2VydmljZSB9IGZyb20gJy4vSGVhbHRoU2VydmVyU2VydmljZS5qcyc7XG5pbXBvcnQgeyBDbGllbnRTZXJ2ZXJTZXJ2aWNlIH0gZnJvbSAnLi93ZWIvQ2xpZW50U2VydmVyU2VydmljZS5qcyc7XG5pbXBvcnQgeyBPcGVuQXBpU2VydmVyU2VydmljZSB9IGZyb20gJy4vYXBpL29wZW5hcGkvT3BlbkFwaVNlcnZlclNlcnZpY2UuanMnO1xuaW1wb3J0IHsgT0F1dGgyUHJvdmlkZXJTZXJ2aWNlIH0gZnJvbSAnLi9vYXV0aC9PQXV0aDJQcm92aWRlclNlcnZpY2UuanMnO1xuXG5jb25zdCBfZGlybmFtZSA9IGZpbGVVUkxUb1BhdGgobmV3IFVSTCgnLicsIGltcG9ydC5tZXRhLnVybCkpO1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgY2xhc3MgU2VydmVyU2VydmljZSBpbXBsZW1lbnRzIE9uQXBwbGljYXRpb25TaHV0ZG93biB7XG5cdHByaXZhdGUgbG9nZ2VyOiBMb2dnZXI7XG5cdCNmYXN0aWZ5OiBGYXN0aWZ5SW5zdGFuY2U7XG5cblx0Y29uc3RydWN0b3IoXG5cdFx0QEluamVjdChESS5jb25maWcpXG5cdFx0cHJpdmF0ZSBjb25maWc6IENvbmZpZyxcblxuXHRcdEBJbmplY3QoREkubWV0YSlcblx0XHRwcml2YXRlIG1ldGE6IE1pTWV0YSxcblxuXHRcdEBJbmplY3QoREkudXNlcnNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgdXNlcnNSZXBvc2l0b3J5OiBVc2Vyc1JlcG9zaXRvcnksXG5cblx0XHRASW5qZWN0KERJLnVzZXJQcm9maWxlc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSB1c2VyUHJvZmlsZXNSZXBvc2l0b3J5OiBVc2VyUHJvZmlsZXNSZXBvc2l0b3J5LFxuXG5cdFx0QEluamVjdChESS5lbW9qaXNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgZW1vamlzUmVwb3NpdG9yeTogRW1vamlzUmVwb3NpdG9yeSxcblxuXHRcdHByaXZhdGUgdXNlckVudGl0eVNlcnZpY2U6IFVzZXJFbnRpdHlTZXJ2aWNlLFxuXHRcdHByaXZhdGUgYXBpU2VydmVyU2VydmljZTogQXBpU2VydmVyU2VydmljZSxcblx0XHRwcml2YXRlIG9wZW5BcGlTZXJ2ZXJTZXJ2aWNlOiBPcGVuQXBpU2VydmVyU2VydmljZSxcblx0XHRwcml2YXRlIHN0cmVhbWluZ0FwaVNlcnZlclNlcnZpY2U6IFN0cmVhbWluZ0FwaVNlcnZlclNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBhY3Rpdml0eVB1YlNlcnZlclNlcnZpY2U6IEFjdGl2aXR5UHViU2VydmVyU2VydmljZSxcblx0XHRwcml2YXRlIHdlbGxLbm93blNlcnZlclNlcnZpY2U6IFdlbGxLbm93blNlcnZlclNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBub2RlaW5mb1NlcnZlclNlcnZpY2U6IE5vZGVpbmZvU2VydmVyU2VydmljZSxcblx0XHRwcml2YXRlIGZpbGVTZXJ2ZXJTZXJ2aWNlOiBGaWxlU2VydmVyU2VydmljZSxcblx0XHRwcml2YXRlIGhlYWx0aFNlcnZlclNlcnZpY2U6IEhlYWx0aFNlcnZlclNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBjbGllbnRTZXJ2ZXJTZXJ2aWNlOiBDbGllbnRTZXJ2ZXJTZXJ2aWNlLFxuXHRcdHByaXZhdGUgZ2xvYmFsRXZlbnRTZXJ2aWNlOiBHbG9iYWxFdmVudFNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBsb2dnZXJTZXJ2aWNlOiBMb2dnZXJTZXJ2aWNlLFxuXHRcdHByaXZhdGUgb2F1dGgyUHJvdmlkZXJTZXJ2aWNlOiBPQXV0aDJQcm92aWRlclNlcnZpY2UsXG5cdCkge1xuXHRcdHRoaXMubG9nZ2VyID0gdGhpcy5sb2dnZXJTZXJ2aWNlLmdldExvZ2dlcignc2VydmVyJywgJ2dyYXknKTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgbGF1bmNoKCk6IFByb21pc2U8dm9pZD4ge1xuXHRcdGNvbnN0IGZhc3RpZnkgPSBGYXN0aWZ5KHtcblx0XHRcdHRydXN0UHJveHk6IHRoaXMuY29uZmlnLnRydXN0UHJveHksXG5cdFx0XHRsb2dnZXI6IGZhbHNlLFxuXHRcdH0pO1xuXHRcdHRoaXMuI2Zhc3RpZnkgPSBmYXN0aWZ5O1xuXG5cdFx0Ly8gSFNUU1xuXHRcdC8vIDZtb250aHMgKDE1NTUyMDAwc2VjKVxuXHRcdGlmICh0aGlzLmNvbmZpZy51cmwuc3RhcnRzV2l0aCgnaHR0cHMnKSAmJiAhdGhpcy5jb25maWcuZGlzYWJsZUhzdHMpIHtcblx0XHRcdGZhc3RpZnkuYWRkSG9vaygnb25SZXF1ZXN0JywgKHJlcXVlc3QsIHJlcGx5LCBkb25lKSA9PiB7XG5cdFx0XHRcdHJlcGx5LmhlYWRlcignc3RyaWN0LXRyYW5zcG9ydC1zZWN1cml0eScsICdtYXgtYWdlPTE1NTUyMDAwOyBwcmVsb2FkJyk7XG5cdFx0XHRcdGRvbmUoKTtcblx0XHRcdH0pO1xuXHRcdH1cblxuXHRcdC8vIFJlZ2lzdGVyIHJhdy1ib2R5IHBhcnNlciBmb3IgQWN0aXZpdHlQdWIgSFRUUCBzaWduYXR1cmUgdmFsaWRhdGlvbi5cblx0XHRhd2FpdCBmYXN0aWZ5LnJlZ2lzdGVyKGZhc3RpZnlSYXdCb2R5LCB7XG5cdFx0XHRnbG9iYWw6IGZhbHNlLFxuXHRcdFx0ZW5jb2Rpbmc6IG51bGwsXG5cdFx0XHRydW5GaXJzdDogdHJ1ZSxcblx0XHR9KTtcblxuXHRcdC8vIFJlZ2lzdGVyIG5vbi1zZXJ2aW5nIHN0YXRpYyBzZXJ2ZXIgc28gdGhhdCB0aGUgY2hpbGQgc2VydmljZXMgY2FuIHVzZSByZXBseS5zZW5kRmlsZS5cblx0XHQvLyBgcm9vdGAgaGVyZSBpcyBqdXN0IGEgcGxhY2Vob2xkZXIgYW5kIGVhY2ggY2FsbCBtdXN0IHVzZSBpdHMgb3duIGByb290UGF0aGAuXG5cdFx0ZmFzdGlmeS5yZWdpc3RlcihmYXN0aWZ5U3RhdGljLCB7XG5cdFx0XHRyb290OiBfZGlybmFtZSxcblx0XHRcdHNlcnZlOiBmYWxzZSxcblx0XHR9KTtcblxuXHRcdC8vIGlmIHRoZSByZXF1ZXN0ZXIgbG9va3MgbGlrZSB0byBiZSBwZXJmb3JtaW5nIGFuIEFjdGl2aXR5UHViIG9iamVjdCBsb29rdXAsIHJlamVjdCBhbGwgZXh0ZXJuYWwgcmVkaXJlY3RzXG5cdFx0Ly9cblx0XHQvLyB0aGlzIHdpbGwgYnJlYWsgbG9va3VwIHRoYXQgaW52b2x2ZSBjb3B5aW5nIGEgVVJMIGZyb20gYSB0aGlyZC1wYXJ0eSBzZXJ2ZXIsIGxpa2UgdHJ5aW5nIHRvIGxvb2t1cCBodHRwOi8vY2hhcmxpZS5leGFtcGxlLmNvbS9AYWxpY2VAYWxpY2UuY29tXG5cdFx0Ly9cblx0XHQvLyB0aGlzIGlzIG5vdCByZXF1aXJlZCBieSBzdGFuZGFyZCBidXQgcHJvdGVjdCB1cyBmcm9tIHBlZXJzIHRoYXQgZGlkIG5vdCB2YWxpZGF0ZSBmaW5hbCBVUkwuXG5cdFx0aWYgKCF0aGlzLm1ldGEuYWxsb3dFeHRlcm5hbEFwUmVkaXJlY3QpIHtcblx0XHRcdGNvbnN0IG1heWJlQXBMb29rdXBSZWdleCA9IC9hcHBsaWNhdGlvblxcL2FjdGl2aXR5XFwranNvbnxhcHBsaWNhdGlvblxcL2xkXFwranNvbi4rYWN0aXZpdHlzdHJlYW1zL2k7XG5cdFx0XHRmYXN0aWZ5LmFkZEhvb2soJ29uU2VuZCcsIChyZXF1ZXN0LCByZXBseSwgXywgZG9uZSkgPT4ge1xuXHRcdFx0XHRjb25zdCBsb2NhdGlvbiA9IHJlcGx5LmdldEhlYWRlcignbG9jYXRpb24nKTtcblx0XHRcdFx0aWYgKHJlcGx5LnN0YXR1c0NvZGUgPCAzMDAgfHwgcmVwbHkuc3RhdHVzQ29kZSA+PSA0MDAgfHwgdHlwZW9mIGxvY2F0aW9uICE9PSAnc3RyaW5nJykge1xuXHRcdFx0XHRcdGRvbmUoKTtcblx0XHRcdFx0XHRyZXR1cm47XG5cdFx0XHRcdH1cblxuXHRcdFx0XHRpZiAoIW1heWJlQXBMb29rdXBSZWdleC50ZXN0KHJlcXVlc3QuaGVhZGVycy5hY2NlcHQgPz8gJycpKSB7XG5cdFx0XHRcdFx0ZG9uZSgpO1xuXHRcdFx0XHRcdHJldHVybjtcblx0XHRcdFx0fVxuXG5cdFx0XHRcdGNvbnN0IGVmZmVjdGl2ZUxvY2F0aW9uID0gcHJvY2Vzcy5lbnYuTk9ERV9FTlYgPT09ICdwcm9kdWN0aW9uJyA/IGxvY2F0aW9uIDogbG9jYXRpb24ucmVwbGFjZSgvXmh0dHA6XFwvXFwvLywgJ2h0dHBzOi8vJyk7XG5cdFx0XHRcdGlmIChlZmZlY3RpdmVMb2NhdGlvbi5zdGFydHNXaXRoKGBodHRwczovLyR7dGhpcy5jb25maWcuaG9zdH0vYCkpIHtcblx0XHRcdFx0XHRkb25lKCk7XG5cdFx0XHRcdFx0cmV0dXJuO1xuXHRcdFx0XHR9XG5cblx0XHRcdFx0cmVwbHkuc3RhdHVzKDQwNik7XG5cdFx0XHRcdHJlcGx5LnJlbW92ZUhlYWRlcignbG9jYXRpb24nKTtcblx0XHRcdFx0cmVwbHkuaGVhZGVyKCdjb250ZW50LXR5cGUnLCAndGV4dC9wbGFpbjsgY2hhcnNldD11dGYtOCcpO1xuXHRcdFx0XHRyZXBseS5oZWFkZXIoJ2xpbmsnLCBgPCR7ZW5jb2RlVVJJKGxvY2F0aW9uKX0+OyByZWw9XCJjYW5vbmljYWxcImApO1xuXHRcdFx0XHRkb25lKG51bGwsIFtcblx0XHRcdFx0XHQnUmVmdXNpbmcgdG8gcmVsYXkgcmVtb3RlIEFjdGl2aXR5UHViIG9iamVjdCBsb29rdXAuJyxcblx0XHRcdFx0XHQnJyxcblx0XHRcdFx0XHRgUGxlYXNlIHJlbW92ZSAnYXBwbGljYXRpb24vYWN0aXZpdHkranNvbicgYW5kICdhcHBsaWNhdGlvbi9sZCtqc29uJyBmcm9tIHRoZSBBY2NlcHQgaGVhZGVyIG9yIGZldGNoIHVzaW5nIHRoZSBhdXRob3JpdGF0aXZlIFVSTCBhdCAke2xvY2F0aW9ufS5gLFxuXHRcdFx0XHRdLmpvaW4oJ1xcbicpKTtcblx0XHRcdH0pO1xuXHRcdH1cblxuXHRcdGZhc3RpZnkucmVnaXN0ZXIodGhpcy5hcGlTZXJ2ZXJTZXJ2aWNlLmNyZWF0ZVNlcnZlciwgeyBwcmVmaXg6ICcvYXBpJyB9KTtcblx0XHRmYXN0aWZ5LnJlZ2lzdGVyKHRoaXMub3BlbkFwaVNlcnZlclNlcnZpY2UuY3JlYXRlU2VydmVyKTtcblx0XHRmYXN0aWZ5LnJlZ2lzdGVyKHRoaXMuZmlsZVNlcnZlclNlcnZpY2UuY3JlYXRlU2VydmVyKTtcblx0XHRmYXN0aWZ5LnJlZ2lzdGVyKHRoaXMuYWN0aXZpdHlQdWJTZXJ2ZXJTZXJ2aWNlLmNyZWF0ZVNlcnZlcik7XG5cdFx0ZmFzdGlmeS5yZWdpc3Rlcih0aGlzLm5vZGVpbmZvU2VydmVyU2VydmljZS5jcmVhdGVTZXJ2ZXIpO1xuXHRcdGZhc3RpZnkucmVnaXN0ZXIodGhpcy53ZWxsS25vd25TZXJ2ZXJTZXJ2aWNlLmNyZWF0ZVNlcnZlcik7XG5cdFx0ZmFzdGlmeS5yZWdpc3Rlcih0aGlzLm9hdXRoMlByb3ZpZGVyU2VydmljZS5jcmVhdGVTZXJ2ZXIsIHsgcHJlZml4OiAnL29hdXRoJyB9KTtcblx0XHRmYXN0aWZ5LnJlZ2lzdGVyKHRoaXMub2F1dGgyUHJvdmlkZXJTZXJ2aWNlLmNyZWF0ZVRva2VuU2VydmVyLCB7IHByZWZpeDogJy9vYXV0aC90b2tlbicgfSk7XG5cdFx0ZmFzdGlmeS5yZWdpc3Rlcih0aGlzLmhlYWx0aFNlcnZlclNlcnZpY2UuY3JlYXRlU2VydmVyLCB7IHByZWZpeDogJy9oZWFsdGh6JyB9KTtcblxuXHRcdGZhc3RpZnkuZ2V0PHsgUGFyYW1zOiB7IHBhdGg6IHN0cmluZyB9OyBRdWVyeXN0cmluZzogeyBzdGF0aWM/OiBhbnk7IGJhZGdlPzogYW55OyB9OyB9PignL2Vtb2ppLzpwYXRoKC4qKScsIGFzeW5jIChyZXF1ZXN0LCByZXBseSkgPT4ge1xuXHRcdFx0Y29uc3QgcGF0aCA9IHJlcXVlc3QucGFyYW1zLnBhdGg7XG5cblx0XHRcdHJlcGx5LmhlYWRlcignQ2FjaGUtQ29udHJvbCcsICdwdWJsaWMsIG1heC1hZ2U9ODY0MDAnKTtcblxuXHRcdFx0aWYgKCFwYXRoLm1hdGNoKC9eW2EtekEtWjAtOVxcLV9AXFwuXSs/XFwud2VicCQvKSkge1xuXHRcdFx0XHRyZXBseS5jb2RlKDQwNCk7XG5cdFx0XHRcdHJldHVybjtcblx0XHRcdH1cblxuXHRcdFx0Y29uc3QgZW1vamlQYXRoID0gcGF0aC5yZXBsYWNlKC9cXC53ZWJwJC9pLCAnJyk7XG5cdFx0XHRjb25zdCBwYXRoQ2h1bmtzID0gZW1vamlQYXRoLnNwbGl0KCdAJyk7XG5cblx0XHRcdGlmIChwYXRoQ2h1bmtzLmxlbmd0aCA+IDIpIHtcblx0XHRcdFx0cmVwbHkuY29kZSg0MDApO1xuXHRcdFx0XHRyZXR1cm47XG5cdFx0XHR9XG5cblx0XHRcdGNvbnN0IG5hbWUgPSBwYXRoQ2h1bmtzLnNoaWZ0KCk7XG5cdFx0XHRjb25zdCBob3N0ID0gcGF0aENodW5rcy5wb3AoKTtcblxuXHRcdFx0Y29uc3QgZW1vamkgPSBhd2FpdCB0aGlzLmVtb2ppc1JlcG9zaXRvcnkuZmluZE9uZUJ5KHtcblx0XHRcdFx0Ly8gYEAuYCBpcyB0aGUgc3BlYyBvZiBSZWFjdGlvblNlcnZpY2UuZGVjb2RlUmVhY3Rpb25cblx0XHRcdFx0aG9zdDogKGhvc3QgPT09IHVuZGVmaW5lZCB8fCBob3N0ID09PSAnLicpID8gSXNOdWxsKCkgOiBob3N0LFxuXHRcdFx0XHRuYW1lOiBuYW1lLFxuXHRcdFx0fSk7XG5cblx0XHRcdHJlcGx5LmhlYWRlcignQ29udGVudC1TZWN1cml0eS1Qb2xpY3knLCAnZGVmYXVsdC1zcmMgXFwnbm9uZVxcJzsgc3R5bGUtc3JjIFxcJ3Vuc2FmZS1pbmxpbmVcXCcnKTtcblxuXHRcdFx0aWYgKGVtb2ppID09IG51bGwpIHtcblx0XHRcdFx0aWYgKCdmYWxsYmFjaycgaW4gcmVxdWVzdC5xdWVyeSkge1xuXHRcdFx0XHRcdHJldHVybiBhd2FpdCByZXBseS5yZWRpcmVjdCgnL3N0YXRpYy1hc3NldHMvZW1vamktdW5rbm93bi5wbmcnKTtcblx0XHRcdFx0fSBlbHNlIHtcblx0XHRcdFx0XHRyZXBseS5jb2RlKDQwNCk7XG5cdFx0XHRcdFx0cmV0dXJuO1xuXHRcdFx0XHR9XG5cdFx0XHR9XG5cblx0XHRcdGxldCB1cmw6IFVSTDtcblx0XHRcdGlmICgnYmFkZ2UnIGluIHJlcXVlc3QucXVlcnkpIHtcblx0XHRcdFx0dXJsID0gbmV3IFVSTChgJHt0aGlzLmNvbmZpZy5tZWRpYVByb3h5fS9lbW9qaS5wbmdgKTtcblx0XHRcdFx0Ly8gfHwgZW1vamkub3JpZ2luYWxVcmwg44GX44Gm44KL44Gu44Gv5b6M5pa55LqS5o+b5oCn44Gu44Gf44KB77yIcHVibGljVXJs44Gvc3RyaW5n44Gq44Gu44GnPz/jga/jgaDjgoHvvIlcblx0XHRcdFx0dXJsLnNlYXJjaFBhcmFtcy5zZXQoJ3VybCcsIGVtb2ppLnB1YmxpY1VybCB8fCBlbW9qaS5vcmlnaW5hbFVybCk7XG5cdFx0XHRcdHVybC5zZWFyY2hQYXJhbXMuc2V0KCdiYWRnZScsICcxJyk7XG5cdFx0XHR9IGVsc2Uge1xuXHRcdFx0XHR1cmwgPSBuZXcgVVJMKGAke3RoaXMuY29uZmlnLm1lZGlhUHJveHl9L2Vtb2ppLndlYnBgKTtcblx0XHRcdFx0Ly8gfHwgZW1vamkub3JpZ2luYWxVcmwg44GX44Gm44KL44Gu44Gv5b6M5pa55LqS5o+b5oCn44Gu44Gf44KB77yIcHVibGljVXJs44Gvc3RyaW5n44Gq44Gu44GnPz/jga/jgaDjgoHvvIlcblx0XHRcdFx0dXJsLnNlYXJjaFBhcmFtcy5zZXQoJ3VybCcsIGVtb2ppLnB1YmxpY1VybCB8fCBlbW9qaS5vcmlnaW5hbFVybCk7XG5cdFx0XHRcdHVybC5zZWFyY2hQYXJhbXMuc2V0KCdlbW9qaScsICcxJyk7XG5cdFx0XHRcdGlmICgnc3RhdGljJyBpbiByZXF1ZXN0LnF1ZXJ5KSB1cmwuc2VhcmNoUGFyYW1zLnNldCgnc3RhdGljJywgJzEnKTtcblx0XHRcdH1cblxuXHRcdFx0cmV0dXJuIGF3YWl0IHJlcGx5LnJlZGlyZWN0KFxuXHRcdFx0XHR1cmwudG9TdHJpbmcoKSxcblx0XHRcdFx0MzAxLFxuXHRcdFx0KTtcblx0XHR9KTtcblxuXHRcdGZhc3RpZnkuZ2V0PHsgUGFyYW1zOiB7IGFjY3Q6IHN0cmluZyB9IH0+KCcvYXZhdGFyL0A6YWNjdCcsIGFzeW5jIChyZXF1ZXN0LCByZXBseSkgPT4ge1xuXHRcdFx0Y29uc3QgeyB1c2VybmFtZSwgaG9zdCB9ID0gQWNjdC5wYXJzZShyZXF1ZXN0LnBhcmFtcy5hY2N0KTtcblx0XHRcdGNvbnN0IHVzZXIgPSBhd2FpdCB0aGlzLnVzZXJzUmVwb3NpdG9yeS5maW5kT25lKHtcblx0XHRcdFx0d2hlcmU6IHtcblx0XHRcdFx0XHR1c2VybmFtZUxvd2VyOiB1c2VybmFtZS50b0xvd2VyQ2FzZSgpLFxuXHRcdFx0XHRcdGhvc3Q6IChob3N0ID09IG51bGwpIHx8IChob3N0ID09PSB0aGlzLmNvbmZpZy5ob3N0KSA/IElzTnVsbCgpIDogaG9zdCxcblx0XHRcdFx0XHRpc1N1c3BlbmRlZDogZmFsc2UsXG5cdFx0XHRcdH0sXG5cdFx0XHR9KTtcblxuXHRcdFx0cmVwbHkuaGVhZGVyKCdDYWNoZS1Db250cm9sJywgJ3B1YmxpYywgbWF4LWFnZT04NjQwMCcpO1xuXG5cdFx0XHRpZiAodXNlcikge1xuXHRcdFx0XHRyZXBseS5yZWRpcmVjdCgodXNlci5hdmF0YXJJZCA9PSBudWxsID8gbnVsbCA6IHVzZXIuYXZhdGFyVXJsKSA/PyB0aGlzLnVzZXJFbnRpdHlTZXJ2aWNlLmdldElkZW50aWNvblVybCh1c2VyKSk7XG5cdFx0XHR9IGVsc2Uge1xuXHRcdFx0XHRyZXBseS5yZWRpcmVjdCgnL3N0YXRpYy1hc3NldHMvdXNlci11bmtub3duLnBuZycpO1xuXHRcdFx0fVxuXHRcdH0pO1xuXG5cdFx0ZmFzdGlmeS5nZXQ8eyBQYXJhbXM6IHsgeDogc3RyaW5nIH0gfT4oJy9pZGVudGljb24vOngnLCBhc3luYyAocmVxdWVzdCwgcmVwbHkpID0+IHtcblx0XHRcdHJlcGx5LmhlYWRlcignQ29udGVudC1UeXBlJywgJ2ltYWdlL3BuZycpO1xuXHRcdFx0cmVwbHkuaGVhZGVyKCdDYWNoZS1Db250cm9sJywgJ3B1YmxpYywgbWF4LWFnZT04NjQwMCcpO1xuXG5cdFx0XHRpZiAodGhpcy5tZXRhLmVuYWJsZUlkZW50aWNvbkdlbmVyYXRpb24pIHtcblx0XHRcdFx0cmV0dXJuIGF3YWl0IGdlbklkZW50aWNvbihyZXF1ZXN0LnBhcmFtcy54KTtcblx0XHRcdH0gZWxzZSB7XG5cdFx0XHRcdHJldHVybiByZXBseS5yZWRpcmVjdCgnL3N0YXRpYy1hc3NldHMvYXZhdGFyLnBuZycpO1xuXHRcdFx0fVxuXHRcdH0pO1xuXG5cdFx0ZmFzdGlmeS5yZWdpc3Rlcih0aGlzLmNsaWVudFNlcnZlclNlcnZpY2UuY3JlYXRlU2VydmVyKTtcblxuXHRcdHRoaXMuc3RyZWFtaW5nQXBpU2VydmVyU2VydmljZS5hdHRhY2goZmFzdGlmeS5zZXJ2ZXIpO1xuXG5cdFx0ZmFzdGlmeS5zZXJ2ZXIub24oJ2Vycm9yJywgZXJyID0+IHtcblx0XHRcdHN3aXRjaCAoKGVyciBhcyBhbnkpLmNvZGUpIHtcblx0XHRcdFx0Y2FzZSAnRUFDQ0VTJzpcblx0XHRcdFx0XHR0aGlzLmxvZ2dlci5lcnJvcihgWW91IGRvIG5vdCBoYXZlIHBlcm1pc3Npb24gdG8gbGlzdGVuIG9uIHBvcnQgJHt0aGlzLmNvbmZpZy5wb3J0fS5gKTtcblx0XHRcdFx0XHRicmVhaztcblx0XHRcdFx0Y2FzZSAnRUFERFJJTlVTRSc6XG5cdFx0XHRcdFx0dGhpcy5sb2dnZXIuZXJyb3IoYFBvcnQgJHt0aGlzLmNvbmZpZy5wb3J0fSBpcyBhbHJlYWR5IGluIHVzZSBieSBhbm90aGVyIHByb2Nlc3MuYCk7XG5cdFx0XHRcdFx0YnJlYWs7XG5cdFx0XHRcdGRlZmF1bHQ6XG5cdFx0XHRcdFx0dGhpcy5sb2dnZXIuZXJyb3IoZXJyKTtcblx0XHRcdFx0XHRicmVhaztcblx0XHRcdH1cblxuXHRcdFx0aWYgKGNsdXN0ZXIuaXNXb3JrZXIpIHtcblx0XHRcdFx0cHJvY2Vzcy5zZW5kISgnbGlzdGVuRmFpbGVkJyk7XG5cdFx0XHR9IGVsc2Uge1xuXHRcdFx0XHQvLyBkaXNhYmxlQ2x1c3RlcmluZ1xuXHRcdFx0XHRwcm9jZXNzLmV4aXQoMSk7XG5cdFx0XHR9XG5cdFx0fSk7XG5cblx0XHRpZiAodGhpcy5jb25maWcuc29ja2V0KSB7XG5cdFx0XHRpZiAoZnMuZXhpc3RzU3luYyh0aGlzLmNvbmZpZy5zb2NrZXQpKSB7XG5cdFx0XHRcdGZzLnVubGlua1N5bmModGhpcy5jb25maWcuc29ja2V0KTtcblx0XHRcdH1cblx0XHRcdGZhc3RpZnkubGlzdGVuKHsgcGF0aDogdGhpcy5jb25maWcuc29ja2V0IH0sIChlcnIsIGFkZHJlc3MpID0+IHtcblx0XHRcdFx0aWYgKHRoaXMuY29uZmlnLmNobW9kU29ja2V0KSB7XG5cdFx0XHRcdFx0ZnMuY2htb2RTeW5jKHRoaXMuY29uZmlnLnNvY2tldCEsIHRoaXMuY29uZmlnLmNobW9kU29ja2V0KTtcblx0XHRcdFx0fVxuXHRcdFx0fSk7XG5cdFx0fSBlbHNlIHtcblx0XHRcdGZhc3RpZnkubGlzdGVuKHsgcG9ydDogdGhpcy5jb25maWcucG9ydCwgaG9zdDogJzAuMC4wLjAnIH0pO1xuXHRcdH1cblxuXHRcdGF3YWl0IGZhc3RpZnkucmVhZHkoKTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgZGlzcG9zZSgpOiBQcm9taXNlPHZvaWQ+IHtcblx0XHRhd2FpdCB0aGlzLnN0cmVhbWluZ0FwaVNlcnZlclNlcnZpY2UuZGV0YWNoKCk7XG5cdFx0YXdhaXQgdGhpcy4jZmFzdGlmeS5jbG9zZSgpO1xuXHR9XG5cblx0LyoqXG5cdCAqIEdldCB0aGUgRmFzdGlmeSBpbnN0YW5jZSBmb3IgdGVzdGluZy5cblx0ICovXG5cdHB1YmxpYyBnZXQgZmFzdGlmeSgpOiBGYXN0aWZ5SW5zdGFuY2Uge1xuXHRcdHJldHVybiB0aGlzLiNmYXN0aWZ5O1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdGFzeW5jIG9uQXBwbGljYXRpb25TaHV0ZG93bihzaWduYWw6IHN0cmluZyk6IFByb21pc2U8dm9pZD4ge1xuXHRcdGF3YWl0IHRoaXMuZGlzcG9zZSgpO1xuXHR9XG59XG4iXSwibmFtZXMiOlsiY2x1c3RlciIsImZzIiwiZmlsZVVSTFRvUGF0aCIsIkluamVjdCIsIkluamVjdGFibGUiLCJGYXN0aWZ5IiwiZmFzdGlmeVN0YXRpYyIsImZhc3RpZnlSYXdCb2R5IiwiSXNOdWxsIiwiR2xvYmFsRXZlbnRTZXJ2aWNlIiwiREkiLCJBY2N0IiwiZ2VuSWRlbnRpY29uIiwiVXNlckVudGl0eVNlcnZpY2UiLCJMb2dnZXJTZXJ2aWNlIiwiYmluZFRoaXMiLCJBY3Rpdml0eVB1YlNlcnZlclNlcnZpY2UiLCJOb2RlaW5mb1NlcnZlclNlcnZpY2UiLCJBcGlTZXJ2ZXJTZXJ2aWNlIiwiU3RyZWFtaW5nQXBpU2VydmVyU2VydmljZSIsIldlbGxLbm93blNlcnZlclNlcnZpY2UiLCJGaWxlU2VydmVyU2VydmljZSIsIkhlYWx0aFNlcnZlclNlcnZpY2UiLCJDbGllbnRTZXJ2ZXJTZXJ2aWNlIiwiT3BlbkFwaVNlcnZlclNlcnZpY2UiLCJPQXV0aDJQcm92aWRlclNlcnZpY2UiLCJfZGlybmFtZSIsIlVSTCIsInVybCIsIlNlcnZlclNlcnZpY2UiLCJsb2dnZXIiLCJjb25maWciLCJtZXRhIiwidXNlcnNSZXBvc2l0b3J5IiwidXNlclByb2ZpbGVzUmVwb3NpdG9yeSIsImVtb2ppc1JlcG9zaXRvcnkiLCJ1c2VyRW50aXR5U2VydmljZSIsImFwaVNlcnZlclNlcnZpY2UiLCJvcGVuQXBpU2VydmVyU2VydmljZSIsInN0cmVhbWluZ0FwaVNlcnZlclNlcnZpY2UiLCJhY3Rpdml0eVB1YlNlcnZlclNlcnZpY2UiLCJ3ZWxsS25vd25TZXJ2ZXJTZXJ2aWNlIiwibm9kZWluZm9TZXJ2ZXJTZXJ2aWNlIiwiZmlsZVNlcnZlclNlcnZpY2UiLCJoZWFsdGhTZXJ2ZXJTZXJ2aWNlIiwiY2xpZW50U2VydmVyU2VydmljZSIsImdsb2JhbEV2ZW50U2VydmljZSIsImxvZ2dlclNlcnZpY2UiLCJvYXV0aDJQcm92aWRlclNlcnZpY2UiLCJnZXRMb2dnZXIiLCJsYXVuY2giLCJmYXN0aWZ5IiwidHJ1c3RQcm94eSIsInN0YXJ0c1dpdGgiLCJkaXNhYmxlSHN0cyIsImFkZEhvb2siLCJyZXF1ZXN0IiwicmVwbHkiLCJkb25lIiwiaGVhZGVyIiwicmVnaXN0ZXIiLCJnbG9iYWwiLCJlbmNvZGluZyIsInJ1bkZpcnN0Iiwicm9vdCIsInNlcnZlIiwiYWxsb3dFeHRlcm5hbEFwUmVkaXJlY3QiLCJtYXliZUFwTG9va3VwUmVnZXgiLCJfIiwibG9jYXRpb24iLCJnZXRIZWFkZXIiLCJzdGF0dXNDb2RlIiwidGVzdCIsImhlYWRlcnMiLCJhY2NlcHQiLCJlZmZlY3RpdmVMb2NhdGlvbiIsInByb2Nlc3MiLCJlbnYiLCJOT0RFX0VOViIsInJlcGxhY2UiLCJob3N0Iiwic3RhdHVzIiwicmVtb3ZlSGVhZGVyIiwiZW5jb2RlVVJJIiwiam9pbiIsImNyZWF0ZVNlcnZlciIsInByZWZpeCIsImNyZWF0ZVRva2VuU2VydmVyIiwiZ2V0IiwicGF0aCIsInBhcmFtcyIsIm1hdGNoIiwiY29kZSIsImVtb2ppUGF0aCIsInBhdGhDaHVua3MiLCJzcGxpdCIsImxlbmd0aCIsIm5hbWUiLCJzaGlmdCIsInBvcCIsImVtb2ppIiwiZmluZE9uZUJ5IiwidW5kZWZpbmVkIiwicXVlcnkiLCJyZWRpcmVjdCIsIm1lZGlhUHJveHkiLCJzZWFyY2hQYXJhbXMiLCJzZXQiLCJwdWJsaWNVcmwiLCJvcmlnaW5hbFVybCIsInRvU3RyaW5nIiwidXNlcm5hbWUiLCJwYXJzZSIsImFjY3QiLCJ1c2VyIiwiZmluZE9uZSIsIndoZXJlIiwidXNlcm5hbWVMb3dlciIsInRvTG93ZXJDYXNlIiwiaXNTdXNwZW5kZWQiLCJhdmF0YXJJZCIsImF2YXRhclVybCIsImdldElkZW50aWNvblVybCIsImVuYWJsZUlkZW50aWNvbkdlbmVyYXRpb24iLCJ4IiwiYXR0YWNoIiwic2VydmVyIiwib24iLCJlcnIiLCJlcnJvciIsInBvcnQiLCJpc1dvcmtlciIsInNlbmQiLCJleGl0Iiwic29ja2V0IiwiZXhpc3RzU3luYyIsInVubGlua1N5bmMiLCJsaXN0ZW4iLCJhZGRyZXNzIiwiY2htb2RTb2NrZXQiLCJjaG1vZFN5bmMiLCJyZWFkeSIsImRpc3Bvc2UiLCJkZXRhY2giLCJjbG9zZSIsIm9uQXBwbGljYXRpb25TaHV0ZG93biIsInNpZ25hbCJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxPQUFPQSxhQUFhLGVBQWU7QUFDbkMsWUFBWUMsUUFBUSxVQUFVO0FBQzlCLFNBQVNDLGFBQWEsUUFBUSxXQUFXO0FBQ3pDLFNBQVNDLE1BQU0sRUFBRUMsVUFBVSxRQUErQixpQkFBaUI7QUFDM0UsT0FBT0MsYUFBdUMsVUFBVTtBQUN4RCxPQUFPQyxtQkFBbUIsa0JBQWtCO0FBQzVDLE9BQU9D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