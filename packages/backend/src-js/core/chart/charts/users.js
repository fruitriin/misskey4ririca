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
import { name, schema } from "./entities/users.js";
export default class UsersChart extends Chart {
    db;
    redisClient;
    usersRepository;
    userEntityService;
    chartLoggerService;
    constructor(db, redisClient, usersRepository, userEntityService, chartLoggerService){
        super(db, (k)=>acquireChartInsertLock(redisClient, k), chartLoggerService.logger, name, schema), this.db = db, this.redisClient = redisClient, this.usersRepository = usersRepository, this.userEntityService = userEntityService, this.chartLoggerService = chartLoggerService;
    }
    async tickMajor() {
        const [localCount, remoteCount] = await Promise.all([
            this.usersRepository.countBy({
                host: IsNull()
            }),
            this.usersRepository.countBy({
                host: Not(IsNull())
            })
        ]);
        return {
            'local.total': localCount,
            'remote.total': remoteCount
        };
    }
    async tickMinor() {
        return {};
    }
    async update(user, isAdditional) {
        const prefix = this.userEntityService.isLocalUser(user) ? 'local' : 'remote';
        await this.commit({
            [`${prefix}.total`]: isAdditional ? 1 : -1,
            [`${prefix}.inc`]: isAdditional ? 1 : 0,
            [`${prefix}.dec`]: isAdditional ? 0 : 1
        });
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        Boolean
    ]),
    _ts_metadata("design:returntype", Promise)
], UsersChart.prototype, "update", null);
UsersChart = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.db)),
    _ts_param(1, Inject(DI.redis)),
    _ts_param(2, Inject(DI.usersRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof DataSource === "undefined" ? Object : DataSource,
        typeof Redis === "undefined" || typeof Redis.Redis === "undefined" ? Object : Redis.Redis,
        typeof UsersRepository === "undefined" ? Object : UsersRepository,
        typeof UserEntityService === "undefined" ? Object : UserEntityService,
        typeof ChartLoggerService === "undefined" ? Object : ChartLoggerService
    ])
], UsersChart);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9jb3JlL2NoYXJ0L2NoYXJ0cy91c2Vycy50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0YWJsZSwgSW5qZWN0IH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHsgTm90LCBJc051bGwsIERhdGFTb3VyY2UgfSBmcm9tICd0eXBlb3JtJztcbmltcG9ydCAqIGFzIFJlZGlzIGZyb20gJ2lvcmVkaXMnO1xuaW1wb3J0IHR5cGUgeyBNaVVzZXIgfSBmcm9tICdAL21vZGVscy9Vc2VyLmpzJztcbmltcG9ydCB7IERJIH0gZnJvbSAnQC9kaS1zeW1ib2xzLmpzJztcbmltcG9ydCB7IFVzZXJFbnRpdHlTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL2VudGl0aWVzL1VzZXJFbnRpdHlTZXJ2aWNlLmpzJztcbmltcG9ydCB0eXBlIHsgVXNlcnNSZXBvc2l0b3J5IH0gZnJvbSAnQC9tb2RlbHMvXy5qcyc7XG5pbXBvcnQgeyBiaW5kVGhpcyB9IGZyb20gJ0AvZGVjb3JhdG9ycy5qcyc7XG5pbXBvcnQgeyBhY3F1aXJlQ2hhcnRJbnNlcnRMb2NrIH0gZnJvbSAnQC9taXNjL2Rpc3RyaWJ1dGVkLWxvY2suanMnO1xuaW1wb3J0IENoYXJ0IGZyb20gJy4uL2NvcmUuanMnO1xuaW1wb3J0IHsgQ2hhcnRMb2dnZXJTZXJ2aWNlIH0gZnJvbSAnLi4vQ2hhcnRMb2dnZXJTZXJ2aWNlLmpzJztcbmltcG9ydCB7IG5hbWUsIHNjaGVtYSB9IGZyb20gJy4vZW50aXRpZXMvdXNlcnMuanMnO1xuaW1wb3J0IHR5cGUgeyBLVnMgfSBmcm9tICcuLi9jb3JlLmpzJztcblxuLyoqXG4gKiDjg6bjg7zjgrbjg7zmlbDjgavplqLjgZnjgovjg4Hjg6Pjg7zjg4hcbiAqL1xuQEluamVjdGFibGUoKVxuZXhwb3J0IGRlZmF1bHQgY2xhc3MgVXNlcnNDaGFydCBleHRlbmRzIENoYXJ0PHR5cGVvZiBzY2hlbWE+IHsgLy8gZXNsaW50LWRpc2FibGUtbGluZSBpbXBvcnQvbm8tZGVmYXVsdC1leHBvcnRcblx0Y29uc3RydWN0b3IoXG5cdFx0QEluamVjdChESS5kYilcblx0XHRwcml2YXRlIGRiOiBEYXRhU291cmNlLFxuXG5cdFx0QEluamVjdChESS5yZWRpcylcblx0XHRwcml2YXRlIHJlZGlzQ2xpZW50OiBSZWRpcy5SZWRpcyxcblxuXHRcdEBJbmplY3QoREkudXNlcnNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgdXNlcnNSZXBvc2l0b3J5OiBVc2Vyc1JlcG9zaXRvcnksXG5cblx0XHRwcml2YXRlIHVzZXJFbnRpdHlTZXJ2aWNlOiBVc2VyRW50aXR5U2VydmljZSxcblx0XHRwcml2YXRlIGNoYXJ0TG9nZ2VyU2VydmljZTogQ2hhcnRMb2dnZXJTZXJ2aWNlLFxuXHQpIHtcblx0XHRzdXBlcihkYiwgKGspID0+IGFjcXVpcmVDaGFydEluc2VydExvY2socmVkaXNDbGllbnQsIGspLCBjaGFydExvZ2dlclNlcnZpY2UubG9nZ2VyLCBuYW1lLCBzY2hlbWEpO1xuXHR9XG5cblx0cHJvdGVjdGVkIGFzeW5jIHRpY2tNYWpvcigpOiBQcm9taXNlPFBhcnRpYWw8S1ZzPHR5cGVvZiBzY2hlbWE+Pj4ge1xuXHRcdGNvbnN0IFtsb2NhbENvdW50LCByZW1vdGVDb3VudF0gPSBhd2FpdCBQcm9taXNlLmFsbChbXG5cdFx0XHR0aGlzLnVzZXJzUmVwb3NpdG9yeS5jb3VudEJ5KHsgaG9zdDogSXNOdWxsKCkgfSksXG5cdFx0XHR0aGlzLnVzZXJzUmVwb3NpdG9yeS5jb3VudEJ5KHsgaG9zdDogTm90KElzTnVsbCgpKSB9KSxcblx0XHRdKTtcblxuXHRcdHJldHVybiB7XG5cdFx0XHQnbG9jYWwudG90YWwnOiBsb2NhbENvdW50LFxuXHRcdFx0J3JlbW90ZS50b3RhbCc6IHJlbW90ZUNvdW50LFxuXHRcdH07XG5cdH1cblxuXHRwcm90ZWN0ZWQgYXN5bmMgdGlja01pbm9yKCk6IFByb21pc2U8UGFydGlhbDxLVnM8dHlwZW9mIHNjaGVtYT4+PiB7XG5cdFx0cmV0dXJuIHt9O1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyB1cGRhdGUodXNlcjogeyBpZDogTWlVc2VyWydpZCddLCBob3N0OiBNaVVzZXJbJ2hvc3QnXSB9LCBpc0FkZGl0aW9uYWw6IGJvb2xlYW4pOiBQcm9taXNlPHZvaWQ+IHtcblx0XHRjb25zdCBwcmVmaXggPSB0aGlzLnVzZXJFbnRpdHlTZXJ2aWNlLmlzTG9jYWxVc2VyKHVzZXIpID8gJ2xvY2FsJyA6ICdyZW1vdGUnO1xuXG5cdFx0YXdhaXQgdGhpcy5jb21taXQoe1xuXHRcdFx0W2Ake3ByZWZpeH0udG90YWxgXTogaXNBZGRpdGlvbmFsID8gMSA6IC0xLFxuXHRcdFx0W2Ake3ByZWZpeH0uaW5jYF06IGlzQWRkaXRpb25hbCA/IDEgOiAwLFxuXHRcdFx0W2Ake3ByZWZpeH0uZGVjYF06IGlzQWRkaXRpb25hbCA/IDAgOiAxLFxuXHRcdH0pO1xuXHR9XG59XG4iXSwibmFtZXMiOlsiSW5qZWN0YWJsZSIsIkluamVjdCIsIk5vdCIsIklzTnVsbCIsIkRhdGFTb3VyY2UiLCJSZWRpcyIsIkRJIiwiVXNlckVudGl0eVNlcnZpY2UiLCJiaW5kVGhpcyIsImFjcXVpcmVDaGFydEluc2VydExvY2siLCJDaGFydCIsIkNoYXJ0TG9nZ2VyU2VydmljZSIsIm5hbWUiLCJzY2hlbWEiLCJVc2Vyc0NoYXJ0IiwiZGIiLCJyZWRpc0NsaWVudCIsInVzZXJzUmVwb3NpdG9yeSIsInVzZXJFbnRpdHlTZXJ2aWNlIiwiY2hhcnRMb2dnZXJTZXJ2aWNlIiwiayIsImxvZ2dlciIsInRpY2tNYWpvciIsImxvY2FsQ291bnQiLCJyZW1vdGVDb3VudCIsIlByb21pc2UiLCJhbGwiLCJjb3VudEJ5IiwiaG9zdCIsInRpY2tNaW5vciIsInVwZGF0ZSIsInVzZXIiLCJpc0FkZGl0aW9uYWwiLCJwcmVmaXgiLCJpc0xvY2FsVXNlciIsImNvbW1pdCIsInJlZGlzIl0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLFVBQVUsRUFBRUMsTUFBTSxRQUFRLGlCQUFpQjtBQUNwRCxTQUFTQyxHQUFHLEVBQUVDLE1BQU0sRUFBRUMsVUFBVSxRQUFRLFVBQVU7QUFDbEQsWUFBWUMsV0FBVyxVQUFVO0FBRWpDLFNBQVNDLEVBQUUsUUFBUSx5QkFBa0I7QUFDckMsU0FBU0MsaUJBQWlCLFFBQVEsc0NBQXVDO0FBRXpFLFNBQVNDLFFBQVEsUUFBUSx5QkFBa0I7QUFDM0MsU0FBU0Msc0JBQXNCLFFBQVEsb0NBQTZCO0FBQ3BFLE9BQU9DLFdBQVcsYUFBYTtBQUMvQixTQUFTQyxrQkFBa0IsUUFBUSwyQkFBMkI7QUFDOUQsU0FBU0MsSUFBSSxFQUFFQyxNQUFNLFFBQVEsc0JBQXNCO0FBT25ELGVBQWUsTUFBTUMsbUJBQW1CSjs7Ozs7O0lBQ3ZDLFlBQ0MsQUFDUUssRUFBYyxFQUV0QixBQUNRQyxXQUF3QixFQUVoQyxBQUNRQyxlQUFnQyxFQUV4QyxBQUFRQyxpQkFBb0MsRUFDNUMsQUFBUUMsa0JBQXNDLENBQzdDO1FBQ0QsS0FBSyxDQUFDSixJQUFJLENBQUNLLElBQU1YLHVCQUF1Qk8sYUFBYUksSUFBSUQsbUJBQW1CRSxNQUFNLEVBQUVULE1BQU1DLGNBWGxGRSxLQUFBQSxTQUdBQyxjQUFBQSxrQkFHQUMsa0JBQUFBLHNCQUVBQyxvQkFBQUEsd0JBQ0FDLHFCQUFBQTtJQUdUO0lBRUEsTUFBZ0JHLFlBQWtEO1FBQ2pFLE1BQU0sQ0FBQ0MsWUFBWUMsWUFBWSxHQUFHLE1BQU1DLFFBQVFDLEdBQUcsQ0FBQztZQUNuRCxJQUFJLENBQUNULGVBQWUsQ0FBQ1UsT0FBTyxDQUFDO2dCQUFFQyxNQUFNekI7WUFBUztZQUM5QyxJQUFJLENBQUNjLGVBQWUsQ0FBQ1UsT0FBTyxDQUFDO2dCQUFFQyxNQUFNMUIsSUFBSUM7WUFBVTtTQUNuRDtRQUVELE9BQU87WUFDTixlQUFlb0I7WUFDZixnQkFBZ0JDO1FBQ2pCO0lBQ0Q7SUFFQSxNQUFnQkssWUFBa0Q7UUFDakUsT0FBTyxDQUFDO0lBQ1Q7SUFFQSxNQUNhQyxPQUFPQyxJQUFnRCxFQUFFQyxZQUFxQixFQUFpQjtRQUMzRyxNQUFNQyxTQUFTLElBQUksQ0FBQ2YsaUJBQWlCLENBQUNnQixXQUFXLENBQUNILFFBQVEsVUFBVTtRQUVwRSxNQUFNLElBQUksQ0FBQ0ksTUFBTSxDQUFDO1lBQ2pCLENBQUMsR0FBR0YsT0FBTyxNQUFNLENBQUMsQ0FBQyxFQUFFRCxlQUFlLElBQUksQ0FBQztZQUN6QyxDQUFDLEdBQUdDLE9BQU8sSUFBSSxDQUFDLENBQUMsRUFBRUQsZUFBZSxJQUFJO1lBQ3RDLENBQUMsR0FBR0MsT0FBTyxJQUFJLENBQUMsQ0FBQyxFQUFFRCxlQUFlLElBQUk7UUFDdkM7SUFDRDtBQUNEOzs7Ozs7Ozs7Ozs7MkJBekNhakI7MkJBR0FxQjsyQkFHQW5COzs7O3FEQUZnQix1Q0FBQSJ9