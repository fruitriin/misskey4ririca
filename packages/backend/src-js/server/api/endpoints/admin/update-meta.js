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
 */ import { Injectable, Inject } from "@nestjs/common";
import { DI } from "../../../../di-symbols.js";
import { ModerationLogService } from "../../../../core/ModerationLogService.js";
import { Endpoint } from "../../endpoint-base.js";
import { MetaService } from "../../../../core/MetaService.js";
export const meta = {
    tags: [
        'admin'
    ],
    requireCredential: true,
    requireAdmin: true,
    kind: 'write:admin:meta'
};
export const paramDef = {
    type: 'object',
    properties: {
        disableRegistration: {
            type: 'boolean',
            nullable: true
        },
        pinnedUsers: {
            type: 'array',
            nullable: true,
            items: {
                type: 'string'
            }
        },
        hiddenTags: {
            type: 'array',
            nullable: true,
            items: {
                type: 'string'
            }
        },
        blockedHosts: {
            type: 'array',
            nullable: true,
            items: {
                type: 'string'
            }
        },
        sensitiveWords: {
            type: 'array',
            nullable: true,
            items: {
                type: 'string'
            }
        },
        prohibitedWords: {
            type: 'array',
            nullable: true,
            items: {
                type: 'string'
            }
        },
        prohibitedWordsForNameOfUser: {
            type: 'array',
            nullable: true,
            items: {
                type: 'string'
            }
        },
        themeColor: {
            type: 'string',
            nullable: true,
            pattern: '^#[0-9a-fA-F]{6}$'
        },
        mascotImageUrl: {
            type: 'string',
            nullable: true
        },
        bannerUrl: {
            type: 'string',
            nullable: true
        },
        serverErrorImageUrl: {
            type: 'string',
            nullable: true
        },
        infoImageUrl: {
            type: 'string',
            nullable: true
        },
        notFoundImageUrl: {
            type: 'string',
            nullable: true
        },
        iconUrl: {
            type: 'string',
            nullable: true
        },
        app192IconUrl: {
            type: 'string',
            nullable: true
        },
        app512IconUrl: {
            type: 'string',
            nullable: true
        },
        backgroundImageUrl: {
            type: 'string',
            nullable: true
        },
        logoImageUrl: {
            type: 'string',
            nullable: true
        },
        name: {
            type: 'string',
            nullable: true
        },
        shortName: {
            type: 'string',
            nullable: true
        },
        description: {
            type: 'string',
            nullable: true
        },
        defaultLightTheme: {
            type: 'string',
            nullable: true
        },
        defaultDarkTheme: {
            type: 'string',
            nullable: true
        },
        clientOptions: {
            type: 'object',
            nullable: false,
            properties: {
                entrancePageStyle: {
                    type: 'string',
                    nullable: false,
                    enum: [
                        'classic',
                        'simple'
                    ]
                },
                showTimelineForVisitor: {
                    type: 'boolean',
                    nullable: false
                },
                showActivitiesForVisitor: {
                    type: 'boolean',
                    nullable: false
                }
            }
        },
        cacheRemoteFiles: {
            type: 'boolean'
        },
        cacheRemoteSensitiveFiles: {
            type: 'boolean'
        },
        emailRequiredForSignup: {
            type: 'boolean'
        },
        enableHcaptcha: {
            type: 'boolean'
        },
        hcaptchaSiteKey: {
            type: 'string',
            nullable: true
        },
        hcaptchaSecretKey: {
            type: 'string',
            nullable: true
        },
        enableMcaptcha: {
            type: 'boolean'
        },
        mcaptchaSiteKey: {
            type: 'string',
            nullable: true
        },
        mcaptchaInstanceUrl: {
            type: 'string',
            nullable: true
        },
        mcaptchaSecretKey: {
            type: 'string',
            nullable: true
        },
        enableRecaptcha: {
            type: 'boolean'
        },
        recaptchaSiteKey: {
            type: 'string',
            nullable: true
        },
        recaptchaSecretKey: {
            type: 'string',
            nullable: true
        },
        enableTurnstile: {
            type: 'boolean'
        },
        turnstileSiteKey: {
            type: 'string',
            nullable: true
        },
        turnstileSecretKey: {
            type: 'string',
            nullable: true
        },
        enableTestcaptcha: {
            type: 'boolean'
        },
        googleAnalyticsMeasurementId: {
            type: 'string',
            nullable: true
        },
        sensitiveMediaDetection: {
            type: 'string',
            enum: [
                'none',
                'all',
                'local',
                'remote'
            ]
        },
        sensitiveMediaDetectionSensitivity: {
            type: 'string',
            enum: [
                'medium',
                'low',
                'high',
                'veryLow',
                'veryHigh'
            ]
        },
        setSensitiveFlagAutomatically: {
            type: 'boolean'
        },
        enableSensitiveMediaDetectionForVideos: {
            type: 'boolean'
        },
        maintainerName: {
            type: 'string',
            nullable: true
        },
        maintainerEmail: {
            type: 'string',
            nullable: true
        },
        langs: {
            type: 'array',
            items: {
                type: 'string'
            }
        },
        deeplAuthKey: {
            type: 'string',
            nullable: true
        },
        deeplIsPro: {
            type: 'boolean'
        },
        enableEmail: {
            type: 'boolean'
        },
        email: {
            type: 'string',
            nullable: true
        },
        smtpSecure: {
            type: 'boolean'
        },
        smtpHost: {
            type: 'string',
            nullable: true
        },
        smtpPort: {
            type: 'integer',
            nullable: true
        },
        smtpUser: {
            type: 'string',
            nullable: true
        },
        smtpPass: {
            type: 'string',
            nullable: true
        },
        enableServiceWorker: {
            type: 'boolean'
        },
        swPublicKey: {
            type: 'string',
            nullable: true
        },
        swPrivateKey: {
            type: 'string',
            nullable: true
        },
        tosUrl: {
            type: 'string',
            nullable: true
        },
        repositoryUrl: {
            type: 'string',
            nullable: true
        },
        feedbackUrl: {
            type: 'string',
            nullable: true
        },
        impressumUrl: {
            type: 'string',
            nullable: true
        },
        privacyPolicyUrl: {
            type: 'string',
            nullable: true
        },
        inquiryUrl: {
            type: 'string',
            nullable: true
        },
        useObjectStorage: {
            type: 'boolean'
        },
        objectStorageBaseUrl: {
            type: 'string',
            nullable: true
        },
        objectStorageBucket: {
            type: 'string',
            nullable: true
        },
        objectStoragePrefix: {
            type: 'string',
            pattern: /^[a-zA-Z0-9-._]*$/.source,
            nullable: true
        },
        objectStorageEndpoint: {
            type: 'string',
            nullable: true
        },
        objectStorageRegion: {
            type: 'string',
            nullable: true
        },
        objectStoragePort: {
            type: 'integer',
            nullable: true
        },
        objectStorageAccessKey: {
            type: 'string',
            nullable: true
        },
        objectStorageSecretKey: {
            type: 'string',
            nullable: true
        },
        objectStorageUseSSL: {
            type: 'boolean'
        },
        objectStorageUseProxy: {
            type: 'boolean'
        },
        objectStorageSetPublicRead: {
            type: 'boolean'
        },
        objectStorageS3ForcePathStyle: {
            type: 'boolean'
        },
        enableIpLogging: {
            type: 'boolean'
        },
        enableActiveEmailValidation: {
            type: 'boolean'
        },
        enableVerifymailApi: {
            type: 'boolean'
        },
        verifymailAuthKey: {
            type: 'string',
            nullable: true
        },
        enableTruemailApi: {
            type: 'boolean'
        },
        truemailInstance: {
            type: 'string',
            nullable: true
        },
        truemailAuthKey: {
            type: 'string',
            nullable: true
        },
        enableChartsForRemoteUser: {
            type: 'boolean'
        },
        enableChartsForFederatedInstances: {
            type: 'boolean'
        },
        enableStatsForFederatedInstances: {
            type: 'boolean'
        },
        enableServerMachineStats: {
            type: 'boolean'
        },
        enableIdenticonGeneration: {
            type: 'boolean'
        },
        serverRules: {
            type: 'array',
            items: {
                type: 'string'
            }
        },
        bannedEmailDomains: {
            type: 'array',
            items: {
                type: 'string'
            }
        },
        preservedUsernames: {
            type: 'array',
            items: {
                type: 'string'
            }
        },
        manifestJsonOverride: {
            type: 'string'
        },
        enableFanoutTimeline: {
            type: 'boolean'
        },
        enableFanoutTimelineDbFallback: {
            type: 'boolean'
        },
        perLocalUserUserTimelineCacheMax: {
            type: 'integer'
        },
        perRemoteUserUserTimelineCacheMax: {
            type: 'integer'
        },
        perUserHomeTimelineCacheMax: {
            type: 'integer'
        },
        perUserListTimelineCacheMax: {
            type: 'integer'
        },
        enableReactionsBuffering: {
            type: 'boolean'
        },
        notesPerOneAd: {
            type: 'integer'
        },
        silencedHosts: {
            type: 'array',
            nullable: true,
            items: {
                type: 'string'
            }
        },
        mediaSilencedHosts: {
            type: 'array',
            nullable: true,
            items: {
                type: 'string'
            }
        },
        summalyProxy: {
            type: 'string',
            nullable: true,
            description: '[Deprecated] Use "urlPreviewSummaryProxyUrl" instead.'
        },
        urlPreviewEnabled: {
            type: 'boolean'
        },
        urlPreviewAllowRedirect: {
            type: 'boolean'
        },
        urlPreviewTimeout: {
            type: 'integer'
        },
        urlPreviewMaximumContentLength: {
            type: 'integer'
        },
        urlPreviewRequireContentLength: {
            type: 'boolean'
        },
        urlPreviewUserAgent: {
            type: 'string',
            nullable: true
        },
        urlPreviewSummaryProxyUrl: {
            type: 'string',
            nullable: true
        },
        federation: {
            type: 'string',
            enum: [
                'all',
                'none',
                'specified'
            ]
        },
        federationHosts: {
            type: 'array',
            items: {
                type: 'string'
            }
        },
        deliverSuspendedSoftware: {
            type: 'array',
            items: {
                type: 'object',
                properties: {
                    software: {
                        type: 'string'
                    },
                    versionRange: {
                        type: 'string'
                    }
                },
                required: [
                    'software',
                    'versionRange'
                ]
            }
        },
        singleUserMode: {
            type: 'boolean'
        },
        ugcVisibilityForVisitor: {
            type: 'string',
            enum: [
                'all',
                'local',
                'none'
            ]
        },
        proxyRemoteFiles: {
            type: 'boolean'
        },
        signToActivityPubGet: {
            type: 'boolean'
        },
        allowExternalApRedirect: {
            type: 'boolean'
        },
        enableRemoteNotesCleaning: {
            type: 'boolean'
        },
        remoteNotesCleaningExpiryDaysForEachNotes: {
            type: 'number'
        },
        remoteNotesCleaningMaxProcessingDurationInMinutes: {
            type: 'number'
        },
        showRoleBadgesOfRemoteUsers: {
            type: 'boolean'
        }
    },
    required: []
};
export default class _class extends Endpoint {
    serverSettings;
    metaService;
    moderationLogService;
    constructor(serverSettings, metaService, moderationLogService){
        super(meta, paramDef, async (ps, me)=>{
            const set = {};
            if (typeof ps.disableRegistration === 'boolean') {
                set.disableRegistration = ps.disableRegistration;
            }
            if (Array.isArray(ps.pinnedUsers)) {
                set.pinnedUsers = ps.pinnedUsers.filter(Boolean);
            }
            if (Array.isArray(ps.hiddenTags)) {
                set.hiddenTags = ps.hiddenTags.filter(Boolean);
            }
            if (Array.isArray(ps.blockedHosts)) {
                set.blockedHosts = ps.blockedHosts.filter(Boolean).map((x)=>x.toLowerCase());
            }
            if (Array.isArray(ps.sensitiveWords)) {
                set.sensitiveWords = ps.sensitiveWords.filter(Boolean);
            }
            if (Array.isArray(ps.prohibitedWords)) {
                set.prohibitedWords = ps.prohibitedWords.filter(Boolean);
            }
            if (Array.isArray(ps.prohibitedWordsForNameOfUser)) {
                set.prohibitedWordsForNameOfUser = ps.prohibitedWordsForNameOfUser.filter(Boolean);
            }
            if (Array.isArray(ps.silencedHosts)) {
                let lastValue = '';
                set.silencedHosts = ps.silencedHosts.sort().filter((h)=>{
                    const lv = lastValue;
                    lastValue = h;
                    return h !== '' && h !== lv && !set.blockedHosts?.includes(h);
                });
            }
            if (Array.isArray(ps.mediaSilencedHosts)) {
                let lastValue = '';
                set.mediaSilencedHosts = ps.mediaSilencedHosts.sort().filter((h)=>{
                    const lv = lastValue;
                    lastValue = h;
                    return h !== '' && h !== lv && !set.blockedHosts?.includes(h);
                });
            }
            if (ps.themeColor !== undefined) {
                set.themeColor = ps.themeColor;
            }
            if (ps.mascotImageUrl !== undefined) {
                set.mascotImageUrl = ps.mascotImageUrl;
            }
            if (ps.bannerUrl !== undefined) {
                set.bannerUrl = ps.bannerUrl;
            }
            if (ps.iconUrl !== undefined) {
                set.iconUrl = ps.iconUrl;
            }
            if (ps.app192IconUrl !== undefined) {
                set.app192IconUrl = ps.app192IconUrl;
            }
            if (ps.app512IconUrl !== undefined) {
                set.app512IconUrl = ps.app512IconUrl;
            }
            if (ps.serverErrorImageUrl !== undefined) {
                set.serverErrorImageUrl = ps.serverErrorImageUrl;
            }
            if (ps.infoImageUrl !== undefined) {
                set.infoImageUrl = ps.infoImageUrl;
            }
            if (ps.notFoundImageUrl !== undefined) {
                set.notFoundImageUrl = ps.notFoundImageUrl;
            }
            if (ps.backgroundImageUrl !== undefined) {
                set.backgroundImageUrl = ps.backgroundImageUrl;
            }
            if (ps.logoImageUrl !== undefined) {
                set.logoImageUrl = ps.logoImageUrl;
            }
            if (ps.name !== undefined) {
                set.name = ps.name;
            }
            if (ps.shortName !== undefined) {
                set.shortName = ps.shortName;
            }
            if (ps.description !== undefined) {
                set.description = ps.description;
            }
            if (ps.defaultLightTheme !== undefined) {
                set.defaultLightTheme = ps.defaultLightTheme;
            }
            if (ps.defaultDarkTheme !== undefined) {
                set.defaultDarkTheme = ps.defaultDarkTheme;
            }
            if (ps.clientOptions !== undefined) {
                set.clientOptions = {
                    ...this.serverSettings.clientOptions,
                    ...ps.clientOptions
                };
            }
            if (ps.cacheRemoteFiles !== undefined) {
                set.cacheRemoteFiles = ps.cacheRemoteFiles;
            }
            if (ps.cacheRemoteSensitiveFiles !== undefined) {
                set.cacheRemoteSensitiveFiles = ps.cacheRemoteSensitiveFiles;
            }
            if (ps.emailRequiredForSignup !== undefined) {
                set.emailRequiredForSignup = ps.emailRequiredForSignup;
            }
            if (ps.enableHcaptcha !== undefined) {
                set.enableHcaptcha = ps.enableHcaptcha;
            }
            if (ps.hcaptchaSiteKey !== undefined) {
                set.hcaptchaSiteKey = ps.hcaptchaSiteKey;
            }
            if (ps.hcaptchaSecretKey !== undefined) {
                set.hcaptchaSecretKey = ps.hcaptchaSecretKey;
            }
            if (ps.enableMcaptcha !== undefined) {
                set.enableMcaptcha = ps.enableMcaptcha;
            }
            if (ps.mcaptchaSiteKey !== undefined) {
                set.mcaptchaSitekey = ps.mcaptchaSiteKey;
            }
            if (ps.mcaptchaInstanceUrl !== undefined) {
                set.mcaptchaInstanceUrl = ps.mcaptchaInstanceUrl;
            }
            if (ps.mcaptchaSecretKey !== undefined) {
                set.mcaptchaSecretKey = ps.mcaptchaSecretKey;
            }
            if (ps.enableRecaptcha !== undefined) {
                set.enableRecaptcha = ps.enableRecaptcha;
            }
            if (ps.recaptchaSiteKey !== undefined) {
                set.recaptchaSiteKey = ps.recaptchaSiteKey;
            }
            if (ps.recaptchaSecretKey !== undefined) {
                set.recaptchaSecretKey = ps.recaptchaSecretKey;
            }
            if (ps.enableTurnstile !== undefined) {
                set.enableTurnstile = ps.enableTurnstile;
            }
            if (ps.turnstileSiteKey !== undefined) {
                set.turnstileSiteKey = ps.turnstileSiteKey;
            }
            if (ps.turnstileSecretKey !== undefined) {
                set.turnstileSecretKey = ps.turnstileSecretKey;
            }
            if (ps.enableTestcaptcha !== undefined) {
                set.enableTestcaptcha = ps.enableTestcaptcha;
            }
            if (ps.googleAnalyticsMeasurementId !== undefined) {
                // 空文字列をnullにしたいので??は使わない
                // eslint-disable-next-line @typescript-eslint/prefer-nullish-coalescing
                set.googleAnalyticsMeasurementId = ps.googleAnalyticsMeasurementId || null;
            }
            if (ps.sensitiveMediaDetection !== undefined) {
                set.sensitiveMediaDetection = ps.sensitiveMediaDetection;
            }
            if (ps.sensitiveMediaDetectionSensitivity !== undefined) {
                set.sensitiveMediaDetectionSensitivity = ps.sensitiveMediaDetectionSensitivity;
            }
            if (ps.setSensitiveFlagAutomatically !== undefined) {
                set.setSensitiveFlagAutomatically = ps.setSensitiveFlagAutomatically;
            }
            if (ps.enableSensitiveMediaDetectionForVideos !== undefined) {
                set.enableSensitiveMediaDetectionForVideos = ps.enableSensitiveMediaDetectionForVideos;
            }
            if (ps.maintainerName !== undefined) {
                set.maintainerName = ps.maintainerName;
            }
            if (ps.maintainerEmail !== undefined) {
                set.maintainerEmail = ps.maintainerEmail;
            }
            if (Array.isArray(ps.langs)) {
                set.langs = ps.langs.filter(Boolean);
            }
            if (ps.enableEmail !== undefined) {
                set.enableEmail = ps.enableEmail;
            }
            if (ps.email !== undefined) {
                set.email = ps.email;
            }
            if (ps.smtpSecure !== undefined) {
                set.smtpSecure = ps.smtpSecure;
            }
            if (ps.smtpHost !== undefined) {
                set.smtpHost = ps.smtpHost;
            }
            if (ps.smtpPort !== undefined) {
                set.smtpPort = ps.smtpPort;
            }
            if (ps.smtpUser !== undefined) {
                set.smtpUser = ps.smtpUser;
            }
            if (ps.smtpPass !== undefined) {
                set.smtpPass = ps.smtpPass;
            }
            if (ps.enableServiceWorker !== undefined) {
                set.enableServiceWorker = ps.enableServiceWorker;
            }
            if (ps.swPublicKey !== undefined) {
                set.swPublicKey = ps.swPublicKey;
            }
            if (ps.swPrivateKey !== undefined) {
                set.swPrivateKey = ps.swPrivateKey;
            }
            if (ps.tosUrl !== undefined) {
                set.termsOfServiceUrl = ps.tosUrl;
            }
            if (ps.repositoryUrl !== undefined) {
                set.repositoryUrl = URL.canParse(ps.repositoryUrl) ? ps.repositoryUrl : null;
            }
            if (ps.feedbackUrl !== undefined) {
                set.feedbackUrl = ps.feedbackUrl;
            }
            if (ps.impressumUrl !== undefined) {
                set.impressumUrl = ps.impressumUrl;
            }
            if (ps.privacyPolicyUrl !== undefined) {
                set.privacyPolicyUrl = ps.privacyPolicyUrl;
            }
            if (ps.inquiryUrl !== undefined) {
                set.inquiryUrl = ps.inquiryUrl;
            }
            if (ps.useObjectStorage !== undefined) {
                set.useObjectStorage = ps.useObjectStorage;
            }
            if (ps.objectStorageBaseUrl !== undefined) {
                set.objectStorageBaseUrl = ps.objectStorageBaseUrl;
            }
            if (ps.objectStorageBucket !== undefined) {
                set.objectStorageBucket = ps.objectStorageBucket;
            }
            if (ps.objectStoragePrefix !== undefined) {
                set.objectStoragePrefix = ps.objectStoragePrefix;
            }
            if (ps.objectStorageEndpoint !== undefined) {
                set.objectStorageEndpoint = ps.objectStorageEndpoint;
            }
            if (ps.objectStorageRegion !== undefined) {
                set.objectStorageRegion = ps.objectStorageRegion;
            }
            if (ps.objectStoragePort !== undefined) {
                set.objectStoragePort = ps.objectStoragePort;
            }
            if (ps.objectStorageAccessKey !== undefined) {
                set.objectStorageAccessKey = ps.objectStorageAccessKey;
            }
            if (ps.objectStorageSecretKey !== undefined) {
                set.objectStorageSecretKey = ps.objectStorageSecretKey;
            }
            if (ps.objectStorageUseSSL !== undefined) {
                set.objectStorageUseSSL = ps.objectStorageUseSSL;
            }
            if (ps.objectStorageUseProxy !== undefined) {
                set.objectStorageUseProxy = ps.objectStorageUseProxy;
            }
            if (ps.objectStorageSetPublicRead !== undefined) {
                set.objectStorageSetPublicRead = ps.objectStorageSetPublicRead;
            }
            if (ps.objectStorageS3ForcePathStyle !== undefined) {
                set.objectStorageS3ForcePathStyle = ps.objectStorageS3ForcePathStyle;
            }
            if (ps.deeplAuthKey !== undefined) {
                if (ps.deeplAuthKey === '') {
                    set.deeplAuthKey = null;
                } else {
                    set.deeplAuthKey = ps.deeplAuthKey;
                }
            }
            if (ps.deeplIsPro !== undefined) {
                set.deeplIsPro = ps.deeplIsPro;
            }
            if (ps.enableIpLogging !== undefined) {
                set.enableIpLogging = ps.enableIpLogging;
            }
            if (ps.enableActiveEmailValidation !== undefined) {
                set.enableActiveEmailValidation = ps.enableActiveEmailValidation;
            }
            if (ps.enableVerifymailApi !== undefined) {
                set.enableVerifymailApi = ps.enableVerifymailApi;
            }
            if (ps.verifymailAuthKey !== undefined) {
                if (ps.verifymailAuthKey === '') {
                    set.verifymailAuthKey = null;
                } else {
                    set.verifymailAuthKey = ps.verifymailAuthKey;
                }
            }
            if (ps.enableTruemailApi !== undefined) {
                set.enableTruemailApi = ps.enableTruemailApi;
            }
            if (ps.truemailInstance !== undefined) {
                if (ps.truemailInstance === '') {
                    set.truemailInstance = null;
                } else {
                    set.truemailInstance = ps.truemailInstance;
                }
            }
            if (ps.truemailAuthKey !== undefined) {
                if (ps.truemailAuthKey === '') {
                    set.truemailAuthKey = null;
                } else {
                    set.truemailAuthKey = ps.truemailAuthKey;
                }
            }
            if (ps.enableChartsForRemoteUser !== undefined) {
                set.enableChartsForRemoteUser = ps.enableChartsForRemoteUser;
            }
            if (ps.enableChartsForFederatedInstances !== undefined) {
                set.enableChartsForFederatedInstances = ps.enableChartsForFederatedInstances;
            }
            if (ps.enableStatsForFederatedInstances !== undefined) {
                set.enableStatsForFederatedInstances = ps.enableStatsForFederatedInstances;
            }
            if (ps.enableServerMachineStats !== undefined) {
                set.enableServerMachineStats = ps.enableServerMachineStats;
            }
            if (ps.enableIdenticonGeneration !== undefined) {
                set.enableIdenticonGeneration = ps.enableIdenticonGeneration;
            }
            if (ps.serverRules !== undefined) {
                set.serverRules = ps.serverRules;
            }
            if (ps.preservedUsernames !== undefined) {
                set.preservedUsernames = ps.preservedUsernames;
            }
            if (ps.manifestJsonOverride !== undefined) {
                set.manifestJsonOverride = ps.manifestJsonOverride;
            }
            if (ps.enableFanoutTimeline !== undefined) {
                set.enableFanoutTimeline = ps.enableFanoutTimeline;
            }
            if (ps.enableFanoutTimelineDbFallback !== undefined) {
                set.enableFanoutTimelineDbFallback = ps.enableFanoutTimelineDbFallback;
            }
            if (ps.perLocalUserUserTimelineCacheMax !== undefined) {
                set.perLocalUserUserTimelineCacheMax = ps.perLocalUserUserTimelineCacheMax;
            }
            if (ps.perRemoteUserUserTimelineCacheMax !== undefined) {
                set.perRemoteUserUserTimelineCacheMax = ps.perRemoteUserUserTimelineCacheMax;
            }
            if (ps.perUserHomeTimelineCacheMax !== undefined) {
                set.perUserHomeTimelineCacheMax = ps.perUserHomeTimelineCacheMax;
            }
            if (ps.perUserListTimelineCacheMax !== undefined) {
                set.perUserListTimelineCacheMax = ps.perUserListTimelineCacheMax;
            }
            if (ps.enableReactionsBuffering !== undefined) {
                set.enableReactionsBuffering = ps.enableReactionsBuffering;
            }
            if (ps.notesPerOneAd !== undefined) {
                set.notesPerOneAd = ps.notesPerOneAd;
            }
            if (ps.bannedEmailDomains !== undefined) {
                set.bannedEmailDomains = ps.bannedEmailDomains;
            }
            if (ps.urlPreviewEnabled !== undefined) {
                set.urlPreviewEnabled = ps.urlPreviewEnabled;
            }
            if (ps.urlPreviewAllowRedirect !== undefined) {
                set.urlPreviewAllowRedirect = ps.urlPreviewAllowRedirect;
            }
            if (ps.urlPreviewTimeout !== undefined) {
                set.urlPreviewTimeout = ps.urlPreviewTimeout;
            }
            if (ps.urlPreviewMaximumContentLength !== undefined) {
                set.urlPreviewMaximumContentLength = ps.urlPreviewMaximumContentLength;
            }
            if (ps.urlPreviewRequireContentLength !== undefined) {
                set.urlPreviewRequireContentLength = ps.urlPreviewRequireContentLength;
            }
            if (ps.urlPreviewUserAgent !== undefined) {
                const value = (ps.urlPreviewUserAgent ?? '').trim();
                set.urlPreviewUserAgent = value === '' ? null : ps.urlPreviewUserAgent;
            }
            if (ps.summalyProxy !== undefined || ps.urlPreviewSummaryProxyUrl !== undefined) {
                const value = (ps.urlPreviewSummaryProxyUrl ?? ps.summalyProxy ?? '').trim();
                set.urlPreviewSummaryProxyUrl = value === '' ? null : value;
            }
            if (ps.federation !== undefined) {
                set.federation = ps.federation;
            }
            if (ps.deliverSuspendedSoftware !== undefined) {
                set.deliverSuspendedSoftware = ps.deliverSuspendedSoftware;
            }
            if (Array.isArray(ps.federationHosts)) {
                set.federationHosts = ps.federationHosts.filter(Boolean).map((x)=>x.toLowerCase());
            }
            if (ps.singleUserMode !== undefined) {
                set.singleUserMode = ps.singleUserMode;
            }
            if (ps.ugcVisibilityForVisitor !== undefined) {
                set.ugcVisibilityForVisitor = ps.ugcVisibilityForVisitor;
            }
            if (ps.proxyRemoteFiles !== undefined) {
                set.proxyRemoteFiles = ps.proxyRemoteFiles;
            }
            if (ps.signToActivityPubGet !== undefined) {
                set.signToActivityPubGet = ps.signToActivityPubGet;
            }
            if (ps.allowExternalApRedirect !== undefined) {
                set.allowExternalApRedirect = ps.allowExternalApRedirect;
            }
            if (ps.enableRemoteNotesCleaning !== undefined) {
                set.enableRemoteNotesCleaning = ps.enableRemoteNotesCleaning;
            }
            if (ps.remoteNotesCleaningExpiryDaysForEachNotes !== undefined) {
                set.remoteNotesCleaningExpiryDaysForEachNotes = ps.remoteNotesCleaningExpiryDaysForEachNotes;
            }
            if (ps.remoteNotesCleaningMaxProcessingDurationInMinutes !== undefined) {
                set.remoteNotesCleaningMaxProcessingDurationInMinutes = ps.remoteNotesCleaningMaxProcessingDurationInMinutes;
            }
            if (ps.showRoleBadgesOfRemoteUsers !== undefined) {
                set.showRoleBadgesOfRemoteUsers = ps.showRoleBadgesOfRemoteUsers;
            }
            const before = await this.metaService.fetch(true);
            await this.metaService.update(set);
            const after = await this.metaService.fetch(true);
            this.moderationLogService.log(me, 'updateServerSettings', {
                before,
                after
            });
        }), this.serverSettings = serverSettings, this.metaService = metaService, this.moderationLogService = moderationLogService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.meta)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiMeta === "undefined" ? Object : MiMeta,
        typeof MetaService === "undefined" ? Object : MetaService,
        typeof ModerationLogService === "undefined" ? Object : ModerationLogService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9hZG1pbi91cGRhdGUtbWV0YS50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0YWJsZSwgSW5qZWN0IH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuaW1wb3J0IHR5cGUgeyBNaU1ldGEgfSBmcm9tICdAL21vZGVscy9NZXRhLmpzJztcbmltcG9ydCB7IE1vZGVyYXRpb25Mb2dTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL01vZGVyYXRpb25Mb2dTZXJ2aWNlLmpzJztcbmltcG9ydCB7IEVuZHBvaW50IH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL2VuZHBvaW50LWJhc2UuanMnO1xuaW1wb3J0IHsgTWV0YVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvTWV0YVNlcnZpY2UuanMnO1xuXG5leHBvcnQgY29uc3QgbWV0YSA9IHtcblx0dGFnczogWydhZG1pbiddLFxuXG5cdHJlcXVpcmVDcmVkZW50aWFsOiB0cnVlLFxuXHRyZXF1aXJlQWRtaW46IHRydWUsXG5cdGtpbmQ6ICd3cml0ZTphZG1pbjptZXRhJyxcbn0gYXMgY29uc3Q7XG5cbmV4cG9ydCBjb25zdCBwYXJhbURlZiA9IHtcblx0dHlwZTogJ29iamVjdCcsXG5cdHByb3BlcnRpZXM6IHtcblx0XHRkaXNhYmxlUmVnaXN0cmF0aW9uOiB7IHR5cGU6ICdib29sZWFuJywgbnVsbGFibGU6IHRydWUgfSxcblx0XHRwaW5uZWRVc2Vyczoge1xuXHRcdFx0dHlwZTogJ2FycmF5JywgbnVsbGFibGU6IHRydWUsIGl0ZW1zOiB7XG5cdFx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0fSxcblx0XHR9LFxuXHRcdGhpZGRlblRhZ3M6IHtcblx0XHRcdHR5cGU6ICdhcnJheScsIG51bGxhYmxlOiB0cnVlLCBpdGVtczoge1xuXHRcdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdH0sXG5cdFx0fSxcblx0XHRibG9ja2VkSG9zdHM6IHtcblx0XHRcdHR5cGU6ICdhcnJheScsIG51bGxhYmxlOiB0cnVlLCBpdGVtczoge1xuXHRcdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdH0sXG5cdFx0fSxcblx0XHRzZW5zaXRpdmVXb3Jkczoge1xuXHRcdFx0dHlwZTogJ2FycmF5JywgbnVsbGFibGU6IHRydWUsIGl0ZW1zOiB7XG5cdFx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0fSxcblx0XHR9LFxuXHRcdHByb2hpYml0ZWRXb3Jkczoge1xuXHRcdFx0dHlwZTogJ2FycmF5JywgbnVsbGFibGU6IHRydWUsIGl0ZW1zOiB7XG5cdFx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0fSxcblx0XHR9LFxuXHRcdHByb2hpYml0ZWRXb3Jkc0Zvck5hbWVPZlVzZXI6IHtcblx0XHRcdHR5cGU6ICdhcnJheScsIG51bGxhYmxlOiB0cnVlLCBpdGVtczoge1xuXHRcdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdH0sXG5cdFx0fSxcblx0XHR0aGVtZUNvbG9yOiB7IHR5cGU6ICdzdHJpbmcnLCBudWxsYWJsZTogdHJ1ZSwgcGF0dGVybjogJ14jWzAtOWEtZkEtRl17Nn0kJyB9LFxuXHRcdG1hc2NvdEltYWdlVXJsOiB7IHR5cGU6ICdzdHJpbmcnLCBudWxsYWJsZTogdHJ1ZSB9LFxuXHRcdGJhbm5lclVybDogeyB0eXBlOiAnc3RyaW5nJywgbnVsbGFibGU6IHRydWUgfSxcblx0XHRzZXJ2ZXJFcnJvckltYWdlVXJsOiB7IHR5cGU6ICdzdHJpbmcnLCBudWxsYWJsZTogdHJ1ZSB9LFxuXHRcdGluZm9JbWFnZVVybDogeyB0eXBlOiAnc3RyaW5nJywgbnVsbGFibGU6IHRydWUgfSxcblx0XHRub3RGb3VuZEltYWdlVXJsOiB7IHR5cGU6ICdzdHJpbmcnLCBudWxsYWJsZTogdHJ1ZSB9LFxuXHRcdGljb25Vcmw6IHsgdHlwZTogJ3N0cmluZycsIG51bGxhYmxlOiB0cnVlIH0sXG5cdFx0YXBwMTkySWNvblVybDogeyB0eXBlOiAnc3RyaW5nJywgbnVsbGFibGU6IHRydWUgfSxcblx0XHRhcHA1MTJJY29uVXJsOiB7IHR5cGU6ICdzdHJpbmcnLCBudWxsYWJsZTogdHJ1ZSB9LFxuXHRcdGJhY2tncm91bmRJbWFnZVVybDogeyB0eXBlOiAnc3RyaW5nJywgbnVsbGFibGU6IHRydWUgfSxcblx0XHRsb2dvSW1hZ2VVcmw6IHsgdHlwZTogJ3N0cmluZycsIG51bGxhYmxlOiB0cnVlIH0sXG5cdFx0bmFtZTogeyB0eXBlOiAnc3RyaW5nJywgbnVsbGFibGU6IHRydWUgfSxcblx0XHRzaG9ydE5hbWU6IHsgdHlwZTogJ3N0cmluZycsIG51bGxhYmxlOiB0cnVlIH0sXG5cdFx0ZGVzY3JpcHRpb246IHsgdHlwZTogJ3N0cmluZycsIG51bGxhYmxlOiB0cnVlIH0sXG5cdFx0ZGVmYXVsdExpZ2h0VGhlbWU6IHsgdHlwZTogJ3N0cmluZycsIG51bGxhYmxlOiB0cnVlIH0sXG5cdFx0ZGVmYXVsdERhcmtUaGVtZTogeyB0eXBlOiAnc3RyaW5nJywgbnVsbGFibGU6IHRydWUgfSxcblx0XHRjbGllbnRPcHRpb25zOiB7XG5cdFx0XHR0eXBlOiAnb2JqZWN0JywgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0cHJvcGVydGllczoge1xuXHRcdFx0XHRlbnRyYW5jZVBhZ2VTdHlsZTogeyB0eXBlOiAnc3RyaW5nJywgbnVsbGFibGU6IGZhbHNlLCBlbnVtOiBbJ2NsYXNzaWMnLCAnc2ltcGxlJ10gfSxcblx0XHRcdFx0c2hvd1RpbWVsaW5lRm9yVmlzaXRvcjogeyB0eXBlOiAnYm9vbGVhbicsIG51bGxhYmxlOiBmYWxzZSB9LFxuXHRcdFx0XHRzaG93QWN0aXZpdGllc0ZvclZpc2l0b3I6IHsgdHlwZTogJ2Jvb2xlYW4nLCBudWxsYWJsZTogZmFsc2UgfSxcblx0XHRcdH0sXG5cdFx0fSxcblx0XHRjYWNoZVJlbW90ZUZpbGVzOiB7IHR5cGU6ICdib29sZWFuJyB9LFxuXHRcdGNhY2hlUmVtb3RlU2Vuc2l0aXZlRmlsZXM6IHsgdHlwZTogJ2Jvb2xlYW4nIH0sXG5cdFx0ZW1haWxSZXF1aXJlZEZvclNpZ251cDogeyB0eXBlOiAnYm9vbGVhbicgfSxcblx0XHRlbmFibGVIY2FwdGNoYTogeyB0eXBlOiAnYm9vbGVhbicgfSxcblx0XHRoY2FwdGNoYVNpdGVLZXk6IHsgdHlwZTogJ3N0cmluZycsIG51bGxhYmxlOiB0cnVlIH0sXG5cdFx0aGNhcHRjaGFTZWNyZXRLZXk6IHsgdHlwZTogJ3N0cmluZycsIG51bGxhYmxlOiB0cnVlIH0sXG5cdFx0ZW5hYmxlTWNhcHRjaGE6IHsgdHlwZTogJ2Jvb2xlYW4nIH0sXG5cdFx0bWNhcHRjaGFTaXRlS2V5OiB7IHR5cGU6ICdzdHJpbmcnLCBudWxsYWJsZTogdHJ1ZSB9LFxuXHRcdG1jYXB0Y2hhSW5zdGFuY2VVcmw6IHsgdHlwZTogJ3N0cmluZycsIG51bGxhYmxlOiB0cnVlIH0sXG5cdFx0bWNhcHRjaGFTZWNyZXRLZXk6IHsgdHlwZTogJ3N0cmluZycsIG51bGxhYmxlOiB0cnVlIH0sXG5cdFx0ZW5hYmxlUmVjYXB0Y2hhOiB7IHR5cGU6ICdib29sZWFuJyB9LFxuXHRcdHJlY2FwdGNoYVNpdGVLZXk6IHsgdHlwZTogJ3N0cmluZycsIG51bGxhYmxlOiB0cnVlIH0sXG5cdFx0cmVjYXB0Y2hhU2VjcmV0S2V5OiB7IHR5cGU6ICdzdHJpbmcnLCBudWxsYWJsZTogdHJ1ZSB9LFxuXHRcdGVuYWJsZVR1cm5zdGlsZTogeyB0eXBlOiAnYm9vbGVhbicgfSxcblx0XHR0dXJuc3RpbGVTaXRlS2V5OiB7IHR5cGU6ICdzdHJpbmcnLCBudWxsYWJsZTogdHJ1ZSB9LFxuXHRcdHR1cm5zdGlsZVNlY3JldEtleTogeyB0eXBlOiAnc3RyaW5nJywgbnVsbGFibGU6IHRydWUgfSxcblx0XHRlbmFibGVUZXN0Y2FwdGNoYTogeyB0eXBlOiAnYm9vbGVhbicgfSxcblx0XHRnb29nbGVBbmFseXRpY3NNZWFzdXJlbWVudElkOiB7IHR5cGU6ICdzdHJpbmcnLCBudWxsYWJsZTogdHJ1ZSB9LFxuXHRcdHNlbnNpdGl2ZU1lZGlhRGV0ZWN0aW9uOiB7IHR5cGU6ICdzdHJpbmcnLCBlbnVtOiBbJ25vbmUnLCAnYWxsJywgJ2xvY2FsJywgJ3JlbW90ZSddIH0sXG5cdFx0c2Vuc2l0aXZlTWVkaWFEZXRlY3Rpb25TZW5zaXRpdml0eTogeyB0eXBlOiAnc3RyaW5nJywgZW51bTogWydtZWRpdW0nLCAnbG93JywgJ2hpZ2gnLCAndmVyeUxvdycsICd2ZXJ5SGlnaCddIH0sXG5cdFx0c2V0U2Vuc2l0aXZlRmxhZ0F1dG9tYXRpY2FsbHk6IHsgdHlwZTogJ2Jvb2xlYW4nIH0sXG5cdFx0ZW5hYmxlU2Vuc2l0aXZlTWVkaWFEZXRlY3Rpb25Gb3JWaWRlb3M6IHsgdHlwZTogJ2Jvb2xlYW4nIH0sXG5cdFx0bWFpbnRhaW5lck5hbWU6IHsgdHlwZTogJ3N0cmluZycsIG51bGxhYmxlOiB0cnVlIH0sXG5cdFx0bWFpbnRhaW5lckVtYWlsOiB7IHR5cGU6ICdzdHJpbmcnLCBudWxsYWJsZTogdHJ1ZSB9LFxuXHRcdGxhbmdzOiB7XG5cdFx0XHR0eXBlOiAnYXJyYXknLCBpdGVtczoge1xuXHRcdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdH0sXG5cdFx0fSxcblx0XHRkZWVwbEF1dGhLZXk6IHsgdHlwZTogJ3N0cmluZycsIG51bGxhYmxlOiB0cnVlIH0sXG5cdFx0ZGVlcGxJc1BybzogeyB0eXBlOiAnYm9vbGVhbicgfSxcblx0XHRlbmFibGVFbWFpbDogeyB0eXBlOiAnYm9vbGVhbicgfSxcblx0XHRlbWFpbDogeyB0eXBlOiAnc3RyaW5nJywgbnVsbGFibGU6IHRydWUgfSxcblx0XHRzbXRwU2VjdXJlOiB7IHR5cGU6ICdib29sZWFuJyB9LFxuXHRcdHNtdHBIb3N0OiB7IHR5cGU6ICdzdHJpbmcnLCBudWxsYWJsZTogdHJ1ZSB9LFxuXHRcdHNtdHBQb3J0OiB7IHR5cGU6ICdpbnRlZ2VyJywgbnVsbGFibGU6IHRydWUgfSxcblx0XHRzbXRwVXNlcjogeyB0eXBlOiAnc3RyaW5nJywgbnVsbGFibGU6IHRydWUgfSxcblx0XHRzbXRwUGFzczogeyB0eXBlOiAnc3RyaW5nJywgbnVsbGFibGU6IHRydWUgfSxcblx0XHRlbmFibGVTZXJ2aWNlV29ya2VyOiB7IHR5cGU6ICdib29sZWFuJyB9LFxuXHRcdHN3UHVibGljS2V5OiB7IHR5cGU6ICdzdHJpbmcnLCBudWxsYWJsZTogdHJ1ZSB9LFxuXHRcdHN3UHJpdmF0ZUtleTogeyB0eXBlOiAnc3RyaW5nJywgbnVsbGFibGU6IHRydWUgfSxcblx0XHR0b3NVcmw6IHsgdHlwZTogJ3N0cmluZycsIG51bGxhYmxlOiB0cnVlIH0sXG5cdFx0cmVwb3NpdG9yeVVybDogeyB0eXBlOiAnc3RyaW5nJywgbnVsbGFibGU6IHRydWUgfSxcblx0XHRmZWVkYmFja1VybDogeyB0eXBlOiAnc3RyaW5nJywgbnVsbGFibGU6IHRydWUgfSxcblx0XHRpbXByZXNzdW1Vcmw6IHsgdHlwZTogJ3N0cmluZycsIG51bGxhYmxlOiB0cnVlIH0sXG5cdFx0cHJpdmFjeVBvbGljeVVybDogeyB0eXBlOiAnc3RyaW5nJywgbnVsbGFibGU6IHRydWUgfSxcblx0XHRpbnF1aXJ5VXJsOiB7IHR5cGU6ICdzdHJpbmcnLCBudWxsYWJsZTogdHJ1ZSB9LFxuXHRcdHVzZU9iamVjdFN0b3JhZ2U6IHsgdHlwZTogJ2Jvb2xlYW4nIH0sXG5cdFx0b2JqZWN0U3RvcmFnZUJhc2VVcmw6IHsgdHlwZTogJ3N0cmluZycsIG51bGxhYmxlOiB0cnVlIH0sXG5cdFx0b2JqZWN0U3RvcmFnZUJ1Y2tldDogeyB0eXBlOiAnc3RyaW5nJywgbnVsbGFibGU6IHRydWUgfSxcblx0XHRvYmplY3RTdG9yYWdlUHJlZml4OiB7IHR5cGU6ICdzdHJpbmcnLCBwYXR0ZXJuOiAvXlthLXpBLVowLTktLl9dKiQvLnNvdXJjZSwgbnVsbGFibGU6IHRydWUgfSxcblx0XHRvYmplY3RTdG9yYWdlRW5kcG9pbnQ6IHsgdHlwZTogJ3N0cmluZycsIG51bGxhYmxlOiB0cnVlIH0sXG5cdFx0b2JqZWN0U3RvcmFnZVJlZ2lvbjogeyB0eXBlOiAnc3RyaW5nJywgbnVsbGFibGU6IHRydWUgfSxcblx0XHRvYmplY3RTdG9yYWdlUG9ydDogeyB0eXBlOiAnaW50ZWdlcicsIG51bGxhYmxlOiB0cnVlIH0sXG5cdFx0b2JqZWN0U3RvcmFnZUFjY2Vzc0tleTogeyB0eXBlOiAnc3RyaW5nJywgbnVsbGFibGU6IHRydWUgfSxcblx0XHRvYmplY3RTdG9yYWdlU2VjcmV0S2V5OiB7IHR5cGU6ICdzdHJpbmcnLCBudWxsYWJsZTogdHJ1ZSB9LFxuXHRcdG9iamVjdFN0b3JhZ2VVc2VTU0w6IHsgdHlwZTogJ2Jvb2xlYW4nIH0sXG5cdFx0b2JqZWN0U3RvcmFnZVVzZVByb3h5OiB7IHR5cGU6ICdib29sZWFuJyB9LFxuXHRcdG9iamVjdFN0b3JhZ2VTZXRQdWJsaWNSZWFkOiB7IHR5cGU6ICdib29sZWFuJyB9LFxuXHRcdG9iamVjdFN0b3JhZ2VTM0ZvcmNlUGF0aFN0eWxlOiB7IHR5cGU6ICdib29sZWFuJyB9LFxuXHRcdGVuYWJsZUlwTG9nZ2luZzogeyB0eXBlOiAnYm9vbGVhbicgfSxcblx0XHRlbmFibGVBY3RpdmVFbWFpbFZhbGlkYXRpb246IHsgdHlwZTogJ2Jvb2xlYW4nIH0sXG5cdFx0ZW5hYmxlVmVyaWZ5bWFpbEFwaTogeyB0eXBlOiAnYm9vbGVhbicgfSxcblx0XHR2ZXJpZnltYWlsQXV0aEtleTogeyB0eXBlOiAnc3RyaW5nJywgbnVsbGFibGU6IHRydWUgfSxcblx0XHRlbmFibGVUcnVlbWFpbEFwaTogeyB0eXBlOiAnYm9vbGVhbicgfSxcblx0XHR0cnVlbWFpbEluc3RhbmNlOiB7IHR5cGU6ICdzdHJpbmcnLCBudWxsYWJsZTogdHJ1ZSB9LFxuXHRcdHRydWVtYWlsQXV0aEtleTogeyB0eXBlOiAnc3RyaW5nJywgbnVsbGFibGU6IHRydWUgfSxcblx0XHRlbmFibGVDaGFydHNGb3JSZW1vdGVVc2VyOiB7IHR5cGU6ICdib29sZWFuJyB9LFxuXHRcdGVuYWJsZUNoYXJ0c0ZvckZlZGVyYXRlZEluc3RhbmNlczogeyB0eXBlOiAnYm9vbGVhbicgfSxcblx0XHRlbmFibGVTdGF0c0ZvckZlZGVyYXRlZEluc3RhbmNlczogeyB0eXBlOiAnYm9vbGVhbicgfSxcblx0XHRlbmFibGVTZXJ2ZXJNYWNoaW5lU3RhdHM6IHsgdHlwZTogJ2Jvb2xlYW4nIH0sXG5cdFx0ZW5hYmxlSWRlbnRpY29uR2VuZXJhdGlvbjogeyB0eXBlOiAnYm9vbGVhbicgfSxcblx0XHRzZXJ2ZXJSdWxlczogeyB0eXBlOiAnYXJyYXknLCBpdGVtczogeyB0eXBlOiAnc3RyaW5nJyB9IH0sXG5cdFx0YmFubmVkRW1haWxEb21haW5zOiB7IHR5cGU6ICdhcnJheScsIGl0ZW1zOiB7IHR5cGU6ICdzdHJpbmcnIH0gfSxcblx0XHRwcmVzZXJ2ZWRVc2VybmFtZXM6IHsgdHlwZTogJ2FycmF5JywgaXRlbXM6IHsgdHlwZTogJ3N0cmluZycgfSB9LFxuXHRcdG1hbmlmZXN0SnNvbk92ZXJyaWRlOiB7IHR5cGU6ICdzdHJpbmcnIH0sXG5cdFx0ZW5hYmxlRmFub3V0VGltZWxpbmU6IHsgdHlwZTogJ2Jvb2xlYW4nIH0sXG5cdFx0ZW5hYmxlRmFub3V0VGltZWxpbmVEYkZhbGxiYWNrOiB7IHR5cGU6ICdib29sZWFuJyB9LFxuXHRcdHBlckxvY2FsVXNlclVzZXJUaW1lbGluZUNhY2hlTWF4OiB7IHR5cGU6ICdpbnRlZ2VyJyB9LFxuXHRcdHBlclJlbW90ZVVzZXJVc2VyVGltZWxpbmVDYWNoZU1heDogeyB0eXBlOiAnaW50ZWdlcicgfSxcblx0XHRwZXJVc2VySG9tZVRpbWVsaW5lQ2FjaGVNYXg6IHsgdHlwZTogJ2ludGVnZXInIH0sXG5cdFx0cGVyVXNlckxpc3RUaW1lbGluZUNhY2hlTWF4OiB7IHR5cGU6ICdpbnRlZ2VyJyB9LFxuXHRcdGVuYWJsZVJlYWN0aW9uc0J1ZmZlcmluZzogeyB0eXBlOiAnYm9vbGVhbicgfSxcblx0XHRub3Rlc1Blck9uZUFkOiB7IHR5cGU6ICdpbnRlZ2VyJyB9LFxuXHRcdHNpbGVuY2VkSG9zdHM6IHtcblx0XHRcdHR5cGU6ICdhcnJheScsXG5cdFx0XHRudWxsYWJsZTogdHJ1ZSxcblx0XHRcdGl0ZW1zOiB7XG5cdFx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0fSxcblx0XHR9LFxuXHRcdG1lZGlhU2lsZW5jZWRIb3N0czoge1xuXHRcdFx0dHlwZTogJ2FycmF5Jyxcblx0XHRcdG51bGxhYmxlOiB0cnVlLFxuXHRcdFx0aXRlbXM6IHtcblx0XHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHR9LFxuXHRcdH0sXG5cdFx0c3VtbWFseVByb3h5OiB7XG5cdFx0XHR0eXBlOiAnc3RyaW5nJywgbnVsbGFibGU6IHRydWUsXG5cdFx0XHRkZXNjcmlwdGlvbjogJ1tEZXByZWNhdGVkXSBVc2UgXCJ1cmxQcmV2aWV3U3VtbWFyeVByb3h5VXJsXCIgaW5zdGVhZC4nLFxuXHRcdH0sXG5cdFx0dXJsUHJldmlld0VuYWJsZWQ6IHsgdHlwZTogJ2Jvb2xlYW4nIH0sXG5cdFx0dXJsUHJldmlld0FsbG93UmVkaXJlY3Q6IHsgdHlwZTogJ2Jvb2xlYW4nIH0sXG5cdFx0dXJsUHJldmlld1RpbWVvdXQ6IHsgdHlwZTogJ2ludGVnZXInIH0sXG5cdFx0dXJsUHJldmlld01heGltdW1Db250ZW50TGVuZ3RoOiB7IHR5cGU6ICdpbnRlZ2VyJyB9LFxuXHRcdHVybFByZXZpZXdSZXF1aXJlQ29udGVudExlbmd0aDogeyB0eXBlOiAnYm9vbGVhbicgfSxcblx0XHR1cmxQcmV2aWV3VXNlckFnZW50OiB7IHR5cGU6ICdzdHJpbmcnLCBudWxsYWJsZTogdHJ1ZSB9LFxuXHRcdHVybFByZXZpZXdTdW1tYXJ5UHJveHlVcmw6IHsgdHlwZTogJ3N0cmluZycsIG51bGxhYmxlOiB0cnVlIH0sXG5cdFx0ZmVkZXJhdGlvbjoge1xuXHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRlbnVtOiBbJ2FsbCcsICdub25lJywgJ3NwZWNpZmllZCddLFxuXHRcdH0sXG5cdFx0ZmVkZXJhdGlvbkhvc3RzOiB7XG5cdFx0XHR0eXBlOiAnYXJyYXknLFxuXHRcdFx0aXRlbXM6IHtcblx0XHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHR9LFxuXHRcdH0sXG5cdFx0ZGVsaXZlclN1c3BlbmRlZFNvZnR3YXJlOiB7XG5cdFx0XHR0eXBlOiAnYXJyYXknLFxuXHRcdFx0aXRlbXM6IHtcblx0XHRcdFx0dHlwZTogJ29iamVjdCcsXG5cdFx0XHRcdHByb3BlcnRpZXM6IHtcblx0XHRcdFx0XHRzb2Z0d2FyZTogeyB0eXBlOiAnc3RyaW5nJyB9LFxuXHRcdFx0XHRcdHZlcnNpb25SYW5nZTogeyB0eXBlOiAnc3RyaW5nJyB9LFxuXHRcdFx0XHR9LFxuXHRcdFx0XHRyZXF1aXJlZDogWydzb2Z0d2FyZScsICd2ZXJzaW9uUmFuZ2UnXSxcblx0XHRcdH0sXG5cdFx0fSxcblx0XHRzaW5nbGVVc2VyTW9kZTogeyB0eXBlOiAnYm9vbGVhbicgfSxcblx0XHR1Z2NWaXNpYmlsaXR5Rm9yVmlzaXRvcjoge1xuXHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRlbnVtOiBbJ2FsbCcsICdsb2NhbCcsICdub25lJ10sXG5cdFx0fSxcblx0XHRwcm94eVJlbW90ZUZpbGVzOiB7IHR5cGU6ICdib29sZWFuJyB9LFxuXHRcdHNpZ25Ub0FjdGl2aXR5UHViR2V0OiB7IHR5cGU6ICdib29sZWFuJyB9LFxuXHRcdGFsbG93RXh0ZXJuYWxBcFJlZGlyZWN0OiB7IHR5cGU6ICdib29sZWFuJyB9LFxuXHRcdGVuYWJsZVJlbW90ZU5vdGVzQ2xlYW5pbmc6IHsgdHlwZTogJ2Jvb2xlYW4nIH0sXG5cdFx0cmVtb3RlTm90ZXNDbGVhbmluZ0V4cGlyeURheXNGb3JFYWNoTm90ZXM6IHsgdHlwZTogJ251bWJlcicgfSxcblx0XHRyZW1vdGVOb3Rlc0NsZWFuaW5nTWF4UHJvY2Vzc2luZ0R1cmF0aW9uSW5NaW51dGVzOiB7IHR5cGU6ICdudW1iZXInIH0sXG5cdFx0c2hvd1JvbGVCYWRnZXNPZlJlbW90ZVVzZXJzOiB7IHR5cGU6ICdib29sZWFuJyB9LFxuXHR9LFxuXHRyZXF1aXJlZDogW10sXG59IGFzIGNvbnN0O1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgZGVmYXVsdCBjbGFzcyBleHRlbmRzIEVuZHBvaW50PHR5cGVvZiBtZXRhLCB0eXBlb2YgcGFyYW1EZWY+IHsgLy8gZXNsaW50LWRpc2FibGUtbGluZSBpbXBvcnQvbm8tZGVmYXVsdC1leHBvcnRcblx0Y29uc3RydWN0b3IoXG5cdFx0QEluamVjdChESS5tZXRhKVxuXHRcdHByaXZhdGUgc2VydmVyU2V0dGluZ3M6IE1pTWV0YSxcblxuXHRcdHByaXZhdGUgbWV0YVNlcnZpY2U6IE1ldGFTZXJ2aWNlLFxuXHRcdHByaXZhdGUgbW9kZXJhdGlvbkxvZ1NlcnZpY2U6IE1vZGVyYXRpb25Mb2dTZXJ2aWNlLFxuXHQpIHtcblx0XHRzdXBlcihtZXRhLCBwYXJhbURlZiwgYXN5bmMgKHBzLCBtZSkgPT4ge1xuXHRcdFx0Y29uc3Qgc2V0ID0ge30gYXMgUGFydGlhbDxNaU1ldGE+O1xuXG5cdFx0XHRpZiAodHlwZW9mIHBzLmRpc2FibGVSZWdpc3RyYXRpb24gPT09ICdib29sZWFuJykge1xuXHRcdFx0XHRzZXQuZGlzYWJsZVJlZ2lzdHJhdGlvbiA9IHBzLmRpc2FibGVSZWdpc3RyYXRpb247XG5cdFx0XHR9XG5cblx0XHRcdGlmIChBcnJheS5pc0FycmF5KHBzLnBpbm5lZFVzZXJzKSkge1xuXHRcdFx0XHRzZXQucGlubmVkVXNlcnMgPSBwcy5waW5uZWRVc2Vycy5maWx0ZXIoQm9vbGVhbik7XG5cdFx0XHR9XG5cblx0XHRcdGlmIChBcnJheS5pc0FycmF5KHBzLmhpZGRlblRhZ3MpKSB7XG5cdFx0XHRcdHNldC5oaWRkZW5UYWdzID0gcHMuaGlkZGVuVGFncy5maWx0ZXIoQm9vbGVhbik7XG5cdFx0XHR9XG5cblx0XHRcdGlmIChBcnJheS5pc0FycmF5KHBzLmJsb2NrZWRIb3N0cykpIHtcblx0XHRcdFx0c2V0LmJsb2NrZWRIb3N0cyA9IHBzLmJsb2NrZWRIb3N0cy5maWx0ZXIoQm9vbGVhbikubWFwKHggPT4geC50b0xvd2VyQ2FzZSgpKTtcblx0XHRcdH1cblxuXHRcdFx0aWYgKEFycmF5LmlzQXJyYXkocHMuc2Vuc2l0aXZlV29yZHMpKSB7XG5cdFx0XHRcdHNldC5zZW5zaXRpdmVXb3JkcyA9IHBzLnNlbnNpdGl2ZVdvcmRzLmZpbHRlcihCb29sZWFuKTtcblx0XHRcdH1cblx0XHRcdGlmIChBcnJheS5pc0FycmF5KHBzLnByb2hpYml0ZWRXb3JkcykpIHtcblx0XHRcdFx0c2V0LnByb2hpYml0ZWRXb3JkcyA9IHBzLnByb2hpYml0ZWRXb3Jkcy5maWx0ZXIoQm9vbGVhbik7XG5cdFx0XHR9XG5cdFx0XHRpZiAoQXJyYXkuaXNBcnJheShwcy5wcm9oaWJpdGVkV29yZHNGb3JOYW1lT2ZVc2VyKSkge1xuXHRcdFx0XHRzZXQucHJvaGliaXRlZFdvcmRzRm9yTmFtZU9mVXNlciA9IHBzLnByb2hpYml0ZWRXb3Jkc0Zvck5hbWVPZlVzZXIuZmlsdGVyKEJvb2xlYW4pO1xuXHRcdFx0fVxuXHRcdFx0aWYgKEFycmF5LmlzQXJyYXkocHMuc2lsZW5jZWRIb3N0cykpIHtcblx0XHRcdFx0bGV0IGxhc3RWYWx1ZSA9ICcnO1xuXHRcdFx0XHRzZXQuc2lsZW5jZWRIb3N0cyA9IHBzLnNpbGVuY2VkSG9zdHMuc29ydCgpLmZpbHRlcigoaCkgPT4ge1xuXHRcdFx0XHRcdGNvbnN0IGx2ID0gbGFzdFZhbHVlO1xuXHRcdFx0XHRcdGxhc3RWYWx1ZSA9IGg7XG5cdFx0XHRcdFx0cmV0dXJuIGggIT09ICcnICYmIGggIT09IGx2ICYmICFzZXQuYmxvY2tlZEhvc3RzPy5pbmNsdWRlcyhoKTtcblx0XHRcdFx0fSk7XG5cdFx0XHR9XG5cdFx0XHRpZiAoQXJyYXkuaXNBcnJheShwcy5tZWRpYVNpbGVuY2VkSG9zdHMpKSB7XG5cdFx0XHRcdGxldCBsYXN0VmFsdWUgPSAnJztcblx0XHRcdFx0c2V0Lm1lZGlhU2lsZW5jZWRIb3N0cyA9IHBzLm1lZGlhU2lsZW5jZWRIb3N0cy5zb3J0KCkuZmlsdGVyKChoKSA9PiB7XG5cdFx0XHRcdFx0Y29uc3QgbHYgPSBsYXN0VmFsdWU7XG5cdFx0XHRcdFx0bGFzdFZhbHVlID0gaDtcblx0XHRcdFx0XHRyZXR1cm4gaCAhPT0gJycgJiYgaCAhPT0gbHYgJiYgIXNldC5ibG9ja2VkSG9zdHM/LmluY2x1ZGVzKGgpO1xuXHRcdFx0XHR9KTtcblx0XHRcdH1cblx0XHRcdGlmIChwcy50aGVtZUNvbG9yICE9PSB1bmRlZmluZWQpIHtcblx0XHRcdFx0c2V0LnRoZW1lQ29sb3IgPSBwcy50aGVtZUNvbG9yO1xuXHRcdFx0fVxuXG5cdFx0XHRpZiAocHMubWFzY290SW1hZ2VVcmwgIT09IHVuZGVmaW5lZCkge1xuXHRcdFx0XHRzZXQubWFzY290SW1hZ2VVcmwgPSBwcy5tYXNjb3RJbWFnZVVybDtcblx0XHRcdH1cblxuXHRcdFx0aWYgKHBzLmJhbm5lclVybCAhPT0gdW5kZWZpbmVkKSB7XG5cdFx0XHRcdHNldC5iYW5uZXJVcmwgPSBwcy5iYW5uZXJVcmw7XG5cdFx0XHR9XG5cblx0XHRcdGlmIChwcy5pY29uVXJsICE9PSB1bmRlZmluZWQpIHtcblx0XHRcdFx0c2V0Lmljb25VcmwgPSBwcy5pY29uVXJsO1xuXHRcdFx0fVxuXG5cdFx0XHRpZiAocHMuYXBwMTkySWNvblVybCAhPT0gdW5kZWZpbmVkKSB7XG5cdFx0XHRcdHNldC5hcHAxOTJJY29uVXJsID0gcHMuYXBwMTkySWNvblVybDtcblx0XHRcdH1cblxuXHRcdFx0aWYgKHBzLmFwcDUxMkljb25VcmwgIT09IHVuZGVmaW5lZCkge1xuXHRcdFx0XHRzZXQuYXBwNTEySWNvblVybCA9IHBzLmFwcDUxMkljb25Vcmw7XG5cdFx0XHR9XG5cblx0XHRcdGlmIChwcy5zZXJ2ZXJFcnJvckltYWdlVXJsICE9PSB1bmRlZmluZWQpIHtcblx0XHRcdFx0c2V0LnNlcnZlckVycm9ySW1hZ2VVcmwgPSBwcy5zZXJ2ZXJFcnJvckltYWdlVXJsO1xuXHRcdFx0fVxuXG5cdFx0XHRpZiAocHMuaW5mb0ltYWdlVXJsICE9PSB1bmRlZmluZWQpIHtcblx0XHRcdFx0c2V0LmluZm9JbWFnZVVybCA9IHBzLmluZm9JbWFnZVVybDtcblx0XHRcdH1cblxuXHRcdFx0aWYgKHBzLm5vdEZvdW5kSW1hZ2VVcmwgIT09IHVuZGVmaW5lZCkge1xuXHRcdFx0XHRzZXQubm90Rm91bmRJbWFnZVVybCA9IHBzLm5vdEZvdW5kSW1hZ2VVcmw7XG5cdFx0XHR9XG5cblx0XHRcdGlmIChwcy5iYWNrZ3JvdW5kSW1hZ2VVcmwgIT09IHVuZGVmaW5lZCkge1xuXHRcdFx0XHRzZXQuYmFja2dyb3VuZEltYWdlVXJsID0gcHMuYmFja2dyb3VuZEltYWdlVXJsO1xuXHRcdFx0fVxuXG5cdFx0XHRpZiAocHMubG9nb0ltYWdlVXJsICE9PSB1bmRlZmluZWQpIHtcblx0XHRcdFx0c2V0LmxvZ29JbWFnZVVybCA9IHBzLmxvZ29JbWFnZVVybDtcblx0XHRcdH1cblxuXHRcdFx0aWYgKHBzLm5hbWUgIT09IHVuZGVmaW5lZCkge1xuXHRcdFx0XHRzZXQubmFtZSA9IHBzLm5hbWU7XG5cdFx0XHR9XG5cblx0XHRcdGlmIChwcy5zaG9ydE5hbWUgIT09IHVuZGVmaW5lZCkge1xuXHRcdFx0XHRzZXQuc2hvcnROYW1lID0gcHMuc2hvcnROYW1lO1xuXHRcdFx0fVxuXG5cdFx0XHRpZiAocHMuZGVzY3JpcHRpb24gIT09IHVuZGVmaW5lZCkge1xuXHRcdFx0XHRzZXQuZGVzY3JpcHRpb24gPSBwcy5kZXNjcmlwdGlvbjtcblx0XHRcdH1cblxuXHRcdFx0aWYgKHBzLmRlZmF1bHRMaWdodFRoZW1lICE9PSB1bmRlZmluZWQpIHtcblx0XHRcdFx0c2V0LmRlZmF1bHRMaWdodFRoZW1lID0gcHMuZGVmYXVsdExpZ2h0VGhlbWU7XG5cdFx0XHR9XG5cblx0XHRcdGlmIChwcy5kZWZhdWx0RGFya1RoZW1lICE9PSB1bmRlZmluZWQpIHtcblx0XHRcdFx0c2V0LmRlZmF1bHREYXJrVGhlbWUgPSBwcy5kZWZhdWx0RGFya1RoZW1lO1xuXHRcdFx0fVxuXG5cdFx0XHRpZiAocHMuY2xpZW50T3B0aW9ucyAhPT0gdW5kZWZpbmVkKSB7XG5cdFx0XHRcdHNldC5jbGllbnRPcHRpb25zID0ge1xuXHRcdFx0XHRcdC4uLnRoaXMuc2VydmVyU2V0dGluZ3MuY2xpZW50T3B0aW9ucyxcblx0XHRcdFx0XHQuLi5wcy5jbGllbnRPcHRpb25zLFxuXHRcdFx0XHR9O1xuXHRcdFx0fVxuXG5cdFx0XHRpZiAocHMuY2FjaGVSZW1vdGVGaWxlcyAhPT0gdW5kZWZpbmVkKSB7XG5cdFx0XHRcdHNldC5jYWNoZVJlbW90ZUZpbGVzID0gcHMuY2FjaGVSZW1vdGVGaWxlcztcblx0XHRcdH1cblxuXHRcdFx0aWYgKHBzLmNhY2hlUmVtb3RlU2Vuc2l0aXZlRmlsZXMgIT09IHVuZGVmaW5lZCkge1xuXHRcdFx0XHRzZXQuY2FjaGVSZW1vdGVTZW5zaXRpdmVGaWxlcyA9IHBzLmNhY2hlUmVtb3RlU2Vuc2l0aXZlRmlsZXM7XG5cdFx0XHR9XG5cblx0XHRcdGlmIChwcy5lbWFpbFJlcXVpcmVkRm9yU2lnbnVwICE9PSB1bmRlZmluZWQpIHtcblx0XHRcdFx0c2V0LmVtYWlsUmVxdWlyZWRGb3JTaWdudXAgPSBwcy5lbWFpbFJlcXVpcmVkRm9yU2lnbnVwO1xuXHRcdFx0fVxuXG5cdFx0XHRpZiAocHMuZW5hYmxlSGNhcHRjaGEgIT09IHVuZGVmaW5lZCkge1xuXHRcdFx0XHRzZXQuZW5hYmxlSGNhcHRjaGEgPSBwcy5lbmFibGVIY2FwdGNoYTtcblx0XHRcdH1cblxuXHRcdFx0aWYgKHBzLmhjYXB0Y2hhU2l0ZUtleSAhPT0gdW5kZWZpbmVkKSB7XG5cdFx0XHRcdHNldC5oY2FwdGNoYVNpdGVLZXkgPSBwcy5oY2FwdGNoYVNpdGVLZXk7XG5cdFx0XHR9XG5cblx0XHRcdGlmIChwcy5oY2FwdGNoYVNlY3JldEtleSAhPT0gdW5kZWZpbmVkKSB7XG5cdFx0XHRcdHNldC5oY2FwdGNoYVNlY3JldEtleSA9IHBzLmhjYXB0Y2hhU2VjcmV0S2V5O1xuXHRcdFx0fVxuXG5cdFx0XHRpZiAocHMuZW5hYmxlTWNhcHRjaGEgIT09IHVuZGVmaW5lZCkge1xuXHRcdFx0XHRzZXQuZW5hYmxlTWNhcHRjaGEgPSBwcy5lbmFibGVNY2FwdGNoYTtcblx0XHRcdH1cblxuXHRcdFx0aWYgKHBzLm1jYXB0Y2hhU2l0ZUtleSAhPT0gdW5kZWZpbmVkKSB7XG5cdFx0XHRcdHNldC5tY2FwdGNoYVNpdGVrZXkgPSBwcy5tY2FwdGNoYVNpdGVLZXk7XG5cdFx0XHR9XG5cblx0XHRcdGlmIChwcy5tY2FwdGNoYUluc3RhbmNlVXJsICE9PSB1bmRlZmluZWQpIHtcblx0XHRcdFx0c2V0Lm1jYXB0Y2hhSW5zdGFuY2VVcmwgPSBwcy5tY2FwdGNoYUluc3RhbmNlVXJsO1xuXHRcdFx0fVxuXG5cdFx0XHRpZiAocHMubWNhcHRjaGFTZWNyZXRLZXkgIT09IHVuZGVmaW5lZCkge1xuXHRcdFx0XHRzZXQubWNhcHRjaGFTZWNyZXRLZXkgPSBwcy5tY2FwdGNoYVNlY3JldEtleTtcblx0XHRcdH1cblxuXHRcdFx0aWYgKHBzLmVuYWJsZVJlY2FwdGNoYSAhPT0gdW5kZWZpbmVkKSB7XG5cdFx0XHRcdHNldC5lbmFibGVSZWNhcHRjaGEgPSBwcy5lbmFibGVSZWNhcHRjaGE7XG5cdFx0XHR9XG5cblx0XHRcdGlmIChwcy5yZWNhcHRjaGFTaXRlS2V5ICE9PSB1bmRlZmluZWQpIHtcblx0XHRcdFx0c2V0LnJlY2FwdGNoYVNpdGVLZXkgPSBwcy5yZWNhcHRjaGFTaXRlS2V5O1xuXHRcdFx0fVxuXG5cdFx0XHRpZiAocHMucmVjYXB0Y2hhU2VjcmV0S2V5ICE9PSB1bmRlZmluZWQpIHtcblx0XHRcdFx0c2V0LnJlY2FwdGNoYVNlY3JldEtleSA9IHBzLnJlY2FwdGNoYVNlY3JldEtleTtcblx0XHRcdH1cblxuXHRcdFx0aWYgKHBzLmVuYWJsZVR1cm5zdGlsZSAhPT0gdW5kZWZpbmVkKSB7XG5cdFx0XHRcdHNldC5lbmFibGVUdXJuc3RpbGUgPSBwcy5lbmFibGVUdXJuc3RpbGU7XG5cdFx0XHR9XG5cblx0XHRcdGlmIChwcy50dXJuc3RpbGVTaXRlS2V5ICE9PSB1bmRlZmluZWQpIHtcblx0XHRcdFx0c2V0LnR1cm5zdGlsZVNpdGVLZXkgPSBwcy50dXJuc3RpbGVTaXRlS2V5O1xuXHRcdFx0fVxuXG5cdFx0XHRpZiAocHMudHVybnN0aWxlU2VjcmV0S2V5ICE9PSB1bmRlZmluZWQpIHtcblx0XHRcdFx0c2V0LnR1cm5zdGlsZVNlY3JldEtleSA9IHBzLnR1cm5zdGlsZVNlY3JldEtleTtcblx0XHRcdH1cblxuXHRcdFx0aWYgKHBzLmVuYWJsZVRlc3RjYXB0Y2hhICE9PSB1bmRlZmluZWQpIHtcblx0XHRcdFx0c2V0LmVuYWJsZVRlc3RjYXB0Y2hhID0gcHMuZW5hYmxlVGVzdGNhcHRjaGE7XG5cdFx0XHR9XG5cblx0XHRcdGlmIChwcy5nb29nbGVBbmFseXRpY3NNZWFzdXJlbWVudElkICE9PSB1bmRlZmluZWQpIHtcblx0XHRcdFx0Ly8g56m65paH5a2X5YiX44KSbnVsbOOBq+OBl+OBn+OBhOOBruOBpz8/44Gv5L2/44KP44Gq44GEXG5cdFx0XHRcdC8vIGVzbGludC1kaXNhYmxlLW5leHQtbGluZSBAdHlwZXNjcmlwdC1lc2xpbnQvcHJlZmVyLW51bGxpc2gtY29hbGVzY2luZ1xuXHRcdFx0XHRzZXQuZ29vZ2xlQW5hbHl0aWNzTWVhc3VyZW1lbnRJZCA9IHBzLmdvb2dsZUFuYWx5dGljc01lYXN1cmVtZW50SWQgfHwgbnVsbDtcblx0XHRcdH1cblxuXHRcdFx0aWYgKHBzLnNlbnNpdGl2ZU1lZGlhRGV0ZWN0aW9uICE9PSB1bmRlZmluZWQpIHtcblx0XHRcdFx0c2V0LnNlbnNpdGl2ZU1lZGlhRGV0ZWN0aW9uID0gcHMuc2Vuc2l0aXZlTWVkaWFEZXRlY3Rpb247XG5cdFx0XHR9XG5cblx0XHRcdGlmIChwcy5zZW5zaXRpdmVNZWRpYURldGVjdGlvblNlbnNpdGl2aXR5ICE9PSB1bmRlZmluZWQpIHtcblx0XHRcdFx0c2V0LnNlbnNpdGl2ZU1lZGlhRGV0ZWN0aW9uU2Vuc2l0aXZpdHkgPSBwcy5zZW5zaXRpdmVNZWRpYURldGVjdGlvblNlbnNpdGl2aXR5O1xuXHRcdFx0fVxuXG5cdFx0XHRpZiAocHMuc2V0U2Vuc2l0aXZlRmxhZ0F1dG9tYXRpY2FsbHkgIT09IHVuZGVmaW5lZCkge1xuXHRcdFx0XHRzZXQuc2V0U2Vuc2l0aXZlRmxhZ0F1dG9tYXRpY2FsbHkgPSBwcy5zZXRTZW5zaXRpdmVGbGFnQXV0b21hdGljYWxseTtcblx0XHRcdH1cblxuXHRcdFx0aWYgKHBzLmVuYWJsZVNlbnNpdGl2ZU1lZGlhRGV0ZWN0aW9uRm9yVmlkZW9zICE9PSB1bmRlZmluZWQpIHtcblx0XHRcdFx0c2V0LmVuYWJsZVNlbnNpdGl2ZU1lZGlhRGV0ZWN0aW9uRm9yVmlkZW9zID0gcHMuZW5hYmxlU2Vuc2l0aXZlTWVkaWFEZXRlY3Rpb25Gb3JWaWRlb3M7XG5cdFx0XHR9XG5cblx0XHRcdGlmIChwcy5tYWludGFpbmVyTmFtZSAhPT0gdW5kZWZpbmVkKSB7XG5cdFx0XHRcdHNldC5tYWludGFpbmVyTmFtZSA9IHBzLm1haW50YWluZXJOYW1lO1xuXHRcdFx0fVxuXG5cdFx0XHRpZiAocHMubWFpbnRhaW5lckVtYWlsICE9PSB1bmRlZmluZWQpIHtcblx0XHRcdFx0c2V0Lm1haW50YWluZXJFbWFpbCA9IHBzLm1haW50YWluZXJFbWFpbDtcblx0XHRcdH1cblxuXHRcdFx0aWYgKEFycmF5LmlzQXJyYXkocHMubGFuZ3MpKSB7XG5cdFx0XHRcdHNldC5sYW5ncyA9IHBzLmxhbmdzLmZpbHRlcihCb29sZWFuKTtcblx0XHRcdH1cblxuXHRcdFx0aWYgKHBzLmVuYWJsZUVtYWlsICE9PSB1bmRlZmluZWQpIHtcblx0XHRcdFx0c2V0LmVuYWJsZUVtYWlsID0gcHMuZW5hYmxlRW1haWw7XG5cdFx0XHR9XG5cblx0XHRcdGlmIChwcy5lbWFpbCAhPT0gdW5kZWZpbmVkKSB7XG5cdFx0XHRcdHNldC5lbWFpbCA9IHBzLmVtYWlsO1xuXHRcdFx0fVxuXG5cdFx0XHRpZiAocHMuc210cFNlY3VyZSAhPT0gdW5kZWZpbmVkKSB7XG5cdFx0XHRcdHNldC5zbXRwU2VjdXJlID0gcHMuc210cFNlY3VyZTtcblx0XHRcdH1cblxuXHRcdFx0aWYgKHBzLnNtdHBIb3N0ICE9PSB1bmRlZmluZWQpIHtcblx0XHRcdFx0c2V0LnNtdHBIb3N0ID0gcHMuc210cEhvc3Q7XG5cdFx0XHR9XG5cblx0XHRcdGlmIChwcy5zbXRwUG9ydCAhPT0gdW5kZWZpbmVkKSB7XG5cdFx0XHRcdHNldC5zbXRwUG9ydCA9IHBzLnNtdHBQb3J0O1xuXHRcdFx0fVxuXG5cdFx0XHRpZiAocHMuc210cFVzZXIgIT09IHVuZGVmaW5lZCkge1xuXHRcdFx0XHRzZXQuc210cFVzZXIgPSBwcy5zbXRwVXNlcjtcblx0XHRcdH1cblxuXHRcdFx0aWYgKHBzLnNtdHBQYXNzICE9PSB1bmRlZmluZWQpIHtcblx0XHRcdFx0c2V0LnNtdHBQYXNzID0gcHMuc210cFBhc3M7XG5cdFx0XHR9XG5cblx0XHRcdGlmIChwcy5lbmFibGVTZXJ2aWNlV29ya2VyICE9PSB1bmRlZmluZWQpIHtcblx0XHRcdFx0c2V0LmVuYWJsZVNlcnZpY2VXb3JrZXIgPSBwcy5lbmFibGVTZXJ2aWNlV29ya2VyO1xuXHRcdFx0fVxuXG5cdFx0XHRpZiAocHMuc3dQdWJsaWNLZXkgIT09IHVuZGVmaW5lZCkge1xuXHRcdFx0XHRzZXQuc3dQdWJsaWNLZXkgPSBwcy5zd1B1YmxpY0tleTtcblx0XHRcdH1cblxuXHRcdFx0aWYgKHBzLnN3UHJpdmF0ZUtleSAhPT0gdW5kZWZpbmVkKSB7XG5cdFx0XHRcdHNldC5zd1ByaXZhdGVLZXkgPSBwcy5zd1ByaXZhdGVLZXk7XG5cdFx0XHR9XG5cblx0XHRcdGlmIChwcy50b3NVcmwgIT09IHVuZGVmaW5lZCkge1xuXHRcdFx0XHRzZXQudGVybXNPZlNlcnZpY2VVcmwgPSBwcy50b3NVcmw7XG5cdFx0XHR9XG5cblx0XHRcdGlmIChwcy5yZXBvc2l0b3J5VXJsICE9PSB1bmRlZmluZWQpIHtcblx0XHRcdFx0c2V0LnJlcG9zaXRvcnlVcmwgPSBVUkwuY2FuUGFyc2UocHMucmVwb3NpdG9yeVVybCEpID8gcHMucmVwb3NpdG9yeVVybCA6IG51bGw7XG5cdFx0XHR9XG5cblx0XHRcdGlmIChwcy5mZWVkYmFja1VybCAhPT0gdW5kZWZpbmVkKSB7XG5cdFx0XHRcdHNldC5mZWVkYmFja1VybCA9IHBzLmZlZWRiYWNrVXJsO1xuXHRcdFx0fVxuXG5cdFx0XHRpZiAocHMuaW1wcmVzc3VtVXJsICE9PSB1bmRlZmluZWQpIHtcblx0XHRcdFx0c2V0LmltcHJlc3N1bVVybCA9IHBzLmltcHJlc3N1bVVybDtcblx0XHRcdH1cblxuXHRcdFx0aWYgKHBzLnByaXZhY3lQb2xpY3lVcmwgIT09IHVuZGVmaW5lZCkge1xuXHRcdFx0XHRzZXQucHJpdmFjeVBvbGljeVVybCA9IHBzLnByaXZhY3lQb2xpY3lVcmw7XG5cdFx0XHR9XG5cblx0XHRcdGlmIChwcy5pbnF1aXJ5VXJsICE9PSB1bmRlZmluZWQpIHtcblx0XHRcdFx0c2V0LmlucXVpcnlVcmwgPSBwcy5pbnF1aXJ5VXJsO1xuXHRcdFx0fVxuXG5cdFx0XHRpZiAocHMudXNlT2JqZWN0U3RvcmFnZSAhPT0gdW5kZWZpbmVkKSB7XG5cdFx0XHRcdHNldC51c2VPYmplY3RTdG9yYWdlID0gcHMudXNlT2JqZWN0U3RvcmFnZTtcblx0XHRcdH1cblxuXHRcdFx0aWYgKHBzLm9iamVjdFN0b3JhZ2VCYXNlVXJsICE9PSB1bmRlZmluZWQpIHtcblx0XHRcdFx0c2V0Lm9iamVjdFN0b3JhZ2VCYXNlVXJsID0gcHMub2JqZWN0U3RvcmFnZUJhc2VVcmw7XG5cdFx0XHR9XG5cblx0XHRcdGlmIChwcy5vYmplY3RTdG9yYWdlQnVja2V0ICE9PSB1bmRlZmluZWQpIHtcblx0XHRcdFx0c2V0Lm9iamVjdFN0b3JhZ2VCdWNrZXQgPSBwcy5vYmplY3RTdG9yYWdlQnVja2V0O1xuXHRcdFx0fVxuXG5cdFx0XHRpZiAocHMub2JqZWN0U3RvcmFnZVByZWZpeCAhPT0gdW5kZWZpbmVkKSB7XG5cdFx0XHRcdHNldC5vYmplY3RTdG9yYWdlUHJlZml4ID0gcHMub2JqZWN0U3RvcmFnZVByZWZpeDtcblx0XHRcdH1cblxuXHRcdFx0aWYgKHBzLm9iamVjdFN0b3JhZ2VFbmRwb2ludCAhPT0gdW5kZWZpbmVkKSB7XG5cdFx0XHRcdHNldC5vYmplY3RTdG9yYWdlRW5kcG9pbnQgPSBwcy5vYmplY3RTdG9yYWdlRW5kcG9pbnQ7XG5cdFx0XHR9XG5cblx0XHRcdGlmIChwcy5vYmplY3RTdG9yYWdlUmVnaW9uICE9PSB1bmRlZmluZWQpIHtcblx0XHRcdFx0c2V0Lm9iamVjdFN0b3JhZ2VSZWdpb24gPSBwcy5vYmplY3RTdG9yYWdlUmVnaW9uO1xuXHRcdFx0fVxuXG5cdFx0XHRpZiAocHMub2JqZWN0U3RvcmFnZVBvcnQgIT09IHVuZGVmaW5lZCkge1xuXHRcdFx0XHRzZXQub2JqZWN0U3RvcmFnZVBvcnQgPSBwcy5vYmplY3RTdG9yYWdlUG9ydDtcblx0XHRcdH1cblxuXHRcdFx0aWYgKHBzLm9iamVjdFN0b3JhZ2VBY2Nlc3NLZXkgIT09IHVuZGVmaW5lZCkge1xuXHRcdFx0XHRzZXQub2JqZWN0U3RvcmFnZUFjY2Vzc0tleSA9IHBzLm9iamVjdFN0b3JhZ2VBY2Nlc3NLZXk7XG5cdFx0XHR9XG5cblx0XHRcdGlmIChwcy5vYmplY3RTdG9yYWdlU2VjcmV0S2V5ICE9PSB1bmRlZmluZWQpIHtcblx0XHRcdFx0c2V0Lm9iamVjdFN0b3JhZ2VTZWNyZXRLZXkgPSBwcy5vYmplY3RTdG9yYWdlU2VjcmV0S2V5O1xuXHRcdFx0fVxuXG5cdFx0XHRpZiAocHMub2JqZWN0U3RvcmFnZVVzZVNTTCAhPT0gdW5kZWZpbmVkKSB7XG5cdFx0XHRcdHNldC5vYmplY3RTdG9yYWdlVXNlU1NMID0gcHMub2JqZWN0U3RvcmFnZVVzZVNTTDtcblx0XHRcdH1cblxuXHRcdFx0aWYgKHBzLm9iamVjdFN0b3JhZ2VVc2VQcm94eSAhPT0gdW5kZWZpbmVkKSB7XG5cdFx0XHRcdHNldC5vYmplY3RTdG9yYWdlVXNlUHJveHkgPSBwcy5vYmplY3RTdG9yYWdlVXNlUHJveHk7XG5cdFx0XHR9XG5cblx0XHRcdGlmIChwcy5vYmplY3RTdG9yYWdlU2V0UHVibGljUmVhZCAhPT0gdW5kZWZpbmVkKSB7XG5cdFx0XHRcdHNldC5vYmplY3RTdG9yYWdlU2V0UHVibGljUmVhZCA9IHBzLm9iamVjdFN0b3JhZ2VTZXRQdWJsaWNSZWFkO1xuXHRcdFx0fVxuXG5cdFx0XHRpZiAocHMub2JqZWN0U3RvcmFnZVMzRm9yY2VQYXRoU3R5bGUgIT09IHVuZGVmaW5lZCkge1xuXHRcdFx0XHRzZXQub2JqZWN0U3RvcmFnZVMzRm9yY2VQYXRoU3R5bGUgPSBwcy5vYmplY3RTdG9yYWdlUzNGb3JjZVBhdGhTdHlsZTtcblx0XHRcdH1cblxuXHRcdFx0aWYgKHBzLmRlZXBsQXV0aEtleSAhPT0gdW5kZWZpbmVkKSB7XG5cdFx0XHRcdGlmIChwcy5kZWVwbEF1dGhLZXkgPT09ICcnKSB7XG5cdFx0XHRcdFx0c2V0LmRlZXBsQXV0aEtleSA9IG51bGw7XG5cdFx0XHRcdH0gZWxzZSB7XG5cdFx0XHRcdFx0c2V0LmRlZXBsQXV0aEtleSA9IHBzLmRlZXBsQXV0aEtleTtcblx0XHRcdFx0fVxuXHRcdFx0fVxuXG5cdFx0XHRpZiAocHMuZGVlcGxJc1BybyAhPT0gdW5kZWZpbmVkKSB7XG5cdFx0XHRcdHNldC5kZWVwbElzUHJvID0gcHMuZGVlcGxJc1Bybztcblx0XHRcdH1cblxuXHRcdFx0aWYgKHBzLmVuYWJsZUlwTG9nZ2luZyAhPT0gdW5kZWZpbmVkKSB7XG5cdFx0XHRcdHNldC5lbmFibGVJcExvZ2dpbmcgPSBwcy5lbmFibGVJcExvZ2dpbmc7XG5cdFx0XHR9XG5cblx0XHRcdGlmIChwcy5lbmFibGVBY3RpdmVFbWFpbFZhbGlkYXRpb24gIT09IHVuZGVmaW5lZCkge1xuXHRcdFx0XHRzZXQuZW5hYmxlQWN0aXZlRW1haWxWYWxpZGF0aW9uID0gcHMuZW5hYmxlQWN0aXZlRW1haWxWYWxpZGF0aW9uO1xuXHRcdFx0fVxuXG5cdFx0XHRpZiAocHMuZW5hYmxlVmVyaWZ5bWFpbEFwaSAhPT0gdW5kZWZpbmVkKSB7XG5cdFx0XHRcdHNldC5lbmFibGVWZXJpZnltYWlsQXBpID0gcHMuZW5hYmxlVmVyaWZ5bWFpbEFwaTtcblx0XHRcdH1cblxuXHRcdFx0aWYgKHBzLnZlcmlmeW1haWxBdXRoS2V5ICE9PSB1bmRlZmluZWQpIHtcblx0XHRcdFx0aWYgKHBzLnZlcmlmeW1haWxBdXRoS2V5ID09PSAnJykge1xuXHRcdFx0XHRcdHNldC52ZXJpZnltYWlsQXV0aEtleSA9IG51bGw7XG5cdFx0XHRcdH0gZWxzZSB7XG5cdFx0XHRcdFx0c2V0LnZlcmlmeW1haWxBdXRoS2V5ID0gcHMudmVyaWZ5bWFpbEF1dGhLZXk7XG5cdFx0XHRcdH1cblx0XHRcdH1cblxuXHRcdFx0aWYgKHBzLmVuYWJsZVRydWVtYWlsQXBpICE9PSB1bmRlZmluZWQpIHtcblx0XHRcdFx0c2V0LmVuYWJsZVRydWVtYWlsQXBpID0gcHMuZW5hYmxlVHJ1ZW1haWxBcGk7XG5cdFx0XHR9XG5cblx0XHRcdGlmIChwcy50cnVlbWFpbEluc3RhbmNlICE9PSB1bmRlZmluZWQpIHtcblx0XHRcdFx0aWYgKHBzLnRydWVtYWlsSW5zdGFuY2UgPT09ICcnKSB7XG5cdFx0XHRcdFx0c2V0LnRydWVtYWlsSW5zdGFuY2UgPSBudWxsO1xuXHRcdFx0XHR9IGVsc2Uge1xuXHRcdFx0XHRcdHNldC50cnVlbWFpbEluc3RhbmNlID0gcHMudHJ1ZW1haWxJbnN0YW5jZTtcblx0XHRcdFx0fVxuXHRcdFx0fVxuXG5cdFx0XHRpZiAocHMudHJ1ZW1haWxBdXRoS2V5ICE9PSB1bmRlZmluZWQpIHtcblx0XHRcdFx0aWYgKHBzLnRydWVtYWlsQXV0aEtleSA9PT0gJycpIHtcblx0XHRcdFx0XHRzZXQudHJ1ZW1haWxBdXRoS2V5ID0gbnVsbDtcblx0XHRcdFx0fSBlbHNlIHtcblx0XHRcdFx0XHRzZXQudHJ1ZW1haWxBdXRoS2V5ID0gcHMudHJ1ZW1haWxBdXRoS2V5O1xuXHRcdFx0XHR9XG5cdFx0XHR9XG5cblx0XHRcdGlmIChwcy5lbmFibGVDaGFydHNGb3JSZW1vdGVVc2VyICE9PSB1bmRlZmluZWQpIHtcblx0XHRcdFx0c2V0LmVuYWJsZUNoYXJ0c0ZvclJlbW90ZVVzZXIgPSBwcy5lbmFibGVDaGFydHNGb3JSZW1vdGVVc2VyO1xuXHRcdFx0fVxuXG5cdFx0XHRpZiAocHMuZW5hYmxlQ2hhcnRzRm9yRmVkZXJhdGVkSW5zdGFuY2VzICE9PSB1bmRlZmluZWQpIHtcblx0XHRcdFx0c2V0LmVuYWJsZUNoYXJ0c0ZvckZlZGVyYXRlZEluc3RhbmNlcyA9IHBzLmVuYWJsZUNoYXJ0c0ZvckZlZGVyYXRlZEluc3RhbmNlcztcblx0XHRcdH1cblxuXHRcdFx0aWYgKHBzLmVuYWJsZVN0YXRzRm9yRmVkZXJhdGVkSW5zdGFuY2VzICE9PSB1bmRlZmluZWQpIHtcblx0XHRcdFx0c2V0LmVuYWJsZVN0YXRzRm9yRmVkZXJhdGVkSW5zdGFuY2VzID0gcHMuZW5hYmxlU3RhdHNGb3JGZWRlcmF0ZWRJbnN0YW5jZXM7XG5cdFx0XHR9XG5cblx0XHRcdGlmIChwcy5lbmFibGVTZXJ2ZXJNYWNoaW5lU3RhdHMgIT09IHVuZGVmaW5lZCkge1xuXHRcdFx0XHRzZXQuZW5hYmxlU2VydmVyTWFjaGluZVN0YXRzID0gcHMuZW5hYmxlU2VydmVyTWFjaGluZVN0YXRzO1xuXHRcdFx0fVxuXG5cdFx0XHRpZiAocHMuZW5hYmxlSWRlbnRpY29uR2VuZXJhdGlvbiAhPT0gdW5kZWZpbmVkKSB7XG5cdFx0XHRcdHNldC5lbmFibGVJZGVudGljb25HZW5lcmF0aW9uID0gcHMuZW5hYmxlSWRlbnRpY29uR2VuZXJhdGlvbjtcblx0XHRcdH1cblxuXHRcdFx0aWYgKHBzLnNlcnZlclJ1bGVzICE9PSB1bmRlZmluZWQpIHtcblx0XHRcdFx0c2V0LnNlcnZlclJ1bGVzID0gcHMuc2VydmVyUnVsZXM7XG5cdFx0XHR9XG5cblx0XHRcdGlmIChwcy5wcmVzZXJ2ZWRVc2VybmFtZXMgIT09IHVuZGVmaW5lZCkge1xuXHRcdFx0XHRzZXQucHJlc2VydmVkVXNlcm5hbWVzID0gcHMucHJlc2VydmVkVXNlcm5hbWVzO1xuXHRcdFx0fVxuXG5cdFx0XHRpZiAocHMubWFuaWZlc3RKc29uT3ZlcnJpZGUgIT09IHVuZGVmaW5lZCkge1xuXHRcdFx0XHRzZXQubWFuaWZlc3RKc29uT3ZlcnJpZGUgPSBwcy5tYW5pZmVzdEpzb25PdmVycmlkZTtcblx0XHRcdH1cblxuXHRcdFx0aWYgKHBzLmVuYWJsZUZhbm91dFRpbWVsaW5lICE9PSB1bmRlZmluZWQpIHtcblx0XHRcdFx0c2V0LmVuYWJsZUZhbm91dFRpbWVsaW5lID0gcHMuZW5hYmxlRmFub3V0VGltZWxpbmU7XG5cdFx0XHR9XG5cblx0XHRcdGlmIChwcy5lbmFibGVGYW5vdXRUaW1lbGluZURiRmFsbGJhY2sgIT09IHVuZGVmaW5lZCkge1xuXHRcdFx0XHRzZXQuZW5hYmxlRmFub3V0VGltZWxpbmVEYkZhbGxiYWNrID0gcHMuZW5hYmxlRmFub3V0VGltZWxpbmVEYkZhbGxiYWNrO1xuXHRcdFx0fVxuXG5cdFx0XHRpZiAocHMucGVyTG9jYWxVc2VyVXNlclRpbWVsaW5lQ2FjaGVNYXggIT09IHVuZGVmaW5lZCkge1xuXHRcdFx0XHRzZXQucGVyTG9jYWxVc2VyVXNlclRpbWVsaW5lQ2FjaGVNYXggPSBwcy5wZXJMb2NhbFVzZXJVc2VyVGltZWxpbmVDYWNoZU1heDtcblx0XHRcdH1cblxuXHRcdFx0aWYgKHBzLnBlclJlbW90ZVVzZXJVc2VyVGltZWxpbmVDYWNoZU1heCAhPT0gdW5kZWZpbmVkKSB7XG5cdFx0XHRcdHNldC5wZXJSZW1vdGVVc2VyVXNlclRpbWVsaW5lQ2FjaGVNYXggPSBwcy5wZXJSZW1vdGVVc2VyVXNlclRpbWVsaW5lQ2FjaGVNYXg7XG5cdFx0XHR9XG5cblx0XHRcdGlmIChwcy5wZXJVc2VySG9tZVRpbWVsaW5lQ2FjaGVNYXggIT09IHVuZGVmaW5lZCkge1xuXHRcdFx0XHRzZXQucGVyVXNlckhvbWVUaW1lbGluZUNhY2hlTWF4ID0gcHMucGVyVXNlckhvbWVUaW1lbGluZUNhY2hlTWF4O1xuXHRcdFx0fVxuXG5cdFx0XHRpZiAocHMucGVyVXNlckxpc3RUaW1lbGluZUNhY2hlTWF4ICE9PSB1bmRlZmluZWQpIHtcblx0XHRcdFx0c2V0LnBlclVzZXJMaXN0VGltZWxpbmVDYWNoZU1heCA9IHBzLnBlclVzZXJMaXN0VGltZWxpbmVDYWNoZU1heDtcblx0XHRcdH1cblxuXHRcdFx0aWYgKHBzLmVuYWJsZVJlYWN0aW9uc0J1ZmZlcmluZyAhPT0gdW5kZWZpbmVkKSB7XG5cdFx0XHRcdHNldC5lbmFibGVSZWFjdGlvbnNCdWZmZXJpbmcgPSBwcy5lbmFibGVSZWFjdGlvbnNCdWZmZXJpbmc7XG5cdFx0XHR9XG5cblx0XHRcdGlmIChwcy5ub3Rlc1Blck9uZUFkICE9PSB1bmRlZmluZWQpIHtcblx0XHRcdFx0c2V0Lm5vdGVzUGVyT25lQWQgPSBwcy5ub3Rlc1Blck9uZUFkO1xuXHRcdFx0fVxuXG5cdFx0XHRpZiAocHMuYmFubmVkRW1haWxEb21haW5zICE9PSB1bmRlZmluZWQpIHtcblx0XHRcdFx0c2V0LmJhbm5lZEVtYWlsRG9tYWlucyA9IHBzLmJhbm5lZEVtYWlsRG9tYWlucztcblx0XHRcdH1cblxuXHRcdFx0aWYgKHBzLnVybFByZXZpZXdFbmFibGVkICE9PSB1bmRlZmluZWQpIHtcblx0XHRcdFx0c2V0LnVybFByZXZpZXdFbmFibGVkID0gcHMudXJsUHJldmlld0VuYWJsZWQ7XG5cdFx0XHR9XG5cblx0XHRcdGlmIChwcy51cmxQcmV2aWV3QWxsb3dSZWRpcmVjdCAhPT0gdW5kZWZpbmVkKSB7XG5cdFx0XHRcdHNldC51cmxQcmV2aWV3QWxsb3dSZWRpcmVjdCA9IHBzLnVybFByZXZpZXdBbGxvd1JlZGlyZWN0O1xuXHRcdFx0fVxuXG5cdFx0XHRpZiAocHMudXJsUHJldmlld1RpbWVvdXQgIT09IHVuZGVmaW5lZCkge1xuXHRcdFx0XHRzZXQudXJsUHJldmlld1RpbWVvdXQgPSBwcy51cmxQcmV2aWV3VGltZW91dDtcblx0XHRcdH1cblxuXHRcdFx0aWYgKHBzLnVybFByZXZpZXdNYXhpbXVtQ29udGVudExlbmd0aCAhPT0gdW5kZWZpbmVkKSB7XG5cdFx0XHRcdHNldC51cmxQcmV2aWV3TWF4aW11bUNvbnRlbnRMZW5ndGggPSBwcy51cmxQcmV2aWV3TWF4aW11bUNvbnRlbnRMZW5ndGg7XG5cdFx0XHR9XG5cblx0XHRcdGlmIChwcy51cmxQcmV2aWV3UmVxdWlyZUNvbnRlbnRMZW5ndGggIT09IHVuZGVmaW5lZCkge1xuXHRcdFx0XHRzZXQudXJsUHJldmlld1JlcXVpcmVDb250ZW50TGVuZ3RoID0gcHMudXJsUHJldmlld1JlcXVpcmVDb250ZW50TGVuZ3RoO1xuXHRcdFx0fVxuXG5cdFx0XHRpZiAocHMudXJsUHJldmlld1VzZXJBZ2VudCAhPT0gdW5kZWZpbmVkKSB7XG5cdFx0XHRcdGNvbnN0IHZhbHVlID0gKHBzLnVybFByZXZpZXdVc2VyQWdlbnQgPz8gJycpLnRyaW0oKTtcblx0XHRcdFx0c2V0LnVybFByZXZpZXdVc2VyQWdlbnQgPSB2YWx1ZSA9PT0gJycgPyBudWxsIDogcHMudXJsUHJldmlld1VzZXJBZ2VudDtcblx0XHRcdH1cblxuXHRcdFx0aWYgKHBzLnN1bW1hbHlQcm94eSAhPT0gdW5kZWZpbmVkIHx8IHBzLnVybFByZXZpZXdTdW1tYXJ5UHJveHlVcmwgIT09IHVuZGVmaW5lZCkge1xuXHRcdFx0XHRjb25zdCB2YWx1ZSA9ICgocHMudXJsUHJldmlld1N1bW1hcnlQcm94eVVybCA/PyBwcy5zdW1tYWx5UHJveHkpID8/ICcnKS50cmltKCk7XG5cdFx0XHRcdHNldC51cmxQcmV2aWV3U3VtbWFyeVByb3h5VXJsID0gdmFsdWUgPT09ICcnID8gbnVsbCA6IHZhbHVlO1xuXHRcdFx0fVxuXG5cdFx0XHRpZiAocHMuZmVkZXJhdGlvbiAhPT0gdW5kZWZpbmVkKSB7XG5cdFx0XHRcdHNldC5mZWRlcmF0aW9uID0gcHMuZmVkZXJhdGlvbjtcblx0XHRcdH1cblxuXHRcdFx0aWYgKHBzLmRlbGl2ZXJTdXNwZW5kZWRTb2Z0d2FyZSAhPT0gdW5kZWZpbmVkKSB7XG5cdFx0XHRcdHNldC5kZWxpdmVyU3VzcGVuZGVkU29mdHdhcmUgPSBwcy5kZWxpdmVyU3VzcGVuZGVkU29mdHdhcmU7XG5cdFx0XHR9XG5cblx0XHRcdGlmIChBcnJheS5pc0FycmF5KHBzLmZlZGVyYXRpb25Ib3N0cykpIHtcblx0XHRcdFx0c2V0LmZlZGVyYXRpb25Ib3N0cyA9IHBzLmZlZGVyYXRpb25Ib3N0cy5maWx0ZXIoQm9vbGVhbikubWFwKHggPT4geC50b0xvd2VyQ2FzZSgpKTtcblx0XHRcdH1cblxuXHRcdFx0aWYgKHBzLnNpbmdsZVVzZXJNb2RlICE9PSB1bmRlZmluZWQpIHtcblx0XHRcdFx0c2V0LnNpbmdsZVVzZXJNb2RlID0gcHMuc2luZ2xlVXNlck1vZGU7XG5cdFx0XHR9XG5cblx0XHRcdGlmIChwcy51Z2NWaXNpYmlsaXR5Rm9yVmlzaXRvciAhPT0gdW5kZWZpbmVkKSB7XG5cdFx0XHRcdHNldC51Z2NWaXNpYmlsaXR5Rm9yVmlzaXRvciA9IHBzLnVnY1Zpc2liaWxpdHlGb3JWaXNpdG9yO1xuXHRcdFx0fVxuXG5cdFx0XHRpZiAocHMucHJveHlSZW1vdGVGaWxlcyAhPT0gdW5kZWZpbmVkKSB7XG5cdFx0XHRcdHNldC5wcm94eVJlbW90ZUZpbGVzID0gcHMucHJveHlSZW1vdGVGaWxlcztcblx0XHRcdH1cblxuXHRcdFx0aWYgKHBzLnNpZ25Ub0FjdGl2aXR5UHViR2V0ICE9PSB1bmRlZmluZWQpIHtcblx0XHRcdFx0c2V0LnNpZ25Ub0FjdGl2aXR5UHViR2V0ID0gcHMuc2lnblRvQWN0aXZpdHlQdWJHZXQ7XG5cdFx0XHR9XG5cblx0XHRcdGlmIChwcy5hbGxvd0V4dGVybmFsQXBSZWRpcmVjdCAhPT0gdW5kZWZpbmVkKSB7XG5cdFx0XHRcdHNldC5hbGxvd0V4dGVybmFsQXBSZWRpcmVjdCA9IHBzLmFsbG93RXh0ZXJuYWxBcFJlZGlyZWN0O1xuXHRcdFx0fVxuXG5cdFx0XHRpZiAocHMuZW5hYmxlUmVtb3RlTm90ZXNDbGVhbmluZyAhPT0gdW5kZWZpbmVkKSB7XG5cdFx0XHRcdHNldC5lbmFibGVSZW1vdGVOb3Rlc0NsZWFuaW5nID0gcHMuZW5hYmxlUmVtb3RlTm90ZXNDbGVhbmluZztcblx0XHRcdH1cblxuXHRcdFx0aWYgKHBzLnJlbW90ZU5vdGVzQ2xlYW5pbmdFeHBpcnlEYXlzRm9yRWFjaE5vdGVzICE9PSB1bmRlZmluZWQpIHtcblx0XHRcdFx0c2V0LnJlbW90ZU5vdGVzQ2xlYW5pbmdFeHBpcnlEYXlzRm9yRWFjaE5vdGVzID0gcHMucmVtb3RlTm90ZXNDbGVhbmluZ0V4cGlyeURheXNGb3JFYWNoTm90ZXM7XG5cdFx0XHR9XG5cblx0XHRcdGlmIChwcy5yZW1vdGVOb3Rlc0NsZWFuaW5nTWF4UHJvY2Vzc2luZ0R1cmF0aW9uSW5NaW51dGVzICE9PSB1bmRlZmluZWQpIHtcblx0XHRcdFx0c2V0LnJlbW90ZU5vdGVzQ2xlYW5pbmdNYXhQcm9jZXNzaW5nRHVyYXRpb25Jbk1pbnV0ZXMgPSBwcy5yZW1vdGVOb3Rlc0NsZWFuaW5nTWF4UHJvY2Vzc2luZ0R1cmF0aW9uSW5NaW51dGVzO1xuXHRcdFx0fVxuXG5cdFx0XHRpZiAocHMuc2hvd1JvbGVCYWRnZXNPZlJlbW90ZVVzZXJzICE9PSB1bmRlZmluZWQpIHtcblx0XHRcdFx0c2V0LnNob3dSb2xlQmFkZ2VzT2ZSZW1vdGVVc2VycyA9IHBzLnNob3dSb2xlQmFkZ2VzT2ZSZW1vdGVVc2Vycztcblx0XHRcdH1cblxuXHRcdFx0Y29uc3QgYmVmb3JlID0gYXdhaXQgdGhpcy5tZXRhU2VydmljZS5mZXRjaCh0cnVlKTtcblxuXHRcdFx0YXdhaXQgdGhpcy5tZXRhU2VydmljZS51cGRhdGUoc2V0KTtcblxuXHRcdFx0Y29uc3QgYWZ0ZXIgPSBhd2FpdCB0aGlzLm1ldGFTZXJ2aWNlLmZldGNoKHRydWUpO1xuXG5cdFx0XHR0aGlzLm1vZGVyYXRpb25Mb2dTZXJ2aWNlLmxvZyhtZSwgJ3VwZGF0ZVNlcnZlclNldHRpbmdzJywge1xuXHRcdFx0XHRiZWZvcmUsXG5cdFx0XHRcdGFmdGVyLFxuXHRcdFx0fSk7XG5cdFx0fSk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJJbmplY3RhYmxlIiwiSW5qZWN0IiwiREkiLCJNb2RlcmF0aW9uTG9nU2VydmljZSIsIkVuZHBvaW50IiwiTWV0YVNlcnZpY2UiLCJtZXRhIiwidGFncyIsInJlcXVpcmVDcmVkZW50aWFsIiwicmVxdWlyZUFkbWluIiwia2luZCIsInBhcmFtRGVmIiwidHlwZSIsInByb3BlcnRpZXMiLCJkaXNhYmxlUmVnaXN0cmF0aW9uIiwibnVsbGFibGUiLCJwaW5uZWRVc2VycyIsIml0ZW1zIiwiaGlkZGVuVGFncyIsImJsb2NrZWRIb3N0cyIsInNlbnNpdGl2ZVdvcmRzIiwicHJvaGliaXRlZFdvcmRzIiwicHJvaGliaXRlZFdvcmRzRm9yTmFtZU9mVXNlciIsInRoZW1lQ29sb3IiLCJwYXR0ZXJuIiwibWFzY290SW1hZ2VVcmwiLCJiYW5uZXJVcmwiLCJzZXJ2ZXJFcnJvckltYWdlVXJsIiwiaW5mb0ltYWdlVXJsIiwibm90Rm91bmRJbWFnZVVybCIsImljb25VcmwiLCJhcHAxOTJJY29uVXJsIiwiYXBwNTEySWNvblVybCIsImJhY2tncm91bmRJbWFnZVVybCIsImxvZ29JbWFnZVVybCIsIm5hbWUiLCJzaG9ydE5hbWUiLCJkZXNjcmlwdGlvbiIsImRlZmF1bHRMaWdodFRoZW1lIiwiZGVmYXVsdERhcmtUaGVtZSIsImNsaWVudE9wdGlvbnMiLCJlbnRyYW5jZVBhZ2VTdHlsZSIsImVudW0iLCJzaG93VGltZWxpbmVGb3JWaXNpdG9yIiwic2hvd0FjdGl2aXRpZXNGb3JWaXNpdG9yIiwiY2FjaGVSZW1vdGVGaWxlcyIsImNhY2hlUmVtb3RlU2Vuc2l0aXZlRmlsZXMiLCJlbWFpbFJlcXVpcmVkRm9yU2lnbnVwIiwiZW5hYmxlSGNhcHRjaGEiLCJoY2FwdGNoYVNpdGVLZXkiLCJoY2FwdGNoYVNlY3JldEtleSIsImVuYWJsZU1jYXB0Y2hhIiwibWNhcHRjaGFTaXRlS2V5IiwibWNhcHRjaGFJbnN0YW5jZVVybCIsIm1jYXB0Y2hhU2VjcmV0S2V5IiwiZW5hYmxlUmVjYXB0Y2hhIiwicmVjYXB0Y2hhU2l0ZUtleSIsInJlY2FwdGNoYVNlY3JldEtleSIsImVuYWJsZVR1cm5zdGlsZSIsInR1cm5zdGlsZVNpdGVLZXkiLCJ0dXJuc3RpbGVTZWNyZXRLZXkiLCJlbmFibGVUZXN0Y2FwdGNoYSIsImdvb2dsZUFuYWx5dGljc01lYXN1cmVtZW50SWQiLCJzZW5zaXRpdmVNZWRpYURldGVjdGlvbiIsInNlbnNpdGl2ZU1lZGlhRGV0ZWN0aW9uU2Vuc2l0aXZpdHkiLCJzZXRTZW5zaXRpdmVGbGFnQXV0b21hdGljYWxseSIsImVuYWJsZVNlbnNpdGl2ZU1lZGlhRGV0ZWN0aW9uRm9yVmlkZW9zIiwibWFpbnRhaW5lck5hbWUiLCJtYWludGFpbmVyRW1haWwiLCJsYW5ncyIsImRlZXBsQXV0aEtleSIsImRlZXBsSXNQcm8iLCJlbmFibGVFbWFpbCIsImVtYWlsIiwic210cFNlY3VyZSIsInNtdHBIb3N0Iiwic210cFBvcnQiLCJzbXRwVXNlciIsInNtdHBQYXNzIiwiZW5hYmxlU2VydmljZVdvcmtlciIsInN3UHVibGljS2V5Iiwic3dQcml2YXRlS2V5IiwidG9zVXJsIiwicmVwb3NpdG9yeVVybCIsImZlZWRiYWNrVXJsIiwiaW1wcmVzc3VtVXJsIiwicHJpdmFjeVBvbGljeVVybCIsImlucXVpcnlVcmwiLCJ1c2VPYmplY3RTdG9yYWdlIiwib2JqZWN0U3RvcmFnZUJhc2VVcmwiLCJvYmplY3RTdG9yYWdlQnVja2V0Iiwib2JqZWN0U3RvcmFnZVByZWZpeCIsInNvdXJjZSIsIm9iamVjdFN0b3JhZ2VFbmRwb2ludCIsIm9iamVjdFN0b3JhZ2VSZWdpb24iLCJvYmplY3RTdG9yYWdlUG9ydCIsIm9iamVjdFN0b3JhZ2VBY2Nlc3NLZXkiLCJvYmplY3RTdG9yYWdlU2VjcmV0S2V5Iiwib2JqZWN0U3RvcmFnZVVzZVNTTCIsIm9iamVjdFN0b3JhZ2VVc2VQcm94eSIsIm9iamVjdFN0b3JhZ2VTZXRQdWJsaWNSZWFkIiwib2JqZWN0U3RvcmFnZVMzRm9yY2VQYXRoU3R5bGUiLCJlbmFibGVJcExvZ2dpbmciLCJlbmFibGVBY3RpdmVFbWFpbFZhbGlkYXRpb24iLCJlbmFibGVWZXJpZnltYWlsQXBpIiwidmVyaWZ5bWFpbEF1dGhLZXkiLCJlbmFibGVUcnVlbWFpbEFwaSIsInRydWVtYWlsSW5zdGFuY2UiLCJ0cnVlbWFpbEF1dGhLZXkiLCJlbmFibGVDaGFydHNGb3JSZW1vdGVVc2VyIiwiZW5hYmxlQ2hhcnRzRm9yRmVkZXJhdGVkSW5zdGFuY2VzIiwiZW5hYmxlU3RhdHNGb3JGZWRlcmF0ZWRJbnN0YW5jZXMiLCJlbmFibGVTZXJ2ZXJNYWNoaW5lU3RhdHMiLCJlbmFibGVJZGVudGljb25HZW5lcmF0aW9uIiwic2VydmVyUnVsZXMiLCJiYW5uZWRFbWFpbERvbWFpbnMiLCJwcmVzZXJ2ZWRVc2VybmFtZXMiLCJtYW5pZmVzdEpzb25PdmVycmlkZSIsImVuYWJsZUZhbm91dFRpbWVsaW5lIiwiZW5hYmxlRmFub3V0VGltZWxpbmVEYkZhbGxiYWNrIiwicGVyTG9jYWxVc2VyVXNlclRpbWVsaW5lQ2FjaGVNYXgiLCJwZXJSZW1vdGVVc2VyVXNlclRpbWVsaW5lQ2FjaGVNYXgiLCJwZXJVc2VySG9tZVRpbWVsaW5lQ2FjaGVNYXgiLCJwZXJVc2VyTGlzdFRpbWVsaW5lQ2FjaGVNYXgiLCJlbmFibGVSZWFjdGlvbnNCdWZmZXJpbmciLCJub3Rlc1Blck9uZUFkIiwic2lsZW5jZWRIb3N0cyIsIm1lZGlhU2lsZW5jZWRIb3N0cyIsInN1bW1hbHlQcm94eSIsInVybFByZXZpZXdFbmFibGVkIiwidXJsUHJldmlld0FsbG93UmVkaXJlY3QiLCJ1cmxQcmV2aWV3VGltZW91dCIsInVybFByZXZpZXdNYXhpbXVtQ29udGVudExlbmd0aCIsInVybFByZXZpZXdSZXF1aXJlQ29udGVudExlbmd0aCIsInVybFByZXZpZXdVc2VyQWdlbnQiLCJ1cmxQcmV2aWV3U3VtbWFyeVByb3h5VXJsIiwiZmVkZXJhdGlvbiIsImZlZGVyYXRpb25Ib3N0cyIsImRlbGl2ZXJTdXNwZW5kZWRTb2Z0d2FyZSIsInNvZnR3YXJlIiwidmVyc2lvblJhbmdlIiwicmVxdWlyZWQiLCJzaW5nbGVVc2VyTW9kZSIsInVnY1Zpc2liaWxpdHlGb3JWaXNpdG9yIiwicHJveHlSZW1vdGVGaWxlcyIsInNpZ25Ub0FjdGl2aXR5UHViR2V0IiwiYWxsb3dFeHRlcm5hbEFwUmVkaXJlY3QiLCJlbmFibGVSZW1vdGVOb3Rlc0NsZWFuaW5nIiwicmVtb3RlTm90ZXNDbGVhbmluZ0V4cGlyeURheXNGb3JFYWNoTm90ZXMiLCJyZW1vdGVOb3Rlc0NsZWFuaW5nTWF4UHJvY2Vzc2luZ0R1cmF0aW9uSW5NaW51dGVzIiwic2hvd1JvbGVCYWRnZXNPZlJlbW90ZVVzZXJzIiwic2VydmVyU2V0dGluZ3MiLCJtZXRhU2VydmljZSIsIm1vZGVyYXRpb25Mb2dTZXJ2aWNlIiwicHMiLCJtZSIsInNldCIsIkFycmF5IiwiaXNBcnJheSIsImZpbHRlciIsIkJvb2xlYW4iLCJtYXAiLCJ4IiwidG9Mb3dlckNhc2UiLCJsYXN0VmFsdWUiLCJzb3J0IiwiaCIsImx2IiwiaW5jbHVkZXMiLCJ1bmRlZmluZWQiLCJtY2FwdGNoYVNpdGVrZXkiLCJ0ZXJtc09mU2VydmljZVVybCIsIlVSTCIsImNhblBhcnNlIiwidmFsdWUiLCJ0cmltIiwiYmVmb3JlIiwiZmV0Y2giLCJ1cGRhdGUiLCJhZnRlciIsImxvZyJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxVQUFVLEVBQUVDLE1BQU0sUUFBUSxpQkFBaUI7QUFDcEQsU0FBU0MsRUFBRSxRQUFRLDRCQUFrQjtBQUVyQyxTQUFTQyxvQkFBb0IsUUFBUSwyQ0FBaUM7QUFDdEUsU0FBU0MsUUFBUSxRQUFRLHlCQUFnQztBQUN6RCxTQUFTQyxXQUFXLFFBQVEsa0NBQXdCO0FBRXBELE9BQU8sTUFBTUMsT0FBTztJQUNuQkMsTUFBTTtRQUFDO0tBQVE7SUFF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