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
 */ import { PrimaryColumn, Entity, Index, Column, ManyToOne, JoinColumn } from "typeorm";
import { id } from "./util/id.js";
import { MiUser } from "./User.js";
export class MiPasswordResetRequest {
    id;
    token;
    userId;
    user;
}
_ts_decorate([
    PrimaryColumn(id()),
    _ts_metadata("design:type", String)
], MiPasswordResetRequest.prototype, "id", void 0);
_ts_decorate([
    Index({
        unique: true
    }),
    Column('varchar', {
        length: 256
    }),
    _ts_metadata("design:type", String)
], MiPasswordResetRequest.prototype, "token", void 0);
_ts_decorate([
    Index(),
    Column({
        ...id()
    }),
    _ts_metadata("design:type", Object)
], MiPasswordResetRequest.prototype, "userId", void 0);
_ts_decorate([
    ManyToOne(()=>MiUser, {
        onDelete: 'CASCADE'
    }),
    JoinColumn(),
    _ts_metadata("design:type", Object)
], MiPasswordResetRequest.prototype, "user", void 0);
MiPasswordResetRequest = _ts_decorate([
    Entity('password_reset_request')
], MiPasswordResetRequest);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9tb2RlbHMvUGFzc3dvcmRSZXNldFJlcXVlc3QudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IFByaW1hcnlDb2x1bW4sIEVudGl0eSwgSW5kZXgsIENvbHVtbiwgTWFueVRvT25lLCBKb2luQ29sdW1uIH0gZnJvbSAndHlwZW9ybSc7XG5pbXBvcnQgeyBpZCB9IGZyb20gJy4vdXRpbC9pZC5qcyc7XG5pbXBvcnQgeyBNaVVzZXIgfSBmcm9tICcuL1VzZXIuanMnO1xuXG5ARW50aXR5KCdwYXNzd29yZF9yZXNldF9yZXF1ZXN0JylcbmV4cG9ydCBjbGFzcyBNaVBhc3N3b3JkUmVzZXRSZXF1ZXN0IHtcblx0QFByaW1hcnlDb2x1bW4oaWQoKSlcblx0cHVibGljIGlkOiBzdHJpbmc7XG5cblx0QEluZGV4KHsgdW5pcXVlOiB0cnVlIH0pXG5cdEBDb2x1bW4oJ3ZhcmNoYXInLCB7XG5cdFx0bGVuZ3RoOiAyNTYsXG5cdH0pXG5cdHB1YmxpYyB0b2tlbjogc3RyaW5nO1xuXG5cdEBJbmRleCgpXG5cdEBDb2x1bW4oe1xuXHRcdC4uLmlkKCksXG5cdH0pXG5cdHB1YmxpYyB1c2VySWQ6IE1pVXNlclsnaWQnXTtcblxuXHRATWFueVRvT25lKCgpID0+IE1pVXNlciwge1xuXHRcdG9uRGVsZXRlOiAnQ0FTQ0FERScsXG5cdH0pXG5cdEBKb2luQ29sdW1uKClcblx0cHVibGljIHVzZXI6IE1pVXNlciB8IG51bGw7XG59XG4iXSwibmFtZXMiOlsiUHJpbWFyeUNvbHVtbiIsIkVudGl0eSIsIkluZGV4IiwiQ29sdW1uIiwiTWFueVRvT25lIiwiSm9pbkNvbHVtbiIsImlkIiwiTWlVc2VyIiwiTWlQYXNzd29yZFJlc2V0UmVxdWVzdCIsInRva2VuIiwidXNlcklkIiwidXNlciIsInVuaXF1ZSIsImxlbmd0aCIsIm9uRGVsZXRlIl0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxhQUFhLEVBQUVDLE1BQU0sRUFBRUMsS0FBSyxFQUFFQyxNQUFNLEVBQUVDLFNBQVMsRUFBRUMsVUFBVSxRQUFRLFVBQVU7QUFDdEYsU0FBU0MsRUFBRSxRQUFRLGVBQWU7QUFDbEMsU0FBU0MsTUFBTSxRQUFRLFlBQVk7QUFHbkMsT0FBTyxNQUFNQztJQUVMRixHQUFXO0lBTVhHLE1BQWM7SUFNZEMsT0FBcUI7SUFNckJDLEtBQW9CO0FBQzVCOzs7Ozs7O1FBakJVQyxRQUFROzs7UUFFaEJDLFFBQVE7Ozs7Ozs7UUFNUixHQUFHUCxJQUFJOzs7OztrQkFJU0M7UUFDaEJPLFVBQVUifQ==