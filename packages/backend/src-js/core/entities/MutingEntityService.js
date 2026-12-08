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
export class MutingEntityService {
    mutingsRepository;
    userEntityService;
    idService;
    constructor(mutingsRepository, userEntityService, idService){
        this.mutingsRepository = mutingsRepository;
        this.userEntityService = userEntityService;
        this.idService = idService;
    }
    async pack(src, me, hints) {
        const muting = typeof src === 'object' ? src : await this.mutingsRepository.findOneByOrFail({
            id: src
        });
        return await awaitAll({
            id: muting.id,
            createdAt: this.idService.parse(muting.id).date.toISOString(),
            expiresAt: muting.expiresAt ? muting.expiresAt.toISOString() : null,
            muteeId: muting.muteeId,
            mutee: hints?.packedMutee ?? this.userEntityService.pack(muting.muteeId, me, {
                schema: 'UserDetailedNotMe'
            })
        });
    }
    async packMany(mutings, me) {
        const _mutees = mutings.map(({ mutee, muteeId })=>mutee ?? muteeId);
        const _userMap = await this.userEntityService.packMany(_mutees, me, {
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
], MutingEntityService.prototype, "pack", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Array,
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], MutingEntityService.prototype, "packMany", null);
MutingEntityService = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.mutingsRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MutingsRepository === "undefined" ? Object : MutingsRepository,
        typeof UserEntityService === "undefined" ? Object : UserEntityService,
        typeof IdService === "undefined" ? Object : IdService
    ])
], MutingEntityService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uL3NyYy9jb3JlL2VudGl0aWVzL011dGluZ0VudGl0eVNlcnZpY2UudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEluamVjdCwgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB7IERJIH0gZnJvbSAnQC9kaS1zeW1ib2xzLmpzJztcbmltcG9ydCB0eXBlIHsgTXV0aW5nc1JlcG9zaXRvcnkgfSBmcm9tICdAL21vZGVscy9fLmpzJztcbmltcG9ydCB7IGF3YWl0QWxsIH0gZnJvbSAnQC9taXNjL3ByZWx1ZGUvYXdhaXQtYWxsLmpzJztcbmltcG9ydCB0eXBlIHsgUGFja2VkIH0gZnJvbSAnQC9taXNjL2pzb24tc2NoZW1hLmpzJztcbmltcG9ydCB0eXBlIHsgfSBmcm9tICdAL21vZGVscy9CbG9ja2luZy5qcyc7XG5pbXBvcnQgdHlwZSB7IE1pVXNlciB9IGZyb20gJ0AvbW9kZWxzL1VzZXIuanMnO1xuaW1wb3J0IHR5cGUgeyBNaU11dGluZyB9IGZyb20gJ0AvbW9kZWxzL011dGluZy5qcyc7XG5pbXBvcnQgeyBiaW5kVGhpcyB9IGZyb20gJ0AvZGVjb3JhdG9ycy5qcyc7XG5pbXBvcnQgeyBJZFNlcnZpY2UgfSBmcm9tICdAL2NvcmUvSWRTZXJ2aWNlLmpzJztcbmltcG9ydCB7IFVzZXJFbnRpdHlTZXJ2aWNlIH0gZnJvbSAnLi9Vc2VyRW50aXR5U2VydmljZS5qcyc7XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBjbGFzcyBNdXRpbmdFbnRpdHlTZXJ2aWNlIHtcblx0Y29uc3RydWN0b3IoXG5cdFx0QEluamVjdChESS5tdXRpbmdzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIG11dGluZ3NSZXBvc2l0b3J5OiBNdXRpbmdzUmVwb3NpdG9yeSxcblxuXHRcdHByaXZhdGUgdXNlckVudGl0eVNlcnZpY2U6IFVzZXJFbnRpdHlTZXJ2aWNlLFxuXHRcdHByaXZhdGUgaWRTZXJ2aWNlOiBJZFNlcnZpY2UsXG5cdCkge1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyBwYWNrKFxuXHRcdHNyYzogTWlNdXRpbmdbJ2lkJ10gfCBNaU11dGluZyxcblx0XHRtZT86IHsgaWQ6IE1pVXNlclsnaWQnXSB9IHwgbnVsbCB8IHVuZGVmaW5lZCxcblx0XHRoaW50cz86IHtcblx0XHRcdHBhY2tlZE11dGVlPzogUGFja2VkPCdVc2VyRGV0YWlsZWROb3RNZSc+LFxuXHRcdH0sXG5cdCk6IFByb21pc2U8UGFja2VkPCdNdXRpbmcnPj4ge1xuXHRcdGNvbnN0IG11dGluZyA9IHR5cGVvZiBzcmMgPT09ICdvYmplY3QnID8gc3JjIDogYXdhaXQgdGhpcy5tdXRpbmdzUmVwb3NpdG9yeS5maW5kT25lQnlPckZhaWwoeyBpZDogc3JjIH0pO1xuXG5cdFx0cmV0dXJuIGF3YWl0IGF3YWl0QWxsKHtcblx0XHRcdGlkOiBtdXRpbmcuaWQsXG5cdFx0XHRjcmVhdGVkQXQ6IHRoaXMuaWRTZXJ2aWNlLnBhcnNlKG11dGluZy5pZCkuZGF0ZS50b0lTT1N0cmluZygpLFxuXHRcdFx0ZXhwaXJlc0F0OiBtdXRpbmcuZXhwaXJlc0F0ID8gbXV0aW5nLmV4cGlyZXNBdC50b0lTT1N0cmluZygpIDogbnVsbCxcblx0XHRcdG11dGVlSWQ6IG11dGluZy5tdXRlZUlkLFxuXHRcdFx0bXV0ZWU6IGhpbnRzPy5wYWNrZWRNdXRlZSA/PyB0aGlzLnVzZXJFbnRpdHlTZXJ2aWNlLnBhY2sobXV0aW5nLm11dGVlSWQsIG1lLCB7XG5cdFx0XHRcdHNjaGVtYTogJ1VzZXJEZXRhaWxlZE5vdE1lJyxcblx0XHRcdH0pLFxuXHRcdH0pO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyBwYWNrTWFueShcblx0XHRtdXRpbmdzOiBNaU11dGluZ1tdLFxuXHRcdG1lOiB7IGlkOiBNaVVzZXJbJ2lkJ10gfSxcblx0KSB7XG5cdFx0Y29uc3QgX211dGVlcyA9IG11dGluZ3MubWFwKCh7IG11dGVlLCBtdXRlZUlkIH0pID0+IG11dGVlID8/IG11dGVlSWQpO1xuXHRcdGNvbnN0IF91c2VyTWFwID0gYXdhaXQgdGhpcy51c2VyRW50aXR5U2VydmljZS5wYWNrTWFueShfbXV0ZWVzLCBtZSwgeyBzY2hlbWE6ICdVc2VyRGV0YWlsZWROb3RNZScgfSlcblx0XHRcdC50aGVuKHVzZXJzID0+IG5ldyBNYXAodXNlcnMubWFwKHUgPT4gW3UuaWQsIHVdKSkpO1xuXHRcdHJldHVybiBQcm9taXNlLmFsbChtdXRpbmdzLm1hcChtdXRpbmcgPT4gdGhpcy5wYWNrKG11dGluZywgbWUsIHsgcGFja2VkTXV0ZWU6IF91c2VyTWFwLmdldChtdXRpbmcubXV0ZWVJZCkgfSkpKTtcblx0fVxufVxuXG4iXSwibmFtZXMiOlsiSW5qZWN0IiwiSW5qZWN0YWJsZSIsIkRJIiwiYXdhaXRBbGwiLCJiaW5kVGhpcyIsIklkU2VydmljZSIsIlVzZXJFbnRpdHlTZXJ2aWNlIiwiTXV0aW5nRW50aXR5U2VydmljZSIsIm11dGluZ3NSZXBvc2l0b3J5IiwidXNlckVudGl0eVNlcnZpY2UiLCJpZFNlcnZpY2UiLCJwYWNrIiwic3JjIiwibWUiLCJoaW50cyIsIm11dGluZyIsImZpbmRPbmVCeU9yRmFpbCIsImlkIiwiY3JlYXRlZEF0IiwicGFyc2UiLCJkYXRlIiwidG9JU09TdHJpbmciLCJleHBpcmVzQXQiLCJtdXRlZUlkIiwibXV0ZWUiLCJwYWNrZWRNdXRlZSIsInNjaGVtYSIsInBhY2tNYW55IiwibXV0aW5ncyIsIl9tdXRlZXMiLCJtYXAiLCJfdXNlck1hcCIsInRoZW4iLCJ1c2VycyIsIk1hcCIsInUiLCJQcm9taXNlIiwiYWxsIiwiZ2V0Il0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLE1BQU0sRUFBRUMsVUFBVSxRQUFRLGlCQUFpQjtBQUNwRCxTQUFTQyxFQUFFLFFBQVEsc0JBQWtCO0FBRXJDLFNBQVNDLFFBQVEsUUFBUSxrQ0FBOEI7QUFLdkQsU0FBU0MsUUFBUSxRQUFRLHNCQUFrQjtBQUMzQyxTQUFTQyxTQUFTLFFBQVEsa0JBQXNCO0FBQ2hELFNBQVNDLGlCQUFpQixRQUFRLHlCQUF5QjtBQUczRCxPQUFPLE1BQU1DOzs7O0lBQ1osWUFDQyxBQUNRQyxpQkFBb0MsRUFFNUMsQUFBUUMsaUJBQW9DLEVBQzVDLEFBQVFDLFNBQW9CLENBQzNCO2FBSk9GLG9CQUFBQTthQUVBQyxvQkFBQUE7YUFDQUMsWUFBQUE7SUFFVDtJQUVBLE1BQ2FDLEtBQ1pDLEdBQThCLEVBQzlCQyxFQUE0QyxFQUM1Q0MsS0FFQyxFQUMyQjtRQUM1QixNQUFNQyxTQUFTLE9BQU9ILFFBQVEsV0FBV0EsTUFBTSxNQUFNLElBQUksQ0FBQ0osaUJBQWlCLENBQUNRLGVBQWUsQ0FBQztZQUFFQyxJQUFJTDtRQUFJO1FBRXRHLE9BQU8sTUFBTVQsU0FBUztZQUNyQmMsSUFBSUYsT0FBT0UsRUFBRTtZQUNiQyxXQUFXLElBQUksQ0FBQ1IsU0FBUyxDQUFDUyxLQUFLLENBQUNKLE9BQU9FLEVBQUUsRUFBRUcsSUFBSSxDQUFDQyxXQUFXO1lBQzNEQyxXQUFXUCxPQUFPTyxTQUFTLEdBQUdQLE9BQU9PLFNBQVMsQ0FBQ0QsV0FBVyxLQUFLO1lBQy9ERSxTQUFTUixPQUFPUSxPQUFPO1lBQ3ZCQyxPQUFPVixPQUFPVyxlQUFlLElBQUksQ0FBQ2hCLGlCQUFpQixDQUFDRSxJQUFJLENBQUNJLE9BQU9RLE9BQU8sRUFBRVYsSUFBSTtnQkFDNUVhLFFBQVE7WUFDVDtRQUNEO0lBQ0Q7SUFFQSxNQUNhQyxTQUNaQyxPQUFtQixFQUNuQmYsRUFBd0IsRUFDdkI7UUFDRCxNQUFNZ0IsVUFBVUQsUUFBUUUsR0FBRyxDQUFDLENBQUMsRUFBRU4sS0FBSyxFQUFFRCxPQUFPLEVBQUUsR0FBS0MsU0FBU0Q7UUFDN0QsTUFBTVEsV0FBVyxNQUFNLElBQUksQ0FBQ3RCLGlCQUFpQixDQUFDa0IsUUFBUSxDQUFDRSxTQUFTaEIsSUFBSTtZQUFFYSxRQUFRO1FBQW9CLEdBQ2hHTSxJQUFJLENBQUNDLENBQUFBLFFBQVMsSUFBSUMsSUFBSUQsTUFBTUgsR0FBRyxDQUFDSyxDQUFBQSxJQUFLO29CQUFDQSxFQUFFbEIsRUFBRTtvQkFBRWtCO2lCQUFFO1FBQ2hELE9BQU9DLFFBQVFDLEdBQUcsQ0FBQ1QsUUFBUUUsR0FBRyxDQUFDZixDQUFBQSxTQUFVLElBQUksQ0FBQ0osSUFBSSxDQUFDSSxRQUFRRixJQUFJO2dCQUFFWSxhQUFhTSxTQUFTTyxHQUFHLENBQUN2QixPQUFPUSxPQUFPO1lBQUU7SUFDNUc7QUFDRDs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OzsyQkF2Q2FmIn0=