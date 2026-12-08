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
import { DI } from "../di-symbols.js";
import { bindThis } from "../decorators.js";
import { SystemWebhookService } from "./SystemWebhookService.js";
import { UserEntityService } from "./entities/UserEntityService.js";
export class UserService {
    usersRepository;
    followingsRepository;
    systemWebhookService;
    userEntityService;
    constructor(usersRepository, followingsRepository, systemWebhookService, userEntityService){
        this.usersRepository = usersRepository;
        this.followingsRepository = followingsRepository;
        this.systemWebhookService = systemWebhookService;
        this.userEntityService = userEntityService;
    }
    async updateLastActiveDate(user) {
        if (user.isHibernated) {
            const result = await this.usersRepository.createQueryBuilder().update().set({
                lastActiveDate: new Date()
            }).where('id = :id', {
                id: user.id
            }).returning('*').execute().then((response)=>{
                return response.raw[0];
            });
            const wokeUp = result.isHibernated;
            if (wokeUp) {
                this.usersRepository.update(user.id, {
                    isHibernated: false
                });
                this.followingsRepository.update({
                    followerId: user.id
                }, {
                    isFollowerHibernated: false
                });
            }
        } else {
            this.usersRepository.update(user.id, {
                lastActiveDate: new Date()
            });
        }
    }
    /**
	 * SystemWebhookを用いてユーザに関する操作内容を管理者各位に通知する.
	 * ここではJobQueueへのエンキューのみを行うため、即時実行されない.
	 *
	 * @see SystemWebhookService.enqueueSystemWebhook
	 */ async notifySystemWebhook(user, type) {
        const packedUser = await this.userEntityService.pack(user, null, {
            schema: 'UserLite'
        });
        return this.systemWebhookService.enqueueSystemWebhook(type, packedUser);
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiUser === "undefined" ? Object : MiUser
    ]),
    _ts_metadata("design:returntype", Promise)
], UserService.prototype, "updateLastActiveDate", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiUser === "undefined" ? Object : MiUser,
        String
    ]),
    _ts_metadata("design:returntype", Promise)
], UserService.prototype, "notifySystemWebhook", null);
UserService = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.usersRepository)),
    _ts_param(1, Inject(DI.followingsRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof UsersRepository === "undefined" ? Object : UsersRepository,
        typeof FollowingsRepository === "undefined" ? Object : FollowingsRepository,
        typeof SystemWebhookService === "undefined" ? Object : SystemWebhookService,
        typeof UserEntityService === "undefined" ? Object : UserEntityService
    ])
], UserService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9jb3JlL1VzZXJTZXJ2aWNlLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBJbmplY3QsIEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgdHlwZSB7IEZvbGxvd2luZ3NSZXBvc2l0b3J5LCBVc2Vyc1JlcG9zaXRvcnkgfSBmcm9tICdAL21vZGVscy9fLmpzJztcbmltcG9ydCB0eXBlIHsgTWlVc2VyIH0gZnJvbSAnQC9tb2RlbHMvVXNlci5qcyc7XG5pbXBvcnQgeyBESSB9IGZyb20gJ0AvZGktc3ltYm9scy5qcyc7XG5pbXBvcnQgeyBiaW5kVGhpcyB9IGZyb20gJ0AvZGVjb3JhdG9ycy5qcyc7XG5pbXBvcnQgeyBTeXN0ZW1XZWJob29rU2VydmljZSB9IGZyb20gJ0AvY29yZS9TeXN0ZW1XZWJob29rU2VydmljZS5qcyc7XG5pbXBvcnQgeyBVc2VyRW50aXR5U2VydmljZSB9IGZyb20gJ0AvY29yZS9lbnRpdGllcy9Vc2VyRW50aXR5U2VydmljZS5qcyc7XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBjbGFzcyBVc2VyU2VydmljZSB7XG5cdGNvbnN0cnVjdG9yKFxuXHRcdEBJbmplY3QoREkudXNlcnNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgdXNlcnNSZXBvc2l0b3J5OiBVc2Vyc1JlcG9zaXRvcnksXG5cdFx0QEluamVjdChESS5mb2xsb3dpbmdzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIGZvbGxvd2luZ3NSZXBvc2l0b3J5OiBGb2xsb3dpbmdzUmVwb3NpdG9yeSxcblx0XHRwcml2YXRlIHN5c3RlbVdlYmhvb2tTZXJ2aWNlOiBTeXN0ZW1XZWJob29rU2VydmljZSxcblx0XHRwcml2YXRlIHVzZXJFbnRpdHlTZXJ2aWNlOiBVc2VyRW50aXR5U2VydmljZSxcblx0KSB7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIHVwZGF0ZUxhc3RBY3RpdmVEYXRlKHVzZXI6IE1pVXNlcik6IFByb21pc2U8dm9pZD4ge1xuXHRcdGlmICh1c2VyLmlzSGliZXJuYXRlZCkge1xuXHRcdFx0Y29uc3QgcmVzdWx0ID0gYXdhaXQgdGhpcy51c2Vyc1JlcG9zaXRvcnkuY3JlYXRlUXVlcnlCdWlsZGVyKCkudXBkYXRlKClcblx0XHRcdFx0LnNldCh7XG5cdFx0XHRcdFx0bGFzdEFjdGl2ZURhdGU6IG5ldyBEYXRlKCksXG5cdFx0XHRcdH0pXG5cdFx0XHRcdC53aGVyZSgnaWQgPSA6aWQnLCB7IGlkOiB1c2VyLmlkIH0pXG5cdFx0XHRcdC5yZXR1cm5pbmcoJyonKVxuXHRcdFx0XHQuZXhlY3V0ZSgpXG5cdFx0XHRcdC50aGVuKChyZXNwb25zZSkgPT4ge1xuXHRcdFx0XHRcdHJldHVybiByZXNwb25zZS5yYXdbMF07XG5cdFx0XHRcdH0pO1xuXHRcdFx0Y29uc3Qgd29rZVVwID0gcmVzdWx0LmlzSGliZXJuYXRlZDtcblx0XHRcdGlmICh3b2tlVXApIHtcblx0XHRcdFx0dGhpcy51c2Vyc1JlcG9zaXRvcnkudXBkYXRlKHVzZXIuaWQsIHtcblx0XHRcdFx0XHRpc0hpYmVybmF0ZWQ6IGZhbHNlLFxuXHRcdFx0XHR9KTtcblx0XHRcdFx0dGhpcy5mb2xsb3dpbmdzUmVwb3NpdG9yeS51cGRhdGUoe1xuXHRcdFx0XHRcdGZvbGxvd2VySWQ6IHVzZXIuaWQsXG5cdFx0XHRcdH0sIHtcblx0XHRcdFx0XHRpc0ZvbGxvd2VySGliZXJuYXRlZDogZmFsc2UsXG5cdFx0XHRcdH0pO1xuXHRcdFx0fVxuXHRcdH0gZWxzZSB7XG5cdFx0XHR0aGlzLnVzZXJzUmVwb3NpdG9yeS51cGRhdGUodXNlci5pZCwge1xuXHRcdFx0XHRsYXN0QWN0aXZlRGF0ZTogbmV3IERhdGUoKSxcblx0XHRcdH0pO1xuXHRcdH1cblx0fVxuXG5cdC8qKlxuXHQgKiBTeXN0ZW1XZWJob29r44KS55So44GE44Gm44Om44O844K244Gr6Zai44GZ44KL5pON5L2c5YaF5a6544KS566h55CG6ICF5ZCE5L2N44Gr6YCa55+l44GZ44KLLlxuXHQgKiDjgZPjgZPjgafjga9Kb2JRdWV1ZeOBuOOBruOCqOODs+OCreODpeODvOOBruOBv+OCkuihjOOBhuOBn+OCgeOAgeWNs+aZguWun+ihjOOBleOCjOOBquOBhC5cblx0ICpcblx0ICogQHNlZSBTeXN0ZW1XZWJob29rU2VydmljZS5lbnF1ZXVlU3lzdGVtV2ViaG9va1xuXHQgKi9cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyBub3RpZnlTeXN0ZW1XZWJob29rKHVzZXI6IE1pVXNlciwgdHlwZTogJ3VzZXJDcmVhdGVkJykge1xuXHRcdGNvbnN0IHBhY2tlZFVzZXIgPSBhd2FpdCB0aGlzLnVzZXJFbnRpdHlTZXJ2aWNlLnBhY2sodXNlciwgbnVsbCwgeyBzY2hlbWE6ICdVc2VyTGl0ZScgfSk7XG5cdFx0cmV0dXJuIHRoaXMuc3lzdGVtV2ViaG9va1NlcnZpY2UuZW5xdWV1ZVN5c3RlbVdlYmhvb2sodHlwZSwgcGFja2VkVXNlcik7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJJbmplY3QiLCJJbmplY3RhYmxlIiwiREkiLCJiaW5kVGhpcyIsIlN5c3RlbVdlYmhvb2tTZXJ2aWNlIiwiVXNlckVudGl0eVNlcnZpY2UiLCJVc2VyU2VydmljZSIsInVzZXJzUmVwb3NpdG9yeSIsImZvbGxvd2luZ3NSZXBvc2l0b3J5Iiwic3lzdGVtV2ViaG9va1NlcnZpY2UiLCJ1c2VyRW50aXR5U2VydmljZSIsInVwZGF0ZUxhc3RBY3RpdmVEYXRlIiwidXNlciIsImlzSGliZXJuYXRlZCIsInJlc3VsdCIsImNyZWF0ZVF1ZXJ5QnVpbGRlciIsInVwZGF0ZSIsInNldCIsImxhc3RBY3RpdmVEYXRlIiwiRGF0ZSIsIndoZXJlIiwiaWQiLCJyZXR1cm5pbmciLCJleGVjdXRlIiwidGhlbiIsInJlc3BvbnNlIiwicmF3Iiwid29rZVVwIiwiZm9sbG93ZXJJZCIsImlzRm9sbG93ZXJIaWJlcm5hdGVkIiwibm90aWZ5U3lzdGVtV2ViaG9vayIsInR5cGUiLCJwYWNrZWRVc2VyIiwicGFjayIsInNjaGVtYSIsImVucXVldWVTeXN0ZW1XZWJob29rIl0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLE1BQU0sRUFBRUMsVUFBVSxRQUFRLGlCQUFpQjtBQUdwRCxTQUFTQyxFQUFFLFFBQVEsbUJBQWtCO0FBQ3JDLFNBQVNDLFFBQVEsUUFBUSxtQkFBa0I7QUFDM0MsU0FBU0Msb0JBQW9CLFFBQVEsNEJBQWlDO0FBQ3RFLFNBQVNDLGlCQUFpQixRQUFRLGtDQUF1QztBQUd6RSxPQUFPLE1BQU1DOzs7OztJQUNaLFlBQ0MsQUFDUUMsZUFBZ0MsRUFDeEMsQUFDUUMsb0JBQTBDLEVBQ2xELEFBQVFDLG9CQUEwQyxFQUNsRCxBQUFRQyxpQkFBb0MsQ0FDM0M7YUFMT0gsa0JBQUFBO2FBRUFDLHVCQUFBQTthQUNBQyx1QkFBQUE7YUFDQUMsb0JBQUFBO0lBRVQ7SUFFQSxNQUNhQyxxQkFBcUJDLElBQVksRUFBaUI7UUFDOUQsSUFBSUEsS0FBS0MsWUFBWSxFQUFFO1lBQ3RCLE1BQU1DLFNBQVMsTUFBTSxJQUFJLENBQUNQLGVBQWUsQ0FBQ1Esa0JBQWtCLEdBQUdDLE1BQU0sR0FDbkVDLEdBQUcsQ0FBQztnQkFDSkMsZ0JBQWdCLElBQUlDO1lBQ3JCLEdBQ0NDLEtBQUssQ0FBQyxZQUFZO2dCQUFFQyxJQUFJVCxLQUFLUyxFQUFFO1lBQUMsR0FDaENDLFNBQVMsQ0FBQyxLQUNWQyxPQUFPLEdBQ1BDLElBQUksQ0FBQyxDQUFDQztnQkFDTixPQUFPQSxTQUFTQyxHQUFHLENBQUMsRUFBRTtZQUN2QjtZQUNELE1BQU1DLFNBQVNiLE9BQU9ELFlBQVk7WUFDbEMsSUFBSWMsUUFBUTtnQkFDWCxJQUFJLENBQUNwQixlQUFlLENBQUNTLE1BQU0sQ0FBQ0osS0FBS1MsRUFBRSxFQUFFO29CQUNwQ1IsY0FBYztnQkFDZjtnQkFDQSxJQUFJLENBQUNMLG9CQUFvQixDQUFDUSxNQUFNLENBQUM7b0JBQ2hDWSxZQUFZaEIsS0FBS1MsRUFBRTtnQkFDcEIsR0FBRztvQkFDRlEsc0JBQXNCO2dCQUN2QjtZQUNEO1FBQ0QsT0FBTztZQUNOLElBQUksQ0FBQ3RCLGVBQWUsQ0FBQ1MsTUFBTSxDQUFDSixLQUFLUyxFQUFFLEVBQUU7Z0JBQ3BDSCxnQkFBZ0IsSUFBSUM7WUFDckI7UUFDRDtJQUNEO0lBRUE7Ozs7O0VBS0MsR0FDRCxNQUNhVyxvQkFBb0JsQixJQUFZLEVBQUVtQixJQUFtQixFQUFFO1FBQ25FLE1BQU1DLGFBQWEsTUFBTSxJQUFJLENBQUN0QixpQkFBaUIsQ0FBQ3VCLElBQUksQ0FBQ3JCLE1BQU0sTUFBTTtZQUFFc0IsUUFBUTtRQUFXO1FBQ3RGLE9BQU8sSUFBSSxDQUFDekIsb0JBQW9CLENBQUMwQixvQkFBb0IsQ0FBQ0osTUFBTUM7SUFDN0Q7QUFDRDs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7MkJBbkRhekI7MkJBRUFDIn0=