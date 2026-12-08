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
 */ import { Entity, Index, Column, PrimaryColumn, ManyToOne, JoinColumn } from "typeorm";
import { id } from "./util/id.js";
import { MiUser } from "./User.js";
export class MiAnnouncement {
    id;
    updatedAt;
    text;
    title;
    imageUrl;
    // info, warning, error, success
    icon;
    // normal ... お知らせページ掲載
    // banner ... お知らせページ掲載 + バナー表示
    // dialog ... お知らせページ掲載 + ダイアログ表示
    display;
    needConfirmationToRead;
    isActive;
    forExistingUsers;
    silence;
    userId;
    user;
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
], MiAnnouncement.prototype, "id", void 0);
_ts_decorate([
    Column('timestamp with time zone', {
        comment: 'The updated date of the Announcement.',
        nullable: true
    }),
    _ts_metadata("design:type", Object)
], MiAnnouncement.prototype, "updatedAt", void 0);
_ts_decorate([
    Column('varchar', {
        length: 8192,
        nullable: false
    }),
    _ts_metadata("design:type", String)
], MiAnnouncement.prototype, "text", void 0);
_ts_decorate([
    Column('varchar', {
        length: 256,
        nullable: false
    }),
    _ts_metadata("design:type", String)
], MiAnnouncement.prototype, "title", void 0);
_ts_decorate([
    Column('varchar', {
        length: 1024,
        nullable: true
    }),
    _ts_metadata("design:type", Object)
], MiAnnouncement.prototype, "imageUrl", void 0);
_ts_decorate([
    Column('varchar', {
        length: 256,
        nullable: false,
        default: 'info'
    }),
    _ts_metadata("design:type", String)
], MiAnnouncement.prototype, "icon", void 0);
_ts_decorate([
    Column('varchar', {
        length: 256,
        nullable: false,
        default: 'normal'
    }),
    _ts_metadata("design:type", String)
], MiAnnouncement.prototype, "display", void 0);
_ts_decorate([
    Column('boolean', {
        default: false
    }),
    _ts_metadata("design:type", Boolean)
], MiAnnouncement.prototype, "needConfirmationToRead", void 0);
_ts_decorate([
    Index(),
    Column('boolean', {
        default: true
    }),
    _ts_metadata("design:type", Boolean)
], MiAnnouncement.prototype, "isActive", void 0);
_ts_decorate([
    Index(),
    Column('boolean', {
        default: false
    }),
    _ts_metadata("design:type", Boolean)
], MiAnnouncement.prototype, "forExistingUsers", void 0);
_ts_decorate([
    Index(),
    Column('boolean', {
        default: false
    }),
    _ts_metadata("design:type", Boolean)
], MiAnnouncement.prototype, "silence", void 0);
_ts_decorate([
    Index(),
    Column({
        ...id(),
        nullable: true
    }),
    _ts_metadata("design:type", Object)
], MiAnnouncement.prototype, "userId", void 0);
_ts_decorate([
    ManyToOne(()=>MiUser, {
        onDelete: 'CASCADE'
    }),
    JoinColumn(),
    _ts_metadata("design:type", Object)
], MiAnnouncement.prototype, "user", void 0);
MiAnnouncement = _ts_decorate([
    Entity('announcement'),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof Partial === "undefined" ? Object : Partial
    ])
], MiAnnouncement);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9tb2RlbHMvQW5ub3VuY2VtZW50LnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBFbnRpdHksIEluZGV4LCBDb2x1bW4sIFByaW1hcnlDb2x1bW4sIE1hbnlUb09uZSwgSm9pbkNvbHVtbiB9IGZyb20gJ3R5cGVvcm0nO1xuaW1wb3J0IHsgaWQgfSBmcm9tICcuL3V0aWwvaWQuanMnO1xuaW1wb3J0IHsgTWlVc2VyIH0gZnJvbSAnLi9Vc2VyLmpzJztcblxuQEVudGl0eSgnYW5ub3VuY2VtZW50JylcbmV4cG9ydCBjbGFzcyBNaUFubm91bmNlbWVudCB7XG5cdEBQcmltYXJ5Q29sdW1uKGlkKCkpXG5cdHB1YmxpYyBpZDogc3RyaW5nO1xuXG5cdEBDb2x1bW4oJ3RpbWVzdGFtcCB3aXRoIHRpbWUgem9uZScsIHtcblx0XHRjb21tZW50OiAnVGhlIHVwZGF0ZWQgZGF0ZSBvZiB0aGUgQW5ub3VuY2VtZW50LicsXG5cdFx0bnVsbGFibGU6IHRydWUsXG5cdH0pXG5cdHB1YmxpYyB1cGRhdGVkQXQ6IERhdGUgfCBudWxsO1xuXG5cdEBDb2x1bW4oJ3ZhcmNoYXInLCB7XG5cdFx0bGVuZ3RoOiA4MTkyLCBudWxsYWJsZTogZmFsc2UsXG5cdH0pXG5cdHB1YmxpYyB0ZXh0OiBzdHJpbmc7XG5cblx0QENvbHVtbigndmFyY2hhcicsIHtcblx0XHRsZW5ndGg6IDI1NiwgbnVsbGFibGU6IGZhbHNlLFxuXHR9KVxuXHRwdWJsaWMgdGl0bGU6IHN0cmluZztcblxuXHRAQ29sdW1uKCd2YXJjaGFyJywge1xuXHRcdGxlbmd0aDogMTAyNCwgbnVsbGFibGU6IHRydWUsXG5cdH0pXG5cdHB1YmxpYyBpbWFnZVVybDogc3RyaW5nIHwgbnVsbDtcblxuXHQvLyBpbmZvLCB3YXJuaW5nLCBlcnJvciwgc3VjY2Vzc1xuXHRAQ29sdW1uKCd2YXJjaGFyJywge1xuXHRcdGxlbmd0aDogMjU2LCBudWxsYWJsZTogZmFsc2UsXG5cdFx0ZGVmYXVsdDogJ2luZm8nLFxuXHR9KVxuXHRwdWJsaWMgaWNvbjogJ2luZm8nIHwgJ3dhcm5pbmcnIHwgJ2Vycm9yJyB8ICdzdWNjZXNzJztcblxuXHQvLyBub3JtYWwgLi4uIOOBiuefpeOCieOBm+ODmuODvOOCuOaOsui8iVxuXHQvLyBiYW5uZXIgLi4uIOOBiuefpeOCieOBm+ODmuODvOOCuOaOsui8iSArIOODkOODiuODvOihqOekulxuXHQvLyBkaWFsb2cgLi4uIOOBiuefpeOCieOBm+ODmuODvOOCuOaOsui8iSArIOODgOOCpOOCouODreOCsOihqOekulxuXHRAQ29sdW1uKCd2YXJjaGFyJywge1xuXHRcdGxlbmd0aDogMjU2LCBudWxsYWJsZTogZmFsc2UsXG5cdFx0ZGVmYXVsdDogJ25vcm1hbCcsXG5cdH0pXG5cdHB1YmxpYyBkaXNwbGF5OiAnbm9ybWFsJyB8ICdiYW5uZXInIHwgJ2RpYWxvZyc7XG5cblx0QENvbHVtbignYm9vbGVhbicsIHtcblx0XHRkZWZhdWx0OiBmYWxzZSxcblx0fSlcblx0cHVibGljIG5lZWRDb25maXJtYXRpb25Ub1JlYWQ6IGJvb2xlYW47XG5cblx0QEluZGV4KClcblx0QENvbHVtbignYm9vbGVhbicsIHtcblx0XHRkZWZhdWx0OiB0cnVlLFxuXHR9KVxuXHRwdWJsaWMgaXNBY3RpdmU6IGJvb2xlYW47XG5cblx0QEluZGV4KClcblx0QENvbHVtbignYm9vbGVhbicsIHtcblx0XHRkZWZhdWx0OiBmYWxzZSxcblx0fSlcblx0cHVibGljIGZvckV4aXN0aW5nVXNlcnM6IGJvb2xlYW47XG5cblx0QEluZGV4KClcblx0QENvbHVtbignYm9vbGVhbicsIHtcblx0XHRkZWZhdWx0OiBmYWxzZSxcblx0fSlcblx0cHVibGljIHNpbGVuY2U6IGJvb2xlYW47XG5cblx0QEluZGV4KClcblx0QENvbHVtbih7XG5cdFx0Li4uaWQoKSxcblx0XHRudWxsYWJsZTogdHJ1ZSxcblx0fSlcblx0cHVibGljIHVzZXJJZDogTWlVc2VyWydpZCddIHwgbnVsbDtcblxuXHRATWFueVRvT25lKCgpID0+IE1pVXNlciwge1xuXHRcdG9uRGVsZXRlOiAnQ0FTQ0FERScsXG5cdH0pXG5cdEBKb2luQ29sdW1uKClcblx0cHVibGljIHVzZXI6IE1pVXNlciB8IG51bGw7XG5cblx0Y29uc3RydWN0b3IoZGF0YTogUGFydGlhbDxNaUFubm91bmNlbWVudD4pIHtcblx0XHRpZiAoZGF0YSA9PSBudWxsKSByZXR1cm47XG5cblx0XHRmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhkYXRhKSkge1xuXHRcdFx0KHRoaXMgYXMgYW55KVtrXSA9IHY7XG5cdFx0fVxuXHR9XG59XG4iXSwibmFtZXMiOlsiRW50aXR5IiwiSW5kZXgiLCJDb2x1bW4iLCJQcmltYXJ5Q29sdW1uIiwiTWFueVRvT25lIiwiSm9pbkNvbHVtbiIsImlkIiwiTWlVc2VyIiwiTWlBbm5vdW5jZW1lbnQiLCJ1cGRhdGVkQXQiLCJ0ZXh0IiwidGl0bGUiLCJpbWFnZVVybCIsImljb24iLCJkaXNwbGF5IiwibmVlZENvbmZpcm1hdGlvblRvUmVhZCIsImlzQWN0aXZlIiwiZm9yRXhpc3RpbmdVc2VycyIsInNpbGVuY2UiLCJ1c2VySWQiLCJ1c2VyIiwiZGF0YSIsImsiLCJ2IiwiT2JqZWN0IiwiZW50cmllcyIsImNvbW1lbnQiLCJudWxsYWJsZSIsImxlbmd0aCIsImRlZmF1bHQiLCJvbkRlbGV0ZSJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBU0EsTUFBTSxFQUFFQyxLQUFLLEVBQUVDLE1BQU0sRUFBRUMsYUFBYSxFQUFFQyxTQUFTLEVBQUVDLFVBQVUsUUFBUSxVQUFVO0FBQ3RGLFNBQVNDLEVBQUUsUUFBUSxlQUFlO0FBQ2xDLFNBQVNDLE1BQU0sUUFBUSxZQUFZO0FBR25DLE9BQU8sTUFBTUM7SUFFTEYsR0FBVztJQU1YRyxVQUF1QjtJQUt2QkMsS0FBYTtJQUtiQyxNQUFjO0lBS2RDLFNBQXdCO0lBRS9CLGdDQUFnQztJQUt6QkMsS0FBK0M7SUFFdEQsdUJBQXVCO0lBQ3ZCLCtCQUErQjtJQUMvQixpQ0FBaUM7SUFLMUJDLFFBQXdDO0lBS3hDQyx1QkFBZ0M7SUFNaENDLFNBQWtCO0lBTWxCQyxpQkFBMEI7SUFNMUJDLFFBQWlCO0lBT2pCQyxPQUE0QjtJQU01QkMsS0FBb0I7SUFFM0IsWUFBWUMsSUFBNkIsQ0FBRTtRQUMxQyxJQUFJQSxRQUFRLE1BQU07UUFFbEIsS0FBSyxNQUFNLENBQUNDLEdBQUdDLEVBQUUsSUFBSUMsT0FBT0MsT0FBTyxDQUFDSixNQUFPO1lBQzFDLEFBQUMsSUFBSSxBQUFRLENBQUNDLEVBQUUsR0FBR0M7UUFDcEI7SUFDRDtBQUNEOzs7Ozs7O1FBL0VFRyxTQUFTO1FBQ1RDLFVBQVU7Ozs7OztRQUtWQyxRQUFRO1FBQU1ELFVBQVU7Ozs7OztRQUt4QkMsUUFBUTtRQUFLRCxVQUFVOzs7Ozs7UUFLdkJDLFFBQVE7UUFBTUQsVUFBVTs7Ozs7O1FBTXhCQyxRQUFRO1FBQUtELFVBQVU7UUFDdkJFLFNBQVM7Ozs7OztRQVFURCxRQUFRO1FBQUtELFVBQVU7UUFDdkJFLFNBQVM7Ozs7OztRQUtUQSxTQUFTOzs7Ozs7O1FBTVRBLFNBQVM7Ozs7Ozs7UUFNVEEsU0FBUzs7Ozs7OztRQU1UQSxTQUFTOzs7Ozs7O1FBTVQsR0FBR3ZCLElBQUk7UUFDUHFCLFVBQVU7Ozs7O2tCQUlNcEI7UUFDaEJ1QixVQUFVIn0=