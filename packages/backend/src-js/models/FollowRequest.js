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
export class MiFollowRequest {
    id;
    followeeId;
    followee;
    followerId;
    follower;
    requestId;
    withReplies;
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
], MiFollowRequest.prototype, "id", void 0);
_ts_decorate([
    Index(),
    Column({
        ...id(),
        comment: 'The followee user ID.'
    }),
    _ts_metadata("design:type", Object)
], MiFollowRequest.prototype, "followeeId", void 0);
_ts_decorate([
    ManyToOne(()=>MiUser, {
        onDelete: 'CASCADE'
    }),
    JoinColumn(),
    _ts_metadata("design:type", Object)
], MiFollowRequest.prototype, "followee", void 0);
_ts_decorate([
    Index(),
    Column({
        ...id(),
        comment: 'The follower user ID.'
    }),
    _ts_metadata("design:type", Object)
], MiFollowRequest.prototype, "followerId", void 0);
_ts_decorate([
    ManyToOne(()=>MiUser, {
        onDelete: 'CASCADE'
    }),
    JoinColumn(),
    _ts_metadata("design:type", Object)
], MiFollowRequest.prototype, "follower", void 0);
_ts_decorate([
    Column('varchar', {
        length: 128,
        nullable: true,
        comment: 'id of Follow Activity.'
    }),
    _ts_metadata("design:type", Object)
], MiFollowRequest.prototype, "requestId", void 0);
_ts_decorate([
    Column('boolean', {
        default: false
    }),
    _ts_metadata("design:type", Boolean)
], MiFollowRequest.prototype, "withReplies", void 0);
_ts_decorate([
    Column('varchar', {
        length: 128,
        nullable: true,
        comment: '[Denormalized]'
    }),
    _ts_metadata("design:type", Object)
], MiFollowRequest.prototype, "followerHost", void 0);
_ts_decorate([
    Column('varchar', {
        length: 512,
        nullable: true,
        comment: '[Denormalized]'
    }),
    _ts_metadata("design:type", Object)
], MiFollowRequest.prototype, "followerInbox", void 0);
_ts_decorate([
    Column('varchar', {
        length: 512,
        nullable: true,
        comment: '[Denormalized]'
    }),
    _ts_metadata("design:type", Object)
], MiFollowRequest.prototype, "followerSharedInbox", void 0);
_ts_decorate([
    Column('varchar', {
        length: 128,
        nullable: true,
        comment: '[Denormalized]'
    }),
    _ts_metadata("design:type", Object)
], MiFollowRequest.prototype, "followeeHost", void 0);
_ts_decorate([
    Column('varchar', {
        length: 512,
        nullable: true,
        comment: '[Denormalized]'
    }),
    _ts_metadata("design:type", Object)
], MiFollowRequest.prototype, "followeeInbox", void 0);
_ts_decorate([
    Column('varchar', {
        length: 512,
        nullable: true,
        comment: '[Denormalized]'
    }),
    _ts_metadata("design:type", Object)
], MiFollowRequest.prototype, "followeeSharedInbox", void 0);
MiFollowRequest = _ts_decorate([
    Entity('follow_request'),
    Index([
        'followerId',
        'followeeId'
    ], {
        unique: true
    })
], MiFollowRequest);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9tb2RlbHMvRm9sbG93UmVxdWVzdC50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgUHJpbWFyeUNvbHVtbiwgRW50aXR5LCBJbmRleCwgSm9pbkNvbHVtbiwgQ29sdW1uLCBNYW55VG9PbmUgfSBmcm9tICd0eXBlb3JtJztcbmltcG9ydCB7IGlkIH0gZnJvbSAnLi91dGlsL2lkLmpzJztcbmltcG9ydCB7IE1pVXNlciB9IGZyb20gJy4vVXNlci5qcyc7XG5cbkBFbnRpdHkoJ2ZvbGxvd19yZXF1ZXN0JylcbkBJbmRleChbJ2ZvbGxvd2VySWQnLCAnZm9sbG93ZWVJZCddLCB7IHVuaXF1ZTogdHJ1ZSB9KVxuZXhwb3J0IGNsYXNzIE1pRm9sbG93UmVxdWVzdCB7XG5cdEBQcmltYXJ5Q29sdW1uKGlkKCkpXG5cdHB1YmxpYyBpZDogc3RyaW5nO1xuXG5cdEBJbmRleCgpXG5cdEBDb2x1bW4oe1xuXHRcdC4uLmlkKCksXG5cdFx0Y29tbWVudDogJ1RoZSBmb2xsb3dlZSB1c2VyIElELicsXG5cdH0pXG5cdHB1YmxpYyBmb2xsb3dlZUlkOiBNaVVzZXJbJ2lkJ107XG5cblx0QE1hbnlUb09uZSgoKSA9PiBNaVVzZXIsIHtcblx0XHRvbkRlbGV0ZTogJ0NBU0NBREUnLFxuXHR9KVxuXHRASm9pbkNvbHVtbigpXG5cdHB1YmxpYyBmb2xsb3dlZTogTWlVc2VyIHwgbnVsbDtcblxuXHRASW5kZXgoKVxuXHRAQ29sdW1uKHtcblx0XHQuLi5pZCgpLFxuXHRcdGNvbW1lbnQ6ICdUaGUgZm9sbG93ZXIgdXNlciBJRC4nLFxuXHR9KVxuXHRwdWJsaWMgZm9sbG93ZXJJZDogTWlVc2VyWydpZCddO1xuXG5cdEBNYW55VG9PbmUoKCkgPT4gTWlVc2VyLCB7XG5cdFx0b25EZWxldGU6ICdDQVNDQURFJyxcblx0fSlcblx0QEpvaW5Db2x1bW4oKVxuXHRwdWJsaWMgZm9sbG93ZXI6IE1pVXNlciB8IG51bGw7XG5cblx0QENvbHVtbigndmFyY2hhcicsIHtcblx0XHRsZW5ndGg6IDEyOCwgbnVsbGFibGU6IHRydWUsXG5cdFx0Y29tbWVudDogJ2lkIG9mIEZvbGxvdyBBY3Rpdml0eS4nLFxuXHR9KVxuXHRwdWJsaWMgcmVxdWVzdElkOiBzdHJpbmcgfCBudWxsO1xuXG5cdEBDb2x1bW4oJ2Jvb2xlYW4nLCB7XG5cdFx0ZGVmYXVsdDogZmFsc2UsXG5cdH0pXG5cdHB1YmxpYyB3aXRoUmVwbGllczogYm9vbGVhbjtcblxuXHQvLyNyZWdpb24gRGVub3JtYWxpemVkIGZpZWxkc1xuXHRAQ29sdW1uKCd2YXJjaGFyJywge1xuXHRcdGxlbmd0aDogMTI4LCBudWxsYWJsZTogdHJ1ZSxcblx0XHRjb21tZW50OiAnW0Rlbm9ybWFsaXplZF0nLFxuXHR9KVxuXHRwdWJsaWMgZm9sbG93ZXJIb3N0OiBzdHJpbmcgfCBudWxsO1xuXG5cdEBDb2x1bW4oJ3ZhcmNoYXInLCB7XG5cdFx0bGVuZ3RoOiA1MTIsIG51bGxhYmxlOiB0cnVlLFxuXHRcdGNvbW1lbnQ6ICdbRGVub3JtYWxpemVkXScsXG5cdH0pXG5cdHB1YmxpYyBmb2xsb3dlckluYm94OiBzdHJpbmcgfCBudWxsO1xuXG5cdEBDb2x1bW4oJ3ZhcmNoYXInLCB7XG5cdFx0bGVuZ3RoOiA1MTIsIG51bGxhYmxlOiB0cnVlLFxuXHRcdGNvbW1lbnQ6ICdbRGVub3JtYWxpemVkXScsXG5cdH0pXG5cdHB1YmxpYyBmb2xsb3dlclNoYXJlZEluYm94OiBzdHJpbmcgfCBudWxsO1xuXG5cdEBDb2x1bW4oJ3ZhcmNoYXInLCB7XG5cdFx0bGVuZ3RoOiAxMjgsIG51bGxhYmxlOiB0cnVlLFxuXHRcdGNvbW1lbnQ6ICdbRGVub3JtYWxpemVkXScsXG5cdH0pXG5cdHB1YmxpYyBmb2xsb3dlZUhvc3Q6IHN0cmluZyB8IG51bGw7XG5cblx0QENvbHVtbigndmFyY2hhcicsIHtcblx0XHRsZW5ndGg6IDUxMiwgbnVsbGFibGU6IHRydWUsXG5cdFx0Y29tbWVudDogJ1tEZW5vcm1hbGl6ZWRdJyxcblx0fSlcblx0cHVibGljIGZvbGxvd2VlSW5ib3g6IHN0cmluZyB8IG51bGw7XG5cblx0QENvbHVtbigndmFyY2hhcicsIHtcblx0XHRsZW5ndGg6IDUxMiwgbnVsbGFibGU6IHRydWUsXG5cdFx0Y29tbWVudDogJ1tEZW5vcm1hbGl6ZWRdJyxcblx0fSlcblx0cHVibGljIGZvbGxvd2VlU2hhcmVkSW5ib3g6IHN0cmluZyB8IG51bGw7XG5cdC8vI2VuZHJlZ2lvblxufVxuIl0sIm5hbWVzIjpbIlByaW1hcnlDb2x1bW4iLCJFbnRpdHkiLCJJbmRleCIsIkpvaW5Db2x1bW4iLCJDb2x1bW4iLCJNYW55VG9PbmUiLCJpZCIsIk1pVXNlciIsIk1pRm9sbG93UmVxdWVzdCIsImZvbGxvd2VlSWQiLCJmb2xsb3dlZSIsImZvbGxvd2VySWQiLCJmb2xsb3dlciIsInJlcXVlc3RJZCIsIndpdGhSZXBsaWVzIiwiZm9sbG93ZXJIb3N0IiwiZm9sbG93ZXJJbmJveCIsImZvbGxvd2VyU2hhcmVkSW5ib3giLCJmb2xsb3dlZUhvc3QiLCJmb2xsb3dlZUluYm94IiwiZm9sbG93ZWVTaGFyZWRJbmJveCIsImNvbW1lbnQiLCJvbkRlbGV0ZSIsImxlbmd0aCIsIm51bGxhYmxlIiwiZGVmYXVsdCIsInVuaXF1ZSJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBU0EsYUFBYSxFQUFFQyxNQUFNLEVBQUVDLEtBQUssRUFBRUMsVUFBVSxFQUFFQyxNQUFNLEVBQUVDLFNBQVMsUUFBUSxVQUFVO0FBQ3RGLFNBQVNDLEVBQUUsUUFBUSxlQUFlO0FBQ2xDLFNBQVNDLE1BQU0sUUFBUSxZQUFZO0FBSW5DLE9BQU8sTUFBTUM7SUFFTEYsR0FBVztJQU9YRyxXQUF5QjtJQU16QkMsU0FBd0I7SUFPeEJDLFdBQXlCO0lBTXpCQyxTQUF3QjtJQU14QkMsVUFBeUI7SUFLekJDLFlBQXFCO0lBRTVCLDZCQUE2QjtJQUt0QkMsYUFBNEI7SUFNNUJDLGNBQTZCO0lBTTdCQyxvQkFBbUM7SUFNbkNDLGFBQTRCO0lBTTVCQyxjQUE2QjtJQU03QkMsb0JBQW1DO0FBRTNDOzs7Ozs7OztRQXhFRSxHQUFHZCxJQUFJO1FBQ1BlLFNBQVM7Ozs7O2tCQUlPZDtRQUNoQmUsVUFBVTs7Ozs7Ozs7UUFPVixHQUFHaEIsSUFBSTtRQUNQZSxTQUFTOzs7OztrQkFJT2Q7UUFDaEJlLFVBQVU7Ozs7Ozs7UUFNVkMsUUFBUTtRQUFLQyxVQUFVO1FBQ3ZCSCxTQUFTOzs7Ozs7UUFLVEksU0FBUzs7Ozs7O1FBTVRGLFFBQVE7UUFBS0MsVUFBVTtRQUN2QkgsU0FBUzs7Ozs7O1FBS1RFLFFBQVE7UUFBS0MsVUFBVTtRQUN2QkgsU0FBUzs7Ozs7O1FBS1RFLFFBQVE7UUFBS0MsVUFBVTtRQUN2QkgsU0FBUzs7Ozs7O1FBS1RFLFFBQVE7UUFBS0MsVUFBVTtRQUN2QkgsU0FBUzs7Ozs7O1FBS1RFLFFBQVE7UUFBS0MsVUFBVTtRQUN2QkgsU0FBUzs7Ozs7O1FBS1RFLFFBQVE7UUFBS0MsVUFBVTtRQUN2QkgsU0FBUzs7Ozs7OztRQTNFSDtRQUFjOztRQUFpQkssUUFBUSJ9