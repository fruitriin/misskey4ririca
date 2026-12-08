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
export class MiClip {
    id;
    lastClippedAt;
    userId;
    user;
    name;
    isPublic;
    description;
}
_ts_decorate([
    PrimaryColumn(id()),
    _ts_metadata("design:type", String)
], MiClip.prototype, "id", void 0);
_ts_decorate([
    Index(),
    Column('timestamp with time zone', {
        nullable: true
    }),
    _ts_metadata("design:type", Object)
], MiClip.prototype, "lastClippedAt", void 0);
_ts_decorate([
    Index(),
    Column({
        ...id(),
        comment: 'The owner ID.'
    }),
    _ts_metadata("design:type", Object)
], MiClip.prototype, "userId", void 0);
_ts_decorate([
    ManyToOne(()=>MiUser, {
        onDelete: 'CASCADE'
    }),
    JoinColumn(),
    _ts_metadata("design:type", Object)
], MiClip.prototype, "user", void 0);
_ts_decorate([
    Column('varchar', {
        length: 128,
        comment: 'The name of the Clip.'
    }),
    _ts_metadata("design:type", String)
], MiClip.prototype, "name", void 0);
_ts_decorate([
    Column('boolean', {
        default: false
    }),
    _ts_metadata("design:type", Boolean)
], MiClip.prototype, "isPublic", void 0);
_ts_decorate([
    Column('varchar', {
        length: 2048,
        nullable: true,
        comment: 'The description of the Clip.'
    }),
    _ts_metadata("design:type", Object)
], MiClip.prototype, "description", void 0);
MiClip = _ts_decorate([
    Entity('clip')
], MiClip);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9tb2RlbHMvQ2xpcC50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgUHJpbWFyeUNvbHVtbiwgRW50aXR5LCBJbmRleCwgSm9pbkNvbHVtbiwgQ29sdW1uLCBNYW55VG9PbmUgfSBmcm9tICd0eXBlb3JtJztcbmltcG9ydCB7IGlkIH0gZnJvbSAnLi91dGlsL2lkLmpzJztcbmltcG9ydCB7IE1pVXNlciB9IGZyb20gJy4vVXNlci5qcyc7XG5cbkBFbnRpdHkoJ2NsaXAnKVxuZXhwb3J0IGNsYXNzIE1pQ2xpcCB7XG5cdEBQcmltYXJ5Q29sdW1uKGlkKCkpXG5cdHB1YmxpYyBpZDogc3RyaW5nO1xuXG5cdEBJbmRleCgpXG5cdEBDb2x1bW4oJ3RpbWVzdGFtcCB3aXRoIHRpbWUgem9uZScsIHtcblx0XHRudWxsYWJsZTogdHJ1ZSxcblx0fSlcblx0cHVibGljIGxhc3RDbGlwcGVkQXQ6IERhdGUgfCBudWxsO1xuXG5cdEBJbmRleCgpXG5cdEBDb2x1bW4oe1xuXHRcdC4uLmlkKCksXG5cdFx0Y29tbWVudDogJ1RoZSBvd25lciBJRC4nLFxuXHR9KVxuXHRwdWJsaWMgdXNlcklkOiBNaVVzZXJbJ2lkJ107XG5cblx0QE1hbnlUb09uZSgoKSA9PiBNaVVzZXIsIHtcblx0XHRvbkRlbGV0ZTogJ0NBU0NBREUnLFxuXHR9KVxuXHRASm9pbkNvbHVtbigpXG5cdHB1YmxpYyB1c2VyOiBNaVVzZXIgfCBudWxsO1xuXG5cdEBDb2x1bW4oJ3ZhcmNoYXInLCB7XG5cdFx0bGVuZ3RoOiAxMjgsXG5cdFx0Y29tbWVudDogJ1RoZSBuYW1lIG9mIHRoZSBDbGlwLicsXG5cdH0pXG5cdHB1YmxpYyBuYW1lOiBzdHJpbmc7XG5cblx0QENvbHVtbignYm9vbGVhbicsIHtcblx0XHRkZWZhdWx0OiBmYWxzZSxcblx0fSlcblx0cHVibGljIGlzUHVibGljOiBib29sZWFuO1xuXG5cdEBDb2x1bW4oJ3ZhcmNoYXInLCB7XG5cdFx0bGVuZ3RoOiAyMDQ4LCBudWxsYWJsZTogdHJ1ZSxcblx0XHRjb21tZW50OiAnVGhlIGRlc2NyaXB0aW9uIG9mIHRoZSBDbGlwLicsXG5cdH0pXG5cdHB1YmxpYyBkZXNjcmlwdGlvbjogc3RyaW5nIHwgbnVsbDtcbn1cbiJdLCJuYW1lcyI6WyJQcmltYXJ5Q29sdW1uIiwiRW50aXR5IiwiSW5kZXgiLCJKb2luQ29sdW1uIiwiQ29sdW1uIiwiTWFueVRvT25lIiwiaWQiLCJNaVVzZXIiLCJNaUNsaXAiLCJsYXN0Q2xpcHBlZEF0IiwidXNlcklkIiwidXNlciIsIm5hbWUiLCJpc1B1YmxpYyIsImRlc2NyaXB0aW9uIiwibnVsbGFibGUiLCJjb21tZW50Iiwib25EZWxldGUiLCJsZW5ndGgiLCJkZWZhdWx0Il0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxhQUFhLEVBQUVDLE1BQU0sRUFBRUMsS0FBSyxFQUFFQyxVQUFVLEVBQUVDLE1BQU0sRUFBRUMsU0FBUyxRQUFRLFVBQVU7QUFDdEYsU0FBU0MsRUFBRSxRQUFRLGVBQWU7QUFDbEMsU0FBU0MsTUFBTSxRQUFRLFlBQVk7QUFHbkMsT0FBTyxNQUFNQztJQUVMRixHQUFXO0lBTVhHLGNBQTJCO0lBTzNCQyxPQUFxQjtJQU1yQkMsS0FBb0I7SUFNcEJDLEtBQWE7SUFLYkMsU0FBa0I7SUFNbEJDLFlBQTJCO0FBQ25DOzs7Ozs7OztRQWpDRUMsVUFBVTs7Ozs7OztRQU1WLEdBQUdULElBQUk7UUFDUFUsU0FBUzs7Ozs7a0JBSU9UO1FBQ2hCVSxVQUFVOzs7Ozs7O1FBTVZDLFFBQVE7UUFDUkYsU0FBUzs7Ozs7O1FBS1RHLFNBQVM7Ozs7OztRQUtURCxRQUFRO1FBQU1ILFVBQVU7UUFDeEJDLFNBQVMifQ==