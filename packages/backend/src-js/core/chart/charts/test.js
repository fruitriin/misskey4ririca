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
import { name, schema } from "./entities/test.js";
export default class TestChart extends Chart {
    db;
    redisClient;
    total = 0;
    constructor(db, redisClient, logger){
        super(db, (k)=>acquireChartInsertLock(redisClient, k), logger, name, schema), this.db = db, this.redisClient = redisClient;
    }
    async tickMajor() {
        return {
            'foo.total': this.total
        };
    }
    async tickMinor() {
        return {};
    }
    async increment() {
        this.total++;
        await this.commit({
            'foo.total': 1,
            'foo.inc': 1
        });
    }
    async decrement() {
        this.total--;
        await this.commit({
            'foo.total': -1,
            'foo.dec': 1
        });
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", []),
    _ts_metadata("design:returntype", Promise)
], TestChart.prototype, "increment", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", []),
    _ts_metadata("design:returntype", Promise)
], TestChart.prototype, "decrement", null);
TestChart = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.db)),
    _ts_param(1, Inject(DI.redis)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof DataSource === "undefined" ? Object : DataSource,
        typeof Redis === "undefined" || typeof Redis.Redis === "undefined" ? Object : Redis.Redis,
        typeof Logger === "undefined" ? Object : Logger
    ])
], TestChart);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9jb3JlL2NoYXJ0L2NoYXJ0cy90ZXN0LnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBJbmplY3RhYmxlLCBJbmplY3QgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgeyBEYXRhU291cmNlIH0gZnJvbSAndHlwZW9ybSc7XG5pbXBvcnQgKiBhcyBSZWRpcyBmcm9tICdpb3JlZGlzJztcbmltcG9ydCB7IERJIH0gZnJvbSAnQC9kaS1zeW1ib2xzLmpzJztcbmltcG9ydCBMb2dnZXIgZnJvbSAnQC9sb2dnZXIuanMnO1xuaW1wb3J0IHsgYmluZFRoaXMgfSBmcm9tICdAL2RlY29yYXRvcnMuanMnO1xuaW1wb3J0IHsgYWNxdWlyZUNoYXJ0SW5zZXJ0TG9jayB9IGZyb20gJ0AvbWlzYy9kaXN0cmlidXRlZC1sb2NrLmpzJztcbmltcG9ydCBDaGFydCBmcm9tICcuLi9jb3JlLmpzJztcbmltcG9ydCB7IG5hbWUsIHNjaGVtYSB9IGZyb20gJy4vZW50aXRpZXMvdGVzdC5qcyc7XG5pbXBvcnQgdHlwZSB7IEtWcyB9IGZyb20gJy4uL2NvcmUuanMnO1xuXG4vKipcbiAqIEZvciB0ZXN0aW5nXG4gKi9cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBkZWZhdWx0IGNsYXNzIFRlc3RDaGFydCBleHRlbmRzIENoYXJ0PHR5cGVvZiBzY2hlbWE+IHsgLy8gZXNsaW50LWRpc2FibGUtbGluZSBpbXBvcnQvbm8tZGVmYXVsdC1leHBvcnRcblx0cHVibGljIHRvdGFsID0gMDsgLy8gcHVibGlj44Gr44GZ44KL44Gu44Gv44OG44K544OI44Gu44Gf44KBXG5cblx0Y29uc3RydWN0b3IoXG5cdFx0QEluamVjdChESS5kYilcblx0XHRwcml2YXRlIGRiOiBEYXRhU291cmNlLFxuXG5cdFx0QEluamVjdChESS5yZWRpcylcblx0XHRwcml2YXRlIHJlZGlzQ2xpZW50OiBSZWRpcy5SZWRpcyxcblxuXHRcdGxvZ2dlcjogTG9nZ2VyLFxuXHQpIHtcblx0XHRzdXBlcihkYiwgKGspID0+IGFjcXVpcmVDaGFydEluc2VydExvY2socmVkaXNDbGllbnQsIGspLCBsb2dnZXIsIG5hbWUsIHNjaGVtYSk7XG5cdH1cblxuXHRwcm90ZWN0ZWQgYXN5bmMgdGlja01ham9yKCk6IFByb21pc2U8UGFydGlhbDxLVnM8dHlwZW9mIHNjaGVtYT4+PiB7XG5cdFx0cmV0dXJuIHtcblx0XHRcdCdmb28udG90YWwnOiB0aGlzLnRvdGFsLFxuXHRcdH07XG5cdH1cblxuXHRwcm90ZWN0ZWQgYXN5bmMgdGlja01pbm9yKCk6IFByb21pc2U8UGFydGlhbDxLVnM8dHlwZW9mIHNjaGVtYT4+PiB7XG5cdFx0cmV0dXJuIHt9O1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyBpbmNyZW1lbnQoKTogUHJvbWlzZTx2b2lkPiB7XG5cdFx0dGhpcy50b3RhbCsrO1xuXG5cdFx0YXdhaXQgdGhpcy5jb21taXQoe1xuXHRcdFx0J2Zvby50b3RhbCc6IDEsXG5cdFx0XHQnZm9vLmluYyc6IDEsXG5cdFx0fSk7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIGRlY3JlbWVudCgpOiBQcm9taXNlPHZvaWQ+IHtcblx0XHR0aGlzLnRvdGFsLS07XG5cblx0XHRhd2FpdCB0aGlzLmNvbW1pdCh7XG5cdFx0XHQnZm9vLnRvdGFsJzogLTEsXG5cdFx0XHQnZm9vLmRlYyc6IDEsXG5cdFx0fSk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJJbmplY3RhYmxlIiwiSW5qZWN0IiwiRGF0YVNvdXJjZSIsIlJlZGlzIiwiREkiLCJMb2dnZXIiLCJiaW5kVGhpcyIsImFjcXVpcmVDaGFydEluc2VydExvY2siLCJDaGFydCIsIm5hbWUiLCJzY2hlbWEiLCJUZXN0Q2hhcnQiLCJ0b3RhbCIsImRiIiwicmVkaXNDbGllbnQiLCJsb2dnZXIiLCJrIiwidGlja01ham9yIiwidGlja01pbm9yIiwiaW5jcmVtZW50IiwiY29tbWl0IiwiZGVjcmVtZW50IiwicmVkaXMiXSwibWFwcGluZ3MiOiI7Ozs7Ozs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBU0EsVUFBVSxFQUFFQyxNQUFNLFFBQVEsaUJBQWlCO0FBQ3BELFNBQVNDLFVBQVUsUUFBUSxVQUFVO0FBQ3JDLFlBQVlDLFdBQVcsVUFBVTtBQUNqQyxTQUFTQyxFQUFFLFFBQVEseUJBQWtCO0FBQ3JDLE9BQU9DLFlBQVkscUJBQWM7QUFDakMsU0FBU0MsUUFBUSxRQUFRLHlCQUFrQjtBQUMzQyxTQUFTQyxzQkFBc0IsUUFBUSxvQ0FBNkI7QUFDcEUsT0FBT0MsV0FBVyxhQUFhO0FBQy9CLFNBQVNDLElBQUksRUFBRUMsTUFBTSxRQUFRLHFCQUFxQjtBQU9sRCxlQUFlLE1BQU1DLGtCQUFrQkg7OztJQUMvQkksUUFBUSxFQUFFO0lBRWpCLFlBQ0MsQUFDUUMsRUFBYyxFQUV0QixBQUNRQyxXQUF3QixFQUVoQ0MsTUFBYyxDQUNiO1FBQ0QsS0FBSyxDQUFDRixJQUFJLENBQUNHLElBQU1ULHVCQUF1Qk8sYUFBYUUsSUFBSUQsUUFBUU4sTUFBTUMsY0FQL0RHLEtBQUFBLFNBR0FDLGNBQUFBO0lBS1Q7SUFFQSxNQUFnQkcsWUFBa0Q7UUFDakUsT0FBTztZQUNOLGFBQWEsSUFBSSxDQUFDTCxLQUFLO1FBQ3hCO0lBQ0Q7SUFFQSxNQUFnQk0sWUFBa0Q7UUFDakUsT0FBTyxDQUFDO0lBQ1Q7SUFFQSxNQUNhQyxZQUEyQjtRQUN2QyxJQUFJLENBQUNQLEtBQUs7UUFFVixNQUFNLElBQUksQ0FBQ1EsTUFBTSxDQUFDO1lBQ2pCLGFBQWE7WUFDYixXQUFXO1FBQ1o7SUFDRDtJQUVBLE1BQ2FDLFlBQTJCO1FBQ3ZDLElBQUksQ0FBQ1QsS0FBSztRQUVWLE1BQU0sSUFBSSxDQUFDUSxNQUFNLENBQUM7WUFDakIsYUFBYSxDQUFDO1lBQ2QsV0FBVztRQUNaO0lBQ0Q7QUFDRDs7Ozs7Ozs7Ozs7Ozs7OzJCQXhDYVA7MkJBR0FTOzs7O3FEQUNnQix1Q0FBQSJ9