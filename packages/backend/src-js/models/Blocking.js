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
export class MiBlocking {
    id;
    blockeeId;
    blockee;
    blockerId;
    blocker;
}
_ts_decorate([
    PrimaryColumn(id()),
    _ts_metadata("design:type", String)
], MiBlocking.prototype, "id", void 0);
_ts_decorate([
    Index(),
    Column({
        ...id(),
        comment: 'The blockee user ID.'
    }),
    _ts_metadata("design:type", Object)
], MiBlocking.prototype, "blockeeId", void 0);
_ts_decorate([
    ManyToOne(()=>MiUser, {
        onDelete: 'CASCADE'
    }),
    JoinColumn(),
    _ts_metadata("design:type", Object)
], MiBlocking.prototype, "blockee", void 0);
_ts_decorate([
    Index(),
    Column({
        ...id(),
        comment: 'The blocker user ID.'
    }),
    _ts_metadata("design:type", Object)
], MiBlocking.prototype, "blockerId", void 0);
_ts_decorate([
    ManyToOne(()=>MiUser, {
        onDelete: 'CASCADE'
    }),
    JoinColumn(),
    _ts_metadata("design:type", Object)
], MiBlocking.prototype, "blocker", void 0);
MiBlocking = _ts_decorate([
    Entity('blocking'),
    Index([
        'blockerId',
        'blockeeId'
    ], {
        unique: true
    })
], MiBlocking);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9tb2RlbHMvQmxvY2tpbmcudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IFByaW1hcnlDb2x1bW4sIEVudGl0eSwgSW5kZXgsIEpvaW5Db2x1bW4sIENvbHVtbiwgTWFueVRvT25lIH0gZnJvbSAndHlwZW9ybSc7XG5pbXBvcnQgeyBpZCB9IGZyb20gJy4vdXRpbC9pZC5qcyc7XG5pbXBvcnQgeyBNaVVzZXIgfSBmcm9tICcuL1VzZXIuanMnO1xuXG5ARW50aXR5KCdibG9ja2luZycpXG5ASW5kZXgoWydibG9ja2VySWQnLCAnYmxvY2tlZUlkJ10sIHsgdW5pcXVlOiB0cnVlIH0pXG5leHBvcnQgY2xhc3MgTWlCbG9ja2luZyB7XG5cdEBQcmltYXJ5Q29sdW1uKGlkKCkpXG5cdHB1YmxpYyBpZDogc3RyaW5nO1xuXG5cdEBJbmRleCgpXG5cdEBDb2x1bW4oe1xuXHRcdC4uLmlkKCksXG5cdFx0Y29tbWVudDogJ1RoZSBibG9ja2VlIHVzZXIgSUQuJyxcblx0fSlcblx0cHVibGljIGJsb2NrZWVJZDogTWlVc2VyWydpZCddO1xuXG5cdEBNYW55VG9PbmUoKCkgPT4gTWlVc2VyLCB7XG5cdFx0b25EZWxldGU6ICdDQVNDQURFJyxcblx0fSlcblx0QEpvaW5Db2x1bW4oKVxuXHRwdWJsaWMgYmxvY2tlZTogTWlVc2VyIHwgbnVsbDtcblxuXHRASW5kZXgoKVxuXHRAQ29sdW1uKHtcblx0XHQuLi5pZCgpLFxuXHRcdGNvbW1lbnQ6ICdUaGUgYmxvY2tlciB1c2VyIElELicsXG5cdH0pXG5cdHB1YmxpYyBibG9ja2VySWQ6IE1pVXNlclsnaWQnXTtcblxuXHRATWFueVRvT25lKCgpID0+IE1pVXNlciwge1xuXHRcdG9uRGVsZXRlOiAnQ0FTQ0FERScsXG5cdH0pXG5cdEBKb2luQ29sdW1uKClcblx0cHVibGljIGJsb2NrZXI6IE1pVXNlciB8IG51bGw7XG59XG4iXSwibmFtZXMiOlsiUHJpbWFyeUNvbHVtbiIsIkVudGl0eSIsIkluZGV4IiwiSm9pbkNvbHVtbiIsIkNvbHVtbiIsIk1hbnlUb09uZSIsImlkIiwiTWlVc2VyIiwiTWlCbG9ja2luZyIsImJsb2NrZWVJZCIsImJsb2NrZWUiLCJibG9ja2VySWQiLCJibG9ja2VyIiwiY29tbWVudCIsIm9uRGVsZXRlIiwidW5pcXVlIl0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxhQUFhLEVBQUVDLE1BQU0sRUFBRUMsS0FBSyxFQUFFQyxVQUFVLEVBQUVDLE1BQU0sRUFBRUMsU0FBUyxRQUFRLFVBQVU7QUFDdEYsU0FBU0MsRUFBRSxRQUFRLGVBQWU7QUFDbEMsU0FBU0MsTUFBTSxRQUFRLFlBQVk7QUFJbkMsT0FBTyxNQUFNQztJQUVMRixHQUFXO0lBT1hHLFVBQXdCO0lBTXhCQyxRQUF1QjtJQU92QkMsVUFBd0I7SUFNeEJDLFFBQXVCO0FBQy9COzs7Ozs7OztRQXZCRSxHQUFHTixJQUFJO1FBQ1BPLFNBQVM7Ozs7O2tCQUlPTjtRQUNoQk8sVUFBVTs7Ozs7Ozs7UUFPVixHQUFHUixJQUFJO1FBQ1BPLFNBQVM7Ozs7O2tCQUlPTjtRQUNoQk8sVUFBVTs7Ozs7Ozs7UUExQko7UUFBYTs7UUFBZ0JDLFFBQVEifQ==