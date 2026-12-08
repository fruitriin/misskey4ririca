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
import * as Redis from "ioredis";
import { RedisKVCache } from "../misc/cache.js";
import { DI } from "../di-symbols.js";
import { bindThis } from "../decorators.js";
export class UserKeypairService {
    redisClient;
    userKeypairsRepository;
    cache;
    constructor(redisClient, userKeypairsRepository){
        this.redisClient = redisClient;
        this.userKeypairsRepository = userKeypairsRepository;
        this.cache = new RedisKVCache(this.redisClient, 'userKeypair', {
            lifetime: 1000 * 60 * 60 * 24,
            memoryCacheLifetime: 1000 * 60 * 60,
            fetcher: (key)=>this.userKeypairsRepository.findOneByOrFail({
                    userId: key
                }),
            toRedisConverter: (value)=>JSON.stringify(value),
            fromRedisConverter: (value)=>JSON.parse(value)
        });
    }
    async getUserKeypair(userId) {
        return await this.cache.fetch(userId);
    }
    dispose() {
        this.cache.dispose();
    }
    onApplicationShutdown(signal) {
        this.dispose();
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], UserKeypairService.prototype, "getUserKeypair", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", []),
    _ts_metadata("design:returntype", void 0)
], UserKeypairService.prototype, "dispose", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object
    ]),
    _ts_metadata("design:returntype", void 0)
], UserKeypairService.prototype, "onApplicationShutdown", null);
UserKeypairService = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.redis)),
    _ts_param(1, Inject(DI.userKeypairsRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof Redis === "undefined" || typeof Redis.Redis === "undefined" ? Object : Redis.Redis,
        typeof UserKeypairsRepository === "undefined" ? Object : UserKeypairsRepository
    ])
], UserKeypairService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9jb3JlL1VzZXJLZXlwYWlyU2VydmljZS50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0LCBJbmplY3RhYmxlLCBPbkFwcGxpY2F0aW9uU2h1dGRvd24gfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgKiBhcyBSZWRpcyBmcm9tICdpb3JlZGlzJztcbmltcG9ydCB0eXBlIHsgTWlVc2VyIH0gZnJvbSAnQC9tb2RlbHMvVXNlci5qcyc7XG5pbXBvcnQgdHlwZSB7IFVzZXJLZXlwYWlyc1JlcG9zaXRvcnkgfSBmcm9tICdAL21vZGVscy9fLmpzJztcbmltcG9ydCB7IFJlZGlzS1ZDYWNoZSB9IGZyb20gJ0AvbWlzYy9jYWNoZS5qcyc7XG5pbXBvcnQgdHlwZSB7IE1pVXNlcktleXBhaXIgfSBmcm9tICdAL21vZGVscy9Vc2VyS2V5cGFpci5qcyc7XG5pbXBvcnQgeyBESSB9IGZyb20gJ0AvZGktc3ltYm9scy5qcyc7XG5pbXBvcnQgeyBiaW5kVGhpcyB9IGZyb20gJ0AvZGVjb3JhdG9ycy5qcyc7XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBjbGFzcyBVc2VyS2V5cGFpclNlcnZpY2UgaW1wbGVtZW50cyBPbkFwcGxpY2F0aW9uU2h1dGRvd24ge1xuXHRwcml2YXRlIGNhY2hlOiBSZWRpc0tWQ2FjaGU8TWlVc2VyS2V5cGFpcj47XG5cblx0Y29uc3RydWN0b3IoXG5cdFx0QEluamVjdChESS5yZWRpcylcblx0XHRwcml2YXRlIHJlZGlzQ2xpZW50OiBSZWRpcy5SZWRpcyxcblxuXHRcdEBJbmplY3QoREkudXNlcktleXBhaXJzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIHVzZXJLZXlwYWlyc1JlcG9zaXRvcnk6IFVzZXJLZXlwYWlyc1JlcG9zaXRvcnksXG5cdCkge1xuXHRcdHRoaXMuY2FjaGUgPSBuZXcgUmVkaXNLVkNhY2hlPE1pVXNlcktleXBhaXI+KHRoaXMucmVkaXNDbGllbnQsICd1c2VyS2V5cGFpcicsIHtcblx0XHRcdGxpZmV0aW1lOiAxMDAwICogNjAgKiA2MCAqIDI0LCAvLyAyNGhcblx0XHRcdG1lbW9yeUNhY2hlTGlmZXRpbWU6IDEwMDAgKiA2MCAqIDYwLCAvLyAxaFxuXHRcdFx0ZmV0Y2hlcjogKGtleSkgPT4gdGhpcy51c2VyS2V5cGFpcnNSZXBvc2l0b3J5LmZpbmRPbmVCeU9yRmFpbCh7IHVzZXJJZDoga2V5IH0pLFxuXHRcdFx0dG9SZWRpc0NvbnZlcnRlcjogKHZhbHVlKSA9PiBKU09OLnN0cmluZ2lmeSh2YWx1ZSksXG5cdFx0XHRmcm9tUmVkaXNDb252ZXJ0ZXI6ICh2YWx1ZSkgPT4gSlNPTi5wYXJzZSh2YWx1ZSksXG5cdFx0fSk7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIGdldFVzZXJLZXlwYWlyKHVzZXJJZDogTWlVc2VyWydpZCddKTogUHJvbWlzZTxNaVVzZXJLZXlwYWlyPiB7XG5cdFx0cmV0dXJuIGF3YWl0IHRoaXMuY2FjaGUuZmV0Y2godXNlcklkKTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgZGlzcG9zZSgpOiB2b2lkIHtcblx0XHR0aGlzLmNhY2hlLmRpc3Bvc2UoKTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgb25BcHBsaWNhdGlvblNodXRkb3duKHNpZ25hbD86IHN0cmluZyB8IHVuZGVmaW5lZCk6IHZvaWQge1xuXHRcdHRoaXMuZGlzcG9zZSgpO1xuXHR9XG59XG4iXSwibmFtZXMiOlsiSW5qZWN0IiwiSW5qZWN0YWJsZSIsIlJlZGlzIiwiUmVkaXNLVkNhY2hlIiwiREkiLCJiaW5kVGhpcyIsIlVzZXJLZXlwYWlyU2VydmljZSIsImNhY2hlIiwicmVkaXNDbGllbnQiLCJ1c2VyS2V5cGFpcnNSZXBvc2l0b3J5IiwibGlmZXRpbWUiLCJtZW1vcnlDYWNoZUxpZmV0aW1lIiwiZmV0Y2hlciIsImtleSIsImZpbmRPbmVCeU9yRmFpbCIsInVzZXJJZCIsInRvUmVkaXNDb252ZXJ0ZXIiLCJ2YWx1ZSIsIkpTT04iLCJzdHJpbmdpZnkiLCJmcm9tUmVkaXNDb252ZXJ0ZXIiLCJwYXJzZSIsImdldFVzZXJLZXlwYWlyIiwiZmV0Y2giLCJkaXNwb3NlIiwib25BcHBsaWNhdGlvblNodXRkb3duIiwic2lnbmFsIiwicmVkaXMiXSwibWFwcGluZ3MiOiI7Ozs7Ozs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBU0EsTUFBTSxFQUFFQyxVQUFVLFFBQStCLGlCQUFpQjtBQUMzRSxZQUFZQyxXQUFXLFVBQVU7QUFHakMsU0FBU0MsWUFBWSxRQUFRLG1CQUFrQjtBQUUvQyxTQUFTQyxFQUFFLFFBQVEsbUJBQWtCO0FBQ3JDLFNBQVNDLFFBQVEsUUFBUSxtQkFBa0I7QUFHM0MsT0FBTyxNQUFNQzs7O0lBQ0pDLE1BQW1DO0lBRTNDLFlBQ0MsQUFDUUMsV0FBd0IsRUFFaEMsQUFDUUMsc0JBQThDLENBQ3JEO2FBSk9ELGNBQUFBO2FBR0FDLHlCQUFBQTtRQUVSLElBQUksQ0FBQ0YsS0FBSyxHQUFHLElBQUlKLGFBQTRCLElBQUksQ0FBQ0ssV0FBVyxFQUFFLGVBQWU7WUFDN0VFLFVBQVUsT0FBTyxLQUFLLEtBQUs7WUFDM0JDLHFCQUFxQixPQUFPLEtBQUs7WUFDakNDLFNBQVMsQ0FBQ0MsTUFBUSxJQUFJLENBQUNKLHNCQUFzQixDQUFDSyxlQUFlLENBQUM7b0JBQUVDLFFBQVFGO2dCQUFJO1lBQzVFRyxrQkFBa0IsQ0FBQ0MsUUFBVUMsS0FBS0MsU0FBUyxDQUFDRjtZQUM1Q0csb0JBQW9CLENBQUNILFFBQVVDLEtBQUtHLEtBQUssQ0FBQ0o7UUFDM0M7SUFDRDtJQUVBLE1BQ2FLLGVBQWVQLE1BQW9CLEVBQTBCO1FBQ3pFLE9BQU8sTUFBTSxJQUFJLENBQUNSLEtBQUssQ0FBQ2dCLEtBQUssQ0FBQ1I7SUFDL0I7SUFHT1MsVUFBZ0I7UUFDdEIsSUFBSSxDQUFDakIsS0FBSyxDQUFDaUIsT0FBTztJQUNuQjtJQUdPQyxzQkFBc0JDLE1BQTJCLEVBQVE7UUFDL0QsSUFBSSxDQUFDRixPQUFPO0lBQ2I7QUFDRDs7Ozs7Ozs7Ozs7OzsyQ0FSbUI7Ozs7Ozs7OzJDQUt5Qzs7OzsyQkExQi9DRzsyQkFHQWxCOzs7cURBRmdCLHVDQUFBIn0=