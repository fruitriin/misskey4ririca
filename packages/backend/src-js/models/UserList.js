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
export class MiUserList {
    id;
    userId;
    isPublic;
    user;
    name;
}
_ts_decorate([
    PrimaryColumn(id()),
    _ts_metadata("design:type", String)
], MiUserList.prototype, "id", void 0);
_ts_decorate([
    Index(),
    Column({
        ...id(),
        comment: 'The owner ID.'
    }),
    _ts_metadata("design:type", Object)
], MiUserList.prototype, "userId", void 0);
_ts_decorate([
    Index(),
    Column('boolean', {
        default: false
    }),
    _ts_metadata("design:type", Boolean)
], MiUserList.prototype, "isPublic", void 0);
_ts_decorate([
    ManyToOne(()=>MiUser, {
        onDelete: 'CASCADE'
    }),
    JoinColumn(),
    _ts_metadata("design:type", Object)
], MiUserList.prototype, "user", void 0);
_ts_decorate([
    Column('varchar', {
        length: 128,
        comment: 'The name of the UserList.'
    }),
    _ts_metadata("design:type", String)
], MiUserList.prototype, "name", void 0);
MiUserList = _ts_decorate([
    Entity('user_list')
], MiUserList);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9tb2RlbHMvVXNlckxpc3QudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IFByaW1hcnlDb2x1bW4sIEVudGl0eSwgSW5kZXgsIEpvaW5Db2x1bW4sIENvbHVtbiwgTWFueVRvT25lIH0gZnJvbSAndHlwZW9ybSc7XG5pbXBvcnQgeyBpZCB9IGZyb20gJy4vdXRpbC9pZC5qcyc7XG5pbXBvcnQgeyBNaVVzZXIgfSBmcm9tICcuL1VzZXIuanMnO1xuXG5ARW50aXR5KCd1c2VyX2xpc3QnKVxuZXhwb3J0IGNsYXNzIE1pVXNlckxpc3Qge1xuXHRAUHJpbWFyeUNvbHVtbihpZCgpKVxuXHRwdWJsaWMgaWQ6IHN0cmluZztcblxuXHRASW5kZXgoKVxuXHRAQ29sdW1uKHtcblx0XHQuLi5pZCgpLFxuXHRcdGNvbW1lbnQ6ICdUaGUgb3duZXIgSUQuJyxcblx0fSlcblx0cHVibGljIHVzZXJJZDogTWlVc2VyWydpZCddO1xuXG5cdEBJbmRleCgpXG5cdEBDb2x1bW4oJ2Jvb2xlYW4nLCB7XG5cdFx0ZGVmYXVsdDogZmFsc2UsXG5cdH0pXG5cdHB1YmxpYyBpc1B1YmxpYzogYm9vbGVhbjtcblxuXHRATWFueVRvT25lKCgpID0+IE1pVXNlciwge1xuXHRcdG9uRGVsZXRlOiAnQ0FTQ0FERScsXG5cdH0pXG5cdEBKb2luQ29sdW1uKClcblx0cHVibGljIHVzZXI6IE1pVXNlciB8IG51bGw7XG5cblx0QENvbHVtbigndmFyY2hhcicsIHtcblx0XHRsZW5ndGg6IDEyOCxcblx0XHRjb21tZW50OiAnVGhlIG5hbWUgb2YgdGhlIFVzZXJMaXN0LicsXG5cdH0pXG5cdHB1YmxpYyBuYW1lOiBzdHJpbmc7XG59XG4iXSwibmFtZXMiOlsiUHJpbWFyeUNvbHVtbiIsIkVudGl0eSIsIkluZGV4IiwiSm9pbkNvbHVtbiIsIkNvbHVtbiIsIk1hbnlUb09uZSIsImlkIiwiTWlVc2VyIiwiTWlVc2VyTGlzdCIsInVzZXJJZCIsImlzUHVibGljIiwidXNlciIsIm5hbWUiLCJjb21tZW50IiwiZGVmYXVsdCIsIm9uRGVsZXRlIiwibGVuZ3RoIl0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxhQUFhLEVBQUVDLE1BQU0sRUFBRUMsS0FBSyxFQUFFQyxVQUFVLEVBQUVDLE1BQU0sRUFBRUMsU0FBUyxRQUFRLFVBQVU7QUFDdEYsU0FBU0MsRUFBRSxRQUFRLGVBQWU7QUFDbEMsU0FBU0MsTUFBTSxRQUFRLFlBQVk7QUFHbkMsT0FBTyxNQUFNQztJQUVMRixHQUFXO0lBT1hHLE9BQXFCO0lBTXJCQyxTQUFrQjtJQU1sQkMsS0FBb0I7SUFNcEJDLEtBQWE7QUFDckI7Ozs7Ozs7O1FBdEJFLEdBQUdOLElBQUk7UUFDUE8sU0FBUzs7Ozs7OztRQU1UQyxTQUFTOzs7OztrQkFJT1A7UUFDaEJRLFVBQVU7Ozs7Ozs7UUFNVkMsUUFBUTtRQUNSSCxTQUFTIn0=