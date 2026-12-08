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
import cors from "@fastify/cors";
import multipart from "@fastify/multipart";
import { ModuleRef } from "@nestjs/core";
import { DI } from "../../di-symbols.js";
import { UserEntityService } from "../../core/entities/UserEntityService.js";
import { bindThis } from "../../decorators.js";
import endpoints from "./endpoints.js";
import { ApiCallService } from "./ApiCallService.js";
import { SignupApiService } from "./SignupApiService.js";
import { SigninApiService } from "./SigninApiService.js";
import { SigninWithPasskeyApiService } from "./SigninWithPasskeyApiService.js";
export class ApiServerService {
    moduleRef;
    config;
    instancesRepository;
    accessTokensRepository;
    userEntityService;
    apiCallService;
    signupApiService;
    signinApiService;
    signinWithPasskeyApiService;
    constructor(moduleRef, config, instancesRepository, accessTokensRepository, userEntityService, apiCallService, signupApiService, signinApiService, signinWithPasskeyApiService){
        this.moduleRef = moduleRef;
        this.config = config;
        this.instancesRepository = instancesRepository;
        this.accessTokensRepository = accessTokensRepository;
        this.userEntityService = userEntityService;
        this.apiCallService = apiCallService;
        this.signupApiService = signupApiService;
        this.signinApiService = signinApiService;
        this.signinWithPasskeyApiService = signinWithPasskeyApiService;
    //this.createServer = this.createServer.bind(this);
    }
    createServer(fastify, options, done) {
        fastify.register(cors, {
            origin: '*'
        });
        fastify.register(multipart, {
            limits: {
                fileSize: this.config.maxFileSize,
                files: 1
            }
        });
        // Prevent cache
        fastify.addHook('onRequest', (request, reply, done)=>{
            reply.header('Cache-Control', 'private, max-age=0, must-revalidate');
            done();
        });
        for (const endpoint of endpoints){
            const ep = {
                name: endpoint.name,
                meta: endpoint.meta,
                params: endpoint.params,
                exec: this.moduleRef.get('ep:' + endpoint.name, {
                    strict: false
                }).exec
            };
            if (endpoint.meta.requireFile) {
                fastify.all('/' + endpoint.name, async (request, reply)=>{
                    if (request.method === 'GET' && !endpoint.meta.allowGet) {
                        reply.code(405);
                        reply.send();
                        return;
                    }
                    // Await so that any error can automatically be translated to HTTP 500
                    await this.apiCallService.handleMultipartRequest(ep, request, reply);
                    return reply;
                });
            } else {
                fastify.all('/' + endpoint.name, {
                    bodyLimit: 1024 * 1024
                }, async (request, reply)=>{
                    if (request.method === 'GET' && !endpoint.meta.allowGet) {
                        reply.code(405);
                        reply.send();
                        return;
                    }
                    // Await so that any error can automatically be translated to HTTP 500
                    await this.apiCallService.handleRequest(ep, request, reply);
                    return reply;
                });
            }
        }
        fastify.post('/signup', (request, reply)=>this.signupApiService.signup(request, reply));
        fastify.post('/signin-flow', (request, reply)=>this.signinApiService.signin(request, reply));
        fastify.post('/signin-with-passkey', (request, reply)=>this.signinWithPasskeyApiService.signin(request, reply));
        fastify.post('/signup-pending', (request, reply)=>this.signupApiService.signupPending(request, reply));
        fastify.get('/v1/instance/peers', async (request, reply)=>{
            const instances = await this.instancesRepository.find({
                select: [
                    'host'
                ],
                where: {
                    suspensionState: 'none'
                }
            });
            return instances.map((instance)=>instance.host);
        });
        fastify.post('/miauth/:session/check', async (request, reply)=>{
            const token = await this.accessTokensRepository.findOneBy({
                session: request.params.session
            });
            if (token && token.session != null && !token.fetched) {
                this.accessTokensRepository.update(token.id, {
                    fetched: true
                });
                return {
                    ok: true,
                    token: token.token,
                    user: await this.userEntityService.pack(token.userId, null, {
                        schema: 'UserDetailedNotMe'
                    })
                };
            } else {
                return {
                    ok: false
                };
            }
        });
        fastify.all('/clear-browser-cache', (request, reply)=>{
            if ([
                'GET',
                'POST'
            ].includes(request.method)) {
                reply.header('Clear-Site-Data', '"cache", "prefetchCache", "prerenderCache", "executionContexts"');
                reply.code(204);
                reply.send();
            } else {
                reply.code(405);
                reply.send();
            }
        });
        // Make sure any unknown path under /api returns HTTP 404 Not Found,
        // because otherwise ClientServerService will return the base client HTML
        // page with HTTP 200.
        fastify.get('/*', (request, reply)=>{
            reply.code(404);
            // Mock ApiCallService.send's error handling
            reply.send({
                error: {
                    message: 'Unknown API endpoint.',
                    code: 'UNKNOWN_API_ENDPOINT',
                    id: '2ca3b769-540a-4f08-9dd5-b5a825b6d0f1',
                    kind: 'client'
                }
            });
        });
        done();
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof FastifyInstance === "undefined" ? Object : FastifyInstance,
        typeof FastifyPluginOptions === "undefined" ? Object : FastifyPluginOptions,
        Function
    ]),
    _ts_metadata("design:returntype", void 0)
], ApiServerService.prototype, "createServer", null);
ApiServerService = _ts_decorate([
    Injectable(),
    _ts_param(1, Inject(DI.config)),
    _ts_param(2, Inject(DI.instancesRepository)),
    _ts_param(3, Inject(DI.accessTokensRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof ModuleRef === "undefined" ? Object : ModuleRef,
        typeof Config === "undefined" ? Object : Config,
        typeof InstancesRepository === "undefined" ? Object : InstancesRepository,
        typeof AccessTokensRepository === "undefined" ? Object : AccessTokensRepository,
        typeof UserEntityService === "undefined" ? Object : UserEntityService,
        typeof ApiCallService === "undefined" ? Object : ApiCallService,
        typeof SignupApiService === "undefined" ? Object : SignupApiService,
        typeof SigninApiService === "undefined" ? Object : SigninApiService,
        typeof SigninWithPasskeyApiService === "undefined" ? Object : SigninWithPasskeyApiService
    ])
], ApiServerService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL0FwaVNlcnZlclNlcnZpY2UudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEluamVjdCwgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCBjb3JzIGZyb20gJ0BmYXN0aWZ5L2NvcnMnO1xuaW1wb3J0IG11bHRpcGFydCBmcm9tICdAZmFzdGlmeS9tdWx0aXBhcnQnO1xuaW1wb3J0IHsgTW9kdWxlUmVmIH0gZnJvbSAnQG5lc3Rqcy9jb3JlJztcbmltcG9ydCB7IEF1dGhlbnRpY2F0aW9uUmVzcG9uc2VKU09OIH0gZnJvbSAnQHNpbXBsZXdlYmF1dGhuL3R5cGVzJztcbmltcG9ydCB0eXBlIHsgQ29uZmlnIH0gZnJvbSAnQC9jb25maWcuanMnO1xuaW1wb3J0IHR5cGUgeyBJbnN0YW5jZXNSZXBvc2l0b3J5LCBBY2Nlc3NUb2tlbnNSZXBvc2l0b3J5IH0gZnJvbSAnQC9tb2RlbHMvXy5qcyc7XG5pbXBvcnQgeyBESSB9IGZyb20gJ0AvZGktc3ltYm9scy5qcyc7XG5pbXBvcnQgeyBVc2VyRW50aXR5U2VydmljZSB9IGZyb20gJ0AvY29yZS9lbnRpdGllcy9Vc2VyRW50aXR5U2VydmljZS5qcyc7XG5pbXBvcnQgeyBiaW5kVGhpcyB9IGZyb20gJ0AvZGVjb3JhdG9ycy5qcyc7XG5pbXBvcnQgZW5kcG9pbnRzIGZyb20gJy4vZW5kcG9pbnRzLmpzJztcbmltcG9ydCB7IEFwaUNhbGxTZXJ2aWNlIH0gZnJvbSAnLi9BcGlDYWxsU2VydmljZS5qcyc7XG5pbXBvcnQgeyBTaWdudXBBcGlTZXJ2aWNlIH0gZnJvbSAnLi9TaWdudXBBcGlTZXJ2aWNlLmpzJztcbmltcG9ydCB7IFNpZ25pbkFwaVNlcnZpY2UgfSBmcm9tICcuL1NpZ25pbkFwaVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgU2lnbmluV2l0aFBhc3NrZXlBcGlTZXJ2aWNlIH0gZnJvbSAnLi9TaWduaW5XaXRoUGFzc2tleUFwaVNlcnZpY2UuanMnO1xuaW1wb3J0IHR5cGUgeyBGYXN0aWZ5SW5zdGFuY2UsIEZhc3RpZnlQbHVnaW5PcHRpb25zIH0gZnJvbSAnZmFzdGlmeSc7XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBjbGFzcyBBcGlTZXJ2ZXJTZXJ2aWNlIHtcblx0Y29uc3RydWN0b3IoXG5cdFx0cHJpdmF0ZSBtb2R1bGVSZWY6IE1vZHVsZVJlZixcblxuXHRcdEBJbmplY3QoREkuY29uZmlnKVxuXHRcdHByaXZhdGUgY29uZmlnOiBDb25maWcsXG5cblx0XHRASW5qZWN0KERJLmluc3RhbmNlc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSBpbnN0YW5jZXNSZXBvc2l0b3J5OiBJbnN0YW5jZXNSZXBvc2l0b3J5LFxuXG5cdFx0QEluamVjdChESS5hY2Nlc3NUb2tlbnNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgYWNjZXNzVG9rZW5zUmVwb3NpdG9yeTogQWNjZXNzVG9rZW5zUmVwb3NpdG9yeSxcblxuXHRcdHByaXZhdGUgdXNlckVudGl0eVNlcnZpY2U6IFVzZXJFbnRpdHlTZXJ2aWNlLFxuXHRcdHByaXZhdGUgYXBpQ2FsbFNlcnZpY2U6IEFwaUNhbGxTZXJ2aWNlLFxuXHRcdHByaXZhdGUgc2lnbnVwQXBpU2VydmljZTogU2lnbnVwQXBpU2VydmljZSxcblx0XHRwcml2YXRlIHNpZ25pbkFwaVNlcnZpY2U6IFNpZ25pbkFwaVNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBzaWduaW5XaXRoUGFzc2tleUFwaVNlcnZpY2U6IFNpZ25pbldpdGhQYXNza2V5QXBpU2VydmljZSxcblx0KSB7XG5cdFx0Ly90aGlzLmNyZWF0ZVNlcnZlciA9IHRoaXMuY3JlYXRlU2VydmVyLmJpbmQodGhpcyk7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGNyZWF0ZVNlcnZlcihmYXN0aWZ5OiBGYXN0aWZ5SW5zdGFuY2UsIG9wdGlvbnM6IEZhc3RpZnlQbHVnaW5PcHRpb25zLCBkb25lOiAoZXJyPzogRXJyb3IpID0+IHZvaWQpIHtcblx0XHRmYXN0aWZ5LnJlZ2lzdGVyKGNvcnMsIHtcblx0XHRcdG9yaWdpbjogJyonLFxuXHRcdH0pO1xuXG5cdFx0ZmFzdGlmeS5yZWdpc3RlcihtdWx0aXBhcnQsIHtcblx0XHRcdGxpbWl0czoge1xuXHRcdFx0XHRmaWxlU2l6ZTogdGhpcy5jb25maWcubWF4RmlsZVNpemUsXG5cdFx0XHRcdGZpbGVzOiAxLFxuXHRcdFx0fSxcblx0XHR9KTtcblxuXHRcdC8vIFByZXZlbnQgY2FjaGVcblx0XHRmYXN0aWZ5LmFkZEhvb2soJ29uUmVxdWVzdCcsIChyZXF1ZXN0LCByZXBseSwgZG9uZSkgPT4ge1xuXHRcdFx0cmVwbHkuaGVhZGVyKCdDYWNoZS1Db250cm9sJywgJ3ByaXZhdGUsIG1heC1hZ2U9MCwgbXVzdC1yZXZhbGlkYXRlJyk7XG5cdFx0XHRkb25lKCk7XG5cdFx0fSk7XG5cblx0XHRmb3IgKGNvbnN0IGVuZHBvaW50IG9mIGVuZHBvaW50cykge1xuXHRcdFx0Y29uc3QgZXAgPSB7XG5cdFx0XHRcdG5hbWU6IGVuZHBvaW50Lm5hbWUsXG5cdFx0XHRcdG1ldGE6IGVuZHBvaW50Lm1ldGEsXG5cdFx0XHRcdHBhcmFtczogZW5kcG9pbnQucGFyYW1zLFxuXHRcdFx0XHRleGVjOiB0aGlzLm1vZHVsZVJlZi5nZXQoJ2VwOicgKyBlbmRwb2ludC5uYW1lLCB7IHN0cmljdDogZmFsc2UgfSkuZXhlYyxcblx0XHRcdH07XG5cblx0XHRcdGlmIChlbmRwb2ludC5tZXRhLnJlcXVpcmVGaWxlKSB7XG5cdFx0XHRcdGZhc3RpZnkuYWxsPHtcblx0XHRcdFx0XHRQYXJhbXM6IHsgZW5kcG9pbnQ6IHN0cmluZzsgfSxcblx0XHRcdFx0XHRCb2R5OiBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPixcblx0XHRcdFx0XHRRdWVyeXN0cmluZzogUmVjb3JkPHN0cmluZywgdW5rbm93bj4sXG5cdFx0XHRcdH0+KCcvJyArIGVuZHBvaW50Lm5hbWUsIGFzeW5jIChyZXF1ZXN0LCByZXBseSkgPT4ge1xuXHRcdFx0XHRcdGlmIChyZXF1ZXN0Lm1ldGhvZCA9PT0gJ0dFVCcgJiYgIWVuZHBvaW50Lm1ldGEuYWxsb3dHZXQpIHtcblx0XHRcdFx0XHRcdHJlcGx5LmNvZGUoNDA1KTtcblx0XHRcdFx0XHRcdHJlcGx5LnNlbmQoKTtcblx0XHRcdFx0XHRcdHJldHVybjtcblx0XHRcdFx0XHR9XG5cblx0XHRcdFx0XHQvLyBBd2FpdCBzbyB0aGF0IGFueSBlcnJvciBjYW4gYXV0b21hdGljYWxseSBiZSB0cmFuc2xhdGVkIHRvIEhUVFAgNTAwXG5cdFx0XHRcdFx0YXdhaXQgdGhpcy5hcGlDYWxsU2VydmljZS5oYW5kbGVNdWx0aXBhcnRSZXF1ZXN0KGVwLCByZXF1ZXN0LCByZXBseSk7XG5cdFx0XHRcdFx0cmV0dXJuIHJlcGx5O1xuXHRcdFx0XHR9KTtcblx0XHRcdH0gZWxzZSB7XG5cdFx0XHRcdGZhc3RpZnkuYWxsPHtcblx0XHRcdFx0XHRQYXJhbXM6IHsgZW5kcG9pbnQ6IHN0cmluZzsgfSxcblx0XHRcdFx0XHRCb2R5OiBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPixcblx0XHRcdFx0XHRRdWVyeXN0cmluZzogUmVjb3JkPHN0cmluZywgdW5rbm93bj4sXG5cdFx0XHRcdH0+KCcvJyArIGVuZHBvaW50Lm5hbWUsIHsgYm9keUxpbWl0OiAxMDI0ICogMTAyNCB9LCBhc3luYyAocmVxdWVzdCwgcmVwbHkpID0+IHtcblx0XHRcdFx0XHRpZiAocmVxdWVzdC5tZXRob2QgPT09ICdHRVQnICYmICFlbmRwb2ludC5tZXRhLmFsbG93R2V0KSB7XG5cdFx0XHRcdFx0XHRyZXBseS5jb2RlKDQwNSk7XG5cdFx0XHRcdFx0XHRyZXBseS5zZW5kKCk7XG5cdFx0XHRcdFx0XHRyZXR1cm47XG5cdFx0XHRcdFx0fVxuXG5cdFx0XHRcdFx0Ly8gQXdhaXQgc28gdGhhdCBhbnkgZXJyb3IgY2FuIGF1dG9tYXRpY2FsbHkgYmUgdHJhbnNsYXRlZCB0byBIVFRQIDUwMFxuXHRcdFx0XHRcdGF3YWl0IHRoaXMuYXBpQ2FsbFNlcnZpY2UuaGFuZGxlUmVxdWVzdChlcCwgcmVxdWVzdCwgcmVwbHkpO1xuXHRcdFx0XHRcdHJldHVybiByZXBseTtcblx0XHRcdFx0fSk7XG5cdFx0XHR9XG5cdFx0fVxuXG5cdFx0ZmFzdGlmeS5wb3N0PHtcblx0XHRcdEJvZHk6IHtcblx0XHRcdFx0dXNlcm5hbWU6IHN0cmluZztcblx0XHRcdFx0cGFzc3dvcmQ6IHN0cmluZztcblx0XHRcdFx0aG9zdD86IHN0cmluZztcblx0XHRcdFx0aW52aXRhdGlvbkNvZGU/OiBzdHJpbmc7XG5cdFx0XHRcdGVtYWlsQWRkcmVzcz86IHN0cmluZztcblx0XHRcdFx0J2hjYXB0Y2hhLXJlc3BvbnNlJz86IHN0cmluZztcblx0XHRcdFx0J2ctcmVjYXB0Y2hhLXJlc3BvbnNlJz86IHN0cmluZztcblx0XHRcdFx0J3R1cm5zdGlsZS1yZXNwb25zZSc/OiBzdHJpbmc7XG5cdFx0XHRcdCdtLWNhcHRjaGEtcmVzcG9uc2UnPzogc3RyaW5nO1xuXHRcdFx0XHQndGVzdGNhcHRjaGEtcmVzcG9uc2UnPzogc3RyaW5nO1xuXHRcdFx0fVxuXHRcdH0+KCcvc2lnbnVwJywgKHJlcXVlc3QsIHJlcGx5KSA9PiB0aGlzLnNpZ251cEFwaVNlcnZpY2Uuc2lnbnVwKHJlcXVlc3QsIHJlcGx5KSk7XG5cblx0XHRmYXN0aWZ5LnBvc3Q8e1xuXHRcdFx0Qm9keToge1xuXHRcdFx0XHR1c2VybmFtZTogc3RyaW5nO1xuXHRcdFx0XHRwYXNzd29yZD86IHN0cmluZztcblx0XHRcdFx0dG9rZW4/OiBzdHJpbmc7XG5cdFx0XHRcdGNyZWRlbnRpYWw/OiBBdXRoZW50aWNhdGlvblJlc3BvbnNlSlNPTjtcblx0XHRcdFx0J2hjYXB0Y2hhLXJlc3BvbnNlJz86IHN0cmluZztcblx0XHRcdFx0J2ctcmVjYXB0Y2hhLXJlc3BvbnNlJz86IHN0cmluZztcblx0XHRcdFx0J3R1cm5zdGlsZS1yZXNwb25zZSc/OiBzdHJpbmc7XG5cdFx0XHRcdCdtLWNhcHRjaGEtcmVzcG9uc2UnPzogc3RyaW5nO1xuXHRcdFx0XHQndGVzdGNhcHRjaGEtcmVzcG9uc2UnPzogc3RyaW5nO1xuXHRcdFx0fTtcblx0XHR9PignL3NpZ25pbi1mbG93JywgKHJlcXVlc3QsIHJlcGx5KSA9PiB0aGlzLnNpZ25pbkFwaVNlcnZpY2Uuc2lnbmluKHJlcXVlc3QsIHJlcGx5KSk7XG5cblx0XHRmYXN0aWZ5LnBvc3Q8e1xuXHRcdFx0Qm9keToge1xuXHRcdFx0XHRjcmVkZW50aWFsPzogQXV0aGVudGljYXRpb25SZXNwb25zZUpTT047XG5cdFx0XHRcdGNvbnRleHQ/OiBzdHJpbmc7XG5cdFx0XHR9O1xuXHRcdH0+KCcvc2lnbmluLXdpdGgtcGFzc2tleScsIChyZXF1ZXN0LCByZXBseSkgPT4gdGhpcy5zaWduaW5XaXRoUGFzc2tleUFwaVNlcnZpY2Uuc2lnbmluKHJlcXVlc3QsIHJlcGx5KSk7XG5cblx0XHRmYXN0aWZ5LnBvc3Q8eyBCb2R5OiB7IGNvZGU6IHN0cmluZzsgfSB9PignL3NpZ251cC1wZW5kaW5nJywgKHJlcXVlc3QsIHJlcGx5KSA9PiB0aGlzLnNpZ251cEFwaVNlcnZpY2Uuc2lnbnVwUGVuZGluZyhyZXF1ZXN0LCByZXBseSkpO1xuXG5cdFx0ZmFzdGlmeS5nZXQoJy92MS9pbnN0YW5jZS9wZWVycycsIGFzeW5jIChyZXF1ZXN0LCByZXBseSkgPT4ge1xuXHRcdFx0Y29uc3QgaW5zdGFuY2VzID0gYXdhaXQgdGhpcy5pbnN0YW5jZXNSZXBvc2l0b3J5LmZpbmQoe1xuXHRcdFx0XHRzZWxlY3Q6IFsnaG9zdCddLFxuXHRcdFx0XHR3aGVyZToge1xuXHRcdFx0XHRcdHN1c3BlbnNpb25TdGF0ZTogJ25vbmUnLFxuXHRcdFx0XHR9LFxuXHRcdFx0fSk7XG5cblx0XHRcdHJldHVybiBpbnN0YW5jZXMubWFwKGluc3RhbmNlID0+IGluc3RhbmNlLmhvc3QpO1xuXHRcdH0pO1xuXG5cdFx0ZmFzdGlmeS5wb3N0PHsgUGFyYW1zOiB7IHNlc3Npb246IHN0cmluZzsgfSB9PignL21pYXV0aC86c2Vzc2lvbi9jaGVjaycsIGFzeW5jIChyZXF1ZXN0LCByZXBseSkgPT4ge1xuXHRcdFx0Y29uc3QgdG9rZW4gPSBhd2FpdCB0aGlzLmFjY2Vzc1Rva2Vuc1JlcG9zaXRvcnkuZmluZE9uZUJ5KHtcblx0XHRcdFx0c2Vzc2lvbjogcmVxdWVzdC5wYXJhbXMuc2Vzc2lvbixcblx0XHRcdH0pO1xuXG5cdFx0XHRpZiAodG9rZW4gJiYgdG9rZW4uc2Vzc2lvbiAhPSBudWxsICYmICF0b2tlbi5mZXRjaGVkKSB7XG5cdFx0XHRcdHRoaXMuYWNjZXNzVG9rZW5zUmVwb3NpdG9yeS51cGRhdGUodG9rZW4uaWQsIHtcblx0XHRcdFx0XHRmZXRjaGVkOiB0cnVlLFxuXHRcdFx0XHR9KTtcblxuXHRcdFx0XHRyZXR1cm4ge1xuXHRcdFx0XHRcdG9rOiB0cnVlLFxuXHRcdFx0XHRcdHRva2VuOiB0b2tlbi50b2tlbixcblx0XHRcdFx0XHR1c2VyOiBhd2FpdCB0aGlzLnVzZXJFbnRpdHlTZXJ2aWNlLnBhY2sodG9rZW4udXNlcklkLCBudWxsLCB7IHNjaGVtYTogJ1VzZXJEZXRhaWxlZE5vdE1lJyB9KSxcblx0XHRcdFx0fTtcblx0XHRcdH0gZWxzZSB7XG5cdFx0XHRcdHJldHVybiB7XG5cdFx0XHRcdFx0b2s6IGZhbHNlLFxuXHRcdFx0XHR9O1xuXHRcdFx0fVxuXHRcdH0pO1xuXG5cdFx0ZmFzdGlmeS5hbGwoJy9jbGVhci1icm93c2VyLWNhY2hlJywgKHJlcXVlc3QsIHJlcGx5KSA9PiB7XG5cdFx0XHRpZiAoWydHRVQnLCAnUE9TVCddLmluY2x1ZGVzKHJlcXVlc3QubWV0aG9kKSkge1xuXHRcdFx0XHRyZXBseS5oZWFkZXIoJ0NsZWFyLVNpdGUtRGF0YScsICdcImNhY2hlXCIsIFwicHJlZmV0Y2hDYWNoZVwiLCBcInByZXJlbmRlckNhY2hlXCIsIFwiZXhlY3V0aW9uQ29udGV4dHNcIicpO1xuXHRcdFx0XHRyZXBseS5jb2RlKDIwNCk7XG5cdFx0XHRcdHJlcGx5LnNlbmQoKTtcblx0XHRcdH0gZWxzZSB7XG5cdFx0XHRcdHJlcGx5LmNvZGUoNDA1KTtcblx0XHRcdFx0cmVwbHkuc2VuZCgpO1xuXHRcdFx0fVxuXHRcdH0pO1xuXG5cdFx0Ly8gTWFrZSBzdXJlIGFueSB1bmtub3duIHBhdGggdW5kZXIgL2FwaSByZXR1cm5zIEhUVFAgNDA0IE5vdCBGb3VuZCxcblx0XHQvLyBiZWNhdXNlIG90aGVyd2lzZSBDbGllbnRTZXJ2ZXJTZXJ2aWNlIHdpbGwgcmV0dXJuIHRoZSBiYXNlIGNsaWVudCBIVE1MXG5cdFx0Ly8gcGFnZSB3aXRoIEhUVFAgMjAwLlxuXHRcdGZhc3RpZnkuZ2V0KCcvKicsIChyZXF1ZXN0LCByZXBseSkgPT4ge1xuXHRcdFx0cmVwbHkuY29kZSg0MDQpO1xuXHRcdFx0Ly8gTW9jayBBcGlDYWxsU2VydmljZS5zZW5kJ3MgZXJyb3IgaGFuZGxpbmdcblx0XHRcdHJlcGx5LnNlbmQoe1xuXHRcdFx0XHRlcnJvcjoge1xuXHRcdFx0XHRcdG1lc3NhZ2U6ICdVbmtub3duIEFQSSBlbmRwb2ludC4nLFxuXHRcdFx0XHRcdGNvZGU6ICdVTktOT1dOX0FQSV9FTkRQT0lOVCcsXG5cdFx0XHRcdFx0aWQ6ICcyY2EzYjc2OS01NDBhLTRmMDgtOWRkNS1iNWE4MjViNmQwZjEnLFxuXHRcdFx0XHRcdGtpbmQ6ICdjbGllbnQnLFxuXHRcdFx0XHR9LFxuXHRcdFx0fSk7XG5cdFx0fSk7XG5cblx0XHRkb25lKCk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJJbmplY3QiLCJJbmplY3RhYmxlIiwiY29ycyIsIm11bHRpcGFydCIsIk1vZHVsZVJlZiIsIkRJIiwiVXNlckVudGl0eVNlcnZpY2UiLCJiaW5kVGhpcyIsImVuZHBvaW50cyIsIkFwaUNhbGxTZXJ2aWNlIiwiU2lnbnVwQXBpU2VydmljZSIsIlNpZ25pbkFwaVNlcnZpY2UiLCJTaWduaW5XaXRoUGFzc2tleUFwaVNlcnZpY2UiLCJBcGlTZXJ2ZXJTZXJ2aWNlIiwibW9kdWxlUmVmIiwiY29uZmlnIiwiaW5zdGFuY2VzUmVwb3NpdG9yeSIsImFjY2Vzc1Rva2Vuc1JlcG9zaXRvcnkiLCJ1c2VyRW50aXR5U2VydmljZSIsImFwaUNhbGxTZXJ2aWNlIiwic2lnbnVwQXBpU2VydmljZSIsInNpZ25pbkFwaVNlcnZpY2UiLCJzaWduaW5XaXRoUGFzc2tleUFwaVNlcnZpY2UiLCJjcmVhdGVTZXJ2ZXIiLCJmYXN0aWZ5Iiwib3B0aW9ucyIsImRvbmUiLCJyZWdpc3RlciIsIm9yaWdpbiIsImxpbWl0cyIsImZpbGVTaXplIiwibWF4RmlsZVNpemUiLCJmaWxlcyIsImFkZEhvb2siLCJyZXF1ZXN0IiwicmVwbHkiLCJoZWFkZXIiLCJlbmRwb2ludCIsImVwIiwibmFtZSIsIm1ldGEiLCJwYXJhbXMiLCJleGVjIiwiZ2V0Iiwic3RyaWN0IiwicmVxdWlyZUZpbGUiLCJhbGwiLCJtZXRob2QiLCJhbGxvd0dldCIsImNvZGUiLCJzZW5kIiwiaGFuZGxlTXVsdGlwYXJ0UmVxdWVzdCIsImJvZHlMaW1pdCIsImhhbmRsZVJlcXVlc3QiLCJwb3N0Iiwic2lnbnVwIiwic2lnbmluIiwic2lnbnVwUGVuZGluZyIsImluc3RhbmNlcyIsImZpbmQiLCJzZWxlY3QiLCJ3aGVyZSIsInN1c3BlbnNpb25TdGF0ZSIsIm1hcCIsImluc3RhbmNlIiwiaG9zdCIsInRva2VuIiwiZmluZE9uZUJ5Iiwic2Vzc2lvbiIsImZldGNoZWQiLCJ1cGRhdGUiLCJpZCIsIm9rIiwidXNlciIsInBhY2siLCJ1c2VySWQiLCJzY2hlbWEiLCJpbmNsdWRlcyIsImVycm9yIiwibWVzc2FnZSIsImtpbmQiXSwibWFwcGluZ3MiOiI7Ozs7Ozs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBU0EsTUFBTSxFQUFFQyxVQUFVLFFBQVEsaUJBQWlCO0FBQ3BELE9BQU9DLFVBQVUsZ0JBQWdCO0FBQ2pDLE9BQU9DLGVBQWUscUJBQXFCO0FBQzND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