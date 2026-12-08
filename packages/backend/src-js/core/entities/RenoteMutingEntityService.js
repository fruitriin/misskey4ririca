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
import { DI } from "../../di-symbols.js";
import { awaitAll } from "../../misc/prelude/await-all.js";
import { bindThis } from "../../decorators.js";
import { IdService } from "../IdService.js";
import { UserEntityService } from "./UserEntityService.js";
export class RenoteMutingEntityService {
    renoteMutingsRepository;
    userEntityService;
    idService;
    constructor(renoteMutingsRepository, userEntityService, idService){
        this.renoteMutingsRepository = renoteMutingsRepository;
        this.userEntityService = userEntityService;
        this.idService = idService;
    }
    async pack(src, me, hints) {
        const muting = typeof src === 'object' ? src : await this.renoteMutingsRepository.findOneByOrFail({
            id: src
        });
        return await awaitAll({
            id: muting.id,
            createdAt: this.idService.parse(muting.id).date.toISOString(),
            muteeId: muting.muteeId,
            mutee: hints?.packedMutee ?? this.userEntityService.pack(muting.muteeId, me, {
                schema: 'UserDetailedNotMe'
            })
        });
    }
    async packMany(mutings, me) {
        const _users = mutings.map(({ mutee, muteeId })=>mutee ?? muteeId);
        const _userMap = await this.userEntityService.packMany(_users, me, {
            schema: 'UserDetailedNotMe'
        }).then((users)=>new Map(users.map((u)=>[
                    u.id,
                    u
                ])));
        return Promise.all(mutings.map((muting)=>this.pack(muting, me, {
                packedMutee: _userMap.get(muting.muteeId)
            })));
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        Object,
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], RenoteMutingEntityService.prototype, "pack", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Array,
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], RenoteMutingEntityService.prototype, "packMany", null);
RenoteMutingEntityService = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.renoteMutingsRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof RenoteMutingsRepository === "undefined" ? Object : RenoteMutingsRepository,
        typeof UserEntityService === "undefined" ? Object : UserEntityService,
        typeof IdService === "undefined" ? Object : IdService
    ])
], RenoteMutingEntityService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uL3NyYy9jb3JlL2VudGl0aWVzL1Jlbm90ZU11dGluZ0VudGl0eVNlcnZpY2UudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEluamVjdCwgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB7IERJIH0gZnJvbSAnQC9kaS1zeW1ib2xzLmpzJztcbmltcG9ydCB0eXBlIHsgUmVub3RlTXV0aW5nc1JlcG9zaXRvcnkgfSBmcm9tICdAL21vZGVscy9fLmpzJztcbmltcG9ydCB7IGF3YWl0QWxsIH0gZnJvbSAnQC9taXNjL3ByZWx1ZGUvYXdhaXQtYWxsLmpzJztcbmltcG9ydCB0eXBlIHsgUGFja2VkIH0gZnJvbSAnQC9taXNjL2pzb24tc2NoZW1hLmpzJztcbmltcG9ydCB0eXBlIHsgfSBmcm9tICdAL21vZGVscy9CbG9ja2luZy5qcyc7XG5pbXBvcnQgdHlwZSB7IE1pVXNlciB9IGZyb20gJ0AvbW9kZWxzL1VzZXIuanMnO1xuaW1wb3J0IHR5cGUgeyBNaVJlbm90ZU11dGluZyB9IGZyb20gJ0AvbW9kZWxzL1Jlbm90ZU11dGluZy5qcyc7XG5pbXBvcnQgeyBiaW5kVGhpcyB9IGZyb20gJ0AvZGVjb3JhdG9ycy5qcyc7XG5pbXBvcnQgeyBJZFNlcnZpY2UgfSBmcm9tICdAL2NvcmUvSWRTZXJ2aWNlLmpzJztcbmltcG9ydCB7IFVzZXJFbnRpdHlTZXJ2aWNlIH0gZnJvbSAnLi9Vc2VyRW50aXR5U2VydmljZS5qcyc7XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBjbGFzcyBSZW5vdGVNdXRpbmdFbnRpdHlTZXJ2aWNlIHtcblx0Y29uc3RydWN0b3IoXG5cdFx0QEluamVjdChESS5yZW5vdGVNdXRpbmdzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIHJlbm90ZU11dGluZ3NSZXBvc2l0b3J5OiBSZW5vdGVNdXRpbmdzUmVwb3NpdG9yeSxcblxuXHRcdHByaXZhdGUgdXNlckVudGl0eVNlcnZpY2U6IFVzZXJFbnRpdHlTZXJ2aWNlLFxuXHRcdHByaXZhdGUgaWRTZXJ2aWNlOiBJZFNlcnZpY2UsXG5cdCkge1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyBwYWNrKFxuXHRcdHNyYzogTWlSZW5vdGVNdXRpbmdbJ2lkJ10gfCBNaVJlbm90ZU11dGluZyxcblx0XHRtZT86IHsgaWQ6IE1pVXNlclsnaWQnXSB9IHwgbnVsbCB8IHVuZGVmaW5lZCxcblx0XHRoaW50cz86IHtcblx0XHRcdHBhY2tlZE11dGVlPzogUGFja2VkPCdVc2VyRGV0YWlsZWROb3RNZSc+XG5cdFx0fSxcblx0KTogUHJvbWlzZTxQYWNrZWQ8J1Jlbm90ZU11dGluZyc+PiB7XG5cdFx0Y29uc3QgbXV0aW5nID0gdHlwZW9mIHNyYyA9PT0gJ29iamVjdCcgPyBzcmMgOiBhd2FpdCB0aGlzLnJlbm90ZU11dGluZ3NSZXBvc2l0b3J5LmZpbmRPbmVCeU9yRmFpbCh7IGlkOiBzcmMgfSk7XG5cblx0XHRyZXR1cm4gYXdhaXQgYXdhaXRBbGwoe1xuXHRcdFx0aWQ6IG11dGluZy5pZCxcblx0XHRcdGNyZWF0ZWRBdDogdGhpcy5pZFNlcnZpY2UucGFyc2UobXV0aW5nLmlkKS5kYXRlLnRvSVNPU3RyaW5nKCksXG5cdFx0XHRtdXRlZUlkOiBtdXRpbmcubXV0ZWVJZCxcblx0XHRcdG11dGVlOiBoaW50cz8ucGFja2VkTXV0ZWUgPz8gdGhpcy51c2VyRW50aXR5U2VydmljZS5wYWNrKG11dGluZy5tdXRlZUlkLCBtZSwge1xuXHRcdFx0XHRzY2hlbWE6ICdVc2VyRGV0YWlsZWROb3RNZScsXG5cdFx0XHR9KSxcblx0XHR9KTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgcGFja01hbnkoXG5cdFx0bXV0aW5nczogTWlSZW5vdGVNdXRpbmdbXSxcblx0XHRtZTogeyBpZDogTWlVc2VyWydpZCddIH0sXG5cdCkge1xuXHRcdGNvbnN0IF91c2VycyA9IG11dGluZ3MubWFwKCh7IG11dGVlLCBtdXRlZUlkIH0pID0+IG11dGVlID8/IG11dGVlSWQpO1xuXHRcdGNvbnN0IF91c2VyTWFwID0gYXdhaXQgdGhpcy51c2VyRW50aXR5U2VydmljZS5wYWNrTWFueShfdXNlcnMsIG1lLCB7IHNjaGVtYTogJ1VzZXJEZXRhaWxlZE5vdE1lJyB9KVxuXHRcdFx0LnRoZW4odXNlcnMgPT4gbmV3IE1hcCh1c2Vycy5tYXAodSA9PiBbdS5pZCwgdV0pKSk7XG5cdFx0cmV0dXJuIFByb21pc2UuYWxsKG11dGluZ3MubWFwKG11dGluZyA9PiB0aGlzLnBhY2sobXV0aW5nLCBtZSwgeyBwYWNrZWRNdXRlZTogX3VzZXJNYXAuZ2V0KG11dGluZy5tdXRlZUlkKSB9KSkpO1xuXHR9XG59XG5cbiJdLCJuYW1lcyI6WyJJbmplY3QiLCJJbmplY3RhYmxlIiwiREkiLCJhd2FpdEFsbCIsImJpbmRUaGlzIiwiSWRTZXJ2aWNlIiwiVXNlckVudGl0eVNlcnZpY2UiLCJSZW5vdGVNdXRpbmdFbnRpdHlTZXJ2aWNlIiwicmVub3RlTXV0aW5nc1JlcG9zaXRvcnkiLCJ1c2VyRW50aXR5U2VydmljZSIsImlkU2VydmljZSIsInBhY2siLCJzcmMiLCJtZSIsImhpbnRzIiwibXV0aW5nIiwiZmluZE9uZUJ5T3JGYWlsIiwiaWQiLCJjcmVhdGVkQXQiLCJwYXJzZSIsImRhdGUiLCJ0b0lTT1N0cmluZyIsIm11dGVlSWQiLCJtdXRlZSIsInBhY2tlZE11dGVlIiwic2NoZW1hIiwicGFja01hbnkiLCJtdXRpbmdzIiwiX3VzZXJzIiwibWFwIiwiX3VzZXJNYXAiLCJ0aGVuIiwidXNlcnMiLCJNYXAiLCJ1IiwiUHJvbWlzZSIsImFsbCIsImdldCJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxNQUFNLEVBQUVDLFVBQVUsUUFBUSxpQkFBaUI7QUFDcEQsU0FBU0MsRUFBRSxRQUFRLHNCQUFrQjtBQUVyQyxTQUFTQyxRQUFRLFFBQVEsa0NBQThCO0FBS3ZELFNBQVNDLFFBQVEsUUFBUSxzQkFBa0I7QUFDM0MsU0FBU0MsU0FBUyxRQUFRLGtCQUFzQjtBQUNoRCxTQUFTQyxpQkFBaUIsUUFBUSx5QkFBeUI7QUFHM0QsT0FBTyxNQUFNQzs7OztJQUNaLFlBQ0MsQUFDUUMsdUJBQWdELEVBRXhELEFBQVFDLGlCQUFvQyxFQUM1QyxBQUFRQyxTQUFvQixDQUMzQjthQUpPRiwwQkFBQUE7YUFFQUMsb0JBQUFBO2FBQ0FDLFlBQUFBO0lBRVQ7SUFFQSxNQUNhQyxLQUNaQyxHQUEwQyxFQUMxQ0MsRUFBNEMsRUFDNUNDLEtBRUMsRUFDaUM7UUFDbEMsTUFBTUMsU0FBUyxPQUFPSCxRQUFRLFdBQVdBLE1BQU0sTUFBTSxJQUFJLENBQUNKLHVCQUF1QixDQUFDUSxlQUFlLENBQUM7WUFBRUMsSUFBSUw7UUFBSTtRQUU1RyxPQUFPLE1BQU1ULFNBQVM7WUFDckJjLElBQUlGLE9BQU9FLEVBQUU7WUFDYkMsV0FBVyxJQUFJLENBQUNSLFNBQVMsQ0FBQ1MsS0FBSyxDQUFDSixPQUFPRSxFQUFFLEVBQUVHLElBQUksQ0FBQ0MsV0FBVztZQUMzREMsU0FBU1AsT0FBT08sT0FBTztZQUN2QkMsT0FBT1QsT0FBT1UsZUFBZSxJQUFJLENBQUNmLGlCQUFpQixDQUFDRSxJQUFJLENBQUNJLE9BQU9PLE9BQU8sRUFBRVQsSUFBSTtnQkFDNUVZLFFBQVE7WUFDVDtRQUNEO0lBQ0Q7SUFFQSxNQUNhQyxTQUNaQyxPQUF5QixFQUN6QmQsRUFBd0IsRUFDdkI7UUFDRCxNQUFNZSxTQUFTRCxRQUFRRSxHQUFHLENBQUMsQ0FBQyxFQUFFTixLQUFLLEVBQUVELE9BQU8sRUFBRSxHQUFLQyxTQUFTRDtRQUM1RCxNQUFNUSxXQUFXLE1BQU0sSUFBSSxDQUFDckIsaUJBQWlCLENBQUNpQixRQUFRLENBQUNFLFFBQVFmLElBQUk7WUFBRVksUUFBUTtRQUFvQixHQUMvRk0sSUFBSSxDQUFDQyxDQUFBQSxRQUFTLElBQUlDLElBQUlELE1BQU1ILEdBQUcsQ0FBQ0ssQ0FBQUEsSUFBSztvQkFBQ0EsRUFBRWpCLEVBQUU7b0JBQUVpQjtpQkFBRTtRQUNoRCxPQUFPQyxRQUFRQyxHQUFHLENBQUNULFFBQVFFLEdBQUcsQ0FBQ2QsQ0FBQUEsU0FBVSxJQUFJLENBQUNKLElBQUksQ0FBQ0ksUUFBUUYsSUFBSTtnQkFBRVcsYUFBYU0sU0FBU08sR0FBRyxDQUFDdEIsT0FBT08sT0FBTztZQUFFO0lBQzVHO0FBQ0Q7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7MkJBdENhZCJ9