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
import { DataSource } from "typeorm";
import * as Redis from "ioredis";
import { DI } from "../../../di-symbols.js";
import { bindThis } from "../../../decorators.js";
import { acquireChartInsertLock } from "../../../misc/distributed-lock.js";
import Chart from "../core.js";
import { ChartLoggerService } from "../ChartLoggerService.js";
import { name, schema } from "./entities/per-user-pv.js";
export default class PerUserPvChart extends Chart {
    db;
    redisClient;
    chartLoggerService;
    constructor(db, redisClient, chartLoggerService){
        super(db, (k)=>acquireChartInsertLock(redisClient, k), chartLoggerService.logger, name, schema, true), this.db = db, this.redisClient = redisClient, this.chartLoggerService = chartLoggerService;
    }
    async tickMajor() {
        return {};
    }
    async tickMinor() {
        return {};
    }
    async commitByUser(user, key) {
        await this.commit({
            'upv.user': [
                key
            ],
            'pv.user': 1
        }, user.id);
    }
    async commitByVisitor(user, key) {
        await this.commit({
            'upv.visitor': [
                key
            ],
            'pv.visitor': 1
        }, user.id);
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        String
    ]),
    _ts_metadata("design:returntype", Promise)
], PerUserPvChart.prototype, "commitByUser", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        String
    ]),
    _ts_metadata("design:returntype", Promise)
], PerUserPvChart.prototype, "commitByVisitor", null);
PerUserPvChart = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.db)),
    _ts_param(1, Inject(DI.redis)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof DataSource === "undefined" ? Object : DataSource,
        typeof Redis === "undefined" || typeof Redis.Redis === "undefined" ? Object : Redis.Redis,
        typeof ChartLoggerService === "undefined" ? Object : ChartLoggerService
    ])
], PerUserPvChart);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9jb3JlL2NoYXJ0L2NoYXJ0cy9wZXItdXNlci1wdi50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0YWJsZSwgSW5qZWN0IH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHsgRGF0YVNvdXJjZSB9IGZyb20gJ3R5cGVvcm0nO1xuaW1wb3J0ICogYXMgUmVkaXMgZnJvbSAnaW9yZWRpcyc7XG5pbXBvcnQgdHlwZSB7IE1pVXNlciB9IGZyb20gJ0AvbW9kZWxzL1VzZXIuanMnO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuaW1wb3J0IHsgYmluZFRoaXMgfSBmcm9tICdAL2RlY29yYXRvcnMuanMnO1xuaW1wb3J0IHsgYWNxdWlyZUNoYXJ0SW5zZXJ0TG9jayB9IGZyb20gJ0AvbWlzYy9kaXN0cmlidXRlZC1sb2NrLmpzJztcbmltcG9ydCBDaGFydCBmcm9tICcuLi9jb3JlLmpzJztcbmltcG9ydCB7IENoYXJ0TG9nZ2VyU2VydmljZSB9IGZyb20gJy4uL0NoYXJ0TG9nZ2VyU2VydmljZS5qcyc7XG5pbXBvcnQgeyBuYW1lLCBzY2hlbWEgfSBmcm9tICcuL2VudGl0aWVzL3Blci11c2VyLXB2LmpzJztcbmltcG9ydCB0eXBlIHsgS1ZzIH0gZnJvbSAnLi4vY29yZS5qcyc7XG5cbi8qKlxuICog44Om44O844K244O844GU44Go44Gu44OX44Ot44OV44Kj44O844Or6KKr6Zay6Kan5pWw44Gr6Zai44GZ44KL44OB44Oj44O844OIXG4gKi9cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBkZWZhdWx0IGNsYXNzIFBlclVzZXJQdkNoYXJ0IGV4dGVuZHMgQ2hhcnQ8dHlwZW9mIHNjaGVtYT4geyAvLyBlc2xpbnQtZGlzYWJsZS1saW5lIGltcG9ydC9uby1kZWZhdWx0LWV4cG9ydFxuXHRjb25zdHJ1Y3Rvcihcblx0XHRASW5qZWN0KERJLmRiKVxuXHRcdHByaXZhdGUgZGI6IERhdGFTb3VyY2UsXG5cblx0XHRASW5qZWN0KERJLnJlZGlzKVxuXHRcdHByaXZhdGUgcmVkaXNDbGllbnQ6IFJlZGlzLlJlZGlzLFxuXG5cdFx0cHJpdmF0ZSBjaGFydExvZ2dlclNlcnZpY2U6IENoYXJ0TG9nZ2VyU2VydmljZSxcblx0KSB7XG5cdFx0c3VwZXIoZGIsIChrKSA9PiBhY3F1aXJlQ2hhcnRJbnNlcnRMb2NrKHJlZGlzQ2xpZW50LCBrKSwgY2hhcnRMb2dnZXJTZXJ2aWNlLmxvZ2dlciwgbmFtZSwgc2NoZW1hLCB0cnVlKTtcblx0fVxuXG5cdHByb3RlY3RlZCBhc3luYyB0aWNrTWFqb3IoKTogUHJvbWlzZTxQYXJ0aWFsPEtWczx0eXBlb2Ygc2NoZW1hPj4+IHtcblx0XHRyZXR1cm4ge307XG5cdH1cblxuXHRwcm90ZWN0ZWQgYXN5bmMgdGlja01pbm9yKCk6IFByb21pc2U8UGFydGlhbDxLVnM8dHlwZW9mIHNjaGVtYT4+PiB7XG5cdFx0cmV0dXJuIHt9O1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyBjb21taXRCeVVzZXIodXNlcjogeyBpZDogTWlVc2VyWydpZCddIH0sIGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPiB7XG5cdFx0YXdhaXQgdGhpcy5jb21taXQoe1xuXHRcdFx0J3Vwdi51c2VyJzogW2tleV0sXG5cdFx0XHQncHYudXNlcic6IDEsXG5cdFx0fSwgdXNlci5pZCk7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIGNvbW1pdEJ5VmlzaXRvcih1c2VyOiB7IGlkOiBNaVVzZXJbJ2lkJ10gfSwga2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcblx0XHRhd2FpdCB0aGlzLmNvbW1pdCh7XG5cdFx0XHQndXB2LnZpc2l0b3InOiBba2V5XSxcblx0XHRcdCdwdi52aXNpdG9yJzogMSxcblx0XHR9LCB1c2VyLmlkKTtcblx0fVxufVxuIl0sIm5hbWVzIjpbIkluamVjdGFibGUiLCJJbmplY3QiLCJEYXRhU291cmNlIiwiUmVkaXMiLCJESSIsImJpbmRUaGlzIiwiYWNxdWlyZUNoYXJ0SW5zZXJ0TG9jayIsIkNoYXJ0IiwiQ2hhcnRMb2dnZXJTZXJ2aWNlIiwibmFtZSIsInNjaGVtYSIsIlBlclVzZXJQdkNoYXJ0IiwiZGIiLCJyZWRpc0NsaWVudCIsImNoYXJ0TG9nZ2VyU2VydmljZSIsImsiLCJsb2dnZXIiLCJ0aWNrTWFqb3IiLCJ0aWNrTWlub3IiLCJjb21taXRCeVVzZXIiLCJ1c2VyIiwia2V5IiwiY29tbWl0IiwiaWQiLCJjb21taXRCeVZpc2l0b3IiLCJyZWRpcyJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxVQUFVLEVBQUVDLE1BQU0sUUFBUSxpQkFBaUI7QUFDcEQsU0FBU0MsVUFBVSxRQUFRLFVBQVU7QUFDckMsWUFBWUMsV0FBVyxVQUFVO0FBRWpDLFNBQVNDLEVBQUUsUUFBUSx5QkFBa0I7QUFDckMsU0FBU0MsUUFBUSxRQUFRLHlCQUFrQjtBQUMzQyxTQUFTQyxzQkFBc0IsUUFBUSxvQ0FBNkI7QUFDcEUsT0FBT0MsV0FBVyxhQUFhO0FBQy9CLFNBQVNDLGtCQUFrQixRQUFRLDJCQUEyQjtBQUM5RCxTQUFTQyxJQUFJLEVBQUVDLE1BQU0sUUFBUSw0QkFBNEI7QUFPekQsZUFBZSxNQUFNQyx1QkFBdUJKOzs7O0lBQzNDLFlBQ0MsQUFDUUssRUFBYyxFQUV0QixBQUNRQyxXQUF3QixFQUVoQyxBQUFRQyxrQkFBc0MsQ0FDN0M7UUFDRCxLQUFLLENBQUNGLElBQUksQ0FBQ0csSUFBTVQsdUJBQXVCTyxhQUFhRSxJQUFJRCxtQkFBbUJFLE1BQU0sRUFBRVAsTUFBTUMsUUFBUSxZQVAxRkUsS0FBQUEsU0FHQUMsY0FBQUEsa0JBRUFDLHFCQUFBQTtJQUdUO0lBRUEsTUFBZ0JHLFlBQWtEO1FBQ2pFLE9BQU8sQ0FBQztJQUNUO0lBRUEsTUFBZ0JDLFlBQWtEO1FBQ2pFLE9BQU8sQ0FBQztJQUNUO0lBRUEsTUFDYUMsYUFBYUMsSUFBMEIsRUFBRUMsR0FBVyxFQUFpQjtRQUNqRixNQUFNLElBQUksQ0FBQ0MsTUFBTSxDQUFDO1lBQ2pCLFlBQVk7Z0JBQUNEO2FBQUk7WUFDakIsV0FBVztRQUNaLEdBQUdELEtBQUtHLEVBQUU7SUFDWDtJQUVBLE1BQ2FDLGdCQUFnQkosSUFBMEIsRUFBRUMsR0FBVyxFQUFpQjtRQUNwRixNQUFNLElBQUksQ0FBQ0MsTUFBTSxDQUFDO1lBQ2pCLGVBQWU7Z0JBQUNEO2FBQUk7WUFDcEIsY0FBYztRQUNmLEdBQUdELEtBQUtHLEVBQUU7SUFDWDtBQUNEOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7MkJBbENhWDsyQkFHQWE7Ozs7cURBQ2dCLHVDQUFBIn0=