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
 */ import { PrimaryColumn, Entity, Index, Column } from "typeorm";
import { id } from "./util/id.js";
export class MiEmoji {
    id;
    updatedAt;
    name;
    host;
    category;
    originalUrl;
    publicUrl;
    uri;
    // publicUrlの方のtypeが入る
    type;
    aliases;
    license;
    localOnly;
    isSensitive;
    // TODO: 定期ジョブで存在しなくなったロールIDを除去するようにする
    roleIdsThatCanBeUsedThisEmojiAsReaction;
}
_ts_decorate([
    PrimaryColumn(id()),
    _ts_metadata("design:type", String)
], MiEmoji.prototype, "id", void 0);
_ts_decorate([
    Column('timestamp with time zone', {
        nullable: true
    }),
    _ts_metadata("design:type", Object)
], MiEmoji.prototype, "updatedAt", void 0);
_ts_decorate([
    Index(),
    Column('varchar', {
        length: 128
    }),
    _ts_metadata("design:type", String)
], MiEmoji.prototype, "name", void 0);
_ts_decorate([
    Index(),
    Column('varchar', {
        length: 128,
        nullable: true
    }),
    _ts_metadata("design:type", Object)
], MiEmoji.prototype, "host", void 0);
_ts_decorate([
    Column('varchar', {
        length: 128,
        nullable: true
    }),
    Index('IDX_EMOJI_CATEGORY'),
    _ts_metadata("design:type", Object)
], MiEmoji.prototype, "category", void 0);
_ts_decorate([
    Column('varchar', {
        length: 512
    }),
    _ts_metadata("design:type", String)
], MiEmoji.prototype, "originalUrl", void 0);
_ts_decorate([
    Column('varchar', {
        length: 512,
        default: ''
    }),
    _ts_metadata("design:type", String)
], MiEmoji.prototype, "publicUrl", void 0);
_ts_decorate([
    Column('varchar', {
        length: 512,
        nullable: true
    }),
    _ts_metadata("design:type", Object)
], MiEmoji.prototype, "uri", void 0);
_ts_decorate([
    Column('varchar', {
        length: 64,
        nullable: true
    }),
    _ts_metadata("design:type", Object)
], MiEmoji.prototype, "type", void 0);
_ts_decorate([
    Column('varchar', {
        array: true,
        length: 128,
        default: '{}'
    }),
    _ts_metadata("design:type", Array)
], MiEmoji.prototype, "aliases", void 0);
_ts_decorate([
    Column('varchar', {
        length: 1024,
        nullable: true
    }),
    _ts_metadata("design:type", Object)
], MiEmoji.prototype, "license", void 0);
_ts_decorate([
    Column('boolean', {
        default: false
    }),
    _ts_metadata("design:type", Boolean)
], MiEmoji.prototype, "localOnly", void 0);
_ts_decorate([
    Column('boolean', {
        default: false
    }),
    _ts_metadata("design:type", Boolean)
], MiEmoji.prototype, "isSensitive", void 0);
_ts_decorate([
    Column('varchar', {
        array: true,
        length: 128,
        default: '{}'
    }),
    _ts_metadata("design:type", Array)
], MiEmoji.prototype, "roleIdsThatCanBeUsedThisEmojiAsReaction", void 0);
MiEmoji = _ts_decorate([
    Entity('emoji'),
    Index([
        'name',
        'host'
    ], {
        unique: true
    }),
    Index('IDX_EMOJI_ROLE_IDS', {
        synchronize: false
    })
], MiEmoji);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9tb2RlbHMvRW1vamkudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IFByaW1hcnlDb2x1bW4sIEVudGl0eSwgSW5kZXgsIENvbHVtbiB9IGZyb20gJ3R5cGVvcm0nO1xuaW1wb3J0IHsgaWQgfSBmcm9tICcuL3V0aWwvaWQuanMnO1xuXG5ARW50aXR5KCdlbW9qaScpXG5ASW5kZXgoWyduYW1lJywgJ2hvc3QnXSwgeyB1bmlxdWU6IHRydWUgfSlcbkBJbmRleCgnSURYX0VNT0pJX1JPTEVfSURTJywgeyBzeW5jaHJvbml6ZTogZmFsc2UgfSkgLy8gR0lOIGZvciByb2xlSWRzVGhhdENhbkJlVXNlZFRoaXNFbW9qaUFzUmVhY3Rpb24gaW4gcHJvZHVjdGlvblxuZXhwb3J0IGNsYXNzIE1pRW1vamkge1xuXHRAUHJpbWFyeUNvbHVtbihpZCgpKVxuXHRwdWJsaWMgaWQ6IHN0cmluZztcblxuXHRAQ29sdW1uKCd0aW1lc3RhbXAgd2l0aCB0aW1lIHpvbmUnLCB7XG5cdFx0bnVsbGFibGU6IHRydWUsXG5cdH0pXG5cdHB1YmxpYyB1cGRhdGVkQXQ6IERhdGUgfCBudWxsO1xuXG5cdEBJbmRleCgpXG5cdEBDb2x1bW4oJ3ZhcmNoYXInLCB7XG5cdFx0bGVuZ3RoOiAxMjgsXG5cdH0pXG5cdHB1YmxpYyBuYW1lOiBzdHJpbmc7XG5cblx0QEluZGV4KClcblx0QENvbHVtbigndmFyY2hhcicsIHtcblx0XHRsZW5ndGg6IDEyOCwgbnVsbGFibGU6IHRydWUsXG5cdH0pXG5cdHB1YmxpYyBob3N0OiBzdHJpbmcgfCBudWxsO1xuXG5cdEBDb2x1bW4oJ3ZhcmNoYXInLCB7XG5cdFx0bGVuZ3RoOiAxMjgsIG51bGxhYmxlOiB0cnVlLFxuXHR9KVxuXHRASW5kZXgoJ0lEWF9FTU9KSV9DQVRFR09SWScpXG5cdHB1YmxpYyBjYXRlZ29yeTogc3RyaW5nIHwgbnVsbDtcblxuXHRAQ29sdW1uKCd2YXJjaGFyJywge1xuXHRcdGxlbmd0aDogNTEyLFxuXHR9KVxuXHRwdWJsaWMgb3JpZ2luYWxVcmw6IHN0cmluZztcblxuXHRAQ29sdW1uKCd2YXJjaGFyJywge1xuXHRcdGxlbmd0aDogNTEyLFxuXHRcdGRlZmF1bHQ6ICcnLFxuXHR9KVxuXHRwdWJsaWMgcHVibGljVXJsOiBzdHJpbmc7XG5cblx0QENvbHVtbigndmFyY2hhcicsIHtcblx0XHRsZW5ndGg6IDUxMiwgbnVsbGFibGU6IHRydWUsXG5cdH0pXG5cdHB1YmxpYyB1cmk6IHN0cmluZyB8IG51bGw7XG5cblx0Ly8gcHVibGljVXJs44Gu5pa544GudHlwZeOBjOWFpeOCi1xuXHRAQ29sdW1uKCd2YXJjaGFyJywge1xuXHRcdGxlbmd0aDogNjQsIG51bGxhYmxlOiB0cnVlLFxuXHR9KVxuXHRwdWJsaWMgdHlwZTogc3RyaW5nIHwgbnVsbDtcblxuXHRAQ29sdW1uKCd2YXJjaGFyJywge1xuXHRcdGFycmF5OiB0cnVlLCBsZW5ndGg6IDEyOCwgZGVmYXVsdDogJ3t9Jyxcblx0fSlcblx0cHVibGljIGFsaWFzZXM6IHN0cmluZ1tdO1xuXG5cdEBDb2x1bW4oJ3ZhcmNoYXInLCB7XG5cdFx0bGVuZ3RoOiAxMDI0LCBudWxsYWJsZTogdHJ1ZSxcblx0fSlcblx0cHVibGljIGxpY2Vuc2U6IHN0cmluZyB8IG51bGw7XG5cblx0QENvbHVtbignYm9vbGVhbicsIHtcblx0XHRkZWZhdWx0OiBmYWxzZSxcblx0fSlcblx0cHVibGljIGxvY2FsT25seTogYm9vbGVhbjtcblxuXHRAQ29sdW1uKCdib29sZWFuJywge1xuXHRcdGRlZmF1bHQ6IGZhbHNlLFxuXHR9KVxuXHRwdWJsaWMgaXNTZW5zaXRpdmU6IGJvb2xlYW47XG5cblx0Ly8gVE9ETzog5a6a5pyf44K444On44OW44Gn5a2Y5Zyo44GX44Gq44GP44Gq44Gj44Gf44Ot44O844OrSUTjgpLpmaTljrvjgZnjgovjgojjgYbjgavjgZnjgotcblx0QENvbHVtbigndmFyY2hhcicsIHtcblx0XHRhcnJheTogdHJ1ZSwgbGVuZ3RoOiAxMjgsIGRlZmF1bHQ6ICd7fScsXG5cdH0pXG5cdHB1YmxpYyByb2xlSWRzVGhhdENhbkJlVXNlZFRoaXNFbW9qaUFzUmVhY3Rpb246IHN0cmluZ1tdO1xufVxuIl0sIm5hbWVzIjpbIlByaW1hcnlDb2x1bW4iLCJFbnRpdHkiLCJJbmRleCIsIkNvbHVtbiIsImlkIiwiTWlFbW9qaSIsInVwZGF0ZWRBdCIsIm5hbWUiLCJob3N0IiwiY2F0ZWdvcnkiLCJvcmlnaW5hbFVybCIsInB1YmxpY1VybCIsInVyaSIsInR5cGUiLCJhbGlhc2VzIiwibGljZW5zZSIsImxvY2FsT25seSIsImlzU2Vuc2l0aXZlIiwicm9sZUlkc1RoYXRDYW5CZVVzZWRUaGlzRW1vamlBc1JlYWN0aW9uIiwibnVsbGFibGUiLCJsZW5ndGgiLCJkZWZhdWx0IiwiYXJyYXkiLCJ1bmlxdWUiLCJzeW5jaHJvbml6ZSJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBU0EsYUFBYSxFQUFFQyxNQUFNLEVBQUVDLEtBQUssRUFBRUMsTUFBTSxRQUFRLFVBQVU7QUFDL0QsU0FBU0MsRUFBRSxRQUFRLGVBQWU7QUFLbEMsT0FBTyxNQUFNQztJQUVMRCxHQUFXO0lBS1hFLFVBQXVCO0lBTXZCQyxLQUFhO0lBTWJDLEtBQW9CO0lBTXBCQyxTQUF3QjtJQUt4QkMsWUFBb0I7SUFNcEJDLFVBQWtCO0lBS2xCQyxJQUFtQjtJQUUxQixzQkFBc0I7SUFJZkMsS0FBb0I7SUFLcEJDLFFBQWtCO0lBS2xCQyxRQUF1QjtJQUt2QkMsVUFBbUI7SUFLbkJDLFlBQXFCO0lBRTVCLHNDQUFzQztJQUkvQkMsd0NBQWtEO0FBQzFEOzs7Ozs7O1FBckVFQyxVQUFVOzs7Ozs7O1FBTVZDLFFBQVE7Ozs7Ozs7UUFNUkEsUUFBUTtRQUFLRCxVQUFVOzs7Ozs7UUFLdkJDLFFBQVE7UUFBS0QsVUFBVTs7Ozs7OztRQU12QkMsUUFBUTs7Ozs7O1FBS1JBLFFBQVE7UUFDUkMsU0FBUzs7Ozs7O1FBS1RELFFBQVE7UUFBS0QsVUFBVTs7Ozs7O1FBTXZCQyxRQUFRO1FBQUlELFVBQVU7Ozs7OztRQUt0QkcsT0FBTztRQUFNRixRQUFRO1FBQUtDLFNBQVM7Ozs7OztRQUtuQ0QsUUFBUTtRQUFNRCxVQUFVOzs7Ozs7UUFLeEJFLFNBQVM7Ozs7OztRQUtUQSxTQUFTOzs7Ozs7UUFNVEMsT0FBTztRQUFNRixRQUFRO1FBQUtDLFNBQVM7Ozs7Ozs7UUF6RTdCO1FBQVE7O1FBQVdFLFFBQVE7OztRQUNKQyxhQUFhIn0=