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
export class MiBubbleGameRecord {
    id;
    userId;
    user;
    seededAt;
    seed;
    gameVersion;
    gameMode;
    score;
    logs;
    isVerified;
}
_ts_decorate([
    PrimaryColumn(id()),
    _ts_metadata("design:type", String)
], MiBubbleGameRecord.prototype, "id", void 0);
_ts_decorate([
    Index(),
    Column({
        ...id()
    }),
    _ts_metadata("design:type", Object)
], MiBubbleGameRecord.prototype, "userId", void 0);
_ts_decorate([
    ManyToOne(()=>MiUser, {
        onDelete: 'CASCADE'
    }),
    JoinColumn(),
    _ts_metadata("design:type", Object)
], MiBubbleGameRecord.prototype, "user", void 0);
_ts_decorate([
    Index(),
    Column('timestamp with time zone'),
    _ts_metadata("design:type", typeof Date === "undefined" ? Object : Date)
], MiBubbleGameRecord.prototype, "seededAt", void 0);
_ts_decorate([
    Column('varchar', {
        length: 1024
    }),
    _ts_metadata("design:type", String)
], MiBubbleGameRecord.prototype, "seed", void 0);
_ts_decorate([
    Column('integer'),
    _ts_metadata("design:type", Number)
], MiBubbleGameRecord.prototype, "gameVersion", void 0);
_ts_decorate([
    Column('varchar', {
        length: 128
    }),
    _ts_metadata("design:type", String)
], MiBubbleGameRecord.prototype, "gameMode", void 0);
_ts_decorate([
    Index(),
    Column('integer'),
    _ts_metadata("design:type", Number)
], MiBubbleGameRecord.prototype, "score", void 0);
_ts_decorate([
    Column('jsonb', {
        default: []
    }),
    _ts_metadata("design:type", Array)
], MiBubbleGameRecord.prototype, "logs", void 0);
_ts_decorate([
    Column('boolean', {
        default: false
    }),
    _ts_metadata("design:type", Boolean)
], MiBubbleGameRecord.prototype, "isVerified", void 0);
MiBubbleGameRecord = _ts_decorate([
    Entity('bubble_game_record')
], MiBubbleGameRecord);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9tb2RlbHMvQnViYmxlR2FtZVJlY29yZC50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgUHJpbWFyeUNvbHVtbiwgRW50aXR5LCBJbmRleCwgSm9pbkNvbHVtbiwgQ29sdW1uLCBNYW55VG9PbmUgfSBmcm9tICd0eXBlb3JtJztcbmltcG9ydCB7IGlkIH0gZnJvbSAnLi91dGlsL2lkLmpzJztcbmltcG9ydCB7IE1pVXNlciB9IGZyb20gJy4vVXNlci5qcyc7XG5cbkBFbnRpdHkoJ2J1YmJsZV9nYW1lX3JlY29yZCcpXG5leHBvcnQgY2xhc3MgTWlCdWJibGVHYW1lUmVjb3JkIHtcblx0QFByaW1hcnlDb2x1bW4oaWQoKSlcblx0cHVibGljIGlkOiBzdHJpbmc7XG5cblx0QEluZGV4KClcblx0QENvbHVtbih7XG5cdFx0Li4uaWQoKSxcblx0fSlcblx0cHVibGljIHVzZXJJZDogTWlVc2VyWydpZCddO1xuXG5cdEBNYW55VG9PbmUoKCkgPT4gTWlVc2VyLCB7XG5cdFx0b25EZWxldGU6ICdDQVNDQURFJyxcblx0fSlcblx0QEpvaW5Db2x1bW4oKVxuXHRwdWJsaWMgdXNlcjogTWlVc2VyIHwgbnVsbDtcblxuXHRASW5kZXgoKVxuXHRAQ29sdW1uKCd0aW1lc3RhbXAgd2l0aCB0aW1lIHpvbmUnKVxuXHRwdWJsaWMgc2VlZGVkQXQ6IERhdGU7XG5cblx0QENvbHVtbigndmFyY2hhcicsIHtcblx0XHRsZW5ndGg6IDEwMjQsXG5cdH0pXG5cdHB1YmxpYyBzZWVkOiBzdHJpbmc7XG5cblx0QENvbHVtbignaW50ZWdlcicpXG5cdHB1YmxpYyBnYW1lVmVyc2lvbjogbnVtYmVyO1xuXG5cdEBDb2x1bW4oJ3ZhcmNoYXInLCB7XG5cdFx0bGVuZ3RoOiAxMjgsXG5cdH0pXG5cdHB1YmxpYyBnYW1lTW9kZTogc3RyaW5nO1xuXG5cdEBJbmRleCgpXG5cdEBDb2x1bW4oJ2ludGVnZXInKVxuXHRwdWJsaWMgc2NvcmU6IG51bWJlcjtcblxuXHRAQ29sdW1uKCdqc29uYicsIHtcblx0XHRkZWZhdWx0OiBbXSxcblx0fSlcblx0cHVibGljIGxvZ3M6IG51bWJlcltdW107XG5cblx0QENvbHVtbignYm9vbGVhbicsIHtcblx0XHRkZWZhdWx0OiBmYWxzZSxcblx0fSlcblx0cHVibGljIGlzVmVyaWZpZWQ6IGJvb2xlYW47XG59XG4iXSwibmFtZXMiOlsiUHJpbWFyeUNvbHVtbiIsIkVudGl0eSIsIkluZGV4IiwiSm9pbkNvbHVtbiIsIkNvbHVtbiIsIk1hbnlUb09uZSIsImlkIiwiTWlVc2VyIiwiTWlCdWJibGVHYW1lUmVjb3JkIiwidXNlcklkIiwidXNlciIsInNlZWRlZEF0Iiwic2VlZCIsImdhbWVWZXJzaW9uIiwiZ2FtZU1vZGUiLCJzY29yZSIsImxvZ3MiLCJpc1ZlcmlmaWVkIiwib25EZWxldGUiLCJsZW5ndGgiLCJkZWZhdWx0Il0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxhQUFhLEVBQUVDLE1BQU0sRUFBRUMsS0FBSyxFQUFFQyxVQUFVLEVBQUVDLE1BQU0sRUFBRUMsU0FBUyxRQUFRLFVBQVU7QUFDdEYsU0FBU0MsRUFBRSxRQUFRLGVBQWU7QUFDbEMsU0FBU0MsTUFBTSxRQUFRLFlBQVk7QUFHbkMsT0FBTyxNQUFNQztJQUVMRixHQUFXO0lBTVhHLE9BQXFCO0lBTXJCQyxLQUFvQjtJQUlwQkMsU0FBZTtJQUtmQyxLQUFhO0lBR2JDLFlBQW9CO0lBS3BCQyxTQUFpQjtJQUlqQkMsTUFBYztJQUtkQyxLQUFpQjtJQUtqQkMsV0FBb0I7QUFDNUI7Ozs7Ozs7O1FBeENFLEdBQUdYLElBQUk7Ozs7O2tCQUlTQztRQUNoQlcsVUFBVTs7Ozs7Ozs7Ozs7O1FBVVZDLFFBQVE7Ozs7Ozs7Ozs7UUFRUkEsUUFBUTs7Ozs7Ozs7Ozs7UUFTUkMsU0FBUyxFQUFFOzs7Ozs7UUFLWEEsU0FBUyJ9