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
 */ import { Column, Entity, Index, PrimaryColumn } from "typeorm";
import { id } from "./util/id.js";
export const systemWebhookEventTypes = [
    // ユーザからの通報を受けたとき
    'abuseReport',
    // 通報を処理したとき
    'abuseReportResolved',
    // ユーザが作成された時
    'userCreated',
    // モデレータが一定期間不在である警告
    'inactiveModeratorsWarning',
    // モデレータが一定期間不在のためシステムにより招待制へと変更された
    'inactiveModeratorsInvitationOnlyChanged'
];
export class MiSystemWebhook {
    id;
    /**
	 * 有効かどうか.
	 */ isActive;
    /**
	 * 更新日時.
	 */ updatedAt;
    /**
	 * 最後に送信された日時.
	 */ latestSentAt;
    /**
	 * 最後に送信されたステータスコード
	 */ latestStatus;
    /**
	 * 通知設定名.
	 */ name;
    /**
	 * イベント種別.
	 */ on;
    /**
	 * Webhook送信先のURL.
	 */ url;
    /**
	 * Webhook検証用の値.
	 */ secret;
    static deserialize(obj) {
        return {
            ...obj,
            updatedAt: new Date(obj.updatedAt),
            latestSentAt: obj.latestSentAt ? new Date(obj.latestSentAt) : null
        };
    }
}
_ts_decorate([
    PrimaryColumn(id()),
    _ts_metadata("design:type", String)
], MiSystemWebhook.prototype, "id", void 0);
_ts_decorate([
    Index('IDX_system_webhook_isActive', {
        synchronize: false
    }),
    Column('boolean', {
        default: true
    }),
    _ts_metadata("design:type", Boolean)
], MiSystemWebhook.prototype, "isActive", void 0);
_ts_decorate([
    Column('timestamp with time zone', {
        default: ()=>'CURRENT_TIMESTAMP'
    }),
    _ts_metadata("design:type", typeof Date === "undefined" ? Object : Date)
], MiSystemWebhook.prototype, "updatedAt", void 0);
_ts_decorate([
    Column('timestamp with time zone', {
        nullable: true
    }),
    _ts_metadata("design:type", Object)
], MiSystemWebhook.prototype, "latestSentAt", void 0);
_ts_decorate([
    Column('integer', {
        nullable: true
    }),
    _ts_metadata("design:type", Object)
], MiSystemWebhook.prototype, "latestStatus", void 0);
_ts_decorate([
    Column('varchar', {
        length: 255
    }),
    _ts_metadata("design:type", String)
], MiSystemWebhook.prototype, "name", void 0);
_ts_decorate([
    Index('IDX_system_webhook_on', {
        synchronize: false
    }),
    Column('varchar', {
        length: 128,
        array: true,
        default: '{}'
    }),
    _ts_metadata("design:type", Array)
], MiSystemWebhook.prototype, "on", void 0);
_ts_decorate([
    Column('varchar', {
        length: 1024
    }),
    _ts_metadata("design:type", String)
], MiSystemWebhook.prototype, "url", void 0);
_ts_decorate([
    Column('varchar', {
        length: 1024
    }),
    _ts_metadata("design:type", String)
], MiSystemWebhook.prototype, "secret", void 0);
MiSystemWebhook = _ts_decorate([
    Entity('system_webhook')
], MiSystemWebhook);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9tb2RlbHMvU3lzdGVtV2ViaG9vay50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgQ29sdW1uLCBFbnRpdHksIEluZGV4LCBQcmltYXJ5Q29sdW1uIH0gZnJvbSAndHlwZW9ybSc7XG5pbXBvcnQgeyBTZXJpYWxpemVkIH0gZnJvbSAnQC90eXBlcy5qcyc7XG5pbXBvcnQgeyBpZCB9IGZyb20gJy4vdXRpbC9pZC5qcyc7XG5cbmV4cG9ydCBjb25zdCBzeXN0ZW1XZWJob29rRXZlbnRUeXBlcyA9IFtcblx0Ly8g44Om44O844K244GL44KJ44Gu6YCa5aCx44KS5Y+X44GR44Gf44Go44GNXG5cdCdhYnVzZVJlcG9ydCcsXG5cdC8vIOmAmuWgseOCkuWHpueQhuOBl+OBn+OBqOOBjVxuXHQnYWJ1c2VSZXBvcnRSZXNvbHZlZCcsXG5cdC8vIOODpuODvOOCtuOBjOS9nOaIkOOBleOCjOOBn+aZglxuXHQndXNlckNyZWF0ZWQnLFxuXHQvLyDjg6Ljg4fjg6zjg7zjgr/jgYzkuIDlrprmnJ/plpPkuI3lnKjjgafjgYLjgovorablkYpcblx0J2luYWN0aXZlTW9kZXJhdG9yc1dhcm5pbmcnLFxuXHQvLyDjg6Ljg4fjg6zjg7zjgr/jgYzkuIDlrprmnJ/plpPkuI3lnKjjga7jgZ/jgoHjgrfjgrnjg4bjg6Djgavjgojjgormi5vlvoXliLbjgbjjgajlpInmm7TjgZXjgozjgZ9cblx0J2luYWN0aXZlTW9kZXJhdG9yc0ludml0YXRpb25Pbmx5Q2hhbmdlZCcsXG5dIGFzIGNvbnN0O1xuZXhwb3J0IHR5cGUgU3lzdGVtV2ViaG9va0V2ZW50VHlwZSA9IHR5cGVvZiBzeXN0ZW1XZWJob29rRXZlbnRUeXBlc1tudW1iZXJdO1xuXG5ARW50aXR5KCdzeXN0ZW1fd2ViaG9vaycpXG5leHBvcnQgY2xhc3MgTWlTeXN0ZW1XZWJob29rIHtcblx0QFByaW1hcnlDb2x1bW4oaWQoKSlcblx0cHVibGljIGlkOiBzdHJpbmc7XG5cblx0LyoqXG5cdCAqIOacieWKueOBi+OBqeOBhuOBiy5cblx0ICovXG5cdEBJbmRleCgnSURYX3N5c3RlbV93ZWJob29rX2lzQWN0aXZlJywgeyBzeW5jaHJvbml6ZTogZmFsc2UgfSlcblx0QENvbHVtbignYm9vbGVhbicsIHtcblx0XHRkZWZhdWx0OiB0cnVlLFxuXHR9KVxuXHRwdWJsaWMgaXNBY3RpdmU6IGJvb2xlYW47XG5cblx0LyoqXG5cdCAqIOabtOaWsOaXpeaZgi5cblx0ICovXG5cdEBDb2x1bW4oJ3RpbWVzdGFtcCB3aXRoIHRpbWUgem9uZScsIHtcblx0XHRkZWZhdWx0OiAoKSA9PiAnQ1VSUkVOVF9USU1FU1RBTVAnLFxuXHR9KVxuXHRwdWJsaWMgdXBkYXRlZEF0OiBEYXRlO1xuXG5cdC8qKlxuXHQgKiDmnIDlvozjgavpgIHkv6HjgZXjgozjgZ/ml6XmmYIuXG5cdCAqL1xuXHRAQ29sdW1uKCd0aW1lc3RhbXAgd2l0aCB0aW1lIHpvbmUnLCB7XG5cdFx0bnVsbGFibGU6IHRydWUsXG5cdH0pXG5cdHB1YmxpYyBsYXRlc3RTZW50QXQ6IERhdGUgfCBudWxsO1xuXG5cdC8qKlxuXHQgKiDmnIDlvozjgavpgIHkv6HjgZXjgozjgZ/jgrnjg4bjg7zjgr/jgrnjgrPjg7zjg4lcblx0ICovXG5cdEBDb2x1bW4oJ2ludGVnZXInLCB7XG5cdFx0bnVsbGFibGU6IHRydWUsXG5cdH0pXG5cdHB1YmxpYyBsYXRlc3RTdGF0dXM6IG51bWJlciB8IG51bGw7XG5cblx0LyoqXG5cdCAqIOmAmuefpeioreWumuWQjS5cblx0ICovXG5cdEBDb2x1bW4oJ3ZhcmNoYXInLCB7XG5cdFx0bGVuZ3RoOiAyNTUsXG5cdH0pXG5cdHB1YmxpYyBuYW1lOiBzdHJpbmc7XG5cblx0LyoqXG5cdCAqIOOCpOODmeODs+ODiOeoruWIpS5cblx0ICovXG5cdEBJbmRleCgnSURYX3N5c3RlbV93ZWJob29rX29uJywgeyBzeW5jaHJvbml6ZTogZmFsc2UgfSlcblx0QENvbHVtbigndmFyY2hhcicsIHtcblx0XHRsZW5ndGg6IDEyOCxcblx0XHRhcnJheTogdHJ1ZSxcblx0XHRkZWZhdWx0OiAne30nLFxuXHR9KVxuXHRwdWJsaWMgb246IFN5c3RlbVdlYmhvb2tFdmVudFR5cGVbXTtcblxuXHQvKipcblx0ICogV2ViaG9va+mAgeS/oeWFiOOBrlVSTC5cblx0ICovXG5cdEBDb2x1bW4oJ3ZhcmNoYXInLCB7XG5cdFx0bGVuZ3RoOiAxMDI0LFxuXHR9KVxuXHRwdWJsaWMgdXJsOiBzdHJpbmc7XG5cblx0LyoqXG5cdCAqIFdlYmhvb2vmpJzoqLznlKjjga7lgKQuXG5cdCAqL1xuXHRAQ29sdW1uKCd2YXJjaGFyJywge1xuXHRcdGxlbmd0aDogMTAyNCxcblx0fSlcblx0cHVibGljIHNlY3JldDogc3RyaW5nO1xuXG5cdHN0YXRpYyBkZXNlcmlhbGl6ZShvYmo6IFNlcmlhbGl6ZWQ8TWlTeXN0ZW1XZWJob29rPik6IE1pU3lzdGVtV2ViaG9vayB7XG5cdFx0cmV0dXJuIHtcblx0XHRcdC4uLm9iaixcblx0XHRcdHVwZGF0ZWRBdDogbmV3IERhdGUob2JqLnVwZGF0ZWRBdCksXG5cdFx0XHRsYXRlc3RTZW50QXQ6IG9iai5sYXRlc3RTZW50QXQgPyBuZXcgRGF0ZShvYmoubGF0ZXN0U2VudEF0KSA6IG51bGwsXG5cdFx0fTtcblx0fVxufVxuIl0sIm5hbWVzIjpbIkNvbHVtbiIsIkVudGl0eSIsIkluZGV4IiwiUHJpbWFyeUNvbHVtbiIsImlkIiwic3lzdGVtV2ViaG9va0V2ZW50VHlwZXMiLCJNaVN5c3RlbVdlYmhvb2siLCJpc0FjdGl2ZSIsInVwZGF0ZWRBdCIsImxhdGVzdFNlbnRBdCIsImxhdGVzdFN0YXR1cyIsIm5hbWUiLCJvbiIsInVybCIsInNlY3JldCIsImRlc2VyaWFsaXplIiwib2JqIiwiRGF0ZSIsInN5bmNocm9uaXplIiwiZGVmYXVsdCIsIm51bGxhYmxlIiwibGVuZ3RoIiwiYXJyYXkiXSwibWFwcGluZ3MiOiI7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLE1BQU0sRUFBRUMsTUFBTSxFQUFFQyxLQUFLLEVBQUVDLGFBQWEsUUFBUSxVQUFVO0FBRS9ELFNBQVNDLEVBQUUsUUFBUSxlQUFlO0FBRWxDLE9BQU8sTUFBTUMsMEJBQTBCO0lBQ3RDLGlCQUFpQjtJQUNqQjtJQUNBLFlBQVk7SUFDWjtJQUNBLGFBQWE7SUFDYjtJQUNBLG9CQUFvQjtJQUNwQjtJQUNBLG1DQUFtQztJQUNuQztDQUNBLENBQVU7QUFJWCxPQUFPLE1BQU1DO0lBRUxGLEdBQVc7SUFFbEI7O0VBRUMsR0FDRCxBQUlPRyxTQUFrQjtJQUV6Qjs7RUFFQyxHQUNELEFBR09DLFVBQWdCO0lBRXZCOztFQUVDLEdBQ0QsQUFHT0MsYUFBMEI7SUFFakM7O0VBRUMsR0FDRCxBQUdPQyxhQUE0QjtJQUVuQzs7RUFFQyxHQUNELEFBR09DLEtBQWE7SUFFcEI7O0VBRUMsR0FDRCxBQU1PQyxHQUE2QjtJQUVwQzs7RUFFQyxHQUNELEFBR09DLElBQVk7SUFFbkI7O0VBRUMsR0FDRCxBQUdPQyxPQUFlO0lBRXRCLE9BQU9DLFlBQVlDLEdBQWdDLEVBQW1CO1FBQ3JFLE9BQU87WUFDTixHQUFHQSxHQUFHO1lBQ05SLFdBQVcsSUFBSVMsS0FBS0QsSUFBSVIsU0FBUztZQUNqQ0MsY0FBY08sSUFBSVAsWUFBWSxHQUFHLElBQUlRLEtBQUtELElBQUlQLFlBQVksSUFBSTtRQUMvRDtJQUNEO0FBQ0Q7Ozs7Ozs7UUF4RXlDUyxhQUFhOzs7UUFFcERDLFNBQVM7Ozs7OztRQVFUQSxTQUFTLElBQU07Ozs7OztRQVFmQyxVQUFVOzs7Ozs7UUFRVkEsVUFBVTs7Ozs7O1FBUVZDLFFBQVE7Ozs7OztRQU95QkgsYUFBYTs7O1FBRTlDRyxRQUFRO1FBQ1JDLE9BQU87UUFDUEgsU0FBUzs7Ozs7O1FBUVRFLFFBQVE7Ozs7OztRQVFSQSxRQUFRIn0=