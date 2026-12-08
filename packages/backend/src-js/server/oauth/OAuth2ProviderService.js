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
 */ import dns from "node:dns/promises";
import { Inject, Injectable } from "@nestjs/common";
import * as htmlParser from "node-html-parser";
import httpLinkHeader from "http-link-header";
import ipaddr from "ipaddr.js";
import oauth2orize, { AuthorizationError } from "oauth2orize";
import oauth2Pkce from "oauth2orize-pkce";
import fastifyCors from "@fastify/cors";
import bodyParser from "body-parser";
import fastifyExpress from "@fastify/express";
import { verifyChallenge } from "pkce-challenge";
import { permissions as kinds } from "misskey-js";
import { secureRndstr } from "../../misc/secure-rndstr.js";
import { HttpRequestService } from "../../core/HttpRequestService.js";
import { DI } from "../../di-symbols.js";
import { bindThis } from "../../decorators.js";
import { IdService } from "../../core/IdService.js";
import { CacheService } from "../../core/CacheService.js";
import { MemoryKVCache } from "../../misc/cache.js";
import { LoggerService } from "../../core/LoggerService.js";
import { StatusError } from "../../misc/status-error.js";
import { HtmlTemplateService } from "../web/HtmlTemplateService.js";
import { OAuthPage } from "../web/views/oauth.js";
// TODO: Consider migrating to @node-oauth/oauth2-server once
// https://github.com/node-oauth/node-oauth2-server/issues/180 is figured out.
// Upstream the various validations and RFC9207 implementation in that case.
// Follows https://indieauth.spec.indieweb.org/#client-identifier
// This is also mostly similar to https://developers.google.com/identity/protocols/oauth2/web-server#uri-validation
// although Google has stricter rule.
function validateClientId(raw) {
    // "Clients are identified by a [URL]."
    const url = (()=>{
        try {
            return new URL(raw);
        } catch  {
            throw new AuthorizationError('client_id must be a valid URL', 'invalid_request');
        }
    })();
    // "Client identifier URLs MUST have either an https or http scheme"
    // But then again:
    // https://datatracker.ietf.org/doc/html/rfc6749.html#section-3.1.2.1
    // 'The redirection endpoint SHOULD require the use of TLS as described
    // in Section 1.6 when the requested response type is "code" or "token"'
    const allowedProtocols = process.env.NODE_ENV === 'test' ? [
        'http:',
        'https:'
    ] : [
        'https:'
    ];
    if (!allowedProtocols.includes(url.protocol)) {
        throw new AuthorizationError('client_id must be a valid HTTPS URL', 'invalid_request');
    }
    // "MUST contain a path component (new URL() implicitly adds one)"
    // "MUST NOT contain single-dot or double-dot path segments,"
    const segments = url.pathname.split('/');
    if (segments.includes('.') || segments.includes('..')) {
        throw new AuthorizationError('client_id must not contain dot path segments', 'invalid_request');
    }
    // ("MAY contain a query string component")
    // "MUST NOT contain a fragment component"
    if (url.hash) {
        throw new AuthorizationError('client_id must not contain a fragment component', 'invalid_request');
    }
    // "MUST NOT contain a username or password component"
    if (url.username || url.password) {
        throw new AuthorizationError('client_id must not contain a username or a password', 'invalid_request');
    }
    // ("MAY contain a port")
    // "host names MUST be domain names or a loopback interface and MUST NOT be
    // IPv4 or IPv6 addresses except for IPv4 127.0.0.1 or IPv6 [::1]."
    if (!url.hostname.match(/\.\w+$/) && ![
        'localhost',
        '127.0.0.1',
        '[::1]'
    ].includes(url.hostname)) {
        throw new AuthorizationError('client_id must have a domain name as a host name', 'invalid_request');
    }
    return url;
}
function parseMicroformats(doc, baseUrl, id) {
    let name = null;
    let logo = null;
    const hApp = doc.querySelector('.h-app');
    if (hApp == null) return {
        name,
        logo
    };
    const nameEl = hApp.querySelector('.p-name');
    if (nameEl != null) {
        const href = nameEl.attributes.href || nameEl.attributes.src;
        if (href != null && new URL(href, baseUrl).toString() === new URL(id).toString()) {
            name = nameEl.textContent.trim();
        }
    }
    const logoEl = hApp.querySelector('.u-logo');
    if (logoEl != null) {
        const href = logoEl.attributes.href || logoEl.attributes.src;
        if (href != null) {
            logo = new URL(href, baseUrl).toString();
        }
    }
    return {
        name,
        logo
    };
}
async function discoverClientInformation(logger, httpRequestService, id) {
    try {
        const res = await httpRequestService.send(id);
        const redirectUris = [];
        let name = id;
        let logo = null;
        // https://indieauth.spec.indieweb.org/#redirect-url
        // "The client SHOULD publish one or more <link> tags or Link HTTP headers with a rel attribute
        // of redirect_uri at the client_id URL.
        // Authorization endpoints verifying that a redirect_uri is allowed for use by a client MUST
        // look for an exact match of the given redirect_uri in the request against the list of
        // redirect_uris discovered after resolving any relative URLs."
        const linkHeader = res.headers.get('link');
        if (linkHeader) {
            redirectUris.push(...httpLinkHeader.parse(linkHeader).get('rel', 'redirect_uri').map((r)=>r.uri));
        }
        const contentType = res.headers.get('content-type');
        const mediaType = contentType ? contentType.split(';')[0].trim() : null;
        if (mediaType === 'application/json') {
            // Client discovery via JSON document (11 July 2024 spec)
            // https://indieauth.spec.indieweb.org/#client-metadata
            // "Clients SHOULD have a JSON [RFC7159] document at their client_id URL containing
            // client metadata defined in [RFC7591], the minimum properties for an IndieAuth
            // client defined below."
            const json = await res.json();
            // https://indieauth.spec.indieweb.org/#client-metadata-li-1
            // "The authorization server MUST verify that the client_id in the document matches the
            // client_id of the URL where the document was retrieved."
            if (json.client_id !== id) {
                throw new AuthorizationError('client_id in the document does not match the client_id URL', 'invalid_request');
            }
            // https://indieauth.spec.indieweb.org/#client-metadata-li-1
            // "The client_uri MUST be a prefix of the client_id."
            if (!json.client_uri || !id.startsWith(json.client_uri)) {
                throw new AuthorizationError('client_uri is not a prefix of client_id', 'invalid_request');
            }
            if (typeof json.client_name === 'string') {
                name = json.client_name;
            }
            if (typeof json.logo_uri === 'string') {
                // Since uri can be relative, resolve it against the document URL
                logo = new URL(json.logo_uri, res.url).toString();
            }
            if (Array.isArray(json.redirect_uris)) {
                redirectUris.push(...json.redirect_uris.filter((uri)=>typeof uri === 'string'));
            }
        } else {
            // Client discovery via HTML microformats (12 February 2022 spec)
            // https://indieauth.spec.indieweb.org/20220212/#client-information-discovery
            // "Authorization servers SHOULD support parsing the [h-app] Microformat from the client_id,
            // and if there is an [h-app] with a url property matching the client_id URL,
            // then it should use the name and icon and display them on the authorization prompt."
            const text = await res.text();
            const doc = htmlParser.parse(`<div>${text}</div>`);
            redirectUris.push(...[
                ...doc.querySelectorAll('link[rel=redirect_uri][href]')
            ].map((el)=>el.attributes.href));
            if (text) {
                const microformats = parseMicroformats(doc, res.url, id);
                if (typeof microformats.name === 'string') {
                    name = microformats.name;
                }
                if (typeof microformats.logo === 'string') {
                    logo = microformats.logo;
                }
            }
        }
        return {
            id,
            redirectUris: redirectUris.map((uri)=>new URL(uri, res.url).toString()),
            name: typeof name === 'string' ? name : id,
            logo
        };
    } catch (err) {
        console.error(err);
        logger.error('Error while fetching client information', {
            err
        });
        if (err instanceof StatusError) {
            throw new AuthorizationError('Failed to fetch client information', 'invalid_request');
        } else if (err instanceof AuthorizationError) {
            throw err;
        } else {
            throw new AuthorizationError('Failed to parse client information', 'server_error');
        }
    }
}
function getQueryMode(issuerUrl) {
    return {
        query: (txn, res, params)=>{
            // https://datatracker.ietf.org/doc/html/rfc9207#name-response-parameter-iss
            // "In authorization responses to the client, including error responses,
            // an authorization server supporting this specification MUST indicate its
            // identity by including the iss parameter in the response."
            params.iss = issuerUrl;
            const parsed = new URL(txn.redirectURI);
            for (const [key, value] of Object.entries(params)){
                parsed.searchParams.append(key, value);
            }
            return res.redirect(parsed.toString());
        }
    };
}
/**
 * Maps the transaction ID and the oauth/authorize parameters.
 *
 * Flow:
 * 1. oauth/authorize endpoint will call store() to store the parameters
 *    and puts the generated transaction ID to the dialog page
 * 2. oauth/decision will call load() to retrieve the parameters and then remove()
 */ class OAuth2Store {
    #cache = new MemoryKVCache(1000 * 60 * 5);
    load(req, cb) {
        const { transaction_id } = req.body;
        if (!transaction_id) {
            cb(new AuthorizationError('Missing transaction ID', 'invalid_request'));
            return;
        }
        const loaded = this.#cache.get(transaction_id);
        if (!loaded) {
            cb(new AuthorizationError('Invalid or expired transaction ID', 'access_denied'));
            return;
        }
        cb(null, loaded);
    }
    store(req, oauth2, cb) {
        const transactionId = secureRndstr(128);
        this.#cache.set(transactionId, oauth2);
        cb(null, transactionId);
    }
    remove(req, tid, cb) {
        this.#cache.delete(tid);
        cb();
    }
}
export class OAuth2ProviderService {
    config;
    httpRequestService;
    usersRepository;
    cacheService;
    htmlTemplateService;
    #server = oauth2orize.createServer({
        store: new OAuth2Store()
    });
    #logger;
    constructor(config, httpRequestService, accessTokensRepository, idService, usersRepository, cacheService, loggerService, htmlTemplateService){
        this.config = config;
        this.httpRequestService = httpRequestService;
        this.usersRepository = usersRepository;
        this.cacheService = cacheService;
        this.htmlTemplateService = htmlTemplateService;
        this.#logger = loggerService.getLogger('oauth');
        const grantCodeCache = new MemoryKVCache(1000 * 60 * 5); // expires after 5m
        // https://datatracker.ietf.org/doc/html/draft-ietf-oauth-security-topics
        // "Authorization servers MUST support PKCE [RFC7636]."
        this.#server.grant(oauth2Pkce.extensions());
        this.#server.grant(oauth2orize.grant.code({
            modes: getQueryMode(config.url)
        }, (client, redirectUri, token, ares, areq, locals, done)=>{
            (async ()=>{
                this.#logger.info(`Checking the user before sending authorization code to ${client.id}`);
                if (!token) {
                    throw new AuthorizationError('No user', 'invalid_request');
                }
                const user = await this.cacheService.localUserByNativeTokenCache.fetch(token, ()=>this.usersRepository.findOneBy({
                        token
                    }));
                if (!user) {
                    throw new AuthorizationError('No such user', 'invalid_request');
                }
                this.#logger.info(`Sending authorization code on behalf of user ${user.id} to ${client.id} through ${redirectUri}, with scope: [${areq.scope}]`);
                const code = secureRndstr(128);
                grantCodeCache.set(code, {
                    clientId: client.id,
                    userId: user.id,
                    redirectUri,
                    codeChallenge: areq.codeChallenge,
                    scopes: areq.scope
                });
                return [
                    code
                ];
            })().then((args)=>done(null, ...args), (err)=>done(err));
        }));
        this.#server.exchange(oauth2orize.exchange.authorizationCode((client, code, redirectUri, body, authInfo, done)=>{
            (async ()=>{
                this.#logger.info('Checking the received authorization code for the exchange');
                const granted = grantCodeCache.get(code);
                if (!granted) {
                    return;
                }
                // https://datatracker.ietf.org/doc/html/rfc6749.html#section-4.1.2
                // "If an authorization code is used more than once, the authorization server
                // MUST deny the request and SHOULD revoke (when possible) all tokens
                // previously issued based on that authorization code."
                if (granted.used) {
                    this.#logger.info(`Detected multiple code use from ${granted.clientId} for user ${granted.userId}. Revoking the code.`);
                    grantCodeCache.delete(code);
                    granted.revoked = true;
                    if (granted.grantedToken) {
                        await accessTokensRepository.delete({
                            token: granted.grantedToken
                        });
                    }
                    return;
                }
                granted.used = true;
                // https://datatracker.ietf.org/doc/html/rfc6749.html#section-4.1.3
                if (body.client_id !== granted.clientId) return;
                if (redirectUri !== granted.redirectUri) return;
                // https://datatracker.ietf.org/doc/html/rfc7636.html#section-4.6
                if (!body.code_verifier) return;
                if (!await verifyChallenge(body.code_verifier, granted.codeChallenge)) return;
                const accessToken = secureRndstr(128);
                const now = new Date();
                // NOTE: we don't have a setup for automatic token expiration
                await accessTokensRepository.insert({
                    id: idService.gen(now.getTime()),
                    lastUsedAt: now,
                    userId: granted.userId,
                    token: accessToken,
                    hash: accessToken,
                    name: granted.clientId,
                    permission: granted.scopes
                });
                if (granted.revoked) {
                    this.#logger.info('Canceling the token as the authorization code was revoked in parallel during the process.');
                    await accessTokensRepository.delete({
                        token: accessToken
                    });
                    return;
                }
                granted.grantedToken = accessToken;
                this.#logger.info(`Generated access token for ${granted.clientId} for user ${granted.userId}, with scope: [${granted.scopes}]`);
                return [
                    accessToken,
                    undefined,
                    {
                        scope: granted.scopes.join(' ')
                    }
                ];
            })().then((args)=>done(null, ...args ?? []), (err)=>done(err));
        }));
    }
    // https://datatracker.ietf.org/doc/html/rfc8414.html
    // https://indieauth.spec.indieweb.org/#indieauth-server-metadata
    generateRFC8414() {
        return {
            issuer: this.config.url,
            authorization_endpoint: new URL('/oauth/authorize', this.config.url),
            token_endpoint: new URL('/oauth/token', this.config.url),
            scopes_supported: kinds,
            response_types_supported: [
                'code'
            ],
            grant_types_supported: [
                'authorization_code'
            ],
            service_documentation: 'https://misskey-hub.net',
            code_challenge_methods_supported: [
                'S256'
            ],
            authorization_response_iss_parameter_supported: true
        };
    }
    async createServer(fastify) {
        fastify.get('/authorize', async (request, reply)=>{
            const oauth2 = request.raw.oauth2;
            if (!oauth2) {
                throw new Error('Unexpected lack of authorization information');
            }
            this.#logger.info(`Rendering authorization page for "${oauth2.client.name}"`);
            reply.header('Cache-Control', 'no-store');
            return await HtmlTemplateService.replyHtml(reply, OAuthPage({
                ...await this.htmlTemplateService.getCommonData(),
                transactionId: oauth2.transactionID,
                clientName: oauth2.client.name,
                clientLogo: oauth2.client.logo ?? undefined,
                scope: oauth2.req.scope
            }));
        });
        fastify.post('/decision', async ()=>{});
        await fastify.register(fastifyExpress);
        fastify.use('/authorize', this.#server.authorize((areq, done)=>{
            (async ()=>{
                // This should return client/redirectURI AND the error, or
                // the handler can't send error to the redirection URI
                const { codeChallenge, codeChallengeMethod, clientID, redirectURI, scope } = areq;
                this.#logger.info(`Validating authorization parameters, with client_id: ${clientID}, redirect_uri: ${redirectURI}, scope: ${scope}`);
                const clientUrl = validateClientId(clientID);
                // https://indieauth.spec.indieweb.org/#client-information-discovery
                // "the server may want to resolve the domain name first and avoid fetching the document
                // if the IP address is within the loopback range defined by [RFC5735]
                // or any other implementation-specific internal IP address."
                if (process.env.NODE_ENV !== 'test' || process.env.MISSKEY_TEST_CHECK_IP_RANGE === '1') {
                    const lookup = await dns.lookup(clientUrl.hostname);
                    if (ipaddr.parse(lookup.address).range() !== 'unicast') {
                        throw new AuthorizationError('client_id resolves to disallowed IP range.', 'invalid_request');
                    }
                }
                // Find client information from the remote.
                const clientInfo = await discoverClientInformation(this.#logger, this.httpRequestService, clientUrl.href);
                // Require the redirect URI to be included in an explicit list, per
                // https://datatracker.ietf.org/doc/html/draft-ietf-oauth-security-topics#section-4.1.3
                if (!clientInfo.redirectUris.includes(redirectURI)) {
                    throw new AuthorizationError('Invalid redirect_uri', 'invalid_request');
                }
                try {
                    const scopes = [
                        ...new Set(scope)
                    ].filter((s)=>kinds.includes(s));
                    if (!scopes.length) {
                        throw new AuthorizationError('`scope` parameter has no known scope', 'invalid_scope');
                    }
                    areq.scope = scopes;
                    // Require PKCE parameters.
                    // Recommended by https://indieauth.spec.indieweb.org/#authorization-request, but also prevents downgrade attack:
                    // https://datatracker.ietf.org/doc/html/draft-ietf-oauth-security-topics#name-pkce-downgrade-attack
                    if (typeof codeChallenge !== 'string') {
                        throw new AuthorizationError('`code_challenge` parameter is required', 'invalid_request');
                    }
                    if (codeChallengeMethod !== 'S256') {
                        throw new AuthorizationError('`code_challenge_method` parameter must be set as S256', 'invalid_request');
                    }
                } catch (err) {
                    return [
                        err,
                        clientInfo,
                        redirectURI
                    ];
                }
                return [
                    null,
                    clientInfo,
                    redirectURI
                ];
            })().then((args)=>done(...args), (err)=>done(err));
        }));
        fastify.use('/authorize', this.#server.errorHandler({
            mode: 'indirect',
            modes: getQueryMode(this.config.url)
        }));
        fastify.use('/authorize', this.#server.errorHandler());
        fastify.use('/decision', bodyParser.urlencoded({
            extended: false
        }));
        fastify.use('/decision', this.#server.decision((req, done)=>{
            const { body } = req;
            this.#logger.info(`Received the decision. Cancel: ${!!body.cancel}`);
            req.user = body.login_token;
            done(null, undefined);
        }));
        fastify.use('/decision', this.#server.errorHandler());
        // Return 404 for any unknown paths under /oauth so that clients can know
        // whether a certain endpoint is supported or not.
        fastify.all('/*', async (_request, reply)=>{
            reply.code(404);
            reply.send({
                error: {
                    message: 'Unknown OAuth endpoint.',
                    code: 'UNKNOWN_OAUTH_ENDPOINT',
                    id: 'aa49e620-26cb-4e28-aad6-8cbcb58db147',
                    kind: 'client'
                }
            });
        });
    }
    async createTokenServer(fastify) {
        fastify.register(fastifyCors);
        fastify.post('', async ()=>{});
        await fastify.register(fastifyExpress);
        // Clients may use JSON or urlencoded
        fastify.use('', bodyParser.urlencoded({
            extended: false
        }));
        fastify.use('', bodyParser.json({
            strict: true
        }));
        fastify.use('', this.#server.token());
        fastify.use('', this.#server.errorHandler());
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof FastifyInstance === "undefined" ? Object : FastifyInstance
    ]),
    _ts_metadata("design:returntype", Promise)
], OAuth2ProviderService.prototype, "createServer", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof FastifyInstance === "undefined" ? Object : FastifyInstance
    ]),
    _ts_metadata("design:returntype", Promise)
], OAuth2ProviderService.prototype, "createTokenServer", null);
OAuth2ProviderService = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.config)),
    _ts_param(2, Inject(DI.accessTokensRepository)),
    _ts_param(4, Inject(DI.usersRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof Config === "undefined" ? Object : Config,
        typeof HttpRequestService === "undefined" ? Object : HttpRequestService,
        typeof AccessTokensRepository === "undefined" ? Object : AccessTokensRepository,
        typeof IdService === "undefined" ? Object : IdService,
        typeof UsersRepository === "undefined" ? Object : UsersRepository,
        typeof CacheService === "undefined" ? Object : CacheService,
        typeof LoggerService === "undefined" ? Object : LoggerService,
        typeof HtmlTemplateService === "undefined" ? Object : HtmlTemplateService
    ])
], OAuth2ProviderService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uL3NyYy9zZXJ2ZXIvb2F1dGgvT0F1dGgyUHJvdmlkZXJTZXJ2aWNlLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgZG5zIGZyb20gJ25vZGU6ZG5zL3Byb21pc2VzJztcbmltcG9ydCB7IGZpbGVVUkxUb1BhdGggfSBmcm9tICdub2RlOnVybCc7XG5pbXBvcnQgeyBJbmplY3QsIEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgKiBhcyBodG1sUGFyc2VyIGZyb20gJ25vZGUtaHRtbC1wYXJzZXInO1xuaW1wb3J0IGh0dHBMaW5rSGVhZGVyIGZyb20gJ2h0dHAtbGluay1oZWFkZXInO1xuaW1wb3J0IGlwYWRkciBmcm9tICdpcGFkZHIuanMnO1xuaW1wb3J0IG9hdXRoMm9yaXplLCB7IHR5cGUgT0F1dGgyLCBBdXRob3JpemF0aW9uRXJyb3IsIFZhbGlkYXRlRnVuY3Rpb25Bcml0eTIsIE9BdXRoMlJlcSwgTWlkZGxld2FyZVJlcXVlc3QgfSBmcm9tICdvYXV0aDJvcml6ZSc7XG5pbXBvcnQgb2F1dGgyUGtjZSBmcm9tICdvYXV0aDJvcml6ZS1wa2NlJztcbmltcG9ydCBmYXN0aWZ5Q29ycyBmcm9tICdAZmFzdGlmeS9jb3JzJztcbmltcG9ydCBib2R5UGFyc2VyIGZyb20gJ2JvZHktcGFyc2VyJztcbmltcG9ydCBmYXN0aWZ5RXhwcmVzcyBmcm9tICdAZmFzdGlmeS9leHByZXNzJztcbmltcG9ydCB7IHZlcmlmeUNoYWxsZW5nZSB9IGZyb20gJ3BrY2UtY2hhbGxlbmdlJztcbmltcG9ydCB7IHBlcm1pc3Npb25zIGFzIGtpbmRzIH0gZnJvbSAnbWlzc2tleS1qcyc7XG5pbXBvcnQgeyBzZWN1cmVSbmRzdHIgfSBmcm9tICdAL21pc2Mvc2VjdXJlLXJuZHN0ci5qcyc7XG5pbXBvcnQgeyBIdHRwUmVxdWVzdFNlcnZpY2UgfSBmcm9tICdAL2NvcmUvSHR0cFJlcXVlc3RTZXJ2aWNlLmpzJztcbmltcG9ydCB0eXBlIHsgQ29uZmlnIH0gZnJvbSAnQC9jb25maWcuanMnO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuaW1wb3J0IHsgYmluZFRoaXMgfSBmcm9tICdAL2RlY29yYXRvcnMuanMnO1xuaW1wb3J0IHR5cGUgeyBBY2Nlc3NUb2tlbnNSZXBvc2l0b3J5LCBVc2Vyc1JlcG9zaXRvcnkgfSBmcm9tICdAL21vZGVscy9fLmpzJztcbmltcG9ydCB7IElkU2VydmljZSB9IGZyb20gJ0AvY29yZS9JZFNlcnZpY2UuanMnO1xuaW1wb3J0IHsgQ2FjaGVTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL0NhY2hlU2VydmljZS5qcyc7XG5pbXBvcnQgdHlwZSB7IE1pTG9jYWxVc2VyIH0gZnJvbSAnQC9tb2RlbHMvVXNlci5qcyc7XG5pbXBvcnQgeyBNZW1vcnlLVkNhY2hlIH0gZnJvbSAnQC9taXNjL2NhY2hlLmpzJztcbmltcG9ydCB7IExvZ2dlclNlcnZpY2UgfSBmcm9tICdAL2NvcmUvTG9nZ2VyU2VydmljZS5qcyc7XG5pbXBvcnQgTG9nZ2VyIGZyb20gJ0AvbG9nZ2VyLmpzJztcbmltcG9ydCB7IFN0YXR1c0Vycm9yIH0gZnJvbSAnQC9taXNjL3N0YXR1cy1lcnJvci5qcyc7XG5pbXBvcnQgeyBIdG1sVGVtcGxhdGVTZXJ2aWNlIH0gZnJvbSAnQC9zZXJ2ZXIvd2ViL0h0bWxUZW1wbGF0ZVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgT0F1dGhQYWdlIH0gZnJvbSAnQC9zZXJ2ZXIvd2ViL3ZpZXdzL29hdXRoLmpzJztcbmltcG9ydCB0eXBlIHsgU2VydmVyUmVzcG9uc2UgfSBmcm9tICdub2RlOmh0dHAnO1xuaW1wb3J0IHR5cGUgeyBGYXN0aWZ5SW5zdGFuY2UgfSBmcm9tICdmYXN0aWZ5JztcblxuLy8gVE9ETzogQ29uc2lkZXIgbWlncmF0aW5nIHRvIEBub2RlLW9hdXRoL29hdXRoMi1zZXJ2ZXIgb25jZVxuLy8gaHR0cHM6Ly9naXRodWIuY29tL25vZGUtb2F1dGgvbm9kZS1vYXV0aDItc2VydmVyL2lzc3Vlcy8xODAgaXMgZmlndXJlZCBvdXQuXG4vLyBVcHN0cmVhbSB0aGUgdmFyaW91cyB2YWxpZGF0aW9ucyBhbmQgUkZDOTIwNyBpbXBsZW1lbnRhdGlvbiBpbiB0aGF0IGNhc2UuXG5cbi8vIEZvbGxvd3MgaHR0cHM6Ly9pbmRpZWF1dGguc3BlYy5pbmRpZXdlYi5vcmcvI2NsaWVudC1pZGVudGlmaWVyXG4vLyBUaGlzIGlzIGFsc28gbW9zdGx5IHNpbWlsYXIgdG8gaHR0cHM6Ly9kZXZlbG9wZXJzLmdvb2dsZS5jb20vaWRlbnRpdHkvcHJvdG9jb2xzL29hdXRoMi93ZWItc2VydmVyI3VyaS12YWxpZGF0aW9uXG4vLyBhbHRob3VnaCBHb29nbGUgaGFzIHN0cmljdGVyIHJ1bGUuXG5mdW5jdGlvbiB2YWxpZGF0ZUNsaWVudElkKHJhdzogc3RyaW5nKTogVVJMIHtcblx0Ly8gXCJDbGllbnRzIGFyZSBpZGVudGlmaWVkIGJ5IGEgW1VSTF0uXCJcblx0Y29uc3QgdXJsID0gKCgpOiBVUkwgPT4ge1xuXHRcdHRyeSB7XG5cdFx0XHRyZXR1cm4gbmV3IFVSTChyYXcpO1xuXHRcdH0gY2F0Y2ggeyB0aHJvdyBuZXcgQXV0aG9yaXphdGlvbkVycm9yKCdjbGllbnRfaWQgbXVzdCBiZSBhIHZhbGlkIFVSTCcsICdpbnZhbGlkX3JlcXVlc3QnKTsgfVxuXHR9KSgpO1xuXG5cdC8vIFwiQ2xpZW50IGlkZW50aWZpZXIgVVJMcyBNVVNUIGhhdmUgZWl0aGVyIGFuIGh0dHBzIG9yIGh0dHAgc2NoZW1lXCJcblx0Ly8gQnV0IHRoZW4gYWdhaW46XG5cdC8vIGh0dHBzOi8vZGF0YXRyYWNrZXIuaWV0Zi5vcmcvZG9jL2h0bWwvcmZjNjc0OS5odG1sI3NlY3Rpb24tMy4xLjIuMVxuXHQvLyAnVGhlIHJlZGlyZWN0aW9uIGVuZHBvaW50IFNIT1VMRCByZXF1aXJlIHRoZSB1c2Ugb2YgVExTIGFzIGRlc2NyaWJlZFxuXHQvLyBpbiBTZWN0aW9uIDEuNiB3aGVuIHRoZSByZXF1ZXN0ZWQgcmVzcG9uc2UgdHlwZSBpcyBcImNvZGVcIiBvciBcInRva2VuXCInXG5cdGNvbnN0IGFsbG93ZWRQcm90b2NvbHMgPSBwcm9jZXNzLmVudi5OT0RFX0VOViA9PT0gJ3Rlc3QnID8gWydodHRwOicsICdodHRwczonXSA6IFsnaHR0cHM6J107XG5cdGlmICghYWxsb3dlZFByb3RvY29scy5pbmNsdWRlcyh1cmwucHJvdG9jb2wpKSB7XG5cdFx0dGhyb3cgbmV3IEF1dGhvcml6YXRpb25FcnJvcignY2xpZW50X2lkIG11c3QgYmUgYSB2YWxpZCBIVFRQUyBVUkwnLCAnaW52YWxpZF9yZXF1ZXN0Jyk7XG5cdH1cblxuXHQvLyBcIk1VU1QgY29udGFpbiBhIHBhdGggY29tcG9uZW50IChuZXcgVVJMKCkgaW1wbGljaXRseSBhZGRzIG9uZSlcIlxuXG5cdC8vIFwiTVVTVCBOT1QgY29udGFpbiBzaW5nbGUtZG90IG9yIGRvdWJsZS1kb3QgcGF0aCBzZWdtZW50cyxcIlxuXHRjb25zdCBzZWdtZW50cyA9IHVybC5wYXRobmFtZS5zcGxpdCgnLycpO1xuXHRpZiAoc2VnbWVudHMuaW5jbHVkZXMoJy4nKSB8fCBzZWdtZW50cy5pbmNsdWRlcygnLi4nKSkge1xuXHRcdHRocm93IG5ldyBBdXRob3JpemF0aW9uRXJyb3IoJ2NsaWVudF9pZCBtdXN0IG5vdCBjb250YWluIGRvdCBwYXRoIHNlZ21lbnRzJywgJ2ludmFsaWRfcmVxdWVzdCcpO1xuXHR9XG5cblx0Ly8gKFwiTUFZIGNvbnRhaW4gYSBxdWVyeSBzdHJpbmcgY29tcG9uZW50XCIpXG5cblx0Ly8gXCJNVVNUIE5PVCBjb250YWluIGEgZnJhZ21lbnQgY29tcG9uZW50XCJcblx0aWYgKHVybC5oYXNoKSB7XG5cdFx0dGhyb3cgbmV3IEF1dGhvcml6YXRpb25FcnJvcignY2xpZW50X2lkIG11c3Qgbm90IGNvbnRhaW4gYSBmcmFnbWVudCBjb21wb25lbnQnLCAnaW52YWxpZF9yZXF1ZXN0Jyk7XG5cdH1cblxuXHQvLyBcIk1VU1QgTk9UIGNvbnRhaW4gYSB1c2VybmFtZSBvciBwYXNzd29yZCBjb21wb25lbnRcIlxuXHRpZiAodXJsLnVzZXJuYW1lIHx8IHVybC5wYXNzd29yZCkge1xuXHRcdHRocm93IG5ldyBBdXRob3JpemF0aW9uRXJyb3IoJ2NsaWVudF9pZCBtdXN0IG5vdCBjb250YWluIGEgdXNlcm5hbWUgb3IgYSBwYXNzd29yZCcsICdpbnZhbGlkX3JlcXVlc3QnKTtcblx0fVxuXG5cdC8vIChcIk1BWSBjb250YWluIGEgcG9ydFwiKVxuXG5cdC8vIFwiaG9zdCBuYW1lcyBNVVNUIGJlIGRvbWFpbiBuYW1lcyBvciBhIGxvb3BiYWNrIGludGVyZmFjZSBhbmQgTVVTVCBOT1QgYmVcblx0Ly8gSVB2NCBvciBJUHY2IGFkZHJlc3NlcyBleGNlcHQgZm9yIElQdjQgMTI3LjAuMC4xIG9yIElQdjYgWzo6MV0uXCJcblx0aWYgKCF1cmwuaG9zdG5hbWUubWF0Y2goL1xcLlxcdyskLykgJiYgIVsnbG9jYWxob3N0JywgJzEyNy4wLjAuMScsICdbOjoxXSddLmluY2x1ZGVzKHVybC5ob3N0bmFtZSkpIHtcblx0XHR0aHJvdyBuZXcgQXV0aG9yaXphdGlvbkVycm9yKCdjbGllbnRfaWQgbXVzdCBoYXZlIGEgZG9tYWluIG5hbWUgYXMgYSBob3N0IG5hbWUnLCAnaW52YWxpZF9yZXF1ZXN0Jyk7XG5cdH1cblxuXHRyZXR1cm4gdXJsO1xufVxuXG5pbnRlcmZhY2UgQ2xpZW50SW5mb3JtYXRpb24ge1xuXHRpZDogc3RyaW5nO1xuXHRyZWRpcmVjdFVyaXM6IHN0cmluZ1tdO1xuXHRuYW1lOiBzdHJpbmc7XG5cdGxvZ286IHN0cmluZyB8IG51bGw7XG59XG5cbmZ1bmN0aW9uIHBhcnNlTWljcm9mb3JtYXRzKGRvYzogaHRtbFBhcnNlci5IVE1MRWxlbWVudCwgYmFzZVVybDogc3RyaW5nLCBpZDogc3RyaW5nKTogeyBuYW1lOiBzdHJpbmcgfCBudWxsOyBsb2dvOiBzdHJpbmcgfCBudWxsOyB9IHtcblx0bGV0IG5hbWU6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuXHRsZXQgbG9nbzogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG5cblx0Y29uc3QgaEFwcCA9IGRvYy5xdWVyeVNlbGVjdG9yKCcuaC1hcHAnKTtcblx0aWYgKGhBcHAgPT0gbnVsbCkgcmV0dXJuIHsgbmFtZSwgbG9nbyB9O1xuXG5cdGNvbnN0IG5hbWVFbCA9IGhBcHAucXVlcnlTZWxlY3RvcignLnAtbmFtZScpO1xuXHRpZiAobmFtZUVsICE9IG51bGwpIHtcblx0XHRjb25zdCBocmVmID0gbmFtZUVsLmF0dHJpYnV0ZXMuaHJlZiB8fCBuYW1lRWwuYXR0cmlidXRlcy5zcmM7XG5cdFx0aWYgKGhyZWYgIT0gbnVsbCAmJiBuZXcgVVJMKGhyZWYsIGJhc2VVcmwpLnRvU3RyaW5nKCkgPT09IG5ldyBVUkwoaWQpLnRvU3RyaW5nKCkpIHtcblx0XHRcdG5hbWUgPSBuYW1lRWwudGV4dENvbnRlbnQudHJpbSgpO1xuXHRcdH1cblx0fVxuXG5cdGNvbnN0IGxvZ29FbCA9IGhBcHAucXVlcnlTZWxlY3RvcignLnUtbG9nbycpO1xuXHRpZiAobG9nb0VsICE9IG51bGwpIHtcblx0XHRjb25zdCBocmVmID0gbG9nb0VsLmF0dHJpYnV0ZXMuaHJlZiB8fCBsb2dvRWwuYXR0cmlidXRlcy5zcmM7XG5cdFx0aWYgKGhyZWYgIT0gbnVsbCkge1xuXHRcdFx0bG9nbyA9IG5ldyBVUkwoaHJlZiwgYmFzZVVybCkudG9TdHJpbmcoKTtcblx0XHR9XG5cdH1cblxuXHRyZXR1cm4geyBuYW1lLCBsb2dvIH07XG59XG5cbmFzeW5jIGZ1bmN0aW9uIGRpc2NvdmVyQ2xpZW50SW5mb3JtYXRpb24obG9nZ2VyOiBMb2dnZXIsIGh0dHBSZXF1ZXN0U2VydmljZTogSHR0cFJlcXVlc3RTZXJ2aWNlLCBpZDogc3RyaW5nKTogUHJvbWlzZTxDbGllbnRJbmZvcm1hdGlvbj4ge1xuXHR0cnkge1xuXHRcdGNvbnN0IHJlcyA9IGF3YWl0IGh0dHBSZXF1ZXN0U2VydmljZS5zZW5kKGlkKTtcblxuXHRcdGNvbnN0IHJlZGlyZWN0VXJpczogc3RyaW5nW10gPSBbXTtcblx0XHRsZXQgbmFtZSA9IGlkO1xuXHRcdGxldCBsb2dvOiBzdHJpbmcgfCBudWxsID0gbnVsbDtcblxuXHRcdC8vIGh0dHBzOi8vaW5kaWVhdXRoLnNwZWMuaW5kaWV3ZWIub3JnLyNyZWRpcmVjdC11cmxcblx0XHQvLyBcIlRoZSBjbGllbnQgU0hPVUxEIHB1Ymxpc2ggb25lIG9yIG1vcmUgPGxpbms+IHRhZ3Mgb3IgTGluayBIVFRQIGhlYWRlcnMgd2l0aCBhIHJlbCBhdHRyaWJ1dGVcblx0XHQvLyBvZiByZWRpcmVjdF91cmkgYXQgdGhlIGNsaWVudF9pZCBVUkwuXG5cdFx0Ly8gQXV0aG9yaXphdGlvbiBlbmRwb2ludHMgdmVyaWZ5aW5nIHRoYXQgYSByZWRpcmVjdF91cmkgaXMgYWxsb3dlZCBmb3IgdXNlIGJ5IGEgY2xpZW50IE1VU1Rcblx0XHQvLyBsb29rIGZvciBhbiBleGFjdCBtYXRjaCBvZiB0aGUgZ2l2ZW4gcmVkaXJlY3RfdXJpIGluIHRoZSByZXF1ZXN0IGFnYWluc3QgdGhlIGxpc3Qgb2Zcblx0XHQvLyByZWRpcmVjdF91cmlzIGRpc2NvdmVyZWQgYWZ0ZXIgcmVzb2x2aW5nIGFueSByZWxhdGl2ZSBVUkxzLlwiXG5cdFx0Y29uc3QgbGlua0hlYWRlciA9IHJlcy5oZWFkZXJzLmdldCgnbGluaycpO1xuXHRcdGlmIChsaW5rSGVhZGVyKSB7XG5cdFx0XHRyZWRpcmVjdFVyaXMucHVzaCguLi5odHRwTGlua0hlYWRlci5wYXJzZShsaW5rSGVhZGVyKS5nZXQoJ3JlbCcsICdyZWRpcmVjdF91cmknKS5tYXAociA9PiByLnVyaSkpO1xuXHRcdH1cblxuXHRcdGNvbnN0IGNvbnRlbnRUeXBlID0gcmVzLmhlYWRlcnMuZ2V0KCdjb250ZW50LXR5cGUnKTtcblx0XHRjb25zdCBtZWRpYVR5cGUgPSBjb250ZW50VHlwZSA/IGNvbnRlbnRUeXBlLnNwbGl0KCc7JylbMF0udHJpbSgpIDogbnVsbDtcblx0XHRpZiAobWVkaWFUeXBlID09PSAnYXBwbGljYXRpb24vanNvbicpIHtcblx0XHRcdC8vIENsaWVudCBkaXNjb3ZlcnkgdmlhIEpTT04gZG9jdW1lbnQgKDExIEp1bHkgMjAyNCBzcGVjKVxuXHRcdFx0Ly8gaHR0cHM6Ly9pbmRpZWF1dGguc3BlYy5pbmRpZXdlYi5vcmcvI2NsaWVudC1tZXRhZGF0YVxuXHRcdFx0Ly8gXCJDbGllbnRzIFNIT1VMRCBoYXZlIGEgSlNPTiBbUkZDNzE1OV0gZG9jdW1lbnQgYXQgdGhlaXIgY2xpZW50X2lkIFVSTCBjb250YWluaW5nXG5cdFx0XHQvLyBjbGllbnQgbWV0YWRhdGEgZGVmaW5lZCBpbiBbUkZDNzU5MV0sIHRoZSBtaW5pbXVtIHByb3BlcnRpZXMgZm9yIGFuIEluZGllQXV0aFxuXHRcdFx0Ly8gY2xpZW50IGRlZmluZWQgYmVsb3cuXCJcblxuXHRcdFx0Y29uc3QganNvbiA9IGF3YWl0IHJlcy5qc29uKCkgYXMge1xuXHRcdFx0XHRjbGllbnRfaWQ6IHN0cmluZztcblx0XHRcdFx0Y2xpZW50X25hbWU/OiBzdHJpbmc7XG5cdFx0XHRcdGNsaWVudF91cmk6IHN0cmluZztcblx0XHRcdFx0bG9nb191cmk/OiBzdHJpbmc7XG5cdFx0XHRcdHJlZGlyZWN0X3VyaXM/OiBzdHJpbmdbXTtcblx0XHRcdH07XG5cblx0XHRcdC8vIGh0dHBzOi8vaW5kaWVhdXRoLnNwZWMuaW5kaWV3ZWIub3JnLyNjbGllbnQtbWV0YWRhdGEtbGktMVxuXHRcdFx0Ly8gXCJUaGUgYXV0aG9yaXphdGlvbiBzZXJ2ZXIgTVVTVCB2ZXJpZnkgdGhhdCB0aGUgY2xpZW50X2lkIGluIHRoZSBkb2N1bWVudCBtYXRjaGVzIHRoZVxuXHRcdFx0Ly8gY2xpZW50X2lkIG9mIHRoZSBVUkwgd2hlcmUgdGhlIGRvY3VtZW50IHdhcyByZXRyaWV2ZWQuXCJcblx0XHRcdGlmIChqc29uLmNsaWVudF9pZCAhPT0gaWQpIHtcblx0XHRcdFx0dGhyb3cgbmV3IEF1dGhvcml6YXRpb25FcnJvcignY2xpZW50X2lkIGluIHRoZSBkb2N1bWVudCBkb2VzIG5vdCBtYXRjaCB0aGUgY2xpZW50X2lkIFVSTCcsICdpbnZhbGlkX3JlcXVlc3QnKTtcblx0XHRcdH1cblxuXHRcdFx0Ly8gaHR0cHM6Ly9pbmRpZWF1dGguc3BlYy5pbmRpZXdlYi5vcmcvI2NsaWVudC1tZXRhZGF0YS1saS0xXG5cdFx0XHQvLyBcIlRoZSBjbGllbnRfdXJpIE1VU1QgYmUgYSBwcmVmaXggb2YgdGhlIGNsaWVudF9pZC5cIlxuXHRcdFx0aWYgKCFqc29uLmNsaWVudF91cmkgfHwgIWlkLnN0YXJ0c1dpdGgoanNvbi5jbGllbnRfdXJpKSkge1xuXHRcdFx0XHR0aHJvdyBuZXcgQXV0aG9yaXphdGlvbkVycm9yKCdjbGllbnRfdXJpIGlzIG5vdCBhIHByZWZpeCBvZiBjbGllbnRfaWQnLCAnaW52YWxpZF9yZXF1ZXN0Jyk7XG5cdFx0XHR9XG5cblx0XHRcdGlmICh0eXBlb2YganNvbi5jbGllbnRfbmFtZSA9PT0gJ3N0cmluZycpIHtcblx0XHRcdFx0bmFtZSA9IGpzb24uY2xpZW50X25hbWU7XG5cdFx0XHR9XG5cblx0XHRcdGlmICh0eXBlb2YganNvbi5sb2dvX3VyaSA9PT0gJ3N0cmluZycpIHtcblx0XHRcdFx0Ly8gU2luY2UgdXJpIGNhbiBiZSByZWxhdGl2ZSwgcmVzb2x2ZSBpdCBhZ2FpbnN0IHRoZSBkb2N1bWVudCBVUkxcblx0XHRcdFx0bG9nbyA9IG5ldyBVUkwoanNvbi5sb2dvX3VyaSwgcmVzLnVybCkudG9TdHJpbmcoKTtcblx0XHRcdH1cblxuXHRcdFx0aWYgKEFycmF5LmlzQXJyYXkoanNvbi5yZWRpcmVjdF91cmlzKSkge1xuXHRcdFx0XHRyZWRpcmVjdFVyaXMucHVzaCguLi5qc29uLnJlZGlyZWN0X3VyaXMuZmlsdGVyKCh1cmkpOiB1cmkgaXMgc3RyaW5nID0+IHR5cGVvZiB1cmkgPT09ICdzdHJpbmcnKSk7XG5cdFx0XHR9XG5cdFx0fSBlbHNlIHtcblx0XHRcdC8vIENsaWVudCBkaXNjb3ZlcnkgdmlhIEhUTUwgbWljcm9mb3JtYXRzICgxMiBGZWJydWFyeSAyMDIyIHNwZWMpXG5cdFx0XHQvLyBodHRwczovL2luZGllYXV0aC5zcGVjLmluZGlld2ViLm9yZy8yMDIyMDIxMi8jY2xpZW50LWluZm9ybWF0aW9uLWRpc2NvdmVyeVxuXHRcdFx0Ly8gXCJBdXRob3JpemF0aW9uIHNlcnZlcnMgU0hPVUxEIHN1cHBvcnQgcGFyc2luZyB0aGUgW2gtYXBwXSBNaWNyb2Zvcm1hdCBmcm9tIHRoZSBjbGllbnRfaWQsXG5cdFx0XHQvLyBhbmQgaWYgdGhlcmUgaXMgYW4gW2gtYXBwXSB3aXRoIGEgdXJsIHByb3BlcnR5IG1hdGNoaW5nIHRoZSBjbGllbnRfaWQgVVJMLFxuXHRcdFx0Ly8gdGhlbiBpdCBzaG91bGQgdXNlIHRoZSBuYW1lIGFuZCBpY29uIGFuZCBkaXNwbGF5IHRoZW0gb24gdGhlIGF1dGhvcml6YXRpb24gcHJvbXB0LlwiXG5cdFx0XHRjb25zdCB0ZXh0ID0gYXdhaXQgcmVzLnRleHQoKTtcblx0XHRcdGNvbnN0IGRvYyA9IGh0bWxQYXJzZXIucGFyc2UoYDxkaXY+JHt0ZXh0fTwvZGl2PmApO1xuXG5cdFx0XHRyZWRpcmVjdFVyaXMucHVzaCguLi5bLi4uZG9jLnF1ZXJ5U2VsZWN0b3JBbGwoJ2xpbmtbcmVsPXJlZGlyZWN0X3VyaV1baHJlZl0nKV0ubWFwKGVsID0+IGVsLmF0dHJpYnV0ZXMuaHJlZikpO1xuXG5cdFx0XHRpZiAodGV4dCkge1xuXHRcdFx0XHRjb25zdCBtaWNyb2Zvcm1hdHMgPSBwYXJzZU1pY3JvZm9ybWF0cyhkb2MsIHJlcy51cmwsIGlkKTtcblx0XHRcdFx0aWYgKHR5cGVvZiBtaWNyb2Zvcm1hdHMubmFtZSA9PT0gJ3N0cmluZycpIHtcblx0XHRcdFx0XHRuYW1lID0gbWljcm9mb3JtYXRzLm5hbWU7XG5cdFx0XHRcdH1cblx0XHRcdFx0aWYgKHR5cGVvZiBtaWNyb2Zvcm1hdHMubG9nbyA9PT0gJ3N0cmluZycpIHtcblx0XHRcdFx0XHRsb2dvID0gbWljcm9mb3JtYXRzLmxvZ287XG5cdFx0XHRcdH1cblx0XHRcdH1cblx0XHR9XG5cblx0XHRyZXR1cm4ge1xuXHRcdFx0aWQsXG5cdFx0XHRyZWRpcmVjdFVyaXM6IHJlZGlyZWN0VXJpcy5tYXAodXJpID0+IG5ldyBVUkwodXJpLCByZXMudXJsKS50b1N0cmluZygpKSxcblx0XHRcdG5hbWU6IHR5cGVvZiBuYW1lID09PSAnc3RyaW5nJyA/IG5hbWUgOiBpZCxcblx0XHRcdGxvZ28sXG5cdFx0fTtcblx0fSBjYXRjaCAoZXJyKSB7XG5cdFx0Y29uc29sZS5lcnJvcihlcnIpO1xuXHRcdGxvZ2dlci5lcnJvcignRXJyb3Igd2hpbGUgZmV0Y2hpbmcgY2xpZW50IGluZm9ybWF0aW9uJywgeyBlcnIgfSk7XG5cdFx0aWYgKGVyciBpbnN0YW5jZW9mIFN0YXR1c0Vycm9yKSB7XG5cdFx0XHR0aHJvdyBuZXcgQXV0aG9yaXphdGlvbkVycm9yKCdGYWlsZWQgdG8gZmV0Y2ggY2xpZW50IGluZm9ybWF0aW9uJywgJ2ludmFsaWRfcmVxdWVzdCcpO1xuXHRcdH0gZWxzZSBpZiAoZXJyIGluc3RhbmNlb2YgQXV0aG9yaXphdGlvbkVycm9yKSB7XG5cdFx0XHR0aHJvdyBlcnI7XG5cdFx0fSBlbHNlIHtcblx0XHRcdHRocm93IG5ldyBBdXRob3JpemF0aW9uRXJyb3IoJ0ZhaWxlZCB0byBwYXJzZSBjbGllbnQgaW5mb3JtYXRpb24nLCAnc2VydmVyX2Vycm9yJyk7XG5cdFx0fVxuXHR9XG59XG5cbnR5cGUgT21pdEZpcnN0RWxlbWVudDxUIGV4dGVuZHMgdW5rbm93bltdPiA9IFQgZXh0ZW5kcyBbdW5rbm93biwgLi4uKGluZmVyIFIpXVxuXHQ/IFJcblx0OiBbXTtcblxuaW50ZXJmYWNlIE9BdXRoUGFyc2VkUmVxdWVzdCBleHRlbmRzIE9BdXRoMlJlcSB7XG5cdGNvZGVDaGFsbGVuZ2U6IHN0cmluZztcblx0Y29kZUNoYWxsZW5nZU1ldGhvZDogc3RyaW5nO1xufVxuXG5pbnRlcmZhY2UgT0F1dGhIdHRwUmVzcG9uc2UgZXh0ZW5kcyBTZXJ2ZXJSZXNwb25zZSB7XG5cdHJlZGlyZWN0KGxvY2F0aW9uOiBzdHJpbmcpOiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgT0F1dGgyRGVjaXNpb25SZXF1ZXN0IGV4dGVuZHMgTWlkZGxld2FyZVJlcXVlc3Qge1xuXHRib2R5OiB7XG5cdFx0dHJhbnNhY3Rpb25faWQ6IHN0cmluZztcblx0XHRjYW5jZWw6IGJvb2xlYW47XG5cdFx0bG9naW5fdG9rZW46IHN0cmluZztcblx0fVxufVxuXG5mdW5jdGlvbiBnZXRRdWVyeU1vZGUoaXNzdWVyVXJsOiBzdHJpbmcpOiBvYXV0aDJvcml6ZS5ncmFudC5PcHRpb25zWydtb2RlcyddIHtcblx0cmV0dXJuIHtcblx0XHRxdWVyeTogKHR4biwgcmVzLCBwYXJhbXMpOiB2b2lkID0+IHtcblx0XHRcdC8vIGh0dHBzOi8vZGF0YXRyYWNrZXIuaWV0Zi5vcmcvZG9jL2h0bWwvcmZjOTIwNyNuYW1lLXJlc3BvbnNlLXBhcmFtZXRlci1pc3Ncblx0XHRcdC8vIFwiSW4gYXV0aG9yaXphdGlvbiByZXNwb25zZXMgdG8gdGhlIGNsaWVudCwgaW5jbHVkaW5nIGVycm9yIHJlc3BvbnNlcyxcblx0XHRcdC8vIGFuIGF1dGhvcml6YXRpb24gc2VydmVyIHN1cHBvcnRpbmcgdGhpcyBzcGVjaWZpY2F0aW9uIE1VU1QgaW5kaWNhdGUgaXRzXG5cdFx0XHQvLyBpZGVudGl0eSBieSBpbmNsdWRpbmcgdGhlIGlzcyBwYXJhbWV0ZXIgaW4gdGhlIHJlc3BvbnNlLlwiXG5cdFx0XHRwYXJhbXMuaXNzID0gaXNzdWVyVXJsO1xuXG5cdFx0XHRjb25zdCBwYXJzZWQgPSBuZXcgVVJMKHR4bi5yZWRpcmVjdFVSSSk7XG5cdFx0XHRmb3IgKGNvbnN0IFtrZXksIHZhbHVlXSBvZiBPYmplY3QuZW50cmllcyhwYXJhbXMpKSB7XG5cdFx0XHRcdHBhcnNlZC5zZWFyY2hQYXJhbXMuYXBwZW5kKGtleSwgdmFsdWUgYXMgc3RyaW5nKTtcblx0XHRcdH1cblxuXHRcdFx0cmV0dXJuIChyZXMgYXMgT0F1dGhIdHRwUmVzcG9uc2UpLnJlZGlyZWN0KHBhcnNlZC50b1N0cmluZygpKTtcblx0XHR9LFxuXHR9O1xufVxuXG4vKipcbiAqIE1hcHMgdGhlIHRyYW5zYWN0aW9uIElEIGFuZCB0aGUgb2F1dGgvYXV0aG9yaXplIHBhcmFtZXRlcnMuXG4gKlxuICogRmxvdzpcbiAqIDEuIG9hdXRoL2F1dGhvcml6ZSBlbmRwb2ludCB3aWxsIGNhbGwgc3RvcmUoKSB0byBzdG9yZSB0aGUgcGFyYW1ldGVyc1xuICogICAgYW5kIHB1dHMgdGhlIGdlbmVyYXRlZCB0cmFuc2FjdGlvbiBJRCB0byB0aGUgZGlhbG9nIHBhZ2VcbiAqIDIuIG9hdXRoL2RlY2lzaW9uIHdpbGwgY2FsbCBsb2FkKCkgdG8gcmV0cmlldmUgdGhlIHBhcmFtZXRlcnMgYW5kIHRoZW4gcmVtb3ZlKClcbiAqL1xuY2xhc3MgT0F1dGgyU3RvcmUge1xuXHQjY2FjaGUgPSBuZXcgTWVtb3J5S1ZDYWNoZTxPQXV0aDI+KDEwMDAgKiA2MCAqIDUpOyAvLyBleHBpcmVzIGFmdGVyIDVtaW5cblxuXHRsb2FkKHJlcTogT0F1dGgyRGVjaXNpb25SZXF1ZXN0LCBjYjogKGVycjogRXJyb3IgfCBudWxsLCB0eG4/OiBPQXV0aDIpID0+IHZvaWQpOiB2b2lkIHtcblx0XHRjb25zdCB7IHRyYW5zYWN0aW9uX2lkIH0gPSByZXEuYm9keTtcblx0XHRpZiAoIXRyYW5zYWN0aW9uX2lkKSB7XG5cdFx0XHRjYihuZXcgQXV0aG9yaXphdGlvbkVycm9yKCdNaXNzaW5nIHRyYW5zYWN0aW9uIElEJywgJ2ludmFsaWRfcmVxdWVzdCcpKTtcblx0XHRcdHJldHVybjtcblx0XHR9XG5cdFx0Y29uc3QgbG9hZGVkID0gdGhpcy4jY2FjaGUuZ2V0KHRyYW5zYWN0aW9uX2lkKTtcblx0XHRpZiAoIWxvYWRlZCkge1xuXHRcdFx0Y2IobmV3IEF1dGhvcml6YXRpb25FcnJvcignSW52YWxpZCBvciBleHBpcmVkIHRyYW5zYWN0aW9uIElEJywgJ2FjY2Vzc19kZW5pZWQnKSk7XG5cdFx0XHRyZXR1cm47XG5cdFx0fVxuXHRcdGNiKG51bGwsIGxvYWRlZCk7XG5cdH1cblxuXHRzdG9yZShyZXE6IE9BdXRoMkRlY2lzaW9uUmVxdWVzdCwgb2F1dGgyOiBPQXV0aDIsIGNiOiAoZXJyOiBFcnJvciB8IG51bGwsIHRyYW5zYWN0aW9uSUQ/OiBzdHJpbmcpID0+IHZvaWQpOiB2b2lkIHtcblx0XHRjb25zdCB0cmFuc2FjdGlvbklkID0gc2VjdXJlUm5kc3RyKDEyOCk7XG5cdFx0dGhpcy4jY2FjaGUuc2V0KHRyYW5zYWN0aW9uSWQsIG9hdXRoMik7XG5cdFx0Y2IobnVsbCwgdHJhbnNhY3Rpb25JZCk7XG5cdH1cblxuXHRyZW1vdmUocmVxOiBPQXV0aDJEZWNpc2lvblJlcXVlc3QsIHRpZDogc3RyaW5nLCBjYjogKCkgPT4gdm9pZCk6IHZvaWQge1xuXHRcdHRoaXMuI2NhY2hlLmRlbGV0ZSh0aWQpO1xuXHRcdGNiKCk7XG5cdH1cbn1cblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGNsYXNzIE9BdXRoMlByb3ZpZGVyU2VydmljZSB7XG5cdCNzZXJ2ZXIgPSBvYXV0aDJvcml6ZS5jcmVhdGVTZXJ2ZXIoe1xuXHRcdHN0b3JlOiBuZXcgT0F1dGgyU3RvcmUoKSxcblx0fSk7XG5cdCNsb2dnZXI6IExvZ2dlcjtcblxuXHRjb25zdHJ1Y3Rvcihcblx0XHRASW5qZWN0KERJLmNvbmZpZylcblx0XHRwcml2YXRlIGNvbmZpZzogQ29uZmlnLFxuXHRcdHByaXZhdGUgaHR0cFJlcXVlc3RTZXJ2aWNlOiBIdHRwUmVxdWVzdFNlcnZpY2UsXG5cdFx0QEluamVjdChESS5hY2Nlc3NUb2tlbnNSZXBvc2l0b3J5KVxuXHRcdGFjY2Vzc1Rva2Vuc1JlcG9zaXRvcnk6IEFjY2Vzc1Rva2Vuc1JlcG9zaXRvcnksXG5cdFx0aWRTZXJ2aWNlOiBJZFNlcnZpY2UsXG5cdFx0QEluamVjdChESS51c2Vyc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSB1c2Vyc1JlcG9zaXRvcnk6IFVzZXJzUmVwb3NpdG9yeSxcblx0XHRwcml2YXRlIGNhY2hlU2VydmljZTogQ2FjaGVTZXJ2aWNlLFxuXHRcdGxvZ2dlclNlcnZpY2U6IExvZ2dlclNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBodG1sVGVtcGxhdGVTZXJ2aWNlOiBIdG1sVGVtcGxhdGVTZXJ2aWNlLFxuXHQpIHtcblx0XHR0aGlzLiNsb2dnZXIgPSBsb2dnZXJTZXJ2aWNlLmdldExvZ2dlcignb2F1dGgnKTtcblxuXHRcdGNvbnN0IGdyYW50Q29kZUNhY2hlID0gbmV3IE1lbW9yeUtWQ2FjaGU8e1xuXHRcdFx0Y2xpZW50SWQ6IHN0cmluZyxcblx0XHRcdHVzZXJJZDogc3RyaW5nLFxuXHRcdFx0cmVkaXJlY3RVcmk6IHN0cmluZyxcblx0XHRcdGNvZGVDaGFsbGVuZ2U6IHN0cmluZyxcblx0XHRcdHNjb3Blczogc3RyaW5nW10sXG5cblx0XHRcdC8vIGZpZWxkcyB0byBwcmV2ZW50IG11bHRpcGxlIGNvZGUgdXNlXG5cdFx0XHRncmFudGVkVG9rZW4/OiBzdHJpbmcsXG5cdFx0XHRyZXZva2VkPzogYm9vbGVhbixcblx0XHRcdHVzZWQ/OiBib29sZWFuLFxuXHRcdH0+KDEwMDAgKiA2MCAqIDUpOyAvLyBleHBpcmVzIGFmdGVyIDVtXG5cblx0XHQvLyBodHRwczovL2RhdGF0cmFja2VyLmlldGYub3JnL2RvYy9odG1sL2RyYWZ0LWlldGYtb2F1dGgtc2VjdXJpdHktdG9waWNzXG5cdFx0Ly8gXCJBdXRob3JpemF0aW9uIHNlcnZlcnMgTVVTVCBzdXBwb3J0IFBLQ0UgW1JGQzc2MzZdLlwiXG5cdFx0dGhpcy4jc2VydmVyLmdyYW50KG9hdXRoMlBrY2UuZXh0ZW5zaW9ucygpKTtcblx0XHR0aGlzLiNzZXJ2ZXIuZ3JhbnQob2F1dGgyb3JpemUuZ3JhbnQuY29kZSh7XG5cdFx0XHRtb2RlczogZ2V0UXVlcnlNb2RlKGNvbmZpZy51cmwpLFxuXHRcdH0sIChjbGllbnQsIHJlZGlyZWN0VXJpLCB0b2tlbiwgYXJlcywgYXJlcSwgbG9jYWxzLCBkb25lKSA9PiB7XG5cdFx0XHQoYXN5bmMgKCk6IFByb21pc2U8T21pdEZpcnN0RWxlbWVudDxQYXJhbWV0ZXJzPHR5cGVvZiBkb25lPj4+ID0+IHtcblx0XHRcdFx0dGhpcy4jbG9nZ2VyLmluZm8oYENoZWNraW5nIHRoZSB1c2VyIGJlZm9yZSBzZW5kaW5nIGF1dGhvcml6YXRpb24gY29kZSB0byAke2NsaWVudC5pZH1gKTtcblxuXHRcdFx0XHRpZiAoIXRva2VuKSB7XG5cdFx0XHRcdFx0dGhyb3cgbmV3IEF1dGhvcml6YXRpb25FcnJvcignTm8gdXNlcicsICdpbnZhbGlkX3JlcXVlc3QnKTtcblx0XHRcdFx0fVxuXHRcdFx0XHRjb25zdCB1c2VyID0gYXdhaXQgdGhpcy5jYWNoZVNlcnZpY2UubG9jYWxVc2VyQnlOYXRpdmVUb2tlbkNhY2hlLmZldGNoKHRva2VuLFxuXHRcdFx0XHRcdCgpID0+IHRoaXMudXNlcnNSZXBvc2l0b3J5LmZpbmRPbmVCeSh7IHRva2VuIH0pIGFzIFByb21pc2U8TWlMb2NhbFVzZXIgfCBudWxsPik7XG5cdFx0XHRcdGlmICghdXNlcikge1xuXHRcdFx0XHRcdHRocm93IG5ldyBBdXRob3JpemF0aW9uRXJyb3IoJ05vIHN1Y2ggdXNlcicsICdpbnZhbGlkX3JlcXVlc3QnKTtcblx0XHRcdFx0fVxuXG5cdFx0XHRcdHRoaXMuI2xvZ2dlci5pbmZvKGBTZW5kaW5nIGF1dGhvcml6YXRpb24gY29kZSBvbiBiZWhhbGYgb2YgdXNlciAke3VzZXIuaWR9IHRvICR7Y2xpZW50LmlkfSB0aHJvdWdoICR7cmVkaXJlY3RVcml9LCB3aXRoIHNjb3BlOiBbJHthcmVxLnNjb3BlfV1gKTtcblxuXHRcdFx0XHRjb25zdCBjb2RlID0gc2VjdXJlUm5kc3RyKDEyOCk7XG5cdFx0XHRcdGdyYW50Q29kZUNhY2hlLnNldChjb2RlLCB7XG5cdFx0XHRcdFx0Y2xpZW50SWQ6IGNsaWVudC5pZCxcblx0XHRcdFx0XHR1c2VySWQ6IHVzZXIuaWQsXG5cdFx0XHRcdFx0cmVkaXJlY3RVcmksXG5cdFx0XHRcdFx0Y29kZUNoYWxsZW5nZTogKGFyZXEgYXMgT0F1dGhQYXJzZWRSZXF1ZXN0KS5jb2RlQ2hhbGxlbmdlLFxuXHRcdFx0XHRcdHNjb3BlczogYXJlcS5zY29wZSxcblx0XHRcdFx0fSk7XG5cdFx0XHRcdHJldHVybiBbY29kZV07XG5cdFx0XHR9KSgpLnRoZW4oYXJncyA9PiBkb25lKG51bGwsIC4uLmFyZ3MpLCBlcnIgPT4gZG9uZShlcnIpKTtcblx0XHR9KSk7XG5cdFx0dGhpcy4jc2VydmVyLmV4Y2hhbmdlKG9hdXRoMm9yaXplLmV4Y2hhbmdlLmF1dGhvcml6YXRpb25Db2RlKChjbGllbnQsIGNvZGUsIHJlZGlyZWN0VXJpLCBib2R5LCBhdXRoSW5mbywgZG9uZSkgPT4ge1xuXHRcdFx0KGFzeW5jICgpOiBQcm9taXNlPE9taXRGaXJzdEVsZW1lbnQ8UGFyYW1ldGVyczx0eXBlb2YgZG9uZT4+IHwgdW5kZWZpbmVkPiA9PiB7XG5cdFx0XHRcdHRoaXMuI2xvZ2dlci5pbmZvKCdDaGVja2luZyB0aGUgcmVjZWl2ZWQgYXV0aG9yaXphdGlvbiBjb2RlIGZvciB0aGUgZXhjaGFuZ2UnKTtcblx0XHRcdFx0Y29uc3QgZ3JhbnRlZCA9IGdyYW50Q29kZUNhY2hlLmdldChjb2RlKTtcblx0XHRcdFx0aWYgKCFncmFudGVkKSB7XG5cdFx0XHRcdFx0cmV0dXJuO1xuXHRcdFx0XHR9XG5cblx0XHRcdFx0Ly8gaHR0cHM6Ly9kYXRhdHJhY2tlci5pZXRmLm9yZy9kb2MvaHRtbC9yZmM2NzQ5Lmh0bWwjc2VjdGlvbi00LjEuMlxuXHRcdFx0XHQvLyBcIklmIGFuIGF1dGhvcml6YXRpb24gY29kZSBpcyB1c2VkIG1vcmUgdGhhbiBvbmNlLCB0aGUgYXV0aG9yaXphdGlvbiBzZXJ2ZXJcblx0XHRcdFx0Ly8gTVVTVCBkZW55IHRoZSByZXF1ZXN0IGFuZCBTSE9VTEQgcmV2b2tlICh3aGVuIHBvc3NpYmxlKSBhbGwgdG9rZW5zXG5cdFx0XHRcdC8vIHByZXZpb3VzbHkgaXNzdWVkIGJhc2VkIG9uIHRoYXQgYXV0aG9yaXphdGlvbiBjb2RlLlwiXG5cdFx0XHRcdGlmIChncmFudGVkLnVzZWQpIHtcblx0XHRcdFx0XHR0aGlzLiNsb2dnZXIuaW5mbyhgRGV0ZWN0ZWQgbXVsdGlwbGUgY29kZSB1c2UgZnJvbSAke2dyYW50ZWQuY2xpZW50SWR9IGZvciB1c2VyICR7Z3JhbnRlZC51c2VySWR9LiBSZXZva2luZyB0aGUgY29kZS5gKTtcblx0XHRcdFx0XHRncmFudENvZGVDYWNoZS5kZWxldGUoY29kZSk7XG5cdFx0XHRcdFx0Z3JhbnRlZC5yZXZva2VkID0gdHJ1ZTtcblx0XHRcdFx0XHRpZiAoZ3JhbnRlZC5ncmFudGVkVG9rZW4pIHtcblx0XHRcdFx0XHRcdGF3YWl0IGFjY2Vzc1Rva2Vuc1JlcG9zaXRvcnkuZGVsZXRlKHsgdG9rZW46IGdyYW50ZWQuZ3JhbnRlZFRva2VuIH0pO1xuXHRcdFx0XHRcdH1cblx0XHRcdFx0XHRyZXR1cm47XG5cdFx0XHRcdH1cblx0XHRcdFx0Z3JhbnRlZC51c2VkID0gdHJ1ZTtcblxuXHRcdFx0XHQvLyBodHRwczovL2RhdGF0cmFja2VyLmlldGYub3JnL2RvYy9odG1sL3JmYzY3NDkuaHRtbCNzZWN0aW9uLTQuMS4zXG5cdFx0XHRcdGlmIChib2R5LmNsaWVudF9pZCAhPT0gZ3JhbnRlZC5jbGllbnRJZCkgcmV0dXJuO1xuXHRcdFx0XHRpZiAocmVkaXJlY3RVcmkgIT09IGdyYW50ZWQucmVkaXJlY3RVcmkpIHJldHVybjtcblxuXHRcdFx0XHQvLyBodHRwczovL2RhdGF0cmFja2VyLmlldGYub3JnL2RvYy9odG1sL3JmYzc2MzYuaHRtbCNzZWN0aW9uLTQuNlxuXHRcdFx0XHRpZiAoIWJvZHkuY29kZV92ZXJpZmllcikgcmV0dXJuO1xuXHRcdFx0XHRpZiAoIShhd2FpdCB2ZXJpZnlDaGFsbGVuZ2UoYm9keS5jb2RlX3ZlcmlmaWVyIGFzIHN0cmluZywgZ3JhbnRlZC5jb2RlQ2hhbGxlbmdlKSkpIHJldHVybjtcblxuXHRcdFx0XHRjb25zdCBhY2Nlc3NUb2tlbiA9IHNlY3VyZVJuZHN0cigxMjgpO1xuXHRcdFx0XHRjb25zdCBub3cgPSBuZXcgRGF0ZSgpO1xuXG5cdFx0XHRcdC8vIE5PVEU6IHdlIGRvbid0IGhhdmUgYSBzZXR1cCBmb3IgYXV0b21hdGljIHRva2VuIGV4cGlyYXRpb25cblx0XHRcdFx0YXdhaXQgYWNjZXNzVG9rZW5zUmVwb3NpdG9yeS5pbnNlcnQoe1xuXHRcdFx0XHRcdGlkOiBpZFNlcnZpY2UuZ2VuKG5vdy5nZXRUaW1lKCkpLFxuXHRcdFx0XHRcdGxhc3RVc2VkQXQ6IG5vdyxcblx0XHRcdFx0XHR1c2VySWQ6IGdyYW50ZWQudXNlcklkLFxuXHRcdFx0XHRcdHRva2VuOiBhY2Nlc3NUb2tlbixcblx0XHRcdFx0XHRoYXNoOiBhY2Nlc3NUb2tlbixcblx0XHRcdFx0XHRuYW1lOiBncmFudGVkLmNsaWVudElkLFxuXHRcdFx0XHRcdHBlcm1pc3Npb246IGdyYW50ZWQuc2NvcGVzLFxuXHRcdFx0XHR9KTtcblxuXHRcdFx0XHRpZiAoZ3JhbnRlZC5yZXZva2VkKSB7XG5cdFx0XHRcdFx0dGhpcy4jbG9nZ2VyLmluZm8oJ0NhbmNlbGluZyB0aGUgdG9rZW4gYXMgdGhlIGF1dGhvcml6YXRpb24gY29kZSB3YXMgcmV2b2tlZCBpbiBwYXJhbGxlbCBkdXJpbmcgdGhlIHByb2Nlc3MuJyk7XG5cdFx0XHRcdFx0YXdhaXQgYWNjZXNzVG9rZW5zUmVwb3NpdG9yeS5kZWxldGUoeyB0b2tlbjogYWNjZXNzVG9rZW4gfSk7XG5cdFx0XHRcdFx0cmV0dXJuO1xuXHRcdFx0XHR9XG5cblx0XHRcdFx0Z3JhbnRlZC5ncmFudGVkVG9rZW4gPSBhY2Nlc3NUb2tlbjtcblx0XHRcdFx0dGhpcy4jbG9nZ2VyLmluZm8oYEdlbmVyYXRlZCBhY2Nlc3MgdG9rZW4gZm9yICR7Z3JhbnRlZC5jbGllbnRJZH0gZm9yIHVzZXIgJHtncmFudGVkLnVzZXJJZH0sIHdpdGggc2NvcGU6IFske2dyYW50ZWQuc2NvcGVzfV1gKTtcblxuXHRcdFx0XHRyZXR1cm4gW2FjY2Vzc1Rva2VuLCB1bmRlZmluZWQsIHsgc2NvcGU6IGdyYW50ZWQuc2NvcGVzLmpvaW4oJyAnKSB9XTtcblx0XHRcdH0pKCkudGhlbihhcmdzID0+IGRvbmUobnVsbCwgLi4uYXJncyA/PyBbXSksIGVyciA9PiBkb25lKGVycikpO1xuXHRcdH0pKTtcblx0fVxuXG5cdC8vIGh0dHBzOi8vZGF0YXRyYWNrZXIuaWV0Zi5vcmcvZG9jL2h0bWwvcmZjODQxNC5odG1sXG5cdC8vIGh0dHBzOi8vaW5kaWVhdXRoLnNwZWMuaW5kaWV3ZWIub3JnLyNpbmRpZWF1dGgtc2VydmVyLW1ldGFkYXRhXG5cdHB1YmxpYyBnZW5lcmF0ZVJGQzg0MTQoKSB7XG5cdFx0cmV0dXJuIHtcblx0XHRcdGlzc3VlcjogdGhpcy5jb25maWcudXJsLFxuXHRcdFx0YXV0aG9yaXphdGlvbl9lbmRwb2ludDogbmV3IFVSTCgnL29hdXRoL2F1dGhvcml6ZScsIHRoaXMuY29uZmlnLnVybCksXG5cdFx0XHR0b2tlbl9lbmRwb2ludDogbmV3IFVSTCgnL29hdXRoL3Rva2VuJywgdGhpcy5jb25maWcudXJsKSxcblx0XHRcdHNjb3Blc19zdXBwb3J0ZWQ6IGtpbmRzLFxuXHRcdFx0cmVzcG9uc2VfdHlwZXNfc3VwcG9ydGVkOiBbJ2NvZGUnXSxcblx0XHRcdGdyYW50X3R5cGVzX3N1cHBvcnRlZDogWydhdXRob3JpemF0aW9uX2NvZGUnXSxcblx0XHRcdHNlcnZpY2VfZG9jdW1lbnRhdGlvbjogJ2h0dHBzOi8vbWlzc2tleS1odWIubmV0Jyxcblx0XHRcdGNvZGVfY2hhbGxlbmdlX21ldGhvZHNfc3VwcG9ydGVkOiBbJ1MyNTYnXSxcblx0XHRcdGF1dGhvcml6YXRpb25fcmVzcG9uc2VfaXNzX3BhcmFtZXRlcl9zdXBwb3J0ZWQ6IHRydWUsXG5cdFx0fTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgY3JlYXRlU2VydmVyKGZhc3RpZnk6IEZhc3RpZnlJbnN0YW5jZSk6IFByb21pc2U8dm9pZD4ge1xuXHRcdGZhc3RpZnkuZ2V0KCcvYXV0aG9yaXplJywgYXN5bmMgKHJlcXVlc3QsIHJlcGx5KSA9PiB7XG5cdFx0XHRjb25zdCBvYXV0aDIgPSAocmVxdWVzdC5yYXcgYXMgTWlkZGxld2FyZVJlcXVlc3QpLm9hdXRoMjtcblx0XHRcdGlmICghb2F1dGgyKSB7XG5cdFx0XHRcdHRocm93IG5ldyBFcnJvcignVW5leHBlY3RlZCBsYWNrIG9mIGF1dGhvcml6YXRpb24gaW5mb3JtYXRpb24nKTtcblx0XHRcdH1cblxuXHRcdFx0dGhpcy4jbG9nZ2VyLmluZm8oYFJlbmRlcmluZyBhdXRob3JpemF0aW9uIHBhZ2UgZm9yIFwiJHtvYXV0aDIuY2xpZW50Lm5hbWV9XCJgKTtcblxuXHRcdFx0cmVwbHkuaGVhZGVyKCdDYWNoZS1Db250cm9sJywgJ25vLXN0b3JlJyk7XG5cdFx0XHRyZXR1cm4gYXdhaXQgSHRtbFRlbXBsYXRlU2VydmljZS5yZXBseUh0bWwocmVwbHksIE9BdXRoUGFnZSh7XG5cdFx0XHRcdC4uLmF3YWl0IHRoaXMuaHRtbFRlbXBsYXRlU2VydmljZS5nZXRDb21tb25EYXRhKCksXG5cdFx0XHRcdHRyYW5zYWN0aW9uSWQ6IG9hdXRoMi50cmFuc2FjdGlvbklELFxuXHRcdFx0XHRjbGllbnROYW1lOiBvYXV0aDIuY2xpZW50Lm5hbWUsXG5cdFx0XHRcdGNsaWVudExvZ286IG9hdXRoMi5jbGllbnQubG9nbyA/PyB1bmRlZmluZWQsXG5cdFx0XHRcdHNjb3BlOiBvYXV0aDIucmVxLnNjb3BlLFxuXHRcdFx0fSkpO1xuXHRcdH0pO1xuXHRcdGZhc3RpZnkucG9zdCgnL2RlY2lzaW9uJywgYXN5bmMgKCkgPT4geyB9KTtcblxuXHRcdGF3YWl0IGZhc3RpZnkucmVnaXN0ZXIoZmFzdGlmeUV4cHJlc3MpO1xuXHRcdGZhc3RpZnkudXNlKCcvYXV0aG9yaXplJywgdGhpcy4jc2VydmVyLmF1dGhvcml6ZSgoKGFyZXEsIGRvbmUpID0+IHtcblx0XHRcdChhc3luYyAoKTogUHJvbWlzZTxQYXJhbWV0ZXJzPHR5cGVvZiBkb25lPj4gPT4ge1xuXHRcdFx0XHQvLyBUaGlzIHNob3VsZCByZXR1cm4gY2xpZW50L3JlZGlyZWN0VVJJIEFORCB0aGUgZXJyb3IsIG9yXG5cdFx0XHRcdC8vIHRoZSBoYW5kbGVyIGNhbid0IHNlbmQgZXJyb3IgdG8gdGhlIHJlZGlyZWN0aW9uIFVSSVxuXG5cdFx0XHRcdGNvbnN0IHsgY29kZUNoYWxsZW5nZSwgY29kZUNoYWxsZW5nZU1ldGhvZCwgY2xpZW50SUQsIHJlZGlyZWN0VVJJLCBzY29wZSB9ID0gYXJlcSBhcyBPQXV0aFBhcnNlZFJlcXVlc3Q7XG5cblx0XHRcdFx0dGhpcy4jbG9nZ2VyLmluZm8oYFZhbGlkYXRpbmcgYXV0aG9yaXphdGlvbiBwYXJhbWV0ZXJzLCB3aXRoIGNsaWVudF9pZDogJHtjbGllbnRJRH0sIHJlZGlyZWN0X3VyaTogJHtyZWRpcmVjdFVSSX0sIHNjb3BlOiAke3Njb3BlfWApO1xuXG5cdFx0XHRcdGNvbnN0IGNsaWVudFVybCA9IHZhbGlkYXRlQ2xpZW50SWQoY2xpZW50SUQpO1xuXG5cdFx0XHRcdC8vIGh0dHBzOi8vaW5kaWVhdXRoLnNwZWMuaW5kaWV3ZWIub3JnLyNjbGllbnQtaW5mb3JtYXRpb24tZGlzY292ZXJ5XG5cdFx0XHRcdC8vIFwidGhlIHNlcnZlciBtYXkgd2FudCB0byByZXNvbHZlIHRoZSBkb21haW4gbmFtZSBmaXJzdCBhbmQgYXZvaWQgZmV0Y2hpbmcgdGhlIGRvY3VtZW50XG5cdFx0XHRcdC8vIGlmIHRoZSBJUCBhZGRyZXNzIGlzIHdpdGhpbiB0aGUgbG9vcGJhY2sgcmFuZ2UgZGVmaW5lZCBieSBbUkZDNTczNV1cblx0XHRcdFx0Ly8gb3IgYW55IG90aGVyIGltcGxlbWVudGF0aW9uLXNwZWNpZmljIGludGVybmFsIElQIGFkZHJlc3MuXCJcblx0XHRcdFx0aWYgKHByb2Nlc3MuZW52Lk5PREVfRU5WICE9PSAndGVzdCcgfHwgcHJvY2Vzcy5lbnYuTUlTU0tFWV9URVNUX0NIRUNLX0lQX1JBTkdFID09PSAnMScpIHtcblx0XHRcdFx0XHRjb25zdCBsb29rdXAgPSBhd2FpdCBkbnMubG9va3VwKGNsaWVudFVybC5ob3N0bmFtZSk7XG5cdFx0XHRcdFx0aWYgKGlwYWRkci5wYXJzZShsb29rdXAuYWRkcmVzcykucmFuZ2UoKSAhPT0gJ3VuaWNhc3QnKSB7XG5cdFx0XHRcdFx0XHR0aHJvdyBuZXcgQXV0aG9yaXphdGlvbkVycm9yKCdjbGllbnRfaWQgcmVzb2x2ZXMgdG8gZGlzYWxsb3dlZCBJUCByYW5nZS4nLCAnaW52YWxpZF9yZXF1ZXN0Jyk7XG5cdFx0XHRcdFx0fVxuXHRcdFx0XHR9XG5cblx0XHRcdFx0Ly8gRmluZCBjbGllbnQgaW5mb3JtYXRpb24gZnJvbSB0aGUgcmVtb3RlLlxuXHRcdFx0XHRjb25zdCBjbGllbnRJbmZvID0gYXdhaXQgZGlzY292ZXJDbGllbnRJbmZvcm1hdGlvbih0aGlzLiNsb2dnZXIsIHRoaXMuaHR0cFJlcXVlc3RTZXJ2aWNlLCBjbGllbnRVcmwuaHJlZik7XG5cblx0XHRcdFx0Ly8gUmVxdWlyZSB0aGUgcmVkaXJlY3QgVVJJIHRvIGJlIGluY2x1ZGVkIGluIGFuIGV4cGxpY2l0IGxpc3QsIHBlclxuXHRcdFx0XHQvLyBodHRwczovL2RhdGF0cmFja2VyLmlldGYub3JnL2RvYy9odG1sL2RyYWZ0LWlldGYtb2F1dGgtc2VjdXJpdHktdG9waWNzI3NlY3Rpb24tNC4xLjNcblx0XHRcdFx0aWYgKCFjbGllbnRJbmZvLnJlZGlyZWN0VXJpcy5pbmNsdWRlcyhyZWRpcmVjdFVSSSkpIHtcblx0XHRcdFx0XHR0aHJvdyBuZXcgQXV0aG9yaXphdGlvbkVycm9yKCdJbnZhbGlkIHJlZGlyZWN0X3VyaScsICdpbnZhbGlkX3JlcXVlc3QnKTtcblx0XHRcdFx0fVxuXG5cdFx0XHRcdHRyeSB7XG5cdFx0XHRcdFx0Y29uc3Qgc2NvcGVzID0gWy4uLm5ldyBTZXQoc2NvcGUpXS5maWx0ZXIocyA9PiAoPHJlYWRvbmx5IHN0cmluZ1tdPmtpbmRzKS5pbmNsdWRlcyhzKSk7XG5cdFx0XHRcdFx0aWYgKCFzY29wZXMubGVuZ3RoKSB7XG5cdFx0XHRcdFx0XHR0aHJvdyBuZXcgQXV0aG9yaXphdGlvbkVycm9yKCdgc2NvcGVgIHBhcmFtZXRlciBoYXMgbm8ga25vd24gc2NvcGUnLCAnaW52YWxpZF9zY29wZScpO1xuXHRcdFx0XHRcdH1cblx0XHRcdFx0XHRhcmVxLnNjb3BlID0gc2NvcGVzO1xuXG5cdFx0XHRcdFx0Ly8gUmVxdWlyZSBQS0NFIHBhcmFtZXRlcnMuXG5cdFx0XHRcdFx0Ly8gUmVjb21tZW5kZWQgYnkgaHR0cHM6Ly9pbmRpZWF1dGguc3BlYy5pbmRpZXdlYi5vcmcvI2F1dGhvcml6YXRpb24tcmVxdWVzdCwgYnV0IGFsc28gcHJldmVudHMgZG93bmdyYWRlIGF0dGFjazpcblx0XHRcdFx0XHQvLyBodHRwczovL2RhdGF0cmFja2VyLmlldGYub3JnL2RvYy9odG1sL2RyYWZ0LWlldGYtb2F1dGgtc2VjdXJpdHktdG9waWNzI25hbWUtcGtjZS1kb3duZ3JhZGUtYXR0YWNrXG5cdFx0XHRcdFx0aWYgKHR5cGVvZiBjb2RlQ2hhbGxlbmdlICE9PSAnc3RyaW5nJykge1xuXHRcdFx0XHRcdFx0dGhyb3cgbmV3IEF1dGhvcml6YXRpb25FcnJvcignYGNvZGVfY2hhbGxlbmdlYCBwYXJhbWV0ZXIgaXMgcmVxdWlyZWQnLCAnaW52YWxpZF9yZXF1ZXN0Jyk7XG5cdFx0XHRcdFx0fVxuXHRcdFx0XHRcdGlmIChjb2RlQ2hhbGxlbmdlTWV0aG9kICE9PSAnUzI1NicpIHtcblx0XHRcdFx0XHRcdHRocm93IG5ldyBBdXRob3JpemF0aW9uRXJyb3IoJ2Bjb2RlX2NoYWxsZW5nZV9tZXRob2RgIHBhcmFtZXRlciBtdXN0IGJlIHNldCBhcyBTMjU2JywgJ2ludmFsaWRfcmVxdWVzdCcpO1xuXHRcdFx0XHRcdH1cblx0XHRcdFx0fSBjYXRjaCAoZXJyKSB7XG5cdFx0XHRcdFx0cmV0dXJuIFtlcnIgYXMgRXJyb3IsIGNsaWVudEluZm8sIHJlZGlyZWN0VVJJXTtcblx0XHRcdFx0fVxuXG5cdFx0XHRcdHJldHVybiBbbnVsbCwgY2xpZW50SW5mbywgcmVkaXJlY3RVUkldO1xuXHRcdFx0fSkoKS50aGVuKGFyZ3MgPT4gZG9uZSguLi5hcmdzKSwgZXJyID0+IGRvbmUoZXJyKSk7XG5cdFx0fSkgYXMgVmFsaWRhdGVGdW5jdGlvbkFyaXR5MikpO1xuXHRcdGZhc3RpZnkudXNlKCcvYXV0aG9yaXplJywgdGhpcy4jc2VydmVyLmVycm9ySGFuZGxlcih7XG5cdFx0XHRtb2RlOiAnaW5kaXJlY3QnLFxuXHRcdFx0bW9kZXM6IGdldFF1ZXJ5TW9kZSh0aGlzLmNvbmZpZy51cmwpLFxuXHRcdH0pKTtcblx0XHRmYXN0aWZ5LnVzZSgnL2F1dGhvcml6ZScsIHRoaXMuI3NlcnZlci5lcnJvckhhbmRsZXIoKSk7XG5cblx0XHRmYXN0aWZ5LnVzZSgnL2RlY2lzaW9uJywgYm9keVBhcnNlci51cmxlbmNvZGVkKHsgZXh0ZW5kZWQ6IGZhbHNlIH0pKTtcblx0XHRmYXN0aWZ5LnVzZSgnL2RlY2lzaW9uJywgdGhpcy4jc2VydmVyLmRlY2lzaW9uKChyZXEsIGRvbmUpID0+IHtcblx0XHRcdGNvbnN0IHsgYm9keSB9ID0gcmVxIGFzIE9BdXRoMkRlY2lzaW9uUmVxdWVzdDtcblx0XHRcdHRoaXMuI2xvZ2dlci5pbmZvKGBSZWNlaXZlZCB0aGUgZGVjaXNpb24uIENhbmNlbDogJHshIWJvZHkuY2FuY2VsfWApO1xuXHRcdFx0cmVxLnVzZXIgPSBib2R5LmxvZ2luX3Rva2VuO1xuXHRcdFx0ZG9uZShudWxsLCB1bmRlZmluZWQpO1xuXHRcdH0pKTtcblx0XHRmYXN0aWZ5LnVzZSgnL2RlY2lzaW9uJywgdGhpcy4jc2VydmVyLmVycm9ySGFuZGxlcigpKTtcblxuXHRcdC8vIFJldHVybiA0MDQgZm9yIGFueSB1bmtub3duIHBhdGhzIHVuZGVyIC9vYXV0aCBzbyB0aGF0IGNsaWVudHMgY2FuIGtub3dcblx0XHQvLyB3aGV0aGVyIGEgY2VydGFpbiBlbmRwb2ludCBpcyBzdXBwb3J0ZWQgb3Igbm90LlxuXHRcdGZhc3RpZnkuYWxsKCcvKicsIGFzeW5jIChfcmVxdWVzdCwgcmVwbHkpID0+IHtcblx0XHRcdHJlcGx5LmNvZGUoNDA0KTtcblx0XHRcdHJlcGx5LnNlbmQoe1xuXHRcdFx0XHRlcnJvcjoge1xuXHRcdFx0XHRcdG1lc3NhZ2U6ICdVbmtub3duIE9BdXRoIGVuZHBvaW50LicsXG5cdFx0XHRcdFx0Y29kZTogJ1VOS05PV05fT0FVVEhfRU5EUE9JTlQnLFxuXHRcdFx0XHRcdGlkOiAnYWE0OWU2MjAtMjZjYi00ZTI4LWFhZDYtOGNiY2I1OGRiMTQ3Jyxcblx0XHRcdFx0XHRraW5kOiAnY2xpZW50Jyxcblx0XHRcdFx0fSxcblx0XHRcdH0pO1xuXHRcdH0pO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyBjcmVhdGVUb2tlblNlcnZlcihmYXN0aWZ5OiBGYXN0aWZ5SW5zdGFuY2UpOiBQcm9taXNlPHZvaWQ+IHtcblx0XHRmYXN0aWZ5LnJlZ2lzdGVyKGZhc3RpZnlDb3JzKTtcblx0XHRmYXN0aWZ5LnBvc3QoJycsIGFzeW5jICgpID0+IHsgfSk7XG5cblx0XHRhd2FpdCBmYXN0aWZ5LnJlZ2lzdGVyKGZhc3RpZnlFeHByZXNzKTtcblx0XHQvLyBDbGllbnRzIG1heSB1c2UgSlNPTiBvciB1cmxlbmNvZGVkXG5cdFx0ZmFzdGlmeS51c2UoJycsIGJvZHlQYXJzZXIudXJsZW5jb2RlZCh7IGV4dGVuZGVkOiBmYWxzZSB9KSk7XG5cdFx0ZmFzdGlmeS51c2UoJycsIGJvZHlQYXJzZXIuanNvbih7IHN0cmljdDogdHJ1ZSB9KSk7XG5cdFx0ZmFzdGlmeS51c2UoJycsIHRoaXMuI3NlcnZlci50b2tlbigpKTtcblx0XHRmYXN0aWZ5LnVzZSgnJywgdGhpcy4jc2VydmVyLmVycm9ySGFuZGxlcigpKTtcblx0fVxufVxuIl0sIm5hbWVzIjpbImRucyIsIkluamVjdCIsIkluamVjdGFibGUiLCJodG1sUGFyc2VyIiwiaHR0cExpbmtIZWFkZXIiLCJpcGFkZHIiLCJvYXV0aDJvcml6ZSIsIkF1dGhvcml6YXRpb25FcnJvciIsIm9hdXRoMlBrY2UiLCJmYXN0aWZ5Q29ycyIsImJvZHlQYXJzZXIiLCJmYXN0aWZ5RXhwcmVzcyIsInZlcmlmeUNoYWxsZW5nZSIsInBlcm1pc3Npb25zIiwia2luZHMiLCJzZWN1cmVSbmRzdHIiLCJIdHRwUmVxdWVzdFNlcnZpY2UiLCJESSIsImJpbmRUaGlzIiwiSWRTZXJ2aWNlIiwiQ2FjaGVTZXJ2aWNlIiwiTWVtb3J5S1ZDYWNoZSIsIkxvZ2dlclNlcnZpY2UiLCJTdGF0dXNFcnJvciIsIkh0bWxUZW1wbGF0ZVNlcnZpY2UiLCJPQXV0aFBhZ2UiLCJ2YWxpZGF0ZUNsaWVudElkIiwicmF3IiwidXJsIiwiVVJMIiwiYWxsb3dlZFByb3RvY29scyIsInByb2Nlc3MiLCJlbnYiLCJOT0RFX0VOViIsImluY2x1ZGVzIiwicHJvdG9jb2wiLCJzZWdtZW50cyIsInBhdGhuYW1lIiwic3BsaXQiLCJoYXNoIiwidXNlcm5hbWUiLCJwYXNzd29yZCIsImhvc3RuYW1lIiwibWF0Y2giLCJwYXJzZU1pY3JvZm9ybWF0cyIsImRvYyIsImJhc2VVcmwiLCJpZCIsIm5hbWUiLCJsb2dvIiwiaEFwcCIsInF1ZXJ5U2VsZWN0b3IiLCJuYW1lRWwiLCJocmVmIiwiYXR0cmlidXRlcyIsInNyYyIsInRvU3RyaW5nIiwidGV4dENvbnRlbnQiLCJ0cmltIiwibG9nb0VsIiwiZGlzY292ZXJDbGllbnRJbmZvcm1hdGlvbiIsImxvZ2dlciIsImh0dHBSZXF1ZXN0U2VydmljZSIsInJlcyIsInNlbmQiLCJyZWRpcmVjdFVyaXMiLCJsaW5rSGVhZGVyIiwiaGVhZGVycyIsImdldCIsInB1c2giLCJwYXJzZSIsIm1hcCIsInIiLCJ1cmkiLCJjb250ZW50VHlwZSIsIm1lZGlhVHlwZSIsImpzb24iLCJjbGllbnRfaWQiLCJjbGllbnRfdXJpIiwic3RhcnRzV2l0aCIsImNsaWVudF9uYW1lIiwibG9nb191cmkiLCJBcnJheSIsImlzQXJyYXkiLCJyZWRpcmVjdF91cmlzIiwiZmlsdGVyIiwidGV4dCIsInF1ZXJ5U2VsZWN0b3JBbGwiLCJlbCIsIm1pY3JvZm9ybWF0cyIsImVyciIsImNvbnNvbGUiLCJlcnJvciIsImdldFF1ZXJ5TW9kZSIsImlzc3VlclVybCIsInF1ZXJ5IiwidHhuIiwicGFyYW1zIiwiaXNzIiwicGFyc2VkIiwicmVkaXJlY3RVUkkiLCJrZXkiLCJ2YWx1ZSIsIk9iamVjdCIsImVudHJpZXMiLCJzZWFyY2hQYXJhbXMiLCJhcHBlbmQiLCJyZWRpcmVjdCIsIk9BdXRoMlN0b3JlIiwibG9hZCIsInJlcSIsImNiIiwidHJhbnNhY3Rpb25faWQiLCJib2R5IiwibG9hZGVkIiwic3RvcmUiLCJvYXV0aDIiLCJ0cmFuc2FjdGlvbklkIiwic2V0IiwicmVtb3ZlIiwidGlkIiwiZGVsZXRlIiwiT0F1dGgyUHJvdmlkZXJTZXJ2aWNlIiwiY3JlYXRlU2VydmVyIiwiY29uZmlnIiwiYWNjZXNzVG9rZW5zUmVwb3NpdG9yeSIsImlkU2VydmljZSIsInVzZXJzUmVwb3NpdG9yeSIsImNhY2hlU2VydmljZSIsImxvZ2dlclNlcnZpY2UiLCJodG1sVGVtcGxhdGVTZXJ2aWNlIiwiZ2V0TG9nZ2VyIiwiZ3JhbnRDb2RlQ2FjaGUiLCJncmFudCIsImV4dGVuc2lvbnMiLCJjb2RlIiwibW9kZXMiLCJjbGllbnQiLCJyZWRpcmVjdFVyaSIsInRva2VuIiwiYXJlcyIsImFyZXEiLCJsb2NhbHMiLCJkb25lIiwiaW5mbyIsInVzZXIiLCJsb2NhbFVzZXJCeU5hdGl2ZVRva2VuQ2FjaGUiLCJmZXRjaCIsImZpbmRPbmVCeSIsInNjb3BlIiwiY2xpZW50SWQiLCJ1c2VySWQiLCJjb2RlQ2hhbGxlbmdlIiwic2NvcGVzIiwidGhlbiIsImFyZ3MiLCJleGNoYW5nZSIsImF1dGhvcml6YXRpb25Db2RlIiwiYXV0aEluZm8iLCJncmFudGVkIiwidXNlZCIsInJldm9rZWQiLCJncmFudGVkVG9rZW4iLCJjb2RlX3ZlcmlmaWVyIiwiYWNjZXNzVG9rZW4iLCJub3ciLCJEYXRlIiwiaW5zZXJ0IiwiZ2VuIiwiZ2V0VGltZSIsImxhc3RVc2VkQXQiLCJwZXJtaXNzaW9uIiwidW5kZWZpbmVkIiwiam9pbiIsImdlbmVyYXRlUkZDODQxNCIsImlzc3VlciIsImF1dGhvcml6YXRpb25fZW5kcG9pbnQiLCJ0b2tlbl9lbmRwb2ludCIsInNjb3Blc19zdXBwb3J0ZWQiLCJyZXNwb25zZV90eXBlc19zdXBwb3J0ZWQiLCJncmFudF90eXBlc19zdXBwb3J0ZWQiLCJzZXJ2aWNlX2RvY3VtZW50YXRpb24iLCJjb2RlX2NoYWxsZW5nZV9tZXRob2RzX3N1cHBvcnRlZCIsImF1dGhvcml6YXRpb25fcmVzcG9uc2VfaXNzX3BhcmFtZXRlcl9zdXBwb3J0ZWQiLCJmYXN0aWZ5IiwicmVxdWVzdCIsInJlcGx5IiwiRXJyb3IiLCJoZWFkZXIiLCJyZXBseUh0bWwiLCJnZXRDb21tb25EYXRhIiwidHJhbnNhY3Rpb25JRCIsImNsaWVudE5hbWUiLCJjbGllbnRMb2dvIiwicG9zdCIsInJlZ2lzdGVyIiwidXNlIiwiYXV0aG9yaXplIiwiY29kZUNoYWxsZW5nZU1ldGhvZCIsImNsaWVudElEIiwiY2xpZW50VXJsIiwiTUlTU0tFWV9URVNUX0NIRUNLX0lQX1JBTkdFIiwibG9va3VwIiwiYWRkcmVzcyIsInJhbmdlIiwiY2xpZW50SW5mbyIsIlNldCIsInMiLCJsZW5ndGgiLCJlcnJvckhhbmRsZXIiLCJtb2RlIiwidXJsZW5jb2RlZCIsImV4dGVuZGVkIiwiZGVjaXNpb24iLCJjYW5jZWwiLCJsb2dpbl90b2tlbiIsImFsbCIsIl9yZXF1ZXN0IiwibWVzc2FnZSIsImtpbmQiLCJjcmVhdGVUb2tlblNlcnZlciIsInN0cmljdCJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxPQUFPQSxTQUFTLG9CQUFvQjtBQUVwQyxTQUFTQyxNQUFNLEVBQUVDLFVBQVUsUUFBUSxpQkFBaUI7QUFDcEQsWUFBWUMsZ0JBQWdCLG1CQUFtQjtBQUMvQyxPQUFPQyxvQkFBb0Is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