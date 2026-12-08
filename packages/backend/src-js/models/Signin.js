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
export class MiSignin {
    id;
    userId;
    user;
    ip;
    headers;
    success;
}
_ts_decorate([
    PrimaryColumn(id()),
    _ts_metadata("design:type", String)
], MiSignin.prototype, "id", void 0);
_ts_decorate([
    Index(),
    Column(id()),
    _ts_metadata("design:type", Object)
], MiSignin.prototype, "userId", void 0);
_ts_decorate([
    ManyToOne(()=>MiUser, {
        onDelete: 'CASCADE'
    }),
    JoinColumn(),
    _ts_metadata("design:type", Object)
], MiSignin.prototype, "user", void 0);
_ts_decorate([
    Column('varchar', {
        length: 128
    }),
    _ts_metadata("design:type", String)
], MiSignin.prototype, "ip", void 0);
_ts_decorate([
    Column('jsonb'),
    _ts_metadata("design:type", typeof Record === "undefined" ? Object : Record)
], MiSignin.prototype, "headers", void 0);
_ts_decorate([
    Column('boolean'),
    _ts_metadata("design:type", Boolean)
], MiSignin.prototype, "success", void 0);
MiSignin = _ts_decorate([
    Entity('signin')
], MiSignin);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9tb2RlbHMvU2lnbmluLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBQcmltYXJ5Q29sdW1uLCBFbnRpdHksIEluZGV4LCBKb2luQ29sdW1uLCBDb2x1bW4sIE1hbnlUb09uZSB9IGZyb20gJ3R5cGVvcm0nO1xuaW1wb3J0IHsgaWQgfSBmcm9tICcuL3V0aWwvaWQuanMnO1xuaW1wb3J0IHsgTWlVc2VyIH0gZnJvbSAnLi9Vc2VyLmpzJztcblxuQEVudGl0eSgnc2lnbmluJylcbmV4cG9ydCBjbGFzcyBNaVNpZ25pbiB7XG5cdEBQcmltYXJ5Q29sdW1uKGlkKCkpXG5cdHB1YmxpYyBpZDogc3RyaW5nO1xuXG5cdEBJbmRleCgpXG5cdEBDb2x1bW4oaWQoKSlcblx0cHVibGljIHVzZXJJZDogTWlVc2VyWydpZCddO1xuXG5cdEBNYW55VG9PbmUoKCkgPT4gTWlVc2VyLCB7XG5cdFx0b25EZWxldGU6ICdDQVNDQURFJyxcblx0fSlcblx0QEpvaW5Db2x1bW4oKVxuXHRwdWJsaWMgdXNlcjogTWlVc2VyIHwgbnVsbDtcblxuXHRAQ29sdW1uKCd2YXJjaGFyJywge1xuXHRcdGxlbmd0aDogMTI4LFxuXHR9KVxuXHRwdWJsaWMgaXA6IHN0cmluZztcblxuXHRAQ29sdW1uKCdqc29uYicpXG5cdHB1YmxpYyBoZWFkZXJzOiBSZWNvcmQ8c3RyaW5nLCBhbnk+O1xuXG5cdEBDb2x1bW4oJ2Jvb2xlYW4nKVxuXHRwdWJsaWMgc3VjY2VzczogYm9vbGVhbjtcbn1cbiJdLCJuYW1lcyI6WyJQcmltYXJ5Q29sdW1uIiwiRW50aXR5IiwiSW5kZXgiLCJKb2luQ29sdW1uIiwiQ29sdW1uIiwiTWFueVRvT25lIiwiaWQiLCJNaVVzZXIiLCJNaVNpZ25pbiIsInVzZXJJZCIsInVzZXIiLCJpcCIsImhlYWRlcnMiLCJzdWNjZXNzIiwib25EZWxldGUiLCJsZW5ndGgiXSwibWFwcGluZ3MiOiI7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLGFBQWEsRUFBRUMsTUFBTSxFQUFFQyxLQUFLLEVBQUVDLFVBQVUsRUFBRUMsTUFBTSxFQUFFQyxTQUFTLFFBQVEsVUFBVTtBQUN0RixTQUFTQyxFQUFFLFFBQVEsZUFBZTtBQUNsQyxTQUFTQyxNQUFNLFFBQVEsWUFBWTtBQUduQyxPQUFPLE1BQU1DO0lBRUxGLEdBQVc7SUFJWEcsT0FBcUI7SUFNckJDLEtBQW9CO0lBS3BCQyxHQUFXO0lBR1hDLFFBQTZCO0lBRzdCQyxRQUFpQjtBQUN6Qjs7Ozs7Ozs7Ozs7a0JBaEJrQk47UUFDaEJPLFVBQVU7Ozs7Ozs7UUFNVkMsUUFBUSJ9