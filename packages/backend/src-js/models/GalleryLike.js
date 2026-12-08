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
import { MiGalleryPost } from "./GalleryPost.js";
export class MiGalleryLike {
    id;
    userId;
    user;
    postId;
    post;
}
_ts_decorate([
    PrimaryColumn(id()),
    _ts_metadata("design:type", String)
], MiGalleryLike.prototype, "id", void 0);
_ts_decorate([
    Index(),
    Column(id()),
    _ts_metadata("design:type", Object)
], MiGalleryLike.prototype, "userId", void 0);
_ts_decorate([
    ManyToOne(()=>MiUser, {
        onDelete: 'CASCADE'
    }),
    JoinColumn(),
    _ts_metadata("design:type", Object)
], MiGalleryLike.prototype, "user", void 0);
_ts_decorate([
    Column(id()),
    _ts_metadata("design:type", Object)
], MiGalleryLike.prototype, "postId", void 0);
_ts_decorate([
    ManyToOne(()=>MiGalleryPost, {
        onDelete: 'CASCADE'
    }),
    JoinColumn(),
    _ts_metadata("design:type", Object)
], MiGalleryLike.prototype, "post", void 0);
MiGalleryLike = _ts_decorate([
    Entity('gallery_like'),
    Index([
        'userId',
        'postId'
    ], {
        unique: true
    })
], MiGalleryLike);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9tb2RlbHMvR2FsbGVyeUxpa2UudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IFByaW1hcnlDb2x1bW4sIEVudGl0eSwgSW5kZXgsIEpvaW5Db2x1bW4sIENvbHVtbiwgTWFueVRvT25lIH0gZnJvbSAndHlwZW9ybSc7XG5pbXBvcnQgeyBpZCB9IGZyb20gJy4vdXRpbC9pZC5qcyc7XG5pbXBvcnQgeyBNaVVzZXIgfSBmcm9tICcuL1VzZXIuanMnO1xuaW1wb3J0IHsgTWlHYWxsZXJ5UG9zdCB9IGZyb20gJy4vR2FsbGVyeVBvc3QuanMnO1xuXG5ARW50aXR5KCdnYWxsZXJ5X2xpa2UnKVxuQEluZGV4KFsndXNlcklkJywgJ3Bvc3RJZCddLCB7IHVuaXF1ZTogdHJ1ZSB9KVxuZXhwb3J0IGNsYXNzIE1pR2FsbGVyeUxpa2Uge1xuXHRAUHJpbWFyeUNvbHVtbihpZCgpKVxuXHRwdWJsaWMgaWQ6IHN0cmluZztcblxuXHRASW5kZXgoKVxuXHRAQ29sdW1uKGlkKCkpXG5cdHB1YmxpYyB1c2VySWQ6IE1pVXNlclsnaWQnXTtcblxuXHRATWFueVRvT25lKCgpID0+IE1pVXNlciwge1xuXHRcdG9uRGVsZXRlOiAnQ0FTQ0FERScsXG5cdH0pXG5cdEBKb2luQ29sdW1uKClcblx0cHVibGljIHVzZXI6IE1pVXNlciB8IG51bGw7XG5cblx0QENvbHVtbihpZCgpKVxuXHRwdWJsaWMgcG9zdElkOiBNaUdhbGxlcnlQb3N0WydpZCddO1xuXG5cdEBNYW55VG9PbmUoKCkgPT4gTWlHYWxsZXJ5UG9zdCwge1xuXHRcdG9uRGVsZXRlOiAnQ0FTQ0FERScsXG5cdH0pXG5cdEBKb2luQ29sdW1uKClcblx0cHVibGljIHBvc3Q6IE1pR2FsbGVyeVBvc3QgfCBudWxsO1xufVxuIl0sIm5hbWVzIjpbIlByaW1hcnlDb2x1bW4iLCJFbnRpdHkiLCJJbmRleCIsIkpvaW5Db2x1bW4iLCJDb2x1bW4iLCJNYW55VG9PbmUiLCJpZCIsIk1pVXNlciIsIk1pR2FsbGVyeVBvc3QiLCJNaUdhbGxlcnlMaWtlIiwidXNlcklkIiwidXNlciIsInBvc3RJZCIsInBvc3QiLCJvbkRlbGV0ZSIsInVuaXF1ZSJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBU0EsYUFBYSxFQUFFQyxNQUFNLEVBQUVDLEtBQUssRUFBRUMsVUFBVSxFQUFFQyxNQUFNLEVBQUVDLFNBQVMsUUFBUSxVQUFVO0FBQ3RGLFNBQVNDLEVBQUUsUUFBUSxlQUFlO0FBQ2xDLFNBQVNDLE1BQU0sUUFBUSxZQUFZO0FBQ25DLFNBQVNDLGFBQWEsUUFBUSxtQkFBbUI7QUFJakQsT0FBTyxNQUFNQztJQUVMSCxHQUFXO0lBSVhJLE9BQXFCO0lBTXJCQyxLQUFvQjtJQUdwQkMsT0FBNEI7SUFNNUJDLEtBQTJCO0FBQ25DOzs7Ozs7Ozs7OztrQkFka0JOO1FBQ2hCTyxVQUFVOzs7Ozs7Ozs7O2tCQVFNTjtRQUNoQk0sVUFBVTs7Ozs7Ozs7UUFuQko7UUFBVTs7UUFBYUMsUUFBUSJ9