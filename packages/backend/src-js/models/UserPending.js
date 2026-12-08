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
 */ import { PrimaryColumn, Entity, Index, Column } from "typeorm";
import { id } from "./util/id.js";
export class MiUserPending {
    id;
    code;
    username;
    email;
    password;
}
_ts_decorate([
    PrimaryColumn(id()),
    _ts_metadata("design:type", String)
], MiUserPending.prototype, "id", void 0);
_ts_decorate([
    Index({
        unique: true
    }),
    Column('varchar', {
        length: 128
    }),
    _ts_metadata("design:type", String)
], MiUserPending.prototype, "code", void 0);
_ts_decorate([
    Column('varchar', {
        length: 128
    }),
    _ts_metadata("design:type", String)
], MiUserPending.prototype, "username", void 0);
_ts_decorate([
    Column('varchar', {
        length: 128
    }),
    _ts_metadata("design:type", String)
], MiUserPending.prototype, "email", void 0);
_ts_decorate([
    Column('varchar', {
        length: 128
    }),
    _ts_metadata("design:type", String)
], MiUserPending.prototype, "password", void 0);
MiUserPending = _ts_decorate([
    Entity('user_pending')
], MiUserPending);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9tb2RlbHMvVXNlclBlbmRpbmcudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IFByaW1hcnlDb2x1bW4sIEVudGl0eSwgSW5kZXgsIENvbHVtbiB9IGZyb20gJ3R5cGVvcm0nO1xuaW1wb3J0IHsgaWQgfSBmcm9tICcuL3V0aWwvaWQuanMnO1xuXG5ARW50aXR5KCd1c2VyX3BlbmRpbmcnKVxuZXhwb3J0IGNsYXNzIE1pVXNlclBlbmRpbmcge1xuXHRAUHJpbWFyeUNvbHVtbihpZCgpKVxuXHRwdWJsaWMgaWQ6IHN0cmluZztcblxuXHRASW5kZXgoeyB1bmlxdWU6IHRydWUgfSlcblx0QENvbHVtbigndmFyY2hhcicsIHtcblx0XHRsZW5ndGg6IDEyOCxcblx0fSlcblx0cHVibGljIGNvZGU6IHN0cmluZztcblxuXHRAQ29sdW1uKCd2YXJjaGFyJywge1xuXHRcdGxlbmd0aDogMTI4LFxuXHR9KVxuXHRwdWJsaWMgdXNlcm5hbWU6IHN0cmluZztcblxuXHRAQ29sdW1uKCd2YXJjaGFyJywge1xuXHRcdGxlbmd0aDogMTI4LFxuXHR9KVxuXHRwdWJsaWMgZW1haWw6IHN0cmluZztcblxuXHRAQ29sdW1uKCd2YXJjaGFyJywge1xuXHRcdGxlbmd0aDogMTI4LFxuXHR9KVxuXHRwdWJsaWMgcGFzc3dvcmQ6IHN0cmluZztcbn1cbiJdLCJuYW1lcyI6WyJQcmltYXJ5Q29sdW1uIiwiRW50aXR5IiwiSW5kZXgiLCJDb2x1bW4iLCJpZCIsIk1pVXNlclBlbmRpbmciLCJjb2RlIiwidXNlcm5hbWUiLCJlbWFpbCIsInBhc3N3b3JkIiwidW5pcXVlIiwibGVuZ3RoIl0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxhQUFhLEVBQUVDLE1BQU0sRUFBRUMsS0FBSyxFQUFFQyxNQUFNLFFBQVEsVUFBVTtBQUMvRCxTQUFTQyxFQUFFLFFBQVEsZUFBZTtBQUdsQyxPQUFPLE1BQU1DO0lBRUxELEdBQVc7SUFNWEUsS0FBYTtJQUtiQyxTQUFpQjtJQUtqQkMsTUFBYztJQUtkQyxTQUFpQjtBQUN6Qjs7Ozs7OztRQXBCVUMsUUFBUTs7O1FBRWhCQyxRQUFROzs7Ozs7UUFLUkEsUUFBUTs7Ozs7O1FBS1JBLFFBQVE7Ozs7OztRQUtSQSxRQUFRIn0=