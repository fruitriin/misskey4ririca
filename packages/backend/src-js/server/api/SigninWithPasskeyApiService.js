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
 */ import { randomUUID } from "crypto";
import { Inject, Injectable } from "@nestjs/common";
import { IsNull } from "typeorm";
import { DI } from "../../di-symbols.js";
import { getIpHash } from "../../misc/get-ip-hash.js";
import { IdService } from "../../core/IdService.js";
import { bindThis } from "../../decorators.js";
import { WebAuthnService } from "../../core/WebAuthnService.js";
import { LoggerService } from "../../core/LoggerService.js";
import { RateLimiterService } from "./RateLimiterService.js";
import { SigninService } from "./SigninService.js";
export class SigninWithPasskeyApiService {
    config;
    usersRepository;
    userProfilesRepository;
    signinsRepository;
    idService;
    rateLimiterService;
    signinService;
    webAuthnService;
    loggerService;
    logger;
    constructor(config, usersRepository, userProfilesRepository, signinsRepository, idService, rateLimiterService, signinService, webAuthnService, loggerService){
        this.config = config;
        this.usersRepository = usersRepository;
        this.userProfilesRepository = userProfilesRepository;
        this.signinsRepository = signinsRepository;
        this.idService = idService;
        this.rateLimiterService = rateLimiterService;
        this.signinService = signinService;
        this.webAuthnService = webAuthnService;
        this.loggerService = loggerService;
        this.logger = this.loggerService.getLogger('PasskeyAuth');
    }
    async signin(request, reply) {
        reply.header('Access-Control-Allow-Origin', this.config.url);
        reply.header('Access-Control-Allow-Credentials', 'true');
        const body = request.body;
        const credential = body['credential'];
        function error(status, error) {
            reply.code(status);
            return {
                error
            };
        }
        const fail = async (userId, status, failure)=>{
            // Append signin history
            await this.signinsRepository.insert({
                id: this.idService.gen(),
                userId: userId,
                ip: request.ip,
                headers: request.headers,
                success: false
            });
            return error(status ?? 500, failure ?? {
                id: '4e30e80c-e338-45a0-8c8f-44455efa3b76'
            });
        };
        if (this.config.enableIpRateLimit) {
            if (process.env.NODE_ENV === 'production' && (request.ip === '::1' || request.ip === '127.0.0.1')) {
                this.logger.warn('Recieved signin with passkey request from localhost IP address for rate limiting in production environment. This is likely due to an improper trustProxy setting in the config file.');
            }
            try {
                // Not more than 1 API call per 250ms and not more than 100 attempts per 30min
                // NOTE: 1 Sign-in require 2 API calls
                await this.rateLimiterService.limit({
                    key: 'signin-with-passkey',
                    duration: 60 * 30 * 1000,
                    max: 200,
                    minInterval: 250
                }, getIpHash(request.ip));
            } catch (_) {
                reply.code(429);
                return {
                    error: {
                        message: 'Too many failed attempts to sign in. Try again later.',
                        code: 'TOO_MANY_AUTHENTICATION_FAILURES',
                        id: '22d05606-fbcf-421a-a2db-b32610dcfd1b'
                    }
                };
            }
        }
        // Initiate Passkey Auth challenge with context
        if (!credential) {
            const context = randomUUID();
            this.logger.info(`Initiate Passkey challenge: context: ${context}`);
            const authChallengeOptions = {
                option: await this.webAuthnService.initiateSignInWithPasskeyAuthentication(context),
                context: context
            };
            reply.code(200);
            return authChallengeOptions;
        }
        const context = body.context;
        if (!context || typeof context !== 'string') {
            // If try Authentication without context
            return error(400, {
                id: '1658cc2e-4495-461f-aee4-d403cdf073c1'
            });
        }
        this.logger.debug(`Try Sign-in with Passkey: context: ${context}`);
        let authorizedUserId;
        try {
            authorizedUserId = await this.webAuthnService.verifySignInWithPasskeyAuthentication(context, credential);
        } catch (err) {
            this.logger.warn(`Passkey challenge Verify error! : ${err}`);
            const errorId = err.id;
            return error(403, {
                id: errorId
            });
        }
        if (!authorizedUserId) {
            return error(403, {
                id: '932c904e-9460-45b7-9ce6-7ed33be7eb2c'
            });
        }
        // Fetch user
        const user = await this.usersRepository.findOneBy({
            id: authorizedUserId,
            host: IsNull()
        });
        if (user == null) {
            return error(403, {
                id: '652f899f-66d4-490e-993e-6606c8ec04c3'
            });
        }
        if (user.isSuspended) {
            return error(403, {
                id: 'e03a5f46-d309-4865-9b69-56282d94e1eb'
            });
        }
        const profile = await this.userProfilesRepository.findOneByOrFail({
            userId: user.id
        });
        // Authentication was successful, but passwordless login is not enabled
        if (!profile.usePasswordLessLogin) {
            return await fail(user.id, 403, {
                id: '2d84773e-f7b7-4d0b-8f72-bb69b584c912'
            });
        }
        const signinResponse = this.signinService.signin(request, reply, user);
        return {
            signinResponse: signinResponse
        };
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof FastifyRequest === "undefined" ? Object : FastifyRequest,
        typeof FastifyReply === "undefined" ? Object : FastifyReply
    ]),
    _ts_metadata("design:returntype", Promise)
], SigninWithPasskeyApiService.prototype, "signin", null);
SigninWithPasskeyApiService = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.config)),
    _ts_param(1, Inject(DI.usersRepository)),
    _ts_param(2, Inject(DI.userProfilesRepository)),
    _ts_param(3, Inject(DI.signinsRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof Config === "undefined" ? Object : Config,
        typeof UsersRepository === "undefined" ? Object : UsersRepository,
        typeof UserProfilesRepository === "undefined" ? Object : UserProfilesRepository,
        typeof SigninsRepository === "undefined" ? Object : SigninsRepository,
        typeof IdService === "undefined" ? Object : IdService,
        typeof RateLimiterService === "undefined" ? Object : RateLimiterService,
        typeof SigninService === "undefined" ? Object : SigninService,
        typeof WebAuthnService === "undefined" ? Object : WebAuthnService,
        typeof LoggerService === "undefined" ? Object : LoggerService
    ])
], SigninWithPasskeyApiService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL1NpZ25pbldpdGhQYXNza2V5QXBpU2VydmljZS50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgcmFuZG9tVVVJRCB9IGZyb20gJ2NyeXB0byc7XG5pbXBvcnQgeyBJbmplY3QsIEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgeyBJc051bGwgfSBmcm9tICd0eXBlb3JtJztcbmltcG9ydCB7IERJIH0gZnJvbSAnQC9kaS1zeW1ib2xzLmpzJztcbmltcG9ydCB0eXBlIHtcblx0U2lnbmluc1JlcG9zaXRvcnksXG5cdFVzZXJQcm9maWxlc1JlcG9zaXRvcnksXG5cdFVzZXJzUmVwb3NpdG9yeSxcbn0gZnJvbSAnQC9tb2RlbHMvXy5qcyc7XG5pbXBvcnQgdHlwZSB7IENvbmZpZyB9IGZyb20gJ0AvY29uZmlnLmpzJztcbmltcG9ydCB7IGdldElwSGFzaCB9IGZyb20gJ0AvbWlzYy9nZXQtaXAtaGFzaC5qcyc7XG5pbXBvcnQgdHlwZSB7IE1pTG9jYWxVc2VyLCBNaVVzZXIgfSBmcm9tICdAL21vZGVscy9Vc2VyLmpzJztcbmltcG9ydCB7IElkU2VydmljZSB9IGZyb20gJ0AvY29yZS9JZFNlcnZpY2UuanMnO1xuaW1wb3J0IHsgYmluZFRoaXMgfSBmcm9tICdAL2RlY29yYXRvcnMuanMnO1xuaW1wb3J0IHsgV2ViQXV0aG5TZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL1dlYkF1dGhuU2VydmljZS5qcyc7XG5pbXBvcnQgTG9nZ2VyIGZyb20gJ0AvbG9nZ2VyLmpzJztcbmltcG9ydCB7IExvZ2dlclNlcnZpY2UgfSBmcm9tICdAL2NvcmUvTG9nZ2VyU2VydmljZS5qcyc7XG5pbXBvcnQgdHlwZSB7IElkZW50aWZpYWJsZUVycm9yIH0gZnJvbSAnQC9taXNjL2lkZW50aWZpYWJsZS1lcnJvci5qcyc7XG5pbXBvcnQgeyBSYXRlTGltaXRlclNlcnZpY2UgfSBmcm9tICcuL1JhdGVMaW1pdGVyU2VydmljZS5qcyc7XG5pbXBvcnQgeyBTaWduaW5TZXJ2aWNlIH0gZnJvbSAnLi9TaWduaW5TZXJ2aWNlLmpzJztcbmltcG9ydCB0eXBlIHsgQXV0aGVudGljYXRpb25SZXNwb25zZUpTT04gfSBmcm9tICdAc2ltcGxld2ViYXV0aG4vdHlwZXMnO1xuaW1wb3J0IHR5cGUgeyBGYXN0aWZ5UmVwbHksIEZhc3RpZnlSZXF1ZXN0IH0gZnJvbSAnZmFzdGlmeSc7XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBjbGFzcyBTaWduaW5XaXRoUGFzc2tleUFwaVNlcnZpY2Uge1xuXHRwcml2YXRlIGxvZ2dlcjogTG9nZ2VyO1xuXHRjb25zdHJ1Y3Rvcihcblx0XHRASW5qZWN0KERJLmNvbmZpZylcblx0XHRwcml2YXRlIGNvbmZpZzogQ29uZmlnLFxuXG5cdFx0QEluamVjdChESS51c2Vyc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSB1c2Vyc1JlcG9zaXRvcnk6IFVzZXJzUmVwb3NpdG9yeSxcblxuXHRcdEBJbmplY3QoREkudXNlclByb2ZpbGVzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIHVzZXJQcm9maWxlc1JlcG9zaXRvcnk6IFVzZXJQcm9maWxlc1JlcG9zaXRvcnksXG5cblx0XHRASW5qZWN0KERJLnNpZ25pbnNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgc2lnbmluc1JlcG9zaXRvcnk6IFNpZ25pbnNSZXBvc2l0b3J5LFxuXG5cdFx0cHJpdmF0ZSBpZFNlcnZpY2U6IElkU2VydmljZSxcblx0XHRwcml2YXRlIHJhdGVMaW1pdGVyU2VydmljZTogUmF0ZUxpbWl0ZXJTZXJ2aWNlLFxuXHRcdHByaXZhdGUgc2lnbmluU2VydmljZTogU2lnbmluU2VydmljZSxcblx0XHRwcml2YXRlIHdlYkF1dGhuU2VydmljZTogV2ViQXV0aG5TZXJ2aWNlLFxuXHRcdHByaXZhdGUgbG9nZ2VyU2VydmljZTogTG9nZ2VyU2VydmljZSxcblx0KSB7XG5cdFx0dGhpcy5sb2dnZXIgPSB0aGlzLmxvZ2dlclNlcnZpY2UuZ2V0TG9nZ2VyKCdQYXNza2V5QXV0aCcpO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyBzaWduaW4oXG5cdFx0cmVxdWVzdDogRmFzdGlmeVJlcXVlc3Q8e1xuXHRcdFx0Qm9keToge1xuXHRcdFx0XHRjcmVkZW50aWFsPzogQXV0aGVudGljYXRpb25SZXNwb25zZUpTT047XG5cdFx0XHRcdGNvbnRleHQ/OiBzdHJpbmc7XG5cdFx0XHR9O1xuXHRcdH0+LFxuXHRcdHJlcGx5OiBGYXN0aWZ5UmVwbHksXG5cdCkge1xuXHRcdHJlcGx5LmhlYWRlcignQWNjZXNzLUNvbnRyb2wtQWxsb3ctT3JpZ2luJywgdGhpcy5jb25maWcudXJsKTtcblx0XHRyZXBseS5oZWFkZXIoJ0FjY2Vzcy1Db250cm9sLUFsbG93LUNyZWRlbnRpYWxzJywgJ3RydWUnKTtcblxuXHRcdGNvbnN0IGJvZHkgPSByZXF1ZXN0LmJvZHk7XG5cdFx0Y29uc3QgY3JlZGVudGlhbCA9IGJvZHlbJ2NyZWRlbnRpYWwnXTtcblxuXHRcdGZ1bmN0aW9uIGVycm9yKHN0YXR1czogbnVtYmVyLCBlcnJvcjogeyBpZDogc3RyaW5nIH0pIHtcblx0XHRcdHJlcGx5LmNvZGUoc3RhdHVzKTtcblx0XHRcdHJldHVybiB7IGVycm9yIH07XG5cdFx0fVxuXG5cdFx0Y29uc3QgZmFpbCA9IGFzeW5jICh1c2VySWQ6IE1pVXNlclsnaWQnXSwgc3RhdHVzPzogbnVtYmVyLCBmYWlsdXJlPzogeyBpZDogc3RyaW5nIH0pID0+IHtcblx0XHRcdC8vIEFwcGVuZCBzaWduaW4gaGlzdG9yeVxuXHRcdFx0YXdhaXQgdGhpcy5zaWduaW5zUmVwb3NpdG9yeS5pbnNlcnQoe1xuXHRcdFx0XHRpZDogdGhpcy5pZFNlcnZpY2UuZ2VuKCksXG5cdFx0XHRcdHVzZXJJZDogdXNlcklkLFxuXHRcdFx0XHRpcDogcmVxdWVzdC5pcCxcblx0XHRcdFx0aGVhZGVyczogcmVxdWVzdC5oZWFkZXJzIGFzIGFueSxcblx0XHRcdFx0c3VjY2VzczogZmFsc2UsXG5cdFx0XHR9KTtcblx0XHRcdHJldHVybiBlcnJvcihzdGF0dXMgPz8gNTAwLCBmYWlsdXJlID8/IHsgaWQ6ICc0ZTMwZTgwYy1lMzM4LTQ1YTAtOGM4Zi00NDQ1NWVmYTNiNzYnIH0pO1xuXHRcdH07XG5cblx0XHRpZiAodGhpcy5jb25maWcuZW5hYmxlSXBSYXRlTGltaXQpIHtcblx0XHRcdGlmIChwcm9jZXNzLmVudi5OT0RFX0VOViA9PT0gJ3Byb2R1Y3Rpb24nICYmIChyZXF1ZXN0LmlwID09PSAnOjoxJyB8fCByZXF1ZXN0LmlwID09PSAnMTI3LjAuMC4xJykpIHtcblx0XHRcdFx0dGhpcy5sb2dnZXIud2FybignUmVjaWV2ZWQgc2lnbmluIHdpdGggcGFzc2tleSByZXF1ZXN0IGZyb20gbG9jYWxob3N0IElQIGFkZHJlc3MgZm9yIHJhdGUgbGltaXRpbmcgaW4gcHJvZHVjdGlvbiBlbnZpcm9ubWVudC4gVGhpcyBpcyBsaWtlbHkgZHVlIHRvIGFuIGltcHJvcGVyIHRydXN0UHJveHkgc2V0dGluZyBpbiB0aGUgY29uZmlnIGZpbGUuJyk7XG5cdFx0XHR9XG5cblx0XHRcdHRyeSB7XG5cdFx0XHQvLyBOb3QgbW9yZSB0aGFuIDEgQVBJIGNhbGwgcGVyIDI1MG1zIGFuZCBub3QgbW9yZSB0aGFuIDEwMCBhdHRlbXB0cyBwZXIgMzBtaW5cblx0XHRcdC8vIE5PVEU6IDEgU2lnbi1pbiByZXF1aXJlIDIgQVBJIGNhbGxzXG5cdFx0XHRcdGF3YWl0IHRoaXMucmF0ZUxpbWl0ZXJTZXJ2aWNlLmxpbWl0KHsga2V5OiAnc2lnbmluLXdpdGgtcGFzc2tleScsIGR1cmF0aW9uOiA2MCAqIDMwICogMTAwMCwgbWF4OiAyMDAsIG1pbkludGVydmFsOiAyNTAgfSwgZ2V0SXBIYXNoKHJlcXVlc3QuaXApKTtcblx0XHRcdH0gY2F0Y2ggKF8pIHtcblx0XHRcdFx0cmVwbHkuY29kZSg0MjkpO1xuXHRcdFx0XHRyZXR1cm4ge1xuXHRcdFx0XHRcdGVycm9yOiB7XG5cdFx0XHRcdFx0XHRtZXNzYWdlOiAnVG9vIG1hbnkgZmFpbGVkIGF0dGVtcHRzIHRvIHNpZ24gaW4uIFRyeSBhZ2FpbiBsYXRlci4nLFxuXHRcdFx0XHRcdFx0Y29kZTogJ1RPT19NQU5ZX0FVVEhFTlRJQ0FUSU9OX0ZBSUxVUkVTJyxcblx0XHRcdFx0XHRcdGlkOiAnMjJkMDU2MDYtZmJjZi00MjFhLWEyZGItYjMyNjEwZGNmZDFiJyxcblx0XHRcdFx0XHR9LFxuXHRcdFx0XHR9O1xuXHRcdFx0fVxuXHRcdH1cblxuXHRcdC8vIEluaXRpYXRlIFBhc3NrZXkgQXV0aCBjaGFsbGVuZ2Ugd2l0aCBjb250ZXh0XG5cdFx0aWYgKCFjcmVkZW50aWFsKSB7XG5cdFx0XHRjb25zdCBjb250ZXh0ID0gcmFuZG9tVVVJRCgpO1xuXHRcdFx0dGhpcy5sb2dnZXIuaW5mbyhgSW5pdGlhdGUgUGFzc2tleSBjaGFsbGVuZ2U6IGNvbnRleHQ6ICR7Y29udGV4dH1gKTtcblx0XHRcdGNvbnN0IGF1dGhDaGFsbGVuZ2VPcHRpb25zID0ge1xuXHRcdFx0XHRvcHRpb246IGF3YWl0IHRoaXMud2ViQXV0aG5TZXJ2aWNlLmluaXRpYXRlU2lnbkluV2l0aFBhc3NrZXlBdXRoZW50aWNhdGlvbihjb250ZXh0KSxcblx0XHRcdFx0Y29udGV4dDogY29udGV4dCxcblx0XHRcdH07XG5cdFx0XHRyZXBseS5jb2RlKDIwMCk7XG5cdFx0XHRyZXR1cm4gYXV0aENoYWxsZW5nZU9wdGlvbnM7XG5cdFx0fVxuXG5cdFx0Y29uc3QgY29udGV4dCA9IGJvZHkuY29udGV4dDtcblx0XHRpZiAoIWNvbnRleHQgfHwgdHlwZW9mIGNvbnRleHQgIT09ICdzdHJpbmcnKSB7XG5cdFx0XHQvLyBJZiB0cnkgQXV0aGVudGljYXRpb24gd2l0aG91dCBjb250ZXh0XG5cdFx0XHRyZXR1cm4gZXJyb3IoNDAwLCB7XG5cdFx0XHRcdGlkOiAnMTY1OGNjMmUtNDQ5NS00NjFmLWFlZTQtZDQwM2NkZjA3M2MxJyxcblx0XHRcdH0pO1xuXHRcdH1cblxuXHRcdHRoaXMubG9nZ2VyLmRlYnVnKGBUcnkgU2lnbi1pbiB3aXRoIFBhc3NrZXk6IGNvbnRleHQ6ICR7Y29udGV4dH1gKTtcblxuXHRcdGxldCBhdXRob3JpemVkVXNlcklkOiBNaVVzZXJbJ2lkJ10gfCBudWxsO1xuXHRcdHRyeSB7XG5cdFx0XHRhdXRob3JpemVkVXNlcklkID0gYXdhaXQgdGhpcy53ZWJBdXRoblNlcnZpY2UudmVyaWZ5U2lnbkluV2l0aFBhc3NrZXlBdXRoZW50aWNhdGlvbihjb250ZXh0LCBjcmVkZW50aWFsKTtcblx0XHR9IGNhdGNoIChlcnIpIHtcblx0XHRcdHRoaXMubG9nZ2VyLndhcm4oYFBhc3NrZXkgY2hhbGxlbmdlIFZlcmlmeSBlcnJvciEgOiAke2Vycn1gKTtcblx0XHRcdGNvbnN0IGVycm9ySWQgPSAoZXJyIGFzIElkZW50aWZpYWJsZUVycm9yKS5pZDtcblx0XHRcdHJldHVybiBlcnJvcig0MDMsIHtcblx0XHRcdFx0aWQ6IGVycm9ySWQsXG5cdFx0XHR9KTtcblx0XHR9XG5cblx0XHRpZiAoIWF1dGhvcml6ZWRVc2VySWQpIHtcblx0XHRcdHJldHVybiBlcnJvcig0MDMsIHtcblx0XHRcdFx0aWQ6ICc5MzJjOTA0ZS05NDYwLTQ1YjctOWNlNi03ZWQzM2JlN2ViMmMnLFxuXHRcdFx0fSk7XG5cdFx0fVxuXG5cdFx0Ly8gRmV0Y2ggdXNlclxuXHRcdGNvbnN0IHVzZXIgPSBhd2FpdCB0aGlzLnVzZXJzUmVwb3NpdG9yeS5maW5kT25lQnkoe1xuXHRcdFx0aWQ6IGF1dGhvcml6ZWRVc2VySWQsXG5cdFx0XHRob3N0OiBJc051bGwoKSxcblx0XHR9KSBhcyBNaUxvY2FsVXNlciB8IG51bGw7XG5cblx0XHRpZiAodXNlciA9PSBudWxsKSB7XG5cdFx0XHRyZXR1cm4gZXJyb3IoNDAzLCB7XG5cdFx0XHRcdGlkOiAnNjUyZjg5OWYtNjZkNC00OTBlLTk5M2UtNjYwNmM4ZWMwNGMzJyxcblx0XHRcdH0pO1xuXHRcdH1cblxuXHRcdGlmICh1c2VyLmlzU3VzcGVuZGVkKSB7XG5cdFx0XHRyZXR1cm4gZXJyb3IoNDAzLCB7XG5cdFx0XHRcdGlkOiAnZTAzYTVmNDYtZDMwOS00ODY1LTliNjktNTYyODJkOTRlMWViJyxcblx0XHRcdH0pO1xuXHRcdH1cblxuXHRcdGNvbnN0IHByb2ZpbGUgPSBhd2FpdCB0aGlzLnVzZXJQcm9maWxlc1JlcG9zaXRvcnkuZmluZE9uZUJ5T3JGYWlsKHsgdXNlcklkOiB1c2VyLmlkIH0pO1xuXG5cdFx0Ly8gQXV0aGVudGljYXRpb24gd2FzIHN1Y2Nlc3NmdWwsIGJ1dCBwYXNzd29yZGxlc3MgbG9naW4gaXMgbm90IGVuYWJsZWRcblx0XHRpZiAoIXByb2ZpbGUudXNlUGFzc3dvcmRMZXNzTG9naW4pIHtcblx0XHRcdHJldHVybiBhd2FpdCBmYWlsKHVzZXIuaWQsIDQwMywge1xuXHRcdFx0XHRpZDogJzJkODQ3NzNlLWY3YjctNGQwYi04ZjcyLWJiNjliNTg0YzkxMicsXG5cdFx0XHR9KTtcblx0XHR9XG5cblx0XHRjb25zdCBzaWduaW5SZXNwb25zZSA9IHRoaXMuc2lnbmluU2VydmljZS5zaWduaW4ocmVxdWVzdCwgcmVwbHksIHVzZXIpO1xuXHRcdHJldHVybiB7XG5cdFx0XHRzaWduaW5SZXNwb25zZTogc2lnbmluUmVzcG9uc2UsXG5cdFx0fTtcblx0fVxufVxuIl0sIm5hbWVzIjpbInJhbmRvbVVVSUQiLCJJbmplY3QiLCJJbmplY3RhYmxlIiwiSXNOdWxsIiwiREkiLCJnZXRJcEhhc2giLCJJZFNlcnZpY2UiLCJiaW5kVGhpcyIsIldlYkF1dGhuU2VydmljZSIsIkxvZ2dlclNlcnZpY2UiLCJSYXRlTGltaXRlclNlcnZpY2UiLCJTaWduaW5TZXJ2aWNlIiwiU2lnbmluV2l0aFBhc3NrZXlBcGlTZXJ2aWNlIiwibG9nZ2VyIiwiY29uZmlnIiwidXNlcnNSZXBvc2l0b3J5IiwidXNlclByb2ZpbGVzUmVwb3NpdG9yeSIsInNpZ25pbnNSZXBvc2l0b3J5IiwiaWRTZXJ2aWNlIiwicmF0ZUxpbWl0ZXJTZXJ2aWNlIiwic2lnbmluU2VydmljZSIsIndlYkF1dGhuU2VydmljZSIsImxvZ2dlclNlcnZpY2UiLCJnZXRMb2dnZXIiLCJzaWduaW4iLCJyZXF1ZXN0IiwicmVwbHkiLCJoZWFkZXIiLCJ1cmwiLCJib2R5IiwiY3JlZGVudGlhbCIsImVycm9yIiwic3RhdHVzIiwiY29kZSIsImZhaWwiLCJ1c2VySWQiLCJmYWlsdXJlIiwiaW5zZXJ0IiwiaWQiLCJnZW4iLCJpcCIsImhlYWRlcnMiLCJzdWNjZXNzIiwiZW5hYmxlSXBSYXRlTGltaXQiLCJwcm9jZXNzIiwiZW52IiwiTk9ERV9FTlYiLCJ3YXJuIiwibGltaXQiLCJrZXkiLCJkdXJhdGlvbiIsIm1heCIsIm1pbkludGVydmFsIiwiXyIsIm1lc3NhZ2UiLCJjb250ZXh0IiwiaW5mbyIsImF1dGhDaGFsbGVuZ2VPcHRpb25zIiwib3B0aW9uIiwiaW5pdGlhdGVTaWduSW5XaXRoUGFzc2tleUF1dGhlbnRpY2F0aW9uIiwiZGVidWciLCJhdXRob3JpemVkVXNlcklkIiwidmVyaWZ5U2lnbkluV2l0aFBhc3NrZXlBdXRoZW50aWNhdGlvbiIsImVyciIsImVycm9ySWQiLCJ1c2VyIiwiZmluZE9uZUJ5IiwiaG9zdCIsImlzU3VzcGVuZGVkIiwicHJvZmlsZSIsImZpbmRPbmVCeU9yRmFpbCIsInVzZVBhc3N3b3JkTGVzc0xvZ2luIiwic2lnbmluUmVzcG9uc2UiXSwibWFwcGluZ3MiOiI7Ozs7Ozs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBU0EsVUFBVSxRQUFRLFNBQVM7QUFDcEMsU0FBU0MsTUFBTSxFQUFFQyxVQUFVLFFBQVEsaUJBQWlCO0FBQ3BELFNBQVNDLE1BQU0sUUFBUSxVQUFVO0FBQ2pDLFNBQVNDLEVBQUUsUUFBUSxzQkFBa0I7QUFPckMsU0FBU0MsU0FBUyxRQUFRLDRCQUF3QjtBQUVsRCxTQUFTQyxTQUFTLFFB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