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
 */ import { JoinColumn, ManyToOne, Entity, PrimaryColumn, Index, Column } from "typeorm";
import { id } from "./util/id.js";
import { MiUser } from "./User.js";
export class MiDriveFolder {
    id;
    name;
    userId;
    user;
    parentId;
    parent;
}
_ts_decorate([
    PrimaryColumn(id()),
    _ts_metadata("design:type", String)
], MiDriveFolder.prototype, "id", void 0);
_ts_decorate([
    Column('varchar', {
        length: 128,
        comment: 'The name of the DriveFolder.'
    }),
    _ts_metadata("design:type", String)
], MiDriveFolder.prototype, "name", void 0);
_ts_decorate([
    Index(),
    Column({
        ...id(),
        nullable: true,
        comment: 'The owner ID.'
    }),
    _ts_metadata("design:type", Object)
], MiDriveFolder.prototype, "userId", void 0);
_ts_decorate([
    ManyToOne(()=>MiUser, {
        onDelete: 'CASCADE'
    }),
    JoinColumn(),
    _ts_metadata("design:type", Object)
], MiDriveFolder.prototype, "user", void 0);
_ts_decorate([
    Index(),
    Column({
        ...id(),
        nullable: true,
        comment: 'The parent folder ID. If null, it means the DriveFolder is located in root.'
    }),
    _ts_metadata("design:type", Object)
], MiDriveFolder.prototype, "parentId", void 0);
_ts_decorate([
    ManyToOne(()=>MiDriveFolder, {
        onDelete: 'SET NULL'
    }),
    JoinColumn(),
    _ts_metadata("design:type", Object)
], MiDriveFolder.prototype, "parent", void 0);
MiDriveFolder = _ts_decorate([
    Entity('drive_folder')
], MiDriveFolder);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9tb2RlbHMvRHJpdmVGb2xkZXIudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEpvaW5Db2x1bW4sIE1hbnlUb09uZSwgRW50aXR5LCBQcmltYXJ5Q29sdW1uLCBJbmRleCwgQ29sdW1uIH0gZnJvbSAndHlwZW9ybSc7XG5pbXBvcnQgeyBpZCB9IGZyb20gJy4vdXRpbC9pZC5qcyc7XG5pbXBvcnQgeyBNaVVzZXIgfSBmcm9tICcuL1VzZXIuanMnO1xuXG5ARW50aXR5KCdkcml2ZV9mb2xkZXInKVxuZXhwb3J0IGNsYXNzIE1pRHJpdmVGb2xkZXIge1xuXHRAUHJpbWFyeUNvbHVtbihpZCgpKVxuXHRwdWJsaWMgaWQ6IHN0cmluZztcblxuXHRAQ29sdW1uKCd2YXJjaGFyJywge1xuXHRcdGxlbmd0aDogMTI4LFxuXHRcdGNvbW1lbnQ6ICdUaGUgbmFtZSBvZiB0aGUgRHJpdmVGb2xkZXIuJyxcblx0fSlcblx0cHVibGljIG5hbWU6IHN0cmluZztcblxuXHRASW5kZXgoKVxuXHRAQ29sdW1uKHtcblx0XHQuLi5pZCgpLFxuXHRcdG51bGxhYmxlOiB0cnVlLFxuXHRcdGNvbW1lbnQ6ICdUaGUgb3duZXIgSUQuJyxcblx0fSlcblx0cHVibGljIHVzZXJJZDogTWlVc2VyWydpZCddIHwgbnVsbDtcblxuXHRATWFueVRvT25lKCgpID0+IE1pVXNlciwge1xuXHRcdG9uRGVsZXRlOiAnQ0FTQ0FERScsXG5cdH0pXG5cdEBKb2luQ29sdW1uKClcblx0cHVibGljIHVzZXI6IE1pVXNlciB8IG51bGw7XG5cblx0QEluZGV4KClcblx0QENvbHVtbih7XG5cdFx0Li4uaWQoKSxcblx0XHRudWxsYWJsZTogdHJ1ZSxcblx0XHRjb21tZW50OiAnVGhlIHBhcmVudCBmb2xkZXIgSUQuIElmIG51bGwsIGl0IG1lYW5zIHRoZSBEcml2ZUZvbGRlciBpcyBsb2NhdGVkIGluIHJvb3QuJyxcblx0fSlcblx0cHVibGljIHBhcmVudElkOiBNaURyaXZlRm9sZGVyWydpZCddIHwgbnVsbDtcblxuXHRATWFueVRvT25lKCgpID0+IE1pRHJpdmVGb2xkZXIsIHtcblx0XHRvbkRlbGV0ZTogJ1NFVCBOVUxMJyxcblx0fSlcblx0QEpvaW5Db2x1bW4oKVxuXHRwdWJsaWMgcGFyZW50OiBNaURyaXZlRm9sZGVyIHwgbnVsbDtcbn1cbiJdLCJuYW1lcyI6WyJKb2luQ29sdW1uIiwiTWFueVRvT25lIiwiRW50aXR5IiwiUHJpbWFyeUNvbHVtbiIsIkluZGV4IiwiQ29sdW1uIiwiaWQiLCJNaVVzZXIiLCJNaURyaXZlRm9sZGVyIiwibmFtZSIsInVzZXJJZCIsInVzZXIiLCJwYXJlbnRJZCIsInBhcmVudCIsImxlbmd0aCIsImNvbW1lbnQiLCJudWxsYWJsZSIsIm9uRGVsZXRlIl0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxVQUFVLEVBQUVDLFNBQVMsRUFBRUMsTUFBTSxFQUFFQyxhQUFhLEVBQUVDLEtBQUssRUFBRUMsTUFBTSxRQUFRLFVBQVU7QUFDdEYsU0FBU0MsRUFBRSxRQUFRLGVBQWU7QUFDbEMsU0FBU0MsTUFBTSxRQUFRLFlBQVk7QUFHbkMsT0FBTyxNQUFNQztJQUVMRixHQUFXO0lBTVhHLEtBQWE7SUFRYkMsT0FBNEI7SUFNNUJDLEtBQW9CO0lBUXBCQyxTQUFxQztJQU1yQ0MsT0FBNkI7QUFDckM7Ozs7Ozs7UUFoQ0VDLFFBQVE7UUFDUkMsU0FBUzs7Ozs7OztRQU1ULEdBQUdULElBQUk7UUFDUFUsVUFBVTtRQUNWRCxTQUFTOzs7OztrQkFJT1I7UUFDaEJVLFVBQVU7Ozs7Ozs7O1FBT1YsR0FBR1gsSUFBSTtRQUNQVSxVQUFVO1FBQ1ZELFNBQVM7Ozs7O2tCQUlPUDtRQUNoQlMsVUFBVSJ9