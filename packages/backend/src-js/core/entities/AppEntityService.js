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
import { bindThis } from "../../decorators.js";
export class AppEntityService {
    appsRepository;
    accessTokensRepository;
    constructor(appsRepository, accessTokensRepository){
        this.appsRepository = appsRepository;
        this.accessTokensRepository = accessTokensRepository;
    }
    async pack(src, me, options) {
        const opts = Object.assign({
            detail: false,
            includeSecret: false,
            includeProfileImageIds: false
        }, options);
        const app = typeof src === 'object' ? src : await this.appsRepository.findOneByOrFail({
            id: src
        });
        return {
            id: app.id,
            name: app.name,
            callbackUrl: app.callbackUrl,
            permission: app.permission,
            ...opts.includeSecret ? {
                secret: app.secret
            } : {},
            ...me ? {
                isAuthorized: await this.accessTokensRepository.countBy({
                    appId: app.id,
                    userId: me.id
                }).then((count)=>count > 0)
            } : {}
        };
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
], AppEntityService.prototype, "pack", null);
AppEntityService = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.appsRepository)),
    _ts_param(1, Inject(DI.accessTokensRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof AppsRepository === "undefined" ? Object : AppsRepository,
        typeof AccessTokensRepository === "undefined" ? Object : AccessTokensRepository
    ])
], AppEntityService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uL3NyYy9jb3JlL2VudGl0aWVzL0FwcEVudGl0eVNlcnZpY2UudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEluamVjdCwgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB7IERJIH0gZnJvbSAnQC9kaS1zeW1ib2xzLmpzJztcbmltcG9ydCB0eXBlIHsgQWNjZXNzVG9rZW5zUmVwb3NpdG9yeSwgQXBwc1JlcG9zaXRvcnkgfSBmcm9tICdAL21vZGVscy9fLmpzJztcbmltcG9ydCB0eXBlIHsgUGFja2VkIH0gZnJvbSAnQC9taXNjL2pzb24tc2NoZW1hLmpzJztcbmltcG9ydCB0eXBlIHsgTWlBcHAgfSBmcm9tICdAL21vZGVscy9BcHAuanMnO1xuaW1wb3J0IHR5cGUgeyBNaVVzZXIgfSBmcm9tICdAL21vZGVscy9Vc2VyLmpzJztcbmltcG9ydCB7IGJpbmRUaGlzIH0gZnJvbSAnQC9kZWNvcmF0b3JzLmpzJztcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGNsYXNzIEFwcEVudGl0eVNlcnZpY2Uge1xuXHRjb25zdHJ1Y3Rvcihcblx0XHRASW5qZWN0KERJLmFwcHNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgYXBwc1JlcG9zaXRvcnk6IEFwcHNSZXBvc2l0b3J5LFxuXG5cdFx0QEluamVjdChESS5hY2Nlc3NUb2tlbnNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgYWNjZXNzVG9rZW5zUmVwb3NpdG9yeTogQWNjZXNzVG9rZW5zUmVwb3NpdG9yeSxcblx0KSB7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIHBhY2soXG5cdFx0c3JjOiBNaUFwcFsnaWQnXSB8IE1pQXBwLFxuXHRcdG1lPzogeyBpZDogTWlVc2VyWydpZCddIH0gfCBudWxsIHwgdW5kZWZpbmVkLFxuXHRcdG9wdGlvbnM/OiB7XG5cdFx0XHRkZXRhaWw/OiBib29sZWFuLFxuXHRcdFx0aW5jbHVkZVNlY3JldD86IGJvb2xlYW4sXG5cdFx0XHRpbmNsdWRlUHJvZmlsZUltYWdlSWRzPzogYm9vbGVhblxuXHRcdH0sXG5cdCk6IFByb21pc2U8UGFja2VkPCdBcHAnPj4ge1xuXHRcdGNvbnN0IG9wdHMgPSBPYmplY3QuYXNzaWduKHtcblx0XHRcdGRldGFpbDogZmFsc2UsXG5cdFx0XHRpbmNsdWRlU2VjcmV0OiBmYWxzZSxcblx0XHRcdGluY2x1ZGVQcm9maWxlSW1hZ2VJZHM6IGZhbHNlLFxuXHRcdH0sIG9wdGlvbnMpO1xuXG5cdFx0Y29uc3QgYXBwID0gdHlwZW9mIHNyYyA9PT0gJ29iamVjdCcgPyBzcmMgOiBhd2FpdCB0aGlzLmFwcHNSZXBvc2l0b3J5LmZpbmRPbmVCeU9yRmFpbCh7IGlkOiBzcmMgfSk7XG5cblx0XHRyZXR1cm4ge1xuXHRcdFx0aWQ6IGFwcC5pZCxcblx0XHRcdG5hbWU6IGFwcC5uYW1lLFxuXHRcdFx0Y2FsbGJhY2tVcmw6IGFwcC5jYWxsYmFja1VybCxcblx0XHRcdHBlcm1pc3Npb246IGFwcC5wZXJtaXNzaW9uLFxuXHRcdFx0Li4uKG9wdHMuaW5jbHVkZVNlY3JldCA/IHsgc2VjcmV0OiBhcHAuc2VjcmV0IH0gOiB7fSksXG5cdFx0XHQuLi4obWUgPyB7XG5cdFx0XHRcdGlzQXV0aG9yaXplZDogYXdhaXQgdGhpcy5hY2Nlc3NUb2tlbnNSZXBvc2l0b3J5LmNvdW50Qnkoe1xuXHRcdFx0XHRcdGFwcElkOiBhcHAuaWQsXG5cdFx0XHRcdFx0dXNlcklkOiBtZS5pZCxcblx0XHRcdFx0fSkudGhlbihjb3VudCA9PiBjb3VudCA+IDApLFxuXHRcdFx0fSA6IHt9KSxcblx0XHR9O1xuXHR9XG59XG4iXSwibmFtZXMiOlsiSW5qZWN0IiwiSW5qZWN0YWJsZSIsIkRJIiwiYmluZFRoaXMiLCJBcHBFbnRpdHlTZXJ2aWNlIiwiYXBwc1JlcG9zaXRvcnkiLCJhY2Nlc3NUb2tlbnNSZXBvc2l0b3J5IiwicGFjayIsInNyYyIsIm1lIiwib3B0aW9ucyIsIm9wdHMiLCJPYmplY3QiLCJhc3NpZ24iLCJkZXRhaWwiLCJpbmNsdWRlU2VjcmV0IiwiaW5jbHVkZVByb2ZpbGVJbWFnZUlkcyIsImFwcCIsImZpbmRPbmVCeU9yRmFpbCIsImlkIiwibmFtZSIsImNhbGxiYWNrVXJsIiwicGVybWlzc2lvbiIsInNlY3JldCIsImlzQXV0aG9yaXplZCIsImNvdW50QnkiLCJhcHBJZCIsInVzZXJJZCIsInRoZW4iLCJjb3VudCJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxNQUFNLEVBQUVDLFVBQVUsUUFBUSxpQkFBaUI7QUFDcEQsU0FBU0MsRUFBRSxRQUFRLHNCQUFrQjtBQUtyQyxTQUFTQyxRQUFRLFFBQVEsc0JBQWtCO0FBRzNDLE9BQU8sTUFBTUM7OztJQUNaLFlBQ0MsQUFDUUMsY0FBOEIsRUFFdEMsQUFDUUMsc0JBQThDLENBQ3JEO2FBSk9ELGlCQUFBQTthQUdBQyx5QkFBQUE7SUFFVDtJQUVBLE1BQ2FDLEtBQ1pDLEdBQXdCLEVBQ3hCQyxFQUE0QyxFQUM1Q0MsT0FJQyxFQUN3QjtRQUN6QixNQUFNQyxPQUFPQyxPQUFPQyxNQUFNLENBQUM7WUFDMUJDLFFBQVE7WUFDUkMsZUFBZTtZQUNmQyx3QkFBd0I7UUFDekIsR0FBR047UUFFSCxNQUFNTyxNQUFNLE9BQU9ULFFBQVEsV0FBV0EsTUFBTSxNQUFNLElBQUksQ0FBQ0gsY0FBYyxDQUFDYSxlQUFlLENBQUM7WUFBRUMsSUFBSVg7UUFBSTtRQUVoRyxPQUFPO1lBQ05XLElBQUlGLElBQUlFLEVBQUU7WUFDVkMsTUFBTUgsSUFBSUcsSUFBSTtZQUNkQyxhQUFhSixJQUFJSSxXQUFXO1lBQzVCQyxZQUFZTCxJQUFJSyxVQUFVO1lBQzFCLEdBQUlYLEtBQUtJLGFBQWEsR0FBRztnQkFBRVEsUUFBUU4sSUFBSU0sTUFBTTtZQUFDLElBQUksQ0FBQyxDQUFDO1lBQ3BELEdBQUlkLEtBQUs7Z0JBQ1JlLGNBQWMsTUFBTSxJQUFJLENBQUNsQixzQkFBc0IsQ0FBQ21CLE9BQU8sQ0FBQztvQkFDdkRDLE9BQU9ULElBQUlFLEVBQUU7b0JBQ2JRLFFBQVFsQixHQUFHVSxFQUFFO2dCQUNkLEdBQUdTLElBQUksQ0FBQ0MsQ0FBQUEsUUFBU0EsUUFBUTtZQUMxQixJQUFJLENBQUMsQ0FBQztRQUNQO0lBQ0Q7QUFDRDs7Ozs7Ozs7Ozs7OzsyQkF4Q2F4QjsyQkFHQUMifQ==