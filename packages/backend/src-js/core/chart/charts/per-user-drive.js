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
import { DriveFileEntityService } from "../../entities/DriveFileEntityService.js";
import { bindThis } from "../../../decorators.js";
import { acquireChartInsertLock } from "../../../misc/distributed-lock.js";
import Chart from "../core.js";
import { ChartLoggerService } from "../ChartLoggerService.js";
import { name, schema } from "./entities/per-user-drive.js";
export default class PerUserDriveChart extends Chart {
    db;
    redisClient;
    driveFilesRepository;
    driveFileEntityService;
    chartLoggerService;
    constructor(db, redisClient, driveFilesRepository, driveFileEntityService, chartLoggerService){
        super(db, (k)=>acquireChartInsertLock(redisClient, k), chartLoggerService.logger, name, schema, true), this.db = db, this.redisClient = redisClient, this.driveFilesRepository = driveFilesRepository, this.driveFileEntityService = driveFileEntityService, this.chartLoggerService = chartLoggerService;
    }
    async tickMajor(group) {
        const [count, size] = await Promise.all([
            this.driveFilesRepository.countBy({
                userId: group
            }),
            this.driveFileEntityService.calcDriveUsageOf(group)
        ]);
        return {
            'totalCount': count,
            'totalSize': size
        };
    }
    async tickMinor() {
        return {};
    }
    async update(file, isAdditional) {
        const fileSizeKb = file.size / 1000;
        await this.commit({
            'totalCount': isAdditional ? 1 : -1,
            'totalSize': isAdditional ? fileSizeKb : -fileSizeKb,
            'incCount': isAdditional ? 1 : 0,
            'incSize': isAdditional ? fileSizeKb : 0,
            'decCount': isAdditional ? 0 : 1,
            'decSize': isAdditional ? 0 : fileSizeKb
        }, file.userId);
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
], PerUserDriveChart.prototype, "update", null);
PerUserDriveChart = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.db)),
    _ts_param(1, Inject(DI.redis)),
    _ts_param(2, Inject(DI.driveFilesRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof DataSource === "undefined" ? Object : DataSource,
        typeof Redis === "undefined" || typeof Redis.Redis === "undefined" ? Object : Redis.Redis,
        typeof DriveFilesRepository === "undefined" ? Object : DriveFilesRepository,
        typeof DriveFileEntityService === "undefined" ? Object : DriveFileEntityService,
        typeof ChartLoggerService === "undefined" ? Object : ChartLoggerService
    ])
], PerUserDriveChart);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9jb3JlL2NoYXJ0L2NoYXJ0cy9wZXItdXNlci1kcml2ZS50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0YWJsZSwgSW5qZWN0IH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHsgRGF0YVNvdXJjZSB9IGZyb20gJ3R5cGVvcm0nO1xuaW1wb3J0ICogYXMgUmVkaXMgZnJvbSAnaW9yZWRpcyc7XG5pbXBvcnQgdHlwZSB7IERyaXZlRmlsZXNSZXBvc2l0b3J5IH0gZnJvbSAnQC9tb2RlbHMvXy5qcyc7XG5pbXBvcnQgdHlwZSB7IE1pRHJpdmVGaWxlIH0gZnJvbSAnQC9tb2RlbHMvRHJpdmVGaWxlLmpzJztcbmltcG9ydCB7IERJIH0gZnJvbSAnQC9kaS1zeW1ib2xzLmpzJztcbmltcG9ydCB7IERyaXZlRmlsZUVudGl0eVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvZW50aXRpZXMvRHJpdmVGaWxlRW50aXR5U2VydmljZS5qcyc7XG5pbXBvcnQgeyBiaW5kVGhpcyB9IGZyb20gJ0AvZGVjb3JhdG9ycy5qcyc7XG5pbXBvcnQgeyBhY3F1aXJlQ2hhcnRJbnNlcnRMb2NrIH0gZnJvbSAnQC9taXNjL2Rpc3RyaWJ1dGVkLWxvY2suanMnO1xuaW1wb3J0IENoYXJ0IGZyb20gJy4uL2NvcmUuanMnO1xuaW1wb3J0IHsgQ2hhcnRMb2dnZXJTZXJ2aWNlIH0gZnJvbSAnLi4vQ2hhcnRMb2dnZXJTZXJ2aWNlLmpzJztcbmltcG9ydCB7IG5hbWUsIHNjaGVtYSB9IGZyb20gJy4vZW50aXRpZXMvcGVyLXVzZXItZHJpdmUuanMnO1xuaW1wb3J0IHR5cGUgeyBLVnMgfSBmcm9tICcuLi9jb3JlLmpzJztcblxuLyoqXG4gKiDjg6bjg7zjgrbjg7zjgZTjgajjga7jg4njg6njgqTjg5bjgavplqLjgZnjgovjg4Hjg6Pjg7zjg4hcbiAqL1xuQEluamVjdGFibGUoKVxuZXhwb3J0IGRlZmF1bHQgY2xhc3MgUGVyVXNlckRyaXZlQ2hhcnQgZXh0ZW5kcyBDaGFydDx0eXBlb2Ygc2NoZW1hPiB7IC8vIGVzbGludC1kaXNhYmxlLWxpbmUgaW1wb3J0L25vLWRlZmF1bHQtZXhwb3J0XG5cdGNvbnN0cnVjdG9yKFxuXHRcdEBJbmplY3QoREkuZGIpXG5cdFx0cHJpdmF0ZSBkYjogRGF0YVNvdXJjZSxcblxuXHRcdEBJbmplY3QoREkucmVkaXMpXG5cdFx0cHJpdmF0ZSByZWRpc0NsaWVudDogUmVkaXMuUmVkaXMsXG5cblx0XHRASW5qZWN0KERJLmRyaXZlRmlsZXNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgZHJpdmVGaWxlc1JlcG9zaXRvcnk6IERyaXZlRmlsZXNSZXBvc2l0b3J5LFxuXG5cdFx0cHJpdmF0ZSBkcml2ZUZpbGVFbnRpdHlTZXJ2aWNlOiBEcml2ZUZpbGVFbnRpdHlTZXJ2aWNlLFxuXHRcdHByaXZhdGUgY2hhcnRMb2dnZXJTZXJ2aWNlOiBDaGFydExvZ2dlclNlcnZpY2UsXG5cdCkge1xuXHRcdHN1cGVyKGRiLCAoaykgPT4gYWNxdWlyZUNoYXJ0SW5zZXJ0TG9jayhyZWRpc0NsaWVudCwgayksIGNoYXJ0TG9nZ2VyU2VydmljZS5sb2dnZXIsIG5hbWUsIHNjaGVtYSwgdHJ1ZSk7XG5cdH1cblxuXHRwcm90ZWN0ZWQgYXN5bmMgdGlja01ham9yKGdyb3VwOiBzdHJpbmcpOiBQcm9taXNlPFBhcnRpYWw8S1ZzPHR5cGVvZiBzY2hlbWE+Pj4ge1xuXHRcdGNvbnN0IFtjb3VudCwgc2l6ZV0gPSBhd2FpdCBQcm9taXNlLmFsbChbXG5cdFx0XHR0aGlzLmRyaXZlRmlsZXNSZXBvc2l0b3J5LmNvdW50QnkoeyB1c2VySWQ6IGdyb3VwIH0pLFxuXHRcdFx0dGhpcy5kcml2ZUZpbGVFbnRpdHlTZXJ2aWNlLmNhbGNEcml2ZVVzYWdlT2YoZ3JvdXApLFxuXHRcdF0pO1xuXG5cdFx0cmV0dXJuIHtcblx0XHRcdCd0b3RhbENvdW50JzogY291bnQsXG5cdFx0XHQndG90YWxTaXplJzogc2l6ZSxcblx0XHR9O1xuXHR9XG5cblx0cHJvdGVjdGVkIGFzeW5jIHRpY2tNaW5vcigpOiBQcm9taXNlPFBhcnRpYWw8S1ZzPHR5cGVvZiBzY2hlbWE+Pj4ge1xuXHRcdHJldHVybiB7fTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgdXBkYXRlKGZpbGU6IE1pRHJpdmVGaWxlLCBpc0FkZGl0aW9uYWw6IGJvb2xlYW4pOiBQcm9taXNlPHZvaWQ+IHtcblx0XHRjb25zdCBmaWxlU2l6ZUtiID0gZmlsZS5zaXplIC8gMTAwMDtcblx0XHRhd2FpdCB0aGlzLmNvbW1pdCh7XG5cdFx0XHQndG90YWxDb3VudCc6IGlzQWRkaXRpb25hbCA/IDEgOiAtMSxcblx0XHRcdCd0b3RhbFNpemUnOiBpc0FkZGl0aW9uYWwgPyBmaWxlU2l6ZUtiIDogLWZpbGVTaXplS2IsXG5cdFx0XHQnaW5jQ291bnQnOiBpc0FkZGl0aW9uYWwgPyAxIDogMCxcblx0XHRcdCdpbmNTaXplJzogaXNBZGRpdGlvbmFsID8gZmlsZVNpemVLYiA6IDAsXG5cdFx0XHQnZGVjQ291bnQnOiBpc0FkZGl0aW9uYWwgPyAwIDogMSxcblx0XHRcdCdkZWNTaXplJzogaXNBZGRpdGlvbmFsID8gMCA6IGZpbGVTaXplS2IsXG5cdFx0fSwgZmlsZS51c2VySWQpO1xuXHR9XG59XG4iXSwibmFtZXMiOlsiSW5qZWN0YWJsZSIsIkluamVjdCIsIkRhdGFTb3VyY2UiLCJSZWRpcyIsIkRJIiwiRHJpdmVGaWxlRW50aXR5U2VydmljZSIsImJpbmRUaGlzIiwiYWNxdWlyZUNoYXJ0SW5zZXJ0TG9jayIsIkNoYXJ0IiwiQ2hhcnRMb2dnZXJTZXJ2aWNlIiwibmFtZSIsInNjaGVtYSIsIlBlclVzZXJEcml2ZUNoYXJ0IiwiZGIiLCJyZWRpc0NsaWVudCIsImRyaXZlRmlsZXNSZXBvc2l0b3J5IiwiZHJpdmVGaWxlRW50aXR5U2VydmljZSIsImNoYXJ0TG9nZ2VyU2VydmljZSIsImsiLCJsb2dnZXIiLCJ0aWNrTWFqb3IiLCJncm91cCIsImNvdW50Iiwic2l6ZSIsIlByb21pc2UiLCJhbGwiLCJjb3VudEJ5IiwidXNlcklkIiwiY2FsY0RyaXZlVXNhZ2VPZiIsInRpY2tNaW5vciIsInVwZGF0ZSIsImZpbGUiLCJpc0FkZGl0aW9uYWwiLCJmaWxlU2l6ZUtiIiwiY29tbWl0IiwicmVkaXMiXSwibWFwcGluZ3MiOiI7Ozs7Ozs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBU0EsVUFBVSxFQUFFQyxNQUFNLFFBQVEsaUJBQWlCO0FBQ3BELFNBQVNDLFVBQVUsUUFBUSxVQUFVO0FBQ3JDLFlBQVlDLFdBQVcsVUFBVTtBQUdqQyxTQUFTQyxFQUFFLFFBQVEseUJBQWtCO0FBQ3JDLFNBQVNDLHNCQUFzQixRQUFRLDJDQUE0QztBQUNuRixTQUFTQyxRQUFRLFFBQVEseUJBQWtCO0FBQzNDLFNBQVNDLHNCQUFzQixRQUFRLG9DQUE2QjtBQUNwRSxPQUFPQyxXQUFXLGFBQWE7QUFDL0IsU0FBU0Msa0JBQWtCLFFBQVEsMkJBQTJCO0FBQzlELFNBQVNDLElBQUksRUFBRUMsTUFBTSxRQUFRLCtCQUErQjtBQU81RCxlQUFlLE1BQU1DLDBCQUEwQko7Ozs7OztJQUM5QyxZQUNDLEFBQ1FLLEVBQWMsRUFFdEIsQUFDUUMsV0FBd0IsRUFFaEMsQUFDUUMsb0JBQTBDLEVBRWxELEFBQVFDLHNCQUE4QyxFQUN0RCxBQUFRQyxrQkFBc0MsQ0FDN0M7UUFDRCxLQUFLLENBQUNKLElBQUksQ0FBQ0ssSUFBTVgsdUJBQXVCTyxhQUFhSSxJQUFJRCxtQkFBbUJFLE1BQU0sRUFBRVQsTUFBTUMsUUFBUSxZQVgxRkUsS0FBQUEsU0FHQUMsY0FBQUEsa0JBR0FDLHVCQUFBQSwyQkFFQUMseUJBQUFBLDZCQUNBQyxxQkFBQUE7SUFHVDtJQUVBLE1BQWdCRyxVQUFVQyxLQUFhLEVBQXdDO1FBQzlFLE1BQU0sQ0FBQ0MsT0FBT0MsS0FBSyxHQUFHLE1BQU1DLFFBQVFDLEdBQUcsQ0FBQztZQUN2QyxJQUFJLENBQUNWLG9CQUFvQixDQUFDVyxPQUFPLENBQUM7Z0JBQUVDLFFBQVFOO1lBQU07WUFDbEQsSUFBSSxDQUFDTCxzQkFBc0IsQ0FBQ1ksZ0JBQWdCLENBQUNQO1NBQzdDO1FBRUQsT0FBTztZQUNOLGNBQWNDO1lBQ2QsYUFBYUM7UUFDZDtJQUNEO0lBRUEsTUFBZ0JNLFlBQWtEO1FBQ2pFLE9BQU8sQ0FBQztJQUNUO0lBRUEsTUFDYUMsT0FBT0MsSUFBaUIsRUFBRUMsWUFBcUIsRUFBaUI7UUFDNUUsTUFBTUMsYUFBYUYsS0FBS1IsSUFBSSxHQUFHO1FBQy9CLE1BQU0sSUFBSSxDQUFDVyxNQUFNLENBQUM7WUFDakIsY0FBY0YsZUFBZSxJQUFJLENBQUM7WUFDbEMsYUFBYUEsZUFBZUMsYUFBYSxDQUFDQTtZQUMxQyxZQUFZRCxlQUFlLElBQUk7WUFDL0IsV0FBV0EsZUFBZUMsYUFBYTtZQUN2QyxZQUFZRCxlQUFlLElBQUk7WUFDL0IsV0FBV0EsZUFBZSxJQUFJQztRQUMvQixHQUFHRixLQUFLSixNQUFNO0lBQ2Y7QUFDRDs7Ozs7Ozs7Ozs7OzJCQTNDYWQ7MkJBR0FzQjsyQkFHQXBCOzs7O3FEQUZnQix1Q0FBQSJ9