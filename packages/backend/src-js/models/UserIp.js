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
 */ import { Entity, Index, Column, PrimaryGeneratedColumn } from "typeorm";
import { id } from "./util/id.js";
export class MiUserIp {
    id;
    createdAt;
    userId;
    ip;
}
_ts_decorate([
    PrimaryGeneratedColumn(),
    _ts_metadata("design:type", String)
], MiUserIp.prototype, "id", void 0);
_ts_decorate([
    Column('timestamp with time zone', {}),
    _ts_metadata("design:type", typeof Date === "undefined" ? Object : Date)
], MiUserIp.prototype, "createdAt", void 0);
_ts_decorate([
    Index(),
    Column(id()),
    _ts_metadata("design:type", Object)
], MiUserIp.prototype, "userId", void 0);
_ts_decorate([
    Column('varchar', {
        length: 128
    }),
    _ts_metadata("design:type", String)
], MiUserIp.prototype, "ip", void 0);
MiUserIp = _ts_decorate([
    Entity('user_ip'),
    Index([
        'userId',
        'ip'
    ], {
        unique: true
    })
], MiUserIp);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9tb2RlbHMvVXNlcklwLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBFbnRpdHksIEluZGV4LCBDb2x1bW4sIFByaW1hcnlHZW5lcmF0ZWRDb2x1bW4gfSBmcm9tICd0eXBlb3JtJztcbmltcG9ydCB7IGlkIH0gZnJvbSAnLi91dGlsL2lkLmpzJztcbmltcG9ydCB0eXBlIHsgTWlVc2VyIH0gZnJvbSAnLi9Vc2VyLmpzJztcblxuQEVudGl0eSgndXNlcl9pcCcpXG5ASW5kZXgoWyd1c2VySWQnLCAnaXAnXSwgeyB1bmlxdWU6IHRydWUgfSlcbmV4cG9ydCBjbGFzcyBNaVVzZXJJcCB7XG5cdEBQcmltYXJ5R2VuZXJhdGVkQ29sdW1uKClcblx0cHVibGljIGlkOiBzdHJpbmc7XG5cblx0QENvbHVtbigndGltZXN0YW1wIHdpdGggdGltZSB6b25lJywge1xuXHR9KVxuXHRwdWJsaWMgY3JlYXRlZEF0OiBEYXRlO1xuXG5cdEBJbmRleCgpXG5cdEBDb2x1bW4oaWQoKSlcblx0cHVibGljIHVzZXJJZDogTWlVc2VyWydpZCddO1xuXG5cdEBDb2x1bW4oJ3ZhcmNoYXInLCB7XG5cdFx0bGVuZ3RoOiAxMjgsXG5cdH0pXG5cdHB1YmxpYyBpcDogc3RyaW5nO1xufVxuIl0sIm5hbWVzIjpbIkVudGl0eSIsIkluZGV4IiwiQ29sdW1uIiwiUHJpbWFyeUdlbmVyYXRlZENvbHVtbiIsImlkIiwiTWlVc2VySXAiLCJjcmVhdGVkQXQiLCJ1c2VySWQiLCJpcCIsImxlbmd0aCIsInVuaXF1ZSJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBU0EsTUFBTSxFQUFFQyxLQUFLLEVBQUVDLE1BQU0sRUFBRUMsc0JBQXNCLFFBQVEsVUFBVTtBQUN4RSxTQUFTQyxFQUFFLFFBQVEsZUFBZTtBQUtsQyxPQUFPLE1BQU1DO0lBRUxELEdBQVc7SUFJWEUsVUFBZ0I7SUFJaEJDLE9BQXFCO0lBS3JCQyxHQUFXO0FBQ25COzs7Ozs7Ozs7Ozs7Ozs7O1FBSEVDLFFBQVE7Ozs7Ozs7UUFkRjtRQUFVOztRQUFTQyxRQUFRIn0=