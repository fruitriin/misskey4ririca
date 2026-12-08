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
export class MiFollowing {
    id;
    followeeId;
    followee;
    followerId;
    follower;
    isFollowerHibernated;
    // タイムラインにその人のリプライまで含めるかどうか
    withReplies;
    notify;
    //#region Denormalized fields
    followerHost;
    followerInbox;
    followerSharedInbox;
    followeeHost;
    followeeInbox;
    followeeSharedInbox;
}
_ts_decorate([
    PrimaryColumn(id()),
    _ts_metadata("design:type", String)
], MiFollowing.prototype, "id", void 0);
_ts_decorate([
    Index(),
    Column({
        ...id(),
        comment: 'The followee user ID.'
    }),
    _ts_metadata("design:type", Object)
], MiFollowing.prototype, "followeeId", void 0);
_ts_decorate([
    ManyToOne(()=>MiUser, {
        onDelete: 'CASCADE'
    }),
    JoinColumn(),
    _ts_metadata("design:type", Object)
], MiFollowing.prototype, "followee", void 0);
_ts_decorate([
    Index(),
    Column({
        ...id(),
        comment: 'The follower user ID.'
    }),
    _ts_metadata("design:type", Object)
], MiFollowing.prototype, "followerId", void 0);
_ts_decorate([
    ManyToOne(()=>MiUser, {
        onDelete: 'CASCADE'
    }),
    JoinColumn(),
    _ts_metadata("design:type", Object)
], MiFollowing.prototype, "follower", void 0);
_ts_decorate([
    Column('boolean', {
        default: false
    }),
    _ts_metadata("design:type", Boolean)
], MiFollowing.prototype, "isFollowerHibernated", void 0);
_ts_decorate([
    Column('boolean', {
        default: false
    }),
    _ts_metadata("design:type", Boolean)
], MiFollowing.prototype, "withReplies", void 0);
_ts_decorate([
    Index(),
    Column('varchar', {
        length: 32,
        nullable: true
    }),
    _ts_metadata("design:type", Object)
], MiFollowing.prototype, "notify", void 0);
_ts_decorate([
    Index(),
    Column('varchar', {
        length: 128,
        nullable: true,
        comment: '[Denormalized]'
    }),
    _ts_metadata("design:type", Object)
], MiFollowing.prototype, "followerHost", void 0);
_ts_decorate([
    Column('varchar', {
        length: 512,
        nullable: true,
        comment: '[Denormalized]'
    }),
    _ts_metadata("design:type", Object)
], MiFollowing.prototype, "followerInbox", void 0);
_ts_decorate([
    Column('varchar', {
        length: 512,
        nullable: true,
        comment: '[Denormalized]'
    }),
    _ts_metadata("design:type", Object)
], MiFollowing.prototype, "followerSharedInbox", void 0);
_ts_decorate([
    Index(),
    Column('varchar', {
        length: 128,
        nullable: true,
        comment: '[Denormalized]'
    }),
    _ts_metadata("design:type", Object)
], MiFollowing.prototype, "followeeHost", void 0);
_ts_decorate([
    Column('varchar', {
        length: 512,
        nullable: true,
        comment: '[Denormalized]'
    }),
    _ts_metadata("design:type", Object)
], MiFollowing.prototype, "followeeInbox", void 0);
_ts_decorate([
    Column('varchar', {
        length: 512,
        nullable: true,
        comment: '[Denormalized]'
    }),
    _ts_metadata("design:type", Object)
], MiFollowing.prototype, "followeeSharedInbox", void 0);
MiFollowing = _ts_decorate([
    Entity('following'),
    Index([
        'followerId',
        'followeeId'
    ], {
        unique: true
    }),
    Index([
        'followeeId',
        'followerHost',
        'isFollowerHibernated'
    ])
], MiFollowing);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9tb2RlbHMvRm9sbG93aW5nLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBQcmltYXJ5Q29sdW1uLCBFbnRpdHksIEluZGV4LCBKb2luQ29sdW1uLCBDb2x1bW4sIE1hbnlUb09uZSB9IGZyb20gJ3R5cGVvcm0nO1xuaW1wb3J0IHsgaWQgfSBmcm9tICcuL3V0aWwvaWQuanMnO1xuaW1wb3J0IHsgTWlVc2VyIH0gZnJvbSAnLi9Vc2VyLmpzJztcblxuQEVudGl0eSgnZm9sbG93aW5nJylcbkBJbmRleChbJ2ZvbGxvd2VySWQnLCAnZm9sbG93ZWVJZCddLCB7IHVuaXF1ZTogdHJ1ZSB9KVxuQEluZGV4KFsnZm9sbG93ZWVJZCcsICdmb2xsb3dlckhvc3QnLCAnaXNGb2xsb3dlckhpYmVybmF0ZWQnXSlcbmV4cG9ydCBjbGFzcyBNaUZvbGxvd2luZyB7XG5cdEBQcmltYXJ5Q29sdW1uKGlkKCkpXG5cdHB1YmxpYyBpZDogc3RyaW5nO1xuXG5cdEBJbmRleCgpXG5cdEBDb2x1bW4oe1xuXHRcdC4uLmlkKCksXG5cdFx0Y29tbWVudDogJ1RoZSBmb2xsb3dlZSB1c2VyIElELicsXG5cdH0pXG5cdHB1YmxpYyBmb2xsb3dlZUlkOiBNaVVzZXJbJ2lkJ107XG5cblx0QE1hbnlUb09uZSgoKSA9PiBNaVVzZXIsIHtcblx0XHRvbkRlbGV0ZTogJ0NBU0NBREUnLFxuXHR9KVxuXHRASm9pbkNvbHVtbigpXG5cdHB1YmxpYyBmb2xsb3dlZTogTWlVc2VyIHwgbnVsbDtcblxuXHRASW5kZXgoKVxuXHRAQ29sdW1uKHtcblx0XHQuLi5pZCgpLFxuXHRcdGNvbW1lbnQ6ICdUaGUgZm9sbG93ZXIgdXNlciBJRC4nLFxuXHR9KVxuXHRwdWJsaWMgZm9sbG93ZXJJZDogTWlVc2VyWydpZCddO1xuXG5cdEBNYW55VG9PbmUoKCkgPT4gTWlVc2VyLCB7XG5cdFx0b25EZWxldGU6ICdDQVNDQURFJyxcblx0fSlcblx0QEpvaW5Db2x1bW4oKVxuXHRwdWJsaWMgZm9sbG93ZXI6IE1pVXNlciB8IG51bGw7XG5cblx0QENvbHVtbignYm9vbGVhbicsIHtcblx0XHRkZWZhdWx0OiBmYWxzZSxcblx0fSlcblx0cHVibGljIGlzRm9sbG93ZXJIaWJlcm5hdGVkOiBib29sZWFuO1xuXG5cdC8vIOOCv+OCpOODoOODqeOCpOODs+OBq+OBneOBruS6uuOBruODquODl+ODqeOCpOOBvuOBp+WQq+OCgeOCi+OBi+OBqeOBhuOBi1xuXHRAQ29sdW1uKCdib29sZWFuJywge1xuXHRcdGRlZmF1bHQ6IGZhbHNlLFxuXHR9KVxuXHRwdWJsaWMgd2l0aFJlcGxpZXM6IGJvb2xlYW47XG5cblx0QEluZGV4KClcblx0QENvbHVtbigndmFyY2hhcicsIHtcblx0XHRsZW5ndGg6IDMyLFxuXHRcdG51bGxhYmxlOiB0cnVlLFxuXHR9KVxuXHRwdWJsaWMgbm90aWZ5OiAnbm9ybWFsJyB8IG51bGw7XG5cblx0Ly8jcmVnaW9uIERlbm9ybWFsaXplZCBmaWVsZHNcblx0QEluZGV4KClcblx0QENvbHVtbigndmFyY2hhcicsIHtcblx0XHRsZW5ndGg6IDEyOCwgbnVsbGFibGU6IHRydWUsXG5cdFx0Y29tbWVudDogJ1tEZW5vcm1hbGl6ZWRdJyxcblx0fSlcblx0cHVibGljIGZvbGxvd2VySG9zdDogc3RyaW5nIHwgbnVsbDtcblxuXHRAQ29sdW1uKCd2YXJjaGFyJywge1xuXHRcdGxlbmd0aDogNTEyLCBudWxsYWJsZTogdHJ1ZSxcblx0XHRjb21tZW50OiAnW0Rlbm9ybWFsaXplZF0nLFxuXHR9KVxuXHRwdWJsaWMgZm9sbG93ZXJJbmJveDogc3RyaW5nIHwgbnVsbDtcblxuXHRAQ29sdW1uKCd2YXJjaGFyJywge1xuXHRcdGxlbmd0aDogNTEyLCBudWxsYWJsZTogdHJ1ZSxcblx0XHRjb21tZW50OiAnW0Rlbm9ybWFsaXplZF0nLFxuXHR9KVxuXHRwdWJsaWMgZm9sbG93ZXJTaGFyZWRJbmJveDogc3RyaW5nIHwgbnVsbDtcblxuXHRASW5kZXgoKVxuXHRAQ29sdW1uKCd2YXJjaGFyJywge1xuXHRcdGxlbmd0aDogMTI4LCBudWxsYWJsZTogdHJ1ZSxcblx0XHRjb21tZW50OiAnW0Rlbm9ybWFsaXplZF0nLFxuXHR9KVxuXHRwdWJsaWMgZm9sbG93ZWVIb3N0OiBzdHJpbmcgfCBudWxsO1xuXG5cdEBDb2x1bW4oJ3ZhcmNoYXInLCB7XG5cdFx0bGVuZ3RoOiA1MTIsIG51bGxhYmxlOiB0cnVlLFxuXHRcdGNvbW1lbnQ6ICdbRGVub3JtYWxpemVkXScsXG5cdH0pXG5cdHB1YmxpYyBmb2xsb3dlZUluYm94OiBzdHJpbmcgfCBudWxsO1xuXG5cdEBDb2x1bW4oJ3ZhcmNoYXInLCB7XG5cdFx0bGVuZ3RoOiA1MTIsIG51bGxhYmxlOiB0cnVlLFxuXHRcdGNvbW1lbnQ6ICdbRGVub3JtYWxpemVkXScsXG5cdH0pXG5cdHB1YmxpYyBmb2xsb3dlZVNoYXJlZEluYm94OiBzdHJpbmcgfCBudWxsO1xuXHQvLyNlbmRyZWdpb25cbn1cbiJdLCJuYW1lcyI6WyJQcmltYXJ5Q29sdW1uIiwiRW50aXR5IiwiSW5kZXgiLCJKb2luQ29sdW1uIiwiQ29sdW1uIiwiTWFueVRvT25lIiwiaWQiLCJNaVVzZXIiLCJNaUZvbGxvd2luZyIsImZvbGxvd2VlSWQiLCJmb2xsb3dlZSIsImZvbGxvd2VySWQiLCJmb2xsb3dlciIsImlzRm9sbG93ZXJIaWJlcm5hdGVkIiwid2l0aFJlcGxpZXMiLCJub3RpZnkiLCJmb2xsb3dlckhvc3QiLCJmb2xsb3dlckluYm94IiwiZm9sbG93ZXJTaGFyZWRJbmJveCIsImZvbGxvd2VlSG9zdCIsImZvbGxvd2VlSW5ib3giLCJmb2xsb3dlZVNoYXJlZEluYm94IiwiY29tbWVudCIsIm9uRGVsZXRlIiwiZGVmYXVsdCIsImxlbmd0aCIsIm51bGxhYmxlIiwidW5pcXVlIl0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxhQUFhLEVBQUVDLE1BQU0sRUFBRUMsS0FBSyxFQUFFQyxVQUFVLEVBQUVDLE1BQU0sRUFBRUMsU0FBUyxRQUFRLFVBQVU7QUFDdEYsU0FBU0MsRUFBRSxRQUFRLGVBQWU7QUFDbEMsU0FBU0MsTUFBTSxRQUFRLFlBQVk7QUFLbkMsT0FBTyxNQUFNQztJQUVMRixHQUFXO0lBT1hHLFdBQXlCO0lBTXpCQyxTQUF3QjtJQU94QkMsV0FBeUI7SUFNekJDLFNBQXdCO0lBS3hCQyxxQkFBOEI7SUFFckMsMkJBQTJCO0lBSXBCQyxZQUFxQjtJQU9yQkMsT0FBd0I7SUFFL0IsNkJBQTZCO0lBTXRCQyxhQUE0QjtJQU01QkMsY0FBNkI7SUFNN0JDLG9CQUFtQztJQU9uQ0MsYUFBNEI7SUFNNUJDLGNBQTZCO0lBTTdCQyxvQkFBbUM7QUFFM0M7Ozs7Ozs7O1FBakZFLEdBQUdmLElBQUk7UUFDUGdCLFNBQVM7Ozs7O2tCQUlPZjtRQUNoQmdCLFVBQVU7Ozs7Ozs7O1FBT1YsR0FBR2pCLElBQUk7UUFDUGdCLFNBQVM7Ozs7O2tCQUlPZjtRQUNoQmdCLFVBQVU7Ozs7Ozs7UUFNVkMsU0FBUzs7Ozs7O1FBTVRBLFNBQVM7Ozs7Ozs7UUFNVEMsUUFBUTtRQUNSQyxVQUFVOzs7Ozs7O1FBT1ZELFFBQVE7UUFBS0MsVUFBVTtRQUN2QkosU0FBUzs7Ozs7O1FBS1RHLFFBQVE7UUFBS0MsVUFBVTtRQUN2QkosU0FBUzs7Ozs7O1FBS1RHLFFBQVE7UUFBS0MsVUFBVTtRQUN2QkosU0FBUzs7Ozs7OztRQU1URyxRQUFRO1FBQUtDLFVBQVU7UUFDdkJKLFNBQVM7Ozs7OztRQUtURyxRQUFRO1FBQUtDLFVBQVU7UUFDdkJKLFNBQVM7Ozs7OztRQUtURyxRQUFRO1FBQUtDLFVBQVU7UUFDdkJKLFNBQVM7Ozs7Ozs7UUFyRkg7UUFBYzs7UUFBaUJLLFFBQVE7OztRQUN2QztRQUFjO1FBQWdCIn0=