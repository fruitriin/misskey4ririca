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
import { MiChannel } from "./Channel.js";
export class MiChannelMuting {
    id;
    userId;
    user;
    channelId;
    channel;
    expiresAt;
}
_ts_decorate([
    PrimaryColumn(id()),
    _ts_metadata("design:type", String)
], MiChannelMuting.prototype, "id", void 0);
_ts_decorate([
    Index(),
    Column({
        ...id()
    }),
    _ts_metadata("design:type", Object)
], MiChannelMuting.prototype, "userId", void 0);
_ts_decorate([
    ManyToOne(()=>MiUser, {
        onDelete: 'CASCADE'
    }),
    JoinColumn(),
    _ts_metadata("design:type", Object)
], MiChannelMuting.prototype, "user", void 0);
_ts_decorate([
    Index(),
    Column({
        ...id()
    }),
    _ts_metadata("design:type", Object)
], MiChannelMuting.prototype, "channelId", void 0);
_ts_decorate([
    ManyToOne(()=>MiChannel, {
        onDelete: 'CASCADE'
    }),
    JoinColumn(),
    _ts_metadata("design:type", Object)
], MiChannelMuting.prototype, "channel", void 0);
_ts_decorate([
    Index(),
    Column('timestamp with time zone', {
        nullable: true
    }),
    _ts_metadata("design:type", Object)
], MiChannelMuting.prototype, "expiresAt", void 0);
MiChannelMuting = _ts_decorate([
    Entity('channel_muting'),
    Index([
        'userId',
        'channelId'
    ], {})
], MiChannelMuting);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9tb2RlbHMvQ2hhbm5lbE11dGluZy50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgQ29sdW1uLCBFbnRpdHksIEluZGV4LCBKb2luQ29sdW1uLCBNYW55VG9PbmUsIFByaW1hcnlDb2x1bW4gfSBmcm9tICd0eXBlb3JtJztcbmltcG9ydCB7IGlkIH0gZnJvbSAnLi91dGlsL2lkLmpzJztcbmltcG9ydCB7IE1pVXNlciB9IGZyb20gJy4vVXNlci5qcyc7XG5pbXBvcnQgeyBNaUNoYW5uZWwgfSBmcm9tICcuL0NoYW5uZWwuanMnO1xuXG5ARW50aXR5KCdjaGFubmVsX211dGluZycpXG5ASW5kZXgoWyd1c2VySWQnLCAnY2hhbm5lbElkJ10sIHt9KVxuZXhwb3J0IGNsYXNzIE1pQ2hhbm5lbE11dGluZyB7XG5cdEBQcmltYXJ5Q29sdW1uKGlkKCkpXG5cdHB1YmxpYyBpZDogc3RyaW5nO1xuXG5cdEBJbmRleCgpXG5cdEBDb2x1bW4oe1xuXHRcdC4uLmlkKCksXG5cdH0pXG5cdHB1YmxpYyB1c2VySWQ6IE1pVXNlclsnaWQnXTtcblxuXHRATWFueVRvT25lKCgpID0+IE1pVXNlciwge1xuXHRcdG9uRGVsZXRlOiAnQ0FTQ0FERScsXG5cdH0pXG5cdEBKb2luQ29sdW1uKClcblx0cHVibGljIHVzZXI6IE1pVXNlciB8IG51bGw7XG5cblx0QEluZGV4KClcblx0QENvbHVtbih7XG5cdFx0Li4uaWQoKSxcblx0fSlcblx0cHVibGljIGNoYW5uZWxJZDogTWlDaGFubmVsWydpZCddO1xuXG5cdEBNYW55VG9PbmUoKCkgPT4gTWlDaGFubmVsLCB7XG5cdFx0b25EZWxldGU6ICdDQVNDQURFJyxcblx0fSlcblx0QEpvaW5Db2x1bW4oKVxuXHRwdWJsaWMgY2hhbm5lbDogTWlDaGFubmVsIHwgbnVsbDtcblxuXHRASW5kZXgoKVxuXHRAQ29sdW1uKCd0aW1lc3RhbXAgd2l0aCB0aW1lIHpvbmUnLCB7XG5cdFx0bnVsbGFibGU6IHRydWUsXG5cdH0pXG5cdHB1YmxpYyBleHBpcmVzQXQ6IERhdGUgfCBudWxsO1xufVxuIl0sIm5hbWVzIjpbIkNvbHVtbiIsIkVudGl0eSIsIkluZGV4IiwiSm9pbkNvbHVtbiIsIk1hbnlUb09uZSIsIlByaW1hcnlDb2x1bW4iLCJpZCIsIk1pVXNlciIsIk1pQ2hhbm5lbCIsIk1pQ2hhbm5lbE11dGluZyIsInVzZXJJZCIsInVzZXIiLCJjaGFubmVsSWQiLCJjaGFubmVsIiwiZXhwaXJlc0F0Iiwib25EZWxldGUiLCJudWxsYWJsZSJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBU0EsTUFBTSxFQUFFQyxNQUFNLEVBQUVDLEtBQUssRUFBRUMsVUFBVSxFQUFFQyxTQUFTLEVBQUVDLGFBQWEsUUFBUSxVQUFVO0FBQ3RGLFNBQVNDLEVBQUUsUUFBUSxlQUFlO0FBQ2xDLFNBQVNDLE1BQU0sUUFBUSxZQUFZO0FBQ25DLFNBQVNDLFNBQVMsUUFBUSxlQUFlO0FBSXpDLE9BQU8sTUFBTUM7SUFFTEgsR0FBVztJQU1YSSxPQUFxQjtJQU1yQkMsS0FBb0I7SUFNcEJDLFVBQTJCO0lBTTNCQyxRQUEwQjtJQU0xQkMsVUFBdUI7QUFDL0I7Ozs7Ozs7O1FBM0JFLEdBQUdSLElBQUk7Ozs7O2tCQUlTQztRQUNoQlEsVUFBVTs7Ozs7Ozs7UUFPVixHQUFHVCxJQUFJOzs7OztrQkFJU0U7UUFDaEJPLFVBQVU7Ozs7Ozs7O1FBT1ZDLFVBQVU7Ozs7Ozs7UUEvQko7UUFBVSJ9