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
import { IdService } from "../../IdService.js";
import { acquireChartInsertLock } from "../../../misc/distributed-lock.js";
import Chart from "../core.js";
import { ChartLoggerService } from "../ChartLoggerService.js";
import { name, schema } from "./entities/active-users.js";
const week = 1000 * 60 * 60 * 24 * 7;
const month = 1000 * 60 * 60 * 24 * 30;
const year = 1000 * 60 * 60 * 24 * 365;
export default class ActiveUsersChart extends Chart {
    db;
    redisClient;
    chartLoggerService;
    idService;
    constructor(db, redisClient, chartLoggerService, idService){
        super(db, (k)=>acquireChartInsertLock(redisClient, k), chartLoggerService.logger, name, schema), this.db = db, this.redisClient = redisClient, this.chartLoggerService = chartLoggerService, this.idService = idService;
    }
    async tickMajor() {
        return {};
    }
    async tickMinor() {
        return {};
    }
    async read(user) {
        const createdAt = this.idService.parse(user.id).date;
        await this.commit({
            'read': [
                user.id
            ],
            'registeredWithinWeek': Date.now() - createdAt.getTime() < week ? [
                user.id
            ] : [],
            'registeredWithinMonth': Date.now() - createdAt.getTime() < month ? [
                user.id
            ] : [],
            'registeredWithinYear': Date.now() - createdAt.getTime() < year ? [
                user.id
            ] : [],
            'registeredOutsideWeek': Date.now() - createdAt.getTime() > week ? [
                user.id
            ] : [],
            'registeredOutsideMonth': Date.now() - createdAt.getTime() > month ? [
                user.id
            ] : [],
            'registeredOutsideYear': Date.now() - createdAt.getTime() > year ? [
                user.id
            ] : []
        });
    }
    async write(user) {
        await this.commit({
            'write': [
                user.id
            ]
        });
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], ActiveUsersChart.prototype, "read", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], ActiveUsersChart.prototype, "write", null);
ActiveUsersChart = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.db)),
    _ts_param(1, Inject(DI.redis)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof DataSource === "undefined" ? Object : DataSource,
        typeof Redis === "undefined" || typeof Redis.Redis === "undefined" ? Object : Redis.Redis,
        typeof ChartLoggerService === "undefined" ? Object : ChartLoggerService,
        typeof IdService === "undefined" ? Object : IdService
    ])
], ActiveUsersChart);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9jb3JlL2NoYXJ0L2NoYXJ0cy9hY3RpdmUtdXNlcnMudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEluamVjdGFibGUsIEluamVjdCB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB7IERhdGFTb3VyY2UgfSBmcm9tICd0eXBlb3JtJztcbmltcG9ydCAqIGFzIFJlZGlzIGZyb20gJ2lvcmVkaXMnO1xuaW1wb3J0IHR5cGUgeyBNaVVzZXIgfSBmcm9tICdAL21vZGVscy9Vc2VyLmpzJztcbmltcG9ydCB7IERJIH0gZnJvbSAnQC9kaS1zeW1ib2xzLmpzJztcbmltcG9ydCB7IGJpbmRUaGlzIH0gZnJvbSAnQC9kZWNvcmF0b3JzLmpzJztcbmltcG9ydCB7IElkU2VydmljZSB9IGZyb20gJ0AvY29yZS9JZFNlcnZpY2UuanMnO1xuaW1wb3J0IHsgYWNxdWlyZUNoYXJ0SW5zZXJ0TG9jayB9IGZyb20gJ0AvbWlzYy9kaXN0cmlidXRlZC1sb2NrLmpzJztcbmltcG9ydCBDaGFydCBmcm9tICcuLi9jb3JlLmpzJztcbmltcG9ydCB7IENoYXJ0TG9nZ2VyU2VydmljZSB9IGZyb20gJy4uL0NoYXJ0TG9nZ2VyU2VydmljZS5qcyc7XG5pbXBvcnQgeyBuYW1lLCBzY2hlbWEgfSBmcm9tICcuL2VudGl0aWVzL2FjdGl2ZS11c2Vycy5qcyc7XG5pbXBvcnQgdHlwZSB7IEtWcyB9IGZyb20gJy4uL2NvcmUuanMnO1xuXG5jb25zdCB3ZWVrID0gMTAwMCAqIDYwICogNjAgKiAyNCAqIDc7XG5jb25zdCBtb250aCA9IDEwMDAgKiA2MCAqIDYwICogMjQgKiAzMDtcbmNvbnN0IHllYXIgPSAxMDAwICogNjAgKiA2MCAqIDI0ICogMzY1O1xuXG4vKipcbiAqIOOCouOCr+ODhuOCo+ODluODpuODvOOCtuODvOOBq+mWouOBmeOCi+ODgeODo+ODvOODiFxuICovXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgZGVmYXVsdCBjbGFzcyBBY3RpdmVVc2Vyc0NoYXJ0IGV4dGVuZHMgQ2hhcnQ8dHlwZW9mIHNjaGVtYT4geyAvLyBlc2xpbnQtZGlzYWJsZS1saW5lIGltcG9ydC9uby1kZWZhdWx0LWV4cG9ydFxuXHRjb25zdHJ1Y3Rvcihcblx0XHRASW5qZWN0KERJLmRiKVxuXHRcdHByaXZhdGUgZGI6IERhdGFTb3VyY2UsXG5cblx0XHRASW5qZWN0KERJLnJlZGlzKVxuXHRcdHByaXZhdGUgcmVkaXNDbGllbnQ6IFJlZGlzLlJlZGlzLFxuXG5cdFx0cHJpdmF0ZSBjaGFydExvZ2dlclNlcnZpY2U6IENoYXJ0TG9nZ2VyU2VydmljZSxcblx0XHRwcml2YXRlIGlkU2VydmljZTogSWRTZXJ2aWNlLFxuXHQpIHtcblx0XHRzdXBlcihkYiwgKGspID0+IGFjcXVpcmVDaGFydEluc2VydExvY2socmVkaXNDbGllbnQsIGspLCBjaGFydExvZ2dlclNlcnZpY2UubG9nZ2VyLCBuYW1lLCBzY2hlbWEpO1xuXHR9XG5cblx0cHJvdGVjdGVkIGFzeW5jIHRpY2tNYWpvcigpOiBQcm9taXNlPFBhcnRpYWw8S1ZzPHR5cGVvZiBzY2hlbWE+Pj4ge1xuXHRcdHJldHVybiB7fTtcblx0fVxuXG5cdHByb3RlY3RlZCBhc3luYyB0aWNrTWlub3IoKTogUHJvbWlzZTxQYXJ0aWFsPEtWczx0eXBlb2Ygc2NoZW1hPj4+IHtcblx0XHRyZXR1cm4ge307XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIHJlYWQodXNlcjogeyBpZDogTWlVc2VyWydpZCddLCBob3N0OiBudWxsIH0pOiBQcm9taXNlPHZvaWQ+IHtcblx0XHRjb25zdCBjcmVhdGVkQXQgPSB0aGlzLmlkU2VydmljZS5wYXJzZSh1c2VyLmlkKS5kYXRlO1xuXHRcdGF3YWl0IHRoaXMuY29tbWl0KHtcblx0XHRcdCdyZWFkJzogW3VzZXIuaWRdLFxuXHRcdFx0J3JlZ2lzdGVyZWRXaXRoaW5XZWVrJzogKERhdGUubm93KCkgLSBjcmVhdGVkQXQuZ2V0VGltZSgpIDwgd2VlaykgPyBbdXNlci5pZF0gOiBbXSxcblx0XHRcdCdyZWdpc3RlcmVkV2l0aGluTW9udGgnOiAoRGF0ZS5ub3coKSAtIGNyZWF0ZWRBdC5nZXRUaW1lKCkgPCBtb250aCkgPyBbdXNlci5pZF0gOiBbXSxcblx0XHRcdCdyZWdpc3RlcmVkV2l0aGluWWVhcic6IChEYXRlLm5vdygpIC0gY3JlYXRlZEF0LmdldFRpbWUoKSA8IHllYXIpID8gW3VzZXIuaWRdIDogW10sXG5cdFx0XHQncmVnaXN0ZXJlZE91dHNpZGVXZWVrJzogKERhdGUubm93KCkgLSBjcmVhdGVkQXQuZ2V0VGltZSgpID4gd2VlaykgPyBbdXNlci5pZF0gOiBbXSxcblx0XHRcdCdyZWdpc3RlcmVkT3V0c2lkZU1vbnRoJzogKERhdGUubm93KCkgLSBjcmVhdGVkQXQuZ2V0VGltZSgpID4gbW9udGgpID8gW3VzZXIuaWRdIDogW10sXG5cdFx0XHQncmVnaXN0ZXJlZE91dHNpZGVZZWFyJzogKERhdGUubm93KCkgLSBjcmVhdGVkQXQuZ2V0VGltZSgpID4geWVhcikgPyBbdXNlci5pZF0gOiBbXSxcblx0XHR9KTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgd3JpdGUodXNlcjogeyBpZDogTWlVc2VyWydpZCddLCBob3N0OiBudWxsIH0pOiBQcm9taXNlPHZvaWQ+IHtcblx0XHRhd2FpdCB0aGlzLmNvbW1pdCh7XG5cdFx0XHQnd3JpdGUnOiBbdXNlci5pZF0sXG5cdFx0fSk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJJbmplY3RhYmxlIiwiSW5qZWN0IiwiRGF0YVNvdXJjZSIsIlJlZGlzIiwiREkiLCJiaW5kVGhpcyIsIklkU2VydmljZSIsImFjcXVpcmVDaGFydEluc2VydExvY2siLCJDaGFydCIsIkNoYXJ0TG9nZ2VyU2VydmljZSIsIm5hbWUiLCJzY2hlbWEiLCJ3ZWVrIiwibW9udGgiLCJ5ZWFyIiwiQWN0aXZlVXNlcnNDaGFydCIsImRiIiwicmVkaXNDbGllbnQiLCJjaGFydExvZ2dlclNlcnZpY2UiLCJpZFNlcnZpY2UiLCJrIiwibG9nZ2VyIiwidGlja01ham9yIiwidGlja01pbm9yIiwicmVhZCIsInVzZXIiLCJjcmVhdGVkQXQiLCJwYXJzZSIsImlkIiwiZGF0ZSIsImNvbW1pdCIsIkRhdGUiLCJub3ciLCJnZXRUaW1lIiwid3JpdGUiLCJyZWRpcyJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxVQUFVLEVBQUVDLE1BQU0sUUFBUSxpQkFBaUI7QUFDcEQsU0FBU0MsVUFBVSxRQUFRLFVBQVU7QUFDckMsWUFBWUMsV0FBVyxVQUFVO0FBRWpDLFNBQVNDLEVBQUUsUUFBUSx5QkFBa0I7QUFDckMsU0FBU0MsUUFBUSxRQUFRLHlCQUFrQjtBQUMzQyxTQUFTQyxTQUFTLFFBQVEscUJBQXNCO0FBQ2hELFNBQVNDLHNCQUFzQixRQUFRLG9DQUE2QjtBQUNwRSxPQUFPQyxXQUFXLGFBQWE7QUFDL0IsU0FBU0Msa0JBQWtCLFFBQVEsMkJBQTJCO0FBQzlELFNBQVNDLElBQUksRUFBRUMsTUFBTSxRQUFRLDZCQUE2QjtBQUcxRCxNQUFNQyxPQUFPLE9BQU8sS0FBSyxLQUFLLEtBQUs7QUFDbkMsTUFBTUMsUUFBUSxPQUFPLEtBQUssS0FBSyxLQUFLO0FBQ3BDLE1BQU1DLE9BQU8sT0FBTyxLQUFLLEtBQUssS0FBSztBQU1uQyxlQUFlLE1BQU1DLHlCQUF5QlA7Ozs7O0lBQzdDLFlBQ0MsQUFDUVEsRUFBYyxFQUV0QixBQUNRQyxXQUF3QixFQUVoQyxBQUFRQyxrQkFBc0MsRUFDOUMsQUFBUUMsU0FBb0IsQ0FDM0I7UUFDRCxLQUFLLENBQUNILElBQUksQ0FBQ0ksSUFBTWIsdUJBQXVCVSxhQUFhRyxJQUFJRixtQkFBbUJHLE1BQU0sRUFBRVgsTUFBTUMsY0FSbEZLLEtBQUFBLFNBR0FDLGNBQUFBLGtCQUVBQyxxQkFBQUEseUJBQ0FDLFlBQUFBO0lBR1Q7SUFFQSxNQUFnQkcsWUFBa0Q7UUFDakUsT0FBTyxDQUFDO0lBQ1Q7SUFFQSxNQUFnQkMsWUFBa0Q7UUFDakUsT0FBTyxDQUFDO0lBQ1Q7SUFFQSxNQUNhQyxLQUFLQyxJQUFzQyxFQUFpQjtRQUN4RSxNQUFNQyxZQUFZLElBQUksQ0FBQ1AsU0FBUyxDQUFDUSxLQUFLLENBQUNGLEtBQUtHLEVBQUUsRUFBRUMsSUFBSTtRQUNwRCxNQUFNLElBQUksQ0FBQ0MsTUFBTSxDQUFDO1lBQ2pCLFFBQVE7Z0JBQUNMLEtBQUtHLEVBQUU7YUFBQztZQUNqQix3QkFBd0IsQUFBQ0csS0FBS0MsR0FBRyxLQUFLTixVQUFVTyxPQUFPLEtBQUtyQixPQUFRO2dCQUFDYSxLQUFLRyxFQUFFO2FBQUMsR0FBRyxFQUFFO1lBQ2xGLHlCQUF5QixBQUFDRyxLQUFLQyxHQUFHLEtBQUtOLFVBQVVPLE9BQU8sS0FBS3BCLFFBQVM7Z0JBQUNZLEtBQUtHLEVBQUU7YUFBQyxHQUFHLEVBQUU7WUFDcEYsd0JBQXdCLEFBQUNHLEtBQUtDLEdBQUcsS0FBS04sVUFBVU8sT0FBTyxLQUFLbkIsT0FBUTtnQkFBQ1csS0FBS0csRUFBRTthQUFDLEdBQUcsRUFBRTtZQUNsRix5QkFBeUIsQUFBQ0csS0FBS0MsR0FBRyxLQUFLTixVQUFVTyxPQUFPLEtBQUtyQixPQUFRO2dCQUFDYSxLQUFLRyxFQUFFO2FBQUMsR0FBRyxFQUFFO1lBQ25GLDBCQUEwQixBQUFDRyxLQUFLQyxHQUFHLEtBQUtOLFVBQVVPLE9BQU8sS0FBS3BCLFFBQVM7Z0JBQUNZLEtBQUtHLEVBQUU7YUFBQyxHQUFHLEVBQUU7WUFDckYseUJBQXlCLEFBQUNHLEtBQUtDLEdBQUcsS0FBS04sVUFBVU8sT0FBTyxLQUFLbkIsT0FBUTtnQkFBQ1csS0FBS0csRUFBRTthQUFDLEdBQUcsRUFBRTtRQUNwRjtJQUNEO0lBRUEsTUFDYU0sTUFBTVQsSUFBc0MsRUFBaUI7UUFDekUsTUFBTSxJQUFJLENBQUNLLE1BQU0sQ0FBQztZQUNqQixTQUFTO2dCQUFDTCxLQUFLRyxFQUFFO2FBQUM7UUFDbkI7SUFDRDtBQUNEOzs7Ozs7Ozs7Ozs7Ozs7Ozs7OzJCQXhDYVo7MkJBR0FtQjs7OztxREFDZ0IsdUNBQUEifQ==