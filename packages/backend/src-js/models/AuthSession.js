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
export class MiAuthSession {
    id;
    token;
    userId;
    user;
    appId;
    app;
}
_ts_decorate([
    PrimaryColumn(id()),
    _ts_metadata("design:type", String)
], MiAuthSession.prototype, "id", void 0);
_ts_decorate([
    Index(),
    Column('varchar', {
        length: 128
    }),
    _ts_metadata("design:type", String)
], MiAuthSession.prototype, "token", void 0);
_ts_decorate([
    Column({
        ...id(),
        nullable: true
    }),
    _ts_metadata("design:type", Object)
], MiAuthSession.prototype, "userId", void 0);
_ts_decorate([
    ManyToOne(()=>MiUser, {
        onDelete: 'CASCADE',
        nullable: true
    }),
    JoinColumn(),
    _ts_metadata("design:type", Object)
], MiAuthSession.prototype, "user", void 0);
_ts_decorate([
    Column(id()),
    _ts_metadata("design:type", Object)
], MiAuthSession.prototype, "appId", void 0);
_ts_decorate([
    ManyToOne(()=>MiApp, {
        onDelete: 'CASCADE'
    }),
    JoinColumn(),
    _ts_metadata("design:type", Object)
], MiAuthSession.prototype, "app", void 0);
MiAuthSession = _ts_decorate([
    Entity('auth_session')
], MiAuthSession);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9tb2RlbHMvQXV0aFNlc3Npb24udHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEVudGl0eSwgUHJpbWFyeUNvbHVtbiwgSW5kZXgsIENvbHVtbiwgTWFueVRvT25lLCBKb2luQ29sdW1uIH0gZnJvbSAndHlwZW9ybSc7XG5pbXBvcnQgeyBpZCB9IGZyb20gJy4vdXRpbC9pZC5qcyc7XG5pbXBvcnQgeyBNaVVzZXIgfSBmcm9tICcuL1VzZXIuanMnO1xuaW1wb3J0IHsgTWlBcHAgfSBmcm9tICcuL0FwcC5qcyc7XG5cbkBFbnRpdHkoJ2F1dGhfc2Vzc2lvbicpXG5leHBvcnQgY2xhc3MgTWlBdXRoU2Vzc2lvbiB7XG5cdEBQcmltYXJ5Q29sdW1uKGlkKCkpXG5cdHB1YmxpYyBpZDogc3RyaW5nO1xuXG5cdEBJbmRleCgpXG5cdEBDb2x1bW4oJ3ZhcmNoYXInLCB7XG5cdFx0bGVuZ3RoOiAxMjgsXG5cdH0pXG5cdHB1YmxpYyB0b2tlbjogc3RyaW5nO1xuXG5cdEBDb2x1bW4oe1xuXHRcdC4uLmlkKCksXG5cdFx0bnVsbGFibGU6IHRydWUsXG5cdH0pXG5cdHB1YmxpYyB1c2VySWQ6IE1pVXNlclsnaWQnXSB8IG51bGw7XG5cblx0QE1hbnlUb09uZSgoKSA9PiBNaVVzZXIsIHtcblx0XHRvbkRlbGV0ZTogJ0NBU0NBREUnLFxuXHRcdG51bGxhYmxlOiB0cnVlLFxuXHR9KVxuXHRASm9pbkNvbHVtbigpXG5cdHB1YmxpYyB1c2VyOiBNaVVzZXIgfCBudWxsO1xuXG5cdEBDb2x1bW4oaWQoKSlcblx0cHVibGljIGFwcElkOiBNaUFwcFsnaWQnXTtcblxuXHRATWFueVRvT25lKCgpID0+IE1pQXBwLCB7XG5cdFx0b25EZWxldGU6ICdDQVNDQURFJyxcblx0fSlcblx0QEpvaW5Db2x1bW4oKVxuXHRwdWJsaWMgYXBwOiBNaUFwcCB8IG51bGw7XG59XG4iXSwibmFtZXMiOlsiRW50aXR5IiwiUHJpbWFyeUNvbHVtbiIsIkluZGV4IiwiQ29sdW1uIiwiTWFueVRvT25lIiwiSm9pbkNvbHVtbiIsImlkIiwiTWlVc2VyIiwiTWlBcHAiLCJNaUF1dGhTZXNzaW9uIiwidG9rZW4iLCJ1c2VySWQiLCJ1c2VyIiwiYXBwSWQiLCJhcHAiLCJsZW5ndGgiLCJudWxsYWJsZSIsIm9uRGVsZXRlIl0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxNQUFNLEVBQUVDLGFBQWEsRUFBRUMsS0FBSyxFQUFFQyxNQUFNLEVBQUVDLFNBQVMsRUFBRUMsVUFBVSxRQUFRLFVBQVU7QUFDdEYsU0FBU0MsRUFBRSxRQUFRLGVBQWU7QUFDbEMsU0FBU0MsTUFBTSxRQUFRLFlBQVk7QUFDbkMsU0FBU0MsS0FBSyxRQUFRLFdBQVc7QUFHakMsT0FBTyxNQUFNQztJQUVMSCxHQUFXO0lBTVhJLE1BQWM7SUFNZEMsT0FBNEI7SUFPNUJDLEtBQW9CO0lBR3BCQyxNQUFtQjtJQU1uQkMsSUFBa0I7QUFDMUI7Ozs7Ozs7O1FBekJFQyxRQUFROzs7Ozs7UUFLUixHQUFHVCxJQUFJO1FBQ1BVLFVBQVU7Ozs7O2tCQUlNVDtRQUNoQlUsVUFBVTtRQUNWRCxVQUFVOzs7Ozs7Ozs7O2tCQVFNUjtRQUNoQlMsVUFBVSJ9