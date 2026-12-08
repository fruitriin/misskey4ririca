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
export class MiInstance {
    id;
    /**
	 * このインスタンスを捕捉した日時
	 */ firstRetrievedAt;
    /**
	 * ホスト
	 */ host;
    /**
	 * インスタンスのユーザー数
	 */ usersCount;
    /**
	 * インスタンスの投稿数
	 */ notesCount;
    /**
	 * このインスタンスのユーザーからフォローされている、自インスタンスのユーザーの数
	 */ followingCount;
    /**
	 * このインスタンスのユーザーをフォローしている、自インスタンスのユーザーの数
	 */ followersCount;
    /**
	 * 直近のリクエスト受信日時
	 */ latestRequestReceivedAt;
    /**
	 * このインスタンスと不通かどうか
	 */ isNotResponding;
    /**
	 * このインスタンスと不通になった日時
	 */ notRespondingSince;
    /**
	 * このインスタンスへの配信状態
	 */ suspensionState;
    softwareName;
    softwareVersion;
    openRegistrations;
    name;
    description;
    maintainerName;
    maintainerEmail;
    iconUrl;
    faviconUrl;
    themeColor;
    infoUpdatedAt;
    moderationNote;
}
_ts_decorate([
    PrimaryColumn(id()),
    _ts_metadata("design:type", String)
], MiInstance.prototype, "id", void 0);
_ts_decorate([
    Index(),
    Column('timestamp with time zone', {
        comment: 'The caught date of the Instance.'
    }),
    _ts_metadata("design:type", typeof Date === "undefined" ? Object : Date)
], MiInstance.prototype, "firstRetrievedAt", void 0);
_ts_decorate([
    Index({
        unique: true
    }),
    Column('varchar', {
        length: 128,
        comment: 'The host of the Instance.'
    }),
    _ts_metadata("design:type", String)
], MiInstance.prototype, "host", void 0);
_ts_decorate([
    Column('integer', {
        default: 0,
        comment: 'The count of the users of the Instance.'
    }),
    _ts_metadata("design:type", Number)
], MiInstance.prototype, "usersCount", void 0);
_ts_decorate([
    Column('integer', {
        default: 0,
        comment: 'The count of the notes of the Instance.'
    }),
    _ts_metadata("design:type", Number)
], MiInstance.prototype, "notesCount", void 0);
_ts_decorate([
    Column('integer', {
        default: 0
    }),
    _ts_metadata("design:type", Number)
], MiInstance.prototype, "followingCount", void 0);
_ts_decorate([
    Column('integer', {
        default: 0
    }),
    _ts_metadata("design:type", Number)
], MiInstance.prototype, "followersCount", void 0);
_ts_decorate([
    Column('timestamp with time zone', {
        nullable: true
    }),
    _ts_metadata("design:type", Object)
], MiInstance.prototype, "latestRequestReceivedAt", void 0);
_ts_decorate([
    Column('boolean', {
        default: false
    }),
    _ts_metadata("design:type", Boolean)
], MiInstance.prototype, "isNotResponding", void 0);
_ts_decorate([
    Column('timestamp with time zone', {
        nullable: true
    }),
    _ts_metadata("design:type", Object)
], MiInstance.prototype, "notRespondingSince", void 0);
_ts_decorate([
    Index(),
    Column('enum', {
        default: 'none',
        enum: [
            'none',
            'manuallySuspended',
            'goneSuspended',
            'autoSuspendedForNotResponding'
        ]
    }),
    _ts_metadata("design:type", String)
], MiInstance.prototype, "suspensionState", void 0);
_ts_decorate([
    Column('varchar', {
        length: 64,
        nullable: true,
        comment: 'The software of the Instance.'
    }),
    _ts_metadata("design:type", Object)
], MiInstance.prototype, "softwareName", void 0);
_ts_decorate([
    Column('varchar', {
        length: 64,
        nullable: true
    }),
    _ts_metadata("design:type", Object)
], MiInstance.prototype, "softwareVersion", void 0);
_ts_decorate([
    Column('boolean', {
        nullable: true
    }),
    _ts_metadata("design:type", Object)
], MiInstance.prototype, "openRegistrations", void 0);
_ts_decorate([
    Column('varchar', {
        length: 256,
        nullable: true
    }),
    _ts_metadata("design:type", Object)
], MiInstance.prototype, "name", void 0);
_ts_decorate([
    Column('varchar', {
        length: 4096,
        nullable: true
    }),
    _ts_metadata("design:type", Object)
], MiInstance.prototype, "description", void 0);
_ts_decorate([
    Column('varchar', {
        length: 128,
        nullable: true
    }),
    _ts_metadata("design:type", Object)
], MiInstance.prototype, "maintainerName", void 0);
_ts_decorate([
    Column('varchar', {
        length: 256,
        nullable: true
    }),
    _ts_metadata("design:type", Object)
], MiInstance.prototype, "maintainerEmail", void 0);
_ts_decorate([
    Column('varchar', {
        length: 256,
        nullable: true
    }),
    _ts_metadata("design:type", Object)
], MiInstance.prototype, "iconUrl", void 0);
_ts_decorate([
    Column('varchar', {
        length: 256,
        nullable: true
    }),
    _ts_metadata("design:type", Object)
], MiInstance.prototype, "faviconUrl", void 0);
_ts_decorate([
    Column('varchar', {
        length: 64,
        nullable: true
    }),
    _ts_metadata("design:type", Object)
], MiInstance.prototype, "themeColor", void 0);
_ts_decorate([
    Column('timestamp with time zone', {
        nullable: true
    }),
    _ts_metadata("design:type", Object)
], MiInstance.prototype, "infoUpdatedAt", void 0);
_ts_decorate([
    Column('varchar', {
        length: 16384,
        default: ''
    }),
    _ts_metadata("design:type", String)
], MiInstance.prototype, "moderationNote", void 0);
MiInstance = _ts_decorate([
    Entity('instance')
], MiInstance);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9tb2RlbHMvSW5zdGFuY2UudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEVudGl0eSwgUHJpbWFyeUNvbHVtbiwgSW5kZXgsIENvbHVtbiB9IGZyb20gJ3R5cGVvcm0nO1xuaW1wb3J0IHsgaWQgfSBmcm9tICcuL3V0aWwvaWQuanMnO1xuXG5ARW50aXR5KCdpbnN0YW5jZScpXG5leHBvcnQgY2xhc3MgTWlJbnN0YW5jZSB7XG5cdEBQcmltYXJ5Q29sdW1uKGlkKCkpXG5cdHB1YmxpYyBpZDogc3RyaW5nO1xuXG5cdC8qKlxuXHQgKiDjgZPjga7jgqTjg7Pjgrnjgr/jg7PjgrnjgpLmjZXmjYnjgZfjgZ/ml6XmmYJcblx0ICovXG5cdEBJbmRleCgpXG5cdEBDb2x1bW4oJ3RpbWVzdGFtcCB3aXRoIHRpbWUgem9uZScsIHtcblx0XHRjb21tZW50OiAnVGhlIGNhdWdodCBkYXRlIG9mIHRoZSBJbnN0YW5jZS4nLFxuXHR9KVxuXHRwdWJsaWMgZmlyc3RSZXRyaWV2ZWRBdDogRGF0ZTtcblxuXHQvKipcblx0ICog44Ob44K544OIXG5cdCAqL1xuXHRASW5kZXgoeyB1bmlxdWU6IHRydWUgfSlcblx0QENvbHVtbigndmFyY2hhcicsIHtcblx0XHRsZW5ndGg6IDEyOCxcblx0XHRjb21tZW50OiAnVGhlIGhvc3Qgb2YgdGhlIEluc3RhbmNlLicsXG5cdH0pXG5cdHB1YmxpYyBob3N0OiBzdHJpbmc7XG5cblx0LyoqXG5cdCAqIOOCpOODs+OCueOCv+ODs+OCueOBruODpuODvOOCtuODvOaVsFxuXHQgKi9cblx0QENvbHVtbignaW50ZWdlcicsIHtcblx0XHRkZWZhdWx0OiAwLFxuXHRcdGNvbW1lbnQ6ICdUaGUgY291bnQgb2YgdGhlIHVzZXJzIG9mIHRoZSBJbnN0YW5jZS4nLFxuXHR9KVxuXHRwdWJsaWMgdXNlcnNDb3VudDogbnVtYmVyO1xuXG5cdC8qKlxuXHQgKiDjgqTjg7Pjgrnjgr/jg7Pjgrnjga7mipXnqL/mlbBcblx0ICovXG5cdEBDb2x1bW4oJ2ludGVnZXInLCB7XG5cdFx0ZGVmYXVsdDogMCxcblx0XHRjb21tZW50OiAnVGhlIGNvdW50IG9mIHRoZSBub3RlcyBvZiB0aGUgSW5zdGFuY2UuJyxcblx0fSlcblx0cHVibGljIG5vdGVzQ291bnQ6IG51bWJlcjtcblxuXHQvKipcblx0ICog44GT44Gu44Kk44Oz44K544K/44Oz44K544Gu44Om44O844K244O844GL44KJ44OV44Kp44Ot44O844GV44KM44Gm44GE44KL44CB6Ieq44Kk44Oz44K544K/44Oz44K544Gu44Om44O844K244O844Gu5pWwXG5cdCAqL1xuXHRAQ29sdW1uKCdpbnRlZ2VyJywge1xuXHRcdGRlZmF1bHQ6IDAsXG5cdH0pXG5cdHB1YmxpYyBmb2xsb3dpbmdDb3VudDogbnVtYmVyO1xuXG5cdC8qKlxuXHQgKiDjgZPjga7jgqTjg7Pjgrnjgr/jg7Pjgrnjga7jg6bjg7zjgrbjg7zjgpLjg5Xjgqnjg63jg7zjgZfjgabjgYTjgovjgIHoh6rjgqTjg7Pjgrnjgr/jg7Pjgrnjga7jg6bjg7zjgrbjg7zjga7mlbBcblx0ICovXG5cdEBDb2x1bW4oJ2ludGVnZXInLCB7XG5cdFx0ZGVmYXVsdDogMCxcblx0fSlcblx0cHVibGljIGZvbGxvd2Vyc0NvdW50OiBudW1iZXI7XG5cblx0LyoqXG5cdCAqIOebtOi/keOBruODquOCr+OCqOOCueODiOWPl+S/oeaXpeaZglxuXHQgKi9cblx0QENvbHVtbigndGltZXN0YW1wIHdpdGggdGltZSB6b25lJywge1xuXHRcdG51bGxhYmxlOiB0cnVlLFxuXHR9KVxuXHRwdWJsaWMgbGF0ZXN0UmVxdWVzdFJlY2VpdmVkQXQ6IERhdGUgfCBudWxsO1xuXG5cdC8qKlxuXHQgKiDjgZPjga7jgqTjg7Pjgrnjgr/jg7PjgrnjgajkuI3pgJrjgYvjganjgYbjgYtcblx0ICovXG5cdEBDb2x1bW4oJ2Jvb2xlYW4nLCB7XG5cdFx0ZGVmYXVsdDogZmFsc2UsXG5cdH0pXG5cdHB1YmxpYyBpc05vdFJlc3BvbmRpbmc6IGJvb2xlYW47XG5cblx0LyoqXG5cdCAqIOOBk+OBruOCpOODs+OCueOCv+ODs+OCueOBqOS4jemAmuOBq+OBquOBo+OBn+aXpeaZglxuXHQgKi9cblx0QENvbHVtbigndGltZXN0YW1wIHdpdGggdGltZSB6b25lJywge1xuXHRcdG51bGxhYmxlOiB0cnVlLFxuXHR9KVxuXHRwdWJsaWMgbm90UmVzcG9uZGluZ1NpbmNlOiBEYXRlIHwgbnVsbDtcblxuXHQvKipcblx0ICog44GT44Gu44Kk44Oz44K544K/44Oz44K544G444Gu6YWN5L+h54q25oWLXG5cdCAqL1xuXHRASW5kZXgoKVxuXHRAQ29sdW1uKCdlbnVtJywge1xuXHRcdGRlZmF1bHQ6ICdub25lJyxcblx0XHRlbnVtOiBbJ25vbmUnLCAnbWFudWFsbHlTdXNwZW5kZWQnLCAnZ29uZVN1c3BlbmRlZCcsICdhdXRvU3VzcGVuZGVkRm9yTm90UmVzcG9uZGluZyddLFxuXHR9KVxuXHRwdWJsaWMgc3VzcGVuc2lvblN0YXRlOiAnbm9uZScgfCAnbWFudWFsbHlTdXNwZW5kZWQnIHwgJ2dvbmVTdXNwZW5kZWQnIHwgJ2F1dG9TdXNwZW5kZWRGb3JOb3RSZXNwb25kaW5nJztcblxuXHRAQ29sdW1uKCd2YXJjaGFyJywge1xuXHRcdGxlbmd0aDogNjQsIG51bGxhYmxlOiB0cnVlLFxuXHRcdGNvbW1lbnQ6ICdUaGUgc29mdHdhcmUgb2YgdGhlIEluc3RhbmNlLicsXG5cdH0pXG5cdHB1YmxpYyBzb2Z0d2FyZU5hbWU6IHN0cmluZyB8IG51bGw7XG5cblx0QENvbHVtbigndmFyY2hhcicsIHtcblx0XHRsZW5ndGg6IDY0LCBudWxsYWJsZTogdHJ1ZSxcblx0fSlcblx0cHVibGljIHNvZnR3YXJlVmVyc2lvbjogc3RyaW5nIHwgbnVsbDtcblxuXHRAQ29sdW1uKCdib29sZWFuJywge1xuXHRcdG51bGxhYmxlOiB0cnVlLFxuXHR9KVxuXHRwdWJsaWMgb3BlblJlZ2lzdHJhdGlvbnM6IGJvb2xlYW4gfCBudWxsO1xuXG5cdEBDb2x1bW4oJ3ZhcmNoYXInLCB7XG5cdFx0bGVuZ3RoOiAyNTYsIG51bGxhYmxlOiB0cnVlLFxuXHR9KVxuXHRwdWJsaWMgbmFtZTogc3RyaW5nIHwgbnVsbDtcblxuXHRAQ29sdW1uKCd2YXJjaGFyJywge1xuXHRcdGxlbmd0aDogNDA5NiwgbnVsbGFibGU6IHRydWUsXG5cdH0pXG5cdHB1YmxpYyBkZXNjcmlwdGlvbjogc3RyaW5nIHwgbnVsbDtcblxuXHRAQ29sdW1uKCd2YXJjaGFyJywge1xuXHRcdGxlbmd0aDogMTI4LCBudWxsYWJsZTogdHJ1ZSxcblx0fSlcblx0cHVibGljIG1haW50YWluZXJOYW1lOiBzdHJpbmcgfCBudWxsO1xuXG5cdEBDb2x1bW4oJ3ZhcmNoYXInLCB7XG5cdFx0bGVuZ3RoOiAyNTYsIG51bGxhYmxlOiB0cnVlLFxuXHR9KVxuXHRwdWJsaWMgbWFpbnRhaW5lckVtYWlsOiBzdHJpbmcgfCBudWxsO1xuXG5cdEBDb2x1bW4oJ3ZhcmNoYXInLCB7XG5cdFx0bGVuZ3RoOiAyNTYsIG51bGxhYmxlOiB0cnVlLFxuXHR9KVxuXHRwdWJsaWMgaWNvblVybDogc3RyaW5nIHwgbnVsbDtcblxuXHRAQ29sdW1uKCd2YXJjaGFyJywge1xuXHRcdGxlbmd0aDogMjU2LCBudWxsYWJsZTogdHJ1ZSxcblx0fSlcblx0cHVibGljIGZhdmljb25Vcmw6IHN0cmluZyB8IG51bGw7XG5cblx0QENvbHVtbigndmFyY2hhcicsIHtcblx0XHRsZW5ndGg6IDY0LCBudWxsYWJsZTogdHJ1ZSxcblx0fSlcblx0cHVibGljIHRoZW1lQ29sb3I6IHN0cmluZyB8IG51bGw7XG5cblx0QENvbHVtbigndGltZXN0YW1wIHdpdGggdGltZSB6b25lJywge1xuXHRcdG51bGxhYmxlOiB0cnVlLFxuXHR9KVxuXHRwdWJsaWMgaW5mb1VwZGF0ZWRBdDogRGF0ZSB8IG51bGw7XG5cblx0QENvbHVtbigndmFyY2hhcicsIHtcblx0XHRsZW5ndGg6IDE2Mzg0LCBkZWZhdWx0OiAnJyxcblx0fSlcblx0cHVibGljIG1vZGVyYXRpb25Ob3RlOiBzdHJpbmc7XG59XG4iXSwibmFtZXMiOlsiRW50aXR5IiwiUHJpbWFyeUNvbHVtbiIsIkluZGV4IiwiQ29sdW1uIiwiaWQiLCJNaUluc3RhbmNlIiwiZmlyc3RSZXRyaWV2ZWRBdCIsImhvc3QiLCJ1c2Vyc0NvdW50Iiwibm90ZXNDb3VudCIsImZvbGxvd2luZ0NvdW50IiwiZm9sbG93ZXJzQ291bnQiLCJsYXRlc3RSZXF1ZXN0UmVjZWl2ZWRBdCIsImlzTm90UmVzcG9uZGluZyIsIm5vdFJlc3BvbmRpbmdTaW5jZSIsInN1c3BlbnNpb25TdGF0ZSIsInNvZnR3YXJlTmFtZSIsInNvZnR3YXJlVmVyc2lvbiIsIm9wZW5SZWdpc3RyYXRpb25zIiwibmFtZSIsImRlc2NyaXB0aW9uIiwibWFpbnRhaW5lck5hbWUiLCJtYWludGFpbmVyRW1haWwiLCJpY29uVXJsIiwiZmF2aWNvblVybCIsInRoZW1lQ29sb3IiLCJpbmZvVXBkYXRlZEF0IiwibW9kZXJhdGlvbk5vdGUiLCJjb21tZW50IiwidW5pcXVlIiwibGVuZ3RoIiwiZGVmYXVsdCIsIm51bGxhYmxlIiwiZW51bSJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBU0EsTUFBTSxFQUFFQyxhQUFhLEVBQUVDLEtBQUssRUFBRUMsTUFBTSxRQUFRLFVBQVU7QUFDL0QsU0FBU0MsRUFBRSxRQUFRLGVBQWU7QUFHbEMsT0FBTyxNQUFNQztJQUVMRCxHQUFXO0lBRWxCOztFQUVDLEdBQ0QsQUFJT0UsaUJBQXVCO0lBRTlCOztFQUVDLEdBQ0QsQUFLT0MsS0FBYTtJQUVwQjs7RUFFQyxHQUNELEFBSU9DLFdBQW1CO0lBRTFCOztFQUVDLEdBQ0QsQUFJT0MsV0FBbUI7SUFFMUI7O0VBRUMsR0FDRCxBQUdPQyxlQUF1QjtJQUU5Qjs7RUFFQyxHQUNELEFBR09DLGVBQXVCO0lBRTlCOztFQUVDLEdBQ0QsQUFHT0Msd0JBQXFDO0lBRTVDOztFQUVDLEdBQ0QsQUFHT0MsZ0JBQXlCO0lBRWhDOztFQUVDLEdBQ0QsQUFHT0MsbUJBQWdDO0lBRXZDOztFQUVDLEdBQ0QsQUFLT0MsZ0JBQWtHO0lBTWxHQyxhQUE0QjtJQUs1QkMsZ0JBQStCO0lBSy9CQyxrQkFBa0M7SUFLbENDLEtBQW9CO0lBS3BCQyxZQUEyQjtJQUszQkMsZUFBOEI7SUFLOUJDLGdCQUErQjtJQUsvQkMsUUFBdUI7SUFLdkJDLFdBQTBCO0lBSzFCQyxXQUEwQjtJQUsxQkMsY0FBMkI7SUFLM0JDLGVBQXVCO0FBQy9COzs7Ozs7OztRQTlJRUMsU0FBUzs7Ozs7O1FBT0RDLFFBQVE7OztRQUVoQkMsUUFBUTtRQUNSRixTQUFTOzs7Ozs7UUFRVEcsU0FBUztRQUNUSCxTQUFTOzs7Ozs7UUFRVEcsU0FBUztRQUNUSCxTQUFTOzs7Ozs7UUFRVEcsU0FBUzs7Ozs7O1FBUVRBLFNBQVM7Ozs7OztRQVFUQyxVQUFVOzs7Ozs7UUFRVkQsU0FBUzs7Ozs7O1FBUVRDLFVBQVU7Ozs7Ozs7UUFTVkQsU0FBUztRQUNURSxNQUFNO1lBQUM7WUFBUTtZQUFxQjtZQUFpQjtTQUFnQzs7Ozs7O1FBS3JGSCxRQUFRO1FBQUlFLFVBQVU7UUFDdEJKLFNBQVM7Ozs7OztRQUtURSxRQUFRO1FBQUlFLFVBQVU7Ozs7OztRQUt0QkEsVUFBVTs7Ozs7O1FBS1ZGLFFBQVE7UUFBS0UsVUFBVTs7Ozs7O1FBS3ZCRixRQUFRO1FBQU1FLFVBQVU7Ozs7OztRQUt4QkYsUUFBUTtRQUFLRSxVQUFVOzs7Ozs7UUFLdkJGLFFBQVE7UUFBS0UsVUFBVTs7Ozs7O1FBS3ZCRixRQUFRO1FBQUtFLFVBQVU7Ozs7OztRQUt2QkYsUUFBUTtRQUFLRSxVQUFVOzs7Ozs7UUFLdkJGLFFBQVE7UUFBSUUsVUFBVTs7Ozs7O1FBS3RCQSxVQUFVOzs7Ozs7UUFLVkYsUUFBUTtRQUFPQyxTQUFTIn0=