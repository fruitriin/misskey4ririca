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
export class BlockingEntityService {
    blockingsRepository;
    userEntityService;
    idService;
    constructor(blockingsRepository, userEntityService, idService){
        this.blockingsRepository = blockingsRepository;
        this.userEntityService = userEntityService;
        this.idService = idService;
    }
    async pack(src, me, hint) {
        const blocking = typeof src === 'object' ? src : await this.blockingsRepository.findOneByOrFail({
            id: src
        });
        return await awaitAll({
            id: blocking.id,
            createdAt: this.idService.parse(blocking.id).date.toISOString(),
            blockeeId: blocking.blockeeId,
            blockee: hint?.blockee ?? this.userEntityService.pack(blocking.blockeeId, me, {
                schema: 'UserDetailedNotMe'
            })
        });
    }
    async packMany(blockings, me) {
        const _blockees = blockings.map(({ blockee, blockeeId })=>blockee ?? blockeeId);
        const _userMap = await this.userEntityService.packMany(_blockees, me, {
            schema: 'UserDetailedNotMe'
        }).then((users)=>new Map(users.map((u)=>[
                    u.id,
                    u
                ])));
        return Promise.all(blockings.map((blocking)=>this.pack(blocking, me, {
                blockee: _userMap.get(blocking.blockeeId)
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
], BlockingEntityService.prototype, "pack", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Array,
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], BlockingEntityService.prototype, "packMany", null);
BlockingEntityService = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.blockingsRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof BlockingsRepository === "undefined" ? Object : BlockingsRepository,
        typeof UserEntityService === "undefined" ? Object : UserEntityService,
        typeof IdService === "undefined" ? Object : IdService
    ])
], BlockingEntityService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uL3NyYy9jb3JlL2VudGl0aWVzL0Jsb2NraW5nRW50aXR5U2VydmljZS50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0LCBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuaW1wb3J0IHR5cGUgeyBCbG9ja2luZ3NSZXBvc2l0b3J5IH0gZnJvbSAnQC9tb2RlbHMvXy5qcyc7XG5pbXBvcnQgeyBhd2FpdEFsbCB9IGZyb20gJ0AvbWlzYy9wcmVsdWRlL2F3YWl0LWFsbC5qcyc7XG5pbXBvcnQgdHlwZSB7IFBhY2tlZCB9IGZyb20gJ0AvbWlzYy9qc29uLXNjaGVtYS5qcyc7XG5pbXBvcnQgdHlwZSB7IE1pQmxvY2tpbmcgfSBmcm9tICdAL21vZGVscy9CbG9ja2luZy5qcyc7XG5pbXBvcnQgdHlwZSB7IE1pVXNlciB9IGZyb20gJ0AvbW9kZWxzL1VzZXIuanMnO1xuaW1wb3J0IHsgYmluZFRoaXMgfSBmcm9tICdAL2RlY29yYXRvcnMuanMnO1xuaW1wb3J0IHsgSWRTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL0lkU2VydmljZS5qcyc7XG5pbXBvcnQgeyBVc2VyRW50aXR5U2VydmljZSB9IGZyb20gJy4vVXNlckVudGl0eVNlcnZpY2UuanMnO1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgY2xhc3MgQmxvY2tpbmdFbnRpdHlTZXJ2aWNlIHtcblx0Y29uc3RydWN0b3IoXG5cdFx0QEluamVjdChESS5ibG9ja2luZ3NSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgYmxvY2tpbmdzUmVwb3NpdG9yeTogQmxvY2tpbmdzUmVwb3NpdG9yeSxcblxuXHRcdHByaXZhdGUgdXNlckVudGl0eVNlcnZpY2U6IFVzZXJFbnRpdHlTZXJ2aWNlLFxuXHRcdHByaXZhdGUgaWRTZXJ2aWNlOiBJZFNlcnZpY2UsXG5cdCkge1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyBwYWNrKFxuXHRcdHNyYzogTWlCbG9ja2luZ1snaWQnXSB8IE1pQmxvY2tpbmcsXG5cdFx0bWU/OiB7IGlkOiBNaVVzZXJbJ2lkJ10gfSB8IG51bGwgfCB1bmRlZmluZWQsXG5cdFx0aGludD86IHtcblx0XHRcdGJsb2NrZWU/OiBQYWNrZWQ8J1VzZXJEZXRhaWxlZE5vdE1lJz4sXG5cdFx0fSxcblx0KTogUHJvbWlzZTxQYWNrZWQ8J0Jsb2NraW5nJz4+IHtcblx0XHRjb25zdCBibG9ja2luZyA9IHR5cGVvZiBzcmMgPT09ICdvYmplY3QnID8gc3JjIDogYXdhaXQgdGhpcy5ibG9ja2luZ3NSZXBvc2l0b3J5LmZpbmRPbmVCeU9yRmFpbCh7IGlkOiBzcmMgfSk7XG5cblx0XHRyZXR1cm4gYXdhaXQgYXdhaXRBbGwoe1xuXHRcdFx0aWQ6IGJsb2NraW5nLmlkLFxuXHRcdFx0Y3JlYXRlZEF0OiB0aGlzLmlkU2VydmljZS5wYXJzZShibG9ja2luZy5pZCkuZGF0ZS50b0lTT1N0cmluZygpLFxuXHRcdFx0YmxvY2tlZUlkOiBibG9ja2luZy5ibG9ja2VlSWQsXG5cdFx0XHRibG9ja2VlOiBoaW50Py5ibG9ja2VlID8/IHRoaXMudXNlckVudGl0eVNlcnZpY2UucGFjayhibG9ja2luZy5ibG9ja2VlSWQsIG1lLCB7XG5cdFx0XHRcdHNjaGVtYTogJ1VzZXJEZXRhaWxlZE5vdE1lJyxcblx0XHRcdH0pLFxuXHRcdH0pO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyBwYWNrTWFueShcblx0XHRibG9ja2luZ3M6IE1pQmxvY2tpbmdbXSxcblx0XHRtZTogeyBpZDogTWlVc2VyWydpZCddIH0sXG5cdCkge1xuXHRcdGNvbnN0IF9ibG9ja2VlcyA9IGJsb2NraW5ncy5tYXAoKHsgYmxvY2tlZSwgYmxvY2tlZUlkIH0pID0+IGJsb2NrZWUgPz8gYmxvY2tlZUlkKTtcblx0XHRjb25zdCBfdXNlck1hcCA9IGF3YWl0IHRoaXMudXNlckVudGl0eVNlcnZpY2UucGFja01hbnkoX2Jsb2NrZWVzLCBtZSwgeyBzY2hlbWE6ICdVc2VyRGV0YWlsZWROb3RNZScgfSlcblx0XHRcdC50aGVuKHVzZXJzID0+IG5ldyBNYXAodXNlcnMubWFwKHUgPT4gW3UuaWQsIHVdKSkpO1xuXHRcdHJldHVybiBQcm9taXNlLmFsbChibG9ja2luZ3MubWFwKGJsb2NraW5nID0+IHRoaXMucGFjayhibG9ja2luZywgbWUsIHsgYmxvY2tlZTogX3VzZXJNYXAuZ2V0KGJsb2NraW5nLmJsb2NrZWVJZCkgfSkpKTtcblx0fVxufVxuIl0sIm5hbWVzIjpbIkluamVjdCIsIkluamVjdGFibGUiLCJESSIsImF3YWl0QWxsIiwiYmluZFRoaXMiLCJJZFNlcnZpY2UiLCJVc2VyRW50aXR5U2VydmljZSIsIkJsb2NraW5nRW50aXR5U2VydmljZSIsImJsb2NraW5nc1JlcG9zaXRvcnkiLCJ1c2VyRW50aXR5U2VydmljZSIsImlkU2VydmljZSIsInBhY2siLCJzcmMiLCJtZSIsImhpbnQiLCJibG9ja2luZyIsImZpbmRPbmVCeU9yRmFpbCIsImlkIiwiY3JlYXRlZEF0IiwicGFyc2UiLCJkYXRlIiwidG9JU09TdHJpbmciLCJibG9ja2VlSWQiLCJibG9ja2VlIiwic2NoZW1hIiwicGFja01hbnkiLCJibG9ja2luZ3MiLCJfYmxvY2tlZXMiLCJtYXAiLCJfdXNlck1hcCIsInRoZW4iLCJ1c2VycyIsIk1hcCIsInUiLCJQcm9taXNlIiwiYWxsIiwiZ2V0Il0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLE1BQU0sRUFBRUMsVUFBVSxRQUFRLGlCQUFpQjtBQUNwRCxTQUFTQyxFQUFFLFFBQVEsc0JBQWtCO0FBRXJDLFNBQVNDLFFBQVEsUUFBUSxrQ0FBOEI7QUFJdkQsU0FBU0MsUUFBUSxRQUFRLHNCQUFrQjtBQUMzQyxTQUFTQyxTQUFTLFFBQVEsa0JBQXNCO0FBQ2hELFNBQVNDLGlCQUFpQixRQUFRLHlCQUF5QjtBQUczRCxPQUFPLE1BQU1DOzs7O0lBQ1osWUFDQyxBQUNRQyxtQkFBd0MsRUFFaEQsQUFBUUMsaUJBQW9DLEVBQzVDLEFBQVFDLFNBQW9CLENBQzNCO2FBSk9GLHNCQUFBQTthQUVBQyxvQkFBQUE7YUFDQUMsWUFBQUE7SUFFVDtJQUVBLE1BQ2FDLEtBQ1pDLEdBQWtDLEVBQ2xDQyxFQUE0QyxFQUM1Q0MsSUFFQyxFQUM2QjtRQUM5QixNQUFNQyxXQUFXLE9BQU9ILFFBQVEsV0FBV0EsTUFBTSxNQUFNLElBQUksQ0FBQ0osbUJBQW1CLENBQUNRLGVBQWUsQ0FBQztZQUFFQyxJQUFJTDtRQUFJO1FBRTFHLE9BQU8sTUFBTVQsU0FBUztZQUNyQmMsSUFBSUYsU0FBU0UsRUFBRTtZQUNmQyxXQUFXLElBQUksQ0FBQ1IsU0FBUyxDQUFDUyxLQUFLLENBQUNKLFNBQVNFLEVBQUUsRUFBRUcsSUFBSSxDQUFDQyxXQUFXO1lBQzdEQyxXQUFXUCxTQUFTTyxTQUFTO1lBQzdCQyxTQUFTVCxNQUFNUyxXQUFXLElBQUksQ0FBQ2QsaUJBQWlCLENBQUNFLElBQUksQ0FBQ0ksU0FBU08sU0FBUyxFQUFFVCxJQUFJO2dCQUM3RVcsUUFBUTtZQUNUO1FBQ0Q7SUFDRDtJQUVBLE1BQ2FDLFNBQ1pDLFNBQXVCLEVBQ3ZCYixFQUF3QixFQUN2QjtRQUNELE1BQU1jLFlBQVlELFVBQVVFLEdBQUcsQ0FBQyxDQUFDLEVBQUVMLE9BQU8sRUFBRUQsU0FBUyxFQUFFLEdBQUtDLFdBQVdEO1FBQ3ZFLE1BQU1PLFdBQVcsTUFBTSxJQUFJLENBQUNwQixpQkFBaUIsQ0FBQ2dCLFFBQVEsQ0FBQ0UsV0FBV2QsSUFBSTtZQUFFVyxRQUFRO1FBQW9CLEdBQ2xHTSxJQUFJLENBQUNDLENBQUFBLFFBQVMsSUFBSUMsSUFBSUQsTUFBTUgsR0FBRyxDQUFDSyxDQUFBQSxJQUFLO29CQUFDQSxFQUFFaEIsRUFBRTtvQkFBRWdCO2lCQUFFO1FBQ2hELE9BQU9DLFFBQVFDLEdBQUcsQ0FBQ1QsVUFBVUUsR0FBRyxDQUFDYixDQUFBQSxXQUFZLElBQUksQ0FBQ0osSUFBSSxDQUFDSSxVQUFVRixJQUFJO2dCQUFFVSxTQUFTTSxTQUFTTyxHQUFHLENBQUNyQixTQUFTTyxTQUFTO1lBQUU7SUFDbEg7QUFDRDs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OzsyQkF0Q2FkIn0=