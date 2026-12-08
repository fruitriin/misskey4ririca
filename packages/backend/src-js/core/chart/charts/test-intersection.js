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
import { name, schema } from "./entities/test-intersection.js";
export default class TestIntersectionChart extends Chart {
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
    async addA(key) {
        await this.commit({
            a: [
                key
            ]
        });
    }
    async addB(key) {
        await this.commit({
            b: [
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
], TestIntersectionChart.prototype, "addA", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        String
    ]),
    _ts_metadata("design:returntype", Promise)
], TestIntersectionChart.prototype, "addB", null);
TestIntersectionChart = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.db)),
    _ts_param(1, Inject(DI.redis)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof DataSource === "undefined" ? Object : DataSource,
        typeof Redis === "undefined" || typeof Redis.Redis === "undefined" ? Object : Redis.Redis,
        typeof Logger === "undefined" ? Object : Logger
    ])
], TestIntersectionChart);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9jb3JlL2NoYXJ0L2NoYXJ0cy90ZXN0LWludGVyc2VjdGlvbi50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0YWJsZSwgSW5qZWN0IH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHsgRGF0YVNvdXJjZSB9IGZyb20gJ3R5cGVvcm0nO1xuaW1wb3J0ICogYXMgUmVkaXMgZnJvbSAnaW9yZWRpcyc7XG5pbXBvcnQgeyBESSB9IGZyb20gJ0AvZGktc3ltYm9scy5qcyc7XG5pbXBvcnQgTG9nZ2VyIGZyb20gJ0AvbG9nZ2VyLmpzJztcbmltcG9ydCB7IGJpbmRUaGlzIH0gZnJvbSAnQC9kZWNvcmF0b3JzLmpzJztcbmltcG9ydCB7IGFjcXVpcmVDaGFydEluc2VydExvY2sgfSBmcm9tICdAL21pc2MvZGlzdHJpYnV0ZWQtbG9jay5qcyc7XG5pbXBvcnQgQ2hhcnQgZnJvbSAnLi4vY29yZS5qcyc7XG5pbXBvcnQgeyBuYW1lLCBzY2hlbWEgfSBmcm9tICcuL2VudGl0aWVzL3Rlc3QtaW50ZXJzZWN0aW9uLmpzJztcbmltcG9ydCB0eXBlIHsgS1ZzIH0gZnJvbSAnLi4vY29yZS5qcyc7XG5cbi8qKlxuICogRm9yIHRlc3RpbmdcbiAqL1xuQEluamVjdGFibGUoKVxuZXhwb3J0IGRlZmF1bHQgY2xhc3MgVGVzdEludGVyc2VjdGlvbkNoYXJ0IGV4dGVuZHMgQ2hhcnQ8dHlwZW9mIHNjaGVtYT4geyAvLyBlc2xpbnQtZGlzYWJsZS1saW5lIGltcG9ydC9uby1kZWZhdWx0LWV4cG9ydFxuXHRjb25zdHJ1Y3Rvcihcblx0XHRASW5qZWN0KERJLmRiKVxuXHRcdHByaXZhdGUgZGI6IERhdGFTb3VyY2UsXG5cblx0XHRASW5qZWN0KERJLnJlZGlzKVxuXHRcdHByaXZhdGUgcmVkaXNDbGllbnQ6IFJlZGlzLlJlZGlzLFxuXG5cdFx0bG9nZ2VyOiBMb2dnZXIsXG5cdCkge1xuXHRcdHN1cGVyKGRiLCAoaykgPT4gYWNxdWlyZUNoYXJ0SW5zZXJ0TG9jayhyZWRpc0NsaWVudCwgayksIGxvZ2dlciwgbmFtZSwgc2NoZW1hKTtcblx0fVxuXG5cdHByb3RlY3RlZCBhc3luYyB0aWNrTWFqb3IoKTogUHJvbWlzZTxQYXJ0aWFsPEtWczx0eXBlb2Ygc2NoZW1hPj4+IHtcblx0XHRyZXR1cm4ge307XG5cdH1cblxuXHRwcm90ZWN0ZWQgYXN5bmMgdGlja01pbm9yKCk6IFByb21pc2U8UGFydGlhbDxLVnM8dHlwZW9mIHNjaGVtYT4+PiB7XG5cdFx0cmV0dXJuIHt9O1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyBhZGRBKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPiB7XG5cdFx0YXdhaXQgdGhpcy5jb21taXQoe1xuXHRcdFx0YTogW2tleV0sXG5cdFx0fSk7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIGFkZEIoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcblx0XHRhd2FpdCB0aGlzLmNvbW1pdCh7XG5cdFx0XHRiOiBba2V5XSxcblx0XHR9KTtcblx0fVxufVxuIl0sIm5hbWVzIjpbIkluamVjdGFibGUiLCJJbmplY3QiLCJEYXRhU291cmNlIiwiUmVkaXMiLCJESSIsIkxvZ2dlciIsImJpbmRUaGlzIiwiYWNxdWlyZUNoYXJ0SW5zZXJ0TG9jayIsIkNoYXJ0IiwibmFtZSIsInNjaGVtYSIsIlRlc3RJbnRlcnNlY3Rpb25DaGFydCIsImRiIiwicmVkaXNDbGllbnQiLCJsb2dnZXIiLCJrIiwidGlja01ham9yIiwidGlja01pbm9yIiwiYWRkQSIsImtleSIsImNvbW1pdCIsImEiLCJhZGRCIiwiYiIsInJlZGlzIl0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLFVBQVUsRUFBRUMsTUFBTSxRQUFRLGlCQUFpQjtBQUNwRCxTQUFTQyxVQUFVLFFBQVEsVUFBVTtBQUNyQyxZQUFZQyxXQUFXLFVBQVU7QUFDakMsU0FBU0MsRUFBRSxRQUFRLHlCQUFrQjtBQUNyQyxPQUFPQyxZQUFZLHFCQUFjO0FBQ2pDLFNBQVNDLFFBQVEsUUFBUSx5QkFBa0I7QUFDM0MsU0FBU0Msc0JBQXNCLFFBQVEsb0NBQTZCO0FBQ3BFLE9BQU9DLFdBQVcsYUFBYTtBQUMvQixTQUFTQyxJQUFJLEVBQUVDLE1BQU0sUUFBUSxrQ0FBa0M7QUFPL0QsZUFBZSxNQUFNQyw4QkFBOEJIOzs7SUFDbEQsWUFDQyxBQUNRSSxFQUFjLEVBRXRCLEFBQ1FDLFdBQXdCLEVBRWhDQyxNQUFjLENBQ2I7UUFDRCxLQUFLLENBQUNGLElBQUksQ0FBQ0csSUFBTVIsdUJBQXVCTSxhQUFhRSxJQUFJRCxRQUFRTCxNQUFNQyxjQVAvREUsS0FBQUEsU0FHQUMsY0FBQUE7SUFLVDtJQUVBLE1BQWdCRyxZQUFrRDtRQUNqRSxPQUFPLENBQUM7SUFDVDtJQUVBLE1BQWdCQyxZQUFrRDtRQUNqRSxPQUFPLENBQUM7SUFDVDtJQUVBLE1BQ2FDLEtBQUtDLEdBQVcsRUFBaUI7UUFDN0MsTUFBTSxJQUFJLENBQUNDLE1BQU0sQ0FBQztZQUNqQkMsR0FBRztnQkFBQ0Y7YUFBSTtRQUNUO0lBQ0Q7SUFFQSxNQUNhRyxLQUFLSCxHQUFXLEVBQWlCO1FBQzdDLE1BQU0sSUFBSSxDQUFDQyxNQUFNLENBQUM7WUFDakJHLEdBQUc7Z0JBQUNKO2FBQUk7UUFDVDtJQUNEO0FBQ0Q7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7MkJBaENhUDsyQkFHQVk7Ozs7cURBQ2dCLHVDQUFBIn0=