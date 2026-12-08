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
import { MiFlash } from "./Flash.js";
export class MiFlashLike {
    id;
    userId;
    user;
    flashId;
    flash;
}
_ts_decorate([
    PrimaryColumn(id()),
    _ts_metadata("design:type", String)
], MiFlashLike.prototype, "id", void 0);
_ts_decorate([
    Index(),
    Column(id()),
    _ts_metadata("design:type", Object)
], MiFlashLike.prototype, "userId", void 0);
_ts_decorate([
    ManyToOne(()=>MiUser, {
        onDelete: 'CASCADE'
    }),
    JoinColumn(),
    _ts_metadata("design:type", Object)
], MiFlashLike.prototype, "user", void 0);
_ts_decorate([
    Column(id()),
    _ts_metadata("design:type", Object)
], MiFlashLike.prototype, "flashId", void 0);
_ts_decorate([
    ManyToOne(()=>MiFlash, {
        onDelete: 'CASCADE'
    }),
    JoinColumn(),
    _ts_metadata("design:type", Object)
], MiFlashLike.prototype, "flash", void 0);
MiFlashLike = _ts_decorate([
    Entity('flash_like'),
    Index([
        'userId',
        'flashId'
    ], {
        unique: true
    })
], MiFlashLike);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9tb2RlbHMvRmxhc2hMaWtlLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBQcmltYXJ5Q29sdW1uLCBFbnRpdHksIEluZGV4LCBKb2luQ29sdW1uLCBDb2x1bW4sIE1hbnlUb09uZSB9IGZyb20gJ3R5cGVvcm0nO1xuaW1wb3J0IHsgaWQgfSBmcm9tICcuL3V0aWwvaWQuanMnO1xuaW1wb3J0IHsgTWlVc2VyIH0gZnJvbSAnLi9Vc2VyLmpzJztcbmltcG9ydCB7IE1pRmxhc2ggfSBmcm9tICcuL0ZsYXNoLmpzJztcblxuQEVudGl0eSgnZmxhc2hfbGlrZScpXG5ASW5kZXgoWyd1c2VySWQnLCAnZmxhc2hJZCddLCB7IHVuaXF1ZTogdHJ1ZSB9KVxuZXhwb3J0IGNsYXNzIE1pRmxhc2hMaWtlIHtcblx0QFByaW1hcnlDb2x1bW4oaWQoKSlcblx0cHVibGljIGlkOiBzdHJpbmc7XG5cblx0QEluZGV4KClcblx0QENvbHVtbihpZCgpKVxuXHRwdWJsaWMgdXNlcklkOiBNaVVzZXJbJ2lkJ107XG5cblx0QE1hbnlUb09uZSgoKSA9PiBNaVVzZXIsIHtcblx0XHRvbkRlbGV0ZTogJ0NBU0NBREUnLFxuXHR9KVxuXHRASm9pbkNvbHVtbigpXG5cdHB1YmxpYyB1c2VyOiBNaVVzZXIgfCBudWxsO1xuXG5cdEBDb2x1bW4oaWQoKSlcblx0cHVibGljIGZsYXNoSWQ6IE1pRmxhc2hbJ2lkJ107XG5cblx0QE1hbnlUb09uZSgoKSA9PiBNaUZsYXNoLCB7XG5cdFx0b25EZWxldGU6ICdDQVNDQURFJyxcblx0fSlcblx0QEpvaW5Db2x1bW4oKVxuXHRwdWJsaWMgZmxhc2g6IE1pRmxhc2ggfCBudWxsO1xufVxuIl0sIm5hbWVzIjpbIlByaW1hcnlDb2x1bW4iLCJFbnRpdHkiLCJJbmRleCIsIkpvaW5Db2x1bW4iLCJDb2x1bW4iLCJNYW55VG9PbmUiLCJpZCIsIk1pVXNlciIsIk1pRmxhc2giLCJNaUZsYXNoTGlrZSIsInVzZXJJZCIsInVzZXIiLCJmbGFzaElkIiwiZmxhc2giLCJvbkRlbGV0ZSIsInVuaXF1ZSJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBU0EsYUFBYSxFQUFFQyxNQUFNLEVBQUVDLEtBQUssRUFBRUMsVUFBVSxFQUFFQyxNQUFNLEVBQUVDLFNBQVMsUUFBUSxVQUFVO0FBQ3RGLFNBQVNDLEVBQUUsUUFBUSxlQUFlO0FBQ2xDLFNBQVNDLE1BQU0sUUFBUSxZQUFZO0FBQ25DLFNBQVNDLE9BQU8sUUFBUSxhQUFhO0FBSXJDLE9BQU8sTUFBTUM7SUFFTEgsR0FBVztJQUlYSSxPQUFxQjtJQU1yQkMsS0FBb0I7SUFHcEJDLFFBQXVCO0lBTXZCQyxNQUFzQjtBQUM5Qjs7Ozs7Ozs7Ozs7a0JBZGtCTjtRQUNoQk8sVUFBVTs7Ozs7Ozs7OztrQkFRTU47UUFDaEJNLFVBQVU7Ozs7Ozs7O1FBbkJKO1FBQVU7O1FBQWNDLFFBQVEifQ==