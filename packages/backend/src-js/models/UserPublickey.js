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
 */ import { PrimaryColumn, Entity, Index, JoinColumn, Column, OneToOne } from "typeorm";
import { id } from "./util/id.js";
import { MiUser } from "./User.js";
export class MiUserPublickey {
    userId;
    user;
    keyId;
    keyPem;
    constructor(data){
        if (data == null) return;
        for (const [k, v] of Object.entries(data)){
            this[k] = v;
        }
    }
}
_ts_decorate([
    PrimaryColumn(id()),
    _ts_metadata("design:type", Object)
], MiUserPublickey.prototype, "userId", void 0);
_ts_decorate([
    OneToOne(()=>MiUser, {
        onDelete: 'CASCADE'
    }),
    JoinColumn(),
    _ts_metadata("design:type", Object)
], MiUserPublickey.prototype, "user", void 0);
_ts_decorate([
    Index({
        unique: true
    }),
    Column('varchar', {
        length: 256
    }),
    _ts_metadata("design:type", String)
], MiUserPublickey.prototype, "keyId", void 0);
_ts_decorate([
    Column('varchar', {
        length: 4096
    }),
    _ts_metadata("design:type", String)
], MiUserPublickey.prototype, "keyPem", void 0);
MiUserPublickey = _ts_decorate([
    Entity('user_publickey'),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof Partial === "undefined" ? Object : Partial
    ])
], MiUserPublickey);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9tb2RlbHMvVXNlclB1YmxpY2tleS50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgUHJpbWFyeUNvbHVtbiwgRW50aXR5LCBJbmRleCwgSm9pbkNvbHVtbiwgQ29sdW1uLCBPbmVUb09uZSB9IGZyb20gJ3R5cGVvcm0nO1xuaW1wb3J0IHsgaWQgfSBmcm9tICcuL3V0aWwvaWQuanMnO1xuaW1wb3J0IHsgTWlVc2VyIH0gZnJvbSAnLi9Vc2VyLmpzJztcblxuQEVudGl0eSgndXNlcl9wdWJsaWNrZXknKVxuZXhwb3J0IGNsYXNzIE1pVXNlclB1YmxpY2tleSB7XG5cdEBQcmltYXJ5Q29sdW1uKGlkKCkpXG5cdHB1YmxpYyB1c2VySWQ6IE1pVXNlclsnaWQnXTtcblxuXHRAT25lVG9PbmUoKCkgPT4gTWlVc2VyLCB7XG5cdFx0b25EZWxldGU6ICdDQVNDQURFJyxcblx0fSlcblx0QEpvaW5Db2x1bW4oKVxuXHRwdWJsaWMgdXNlcjogTWlVc2VyIHwgbnVsbDtcblxuXHRASW5kZXgoeyB1bmlxdWU6IHRydWUgfSlcblx0QENvbHVtbigndmFyY2hhcicsIHtcblx0XHRsZW5ndGg6IDI1Nixcblx0fSlcblx0cHVibGljIGtleUlkOiBzdHJpbmc7XG5cblx0QENvbHVtbigndmFyY2hhcicsIHtcblx0XHRsZW5ndGg6IDQwOTYsXG5cdH0pXG5cdHB1YmxpYyBrZXlQZW06IHN0cmluZztcblxuXHRjb25zdHJ1Y3RvcihkYXRhOiBQYXJ0aWFsPE1pVXNlclB1YmxpY2tleT4pIHtcblx0XHRpZiAoZGF0YSA9PSBudWxsKSByZXR1cm47XG5cblx0XHRmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhkYXRhKSkge1xuXHRcdFx0KHRoaXMgYXMgYW55KVtrXSA9IHY7XG5cdFx0fVxuXHR9XG59XG4iXSwibmFtZXMiOlsiUHJpbWFyeUNvbHVtbiIsIkVudGl0eSIsIkluZGV4IiwiSm9pbkNvbHVtbiIsIkNvbHVtbiIsIk9uZVRvT25lIiwiaWQiLCJNaVVzZXIiLCJNaVVzZXJQdWJsaWNrZXkiLCJ1c2VySWQiLCJ1c2VyIiwia2V5SWQiLCJrZXlQZW0iLCJkYXRhIiwiayIsInYiLCJPYmplY3QiLCJlbnRyaWVzIiwib25EZWxldGUiLCJ1bmlxdWUiLCJsZW5ndGgiXSwibWFwcGluZ3MiOiI7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLGFBQWEsRUFBRUMsTUFBTSxFQUFFQyxLQUFLLEVBQUVDLFVBQVUsRUFBRUMsTUFBTSxFQUFFQyxRQUFRLFFBQVEsVUFBVTtBQUNyRixTQUFTQyxFQUFFLFFBQVEsZUFBZTtBQUNsQyxTQUFTQyxNQUFNLFFBQVEsWUFBWTtBQUduQyxPQUFPLE1BQU1DO0lBRUxDLE9BQXFCO0lBTXJCQyxLQUFvQjtJQU1wQkMsTUFBYztJQUtkQyxPQUFlO0lBRXRCLFlBQVlDLElBQThCLENBQUU7UUFDM0MsSUFBSUEsUUFBUSxNQUFNO1FBRWxCLEtBQUssTUFBTSxDQUFDQyxHQUFHQyxFQUFFLElBQUlDLE9BQU9DLE9BQU8sQ0FBQ0osTUFBTztZQUMxQyxBQUFDLElBQUksQUFBUSxDQUFDQyxFQUFFLEdBQUdDO1FBQ3BCO0lBQ0Q7QUFDRDs7Ozs7O2lCQXhCaUJSO1FBQ2ZXLFVBQVU7Ozs7Ozs7UUFLRkMsUUFBUTs7O1FBRWhCQyxRQUFROzs7Ozs7UUFLUkEsUUFBUSJ9