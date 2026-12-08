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
import { MemoryKVCache } from "../../misc/cache.js";
import { CacheService } from "../../core/CacheService.js";
import { isNativeUserToken } from "../../misc/token.js";
import { bindThis } from "../../decorators.js";
export class AuthenticationError extends Error {
    constructor(message){
        super(message);
        this.name = 'AuthenticationError';
    }
}
export class AuthenticateService {
    usersRepository;
    accessTokensRepository;
    appsRepository;
    cacheService;
    appCache;
    constructor(usersRepository, accessTokensRepository, appsRepository, cacheService){
        this.usersRepository = usersRepository;
        this.accessTokensRepository = accessTokensRepository;
        this.appsRepository = appsRepository;
        this.cacheService = cacheService;
        this.appCache = new MemoryKVCache(1000 * 60 * 60 * 24 * 7); // 1w
    }
    async authenticate(token) {
        if (token == null) {
            return [
                null,
                null
            ];
        }
        if (isNativeUserToken(token)) {
            const user = await this.cacheService.localUserByNativeTokenCache.fetch(token, ()=>this.usersRepository.findOneBy({
                    token
                }));
            if (user == null) {
                throw new AuthenticationError('user not found');
            }
            return [
                user,
                null
            ];
        } else {
            const accessToken = await this.accessTokensRepository.findOne({
                where: [
                    {
                        hash: token.toLowerCase()
                    },
                    {
                        token: token
                    }
                ]
            });
            if (accessToken == null) {
                throw new AuthenticationError('invalid signature');
            }
            this.accessTokensRepository.update(accessToken.id, {
                lastUsedAt: new Date()
            });
            const user = await this.cacheService.localUserByIdCache.fetch(accessToken.userId, ()=>this.usersRepository.findOneBy({
                    id: accessToken.userId
                }));
            if (accessToken.appId) {
                const app = await this.appCache.fetch(accessToken.appId, ()=>this.appsRepository.findOneByOrFail({
                        id: accessToken.appId
                    }));
                return [
                    user,
                    {
                        id: accessToken.id,
                        permission: app.permission
                    }
                ];
            } else {
                return [
                    user,
                    accessToken
                ];
            }
        }
    }
    dispose() {
        this.appCache.dispose();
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
], AuthenticateService.prototype, "authenticate", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", []),
    _ts_metadata("design:returntype", void 0)
], AuthenticateService.prototype, "dispose", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object
    ]),
    _ts_metadata("design:returntype", void 0)
], AuthenticateService.prototype, "onApplicationShutdown", null);
AuthenticateService = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.usersRepository)),
    _ts_param(1, Inject(DI.accessTokensRepository)),
    _ts_param(2, Inject(DI.appsRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof UsersRepository === "undefined" ? Object : UsersRepository,
        typeof AccessTokensRepository === "undefined" ? Object : AccessTokensRepository,
        typeof AppsRepository === "undefined" ? Object : AppsRepository,
        typeof CacheService === "undefined" ? Object : CacheService
    ])
], AuthenticateService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL0F1dGhlbnRpY2F0ZVNlcnZpY2UudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEluamVjdCwgSW5qZWN0YWJsZSwgT25BcHBsaWNhdGlvblNodXRkb3duIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuaW1wb3J0IHR5cGUgeyBBY2Nlc3NUb2tlbnNSZXBvc2l0b3J5LCBBcHBzUmVwb3NpdG9yeSwgVXNlcnNSZXBvc2l0b3J5IH0gZnJvbSAnQC9tb2RlbHMvXy5qcyc7XG5pbXBvcnQgdHlwZSB7IE1pTG9jYWxVc2VyIH0gZnJvbSAnQC9tb2RlbHMvVXNlci5qcyc7XG5pbXBvcnQgdHlwZSB7IE1pQWNjZXNzVG9rZW4gfSBmcm9tICdAL21vZGVscy9BY2Nlc3NUb2tlbi5qcyc7XG5pbXBvcnQgeyBNZW1vcnlLVkNhY2hlIH0gZnJvbSAnQC9taXNjL2NhY2hlLmpzJztcbmltcG9ydCB0eXBlIHsgTWlBcHAgfSBmcm9tICdAL21vZGVscy9BcHAuanMnO1xuaW1wb3J0IHsgQ2FjaGVTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL0NhY2hlU2VydmljZS5qcyc7XG5pbXBvcnQgeyBpc05hdGl2ZVVzZXJUb2tlbiB9IGZyb20gJ0AvbWlzYy90b2tlbi5qcyc7XG5pbXBvcnQgeyBiaW5kVGhpcyB9IGZyb20gJ0AvZGVjb3JhdG9ycy5qcyc7XG5cbmV4cG9ydCBjbGFzcyBBdXRoZW50aWNhdGlvbkVycm9yIGV4dGVuZHMgRXJyb3Ige1xuXHRjb25zdHJ1Y3RvcihtZXNzYWdlOiBzdHJpbmcpIHtcblx0XHRzdXBlcihtZXNzYWdlKTtcblx0XHR0aGlzLm5hbWUgPSAnQXV0aGVudGljYXRpb25FcnJvcic7XG5cdH1cbn1cblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGNsYXNzIEF1dGhlbnRpY2F0ZVNlcnZpY2UgaW1wbGVtZW50cyBPbkFwcGxpY2F0aW9uU2h1dGRvd24ge1xuXHRwcml2YXRlIGFwcENhY2hlOiBNZW1vcnlLVkNhY2hlPE1pQXBwPjtcblxuXHRjb25zdHJ1Y3Rvcihcblx0XHRASW5qZWN0KERJLnVzZXJzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIHVzZXJzUmVwb3NpdG9yeTogVXNlcnNSZXBvc2l0b3J5LFxuXG5cdFx0QEluamVjdChESS5hY2Nlc3NUb2tlbnNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgYWNjZXNzVG9rZW5zUmVwb3NpdG9yeTogQWNjZXNzVG9rZW5zUmVwb3NpdG9yeSxcblxuXHRcdEBJbmplY3QoREkuYXBwc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSBhcHBzUmVwb3NpdG9yeTogQXBwc1JlcG9zaXRvcnksXG5cblx0XHRwcml2YXRlIGNhY2hlU2VydmljZTogQ2FjaGVTZXJ2aWNlLFxuXHQpIHtcblx0XHR0aGlzLmFwcENhY2hlID0gbmV3IE1lbW9yeUtWQ2FjaGU8TWlBcHA+KDEwMDAgKiA2MCAqIDYwICogMjQgKiA3KTsgLy8gMXdcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgYXV0aGVudGljYXRlKHRva2VuOiBzdHJpbmcgfCBudWxsIHwgdW5kZWZpbmVkKTogUHJvbWlzZTxbTWlMb2NhbFVzZXIgfCBudWxsLCBNaUFjY2Vzc1Rva2VuIHwgbnVsbF0+IHtcblx0XHRpZiAodG9rZW4gPT0gbnVsbCkge1xuXHRcdFx0cmV0dXJuIFtudWxsLCBudWxsXTtcblx0XHR9XG5cblx0XHRpZiAoaXNOYXRpdmVVc2VyVG9rZW4odG9rZW4pKSB7XG5cdFx0XHRjb25zdCB1c2VyID0gYXdhaXQgdGhpcy5jYWNoZVNlcnZpY2UubG9jYWxVc2VyQnlOYXRpdmVUb2tlbkNhY2hlLmZldGNoKHRva2VuLFxuXHRcdFx0XHQoKSA9PiB0aGlzLnVzZXJzUmVwb3NpdG9yeS5maW5kT25lQnkoeyB0b2tlbiB9KSBhcyBQcm9taXNlPE1pTG9jYWxVc2VyIHwgbnVsbD4pO1xuXG5cdFx0XHRpZiAodXNlciA9PSBudWxsKSB7XG5cdFx0XHRcdHRocm93IG5ldyBBdXRoZW50aWNhdGlvbkVycm9yKCd1c2VyIG5vdCBmb3VuZCcpO1xuXHRcdFx0fVxuXG5cdFx0XHRyZXR1cm4gW3VzZXIsIG51bGxdO1xuXHRcdH0gZWxzZSB7XG5cdFx0XHRjb25zdCBhY2Nlc3NUb2tlbiA9IGF3YWl0IHRoaXMuYWNjZXNzVG9rZW5zUmVwb3NpdG9yeS5maW5kT25lKHtcblx0XHRcdFx0d2hlcmU6IFt7XG5cdFx0XHRcdFx0aGFzaDogdG9rZW4udG9Mb3dlckNhc2UoKSwgLy8gYXBwXG5cdFx0XHRcdH0sIHtcblx0XHRcdFx0XHR0b2tlbjogdG9rZW4sIC8vIG1pYXV0aFxuXHRcdFx0XHR9XSxcblx0XHRcdH0pO1xuXG5cdFx0XHRpZiAoYWNjZXNzVG9rZW4gPT0gbnVsbCkge1xuXHRcdFx0XHR0aHJvdyBuZXcgQXV0aGVudGljYXRpb25FcnJvcignaW52YWxpZCBzaWduYXR1cmUnKTtcblx0XHRcdH1cblxuXHRcdFx0dGhpcy5hY2Nlc3NUb2tlbnNSZXBvc2l0b3J5LnVwZGF0ZShhY2Nlc3NUb2tlbi5pZCwge1xuXHRcdFx0XHRsYXN0VXNlZEF0OiBuZXcgRGF0ZSgpLFxuXHRcdFx0fSk7XG5cblx0XHRcdGNvbnN0IHVzZXIgPSBhd2FpdCB0aGlzLmNhY2hlU2VydmljZS5sb2NhbFVzZXJCeUlkQ2FjaGUuZmV0Y2goYWNjZXNzVG9rZW4udXNlcklkLFxuXHRcdFx0XHQoKSA9PiB0aGlzLnVzZXJzUmVwb3NpdG9yeS5maW5kT25lQnkoe1xuXHRcdFx0XHRcdGlkOiBhY2Nlc3NUb2tlbi51c2VySWQsXG5cdFx0XHRcdH0pIGFzIFByb21pc2U8TWlMb2NhbFVzZXI+KTtcblxuXHRcdFx0aWYgKGFjY2Vzc1Rva2VuLmFwcElkKSB7XG5cdFx0XHRcdGNvbnN0IGFwcCA9IGF3YWl0IHRoaXMuYXBwQ2FjaGUuZmV0Y2goYWNjZXNzVG9rZW4uYXBwSWQsXG5cdFx0XHRcdFx0KCkgPT4gdGhpcy5hcHBzUmVwb3NpdG9yeS5maW5kT25lQnlPckZhaWwoeyBpZDogYWNjZXNzVG9rZW4uYXBwSWQhIH0pKTtcblxuXHRcdFx0XHRyZXR1cm4gW3VzZXIsIHtcblx0XHRcdFx0XHRpZDogYWNjZXNzVG9rZW4uaWQsXG5cdFx0XHRcdFx0cGVybWlzc2lvbjogYXBwLnBlcm1pc3Npb24sXG5cdFx0XHRcdH0gYXMgTWlBY2Nlc3NUb2tlbl07XG5cdFx0XHR9IGVsc2Uge1xuXHRcdFx0XHRyZXR1cm4gW3VzZXIsIGFjY2Vzc1Rva2VuXTtcblx0XHRcdH1cblx0XHR9XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGRpc3Bvc2UoKTogdm9pZCB7XG5cdFx0dGhpcy5hcHBDYWNoZS5kaXNwb3NlKCk7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIG9uQXBwbGljYXRpb25TaHV0ZG93bihzaWduYWw/OiBzdHJpbmcgfCB1bmRlZmluZWQpOiB2b2lkIHtcblx0XHR0aGlzLmRpc3Bvc2UoKTtcblx0fVxufVxuIl0sIm5hbWVzIjpbIkluamVjdCIsIkluamVjdGFibGUiLCJESSIsIk1lbW9yeUtWQ2FjaGUiLCJDYWNoZVNlcnZpY2UiLCJpc05hdGl2ZVVzZXJUb2tlbiIsImJpbmRUaGlzIiwiQXV0aGVudGljYXRpb25FcnJvciIsIkVycm9yIiwibWVzc2FnZSIsIm5hbWUiLCJBdXRoZW50aWNhdGVTZXJ2aWNlIiwiYXBwQ2FjaGUiLCJ1c2Vyc1JlcG9zaXRvcnkiLCJhY2Nlc3NUb2tlbnNSZXBvc2l0b3J5IiwiYXBwc1JlcG9zaXRvcnkiLCJjYWNoZVNlcnZpY2UiLCJhdXRoZW50aWNhdGUiLCJ0b2tlbiIsInVzZXIiLCJsb2NhbFVzZXJCeU5hdGl2ZVRva2VuQ2FjaGUiLCJmZXRjaCIsImZpbmRPbmVCeSIsImFjY2Vzc1Rva2VuIiwiZmluZE9uZSIsIndoZXJlIiwiaGFzaCIsInRvTG93ZXJDYXNlIiwidXBkYXRlIiwiaWQiLCJsYXN0VXNlZEF0IiwiRGF0ZSIsImxvY2FsVXNlckJ5SWRDYWNoZSIsInVzZXJJZCIsImFwcElkIiwiYXBwIiwiZmluZE9uZUJ5T3JGYWlsIiwicGVybWlzc2lvbiIsImRpc3Bvc2UiLCJvbkFwcGxpY2F0aW9uU2h1dGRvd24iLCJzaWduYWwiXSwibWFwcGluZ3MiOiI7Ozs7Ozs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBU0EsTUFBTSxFQUFFQyxVQUFVLFFBQStCLGlCQUFpQjtBQUMzRSxTQUFTQyxFQUFFLFFBQVEsc0JBQWtCO0FBSXJDLFNBQVNDLGFBQWEsUUFBUSxzQkFBa0I7QUFFaEQsU0FBU0MsWUFBWSxRQUFRLDZCQUF5QjtBQUN0RCxTQUFTQyxpQkFBaUIsUUFBUSxzQkFBa0I7QUFDcEQsU0FBU0MsUUFBUSxRQUFRLHNCQUFrQjtBQUUzQyxPQUFPLE1BQU1DLDRCQUE0QkM7SUFDeEMsWUFBWUMsT0FBZSxDQUFFO1FBQzVCLEtBQUssQ0FBQ0E7UUFDTixJQUFJLENBQUNDLElBQUksR0FBRztJQUNiO0FBQ0Q7QUFHQSxPQUFPLE1BQU1DOzs7OztJQUNKQyxTQUErQjtJQUV2QyxZQUNDLEFBQ1FDLGVBQWdDLEVBRXhDLEFBQ1FDLHNCQUE4QyxFQUV0RCxBQUNRQyxjQUE4QixFQUV0QyxBQUFRQyxZQUEwQixDQUNqQzthQVRPSCxrQkFBQUE7YUFHQUMseUJBQUFBO2FBR0FDLGlCQUFBQTthQUVBQyxlQUFBQTtRQUVSLElBQUksQ0FBQ0osUUFBUSxHQUFHLElBQUlULGNBQXFCLE9BQU8sS0FBSyxLQUFLLEtBQUssSUFBSSxLQUFLO0lBQ3pFO0lBRUEsTUFDYWMsYUFBYUMsS0FBZ0MsRUFBdUQ7UUFDaEgsSUFBSUEsU0FBUyxNQUFNO1lBQ2xCLE9BQU87Z0JBQUM7Z0JBQU07YUFBSztRQUNwQjtRQUVBLElBQUliLGtCQUFrQmEsUUFBUTtZQUM3QixNQUFNQyxPQUFPLE1BQU0sSUFBSSxDQUFDSCxZQUFZLENBQUNJLDJCQUEyQixDQUFDQyxLQUFLLENBQUNILE9BQ3RFLElBQU0sSUFBSSxDQUFDTCxlQUFlLENBQUNTLFNBQVMsQ0FBQztvQkFBRUo7Z0JBQU07WUFFOUMsSUFBSUMsUUFBUSxNQUFNO2dCQUNqQixNQUFNLElBQUlaLG9CQUFvQjtZQUMvQjtZQUVBLE9BQU87Z0JBQUNZO2dCQUFNO2FBQUs7UUFDcEIsT0FBTztZQUNOLE1BQU1JLGNBQWMsTUFBTSxJQUFJLENBQUNULHNCQUFzQixDQUFDVSxPQUFPLENBQUM7Z0JBQzdEQyxPQUFPO29CQUFDO3dCQUNQQyxNQUFNUixNQUFNUyxXQUFXO29CQUN4QjtvQkFBRzt3QkFDRlQsT0FBT0E7b0JBQ1I7aUJBQUU7WUFDSDtZQUVBLElBQUlLLGVBQWUsTUFBTTtnQkFDeEIsTUFBTSxJQUFJaEIsb0JBQW9CO1lBQy9CO1lBRUEsSUFBSSxDQUFDTyxzQkFBc0IsQ0FBQ2MsTUFBTSxDQUFDTCxZQUFZTSxFQUFFLEVBQUU7Z0JBQ2xEQyxZQUFZLElBQUlDO1lBQ2pCO1lBRUEsTUFBTVosT0FBTyxNQUFNLElBQUksQ0FBQ0gsWUFBWSxDQUFDZ0Isa0JBQWtCLENBQUNYLEtBQUssQ0FBQ0UsWUFBWVUsTUFBTSxFQUMvRSxJQUFNLElBQUksQ0FBQ3BCLGVBQWUsQ0FBQ1MsU0FBUyxDQUFDO29CQUNwQ08sSUFBSU4sWUFBWVUsTUFBTTtnQkFDdkI7WUFFRCxJQUFJVixZQUFZVyxLQUFLLEVBQUU7Z0JBQ3RCLE1BQU1DLE1BQU0sTUFBTSxJQUFJLENBQUN2QixRQUFRLENBQUNTLEtBQUssQ0FBQ0UsWUFBWVcsS0FBSyxFQUN0RCxJQUFNLElBQUksQ0FBQ25CLGNBQWMsQ0FBQ3FCLGVBQWUsQ0FBQzt3QkFBRVAsSUFBSU4sWUFBWVcsS0FBSztvQkFBRTtnQkFFcEUsT0FBTztvQkFBQ2Y7b0JBQU07d0JBQ2JVLElBQUlOLFlBQVlNLEVBQUU7d0JBQ2xCUSxZQUFZRixJQUFJRSxVQUFVO29CQUMzQjtpQkFBbUI7WUFDcEIsT0FBTztnQkFDTixPQUFPO29CQUFDbEI7b0JBQU1JO2lCQUFZO1lBQzNCO1FBQ0Q7SUFDRDtJQUdPZSxVQUFnQjtRQUN0QixJQUFJLENBQUMxQixRQUFRLENBQUMwQixPQUFPO0lBQ3RCO0lBR09DLHNCQUFzQkMsTUFBMkIsRUFBUTtRQUMvRCxJQUFJLENBQUNGLE9BQU87SUFDYjtBQUNEOzs7Ozs7Ozs7Ozs7OzJDQVJtQjs7Ozs7Ozs7MkNBS3lDOzs7OzJCQXZFL0N6QjsyQkFHQUM7MkJBR0FDIn0=