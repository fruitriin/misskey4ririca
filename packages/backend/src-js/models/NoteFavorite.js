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
import { MiNote } from "./Note.js";
import { MiUser } from "./User.js";
export class MiNoteFavorite {
    id;
    userId;
    user;
    noteId;
    note;
}
_ts_decorate([
    PrimaryColumn(id()),
    _ts_metadata("design:type", String)
], MiNoteFavorite.prototype, "id", void 0);
_ts_decorate([
    Index(),
    Column(id()),
    _ts_metadata("design:type", Object)
], MiNoteFavorite.prototype, "userId", void 0);
_ts_decorate([
    ManyToOne(()=>MiUser, {
        onDelete: 'CASCADE'
    }),
    JoinColumn(),
    _ts_metadata("design:type", Object)
], MiNoteFavorite.prototype, "user", void 0);
_ts_decorate([
    Column(id()),
    _ts_metadata("design:type", Object)
], MiNoteFavorite.prototype, "noteId", void 0);
_ts_decorate([
    ManyToOne(()=>MiNote, {
        onDelete: 'CASCADE'
    }),
    JoinColumn(),
    _ts_metadata("design:type", Object)
], MiNoteFavorite.prototype, "note", void 0);
MiNoteFavorite = _ts_decorate([
    Entity('note_favorite'),
    Index([
        'userId',
        'noteId'
    ], {
        unique: true
    })
], MiNoteFavorite);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9tb2RlbHMvTm90ZUZhdm9yaXRlLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBQcmltYXJ5Q29sdW1uLCBFbnRpdHksIEluZGV4LCBKb2luQ29sdW1uLCBDb2x1bW4sIE1hbnlUb09uZSB9IGZyb20gJ3R5cGVvcm0nO1xuaW1wb3J0IHsgaWQgfSBmcm9tICcuL3V0aWwvaWQuanMnO1xuaW1wb3J0IHsgTWlOb3RlIH0gZnJvbSAnLi9Ob3RlLmpzJztcbmltcG9ydCB7IE1pVXNlciB9IGZyb20gJy4vVXNlci5qcyc7XG5cbkBFbnRpdHkoJ25vdGVfZmF2b3JpdGUnKVxuQEluZGV4KFsndXNlcklkJywgJ25vdGVJZCddLCB7IHVuaXF1ZTogdHJ1ZSB9KVxuZXhwb3J0IGNsYXNzIE1pTm90ZUZhdm9yaXRlIHtcblx0QFByaW1hcnlDb2x1bW4oaWQoKSlcblx0cHVibGljIGlkOiBzdHJpbmc7XG5cblx0QEluZGV4KClcblx0QENvbHVtbihpZCgpKVxuXHRwdWJsaWMgdXNlcklkOiBNaVVzZXJbJ2lkJ107XG5cblx0QE1hbnlUb09uZSgoKSA9PiBNaVVzZXIsIHtcblx0XHRvbkRlbGV0ZTogJ0NBU0NBREUnLFxuXHR9KVxuXHRASm9pbkNvbHVtbigpXG5cdHB1YmxpYyB1c2VyOiBNaVVzZXIgfCBudWxsO1xuXG5cdEBDb2x1bW4oaWQoKSlcblx0cHVibGljIG5vdGVJZDogTWlOb3RlWydpZCddO1xuXG5cdEBNYW55VG9PbmUoKCkgPT4gTWlOb3RlLCB7XG5cdFx0b25EZWxldGU6ICdDQVNDQURFJyxcblx0fSlcblx0QEpvaW5Db2x1bW4oKVxuXHRwdWJsaWMgbm90ZTogTWlOb3RlIHwgbnVsbDtcbn1cbiJdLCJuYW1lcyI6WyJQcmltYXJ5Q29sdW1uIiwiRW50aXR5IiwiSW5kZXgiLCJKb2luQ29sdW1uIiwiQ29sdW1uIiwiTWFueVRvT25lIiwiaWQiLCJNaU5vdGUiLCJNaVVzZXIiLCJNaU5vdGVGYXZvcml0ZSIsInVzZXJJZCIsInVzZXIiLCJub3RlSWQiLCJub3RlIiwib25EZWxldGUiLCJ1bmlxdWUiXSwibWFwcGluZ3MiOiI7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLGFBQWEsRUFBRUMsTUFBTSxFQUFFQyxLQUFLLEVBQUVDLFVBQVUsRUFBRUMsTUFBTSxFQUFFQyxTQUFTLFFBQVEsVUFBVTtBQUN0RixTQUFTQyxFQUFFLFFBQVEsZUFBZTtBQUNsQyxTQUFTQyxNQUFNLFFBQVEsWUFBWTtBQUNuQyxTQUFTQyxNQUFNLFFBQVEsWUFBWTtBQUluQyxPQUFPLE1BQU1DO0lBRUxILEdBQVc7SUFJWEksT0FBcUI7SUFNckJDLEtBQW9CO0lBR3BCQyxPQUFxQjtJQU1yQkMsS0FBb0I7QUFDNUI7Ozs7Ozs7Ozs7O2tCQWRrQkw7UUFDaEJNLFVBQVU7Ozs7Ozs7Ozs7a0JBUU1QO1FBQ2hCTyxVQUFVOzs7Ozs7OztRQW5CSjtRQUFVOztRQUFhQyxRQUFRIn0=