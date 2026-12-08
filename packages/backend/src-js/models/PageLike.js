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
import { MiPage } from "./Page.js";
export class MiPageLike {
    id;
    userId;
    user;
    pageId;
    page;
}
_ts_decorate([
    PrimaryColumn(id()),
    _ts_metadata("design:type", String)
], MiPageLike.prototype, "id", void 0);
_ts_decorate([
    Index(),
    Column(id()),
    _ts_metadata("design:type", Object)
], MiPageLike.prototype, "userId", void 0);
_ts_decorate([
    ManyToOne(()=>MiUser, {
        onDelete: 'CASCADE'
    }),
    JoinColumn(),
    _ts_metadata("design:type", Object)
], MiPageLike.prototype, "user", void 0);
_ts_decorate([
    Column(id()),
    _ts_metadata("design:type", Object)
], MiPageLike.prototype, "pageId", void 0);
_ts_decorate([
    ManyToOne(()=>MiPage, {
        onDelete: 'CASCADE'
    }),
    JoinColumn(),
    _ts_metadata("design:type", Object)
], MiPageLike.prototype, "page", void 0);
MiPageLike = _ts_decorate([
    Entity('page_like'),
    Index([
        'userId',
        'pageId'
    ], {
        unique: true
    })
], MiPageLike);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9tb2RlbHMvUGFnZUxpa2UudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IFByaW1hcnlDb2x1bW4sIEVudGl0eSwgSW5kZXgsIEpvaW5Db2x1bW4sIENvbHVtbiwgTWFueVRvT25lIH0gZnJvbSAndHlwZW9ybSc7XG5pbXBvcnQgeyBpZCB9IGZyb20gJy4vdXRpbC9pZC5qcyc7XG5pbXBvcnQgeyBNaVVzZXIgfSBmcm9tICcuL1VzZXIuanMnO1xuaW1wb3J0IHsgTWlQYWdlIH0gZnJvbSAnLi9QYWdlLmpzJztcblxuQEVudGl0eSgncGFnZV9saWtlJylcbkBJbmRleChbJ3VzZXJJZCcsICdwYWdlSWQnXSwgeyB1bmlxdWU6IHRydWUgfSlcbmV4cG9ydCBjbGFzcyBNaVBhZ2VMaWtlIHtcblx0QFByaW1hcnlDb2x1bW4oaWQoKSlcblx0cHVibGljIGlkOiBzdHJpbmc7XG5cblx0QEluZGV4KClcblx0QENvbHVtbihpZCgpKVxuXHRwdWJsaWMgdXNlcklkOiBNaVVzZXJbJ2lkJ107XG5cblx0QE1hbnlUb09uZSgoKSA9PiBNaVVzZXIsIHtcblx0XHRvbkRlbGV0ZTogJ0NBU0NBREUnLFxuXHR9KVxuXHRASm9pbkNvbHVtbigpXG5cdHB1YmxpYyB1c2VyOiBNaVVzZXIgfCBudWxsO1xuXG5cdEBDb2x1bW4oaWQoKSlcblx0cHVibGljIHBhZ2VJZDogTWlQYWdlWydpZCddO1xuXG5cdEBNYW55VG9PbmUoKCkgPT4gTWlQYWdlLCB7XG5cdFx0b25EZWxldGU6ICdDQVNDQURFJyxcblx0fSlcblx0QEpvaW5Db2x1bW4oKVxuXHRwdWJsaWMgcGFnZTogTWlQYWdlIHwgbnVsbDtcbn1cbiJdLCJuYW1lcyI6WyJQcmltYXJ5Q29sdW1uIiwiRW50aXR5IiwiSW5kZXgiLCJKb2luQ29sdW1uIiwiQ29sdW1uIiwiTWFueVRvT25lIiwiaWQiLCJNaVVzZXIiLCJNaVBhZ2UiLCJNaVBhZ2VMaWtlIiwidXNlcklkIiwidXNlciIsInBhZ2VJZCIsInBhZ2UiLCJvbkRlbGV0ZSIsInVuaXF1ZSJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBU0EsYUFBYSxFQUFFQyxNQUFNLEVBQUVDLEtBQUssRUFBRUMsVUFBVSxFQUFFQyxNQUFNLEVBQUVDLFNBQVMsUUFBUSxVQUFVO0FBQ3RGLFNBQVNDLEVBQUUsUUFBUSxlQUFlO0FBQ2xDLFNBQVNDLE1BQU0sUUFBUSxZQUFZO0FBQ25DLFNBQVNDLE1BQU0sUUFBUSxZQUFZO0FBSW5DLE9BQU8sTUFBTUM7SUFFTEgsR0FBVztJQUlYSSxPQUFxQjtJQU1yQkMsS0FBb0I7SUFHcEJDLE9BQXFCO0lBTXJCQyxLQUFvQjtBQUM1Qjs7Ozs7Ozs7Ozs7a0JBZGtCTjtRQUNoQk8sVUFBVTs7Ozs7Ozs7OztrQkFRTU47UUFDaEJNLFVBQVU7Ozs7Ozs7O1FBbkJKO1FBQVU7O1FBQWFDLFFBQVEifQ==