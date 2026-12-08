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
 */ import { PrimaryColumn, Entity, JoinColumn, Column, ManyToOne } from "typeorm";
import { id } from "./util/id.js";
import { MiUser } from "./User.js";
export class MiReversiGame {
    id;
    startedAt;
    endedAt;
    user1Id;
    user1;
    user2Id;
    user2;
    user1Ready;
    user2Ready;
    /**
	 * どちらのプレイヤーが先行(黒)か
	 * 1 ... user1
	 * 2 ... user2
	 */ black;
    isStarted;
    isEnded;
    winnerId;
    surrenderedUserId;
    timeoutUserId;
    // in sec
    timeLimitForEachTurn;
    logs;
    map;
    bw;
    noIrregularRules;
    isLlotheo;
    canPutEverywhere;
    loopedBoard;
    form1;
    form2;
    crc32;
}
_ts_decorate([
    PrimaryColumn(id()),
    _ts_metadata("design:type", String)
], MiReversiGame.prototype, "id", void 0);
_ts_decorate([
    Column('timestamp with time zone', {
        nullable: true,
        comment: 'The started date of the ReversiGame.'
    }),
    _ts_metadata("design:type", Object)
], MiReversiGame.prototype, "startedAt", void 0);
_ts_decorate([
    Column('timestamp with time zone', {
        nullable: true,
        comment: 'The ended date of the ReversiGame.'
    }),
    _ts_metadata("design:type", Object)
], MiReversiGame.prototype, "endedAt", void 0);
_ts_decorate([
    Column(id()),
    _ts_metadata("design:type", Object)
], MiReversiGame.prototype, "user1Id", void 0);
_ts_decorate([
    ManyToOne(()=>MiUser, {
        onDelete: 'CASCADE'
    }),
    JoinColumn(),
    _ts_metadata("design:type", Object)
], MiReversiGame.prototype, "user1", void 0);
_ts_decorate([
    Column(id()),
    _ts_metadata("design:type", Object)
], MiReversiGame.prototype, "user2Id", void 0);
_ts_decorate([
    ManyToOne(()=>MiUser, {
        onDelete: 'CASCADE'
    }),
    JoinColumn(),
    _ts_metadata("design:type", Object)
], MiReversiGame.prototype, "user2", void 0);
_ts_decorate([
    Column('boolean', {
        default: false
    }),
    _ts_metadata("design:type", Boolean)
], MiReversiGame.prototype, "user1Ready", void 0);
_ts_decorate([
    Column('boolean', {
        default: false
    }),
    _ts_metadata("design:type", Boolean)
], MiReversiGame.prototype, "user2Ready", void 0);
_ts_decorate([
    Column('integer', {
        nullable: true
    }),
    _ts_metadata("design:type", Object)
], MiReversiGame.prototype, "black", void 0);
_ts_decorate([
    Column('boolean', {
        default: false
    }),
    _ts_metadata("design:type", Boolean)
], MiReversiGame.prototype, "isStarted", void 0);
_ts_decorate([
    Column('boolean', {
        default: false
    }),
    _ts_metadata("design:type", Boolean)
], MiReversiGame.prototype, "isEnded", void 0);
_ts_decorate([
    Column({
        ...id(),
        nullable: true
    }),
    _ts_metadata("design:type", Object)
], MiReversiGame.prototype, "winnerId", void 0);
_ts_decorate([
    Column({
        ...id(),
        nullable: true
    }),
    _ts_metadata("design:type", Object)
], MiReversiGame.prototype, "surrenderedUserId", void 0);
_ts_decorate([
    Column({
        ...id(),
        nullable: true
    }),
    _ts_metadata("design:type", Object)
], MiReversiGame.prototype, "timeoutUserId", void 0);
_ts_decorate([
    Column('smallint', {
        default: 90
    }),
    _ts_metadata("design:type", Number)
], MiReversiGame.prototype, "timeLimitForEachTurn", void 0);
_ts_decorate([
    Column('jsonb', {
        default: []
    }),
    _ts_metadata("design:type", Array)
], MiReversiGame.prototype, "logs", void 0);
_ts_decorate([
    Column('varchar', {
        array: true,
        length: 64
    }),
    _ts_metadata("design:type", Array)
], MiReversiGame.prototype, "map", void 0);
_ts_decorate([
    Column('varchar', {
        length: 32
    }),
    _ts_metadata("design:type", String)
], MiReversiGame.prototype, "bw", void 0);
_ts_decorate([
    Column('boolean', {
        default: false
    }),
    _ts_metadata("design:type", Boolean)
], MiReversiGame.prototype, "noIrregularRules", void 0);
_ts_decorate([
    Column('boolean', {
        default: false
    }),
    _ts_metadata("design:type", Boolean)
], MiReversiGame.prototype, "isLlotheo", void 0);
_ts_decorate([
    Column('boolean', {
        default: false
    }),
    _ts_metadata("design:type", Boolean)
], MiReversiGame.prototype, "canPutEverywhere", void 0);
_ts_decorate([
    Column('boolean', {
        default: false
    }),
    _ts_metadata("design:type", Boolean)
], MiReversiGame.prototype, "loopedBoard", void 0);
_ts_decorate([
    Column('jsonb', {
        nullable: true,
        default: null
    }),
    _ts_metadata("design:type", Object)
], MiReversiGame.prototype, "form1", void 0);
_ts_decorate([
    Column('jsonb', {
        nullable: true,
        default: null
    }),
    _ts_metadata("design:type", Object)
], MiReversiGame.prototype, "form2", void 0);
_ts_decorate([
    Column('varchar', {
        length: 32,
        nullable: true
    }),
    _ts_metadata("design:type", Object)
], MiReversiGame.prototype, "crc32", void 0);
MiReversiGame = _ts_decorate([
    Entity('reversi_game')
], MiReversiGame);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9tb2RlbHMvUmV2ZXJzaUdhbWUudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IFByaW1hcnlDb2x1bW4sIEVudGl0eSwgSW5kZXgsIEpvaW5Db2x1bW4sIENvbHVtbiwgTWFueVRvT25lIH0gZnJvbSAndHlwZW9ybSc7XG5pbXBvcnQgeyBpZCB9IGZyb20gJy4vdXRpbC9pZC5qcyc7XG5pbXBvcnQgeyBNaVVzZXIgfSBmcm9tICcuL1VzZXIuanMnO1xuXG5ARW50aXR5KCdyZXZlcnNpX2dhbWUnKVxuZXhwb3J0IGNsYXNzIE1pUmV2ZXJzaUdhbWUge1xuXHRAUHJpbWFyeUNvbHVtbihpZCgpKVxuXHRwdWJsaWMgaWQ6IHN0cmluZztcblxuXHRAQ29sdW1uKCd0aW1lc3RhbXAgd2l0aCB0aW1lIHpvbmUnLCB7XG5cdFx0bnVsbGFibGU6IHRydWUsXG5cdFx0Y29tbWVudDogJ1RoZSBzdGFydGVkIGRhdGUgb2YgdGhlIFJldmVyc2lHYW1lLicsXG5cdH0pXG5cdHB1YmxpYyBzdGFydGVkQXQ6IERhdGUgfCBudWxsO1xuXG5cdEBDb2x1bW4oJ3RpbWVzdGFtcCB3aXRoIHRpbWUgem9uZScsIHtcblx0XHRudWxsYWJsZTogdHJ1ZSxcblx0XHRjb21tZW50OiAnVGhlIGVuZGVkIGRhdGUgb2YgdGhlIFJldmVyc2lHYW1lLicsXG5cdH0pXG5cdHB1YmxpYyBlbmRlZEF0OiBEYXRlIHwgbnVsbDtcblxuXHRAQ29sdW1uKGlkKCkpXG5cdHB1YmxpYyB1c2VyMUlkOiBNaVVzZXJbJ2lkJ107XG5cblx0QE1hbnlUb09uZSgoKSA9PiBNaVVzZXIsIHtcblx0XHRvbkRlbGV0ZTogJ0NBU0NBREUnLFxuXHR9KVxuXHRASm9pbkNvbHVtbigpXG5cdHB1YmxpYyB1c2VyMTogTWlVc2VyIHwgbnVsbDtcblxuXHRAQ29sdW1uKGlkKCkpXG5cdHB1YmxpYyB1c2VyMklkOiBNaVVzZXJbJ2lkJ107XG5cblx0QE1hbnlUb09uZSgoKSA9PiBNaVVzZXIsIHtcblx0XHRvbkRlbGV0ZTogJ0NBU0NBREUnLFxuXHR9KVxuXHRASm9pbkNvbHVtbigpXG5cdHB1YmxpYyB1c2VyMjogTWlVc2VyIHwgbnVsbDtcblxuXHRAQ29sdW1uKCdib29sZWFuJywge1xuXHRcdGRlZmF1bHQ6IGZhbHNlLFxuXHR9KVxuXHRwdWJsaWMgdXNlcjFSZWFkeTogYm9vbGVhbjtcblxuXHRAQ29sdW1uKCdib29sZWFuJywge1xuXHRcdGRlZmF1bHQ6IGZhbHNlLFxuXHR9KVxuXHRwdWJsaWMgdXNlcjJSZWFkeTogYm9vbGVhbjtcblxuXHQvKipcblx0ICog44Gp44Gh44KJ44Gu44OX44Os44Kk44Ok44O844GM5YWI6KGMKOm7kinjgYtcblx0ICogMSAuLi4gdXNlcjFcblx0ICogMiAuLi4gdXNlcjJcblx0ICovXG5cdEBDb2x1bW4oJ2ludGVnZXInLCB7XG5cdFx0bnVsbGFibGU6IHRydWUsXG5cdH0pXG5cdHB1YmxpYyBibGFjazogbnVtYmVyIHwgbnVsbDtcblxuXHRAQ29sdW1uKCdib29sZWFuJywge1xuXHRcdGRlZmF1bHQ6IGZhbHNlLFxuXHR9KVxuXHRwdWJsaWMgaXNTdGFydGVkOiBib29sZWFuO1xuXG5cdEBDb2x1bW4oJ2Jvb2xlYW4nLCB7XG5cdFx0ZGVmYXVsdDogZmFsc2UsXG5cdH0pXG5cdHB1YmxpYyBpc0VuZGVkOiBib29sZWFuO1xuXG5cdEBDb2x1bW4oe1xuXHRcdC4uLmlkKCksXG5cdFx0bnVsbGFibGU6IHRydWUsXG5cdH0pXG5cdHB1YmxpYyB3aW5uZXJJZDogTWlVc2VyWydpZCddIHwgbnVsbDtcblxuXHRAQ29sdW1uKHtcblx0XHQuLi5pZCgpLFxuXHRcdG51bGxhYmxlOiB0cnVlLFxuXHR9KVxuXHRwdWJsaWMgc3VycmVuZGVyZWRVc2VySWQ6IE1pVXNlclsnaWQnXSB8IG51bGw7XG5cblx0QENvbHVtbih7XG5cdFx0Li4uaWQoKSxcblx0XHRudWxsYWJsZTogdHJ1ZSxcblx0fSlcblx0cHVibGljIHRpbWVvdXRVc2VySWQ6IE1pVXNlclsnaWQnXSB8IG51bGw7XG5cblx0Ly8gaW4gc2VjXG5cdEBDb2x1bW4oJ3NtYWxsaW50Jywge1xuXHRcdGRlZmF1bHQ6IDkwLFxuXHR9KVxuXHRwdWJsaWMgdGltZUxpbWl0Rm9yRWFjaFR1cm46IG51bWJlcjtcblxuXHRAQ29sdW1uKCdqc29uYicsIHtcblx0XHRkZWZhdWx0OiBbXSxcblx0fSlcblx0cHVibGljIGxvZ3M6IG51bWJlcltdW107XG5cblx0QENvbHVtbigndmFyY2hhcicsIHtcblx0XHRhcnJheTogdHJ1ZSwgbGVuZ3RoOiA2NCxcblx0fSlcblx0cHVibGljIG1hcDogc3RyaW5nW107XG5cblx0QENvbHVtbigndmFyY2hhcicsIHtcblx0XHRsZW5ndGg6IDMyLFxuXHR9KVxuXHRwdWJsaWMgYnc6IHN0cmluZztcblxuXHRAQ29sdW1uKCdib29sZWFuJywge1xuXHRcdGRlZmF1bHQ6IGZhbHNlLFxuXHR9KVxuXHRwdWJsaWMgbm9JcnJlZ3VsYXJSdWxlczogYm9vbGVhbjtcblxuXHRAQ29sdW1uKCdib29sZWFuJywge1xuXHRcdGRlZmF1bHQ6IGZhbHNlLFxuXHR9KVxuXHRwdWJsaWMgaXNMbG90aGVvOiBib29sZWFuO1xuXG5cdEBDb2x1bW4oJ2Jvb2xlYW4nLCB7XG5cdFx0ZGVmYXVsdDogZmFsc2UsXG5cdH0pXG5cdHB1YmxpYyBjYW5QdXRFdmVyeXdoZXJlOiBib29sZWFuO1xuXG5cdEBDb2x1bW4oJ2Jvb2xlYW4nLCB7XG5cdFx0ZGVmYXVsdDogZmFsc2UsXG5cdH0pXG5cdHB1YmxpYyBsb29wZWRCb2FyZDogYm9vbGVhbjtcblxuXHRAQ29sdW1uKCdqc29uYicsIHtcblx0XHRudWxsYWJsZTogdHJ1ZSwgZGVmYXVsdDogbnVsbCxcblx0fSlcblx0cHVibGljIGZvcm0xOiBhbnkgfCBudWxsO1xuXG5cdEBDb2x1bW4oJ2pzb25iJywge1xuXHRcdG51bGxhYmxlOiB0cnVlLCBkZWZhdWx0OiBudWxsLFxuXHR9KVxuXHRwdWJsaWMgZm9ybTI6IGFueSB8IG51bGw7XG5cblx0QENvbHVtbigndmFyY2hhcicsIHtcblx0XHRsZW5ndGg6IDMyLCBudWxsYWJsZTogdHJ1ZSxcblx0fSlcblx0cHVibGljIGNyYzMyOiBzdHJpbmcgfCBudWxsO1xufVxuIl0sIm5hbWVzIjpbIlByaW1hcnlDb2x1bW4iLCJFbnRpdHkiLCJKb2luQ29sdW1uIiwiQ29sdW1uIiwiTWFueVRvT25lIiwiaWQiLCJNaVVzZXIiLCJNaVJldmVyc2lHYW1lIiwic3RhcnRlZEF0IiwiZW5kZWRBdCIsInVzZXIxSWQiLCJ1c2VyMSIsInVzZXIySWQiLCJ1c2VyMiIsInVzZXIxUmVhZHkiLCJ1c2VyMlJlYWR5IiwiYmxhY2siLCJpc1N0YXJ0ZWQiLCJpc0VuZGVkIiwid2lubmVySWQiLCJzdXJyZW5kZXJlZFVzZXJJZCIsInRpbWVvdXRVc2VySWQiLCJ0aW1lTGltaXRGb3JFYWNoVHVybiIsImxvZ3MiLCJtYXAiLCJidyIsIm5vSXJyZWd1bGFyUnVsZXMiLCJpc0xsb3RoZW8iLCJjYW5QdXRFdmVyeXdoZXJlIiwibG9vcGVkQm9hcmQiLCJmb3JtMSIsImZvcm0yIiwiY3JjMzIiLCJudWxsYWJsZSIsImNvbW1lbnQiLCJvbkRlbGV0ZSIsImRlZmF1bHQiLCJhcnJheSIsImxlbmd0aCJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBU0EsYUFBYSxFQUFFQyxNQUFNLEVBQVNDLFVBQVUsRUFBRUMsTUFBTSxFQUFFQyxTQUFTLFFBQVEsVUFBVTtBQUN0RixTQUFTQyxFQUFFLFFBQVEsZUFBZTtBQUNsQyxTQUFTQyxNQUFNLFFBQVEsWUFBWTtBQUduQyxPQUFPLE1BQU1DO0lBRUxGLEdBQVc7SUFNWEcsVUFBdUI7SUFNdkJDLFFBQXFCO0lBR3JCQyxRQUFzQjtJQU10QkMsTUFBcUI7SUFHckJDLFFBQXNCO0lBTXRCQyxNQUFxQjtJQUtyQkMsV0FBb0I7SUFLcEJDLFdBQW9CO0lBRTNCOzs7O0VBSUMsR0FDRCxBQUdPQyxNQUFxQjtJQUtyQkMsVUFBbUI7SUFLbkJDLFFBQWlCO0lBTWpCQyxTQUE4QjtJQU05QkMsa0JBQXVDO0lBTXZDQyxjQUFtQztJQUUxQyxTQUFTO0lBSUZDLHFCQUE2QjtJQUs3QkMsS0FBaUI7SUFLakJDLElBQWM7SUFLZEMsR0FBVztJQUtYQyxpQkFBMEI7SUFLMUJDLFVBQW1CO0lBS25CQyxpQkFBMEI7SUFLMUJDLFlBQXFCO0lBS3JCQyxNQUFrQjtJQUtsQkMsTUFBa0I7SUFLbEJDLE1BQXFCO0FBQzdCOzs7Ozs7O1FBcElFQyxVQUFVO1FBQ1ZDLFNBQVM7Ozs7OztRQUtURCxVQUFVO1FBQ1ZDLFNBQVM7Ozs7Ozs7OztrQkFPTzVCO1FBQ2hCNkIsVUFBVTs7Ozs7Ozs7OztrQkFRTTdCO1FBQ2hCNkIsVUFBVTs7Ozs7OztRQU1WQyxTQUFTOzs7Ozs7UUFLVEEsU0FBUzs7Ozs7O1FBVVRILFVBQVU7Ozs7OztRQUtWRyxTQUFTOzs7Ozs7UUFLVEEsU0FBUzs7Ozs7O1FBS1QsR0FBRy9CLElBQUk7UUFDUDRCLFVBQVU7Ozs7OztRQUtWLEdBQUc1QixJQUFJO1FBQ1A0QixVQUFVOzs7Ozs7UUFLVixHQUFHNUIsSUFBSTtRQUNQNEIsVUFBVTs7Ozs7O1FBTVZHLFNBQVM7Ozs7OztRQUtUQSxTQUFTLEVBQUU7Ozs7OztRQUtYQyxPQUFPO1FBQU1DLFFBQVE7Ozs7OztRQUtyQkEsUUFBUTs7Ozs7O1FBS1JGLFNBQVM7Ozs7OztRQUtUQSxTQUFTOzs7Ozs7UUFLVEEsU0FBUzs7Ozs7O1FBS1RBLFNBQVM7Ozs7OztRQUtUSCxVQUFVO1FBQU1HLFNBQVM7Ozs7OztRQUt6QkgsVUFBVTtRQUFNRyxTQUFTOzs7Ozs7UUFLekJFLFFBQVE7UUFBSUwsVUFBVSJ9