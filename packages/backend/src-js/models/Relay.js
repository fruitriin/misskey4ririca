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
export class MiRelay {
    id;
    inbox;
    status;
}
_ts_decorate([
    PrimaryColumn(id()),
    _ts_metadata("design:type", String)
], MiRelay.prototype, "id", void 0);
_ts_decorate([
    Index({
        unique: true
    }),
    Column('varchar', {
        length: 512,
        nullable: false
    }),
    _ts_metadata("design:type", String)
], MiRelay.prototype, "inbox", void 0);
_ts_decorate([
    Column('enum', {
        enum: [
            'requesting',
            'accepted',
            'rejected'
        ]
    }),
    _ts_metadata("design:type", String)
], MiRelay.prototype, "status", void 0);
MiRelay = _ts_decorate([
    Entity('relay')
], MiRelay);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9tb2RlbHMvUmVsYXkudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IFByaW1hcnlDb2x1bW4sIEVudGl0eSwgSW5kZXgsIENvbHVtbiB9IGZyb20gJ3R5cGVvcm0nO1xuaW1wb3J0IHsgaWQgfSBmcm9tICcuL3V0aWwvaWQuanMnO1xuXG5ARW50aXR5KCdyZWxheScpXG5leHBvcnQgY2xhc3MgTWlSZWxheSB7XG5cdEBQcmltYXJ5Q29sdW1uKGlkKCkpXG5cdHB1YmxpYyBpZDogc3RyaW5nO1xuXG5cdEBJbmRleCh7IHVuaXF1ZTogdHJ1ZSB9KVxuXHRAQ29sdW1uKCd2YXJjaGFyJywge1xuXHRcdGxlbmd0aDogNTEyLCBudWxsYWJsZTogZmFsc2UsXG5cdH0pXG5cdHB1YmxpYyBpbmJveDogc3RyaW5nO1xuXG5cdEBDb2x1bW4oJ2VudW0nLCB7XG5cdFx0ZW51bTogWydyZXF1ZXN0aW5nJywgJ2FjY2VwdGVkJywgJ3JlamVjdGVkJ10sXG5cdH0pXG5cdHB1YmxpYyBzdGF0dXM6ICdyZXF1ZXN0aW5nJyB8ICdhY2NlcHRlZCcgfCAncmVqZWN0ZWQnO1xufVxuIl0sIm5hbWVzIjpbIlByaW1hcnlDb2x1bW4iLCJFbnRpdHkiLCJJbmRleCIsIkNvbHVtbiIsImlkIiwiTWlSZWxheSIsImluYm94Iiwic3RhdHVzIiwidW5pcXVlIiwibGVuZ3RoIiwibnVsbGFibGUiLCJlbnVtIl0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxhQUFhLEVBQUVDLE1BQU0sRUFBRUMsS0FBSyxFQUFFQyxNQUFNLFFBQVEsVUFBVTtBQUMvRCxTQUFTQyxFQUFFLFFBQVEsZUFBZTtBQUdsQyxPQUFPLE1BQU1DO0lBRUxELEdBQVc7SUFNWEUsTUFBYztJQUtkQyxPQUErQztBQUN2RDs7Ozs7OztRQVZVQyxRQUFROzs7UUFFaEJDLFFBQVE7UUFBS0MsVUFBVTs7Ozs7O1FBS3ZCQyxNQUFNO1lBQUM7WUFBYztZQUFZO1NBQVcifQ==