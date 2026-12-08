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
 */ import { Entity, Index, JoinColumn, Column, ManyToOne, PrimaryColumn } from "typeorm";
import { id } from "./util/id.js";
import { MiNote } from "./Note.js";
import { MiClip } from "./Clip.js";
export class MiClipNote {
    id;
    noteId;
    note;
    clipId;
    clip;
}
_ts_decorate([
    PrimaryColumn(id()),
    _ts_metadata("design:type", String)
], MiClipNote.prototype, "id", void 0);
_ts_decorate([
    Index(),
    Column({
        ...id(),
        comment: 'The note ID.'
    }),
    _ts_metadata("design:type", Object)
], MiClipNote.prototype, "noteId", void 0);
_ts_decorate([
    ManyToOne(()=>MiNote, {
        onDelete: 'CASCADE'
    }),
    JoinColumn(),
    _ts_metadata("design:type", Object)
], MiClipNote.prototype, "note", void 0);
_ts_decorate([
    Index(),
    Column({
        ...id(),
        comment: 'The clip ID.'
    }),
    _ts_metadata("design:type", Object)
], MiClipNote.prototype, "clipId", void 0);
_ts_decorate([
    ManyToOne(()=>MiClip, {
        onDelete: 'CASCADE'
    }),
    JoinColumn(),
    _ts_metadata("design:type", Object)
], MiClipNote.prototype, "clip", void 0);
MiClipNote = _ts_decorate([
    Entity('clip_note'),
    Index([
        'noteId',
        'clipId'
    ], {
        unique: true
    })
], MiClipNote);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9tb2RlbHMvQ2xpcE5vdGUudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEVudGl0eSwgSW5kZXgsIEpvaW5Db2x1bW4sIENvbHVtbiwgTWFueVRvT25lLCBQcmltYXJ5Q29sdW1uIH0gZnJvbSAndHlwZW9ybSc7XG5pbXBvcnQgeyBpZCB9IGZyb20gJy4vdXRpbC9pZC5qcyc7XG5pbXBvcnQgeyBNaU5vdGUgfSBmcm9tICcuL05vdGUuanMnO1xuaW1wb3J0IHsgTWlDbGlwIH0gZnJvbSAnLi9DbGlwLmpzJztcblxuQEVudGl0eSgnY2xpcF9ub3RlJylcbkBJbmRleChbJ25vdGVJZCcsICdjbGlwSWQnXSwgeyB1bmlxdWU6IHRydWUgfSlcbmV4cG9ydCBjbGFzcyBNaUNsaXBOb3RlIHtcblx0QFByaW1hcnlDb2x1bW4oaWQoKSlcblx0cHVibGljIGlkOiBzdHJpbmc7XG5cblx0QEluZGV4KClcblx0QENvbHVtbih7XG5cdFx0Li4uaWQoKSxcblx0XHRjb21tZW50OiAnVGhlIG5vdGUgSUQuJyxcblx0fSlcblx0cHVibGljIG5vdGVJZDogTWlOb3RlWydpZCddO1xuXG5cdEBNYW55VG9PbmUoKCkgPT4gTWlOb3RlLCB7XG5cdFx0b25EZWxldGU6ICdDQVNDQURFJyxcblx0fSlcblx0QEpvaW5Db2x1bW4oKVxuXHRwdWJsaWMgbm90ZTogTWlOb3RlIHwgbnVsbDtcblxuXHRASW5kZXgoKVxuXHRAQ29sdW1uKHtcblx0XHQuLi5pZCgpLFxuXHRcdGNvbW1lbnQ6ICdUaGUgY2xpcCBJRC4nLFxuXHR9KVxuXHRwdWJsaWMgY2xpcElkOiBNaUNsaXBbJ2lkJ107XG5cblx0QE1hbnlUb09uZSgoKSA9PiBNaUNsaXAsIHtcblx0XHRvbkRlbGV0ZTogJ0NBU0NBREUnLFxuXHR9KVxuXHRASm9pbkNvbHVtbigpXG5cdHB1YmxpYyBjbGlwOiBNaUNsaXAgfCBudWxsO1xufVxuIl0sIm5hbWVzIjpbIkVudGl0eSIsIkluZGV4IiwiSm9pbkNvbHVtbiIsIkNvbHVtbiIsIk1hbnlUb09uZSIsIlByaW1hcnlDb2x1bW4iLCJpZCIsIk1pTm90ZSIsIk1pQ2xpcCIsIk1pQ2xpcE5vdGUiLCJub3RlSWQiLCJub3RlIiwiY2xpcElkIiwiY2xpcCIsImNvbW1lbnQiLCJvbkRlbGV0ZSIsInVuaXF1ZSJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBU0EsTUFBTSxFQUFFQyxLQUFLLEVBQUVDLFVBQVUsRUFBRUMsTUFBTSxFQUFFQyxTQUFTLEVBQUVDLGFBQWEsUUFBUSxVQUFVO0FBQ3RGLFNBQVNDLEVBQUUsUUFBUSxlQUFlO0FBQ2xDLFNBQVNDLE1BQU0sUUFBUSxZQUFZO0FBQ25DLFNBQVNDLE1BQU0sUUFBUSxZQUFZO0FBSW5DLE9BQU8sTUFBTUM7SUFFTEgsR0FBVztJQU9YSSxPQUFxQjtJQU1yQkMsS0FBb0I7SUFPcEJDLE9BQXFCO0lBTXJCQyxLQUFvQjtBQUM1Qjs7Ozs7Ozs7UUF2QkUsR0FBR1AsSUFBSTtRQUNQUSxTQUFTOzs7OztrQkFJT1A7UUFDaEJRLFVBQVU7Ozs7Ozs7O1FBT1YsR0FBR1QsSUFBSTtRQUNQUSxTQUFTOzs7OztrQkFJT047UUFDaEJPLFVBQVU7Ozs7Ozs7O1FBMUJKO1FBQVU7O1FBQWFDLFFBQVEifQ==