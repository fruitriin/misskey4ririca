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
 * SPDX-FileCopyrightText: syuilo and misskey-project , Type4ny-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */ import { Inject, Injectable } from "@nestjs/common";
import { In } from "typeorm";
import { IdService } from "./IdService.js";
import { DI } from "../di-symbols.js";
import { bindThis } from "../decorators.js";
import { CacheService } from "./CacheService.js";
export class UserRenoteMutingService {
    renoteMutingsRepository;
    idService;
    cacheService;
    constructor(renoteMutingsRepository, idService, cacheService){
        this.renoteMutingsRepository = renoteMutingsRepository;
        this.idService = idService;
        this.cacheService = cacheService;
    }
    async mute(user, target, expiresAt = null) {
        await this.renoteMutingsRepository.insert({
            id: this.idService.gen(),
            muterId: user.id,
            muteeId: target.id
        });
        await this.cacheService.renoteMutingsCache.refresh(user.id);
    }
    async unmute(mutings) {
        if (mutings.length === 0) return;
        await this.renoteMutingsRepository.delete({
            id: In(mutings.map((m)=>m.id))
        });
        const muterIds = [
            ...new Set(mutings.map((m)=>m.muterId))
        ];
        for (const muterId of muterIds){
            await this.cacheService.renoteMutingsCache.refresh(muterId);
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
], UserRenoteMutingService.prototype, "mute", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Array
    ]),
    _ts_metadata("design:returntype", Promise)
], UserRenoteMutingService.prototype, "unmute", null);
UserRenoteMutingService = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.renoteMutingsRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof RenoteMutingsRepository === "undefined" ? Object : RenoteMutingsRepository,
        typeof IdService === "undefined" ? Object : IdService,
        typeof CacheService === "undefined" ? Object : CacheService
    ])
], UserRenoteMutingService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9jb3JlL1VzZXJSZW5vdGVNdXRpbmdTZXJ2aWNlLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdCAsIFR5cGU0bnktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBJbmplY3QsIEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgeyBJbiB9IGZyb20gJ3R5cGVvcm0nO1xuaW1wb3J0IHR5cGUgeyBSZW5vdGVNdXRpbmdzUmVwb3NpdG9yeSB9IGZyb20gJ0AvbW9kZWxzL18uanMnO1xuaW1wb3J0IHR5cGUgeyBNaVJlbm90ZU11dGluZyB9IGZyb20gJ0AvbW9kZWxzL1Jlbm90ZU11dGluZy5qcyc7XG5cbmltcG9ydCB7IElkU2VydmljZSB9IGZyb20gJ0AvY29yZS9JZFNlcnZpY2UuanMnO1xuaW1wb3J0IHR5cGUgeyBNaVVzZXIgfSBmcm9tICdAL21vZGVscy9Vc2VyLmpzJztcbmltcG9ydCB7IERJIH0gZnJvbSAnQC9kaS1zeW1ib2xzLmpzJztcbmltcG9ydCB7IGJpbmRUaGlzIH0gZnJvbSAnQC9kZWNvcmF0b3JzLmpzJztcbmltcG9ydCB7IENhY2hlU2VydmljZSB9IGZyb20gJ0AvY29yZS9DYWNoZVNlcnZpY2UuanMnO1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgY2xhc3MgVXNlclJlbm90ZU11dGluZ1NlcnZpY2Uge1xuXHRjb25zdHJ1Y3Rvcihcblx0XHRASW5qZWN0KERJLnJlbm90ZU11dGluZ3NSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgcmVub3RlTXV0aW5nc1JlcG9zaXRvcnk6IFJlbm90ZU11dGluZ3NSZXBvc2l0b3J5LFxuXG5cdFx0cHJpdmF0ZSBpZFNlcnZpY2U6IElkU2VydmljZSxcblx0XHRwcml2YXRlIGNhY2hlU2VydmljZTogQ2FjaGVTZXJ2aWNlLFxuXHQpIHtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgbXV0ZSh1c2VyOiBNaVVzZXIsIHRhcmdldDogTWlVc2VyLCBleHBpcmVzQXQ6IERhdGUgfCBudWxsID0gbnVsbCk6IFByb21pc2U8dm9pZD4ge1xuXHRcdGF3YWl0IHRoaXMucmVub3RlTXV0aW5nc1JlcG9zaXRvcnkuaW5zZXJ0KHtcblx0XHRcdGlkOiB0aGlzLmlkU2VydmljZS5nZW4oKSxcblx0XHRcdG11dGVySWQ6IHVzZXIuaWQsXG5cdFx0XHRtdXRlZUlkOiB0YXJnZXQuaWQsXG5cdFx0fSk7XG5cblx0XHRhd2FpdCB0aGlzLmNhY2hlU2VydmljZS5yZW5vdGVNdXRpbmdzQ2FjaGUucmVmcmVzaCh1c2VyLmlkKTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgdW5tdXRlKG11dGluZ3M6IE1pUmVub3RlTXV0aW5nW10pOiBQcm9taXNlPHZvaWQ+IHtcblx0XHRpZiAobXV0aW5ncy5sZW5ndGggPT09IDApIHJldHVybjtcblxuXHRcdGF3YWl0IHRoaXMucmVub3RlTXV0aW5nc1JlcG9zaXRvcnkuZGVsZXRlKHtcblx0XHRcdGlkOiBJbihtdXRpbmdzLm1hcChtID0+IG0uaWQpKSxcblx0XHR9KTtcblxuXHRcdGNvbnN0IG11dGVySWRzID0gWy4uLm5ldyBTZXQobXV0aW5ncy5tYXAobSA9PiBtLm11dGVySWQpKV07XG5cdFx0Zm9yIChjb25zdCBtdXRlcklkIG9mIG11dGVySWRzKSB7XG5cdFx0XHRhd2FpdCB0aGlzLmNhY2hlU2VydmljZS5yZW5vdGVNdXRpbmdzQ2FjaGUucmVmcmVzaChtdXRlcklkKTtcblx0XHR9XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJJbmplY3QiLCJJbmplY3RhYmxlIiwiSW4iLCJJZFNlcnZpY2UiLCJESSIsImJpbmRUaGlzIiwiQ2FjaGVTZXJ2aWNlIiwiVXNlclJlbm90ZU11dGluZ1NlcnZpY2UiLCJyZW5vdGVNdXRpbmdzUmVwb3NpdG9yeSIsImlkU2VydmljZSIsImNhY2hlU2VydmljZSIsIm11dGUiLCJ1c2VyIiwidGFyZ2V0IiwiZXhwaXJlc0F0IiwiaW5zZXJ0IiwiaWQiLCJnZW4iLCJtdXRlcklkIiwibXV0ZWVJZCIsInJlbm90ZU11dGluZ3NDYWNoZSIsInJlZnJlc2giLCJ1bm11dGUiLCJtdXRpbmdzIiwibGVuZ3RoIiwiZGVsZXRlIiwibWFwIiwibSIsIm11dGVySWRzIiwiU2V0Il0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLE1BQU0sRUFBRUMsVUFBVSxRQUFRLGlCQUFpQjtBQUNwRCxTQUFTQyxFQUFFLFFBQVEsVUFBVTtBQUk3QixTQUFTQyxTQUFTLFFBQVEsaUJBQXNCO0FBRWhELFNBQVNDLEVBQUUsUUFBUSxtQkFBa0I7QUFDckMsU0FBU0MsUUFBUSxRQUFRLG1CQUFrQjtBQUMzQyxTQUFTQyxZQUFZLFFBQVEsb0JBQXlCO0FBR3RELE9BQU8sTUFBTUM7Ozs7SUFDWixZQUNDLEFBQ1FDLHVCQUFnRCxFQUV4RCxBQUFRQyxTQUFvQixFQUM1QixBQUFRQyxZQUEwQixDQUNqQzthQUpPRiwwQkFBQUE7YUFFQUMsWUFBQUE7YUFDQUMsZUFBQUE7SUFFVDtJQUVBLE1BQ2FDLEtBQUtDLElBQVksRUFBRUMsTUFBYyxFQUFFQyxZQUF5QixJQUFJLEVBQWlCO1FBQzdGLE1BQU0sSUFBSSxDQUFDTix1QkFBdUIsQ0FBQ08sTUFBTSxDQUFDO1lBQ3pDQyxJQUFJLElBQUksQ0FBQ1AsU0FBUyxDQUFDUSxHQUFHO1lBQ3RCQyxTQUFTTixLQUFLSSxFQUFFO1lBQ2hCRyxTQUFTTixPQUFPRyxFQUFFO1FBQ25CO1FBRUEsTUFBTSxJQUFJLENBQUNOLFlBQVksQ0FBQ1Usa0JBQWtCLENBQUNDLE9BQU8sQ0FBQ1QsS0FBS0ksRUFBRTtJQUMzRDtJQUVBLE1BQ2FNLE9BQU9DLE9BQXlCLEVBQWlCO1FBQzdELElBQUlBLFFBQVFDLE1BQU0sS0FBSyxHQUFHO1FBRTFCLE1BQU0sSUFBSSxDQUFDaEIsdUJBQXVCLENBQUNpQixNQUFNLENBQUM7WUFDekNULElBQUlkLEdBQUdxQixRQUFRRyxHQUFHLENBQUNDLENBQUFBLElBQUtBLEVBQUVYLEVBQUU7UUFDN0I7UUFFQSxNQUFNWSxXQUFXO2VBQUksSUFBSUMsSUFBSU4sUUFBUUcsR0FBRyxDQUFDQyxDQUFBQSxJQUFLQSxFQUFFVCxPQUFPO1NBQUc7UUFDMUQsS0FBSyxNQUFNQSxXQUFXVSxTQUFVO1lBQy9CLE1BQU0sSUFBSSxDQUFDbEIsWUFBWSxDQUFDVSxrQkFBa0IsQ0FBQ0MsT0FBTyxDQUFDSDtRQUNwRDtJQUNEO0FBQ0Q7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OzsyQkFoQ2FWIn0=