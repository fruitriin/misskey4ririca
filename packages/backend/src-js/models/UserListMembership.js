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
import { MiUserList } from "./UserList.js";
export class MiUserListMembership {
    id;
    userId;
    user;
    userListId;
    userList;
    // タイムラインにその人のリプライまで含めるかどうか
    withReplies;
    //#region Denormalized fields
    userListUserId;
}
_ts_decorate([
    PrimaryColumn(id()),
    _ts_metadata("design:type", String)
], MiUserListMembership.prototype, "id", void 0);
_ts_decorate([
    Index(),
    Column({
        ...id(),
        comment: 'The user ID.'
    }),
    _ts_metadata("design:type", Object)
], MiUserListMembership.prototype, "userId", void 0);
_ts_decorate([
    ManyToOne(()=>MiUser, {
        onDelete: 'CASCADE'
    }),
    JoinColumn(),
    _ts_metadata("design:type", Object)
], MiUserListMembership.prototype, "user", void 0);
_ts_decorate([
    Index(),
    Column({
        ...id(),
        comment: 'The list ID.'
    }),
    _ts_metadata("design:type", Object)
], MiUserListMembership.prototype, "userListId", void 0);
_ts_decorate([
    ManyToOne(()=>MiUserList, {
        onDelete: 'CASCADE'
    }),
    JoinColumn(),
    _ts_metadata("design:type", Object)
], MiUserListMembership.prototype, "userList", void 0);
_ts_decorate([
    Column('boolean', {
        default: false
    }),
    _ts_metadata("design:type", Boolean)
], MiUserListMembership.prototype, "withReplies", void 0);
_ts_decorate([
    Column({
        ...id()
    }),
    _ts_metadata("design:type", Object)
], MiUserListMembership.prototype, "userListUserId", void 0);
MiUserListMembership = _ts_decorate([
    Entity('user_list_membership'),
    Index([
        'userId',
        'userListId'
    ], {
        unique: true
    })
], MiUserListMembership);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9tb2RlbHMvVXNlckxpc3RNZW1iZXJzaGlwLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBQcmltYXJ5Q29sdW1uLCBFbnRpdHksIEluZGV4LCBKb2luQ29sdW1uLCBDb2x1bW4sIE1hbnlUb09uZSB9IGZyb20gJ3R5cGVvcm0nO1xuaW1wb3J0IHsgaWQgfSBmcm9tICcuL3V0aWwvaWQuanMnO1xuaW1wb3J0IHsgTWlVc2VyIH0gZnJvbSAnLi9Vc2VyLmpzJztcbmltcG9ydCB7IE1pVXNlckxpc3QgfSBmcm9tICcuL1VzZXJMaXN0LmpzJztcblxuQEVudGl0eSgndXNlcl9saXN0X21lbWJlcnNoaXAnKVxuQEluZGV4KFsndXNlcklkJywgJ3VzZXJMaXN0SWQnXSwgeyB1bmlxdWU6IHRydWUgfSlcbmV4cG9ydCBjbGFzcyBNaVVzZXJMaXN0TWVtYmVyc2hpcCB7XG5cdEBQcmltYXJ5Q29sdW1uKGlkKCkpXG5cdHB1YmxpYyBpZDogc3RyaW5nO1xuXG5cdEBJbmRleCgpXG5cdEBDb2x1bW4oe1xuXHRcdC4uLmlkKCksXG5cdFx0Y29tbWVudDogJ1RoZSB1c2VyIElELicsXG5cdH0pXG5cdHB1YmxpYyB1c2VySWQ6IE1pVXNlclsnaWQnXTtcblxuXHRATWFueVRvT25lKCgpID0+IE1pVXNlciwge1xuXHRcdG9uRGVsZXRlOiAnQ0FTQ0FERScsXG5cdH0pXG5cdEBKb2luQ29sdW1uKClcblx0cHVibGljIHVzZXI6IE1pVXNlciB8IG51bGw7XG5cblx0QEluZGV4KClcblx0QENvbHVtbih7XG5cdFx0Li4uaWQoKSxcblx0XHRjb21tZW50OiAnVGhlIGxpc3QgSUQuJyxcblx0fSlcblx0cHVibGljIHVzZXJMaXN0SWQ6IE1pVXNlckxpc3RbJ2lkJ107XG5cblx0QE1hbnlUb09uZSgoKSA9PiBNaVVzZXJMaXN0LCB7XG5cdFx0b25EZWxldGU6ICdDQVNDQURFJyxcblx0fSlcblx0QEpvaW5Db2x1bW4oKVxuXHRwdWJsaWMgdXNlckxpc3Q6IE1pVXNlckxpc3QgfCBudWxsO1xuXG5cdC8vIOOCv+OCpOODoOODqeOCpOODs+OBq+OBneOBruS6uuOBruODquODl+ODqeOCpOOBvuOBp+WQq+OCgeOCi+OBi+OBqeOBhuOBi1xuXHRAQ29sdW1uKCdib29sZWFuJywge1xuXHRcdGRlZmF1bHQ6IGZhbHNlLFxuXHR9KVxuXHRwdWJsaWMgd2l0aFJlcGxpZXM6IGJvb2xlYW47XG5cblx0Ly8jcmVnaW9uIERlbm9ybWFsaXplZCBmaWVsZHNcblx0QENvbHVtbih7XG5cdFx0Li4uaWQoKSxcblx0fSlcblx0cHVibGljIHVzZXJMaXN0VXNlcklkOiBNaVVzZXJbJ2lkJ107XG5cdC8vI2VuZHJlZ2lvblxufVxuIl0sIm5hbWVzIjpbIlByaW1hcnlDb2x1bW4iLCJFbnRpdHkiLCJJbmRleCIsIkpvaW5Db2x1bW4iLCJDb2x1bW4iLCJNYW55VG9PbmUiLCJpZCIsIk1pVXNlciIsIk1pVXNlckxpc3QiLCJNaVVzZXJMaXN0TWVtYmVyc2hpcCIsInVzZXJJZCIsInVzZXIiLCJ1c2VyTGlzdElkIiwidXNlckxpc3QiLCJ3aXRoUmVwbGllcyIsInVzZXJMaXN0VXNlcklkIiwiY29tbWVudCIsIm9uRGVsZXRlIiwiZGVmYXVsdCIsInVuaXF1ZSJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBU0EsYUFBYSxFQUFFQyxNQUFNLEVBQUVDLEtBQUssRUFBRUMsVUFBVSxFQUFFQyxNQUFNLEVBQUVDLFNBQVMsUUFBUSxVQUFVO0FBQ3RGLFNBQVNDLEVBQUUsUUFBUSxlQUFlO0FBQ2xDLFNBQVNDLE1BQU0sUUFBUSxZQUFZO0FBQ25DLFNBQVNDLFVBQVUsUUFBUSxnQkFBZ0I7QUFJM0MsT0FBTyxNQUFNQztJQUVMSCxHQUFXO0lBT1hJLE9BQXFCO0lBTXJCQyxLQUFvQjtJQU9wQkMsV0FBNkI7SUFNN0JDLFNBQTRCO0lBRW5DLDJCQUEyQjtJQUlwQkMsWUFBcUI7SUFFNUIsNkJBQTZCO0lBSXRCQyxlQUE2QjtBQUVyQzs7Ozs7Ozs7UUFwQ0UsR0FBR1QsSUFBSTtRQUNQVSxTQUFTOzs7OztrQkFJT1Q7UUFDaEJVLFVBQVU7Ozs7Ozs7O1FBT1YsR0FBR1gsSUFBSTtRQUNQVSxTQUFTOzs7OztrQkFJT1I7UUFDaEJTLFVBQVU7Ozs7Ozs7UUFPVkMsU0FBUzs7Ozs7O1FBTVQsR0FBR1osSUFBSTs7Ozs7OztRQXZDRDtRQUFVOztRQUFpQmEsUUFBUSJ9