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
export class MiRegistryItem {
    id;
    updatedAt;
    userId;
    user;
    key;
    value;
    scope;
    // サードパーティアプリに開放するときのためのカラム
    domain;
}
_ts_decorate([
    PrimaryColumn(id()),
    _ts_metadata("design:type", String)
], MiRegistryItem.prototype, "id", void 0);
_ts_decorate([
    Column('timestamp with time zone', {
        comment: 'The updated date of the RegistryItem.'
    }),
    _ts_metadata("design:type", typeof Date === "undefined" ? Object : Date)
], MiRegistryItem.prototype, "updatedAt", void 0);
_ts_decorate([
    Index(),
    Column({
        ...id(),
        comment: 'The owner ID.'
    }),
    _ts_metadata("design:type", Object)
], MiRegistryItem.prototype, "userId", void 0);
_ts_decorate([
    ManyToOne(()=>MiUser, {
        onDelete: 'CASCADE'
    }),
    JoinColumn(),
    _ts_metadata("design:type", Object)
], MiRegistryItem.prototype, "user", void 0);
_ts_decorate([
    Column('varchar', {
        length: 1024,
        comment: 'The key of the RegistryItem.'
    }),
    _ts_metadata("design:type", String)
], MiRegistryItem.prototype, "key", void 0);
_ts_decorate([
    Column('jsonb', {
        default: {},
        nullable: true,
        comment: 'The value of the RegistryItem.'
    }),
    _ts_metadata("design:type", Object)
], MiRegistryItem.prototype, "value", void 0);
_ts_decorate([
    Index(),
    Column('varchar', {
        length: 1024,
        array: true,
        default: '{}'
    }),
    _ts_metadata("design:type", Array)
], MiRegistryItem.prototype, "scope", void 0);
_ts_decorate([
    Index(),
    Column('varchar', {
        length: 512,
        nullable: true
    }),
    _ts_metadata("design:type", Object)
], MiRegistryItem.prototype, "domain", void 0);
MiRegistryItem = _ts_decorate([
    Entity('registry_item')
], MiRegistryItem);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9tb2RlbHMvUmVnaXN0cnlJdGVtLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBQcmltYXJ5Q29sdW1uLCBFbnRpdHksIEluZGV4LCBKb2luQ29sdW1uLCBDb2x1bW4sIE1hbnlUb09uZSB9IGZyb20gJ3R5cGVvcm0nO1xuaW1wb3J0IHsgaWQgfSBmcm9tICcuL3V0aWwvaWQuanMnO1xuaW1wb3J0IHsgTWlVc2VyIH0gZnJvbSAnLi9Vc2VyLmpzJztcblxuLy8gVE9ETzog5ZCM44GYZG9tYWlu44CB5ZCM44GYc2NvcGXjgIHlkIzjgZhrZXnjga7jg6zjgrPjg7zjg4njga/kuozjgaTku6XkuIrlrZjlnKjjgZfjgarjgYTjgojjgYbjgavliLbntITku5jjgZHjgZ/jgYRcbkBFbnRpdHkoJ3JlZ2lzdHJ5X2l0ZW0nKVxuZXhwb3J0IGNsYXNzIE1pUmVnaXN0cnlJdGVtIHtcblx0QFByaW1hcnlDb2x1bW4oaWQoKSlcblx0cHVibGljIGlkOiBzdHJpbmc7XG5cblx0QENvbHVtbigndGltZXN0YW1wIHdpdGggdGltZSB6b25lJywge1xuXHRcdGNvbW1lbnQ6ICdUaGUgdXBkYXRlZCBkYXRlIG9mIHRoZSBSZWdpc3RyeUl0ZW0uJyxcblx0fSlcblx0cHVibGljIHVwZGF0ZWRBdDogRGF0ZTtcblxuXHRASW5kZXgoKVxuXHRAQ29sdW1uKHtcblx0XHQuLi5pZCgpLFxuXHRcdGNvbW1lbnQ6ICdUaGUgb3duZXIgSUQuJyxcblx0fSlcblx0cHVibGljIHVzZXJJZDogTWlVc2VyWydpZCddO1xuXG5cdEBNYW55VG9PbmUoKCkgPT4gTWlVc2VyLCB7XG5cdFx0b25EZWxldGU6ICdDQVNDQURFJyxcblx0fSlcblx0QEpvaW5Db2x1bW4oKVxuXHRwdWJsaWMgdXNlcjogTWlVc2VyIHwgbnVsbDtcblxuXHRAQ29sdW1uKCd2YXJjaGFyJywge1xuXHRcdGxlbmd0aDogMTAyNCxcblx0XHRjb21tZW50OiAnVGhlIGtleSBvZiB0aGUgUmVnaXN0cnlJdGVtLicsXG5cdH0pXG5cdHB1YmxpYyBrZXk6IHN0cmluZztcblxuXHRAQ29sdW1uKCdqc29uYicsIHtcblx0XHRkZWZhdWx0OiB7fSwgbnVsbGFibGU6IHRydWUsXG5cdFx0Y29tbWVudDogJ1RoZSB2YWx1ZSBvZiB0aGUgUmVnaXN0cnlJdGVtLicsXG5cdH0pXG5cdHB1YmxpYyB2YWx1ZTogYW55IHwgbnVsbDtcblxuXHRASW5kZXgoKVxuXHRAQ29sdW1uKCd2YXJjaGFyJywge1xuXHRcdGxlbmd0aDogMTAyNCwgYXJyYXk6IHRydWUsIGRlZmF1bHQ6ICd7fScsXG5cdH0pXG5cdHB1YmxpYyBzY29wZTogc3RyaW5nW107XG5cblx0Ly8g44K144O844OJ44OR44O844OG44Kj44Ki44OX44Oq44Gr6ZaL5pS+44GZ44KL44Go44GN44Gu44Gf44KB44Gu44Kr44Op44OgXG5cdEBJbmRleCgpXG5cdEBDb2x1bW4oJ3ZhcmNoYXInLCB7XG5cdFx0bGVuZ3RoOiA1MTIsIG51bGxhYmxlOiB0cnVlLFxuXHR9KVxuXHRwdWJsaWMgZG9tYWluOiBzdHJpbmcgfCBudWxsO1xufVxuIl0sIm5hbWVzIjpbIlByaW1hcnlDb2x1bW4iLCJFbnRpdHkiLCJJbmRleCIsIkpvaW5Db2x1bW4iLCJDb2x1bW4iLCJNYW55VG9PbmUiLCJpZCIsIk1pVXNlciIsIk1pUmVnaXN0cnlJdGVtIiwidXBkYXRlZEF0IiwidXNlcklkIiwidXNlciIsImtleSIsInZhbHVlIiwic2NvcGUiLCJkb21haW4iLCJjb21tZW50Iiwib25EZWxldGUiLCJsZW5ndGgiLCJkZWZhdWx0IiwibnVsbGFibGUiLCJhcnJheSJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBU0EsYUFBYSxFQUFFQyxNQUFNLEVBQUVDLEtBQUssRUFBRUMsVUFBVSxFQUFFQyxNQUFNLEVBQUVDLFNBQVMsUUFBUSxVQUFVO0FBQ3RGLFNBQVNDLEVBQUUsUUFBUSxlQUFlO0FBQ2xDLFNBQVNDLE1BQU0sUUFBUSxZQUFZO0FBSW5DLE9BQU8sTUFBTUM7SUFFTEYsR0FBVztJQUtYRyxVQUFnQjtJQU9oQkMsT0FBcUI7SUFNckJDLEtBQW9CO0lBTXBCQyxJQUFZO0lBTVpDLE1BQWtCO0lBTWxCQyxNQUFnQjtJQUV2QiwyQkFBMkI7SUFLcEJDLE9BQXNCO0FBQzlCOzs7Ozs7O1FBekNFQyxTQUFTOzs7Ozs7O1FBTVQsR0FBR1YsSUFBSTtRQUNQVSxTQUFTOzs7OztrQkFJT1Q7UUFDaEJVLFVBQVU7Ozs7Ozs7UUFNVkMsUUFBUTtRQUNSRixTQUFTOzs7Ozs7UUFLVEcsU0FBUyxDQUFDO1FBQUdDLFVBQVU7UUFDdkJKLFNBQVM7Ozs7Ozs7UUFNVEUsUUFBUTtRQUFNRyxPQUFPO1FBQU1GLFNBQVM7Ozs7Ozs7UUFPcENELFFBQVE7UUFBS0UsVUFBVSJ9