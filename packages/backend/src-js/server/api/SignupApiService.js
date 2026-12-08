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
import { CaptchaService } from "../../core/CaptchaService.js";
import { IdService } from "../../core/IdService.js";
import { SignupService } from "../../core/SignupService.js";
import { UserEntityService } from "../../core/entities/UserEntityService.js";
import { EmailService } from "../../core/EmailService.js";
import { FastifyReplyError } from "../../misc/fastify-reply-error.js";
import { bindThis } from "../../decorators.js";
import { L_CHARS, secureRndstr } from "../../misc/secure-rndstr.js";
import { SigninService } from "./SigninService.js";
export class SignupApiService {
    config;
    meta;
    usersRepository;
    userProfilesRepository;
    userPendingsRepository;
    usedUsernamesRepository;
    registrationTicketsRepository;
    userEntityService;
    idService;
    captchaService;
    signupService;
    signinService;
    emailService;
    constructor(config, meta, usersRepository, userProfilesRepository, userPendingsRepository, usedUsernamesRepository, registrationTicketsRepository, userEntityService, idService, captchaService, signupService, signinService, emailService){
        this.config = config;
        this.meta = meta;
        this.usersRepository = usersRepository;
        this.userProfilesRepository = userProfilesRepository;
        this.userPendingsRepository = userPendingsRepository;
        this.usedUsernamesRepository = usedUsernamesRepository;
        this.registrationTicketsRepository = registrationTicketsRepository;
        this.userEntityService = userEntityService;
        this.idService = idService;
        this.captchaService = captchaService;
        this.signupService = signupService;
        this.signinService = signinService;
        this.emailService = emailService;
    }
    async signup(request, reply) {
        const body = request.body;
        // Verify *Captcha
        // ただしテスト時はこの機構は障害となるため無効にする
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
        const username = body['username'];
        const password = body['password'];
        const host = process.env.NODE_ENV === 'test' ? body['host'] ?? null : null;
        const invitationCode = body['invitationCode'];
        const emailAddress = body['emailAddress'];
        if (this.meta.emailRequiredForSignup) {
            if (emailAddress == null || typeof emailAddress !== 'string') {
                reply.code(400);
                return;
            }
            const res = await this.emailService.validateEmailForAccount(emailAddress);
            if (!res.available) {
                reply.code(400);
                return;
            }
        }
        let ticket = null;
        // テスト時はこの機構は障害となるため無効にする
        if (process.env.NODE_ENV !== 'test' && this.meta.disableRegistration) {
            if (invitationCode == null || typeof invitationCode !== 'string') {
                reply.code(400);
                return;
            }
            ticket = await this.registrationTicketsRepository.findOneBy({
                code: invitationCode
            });
            if (ticket == null || ticket.usedById != null) {
                reply.code(400);
                return;
            }
            if (ticket.expiresAt && ticket.expiresAt < new Date()) {
                reply.code(400);
                return;
            }
            // メアド認証が有効の場合
            if (this.meta.emailRequiredForSignup) {
                // メアド認証済みならエラー
                if (ticket.usedBy) {
                    reply.code(400);
                    return;
                }
                // 認証しておらず、メール送信から30分以内ならエラー
                if (ticket.usedAt && ticket.usedAt.getTime() + 1000 * 60 * 30 > Date.now()) {
                    reply.code(400);
                    return;
                }
            } else if (ticket.usedAt) {
                reply.code(400);
                return;
            }
        }
        if (this.meta.emailRequiredForSignup) {
            if (await this.usersRepository.exists({
                where: {
                    usernameLower: username.toLowerCase(),
                    host: IsNull()
                }
            })) {
                throw new FastifyReplyError(400, 'DUPLICATED_USERNAME');
            }
            // Check deleted username duplication
            if (await this.usedUsernamesRepository.exists({
                where: {
                    username: username.toLowerCase()
                }
            })) {
                throw new FastifyReplyError(400, 'USED_USERNAME');
            }
            const isPreserved = this.meta.preservedUsernames.map((x)=>x.toLowerCase()).includes(username.toLowerCase());
            if (isPreserved) {
                throw new FastifyReplyError(400, 'DENIED_USERNAME');
            }
            const code = secureRndstr(16, {
                chars: L_CHARS
            });
            // Generate hash of password
            const salt = await bcrypt.genSalt(8);
            const hash = await bcrypt.hash(password, salt);
            const pendingUser = await this.userPendingsRepository.insertOne({
                id: this.idService.gen(),
                code,
                email: emailAddress,
                username: username,
                password: hash
            });
            const link = `${this.config.url}/signup-complete/${code}`;
            this.emailService.sendEmail(emailAddress, 'Signup', `To complete signup, please click this link:<br><a href="${link}">${link}</a>`, `To complete signup, please click this link: ${link}`);
            if (ticket) {
                await this.registrationTicketsRepository.update(ticket.id, {
                    usedAt: new Date(),
                    pendingUserId: pendingUser.id
                });
            }
            reply.code(204);
            return;
        } else {
            try {
                const { account, secret } = await this.signupService.signup({
                    username,
                    password,
                    host
                });
                const res = await this.userEntityService.pack(account, account, {
                    schema: 'MeDetailed',
                    includeSecrets: true
                });
                if (ticket) {
                    await this.registrationTicketsRepository.update(ticket.id, {
                        usedAt: new Date(),
                        usedBy: account,
                        usedById: account.id
                    });
                }
                return {
                    ...res,
                    token: secret
                };
            } catch (err) {
                throw new FastifyReplyError(400, typeof err === 'string' ? err : err.toString());
            }
        }
    }
    async signupPending(request, reply) {
        const body = request.body;
        const code = body['code'];
        try {
            const pendingUser = await this.userPendingsRepository.findOneByOrFail({
                code
            });
            if (this.idService.parse(pendingUser.id).date.getTime() + 1000 * 60 * 30 < Date.now()) {
                throw new FastifyReplyError(400, 'EXPIRED');
            }
            const { account } = await this.signupService.signup({
                username: pendingUser.username,
                passwordHash: pendingUser.password
            });
            this.userPendingsRepository.delete({
                id: pendingUser.id
            });
            const profile = await this.userProfilesRepository.findOneByOrFail({
                userId: account.id
            });
            await this.userProfilesRepository.update({
                userId: profile.userId
            }, {
                email: pendingUser.email,
                emailVerified: true,
                emailVerifyCode: null
            });
            const ticket = await this.registrationTicketsRepository.findOneBy({
                pendingUserId: pendingUser.id
            });
            if (ticket) {
                await this.registrationTicketsRepository.update(ticket.id, {
                    usedBy: account,
                    usedById: account.id,
                    pendingUserId: null
                });
            }
            return this.signinService.signin(request, reply, account);
        } catch (err) {
            throw new FastifyReplyError(400, typeof err === 'string' ? err : err.toString());
        }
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
], SignupApiService.prototype, "signup", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof FastifyRequest === "undefined" ? Object : FastifyRequest,
        typeof FastifyReply === "undefined" ? Object : FastifyReply
    ]),
    _ts_metadata("design:returntype", Promise)
], SignupApiService.prototype, "signupPending", null);
SignupApiService = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.config)),
    _ts_param(1, Inject(DI.meta)),
    _ts_param(2, Inject(DI.usersRepository)),
    _ts_param(3, Inject(DI.userProfilesRepository)),
    _ts_param(4, Inject(DI.userPendingsRepository)),
    _ts_param(5, Inject(DI.usedUsernamesRepository)),
    _ts_param(6, Inject(DI.registrationTicketsRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof Config === "undefined" ? Object : Config,
        typeof MiMeta === "undefined" ? Object : MiMeta,
        typeof UsersRepository === "undefined" ? Object : UsersRepository,
        typeof UserProfilesRepository === "undefined" ? Object : UserProfilesRepository,
        typeof UserPendingsRepository === "undefined" ? Object : UserPendingsRepository,
        typeof UsedUsernamesRepository === "undefined" ? Object : UsedUsernamesRepository,
        typeof RegistrationTicketsRepository === "undefined" ? Object : RegistrationTicketsRepository,
        typeof UserEntityService === "undefined" ? Object : UserEntityService,
        typeof IdService === "undefined" ? Object : IdService,
        typeof CaptchaService === "undefined" ? Object : CaptchaService,
        typeof SignupService === "undefined" ? Object : SignupService,
        typeof SigninService === "undefined" ? Object : SigninService,
        typeof EmailService === "undefined" ? Object : EmailService
    ])
], SignupApiService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL1NpZ251cEFwaVNlcnZpY2UudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEluamVjdCwgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCBiY3J5cHQgZnJvbSAnYmNyeXB0anMnO1xuaW1wb3J0IHsgSXNOdWxsIH0gZnJvbSAndHlwZW9ybSc7XG5pbXBvcnQgeyBESSB9IGZyb20gJ0AvZGktc3ltYm9scy5qcyc7XG5pbXBvcnQgdHlwZSB7IFJlZ2lzdHJhdGlvblRpY2tldHNSZXBvc2l0b3J5LCBVc2VkVXNlcm5hbWVzUmVwb3NpdG9yeSwgVXNlclBlbmRpbmdzUmVwb3NpdG9yeSwgVXNlclByb2ZpbGVzUmVwb3NpdG9yeSwgVXNlcnNSZXBvc2l0b3J5LCBNaVJlZ2lzdHJhdGlvblRpY2tldCwgTWlNZXRhIH0gZnJvbSAnQC9tb2RlbHMvXy5qcyc7XG5pbXBvcnQgdHlwZSB7IENvbmZpZyB9IGZyb20gJ0AvY29uZmlnLmpzJztcbmltcG9ydCB7IENhcHRjaGFTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL0NhcHRjaGFTZXJ2aWNlLmpzJztcbmltcG9ydCB7IElkU2VydmljZSB9IGZyb20gJ0AvY29yZS9JZFNlcnZpY2UuanMnO1xuaW1wb3J0IHsgU2lnbnVwU2VydmljZSB9IGZyb20gJ0AvY29yZS9TaWdudXBTZXJ2aWNlLmpzJztcbmltcG9ydCB7IFVzZXJFbnRpdHlTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL2VudGl0aWVzL1VzZXJFbnRpdHlTZXJ2aWNlLmpzJztcbmltcG9ydCB7IEVtYWlsU2VydmljZSB9IGZyb20gJ0AvY29yZS9FbWFpbFNlcnZpY2UuanMnO1xuaW1wb3J0IHsgTWlMb2NhbFVzZXIgfSBmcm9tICdAL21vZGVscy9Vc2VyLmpzJztcbmltcG9ydCB7IEZhc3RpZnlSZXBseUVycm9yIH0gZnJvbSAnQC9taXNjL2Zhc3RpZnktcmVwbHktZXJyb3IuanMnO1xuaW1wb3J0IHsgYmluZFRoaXMgfSBmcm9tICdAL2RlY29yYXRvcnMuanMnO1xuaW1wb3J0IHsgTF9DSEFSUywgc2VjdXJlUm5kc3RyIH0gZnJvbSAnQC9taXNjL3NlY3VyZS1ybmRzdHIuanMnO1xuaW1wb3J0IHsgU2lnbmluU2VydmljZSB9IGZyb20gJy4vU2lnbmluU2VydmljZS5qcyc7XG5pbXBvcnQgdHlwZSB7IEZhc3RpZnlSZXF1ZXN0LCBGYXN0aWZ5UmVwbHkgfSBmcm9tICdmYXN0aWZ5JztcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGNsYXNzIFNpZ251cEFwaVNlcnZpY2Uge1xuXHRjb25zdHJ1Y3Rvcihcblx0XHRASW5qZWN0KERJLmNvbmZpZylcblx0XHRwcml2YXRlIGNvbmZpZzogQ29uZmlnLFxuXG5cdFx0QEluamVjdChESS5tZXRhKVxuXHRcdHByaXZhdGUgbWV0YTogTWlNZXRhLFxuXG5cdFx0QEluamVjdChESS51c2Vyc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSB1c2Vyc1JlcG9zaXRvcnk6IFVzZXJzUmVwb3NpdG9yeSxcblxuXHRcdEBJbmplY3QoREkudXNlclByb2ZpbGVzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIHVzZXJQcm9maWxlc1JlcG9zaXRvcnk6IFVzZXJQcm9maWxlc1JlcG9zaXRvcnksXG5cblx0XHRASW5qZWN0KERJLnVzZXJQZW5kaW5nc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSB1c2VyUGVuZGluZ3NSZXBvc2l0b3J5OiBVc2VyUGVuZGluZ3NSZXBvc2l0b3J5LFxuXG5cdFx0QEluamVjdChESS51c2VkVXNlcm5hbWVzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIHVzZWRVc2VybmFtZXNSZXBvc2l0b3J5OiBVc2VkVXNlcm5hbWVzUmVwb3NpdG9yeSxcblxuXHRcdEBJbmplY3QoREkucmVnaXN0cmF0aW9uVGlja2V0c1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSByZWdpc3RyYXRpb25UaWNrZXRzUmVwb3NpdG9yeTogUmVnaXN0cmF0aW9uVGlja2V0c1JlcG9zaXRvcnksXG5cblx0XHRwcml2YXRlIHVzZXJFbnRpdHlTZXJ2aWNlOiBVc2VyRW50aXR5U2VydmljZSxcblx0XHRwcml2YXRlIGlkU2VydmljZTogSWRTZXJ2aWNlLFxuXHRcdHByaXZhdGUgY2FwdGNoYVNlcnZpY2U6IENhcHRjaGFTZXJ2aWNlLFxuXHRcdHByaXZhdGUgc2lnbnVwU2VydmljZTogU2lnbnVwU2VydmljZSxcblx0XHRwcml2YXRlIHNpZ25pblNlcnZpY2U6IFNpZ25pblNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBlbWFpbFNlcnZpY2U6IEVtYWlsU2VydmljZSxcblx0KSB7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIHNpZ251cChcblx0XHRyZXF1ZXN0OiBGYXN0aWZ5UmVxdWVzdDx7XG5cdFx0XHRCb2R5OiB7XG5cdFx0XHRcdHVzZXJuYW1lOiBzdHJpbmc7XG5cdFx0XHRcdHBhc3N3b3JkOiBzdHJpbmc7XG5cdFx0XHRcdGhvc3Q/OiBzdHJpbmc7XG5cdFx0XHRcdGludml0YXRpb25Db2RlPzogc3RyaW5nO1xuXHRcdFx0XHRlbWFpbEFkZHJlc3M/OiBzdHJpbmc7XG5cdFx0XHRcdCdoY2FwdGNoYS1yZXNwb25zZSc/OiBzdHJpbmc7XG5cdFx0XHRcdCdnLXJlY2FwdGNoYS1yZXNwb25zZSc/OiBzdHJpbmc7XG5cdFx0XHRcdCd0dXJuc3RpbGUtcmVzcG9uc2UnPzogc3RyaW5nO1xuXHRcdFx0XHQnbS1jYXB0Y2hhLXJlc3BvbnNlJz86IHN0cmluZztcblx0XHRcdFx0J3Rlc3RjYXB0Y2hhLXJlc3BvbnNlJz86IHN0cmluZztcblx0XHRcdH1cblx0XHR9Pixcblx0XHRyZXBseTogRmFzdGlmeVJlcGx5LFxuXHQpIHtcblx0XHRjb25zdCBib2R5ID0gcmVxdWVzdC5ib2R5O1xuXG5cdFx0Ly8gVmVyaWZ5ICpDYXB0Y2hhXG5cdFx0Ly8g44Gf44Gg44GX44OG44K544OI5pmC44Gv44GT44Gu5qmf5qeL44Gv6Zqc5a6z44Go44Gq44KL44Gf44KB54Sh5Yq544Gr44GZ44KLXG5cdFx0aWYgKHByb2Nlc3MuZW52Lk5PREVfRU5WICE9PSAndGVzdCcpIHtcblx0XHRcdGlmICh0aGlzLm1ldGEuZW5hYmxlSGNhcHRjaGEgJiYgdGhpcy5tZXRhLmhjYXB0Y2hhU2VjcmV0S2V5KSB7XG5cdFx0XHRcdGF3YWl0IHRoaXMuY2FwdGNoYVNlcnZpY2UudmVyaWZ5SGNhcHRjaGEodGhpcy5tZXRhLmhjYXB0Y2hhU2VjcmV0S2V5LCBib2R5WydoY2FwdGNoYS1yZXNwb25zZSddKS5jYXRjaChlcnIgPT4ge1xuXHRcdFx0XHRcdHRocm93IG5ldyBGYXN0aWZ5UmVwbHlFcnJvcig0MDAsIGVycik7XG5cdFx0XHRcdH0pO1xuXHRcdFx0fVxuXG5cdFx0XHRpZiAodGhpcy5tZXRhLmVuYWJsZU1jYXB0Y2hhICYmIHRoaXMubWV0YS5tY2FwdGNoYVNlY3JldEtleSAmJiB0aGlzLm1ldGEubWNhcHRjaGFTaXRla2V5ICYmIHRoaXMubWV0YS5tY2FwdGNoYUluc3RhbmNlVXJsKSB7XG5cdFx0XHRcdGF3YWl0IHRoaXMuY2FwdGNoYVNlcnZpY2UudmVyaWZ5TWNhcHRjaGEodGhpcy5tZXRhLm1jYXB0Y2hhU2VjcmV0S2V5LCB0aGlzLm1ldGEubWNhcHRjaGFTaXRla2V5LCB0aGlzLm1ldGEubWNhcHRjaGFJbnN0YW5jZVVybCwgYm9keVsnbS1jYXB0Y2hhLXJlc3BvbnNlJ10pLmNhdGNoKGVyciA9PiB7XG5cdFx0XHRcdFx0dGhyb3cgbmV3IEZhc3RpZnlSZXBseUVycm9yKDQwMCwgZXJyKTtcblx0XHRcdFx0fSk7XG5cdFx0XHR9XG5cblx0XHRcdGlmICh0aGlzLm1ldGEuZW5hYmxlUmVjYXB0Y2hhICYmIHRoaXMubWV0YS5yZWNhcHRjaGFTZWNyZXRLZXkpIHtcblx0XHRcdFx0YXdhaXQgdGhpcy5jYXB0Y2hhU2VydmljZS52ZXJpZnlSZWNhcHRjaGEodGhpcy5tZXRhLnJlY2FwdGNoYVNlY3JldEtleSwgYm9keVsnZy1yZWNhcHRjaGEtcmVzcG9uc2UnXSkuY2F0Y2goZXJyID0+IHtcblx0XHRcdFx0XHR0aHJvdyBuZXcgRmFzdGlmeVJlcGx5RXJyb3IoNDAwLCBlcnIpO1xuXHRcdFx0XHR9KTtcblx0XHRcdH1cblxuXHRcdFx0aWYgKHRoaXMubWV0YS5lbmFibGVUdXJuc3RpbGUgJiYgdGhpcy5tZXRhLnR1cm5zdGlsZVNlY3JldEtleSkge1xuXHRcdFx0XHRhd2FpdCB0aGlzLmNhcHRjaGFTZXJ2aWNlLnZlcmlmeVR1cm5zdGlsZSh0aGlzLm1ldGEudHVybnN0aWxlU2VjcmV0S2V5LCBib2R5Wyd0dXJuc3RpbGUtcmVzcG9uc2UnXSkuY2F0Y2goZXJyID0+IHtcblx0XHRcdFx0XHR0aHJvdyBuZXcgRmFzdGlmeVJlcGx5RXJyb3IoNDAwLCBlcnIpO1xuXHRcdFx0XHR9KTtcblx0XHRcdH1cblxuXHRcdFx0aWYgKHRoaXMubWV0YS5lbmFibGVUZXN0Y2FwdGNoYSkge1xuXHRcdFx0XHRhd2FpdCB0aGlzLmNhcHRjaGFTZXJ2aWNlLnZlcmlmeVRlc3RjYXB0Y2hhKGJvZHlbJ3Rlc3RjYXB0Y2hhLXJlc3BvbnNlJ10pLmNhdGNoKGVyciA9PiB7XG5cdFx0XHRcdFx0dGhyb3cgbmV3IEZhc3RpZnlSZXBseUVycm9yKDQwMCwgZXJyKTtcblx0XHRcdFx0fSk7XG5cdFx0XHR9XG5cdFx0fVxuXG5cdFx0Y29uc3QgdXNlcm5hbWUgPSBib2R5Wyd1c2VybmFtZSddO1xuXHRcdGNvbnN0IHBhc3N3b3JkID0gYm9keVsncGFzc3dvcmQnXTtcblx0XHRjb25zdCBob3N0OiBzdHJpbmcgfCBudWxsID0gcHJvY2Vzcy5lbnYuTk9ERV9FTlYgPT09ICd0ZXN0JyA/IChib2R5Wydob3N0J10gPz8gbnVsbCkgOiBudWxsO1xuXHRcdGNvbnN0IGludml0YXRpb25Db2RlID0gYm9keVsnaW52aXRhdGlvbkNvZGUnXTtcblx0XHRjb25zdCBlbWFpbEFkZHJlc3MgPSBib2R5WydlbWFpbEFkZHJlc3MnXTtcblxuXHRcdGlmICh0aGlzLm1ldGEuZW1haWxSZXF1aXJlZEZvclNpZ251cCkge1xuXHRcdFx0aWYgKGVtYWlsQWRkcmVzcyA9PSBudWxsIHx8IHR5cGVvZiBlbWFpbEFkZHJlc3MgIT09ICdzdHJpbmcnKSB7XG5cdFx0XHRcdHJlcGx5LmNvZGUoNDAwKTtcblx0XHRcdFx0cmV0dXJuO1xuXHRcdFx0fVxuXG5cdFx0XHRjb25zdCByZXMgPSBhd2FpdCB0aGlzLmVtYWlsU2VydmljZS52YWxpZGF0ZUVtYWlsRm9yQWNjb3VudChlbWFpbEFkZHJlc3MpO1xuXHRcdFx0aWYgKCFyZXMuYXZhaWxhYmxlKSB7XG5cdFx0XHRcdHJlcGx5LmNvZGUoNDAwKTtcblx0XHRcdFx0cmV0dXJuO1xuXHRcdFx0fVxuXHRcdH1cblxuXHRcdGxldCB0aWNrZXQ6IE1pUmVnaXN0cmF0aW9uVGlja2V0IHwgbnVsbCA9IG51bGw7XG5cblx0XHQvLyDjg4bjgrnjg4jmmYLjga/jgZPjga7mqZ/mp4vjga/pmpzlrrPjgajjgarjgovjgZ/jgoHnhKHlirnjgavjgZnjgotcblx0XHRpZiAocHJvY2Vzcy5lbnYuTk9ERV9FTlYgIT09ICd0ZXN0JyAmJiB0aGlzLm1ldGEuZGlzYWJsZVJlZ2lzdHJhdGlvbikge1xuXHRcdFx0aWYgKGludml0YXRpb25Db2RlID09IG51bGwgfHwgdHlwZW9mIGludml0YXRpb25Db2RlICE9PSAnc3RyaW5nJykge1xuXHRcdFx0XHRyZXBseS5jb2RlKDQwMCk7XG5cdFx0XHRcdHJldHVybjtcblx0XHRcdH1cblxuXHRcdFx0dGlja2V0ID0gYXdhaXQgdGhpcy5yZWdpc3RyYXRpb25UaWNrZXRzUmVwb3NpdG9yeS5maW5kT25lQnkoe1xuXHRcdFx0XHRjb2RlOiBpbnZpdGF0aW9uQ29kZSxcblx0XHRcdH0pO1xuXG5cdFx0XHRpZiAodGlja2V0ID09IG51bGwgfHwgdGlja2V0LnVzZWRCeUlkICE9IG51bGwpIHtcblx0XHRcdFx0cmVwbHkuY29kZSg0MDApO1xuXHRcdFx0XHRyZXR1cm47XG5cdFx0XHR9XG5cblx0XHRcdGlmICh0aWNrZXQuZXhwaXJlc0F0ICYmIHRpY2tldC5leHBpcmVzQXQgPCBuZXcgRGF0ZSgpKSB7XG5cdFx0XHRcdHJlcGx5LmNvZGUoNDAwKTtcblx0XHRcdFx0cmV0dXJuO1xuXHRcdFx0fVxuXG5cdFx0XHQvLyDjg6HjgqLjg4noqo3oqLzjgYzmnInlirnjga7loLTlkIhcblx0XHRcdGlmICh0aGlzLm1ldGEuZW1haWxSZXF1aXJlZEZvclNpZ251cCkge1xuXHRcdFx0XHQvLyDjg6HjgqLjg4noqo3oqLzmuIjjgb/jgarjgonjgqjjg6njg7xcblx0XHRcdFx0aWYgKHRpY2tldC51c2VkQnkpIHtcblx0XHRcdFx0XHRyZXBseS5jb2RlKDQwMCk7XG5cdFx0XHRcdFx0cmV0dXJuO1xuXHRcdFx0XHR9XG5cblx0XHRcdFx0Ly8g6KqN6Ki844GX44Gm44GK44KJ44Ga44CB44Oh44O844Or6YCB5L+h44GL44KJMzDliIbku6XlhoXjgarjgonjgqjjg6njg7xcblx0XHRcdFx0aWYgKHRpY2tldC51c2VkQXQgJiYgdGlja2V0LnVzZWRBdC5nZXRUaW1lKCkgKyAoMTAwMCAqIDYwICogMzApID4gRGF0ZS5ub3coKSkge1xuXHRcdFx0XHRcdHJlcGx5LmNvZGUoNDAwKTtcblx0XHRcdFx0XHRyZXR1cm47XG5cdFx0XHRcdH1cblx0XHRcdH0gZWxzZSBpZiAodGlja2V0LnVzZWRBdCkge1xuXHRcdFx0XHRyZXBseS5jb2RlKDQwMCk7XG5cdFx0XHRcdHJldHVybjtcblx0XHRcdH1cblx0XHR9XG5cblx0XHRpZiAodGhpcy5tZXRhLmVtYWlsUmVxdWlyZWRGb3JTaWdudXApIHtcblx0XHRcdGlmIChhd2FpdCB0aGlzLnVzZXJzUmVwb3NpdG9yeS5leGlzdHMoeyB3aGVyZTogeyB1c2VybmFtZUxvd2VyOiB1c2VybmFtZS50b0xvd2VyQ2FzZSgpLCBob3N0OiBJc051bGwoKSB9IH0pKSB7XG5cdFx0XHRcdHRocm93IG5ldyBGYXN0aWZ5UmVwbHlFcnJvcig0MDAsICdEVVBMSUNBVEVEX1VTRVJOQU1FJyk7XG5cdFx0XHR9XG5cblx0XHRcdC8vIENoZWNrIGRlbGV0ZWQgdXNlcm5hbWUgZHVwbGljYXRpb25cblx0XHRcdGlmIChhd2FpdCB0aGlzLnVzZWRVc2VybmFtZXNSZXBvc2l0b3J5LmV4aXN0cyh7IHdoZXJlOiB7IHVzZXJuYW1lOiB1c2VybmFtZS50b0xvd2VyQ2FzZSgpIH0gfSkpIHtcblx0XHRcdFx0dGhyb3cgbmV3IEZhc3RpZnlSZXBseUVycm9yKDQwMCwgJ1VTRURfVVNFUk5BTUUnKTtcblx0XHRcdH1cblxuXHRcdFx0Y29uc3QgaXNQcmVzZXJ2ZWQgPSB0aGlzLm1ldGEucHJlc2VydmVkVXNlcm5hbWVzLm1hcCh4ID0+IHgudG9Mb3dlckNhc2UoKSkuaW5jbHVkZXModXNlcm5hbWUudG9Mb3dlckNhc2UoKSk7XG5cdFx0XHRpZiAoaXNQcmVzZXJ2ZWQpIHtcblx0XHRcdFx0dGhyb3cgbmV3IEZhc3RpZnlSZXBseUVycm9yKDQwMCwgJ0RFTklFRF9VU0VSTkFNRScpO1xuXHRcdFx0fVxuXG5cdFx0XHRjb25zdCBjb2RlID0gc2VjdXJlUm5kc3RyKDE2LCB7IGNoYXJzOiBMX0NIQVJTIH0pO1xuXG5cdFx0XHQvLyBHZW5lcmF0ZSBoYXNoIG9mIHBhc3N3b3JkXG5cdFx0XHRjb25zdCBzYWx0ID0gYXdhaXQgYmNyeXB0LmdlblNhbHQoOCk7XG5cdFx0XHRjb25zdCBoYXNoID0gYXdhaXQgYmNyeXB0Lmhhc2gocGFzc3dvcmQsIHNhbHQpO1xuXG5cdFx0XHRjb25zdCBwZW5kaW5nVXNlciA9IGF3YWl0IHRoaXMudXNlclBlbmRpbmdzUmVwb3NpdG9yeS5pbnNlcnRPbmUoe1xuXHRcdFx0XHRpZDogdGhpcy5pZFNlcnZpY2UuZ2VuKCksXG5cdFx0XHRcdGNvZGUsXG5cdFx0XHRcdGVtYWlsOiBlbWFpbEFkZHJlc3MhLFxuXHRcdFx0XHR1c2VybmFtZTogdXNlcm5hbWUsXG5cdFx0XHRcdHBhc3N3b3JkOiBoYXNoLFxuXHRcdFx0fSk7XG5cblx0XHRcdGNvbnN0IGxpbmsgPSBgJHt0aGlzLmNvbmZpZy51cmx9L3NpZ251cC1jb21wbGV0ZS8ke2NvZGV9YDtcblxuXHRcdFx0dGhpcy5lbWFpbFNlcnZpY2Uuc2VuZEVtYWlsKGVtYWlsQWRkcmVzcyEsICdTaWdudXAnLFxuXHRcdFx0XHRgVG8gY29tcGxldGUgc2lnbnVwLCBwbGVhc2UgY2xpY2sgdGhpcyBsaW5rOjxicj48YSBocmVmPVwiJHtsaW5rfVwiPiR7bGlua308L2E+YCxcblx0XHRcdFx0YFRvIGNvbXBsZXRlIHNpZ251cCwgcGxlYXNlIGNsaWNrIHRoaXMgbGluazogJHtsaW5rfWApO1xuXG5cdFx0XHRpZiAodGlja2V0KSB7XG5cdFx0XHRcdGF3YWl0IHRoaXMucmVnaXN0cmF0aW9uVGlja2V0c1JlcG9zaXRvcnkudXBkYXRlKHRpY2tldC5pZCwge1xuXHRcdFx0XHRcdHVzZWRBdDogbmV3IERhdGUoKSxcblx0XHRcdFx0XHRwZW5kaW5nVXNlcklkOiBwZW5kaW5nVXNlci5pZCxcblx0XHRcdFx0fSk7XG5cdFx0XHR9XG5cblx0XHRcdHJlcGx5LmNvZGUoMjA0KTtcblx0XHRcdHJldHVybjtcblx0XHR9IGVsc2Uge1xuXHRcdFx0dHJ5IHtcblx0XHRcdFx0Y29uc3QgeyBhY2NvdW50LCBzZWNyZXQgfSA9IGF3YWl0IHRoaXMuc2lnbnVwU2VydmljZS5zaWdudXAoe1xuXHRcdFx0XHRcdHVzZXJuYW1lLCBwYXNzd29yZCwgaG9zdCxcblx0XHRcdFx0fSk7XG5cblx0XHRcdFx0Y29uc3QgcmVzID0gYXdhaXQgdGhpcy51c2VyRW50aXR5U2VydmljZS5wYWNrKGFjY291bnQsIGFjY291bnQsIHtcblx0XHRcdFx0XHRzY2hlbWE6ICdNZURldGFpbGVkJyxcblx0XHRcdFx0XHRpbmNsdWRlU2VjcmV0czogdHJ1ZSxcblx0XHRcdFx0fSk7XG5cblx0XHRcdFx0aWYgKHRpY2tldCkge1xuXHRcdFx0XHRcdGF3YWl0IHRoaXMucmVnaXN0cmF0aW9uVGlja2V0c1JlcG9zaXRvcnkudXBkYXRlKHRpY2tldC5pZCwge1xuXHRcdFx0XHRcdFx0dXNlZEF0OiBuZXcgRGF0ZSgpLFxuXHRcdFx0XHRcdFx0dXNlZEJ5OiBhY2NvdW50LFxuXHRcdFx0XHRcdFx0dXNlZEJ5SWQ6IGFjY291bnQuaWQsXG5cdFx0XHRcdFx0fSk7XG5cdFx0XHRcdH1cblxuXHRcdFx0XHRyZXR1cm4ge1xuXHRcdFx0XHRcdC4uLnJlcyxcblx0XHRcdFx0XHR0b2tlbjogc2VjcmV0LFxuXHRcdFx0XHR9O1xuXHRcdFx0fSBjYXRjaCAoZXJyKSB7XG5cdFx0XHRcdHRocm93IG5ldyBGYXN0aWZ5UmVwbHlFcnJvcig0MDAsIHR5cGVvZiBlcnIgPT09ICdzdHJpbmcnID8gZXJyIDogKGVyciBhcyBFcnJvcikudG9TdHJpbmcoKSk7XG5cdFx0XHR9XG5cdFx0fVxuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyBzaWdudXBQZW5kaW5nKHJlcXVlc3Q6IEZhc3RpZnlSZXF1ZXN0PHsgQm9keTogeyBjb2RlOiBzdHJpbmc7IH0gfT4sIHJlcGx5OiBGYXN0aWZ5UmVwbHkpIHtcblx0XHRjb25zdCBib2R5ID0gcmVxdWVzdC5ib2R5O1xuXG5cdFx0Y29uc3QgY29kZSA9IGJvZHlbJ2NvZGUnXTtcblxuXHRcdHRyeSB7XG5cdFx0XHRjb25zdCBwZW5kaW5nVXNlciA9IGF3YWl0IHRoaXMudXNlclBlbmRpbmdzUmVwb3NpdG9yeS5maW5kT25lQnlPckZhaWwoeyBjb2RlIH0pO1xuXG5cdFx0XHRpZiAodGhpcy5pZFNlcnZpY2UucGFyc2UocGVuZGluZ1VzZXIuaWQpLmRhdGUuZ2V0VGltZSgpICsgKDEwMDAgKiA2MCAqIDMwKSA8IERhdGUubm93KCkpIHtcblx0XHRcdFx0dGhyb3cgbmV3IEZhc3RpZnlSZXBseUVycm9yKDQwMCwgJ0VYUElSRUQnKTtcblx0XHRcdH1cblxuXHRcdFx0Y29uc3QgeyBhY2NvdW50IH0gPSBhd2FpdCB0aGlzLnNpZ251cFNlcnZpY2Uuc2lnbnVwKHtcblx0XHRcdFx0dXNlcm5hbWU6IHBlbmRpbmdVc2VyLnVzZXJuYW1lLFxuXHRcdFx0XHRwYXNzd29yZEhhc2g6IHBlbmRpbmdVc2VyLnBhc3N3b3JkLFxuXHRcdFx0fSk7XG5cblx0XHRcdHRoaXMudXNlclBlbmRpbmdzUmVwb3NpdG9yeS5kZWxldGUoe1xuXHRcdFx0XHRpZDogcGVuZGluZ1VzZXIuaWQsXG5cdFx0XHR9KTtcblxuXHRcdFx0Y29uc3QgcHJvZmlsZSA9IGF3YWl0IHRoaXMudXNlclByb2ZpbGVzUmVwb3NpdG9yeS5maW5kT25lQnlPckZhaWwoeyB1c2VySWQ6IGFjY291bnQuaWQgfSk7XG5cblx0XHRcdGF3YWl0IHRoaXMudXNlclByb2ZpbGVzUmVwb3NpdG9yeS51cGRhdGUoeyB1c2VySWQ6IHByb2ZpbGUudXNlcklkIH0sIHtcblx0XHRcdFx0ZW1haWw6IHBlbmRpbmdVc2VyLmVtYWlsLFxuXHRcdFx0XHRlbWFpbFZlcmlmaWVkOiB0cnVlLFxuXHRcdFx0XHRlbWFpbFZlcmlmeUNvZGU6IG51bGwsXG5cdFx0XHR9KTtcblxuXHRcdFx0Y29uc3QgdGlja2V0ID0gYXdhaXQgdGhpcy5yZWdpc3RyYXRpb25UaWNrZXRzUmVwb3NpdG9yeS5maW5kT25lQnkoeyBwZW5kaW5nVXNlcklkOiBwZW5kaW5nVXNlci5pZCB9KTtcblx0XHRcdGlmICh0aWNrZXQpIHtcblx0XHRcdFx0YXdhaXQgdGhpcy5yZWdpc3RyYXRpb25UaWNrZXRzUmVwb3NpdG9yeS51cGRhdGUodGlja2V0LmlkLCB7XG5cdFx0XHRcdFx0dXNlZEJ5OiBhY2NvdW50LFxuXHRcdFx0XHRcdHVzZWRCeUlkOiBhY2NvdW50LmlkLFxuXHRcdFx0XHRcdHBlbmRpbmdVc2VySWQ6IG51bGwsXG5cdFx0XHRcdH0pO1xuXHRcdFx0fVxuXG5cdFx0XHRyZXR1cm4gdGhpcy5zaWduaW5TZXJ2aWNlLnNpZ25pbihyZXF1ZXN0LCByZXBseSwgYWNjb3VudCBhcyBNaUxvY2FsVXNlcik7XG5cdFx0fSBjYXRjaCAoZXJyKSB7XG5cdFx0XHR0aHJvdyBuZXcgRmFzdGlmeVJlcGx5RXJyb3IoNDAwLCB0eXBlb2YgZXJyID09PSAnc3RyaW5nJyA/IGVyciA6IChlcnIgYXMgRXJyb3IpLnRvU3RyaW5nKCkpO1xuXHRcdH1cblx0fVxufVxuIl0sIm5hbWVzIjpbIkluamVjdCIsIkluamVjdGFibGUiLCJiY3J5cHQiLCJJc051bGwiLCJESSIsIkNhcHRjaGFTZXJ2aWNlIiwiSWRTZXJ2aWNlIiwiU2lnbnVwU2VydmljZSIsIlVzZXJFbnRpdHlTZXJ2aWNlIiwiRW1haWxTZXJ2aWNlIiwiRmFzdGlmeVJlcGx5RXJyb3IiLCJiaW5kVGhpcyIsIkxfQ0hBUlMiLCJzZWN1cmVSbmRzdHIiLCJTaWduaW5TZXJ2aWNlIiwiU2lnbnVwQXBpU2VydmljZSIsImNvbmZpZyIsIm1ldGEiLCJ1c2Vyc1JlcG9zaXRvcnkiLCJ1c2VyUHJvZmlsZXNSZXBvc2l0b3J5IiwidXNlclBlbmRpbmdzUmVwb3NpdG9yeSIsInVzZWRVc2VybmFtZXNSZXBvc2l0b3J5IiwicmVnaXN0cmF0aW9uVGlja2V0c1JlcG9zaXRvcnkiLCJ1c2VyRW50aXR5U2VydmljZSIsImlkU2VydmljZSIsImNhcHRjaGFTZXJ2aWNlIiwic2lnbnVwU2VydmljZSIsInNpZ25pblNlcnZpY2UiLCJlbWFpbFNlcnZpY2UiLCJzaWdudXAiLCJyZXF1ZXN0IiwicmVwbHkiLCJib2R5IiwicHJvY2VzcyIsImVudiIsIk5PREVfRU5WIiwiZW5hYmxlSGNhcHRjaGEiLCJoY2FwdGNoYVNlY3JldEtleSIsInZlcmlmeUhjYXB0Y2hhIiwiY2F0Y2giLCJlcnIiLCJlbmFibGVNY2FwdGNoYSIsIm1jYXB0Y2hhU2VjcmV0S2V5IiwibWNhcHRjaGFTaXRla2V5IiwibWNhcHRjaGFJbnN0YW5jZVVybCIsInZlcmlmeU1jYXB0Y2hhIiwiZW5hYmxlUmVjYXB0Y2hhIiwicmVjYXB0Y2hhU2VjcmV0S2V5IiwidmVyaWZ5UmVjYXB0Y2hhIiwiZW5hYmxlVHVybnN0aWxlIiwidHVybnN0aWxlU2VjcmV0S2V5IiwidmVyaWZ5VHVybnN0aWxlIiwiZW5hYmxlVGVzdGNhcHRjaGEiLCJ2ZXJpZnlUZXN0Y2FwdGNoYSIsInVzZXJuYW1lIiwicGFzc3dvcmQiLCJob3N0IiwiaW52aXRhdGlvbkNvZGUiLCJlbWFpbEFkZHJlc3MiLCJlbWFpbFJlcXVpcmVkRm9yU2lnbnVwIiwiY29kZSIsInJlcyIsInZhbGlkYXRlRW1haWxGb3JBY2NvdW50IiwiYXZhaWxhYmxlIiwidGlja2V0IiwiZGlzYWJsZVJlZ2lzdHJhdGlvbiIsImZpbmRPbmVCeSIsInVzZWRCeUlkIiwiZXhwaXJlc0F0IiwiRGF0ZSIsInVzZWRCeSIsInVzZWRBdCIsImdldFRpbWUiLCJub3ciLCJleGlzdHMiLCJ3aGVyZSIsInVzZXJuYW1lTG93ZXIiLCJ0b0xvd2VyQ2FzZSIsImlzUHJlc2VydmVkIiwicHJlc2VydmVkVXNlcm5hbWVzIiwibWFwIiwieCIsImluY2x1ZGVzIiwiY2hhcnMiLCJzYWx0IiwiZ2VuU2FsdCIsImhhc2giLCJwZW5kaW5nVXNlciIsImluc2VydE9uZSIsImlkIiwiZ2VuIiwiZW1haWwiLCJsaW5rIiwidXJsIiwic2VuZEVtYWlsIiwidXBkYXRlIiwicGVuZGluZ1VzZXJJZCIsImFjY291bnQiLCJzZWNyZXQiLCJwYWNrIiwic2NoZW1hIiwiaW5jbHVkZVNlY3JldHMiLCJ0b2tlbiIsInRvU3RyaW5nIiwic2lnbnVwUGVuZGluZyIsImZpbmRPbmVCeU9yRmFpbCIsInBhcnNlIiwiZGF0ZSIsInBhc3N3b3JkSGFzaCIsImRlbGV0ZSIsInByb2ZpbGUiLCJ1c2VySWQiLCJlbWFpbFZlcmlmaWVkIiwiZW1haWxWZXJpZnlDb2RlIiwic2lnbmluIl0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLE1BQU0sRUFBRUMsVUFBVSxRQUFRLGlCQUFpQjtBQUNwRCxPQUFPQyxZQUFZLFdBQVc7QUFDOUIsU0FBU0MsTUFBTSxRQUFRLFVBQVU7QUFDakMsU0FBU0MsRUFBRSxRQUFRLHNCQUFrQjtBQUdyQyxTQUFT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