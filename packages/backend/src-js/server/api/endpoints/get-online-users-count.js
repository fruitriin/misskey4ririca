function _ts_decorate(decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for(var i = decorators.length - 1; i >= 0; i--)if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
}
function _ts_metadata(k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
}
function _ts_param(paramIndex, decorator) {
    return function(target, key) {
        decorator(target, key, paramIndex);
    };
}
/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */ import { MoreThan } from "typeorm";
import { Inject, Injectable } from "@nestjs/common";
import { USER_ONLINE_THRESHOLD } from "../../../const.js";
import { Endpoint } from "../endpoint-base.js";
import { DI } from "../../../di-symbols.js";
export const meta = {
    tags: [
        'meta'
    ],
    requireCredential: false,
    allowGet: true,
    cacheSec: 60 * 1,
    res: {
        type: 'object',
        optional: false,
        nullable: false,
        properties: {
            count: {
                type: 'number',
                nullable: false
            }
        }
    }
};
export const paramDef = {
    type: 'object',
    properties: {},
    required: []
};
export default class _class extends Endpoint {
    usersRepository;
    constructor(usersRepository){
        super(meta, paramDef, async ()=>{
            const count = await this.usersRepository.countBy({
                lastActiveDate: MoreThan(new Date(Date.now() - USER_ONLINE_THRESHOLD))
            });
            return {
                count
            };
        }), this.usersRepository = usersRepository;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.usersRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof UsersRepository === "undefined" ? Object : UsersRepository
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9nZXQtb25saW5lLXVzZXJzLWNvdW50LnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBNb3JlVGhhbiB9IGZyb20gJ3R5cGVvcm0nO1xuaW1wb3J0IHsgSW5qZWN0LCBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHsgVVNFUl9PTkxJTkVfVEhSRVNIT0xEIH0gZnJvbSAnQC9jb25zdC5qcyc7XG5pbXBvcnQgdHlwZSB7IFVzZXJzUmVwb3NpdG9yeSB9IGZyb20gJ0AvbW9kZWxzL18uanMnO1xuaW1wb3J0IHsgRW5kcG9pbnQgfSBmcm9tICdAL3NlcnZlci9hcGkvZW5kcG9pbnQtYmFzZS5qcyc7XG5pbXBvcnQgeyBESSB9IGZyb20gJ0AvZGktc3ltYm9scy5qcyc7XG5cbmV4cG9ydCBjb25zdCBtZXRhID0ge1xuXHR0YWdzOiBbJ21ldGEnXSxcblxuXHRyZXF1aXJlQ3JlZGVudGlhbDogZmFsc2UsXG5cdGFsbG93R2V0OiB0cnVlLFxuXHRjYWNoZVNlYzogNjAgKiAxLFxuXHRyZXM6IHtcblx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRwcm9wZXJ0aWVzOiB7XG5cdFx0XHRjb3VudDoge1xuXHRcdFx0XHR0eXBlOiAnbnVtYmVyJyxcblx0XHRcdFx0bnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0fSxcblx0XHR9LFxuXHR9LFxufSBhcyBjb25zdDtcblxuZXhwb3J0IGNvbnN0IHBhcmFtRGVmID0ge1xuXHR0eXBlOiAnb2JqZWN0Jyxcblx0cHJvcGVydGllczoge30sXG5cdHJlcXVpcmVkOiBbXSxcbn0gYXMgY29uc3Q7XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBkZWZhdWx0IGNsYXNzIGV4dGVuZHMgRW5kcG9pbnQ8dHlwZW9mIG1ldGEsIHR5cGVvZiBwYXJhbURlZj4geyAvLyBlc2xpbnQtZGlzYWJsZS1saW5lIGltcG9ydC9uby1kZWZhdWx0LWV4cG9ydFxuXHRjb25zdHJ1Y3Rvcihcblx0XHRASW5qZWN0KERJLnVzZXJzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIHVzZXJzUmVwb3NpdG9yeTogVXNlcnNSZXBvc2l0b3J5LFxuXHQpIHtcblx0XHRzdXBlcihtZXRhLCBwYXJhbURlZiwgYXN5bmMgKCkgPT4ge1xuXHRcdFx0Y29uc3QgY291bnQgPSBhd2FpdCB0aGlzLnVzZXJzUmVwb3NpdG9yeS5jb3VudEJ5KHtcblx0XHRcdFx0bGFzdEFjdGl2ZURhdGU6IE1vcmVUaGFuKG5ldyBEYXRlKERhdGUubm93KCkgLSBVU0VSX09OTElORV9USFJFU0hPTEQpKSxcblx0XHRcdH0pO1xuXG5cdFx0XHRyZXR1cm4ge1xuXHRcdFx0XHRjb3VudCxcblx0XHRcdH07XG5cdFx0fSk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJNb3JlVGhhbiIsIkluamVjdCIsIkluamVjdGFibGUiLCJVU0VSX09OTElORV9USFJFU0hPTEQiLCJFbmRwb2ludCIsIkRJIiwibWV0YSIsInRhZ3MiLCJyZXF1aXJlQ3JlZGVudGlhbCIsImFsbG93R2V0IiwiY2FjaGVTZWMiLCJyZXMiLCJ0eXBlIiwib3B0aW9uYWwiLCJudWxsYWJsZSIsInByb3BlcnRpZXMiLCJjb3VudCIsInBhcmFtRGVmIiwicmVxdWlyZWQiLCJ1c2Vyc1JlcG9zaXRvcnkiLCJjb3VudEJ5IiwibGFzdEFjdGl2ZURhdGUiLCJEYXRlIiwibm93Il0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLFFBQVEsUUFBUSxVQUFVO0FBQ25DLFNBQVNDLE1BQU0sRUFBRUMsVUFBVSxRQUFRLGlCQUFpQjtBQUNwRCxTQUFTQyxxQkFBcUIsUUFBUSxvQkFBYTtBQUVuRCxTQUFTQyxRQUFRLFFBQVEsc0JBQWdDO0FBQ3pELFNBQVNDLEVBQUUsUUFBUSx5QkFBa0I7QUFFckMsT0FBTyxNQUFNQyxPQUFPO0lBQ25CQyxNQUFNO1FBQUM7S0FBTztJQUVkQyxtQkFBbUI7SUFDbkJDLFVBQVU7SUFDVkMsVUFBVSxLQUFLO0lBQ2ZDLEtBQUs7UUFDSkMsTUFBTTtRQUNOQyxVQUFVO1FBQU9DLFVBQVU7UUFDM0JDLFlBQVk7WUFDWEMsT0FBTztnQkFDTkosTUFBTTtnQkFDTkUsVUFBVTtZQUNYO1FBQ0Q7SUFDRDtBQUNELEVBQVc7QUFFWCxPQUFPLE1BQU1HLFdBQVc7SUFDdkJMLE1BQU07SUFDTkcsWUFBWSxDQUFDO0lBQ2JHLFVBQVUsRUFBRTtBQUNiLEVBQVc7QUFHWCxlQUFlLHFCQUFjZDs7SUFDNUIsWUFDQyxBQUNRZSxlQUFnQyxDQUN2QztRQUNELEtBQUssQ0FBQ2IsTUFBTVcsVUFBVTtZQUNyQixNQUFNRCxRQUFRLE1BQU0sSUFBSSxDQUFDRyxlQUFlLENBQUNDLE9BQU8sQ0FBQztnQkFDaERDLGdCQUFnQnJCLFNBQVMsSUFBSXNCLEtBQUtBLEtBQUtDLEdBQUcsS0FBS3BCO1lBQ2hEO1lBRUEsT0FBTztnQkFDTmE7WUFDRDtRQUNELFNBVlFHLGtCQUFBQTtJQVdUO0FBQ0Q7OzsyQkFiYUEifQ==