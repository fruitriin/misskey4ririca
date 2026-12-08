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
 */ import { PrimaryColumn, Entity, Index, JoinColumn, Column, OneToOne } from "typeorm";
import { noteVisibilities } from "../types.js";
import { id } from "./util/id.js";
import { MiNote } from "./Note.js";
export class MiPoll {
    noteId;
    note;
    expiresAt;
    multiple;
    choices;
    votes;
    //#region Denormalized fields
    noteVisibility;
    userId;
    userHost;
    channelId;
    //#endregion
    constructor(data){
        if (data == null) return;
        for (const [k, v] of Object.entries(data)){
            this[k] = v;
        }
    }
}
_ts_decorate([
    PrimaryColumn(id()),
    _ts_metadata("design:type", Object)
], MiPoll.prototype, "noteId", void 0);
_ts_decorate([
    OneToOne(()=>MiNote, {
        onDelete: 'CASCADE'
    }),
    JoinColumn(),
    _ts_metadata("design:type", Object)
], MiPoll.prototype, "note", void 0);
_ts_decorate([
    Column('timestamp with time zone', {
        nullable: true
    }),
    _ts_metadata("design:type", Object)
], MiPoll.prototype, "expiresAt", void 0);
_ts_decorate([
    Column('boolean'),
    _ts_metadata("design:type", Boolean)
], MiPoll.prototype, "multiple", void 0);
_ts_decorate([
    Column('varchar', {
        length: 256,
        array: true,
        default: '{}'
    }),
    _ts_metadata("design:type", Array)
], MiPoll.prototype, "choices", void 0);
_ts_decorate([
    Column('integer', {
        array: true
    }),
    _ts_metadata("design:type", Array)
], MiPoll.prototype, "votes", void 0);
_ts_decorate([
    Column('enum', {
        enum: noteVisibilities,
        comment: '[Denormalized]'
    }),
    _ts_metadata("design:type", Object)
], MiPoll.prototype, "noteVisibility", void 0);
_ts_decorate([
    Index(),
    Column({
        ...id(),
        comment: '[Denormalized]'
    }),
    _ts_metadata("design:type", Object)
], MiPoll.prototype, "userId", void 0);
_ts_decorate([
    Index(),
    Column('varchar', {
        length: 128,
        nullable: true,
        comment: '[Denormalized]'
    }),
    _ts_metadata("design:type", Object)
], MiPoll.prototype, "userHost", void 0);
_ts_decorate([
    Index(),
    Column({
        ...id(),
        nullable: true,
        comment: '[Denormalized]'
    }),
    _ts_metadata("design:type", Object)
], MiPoll.prototype, "channelId", void 0);
MiPoll = _ts_decorate([
    Entity('poll'),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof Partial === "undefined" ? Object : Partial
    ])
], MiPoll);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9tb2RlbHMvUG9sbC50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgUHJpbWFyeUNvbHVtbiwgRW50aXR5LCBJbmRleCwgSm9pbkNvbHVtbiwgQ29sdW1uLCBPbmVUb09uZSB9IGZyb20gJ3R5cGVvcm0nO1xuaW1wb3J0IHsgbm90ZVZpc2liaWxpdGllcyB9IGZyb20gJ0AvdHlwZXMuanMnO1xuaW1wb3J0IHsgaWQgfSBmcm9tICcuL3V0aWwvaWQuanMnO1xuaW1wb3J0IHsgTWlOb3RlIH0gZnJvbSAnLi9Ob3RlLmpzJztcbmltcG9ydCB0eXBlIHsgTWlVc2VyIH0gZnJvbSAnLi9Vc2VyLmpzJztcbmltcG9ydCB0eXBlIHsgTWlDaGFubmVsIH0gZnJvbSBcIkAvbW9kZWxzL0NoYW5uZWwuanNcIjtcblxuQEVudGl0eSgncG9sbCcpXG5leHBvcnQgY2xhc3MgTWlQb2xsIHtcblx0QFByaW1hcnlDb2x1bW4oaWQoKSlcblx0cHVibGljIG5vdGVJZDogTWlOb3RlWydpZCddO1xuXG5cdEBPbmVUb09uZSgoKSA9PiBNaU5vdGUsIHtcblx0XHRvbkRlbGV0ZTogJ0NBU0NBREUnLFxuXHR9KVxuXHRASm9pbkNvbHVtbigpXG5cdHB1YmxpYyBub3RlOiBNaU5vdGUgfCBudWxsO1xuXG5cdEBDb2x1bW4oJ3RpbWVzdGFtcCB3aXRoIHRpbWUgem9uZScsIHtcblx0XHRudWxsYWJsZTogdHJ1ZSxcblx0fSlcblx0cHVibGljIGV4cGlyZXNBdDogRGF0ZSB8IG51bGw7XG5cblx0QENvbHVtbignYm9vbGVhbicpXG5cdHB1YmxpYyBtdWx0aXBsZTogYm9vbGVhbjtcblxuXHRAQ29sdW1uKCd2YXJjaGFyJywge1xuXHRcdGxlbmd0aDogMjU2LCBhcnJheTogdHJ1ZSwgZGVmYXVsdDogJ3t9Jyxcblx0fSlcblx0cHVibGljIGNob2ljZXM6IHN0cmluZ1tdO1xuXG5cdEBDb2x1bW4oJ2ludGVnZXInLCB7XG5cdFx0YXJyYXk6IHRydWUsXG5cdH0pXG5cdHB1YmxpYyB2b3RlczogbnVtYmVyW107XG5cblx0Ly8jcmVnaW9uIERlbm9ybWFsaXplZCBmaWVsZHNcblx0QENvbHVtbignZW51bScsIHtcblx0XHRlbnVtOiBub3RlVmlzaWJpbGl0aWVzLFxuXHRcdGNvbW1lbnQ6ICdbRGVub3JtYWxpemVkXScsXG5cdH0pXG5cdHB1YmxpYyBub3RlVmlzaWJpbGl0eTogdHlwZW9mIG5vdGVWaXNpYmlsaXRpZXNbbnVtYmVyXTtcblxuXHRASW5kZXgoKVxuXHRAQ29sdW1uKHtcblx0XHQuLi5pZCgpLFxuXHRcdGNvbW1lbnQ6ICdbRGVub3JtYWxpemVkXScsXG5cdH0pXG5cdHB1YmxpYyB1c2VySWQ6IE1pVXNlclsnaWQnXTtcblxuXHRASW5kZXgoKVxuXHRAQ29sdW1uKCd2YXJjaGFyJywge1xuXHRcdGxlbmd0aDogMTI4LCBudWxsYWJsZTogdHJ1ZSxcblx0XHRjb21tZW50OiAnW0Rlbm9ybWFsaXplZF0nLFxuXHR9KVxuXHRwdWJsaWMgdXNlckhvc3Q6IHN0cmluZyB8IG51bGw7XG5cblx0QEluZGV4KClcblx0QENvbHVtbih7XG5cdFx0Li4uaWQoKSxcblx0XHRudWxsYWJsZTogdHJ1ZSxcblx0XHRjb21tZW50OiAnW0Rlbm9ybWFsaXplZF0nLFxuXHR9KVxuXHRwdWJsaWMgY2hhbm5lbElkOiBNaUNoYW5uZWxbJ2lkJ10gfCBudWxsO1xuXHQvLyNlbmRyZWdpb25cblxuXHRjb25zdHJ1Y3RvcihkYXRhOiBQYXJ0aWFsPE1pUG9sbD4pIHtcblx0XHRpZiAoZGF0YSA9PSBudWxsKSByZXR1cm47XG5cblx0XHRmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhkYXRhKSkge1xuXHRcdFx0KHRoaXMgYXMgYW55KVtrXSA9IHY7XG5cdFx0fVxuXHR9XG59XG5cbmV4cG9ydCB0eXBlIElQb2xsID0ge1xuXHRjaG9pY2VzOiBzdHJpbmdbXTtcblx0dm90ZXM/OiBudW1iZXJbXTtcblx0bXVsdGlwbGU6IGJvb2xlYW47XG5cdGV4cGlyZXNBdDogRGF0ZSB8IG51bGw7XG59O1xuIl0sIm5hbWVzIjpbIlByaW1hcnlDb2x1bW4iLCJFbnRpdHkiLCJJbmRleCIsIkpvaW5Db2x1bW4iLCJDb2x1bW4iLCJPbmVUb09uZSIsIm5vdGVWaXNpYmlsaXRpZXMiLCJpZCIsIk1pTm90ZSIsIk1pUG9sbCIsIm5vdGVJZCIsIm5vdGUiLCJleHBpcmVzQXQiLCJtdWx0aXBsZSIsImNob2ljZXMiLCJ2b3RlcyIsIm5vdGVWaXNpYmlsaXR5IiwidXNlcklkIiwidXNlckhvc3QiLCJjaGFubmVsSWQiLCJkYXRhIiwiayIsInYiLCJPYmplY3QiLCJlbnRyaWVzIiwib25EZWxldGUiLCJudWxsYWJsZSIsImxlbmd0aCIsImFycmF5IiwiZGVmYXVsdCIsImVudW0iLCJjb21tZW50Il0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxhQUFhLEVBQUVDLE1BQU0sRUFBRUMsS0FBSyxFQUFFQyxVQUFVLEVBQUVDLE1BQU0sRUFBRUMsUUFBUSxRQUFRLFVBQVU7QUFDckYsU0FBU0MsZ0JBQWdCLFFBQVEsY0FBYTtBQUM5QyxTQUFTQyxFQUFFLFFBQVEsZUFBZTtBQUNsQyxTQUFTQyxNQUFNLFFBQVEsWUFBWTtBQUtuQyxPQUFPLE1BQU1DO0lBRUxDLE9BQXFCO0lBTXJCQyxLQUFvQjtJQUtwQkMsVUFBdUI7SUFHdkJDLFNBQWtCO0lBS2xCQyxRQUFrQjtJQUtsQkMsTUFBZ0I7SUFFdkIsNkJBQTZCO0lBS3RCQyxlQUFnRDtJQU9oREMsT0FBcUI7SUFPckJDLFNBQXdCO0lBUXhCQyxVQUFrQztJQUN6QyxZQUFZO0lBRVosWUFBWUMsSUFBcUIsQ0FBRTtRQUNsQyxJQUFJQSxRQUFRLE1BQU07UUFFbEIsS0FBSyxNQUFNLENBQUNDLEdBQUdDLEVBQUUsSUFBSUMsT0FBT0MsT0FBTyxDQUFDSixNQUFPO1lBQzFDLEFBQUMsSUFBSSxBQUFRLENBQUNDLEVBQUUsR0FBR0M7UUFDcEI7SUFDRDtBQUNEOzs7Ozs7aUJBN0RpQmQ7UUFDZmlCLFVBQVU7Ozs7Ozs7UUFNVkMsVUFBVTs7Ozs7Ozs7OztRQVFWQyxRQUFRO1FBQUtDLE9BQU87UUFBTUMsU0FBUzs7Ozs7O1FBS25DRCxPQUFPOzs7Ozs7UUFNUEUsTUFBTXhCO1FBQ055QixTQUFTOzs7Ozs7O1FBTVQsR0FBR3hCLElBQUk7UUFDUHdCLFNBQVM7Ozs7Ozs7UUFNVEosUUFBUTtRQUFLRCxVQUFVO1FBQ3ZCSyxTQUFTOzs7Ozs7O1FBTVQsR0FBR3hCLElBQUk7UUFDUG1CLFVBQVU7UUFDVkssU0FBUyJ9