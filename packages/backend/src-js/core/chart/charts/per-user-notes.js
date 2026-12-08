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
import { name, schema } from "./entities/per-user-notes.js";
export default class PerUserNotesChart extends Chart {
    db;
    redisClient;
    notesRepository;
    chartLoggerService;
    constructor(db, redisClient, notesRepository, chartLoggerService){
        super(db, (k)=>acquireChartInsertLock(redisClient, k), chartLoggerService.logger, name, schema, true), this.db = db, this.redisClient = redisClient, this.notesRepository = notesRepository, this.chartLoggerService = chartLoggerService;
    }
    async tickMajor(group) {
        const [count] = await Promise.all([
            this.notesRepository.countBy({
                userId: group
            })
        ]);
        return {
            total: count
        };
    }
    async tickMinor() {
        return {};
    }
    update(user, note, isAdditional) {
        this.commit({
            'total': isAdditional ? 1 : -1,
            'inc': isAdditional ? 1 : 0,
            'dec': isAdditional ? 0 : 1,
            'diffs.normal': note.replyId == null && note.renoteId == null ? isAdditional ? 1 : -1 : 0,
            'diffs.renote': note.renoteId != null ? isAdditional ? 1 : -1 : 0,
            'diffs.reply': note.replyId != null ? isAdditional ? 1 : -1 : 0,
            'diffs.withFile': note.fileIds.length > 0 ? isAdditional ? 1 : -1 : 0
        }, user.id);
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        typeof MiNote === "undefined" ? Object : MiNote,
        Boolean
    ]),
    _ts_metadata("design:returntype", void 0)
], PerUserNotesChart.prototype, "update", null);
PerUserNotesChart = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.db)),
    _ts_param(1, Inject(DI.redis)),
    _ts_param(2, Inject(DI.notesRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof DataSource === "undefined" ? Object : DataSource,
        typeof Redis === "undefined" || typeof Redis.Redis === "undefined" ? Object : Redis.Redis,
        typeof NotesRepository === "undefined" ? Object : NotesRepository,
        typeof ChartLoggerService === "undefined" ? Object : ChartLoggerService
    ])
], PerUserNotesChart);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9jb3JlL2NoYXJ0L2NoYXJ0cy9wZXItdXNlci1ub3Rlcy50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0YWJsZSwgSW5qZWN0IH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHsgRGF0YVNvdXJjZSB9IGZyb20gJ3R5cGVvcm0nO1xuaW1wb3J0ICogYXMgUmVkaXMgZnJvbSAnaW9yZWRpcyc7XG5pbXBvcnQgdHlwZSB7IE1pVXNlciB9IGZyb20gJ0AvbW9kZWxzL1VzZXIuanMnO1xuaW1wb3J0IHR5cGUgeyBNaU5vdGUgfSBmcm9tICdAL21vZGVscy9Ob3RlLmpzJztcbmltcG9ydCB7IERJIH0gZnJvbSAnQC9kaS1zeW1ib2xzLmpzJztcbmltcG9ydCB0eXBlIHsgTm90ZXNSZXBvc2l0b3J5IH0gZnJvbSAnQC9tb2RlbHMvXy5qcyc7XG5pbXBvcnQgeyBiaW5kVGhpcyB9IGZyb20gJ0AvZGVjb3JhdG9ycy5qcyc7XG5pbXBvcnQgeyBhY3F1aXJlQ2hhcnRJbnNlcnRMb2NrIH0gZnJvbSAnQC9taXNjL2Rpc3RyaWJ1dGVkLWxvY2suanMnO1xuaW1wb3J0IENoYXJ0IGZyb20gJy4uL2NvcmUuanMnO1xuaW1wb3J0IHsgQ2hhcnRMb2dnZXJTZXJ2aWNlIH0gZnJvbSAnLi4vQ2hhcnRMb2dnZXJTZXJ2aWNlLmpzJztcbmltcG9ydCB7IG5hbWUsIHNjaGVtYSB9IGZyb20gJy4vZW50aXRpZXMvcGVyLXVzZXItbm90ZXMuanMnO1xuaW1wb3J0IHR5cGUgeyBLVnMgfSBmcm9tICcuLi9jb3JlLmpzJztcblxuLyoqXG4gKiDjg6bjg7zjgrbjg7zjgZTjgajjga7jg47jg7zjg4jjgavplqLjgZnjgovjg4Hjg6Pjg7zjg4hcbiAqL1xuQEluamVjdGFibGUoKVxuZXhwb3J0IGRlZmF1bHQgY2xhc3MgUGVyVXNlck5vdGVzQ2hhcnQgZXh0ZW5kcyBDaGFydDx0eXBlb2Ygc2NoZW1hPiB7IC8vIGVzbGludC1kaXNhYmxlLWxpbmUgaW1wb3J0L25vLWRlZmF1bHQtZXhwb3J0XG5cdGNvbnN0cnVjdG9yKFxuXHRcdEBJbmplY3QoREkuZGIpXG5cdFx0cHJpdmF0ZSBkYjogRGF0YVNvdXJjZSxcblxuXHRcdEBJbmplY3QoREkucmVkaXMpXG5cdFx0cHJpdmF0ZSByZWRpc0NsaWVudDogUmVkaXMuUmVkaXMsXG5cblx0XHRASW5qZWN0KERJLm5vdGVzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIG5vdGVzUmVwb3NpdG9yeTogTm90ZXNSZXBvc2l0b3J5LFxuXG5cdFx0cHJpdmF0ZSBjaGFydExvZ2dlclNlcnZpY2U6IENoYXJ0TG9nZ2VyU2VydmljZSxcblx0KSB7XG5cdFx0c3VwZXIoZGIsIChrKSA9PiBhY3F1aXJlQ2hhcnRJbnNlcnRMb2NrKHJlZGlzQ2xpZW50LCBrKSwgY2hhcnRMb2dnZXJTZXJ2aWNlLmxvZ2dlciwgbmFtZSwgc2NoZW1hLCB0cnVlKTtcblx0fVxuXG5cdHByb3RlY3RlZCBhc3luYyB0aWNrTWFqb3IoZ3JvdXA6IHN0cmluZyk6IFByb21pc2U8UGFydGlhbDxLVnM8dHlwZW9mIHNjaGVtYT4+PiB7XG5cdFx0Y29uc3QgW2NvdW50XSA9IGF3YWl0IFByb21pc2UuYWxsKFtcblx0XHRcdHRoaXMubm90ZXNSZXBvc2l0b3J5LmNvdW50QnkoeyB1c2VySWQ6IGdyb3VwIH0pLFxuXHRcdF0pO1xuXG5cdFx0cmV0dXJuIHtcblx0XHRcdHRvdGFsOiBjb3VudCxcblx0XHR9O1xuXHR9XG5cblx0cHJvdGVjdGVkIGFzeW5jIHRpY2tNaW5vcigpOiBQcm9taXNlPFBhcnRpYWw8S1ZzPHR5cGVvZiBzY2hlbWE+Pj4ge1xuXHRcdHJldHVybiB7fTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgdXBkYXRlKHVzZXI6IHsgaWQ6IE1pVXNlclsnaWQnXSB9LCBub3RlOiBNaU5vdGUsIGlzQWRkaXRpb25hbDogYm9vbGVhbik6IHZvaWQge1xuXHRcdHRoaXMuY29tbWl0KHtcblx0XHRcdCd0b3RhbCc6IGlzQWRkaXRpb25hbCA/IDEgOiAtMSxcblx0XHRcdCdpbmMnOiBpc0FkZGl0aW9uYWwgPyAxIDogMCxcblx0XHRcdCdkZWMnOiBpc0FkZGl0aW9uYWwgPyAwIDogMSxcblx0XHRcdCdkaWZmcy5ub3JtYWwnOiBub3RlLnJlcGx5SWQgPT0gbnVsbCAmJiBub3RlLnJlbm90ZUlkID09IG51bGwgPyAoaXNBZGRpdGlvbmFsID8gMSA6IC0xKSA6IDAsXG5cdFx0XHQnZGlmZnMucmVub3RlJzogbm90ZS5yZW5vdGVJZCAhPSBudWxsID8gKGlzQWRkaXRpb25hbCA/IDEgOiAtMSkgOiAwLFxuXHRcdFx0J2RpZmZzLnJlcGx5Jzogbm90ZS5yZXBseUlkICE9IG51bGwgPyAoaXNBZGRpdGlvbmFsID8gMSA6IC0xKSA6IDAsXG5cdFx0XHQnZGlmZnMud2l0aEZpbGUnOiBub3RlLmZpbGVJZHMubGVuZ3RoID4gMCA/IChpc0FkZGl0aW9uYWwgPyAxIDogLTEpIDogMCxcblx0XHR9LCB1c2VyLmlkKTtcblx0fVxufVxuIl0sIm5hbWVzIjpbIkluamVjdGFibGUiLCJJbmplY3QiLCJEYXRhU291cmNlIiwiUmVkaXMiLCJESSIsImJpbmRUaGlzIiwiYWNxdWlyZUNoYXJ0SW5zZXJ0TG9jayIsIkNoYXJ0IiwiQ2hhcnRMb2dnZXJTZXJ2aWNlIiwibmFtZSIsInNjaGVtYSIsIlBlclVzZXJOb3Rlc0NoYXJ0IiwiZGIiLCJyZWRpc0NsaWVudCIsIm5vdGVzUmVwb3NpdG9yeSIsImNoYXJ0TG9nZ2VyU2VydmljZSIsImsiLCJsb2dnZXIiLCJ0aWNrTWFqb3IiLCJncm91cCIsImNvdW50IiwiUHJvbWlzZSIsImFsbCIsImNvdW50QnkiLCJ1c2VySWQiLCJ0b3RhbCIsInRpY2tNaW5vciIsInVwZGF0ZSIsInVzZXIiLCJub3RlIiwiaXNBZGRpdGlvbmFsIiwiY29tbWl0IiwicmVwbHlJZCIsInJlbm90ZUlkIiwiZmlsZUlkcyIsImxlbmd0aCIsImlkIiwicmVkaXMiXSwibWFwcGluZ3MiOiI7Ozs7Ozs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBU0EsVUFBVSxFQUFFQyxNQUFNLFFBQVEsaUJBQWlCO0FBQ3BELFNBQVNDLFVBQVUsUUFBUSxVQUFVO0FBQ3JDLFlBQVlDLFdBQVcsVUFBVTtBQUdqQyxTQUFTQyxFQUFFLFFBQVEseUJBQWtCO0FBRXJDLFNBQVNDLFFBQVEsUUFBUSx5QkFBa0I7QUFDM0MsU0FBU0Msc0JBQXNCLFFBQVEsb0NBQTZCO0FBQ3BFLE9BQU9DLFdBQVcsYUFBYTtBQUMvQixTQUFTQyxrQkFBa0IsUUFBUSwyQkFBMkI7QUFDOUQsU0FBU0MsSUFBSSxFQUFFQyxNQUFNLFFBQVEsK0JBQStCO0FBTzVELGVBQWUsTUFBTUMsMEJBQTBCSjs7Ozs7SUFDOUMsWUFDQyxBQUNRSyxFQUFjLEVBRXRCLEFBQ1FDLFdBQXdCLEVBRWhDLEFBQ1FDLGVBQWdDLEVBRXhDLEFBQVFDLGtCQUFzQyxDQUM3QztRQUNELEtBQUssQ0FBQ0gsSUFBSSxDQUFDSSxJQUFNVix1QkFBdUJPLGFBQWFHLElBQUlELG1CQUFtQkUsTUFBTSxFQUFFUixNQUFNQyxRQUFRLFlBVjFGRSxLQUFBQSxTQUdBQyxjQUFBQSxrQkFHQUMsa0JBQUFBLHNCQUVBQyxxQkFBQUE7SUFHVDtJQUVBLE1BQWdCRyxVQUFVQyxLQUFhLEVBQXdDO1FBQzlFLE1BQU0sQ0FBQ0MsTUFBTSxHQUFHLE1BQU1DLFFBQVFDLEdBQUcsQ0FBQztZQUNqQyxJQUFJLENBQUNSLGVBQWUsQ0FBQ1MsT0FBTyxDQUFDO2dCQUFFQyxRQUFRTDtZQUFNO1NBQzdDO1FBRUQsT0FBTztZQUNOTSxPQUFPTDtRQUNSO0lBQ0Q7SUFFQSxNQUFnQk0sWUFBa0Q7UUFDakUsT0FBTyxDQUFDO0lBQ1Q7SUFHT0MsT0FBT0MsSUFBMEIsRUFBRUMsSUFBWSxFQUFFQyxZQUFxQixFQUFRO1FBQ3BGLElBQUksQ0FBQ0MsTUFBTSxDQUFDO1lBQ1gsU0FBU0QsZUFBZSxJQUFJLENBQUM7WUFDN0IsT0FBT0EsZUFBZSxJQUFJO1lBQzFCLE9BQU9BLGVBQWUsSUFBSTtZQUMxQixnQkFBZ0JELEtBQUtHLE9BQU8sSUFBSSxRQUFRSCxLQUFLSSxRQUFRLElBQUksT0FBUUgsZUFBZSxJQUFJLENBQUMsSUFBSztZQUMxRixnQkFBZ0JELEtBQUtJLFFBQVEsSUFBSSxPQUFRSCxlQUFlLElBQUksQ0FBQyxJQUFLO1lBQ2xFLGVBQWVELEtBQUtHLE9BQU8sSUFBSSxPQUFRRixlQUFlLElBQUksQ0FBQyxJQUFLO1lBQ2hFLGtCQUFrQkQsS0FBS0ssT0FBTyxDQUFDQyxNQUFNLEdBQUcsSUFBS0wsZUFBZSxJQUFJLENBQUMsSUFBSztRQUN2RSxHQUFHRixLQUFLUSxFQUFFO0lBQ1g7QUFDRDs7Ozs7Ozs7OzJDQVhpRjs7OzsyQkE3QnBFeEI7MkJBR0F5QjsyQkFHQXZCOzs7O3FEQUZnQix1Q0FBQSJ9