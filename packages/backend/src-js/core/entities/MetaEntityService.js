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
 */ import { Brackets } from "typeorm";
import { Inject, Injectable } from "@nestjs/common";
import JSON5 from "json5";
import { MAX_NOTE_TEXT_LENGTH } from "../../const.js";
import { bindThis } from "../../decorators.js";
import { SystemAccountService } from "../SystemAccountService.js";
import { DI } from "../../di-symbols.js";
import { DEFAULT_POLICIES } from "../RoleService.js";
export class MetaEntityService {
    config;
    meta;
    adsRepository;
    systemAccountService;
    constructor(config, meta, adsRepository, systemAccountService){
        this.config = config;
        this.meta = meta;
        this.adsRepository = adsRepository;
        this.systemAccountService = systemAccountService;
    }
    async pack(meta) {
        let instance = meta;
        if (!instance) {
            instance = this.meta;
        }
        const ads = await this.adsRepository.createQueryBuilder('ads').where('ads.expiresAt > :now', {
            now: new Date()
        }).andWhere('ads.startsAt <= :now', {
            now: new Date()
        }).andWhere(new Brackets((qb)=>{
            // 曜日のビットフラグを確認する
            qb.where('ads.dayOfWeek & :dayOfWeek > 0', {
                dayOfWeek: 1 << new Date().getDay()
            }).orWhere('ads.dayOfWeek = 0');
        })).getMany();
        // クライアントの手間を減らすためあらかじめJSONに変換しておく
        let defaultLightTheme = null;
        let defaultDarkTheme = null;
        if (instance.defaultLightTheme) {
            try {
                defaultLightTheme = JSON.stringify(JSON5.parse(instance.defaultLightTheme));
            } catch (_) {}
        }
        if (instance.defaultDarkTheme) {
            try {
                defaultDarkTheme = JSON.stringify(JSON5.parse(instance.defaultDarkTheme));
            } catch (_) {}
        }
        const packed = {
            maintainerName: instance.maintainerName,
            maintainerEmail: instance.maintainerEmail,
            version: this.config.version,
            providesTarball: this.config.publishTarballInsteadOfProvideRepositoryUrl,
            name: instance.name,
            shortName: instance.shortName,
            uri: this.config.url,
            description: instance.description,
            langs: instance.langs,
            tosUrl: instance.termsOfServiceUrl,
            repositoryUrl: instance.repositoryUrl,
            feedbackUrl: instance.feedbackUrl,
            impressumUrl: instance.impressumUrl,
            privacyPolicyUrl: instance.privacyPolicyUrl,
            inquiryUrl: instance.inquiryUrl,
            disableRegistration: instance.disableRegistration,
            emailRequiredForSignup: instance.emailRequiredForSignup,
            enableHcaptcha: instance.enableHcaptcha,
            hcaptchaSiteKey: instance.hcaptchaSiteKey,
            enableMcaptcha: instance.enableMcaptcha,
            mcaptchaSiteKey: instance.mcaptchaSitekey,
            mcaptchaInstanceUrl: instance.mcaptchaInstanceUrl,
            enableRecaptcha: instance.enableRecaptcha,
            recaptchaSiteKey: instance.recaptchaSiteKey,
            enableTurnstile: instance.enableTurnstile,
            turnstileSiteKey: instance.turnstileSiteKey,
            enableTestcaptcha: instance.enableTestcaptcha,
            googleAnalyticsMeasurementId: instance.googleAnalyticsMeasurementId,
            swPublickey: instance.swPublicKey,
            themeColor: instance.themeColor,
            mascotImageUrl: instance.mascotImageUrl ?? '/assets/ai.png',
            bannerUrl: instance.bannerUrl,
            infoImageUrl: instance.infoImageUrl,
            serverErrorImageUrl: instance.serverErrorImageUrl,
            notFoundImageUrl: instance.notFoundImageUrl,
            iconUrl: instance.iconUrl,
            backgroundImageUrl: instance.backgroundImageUrl,
            logoImageUrl: instance.logoImageUrl,
            maxNoteTextLength: MAX_NOTE_TEXT_LENGTH,
            defaultLightTheme,
            defaultDarkTheme,
            clientOptions: instance.clientOptions,
            ads: ads.map((ad)=>({
                    id: ad.id,
                    url: ad.url,
                    place: ad.place,
                    ratio: ad.ratio,
                    imageUrl: ad.imageUrl,
                    dayOfWeek: ad.dayOfWeek,
                    isSensitive: ad.isSensitive ? true : undefined
                })),
            notesPerOneAd: instance.notesPerOneAd,
            enableEmail: instance.enableEmail,
            enableServiceWorker: instance.enableServiceWorker,
            translatorAvailable: instance.deeplAuthKey != null,
            serverRules: instance.serverRules,
            policies: {
                ...DEFAULT_POLICIES,
                ...instance.policies
            },
            sentryForFrontend: this.config.sentryForFrontend ?? null,
            mediaProxy: this.config.mediaProxy,
            enableUrlPreview: instance.urlPreviewEnabled,
            noteSearchableScope: this.config.meilisearch == null || this.config.meilisearch.scope !== 'local' ? 'global' : 'local',
            maxFileSize: this.config.maxFileSize,
            federation: this.meta.federation
        };
        return packed;
    }
    async packDetailed(meta) {
        let instance = meta;
        if (!instance) {
            instance = this.meta;
        }
        const packed = await this.pack(instance);
        const proxyAccount = await this.systemAccountService.fetch('proxy');
        const packDetailed = {
            ...packed,
            cacheRemoteFiles: instance.cacheRemoteFiles,
            cacheRemoteSensitiveFiles: instance.cacheRemoteSensitiveFiles,
            requireSetup: this.meta.rootUserId == null,
            proxyAccountName: proxyAccount.username,
            features: {
                localTimeline: instance.policies.ltlAvailable,
                globalTimeline: instance.policies.gtlAvailable,
                registration: !instance.disableRegistration,
                emailRequiredForSignup: instance.emailRequiredForSignup,
                hcaptcha: instance.enableHcaptcha,
                recaptcha: instance.enableRecaptcha,
                turnstile: instance.enableTurnstile,
                objectStorage: instance.useObjectStorage,
                serviceWorker: instance.enableServiceWorker,
                miauth: true
            }
        };
        return packDetailed;
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiMeta === "undefined" ? Object : MiMeta
    ]),
    _ts_metadata("design:returntype", Promise)
], MetaEntityService.prototype, "pack", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiMeta === "undefined" ? Object : MiMeta
    ]),
    _ts_metadata("design:returntype", Promise)
], MetaEntityService.prototype, "packDetailed", null);
MetaEntityService = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.config)),
    _ts_param(1, Inject(DI.meta)),
    _ts_param(2, Inject(DI.adsRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof Config === "undefined" ? Object : Config,
        typeof MiMeta === "undefined" ? Object : MiMeta,
        typeof AdsRepository === "undefined" ? Object : AdsRepository,
        typeof SystemAccountService === "undefined" ? Object : SystemAccountService
    ])
], MetaEntityService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uL3NyYy9jb3JlL2VudGl0aWVzL01ldGFFbnRpdHlTZXJ2aWNlLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBCcmFja2V0cyB9IGZyb20gJ3R5cGVvcm0nO1xuaW1wb3J0IHsgSW5qZWN0LCBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IEpTT041IGZyb20gJ2pzb241JztcbmltcG9ydCB0eXBlIHsgUGFja2VkIH0gZnJvbSAnQC9taXNjL2pzb24tc2NoZW1hLmpzJztcbmltcG9ydCB0eXBlIHsgTWlNZXRhIH0gZnJvbSAnQC9tb2RlbHMvTWV0YS5qcyc7XG5pbXBvcnQgdHlwZSB7IEFkc1JlcG9zaXRvcnkgfSBmcm9tICdAL21vZGVscy9fLmpzJztcbmltcG9ydCB7IE1BWF9OT1RFX1RFWFRfTEVOR1RIIH0gZnJvbSAnQC9jb25zdC5qcyc7XG5pbXBvcnQgeyBiaW5kVGhpcyB9IGZyb20gJ0AvZGVjb3JhdG9ycy5qcyc7XG5pbXBvcnQgeyBTeXN0ZW1BY2NvdW50U2VydmljZSB9IGZyb20gJ0AvY29yZS9TeXN0ZW1BY2NvdW50U2VydmljZS5qcyc7XG5pbXBvcnQgdHlwZSB7IENvbmZpZyB9IGZyb20gJ0AvY29uZmlnLmpzJztcbmltcG9ydCB7IERJIH0gZnJvbSAnQC9kaS1zeW1ib2xzLmpzJztcbmltcG9ydCB7IERFRkFVTFRfUE9MSUNJRVMgfSBmcm9tICdAL2NvcmUvUm9sZVNlcnZpY2UuanMnO1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgY2xhc3MgTWV0YUVudGl0eVNlcnZpY2Uge1xuXHRjb25zdHJ1Y3Rvcihcblx0XHRASW5qZWN0KERJLmNvbmZpZylcblx0XHRwcml2YXRlIGNvbmZpZzogQ29uZmlnLFxuXG5cdFx0QEluamVjdChESS5tZXRhKVxuXHRcdHByaXZhdGUgbWV0YTogTWlNZXRhLFxuXG5cdFx0QEluamVjdChESS5hZHNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgYWRzUmVwb3NpdG9yeTogQWRzUmVwb3NpdG9yeSxcblxuXHRcdHByaXZhdGUgc3lzdGVtQWNjb3VudFNlcnZpY2U6IFN5c3RlbUFjY291bnRTZXJ2aWNlLFxuXHQpIHsgfVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgcGFjayhtZXRhPzogTWlNZXRhKTogUHJvbWlzZTxQYWNrZWQ8J01ldGFMaXRlJz4+IHtcblx0XHRsZXQgaW5zdGFuY2UgPSBtZXRhO1xuXG5cdFx0aWYgKCFpbnN0YW5jZSkge1xuXHRcdFx0aW5zdGFuY2UgPSB0aGlzLm1ldGE7XG5cdFx0fVxuXG5cdFx0Y29uc3QgYWRzID0gYXdhaXQgdGhpcy5hZHNSZXBvc2l0b3J5LmNyZWF0ZVF1ZXJ5QnVpbGRlcignYWRzJylcblx0XHRcdC53aGVyZSgnYWRzLmV4cGlyZXNBdCA+IDpub3cnLCB7IG5vdzogbmV3IERhdGUoKSB9KVxuXHRcdFx0LmFuZFdoZXJlKCdhZHMuc3RhcnRzQXQgPD0gOm5vdycsIHsgbm93OiBuZXcgRGF0ZSgpIH0pXG5cdFx0XHQuYW5kV2hlcmUobmV3IEJyYWNrZXRzKHFiID0+IHtcblx0XHRcdFx0Ly8g5puc5pel44Gu44OT44OD44OI44OV44Op44Kw44KS56K66KqN44GZ44KLXG5cdFx0XHRcdHFiLndoZXJlKCdhZHMuZGF5T2ZXZWVrICYgOmRheU9mV2VlayA+IDAnLCB7IGRheU9mV2VlazogMSA8PCBuZXcgRGF0ZSgpLmdldERheSgpIH0pXG5cdFx0XHRcdFx0Lm9yV2hlcmUoJ2Fkcy5kYXlPZldlZWsgPSAwJyk7XG5cdFx0XHR9KSlcblx0XHRcdC5nZXRNYW55KCk7XG5cblx0XHQvLyDjgq/jg6njgqTjgqLjg7Pjg4jjga7miYvplpPjgpLmuJvjgonjgZnjgZ/jgoHjgYLjgonjgYvjgZjjgoFKU09O44Gr5aSJ5o+b44GX44Gm44GK44GPXG5cdFx0bGV0IGRlZmF1bHRMaWdodFRoZW1lID0gbnVsbDtcblx0XHRsZXQgZGVmYXVsdERhcmtUaGVtZSA9IG51bGw7XG5cdFx0aWYgKGluc3RhbmNlLmRlZmF1bHRMaWdodFRoZW1lKSB7XG5cdFx0XHR0cnkge1xuXHRcdFx0XHRkZWZhdWx0TGlnaHRUaGVtZSA9IEpTT04uc3RyaW5naWZ5KEpTT041LnBhcnNlKGluc3RhbmNlLmRlZmF1bHRMaWdodFRoZW1lKSk7XG5cdFx0XHR9IGNhdGNoIChfKSB7XG5cdFx0XHR9XG5cdFx0fVxuXHRcdGlmIChpbnN0YW5jZS5kZWZhdWx0RGFya1RoZW1lKSB7XG5cdFx0XHR0cnkge1xuXHRcdFx0XHRkZWZhdWx0RGFya1RoZW1lID0gSlNPTi5zdHJpbmdpZnkoSlNPTjUucGFyc2UoaW5zdGFuY2UuZGVmYXVsdERhcmtUaGVtZSkpO1xuXHRcdFx0fSBjYXRjaCAoXykge1xuXHRcdFx0fVxuXHRcdH1cblxuXHRcdGNvbnN0IHBhY2tlZDogUGFja2VkPCdNZXRhTGl0ZSc+ID0ge1xuXHRcdFx0bWFpbnRhaW5lck5hbWU6IGluc3RhbmNlLm1haW50YWluZXJOYW1lLFxuXHRcdFx0bWFpbnRhaW5lckVtYWlsOiBpbnN0YW5jZS5tYWludGFpbmVyRW1haWwsXG5cblx0XHRcdHZlcnNpb246IHRoaXMuY29uZmlnLnZlcnNpb24sXG5cdFx0XHRwcm92aWRlc1RhcmJhbGw6IHRoaXMuY29uZmlnLnB1Ymxpc2hUYXJiYWxsSW5zdGVhZE9mUHJvdmlkZVJlcG9zaXRvcnlVcmwsXG5cblx0XHRcdG5hbWU6IGluc3RhbmNlLm5hbWUsXG5cdFx0XHRzaG9ydE5hbWU6IGluc3RhbmNlLnNob3J0TmFtZSxcblx0XHRcdHVyaTogdGhpcy5jb25maWcudXJsLFxuXHRcdFx0ZGVzY3JpcHRpb246IGluc3RhbmNlLmRlc2NyaXB0aW9uLFxuXHRcdFx0bGFuZ3M6IGluc3RhbmNlLmxhbmdzLFxuXHRcdFx0dG9zVXJsOiBpbnN0YW5jZS50ZXJtc09mU2VydmljZVVybCxcblx0XHRcdHJlcG9zaXRvcnlVcmw6IGluc3RhbmNlLnJlcG9zaXRvcnlVcmwsXG5cdFx0XHRmZWVkYmFja1VybDogaW5zdGFuY2UuZmVlZGJhY2tVcmwsXG5cdFx0XHRpbXByZXNzdW1Vcmw6IGluc3RhbmNlLmltcHJlc3N1bVVybCxcblx0XHRcdHByaXZhY3lQb2xpY3lVcmw6IGluc3RhbmNlLnByaXZhY3lQb2xpY3lVcmwsXG5cdFx0XHRpbnF1aXJ5VXJsOiBpbnN0YW5jZS5pbnF1aXJ5VXJsLFxuXHRcdFx0ZGlzYWJsZVJlZ2lzdHJhdGlvbjogaW5zdGFuY2UuZGlzYWJsZVJlZ2lzdHJhdGlvbixcblx0XHRcdGVtYWlsUmVxdWlyZWRGb3JTaWdudXA6IGluc3RhbmNlLmVtYWlsUmVxdWlyZWRGb3JTaWdudXAsXG5cdFx0XHRlbmFibGVIY2FwdGNoYTogaW5zdGFuY2UuZW5hYmxlSGNhcHRjaGEsXG5cdFx0XHRoY2FwdGNoYVNpdGVLZXk6IGluc3RhbmNlLmhjYXB0Y2hhU2l0ZUtleSxcblx0XHRcdGVuYWJsZU1jYXB0Y2hhOiBpbnN0YW5jZS5lbmFibGVNY2FwdGNoYSxcblx0XHRcdG1jYXB0Y2hhU2l0ZUtleTogaW5zdGFuY2UubWNhcHRjaGFTaXRla2V5LFxuXHRcdFx0bWNhcHRjaGFJbnN0YW5jZVVybDogaW5zdGFuY2UubWNhcHRjaGFJbnN0YW5jZVVybCxcblx0XHRcdGVuYWJsZVJlY2FwdGNoYTogaW5zdGFuY2UuZW5hYmxlUmVjYXB0Y2hhLFxuXHRcdFx0cmVjYXB0Y2hhU2l0ZUtleTogaW5zdGFuY2UucmVjYXB0Y2hhU2l0ZUtleSxcblx0XHRcdGVuYWJsZVR1cm5zdGlsZTogaW5zdGFuY2UuZW5hYmxlVHVybnN0aWxlLFxuXHRcdFx0dHVybnN0aWxlU2l0ZUtleTogaW5zdGFuY2UudHVybnN0aWxlU2l0ZUtleSxcblx0XHRcdGVuYWJsZVRlc3RjYXB0Y2hhOiBpbnN0YW5jZS5lbmFibGVUZXN0Y2FwdGNoYSxcblx0XHRcdGdvb2dsZUFuYWx5dGljc01lYXN1cmVtZW50SWQ6IGluc3RhbmNlLmdvb2dsZUFuYWx5dGljc01lYXN1cmVtZW50SWQsXG5cdFx0XHRzd1B1YmxpY2tleTogaW5zdGFuY2Uuc3dQdWJsaWNLZXksXG5cdFx0XHR0aGVtZUNvbG9yOiBpbnN0YW5jZS50aGVtZUNvbG9yLFxuXHRcdFx0bWFzY290SW1hZ2VVcmw6IGluc3RhbmNlLm1hc2NvdEltYWdlVXJsID8/ICcvYXNzZXRzL2FpLnBuZycsXG5cdFx0XHRiYW5uZXJVcmw6IGluc3RhbmNlLmJhbm5lclVybCxcblx0XHRcdGluZm9JbWFnZVVybDogaW5zdGFuY2UuaW5mb0ltYWdlVXJsLFxuXHRcdFx0c2VydmVyRXJyb3JJbWFnZVVybDogaW5zdGFuY2Uuc2VydmVyRXJyb3JJbWFnZVVybCxcblx0XHRcdG5vdEZvdW5kSW1hZ2VVcmw6IGluc3RhbmNlLm5vdEZvdW5kSW1hZ2VVcmwsXG5cdFx0XHRpY29uVXJsOiBpbnN0YW5jZS5pY29uVXJsLFxuXHRcdFx0YmFja2dyb3VuZEltYWdlVXJsOiBpbnN0YW5jZS5iYWNrZ3JvdW5kSW1hZ2VVcmwsXG5cdFx0XHRsb2dvSW1hZ2VVcmw6IGluc3RhbmNlLmxvZ29JbWFnZVVybCxcblx0XHRcdG1heE5vdGVUZXh0TGVuZ3RoOiBNQVhfTk9URV9URVhUX0xFTkdUSCxcblx0XHRcdGRlZmF1bHRMaWdodFRoZW1lLFxuXHRcdFx0ZGVmYXVsdERhcmtUaGVtZSxcblx0XHRcdGNsaWVudE9wdGlvbnM6IGluc3RhbmNlLmNsaWVudE9wdGlvbnMsXG5cdFx0XHRhZHM6IGFkcy5tYXAoYWQgPT4gKHtcblx0XHRcdFx0aWQ6IGFkLmlkLFxuXHRcdFx0XHR1cmw6IGFkLnVybCxcblx0XHRcdFx0cGxhY2U6IGFkLnBsYWNlLFxuXHRcdFx0XHRyYXRpbzogYWQucmF0aW8sXG5cdFx0XHRcdGltYWdlVXJsOiBhZC5pbWFnZVVybCxcblx0XHRcdFx0ZGF5T2ZXZWVrOiBhZC5kYXlPZldlZWssXG5cdFx0XHRcdGlzU2Vuc2l0aXZlOiBhZC5pc1NlbnNpdGl2ZSA/IHRydWUgOiB1bmRlZmluZWQsXG5cdFx0XHR9KSksXG5cdFx0XHRub3Rlc1Blck9uZUFkOiBpbnN0YW5jZS5ub3Rlc1Blck9uZUFkLFxuXHRcdFx0ZW5hYmxlRW1haWw6IGluc3RhbmNlLmVuYWJsZUVtYWlsLFxuXHRcdFx0ZW5hYmxlU2VydmljZVdvcmtlcjogaW5zdGFuY2UuZW5hYmxlU2VydmljZVdvcmtlcixcblxuXHRcdFx0dHJhbnNsYXRvckF2YWlsYWJsZTogaW5zdGFuY2UuZGVlcGxBdXRoS2V5ICE9IG51bGwsXG5cblx0XHRcdHNlcnZlclJ1bGVzOiBpbnN0YW5jZS5zZXJ2ZXJSdWxlcyxcblxuXHRcdFx0cG9saWNpZXM6IHsgLi4uREVGQVVMVF9QT0xJQ0lFUywgLi4uaW5zdGFuY2UucG9saWNpZXMgfSxcblxuXHRcdFx0c2VudHJ5Rm9yRnJvbnRlbmQ6IHRoaXMuY29uZmlnLnNlbnRyeUZvckZyb250ZW5kID8/IG51bGwsXG5cdFx0XHRtZWRpYVByb3h5OiB0aGlzLmNvbmZpZy5tZWRpYVByb3h5LFxuXHRcdFx0ZW5hYmxlVXJsUHJldmlldzogaW5zdGFuY2UudXJsUHJldmlld0VuYWJsZWQsXG5cdFx0XHRub3RlU2VhcmNoYWJsZVNjb3BlOiAodGhpcy5jb25maWcubWVpbGlzZWFyY2ggPT0gbnVsbCB8fCB0aGlzLmNvbmZpZy5tZWlsaXNlYXJjaC5zY29wZSAhPT0gJ2xvY2FsJykgPyAnZ2xvYmFsJyA6ICdsb2NhbCcsXG5cdFx0XHRtYXhGaWxlU2l6ZTogdGhpcy5jb25maWcubWF4RmlsZVNpemUsXG5cdFx0XHRmZWRlcmF0aW9uOiB0aGlzLm1ldGEuZmVkZXJhdGlvbixcblx0XHR9O1xuXG5cdFx0cmV0dXJuIHBhY2tlZDtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgcGFja0RldGFpbGVkKG1ldGE/OiBNaU1ldGEpOiBQcm9taXNlPFBhY2tlZDwnTWV0YURldGFpbGVkJz4+IHtcblx0XHRsZXQgaW5zdGFuY2UgPSBtZXRhO1xuXG5cdFx0aWYgKCFpbnN0YW5jZSkge1xuXHRcdFx0aW5zdGFuY2UgPSB0aGlzLm1ldGE7XG5cdFx0fVxuXG5cdFx0Y29uc3QgcGFja2VkID0gYXdhaXQgdGhpcy5wYWNrKGluc3RhbmNlKTtcblxuXHRcdGNvbnN0IHByb3h5QWNjb3VudCA9IGF3YWl0IHRoaXMuc3lzdGVtQWNjb3VudFNlcnZpY2UuZmV0Y2goJ3Byb3h5Jyk7XG5cblx0XHRjb25zdCBwYWNrRGV0YWlsZWQ6IFBhY2tlZDwnTWV0YURldGFpbGVkJz4gPSB7XG5cdFx0XHQuLi5wYWNrZWQsXG5cdFx0XHRjYWNoZVJlbW90ZUZpbGVzOiBpbnN0YW5jZS5jYWNoZVJlbW90ZUZpbGVzLFxuXHRcdFx0Y2FjaGVSZW1vdGVTZW5zaXRpdmVGaWxlczogaW5zdGFuY2UuY2FjaGVSZW1vdGVTZW5zaXRpdmVGaWxlcyxcblx0XHRcdHJlcXVpcmVTZXR1cDogdGhpcy5tZXRhLnJvb3RVc2VySWQgPT0gbnVsbCxcblx0XHRcdHByb3h5QWNjb3VudE5hbWU6IHByb3h5QWNjb3VudC51c2VybmFtZSxcblx0XHRcdGZlYXR1cmVzOiB7XG5cdFx0XHRcdGxvY2FsVGltZWxpbmU6IGluc3RhbmNlLnBvbGljaWVzLmx0bEF2YWlsYWJsZSxcblx0XHRcdFx0Z2xvYmFsVGltZWxpbmU6IGluc3RhbmNlLnBvbGljaWVzLmd0bEF2YWlsYWJsZSxcblx0XHRcdFx0cmVnaXN0cmF0aW9uOiAhaW5zdGFuY2UuZGlzYWJsZVJlZ2lzdHJhdGlvbixcblx0XHRcdFx0ZW1haWxSZXF1aXJlZEZvclNpZ251cDogaW5zdGFuY2UuZW1haWxSZXF1aXJlZEZvclNpZ251cCxcblx0XHRcdFx0aGNhcHRjaGE6IGluc3RhbmNlLmVuYWJsZUhjYXB0Y2hhLFxuXHRcdFx0XHRyZWNhcHRjaGE6IGluc3RhbmNlLmVuYWJsZVJlY2FwdGNoYSxcblx0XHRcdFx0dHVybnN0aWxlOiBpbnN0YW5jZS5lbmFibGVUdXJuc3RpbGUsXG5cdFx0XHRcdG9iamVjdFN0b3JhZ2U6IGluc3RhbmNlLnVzZU9iamVjdFN0b3JhZ2UsXG5cdFx0XHRcdHNlcnZpY2VXb3JrZXI6IGluc3RhbmNlLmVuYWJsZVNlcnZpY2VXb3JrZXIsXG5cdFx0XHRcdG1pYXV0aDogdHJ1ZSxcblx0XHRcdH0sXG5cdFx0fTtcblxuXHRcdHJldHVybiBwYWNrRGV0YWlsZWQ7XG5cdH1cbn1cblxuIl0sIm5hbWVzIjpbIkJyYWNrZXRzIiwiSW5qZWN0IiwiSW5qZWN0YWJsZSIsIkpTT041IiwiTUFYX05PVEVfVEVYVF9MRU5HVEgiLCJiaW5kVGhpcyIsIlN5c3RlbUFjY291bnRTZXJ2aWNlIiwiREkiLCJERUZBVUxUX1BPTElDSUVTIiwiTWV0YUVudGl0eVNlcnZpY2UiLCJjb25maWciLCJtZXRhIiwiYWRzUmVwb3NpdG9yeSIsInN5c3RlbUFjY291bnRTZXJ2aWNlIiwicGFjayIsImluc3RhbmNlIiwiYWRzIiwiY3JlYXRlUXVlcnlCdWlsZGVyIiwid2hlcmUiLCJub3ciLCJEYXRlIiwiYW5kV2hlcmUiLCJxYiIsImRheU9mV2VlayIsImdldERheSIsIm9yV2hlcmUiLCJnZXRNYW55IiwiZGVmYXVsdExpZ2h0VGhlbWUiLCJkZWZhdWx0RGFya1RoZW1lIiwiSlNPTiIsInN0cmluZ2lmeSIsInBhcnNlIiwiXyIsInBhY2tlZCIsIm1haW50YWluZXJOYW1lIiwibWFpbnRhaW5lckVtYWlsIiwidmVyc2lvbiIsInByb3ZpZGVzVGFyYmFsbCIsInB1Ymxpc2hUYXJiYWxsSW5zdGVhZE9mUHJvdmlkZVJlcG9zaXRvcnlVcmwiLCJuYW1lIiwic2hvcnROYW1lIiwidXJpIiwidXJsIiwiZGVzY3JpcHRpb24iLCJsYW5ncyIsInRvc1VybCIsInRlcm1zT2ZTZXJ2aWNlVXJsIiwicmVwb3NpdG9yeVVybCIsImZlZWRiYWNrVXJsIiwiaW1wcmVzc3VtVXJsIiwicHJpdmFjeVBvbGljeVVybCIsImlucXVpcnlVcmwiLCJkaXNhYmxlUmVnaXN0cmF0aW9uIiwiZW1haWxSZXF1aXJlZEZvclNpZ251cCIsImVuYWJsZUhjYXB0Y2hhIiwiaGNhcHRjaGFTaXRlS2V5IiwiZW5hYmxlTWNhcHRjaGEiLCJtY2FwdGNoYVNpdGVLZXkiLCJtY2FwdGNoYVNpdGVrZXkiLCJtY2FwdGNoYUluc3RhbmNlVXJsIiwiZW5hYmxlUmVjYXB0Y2hhIiwicmVjYXB0Y2hhU2l0ZUtleSIsImVuYWJsZVR1cm5zdGlsZSIsInR1cm5zdGlsZVNpdGVLZXkiLCJlbmFibGVUZXN0Y2FwdGNoYSIsImdvb2dsZUFuYWx5dGljc01lYXN1cmVtZW50SWQiLCJzd1B1YmxpY2tleSIsInN3UHVibGljS2V5IiwidGhlbWVDb2xvciIsIm1hc2NvdEltYWdlVXJsIiwiYmFubmVyVXJsIiwiaW5mb0ltYWdlVXJsIiwic2VydmVyRXJyb3JJbWFnZVVybCIsIm5vdEZvdW5kSW1hZ2VVcmwiLCJpY29uVXJsIiwiYmFja2dyb3VuZEltYWdlVXJsIiwibG9nb0ltYWdlVXJsIiwibWF4Tm90ZVRleHRMZW5ndGgiLCJjbGllbnRPcHRpb25zIiwibWFwIiwiYWQiLCJpZCIsInBsYWNlIiwicmF0aW8iLCJpbWFnZVVybCIsImlzU2Vuc2l0aXZlIiwidW5kZWZpbmVkIiwibm90ZXNQZXJPbmVBZCIsImVuYWJsZUVtYWlsIiwiZW5hYmxlU2VydmljZVdvcmtlciIsInRyYW5zbGF0b3JBdmFpbGFibGUiLCJkZWVwbEF1dGhLZXkiLCJzZXJ2ZXJSdWxlcyIsInBvbGljaWVzIiwic2VudHJ5Rm9yRnJvbnRlbmQiLCJtZWRpYVByb3h5IiwiZW5hYmxlVXJsUHJldmlldyIsInVybFByZXZpZXdFbmFibGVkIiwibm90ZVNlYXJjaGFibGVTY29wZSIsIm1laWxpc2VhcmNoIiwic2NvcGUiLCJtYXhGaWxlU2l6ZSIsImZlZGVyYXRpb24iLCJwYWNrRGV0YWlsZWQiLCJwcm94eUFjY291bnQiLCJmZXRjaCIsImNhY2hlUmVtb3RlRmlsZXMiLCJjYWNoZVJlbW90ZVNlbnNpdGl2ZUZpbGVzIiwicmVxdWlyZVNldHVwIiwicm9vdFVzZXJJZCIsInByb3h5QWNjb3VudE5hbWUiLCJ1c2VybmFtZSIsImZlYXR1cmVzIiwibG9jYWxUaW1lbGluZSIsImx0bEF2YWlsYWJsZSIsImdsb2JhbFRpbWVsaW5lIiwiZ3RsQXZhaWxhYmxlIiwicmVnaXN0cmF0aW9uIiwiaGNhcHRjaGEiLCJyZWNhcHRjaGEiLCJ0dXJuc3RpbGUiLCJvYmplY3RTdG9yYWdlIiwidXNlT2JqZWN0U3RvcmFnZSIsInNlcnZpY2VXb3JrZXIiLCJtaWF1dGgiXSwibWFwcGluZ3MiOiI7Ozs7Ozs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBU0EsUUFBUSxRQUFRLFVBQVU7QUFDbkMsU0FBU0MsTUFBTSxFQUFFQyxVQUFVLFFBQVEsaUJBQWlCO0FBQ3BELE9BQU9DLFdBQVcsUUFBUTtBQUkxQixTQUFTQyxvQkFBb0IsUUFBUSxpQkFBYTtBQUNsRCxTQUFTQyxRQUFRLFFBQVEsc0JBQWtCO0FBQzNDLFNBQVNDLG9CQUFvQixRQUFRLDZCQUFpQztBQUV0RSxTQUFTQyxFQUFFLFFBQVEsc0JBQWtCO0FBQ3JDLFNBQVNDLGdCQUFnQixRQUFRLG9CQUF3QjtBQUd6RCxPQUFPLE1BQU1DOzs7OztJQUNaLFlBQ0MsQUFDUUMsTUFBYyxFQUV0QixBQUNRQyxJQUFZLEVBRXBCLEFBQ1FDLGFBQTRCLEVBRXBDLEFBQVFDLG9CQUEwQyxDQUNqRDthQVRPSCxTQUFBQTthQUdBQyxPQUFBQTthQUdBQyxnQkFBQUE7YUFFQUMsdUJBQUFBO0lBQ0w7SUFFSixNQUNhQyxLQUFLSCxJQUFhLEVBQStCO1FBQzdELElBQUlJLFdBQVdKO1FBRWYsSUFBSSxDQUFDSSxVQUFVO1lBQ2RBLFdBQVcsSUFBSSxDQUFDSixJQUFJO1FBQ3JCO1FBRUEsTUFBTUssTUFBTSxNQUFNLElBQUksQ0FBQ0osYUFBYSxDQUFDSyxrQkFBa0IsQ0FBQyxPQUN0REMsS0FBSyxDQUFDLHdCQUF3QjtZQUFFQyxLQUFLLElBQUlDO1FBQU8sR0FDaERDLFFBQVEsQ0FBQyx3QkFBd0I7WUFBRUYsS0FBSyxJQUFJQztRQUFPLEdBQ25EQyxRQUFRLENBQUMsSUFBSXJCLFNBQVNzQixDQUFBQTtZQUN0QixpQkFBaUI7WUFDakJBLEdBQUdKLEtBQUssQ0FBQyxrQ0FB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