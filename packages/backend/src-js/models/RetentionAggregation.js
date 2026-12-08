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
 */ import { Entity, PrimaryColumn, Index, Column } from "typeorm";
import { id } from "./util/id.js";
export class MiRetentionAggregation {
    id;
    createdAt;
    updatedAt;
    dateKey;
    userIds;
    usersCount;
    data;
}
_ts_decorate([
    PrimaryColumn(id()),
    _ts_metadata("design:type", String)
], MiRetentionAggregation.prototype, "id", void 0);
_ts_decorate([
    Index(),
    Column('timestamp with time zone', {
        comment: 'The created date of the Note.'
    }),
    _ts_metadata("design:type", typeof Date === "undefined" ? Object : Date)
], MiRetentionAggregation.prototype, "createdAt", void 0);
_ts_decorate([
    Column('timestamp with time zone', {
        comment: 'The updated date of the GalleryPost.'
    }),
    _ts_metadata("design:type", typeof Date === "undefined" ? Object : Date)
], MiRetentionAggregation.prototype, "updatedAt", void 0);
_ts_decorate([
    Index({
        unique: true
    }),
    Column('varchar', {
        length: 512,
        nullable: false
    }),
    _ts_metadata("design:type", String)
], MiRetentionAggregation.prototype, "dateKey", void 0);
_ts_decorate([
    Column({
        ...id(),
        array: true
    }),
    _ts_metadata("design:type", Array)
], MiRetentionAggregation.prototype, "userIds", void 0);
_ts_decorate([
    Column('integer', {}),
    _ts_metadata("design:type", Number)
], MiRetentionAggregation.prototype, "usersCount", void 0);
_ts_decorate([
    Column('jsonb', {
        default: {}
    }),
    _ts_metadata("design:type", typeof Record === "undefined" ? Object : Record)
], MiRetentionAggregation.prototype, "data", void 0);
MiRetentionAggregation = _ts_decorate([
    Entity('retention_aggregation')
], MiRetentionAggregation);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9tb2RlbHMvUmV0ZW50aW9uQWdncmVnYXRpb24udHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEVudGl0eSwgUHJpbWFyeUNvbHVtbiwgSW5kZXgsIENvbHVtbiB9IGZyb20gJ3R5cGVvcm0nO1xuaW1wb3J0IHsgaWQgfSBmcm9tICcuL3V0aWwvaWQuanMnO1xuaW1wb3J0IHR5cGUgeyBNaVVzZXIgfSBmcm9tICcuL1VzZXIuanMnO1xuXG5ARW50aXR5KCdyZXRlbnRpb25fYWdncmVnYXRpb24nKVxuZXhwb3J0IGNsYXNzIE1pUmV0ZW50aW9uQWdncmVnYXRpb24ge1xuXHRAUHJpbWFyeUNvbHVtbihpZCgpKVxuXHRwdWJsaWMgaWQ6IHN0cmluZztcblxuXHRASW5kZXgoKVxuXHRAQ29sdW1uKCd0aW1lc3RhbXAgd2l0aCB0aW1lIHpvbmUnLCB7XG5cdFx0Y29tbWVudDogJ1RoZSBjcmVhdGVkIGRhdGUgb2YgdGhlIE5vdGUuJyxcblx0fSlcblx0cHVibGljIGNyZWF0ZWRBdDogRGF0ZTtcblxuXHRAQ29sdW1uKCd0aW1lc3RhbXAgd2l0aCB0aW1lIHpvbmUnLCB7XG5cdFx0Y29tbWVudDogJ1RoZSB1cGRhdGVkIGRhdGUgb2YgdGhlIEdhbGxlcnlQb3N0LicsXG5cdH0pXG5cdHB1YmxpYyB1cGRhdGVkQXQ6IERhdGU7XG5cblx0QEluZGV4KHsgdW5pcXVlOiB0cnVlIH0pXG5cdEBDb2x1bW4oJ3ZhcmNoYXInLCB7XG5cdFx0bGVuZ3RoOiA1MTIsIG51bGxhYmxlOiBmYWxzZSxcblx0fSlcblx0cHVibGljIGRhdGVLZXk6IHN0cmluZztcblxuXHRAQ29sdW1uKHtcblx0XHQuLi5pZCgpLFxuXHRcdGFycmF5OiB0cnVlLFxuXHR9KVxuXHRwdWJsaWMgdXNlcklkczogTWlVc2VyWydpZCddW107XG5cblx0QENvbHVtbignaW50ZWdlcicsIHtcblx0fSlcblx0cHVibGljIHVzZXJzQ291bnQ6IG51bWJlcjtcblxuXHRAQ29sdW1uKCdqc29uYicsIHtcblx0XHRkZWZhdWx0OiB7fSxcblx0fSlcblx0cHVibGljIGRhdGE6IFJlY29yZDxzdHJpbmcsIG51bWJlcj47XG59XG4iXSwibmFtZXMiOlsiRW50aXR5IiwiUHJpbWFyeUNvbHVtbiIsIkluZGV4IiwiQ29sdW1uIiwiaWQiLCJNaVJldGVudGlvbkFnZ3JlZ2F0aW9uIiwiY3JlYXRlZEF0IiwidXBkYXRlZEF0IiwiZGF0ZUtleSIsInVzZXJJZHMiLCJ1c2Vyc0NvdW50IiwiZGF0YSIsImNvbW1lbnQiLCJ1bmlxdWUiLCJsZW5ndGgiLCJudWxsYWJsZSIsImFycmF5IiwiZGVmYXVsdCJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBU0EsTUFBTSxFQUFFQyxhQUFhLEVBQUVDLEtBQUssRUFBRUMsTUFBTSxRQUFRLFVBQVU7QUFDL0QsU0FBU0MsRUFBRSxRQUFRLGVBQWU7QUFJbEMsT0FBTyxNQUFNQztJQUVMRCxHQUFXO0lBTVhFLFVBQWdCO0lBS2hCQyxVQUFnQjtJQU1oQkMsUUFBZ0I7SUFNaEJDLFFBQXdCO0lBSXhCQyxXQUFtQjtJQUtuQkMsS0FBNkI7QUFDckM7Ozs7Ozs7O1FBN0JFQyxTQUFTOzs7Ozs7UUFLVEEsU0FBUzs7Ozs7O1FBSURDLFFBQVE7OztRQUVoQkMsUUFBUTtRQUFLQyxVQUFVOzs7Ozs7UUFLdkIsR0FBR1gsSUFBSTtRQUNQWSxPQUFPOzs7Ozs7Ozs7O1FBU1BDLFNBQVMsQ0FBQyJ9