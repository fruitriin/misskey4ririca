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
 */ import { Entity, Index, Column, PrimaryColumn } from "typeorm";
import { id } from "./util/id.js";
export class MiAd {
    id;
    expiresAt;
    startsAt;
    place;
    // 今は使われていないが将来的に活用される可能性はある
    priority;
    ratio;
    url;
    imageUrl;
    memo;
    dayOfWeek;
    isSensitive;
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
], MiAd.prototype, "id", void 0);
_ts_decorate([
    Index(),
    Column('timestamp with time zone', {
        comment: 'The expired date of the Ad.'
    }),
    _ts_metadata("design:type", typeof Date === "undefined" ? Object : Date)
], MiAd.prototype, "expiresAt", void 0);
_ts_decorate([
    Index(),
    Column('timestamp with time zone', {
        comment: 'The expired date of the Ad.',
        default: ()=>'now()'
    }),
    _ts_metadata("design:type", typeof Date === "undefined" ? Object : Date)
], MiAd.prototype, "startsAt", void 0);
_ts_decorate([
    Column('varchar', {
        length: 32,
        nullable: false
    }),
    _ts_metadata("design:type", String)
], MiAd.prototype, "place", void 0);
_ts_decorate([
    Column('varchar', {
        length: 32,
        nullable: false
    }),
    _ts_metadata("design:type", String)
], MiAd.prototype, "priority", void 0);
_ts_decorate([
    Column('integer', {
        default: 1,
        nullable: false
    }),
    _ts_metadata("design:type", Number)
], MiAd.prototype, "ratio", void 0);
_ts_decorate([
    Column('varchar', {
        length: 1024,
        nullable: false
    }),
    _ts_metadata("design:type", String)
], MiAd.prototype, "url", void 0);
_ts_decorate([
    Column('varchar', {
        length: 1024,
        nullable: false
    }),
    _ts_metadata("design:type", String)
], MiAd.prototype, "imageUrl", void 0);
_ts_decorate([
    Column('varchar', {
        length: 8192,
        nullable: false
    }),
    _ts_metadata("design:type", String)
], MiAd.prototype, "memo", void 0);
_ts_decorate([
    Column('integer', {
        default: 0,
        nullable: false
    }),
    _ts_metadata("design:type", Number)
], MiAd.prototype, "dayOfWeek", void 0);
_ts_decorate([
    Column('boolean', {
        default: false
    }),
    _ts_metadata("design:type", Boolean)
], MiAd.prototype, "isSensitive", void 0);
MiAd = _ts_decorate([
    Entity('ad'),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof Partial === "undefined" ? Object : Partial
    ])
], MiAd);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9tb2RlbHMvQWQudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEVudGl0eSwgSW5kZXgsIENvbHVtbiwgUHJpbWFyeUNvbHVtbiB9IGZyb20gJ3R5cGVvcm0nO1xuaW1wb3J0IHsgaWQgfSBmcm9tICcuL3V0aWwvaWQuanMnO1xuXG5ARW50aXR5KCdhZCcpXG5leHBvcnQgY2xhc3MgTWlBZCB7XG5cdEBQcmltYXJ5Q29sdW1uKGlkKCkpXG5cdHB1YmxpYyBpZDogc3RyaW5nO1xuXG5cdEBJbmRleCgpXG5cdEBDb2x1bW4oJ3RpbWVzdGFtcCB3aXRoIHRpbWUgem9uZScsIHtcblx0XHRjb21tZW50OiAnVGhlIGV4cGlyZWQgZGF0ZSBvZiB0aGUgQWQuJyxcblx0fSlcblx0cHVibGljIGV4cGlyZXNBdDogRGF0ZTtcblxuXHRASW5kZXgoKVxuXHRAQ29sdW1uKCd0aW1lc3RhbXAgd2l0aCB0aW1lIHpvbmUnLCB7XG5cdFx0Y29tbWVudDogJ1RoZSBleHBpcmVkIGRhdGUgb2YgdGhlIEFkLicsXG5cdFx0ZGVmYXVsdDogKCkgPT4gJ25vdygpJyxcblx0fSlcblx0cHVibGljIHN0YXJ0c0F0OiBEYXRlO1xuXG5cdEBDb2x1bW4oJ3ZhcmNoYXInLCB7XG5cdFx0bGVuZ3RoOiAzMiwgbnVsbGFibGU6IGZhbHNlLFxuXHR9KVxuXHRwdWJsaWMgcGxhY2U6IHN0cmluZztcblxuXHQvLyDku4rjga/kvb/jgo/jgozjgabjgYTjgarjgYTjgYzlsIbmnaXnmoTjgavmtLvnlKjjgZXjgozjgovlj6/og73mgKfjga/jgYLjgotcblx0QENvbHVtbigndmFyY2hhcicsIHtcblx0XHRsZW5ndGg6IDMyLCBudWxsYWJsZTogZmFsc2UsXG5cdH0pXG5cdHB1YmxpYyBwcmlvcml0eTogc3RyaW5nO1xuXG5cdEBDb2x1bW4oJ2ludGVnZXInLCB7XG5cdFx0ZGVmYXVsdDogMSwgbnVsbGFibGU6IGZhbHNlLFxuXHR9KVxuXHRwdWJsaWMgcmF0aW86IG51bWJlcjtcblxuXHRAQ29sdW1uKCd2YXJjaGFyJywge1xuXHRcdGxlbmd0aDogMTAyNCwgbnVsbGFibGU6IGZhbHNlLFxuXHR9KVxuXHRwdWJsaWMgdXJsOiBzdHJpbmc7XG5cblx0QENvbHVtbigndmFyY2hhcicsIHtcblx0XHRsZW5ndGg6IDEwMjQsIG51bGxhYmxlOiBmYWxzZSxcblx0fSlcblx0cHVibGljIGltYWdlVXJsOiBzdHJpbmc7XG5cblx0QENvbHVtbigndmFyY2hhcicsIHtcblx0XHRsZW5ndGg6IDgxOTIsIG51bGxhYmxlOiBmYWxzZSxcblx0fSlcblx0cHVibGljIG1lbW86IHN0cmluZztcblxuXHRAQ29sdW1uKCdpbnRlZ2VyJywge1xuXHRcdGRlZmF1bHQ6IDAsIG51bGxhYmxlOiBmYWxzZSxcblx0fSlcblx0cHVibGljIGRheU9mV2VlazogbnVtYmVyO1xuXG5cdEBDb2x1bW4oJ2Jvb2xlYW4nLCB7XG5cdFx0ZGVmYXVsdDogZmFsc2UsXG5cdH0pXG5cdHB1YmxpYyBpc1NlbnNpdGl2ZTogYm9vbGVhbjtcblxuXHRjb25zdHJ1Y3RvcihkYXRhOiBQYXJ0aWFsPE1pQWQ+KSB7XG5cdFx0aWYgKGRhdGEgPT0gbnVsbCkgcmV0dXJuO1xuXG5cdFx0Zm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMoZGF0YSkpIHtcblx0XHRcdCh0aGlzIGFzIGFueSlba10gPSB2O1xuXHRcdH1cblx0fVxufVxuIl0sIm5hbWVzIjpbIkVudGl0eSIsIkluZGV4IiwiQ29sdW1uIiwiUHJpbWFyeUNvbHVtbiIsImlkIiwiTWlBZCIsImV4cGlyZXNBdCIsInN0YXJ0c0F0IiwicGxhY2UiLCJwcmlvcml0eSIsInJhdGlvIiwidXJsIiwiaW1hZ2VVcmwiLCJtZW1vIiwiZGF5T2ZXZWVrIiwiaXNTZW5zaXRpdmUiLCJkYXRhIiwiayIsInYiLCJPYmplY3QiLCJlbnRyaWVzIiwiY29tbWVudCIsImRlZmF1bHQiLCJsZW5ndGgiLCJudWxsYWJsZSJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBU0EsTUFBTSxFQUFFQyxLQUFLLEVBQUVDLE1BQU0sRUFBRUMsYUFBYSxRQUFRLFVBQVU7QUFDL0QsU0FBU0MsRUFBRSxRQUFRLGVBQWU7QUFHbEMsT0FBTyxNQUFNQztJQUVMRCxHQUFXO0lBTVhFLFVBQWdCO0lBT2hCQyxTQUFlO0lBS2ZDLE1BQWM7SUFFckIsNEJBQTRCO0lBSXJCQyxTQUFpQjtJQUtqQkMsTUFBYztJQUtkQyxJQUFZO0lBS1pDLFNBQWlCO0lBS2pCQyxLQUFhO0lBS2JDLFVBQWtCO0lBS2xCQyxZQUFxQjtJQUU1QixZQUFZQyxJQUFtQixDQUFFO1FBQ2hDLElBQUlBLFFBQVEsTUFBTTtRQUVsQixLQUFLLE1BQU0sQ0FBQ0MsR0FBR0MsRUFBRSxJQUFJQyxPQUFPQyxPQUFPLENBQUNKLE1BQU87WUFDMUMsQUFBQyxJQUFJLEFBQVEsQ0FBQ0MsRUFBRSxHQUFHQztRQUNwQjtJQUNEO0FBQ0Q7Ozs7Ozs7O1FBM0RFRyxTQUFTOzs7Ozs7O1FBTVRBLFNBQVM7UUFDVEMsU0FBUyxJQUFNOzs7Ozs7UUFLZkMsUUFBUTtRQUFJQyxVQUFVOzs7Ozs7UUFNdEJELFFBQVE7UUFBSUMsVUFBVTs7Ozs7O1FBS3RCRixTQUFTO1FBQUdFLFVBQVU7Ozs7OztRQUt0QkQsUUFBUTtRQUFNQyxVQUFVOzs7Ozs7UUFLeEJELFFBQVE7UUFBTUMsVUFBVTs7Ozs7O1FBS3hCRCxRQUFRO1FBQU1DLFVBQVU7Ozs7OztRQUt4QkYsU0FBUztRQUFHRSxVQUFVOzs7Ozs7UUFLdEJGLFNBQVMifQ==