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
import { MiChannel } from "./Channel.js";
export class MiChannelFavorite {
    id;
    channelId;
    channel;
    userId;
    user;
}
_ts_decorate([
    PrimaryColumn(id()),
    _ts_metadata("design:type", String)
], MiChannelFavorite.prototype, "id", void 0);
_ts_decorate([
    Index(),
    Column({
        ...id()
    }),
    _ts_metadata("design:type", Object)
], MiChannelFavorite.prototype, "channelId", void 0);
_ts_decorate([
    ManyToOne(()=>MiChannel, {
        onDelete: 'CASCADE'
    }),
    JoinColumn(),
    _ts_metadata("design:type", Object)
], MiChannelFavorite.prototype, "channel", void 0);
_ts_decorate([
    Index(),
    Column({
        ...id()
    }),
    _ts_metadata("design:type", Object)
], MiChannelFavorite.prototype, "userId", void 0);
_ts_decorate([
    ManyToOne(()=>MiUser, {
        onDelete: 'CASCADE'
    }),
    JoinColumn(),
    _ts_metadata("design:type", Object)
], MiChannelFavorite.prototype, "user", void 0);
MiChannelFavorite = _ts_decorate([
    Entity('channel_favorite'),
    Index([
        'userId',
        'channelId'
    ], {
        unique: true
    })
], MiChannelFavorite);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9tb2RlbHMvQ2hhbm5lbEZhdm9yaXRlLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBQcmltYXJ5Q29sdW1uLCBFbnRpdHksIEluZGV4LCBKb2luQ29sdW1uLCBDb2x1bW4sIE1hbnlUb09uZSB9IGZyb20gJ3R5cGVvcm0nO1xuaW1wb3J0IHsgaWQgfSBmcm9tICcuL3V0aWwvaWQuanMnO1xuaW1wb3J0IHsgTWlVc2VyIH0gZnJvbSAnLi9Vc2VyLmpzJztcbmltcG9ydCB7IE1pQ2hhbm5lbCB9IGZyb20gJy4vQ2hhbm5lbC5qcyc7XG5cbkBFbnRpdHkoJ2NoYW5uZWxfZmF2b3JpdGUnKVxuQEluZGV4KFsndXNlcklkJywgJ2NoYW5uZWxJZCddLCB7IHVuaXF1ZTogdHJ1ZSB9KVxuZXhwb3J0IGNsYXNzIE1pQ2hhbm5lbEZhdm9yaXRlIHtcblx0QFByaW1hcnlDb2x1bW4oaWQoKSlcblx0cHVibGljIGlkOiBzdHJpbmc7XG5cblx0QEluZGV4KClcblx0QENvbHVtbih7XG5cdFx0Li4uaWQoKSxcblx0fSlcblx0cHVibGljIGNoYW5uZWxJZDogTWlDaGFubmVsWydpZCddO1xuXG5cdEBNYW55VG9PbmUoKCkgPT4gTWlDaGFubmVsLCB7XG5cdFx0b25EZWxldGU6ICdDQVNDQURFJyxcblx0fSlcblx0QEpvaW5Db2x1bW4oKVxuXHRwdWJsaWMgY2hhbm5lbDogTWlDaGFubmVsIHwgbnVsbDtcblxuXHRASW5kZXgoKVxuXHRAQ29sdW1uKHtcblx0XHQuLi5pZCgpLFxuXHR9KVxuXHRwdWJsaWMgdXNlcklkOiBNaVVzZXJbJ2lkJ107XG5cblx0QE1hbnlUb09uZSgoKSA9PiBNaVVzZXIsIHtcblx0XHRvbkRlbGV0ZTogJ0NBU0NBREUnLFxuXHR9KVxuXHRASm9pbkNvbHVtbigpXG5cdHB1YmxpYyB1c2VyOiBNaVVzZXIgfCBudWxsO1xufVxuIl0sIm5hbWVzIjpbIlByaW1hcnlDb2x1bW4iLCJFbnRpdHkiLCJJbmRleCIsIkpvaW5Db2x1bW4iLCJDb2x1bW4iLCJNYW55VG9PbmUiLCJpZCIsIk1pVXNlciIsIk1pQ2hhbm5lbCIsIk1pQ2hhbm5lbEZhdm9yaXRlIiwiY2hhbm5lbElkIiwiY2hhbm5lbCIsInVzZXJJZCIsInVzZXIiLCJvbkRlbGV0ZSIsInVuaXF1ZSJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBU0EsYUFBYSxFQUFFQyxNQUFNLEVBQUVDLEtBQUssRUFBRUMsVUFBVSxFQUFFQyxNQUFNLEVBQUVDLFNBQVMsUUFBUSxVQUFVO0FBQ3RGLFNBQVNDLEVBQUUsUUFBUSxlQUFlO0FBQ2xDLFNBQVNDLE1BQU0sUUFBUSxZQUFZO0FBQ25DLFNBQVNDLFNBQVMsUUFBUSxlQUFlO0FBSXpDLE9BQU8sTUFBTUM7SUFFTEgsR0FBVztJQU1YSSxVQUEyQjtJQU0zQkMsUUFBMEI7SUFNMUJDLE9BQXFCO0lBTXJCQyxLQUFvQjtBQUM1Qjs7Ozs7Ozs7UUFyQkUsR0FBR1AsSUFBSTs7Ozs7a0JBSVNFO1FBQ2hCTSxVQUFVOzs7Ozs7OztRQU9WLEdBQUdSLElBQUk7Ozs7O2tCQUlTQztRQUNoQk8sVUFBVTs7Ozs7Ozs7UUF4Qko7UUFBVTs7UUFBZ0JDLFFBQVEifQ==