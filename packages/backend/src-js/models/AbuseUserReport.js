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
export class MiAbuseUserReport {
    id;
    targetUserId;
    targetUser;
    reporterId;
    reporter;
    assigneeId;
    assignee;
    resolved;
    /**
	 * リモートサーバーに転送したかどうか
	 */ forwarded;
    comment;
    moderationNote;
    /**
	 * accept 是認 ... 通報内容が正当であり、肯定的に対応された
	 * reject 否認 ... 通報内容が正当でなく、否定的に対応された
	 * null ... その他
	 */ resolvedAs;
    //#region Denormalized fields
    targetUserHost;
    reporterHost;
}
_ts_decorate([
    PrimaryColumn(id()),
    _ts_metadata("design:type", String)
], MiAbuseUserReport.prototype, "id", void 0);
_ts_decorate([
    Index(),
    Column(id()),
    _ts_metadata("design:type", Object)
], MiAbuseUserReport.prototype, "targetUserId", void 0);
_ts_decorate([
    ManyToOne(()=>MiUser, {
        onDelete: 'CASCADE'
    }),
    JoinColumn(),
    _ts_metadata("design:type", Object)
], MiAbuseUserReport.prototype, "targetUser", void 0);
_ts_decorate([
    Index(),
    Column(id()),
    _ts_metadata("design:type", Object)
], MiAbuseUserReport.prototype, "reporterId", void 0);
_ts_decorate([
    ManyToOne(()=>MiUser, {
        onDelete: 'CASCADE'
    }),
    JoinColumn(),
    _ts_metadata("design:type", Object)
], MiAbuseUserReport.prototype, "reporter", void 0);
_ts_decorate([
    Column({
        ...id(),
        nullable: true
    }),
    _ts_metadata("design:type", Object)
], MiAbuseUserReport.prototype, "assigneeId", void 0);
_ts_decorate([
    ManyToOne(()=>MiUser, {
        onDelete: 'SET NULL'
    }),
    JoinColumn(),
    _ts_metadata("design:type", Object)
], MiAbuseUserReport.prototype, "assignee", void 0);
_ts_decorate([
    Index(),
    Column('boolean', {
        default: false
    }),
    _ts_metadata("design:type", Boolean)
], MiAbuseUserReport.prototype, "resolved", void 0);
_ts_decorate([
    Column('boolean', {
        default: false
    }),
    _ts_metadata("design:type", Boolean)
], MiAbuseUserReport.prototype, "forwarded", void 0);
_ts_decorate([
    Column('varchar', {
        length: 2048
    }),
    _ts_metadata("design:type", String)
], MiAbuseUserReport.prototype, "comment", void 0);
_ts_decorate([
    Column('varchar', {
        length: 8192,
        default: ''
    }),
    _ts_metadata("design:type", String)
], MiAbuseUserReport.prototype, "moderationNote", void 0);
_ts_decorate([
    Column('varchar', {
        length: 128,
        nullable: true
    }),
    _ts_metadata("design:type", Object)
], MiAbuseUserReport.prototype, "resolvedAs", void 0);
_ts_decorate([
    Index(),
    Column('varchar', {
        length: 128,
        nullable: true,
        comment: '[Denormalized]'
    }),
    _ts_metadata("design:type", Object)
], MiAbuseUserReport.prototype, "targetUserHost", void 0);
_ts_decorate([
    Index(),
    Column('varchar', {
        length: 128,
        nullable: true,
        comment: '[Denormalized]'
    }),
    _ts_metadata("design:type", Object)
], MiAbuseUserReport.prototype, "reporterHost", void 0);
MiAbuseUserReport = _ts_decorate([
    Entity('abuse_user_report')
], MiAbuseUserReport);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9tb2RlbHMvQWJ1c2VVc2VyUmVwb3J0LnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBQcmltYXJ5Q29sdW1uLCBFbnRpdHksIEluZGV4LCBKb2luQ29sdW1uLCBDb2x1bW4sIE1hbnlUb09uZSB9IGZyb20gJ3R5cGVvcm0nO1xuaW1wb3J0IHsgaWQgfSBmcm9tICcuL3V0aWwvaWQuanMnO1xuaW1wb3J0IHsgTWlVc2VyIH0gZnJvbSAnLi9Vc2VyLmpzJztcblxuZXhwb3J0IHR5cGUgQWJ1c2VSZXBvcnRSZXNvbHZlVHlwZSA9ICdhY2NlcHQnIHwgJ3JlamVjdCc7XG5cbkBFbnRpdHkoJ2FidXNlX3VzZXJfcmVwb3J0JylcbmV4cG9ydCBjbGFzcyBNaUFidXNlVXNlclJlcG9ydCB7XG5cdEBQcmltYXJ5Q29sdW1uKGlkKCkpXG5cdHB1YmxpYyBpZDogc3RyaW5nO1xuXG5cdEBJbmRleCgpXG5cdEBDb2x1bW4oaWQoKSlcblx0cHVibGljIHRhcmdldFVzZXJJZDogTWlVc2VyWydpZCddO1xuXG5cdEBNYW55VG9PbmUoKCkgPT4gTWlVc2VyLCB7XG5cdFx0b25EZWxldGU6ICdDQVNDQURFJyxcblx0fSlcblx0QEpvaW5Db2x1bW4oKVxuXHRwdWJsaWMgdGFyZ2V0VXNlcjogTWlVc2VyIHwgbnVsbDtcblxuXHRASW5kZXgoKVxuXHRAQ29sdW1uKGlkKCkpXG5cdHB1YmxpYyByZXBvcnRlcklkOiBNaVVzZXJbJ2lkJ107XG5cblx0QE1hbnlUb09uZSgoKSA9PiBNaVVzZXIsIHtcblx0XHRvbkRlbGV0ZTogJ0NBU0NBREUnLFxuXHR9KVxuXHRASm9pbkNvbHVtbigpXG5cdHB1YmxpYyByZXBvcnRlcjogTWlVc2VyIHwgbnVsbDtcblxuXHRAQ29sdW1uKHtcblx0XHQuLi5pZCgpLFxuXHRcdG51bGxhYmxlOiB0cnVlLFxuXHR9KVxuXHRwdWJsaWMgYXNzaWduZWVJZDogTWlVc2VyWydpZCddIHwgbnVsbDtcblxuXHRATWFueVRvT25lKCgpID0+IE1pVXNlciwge1xuXHRcdG9uRGVsZXRlOiAnU0VUIE5VTEwnLFxuXHR9KVxuXHRASm9pbkNvbHVtbigpXG5cdHB1YmxpYyBhc3NpZ25lZTogTWlVc2VyIHwgbnVsbDtcblxuXHRASW5kZXgoKVxuXHRAQ29sdW1uKCdib29sZWFuJywge1xuXHRcdGRlZmF1bHQ6IGZhbHNlLFxuXHR9KVxuXHRwdWJsaWMgcmVzb2x2ZWQ6IGJvb2xlYW47XG5cblx0LyoqXG5cdCAqIOODquODouODvOODiOOCteODvOODkOODvOOBq+i7oumAgeOBl+OBn+OBi+OBqeOBhuOBi1xuXHQgKi9cblx0QENvbHVtbignYm9vbGVhbicsIHtcblx0XHRkZWZhdWx0OiBmYWxzZSxcblx0fSlcblx0cHVibGljIGZvcndhcmRlZDogYm9vbGVhbjtcblxuXHRAQ29sdW1uKCd2YXJjaGFyJywge1xuXHRcdGxlbmd0aDogMjA0OCxcblx0fSlcblx0cHVibGljIGNvbW1lbnQ6IHN0cmluZztcblxuXHRAQ29sdW1uKCd2YXJjaGFyJywge1xuXHRcdGxlbmd0aDogODE5MiwgZGVmYXVsdDogJycsXG5cdH0pXG5cdHB1YmxpYyBtb2RlcmF0aW9uTm90ZTogc3RyaW5nO1xuXG5cdC8qKlxuXHQgKiBhY2NlcHQg5piv6KqNIC4uLiDpgJrloLHlhoXlrrnjgYzmraPlvZPjgafjgYLjgorjgIHogq/lrprnmoTjgavlr77lv5zjgZXjgozjgZ9cblx0ICogcmVqZWN0IOWQpuiqjSAuLi4g6YCa5aCx5YaF5a6544GM5q2j5b2T44Gn44Gq44GP44CB5ZCm5a6a55qE44Gr5a++5b+c44GV44KM44GfXG5cdCAqIG51bGwgLi4uIOOBneOBruS7llxuXHQgKi9cblx0QENvbHVtbigndmFyY2hhcicsIHtcblx0XHRsZW5ndGg6IDEyOCwgbnVsbGFibGU6IHRydWUsXG5cdH0pXG5cdHB1YmxpYyByZXNvbHZlZEFzOiBBYnVzZVJlcG9ydFJlc29sdmVUeXBlIHwgbnVsbDtcblxuXHQvLyNyZWdpb24gRGVub3JtYWxpemVkIGZpZWxkc1xuXHRASW5kZXgoKVxuXHRAQ29sdW1uKCd2YXJjaGFyJywge1xuXHRcdGxlbmd0aDogMTI4LCBudWxsYWJsZTogdHJ1ZSxcblx0XHRjb21tZW50OiAnW0Rlbm9ybWFsaXplZF0nLFxuXHR9KVxuXHRwdWJsaWMgdGFyZ2V0VXNlckhvc3Q6IHN0cmluZyB8IG51bGw7XG5cblx0QEluZGV4KClcblx0QENvbHVtbigndmFyY2hhcicsIHtcblx0XHRsZW5ndGg6IDEyOCwgbnVsbGFibGU6IHRydWUsXG5cdFx0Y29tbWVudDogJ1tEZW5vcm1hbGl6ZWRdJyxcblx0fSlcblx0cHVibGljIHJlcG9ydGVySG9zdDogc3RyaW5nIHwgbnVsbDtcblx0Ly8jZW5kcmVnaW9uXG59XG4iXSwibmFtZXMiOlsiUHJpbWFyeUNvbHVtbiIsIkVudGl0eSIsIkluZGV4IiwiSm9pbkNvbHVtbiIsIkNvbHVtbiIsIk1hbnlUb09uZSIsImlkIiwiTWlVc2VyIiwiTWlBYnVzZVVzZXJSZXBvcnQiLCJ0YXJnZXRVc2VySWQiLCJ0YXJnZXRVc2VyIiwicmVwb3J0ZXJJZCIsInJlcG9ydGVyIiwiYXNzaWduZWVJZCIsImFzc2lnbmVlIiwicmVzb2x2ZWQiLCJmb3J3YXJkZWQiLCJjb21tZW50IiwibW9kZXJhdGlvbk5vdGUiLCJyZXNvbHZlZEFzIiwidGFyZ2V0VXNlckhvc3QiLCJyZXBvcnRlckhvc3QiLCJvbkRlbGV0ZSIsIm51bGxhYmxlIiwiZGVmYXVsdCIsImxlbmd0aCJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBU0EsYUFBYSxFQUFFQyxNQUFNLEVBQUVDLEtBQUssRUFBRUMsVUFBVSxFQUFFQyxNQUFNLEVBQUVDLFNBQVMsUUFBUSxVQUFVO0FBQ3RGLFNBQVNDLEVBQUUsUUFBUSxlQUFlO0FBQ2xDLFNBQVNDLE1BQU0sUUFBUSxZQUFZO0FBS25DLE9BQU8sTUFBTUM7SUFFTEYsR0FBVztJQUlYRyxhQUEyQjtJQU0zQkMsV0FBMEI7SUFJMUJDLFdBQXlCO0lBTXpCQyxTQUF3QjtJQU14QkMsV0FBZ0M7SUFNaENDLFNBQXdCO0lBTXhCQyxTQUFrQjtJQUV6Qjs7RUFFQyxHQUNELEFBR09DLFVBQW1CO0lBS25CQyxRQUFnQjtJQUtoQkMsZUFBdUI7SUFFOUI7Ozs7RUFJQyxHQUNELEFBR09DLFdBQTBDO0lBRWpELDZCQUE2QjtJQU10QkMsZUFBOEI7SUFPOUJDLGFBQTRCO0FBRXBDOzs7Ozs7Ozs7OztrQkE3RWtCZDtRQUNoQmUsVUFBVTs7Ozs7Ozs7Ozs7a0JBU01mO1FBQ2hCZSxVQUFVOzs7Ozs7O1FBTVYsR0FBR2hCLElBQUk7UUFDUGlCLFVBQVU7Ozs7O2tCQUlNaEI7UUFDaEJlLFVBQVU7Ozs7Ozs7O1FBT1ZFLFNBQVM7Ozs7OztRQVFUQSxTQUFTOzs7Ozs7UUFLVEMsUUFBUTs7Ozs7O1FBS1JBLFFBQVE7UUFBTUQsU0FBUzs7Ozs7O1FBVXZCQyxRQUFRO1FBQUtGLFVBQVU7Ozs7Ozs7UUFPdkJFLFFBQVE7UUFBS0YsVUFBVTtRQUN2Qk4sU0FBUzs7Ozs7OztRQU1UUSxRQUFRO1FBQUtGLFVBQVU7UUFDdkJOLFNBQVMifQ==