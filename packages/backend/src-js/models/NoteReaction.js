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
import { MiNote } from "./Note.js";
export class MiNoteReaction {
    id;
    userId;
    user;
    noteId;
    note;
    // TODO: 対象noteのuserIdを非正規化したい(「受け取ったリアクション一覧」のようなものを(JOIN無しで)実装したいため)
    reaction;
}
_ts_decorate([
    PrimaryColumn(id()),
    _ts_metadata("design:type", String)
], MiNoteReaction.prototype, "id", void 0);
_ts_decorate([
    Index(),
    Column(id()),
    _ts_metadata("design:type", Object)
], MiNoteReaction.prototype, "userId", void 0);
_ts_decorate([
    ManyToOne(()=>MiUser, {
        onDelete: 'CASCADE'
    }),
    JoinColumn(),
    _ts_metadata("design:type", Object)
], MiNoteReaction.prototype, "user", void 0);
_ts_decorate([
    Index(),
    Column(id()),
    _ts_metadata("design:type", Object)
], MiNoteReaction.prototype, "noteId", void 0);
_ts_decorate([
    ManyToOne(()=>MiNote, {
        onDelete: 'CASCADE'
    }),
    JoinColumn(),
    _ts_metadata("design:type", Object)
], MiNoteReaction.prototype, "note", void 0);
_ts_decorate([
    Column('varchar', {
        length: 260
    }),
    _ts_metadata("design:type", String)
], MiNoteReaction.prototype, "reaction", void 0);
MiNoteReaction = _ts_decorate([
    Entity('note_reaction'),
    Index([
        'userId',
        'noteId'
    ], {
        unique: true
    })
], MiNoteReaction);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9tb2RlbHMvTm90ZVJlYWN0aW9uLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBQcmltYXJ5Q29sdW1uLCBFbnRpdHksIEluZGV4LCBKb2luQ29sdW1uLCBDb2x1bW4sIE1hbnlUb09uZSB9IGZyb20gJ3R5cGVvcm0nO1xuaW1wb3J0IHsgaWQgfSBmcm9tICcuL3V0aWwvaWQuanMnO1xuaW1wb3J0IHsgTWlVc2VyIH0gZnJvbSAnLi9Vc2VyLmpzJztcbmltcG9ydCB7IE1pTm90ZSB9IGZyb20gJy4vTm90ZS5qcyc7XG5cbkBFbnRpdHkoJ25vdGVfcmVhY3Rpb24nKVxuQEluZGV4KFsndXNlcklkJywgJ25vdGVJZCddLCB7IHVuaXF1ZTogdHJ1ZSB9KVxuZXhwb3J0IGNsYXNzIE1pTm90ZVJlYWN0aW9uIHtcblx0QFByaW1hcnlDb2x1bW4oaWQoKSlcblx0cHVibGljIGlkOiBzdHJpbmc7XG5cblx0QEluZGV4KClcblx0QENvbHVtbihpZCgpKVxuXHRwdWJsaWMgdXNlcklkOiBNaVVzZXJbJ2lkJ107XG5cblx0QE1hbnlUb09uZSgoKSA9PiBNaVVzZXIsIHtcblx0XHRvbkRlbGV0ZTogJ0NBU0NBREUnLFxuXHR9KVxuXHRASm9pbkNvbHVtbigpXG5cdHB1YmxpYyB1c2VyPzogTWlVc2VyIHwgbnVsbDtcblxuXHRASW5kZXgoKVxuXHRAQ29sdW1uKGlkKCkpXG5cdHB1YmxpYyBub3RlSWQ6IE1pTm90ZVsnaWQnXTtcblxuXHRATWFueVRvT25lKCgpID0+IE1pTm90ZSwge1xuXHRcdG9uRGVsZXRlOiAnQ0FTQ0FERScsXG5cdH0pXG5cdEBKb2luQ29sdW1uKClcblx0cHVibGljIG5vdGU/OiBNaU5vdGUgfCBudWxsO1xuXG5cdC8vIFRPRE86IOWvvuixoW5vdGXjga51c2VySWTjgpLpnZ7mraPopo/ljJbjgZfjgZ/jgYQo44CM5Y+X44GR5Y+W44Gj44Gf44Oq44Ki44Kv44K344On44Oz5LiA6Kan44CN44Gu44KI44GG44Gq44KC44Gu44KSKEpPSU7nhKHjgZfjgacp5a6f6KOF44GX44Gf44GE44Gf44KBKVxuXG5cdEBDb2x1bW4oJ3ZhcmNoYXInLCB7XG5cdFx0bGVuZ3RoOiAyNjAsXG5cdH0pXG5cdHB1YmxpYyByZWFjdGlvbjogc3RyaW5nO1xufVxuIl0sIm5hbWVzIjpbIlByaW1hcnlDb2x1bW4iLCJFbnRpdHkiLCJJbmRleCIsIkpvaW5Db2x1bW4iLCJDb2x1bW4iLCJNYW55VG9PbmUiLCJpZCIsIk1pVXNlciIsIk1pTm90ZSIsIk1pTm90ZVJlYWN0aW9uIiwidXNlcklkIiwidXNlciIsIm5vdGVJZCIsIm5vdGUiLCJyZWFjdGlvbiIsIm9uRGVsZXRlIiwibGVuZ3RoIiwidW5pcXVlIl0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxhQUFhLEVBQUVDLE1BQU0sRUFBRUMsS0FBSyxFQUFFQyxVQUFVLEVBQUVDLE1BQU0sRUFBRUMsU0FBUyxRQUFRLFVBQVU7QUFDdEYsU0FBU0MsRUFBRSxRQUFRLGVBQWU7QUFDbEMsU0FBU0MsTUFBTSxRQUFRLFlBQVk7QUFDbkMsU0FBU0MsTUFBTSxRQUFRLFlBQVk7QUFJbkMsT0FBTyxNQUFNQztJQUVMSCxHQUFXO0lBSVhJLE9BQXFCO0lBTXJCQyxLQUFxQjtJQUlyQkMsT0FBcUI7SUFNckJDLEtBQXFCO0lBRTVCLHNFQUFzRTtJQUsvREMsU0FBaUI7QUFDekI7Ozs7Ozs7Ozs7O2tCQXRCa0JQO1FBQ2hCUSxVQUFVOzs7Ozs7Ozs7OztrQkFTTVA7UUFDaEJPLFVBQVU7Ozs7Ozs7UUFRVkMsUUFBUTs7Ozs7OztRQTVCRjtRQUFVOztRQUFhQyxRQUFRIn0=