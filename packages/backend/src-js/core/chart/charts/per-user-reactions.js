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
import { UserEntityService } from "../../entities/UserEntityService.js";
import { bindThis } from "../../../decorators.js";
import { acquireChartInsertLock } from "../../../misc/distributed-lock.js";
import Chart from "../core.js";
import { ChartLoggerService } from "../ChartLoggerService.js";
import { name, schema } from "./entities/per-user-reactions.js";
export default class PerUserReactionsChart extends Chart {
    db;
    redisClient;
    userEntityService;
    chartLoggerService;
    constructor(db, redisClient, userEntityService, chartLoggerService){
        super(db, (k)=>acquireChartInsertLock(redisClient, k), chartLoggerService.logger, name, schema, true), this.db = db, this.redisClient = redisClient, this.userEntityService = userEntityService, this.chartLoggerService = chartLoggerService;
    }
    async tickMajor(group) {
        return {};
    }
    async tickMinor() {
        return {};
    }
    async update(user, note) {
        const prefix = this.userEntityService.isLocalUser(user) ? 'local' : 'remote';
        this.commit({
            [`${prefix}.count`]: 1
        }, note.userId);
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        typeof MiNote === "undefined" ? Object : MiNote
    ]),
    _ts_metadata("design:returntype", Promise)
], PerUserReactionsChart.prototype, "update", null);
PerUserReactionsChart = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.db)),
    _ts_param(1, Inject(DI.redis)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof DataSource === "undefined" ? Object : DataSource,
        typeof Redis === "undefined" || typeof Redis.Redis === "undefined" ? Object : Redis.Redis,
        typeof UserEntityService === "undefined" ? Object : UserEntityService,
        typeof ChartLoggerService === "undefined" ? Object : ChartLoggerService
    ])
], PerUserReactionsChart);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9jb3JlL2NoYXJ0L2NoYXJ0cy9wZXItdXNlci1yZWFjdGlvbnMudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEluamVjdGFibGUsIEluamVjdCB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB7IERhdGFTb3VyY2UgfSBmcm9tICd0eXBlb3JtJztcbmltcG9ydCAqIGFzIFJlZGlzIGZyb20gJ2lvcmVkaXMnO1xuaW1wb3J0IHR5cGUgeyBNaVVzZXIgfSBmcm9tICdAL21vZGVscy9Vc2VyLmpzJztcbmltcG9ydCB0eXBlIHsgTWlOb3RlIH0gZnJvbSAnQC9tb2RlbHMvTm90ZS5qcyc7XG5pbXBvcnQgeyBESSB9IGZyb20gJ0AvZGktc3ltYm9scy5qcyc7XG5pbXBvcnQgeyBVc2VyRW50aXR5U2VydmljZSB9IGZyb20gJ0AvY29yZS9lbnRpdGllcy9Vc2VyRW50aXR5U2VydmljZS5qcyc7XG5pbXBvcnQgeyBiaW5kVGhpcyB9IGZyb20gJ0AvZGVjb3JhdG9ycy5qcyc7XG5pbXBvcnQgeyBhY3F1aXJlQ2hhcnRJbnNlcnRMb2NrIH0gZnJvbSAnQC9taXNjL2Rpc3RyaWJ1dGVkLWxvY2suanMnO1xuaW1wb3J0IENoYXJ0IGZyb20gJy4uL2NvcmUuanMnO1xuaW1wb3J0IHsgQ2hhcnRMb2dnZXJTZXJ2aWNlIH0gZnJvbSAnLi4vQ2hhcnRMb2dnZXJTZXJ2aWNlLmpzJztcbmltcG9ydCB7IG5hbWUsIHNjaGVtYSB9IGZyb20gJy4vZW50aXRpZXMvcGVyLXVzZXItcmVhY3Rpb25zLmpzJztcbmltcG9ydCB0eXBlIHsgS1ZzIH0gZnJvbSAnLi4vY29yZS5qcyc7XG5cbi8qKlxuICog44Om44O844K244O844GU44Go44Gu44Oq44Ki44Kv44K344On44Oz44Gr6Zai44GZ44KL44OB44Oj44O844OIXG4gKi9cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBkZWZhdWx0IGNsYXNzIFBlclVzZXJSZWFjdGlvbnNDaGFydCBleHRlbmRzIENoYXJ0PHR5cGVvZiBzY2hlbWE+IHsgLy8gZXNsaW50LWRpc2FibGUtbGluZSBpbXBvcnQvbm8tZGVmYXVsdC1leHBvcnRcblx0Y29uc3RydWN0b3IoXG5cdFx0QEluamVjdChESS5kYilcblx0XHRwcml2YXRlIGRiOiBEYXRhU291cmNlLFxuXG5cdFx0QEluamVjdChESS5yZWRpcylcblx0XHRwcml2YXRlIHJlZGlzQ2xpZW50OiBSZWRpcy5SZWRpcyxcblxuXHRcdHByaXZhdGUgdXNlckVudGl0eVNlcnZpY2U6IFVzZXJFbnRpdHlTZXJ2aWNlLFxuXHRcdHByaXZhdGUgY2hhcnRMb2dnZXJTZXJ2aWNlOiBDaGFydExvZ2dlclNlcnZpY2UsXG5cdCkge1xuXHRcdHN1cGVyKGRiLCAoaykgPT4gYWNxdWlyZUNoYXJ0SW5zZXJ0TG9jayhyZWRpc0NsaWVudCwgayksIGNoYXJ0TG9nZ2VyU2VydmljZS5sb2dnZXIsIG5hbWUsIHNjaGVtYSwgdHJ1ZSk7XG5cdH1cblxuXHRwcm90ZWN0ZWQgYXN5bmMgdGlja01ham9yKGdyb3VwOiBzdHJpbmcpOiBQcm9taXNlPFBhcnRpYWw8S1ZzPHR5cGVvZiBzY2hlbWE+Pj4ge1xuXHRcdHJldHVybiB7fTtcblx0fVxuXG5cdHByb3RlY3RlZCBhc3luYyB0aWNrTWlub3IoKTogUHJvbWlzZTxQYXJ0aWFsPEtWczx0eXBlb2Ygc2NoZW1hPj4+IHtcblx0XHRyZXR1cm4ge307XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIHVwZGF0ZSh1c2VyOiB7IGlkOiBNaVVzZXJbJ2lkJ10sIGhvc3Q6IE1pVXNlclsnaG9zdCddIH0sIG5vdGU6IE1pTm90ZSk6IFByb21pc2U8dm9pZD4ge1xuXHRcdGNvbnN0IHByZWZpeCA9IHRoaXMudXNlckVudGl0eVNlcnZpY2UuaXNMb2NhbFVzZXIodXNlcikgPyAnbG9jYWwnIDogJ3JlbW90ZSc7XG5cdFx0dGhpcy5jb21taXQoe1xuXHRcdFx0W2Ake3ByZWZpeH0uY291bnRgXTogMSxcblx0XHR9LCBub3RlLnVzZXJJZCk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJJbmplY3RhYmxlIiwiSW5qZWN0IiwiRGF0YVNvdXJjZSIsIlJlZGlzIiwiREkiLCJVc2VyRW50aXR5U2VydmljZSIsImJpbmRUaGlzIiwiYWNxdWlyZUNoYXJ0SW5zZXJ0TG9jayIsIkNoYXJ0IiwiQ2hhcnRMb2dnZXJTZXJ2aWNlIiwibmFtZSIsInNjaGVtYSIsIlBlclVzZXJSZWFjdGlvbnNDaGFydCIsImRiIiwicmVkaXNDbGllbnQiLCJ1c2VyRW50aXR5U2VydmljZSIsImNoYXJ0TG9nZ2VyU2VydmljZSIsImsiLCJsb2dnZXIiLCJ0aWNrTWFqb3IiLCJncm91cCIsInRpY2tNaW5vciIsInVwZGF0ZSIsInVzZXIiLCJub3RlIiwicHJlZml4IiwiaXNMb2NhbFVzZXIiLCJjb21taXQiLCJ1c2VySWQiLCJyZWRpcyJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxVQUFVLEVBQUVDLE1BQU0sUUFBUSxpQkFBaUI7QUFDcEQsU0FBU0MsVUFBVSxRQUFRLFVBQVU7QUFDckMsWUFBWUMsV0FBVyxVQUFVO0FBR2pDLFNBQVNDLEVBQUUsUUFBUSx5QkFBa0I7QUFDckMsU0FBU0MsaUJBQWlCLFFBQVEsc0NBQXVDO0FBQ3pFLFNBQVNDLFFBQVEsUUFBUSx5QkFBa0I7QUFDM0MsU0FBU0Msc0JBQXNCLFFBQVEsb0NBQTZCO0FBQ3BFLE9BQU9DLFdBQVcsYUFBYTtBQUMvQixTQUFTQyxrQkFBa0IsUUFBUSwyQkFBMkI7QUFDOUQsU0FBU0MsSUFBSSxFQUFFQyxNQUFNLFFBQVEsbUNBQW1DO0FBT2hFLGVBQWUsTUFBTUMsOEJBQThCSjs7Ozs7SUFDbEQsWUFDQyxBQUNRSyxFQUFjLEVBRXRCLEFBQ1FDLFdBQXdCLEVBRWhDLEFBQVFDLGlCQUFvQyxFQUM1QyxBQUFRQyxrQkFBc0MsQ0FDN0M7UUFDRCxLQUFLLENBQUNILElBQUksQ0FBQ0ksSUFBTVYsdUJBQXVCTyxhQUFhRyxJQUFJRCxtQkFBbUJFLE1BQU0sRUFBRVIsTUFBTUMsUUFBUSxZQVIxRkUsS0FBQUEsU0FHQUMsY0FBQUEsa0JBRUFDLG9CQUFBQSx3QkFDQUMscUJBQUFBO0lBR1Q7SUFFQSxNQUFnQkcsVUFBVUMsS0FBYSxFQUF3QztRQUM5RSxPQUFPLENBQUM7SUFDVDtJQUVBLE1BQWdCQyxZQUFrRDtRQUNqRSxPQUFPLENBQUM7SUFDVDtJQUVBLE1BQ2FDLE9BQU9DLElBQWdELEVBQUVDLElBQVksRUFBaUI7UUFDbEcsTUFBTUMsU0FBUyxJQUFJLENBQUNWLGlCQUFpQixDQUFDVyxXQUFXLENBQUNILFFBQVEsVUFBVTtRQUNwRSxJQUFJLENBQUNJLE1BQU0sQ0FBQztZQUNYLENBQUMsR0FBR0YsT0FBTyxNQUFNLENBQUMsQ0FBQyxFQUFFO1FBQ3RCLEdBQUdELEtBQUtJLE1BQU07SUFDZjtBQUNEOzs7Ozs7Ozs7Ozs7MkJBM0JhZjsyQkFHQWdCOzs7O3FEQUNnQix1Q0FBQSJ9