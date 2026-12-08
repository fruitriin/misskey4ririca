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
 */ import { PrimaryColumn, Entity, Index, Column, ManyToOne, JoinColumn, OneToOne } from "typeorm";
import { id } from "./util/id.js";
import { MiUser } from "./User.js";
export class MiRegistrationTicket {
    id;
    code;
    expiresAt;
    createdBy;
    createdById;
    usedBy;
    usedById;
    usedAt;
    pendingUserId;
}
_ts_decorate([
    PrimaryColumn(id()),
    _ts_metadata("design:type", String)
], MiRegistrationTicket.prototype, "id", void 0);
_ts_decorate([
    Index({
        unique: true
    }),
    Column('varchar', {
        length: 64
    }),
    _ts_metadata("design:type", String)
], MiRegistrationTicket.prototype, "code", void 0);
_ts_decorate([
    Column('timestamp with time zone', {
        nullable: true
    }),
    _ts_metadata("design:type", Object)
], MiRegistrationTicket.prototype, "expiresAt", void 0);
_ts_decorate([
    ManyToOne(()=>MiUser, {
        onDelete: 'CASCADE'
    }),
    JoinColumn(),
    _ts_metadata("design:type", Object)
], MiRegistrationTicket.prototype, "createdBy", void 0);
_ts_decorate([
    Index(),
    Column({
        ...id(),
        nullable: true
    }),
    _ts_metadata("design:type", Object)
], MiRegistrationTicket.prototype, "createdById", void 0);
_ts_decorate([
    OneToOne(()=>MiUser, {
        onDelete: 'CASCADE'
    }),
    JoinColumn(),
    _ts_metadata("design:type", Object)
], MiRegistrationTicket.prototype, "usedBy", void 0);
_ts_decorate([
    Index(),
    Column({
        ...id(),
        nullable: true
    }),
    _ts_metadata("design:type", Object)
], MiRegistrationTicket.prototype, "usedById", void 0);
_ts_decorate([
    Column('timestamp with time zone', {
        nullable: true
    }),
    _ts_metadata("design:type", Object)
], MiRegistrationTicket.prototype, "usedAt", void 0);
_ts_decorate([
    Column('varchar', {
        length: 32,
        nullable: true
    }),
    _ts_metadata("design:type", Object)
], MiRegistrationTicket.prototype, "pendingUserId", void 0);
MiRegistrationTicket = _ts_decorate([
    Entity('registration_ticket')
], MiRegistrationTicket);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9tb2RlbHMvUmVnaXN0cmF0aW9uVGlja2V0LnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBQcmltYXJ5Q29sdW1uLCBFbnRpdHksIEluZGV4LCBDb2x1bW4sIE1hbnlUb09uZSwgSm9pbkNvbHVtbiwgT25lVG9PbmUgfSBmcm9tICd0eXBlb3JtJztcbmltcG9ydCB7IGlkIH0gZnJvbSAnLi91dGlsL2lkLmpzJztcbmltcG9ydCB7IE1pVXNlciB9IGZyb20gJy4vVXNlci5qcyc7XG5cbkBFbnRpdHkoJ3JlZ2lzdHJhdGlvbl90aWNrZXQnKVxuZXhwb3J0IGNsYXNzIE1pUmVnaXN0cmF0aW9uVGlja2V0IHtcblx0QFByaW1hcnlDb2x1bW4oaWQoKSlcblx0cHVibGljIGlkOiBzdHJpbmc7XG5cblx0QEluZGV4KHsgdW5pcXVlOiB0cnVlIH0pXG5cdEBDb2x1bW4oJ3ZhcmNoYXInLCB7XG5cdFx0bGVuZ3RoOiA2NCxcblx0fSlcblx0cHVibGljIGNvZGU6IHN0cmluZztcblxuXHRAQ29sdW1uKCd0aW1lc3RhbXAgd2l0aCB0aW1lIHpvbmUnLCB7XG5cdFx0bnVsbGFibGU6IHRydWUsXG5cdH0pXG5cdHB1YmxpYyBleHBpcmVzQXQ6IERhdGUgfCBudWxsO1xuXG5cdEBNYW55VG9PbmUoKCkgPT4gTWlVc2VyLCB7XG5cdFx0b25EZWxldGU6ICdDQVNDQURFJyxcblx0fSlcblx0QEpvaW5Db2x1bW4oKVxuXHRwdWJsaWMgY3JlYXRlZEJ5OiBNaVVzZXIgfCBudWxsO1xuXG5cdEBJbmRleCgpXG5cdEBDb2x1bW4oe1xuXHRcdC4uLmlkKCksXG5cdFx0bnVsbGFibGU6IHRydWUsXG5cdH0pXG5cdHB1YmxpYyBjcmVhdGVkQnlJZDogTWlVc2VyWydpZCddIHwgbnVsbDtcblxuXHRAT25lVG9PbmUoKCkgPT4gTWlVc2VyLCB7XG5cdFx0b25EZWxldGU6ICdDQVNDQURFJyxcblx0fSlcblx0QEpvaW5Db2x1bW4oKVxuXHRwdWJsaWMgdXNlZEJ5OiBNaVVzZXIgfCBudWxsO1xuXG5cdEBJbmRleCgpXG5cdEBDb2x1bW4oe1xuXHRcdC4uLmlkKCksXG5cdFx0bnVsbGFibGU6IHRydWUsXG5cdH0pXG5cdHB1YmxpYyB1c2VkQnlJZDogTWlVc2VyWydpZCddIHwgbnVsbDtcblxuXHRAQ29sdW1uKCd0aW1lc3RhbXAgd2l0aCB0aW1lIHpvbmUnLCB7XG5cdFx0bnVsbGFibGU6IHRydWUsXG5cdH0pXG5cdHB1YmxpYyB1c2VkQXQ6IERhdGUgfCBudWxsO1xuXG5cdEBDb2x1bW4oJ3ZhcmNoYXInLCB7XG5cdFx0bGVuZ3RoOiAzMixcblx0XHRudWxsYWJsZTogdHJ1ZSxcblx0fSlcblx0cHVibGljIHBlbmRpbmdVc2VySWQ6IHN0cmluZyB8IG51bGw7XG59XG4iXSwibmFtZXMiOlsiUHJpbWFyeUNvbHVtbiIsIkVudGl0eSIsIkluZGV4IiwiQ29sdW1uIiwiTWFueVRvT25lIiwiSm9pbkNvbHVtbiIsIk9uZVRvT25lIiwiaWQiLCJNaVVzZXIiLCJNaVJlZ2lzdHJhdGlvblRpY2tldCIsImNvZGUiLCJleHBpcmVzQXQiLCJjcmVhdGVkQnkiLCJjcmVhdGVkQnlJZCIsInVzZWRCeSIsInVzZWRCeUlkIiwidXNlZEF0IiwicGVuZGluZ1VzZXJJZCIsInVuaXF1ZSIsImxlbmd0aCIsIm51bGxhYmxlIiwib25EZWxldGUiXSwibWFwcGluZ3MiOiI7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLGFBQWEsRUFBRUMsTUFBTSxFQUFFQyxLQUFLLEVBQUVDLE1BQU0sRUFBRUMsU0FBUyxFQUFFQyxVQUFVLEVBQUVDLFFBQVEsUUFBUSxVQUFVO0FBQ2hHLFNBQVNDLEVBQUUsUUFBUSxlQUFlO0FBQ2xDLFNBQVNDLE1BQU0sUUFBUSxZQUFZO0FBR25DLE9BQU8sTUFBTUM7SUFFTEYsR0FBVztJQU1YRyxLQUFhO0lBS2JDLFVBQXVCO0lBTXZCQyxVQUF5QjtJQU96QkMsWUFBaUM7SUFNakNDLE9BQXNCO0lBT3RCQyxTQUE4QjtJQUs5QkMsT0FBb0I7SUFNcEJDLGNBQTZCO0FBQ3JDOzs7Ozs7O1FBL0NVQyxRQUFROzs7UUFFaEJDLFFBQVE7Ozs7OztRQUtSQyxVQUFVOzs7OztrQkFJTVo7UUFDaEJhLFVBQVU7Ozs7Ozs7O1FBT1YsR0FBR2QsSUFBSTtRQUNQYSxVQUFVOzs7OztpQkFJS1o7UUFDZmEsVUFBVTs7Ozs7Ozs7UUFPVixHQUFHZCxJQUFJO1FBQ1BhLFVBQVU7Ozs7OztRQUtWQSxVQUFVOzs7Ozs7UUFLVkQsUUFBUTtRQUNSQyxVQUFVIn0=