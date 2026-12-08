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
 */ import { Entity, Column, PrimaryColumn } from "typeorm";
import { id } from "./util/id.js";
export class MiRole {
    id;
    updatedAt;
    lastUsedAt;
    name;
    description;
    color;
    iconUrl;
    target;
    condFormula;
    isPublic;
    // trueの場合ユーザー名の横にバッジとして表示
    asBadge;
    isModerator;
    isAdministrator;
    isExplorable;
    preserveAssignmentOnMoveAccount;
    canEditMembersByModerator;
    // UIに表示する際の並び順用(大きいほど先頭)
    displayOrder;
    policies;
}
_ts_decorate([
    PrimaryColumn(id()),
    _ts_metadata("design:type", String)
], MiRole.prototype, "id", void 0);
_ts_decorate([
    Column('timestamp with time zone', {
        comment: 'The updated date of the Role.'
    }),
    _ts_metadata("design:type", typeof Date === "undefined" ? Object : Date)
], MiRole.prototype, "updatedAt", void 0);
_ts_decorate([
    Column('timestamp with time zone', {
        comment: 'The last used date of the Role.'
    }),
    _ts_metadata("design:type", typeof Date === "undefined" ? Object : Date)
], MiRole.prototype, "lastUsedAt", void 0);
_ts_decorate([
    Column('varchar', {
        length: 256
    }),
    _ts_metadata("design:type", String)
], MiRole.prototype, "name", void 0);
_ts_decorate([
    Column('varchar', {
        length: 1024
    }),
    _ts_metadata("design:type", String)
], MiRole.prototype, "description", void 0);
_ts_decorate([
    Column('varchar', {
        length: 256,
        nullable: true
    }),
    _ts_metadata("design:type", Object)
], MiRole.prototype, "color", void 0);
_ts_decorate([
    Column('varchar', {
        length: 512,
        nullable: true
    }),
    _ts_metadata("design:type", Object)
], MiRole.prototype, "iconUrl", void 0);
_ts_decorate([
    Column('enum', {
        enum: [
            'manual',
            'conditional'
        ],
        default: 'manual'
    }),
    _ts_metadata("design:type", String)
], MiRole.prototype, "target", void 0);
_ts_decorate([
    Column('jsonb', {
        default: {}
    }),
    _ts_metadata("design:type", typeof RoleCondFormulaValue === "undefined" ? Object : RoleCondFormulaValue)
], MiRole.prototype, "condFormula", void 0);
_ts_decorate([
    Column('boolean', {
        default: false
    }),
    _ts_metadata("design:type", Boolean)
], MiRole.prototype, "isPublic", void 0);
_ts_decorate([
    Column('boolean', {
        default: false
    }),
    _ts_metadata("design:type", Boolean)
], MiRole.prototype, "asBadge", void 0);
_ts_decorate([
    Column('boolean', {
        default: false
    }),
    _ts_metadata("design:type", Boolean)
], MiRole.prototype, "isModerator", void 0);
_ts_decorate([
    Column('boolean', {
        default: false
    }),
    _ts_metadata("design:type", Boolean)
], MiRole.prototype, "isAdministrator", void 0);
_ts_decorate([
    Column('boolean', {
        default: false
    }),
    _ts_metadata("design:type", Boolean)
], MiRole.prototype, "isExplorable", void 0);
_ts_decorate([
    Column('boolean', {
        default: false
    }),
    _ts_metadata("design:type", Boolean)
], MiRole.prototype, "preserveAssignmentOnMoveAccount", void 0);
_ts_decorate([
    Column('boolean', {
        default: false
    }),
    _ts_metadata("design:type", Boolean)
], MiRole.prototype, "canEditMembersByModerator", void 0);
_ts_decorate([
    Column('integer', {
        default: 0
    }),
    _ts_metadata("design:type", Number)
], MiRole.prototype, "displayOrder", void 0);
_ts_decorate([
    Column('jsonb', {
        default: {}
    }),
    _ts_metadata("design:type", typeof Record === "undefined" ? Object : Record)
], MiRole.prototype, "policies", void 0);
MiRole = _ts_decorate([
    Entity('role')
], MiRole);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9tb2RlbHMvUm9sZS50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgRW50aXR5LCBDb2x1bW4sIFByaW1hcnlDb2x1bW4gfSBmcm9tICd0eXBlb3JtJztcbmltcG9ydCB7IGlkIH0gZnJvbSAnLi91dGlsL2lkLmpzJztcblxuLyoqXG4gKiDvvZ7jgYvjgaTvvZ5cbiAqIOikh+aVsOOBruadoeS7tuOCkuWQjOaZguOBq+a6gOOBn+OBmeWgtOWQiOOBruOBv+aIkOeri+OBqOOBmeOCi1xuICovXG50eXBlIENvbmRGb3JtdWxhVmFsdWVBbmQgPSB7XG5cdHR5cGU6ICdhbmQnO1xuXHR2YWx1ZXM6IFJvbGVDb25kRm9ybXVsYVZhbHVlW107XG59O1xuXG4vKipcbiAqIO+9nuOBvuOBn+OBr++9nlxuICog6KSH5pWw44Gu5p2h5Lu244Gu44GG44Gh44CB44GE44Ga44KM44GL44KS5rqA44Gf44GZ5aC05ZCI44Gu44G/5oiQ56uL44Go44GZ44KLXG4gKi9cbnR5cGUgQ29uZEZvcm11bGFWYWx1ZU9yID0ge1xuXHR0eXBlOiAnb3InO1xuXHR2YWx1ZXM6IFJvbGVDb25kRm9ybXVsYVZhbHVlW107XG59O1xuXG4vKipcbiAqIO+9nuOBp+OBr+OBquOBhFxuICog5p2h5Lu244KS5rqA44Gf44GV44Gq44GE5aC05ZCI44Gu44G/5oiQ56uL44Go44GZ44KLXG4gKi9cbnR5cGUgQ29uZEZvcm11bGFWYWx1ZU5vdCA9IHtcblx0dHlwZTogJ25vdCc7XG5cdHZhbHVlOiBSb2xlQ29uZEZvcm11bGFWYWx1ZTtcbn07XG5cbi8qKlxuICog44Ot44O844Kr44Or44Om44O844K244O844Gu44G/5oiQ56uL44Go44GZ44KLXG4gKi9cbnR5cGUgQ29uZEZvcm11bGFWYWx1ZUlzTG9jYWwgPSB7XG5cdHR5cGU6ICdpc0xvY2FsJztcbn07XG5cbi8qKlxuICog44Oq44Oi44O844OI44Om44O844K244O844Gu44G/5oiQ56uL44Go44GZ44KLXG4gKi9cbnR5cGUgQ29uZEZvcm11bGFWYWx1ZUlzUmVtb3RlID0ge1xuXHR0eXBlOiAnaXNSZW1vdGUnO1xufTtcblxuLyoqXG4gKiDml6LjgavmjIflrprjga7jg57jg4vjg6XjgqLjg6vjg63jg7zjg6vjgavjgqLjgrXjgqTjg7PjgZXjgozjgabjgYTjgovloLTlkIjjga7jgb/miJDnq4vjgajjgZnjgotcbiAqL1xudHlwZSBDb25kRm9ybXVsYVZhbHVlUm9sZUFzc2lnbmVkVG8gPSB7XG5cdHR5cGU6ICdyb2xlQXNzaWduZWRUbyc7XG5cdHJvbGVJZDogc3RyaW5nO1xufTtcblxuLyoqXG4gKiDjgrXjgrnjg5rjg7Pjg4nmuIjjgb/jgqLjgqvjgqbjg7Pjg4jjga7loLTlkIjjga7jgb/miJDnq4vjgajjgZnjgotcbiAqL1xudHlwZSBDb25kRm9ybXVsYVZhbHVlSXNTdXNwZW5kZWQgPSB7XG5cdHR5cGU6ICdpc1N1c3BlbmRlZCc7XG59O1xuXG4vKipcbiAqIOmNteOCouOCq+OCpuODs+ODiOOBruWgtOWQiOOBruOBv+aIkOeri+OBqOOBmeOCi1xuICovXG50eXBlIENvbmRGb3JtdWxhVmFsdWVJc0xvY2tlZCA9IHtcblx0dHlwZTogJ2lzTG9ja2VkJztcbn07XG5cbi8qKlxuICogYm9044Ki44Kr44Km44Oz44OI44Gu5aC05ZCI44Gu44G/5oiQ56uL44Go44GZ44KLXG4gKi9cbnR5cGUgQ29uZEZvcm11bGFWYWx1ZUlzQm90ID0ge1xuXHR0eXBlOiAnaXNCb3QnO1xufTtcblxuLyoqXG4gKiDnjKvjgqLjgqvjgqbjg7Pjg4jjga7loLTlkIjjga7jgb/miJDnq4vjgajjgZnjgotcbiAqL1xudHlwZSBDb25kRm9ybXVsYVZhbHVlSXNDYXQgPSB7XG5cdHR5cGU6ICdpc0NhdCc7XG59O1xuXG4vKipcbiAqIOOAjOODpuODvOOCtuOCkuimi+OBpOOBkeOChOOBmeOBj+OBmeOCi+OAjeOBjOacieWKueOBquOCouOCq+OCpuODs+ODiOOBruWgtOWQiOOBruOBv+aIkOeri+OBqOOBmeOCi1xuICovXG50eXBlIENvbmRGb3JtdWxhVmFsdWVJc0V4cGxvcmFibGUgPSB7XG5cdHR5cGU6ICdpc0V4cGxvcmFibGUnO1xufTtcblxuLyoqXG4gKiDjg6bjg7zjgrbjgYzkvZzmiJDjgZXjgozjgabjgYvjgonmjIflrprmnJ/plpPntYzpgY7jgZfjgZ/loLTlkIjjga7jgb/miJDnq4vjgajjgZnjgotcbiAqL1xudHlwZSBDb25kRm9ybXVsYVZhbHVlQ3JlYXRlZExlc3NUaGFuID0ge1xuXHR0eXBlOiAnY3JlYXRlZExlc3NUaGFuJztcblx0c2VjOiBudW1iZXI7XG59O1xuXG4vKipcbiAqIOODpuODvOOCtuOBjOS9nOaIkOOBleOCjOOBpuOBi+OCieaMh+Wumuacn+mWk+e1jOOBo+OBpuOBhOOBquOBhOWgtOWQiOOBruOBv+aIkOeri+OBqOOBmeOCi1xuICovXG50eXBlIENvbmRGb3JtdWxhVmFsdWVDcmVhdGVkTW9yZVRoYW4gPSB7XG5cdHR5cGU6ICdjcmVhdGVkTW9yZVRoYW4nO1xuXHRzZWM6IG51bWJlcjtcbn07XG5cbi8qKlxuICog44OV44Kp44Ot44Ov44O85pWw44GM5oyH5a6a5YCk5Lul5LiL44Gu5aC05ZCI44Gu44G/5oiQ56uL44Go44GZ44KLXG4gKi9cbnR5cGUgQ29uZEZvcm11bGFWYWx1ZUZvbGxvd2Vyc0xlc3NUaGFuT3JFcSA9IHtcblx0dHlwZTogJ2ZvbGxvd2Vyc0xlc3NUaGFuT3JFcSc7XG5cdHZhbHVlOiBudW1iZXI7XG59O1xuXG4vKipcbiAqIOODleOCqeODreODr+ODvOaVsOOBjOaMh+WumuWApOS7peS4iuOBruWgtOWQiOOBruOBv+aIkOeri+OBqOOBmeOCi1xuICovXG50eXBlIENvbmRGb3JtdWxhVmFsdWVGb2xsb3dlcnNNb3JlVGhhbk9yRXEgPSB7XG5cdHR5cGU6ICdmb2xsb3dlcnNNb3JlVGhhbk9yRXEnO1xuXHR2YWx1ZTogbnVtYmVyO1xufTtcblxuLyoqXG4gKiDjg5Xjgqnjg63jg7zmlbDjgYzmjIflrprlgKTku6XkuIvjga7loLTlkIjjga7jgb/miJDnq4vjgajjgZnjgotcbiAqL1xudHlwZSBDb25kRm9ybXVsYVZhbHVlRm9sbG93aW5nTGVzc1RoYW5PckVxID0ge1xuXHR0eXBlOiAnZm9sbG93aW5nTGVzc1RoYW5PckVxJztcblx0dmFsdWU6IG51bWJlcjtcbn07XG5cbi8qKlxuICog44OV44Kp44Ot44O85pWw44GM5oyH5a6a5YCk5Lul5LiK44Gu5aC05ZCI44Gu44G/5oiQ56uL44Go44GZ44KLXG4gKi9cbnR5cGUgQ29uZEZvcm11bGFWYWx1ZUZvbGxvd2luZ01vcmVUaGFuT3JFcSA9IHtcblx0dHlwZTogJ2ZvbGxvd2luZ01vcmVUaGFuT3JFcSc7XG5cdHZhbHVlOiBudW1iZXI7XG59O1xuXG4vKipcbiAqIOaKleeov+aVsOOBjOaMh+WumuWApOS7peS4i+OBruWgtOWQiOOBruOBv+aIkOeri+OBqOOBmeOCi1xuICovXG50eXBlIENvbmRGb3JtdWxhVmFsdWVOb3Rlc0xlc3NUaGFuT3JFcSA9IHtcblx0dHlwZTogJ25vdGVzTGVzc1RoYW5PckVxJztcblx0dmFsdWU6IG51bWJlcjtcbn07XG5cbi8qKlxuICog5oqV56i/5pWw44GM5oyH5a6a5YCk5Lul5LiK44Gu5aC05ZCI44Gu44G/5oiQ56uL44Go44GZ44KLXG4gKi9cbnR5cGUgQ29uZEZvcm11bGFWYWx1ZU5vdGVzTW9yZVRoYW5PckVxID0ge1xuXHR0eXBlOiAnbm90ZXNNb3JlVGhhbk9yRXEnO1xuXHR2YWx1ZTogbnVtYmVyO1xufTtcblxuZXhwb3J0IHR5cGUgUm9sZUNvbmRGb3JtdWxhVmFsdWUgPSB7IGlkOiBzdHJpbmcgfSAmIChcblx0Q29uZEZvcm11bGFWYWx1ZUFuZCB8XG5cdENvbmRGb3JtdWxhVmFsdWVPciB8XG5cdENvbmRGb3JtdWxhVmFsdWVOb3QgfFxuXHRDb25kRm9ybXVsYVZhbHVlSXNMb2NhbCB8XG5cdENvbmRGb3JtdWxhVmFsdWVJc1JlbW90ZSB8XG5cdENvbmRGb3JtdWxhVmFsdWVJc1N1c3BlbmRlZCB8XG5cdENvbmRGb3JtdWxhVmFsdWVJc0xvY2tlZCB8XG5cdENvbmRGb3JtdWxhVmFsdWVJc0JvdCB8XG5cdENvbmRGb3JtdWxhVmFsdWVJc0NhdCB8XG5cdENvbmRGb3JtdWxhVmFsdWVJc0V4cGxvcmFibGUgfFxuXHRDb25kRm9ybXVsYVZhbHVlUm9sZUFzc2lnbmVkVG8gfFxuXHRDb25kRm9ybXVsYVZhbHVlQ3JlYXRlZExlc3NUaGFuIHxcblx0Q29uZEZvcm11bGFWYWx1ZUNyZWF0ZWRNb3JlVGhhbiB8XG5cdENvbmRGb3JtdWxhVmFsdWVGb2xsb3dlcnNMZXNzVGhhbk9yRXEgfFxuXHRDb25kRm9ybXVsYVZhbHVlRm9sbG93ZXJzTW9yZVRoYW5PckVxIHxcblx0Q29uZEZvcm11bGFWYWx1ZUZvbGxvd2luZ0xlc3NUaGFuT3JFcSB8XG5cdENvbmRGb3JtdWxhVmFsdWVGb2xsb3dpbmdNb3JlVGhhbk9yRXEgfFxuXHRDb25kRm9ybXVsYVZhbHVlTm90ZXNMZXNzVGhhbk9yRXEgfFxuXHRDb25kRm9ybXVsYVZhbHVlTm90ZXNNb3JlVGhhbk9yRXFcbik7XG5cbkBFbnRpdHkoJ3JvbGUnKVxuZXhwb3J0IGNsYXNzIE1pUm9sZSB7XG5cdEBQcmltYXJ5Q29sdW1uKGlkKCkpXG5cdHB1YmxpYyBpZDogc3RyaW5nO1xuXG5cdEBDb2x1bW4oJ3RpbWVzdGFtcCB3aXRoIHRpbWUgem9uZScsIHtcblx0XHRjb21tZW50OiAnVGhlIHVwZGF0ZWQgZGF0ZSBvZiB0aGUgUm9sZS4nLFxuXHR9KVxuXHRwdWJsaWMgdXBkYXRlZEF0OiBEYXRlO1xuXG5cdEBDb2x1bW4oJ3RpbWVzdGFtcCB3aXRoIHRpbWUgem9uZScsIHtcblx0XHRjb21tZW50OiAnVGhlIGxhc3QgdXNlZCBkYXRlIG9mIHRoZSBSb2xlLicsXG5cdH0pXG5cdHB1YmxpYyBsYXN0VXNlZEF0OiBEYXRlO1xuXG5cdEBDb2x1bW4oJ3ZhcmNoYXInLCB7XG5cdFx0bGVuZ3RoOiAyNTYsXG5cdH0pXG5cdHB1YmxpYyBuYW1lOiBzdHJpbmc7XG5cblx0QENvbHVtbigndmFyY2hhcicsIHtcblx0XHRsZW5ndGg6IDEwMjQsXG5cdH0pXG5cdHB1YmxpYyBkZXNjcmlwdGlvbjogc3RyaW5nO1xuXG5cdEBDb2x1bW4oJ3ZhcmNoYXInLCB7XG5cdFx0bGVuZ3RoOiAyNTYsIG51bGxhYmxlOiB0cnVlLFxuXHR9KVxuXHRwdWJsaWMgY29sb3I6IHN0cmluZyB8IG51bGw7XG5cblx0QENvbHVtbigndmFyY2hhcicsIHtcblx0XHRsZW5ndGg6IDUxMiwgbnVsbGFibGU6IHRydWUsXG5cdH0pXG5cdHB1YmxpYyBpY29uVXJsOiBzdHJpbmcgfCBudWxsO1xuXG5cdEBDb2x1bW4oJ2VudW0nLCB7XG5cdFx0ZW51bTogWydtYW51YWwnLCAnY29uZGl0aW9uYWwnXSxcblx0XHRkZWZhdWx0OiAnbWFudWFsJyxcblx0fSlcblx0cHVibGljIHRhcmdldDogJ21hbnVhbCcgfCAnY29uZGl0aW9uYWwnO1xuXG5cdEBDb2x1bW4oJ2pzb25iJywge1xuXHRcdGRlZmF1bHQ6IHsgfSxcblx0fSlcblx0cHVibGljIGNvbmRGb3JtdWxhOiBSb2xlQ29uZEZvcm11bGFWYWx1ZTtcblxuXHRAQ29sdW1uKCdib29sZWFuJywge1xuXHRcdGRlZmF1bHQ6IGZhbHNlLFxuXHR9KVxuXHRwdWJsaWMgaXNQdWJsaWM6IGJvb2xlYW47XG5cblx0Ly8gdHJ1ZeOBruWgtOWQiOODpuODvOOCtuODvOWQjeOBruaoquOBq+ODkOODg+OCuOOBqOOBl+OBpuihqOekulxuXHRAQ29sdW1uKCdib29sZWFuJywge1xuXHRcdGRlZmF1bHQ6IGZhbHNlLFxuXHR9KVxuXHRwdWJsaWMgYXNCYWRnZTogYm9vbGVhbjtcblxuXHRAQ29sdW1uKCdib29sZWFuJywge1xuXHRcdGRlZmF1bHQ6IGZhbHNlLFxuXHR9KVxuXHRwdWJsaWMgaXNNb2RlcmF0b3I6IGJvb2xlYW47XG5cblx0QENvbHVtbignYm9vbGVhbicsIHtcblx0XHRkZWZhdWx0OiBmYWxzZSxcblx0fSlcblx0cHVibGljIGlzQWRtaW5pc3RyYXRvcjogYm9vbGVhbjtcblxuXHRAQ29sdW1uKCdib29sZWFuJywge1xuXHRcdGRlZmF1bHQ6IGZhbHNlLFxuXHR9KVxuXHRwdWJsaWMgaXNFeHBsb3JhYmxlOiBib29sZWFuO1xuXG5cdEBDb2x1bW4oJ2Jvb2xlYW4nLCB7XG5cdFx0ZGVmYXVsdDogZmFsc2UsXG5cdH0pXG5cdHB1YmxpYyBwcmVzZXJ2ZUFzc2lnbm1lbnRPbk1vdmVBY2NvdW50OiBib29sZWFuO1xuXG5cdEBDb2x1bW4oJ2Jvb2xlYW4nLCB7XG5cdFx0ZGVmYXVsdDogZmFsc2UsXG5cdH0pXG5cdHB1YmxpYyBjYW5FZGl0TWVtYmVyc0J5TW9kZXJhdG9yOiBib29sZWFuO1xuXG5cdC8vIFVJ44Gr6KGo56S644GZ44KL6Zqb44Gu5Lim44Gz6aCG55SoKOWkp+OBjeOBhOOBu+OBqeWFiOmgrSlcblx0QENvbHVtbignaW50ZWdlcicsIHtcblx0XHRkZWZhdWx0OiAwLFxuXHR9KVxuXHRwdWJsaWMgZGlzcGxheU9yZGVyOiBudW1iZXI7XG5cblx0QENvbHVtbignanNvbmInLCB7XG5cdFx0ZGVmYXVsdDogeyB9LFxuXHR9KVxuXHRwdWJsaWMgcG9saWNpZXM6IFJlY29yZDxzdHJpbmcsIHtcblx0XHR1c2VEZWZhdWx0OiBib29sZWFuO1xuXHRcdHByaW9yaXR5OiBudW1iZXI7XG5cdFx0dmFsdWU6IGFueTtcblx0fT47XG59XG4iXSwibmFtZXMiOlsiRW50aXR5IiwiQ29sdW1uIiwiUHJpbWFyeUNvbHVtbiIsImlkIiwiTWlSb2xlIiwidXBkYXRlZEF0IiwibGFzdFVzZWRBdCIsIm5hbWUiLCJkZXNjcmlwdGlvbiIsImNvbG9yIiwiaWNvblVybCIsInRhcmdldCIsImNvbmRGb3JtdWxhIiwiaXNQdWJsaWMiLCJhc0JhZGdlIiwiaXNNb2RlcmF0b3IiLCJpc0FkbWluaXN0cmF0b3IiLCJpc0V4cGxvcmFibGUiLCJwcmVzZXJ2ZUFzc2lnbm1lbnRPbk1vdmVBY2NvdW50IiwiY2FuRWRpdE1lbWJlcnNCeU1vZGVyYXRvciIsImRpc3BsYXlPcmRlciIsInBvbGljaWVzIiwiY29tbWVudCIsImxlbmd0aCIsIm51bGxhYmxlIiwiZW51bSIsImRlZmF1bHQiXSwibWFwcGluZ3MiOiI7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLE1BQU0sRUFBRUMsTUFBTSxFQUFFQyxhQUFhLFFBQVEsVUFBVTtBQUN4RCxTQUFTQyxFQUFFLFFBQVEsZUFBZTtBQTZLbEMsT0FBTyxNQUFNQztJQUVMRCxHQUFXO0lBS1hFLFVBQWdCO0lBS2hCQyxXQUFpQjtJQUtqQkMsS0FBYTtJQUtiQyxZQUFvQjtJQUtwQkMsTUFBcUI7SUFLckJDLFFBQXVCO0lBTXZCQyxPQUFpQztJQUtqQ0MsWUFBa0M7SUFLbENDLFNBQWtCO0lBRXpCLDBCQUEwQjtJQUluQkMsUUFBaUI7SUFLakJDLFlBQXFCO0lBS3JCQyxnQkFBeUI7SUFLekJDLGFBQXNCO0lBS3RCQyxnQ0FBeUM7SUFLekNDLDBCQUFtQztJQUUxQyx5QkFBeUI7SUFJbEJDLGFBQXFCO0lBS3JCQyxTQUlKO0FBQ0o7Ozs7Ozs7UUExRkVDLFNBQVM7Ozs7OztRQUtUQSxTQUFTOzs7Ozs7UUFLVEMsUUFBUTs7Ozs7O1FBS1JBLFFBQVE7Ozs7OztRQUtSQSxRQUFRO1FBQUtDLFVBQVU7Ozs7OztRQUt2QkQsUUFBUTtRQUFLQyxVQUFVOzs7Ozs7UUFLdkJDLE1BQU07WUFBQztZQUFVO1NBQWM7UUFDL0JDLFNBQVM7Ozs7OztRQUtUQSxTQUFTLENBQUU7Ozs7OztRQUtYQSxTQUFTOzs7Ozs7UUFNVEEsU0FBUzs7Ozs7O1FBS1RBLFNBQVM7Ozs7OztRQUtUQSxTQUFTOzs7Ozs7UUFLVEEsU0FBUzs7Ozs7O1FBS1RBLFNBQVM7Ozs7OztRQUtUQSxTQUFTOzs7Ozs7UUFNVEEsU0FBUzs7Ozs7O1FBS1RBLFNBQVMsQ0FBRSJ9