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
export const webhookEventTypes = [
    'mention',
    'unfollow',
    'follow',
    'followed',
    'note',
    'reply',
    'renote',
    'reaction'
];
export class MiWebhook {
    id;
    userId;
    user;
    name;
    on;
    url;
    secret;
    active;
    /**
	 * 直近のリクエスト送信日時
	 */ latestSentAt;
    /**
	 * 直近のリクエスト送信時のHTTPステータスコード
	 */ latestStatus;
}
_ts_decorate([
    PrimaryColumn(id()),
    _ts_metadata("design:type", String)
], MiWebhook.prototype, "id", void 0);
_ts_decorate([
    Index(),
    Column({
        ...id(),
        comment: 'The owner ID.'
    }),
    _ts_metadata("design:type", Object)
], MiWebhook.prototype, "userId", void 0);
_ts_decorate([
    ManyToOne(()=>MiUser, {
        onDelete: 'CASCADE'
    }),
    JoinColumn(),
    _ts_metadata("design:type", Object)
], MiWebhook.prototype, "user", void 0);
_ts_decorate([
    Column('varchar', {
        length: 128,
        comment: 'The name of the Antenna.'
    }),
    _ts_metadata("design:type", String)
], MiWebhook.prototype, "name", void 0);
_ts_decorate([
    Index(),
    Column('varchar', {
        length: 128,
        array: true,
        default: '{}'
    }),
    _ts_metadata("design:type", Array)
], MiWebhook.prototype, "on", void 0);
_ts_decorate([
    Column('varchar', {
        length: 1024
    }),
    _ts_metadata("design:type", String)
], MiWebhook.prototype, "url", void 0);
_ts_decorate([
    Column('varchar', {
        length: 1024
    }),
    _ts_metadata("design:type", String)
], MiWebhook.prototype, "secret", void 0);
_ts_decorate([
    Index(),
    Column('boolean', {
        default: true
    }),
    _ts_metadata("design:type", Boolean)
], MiWebhook.prototype, "active", void 0);
_ts_decorate([
    Column('timestamp with time zone', {
        nullable: true
    }),
    _ts_metadata("design:type", Object)
], MiWebhook.prototype, "latestSentAt", void 0);
_ts_decorate([
    Column('integer', {
        nullable: true
    }),
    _ts_metadata("design:type", Object)
], MiWebhook.prototype, "latestStatus", void 0);
MiWebhook = _ts_decorate([
    Entity('webhook')
], MiWebhook);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9tb2RlbHMvV2ViaG9vay50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgUHJpbWFyeUNvbHVtbiwgRW50aXR5LCBJbmRleCwgSm9pbkNvbHVtbiwgQ29sdW1uLCBNYW55VG9PbmUgfSBmcm9tICd0eXBlb3JtJztcbmltcG9ydCB7IGlkIH0gZnJvbSAnLi91dGlsL2lkLmpzJztcbmltcG9ydCB7IE1pVXNlciB9IGZyb20gJy4vVXNlci5qcyc7XG5cbmV4cG9ydCBjb25zdCB3ZWJob29rRXZlbnRUeXBlcyA9IFsnbWVudGlvbicsICd1bmZvbGxvdycsICdmb2xsb3cnLCAnZm9sbG93ZWQnLCAnbm90ZScsICdyZXBseScsICdyZW5vdGUnLCAncmVhY3Rpb24nXSBhcyBjb25zdDtcbmV4cG9ydCB0eXBlIFdlYmhvb2tFdmVudFR5cGVzID0gdHlwZW9mIHdlYmhvb2tFdmVudFR5cGVzW251bWJlcl07XG5cbkBFbnRpdHkoJ3dlYmhvb2snKVxuZXhwb3J0IGNsYXNzIE1pV2ViaG9vayB7XG5cdEBQcmltYXJ5Q29sdW1uKGlkKCkpXG5cdHB1YmxpYyBpZDogc3RyaW5nO1xuXG5cdEBJbmRleCgpXG5cdEBDb2x1bW4oe1xuXHRcdC4uLmlkKCksXG5cdFx0Y29tbWVudDogJ1RoZSBvd25lciBJRC4nLFxuXHR9KVxuXHRwdWJsaWMgdXNlcklkOiBNaVVzZXJbJ2lkJ107XG5cblx0QE1hbnlUb09uZSgoKSA9PiBNaVVzZXIsIHtcblx0XHRvbkRlbGV0ZTogJ0NBU0NBREUnLFxuXHR9KVxuXHRASm9pbkNvbHVtbigpXG5cdHB1YmxpYyB1c2VyOiBNaVVzZXIgfCBudWxsO1xuXG5cdEBDb2x1bW4oJ3ZhcmNoYXInLCB7XG5cdFx0bGVuZ3RoOiAxMjgsXG5cdFx0Y29tbWVudDogJ1RoZSBuYW1lIG9mIHRoZSBBbnRlbm5hLicsXG5cdH0pXG5cdHB1YmxpYyBuYW1lOiBzdHJpbmc7XG5cblx0QEluZGV4KClcblx0QENvbHVtbigndmFyY2hhcicsIHtcblx0XHRsZW5ndGg6IDEyOCwgYXJyYXk6IHRydWUsIGRlZmF1bHQ6ICd7fScsXG5cdH0pXG5cdHB1YmxpYyBvbjogKHR5cGVvZiB3ZWJob29rRXZlbnRUeXBlcylbbnVtYmVyXVtdO1xuXG5cdEBDb2x1bW4oJ3ZhcmNoYXInLCB7XG5cdFx0bGVuZ3RoOiAxMDI0LFxuXHR9KVxuXHRwdWJsaWMgdXJsOiBzdHJpbmc7XG5cblx0QENvbHVtbigndmFyY2hhcicsIHtcblx0XHRsZW5ndGg6IDEwMjQsXG5cdH0pXG5cdHB1YmxpYyBzZWNyZXQ6IHN0cmluZztcblxuXHRASW5kZXgoKVxuXHRAQ29sdW1uKCdib29sZWFuJywge1xuXHRcdGRlZmF1bHQ6IHRydWUsXG5cdH0pXG5cdHB1YmxpYyBhY3RpdmU6IGJvb2xlYW47XG5cblx0LyoqXG5cdCAqIOebtOi/keOBruODquOCr+OCqOOCueODiOmAgeS/oeaXpeaZglxuXHQgKi9cblx0QENvbHVtbigndGltZXN0YW1wIHdpdGggdGltZSB6b25lJywge1xuXHRcdG51bGxhYmxlOiB0cnVlLFxuXHR9KVxuXHRwdWJsaWMgbGF0ZXN0U2VudEF0OiBEYXRlIHwgbnVsbDtcblxuXHQvKipcblx0ICog55u06L+R44Gu44Oq44Kv44Ko44K544OI6YCB5L+h5pmC44GuSFRUUOOCueODhuODvOOCv+OCueOCs+ODvOODiVxuXHQgKi9cblx0QENvbHVtbignaW50ZWdlcicsIHtcblx0XHRudWxsYWJsZTogdHJ1ZSxcblx0fSlcblx0cHVibGljIGxhdGVzdFN0YXR1czogbnVtYmVyIHwgbnVsbDtcbn1cbiJdLCJuYW1lcyI6WyJQcmltYXJ5Q29sdW1uIiwiRW50aXR5IiwiSW5kZXgiLCJKb2luQ29sdW1uIiwiQ29sdW1uIiwiTWFueVRvT25lIiwiaWQiLCJNaVVzZXIiLCJ3ZWJob29rRXZlbnRUeXBlcyIsIk1pV2ViaG9vayIsInVzZXJJZCIsInVzZXIiLCJuYW1lIiwib24iLCJ1cmwiLCJzZWNyZXQiLCJhY3RpdmUiLCJsYXRlc3RTZW50QXQiLCJsYXRlc3RTdGF0dXMiLCJjb21tZW50Iiwib25EZWxldGUiLCJsZW5ndGgiLCJhcnJheSIsImRlZmF1bHQiLCJudWxsYWJsZSJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBU0EsYUFBYSxFQUFFQyxNQUFNLEVBQUVDLEtBQUssRUFBRUMsVUFBVSxFQUFFQyxNQUFNLEVBQUVDLFNBQVMsUUFBUSxVQUFVO0FBQ3RGLFNBQVNDLEVBQUUsUUFBUSxlQUFlO0FBQ2xDLFNBQVNDLE1BQU0sUUFBUSxZQUFZO0FBRW5DLE9BQU8sTUFBTUMsb0JBQW9CO0lBQUM7SUFBVztJQUFZO0lBQVU7SUFBWTtJQUFRO0lBQVM7SUFBVTtDQUFXLENBQVU7QUFJL0gsT0FBTyxNQUFNQztJQUVMSCxHQUFXO0lBT1hJLE9BQXFCO0lBTXJCQyxLQUFvQjtJQU1wQkMsS0FBYTtJQU1iQyxHQUF5QztJQUt6Q0MsSUFBWTtJQUtaQyxPQUFlO0lBTWZDLE9BQWdCO0lBRXZCOztFQUVDLEdBQ0QsQUFHT0MsYUFBMEI7SUFFakM7O0VBRUMsR0FDRCxBQUdPQyxhQUE0QjtBQUNwQzs7Ozs7Ozs7UUF0REUsR0FBR1osSUFBSTtRQUNQYSxTQUFTOzs7OztrQkFJT1o7UUFDaEJhLFVBQVU7Ozs7Ozs7UUFNVkMsUUFBUTtRQUNSRixTQUFTOzs7Ozs7O1FBTVRFLFFBQVE7UUFBS0MsT0FBTztRQUFNQyxTQUFTOzs7Ozs7UUFLbkNGLFFBQVE7Ozs7OztRQUtSQSxRQUFROzs7Ozs7O1FBTVJFLFNBQVM7Ozs7OztRQVFUQyxVQUFVOzs7Ozs7UUFRVkEsVUFBVSJ9