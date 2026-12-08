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
 */ import { Column, Entity, Index, JoinColumn, ManyToOne, PrimaryColumn } from "typeorm";
import { id } from "./util/id.js";
import { MiUser } from "./User.js";
export class MiUserMemo {
    id;
    userId;
    user;
    targetUserId;
    targetUser;
    memo;
}
_ts_decorate([
    PrimaryColumn(id()),
    _ts_metadata("design:type", String)
], MiUserMemo.prototype, "id", void 0);
_ts_decorate([
    Index(),
    Column({
        ...id(),
        comment: 'The ID of author.'
    }),
    _ts_metadata("design:type", Object)
], MiUserMemo.prototype, "userId", void 0);
_ts_decorate([
    ManyToOne(()=>MiUser, {
        onDelete: 'CASCADE'
    }),
    JoinColumn(),
    _ts_metadata("design:type", Object)
], MiUserMemo.prototype, "user", void 0);
_ts_decorate([
    Index(),
    Column({
        ...id(),
        comment: 'The ID of target user.'
    }),
    _ts_metadata("design:type", Object)
], MiUserMemo.prototype, "targetUserId", void 0);
_ts_decorate([
    ManyToOne(()=>MiUser, {
        onDelete: 'CASCADE'
    }),
    JoinColumn(),
    _ts_metadata("design:type", Object)
], MiUserMemo.prototype, "targetUser", void 0);
_ts_decorate([
    Column('varchar', {
        length: 2048,
        comment: 'Memo.'
    }),
    _ts_metadata("design:type", String)
], MiUserMemo.prototype, "memo", void 0);
MiUserMemo = _ts_decorate([
    Entity('user_memo'),
    Index([
        'userId',
        'targetUserId'
    ], {
        unique: true
    })
], MiUserMemo);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9tb2RlbHMvVXNlck1lbW8udHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IENvbHVtbiwgRW50aXR5LCBJbmRleCwgSm9pbkNvbHVtbiwgTWFueVRvT25lLCBQcmltYXJ5Q29sdW1uIH0gZnJvbSAndHlwZW9ybSc7XG5pbXBvcnQgeyBpZCB9IGZyb20gJy4vdXRpbC9pZC5qcyc7XG5pbXBvcnQgeyBNaVVzZXIgfSBmcm9tICcuL1VzZXIuanMnO1xuXG5ARW50aXR5KCd1c2VyX21lbW8nKVxuQEluZGV4KFsndXNlcklkJywgJ3RhcmdldFVzZXJJZCddLCB7IHVuaXF1ZTogdHJ1ZSB9KVxuZXhwb3J0IGNsYXNzIE1pVXNlck1lbW8ge1xuXHRAUHJpbWFyeUNvbHVtbihpZCgpKVxuXHRwdWJsaWMgaWQ6IHN0cmluZztcblxuXHRASW5kZXgoKVxuXHRAQ29sdW1uKHtcblx0XHQuLi5pZCgpLFxuXHRcdGNvbW1lbnQ6ICdUaGUgSUQgb2YgYXV0aG9yLicsXG5cdH0pXG5cdHB1YmxpYyB1c2VySWQ6IE1pVXNlclsnaWQnXTtcblxuXHRATWFueVRvT25lKCgpID0+IE1pVXNlciwge1xuXHRcdG9uRGVsZXRlOiAnQ0FTQ0FERScsXG5cdH0pXG5cdEBKb2luQ29sdW1uKClcblx0cHVibGljIHVzZXI6IE1pVXNlciB8IG51bGw7XG5cblx0QEluZGV4KClcblx0QENvbHVtbih7XG5cdFx0Li4uaWQoKSxcblx0XHRjb21tZW50OiAnVGhlIElEIG9mIHRhcmdldCB1c2VyLicsXG5cdH0pXG5cdHB1YmxpYyB0YXJnZXRVc2VySWQ6IE1pVXNlclsnaWQnXTtcblxuXHRATWFueVRvT25lKCgpID0+IE1pVXNlciwge1xuXHRcdG9uRGVsZXRlOiAnQ0FTQ0FERScsXG5cdH0pXG5cdEBKb2luQ29sdW1uKClcblx0cHVibGljIHRhcmdldFVzZXI6IE1pVXNlciB8IG51bGw7XG5cblx0QENvbHVtbigndmFyY2hhcicsIHtcblx0XHRsZW5ndGg6IDIwNDgsXG5cdFx0Y29tbWVudDogJ01lbW8uJyxcblx0fSlcblx0cHVibGljIG1lbW86IHN0cmluZztcbn1cbiJdLCJuYW1lcyI6WyJDb2x1bW4iLCJFbnRpdHkiLCJJbmRleCIsIkpvaW5Db2x1bW4iLCJNYW55VG9PbmUiLCJQcmltYXJ5Q29sdW1uIiwiaWQiLCJNaVVzZXIiLCJNaVVzZXJNZW1vIiwidXNlcklkIiwidXNlciIsInRhcmdldFVzZXJJZCIsInRhcmdldFVzZXIiLCJtZW1vIiwiY29tbWVudCIsIm9uRGVsZXRlIiwibGVuZ3RoIiwidW5pcXVlIl0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxNQUFNLEVBQUVDLE1BQU0sRUFBRUMsS0FBSyxFQUFFQyxVQUFVLEVBQUVDLFNBQVMsRUFBRUMsYUFBYSxRQUFRLFVBQVU7QUFDdEYsU0FBU0MsRUFBRSxRQUFRLGVBQWU7QUFDbEMsU0FBU0MsTUFBTSxRQUFRLFlBQVk7QUFJbkMsT0FBTyxNQUFNQztJQUVMRixHQUFXO0lBT1hHLE9BQXFCO0lBTXJCQyxLQUFvQjtJQU9wQkMsYUFBMkI7SUFNM0JDLFdBQTBCO0lBTTFCQyxLQUFhO0FBQ3JCOzs7Ozs7OztRQTdCRSxHQUFHUCxJQUFJO1FBQ1BRLFNBQVM7Ozs7O2tCQUlPUDtRQUNoQlEsVUFBVTs7Ozs7Ozs7UUFPVixHQUFHVCxJQUFJO1FBQ1BRLFNBQVM7Ozs7O2tCQUlPUDtRQUNoQlEsVUFBVTs7Ozs7OztRQU1WQyxRQUFRO1FBQ1JGLFNBQVM7Ozs7Ozs7UUFqQ0g7UUFBVTs7UUFBbUJHLFFBQVEifQ==