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
 */ import { PrimaryColumn, Entity, Index, JoinColumn, Column, OneToOne } from "typeorm";
import { id } from "./util/id.js";
import { MiNote } from "./Note.js";
export class MiPromoNote {
    noteId;
    note;
    expiresAt;
    //#region Denormalized fields
    userId;
}
_ts_decorate([
    PrimaryColumn(id()),
    _ts_metadata("design:type", Object)
], MiPromoNote.prototype, "noteId", void 0);
_ts_decorate([
    OneToOne(()=>MiNote, {
        onDelete: 'CASCADE'
    }),
    JoinColumn(),
    _ts_metadata("design:type", Object)
], MiPromoNote.prototype, "note", void 0);
_ts_decorate([
    Column('timestamp with time zone'),
    _ts_metadata("design:type", typeof Date === "undefined" ? Object : Date)
], MiPromoNote.prototype, "expiresAt", void 0);
_ts_decorate([
    Index(),
    Column({
        ...id(),
        comment: '[Denormalized]'
    }),
    _ts_metadata("design:type", Object)
], MiPromoNote.prototype, "userId", void 0);
MiPromoNote = _ts_decorate([
    Entity('promo_note')
], MiPromoNote);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9tb2RlbHMvUHJvbW9Ob3RlLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBQcmltYXJ5Q29sdW1uLCBFbnRpdHksIEluZGV4LCBKb2luQ29sdW1uLCBDb2x1bW4sIE9uZVRvT25lIH0gZnJvbSAndHlwZW9ybSc7XG5pbXBvcnQgeyBpZCB9IGZyb20gJy4vdXRpbC9pZC5qcyc7XG5pbXBvcnQgeyBNaU5vdGUgfSBmcm9tICcuL05vdGUuanMnO1xuaW1wb3J0IHR5cGUgeyBNaVVzZXIgfSBmcm9tICcuL1VzZXIuanMnO1xuXG5ARW50aXR5KCdwcm9tb19ub3RlJylcbmV4cG9ydCBjbGFzcyBNaVByb21vTm90ZSB7XG5cdEBQcmltYXJ5Q29sdW1uKGlkKCkpXG5cdHB1YmxpYyBub3RlSWQ6IE1pTm90ZVsnaWQnXTtcblxuXHRAT25lVG9PbmUoKCkgPT4gTWlOb3RlLCB7XG5cdFx0b25EZWxldGU6ICdDQVNDQURFJyxcblx0fSlcblx0QEpvaW5Db2x1bW4oKVxuXHRwdWJsaWMgbm90ZTogTWlOb3RlIHwgbnVsbDtcblxuXHRAQ29sdW1uKCd0aW1lc3RhbXAgd2l0aCB0aW1lIHpvbmUnKVxuXHRwdWJsaWMgZXhwaXJlc0F0OiBEYXRlO1xuXG5cdC8vI3JlZ2lvbiBEZW5vcm1hbGl6ZWQgZmllbGRzXG5cdEBJbmRleCgpXG5cdEBDb2x1bW4oe1xuXHRcdC4uLmlkKCksXG5cdFx0Y29tbWVudDogJ1tEZW5vcm1hbGl6ZWRdJyxcblx0fSlcblx0cHVibGljIHVzZXJJZDogTWlVc2VyWydpZCddO1xuXHQvLyNlbmRyZWdpb25cbn1cbiJdLCJuYW1lcyI6WyJQcmltYXJ5Q29sdW1uIiwiRW50aXR5IiwiSW5kZXgiLCJKb2luQ29sdW1uIiwiQ29sdW1uIiwiT25lVG9PbmUiLCJpZCIsIk1pTm90ZSIsIk1pUHJvbW9Ob3RlIiwibm90ZUlkIiwibm90ZSIsImV4cGlyZXNBdCIsInVzZXJJZCIsIm9uRGVsZXRlIiwiY29tbWVudCJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBU0EsYUFBYSxFQUFFQyxNQUFNLEVBQUVDLEtBQUssRUFBRUMsVUFBVSxFQUFFQyxNQUFNLEVBQUVDLFFBQVEsUUFBUSxVQUFVO0FBQ3JGLFNBQVNDLEVBQUUsUUFBUSxlQUFlO0FBQ2xDLFNBQVNDLE1BQU0sUUFBUSxZQUFZO0FBSW5DLE9BQU8sTUFBTUM7SUFFTEMsT0FBcUI7SUFNckJDLEtBQW9CO0lBR3BCQyxVQUFnQjtJQUV2Qiw2QkFBNkI7SUFNdEJDLE9BQXFCO0FBRTdCOzs7Ozs7aUJBakJpQkw7UUFDZk0sVUFBVTs7Ozs7Ozs7Ozs7O1FBV1YsR0FBR1AsSUFBSTtRQUNQUSxTQUFTIn0=