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
import { MiRole } from "./Role.js";
import { MiUser } from "./User.js";
export class MiRoleAssignment {
    id;
    userId;
    user;
    roleId;
    role;
    expiresAt;
}
_ts_decorate([
    PrimaryColumn(id()),
    _ts_metadata("design:type", String)
], MiRoleAssignment.prototype, "id", void 0);
_ts_decorate([
    Index(),
    Column({
        ...id(),
        comment: 'The user ID.'
    }),
    _ts_metadata("design:type", Object)
], MiRoleAssignment.prototype, "userId", void 0);
_ts_decorate([
    ManyToOne(()=>MiUser, {
        onDelete: 'CASCADE'
    }),
    JoinColumn(),
    _ts_metadata("design:type", Object)
], MiRoleAssignment.prototype, "user", void 0);
_ts_decorate([
    Index(),
    Column({
        ...id(),
        comment: 'The role ID.'
    }),
    _ts_metadata("design:type", Object)
], MiRoleAssignment.prototype, "roleId", void 0);
_ts_decorate([
    ManyToOne(()=>MiRole, {
        onDelete: 'CASCADE'
    }),
    JoinColumn(),
    _ts_metadata("design:type", Object)
], MiRoleAssignment.prototype, "role", void 0);
_ts_decorate([
    Index(),
    Column('timestamp with time zone', {
        nullable: true
    }),
    _ts_metadata("design:type", Object)
], MiRoleAssignment.prototype, "expiresAt", void 0);
MiRoleAssignment = _ts_decorate([
    Entity('role_assignment'),
    Index([
        'userId',
        'roleId'
    ], {
        unique: true
    })
], MiRoleAssignment);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9tb2RlbHMvUm9sZUFzc2lnbm1lbnQudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IFByaW1hcnlDb2x1bW4sIEVudGl0eSwgSW5kZXgsIEpvaW5Db2x1bW4sIENvbHVtbiwgTWFueVRvT25lIH0gZnJvbSAndHlwZW9ybSc7XG5pbXBvcnQgeyBpZCB9IGZyb20gJy4vdXRpbC9pZC5qcyc7XG5pbXBvcnQgeyBNaVJvbGUgfSBmcm9tICcuL1JvbGUuanMnO1xuaW1wb3J0IHsgTWlVc2VyIH0gZnJvbSAnLi9Vc2VyLmpzJztcblxuQEVudGl0eSgncm9sZV9hc3NpZ25tZW50JylcbkBJbmRleChbJ3VzZXJJZCcsICdyb2xlSWQnXSwgeyB1bmlxdWU6IHRydWUgfSlcbmV4cG9ydCBjbGFzcyBNaVJvbGVBc3NpZ25tZW50IHtcblx0QFByaW1hcnlDb2x1bW4oaWQoKSlcblx0cHVibGljIGlkOiBzdHJpbmc7XG5cblx0QEluZGV4KClcblx0QENvbHVtbih7XG5cdFx0Li4uaWQoKSxcblx0XHRjb21tZW50OiAnVGhlIHVzZXIgSUQuJyxcblx0fSlcblx0cHVibGljIHVzZXJJZDogTWlVc2VyWydpZCddO1xuXG5cdEBNYW55VG9PbmUoKCkgPT4gTWlVc2VyLCB7XG5cdFx0b25EZWxldGU6ICdDQVNDQURFJyxcblx0fSlcblx0QEpvaW5Db2x1bW4oKVxuXHRwdWJsaWMgdXNlcjogTWlVc2VyIHwgbnVsbDtcblxuXHRASW5kZXgoKVxuXHRAQ29sdW1uKHtcblx0XHQuLi5pZCgpLFxuXHRcdGNvbW1lbnQ6ICdUaGUgcm9sZSBJRC4nLFxuXHR9KVxuXHRwdWJsaWMgcm9sZUlkOiBNaVJvbGVbJ2lkJ107XG5cblx0QE1hbnlUb09uZSgoKSA9PiBNaVJvbGUsIHtcblx0XHRvbkRlbGV0ZTogJ0NBU0NBREUnLFxuXHR9KVxuXHRASm9pbkNvbHVtbigpXG5cdHB1YmxpYyByb2xlOiBNaVJvbGUgfCBudWxsO1xuXG5cdEBJbmRleCgpXG5cdEBDb2x1bW4oJ3RpbWVzdGFtcCB3aXRoIHRpbWUgem9uZScsIHtcblx0XHRudWxsYWJsZTogdHJ1ZSxcblx0fSlcblx0cHVibGljIGV4cGlyZXNBdDogRGF0ZSB8IG51bGw7XG59XG4iXSwibmFtZXMiOlsiUHJpbWFyeUNvbHVtbiIsIkVudGl0eSIsIkluZGV4IiwiSm9pbkNvbHVtbiIsIkNvbHVtbiIsIk1hbnlUb09uZSIsImlkIiwiTWlSb2xlIiwiTWlVc2VyIiwiTWlSb2xlQXNzaWdubWVudCIsInVzZXJJZCIsInVzZXIiLCJyb2xlSWQiLCJyb2xlIiwiZXhwaXJlc0F0IiwiY29tbWVudCIsIm9uRGVsZXRlIiwibnVsbGFibGUiLCJ1bmlxdWUiXSwibWFwcGluZ3MiOiI7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLGFBQWEsRUFBRUMsTUFBTSxFQUFFQyxLQUFLLEVBQUVDLFVBQVUsRUFBRUMsTUFBTSxFQUFFQyxTQUFTLFFBQVEsVUFBVTtBQUN0RixTQUFTQyxFQUFFLFFBQVEsZUFBZTtBQUNsQyxTQUFTQyxNQUFNLFFBQVEsWUFBWTtBQUNuQyxTQUFTQyxNQUFNLFFBQVEsWUFBWTtBQUluQyxPQUFPLE1BQU1DO0lBRUxILEdBQVc7SUFPWEksT0FBcUI7SUFNckJDLEtBQW9CO0lBT3BCQyxPQUFxQjtJQU1yQkMsS0FBb0I7SUFNcEJDLFVBQXVCO0FBQy9COzs7Ozs7OztRQTdCRSxHQUFHUixJQUFJO1FBQ1BTLFNBQVM7Ozs7O2tCQUlPUDtRQUNoQlEsVUFBVTs7Ozs7Ozs7UUFPVixHQUFHVixJQUFJO1FBQ1BTLFNBQVM7Ozs7O2tCQUlPUjtRQUNoQlMsVUFBVTs7Ozs7Ozs7UUFPVkMsVUFBVTs7Ozs7OztRQWpDSjtRQUFVOztRQUFhQyxRQUFRIn0=