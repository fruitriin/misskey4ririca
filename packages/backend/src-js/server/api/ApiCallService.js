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
import * as fs from "node:fs";
import * as stream from "node:stream/promises";
import { Inject, Injectable } from "@nestjs/common";
import { DI } from "../../di-symbols.js";
import { getIpHash } from "../../misc/get-ip-hash.js";
import { createTemp } from "../../misc/create-temp.js";
import { bindThis } from "../../decorators.js";
import { RoleService } from "../../core/RoleService.js";
import { ApiError } from "./error.js";
import { RateLimiterService } from "./RateLimiterService.js";
import { ApiLoggerService } from "./ApiLoggerService.js";
import { AuthenticateService, AuthenticationError } from "./AuthenticateService.js";
const accessDenied = {
    message: 'Access denied.',
    code: 'ACCESS_DENIED',
    id: '56f35758-7dd5-468b-8439-5d6fb8ec9b8e'
};
export class ApiCallService {
    meta;
    config;
    userIpsRepository;
    authenticateService;
    rateLimiterService;
    roleService;
    apiLoggerService;
    logger;
    userIpHistories;
    userIpHistoriesClearIntervalId;
    Sentry = null;
    constructor(meta, config, userIpsRepository, authenticateService, rateLimiterService, roleService, apiLoggerService){
        this.meta = meta;
        this.config = config;
        this.userIpsRepository = userIpsRepository;
        this.authenticateService = authenticateService;
        this.rateLimiterService = rateLimiterService;
        this.roleService = roleService;
        this.apiLoggerService = apiLoggerService;
        this.logger = this.apiLoggerService.logger;
        this.userIpHistories = new Map();
        this.userIpHistoriesClearIntervalId = setInterval(()=>{
            this.userIpHistories.clear();
        }, 1000 * 60 * 60);
        if (this.config.sentryForBackend) {
            import("@sentry/node").then((Sentry)=>{
                this.Sentry = Sentry;
            });
        }
    }
    #sendApiError(reply, err) {
        let statusCode = err.httpStatusCode;
        if (err.httpStatusCode === 401) {
            reply.header('WWW-Authenticate', 'Bearer realm="Misskey"');
        } else if (err.code === 'RATE_LIMIT_EXCEEDED') {
            const info = err.info;
            const unixEpochInSeconds = Date.now();
            if (typeof info === 'object' && info && 'resetMs' in info && typeof info.resetMs === 'number') {
                const cooldownInSeconds = Math.ceil((info.resetMs - unixEpochInSeconds) / 1000);
                // もしかするとマイナスになる可能性がなくはないのでマイナスだったら0にしておく
                reply.header('Retry-After', Math.max(cooldownInSeconds, 0).toString(10));
            } else {
                this.logger.warn(`rate limit information has unexpected type ${typeof err.info?.reset}`);
            }
        } else if (err.kind === 'client') {
            reply.header('WWW-Authenticate', `Bearer realm="Misskey", error="invalid_request", error_description="${err.message}"`);
            statusCode = statusCode ?? 400;
        } else if (err.kind === 'permission') {
            // (ROLE_PERMISSION_DENIEDは関係ない)
            if (err.code === 'PERMISSION_DENIED') {
                reply.header('WWW-Authenticate', `Bearer realm="Misskey", error="insufficient_scope", error_description="${err.message}"`);
            }
            statusCode = statusCode ?? 403;
        } else if (!statusCode) {
            statusCode = 500;
        }
        this.send(reply, statusCode, err);
    }
    #sendAuthenticationError(reply, err) {
        if (err instanceof AuthenticationError) {
            const message = 'Authentication failed. Please ensure your token is correct.';
            reply.header('WWW-Authenticate', `Bearer realm="Misskey", error="invalid_token", error_description="${message}"`);
            this.send(reply, 401, new ApiError({
                message: 'Authentication failed. Please ensure your token is correct.',
                code: 'AUTHENTICATION_FAILED',
                id: 'b0a7f5f8-dc2f-4171-b91f-de88ad238e14'
            }));
        } else {
            this.send(reply, 500, new ApiError());
        }
    }
    #onExecError(ep, data, err, userId) {
        if (err instanceof ApiError || err instanceof AuthenticationError) {
            throw err;
        } else {
            const errId = randomUUID();
            this.logger.error(`Internal error occurred in ${ep.name}: ${err.message}`, {
                ep: ep.name,
                ps: data,
                e: {
                    message: err.message,
                    code: err.name,
                    stack: err.stack,
                    id: errId
                }
            });
            if (this.Sentry != null) {
                this.Sentry.captureMessage(`Internal error occurred in ${ep.name}: ${err.message}`, {
                    level: 'error',
                    user: {
                        id: userId
                    },
                    extra: {
                        ep: ep.name,
                        ps: data,
                        e: {
                            message: err.message,
                            code: err.name,
                            stack: err.stack,
                            id: errId
                        }
                    }
                });
            }
            throw new ApiError(null, {
                e: {
                    message: err.message,
                    code: err.name,
                    id: errId
                }
            });
        }
    }
    handleRequest(endpoint, request, reply) {
        const body = request.method === 'GET' ? request.query : request.body;
        // https://datatracker.ietf.org/doc/html/rfc6750.html#section-2.1 (case sensitive)
        const token = request.headers.authorization?.startsWith('Bearer ') ? request.headers.authorization.slice(7) : body?.['i'];
        if (token != null && typeof token !== 'string') {
            reply.code(400);
            return;
        }
        this.authenticateService.authenticate(token).then(([user, app])=>{
            this.call(endpoint, user, app, body, null, request).then((res)=>{
                if (request.method === 'GET' && endpoint.meta.cacheSec && !token && !user) {
                    reply.header('Cache-Control', `public, max-age=${endpoint.meta.cacheSec}`);
                }
                this.send(reply, res);
            }).catch((err)=>{
                this.#sendApiError(reply, err);
            });
            if (user) {
                this.logIp(request, user);
            }
        }).catch((err)=>{
            this.#sendAuthenticationError(reply, err);
        });
    }
    async handleMultipartRequest(endpoint, request, reply) {
        const multipartData = await request.file().catch(()=>{
        /* Fastify throws if the remote didn't send multipart data. Return 400 below. */ });
        if (multipartData == null) {
            reply.code(400);
            reply.send();
            return;
        }
        const [path, cleanup] = await createTemp();
        await stream.pipeline(multipartData.file, fs.createWriteStream(path));
        // ファイルサイズが制限を超えていた場合
        // なお truncated はストリームを読み切ってからでないと機能しないため、stream.pipeline より後にある必要がある
        if (multipartData.file.truncated) {
            cleanup();
            reply.code(413);
            reply.send();
            return;
        }
        const fields = {};
        for (const [k, v] of Object.entries(multipartData.fields)){
            fields[k] = typeof v === 'object' && 'value' in v ? v.value : undefined;
        }
        // https://datatracker.ietf.org/doc/html/rfc6750.html#section-2.1 (case sensitive)
        const token = request.headers.authorization?.startsWith('Bearer ') ? request.headers.authorization.slice(7) : fields['i'];
        if (token != null && typeof token !== 'string') {
            reply.code(400);
            return;
        }
        this.authenticateService.authenticate(token).then(([user, app])=>{
            this.call(endpoint, user, app, fields, {
                name: multipartData.filename,
                path: path
            }, request).then((res)=>{
                this.send(reply, res);
            }).catch((err)=>{
                this.#sendApiError(reply, err);
            });
            if (user) {
                this.logIp(request, user);
            }
        }).catch((err)=>{
            this.#sendAuthenticationError(reply, err);
        });
    }
    send(reply, x, y) {
        if (x == null) {
            reply.code(204);
            reply.send();
        } else if (typeof x === 'number' && y) {
            reply.code(x);
            reply.send({
                error: {
                    message: y.message,
                    code: y.code,
                    id: y.id,
                    kind: y.kind,
                    ...y.info ? {
                        info: y.info
                    } : {}
                }
            });
        } else {
            // 文字列を返す場合は、JSON.stringify通さないとJSONと認識されない
            reply.send(typeof x === 'string' ? JSON.stringify(x) : x);
        }
    }
    logIp(request, user) {
        if (!this.meta.enableIpLogging) return;
        const ip = request.ip;
        const ips = this.userIpHistories.get(user.id);
        if (ips == null || !ips.has(ip)) {
            if (ips == null) {
                this.userIpHistories.set(user.id, new Set([
                    ip
                ]));
            } else {
                ips.add(ip);
            }
            try {
                this.userIpsRepository.createQueryBuilder().insert().values({
                    createdAt: new Date(),
                    userId: user.id,
                    ip: ip
                }).orIgnore(true).execute();
            } catch  {}
        }
    }
    async call(ep, user, token, data, file, request) {
        const isSecure = user != null && token == null;
        if (ep.meta.secure && !isSecure) {
            throw new ApiError(accessDenied);
        }
        if (ep.meta.limit) {
            let limitActor = null;
            if (user) {
                limitActor = user.id;
            } else if (this.config.enableIpRateLimit) {
                if (process.env.NODE_ENV === 'production' && (request.ip === '::1' || request.ip === '127.0.0.1')) {
                    this.logger.warn('Recieved API request from localhost IP address for rate limiting in production environment. This is likely due to an improper trustProxy setting in the config file.');
                }
                limitActor = getIpHash(request.ip);
            }
            const limit = Object.assign({}, ep.meta.limit);
            if (limit.key == null) {
                limit.key = ep.name;
            }
            // TODO: 毎リクエスト計算するのもあれだしキャッシュしたい
            const factor = user ? (await this.roleService.getUserPolicies(user.id)).rateLimitFactor : 1;
            if (limitActor != null && factor > 0) {
                // Rate limit
                const rateLimit = await this.rateLimiterService.limit(limit, limitActor, factor);
                if (rateLimit != null) {
                    throw new ApiError({
                        message: 'Rate limit exceeded. Please try again later.',
                        code: 'RATE_LIMIT_EXCEEDED',
                        id: 'd5826d14-3982-4d2e-8011-b9e9f02499ef',
                        httpStatusCode: 429
                    }, rateLimit.info);
                }
            }
        }
        if (ep.meta.requireCredential || ep.meta.requireModerator || ep.meta.requireAdmin) {
            if (user == null) {
                throw new ApiError({
                    message: 'Credential required.',
                    code: 'CREDENTIAL_REQUIRED',
                    id: '1384574d-a912-4b81-8601-c7b1c4085df1',
                    httpStatusCode: 401
                });
            } else if (user.isSuspended) {
                throw new ApiError({
                    message: 'Your account has been suspended.',
                    code: 'YOUR_ACCOUNT_SUSPENDED',
                    kind: 'permission',
                    id: 'a8c724b3-6e9c-4b46-b1a8-bc3ed6258370'
                });
            }
        }
        if (ep.meta.prohibitMoved) {
            if (user?.movedToUri) {
                throw new ApiError({
                    message: 'You have moved your account.',
                    code: 'YOUR_ACCOUNT_MOVED',
                    kind: 'permission',
                    id: '56f20ec9-fd06-4fa5-841b-edd6d7d4fa31'
                });
            }
        }
        if ((ep.meta.requireModerator || ep.meta.requireAdmin) && this.meta.rootUserId !== user.id) {
            const myRoles = await this.roleService.getUserRoles(user.id);
            if (ep.meta.requireModerator && !myRoles.some((r)=>r.isModerator || r.isAdministrator)) {
                throw new ApiError({
                    message: 'You are not assigned to a moderator role.',
                    code: 'ROLE_PERMISSION_DENIED',
                    kind: 'permission',
                    id: 'd33d5333-db36-423d-a8f9-1a2b9549da41'
                });
            }
            if (ep.meta.requireAdmin && !myRoles.some((r)=>r.isAdministrator)) {
                throw new ApiError({
                    message: 'You are not assigned to an administrator role.',
                    code: 'ROLE_PERMISSION_DENIED',
                    kind: 'permission',
                    id: 'c3d38592-54c0-429d-be96-5636b0431a61'
                });
            }
        }
        if (ep.meta.requiredRolePolicy != null && this.meta.rootUserId !== user.id) {
            const myRoles = await this.roleService.getUserRoles(user.id);
            const policies = await this.roleService.getUserPolicies(user.id);
            if (!policies[ep.meta.requiredRolePolicy] && !myRoles.some((r)=>r.isAdministrator)) {
                throw new ApiError({
                    message: 'You are not assigned to a required role.',
                    code: 'ROLE_PERMISSION_DENIED',
                    kind: 'permission',
                    id: '7f86f06f-7e15-4057-8561-f4b6d4ac755a'
                });
            }
        }
        if (token && (ep.meta.kind && !token.permission.some((p)=>p === ep.meta.kind) || !ep.meta.kind && (ep.meta.requireCredential || ep.meta.requireModerator || ep.meta.requireAdmin))) {
            throw new ApiError({
                message: 'Your app does not have the necessary permissions to use this endpoint.',
                code: 'PERMISSION_DENIED',
                kind: 'permission',
                id: '1370e5b7-d4eb-4566-bb1d-7748ee6a1838'
            });
        }
        // Cast non JSON input
        if ((ep.meta.requireFile || request.method === 'GET') && ep.params.properties) {
            for (const k of Object.keys(ep.params.properties)){
                const param = ep.params.properties[k];
                if ([
                    'boolean',
                    'number',
                    'integer'
                ].includes(param.type ?? '') && typeof data[k] === 'string') {
                    try {
                        data[k] = JSON.parse(data[k]);
                    } catch (_) {
                        throw new ApiError({
                            message: 'Invalid param.',
                            code: 'INVALID_PARAM',
                            id: '0b5f1631-7c1a-41a6-b399-cce335f34d85'
                        }, {
                            param: k,
                            reason: `cannot cast to ${param.type}`
                        });
                    }
                }
            }
        }
        // API invoking
        if (this.Sentry != null) {
            return await this.Sentry.startSpan({
                name: 'API: ' + ep.name
            }, ()=>ep.exec(data, user, token, file, request.ip, request.headers).catch((err)=>this.#onExecError(ep, data, err, user?.id)));
        } else {
            return await ep.exec(data, user, token, file, request.ip, request.headers).catch((err)=>this.#onExecError(ep, data, err, user?.id));
        }
    }
    dispose() {
        clearInterval(this.userIpHistoriesClearIntervalId);
    }
    onApplicationShutdown(signal) {
        this.dispose();
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        typeof FastifyRequest === "undefined" ? Object : FastifyRequest,
        typeof FastifyReply === "undefined" ? Object : FastifyReply
    ]),
    _ts_metadata("design:returntype", void 0)
], ApiCallService.prototype, "handleRequest", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        typeof FastifyRequest === "undefined" ? Object : FastifyRequest,
        typeof FastifyReply === "undefined" ? Object : FastifyReply
    ]),
    _ts_metadata("design:returntype", Promise)
], ApiCallService.prototype, "handleMultipartRequest", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof FastifyReply === "undefined" ? Object : FastifyReply,
        Object,
        typeof ApiError === "undefined" ? Object : ApiError
    ]),
    _ts_metadata("design:returntype", void 0)
], ApiCallService.prototype, "send", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof FastifyRequest === "undefined" ? Object : FastifyRequest,
        typeof MiLocalUser === "undefined" ? Object : MiLocalUser
    ]),
    _ts_metadata("design:returntype", void 0)
], ApiCallService.prototype, "logIp", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        Object,
        Object,
        Object,
        Object,
        typeof FastifyRequest === "undefined" ? Object : FastifyRequest
    ]),
    _ts_metadata("design:returntype", Promise)
], ApiCallService.prototype, "call", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", []),
    _ts_metadata("design:returntype", void 0)
], ApiCallService.prototype, "dispose", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object
    ]),
    _ts_metadata("design:returntype", void 0)
], ApiCallService.prototype, "onApplicationShutdown", null);
ApiCallService = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.meta)),
    _ts_param(1, Inject(DI.config)),
    _ts_param(2, Inject(DI.userIpsRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiMeta === "undefined" ? Object : MiMeta,
        typeof Config === "undefined" ? Object : Config,
        typeof UserIpsRepository === "undefined" ? Object : UserIpsRepository,
        typeof AuthenticateService === "undefined" ? Object : AuthenticateService,
        typeof RateLimiterService === "undefined" ? Object : RateLimiterService,
        typeof RoleService === "undefined" ? Object : RoleService,
        typeof ApiLoggerService === "undefined" ? Object : ApiLoggerService
    ])
], ApiCallService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL0FwaUNhbGxTZXJ2aWNlLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyByYW5kb21VVUlEIH0gZnJvbSAnbm9kZTpjcnlwdG8nO1xuaW1wb3J0ICogYXMgZnMgZnJvbSAnbm9kZTpmcyc7XG5pbXBvcnQgKiBhcyBzdHJlYW0gZnJvbSAnbm9kZTpzdHJlYW0vcHJvbWlzZXMnO1xuaW1wb3J0IHsgSW5qZWN0LCBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuaW1wb3J0IHsgZ2V0SXBIYXNoIH0gZnJvbSAnQC9taXNjL2dldC1pcC1oYXNoLmpzJztcbmltcG9ydCB0eXBlIHsgTWlMb2NhbFVzZXIsIE1pVXNlciB9IGZyb20gJ0AvbW9kZWxzL1VzZXIuanMnO1xuaW1wb3J0IHR5cGUgeyBNaUFjY2Vzc1Rva2VuIH0gZnJvbSAnQC9tb2RlbHMvQWNjZXNzVG9rZW4uanMnO1xuaW1wb3J0IHR5cGUgTG9nZ2VyIGZyb20gJ0AvbG9nZ2VyLmpzJztcbmltcG9ydCB0eXBlIHsgTWlNZXRhLCBVc2VySXBzUmVwb3NpdG9yeSB9IGZyb20gJ0AvbW9kZWxzL18uanMnO1xuaW1wb3J0IHsgY3JlYXRlVGVtcCB9IGZyb20gJ0AvbWlzYy9jcmVhdGUtdGVtcC5qcyc7XG5pbXBvcnQgeyBiaW5kVGhpcyB9IGZyb20gJ0AvZGVjb3JhdG9ycy5qcyc7XG5pbXBvcnQgeyBSb2xlU2VydmljZSB9IGZyb20gJ0AvY29yZS9Sb2xlU2VydmljZS5qcyc7XG5pbXBvcnQgdHlwZSB7IENvbmZpZyB9IGZyb20gJ0AvY29uZmlnLmpzJztcbmltcG9ydCB7IEFwaUVycm9yIH0gZnJvbSAnLi9lcnJvci5qcyc7XG5pbXBvcnQgeyBSYXRlTGltaXRlclNlcnZpY2UgfSBmcm9tICcuL1JhdGVMaW1pdGVyU2VydmljZS5qcyc7XG5pbXBvcnQgeyBBcGlMb2dnZXJTZXJ2aWNlIH0gZnJvbSAnLi9BcGlMb2dnZXJTZXJ2aWNlLmpzJztcbmltcG9ydCB7IEF1dGhlbnRpY2F0ZVNlcnZpY2UsIEF1dGhlbnRpY2F0aW9uRXJyb3IgfSBmcm9tICcuL0F1dGhlbnRpY2F0ZVNlcnZpY2UuanMnO1xuaW1wb3J0IHR5cGUgeyBGYXN0aWZ5UmVxdWVzdCwgRmFzdGlmeVJlcGx5IH0gZnJvbSAnZmFzdGlmeSc7XG5pbXBvcnQgdHlwZSB7IE9uQXBwbGljYXRpb25TaHV0ZG93biB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB0eXBlIHsgSUVuZHBvaW50TWV0YSwgSUVuZHBvaW50IH0gZnJvbSAnLi9lbmRwb2ludHMuanMnO1xuXG5jb25zdCBhY2Nlc3NEZW5pZWQgPSB7XG5cdG1lc3NhZ2U6ICdBY2Nlc3MgZGVuaWVkLicsXG5cdGNvZGU6ICdBQ0NFU1NfREVOSUVEJyxcblx0aWQ6ICc1NmYzNTc1OC03ZGQ1LTQ2OGItODQzOS01ZDZmYjhlYzliOGUnLFxufTtcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGNsYXNzIEFwaUNhbGxTZXJ2aWNlIGltcGxlbWVudHMgT25BcHBsaWNhdGlvblNodXRkb3duIHtcblx0cHJpdmF0ZSBsb2dnZXI6IExvZ2dlcjtcblx0cHJpdmF0ZSB1c2VySXBIaXN0b3JpZXM6IE1hcDxNaVVzZXJbJ2lkJ10sIFNldDxzdHJpbmc+Pjtcblx0cHJpdmF0ZSB1c2VySXBIaXN0b3JpZXNDbGVhckludGVydmFsSWQ6IE5vZGVKUy5UaW1lb3V0O1xuXHRwcml2YXRlIFNlbnRyeTogdHlwZW9mIGltcG9ydCgnQHNlbnRyeS9ub2RlJykgfCBudWxsID0gbnVsbDtcblxuXHRjb25zdHJ1Y3Rvcihcblx0XHRASW5qZWN0KERJLm1ldGEpXG5cdFx0cHJpdmF0ZSBtZXRhOiBNaU1ldGEsXG5cblx0XHRASW5qZWN0KERJLmNvbmZpZylcblx0XHRwcml2YXRlIGNvbmZpZzogQ29uZmlnLFxuXG5cdFx0QEluamVjdChESS51c2VySXBzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIHVzZXJJcHNSZXBvc2l0b3J5OiBVc2VySXBzUmVwb3NpdG9yeSxcblxuXHRcdHByaXZhdGUgYXV0aGVudGljYXRlU2VydmljZTogQXV0aGVudGljYXRlU2VydmljZSxcblx0XHRwcml2YXRlIHJhdGVMaW1pdGVyU2VydmljZTogUmF0ZUxpbWl0ZXJTZXJ2aWNlLFxuXHRcdHByaXZhdGUgcm9sZVNlcnZpY2U6IFJvbGVTZXJ2aWNlLFxuXHRcdHByaXZhdGUgYXBpTG9nZ2VyU2VydmljZTogQXBpTG9nZ2VyU2VydmljZSxcblx0KSB7XG5cdFx0dGhpcy5sb2dnZXIgPSB0aGlzLmFwaUxvZ2dlclNlcnZpY2UubG9nZ2VyO1xuXHRcdHRoaXMudXNlcklwSGlzdG9yaWVzID0gbmV3IE1hcDxNaVVzZXJbJ2lkJ10sIFNldDxzdHJpbmc+PigpO1xuXG5cdFx0dGhpcy51c2VySXBIaXN0b3JpZXNDbGVhckludGVydmFsSWQgPSBzZXRJbnRlcnZhbCgoKSA9PiB7XG5cdFx0XHR0aGlzLnVzZXJJcEhpc3Rvcmllcy5jbGVhcigpO1xuXHRcdH0sIDEwMDAgKiA2MCAqIDYwKTtcblxuXHRcdGlmICh0aGlzLmNvbmZpZy5zZW50cnlGb3JCYWNrZW5kKSB7XG5cdFx0XHRpbXBvcnQoJ0BzZW50cnkvbm9kZScpLnRoZW4oKFNlbnRyeSkgPT4ge1xuXHRcdFx0XHR0aGlzLlNlbnRyeSA9IFNlbnRyeTtcblx0XHRcdH0pO1xuXHRcdH1cblx0fVxuXG5cdCNzZW5kQXBpRXJyb3IocmVwbHk6IEZhc3RpZnlSZXBseSwgZXJyOiBBcGlFcnJvcik6IHZvaWQge1xuXHRcdGxldCBzdGF0dXNDb2RlID0gZXJyLmh0dHBTdGF0dXNDb2RlO1xuXHRcdGlmIChlcnIuaHR0cFN0YXR1c0NvZGUgPT09IDQwMSkge1xuXHRcdFx0cmVwbHkuaGVhZGVyKCdXV1ctQXV0aGVudGljYXRlJywgJ0JlYXJlciByZWFsbT1cIk1pc3NrZXlcIicpO1xuXHRcdH0gZWxzZSBpZiAoZXJyLmNvZGUgPT09ICdSQVRFX0xJTUlUX0VYQ0VFREVEJykge1xuXHRcdFx0Y29uc3QgaW5mbzogdW5rbm93biA9IGVyci5pbmZvO1xuXHRcdFx0Y29uc3QgdW5peEVwb2NoSW5TZWNvbmRzID0gRGF0ZS5ub3coKTtcblx0XHRcdGlmICh0eXBlb2YoaW5mbykgPT09ICdvYmplY3QnICYmIGluZm8gJiYgJ3Jlc2V0TXMnIGluIGluZm8gJiYgdHlwZW9mKGluZm8ucmVzZXRNcykgPT09ICdudW1iZXInKSB7XG5cdFx0XHRcdGNvbnN0IGNvb2xkb3duSW5TZWNvbmRzID0gTWF0aC5jZWlsKChpbmZvLnJlc2V0TXMgLSB1bml4RXBvY2hJblNlY29uZHMpIC8gMTAwMCk7XG5cdFx0XHRcdC8vIOOCguOBl+OBi+OBmeOCi+OBqOODnuOCpOODiuOCueOBq+OBquOCi+WPr+iDveaAp+OBjOOBquOBj+OBr+OBquOBhOOBruOBp+ODnuOCpOODiuOCueOBoOOBo+OBn+OCiTDjgavjgZfjgabjgYrjgY9cblx0XHRcdFx0cmVwbHkuaGVhZGVyKCdSZXRyeS1BZnRlcicsIE1hdGgubWF4KGNvb2xkb3duSW5TZWNvbmRzLCAwKS50b1N0cmluZygxMCkpO1xuXHRcdFx0fSBlbHNlIHtcblx0XHRcdFx0dGhpcy5sb2dnZXIud2FybihgcmF0ZSBsaW1pdCBpbmZvcm1hdGlvbiBoYXMgdW5leHBlY3RlZCB0eXBlICR7dHlwZW9mKGVyci5pbmZvPy5yZXNldCl9YCk7XG5cdFx0XHR9XG5cdFx0fSBlbHNlIGlmIChlcnIua2luZCA9PT0gJ2NsaWVudCcpIHtcblx0XHRcdHJlcGx5LmhlYWRlcignV1dXLUF1dGhlbnRpY2F0ZScsIGBCZWFyZXIgcmVhbG09XCJNaXNza2V5XCIsIGVycm9yPVwiaW52YWxpZF9yZXF1ZXN0XCIsIGVycm9yX2Rlc2NyaXB0aW9uPVwiJHtlcnIubWVzc2FnZX1cImApO1xuXHRcdFx0c3RhdHVzQ29kZSA9IHN0YXR1c0NvZGUgPz8gNDAwO1xuXHRcdH0gZWxzZSBpZiAoZXJyLmtpbmQgPT09ICdwZXJtaXNzaW9uJykge1xuXHRcdFx0Ly8gKFJPTEVfUEVSTUlTU0lPTl9ERU5JRUTjga/plqLkv4LjgarjgYQpXG5cdFx0XHRpZiAoZXJyLmNvZGUgPT09ICdQRVJNSVNTSU9OX0RFTklFRCcpIHtcblx0XHRcdFx0cmVwbHkuaGVhZGVyKCdXV1ctQXV0aGVudGljYXRlJywgYEJlYXJlciByZWFsbT1cIk1pc3NrZXlcIiwgZXJyb3I9XCJpbnN1ZmZpY2llbnRfc2NvcGVcIiwgZXJyb3JfZGVzY3JpcHRpb249XCIke2Vyci5tZXNzYWdlfVwiYCk7XG5cdFx0XHR9XG5cdFx0XHRzdGF0dXNDb2RlID0gc3RhdHVzQ29kZSA/PyA0MDM7XG5cdFx0fSBlbHNlIGlmICghc3RhdHVzQ29kZSkge1xuXHRcdFx0c3RhdHVzQ29kZSA9IDUwMDtcblx0XHR9XG5cdFx0dGhpcy5zZW5kKHJlcGx5LCBzdGF0dXNDb2RlLCBlcnIpO1xuXHR9XG5cblx0I3NlbmRBdXRoZW50aWNhdGlvbkVycm9yKHJlcGx5OiBGYXN0aWZ5UmVwbHksIGVycjogdW5rbm93bik6IHZvaWQge1xuXHRcdGlmIChlcnIgaW5zdGFuY2VvZiBBdXRoZW50aWNhdGlvbkVycm9yKSB7XG5cdFx0XHRjb25zdCBtZXNzYWdlID0gJ0F1dGhlbnRpY2F0aW9uIGZhaWxlZC4gUGxlYXNlIGVuc3VyZSB5b3VyIHRva2VuIGlzIGNvcnJlY3QuJztcblx0XHRcdHJlcGx5LmhlYWRlcignV1dXLUF1dGhlbnRpY2F0ZScsIGBCZWFyZXIgcmVhbG09XCJNaXNza2V5XCIsIGVycm9yPVwiaW52YWxpZF90b2tlblwiLCBlcnJvcl9kZXNjcmlwdGlvbj1cIiR7bWVzc2FnZX1cImApO1xuXHRcdFx0dGhpcy5zZW5kKHJlcGx5LCA0MDEsIG5ldyBBcGlFcnJvcih7XG5cdFx0XHRcdG1lc3NhZ2U6ICdBdXRoZW50aWNhdGlvbiBmYWlsZWQuIFBsZWFzZSBlbnN1cmUgeW91ciB0b2tlbiBpcyBjb3JyZWN0LicsXG5cdFx0XHRcdGNvZGU6ICdBVVRIRU5USUNBVElPTl9GQUlMRUQnLFxuXHRcdFx0XHRpZDogJ2IwYTdmNWY4LWRjMmYtNDE3MS1iOTFmLWRlODhhZDIzOGUxNCcsXG5cdFx0XHR9KSk7XG5cdFx0fSBlbHNlIHtcblx0XHRcdHRoaXMuc2VuZChyZXBseSwgNTAwLCBuZXcgQXBpRXJyb3IoKSk7XG5cdFx0fVxuXHR9XG5cblx0I29uRXhlY0Vycm9yKGVwOiBJRW5kcG9pbnQsIGRhdGE6IGFueSwgZXJyOiBFcnJvciwgdXNlcklkPzogTWlVc2VyWydpZCddKTogdm9pZCB7XG5cdFx0aWYgKGVyciBpbnN0YW5jZW9mIEFwaUVycm9yIHx8IGVyciBpbnN0YW5jZW9mIEF1dGhlbnRpY2F0aW9uRXJyb3IpIHtcblx0XHRcdHRocm93IGVycjtcblx0XHR9IGVsc2Uge1xuXHRcdFx0Y29uc3QgZXJySWQgPSByYW5kb21VVUlEKCk7XG5cdFx0XHR0aGlzLmxvZ2dlci5lcnJvcihgSW50ZXJuYWwgZXJyb3Igb2NjdXJyZWQgaW4gJHtlcC5uYW1lfTogJHtlcnIubWVzc2FnZX1gLCB7XG5cdFx0XHRcdGVwOiBlcC5uYW1lLFxuXHRcdFx0XHRwczogZGF0YSxcblx0XHRcdFx0ZToge1xuXHRcdFx0XHRcdG1lc3NhZ2U6IGVyci5tZXNzYWdlLFxuXHRcdFx0XHRcdGNvZGU6IGVyci5uYW1lLFxuXHRcdFx0XHRcdHN0YWNrOiBlcnIuc3RhY2ssXG5cdFx0XHRcdFx0aWQ6IGVycklkLFxuXHRcdFx0XHR9LFxuXHRcdFx0fSk7XG5cblx0XHRcdGlmICh0aGlzLlNlbnRyeSAhPSBudWxsKSB7XG5cdFx0XHRcdHRoaXMuU2VudHJ5LmNhcHR1cmVNZXNzYWdlKGBJbnRlcm5hbCBlcnJvciBvY2N1cnJlZCBpbiAke2VwLm5hbWV9OiAke2Vyci5tZXNzYWdlfWAsIHtcblx0XHRcdFx0XHRsZXZlbDogJ2Vycm9yJyxcblx0XHRcdFx0XHR1c2VyOiB7XG5cdFx0XHRcdFx0XHRpZDogdXNlcklkLFxuXHRcdFx0XHRcdH0sXG5cdFx0XHRcdFx0ZXh0cmE6IHtcblx0XHRcdFx0XHRcdGVwOiBlcC5uYW1lLFxuXHRcdFx0XHRcdFx0cHM6IGRhdGEsXG5cdFx0XHRcdFx0XHRlOiB7XG5cdFx0XHRcdFx0XHRcdG1lc3NhZ2U6IGVyci5tZXNzYWdlLFxuXHRcdFx0XHRcdFx0XHRjb2RlOiBlcnIubmFtZSxcblx0XHRcdFx0XHRcdFx0c3RhY2s6IGVyci5zdGFjayxcblx0XHRcdFx0XHRcdFx0aWQ6IGVycklkLFxuXHRcdFx0XHRcdFx0fSxcblx0XHRcdFx0XHR9LFxuXHRcdFx0XHR9KTtcblx0XHRcdH1cblxuXHRcdFx0dGhyb3cgbmV3IEFwaUVycm9yKG51bGwsIHtcblx0XHRcdFx0ZToge1xuXHRcdFx0XHRcdG1lc3NhZ2U6IGVyci5tZXNzYWdlLFxuXHRcdFx0XHRcdGNvZGU6IGVyci5uYW1lLFxuXHRcdFx0XHRcdGlkOiBlcnJJZCxcblx0XHRcdFx0fSxcblx0XHRcdH0pO1xuXHRcdH1cblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgaGFuZGxlUmVxdWVzdChcblx0XHRlbmRwb2ludDogSUVuZHBvaW50ICYgeyBleGVjOiBhbnkgfSxcblx0XHRyZXF1ZXN0OiBGYXN0aWZ5UmVxdWVzdDx7IEJvZHk6IFJlY29yZDxzdHJpbmcsIHVua25vd24+IHwgdW5kZWZpbmVkLCBRdWVyeXN0cmluZzogUmVjb3JkPHN0cmluZywgdW5rbm93bj4gfT4sXG5cdFx0cmVwbHk6IEZhc3RpZnlSZXBseSxcblx0KTogdm9pZCB7XG5cdFx0Y29uc3QgYm9keSA9IHJlcXVlc3QubWV0aG9kID09PSAnR0VUJ1xuXHRcdFx0PyByZXF1ZXN0LnF1ZXJ5XG5cdFx0XHQ6IHJlcXVlc3QuYm9keTtcblxuXHRcdC8vIGh0dHBzOi8vZGF0YXRyYWNrZXIuaWV0Zi5vcmcvZG9jL2h0bWwvcmZjNjc1MC5odG1sI3NlY3Rpb24tMi4xIChjYXNlIHNlbnNpdGl2ZSlcblx0XHRjb25zdCB0b2tlbiA9IHJlcXVlc3QuaGVhZGVycy5hdXRob3JpemF0aW9uPy5zdGFydHNXaXRoKCdCZWFyZXIgJylcblx0XHRcdD8gcmVxdWVzdC5oZWFkZXJzLmF1dGhvcml6YXRpb24uc2xpY2UoNylcblx0XHRcdDogYm9keT8uWydpJ107XG5cdFx0aWYgKHRva2VuICE9IG51bGwgJiYgdHlwZW9mIHRva2VuICE9PSAnc3RyaW5nJykge1xuXHRcdFx0cmVwbHkuY29kZSg0MDApO1xuXHRcdFx0cmV0dXJuO1xuXHRcdH1cblx0XHR0aGlzLmF1dGhlbnRpY2F0ZVNlcnZpY2UuYXV0aGVudGljYXRlKHRva2VuKS50aGVuKChbdXNlciwgYXBwXSkgPT4ge1xuXHRcdFx0dGhpcy5jYWxsKGVuZHBvaW50LCB1c2VyLCBhcHAsIGJvZHksIG51bGwsIHJlcXVlc3QpLnRoZW4oKHJlcykgPT4ge1xuXHRcdFx0XHRpZiAocmVxdWVzdC5tZXRob2QgPT09ICdHRVQnICYmIGVuZHBvaW50Lm1ldGEuY2FjaGVTZWMgJiYgIXRva2VuICYmICF1c2VyKSB7XG5cdFx0XHRcdFx0cmVwbHkuaGVhZGVyKCdDYWNoZS1Db250cm9sJywgYHB1YmxpYywgbWF4LWFnZT0ke2VuZHBvaW50Lm1ldGEuY2FjaGVTZWN9YCk7XG5cdFx0XHRcdH1cblx0XHRcdFx0dGhpcy5zZW5kKHJlcGx5LCByZXMpO1xuXHRcdFx0fSkuY2F0Y2goKGVycjogQXBpRXJyb3IpID0+IHtcblx0XHRcdFx0dGhpcy4jc2VuZEFwaUVycm9yKHJlcGx5LCBlcnIpO1xuXHRcdFx0fSk7XG5cblx0XHRcdGlmICh1c2VyKSB7XG5cdFx0XHRcdHRoaXMubG9nSXAocmVxdWVzdCwgdXNlcik7XG5cdFx0XHR9XG5cdFx0fSkuY2F0Y2goZXJyID0+IHtcblx0XHRcdHRoaXMuI3NlbmRBdXRoZW50aWNhdGlvbkVycm9yKHJlcGx5LCBlcnIpO1xuXHRcdH0pO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyBoYW5kbGVNdWx0aXBhcnRSZXF1ZXN0KFxuXHRcdGVuZHBvaW50OiBJRW5kcG9pbnQgJiB7IGV4ZWM6IGFueSB9LFxuXHRcdHJlcXVlc3Q6IEZhc3RpZnlSZXF1ZXN0PHsgQm9keTogUmVjb3JkPHN0cmluZywgdW5rbm93bj4sIFF1ZXJ5c3RyaW5nOiBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB9Pixcblx0XHRyZXBseTogRmFzdGlmeVJlcGx5LFxuXHQpOiBQcm9taXNlPHZvaWQ+IHtcblx0XHRjb25zdCBtdWx0aXBhcnREYXRhID0gYXdhaXQgcmVxdWVzdC5maWxlKCkuY2F0Y2goKCkgPT4ge1xuXHRcdFx0LyogRmFzdGlmeSB0aHJvd3MgaWYgdGhlIHJlbW90ZSBkaWRuJ3Qgc2VuZCBtdWx0aXBhcnQgZGF0YS4gUmV0dXJuIDQwMCBiZWxvdy4gKi9cblx0XHR9KTtcblx0XHRpZiAobXVsdGlwYXJ0RGF0YSA9PSBudWxsKSB7XG5cdFx0XHRyZXBseS5jb2RlKDQwMCk7XG5cdFx0XHRyZXBseS5zZW5kKCk7XG5cdFx0XHRyZXR1cm47XG5cdFx0fVxuXG5cdFx0Y29uc3QgW3BhdGgsIGNsZWFudXBdID0gYXdhaXQgY3JlYXRlVGVtcCgpO1xuXHRcdGF3YWl0IHN0cmVhbS5waXBlbGluZShtdWx0aXBhcnREYXRhLmZpbGUsIGZzLmNyZWF0ZVdyaXRlU3RyZWFtKHBhdGgpKTtcblxuXHRcdC8vIOODleOCoeOCpOODq+OCteOCpOOCuuOBjOWItumZkOOCkui2heOBiOOBpuOBhOOBn+WgtOWQiFxuXHRcdC8vIOOBquOBiiB0cnVuY2F0ZWQg44Gv44K544OI44Oq44O844Og44KS6Kqt44G/5YiH44Gj44Gm44GL44KJ44Gn44Gq44GE44Go5qmf6IO944GX44Gq44GE44Gf44KB44CBc3RyZWFtLnBpcGVsaW5lIOOCiOOCiuW+jOOBq+OBguOCi+W/heimgeOBjOOBguOCi1xuXHRcdGlmIChtdWx0aXBhcnREYXRhLmZpbGUudHJ1bmNhdGVkKSB7XG5cdFx0XHRjbGVhbnVwKCk7XG5cdFx0XHRyZXBseS5jb2RlKDQxMyk7XG5cdFx0XHRyZXBseS5zZW5kKCk7XG5cdFx0XHRyZXR1cm47XG5cdFx0fVxuXG5cdFx0Y29uc3QgZmllbGRzID0ge30gYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj47XG5cdFx0Zm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMobXVsdGlwYXJ0RGF0YS5maWVsZHMpKSB7XG5cdFx0XHRmaWVsZHNba10gPSB0eXBlb2YgdiA9PT0gJ29iamVjdCcgJiYgJ3ZhbHVlJyBpbiB2ID8gdi52YWx1ZSA6IHVuZGVmaW5lZDtcblx0XHR9XG5cblx0XHQvLyBodHRwczovL2RhdGF0cmFja2VyLmlldGYub3JnL2RvYy9odG1sL3JmYzY3NTAuaHRtbCNzZWN0aW9uLTIuMSAoY2FzZSBzZW5zaXRpdmUpXG5cdFx0Y29uc3QgdG9rZW4gPSByZXF1ZXN0LmhlYWRlcnMuYXV0aG9yaXphdGlvbj8uc3RhcnRzV2l0aCgnQmVhcmVyICcpXG5cdFx0XHQ/IHJlcXVlc3QuaGVhZGVycy5hdXRob3JpemF0aW9uLnNsaWNlKDcpXG5cdFx0XHQ6IGZpZWxkc1snaSddO1xuXHRcdGlmICh0b2tlbiAhPSBudWxsICYmIHR5cGVvZiB0b2tlbiAhPT0gJ3N0cmluZycpIHtcblx0XHRcdHJlcGx5LmNvZGUoNDAwKTtcblx0XHRcdHJldHVybjtcblx0XHR9XG5cdFx0dGhpcy5hdXRoZW50aWNhdGVTZXJ2aWNlLmF1dGhlbnRpY2F0ZSh0b2tlbikudGhlbigoW3VzZXIsIGFwcF0pID0+IHtcblx0XHRcdHRoaXMuY2FsbChlbmRwb2ludCwgdXNlciwgYXBwLCBmaWVsZHMsIHtcblx0XHRcdFx0bmFtZTogbXVsdGlwYXJ0RGF0YS5maWxlbmFtZSxcblx0XHRcdFx0cGF0aDogcGF0aCxcblx0XHRcdH0sIHJlcXVlc3QpLnRoZW4oKHJlcykgPT4ge1xuXHRcdFx0XHR0aGlzLnNlbmQocmVwbHksIHJlcyk7XG5cdFx0XHR9KS5jYXRjaCgoZXJyOiBBcGlFcnJvcikgPT4ge1xuXHRcdFx0XHR0aGlzLiNzZW5kQXBpRXJyb3IocmVwbHksIGVycik7XG5cdFx0XHR9KTtcblxuXHRcdFx0aWYgKHVzZXIpIHtcblx0XHRcdFx0dGhpcy5sb2dJcChyZXF1ZXN0LCB1c2VyKTtcblx0XHRcdH1cblx0XHR9KS5jYXRjaChlcnIgPT4ge1xuXHRcdFx0dGhpcy4jc2VuZEF1dGhlbnRpY2F0aW9uRXJyb3IocmVwbHksIGVycik7XG5cdFx0fSk7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHJpdmF0ZSBzZW5kKHJlcGx5OiBGYXN0aWZ5UmVwbHksIHg/OiBhbnksIHk/OiBBcGlFcnJvcikge1xuXHRcdGlmICh4ID09IG51bGwpIHtcblx0XHRcdHJlcGx5LmNvZGUoMjA0KTtcblx0XHRcdHJlcGx5LnNlbmQoKTtcblx0XHR9IGVsc2UgaWYgKHR5cGVvZiB4ID09PSAnbnVtYmVyJyAmJiB5KSB7XG5cdFx0XHRyZXBseS5jb2RlKHgpO1xuXHRcdFx0cmVwbHkuc2VuZCh7XG5cdFx0XHRcdGVycm9yOiB7XG5cdFx0XHRcdFx0bWVzc2FnZTogeSEubWVzc2FnZSxcblx0XHRcdFx0XHRjb2RlOiB5IS5jb2RlLFxuXHRcdFx0XHRcdGlkOiB5IS5pZCxcblx0XHRcdFx0XHRraW5kOiB5IS5raW5kLFxuXHRcdFx0XHRcdC4uLih5IS5pbmZvID8geyBpbmZvOiB5IS5pbmZvIH0gOiB7fSksXG5cdFx0XHRcdH0sXG5cdFx0XHR9KTtcblx0XHR9IGVsc2Uge1xuXHRcdFx0Ly8g5paH5a2X5YiX44KS6L+U44GZ5aC05ZCI44Gv44CBSlNPTi5zdHJpbmdpZnnpgJrjgZXjgarjgYTjgahKU09O44Go6KqN6K2Y44GV44KM44Gq44GEXG5cdFx0XHRyZXBseS5zZW5kKHR5cGVvZiB4ID09PSAnc3RyaW5nJyA/IEpTT04uc3RyaW5naWZ5KHgpIDogeCk7XG5cdFx0fVxuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHByaXZhdGUgbG9nSXAocmVxdWVzdDogRmFzdGlmeVJlcXVlc3QsIHVzZXI6IE1pTG9jYWxVc2VyKSB7XG5cdFx0aWYgKCF0aGlzLm1ldGEuZW5hYmxlSXBMb2dnaW5nKSByZXR1cm47XG5cdFx0Y29uc3QgaXAgPSByZXF1ZXN0LmlwO1xuXHRcdGNvbnN0IGlwcyA9IHRoaXMudXNlcklwSGlzdG9yaWVzLmdldCh1c2VyLmlkKTtcblx0XHRpZiAoaXBzID09IG51bGwgfHwgIWlwcy5oYXMoaXApKSB7XG5cdFx0XHRpZiAoaXBzID09IG51bGwpIHtcblx0XHRcdFx0dGhpcy51c2VySXBIaXN0b3JpZXMuc2V0KHVzZXIuaWQsIG5ldyBTZXQoW2lwXSkpO1xuXHRcdFx0fSBlbHNlIHtcblx0XHRcdFx0aXBzLmFkZChpcCk7XG5cdFx0XHR9XG5cblx0XHRcdHRyeSB7XG5cdFx0XHRcdHRoaXMudXNlcklwc1JlcG9zaXRvcnkuY3JlYXRlUXVlcnlCdWlsZGVyKCkuaW5zZXJ0KCkudmFsdWVzKHtcblx0XHRcdFx0XHRjcmVhdGVkQXQ6IG5ldyBEYXRlKCksXG5cdFx0XHRcdFx0dXNlcklkOiB1c2VyLmlkLFxuXHRcdFx0XHRcdGlwOiBpcCxcblx0XHRcdFx0fSkub3JJZ25vcmUodHJ1ZSkuZXhlY3V0ZSgpO1xuXHRcdFx0fSBjYXRjaCB7XG5cdFx0XHR9XG5cdFx0fVxuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHByaXZhdGUgYXN5bmMgY2FsbChcblx0XHRlcDogSUVuZHBvaW50ICYgeyBleGVjOiBhbnkgfSxcblx0XHR1c2VyOiBNaUxvY2FsVXNlciB8IG51bGwgfCB1bmRlZmluZWQsXG5cdFx0dG9rZW46IE1pQWNjZXNzVG9rZW4gfCBudWxsIHwgdW5kZWZpbmVkLFxuXHRcdGRhdGE6IGFueSxcblx0XHRmaWxlOiB7XG5cdFx0XHRuYW1lOiBzdHJpbmc7XG5cdFx0XHRwYXRoOiBzdHJpbmc7XG5cdFx0fSB8IG51bGwsXG5cdFx0cmVxdWVzdDogRmFzdGlmeVJlcXVlc3Q8eyBCb2R5OiBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB8IHVuZGVmaW5lZCwgUXVlcnlzdHJpbmc6IFJlY29yZDxzdHJpbmcsIHVua25vd24+IH0+LFxuXHQpIHtcblx0XHRjb25zdCBpc1NlY3VyZSA9IHVzZXIgIT0gbnVsbCAmJiB0b2tlbiA9PSBudWxsO1xuXG5cdFx0aWYgKGVwLm1ldGEuc2VjdXJlICYmICFpc1NlY3VyZSkge1xuXHRcdFx0dGhyb3cgbmV3IEFwaUVycm9yKGFjY2Vzc0RlbmllZCk7XG5cdFx0fVxuXG5cdFx0aWYgKGVwLm1ldGEubGltaXQpIHtcblx0XHRcdGxldCBsaW1pdEFjdG9yOiBzdHJpbmcgfCBudWxsID0gbnVsbDtcblx0XHRcdGlmICh1c2VyKSB7XG5cdFx0XHRcdGxpbWl0QWN0b3IgPSB1c2VyLmlkO1xuXHRcdFx0fSBlbHNlIGlmICh0aGlzLmNvbmZpZy5lbmFibGVJcFJhdGVMaW1pdCkge1xuXHRcdFx0XHRpZiAocHJvY2Vzcy5lbnYuTk9ERV9FTlYgPT09ICdwcm9kdWN0aW9uJyAmJiAocmVxdWVzdC5pcCA9PT0gJzo6MScgfHwgcmVxdWVzdC5pcCA9PT0gJzEyNy4wLjAuMScpKSB7XG5cdFx0XHRcdFx0dGhpcy5sb2dnZXIud2FybignUmVjaWV2ZWQgQVBJIHJlcXVlc3QgZnJvbSBsb2NhbGhvc3QgSVAgYWRkcmVzcyBmb3IgcmF0ZSBsaW1pdGluZyBpbiBwcm9kdWN0aW9uIGVudmlyb25tZW50LiBUaGlzIGlzIGxpa2VseSBkdWUgdG8gYW4gaW1wcm9wZXIgdHJ1c3RQcm94eSBzZXR0aW5nIGluIHRoZSBjb25maWcgZmlsZS4nKTtcblx0XHRcdFx0fVxuXG5cdFx0XHRcdGxpbWl0QWN0b3IgPSBnZXRJcEhhc2gocmVxdWVzdC5pcCk7XG5cdFx0XHR9XG5cblx0XHRcdGNvbnN0IGxpbWl0ID0gT2JqZWN0LmFzc2lnbih7fSwgZXAubWV0YS5saW1pdCk7XG5cblx0XHRcdGlmIChsaW1pdC5rZXkgPT0gbnVsbCkge1xuXHRcdFx0XHQobGltaXQgYXMgYW55KS5rZXkgPSBlcC5uYW1lO1xuXHRcdFx0fVxuXG5cdFx0XHQvLyBUT0RPOiDmr47jg6rjgq/jgqjjgrnjg4joqIjnrpfjgZnjgovjga7jgoLjgYLjgozjgaDjgZfjgq3jg6Pjg4Pjgrfjg6XjgZfjgZ/jgYRcblx0XHRcdGNvbnN0IGZhY3RvciA9IHVzZXIgPyAoYXdhaXQgdGhpcy5yb2xlU2VydmljZS5nZXRVc2VyUG9saWNpZXModXNlci5pZCkpLnJhdGVMaW1pdEZhY3RvciA6IDE7XG5cblx0XHRcdGlmIChsaW1pdEFjdG9yICE9IG51bGwgJiYgZmFjdG9yID4gMCkge1xuXHRcdFx0XHQvLyBSYXRlIGxpbWl0XG5cdFx0XHRcdGNvbnN0IHJhdGVMaW1pdCA9IGF3YWl0IHRoaXMucmF0ZUxpbWl0ZXJTZXJ2aWNlLmxpbWl0KGxpbWl0IGFzIElFbmRwb2ludE1ldGFbJ2xpbWl0J10gJiB7IGtleTogTm9uTnVsbGFibGU8c3RyaW5nPiB9LCBsaW1pdEFjdG9yLCBmYWN0b3IpO1xuXHRcdFx0XHRpZiAocmF0ZUxpbWl0ICE9IG51bGwpIHtcblx0XHRcdFx0XHR0aHJvdyBuZXcgQXBpRXJyb3Ioe1xuXHRcdFx0XHRcdFx0bWVzc2FnZTogJ1JhdGUgbGltaXQgZXhjZWVkZWQuIFBsZWFzZSB0cnkgYWdhaW4gbGF0ZXIuJyxcblx0XHRcdFx0XHRcdGNvZGU6ICdSQVRFX0xJTUlUX0VYQ0VFREVEJyxcblx0XHRcdFx0XHRcdGlkOiAnZDU4MjZkMTQtMzk4Mi00ZDJlLTgwMTEtYjllOWYwMjQ5OWVmJyxcblx0XHRcdFx0XHRcdGh0dHBTdGF0dXNDb2RlOiA0MjksXG5cdFx0XHRcdFx0fSwgcmF0ZUxpbWl0LmluZm8pO1xuXHRcdFx0XHR9XG5cdFx0XHR9XG5cdFx0fVxuXG5cdFx0aWYgKGVwLm1ldGEucmVxdWlyZUNyZWRlbnRpYWwgfHwgZXAubWV0YS5yZXF1aXJlTW9kZXJhdG9yIHx8IGVwLm1ldGEucmVxdWlyZUFkbWluKSB7XG5cdFx0XHRpZiAodXNlciA9PSBudWxsKSB7XG5cdFx0XHRcdHRocm93IG5ldyBBcGlFcnJvcih7XG5cdFx0XHRcdFx0bWVzc2FnZTogJ0NyZWRlbnRpYWwgcmVxdWlyZWQuJyxcblx0XHRcdFx0XHRjb2RlOiAnQ1JFREVOVElBTF9SRVFVSVJFRCcsXG5cdFx0XHRcdFx0aWQ6ICcxMzg0NTc0ZC1hOTEyLTRiODEtODYwMS1jN2IxYzQwODVkZjEnLFxuXHRcdFx0XHRcdGh0dHBTdGF0dXNDb2RlOiA0MDEsXG5cdFx0XHRcdH0pO1xuXHRcdFx0fSBlbHNlIGlmICh1c2VyIS5pc1N1c3BlbmRlZCkge1xuXHRcdFx0XHR0aHJvdyBuZXcgQXBpRXJyb3Ioe1xuXHRcdFx0XHRcdG1lc3NhZ2U6ICdZb3VyIGFjY291bnQgaGFzIGJlZW4gc3VzcGVuZGVkLicsXG5cdFx0XHRcdFx0Y29kZTogJ1lPVVJfQUNDT1VOVF9TVVNQRU5ERUQnLFxuXHRcdFx0XHRcdGtpbmQ6ICdwZXJtaXNzaW9uJyxcblx0XHRcdFx0XHRpZDogJ2E4YzcyNGIzLTZlOWMtNGI0Ni1iMWE4LWJjM2VkNjI1ODM3MCcsXG5cdFx0XHRcdH0pO1xuXHRcdFx0fVxuXHRcdH1cblxuXHRcdGlmIChlcC5tZXRhLnByb2hpYml0TW92ZWQpIHtcblx0XHRcdGlmICh1c2VyPy5tb3ZlZFRvVXJpKSB7XG5cdFx0XHRcdHRocm93IG5ldyBBcGlFcnJvcih7XG5cdFx0XHRcdFx0bWVzc2FnZTogJ1lvdSBoYXZlIG1vdmVkIHlvdXIgYWNjb3VudC4nLFxuXHRcdFx0XHRcdGNvZGU6ICdZT1VSX0FDQ09VTlRfTU9WRUQnLFxuXHRcdFx0XHRcdGtpbmQ6ICdwZXJtaXNzaW9uJyxcblx0XHRcdFx0XHRpZDogJzU2ZjIwZWM5LWZkMDYtNGZhNS04NDFiLWVkZDZkN2Q0ZmEzMScsXG5cdFx0XHRcdH0pO1xuXHRcdFx0fVxuXHRcdH1cblxuXHRcdGlmICgoZXAubWV0YS5yZXF1aXJlTW9kZXJhdG9yIHx8IGVwLm1ldGEucmVxdWlyZUFkbWluKSAmJiAodGhpcy5tZXRhLnJvb3RVc2VySWQgIT09IHVzZXIhLmlkKSkge1xuXHRcdFx0Y29uc3QgbXlSb2xlcyA9IGF3YWl0IHRoaXMucm9sZVNlcnZpY2UuZ2V0VXNlclJvbGVzKHVzZXIhLmlkKTtcblx0XHRcdGlmIChlcC5tZXRhLnJlcXVpcmVNb2RlcmF0b3IgJiYgIW15Um9sZXMuc29tZShyID0+IHIuaXNNb2RlcmF0b3IgfHwgci5pc0FkbWluaXN0cmF0b3IpKSB7XG5cdFx0XHRcdHRocm93IG5ldyBBcGlFcnJvcih7XG5cdFx0XHRcdFx0bWVzc2FnZTogJ1lvdSBhcmUgbm90IGFzc2lnbmVkIHRvIGEgbW9kZXJhdG9yIHJvbGUuJyxcblx0XHRcdFx0XHRjb2RlOiAnUk9MRV9QRVJNSVNTSU9OX0RFTklFRCcsXG5cdFx0XHRcdFx0a2luZDogJ3Blcm1pc3Npb24nLFxuXHRcdFx0XHRcdGlkOiAnZDMzZDUzMzMtZGIzNi00MjNkLWE4ZjktMWEyYjk1NDlkYTQxJyxcblx0XHRcdFx0fSk7XG5cdFx0XHR9XG5cdFx0XHRpZiAoZXAubWV0YS5yZXF1aXJlQWRtaW4gJiYgIW15Um9sZXMuc29tZShyID0+IHIuaXNBZG1pbmlzdHJhdG9yKSkge1xuXHRcdFx0XHR0aHJvdyBuZXcgQXBpRXJyb3Ioe1xuXHRcdFx0XHRcdG1lc3NhZ2U6ICdZb3UgYXJlIG5vdCBhc3NpZ25lZCB0byBhbiBhZG1pbmlzdHJhdG9yIHJvbGUuJyxcblx0XHRcdFx0XHRjb2RlOiAnUk9MRV9QRVJNSVNTSU9OX0RFTklFRCcsXG5cdFx0XHRcdFx0a2luZDogJ3Blcm1pc3Npb24nLFxuXHRcdFx0XHRcdGlkOiAnYzNkMzg1OTItNTRjMC00MjlkLWJlOTYtNTYzNmIwNDMxYTYxJyxcblx0XHRcdFx0fSk7XG5cdFx0XHR9XG5cdFx0fVxuXG5cdFx0aWYgKGVwLm1ldGEucmVxdWlyZWRSb2xlUG9saWN5ICE9IG51bGwgJiYgKHRoaXMubWV0YS5yb290VXNlcklkICE9PSB1c2VyIS5pZCkpIHtcblx0XHRcdGNvbnN0IG15Um9sZXMgPSBhd2FpdCB0aGlzLnJvbGVTZXJ2aWNlLmdldFVzZXJSb2xlcyh1c2VyIS5pZCk7XG5cdFx0XHRjb25zdCBwb2xpY2llcyA9IGF3YWl0IHRoaXMucm9sZVNlcnZpY2UuZ2V0VXNlclBvbGljaWVzKHVzZXIhLmlkKTtcblx0XHRcdGlmICghcG9saWNpZXNbZXAubWV0YS5yZXF1aXJlZFJvbGVQb2xpY3ldICYmICFteVJvbGVzLnNvbWUociA9PiByLmlzQWRtaW5pc3RyYXRvcikpIHtcblx0XHRcdFx0dGhyb3cgbmV3IEFwaUVycm9yKHtcblx0XHRcdFx0XHRtZXNzYWdlOiAnWW91IGFyZSBub3QgYXNzaWduZWQgdG8gYSByZXF1aXJlZCByb2xlLicsXG5cdFx0XHRcdFx0Y29kZTogJ1JPTEVfUEVSTUlTU0lPTl9ERU5JRUQnLFxuXHRcdFx0XHRcdGtpbmQ6ICdwZXJtaXNzaW9uJyxcblx0XHRcdFx0XHRpZDogJzdmODZmMDZmLTdlMTUtNDA1Ny04NTYxLWY0YjZkNGFjNzU1YScsXG5cdFx0XHRcdH0pO1xuXHRcdFx0fVxuXHRcdH1cblxuXHRcdGlmICh0b2tlbiAmJiAoKGVwLm1ldGEua2luZCAmJiAhdG9rZW4ucGVybWlzc2lvbi5zb21lKHAgPT4gcCA9PT0gZXAubWV0YS5raW5kKSlcblx0XHRcdHx8ICghZXAubWV0YS5raW5kICYmIChlcC5tZXRhLnJlcXVpcmVDcmVkZW50aWFsIHx8IGVwLm1ldGEucmVxdWlyZU1vZGVyYXRvciB8fCBlcC5tZXRhLnJlcXVpcmVBZG1pbikpKSkge1xuXHRcdFx0dGhyb3cgbmV3IEFwaUVycm9yKHtcblx0XHRcdFx0bWVzc2FnZTogJ1lvdXIgYXBwIGRvZXMgbm90IGhhdmUgdGhlIG5lY2Vzc2FyeSBwZXJtaXNzaW9ucyB0byB1c2UgdGhpcyBlbmRwb2ludC4nLFxuXHRcdFx0XHRjb2RlOiAnUEVSTUlTU0lPTl9ERU5JRUQnLFxuXHRcdFx0XHRraW5kOiAncGVybWlzc2lvbicsXG5cdFx0XHRcdGlkOiAnMTM3MGU1YjctZDRlYi00NTY2LWJiMWQtNzc0OGVlNmExODM4Jyxcblx0XHRcdH0pO1xuXHRcdH1cblxuXHRcdC8vIENhc3Qgbm9uIEpTT04gaW5wdXRcblx0XHRpZiAoKGVwLm1ldGEucmVxdWlyZUZpbGUgfHwgcmVxdWVzdC5tZXRob2QgPT09ICdHRVQnKSAmJiBlcC5wYXJhbXMucHJvcGVydGllcykge1xuXHRcdFx0Zm9yIChjb25zdCBrIG9mIE9iamVjdC5rZXlzKGVwLnBhcmFtcy5wcm9wZXJ0aWVzKSkge1xuXHRcdFx0XHRjb25zdCBwYXJhbSA9IGVwLnBhcmFtcy5wcm9wZXJ0aWVzIVtrXTtcblx0XHRcdFx0aWYgKFsnYm9vbGVhbicsICdudW1iZXInLCAnaW50ZWdlciddLmluY2x1ZGVzKHBhcmFtLnR5cGUgPz8gJycpICYmIHR5cGVvZiBkYXRhW2tdID09PSAnc3RyaW5nJykge1xuXHRcdFx0XHRcdHRyeSB7XG5cdFx0XHRcdFx0XHRkYXRhW2tdID0gSlNPTi5wYXJzZShkYXRhW2tdKTtcblx0XHRcdFx0XHR9IGNhdGNoIChfKSB7XG5cdFx0XHRcdFx0XHR0aHJvdyBuZXcgQXBpRXJyb3Ioe1xuXHRcdFx0XHRcdFx0XHRtZXNzYWdlOiAnSW52YWxpZCBwYXJhbS4nLFxuXHRcdFx0XHRcdFx0XHRjb2RlOiAnSU5WQUxJRF9QQVJBTScsXG5cdFx0XHRcdFx0XHRcdGlkOiAnMGI1ZjE2MzEtN2MxYS00MWE2LWIzOTktY2NlMzM1ZjM0ZDg1Jyxcblx0XHRcdFx0XHRcdH0sIHtcblx0XHRcdFx0XHRcdFx0cGFyYW06IGssXG5cdFx0XHRcdFx0XHRcdHJlYXNvbjogYGNhbm5vdCBjYXN0IHRvICR7cGFyYW0udHlwZX1gLFxuXHRcdFx0XHRcdFx0fSk7XG5cdFx0XHRcdFx0fVxuXHRcdFx0XHR9XG5cdFx0XHR9XG5cdFx0fVxuXG5cdFx0Ly8gQVBJIGludm9raW5nXG5cdFx0aWYgKHRoaXMuU2VudHJ5ICE9IG51bGwpIHtcblx0XHRcdHJldHVybiBhd2FpdCB0aGlzLlNlbnRyeS5zdGFydFNwYW4oe1xuXHRcdFx0XHRuYW1lOiAnQVBJOiAnICsgZXAubmFtZSxcblx0XHRcdH0sICgpID0+IGVwLmV4ZWMoZGF0YSwgdXNlciwgdG9rZW4sIGZpbGUsIHJlcXVlc3QuaXAsIHJlcXVlc3QuaGVhZGVycylcblx0XHRcdFx0LmNhdGNoKChlcnI6IEVycm9yKSA9PiB0aGlzLiNvbkV4ZWNFcnJvcihlcCwgZGF0YSwgZXJyLCB1c2VyPy5pZCkpKTtcblx0XHR9IGVsc2Uge1xuXHRcdFx0cmV0dXJuIGF3YWl0IGVwLmV4ZWMoZGF0YSwgdXNlciwgdG9rZW4sIGZpbGUsIHJlcXVlc3QuaXAsIHJlcXVlc3QuaGVhZGVycylcblx0XHRcdFx0LmNhdGNoKChlcnI6IEVycm9yKSA9PiB0aGlzLiNvbkV4ZWNFcnJvcihlcCwgZGF0YSwgZXJyLCB1c2VyPy5pZCkpO1xuXHRcdH1cblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgZGlzcG9zZSgpOiB2b2lkIHtcblx0XHRjbGVhckludGVydmFsKHRoaXMudXNlcklwSGlzdG9yaWVzQ2xlYXJJbnRlcnZhbElkKTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgb25BcHBsaWNhdGlvblNodXRkb3duKHNpZ25hbD86IHN0cmluZyB8IHVuZGVmaW5lZCk6IHZvaWQge1xuXHRcdHRoaXMuZGlzcG9zZSgpO1xuXHR9XG59XG4iXSwibmFtZXMiOlsicmFuZG9tVVVJRCIsImZzIiwic3RyZWFtIiwiSW5qZWN0IiwiSW5qZWN0YWJsZSIsIkRJIiwiZ2V0SXBIYXNoIiwiY3JlYXRlVGVtcCIsImJpbmRUaGlzIiwiUm9sZVNlcnZpY2UiLCJBcGlFcnJvciIsIlJhdGVMaW1pdGVyU2VydmljZSIsIkFwaUxvZ2dlclNlcnZpY2UiLCJBdXRoZW50aWNhdGVTZXJ2aWNlIiwiQXV0aGVudGljYXRpb25FcnJvciIsImFjY2Vzc0RlbmllZCIsIm1lc3NhZ2UiLCJjb2RlIiwiaWQiLCJBcGlDYWxsU2VydmljZSIsImxvZ2dlciIsInVzZXJJcEhpc3RvcmllcyIsInVzZXJJcEhpc3Rvcmllc0NsZWFySW50ZXJ2YWxJZCIsIlNlbnRyeSIsIm1ldGEiLCJjb25maWciLCJ1c2VySXBzUmVwb3NpdG9yeSIsImF1dGhlbnRpY2F0ZVNlcnZpY2UiLCJyYXRlTGltaXRlclNlcnZpY2UiLCJyb2xlU2VydmljZSIsImFwaUxvZ2dlclNlcnZpY2UiLCJNYXAiLCJzZXRJbnRlcnZhbCIsImNsZWFyIiwic2VudHJ5Rm9yQmFja2VuZCIsInRoZW4iLCJyZXBseSIsImVyciIsInN0YXR1c0NvZGUiLCJodHRwU3RhdHVzQ29kZSIsImhlYWRlciIsImluZm8iLCJ1bml4RXBvY2hJblNlY29uZHMiLCJEYXRlIiwibm93IiwicmVzZXRNcyIsImNvb2xkb3duSW5TZWNvbmRzIiwiTWF0aCIsImNlaWwiLCJtYXgiLCJ0b1N0cmluZyIsIndhcm4iLCJyZXNldCIsImtpbmQiLCJzZW5kIiwiZXAiLCJkYXRhIiwidXNlcklkIiwiZXJySWQiLCJlcnJvciIsIm5hbWUiLCJwcyIsImUiLCJzdGFjayIsImNhcHR1cmVNZXNzYWdlIiwibGV2ZWwiLCJ1c2VyIiwiZXh0cmEiLCJoYW5kbGVSZXF1ZXN0IiwiZW5kcG9pbnQiLCJyZXF1ZXN0IiwiYm9keSIsIm1ldGhvZCIsInF1ZXJ5IiwidG9rZW4iLCJoZWFkZXJzIiwiYXV0aG9yaXphdGlvbiIsInN0YXJ0c1dpdGgiLCJzbGljZSIsImF1dGhlbnRpY2F0ZSIsImFwcCIsImNhbGwiLCJyZXMiLCJjYWNoZVNlYyIsImNhdGNoIiwibG9nSXAiLCJoYW5kbGVNdWx0aXBhcnRSZXF1ZXN0IiwibXVsdGlwYXJ0RGF0YSIsImZpbGUiLCJwYXRoIiwiY2xlYW51cCIsInBpcGVsaW5lIiwiY3JlYXRlV3JpdGVTdHJlYW0iLCJ0cnVuY2F0ZWQiLCJmaWVsZHMiLCJrIiwidiIsIk9iamVjdCIsImVudHJpZXMiLCJ2YWx1ZSIsInVuZGVmaW5lZCIsImZpbGVuYW1lIiwieCIsInkiLCJKU09OIiwic3RyaW5naWZ5IiwiZW5hYmxlSXBMb2dnaW5nIiwiaXAiLCJpcHMiLCJnZXQiLCJoYXMiLCJzZXQiLCJTZXQiLCJhZGQiLCJjcmVhdGVRdWVyeUJ1aWxkZXIiLCJpbnNlcnQiLCJ2YWx1ZXMiLCJjcmVhdGVkQXQiLCJvcklnbm9yZSIsImV4ZWN1dGUiLCJpc1NlY3VyZSIsInNlY3VyZSIsImxpbWl0IiwibGltaXRBY3RvciIsImVuYWJsZUlwUmF0ZUxpbWl0IiwicHJvY2VzcyIsImVudiIsIk5PREVfRU5WIiwiYXNzaWduIiwia2V5IiwiZmFjdG9yIiwiZ2V0VXNlclBvbGljaWVzIiwicmF0ZUxpbWl0RmFjdG9yIiwicmF0ZUxpbWl0IiwicmVxdWlyZUNyZWRlbnRpYWwiLCJyZXF1aXJlTW9kZXJhdG9yIiwicmVxdWlyZUFkbWluIiwiaXNTdXNwZW5kZWQiLCJwcm9oaWJpdE1vdmVkIiwibW92ZWRUb1VyaSIsInJvb3RVc2VySWQiLCJteVJvbGVzIiwiZ2V0VXNlclJvbGVzIiwic29tZSIsInIiLCJpc01vZGVyYXRvciIsImlzQWRtaW5pc3RyYXRvciIsInJlcXVpcmVkUm9sZVBvbGljeSIsInBvbGljaWVzIiwicGVybWlzc2lvbiIsInAiLCJyZXF1aXJlRmlsZSIsInBhcmFtcyIsInByb3BlcnRpZXMiLCJrZXlzIiwicGFyYW0iLCJpbmNsdWRlcyIsInR5cGUiLCJwYXJzZSIsIl8iLCJyZWFzb24iLCJzdGFydFNwYW4iLCJleGVjIiwiZGlzcG9zZSIsImNsZWFySW50ZXJ2YWwiLCJvbkFwcGxpY2F0aW9uU2h1dGRvd24iLCJzaWduYWwiXSwibWFwcGluZ3MiOiI7Ozs7Ozs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBU0EsVUFBVSxRQUFRLGNBQWM7QUFDekMsWUFBWUMsUUFBUSxVQUFVO0FBQzlCLFlBQVlDLFlBQVksdUJBQXVCO0FBQy9DLFNBQVNDLE1BQU0sRUFBRUMsVUFBVSxRQUFRLGlCQUFpQjtBQUNwRCxTQUFTQyxFQUFFLFFBQVEsc0JBQWtCO0FBQ3JDLFNBQVNDLFNBQVMsUUFBUSw0QkFBd0I7QUFLbEQsU0FBU0MsVUFBVSxRQUFRLDRCQUF3QjtBQUNuRCxTQUFTQyxRQUFRLFFBQVEsc0JBQWtCO0FBQzNDLFNBQVNDLFdBQVcsUUFBUSw0QkFBd0I7QUFFcEQsU0FBU0MsUUFBUSxRQUFRLGFBQWE7QUFDdEMsU0FBU0Msa0JBQWtCLFFBQVEsMEJBQTBCO0FBQzdELFNBQVNDLGdCQUFnQixRQUFRLHdCQUF3QjtBQUN6RCxTQUFTQyxtQkFBbUIsRUFBRUMsbUJBQW1CLFFBQVEsMkJBQTJCO0FBS3BGLE1BQU1DLGVBQWU7SUFDcEJDLFNBQVM7SUFDVEMsTUFBTTtJQUNOQyxJQUFJO0FBQ0w7QUFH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