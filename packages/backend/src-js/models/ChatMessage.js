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
import { MiDriveFile } from "./DriveFile.js";
import { MiChatRoom } from "./ChatRoom.js";
export class MiChatMessage {
    id;
    fromUserId;
    fromUser;
    toUserId;
    toUser;
    toRoomId;
    toRoom;
    text;
    uri;
    reads;
    fileId;
    file;
    reactions;
}
_ts_decorate([
    PrimaryColumn(id()),
    _ts_metadata("design:type", String)
], MiChatMessage.prototype, "id", void 0);
_ts_decorate([
    Index(),
    Column({
        ...id()
    }),
    _ts_metadata("design:type", Object)
], MiChatMessage.prototype, "fromUserId", void 0);
_ts_decorate([
    ManyToOne(()=>MiUser, {
        onDelete: 'CASCADE'
    }),
    JoinColumn(),
    _ts_metadata("design:type", Object)
], MiChatMessage.prototype, "fromUser", void 0);
_ts_decorate([
    Index(),
    Column({
        ...id(),
        nullable: true
    }),
    _ts_metadata("design:type", Object)
], MiChatMessage.prototype, "toUserId", void 0);
_ts_decorate([
    ManyToOne(()=>MiUser, {
        onDelete: 'CASCADE'
    }),
    JoinColumn(),
    _ts_metadata("design:type", Object)
], MiChatMessage.prototype, "toUser", void 0);
_ts_decorate([
    Index(),
    Column({
        ...id(),
        nullable: true
    }),
    _ts_metadata("design:type", Object)
], MiChatMessage.prototype, "toRoomId", void 0);
_ts_decorate([
    ManyToOne(()=>MiChatRoom, {
        onDelete: 'CASCADE'
    }),
    JoinColumn(),
    _ts_metadata("design:type", Object)
], MiChatMessage.prototype, "toRoom", void 0);
_ts_decorate([
    Column('varchar', {
        length: 4096,
        nullable: true
    }),
    _ts_metadata("design:type", Object)
], MiChatMessage.prototype, "text", void 0);
_ts_decorate([
    Column('varchar', {
        length: 512,
        nullable: true
    }),
    _ts_metadata("design:type", Object)
], MiChatMessage.prototype, "uri", void 0);
_ts_decorate([
    Column({
        ...id(),
        array: true,
        default: '{}'
    }),
    _ts_metadata("design:type", Array)
], MiChatMessage.prototype, "reads", void 0);
_ts_decorate([
    Column({
        ...id(),
        nullable: true
    }),
    _ts_metadata("design:type", Object)
], MiChatMessage.prototype, "fileId", void 0);
_ts_decorate([
    ManyToOne(()=>MiDriveFile, {
        onDelete: 'SET NULL'
    }),
    JoinColumn(),
    _ts_metadata("design:type", Object)
], MiChatMessage.prototype, "file", void 0);
_ts_decorate([
    Column('varchar', {
        length: 1024,
        array: true,
        default: '{}'
    }),
    _ts_metadata("design:type", Array)
], MiChatMessage.prototype, "reactions", void 0);
MiChatMessage = _ts_decorate([
    Entity('chat_message')
], MiChatMessage);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9tb2RlbHMvQ2hhdE1lc3NhZ2UudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IFByaW1hcnlDb2x1bW4sIEVudGl0eSwgSW5kZXgsIEpvaW5Db2x1bW4sIENvbHVtbiwgTWFueVRvT25lIH0gZnJvbSAndHlwZW9ybSc7XG5pbXBvcnQgeyBpZCB9IGZyb20gJy4vdXRpbC9pZC5qcyc7XG5pbXBvcnQgeyBNaVVzZXIgfSBmcm9tICcuL1VzZXIuanMnO1xuaW1wb3J0IHsgTWlEcml2ZUZpbGUgfSBmcm9tICcuL0RyaXZlRmlsZS5qcyc7XG5pbXBvcnQgeyBNaUNoYXRSb29tIH0gZnJvbSAnLi9DaGF0Um9vbS5qcyc7XG5cbkBFbnRpdHkoJ2NoYXRfbWVzc2FnZScpXG5leHBvcnQgY2xhc3MgTWlDaGF0TWVzc2FnZSB7XG5cdEBQcmltYXJ5Q29sdW1uKGlkKCkpXG5cdHB1YmxpYyBpZDogc3RyaW5nO1xuXG5cdEBJbmRleCgpXG5cdEBDb2x1bW4oe1xuXHRcdC4uLmlkKCksXG5cdH0pXG5cdHB1YmxpYyBmcm9tVXNlcklkOiBNaVVzZXJbJ2lkJ107XG5cblx0QE1hbnlUb09uZSgoKSA9PiBNaVVzZXIsIHtcblx0XHRvbkRlbGV0ZTogJ0NBU0NBREUnLFxuXHR9KVxuXHRASm9pbkNvbHVtbigpXG5cdHB1YmxpYyBmcm9tVXNlcjogTWlVc2VyIHwgbnVsbDtcblxuXHRASW5kZXgoKVxuXHRAQ29sdW1uKHtcblx0XHQuLi5pZCgpLCBudWxsYWJsZTogdHJ1ZSxcblx0fSlcblx0cHVibGljIHRvVXNlcklkOiBNaVVzZXJbJ2lkJ10gfCBudWxsO1xuXG5cdEBNYW55VG9PbmUoKCkgPT4gTWlVc2VyLCB7XG5cdFx0b25EZWxldGU6ICdDQVNDQURFJyxcblx0fSlcblx0QEpvaW5Db2x1bW4oKVxuXHRwdWJsaWMgdG9Vc2VyOiBNaVVzZXIgfCBudWxsO1xuXG5cdEBJbmRleCgpXG5cdEBDb2x1bW4oe1xuXHRcdC4uLmlkKCksIG51bGxhYmxlOiB0cnVlLFxuXHR9KVxuXHRwdWJsaWMgdG9Sb29tSWQ6IE1pQ2hhdFJvb21bJ2lkJ10gfCBudWxsO1xuXG5cdEBNYW55VG9PbmUoKCkgPT4gTWlDaGF0Um9vbSwge1xuXHRcdG9uRGVsZXRlOiAnQ0FTQ0FERScsXG5cdH0pXG5cdEBKb2luQ29sdW1uKClcblx0cHVibGljIHRvUm9vbTogTWlDaGF0Um9vbSB8IG51bGw7XG5cblx0QENvbHVtbigndmFyY2hhcicsIHtcblx0XHRsZW5ndGg6IDQwOTYsIG51bGxhYmxlOiB0cnVlLFxuXHR9KVxuXHRwdWJsaWMgdGV4dDogc3RyaW5nIHwgbnVsbDtcblxuXHRAQ29sdW1uKCd2YXJjaGFyJywge1xuXHRcdGxlbmd0aDogNTEyLCBudWxsYWJsZTogdHJ1ZSxcblx0fSlcblx0cHVibGljIHVyaTogc3RyaW5nIHwgbnVsbDtcblxuXHRAQ29sdW1uKHtcblx0XHQuLi5pZCgpLFxuXHRcdGFycmF5OiB0cnVlLCBkZWZhdWx0OiAne30nLFxuXHR9KVxuXHRwdWJsaWMgcmVhZHM6IE1pVXNlclsnaWQnXVtdO1xuXG5cdEBDb2x1bW4oe1xuXHRcdC4uLmlkKCksXG5cdFx0bnVsbGFibGU6IHRydWUsXG5cdH0pXG5cdHB1YmxpYyBmaWxlSWQ6IE1pRHJpdmVGaWxlWydpZCddIHwgbnVsbDtcblxuXHRATWFueVRvT25lKCgpID0+IE1pRHJpdmVGaWxlLCB7XG5cdFx0b25EZWxldGU6ICdTRVQgTlVMTCcsXG5cdH0pXG5cdEBKb2luQ29sdW1uKClcblx0cHVibGljIGZpbGU6IE1pRHJpdmVGaWxlIHwgbnVsbDtcblxuXHRAQ29sdW1uKCd2YXJjaGFyJywge1xuXHRcdGxlbmd0aDogMTAyNCwgYXJyYXk6IHRydWUsIGRlZmF1bHQ6ICd7fScsXG5cdH0pXG5cdHB1YmxpYyByZWFjdGlvbnM6IHN0cmluZ1tdO1xufVxuIl0sIm5hbWVzIjpbIlByaW1hcnlDb2x1bW4iLCJFbnRpdHkiLCJJbmRleCIsIkpvaW5Db2x1bW4iLCJDb2x1bW4iLCJNYW55VG9PbmUiLCJpZCIsIk1pVXNlciIsIk1pRHJpdmVGaWxlIiwiTWlDaGF0Um9vbSIsIk1pQ2hhdE1lc3NhZ2UiLCJmcm9tVXNlcklkIiwiZnJvbVVzZXIiLCJ0b1VzZXJJZCIsInRvVXNlciIsInRvUm9vbUlkIiwidG9Sb29tIiwidGV4dCIsInVyaSIsInJlYWRzIiwiZmlsZUlkIiwiZmlsZSIsInJlYWN0aW9ucyIsIm9uRGVsZXRlIiwibnVsbGFibGUiLCJsZW5ndGgiLCJhcnJheSIsImRlZmF1bHQiXSwibWFwcGluZ3MiOiI7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLGFBQWEsRUFBRUMsTUFBTSxFQUFFQyxLQUFLLEVBQUVDLFVBQVUsRUFBRUMsTUFBTSxFQUFFQyxTQUFTLFFBQVEsVUFBVTtBQUN0RixTQUFTQyxFQUFFLFFBQVEsZUFBZTtBQUNsQyxTQUFTQyxNQUFNLFFBQVEsWUFBWTtBQUNuQyxTQUFTQyxXQUFXLFFBQVEsaUJBQWlCO0FBQzdDLFNBQVNDLFVBQVUsUUFBUSxnQkFBZ0I7QUFHM0MsT0FBTyxNQUFNQztJQUVMSixHQUFXO0lBTVhLLFdBQXlCO0lBTXpCQyxTQUF3QjtJQU14QkMsU0FBOEI7SUFNOUJDLE9BQXNCO0lBTXRCQyxTQUFrQztJQU1sQ0MsT0FBMEI7SUFLMUJDLEtBQW9CO0lBS3BCQyxJQUFtQjtJQU1uQkMsTUFBc0I7SUFNdEJDLE9BQWlDO0lBTWpDQyxLQUF5QjtJQUt6QkMsVUFBb0I7QUFDNUI7Ozs7Ozs7O1FBbEVFLEdBQUdoQixJQUFJOzs7OztrQkFJU0M7UUFDaEJnQixVQUFVOzs7Ozs7OztRQU9WLEdBQUdqQixJQUFJO1FBQUVrQixVQUFVOzs7OztrQkFJSGpCO1FBQ2hCZ0IsVUFBVTs7Ozs7Ozs7UUFPVixHQUFHakIsSUFBSTtRQUFFa0IsVUFBVTs7Ozs7a0JBSUhmO1FBQ2hCYyxVQUFVOzs7Ozs7O1FBTVZFLFFBQVE7UUFBTUQsVUFBVTs7Ozs7O1FBS3hCQyxRQUFRO1FBQUtELFVBQVU7Ozs7OztRQUt2QixHQUFHbEIsSUFBSTtRQUNQb0IsT0FBTztRQUFNQyxTQUFTOzs7Ozs7UUFLdEIsR0FBR3JCLElBQUk7UUFDUGtCLFVBQVU7Ozs7O2tCQUlNaEI7UUFDaEJlLFVBQVU7Ozs7Ozs7UUFNVkUsUUFBUTtRQUFNQyxPQUFPO1FBQU1DLFNBQVMifQ==