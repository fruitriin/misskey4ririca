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
 */ import { Column, Entity, Index, JoinColumn, ManyToOne, PrimaryColumn } from "typeorm";
import { id } from "./util/id.js";
import { MiUser } from "./User.js";
export class MiSystemAccount {
    id;
    userId;
    user;
    type;
}
_ts_decorate([
    PrimaryColumn(id()),
    _ts_metadata("design:type", String)
], MiSystemAccount.prototype, "id", void 0);
_ts_decorate([
    Index(),
    Column(id()),
    _ts_metadata("design:type", Object)
], MiSystemAccount.prototype, "userId", void 0);
_ts_decorate([
    ManyToOne(()=>MiUser, {
        onDelete: 'CASCADE'
    }),
    JoinColumn(),
    _ts_metadata("design:type", Object)
], MiSystemAccount.prototype, "user", void 0);
_ts_decorate([
    Column('varchar', {
        length: 256
    }),
    _ts_metadata("design:type", String)
], MiSystemAccount.prototype, "type", void 0);
MiSystemAccount = _ts_decorate([
    Entity('system_account'),
    Index([
        'type'
    ], {
        unique: true
    })
], MiSystemAccount);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9tb2RlbHMvU3lzdGVtQWNjb3VudC50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgQ29sdW1uLCBFbnRpdHksIEluZGV4LCBKb2luQ29sdW1uLCBNYW55VG9PbmUsIFByaW1hcnlDb2x1bW4gfSBmcm9tICd0eXBlb3JtJztcbmltcG9ydCB7IFNlcmlhbGl6ZWQgfSBmcm9tICdAL3R5cGVzLmpzJztcbmltcG9ydCB7IGlkIH0gZnJvbSAnLi91dGlsL2lkLmpzJztcbmltcG9ydCB7IE1pVXNlciB9IGZyb20gJy4vVXNlci5qcyc7XG5cbkBFbnRpdHkoJ3N5c3RlbV9hY2NvdW50JylcbkBJbmRleChbJ3R5cGUnXSwgeyB1bmlxdWU6IHRydWUgfSlcbmV4cG9ydCBjbGFzcyBNaVN5c3RlbUFjY291bnQge1xuXHRAUHJpbWFyeUNvbHVtbihpZCgpKVxuXHRwdWJsaWMgaWQ6IHN0cmluZztcblxuXHRASW5kZXgoKVxuXHRAQ29sdW1uKGlkKCkpXG5cdHB1YmxpYyB1c2VySWQ6IE1pVXNlclsnaWQnXTtcblxuXHRATWFueVRvT25lKCgpID0+IE1pVXNlciwge1xuXHRcdG9uRGVsZXRlOiAnQ0FTQ0FERScsXG5cdH0pXG5cdEBKb2luQ29sdW1uKClcblx0cHVibGljIHVzZXI6IE1pVXNlciB8IG51bGw7XG5cblx0QENvbHVtbigndmFyY2hhcicsIHtcblx0XHRsZW5ndGg6IDI1Nixcblx0fSlcblx0cHVibGljIHR5cGU6IHN0cmluZztcbn1cbiJdLCJuYW1lcyI6WyJDb2x1bW4iLCJFbnRpdHkiLCJJbmRleCIsIkpvaW5Db2x1bW4iLCJNYW55VG9PbmUiLCJQcmltYXJ5Q29sdW1uIiwiaWQiLCJNaVVzZXIiLCJNaVN5c3RlbUFjY291bnQiLCJ1c2VySWQiLCJ1c2VyIiwidHlwZSIsIm9uRGVsZXRlIiwibGVuZ3RoIiwidW5pcXVlIl0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxNQUFNLEVBQUVDLE1BQU0sRUFBRUMsS0FBSyxFQUFFQyxVQUFVLEVBQUVDLFNBQVMsRUFBRUMsYUFBYSxRQUFRLFVBQVU7QUFFdEYsU0FBU0MsRUFBRSxRQUFRLGVBQWU7QUFDbEMsU0FBU0MsTUFBTSxRQUFRLFlBQVk7QUFJbkMsT0FBTyxNQUFNQztJQUVMRixHQUFXO0lBSVhHLE9BQXFCO0lBTXJCQyxLQUFvQjtJQUtwQkMsS0FBYTtBQUNyQjs7Ozs7Ozs7Ozs7a0JBVmtCSjtRQUNoQkssVUFBVTs7Ozs7OztRQU1WQyxRQUFROzs7Ozs7O1FBaEJGOztRQUFXQyxRQUFRIn0=