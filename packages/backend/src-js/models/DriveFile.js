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
 */ import { PrimaryColumn, Entity, Index, JoinColumn, Column, ManyToOne } from "typeorm";
import { id } from "./util/id.js";
import { MiUser } from "./User.js";
import { MiDriveFolder } from "./DriveFolder.js";
export class MiDriveFile {
    id;
    userId;
    user;
    userHost;
    md5;
    name;
    type;
    size;
    comment;
    blurhash;
    properties;
    storedInternal;
    url;
    thumbnailUrl;
    webpublicUrl;
    webpublicType;
    accessKey;
    thumbnailAccessKey;
    webpublicAccessKey;
    uri;
    src;
    folderId;
    folder;
    isSensitive;
    maybeSensitive;
    maybePorn;
    /**
	 * 外部の(信頼されていない)URLへの直リンクか否か
	 */ isLink;
    requestHeaders;
    requestIp;
}
_ts_decorate([
    PrimaryColumn(id()),
    _ts_metadata("design:type", String)
], MiDriveFile.prototype, "id", void 0);
_ts_decorate([
    Index(),
    Column({
        ...id(),
        nullable: true,
        comment: 'The owner ID.'
    }),
    _ts_metadata("design:type", Object)
], MiDriveFile.prototype, "userId", void 0);
_ts_decorate([
    ManyToOne(()=>MiUser, {
        onDelete: 'SET NULL'
    }),
    JoinColumn(),
    _ts_metadata("design:type", Object)
], MiDriveFile.prototype, "user", void 0);
_ts_decorate([
    Index(),
    Column('varchar', {
        length: 128,
        nullable: true,
        comment: 'The host of owner. It will be null if the user in local.'
    }),
    _ts_metadata("design:type", Object)
], MiDriveFile.prototype, "userHost", void 0);
_ts_decorate([
    Index(),
    Column('varchar', {
        length: 32,
        comment: 'The MD5 hash of the DriveFile.'
    }),
    _ts_metadata("design:type", String)
], MiDriveFile.prototype, "md5", void 0);
_ts_decorate([
    Column('varchar', {
        length: 256,
        comment: 'The file name of the DriveFile.'
    }),
    _ts_metadata("design:type", String)
], MiDriveFile.prototype, "name", void 0);
_ts_decorate([
    Index(),
    Column('varchar', {
        length: 128,
        comment: 'The content type (MIME) of the DriveFile.'
    }),
    _ts_metadata("design:type", String)
], MiDriveFile.prototype, "type", void 0);
_ts_decorate([
    Column('integer', {
        comment: 'The file size (bytes) of the DriveFile.'
    }),
    _ts_metadata("design:type", Number)
], MiDriveFile.prototype, "size", void 0);
_ts_decorate([
    Column('varchar', {
        length: 512,
        nullable: true,
        comment: 'The comment of the DriveFile.'
    }),
    _ts_metadata("design:type", Object)
], MiDriveFile.prototype, "comment", void 0);
_ts_decorate([
    Column('varchar', {
        length: 128,
        nullable: true,
        comment: 'The BlurHash string.'
    }),
    _ts_metadata("design:type", Object)
], MiDriveFile.prototype, "blurhash", void 0);
_ts_decorate([
    Column('jsonb', {
        default: {},
        comment: 'The any properties of the DriveFile. For example, it includes image width/height.'
    }),
    _ts_metadata("design:type", Object)
], MiDriveFile.prototype, "properties", void 0);
_ts_decorate([
    Column('boolean'),
    _ts_metadata("design:type", Boolean)
], MiDriveFile.prototype, "storedInternal", void 0);
_ts_decorate([
    Column('varchar', {
        length: 1024,
        comment: 'The URL of the DriveFile.'
    }),
    _ts_metadata("design:type", String)
], MiDriveFile.prototype, "url", void 0);
_ts_decorate([
    Column('varchar', {
        length: 512,
        nullable: true,
        comment: 'The URL of the thumbnail of the DriveFile.'
    }),
    _ts_metadata("design:type", Object)
], MiDriveFile.prototype, "thumbnailUrl", void 0);
_ts_decorate([
    Column('varchar', {
        length: 512,
        nullable: true,
        comment: 'The URL of the webpublic of the DriveFile.'
    }),
    _ts_metadata("design:type", Object)
], MiDriveFile.prototype, "webpublicUrl", void 0);
_ts_decorate([
    Column('varchar', {
        length: 128,
        nullable: true
    }),
    _ts_metadata("design:type", Object)
], MiDriveFile.prototype, "webpublicType", void 0);
_ts_decorate([
    Index({
        unique: true
    }),
    Column('varchar', {
        length: 256,
        nullable: true
    }),
    _ts_metadata("design:type", Object)
], MiDriveFile.prototype, "accessKey", void 0);
_ts_decorate([
    Index({
        unique: true
    }),
    Column('varchar', {
        length: 256,
        nullable: true
    }),
    _ts_metadata("design:type", Object)
], MiDriveFile.prototype, "thumbnailAccessKey", void 0);
_ts_decorate([
    Index({
        unique: true
    }),
    Column('varchar', {
        length: 256,
        nullable: true
    }),
    _ts_metadata("design:type", Object)
], MiDriveFile.prototype, "webpublicAccessKey", void 0);
_ts_decorate([
    Index(),
    Column('varchar', {
        length: 1024,
        nullable: true,
        comment: 'The URI of the DriveFile. it will be null when the DriveFile is local.'
    }),
    _ts_metadata("design:type", Object)
], MiDriveFile.prototype, "uri", void 0);
_ts_decorate([
    Column('varchar', {
        length: 1024,
        nullable: true
    }),
    _ts_metadata("design:type", Object)
], MiDriveFile.prototype, "src", void 0);
_ts_decorate([
    Index(),
    Column({
        ...id(),
        nullable: true,
        comment: 'The parent folder ID. If null, it means the DriveFile is located in root.'
    }),
    _ts_metadata("design:type", Object)
], MiDriveFile.prototype, "folderId", void 0);
_ts_decorate([
    ManyToOne(()=>MiDriveFolder, {
        onDelete: 'SET NULL'
    }),
    JoinColumn(),
    _ts_metadata("design:type", Object)
], MiDriveFile.prototype, "folder", void 0);
_ts_decorate([
    Index(),
    Column('boolean', {
        default: false,
        comment: 'Whether the DriveFile is NSFW.'
    }),
    _ts_metadata("design:type", Boolean)
], MiDriveFile.prototype, "isSensitive", void 0);
_ts_decorate([
    Index(),
    Column('boolean', {
        default: false,
        comment: 'Whether the DriveFile is NSFW. (predict)'
    }),
    _ts_metadata("design:type", Boolean)
], MiDriveFile.prototype, "maybeSensitive", void 0);
_ts_decorate([
    Index(),
    Column('boolean', {
        default: false
    }),
    _ts_metadata("design:type", Boolean)
], MiDriveFile.prototype, "maybePorn", void 0);
_ts_decorate([
    Index(),
    Column('boolean', {
        default: false,
        comment: 'Whether the DriveFile is direct link to remote server.'
    }),
    _ts_metadata("design:type", Boolean)
], MiDriveFile.prototype, "isLink", void 0);
_ts_decorate([
    Column('jsonb', {
        default: {},
        nullable: true
    }),
    _ts_metadata("design:type", Object)
], MiDriveFile.prototype, "requestHeaders", void 0);
_ts_decorate([
    Column('varchar', {
        length: 128,
        nullable: true
    }),
    _ts_metadata("design:type", Object)
], MiDriveFile.prototype, "requestIp", void 0);
MiDriveFile = _ts_decorate([
    Entity('drive_file'),
    Index([
        'userId',
        'folderId',
        'id'
    ])
], MiDriveFile);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9tb2RlbHMvRHJpdmVGaWxlLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBQcmltYXJ5Q29sdW1uLCBFbnRpdHksIEluZGV4LCBKb2luQ29sdW1uLCBDb2x1bW4sIE1hbnlUb09uZSB9IGZyb20gJ3R5cGVvcm0nO1xuaW1wb3J0IHsgaWQgfSBmcm9tICcuL3V0aWwvaWQuanMnO1xuaW1wb3J0IHsgTWlVc2VyIH0gZnJvbSAnLi9Vc2VyLmpzJztcbmltcG9ydCB7IE1pRHJpdmVGb2xkZXIgfSBmcm9tICcuL0RyaXZlRm9sZGVyLmpzJztcblxuQEVudGl0eSgnZHJpdmVfZmlsZScpXG5ASW5kZXgoWyd1c2VySWQnLCAnZm9sZGVySWQnLCAnaWQnXSlcbmV4cG9ydCBjbGFzcyBNaURyaXZlRmlsZSB7XG5cdEBQcmltYXJ5Q29sdW1uKGlkKCkpXG5cdHB1YmxpYyBpZDogc3RyaW5nO1xuXG5cdEBJbmRleCgpXG5cdEBDb2x1bW4oe1xuXHRcdC4uLmlkKCksXG5cdFx0bnVsbGFibGU6IHRydWUsXG5cdFx0Y29tbWVudDogJ1RoZSBvd25lciBJRC4nLFxuXHR9KVxuXHRwdWJsaWMgdXNlcklkOiBNaVVzZXJbJ2lkJ10gfCBudWxsO1xuXG5cdEBNYW55VG9PbmUoKCkgPT4gTWlVc2VyLCB7XG5cdFx0b25EZWxldGU6ICdTRVQgTlVMTCcsXG5cdH0pXG5cdEBKb2luQ29sdW1uKClcblx0cHVibGljIHVzZXI6IE1pVXNlciB8IG51bGw7XG5cblx0QEluZGV4KClcblx0QENvbHVtbigndmFyY2hhcicsIHtcblx0XHRsZW5ndGg6IDEyOCwgbnVsbGFibGU6IHRydWUsXG5cdFx0Y29tbWVudDogJ1RoZSBob3N0IG9mIG93bmVyLiBJdCB3aWxsIGJlIG51bGwgaWYgdGhlIHVzZXIgaW4gbG9jYWwuJyxcblx0fSlcblx0cHVibGljIHVzZXJIb3N0OiBzdHJpbmcgfCBudWxsO1xuXG5cdEBJbmRleCgpXG5cdEBDb2x1bW4oJ3ZhcmNoYXInLCB7XG5cdFx0bGVuZ3RoOiAzMixcblx0XHRjb21tZW50OiAnVGhlIE1ENSBoYXNoIG9mIHRoZSBEcml2ZUZpbGUuJyxcblx0fSlcblx0cHVibGljIG1kNTogc3RyaW5nO1xuXG5cdEBDb2x1bW4oJ3ZhcmNoYXInLCB7XG5cdFx0bGVuZ3RoOiAyNTYsXG5cdFx0Y29tbWVudDogJ1RoZSBmaWxlIG5hbWUgb2YgdGhlIERyaXZlRmlsZS4nLFxuXHR9KVxuXHRwdWJsaWMgbmFtZTogc3RyaW5nO1xuXG5cdEBJbmRleCgpXG5cdEBDb2x1bW4oJ3ZhcmNoYXInLCB7XG5cdFx0bGVuZ3RoOiAxMjgsXG5cdFx0Y29tbWVudDogJ1RoZSBjb250ZW50IHR5cGUgKE1JTUUpIG9mIHRoZSBEcml2ZUZpbGUuJyxcblx0fSlcblx0cHVibGljIHR5cGU6IHN0cmluZztcblxuXHRAQ29sdW1uKCdpbnRlZ2VyJywge1xuXHRcdGNvbW1lbnQ6ICdUaGUgZmlsZSBzaXplIChieXRlcykgb2YgdGhlIERyaXZlRmlsZS4nLFxuXHR9KVxuXHRwdWJsaWMgc2l6ZTogbnVtYmVyO1xuXG5cdEBDb2x1bW4oJ3ZhcmNoYXInLCB7XG5cdFx0bGVuZ3RoOiA1MTIsIG51bGxhYmxlOiB0cnVlLFxuXHRcdGNvbW1lbnQ6ICdUaGUgY29tbWVudCBvZiB0aGUgRHJpdmVGaWxlLicsXG5cdH0pXG5cdHB1YmxpYyBjb21tZW50OiBzdHJpbmcgfCBudWxsO1xuXG5cdEBDb2x1bW4oJ3ZhcmNoYXInLCB7XG5cdFx0bGVuZ3RoOiAxMjgsIG51bGxhYmxlOiB0cnVlLFxuXHRcdGNvbW1lbnQ6ICdUaGUgQmx1ckhhc2ggc3RyaW5nLicsXG5cdH0pXG5cdHB1YmxpYyBibHVyaGFzaDogc3RyaW5nIHwgbnVsbDtcblxuXHRAQ29sdW1uKCdqc29uYicsIHtcblx0XHRkZWZhdWx0OiB7fSxcblx0XHRjb21tZW50OiAnVGhlIGFueSBwcm9wZXJ0aWVzIG9mIHRoZSBEcml2ZUZpbGUuIEZvciBleGFtcGxlLCBpdCBpbmNsdWRlcyBpbWFnZSB3aWR0aC9oZWlnaHQuJyxcblx0fSlcblx0cHVibGljIHByb3BlcnRpZXM6IHsgd2lkdGg/OiBudW1iZXI7IGhlaWdodD86IG51bWJlcjsgb3JpZW50YXRpb24/OiBudW1iZXI7IGF2Z0NvbG9yPzogc3RyaW5nIH07XG5cblx0QENvbHVtbignYm9vbGVhbicpXG5cdHB1YmxpYyBzdG9yZWRJbnRlcm5hbDogYm9vbGVhbjtcblxuXHRAQ29sdW1uKCd2YXJjaGFyJywge1xuXHRcdGxlbmd0aDogMTAyNCxcblx0XHRjb21tZW50OiAnVGhlIFVSTCBvZiB0aGUgRHJpdmVGaWxlLicsXG5cdH0pXG5cdHB1YmxpYyB1cmw6IHN0cmluZztcblxuXHRAQ29sdW1uKCd2YXJjaGFyJywge1xuXHRcdGxlbmd0aDogNTEyLCBudWxsYWJsZTogdHJ1ZSxcblx0XHRjb21tZW50OiAnVGhlIFVSTCBvZiB0aGUgdGh1bWJuYWlsIG9mIHRoZSBEcml2ZUZpbGUuJyxcblx0fSlcblx0cHVibGljIHRodW1ibmFpbFVybDogc3RyaW5nIHwgbnVsbDtcblxuXHRAQ29sdW1uKCd2YXJjaGFyJywge1xuXHRcdGxlbmd0aDogNTEyLCBudWxsYWJsZTogdHJ1ZSxcblx0XHRjb21tZW50OiAnVGhlIFVSTCBvZiB0aGUgd2VicHVibGljIG9mIHRoZSBEcml2ZUZpbGUuJyxcblx0fSlcblx0cHVibGljIHdlYnB1YmxpY1VybDogc3RyaW5nIHwgbnVsbDtcblxuXHRAQ29sdW1uKCd2YXJjaGFyJywge1xuXHRcdGxlbmd0aDogMTI4LCBudWxsYWJsZTogdHJ1ZSxcblx0fSlcblx0cHVibGljIHdlYnB1YmxpY1R5cGU6IHN0cmluZyB8IG51bGw7XG5cblx0QEluZGV4KHsgdW5pcXVlOiB0cnVlIH0pXG5cdEBDb2x1bW4oJ3ZhcmNoYXInLCB7XG5cdFx0bGVuZ3RoOiAyNTYsIG51bGxhYmxlOiB0cnVlLFxuXHR9KVxuXHRwdWJsaWMgYWNjZXNzS2V5OiBzdHJpbmcgfCBudWxsO1xuXG5cdEBJbmRleCh7IHVuaXF1ZTogdHJ1ZSB9KVxuXHRAQ29sdW1uKCd2YXJjaGFyJywge1xuXHRcdGxlbmd0aDogMjU2LCBudWxsYWJsZTogdHJ1ZSxcblx0fSlcblx0cHVibGljIHRodW1ibmFpbEFjY2Vzc0tleTogc3RyaW5nIHwgbnVsbDtcblxuXHRASW5kZXgoeyB1bmlxdWU6IHRydWUgfSlcblx0QENvbHVtbigndmFyY2hhcicsIHtcblx0XHRsZW5ndGg6IDI1NiwgbnVsbGFibGU6IHRydWUsXG5cdH0pXG5cdHB1YmxpYyB3ZWJwdWJsaWNBY2Nlc3NLZXk6IHN0cmluZyB8IG51bGw7XG5cblx0QEluZGV4KClcblx0QENvbHVtbigndmFyY2hhcicsIHtcblx0XHRsZW5ndGg6IDEwMjQsIG51bGxhYmxlOiB0cnVlLFxuXHRcdGNvbW1lbnQ6ICdUaGUgVVJJIG9mIHRoZSBEcml2ZUZpbGUuIGl0IHdpbGwgYmUgbnVsbCB3aGVuIHRoZSBEcml2ZUZpbGUgaXMgbG9jYWwuJyxcblx0fSlcblx0cHVibGljIHVyaTogc3RyaW5nIHwgbnVsbDtcblxuXHRAQ29sdW1uKCd2YXJjaGFyJywge1xuXHRcdGxlbmd0aDogMTAyNCwgbnVsbGFibGU6IHRydWUsXG5cdH0pXG5cdHB1YmxpYyBzcmM6IHN0cmluZyB8IG51bGw7XG5cblx0QEluZGV4KClcblx0QENvbHVtbih7XG5cdFx0Li4uaWQoKSxcblx0XHRudWxsYWJsZTogdHJ1ZSxcblx0XHRjb21tZW50OiAnVGhlIHBhcmVudCBmb2xkZXIgSUQuIElmIG51bGwsIGl0IG1lYW5zIHRoZSBEcml2ZUZpbGUgaXMgbG9jYXRlZCBpbiByb290LicsXG5cdH0pXG5cdHB1YmxpYyBmb2xkZXJJZDogTWlEcml2ZUZvbGRlclsnaWQnXSB8IG51bGw7XG5cblx0QE1hbnlUb09uZSgoKSA9PiBNaURyaXZlRm9sZGVyLCB7XG5cdFx0b25EZWxldGU6ICdTRVQgTlVMTCcsXG5cdH0pXG5cdEBKb2luQ29sdW1uKClcblx0cHVibGljIGZvbGRlcjogTWlEcml2ZUZvbGRlciB8IG51bGw7XG5cblx0QEluZGV4KClcblx0QENvbHVtbignYm9vbGVhbicsIHtcblx0XHRkZWZhdWx0OiBmYWxzZSxcblx0XHRjb21tZW50OiAnV2hldGhlciB0aGUgRHJpdmVGaWxlIGlzIE5TRlcuJyxcblx0fSlcblx0cHVibGljIGlzU2Vuc2l0aXZlOiBib29sZWFuO1xuXG5cdEBJbmRleCgpXG5cdEBDb2x1bW4oJ2Jvb2xlYW4nLCB7XG5cdFx0ZGVmYXVsdDogZmFsc2UsXG5cdFx0Y29tbWVudDogJ1doZXRoZXIgdGhlIERyaXZlRmlsZSBpcyBOU0ZXLiAocHJlZGljdCknLFxuXHR9KVxuXHRwdWJsaWMgbWF5YmVTZW5zaXRpdmU6IGJvb2xlYW47XG5cblx0QEluZGV4KClcblx0QENvbHVtbignYm9vbGVhbicsIHtcblx0XHRkZWZhdWx0OiBmYWxzZSxcblx0fSlcblx0cHVibGljIG1heWJlUG9ybjogYm9vbGVhbjtcblxuXHQvKipcblx0ICog5aSW6YOo44GuKOS/oemgvOOBleOCjOOBpuOBhOOBquOBhClVUkzjgbjjga7nm7Tjg6rjg7Pjgq/jgYvlkKbjgYtcblx0ICovXG5cdEBJbmRleCgpXG5cdEBDb2x1bW4oJ2Jvb2xlYW4nLCB7XG5cdFx0ZGVmYXVsdDogZmFsc2UsXG5cdFx0Y29tbWVudDogJ1doZXRoZXIgdGhlIERyaXZlRmlsZSBpcyBkaXJlY3QgbGluayB0byByZW1vdGUgc2VydmVyLicsXG5cdH0pXG5cdHB1YmxpYyBpc0xpbms6IGJvb2xlYW47XG5cblx0QENvbHVtbignanNvbmInLCB7XG5cdFx0ZGVmYXVsdDoge30sXG5cdFx0bnVsbGFibGU6IHRydWUsXG5cdH0pXG5cdHB1YmxpYyByZXF1ZXN0SGVhZGVyczogUmVjb3JkPHN0cmluZywgc3RyaW5nPiB8IG51bGw7XG5cblx0QENvbHVtbigndmFyY2hhcicsIHtcblx0XHRsZW5ndGg6IDEyOCwgbnVsbGFibGU6IHRydWUsXG5cdH0pXG5cdHB1YmxpYyByZXF1ZXN0SXA6IHN0cmluZyB8IG51bGw7XG59XG4iXSwibmFtZXMiOlsiUHJpbWFyeUNvbHVtbiIsIkVudGl0eSIsIkluZGV4IiwiSm9pbkNvbHVtbiIsIkNvbHVtbiIsIk1hbnlUb09uZSIsImlkIiwiTWlVc2VyIiwiTWlEcml2ZUZvbGRlciIsIk1pRHJpdmVGaWxlIiwidXNlcklkIiwidXNlciIsInVzZXJIb3N0IiwibWQ1IiwibmFtZSIsInR5cGUiLCJzaXplIiwiY29tbWVudCIsImJsdXJoYXNoIiwicHJvcGVydGllcyIsInN0b3JlZEludGVybmFsIiwidXJsIiwidGh1bWJuYWlsVXJsIiwid2VicHVibGljVXJsIiwid2VicHVibGljVHlwZSIsImFjY2Vzc0tleSIsInRodW1ibmFpbEFjY2Vzc0tleSIsIndlYnB1YmxpY0FjY2Vzc0tleSIsInVyaSIsInNyYyIsImZvbGRlcklkIiwiZm9sZGVyIiwiaXNTZW5zaXRpdmUiLCJtYXliZVNlbnNpdGl2ZSIsIm1heWJlUG9ybiIsImlzTGluayIsInJlcXVlc3RIZWFkZXJzIiwicmVxdWVzdElwIiwibnVsbGFibGUiLCJvbkRlbGV0ZSIsImxlbmd0aCIsImRlZmF1bHQiLCJ1bmlxdWUiXSwibWFwcGluZ3MiOiI7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLGFBQWEsRUFBRUMsTUFBTSxFQUFFQyxLQUFLLEVBQUVDLFVBQVUsRUFBRUMsTUFBTSxFQUFFQyxTQUFTLFFBQVEsVUFBVTtBQUN0RixTQUFTQyxFQUFFLFFBQVEsZUFBZTtBQUNsQyxTQUFTQyxNQUFNLFFBQVEsWUFBWTtBQUNuQyxTQUFTQyxhQUFhLFFBQVEsbUJBQW1CO0FBSWpELE9BQU8sTUFBTUM7SUFFTEgsR0FBVztJQVFYSSxPQUE0QjtJQU01QkMsS0FBb0I7SUFPcEJDLFNBQXdCO0lBT3hCQyxJQUFZO0lBTVpDLEtBQWE7SUFPYkMsS0FBYTtJQUtiQyxLQUFhO0lBTWJDLFFBQXVCO0lBTXZCQyxTQUF3QjtJQU14QkMsV0FBeUY7SUFHekZDLGVBQXdCO0lBTXhCQyxJQUFZO0lBTVpDLGFBQTRCO0lBTTVCQyxhQUE0QjtJQUs1QkMsY0FBNkI7SUFNN0JDLFVBQXlCO0lBTXpCQyxtQkFBa0M7SUFNbENDLG1CQUFrQztJQU9sQ0MsSUFBbUI7SUFLbkJDLElBQW1CO0lBUW5CQyxTQUFxQztJQU1yQ0MsT0FBNkI7SUFPN0JDLFlBQXFCO0lBT3JCQyxlQUF3QjtJQU14QkMsVUFBbUI7SUFFMUI7O0VBRUMsR0FDRCxBQUtPQyxPQUFnQjtJQU1oQkMsZUFBOEM7SUFLOUNDLFVBQXlCO0FBQ2pDOzs7Ozs7OztRQTVLRSxHQUFHL0IsSUFBSTtRQUNQZ0MsVUFBVTtRQUNWckIsU0FBUzs7Ozs7a0JBSU9WO1FBQ2hCZ0MsVUFBVTs7Ozs7Ozs7UUFPVkMsUUFBUTtRQUFLRixVQUFVO1FBQ3ZCckIsU0FBUzs7Ozs7OztRQU1UdUIsUUFBUTtRQUNSdkIsU0FBUzs7Ozs7O1FBS1R1QixRQUFRO1FBQ1J2QixTQUFTOzs7Ozs7O1FBTVR1QixRQUFRO1FBQ1J2QixTQUFTOzs7Ozs7UUFLVEEsU0FBUzs7Ozs7O1FBS1R1QixRQUFRO1FBQUtGLFVBQVU7UUFDdkJyQixTQUFTOzs7Ozs7UUFLVHVCLFFBQVE7UUFBS0YsVUFBVTtRQUN2QnJCLFNBQVM7Ozs7OztRQUtUd0IsU0FBUyxDQUFDO1FBQ1Z4QixTQUFTOzs7Ozs7Ozs7O1FBUVR1QixRQUFRO1FBQ1J2QixTQUFTOzs7Ozs7UUFLVHVCLFFBQVE7UUFBS0YsVUFBVTtRQUN2QnJCLFNBQVM7Ozs7OztRQUtUdUIsUUFBUTtRQUFLRixVQUFVO1FBQ3ZCckIsU0FBUzs7Ozs7O1FBS1R1QixRQUFRO1FBQUtGLFVBQVU7Ozs7OztRQUlmSSxRQUFROzs7UUFFaEJGLFFBQVE7UUFBS0YsVUFBVTs7Ozs7O1FBSWZJLFFBQVE7OztRQUVoQkYsUUFBUTtRQUFLRixVQUFVOzs7Ozs7UUFJZkksUUFBUTs7O1FBRWhCRixRQUFRO1FBQUtGLFVBQVU7Ozs7Ozs7UUFNdkJFLFFBQVE7UUFBTUYsVUFBVTtRQUN4QnJCLFNBQVM7Ozs7OztRQUtUdUIsUUFBUTtRQUFNRixVQUFVOzs7Ozs7O1FBTXhCLEdBQUdoQyxJQUFJO1FBQ1BnQyxVQUFVO1FBQ1ZyQixTQUFTOzs7OztrQkFJT1Q7UUFDaEIrQixVQUFVOzs7Ozs7OztRQU9WRSxTQUFTO1FBQ1R4QixTQUFTOzs7Ozs7O1FBTVR3QixTQUFTO1FBQ1R4QixTQUFTOzs7Ozs7O1FBTVR3QixTQUFTOzs7Ozs7O1FBU1RBLFNBQVM7UUFDVHhCLFNBQVM7Ozs7OztRQUtUd0IsU0FBUyxDQUFDO1FBQ1ZILFVBQVU7Ozs7OztRQUtWRSxRQUFRO1FBQUtGLFVBQVU7Ozs7Ozs7UUFoTGpCO1FBQVU7UUFBWSJ9