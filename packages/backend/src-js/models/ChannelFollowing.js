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
import { MiChannel } from "./Channel.js";
export class MiChannelFollowing {
    id;
    followeeId;
    followee;
    followerId;
    follower;
}
_ts_decorate([
    PrimaryColumn(id()),
    _ts_metadata("design:type", String)
], MiChannelFollowing.prototype, "id", void 0);
_ts_decorate([
    Index(),
    Column({
        ...id(),
        comment: 'The followee channel ID.'
    }),
    _ts_metadata("design:type", Object)
], MiChannelFollowing.prototype, "followeeId", void 0);
_ts_decorate([
    ManyToOne(()=>MiChannel, {
        onDelete: 'CASCADE'
    }),
    JoinColumn(),
    _ts_metadata("design:type", Object)
], MiChannelFollowing.prototype, "followee", void 0);
_ts_decorate([
    Index(),
    Column({
        ...id(),
        comment: 'The follower user ID.'
    }),
    _ts_metadata("design:type", Object)
], MiChannelFollowing.prototype, "followerId", void 0);
_ts_decorate([
    ManyToOne(()=>MiUser, {
        onDelete: 'CASCADE'
    }),
    JoinColumn(),
    _ts_metadata("design:type", Object)
], MiChannelFollowing.prototype, "follower", void 0);
MiChannelFollowing = _ts_decorate([
    Entity('channel_following'),
    Index([
        'followerId',
        'followeeId'
    ], {
        unique: true
    })
], MiChannelFollowing);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9tb2RlbHMvQ2hhbm5lbEZvbGxvd2luZy50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgUHJpbWFyeUNvbHVtbiwgRW50aXR5LCBJbmRleCwgSm9pbkNvbHVtbiwgQ29sdW1uLCBNYW55VG9PbmUgfSBmcm9tICd0eXBlb3JtJztcbmltcG9ydCB7IGlkIH0gZnJvbSAnLi91dGlsL2lkLmpzJztcbmltcG9ydCB7IE1pVXNlciB9IGZyb20gJy4vVXNlci5qcyc7XG5pbXBvcnQgeyBNaUNoYW5uZWwgfSBmcm9tICcuL0NoYW5uZWwuanMnO1xuXG5ARW50aXR5KCdjaGFubmVsX2ZvbGxvd2luZycpXG5ASW5kZXgoWydmb2xsb3dlcklkJywgJ2ZvbGxvd2VlSWQnXSwgeyB1bmlxdWU6IHRydWUgfSlcbmV4cG9ydCBjbGFzcyBNaUNoYW5uZWxGb2xsb3dpbmcge1xuXHRAUHJpbWFyeUNvbHVtbihpZCgpKVxuXHRwdWJsaWMgaWQ6IHN0cmluZztcblxuXHRASW5kZXgoKVxuXHRAQ29sdW1uKHtcblx0XHQuLi5pZCgpLFxuXHRcdGNvbW1lbnQ6ICdUaGUgZm9sbG93ZWUgY2hhbm5lbCBJRC4nLFxuXHR9KVxuXHRwdWJsaWMgZm9sbG93ZWVJZDogTWlDaGFubmVsWydpZCddO1xuXG5cdEBNYW55VG9PbmUoKCkgPT4gTWlDaGFubmVsLCB7XG5cdFx0b25EZWxldGU6ICdDQVNDQURFJyxcblx0fSlcblx0QEpvaW5Db2x1bW4oKVxuXHRwdWJsaWMgZm9sbG93ZWU6IE1pQ2hhbm5lbCB8IG51bGw7XG5cblx0QEluZGV4KClcblx0QENvbHVtbih7XG5cdFx0Li4uaWQoKSxcblx0XHRjb21tZW50OiAnVGhlIGZvbGxvd2VyIHVzZXIgSUQuJyxcblx0fSlcblx0cHVibGljIGZvbGxvd2VySWQ6IE1pVXNlclsnaWQnXTtcblxuXHRATWFueVRvT25lKCgpID0+IE1pVXNlciwge1xuXHRcdG9uRGVsZXRlOiAnQ0FTQ0FERScsXG5cdH0pXG5cdEBKb2luQ29sdW1uKClcblx0cHVibGljIGZvbGxvd2VyOiBNaVVzZXIgfCBudWxsO1xufVxuIl0sIm5hbWVzIjpbIlByaW1hcnlDb2x1bW4iLCJFbnRpdHkiLCJJbmRleCIsIkpvaW5Db2x1bW4iLCJDb2x1bW4iLCJNYW55VG9PbmUiLCJpZCIsIk1pVXNlciIsIk1pQ2hhbm5lbCIsIk1pQ2hhbm5lbEZvbGxvd2luZyIsImZvbGxvd2VlSWQiLCJmb2xsb3dlZSIsImZvbGxvd2VySWQiLCJmb2xsb3dlciIsImNvbW1lbnQiLCJvbkRlbGV0ZSIsInVuaXF1ZSJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBU0EsYUFBYSxFQUFFQyxNQUFNLEVBQUVDLEtBQUssRUFBRUMsVUFBVSxFQUFFQyxNQUFNLEVBQUVDLFNBQVMsUUFBUSxVQUFVO0FBQ3RGLFNBQVNDLEVBQUUsUUFBUSxlQUFlO0FBQ2xDLFNBQVNDLE1BQU0sUUFBUSxZQUFZO0FBQ25DLFNBQVNDLFNBQVMsUUFBUSxlQUFlO0FBSXpDLE9BQU8sTUFBTUM7SUFFTEgsR0FBVztJQU9YSSxXQUE0QjtJQU01QkMsU0FBMkI7SUFPM0JDLFdBQXlCO0lBTXpCQyxTQUF3QjtBQUNoQzs7Ozs7Ozs7UUF2QkUsR0FBR1AsSUFBSTtRQUNQUSxTQUFTOzs7OztrQkFJT047UUFDaEJPLFVBQVU7Ozs7Ozs7O1FBT1YsR0FBR1QsSUFBSTtRQUNQUSxTQUFTOzs7OztrQkFJT1A7UUFDaEJRLFVBQVU7Ozs7Ozs7O1FBMUJKO1FBQWM7O1FBQWlCQyxRQUFRIn0=