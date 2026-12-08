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
export class MiMuting {
    id;
    expiresAt;
    muteeId;
    mutee;
    muterId;
    muter;
}
_ts_decorate([
    PrimaryColumn(id()),
    _ts_metadata("design:type", String)
], MiMuting.prototype, "id", void 0);
_ts_decorate([
    Index(),
    Column('timestamp with time zone', {
        nullable: true
    }),
    _ts_metadata("design:type", Object)
], MiMuting.prototype, "expiresAt", void 0);
_ts_decorate([
    Index(),
    Column({
        ...id(),
        comment: 'The mutee user ID.'
    }),
    _ts_metadata("design:type", Object)
], MiMuting.prototype, "muteeId", void 0);
_ts_decorate([
    ManyToOne(()=>MiUser, {
        onDelete: 'CASCADE'
    }),
    JoinColumn(),
    _ts_metadata("design:type", Object)
], MiMuting.prototype, "mutee", void 0);
_ts_decorate([
    Index(),
    Column({
        ...id(),
        comment: 'The muter user ID.'
    }),
    _ts_metadata("design:type", Object)
], MiMuting.prototype, "muterId", void 0);
_ts_decorate([
    ManyToOne(()=>MiUser, {
        onDelete: 'CASCADE'
    }),
    JoinColumn(),
    _ts_metadata("design:type", Object)
], MiMuting.prototype, "muter", void 0);
MiMuting = _ts_decorate([
    Entity('muting'),
    Index([
        'muterId',
        'muteeId'
    ], {
        unique: true
    })
], MiMuting);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9tb2RlbHMvTXV0aW5nLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBQcmltYXJ5Q29sdW1uLCBFbnRpdHksIEluZGV4LCBKb2luQ29sdW1uLCBDb2x1bW4sIE1hbnlUb09uZSB9IGZyb20gJ3R5cGVvcm0nO1xuaW1wb3J0IHsgaWQgfSBmcm9tICcuL3V0aWwvaWQuanMnO1xuaW1wb3J0IHsgTWlVc2VyIH0gZnJvbSAnLi9Vc2VyLmpzJztcblxuQEVudGl0eSgnbXV0aW5nJylcbkBJbmRleChbJ211dGVySWQnLCAnbXV0ZWVJZCddLCB7IHVuaXF1ZTogdHJ1ZSB9KVxuZXhwb3J0IGNsYXNzIE1pTXV0aW5nIHtcblx0QFByaW1hcnlDb2x1bW4oaWQoKSlcblx0cHVibGljIGlkOiBzdHJpbmc7XG5cblx0QEluZGV4KClcblx0QENvbHVtbigndGltZXN0YW1wIHdpdGggdGltZSB6b25lJywge1xuXHRcdG51bGxhYmxlOiB0cnVlLFxuXHR9KVxuXHRwdWJsaWMgZXhwaXJlc0F0OiBEYXRlIHwgbnVsbDtcblxuXHRASW5kZXgoKVxuXHRAQ29sdW1uKHtcblx0XHQuLi5pZCgpLFxuXHRcdGNvbW1lbnQ6ICdUaGUgbXV0ZWUgdXNlciBJRC4nLFxuXHR9KVxuXHRwdWJsaWMgbXV0ZWVJZDogTWlVc2VyWydpZCddO1xuXG5cdEBNYW55VG9PbmUoKCkgPT4gTWlVc2VyLCB7XG5cdFx0b25EZWxldGU6ICdDQVNDQURFJyxcblx0fSlcblx0QEpvaW5Db2x1bW4oKVxuXHRwdWJsaWMgbXV0ZWU6IE1pVXNlciB8IG51bGw7XG5cblx0QEluZGV4KClcblx0QENvbHVtbih7XG5cdFx0Li4uaWQoKSxcblx0XHRjb21tZW50OiAnVGhlIG11dGVyIHVzZXIgSUQuJyxcblx0fSlcblx0cHVibGljIG11dGVySWQ6IE1pVXNlclsnaWQnXTtcblxuXHRATWFueVRvT25lKCgpID0+IE1pVXNlciwge1xuXHRcdG9uRGVsZXRlOiAnQ0FTQ0FERScsXG5cdH0pXG5cdEBKb2luQ29sdW1uKClcblx0cHVibGljIG11dGVyOiBNaVVzZXIgfCBudWxsO1xufVxuIl0sIm5hbWVzIjpbIlByaW1hcnlDb2x1bW4iLCJFbnRpdHkiLCJJbmRleCIsIkpvaW5Db2x1bW4iLCJDb2x1bW4iLCJNYW55VG9PbmUiLCJpZCIsIk1pVXNlciIsIk1pTXV0aW5nIiwiZXhwaXJlc0F0IiwibXV0ZWVJZCIsIm11dGVlIiwibXV0ZXJJZCIsIm11dGVyIiwibnVsbGFibGUiLCJjb21tZW50Iiwib25EZWxldGUiLCJ1bmlxdWUiXSwibWFwcGluZ3MiOiI7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLGFBQWEsRUFBRUMsTUFBTSxFQUFFQyxLQUFLLEVBQUVDLFVBQVUsRUFBRUMsTUFBTSxFQUFFQyxTQUFTLFFBQVEsVUFBVTtBQUN0RixTQUFTQyxFQUFFLFFBQVEsZUFBZTtBQUNsQyxTQUFTQyxNQUFNLFFBQVEsWUFBWTtBQUluQyxPQUFPLE1BQU1DO0lBRUxGLEdBQVc7SUFNWEcsVUFBdUI7SUFPdkJDLFFBQXNCO0lBTXRCQyxNQUFxQjtJQU9yQkMsUUFBc0I7SUFNdEJDLE1BQXFCO0FBQzdCOzs7Ozs7OztRQTdCRUMsVUFBVTs7Ozs7OztRQU1WLEdBQUdSLElBQUk7UUFDUFMsU0FBUzs7Ozs7a0JBSU9SO1FBQ2hCUyxVQUFVOzs7Ozs7OztRQU9WLEdBQUdWLElBQUk7UUFDUFMsU0FBUzs7Ozs7a0JBSU9SO1FBQ2hCUyxVQUFVOzs7Ozs7OztRQWhDSjtRQUFXOztRQUFjQyxRQUFRIn0=