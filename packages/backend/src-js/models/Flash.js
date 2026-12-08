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
import { id } from "./util/id.js";
import { MiUser } from "./User.js";
export const flashVisibility = [
    'public',
    'private'
];
export class MiFlash {
    id;
    updatedAt;
    title;
    summary;
    userId;
    user;
    script;
    permissions;
    likedCount;
    /**
	 * public ... 公開
	 * private ... プロフィールには表示しない
	 */ visibility;
}
_ts_decorate([
    PrimaryColumn(id()),
    _ts_metadata("design:type", String)
], MiFlash.prototype, "id", void 0);
_ts_decorate([
    Index(),
    Column('timestamp with time zone', {
        comment: 'The updated date of the Flash.'
    }),
    _ts_metadata("design:type", typeof Date === "undefined" ? Object : Date)
], MiFlash.prototype, "updatedAt", void 0);
_ts_decorate([
    Column('varchar', {
        length: 256
    }),
    _ts_metadata("design:type", String)
], MiFlash.prototype, "title", void 0);
_ts_decorate([
    Column('varchar', {
        length: 1024
    }),
    _ts_metadata("design:type", String)
], MiFlash.prototype, "summary", void 0);
_ts_decorate([
    Index(),
    Column({
        ...id(),
        comment: 'The ID of author.'
    }),
    _ts_metadata("design:type", Object)
], MiFlash.prototype, "userId", void 0);
_ts_decorate([
    ManyToOne(()=>MiUser, {
        onDelete: 'CASCADE'
    }),
    JoinColumn(),
    _ts_metadata("design:type", Object)
], MiFlash.prototype, "user", void 0);
_ts_decorate([
    Column('varchar', {
        length: 65536
    }),
    _ts_metadata("design:type", String)
], MiFlash.prototype, "script", void 0);
_ts_decorate([
    Column('varchar', {
        length: 256,
        array: true,
        default: '{}'
    }),
    _ts_metadata("design:type", Array)
], MiFlash.prototype, "permissions", void 0);
_ts_decorate([
    Column('integer', {
        default: 0
    }),
    _ts_metadata("design:type", Number)
], MiFlash.prototype, "likedCount", void 0);
_ts_decorate([
    Column('varchar', {
        length: 512,
        default: 'public'
    }),
    _ts_metadata("design:type", typeof FlashVisibility === "undefined" ? Object : FlashVisibility)
], MiFlash.prototype, "visibility", void 0);
MiFlash = _ts_decorate([
    Entity('flash')
], MiFlash);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9tb2RlbHMvRmxhc2gudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEVudGl0eSwgSW5kZXgsIEpvaW5Db2x1bW4sIENvbHVtbiwgUHJpbWFyeUNvbHVtbiwgTWFueVRvT25lIH0gZnJvbSAndHlwZW9ybSc7XG5pbXBvcnQgeyBpZCB9IGZyb20gJy4vdXRpbC9pZC5qcyc7XG5pbXBvcnQgeyBNaVVzZXIgfSBmcm9tICcuL1VzZXIuanMnO1xuXG5leHBvcnQgY29uc3QgZmxhc2hWaXNpYmlsaXR5ID0gWydwdWJsaWMnLCAncHJpdmF0ZSddIGFzIGNvbnN0O1xuZXhwb3J0IHR5cGUgRmxhc2hWaXNpYmlsaXR5ID0gdHlwZW9mIGZsYXNoVmlzaWJpbGl0eVtudW1iZXJdO1xuXG5ARW50aXR5KCdmbGFzaCcpXG5leHBvcnQgY2xhc3MgTWlGbGFzaCB7XG5cdEBQcmltYXJ5Q29sdW1uKGlkKCkpXG5cdHB1YmxpYyBpZDogc3RyaW5nO1xuXG5cdEBJbmRleCgpXG5cdEBDb2x1bW4oJ3RpbWVzdGFtcCB3aXRoIHRpbWUgem9uZScsIHtcblx0XHRjb21tZW50OiAnVGhlIHVwZGF0ZWQgZGF0ZSBvZiB0aGUgRmxhc2guJyxcblx0fSlcblx0cHVibGljIHVwZGF0ZWRBdDogRGF0ZTtcblxuXHRAQ29sdW1uKCd2YXJjaGFyJywge1xuXHRcdGxlbmd0aDogMjU2LFxuXHR9KVxuXHRwdWJsaWMgdGl0bGU6IHN0cmluZztcblxuXHRAQ29sdW1uKCd2YXJjaGFyJywge1xuXHRcdGxlbmd0aDogMTAyNCxcblx0fSlcblx0cHVibGljIHN1bW1hcnk6IHN0cmluZztcblxuXHRASW5kZXgoKVxuXHRAQ29sdW1uKHtcblx0XHQuLi5pZCgpLFxuXHRcdGNvbW1lbnQ6ICdUaGUgSUQgb2YgYXV0aG9yLicsXG5cdH0pXG5cdHB1YmxpYyB1c2VySWQ6IE1pVXNlclsnaWQnXTtcblxuXHRATWFueVRvT25lKCgpID0+IE1pVXNlciwge1xuXHRcdG9uRGVsZXRlOiAnQ0FTQ0FERScsXG5cdH0pXG5cdEBKb2luQ29sdW1uKClcblx0cHVibGljIHVzZXI6IE1pVXNlciB8IG51bGw7XG5cblx0QENvbHVtbigndmFyY2hhcicsIHtcblx0XHRsZW5ndGg6IDY1NTM2LFxuXHR9KVxuXHRwdWJsaWMgc2NyaXB0OiBzdHJpbmc7XG5cblx0QENvbHVtbigndmFyY2hhcicsIHtcblx0XHRsZW5ndGg6IDI1NiwgYXJyYXk6IHRydWUsIGRlZmF1bHQ6ICd7fScsXG5cdH0pXG5cdHB1YmxpYyBwZXJtaXNzaW9uczogc3RyaW5nW107XG5cblx0QENvbHVtbignaW50ZWdlcicsIHtcblx0XHRkZWZhdWx0OiAwLFxuXHR9KVxuXHRwdWJsaWMgbGlrZWRDb3VudDogbnVtYmVyO1xuXG5cdC8qKlxuXHQgKiBwdWJsaWMgLi4uIOWFrOmWi1xuXHQgKiBwcml2YXRlIC4uLiDjg5fjg63jg5XjgqPjg7zjg6vjgavjga/ooajnpLrjgZfjgarjgYRcblx0ICovXG5cdEBDb2x1bW4oJ3ZhcmNoYXInLCB7XG5cdFx0bGVuZ3RoOiA1MTIsIGRlZmF1bHQ6ICdwdWJsaWMnLFxuXHR9KVxuXHRwdWJsaWMgdmlzaWJpbGl0eTogRmxhc2hWaXNpYmlsaXR5O1xufVxuIl0sIm5hbWVzIjpbIkVudGl0eSIsIkluZGV4IiwiSm9pbkNvbHVtbiIsIkNvbHVtbiIsIlByaW1hcnlDb2x1bW4iLCJNYW55VG9PbmUiLCJpZCIsIk1pVXNlciIsImZsYXNoVmlzaWJpbGl0eSIsIk1pRmxhc2giLCJ1cGRhdGVkQXQiLCJ0aXRsZSIsInN1bW1hcnkiLCJ1c2VySWQiLCJ1c2VyIiwic2NyaXB0IiwicGVybWlzc2lvbnMiLCJsaWtlZENvdW50IiwidmlzaWJpbGl0eSIsImNvbW1lbnQiLCJsZW5ndGgiLCJvbkRlbGV0ZSIsImFycmF5IiwiZGVmYXVsdCJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBU0EsTUFBTSxFQUFFQyxLQUFLLEVBQUVDLFVBQVUsRUFBRUMsTUFBTSxFQUFFQyxhQUFhLEVBQUVDLFNBQVMsUUFBUSxVQUFVO0FBQ3RGLFNBQVNDLEVBQUUsUUFBUSxlQUFlO0FBQ2xDLFNBQVNDLE1BQU0sUUFBUSxZQUFZO0FBRW5DLE9BQU8sTUFBTUMsa0JBQWtCO0lBQUM7SUFBVTtDQUFVLENBQVU7QUFJOUQsT0FBTyxNQUFNQztJQUVMSCxHQUFXO0lBTVhJLFVBQWdCO0lBS2hCQyxNQUFjO0lBS2RDLFFBQWdCO0lBT2hCQyxPQUFxQjtJQU1yQkMsS0FBb0I7SUFLcEJDLE9BQWU7SUFLZkMsWUFBc0I7SUFLdEJDLFdBQW1CO0lBRTFCOzs7RUFHQyxHQUNELEFBR09DLFdBQTRCO0FBQ3BDOzs7Ozs7OztRQWxERUMsU0FBUzs7Ozs7O1FBS1RDLFFBQVE7Ozs7OztRQUtSQSxRQUFROzs7Ozs7O1FBTVIsR0FBR2QsSUFBSTtRQUNQYSxTQUFTOzs7OztrQkFJT1o7UUFDaEJjLFVBQVU7Ozs7Ozs7UUFNVkQsUUFBUTs7Ozs7O1FBS1JBLFFBQVE7UUFBS0UsT0FBTztRQUFNQyxTQUFTOzs7Ozs7UUFLbkNBLFNBQVM7Ozs7OztRQVNUSCxRQUFRO1FBQUtHLFNBQVMifQ==