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
 */ import { Entity, Index, JoinColumn, Column, PrimaryColumn, ManyToOne } from "typeorm";
import { id } from "./util/id.js";
import { MiUser } from "./User.js";
import { MiDriveFile } from "./DriveFile.js";
export class MiPage {
    id;
    updatedAt;
    title;
    name;
    summary;
    alignCenter;
    hideTitleWhenPinned;
    font;
    userId;
    user;
    eyeCatchingImageId;
    eyeCatchingImage;
    content;
    variables;
    script;
    /**
	 * public ... 公開
	 * followers ... フォロワーのみ
	 * specified ... visibleUserIds で指定したユーザーのみ
	 */ visibility;
    visibleUserIds;
    likedCount;
    constructor(data){
        if (data == null) return;
        for (const [k, v] of Object.entries(data)){
            this[k] = v;
        }
    }
}
_ts_decorate([
    PrimaryColumn(id()),
    _ts_metadata("design:type", String)
], MiPage.prototype, "id", void 0);
_ts_decorate([
    Index(),
    Column('timestamp with time zone', {
        comment: 'The updated date of the Page.'
    }),
    _ts_metadata("design:type", typeof Date === "undefined" ? Object : Date)
], MiPage.prototype, "updatedAt", void 0);
_ts_decorate([
    Column('varchar', {
        length: 256
    }),
    _ts_metadata("design:type", String)
], MiPage.prototype, "title", void 0);
_ts_decorate([
    Index(),
    Column('varchar', {
        length: 256
    }),
    _ts_metadata("design:type", String)
], MiPage.prototype, "name", void 0);
_ts_decorate([
    Column('varchar', {
        length: 256,
        nullable: true
    }),
    _ts_metadata("design:type", Object)
], MiPage.prototype, "summary", void 0);
_ts_decorate([
    Column('boolean'),
    _ts_metadata("design:type", Boolean)
], MiPage.prototype, "alignCenter", void 0);
_ts_decorate([
    Column('boolean', {
        default: false
    }),
    _ts_metadata("design:type", Boolean)
], MiPage.prototype, "hideTitleWhenPinned", void 0);
_ts_decorate([
    Column('varchar', {
        length: 32
    }),
    _ts_metadata("design:type", String)
], MiPage.prototype, "font", void 0);
_ts_decorate([
    Index(),
    Column({
        ...id(),
        comment: 'The ID of author.'
    }),
    _ts_metadata("design:type", Object)
], MiPage.prototype, "userId", void 0);
_ts_decorate([
    ManyToOne(()=>MiUser, {
        onDelete: 'CASCADE'
    }),
    JoinColumn(),
    _ts_metadata("design:type", Object)
], MiPage.prototype, "user", void 0);
_ts_decorate([
    Column({
        ...id(),
        nullable: true
    }),
    _ts_metadata("design:type", Object)
], MiPage.prototype, "eyeCatchingImageId", void 0);
_ts_decorate([
    ManyToOne(()=>MiDriveFile, {
        onDelete: 'SET NULL'
    }),
    JoinColumn(),
    _ts_metadata("design:type", Object)
], MiPage.prototype, "eyeCatchingImage", void 0);
_ts_decorate([
    Column('jsonb', {
        default: []
    }),
    _ts_metadata("design:type", Array)
], MiPage.prototype, "content", void 0);
_ts_decorate([
    Column('jsonb', {
        default: []
    }),
    _ts_metadata("design:type", Array)
], MiPage.prototype, "variables", void 0);
_ts_decorate([
    Column('varchar', {
        length: 16384,
        default: ''
    }),
    _ts_metadata("design:type", String)
], MiPage.prototype, "script", void 0);
_ts_decorate([
    Column('enum', {
        enum: [
            'public',
            'followers',
            'specified'
        ]
    }),
    _ts_metadata("design:type", String)
], MiPage.prototype, "visibility", void 0);
_ts_decorate([
    Index(),
    Column({
        ...id(),
        array: true,
        default: '{}'
    }),
    _ts_metadata("design:type", Array)
], MiPage.prototype, "visibleUserIds", void 0);
_ts_decorate([
    Column('integer', {
        default: 0
    }),
    _ts_metadata("design:type", Number)
], MiPage.prototype, "likedCount", void 0);
MiPage = _ts_decorate([
    Entity('page'),
    Index([
        'userId',
        'name'
    ], {
        unique: true
    }),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof Partial === "undefined" ? Object : Partial
    ])
], MiPage);
export const pageNameSchema = {
    type: 'string',
    pattern: /^[^\s:\/?#\[\]@!$&'()*+,;=\\%\x00-\x20]{1,256}$/.source
};

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9tb2RlbHMvUGFnZS50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgRW50aXR5LCBJbmRleCwgSm9pbkNvbHVtbiwgQ29sdW1uLCBQcmltYXJ5Q29sdW1uLCBNYW55VG9PbmUgfSBmcm9tICd0eXBlb3JtJztcbmltcG9ydCB7IGlkIH0gZnJvbSAnLi91dGlsL2lkLmpzJztcbmltcG9ydCB7IE1pVXNlciB9IGZyb20gJy4vVXNlci5qcyc7XG5pbXBvcnQgeyBNaURyaXZlRmlsZSB9IGZyb20gJy4vRHJpdmVGaWxlLmpzJztcblxuQEVudGl0eSgncGFnZScpXG5ASW5kZXgoWyd1c2VySWQnLCAnbmFtZSddLCB7IHVuaXF1ZTogdHJ1ZSB9KVxuZXhwb3J0IGNsYXNzIE1pUGFnZSB7XG5cdEBQcmltYXJ5Q29sdW1uKGlkKCkpXG5cdHB1YmxpYyBpZDogc3RyaW5nO1xuXG5cdEBJbmRleCgpXG5cdEBDb2x1bW4oJ3RpbWVzdGFtcCB3aXRoIHRpbWUgem9uZScsIHtcblx0XHRjb21tZW50OiAnVGhlIHVwZGF0ZWQgZGF0ZSBvZiB0aGUgUGFnZS4nLFxuXHR9KVxuXHRwdWJsaWMgdXBkYXRlZEF0OiBEYXRlO1xuXG5cdEBDb2x1bW4oJ3ZhcmNoYXInLCB7XG5cdFx0bGVuZ3RoOiAyNTYsXG5cdH0pXG5cdHB1YmxpYyB0aXRsZTogc3RyaW5nO1xuXG5cdEBJbmRleCgpXG5cdEBDb2x1bW4oJ3ZhcmNoYXInLCB7XG5cdFx0bGVuZ3RoOiAyNTYsXG5cdH0pXG5cdHB1YmxpYyBuYW1lOiBzdHJpbmc7XG5cblx0QENvbHVtbigndmFyY2hhcicsIHtcblx0XHRsZW5ndGg6IDI1NiwgbnVsbGFibGU6IHRydWUsXG5cdH0pXG5cdHB1YmxpYyBzdW1tYXJ5OiBzdHJpbmcgfCBudWxsO1xuXG5cdEBDb2x1bW4oJ2Jvb2xlYW4nKVxuXHRwdWJsaWMgYWxpZ25DZW50ZXI6IGJvb2xlYW47XG5cblx0QENvbHVtbignYm9vbGVhbicsIHtcblx0XHRkZWZhdWx0OiBmYWxzZSxcblx0fSlcblx0cHVibGljIGhpZGVUaXRsZVdoZW5QaW5uZWQ6IGJvb2xlYW47XG5cblx0QENvbHVtbigndmFyY2hhcicsIHtcblx0XHRsZW5ndGg6IDMyLFxuXHR9KVxuXHRwdWJsaWMgZm9udDogJ3NlcmlmJyB8ICdzYW5zLXNlcmlmJztcblxuXHRASW5kZXgoKVxuXHRAQ29sdW1uKHtcblx0XHQuLi5pZCgpLFxuXHRcdGNvbW1lbnQ6ICdUaGUgSUQgb2YgYXV0aG9yLicsXG5cdH0pXG5cdHB1YmxpYyB1c2VySWQ6IE1pVXNlclsnaWQnXTtcblxuXHRATWFueVRvT25lKCgpID0+IE1pVXNlciwge1xuXHRcdG9uRGVsZXRlOiAnQ0FTQ0FERScsXG5cdH0pXG5cdEBKb2luQ29sdW1uKClcblx0cHVibGljIHVzZXI6IE1pVXNlciB8IG51bGw7XG5cblx0QENvbHVtbih7XG5cdFx0Li4uaWQoKSxcblx0XHRudWxsYWJsZTogdHJ1ZSxcblx0fSlcblx0cHVibGljIGV5ZUNhdGNoaW5nSW1hZ2VJZDogTWlEcml2ZUZpbGVbJ2lkJ10gfCBudWxsO1xuXG5cdEBNYW55VG9PbmUoKCkgPT4gTWlEcml2ZUZpbGUsIHtcblx0XHRvbkRlbGV0ZTogJ1NFVCBOVUxMJyxcblx0fSlcblx0QEpvaW5Db2x1bW4oKVxuXHRwdWJsaWMgZXllQ2F0Y2hpbmdJbWFnZTogTWlEcml2ZUZpbGUgfCBudWxsO1xuXG5cdEBDb2x1bW4oJ2pzb25iJywge1xuXHRcdGRlZmF1bHQ6IFtdLFxuXHR9KVxuXHRwdWJsaWMgY29udGVudDogUmVjb3JkPHN0cmluZywgYW55PltdO1xuXG5cdEBDb2x1bW4oJ2pzb25iJywge1xuXHRcdGRlZmF1bHQ6IFtdLFxuXHR9KVxuXHRwdWJsaWMgdmFyaWFibGVzOiBSZWNvcmQ8c3RyaW5nLCBhbnk+W107XG5cblx0QENvbHVtbigndmFyY2hhcicsIHtcblx0XHRsZW5ndGg6IDE2Mzg0LFxuXHRcdGRlZmF1bHQ6ICcnLFxuXHR9KVxuXHRwdWJsaWMgc2NyaXB0OiBzdHJpbmc7XG5cblx0LyoqXG5cdCAqIHB1YmxpYyAuLi4g5YWs6ZaLXG5cdCAqIGZvbGxvd2VycyAuLi4g44OV44Kp44Ot44Ov44O844Gu44G/XG5cdCAqIHNwZWNpZmllZCAuLi4gdmlzaWJsZVVzZXJJZHMg44Gn5oyH5a6a44GX44Gf44Om44O844K244O844Gu44G/XG5cdCAqL1xuXHRAQ29sdW1uKCdlbnVtJywgeyBlbnVtOiBbJ3B1YmxpYycsICdmb2xsb3dlcnMnLCAnc3BlY2lmaWVkJ10gfSlcblx0cHVibGljIHZpc2liaWxpdHk6ICdwdWJsaWMnIHwgJ2ZvbGxvd2VycycgfCAnc3BlY2lmaWVkJztcblxuXHRASW5kZXgoKVxuXHRAQ29sdW1uKHtcblx0XHQuLi5pZCgpLFxuXHRcdGFycmF5OiB0cnVlLCBkZWZhdWx0OiAne30nLFxuXHR9KVxuXHRwdWJsaWMgdmlzaWJsZVVzZXJJZHM6IE1pVXNlclsnaWQnXVtdO1xuXG5cdEBDb2x1bW4oJ2ludGVnZXInLCB7XG5cdFx0ZGVmYXVsdDogMCxcblx0fSlcblx0cHVibGljIGxpa2VkQ291bnQ6IG51bWJlcjtcblxuXHRjb25zdHJ1Y3RvcihkYXRhOiBQYXJ0aWFsPE1pUGFnZT4pIHtcblx0XHRpZiAoZGF0YSA9PSBudWxsKSByZXR1cm47XG5cblx0XHRmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhkYXRhKSkge1xuXHRcdFx0KHRoaXMgYXMgYW55KVtrXSA9IHY7XG5cdFx0fVxuXHR9XG59XG5cbmV4cG9ydCBjb25zdCBwYWdlTmFtZVNjaGVtYSA9IHsgdHlwZTogJ3N0cmluZycsIHBhdHRlcm46IC9eW15cXHM6XFwvPyNcXFtcXF1AISQmJygpKissOz1cXFxcJVxceDAwLVxceDIwXXsxLDI1Nn0kLy5zb3VyY2UgfSBhcyBjb25zdDtcbiJdLCJuYW1lcyI6WyJFbnRpdHkiLCJJbmRleCIsIkpvaW5Db2x1bW4iLCJDb2x1bW4iLCJQcmltYXJ5Q29sdW1uIiwiTWFueVRvT25lIiwiaWQiLCJNaVVzZXIiLCJNaURyaXZlRmlsZSIsIk1pUGFnZSIsInVwZGF0ZWRBdCIsInRpdGxlIiwibmFtZSIsInN1bW1hcnkiLCJhbGlnbkNlbnRlciIsImhpZGVUaXRsZVdoZW5QaW5uZWQiLCJmb250IiwidXNlcklkIiwidXNlciIsImV5ZUNhdGNoaW5nSW1hZ2VJZCIsImV5ZUNhdGNoaW5nSW1hZ2UiLCJjb250ZW50IiwidmFyaWFibGVzIiwic2NyaXB0IiwidmlzaWJpbGl0eSIsInZpc2libGVVc2VySWRzIiwibGlrZWRDb3VudCIsImRhdGEiLCJrIiwidiIsIk9iamVjdCIsImVudHJpZXMiLCJjb21tZW50IiwibGVuZ3RoIiwibnVsbGFibGUiLCJkZWZhdWx0Iiwib25EZWxldGUiLCJlbnVtIiwiYXJyYXkiLCJ1bmlxdWUiLCJwYWdlTmFtZVNjaGVtYSIsInR5cGUiLCJwYXR0ZXJuIiwic291cmNlIl0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxNQUFNLEVBQUVDLEtBQUssRUFBRUMsVUFBVSxFQUFFQyxNQUFNLEVBQUVDLGFBQWEsRUFBRUMsU0FBUyxRQUFRLFVBQVU7QUFDdEYsU0FBU0MsRUFBRSxRQUFRLGVBQWU7QUFDbEMsU0FBU0MsTUFBTSxRQUFRLFlBQVk7QUFDbkMsU0FBU0MsV0FBVyxRQUFRLGlCQUFpQjtBQUk3QyxPQUFPLE1BQU1DO0lBRUxILEdBQVc7SUFNWEksVUFBZ0I7SUFLaEJDLE1BQWM7SUFNZEMsS0FBYTtJQUtiQyxRQUF1QjtJQUd2QkMsWUFBcUI7SUFLckJDLG9CQUE2QjtJQUs3QkMsS0FBNkI7SUFPN0JDLE9BQXFCO0lBTXJCQyxLQUFvQjtJQU1wQkMsbUJBQTZDO0lBTTdDQyxpQkFBcUM7SUFLckNDLFFBQStCO0lBSy9CQyxVQUFpQztJQU1qQ0MsT0FBZTtJQUV0Qjs7OztFQUlDLEdBQ0QsQUFDT0MsV0FBaUQ7SUFPakRDLGVBQStCO0lBSy9CQyxXQUFtQjtJQUUxQixZQUFZQyxJQUFxQixDQUFFO1FBQ2xDLElBQUlBLFFBQVEsTUFBTTtRQUVsQixLQUFLLE1BQU0sQ0FBQ0MsR0FBR0MsRUFBRSxJQUFJQyxPQUFPQyxPQUFPLENBQUNKLE1BQU87WUFDMUMsQUFBQyxJQUFJLEFBQVEsQ0FBQ0MsRUFBRSxHQUFHQztRQUNwQjtJQUNEO0FBQ0Q7Ozs7Ozs7O1FBckdFRyxTQUFTOzs7Ozs7UUFLVEMsUUFBUTs7Ozs7OztRQU1SQSxRQUFROzs7Ozs7UUFLUkEsUUFBUTtRQUFLQyxVQUFVOzs7Ozs7Ozs7O1FBUXZCQyxTQUFTOzs7Ozs7UUFLVEYsUUFBUTs7Ozs7OztRQU1SLEdBQUczQixJQUFJO1FBQ1AwQixTQUFTOzs7OztrQkFJT3pCO1FBQ2hCNkIsVUFBVTs7Ozs7OztRQU1WLEdBQUc5QixJQUFJO1FBQ1A0QixVQUFVOzs7OztrQkFJTTFCO1FBQ2hCNEIsVUFBVTs7Ozs7OztRQU1WRCxTQUFTLEVBQUU7Ozs7OztRQUtYQSxTQUFTLEVBQUU7Ozs7OztRQUtYRixRQUFRO1FBQ1JFLFNBQVM7Ozs7OztRQVNRRSxNQUFNO1lBQUM7WUFBVTtZQUFhO1NBQVk7Ozs7Ozs7UUFLM0QsR0FBRy9CLElBQUk7UUFDUGdDLE9BQU87UUFBTUgsU0FBUzs7Ozs7O1FBS3RCQSxTQUFTOzs7Ozs7O1FBakdIO1FBQVU7O1FBQVdJLFFBQVE7Ozs7Ozs7QUE4R3JDLE9BQU8sTUFBTUMsaUJBQWlCO0lBQUVDLE1BQU07SUFBVUMsU0FBUyxrREFBa0RDLE1BQU07QUFBQyxFQUFXIn0=