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
 */ import { PrimaryColumn, Entity, JoinColumn, Column, ManyToOne, Index } from "typeorm";
import { id } from "./util/id.js";
import { MiUser } from "./User.js";
export class MiUserSecurityKey {
    id;
    userId;
    user;
    name;
    publicKey;
    counter;
    lastUsed;
    credentialDeviceType;
    credentialBackedUp;
    transports;
    constructor(data){
        if (data == null) return;
        for (const [k, v] of Object.entries(data)){
            this[k] = v;
        }
    }
}
_ts_decorate([
    PrimaryColumn('varchar', {
        comment: 'Variable-length id given to navigator.credentials.get()'
    }),
    _ts_metadata("design:type", String)
], MiUserSecurityKey.prototype, "id", void 0);
_ts_decorate([
    Index(),
    Column(id()),
    _ts_metadata("design:type", Object)
], MiUserSecurityKey.prototype, "userId", void 0);
_ts_decorate([
    ManyToOne(()=>MiUser, {
        onDelete: 'CASCADE'
    }),
    JoinColumn(),
    _ts_metadata("design:type", Object)
], MiUserSecurityKey.prototype, "user", void 0);
_ts_decorate([
    Column('varchar', {
        comment: 'User-defined name for this key',
        length: 30
    }),
    _ts_metadata("design:type", String)
], MiUserSecurityKey.prototype, "name", void 0);
_ts_decorate([
    Index(),
    Column('varchar', {
        comment: 'The public key of the UserSecurityKey, hex-encoded.'
    }),
    _ts_metadata("design:type", String)
], MiUserSecurityKey.prototype, "publicKey", void 0);
_ts_decorate([
    Column('bigint', {
        comment: 'The number of times the UserSecurityKey was validated.',
        default: 0
    }),
    _ts_metadata("design:type", Number)
], MiUserSecurityKey.prototype, "counter", void 0);
_ts_decorate([
    Column('timestamp with time zone', {
        comment: 'Timestamp of the last time the UserSecurityKey was used.',
        default: ()=>'now()'
    }),
    _ts_metadata("design:type", typeof Date === "undefined" ? Object : Date)
], MiUserSecurityKey.prototype, "lastUsed", void 0);
_ts_decorate([
    Column('varchar', {
        comment: 'The type of Backup Eligibility in authenticator data',
        length: 32,
        nullable: true
    }),
    _ts_metadata("design:type", Object)
], MiUserSecurityKey.prototype, "credentialDeviceType", void 0);
_ts_decorate([
    Column('boolean', {
        comment: 'Whether or not the credential has been backed up',
        nullable: true
    }),
    _ts_metadata("design:type", Object)
], MiUserSecurityKey.prototype, "credentialBackedUp", void 0);
_ts_decorate([
    Column('varchar', {
        comment: 'The type of the credential returned by the browser',
        length: 32,
        array: true,
        nullable: true
    }),
    _ts_metadata("design:type", Object)
], MiUserSecurityKey.prototype, "transports", void 0);
MiUserSecurityKey = _ts_decorate([
    Entity('user_security_key'),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof Partial === "undefined" ? Object : Partial
    ])
], MiUserSecurityKey);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9tb2RlbHMvVXNlclNlY3VyaXR5S2V5LnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBQcmltYXJ5Q29sdW1uLCBFbnRpdHksIEpvaW5Db2x1bW4sIENvbHVtbiwgTWFueVRvT25lLCBJbmRleCB9IGZyb20gJ3R5cGVvcm0nO1xuaW1wb3J0IHsgaWQgfSBmcm9tICcuL3V0aWwvaWQuanMnO1xuaW1wb3J0IHsgTWlVc2VyIH0gZnJvbSAnLi9Vc2VyLmpzJztcblxuQEVudGl0eSgndXNlcl9zZWN1cml0eV9rZXknKVxuZXhwb3J0IGNsYXNzIE1pVXNlclNlY3VyaXR5S2V5IHtcblx0QFByaW1hcnlDb2x1bW4oJ3ZhcmNoYXInLCB7XG5cdFx0Y29tbWVudDogJ1ZhcmlhYmxlLWxlbmd0aCBpZCBnaXZlbiB0byBuYXZpZ2F0b3IuY3JlZGVudGlhbHMuZ2V0KCknLFxuXHR9KVxuXHRwdWJsaWMgaWQ6IHN0cmluZztcblxuXHRASW5kZXgoKVxuXHRAQ29sdW1uKGlkKCkpXG5cdHB1YmxpYyB1c2VySWQ6IE1pVXNlclsnaWQnXTtcblxuXHRATWFueVRvT25lKCgpID0+IE1pVXNlciwge1xuXHRcdG9uRGVsZXRlOiAnQ0FTQ0FERScsXG5cdH0pXG5cdEBKb2luQ29sdW1uKClcblx0cHVibGljIHVzZXI6IE1pVXNlciB8IG51bGw7XG5cblx0QENvbHVtbigndmFyY2hhcicsIHtcblx0XHRjb21tZW50OiAnVXNlci1kZWZpbmVkIG5hbWUgZm9yIHRoaXMga2V5Jyxcblx0XHRsZW5ndGg6IDMwLFxuXHR9KVxuXHRwdWJsaWMgbmFtZTogc3RyaW5nO1xuXG5cdEBJbmRleCgpXG5cdEBDb2x1bW4oJ3ZhcmNoYXInLCB7XG5cdFx0Y29tbWVudDogJ1RoZSBwdWJsaWMga2V5IG9mIHRoZSBVc2VyU2VjdXJpdHlLZXksIGhleC1lbmNvZGVkLicsXG5cdH0pXG5cdHB1YmxpYyBwdWJsaWNLZXk6IHN0cmluZztcblxuXHRAQ29sdW1uKCdiaWdpbnQnLCB7XG5cdFx0Y29tbWVudDogJ1RoZSBudW1iZXIgb2YgdGltZXMgdGhlIFVzZXJTZWN1cml0eUtleSB3YXMgdmFsaWRhdGVkLicsXG5cdFx0ZGVmYXVsdDogMCxcblx0fSlcblx0cHVibGljIGNvdW50ZXI6IG51bWJlcjtcblxuXHRAQ29sdW1uKCd0aW1lc3RhbXAgd2l0aCB0aW1lIHpvbmUnLCB7XG5cdFx0Y29tbWVudDogJ1RpbWVzdGFtcCBvZiB0aGUgbGFzdCB0aW1lIHRoZSBVc2VyU2VjdXJpdHlLZXkgd2FzIHVzZWQuJyxcblx0XHRkZWZhdWx0OiAoKSA9PiAnbm93KCknLFxuXHR9KVxuXHRwdWJsaWMgbGFzdFVzZWQ6IERhdGU7XG5cblx0QENvbHVtbigndmFyY2hhcicsIHtcblx0XHRjb21tZW50OiAnVGhlIHR5cGUgb2YgQmFja3VwIEVsaWdpYmlsaXR5IGluIGF1dGhlbnRpY2F0b3IgZGF0YScsXG5cdFx0bGVuZ3RoOiAzMiwgbnVsbGFibGU6IHRydWUsXG5cdH0pXG5cdHB1YmxpYyBjcmVkZW50aWFsRGV2aWNlVHlwZTogc3RyaW5nIHwgbnVsbDtcblxuXHRAQ29sdW1uKCdib29sZWFuJywge1xuXHRcdGNvbW1lbnQ6ICdXaGV0aGVyIG9yIG5vdCB0aGUgY3JlZGVudGlhbCBoYXMgYmVlbiBiYWNrZWQgdXAnLFxuXHRcdG51bGxhYmxlOiB0cnVlLFxuXHR9KVxuXHRwdWJsaWMgY3JlZGVudGlhbEJhY2tlZFVwOiBib29sZWFuIHwgbnVsbDtcblxuXHRAQ29sdW1uKCd2YXJjaGFyJywge1xuXHRcdGNvbW1lbnQ6ICdUaGUgdHlwZSBvZiB0aGUgY3JlZGVudGlhbCByZXR1cm5lZCBieSB0aGUgYnJvd3NlcicsXG5cdFx0bGVuZ3RoOiAzMiwgYXJyYXk6IHRydWUsIG51bGxhYmxlOiB0cnVlLFxuXHR9KVxuXHRwdWJsaWMgdHJhbnNwb3J0czogc3RyaW5nW10gfCBudWxsO1xuXG5cdGNvbnN0cnVjdG9yKGRhdGE6IFBhcnRpYWw8TWlVc2VyU2VjdXJpdHlLZXk+KSB7XG5cdFx0aWYgKGRhdGEgPT0gbnVsbCkgcmV0dXJuO1xuXG5cdFx0Zm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMoZGF0YSkpIHtcblx0XHRcdCh0aGlzIGFzIGFueSlba10gPSB2O1xuXHRcdH1cblx0fVxufVxuIl0sIm5hbWVzIjpbIlByaW1hcnlDb2x1bW4iLCJFbnRpdHkiLCJKb2luQ29sdW1uIiwiQ29sdW1uIiwiTWFueVRvT25lIiwiSW5kZXgiLCJpZCIsIk1pVXNlciIsIk1pVXNlclNlY3VyaXR5S2V5IiwidXNlcklkIiwidXNlciIsIm5hbWUiLCJwdWJsaWNLZXkiLCJjb3VudGVyIiwibGFzdFVzZWQiLCJjcmVkZW50aWFsRGV2aWNlVHlwZSIsImNyZWRlbnRpYWxCYWNrZWRVcCIsInRyYW5zcG9ydHMiLCJkYXRhIiwiayIsInYiLCJPYmplY3QiLCJlbnRyaWVzIiwiY29tbWVudCIsIm9uRGVsZXRlIiwibGVuZ3RoIiwiZGVmYXVsdCIsIm51bGxhYmxlIiwiYXJyYXkiXSwibWFwcGluZ3MiOiI7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLGFBQWEsRUFBRUMsTUFBTSxFQUFFQyxVQUFVLEVBQUVDLE1BQU0sRUFBRUMsU0FBUyxFQUFFQyxLQUFLLFFBQVEsVUFBVTtBQUN0RixTQUFTQyxFQUFFLFFBQVEsZUFBZTtBQUNsQyxTQUFTQyxNQUFNLFFBQVEsWUFBWTtBQUduQyxPQUFPLE1BQU1DO0lBSUxGLEdBQVc7SUFJWEcsT0FBcUI7SUFNckJDLEtBQW9CO0lBTXBCQyxLQUFhO0lBTWJDLFVBQWtCO0lBTWxCQyxRQUFnQjtJQU1oQkMsU0FBZTtJQU1mQyxxQkFBb0M7SUFNcENDLG1CQUFtQztJQU1uQ0MsV0FBNEI7SUFFbkMsWUFBWUMsSUFBZ0MsQ0FBRTtRQUM3QyxJQUFJQSxRQUFRLE1BQU07UUFFbEIsS0FBSyxNQUFNLENBQUNDLEdBQUdDLEVBQUUsSUFBSUMsT0FBT0MsT0FBTyxDQUFDSixNQUFPO1lBQzFDLEFBQUMsSUFBSSxBQUFRLENBQUNDLEVBQUUsR0FBR0M7UUFDcEI7SUFDRDtBQUNEOzs7UUEvREVHLFNBQVM7Ozs7Ozs7Ozs7a0JBUU9oQjtRQUNoQmlCLFVBQVU7Ozs7Ozs7UUFNVkQsU0FBUztRQUNURSxRQUFROzs7Ozs7O1FBTVJGLFNBQVM7Ozs7OztRQUtUQSxTQUFTO1FBQ1RHLFNBQVM7Ozs7OztRQUtUSCxTQUFTO1FBQ1RHLFNBQVMsSUFBTTs7Ozs7O1FBS2ZILFNBQVM7UUFDVEUsUUFBUTtRQUFJRSxVQUFVOzs7Ozs7UUFLdEJKLFNBQVM7UUFDVEksVUFBVTs7Ozs7O1FBS1ZKLFNBQVM7UUFDVEUsUUFBUTtRQUFJRyxPQUFPO1FBQU1ELFVBQVUifQ==