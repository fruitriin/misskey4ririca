/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */ function _ts_decorate(decorators, target, key, desc) {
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
import * as nodemailer from "nodemailer";
import juice from "juice";
import { Inject, Injectable } from "@nestjs/common";
import { validate as validateEmail } from "deep-email-validator";
import { UtilityService } from "./UtilityService.js";
import { DI } from "../di-symbols.js";
import { LoggerService } from "./LoggerService.js";
import { bindThis } from "../decorators.js";
import { HttpRequestService } from "./HttpRequestService.js";
export class EmailService {
    config;
    meta;
    userProfilesRepository;
    loggerService;
    utilityService;
    httpRequestService;
    logger;
    constructor(config, meta, userProfilesRepository, loggerService, utilityService, httpRequestService){
        this.config = config;
        this.meta = meta;
        this.userProfilesRepository = userProfilesRepository;
        this.loggerService = loggerService;
        this.utilityService = utilityService;
        this.httpRequestService = httpRequestService;
        this.logger = this.loggerService.getLogger('email');
    }
    async sendEmail(to, subject, html, text) {
        if (!this.meta.enableEmail) return;
        const iconUrl = `${this.config.url}/static-assets/mi-white.png`;
        const emailSettingUrl = `${this.config.url}/settings/email`;
        const enableAuth = this.meta.smtpUser != null && this.meta.smtpUser !== '';
        const transporter = nodemailer.createTransport({
            host: this.meta.smtpHost,
            port: this.meta.smtpPort,
            secure: this.meta.smtpSecure,
            ignoreTLS: !enableAuth,
            proxy: this.config.proxySmtp,
            auth: enableAuth ? {
                user: this.meta.smtpUser,
                pass: this.meta.smtpPass
            } : undefined
        });
        const htmlContent = `<!doctype html>
<html>
	<head>
		<meta charset="utf-8">
		<title>${subject}</title>
		<style>
			html {
				background: #eee;
			}

			body {
				padding: 16px;
				margin: 0;
				font-family: sans-serif;
				font-size: 14px;
			}

			a {
				text-decoration: none;
				color: #86b300;
			}
			a:hover {
				text-decoration: underline;
			}

			main {
				max-width: 500px;
				margin: 0 auto;
				background: #fff;
				color: #555;
			}
				main > header {
					padding: 32px;
					background: #86b300;
				}
					main > header > img {
						max-width: 128px;
						max-height: 28px;
						vertical-align: bottom;
					}
				main > article {
					padding: 32px;
				}
					main > article > h1 {
						margin: 0 0 1em 0;
					}
				main > footer {
					padding: 32px;
					border-top: solid 1px #eee;
				}

			nav {
				box-sizing: border-box;
				max-width: 500px;
				margin: 16px auto 0 auto;
				padding: 0 32px;
			}
				nav > a {
					color: #888;
				}
		</style>
	</head>
	<body>
		<main>
			<header>
				<img src="${this.meta.logoImageUrl ?? this.meta.iconUrl ?? iconUrl}"/>
			</header>
			<article>
				<h1>${subject}</h1>
				<div>${html}</div>
			</article>
			<footer>
				<a href="${emailSettingUrl}">${'Email setting'}</a>
			</footer>
		</main>
		<nav>
			<a href="${this.config.url}">${this.config.host}</a>
		</nav>
	</body>
</html>`;
        const inlinedHtml = juice(htmlContent);
        try {
            // TODO: htmlサニタイズ
            const info = await transporter.sendMail({
                from: this.meta.name ? {
                    name: this.meta.name,
                    address: this.meta.email
                } : this.meta.email,
                to: to,
                subject: subject,
                text: text,
                html: inlinedHtml
            });
            this.logger.info(`Message sent: ${info.messageId}`);
        } catch (err) {
            this.logger.error(err);
            throw err;
        }
    }
    async validateEmailForAccount(emailAddress) {
        if (!this.utilityService.validateEmailFormat(emailAddress)) {
            return {
                available: false,
                reason: 'format'
            };
        }
        const exist = await this.userProfilesRepository.countBy({
            emailVerified: true,
            email: emailAddress
        });
        if (exist !== 0) {
            return {
                available: false,
                reason: 'used'
            };
        }
        let validated = {
            valid: true,
            reason: null
        };
        if (this.meta.enableActiveEmailValidation) {
            if (this.meta.enableVerifymailApi && this.meta.verifymailAuthKey != null) {
                validated = await this.verifyMail(emailAddress, this.meta.verifymailAuthKey);
            } else if (this.meta.enableTruemailApi && this.meta.truemailInstance && this.meta.truemailAuthKey != null) {
                validated = await this.trueMail(this.meta.truemailInstance, emailAddress, this.meta.truemailAuthKey);
            } else {
                validated = await validateEmail({
                    email: emailAddress,
                    validateRegex: true,
                    validateMx: true,
                    validateTypo: false,
                    validateDisposable: true,
                    validateSMTP: false
                });
            }
        }
        if (!validated.valid) {
            const formatReason = {
                regex: 'format',
                disposable: 'disposable',
                mx: 'mx',
                smtp: 'smtp',
                network: 'network',
                blacklist: 'blacklist'
            };
            return {
                available: false,
                reason: validated.reason ? formatReason[validated.reason] ?? null : null
            };
        }
        const emailDomain = emailAddress.split('@')[1];
        const isBanned = this.utilityService.isBlockedHost(this.meta.bannedEmailDomains, emailDomain);
        if (isBanned) {
            return {
                available: false,
                reason: 'banned'
            };
        }
        return {
            available: true,
            reason: null
        };
    }
    async verifyMail(emailAddress, verifymailAuthKey) {
        const endpoint = 'https://verifymail.io/api/' + emailAddress + '?key=' + verifymailAuthKey;
        const res = await this.httpRequestService.send(endpoint, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded',
                Accept: 'application/json, */*'
            }
        });
        const json = await res.json();
        /* api error: when there is only one `message` attribute in the returned result */ if (Object.keys(json).length === 1 && Reflect.has(json, 'message')) {
            return {
                valid: false,
                reason: null
            };
        }
        if (json.email_address === undefined) {
            return {
                valid: false,
                reason: 'format'
            };
        }
        if (json.deliverable_email !== undefined && !json.deliverable_email) {
            return {
                valid: false,
                reason: 'smtp'
            };
        }
        if (json.disposable) {
            return {
                valid: false,
                reason: 'disposable'
            };
        }
        if (json.mx !== undefined && !json.mx) {
            return {
                valid: false,
                reason: 'mx'
            };
        }
        return {
            valid: true,
            reason: null
        };
    }
    async trueMail(truemailInstance, emailAddress, truemailAuthKey) {
        const endpoint = truemailInstance + '?email=' + emailAddress;
        try {
            const res = await this.httpRequestService.send(endpoint, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Accept: 'application/json',
                    Authorization: truemailAuthKey
                },
                isLocalAddressAllowed: true
            });
            const json = await res.json();
            if (json.email === undefined || json.errors?.regex) {
                return {
                    valid: false,
                    reason: 'format'
                };
            }
            if (json.errors?.smtp) {
                return {
                    valid: false,
                    reason: 'smtp'
                };
            }
            if (json.errors?.mx) {
                return {
                    valid: false,
                    reason: 'mx'
                };
            }
            if (!json.success) {
                return {
                    valid: false,
                    reason: json.errors?.list_match || 'blacklist'
                };
            }
            return {
                valid: true,
                reason: null
            };
        } catch (_) {
            return {
                valid: false,
                reason: 'network'
            };
        }
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        String,
        String,
        String,
        String
    ]),
    _ts_metadata("design:returntype", Promise)
], EmailService.prototype, "sendEmail", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        String
    ]),
    _ts_metadata("design:returntype", Promise)
], EmailService.prototype, "validateEmailForAccount", null);
EmailService = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.config)),
    _ts_param(1, Inject(DI.meta)),
    _ts_param(2, Inject(DI.userProfilesRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof Config === "undefined" ? Object : Config,
        typeof MiMeta === "undefined" ? Object : MiMeta,
        typeof UserProfilesRepository === "undefined" ? Object : UserProfilesRepository,
        typeof LoggerService === "undefined" ? Object : LoggerService,
        typeof UtilityService === "undefined" ? Object : UtilityService,
        typeof HttpRequestService === "undefined" ? Object : HttpRequestService
    ])
], EmailService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9jb3JlL0VtYWlsU2VydmljZS50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgVVJMU2VhcmNoUGFyYW1zIH0gZnJvbSAnbm9kZTp1cmwnO1xuaW1wb3J0ICogYXMgbm9kZW1haWxlciBmcm9tICdub2RlbWFpbGVyJztcbmltcG9ydCBqdWljZSBmcm9tICdqdWljZSc7XG5pbXBvcnQgeyBJbmplY3QsIEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgeyB2YWxpZGF0ZSBhcyB2YWxpZGF0ZUVtYWlsIH0gZnJvbSAnZGVlcC1lbWFpbC12YWxpZGF0b3InO1xuaW1wb3J0IHsgVXRpbGl0eVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvVXRpbGl0eVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuaW1wb3J0IHR5cGUgeyBDb25maWcgfSBmcm9tICdAL2NvbmZpZy5qcyc7XG5pbXBvcnQgdHlwZSBMb2dnZXIgZnJvbSAnQC9sb2dnZXIuanMnO1xuaW1wb3J0IHR5cGUgeyBNaU1ldGEsIFVzZXJQcm9maWxlc1JlcG9zaXRvcnkgfSBmcm9tICdAL21vZGVscy9fLmpzJztcbmltcG9ydCB7IExvZ2dlclNlcnZpY2UgfSBmcm9tICdAL2NvcmUvTG9nZ2VyU2VydmljZS5qcyc7XG5pbXBvcnQgeyBiaW5kVGhpcyB9IGZyb20gJ0AvZGVjb3JhdG9ycy5qcyc7XG5pbXBvcnQgeyBIdHRwUmVxdWVzdFNlcnZpY2UgfSBmcm9tICdAL2NvcmUvSHR0cFJlcXVlc3RTZXJ2aWNlLmpzJztcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGNsYXNzIEVtYWlsU2VydmljZSB7XG5cdHByaXZhdGUgbG9nZ2VyOiBMb2dnZXI7XG5cblx0Y29uc3RydWN0b3IoXG5cdFx0QEluamVjdChESS5jb25maWcpXG5cdFx0cHJpdmF0ZSBjb25maWc6IENvbmZpZyxcblxuXHRcdEBJbmplY3QoREkubWV0YSlcblx0XHRwcml2YXRlIG1ldGE6IE1pTWV0YSxcblxuXHRcdEBJbmplY3QoREkudXNlclByb2ZpbGVzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIHVzZXJQcm9maWxlc1JlcG9zaXRvcnk6IFVzZXJQcm9maWxlc1JlcG9zaXRvcnksXG5cblx0XHRwcml2YXRlIGxvZ2dlclNlcnZpY2U6IExvZ2dlclNlcnZpY2UsXG5cdFx0cHJpdmF0ZSB1dGlsaXR5U2VydmljZTogVXRpbGl0eVNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBodHRwUmVxdWVzdFNlcnZpY2U6IEh0dHBSZXF1ZXN0U2VydmljZSxcblx0KSB7XG5cdFx0dGhpcy5sb2dnZXIgPSB0aGlzLmxvZ2dlclNlcnZpY2UuZ2V0TG9nZ2VyKCdlbWFpbCcpO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyBzZW5kRW1haWwodG86IHN0cmluZywgc3ViamVjdDogc3RyaW5nLCBodG1sOiBzdHJpbmcsIHRleHQ6IHN0cmluZykge1xuXHRcdGlmICghdGhpcy5tZXRhLmVuYWJsZUVtYWlsKSByZXR1cm47XG5cblx0XHRjb25zdCBpY29uVXJsID0gYCR7dGhpcy5jb25maWcudXJsfS9zdGF0aWMtYXNzZXRzL21pLXdoaXRlLnBuZ2A7XG5cdFx0Y29uc3QgZW1haWxTZXR0aW5nVXJsID0gYCR7dGhpcy5jb25maWcudXJsfS9zZXR0aW5ncy9lbWFpbGA7XG5cblx0XHRjb25zdCBlbmFibGVBdXRoID0gdGhpcy5tZXRhLnNtdHBVc2VyICE9IG51bGwgJiYgdGhpcy5tZXRhLnNtdHBVc2VyICE9PSAnJztcblxuXHRcdGNvbnN0IHRyYW5zcG9ydGVyID0gbm9kZW1haWxlci5jcmVhdGVUcmFuc3BvcnQoe1xuXHRcdFx0aG9zdDogdGhpcy5tZXRhLnNtdHBIb3N0LFxuXHRcdFx0cG9ydDogdGhpcy5tZXRhLnNtdHBQb3J0LFxuXHRcdFx0c2VjdXJlOiB0aGlzLm1ldGEuc210cFNlY3VyZSxcblx0XHRcdGlnbm9yZVRMUzogIWVuYWJsZUF1dGgsXG5cdFx0XHRwcm94eTogdGhpcy5jb25maWcucHJveHlTbXRwLFxuXHRcdFx0YXV0aDogZW5hYmxlQXV0aCA/IHtcblx0XHRcdFx0dXNlcjogdGhpcy5tZXRhLnNtdHBVc2VyLFxuXHRcdFx0XHRwYXNzOiB0aGlzLm1ldGEuc210cFBhc3MsXG5cdFx0XHR9IDogdW5kZWZpbmVkLFxuXHRcdH0gYXMgYW55KTtcblxuXHRcdGNvbnN0IGh0bWxDb250ZW50ID0gYDwhZG9jdHlwZSBodG1sPlxuPGh0bWw+XG5cdDxoZWFkPlxuXHRcdDxtZXRhIGNoYXJzZXQ9XCJ1dGYtOFwiPlxuXHRcdDx0aXRsZT4keyBzdWJqZWN0IH08L3RpdGxlPlxuXHRcdDxzdHlsZT5cblx0XHRcdGh0bWwge1xuXHRcdFx0XHRiYWNrZ3JvdW5kOiAjZWVlO1xuXHRcdFx0fVxuXG5cdFx0XHRib2R5IHtcblx0XHRcdFx0cGFkZGluZzogMTZweDtcblx0XHRcdFx0bWFyZ2luOiAwO1xuXHRcdFx0XHRmb250LWZhbWlseTogc2Fucy1zZXJpZjtcblx0XHRcdFx0Zm9udC1zaXplOiAxNHB4O1xuXHRcdFx0fVxuXG5cdFx0XHRhIHtcblx0XHRcdFx0dGV4dC1kZWNvcmF0aW9uOiBub25lO1xuXHRcdFx0XHRjb2xvcjogIzg2YjMwMDtcblx0XHRcdH1cblx0XHRcdGE6aG92ZXIge1xuXHRcdFx0XHR0ZXh0LWRlY29yYXRpb246IHVuZGVybGluZTtcblx0XHRcdH1cblxuXHRcdFx0bWFpbiB7XG5cdFx0XHRcdG1heC13aWR0aDogNTAwcHg7XG5cdFx0XHRcdG1hcmdpbjogMCBhdXRvO1xuXHRcdFx0XHRiYWNrZ3JvdW5kOiAjZmZmO1xuXHRcdFx0XHRjb2xvcjogIzU1NTtcblx0XHRcdH1cblx0XHRcdFx0bWFpbiA+IGhlYWRlciB7XG5cdFx0XHRcdFx0cGFkZGluZzogMzJweDtcblx0XHRcdFx0XHRiYWNrZ3JvdW5kOiAjODZiMzAwO1xuXHRcdFx0XHR9XG5cdFx0XHRcdFx0bWFpbiA+IGhlYWRlciA+IGltZyB7XG5cdFx0XHRcdFx0XHRtYXgtd2lkdGg6IDEyOHB4O1xuXHRcdFx0XHRcdFx0bWF4LWhlaWdodDogMjhweDtcblx0XHRcdFx0XHRcdHZlcnRpY2FsLWFsaWduOiBib3R0b207XG5cdFx0XHRcdFx0fVxuXHRcdFx0XHRtYWluID4gYXJ0aWNsZSB7XG5cdFx0XHRcdFx0cGFkZGluZzogMzJweDtcblx0XHRcdFx0fVxuXHRcdFx0XHRcdG1haW4gPiBhcnRpY2xlID4gaDEge1xuXHRcdFx0XHRcdFx0bWFyZ2luOiAwIDAgMWVtIDA7XG5cdFx0XHRcdFx0fVxuXHRcdFx0XHRtYWluID4gZm9vdGVyIHtcblx0XHRcdFx0XHRwYWRkaW5nOiAzMnB4O1xuXHRcdFx0XHRcdGJvcmRlci10b3A6IHNvbGlkIDFweCAjZWVlO1xuXHRcdFx0XHR9XG5cblx0XHRcdG5hdiB7XG5cdFx0XHRcdGJveC1zaXppbmc6IGJvcmRlci1ib3g7XG5cdFx0XHRcdG1heC13aWR0aDogNTAwcHg7XG5cdFx0XHRcdG1hcmdpbjogMTZweCBhdXRvIDAgYXV0bztcblx0XHRcdFx0cGFkZGluZzogMCAzMnB4O1xuXHRcdFx0fVxuXHRcdFx0XHRuYXYgPiBhIHtcblx0XHRcdFx0XHRjb2xvcjogIzg4ODtcblx0XHRcdFx0fVxuXHRcdDwvc3R5bGU+XG5cdDwvaGVhZD5cblx0PGJvZHk+XG5cdFx0PG1haW4+XG5cdFx0XHQ8aGVhZGVyPlxuXHRcdFx0XHQ8aW1nIHNyYz1cIiR7IHRoaXMubWV0YS5sb2dvSW1hZ2VVcmwgPz8gdGhpcy5tZXRhLmljb25VcmwgPz8gaWNvblVybCB9XCIvPlxuXHRcdFx0PC9oZWFkZXI+XG5cdFx0XHQ8YXJ0aWNsZT5cblx0XHRcdFx0PGgxPiR7IHN1YmplY3QgfTwvaDE+XG5cdFx0XHRcdDxkaXY+JHsgaHRtbCB9PC9kaXY+XG5cdFx0XHQ8L2FydGljbGU+XG5cdFx0XHQ8Zm9vdGVyPlxuXHRcdFx0XHQ8YSBocmVmPVwiJHsgZW1haWxTZXR0aW5nVXJsIH1cIj4keyAnRW1haWwgc2V0dGluZycgfTwvYT5cblx0XHRcdDwvZm9vdGVyPlxuXHRcdDwvbWFpbj5cblx0XHQ8bmF2PlxuXHRcdFx0PGEgaHJlZj1cIiR7IHRoaXMuY29uZmlnLnVybCB9XCI+JHsgdGhpcy5jb25maWcuaG9zdCB9PC9hPlxuXHRcdDwvbmF2PlxuXHQ8L2JvZHk+XG48L2h0bWw+YDtcblxuXHRcdGNvbnN0IGlubGluZWRIdG1sID0ganVpY2UoaHRtbENvbnRlbnQpO1xuXG5cdFx0dHJ5IHtcblx0XHRcdC8vIFRPRE86IGh0bWzjgrXjg4vjgr/jgqTjgrpcblx0XHRcdGNvbnN0IGluZm8gPSBhd2FpdCB0cmFuc3BvcnRlci5zZW5kTWFpbCh7XG5cdFx0XHRcdGZyb206IHRoaXMubWV0YS5uYW1lID8ge1xuXHRcdFx0XHRcdG5hbWU6IHRoaXMubWV0YS5uYW1lLFxuXHRcdFx0XHRcdGFkZHJlc3M6IHRoaXMubWV0YS5lbWFpbCEsXG5cdFx0XHRcdH0gOiB0aGlzLm1ldGEuZW1haWwhLFxuXHRcdFx0XHR0bzogdG8sXG5cdFx0XHRcdHN1YmplY3Q6IHN1YmplY3QsXG5cdFx0XHRcdHRleHQ6IHRleHQsXG5cdFx0XHRcdGh0bWw6IGlubGluZWRIdG1sLFxuXHRcdFx0fSk7XG5cblx0XHRcdHRoaXMubG9nZ2VyLmluZm8oYE1lc3NhZ2Ugc2VudDogJHtpbmZvLm1lc3NhZ2VJZH1gKTtcblx0XHR9IGNhdGNoIChlcnIpIHtcblx0XHRcdHRoaXMubG9nZ2VyLmVycm9yKGVyciBhcyBFcnJvcik7XG5cdFx0XHR0aHJvdyBlcnI7XG5cdFx0fVxuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyB2YWxpZGF0ZUVtYWlsRm9yQWNjb3VudChlbWFpbEFkZHJlc3M6IHN0cmluZyk6IFByb21pc2U8e1xuXHRcdGF2YWlsYWJsZTogYm9vbGVhbjtcblx0XHRyZWFzb246IG51bGwgfCAndXNlZCcgfCAnZm9ybWF0JyB8ICdkaXNwb3NhYmxlJyB8ICdteCcgfCAnc210cCcgfCAnYmFubmVkJyB8ICduZXR3b3JrJyB8ICdibGFja2xpc3QnO1xuXHR9PiB7XG5cdFx0aWYgKCF0aGlzLnV0aWxpdHlTZXJ2aWNlLnZhbGlkYXRlRW1haWxGb3JtYXQoZW1haWxBZGRyZXNzKSkge1xuXHRcdFx0cmV0dXJuIHtcblx0XHRcdFx0YXZhaWxhYmxlOiBmYWxzZSxcblx0XHRcdFx0cmVhc29uOiAnZm9ybWF0Jyxcblx0XHRcdH07XG5cdFx0fVxuXG5cdFx0Y29uc3QgZXhpc3QgPSBhd2FpdCB0aGlzLnVzZXJQcm9maWxlc1JlcG9zaXRvcnkuY291bnRCeSh7XG5cdFx0XHRlbWFpbFZlcmlmaWVkOiB0cnVlLFxuXHRcdFx0ZW1haWw6IGVtYWlsQWRkcmVzcyxcblx0XHR9KTtcblxuXHRcdGlmIChleGlzdCAhPT0gMCkge1xuXHRcdFx0cmV0dXJuIHtcblx0XHRcdFx0YXZhaWxhYmxlOiBmYWxzZSxcblx0XHRcdFx0cmVhc29uOiAndXNlZCcsXG5cdFx0XHR9O1xuXHRcdH1cblxuXHRcdGxldCB2YWxpZGF0ZWQ6IHtcblx0XHRcdHZhbGlkOiBib29sZWFuLFxuXHRcdFx0cmVhc29uPzogc3RyaW5nIHwgbnVsbCxcblx0XHR9ID0geyB2YWxpZDogdHJ1ZSwgcmVhc29uOiBudWxsIH07XG5cblx0XHRpZiAodGhpcy5tZXRhLmVuYWJsZUFjdGl2ZUVtYWlsVmFsaWRhdGlvbikge1xuXHRcdFx0aWYgKHRoaXMubWV0YS5lbmFibGVWZXJpZnltYWlsQXBpICYmIHRoaXMubWV0YS52ZXJpZnltYWlsQXV0aEtleSAhPSBudWxsKSB7XG5cdFx0XHRcdHZhbGlkYXRlZCA9IGF3YWl0IHRoaXMudmVyaWZ5TWFpbChlbWFpbEFkZHJlc3MsIHRoaXMubWV0YS52ZXJpZnltYWlsQXV0aEtleSk7XG5cdFx0XHR9IGVsc2UgaWYgKHRoaXMubWV0YS5lbmFibGVUcnVlbWFpbEFwaSAmJiB0aGlzLm1ldGEudHJ1ZW1haWxJbnN0YW5jZSAmJiB0aGlzLm1ldGEudHJ1ZW1haWxBdXRoS2V5ICE9IG51bGwpIHtcblx0XHRcdFx0dmFsaWRhdGVkID0gYXdhaXQgdGhpcy50cnVlTWFpbCh0aGlzLm1ldGEudHJ1ZW1haWxJbnN0YW5jZSwgZW1haWxBZGRyZXNzLCB0aGlzLm1ldGEudHJ1ZW1haWxBdXRoS2V5KTtcblx0XHRcdH0gZWxzZSB7XG5cdFx0XHRcdHZhbGlkYXRlZCA9IGF3YWl0IHZhbGlkYXRlRW1haWwoe1xuXHRcdFx0XHRcdGVtYWlsOiBlbWFpbEFkZHJlc3MsXG5cdFx0XHRcdFx0dmFsaWRhdGVSZWdleDogdHJ1ZSxcblx0XHRcdFx0XHR2YWxpZGF0ZU14OiB0cnVlLFxuXHRcdFx0XHRcdHZhbGlkYXRlVHlwbzogZmFsc2UsIC8vIFRMROOCkuimi+OBpuOBhOOCi+OBv+OBn+OBhOOBoOOBkeOBqWNsdWLjgajjgYvlvL7jgYvjgozjgovjga7jgadcblx0XHRcdFx0XHR2YWxpZGF0ZURpc3Bvc2FibGU6IHRydWUsIC8vIOaNqOOBpuOCouODieOBi+OBqeOBhuOBi+ODgeOCp+ODg+OCr1xuXHRcdFx0XHRcdHZhbGlkYXRlU01UUDogZmFsc2UsIC8vIOaXpeacrOOBoOOBqDI144Od44O844OI44GM5q6G44Gp44Gu44OX44Ot44OQ44Kk44OA44O844Gn5aGe44GM44KM44Gm44GE44Gm44K/44Kk44Og44Ki44Km44OI44Gr44Gq44KL44Gu44GnXG5cdFx0XHRcdH0pO1xuXHRcdFx0fVxuXHRcdH1cblxuXHRcdGlmICghdmFsaWRhdGVkLnZhbGlkKSB7XG5cdFx0XHRjb25zdCBmb3JtYXRSZWFzb246IFJlY29yZDxzdHJpbmcsICdmb3JtYXQnIHwgJ2Rpc3Bvc2FibGUnIHwgJ214JyB8ICdzbXRwJyB8ICduZXR3b3JrJyB8ICdibGFja2xpc3QnIHwgdW5kZWZpbmVkPiA9IHtcblx0XHRcdFx0cmVnZXg6ICdmb3JtYXQnLFxuXHRcdFx0XHRkaXNwb3NhYmxlOiAnZGlzcG9zYWJsZScsXG5cdFx0XHRcdG14OiAnbXgnLFxuXHRcdFx0XHRzbXRwOiAnc210cCcsXG5cdFx0XHRcdG5ldHdvcms6ICduZXR3b3JrJyxcblx0XHRcdFx0YmxhY2tsaXN0OiAnYmxhY2tsaXN0Jyxcblx0XHRcdH07XG5cblx0XHRcdHJldHVybiB7XG5cdFx0XHRcdGF2YWlsYWJsZTogZmFsc2UsXG5cdFx0XHRcdHJlYXNvbjogdmFsaWRhdGVkLnJlYXNvbiA/IGZvcm1hdFJlYXNvblt2YWxpZGF0ZWQucmVhc29uXSA/PyBudWxsIDogbnVsbCxcblx0XHRcdH07XG5cdFx0fVxuXG5cdFx0Y29uc3QgZW1haWxEb21haW46IHN0cmluZyA9IGVtYWlsQWRkcmVzcy5zcGxpdCgnQCcpWzFdO1xuXHRcdGNvbnN0IGlzQmFubmVkID0gdGhpcy51dGlsaXR5U2VydmljZS5pc0Jsb2NrZWRIb3N0KHRoaXMubWV0YS5iYW5uZWRFbWFpbERvbWFpbnMsIGVtYWlsRG9tYWluKTtcblxuXHRcdGlmIChpc0Jhbm5lZCkge1xuXHRcdFx0cmV0dXJuIHtcblx0XHRcdFx0YXZhaWxhYmxlOiBmYWxzZSxcblx0XHRcdFx0cmVhc29uOiAnYmFubmVkJyxcblx0XHRcdH07XG5cdFx0fVxuXG5cdFx0cmV0dXJuIHtcblx0XHRcdGF2YWlsYWJsZTogdHJ1ZSxcblx0XHRcdHJlYXNvbjogbnVsbCxcblx0XHR9O1xuXHR9XG5cblx0cHJpdmF0ZSBhc3luYyB2ZXJpZnlNYWlsKGVtYWlsQWRkcmVzczogc3RyaW5nLCB2ZXJpZnltYWlsQXV0aEtleTogc3RyaW5nKTogUHJvbWlzZTx7XG5cdFx0dmFsaWQ6IGJvb2xlYW47XG5cdFx0cmVhc29uOiAndXNlZCcgfCAnZm9ybWF0JyB8ICdkaXNwb3NhYmxlJyB8ICdteCcgfCAnc210cCcgfCBudWxsO1xuXHR9PiB7XG5cdFx0Y29uc3QgZW5kcG9pbnQgPSAnaHR0cHM6Ly92ZXJpZnltYWlsLmlvL2FwaS8nICsgZW1haWxBZGRyZXNzICsgJz9rZXk9JyArIHZlcmlmeW1haWxBdXRoS2V5O1xuXHRcdGNvbnN0IHJlcyA9IGF3YWl0IHRoaXMuaHR0cFJlcXVlc3RTZXJ2aWNlLnNlbmQoZW5kcG9pbnQsIHtcblx0XHRcdG1ldGhvZDogJ0dFVCcsXG5cdFx0XHRoZWFkZXJzOiB7XG5cdFx0XHRcdCdDb250ZW50LVR5cGUnOiAnYXBwbGljYXRpb24veC13d3ctZm9ybS11cmxlbmNvZGVkJyxcblx0XHRcdFx0QWNjZXB0OiAnYXBwbGljYXRpb24vanNvbiwgKi8qJyxcblx0XHRcdH0sXG5cdFx0fSk7XG5cblx0XHRjb25zdCBqc29uID0gKGF3YWl0IHJlcy5qc29uKCkpIGFzIFBhcnRpYWw8e1xuXHRcdFx0bWVzc2FnZTogc3RyaW5nO1xuXHRcdFx0YmxvY2s6IGJvb2xlYW47XG5cdFx0XHRjYXRjaF9hbGw6IGJvb2xlYW47XG5cdFx0XHRkZWxpdmVyYWJsZV9lbWFpbDogYm9vbGVhbjtcblx0XHRcdGRpc3Bvc2FibGU6IGJvb2xlYW47XG5cdFx0XHRkb21haW46IHN0cmluZztcblx0XHRcdGVtYWlsX2FkZHJlc3M6IHN0cmluZztcblx0XHRcdGVtYWlsX3Byb3ZpZGVyOiBzdHJpbmc7XG5cdFx0XHRteDogYm9vbGVhbjtcblx0XHRcdG14X2ZhbGxiYWNrOiBib29sZWFuO1xuXHRcdFx0bXhfaG9zdDogc3RyaW5nW107XG5cdFx0XHRteF9pcDogc3RyaW5nW107XG5cdFx0XHRteF9wcmlvcml0eTogeyBba2V5OiBzdHJpbmddOiBudW1iZXIgfTtcblx0XHRcdHByaXZhY3k6IGJvb2xlYW47XG5cdFx0XHRyZWxhdGVkX2RvbWFpbnM6IHN0cmluZ1tdO1xuXHRcdH0+O1xuXG5cdFx0LyogYXBpIGVycm9yOiB3aGVuIHRoZXJlIGlzIG9ubHkgb25lIGBtZXNzYWdlYCBhdHRyaWJ1dGUgaW4gdGhlIHJldHVybmVkIHJlc3VsdCAqL1xuXHRcdGlmIChPYmplY3Qua2V5cyhqc29uKS5sZW5ndGggPT09IDEgJiYgUmVmbGVjdC5oYXMoanNvbiwgJ21lc3NhZ2UnKSkge1xuXHRcdFx0cmV0dXJuIHtcblx0XHRcdFx0dmFsaWQ6IGZhbHNlLFxuXHRcdFx0XHRyZWFzb246IG51bGwsXG5cdFx0XHR9O1xuXHRcdH1cblx0XHRpZiAoanNvbi5lbWFpbF9hZGRyZXNzID09PSB1bmRlZmluZWQpIHtcblx0XHRcdHJldHVybiB7XG5cdFx0XHRcdHZhbGlkOiBmYWxzZSxcblx0XHRcdFx0cmVhc29uOiAnZm9ybWF0Jyxcblx0XHRcdH07XG5cdFx0fVxuXHRcdGlmIChqc29uLmRlbGl2ZXJhYmxlX2VtYWlsICE9PSB1bmRlZmluZWQgJiYgIWpzb24uZGVsaXZlcmFibGVfZW1haWwpIHtcblx0XHRcdHJldHVybiB7XG5cdFx0XHRcdHZhbGlkOiBmYWxzZSxcblx0XHRcdFx0cmVhc29uOiAnc210cCcsXG5cdFx0XHR9O1xuXHRcdH1cblx0XHRpZiAoanNvbi5kaXNwb3NhYmxlKSB7XG5cdFx0XHRyZXR1cm4ge1xuXHRcdFx0XHR2YWxpZDogZmFsc2UsXG5cdFx0XHRcdHJlYXNvbjogJ2Rpc3Bvc2FibGUnLFxuXHRcdFx0fTtcblx0XHR9XG5cdFx0aWYgKGpzb24ubXggIT09IHVuZGVmaW5lZCAmJiAhanNvbi5teCkge1xuXHRcdFx0cmV0dXJuIHtcblx0XHRcdFx0dmFsaWQ6IGZhbHNlLFxuXHRcdFx0XHRyZWFzb246ICdteCcsXG5cdFx0XHR9O1xuXHRcdH1cblxuXHRcdHJldHVybiB7XG5cdFx0XHR2YWxpZDogdHJ1ZSxcblx0XHRcdHJlYXNvbjogbnVsbCxcblx0XHR9O1xuXHR9XG5cblx0cHJpdmF0ZSBhc3luYyB0cnVlTWFpbDxUPih0cnVlbWFpbEluc3RhbmNlOiBzdHJpbmcsIGVtYWlsQWRkcmVzczogc3RyaW5nLCB0cnVlbWFpbEF1dGhLZXk6IHN0cmluZyk6IFByb21pc2U8e1xuXHRcdHZhbGlkOiBib29sZWFuO1xuXHRcdHJlYXNvbjogJ3VzZWQnIHwgJ2Zvcm1hdCcgfCAnYmxhY2tsaXN0JyB8ICdteCcgfCAnc210cCcgfCAnbmV0d29yaycgfCBUIHwgbnVsbDtcblx0fT4ge1xuXHRcdGNvbnN0IGVuZHBvaW50ID0gdHJ1ZW1haWxJbnN0YW5jZSArICc/ZW1haWw9JyArIGVtYWlsQWRkcmVzcztcblx0XHR0cnkge1xuXHRcdFx0Y29uc3QgcmVzID0gYXdhaXQgdGhpcy5odHRwUmVxdWVzdFNlcnZpY2Uuc2VuZChlbmRwb2ludCwge1xuXHRcdFx0XHRtZXRob2Q6ICdQT1NUJyxcblx0XHRcdFx0aGVhZGVyczoge1xuXHRcdFx0XHRcdCdDb250ZW50LVR5cGUnOiAnYXBwbGljYXRpb24vanNvbicsXG5cdFx0XHRcdFx0QWNjZXB0OiAnYXBwbGljYXRpb24vanNvbicsXG5cdFx0XHRcdFx0QXV0aG9yaXphdGlvbjogdHJ1ZW1haWxBdXRoS2V5LFxuXHRcdFx0XHR9LFxuXHRcdFx0XHRpc0xvY2FsQWRkcmVzc0FsbG93ZWQ6IHRydWUsXG5cdFx0XHR9KTtcblxuXHRcdFx0Y29uc3QganNvbiA9IChhd2FpdCByZXMuanNvbigpKSBhcyB7XG5cdFx0XHRcdGVtYWlsOiBzdHJpbmc7XG5cdFx0XHRcdHN1Y2Nlc3M6IGJvb2xlYW47XG5cdFx0XHRcdGVycm9yPzogc3RyaW5nO1xuXHRcdFx0XHRlcnJvcnM/OiB7XG5cdFx0XHRcdFx0bGlzdF9tYXRjaD86IHN0cmluZztcblx0XHRcdFx0XHRyZWdleD86IHN0cmluZztcblx0XHRcdFx0XHRteD86IHN0cmluZztcblx0XHRcdFx0XHRzbXRwPzogc3RyaW5nO1xuXHRcdFx0XHR9IHwgbnVsbDtcblx0XHRcdH07XG5cblx0XHRcdGlmIChqc29uLmVtYWlsID09PSB1bmRlZmluZWQgfHwganNvbi5lcnJvcnM/LnJlZ2V4KSB7XG5cdFx0XHRcdHJldHVybiB7XG5cdFx0XHRcdFx0dmFsaWQ6IGZhbHNlLFxuXHRcdFx0XHRcdHJlYXNvbjogJ2Zvcm1hdCcsXG5cdFx0XHRcdH07XG5cdFx0XHR9XG5cdFx0XHRpZiAoanNvbi5lcnJvcnM/LnNtdHApIHtcblx0XHRcdFx0cmV0dXJuIHtcblx0XHRcdFx0XHR2YWxpZDogZmFsc2UsXG5cdFx0XHRcdFx0cmVhc29uOiAnc210cCcsXG5cdFx0XHRcdH07XG5cdFx0XHR9XG5cdFx0XHRpZiAoanNvbi5lcnJvcnM/Lm14KSB7XG5cdFx0XHRcdHJldHVybiB7XG5cdFx0XHRcdFx0dmFsaWQ6IGZhbHNlLFxuXHRcdFx0XHRcdHJlYXNvbjogJ214Jyxcblx0XHRcdFx0fTtcblx0XHRcdH1cblx0XHRcdGlmICghanNvbi5zdWNjZXNzKSB7XG5cdFx0XHRcdHJldHVybiB7XG5cdFx0XHRcdFx0dmFsaWQ6IGZhbHNlLFxuXHRcdFx0XHRcdHJlYXNvbjoganNvbi5lcnJvcnM/Lmxpc3RfbWF0Y2ggYXMgVCB8fCAnYmxhY2tsaXN0Jyxcblx0XHRcdFx0fTtcblx0XHRcdH1cblxuXHRcdFx0cmV0dXJuIHtcblx0XHRcdFx0dmFsaWQ6IHRydWUsXG5cdFx0XHRcdHJlYXNvbjogbnVsbCxcblx0XHRcdH07XG5cdFx0fSBjYXRjaCAoXykge1xuXHRcdFx0cmV0dXJuIHtcblx0XHRcdFx0dmFsaWQ6IGZhbHNlLFxuXHRcdFx0XHRyZWFzb246ICduZXR3b3JrJyxcblx0XHRcdH07XG5cdFx0fVxuXHR9XG59XG4iXSwibmFtZXMiOlsibm9kZW1haWxlciIsImp1aWNlIiwiSW5qZWN0IiwiSW5qZWN0YWJsZSIsInZhbGlkYXRlIiwidmFsaWRhdGVFbWFpbCIsIlV0aWxpdHlTZXJ2aWNlIiwiREkiLCJMb2dnZXJTZXJ2aWNlIiwiYmluZFRoaXMiLCJIdHRwUmVxdWVzdFNlcnZpY2UiLCJFbWFpbFNlcnZpY2UiLCJsb2dnZXIiLCJjb25maWciLCJtZXRhIiwidXNlclByb2ZpbGVzUmVwb3NpdG9yeSIsImxvZ2dlclNlcnZpY2UiLCJ1dGlsaXR5U2VydmljZSIsImh0dHBSZXF1ZXN0U2VydmljZSIsImdldExvZ2dlciIsInNlbmRFbWFpbCIsInRvIiwic3ViamVjdCIsImh0bWwiLCJ0ZXh0IiwiZW5hYmxlRW1haWwiLCJpY29uVXJsIiwidXJsIiwiZW1haWxTZXR0aW5nVXJsIiwiZW5hYmxlQXV0aCIsInNtdHBVc2VyIiwidHJhbnNwb3J0ZXIiLCJjcmVhdGVUcmFuc3BvcnQiLCJob3N0Iiwic210cEhvc3QiLCJwb3J0Iiwic210cFBvcnQiLCJzZWN1cmUiLCJzbXRwU2VjdXJlIiwiaWdub3JlVExTIiwicHJveHkiLCJwcm94eVNtdHAiLCJhdXRoIiwidXNlciIsInBhc3MiLCJzbXRwUGFzcyIsInVuZGVmaW5lZCIsImh0bWxDb250ZW50IiwibG9nb0ltYWdlVXJsIiwiaW5saW5lZEh0bWwiLCJpbmZvIiwic2VuZE1haWwiLCJmcm9tIiwibmFtZSIsImFkZHJlc3MiLCJlbWFpbCIsIm1lc3NhZ2VJZCIsImVyciIsImVycm9yIiwidmFsaWRhdGVFbWFpbEZvckFjY291bnQiLCJlbWFpbEFkZHJlc3MiLCJ2YWxpZGF0ZUVtYWlsRm9ybWF0IiwiYXZhaWxhYmxlIiwicmVhc29uIiwiZXhpc3QiLCJjb3VudEJ5IiwiZW1haWxWZXJpZmllZCIsInZhbGlkYXRlZCIsInZhbGlkIiwiZW5hYmxlQWN0aXZlRW1haWxWYWxpZGF0aW9uIiwiZW5hYmxlVmVyaWZ5bWFpbEFwaSIsInZlcmlmeW1haWxBdXRoS2V5IiwidmVyaWZ5TWFpbCIsImVuYWJsZVRydWVtYWlsQXBpIiwidHJ1ZW1haWxJbnN0YW5jZSIsInRydWVtYWlsQXV0aEtleSIsInRydWVNYWlsIiwidmFsaWRhdGVSZWdleCIsInZhbGlkYXRlTXgiLCJ2YWxpZGF0ZVR5cG8iLCJ2YWxpZGF0ZURpc3Bvc2FibGUiLCJ2YWxpZGF0ZVNNVFAiLCJmb3JtYXRSZWFzb24iLCJyZWdleCIsImRpc3Bvc2FibGUiLCJteCIsInNtdHAiLCJuZXR3b3JrIiwiYmxhY2tsaXN0IiwiZW1haWxEb21haW4iLCJzcGxpdCIsImlzQmFubmVkIiwiaXNCbG9ja2VkSG9zdCIsImJhbm5lZEVtYWlsRG9tYWlucyIsImVuZHBvaW50IiwicmVzIiwic2VuZCIsIm1ldGhvZCIsImhlYWRlcnMiLCJBY2NlcHQiLCJqc29uIiwiT2JqZWN0Iiwia2V5cyIsImxlbmd0aCIsIlJlZmxlY3QiLCJoYXMiLCJlbWFpbF9hZGRyZXNzIiwiZGVsaXZlcmFibGVfZW1haWwiLCJBdXRob3JpemF0aW9uIiwiaXNMb2Nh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