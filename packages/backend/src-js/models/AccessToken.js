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
 */ import { Entity, PrimaryColumn, Index, Column, ManyToOne, JoinColumn } from "typeorm";
import { id } from "./util/id.js";
import { MiUser } from "./User.js";
import { MiApp } from "./App.js";
export class MiAccessToken {
    id;
    lastUsedAt;
    token;
    session;
    hash;
    userId;
    user;
    appId;
    app;
    name;
    description;
    iconUrl;
    permission;
    fetched;
}
_ts_decorate([
    PrimaryColumn(id()),
    _ts_metadata("design:type", String)
], MiAccessToken.prototype, "id", void 0);
_ts_decorate([
    Column('timestamp with time zone', {
        nullable: true
    }),
    _ts_metadata("design:type", Object)
], MiAccessToken.prototype, "lastUsedAt", void 0);
_ts_decorate([
    Index(),
    Column('varchar', {
        length: 128
    }),
    _ts_metadata("design:type", String)
], MiAccessToken.prototype, "token", void 0);
_ts_decorate([
    Index(),
    Column('varchar', {
        length: 128,
        nullable: true
    }),
    _ts_metadata("design:type", Object)
], MiAccessToken.prototype, "session", void 0);
_ts_decorate([
    Index(),
    Column('varchar', {
        length: 128
    }),
    _ts_metadata("design:type", String)
], MiAccessToken.prototype, "hash", void 0);
_ts_decorate([
    Index(),
    Column(id()),
    _ts_metadata("design:type", Object)
], MiAccessToken.prototype, "userId", void 0);
_ts_decorate([
    ManyToOne(()=>MiUser, {
        onDelete: 'CASCADE'
    }),
    JoinColumn(),
    _ts_metadata("design:type", Object)
], MiAccessToken.prototype, "user", void 0);
_ts_decorate([
    Column({
        ...id(),
        nullable: true
    }),
    _ts_metadata("design:type", Object)
], MiAccessToken.prototype, "appId", void 0);
_ts_decorate([
    ManyToOne(()=>MiApp, {
        onDelete: 'CASCADE'
    }),
    JoinColumn(),
    _ts_metadata("design:type", Object)
], MiAccessToken.prototype, "app", void 0);
_ts_decorate([
    Column('varchar', {
        length: 128,
        nullable: true
    }),
    _ts_metadata("design:type", Object)
], MiAccessToken.prototype, "name", void 0);
_ts_decorate([
    Column('varchar', {
        length: 512,
        nullable: true
    }),
    _ts_metadata("design:type", Object)
], MiAccessToken.prototype, "description", void 0);
_ts_decorate([
    Column('varchar', {
        length: 512,
        nullable: true
    }),
    _ts_metadata("design:type", Object)
], MiAccessToken.prototype, "iconUrl", void 0);
_ts_decorate([
    Column('varchar', {
        length: 64,
        array: true,
        default: '{}'
    }),
    _ts_metadata("design:type", Array)
], MiAccessToken.prototype, "permission", void 0);
_ts_decorate([
    Column('boolean', {
        default: false
    }),
    _ts_metadata("design:type", Boolean)
], MiAccessToken.prototype, "fetched", void 0);
MiAccessToken = _ts_decorate([
    Entity('access_token')
], MiAccessToken);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9tb2RlbHMvQWNjZXNzVG9rZW4udHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEVudGl0eSwgUHJpbWFyeUNvbHVtbiwgSW5kZXgsIENvbHVtbiwgTWFueVRvT25lLCBKb2luQ29sdW1uIH0gZnJvbSAndHlwZW9ybSc7XG5pbXBvcnQgeyBpZCB9IGZyb20gJy4vdXRpbC9pZC5qcyc7XG5pbXBvcnQgeyBNaVVzZXIgfSBmcm9tICcuL1VzZXIuanMnO1xuaW1wb3J0IHsgTWlBcHAgfSBmcm9tICcuL0FwcC5qcyc7XG5cbkBFbnRpdHkoJ2FjY2Vzc190b2tlbicpXG5leHBvcnQgY2xhc3MgTWlBY2Nlc3NUb2tlbiB7XG5cdEBQcmltYXJ5Q29sdW1uKGlkKCkpXG5cdHB1YmxpYyBpZDogc3RyaW5nO1xuXG5cdEBDb2x1bW4oJ3RpbWVzdGFtcCB3aXRoIHRpbWUgem9uZScsIHtcblx0XHRudWxsYWJsZTogdHJ1ZSxcblx0fSlcblx0cHVibGljIGxhc3RVc2VkQXQ6IERhdGUgfCBudWxsO1xuXG5cdEBJbmRleCgpXG5cdEBDb2x1bW4oJ3ZhcmNoYXInLCB7XG5cdFx0bGVuZ3RoOiAxMjgsXG5cdH0pXG5cdHB1YmxpYyB0b2tlbjogc3RyaW5nO1xuXG5cdEBJbmRleCgpXG5cdEBDb2x1bW4oJ3ZhcmNoYXInLCB7XG5cdFx0bGVuZ3RoOiAxMjgsXG5cdFx0bnVsbGFibGU6IHRydWUsXG5cdH0pXG5cdHB1YmxpYyBzZXNzaW9uOiBzdHJpbmcgfCBudWxsO1xuXG5cdEBJbmRleCgpXG5cdEBDb2x1bW4oJ3ZhcmNoYXInLCB7XG5cdFx0bGVuZ3RoOiAxMjgsXG5cdH0pXG5cdHB1YmxpYyBoYXNoOiBzdHJpbmc7XG5cblx0QEluZGV4KClcblx0QENvbHVtbihpZCgpKVxuXHRwdWJsaWMgdXNlcklkOiBNaVVzZXJbJ2lkJ107XG5cblx0QE1hbnlUb09uZSgoKSA9PiBNaVVzZXIsIHtcblx0XHRvbkRlbGV0ZTogJ0NBU0NBREUnLFxuXHR9KVxuXHRASm9pbkNvbHVtbigpXG5cdHB1YmxpYyB1c2VyOiBNaVVzZXIgfCBudWxsO1xuXG5cdEBDb2x1bW4oe1xuXHRcdC4uLmlkKCksXG5cdFx0bnVsbGFibGU6IHRydWUsXG5cdH0pXG5cdHB1YmxpYyBhcHBJZDogTWlBcHBbJ2lkJ10gfCBudWxsO1xuXG5cdEBNYW55VG9PbmUoKCkgPT4gTWlBcHAsIHtcblx0XHRvbkRlbGV0ZTogJ0NBU0NBREUnLFxuXHR9KVxuXHRASm9pbkNvbHVtbigpXG5cdHB1YmxpYyBhcHA6IE1pQXBwIHwgbnVsbDtcblxuXHRAQ29sdW1uKCd2YXJjaGFyJywge1xuXHRcdGxlbmd0aDogMTI4LFxuXHRcdG51bGxhYmxlOiB0cnVlLFxuXHR9KVxuXHRwdWJsaWMgbmFtZTogc3RyaW5nIHwgbnVsbDtcblxuXHRAQ29sdW1uKCd2YXJjaGFyJywge1xuXHRcdGxlbmd0aDogNTEyLFxuXHRcdG51bGxhYmxlOiB0cnVlLFxuXHR9KVxuXHRwdWJsaWMgZGVzY3JpcHRpb246IHN0cmluZyB8IG51bGw7XG5cblx0QENvbHVtbigndmFyY2hhcicsIHtcblx0XHRsZW5ndGg6IDUxMixcblx0XHRudWxsYWJsZTogdHJ1ZSxcblx0fSlcblx0cHVibGljIGljb25Vcmw6IHN0cmluZyB8IG51bGw7XG5cblx0QENvbHVtbigndmFyY2hhcicsIHtcblx0XHRsZW5ndGg6IDY0LCBhcnJheTogdHJ1ZSxcblx0XHRkZWZhdWx0OiAne30nLFxuXHR9KVxuXHRwdWJsaWMgcGVybWlzc2lvbjogc3RyaW5nW107XG5cblx0QENvbHVtbignYm9vbGVhbicsIHtcblx0XHRkZWZhdWx0OiBmYWxzZSxcblx0fSlcblx0cHVibGljIGZldGNoZWQ6IGJvb2xlYW47XG59XG4iXSwibmFtZXMiOlsiRW50aXR5IiwiUHJpbWFyeUNvbHVtbiIsIkluZGV4IiwiQ29sdW1uIiwiTWFueVRvT25lIiwiSm9pbkNvbHVtbiIsImlkIiwiTWlVc2VyIiwiTWlBcHAiLCJNaUFjY2Vzc1Rva2VuIiwibGFzdFVzZWRBdCIsInRva2VuIiwic2Vzc2lvbiIsImhhc2giLCJ1c2VySWQiLCJ1c2VyIiwiYXBwSWQiLCJhcHAiLCJuYW1lIiwiZGVzY3JpcHRpb24iLCJpY29uVXJsIiwicGVybWlzc2lvbiIsImZldGNoZWQiLCJudWxsYWJsZSIsImxlbmd0aCIsIm9uRGVsZXRlIiwiYXJyYXkiLCJkZWZhdWx0Il0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxNQUFNLEVBQUVDLGFBQWEsRUFBRUMsS0FBSyxFQUFFQyxNQUFNLEVBQUVDLFNBQVMsRUFBRUMsVUFBVSxRQUFRLFVBQVU7QUFDdEYsU0FBU0MsRUFBRSxRQUFRLGVBQWU7QUFDbEMsU0FBU0MsTUFBTSxRQUFRLFlBQVk7QUFDbkMsU0FBU0MsS0FBSyxRQUFRLFdBQVc7QUFHakMsT0FBTyxNQUFNQztJQUVMSCxHQUFXO0lBS1hJLFdBQXdCO0lBTXhCQyxNQUFjO0lBT2RDLFFBQXVCO0lBTXZCQyxLQUFhO0lBSWJDLE9BQXFCO0lBTXJCQyxLQUFvQjtJQU1wQkMsTUFBMEI7SUFNMUJDLElBQWtCO0lBTWxCQyxLQUFvQjtJQU1wQkMsWUFBMkI7SUFNM0JDLFFBQXVCO0lBTXZCQyxXQUFxQjtJQUtyQkMsUUFBaUI7QUFDekI7Ozs7Ozs7UUF6RUVDLFVBQVU7Ozs7Ozs7UUFNVkMsUUFBUTs7Ozs7OztRQU1SQSxRQUFRO1FBQ1JELFVBQVU7Ozs7Ozs7UUFNVkMsUUFBUTs7Ozs7Ozs7OztrQkFRUWpCO1FBQ2hCa0IsVUFBVTs7Ozs7OztRQU1WLEdBQUduQixJQUFJO1FBQ1BpQixVQUFVOzs7OztrQkFJTWY7UUFDaEJpQixVQUFVOzs7Ozs7O1FBTVZELFFBQVE7UUFDUkQsVUFBVTs7Ozs7O1FBS1ZDLFFBQVE7UUFDUkQsVUFBVTs7Ozs7O1FBS1ZDLFFBQVE7UUFDUkQsVUFBVTs7Ozs7O1FBS1ZDLFFBQVE7UUFBSUUsT0FBTztRQUNuQkMsU0FBUzs7Ozs7O1FBS1RBLFNBQVMifQ==