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
 */ import { Entity, Column, PrimaryColumn, ManyToOne } from "typeorm";
import { id } from "./util/id.js";
import { MiUser } from "./User.js";
export class MiMeta {
    id;
    rootUserId;
    rootUser;
    name;
    shortName;
    description;
    /**
	 * メンテナの名前
	 */ maintainerName;
    /**
	 * メンテナの連絡先
	 */ maintainerEmail;
    disableRegistration;
    langs;
    pinnedUsers;
    hiddenTags;
    blockedHosts;
    sensitiveWords;
    prohibitedWords;
    prohibitedWordsForNameOfUser;
    silencedHosts;
    mediaSilencedHosts;
    themeColor;
    mascotImageUrl;
    bannerUrl;
    backgroundImageUrl;
    logoImageUrl;
    iconUrl;
    app192IconUrl;
    app512IconUrl;
    serverErrorImageUrl;
    notFoundImageUrl;
    infoImageUrl;
    cacheRemoteFiles;
    cacheRemoteSensitiveFiles;
    emailRequiredForSignup;
    enableHcaptcha;
    hcaptchaSiteKey;
    hcaptchaSecretKey;
    enableMcaptcha;
    mcaptchaSitekey;
    mcaptchaSecretKey;
    mcaptchaInstanceUrl;
    enableRecaptcha;
    recaptchaSiteKey;
    recaptchaSecretKey;
    enableTurnstile;
    turnstileSiteKey;
    turnstileSecretKey;
    enableTestcaptcha;
    // chaptcha系を追加した際にはnodeinfoのレスポンスに追加するのを忘れないようにすること
    sensitiveMediaDetection;
    sensitiveMediaDetectionSensitivity;
    setSensitiveFlagAutomatically;
    enableSensitiveMediaDetectionForVideos;
    enableEmail;
    email;
    smtpSecure;
    smtpHost;
    smtpPort;
    smtpUser;
    smtpPass;
    enableServiceWorker;
    swPublicKey;
    swPrivateKey;
    deeplAuthKey;
    deeplIsPro;
    termsOfServiceUrl;
    repositoryUrl;
    feedbackUrl;
    impressumUrl;
    privacyPolicyUrl;
    inquiryUrl;
    defaultLightTheme;
    defaultDarkTheme;
    useObjectStorage;
    objectStorageBucket;
    objectStoragePrefix;
    objectStorageBaseUrl;
    objectStorageEndpoint;
    objectStorageRegion;
    objectStorageAccessKey;
    objectStorageSecretKey;
    objectStoragePort;
    objectStorageUseSSL;
    objectStorageUseProxy;
    objectStorageSetPublicRead;
    objectStorageS3ForcePathStyle;
    enableIpLogging;
    enableActiveEmailValidation;
    enableVerifymailApi;
    verifymailAuthKey;
    enableTruemailApi;
    truemailInstance;
    truemailAuthKey;
    enableChartsForRemoteUser;
    enableChartsForFederatedInstances;
    enableStatsForFederatedInstances;
    enableServerMachineStats;
    enableIdenticonGeneration;
    policies;
    serverRules;
    manifestJsonOverride;
    bannedEmailDomains;
    preservedUsernames;
    enableFanoutTimeline;
    enableFanoutTimelineDbFallback;
    perLocalUserUserTimelineCacheMax;
    perRemoteUserUserTimelineCacheMax;
    perUserHomeTimelineCacheMax;
    perUserListTimelineCacheMax;
    enableReactionsBuffering;
    notesPerOneAd;
    urlPreviewEnabled;
    urlPreviewAllowRedirect;
    urlPreviewTimeout;
    urlPreviewMaximumContentLength;
    urlPreviewRequireContentLength;
    urlPreviewSummaryProxyUrl;
    urlPreviewUserAgent;
    federation;
    federationHosts;
    ugcVisibilityForVisitor;
    googleAnalyticsMeasurementId;
    deliverSuspendedSoftware;
    singleUserMode;
    proxyRemoteFiles;
    signToActivityPubGet;
    allowExternalApRedirect;
    enableRemoteNotesCleaning;
    remoteNotesCleaningMaxProcessingDurationInMinutes;
    remoteNotesCleaningExpiryDaysForEachNotes;
    showRoleBadgesOfRemoteUsers;
    clientOptions;
}
_ts_decorate([
    PrimaryColumn({
        type: 'varchar',
        length: 32
    }),
    _ts_metadata("design:type", String)
], MiMeta.prototype, "id", void 0);
_ts_decorate([
    Column({
        ...id(),
        nullable: true
    }),
    _ts_metadata("design:type", Object)
], MiMeta.prototype, "rootUserId", void 0);
_ts_decorate([
    ManyToOne(()=>MiUser, {
        onDelete: 'SET NULL',
        nullable: true
    }),
    _ts_metadata("design:type", Object)
], MiMeta.prototype, "rootUser", void 0);
_ts_decorate([
    Column('varchar', {
        length: 1024,
        nullable: true
    }),
    _ts_metadata("design:type", Object)
], MiMeta.prototype, "name", void 0);
_ts_decorate([
    Column('varchar', {
        length: 64,
        nullable: true
    }),
    _ts_metadata("design:type", Object)
], MiMeta.prototype, "shortName", void 0);
_ts_decorate([
    Column('varchar', {
        length: 1024,
        nullable: true
    }),
    _ts_metadata("design:type", Object)
], MiMeta.prototype, "description", void 0);
_ts_decorate([
    Column('varchar', {
        length: 1024,
        nullable: true
    }),
    _ts_metadata("design:type", Object)
], MiMeta.prototype, "maintainerName", void 0);
_ts_decorate([
    Column('varchar', {
        length: 1024,
        nullable: true
    }),
    _ts_metadata("design:type", Object)
], MiMeta.prototype, "maintainerEmail", void 0);
_ts_decorate([
    Column('boolean', {
        default: true
    }),
    _ts_metadata("design:type", Boolean)
], MiMeta.prototype, "disableRegistration", void 0);
_ts_decorate([
    Column('varchar', {
        length: 1024,
        array: true,
        default: '{}'
    }),
    _ts_metadata("design:type", Array)
], MiMeta.prototype, "langs", void 0);
_ts_decorate([
    Column('varchar', {
        length: 1024,
        array: true,
        default: '{}'
    }),
    _ts_metadata("design:type", Array)
], MiMeta.prototype, "pinnedUsers", void 0);
_ts_decorate([
    Column('varchar', {
        length: 1024,
        array: true,
        default: '{}'
    }),
    _ts_metadata("design:type", Array)
], MiMeta.prototype, "hiddenTags", void 0);
_ts_decorate([
    Column('varchar', {
        length: 1024,
        array: true,
        default: '{}'
    }),
    _ts_metadata("design:type", Array)
], MiMeta.prototype, "blockedHosts", void 0);
_ts_decorate([
    Column('varchar', {
        length: 1024,
        array: true,
        default: '{}'
    }),
    _ts_metadata("design:type", Array)
], MiMeta.prototype, "sensitiveWords", void 0);
_ts_decorate([
    Column('varchar', {
        length: 1024,
        array: true,
        default: '{}'
    }),
    _ts_metadata("design:type", Array)
], MiMeta.prototype, "prohibitedWords", void 0);
_ts_decorate([
    Column('varchar', {
        length: 1024,
        array: true,
        default: '{}'
    }),
    _ts_metadata("design:type", Array)
], MiMeta.prototype, "prohibitedWordsForNameOfUser", void 0);
_ts_decorate([
    Column('varchar', {
        length: 1024,
        array: true,
        default: '{}'
    }),
    _ts_metadata("design:type", Array)
], MiMeta.prototype, "silencedHosts", void 0);
_ts_decorate([
    Column('varchar', {
        length: 1024,
        array: true,
        default: '{}'
    }),
    _ts_metadata("design:type", Array)
], MiMeta.prototype, "mediaSilencedHosts", void 0);
_ts_decorate([
    Column('varchar', {
        length: 1024,
        nullable: true
    }),
    _ts_metadata("design:type", Object)
], MiMeta.prototype, "themeColor", void 0);
_ts_decorate([
    Column('varchar', {
        length: 1024,
        nullable: true
    }),
    _ts_metadata("design:type", Object)
], MiMeta.prototype, "mascotImageUrl", void 0);
_ts_decorate([
    Column('varchar', {
        length: 1024,
        nullable: true
    }),
    _ts_metadata("design:type", Object)
], MiMeta.prototype, "bannerUrl", void 0);
_ts_decorate([
    Column('varchar', {
        length: 1024,
        nullable: true
    }),
    _ts_metadata("design:type", Object)
], MiMeta.prototype, "backgroundImageUrl", void 0);
_ts_decorate([
    Column('varchar', {
        length: 1024,
        nullable: true
    }),
    _ts_metadata("design:type", Object)
], MiMeta.prototype, "logoImageUrl", void 0);
_ts_decorate([
    Column('varchar', {
        length: 1024,
        nullable: true
    }),
    _ts_metadata("design:type", Object)
], MiMeta.prototype, "iconUrl", void 0);
_ts_decorate([
    Column('varchar', {
        length: 1024,
        nullable: true
    }),
    _ts_metadata("design:type", Object)
], MiMeta.prototype, "app192IconUrl", void 0);
_ts_decorate([
    Column('varchar', {
        length: 1024,
        nullable: true
    }),
    _ts_metadata("design:type", Object)
], MiMeta.prototype, "app512IconUrl", void 0);
_ts_decorate([
    Column('varchar', {
        length: 1024,
        nullable: true
    }),
    _ts_metadata("design:type", Object)
], MiMeta.prototype, "serverErrorImageUrl", void 0);
_ts_decorate([
    Column('varchar', {
        length: 1024,
        nullable: true
    }),
    _ts_metadata("design:type", Object)
], MiMeta.prototype, "notFoundImageUrl", void 0);
_ts_decorate([
    Column('varchar', {
        length: 1024,
        nullable: true
    }),
    _ts_metadata("design:type", Object)
], MiMeta.prototype, "infoImageUrl", void 0);
_ts_decorate([
    Column('boolean', {
        default: false
    }),
    _ts_metadata("design:type", Boolean)
], MiMeta.prototype, "cacheRemoteFiles", void 0);
_ts_decorate([
    Column('boolean', {
        default: true
    }),
    _ts_metadata("design:type", Boolean)
], MiMeta.prototype, "cacheRemoteSensitiveFiles", void 0);
_ts_decorate([
    Column('boolean', {
        default: false
    }),
    _ts_metadata("design:type", Boolean)
], MiMeta.prototype, "emailRequiredForSignup", void 0);
_ts_decorate([
    Column('boolean', {
        default: false
    }),
    _ts_metadata("design:type", Boolean)
], MiMeta.prototype, "enableHcaptcha", void 0);
_ts_decorate([
    Column('varchar', {
        length: 1024,
        nullable: true
    }),
    _ts_metadata("design:type", Object)
], MiMeta.prototype, "hcaptchaSiteKey", void 0);
_ts_decorate([
    Column('varchar', {
        length: 1024,
        nullable: true
    }),
    _ts_metadata("design:type", Object)
], MiMeta.prototype, "hcaptchaSecretKey", void 0);
_ts_decorate([
    Column('boolean', {
        default: false
    }),
    _ts_metadata("design:type", Boolean)
], MiMeta.prototype, "enableMcaptcha", void 0);
_ts_decorate([
    Column('varchar', {
        length: 1024,
        nullable: true
    }),
    _ts_metadata("design:type", Object)
], MiMeta.prototype, "mcaptchaSitekey", void 0);
_ts_decorate([
    Column('varchar', {
        length: 1024,
        nullable: true
    }),
    _ts_metadata("design:type", Object)
], MiMeta.prototype, "mcaptchaSecretKey", void 0);
_ts_decorate([
    Column('varchar', {
        length: 1024,
        nullable: true
    }),
    _ts_metadata("design:type", Object)
], MiMeta.prototype, "mcaptchaInstanceUrl", void 0);
_ts_decorate([
    Column('boolean', {
        default: false
    }),
    _ts_metadata("design:type", Boolean)
], MiMeta.prototype, "enableRecaptcha", void 0);
_ts_decorate([
    Column('varchar', {
        length: 1024,
        nullable: true
    }),
    _ts_metadata("design:type", Object)
], MiMeta.prototype, "recaptchaSiteKey", void 0);
_ts_decorate([
    Column('varchar', {
        length: 1024,
        nullable: true
    }),
    _ts_metadata("design:type", Object)
], MiMeta.prototype, "recaptchaSecretKey", void 0);
_ts_decorate([
    Column('boolean', {
        default: false
    }),
    _ts_metadata("design:type", Boolean)
], MiMeta.prototype, "enableTurnstile", void 0);
_ts_decorate([
    Column('varchar', {
        length: 1024,
        nullable: true
    }),
    _ts_metadata("design:type", Object)
], MiMeta.prototype, "turnstileSiteKey", void 0);
_ts_decorate([
    Column('varchar', {
        length: 1024,
        nullable: true
    }),
    _ts_metadata("design:type", Object)
], MiMeta.prototype, "turnstileSecretKey", void 0);
_ts_decorate([
    Column('boolean', {
        default: false
    }),
    _ts_metadata("design:type", Boolean)
], MiMeta.prototype, "enableTestcaptcha", void 0);
_ts_decorate([
    Column('enum', {
        enum: [
            'none',
            'all',
            'local',
            'remote'
        ],
        default: 'none'
    }),
    _ts_metadata("design:type", String)
], MiMeta.prototype, "sensitiveMediaDetection", void 0);
_ts_decorate([
    Column('enum', {
        enum: [
            'medium',
            'low',
            'high',
            'veryLow',
            'veryHigh'
        ],
        default: 'medium'
    }),
    _ts_metadata("design:type", String)
], MiMeta.prototype, "sensitiveMediaDetectionSensitivity", void 0);
_ts_decorate([
    Column('boolean', {
        default: false
    }),
    _ts_metadata("design:type", Boolean)
], MiMeta.prototype, "setSensitiveFlagAutomatically", void 0);
_ts_decorate([
    Column('boolean', {
        default: false
    }),
    _ts_metadata("design:type", Boolean)
], MiMeta.prototype, "enableSensitiveMediaDetectionForVideos", void 0);
_ts_decorate([
    Column('boolean', {
        default: false
    }),
    _ts_metadata("design:type", Boolean)
], MiMeta.prototype, "enableEmail", void 0);
_ts_decorate([
    Column('varchar', {
        length: 1024,
        nullable: true
    }),
    _ts_metadata("design:type", Object)
], MiMeta.prototype, "email", void 0);
_ts_decorate([
    Column('boolean', {
        default: false
    }),
    _ts_metadata("design:type", Boolean)
], MiMeta.prototype, "smtpSecure", void 0);
_ts_decorate([
    Column('varchar', {
        length: 1024,
        nullable: true
    }),
    _ts_metadata("design:type", Object)
], MiMeta.prototype, "smtpHost", void 0);
_ts_decorate([
    Column('integer', {
        nullable: true
    }),
    _ts_metadata("design:type", Object)
], MiMeta.prototype, "smtpPort", void 0);
_ts_decorate([
    Column('varchar', {
        length: 1024,
        nullable: true
    }),
    _ts_metadata("design:type", Object)
], MiMeta.prototype, "smtpUser", void 0);
_ts_decorate([
    Column('varchar', {
        length: 1024,
        nullable: true
    }),
    _ts_metadata("design:type", Object)
], MiMeta.prototype, "smtpPass", void 0);
_ts_decorate([
    Column('boolean', {
        default: false
    }),
    _ts_metadata("design:type", Boolean)
], MiMeta.prototype, "enableServiceWorker", void 0);
_ts_decorate([
    Column('varchar', {
        length: 1024,
        nullable: true
    }),
    _ts_metadata("design:type", Object)
], MiMeta.prototype, "swPublicKey", void 0);
_ts_decorate([
    Column('varchar', {
        length: 1024,
        nullable: true
    }),
    _ts_metadata("design:type", Object)
], MiMeta.prototype, "swPrivateKey", void 0);
_ts_decorate([
    Column('varchar', {
        length: 1024,
        nullable: true
    }),
    _ts_metadata("design:type", Object)
], MiMeta.prototype, "deeplAuthKey", void 0);
_ts_decorate([
    Column('boolean', {
        default: false
    }),
    _ts_metadata("design:type", Boolean)
], MiMeta.prototype, "deeplIsPro", void 0);
_ts_decorate([
    Column('varchar', {
        length: 1024,
        nullable: true
    }),
    _ts_metadata("design:type", Object)
], MiMeta.prototype, "termsOfServiceUrl", void 0);
_ts_decorate([
    Column('varchar', {
        length: 1024,
        default: 'https://github.com/taiyme/misskey',
        nullable: true
    }),
    _ts_metadata("design:type", Object)
], MiMeta.prototype, "repositoryUrl", void 0);
_ts_decorate([
    Column('varchar', {
        length: 1024,
        default: 'https://github.com/taiyme/misskey/issues/new',
        nullable: true
    }),
    _ts_metadata("design:type", Object)
], MiMeta.prototype, "feedbackUrl", void 0);
_ts_decorate([
    Column('varchar', {
        length: 1024,
        nullable: true
    }),
    _ts_metadata("design:type", Object)
], MiMeta.prototype, "impressumUrl", void 0);
_ts_decorate([
    Column('varchar', {
        length: 1024,
        nullable: true
    }),
    _ts_metadata("design:type", Object)
], MiMeta.prototype, "privacyPolicyUrl", void 0);
_ts_decorate([
    Column('varchar', {
        length: 1024,
        nullable: true
    }),
    _ts_metadata("design:type", Object)
], MiMeta.prototype, "inquiryUrl", void 0);
_ts_decorate([
    Column('varchar', {
        length: 8192,
        nullable: true
    }),
    _ts_metadata("design:type", Object)
], MiMeta.prototype, "defaultLightTheme", void 0);
_ts_decorate([
    Column('varchar', {
        length: 8192,
        nullable: true
    }),
    _ts_metadata("design:type", Object)
], MiMeta.prototype, "defaultDarkTheme", void 0);
_ts_decorate([
    Column('boolean', {
        default: false
    }),
    _ts_metadata("design:type", Boolean)
], MiMeta.prototype, "useObjectStorage", void 0);
_ts_decorate([
    Column('varchar', {
        length: 1024,
        nullable: true
    }),
    _ts_metadata("design:type", Object)
], MiMeta.prototype, "objectStorageBucket", void 0);
_ts_decorate([
    Column('varchar', {
        length: 1024,
        nullable: true
    }),
    _ts_metadata("design:type", Object)
], MiMeta.prototype, "objectStoragePrefix", void 0);
_ts_decorate([
    Column('varchar', {
        length: 1024,
        nullable: true
    }),
    _ts_metadata("design:type", Object)
], MiMeta.prototype, "objectStorageBaseUrl", void 0);
_ts_decorate([
    Column('varchar', {
        length: 1024,
        nullable: true
    }),
    _ts_metadata("design:type", Object)
], MiMeta.prototype, "objectStorageEndpoint", void 0);
_ts_decorate([
    Column('varchar', {
        length: 1024,
        nullable: true
    }),
    _ts_metadata("design:type", Object)
], MiMeta.prototype, "objectStorageRegion", void 0);
_ts_decorate([
    Column('varchar', {
        length: 1024,
        nullable: true
    }),
    _ts_metadata("design:type", Object)
], MiMeta.prototype, "objectStorageAccessKey", void 0);
_ts_decorate([
    Column('varchar', {
        length: 1024,
        nullable: true
    }),
    _ts_metadata("design:type", Object)
], MiMeta.prototype, "objectStorageSecretKey", void 0);
_ts_decorate([
    Column('integer', {
        nullable: true
    }),
    _ts_metadata("design:type", Object)
], MiMeta.prototype, "objectStoragePort", void 0);
_ts_decorate([
    Column('boolean', {
        default: true
    }),
    _ts_metadata("design:type", Boolean)
], MiMeta.prototype, "objectStorageUseSSL", void 0);
_ts_decorate([
    Column('boolean', {
        default: true
    }),
    _ts_metadata("design:type", Boolean)
], MiMeta.prototype, "objectStorageUseProxy", void 0);
_ts_decorate([
    Column('boolean', {
        default: false
    }),
    _ts_metadata("design:type", Boolean)
], MiMeta.prototype, "objectStorageSetPublicRead", void 0);
_ts_decorate([
    Column('boolean', {
        default: true
    }),
    _ts_metadata("design:type", Boolean)
], MiMeta.prototype, "objectStorageS3ForcePathStyle", void 0);
_ts_decorate([
    Column('boolean', {
        default: false
    }),
    _ts_metadata("design:type", Boolean)
], MiMeta.prototype, "enableIpLogging", void 0);
_ts_decorate([
    Column('boolean', {
        default: true
    }),
    _ts_metadata("design:type", Boolean)
], MiMeta.prototype, "enableActiveEmailValidation", void 0);
_ts_decorate([
    Column('boolean', {
        default: false
    }),
    _ts_metadata("design:type", Boolean)
], MiMeta.prototype, "enableVerifymailApi", void 0);
_ts_decorate([
    Column('varchar', {
        length: 1024,
        nullable: true
    }),
    _ts_metadata("design:type", Object)
], MiMeta.prototype, "verifymailAuthKey", void 0);
_ts_decorate([
    Column('boolean', {
        default: false
    }),
    _ts_metadata("design:type", Boolean)
], MiMeta.prototype, "enableTruemailApi", void 0);
_ts_decorate([
    Column('varchar', {
        length: 1024,
        nullable: true
    }),
    _ts_metadata("design:type", Object)
], MiMeta.prototype, "truemailInstance", void 0);
_ts_decorate([
    Column('varchar', {
        length: 1024,
        nullable: true
    }),
    _ts_metadata("design:type", Object)
], MiMeta.prototype, "truemailAuthKey", void 0);
_ts_decorate([
    Column('boolean', {
        default: true
    }),
    _ts_metadata("design:type", Boolean)
], MiMeta.prototype, "enableChartsForRemoteUser", void 0);
_ts_decorate([
    Column('boolean', {
        default: true
    }),
    _ts_metadata("design:type", Boolean)
], MiMeta.prototype, "enableChartsForFederatedInstances", void 0);
_ts_decorate([
    Column('boolean', {
        default: true
    }),
    _ts_metadata("design:type", Boolean)
], MiMeta.prototype, "enableStatsForFederatedInstances", void 0);
_ts_decorate([
    Column('boolean', {
        default: false
    }),
    _ts_metadata("design:type", Boolean)
], MiMeta.prototype, "enableServerMachineStats", void 0);
_ts_decorate([
    Column('boolean', {
        default: true
    }),
    _ts_metadata("design:type", Boolean)
], MiMeta.prototype, "enableIdenticonGeneration", void 0);
_ts_decorate([
    Column('jsonb', {
        default: {}
    }),
    _ts_metadata("design:type", typeof Record === "undefined" ? Object : Record)
], MiMeta.prototype, "policies", void 0);
_ts_decorate([
    Column('varchar', {
        length: 280,
        array: true,
        default: '{}'
    }),
    _ts_metadata("design:type", Array)
], MiMeta.prototype, "serverRules", void 0);
_ts_decorate([
    Column('varchar', {
        length: 8192,
        default: '{}'
    }),
    _ts_metadata("design:type", String)
], MiMeta.prototype, "manifestJsonOverride", void 0);
_ts_decorate([
    Column('varchar', {
        length: 1024,
        array: true,
        default: '{}'
    }),
    _ts_metadata("design:type", Array)
], MiMeta.prototype, "bannedEmailDomains", void 0);
_ts_decorate([
    Column('varchar', {
        length: 1024,
        array: true,
        default: [
            'admin',
            'administrator',
            'root',
            'system',
            'maintainer',
            'host',
            'mod',
            'moderator',
            'owner',
            'superuser',
            'staff',
            'auth',
            'i',
            'me',
            'everyone',
            'all',
            'mention',
            'mentions',
            'example',
            'user',
            'users',
            'account',
            'accounts',
            'official',
            'help',
            'helps',
            'support',
            'supports',
            'info',
            'information',
            'informations',
            'announce',
            'announces',
            'announcement',
            'announcements',
            'notice',
            'notification',
            'notifications',
            'dev',
            'developer',
            'developers',
            'tech',
            'misskey'
        ]
    }),
    _ts_metadata("design:type", Array)
], MiMeta.prototype, "preservedUsernames", void 0);
_ts_decorate([
    Column('boolean', {
        default: true
    }),
    _ts_metadata("design:type", Boolean)
], MiMeta.prototype, "enableFanoutTimeline", void 0);
_ts_decorate([
    Column('boolean', {
        default: true
    }),
    _ts_metadata("design:type", Boolean)
], MiMeta.prototype, "enableFanoutTimelineDbFallback", void 0);
_ts_decorate([
    Column('integer', {
        default: 300
    }),
    _ts_metadata("design:type", Number)
], MiMeta.prototype, "perLocalUserUserTimelineCacheMax", void 0);
_ts_decorate([
    Column('integer', {
        default: 100
    }),
    _ts_metadata("design:type", Number)
], MiMeta.prototype, "perRemoteUserUserTimelineCacheMax", void 0);
_ts_decorate([
    Column('integer', {
        default: 300
    }),
    _ts_metadata("design:type", Number)
], MiMeta.prototype, "perUserHomeTimelineCacheMax", void 0);
_ts_decorate([
    Column('integer', {
        default: 300
    }),
    _ts_metadata("design:type", Number)
], MiMeta.prototype, "perUserListTimelineCacheMax", void 0);
_ts_decorate([
    Column('boolean', {
        default: false
    }),
    _ts_metadata("design:type", Boolean)
], MiMeta.prototype, "enableReactionsBuffering", void 0);
_ts_decorate([
    Column('integer', {
        default: 0
    }),
    _ts_metadata("design:type", Number)
], MiMeta.prototype, "notesPerOneAd", void 0);
_ts_decorate([
    Column('boolean', {
        default: true
    }),
    _ts_metadata("design:type", Boolean)
], MiMeta.prototype, "urlPreviewEnabled", void 0);
_ts_decorate([
    Column('boolean', {
        default: true
    }),
    _ts_metadata("design:type", Boolean)
], MiMeta.prototype, "urlPreviewAllowRedirect", void 0);
_ts_decorate([
    Column('integer', {
        default: 10000
    }),
    _ts_metadata("design:type", Number)
], MiMeta.prototype, "urlPreviewTimeout", void 0);
_ts_decorate([
    Column('bigint', {
        default: 1024 * 1024 * 10
    }),
    _ts_metadata("design:type", Number)
], MiMeta.prototype, "urlPreviewMaximumContentLength", void 0);
_ts_decorate([
    Column('boolean', {
        default: false
    }),
    _ts_metadata("design:type", Boolean)
], MiMeta.prototype, "urlPreviewRequireContentLength", void 0);
_ts_decorate([
    Column('varchar', {
        length: 1024,
        nullable: true
    }),
    _ts_metadata("design:type", Object)
], MiMeta.prototype, "urlPreviewSummaryProxyUrl", void 0);
_ts_decorate([
    Column('varchar', {
        length: 1024,
        nullable: true,
        default: null
    }),
    _ts_metadata("design:type", Object)
], MiMeta.prototype, "urlPreviewUserAgent", void 0);
_ts_decorate([
    Column('varchar', {
        length: 128,
        default: 'none'
    }),
    _ts_metadata("design:type", String)
], MiMeta.prototype, "federation", void 0);
_ts_decorate([
    Column('varchar', {
        length: 1024,
        array: true,
        default: '{}'
    }),
    _ts_metadata("design:type", Array)
], MiMeta.prototype, "federationHosts", void 0);
_ts_decorate([
    Column('varchar', {
        length: 128,
        default: 'local'
    }),
    _ts_metadata("design:type", String)
], MiMeta.prototype, "ugcVisibilityForVisitor", void 0);
_ts_decorate([
    Column('varchar', {
        length: 64,
        nullable: true
    }),
    _ts_metadata("design:type", Object)
], MiMeta.prototype, "googleAnalyticsMeasurementId", void 0);
_ts_decorate([
    Column('jsonb', {
        default: []
    }),
    _ts_metadata("design:type", Array)
], MiMeta.prototype, "deliverSuspendedSoftware", void 0);
_ts_decorate([
    Column('boolean', {
        default: false
    }),
    _ts_metadata("design:type", Boolean)
], MiMeta.prototype, "singleUserMode", void 0);
_ts_decorate([
    Column('boolean', {
        default: true
    }),
    _ts_metadata("design:type", Boolean)
], MiMeta.prototype, "proxyRemoteFiles", void 0);
_ts_decorate([
    Column('boolean', {
        default: true
    }),
    _ts_metadata("design:type", Boolean)
], MiMeta.prototype, "signToActivityPubGet", void 0);
_ts_decorate([
    Column('boolean', {
        default: true
    }),
    _ts_metadata("design:type", Boolean)
], MiMeta.prototype, "allowExternalApRedirect", void 0);
_ts_decorate([
    Column('boolean', {
        default: false
    }),
    _ts_metadata("design:type", Boolean)
], MiMeta.prototype, "enableRemoteNotesCleaning", void 0);
_ts_decorate([
    Column('integer', {
        default: 60
    }),
    _ts_metadata("design:type", Number)
], MiMeta.prototype, "remoteNotesCleaningMaxProcessingDurationInMinutes", void 0);
_ts_decorate([
    Column('integer', {
        default: 90
    }),
    _ts_metadata("design:type", Number)
], MiMeta.prototype, "remoteNotesCleaningExpiryDaysForEachNotes", void 0);
_ts_decorate([
    Column('boolean', {
        default: false
    }),
    _ts_metadata("design:type", Boolean)
], MiMeta.prototype, "showRoleBadgesOfRemoteUsers", void 0);
_ts_decorate([
    Column('jsonb', {
        default: {}
    }),
    _ts_metadata("design:type", Object)
], MiMeta.prototype, "clientOptions", void 0);
MiMeta = _ts_decorate([
    Entity('meta')
], MiMeta);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9tb2RlbHMvTWV0YS50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgRW50aXR5LCBDb2x1bW4sIFByaW1hcnlDb2x1bW4sIE1hbnlUb09uZSB9IGZyb20gJ3R5cGVvcm0nO1xuaW1wb3J0IHsgaWQgfSBmcm9tICcuL3V0aWwvaWQuanMnO1xuaW1wb3J0IHsgTWlVc2VyIH0gZnJvbSAnLi9Vc2VyLmpzJztcblxuQEVudGl0eSgnbWV0YScpXG5leHBvcnQgY2xhc3MgTWlNZXRhIHtcblx0QFByaW1hcnlDb2x1bW4oe1xuXHRcdHR5cGU6ICd2YXJjaGFyJyxcblx0XHRsZW5ndGg6IDMyLFxuXHR9KVxuXHRwdWJsaWMgaWQ6IHN0cmluZztcblxuXHRAQ29sdW1uKHtcblx0XHQuLi5pZCgpLFxuXHRcdG51bGxhYmxlOiB0cnVlLFxuXHR9KVxuXHRwdWJsaWMgcm9vdFVzZXJJZDogTWlVc2VyWydpZCddIHwgbnVsbDtcblxuXHRATWFueVRvT25lKCgpID0+IE1pVXNlciwge1xuXHRcdG9uRGVsZXRlOiAnU0VUIE5VTEwnLFxuXHRcdG51bGxhYmxlOiB0cnVlLFxuXHR9KVxuXHRwdWJsaWMgcm9vdFVzZXI6IE1pVXNlciB8IG51bGw7XG5cblx0QENvbHVtbigndmFyY2hhcicsIHtcblx0XHRsZW5ndGg6IDEwMjQsIG51bGxhYmxlOiB0cnVlLFxuXHR9KVxuXHRwdWJsaWMgbmFtZTogc3RyaW5nIHwgbnVsbDtcblxuXHRAQ29sdW1uKCd2YXJjaGFyJywge1xuXHRcdGxlbmd0aDogNjQsIG51bGxhYmxlOiB0cnVlLFxuXHR9KVxuXHRwdWJsaWMgc2hvcnROYW1lOiBzdHJpbmcgfCBudWxsO1xuXG5cdEBDb2x1bW4oJ3ZhcmNoYXInLCB7XG5cdFx0bGVuZ3RoOiAxMDI0LCBudWxsYWJsZTogdHJ1ZSxcblx0fSlcblx0cHVibGljIGRlc2NyaXB0aW9uOiBzdHJpbmcgfCBudWxsO1xuXG5cdC8qKlxuXHQgKiDjg6Hjg7Pjg4bjg4rjga7lkI3liY1cblx0ICovXG5cdEBDb2x1bW4oJ3ZhcmNoYXInLCB7XG5cdFx0bGVuZ3RoOiAxMDI0LCBudWxsYWJsZTogdHJ1ZSxcblx0fSlcblx0cHVibGljIG1haW50YWluZXJOYW1lOiBzdHJpbmcgfCBudWxsO1xuXG5cdC8qKlxuXHQgKiDjg6Hjg7Pjg4bjg4rjga7pgKPntaHlhYhcblx0ICovXG5cdEBDb2x1bW4oJ3ZhcmNoYXInLCB7XG5cdFx0bGVuZ3RoOiAxMDI0LCBudWxsYWJsZTogdHJ1ZSxcblx0fSlcblx0cHVibGljIG1haW50YWluZXJFbWFpbDogc3RyaW5nIHwgbnVsbDtcblxuXHRAQ29sdW1uKCdib29sZWFuJywge1xuXHRcdGRlZmF1bHQ6IHRydWUsXG5cdH0pXG5cdHB1YmxpYyBkaXNhYmxlUmVnaXN0cmF0aW9uOiBib29sZWFuO1xuXG5cdEBDb2x1bW4oJ3ZhcmNoYXInLCB7XG5cdFx0bGVuZ3RoOiAxMDI0LCBhcnJheTogdHJ1ZSwgZGVmYXVsdDogJ3t9Jyxcblx0fSlcblx0cHVibGljIGxhbmdzOiBzdHJpbmdbXTtcblxuXHRAQ29sdW1uKCd2YXJjaGFyJywge1xuXHRcdGxlbmd0aDogMTAyNCwgYXJyYXk6IHRydWUsIGRlZmF1bHQ6ICd7fScsXG5cdH0pXG5cdHB1YmxpYyBwaW5uZWRVc2Vyczogc3RyaW5nW107XG5cblx0QENvbHVtbigndmFyY2hhcicsIHtcblx0XHRsZW5ndGg6IDEwMjQsIGFycmF5OiB0cnVlLCBkZWZhdWx0OiAne30nLFxuXHR9KVxuXHRwdWJsaWMgaGlkZGVuVGFnczogc3RyaW5nW107XG5cblx0QENvbHVtbigndmFyY2hhcicsIHtcblx0XHRsZW5ndGg6IDEwMjQsIGFycmF5OiB0cnVlLCBkZWZhdWx0OiAne30nLFxuXHR9KVxuXHRwdWJsaWMgYmxvY2tlZEhvc3RzOiBzdHJpbmdbXTtcblxuXHRAQ29sdW1uKCd2YXJjaGFyJywge1xuXHRcdGxlbmd0aDogMTAyNCwgYXJyYXk6IHRydWUsIGRlZmF1bHQ6ICd7fScsXG5cdH0pXG5cdHB1YmxpYyBzZW5zaXRpdmVXb3Jkczogc3RyaW5nW107XG5cblx0QENvbHVtbigndmFyY2hhcicsIHtcblx0XHRsZW5ndGg6IDEwMjQsIGFycmF5OiB0cnVlLCBkZWZhdWx0OiAne30nLFxuXHR9KVxuXHRwdWJsaWMgcHJvaGliaXRlZFdvcmRzOiBzdHJpbmdbXTtcblxuXHRAQ29sdW1uKCd2YXJjaGFyJywge1xuXHRcdGxlbmd0aDogMTAyNCwgYXJyYXk6IHRydWUsIGRlZmF1bHQ6ICd7fScsXG5cdH0pXG5cdHB1YmxpYyBwcm9oaWJpdGVkV29yZHNGb3JOYW1lT2ZVc2VyOiBzdHJpbmdbXTtcblxuXHRAQ29sdW1uKCd2YXJjaGFyJywge1xuXHRcdGxlbmd0aDogMTAyNCwgYXJyYXk6IHRydWUsIGRlZmF1bHQ6ICd7fScsXG5cdH0pXG5cdHB1YmxpYyBzaWxlbmNlZEhvc3RzOiBzdHJpbmdbXTtcblxuXHRAQ29sdW1uKCd2YXJjaGFyJywge1xuXHRcdGxlbmd0aDogMTAyNCwgYXJyYXk6IHRydWUsIGRlZmF1bHQ6ICd7fScsXG5cdH0pXG5cdHB1YmxpYyBtZWRpYVNpbGVuY2VkSG9zdHM6IHN0cmluZ1tdO1xuXG5cdEBDb2x1bW4oJ3ZhcmNoYXInLCB7XG5cdFx0bGVuZ3RoOiAxMDI0LFxuXHRcdG51bGxhYmxlOiB0cnVlLFxuXHR9KVxuXHRwdWJsaWMgdGhlbWVDb2xvcjogc3RyaW5nIHwgbnVsbDtcblxuXHRAQ29sdW1uKCd2YXJjaGFyJywge1xuXHRcdGxlbmd0aDogMTAyNCxcblx0XHRudWxsYWJsZTogdHJ1ZSxcblx0fSlcblx0cHVibGljIG1hc2NvdEltYWdlVXJsOiBzdHJpbmcgfCBudWxsO1xuXG5cdEBDb2x1bW4oJ3ZhcmNoYXInLCB7XG5cdFx0bGVuZ3RoOiAxMDI0LFxuXHRcdG51bGxhYmxlOiB0cnVlLFxuXHR9KVxuXHRwdWJsaWMgYmFubmVyVXJsOiBzdHJpbmcgfCBudWxsO1xuXG5cdEBDb2x1bW4oJ3ZhcmNoYXInLCB7XG5cdFx0bGVuZ3RoOiAxMDI0LFxuXHRcdG51bGxhYmxlOiB0cnVlLFxuXHR9KVxuXHRwdWJsaWMgYmFja2dyb3VuZEltYWdlVXJsOiBzdHJpbmcgfCBudWxsO1xuXG5cdEBDb2x1bW4oJ3ZhcmNoYXInLCB7XG5cdFx0bGVuZ3RoOiAxMDI0LFxuXHRcdG51bGxhYmxlOiB0cnVlLFxuXHR9KVxuXHRwdWJsaWMgbG9nb0ltYWdlVXJsOiBzdHJpbmcgfCBudWxsO1xuXG5cdEBDb2x1bW4oJ3ZhcmNoYXInLCB7XG5cdFx0bGVuZ3RoOiAxMDI0LFxuXHRcdG51bGxhYmxlOiB0cnVlLFxuXHR9KVxuXHRwdWJsaWMgaWNvblVybDogc3RyaW5nIHwgbnVsbDtcblxuXHRAQ29sdW1uKCd2YXJjaGFyJywge1xuXHRcdGxlbmd0aDogMTAyNCxcblx0XHRudWxsYWJsZTogdHJ1ZSxcblx0fSlcblx0cHVibGljIGFwcDE5Mkljb25Vcmw6IHN0cmluZyB8IG51bGw7XG5cblx0QENvbHVtbigndmFyY2hhcicsIHtcblx0XHRsZW5ndGg6IDEwMjQsXG5cdFx0bnVsbGFibGU6IHRydWUsXG5cdH0pXG5cdHB1YmxpYyBhcHA1MTJJY29uVXJsOiBzdHJpbmcgfCBudWxsO1xuXG5cdEBDb2x1bW4oJ3ZhcmNoYXInLCB7XG5cdFx0bGVuZ3RoOiAxMDI0LFxuXHRcdG51bGxhYmxlOiB0cnVlLFxuXHR9KVxuXHRwdWJsaWMgc2VydmVyRXJyb3JJbWFnZVVybDogc3RyaW5nIHwgbnVsbDtcblxuXHRAQ29sdW1uKCd2YXJjaGFyJywge1xuXHRcdGxlbmd0aDogMTAyNCxcblx0XHRudWxsYWJsZTogdHJ1ZSxcblx0fSlcblx0cHVibGljIG5vdEZvdW5kSW1hZ2VVcmw6IHN0cmluZyB8IG51bGw7XG5cblx0QENvbHVtbigndmFyY2hhcicsIHtcblx0XHRsZW5ndGg6IDEwMjQsXG5cdFx0bnVsbGFibGU6IHRydWUsXG5cdH0pXG5cdHB1YmxpYyBpbmZvSW1hZ2VVcmw6IHN0cmluZyB8IG51bGw7XG5cblx0QENvbHVtbignYm9vbGVhbicsIHtcblx0XHRkZWZhdWx0OiBmYWxzZSxcblx0fSlcblx0cHVibGljIGNhY2hlUmVtb3RlRmlsZXM6IGJvb2xlYW47XG5cblx0QENvbHVtbignYm9vbGVhbicsIHtcblx0XHRkZWZhdWx0OiB0cnVlLFxuXHR9KVxuXHRwdWJsaWMgY2FjaGVSZW1vdGVTZW5zaXRpdmVGaWxlczogYm9vbGVhbjtcblxuXHRAQ29sdW1uKCdib29sZWFuJywge1xuXHRcdGRlZmF1bHQ6IGZhbHNlLFxuXHR9KVxuXHRwdWJsaWMgZW1haWxSZXF1aXJlZEZvclNpZ251cDogYm9vbGVhbjtcblxuXHRAQ29sdW1uKCdib29sZWFuJywge1xuXHRcdGRlZmF1bHQ6IGZhbHNlLFxuXHR9KVxuXHRwdWJsaWMgZW5hYmxlSGNhcHRjaGE6IGJvb2xlYW47XG5cblx0QENvbHVtbigndmFyY2hhcicsIHtcblx0XHRsZW5ndGg6IDEwMjQsXG5cdFx0bnVsbGFibGU6IHRydWUsXG5cdH0pXG5cdHB1YmxpYyBoY2FwdGNoYVNpdGVLZXk6IHN0cmluZyB8IG51bGw7XG5cblx0QENvbHVtbigndmFyY2hhcicsIHtcblx0XHRsZW5ndGg6IDEwMjQsXG5cdFx0bnVsbGFibGU6IHRydWUsXG5cdH0pXG5cdHB1YmxpYyBoY2FwdGNoYVNlY3JldEtleTogc3RyaW5nIHwgbnVsbDtcblxuXHRAQ29sdW1uKCdib29sZWFuJywge1xuXHRcdGRlZmF1bHQ6IGZhbHNlLFxuXHR9KVxuXHRwdWJsaWMgZW5hYmxlTWNhcHRjaGE6IGJvb2xlYW47XG5cblx0QENvbHVtbigndmFyY2hhcicsIHtcblx0XHRsZW5ndGg6IDEwMjQsXG5cdFx0bnVsbGFibGU6IHRydWUsXG5cdH0pXG5cdHB1YmxpYyBtY2FwdGNoYVNpdGVrZXk6IHN0cmluZyB8IG51bGw7XG5cblx0QENvbHVtbigndmFyY2hhcicsIHtcblx0XHRsZW5ndGg6IDEwMjQsXG5cdFx0bnVsbGFibGU6IHRydWUsXG5cdH0pXG5cdHB1YmxpYyBtY2FwdGNoYVNlY3JldEtleTogc3RyaW5nIHwgbnVsbDtcblxuXHRAQ29sdW1uKCd2YXJjaGFyJywge1xuXHRcdGxlbmd0aDogMTAyNCxcblx0XHRudWxsYWJsZTogdHJ1ZSxcblx0fSlcblx0cHVibGljIG1jYXB0Y2hhSW5zdGFuY2VVcmw6IHN0cmluZyB8IG51bGw7XG5cblx0QENvbHVtbignYm9vbGVhbicsIHtcblx0XHRkZWZhdWx0OiBmYWxzZSxcblx0fSlcblx0cHVibGljIGVuYWJsZVJlY2FwdGNoYTogYm9vbGVhbjtcblxuXHRAQ29sdW1uKCd2YXJjaGFyJywge1xuXHRcdGxlbmd0aDogMTAyNCxcblx0XHRudWxsYWJsZTogdHJ1ZSxcblx0fSlcblx0cHVibGljIHJlY2FwdGNoYVNpdGVLZXk6IHN0cmluZyB8IG51bGw7XG5cblx0QENvbHVtbigndmFyY2hhcicsIHtcblx0XHRsZW5ndGg6IDEwMjQsXG5cdFx0bnVsbGFibGU6IHRydWUsXG5cdH0pXG5cdHB1YmxpYyByZWNhcHRjaGFTZWNyZXRLZXk6IHN0cmluZyB8IG51bGw7XG5cblx0QENvbHVtbignYm9vbGVhbicsIHtcblx0XHRkZWZhdWx0OiBmYWxzZSxcblx0fSlcblx0cHVibGljIGVuYWJsZVR1cm5zdGlsZTogYm9vbGVhbjtcblxuXHRAQ29sdW1uKCd2YXJjaGFyJywge1xuXHRcdGxlbmd0aDogMTAyNCxcblx0XHRudWxsYWJsZTogdHJ1ZSxcblx0fSlcblx0cHVibGljIHR1cm5zdGlsZVNpdGVLZXk6IHN0cmluZyB8IG51bGw7XG5cblx0QENvbHVtbigndmFyY2hhcicsIHtcblx0XHRsZW5ndGg6IDEwMjQsXG5cdFx0bnVsbGFibGU6IHRydWUsXG5cdH0pXG5cdHB1YmxpYyB0dXJuc3RpbGVTZWNyZXRLZXk6IHN0cmluZyB8IG51bGw7XG5cblx0QENvbHVtbignYm9vbGVhbicsIHtcblx0XHRkZWZhdWx0OiBmYWxzZSxcblx0fSlcblx0cHVibGljIGVuYWJsZVRlc3RjYXB0Y2hhOiBib29sZWFuO1xuXG5cdC8vIGNoYXB0Y2hh57O744KS6L+95Yqg44GX44Gf6Zqb44Gr44Gvbm9kZWluZm/jga7jg6zjgrnjg53jg7Pjgrnjgavov73liqDjgZnjgovjga7jgpLlv5jjgozjgarjgYTjgojjgYbjgavjgZnjgovjgZPjgahcblxuXHRAQ29sdW1uKCdlbnVtJywge1xuXHRcdGVudW06IFsnbm9uZScsICdhbGwnLCAnbG9jYWwnLCAncmVtb3RlJ10sXG5cdFx0ZGVmYXVsdDogJ25vbmUnLFxuXHR9KVxuXHRwdWJsaWMgc2Vuc2l0aXZlTWVkaWFEZXRlY3Rpb246ICdub25lJyB8ICdhbGwnIHwgJ2xvY2FsJyB8ICdyZW1vdGUnO1xuXG5cdEBDb2x1bW4oJ2VudW0nLCB7XG5cdFx0ZW51bTogWydtZWRpdW0nLCAnbG93JywgJ2hpZ2gnLCAndmVyeUxvdycsICd2ZXJ5SGlnaCddLFxuXHRcdGRlZmF1bHQ6ICdtZWRpdW0nLFxuXHR9KVxuXHRwdWJsaWMgc2Vuc2l0aXZlTWVkaWFEZXRlY3Rpb25TZW5zaXRpdml0eTogJ21lZGl1bScgfCAnbG93JyB8ICdoaWdoJyB8ICd2ZXJ5TG93JyB8ICd2ZXJ5SGlnaCc7XG5cblx0QENvbHVtbignYm9vbGVhbicsIHtcblx0XHRkZWZhdWx0OiBmYWxzZSxcblx0fSlcblx0cHVibGljIHNldFNlbnNpdGl2ZUZsYWdBdXRvbWF0aWNhbGx5OiBib29sZWFuO1xuXG5cdEBDb2x1bW4oJ2Jvb2xlYW4nLCB7XG5cdFx0ZGVmYXVsdDogZmFsc2UsXG5cdH0pXG5cdHB1YmxpYyBlbmFibGVTZW5zaXRpdmVNZWRpYURldGVjdGlvbkZvclZpZGVvczogYm9vbGVhbjtcblxuXHRAQ29sdW1uKCdib29sZWFuJywge1xuXHRcdGRlZmF1bHQ6IGZhbHNlLFxuXHR9KVxuXHRwdWJsaWMgZW5hYmxlRW1haWw6IGJvb2xlYW47XG5cblx0QENvbHVtbigndmFyY2hhcicsIHtcblx0XHRsZW5ndGg6IDEwMjQsXG5cdFx0bnVsbGFibGU6IHRydWUsXG5cdH0pXG5cdHB1YmxpYyBlbWFpbDogc3RyaW5nIHwgbnVsbDtcblxuXHRAQ29sdW1uKCdib29sZWFuJywge1xuXHRcdGRlZmF1bHQ6IGZhbHNlLFxuXHR9KVxuXHRwdWJsaWMgc210cFNlY3VyZTogYm9vbGVhbjtcblxuXHRAQ29sdW1uKCd2YXJjaGFyJywge1xuXHRcdGxlbmd0aDogMTAyNCxcblx0XHRudWxsYWJsZTogdHJ1ZSxcblx0fSlcblx0cHVibGljIHNtdHBIb3N0OiBzdHJpbmcgfCBudWxsO1xuXG5cdEBDb2x1bW4oJ2ludGVnZXInLCB7XG5cdFx0bnVsbGFibGU6IHRydWUsXG5cdH0pXG5cdHB1YmxpYyBzbXRwUG9ydDogbnVtYmVyIHwgbnVsbDtcblxuXHRAQ29sdW1uKCd2YXJjaGFyJywge1xuXHRcdGxlbmd0aDogMTAyNCxcblx0XHRudWxsYWJsZTogdHJ1ZSxcblx0fSlcblx0cHVibGljIHNtdHBVc2VyOiBzdHJpbmcgfCBudWxsO1xuXG5cdEBDb2x1bW4oJ3ZhcmNoYXInLCB7XG5cdFx0bGVuZ3RoOiAxMDI0LFxuXHRcdG51bGxhYmxlOiB0cnVlLFxuXHR9KVxuXHRwdWJsaWMgc210cFBhc3M6IHN0cmluZyB8IG51bGw7XG5cblx0QENvbHVtbignYm9vbGVhbicsIHtcblx0XHRkZWZhdWx0OiBmYWxzZSxcblx0fSlcblx0cHVibGljIGVuYWJsZVNlcnZpY2VXb3JrZXI6IGJvb2xlYW47XG5cblx0QENvbHVtbigndmFyY2hhcicsIHtcblx0XHRsZW5ndGg6IDEwMjQsXG5cdFx0bnVsbGFibGU6IHRydWUsXG5cdH0pXG5cdHB1YmxpYyBzd1B1YmxpY0tleTogc3RyaW5nIHwgbnVsbDtcblxuXHRAQ29sdW1uKCd2YXJjaGFyJywge1xuXHRcdGxlbmd0aDogMTAyNCxcblx0XHRudWxsYWJsZTogdHJ1ZSxcblx0fSlcblx0cHVibGljIHN3UHJpdmF0ZUtleTogc3RyaW5nIHwgbnVsbDtcblxuXHRAQ29sdW1uKCd2YXJjaGFyJywge1xuXHRcdGxlbmd0aDogMTAyNCxcblx0XHRudWxsYWJsZTogdHJ1ZSxcblx0fSlcblx0cHVibGljIGRlZXBsQXV0aEtleTogc3RyaW5nIHwgbnVsbDtcblxuXHRAQ29sdW1uKCdib29sZWFuJywge1xuXHRcdGRlZmF1bHQ6IGZhbHNlLFxuXHR9KVxuXHRwdWJsaWMgZGVlcGxJc1BybzogYm9vbGVhbjtcblxuXHRAQ29sdW1uKCd2YXJjaGFyJywge1xuXHRcdGxlbmd0aDogMTAyNCxcblx0XHRudWxsYWJsZTogdHJ1ZSxcblx0fSlcblx0cHVibGljIHRlcm1zT2ZTZXJ2aWNlVXJsOiBzdHJpbmcgfCBudWxsO1xuXG5cdEBDb2x1bW4oJ3ZhcmNoYXInLCB7XG5cdFx0bGVuZ3RoOiAxMDI0LFxuXHRcdGRlZmF1bHQ6ICdodHRwczovL2dpdGh1Yi5jb20vdGFpeW1lL21pc3NrZXknLFxuXHRcdG51bGxhYmxlOiB0cnVlLFxuXHR9KVxuXHRwdWJsaWMgcmVwb3NpdG9yeVVybDogc3RyaW5nIHwgbnVsbDtcblxuXHRAQ29sdW1uKCd2YXJjaGFyJywge1xuXHRcdGxlbmd0aDogMTAyNCxcblx0XHRkZWZhdWx0OiAnaHR0cHM6Ly9naXRodWIuY29tL3RhaXltZS9taXNza2V5L2lzc3Vlcy9uZXcnLFxuXHRcdG51bGxhYmxlOiB0cnVlLFxuXHR9KVxuXHRwdWJsaWMgZmVlZGJhY2tVcmw6IHN0cmluZyB8IG51bGw7XG5cblx0QENvbHVtbigndmFyY2hhcicsIHtcblx0XHRsZW5ndGg6IDEwMjQsXG5cdFx0bnVsbGFibGU6IHRydWUsXG5cdH0pXG5cdHB1YmxpYyBpbXByZXNzdW1Vcmw6IHN0cmluZyB8IG51bGw7XG5cblx0QENvbHVtbigndmFyY2hhcicsIHtcblx0XHRsZW5ndGg6IDEwMjQsXG5cdFx0bnVsbGFibGU6IHRydWUsXG5cdH0pXG5cdHB1YmxpYyBwcml2YWN5UG9saWN5VXJsOiBzdHJpbmcgfCBudWxsO1xuXG5cdEBDb2x1bW4oJ3ZhcmNoYXInLCB7XG5cdFx0bGVuZ3RoOiAxMDI0LFxuXHRcdG51bGxhYmxlOiB0cnVlLFxuXHR9KVxuXHRwdWJsaWMgaW5xdWlyeVVybDogc3RyaW5nIHwgbnVsbDtcblxuXHRAQ29sdW1uKCd2YXJjaGFyJywge1xuXHRcdGxlbmd0aDogODE5Mixcblx0XHRudWxsYWJsZTogdHJ1ZSxcblx0fSlcblx0cHVibGljIGRlZmF1bHRMaWdodFRoZW1lOiBzdHJpbmcgfCBudWxsO1xuXG5cdEBDb2x1bW4oJ3ZhcmNoYXInLCB7XG5cdFx0bGVuZ3RoOiA4MTkyLFxuXHRcdG51bGxhYmxlOiB0cnVlLFxuXHR9KVxuXHRwdWJsaWMgZGVmYXVsdERhcmtUaGVtZTogc3RyaW5nIHwgbnVsbDtcblxuXHRAQ29sdW1uKCdib29sZWFuJywge1xuXHRcdGRlZmF1bHQ6IGZhbHNlLFxuXHR9KVxuXHRwdWJsaWMgdXNlT2JqZWN0U3RvcmFnZTogYm9vbGVhbjtcblxuXHRAQ29sdW1uKCd2YXJjaGFyJywge1xuXHRcdGxlbmd0aDogMTAyNCxcblx0XHRudWxsYWJsZTogdHJ1ZSxcblx0fSlcblx0cHVibGljIG9iamVjdFN0b3JhZ2VCdWNrZXQ6IHN0cmluZyB8IG51bGw7XG5cblx0QENvbHVtbigndmFyY2hhcicsIHtcblx0XHRsZW5ndGg6IDEwMjQsXG5cdFx0bnVsbGFibGU6IHRydWUsXG5cdH0pXG5cdHB1YmxpYyBvYmplY3RTdG9yYWdlUHJlZml4OiBzdHJpbmcgfCBudWxsO1xuXG5cdEBDb2x1bW4oJ3ZhcmNoYXInLCB7XG5cdFx0bGVuZ3RoOiAxMDI0LFxuXHRcdG51bGxhYmxlOiB0cnVlLFxuXHR9KVxuXHRwdWJsaWMgb2JqZWN0U3RvcmFnZUJhc2VVcmw6IHN0cmluZyB8IG51bGw7XG5cblx0QENvbHVtbigndmFyY2hhcicsIHtcblx0XHRsZW5ndGg6IDEwMjQsXG5cdFx0bnVsbGFibGU6IHRydWUsXG5cdH0pXG5cdHB1YmxpYyBvYmplY3RTdG9yYWdlRW5kcG9pbnQ6IHN0cmluZyB8IG51bGw7XG5cblx0QENvbHVtbigndmFyY2hhcicsIHtcblx0XHRsZW5ndGg6IDEwMjQsXG5cdFx0bnVsbGFibGU6IHRydWUsXG5cdH0pXG5cdHB1YmxpYyBvYmplY3RTdG9yYWdlUmVnaW9uOiBzdHJpbmcgfCBudWxsO1xuXG5cdEBDb2x1bW4oJ3ZhcmNoYXInLCB7XG5cdFx0bGVuZ3RoOiAxMDI0LFxuXHRcdG51bGxhYmxlOiB0cnVlLFxuXHR9KVxuXHRwdWJsaWMgb2JqZWN0U3RvcmFnZUFjY2Vzc0tleTogc3RyaW5nIHwgbnVsbDtcblxuXHRAQ29sdW1uKCd2YXJjaGFyJywge1xuXHRcdGxlbmd0aDogMTAyNCxcblx0XHRudWxsYWJsZTogdHJ1ZSxcblx0fSlcblx0cHVibGljIG9iamVjdFN0b3JhZ2VTZWNyZXRLZXk6IHN0cmluZyB8IG51bGw7XG5cblx0QENvbHVtbignaW50ZWdlcicsIHtcblx0XHRudWxsYWJsZTogdHJ1ZSxcblx0fSlcblx0cHVibGljIG9iamVjdFN0b3JhZ2VQb3J0OiBudW1iZXIgfCBudWxsO1xuXG5cdEBDb2x1bW4oJ2Jvb2xlYW4nLCB7XG5cdFx0ZGVmYXVsdDogdHJ1ZSxcblx0fSlcblx0cHVibGljIG9iamVjdFN0b3JhZ2VVc2VTU0w6IGJvb2xlYW47XG5cblx0QENvbHVtbignYm9vbGVhbicsIHtcblx0XHRkZWZhdWx0OiB0cnVlLFxuXHR9KVxuXHRwdWJsaWMgb2JqZWN0U3RvcmFnZVVzZVByb3h5OiBib29sZWFuO1xuXG5cdEBDb2x1bW4oJ2Jvb2xlYW4nLCB7XG5cdFx0ZGVmYXVsdDogZmFsc2UsXG5cdH0pXG5cdHB1YmxpYyBvYmplY3RTdG9yYWdlU2V0UHVibGljUmVhZDogYm9vbGVhbjtcblxuXHRAQ29sdW1uKCdib29sZWFuJywge1xuXHRcdGRlZmF1bHQ6IHRydWUsXG5cdH0pXG5cdHB1YmxpYyBvYmplY3RTdG9yYWdlUzNGb3JjZVBhdGhTdHlsZTogYm9vbGVhbjtcblxuXHRAQ29sdW1uKCdib29sZWFuJywge1xuXHRcdGRlZmF1bHQ6IGZhbHNlLFxuXHR9KVxuXHRwdWJsaWMgZW5hYmxlSXBMb2dnaW5nOiBib29sZWFuO1xuXG5cdEBDb2x1bW4oJ2Jvb2xlYW4nLCB7XG5cdFx0ZGVmYXVsdDogdHJ1ZSxcblx0fSlcblx0cHVibGljIGVuYWJsZUFjdGl2ZUVtYWlsVmFsaWRhdGlvbjogYm9vbGVhbjtcblxuXHRAQ29sdW1uKCdib29sZWFuJywge1xuXHRcdGRlZmF1bHQ6IGZhbHNlLFxuXHR9KVxuXHRwdWJsaWMgZW5hYmxlVmVyaWZ5bWFpbEFwaTogYm9vbGVhbjtcblxuXHRAQ29sdW1uKCd2YXJjaGFyJywge1xuXHRcdGxlbmd0aDogMTAyNCxcblx0XHRudWxsYWJsZTogdHJ1ZSxcblx0fSlcblx0cHVibGljIHZlcmlmeW1haWxBdXRoS2V5OiBzdHJpbmcgfCBudWxsO1xuXG5cdEBDb2x1bW4oJ2Jvb2xlYW4nLCB7XG5cdFx0ZGVmYXVsdDogZmFsc2UsXG5cdH0pXG5cdHB1YmxpYyBlbmFibGVUcnVlbWFpbEFwaTogYm9vbGVhbjtcblxuXHRAQ29sdW1uKCd2YXJjaGFyJywge1xuXHRcdGxlbmd0aDogMTAyNCxcblx0XHRudWxsYWJsZTogdHJ1ZSxcblx0fSlcblx0cHVibGljIHRydWVtYWlsSW5zdGFuY2U6IHN0cmluZyB8IG51bGw7XG5cblx0QENvbHVtbigndmFyY2hhcicsIHtcblx0XHRsZW5ndGg6IDEwMjQsXG5cdFx0bnVsbGFibGU6IHRydWUsXG5cdH0pXG5cdHB1YmxpYyB0cnVlbWFpbEF1dGhLZXk6IHN0cmluZyB8IG51bGw7XG5cblx0QENvbHVtbignYm9vbGVhbicsIHtcblx0XHRkZWZhdWx0OiB0cnVlLFxuXHR9KVxuXHRwdWJsaWMgZW5hYmxlQ2hhcnRzRm9yUmVtb3RlVXNlcjogYm9vbGVhbjtcblxuXHRAQ29sdW1uKCdib29sZWFuJywge1xuXHRcdGRlZmF1bHQ6IHRydWUsXG5cdH0pXG5cdHB1YmxpYyBlbmFibGVDaGFydHNGb3JGZWRlcmF0ZWRJbnN0YW5jZXM6IGJvb2xlYW47XG5cblx0QENvbHVtbignYm9vbGVhbicsIHtcblx0XHRkZWZhdWx0OiB0cnVlLFxuXHR9KVxuXHRwdWJsaWMgZW5hYmxlU3RhdHNGb3JGZWRlcmF0ZWRJbnN0YW5jZXM6IGJvb2xlYW47XG5cblx0QENvbHVtbignYm9vbGVhbicsIHtcblx0XHRkZWZhdWx0OiBmYWxzZSxcblx0fSlcblx0cHVibGljIGVuYWJsZVNlcnZlck1hY2hpbmVTdGF0czogYm9vbGVhbjtcblxuXHRAQ29sdW1uKCdib29sZWFuJywge1xuXHRcdGRlZmF1bHQ6IHRydWUsXG5cdH0pXG5cdHB1YmxpYyBlbmFibGVJZGVudGljb25HZW5lcmF0aW9uOiBib29sZWFuO1xuXG5cdEBDb2x1bW4oJ2pzb25iJywge1xuXHRcdGRlZmF1bHQ6IHsgfSxcblx0fSlcblx0cHVibGljIHBvbGljaWVzOiBSZWNvcmQ8c3RyaW5nLCBhbnk+O1xuXG5cdEBDb2x1bW4oJ3ZhcmNoYXInLCB7XG5cdFx0bGVuZ3RoOiAyODAsXG5cdFx0YXJyYXk6IHRydWUsXG5cdFx0ZGVmYXVsdDogJ3t9Jyxcblx0fSlcblx0cHVibGljIHNlcnZlclJ1bGVzOiBzdHJpbmdbXTtcblxuXHRAQ29sdW1uKCd2YXJjaGFyJywge1xuXHRcdGxlbmd0aDogODE5Mixcblx0XHRkZWZhdWx0OiAne30nLFxuXHR9KVxuXHRwdWJsaWMgbWFuaWZlc3RKc29uT3ZlcnJpZGU6IHN0cmluZztcblxuXHRAQ29sdW1uKCd2YXJjaGFyJywge1xuXHRcdGxlbmd0aDogMTAyNCxcblx0XHRhcnJheTogdHJ1ZSxcblx0XHRkZWZhdWx0OiAne30nLFxuXHR9KVxuXHRwdWJsaWMgYmFubmVkRW1haWxEb21haW5zOiBzdHJpbmdbXTtcblxuXHRAQ29sdW1uKCd2YXJjaGFyJywge1xuXHRcdGxlbmd0aDogMTAyNCwgYXJyYXk6IHRydWUsIGRlZmF1bHQ6IFsnYWRtaW4nLCAnYWRtaW5pc3RyYXRvcicsICdyb290JywgJ3N5c3RlbScsICdtYWludGFpbmVyJywgJ2hvc3QnLCAnbW9kJywgJ21vZGVyYXRvcicsICdvd25lcicsICdzdXBlcnVzZXInLCAnc3RhZmYnLCAnYXV0aCcsICdpJywgJ21lJywgJ2V2ZXJ5b25lJywgJ2FsbCcsICdtZW50aW9uJywgJ21lbnRpb25zJywgJ2V4YW1wbGUnLCAndXNlcicsICd1c2VycycsICdhY2NvdW50JywgJ2FjY291bnRzJywgJ29mZmljaWFsJywgJ2hlbHAnLCAnaGVscHMnLCAnc3VwcG9ydCcsICdzdXBwb3J0cycsICdpbmZvJywgJ2luZm9ybWF0aW9uJywgJ2luZm9ybWF0aW9ucycsICdhbm5vdW5jZScsICdhbm5vdW5jZXMnLCAnYW5ub3VuY2VtZW50JywgJ2Fubm91bmNlbWVudHMnLCAnbm90aWNlJywgJ25vdGlmaWNhdGlvbicsICdub3RpZmljYXRpb25zJywgJ2RldicsICdkZXZlbG9wZXInLCAnZGV2ZWxvcGVycycsICd0ZWNoJywgJ21pc3NrZXknXSxcblx0fSlcblx0cHVibGljIHByZXNlcnZlZFVzZXJuYW1lczogc3RyaW5nW107XG5cblx0QENvbHVtbignYm9vbGVhbicsIHtcblx0XHRkZWZhdWx0OiB0cnVlLFxuXHR9KVxuXHRwdWJsaWMgZW5hYmxlRmFub3V0VGltZWxpbmU6IGJvb2xlYW47XG5cblx0QENvbHVtbignYm9vbGVhbicsIHtcblx0XHRkZWZhdWx0OiB0cnVlLFxuXHR9KVxuXHRwdWJsaWMgZW5hYmxlRmFub3V0VGltZWxpbmVEYkZhbGxiYWNrOiBib29sZWFuO1xuXG5cdEBDb2x1bW4oJ2ludGVnZXInLCB7XG5cdFx0ZGVmYXVsdDogMzAwLFxuXHR9KVxuXHRwdWJsaWMgcGVyTG9jYWxVc2VyVXNlclRpbWVsaW5lQ2FjaGVNYXg6IG51bWJlcjtcblxuXHRAQ29sdW1uKCdpbnRlZ2VyJywge1xuXHRcdGRlZmF1bHQ6IDEwMCxcblx0fSlcblx0cHVibGljIHBlclJlbW90ZVVzZXJVc2VyVGltZWxpbmVDYWNoZU1heDogbnVtYmVyO1xuXG5cdEBDb2x1bW4oJ2ludGVnZXInLCB7XG5cdFx0ZGVmYXVsdDogMzAwLFxuXHR9KVxuXHRwdWJsaWMgcGVyVXNlckhvbWVUaW1lbGluZUNhY2hlTWF4OiBudW1iZXI7XG5cblx0QENvbHVtbignaW50ZWdlcicsIHtcblx0XHRkZWZhdWx0OiAzMDAsXG5cdH0pXG5cdHB1YmxpYyBwZXJVc2VyTGlzdFRpbWVsaW5lQ2FjaGVNYXg6IG51bWJlcjtcblxuXHRAQ29sdW1uKCdib29sZWFuJywge1xuXHRcdGRlZmF1bHQ6IGZhbHNlLFxuXHR9KVxuXHRwdWJsaWMgZW5hYmxlUmVhY3Rpb25zQnVmZmVyaW5nOiBib29sZWFuO1xuXG5cdEBDb2x1bW4oJ2ludGVnZXInLCB7XG5cdFx0ZGVmYXVsdDogMCxcblx0fSlcblx0cHVibGljIG5vdGVzUGVyT25lQWQ6IG51bWJlcjtcblxuXHRAQ29sdW1uKCdib29sZWFuJywge1xuXHRcdGRlZmF1bHQ6IHRydWUsXG5cdH0pXG5cdHB1YmxpYyB1cmxQcmV2aWV3RW5hYmxlZDogYm9vbGVhbjtcblxuXHRAQ29sdW1uKCdib29sZWFuJywge1xuXHRcdGRlZmF1bHQ6IHRydWUsXG5cdH0pXG5cdHB1YmxpYyB1cmxQcmV2aWV3QWxsb3dSZWRpcmVjdDogYm9vbGVhbjtcblxuXHRAQ29sdW1uKCdpbnRlZ2VyJywge1xuXHRcdGRlZmF1bHQ6IDEwMDAwLFxuXHR9KVxuXHRwdWJsaWMgdXJsUHJldmlld1RpbWVvdXQ6IG51bWJlcjtcblxuXHRAQ29sdW1uKCdiaWdpbnQnLCB7XG5cdFx0ZGVmYXVsdDogMTAyNCAqIDEwMjQgKiAxMCxcblx0fSlcblx0cHVibGljIHVybFByZXZpZXdNYXhpbXVtQ29udGVudExlbmd0aDogbnVtYmVyO1xuXG5cdEBDb2x1bW4oJ2Jvb2xlYW4nLCB7XG5cdFx0ZGVmYXVsdDogZmFsc2UsXG5cdH0pXG5cdHB1YmxpYyB1cmxQcmV2aWV3UmVxdWlyZUNvbnRlbnRMZW5ndGg6IGJvb2xlYW47XG5cblx0QENvbHVtbigndmFyY2hhcicsIHtcblx0XHRsZW5ndGg6IDEwMjQsXG5cdFx0bnVsbGFibGU6IHRydWUsXG5cdH0pXG5cdHB1YmxpYyB1cmxQcmV2aWV3U3VtbWFyeVByb3h5VXJsOiBzdHJpbmcgfCBudWxsO1xuXG5cdEBDb2x1bW4oJ3ZhcmNoYXInLCB7XG5cdFx0bGVuZ3RoOiAxMDI0LFxuXHRcdG51bGxhYmxlOiB0cnVlLFxuXHRcdGRlZmF1bHQ6IG51bGwsXG5cdH0pXG5cdHB1YmxpYyB1cmxQcmV2aWV3VXNlckFnZW50OiBzdHJpbmcgfCBudWxsO1xuXG5cdEBDb2x1bW4oJ3ZhcmNoYXInLCB7XG5cdFx0bGVuZ3RoOiAxMjgsXG5cdFx0ZGVmYXVsdDogJ25vbmUnLFxuXHR9KVxuXHRwdWJsaWMgZmVkZXJhdGlvbjogJ2FsbCcgfCAnc3BlY2lmaWVkJyB8ICdub25lJztcblxuXHRAQ29sdW1uKCd2YXJjaGFyJywge1xuXHRcdGxlbmd0aDogMTAyNCxcblx0XHRhcnJheTogdHJ1ZSxcblx0XHRkZWZhdWx0OiAne30nLFxuXHR9KVxuXHRwdWJsaWMgZmVkZXJhdGlvbkhvc3RzOiBzdHJpbmdbXTtcblxuXHRAQ29sdW1uKCd2YXJjaGFyJywge1xuXHRcdGxlbmd0aDogMTI4LFxuXHRcdGRlZmF1bHQ6ICdsb2NhbCcsXG5cdH0pXG5cdHB1YmxpYyB1Z2NWaXNpYmlsaXR5Rm9yVmlzaXRvcjogJ2FsbCcgfCAnbG9jYWwnIHwgJ25vbmUnO1xuXG5cdEBDb2x1bW4oJ3ZhcmNoYXInLCB7XG5cdFx0bGVuZ3RoOiA2NCxcblx0XHRudWxsYWJsZTogdHJ1ZSxcblx0fSlcblx0cHVibGljIGdvb2dsZUFuYWx5dGljc01lYXN1cmVtZW50SWQ6IHN0cmluZyB8IG51bGw7XG5cblx0QENvbHVtbignanNvbmInLCB7XG5cdFx0ZGVmYXVsdDogW10sXG5cdH0pXG5cdHB1YmxpYyBkZWxpdmVyU3VzcGVuZGVkU29mdHdhcmU6IFNvZnR3YXJlU3VzcGVuc2lvbltdO1xuXG5cdEBDb2x1bW4oJ2Jvb2xlYW4nLCB7XG5cdFx0ZGVmYXVsdDogZmFsc2UsXG5cdH0pXG5cdHB1YmxpYyBzaW5nbGVVc2VyTW9kZTogYm9vbGVhbjtcblxuXHRAQ29sdW1uKCdib29sZWFuJywge1xuXHRcdGRlZmF1bHQ6IHRydWUsXG5cdH0pXG5cdHB1YmxpYyBwcm94eVJlbW90ZUZpbGVzOiBib29sZWFuO1xuXG5cdEBDb2x1bW4oJ2Jvb2xlYW4nLCB7XG5cdFx0ZGVmYXVsdDogdHJ1ZSxcblx0fSlcblx0cHVibGljIHNpZ25Ub0FjdGl2aXR5UHViR2V0OiBib29sZWFuO1xuXG5cdEBDb2x1bW4oJ2Jvb2xlYW4nLCB7XG5cdFx0ZGVmYXVsdDogdHJ1ZSxcblx0fSlcblx0cHVibGljIGFsbG93RXh0ZXJuYWxBcFJlZGlyZWN0OiBib29sZWFuO1xuXG5cdEBDb2x1bW4oJ2Jvb2xlYW4nLCB7XG5cdFx0ZGVmYXVsdDogZmFsc2UsXG5cdH0pXG5cdHB1YmxpYyBlbmFibGVSZW1vdGVOb3Rlc0NsZWFuaW5nOiBib29sZWFuO1xuXG5cdEBDb2x1bW4oJ2ludGVnZXInLCB7XG5cdFx0ZGVmYXVsdDogNjAsIC8vIG1pbnV0ZXNcblx0fSlcblx0cHVibGljIHJlbW90ZU5vdGVzQ2xlYW5pbmdNYXhQcm9jZXNzaW5nRHVyYXRpb25Jbk1pbnV0ZXM6IG51bWJlcjtcblxuXHRAQ29sdW1uKCdpbnRlZ2VyJywge1xuXHRcdGRlZmF1bHQ6IDkwLCAvLyBkYXlzXG5cdH0pXG5cdHB1YmxpYyByZW1vdGVOb3Rlc0NsZWFuaW5nRXhwaXJ5RGF5c0ZvckVhY2hOb3RlczogbnVtYmVyO1xuXG5cdEBDb2x1bW4oJ2Jvb2xlYW4nLCB7XG5cdFx0ZGVmYXVsdDogZmFsc2UsXG5cdH0pXG5cdHB1YmxpYyBzaG93Um9sZUJhZGdlc09mUmVtb3RlVXNlcnM6IGJvb2xlYW47XG5cblx0QENvbHVtbignanNvbmInLCB7XG5cdFx0ZGVmYXVsdDogeyB9LFxuXHR9KVxuXHRwdWJsaWMgY2xpZW50T3B0aW9uczoge1xuXHRcdGVudHJhbmNlUGFnZVN0eWxlOiAnY2xhc3NpYycgfCAnc2ltcGxlJztcblx0XHRzaG93VGltZWxpbmVGb3JWaXNpdG9yOiBib29sZWFuO1xuXHRcdHNob3dBY3Rpdml0aWVzRm9yVmlzaXRvcjogYm9vbGVhbjtcblx0fTtcbn1cblxuZXhwb3J0IHR5cGUgU29mdHdhcmVTdXNwZW5zaW9uID0ge1xuXHRzb2Z0d2FyZTogc3RyaW5nLFxuXHR2ZXJzaW9uUmFuZ2U6IHN0cmluZyxcbn07XG4iXSwibmFtZXMiOlsiRW50aXR5IiwiQ29sdW1uIiwiUHJpbWFyeUNvbHVtbiIsIk1hbnlUb09uZSIsImlkIiwiTWlVc2VyIiwiTWlNZXRhIiwicm9vdFVzZXJJZCIsInJvb3RVc2VyIiwibmFtZSIsInNob3J0TmFtZSIsImRlc2NyaXB0aW9uIiwibWFpbnRhaW5lck5hbWUiLCJtYWludGFpbmVyRW1haWwiLCJkaXNhYmxlUmVnaXN0cmF0aW9uIiwibGFuZ3MiLCJwaW5uZWRVc2VycyIsImhpZGRlblRhZ3MiLCJibG9ja2VkSG9zdHMiLCJzZW5zaXRpdmVXb3JkcyIsInByb2hpYml0ZWRXb3JkcyIsInByb2hpYml0ZWRXb3Jkc0Zvck5hbWVPZlVzZXIiLCJzaWxlbmNlZEhvc3RzIiwibWVkaWFTaWxlbmNlZEhvc3RzIiwidGhlbWVDb2xvciIsIm1hc2NvdEltYWdlVXJsIiwiYmFubmVyVXJsIiwiYmFja2dyb3VuZEltYWdlVXJsIiwibG9nb0ltYWdlVXJsIiwiaWNvblVybCIsImFwcDE5Mkljb25VcmwiLCJhcHA1MTJJY29uVXJsIiwic2VydmVyRXJyb3JJbWFnZVVybCIsIm5vdEZvdW5kSW1hZ2VVcmwiLCJpbmZvSW1hZ2VVcmwiLCJjYWNoZVJlbW90ZUZpbGVzIiwiY2FjaGVSZW1vdGVTZW5zaXRpdmVGaWxlcyIsImVtYWlsUmVxdWlyZWRGb3JTaWdudXAiLCJlbmFibGVIY2FwdGNoYSIsImhjYXB0Y2hhU2l0ZUtleSIsImhjYXB0Y2hhU2VjcmV0S2V5IiwiZW5hYmxlTWNhcHRjaGEiLCJtY2FwdGNoYVNpdGVrZXkiLCJtY2FwdGNoYVNlY3JldEtleSIsIm1jYXB0Y2hhSW5zdGFuY2VVcmwiLCJlbmFibGVSZWNhcHRjaGEiLCJyZWNhcHRjaGFTaXRlS2V5IiwicmVjYXB0Y2hhU2VjcmV0S2V5IiwiZW5hYmxlVHVybnN0aWxlIiwidHVybnN0aWxlU2l0ZUtleSIsInR1cm5zdGlsZVNlY3JldEtleSIsImVuYWJsZVRlc3RjYXB0Y2hhIiwic2Vuc2l0aXZlTWVkaWFEZXRlY3Rpb24iLCJzZW5zaXRpdmVNZWRpYURldGVjdGlvblNlbnNpdGl2aXR5Iiwic2V0U2Vuc2l0aXZlRmxhZ0F1dG9tYXRpY2FsbHkiLCJlbmFibGVTZW5zaXRpdmVNZWRpYURldGVjdGlvbkZvclZpZGVvcyIsImVuYWJsZUVtYWlsIiwiZW1haWwiLCJzbXRwU2VjdXJlIiwic210cEhvc3QiLCJzbXRwUG9ydCIsInNtdHBVc2VyIiwic210cFBhc3MiLCJlbmFibGVTZXJ2aWNlV29ya2VyIiwic3dQdWJsaWNLZXkiLCJzd1ByaXZhdGVLZXkiLCJkZWVwbEF1dGhLZXkiLCJkZWVwbElzUHJvIiwidGVybXNPZlNlcnZpY2VVcmwiLCJyZXBvc2l0b3J5VXJsIiwiZmVlZGJhY2tVcmwiLCJpbXByZXNzdW1VcmwiLCJwcml2YWN5UG9saWN5VXJsIiwiaW5xdWlyeVVybCIsImRlZmF1bHRMaWdodFRoZW1lIiwiZGVmYXVsdERhcmtUaGVtZSIsInVzZU9iamVjdFN0b3JhZ2UiLCJvYmplY3RTdG9yYWdlQnVja2V0Iiwib2JqZWN0U3RvcmFnZVByZWZpeCIsIm9iamVjdFN0b3JhZ2VCYXNlVXJsIiwib2JqZWN0U3RvcmFnZUVuZHBvaW50Iiwib2JqZWN0U3RvcmFnZVJlZ2lvbiIsIm9iamVjdFN0b3JhZ2VBY2Nlc3NLZXkiLCJvYmplY3RTdG9yYWdlU2VjcmV0S2V5Iiwib2JqZWN0U3RvcmFnZVBvcnQiLCJvYmplY3RTdG9yYWdlVXNlU1NMIiwib2JqZWN0U3RvcmFnZVVzZVByb3h5Iiwib2JqZWN0U3RvcmFnZVNldFB1YmxpY1JlYWQiLCJvYmplY3RTdG9yYWdlUzNGb3JjZVBhdGhTdHlsZSIsImVuYWJsZUlwTG9nZ2luZyIsImVuYWJsZUFjdGl2ZUVtYWlsVmFsaWRhdGlvbiIsImVuYWJsZVZlcmlmeW1haWxBcGkiLCJ2ZXJpZnltYWlsQXV0aEtleSIsImVuYWJsZVRydWVtYWlsQXBpIiwidHJ1ZW1haWxJbnN0YW5jZSIsInRydWVtYWlsQXV0aEtleSIsImVuYWJsZUNoYXJ0c0ZvclJlbW90ZVVzZXIiLCJlbmFibGVDaGFydHNGb3JGZWRlcmF0ZWRJbnN0YW5jZXMiLCJlbmFibGVTdGF0c0ZvckZlZGVyYXRlZEluc3RhbmNlcyIsImVuYWJsZVNlcnZlck1hY2hpbmVTdGF0cyIsImVuYWJsZUlkZW50aWNvbkdlbmVyYXRpb24iLCJwb2xpY2llcyIsInNlcnZlclJ1bGVzIiwibWFuaWZlc3RKc29uT3ZlcnJpZGUiLCJiYW5uZWRFbWFpbERvbWFpbnMiLCJwcmVzZXJ2ZWRVc2VybmFtZXMiLCJlbmFibGVGYW5vdXRUaW1lbGluZSIsImVuYWJsZUZhbm91dFRpbWVsaW5lRGJGYWxsYmFjayIsInBlckxvY2FsVXNlclVzZXJUaW1lbGluZUNhY2hlTWF4IiwicGVyUmVtb3RlVXNlclVzZXJUaW1lbGluZUNhY2hlTWF4IiwicGVyVXNlckhvbWVUaW1lbGluZUNhY2hlTWF4IiwicGVyVXNlckxpc3RUaW1lbGluZUNhY2hlTWF4IiwiZW5hYmxlUmVhY3Rpb25zQnVmZmVyaW5nIiwibm90ZXNQZXJPbmVBZCIsInVybFByZXZpZXdFbmFibGVkIiwidXJsUHJldmlld0FsbG93UmVkaXJlY3QiLCJ1cmxQcmV2aWV3VGltZW91dCIsInVybFByZXZpZXdNYXhpbXVtQ29udGVudExlbmd0aCIsInVybFByZXZpZXdSZXF1aXJlQ29udGVudExlbmd0aCIsInVybFByZXZpZXdTdW1tYXJ5UHJveHlVcmwiLCJ1cmxQcmV2aWV3VXNlckFnZW50IiwiZmVkZXJhdGlvbiIsImZlZGVyYXRpb25Ib3N0cyIsInVnY1Zpc2liaWxpdHlGb3JWaXNpdG9yIiwiZ29vZ2xlQW5hbHl0aWNzTWVhc3VyZW1lbnRJZCIsImRlbGl2ZXJTdXNwZW5kZWRTb2Z0d2FyZSIsInNpbmdsZVVzZXJNb2RlIiwicHJveHlSZW1vdGVGaWxlcyIsInNpZ25Ub0FjdGl2aXR5UHViR2V0IiwiYWxsb3dFeHRlcm5hbEFwUmVkaXJlY3QiLCJlbmFibGVSZW1vdGVOb3Rlc0NsZWFuaW5nIiwicmVtb3RlTm90ZXNDbGVhbmluZ01heFByb2Nlc3NpbmdEdXJhdGlvbkluTWludXRlcyIsInJlbW90ZU5vdGVzQ2xlYW5pbmdFeHBpcnlEYXlzRm9yRWFjaE5vdGVzIiwic2hvd1JvbGVCYWRnZXNPZlJlbW90ZVVzZXJzIiwiY2xpZW50T3B0aW9ucyIsInR5cGUiLCJsZW5ndGgiLCJudWxsYWJsZSIsIm9uRGVsZXRlIiwiZGVmYXVsdCIsImFycmF5IiwiZW51bSJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBU0EsTUFBTSxFQUFFQyxNQUFNLEVBQUVDLGFBQWEsRUFBRUMsU0FBUyxRQUFRLFVBQVU7QUFDbkUsU0FBU0MsRUFBRSxRQUFRLGVBQWU7QUFDbEMsU0FBU0MsTUFBTSxRQUFRLFlBQVk7QUFHbkMsT0FBTyxNQUFNQztJQUtMRixHQUFXO0lBTVhHLFdBQWdDO0lBTWhDQyxTQUF3QjtJQUt4QkMsS0FBb0I7SUFLcEJDLFVBQXlCO0lBS3pCQyxZQUEyQjtJQUVsQzs7RUFFQyxHQUNELEFBR09DLGVBQThCO0lBRXJDOztFQUVDLEdBQ0QsQUFHT0MsZ0JBQStCO0lBSy9CQyxvQkFBNkI7SUFLN0JDLE1BQWdCO0lBS2hCQyxZQUFzQjtJQUt0QkMsV0FBcUI7SUFLckJDLGFBQXVCO0lBS3ZCQyxlQUF5QjtJQUt6QkMsZ0JBQTBCO0lBSzFCQyw2QkFBdUM7SUFLdkNDLGNBQXdCO0lBS3hCQyxtQkFBNkI7SUFNN0JDLFdBQTBCO0lBTTFCQyxlQUE4QjtJQU05QkMsVUFBeUI7SUFNekJDLG1CQUFrQztJQU1sQ0MsYUFBNEI7SUFNNUJDLFFBQXVCO0lBTXZCQyxjQUE2QjtJQU03QkMsY0FBNkI7SUFNN0JDLG9CQUFtQztJQU1uQ0MsaUJBQWdDO0lBTWhDQyxhQUE0QjtJQUs1QkMsaUJBQTBCO0lBSzFCQywwQkFBbUM7SUFLbkNDLHVCQUFnQztJQUtoQ0MsZUFBd0I7SUFNeEJDLGdCQUErQjtJQU0vQkMsa0JBQWlDO0lBS2pDQyxlQUF3QjtJQU14QkMsZ0JBQStCO0lBTS9CQyxrQkFBaUM7SUFNakNDLG9CQUFtQztJQUtuQ0MsZ0JBQXlCO0lBTXpCQyxpQkFBZ0M7SUFNaENDLG1CQUFrQztJQUtsQ0MsZ0JBQXlCO0lBTXpCQyxpQkFBZ0M7SUFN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UTtRQUNSQyxVQUFVOzs7Ozs7UUFLVkQsUUFBUTtRQUNSQyxVQUFVOzs7Ozs7UUFLVkQsUUFBUTtRQUNSQyxVQUFVOzs7Ozs7UUFLVkQsUUFBUTtRQUNSQyxVQUFVOzs7Ozs7UUFLVkQsUUFBUTtRQUNSQyxVQUFVOzs7Ozs7UUFLVkQsUUFBUTtRQUNSQyxVQUFVOzs7Ozs7UUFLVkQsUUFBUTtRQUNSQyxVQUFVOzs7Ozs7UUFLVkQsUUFBUTtRQUNSQyxVQUFVOzs7Ozs7UUFLVkQsUUFBUTtRQUNSQyxVQUFVOzs7Ozs7UUFLVkQsUUFBUTtRQUNSQyxVQUFVOzs7Ozs7UUFLVkQsUUFBUTtRQUNSQyxVQUFVOzs7Ozs7UUFLVkUsU0FBUzs7Ozs7O1FBS1RBLFNBQVM7Ozs7OztRQUtUQSxTQUFTOzs7Ozs7UUFLVEEsU0FBUzs7Ozs7O1FBS1RILFFBQVE7UUFDUkMsVUFBVTs7Ozs7O1FBS1ZELFFBQVE7UUFDUkMsVUFBVTs7Ozs7O1FBS1ZFLFNBQVM7Ozs7OztRQUtUSCxRQUFRO1FBQ1JDLFVBQVU7Ozs7OztRQUtWRCxRQUFRO1FBQ1JDLFVBQVU7Ozs7OztRQUtWRCxRQUFRO1FBQ1JDLFVBQVU7Ozs7OztRQUtWRSxTQUFTOzs7Ozs7UUFLVEgsUUFBUTtRQUNSQyxVQUFVOzs7Ozs7UUFLVkQsUUFBUTtRQUNSQyxVQUFVOzs7Ozs7UUFLVkUsU0FBUzs7Ozs7O1FBS1RILFFBQVE7UUFDUkMsVUFBVTs7Ozs7O1FBS1ZELFFBQVE7UUFDUkMsVUFBVTs7Ozs7O1FBS1ZFLFNBQVM7Ozs7OztRQU9URSxNQUFNO1lBQUM7WUFBUTtZQUFPO1lBQVM7U0FBUztRQUN4Q0YsU0FBUzs7Ozs7O1FBS1RFLE1BQU07WUFBQztZQUFVO1lBQU87WUFBUTtZQUFXO1NBQVc7UUFDdERGLFNBQVM7Ozs7OztRQUtUQSxTQUFTOzs7Ozs7UUFLVEEsU0FBUzs7Ozs7O1FBS1RBLFNBQVM7Ozs7OztRQUtUSCxRQUFRO1FBQ1JDLFVBQVU7Ozs7OztRQUtWRSxTQUFTOzs7Ozs7UUFLVEgsUUFBUTtRQUNSQyxVQUFVOzs7Ozs7UUFLVkEsVUFBVTs7Ozs7O1FBS1ZELFFBQVE7UUFDUkMsVUFBVTs7Ozs7O1FBS1ZELFFBQVE7UUFDUkMsVUFBVTs7Ozs7O1FBS1ZFLFNBQVM7Ozs7OztRQUtUSCxRQUFRO1FBQ1JDLFVBQVU7Ozs7OztRQUtWRCxRQUFRO1FBQ1JDLFVBQVU7Ozs7OztRQUtWRCxRQUFRO1FBQ1JDLFVBQVU7Ozs7OztRQUtWRSxTQUFTOzs7Ozs7UUFLVEgsUUFBUTtRQUNSQyxVQUFVOzs7Ozs7UUFLVkQsUUFBUTtRQUNSRyxTQUFTO1FBQ1RGLFVBQVU7Ozs7OztRQUtWRCxRQUFRO1FBQ1JHLFNBQVM7UUFDVEYsVUFBVTs7Ozs7O1FBS1ZELFFBQVE7UUFDUkMsVUFBVTs7Ozs7O1FBS1ZELFFBQVE7UUFDUkMsVUFBVTs7Ozs7O1FBS1ZELFFBQVE7UUFDUkMsVUFBVTs7Ozs7O1FBS1ZELFFBQVE7UUFDUkMsVUFBVTs7Ozs7O1FBS1ZELFFBQVE7UUFDUkMsVUFBVTs7Ozs7O1FBS1ZFLFNBQVM7Ozs7OztRQUtUSCxRQUFRO1FBQ1JDLFVBQVU7Ozs7OztRQUtWRCxRQUFRO1FBQ1JDLFVBQVU7Ozs7OztRQUtWRCxRQUFRO1FBQ1JDLFVBQVU7Ozs7OztRQUtWRCxRQUFRO1FBQ1JDLFVBQVU7Ozs7OztRQUtWRCxRQUFRO1FBQ1JDLFVBQVU7Ozs7OztRQUtWRCxRQUFRO1FBQ1JDLFVBQVU7Ozs7OztRQUtWRCxRQUFRO1FBQ1JDLFVBQVU7Ozs7OztRQUtWQSxVQUFVOzs7Ozs7UUFLVkUsU0FBUzs7Ozs7O1FBS1RBLFNBQVM7Ozs7OztRQUtUQSxTQUFTOzs7Ozs7UUFLVEEsU0FBUzs7Ozs7O1FBS1RBLFNBQVM7Ozs7OztRQUtUQSxTQUFTOzs7Ozs7UUFLVEEsU0FBUzs7Ozs7O1FBS1RILFFBQVE7UUFDUkMsVUFBVTs7Ozs7O1FBS1ZFLFNBQVM7Ozs7OztRQUtUSCxRQUFRO1FBQ1JDLFVBQVU7Ozs7OztRQUtWRCxRQUFRO1FBQ1JDLFVBQVU7Ozs7OztRQUtWRSxTQUFTOzs7Ozs7UUFLVEEsU0FBUzs7Ozs7O1FBS1RBLFNBQVM7Ozs7OztRQUtUQSxTQUFTOzs7Ozs7UUFLVEEsU0FBUzs7Ozs7O1FBS1RBLFNBQVMsQ0FBRTs7Ozs7O1FBS1hILFFBQVE7UUFDUkksT0FBTztRQUNQRCxTQUFTOzs7Ozs7UUFLVEgsUUFBUTtRQUNSRyxTQUFTOzs7Ozs7UUFLVEgsUUFBUTtRQUNSSSxPQUFPO1FBQ1BELFNBQVM7Ozs7OztRQUtUSCxRQUFRO1FBQU1JLE9BQU87UUFBTUQsU0FBUztZQUFDO1lBQVM7WUFBaUI7WUFBUTtZQUFVO1lBQWM7WUFBUTtZQUFPO1lBQWE7WUFBUztZQUFhO1lBQVM7WUFBUTtZQUFLO1lBQU07WUFBWTtZQUFPO1lBQVc7WUFBWTtZQUFXO1lBQVE7WUFBUztZQUFXO1lBQVk7WUFBWTtZQUFRO1lBQVM7WUFBVztZQUFZO1lBQVE7WUFBZTtZQUFnQjtZQUFZO1lBQWE7WUFBZ0I7WUFBaUI7WUFBVTtZQUFnQjtZQUFpQjtZQUFPO1lBQWE7WUFBYztZQUFRO1NBQVU7Ozs7OztRQUs5ZkEsU0FBUzs7Ozs7O1FBS1RBLFNBQVM7Ozs7OztRQUtUQSxTQUFTOzs7Ozs7UUFLVEEsU0FBUzs7Ozs7O1FBS1RBLFNBQVM7Ozs7OztRQUtUQSxTQUFTOzs7Ozs7UUFLVEEsU0FBUzs7Ozs7O1FBS1RBLFNBQVM7Ozs7OztRQUtUQSxTQUFTOzs7Ozs7UUFLVEEsU0FBUzs7Ozs7O1FBS1RBLFNBQVM7Ozs7OztRQUtUQSxTQUFTLE9BQU8sT0FBTzs7Ozs7O1FBS3ZCQSxTQUFTOzs7Ozs7UUFLVEgsUUFBUTtRQUNSQyxVQUFVOzs7Ozs7UUFLVkQsUUFBUTtRQUNSQyxVQUFVO1FBQ1ZFLFNBQVM7Ozs7OztRQUtUSCxRQUFRO1FBQ1JHLFNBQVM7Ozs7OztRQUtUSCxRQUFRO1FBQ1JJLE9BQU87UUFDUEQsU0FBUzs7Ozs7O1FBS1RILFFBQVE7UUFDUkcsU0FBUzs7Ozs7O1FBS1RILFFBQVE7UUFDUkMsVUFBVTs7Ozs7O1FBS1ZFLFNBQVMsRUFBRTs7Ozs7O1FBS1hBLFNBQVM7Ozs7OztRQUtUQSxTQUFTOzs7Ozs7UUFLVEEsU0FBUzs7Ozs7O1FBS1RBLFNBQVM7Ozs7OztRQUtUQSxTQUFTOzs7Ozs7UUFLVEEsU0FBUzs7Ozs7O1FBS1RBLFNBQVM7Ozs7OztRQUtUQSxTQUFTOzs7Ozs7UUFLVEEsU0FBUyxDQUFFIn0=