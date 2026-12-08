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
import { MiAnnouncement } from "./Announcement.js";
export class MiAnnouncementRead {
    id;
    userId;
    user;
    announcementId;
    announcement;
}
_ts_decorate([
    PrimaryColumn(id()),
    _ts_metadata("design:type", String)
], MiAnnouncementRead.prototype, "id", void 0);
_ts_decorate([
    Index(),
    Column(id()),
    _ts_metadata("design:type", Object)
], MiAnnouncementRead.prototype, "userId", void 0);
_ts_decorate([
    ManyToOne(()=>MiUser, {
        onDelete: 'CASCADE'
    }),
    JoinColumn(),
    _ts_metadata("design:type", Object)
], MiAnnouncementRead.prototype, "user", void 0);
_ts_decorate([
    Index(),
    Column(id()),
    _ts_metadata("design:type", Object)
], MiAnnouncementRead.prototype, "announcementId", void 0);
_ts_decorate([
    ManyToOne(()=>MiAnnouncement, {
        onDelete: 'CASCADE'
    }),
    JoinColumn(),
    _ts_metadata("design:type", Object)
], MiAnnouncementRead.prototype, "announcement", void 0);
MiAnnouncementRead = _ts_decorate([
    Entity('announcement_read'),
    Index([
        'userId',
        'announcementId'
    ], {
        unique: true
    })
], MiAnnouncementRead);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9tb2RlbHMvQW5ub3VuY2VtZW50UmVhZC50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgUHJpbWFyeUNvbHVtbiwgRW50aXR5LCBJbmRleCwgSm9pbkNvbHVtbiwgQ29sdW1uLCBNYW55VG9PbmUgfSBmcm9tICd0eXBlb3JtJztcbmltcG9ydCB7IGlkIH0gZnJvbSAnLi91dGlsL2lkLmpzJztcbmltcG9ydCB7IE1pVXNlciB9IGZyb20gJy4vVXNlci5qcyc7XG5pbXBvcnQgeyBNaUFubm91bmNlbWVudCB9IGZyb20gJy4vQW5ub3VuY2VtZW50LmpzJztcblxuQEVudGl0eSgnYW5ub3VuY2VtZW50X3JlYWQnKVxuQEluZGV4KFsndXNlcklkJywgJ2Fubm91bmNlbWVudElkJ10sIHsgdW5pcXVlOiB0cnVlIH0pXG5leHBvcnQgY2xhc3MgTWlBbm5vdW5jZW1lbnRSZWFkIHtcblx0QFByaW1hcnlDb2x1bW4oaWQoKSlcblx0cHVibGljIGlkOiBzdHJpbmc7XG5cblx0QEluZGV4KClcblx0QENvbHVtbihpZCgpKVxuXHRwdWJsaWMgdXNlcklkOiBNaVVzZXJbJ2lkJ107XG5cblx0QE1hbnlUb09uZSgoKSA9PiBNaVVzZXIsIHtcblx0XHRvbkRlbGV0ZTogJ0NBU0NBREUnLFxuXHR9KVxuXHRASm9pbkNvbHVtbigpXG5cdHB1YmxpYyB1c2VyOiBNaVVzZXIgfCBudWxsO1xuXG5cdEBJbmRleCgpXG5cdEBDb2x1bW4oaWQoKSlcblx0cHVibGljIGFubm91bmNlbWVudElkOiBNaUFubm91bmNlbWVudFsnaWQnXTtcblxuXHRATWFueVRvT25lKCgpID0+IE1pQW5ub3VuY2VtZW50LCB7XG5cdFx0b25EZWxldGU6ICdDQVNDQURFJyxcblx0fSlcblx0QEpvaW5Db2x1bW4oKVxuXHRwdWJsaWMgYW5ub3VuY2VtZW50OiBNaUFubm91bmNlbWVudCB8IG51bGw7XG59XG4iXSwibmFtZXMiOlsiUHJpbWFyeUNvbHVtbiIsIkVudGl0eSIsIkluZGV4IiwiSm9pbkNvbHVtbiIsIkNvbHVtbiIsIk1hbnlUb09uZSIsImlkIiwiTWlVc2VyIiwiTWlBbm5vdW5jZW1lbnQiLCJNaUFubm91bmNlbWVudFJlYWQiLCJ1c2VySWQiLCJ1c2VyIiwiYW5ub3VuY2VtZW50SWQiLCJhbm5vdW5jZW1lbnQiLCJvbkRlbGV0ZSIsInVuaXF1ZSJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBU0EsYUFBYSxFQUFFQyxNQUFNLEVBQUVDLEtBQUssRUFBRUMsVUFBVSxFQUFFQyxNQUFNLEVBQUVDLFNBQVMsUUFBUSxVQUFVO0FBQ3RGLFNBQVNDLEVBQUUsUUFBUSxlQUFlO0FBQ2xDLFNBQVNDLE1BQU0sUUFBUSxZQUFZO0FBQ25DLFNBQVNDLGNBQWMsUUFBUSxvQkFBb0I7QUFJbkQsT0FBTyxNQUFNQztJQUVMSCxHQUFXO0lBSVhJLE9BQXFCO0lBTXJCQyxLQUFvQjtJQUlwQkMsZUFBcUM7SUFNckNDLGFBQW9DO0FBQzVDOzs7Ozs7Ozs7OztrQkFma0JOO1FBQ2hCTyxVQUFVOzs7Ozs7Ozs7OztrQkFTTU47UUFDaEJNLFVBQVU7Ozs7Ozs7O1FBcEJKO1FBQVU7O1FBQXFCQyxRQUFRIn0=