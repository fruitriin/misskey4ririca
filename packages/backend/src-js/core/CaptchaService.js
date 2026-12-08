function _ts_decorate(decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for(var i = decorators.length - 1; i >= 0; i--)if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
}
function _ts_metadata(k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
}
/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */ import { Injectable } from "@nestjs/common";
import { HttpRequestService } from "./HttpRequestService.js";
import { bindThis } from "../decorators.js";
import { MetaService } from "./MetaService.js";
import { LoggerService } from "./LoggerService.js";
export const supportedCaptchaProviders = [
    'none',
    'hcaptcha',
    'mcaptcha',
    'recaptcha',
    'turnstile',
    'testcaptcha'
];
export const captchaErrorCodes = {
    invalidProvider: Symbol('invalidProvider'),
    invalidParameters: Symbol('invalidParameters'),
    noResponseProvided: Symbol('noResponseProvided'),
    requestFailed: Symbol('requestFailed'),
    verificationFailed: Symbol('verificationFailed'),
    unknown: Symbol('unknown')
};
export class CaptchaError extends Error {
    code;
    cause;
    constructor(code, message, cause){
        super(message);
        this.code = code;
        this.cause = cause;
        this.name = 'CaptchaError';
    }
}
export class CaptchaService {
    httpRequestService;
    metaService;
    logger;
    constructor(httpRequestService, metaService, loggerService){
        this.httpRequestService = httpRequestService;
        this.metaService = metaService;
        this.logger = loggerService.getLogger('captcha');
    }
    async getCaptchaResponse(url, secret, response) {
        const params = new URLSearchParams({
            secret,
            response
        });
        const res = await this.httpRequestService.send(url, {
            method: 'POST',
            body: params.toString(),
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded'
            }
        }, {
            throwErrorWhenResponseNotOk: false
        });
        if (!res.ok) {
            throw new Error(`${res.status}`);
        }
        return await res.json();
    }
    async verifyRecaptcha(secret, response) {
        if (response == null) {
            throw new CaptchaError(captchaErrorCodes.noResponseProvided, 'recaptcha-failed: no response provided');
        }
        const result = await this.getCaptchaResponse('https://www.recaptcha.net/recaptcha/api/siteverify', secret, response).catch((err)=>{
            throw new CaptchaError(captchaErrorCodes.requestFailed, `recaptcha-request-failed: ${err}`);
        });
        if (result.success !== true) {
            const errorCodes = result['error-codes'] ? result['error-codes'].join(', ') : '';
            throw new CaptchaError(captchaErrorCodes.verificationFailed, `recaptcha-failed: ${errorCodes}`);
        }
    }
    async verifyHcaptcha(secret, response) {
        if (response == null) {
            throw new CaptchaError(captchaErrorCodes.noResponseProvided, 'hcaptcha-failed: no response provided');
        }
        const result = await this.getCaptchaResponse('https://hcaptcha.com/siteverify', secret, response).catch((err)=>{
            throw new CaptchaError(captchaErrorCodes.requestFailed, `hcaptcha-request-failed: ${err}`);
        });
        if (result.success !== true) {
            const errorCodes = result['error-codes'] ? result['error-codes'].join(', ') : '';
            throw new CaptchaError(captchaErrorCodes.verificationFailed, `hcaptcha-failed: ${errorCodes}`);
        }
    }
    // https://codeberg.org/Gusted/mCaptcha/src/branch/main/mcaptcha.go
    async verifyMcaptcha(secret, siteKey, instanceHost, response) {
        if (response == null) {
            throw new CaptchaError(captchaErrorCodes.noResponseProvided, 'mcaptcha-failed: no response provided');
        }
        const endpointUrl = new URL('/api/v1/pow/siteverify', instanceHost);
        const result = await this.httpRequestService.send(endpointUrl.toString(), {
            method: 'POST',
            body: JSON.stringify({
                key: siteKey,
                secret: secret,
                token: response
            }),
            headers: {
                'Content-Type': 'application/json'
            }
        }, {
            throwErrorWhenResponseNotOk: false
        });
        if (result.status !== 200) {
            throw new CaptchaError(captchaErrorCodes.requestFailed, 'mcaptcha-failed: mcaptcha didn\'t return 200 OK');
        }
        const resp = await result.json();
        if (!resp.valid) {
            throw new CaptchaError(captchaErrorCodes.verificationFailed, 'mcaptcha-request-failed');
        }
    }
    async verifyTurnstile(secret, response) {
        if (response == null) {
            throw new CaptchaError(captchaErrorCodes.noResponseProvided, 'turnstile-failed: no response provided');
        }
        const result = await this.getCaptchaResponse('https://challenges.cloudflare.com/turnstile/v0/siteverify', secret, response).catch((err)=>{
            throw new CaptchaError(captchaErrorCodes.requestFailed, `turnstile-request-failed: ${err}`);
        });
        if (result.success !== true) {
            const errorCodes = result['error-codes'] ? result['error-codes'].join(', ') : '';
            throw new CaptchaError(captchaErrorCodes.verificationFailed, `turnstile-failed: ${errorCodes}`);
        }
    }
    async verifyTestcaptcha(response) {
        if (response == null) {
            throw new CaptchaError(captchaErrorCodes.noResponseProvided, 'testcaptcha-failed: no response provided');
        }
        const success = response === 'testcaptcha-passed';
        if (!success) {
            throw new CaptchaError(captchaErrorCodes.verificationFailed, 'testcaptcha-failed');
        }
    }
    async get() {
        const meta = await this.metaService.fetch(true);
        let provider;
        switch(true){
            case meta.enableHcaptcha:
                {
                    provider = 'hcaptcha';
                    break;
                }
            case meta.enableMcaptcha:
                {
                    provider = 'mcaptcha';
                    break;
                }
            case meta.enableRecaptcha:
                {
                    provider = 'recaptcha';
                    break;
                }
            case meta.enableTurnstile:
                {
                    provider = 'turnstile';
                    break;
                }
            case meta.enableTestcaptcha:
                {
                    provider = 'testcaptcha';
                    break;
                }
            default:
                {
                    provider = 'none';
                    break;
                }
        }
        return {
            provider: provider,
            hcaptcha: {
                siteKey: meta.hcaptchaSiteKey,
                secretKey: meta.hcaptchaSecretKey
            },
            mcaptcha: {
                siteKey: meta.mcaptchaSitekey,
                secretKey: meta.mcaptchaSecretKey,
                instanceUrl: meta.mcaptchaInstanceUrl
            },
            recaptcha: {
                siteKey: meta.recaptchaSiteKey,
                secretKey: meta.recaptchaSecretKey
            },
            turnstile: {
                siteKey: meta.turnstileSiteKey,
                secretKey: meta.turnstileSecretKey
            }
        };
    }
    /**
	 * captchaの設定を更新します. その際、フロントエンド側で受け取ったcaptchaからの戻り値を検証し、passした場合のみ設定を更新します.
	 * 実際の検証処理はサービス内で定義されている各captchaプロバイダの検証関数に委譲します.
	 *
	 * @param provider 検証するcaptchaのプロバイダ
	 * @param params
	 * @param params.sitekey hcaptcha, recaptcha, turnstile, mcaptchaの場合に指定するsitekey. それ以外のプロバイダでは無視されます
	 * @param params.secret hcaptcha, recaptcha, turnstile, mcaptchaの場合に指定するsecret. それ以外のプロバイダでは無視されます
	 * @param params.instanceUrl mcaptchaの場合に指定するインスタンスのURL. それ以外のプロバイダでは無視されます
	 * @param params.captchaResult フロントエンド側で受け取ったcaptchaプロバイダからの戻り値. この値を使ってサーバサイドでの検証を行います
	 * @see verifyHcaptcha
	 * @see verifyMcaptcha
	 * @see verifyRecaptcha
	 * @see verifyTurnstile
	 * @see verifyTestcaptcha
	 */ async save(provider, params) {
        if (!supportedCaptchaProviders.includes(provider)) {
            return {
                success: false,
                error: new CaptchaError(captchaErrorCodes.invalidProvider, `Invalid captcha provider: ${provider}`)
            };
        }
        const operation = {
            none: async ()=>{
                await this.updateMeta(provider, params);
            },
            hcaptcha: async ()=>{
                if (!params?.secret || !params.captchaResult) {
                    throw new CaptchaError(captchaErrorCodes.invalidParameters, 'hcaptcha-failed: secret and captureResult are required');
                }
                await this.verifyHcaptcha(params.secret, params.captchaResult);
                await this.updateMeta(provider, params);
            },
            mcaptcha: async ()=>{
                if (!params?.secret || !params.sitekey || !params.instanceUrl || !params.captchaResult) {
                    throw new CaptchaError(captchaErrorCodes.invalidParameters, 'mcaptcha-failed: secret, sitekey, instanceUrl and captureResult are required');
                }
                await this.verifyMcaptcha(params.secret, params.sitekey, params.instanceUrl, params.captchaResult);
                await this.updateMeta(provider, params);
            },
            recaptcha: async ()=>{
                if (!params?.secret || !params.captchaResult) {
                    throw new CaptchaError(captchaErrorCodes.invalidParameters, 'recaptcha-failed: secret and captureResult are required');
                }
                await this.verifyRecaptcha(params.secret, params.captchaResult);
                await this.updateMeta(provider, params);
            },
            turnstile: async ()=>{
                if (!params?.secret || !params.captchaResult) {
                    throw new CaptchaError(captchaErrorCodes.invalidParameters, 'turnstile-failed: secret and captureResult are required');
                }
                await this.verifyTurnstile(params.secret, params.captchaResult);
                await this.updateMeta(provider, params);
            },
            testcaptcha: async ()=>{
                if (!params?.captchaResult) {
                    throw new CaptchaError(captchaErrorCodes.invalidParameters, 'turnstile-failed: captureResult are required');
                }
                await this.verifyTestcaptcha(params.captchaResult);
                await this.updateMeta(provider, params);
            }
        }[provider];
        return operation().then(()=>({
                success: true
            })).catch((err)=>{
            this.logger.info(err);
            const error = err instanceof CaptchaError ? err : new CaptchaError(captchaErrorCodes.unknown, `unknown error: ${err}`);
            return {
                success: false,
                error
            };
        });
    }
    async updateMeta(provider, params) {
        const metaPartial = {
            enableHcaptcha: provider === 'hcaptcha',
            enableMcaptcha: provider === 'mcaptcha',
            enableRecaptcha: provider === 'recaptcha',
            enableTurnstile: provider === 'turnstile',
            enableTestcaptcha: provider === 'testcaptcha'
        };
        const updateIfNotUndefined = (key, value)=>{
            if (value !== undefined) {
                metaPartial[key] = value;
            }
        };
        switch(provider){
            case 'hcaptcha':
                {
                    updateIfNotUndefined('hcaptchaSiteKey', params?.sitekey);
                    updateIfNotUndefined('hcaptchaSecretKey', params?.secret);
                    break;
                }
            case 'mcaptcha':
                {
                    updateIfNotUndefined('mcaptchaSitekey', params?.sitekey);
                    updateIfNotUndefined('mcaptchaSecretKey', params?.secret);
                    updateIfNotUndefined('mcaptchaInstanceUrl', params?.instanceUrl);
                    break;
                }
            case 'recaptcha':
                {
                    updateIfNotUndefined('recaptchaSiteKey', params?.sitekey);
                    updateIfNotUndefined('recaptchaSecretKey', params?.secret);
                    break;
                }
            case 'turnstile':
                {
                    updateIfNotUndefined('turnstileSiteKey', params?.sitekey);
                    updateIfNotUndefined('turnstileSecretKey', params?.secret);
                    break;
                }
        }
        await this.metaService.update(metaPartial);
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        String,
        String,
        String
    ]),
    _ts_metadata("design:returntype", Promise)
], CaptchaService.prototype, "getCaptchaResponse", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        String,
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], CaptchaService.prototype, "verifyRecaptcha", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        String,
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], CaptchaService.prototype, "verifyHcaptcha", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        String,
        String,
        String,
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], CaptchaService.prototype, "verifyMcaptcha", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        String,
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], CaptchaService.prototype, "verifyTurnstile", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], CaptchaService.prototype, "verifyTestcaptcha", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", []),
    _ts_metadata("design:returntype", Promise)
], CaptchaService.prototype, "get", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof CaptchaProvider === "undefined" ? Object : CaptchaProvider,
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], CaptchaService.prototype, "save", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof CaptchaProvider === "undefined" ? Object : CaptchaProvider,
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], CaptchaService.prototype, "updateMeta", null);
CaptchaService = _ts_decorate([
    Injectable(),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof HttpRequestService === "undefined" ? Object : HttpRequestService,
        typeof MetaService === "undefined" ? Object : MetaService,
        typeof LoggerService === "undefined" ? Object : LoggerService
    ])
], CaptchaService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9jb3JlL0NhcHRjaGFTZXJ2aWNlLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHsgSHR0cFJlcXVlc3RTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL0h0dHBSZXF1ZXN0U2VydmljZS5qcyc7XG5pbXBvcnQgeyBiaW5kVGhpcyB9IGZyb20gJ0AvZGVjb3JhdG9ycy5qcyc7XG5pbXBvcnQgeyBNZXRhU2VydmljZSB9IGZyb20gJ0AvY29yZS9NZXRhU2VydmljZS5qcyc7XG5pbXBvcnQgeyBNaU1ldGEgfSBmcm9tICdAL21vZGVscy9NZXRhLmpzJztcbmltcG9ydCBMb2dnZXIgZnJvbSAnQC9sb2dnZXIuanMnO1xuaW1wb3J0IHsgTG9nZ2VyU2VydmljZSB9IGZyb20gJy4vTG9nZ2VyU2VydmljZS5qcyc7XG5cbmV4cG9ydCBjb25zdCBzdXBwb3J0ZWRDYXB0Y2hhUHJvdmlkZXJzID0gWydub25lJywgJ2hjYXB0Y2hhJywgJ21jYXB0Y2hhJywgJ3JlY2FwdGNoYScsICd0dXJuc3RpbGUnLCAndGVzdGNhcHRjaGEnXSBhcyBjb25zdDtcbmV4cG9ydCB0eXBlIENhcHRjaGFQcm92aWRlciA9IHR5cGVvZiBzdXBwb3J0ZWRDYXB0Y2hhUHJvdmlkZXJzW251bWJlcl07XG5cbmV4cG9ydCBjb25zdCBjYXB0Y2hhRXJyb3JDb2RlcyA9IHtcblx0aW52YWxpZFByb3ZpZGVyOiBTeW1ib2woJ2ludmFsaWRQcm92aWRlcicpLFxuXHRpbnZhbGlkUGFyYW1ldGVyczogU3ltYm9sKCdpbnZhbGlkUGFyYW1ldGVycycpLFxuXHRub1Jlc3BvbnNlUHJvdmlkZWQ6IFN5bWJvbCgnbm9SZXNwb25zZVByb3ZpZGVkJyksXG5cdHJlcXVlc3RGYWlsZWQ6IFN5bWJvbCgncmVxdWVzdEZhaWxlZCcpLFxuXHR2ZXJpZmljYXRpb25GYWlsZWQ6IFN5bWJvbCgndmVyaWZpY2F0aW9uRmFpbGVkJyksXG5cdHVua25vd246IFN5bWJvbCgndW5rbm93bicpLFxufSBhcyBjb25zdDtcbmV4cG9ydCB0eXBlIENhcHRjaGFFcnJvckNvZGUgPSB0eXBlb2YgY2FwdGNoYUVycm9yQ29kZXNba2V5b2YgdHlwZW9mIGNhcHRjaGFFcnJvckNvZGVzXTtcblxuZXhwb3J0IHR5cGUgQ2FwdGNoYVNldHRpbmcgPSB7XG5cdHByb3ZpZGVyOiBDYXB0Y2hhUHJvdmlkZXI7XG5cdGhjYXB0Y2hhOiB7XG5cdFx0c2l0ZUtleTogc3RyaW5nIHwgbnVsbDtcblx0XHRzZWNyZXRLZXk6IHN0cmluZyB8IG51bGw7XG5cdH1cblx0bWNhcHRjaGE6IHtcblx0XHRzaXRlS2V5OiBzdHJpbmcgfCBudWxsO1xuXHRcdHNlY3JldEtleTogc3RyaW5nIHwgbnVsbDtcblx0XHRpbnN0YW5jZVVybDogc3RyaW5nIHwgbnVsbDtcblx0fVxuXHRyZWNhcHRjaGE6IHtcblx0XHRzaXRlS2V5OiBzdHJpbmcgfCBudWxsO1xuXHRcdHNlY3JldEtleTogc3RyaW5nIHwgbnVsbDtcblx0fVxuXHR0dXJuc3RpbGU6IHtcblx0XHRzaXRlS2V5OiBzdHJpbmcgfCBudWxsO1xuXHRcdHNlY3JldEtleTogc3RyaW5nIHwgbnVsbDtcblx0fVxufTtcblxuZXhwb3J0IGNsYXNzIENhcHRjaGFFcnJvciBleHRlbmRzIEVycm9yIHtcblx0cHVibGljIHJlYWRvbmx5IGNvZGU6IENhcHRjaGFFcnJvckNvZGU7XG5cdHB1YmxpYyByZWFkb25seSBjYXVzZT86IHVua25vd247XG5cblx0Y29uc3RydWN0b3IoY29kZTogQ2FwdGNoYUVycm9yQ29kZSwgbWVzc2FnZTogc3RyaW5nLCBjYXVzZT86IHVua25vd24pIHtcblx0XHRzdXBlcihtZXNzYWdlKTtcblx0XHR0aGlzLmNvZGUgPSBjb2RlO1xuXHRcdHRoaXMuY2F1c2UgPSBjYXVzZTtcblx0XHR0aGlzLm5hbWUgPSAnQ2FwdGNoYUVycm9yJztcblx0fVxufVxuXG5leHBvcnQgdHlwZSBDYXB0Y2hhU2F2ZVN1Y2Nlc3MgPSB7XG5cdHN1Y2Nlc3M6IHRydWU7XG59O1xuZXhwb3J0IHR5cGUgQ2FwdGNoYVNhdmVGYWlsdXJlID0ge1xuXHRzdWNjZXNzOiBmYWxzZTtcblx0ZXJyb3I6IENhcHRjaGFFcnJvcjtcbn07XG5leHBvcnQgdHlwZSBDYXB0Y2hhU2F2ZVJlc3VsdCA9IENhcHRjaGFTYXZlU3VjY2VzcyB8IENhcHRjaGFTYXZlRmFpbHVyZTtcblxudHlwZSBDYXB0Y2hhUmVzcG9uc2UgPSB7XG5cdHN1Y2Nlc3M6IGJvb2xlYW47XG5cdCdlcnJvci1jb2Rlcyc/OiBzdHJpbmdbXTtcbn07XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBjbGFzcyBDYXB0Y2hhU2VydmljZSB7XG5cdHByaXZhdGUgcmVhZG9ubHkgbG9nZ2VyOiBMb2dnZXI7XG5cblx0Y29uc3RydWN0b3IoXG5cdFx0cHJpdmF0ZSBodHRwUmVxdWVzdFNlcnZpY2U6IEh0dHBSZXF1ZXN0U2VydmljZSxcblx0XHRwcml2YXRlIG1ldGFTZXJ2aWNlOiBNZXRhU2VydmljZSxcblx0XHRsb2dnZXJTZXJ2aWNlOiBMb2dnZXJTZXJ2aWNlLFxuXHQpIHtcblx0XHR0aGlzLmxvZ2dlciA9IGxvZ2dlclNlcnZpY2UuZ2V0TG9nZ2VyKCdjYXB0Y2hhJyk7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHJpdmF0ZSBhc3luYyBnZXRDYXB0Y2hhUmVzcG9uc2UodXJsOiBzdHJpbmcsIHNlY3JldDogc3RyaW5nLCByZXNwb25zZTogc3RyaW5nKTogUHJvbWlzZTxDYXB0Y2hhUmVzcG9uc2U+IHtcblx0XHRjb25zdCBwYXJhbXMgPSBuZXcgVVJMU2VhcmNoUGFyYW1zKHtcblx0XHRcdHNlY3JldCxcblx0XHRcdHJlc3BvbnNlLFxuXHRcdH0pO1xuXG5cdFx0Y29uc3QgcmVzID0gYXdhaXQgdGhpcy5odHRwUmVxdWVzdFNlcnZpY2Uuc2VuZCh1cmwsIHtcblx0XHRcdG1ldGhvZDogJ1BPU1QnLFxuXHRcdFx0Ym9keTogcGFyYW1zLnRvU3RyaW5nKCksXG5cdFx0XHRoZWFkZXJzOiB7XG5cdFx0XHRcdCdDb250ZW50LVR5cGUnOiAnYXBwbGljYXRpb24veC13d3ctZm9ybS11cmxlbmNvZGVkJyxcblx0XHRcdH0sXG5cdFx0fSwgeyB0aHJvd0Vycm9yV2hlblJlc3BvbnNlTm90T2s6IGZhbHNlIH0pO1xuXG5cdFx0aWYgKCFyZXMub2spIHtcblx0XHRcdHRocm93IG5ldyBFcnJvcihgJHtyZXMuc3RhdHVzfWApO1xuXHRcdH1cblxuXHRcdHJldHVybiBhd2FpdCByZXMuanNvbigpIGFzIENhcHRjaGFSZXNwb25zZTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgdmVyaWZ5UmVjYXB0Y2hhKHNlY3JldDogc3RyaW5nLCByZXNwb25zZTogc3RyaW5nIHwgbnVsbCB8IHVuZGVmaW5lZCk6IFByb21pc2U8dm9pZD4ge1xuXHRcdGlmIChyZXNwb25zZSA9PSBudWxsKSB7XG5cdFx0XHR0aHJvdyBuZXcgQ2FwdGNoYUVycm9yKGNhcHRjaGFFcnJvckNvZGVzLm5vUmVzcG9uc2VQcm92aWRlZCwgJ3JlY2FwdGNoYS1mYWlsZWQ6IG5vIHJlc3BvbnNlIHByb3ZpZGVkJyk7XG5cdFx0fVxuXG5cdFx0Y29uc3QgcmVzdWx0ID0gYXdhaXQgdGhpcy5nZXRDYXB0Y2hhUmVzcG9uc2UoJ2h0dHBzOi8vd3d3LnJlY2FwdGNoYS5uZXQvcmVjYXB0Y2hhL2FwaS9zaXRldmVyaWZ5Jywgc2VjcmV0LCByZXNwb25zZSkuY2F0Y2goZXJyID0+IHtcblx0XHRcdHRocm93IG5ldyBDYXB0Y2hhRXJyb3IoY2FwdGNoYUVycm9yQ29kZXMucmVxdWVzdEZhaWxlZCwgYHJlY2FwdGNoYS1yZXF1ZXN0LWZhaWxlZDogJHtlcnJ9YCk7XG5cdFx0fSk7XG5cblx0XHRpZiAocmVzdWx0LnN1Y2Nlc3MgIT09IHRydWUpIHtcblx0XHRcdGNvbnN0IGVycm9yQ29kZXMgPSByZXN1bHRbJ2Vycm9yLWNvZGVzJ10gPyByZXN1bHRbJ2Vycm9yLWNvZGVzJ10uam9pbignLCAnKSA6ICcnO1xuXHRcdFx0dGhyb3cgbmV3IENhcHRjaGFFcnJvcihjYXB0Y2hhRXJyb3JDb2Rlcy52ZXJpZmljYXRpb25GYWlsZWQsIGByZWNhcHRjaGEtZmFpbGVkOiAke2Vycm9yQ29kZXN9YCk7XG5cdFx0fVxuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyB2ZXJpZnlIY2FwdGNoYShzZWNyZXQ6IHN0cmluZywgcmVzcG9uc2U6IHN0cmluZyB8IG51bGwgfCB1bmRlZmluZWQpOiBQcm9taXNlPHZvaWQ+IHtcblx0XHRpZiAocmVzcG9uc2UgPT0gbnVsbCkge1xuXHRcdFx0dGhyb3cgbmV3IENhcHRjaGFFcnJvcihjYXB0Y2hhRXJyb3JDb2Rlcy5ub1Jlc3BvbnNlUHJvdmlkZWQsICdoY2FwdGNoYS1mYWlsZWQ6IG5vIHJlc3BvbnNlIHByb3ZpZGVkJyk7XG5cdFx0fVxuXG5cdFx0Y29uc3QgcmVzdWx0ID0gYXdhaXQgdGhpcy5nZXRDYXB0Y2hhUmVzcG9uc2UoJ2h0dHBzOi8vaGNhcHRjaGEuY29tL3NpdGV2ZXJpZnknLCBzZWNyZXQsIHJlc3BvbnNlKS5jYXRjaChlcnIgPT4ge1xuXHRcdFx0dGhyb3cgbmV3IENhcHRjaGFFcnJvcihjYXB0Y2hhRXJyb3JDb2Rlcy5yZXF1ZXN0RmFpbGVkLCBgaGNhcHRjaGEtcmVxdWVzdC1mYWlsZWQ6ICR7ZXJyfWApO1xuXHRcdH0pO1xuXG5cdFx0aWYgKHJlc3VsdC5zdWNjZXNzICE9PSB0cnVlKSB7XG5cdFx0XHRjb25zdCBlcnJvckNvZGVzID0gcmVzdWx0WydlcnJvci1jb2RlcyddID8gcmVzdWx0WydlcnJvci1jb2RlcyddLmpvaW4oJywgJykgOiAnJztcblx0XHRcdHRocm93IG5ldyBDYXB0Y2hhRXJyb3IoY2FwdGNoYUVycm9yQ29kZXMudmVyaWZpY2F0aW9uRmFpbGVkLCBgaGNhcHRjaGEtZmFpbGVkOiAke2Vycm9yQ29kZXN9YCk7XG5cdFx0fVxuXHR9XG5cblx0Ly8gaHR0cHM6Ly9jb2RlYmVyZy5vcmcvR3VzdGVkL21DYXB0Y2hhL3NyYy9icmFuY2gvbWFpbi9tY2FwdGNoYS5nb1xuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIHZlcmlmeU1jYXB0Y2hhKHNlY3JldDogc3RyaW5nLCBzaXRlS2V5OiBzdHJpbmcsIGluc3RhbmNlSG9zdDogc3RyaW5nLCByZXNwb25zZTogc3RyaW5nIHwgbnVsbCB8IHVuZGVmaW5lZCk6IFByb21pc2U8dm9pZD4ge1xuXHRcdGlmIChyZXNwb25zZSA9PSBudWxsKSB7XG5cdFx0XHR0aHJvdyBuZXcgQ2FwdGNoYUVycm9yKGNhcHRjaGFFcnJvckNvZGVzLm5vUmVzcG9uc2VQcm92aWRlZCwgJ21jYXB0Y2hhLWZhaWxlZDogbm8gcmVzcG9uc2UgcHJvdmlkZWQnKTtcblx0XHR9XG5cblx0XHRjb25zdCBlbmRwb2ludFVybCA9IG5ldyBVUkwoJy9hcGkvdjEvcG93L3NpdGV2ZXJpZnknLCBpbnN0YW5jZUhvc3QpO1xuXHRcdGNvbnN0IHJlc3VsdCA9IGF3YWl0IHRoaXMuaHR0cFJlcXVlc3RTZXJ2aWNlLnNlbmQoZW5kcG9pbnRVcmwudG9TdHJpbmcoKSwge1xuXHRcdFx0bWV0aG9kOiAnUE9TVCcsXG5cdFx0XHRib2R5OiBKU09OLnN0cmluZ2lmeSh7XG5cdFx0XHRcdGtleTogc2l0ZUtleSxcblx0XHRcdFx0c2VjcmV0OiBzZWNyZXQsXG5cdFx0XHRcdHRva2VuOiByZXNwb25zZSxcblx0XHRcdH0pLFxuXHRcdFx0aGVhZGVyczoge1xuXHRcdFx0XHQnQ29udGVudC1UeXBlJzogJ2FwcGxpY2F0aW9uL2pzb24nLFxuXHRcdFx0fSxcblx0XHR9LCB7IHRocm93RXJyb3JXaGVuUmVzcG9uc2VOb3RPazogZmFsc2UgfSk7XG5cblx0XHRpZiAocmVzdWx0LnN0YXR1cyAhPT0gMjAwKSB7XG5cdFx0XHR0aHJvdyBuZXcgQ2FwdGNoYUVycm9yKGNhcHRjaGFFcnJvckNvZGVzLnJlcXVlc3RGYWlsZWQsICdtY2FwdGNoYS1mYWlsZWQ6IG1jYXB0Y2hhIGRpZG5cXCd0IHJldHVybiAyMDAgT0snKTtcblx0XHR9XG5cblx0XHRjb25zdCByZXNwID0gKGF3YWl0IHJlc3VsdC5qc29uKCkpIGFzIHsgdmFsaWQ6IGJvb2xlYW4gfTtcblxuXHRcdGlmICghcmVzcC52YWxpZCkge1xuXHRcdFx0dGhyb3cgbmV3IENhcHRjaGFFcnJvcihjYXB0Y2hhRXJyb3JDb2Rlcy52ZXJpZmljYXRpb25GYWlsZWQsICdtY2FwdGNoYS1yZXF1ZXN0LWZhaWxlZCcpO1xuXHRcdH1cblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgdmVyaWZ5VHVybnN0aWxlKHNlY3JldDogc3RyaW5nLCByZXNwb25zZTogc3RyaW5nIHwgbnVsbCB8IHVuZGVmaW5lZCk6IFByb21pc2U8dm9pZD4ge1xuXHRcdGlmIChyZXNwb25zZSA9PSBudWxsKSB7XG5cdFx0XHR0aHJvdyBuZXcgQ2FwdGNoYUVycm9yKGNhcHRjaGFFcnJvckNvZGVzLm5vUmVzcG9uc2VQcm92aWRlZCwgJ3R1cm5zdGlsZS1mYWlsZWQ6IG5vIHJlc3BvbnNlIHByb3ZpZGVkJyk7XG5cdFx0fVxuXG5cdFx0Y29uc3QgcmVzdWx0ID0gYXdhaXQgdGhpcy5nZXRDYXB0Y2hhUmVzcG9uc2UoJ2h0dHBzOi8vY2hhbGxlbmdlcy5jbG91ZGZsYXJlLmNvbS90dXJuc3RpbGUvdjAvc2l0ZXZlcmlmeScsIHNlY3JldCwgcmVzcG9uc2UpLmNhdGNoKGVyciA9PiB7XG5cdFx0XHR0aHJvdyBuZXcgQ2FwdGNoYUVycm9yKGNhcHRjaGFFcnJvckNvZGVzLnJlcXVlc3RGYWlsZWQsIGB0dXJuc3RpbGUtcmVxdWVzdC1mYWlsZWQ6ICR7ZXJyfWApO1xuXHRcdH0pO1xuXG5cdFx0aWYgKHJlc3VsdC5zdWNjZXNzICE9PSB0cnVlKSB7XG5cdFx0XHRjb25zdCBlcnJvckNvZGVzID0gcmVzdWx0WydlcnJvci1jb2RlcyddID8gcmVzdWx0WydlcnJvci1jb2RlcyddLmpvaW4oJywgJykgOiAnJztcblx0XHRcdHRocm93IG5ldyBDYXB0Y2hhRXJyb3IoY2FwdGNoYUVycm9yQ29kZXMudmVyaWZpY2F0aW9uRmFpbGVkLCBgdHVybnN0aWxlLWZhaWxlZDogJHtlcnJvckNvZGVzfWApO1xuXHRcdH1cblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgdmVyaWZ5VGVzdGNhcHRjaGEocmVzcG9uc2U6IHN0cmluZyB8IG51bGwgfCB1bmRlZmluZWQpOiBQcm9taXNlPHZvaWQ+IHtcblx0XHRpZiAocmVzcG9uc2UgPT0gbnVsbCkge1xuXHRcdFx0dGhyb3cgbmV3IENhcHRjaGFFcnJvcihjYXB0Y2hhRXJyb3JDb2Rlcy5ub1Jlc3BvbnNlUHJvdmlkZWQsICd0ZXN0Y2FwdGNoYS1mYWlsZWQ6IG5vIHJlc3BvbnNlIHByb3ZpZGVkJyk7XG5cdFx0fVxuXG5cdFx0Y29uc3Qgc3VjY2VzcyA9IHJlc3BvbnNlID09PSAndGVzdGNhcHRjaGEtcGFzc2VkJztcblxuXHRcdGlmICghc3VjY2Vzcykge1xuXHRcdFx0dGhyb3cgbmV3IENhcHRjaGFFcnJvcihjYXB0Y2hhRXJyb3JDb2Rlcy52ZXJpZmljYXRpb25GYWlsZWQsICd0ZXN0Y2FwdGNoYS1mYWlsZWQnKTtcblx0XHR9XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIGdldCgpOiBQcm9taXNlPENhcHRjaGFTZXR0aW5nPiB7XG5cdFx0Y29uc3QgbWV0YSA9IGF3YWl0IHRoaXMubWV0YVNlcnZpY2UuZmV0Y2godHJ1ZSk7XG5cblx0XHRsZXQgcHJvdmlkZXI6IENhcHRjaGFQcm92aWRlcjtcblx0XHRzd2l0Y2ggKHRydWUpIHtcblx0XHRcdGNhc2UgbWV0YS5lbmFibGVIY2FwdGNoYToge1xuXHRcdFx0XHRwcm92aWRlciA9ICdoY2FwdGNoYSc7XG5cdFx0XHRcdGJyZWFrO1xuXHRcdFx0fVxuXHRcdFx0Y2FzZSBtZXRhLmVuYWJsZU1jYXB0Y2hhOiB7XG5cdFx0XHRcdHByb3ZpZGVyID0gJ21jYXB0Y2hhJztcblx0XHRcdFx0YnJlYWs7XG5cdFx0XHR9XG5cdFx0XHRjYXNlIG1ldGEuZW5hYmxlUmVjYXB0Y2hhOiB7XG5cdFx0XHRcdHByb3ZpZGVyID0gJ3JlY2FwdGNoYSc7XG5cdFx0XHRcdGJyZWFrO1xuXHRcdFx0fVxuXHRcdFx0Y2FzZSBtZXRhLmVuYWJsZVR1cm5zdGlsZToge1xuXHRcdFx0XHRwcm92aWRlciA9ICd0dXJuc3RpbGUnO1xuXHRcdFx0XHRicmVhaztcblx0XHRcdH1cblx0XHRcdGNhc2UgbWV0YS5lbmFibGVUZXN0Y2FwdGNoYToge1xuXHRcdFx0XHRwcm92aWRlciA9ICd0ZXN0Y2FwdGNoYSc7XG5cdFx0XHRcdGJyZWFrO1xuXHRcdFx0fVxuXHRcdFx0ZGVmYXVsdDoge1xuXHRcdFx0XHRwcm92aWRlciA9ICdub25lJztcblx0XHRcdFx0YnJlYWs7XG5cdFx0XHR9XG5cdFx0fVxuXG5cdFx0cmV0dXJuIHtcblx0XHRcdHByb3ZpZGVyOiBwcm92aWRlcixcblx0XHRcdGhjYXB0Y2hhOiB7XG5cdFx0XHRcdHNpdGVLZXk6IG1ldGEuaGNhcHRjaGFTaXRlS2V5LFxuXHRcdFx0XHRzZWNyZXRLZXk6IG1ldGEuaGNhcHRjaGFTZWNyZXRLZXksXG5cdFx0XHR9LFxuXHRcdFx0bWNhcHRjaGE6IHtcblx0XHRcdFx0c2l0ZUtleTogbWV0YS5tY2FwdGNoYVNpdGVrZXksXG5cdFx0XHRcdHNlY3JldEtleTogbWV0YS5tY2FwdGNoYVNlY3JldEtleSxcblx0XHRcdFx0aW5zdGFuY2VVcmw6IG1ldGEubWNhcHRjaGFJbnN0YW5jZVVybCxcblx0XHRcdH0sXG5cdFx0XHRyZWNhcHRjaGE6IHtcblx0XHRcdFx0c2l0ZUtleTogbWV0YS5yZWNhcHRjaGFTaXRlS2V5LFxuXHRcdFx0XHRzZWNyZXRLZXk6IG1ldGEucmVjYXB0Y2hhU2VjcmV0S2V5LFxuXHRcdFx0fSxcblx0XHRcdHR1cm5zdGlsZToge1xuXHRcdFx0XHRzaXRlS2V5OiBtZXRhLnR1cm5zdGlsZVNpdGVLZXksXG5cdFx0XHRcdHNlY3JldEtleTogbWV0YS50dXJuc3RpbGVTZWNyZXRLZXksXG5cdFx0XHR9LFxuXHRcdH07XG5cdH1cblxuXHQvKipcblx0ICogY2FwdGNoYeOBruioreWumuOCkuabtOaWsOOBl+OBvuOBmS4g44Gd44Gu6Zqb44CB44OV44Ot44Oz44OI44Ko44Oz44OJ5YG044Gn5Y+X44GR5Y+W44Gj44GfY2FwdGNoYeOBi+OCieOBruaIu+OCiuWApOOCkuaknOiovOOBl+OAgXBhc3PjgZfjgZ/loLTlkIjjga7jgb/oqK3lrprjgpLmm7TmlrDjgZfjgb7jgZkuXG5cdCAqIOWun+mam+OBruaknOiovOWHpueQhuOBr+OCteODvOODk+OCueWGheOBp+Wumue+qeOBleOCjOOBpuOBhOOCi+WQhGNhcHRjaGHjg5fjg63jg5DjgqTjg4Djga7mpJzoqLzplqLmlbDjgavlp5TorbLjgZfjgb7jgZkuXG5cdCAqXG5cdCAqIEBwYXJhbSBwcm92aWRlciDmpJzoqLzjgZnjgotjYXB0Y2hh44Gu44OX44Ot44OQ44Kk44OAXG5cdCAqIEBwYXJhbSBwYXJhbXNcblx0ICogQHBhcmFtIHBhcmFtcy5zaXRla2V5IGhjYXB0Y2hhLCByZWNhcHRjaGEsIHR1cm5zdGlsZSwgbWNhcHRjaGHjga7loLTlkIjjgavmjIflrprjgZnjgotzaXRla2V5LiDjgZ3jgozku6XlpJbjga7jg5fjg63jg5DjgqTjg4Djgafjga/nhKHoppbjgZXjgozjgb7jgZlcblx0ICogQHBhcmFtIHBhcmFtcy5zZWNyZXQgaGNhcHRjaGEsIHJlY2FwdGNoYSwgdHVybnN0aWxlLCBtY2FwdGNoYeOBruWgtOWQiOOBq+aMh+WumuOBmeOCi3NlY3JldC4g44Gd44KM5Lul5aSW44Gu44OX44Ot44OQ44Kk44OA44Gn44Gv54Sh6KaW44GV44KM44G+44GZXG5cdCAqIEBwYXJhbSBwYXJhbXMuaW5zdGFuY2VVcmwgbWNhcHRjaGHjga7loLTlkIjjgavmjIflrprjgZnjgovjgqTjg7Pjgrnjgr/jg7Pjgrnjga5VUkwuIOOBneOCjOS7peWkluOBruODl+ODreODkOOCpOODgOOBp+OBr+eEoeimluOBleOCjOOBvuOBmVxuXHQgKiBAcGFyYW0gcGFyYW1zLmNhcHRjaGFSZXN1bHQg44OV44Ot44Oz44OI44Ko44Oz44OJ5YG044Gn5Y+X44GR5Y+W44Gj44GfY2FwdGNoYeODl+ODreODkOOCpOODgOOBi+OCieOBruaIu+OCiuWApC4g44GT44Gu5YCk44KS5L2/44Gj44Gm44K144O844OQ44K144Kk44OJ44Gn44Gu5qSc6Ki844KS6KGM44GE44G+44GZXG5cdCAqIEBzZWUgdmVyaWZ5SGNhcHRjaGFcblx0ICogQHNlZSB2ZXJpZnlNY2FwdGNoYVxuXHQgKiBAc2VlIHZlcmlmeVJlY2FwdGNoYVxuXHQgKiBAc2VlIHZlcmlmeVR1cm5zdGlsZVxuXHQgKiBAc2VlIHZlcmlmeVRlc3RjYXB0Y2hhXG5cdCAqL1xuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIHNhdmUoXG5cdFx0cHJvdmlkZXI6IENhcHRjaGFQcm92aWRlcixcblx0XHRwYXJhbXM/OiB7XG5cdFx0XHRzaXRla2V5Pzogc3RyaW5nIHwgbnVsbDtcblx0XHRcdHNlY3JldD86IHN0cmluZyB8IG51bGw7XG5cdFx0XHRpbnN0YW5jZVVybD86IHN0cmluZyB8IG51bGw7XG5cdFx0XHRjYXB0Y2hhUmVzdWx0Pzogc3RyaW5nIHwgbnVsbDtcblx0XHR9LFxuXHQpOiBQcm9taXNlPENhcHRjaGFTYXZlUmVzdWx0PiB7XG5cdFx0aWYgKCFzdXBwb3J0ZWRDYXB0Y2hhUHJvdmlkZXJzLmluY2x1ZGVzKHByb3ZpZGVyKSkge1xuXHRcdFx0cmV0dXJuIHtcblx0XHRcdFx0c3VjY2VzczogZmFsc2UsXG5cdFx0XHRcdGVycm9yOiBuZXcgQ2FwdGNoYUVycm9yKGNhcHRjaGFFcnJvckNvZGVzLmludmFsaWRQcm92aWRlciwgYEludmFsaWQgY2FwdGNoYSBwcm92aWRlcjogJHtwcm92aWRlcn1gKSxcblx0XHRcdH07XG5cdFx0fVxuXG5cdFx0Y29uc3Qgb3BlcmF0aW9uID0ge1xuXHRcdFx0bm9uZTogYXN5bmMgKCkgPT4ge1xuXHRcdFx0XHRhd2FpdCB0aGlzLnVwZGF0ZU1ldGEocHJvdmlkZXIsIHBhcmFtcyk7XG5cdFx0XHR9LFxuXHRcdFx0aGNhcHRjaGE6IGFzeW5jICgpID0+IHtcblx0XHRcdFx0aWYgKCFwYXJhbXM/LnNlY3JldCB8fCAhcGFyYW1zLmNhcHRjaGFSZXN1bHQpIHtcblx0XHRcdFx0XHR0aHJvdyBuZXcgQ2FwdGNoYUVycm9yKGNhcHRjaGFFcnJvckNvZGVzLmludmFsaWRQYXJhbWV0ZXJzLCAnaGNhcHRjaGEtZmFpbGVkOiBzZWNyZXQgYW5kIGNhcHR1cmVSZXN1bHQgYXJlIHJlcXVpcmVkJyk7XG5cdFx0XHRcdH1cblxuXHRcdFx0XHRhd2FpdCB0aGlzLnZlcmlmeUhjYXB0Y2hhKHBhcmFtcy5zZWNyZXQsIHBhcmFtcy5jYXB0Y2hhUmVzdWx0KTtcblx0XHRcdFx0YXdhaXQgdGhpcy51cGRhdGVNZXRhKHByb3ZpZGVyLCBwYXJhbXMpO1xuXHRcdFx0fSxcblx0XHRcdG1jYXB0Y2hhOiBhc3luYyAoKSA9PiB7XG5cdFx0XHRcdGlmICghcGFyYW1zPy5zZWNyZXQgfHwgIXBhcmFtcy5zaXRla2V5IHx8ICFwYXJhbXMuaW5zdGFuY2VVcmwgfHwgIXBhcmFtcy5jYXB0Y2hhUmVzdWx0KSB7XG5cdFx0XHRcdFx0dGhyb3cgbmV3IENhcHRjaGFFcnJvcihjYXB0Y2hhRXJyb3JDb2Rlcy5pbnZhbGlkUGFyYW1ldGVycywgJ21jYXB0Y2hhLWZhaWxlZDogc2VjcmV0LCBzaXRla2V5LCBpbnN0YW5jZVVybCBhbmQgY2FwdHVyZVJlc3VsdCBhcmUgcmVxdWlyZWQnKTtcblx0XHRcdFx0fVxuXG5cdFx0XHRcdGF3YWl0IHRoaXMudmVyaWZ5TWNhcHRjaGEocGFyYW1zLnNlY3JldCwgcGFyYW1zLnNpdGVrZXksIHBhcmFtcy5pbnN0YW5jZVVybCwgcGFyYW1zLmNhcHRjaGFSZXN1bHQpO1xuXHRcdFx0XHRhd2FpdCB0aGlzLnVwZGF0ZU1ldGEocHJvdmlkZXIsIHBhcmFtcyk7XG5cdFx0XHR9LFxuXHRcdFx0cmVjYXB0Y2hhOiBhc3luYyAoKSA9PiB7XG5cdFx0XHRcdGlmICghcGFyYW1zPy5zZWNyZXQgfHwgIXBhcmFtcy5jYXB0Y2hhUmVzdWx0KSB7XG5cdFx0XHRcdFx0dGhyb3cgbmV3IENhcHRjaGFFcnJvcihjYXB0Y2hhRXJyb3JDb2Rlcy5pbnZhbGlkUGFyYW1ldGVycywgJ3JlY2FwdGNoYS1mYWlsZWQ6IHNlY3JldCBhbmQgY2FwdHVyZVJlc3VsdCBhcmUgcmVxdWlyZWQnKTtcblx0XHRcdFx0fVxuXG5cdFx0XHRcdGF3YWl0IHRoaXMudmVyaWZ5UmVjYXB0Y2hhKHBhcmFtcy5zZWNyZXQsIHBhcmFtcy5jYXB0Y2hhUmVzdWx0KTtcblx0XHRcdFx0YXdhaXQgdGhpcy51cGRhdGVNZXRhKHByb3ZpZGVyLCBwYXJhbXMpO1xuXHRcdFx0fSxcblx0XHRcdHR1cm5zdGlsZTogYXN5bmMgKCkgPT4ge1xuXHRcdFx0XHRpZiAoIXBhcmFtcz8uc2VjcmV0IHx8ICFwYXJhbXMuY2FwdGNoYVJlc3VsdCkge1xuXHRcdFx0XHRcdHRocm93IG5ldyBDYXB0Y2hhRXJyb3IoY2FwdGNoYUVycm9yQ29kZXMuaW52YWxpZFBhcmFtZXRlcnMsICd0dXJuc3RpbGUtZmFpbGVkOiBzZWNyZXQgYW5kIGNhcHR1cmVSZXN1bHQgYXJlIHJlcXVpcmVkJyk7XG5cdFx0XHRcdH1cblxuXHRcdFx0XHRhd2FpdCB0aGlzLnZlcmlmeVR1cm5zdGlsZShwYXJhbXMuc2VjcmV0LCBwYXJhbXMuY2FwdGNoYVJlc3VsdCk7XG5cdFx0XHRcdGF3YWl0IHRoaXMudXBkYXRlTWV0YShwcm92aWRlciwgcGFyYW1zKTtcblx0XHRcdH0sXG5cdFx0XHR0ZXN0Y2FwdGNoYTogYXN5bmMgKCkgPT4ge1xuXHRcdFx0XHRpZiAoIXBhcmFtcz8uY2FwdGNoYVJlc3VsdCkge1xuXHRcdFx0XHRcdHRocm93IG5ldyBDYXB0Y2hhRXJyb3IoY2FwdGNoYUVycm9yQ29kZXMuaW52YWxpZFBhcmFtZXRlcnMsICd0dXJuc3RpbGUtZmFpbGVkOiBjYXB0dXJlUmVzdWx0IGFyZSByZXF1aXJlZCcpO1xuXHRcdFx0XHR9XG5cblx0XHRcdFx0YXdhaXQgdGhpcy52ZXJpZnlUZXN0Y2FwdGNoYShwYXJhbXMuY2FwdGNoYVJlc3VsdCk7XG5cdFx0XHRcdGF3YWl0IHRoaXMudXBkYXRlTWV0YShwcm92aWRlciwgcGFyYW1zKTtcblx0XHRcdH0sXG5cdFx0fVtwcm92aWRlcl07XG5cblx0XHRyZXR1cm4gb3BlcmF0aW9uKClcblx0XHRcdC50aGVuKCgpID0+ICh7IHN1Y2Nlc3M6IHRydWUgfSkgYXMgQ2FwdGNoYVNhdmVTdWNjZXNzKVxuXHRcdFx0LmNhdGNoKGVyciA9PiB7XG5cdFx0XHRcdHRoaXMubG9nZ2VyLmluZm8oZXJyKTtcblx0XHRcdFx0Y29uc3QgZXJyb3IgPSBlcnIgaW5zdGFuY2VvZiBDYXB0Y2hhRXJyb3Jcblx0XHRcdFx0XHQ/IGVyclxuXHRcdFx0XHRcdDogbmV3IENhcHRjaGFFcnJvcihjYXB0Y2hhRXJyb3JDb2Rlcy51bmtub3duLCBgdW5rbm93biBlcnJvcjogJHtlcnJ9YCk7XG5cdFx0XHRcdHJldHVybiB7XG5cdFx0XHRcdFx0c3VjY2VzczogZmFsc2UsXG5cdFx0XHRcdFx0ZXJyb3IsXG5cdFx0XHRcdH07XG5cdFx0XHR9KTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwcml2YXRlIGFzeW5jIHVwZGF0ZU1ldGEoXG5cdFx0cHJvdmlkZXI6IENhcHRjaGFQcm92aWRlcixcblx0XHRwYXJhbXM/OiB7XG5cdFx0XHRzaXRla2V5Pzogc3RyaW5nIHwgbnVsbDtcblx0XHRcdHNlY3JldD86IHN0cmluZyB8IG51bGw7XG5cdFx0XHRpbnN0YW5jZVVybD86IHN0cmluZyB8IG51bGw7XG5cdFx0fSxcblx0KSB7XG5cdFx0Y29uc3QgbWV0YVBhcnRpYWw6IFBhcnRpYWw8XG5cdFx0XHRQaWNrPFxuXHRcdFx0XHRNaU1ldGEsXG5cdFx0XHRcdCgnZW5hYmxlSGNhcHRjaGEnIHwgJ2hjYXB0Y2hhU2l0ZUtleScgfCAnaGNhcHRjaGFTZWNyZXRLZXknKSB8XG5cdFx0XHRcdCgnZW5hYmxlTWNhcHRjaGEnIHwgJ21jYXB0Y2hhU2l0ZWtleScgfCAnbWNhcHRjaGFTZWNyZXRLZXknIHwgJ21jYXB0Y2hhSW5zdGFuY2VVcmwnKSB8XG5cdFx0XHRcdCgnZW5hYmxlUmVjYXB0Y2hhJyB8ICdyZWNhcHRjaGFTaXRlS2V5JyB8ICdyZWNhcHRjaGFTZWNyZXRLZXknKSB8XG5cdFx0XHRcdCgnZW5hYmxlVHVybnN0aWxlJyB8ICd0dXJuc3RpbGVTaXRlS2V5JyB8ICd0dXJuc3RpbGVTZWNyZXRLZXknKSB8XG5cdFx0XHRcdCgnZW5hYmxlVGVzdGNhcHRjaGEnKVxuXHRcdFx0PlxuXHRcdD4gPSB7XG5cdFx0XHRlbmFibGVIY2FwdGNoYTogcHJvdmlkZXIgPT09ICdoY2FwdGNoYScsXG5cdFx0XHRlbmFibGVNY2FwdGNoYTogcHJvdmlkZXIgPT09ICdtY2FwdGNoYScsXG5cdFx0XHRlbmFibGVSZWNhcHRjaGE6IHByb3ZpZGVyID09PSAncmVjYXB0Y2hhJyxcblx0XHRcdGVuYWJsZVR1cm5zdGlsZTogcHJvdmlkZXIgPT09ICd0dXJuc3RpbGUnLFxuXHRcdFx0ZW5hYmxlVGVzdGNhcHRjaGE6IHByb3ZpZGVyID09PSAndGVzdGNhcHRjaGEnLFxuXHRcdH07XG5cblx0XHRjb25zdCB1cGRhdGVJZk5vdFVuZGVmaW5lZCA9IDxLIGV4dGVuZHMga2V5b2YgdHlwZW9mIG1ldGFQYXJ0aWFsPihrZXk6IEssIHZhbHVlOiB0eXBlb2YgbWV0YVBhcnRpYWxbS10pID0+IHtcblx0XHRcdGlmICh2YWx1ZSAhPT0gdW5kZWZpbmVkKSB7XG5cdFx0XHRcdG1ldGFQYXJ0aWFsW2tleV0gPSB2YWx1ZTtcblx0XHRcdH1cblx0XHR9O1xuXHRcdHN3aXRjaCAocHJvdmlkZXIpIHtcblx0XHRcdGNhc2UgJ2hjYXB0Y2hhJzoge1xuXHRcdFx0XHR1cGRhdGVJZk5vdFVuZGVmaW5lZCgnaGNhcHRjaGFTaXRlS2V5JywgcGFyYW1zPy5zaXRla2V5KTtcblx0XHRcdFx0dXBkYXRlSWZOb3RVbmRlZmluZWQoJ2hjYXB0Y2hhU2VjcmV0S2V5JywgcGFyYW1zPy5zZWNyZXQpO1xuXHRcdFx0XHRicmVhaztcblx0XHRcdH1cblx0XHRcdGNhc2UgJ21jYXB0Y2hhJzoge1xuXHRcdFx0XHR1cGRhdGVJZk5vdFVuZGVmaW5lZCgnbWNhcHRjaGFTaXRla2V5JywgcGFyYW1zPy5zaXRla2V5KTtcblx0XHRcdFx0dXBkYXRlSWZOb3RVbmRlZmluZWQoJ21jYXB0Y2hhU2VjcmV0S2V5JywgcGFyYW1zPy5zZWNyZXQpO1xuXHRcdFx0XHR1cGRhdGVJZk5vdFVuZGVmaW5lZCgnbWNhcHRjaGFJbnN0YW5jZVVybCcsIHBhcmFtcz8uaW5zdGFuY2VVcmwpO1xuXHRcdFx0XHRicmVhaztcblx0XHRcdH1cblx0XHRcdGNhc2UgJ3JlY2FwdGNoYSc6IHtcblx0XHRcdFx0dXBkYXRlSWZOb3RVbmRlZmluZWQoJ3JlY2FwdGNoYVNpdGVLZXknLCBwYXJhbXM/LnNpdGVrZXkpO1xuXHRcdFx0XHR1cGRhdGVJZk5vdFVuZGVmaW5lZCgncmVjYXB0Y2hhU2VjcmV0S2V5JywgcGFyYW1zPy5zZWNyZXQpO1xuXHRcdFx0XHRicmVhaztcblx0XHRcdH1cblx0XHRcdGNhc2UgJ3R1cm5zdGlsZSc6IHtcblx0XHRcdFx0dXBkYXRlSWZOb3RVbmRlZmluZWQoJ3R1cm5zdGlsZVNpdGVLZXknLCBwYXJhbXM/LnNpdGVrZXkpO1xuXHRcdFx0XHR1cGRhdGVJZk5vdFVuZGVmaW5lZCgndHVybnN0aWxlU2VjcmV0S2V5JywgcGFyYW1zPy5zZWNyZXQpO1xuXHRcdFx0XHRicmVhaztcblx0XHRcdH1cblx0XHR9XG5cblx0XHRhd2FpdCB0aGlzLm1ldGFTZXJ2aWNlLnVwZGF0ZShtZXRhUGFydGlhbCk7XG5cdH1cbn1cblxuIl0sIm5hbWVzIjpbIkluamVjdGFibGUiLCJIdHRwUmVxdWVzdFNlcnZpY2UiLCJiaW5kVGhpcyIsIk1ldGFTZXJ2aWNlIiwiTG9nZ2VyU2VydmljZSIsInN1cHBvcnRlZENhcHRjaGFQcm92aWRlcnMiLCJjYXB0Y2hhRXJyb3JDb2RlcyIsImludmFsaWRQcm92aWRlciIsIlN5bWJvbCIsImludmFsaWRQYXJhbWV0ZXJzIiwibm9SZXNwb25zZVByb3ZpZGVkIiwicmVxdWVzdEZhaWxlZCIsInZlcmlmaWNhdGlvbkZhaWxlZCIsInVua25vd24iLCJDYXB0Y2hhRXJyb3IiLCJFcnJvciIsImNvZGUiLCJjYXVzZSIsIm1lc3NhZ2UiLCJuYW1lIiwiQ2FwdGNoYVNlcnZpY2UiLCJsb2dnZXIiLCJodHRwUmVxdWVzdFNlcnZpY2UiLCJtZXRhU2VydmljZSIsImxvZ2dlclNlcnZpY2UiLCJnZXRMb2dnZXIiLCJnZXRDYXB0Y2hhUmVzcG9uc2UiLCJ1cmwiLCJzZWNyZXQiLCJyZXNwb25zZSIsInBhcmFtcyIsIlVSTFNlYXJjaFBhcmFtcyIsInJlcyIsInNlbmQiLCJtZXRob2QiLCJib2R5IiwidG9TdHJpbmciLCJoZWFkZXJzIiwidGhyb3dFcnJvcldoZW5SZXNwb25zZU5vdE9rIiwib2siLCJzdGF0dXMiLCJqc29uIiwidmVyaWZ5UmVjYXB0Y2hhIiwicmVzdWx0IiwiY2F0Y2giLCJlcnIiLCJzdWNjZXNzIiwiZXJyb3JDb2RlcyIsImpvaW4iLCJ2ZXJpZnlIY2FwdGNoYSIsInZlcmlmeU1jYXB0Y2hhIiwic2l0ZUtleSIsImluc3RhbmNlSG9zdCIsImVuZHBvaW50VXJsIiwiVVJMIiwiSlNPTiIsInN0cmluZ2lmeSIsImtleSIsInRva2VuIiwicmVzcCIsInZhbGlkIiwidmVyaWZ5VHVybnN0aWxlIiwidmVyaWZ5VGVzdGNhcHRjaGEiLCJnZXQiLCJtZXRhIiwiZmV0Y2giLCJwcm92aWRlciIsImVuYWJsZUhjYXB0Y2hhIiwiZW5hYmxlTWNhcHRjaGEiLCJlbmFibGVSZWNhcHRjaGEiLCJlbmFibGVUdXJuc3RpbGUiLCJlbmFibGVUZXN0Y2FwdGNoYSIsImhjYXB0Y2hhIiwiaGNhcHRjaGFTaXRlS2V5Iiwic2VjcmV0S2V5IiwiaGNhcHRjaGFTZWNyZXRLZXkiLCJtY2FwdGNoYSIsIm1jYXB0Y2hhU2l0ZWtleSIsIm1jYXB0Y2hhU2VjcmV0S2V5IiwiaW5zdGFuY2VVcmwiLCJtY2FwdGNoYUluc3RhbmNlVXJsIiwicmVjYXB0Y2hhIiwicmVjYXB0Y2hhU2l0ZUtleSIsInJlY2FwdGNoYVNlY3JldEtleSIsInR1cm5zdGlsZSIsInR1cm5zdGlsZVNpdGVLZXkiLCJ0dXJuc3RpbGVTZWNyZXRLZXkiLCJzYXZlIiwiaW5jbHVkZXMiLCJlcnJvciIsIm9wZXJhdGlvbiIsIm5vbmUiLCJ1cGRhdGVNZXRhIiwiY2FwdGNoYVJlc3VsdCIsInNpdGVrZXkiLCJ0ZXN0Y2FwdGNoYSIsInRoZW4iLCJpbmZvIiwibWV0YVBhcnRpYWwiLCJ1cGRhdGVJZk5vdFVuZGVmaW5lZCIsInZhbHVlIiwidW5kZWZpbmVkIiwidXBkYXRlIl0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxVQUFVLFFBQVEsaUJBQWlCO0FBQzVDLFNBQVNDLGtCQUFrQixRQUFRLDBCQUErQjtBQUNsRSxTQUFTQyxRQUFRLFFBQVEsbUJBQWtCO0FBQzNDLFNBQVNDLFdBQVcsUUFBUSxtQkFBd0I7QUFHcEQsU0FBU0MsYUFBYSxRQUFRLHFCQUFxQjtBQUVuRCxPQUFPLE1BQU1DLDRCQUE0QjtJQUFDO0lBQVE7SUFBWTtJQUFZO0lBQWE7SUFBYTtDQUFjLENBQVU7QUFHNUgsT0FBTyxNQUFNQyxvQkFBb0I7SUFDaENDLGlCQUFpQkMsT0FBTztJQUN4QkMsbUJBQW1CRCxPQUFPO0lBQzFCRSxvQkFBb0JGLE9BQU87SUFDM0JHLGVBQWVILE9BQU87SUFDdEJJLG9CQUFvQkosT0FBTztJQUMzQkssU0FBU0wsT0FBTztBQUNqQixFQUFXO0FBd0JYLE9BQU8sTUFBTU0scUJBQXFCQztJQUNqQkMsS0FBdUI7SUFDdkJDLE1BQWdCO0lBRWhDLFlBQVlELElBQXNCLEVBQUVFLE9BQWUsRUFBRUQsS0FBZSxDQUFFO1FBQ3JFLEtBQUssQ0FBQ0M7UUFDTixJQUFJLENBQUNGLElBQUksR0FBR0E7UUFDWixJQUFJLENBQUNDLEtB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