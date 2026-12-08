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
 */ import { Entity, PrimaryColumn, Column } from "typeorm";
import { id } from "./util/id.js";
export class MiAvatarDecoration {
    id;
    updatedAt;
    url;
    name;
    description;
    // TODO: 定期ジョブで存在しなくなったロールIDを除去するようにする
    roleIdsThatCanBeUsedThisDecoration;
}
_ts_decorate([
    PrimaryColumn(id()),
    _ts_metadata("design:type", String)
], MiAvatarDecoration.prototype, "id", void 0);
_ts_decorate([
    Column('timestamp with time zone', {
        nullable: true
    }),
    _ts_metadata("design:type", Object)
], MiAvatarDecoration.prototype, "updatedAt", void 0);
_ts_decorate([
    Column('varchar', {
        length: 1024
    }),
    _ts_metadata("design:type", String)
], MiAvatarDecoration.prototype, "url", void 0);
_ts_decorate([
    Column('varchar', {
        length: 256
    }),
    _ts_metadata("design:type", String)
], MiAvatarDecoration.prototype, "name", void 0);
_ts_decorate([
    Column('varchar', {
        length: 2048
    }),
    _ts_metadata("design:type", String)
], MiAvatarDecoration.prototype, "description", void 0);
_ts_decorate([
    Column('varchar', {
        array: true,
        length: 128,
        default: '{}'
    }),
    _ts_metadata("design:type", Array)
], MiAvatarDecoration.prototype, "roleIdsThatCanBeUsedThisDecoration", void 0);
MiAvatarDecoration = _ts_decorate([
    Entity('avatar_decoration')
], MiAvatarDecoration);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9tb2RlbHMvQXZhdGFyRGVjb3JhdGlvbi50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgRW50aXR5LCBQcmltYXJ5Q29sdW1uLCBJbmRleCwgQ29sdW1uLCBNYW55VG9PbmUsIEpvaW5Db2x1bW4gfSBmcm9tICd0eXBlb3JtJztcbmltcG9ydCB7IGlkIH0gZnJvbSAnLi91dGlsL2lkLmpzJztcblxuQEVudGl0eSgnYXZhdGFyX2RlY29yYXRpb24nKVxuZXhwb3J0IGNsYXNzIE1pQXZhdGFyRGVjb3JhdGlvbiB7XG5cdEBQcmltYXJ5Q29sdW1uKGlkKCkpXG5cdHB1YmxpYyBpZDogc3RyaW5nO1xuXG5cdEBDb2x1bW4oJ3RpbWVzdGFtcCB3aXRoIHRpbWUgem9uZScsIHtcblx0XHRudWxsYWJsZTogdHJ1ZSxcblx0fSlcblx0cHVibGljIHVwZGF0ZWRBdDogRGF0ZSB8IG51bGw7XG5cblx0QENvbHVtbigndmFyY2hhcicsIHtcblx0XHRsZW5ndGg6IDEwMjQsXG5cdH0pXG5cdHB1YmxpYyB1cmw6IHN0cmluZztcblxuXHRAQ29sdW1uKCd2YXJjaGFyJywge1xuXHRcdGxlbmd0aDogMjU2LFxuXHR9KVxuXHRwdWJsaWMgbmFtZTogc3RyaW5nO1xuXG5cdEBDb2x1bW4oJ3ZhcmNoYXInLCB7XG5cdFx0bGVuZ3RoOiAyMDQ4LFxuXHR9KVxuXHRwdWJsaWMgZGVzY3JpcHRpb246IHN0cmluZztcblxuXHQvLyBUT0RPOiDlrprmnJ/jgrjjg6fjg5bjgaflrZjlnKjjgZfjgarjgY/jgarjgaPjgZ/jg63jg7zjg6tJROOCkumZpOWOu+OBmeOCi+OCiOOBhuOBq+OBmeOCi1xuXHRAQ29sdW1uKCd2YXJjaGFyJywge1xuXHRcdGFycmF5OiB0cnVlLCBsZW5ndGg6IDEyOCwgZGVmYXVsdDogJ3t9Jyxcblx0fSlcblx0cHVibGljIHJvbGVJZHNUaGF0Q2FuQmVVc2VkVGhpc0RlY29yYXRpb246IHN0cmluZ1tdO1xufVxuIl0sIm5hbWVzIjpbIkVudGl0eSIsIlByaW1hcnlDb2x1bW4iLCJDb2x1bW4iLCJpZCIsIk1pQXZhdGFyRGVjb3JhdGlvbiIsInVwZGF0ZWRBdCIsInVybCIsIm5hbWUiLCJkZXNjcmlwdGlvbiIsInJvbGVJZHNUaGF0Q2FuQmVVc2VkVGhpc0RlY29yYXRpb24iLCJudWxsYWJsZSIsImxlbmd0aCIsImFycmF5IiwiZGVmYXVsdCJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBU0EsTUFBTSxFQUFFQyxhQUFhLEVBQVNDLE1BQU0sUUFBK0IsVUFBVTtBQUN0RixTQUFTQyxFQUFFLFFBQVEsZUFBZTtBQUdsQyxPQUFPLE1BQU1DO0lBRUxELEdBQVc7SUFLWEUsVUFBdUI7SUFLdkJDLElBQVk7SUFLWkMsS0FBYTtJQUtiQyxZQUFvQjtJQUUzQixzQ0FBc0M7SUFJL0JDLG1DQUE2QztBQUNyRDs7Ozs7OztRQXhCRUMsVUFBVTs7Ozs7O1FBS1ZDLFFBQVE7Ozs7OztRQUtSQSxRQUFROzs7Ozs7UUFLUkEsUUFBUTs7Ozs7O1FBTVJDLE9BQU87UUFBTUQsUUFBUTtRQUFLRSxTQUFTIn0=