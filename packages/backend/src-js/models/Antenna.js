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
export class MiAntenna {
    id;
    lastUsedAt;
    userId;
    user;
    name;
    src;
    userListId;
    userList;
    users;
    keywords;
    excludeKeywords;
    caseSensitive;
    excludeBots;
    withReplies;
    withFile;
    expression;
    isActive;
    localOnly;
    excludeNotesInSensitiveChannel;
} // Note for future developers: When you added a new column,
 // You should update ExportAntennaProcessorService and ImportAntennaProcessorService
 // to export and import antennas correctly.
_ts_decorate([
    PrimaryColumn(id()),
    _ts_metadata("design:type", String)
], MiAntenna.prototype, "id", void 0);
_ts_decorate([
    Index(),
    Column('timestamp with time zone'),
    _ts_metadata("design:type", typeof Date === "undefined" ? Object : Date)
], MiAntenna.prototype, "lastUsedAt", void 0);
_ts_decorate([
    Index(),
    Column({
        ...id(),
        comment: 'The owner ID.'
    }),
    _ts_metadata("design:type", Object)
], MiAntenna.prototype, "userId", void 0);
_ts_decorate([
    ManyToOne(()=>MiUser, {
        onDelete: 'CASCADE'
    }),
    JoinColumn(),
    _ts_metadata("design:type", Object)
], MiAntenna.prototype, "user", void 0);
_ts_decorate([
    Column('varchar', {
        length: 128,
        comment: 'The name of the Antenna.'
    }),
    _ts_metadata("design:type", String)
], MiAntenna.prototype, "name", void 0);
_ts_decorate([
    Column('enum', {
        enum: [
            'home',
            'all',
            'users',
            'list',
            'users_blacklist'
        ]
    }),
    _ts_metadata("design:type", String)
], MiAntenna.prototype, "src", void 0);
_ts_decorate([
    Column({
        ...id(),
        nullable: true
    }),
    _ts_metadata("design:type", Object)
], MiAntenna.prototype, "userListId", void 0);
_ts_decorate([
    ManyToOne(()=>MiUserList, {
        onDelete: 'CASCADE'
    }),
    JoinColumn(),
    _ts_metadata("design:type", Object)
], MiAntenna.prototype, "userList", void 0);
_ts_decorate([
    Column('varchar', {
        length: 1024,
        array: true,
        default: '{}'
    }),
    _ts_metadata("design:type", Array)
], MiAntenna.prototype, "users", void 0);
_ts_decorate([
    Column('jsonb', {
        default: []
    }),
    _ts_metadata("design:type", Array)
], MiAntenna.prototype, "keywords", void 0);
_ts_decorate([
    Column('jsonb', {
        default: []
    }),
    _ts_metadata("design:type", Array)
], MiAntenna.prototype, "excludeKeywords", void 0);
_ts_decorate([
    Column('boolean', {
        default: false
    }),
    _ts_metadata("design:type", Boolean)
], MiAntenna.prototype, "caseSensitive", void 0);
_ts_decorate([
    Column('boolean', {
        default: false
    }),
    _ts_metadata("design:type", Boolean)
], MiAntenna.prototype, "excludeBots", void 0);
_ts_decorate([
    Column('boolean', {
        default: false
    }),
    _ts_metadata("design:type", Boolean)
], MiAntenna.prototype, "withReplies", void 0);
_ts_decorate([
    Column('boolean'),
    _ts_metadata("design:type", Boolean)
], MiAntenna.prototype, "withFile", void 0);
_ts_decorate([
    Column('varchar', {
        length: 2048,
        nullable: true
    }),
    _ts_metadata("design:type", Object)
], MiAntenna.prototype, "expression", void 0);
_ts_decorate([
    Index(),
    Column('boolean', {
        default: true
    }),
    _ts_metadata("design:type", Boolean)
], MiAntenna.prototype, "isActive", void 0);
_ts_decorate([
    Column('boolean', {
        default: false
    }),
    _ts_metadata("design:type", Boolean)
], MiAntenna.prototype, "localOnly", void 0);
_ts_decorate([
    Column('boolean', {
        default: false
    }),
    _ts_metadata("design:type", Boolean)
], MiAntenna.prototype, "excludeNotesInSensitiveChannel", void 0);
MiAntenna = _ts_decorate([
    Entity('antenna')
], MiAntenna);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9tb2RlbHMvQW50ZW5uYS50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgUHJpbWFyeUNvbHVtbiwgRW50aXR5LCBJbmRleCwgSm9pbkNvbHVtbiwgQ29sdW1uLCBNYW55VG9PbmUgfSBmcm9tICd0eXBlb3JtJztcbmltcG9ydCB7IGlkIH0gZnJvbSAnLi91dGlsL2lkLmpzJztcbmltcG9ydCB7IE1pVXNlciB9IGZyb20gJy4vVXNlci5qcyc7XG5pbXBvcnQgeyBNaVVzZXJMaXN0IH0gZnJvbSAnLi9Vc2VyTGlzdC5qcyc7XG5cbkBFbnRpdHkoJ2FudGVubmEnKVxuZXhwb3J0IGNsYXNzIE1pQW50ZW5uYSB7XG5cdEBQcmltYXJ5Q29sdW1uKGlkKCkpXG5cdHB1YmxpYyBpZDogc3RyaW5nO1xuXG5cdEBJbmRleCgpXG5cdEBDb2x1bW4oJ3RpbWVzdGFtcCB3aXRoIHRpbWUgem9uZScpXG5cdHB1YmxpYyBsYXN0VXNlZEF0OiBEYXRlO1xuXG5cdEBJbmRleCgpXG5cdEBDb2x1bW4oe1xuXHRcdC4uLmlkKCksXG5cdFx0Y29tbWVudDogJ1RoZSBvd25lciBJRC4nLFxuXHR9KVxuXHRwdWJsaWMgdXNlcklkOiBNaVVzZXJbJ2lkJ107XG5cblx0QE1hbnlUb09uZSgoKSA9PiBNaVVzZXIsIHtcblx0XHRvbkRlbGV0ZTogJ0NBU0NBREUnLFxuXHR9KVxuXHRASm9pbkNvbHVtbigpXG5cdHB1YmxpYyB1c2VyOiBNaVVzZXIgfCBudWxsO1xuXG5cdEBDb2x1bW4oJ3ZhcmNoYXInLCB7XG5cdFx0bGVuZ3RoOiAxMjgsXG5cdFx0Y29tbWVudDogJ1RoZSBuYW1lIG9mIHRoZSBBbnRlbm5hLicsXG5cdH0pXG5cdHB1YmxpYyBuYW1lOiBzdHJpbmc7XG5cblx0QENvbHVtbignZW51bScsIHsgZW51bTogWydob21lJywgJ2FsbCcsICd1c2VycycsICdsaXN0JywgJ3VzZXJzX2JsYWNrbGlzdCddIH0pXG5cdHB1YmxpYyBzcmM6ICdob21lJyB8ICdhbGwnIHwgJ3VzZXJzJyB8ICdsaXN0JyB8ICd1c2Vyc19ibGFja2xpc3QnO1xuXG5cdEBDb2x1bW4oe1xuXHRcdC4uLmlkKCksXG5cdFx0bnVsbGFibGU6IHRydWUsXG5cdH0pXG5cdHB1YmxpYyB1c2VyTGlzdElkOiBNaVVzZXJMaXN0WydpZCddIHwgbnVsbDtcblxuXHRATWFueVRvT25lKCgpID0+IE1pVXNlckxpc3QsIHtcblx0XHRvbkRlbGV0ZTogJ0NBU0NBREUnLFxuXHR9KVxuXHRASm9pbkNvbHVtbigpXG5cdHB1YmxpYyB1c2VyTGlzdDogTWlVc2VyTGlzdCB8IG51bGw7XG5cblx0QENvbHVtbigndmFyY2hhcicsIHtcblx0XHRsZW5ndGg6IDEwMjQsIGFycmF5OiB0cnVlLFxuXHRcdGRlZmF1bHQ6ICd7fScsXG5cdH0pXG5cdHB1YmxpYyB1c2Vyczogc3RyaW5nW107XG5cblx0QENvbHVtbignanNvbmInLCB7XG5cdFx0ZGVmYXVsdDogW10sXG5cdH0pXG5cdHB1YmxpYyBrZXl3b3Jkczogc3RyaW5nW11bXTtcblxuXHRAQ29sdW1uKCdqc29uYicsIHtcblx0XHRkZWZhdWx0OiBbXSxcblx0fSlcblx0cHVibGljIGV4Y2x1ZGVLZXl3b3Jkczogc3RyaW5nW11bXTtcblxuXHRAQ29sdW1uKCdib29sZWFuJywge1xuXHRcdGRlZmF1bHQ6IGZhbHNlLFxuXHR9KVxuXHRwdWJsaWMgY2FzZVNlbnNpdGl2ZTogYm9vbGVhbjtcblxuXHRAQ29sdW1uKCdib29sZWFuJywge1xuXHRcdGRlZmF1bHQ6IGZhbHNlLFxuXHR9KVxuXHRwdWJsaWMgZXhjbHVkZUJvdHM6IGJvb2xlYW47XG5cblx0QENvbHVtbignYm9vbGVhbicsIHtcblx0XHRkZWZhdWx0OiBmYWxzZSxcblx0fSlcblx0cHVibGljIHdpdGhSZXBsaWVzOiBib29sZWFuO1xuXG5cdEBDb2x1bW4oJ2Jvb2xlYW4nKVxuXHRwdWJsaWMgd2l0aEZpbGU6IGJvb2xlYW47XG5cblx0QENvbHVtbigndmFyY2hhcicsIHtcblx0XHRsZW5ndGg6IDIwNDgsIG51bGxhYmxlOiB0cnVlLFxuXHR9KVxuXHRwdWJsaWMgZXhwcmVzc2lvbjogc3RyaW5nIHwgbnVsbDtcblxuXHRASW5kZXgoKVxuXHRAQ29sdW1uKCdib29sZWFuJywge1xuXHRcdGRlZmF1bHQ6IHRydWUsXG5cdH0pXG5cdHB1YmxpYyBpc0FjdGl2ZTogYm9vbGVhbjtcblxuXHRAQ29sdW1uKCdib29sZWFuJywge1xuXHRcdGRlZmF1bHQ6IGZhbHNlLFxuXHR9KVxuXHRwdWJsaWMgbG9jYWxPbmx5OiBib29sZWFuO1xuXG5cdEBDb2x1bW4oJ2Jvb2xlYW4nLCB7XG5cdFx0ZGVmYXVsdDogZmFsc2UsXG5cdH0pXG5cdHB1YmxpYyBleGNsdWRlTm90ZXNJblNlbnNpdGl2ZUNoYW5uZWw6IGJvb2xlYW47XG59XG4vLyBOb3RlIGZvciBmdXR1cmUgZGV2ZWxvcGVyczogV2hlbiB5b3UgYWRkZWQgYSBuZXcgY29sdW1uLFxuLy8gWW91IHNob3VsZCB1cGRhdGUgRXhwb3J0QW50ZW5uYVByb2Nlc3NvclNlcnZpY2UgYW5kIEltcG9ydEFudGVubmFQcm9jZXNzb3JTZXJ2aWNlXG4vLyB0byBleHBvcnQgYW5kIGltcG9ydCBhbnRlbm5hcyBjb3JyZWN0bHkuXG4iXSwibmFtZXMiOlsiUHJpbWFyeUNvbHVtbiIsIkVudGl0eSIsIkluZGV4IiwiSm9pbkNvbHVtbiIsIkNvbHVtbiIsIk1hbnlUb09uZSIsImlkIiwiTWlVc2VyIiwiTWlVc2VyTGlzdCIsIk1pQW50ZW5uYSIsImxhc3RVc2VkQXQiLCJ1c2VySWQiLCJ1c2VyIiwibmFtZSIsInNyYyIsInVzZXJMaXN0SWQiLCJ1c2VyTGlzdCIsInVzZXJzIiwia2V5d29yZHMiLCJleGNsdWRlS2V5d29yZHMiLCJjYXNlU2Vuc2l0aXZlIiwiZXhjbHVkZUJvdHMiLCJ3aXRoUmVwbGllcyIsIndpdGhGaWxlIiwiZXhwcmVzc2lvbiIsImlzQWN0aXZlIiwibG9jYWxPbmx5IiwiZXhjbHVkZU5vdGVzSW5TZW5zaXRpdmVDaGFubmVsIiwiY29tbWVudCIsIm9uRGVsZXRlIiwibGVuZ3RoIiwiZW51bSIsIm51bGxhYmxlIiwiYXJyYXkiLCJkZWZhdWx0Il0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxhQUFhLEVBQUVDLE1BQU0sRUFBRUMsS0FBSyxFQUFFQyxVQUFVLEVBQUVDLE1BQU0sRUFBRUMsU0FBUyxRQUFRLFVBQVU7QUFDdEYsU0FBU0MsRUFBRSxRQUFRLGVBQWU7QUFDbEMsU0FBU0MsTUFBTSxRQUFRLFlBQVk7QUFDbkMsU0FBU0MsVUFBVSxRQUFRLGdCQUFnQjtBQUczQyxPQUFPLE1BQU1DO0lBRUxILEdBQVc7SUFJWEksV0FBaUI7SUFPakJDLE9BQXFCO0lBTXJCQyxLQUFvQjtJQU1wQkMsS0FBYTtJQUdiQyxJQUEyRDtJQU0zREMsV0FBb0M7SUFNcENDLFNBQTRCO0lBTTVCQyxNQUFnQjtJQUtoQkMsU0FBcUI7SUFLckJDLGdCQUE0QjtJQUs1QkMsY0FBdUI7SUFLdkJDLFlBQXFCO0lBS3JCQyxZQUFxQjtJQUdyQkMsU0FBa0I7SUFLbEJDLFdBQTBCO0lBTTFCQyxTQUFrQjtJQUtsQkMsVUFBbUI7SUFLbkJDLCtCQUF3QztBQUNoRCxFQUNBLDJEQUEyRDtDQUMzRCxvRkFBb0Y7Q0FDcEYsMkNBQTJDOzs7Ozs7Ozs7Ozs7O1FBekZ6QyxHQUFHckIsSUFBSTtRQUNQc0IsU0FBUzs7Ozs7a0JBSU9yQjtRQUNoQnNCLFVBQVU7Ozs7Ozs7UUFNVkMsUUFBUTtRQUNSRixTQUFTOzs7Ozs7UUFJUUcsTUFBTTtZQUFDO1lBQVE7WUFBTztZQUFTO1lBQVE7U0FBa0I7Ozs7OztRQUkxRSxHQUFHekIsSUFBSTtRQUNQMEIsVUFBVTs7Ozs7a0JBSU14QjtRQUNoQnFCLFVBQVU7Ozs7Ozs7UUFNVkMsUUFBUTtRQUFNRyxPQUFPO1FBQ3JCQyxTQUFTOzs7Ozs7UUFLVEEsU0FBUyxFQUFFOzs7Ozs7UUFLWEEsU0FBUyxFQUFFOzs7Ozs7UUFLWEEsU0FBUzs7Ozs7O1FBS1RBLFNBQVM7Ozs7OztRQUtUQSxTQUFTOzs7Ozs7Ozs7O1FBUVRKLFFBQVE7UUFBTUUsVUFBVTs7Ozs7OztRQU14QkUsU0FBUzs7Ozs7O1FBS1RBLFNBQVM7Ozs7OztRQUtUQSxTQUFTIn0=