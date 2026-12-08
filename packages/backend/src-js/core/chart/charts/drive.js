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
import { name, schema } from "./entities/drive.js";
export default class DriveChart extends Chart {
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
    async update(file, isAdditional) {
        const fileSizeKb = file.size / 1000;
        await this.commit(file.userHost === null ? {
            'local.incCount': isAdditional ? 1 : 0,
            'local.incSize': isAdditional ? fileSizeKb : 0,
            'local.decCount': isAdditional ? 0 : 1,
            'local.decSize': isAdditional ? 0 : fileSizeKb
        } : {
            'remote.incCount': isAdditional ? 1 : 0,
            'remote.incSize': isAdditional ? fileSizeKb : 0,
            'remote.decCount': isAdditional ? 0 : 1,
            'remote.decSize': isAdditional ? 0 : fileSizeKb
        });
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiDriveFile === "undefined" ? Object : MiDriveFile,
        Boolean
    ]),
    _ts_metadata("design:returntype", Promise)
], DriveChart.prototype, "update", null);
DriveChart = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.db)),
    _ts_param(1, Inject(DI.redis)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof DataSource === "undefined" ? Object : DataSource,
        typeof Redis === "undefined" || typeof Redis.Redis === "undefined" ? Object : Redis.Redis,
        typeof ChartLoggerService === "undefined" ? Object : ChartLoggerService
    ])
], DriveChart);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9jb3JlL2NoYXJ0L2NoYXJ0cy9kcml2ZS50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0YWJsZSwgSW5qZWN0IH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHsgRGF0YVNvdXJjZSB9IGZyb20gJ3R5cGVvcm0nO1xuaW1wb3J0ICogYXMgUmVkaXMgZnJvbSAnaW9yZWRpcyc7XG5pbXBvcnQgdHlwZSB7IE1pRHJpdmVGaWxlIH0gZnJvbSAnQC9tb2RlbHMvRHJpdmVGaWxlLmpzJztcbmltcG9ydCB7IERJIH0gZnJvbSAnQC9kaS1zeW1ib2xzLmpzJztcbmltcG9ydCB7IGJpbmRUaGlzIH0gZnJvbSAnQC9kZWNvcmF0b3JzLmpzJztcbmltcG9ydCB7IGFjcXVpcmVDaGFydEluc2VydExvY2sgfSBmcm9tICdAL21pc2MvZGlzdHJpYnV0ZWQtbG9jay5qcyc7XG5pbXBvcnQgQ2hhcnQgZnJvbSAnLi4vY29yZS5qcyc7XG5pbXBvcnQgeyBDaGFydExvZ2dlclNlcnZpY2UgfSBmcm9tICcuLi9DaGFydExvZ2dlclNlcnZpY2UuanMnO1xuaW1wb3J0IHsgbmFtZSwgc2NoZW1hIH0gZnJvbSAnLi9lbnRpdGllcy9kcml2ZS5qcyc7XG5pbXBvcnQgdHlwZSB7IEtWcyB9IGZyb20gJy4uL2NvcmUuanMnO1xuXG4vKipcbiAqIOODieODqeOCpOODluOBq+mWouOBmeOCi+ODgeODo+ODvOODiFxuICovXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgZGVmYXVsdCBjbGFzcyBEcml2ZUNoYXJ0IGV4dGVuZHMgQ2hhcnQ8dHlwZW9mIHNjaGVtYT4geyAvLyBlc2xpbnQtZGlzYWJsZS1saW5lIGltcG9ydC9uby1kZWZhdWx0LWV4cG9ydFxuXHRjb25zdHJ1Y3Rvcihcblx0XHRASW5qZWN0KERJLmRiKVxuXHRcdHByaXZhdGUgZGI6IERhdGFTb3VyY2UsXG5cblx0XHRASW5qZWN0KERJLnJlZGlzKVxuXHRcdHByaXZhdGUgcmVkaXNDbGllbnQ6IFJlZGlzLlJlZGlzLFxuXG5cdFx0cHJpdmF0ZSBjaGFydExvZ2dlclNlcnZpY2U6IENoYXJ0TG9nZ2VyU2VydmljZSxcblx0KSB7XG5cdFx0c3VwZXIoZGIsIChrKSA9PiBhY3F1aXJlQ2hhcnRJbnNlcnRMb2NrKHJlZGlzQ2xpZW50LCBrKSwgY2hhcnRMb2dnZXJTZXJ2aWNlLmxvZ2dlciwgbmFtZSwgc2NoZW1hKTtcblx0fVxuXG5cdHByb3RlY3RlZCBhc3luYyB0aWNrTWFqb3IoKTogUHJvbWlzZTxQYXJ0aWFsPEtWczx0eXBlb2Ygc2NoZW1hPj4+IHtcblx0XHRyZXR1cm4ge307XG5cdH1cblxuXHRwcm90ZWN0ZWQgYXN5bmMgdGlja01pbm9yKCk6IFByb21pc2U8UGFydGlhbDxLVnM8dHlwZW9mIHNjaGVtYT4+PiB7XG5cdFx0cmV0dXJuIHt9O1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyB1cGRhdGUoZmlsZTogTWlEcml2ZUZpbGUsIGlzQWRkaXRpb25hbDogYm9vbGVhbik6IFByb21pc2U8dm9pZD4ge1xuXHRcdGNvbnN0IGZpbGVTaXplS2IgPSBmaWxlLnNpemUgLyAxMDAwO1xuXHRcdGF3YWl0IHRoaXMuY29tbWl0KGZpbGUudXNlckhvc3QgPT09IG51bGwgPyB7XG5cdFx0XHQnbG9jYWwuaW5jQ291bnQnOiBpc0FkZGl0aW9uYWwgPyAxIDogMCxcblx0XHRcdCdsb2NhbC5pbmNTaXplJzogaXNBZGRpdGlvbmFsID8gZmlsZVNpemVLYiA6IDAsXG5cdFx0XHQnbG9jYWwuZGVjQ291bnQnOiBpc0FkZGl0aW9uYWwgPyAwIDogMSxcblx0XHRcdCdsb2NhbC5kZWNTaXplJzogaXNBZGRpdGlvbmFsID8gMCA6IGZpbGVTaXplS2IsXG5cdFx0fSA6IHtcblx0XHRcdCdyZW1vdGUuaW5jQ291bnQnOiBpc0FkZGl0aW9uYWwgPyAxIDogMCxcblx0XHRcdCdyZW1vdGUuaW5jU2l6ZSc6IGlzQWRkaXRpb25hbCA/IGZpbGVTaXplS2IgOiAwLFxuXHRcdFx0J3JlbW90ZS5kZWNDb3VudCc6IGlzQWRkaXRpb25hbCA/IDAgOiAxLFxuXHRcdFx0J3JlbW90ZS5kZWNTaXplJzogaXNBZGRpdGlvbmFsID8gMCA6IGZpbGVTaXplS2IsXG5cdFx0fSk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJJbmplY3RhYmxlIiwiSW5qZWN0IiwiRGF0YVNvdXJjZSIsIlJlZGlzIiwiREkiLCJiaW5kVGhpcyIsImFjcXVpcmVDaGFydEluc2VydExvY2siLCJDaGFydCIsIkNoYXJ0TG9nZ2VyU2VydmljZSIsIm5hbWUiLCJzY2hlbWEiLCJEcml2ZUNoYXJ0IiwiZGIiLCJyZWRpc0NsaWVudCIsImNoYXJ0TG9nZ2VyU2VydmljZSIsImsiLCJsb2dnZXIiLCJ0aWNrTWFqb3IiLCJ0aWNrTWlub3IiLCJ1cGRhdGUiLCJmaWxlIiwiaXNBZGRpdGlvbmFsIiwiZmlsZVNpemVLYiIsInNpemUiLCJjb21taXQiLCJ1c2VySG9zdCIsInJlZGlzIl0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLFVBQVUsRUFBRUMsTUFBTSxRQUFRLGlCQUFpQjtBQUNwRCxTQUFTQyxVQUFVLFFBQVEsVUFBVTtBQUNyQyxZQUFZQyxXQUFXLFVBQVU7QUFFakMsU0FBU0MsRUFBRSxRQUFRLHlCQUFrQjtBQUNyQyxTQUFTQyxRQUFRLFFBQVEseUJBQWtCO0FBQzNDLFNBQVNDLHNCQUFzQixRQUFRLG9DQUE2QjtBQUNwRSxPQUFPQyxXQUFXLGFBQWE7QUFDL0IsU0FBU0Msa0JBQWtCLFFBQVEsMkJBQTJCO0FBQzlELFNBQVNDLElBQUksRUFBRUMsTUFBTSxRQUFRLHNCQUFzQjtBQU9uRCxlQUFlLE1BQU1DLG1CQUFtQko7Ozs7SUFDdkMsWUFDQyxBQUNRSyxFQUFjLEVBRXRCLEFBQ1FDLFdBQXdCLEVBRWhDLEFBQVFDLGtCQUFzQyxDQUM3QztRQUNELEtBQUssQ0FBQ0YsSUFBSSxDQUFDRyxJQUFNVCx1QkFBdUJPLGFBQWFFLElBQUlELG1CQUFtQkUsTUFBTSxFQUFFUCxNQUFNQyxjQVBsRkUsS0FBQUEsU0FHQUMsY0FBQUEsa0JBRUFDLHFCQUFBQTtJQUdUO0lBRUEsTUFBZ0JHLFlBQWtEO1FBQ2pFLE9BQU8sQ0FBQztJQUNUO0lBRUEsTUFBZ0JDLFlBQWtEO1FBQ2pFLE9BQU8sQ0FBQztJQUNUO0lBRUEsTUFDYUMsT0FBT0MsSUFBaUIsRUFBRUMsWUFBcUIsRUFBaUI7UUFDNUUsTUFBTUMsYUFBYUYsS0FBS0csSUFBSSxHQUFHO1FBQy9CLE1BQU0sSUFBSSxDQUFDQyxNQUFNLENBQUNKLEtBQUtLLFFBQVEsS0FBSyxPQUFPO1lBQzFDLGtCQUFrQkosZUFBZSxJQUFJO1lBQ3JDLGlCQUFpQkEsZUFBZUMsYUFBYTtZQUM3QyxrQkFBa0JELGVBQWUsSUFBSTtZQUNyQyxpQkFBaUJBLGVBQWUsSUFBSUM7UUFDckMsSUFBSTtZQUNILG1CQUFtQkQsZUFBZSxJQUFJO1lBQ3RDLGtCQUFrQkEsZUFBZUMsYUFBYTtZQUM5QyxtQkFBbUJELGVBQWUsSUFBSTtZQUN0QyxrQkFBa0JBLGVBQWUsSUFBSUM7UUFDdEM7SUFDRDtBQUNEOzs7Ozs7Ozs7Ozs7MkJBbENhVjsyQkFHQWM7Ozs7cURBQ2dCLHVDQUFBIn0=