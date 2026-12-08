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
 */ import { Entity, Index, JoinColumn, Column, PrimaryColumn, ManyToOne } from "typeorm";
import { noteVisibilities } from "../types.js";
import { id } from "./util/id.js";
import { MiUser } from "./User.js";
import { MiChannel } from "./Channel.js";
import { MiNote } from "./Note.js";
export class MiNoteDraft {
    id;
    replyId;
    // There is a possibility that replyId is not null but reply is null when the reply note is deleted.
    reply;
    renoteId;
    // There is a possibility that renoteId is not null but renote is null when the renote note is deleted.
    renote;
    // TODO: varcharにしたい(Note.tsと同じ)
    text;
    cw;
    userId;
    user;
    localOnly;
    reactionAcceptance;
    /**
	 * public ... 公開
	 * home ... ホームタイムライン(ユーザーページのタイムライン含む)のみに流す
	 * followers ... フォロワーのみ
	 * specified ... visibleUserIds で指定したユーザーのみ
	 */ visibility;
    fileIds;
    visibleUserIds;
    hashtag;
    channelId;
    // There is a possibility that channelId is not null but channel is null when the channel is deleted.
    // (deleting channel is not implemented so it's not happening now but may happen in the future)
    channel;
    //#region 以下、Pollについて追加
    hasPoll;
    pollChoices;
    pollMultiple;
    pollExpiresAt;
    pollExpiredAfter;
    //#endregion
    // 予約日時
    // これがあるだけでは実際に予約されているかどうかはわからない
    scheduledAt;
    // scheduledAtに基づいて実際にスケジュールされているか
    isActuallyScheduled;
}
_ts_decorate([
    PrimaryColumn(id()),
    _ts_metadata("design:type", String)
], MiNoteDraft.prototype, "id", void 0);
_ts_decorate([
    Index('IDX_NOTE_DRAFT_REPLY_ID'),
    Column({
        ...id(),
        nullable: true,
        comment: 'The ID of reply target.'
    }),
    _ts_metadata("design:type", Object)
], MiNoteDraft.prototype, "replyId", void 0);
_ts_decorate([
    ManyToOne(()=>MiNote, {
        createForeignKeyConstraints: false
    }),
    JoinColumn(),
    _ts_metadata("design:type", Object)
], MiNoteDraft.prototype, "reply", void 0);
_ts_decorate([
    Index('IDX_NOTE_DRAFT_RENOTE_ID'),
    Column({
        ...id(),
        nullable: true,
        comment: 'The ID of renote target.'
    }),
    _ts_metadata("design:type", Object)
], MiNoteDraft.prototype, "renoteId", void 0);
_ts_decorate([
    ManyToOne(()=>MiNote, {
        createForeignKeyConstraints: false
    }),
    JoinColumn(),
    _ts_metadata("design:type", Object)
], MiNoteDraft.prototype, "renote", void 0);
_ts_decorate([
    Column('text', {
        nullable: true
    }),
    _ts_metadata("design:type", Object)
], MiNoteDraft.prototype, "text", void 0);
_ts_decorate([
    Column('varchar', {
        length: 512,
        nullable: true
    }),
    _ts_metadata("design:type", Object)
], MiNoteDraft.prototype, "cw", void 0);
_ts_decorate([
    Index('IDX_NOTE_DRAFT_USER_ID'),
    Column({
        ...id(),
        comment: 'The ID of author.'
    }),
    _ts_metadata("design:type", Object)
], MiNoteDraft.prototype, "userId", void 0);
_ts_decorate([
    ManyToOne(()=>MiUser, {
        onDelete: 'CASCADE'
    }),
    JoinColumn(),
    _ts_metadata("design:type", Object)
], MiNoteDraft.prototype, "user", void 0);
_ts_decorate([
    Column('boolean', {
        default: false
    }),
    _ts_metadata("design:type", Boolean)
], MiNoteDraft.prototype, "localOnly", void 0);
_ts_decorate([
    Column('varchar', {
        length: 64,
        nullable: true
    }),
    _ts_metadata("design:type", Object)
], MiNoteDraft.prototype, "reactionAcceptance", void 0);
_ts_decorate([
    Column('enum', {
        enum: noteVisibilities
    }),
    _ts_metadata("design:type", Object)
], MiNoteDraft.prototype, "visibility", void 0);
_ts_decorate([
    Index('IDX_NOTE_DRAFT_FILE_IDS', {
        synchronize: false
    }),
    Column({
        ...id(),
        array: true,
        default: '{}'
    }),
    _ts_metadata("design:type", Array)
], MiNoteDraft.prototype, "fileIds", void 0);
_ts_decorate([
    Index('IDX_NOTE_DRAFT_VISIBLE_USER_IDS', {
        synchronize: false
    }),
    Column({
        ...id(),
        array: true,
        default: '{}'
    }),
    _ts_metadata("design:type", Array)
], MiNoteDraft.prototype, "visibleUserIds", void 0);
_ts_decorate([
    Column('varchar', {
        length: 128,
        nullable: true
    }),
    _ts_metadata("design:type", Object)
], MiNoteDraft.prototype, "hashtag", void 0);
_ts_decorate([
    Index('IDX_NOTE_DRAFT_CHANNEL_ID'),
    Column({
        ...id(),
        nullable: true,
        comment: 'The ID of source channel.'
    }),
    _ts_metadata("design:type", Object)
], MiNoteDraft.prototype, "channelId", void 0);
_ts_decorate([
    ManyToOne(()=>MiChannel, {
        createForeignKeyConstraints: false
    }),
    JoinColumn(),
    _ts_metadata("design:type", Object)
], MiNoteDraft.prototype, "channel", void 0);
_ts_decorate([
    Column('boolean', {
        default: false
    }),
    _ts_metadata("design:type", Boolean)
], MiNoteDraft.prototype, "hasPoll", void 0);
_ts_decorate([
    Column('varchar', {
        length: 256,
        array: true,
        default: '{}'
    }),
    _ts_metadata("design:type", Array)
], MiNoteDraft.prototype, "pollChoices", void 0);
_ts_decorate([
    Column('boolean'),
    _ts_metadata("design:type", Boolean)
], MiNoteDraft.prototype, "pollMultiple", void 0);
_ts_decorate([
    Column('timestamp with time zone', {
        nullable: true
    }),
    _ts_metadata("design:type", Object)
], MiNoteDraft.prototype, "pollExpiresAt", void 0);
_ts_decorate([
    Column('bigint', {
        nullable: true
    }),
    _ts_metadata("design:type", Object)
], MiNoteDraft.prototype, "pollExpiredAfter", void 0);
_ts_decorate([
    Column('timestamp with time zone', {
        nullable: true
    }),
    _ts_metadata("design:type", Object)
], MiNoteDraft.prototype, "scheduledAt", void 0);
_ts_decorate([
    Column('boolean', {
        default: false
    }),
    _ts_metadata("design:type", Boolean)
], MiNoteDraft.prototype, "isActuallyScheduled", void 0);
MiNoteDraft = _ts_decorate([
    Entity('note_draft'),
    Index('IDX_NOTE_DRAFT_FILE_IDS', {
        synchronize: false
    }),
    Index('IDX_NOTE_DRAFT_VISIBLE_USER_IDS', {
        synchronize: false
    })
], MiNoteDraft);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9tb2RlbHMvTm90ZURyYWZ0LnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBFbnRpdHksIEluZGV4LCBKb2luQ29sdW1uLCBDb2x1bW4sIFByaW1hcnlDb2x1bW4sIE1hbnlUb09uZSB9IGZyb20gJ3R5cGVvcm0nO1xuaW1wb3J0IHsgbm90ZVZpc2liaWxpdGllcywgbm90ZVJlYWN0aW9uQWNjZXB0YW5jZXMgfSBmcm9tICdAL3R5cGVzLmpzJztcbmltcG9ydCB7IGlkIH0gZnJvbSAnLi91dGlsL2lkLmpzJztcbmltcG9ydCB7IE1pVXNlciB9IGZyb20gJy4vVXNlci5qcyc7XG5pbXBvcnQgeyBNaUNoYW5uZWwgfSBmcm9tICcuL0NoYW5uZWwuanMnO1xuaW1wb3J0IHsgTWlOb3RlIH0gZnJvbSAnLi9Ob3RlLmpzJztcbmltcG9ydCB0eXBlIHsgTWlEcml2ZUZpbGUgfSBmcm9tICcuL0RyaXZlRmlsZS5qcyc7XG5cbkBFbnRpdHkoJ25vdGVfZHJhZnQnKVxuQEluZGV4KCdJRFhfTk9URV9EUkFGVF9GSUxFX0lEUycsIHsgc3luY2hyb25pemU6IGZhbHNlIH0pIC8vIEdJTiBmb3IgZmlsZUlkcyBpbiBwcm9kdWN0aW9uXG5ASW5kZXgoJ0lEWF9OT1RFX0RSQUZUX1ZJU0lCTEVfVVNFUl9JRFMnLCB7IHN5bmNocm9uaXplOiBmYWxzZSB9KSAvLyBHSU4gZm9yIHZpc2libGVVc2VySWRzIGluIHByb2R1Y3Rpb25cbmV4cG9ydCBjbGFzcyBNaU5vdGVEcmFmdCB7XG5cdEBQcmltYXJ5Q29sdW1uKGlkKCkpXG5cdHB1YmxpYyBpZDogc3RyaW5nO1xuXG5cdEBJbmRleCgnSURYX05PVEVfRFJBRlRfUkVQTFlfSUQnKVxuXHRAQ29sdW1uKHtcblx0XHQuLi5pZCgpLFxuXHRcdG51bGxhYmxlOiB0cnVlLFxuXHRcdGNvbW1lbnQ6ICdUaGUgSUQgb2YgcmVwbHkgdGFyZ2V0LicsXG5cdH0pXG5cdHB1YmxpYyByZXBseUlkOiBNaU5vdGVbJ2lkJ10gfCBudWxsO1xuXG5cdC8vIFRoZXJlIGlzIGEgcG9zc2liaWxpdHkgdGhhdCByZXBseUlkIGlzIG5vdCBudWxsIGJ1dCByZXBseSBpcyBudWxsIHdoZW4gdGhlIHJlcGx5IG5vdGUgaXMgZGVsZXRlZC5cblx0QE1hbnlUb09uZSgoKSA9PiBNaU5vdGUsIHtcblx0XHRjcmVhdGVGb3JlaWduS2V5Q29uc3RyYWludHM6IGZhbHNlLFxuXHR9KVxuXHRASm9pbkNvbHVtbigpXG5cdHB1YmxpYyByZXBseTogTWlOb3RlIHwgbnVsbDtcblxuXHRASW5kZXgoJ0lEWF9OT1RFX0RSQUZUX1JFTk9URV9JRCcpXG5cdEBDb2x1bW4oe1xuXHRcdC4uLmlkKCksXG5cdFx0bnVsbGFibGU6IHRydWUsXG5cdFx0Y29tbWVudDogJ1RoZSBJRCBvZiByZW5vdGUgdGFyZ2V0LicsXG5cdH0pXG5cdHB1YmxpYyByZW5vdGVJZDogTWlOb3RlWydpZCddIHwgbnVsbDtcblxuXHQvLyBUaGVyZSBpcyBhIHBvc3NpYmlsaXR5IHRoYXQgcmVub3RlSWQgaXMgbm90IG51bGwgYnV0IHJlbm90ZSBpcyBudWxsIHdoZW4gdGhlIHJlbm90ZSBub3RlIGlzIGRlbGV0ZWQuXG5cdEBNYW55VG9PbmUoKCkgPT4gTWlOb3RlLCB7XG5cdFx0Y3JlYXRlRm9yZWlnbktleUNvbnN0cmFpbnRzOiBmYWxzZSxcblx0fSlcblx0QEpvaW5Db2x1bW4oKVxuXHRwdWJsaWMgcmVub3RlOiBNaU5vdGUgfCBudWxsO1xuXG5cdC8vIFRPRE86IHZhcmNoYXLjgavjgZfjgZ/jgYQoTm90ZS50c+OBqOWQjOOBmClcblx0QENvbHVtbigndGV4dCcsIHtcblx0XHRudWxsYWJsZTogdHJ1ZSxcblx0fSlcblx0cHVibGljIHRleHQ6IHN0cmluZyB8IG51bGw7XG5cblx0QENvbHVtbigndmFyY2hhcicsIHtcblx0XHRsZW5ndGg6IDUxMiwgbnVsbGFibGU6IHRydWUsXG5cdH0pXG5cdHB1YmxpYyBjdzogc3RyaW5nIHwgbnVsbDtcblxuXHRASW5kZXgoJ0lEWF9OT1RFX0RSQUZUX1VTRVJfSUQnKVxuXHRAQ29sdW1uKHtcblx0XHQuLi5pZCgpLFxuXHRcdGNvbW1lbnQ6ICdUaGUgSUQgb2YgYXV0aG9yLicsXG5cdH0pXG5cdHB1YmxpYyB1c2VySWQ6IE1pVXNlclsnaWQnXTtcblxuXHRATWFueVRvT25lKCgpID0+IE1pVXNlciwge1xuXHRcdG9uRGVsZXRlOiAnQ0FTQ0FERScsXG5cdH0pXG5cdEBKb2luQ29sdW1uKClcblx0cHVibGljIHVzZXI6IE1pVXNlciB8IG51bGw7XG5cblx0QENvbHVtbignYm9vbGVhbicsIHtcblx0XHRkZWZhdWx0OiBmYWxzZSxcblx0fSlcblx0cHVibGljIGxvY2FsT25seTogYm9vbGVhbjtcblxuXHRAQ29sdW1uKCd2YXJjaGFyJywge1xuXHRcdGxlbmd0aDogNjQsIG51bGxhYmxlOiB0cnVlLFxuXHR9KVxuXHRwdWJsaWMgcmVhY3Rpb25BY2NlcHRhbmNlOiB0eXBlb2Ygbm90ZVJlYWN0aW9uQWNjZXB0YW5jZXNbbnVtYmVyXTtcblxuXHQvKipcblx0ICogcHVibGljIC4uLiDlhazplotcblx0ICogaG9tZSAuLi4g44Ob44O844Og44K/44Kk44Og44Op44Kk44OzKOODpuODvOOCtuODvOODmuODvOOCuOOBruOCv+OCpOODoOODqeOCpOODs+WQq+OCgCnjga7jgb/jgavmtYHjgZlcblx0ICogZm9sbG93ZXJzIC4uLiDjg5Xjgqnjg63jg6/jg7zjga7jgb9cblx0ICogc3BlY2lmaWVkIC4uLiB2aXNpYmxlVXNlcklkcyDjgafmjIflrprjgZfjgZ/jg6bjg7zjgrbjg7zjga7jgb9cblx0ICovXG5cdEBDb2x1bW4oJ2VudW0nLCB7IGVudW06IG5vdGVWaXNpYmlsaXRpZXMgfSlcblx0cHVibGljIHZpc2liaWxpdHk6IHR5cGVvZiBub3RlVmlzaWJpbGl0aWVzW251bWJlcl07XG5cblx0QEluZGV4KCdJRFhfTk9URV9EUkFGVF9GSUxFX0lEUycsIHsgc3luY2hyb25pemU6IGZhbHNlIH0pXG5cdEBDb2x1bW4oe1xuXHRcdC4uLmlkKCksXG5cdFx0YXJyYXk6IHRydWUsIGRlZmF1bHQ6ICd7fScsXG5cdH0pXG5cdHB1YmxpYyBmaWxlSWRzOiBNaURyaXZlRmlsZVsnaWQnXVtdO1xuXG5cdEBJbmRleCgnSURYX05PVEVfRFJBRlRfVklTSUJMRV9VU0VSX0lEUycsIHsgc3luY2hyb25pemU6IGZhbHNlIH0pXG5cdEBDb2x1bW4oe1xuXHRcdC4uLmlkKCksXG5cdFx0YXJyYXk6IHRydWUsIGRlZmF1bHQ6ICd7fScsXG5cdH0pXG5cdHB1YmxpYyB2aXNpYmxlVXNlcklkczogTWlVc2VyWydpZCddW107XG5cblx0QENvbHVtbigndmFyY2hhcicsIHtcblx0XHRsZW5ndGg6IDEyOCwgbnVsbGFibGU6IHRydWUsXG5cdH0pXG5cdHB1YmxpYyBoYXNodGFnOiBzdHJpbmcgfCBudWxsO1xuXG5cdEBJbmRleCgnSURYX05PVEVfRFJBRlRfQ0hBTk5FTF9JRCcpXG5cdEBDb2x1bW4oe1xuXHRcdC4uLmlkKCksXG5cdFx0bnVsbGFibGU6IHRydWUsXG5cdFx0Y29tbWVudDogJ1RoZSBJRCBvZiBzb3VyY2UgY2hhbm5lbC4nLFxuXHR9KVxuXHRwdWJsaWMgY2hhbm5lbElkOiBNaUNoYW5uZWxbJ2lkJ10gfCBudWxsO1xuXG5cdC8vIFRoZXJlIGlzIGEgcG9zc2liaWxpdHkgdGhhdCBjaGFubmVsSWQgaXMgbm90IG51bGwgYnV0IGNoYW5uZWwgaXMgbnVsbCB3aGVuIHRoZSBjaGFubmVsIGlzIGRlbGV0ZWQuXG5cdC8vIChkZWxldGluZyBjaGFubmVsIGlzIG5vdCBpbXBsZW1lbnRlZCBzbyBpdCdzIG5vdCBoYXBwZW5pbmcgbm93IGJ1dCBtYXkgaGFwcGVuIGluIHRoZSBmdXR1cmUpXG5cdEBNYW55VG9PbmUoKCkgPT4gTWlDaGFubmVsLCB7XG5cdFx0Y3JlYXRlRm9yZWlnbktleUNvbnN0cmFpbnRzOiBmYWxzZSxcblx0fSlcblx0QEpvaW5Db2x1bW4oKVxuXHRwdWJsaWMgY2hhbm5lbDogTWlDaGFubmVsIHwgbnVsbDtcblxuXHQvLyNyZWdpb24g5Lul5LiL44CBUG9sbOOBq+OBpOOBhOOBpui/veWKoFxuXG5cdEBDb2x1bW4oJ2Jvb2xlYW4nLCB7XG5cdFx0ZGVmYXVsdDogZmFsc2UsXG5cdH0pXG5cdHB1YmxpYyBoYXNQb2xsOiBib29sZWFuO1xuXG5cdEBDb2x1bW4oJ3ZhcmNoYXInLCB7XG5cdFx0bGVuZ3RoOiAyNTYsIGFycmF5OiB0cnVlLCBkZWZhdWx0OiAne30nLFxuXHR9KVxuXHRwdWJsaWMgcG9sbENob2ljZXM6IHN0cmluZ1tdO1xuXG5cdEBDb2x1bW4oJ2Jvb2xlYW4nKVxuXHRwdWJsaWMgcG9sbE11bHRpcGxlOiBib29sZWFuO1xuXG5cdEBDb2x1bW4oJ3RpbWVzdGFtcCB3aXRoIHRpbWUgem9uZScsIHtcblx0XHRudWxsYWJsZTogdHJ1ZSxcblx0fSlcblx0cHVibGljIHBvbGxFeHBpcmVzQXQ6IERhdGUgfCBudWxsO1xuXG5cdEBDb2x1bW4oJ2JpZ2ludCcsIHtcblx0XHRudWxsYWJsZTogdHJ1ZSxcblx0fSlcblx0cHVibGljIHBvbGxFeHBpcmVkQWZ0ZXI6IG51bWJlciB8IG51bGw7XG5cblx0Ly8jZW5kcmVnaW9uXG5cblx0Ly8g5LqI57SE5pel5pmCXG5cdC8vIOOBk+OCjOOBjOOBguOCi+OBoOOBkeOBp+OBr+Wun+mam+OBq+S6iOe0hOOBleOCjOOBpuOBhOOCi+OBi+OBqeOBhuOBi+OBr+OCj+OBi+OCieOBquOBhFxuXHRAQ29sdW1uKCd0aW1lc3RhbXAgd2l0aCB0aW1lIHpvbmUnLCB7XG5cdFx0bnVsbGFibGU6IHRydWUsXG5cdH0pXG5cdHB1YmxpYyBzY2hlZHVsZWRBdDogRGF0ZSB8IG51bGw7XG5cblx0Ly8gc2NoZWR1bGVkQXTjgavln7rjgaXjgYTjgablrp/pmpvjgavjgrnjgrHjgrjjg6Xjg7zjg6vjgZXjgozjgabjgYTjgovjgYtcblx0QENvbHVtbignYm9vbGVhbicsIHtcblx0XHRkZWZhdWx0OiBmYWxzZSxcblx0fSlcblx0cHVibGljIGlzQWN0dWFsbHlTY2hlZHVsZWQ6IGJvb2xlYW47XG59XG4iXSwibmFtZXMiOlsiRW50aXR5IiwiSW5kZXgiLCJKb2luQ29sdW1uIiwiQ29sdW1uIiwiUHJpbWFyeUNvbHVtbiIsIk1hbnlUb09uZSIsIm5vdGVWaXNpYmlsaXRpZXMiLCJpZCIsIk1pVXNlciIsIk1pQ2hhbm5lbCIsIk1pTm90ZSIsIk1pTm90ZURyYWZ0IiwicmVwbHlJZCIsInJlcGx5IiwicmVub3RlSWQiLCJyZW5vdGUiLCJ0ZXh0IiwiY3ciLCJ1c2VySWQiLCJ1c2VyIiwibG9jYWxPbmx5IiwicmVhY3Rpb25BY2NlcHRhbmNlIiwidmlzaWJpbGl0eSIsImZpbGVJZHMiLCJ2aXNpYmxlVXNlcklkcyIsImhhc2h0YWciLCJjaGFubmVsSWQiLCJjaGFubmVsIiwiaGFzUG9sbCIsInBvbGxDaG9pY2VzIiwicG9sbE11bHRpcGxlIiwicG9sbEV4cGlyZXNBdCIsInBvbGxFeHBpcmVkQWZ0ZXIiLCJzY2hlZHVsZWRBdCIsImlzQWN0dWFsbHlTY2hlZHVsZWQiLCJudWxsYWJsZSIsImNvbW1lbnQiLCJjcmVhdGVGb3JlaWduS2V5Q29uc3RyYWludHMiLCJsZW5ndGgiLCJvbkRlbGV0ZSIsImRlZmF1bHQiLCJlbnVtIiwic3luY2hyb25pemUiLCJhcnJheSJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBU0EsTUFBTSxFQUFFQyxLQUFLLEVBQUVDLFVBQVUsRUFBRUMsTUFBTSxFQUFFQyxhQUFhLEVBQUVDLFNBQVMsUUFBUSxVQUFVO0FBQ3RGLFNBQVNDLGdCQUFnQixRQUFpQyxjQUFhO0FBQ3ZFLFNBQVNDLEVBQUUsUUFBUSxlQUFlO0FBQ2xDLFNBQVNDLE1BQU0sUUFBUSxZQUFZO0FBQ25DLFNBQVNDLFNBQVMsUUFBUSxlQUFlO0FBQ3pDLFNBQVNDLE1BQU0sUUFBUSxZQUFZO0FBTW5DLE9BQU8sTUFBTUM7SUFFTEosR0FBVztJQVFYSyxRQUE2QjtJQUVwQyxvR0FBb0c7SUFLN0ZDLE1BQXFCO0lBUXJCQyxTQUE4QjtJQUVyQyx1R0FBdUc7SUFLaEdDLE9BQXNCO0lBRTdCLGdDQUFnQztJQUl6QkMsS0FBb0I7SUFLcEJDLEdBQWtCO0lBT2xCQyxPQUFxQjtJQU1yQkMsS0FBb0I7SUFLcEJDLFVBQW1CO0lBS25CQyxtQkFBMkQ7SUFFbEU7Ozs7O0VBS0MsR0FDRCxBQUNPQyxXQUE0QztJQU81Q0MsUUFBNkI7SUFPN0JDLGVBQStCO0lBSy9CQyxRQUF1QjtJQVF2QkMsVUFBa0M7SUFFekMscUdBQXFHO0lBQ3JHLCtGQUErRjtJQUt4RkMsUUFBMEI7SUFFakMsdUJBQXVCO0lBS2hCQyxRQUFpQjtJQUtqQkMsWUFBc0I7SUFHdEJDLGFBQXNCO0lBS3RCQyxjQUEyQjtJQUszQkMsaUJBQWdDO0lBRXZDLFlBQVk7SUFFWixPQUFPO0lBQ1AsZ0NBQWdDO0lBSXpCQyxZQUF5QjtJQUVoQyxrQ0FBa0M7SUFJM0JDLG9CQUE2QjtBQUNyQzs7Ozs7Ozs7UUFqSkUsR0FBRzNCLElBQUk7UUFDUDRCLFVBQVU7UUFDVkMsU0FBUzs7Ozs7a0JBS08xQjtRQUNoQjJCLDZCQUE2Qjs7Ozs7Ozs7UUFPN0IsR0FBRzlCLElBQUk7UUFDUDRCLFVBQVU7UUFDVkMsU0FBUzs7Ozs7a0JBS08xQjtRQUNoQjJCLDZCQUE2Qjs7Ozs7OztRQU83QkYsVUFBVTs7Ozs7O1FBS1ZHLFFBQVE7UUFBS0gsVUFBVTs7Ozs7OztRQU12QixHQUFHNUIsSUFBSTtRQUNQNkIsU0FBUzs7Ozs7a0JBSU81QjtRQUNoQitCLFVBQVU7Ozs7Ozs7UUFNVkMsU0FBUzs7Ozs7O1FBS1RGLFFBQVE7UUFBSUgsVUFBVTs7Ozs7O1FBVUxNLE1BQU1uQzs7Ozs7O1FBR1lvQyxhQUFhOzs7UUFFaEQsR0FBR25DLElBQUk7UUFDUG9DLE9BQU87UUFBTUgsU0FBUzs7Ozs7O1FBSXFCRSxhQUFhOzs7UUFFeEQsR0FBR25DLElBQUk7UUFDUG9DLE9BQU87UUFBTUgsU0FBUzs7Ozs7O1FBS3RCRixRQUFRO1FBQUtILFVBQVU7Ozs7Ozs7UUFNdkIsR0FBRzVCLElBQUk7UUFDUDRCLFVBQVU7UUFDVkMsU0FBUzs7Ozs7a0JBTU8zQjtRQUNoQjRCLDZCQUE2Qjs7Ozs7OztRQVE3QkcsU0FBUzs7Ozs7O1FBS1RGLFFBQVE7UUFBS0ssT0FBTztRQUFNSCxTQUFTOzs7Ozs7Ozs7O1FBUW5DTCxVQUFVOzs7Ozs7UUFLVkEsVUFBVTs7Ozs7O1FBU1ZBLFVBQVU7Ozs7OztRQU1WSyxTQUFTOzs7Ozs7O1FBdEp5QkUsYUFBYTs7O1FBQ0xBLGFBQWEifQ==