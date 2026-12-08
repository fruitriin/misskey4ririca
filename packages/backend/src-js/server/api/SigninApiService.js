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
import bcrypt from "bcryptjs";
import { IsNull } from "typeorm";
import { DI } from "../../di-symbols.js";
import { getIpHash } from "../../misc/get-ip-hash.js";
import { IdService } from "../../core/IdService.js";
import { bindThis } from "../../decorators.js";
import { WebAuthnService } from "../../core/WebAuthnService.js";
import { UserAuthService } from "../../core/UserAuthService.js";
import { CaptchaService } from "../../core/CaptchaService.js";
import { LoggerService } from "../../core/LoggerService.js";
import { FastifyReplyError } from "../../misc/fastify-reply-error.js";
import { RateLimiterService } from "./RateLimiterService.js";
import { SigninService } from "./SigninService.js";
export class SigninApiService {
    config;
    meta;
    usersRepository;
    userProfilesRepository;
    userSecurityKeysRepository;
    signinsRepository;
    loggerService;
    idService;
    rateLimiterService;
    signinService;
    userAuthService;
    webAuthnService;
    captchaService;
    logger;
    constructor(config, meta, usersRepository, userProfilesRepository, userSecurityKeysRepository, signinsRepository, loggerService, idService, rateLimiterService, signinService, userAuthService, webAuthnService, captchaService){
        this.config = config;
        this.meta = meta;
        this.usersRepository = usersRepository;
        this.userProfilesRepository = userProfilesRepository;
        this.userSecurityKeysRepository = userSecurityKeysRepository;
        this.signinsRepository = signinsRepository;
        this.loggerService = loggerService;
        this.idService = idService;
        this.rateLimiterService = rateLimiterService;
        this.signinService = signinService;
        this.userAuthService = userAuthService;
        this.webAuthnService = webAuthnService;
        this.captchaService = captchaService;
        this.logger = this.loggerService.getLogger('Signin');
    }
    async signin(request, reply) {
        reply.header('Access-Control-Allow-Origin', this.config.url);
        reply.header('Access-Control-Allow-Credentials', 'true');
        const body = request.body;
        const username = body['username'];
        const password = body['password'];
        const token = body['token'];
        function error(status, error) {
            reply.code(status);
            return {
                error
            };
        }
        // not more than 1 attempt per second and not more than 10 attempts per hour
        if (this.config.enableIpRateLimit) {
            if (process.env.NODE_ENV === 'production' && (request.ip === '::1' || request.ip === '127.0.0.1')) {
                this.logger.warn('Recieved signin request from localhost IP address for rate limiting in production environment. This is likely due to an improper trustProxy setting in the config file.');
            }
            const rateLimit = await this.rateLimiterService.limit({
                key: 'signin',
                duration: 60 * 60 * 1000,
                max: 10,
                minInterval: 1000
            }, getIpHash(request.ip));
            if (rateLimit != null) {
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
        if (typeof username !== 'string') {
            reply.code(400);
            return;
        }
        if (token != null && typeof token !== 'string') {
            reply.code(400);
            return;
        }
        // Fetch user
        const user = await this.usersRepository.findOneBy({
            usernameLower: username.toLowerCase(),
            host: IsNull()
        });
        if (user == null) {
            return error(404, {
                id: '6cc579cc-885d-43d8-95c2-b8c7fc963280'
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
        const securityKeysAvailable = await this.userSecurityKeysRepository.countBy({
            userId: user.id
        }).then((result)=>result >= 1);
        if (password == null) {
            reply.code(200);
            if (profile.twoFactorEnabled) {
                return {
                    finished: false,
                    next: 'password'
                };
            } else {
                return {
                    finished: false,
                    next: 'captcha'
                };
            }
        }
        if (typeof password !== 'string') {
            reply.code(400);
            return;
        }
        // Compare password
        const same = await bcrypt.compare(password, profile.password);
        const fail = async (status, failure)=>{
            // Append signin history
            await this.signinsRepository.insert({
                id: this.idService.gen(),
                userId: user.id,
                ip: request.ip,
                headers: request.headers,
                success: false
            });
            return error(status ?? 500, failure ?? {
                id: '4e30e80c-e338-45a0-8c8f-44455efa3b76'
            });
        };
        if (!profile.twoFactorEnabled) {
            if (process.env.NODE_ENV !== 'test') {
                if (this.meta.enableHcaptcha && this.meta.hcaptchaSecretKey) {
                    await this.captchaService.verifyHcaptcha(this.meta.hcaptchaSecretKey, body['hcaptcha-response']).catch((err)=>{
                        throw new FastifyReplyError(400, err);
                    });
                }
                if (this.meta.enableMcaptcha && this.meta.mcaptchaSecretKey && this.meta.mcaptchaSitekey && this.meta.mcaptchaInstanceUrl) {
                    await this.captchaService.verifyMcaptcha(this.meta.mcaptchaSecretKey, this.meta.mcaptchaSitekey, this.meta.mcaptchaInstanceUrl, body['m-captcha-response']).catch((err)=>{
                        throw new FastifyReplyError(400, err);
                    });
                }
                if (this.meta.enableRecaptcha && this.meta.recaptchaSecretKey) {
                    await this.captchaService.verifyRecaptcha(this.meta.recaptchaSecretKey, body['g-recaptcha-response']).catch((err)=>{
                        throw new FastifyReplyError(400, err);
                    });
                }
                if (this.meta.enableTurnstile && this.meta.turnstileSecretKey) {
                    await this.captchaService.verifyTurnstile(this.meta.turnstileSecretKey, body['turnstile-response']).catch((err)=>{
                        throw new FastifyReplyError(400, err);
                    });
                }
                if (this.meta.enableTestcaptcha) {
                    await this.captchaService.verifyTestcaptcha(body['testcaptcha-response']).catch((err)=>{
                        throw new FastifyReplyError(400, err);
                    });
                }
            }
            if (same) {
                return this.signinService.signin(request, reply, user);
            } else {
                return await fail(403, {
                    id: '932c904e-9460-45b7-9ce6-7ed33be7eb2c'
                });
            }
        }
        if (token) {
            if (!same) {
                return await fail(403, {
                    id: '932c904e-9460-45b7-9ce6-7ed33be7eb2c'
                });
            }
            try {
                await this.userAuthService.twoFactorAuthenticate(profile, token);
            } catch (_) {
                return await fail(403, {
                    id: 'cdf1235b-ac71-46d4-a3a6-84ccce48df6f'
                });
            }
            return this.signinService.signin(request, reply, user);
        } else if (body.credential) {
            if (!same && !profile.usePasswordLessLogin) {
                return await fail(403, {
                    id: '932c904e-9460-45b7-9ce6-7ed33be7eb2c'
                });
            }
            const authorized = await this.webAuthnService.verifyAuthentication(user.id, body.credential);
            if (authorized) {
                return this.signinService.signin(request, reply, user);
            } else {
                return await fail(403, {
                    id: '93b86c4b-72f9-40eb-9815-798928603d1e'
                });
            }
        } else if (securityKeysAvailable) {
            if (!same && !profile.usePasswordLessLogin) {
                return await fail(403, {
                    id: '932c904e-9460-45b7-9ce6-7ed33be7eb2c'
                });
            }
            const authRequest = await this.webAuthnService.initiateAuthentication(user.id);
            reply.code(200);
            return {
                finished: false,
                next: 'passkey',
                authRequest
            };
        } else {
            if (!same || !profile.twoFactorEnabled) {
                return await fail(403, {
                    id: '932c904e-9460-45b7-9ce6-7ed33be7eb2c'
                });
            } else {
                reply.code(200);
                return {
                    finished: false,
                    next: 'totp'
                };
            }
        }
    // never get here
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
], SigninApiService.prototype, "signin", null);
SigninApiService = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.config)),
    _ts_param(1, Inject(DI.meta)),
    _ts_param(2, Inject(DI.usersRepository)),
    _ts_param(3, Inject(DI.userProfilesRepository)),
    _ts_param(4, Inject(DI.userSecurityKeysRepository)),
    _ts_param(5, Inject(DI.signinsRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof Config === "undefined" ? Object : Config,
        typeof MiMeta === "undefined" ? Object : MiMeta,
        typeof UsersRepository === "undefined" ? Object : UsersRepository,
        typeof UserProfilesRepository === "undefined" ? Object : UserProfilesRepository,
        typeof UserSecurityKeysRepository === "undefined" ? Object : UserSecurityKeysRepository,
        typeof SigninsRepository === "undefined" ? Object : SigninsRepository,
        typeof LoggerService === "undefined" ? Object : LoggerService,
        typeof IdService === "undefined" ? Object : IdService,
        typeof RateLimiterService === "undefined" ? Object : RateLimiterService,
        typeof SigninService === "undefined" ? Object : SigninService,
        typeof UserAuthService === "undefined" ? Object : UserAuthService,
        typeof WebAuthnService === "undefined" ? Object : WebAuthnService,
        typeof CaptchaService === "undefined" ? Object : CaptchaService
    ])
], SigninApiService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL1NpZ25pbkFwaVNlcnZpY2UudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEluamVjdCwgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCBiY3J5cHQgZnJvbSAnYmNyeXB0anMnO1xuaW1wb3J0IHsgSXNOdWxsIH0gZnJvbSAndHlwZW9ybSc7XG5pbXBvcnQgKiBhcyBNaXNza2V5IGZyb20gJ21pc3NrZXktanMnO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuaW1wb3J0IHR5cGUge1xuXHRNaU1ldGEsXG5cdFNpZ25pbnNSZXBvc2l0b3J5LFxuXHRVc2VyUHJvZmlsZXNSZXBvc2l0b3J5LFxuXHRVc2VyU2VjdXJpdHlLZXlzUmVwb3NpdG9yeSxcblx0VXNlcnNSZXBvc2l0b3J5LFxufSBmcm9tICdAL21vZGVscy9fLmpzJztcbmltcG9ydCB0eXBlIExvZ2dlciBmcm9tICdAL2xvZ2dlci5qcyc7XG5pbXBvcnQgdHlwZSB7IENvbmZpZyB9IGZyb20gJ0AvY29uZmlnLmpzJztcbmltcG9ydCB7IGdldElwSGFzaCB9IGZyb20gJ0AvbWlzYy9nZXQtaXAtaGFzaC5qcyc7XG5pbXBvcnQgdHlwZSB7IE1pTG9jYWxVc2VyIH0gZnJvbSAnQC9tb2RlbHMvVXNlci5qcyc7XG5pbXBvcnQgeyBJZFNlcnZpY2UgfSBmcm9tICdAL2NvcmUvSWRTZXJ2aWNlLmpzJztcbmltcG9ydCB7IGJpbmRUaGlzIH0gZnJvbSAnQC9kZWNvcmF0b3JzLmpzJztcbmltcG9ydCB7IFdlYkF1dGhuU2VydmljZSB9IGZyb20gJ0AvY29yZS9XZWJBdXRoblNlcnZpY2UuanMnO1xuaW1wb3J0IHsgVXNlckF1dGhTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL1VzZXJBdXRoU2VydmljZS5qcyc7XG5pbXBvcnQgeyBDYXB0Y2hhU2VydmljZSB9IGZyb20gJ0AvY29yZS9DYXB0Y2hhU2VydmljZS5qcyc7XG5pbXBvcnQgeyBMb2dnZXJTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL0xvZ2dlclNlcnZpY2UuanMnO1xuaW1wb3J0IHsgRmFzdGlmeVJlcGx5RXJyb3IgfSBmcm9tICdAL21pc2MvZmFzdGlmeS1yZXBseS1lcnJvci5qcyc7XG5pbXBvcnQgeyBSYXRlTGltaXRlclNlcnZpY2UgfSBmcm9tICcuL1JhdGVMaW1pdGVyU2VydmljZS5qcyc7XG5pbXBvcnQgeyBTaWduaW5TZXJ2aWNlIH0gZnJvbSAnLi9TaWduaW5TZXJ2aWNlLmpzJztcbmltcG9ydCB0eXBlIHsgQXV0aGVudGljYXRpb25SZXNwb25zZUpTT04gfSBmcm9tICdAc2ltcGxld2ViYXV0aG4vdHlwZXMnO1xuaW1wb3J0IHR5cGUgeyBGYXN0aWZ5UmVwbHksIEZhc3RpZnlSZXF1ZXN0IH0gZnJvbSAnZmFzdGlmeSc7XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBjbGFzcyBTaWduaW5BcGlTZXJ2aWNlIHtcblx0cHJpdmF0ZSBsb2dnZXI6IExvZ2dlcjtcblxuXHRjb25zdHJ1Y3Rvcihcblx0XHRASW5qZWN0KERJLmNvbmZpZylcblx0XHRwcml2YXRlIGNvbmZpZzogQ29uZmlnLFxuXG5cdFx0QEluamVjdChESS5tZXRhKVxuXHRcdHByaXZhdGUgbWV0YTogTWlNZXRhLFxuXG5cdFx0QEluamVjdChESS51c2Vyc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSB1c2Vyc1JlcG9zaXRvcnk6IFVzZXJzUmVwb3NpdG9yeSxcblxuXHRcdEBJbmplY3QoREkudXNlclByb2ZpbGVzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIHVzZXJQcm9maWxlc1JlcG9zaXRvcnk6IFVzZXJQcm9maWxlc1JlcG9zaXRvcnksXG5cblx0XHRASW5qZWN0KERJLnVzZXJTZWN1cml0eUtleXNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgdXNlclNlY3VyaXR5S2V5c1JlcG9zaXRvcnk6IFVzZXJTZWN1cml0eUtleXNSZXBvc2l0b3J5LFxuXG5cdFx0QEluamVjdChESS5zaWduaW5zUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIHNpZ25pbnNSZXBvc2l0b3J5OiBTaWduaW5zUmVwb3NpdG9yeSxcblxuXHRcdHByaXZhdGUgbG9nZ2VyU2VydmljZTogTG9nZ2VyU2VydmljZSxcblx0XHRwcml2YXRlIGlkU2VydmljZTogSWRTZXJ2aWNlLFxuXHRcdHByaXZhdGUgcmF0ZUxpbWl0ZXJTZXJ2aWNlOiBSYXRlTGltaXRlclNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBzaWduaW5TZXJ2aWNlOiBTaWduaW5TZXJ2aWNlLFxuXHRcdHByaXZhdGUgdXNlckF1dGhTZXJ2aWNlOiBVc2VyQXV0aFNlcnZpY2UsXG5cdFx0cHJpdmF0ZSB3ZWJBdXRoblNlcnZpY2U6IFdlYkF1dGhuU2VydmljZSxcblx0XHRwcml2YXRlIGNhcHRjaGFTZXJ2aWNlOiBDYXB0Y2hhU2VydmljZSxcblx0KSB7XG5cdFx0dGhpcy5sb2dnZXIgPSB0aGlzLmxvZ2dlclNlcnZpY2UuZ2V0TG9nZ2VyKCdTaWduaW4nKTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgc2lnbmluKFxuXHRcdHJlcXVlc3Q6IEZhc3RpZnlSZXF1ZXN0PHtcblx0XHRcdEJvZHk6IHtcblx0XHRcdFx0dXNlcm5hbWU6IHN0cmluZztcblx0XHRcdFx0cGFzc3dvcmQ/OiBzdHJpbmc7XG5cdFx0XHRcdHRva2VuPzogc3RyaW5nO1xuXHRcdFx0XHRjcmVkZW50aWFsPzogQXV0aGVudGljYXRpb25SZXNwb25zZUpTT047XG5cdFx0XHRcdCdoY2FwdGNoYS1yZXNwb25zZSc/OiBzdHJpbmc7XG5cdFx0XHRcdCdnLXJlY2FwdGNoYS1yZXNwb25zZSc/OiBzdHJpbmc7XG5cdFx0XHRcdCd0dXJuc3RpbGUtcmVzcG9uc2UnPzogc3RyaW5nO1xuXHRcdFx0XHQnbS1jYXB0Y2hhLXJlc3BvbnNlJz86IHN0cmluZztcblx0XHRcdFx0J3Rlc3RjYXB0Y2hhLXJlc3BvbnNlJz86IHN0cmluZztcblx0XHRcdH07XG5cdFx0fT4sXG5cdFx0cmVwbHk6IEZhc3RpZnlSZXBseSxcblx0KSB7XG5cdFx0cmVwbHkuaGVhZGVyKCdBY2Nlc3MtQ29udHJvbC1BbGxvdy1PcmlnaW4nLCB0aGlzLmNvbmZpZy51cmwpO1xuXHRcdHJlcGx5LmhlYWRlcignQWNjZXNzLUNvbnRyb2wtQWxsb3ctQ3JlZGVudGlhbHMnLCAndHJ1ZScpO1xuXG5cdFx0Y29uc3QgYm9keSA9IHJlcXVlc3QuYm9keTtcblx0XHRjb25zdCB1c2VybmFtZSA9IGJvZHlbJ3VzZXJuYW1lJ107XG5cdFx0Y29uc3QgcGFzc3dvcmQgPSBib2R5WydwYXNzd29yZCddO1xuXHRcdGNvbnN0IHRva2VuID0gYm9keVsndG9rZW4nXTtcblxuXHRcdGZ1bmN0aW9uIGVycm9yKHN0YXR1czogbnVtYmVyLCBlcnJvcjogeyBpZDogc3RyaW5nIH0pIHtcblx0XHRcdHJlcGx5LmNvZGUoc3RhdHVzKTtcblx0XHRcdHJldHVybiB7IGVycm9yIH07XG5cdFx0fVxuXG5cdFx0Ly8gbm90IG1vcmUgdGhhbiAxIGF0dGVtcHQgcGVyIHNlY29uZCBhbmQgbm90IG1vcmUgdGhhbiAxMCBhdHRlbXB0cyBwZXIgaG91clxuXHRcdGlmICh0aGlzLmNvbmZpZy5lbmFibGVJcFJhdGVMaW1pdCkge1xuXHRcdFx0aWYgKHByb2Nlc3MuZW52Lk5PREVfRU5WID09PSAncHJvZHVjdGlvbicgJiYgKHJlcXVlc3QuaXAgPT09ICc6OjEnIHx8IHJlcXVlc3QuaXAgPT09ICcxMjcuMC4wLjEnKSkge1xuXHRcdFx0XHR0aGlzLmxvZ2dlci53YXJuKCdSZWNpZXZlZCBzaWduaW4gcmVxdWVzdCBmcm9tIGxvY2FsaG9zdCBJUCBhZGRyZXNzIGZvciByYXRlIGxpbWl0aW5nIGluIHByb2R1Y3Rpb24gZW52aXJvbm1lbnQuIFRoaXMgaXMgbGlrZWx5IGR1ZSB0byBhbiBpbXByb3BlciB0cnVzdFByb3h5IHNldHRpbmcgaW4gdGhlIGNvbmZpZyBmaWxlLicpO1xuXHRcdFx0fVxuXHRcdFx0Y29uc3QgcmF0ZUxpbWl0ID0gYXdhaXQgdGhpcy5yYXRlTGltaXRlclNlcnZpY2UubGltaXQoeyBrZXk6ICdzaWduaW4nLCBkdXJhdGlvbjogNjAgKiA2MCAqIDEwMDAsIG1heDogMTAsIG1pbkludGVydmFsOiAxMDAwIH0sIGdldElwSGFzaChyZXF1ZXN0LmlwKSk7XG5cdFx0XHRpZiAocmF0ZUxpbWl0ICE9IG51bGwpIHtcblx0XHRcdFx0cmVwbHkuY29kZSg0MjkpO1xuXHRcdFx0XHRyZXR1cm4ge1xuXHRcdFx0XHRcdGVycm9yOiB7XG5cdFx0XHRcdFx0XHRtZXNzYWdlOiAnVG9vIG1hbnkgZmFpbGVkIGF0dGVtcHRzIHRvIHNpZ24gaW4uIFRyeSBhZ2FpbiBsYXRlci4nLFxuXHRcdFx0XHRcdFx0Y29kZTogJ1RPT19NQU5ZX0FVVEhFTlRJQ0FUSU9OX0ZBSUxVUkVTJyxcblx0XHRcdFx0XHRcdGlkOiAnMjJkMDU2MDYtZmJjZi00MjFhLWEyZGItYjMyNjEwZGNmZDFiJyxcblx0XHRcdFx0XHR9LFxuXHRcdFx0XHR9O1xuXHRcdFx0fVxuXHRcdH1cblxuXHRcdGlmICh0eXBlb2YgdXNlcm5hbWUgIT09ICdzdHJpbmcnKSB7XG5cdFx0XHRyZXBseS5jb2RlKDQwMCk7XG5cdFx0XHRyZXR1cm47XG5cdFx0fVxuXG5cdFx0aWYgKHRva2VuICE9IG51bGwgJiYgdHlwZW9mIHRva2VuICE9PSAnc3RyaW5nJykge1xuXHRcdFx0cmVwbHkuY29kZSg0MDApO1xuXHRcdFx0cmV0dXJuO1xuXHRcdH1cblxuXHRcdC8vIEZldGNoIHVzZXJcblx0XHRjb25zdCB1c2VyID0gYXdhaXQgdGhpcy51c2Vyc1JlcG9zaXRvcnkuZmluZE9uZUJ5KHtcblx0XHRcdHVzZXJuYW1lTG93ZXI6IHVzZXJuYW1lLnRvTG93ZXJDYXNlKCksXG5cdFx0XHRob3N0OiBJc051bGwoKSxcblx0XHR9KSBhcyBNaUxvY2FsVXNlcjtcblxuXHRcdGlmICh1c2VyID09IG51bGwpIHtcblx0XHRcdHJldHVybiBlcnJvcig0MDQsIHtcblx0XHRcdFx0aWQ6ICc2Y2M1NzljYy04ODVkLTQzZDgtOTVjMi1iOGM3ZmM5NjMyODAnLFxuXHRcdFx0fSk7XG5cdFx0fVxuXG5cdFx0aWYgKHVzZXIuaXNTdXNwZW5kZWQpIHtcblx0XHRcdHJldHVybiBlcnJvcig0MDMsIHtcblx0XHRcdFx0aWQ6ICdlMDNhNWY0Ni1kMzA5LTQ4NjUtOWI2OS01NjI4MmQ5NGUxZWInLFxuXHRcdFx0fSk7XG5cdFx0fVxuXG5cdFx0Y29uc3QgcHJvZmlsZSA9IGF3YWl0IHRoaXMudXNlclByb2ZpbGVzUmVwb3NpdG9yeS5maW5kT25lQnlPckZhaWwoeyB1c2VySWQ6IHVzZXIuaWQgfSk7XG5cdFx0Y29uc3Qgc2VjdXJpdHlLZXlzQXZhaWxhYmxlID0gYXdhaXQgdGhpcy51c2VyU2VjdXJpdHlLZXlzUmVwb3NpdG9yeS5jb3VudEJ5KHsgdXNlcklkOiB1c2VyLmlkIH0pLnRoZW4ocmVzdWx0ID0+IHJlc3VsdCA+PSAxKTtcblxuXHRcdGlmIChwYXNzd29yZCA9PSBudWxsKSB7XG5cdFx0XHRyZXBseS5jb2RlKDIwMCk7XG5cdFx0XHRpZiAocHJvZmlsZS50d29GYWN0b3JFbmFibGVkKSB7XG5cdFx0XHRcdHJldHVybiB7XG5cdFx0XHRcdFx0ZmluaXNoZWQ6IGZhbHNlLFxuXHRcdFx0XHRcdG5leHQ6ICdwYXNzd29yZCcsXG5cdFx0XHRcdH0gc2F0aXNmaWVzIE1pc3NrZXkuZW50aXRpZXMuU2lnbmluRmxvd1Jlc3BvbnNlO1xuXHRcdFx0fSBlbHNlIHtcblx0XHRcdFx0cmV0dXJuIHtcblx0XHRcdFx0XHRmaW5pc2hlZDogZmFsc2UsXG5cdFx0XHRcdFx0bmV4dDogJ2NhcHRjaGEnLFxuXHRcdFx0XHR9IHNhdGlzZmllcyBNaXNza2V5LmVudGl0aWVzLlNpZ25pbkZsb3dSZXNwb25zZTtcblx0XHRcdH1cblx0XHR9XG5cblx0XHRpZiAodHlwZW9mIHBhc3N3b3JkICE9PSAnc3RyaW5nJykge1xuXHRcdFx0cmVwbHkuY29kZSg0MDApO1xuXHRcdFx0cmV0dXJuO1xuXHRcdH1cblxuXHRcdC8vIENvbXBhcmUgcGFzc3dvcmRcblx0XHRjb25zdCBzYW1lID0gYXdhaXQgYmNyeXB0LmNvbXBhcmUocGFzc3dvcmQsIHByb2ZpbGUucGFzc3dvcmQhKTtcblxuXHRcdGNvbnN0IGZhaWwgPSBhc3luYyAoc3RhdHVzPzogbnVtYmVyLCBmYWlsdXJlPzogeyBpZDogc3RyaW5nOyB9KSA9PiB7XG5cdFx0XHQvLyBBcHBlbmQgc2lnbmluIGhpc3Rvcnlcblx0XHRcdGF3YWl0IHRoaXMuc2lnbmluc1JlcG9zaXRvcnkuaW5zZXJ0KHtcblx0XHRcdFx0aWQ6IHRoaXMuaWRTZXJ2aWNlLmdlbigpLFxuXHRcdFx0XHR1c2VySWQ6IHVzZXIuaWQsXG5cdFx0XHRcdGlwOiByZXF1ZXN0LmlwLFxuXHRcdFx0XHRoZWFkZXJzOiByZXF1ZXN0LmhlYWRlcnMgYXMgYW55LFxuXHRcdFx0XHRzdWNjZXNzOiBmYWxzZSxcblx0XHRcdH0pO1xuXG5cdFx0XHRyZXR1cm4gZXJyb3Ioc3RhdHVzID8/IDUwMCwgZmFpbHVyZSA/PyB7IGlkOiAnNGUzMGU4MGMtZTMzOC00NWEwLThjOGYtNDQ0NTVlZmEzYjc2JyB9KTtcblx0XHR9O1xuXG5cdFx0aWYgKCFwcm9maWxlLnR3b0ZhY3RvckVuYWJsZWQpIHtcblx0XHRcdGlmIChwcm9jZXNzLmVudi5OT0RFX0VOViAhPT0gJ3Rlc3QnKSB7XG5cdFx0XHRcdGlmICh0aGlzLm1ldGEuZW5hYmxlSGNhcHRjaGEgJiYgdGhpcy5tZXRhLmhjYXB0Y2hhU2VjcmV0S2V5KSB7XG5cdFx0XHRcdFx0YXdhaXQgdGhpcy5jYXB0Y2hhU2VydmljZS52ZXJpZnlIY2FwdGNoYSh0aGlzLm1ldGEuaGNhcHRjaGFTZWNyZXRLZXksIGJvZHlbJ2hjYXB0Y2hhLXJlc3BvbnNlJ10pLmNhdGNoKGVyciA9PiB7XG5cdFx0XHRcdFx0XHR0aHJvdyBuZXcgRmFzdGlmeVJlcGx5RXJyb3IoNDAwLCBlcnIpO1xuXHRcdFx0XHRcdH0pO1xuXHRcdFx0XHR9XG5cblx0XHRcdFx0aWYgKHRoaXMubWV0YS5lbmFibGVNY2FwdGNoYSAmJiB0aGlzLm1ldGEubWNhcHRjaGFTZWNyZXRLZXkgJiYgdGhpcy5tZXRhLm1jYXB0Y2hhU2l0ZWtleSAmJiB0aGlzLm1ldGEubWNhcHRjaGFJbnN0YW5jZVVybCkge1xuXHRcdFx0XHRcdGF3YWl0IHRoaXMuY2FwdGNoYVNlcnZpY2UudmVyaWZ5TWNhcHRjaGEodGhpcy5tZXRhLm1jYXB0Y2hhU2VjcmV0S2V5LCB0aGlzLm1ldGEubWNhcHRjaGFTaXRla2V5LCB0aGlzLm1ldGEubWNhcHRjaGFJbnN0YW5jZVVybCwgYm9keVsnbS1jYXB0Y2hhLXJlc3BvbnNlJ10pLmNhdGNoKGVyciA9PiB7XG5cdFx0XHRcdFx0XHR0aHJvdyBuZXcgRmFzdGlmeVJlcGx5RXJyb3IoNDAwLCBlcnIpO1xuXHRcdFx0XHRcdH0pO1xuXHRcdFx0XHR9XG5cblx0XHRcdFx0aWYgKHRoaXMubWV0YS5lbmFibGVSZWNhcHRjaGEgJiYgdGhpcy5tZXRhLnJlY2FwdGNoYVNlY3JldEtleSkge1xuXHRcdFx0XHRcdGF3YWl0IHRoaXMuY2FwdGNoYVNlcnZpY2UudmVyaWZ5UmVjYXB0Y2hhKHRoaXMubWV0YS5yZWNhcHRjaGFTZWNyZXRLZXksIGJvZHlbJ2ctcmVjYXB0Y2hhLXJlc3BvbnNlJ10pLmNhdGNoKGVyciA9PiB7XG5cdFx0XHRcdFx0XHR0aHJvdyBuZXcgRmFzdGlmeVJlcGx5RXJyb3IoNDAwLCBlcnIpO1xuXHRcdFx0XHRcdH0pO1xuXHRcdFx0XHR9XG5cblx0XHRcdFx0aWYgKHRoaXMubWV0YS5lbmFibGVUdXJuc3RpbGUgJiYgdGhpcy5tZXRhLnR1cm5zdGlsZVNlY3JldEtleSkge1xuXHRcdFx0XHRcdGF3YWl0IHRoaXMuY2FwdGNoYVNlcnZpY2UudmVyaWZ5VHVybnN0aWxlKHRoaXMubWV0YS50dXJuc3RpbGVTZWNyZXRLZXksIGJvZHlbJ3R1cm5zdGlsZS1yZXNwb25zZSddKS5jYXRjaChlcnIgPT4ge1xuXHRcdFx0XHRcdFx0dGhyb3cgbmV3IEZhc3RpZnlSZXBseUVycm9yKDQwMCwgZXJyKTtcblx0XHRcdFx0XHR9KTtcblx0XHRcdFx0fVxuXG5cdFx0XHRcdGlmICh0aGlzLm1ldGEuZW5hYmxlVGVzdGNhcHRjaGEpIHtcblx0XHRcdFx0XHRhd2FpdCB0aGlzLmNhcHRjaGFTZXJ2aWNlLnZlcmlmeVRlc3RjYXB0Y2hhKGJvZHlbJ3Rlc3RjYXB0Y2hhLXJlc3BvbnNlJ10pLmNhdGNoKGVyciA9PiB7XG5cdFx0XHRcdFx0XHR0aHJvdyBuZXcgRmFzdGlmeVJlcGx5RXJyb3IoNDAwLCBlcnIpO1xuXHRcdFx0XHRcdH0pO1xuXHRcdFx0XHR9XG5cdFx0XHR9XG5cblx0XHRcdGlmIChzYW1lKSB7XG5cdFx0XHRcdHJldHVybiB0aGlzLnNpZ25pblNlcnZpY2Uuc2lnbmluKHJlcXVlc3QsIHJlcGx5LCB1c2VyKTtcblx0XHRcdH0gZWxzZSB7XG5cdFx0XHRcdHJldHVybiBhd2FpdCBmYWlsKDQwMywge1xuXHRcdFx0XHRcdGlkOiAnOTMyYzkwNGUtOTQ2MC00NWI3LTljZTYtN2VkMzNiZTdlYjJjJyxcblx0XHRcdFx0fSk7XG5cdFx0XHR9XG5cdFx0fVxuXG5cdFx0aWYgKHRva2VuKSB7XG5cdFx0XHRpZiAoIXNhbWUpIHtcblx0XHRcdFx0cmV0dXJuIGF3YWl0IGZhaWwoNDAzLCB7XG5cdFx0XHRcdFx0aWQ6ICc5MzJjOTA0ZS05NDYwLTQ1YjctOWNlNi03ZWQzM2JlN2ViMmMnLFxuXHRcdFx0XHR9KTtcblx0XHRcdH1cblxuXHRcdFx0dHJ5IHtcblx0XHRcdFx0YXdhaXQgdGhpcy51c2VyQXV0aFNlcnZpY2UudHdvRmFjdG9yQXV0aGVudGljYXRlKHByb2ZpbGUsIHRva2VuKTtcblx0XHRcdH0gY2F0Y2ggKF8pIHtcblx0XHRcdFx0cmV0dXJuIGF3YWl0IGZhaWwoNDAzLCB7XG5cdFx0XHRcdFx0aWQ6ICdjZGYxMjM1Yi1hYzcxLTQ2ZDQtYTNhNi04NGNjY2U0OGRmNmYnLFxuXHRcdFx0XHR9KTtcblx0XHRcdH1cblxuXHRcdFx0cmV0dXJuIHRoaXMuc2lnbmluU2VydmljZS5zaWduaW4ocmVxdWVzdCwgcmVwbHksIHVzZXIpO1xuXHRcdH0gZWxzZSBpZiAoYm9keS5jcmVkZW50aWFsKSB7XG5cdFx0XHRpZiAoIXNhbWUgJiYgIXByb2ZpbGUudXNlUGFzc3dvcmRMZXNzTG9naW4pIHtcblx0XHRcdFx0cmV0dXJuIGF3YWl0IGZhaWwoNDAzLCB7XG5cdFx0XHRcdFx0aWQ6ICc5MzJjOTA0ZS05NDYwLTQ1YjctOWNlNi03ZWQzM2JlN2ViMmMnLFxuXHRcdFx0XHR9KTtcblx0XHRcdH1cblxuXHRcdFx0Y29uc3QgYXV0aG9yaXplZCA9IGF3YWl0IHRoaXMud2ViQXV0aG5TZXJ2aWNlLnZlcmlmeUF1dGhlbnRpY2F0aW9uKHVzZXIuaWQsIGJvZHkuY3JlZGVudGlhbCk7XG5cblx0XHRcdGlmIChhdXRob3JpemVkKSB7XG5cdFx0XHRcdHJldHVybiB0aGlzLnNpZ25pblNlcnZpY2Uuc2lnbmluKHJlcXVlc3QsIHJlcGx5LCB1c2VyKTtcblx0XHRcdH0gZWxzZSB7XG5cdFx0XHRcdHJldHVybiBhd2FpdCBmYWlsKDQwMywge1xuXHRcdFx0XHRcdGlkOiAnOTNiODZjNGItNzJmOS00MGViLTk4MTUtNzk4OTI4NjAzZDFlJyxcblx0XHRcdFx0fSk7XG5cdFx0XHR9XG5cdFx0fSBlbHNlIGlmIChzZWN1cml0eUtleXNBdmFpbGFibGUpIHtcblx0XHRcdGlmICghc2FtZSAmJiAhcHJvZmlsZS51c2VQYXNzd29yZExlc3NMb2dpbikge1xuXHRcdFx0XHRyZXR1cm4gYXdhaXQgZmFpbCg0MDMsIHtcblx0XHRcdFx0XHRpZDogJzkzMmM5MDRlLTk0NjAtNDViNy05Y2U2LTdlZDMzYmU3ZWIyYycsXG5cdFx0XHRcdH0pO1xuXHRcdFx0fVxuXG5cdFx0XHRjb25zdCBhdXRoUmVxdWVzdCA9IGF3YWl0IHRoaXMud2ViQXV0aG5TZXJ2aWNlLmluaXRpYXRlQXV0aGVudGljYXRpb24odXNlci5pZCk7XG5cblx0XHRcdHJlcGx5LmNvZGUoMjAwKTtcblx0XHRcdHJldHVybiB7XG5cdFx0XHRcdGZpbmlzaGVkOiBmYWxzZSxcblx0XHRcdFx0bmV4dDogJ3Bhc3NrZXknLFxuXHRcdFx0XHRhdXRoUmVxdWVzdCxcblx0XHRcdH0gc2F0aXNmaWVzIE1pc3NrZXkuZW50aXRpZXMuU2lnbmluRmxvd1Jlc3BvbnNlO1xuXHRcdH0gZWxzZSB7XG5cdFx0XHRpZiAoIXNhbWUgfHwgIXByb2ZpbGUudHdvRmFjdG9yRW5hYmxlZCkge1xuXHRcdFx0XHRyZXR1cm4gYXdhaXQgZmFpbCg0MDMsIHtcblx0XHRcdFx0XHRpZDogJzkzMmM5MDRlLTk0NjAtNDViNy05Y2U2LTdlZDMzYmU3ZWIyYycsXG5cdFx0XHRcdH0pO1xuXHRcdFx0fSBlbHNlIHtcblx0XHRcdFx0cmVwbHkuY29kZSgyMDApO1xuXHRcdFx0XHRyZXR1cm4ge1xuXHRcdFx0XHRcdGZpbmlzaGVkOiBmYWxzZSxcblx0XHRcdFx0XHRuZXh0OiAndG90cCcsXG5cdFx0XHRcdH0gc2F0aXNmaWVzIE1pc3NrZXkuZW50aXRpZXMuU2lnbmluRmxvd1Jlc3BvbnNlO1xuXHRcdFx0fVxuXHRcdH1cblx0XHQvLyBuZXZlciBnZXQgaGVyZVxuXHR9XG59XG4iXSwibmFtZXMiOlsiSW5qZWN0IiwiSW5qZWN0YWJsZSIsImJjcnlwdCIsIklzTnVsbCIsIkRJIiwiZ2V0SXBIYXNoIiwiSWRTZXJ2aWNlIiwiYmluZFRoaXMiLCJXZWJBdXRoblNlcnZpY2UiLCJVc2VyQXV0aFNlcnZpY2UiLCJDYXB0Y2hhU2VydmljZSIsIkxvZ2dlclNlcnZpY2UiLCJGYXN0aWZ5UmVwbHlFcnJvciIsIlJhdGVMaW1pdGVyU2VydmljZSIsIlNpZ25pblNlcnZpY2UiLCJTaWduaW5BcGlTZXJ2aWNlIiwibG9nZ2VyIiwiY29uZmlnIiwibWV0YSIsInVzZXJzUmVwb3NpdG9yeSIsInVzZXJQcm9maWxlc1JlcG9zaXRvcnkiLCJ1c2VyU2VjdXJpdHlLZXlzUmVwb3NpdG9yeSIsInNpZ25pbnNSZXBvc2l0b3J5IiwibG9nZ2VyU2VydmljZSIsImlkU2VydmljZSIsInJhdGVMaW1pdGVyU2VydmljZSIsInNpZ25pblNlcnZpY2UiLCJ1c2VyQXV0aFNlcnZpY2UiLCJ3ZWJBdXRoblNlcnZpY2UiLCJjYXB0Y2hhU2VydmljZSIsImdldExvZ2dlciIsInNpZ25pbiIsInJlcXVlc3QiLCJyZXBseSIsImhlYWRlciIsInVybCIsImJvZHkiLCJ1c2VybmFtZSIsInBhc3N3b3JkIiwidG9rZW4iLCJlcnJvciIsInN0YXR1cyIsImNvZGUiLCJlbmFibGVJcFJhdGVMaW1pdCIsInByb2Nlc3MiLCJlbnYiLCJOT0RFX0VOViIsImlwIiwid2FybiIsInJhdGVMaW1pdCIsImxpbWl0Iiwia2V5IiwiZHVyYXRpb24iLCJtYXgiLCJtaW5JbnRlcnZhbCIsIm1lc3NhZ2UiLCJpZCIsInVzZXIiLCJmaW5kT25lQnkiLCJ1c2VybmFtZUxvd2VyIiwidG9Mb3dlckNhc2UiLCJob3N0IiwiaXNTdXNwZW5kZWQiLCJwcm9maWxlIiwiZmluZE9uZUJ5T3JGYWlsIiwidXNlcklkIiwic2VjdXJpdHlLZXlzQXZhaWxhYmxlIiwiY291bnRCeSIsInRoZW4iLCJyZXN1bHQiLCJ0d29GYWN0b3JFbmFibGVkIiwiZmluaXNoZWQiLCJuZXh0Iiwic2FtZSIsImNvbXBhcmUiLCJmYWlsIiwiZmFpbHVyZSIsImluc2VydCIsImdlbiIsImhlYWRlcnMiLCJzdWNjZXNzIiwiZW5hYmxlSGNhcHRjaGEiLCJoY2FwdGNoYVNlY3JldEtleSIsInZlcmlmeUhjYXB0Y2hhIiwiY2F0Y2giLCJlcnIiLCJlbmFibGVNY2FwdGNoYSIsIm1jYXB0Y2hhU2VjcmV0S2V5IiwibWNhcHRjaGFTaXRla2V5IiwibWNhcHRjaGFJbnN0YW5jZVVybCIsInZlcmlmeU1jYXB0Y2hhIiwiZW5hYmxlUmVjYXB0Y2hhIiwicmVjYXB0Y2hhU2VjcmV0S2V5IiwidmVyaWZ5UmVjYXB0Y2hhIiwiZW5hYmxlVHVybnN0aWxlIiwidHVybnN0aWxlU2VjcmV0S2V5IiwidmVyaWZ5VHVybnN0aWxlIiwiZW5hYmxlVGVzdGNhcHRjaGEiLCJ2ZXJpZnlUZXN0Y2FwdGNoYSIsInR3b0ZhY3RvckF1dGhlbnRpY2F0ZSIsIl8iLCJjcmVkZW50aWFsIiwidXNlUGFzc3dvcmRMZXNzTG9naW4iLCJhdXRob3JpemVkIiwidmVyaWZ5QXV0aGVudGljYXRpb24iLCJhdXRoUmVxdWVzdCIsImluaXRpYXRlQXV0aGVudGljYXRpb24iXSwibWFwcGluZ3MiOiI7Ozs7Ozs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBU0EsTUFBTSxFQUFFQyxVQUFVLFFBQVEsaUJBQWlCO0FBQ3BELE9BQU9DLFlBQVksV0FBVztBQUM5QixTQUFTQyxNQUFNLFFBQVEsVUFBVTtBQUVqQyxTQUFTQyxFQUFFLFFBQVEsc0JBQWtCO0FBVXJDLFNBQVNDLFNBQVMsUUFBUSw0QkFBd0I7QUFFbEQsU0FBU0MsU0FBUyxRQUFRLDBCQUFzQjtBQUNoRCxTQUFTQyxRQUFRLFFBQVEsc0JBQWtCO0FBQzNDLFNBQVNDLGVBQWUsUUFBUSxnQ0FBNEI7QUFDNUQsU0FBU0MsZUFBZSxRQUFRLGdDQUE0QjtBQUM1RCxTQUFTQyxjQUFjLFFBQVEsK0JBQTJCO0FBQzFELFNBQVNDLGFBQWEsUUFBUSw4QkFBMEI7QUFDeEQsU0FBU0MsaUJBQWlCLFFBQVEsb0NBQWdDO0FBQ2xFLFNBQVNDLGtCQUFrQixRQUFRLDBCQUEwQjtBQUM3RCxTQUFTQyxhQUFhLFFBQVEscUJBQXFCO0FBS25ELE9BQU8sTUFBTUM7Ozs7Ozs7Ozs7Ozs7O0lBQ0pDLE9BQWU7SUFFdkIsWUFDQyxBQUNRQyxNQUFjLEVBRXRCLEFBQ1FDLElBQVksRUFFcEIsQUFDUUMsZUFBZ0MsRUFFeEMsQUFDUUMsc0JBQThDLEVBRXRELEFBQ1FDLDBCQUFzRCxFQUU5RCxBQUNRQyxpQkFBb0MsRUFFNUMsQUFBUUMsYUFBNEIsRUFDcEMsQUFBUUMsU0FBb0IsRUFDNUIsQUFBUUMsa0JBQXNDLEVBQzlDLEFBQVFDLGFBQTRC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