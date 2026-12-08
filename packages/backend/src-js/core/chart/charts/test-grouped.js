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
import { name, schema } from "./entities/test-grouped.js";
export default class TestGroupedChart extends Chart {
    db;
    redisClient;
    total = {};
    constructor(db, redisClient, logger){
        super(db, (k)=>acquireChartInsertLock(redisClient, k), logger, name, schema, true), this.db = db, this.redisClient = redisClient;
    }
    async tickMajor(group) {
        return {
            'foo.total': this.total[group]
        };
    }
    async tickMinor() {
        return {};
    }
    async increment(group) {
        if (this.total[group] == null) this.total[group] = 0;
        this.total[group]++;
        await this.commit({
            'foo.total': 1,
            'foo.inc': 1
        }, group);
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        String
    ]),
    _ts_metadata("design:returntype", Promise)
], TestGroupedChart.prototype, "increment", null);
TestGroupedChart = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.db)),
    _ts_param(1, Inject(DI.redis)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof DataSource === "undefined" ? Object : DataSource,
        typeof Redis === "undefined" || typeof Redis.Redis === "undefined" ? Object : Redis.Redis,
        typeof Logger === "undefined" ? Object : Logger
    ])
], TestGroupedChart);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9jb3JlL2NoYXJ0L2NoYXJ0cy90ZXN0LWdyb3VwZWQudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEluamVjdGFibGUsIEluamVjdCB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB7IERhdGFTb3VyY2UgfSBmcm9tICd0eXBlb3JtJztcbmltcG9ydCAqIGFzIFJlZGlzIGZyb20gJ2lvcmVkaXMnO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuaW1wb3J0IExvZ2dlciBmcm9tICdAL2xvZ2dlci5qcyc7XG5pbXBvcnQgeyBiaW5kVGhpcyB9IGZyb20gJ0AvZGVjb3JhdG9ycy5qcyc7XG5pbXBvcnQgeyBhY3F1aXJlQ2hhcnRJbnNlcnRMb2NrIH0gZnJvbSAnQC9taXNjL2Rpc3RyaWJ1dGVkLWxvY2suanMnO1xuaW1wb3J0IENoYXJ0IGZyb20gJy4uL2NvcmUuanMnO1xuaW1wb3J0IHsgbmFtZSwgc2NoZW1hIH0gZnJvbSAnLi9lbnRpdGllcy90ZXN0LWdyb3VwZWQuanMnO1xuaW1wb3J0IHR5cGUgeyBLVnMgfSBmcm9tICcuLi9jb3JlLmpzJztcblxuLyoqXG4gKiBGb3IgdGVzdGluZ1xuICovXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgZGVmYXVsdCBjbGFzcyBUZXN0R3JvdXBlZENoYXJ0IGV4dGVuZHMgQ2hhcnQ8dHlwZW9mIHNjaGVtYT4geyAvLyBlc2xpbnQtZGlzYWJsZS1saW5lIGltcG9ydC9uby1kZWZhdWx0LWV4cG9ydFxuXHRwcml2YXRlIHRvdGFsID0ge30gYXMgUmVjb3JkPHN0cmluZywgbnVtYmVyPjtcblxuXHRjb25zdHJ1Y3Rvcihcblx0XHRASW5qZWN0KERJLmRiKVxuXHRcdHByaXZhdGUgZGI6IERhdGFTb3VyY2UsXG5cblx0XHRASW5qZWN0KERJLnJlZGlzKVxuXHRcdHByaXZhdGUgcmVkaXNDbGllbnQ6IFJlZGlzLlJlZGlzLFxuXG5cdFx0bG9nZ2VyOiBMb2dnZXIsXG5cdCkge1xuXHRcdHN1cGVyKGRiLCAoaykgPT4gYWNxdWlyZUNoYXJ0SW5zZXJ0TG9jayhyZWRpc0NsaWVudCwgayksIGxvZ2dlciwgbmFtZSwgc2NoZW1hLCB0cnVlKTtcblx0fVxuXG5cdHByb3RlY3RlZCBhc3luYyB0aWNrTWFqb3IoZ3JvdXA6IHN0cmluZyk6IFByb21pc2U8UGFydGlhbDxLVnM8dHlwZW9mIHNjaGVtYT4+PiB7XG5cdFx0cmV0dXJuIHtcblx0XHRcdCdmb28udG90YWwnOiB0aGlzLnRvdGFsW2dyb3VwXSxcblx0XHR9O1xuXHR9XG5cblx0cHJvdGVjdGVkIGFzeW5jIHRpY2tNaW5vcigpOiBQcm9taXNlPFBhcnRpYWw8S1ZzPHR5cGVvZiBzY2hlbWE+Pj4ge1xuXHRcdHJldHVybiB7fTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgaW5jcmVtZW50KGdyb3VwOiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcblx0XHRpZiAodGhpcy50b3RhbFtncm91cF0gPT0gbnVsbCkgdGhpcy50b3RhbFtncm91cF0gPSAwO1xuXG5cdFx0dGhpcy50b3RhbFtncm91cF0rKztcblxuXHRcdGF3YWl0IHRoaXMuY29tbWl0KHtcblx0XHRcdCdmb28udG90YWwnOiAxLFxuXHRcdFx0J2Zvby5pbmMnOiAxLFxuXHRcdH0sIGdyb3VwKTtcblx0fVxufVxuIl0sIm5hbWVzIjpbIkluamVjdGFibGUiLCJJbmplY3QiLCJEYXRhU291cmNlIiwiUmVkaXMiLCJESSIsIkxvZ2dlciIsImJpbmRUaGlzIiwiYWNxdWlyZUNoYXJ0SW5zZXJ0TG9jayIsIkNoYXJ0IiwibmFtZSIsInNjaGVtYSIsIlRlc3RHcm91cGVkQ2hhcnQiLCJ0b3RhbCIsImRiIiwicmVkaXNDbGllbnQiLCJsb2dnZXIiLCJrIiwidGlja01ham9yIiwiZ3JvdXAiLCJ0aWNrTWlub3IiLCJpbmNyZW1lbnQiLCJjb21taXQiLCJyZWRpcyJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxVQUFVLEVBQUVDLE1BQU0sUUFBUSxpQkFBaUI7QUFDcEQsU0FBU0MsVUFBVSxRQUFRLFVBQVU7QUFDckMsWUFBWUMsV0FBVyxVQUFVO0FBQ2pDLFNBQVNDLEVBQUUsUUFBUSx5QkFBa0I7QUFDckMsT0FBT0MsWUFBWSxxQkFBYztBQUNqQyxTQUFTQyxRQUFRLFFBQVEseUJBQWtCO0FBQzNDLFNBQVNDLHNCQUFzQixRQUFRLG9DQUE2QjtBQUNwRSxPQUFPQyxXQUFXLGFBQWE7QUFDL0IsU0FBU0MsSUFBSSxFQUFFQyxNQUFNLFFBQVEsNkJBQTZCO0FBTzFELGVBQWUsTUFBTUMseUJBQXlCSDs7O0lBQ3JDSSxRQUFRLENBQUMsRUFBNEI7SUFFN0MsWUFDQyxBQUNRQyxFQUFjLEVBRXRCLEFBQ1FDLFdBQXdCLEVBRWhDQyxNQUFjLENBQ2I7UUFDRCxLQUFLLENBQUNGLElBQUksQ0FBQ0csSUFBTVQsdUJBQXVCTyxhQUFhRSxJQUFJRCxRQUFRTixNQUFNQyxRQUFRLFlBUHZFRyxLQUFBQSxTQUdBQyxjQUFBQTtJQUtUO0lBRUEsTUFBZ0JHLFVBQVVDLEtBQWEsRUFBd0M7UUFDOUUsT0FBTztZQUNOLGFBQWEsSUFBSSxDQUFDTixLQUFLLENBQUNNLE1BQU07UUFDL0I7SUFDRDtJQUVBLE1BQWdCQyxZQUFrRDtRQUNqRSxPQUFPLENBQUM7SUFDVDtJQUVBLE1BQ2FDLFVBQVVGLEtBQWEsRUFBaUI7UUFDcEQsSUFBSSxJQUFJLENBQUNOLEtBQUssQ0FBQ00sTUFBTSxJQUFJLE1BQU0sSUFBSSxDQUFDTixLQUFLLENBQUNNLE1BQU0sR0FBRztRQUVuRCxJQUFJLENBQUNOLEtBQUssQ0FBQ00sTUFBTTtRQUVqQixNQUFNLElBQUksQ0FBQ0csTUFBTSxDQUFDO1lBQ2pCLGFBQWE7WUFDYixXQUFXO1FBQ1osR0FBR0g7SUFDSjtBQUNEOzs7Ozs7Ozs7OzsyQkFoQ2FMOzJCQUdBUzs7OztxREFDZ0IsdUNBQUEifQ==