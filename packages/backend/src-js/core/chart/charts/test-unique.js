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
import Logger from "../../../logger.js";
import { bindThis } from "../../../decorators.js";
import { acquireChartInsertLock } from "../../../misc/distributed-lock.js";
import Chart from "../core.js";
import { name, schema } from "./entities/test-unique.js";
export default class TestUniqueChart extends Chart {
    db;
    redisClient;
    constructor(db, redisClient, logger){
        super(db, (k)=>acquireChartInsertLock(redisClient, k), logger, name, schema), this.db = db, this.redisClient = redisClient;
    }
    async tickMajor() {
        return {};
    }
    async tickMinor() {
        return {};
    }
    async uniqueIncrement(key) {
        await this.commit({
            foo: [
                key
            ]
        });
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        String
    ]),
    _ts_metadata("design:returntype", Promise)
], TestUniqueChart.prototype, "uniqueIncrement", null);
TestUniqueChart = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.db)),
    _ts_param(1, Inject(DI.redis)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof DataSource === "undefined" ? Object : DataSource,
        typeof Redis === "undefined" || typeof Redis.Redis === "undefined" ? Object : Redis.Redis,
        typeof Logger === "undefined" ? Object : Logger
    ])
], TestUniqueChart);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9jb3JlL2NoYXJ0L2NoYXJ0cy90ZXN0LXVuaXF1ZS50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0YWJsZSwgSW5qZWN0IH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHsgRGF0YVNvdXJjZSB9IGZyb20gJ3R5cGVvcm0nO1xuaW1wb3J0ICogYXMgUmVkaXMgZnJvbSAnaW9yZWRpcyc7XG5pbXBvcnQgeyBESSB9IGZyb20gJ0AvZGktc3ltYm9scy5qcyc7XG5pbXBvcnQgTG9nZ2VyIGZyb20gJ0AvbG9nZ2VyLmpzJztcbmltcG9ydCB7IGJpbmRUaGlzIH0gZnJvbSAnQC9kZWNvcmF0b3JzLmpzJztcbmltcG9ydCB7IGFjcXVpcmVDaGFydEluc2VydExvY2sgfSBmcm9tICdAL21pc2MvZGlzdHJpYnV0ZWQtbG9jay5qcyc7XG5pbXBvcnQgQ2hhcnQgZnJvbSAnLi4vY29yZS5qcyc7XG5pbXBvcnQgeyBuYW1lLCBzY2hlbWEgfSBmcm9tICcuL2VudGl0aWVzL3Rlc3QtdW5pcXVlLmpzJztcbmltcG9ydCB0eXBlIHsgS1ZzIH0gZnJvbSAnLi4vY29yZS5qcyc7XG5cbi8qKlxuICogRm9yIHRlc3RpbmdcbiAqL1xuQEluamVjdGFibGUoKVxuZXhwb3J0IGRlZmF1bHQgY2xhc3MgVGVzdFVuaXF1ZUNoYXJ0IGV4dGVuZHMgQ2hhcnQ8dHlwZW9mIHNjaGVtYT4geyAvLyBlc2xpbnQtZGlzYWJsZS1saW5lIGltcG9ydC9uby1kZWZhdWx0LWV4cG9ydFxuXHRjb25zdHJ1Y3Rvcihcblx0XHRASW5qZWN0KERJLmRiKVxuXHRcdHByaXZhdGUgZGI6IERhdGFTb3VyY2UsXG5cblx0XHRASW5qZWN0KERJLnJlZGlzKVxuXHRcdHByaXZhdGUgcmVkaXNDbGllbnQ6IFJlZGlzLlJlZGlzLFxuXG5cdFx0bG9nZ2VyOiBMb2dnZXIsXG5cdCkge1xuXHRcdHN1cGVyKGRiLCAoaykgPT4gYWNxdWlyZUNoYXJ0SW5zZXJ0TG9jayhyZWRpc0NsaWVudCwgayksIGxvZ2dlciwgbmFtZSwgc2NoZW1hKTtcblx0fVxuXG5cdHByb3RlY3RlZCBhc3luYyB0aWNrTWFqb3IoKTogUHJvbWlzZTxQYXJ0aWFsPEtWczx0eXBlb2Ygc2NoZW1hPj4+IHtcblx0XHRyZXR1cm4ge307XG5cdH1cblxuXHRwcm90ZWN0ZWQgYXN5bmMgdGlja01pbm9yKCk6IFByb21pc2U8UGFydGlhbDxLVnM8dHlwZW9mIHNjaGVtYT4+PiB7XG5cdFx0cmV0dXJuIHt9O1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyB1bmlxdWVJbmNyZW1lbnQoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcblx0XHRhd2FpdCB0aGlzLmNvbW1pdCh7XG5cdFx0XHRmb286IFtrZXldLFxuXHRcdH0pO1xuXHR9XG59XG4iXSwibmFtZXMiOlsiSW5qZWN0YWJsZSIsIkluamVjdCIsIkRhdGFTb3VyY2UiLCJSZWRpcyIsIkRJIiwiTG9nZ2VyIiwiYmluZFRoaXMiLCJhY3F1aXJlQ2hhcnRJbnNlcnRMb2NrIiwiQ2hhcnQiLCJuYW1lIiwic2NoZW1hIiwiVGVzdFVuaXF1ZUNoYXJ0IiwiZGIiLCJyZWRpc0NsaWVudCIsImxvZ2dlciIsImsiLCJ0aWNrTWFqb3IiLCJ0aWNrTWlub3IiLCJ1bmlxdWVJbmNyZW1lbnQiLCJrZXkiLCJjb21taXQiLCJmb28iLCJyZWRpcyJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxVQUFVLEVBQUVDLE1BQU0sUUFBUSxpQkFBaUI7QUFDcEQsU0FBU0MsVUFBVSxRQUFRLFVBQVU7QUFDckMsWUFBWUMsV0FBVyxVQUFVO0FBQ2pDLFNBQVNDLEVBQUUsUUFBUSx5QkFBa0I7QUFDckMsT0FBT0MsWUFBWSxxQkFBYztBQUNqQyxTQUFTQyxRQUFRLFFBQVEseUJBQWtCO0FBQzNDLFNBQVNDLHNCQUFzQixRQUFRLG9DQUE2QjtBQUNwRSxPQUFPQyxXQUFXLGFBQWE7QUFDL0IsU0FBU0MsSUFBSSxFQUFFQyxNQUFNLFFBQVEsNEJBQTRCO0FBT3pELGVBQWUsTUFBTUMsd0JBQXdCSDs7O0lBQzVDLFlBQ0MsQUFDUUksRUFBYyxFQUV0QixBQUNRQyxXQUF3QixFQUVoQ0MsTUFBYyxDQUNiO1FBQ0QsS0FBSyxDQUFDRixJQUFJLENBQUNHLElBQU1SLHVCQUF1Qk0sYUFBYUUsSUFBSUQsUUFBUUwsTUFBTUMsY0FQL0RFLEtBQUFBLFNBR0FDLGNBQUFBO0lBS1Q7SUFFQSxNQUFnQkcsWUFBa0Q7UUFDakUsT0FBTyxDQUFDO0lBQ1Q7SUFFQSxNQUFnQkMsWUFBa0Q7UUFDakUsT0FBTyxDQUFDO0lBQ1Q7SUFFQSxNQUNhQyxnQkFBZ0JDLEdBQVcsRUFBaUI7UUFDeEQsTUFBTSxJQUFJLENBQUNDLE1BQU0sQ0FBQztZQUNqQkMsS0FBSztnQkFBQ0Y7YUFBSTtRQUNYO0lBQ0Q7QUFDRDs7Ozs7Ozs7Ozs7MkJBekJhUDsyQkFHQVU7Ozs7cURBQ2dCLHVDQUFBIn0=