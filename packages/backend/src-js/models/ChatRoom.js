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
export class MiChatRoom {
    id;
    name;
    ownerId;
    owner;
    description;
    isArchived;
}
_ts_decorate([
    PrimaryColumn(id()),
    _ts_metadata("design:type", String)
], MiChatRoom.prototype, "id", void 0);
_ts_decorate([
    Column('varchar', {
        length: 256
    }),
    _ts_metadata("design:type", String)
], MiChatRoom.prototype, "name", void 0);
_ts_decorate([
    Index(),
    Column({
        ...id()
    }),
    _ts_metadata("design:type", Object)
], MiChatRoom.prototype, "ownerId", void 0);
_ts_decorate([
    ManyToOne(()=>MiUser, {
        onDelete: 'CASCADE'
    }),
    JoinColumn(),
    _ts_metadata("design:type", Object)
], MiChatRoom.prototype, "owner", void 0);
_ts_decorate([
    Column('varchar', {
        length: 2048,
        default: ''
    }),
    _ts_metadata("design:type", String)
], MiChatRoom.prototype, "description", void 0);
_ts_decorate([
    Column('boolean', {
        default: false
    }),
    _ts_metadata("design:type", Boolean)
], MiChatRoom.prototype, "isArchived", void 0);
MiChatRoom = _ts_decorate([
    Entity('chat_room')
], MiChatRoom);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9tb2RlbHMvQ2hhdFJvb20udHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IFByaW1hcnlDb2x1bW4sIEVudGl0eSwgSW5kZXgsIEpvaW5Db2x1bW4sIENvbHVtbiwgTWFueVRvT25lIH0gZnJvbSAndHlwZW9ybSc7XG5pbXBvcnQgeyBpZCB9IGZyb20gJy4vdXRpbC9pZC5qcyc7XG5pbXBvcnQgeyBNaVVzZXIgfSBmcm9tICcuL1VzZXIuanMnO1xuXG5ARW50aXR5KCdjaGF0X3Jvb20nKVxuZXhwb3J0IGNsYXNzIE1pQ2hhdFJvb20ge1xuXHRAUHJpbWFyeUNvbHVtbihpZCgpKVxuXHRwdWJsaWMgaWQ6IHN0cmluZztcblxuXHRAQ29sdW1uKCd2YXJjaGFyJywge1xuXHRcdGxlbmd0aDogMjU2LFxuXHR9KVxuXHRwdWJsaWMgbmFtZTogc3RyaW5nO1xuXG5cdEBJbmRleCgpXG5cdEBDb2x1bW4oe1xuXHRcdC4uLmlkKCksXG5cdH0pXG5cdHB1YmxpYyBvd25lcklkOiBNaVVzZXJbJ2lkJ107XG5cblx0QE1hbnlUb09uZSgoKSA9PiBNaVVzZXIsIHtcblx0XHRvbkRlbGV0ZTogJ0NBU0NBREUnLFxuXHR9KVxuXHRASm9pbkNvbHVtbigpXG5cdHB1YmxpYyBvd25lcjogTWlVc2VyIHwgbnVsbDtcblxuXHRAQ29sdW1uKCd2YXJjaGFyJywge1xuXHRcdGxlbmd0aDogMjA0OCwgZGVmYXVsdDogJycsXG5cdH0pXG5cdHB1YmxpYyBkZXNjcmlwdGlvbjogc3RyaW5nO1xuXG5cdEBDb2x1bW4oJ2Jvb2xlYW4nLCB7XG5cdFx0ZGVmYXVsdDogZmFsc2UsXG5cdH0pXG5cdHB1YmxpYyBpc0FyY2hpdmVkOiBib29sZWFuO1xufVxuIl0sIm5hbWVzIjpbIlByaW1hcnlDb2x1bW4iLCJFbnRpdHkiLCJJbmRleCIsIkpvaW5Db2x1bW4iLCJDb2x1bW4iLCJNYW55VG9PbmUiLCJpZCIsIk1pVXNlciIsIk1pQ2hhdFJvb20iLCJuYW1lIiwib3duZXJJZCIsIm93bmVyIiwiZGVzY3JpcHRpb24iLCJpc0FyY2hpdmVkIiwibGVuZ3RoIiwib25EZWxldGUiLCJkZWZhdWx0Il0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxhQUFhLEVBQUVDLE1BQU0sRUFBRUMsS0FBSyxFQUFFQyxVQUFVLEVBQUVDLE1BQU0sRUFBRUMsU0FBUyxRQUFRLFVBQVU7QUFDdEYsU0FBU0MsRUFBRSxRQUFRLGVBQWU7QUFDbEMsU0FBU0MsTUFBTSxRQUFRLFlBQVk7QUFHbkMsT0FBTyxNQUFNQztJQUVMRixHQUFXO0lBS1hHLEtBQWE7SUFNYkMsUUFBc0I7SUFNdEJDLE1BQXFCO0lBS3JCQyxZQUFvQjtJQUtwQkMsV0FBb0I7QUFDNUI7Ozs7Ozs7UUF6QkVDLFFBQVE7Ozs7Ozs7UUFNUixHQUFHUixJQUFJOzs7OztrQkFJU0M7UUFDaEJRLFVBQVU7Ozs7Ozs7UUFNVkQsUUFBUTtRQUFNRSxTQUFTOzs7Ozs7UUFLdkJBLFNBQVMifQ==