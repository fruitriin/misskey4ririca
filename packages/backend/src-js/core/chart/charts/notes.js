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
import { Not, IsNull, DataSource } from "typeorm";
import * as Redis from "ioredis";
import { DI } from "../../../di-symbols.js";
import { bindThis } from "../../../decorators.js";
import { acquireChartInsertLock } from "../../../misc/distributed-lock.js";
import Chart from "../core.js";
import { ChartLoggerService } from "../ChartLoggerService.js";
import { name, schema } from "./entities/notes.js";
export default class NotesChart extends Chart {
    db;
    redisClient;
    notesRepository;
    chartLoggerService;
    constructor(db, redisClient, notesRepository, chartLoggerService){
        super(db, (k)=>acquireChartInsertLock(redisClient, k), chartLoggerService.logger, name, schema), this.db = db, this.redisClient = redisClient, this.notesRepository = notesRepository, this.chartLoggerService = chartLoggerService;
    }
    async tickMajor() {
        const [localCount, remoteCount] = await Promise.all([
            this.notesRepository.countBy({
                userHost: IsNull()
            }),
            this.notesRepository.countBy({
                userHost: Not(IsNull())
            })
        ]);
        return {
            'local.total': localCount,
            'remote.total': remoteCount
        };
    }
    async tickMinor() {
        return {};
    }
    async update(note, isAdditional) {
        const prefix = note.userHost === null ? 'local' : 'remote';
        await this.commit({
            [`${prefix}.total`]: isAdditional ? 1 : -1,
            [`${prefix}.inc`]: isAdditional ? 1 : 0,
            [`${prefix}.dec`]: isAdditional ? 0 : 1,
            [`${prefix}.diffs.normal`]: note.replyId == null && note.renoteId == null ? isAdditional ? 1 : -1 : 0,
            [`${prefix}.diffs.renote`]: note.renoteId != null ? isAdditional ? 1 : -1 : 0,
            [`${prefix}.diffs.reply`]: note.replyId != null ? isAdditional ? 1 : -1 : 0,
            [`${prefix}.diffs.withFile`]: note.fileIds.length > 0 ? isAdditional ? 1 : -1 : 0
        });
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiNote === "undefined" ? Object : MiNote,
        Boolean
    ]),
    _ts_metadata("design:returntype", Promise)
], NotesChart.prototype, "update", null);
NotesChart = _ts_decorate([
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
], NotesChart);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9jb3JlL2NoYXJ0L2NoYXJ0cy9ub3Rlcy50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0YWJsZSwgSW5qZWN0IH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHsgTm90LCBJc051bGwsIERhdGFTb3VyY2UgfSBmcm9tICd0eXBlb3JtJztcbmltcG9ydCAqIGFzIFJlZGlzIGZyb20gJ2lvcmVkaXMnO1xuaW1wb3J0IHR5cGUgeyBOb3Rlc1JlcG9zaXRvcnkgfSBmcm9tICdAL21vZGVscy9fLmpzJztcbmltcG9ydCB0eXBlIHsgTWlOb3RlIH0gZnJvbSAnQC9tb2RlbHMvTm90ZS5qcyc7XG5pbXBvcnQgeyBESSB9IGZyb20gJ0AvZGktc3ltYm9scy5qcyc7XG5pbXBvcnQgeyBiaW5kVGhpcyB9IGZyb20gJ0AvZGVjb3JhdG9ycy5qcyc7XG5pbXBvcnQgeyBhY3F1aXJlQ2hhcnRJbnNlcnRMb2NrIH0gZnJvbSAnQC9taXNjL2Rpc3RyaWJ1dGVkLWxvY2suanMnO1xuaW1wb3J0IENoYXJ0IGZyb20gJy4uL2NvcmUuanMnO1xuaW1wb3J0IHsgQ2hhcnRMb2dnZXJTZXJ2aWNlIH0gZnJvbSAnLi4vQ2hhcnRMb2dnZXJTZXJ2aWNlLmpzJztcbmltcG9ydCB7IG5hbWUsIHNjaGVtYSB9IGZyb20gJy4vZW50aXRpZXMvbm90ZXMuanMnO1xuaW1wb3J0IHR5cGUgeyBLVnMgfSBmcm9tICcuLi9jb3JlLmpzJztcblxuLyoqXG4gKiDjg47jg7zjg4jjgavplqLjgZnjgovjg4Hjg6Pjg7zjg4hcbiAqL1xuQEluamVjdGFibGUoKVxuZXhwb3J0IGRlZmF1bHQgY2xhc3MgTm90ZXNDaGFydCBleHRlbmRzIENoYXJ0PHR5cGVvZiBzY2hlbWE+IHsgLy8gZXNsaW50LWRpc2FibGUtbGluZSBpbXBvcnQvbm8tZGVmYXVsdC1leHBvcnRcblx0Y29uc3RydWN0b3IoXG5cdFx0QEluamVjdChESS5kYilcblx0XHRwcml2YXRlIGRiOiBEYXRhU291cmNlLFxuXG5cdFx0QEluamVjdChESS5yZWRpcylcblx0XHRwcml2YXRlIHJlZGlzQ2xpZW50OiBSZWRpcy5SZWRpcyxcblxuXHRcdEBJbmplY3QoREkubm90ZXNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgbm90ZXNSZXBvc2l0b3J5OiBOb3Rlc1JlcG9zaXRvcnksXG5cblx0XHRwcml2YXRlIGNoYXJ0TG9nZ2VyU2VydmljZTogQ2hhcnRMb2dnZXJTZXJ2aWNlLFxuXHQpIHtcblx0XHRzdXBlcihkYiwgKGspID0+IGFjcXVpcmVDaGFydEluc2VydExvY2socmVkaXNDbGllbnQsIGspLCBjaGFydExvZ2dlclNlcnZpY2UubG9nZ2VyLCBuYW1lLCBzY2hlbWEpO1xuXHR9XG5cblx0cHJvdGVjdGVkIGFzeW5jIHRpY2tNYWpvcigpOiBQcm9taXNlPFBhcnRpYWw8S1ZzPHR5cGVvZiBzY2hlbWE+Pj4ge1xuXHRcdGNvbnN0IFtsb2NhbENvdW50LCByZW1vdGVDb3VudF0gPSBhd2FpdCBQcm9taXNlLmFsbChbXG5cdFx0XHR0aGlzLm5vdGVzUmVwb3NpdG9yeS5jb3VudEJ5KHsgdXNlckhvc3Q6IElzTnVsbCgpIH0pLFxuXHRcdFx0dGhpcy5ub3Rlc1JlcG9zaXRvcnkuY291bnRCeSh7IHVzZXJIb3N0OiBOb3QoSXNOdWxsKCkpIH0pLFxuXHRcdF0pO1xuXG5cdFx0cmV0dXJuIHtcblx0XHRcdCdsb2NhbC50b3RhbCc6IGxvY2FsQ291bnQsXG5cdFx0XHQncmVtb3RlLnRvdGFsJzogcmVtb3RlQ291bnQsXG5cdFx0fTtcblx0fVxuXG5cdHByb3RlY3RlZCBhc3luYyB0aWNrTWlub3IoKTogUHJvbWlzZTxQYXJ0aWFsPEtWczx0eXBlb2Ygc2NoZW1hPj4+IHtcblx0XHRyZXR1cm4ge307XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIHVwZGF0ZShub3RlOiBNaU5vdGUsIGlzQWRkaXRpb25hbDogYm9vbGVhbik6IFByb21pc2U8dm9pZD4ge1xuXHRcdGNvbnN0IHByZWZpeCA9IG5vdGUudXNlckhvc3QgPT09IG51bGwgPyAnbG9jYWwnIDogJ3JlbW90ZSc7XG5cblx0XHRhd2FpdCB0aGlzLmNvbW1pdCh7XG5cdFx0XHRbYCR7cHJlZml4fS50b3RhbGBdOiBpc0FkZGl0aW9uYWwgPyAxIDogLTEsXG5cdFx0XHRbYCR7cHJlZml4fS5pbmNgXTogaXNBZGRpdGlvbmFsID8gMSA6IDAsXG5cdFx0XHRbYCR7cHJlZml4fS5kZWNgXTogaXNBZGRpdGlvbmFsID8gMCA6IDEsXG5cdFx0XHRbYCR7cHJlZml4fS5kaWZmcy5ub3JtYWxgXTogbm90ZS5yZXBseUlkID09IG51bGwgJiYgbm90ZS5yZW5vdGVJZCA9PSBudWxsID8gKGlzQWRkaXRpb25hbCA/IDEgOiAtMSkgOiAwLFxuXHRcdFx0W2Ake3ByZWZpeH0uZGlmZnMucmVub3RlYF06IG5vdGUucmVub3RlSWQgIT0gbnVsbCA/IChpc0FkZGl0aW9uYWwgPyAxIDogLTEpIDogMCxcblx0XHRcdFtgJHtwcmVmaXh9LmRpZmZzLnJlcGx5YF06IG5vdGUucmVwbHlJZCAhPSBudWxsID8gKGlzQWRkaXRpb25hbCA/IDEgOiAtMSkgOiAwLFxuXHRcdFx0W2Ake3ByZWZpeH0uZGlmZnMud2l0aEZpbGVgXTogbm90ZS5maWxlSWRzLmxlbmd0aCA+IDAgPyAoaXNBZGRpdGlvbmFsID8gMSA6IC0xKSA6IDAsXG5cdFx0fSk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJJbmplY3RhYmxlIiwiSW5qZWN0IiwiTm90IiwiSXNOdWxsIiwiRGF0YVNvdXJjZSIsIlJlZGlzIiwiREkiLCJiaW5kVGhpcyIsImFjcXVpcmVDaGFydEluc2VydExvY2siLCJDaGFydCIsIkNoYXJ0TG9nZ2VyU2VydmljZSIsIm5hbWUiLCJzY2hlbWEiLCJOb3Rlc0NoYXJ0IiwiZGIiLCJyZWRpc0NsaWVudCIsIm5vdGVzUmVwb3NpdG9yeSIsImNoYXJ0TG9nZ2VyU2VydmljZSIsImsiLCJsb2dnZXIiLCJ0aWNrTWFqb3IiLCJsb2NhbENvdW50IiwicmVtb3RlQ291bnQiLCJQcm9taXNlIiwiYWxsIiwiY291bnRCeSIsInVzZXJIb3N0IiwidGlja01pbm9yIiwidXBkYXRlIiwibm90ZSIsImlzQWRkaXRpb25hbCIsInByZWZpeCIsImNvbW1pdCIsInJlcGx5SWQiLCJyZW5vdGVJZCIsImZpbGVJZHMiLCJsZW5ndGgiLCJyZWRpcyJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxVQUFVLEVBQUVDLE1BQU0sUUFBUSxpQkFBaUI7QUFDcEQsU0FBU0MsR0FBRyxFQUFFQyxNQUFNLEVBQUVDLFVBQVUsUUFBUSxVQUFVO0FBQ2xELFlBQVlDLFdBQVcsVUFBVTtBQUdqQyxTQUFTQyxFQUFFLFFBQVEseUJBQWtCO0FBQ3JDLFNBQVNDLFFBQVEsUUFBUSx5QkFBa0I7QUFDM0MsU0FBU0Msc0JBQXNCLFFBQVEsb0NBQTZCO0FBQ3BFLE9BQU9DLFdBQVcsYUFBYTtBQUMvQixTQUFTQyxrQkFBa0IsUUFBUSwyQkFBMkI7QUFDOUQsU0FBU0MsSUFBSSxFQUFFQyxNQUFNLFFBQVEsc0JBQXNCO0FBT25ELGVBQWUsTUFBTUMsbUJBQW1CSjs7Ozs7SUFDdkMsWUFDQyxBQUNRSyxFQUFjLEVBRXRCLEFBQ1FDLFdBQXdCLEVBRWhDLEFBQ1FDLGVBQWdDLEVBRXhDLEFBQVFDLGtCQUFzQyxDQUM3QztRQUNELEtBQUssQ0FBQ0gsSUFBSSxDQUFDSSxJQUFNVix1QkFBdUJPLGFBQWFHLElBQUlELG1CQUFtQkUsTUFBTSxFQUFFUixNQUFNQyxjQVZsRkUsS0FBQUEsU0FHQUMsY0FBQUEsa0JBR0FDLGtCQUFBQSxzQkFFQUMscUJBQUFBO0lBR1Q7SUFFQSxNQUFnQkcsWUFBa0Q7UUFDakUsTUFBTSxDQUFDQyxZQUFZQyxZQUFZLEdBQUcsTUFBTUMsUUFBUUMsR0FBRyxDQUFDO1lBQ25ELElBQUksQ0FBQ1IsZUFBZSxDQUFDUyxPQUFPLENBQUM7Z0JBQUVDLFVBQVV2QjtZQUFTO1lBQ2xELElBQUksQ0FBQ2EsZUFBZSxDQUFDUyxPQUFPLENBQUM7Z0JBQUVDLFVBQVV4QixJQUFJQztZQUFVO1NBQ3ZEO1FBRUQsT0FBTztZQUNOLGVBQWVrQjtZQUNmLGdCQUFnQkM7UUFDakI7SUFDRDtJQUVBLE1BQWdCSyxZQUFrRDtRQUNqRSxPQUFPLENBQUM7SUFDVDtJQUVBLE1BQ2FDLE9BQU9DLElBQVksRUFBRUMsWUFBcUIsRUFBaUI7UUFDdkUsTUFBTUMsU0FBU0YsS0FBS0gsUUFBUSxLQUFLLE9BQU8sVUFBVTtRQUVsRCxNQUFNLElBQUksQ0FBQ00sTUFBTSxDQUFDO1lBQ2pCLENBQUMsR0FBR0QsT0FBTyxNQUFNLENBQUMsQ0FBQyxFQUFFRCxlQUFlLElBQUksQ0FBQztZQUN6QyxDQUFDLEdBQUdDLE9BQU8sSUFBSSxDQUFDLENBQUMsRUFBRUQsZUFBZSxJQUFJO1lBQ3RDLENBQUMsR0FBR0MsT0FBTyxJQUFJLENBQUMsQ0FBQyxFQUFFRCxlQUFlLElBQUk7WUFDdEMsQ0FBQyxHQUFHQyxPQUFPLGFBQWEsQ0FBQyxDQUFDLEVBQUVGLEtBQUtJLE9BQU8sSUFBSSxRQUFRSixLQUFLSyxRQUFRLElBQUksT0FBUUosZUFBZSxJQUFJLENBQUMsSUFBSztZQUN0RyxDQUFDLEdBQUdDLE9BQU8sYUFBYSxDQUFDLENBQUMsRUFBRUYsS0FBS0ssUUFBUSxJQUFJLE9BQVFKLGVBQWUsSUFBSSxDQUFDLElBQUs7WUFDOUUsQ0FBQyxHQUFHQyxPQUFPLFlBQVksQ0FBQyxDQUFDLEVBQUVGLEtBQUtJLE9BQU8sSUFBSSxPQUFRSCxlQUFlLElBQUksQ0FBQyxJQUFLO1lBQzVFLENBQUMsR0FBR0MsT0FBTyxlQUFlLENBQUMsQ0FBQyxFQUFFRixLQUFLTSxPQUFPLENBQUNDLE1BQU0sR0FBRyxJQUFLTixlQUFlLElBQUksQ0FBQyxJQUFLO1FBQ25GO0lBQ0Q7QUFDRDs7Ozs7Ozs7Ozs7OzJCQTVDYWhCOzJCQUdBdUI7MkJBR0FyQjs7OztxREFGZ0IsdUNBQUEifQ==