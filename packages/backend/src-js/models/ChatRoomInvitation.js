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
import { MiChatRoom } from "./ChatRoom.js";
export class MiChatRoomInvitation {
    id;
    userId;
    user;
    roomId;
    room;
    ignored;
}
_ts_decorate([
    PrimaryColumn(id()),
    _ts_metadata("design:type", String)
], MiChatRoomInvitation.prototype, "id", void 0);
_ts_decorate([
    Index(),
    Column({
        ...id()
    }),
    _ts_metadata("design:type", Object)
], MiChatRoomInvitation.prototype, "userId", void 0);
_ts_decorate([
    ManyToOne(()=>MiUser, {
        onDelete: 'CASCADE'
    }),
    JoinColumn(),
    _ts_metadata("design:type", Object)
], MiChatRoomInvitation.prototype, "user", void 0);
_ts_decorate([
    Index(),
    Column({
        ...id()
    }),
    _ts_metadata("design:type", Object)
], MiChatRoomInvitation.prototype, "roomId", void 0);
_ts_decorate([
    ManyToOne(()=>MiChatRoom, {
        onDelete: 'CASCADE'
    }),
    JoinColumn(),
    _ts_metadata("design:type", Object)
], MiChatRoomInvitation.prototype, "room", void 0);
_ts_decorate([
    Column('boolean', {
        default: false
    }),
    _ts_metadata("design:type", Boolean)
], MiChatRoomInvitation.prototype, "ignored", void 0);
MiChatRoomInvitation = _ts_decorate([
    Entity('chat_room_invitation'),
    Index([
        'userId',
        'roomId'
    ], {
        unique: true
    })
], MiChatRoomInvitation);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9tb2RlbHMvQ2hhdFJvb21JbnZpdGF0aW9uLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBQcmltYXJ5Q29sdW1uLCBFbnRpdHksIEluZGV4LCBKb2luQ29sdW1uLCBDb2x1bW4sIE1hbnlUb09uZSB9IGZyb20gJ3R5cGVvcm0nO1xuaW1wb3J0IHsgaWQgfSBmcm9tICcuL3V0aWwvaWQuanMnO1xuaW1wb3J0IHsgTWlVc2VyIH0gZnJvbSAnLi9Vc2VyLmpzJztcbmltcG9ydCB7IE1pQ2hhdFJvb20gfSBmcm9tICcuL0NoYXRSb29tLmpzJztcblxuQEVudGl0eSgnY2hhdF9yb29tX2ludml0YXRpb24nKVxuQEluZGV4KFsndXNlcklkJywgJ3Jvb21JZCddLCB7IHVuaXF1ZTogdHJ1ZSB9KVxuZXhwb3J0IGNsYXNzIE1pQ2hhdFJvb21JbnZpdGF0aW9uIHtcblx0QFByaW1hcnlDb2x1bW4oaWQoKSlcblx0cHVibGljIGlkOiBzdHJpbmc7XG5cblx0QEluZGV4KClcblx0QENvbHVtbih7XG5cdFx0Li4uaWQoKSxcblx0fSlcblx0cHVibGljIHVzZXJJZDogTWlVc2VyWydpZCddO1xuXG5cdEBNYW55VG9PbmUoKCkgPT4gTWlVc2VyLCB7XG5cdFx0b25EZWxldGU6ICdDQVNDQURFJyxcblx0fSlcblx0QEpvaW5Db2x1bW4oKVxuXHRwdWJsaWMgdXNlcjogTWlVc2VyIHwgbnVsbDtcblxuXHRASW5kZXgoKVxuXHRAQ29sdW1uKHtcblx0XHQuLi5pZCgpLFxuXHR9KVxuXHRwdWJsaWMgcm9vbUlkOiBNaUNoYXRSb29tWydpZCddO1xuXG5cdEBNYW55VG9PbmUoKCkgPT4gTWlDaGF0Um9vbSwge1xuXHRcdG9uRGVsZXRlOiAnQ0FTQ0FERScsXG5cdH0pXG5cdEBKb2luQ29sdW1uKClcblx0cHVibGljIHJvb206IE1pQ2hhdFJvb20gfCBudWxsO1xuXG5cdEBDb2x1bW4oJ2Jvb2xlYW4nLCB7XG5cdFx0ZGVmYXVsdDogZmFsc2UsXG5cdH0pXG5cdHB1YmxpYyBpZ25vcmVkOiBib29sZWFuO1xufVxuIl0sIm5hbWVzIjpbIlByaW1hcnlDb2x1bW4iLCJFbnRpdHkiLCJJbmRleCIsIkpvaW5Db2x1bW4iLCJDb2x1bW4iLCJNYW55VG9PbmUiLCJpZCIsIk1pVXNlciIsIk1pQ2hhdFJvb20iLCJNaUNoYXRSb29tSW52aXRhdGlvbiIsInVzZXJJZCIsInVzZXIiLCJyb29tSWQiLCJyb29tIiwiaWdub3JlZCIsIm9uRGVsZXRlIiwiZGVmYXVsdCIsInVuaXF1ZSJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBU0EsYUFBYSxFQUFFQyxNQUFNLEVBQUVDLEtBQUssRUFBRUMsVUFBVSxFQUFFQyxNQUFNLEVBQUVDLFNBQVMsUUFBUSxVQUFVO0FBQ3RGLFNBQVNDLEVBQUUsUUFBUSxlQUFlO0FBQ2xDLFNBQVNDLE1BQU0sUUFBUSxZQUFZO0FBQ25DLFNBQVNDLFVBQVUsUUFBUSxnQkFBZ0I7QUFJM0MsT0FBTyxNQUFNQztJQUVMSCxHQUFXO0lBTVhJLE9BQXFCO0lBTXJCQyxLQUFvQjtJQU1wQkMsT0FBeUI7SUFNekJDLEtBQXdCO0lBS3hCQyxRQUFpQjtBQUN6Qjs7Ozs7Ozs7UUExQkUsR0FBR1IsSUFBSTs7Ozs7a0JBSVNDO1FBQ2hCUSxVQUFVOzs7Ozs7OztRQU9WLEdBQUdULElBQUk7Ozs7O2tCQUlTRTtRQUNoQk8sVUFBVTs7Ozs7OztRQU1WQyxTQUFTOzs7Ozs7O1FBOUJIO1FBQVU7O1FBQWFDLFFBQVEifQ==