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
import { AppEntityService } from "./AppEntityService.js";
export class AuthSessionEntityService {
    authSessionsRepository;
    appEntityService;
    constructor(authSessionsRepository, appEntityService){
        this.authSessionsRepository = authSessionsRepository;
        this.appEntityService = appEntityService;
    }
    async pack(src, me) {
        const session = typeof src === 'object' ? src : await this.authSessionsRepository.findOneByOrFail({
            id: src
        });
        return await awaitAll({
            id: session.id,
            app: this.appEntityService.pack(session.appId, me),
            token: session.token
        });
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], AuthSessionEntityService.prototype, "pack", null);
AuthSessionEntityService = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.authSessionsRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof AuthSessionsRepository === "undefined" ? Object : AuthSessionsRepository,
        typeof AppEntityService === "undefined" ? Object : AppEntityService
    ])
], AuthSessionEntityService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uL3NyYy9jb3JlL2VudGl0aWVzL0F1dGhTZXNzaW9uRW50aXR5U2VydmljZS50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0LCBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuaW1wb3J0IHR5cGUgeyBBdXRoU2Vzc2lvbnNSZXBvc2l0b3J5IH0gZnJvbSAnQC9tb2RlbHMvXy5qcyc7XG5pbXBvcnQgeyBhd2FpdEFsbCB9IGZyb20gJ0AvbWlzYy9wcmVsdWRlL2F3YWl0LWFsbC5qcyc7XG5pbXBvcnQgdHlwZSB7IE1pQXV0aFNlc3Npb24gfSBmcm9tICdAL21vZGVscy9BdXRoU2Vzc2lvbi5qcyc7XG5pbXBvcnQgdHlwZSB7IE1pVXNlciB9IGZyb20gJ0AvbW9kZWxzL1VzZXIuanMnO1xuaW1wb3J0IHsgYmluZFRoaXMgfSBmcm9tICdAL2RlY29yYXRvcnMuanMnO1xuaW1wb3J0IHsgQXBwRW50aXR5U2VydmljZSB9IGZyb20gJy4vQXBwRW50aXR5U2VydmljZS5qcyc7XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBjbGFzcyBBdXRoU2Vzc2lvbkVudGl0eVNlcnZpY2Uge1xuXHRjb25zdHJ1Y3Rvcihcblx0XHRASW5qZWN0KERJLmF1dGhTZXNzaW9uc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSBhdXRoU2Vzc2lvbnNSZXBvc2l0b3J5OiBBdXRoU2Vzc2lvbnNSZXBvc2l0b3J5LFxuXG5cdFx0cHJpdmF0ZSBhcHBFbnRpdHlTZXJ2aWNlOiBBcHBFbnRpdHlTZXJ2aWNlLFxuXHQpIHtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgcGFjayhcblx0XHRzcmM6IE1pQXV0aFNlc3Npb25bJ2lkJ10gfCBNaUF1dGhTZXNzaW9uLFxuXHRcdG1lPzogeyBpZDogTWlVc2VyWydpZCddIH0gfCBudWxsIHwgdW5kZWZpbmVkLFxuXHQpIHtcblx0XHRjb25zdCBzZXNzaW9uID0gdHlwZW9mIHNyYyA9PT0gJ29iamVjdCcgPyBzcmMgOiBhd2FpdCB0aGlzLmF1dGhTZXNzaW9uc1JlcG9zaXRvcnkuZmluZE9uZUJ5T3JGYWlsKHsgaWQ6IHNyYyB9KTtcblxuXHRcdHJldHVybiBhd2FpdCBhd2FpdEFsbCh7XG5cdFx0XHRpZDogc2Vzc2lvbi5pZCxcblx0XHRcdGFwcDogdGhpcy5hcHBFbnRpdHlTZXJ2aWNlLnBhY2soc2Vzc2lvbi5hcHBJZCwgbWUpLFxuXHRcdFx0dG9rZW46IHNlc3Npb24udG9rZW4sXG5cdFx0fSk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJJbmplY3QiLCJJbmplY3RhYmxlIiwiREkiLCJhd2FpdEFsbCIsImJpbmRUaGlzIiwiQXBwRW50aXR5U2VydmljZSIsIkF1dGhTZXNzaW9uRW50aXR5U2VydmljZSIsImF1dGhTZXNzaW9uc1JlcG9zaXRvcnkiLCJhcHBFbnRpdHlTZXJ2aWNlIiwicGFjayIsInNyYyIsIm1lIiwic2Vzc2lvbiIsImZpbmRPbmVCeU9yRmFpbCIsImlkIiwiYXBwIiwiYXBwSWQiLCJ0b2tlbiJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxNQUFNLEVBQUVDLFVBQVUsUUFBUSxpQkFBaUI7QUFDcEQsU0FBU0MsRUFBRSxRQUFRLHNCQUFrQjtBQUVyQyxTQUFTQyxRQUFRLFFBQVEsa0NBQThCO0FBR3ZELFNBQVNDLFFBQVEsUUFBUSxzQkFBa0I7QUFDM0MsU0FBU0MsZ0JBQWdCLFFBQVEsd0JBQXdCO0FBR3pELE9BQU8sTUFBTUM7OztJQUNaLFlBQ0MsQUFDUUMsc0JBQThDLEVBRXRELEFBQVFDLGdCQUFrQyxDQUN6QzthQUhPRCx5QkFBQUE7YUFFQUMsbUJBQUFBO0lBRVQ7SUFFQSxNQUNhQyxLQUNaQyxHQUF3QyxFQUN4Q0MsRUFBNEMsRUFDM0M7UUFDRCxNQUFNQyxVQUFVLE9BQU9GLFFBQVEsV0FBV0EsTUFBTSxNQUFNLElBQUksQ0FBQ0gsc0JBQXNCLENBQUNNLGVBQWUsQ0FBQztZQUFFQyxJQUFJSjtRQUFJO1FBRTVHLE9BQU8sTUFBTVAsU0FBUztZQUNyQlcsSUFBSUYsUUFBUUUsRUFBRTtZQUNkQyxLQUFLLElBQUksQ0FBQ1AsZ0JBQWdCLENBQUNDLElBQUksQ0FBQ0csUUFBUUksS0FBSyxFQUFFTDtZQUMvQ00sT0FBT0wsUUFBUUssS0FBSztRQUNyQjtJQUNEO0FBQ0Q7Ozs7Ozs7Ozs7OzsyQkFwQmFWIn0=