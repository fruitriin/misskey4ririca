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
export class MiNote {
    id;
    replyId;
    reply;
    renoteId;
    renote;
    threadId;
    // TODO: varcharにしたい
    text;
    name;
    cw;
    userId;
    user;
    localOnly;
    reactionAcceptance;
    renoteCount;
    repliesCount;
    clippedCount;
    // The number of note page blocks referencing this note.
    // This column is used by Remote Note Cleaning and manually updated rather than automatically with triggers.
    pageCount;
    reactions;
    /**
	 * public ... 公開
	 * home ... ホームタイムライン(ユーザーページのタイムライン含む)のみに流す
	 * followers ... フォロワーのみ
	 * specified ... visibleUserIds で指定したユーザーのみ
	 */ visibility;
    uri;
    url;
    fileIds;
    attachedFileTypes;
    visibleUserIds;
    mentions;
    mentionedRemoteUsers;
    reactionAndUserPairCache;
    emojis;
    tags;
    hasPoll;
    channelId;
    channel;
    //#region Denormalized fields
    userHost;
    replyUserId;
    replyUserHost;
    renoteUserId;
    renoteUserHost;
    renoteChannelId;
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
    _ts_metadata("design:type", String)
], MiNote.prototype, "id", void 0);
_ts_decorate([
    Index(),
    Column({
        ...id(),
        nullable: true,
        comment: 'The ID of reply target.'
    }),
    _ts_metadata("design:type", Object)
], MiNote.prototype, "replyId", void 0);
_ts_decorate([
    ManyToOne(()=>MiNote, {
        createForeignKeyConstraints: false
    }),
    JoinColumn(),
    _ts_metadata("design:type", Object)
], MiNote.prototype, "reply", void 0);
_ts_decorate([
    Index(),
    Column({
        ...id(),
        nullable: true,
        comment: 'The ID of renote target.'
    }),
    _ts_metadata("design:type", Object)
], MiNote.prototype, "renoteId", void 0);
_ts_decorate([
    ManyToOne(()=>MiNote, {
        createForeignKeyConstraints: false
    }),
    JoinColumn(),
    _ts_metadata("design:type", Object)
], MiNote.prototype, "renote", void 0);
_ts_decorate([
    Index(),
    Column('varchar', {
        length: 256,
        nullable: true
    }),
    _ts_metadata("design:type", Object)
], MiNote.prototype, "threadId", void 0);
_ts_decorate([
    Column('text', {
        nullable: true
    }),
    _ts_metadata("design:type", Object)
], MiNote.prototype, "text", void 0);
_ts_decorate([
    Column('varchar', {
        length: 256,
        nullable: true
    }),
    _ts_metadata("design:type", Object)
], MiNote.prototype, "name", void 0);
_ts_decorate([
    Column('varchar', {
        length: 512,
        nullable: true
    }),
    _ts_metadata("design:type", Object)
], MiNote.prototype, "cw", void 0);
_ts_decorate([
    Column({
        ...id(),
        comment: 'The ID of author.'
    }),
    _ts_metadata("design:type", Object)
], MiNote.prototype, "userId", void 0);
_ts_decorate([
    ManyToOne(()=>MiUser, {
        onDelete: 'CASCADE'
    }),
    JoinColumn(),
    _ts_metadata("design:type", Object)
], MiNote.prototype, "user", void 0);
_ts_decorate([
    Column('boolean', {
        default: false
    }),
    _ts_metadata("design:type", Boolean)
], MiNote.prototype, "localOnly", void 0);
_ts_decorate([
    Column('varchar', {
        length: 64,
        nullable: true
    }),
    _ts_metadata("design:type", Object)
], MiNote.prototype, "reactionAcceptance", void 0);
_ts_decorate([
    Column('smallint', {
        default: 0
    }),
    _ts_metadata("design:type", Number)
], MiNote.prototype, "renoteCount", void 0);
_ts_decorate([
    Column('smallint', {
        default: 0
    }),
    _ts_metadata("design:type", Number)
], MiNote.prototype, "repliesCount", void 0);
_ts_decorate([
    Column('smallint', {
        default: 0
    }),
    _ts_metadata("design:type", Number)
], MiNote.prototype, "clippedCount", void 0);
_ts_decorate([
    Column('smallint', {
        default: 0
    }),
    _ts_metadata("design:type", Number)
], MiNote.prototype, "pageCount", void 0);
_ts_decorate([
    Column('jsonb', {
        default: {}
    }),
    _ts_metadata("design:type", typeof Record === "undefined" ? Object : Record)
], MiNote.prototype, "reactions", void 0);
_ts_decorate([
    Column('enum', {
        enum: noteVisibilities
    }),
    _ts_metadata("design:type", Object)
], MiNote.prototype, "visibility", void 0);
_ts_decorate([
    Index({
        unique: true
    }),
    Column('varchar', {
        length: 512,
        nullable: true,
        comment: 'The URI of a note. it will be null when the note is local.'
    }),
    _ts_metadata("design:type", Object)
], MiNote.prototype, "uri", void 0);
_ts_decorate([
    Column('varchar', {
        length: 512,
        nullable: true,
        comment: 'The human readable url of a note. it will be null when the note is local.'
    }),
    _ts_metadata("design:type", Object)
], MiNote.prototype, "url", void 0);
_ts_decorate([
    Index('IDX_NOTE_FILE_IDS', {
        synchronize: false
    }),
    Column({
        ...id(),
        array: true,
        default: '{}'
    }),
    _ts_metadata("design:type", Array)
], MiNote.prototype, "fileIds", void 0);
_ts_decorate([
    Column('varchar', {
        length: 256,
        array: true,
        default: '{}'
    }),
    _ts_metadata("design:type", Array)
], MiNote.prototype, "attachedFileTypes", void 0);
_ts_decorate([
    Index('IDX_NOTE_VISIBLE_USER_IDS', {
        synchronize: false
    }),
    Column({
        ...id(),
        array: true,
        default: '{}'
    }),
    _ts_metadata("design:type", Array)
], MiNote.prototype, "visibleUserIds", void 0);
_ts_decorate([
    Index('IDX_NOTE_MENTIONS', {
        synchronize: false
    }),
    Column({
        ...id(),
        array: true,
        default: '{}'
    }),
    _ts_metadata("design:type", Array)
], MiNote.prototype, "mentions", void 0);
_ts_decorate([
    Column('text', {
        default: '[]'
    }),
    _ts_metadata("design:type", String)
], MiNote.prototype, "mentionedRemoteUsers", void 0);
_ts_decorate([
    Column('varchar', {
        length: 1024,
        array: true,
        default: '{}'
    }),
    _ts_metadata("design:type", Array)
], MiNote.prototype, "reactionAndUserPairCache", void 0);
_ts_decorate([
    Column('varchar', {
        length: 128,
        array: true,
        default: '{}'
    }),
    _ts_metadata("design:type", Array)
], MiNote.prototype, "emojis", void 0);
_ts_decorate([
    Index('IDX_NOTE_TAGS', {
        synchronize: false
    }),
    Column('varchar', {
        length: 128,
        array: true,
        default: '{}'
    }),
    _ts_metadata("design:type", Array)
], MiNote.prototype, "tags", void 0);
_ts_decorate([
    Column('boolean', {
        default: false
    }),
    _ts_metadata("design:type", Boolean)
], MiNote.prototype, "hasPoll", void 0);
_ts_decorate([
    Index(),
    Column({
        ...id(),
        nullable: true,
        comment: 'The ID of source channel.'
    }),
    _ts_metadata("design:type", Object)
], MiNote.prototype, "channelId", void 0);
_ts_decorate([
    ManyToOne(()=>MiChannel, {
        onDelete: 'CASCADE'
    }),
    JoinColumn(),
    _ts_metadata("design:type", Object)
], MiNote.prototype, "channel", void 0);
_ts_decorate([
    Index(),
    Column('varchar', {
        length: 128,
        nullable: true,
        comment: '[Denormalized]'
    }),
    _ts_metadata("design:type", Object)
], MiNote.prototype, "userHost", void 0);
_ts_decorate([
    Column({
        ...id(),
        nullable: true,
        comment: '[Denormalized]'
    }),
    _ts_metadata("design:type", Object)
], MiNote.prototype, "replyUserId", void 0);
_ts_decorate([
    Column('varchar', {
        length: 128,
        nullable: true,
        comment: '[Denormalized]'
    }),
    _ts_metadata("design:type", Object)
], MiNote.prototype, "replyUserHost", void 0);
_ts_decorate([
    Column({
        ...id(),
        nullable: true,
        comment: '[Denormalized]'
    }),
    _ts_metadata("design:type", Object)
], MiNote.prototype, "renoteUserId", void 0);
_ts_decorate([
    Column('varchar', {
        length: 128,
        nullable: true,
        comment: '[Denormalized]'
    }),
    _ts_metadata("design:type", Object)
], MiNote.prototype, "renoteUserHost", void 0);
_ts_decorate([
    Column({
        ...id(),
        nullable: true,
        comment: '[Denormalized]'
    }),
    _ts_metadata("design:type", Object)
], MiNote.prototype, "renoteChannelId", void 0);
MiNote = _ts_decorate([
    Index([
        'userId',
        'id'
    ]),
    Entity('note'),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof Partial === "undefined" ? Object : Partial
    ])
], MiNote);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9tb2RlbHMvTm90ZS50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgRW50aXR5LCBJbmRleCwgSm9pbkNvbHVtbiwgQ29sdW1uLCBQcmltYXJ5Q29sdW1uLCBNYW55VG9PbmUgfSBmcm9tICd0eXBlb3JtJztcbmltcG9ydCB7IG5vdGVWaXNpYmlsaXRpZXMsIG5vdGVSZWFjdGlvbkFjY2VwdGFuY2VzIH0gZnJvbSAnQC90eXBlcy5qcyc7XG5pbXBvcnQgeyBpZCB9IGZyb20gJy4vdXRpbC9pZC5qcyc7XG5pbXBvcnQgeyBNaVVzZXIgfSBmcm9tICcuL1VzZXIuanMnO1xuaW1wb3J0IHsgTWlDaGFubmVsIH0gZnJvbSAnLi9DaGFubmVsLmpzJztcbmltcG9ydCB0eXBlIHsgTWlEcml2ZUZpbGUgfSBmcm9tICcuL0RyaXZlRmlsZS5qcyc7XG5cbi8vIE5vdGU6IFdoZW4geW91IGNyZWF0ZSBhIG5ldyBpbmRleCBmb3IgZXhpc3RpbmcgY29sdW1uIG9mIHRoaXMgdGFibGUsXG4vLyBpdCBtaWdodCBiZSBiZXR0ZXIgdG8gaW5kZXggY29uY3VycmVudGx5IHVuZGVyIGlzQ29uY3VycmVudEluZGV4TWlncmF0aW9uRW5hYmxlZCBmbGFnXG4vLyBieSBlZGl0aW5nIGdlbmVyYXRlZCBtaWdyYXRpb24gZmlsZSBzaW5jZSB0aGlzIHRhYmxlIGlzIHZlcnkgbGFyZ2UsXG4vLyBhbmQgaXQgd2lsbCBtYWtlIGEgbG9uZyBsb2NrIHRvIGNyZWF0ZSBpbmRleCBpbiBtb3N0IGNhc2VzLlxuLy8gUGxlYXNlIG5vdGUgdGhhdCBgQ1JFQVRFIElOREVYIENPTkNVUlJFTlRMWWAgaXMgbm90IHN1cHBvcnRlZCBpbiB0cmFuc2FjdGlvbixcbi8vIHNvIHlvdSBuZWVkIHRvIHNldCBgdHJhbnNhY3Rpb24gPSBmYWxzZWAgaW4gbWlncmF0aW9uIGlmIGlzQ29uY3VycmVudEluZGV4TWlncmF0aW9uRW5hYmxlZCgpIGlzIHRydWUuXG4vLyBQbGVhc2UgcmVmZXIgMTc0NTM3ODA2NDQ3MC1jb21wb3NpdGUtbm90ZS1pbmRleC5qcyBmb3IgZXhhbXBsZS5cbi8vIFlvdSBzaG91bGQgbm90IHVzZSBgQEluZGV4KHsgY29uY3VycmVudDogdHJ1ZSB9KWAgZGVjb3JhdG9yIGJlY2F1c2UgZGF0YWJhc2UgaW5pdGlhbGl6YXRpb24gZm9yIHRlc3Qgd2lsbCBmYWlsXG4vLyBiZWNhdXNlIGl0IHdpbGwgYWx3YXlzIHJ1biBDUkVBVEUgSU5ERVggaW4gdHJhbnNhY3Rpb24gYmFzZWQgb24gZGVjb3JhdG9ycy5cbi8vIE5vdCBhcHBlbmRpbmcgYHsgY29uY3VycmVudDogdHJ1ZSB9YCB0byBgQEluZGV4YCB3aWxsIG5vdCBjYXVzZSBhbnkgcHJvYmxlbSBpbiBwcm9kdWN0aW9uLFxuXG5ASW5kZXgoWyd1c2VySWQnLCAnaWQnXSkgLy8gTm90ZTogdGhpcyBpbmRleCBpcyAoXCJ1c2VySWRcIiwgXCJpZFwiIERFU0MpIGluIHByb2R1Y3Rpb24sIGJ1dCBub3QgaW4gdGVzdC5cbkBFbnRpdHkoJ25vdGUnKVxuZXhwb3J0IGNsYXNzIE1pTm90ZSB7XG5cdEBQcmltYXJ5Q29sdW1uKGlkKCkpXG5cdHB1YmxpYyBpZDogc3RyaW5nO1xuXG5cdEBJbmRleCgpXG5cdEBDb2x1bW4oe1xuXHRcdC4uLmlkKCksXG5cdFx0bnVsbGFibGU6IHRydWUsXG5cdFx0Y29tbWVudDogJ1RoZSBJRCBvZiByZXBseSB0YXJnZXQuJyxcblx0fSlcblx0cHVibGljIHJlcGx5SWQ6IE1pTm90ZVsnaWQnXSB8IG51bGw7XG5cblx0QE1hbnlUb09uZSgoKSA9PiBNaU5vdGUsIHtcblx0XHRjcmVhdGVGb3JlaWduS2V5Q29uc3RyYWludHM6IGZhbHNlLFxuXHR9KVxuXHRASm9pbkNvbHVtbigpXG5cdHB1YmxpYyByZXBseTogTWlOb3RlIHwgbnVsbDtcblxuXHRASW5kZXgoKVxuXHRAQ29sdW1uKHtcblx0XHQuLi5pZCgpLFxuXHRcdG51bGxhYmxlOiB0cnVlLFxuXHRcdGNvbW1lbnQ6ICdUaGUgSUQgb2YgcmVub3RlIHRhcmdldC4nLFxuXHR9KVxuXHRwdWJsaWMgcmVub3RlSWQ6IE1pTm90ZVsnaWQnXSB8IG51bGw7XG5cblx0QE1hbnlUb09uZSgoKSA9PiBNaU5vdGUsIHtcblx0XHRjcmVhdGVGb3JlaWduS2V5Q29uc3RyYWludHM6IGZhbHNlLFxuXHR9KVxuXHRASm9pbkNvbHVtbigpXG5cdHB1YmxpYyByZW5vdGU6IE1pTm90ZSB8IG51bGw7XG5cblx0QEluZGV4KClcblx0QENvbHVtbigndmFyY2hhcicsIHtcblx0XHRsZW5ndGg6IDI1NiwgbnVsbGFibGU6IHRydWUsXG5cdH0pXG5cdHB1YmxpYyB0aHJlYWRJZDogc3RyaW5nIHwgbnVsbDtcblxuXHQvLyBUT0RPOiB2YXJjaGFy44Gr44GX44Gf44GEXG5cdEBDb2x1bW4oJ3RleHQnLCB7XG5cdFx0bnVsbGFibGU6IHRydWUsXG5cdH0pXG5cdHB1YmxpYyB0ZXh0OiBzdHJpbmcgfCBudWxsO1xuXG5cdEBDb2x1bW4oJ3ZhcmNoYXInLCB7XG5cdFx0bGVuZ3RoOiAyNTYsIG51bGxhYmxlOiB0cnVlLFxuXHR9KVxuXHRwdWJsaWMgbmFtZTogc3RyaW5nIHwgbnVsbDtcblxuXHRAQ29sdW1uKCd2YXJjaGFyJywge1xuXHRcdGxlbmd0aDogNTEyLCBudWxsYWJsZTogdHJ1ZSxcblx0fSlcblx0cHVibGljIGN3OiBzdHJpbmcgfCBudWxsO1xuXG5cdEBDb2x1bW4oe1xuXHRcdC4uLmlkKCksXG5cdFx0Y29tbWVudDogJ1RoZSBJRCBvZiBhdXRob3IuJyxcblx0fSlcblx0cHVibGljIHVzZXJJZDogTWlVc2VyWydpZCddO1xuXG5cdEBNYW55VG9PbmUoKCkgPT4gTWlVc2VyLCB7XG5cdFx0b25EZWxldGU6ICdDQVNDQURFJyxcblx0fSlcblx0QEpvaW5Db2x1bW4oKVxuXHRwdWJsaWMgdXNlcjogTWlVc2VyIHwgbnVsbDtcblxuXHRAQ29sdW1uKCdib29sZWFuJywge1xuXHRcdGRlZmF1bHQ6IGZhbHNlLFxuXHR9KVxuXHRwdWJsaWMgbG9jYWxPbmx5OiBib29sZWFuO1xuXG5cdEBDb2x1bW4oJ3ZhcmNoYXInLCB7XG5cdFx0bGVuZ3RoOiA2NCwgbnVsbGFibGU6IHRydWUsXG5cdH0pXG5cdHB1YmxpYyByZWFjdGlvbkFjY2VwdGFuY2U6IHR5cGVvZiBub3RlUmVhY3Rpb25BY2NlcHRhbmNlc1tudW1iZXJdO1xuXG5cdEBDb2x1bW4oJ3NtYWxsaW50Jywge1xuXHRcdGRlZmF1bHQ6IDAsXG5cdH0pXG5cdHB1YmxpYyByZW5vdGVDb3VudDogbnVtYmVyO1xuXG5cdEBDb2x1bW4oJ3NtYWxsaW50Jywge1xuXHRcdGRlZmF1bHQ6IDAsXG5cdH0pXG5cdHB1YmxpYyByZXBsaWVzQ291bnQ6IG51bWJlcjtcblxuXHRAQ29sdW1uKCdzbWFsbGludCcsIHtcblx0XHRkZWZhdWx0OiAwLFxuXHR9KVxuXHRwdWJsaWMgY2xpcHBlZENvdW50OiBudW1iZXI7XG5cblx0Ly8gVGhlIG51bWJlciBvZiBub3RlIHBhZ2UgYmxvY2tzIHJlZmVyZW5jaW5nIHRoaXMgbm90ZS5cblx0Ly8gVGhpcyBjb2x1bW4gaXMgdXNlZCBieSBSZW1vdGUgTm90ZSBDbGVhbmluZyBhbmQgbWFudWFsbHkgdXBkYXRlZCByYXRoZXIgdGhhbiBhdXRvbWF0aWNhbGx5IHdpdGggdHJpZ2dlcnMuXG5cdEBDb2x1bW4oJ3NtYWxsaW50Jywge1xuXHRcdGRlZmF1bHQ6IDAsXG5cdH0pXG5cdHB1YmxpYyBwYWdlQ291bnQ6IG51bWJlcjtcblxuXHRAQ29sdW1uKCdqc29uYicsIHtcblx0XHRkZWZhdWx0OiB7fSxcblx0fSlcblx0cHVibGljIHJlYWN0aW9uczogUmVjb3JkPHN0cmluZywgbnVtYmVyPjtcblxuXHQvKipcblx0ICogcHVibGljIC4uLiDlhazplotcblx0ICogaG9tZSAuLi4g44Ob44O844Og44K/44Kk44Og44Op44Kk44OzKOODpuODvOOCtuODvOODmuODvOOCuOOBruOCv+OCpOODoOODqeOCpOODs+WQq+OCgCnjga7jgb/jgavmtYHjgZlcblx0ICogZm9sbG93ZXJzIC4uLiDjg5Xjgqnjg63jg6/jg7zjga7jgb9cblx0ICogc3BlY2lmaWVkIC4uLiB2aXNpYmxlVXNlcklkcyDjgafmjIflrprjgZfjgZ/jg6bjg7zjgrbjg7zjga7jgb9cblx0ICovXG5cdEBDb2x1bW4oJ2VudW0nLCB7IGVudW06IG5vdGVWaXNpYmlsaXRpZXMgfSlcblx0cHVibGljIHZpc2liaWxpdHk6IHR5cGVvZiBub3RlVmlzaWJpbGl0aWVzW251bWJlcl07XG5cblx0QEluZGV4KHsgdW5pcXVlOiB0cnVlIH0pXG5cdEBDb2x1bW4oJ3ZhcmNoYXInLCB7XG5cdFx0bGVuZ3RoOiA1MTIsIG51bGxhYmxlOiB0cnVlLFxuXHRcdGNvbW1lbnQ6ICdUaGUgVVJJIG9mIGEgbm90ZS4gaXQgd2lsbCBiZSBudWxsIHdoZW4gdGhlIG5vdGUgaXMgbG9jYWwuJyxcblx0fSlcblx0cHVibGljIHVyaTogc3RyaW5nIHwgbnVsbDtcblxuXHRAQ29sdW1uKCd2YXJjaGFyJywge1xuXHRcdGxlbmd0aDogNTEyLCBudWxsYWJsZTogdHJ1ZSxcblx0XHRjb21tZW50OiAnVGhlIGh1bWFuIHJlYWRhYmxlIHVybCBvZiBhIG5vdGUuIGl0IHdpbGwgYmUgbnVsbCB3aGVuIHRoZSBub3RlIGlzIGxvY2FsLicsXG5cdH0pXG5cdHB1YmxpYyB1cmw6IHN0cmluZyB8IG51bGw7XG5cblx0QEluZGV4KCdJRFhfTk9URV9GSUxFX0lEUycsIHsgc3luY2hyb25pemU6IGZhbHNlIH0pXG5cdEBDb2x1bW4oe1xuXHRcdC4uLmlkKCksXG5cdFx0YXJyYXk6IHRydWUsIGRlZmF1bHQ6ICd7fScsXG5cdH0pXG5cdHB1YmxpYyBmaWxlSWRzOiBNaURyaXZlRmlsZVsnaWQnXVtdO1xuXG5cdEBDb2x1bW4oJ3ZhcmNoYXInLCB7XG5cdFx0bGVuZ3RoOiAyNTYsIGFycmF5OiB0cnVlLCBkZWZhdWx0OiAne30nLFxuXHR9KVxuXHRwdWJsaWMgYXR0YWNoZWRGaWxlVHlwZXM6IHN0cmluZ1tdO1xuXG5cdEBJbmRleCgnSURYX05PVEVfVklTSUJMRV9VU0VSX0lEUycsIHsgc3luY2hyb25pemU6IGZhbHNlIH0pXG5cdEBDb2x1bW4oe1xuXHRcdC4uLmlkKCksXG5cdFx0YXJyYXk6IHRydWUsIGRlZmF1bHQ6ICd7fScsXG5cdH0pXG5cdHB1YmxpYyB2aXNpYmxlVXNlcklkczogTWlVc2VyWydpZCddW107XG5cblx0QEluZGV4KCdJRFhfTk9URV9NRU5USU9OUycsIHsgc3luY2hyb25pemU6IGZhbHNlIH0pXG5cdEBDb2x1bW4oe1xuXHRcdC4uLmlkKCksXG5cdFx0YXJyYXk6IHRydWUsIGRlZmF1bHQ6ICd7fScsXG5cdH0pXG5cdHB1YmxpYyBtZW50aW9uczogTWlVc2VyWydpZCddW107XG5cblx0QENvbHVtbigndGV4dCcsIHtcblx0XHRkZWZhdWx0OiAnW10nLFxuXHR9KVxuXHRwdWJsaWMgbWVudGlvbmVkUmVtb3RlVXNlcnM6IHN0cmluZztcblxuXHRAQ29sdW1uKCd2YXJjaGFyJywge1xuXHRcdGxlbmd0aDogMTAyNCwgYXJyYXk6IHRydWUsIGRlZmF1bHQ6ICd7fScsXG5cdH0pXG5cdHB1YmxpYyByZWFjdGlvbkFuZFVzZXJQYWlyQ2FjaGU6IHN0cmluZ1tdO1xuXG5cdEBDb2x1bW4oJ3ZhcmNoYXInLCB7XG5cdFx0bGVuZ3RoOiAxMjgsIGFycmF5OiB0cnVlLCBkZWZhdWx0OiAne30nLFxuXHR9KVxuXHRwdWJsaWMgZW1vamlzOiBzdHJpbmdbXTtcblxuXHRASW5kZXgoJ0lEWF9OT1RFX1RBR1MnLCB7IHN5bmNocm9uaXplOiBmYWxzZSB9KVxuXHRAQ29sdW1uKCd2YXJjaGFyJywge1xuXHRcdGxlbmd0aDogMTI4LCBhcnJheTogdHJ1ZSwgZGVmYXVsdDogJ3t9Jyxcblx0fSlcblx0cHVibGljIHRhZ3M6IHN0cmluZ1tdO1xuXG5cdEBDb2x1bW4oJ2Jvb2xlYW4nLCB7XG5cdFx0ZGVmYXVsdDogZmFsc2UsXG5cdH0pXG5cdHB1YmxpYyBoYXNQb2xsOiBib29sZWFuO1xuXG5cdEBJbmRleCgpXG5cdEBDb2x1bW4oe1xuXHRcdC4uLmlkKCksXG5cdFx0bnVsbGFibGU6IHRydWUsXG5cdFx0Y29tbWVudDogJ1RoZSBJRCBvZiBzb3VyY2UgY2hhbm5lbC4nLFxuXHR9KVxuXHRwdWJsaWMgY2hhbm5lbElkOiBNaUNoYW5uZWxbJ2lkJ10gfCBudWxsO1xuXG5cdEBNYW55VG9PbmUoKCkgPT4gTWlDaGFubmVsLCB7XG5cdFx0b25EZWxldGU6ICdDQVNDQURFJyxcblx0fSlcblx0QEpvaW5Db2x1bW4oKVxuXHRwdWJsaWMgY2hhbm5lbDogTWlDaGFubmVsIHwgbnVsbDtcblxuXHQvLyNyZWdpb24gRGVub3JtYWxpemVkIGZpZWxkc1xuXHRASW5kZXgoKVxuXHRAQ29sdW1uKCd2YXJjaGFyJywge1xuXHRcdGxlbmd0aDogMTI4LCBudWxsYWJsZTogdHJ1ZSxcblx0XHRjb21tZW50OiAnW0Rlbm9ybWFsaXplZF0nLFxuXHR9KVxuXHRwdWJsaWMgdXNlckhvc3Q6IHN0cmluZyB8IG51bGw7XG5cblx0QENvbHVtbih7XG5cdFx0Li4uaWQoKSxcblx0XHRudWxsYWJsZTogdHJ1ZSxcblx0XHRjb21tZW50OiAnW0Rlbm9ybWFsaXplZF0nLFxuXHR9KVxuXHRwdWJsaWMgcmVwbHlVc2VySWQ6IE1pVXNlclsnaWQnXSB8IG51bGw7XG5cblx0QENvbHVtbigndmFyY2hhcicsIHtcblx0XHRsZW5ndGg6IDEyOCwgbnVsbGFibGU6IHRydWUsXG5cdFx0Y29tbWVudDogJ1tEZW5vcm1hbGl6ZWRdJyxcblx0fSlcblx0cHVibGljIHJlcGx5VXNlckhvc3Q6IHN0cmluZyB8IG51bGw7XG5cblx0QENvbHVtbih7XG5cdFx0Li4uaWQoKSxcblx0XHRudWxsYWJsZTogdHJ1ZSxcblx0XHRjb21tZW50OiAnW0Rlbm9ybWFsaXplZF0nLFxuXHR9KVxuXHRwdWJsaWMgcmVub3RlVXNlcklkOiBNaVVzZXJbJ2lkJ10gfCBudWxsO1xuXG5cdEBDb2x1bW4oJ3ZhcmNoYXInLCB7XG5cdFx0bGVuZ3RoOiAxMjgsIG51bGxhYmxlOiB0cnVlLFxuXHRcdGNvbW1lbnQ6ICdbRGVub3JtYWxpemVkXScsXG5cdH0pXG5cdHB1YmxpYyByZW5vdGVVc2VySG9zdDogc3RyaW5nIHwgbnVsbDtcblxuXHRAQ29sdW1uKHtcblx0XHQuLi5pZCgpLFxuXHRcdG51bGxhYmxlOiB0cnVlLFxuXHRcdGNvbW1lbnQ6ICdbRGVub3JtYWxpemVkXScsXG5cdH0pXG5cdHB1YmxpYyByZW5vdGVDaGFubmVsSWQ6IE1pQ2hhbm5lbFsnaWQnXSB8IG51bGw7XG5cdC8vI2VuZHJlZ2lvblxuXG5cdGNvbnN0cnVjdG9yKGRhdGE6IFBhcnRpYWw8TWlOb3RlPikge1xuXHRcdGlmIChkYXRhID09IG51bGwpIHJldHVybjtcblxuXHRcdGZvciAoY29uc3QgW2ssIHZdIG9mIE9iamVjdC5lbnRyaWVzKGRhdGEpKSB7XG5cdFx0XHQodGhpcyBhcyBhbnkpW2tdID0gdjtcblx0XHR9XG5cdH1cbn1cblxuZXhwb3J0IHR5cGUgSU1lbnRpb25lZFJlbW90ZVVzZXJzID0ge1xuXHR1cmk6IHN0cmluZztcblx0dXJsPzogc3RyaW5nO1xuXHR1c2VybmFtZTogc3RyaW5nO1xuXHRob3N0OiBzdHJpbmc7XG59W107XG4iXSwibmFtZXMiOlsiRW50aXR5IiwiSW5kZXgiLCJKb2luQ29sdW1uIiwiQ29sdW1uIiwiUHJpbWFyeUNvbHVtbiIsIk1hbnlUb09uZSIsIm5vdGVWaXNpYmlsaXRpZXMiLCJpZCIsIk1pVXNlciIsIk1pQ2hhbm5lbCIsIk1pTm90ZSIsInJlcGx5SWQiLCJyZXBseSIsInJlbm90ZUlkIiwicmVub3RlIiwidGhyZWFkSWQiLCJ0ZXh0IiwibmFtZSIsImN3IiwidXNlcklkIiwidXNlciIsImxvY2FsT25seSIsInJlYWN0aW9uQWNjZXB0YW5jZSIsInJlbm90ZUNvdW50IiwicmVwbGllc0NvdW50IiwiY2xpcHBlZENvdW50IiwicGFnZUNvdW50IiwicmVhY3Rpb25zIiwidmlzaWJpbGl0eSIsInVyaSIsInVybCIsImZpbGVJZHMiLCJhdHRhY2hlZEZpbGVUeXBlcyIsInZpc2libGVVc2VySWRzIiwibWVudGlvbnMiLCJtZW50aW9uZWRSZW1vdGVVc2VycyIsInJlYWN0aW9uQW5kVXNlclBhaXJDYWNoZSIsImVtb2ppcyIsInRhZ3MiLCJoYXNQb2xsIiwiY2hhbm5lbElkIiwiY2hhbm5lbCIsInVzZXJIb3N0IiwicmVwbHlVc2VySWQiLCJyZXBseVVzZXJIb3N0IiwicmVub3RlVXNlcklkIiwicmVub3RlVXNlckhvc3QiLCJyZW5vdGVDaGFubmVsSWQiLCJkYXRhIiwiayIsInYiLCJPYmplY3QiLCJlbnRyaWVzIiwibnVsbGFibGUiLCJjb21tZW50IiwiY3JlYXRlRm9yZWlnbktleUNvbnN0cmFpbnRzIiwibGVuZ3RoIiwib25EZWxldGUiLCJkZWZhdWx0IiwiZW51bSIsInVuaXF1ZSIsInN5bmNocm9uaXplIiwiYXJyYXkiXSwibWFwcGluZ3MiOiI7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLE1BQU0sRUFBRUMsS0FBSyxFQUFFQyxVQUFVLEVBQUVDLE1BQU0sRUFBRUMsYUFBYSxFQUFFQyxTQUFTLFFBQVEsVUFBVTtBQUN0RixTQUFTQyxnQkFBZ0IsUUFBaUMsY0FBYTtBQUN2RSxTQUFTQyxFQUFFLFFBQVEsZUFBZTtBQUNsQyxTQUFTQyxNQUFNLFFBQVEsWUFBWTtBQUNuQyxTQUFTQyxTQUFTLFFBQVEsZUFBZTtBQWdCekMsT0FBTyxNQUFNQztJQUVMSCxHQUFXO0lBUVhJLFFBQTZCO0lBTTdCQyxNQUFxQjtJQVFyQkMsU0FBOEI7SUFNOUJDLE9BQXNCO0lBTXRCQyxTQUF3QjtJQUUvQixvQkFBb0I7SUFJYkMsS0FBb0I7SUFLcEJDLEtBQW9CO0lBS3BCQyxHQUFrQjtJQU1sQkMsT0FBcUI7SUFNckJDLEtBQW9CO0lBS3BCQyxVQUFtQjtJQUtuQkMsbUJBQTJEO0lBSzNEQyxZQUFvQjtJQUtwQkMsYUFBcUI7SUFLckJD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