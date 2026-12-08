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
 */ import { Inject, Injectable } from "@nestjs/common";
import { In } from "typeorm";
import { IdService } from "./IdService.js";
import { DI } from "../di-symbols.js";
import { bindThis } from "../decorators.js";
import { CacheService } from "./CacheService.js";
export class UserMutingService {
    mutingsRepository;
    idService;
    cacheService;
    constructor(mutingsRepository, idService, cacheService){
        this.mutingsRepository = mutingsRepository;
        this.idService = idService;
        this.cacheService = cacheService;
    }
    async mute(user, target, expiresAt = null) {
        await this.mutingsRepository.insert({
            id: this.idService.gen(),
            expiresAt: expiresAt ?? null,
            muterId: user.id,
            muteeId: target.id
        });
        this.cacheService.userMutingsCache.refresh(user.id);
    }
    async unmute(mutings) {
        if (mutings.length === 0) return;
        await this.mutingsRepository.delete({
            id: In(mutings.map((m)=>m.id))
        });
        const muterIds = [
            ...new Set(mutings.map((m)=>m.muterId))
        ];
        for (const muterId of muterIds){
            this.cacheService.userMutingsCache.refresh(muterId);
        }
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiUser === "undefined" ? Object : MiUser,
        typeof MiUser === "undefined" ? Object : MiUser,
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], UserMutingService.prototype, "mute", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Array
    ]),
    _ts_metadata("design:returntype", Promise)
], UserMutingService.prototype, "unmute", null);
UserMutingService = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.mutingsRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MutingsRepository === "undefined" ? Object : MutingsRepository,
        typeof IdService === "undefined" ? Object : IdService,
        typeof CacheService === "undefined" ? Object : CacheService
    ])
], UserMutingService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9jb3JlL1VzZXJNdXRpbmdTZXJ2aWNlLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBJbmplY3QsIEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgeyBJbiB9IGZyb20gJ3R5cGVvcm0nO1xuaW1wb3J0IHR5cGUgeyBNdXRpbmdzUmVwb3NpdG9yeSwgTWlNdXRpbmcgfSBmcm9tICdAL21vZGVscy9fLmpzJztcbmltcG9ydCB7IElkU2VydmljZSB9IGZyb20gJ0AvY29yZS9JZFNlcnZpY2UuanMnO1xuaW1wb3J0IHR5cGUgeyBNaVVzZXIgfSBmcm9tICdAL21vZGVscy9Vc2VyLmpzJztcbmltcG9ydCB7IERJIH0gZnJvbSAnQC9kaS1zeW1ib2xzLmpzJztcbmltcG9ydCB7IGJpbmRUaGlzIH0gZnJvbSAnQC9kZWNvcmF0b3JzLmpzJztcbmltcG9ydCB7IENhY2hlU2VydmljZSB9IGZyb20gJ0AvY29yZS9DYWNoZVNlcnZpY2UuanMnO1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgY2xhc3MgVXNlck11dGluZ1NlcnZpY2Uge1xuXHRjb25zdHJ1Y3Rvcihcblx0XHRASW5qZWN0KERJLm11dGluZ3NSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgbXV0aW5nc1JlcG9zaXRvcnk6IE11dGluZ3NSZXBvc2l0b3J5LFxuXG5cdFx0cHJpdmF0ZSBpZFNlcnZpY2U6IElkU2VydmljZSxcblx0XHRwcml2YXRlIGNhY2hlU2VydmljZTogQ2FjaGVTZXJ2aWNlLFxuXHQpIHtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgbXV0ZSh1c2VyOiBNaVVzZXIsIHRhcmdldDogTWlVc2VyLCBleHBpcmVzQXQ6IERhdGUgfCBudWxsID0gbnVsbCk6IFByb21pc2U8dm9pZD4ge1xuXHRcdGF3YWl0IHRoaXMubXV0aW5nc1JlcG9zaXRvcnkuaW5zZXJ0KHtcblx0XHRcdGlkOiB0aGlzLmlkU2VydmljZS5nZW4oKSxcblx0XHRcdGV4cGlyZXNBdDogZXhwaXJlc0F0ID8/IG51bGwsXG5cdFx0XHRtdXRlcklkOiB1c2VyLmlkLFxuXHRcdFx0bXV0ZWVJZDogdGFyZ2V0LmlkLFxuXHRcdH0pO1xuXG5cdFx0dGhpcy5jYWNoZVNlcnZpY2UudXNlck11dGluZ3NDYWNoZS5yZWZyZXNoKHVzZXIuaWQpO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyB1bm11dGUobXV0aW5nczogTWlNdXRpbmdbXSk6IFByb21pc2U8dm9pZD4ge1xuXHRcdGlmIChtdXRpbmdzLmxlbmd0aCA9PT0gMCkgcmV0dXJuO1xuXG5cdFx0YXdhaXQgdGhpcy5tdXRpbmdzUmVwb3NpdG9yeS5kZWxldGUoe1xuXHRcdFx0aWQ6IEluKG11dGluZ3MubWFwKG0gPT4gbS5pZCkpLFxuXHRcdH0pO1xuXG5cdFx0Y29uc3QgbXV0ZXJJZHMgPSBbLi4ubmV3IFNldChtdXRpbmdzLm1hcChtID0+IG0ubXV0ZXJJZCkpXTtcblx0XHRmb3IgKGNvbnN0IG11dGVySWQgb2YgbXV0ZXJJZHMpIHtcblx0XHRcdHRoaXMuY2FjaGVTZXJ2aWNlLnVzZXJNdXRpbmdzQ2FjaGUucmVmcmVzaChtdXRlcklkKTtcblx0XHR9XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJJbmplY3QiLCJJbmplY3RhYmxlIiwiSW4iLCJJZFNlcnZpY2UiLCJESSIsImJpbmRUaGlzIiwiQ2FjaGVTZXJ2aWNlIiwiVXNlck11dGluZ1NlcnZpY2UiLCJtdXRpbmdzUmVwb3NpdG9yeSIsImlkU2VydmljZSIsImNhY2hlU2VydmljZSIsIm11dGUiLCJ1c2VyIiwidGFyZ2V0IiwiZXhwaXJlc0F0IiwiaW5zZXJ0IiwiaWQiLCJnZW4iLCJtdXRlcklkIiwibXV0ZWVJZCIsInVzZXJNdXRpbmdzQ2FjaGUiLCJyZWZyZXNoIiwidW5tdXRlIiwibXV0aW5ncyIsImxlbmd0aCIsImRlbGV0ZSIsIm1hcCIsIm0iLCJtdXRlcklkcyIsIlNldCJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxNQUFNLEVBQUVDLFVBQVUsUUFBUSxpQkFBaUI7QUFDcEQsU0FBU0MsRUFBRSxRQUFRLFVBQVU7QUFFN0IsU0FBU0MsU0FBUyxRQUFRLGlCQUFzQjtBQUVoRCxTQUFTQyxFQUFFLFFBQVEsbUJBQWtCO0FBQ3JDLFNBQVNDLFFBQVEsUUFBUSxtQkFBa0I7QUFDM0MsU0FBU0MsWUFBWSxRQUFRLG9CQUF5QjtBQUd0RCxPQUFPLE1BQU1DOzs7O0lBQ1osWUFDQyxBQUNRQyxpQkFBb0MsRUFFNUMsQUFBUUMsU0FBb0IsRUFDNUIsQUFBUUMsWUFBMEIsQ0FDakM7YUFKT0Ysb0JBQUFBO2FBRUFDLFlBQUFBO2FBQ0FDLGVBQUFBO0lBRVQ7SUFFQSxNQUNhQyxLQUFLQyxJQUFZLEVBQUVDLE1BQWMsRUFBRUMsWUFBeUIsSUFBSSxFQUFpQjtRQUM3RixNQUFNLElBQUksQ0FBQ04saUJBQWlCLENBQUNPLE1BQU0sQ0FBQztZQUNuQ0MsSUFBSSxJQUFJLENBQUNQLFNBQVMsQ0FBQ1EsR0FBRztZQUN0QkgsV0FBV0EsYUFBYTtZQUN4QkksU0FBU04sS0FBS0ksRUFBRTtZQUNoQkcsU0FBU04sT0FBT0csRUFBRTtRQUNuQjtRQUVBLElBQUksQ0FBQ04sWUFBWSxDQUFDVSxnQkFBZ0IsQ0FBQ0MsT0FBTyxDQUFDVCxLQUFLSSxFQUFFO0lBQ25EO0lBRUEsTUFDYU0sT0FBT0MsT0FBbUIsRUFBaUI7UUFDdkQsSUFBSUEsUUFBUUMsTUFBTSxLQUFLLEdBQUc7UUFFMUIsTUFBTSxJQUFJLENBQUNoQixpQkFBaUIsQ0FBQ2lCLE1BQU0sQ0FBQztZQUNuQ1QsSUFBSWQsR0FBR3FCLFFBQVFHLEdBQUcsQ0FBQ0MsQ0FBQUEsSUFBS0EsRUFBRVgsRUFBRTtRQUM3QjtRQUVBLE1BQU1ZLFdBQVc7ZUFBSSxJQUFJQyxJQUFJTixRQUFRRyxHQUFHLENBQUNDLENBQUFBLElBQUtBLEVBQUVULE9BQU87U0FBRztRQUMxRCxLQUFLLE1BQU1BLFdBQVdVLFNBQVU7WUFDL0IsSUFBSSxDQUFDbEIsWUFBWSxDQUFDVSxnQkFBZ0IsQ0FBQ0MsT0FBTyxDQUFDSDtRQUM1QztJQUNEO0FBQ0Q7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OzsyQkFqQ2FWIn0=