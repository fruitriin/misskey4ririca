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
import { Endpoint } from "../../endpoint-base.js";
import { MetaService } from "../../../../core/MetaService.js";
import { DI } from "../../../../di-symbols.js";
import { DEFAULT_POLICIES } from "../../../../core/RoleService.js";
import { SystemAccountService } from "../../../../core/SystemAccountService.js";
export const meta = {
    tags: [
        'meta'
    ],
    requireCredential: true,
    requireAdmin: true,
    kind: 'read:admin:meta',
    res: {
        type: 'object',
        optional: false,
        nullable: false,
        properties: {
            cacheRemoteFiles: {
                type: 'boolean',
                optional: false,
                nullable: false
            },
            cacheRemoteSensitiveFiles: {
                type: 'boolean',
                optional: false,
                nullable: false
            },
            emailRequiredForSignup: {
                type: 'boolean',
                optional: false,
                nullable: false
            },
            enableHcaptcha: {
                type: 'boolean',
                optional: false,
                nullable: false
            },
            hcaptchaSiteKey: {
                type: 'string',
                optional: false,
                nullable: true
            },
            enableMcaptcha: {
                type: 'boolean',
                optional: false,
                nullable: false
            },
            mcaptchaSiteKey: {
                type: 'string',
                optional: false,
                nullable: true
            },
            mcaptchaInstanceUrl: {
                type: 'string',
                optional: false,
                nullable: true
            },
            enableRecaptcha: {
                type: 'boolean',
                optional: false,
                nullable: false
            },
            recaptchaSiteKey: {
                type: 'string',
                optional: false,
                nullable: true
            },
            enableTurnstile: {
                type: 'boolean',
                optional: false,
                nullable: false
            },
            turnstileSiteKey: {
                type: 'string',
                optional: false,
                nullable: true
            },
            enableTestcaptcha: {
                type: 'boolean',
                optional: false,
                nullable: false
            },
            googleAnalyticsMeasurementId: {
                type: 'string',
                optional: false,
                nullable: true
            },
            swPublickey: {
                type: 'string',
                optional: false,
                nullable: true
            },
            mascotImageUrl: {
                type: 'string',
                optional: false,
                nullable: true,
                default: '/assets/ai.png'
            },
            bannerUrl: {
                type: 'string',
                optional: false,
                nullable: true
            },
            serverErrorImageUrl: {
                type: 'string',
                optional: false,
                nullable: true
            },
            infoImageUrl: {
                type: 'string',
                optional: false,
                nullable: true
            },
            notFoundImageUrl: {
                type: 'string',
                optional: false,
                nullable: true
            },
            iconUrl: {
                type: 'string',
                optional: false,
                nullable: true
            },
            app192IconUrl: {
                type: 'string',
                optional: false,
                nullable: true
            },
            app512IconUrl: {
                type: 'string',
                optional: false,
                nullable: true
            },
            enableEmail: {
                type: 'boolean',
                optional: false,
                nullable: false
            },
            enableServiceWorker: {
                type: 'boolean',
                optional: false,
                nullable: false
            },
            translatorAvailable: {
                type: 'boolean',
                optional: false,
                nullable: false
            },
            silencedHosts: {
                type: 'array',
                optional: true,
                nullable: false,
                items: {
                    type: 'string',
                    optional: false,
                    nullable: false
                }
            },
            mediaSilencedHosts: {
                type: 'array',
                optional: false,
                nullable: false,
                items: {
                    type: 'string',
                    optional: false,
                    nullable: false
                }
            },
            pinnedUsers: {
                type: 'array',
                optional: false,
                nullable: false,
                items: {
                    type: 'string'
                }
            },
            hiddenTags: {
                type: 'array',
                optional: false,
                nullable: false,
                items: {
                    type: 'string'
                }
            },
            blockedHosts: {
                type: 'array',
                optional: false,
                nullable: false,
                items: {
                    type: 'string'
                }
            },
            sensitiveWords: {
                type: 'array',
                optional: false,
                nullable: false,
                items: {
                    type: 'string'
                }
            },
            prohibitedWords: {
                type: 'array',
                optional: false,
                nullable: false,
                items: {
                    type: 'string'
                }
            },
            prohibitedWordsForNameOfUser: {
                type: 'array',
                optional: false,
                nullable: false,
                items: {
                    type: 'string'
                }
            },
            bannedEmailDomains: {
                type: 'array',
                optional: true,
                nullable: false,
                items: {
                    type: 'string',
                    optional: false,
                    nullable: false
                }
            },
            preservedUsernames: {
                type: 'array',
                optional: false,
                nullable: false,
                items: {
                    type: 'string'
                }
            },
            hcaptchaSecretKey: {
                type: 'string',
                optional: false,
                nullable: true
            },
            mcaptchaSecretKey: {
                type: 'string',
                optional: false,
                nullable: true
            },
            recaptchaSecretKey: {
                type: 'string',
                optional: false,
                nullable: true
            },
            turnstileSecretKey: {
                type: 'string',
                optional: false,
                nullable: true
            },
            sensitiveMediaDetection: {
                type: 'string',
                optional: false,
                nullable: false,
                enum: [
                    'none',
                    'all',
                    'local',
                    'remote'
                ]
            },
            sensitiveMediaDetectionSensitivity: {
                type: 'string',
                optional: false,
                nullable: false,
                enum: [
                    'medium',
                    'low',
                    'high',
                    'veryLow',
                    'veryHigh'
                ]
            },
            setSensitiveFlagAutomatically: {
                type: 'boolean',
                optional: false,
                nullable: false
            },
            enableSensitiveMediaDetectionForVideos: {
                type: 'boolean',
                optional: false,
                nullable: false
            },
            proxyAccountId: {
                type: 'string',
                optional: false,
                nullable: false,
                format: 'id'
            },
            email: {
                type: 'string',
                optional: false,
                nullable: true
            },
            smtpSecure: {
                type: 'boolean',
                optional: false,
                nullable: false
            },
            smtpHost: {
                type: 'string',
                optional: false,
                nullable: true
            },
            smtpPort: {
                type: 'number',
                optional: false,
                nullable: true
            },
            smtpUser: {
                type: 'string',
                optional: false,
                nullable: true
            },
            smtpPass: {
                type: 'string',
                optional: false,
                nullable: true
            },
            swPrivateKey: {
                type: 'string',
                optional: false,
                nullable: true
            },
            useObjectStorage: {
                type: 'boolean',
                optional: false,
                nullable: false
            },
            objectStorageBaseUrl: {
                type: 'string',
                optional: false,
                nullable: true
            },
            objectStorageBucket: {
                type: 'string',
                optional: false,
                nullable: true
            },
            objectStoragePrefix: {
                type: 'string',
                optional: false,
                nullable: true
            },
            objectStorageEndpoint: {
                type: 'string',
                optional: false,
                nullable: true
            },
            objectStorageRegion: {
                type: 'string',
                optional: false,
                nullable: true
            },
            objectStoragePort: {
                type: 'number',
                optional: false,
                nullable: true
            },
            objectStorageAccessKey: {
                type: 'string',
                optional: false,
                nullable: true
            },
            objectStorageSecretKey: {
                type: 'string',
                optional: false,
                nullable: true
            },
            objectStorageUseSSL: {
                type: 'boolean',
                optional: false,
                nullable: false
            },
            objectStorageUseProxy: {
                type: 'boolean',
                optional: false,
                nullable: false
            },
            objectStorageSetPublicRead: {
                type: 'boolean',
                optional: false,
                nullable: false
            },
            enableIpLogging: {
                type: 'boolean',
                optional: false,
                nullable: false
            },
            enableActiveEmailValidation: {
                type: 'boolean',
                optional: false,
                nullable: false
            },
            enableVerifymailApi: {
                type: 'boolean',
                optional: false,
                nullable: false
            },
            verifymailAuthKey: {
                type: 'string',
                optional: false,
                nullable: true
            },
            enableTruemailApi: {
                type: 'boolean',
                optional: false,
                nullable: false
            },
            truemailInstance: {
                type: 'string',
                optional: false,
                nullable: true
            },
            truemailAuthKey: {
                type: 'string',
                optional: false,
                nullable: true
            },
            enableChartsForRemoteUser: {
                type: 'boolean',
                optional: false,
                nullable: false
            },
            enableChartsForFederatedInstances: {
                type: 'boolean',
                optional: false,
                nullable: false
            },
            enableStatsForFederatedInstances: {
                type: 'boolean',
                optional: false,
                nullable: false
            },
            enableServerMachineStats: {
                type: 'boolean',
                optional: false,
                nullable: false
            },
            enableIdenticonGeneration: {
                type: 'boolean',
                optional: false,
                nullable: false
            },
            manifestJsonOverride: {
                type: 'string',
                optional: false,
                nullable: false
            },
            policies: {
                type: 'object',
                optional: false,
                nullable: false
            },
            enableFanoutTimeline: {
                type: 'boolean',
                optional: false,
                nullable: false
            },
            enableFanoutTimelineDbFallback: {
                type: 'boolean',
                optional: false,
                nullable: false
            },
            perLocalUserUserTimelineCacheMax: {
                type: 'number',
                optional: false,
                nullable: false
            },
            perRemoteUserUserTimelineCacheMax: {
                type: 'number',
                optional: false,
                nullable: false
            },
            perUserHomeTimelineCacheMax: {
                type: 'number',
                optional: false,
                nullable: false
            },
            perUserListTimelineCacheMax: {
                type: 'number',
                optional: false,
                nullable: false
            },
            enableReactionsBuffering: {
                type: 'boolean',
                optional: false,
                nullable: false
            },
            notesPerOneAd: {
                type: 'number',
                optional: false,
                nullable: false
            },
            backgroundImageUrl: {
                type: 'string',
                optional: false,
                nullable: true
            },
            deeplAuthKey: {
                type: 'string',
                optional: false,
                nullable: true
            },
            deeplIsPro: {
                type: 'boolean',
                optional: false,
                nullable: false
            },
            defaultDarkTheme: {
                type: 'string',
                optional: false,
                nullable: true
            },
            defaultLightTheme: {
                type: 'string',
                optional: false,
                nullable: true
            },
            clientOptions: {
                ref: 'MetaClientOptions'
            },
            description: {
                type: 'string',
                optional: false,
                nullable: true
            },
            disableRegistration: {
                type: 'boolean',
                optional: false,
                nullable: false
            },
            impressumUrl: {
                type: 'string',
                optional: false,
                nullable: true
            },
            maintainerEmail: {
                type: 'string',
                optional: false,
                nullable: true
            },
            maintainerName: {
                type: 'string',
                optional: false,
                nullable: true
            },
            name: {
                type: 'string',
                optional: false,
                nullable: true
            },
            shortName: {
                type: 'string',
                optional: false,
                nullable: true
            },
            objectStorageS3ForcePathStyle: {
                type: 'boolean',
                optional: false,
                nullable: false
            },
            privacyPolicyUrl: {
                type: 'string',
                optional: false,
                nullable: true
            },
            inquiryUrl: {
                type: 'string',
                optional: false,
                nullable: true
            },
            repositoryUrl: {
                type: 'string',
                optional: false,
                nullable: true
            },
            feedbackUrl: {
                type: 'string',
                optional: false,
                nullable: true
            },
            summalyProxy: {
                type: 'string',
                optional: false,
                nullable: true,
                deprecated: true,
                description: '[Deprecated] Use "urlPreviewSummaryProxyUrl" instead.'
            },
            themeColor: {
                type: 'string',
                optional: false,
                nullable: true
            },
            tosUrl: {
                type: 'string',
                optional: false,
                nullable: true
            },
            uri: {
                type: 'string',
                optional: false,
                nullable: false
            },
            version: {
                type: 'string',
                optional: false,
                nullable: false
            },
            urlPreviewEnabled: {
                type: 'boolean',
                optional: false,
                nullable: false
            },
            urlPreviewAllowRedirect: {
                type: 'boolean',
                optional: false,
                nullable: false
            },
            urlPreviewTimeout: {
                type: 'number',
                optional: false,
                nullable: false
            },
            urlPreviewMaximumContentLength: {
                type: 'number',
                optional: false,
                nullable: false
            },
            urlPreviewRequireContentLength: {
                type: 'boolean',
                optional: false,
                nullable: false
            },
            urlPreviewUserAgent: {
                type: 'string',
                optional: false,
                nullable: true
            },
            urlPreviewSummaryProxyUrl: {
                type: 'string',
                optional: false,
                nullable: true
            },
            federation: {
                type: 'string',
                enum: [
                    'all',
                    'specified',
                    'none'
                ],
                optional: false,
                nullable: false
            },
            federationHosts: {
                type: 'array',
                optional: false,
                nullable: false,
                items: {
                    type: 'string',
                    optional: false,
                    nullable: false
                }
            },
            deliverSuspendedSoftware: {
                type: 'array',
                optional: false,
                nullable: false,
                items: {
                    type: 'object',
                    optional: false,
                    nullable: false,
                    properties: {
                        software: {
                            type: 'string',
                            optional: false,
                            nullable: false
                        },
                        versionRange: {
                            type: 'string',
                            optional: false,
                            nullable: false
                        }
                    }
                }
            },
            singleUserMode: {
                type: 'boolean',
                optional: false,
                nullable: false
            },
            ugcVisibilityForVisitor: {
                type: 'string',
                enum: [
                    'all',
                    'local',
                    'none'
                ],
                optional: false,
                nullable: false
            },
            proxyRemoteFiles: {
                type: 'boolean',
                optional: false,
                nullable: false
            },
            signToActivityPubGet: {
                type: 'boolean',
                optional: false,
                nullable: false
            },
            allowExternalApRedirect: {
                type: 'boolean',
                optional: false,
                nullable: false
            },
            enableRemoteNotesCleaning: {
                type: 'boolean',
                optional: false,
                nullable: false
            },
            remoteNotesCleaningExpiryDaysForEachNotes: {
                type: 'number',
                optional: false,
                nullable: false
            },
            remoteNotesCleaningMaxProcessingDurationInMinutes: {
                type: 'number',
                optional: false,
                nullable: false
            },
            showRoleBadgesOfRemoteUsers: {
                type: 'boolean',
                optional: false,
                nullable: false
            }
        }
    }
};
export const paramDef = {
    type: 'object',
    properties: {},
    required: []
};
export default class _class extends Endpoint {
    config;
    metaService;
    systemAccountService;
    constructor(config, metaService, systemAccountService){
        super(meta, paramDef, async ()=>{
            const instance = await this.metaService.fetch(true);
            const proxy = await this.systemAccountService.fetch('proxy');
            return {
                maintainerName: instance.maintainerName,
                maintainerEmail: instance.maintainerEmail,
                version: this.config.version,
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
                mascotImageUrl: instance.mascotImageUrl,
                bannerUrl: instance.bannerUrl,
                serverErrorImageUrl: instance.serverErrorImageUrl,
                notFoundImageUrl: instance.notFoundImageUrl,
                infoImageUrl: instance.infoImageUrl,
                iconUrl: instance.iconUrl,
                app192IconUrl: instance.app192IconUrl,
                app512IconUrl: instance.app512IconUrl,
                backgroundImageUrl: instance.backgroundImageUrl,
                logoImageUrl: instance.logoImageUrl,
                defaultLightTheme: instance.defaultLightTheme,
                defaultDarkTheme: instance.defaultDarkTheme,
                clientOptions: instance.clientOptions,
                enableEmail: instance.enableEmail,
                enableServiceWorker: instance.enableServiceWorker,
                translatorAvailable: instance.deeplAuthKey != null,
                cacheRemoteFiles: instance.cacheRemoteFiles,
                cacheRemoteSensitiveFiles: instance.cacheRemoteSensitiveFiles,
                pinnedUsers: instance.pinnedUsers,
                hiddenTags: instance.hiddenTags,
                blockedHosts: instance.blockedHosts,
                silencedHosts: instance.silencedHosts,
                mediaSilencedHosts: instance.mediaSilencedHosts,
                sensitiveWords: instance.sensitiveWords,
                prohibitedWords: instance.prohibitedWords,
                prohibitedWordsForNameOfUser: instance.prohibitedWordsForNameOfUser,
                preservedUsernames: instance.preservedUsernames,
                hcaptchaSecretKey: instance.hcaptchaSecretKey,
                mcaptchaSecretKey: instance.mcaptchaSecretKey,
                recaptchaSecretKey: instance.recaptchaSecretKey,
                turnstileSecretKey: instance.turnstileSecretKey,
                sensitiveMediaDetection: instance.sensitiveMediaDetection,
                sensitiveMediaDetectionSensitivity: instance.sensitiveMediaDetectionSensitivity,
                setSensitiveFlagAutomatically: instance.setSensitiveFlagAutomatically,
                enableSensitiveMediaDetectionForVideos: instance.enableSensitiveMediaDetectionForVideos,
                proxyAccountId: proxy.id,
                email: instance.email,
                smtpSecure: instance.smtpSecure,
                smtpHost: instance.smtpHost,
                smtpPort: instance.smtpPort,
                smtpUser: instance.smtpUser,
                smtpPass: instance.smtpPass,
                swPrivateKey: instance.swPrivateKey,
                useObjectStorage: instance.useObjectStorage,
                objectStorageBaseUrl: instance.objectStorageBaseUrl,
                objectStorageBucket: instance.objectStorageBucket,
                objectStoragePrefix: instance.objectStoragePrefix,
                objectStorageEndpoint: instance.objectStorageEndpoint,
                objectStorageRegion: instance.objectStorageRegion,
                objectStoragePort: instance.objectStoragePort,
                objectStorageAccessKey: instance.objectStorageAccessKey,
                objectStorageSecretKey: instance.objectStorageSecretKey,
                objectStorageUseSSL: instance.objectStorageUseSSL,
                objectStorageUseProxy: instance.objectStorageUseProxy,
                objectStorageSetPublicRead: instance.objectStorageSetPublicRead,
                objectStorageS3ForcePathStyle: instance.objectStorageS3ForcePathStyle,
                deeplAuthKey: instance.deeplAuthKey,
                deeplIsPro: instance.deeplIsPro,
                enableIpLogging: instance.enableIpLogging,
                enableActiveEmailValidation: instance.enableActiveEmailValidation,
                enableVerifymailApi: instance.enableVerifymailApi,
                verifymailAuthKey: instance.verifymailAuthKey,
                enableTruemailApi: instance.enableTruemailApi,
                truemailInstance: instance.truemailInstance,
                truemailAuthKey: instance.truemailAuthKey,
                enableChartsForRemoteUser: instance.enableChartsForRemoteUser,
                enableChartsForFederatedInstances: instance.enableChartsForFederatedInstances,
                enableStatsForFederatedInstances: instance.enableStatsForFederatedInstances,
                enableServerMachineStats: instance.enableServerMachineStats,
                enableIdenticonGeneration: instance.enableIdenticonGeneration,
                bannedEmailDomains: instance.bannedEmailDomains,
                policies: {
                    ...DEFAULT_POLICIES,
                    ...instance.policies
                },
                manifestJsonOverride: instance.manifestJsonOverride,
                enableFanoutTimeline: instance.enableFanoutTimeline,
                enableFanoutTimelineDbFallback: instance.enableFanoutTimelineDbFallback,
                perLocalUserUserTimelineCacheMax: instance.perLocalUserUserTimelineCacheMax,
                perRemoteUserUserTimelineCacheMax: instance.perRemoteUserUserTimelineCacheMax,
                perUserHomeTimelineCacheMax: instance.perUserHomeTimelineCacheMax,
                perUserListTimelineCacheMax: instance.perUserListTimelineCacheMax,
                enableReactionsBuffering: instance.enableReactionsBuffering,
                notesPerOneAd: instance.notesPerOneAd,
                summalyProxy: instance.urlPreviewSummaryProxyUrl,
                urlPreviewEnabled: instance.urlPreviewEnabled,
                urlPreviewAllowRedirect: instance.urlPreviewAllowRedirect,
                urlPreviewTimeout: instance.urlPreviewTimeout,
                urlPreviewMaximumContentLength: instance.urlPreviewMaximumContentLength,
                urlPreviewRequireContentLength: instance.urlPreviewRequireContentLength,
                urlPreviewUserAgent: instance.urlPreviewUserAgent,
                urlPreviewSummaryProxyUrl: instance.urlPreviewSummaryProxyUrl,
                federation: instance.federation,
                federationHosts: instance.federationHosts,
                deliverSuspendedSoftware: instance.deliverSuspendedSoftware,
                singleUserMode: instance.singleUserMode,
                ugcVisibilityForVisitor: instance.ugcVisibilityForVisitor,
                proxyRemoteFiles: instance.proxyRemoteFiles,
                signToActivityPubGet: instance.signToActivityPubGet,
                allowExternalApRedirect: instance.allowExternalApRedirect,
                enableRemoteNotesCleaning: instance.enableRemoteNotesCleaning,
                remoteNotesCleaningExpiryDaysForEachNotes: instance.remoteNotesCleaningExpiryDaysForEachNotes,
                remoteNotesCleaningMaxProcessingDurationInMinutes: instance.remoteNotesCleaningMaxProcessingDurationInMinutes,
                showRoleBadgesOfRemoteUsers: instance.showRoleBadgesOfRemoteUsers
            };
        }), this.config = config, this.metaService = metaService, this.systemAccountService = systemAccountService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.config)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof Config === "undefined" ? Object : Config,
        typeof MetaService === "undefined" ? Object : MetaService,
        typeof SystemAccountService === "undefined" ? Object : SystemAccountService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9hZG1pbi9tZXRhLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBJbmplY3QsIEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgeyBFbmRwb2ludCB9IGZyb20gJ0Avc2VydmVyL2FwaS9lbmRwb2ludC1iYXNlLmpzJztcbmltcG9ydCB7IE1ldGFTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL01ldGFTZXJ2aWNlLmpzJztcbmltcG9ydCB0eXBlIHsgQ29uZmlnIH0gZnJvbSAnQC9jb25maWcuanMnO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuaW1wb3J0IHsgREVGQVVMVF9QT0xJQ0lFUyB9IGZyb20gJ0AvY29yZS9Sb2xlU2VydmljZS5qcyc7XG5pbXBvcnQgeyBTeXN0ZW1BY2NvdW50U2VydmljZSB9IGZyb20gJ0AvY29yZS9TeXN0ZW1BY2NvdW50U2VydmljZS5qcyc7XG5cbmV4cG9ydCBjb25zdCBtZXRhID0ge1xuXHR0YWdzOiBbJ21ldGEnXSxcblxuXHRyZXF1aXJlQ3JlZGVudGlhbDogdHJ1ZSxcblx0cmVxdWlyZUFkbWluOiB0cnVlLFxuXHRraW5kOiAncmVhZDphZG1pbjptZXRhJyxcblxuXHRyZXM6IHtcblx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRwcm9wZXJ0aWVzOiB7XG5cdFx0XHRjYWNoZVJlbW90ZUZpbGVzOiB7XG5cdFx0XHRcdHR5cGU6ICdib29sZWFuJyxcblx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHR9LFxuXHRcdFx0Y2FjaGVSZW1vdGVTZW5zaXRpdmVGaWxlczoge1xuXHRcdFx0XHR0eXBlOiAnYm9vbGVhbicsXG5cdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0fSxcblx0XHRcdGVtYWlsUmVxdWlyZWRGb3JTaWdudXA6IHtcblx0XHRcdFx0dHlwZTogJ2Jvb2xlYW4nLFxuXHRcdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdH0sXG5cdFx0XHRlbmFibGVIY2FwdGNoYToge1xuXHRcdFx0XHR0eXBlOiAnYm9vbGVhbicsXG5cdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0fSxcblx0XHRcdGhjYXB0Y2hhU2l0ZUtleToge1xuXHRcdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogdHJ1ZSxcblx0XHRcdH0sXG5cdFx0XHRlbmFibGVNY2FwdGNoYToge1xuXHRcdFx0XHR0eXBlOiAnYm9vbGVhbicsXG5cdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0fSxcblx0XHRcdG1jYXB0Y2hhU2l0ZUtleToge1xuXHRcdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogdHJ1ZSxcblx0XHRcdH0sXG5cdFx0XHRtY2FwdGNoYUluc3RhbmNlVXJsOiB7XG5cdFx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiB0cnVlLFxuXHRcdFx0fSxcblx0XHRcdGVuYWJsZVJlY2FwdGNoYToge1xuXHRcdFx0XHR0eXBlOiAnYm9vbGVhbicsXG5cdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0fSxcblx0XHRcdHJlY2FwdGNoYVNpdGVLZXk6IHtcblx0XHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IHRydWUsXG5cdFx0XHR9LFxuXHRcdFx0ZW5hYmxlVHVybnN0aWxlOiB7XG5cdFx0XHRcdHR5cGU6ICdib29sZWFuJyxcblx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHR9LFxuXHRcdFx0dHVybnN0aWxlU2l0ZUtleToge1xuXHRcdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogdHJ1ZSxcblx0XHRcdH0sXG5cdFx0XHRlbmFibGVUZXN0Y2FwdGNoYToge1xuXHRcdFx0XHR0eXBlOiAnYm9vbGVhbicsXG5cdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0fSxcblx0XHRcdGdvb2dsZUFuYWx5dGljc01lYXN1cmVtZW50SWQ6IHtcblx0XHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IHRydWUsXG5cdFx0XHR9LFxuXHRcdFx0c3dQdWJsaWNrZXk6IHtcblx0XHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IHRydWUsXG5cdFx0XHR9LFxuXHRcdFx0bWFzY290SW1hZ2VVcmw6IHtcblx0XHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IHRydWUsXG5cdFx0XHRcdGRlZmF1bHQ6ICcvYXNzZXRzL2FpLnBuZycsXG5cdFx0XHR9LFxuXHRcdFx0YmFubmVyVXJsOiB7XG5cdFx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiB0cnVlLFxuXHRcdFx0fSxcblx0XHRcdHNlcnZlckVycm9ySW1hZ2VVcmw6IHtcblx0XHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IHRydWUsXG5cdFx0XHR9LFxuXHRcdFx0aW5mb0ltYWdlVXJsOiB7XG5cdFx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiB0cnVlLFxuXHRcdFx0fSxcblx0XHRcdG5vdEZvdW5kSW1hZ2VVcmw6IHtcblx0XHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IHRydWUsXG5cdFx0XHR9LFxuXHRcdFx0aWNvblVybDoge1xuXHRcdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogdHJ1ZSxcblx0XHRcdH0sXG5cdFx0XHRhcHAxOTJJY29uVXJsOiB7XG5cdFx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiB0cnVlLFxuXHRcdFx0fSxcblx0XHRcdGFwcDUxMkljb25Vcmw6IHtcblx0XHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IHRydWUsXG5cdFx0XHR9LFxuXHRcdFx0ZW5hYmxlRW1haWw6IHtcblx0XHRcdFx0dHlwZTogJ2Jvb2xlYW4nLFxuXHRcdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdH0sXG5cdFx0XHRlbmFibGVTZXJ2aWNlV29ya2VyOiB7XG5cdFx0XHRcdHR5cGU6ICdib29sZWFuJyxcblx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHR9LFxuXHRcdFx0dHJhbnNsYXRvckF2YWlsYWJsZToge1xuXHRcdFx0XHR0eXBlOiAnYm9vbGVhbicsXG5cdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0fSxcblx0XHRcdHNpbGVuY2VkSG9zdHM6IHtcblx0XHRcdFx0dHlwZTogJ2FycmF5Jyxcblx0XHRcdFx0b3B0aW9uYWw6IHRydWUsXG5cdFx0XHRcdG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdFx0aXRlbXM6IHtcblx0XHRcdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdFx0XHRvcHRpb25hbDogZmFsc2UsXG5cdFx0XHRcdFx0bnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0XHR9LFxuXHRcdFx0fSxcblx0XHRcdG1lZGlhU2lsZW5jZWRIb3N0czoge1xuXHRcdFx0XHR0eXBlOiAnYXJyYXknLFxuXHRcdFx0XHRvcHRpb25hbDogZmFsc2UsXG5cdFx0XHRcdG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdFx0aXRlbXM6IHtcblx0XHRcdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdFx0XHRvcHRpb25hbDogZmFsc2UsXG5cdFx0XHRcdFx0bnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0XHR9LFxuXHRcdFx0fSxcblx0XHRcdHBpbm5lZFVzZXJzOiB7XG5cdFx0XHRcdHR5cGU6ICdhcnJheScsXG5cdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0XHRpdGVtczoge1xuXHRcdFx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0XHR9LFxuXHRcdFx0fSxcblx0XHRcdGhpZGRlblRhZ3M6IHtcblx0XHRcdFx0dHlwZTogJ2FycmF5Jyxcblx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRcdGl0ZW1zOiB7XG5cdFx0XHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRcdH0sXG5cdFx0XHR9LFxuXHRcdFx0YmxvY2tlZEhvc3RzOiB7XG5cdFx0XHRcdHR5cGU6ICdhcnJheScsXG5cdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0XHRpdGVtczoge1xuXHRcdFx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0XHR9LFxuXHRcdFx0fSxcblx0XHRcdHNlbnNpdGl2ZVdvcmRzOiB7XG5cdFx0XHRcdHR5cGU6ICdhcnJheScsXG5cdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0XHRpdGVtczoge1xuXHRcdFx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0XHR9LFxuXHRcdFx0fSxcblx0XHRcdHByb2hpYml0ZWRXb3Jkczoge1xuXHRcdFx0XHR0eXBlOiAnYXJyYXknLFxuXHRcdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdFx0aXRlbXM6IHtcblx0XHRcdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdFx0fSxcblx0XHRcdH0sXG5cdFx0XHRwcm9oaWJpdGVkV29yZHNGb3JOYW1lT2ZVc2VyOiB7XG5cdFx0XHRcdHR5cGU6ICdhcnJheScsXG5cdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0XHRpdGVtczoge1xuXHRcdFx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0XHR9LFxuXHRcdFx0fSxcblx0XHRcdGJhbm5lZEVtYWlsRG9tYWluczoge1xuXHRcdFx0XHR0eXBlOiAnYXJyYXknLFxuXHRcdFx0XHRvcHRpb25hbDogdHJ1ZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0XHRpdGVtczoge1xuXHRcdFx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0XHR9LFxuXHRcdFx0fSxcblx0XHRcdHByZXNlcnZlZFVzZXJuYW1lczoge1xuXHRcdFx0XHR0eXBlOiAnYXJyYXknLFxuXHRcdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdFx0aXRlbXM6IHtcblx0XHRcdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdFx0fSxcblx0XHRcdH0sXG5cdFx0XHRoY2FwdGNoYVNlY3JldEtleToge1xuXHRcdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogdHJ1ZSxcblx0XHRcdH0sXG5cdFx0XHRtY2FwdGNoYVNlY3JldEtleToge1xuXHRcdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogdHJ1ZSxcblx0XHRcdH0sXG5cdFx0XHRyZWNhcHRjaGFTZWNyZXRLZXk6IHtcblx0XHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IHRydWUsXG5cdFx0XHR9LFxuXHRcdFx0dHVybnN0aWxlU2VjcmV0S2V5OiB7XG5cdFx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiB0cnVlLFxuXHRcdFx0fSxcblx0XHRcdHNlbnNpdGl2ZU1lZGlhRGV0ZWN0aW9uOiB7XG5cdFx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdFx0ZW51bTogWydub25lJywgJ2FsbCcsICdsb2NhbCcsICdyZW1vdGUnXSxcblx0XHRcdH0sXG5cdFx0XHRzZW5zaXRpdmVNZWRpYURldGVjdGlvblNlbnNpdGl2aXR5OiB7XG5cdFx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdFx0ZW51bTogWydtZWRpdW0nLCAnbG93JywgJ2hpZ2gnLCAndmVyeUxvdycsICd2ZXJ5SGlnaCddLFxuXHRcdFx0fSxcblx0XHRcdHNldFNlbnNpdGl2ZUZsYWdBdXRvbWF0aWNhbGx5OiB7XG5cdFx0XHRcdHR5cGU6ICdib29sZWFuJyxcblx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHR9LFxuXHRcdFx0ZW5hYmxlU2Vuc2l0aXZlTWVkaWFEZXRlY3Rpb25Gb3JWaWRlb3M6IHtcblx0XHRcdFx0dHlwZTogJ2Jvb2xlYW4nLFxuXHRcdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdH0sXG5cdFx0XHRwcm94eUFjY291bnRJZDoge1xuXHRcdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRcdGZvcm1hdDogJ2lkJyxcblx0XHRcdH0sXG5cdFx0XHRlbWFpbDoge1xuXHRcdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogdHJ1ZSxcblx0XHRcdH0sXG5cdFx0XHRzbXRwU2VjdXJlOiB7XG5cdFx0XHRcdHR5cGU6ICdib29sZWFuJyxcblx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHR9LFxuXHRcdFx0c210cEhvc3Q6IHtcblx0XHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IHRydWUsXG5cdFx0XHR9LFxuXHRcdFx0c210cFBvcnQ6IHtcblx0XHRcdFx0dHlwZTogJ251bWJlcicsXG5cdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IHRydWUsXG5cdFx0XHR9LFxuXHRcdFx0c210cFVzZXI6IHtcblx0XHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IHRydWUsXG5cdFx0XHR9LFxuXHRcdFx0c210cFBhc3M6IHtcblx0XHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IHRydWUsXG5cdFx0XHR9LFxuXHRcdFx0c3dQcml2YXRlS2V5OiB7XG5cdFx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiB0cnVlLFxuXHRcdFx0fSxcblx0XHRcdHVzZU9iamVjdFN0b3JhZ2U6IHtcblx0XHRcdFx0dHlwZTogJ2Jvb2xlYW4nLFxuXHRcdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdH0sXG5cdFx0XHRvYmplY3RTdG9yYWdlQmFzZVVybDoge1xuXHRcdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogdHJ1ZSxcblx0XHRcdH0sXG5cdFx0XHRvYmplY3RTdG9yYWdlQnVja2V0OiB7XG5cdFx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiB0cnVlLFxuXHRcdFx0fSxcblx0XHRcdG9iamVjdFN0b3JhZ2VQcmVmaXg6IHtcblx0XHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IHRydWUsXG5cdFx0XHR9LFxuXHRcdFx0b2JqZWN0U3RvcmFnZUVuZHBvaW50OiB7XG5cdFx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiB0cnVlLFxuXHRcdFx0fSxcblx0XHRcdG9iamVjdFN0b3JhZ2VSZWdpb246IHtcblx0XHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IHRydWUsXG5cdFx0XHR9LFxuXHRcdFx0b2JqZWN0U3RvcmFnZVBvcnQ6IHtcblx0XHRcdFx0dHlwZTogJ251bWJlcicsXG5cdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IHRydWUsXG5cdFx0XHR9LFxuXHRcdFx0b2JqZWN0U3RvcmFnZUFjY2Vzc0tleToge1xuXHRcdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogdHJ1ZSxcblx0XHRcdH0sXG5cdFx0XHRvYmplY3RTdG9yYWdlU2VjcmV0S2V5OiB7XG5cdFx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiB0cnVlLFxuXHRcdFx0fSxcblx0XHRcdG9iamVjdFN0b3JhZ2VVc2VTU0w6IHtcblx0XHRcdFx0dHlwZTogJ2Jvb2xlYW4nLFxuXHRcdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdH0sXG5cdFx0XHRvYmplY3RTdG9yYWdlVXNlUHJveHk6IHtcblx0XHRcdFx0dHlwZTogJ2Jvb2xlYW4nLFxuXHRcdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdH0sXG5cdFx0XHRvYmplY3RTdG9yYWdlU2V0UHVibGljUmVhZDoge1xuXHRcdFx0XHR0eXBlOiAnYm9vbGVhbicsXG5cdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0fSxcblx0XHRcdGVuYWJsZUlwTG9nZ2luZzoge1xuXHRcdFx0XHR0eXBlOiAnYm9vbGVhbicsXG5cdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0fSxcblx0XHRcdGVuYWJsZUFjdGl2ZUVtYWlsVmFsaWRhdGlvbjoge1xuXHRcdFx0XHR0eXBlOiAnYm9vbGVhbicsXG5cdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0fSxcblx0XHRcdGVuYWJsZVZlcmlmeW1haWxBcGk6IHtcblx0XHRcdFx0dHlwZTogJ2Jvb2xlYW4nLFxuXHRcdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdH0sXG5cdFx0XHR2ZXJpZnltYWlsQXV0aEtleToge1xuXHRcdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogdHJ1ZSxcblx0XHRcdH0sXG5cdFx0XHRlbmFibGVUcnVlbWFpbEFwaToge1xuXHRcdFx0XHR0eXBlOiAnYm9vbGVhbicsXG5cdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0fSxcblx0XHRcdHRydWVtYWlsSW5zdGFuY2U6IHtcblx0XHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IHRydWUsXG5cdFx0XHR9LFxuXHRcdFx0dHJ1ZW1haWxBdXRoS2V5OiB7XG5cdFx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiB0cnVlLFxuXHRcdFx0fSxcblx0XHRcdGVuYWJsZUNoYXJ0c0ZvclJlbW90ZVVzZXI6IHtcblx0XHRcdFx0dHlwZTogJ2Jvb2xlYW4nLFxuXHRcdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdH0sXG5cdFx0XHRlbmFibGVDaGFydHNGb3JGZWRlcmF0ZWRJbnN0YW5jZXM6IHtcblx0XHRcdFx0dHlwZTogJ2Jvb2xlYW4nLFxuXHRcdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdH0sXG5cdFx0XHRlbmFibGVTdGF0c0ZvckZlZGVyYXRlZEluc3RhbmNlczoge1xuXHRcdFx0XHR0eXBlOiAnYm9vbGVhbicsXG5cdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0fSxcblx0XHRcdGVuYWJsZVNlcnZlck1hY2hpbmVTdGF0czoge1xuXHRcdFx0XHR0eXBlOiAnYm9vbGVhbicsXG5cdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0fSxcblx0XHRcdGVuYWJsZUlkZW50aWNvbkdlbmVyYXRpb246IHtcblx0XHRcdFx0dHlwZTogJ2Jvb2xlYW4nLFxuXHRcdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdH0sXG5cdFx0XHRtYW5pZmVzdEpzb25PdmVycmlkZToge1xuXHRcdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHR9LFxuXHRcdFx0cG9saWNpZXM6IHtcblx0XHRcdFx0dHlwZTogJ29iamVjdCcsXG5cdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0fSxcblx0XHRcdGVuYWJsZUZhbm91dFRpbWVsaW5lOiB7XG5cdFx0XHRcdHR5cGU6ICdib29sZWFuJyxcblx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHR9LFxuXHRcdFx0ZW5hYmxlRmFub3V0VGltZWxpbmVEYkZhbGxiYWNrOiB7XG5cdFx0XHRcdHR5cGU6ICdib29sZWFuJyxcblx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHR9LFxuXHRcdFx0cGVyTG9jYWxVc2VyVXNlclRpbWVsaW5lQ2FjaGVNYXg6IHtcblx0XHRcdFx0dHlwZTogJ251bWJlcicsXG5cdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0fSxcblx0XHRcdHBlclJlbW90ZVVzZXJVc2VyVGltZWxpbmVDYWNoZU1heDoge1xuXHRcdFx0XHR0eXBlOiAnbnVtYmVyJyxcblx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHR9LFxuXHRcdFx0cGVyVXNlckhvbWVUaW1lbGluZUNhY2hlTWF4OiB7XG5cdFx0XHRcdHR5cGU6ICdudW1iZXInLFxuXHRcdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdH0sXG5cdFx0XHRwZXJVc2VyTGlzdFRpbWVsaW5lQ2FjaGVNYXg6IHtcblx0XHRcdFx0dHlwZTogJ251bWJlcicsXG5cdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0fSxcblx0XHRcdGVuYWJsZVJlYWN0aW9uc0J1ZmZlcmluZzoge1xuXHRcdFx0XHR0eXBlOiAnYm9vbGVhbicsXG5cdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0fSxcblx0XHRcdG5vdGVzUGVyT25lQWQ6IHtcblx0XHRcdFx0dHlwZTogJ251bWJlcicsXG5cdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0fSxcblx0XHRcdGJhY2tncm91bmRJbWFnZVVybDoge1xuXHRcdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogdHJ1ZSxcblx0XHRcdH0sXG5cdFx0XHRkZWVwbEF1dGhLZXk6IHtcblx0XHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IHRydWUsXG5cdFx0XHR9LFxuXHRcdFx0ZGVlcGxJc1Bybzoge1xuXHRcdFx0XHR0eXBlOiAnYm9vbGVhbicsXG5cdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0fSxcblx0XHRcdGRlZmF1bHREYXJrVGhlbWU6IHtcblx0XHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IHRydWUsXG5cdFx0XHR9LFxuXHRcdFx0ZGVmYXVsdExpZ2h0VGhlbWU6IHtcblx0XHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IHRydWUsXG5cdFx0XHR9LFxuXHRcdFx0Y2xpZW50T3B0aW9uczoge1xuXHRcdFx0XHRyZWY6ICdNZXRhQ2xpZW50T3B0aW9ucycsXG5cdFx0XHR9LFxuXHRcdFx0ZGVzY3JpcHRpb246IHtcblx0XHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IHRydWUsXG5cdFx0XHR9LFxuXHRcdFx0ZGlzYWJsZVJlZ2lzdHJhdGlvbjoge1xuXHRcdFx0XHR0eXBlOiAnYm9vbGVhbicsXG5cdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0fSxcblx0XHRcdGltcHJlc3N1bVVybDoge1xuXHRcdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogdHJ1ZSxcblx0XHRcdH0sXG5cdFx0XHRtYWludGFpbmVyRW1haWw6IHtcblx0XHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IHRydWUsXG5cdFx0XHR9LFxuXHRcdFx0bWFpbnRhaW5lck5hbWU6IHtcblx0XHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IHRydWUsXG5cdFx0XHR9LFxuXHRcdFx0bmFtZToge1xuXHRcdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogdHJ1ZSxcblx0XHRcdH0sXG5cdFx0XHRzaG9ydE5hbWU6IHtcblx0XHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IHRydWUsXG5cdFx0XHR9LFxuXHRcdFx0b2JqZWN0U3RvcmFnZVMzRm9yY2VQYXRoU3R5bGU6IHtcblx0XHRcdFx0dHlwZTogJ2Jvb2xlYW4nLFxuXHRcdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdH0sXG5cdFx0XHRwcml2YWN5UG9saWN5VXJsOiB7XG5cdFx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiB0cnVlLFxuXHRcdFx0fSxcblx0XHRcdGlucXVpcnlVcmw6IHtcblx0XHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IHRydWUsXG5cdFx0XHR9LFxuXHRcdFx0cmVwb3NpdG9yeVVybDoge1xuXHRcdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogdHJ1ZSxcblx0XHRcdH0sXG5cdFx0XHRmZWVkYmFja1VybDoge1xuXHRcdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogdHJ1ZSxcblx0XHRcdH0sXG5cdFx0XHRzdW1tYWx5UHJveHk6IHtcblx0XHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IHRydWUsXG5cdFx0XHRcdGRlcHJlY2F0ZWQ6IHRydWUsXG5cdFx0XHRcdGRlc2NyaXB0aW9uOiAnW0RlcHJlY2F0ZWRdIFVzZSBcInVybFByZXZpZXdTdW1tYXJ5UHJveHlVcmxcIiBpbnN0ZWFkLicsXG5cdFx0XHR9LFxuXHRcdFx0dGhlbWVDb2xvcjoge1xuXHRcdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogdHJ1ZSxcblx0XHRcdH0sXG5cdFx0XHR0b3NVcmw6IHtcblx0XHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IHRydWUsXG5cdFx0XHR9LFxuXHRcdFx0dXJpOiB7XG5cdFx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdH0sXG5cdFx0XHR2ZXJzaW9uOiB7XG5cdFx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdH0sXG5cdFx0XHR1cmxQcmV2aWV3RW5hYmxlZDoge1xuXHRcdFx0XHR0eXBlOiAnYm9vbGVhbicsXG5cdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0fSxcblx0XHRcdHVybFByZXZpZXdBbGxvd1JlZGlyZWN0OiB7XG5cdFx0XHRcdHR5cGU6ICdib29sZWFuJyxcblx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHR9LFxuXHRcdFx0dXJsUHJldmlld1RpbWVvdXQ6IHtcblx0XHRcdFx0dHlwZTogJ251bWJlcicsXG5cdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0fSxcblx0XHRcdHVybFByZXZpZXdNYXhpbXVtQ29udGVudExlbmd0aDoge1xuXHRcdFx0XHR0eXBlOiAnbnVtYmVyJyxcblx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHR9LFxuXHRcdFx0dXJsUHJldmlld1JlcXVpcmVDb250ZW50TGVuZ3RoOiB7XG5cdFx0XHRcdHR5cGU6ICdib29sZWFuJyxcblx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHR9LFxuXHRcdFx0dXJsUHJldmlld1VzZXJBZ2VudDoge1xuXHRcdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogdHJ1ZSxcblx0XHRcdH0sXG5cdFx0XHR1cmxQcmV2aWV3U3VtbWFyeVByb3h5VXJsOiB7XG5cdFx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiB0cnVlLFxuXHRcdFx0fSxcblx0XHRcdGZlZGVyYXRpb246IHtcblx0XHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRcdGVudW06IFsnYWxsJywgJ3NwZWNpZmllZCcsICdub25lJ10sXG5cdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0fSxcblx0XHRcdGZlZGVyYXRpb25Ib3N0czoge1xuXHRcdFx0XHR0eXBlOiAnYXJyYXknLFxuXHRcdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdFx0aXRlbXM6IHtcblx0XHRcdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdFx0fSxcblx0XHRcdH0sXG5cdFx0XHRkZWxpdmVyU3VzcGVuZGVkU29mdHdhcmU6IHtcblx0XHRcdFx0dHlwZTogJ2FycmF5Jyxcblx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRcdGl0ZW1zOiB7XG5cdFx0XHRcdFx0dHlwZTogJ29iamVjdCcsXG5cdFx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRcdFx0cHJvcGVydGllczoge1xuXHRcdFx0XHRcdFx0c29mdHdhcmU6IHtcblx0XHRcdFx0XHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRcdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0XHRcdFx0fSxcblx0XHRcdFx0XHRcdHZlcnNpb25SYW5nZToge1xuXHRcdFx0XHRcdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdFx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRcdFx0XHR9LFxuXHRcdFx0XHRcdH0sXG5cdFx0XHRcdH0sXG5cdFx0XHR9LFxuXHRcdFx0c2luZ2xlVXNlck1vZGU6IHtcblx0XHRcdFx0dHlwZTogJ2Jvb2xlYW4nLFxuXHRcdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdH0sXG5cdFx0XHR1Z2NWaXNpYmlsaXR5Rm9yVmlzaXRvcjoge1xuXHRcdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdFx0ZW51bTogWydhbGwnLCAnbG9jYWwnLCAnbm9uZSddLFxuXHRcdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdH0sXG5cdFx0XHRwcm94eVJlbW90ZUZpbGVzOiB7XG5cdFx0XHRcdHR5cGU6ICdib29sZWFuJyxcblx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHR9LFxuXHRcdFx0c2lnblRvQWN0aXZpdHlQdWJHZXQ6IHtcblx0XHRcdFx0dHlwZTogJ2Jvb2xlYW4nLFxuXHRcdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdH0sXG5cdFx0XHRhbGxvd0V4dGVybmFsQXBSZWRpcmVjdDoge1xuXHRcdFx0XHR0eXBlOiAnYm9vbGVhbicsXG5cdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0fSxcblx0XHRcdGVuYWJsZVJlbW90ZU5vdGVzQ2xlYW5pbmc6IHtcblx0XHRcdFx0dHlwZTogJ2Jvb2xlYW4nLFxuXHRcdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdH0sXG5cdFx0XHRyZW1vdGVOb3Rlc0NsZWFuaW5nRXhwaXJ5RGF5c0ZvckVhY2hOb3Rlczoge1xuXHRcdFx0XHR0eXBlOiAnbnVtYmVyJyxcblx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHR9LFxuXHRcdFx0cmVtb3RlTm90ZXNDbGVhbmluZ01heFByb2Nlc3NpbmdEdXJhdGlvbkluTWludXRlczoge1xuXHRcdFx0XHR0eXBlOiAnbnVtYmVyJyxcblx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHR9LFxuXHRcdFx0c2hvd1JvbGVCYWRnZXNPZlJlbW90ZVVzZXJzOiB7XG5cdFx0XHRcdHR5cGU6ICdib29sZWFuJyxcblx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHR9LFxuXHRcdH0sXG5cdH0sXG59IGFzIGNvbnN0O1xuXG5leHBvcnQgY29uc3QgcGFyYW1EZWYgPSB7XG5cdHR5cGU6ICdvYmplY3QnLFxuXHRwcm9wZXJ0aWVzOiB7XG5cdH0sXG5cdHJlcXVpcmVkOiBbXSxcbn0gYXMgY29uc3Q7XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBkZWZhdWx0IGNsYXNzIGV4dGVuZHMgRW5kcG9pbnQ8dHlwZW9mIG1ldGEsIHR5cGVvZiBwYXJhbURlZj4geyAvLyBlc2xpbnQtZGlzYWJsZS1saW5lIGltcG9ydC9uby1kZWZhdWx0LWV4cG9ydFxuXHRjb25zdHJ1Y3Rvcihcblx0XHRASW5qZWN0KERJLmNvbmZpZylcblx0XHRwcml2YXRlIGNvbmZpZzogQ29uZmlnLFxuXG5cdFx0cHJpdmF0ZSBtZXRhU2VydmljZTogTWV0YVNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBzeXN0ZW1BY2NvdW50U2VydmljZTogU3lzdGVtQWNjb3VudFNlcnZpY2UsXG5cdCkge1xuXHRcdHN1cGVyKG1ldGEsIHBhcmFtRGVmLCBhc3luYyAoKSA9PiB7XG5cdFx0XHRjb25zdCBpbnN0YW5jZSA9IGF3YWl0IHRoaXMubWV0YVNlcnZpY2UuZmV0Y2godHJ1ZSk7XG5cblx0XHRcdGNvbnN0IHByb3h5ID0gYXdhaXQgdGhpcy5zeXN0ZW1BY2NvdW50U2VydmljZS5mZXRjaCgncHJveHknKTtcblxuXHRcdFx0cmV0dXJuIHtcblx0XHRcdFx0bWFpbnRhaW5lck5hbWU6IGluc3RhbmNlLm1haW50YWluZXJOYW1lLFxuXHRcdFx0XHRtYWludGFpbmVyRW1haWw6IGluc3RhbmNlLm1haW50YWluZXJFbWFpbCxcblx0XHRcdFx0dmVyc2lvbjogdGhpcy5jb25maWcudmVyc2lvbixcblx0XHRcdFx0bmFtZTogaW5zdGFuY2UubmFtZSxcblx0XHRcdFx0c2hvcnROYW1lOiBpbnN0YW5jZS5zaG9ydE5hbWUsXG5cdFx0XHRcdHVyaTogdGhpcy5jb25maWcudXJsLFxuXHRcdFx0XHRkZXNjcmlwdGlvbjogaW5zdGFuY2UuZGVzY3JpcHRpb24sXG5cdFx0XHRcdGxhbmdzOiBpbnN0YW5jZS5sYW5ncyxcblx0XHRcdFx0dG9zVXJsOiBpbnN0YW5jZS50ZXJtc09mU2VydmljZVVybCxcblx0XHRcdFx0cmVwb3NpdG9yeVVybDogaW5zdGFuY2UucmVwb3NpdG9yeVVybCxcblx0XHRcdFx0ZmVlZGJhY2tVcmw6IGluc3RhbmNlLmZlZWRiYWNrVXJsLFxuXHRcdFx0XHRpbXByZXNzdW1Vcmw6IGluc3RhbmNlLmltcHJlc3N1bVVybCxcblx0XHRcdFx0cHJpdmFjeVBvbGljeVVybDogaW5zdGFuY2UucHJpdmFjeVBvbGljeVVybCxcblx0XHRcdFx0aW5xdWlyeVVybDogaW5zdGFuY2UuaW5xdWlyeVVybCxcblx0XHRcdFx0ZGlzYWJsZVJlZ2lzdHJhdGlvbjogaW5zdGFuY2UuZGlzYWJsZVJlZ2lzdHJhdGlvbixcblx0XHRcdFx0ZW1haWxSZXF1aXJlZEZvclNpZ251cDogaW5zdGFuY2UuZW1haWxSZXF1aXJlZEZvclNpZ251cCxcblx0XHRcdFx0ZW5hYmxlSGNhcHRjaGE6IGluc3RhbmNlLmVuYWJsZUhjYXB0Y2hhLFxuXHRcdFx0XHRoY2FwdGNoYVNpdGVLZXk6IGluc3RhbmNlLmhjYXB0Y2hhU2l0ZUtleSxcblx0XHRcdFx0ZW5hYmxlTWNhcHRjaGE6IGluc3RhbmNlLmVuYWJsZU1jYXB0Y2hhLFxuXHRcdFx0XHRtY2FwdGNoYVNpdGVLZXk6IGluc3RhbmNlLm1jYXB0Y2hhU2l0ZWtleSxcblx0XHRcdFx0bWNhcHRjaGFJbnN0YW5jZVVybDogaW5zdGFuY2UubWNhcHRjaGFJbnN0YW5jZVVybCxcblx0XHRcdFx0ZW5hYmxlUmVjYXB0Y2hhOiBpbnN0YW5jZS5lbmFibGVSZWNhcHRjaGEsXG5cdFx0XHRcdHJlY2FwdGNoYVNpdGVLZXk6IGluc3RhbmNlLnJlY2FwdGNoYVNpdGVLZXksXG5cdFx0XHRcdGVuYWJsZVR1cm5zdGlsZTogaW5zdGFuY2UuZW5hYmxlVHVybnN0aWxlLFxuXHRcdFx0XHR0dXJuc3RpbGVTaXRlS2V5OiBpbnN0YW5jZS50dXJuc3RpbGVTaXRlS2V5LFxuXHRcdFx0XHRlbmFibGVUZXN0Y2FwdGNoYTogaW5zdGFuY2UuZW5hYmxlVGVzdGNhcHRjaGEsXG5cdFx0XHRcdGdvb2dsZUFuYWx5dGljc01lYXN1cmVtZW50SWQ6IGluc3RhbmNlLmdvb2dsZUFuYWx5dGljc01lYXN1cmVtZW50SWQsXG5cdFx0XHRcdHN3UHVibGlja2V5OiBpbnN0YW5jZS5zd1B1YmxpY0tleSxcblx0XHRcdFx0dGhlbWVDb2xvcjogaW5zdGFuY2UudGhlbWVDb2xvcixcblx0XHRcdFx0bWFzY290SW1hZ2VVcmw6IGluc3RhbmNlLm1hc2NvdEltYWdlVXJsLFxuXHRcdFx0XHRiYW5uZXJVcmw6IGluc3RhbmNlLmJhbm5lclVybCxcblx0XHRcdFx0c2VydmVyRXJyb3JJbWFnZVVybDogaW5zdGFuY2Uuc2VydmVyRXJyb3JJbWFnZVVybCxcblx0XHRcdFx0bm90Rm91bmRJbWFnZVVybDogaW5zdGFuY2Uubm90Rm91bmRJbWFnZVVybCxcblx0XHRcdFx0aW5mb0ltYWdlVXJsOiBpbnN0YW5jZS5pbmZvSW1hZ2VVcmwsXG5cdFx0XHRcdGljb25Vcmw6IGluc3RhbmNlLmljb25VcmwsXG5cdFx0XHRcdGFwcDE5Mkljb25Vcmw6IGluc3RhbmNlLmFwcDE5Mkljb25VcmwsXG5cdFx0XHRcdGFwcDUxMkljb25Vcmw6IGluc3RhbmNlLmFwcDUxMkljb25VcmwsXG5cdFx0XHRcdGJhY2tncm91bmRJbWFnZVVybDogaW5zdGFuY2UuYmFja2dyb3VuZEltYWdlVXJsLFxuXHRcdFx0XHRsb2dvSW1hZ2VVcmw6IGluc3RhbmNlLmxvZ29JbWFnZVVybCxcblx0XHRcdFx0ZGVmYXVsdExpZ2h0VGhlbWU6IGluc3RhbmNlLmRlZmF1bHRMaWdodFRoZW1lLFxuXHRcdFx0XHRkZWZhdWx0RGFya1RoZW1lOiBpbnN0YW5jZS5kZWZhdWx0RGFya1RoZW1lLFxuXHRcdFx0XHRjbGllbnRPcHRpb25zOiBpbnN0YW5jZS5jbGllbnRPcHRpb25zLFxuXHRcdFx0XHRlbmFibGVFbWFpbDogaW5zdGFuY2UuZW5hYmxlRW1haWwsXG5cdFx0XHRcdGVuYWJsZVNlcnZpY2VXb3JrZXI6IGluc3RhbmNlLmVuYWJsZVNlcnZpY2VXb3JrZXIsXG5cdFx0XHRcdHRyYW5zbGF0b3JBdmFpbGFibGU6IGluc3RhbmNlLmRlZXBsQXV0aEtleSAhPSBudWxsLFxuXHRcdFx0XHRjYWNoZVJlbW90ZUZpbGVzOiBpbnN0YW5jZS5jYWNoZVJlbW90ZUZpbGVzLFxuXHRcdFx0XHRjYWNoZVJlbW90ZVNlbnNpdGl2ZUZpbGVzOiBpbnN0YW5jZS5jYWNoZVJlbW90ZVNlbnNpdGl2ZUZpbGVzLFxuXHRcdFx0XHRwaW5uZWRVc2VyczogaW5zdGFuY2UucGlubmVkVXNlcnMsXG5cdFx0XHRcdGhpZGRlblRhZ3M6IGluc3RhbmNlLmhpZGRlblRhZ3MsXG5cdFx0XHRcdGJsb2NrZWRIb3N0czogaW5zdGFuY2UuYmxvY2tlZEhvc3RzLFxuXHRcdFx0XHRzaWxlbmNlZEhvc3RzOiBpbnN0YW5jZS5zaWxlbmNlZEhvc3RzLFxuXHRcdFx0XHRtZWRpYVNpbGVuY2VkSG9zdHM6IGluc3RhbmNlLm1lZGlhU2lsZW5jZWRIb3N0cyxcblx0XHRcdFx0c2Vuc2l0aXZlV29yZHM6IGluc3RhbmNlLnNlbnNpdGl2ZVdvcmRzLFxuXHRcdFx0XHRwcm9oaWJpdGVkV29yZHM6IGluc3RhbmNlLnByb2hpYml0ZWRXb3Jkcyxcblx0XHRcdFx0cHJvaGliaXRlZFdvcmRzRm9yTmFtZU9mVXNlcjogaW5zdGFuY2UucHJvaGliaXRlZFdvcmRzRm9yTmFtZU9mVXNlcixcblx0XHRcdFx0cHJlc2VydmVkVXNlcm5hbWVzOiBpbnN0YW5jZS5wcmVzZXJ2ZWRVc2VybmFtZXMsXG5cdFx0XHRcdGhjYXB0Y2hhU2VjcmV0S2V5OiBpbnN0YW5jZS5oY2FwdGNoYVNlY3JldEtleSxcblx0XHRcdFx0bWNhcHRjaGFTZWNyZXRLZXk6IGluc3RhbmNlLm1jYXB0Y2hhU2VjcmV0S2V5LFxuXHRcdFx0XHRyZWNhcHRjaGFTZWNyZXRLZXk6IGluc3RhbmNlLnJlY2FwdGNoYVNlY3JldEtleSxcblx0XHRcdFx0dHVybnN0aWxlU2VjcmV0S2V5OiBpbnN0YW5jZS50dXJuc3RpbGVTZWNyZXRLZXksXG5cdFx0XHRcdHNlbnNpdGl2ZU1lZGlhRGV0ZWN0aW9uOiBpbnN0YW5jZS5zZW5zaXRpdmVNZWRpYURldGVjdGlvbixcblx0XHRcdFx0c2Vuc2l0aXZlTWVkaWFEZXRlY3Rpb25TZW5zaXRpdml0eTogaW5zdGFuY2Uuc2Vuc2l0aXZlTWVkaWFEZXRlY3Rpb25TZW5zaXRpdml0eSxcblx0XHRcdFx0c2V0U2Vuc2l0aXZlRmxhZ0F1dG9tYXRpY2FsbHk6IGluc3RhbmNlLnNldFNlbnNpdGl2ZUZsYWdBdXRvbWF0aWNhbGx5LFxuXHRcdFx0XHRlbmFibGVTZW5zaXRpdmVNZWRpYURldGVjdGlvbkZvclZpZGVvczogaW5zdGFuY2UuZW5hYmxlU2Vuc2l0aXZlTWVkaWFEZXRlY3Rpb25Gb3JWaWRlb3MsXG5cdFx0XHRcdHByb3h5QWNjb3VudElkOiBwcm94eS5pZCxcblx0XHRcdFx0ZW1haWw6IGluc3RhbmNlLmVtYWlsLFxuXHRcdFx0XHRzbXRwU2VjdXJlOiBpbnN0YW5jZS5zbXRwU2VjdXJlLFxuXHRcdFx0XHRzbXRwSG9zdDogaW5zdGFuY2Uuc210cEhvc3QsXG5cdFx0XHRcdHNtdHBQb3J0OiBpbnN0YW5jZS5zbXRwUG9ydCxcblx0XHRcdFx0c210cFVzZXI6IGluc3RhbmNlLnNtdHBVc2VyLFxuXHRcdFx0XHRzbXRwUGFzczogaW5zdGFuY2Uuc210cFBhc3MsXG5cdFx0XHRcdHN3UHJpdmF0ZUtleTogaW5zdGFuY2Uuc3dQcml2YXRlS2V5LFxuXHRcdFx0XHR1c2VPYmplY3RTdG9yYWdlOiBpbnN0YW5jZS51c2VPYmplY3RTdG9yYWdlLFxuXHRcdFx0XHRvYmplY3RTdG9yYWdlQmFzZVVybDogaW5zdGFuY2Uub2JqZWN0U3RvcmFnZUJhc2VVcmwsXG5cdFx0XHRcdG9iamVjdFN0b3JhZ2VCdWNrZXQ6IGluc3RhbmNlLm9iamVjdFN0b3JhZ2VCdWNrZXQsXG5cdFx0XHRcdG9iamVjdFN0b3JhZ2VQcmVmaXg6IGluc3RhbmNlLm9iamVjdFN0b3JhZ2VQcmVmaXgsXG5cdFx0XHRcdG9iamVjdFN0b3JhZ2VFbmRwb2ludDogaW5zdGFuY2Uub2JqZWN0U3RvcmFnZUVuZHBvaW50LFxuXHRcdFx0XHRvYmplY3RTdG9yYWdlUmVnaW9uOiBpbnN0YW5jZS5vYmplY3RTdG9yYWdlUmVnaW9uLFxuXHRcdFx0XHRvYmplY3RTdG9yYWdlUG9ydDogaW5zdGFuY2Uub2JqZWN0U3RvcmFnZVBvcnQsXG5cdFx0XHRcdG9iamVjdFN0b3JhZ2VBY2Nlc3NLZXk6IGluc3RhbmNlLm9iamVjdFN0b3JhZ2VBY2Nlc3NLZXksXG5cdFx0XHRcdG9iamVjdFN0b3JhZ2VTZWNyZXRLZXk6IGluc3RhbmNlLm9iamVjdFN0b3JhZ2VTZWNyZXRLZXksXG5cdFx0XHRcdG9iamVjdFN0b3JhZ2VVc2VTU0w6IGluc3RhbmNlLm9iamVjdFN0b3JhZ2VVc2VTU0wsXG5cdFx0XHRcdG9iamVjdFN0b3JhZ2VVc2VQcm94eTogaW5zdGFuY2Uub2JqZWN0U3RvcmFnZVVzZVByb3h5LFxuXHRcdFx0XHRvYmplY3RTdG9yYWdlU2V0UHVibGljUmVhZDogaW5zdGFuY2Uub2JqZWN0U3RvcmFnZVNldFB1YmxpY1JlYWQsXG5cdFx0XHRcdG9iamVjdFN0b3JhZ2VTM0ZvcmNlUGF0aFN0eWxlOiBpbnN0YW5jZS5vYmplY3RTdG9yYWdlUzNGb3JjZVBhdGhTdHlsZSxcblx0XHRcdFx0ZGVlcGxBdXRoS2V5OiBpbnN0YW5jZS5kZWVwbEF1dGhLZXksXG5cdFx0XHRcdGRlZXBsSXNQcm86IGluc3RhbmNlLmRlZXBsSXNQcm8sXG5cdFx0XHRcdGVuYWJsZUlwTG9nZ2luZzogaW5zdGFuY2UuZW5hYmxlSXBMb2dnaW5nLFxuXHRcdFx0XHRlbmFibGVBY3RpdmVFbWFpbFZhbGlkYXRpb246IGluc3RhbmNlLmVuYWJsZUFjdGl2ZUVtYWlsVmFsaWRhdGlvbixcblx0XHRcdFx0ZW5hYmxlVmVyaWZ5bWFpbEFwaTogaW5zdGFuY2UuZW5hYmxlVmVyaWZ5bWFpbEFwaSxcblx0XHRcdFx0dmVyaWZ5bWFpbEF1dGhLZXk6IGluc3RhbmNlLnZlcmlmeW1haWxBdXRoS2V5LFxuXHRcdFx0XHRlbmFibGVUcnVlbWFpbEFwaTogaW5zdGFuY2UuZW5hYmxlVHJ1ZW1haWxBcGksXG5cdFx0XHRcdHRydWVtYWlsSW5zdGFuY2U6IGluc3RhbmNlLnRydWVtYWlsSW5zdGFuY2UsXG5cdFx0XHRcdHRydWVtYWlsQXV0aEtleTogaW5zdGFuY2UudHJ1ZW1haWxBdXRoS2V5LFxuXHRcdFx0XHRlbmFibGVDaGFydHNGb3JSZW1vdGVVc2VyOiBpbnN0YW5jZS5lbmFibGVDaGFydHNGb3JSZW1vdGVVc2VyLFxuXHRcdFx0XHRlbmFibGVDaGFydHNGb3JGZWRlcmF0ZWRJbnN0YW5jZXM6IGluc3RhbmNlLmVuYWJsZUNoYXJ0c0ZvckZlZGVyYXRlZEluc3RhbmNlcyxcblx0XHRcdFx0ZW5hYmxlU3RhdHNGb3JGZWRlcmF0ZWRJbnN0YW5jZXM6IGluc3RhbmNlLmVuYWJsZVN0YXRzRm9yRmVkZXJhdGVkSW5zdGFuY2VzLFxuXHRcdFx0XHRlbmFibGVTZXJ2ZXJNYWNoaW5lU3RhdHM6IGluc3RhbmNlLmVuYWJsZVNlcnZlck1hY2hpbmVTdGF0cyxcblx0XHRcdFx0ZW5hYmxlSWRlbnRpY29uR2VuZXJhdGlvbjogaW5zdGFuY2UuZW5hYmxlSWRlbnRpY29uR2VuZXJhdGlvbixcblx0XHRcdFx0YmFubmVkRW1haWxEb21haW5zOiBpbnN0YW5jZS5iYW5uZWRFbWFpbERvbWFpbnMsXG5cdFx0XHRcdHBvbGljaWVzOiB7IC4uLkRFRkFVTFRfUE9MSUNJRVMsIC4uLmluc3RhbmNlLnBvbGljaWVzIH0sXG5cdFx0XHRcdG1hbmlmZXN0SnNvbk92ZXJyaWRlOiBpbnN0YW5jZS5tYW5pZmVzdEpzb25PdmVycmlkZSxcblx0XHRcdFx0ZW5hYmxlRmFub3V0VGltZWxpbmU6IGluc3RhbmNlLmVuYWJsZUZhbm91dFRpbWVsaW5lLFxuXHRcdFx0XHRlbmFibGVGYW5vdXRUaW1lbGluZURiRmFsbGJhY2s6IGluc3RhbmNlLmVuYWJsZUZhbm91dFRpbWVsaW5lRGJGYWxsYmFjayxcblx0XHRcdFx0cGVyTG9jYWxVc2VyVXNlclRpbWVsaW5lQ2FjaGVNYXg6IGluc3RhbmNlLnBlckxvY2FsVXNlclVzZXJUaW1lbGluZUNhY2hlTWF4LFxuXHRcdFx0XHRwZXJSZW1vdGVVc2VyVXNlclRpbWVsaW5lQ2FjaGVNYXg6IGluc3RhbmNlLnBlclJlbW90ZVVzZXJVc2VyVGltZWxpbmVDYWNoZU1heCxcblx0XHRcdFx0cGVyVXNlckhvbWVUaW1lbGluZUNhY2hlTWF4OiBpbnN0YW5jZS5wZXJVc2VySG9tZVRpbWVsaW5lQ2FjaGVNYXgsXG5cdFx0XHRcdHBlclVzZXJMaXN0VGltZWxpbmVDYWNoZU1heDogaW5zdGFuY2UucGVyVXNlckxpc3RUaW1lbGluZUNhY2hlTWF4LFxuXHRcdFx0XHRlbmFibGVSZWFjdGlvbnNCdWZmZXJpbmc6IGluc3RhbmNlLmVuYWJsZVJlYWN0aW9uc0J1ZmZlcmluZyxcblx0XHRcdFx0bm90ZXNQZXJPbmVBZDogaW5zdGFuY2Uubm90ZXNQZXJPbmVBZCxcblx0XHRcdFx0c3VtbWFseVByb3h5OiBpbnN0YW5jZS51cmxQcmV2aWV3U3VtbWFyeVByb3h5VXJsLFxuXHRcdFx0XHR1cmxQcmV2aWV3RW5hYmxlZDogaW5zdGFuY2UudXJsUHJldmlld0VuYWJsZWQsXG5cdFx0XHRcdHVybFByZXZpZXdBbGxvd1JlZGlyZWN0OiBpbnN0YW5jZS51cmxQcmV2aWV3QWxsb3dSZWRpcmVjdCxcblx0XHRcdFx0dXJsUHJldmlld1RpbWVvdXQ6IGluc3RhbmNlLnVybFByZXZpZXdUaW1lb3V0LFxuXHRcdFx0XHR1cmxQcmV2aWV3TWF4aW11bUNvbnRlbnRMZW5ndGg6IGluc3RhbmNlLnVybFByZXZpZXdNYXhpbXVtQ29udGVudExlbmd0aCxcblx0XHRcdFx0dXJsUHJldmlld1JlcXVpcmVDb250ZW50TGVuZ3RoOiBpbnN0YW5jZS51cmxQcmV2aWV3UmVxdWlyZUNvbnRlbnRMZW5ndGgsXG5cdFx0XHRcdHVybFByZXZpZXdVc2VyQWdlbnQ6IGluc3RhbmNlLnVybFByZXZpZXdVc2VyQWdlbnQsXG5cdFx0XHRcdHVybFByZXZpZXdTdW1tYXJ5UHJveHlVcmw6IGluc3RhbmNlLnVybFByZXZpZXdTdW1tYXJ5UHJveHlVcmwsXG5cdFx0XHRcdGZlZGVyYXRpb246IGluc3RhbmNlLmZlZGVyYXRpb24sXG5cdFx0XHRcdGZlZGVyYXRpb25Ib3N0czogaW5zdGFuY2UuZmVkZXJhdGlvbkhvc3RzLFxuXHRcdFx0XHRkZWxpdmVyU3VzcGVuZGVkU29mdHdhcmU6IGluc3RhbmNlLmRlbGl2ZXJTdXNwZW5kZWRTb2Z0d2FyZSxcblx0XHRcdFx0c2luZ2xlVXNlck1vZGU6IGluc3RhbmNlLnNpbmdsZVVzZXJNb2RlLFxuXHRcdFx0XHR1Z2NWaXNpYmlsaXR5Rm9yVmlzaXRvcjogaW5zdGFuY2UudWdjVmlzaWJpbGl0eUZvclZpc2l0b3IsXG5cdFx0XHRcdHByb3h5UmVtb3RlRmlsZXM6IGluc3RhbmNlLnByb3h5UmVtb3RlRmlsZXMsXG5cdFx0XHRcdHNpZ25Ub0FjdGl2aXR5UHViR2V0OiBpbnN0YW5jZS5zaWduVG9BY3Rpdml0eVB1YkdldCxcblx0XHRcdFx0YWxsb3dFeHRlcm5hbEFwUmVkaXJlY3Q6IGluc3RhbmNlLmFsbG93RXh0ZXJuYWxBcFJlZGlyZWN0LFxuXHRcdFx0XHRlbmFibGVSZW1vdGVOb3Rlc0NsZWFuaW5nOiBpbnN0YW5jZS5lbmFibGVSZW1vdGVOb3Rlc0NsZWFuaW5nLFxuXHRcdFx0XHRyZW1vdGVOb3Rlc0NsZWFuaW5nRXhwaXJ5RGF5c0ZvckVhY2hOb3RlczogaW5zdGFuY2UucmVtb3RlTm90ZXNDbGVhbmluZ0V4cGlyeURheXNGb3JFYWNoTm90ZXMsXG5cdFx0XHRcdHJlbW90ZU5vdGVzQ2xlYW5pbmdNYXhQcm9jZXNzaW5nRHVyYXRpb25Jbk1pbnV0ZXM6IGluc3RhbmNlLnJlbW90ZU5vdGVzQ2xlYW5pbmdNYXhQcm9jZXNzaW5nRHVyYXRpb25Jbk1pbnV0ZXMsXG5cdFx0XHRcdHNob3dSb2xlQmFkZ2VzT2ZSZW1vdGVVc2VyczogaW5zdGFuY2Uuc2hvd1JvbGVCYWRnZXNPZlJlbW90ZVVzZXJzLFxuXHRcdFx0fTtcblx0XHR9KTtcblx0fVxufVxuIl0sIm5hbWVzIjpbIkluamVjdCIsIkluamVjdGFibGUiLCJFbmRwb2ludCIsIk1ldGFTZXJ2aWNlIiwiREkiLCJERUZBVUxUX1BPTElDSUVTIiwiU3lzdGVtQWNjb3VudFNlcnZpY2UiLCJtZXRhIiwidGFncyIsInJlcXVpcmVDcmVkZW50aWFsIiwicmVxdWlyZUFkbWluIiwia2luZCIsInJlcyIsInR5cGUiLCJvcHRpb25hbCIsIm51bGxhYmxlIiwicHJvcGVydGllcyIsImNhY2hlUmVtb3RlRmlsZXMiLCJjYWNoZVJlbW90ZVNlbnNpdGl2ZUZpbGVzIiwiZW1haWxSZXF1aXJlZEZvclNpZ251cCIsImVuYWJsZUhjYXB0Y2hhIiwiaGNhcHRjaGFTaXRlS2V5IiwiZW5hYmxlTWNhcHRjaGEiLCJtY2FwdGNoYVNpdGVLZXkiLCJtY2FwdGNoYUluc3RhbmNlVXJsIiwiZW5hYmxlUmVjYXB0Y2hhIiwicmVjYXB0Y2hhU2l0ZUtleSIsImVuYWJsZVR1cm5zdGlsZSIsInR1cm5zdGlsZVNpdGVLZXkiLCJlbmFibGVUZXN0Y2FwdGNoYSIsImdvb2dsZUFuYWx5dGljc01lYXN1cmVtZW50SWQiLCJzd1B1YmxpY2tleSIsIm1hc2NvdEltYWdlVXJsIiwiZGVmYXVsdCIsImJhbm5lclVybCIsInNlcnZlckVycm9ySW1hZ2VVcmwiLCJpbmZvSW1hZ2VVcmwiLCJub3RGb3VuZEltYWdlVXJsIiwiaWNvblVybCIsImFwcDE5Mkljb25VcmwiLCJhcHA1MTJJY29uVXJsIiwiZW5hYmxlRW1haWwiLCJlbmFibGVTZXJ2aWNlV29ya2VyIiwidHJhbnNsYXRvckF2YWlsYWJsZSIsInNpbGVuY2VkSG9zdHMiLCJpdGVtcyIsIm1lZGlhU2lsZW5jZWRIb3N0cyIsInBpbm5lZFVzZXJzIiwiaGlkZGVuVGFncyIsImJsb2NrZWRIb3N0cyIsInNlbnNpdGl2ZVdvcmRzIiwicHJvaGliaXRlZFdvcmRzIiwicHJvaGliaXRlZFdvcmRzRm9yTmFtZU9mVXNlciIsImJhbm5lZEVtYWlsRG9tYWlucyIsInByZXNlcnZlZFVzZXJuYW1lcyIsImhjYXB0Y2hhU2VjcmV0S2V5IiwibWNhcHRjaGFTZWNyZXRLZXkiLCJyZWNhcHRjaGFTZWNyZXRLZXkiLCJ0dXJuc3RpbGVTZWNyZXRLZXkiLCJzZW5zaXRpdmVNZWRpYURldGVjdGlvbiIsImVudW0iLCJzZW5zaXRpdmVNZWRpYURldGVjdGlvblNlbnNpdGl2aXR5Iiwic2V0U2Vuc2l0aXZlRmxhZ0F1dG9tYXRpY2FsbHkiLCJlbmFibGVTZW5zaXRpdmVNZWRpYURldGVjdGlvbkZvclZpZGVvcyIsInByb3h5QWNjb3VudElkIiwiZm9ybWF0IiwiZW1haWwiLCJzbXRwU2VjdXJlIiwic210cEhvc3QiLCJzbXRwUG9ydCIsInNtdHBVc2VyIiwic210cFBhc3MiLCJzd1ByaXZhdGVLZXkiLCJ1c2VPYmplY3RTdG9yYWdlIiwib2JqZWN0U3RvcmFnZUJhc2VVcmwiLCJvYmplY3RTdG9yYWdlQnVja2V0Iiwib2JqZWN0U3RvcmFnZVByZWZpeCIsIm9iamVjdFN0b3JhZ2VFbmRwb2ludCIsIm9iamVjdFN0b3JhZ2VSZWdpb24iLCJvYmplY3RTdG9yYWdlUG9ydCIsIm9iamVjdFN0b3JhZ2VBY2Nlc3NLZXkiLCJvYmplY3RTdG9yYWdlU2VjcmV0S2V5Iiwib2JqZWN0U3RvcmFnZVVzZVNTTCIsIm9iamVjdFN0b3JhZ2VVc2VQcm94eSIsIm9iamVjdFN0b3JhZ2VTZXRQdWJsaWNSZWFkIiwiZW5hYmxlSXBMb2dnaW5nIiwiZW5hYmxlQWN0aXZlRW1haWxWYWxpZGF0aW9uIiwiZW5hYmxlVmVyaWZ5bWFpbEFwaSIsInZlcmlmeW1haWxBdXRoS2V5IiwiZW5hYmxlVHJ1ZW1haWxBcGkiLCJ0cnVlbWFpbEluc3RhbmNlIiwidHJ1ZW1haWxBdXRoS2V5IiwiZW5hYmxlQ2hhcnRzRm9yUmVtb3RlVXNlciIsImVuYWJsZUNoYXJ0c0ZvckZlZGVyYXRlZEluc3RhbmNlcyIsImVuYWJsZVN0YXRzRm9yRmVkZXJhdGVkSW5zdGFuY2VzIiwiZW5hYmxlU2VydmVyTWFjaGluZVN0YXRzIiwiZW5hYmxlSWRlbnRpY29uR2VuZXJhdGlvbiIsIm1hbmlmZXN0SnNvbk92ZXJyaWRlIiwicG9saWNpZXMiLCJlbmFibGVGYW5vdXRUaW1lbGluZSIsImVuYWJsZUZhbm91dFRpbWVsaW5lRGJGYWxsYmFjayIsInBlckxvY2FsVXNlclVzZXJUaW1lbGluZUNhY2hlTWF4IiwicGVyUmVtb3RlVXNlclVzZXJUaW1lbGluZUNhY2hlTWF4IiwicGVyVXNlckhvbWVUaW1lbGluZUNhY2hlTWF4IiwicGVyVXNlckxpc3RUaW1lbGluZUNhY2hlTWF4IiwiZW5hYmxlUmVhY3Rpb25zQnVmZmVyaW5nIiwibm90ZXNQZXJPbmVBZCIsImJhY2tncm91bmRJbWFnZVVybCIsImRlZXBsQXV0aEtleSIsImRlZXBsSXNQcm8iLCJkZWZhdWx0RGFya1RoZW1lIiwiZGVmYXVsdExpZ2h0VGhlbWUiLCJjbGllbnRPcHRpb25zIiwicmVmIiwiZGVzY3JpcHRpb24iLCJkaXNhYmxlUmVnaXN0cmF0aW9uIiwiaW1wcmVzc3VtVXJsIiwibWFpbnRhaW5lckVtYWlsIiwibWFpbnRhaW5lck5hbWUiLCJuYW1lIiwic2hvcnROYW1lIiwib2JqZWN0U3RvcmFnZVMzRm9yY2VQYXRoU3R5bGUiLCJwcml2YWN5UG9saWN5VXJsIiwiaW5xdWlyeVVybCIsInJlcG9zaXRvcnlVcmwiLCJmZWVkYmFja1VybCIsInN1bW1hbHlQcm94eSIsImRlcHJlY2F0ZWQiLCJ0aGVtZUNvbG9yIiwidG9zVXJsIiwidXJpIiwidmVyc2lvbiIsInVybFByZXZpZXdFbmFibGVkIiwidXJsUHJldmlld0FsbG93UmVkaXJlY3QiLCJ1cmxQcmV2aWV3VGltZW91dCIsInVybFByZXZpZXdNYXhpbXVtQ29udGVudExlbmd0aCIsInVybFByZXZpZXdSZXF1aXJlQ29udGVudExlbmd0aCIsInVybFByZXZpZXdVc2VyQWdlbnQiLCJ1cmxQcmV2aWV3U3VtbWFyeVByb3h5VXJsIiwiZmVkZXJhdGlvbiIsImZlZGVyYXRpb25Ib3N0cyIsImRlbGl2ZXJTdXNwZW5kZWRTb2Z0d2FyZSIsInNvZnR3YXJlIiwidmVyc2lvblJhbmdlIiwic2luZ2xlVXNlck1vZGUiLCJ1Z2NWaXNpYmlsaXR5Rm9yVmlzaXRvciIsInByb3h5UmVtb3RlRmlsZXMiLCJzaWduVG9BY3Rpdml0eVB1YkdldCIsImFsbG93RXh0ZXJuYWxBcFJlZGlyZWN0IiwiZW5hYmxlUmVtb3RlTm90ZXNDbGVhbmluZyIsInJlbW90ZU5vdGVzQ2xlYW5pbmdFeHBpcnlEYXlzRm9yRWFjaE5vdGVzIiwicmVtb3RlTm90ZXNDbGVhbmluZ01heFByb2Nlc3NpbmdEdXJhdGlvbkluTWludXRlcyIsInNob3dSb2xlQmFkZ2VzT2ZSZW1vdGVVc2VycyIsInBhcmFtRGVmIiwicmVxdWlyZWQiLCJjb25maWciLCJtZXRhU2VydmljZSIsInN5c3RlbUFjY291bnRTZXJ2aWNlIiwiaW5zdGFuY2UiLCJmZXRjaCIsInByb3h5IiwidXJsIiwibGFuZ3MiLCJ0ZXJtc09mU2VydmljZVVybCIsIm1jYXB0Y2hhU2l0ZWtleSIsInN3UHVibGljS2V5IiwibG9nb0ltYWdlVXJsIiwiaWQiXSwibWFwcGluZ3MiOiI7Ozs7Ozs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBU0EsTUFBTSxFQUFFQyxVQUFVLFFBQVEsaUJBQWlCO0FBQ3BELFNBQVNDLFFBQVEsUUFBUSx5QkFBZ0M7QUFDekQsU0FBU0MsV0FBVyxRQUFRLGtDQUF3QjtBQUVwRCxTQUFTQyxFQUFFLFFBQVEsNEJBQWtCO0FBQ3JDLFNBQVNDLGdCQUFnQixRQUFRLGtDQUF3QjtBQUN6RCxTQUFTQyxvQkFBb0IsUUFBUSwyQ0FBaUM7QUFFdEUsT0FBTyxNQUFNQyxPQUFPO0lBQ25CQyxNQUFNO1FBQUM7S0FBTztJQUVkQyxtQkFBbUI7SUFDbkJDLGNBQWM7SUFDZEMsTUFBTTtJQUVOQyxLQUFLO1FBQ0pDLE1BQU07UUFDTkMsVUFBVTtRQUFPQyxVQUFVO1FBQzNCQyxZQUFZO1lBQ1hDLGtCQUFrQjtnQkFDakJKLE1BQU07Z0JBQ05DLFVBQVU7Z0JBQU9DLFVBQVU7WUFDNUI7WUFDQUcsMkJBQTJCO2dCQUMxQkwsTUFBTTtnQkFDTkMsVUFBVTtnQkFBT0MsVUFBVTtZQUM1QjtZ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