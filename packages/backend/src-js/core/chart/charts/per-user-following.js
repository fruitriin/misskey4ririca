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
 */ import { Injectable, Inject } from "@nestjs/common";
import { Not, IsNull, DataSource } from "typeorm";
import * as Redis from "ioredis";
import { DI } from "../../../di-symbols.js";
import { UserEntityService } from "../../entities/UserEntityService.js";
import { bindThis } from "../../../decorators.js";
import { acquireChartInsertLock } from "../../../misc/distributed-lock.js";
import Chart from "../core.js";
import { ChartLoggerService } from "../ChartLoggerService.js";
import { name, schema } from "./entities/per-user-following.js";
export default class PerUserFollowingChart extends Chart {
    db;
    redisClient;
    followingsRepository;
    userEntityService;
    chartLoggerService;
    constructor(db, redisClient, followingsRepository, userEntityService, chartLoggerService){
        super(db, (k)=>acquireChartInsertLock(redisClient, k), chartLoggerService.logger, name, schema, true), this.db = db, this.redisClient = redisClient, this.followingsRepository = followingsRepository, this.userEntityService = userEntityService, this.chartLoggerService = chartLoggerService;
    }
    async tickMajor(group) {
        const [localFollowingsCount, localFollowersCount, remoteFollowingsCount, remoteFollowersCount] = await Promise.all([
            this.followingsRepository.countBy({
                followerId: group,
                followeeHost: IsNull()
            }),
            this.followingsRepository.countBy({
                followeeId: group,
                followerHost: IsNull()
            }),
            this.followingsRepository.countBy({
                followerId: group,
                followeeHost: Not(IsNull())
            }),
            this.followingsRepository.countBy({
                followeeId: group,
                followerHost: Not(IsNull())
            })
        ]);
        return {
            'local.followings.total': localFollowingsCount,
            'local.followers.total': localFollowersCount,
            'remote.followings.total': remoteFollowingsCount,
            'remote.followers.total': remoteFollowersCount
        };
    }
    async tickMinor() {
        return {};
    }
    async update(follower, followee, isFollow) {
        const prefixFollower = this.userEntityService.isLocalUser(follower) ? 'local' : 'remote';
        const prefixFollowee = this.userEntityService.isLocalUser(followee) ? 'local' : 'remote';
        this.commit({
            [`${prefixFollower}.followings.total`]: isFollow ? 1 : -1,
            [`${prefixFollower}.followings.inc`]: isFollow ? 1 : 0,
            [`${prefixFollower}.followings.dec`]: isFollow ? 0 : 1
        }, follower.id);
        this.commit({
            [`${prefixFollowee}.followers.total`]: isFollow ? 1 : -1,
            [`${prefixFollowee}.followers.inc`]: isFollow ? 1 : 0,
            [`${prefixFollowee}.followers.dec`]: isFollow ? 0 : 1
        }, followee.id);
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        Object,
        Boolean
    ]),
    _ts_metadata("design:returntype", Promise)
], PerUserFollowingChart.prototype, "update", null);
PerUserFollowingChart = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.db)),
    _ts_param(1, Inject(DI.redis)),
    _ts_param(2, Inject(DI.followingsRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof DataSource === "undefined" ? Object : DataSource,
        typeof Redis === "undefined" || typeof Redis.Redis === "undefined" ? Object : Redis.Redis,
        typeof FollowingsRepository === "undefined" ? Object : FollowingsRepository,
        typeof UserEntityService === "undefined" ? Object : UserEntityService,
        typeof ChartLoggerService === "undefined" ? Object : ChartLoggerService
    ])
], PerUserFollowingChart);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9jb3JlL2NoYXJ0L2NoYXJ0cy9wZXItdXNlci1mb2xsb3dpbmcudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEluamVjdGFibGUsIEluamVjdCB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB7IE5vdCwgSXNOdWxsLCBEYXRhU291cmNlIH0gZnJvbSAndHlwZW9ybSc7XG5pbXBvcnQgKiBhcyBSZWRpcyBmcm9tICdpb3JlZGlzJztcbmltcG9ydCB0eXBlIHsgTWlVc2VyIH0gZnJvbSAnQC9tb2RlbHMvVXNlci5qcyc7XG5pbXBvcnQgeyBESSB9IGZyb20gJ0AvZGktc3ltYm9scy5qcyc7XG5pbXBvcnQgeyBVc2VyRW50aXR5U2VydmljZSB9IGZyb20gJ0AvY29yZS9lbnRpdGllcy9Vc2VyRW50aXR5U2VydmljZS5qcyc7XG5pbXBvcnQgdHlwZSB7IEZvbGxvd2luZ3NSZXBvc2l0b3J5IH0gZnJvbSAnQC9tb2RlbHMvXy5qcyc7XG5pbXBvcnQgeyBiaW5kVGhpcyB9IGZyb20gJ0AvZGVjb3JhdG9ycy5qcyc7XG5pbXBvcnQgeyBhY3F1aXJlQ2hhcnRJbnNlcnRMb2NrIH0gZnJvbSAnQC9taXNjL2Rpc3RyaWJ1dGVkLWxvY2suanMnO1xuaW1wb3J0IENoYXJ0IGZyb20gJy4uL2NvcmUuanMnO1xuaW1wb3J0IHsgQ2hhcnRMb2dnZXJTZXJ2aWNlIH0gZnJvbSAnLi4vQ2hhcnRMb2dnZXJTZXJ2aWNlLmpzJztcbmltcG9ydCB7IG5hbWUsIHNjaGVtYSB9IGZyb20gJy4vZW50aXRpZXMvcGVyLXVzZXItZm9sbG93aW5nLmpzJztcbmltcG9ydCB0eXBlIHsgS1ZzIH0gZnJvbSAnLi4vY29yZS5qcyc7XG5cbi8qKlxuICog44Om44O844K244O844GU44Go44Gu44OV44Kp44Ot44O844Gr6Zai44GZ44KL44OB44Oj44O844OIXG4gKi9cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBkZWZhdWx0IGNsYXNzIFBlclVzZXJGb2xsb3dpbmdDaGFydCBleHRlbmRzIENoYXJ0PHR5cGVvZiBzY2hlbWE+IHsgLy8gZXNsaW50LWRpc2FibGUtbGluZSBpbXBvcnQvbm8tZGVmYXVsdC1leHBvcnRcblx0Y29uc3RydWN0b3IoXG5cdFx0QEluamVjdChESS5kYilcblx0XHRwcml2YXRlIGRiOiBEYXRhU291cmNlLFxuXG5cdFx0QEluamVjdChESS5yZWRpcylcblx0XHRwcml2YXRlIHJlZGlzQ2xpZW50OiBSZWRpcy5SZWRpcyxcblxuXHRcdEBJbmplY3QoREkuZm9sbG93aW5nc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSBmb2xsb3dpbmdzUmVwb3NpdG9yeTogRm9sbG93aW5nc1JlcG9zaXRvcnksXG5cblx0XHRwcml2YXRlIHVzZXJFbnRpdHlTZXJ2aWNlOiBVc2VyRW50aXR5U2VydmljZSxcblx0XHRwcml2YXRlIGNoYXJ0TG9nZ2VyU2VydmljZTogQ2hhcnRMb2dnZXJTZXJ2aWNlLFxuXHQpIHtcblx0XHRzdXBlcihkYiwgKGspID0+IGFjcXVpcmVDaGFydEluc2VydExvY2socmVkaXNDbGllbnQsIGspLCBjaGFydExvZ2dlclNlcnZpY2UubG9nZ2VyLCBuYW1lLCBzY2hlbWEsIHRydWUpO1xuXHR9XG5cblx0cHJvdGVjdGVkIGFzeW5jIHRpY2tNYWpvcihncm91cDogc3RyaW5nKTogUHJvbWlzZTxQYXJ0aWFsPEtWczx0eXBlb2Ygc2NoZW1hPj4+IHtcblx0XHRjb25zdCBbXG5cdFx0XHRsb2NhbEZvbGxvd2luZ3NDb3VudCxcblx0XHRcdGxvY2FsRm9sbG93ZXJzQ291bnQsXG5cdFx0XHRyZW1vdGVGb2xsb3dpbmdzQ291bnQsXG5cdFx0XHRyZW1vdGVGb2xsb3dlcnNDb3VudCxcblx0XHRdID0gYXdhaXQgUHJvbWlzZS5hbGwoW1xuXHRcdFx0dGhpcy5mb2xsb3dpbmdzUmVwb3NpdG9yeS5jb3VudEJ5KHsgZm9sbG93ZXJJZDogZ3JvdXAsIGZvbGxvd2VlSG9zdDogSXNOdWxsKCkgfSksXG5cdFx0XHR0aGlzLmZvbGxvd2luZ3NSZXBvc2l0b3J5LmNvdW50QnkoeyBmb2xsb3dlZUlkOiBncm91cCwgZm9sbG93ZXJIb3N0OiBJc051bGwoKSB9KSxcblx0XHRcdHRoaXMuZm9sbG93aW5nc1JlcG9zaXRvcnkuY291bnRCeSh7IGZvbGxvd2VySWQ6IGdyb3VwLCBmb2xsb3dlZUhvc3Q6IE5vdChJc051bGwoKSkgfSksXG5cdFx0XHR0aGlzLmZvbGxvd2luZ3NSZXBvc2l0b3J5LmNvdW50QnkoeyBmb2xsb3dlZUlkOiBncm91cCwgZm9sbG93ZXJIb3N0OiBOb3QoSXNOdWxsKCkpIH0pLFxuXHRcdF0pO1xuXG5cdFx0cmV0dXJuIHtcblx0XHRcdCdsb2NhbC5mb2xsb3dpbmdzLnRvdGFsJzogbG9jYWxGb2xsb3dpbmdzQ291bnQsXG5cdFx0XHQnbG9jYWwuZm9sbG93ZXJzLnRvdGFsJzogbG9jYWxGb2xsb3dlcnNDb3VudCxcblx0XHRcdCdyZW1vdGUuZm9sbG93aW5ncy50b3RhbCc6IHJlbW90ZUZvbGxvd2luZ3NDb3VudCxcblx0XHRcdCdyZW1vdGUuZm9sbG93ZXJzLnRvdGFsJzogcmVtb3RlRm9sbG93ZXJzQ291bnQsXG5cdFx0fTtcblx0fVxuXG5cdHByb3RlY3RlZCBhc3luYyB0aWNrTWlub3IoKTogUHJvbWlzZTxQYXJ0aWFsPEtWczx0eXBlb2Ygc2NoZW1hPj4+IHtcblx0XHRyZXR1cm4ge307XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIHVwZGF0ZShmb2xsb3dlcjogeyBpZDogTWlVc2VyWydpZCddOyBob3N0OiBNaVVzZXJbJ2hvc3QnXTsgfSwgZm9sbG93ZWU6IHsgaWQ6IE1pVXNlclsnaWQnXTsgaG9zdDogTWlVc2VyWydob3N0J107IH0sIGlzRm9sbG93OiBib29sZWFuKTogUHJvbWlzZTx2b2lkPiB7XG5cdFx0Y29uc3QgcHJlZml4Rm9sbG93ZXIgPSB0aGlzLnVzZXJFbnRpdHlTZXJ2aWNlLmlzTG9jYWxVc2VyKGZvbGxvd2VyKSA/ICdsb2NhbCcgOiAncmVtb3RlJztcblx0XHRjb25zdCBwcmVmaXhGb2xsb3dlZSA9IHRoaXMudXNlckVudGl0eVNlcnZpY2UuaXNMb2NhbFVzZXIoZm9sbG93ZWUpID8gJ2xvY2FsJyA6ICdyZW1vdGUnO1xuXG5cdFx0dGhpcy5jb21taXQoe1xuXHRcdFx0W2Ake3ByZWZpeEZvbGxvd2VyfS5mb2xsb3dpbmdzLnRvdGFsYF06IGlzRm9sbG93ID8gMSA6IC0xLFxuXHRcdFx0W2Ake3ByZWZpeEZvbGxvd2VyfS5mb2xsb3dpbmdzLmluY2BdOiBpc0ZvbGxvdyA/IDEgOiAwLFxuXHRcdFx0W2Ake3ByZWZpeEZvbGxvd2VyfS5mb2xsb3dpbmdzLmRlY2BdOiBpc0ZvbGxvdyA/IDAgOiAxLFxuXHRcdH0sIGZvbGxvd2VyLmlkKTtcblx0XHR0aGlzLmNvbW1pdCh7XG5cdFx0XHRbYCR7cHJlZml4Rm9sbG93ZWV9LmZvbGxvd2Vycy50b3RhbGBdOiBpc0ZvbGxvdyA/IDEgOiAtMSxcblx0XHRcdFtgJHtwcmVmaXhGb2xsb3dlZX0uZm9sbG93ZXJzLmluY2BdOiBpc0ZvbGxvdyA/IDEgOiAwLFxuXHRcdFx0W2Ake3ByZWZpeEZvbGxvd2VlfS5mb2xsb3dlcnMuZGVjYF06IGlzRm9sbG93ID8gMCA6IDEsXG5cdFx0fSwgZm9sbG93ZWUuaWQpO1xuXHR9XG59XG4iXSwibmFtZXMiOlsiSW5qZWN0YWJsZSIsIkluamVjdCIsIk5vdCIsIklzTnVsbCIsIkRhdGFTb3VyY2UiLCJSZWRpcyIsIkRJIiwiVXNlckVudGl0eVNlcnZpY2UiLCJiaW5kVGhpcyIsImFjcXVpcmVDaGFydEluc2VydExvY2siLCJDaGFydCIsIkNoYXJ0TG9nZ2VyU2VydmljZSIsIm5hbWUiLCJzY2hlbWEiLCJQZXJVc2VyRm9sbG93aW5nQ2hhcnQiLCJkYiIsInJlZGlzQ2xpZW50IiwiZm9sbG93aW5nc1JlcG9zaXRvcnkiLCJ1c2VyRW50aXR5U2VydmljZSIsImNoYXJ0TG9nZ2VyU2VydmljZSIsImsiLCJsb2dnZXIiLCJ0aWNrTWFqb3IiLCJncm91cCIsImxvY2FsRm9sbG93aW5nc0NvdW50IiwibG9jYWxGb2xsb3dlcnNDb3VudCIsInJlbW90ZUZvbGxvd2luZ3NDb3VudCIsInJlbW90ZUZvbGxvd2Vyc0NvdW50IiwiUHJvbWlzZSIsImFsbCIsImNvdW50QnkiLCJmb2xsb3dlcklkIiwiZm9sbG93ZWVIb3N0IiwiZm9sbG93ZWVJZCIsImZvbGxvd2VySG9zdCIsInRpY2tNaW5vciIsInVwZGF0ZSIsImZvbGxvd2VyIiwiZm9sbG93ZWUiLCJpc0ZvbGxvdyIsInByZWZpeEZvbGxvd2VyIiwiaXNMb2NhbFVzZXIiLCJwcmVmaXhGb2xsb3dlZSIsImNvbW1pdCIsImlkIiwicmVkaXMiXSwibWFwcGluZ3MiOiI7Ozs7Ozs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBU0EsVUFBVSxFQUFFQyxNQUFNLFFBQVEsaUJBQWlCO0FBQ3BELFNBQVNDLEdBQUcsRUFBRUMsTUFBTSxFQUFFQyxVQUFVLFFBQVEsVUFBVTtBQUNsRCxZQUFZQyxXQUFXLFVBQVU7QUFFakMsU0FBU0MsRUFBRSxRQUFRLHlCQUFrQjtBQUNyQyxTQUFTQyxpQkFBaUIsUUFBUSxzQ0FBdUM7QUFFekUsU0FBU0MsUUFBUSxRQUFRLHlCQUFrQjtBQUMzQyxTQUFTQyxzQkFBc0IsUUFBUSxvQ0FBNkI7QUFDcEUsT0FBT0MsV0FBVyxhQUFhO0FBQy9CLFNBQVNDLGtCQUFrQixRQUFRLDJCQUEyQjtBQUM5RCxTQUFTQyxJQUFJLEVBQUVDLE1BQU0sUUFBUSxtQ0FBbUM7QUFPaEUsZUFBZSxNQUFNQyw4QkFBOEJKOzs7Ozs7SUFDbEQsWUFDQyxBQUNRSyxFQUFjLEVBRXRCLEFBQ1FDLFdBQXdCLEVBRWhDLEFBQ1FDLG9CQUEwQyxFQUVsRCxBQUFRQyxpQkFBb0MsRUFDNUMsQUFBUUMsa0JBQXNDLENBQzdDO1FBQ0QsS0FBSyxDQUFDSixJQUFJLENBQUNLLElBQU1YLHVCQUF1Qk8sYUFBYUksSUFBSUQsbUJBQW1CRSxNQUFNLEVBQUVULE1BQU1DLFFBQVEsWUFYMUZFLEtBQUFBLFNBR0FDLGNBQUFBLGtCQUdBQyx1QkFBQUEsMkJBRUFDLG9CQUFBQSx3QkFDQUMscUJBQUFBO0lBR1Q7SUFFQSxNQUFnQkcsVUFBVUMsS0FBYSxFQUF3QztRQUM5RSxNQUFNLENBQ0xDLHNCQUNBQyxxQkFDQUMsdUJBQ0FDLHFCQUNBLEdBQUcsTUFBTUMsUUFBUUMsR0FBRyxDQUFDO1lBQ3JCLElBQUksQ0FBQ1osb0JBQW9CLENBQUNhLE9BQU8sQ0FBQztnQkFBRUMsWUFBWVI7Z0JBQU9TLGNBQWM3QjtZQUFTO1lBQzlFLElBQUksQ0FBQ2Msb0JBQW9CLENBQUNhLE9BQU8sQ0FBQztnQkFBRUcsWUFBWVY7Z0JBQU9XLGNBQWMvQjtZQUFTO1lBQzlFLElBQUksQ0FBQ2Msb0JBQW9CLENBQUNhLE9BQU8sQ0FBQztnQkFBRUMsWUFBWVI7Z0JBQU9TLGNBQWM5QixJQUFJQztZQUFVO1lBQ25GLElBQUksQ0FBQ2Msb0JBQW9CLENBQUNhLE9BQU8sQ0FBQztnQkFBRUcsWUFBWVY7Z0JBQU9XLGNBQWNoQyxJQUFJQztZQUFVO1NBQ25GO1FBRUQsT0FBTztZQUNOLDBCQUEwQnFCO1lBQzFCLHlCQUF5QkM7WUFDekIsMkJBQTJCQztZQUMzQiwwQkFBMEJDO1FBQzNCO0lBQ0Q7SUFFQSxNQUFnQlEsWUFBa0Q7UUFDakUsT0FBTyxDQUFDO0lBQ1Q7SUFFQSxNQUNhQyxPQUFPQyxRQUFxRCxFQUFFQyxRQUFxRCxFQUFFQyxRQUFpQixFQUFpQjtRQUNuSyxNQUFNQyxpQkFBaUIsSUFBSSxDQUFDdEIsaUJBQWlCLENBQUN1QixXQUFXLENBQUNKLFlBQVksVUFBVTtRQUNoRixNQUFNSyxpQkFBaUIsSUFBSSxDQUFDeEIsaUJBQWlCLENBQUN1QixXQUFXLENBQUNILFlBQVksVUFBVTtRQUVoRixJQUFJLENBQUNLLE1BQU0sQ0FBQztZQUNYLENBQUMsR0FBR0gsZUFBZSxpQkFBaUIsQ0FBQyxDQUFDLEVBQUVELFdBQVcsSUFBSSxDQUFDO1lBQ3hELENBQUMsR0FBR0MsZUFBZSxlQUFlLENBQUMsQ0FBQyxFQUFFRCxXQUFXLElBQUk7WUFDckQsQ0FBQyxHQUFHQyxlQUFlLGVBQWUsQ0FBQyxDQUFDLEVBQUVELFdBQVcsSUFBSTtRQUN0RCxHQUFHRixTQUFTTyxFQUFFO1FBQ2QsSUFBSSxDQUFDRCxNQUFNLENBQUM7WUFDWCxDQUFDLEdBQUdELGVBQWUsZ0JBQWdCLENBQUMsQ0FBQyxFQUFFSCxXQUFXLElBQUksQ0FBQztZQUN2RCxDQUFDLEdBQUdHLGVBQWUsY0FBYyxDQUFDLENBQUMsRUFBRUgsV0FBVyxJQUFJO1lBQ3BELENBQUMsR0FBR0csZUFBZSxjQUFjLENBQUMsQ0FBQyxFQUFFSCxXQUFXLElBQUk7UUFDckQsR0FBR0QsU0FBU00sRUFBRTtJQUNmO0FBQ0Q7Ozs7Ozs7Ozs7Ozs7MkJBeERhN0I7MkJBR0E4QjsyQkFHQTVCOzs7O3FEQUZnQix1Q0FBQSJ9