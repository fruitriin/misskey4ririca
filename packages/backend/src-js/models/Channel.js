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
import { MiDriveFile } from "./DriveFile.js";
export class MiChannel {
    id;
    lastNotedAt;
    userId;
    user;
    name;
    description;
    bannerId;
    banner;
    pinnedNoteIds;
    color;
    isArchived;
    notesCount;
    usersCount;
    isSensitive;
    allowRenoteToExternal;
}
_ts_decorate([
    PrimaryColumn(id()),
    _ts_metadata("design:type", String)
], MiChannel.prototype, "id", void 0);
_ts_decorate([
    Index(),
    Column('timestamp with time zone', {
        nullable: true
    }),
    _ts_metadata("design:type", Object)
], MiChannel.prototype, "lastNotedAt", void 0);
_ts_decorate([
    Index(),
    Column({
        ...id(),
        nullable: true,
        comment: 'The owner ID.'
    }),
    _ts_metadata("design:type", Object)
], MiChannel.prototype, "userId", void 0);
_ts_decorate([
    ManyToOne(()=>MiUser, {
        onDelete: 'SET NULL'
    }),
    JoinColumn(),
    _ts_metadata("design:type", Object)
], MiChannel.prototype, "user", void 0);
_ts_decorate([
    Column('varchar', {
        length: 128,
        comment: 'The name of the Channel.'
    }),
    _ts_metadata("design:type", String)
], MiChannel.prototype, "name", void 0);
_ts_decorate([
    Column('varchar', {
        length: 2048,
        nullable: true,
        comment: 'The description of the Channel.'
    }),
    _ts_metadata("design:type", Object)
], MiChannel.prototype, "description", void 0);
_ts_decorate([
    Column({
        ...id(),
        nullable: true,
        comment: 'The ID of banner Channel.'
    }),
    _ts_metadata("design:type", Object)
], MiChannel.prototype, "bannerId", void 0);
_ts_decorate([
    ManyToOne(()=>MiDriveFile, {
        onDelete: 'SET NULL'
    }),
    JoinColumn(),
    _ts_metadata("design:type", Object)
], MiChannel.prototype, "banner", void 0);
_ts_decorate([
    Column('varchar', {
        array: true,
        length: 128,
        default: '{}'
    }),
    _ts_metadata("design:type", Array)
], MiChannel.prototype, "pinnedNoteIds", void 0);
_ts_decorate([
    Column('varchar', {
        length: 16,
        default: '#86b300'
    }),
    _ts_metadata("design:type", String)
], MiChannel.prototype, "color", void 0);
_ts_decorate([
    Index(),
    Column('boolean', {
        default: false
    }),
    _ts_metadata("design:type", Boolean)
], MiChannel.prototype, "isArchived", void 0);
_ts_decorate([
    Index(),
    Column('integer', {
        default: 0,
        comment: 'The count of notes.'
    }),
    _ts_metadata("design:type", Number)
], MiChannel.prototype, "notesCount", void 0);
_ts_decorate([
    Index(),
    Column('integer', {
        default: 0,
        comment: 'The count of users.'
    }),
    _ts_metadata("design:type", Number)
], MiChannel.prototype, "usersCount", void 0);
_ts_decorate([
    Column('boolean', {
        default: false
    }),
    _ts_metadata("design:type", Boolean)
], MiChannel.prototype, "isSensitive", void 0);
_ts_decorate([
    Column('boolean', {
        default: true
    }),
    _ts_metadata("design:type", Boolean)
], MiChannel.prototype, "allowRenoteToExternal", void 0);
MiChannel = _ts_decorate([
    Entity('channel')
], MiChannel);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9tb2RlbHMvQ2hhbm5lbC50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgUHJpbWFyeUNvbHVtbiwgRW50aXR5LCBJbmRleCwgSm9pbkNvbHVtbiwgQ29sdW1uLCBNYW55VG9PbmUgfSBmcm9tICd0eXBlb3JtJztcbmltcG9ydCB7IGlkIH0gZnJvbSAnLi91dGlsL2lkLmpzJztcbmltcG9ydCB7IE1pVXNlciB9IGZyb20gJy4vVXNlci5qcyc7XG5pbXBvcnQgeyBNaURyaXZlRmlsZSB9IGZyb20gJy4vRHJpdmVGaWxlLmpzJztcblxuQEVudGl0eSgnY2hhbm5lbCcpXG5leHBvcnQgY2xhc3MgTWlDaGFubmVsIHtcblx0QFByaW1hcnlDb2x1bW4oaWQoKSlcblx0cHVibGljIGlkOiBzdHJpbmc7XG5cblx0QEluZGV4KClcblx0QENvbHVtbigndGltZXN0YW1wIHdpdGggdGltZSB6b25lJywge1xuXHRcdG51bGxhYmxlOiB0cnVlLFxuXHR9KVxuXHRwdWJsaWMgbGFzdE5vdGVkQXQ6IERhdGUgfCBudWxsO1xuXG5cdEBJbmRleCgpXG5cdEBDb2x1bW4oe1xuXHRcdC4uLmlkKCksXG5cdFx0bnVsbGFibGU6IHRydWUsXG5cdFx0Y29tbWVudDogJ1RoZSBvd25lciBJRC4nLFxuXHR9KVxuXHRwdWJsaWMgdXNlcklkOiBNaVVzZXJbJ2lkJ10gfCBudWxsO1xuXG5cdEBNYW55VG9PbmUoKCkgPT4gTWlVc2VyLCB7XG5cdFx0b25EZWxldGU6ICdTRVQgTlVMTCcsXG5cdH0pXG5cdEBKb2luQ29sdW1uKClcblx0cHVibGljIHVzZXI6IE1pVXNlciB8IG51bGw7XG5cblx0QENvbHVtbigndmFyY2hhcicsIHtcblx0XHRsZW5ndGg6IDEyOCxcblx0XHRjb21tZW50OiAnVGhlIG5hbWUgb2YgdGhlIENoYW5uZWwuJyxcblx0fSlcblx0cHVibGljIG5hbWU6IHN0cmluZztcblxuXHRAQ29sdW1uKCd2YXJjaGFyJywge1xuXHRcdGxlbmd0aDogMjA0OCwgbnVsbGFibGU6IHRydWUsXG5cdFx0Y29tbWVudDogJ1RoZSBkZXNjcmlwdGlvbiBvZiB0aGUgQ2hhbm5lbC4nLFxuXHR9KVxuXHRwdWJsaWMgZGVzY3JpcHRpb246IHN0cmluZyB8IG51bGw7XG5cblx0QENvbHVtbih7XG5cdFx0Li4uaWQoKSxcblx0XHRudWxsYWJsZTogdHJ1ZSxcblx0XHRjb21tZW50OiAnVGhlIElEIG9mIGJhbm5lciBDaGFubmVsLicsXG5cdH0pXG5cdHB1YmxpYyBiYW5uZXJJZDogTWlEcml2ZUZpbGVbJ2lkJ10gfCBudWxsO1xuXG5cdEBNYW55VG9PbmUoKCkgPT4gTWlEcml2ZUZpbGUsIHtcblx0XHRvbkRlbGV0ZTogJ1NFVCBOVUxMJyxcblx0fSlcblx0QEpvaW5Db2x1bW4oKVxuXHRwdWJsaWMgYmFubmVyOiBNaURyaXZlRmlsZSB8IG51bGw7XG5cblx0QENvbHVtbigndmFyY2hhcicsIHtcblx0XHRhcnJheTogdHJ1ZSwgbGVuZ3RoOiAxMjgsIGRlZmF1bHQ6ICd7fScsXG5cdH0pXG5cdHB1YmxpYyBwaW5uZWROb3RlSWRzOiBzdHJpbmdbXTtcblxuXHRAQ29sdW1uKCd2YXJjaGFyJywge1xuXHRcdGxlbmd0aDogMTYsXG5cdFx0ZGVmYXVsdDogJyM4NmIzMDAnLFxuXHR9KVxuXHRwdWJsaWMgY29sb3I6IHN0cmluZztcblxuXHRASW5kZXgoKVxuXHRAQ29sdW1uKCdib29sZWFuJywge1xuXHRcdGRlZmF1bHQ6IGZhbHNlLFxuXHR9KVxuXHRwdWJsaWMgaXNBcmNoaXZlZDogYm9vbGVhbjtcblxuXHRASW5kZXgoKVxuXHRAQ29sdW1uKCdpbnRlZ2VyJywge1xuXHRcdGRlZmF1bHQ6IDAsXG5cdFx0Y29tbWVudDogJ1RoZSBjb3VudCBvZiBub3Rlcy4nLFxuXHR9KVxuXHRwdWJsaWMgbm90ZXNDb3VudDogbnVtYmVyO1xuXG5cdEBJbmRleCgpXG5cdEBDb2x1bW4oJ2ludGVnZXInLCB7XG5cdFx0ZGVmYXVsdDogMCxcblx0XHRjb21tZW50OiAnVGhlIGNvdW50IG9mIHVzZXJzLicsXG5cdH0pXG5cdHB1YmxpYyB1c2Vyc0NvdW50OiBudW1iZXI7XG5cblx0QENvbHVtbignYm9vbGVhbicsIHtcblx0XHRkZWZhdWx0OiBmYWxzZSxcblx0fSlcblx0cHVibGljIGlzU2Vuc2l0aXZlOiBib29sZWFuO1xuXG5cdEBDb2x1bW4oJ2Jvb2xlYW4nLCB7XG5cdFx0ZGVmYXVsdDogdHJ1ZSxcblx0fSlcblx0cHVibGljIGFsbG93UmVub3RlVG9FeHRlcm5hbDogYm9vbGVhbjtcbn1cbiJdLCJuYW1lcyI6WyJQcmltYXJ5Q29sdW1uIiwiRW50aXR5IiwiSW5kZXgiLCJKb2luQ29sdW1uIiwiQ29sdW1uIiwiTWFueVRvT25lIiwiaWQiLCJNaVVzZXIiLCJNaURyaXZlRmlsZSIsIk1pQ2hhbm5lbCIsImxhc3ROb3RlZEF0IiwidXNlcklkIiwidXNlciIsIm5hbWUiLCJkZXNjcmlwdGlvbiIsImJhbm5lcklkIiwiYmFubmVyIiwicGlubmVkTm90ZUlkcyIsImNvbG9yIiwiaXNBcmNoaXZlZCIsIm5vdGVzQ291bnQiLCJ1c2Vyc0NvdW50IiwiaXNTZW5zaXRpdmUiLCJhbGxvd1Jlbm90ZVRvRXh0ZXJuYWwiLCJudWxsYWJsZSIsImNvbW1lbnQiLCJvbkRlbGV0ZSIsImxlbmd0aCIsImFycmF5IiwiZGVmYXVsdCJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBU0EsYUFBYSxFQUFFQyxNQUFNLEVBQUVDLEtBQUssRUFBRUMsVUFBVSxFQUFFQyxNQUFNLEVBQUVDLFNBQVMsUUFBUSxVQUFVO0FBQ3RGLFNBQVNDLEVBQUUsUUFBUSxlQUFlO0FBQ2xDLFNBQVNDLE1BQU0sUUFBUSxZQUFZO0FBQ25DLFNBQVNDLFdBQVcsUUFBUSxpQkFBaUI7QUFHN0MsT0FBTyxNQUFNQztJQUVMSCxHQUFXO0lBTVhJLFlBQXlCO0lBUXpCQyxPQUE0QjtJQU01QkMsS0FBb0I7SUFNcEJDLEtBQWE7SUFNYkMsWUFBMkI7SUFPM0JDLFNBQW1DO0lBTW5DQyxPQUEyQjtJQUszQkMsY0FBd0I7SUFNeEJDLE1BQWM7SUFNZEMsV0FBb0I7SUFPcEJDLFdBQW1CO0lBT25CQyxXQUFtQjtJQUtuQkMsWUFBcUI7SUFLckJDLHNCQUErQjtBQUN2Qzs7Ozs7Ozs7UUFuRkVDLFVBQVU7Ozs7Ozs7UUFNVixHQUFHbEIsSUFBSTtRQUNQa0IsVUFBVTtRQUNWQyxTQUFTOzs7OztrQkFJT2xCO1FBQ2hCbUIsVUFBVTs7Ozs7OztRQU1WQyxRQUFRO1FBQ1JGLFNBQVM7Ozs7OztRQUtURSxRQUFRO1FBQU1ILFVBQVU7UUFDeEJDLFNBQVM7Ozs7OztRQUtULEdBQUduQixJQUFJO1FBQ1BrQixVQUFVO1FBQ1ZDLFNBQVM7Ozs7O2tCQUlPakI7UUFDaEJrQixVQUFVOzs7Ozs7O1FBTVZFLE9BQU87UUFBTUQsUUFBUTtRQUFLRSxTQUFTOzs7Ozs7UUFLbkNGLFFBQVE7UUFDUkUsU0FBUzs7Ozs7OztRQU1UQSxTQUFTOzs7Ozs7O1FBTVRBLFNBQVM7UUFDVEosU0FBUzs7Ozs7OztRQU1USSxTQUFTO1FBQ1RKLFNBQVM7Ozs7OztRQUtUSSxTQUFTOzs7Ozs7UUFLVEEsU0FBUyJ9