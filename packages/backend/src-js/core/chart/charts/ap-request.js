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
import { name, schema } from "./entities/ap-request.js";
export default class ApRequestChart extends Chart {
    db;
    redisClient;
    chartLoggerService;
    constructor(db, redisClient, chartLoggerService){
        super(db, (k)=>acquireChartInsertLock(redisClient, k), chartLoggerService.logger, name, schema), this.db = db, this.redisClient = redisClient, this.chartLoggerService = chartLoggerService;
    }
    async tickMajor() {
        return {};
    }
    async tickMinor() {
        return {};
    }
    async deliverSucc() {
        await this.commit({
            'deliverSucceeded': 1
        });
    }
    async deliverFail() {
        await this.commit({
            'deliverFailed': 1
        });
    }
    async inbox() {
        await this.commit({
            'inboxReceived': 1
        });
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", []),
    _ts_metadata("design:returntype", Promise)
], ApRequestChart.prototype, "deliverSucc", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", []),
    _ts_metadata("design:returntype", Promise)
], ApRequestChart.prototype, "deliverFail", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", []),
    _ts_metadata("design:returntype", Promise)
], ApRequestChart.prototype, "inbox", null);
ApRequestChart = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.db)),
    _ts_param(1, Inject(DI.redis)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof DataSource === "undefined" ? Object : DataSource,
        typeof Redis === "undefined" || typeof Redis.Redis === "undefined" ? Object : Redis.Redis,
        typeof ChartLoggerService === "undefined" ? Object : ChartLoggerService
    ])
], ApRequestChart);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9jb3JlL2NoYXJ0L2NoYXJ0cy9hcC1yZXF1ZXN0LnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBJbmplY3RhYmxlLCBJbmplY3QgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgeyBEYXRhU291cmNlIH0gZnJvbSAndHlwZW9ybSc7XG5pbXBvcnQgKiBhcyBSZWRpcyBmcm9tICdpb3JlZGlzJztcbmltcG9ydCB7IERJIH0gZnJvbSAnQC9kaS1zeW1ib2xzLmpzJztcbmltcG9ydCB7IGJpbmRUaGlzIH0gZnJvbSAnQC9kZWNvcmF0b3JzLmpzJztcbmltcG9ydCB7IGFjcXVpcmVDaGFydEluc2VydExvY2sgfSBmcm9tICdAL21pc2MvZGlzdHJpYnV0ZWQtbG9jay5qcyc7XG5pbXBvcnQgQ2hhcnQgZnJvbSAnLi4vY29yZS5qcyc7XG5pbXBvcnQgeyBDaGFydExvZ2dlclNlcnZpY2UgfSBmcm9tICcuLi9DaGFydExvZ2dlclNlcnZpY2UuanMnO1xuaW1wb3J0IHsgbmFtZSwgc2NoZW1hIH0gZnJvbSAnLi9lbnRpdGllcy9hcC1yZXF1ZXN0LmpzJztcbmltcG9ydCB0eXBlIHsgS1ZzIH0gZnJvbSAnLi4vY29yZS5qcyc7XG5cbi8qKlxuICogQ2hhcnQgYWJvdXQgQWN0aXZpdHlQdWIgcmVxdWVzdHNcbiAqL1xuQEluamVjdGFibGUoKVxuZXhwb3J0IGRlZmF1bHQgY2xhc3MgQXBSZXF1ZXN0Q2hhcnQgZXh0ZW5kcyBDaGFydDx0eXBlb2Ygc2NoZW1hPiB7IC8vIGVzbGludC1kaXNhYmxlLWxpbmUgaW1wb3J0L25vLWRlZmF1bHQtZXhwb3J0XG5cdGNvbnN0cnVjdG9yKFxuXHRcdEBJbmplY3QoREkuZGIpXG5cdFx0cHJpdmF0ZSBkYjogRGF0YVNvdXJjZSxcblxuXHRcdEBJbmplY3QoREkucmVkaXMpXG5cdFx0cHJpdmF0ZSByZWRpc0NsaWVudDogUmVkaXMuUmVkaXMsXG5cblx0XHRwcml2YXRlIGNoYXJ0TG9nZ2VyU2VydmljZTogQ2hhcnRMb2dnZXJTZXJ2aWNlLFxuXHQpIHtcblx0XHRzdXBlcihkYiwgKGspID0+IGFjcXVpcmVDaGFydEluc2VydExvY2socmVkaXNDbGllbnQsIGspLCBjaGFydExvZ2dlclNlcnZpY2UubG9nZ2VyLCBuYW1lLCBzY2hlbWEpO1xuXHR9XG5cblx0cHJvdGVjdGVkIGFzeW5jIHRpY2tNYWpvcigpOiBQcm9taXNlPFBhcnRpYWw8S1ZzPHR5cGVvZiBzY2hlbWE+Pj4ge1xuXHRcdHJldHVybiB7fTtcblx0fVxuXG5cdHByb3RlY3RlZCBhc3luYyB0aWNrTWlub3IoKTogUHJvbWlzZTxQYXJ0aWFsPEtWczx0eXBlb2Ygc2NoZW1hPj4+IHtcblx0XHRyZXR1cm4ge307XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIGRlbGl2ZXJTdWNjKCk6IFByb21pc2U8dm9pZD4ge1xuXHRcdGF3YWl0IHRoaXMuY29tbWl0KHtcblx0XHRcdCdkZWxpdmVyU3VjY2VlZGVkJzogMSxcblx0XHR9KTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgZGVsaXZlckZhaWwoKTogUHJvbWlzZTx2b2lkPiB7XG5cdFx0YXdhaXQgdGhpcy5jb21taXQoe1xuXHRcdFx0J2RlbGl2ZXJGYWlsZWQnOiAxLFxuXHRcdH0pO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyBpbmJveCgpOiBQcm9taXNlPHZvaWQ+IHtcblx0XHRhd2FpdCB0aGlzLmNvbW1pdCh7XG5cdFx0XHQnaW5ib3hSZWNlaXZlZCc6IDEsXG5cdFx0fSk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJJbmplY3RhYmxlIiwiSW5qZWN0IiwiRGF0YVNvdXJjZSIsIlJlZGlzIiwiREkiLCJiaW5kVGhpcyIsImFjcXVpcmVDaGFydEluc2VydExvY2siLCJDaGFydCIsIkNoYXJ0TG9nZ2VyU2VydmljZSIsIm5hbWUiLCJzY2hlbWEiLCJBcFJlcXVlc3RDaGFydCIsImRiIiwicmVkaXNDbGllbnQiLCJjaGFydExvZ2dlclNlcnZpY2UiLCJrIiwibG9nZ2VyIiwidGlja01ham9yIiwidGlja01pbm9yIiwiZGVsaXZlclN1Y2MiLCJjb21taXQiLCJkZWxpdmVyRmFpbCIsImluYm94IiwicmVkaXMiXSwibWFwcGluZ3MiOiI7Ozs7Ozs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBU0EsVUFBVSxFQUFFQyxNQUFNLFFBQVEsaUJBQWlCO0FBQ3BELFNBQVNDLFVBQVUsUUFBUSxVQUFVO0FBQ3JDLFlBQVlDLFdBQVcsVUFBVTtBQUNqQyxTQUFTQyxFQUFFLFFBQVEseUJBQWtCO0FBQ3JDLFNBQVNDLFFBQVEsUUFBUSx5QkFBa0I7QUFDM0MsU0FBU0Msc0JBQXNCLFFBQVEsb0NBQTZCO0FBQ3BFLE9BQU9DLFdBQVcsYUFBYTtBQUMvQixTQUFTQyxrQkFBa0IsUUFBUSwyQkFBMkI7QUFDOUQsU0FBU0MsSUFBSSxFQUFFQyxNQUFNLFFBQVEsMkJBQTJCO0FBT3hELGVBQWUsTUFBTUMsdUJBQXVCSjs7OztJQUMzQyxZQUNDLEFBQ1FLLEVBQWMsRUFFdEIsQUFDUUMsV0FBd0IsRUFFaEMsQUFBUUMsa0JBQXNDLENBQzdDO1FBQ0QsS0FBSyxDQUFDRixJQUFJLENBQUNHLElBQU1ULHVCQUF1Qk8sYUFBYUUsSUFBSUQsbUJBQW1CRSxNQUFNLEVBQUVQLE1BQU1DLGNBUGxGRSxLQUFBQSxTQUdBQyxjQUFBQSxrQkFFQUMscUJBQUFBO0lBR1Q7SUFFQSxNQUFnQkcsWUFBa0Q7UUFDakUsT0FBTyxDQUFDO0lBQ1Q7SUFFQSxNQUFnQkMsWUFBa0Q7UUFDakUsT0FBTyxDQUFDO0lBQ1Q7SUFFQSxNQUNhQyxjQUE2QjtRQUN6QyxNQUFNLElBQUksQ0FBQ0MsTUFBTSxDQUFDO1lBQ2pCLG9CQUFvQjtRQUNyQjtJQUNEO0lBRUEsTUFDYUMsY0FBNkI7UUFDekMsTUFBTSxJQUFJLENBQUNELE1BQU0sQ0FBQztZQUNqQixpQkFBaUI7UUFDbEI7SUFDRDtJQUVBLE1BQ2FFLFFBQXVCO1FBQ25DLE1BQU0sSUFBSSxDQUFDRixNQUFNLENBQUM7WUFDakIsaUJBQWlCO1FBQ2xCO0lBQ0Q7QUFDRDs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OzJCQXZDYVI7MkJBR0FXOzs7O3FEQUNnQix1Q0FBQSJ9