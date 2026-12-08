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
export class MiGalleryPost {
    id;
    updatedAt;
    title;
    description;
    userId;
    user;
    fileIds;
    isSensitive;
    likedCount;
    tags;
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
], MiGalleryPost.prototype, "id", void 0);
_ts_decorate([
    Index(),
    Column('timestamp with time zone', {
        comment: 'The updated date of the GalleryPost.'
    }),
    _ts_metadata("design:type", typeof Date === "undefined" ? Object : Date)
], MiGalleryPost.prototype, "updatedAt", void 0);
_ts_decorate([
    Column('varchar', {
        length: 256
    }),
    _ts_metadata("design:type", String)
], MiGalleryPost.prototype, "title", void 0);
_ts_decorate([
    Column('varchar', {
        length: 2048,
        nullable: true
    }),
    _ts_metadata("design:type", Object)
], MiGalleryPost.prototype, "description", void 0);
_ts_decorate([
    Index(),
    Column({
        ...id(),
        comment: 'The ID of author.'
    }),
    _ts_metadata("design:type", Object)
], MiGalleryPost.prototype, "userId", void 0);
_ts_decorate([
    ManyToOne(()=>MiUser, {
        onDelete: 'CASCADE'
    }),
    JoinColumn(),
    _ts_metadata("design:type", Object)
], MiGalleryPost.prototype, "user", void 0);
_ts_decorate([
    Index(),
    Column({
        ...id(),
        array: true,
        default: '{}'
    }),
    _ts_metadata("design:type", Array)
], MiGalleryPost.prototype, "fileIds", void 0);
_ts_decorate([
    Index(),
    Column('boolean', {
        default: false,
        comment: 'Whether the post is sensitive.'
    }),
    _ts_metadata("design:type", Boolean)
], MiGalleryPost.prototype, "isSensitive", void 0);
_ts_decorate([
    Index(),
    Column('integer', {
        default: 0
    }),
    _ts_metadata("design:type", Number)
], MiGalleryPost.prototype, "likedCount", void 0);
_ts_decorate([
    Index(),
    Column('varchar', {
        length: 128,
        array: true,
        default: '{}'
    }),
    _ts_metadata("design:type", Array)
], MiGalleryPost.prototype, "tags", void 0);
MiGalleryPost = _ts_decorate([
    Entity('gallery_post'),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof Partial === "undefined" ? Object : Partial
    ])
], MiGalleryPost);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9tb2RlbHMvR2FsbGVyeVBvc3QudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEVudGl0eSwgSW5kZXgsIEpvaW5Db2x1bW4sIENvbHVtbiwgUHJpbWFyeUNvbHVtbiwgTWFueVRvT25lIH0gZnJvbSAndHlwZW9ybSc7XG5pbXBvcnQgeyBpZCB9IGZyb20gJy4vdXRpbC9pZC5qcyc7XG5pbXBvcnQgeyBNaVVzZXIgfSBmcm9tICcuL1VzZXIuanMnO1xuaW1wb3J0IHR5cGUgeyBNaURyaXZlRmlsZSB9IGZyb20gJy4vRHJpdmVGaWxlLmpzJztcblxuQEVudGl0eSgnZ2FsbGVyeV9wb3N0JylcbmV4cG9ydCBjbGFzcyBNaUdhbGxlcnlQb3N0IHtcblx0QFByaW1hcnlDb2x1bW4oaWQoKSlcblx0cHVibGljIGlkOiBzdHJpbmc7XG5cblx0QEluZGV4KClcblx0QENvbHVtbigndGltZXN0YW1wIHdpdGggdGltZSB6b25lJywge1xuXHRcdGNvbW1lbnQ6ICdUaGUgdXBkYXRlZCBkYXRlIG9mIHRoZSBHYWxsZXJ5UG9zdC4nLFxuXHR9KVxuXHRwdWJsaWMgdXBkYXRlZEF0OiBEYXRlO1xuXG5cdEBDb2x1bW4oJ3ZhcmNoYXInLCB7XG5cdFx0bGVuZ3RoOiAyNTYsXG5cdH0pXG5cdHB1YmxpYyB0aXRsZTogc3RyaW5nO1xuXG5cdEBDb2x1bW4oJ3ZhcmNoYXInLCB7XG5cdFx0bGVuZ3RoOiAyMDQ4LCBudWxsYWJsZTogdHJ1ZSxcblx0fSlcblx0cHVibGljIGRlc2NyaXB0aW9uOiBzdHJpbmcgfCBudWxsO1xuXG5cdEBJbmRleCgpXG5cdEBDb2x1bW4oe1xuXHRcdC4uLmlkKCksXG5cdFx0Y29tbWVudDogJ1RoZSBJRCBvZiBhdXRob3IuJyxcblx0fSlcblx0cHVibGljIHVzZXJJZDogTWlVc2VyWydpZCddO1xuXG5cdEBNYW55VG9PbmUoKCkgPT4gTWlVc2VyLCB7XG5cdFx0b25EZWxldGU6ICdDQVNDQURFJyxcblx0fSlcblx0QEpvaW5Db2x1bW4oKVxuXHRwdWJsaWMgdXNlcjogTWlVc2VyIHwgbnVsbDtcblxuXHRASW5kZXgoKVxuXHRAQ29sdW1uKHtcblx0XHQuLi5pZCgpLFxuXHRcdGFycmF5OiB0cnVlLCBkZWZhdWx0OiAne30nLFxuXHR9KVxuXHRwdWJsaWMgZmlsZUlkczogTWlEcml2ZUZpbGVbJ2lkJ11bXTtcblxuXHRASW5kZXgoKVxuXHRAQ29sdW1uKCdib29sZWFuJywge1xuXHRcdGRlZmF1bHQ6IGZhbHNlLFxuXHRcdGNvbW1lbnQ6ICdXaGV0aGVyIHRoZSBwb3N0IGlzIHNlbnNpdGl2ZS4nLFxuXHR9KVxuXHRwdWJsaWMgaXNTZW5zaXRpdmU6IGJvb2xlYW47XG5cblx0QEluZGV4KClcblx0QENvbHVtbignaW50ZWdlcicsIHtcblx0XHRkZWZhdWx0OiAwLFxuXHR9KVxuXHRwdWJsaWMgbGlrZWRDb3VudDogbnVtYmVyO1xuXG5cdEBJbmRleCgpXG5cdEBDb2x1bW4oJ3ZhcmNoYXInLCB7XG5cdFx0bGVuZ3RoOiAxMjgsIGFycmF5OiB0cnVlLCBkZWZhdWx0OiAne30nLFxuXHR9KVxuXHRwdWJsaWMgdGFnczogc3RyaW5nW107XG5cblx0Y29uc3RydWN0b3IoZGF0YTogUGFydGlhbDxNaUdhbGxlcnlQb3N0Pikge1xuXHRcdGlmIChkYXRhID09IG51bGwpIHJldHVybjtcblxuXHRcdGZvciAoY29uc3QgW2ssIHZdIG9mIE9iamVjdC5lbnRyaWVzKGRhdGEpKSB7XG5cdFx0XHQodGhpcyBhcyBhbnkpW2tdID0gdjtcblx0XHR9XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJFbnRpdHkiLCJJbmRleCIsIkpvaW5Db2x1bW4iLCJDb2x1bW4iLCJQcmltYXJ5Q29sdW1uIiwiTWFueVRvT25lIiwiaWQiLCJNaVVzZXIiLCJNaUdhbGxlcnlQb3N0IiwidXBkYXRlZEF0IiwidGl0bGUiLCJkZXNjcmlwdGlvbiIsInVzZXJJZCIsInVzZXIiLCJmaWxlSWRzIiwiaXNTZW5zaXRpdmUiLCJsaWtlZENvdW50IiwidGFncyIsImRhdGEiLCJrIiwidiIsIk9iamVjdCIsImVudHJpZXMiLCJjb21tZW50IiwibGVuZ3RoIiwibnVsbGFibGUiLCJvbkRlbGV0ZSIsImFycmF5IiwiZGVmYXVsdCJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBU0EsTUFBTSxFQUFFQyxLQUFLLEVBQUVDLFVBQVUsRUFBRUMsTUFBTSxFQUFFQyxhQUFhLEVBQUVDLFNBQVMsUUFBUSxVQUFVO0FBQ3RGLFNBQVNDLEVBQUUsUUFBUSxlQUFlO0FBQ2xDLFNBQVNDLE1BQU0sUUFBUSxZQUFZO0FBSW5DLE9BQU8sTUFBTUM7SUFFTEYsR0FBVztJQU1YRyxVQUFnQjtJQUtoQkMsTUFBYztJQUtkQyxZQUEyQjtJQU8zQkMsT0FBcUI7SUFNckJDLEtBQW9CO0lBT3BCQyxRQUE2QjtJQU83QkMsWUFBcUI7SUFNckJDLFdBQW1CO0lBTW5CQyxLQUFlO0lBRXRCLFlBQVlDLElBQTRCLENBQUU7UUFDekMsSUFBSUEsUUFBUSxNQUFNO1FBRWxCLEtBQUssTUFBTSxDQUFDQyxHQUFHQyxFQUFFLElBQUlDLE9BQU9DLE9BQU8sQ0FBQ0osTUFBTztZQUMxQyxBQUFDLElBQUksQUFBUSxDQUFDQyxFQUFFLEdBQUdDO1FBQ3BCO0lBQ0Q7QUFDRDs7Ozs7Ozs7UUE1REVHLFNBQVM7Ozs7OztRQUtUQyxRQUFROzs7Ozs7UUFLUkEsUUFBUTtRQUFNQyxVQUFVOzs7Ozs7O1FBTXhCLEdBQUduQixJQUFJO1FBQ1BpQixTQUFTOzs7OztrQkFJT2hCO1FBQ2hCbUIsVUFBVTs7Ozs7Ozs7UUFPVixHQUFHcEIsSUFBSTtRQUNQcUIsT0FBTztRQUFNQyxTQUFTOzs7Ozs7O1FBTXRCQSxTQUFTO1FBQ1RMLFNBQVM7Ozs7Ozs7UUFNVEssU0FBUzs7Ozs7OztRQU1USixRQUFRO1FBQUtHLE9BQU87UUFBTUMsU0FBUyJ9