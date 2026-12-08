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
export class MiUserListFavorite {
    id;
    userId;
    user;
    userListId;
    userList;
}
_ts_decorate([
    PrimaryColumn(id()),
    _ts_metadata("design:type", String)
], MiUserListFavorite.prototype, "id", void 0);
_ts_decorate([
    Index(),
    Column(id()),
    _ts_metadata("design:type", Object)
], MiUserListFavorite.prototype, "userId", void 0);
_ts_decorate([
    ManyToOne(()=>MiUser, {
        onDelete: 'CASCADE'
    }),
    JoinColumn(),
    _ts_metadata("design:type", Object)
], MiUserListFavorite.prototype, "user", void 0);
_ts_decorate([
    Column(id()),
    _ts_metadata("design:type", Object)
], MiUserListFavorite.prototype, "userListId", void 0);
_ts_decorate([
    ManyToOne(()=>MiUserList, {
        onDelete: 'CASCADE'
    }),
    JoinColumn(),
    _ts_metadata("design:type", Object)
], MiUserListFavorite.prototype, "userList", void 0);
MiUserListFavorite = _ts_decorate([
    Entity('user_list_favorite'),
    Index([
        'userId',
        'userListId'
    ], {
        unique: true
    })
], MiUserListFavorite);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9tb2RlbHMvVXNlckxpc3RGYXZvcml0ZS50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgUHJpbWFyeUNvbHVtbiwgRW50aXR5LCBJbmRleCwgSm9pbkNvbHVtbiwgQ29sdW1uLCBNYW55VG9PbmUgfSBmcm9tICd0eXBlb3JtJztcbmltcG9ydCB7IGlkIH0gZnJvbSAnLi91dGlsL2lkLmpzJztcbmltcG9ydCB7IE1pVXNlciB9IGZyb20gJy4vVXNlci5qcyc7XG5pbXBvcnQgeyBNaVVzZXJMaXN0IH0gZnJvbSAnLi9Vc2VyTGlzdC5qcyc7XG5cbkBFbnRpdHkoJ3VzZXJfbGlzdF9mYXZvcml0ZScpXG5ASW5kZXgoWyd1c2VySWQnLCAndXNlckxpc3RJZCddLCB7IHVuaXF1ZTogdHJ1ZSB9KVxuZXhwb3J0IGNsYXNzIE1pVXNlckxpc3RGYXZvcml0ZSB7XG5cdEBQcmltYXJ5Q29sdW1uKGlkKCkpXG5cdHB1YmxpYyBpZDogc3RyaW5nO1xuXG5cdEBJbmRleCgpXG5cdEBDb2x1bW4oaWQoKSlcblx0cHVibGljIHVzZXJJZDogTWlVc2VyWydpZCddO1xuXG5cdEBNYW55VG9PbmUoKCkgPT4gTWlVc2VyLCB7XG5cdFx0b25EZWxldGU6ICdDQVNDQURFJyxcblx0fSlcblx0QEpvaW5Db2x1bW4oKVxuXHRwdWJsaWMgdXNlcjogTWlVc2VyIHwgbnVsbDtcblxuXHRAQ29sdW1uKGlkKCkpXG5cdHB1YmxpYyB1c2VyTGlzdElkOiBNaVVzZXJMaXN0WydpZCddO1xuXG5cdEBNYW55VG9PbmUoKCkgPT4gTWlVc2VyTGlzdCwge1xuXHRcdG9uRGVsZXRlOiAnQ0FTQ0FERScsXG5cdH0pXG5cdEBKb2luQ29sdW1uKClcblx0cHVibGljIHVzZXJMaXN0OiBNaVVzZXJMaXN0IHwgbnVsbDtcbn1cbiJdLCJuYW1lcyI6WyJQcmltYXJ5Q29sdW1uIiwiRW50aXR5IiwiSW5kZXgiLCJKb2luQ29sdW1uIiwiQ29sdW1uIiwiTWFueVRvT25lIiwiaWQiLCJNaVVzZXIiLCJNaVVzZXJMaXN0IiwiTWlVc2VyTGlzdEZhdm9yaXRlIiwidXNlcklkIiwidXNlciIsInVzZXJMaXN0SWQiLCJ1c2VyTGlzdCIsIm9uRGVsZXRlIiwidW5pcXVlIl0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxhQUFhLEVBQUVDLE1BQU0sRUFBRUMsS0FBSyxFQUFFQyxVQUFVLEVBQUVDLE1BQU0sRUFBRUMsU0FBUyxRQUFRLFVBQVU7QUFDdEYsU0FBU0MsRUFBRSxRQUFRLGVBQWU7QUFDbEMsU0FBU0MsTUFBTSxRQUFRLFlBQVk7QUFDbkMsU0FBU0MsVUFBVSxRQUFRLGdCQUFnQjtBQUkzQyxPQUFPLE1BQU1DO0lBRUxILEdBQVc7SUFJWEksT0FBcUI7SUFNckJDLEtBQW9CO0lBR3BCQyxXQUE2QjtJQU03QkMsU0FBNEI7QUFDcEM7Ozs7Ozs7Ozs7O2tCQWRrQk47UUFDaEJPLFVBQVU7Ozs7Ozs7Ozs7a0JBUU1OO1FBQ2hCTSxVQUFVOzs7Ozs7OztRQW5CSjtRQUFVOztRQUFpQkMsUUFBUSJ9