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
import { MiSystemWebhook } from "./SystemWebhook.js";
import { MiUserProfile } from "./UserProfile.js";
import { id } from "./util/id.js";
import { MiUser } from "./User.js";
export class MiAbuseReportNotificationRecipient {
    id;
    /**
	 * 有効かどうか.
	 */ isActive;
    /**
	 * 更新日時.
	 */ updatedAt;
    /**
	 * 通知設定名.
	 */ name;
    /**
	 * 通知方法.
	 */ method;
    /**
	 * 通知先のユーザID.
	 */ userId;
    /**
	 * 通知先のユーザ.
	 */ user;
    /**
	 * 通知先のユーザプロフィール.
	 */ userProfile;
    /**
	 * 通知先のシステムWebhookId.
	 */ systemWebhookId;
    /**
	 * 通知先のシステムWebhook.
	 */ systemWebhook;
}
_ts_decorate([
    PrimaryColumn(id()),
    _ts_metadata("design:type", String)
], MiAbuseReportNotificationRecipient.prototype, "id", void 0);
_ts_decorate([
    Index('IDX_abuse_report_notification_recipient_isActive'),
    Column('boolean', {
        default: true
    }),
    _ts_metadata("design:type", Boolean)
], MiAbuseReportNotificationRecipient.prototype, "isActive", void 0);
_ts_decorate([
    Column('timestamp with time zone', {
        default: ()=>'CURRENT_TIMESTAMP'
    }),
    _ts_metadata("design:type", typeof Date === "undefined" ? Object : Date)
], MiAbuseReportNotificationRecipient.prototype, "updatedAt", void 0);
_ts_decorate([
    Column('varchar', {
        length: 255
    }),
    _ts_metadata("design:type", String)
], MiAbuseReportNotificationRecipient.prototype, "name", void 0);
_ts_decorate([
    Index('IDX_abuse_report_notification_recipient_method'),
    Column('varchar', {
        length: 64
    }),
    _ts_metadata("design:type", typeof RecipientMethod === "undefined" ? Object : RecipientMethod)
], MiAbuseReportNotificationRecipient.prototype, "method", void 0);
_ts_decorate([
    Index('IDX_abuse_report_notification_recipient_userId'),
    Column({
        ...id(),
        nullable: true,
        default: null
    }),
    _ts_metadata("design:type", Object)
], MiAbuseReportNotificationRecipient.prototype, "userId", void 0);
_ts_decorate([
    ManyToOne(()=>MiUser, {
        onDelete: 'CASCADE'
    }),
    JoinColumn({
        name: 'userId',
        referencedColumnName: 'id',
        foreignKeyConstraintName: 'FK_abuse_report_notification_recipient_userId1'
    }),
    _ts_metadata("design:type", Object)
], MiAbuseReportNotificationRecipient.prototype, "user", void 0);
_ts_decorate([
    ManyToOne(()=>MiUserProfile, {
        onDelete: 'CASCADE'
    }),
    JoinColumn({
        name: 'userId',
        referencedColumnName: 'userId',
        foreignKeyConstraintName: 'FK_abuse_report_notification_recipient_userId2'
    }),
    _ts_metadata("design:type", Object)
], MiAbuseReportNotificationRecipient.prototype, "userProfile", void 0);
_ts_decorate([
    Index('IDX_abuse_report_notification_recipient_systemWebhookId'),
    Column({
        ...id(),
        nullable: true,
        default: null
    }),
    _ts_metadata("design:type", Object)
], MiAbuseReportNotificationRecipient.prototype, "systemWebhookId", void 0);
_ts_decorate([
    ManyToOne(()=>MiSystemWebhook, {
        onDelete: 'CASCADE'
    }),
    JoinColumn({
        name: 'systemWebhookId',
        referencedColumnName: 'id',
        foreignKeyConstraintName: 'FK_abuse_report_notification_recipient_systemWebhookId'
    }),
    _ts_metadata("design:type", Object)
], MiAbuseReportNotificationRecipient.prototype, "systemWebhook", void 0);
MiAbuseReportNotificationRecipient = _ts_decorate([
    Entity('abuse_report_notification_recipient')
], MiAbuseReportNotificationRecipient);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9tb2RlbHMvQWJ1c2VSZXBvcnROb3RpZmljYXRpb25SZWNpcGllbnQudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IENvbHVtbiwgRW50aXR5LCBJbmRleCwgSm9pbkNvbHVtbiwgTWFueVRvT25lLCBQcmltYXJ5Q29sdW1uIH0gZnJvbSAndHlwZW9ybSc7XG5pbXBvcnQgeyBNaVN5c3RlbVdlYmhvb2sgfSBmcm9tICdAL21vZGVscy9TeXN0ZW1XZWJob29rLmpzJztcbmltcG9ydCB7IE1pVXNlclByb2ZpbGUgfSBmcm9tICdAL21vZGVscy9Vc2VyUHJvZmlsZS5qcyc7XG5pbXBvcnQgeyBpZCB9IGZyb20gJy4vdXRpbC9pZC5qcyc7XG5pbXBvcnQgeyBNaVVzZXIgfSBmcm9tICcuL1VzZXIuanMnO1xuXG4vKipcbiAqIOmAmuWgseWPl+S/oeaZguOBq+mAmuefpeOCkumAgeS/oeOBmeOCi+aWueazlS5cbiAqL1xuZXhwb3J0IHR5cGUgUmVjaXBpZW50TWV0aG9kID0gJ2VtYWlsJyB8ICd3ZWJob29rJztcblxuQEVudGl0eSgnYWJ1c2VfcmVwb3J0X25vdGlmaWNhdGlvbl9yZWNpcGllbnQnKVxuZXhwb3J0IGNsYXNzIE1pQWJ1c2VSZXBvcnROb3RpZmljYXRpb25SZWNpcGllbnQge1xuXHRAUHJpbWFyeUNvbHVtbihpZCgpKVxuXHRwdWJsaWMgaWQ6IHN0cmluZztcblxuXHQvKipcblx0ICog5pyJ5Yq544GL44Gp44GG44GLLlxuXHQgKi9cblx0QEluZGV4KCdJRFhfYWJ1c2VfcmVwb3J0X25vdGlmaWNhdGlvbl9yZWNpcGllbnRfaXNBY3RpdmUnKVxuXHRAQ29sdW1uKCdib29sZWFuJywge1xuXHRcdGRlZmF1bHQ6IHRydWUsXG5cdH0pXG5cdHB1YmxpYyBpc0FjdGl2ZTogYm9vbGVhbjtcblxuXHQvKipcblx0ICog5pu05paw5pel5pmCLlxuXHQgKi9cblx0QENvbHVtbigndGltZXN0YW1wIHdpdGggdGltZSB6b25lJywge1xuXHRcdGRlZmF1bHQ6ICgpID0+ICdDVVJSRU5UX1RJTUVTVEFNUCcsXG5cdH0pXG5cdHB1YmxpYyB1cGRhdGVkQXQ6IERhdGU7XG5cblx0LyoqXG5cdCAqIOmAmuefpeioreWumuWQjS5cblx0ICovXG5cdEBDb2x1bW4oJ3ZhcmNoYXInLCB7XG5cdFx0bGVuZ3RoOiAyNTUsXG5cdH0pXG5cdHB1YmxpYyBuYW1lOiBzdHJpbmc7XG5cblx0LyoqXG5cdCAqIOmAmuefpeaWueazlS5cblx0ICovXG5cdEBJbmRleCgnSURYX2FidXNlX3JlcG9ydF9ub3RpZmljYXRpb25fcmVjaXBpZW50X21ldGhvZCcpXG5cdEBDb2x1bW4oJ3ZhcmNoYXInLCB7XG5cdFx0bGVuZ3RoOiA2NCxcblx0fSlcblx0cHVibGljIG1ldGhvZDogUmVjaXBpZW50TWV0aG9kO1xuXG5cdC8qKlxuXHQgKiDpgJrnn6XlhYjjga7jg6bjg7zjgrZJRC5cblx0ICovXG5cdEBJbmRleCgnSURYX2FidXNlX3JlcG9ydF9ub3RpZmljYXRpb25fcmVjaXBpZW50X3VzZXJJZCcpXG5cdEBDb2x1bW4oe1xuXHRcdC4uLmlkKCksXG5cdFx0bnVsbGFibGU6IHRydWUsXG5cdFx0ZGVmYXVsdDogbnVsbCxcblx0fSlcblx0cHVibGljIHVzZXJJZDogTWlVc2VyWydpZCddIHwgbnVsbDtcblxuXHQvKipcblx0ICog6YCa55+l5YWI44Gu44Om44O844K2LlxuXHQgKi9cblx0QE1hbnlUb09uZSgoKSA9PiBNaVVzZXIsIHtcblx0XHRvbkRlbGV0ZTogJ0NBU0NBREUnLFxuXHR9KVxuXHRASm9pbkNvbHVtbih7IG5hbWU6ICd1c2VySWQnLCByZWZlcmVuY2VkQ29sdW1uTmFtZTogJ2lkJywgZm9yZWlnbktleUNvbnN0cmFpbnROYW1lOiAnRktfYWJ1c2VfcmVwb3J0X25vdGlmaWNhdGlvbl9yZWNpcGllbnRfdXNlcklkMScgfSlcblx0cHVibGljIHVzZXI6IE1pVXNlciB8IG51bGw7XG5cblx0LyoqXG5cdCAqIOmAmuefpeWFiOOBruODpuODvOOCtuODl+ODreODleOCo+ODvOODqy5cblx0ICovXG5cdEBNYW55VG9PbmUoKCkgPT4gTWlVc2VyUHJvZmlsZSwge1xuXHRcdG9uRGVsZXRlOiAnQ0FTQ0FERScsXG5cdH0pXG5cdEBKb2luQ29sdW1uKHsgbmFtZTogJ3VzZXJJZCcsIHJlZmVyZW5jZWRDb2x1bW5OYW1lOiAndXNlcklkJywgZm9yZWlnbktleUNvbnN0cmFpbnROYW1lOiAnRktfYWJ1c2VfcmVwb3J0X25vdGlmaWNhdGlvbl9yZWNpcGllbnRfdXNlcklkMicgfSlcblx0cHVibGljIHVzZXJQcm9maWxlOiBNaVVzZXJQcm9maWxlIHwgbnVsbDtcblxuXHQvKipcblx0ICog6YCa55+l5YWI44Gu44K344K544OG44OgV2ViaG9va0lkLlxuXHQgKi9cblx0QEluZGV4KCdJRFhfYWJ1c2VfcmVwb3J0X25vdGlmaWNhdGlvbl9yZWNpcGllbnRfc3lzdGVtV2ViaG9va0lkJylcblx0QENvbHVtbih7XG5cdFx0Li4uaWQoKSxcblx0XHRudWxsYWJsZTogdHJ1ZSxcblx0XHRkZWZhdWx0OiBudWxsLFxuXHR9KVxuXHRwdWJsaWMgc3lzdGVtV2ViaG9va0lkOiBzdHJpbmcgfCBudWxsO1xuXG5cdC8qKlxuXHQgKiDpgJrnn6XlhYjjga7jgrfjgrnjg4bjg6BXZWJob29rLlxuXHQgKi9cblx0QE1hbnlUb09uZSgoKSA9PiBNaVN5c3RlbVdlYmhvb2ssIHtcblx0XHRvbkRlbGV0ZTogJ0NBU0NBREUnLFxuXHR9KVxuXHRASm9pbkNvbHVtbih7IG5hbWU6ICdzeXN0ZW1XZWJob29rSWQnLCByZWZlcmVuY2VkQ29sdW1uTmFtZTogJ2lkJywgZm9yZWlnbktleUNvbnN0cmFpbnROYW1lOiAnRktfYWJ1c2VfcmVwb3J0X25vdGlmaWNhdGlvbl9yZWNpcGllbnRfc3lzdGVtV2ViaG9va0lkJyB9KVxuXHRwdWJsaWMgc3lzdGVtV2ViaG9vazogTWlTeXN0ZW1XZWJob29rIHwgbnVsbDtcbn1cbiJdLCJuYW1lcyI6WyJDb2x1bW4iLCJFbnRpdHkiLCJJbmRleCIsIkpvaW5Db2x1bW4iLCJNYW55VG9PbmUiLCJQcmltYXJ5Q29sdW1uIiwiTWlTeXN0ZW1XZWJob29rIiwiTWlVc2VyUHJvZmlsZSIsImlkIiwiTWlVc2VyIiwiTWlBYnVzZVJlcG9ydE5vdGlmaWNhdGlvblJlY2lwaWVudCIsImlzQWN0aXZlIiwidXBkYXRlZEF0IiwibmFtZSIsIm1ldGhvZCIsInVzZXJJZCIsInVzZXIiLCJ1c2VyUHJvZmlsZSIsInN5c3RlbVdlYmhvb2tJZCIsInN5c3RlbVdlYmhvb2siLCJkZWZhdWx0IiwibGVuZ3RoIiwibnVsbGFibGUiLCJvbkRlbGV0ZSIsInJlZmVyZW5jZWRDb2x1bW5OYW1lIiwiZm9yZWlnbktleUNvbnN0cmFpbnROYW1lIl0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxNQUFNLEVBQUVDLE1BQU0sRUFBRUMsS0FBSyxFQUFFQyxVQUFVLEVBQUVDLFNBQVMsRUFBRUMsYUFBYSxRQUFRLFVBQVU7QUFDdEYsU0FBU0MsZUFBZSxRQUFRLHFCQUE0QjtBQUM1RCxTQUFTQyxhQUFhLFFBQVEsbUJBQTBCO0FBQ3hELFNBQVNDLEVBQUUsUUFBUSxlQUFlO0FBQ2xDLFNBQVNDLE1BQU0sUUFBUSxZQUFZO0FBUW5DLE9BQU8sTUFBTUM7SUFFTEYsR0FBVztJQUVsQjs7RUFFQyxHQUNELEFBSU9HLFNBQWtCO0lBRXpCOztFQUVDLEdBQ0QsQUFHT0MsVUFBZ0I7SUFFdkI7O0VBRUMsR0FDRCxBQUdPQyxLQUFhO0lBRXBCOztFQUVDLEdBQ0QsQUFJT0MsT0FBd0I7SUFFL0I7O0VBRUMsR0FDRCxBQU1PQyxPQUE0QjtJQUVuQzs7RUFFQyxHQUNELEFBSU9DLEtBQW9CO0lBRTNCOztFQUVDLEdBQ0QsQUFJT0MsWUFBa0M7SUFFekM7O0VBRUMsR0FDRCxBQU1PQyxnQkFBK0I7SUFFdEM7O0VBRUMsR0FDRCxBQUlPQyxjQUFzQztBQUM5Qzs7Ozs7Ozs7UUE3RUVDLFNBQVM7Ozs7OztRQVFUQSxTQUFTLElBQU07Ozs7OztRQVFmQyxRQUFROzs7Ozs7O1FBU1JBLFFBQVE7Ozs7Ozs7UUFTUixHQUFHYixJQUFJO1FBQ1BjLFVBQVU7UUFDVkYsU0FBUzs7Ozs7a0JBT09YO1FBQ2hCYyxVQUFVOzs7UUFFR1YsTUFBTTtRQUFVVyxzQkFBc0I7UUFBTUMsMEJBQTBCOzs7OztrQkFNbkVsQjtRQUNoQmdCLFVBQVU7OztRQUVHVixNQUFNO1FBQVVXLHNCQUFzQjtRQUFVQywwQkFBMEI7Ozs7Ozs7UUFRdkYsR0FBR2pCLElBQUk7UUFDUGMsVUFBVTtRQUNWRixTQUFTOzs7OztrQkFPT2Q7UUFDaEJpQixVQUFVOzs7UUFFR1YsTUFBTTtRQUFtQlcsc0JBQXNCO1FBQU1DLDBCQUEwQiJ9