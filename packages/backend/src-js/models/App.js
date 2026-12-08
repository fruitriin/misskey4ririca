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
 */ import { Entity, PrimaryColumn, Column, Index, ManyToOne } from "typeorm";
import { id } from "./util/id.js";
import { MiUser } from "./User.js";
export class MiApp {
    id;
    userId;
    user;
    secret;
    name;
    description;
    permission;
    callbackUrl;
}
_ts_decorate([
    PrimaryColumn(id()),
    _ts_metadata("design:type", String)
], MiApp.prototype, "id", void 0);
_ts_decorate([
    Index(),
    Column({
        ...id(),
        nullable: true,
        comment: 'The owner ID.'
    }),
    _ts_metadata("design:type", Object)
], MiApp.prototype, "userId", void 0);
_ts_decorate([
    ManyToOne(()=>MiUser, {
        onDelete: 'SET NULL',
        nullable: true
    }),
    _ts_metadata("design:type", Object)
], MiApp.prototype, "user", void 0);
_ts_decorate([
    Index(),
    Column('varchar', {
        length: 64,
        comment: 'The secret key of the App.'
    }),
    _ts_metadata("design:type", String)
], MiApp.prototype, "secret", void 0);
_ts_decorate([
    Column('varchar', {
        length: 128,
        comment: 'The name of the App.'
    }),
    _ts_metadata("design:type", String)
], MiApp.prototype, "name", void 0);
_ts_decorate([
    Column('varchar', {
        length: 512,
        comment: 'The description of the App.'
    }),
    _ts_metadata("design:type", String)
], MiApp.prototype, "description", void 0);
_ts_decorate([
    Column('varchar', {
        length: 64,
        array: true,
        comment: 'The permission of the App.'
    }),
    _ts_metadata("design:type", Array)
], MiApp.prototype, "permission", void 0);
_ts_decorate([
    Column('varchar', {
        length: 512,
        nullable: true,
        comment: 'The callbackUrl of the App.'
    }),
    _ts_metadata("design:type", Object)
], MiApp.prototype, "callbackUrl", void 0);
MiApp = _ts_decorate([
    Entity('app')
], MiApp);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9tb2RlbHMvQXBwLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBFbnRpdHksIFByaW1hcnlDb2x1bW4sIENvbHVtbiwgSW5kZXgsIE1hbnlUb09uZSB9IGZyb20gJ3R5cGVvcm0nO1xuaW1wb3J0IHsgaWQgfSBmcm9tICcuL3V0aWwvaWQuanMnO1xuaW1wb3J0IHsgTWlVc2VyIH0gZnJvbSAnLi9Vc2VyLmpzJztcblxuQEVudGl0eSgnYXBwJylcbmV4cG9ydCBjbGFzcyBNaUFwcCB7XG5cdEBQcmltYXJ5Q29sdW1uKGlkKCkpXG5cdHB1YmxpYyBpZDogc3RyaW5nO1xuXG5cdEBJbmRleCgpXG5cdEBDb2x1bW4oe1xuXHRcdC4uLmlkKCksXG5cdFx0bnVsbGFibGU6IHRydWUsXG5cdFx0Y29tbWVudDogJ1RoZSBvd25lciBJRC4nLFxuXHR9KVxuXHRwdWJsaWMgdXNlcklkOiBNaVVzZXJbJ2lkJ10gfCBudWxsO1xuXG5cdEBNYW55VG9PbmUoKCkgPT4gTWlVc2VyLCB7XG5cdFx0b25EZWxldGU6ICdTRVQgTlVMTCcsXG5cdFx0bnVsbGFibGU6IHRydWUsXG5cdH0pXG5cdHB1YmxpYyB1c2VyOiBNaVVzZXIgfCBudWxsO1xuXG5cdEBJbmRleCgpXG5cdEBDb2x1bW4oJ3ZhcmNoYXInLCB7XG5cdFx0bGVuZ3RoOiA2NCxcblx0XHRjb21tZW50OiAnVGhlIHNlY3JldCBrZXkgb2YgdGhlIEFwcC4nLFxuXHR9KVxuXHRwdWJsaWMgc2VjcmV0OiBzdHJpbmc7XG5cblx0QENvbHVtbigndmFyY2hhcicsIHtcblx0XHRsZW5ndGg6IDEyOCxcblx0XHRjb21tZW50OiAnVGhlIG5hbWUgb2YgdGhlIEFwcC4nLFxuXHR9KVxuXHRwdWJsaWMgbmFtZTogc3RyaW5nO1xuXG5cdEBDb2x1bW4oJ3ZhcmNoYXInLCB7XG5cdFx0bGVuZ3RoOiA1MTIsXG5cdFx0Y29tbWVudDogJ1RoZSBkZXNjcmlwdGlvbiBvZiB0aGUgQXBwLicsXG5cdH0pXG5cdHB1YmxpYyBkZXNjcmlwdGlvbjogc3RyaW5nO1xuXG5cdEBDb2x1bW4oJ3ZhcmNoYXInLCB7XG5cdFx0bGVuZ3RoOiA2NCwgYXJyYXk6IHRydWUsXG5cdFx0Y29tbWVudDogJ1RoZSBwZXJtaXNzaW9uIG9mIHRoZSBBcHAuJyxcblx0fSlcblx0cHVibGljIHBlcm1pc3Npb246IHN0cmluZ1tdO1xuXG5cdEBDb2x1bW4oJ3ZhcmNoYXInLCB7XG5cdFx0bGVuZ3RoOiA1MTIsIG51bGxhYmxlOiB0cnVlLFxuXHRcdGNvbW1lbnQ6ICdUaGUgY2FsbGJhY2tVcmwgb2YgdGhlIEFwcC4nLFxuXHR9KVxuXHRwdWJsaWMgY2FsbGJhY2tVcmw6IHN0cmluZyB8IG51bGw7XG59XG4iXSwibmFtZXMiOlsiRW50aXR5IiwiUHJpbWFyeUNvbHVtbiIsIkNvbHVtbiIsIkluZGV4IiwiTWFueVRvT25lIiwiaWQiLCJNaVVzZXIiLCJNaUFwcCIsInVzZXJJZCIsInVzZXIiLCJzZWNyZXQiLCJuYW1lIiwiZGVzY3JpcHRpb24iLCJwZXJtaXNzaW9uIiwiY2FsbGJhY2tVcmwiLCJudWxsYWJsZSIsImNvbW1lbnQiLCJvbkRlbGV0ZSIsImxlbmd0aCIsImFycmF5Il0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxNQUFNLEVBQUVDLGFBQWEsRUFBRUMsTUFBTSxFQUFFQyxLQUFLLEVBQUVDLFNBQVMsUUFBUSxVQUFVO0FBQzFFLFNBQVNDLEVBQUUsUUFBUSxlQUFlO0FBQ2xDLFNBQVNDLE1BQU0sUUFBUSxZQUFZO0FBR25DLE9BQU8sTUFBTUM7SUFFTEYsR0FBVztJQVFYRyxPQUE0QjtJQU01QkMsS0FBb0I7SUFPcEJDLE9BQWU7SUFNZkMsS0FBYTtJQU1iQyxZQUFvQjtJQU1wQkMsV0FBcUI7SUFNckJDLFlBQTJCO0FBQ25DOzs7Ozs7OztRQTFDRSxHQUFHVCxJQUFJO1FBQ1BVLFVBQVU7UUFDVkMsU0FBUzs7Ozs7a0JBSU9WO1FBQ2hCVyxVQUFVO1FBQ1ZGLFVBQVU7Ozs7Ozs7UUFNVkcsUUFBUTtRQUNSRixTQUFTOzs7Ozs7UUFLVEUsUUFBUTtRQUNSRixTQUFTOzs7Ozs7UUFLVEUsUUFBUTtRQUNSRixTQUFTOzs7Ozs7UUFLVEUsUUFBUTtRQUFJQyxPQUFPO1FBQ25CSCxTQUFTOzs7Ozs7UUFLVEUsUUFBUTtRQUFLSCxVQUFVO1FBQ3ZCQyxTQUFTIn0=