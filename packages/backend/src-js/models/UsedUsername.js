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
 */ import { PrimaryColumn, Entity, Column } from "typeorm";
export class MiUsedUsername {
    username;
    createdAt;
    constructor(data){
        if (data == null) return;
        for (const [k, v] of Object.entries(data)){
            this[k] = v;
        }
    }
}
_ts_decorate([
    PrimaryColumn('varchar', {
        length: 128
    }),
    _ts_metadata("design:type", String)
], MiUsedUsername.prototype, "username", void 0);
_ts_decorate([
    Column('timestamp with time zone'),
    _ts_metadata("design:type", typeof Date === "undefined" ? Object : Date)
], MiUsedUsername.prototype, "createdAt", void 0);
MiUsedUsername = _ts_decorate([
    Entity('used_username'),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof Partial === "undefined" ? Object : Partial
    ])
], MiUsedUsername);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9tb2RlbHMvVXNlZFVzZXJuYW1lLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBQcmltYXJ5Q29sdW1uLCBFbnRpdHksIENvbHVtbiB9IGZyb20gJ3R5cGVvcm0nO1xuXG5ARW50aXR5KCd1c2VkX3VzZXJuYW1lJylcbmV4cG9ydCBjbGFzcyBNaVVzZWRVc2VybmFtZSB7XG5cdEBQcmltYXJ5Q29sdW1uKCd2YXJjaGFyJywge1xuXHRcdGxlbmd0aDogMTI4LFxuXHR9KVxuXHRwdWJsaWMgdXNlcm5hbWU6IHN0cmluZztcblxuXHRAQ29sdW1uKCd0aW1lc3RhbXAgd2l0aCB0aW1lIHpvbmUnKVxuXHRwdWJsaWMgY3JlYXRlZEF0OiBEYXRlO1xuXG5cdGNvbnN0cnVjdG9yKGRhdGE6IFBhcnRpYWw8TWlVc2VkVXNlcm5hbWU+KSB7XG5cdFx0aWYgKGRhdGEgPT0gbnVsbCkgcmV0dXJuO1xuXG5cdFx0Zm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMoZGF0YSkpIHtcblx0XHRcdCh0aGlzIGFzIGFueSlba10gPSB2O1xuXHRcdH1cblx0fVxufVxuIl0sIm5hbWVzIjpbIlByaW1hcnlDb2x1bW4iLCJFbnRpdHkiLCJDb2x1bW4iLCJNaVVzZWRVc2VybmFtZSIsInVzZXJuYW1lIiwiY3JlYXRlZEF0IiwiZGF0YSIsImsiLCJ2IiwiT2JqZWN0IiwiZW50cmllcyIsImxlbmd0aCJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBU0EsYUFBYSxFQUFFQyxNQUFNLEVBQUVDLE1BQU0sUUFBUSxVQUFVO0FBR3hELE9BQU8sTUFBTUM7SUFJTEMsU0FBaUI7SUFHakJDLFVBQWdCO0lBRXZCLFlBQVlDLElBQTZCLENBQUU7UUFDMUMsSUFBSUEsUUFBUSxNQUFNO1FBRWxCLEtBQUssTUFBTSxDQUFDQyxHQUFHQyxFQUFFLElBQUlDLE9BQU9DLE9BQU8sQ0FBQ0osTUFBTztZQUMxQyxBQUFDLElBQUksQUFBUSxDQUFDQyxFQUFFLEdBQUdDO1FBQ3BCO0lBQ0Q7QUFDRDs7O1FBZEVHLFFBQVEifQ==