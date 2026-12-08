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
 */ import { Entity, Column, Index, OneToOne, JoinColumn, PrimaryColumn } from "typeorm";
import { followingVisibilities, followersVisibilities } from "../types.js";
import { id } from "./util/id.js";
import { MiUser } from "./User.js";
import { MiPage } from "./Page.js";
export class MiUserProfile {
    userId;
    user;
    location;
    // Note: There's index named IDX_de22cd2b445eee31ae51cdbe99 for SUBSTR("birthday", 6, 5)
    birthday;
    description;
    // フォローされた際のメッセージ
    followedMessage;
    // TODO: 鍵アカウントの場合の、フォローリクエスト受信時のメッセージも設定できるようにする
    fields;
    verifiedLinks;
    lang;
    url;
    email;
    emailVerifyCode;
    emailVerified;
    emailNotificationTypes;
    publicReactions;
    followingVisibility;
    followersVisibility;
    twoFactorTempSecret;
    twoFactorSecret;
    twoFactorBackupSecret;
    twoFactorEnabled;
    securityKeysAvailable;
    usePasswordLessLogin;
    password;
    moderationNote;
    // TODO: そのうち消す
    clientData;
    // TODO: そのうち消す
    room;
    autoAcceptFollowed;
    noCrawle;
    preventAiLearning;
    alwaysMarkNsfw;
    autoSensitive;
    carefulBot;
    injectFeaturedNote;
    receiveAnnouncementEmail;
    pinnedPageId;
    pinnedPage;
    enableWordMute;
    mutedWords;
    hardMutedWords;
    mutedInstances;
    notificationRecieveConfig;
    loggedInDates;
    achievements;
    //#region Denormalized fields
    userHost;
    //#endregion
    constructor(data){
        if (data == null) return;
        for (const [k, v] of Object.entries(data)){
            this[k] = v;
        }
    }
}
_ts_decorate([
    PrimaryColumn(id()),
    _ts_metadata("design:type", Object)
], MiUserProfile.prototype, "userId", void 0);
_ts_decorate([
    OneToOne(()=>MiUser, {
        onDelete: 'CASCADE'
    }),
    JoinColumn(),
    _ts_metadata("design:type", Object)
], MiUserProfile.prototype, "user", void 0);
_ts_decorate([
    Column('varchar', {
        length: 128,
        nullable: true,
        comment: 'The location of the User.'
    }),
    _ts_metadata("design:type", Object)
], MiUserProfile.prototype, "location", void 0);
_ts_decorate([
    Column('char', {
        length: 10,
        nullable: true,
        comment: 'The birthday (YYYY-MM-DD) of the User.'
    }),
    _ts_metadata("design:type", Object)
], MiUserProfile.prototype, "birthday", void 0);
_ts_decorate([
    Column('varchar', {
        length: 2048,
        nullable: true,
        comment: 'The description (bio) of the User.'
    }),
    _ts_metadata("design:type", Object)
], MiUserProfile.prototype, "description", void 0);
_ts_decorate([
    Column('varchar', {
        length: 256,
        nullable: true
    }),
    _ts_metadata("design:type", Object)
], MiUserProfile.prototype, "followedMessage", void 0);
_ts_decorate([
    Column('jsonb', {
        default: []
    }),
    _ts_metadata("design:type", Array)
], MiUserProfile.prototype, "fields", void 0);
_ts_decorate([
    Column('varchar', {
        array: true,
        default: '{}'
    }),
    _ts_metadata("design:type", Array)
], MiUserProfile.prototype, "verifiedLinks", void 0);
_ts_decorate([
    Column('varchar', {
        length: 32,
        nullable: true
    }),
    _ts_metadata("design:type", Object)
], MiUserProfile.prototype, "lang", void 0);
_ts_decorate([
    Column('varchar', {
        length: 512,
        nullable: true,
        comment: 'Remote URL of the user.'
    }),
    _ts_metadata("design:type", Object)
], MiUserProfile.prototype, "url", void 0);
_ts_decorate([
    Column('varchar', {
        length: 128,
        nullable: true,
        comment: 'The email address of the User.'
    }),
    _ts_metadata("design:type", Object)
], MiUserProfile.prototype, "email", void 0);
_ts_decorate([
    Column('varchar', {
        length: 128,
        nullable: true
    }),
    _ts_metadata("design:type", Object)
], MiUserProfile.prototype, "emailVerifyCode", void 0);
_ts_decorate([
    Column('boolean', {
        default: false
    }),
    _ts_metadata("design:type", Boolean)
], MiUserProfile.prototype, "emailVerified", void 0);
_ts_decorate([
    Column('jsonb', {
        default: [
            'follow',
            'receiveFollowRequest'
        ]
    }),
    _ts_metadata("design:type", Array)
], MiUserProfile.prototype, "emailNotificationTypes", void 0);
_ts_decorate([
    Column('boolean', {
        default: true
    }),
    _ts_metadata("design:type", Boolean)
], MiUserProfile.prototype, "publicReactions", void 0);
_ts_decorate([
    Column('enum', {
        enum: followingVisibilities,
        default: 'public'
    }),
    _ts_metadata("design:type", Object)
], MiUserProfile.prototype, "followingVisibility", void 0);
_ts_decorate([
    Column('enum', {
        enum: followersVisibilities,
        default: 'public'
    }),
    _ts_metadata("design:type", Object)
], MiUserProfile.prototype, "followersVisibility", void 0);
_ts_decorate([
    Column('varchar', {
        length: 128,
        nullable: true
    }),
    _ts_metadata("design:type", Object)
], MiUserProfile.prototype, "twoFactorTempSecret", void 0);
_ts_decorate([
    Column('varchar', {
        length: 128,
        nullable: true
    }),
    _ts_metadata("design:type", Object)
], MiUserProfile.prototype, "twoFactorSecret", void 0);
_ts_decorate([
    Column('varchar', {
        nullable: true,
        array: true
    }),
    _ts_metadata("design:type", Object)
], MiUserProfile.prototype, "twoFactorBackupSecret", void 0);
_ts_decorate([
    Column('boolean', {
        default: false
    }),
    _ts_metadata("design:type", Boolean)
], MiUserProfile.prototype, "twoFactorEnabled", void 0);
_ts_decorate([
    Column('boolean', {
        default: false
    }),
    _ts_metadata("design:type", Boolean)
], MiUserProfile.prototype, "securityKeysAvailable", void 0);
_ts_decorate([
    Column('boolean', {
        default: false
    }),
    _ts_metadata("design:type", Boolean)
], MiUserProfile.prototype, "usePasswordLessLogin", void 0);
_ts_decorate([
    Column('varchar', {
        length: 128,
        nullable: true,
        comment: 'The password hash of the User. It will be null if the origin of the user is local.'
    }),
    _ts_metadata("design:type", Object)
], MiUserProfile.prototype, "password", void 0);
_ts_decorate([
    Column('varchar', {
        length: 8192,
        default: ''
    }),
    _ts_metadata("design:type", Object)
], MiUserProfile.prototype, "moderationNote", void 0);
_ts_decorate([
    Column('jsonb', {
        default: {},
        comment: 'The client-specific data of the User.'
    }),
    _ts_metadata("design:type", typeof Record === "undefined" ? Object : Record)
], MiUserProfile.prototype, "clientData", void 0);
_ts_decorate([
    Column('jsonb', {
        default: {},
        comment: 'The room data of the User.'
    }),
    _ts_metadata("design:type", typeof Record === "undefined" ? Object : Record)
], MiUserProfile.prototype, "room", void 0);
_ts_decorate([
    Column('boolean', {
        default: false
    }),
    _ts_metadata("design:type", Boolean)
], MiUserProfile.prototype, "autoAcceptFollowed", void 0);
_ts_decorate([
    Column('boolean', {
        default: false,
        comment: 'Whether reject index by crawler.'
    }),
    _ts_metadata("design:type", Boolean)
], MiUserProfile.prototype, "noCrawle", void 0);
_ts_decorate([
    Column('boolean', {
        default: true
    }),
    _ts_metadata("design:type", Boolean)
], MiUserProfile.prototype, "preventAiLearning", void 0);
_ts_decorate([
    Column('boolean', {
        default: false
    }),
    _ts_metadata("design:type", Boolean)
], MiUserProfile.prototype, "alwaysMarkNsfw", void 0);
_ts_decorate([
    Column('boolean', {
        default: false
    }),
    _ts_metadata("design:type", Boolean)
], MiUserProfile.prototype, "autoSensitive", void 0);
_ts_decorate([
    Column('boolean', {
        default: false
    }),
    _ts_metadata("design:type", Boolean)
], MiUserProfile.prototype, "carefulBot", void 0);
_ts_decorate([
    Column('boolean', {
        default: true
    }),
    _ts_metadata("design:type", Boolean)
], MiUserProfile.prototype, "injectFeaturedNote", void 0);
_ts_decorate([
    Column('boolean', {
        default: true
    }),
    _ts_metadata("design:type", Boolean)
], MiUserProfile.prototype, "receiveAnnouncementEmail", void 0);
_ts_decorate([
    Column({
        ...id(),
        nullable: true
    }),
    _ts_metadata("design:type", Object)
], MiUserProfile.prototype, "pinnedPageId", void 0);
_ts_decorate([
    OneToOne(()=>MiPage, {
        onDelete: 'SET NULL'
    }),
    JoinColumn(),
    _ts_metadata("design:type", Object)
], MiUserProfile.prototype, "pinnedPage", void 0);
_ts_decorate([
    Index(),
    Column('boolean', {
        default: false,
        select: false
    }),
    _ts_metadata("design:type", Boolean)
], MiUserProfile.prototype, "enableWordMute", void 0);
_ts_decorate([
    Column('jsonb', {
        default: []
    }),
    _ts_metadata("design:type", Array)
], MiUserProfile.prototype, "mutedWords", void 0);
_ts_decorate([
    Column('jsonb', {
        default: []
    }),
    _ts_metadata("design:type", Array)
], MiUserProfile.prototype, "hardMutedWords", void 0);
_ts_decorate([
    Column('jsonb', {
        default: [],
        comment: 'List of instances muted by the user.'
    }),
    _ts_metadata("design:type", Array)
], MiUserProfile.prototype, "mutedInstances", void 0);
_ts_decorate([
    Column('jsonb', {
        default: {}
    }),
    _ts_metadata("design:type", Object)
], MiUserProfile.prototype, "notificationRecieveConfig", void 0);
_ts_decorate([
    Column('varchar', {
        length: 32,
        array: true,
        default: '{}'
    }),
    _ts_metadata("design:type", Array)
], MiUserProfile.prototype, "loggedInDates", void 0);
_ts_decorate([
    Column('jsonb', {
        default: []
    }),
    _ts_metadata("design:type", Array)
], MiUserProfile.prototype, "achievements", void 0);
_ts_decorate([
    Index(),
    Column('varchar', {
        length: 128,
        nullable: true,
        comment: '[Denormalized]'
    }),
    _ts_metadata("design:type", Object)
], MiUserProfile.prototype, "userHost", void 0);
MiUserProfile = _ts_decorate([
    Entity('user_profile'),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof Partial === "undefined" ? Object : Partial
    ])
], MiUserProfile);
export const ACHIEVEMENT_TYPES = [
    'notes1',
    'notes10',
    'notes100',
    'notes500',
    'notes1000',
    'notes5000',
    'notes10000',
    'notes20000',
    'notes30000',
    'notes40000',
    'notes50000',
    'notes60000',
    'notes70000',
    'notes80000',
    'notes90000',
    'notes100000',
    'login3',
    'login7',
    'login15',
    'login30',
    'login60',
    'login100',
    'login200',
    'login300',
    'login400',
    'login500',
    'login600',
    'login700',
    'login800',
    'login900',
    'login1000',
    'passedSinceAccountCreated1',
    'passedSinceAccountCreated2',
    'passedSinceAccountCreated3',
    'loggedInOnBirthday',
    'loggedInOnNewYearsDay',
    'noteClipped1',
    'noteFavorited1',
    'myNoteFavorited1',
    'profileFilled',
    'markedAsCat',
    'following1',
    'following10',
    'following50',
    'following100',
    'following300',
    'followers1',
    'followers10',
    'followers50',
    'followers100',
    'followers300',
    'followers500',
    'followers1000',
    'collectAchievements30',
    'viewAchievements3min',
    'iLoveMisskey',
    'foundTreasure',
    'client30min',
    'client60min',
    'noteDeletedWithin1min',
    'postedAtLateNight',
    'postedAt0min0sec',
    'selfQuote',
    'htl20npm',
    'viewInstanceChart',
    'outputHelloWorldOnScratchpad',
    'open3windows',
    'driveFolderCircularReference',
    'reactWithoutRead',
    'clickedClickHere',
    'justPlainLucky',
    'setNameToSyuilo',
    'cookieClicked',
    'brainDiver',
    'smashTestNotificationButton',
    'tutorialCompleted',
    'bubbleGameExplodingHead',
    'bubbleGameDoubleExplodingHead'
];

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9tb2RlbHMvVXNlclByb2ZpbGUudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEVudGl0eSwgQ29sdW1uLCBJbmRleCwgT25lVG9PbmUsIEpvaW5Db2x1bW4sIFByaW1hcnlDb2x1bW4gfSBmcm9tICd0eXBlb3JtJztcbmltcG9ydCB7IG9ic29sZXRlTm90aWZpY2F0aW9uVHlwZXMsIGZvbGxvd2luZ1Zpc2liaWxpdGllcywgZm9sbG93ZXJzVmlzaWJpbGl0aWVzLCBub3RpZmljYXRpb25UeXBlcyB9IGZyb20gJ0AvdHlwZXMuanMnO1xuaW1wb3J0IHsgaWQgfSBmcm9tICcuL3V0aWwvaWQuanMnO1xuaW1wb3J0IHsgTWlVc2VyIH0gZnJvbSAnLi9Vc2VyLmpzJztcbmltcG9ydCB7IE1pUGFnZSB9IGZyb20gJy4vUGFnZS5qcyc7XG5pbXBvcnQgeyBNaVVzZXJMaXN0IH0gZnJvbSAnLi9Vc2VyTGlzdC5qcyc7XG5cbi8vIFRPRE86IOOBk+OBruODhuODvOODluODq+OBp+euoeeQhuOBl+OBpuOBhOOCi+aDheWgseOBmeOBueOBpuODrOOCuOOCueODiOODquOBp+euoeeQhuOBmeOCi+OCiOOBhuOBq+OBl+OBpuOCguiJr+OBhOOBi+OCglxuLy8gICAgICAg44Gf44Gg44CB44CMZW1haWxWZXJpZmllZCDjgYwgdHJ1ZSDjgarjg6bjg7zjgrbjg7zjgpIgZmluZCDjgZnjgovjgI3jga7jgojjgYbjgarjgq/jgqjjg6rjga/mm7jjgZHjgarjgY/jgarjgovjgYvjgonjgqbjg7zjg7NcbkBFbnRpdHkoJ3VzZXJfcHJvZmlsZScpXG5leHBvcnQgY2xhc3MgTWlVc2VyUHJvZmlsZSB7XG5cdEBQcmltYXJ5Q29sdW1uKGlkKCkpXG5cdHB1YmxpYyB1c2VySWQ6IE1pVXNlclsnaWQnXTtcblxuXHRAT25lVG9PbmUoKCkgPT4gTWlVc2VyLCB7XG5cdFx0b25EZWxldGU6ICdDQVNDQURFJyxcblx0fSlcblx0QEpvaW5Db2x1bW4oKVxuXHRwdWJsaWMgdXNlcjogTWlVc2VyIHwgbnVsbDtcblxuXHRAQ29sdW1uKCd2YXJjaGFyJywge1xuXHRcdGxlbmd0aDogMTI4LCBudWxsYWJsZTogdHJ1ZSxcblx0XHRjb21tZW50OiAnVGhlIGxvY2F0aW9uIG9mIHRoZSBVc2VyLicsXG5cdH0pXG5cdHB1YmxpYyBsb2NhdGlvbjogc3RyaW5nIHwgbnVsbDtcblxuXHQvLyBOb3RlOiBUaGVyZSdzIGluZGV4IG5hbWVkIElEWF9kZTIyY2QyYjQ0NWVlZTMxYWU1MWNkYmU5OSBmb3IgU1VCU1RSKFwiYmlydGhkYXlcIiwgNiwgNSlcblx0QENvbHVtbignY2hhcicsIHtcblx0XHRsZW5ndGg6IDEwLCBudWxsYWJsZTogdHJ1ZSxcblx0XHRjb21tZW50OiAnVGhlIGJpcnRoZGF5IChZWVlZLU1NLUREKSBvZiB0aGUgVXNlci4nLFxuXHR9KVxuXHRwdWJsaWMgYmlydGhkYXk6IHN0cmluZyB8IG51bGw7XG5cblx0QENvbHVtbigndmFyY2hhcicsIHtcblx0XHRsZW5ndGg6IDIwNDgsIG51bGxhYmxlOiB0cnVlLFxuXHRcdGNvbW1lbnQ6ICdUaGUgZGVzY3JpcHRpb24gKGJpbykgb2YgdGhlIFVzZXIuJyxcblx0fSlcblx0cHVibGljIGRlc2NyaXB0aW9uOiBzdHJpbmcgfCBudWxsO1xuXG5cdC8vIOODleOCqeODreODvOOBleOCjOOBn+mam+OBruODoeODg+OCu+ODvOOCuFxuXHRAQ29sdW1uKCd2YXJjaGFyJywge1xuXHRcdGxlbmd0aDogMjU2LCBudWxsYWJsZTogdHJ1ZSxcblx0fSlcblx0cHVibGljIGZvbGxvd2VkTWVzc2FnZTogc3RyaW5nIHwgbnVsbDtcblxuXHQvLyBUT0RPOiDpjbXjgqLjgqvjgqbjg7Pjg4jjga7loLTlkIjjga7jgIHjg5Xjgqnjg63jg7zjg6rjgq/jgqjjgrnjg4jlj5fkv6HmmYLjga7jg6Hjg4Pjgrvjg7zjgrjjgoLoqK3lrprjgafjgY3jgovjgojjgYbjgavjgZnjgotcblxuXHRAQ29sdW1uKCdqc29uYicsIHtcblx0XHRkZWZhdWx0OiBbXSxcblx0fSlcblx0cHVibGljIGZpZWxkczoge1xuXHRcdG5hbWU6IHN0cmluZztcblx0XHR2YWx1ZTogc3RyaW5nO1xuXHR9W107XG5cblx0QENvbHVtbigndmFyY2hhcicsIHtcblx0XHRhcnJheTogdHJ1ZSxcblx0XHRkZWZhdWx0OiAne30nLFxuXHR9KVxuXHRwdWJsaWMgdmVyaWZpZWRMaW5rczogc3RyaW5nW107XG5cblx0QENvbHVtbigndmFyY2hhcicsIHtcblx0XHRsZW5ndGg6IDMyLCBudWxsYWJsZTogdHJ1ZSxcblx0fSlcblx0cHVibGljIGxhbmc6IHN0cmluZyB8IG51bGw7XG5cblx0QENvbHVtbigndmFyY2hhcicsIHtcblx0XHRsZW5ndGg6IDUxMiwgbnVsbGFibGU6IHRydWUsXG5cdFx0Y29tbWVudDogJ1JlbW90ZSBVUkwgb2YgdGhlIHVzZXIuJyxcblx0fSlcblx0cHVibGljIHVybDogc3RyaW5nIHwgbnVsbDtcblxuXHRAQ29sdW1uKCd2YXJjaGFyJywge1xuXHRcdGxlbmd0aDogMTI4LCBudWxsYWJsZTogdHJ1ZSxcblx0XHRjb21tZW50OiAnVGhlIGVtYWlsIGFkZHJlc3Mgb2YgdGhlIFVzZXIuJyxcblx0fSlcblx0cHVibGljIGVtYWlsOiBzdHJpbmcgfCBudWxsO1xuXG5cdEBDb2x1bW4oJ3ZhcmNoYXInLCB7XG5cdFx0bGVuZ3RoOiAxMjgsIG51bGxhYmxlOiB0cnVlLFxuXHR9KVxuXHRwdWJsaWMgZW1haWxWZXJpZnlDb2RlOiBzdHJpbmcgfCBudWxsO1xuXG5cdEBDb2x1bW4oJ2Jvb2xlYW4nLCB7XG5cdFx0ZGVmYXVsdDogZmFsc2UsXG5cdH0pXG5cdHB1YmxpYyBlbWFpbFZlcmlmaWVkOiBib29sZWFuO1xuXG5cdEBDb2x1bW4oJ2pzb25iJywge1xuXHRcdGRlZmF1bHQ6IFsnZm9sbG93JywgJ3JlY2VpdmVGb2xsb3dSZXF1ZXN0J10sXG5cdH0pXG5cdHB1YmxpYyBlbWFpbE5vdGlmaWNhdGlvblR5cGVzOiBzdHJpbmdbXTtcblxuXHRAQ29sdW1uKCdib29sZWFuJywge1xuXHRcdGRlZmF1bHQ6IHRydWUsXG5cdH0pXG5cdHB1YmxpYyBwdWJsaWNSZWFjdGlvbnM6IGJvb2xlYW47XG5cblx0QENvbHVtbignZW51bScsIHtcblx0XHRlbnVtOiBmb2xsb3dpbmdWaXNpYmlsaXRpZXMsXG5cdFx0ZGVmYXVsdDogJ3B1YmxpYycsXG5cdH0pXG5cdHB1YmxpYyBmb2xsb3dpbmdWaXNpYmlsaXR5OiB0eXBlb2YgZm9sbG93aW5nVmlzaWJpbGl0aWVzW251bWJlcl07XG5cblx0QENvbHVtbignZW51bScsIHtcblx0XHRlbnVtOiBmb2xsb3dlcnNWaXNpYmlsaXRpZXMsXG5cdFx0ZGVmYXVsdDogJ3B1YmxpYycsXG5cdH0pXG5cdHB1YmxpYyBmb2xsb3dlcnNWaXNpYmlsaXR5OiB0eXBlb2YgZm9sbG93ZXJzVmlzaWJpbGl0aWVzW251bWJlcl07XG5cblx0QENvbHVtbigndmFyY2hhcicsIHtcblx0XHRsZW5ndGg6IDEyOCwgbnVsbGFibGU6IHRydWUsXG5cdH0pXG5cdHB1YmxpYyB0d29GYWN0b3JUZW1wU2VjcmV0OiBzdHJpbmcgfCBudWxsO1xuXG5cdEBDb2x1bW4oJ3ZhcmNoYXInLCB7XG5cdFx0bGVuZ3RoOiAxMjgsIG51bGxhYmxlOiB0cnVlLFxuXHR9KVxuXHRwdWJsaWMgdHdvRmFjdG9yU2VjcmV0OiBzdHJpbmcgfCBudWxsO1xuXG5cdEBDb2x1bW4oJ3ZhcmNoYXInLCB7XG5cdFx0bnVsbGFibGU6IHRydWUsIGFycmF5OiB0cnVlLFxuXHR9KVxuXHRwdWJsaWMgdHdvRmFjdG9yQmFja3VwU2VjcmV0OiBzdHJpbmdbXSB8IG51bGw7XG5cblx0QENvbHVtbignYm9vbGVhbicsIHtcblx0XHRkZWZhdWx0OiBmYWxzZSxcblx0fSlcblx0cHVibGljIHR3b0ZhY3RvckVuYWJsZWQ6IGJvb2xlYW47XG5cblx0QENvbHVtbignYm9vbGVhbicsIHtcblx0XHRkZWZhdWx0OiBmYWxzZSxcblx0fSlcblx0cHVibGljIHNlY3VyaXR5S2V5c0F2YWlsYWJsZTogYm9vbGVhbjtcblxuXHRAQ29sdW1uKCdib29sZWFuJywge1xuXHRcdGRlZmF1bHQ6IGZhbHNlLFxuXHR9KVxuXHRwdWJsaWMgdXNlUGFzc3dvcmRMZXNzTG9naW46IGJvb2xlYW47XG5cblx0QENvbHVtbigndmFyY2hhcicsIHtcblx0XHRsZW5ndGg6IDEyOCwgbnVsbGFibGU6IHRydWUsXG5cdFx0Y29tbWVudDogJ1RoZSBwYXNzd29yZCBoYXNoIG9mIHRoZSBVc2VyLiBJdCB3aWxsIGJlIG51bGwgaWYgdGhlIG9yaWdpbiBvZiB0aGUgdXNlciBpcyBsb2NhbC4nLFxuXHR9KVxuXHRwdWJsaWMgcGFzc3dvcmQ6IHN0cmluZyB8IG51bGw7XG5cblx0QENvbHVtbigndmFyY2hhcicsIHtcblx0XHRsZW5ndGg6IDgxOTIsIGRlZmF1bHQ6ICcnLFxuXHR9KVxuXHRwdWJsaWMgbW9kZXJhdGlvbk5vdGU6IHN0cmluZyB8IG51bGw7XG5cblx0Ly8gVE9ETzog44Gd44Gu44GG44Gh5raI44GZXG5cdEBDb2x1bW4oJ2pzb25iJywge1xuXHRcdGRlZmF1bHQ6IHt9LFxuXHRcdGNvbW1lbnQ6ICdUaGUgY2xpZW50LXNwZWNpZmljIGRhdGEgb2YgdGhlIFVzZXIuJyxcblx0fSlcblx0cHVibGljIGNsaWVudERhdGE6IFJlY29yZDxzdHJpbmcsIGFueT47XG5cblx0Ly8gVE9ETzog44Gd44Gu44GG44Gh5raI44GZXG5cdEBDb2x1bW4oJ2pzb25iJywge1xuXHRcdGRlZmF1bHQ6IHt9LFxuXHRcdGNvbW1lbnQ6ICdUaGUgcm9vbSBkYXRhIG9mIHRoZSBVc2VyLicsXG5cdH0pXG5cdHB1YmxpYyByb29tOiBSZWNvcmQ8c3RyaW5nLCBhbnk+O1xuXG5cdEBDb2x1bW4oJ2Jvb2xlYW4nLCB7XG5cdFx0ZGVmYXVsdDogZmFsc2UsXG5cdH0pXG5cdHB1YmxpYyBhdXRvQWNjZXB0Rm9sbG93ZWQ6IGJvb2xlYW47XG5cblx0QENvbHVtbignYm9vbGVhbicsIHtcblx0XHRkZWZhdWx0OiBmYWxzZSxcblx0XHRjb21tZW50OiAnV2hldGhlciByZWplY3QgaW5kZXggYnkgY3Jhd2xlci4nLFxuXHR9KVxuXHRwdWJsaWMgbm9DcmF3bGU6IGJvb2xlYW47XG5cblx0QENvbHVtbignYm9vbGVhbicsIHtcblx0XHRkZWZhdWx0OiB0cnVlLFxuXHR9KVxuXHRwdWJsaWMgcHJldmVudEFpTGVhcm5pbmc6IGJvb2xlYW47XG5cblx0QENvbHVtbignYm9vbGVhbicsIHtcblx0XHRkZWZhdWx0OiBmYWxzZSxcblx0fSlcblx0cHVibGljIGFsd2F5c01hcmtOc2Z3OiBib29sZWFuO1xuXG5cdEBDb2x1bW4oJ2Jvb2xlYW4nLCB7XG5cdFx0ZGVmYXVsdDogZmFsc2UsXG5cdH0pXG5cdHB1YmxpYyBhdXRvU2Vuc2l0aXZlOiBib29sZWFuO1xuXG5cdEBDb2x1bW4oJ2Jvb2xlYW4nLCB7XG5cdFx0ZGVmYXVsdDogZmFsc2UsXG5cdH0pXG5cdHB1YmxpYyBjYXJlZnVsQm90OiBib29sZWFuO1xuXG5cdEBDb2x1bW4oJ2Jvb2xlYW4nLCB7XG5cdFx0ZGVmYXVsdDogdHJ1ZSxcblx0fSlcblx0cHVibGljIGluamVjdEZlYXR1cmVkTm90ZTogYm9vbGVhbjtcblxuXHRAQ29sdW1uKCdib29sZWFuJywge1xuXHRcdGRlZmF1bHQ6IHRydWUsXG5cdH0pXG5cdHB1YmxpYyByZWNlaXZlQW5ub3VuY2VtZW50RW1haWw6IGJvb2xlYW47XG5cblx0QENvbHVtbih7XG5cdFx0Li4uaWQoKSxcblx0XHRudWxsYWJsZTogdHJ1ZSxcblx0fSlcblx0cHVibGljIHBpbm5lZFBhZ2VJZDogTWlQYWdlWydpZCddIHwgbnVsbDtcblxuXHRAT25lVG9PbmUoKCkgPT4gTWlQYWdlLCB7XG5cdFx0b25EZWxldGU6ICdTRVQgTlVMTCcsXG5cdH0pXG5cdEBKb2luQ29sdW1uKClcblx0cHVibGljIHBpbm5lZFBhZ2U6IE1pUGFnZSB8IG51bGw7XG5cblx0QEluZGV4KClcblx0QENvbHVtbignYm9vbGVhbicsIHtcblx0XHRkZWZhdWx0OiBmYWxzZSwgc2VsZWN0OiBmYWxzZSxcblx0fSlcblx0cHVibGljIGVuYWJsZVdvcmRNdXRlOiBib29sZWFuO1xuXG5cdEBDb2x1bW4oJ2pzb25iJywge1xuXHRcdGRlZmF1bHQ6IFtdLFxuXHR9KVxuXHRwdWJsaWMgbXV0ZWRXb3JkczogKHN0cmluZ1tdIHwgc3RyaW5nKVtdO1xuXG5cdEBDb2x1bW4oJ2pzb25iJywge1xuXHRcdGRlZmF1bHQ6IFtdLFxuXHR9KVxuXHRwdWJsaWMgaGFyZE11dGVkV29yZHM6IChzdHJpbmdbXSB8IHN0cmluZylbXTtcblxuXHRAQ29sdW1uKCdqc29uYicsIHtcblx0XHRkZWZhdWx0OiBbXSxcblx0XHRjb21tZW50OiAnTGlzdCBvZiBpbnN0YW5jZXMgbXV0ZWQgYnkgdGhlIHVzZXIuJyxcblx0fSlcblx0cHVibGljIG11dGVkSW5zdGFuY2VzOiBzdHJpbmdbXTtcblxuXHRAQ29sdW1uKCdqc29uYicsIHtcblx0XHRkZWZhdWx0OiB7fSxcblx0fSlcblx0cHVibGljIG5vdGlmaWNhdGlvblJlY2lldmVDb25maWc6IHtcblx0XHRbbm90aWZpY2F0aW9uVHlwZSBpbiB0eXBlb2Ygbm90aWZpY2F0aW9uVHlwZXNbbnVtYmVyXV0/OiB7XG5cdFx0XHR0eXBlOiAnYWxsJztcblx0XHR9IHwge1xuXHRcdFx0dHlwZTogJ25ldmVyJztcblx0XHR9IHwge1xuXHRcdFx0dHlwZTogJ2ZvbGxvd2luZyc7XG5cdFx0fSB8IHtcblx0XHRcdHR5cGU6ICdmb2xsb3dlcic7XG5cdFx0fSB8IHtcblx0XHRcdHR5cGU6ICdtdXR1YWxGb2xsb3cnO1xuXHRcdH0gfCB7XG5cdFx0XHR0eXBlOiAnZm9sbG93aW5nT3JGb2xsb3dlcic7XG5cdFx0fSB8IHtcblx0XHRcdHR5cGU6ICdsaXN0Jztcblx0XHRcdHVzZXJMaXN0SWQ6IE1pVXNlckxpc3RbJ2lkJ107XG5cdFx0fTtcblx0fTtcblxuXHRAQ29sdW1uKCd2YXJjaGFyJywge1xuXHRcdGxlbmd0aDogMzIsIGFycmF5OiB0cnVlLCBkZWZhdWx0OiAne30nLFxuXHR9KVxuXHRwdWJsaWMgbG9nZ2VkSW5EYXRlczogc3RyaW5nW107XG5cblx0QENvbHVtbignanNvbmInLCB7XG5cdFx0ZGVmYXVsdDogW10sXG5cdH0pXG5cdHB1YmxpYyBhY2hpZXZlbWVudHM6IHtcblx0XHRuYW1lOiB0eXBlb2YgQUNISUVWRU1FTlRfVFlQRVNbbnVtYmVyXTtcblx0XHR1bmxvY2tlZEF0OiBudW1iZXI7XG5cdH1bXTtcblxuXHQvLyNyZWdpb24gRGVub3JtYWxpemVkIGZpZWxkc1xuXHRASW5kZXgoKVxuXHRAQ29sdW1uKCd2YXJjaGFyJywge1xuXHRcdGxlbmd0aDogMTI4LCBudWxsYWJsZTogdHJ1ZSxcblx0XHRjb21tZW50OiAnW0Rlbm9ybWFsaXplZF0nLFxuXHR9KVxuXHRwdWJsaWMgdXNlckhvc3Q6IHN0cmluZyB8IG51bGw7XG5cdC8vI2VuZHJlZ2lvblxuXG5cdGNvbnN0cnVjdG9yKGRhdGE6IFBhcnRpYWw8TWlVc2VyUHJvZmlsZT4pIHtcblx0XHRpZiAoZGF0YSA9PSBudWxsKSByZXR1cm47XG5cblx0XHRmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhkYXRhKSkge1xuXHRcdFx0KHRoaXMgYXMgYW55KVtrXSA9IHY7XG5cdFx0fVxuXHR9XG59XG5cbmV4cG9ydCBjb25zdCBBQ0hJRVZFTUVOVF9UWVBFUyA9IFtcblx0J25vdGVzMScsXG5cdCdub3RlczEwJyxcblx0J25vdGVzMTAwJyxcblx0J25vdGVzNTAwJyxcblx0J25vdGVzMTAwMCcsXG5cdCdub3RlczUwMDAnLFxuXHQnbm90ZXMxMDAwMCcsXG5cdCdub3RlczIwMDAwJyxcblx0J25vdGVzMzAwMDAnLFxuXHQnbm90ZXM0MDAwMCcsXG5cdCdub3RlczUwMDAwJyxcblx0J25vdGVzNjAwMDAnLFxuXHQnbm90ZXM3MDAwMCcsXG5cdCdub3RlczgwMDAwJyxcblx0J25vdGVzOTAwMDAnLFxuXHQnbm90ZXMxMDAwMDAnLFxuXHQnbG9naW4zJyxcblx0J2xvZ2luNycsXG5cdCdsb2dpbjE1Jyxcblx0J2xvZ2luMzAnLFxuXHQnbG9naW42MCcsXG5cdCdsb2dpbjEwMCcsXG5cdCdsb2dpbjIwMCcsXG5cdCdsb2dpbjMwMCcsXG5cdCdsb2dpbjQwMCcsXG5cdCdsb2dpbjUwMCcsXG5cdCdsb2dpbjYwMCcsXG5cdCdsb2dpbjcwMCcsXG5cdCdsb2dpbjgwMCcsXG5cdCdsb2dpbjkwMCcsXG5cdCdsb2dpbjEwMDAnLFxuXHQncGFzc2VkU2luY2VBY2NvdW50Q3JlYXRlZDEnLFxuXHQncGFzc2VkU2luY2VBY2NvdW50Q3JlYXRlZDInLFxuXHQncGFzc2VkU2luY2VBY2NvdW50Q3JlYXRlZDMnLFxuXHQnbG9nZ2VkSW5PbkJpcnRoZGF5Jyxcblx0J2xvZ2dlZEluT25OZXdZZWFyc0RheScsXG5cdCdub3RlQ2xpcHBlZDEnLFxuXHQnbm90ZUZhdm9yaXRlZDEnLFxuXHQnbXlOb3RlRmF2b3JpdGVkMScsXG5cdCdwcm9maWxlRmlsbGVkJyxcblx0J21hcmtlZEFzQ2F0Jyxcblx0J2ZvbGxvd2luZzEnLFxuXHQnZm9sbG93aW5nMTAnLFxuXHQnZm9sbG93aW5nNTAnLFxuXHQnZm9sbG93aW5nMTAwJyxcblx0J2ZvbGxvd2luZzMwMCcsXG5cdCdmb2xsb3dlcnMxJyxcblx0J2ZvbGxvd2VyczEwJyxcblx0J2ZvbGxvd2VyczUwJyxcblx0J2ZvbGxvd2VyczEwMCcsXG5cdCdmb2xsb3dlcnMzMDAnLFxuXHQnZm9sbG93ZXJzNTAwJyxcblx0J2ZvbGxvd2VyczEwMDAnLFxuXHQnY29sbGVjdEFjaGlldmVtZW50czMwJyxcblx0J3ZpZXdBY2hpZXZlbWVudHMzbWluJyxcblx0J2lMb3ZlTWlzc2tleScsXG5cdCdmb3VuZFRyZWFzdXJlJyxcblx0J2NsaWVudDMwbWluJyxcblx0J2NsaWVudDYwbWluJyxcblx0J25vdGVEZWxldGVkV2l0aGluMW1pbicsXG5cdCdwb3N0ZWRBdExhdGVOaWdodCcsXG5cdCdwb3N0ZWRBdDBtaW4wc2VjJyxcblx0J3NlbGZRdW90ZScsXG5cdCdodGwyMG5wbScsXG5cdCd2aWV3SW5zdGFuY2VDaGFydCcsXG5cdCdvdXRwdXRIZWxsb1dvcmxkT25TY3JhdGNocGFkJyxcblx0J29wZW4zd2luZG93cycsXG5cdCdkcml2ZUZvbGRlckNpcmN1bGFyUmVmZXJlbmNlJyxcblx0J3JlYWN0V2l0aG91dFJlYWQnLFxuXHQnY2xpY2tlZENsaWNrSGVyZScsXG5cdCdqdXN0UGxhaW5MdWNreScsXG5cdCdzZXROYW1lVG9TeXVpbG8nLFxuXHQnY29va2llQ2xpY2tlZCcsXG5cdCdicmFpbkRpdmVyJyxcblx0J3NtYXNoVGVzdE5vdGlmaWNhdGlvbkJ1dHRvbicsXG5cdCd0dXRvcmlhbENvbXBsZXRlZCcsXG5cdCdidWJibGVHYW1lRXhwbG9kaW5nSGVhZCcsXG5cdCdidWJibGVHYW1lRG91YmxlRXhwbG9kaW5nSGVhZCcsXG5dIGFzIGNvbnN0O1xuIl0sIm5hbWVzIjpbIkVudGl0eSIsIkNvbHVtbiIsIkluZGV4IiwiT25lVG9PbmUiLCJKb2luQ29sdW1uIiwiUHJpbWFyeUNvbHVtbiIsImZvbGxvd2luZ1Zpc2liaWxpdGllcyIsImZvbGxvd2Vyc1Zpc2liaWxpdGllcyIsImlkIiwiTWlVc2VyIiwiTWlQYWdlIiwiTWlVc2VyUHJvZmlsZSIsInVzZXJJZCIsInVzZXIiLCJsb2NhdGlvbiIsImJpcnRoZGF5IiwiZGVzY3JpcHRpb24iLCJmb2xsb3dlZE1lc3NhZ2UiLCJmaWVsZHMiLCJ2ZXJpZmllZExpbmtzIiwibGFuZyIsInVybCIsImVtYWlsIiwiZW1haWxWZXJpZnlDb2RlIiwiZW1haWxWZXJpZmllZCIsImVtYWlsTm90aWZpY2F0aW9uVHlwZXMiLCJwdWJsaWNSZWFjdGlvbnMiLCJmb2xsb3dpbmdWaXNpYmlsaXR5IiwiZm9sbG93ZXJzVmlzaWJpbGl0eSIsInR3b0ZhY3RvclRlbXBTZWNyZXQiLCJ0d29GYWN0b3JTZWNyZXQiLCJ0d29GYWN0b3JCYWNrdXBTZWNyZXQiLCJ0d29GYWN0b3JFbmFibGVkIiwic2VjdXJpdHlLZXlzQXZhaWxhYmxlIiwidXNlUGFzc3dvcmRMZXNzTG9naW4iLCJwYXNzd29yZCIsIm1vZGVyYXRpb25Ob3RlIiwiY2xpZW50RGF0YSIsInJvb20iLCJhdXRvQWNjZXB0Rm9sbG93ZWQiLCJub0NyYXdsZSIsInByZXZlbnRBaUxlYXJuaW5nIiwiYWx3YXlzTWFya05zZnciLCJhdXRvU2Vuc2l0aXZlIiwiY2FyZWZ1bEJvdCIsImluamVjdEZlYXR1cmVkTm90ZSIsInJlY2VpdmVBbm5vdW5jZW1lbnRFbWFpbCIsInBpbm5lZFBhZ2VJZCIsInBpbm5lZFBhZ2UiLCJlbmFibGVXb3JkTXV0ZSIsIm11dGVkV29yZHMiLCJoYXJkTXV0ZWRXb3JkcyIsIm11dGVkSW5zdGFuY2VzIiwibm90aWZpY2F0aW9uUmVjaWV2ZUNvbmZpZyIsImxvZ2dlZEluRGF0ZXMiLCJhY2hpZXZlbWVudHMiLCJ1c2VySG9zdCIsImRhdGEiLCJrIiwidiIsIk9iamVjdCIsImVudHJpZXMiLCJvbkRlbGV0ZSIsImxlbmd0aCIsIm51bGxhYmxlIiwiY29tbWVudCIsImRlZmF1bHQiLCJhcnJheSIsImVudW0iLCJzZWxlY3QiLCJBQ0hJRVZFTUVOVF9UWVBFUyJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBU0EsTUFBTSxFQUFFQyxNQUFNLEVBQUVDLEtBQUssRUFBRUMsUUFBUSxFQUFFQyxVQUFVLEVBQUVDLGFBQWEsUUFBUSxVQUFVO0FBQ3JGLFNBQW9DQyxxQkFBcUIsRUFBRUMscUJBQXFCLFFBQTJCLGNBQWE7QUFDeEgsU0FBU0MsRUFBRSxRQUFRLGVBQWU7QUFDbEMsU0FBU0MsTUFBTSxRQUFRLFlBQVk7QUFDbkMsU0FBU0MsTUFBTSxRQUFRLFlBQVk7QUFNbkMsT0FBTyxNQUFNQztJQUVMQyxPQUFxQjtJQU1yQkMsS0FBb0I7SUFNcEJDLFNBQXdCO0lBRS9CLHdGQUF3RjtJQUtqRkMsU0FBd0I7SUFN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QUU7UUFDWEQsU0FBUzs7Ozs7O1FBS1RDLFNBQVMsQ0FBQzs7Ozs7O1FBc0JWSCxRQUFRO1FBQUlJLE9BQU87UUFBTUQsU0FBUzs7Ozs7O1FBS2xDQSxTQUFTLEVBQUU7Ozs7Ozs7UUFVWEgsUUFBUTtRQUFLQyxVQUFVO1FBQ3ZCQyxTQUFTOzs7Ozs7Ozs7OztBQWNYLE9BQU8sTUFBTUssb0JBQW9CO0lBQ2hDO0lBQ0E7SUFDQTtJQUNBO0lBQ0E7SUFDQTtJQUNBO0lBQ0E7SUFDQTtJQUNBO0lBQ0E7SUFDQTtJQUNBO0lBQ0E7SUFDQTtJQUNBO0lBQ0E7SUFDQTtJQUNBO0lBQ0E7SUFDQTtJQUNBO0lBQ0E7SUFDQTtJQUNBO0lBQ0E7SUFDQTtJQUNBO0lBQ0E7SUFDQTtJQUNBO0lBQ0E7SUFDQTtJQUNBO0lBQ0E7SUFDQTtJQUNBO0lBQ0E7SUFDQTtJQUNBO0lBQ0E7SUFDQTtJQUNBO0lBQ0E7SUFDQTtJQUNBO0lBQ0E7SUFDQTtJQUNBO0lBQ0E7SUFDQTtJQUNBO0lBQ0E7SUFDQTtJQUNBO0lBQ0E7SUFDQTtJQUNBO0lBQ0E7SUFDQTtJQUNBO0lBQ0E7SUFDQTtJQUNBO0lBQ0E7SUFDQTtJQUNBO0lBQ0E7SUFDQTtJQUNBO0lBQ0E7SUFDQTtJQUNBO0lBQ0E7SUFDQTtJQUNBO0lBQ0E7SUFDQTtDQUNBLENBQVUifQ==