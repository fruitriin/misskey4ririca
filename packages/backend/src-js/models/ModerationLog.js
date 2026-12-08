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
export class MiModerationLog {
    id;
    userId;
    user;
    type;
    info;
}
_ts_decorate([
    PrimaryColumn(id()),
    _ts_metadata("design:type", String)
], MiModerationLog.prototype, "id", void 0);
_ts_decorate([
    Index(),
    Column(id()),
    _ts_metadata("design:type", Object)
], MiModerationLog.prototype, "userId", void 0);
_ts_decorate([
    ManyToOne(()=>MiUser, {
        onDelete: 'CASCADE'
    }),
    JoinColumn(),
    _ts_metadata("design:type", Object)
], MiModerationLog.prototype, "user", void 0);
_ts_decorate([
    Column('varchar', {
        length: 128
    }),
    _ts_metadata("design:type", String)
], MiModerationLog.prototype, "type", void 0);
_ts_decorate([
    Column('jsonb'),
    _ts_metadata("design:type", typeof Record === "undefined" ? Object : Record)
], MiModerationLog.prototype, "info", void 0);
MiModerationLog = _ts_decorate([
    Entity('moderation_log')
], MiModerationLog);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9tb2RlbHMvTW9kZXJhdGlvbkxvZy50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgUHJpbWFyeUNvbHVtbiwgRW50aXR5LCBJbmRleCwgSm9pbkNvbHVtbiwgQ29sdW1uLCBNYW55VG9PbmUgfSBmcm9tICd0eXBlb3JtJztcbmltcG9ydCB7IGlkIH0gZnJvbSAnLi91dGlsL2lkLmpzJztcbmltcG9ydCB7IE1pVXNlciB9IGZyb20gJy4vVXNlci5qcyc7XG5cbkBFbnRpdHkoJ21vZGVyYXRpb25fbG9nJylcbmV4cG9ydCBjbGFzcyBNaU1vZGVyYXRpb25Mb2cge1xuXHRAUHJpbWFyeUNvbHVtbihpZCgpKVxuXHRwdWJsaWMgaWQ6IHN0cmluZztcblxuXHRASW5kZXgoKVxuXHRAQ29sdW1uKGlkKCkpXG5cdHB1YmxpYyB1c2VySWQ6IE1pVXNlclsnaWQnXTtcblxuXHRATWFueVRvT25lKCgpID0+IE1pVXNlciwge1xuXHRcdG9uRGVsZXRlOiAnQ0FTQ0FERScsXG5cdH0pXG5cdEBKb2luQ29sdW1uKClcblx0cHVibGljIHVzZXI6IE1pVXNlciB8IG51bGw7XG5cblx0QENvbHVtbigndmFyY2hhcicsIHtcblx0XHRsZW5ndGg6IDEyOCxcblx0fSlcblx0cHVibGljIHR5cGU6IHN0cmluZztcblxuXHRAQ29sdW1uKCdqc29uYicpXG5cdHB1YmxpYyBpbmZvOiBSZWNvcmQ8c3RyaW5nLCBhbnk+O1xufVxuIl0sIm5hbWVzIjpbIlByaW1hcnlDb2x1bW4iLCJFbnRpdHkiLCJJbmRleCIsIkpvaW5Db2x1bW4iLCJDb2x1bW4iLCJNYW55VG9PbmUiLCJpZCIsIk1pVXNlciIsIk1pTW9kZXJhdGlvbkxvZyIsInVzZXJJZCIsInVzZXIiLCJ0eXBlIiwiaW5mbyIsIm9uRGVsZXRlIiwibGVuZ3RoIl0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxhQUFhLEVBQUVDLE1BQU0sRUFBRUMsS0FBSyxFQUFFQyxVQUFVLEVBQUVDLE1BQU0sRUFBRUMsU0FBUyxRQUFRLFVBQVU7QUFDdEYsU0FBU0MsRUFBRSxRQUFRLGVBQWU7QUFDbEMsU0FBU0MsTUFBTSxRQUFRLFlBQVk7QUFHbkMsT0FBTyxNQUFNQztJQUVMRixHQUFXO0lBSVhHLE9BQXFCO0lBTXJCQyxLQUFvQjtJQUtwQkMsS0FBYTtJQUdiQyxLQUEwQjtBQUNsQzs7Ozs7Ozs7Ozs7a0JBYmtCTDtRQUNoQk0sVUFBVTs7Ozs7OztRQU1WQyxRQUFRIn0=