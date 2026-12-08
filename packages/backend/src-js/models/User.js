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
import { id } from "./util/id.js";
import { MiDriveFile } from "./DriveFile.js";
export class MiUser {
    id;
    updatedAt;
    lastFetchedAt;
    lastActiveDate;
    hideOnlineStatus;
    username;
    usernameLower;
    name;
    followersCount;
    followingCount;
    movedToUri;
    movedAt;
    alsoKnownAs;
    notesCount;
    avatarId;
    avatar;
    bannerId;
    banner;
    // avatarId が null になったとしてもこれが null でない可能性があるため、このフィールドを使うときは avatarId の non-null チェックをすること
    avatarUrl;
    // bannerId が null になったとしてもこれが null でない可能性があるため、このフィールドを使うときは bannerId の non-null チェックをすること
    bannerUrl;
    // avatarId が null になったとしてもこれが null でない可能性があるため、このフィールドを使うときは avatarId の non-null チェックをすること
    avatarBlurhash;
    // bannerId が null になったとしてもこれが null でない可能性があるため、このフィールドを使うときは bannerId の non-null チェックをすること
    bannerBlurhash;
    avatarDecorations;
    tags;
    score;
    isSuspended;
    isLocked;
    isBot;
    isCat;
    isExplorable;
    isHibernated;
    requireSigninToViewContents;
    // in sec, マイナスで相対時間
    makeNotesFollowersOnlyBefore;
    // in sec, マイナスで相対時間
    makeNotesHiddenBefore;
    // アカウントが削除されたかどうかのフラグだが、完全に削除される際は物理削除なので実質削除されるまでの「削除が進行しているかどうか」のフラグ
    isDeleted;
    emojis;
    // チャットを許可する相手
    // everyone: 誰からでも
    // followers: フォロワーのみ
    // following: フォローしているユーザーのみ
    // mutual: 相互フォローのみ
    // none: 誰からも受け付けない
    chatScope;
    host;
    inbox;
    sharedInbox;
    featured;
    uri;
    followersUri;
    token;
    constructor(data){
        if (data == null) return;
        for (const [k, v] of Object.entries(data)){
            this[k] = v;
        }
    }
}
_ts_decorate([
    PrimaryColumn(id()),
    _ts_metadata("design:type", String)
], MiUser.prototype, "id", void 0);
_ts_decorate([
    Index(),
    Column('timestamp with time zone', {
        nullable: true,
        comment: 'The updated date of the User.'
    }),
    _ts_metadata("design:type", Object)
], MiUser.prototype, "updatedAt", void 0);
_ts_decorate([
    Column('timestamp with time zone', {
        nullable: true
    }),
    _ts_metadata("design:type", Object)
], MiUser.prototype, "lastFetchedAt", void 0);
_ts_decorate([
    Index(),
    Column('timestamp with time zone', {
        nullable: true
    }),
    _ts_metadata("design:type", Object)
], MiUser.prototype, "lastActiveDate", void 0);
_ts_decorate([
    Column('boolean', {
        default: false
    }),
    _ts_metadata("design:type", Boolean)
], MiUser.prototype, "hideOnlineStatus", void 0);
_ts_decorate([
    Column('varchar', {
        length: 128,
        comment: 'The username of the User.'
    }),
    _ts_metadata("design:type", String)
], MiUser.prototype, "username", void 0);
_ts_decorate([
    Index(),
    Column('varchar', {
        length: 128,
        select: false,
        comment: 'The username (lowercased) of the User.'
    }),
    _ts_metadata("design:type", String)
], MiUser.prototype, "usernameLower", void 0);
_ts_decorate([
    Column('varchar', {
        length: 128,
        nullable: true,
        comment: 'The name of the User.'
    }),
    _ts_metadata("design:type", Object)
], MiUser.prototype, "name", void 0);
_ts_decorate([
    Column('integer', {
        default: 0,
        comment: 'The count of followers.'
    }),
    _ts_metadata("design:type", Number)
], MiUser.prototype, "followersCount", void 0);
_ts_decorate([
    Column('integer', {
        default: 0,
        comment: 'The count of following.'
    }),
    _ts_metadata("design:type", Number)
], MiUser.prototype, "followingCount", void 0);
_ts_decorate([
    Column('varchar', {
        length: 512,
        nullable: true,
        comment: 'The URI of the new account of the User'
    }),
    _ts_metadata("design:type", Object)
], MiUser.prototype, "movedToUri", void 0);
_ts_decorate([
    Column('timestamp with time zone', {
        nullable: true,
        comment: 'When the user moved to another account'
    }),
    _ts_metadata("design:type", Object)
], MiUser.prototype, "movedAt", void 0);
_ts_decorate([
    Column('simple-array', {
        nullable: true,
        comment: 'URIs the user is known as too'
    }),
    _ts_metadata("design:type", Object)
], MiUser.prototype, "alsoKnownAs", void 0);
_ts_decorate([
    Column('integer', {
        default: 0,
        comment: 'The count of notes.'
    }),
    _ts_metadata("design:type", Number)
], MiUser.prototype, "notesCount", void 0);
_ts_decorate([
    Column({
        ...id(),
        nullable: true,
        comment: 'The ID of avatar DriveFile.'
    }),
    _ts_metadata("design:type", Object)
], MiUser.prototype, "avatarId", void 0);
_ts_decorate([
    OneToOne(()=>MiDriveFile, {
        onDelete: 'SET NULL'
    }),
    JoinColumn(),
    _ts_metadata("design:type", Object)
], MiUser.prototype, "avatar", void 0);
_ts_decorate([
    Column({
        ...id(),
        nullable: true,
        comment: 'The ID of banner DriveFile.'
    }),
    _ts_metadata("design:type", Object)
], MiUser.prototype, "bannerId", void 0);
_ts_decorate([
    OneToOne(()=>MiDriveFile, {
        onDelete: 'SET NULL'
    }),
    JoinColumn(),
    _ts_metadata("design:type", Object)
], MiUser.prototype, "banner", void 0);
_ts_decorate([
    Column('varchar', {
        length: 1024,
        nullable: true
    }),
    _ts_metadata("design:type", Object)
], MiUser.prototype, "avatarUrl", void 0);
_ts_decorate([
    Column('varchar', {
        length: 512,
        nullable: true
    }),
    _ts_metadata("design:type", Object)
], MiUser.prototype, "bannerUrl", void 0);
_ts_decorate([
    Column('varchar', {
        length: 128,
        nullable: true
    }),
    _ts_metadata("design:type", Object)
], MiUser.prototype, "avatarBlurhash", void 0);
_ts_decorate([
    Column('varchar', {
        length: 128,
        nullable: true
    }),
    _ts_metadata("design:type", Object)
], MiUser.prototype, "bannerBlurhash", void 0);
_ts_decorate([
    Column('jsonb', {
        default: []
    }),
    _ts_metadata("design:type", Array)
], MiUser.prototype, "avatarDecorations", void 0);
_ts_decorate([
    Index(),
    Column('varchar', {
        length: 128,
        array: true,
        default: '{}'
    }),
    _ts_metadata("design:type", Array)
], MiUser.prototype, "tags", void 0);
_ts_decorate([
    Column('integer', {
        default: 0
    }),
    _ts_metadata("design:type", Number)
], MiUser.prototype, "score", void 0);
_ts_decorate([
    Column('boolean', {
        default: false,
        comment: 'Whether the User is suspended.'
    }),
    _ts_metadata("design:type", Boolean)
], MiUser.prototype, "isSuspended", void 0);
_ts_decorate([
    Column('boolean', {
        default: false,
        comment: 'Whether the User is locked.'
    }),
    _ts_metadata("design:type", Boolean)
], MiUser.prototype, "isLocked", void 0);
_ts_decorate([
    Column('boolean', {
        default: false,
        comment: 'Whether the User is a bot.'
    }),
    _ts_metadata("design:type", Boolean)
], MiUser.prototype, "isBot", void 0);
_ts_decorate([
    Column('boolean', {
        default: false,
        comment: 'Whether the User is a cat.'
    }),
    _ts_metadata("design:type", Boolean)
], MiUser.prototype, "isCat", void 0);
_ts_decorate([
    Index(),
    Column('boolean', {
        default: true,
        comment: 'Whether the User is explorable.'
    }),
    _ts_metadata("design:type", Boolean)
], MiUser.prototype, "isExplorable", void 0);
_ts_decorate([
    Column('boolean', {
        default: false
    }),
    _ts_metadata("design:type", Boolean)
], MiUser.prototype, "isHibernated", void 0);
_ts_decorate([
    Column('boolean', {
        default: false
    }),
    _ts_metadata("design:type", Boolean)
], MiUser.prototype, "requireSigninToViewContents", void 0);
_ts_decorate([
    Column('integer', {
        nullable: true
    }),
    _ts_metadata("design:type", Object)
], MiUser.prototype, "makeNotesFollowersOnlyBefore", void 0);
_ts_decorate([
    Column('integer', {
        nullable: true
    }),
    _ts_metadata("design:type", Object)
], MiUser.prototype, "makeNotesHiddenBefore", void 0);
_ts_decorate([
    Column('boolean', {
        default: false,
        comment: 'Whether the User is deleted.'
    }),
    _ts_metadata("design:type", Boolean)
], MiUser.prototype, "isDeleted", void 0);
_ts_decorate([
    Column('varchar', {
        length: 128,
        array: true,
        default: '{}'
    }),
    _ts_metadata("design:type", Array)
], MiUser.prototype, "emojis", void 0);
_ts_decorate([
    Column('varchar', {
        length: 128,
        default: 'mutual'
    }),
    _ts_metadata("design:type", String)
], MiUser.prototype, "chatScope", void 0);
_ts_decorate([
    Index(),
    Column('varchar', {
        length: 128,
        nullable: true,
        comment: 'The host of the User. It will be null if the origin of the user is local.'
    }),
    _ts_metadata("design:type", Object)
], MiUser.prototype, "host", void 0);
_ts_decorate([
    Column('varchar', {
        length: 512,
        nullable: true,
        comment: 'The inbox URL of the User. It will be null if the origin of the user is local.'
    }),
    _ts_metadata("design:type", Object)
], MiUser.prototype, "inbox", void 0);
_ts_decorate([
    Column('varchar', {
        length: 512,
        nullable: true,
        comment: 'The sharedInbox URL of the User. It will be null if the origin of the user is local.'
    }),
    _ts_metadata("design:type", Object)
], MiUser.prototype, "sharedInbox", void 0);
_ts_decorate([
    Column('varchar', {
        length: 512,
        nullable: true,
        comment: 'The featured URL of the User. It will be null if the origin of the user is local.'
    }),
    _ts_metadata("design:type", Object)
], MiUser.prototype, "featured", void 0);
_ts_decorate([
    Index(),
    Column('varchar', {
        length: 512,
        nullable: true,
        comment: 'The URI of the User. It will be null if the origin of the user is local.'
    }),
    _ts_metadata("design:type", Object)
], MiUser.prototype, "uri", void 0);
_ts_decorate([
    Column('varchar', {
        length: 512,
        nullable: true,
        comment: 'The URI of the user Follower Collection. It will be null if the origin of the user is local.'
    }),
    _ts_metadata("design:type", Object)
], MiUser.prototype, "followersUri", void 0);
_ts_decorate([
    Index({
        unique: true
    }),
    Column('char', {
        length: 16,
        nullable: true,
        unique: true,
        comment: 'The native access token of the User. It will be null if the origin of the user is local.'
    }),
    _ts_metadata("design:type", Object)
], MiUser.prototype, "token", void 0);
MiUser = _ts_decorate([
    Entity('user'),
    Index([
        'usernameLower',
        'host'
    ], {
        unique: true
    }),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof Partial === "undefined" ? Object : Partial
    ])
], MiUser);
export const localUsernameSchema = {
    type: 'string',
    pattern: /^\w{1,20}$/.toString().slice(1, -1)
};
export const passwordSchema = {
    type: 'string',
    minLength: 1
};
export const nameSchema = {
    type: 'string',
    minLength: 1,
    maxLength: 50
};
export const descriptionSchema = {
    type: 'string',
    minLength: 1,
    maxLength: 1500
};
export const followedMessageSchema = {
    type: 'string',
    minLength: 1,
    maxLength: 256
};
export const locationSchema = {
    type: 'string',
    minLength: 1,
    maxLength: 50
};
export const birthdaySchema = {
    type: 'string',
    pattern: /^([0-9]{4})-([0-9]{2})-([0-9]{2})$/.toString().slice(1, -1)
};

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9tb2RlbHMvVXNlci50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgRW50aXR5LCBDb2x1bW4sIEluZGV4LCBPbmVUb09uZSwgSm9pbkNvbHVtbiwgUHJpbWFyeUNvbHVtbiB9IGZyb20gJ3R5cGVvcm0nO1xuaW1wb3J0IHsgaWQgfSBmcm9tICcuL3V0aWwvaWQuanMnO1xuaW1wb3J0IHsgTWlEcml2ZUZpbGUgfSBmcm9tICcuL0RyaXZlRmlsZS5qcyc7XG5cbkBFbnRpdHkoJ3VzZXInKVxuQEluZGV4KFsndXNlcm5hbWVMb3dlcicsICdob3N0J10sIHsgdW5pcXVlOiB0cnVlIH0pXG5leHBvcnQgY2xhc3MgTWlVc2VyIHtcblx0QFByaW1hcnlDb2x1bW4oaWQoKSlcblx0cHVibGljIGlkOiBzdHJpbmc7XG5cblx0QEluZGV4KClcblx0QENvbHVtbigndGltZXN0YW1wIHdpdGggdGltZSB6b25lJywge1xuXHRcdG51bGxhYmxlOiB0cnVlLFxuXHRcdGNvbW1lbnQ6ICdUaGUgdXBkYXRlZCBkYXRlIG9mIHRoZSBVc2VyLicsXG5cdH0pXG5cdHB1YmxpYyB1cGRhdGVkQXQ6IERhdGUgfCBudWxsO1xuXG5cdEBDb2x1bW4oJ3RpbWVzdGFtcCB3aXRoIHRpbWUgem9uZScsIHtcblx0XHRudWxsYWJsZTogdHJ1ZSxcblx0fSlcblx0cHVibGljIGxhc3RGZXRjaGVkQXQ6IERhdGUgfCBudWxsO1xuXG5cdEBJbmRleCgpXG5cdEBDb2x1bW4oJ3RpbWVzdGFtcCB3aXRoIHRpbWUgem9uZScsIHtcblx0XHRudWxsYWJsZTogdHJ1ZSxcblx0fSlcblx0cHVibGljIGxhc3RBY3RpdmVEYXRlOiBEYXRlIHwgbnVsbDtcblxuXHRAQ29sdW1uKCdib29sZWFuJywge1xuXHRcdGRlZmF1bHQ6IGZhbHNlLFxuXHR9KVxuXHRwdWJsaWMgaGlkZU9ubGluZVN0YXR1czogYm9vbGVhbjtcblxuXHRAQ29sdW1uKCd2YXJjaGFyJywge1xuXHRcdGxlbmd0aDogMTI4LFxuXHRcdGNvbW1lbnQ6ICdUaGUgdXNlcm5hbWUgb2YgdGhlIFVzZXIuJyxcblx0fSlcblx0cHVibGljIHVzZXJuYW1lOiBzdHJpbmc7XG5cblx0QEluZGV4KClcblx0QENvbHVtbigndmFyY2hhcicsIHtcblx0XHRsZW5ndGg6IDEyOCwgc2VsZWN0OiBmYWxzZSxcblx0XHRjb21tZW50OiAnVGhlIHVzZXJuYW1lIChsb3dlcmNhc2VkKSBvZiB0aGUgVXNlci4nLFxuXHR9KVxuXHRwdWJsaWMgdXNlcm5hbWVMb3dlcjogc3RyaW5nO1xuXG5cdEBDb2x1bW4oJ3ZhcmNoYXInLCB7XG5cdFx0bGVuZ3RoOiAxMjgsIG51bGxhYmxlOiB0cnVlLFxuXHRcdGNvbW1lbnQ6ICdUaGUgbmFtZSBvZiB0aGUgVXNlci4nLFxuXHR9KVxuXHRwdWJsaWMgbmFtZTogc3RyaW5nIHwgbnVsbDtcblxuXHRAQ29sdW1uKCdpbnRlZ2VyJywge1xuXHRcdGRlZmF1bHQ6IDAsXG5cdFx0Y29tbWVudDogJ1RoZSBjb3VudCBvZiBmb2xsb3dlcnMuJyxcblx0fSlcblx0cHVibGljIGZvbGxvd2Vyc0NvdW50OiBudW1iZXI7XG5cblx0QENvbHVtbignaW50ZWdlcicsIHtcblx0XHRkZWZhdWx0OiAwLFxuXHRcdGNvbW1lbnQ6ICdUaGUgY291bnQgb2YgZm9sbG93aW5nLicsXG5cdH0pXG5cdHB1YmxpYyBmb2xsb3dpbmdDb3VudDogbnVtYmVyO1xuXG5cdEBDb2x1bW4oJ3ZhcmNoYXInLCB7XG5cdFx0bGVuZ3RoOiA1MTIsXG5cdFx0bnVsbGFibGU6IHRydWUsXG5cdFx0Y29tbWVudDogJ1RoZSBVUkkgb2YgdGhlIG5ldyBhY2NvdW50IG9mIHRoZSBVc2VyJyxcblx0fSlcblx0cHVibGljIG1vdmVkVG9Vcmk6IHN0cmluZyB8IG51bGw7XG5cblx0QENvbHVtbigndGltZXN0YW1wIHdpdGggdGltZSB6b25lJywge1xuXHRcdG51bGxhYmxlOiB0cnVlLFxuXHRcdGNvbW1lbnQ6ICdXaGVuIHRoZSB1c2VyIG1vdmVkIHRvIGFub3RoZXIgYWNjb3VudCcsXG5cdH0pXG5cdHB1YmxpYyBtb3ZlZEF0OiBEYXRlIHwgbnVsbDtcblxuXHRAQ29sdW1uKCdzaW1wbGUtYXJyYXknLCB7XG5cdFx0bnVsbGFibGU6IHRydWUsXG5cdFx0Y29tbWVudDogJ1VSSXMgdGhlIHVzZXIgaXMga25vd24gYXMgdG9vJyxcblx0fSlcblx0cHVibGljIGFsc29Lbm93bkFzOiBzdHJpbmdbXSB8IG51bGw7XG5cblx0QENvbHVtbignaW50ZWdlcicsIHtcblx0XHRkZWZhdWx0OiAwLFxuXHRcdGNvbW1lbnQ6ICdUaGUgY291bnQgb2Ygbm90ZXMuJyxcblx0fSlcblx0cHVibGljIG5vdGVzQ291bnQ6IG51bWJlcjtcblxuXHRAQ29sdW1uKHtcblx0XHQuLi5pZCgpLFxuXHRcdG51bGxhYmxlOiB0cnVlLFxuXHRcdGNvbW1lbnQ6ICdUaGUgSUQgb2YgYXZhdGFyIERyaXZlRmlsZS4nLFxuXHR9KVxuXHRwdWJsaWMgYXZhdGFySWQ6IE1pRHJpdmVGaWxlWydpZCddIHwgbnVsbDtcblxuXHRAT25lVG9PbmUoKCkgPT4gTWlEcml2ZUZpbGUsIHtcblx0XHRvbkRlbGV0ZTogJ1NFVCBOVUxMJyxcblx0fSlcblx0QEpvaW5Db2x1bW4oKVxuXHRwdWJsaWMgYXZhdGFyOiBNaURyaXZlRmlsZSB8IG51bGw7XG5cblx0QENvbHVtbih7XG5cdFx0Li4uaWQoKSxcblx0XHRudWxsYWJsZTogdHJ1ZSxcblx0XHRjb21tZW50OiAnVGhlIElEIG9mIGJhbm5lciBEcml2ZUZpbGUuJyxcblx0fSlcblx0cHVibGljIGJhbm5lcklkOiBNaURyaXZlRmlsZVsnaWQnXSB8IG51bGw7XG5cblx0QE9uZVRvT25lKCgpID0+IE1pRHJpdmVGaWxlLCB7XG5cdFx0b25EZWxldGU6ICdTRVQgTlVMTCcsXG5cdH0pXG5cdEBKb2luQ29sdW1uKClcblx0cHVibGljIGJhbm5lcjogTWlEcml2ZUZpbGUgfCBudWxsO1xuXG5cdC8vIGF2YXRhcklkIOOBjCBudWxsIOOBq+OBquOBo+OBn+OBqOOBl+OBpuOCguOBk+OCjOOBjCBudWxsIOOBp+OBquOBhOWPr+iDveaAp+OBjOOBguOCi+OBn+OCgeOAgeOBk+OBruODleOCo+ODvOODq+ODieOCkuS9v+OBhuOBqOOBjeOBryBhdmF0YXJJZCDjga4gbm9uLW51bGwg44OB44Kn44OD44Kv44KS44GZ44KL44GT44GoXG5cdEBDb2x1bW4oJ3ZhcmNoYXInLCB7XG5cdFx0bGVuZ3RoOiAxMDI0LCBudWxsYWJsZTogdHJ1ZSxcblx0fSlcblx0cHVibGljIGF2YXRhclVybDogc3RyaW5nIHwgbnVsbDtcblxuXHQvLyBiYW5uZXJJZCDjgYwgbnVsbCDjgavjgarjgaPjgZ/jgajjgZfjgabjgoLjgZPjgozjgYwgbnVsbCDjgafjgarjgYTlj6/og73mgKfjgYzjgYLjgovjgZ/jgoHjgIHjgZPjga7jg5XjgqPjg7zjg6vjg4njgpLkvb/jgYbjgajjgY3jga8gYmFubmVySWQg44GuIG5vbi1udWxsIOODgeOCp+ODg+OCr+OCkuOBmeOCi+OBk+OBqFxuXHRAQ29sdW1uKCd2YXJjaGFyJywge1xuXHRcdGxlbmd0aDogNTEyLCBudWxsYWJsZTogdHJ1ZSxcblx0fSlcblx0cHVibGljIGJhbm5lclVybDogc3RyaW5nIHwgbnVsbDtcblxuXHQvLyBhdmF0YXJJZCDjgYwgbnVsbCDjgavjgarjgaPjgZ/jgajjgZfjgabjgoLjgZPjgozjgYwgbnVsbCDjgafjgarjgYTlj6/og73mgKfjgYzjgYLjgovjgZ/jgoHjgIHjgZPjga7jg5XjgqPjg7zjg6vjg4njgpLkvb/jgYbjgajjgY3jga8gYXZhdGFySWQg44GuIG5vbi1udWxsIOODgeOCp+ODg+OCr+OCkuOBmeOCi+OBk+OBqFxuXHRAQ29sdW1uKCd2YXJjaGFyJywge1xuXHRcdGxlbmd0aDogMTI4LCBudWxsYWJsZTogdHJ1ZSxcblx0fSlcblx0cHVibGljIGF2YXRhckJsdXJoYXNoOiBzdHJpbmcgfCBudWxsO1xuXG5cdC8vIGJhbm5lcklkIOOBjCBudWxsIOOBq+OBquOBo+OBn+OBqOOBl+OBpuOCguOBk+OCjOOBjCBudWxsIOOBp+OBquOBhOWPr+iDveaAp+OBjOOBguOCi+OBn+OCgeOAgeOBk+OBruODleOCo+ODvOODq+ODieOCkuS9v+OBhuOBqOOBjeOBryBiYW5uZXJJZCDjga4gbm9uLW51bGwg44OB44Kn44OD44Kv44KS44GZ44KL44GT44GoXG5cdEBDb2x1bW4oJ3ZhcmNoYXInLCB7XG5cdFx0bGVuZ3RoOiAxMjgsIG51bGxhYmxlOiB0cnVlLFxuXHR9KVxuXHRwdWJsaWMgYmFubmVyQmx1cmhhc2g6IHN0cmluZyB8IG51bGw7XG5cblx0QENvbHVtbignanNvbmInLCB7XG5cdFx0ZGVmYXVsdDogW10sXG5cdH0pXG5cdHB1YmxpYyBhdmF0YXJEZWNvcmF0aW9uczoge1xuXHRcdGlkOiBzdHJpbmc7XG5cdFx0YW5nbGU/OiBudW1iZXI7XG5cdFx0ZmxpcEg/OiBib29sZWFuO1xuXHRcdG9mZnNldFg/OiBudW1iZXI7XG5cdFx0b2Zmc2V0WT86IG51bWJlcjtcblx0fVtdO1xuXG5cdEBJbmRleCgpXG5cdEBDb2x1bW4oJ3ZhcmNoYXInLCB7XG5cdFx0bGVuZ3RoOiAxMjgsIGFycmF5OiB0cnVlLCBkZWZhdWx0OiAne30nLFxuXHR9KVxuXHRwdWJsaWMgdGFnczogc3RyaW5nW107XG5cblx0QENvbHVtbignaW50ZWdlcicsIHtcblx0XHRkZWZhdWx0OiAwLFxuXHR9KVxuXHRwdWJsaWMgc2NvcmU6IG51bWJlcjtcblxuXHRAQ29sdW1uKCdib29sZWFuJywge1xuXHRcdGRlZmF1bHQ6IGZhbHNlLFxuXHRcdGNvbW1lbnQ6ICdXaGV0aGVyIHRoZSBVc2VyIGlzIHN1c3BlbmRlZC4nLFxuXHR9KVxuXHRwdWJsaWMgaXNTdXNwZW5kZWQ6IGJvb2xlYW47XG5cblx0QENvbHVtbignYm9vbGVhbicsIHtcblx0XHRkZWZhdWx0OiBmYWxzZSxcblx0XHRjb21tZW50OiAnV2hldGhlciB0aGUgVXNlciBpcyBsb2NrZWQuJyxcblx0fSlcblx0cHVibGljIGlzTG9ja2VkOiBib29sZWFuO1xuXG5cdEBDb2x1bW4oJ2Jvb2xlYW4nLCB7XG5cdFx0ZGVmYXVsdDogZmFsc2UsXG5cdFx0Y29tbWVudDogJ1doZXRoZXIgdGhlIFVzZXIgaXMgYSBib3QuJyxcblx0fSlcblx0cHVibGljIGlzQm90OiBib29sZWFuO1xuXG5cdEBDb2x1bW4oJ2Jvb2xlYW4nLCB7XG5cdFx0ZGVmYXVsdDogZmFsc2UsXG5cdFx0Y29tbWVudDogJ1doZXRoZXIgdGhlIFVzZXIgaXMgYSBjYXQuJyxcblx0fSlcblx0cHVibGljIGlzQ2F0OiBib29sZWFuO1xuXG5cdEBJbmRleCgpXG5cdEBDb2x1bW4oJ2Jvb2xlYW4nLCB7XG5cdFx0ZGVmYXVsdDogdHJ1ZSxcblx0XHRjb21tZW50OiAnV2hldGhlciB0aGUgVXNlciBpcyBleHBsb3JhYmxlLicsXG5cdH0pXG5cdHB1YmxpYyBpc0V4cGxvcmFibGU6IGJvb2xlYW47XG5cblx0QENvbHVtbignYm9vbGVhbicsIHtcblx0XHRkZWZhdWx0OiBmYWxzZSxcblx0fSlcblx0cHVibGljIGlzSGliZXJuYXRlZDogYm9vbGVhbjtcblxuXHRAQ29sdW1uKCdib29sZWFuJywge1xuXHRcdGRlZmF1bHQ6IGZhbHNlLFxuXHR9KVxuXHRwdWJsaWMgcmVxdWlyZVNpZ25pblRvVmlld0NvbnRlbnRzOiBib29sZWFuO1xuXG5cdC8vIGluIHNlYywg44Oe44Kk44OK44K544Gn55u45a++5pmC6ZaTXG5cdEBDb2x1bW4oJ2ludGVnZXInLCB7XG5cdFx0bnVsbGFibGU6IHRydWUsXG5cdH0pXG5cdHB1YmxpYyBtYWtlTm90ZXNGb2xsb3dlcnNPbmx5QmVmb3JlOiBudW1iZXIgfCBudWxsO1xuXG5cdC8vIGluIHNlYywg44Oe44Kk44OK44K544Gn55u45a++5pmC6ZaTXG5cdEBDb2x1bW4oJ2ludGVnZXInLCB7XG5cdFx0bnVsbGFibGU6IHRydWUsXG5cdH0pXG5cdHB1YmxpYyBtYWtlTm90ZXNIaWRkZW5CZWZvcmU6IG51bWJlciB8IG51bGw7XG5cblx0Ly8g44Ki44Kr44Km44Oz44OI44GM5YmK6Zmk44GV44KM44Gf44GL44Gp44GG44GL44Gu44OV44Op44Kw44Gg44GM44CB5a6M5YWo44Gr5YmK6Zmk44GV44KM44KL6Zqb44Gv54mp55CG5YmK6Zmk44Gq44Gu44Gn5a6f6LOq5YmK6Zmk44GV44KM44KL44G+44Gn44Gu44CM5YmK6Zmk44GM6YCy6KGM44GX44Gm44GE44KL44GL44Gp44GG44GL44CN44Gu44OV44Op44KwXG5cdEBDb2x1bW4oJ2Jvb2xlYW4nLCB7XG5cdFx0ZGVmYXVsdDogZmFsc2UsXG5cdFx0Y29tbWVudDogJ1doZXRoZXIgdGhlIFVzZXIgaXMgZGVsZXRlZC4nLFxuXHR9KVxuXHRwdWJsaWMgaXNEZWxldGVkOiBib29sZWFuO1xuXG5cdEBDb2x1bW4oJ3ZhcmNoYXInLCB7XG5cdFx0bGVuZ3RoOiAxMjgsIGFycmF5OiB0cnVlLCBkZWZhdWx0OiAne30nLFxuXHR9KVxuXHRwdWJsaWMgZW1vamlzOiBzdHJpbmdbXTtcblxuXHQvLyDjg4Hjg6Pjg4Pjg4jjgpLoqLHlj6/jgZnjgovnm7jmiYtcblx0Ly8gZXZlcnlvbmU6IOiqsOOBi+OCieOBp+OCglxuXHQvLyBmb2xsb3dlcnM6IOODleOCqeODreODr+ODvOOBruOBv1xuXHQvLyBmb2xsb3dpbmc6IOODleOCqeODreODvOOBl+OBpuOBhOOCi+ODpuODvOOCtuODvOOBruOBv1xuXHQvLyBtdXR1YWw6IOebuOS6kuODleOCqeODreODvOOBruOBv1xuXHQvLyBub25lOiDoqrDjgYvjgonjgoLlj5fjgZHku5jjgZHjgarjgYRcblx0QENvbHVtbigndmFyY2hhcicsIHtcblx0XHRsZW5ndGg6IDEyOCwgZGVmYXVsdDogJ211dHVhbCcsXG5cdH0pXG5cdHB1YmxpYyBjaGF0U2NvcGU6ICdldmVyeW9uZScgfCAnZm9sbG93ZXJzJyB8ICdmb2xsb3dpbmcnIHwgJ211dHVhbCcgfCAnbm9uZSc7XG5cblx0QEluZGV4KClcblx0QENvbHVtbigndmFyY2hhcicsIHtcblx0XHRsZW5ndGg6IDEyOCwgbnVsbGFibGU6IHRydWUsXG5cdFx0Y29tbWVudDogJ1RoZSBob3N0IG9mIHRoZSBVc2VyLiBJdCB3aWxsIGJlIG51bGwgaWYgdGhlIG9yaWdpbiBvZiB0aGUgdXNlciBpcyBsb2NhbC4nLFxuXHR9KVxuXHRwdWJsaWMgaG9zdDogc3RyaW5nIHwgbnVsbDtcblxuXHRAQ29sdW1uKCd2YXJjaGFyJywge1xuXHRcdGxlbmd0aDogNTEyLCBudWxsYWJsZTogdHJ1ZSxcblx0XHRjb21tZW50OiAnVGhlIGluYm94IFVSTCBvZiB0aGUgVXNlci4gSXQgd2lsbCBiZSBudWxsIGlmIHRoZSBvcmlnaW4gb2YgdGhlIHVzZXIgaXMgbG9jYWwuJyxcblx0fSlcblx0cHVibGljIGluYm94OiBzdHJpbmcgfCBudWxsO1xuXG5cdEBDb2x1bW4oJ3ZhcmNoYXInLCB7XG5cdFx0bGVuZ3RoOiA1MTIsIG51bGxhYmxlOiB0cnVlLFxuXHRcdGNvbW1lbnQ6ICdUaGUgc2hhcmVkSW5ib3ggVVJMIG9mIHRoZSBVc2VyLiBJdCB3aWxsIGJlIG51bGwgaWYgdGhlIG9yaWdpbiBvZiB0aGUgdXNlciBpcyBsb2NhbC4nLFxuXHR9KVxuXHRwdWJsaWMgc2hhcmVkSW5ib3g6IHN0cmluZyB8IG51bGw7XG5cblx0QENvbHVtbigndmFyY2hhcicsIHtcblx0XHRsZW5ndGg6IDUxMiwgbnVsbGFibGU6IHRydWUsXG5cdFx0Y29tbWVudDogJ1RoZSBmZWF0dXJlZCBVUkwgb2YgdGhlIFVzZXIuIEl0IHdpbGwgYmUgbnVsbCBpZiB0aGUgb3JpZ2luIG9mIHRoZSB1c2VyIGlzIGxvY2FsLicsXG5cdH0pXG5cdHB1YmxpYyBmZWF0dXJlZDogc3RyaW5nIHwgbnVsbDtcblxuXHRASW5kZXgoKVxuXHRAQ29sdW1uKCd2YXJjaGFyJywge1xuXHRcdGxlbmd0aDogNTEyLCBudWxsYWJsZTogdHJ1ZSxcblx0XHRjb21tZW50OiAnVGhlIFVSSSBvZiB0aGUgVXNlci4gSXQgd2lsbCBiZSBudWxsIGlmIHRoZSBvcmlnaW4gb2YgdGhlIHVzZXIgaXMgbG9jYWwuJyxcblx0fSlcblx0cHVibGljIHVyaTogc3RyaW5nIHwgbnVsbDtcblxuXHRAQ29sdW1uKCd2YXJjaGFyJywge1xuXHRcdGxlbmd0aDogNTEyLCBudWxsYWJsZTogdHJ1ZSxcblx0XHRjb21tZW50OiAnVGhlIFVSSSBvZiB0aGUgdXNlciBGb2xsb3dlciBDb2xsZWN0aW9uLiBJdCB3aWxsIGJlIG51bGwgaWYgdGhlIG9yaWdpbiBvZiB0aGUgdXNlciBpcyBsb2NhbC4nLFxuXHR9KVxuXHRwdWJsaWMgZm9sbG93ZXJzVXJpOiBzdHJpbmcgfCBudWxsO1xuXG5cdEBJbmRleCh7IHVuaXF1ZTogdHJ1ZSB9KVxuXHRAQ29sdW1uKCdjaGFyJywge1xuXHRcdGxlbmd0aDogMTYsIG51bGxhYmxlOiB0cnVlLCB1bmlxdWU6IHRydWUsXG5cdFx0Y29tbWVudDogJ1RoZSBuYXRpdmUgYWNjZXNzIHRva2VuIG9mIHRoZSBVc2VyLiBJdCB3aWxsIGJlIG51bGwgaWYgdGhlIG9yaWdpbiBvZiB0aGUgdXNlciBpcyBsb2NhbC4nLFxuXHR9KVxuXHRwdWJsaWMgdG9rZW46IHN0cmluZyB8IG51bGw7XG5cblx0Y29uc3RydWN0b3IoZGF0YTogUGFydGlhbDxNaVVzZXI+KSB7XG5cdFx0aWYgKGRhdGEgPT0gbnVsbCkgcmV0dXJuO1xuXG5cdFx0Zm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMoZGF0YSkpIHtcblx0XHRcdCh0aGlzIGFzIGFueSlba10gPSB2O1xuXHRcdH1cblx0fVxufVxuXG5leHBvcnQgdHlwZSBNaUxvY2FsVXNlciA9IE1pVXNlciAmIHtcblx0aG9zdDogbnVsbDtcblx0dXJpOiBudWxsO1xufTtcblxuZXhwb3J0IHR5cGUgTWlQYXJ0aWFsTG9jYWxVc2VyID0gUGFydGlhbDxNaVVzZXI+ICYge1xuXHRpZDogTWlVc2VyWydpZCddO1xuXHRob3N0OiBudWxsO1xuXHR1cmk6IG51bGw7XG59O1xuXG5leHBvcnQgdHlwZSBNaVJlbW90ZVVzZXIgPSBNaVVzZXIgJiB7XG5cdGhvc3Q6IHN0cmluZztcblx0dXJpOiBzdHJpbmc7XG59O1xuXG5leHBvcnQgdHlwZSBNaVBhcnRpYWxSZW1vdGVVc2VyID0gUGFydGlhbDxNaVVzZXI+ICYge1xuXHRpZDogTWlVc2VyWydpZCddO1xuXHRob3N0OiBzdHJpbmc7XG5cdHVyaTogc3RyaW5nO1xufTtcblxuZXhwb3J0IGNvbnN0IGxvY2FsVXNlcm5hbWVTY2hlbWEgPSB7IHR5cGU6ICdzdHJpbmcnLCBwYXR0ZXJuOiAvXlxcd3sxLDIwfSQvLnRvU3RyaW5nKCkuc2xpY2UoMSwgLTEpIH0gYXMgY29uc3Q7XG5leHBvcnQgY29uc3QgcGFzc3dvcmRTY2hlbWEgPSB7IHR5cGU6ICdzdHJpbmcnLCBtaW5MZW5ndGg6IDEgfSBhcyBjb25zdDtcbmV4cG9ydCBjb25zdCBuYW1lU2NoZW1hID0geyB0eXBlOiAnc3RyaW5nJywgbWluTGVuZ3RoOiAxLCBtYXhMZW5ndGg6IDUwIH0gYXMgY29uc3Q7XG5leHBvcnQgY29uc3QgZGVzY3JpcHRpb25TY2hlbWEgPSB7IHR5cGU6ICdzdHJpbmcnLCBtaW5MZW5ndGg6IDEsIG1heExlbmd0aDogMTUwMCB9IGFzIGNvbnN0O1xuZXhwb3J0IGNvbnN0IGZvbGxvd2VkTWVzc2FnZVNjaGVtYSA9IHsgdHlwZTogJ3N0cmluZycsIG1pbkxlbmd0aDogMSwgbWF4TGVuZ3RoOiAyNTYgfSBhcyBjb25zdDtcbmV4cG9ydCBjb25zdCBsb2NhdGlvblNjaGVtYSA9IHsgdHlwZTogJ3N0cmluZycsIG1pbkxlbmd0aDogMSwgbWF4TGVuZ3RoOiA1MCB9IGFzIGNvbnN0O1xuZXhwb3J0IGNvbnN0IGJpcnRoZGF5U2NoZW1hID0geyB0eXBlOiAnc3RyaW5nJywgcGF0dGVybjogL14oWzAtOV17NH0pLShbMC05XXsyfSktKFswLTldezJ9KSQvLnRvU3RyaW5nKCkuc2xpY2UoMSwgLTEpIH0gYXMgY29uc3Q7XG4iXSwibmFtZXMiOlsiRW50aXR5IiwiQ29sdW1uIiwiSW5kZXgiLCJPbmVUb09uZSIsIkpvaW5Db2x1bW4iLCJQcmltYXJ5Q29sdW1uIiwiaWQiLCJNaURyaXZlRmlsZSIsIk1pVXNlciIsInVwZGF0ZWRBdCIsImxhc3RGZXRjaGVkQXQiLCJsYXN0QWN0aXZlRGF0ZSIsImhpZGVPbmxpbmVTdGF0dXMiLCJ1c2VybmFtZSIsInVzZXJuYW1lTG93ZXIiLCJuYW1lIiwiZm9sbG93ZXJzQ291bnQiLCJmb2xsb3dpbmdDb3VudCIsIm1vdmVkVG9VcmkiLCJtb3ZlZEF0IiwiYWxzb0tub3duQXMiLCJub3Rlc0NvdW50IiwiYXZhdGFySWQiLCJhdmF0YXIiLCJiYW5uZXJJZCIsImJhbm5lciIsImF2YXRhclVybCIsImJhbm5lclVybCIsImF2YXRhckJsdXJoYXNoIiwiYmFubmVyQmx1cmhhc2giLCJhdmF0YXJEZWNvcmF0aW9ucyIsInRhZ3MiLCJzY29yZSIsImlzU3VzcGVuZGVkIiwiaXNMb2NrZWQiLCJpc0JvdCIsImlzQ2F0IiwiaXNFeHBsb3JhYmxlIiwiaXNIaWJlcm5hdGVkIiwicmVxdWlyZVNpZ25pblRvVmlld0NvbnRlbnRzIiwibWFrZU5vdGVzRm9sbG93ZXJzT25seUJlZm9yZSIsIm1ha2VOb3Rlc0hpZGRlbkJlZm9yZSIsImlzRGVsZXRlZCIsImVtb2ppcyIsImNoYXRTY29wZSIsImhvc3QiLCJpbmJveCIsInNoYXJlZEluYm94IiwiZmVhdHVyZWQiLCJ1cmkiLCJmb2xsb3dlcnNVcmkiLCJ0b2tlbiIsImRhdGEiLCJrIiwidiIsIk9iamVjdCIsImVudHJpZXMiLCJudWxsYWJsZSIsImNvbW1lbnQiLCJkZWZhdWx0IiwibGVuZ3RoIiwic2VsZWN0Iiwib25EZWxldGUiLCJhcnJheSIsInVuaXF1ZSIsImxvY2FsVXNlcm5hbWVTY2hlbWEiLCJ0eXBlIiwicGF0dGVybiIsInRvU3RyaW5nIiwic2xpY2UiLCJwYXNzd29yZFNjaGVtYSIsIm1pbkxlbmd0aCIsIm5hbWVTY2hlbWEiLCJtYXhMZW5ndGgiLCJkZXNjcmlwdGlvblNjaGVtYSIsImZvbGxvd2VkTWVzc2FnZVNjaGVtYSIsImxvY2F0aW9uU2NoZW1hIiwiYmlydGhkYXlTY2hlbWEiXSwibWFwcGluZ3MiOiI7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLE1BQU0sRUFBRUMsTUFBTSxFQUFFQyxLQUFLLEVBQUVDLFFBQVEsRUFBRUMsVUFBVSxFQUFFQyxhQUFhLFFBQVEsVUFBVTtBQUNyRixTQUFTQyxFQUFFLFFBQVEsZUFBZTtBQUNsQyxTQUFTQyxXQUFXLFFBQVEsaUJBQWlCO0FBSTdDLE9BQU8sTUFBTUM7SUFFTEYsR0FBVztJQU9YRyxVQUF1QjtJQUt2QkMsY0FBMkI7SUFNM0JDLGVBQTRCO0lBSzVCQyxpQkFBMEI7SUFNMUJDLFNBQWlCO0lBT2pCQyxjQUFzQjtJQU10QkMsS0FBb0I7SUFNcEJDLGVBQXVCO0lBTXZCQyxlQUF1QjtJQU92QkMsV0FBMEI7SUFNMUJDLFFBQXFCO0lBTXJCQyxZQUE2QjtJQU03QkMsV0FBbUI7SUFPbkJDLFNBQW1DO0lBTW5DQyxPQUEyQjtJQU8zQkMsU0FBbUM7SUFNbkNDLE9BQTJCO0lBRWxDLDJGQUEyRjtJQUlwRkMsVUFBeUI7SUFFaEMsMkZBQTJGO0lBSXBGQyxVQUF5QjtJQUVoQywyRkFBMkY7SUFJcEZDLGVBQThCO0lBRXJDLDJGQUEyRjtJQUlwRkMsZUFBOEI7SUFLOUJDLGtCQU1IO0lBTUdDLEtBQWU7SUFLZkMsTUFBYztJQU1kQyxZQUFxQjtJQU1yQkMsU0FBa0I7SUFNbEJDLE1BQWU7SUFNZkMsTUFBZTtJQU9mQyxhQUFzQjtJQUt0QkMsYUFBc0I7SUFLdEJDLDRCQUFxQztJQUU1QyxvQkFBb0I7SUFJYkMsNkJBQTRDO0lBRW5ELG9CQUFvQjtJQUliQyxzQkFBcUM7SUFFNUMsdUVBQXVFO0lBS2hFQyxVQUFtQjtJQUtuQkMsT0FBaUI7SUFFeEIsY0FBYztJQUNkLGtCQUFrQjtJQUNsQixxQkFBcUI7SUFDckIsNEJBQTRCO0lBQzVCLG1CQUFtQjtJQUNuQixtQkFBbUI7SUFJWkMsVUFBc0U7SUFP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