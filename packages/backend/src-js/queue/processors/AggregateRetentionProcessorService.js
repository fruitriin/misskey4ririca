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
 */ import { Inject, Injectable } from "@nestjs/common";
import { IsNull, MoreThan } from "typeorm";
import { DI } from "../../di-symbols.js";
import { bindThis } from "../../decorators.js";
import { deepClone } from "../../misc/clone.js";
import { IdService } from "../../core/IdService.js";
import { isDuplicateKeyValueError } from "../../misc/is-duplicate-key-value-error.js";
import { QueueLoggerService } from "../QueueLoggerService.js";
export class AggregateRetentionProcessorService {
    usersRepository;
    retentionAggregationsRepository;
    idService;
    queueLoggerService;
    logger;
    constructor(usersRepository, retentionAggregationsRepository, idService, queueLoggerService){
        this.usersRepository = usersRepository;
        this.retentionAggregationsRepository = retentionAggregationsRepository;
        this.idService = idService;
        this.queueLoggerService = queueLoggerService;
        this.logger = this.queueLoggerService.logger.createSubLogger('aggregate-retention');
    }
    async process() {
        this.logger.info('Aggregating retention...');
        const now = new Date();
        const dateKey = `${now.getFullYear()}-${now.getMonth() + 1}-${now.getDate()}`;
        // 過去(だいたい)30日分のレコードを取得
        const pastRecords = await this.retentionAggregationsRepository.findBy({
            createdAt: MoreThan(new Date(Date.now() - 1000 * 60 * 60 * 24 * 31))
        });
        // 今日登録したユーザーを全て取得
        const targetUsers = await this.usersRepository.findBy({
            host: IsNull(),
            id: MoreThan(this.idService.gen(Date.now() - 1000 * 60 * 60 * 24))
        });
        const targetUserIds = targetUsers.map((u)=>u.id);
        try {
            await this.retentionAggregationsRepository.insert({
                id: this.idService.gen(),
                createdAt: now,
                updatedAt: now,
                dateKey,
                userIds: targetUserIds,
                usersCount: targetUserIds.length
            });
        } catch (err) {
            if (isDuplicateKeyValueError(err)) {
                this.logger.succ('Skip because it has already been processed by another worker.');
                return;
            }
            throw err;
        }
        // 今日活動したユーザーを全て取得
        const activeUsers = await this.usersRepository.findBy({
            host: IsNull(),
            lastActiveDate: MoreThan(new Date(Date.now() - 1000 * 60 * 60 * 24))
        });
        const activeUsersIds = activeUsers.map((u)=>u.id);
        for (const record of pastRecords){
            const retention = record.userIds.filter((id)=>activeUsersIds.includes(id)).length;
            const data = deepClone(record.data);
            data[dateKey] = retention;
            this.retentionAggregationsRepository.update(record.id, {
                updatedAt: now,
                data
            });
        }
        this.logger.succ('Retention aggregated.');
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", []),
    _ts_metadata("design:returntype", Promise)
], AggregateRetentionProcessorService.prototype, "process", null);
AggregateRetentionProcessorService = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.usersRepository)),
    _ts_param(1, Inject(DI.retentionAggregationsRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof UsersRepository === "undefined" ? Object : UsersRepository,
        typeof RetentionAggregationsRepository === "undefined" ? Object : RetentionAggregationsRepository,
        typeof IdService === "undefined" ? Object : IdService,
        typeof QueueLoggerService === "undefined" ? Object : QueueLoggerService
    ])
], AggregateRetentionProcessorService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uL3NyYy9xdWV1ZS9wcm9jZXNzb3JzL0FnZ3JlZ2F0ZVJldGVudGlvblByb2Nlc3NvclNlcnZpY2UudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEluamVjdCwgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB7IElzTnVsbCwgTW9yZVRoYW4gfSBmcm9tICd0eXBlb3JtJztcbmltcG9ydCB7IERJIH0gZnJvbSAnQC9kaS1zeW1ib2xzLmpzJztcbmltcG9ydCB0eXBlIExvZ2dlciBmcm9tICdAL2xvZ2dlci5qcyc7XG5pbXBvcnQgeyBiaW5kVGhpcyB9IGZyb20gJ0AvZGVjb3JhdG9ycy5qcyc7XG5pbXBvcnQgdHlwZSB7IFJldGVudGlvbkFnZ3JlZ2F0aW9uc1JlcG9zaXRvcnksIFVzZXJzUmVwb3NpdG9yeSB9IGZyb20gJ0AvbW9kZWxzL18uanMnO1xuaW1wb3J0IHsgZGVlcENsb25lIH0gZnJvbSAnQC9taXNjL2Nsb25lLmpzJztcbmltcG9ydCB7IElkU2VydmljZSB9IGZyb20gJ0AvY29yZS9JZFNlcnZpY2UuanMnO1xuaW1wb3J0IHsgaXNEdXBsaWNhdGVLZXlWYWx1ZUVycm9yIH0gZnJvbSAnQC9taXNjL2lzLWR1cGxpY2F0ZS1rZXktdmFsdWUtZXJyb3IuanMnO1xuaW1wb3J0IHsgUXVldWVMb2dnZXJTZXJ2aWNlIH0gZnJvbSAnLi4vUXVldWVMb2dnZXJTZXJ2aWNlLmpzJztcbmltcG9ydCB0eXBlICogYXMgQnVsbCBmcm9tICdidWxsbXEnO1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgY2xhc3MgQWdncmVnYXRlUmV0ZW50aW9uUHJvY2Vzc29yU2VydmljZSB7XG5cdHByaXZhdGUgbG9nZ2VyOiBMb2dnZXI7XG5cblx0Y29uc3RydWN0b3IoXG5cdFx0QEluamVjdChESS51c2Vyc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSB1c2Vyc1JlcG9zaXRvcnk6IFVzZXJzUmVwb3NpdG9yeSxcblxuXHRcdEBJbmplY3QoREkucmV0ZW50aW9uQWdncmVnYXRpb25zUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIHJldGVudGlvbkFnZ3JlZ2F0aW9uc1JlcG9zaXRvcnk6IFJldGVudGlvbkFnZ3JlZ2F0aW9uc1JlcG9zaXRvcnksXG5cblx0XHRwcml2YXRlIGlkU2VydmljZTogSWRTZXJ2aWNlLFxuXHRcdHByaXZhdGUgcXVldWVMb2dnZXJTZXJ2aWNlOiBRdWV1ZUxvZ2dlclNlcnZpY2UsXG5cdCkge1xuXHRcdHRoaXMubG9nZ2VyID0gdGhpcy5xdWV1ZUxvZ2dlclNlcnZpY2UubG9nZ2VyLmNyZWF0ZVN1YkxvZ2dlcignYWdncmVnYXRlLXJldGVudGlvbicpO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyBwcm9jZXNzKCk6IFByb21pc2U8dm9pZD4ge1xuXHRcdHRoaXMubG9nZ2VyLmluZm8oJ0FnZ3JlZ2F0aW5nIHJldGVudGlvbi4uLicpO1xuXG5cdFx0Y29uc3Qgbm93ID0gbmV3IERhdGUoKTtcblx0XHRjb25zdCBkYXRlS2V5ID0gYCR7bm93LmdldEZ1bGxZZWFyKCl9LSR7bm93LmdldE1vbnRoKCkgKyAxfS0ke25vdy5nZXREYXRlKCl9YDtcblxuXHRcdC8vIOmBjuWOuyjjgaDjgYTjgZ/jgYQpMzDml6XliIbjga7jg6zjgrPjg7zjg4njgpLlj5blvpdcblx0XHRjb25zdCBwYXN0UmVjb3JkcyA9IGF3YWl0IHRoaXMucmV0ZW50aW9uQWdncmVnYXRpb25zUmVwb3NpdG9yeS5maW5kQnkoe1xuXHRcdFx0Y3JlYXRlZEF0OiBNb3JlVGhhbihuZXcgRGF0ZShEYXRlLm5vdygpIC0gKDEwMDAgKiA2MCAqIDYwICogMjQgKiAzMSkpKSxcblx0XHR9KTtcblxuXHRcdC8vIOS7iuaXpeeZu+mMsuOBl+OBn+ODpuODvOOCtuODvOOCkuWFqOOBpuWPluW+l1xuXHRcdGNvbnN0IHRhcmdldFVzZXJzID0gYXdhaXQgdGhpcy51c2Vyc1JlcG9zaXRvcnkuZmluZEJ5KHtcblx0XHRcdGhvc3Q6IElzTnVsbCgpLFxuXHRcdFx0aWQ6IE1vcmVUaGFuKHRoaXMuaWRTZXJ2aWNlLmdlbihEYXRlLm5vdygpIC0gKDEwMDAgKiA2MCAqIDYwICogMjQpKSksXG5cdFx0fSk7XG5cdFx0Y29uc3QgdGFyZ2V0VXNlcklkcyA9IHRhcmdldFVzZXJzLm1hcCh1ID0+IHUuaWQpO1xuXG5cdFx0dHJ5IHtcblx0XHRcdGF3YWl0IHRoaXMucmV0ZW50aW9uQWdncmVnYXRpb25zUmVwb3NpdG9yeS5pbnNlcnQoe1xuXHRcdFx0XHRpZDogdGhpcy5pZFNlcnZpY2UuZ2VuKCksXG5cdFx0XHRcdGNyZWF0ZWRBdDogbm93LFxuXHRcdFx0XHR1cGRhdGVkQXQ6IG5vdyxcblx0XHRcdFx0ZGF0ZUtleSxcblx0XHRcdFx0dXNlcklkczogdGFyZ2V0VXNlcklkcyxcblx0XHRcdFx0dXNlcnNDb3VudDogdGFyZ2V0VXNlcklkcy5sZW5ndGgsXG5cdFx0XHR9KTtcblx0XHR9IGNhdGNoIChlcnIpIHtcblx0XHRcdGlmIChpc0R1cGxpY2F0ZUtleVZhbHVlRXJyb3IoZXJyKSkge1xuXHRcdFx0XHR0aGlzLmxvZ2dlci5zdWNjKCdTa2lwIGJlY2F1c2UgaXQgaGFzIGFscmVhZHkgYmVlbiBwcm9jZXNzZWQgYnkgYW5vdGhlciB3b3JrZXIuJyk7XG5cdFx0XHRcdHJldHVybjtcblx0XHRcdH1cblx0XHRcdHRocm93IGVycjtcblx0XHR9XG5cblx0XHQvLyDku4rml6XmtLvli5XjgZfjgZ/jg6bjg7zjgrbjg7zjgpLlhajjgablj5blvpdcblx0XHRjb25zdCBhY3RpdmVVc2VycyA9IGF3YWl0IHRoaXMudXNlcnNSZXBvc2l0b3J5LmZpbmRCeSh7XG5cdFx0XHRob3N0OiBJc051bGwoKSxcblx0XHRcdGxhc3RBY3RpdmVEYXRlOiBNb3JlVGhhbihuZXcgRGF0ZShEYXRlLm5vdygpIC0gKDEwMDAgKiA2MCAqIDYwICogMjQpKSksXG5cdFx0fSk7XG5cdFx0Y29uc3QgYWN0aXZlVXNlcnNJZHMgPSBhY3RpdmVVc2Vycy5tYXAodSA9PiB1LmlkKTtcblxuXHRcdGZvciAoY29uc3QgcmVjb3JkIG9mIHBhc3RSZWNvcmRzKSB7XG5cdFx0XHRjb25zdCByZXRlbnRpb24gPSByZWNvcmQudXNlcklkcy5maWx0ZXIoaWQgPT4gYWN0aXZlVXNlcnNJZHMuaW5jbHVkZXMoaWQpKS5sZW5ndGg7XG5cblx0XHRcdGNvbnN0IGRhdGEgPSBkZWVwQ2xvbmUocmVjb3JkLmRhdGEpO1xuXHRcdFx0ZGF0YVtkYXRlS2V5XSA9IHJldGVudGlvbjtcblxuXHRcdFx0dGhpcy5yZXRlbnRpb25BZ2dyZWdhdGlvbnNSZXBvc2l0b3J5LnVwZGF0ZShyZWNvcmQuaWQsIHtcblx0XHRcdFx0dXBkYXRlZEF0OiBub3csXG5cdFx0XHRcdGRhdGEsXG5cdFx0XHR9KTtcblx0XHR9XG5cblx0XHR0aGlzLmxvZ2dlci5zdWNjKCdSZXRlbnRpb24gYWdncmVnYXRlZC4nKTtcblx0fVxufVxuIl0sIm5hbWVzIjpbIkluamVjdCIsIkluamVjdGFibGUiLCJJc051bGwiLCJNb3JlVGhhbiIsIkRJIiwiYmluZFRoaXMiLCJkZWVwQ2xvbmUiLCJJZFNlcnZpY2UiLCJpc0R1cGxpY2F0ZUtleVZhbHVlRXJyb3IiLCJRdWV1ZUxvZ2dlclNlcnZpY2UiLCJBZ2dyZWdhdGVSZXRlbnRpb25Qcm9jZXNzb3JTZXJ2aWNlIiwibG9nZ2VyIiwidXNlcnNSZXBvc2l0b3J5IiwicmV0ZW50aW9uQWdncmVnYXRpb25zUmVwb3NpdG9yeSIsImlkU2VydmljZSIsInF1ZXVlTG9nZ2VyU2VydmljZSIsImNyZWF0ZVN1YkxvZ2dlciIsInByb2Nlc3MiLCJpbmZvIiwibm93IiwiRGF0ZSIsImRhdGVLZXkiLCJnZXRGdWxsWWVhciIsImdldE1vbnRoIiwiZ2V0RGF0ZSIsInBhc3RSZWNvcmRzIiwiZmluZEJ5IiwiY3JlYXRlZEF0IiwidGFyZ2V0VXNlcnMiLCJob3N0IiwiaWQiLCJnZW4iLCJ0YXJnZXRVc2VySWRzIiwibWFwIiwidSIsImluc2VydCIsInVwZGF0ZWRBdCIsInVzZXJJZHMiLCJ1c2Vyc0NvdW50IiwibGVuZ3RoIiwiZXJyIiwic3VjYyIsImFjdGl2ZVVzZXJzIiwibGFzdEFjdGl2ZURhdGUiLCJhY3RpdmVVc2Vyc0lkcyIsInJlY29yZCIsInJldGVudGlvbiIsImZpbHRlciIsImluY2x1ZGVzIiwiZGF0YSIsInVwZGF0ZSJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxNQUFNLEVBQUVDLFVBQVUsUUFBUSxpQkFBaUI7QUFDcEQsU0FBU0MsTUFBTSxFQUFFQyxRQUFRLFFBQVEsVUFBVTtBQUMzQyxTQUFTQyxFQUFFLFFBQVEsc0JBQWtCO0FBRXJDLFNBQVNDLFFBQVEsUUFBUSxzQkFBa0I7QUFFM0MsU0FBU0MsU0FBUyxRQUFRLHNCQUFrQjtBQUM1QyxTQUFTQyxTQUFTLFFBQVEsMEJBQXNCO0FBQ2hELFNBQVNDLHdCQUF3QixRQUFRLDZDQUF5QztBQUNsRixTQUFTQyxrQkFBa0IsUUFBUSwyQkFBMkI7QUFJOUQsT0FBTyxNQUFNQzs7Ozs7SUFDSkMsT0FBZTtJQUV2QixZQUNDLEFBQ1FDLGVBQWdDLEVBRXhDLEFBQ1FDLCtCQUFnRSxFQUV4RSxBQUFRQyxTQUFvQixFQUM1QixBQUFRQyxrQkFBc0MsQ0FDN0M7YUFQT0gsa0JBQUFBO2FBR0FDLGtDQUFBQTthQUVBQyxZQUFBQTthQUNBQyxxQkFBQUE7UUFFUixJQUFJLENBQUNKLE1BQU0sR0FBRyxJQUFJLENBQUNJLGtCQUFrQixDQUFDSixNQUFNLENBQUNLLGVBQWUsQ0FBQztJQUM5RDtJQUVBLE1BQ2FDLFVBQXlCO1FBQ3JDLElBQUksQ0FBQ04sTUFBTSxDQUFDTyxJQUFJLENBQUM7UUFFakIsTUFBTUMsTUFBTSxJQUFJQztRQUNoQixNQUFNQyxVQUFVLEdBQUdGLElBQUlHLFdBQVcsR0FBRyxDQUFDLEVBQUVILElBQUlJLFFBQVEsS0FBSyxFQUFFLENBQUMsRUFBRUosSUFBSUssT0FBTyxJQUFJO1FBRTdFLHVCQUF1QjtRQUN2QixNQUFNQyxjQUFjLE1BQU0sSUFBSSxDQUFDWiwrQkFBK0IsQ0FBQ2EsTUFBTSxDQUFDO1lBQ3JFQyxXQUFXeEIsU0FBUyxJQUFJaUIsS0FBS0EsS0FBS0QsR0FBRyxLQUFNLE9BQU8sS0FBSyxLQUFLLEtBQUs7UUFDbEU7UUFFQSxrQkFBa0I7UUFDbEIsTUFBTVMsY0FBYyxNQUFNLElBQUksQ0FBQ2hCLGVBQWUsQ0FBQ2MsTUFBTSxDQUFDO1lBQ3JERyxNQUFNM0I7WUFDTjRCLElBQUkzQixTQUFTLElBQUksQ0FBQ1csU0FBUyxDQUFDaUIsR0FBRyxDQUFDWCxLQUFLRCxHQUFHLEtBQU0sT0FBTyxLQUFLLEtBQUs7UUFDaEU7UUFDQSxNQUFNYSxnQkFBZ0JKLFlBQVlLLEdBQUcsQ0FBQ0MsQ0FBQUEsSUFBS0EsRUFBRUosRUFBRTtRQUUvQyxJQUFJO1lBQ0gsTUFBTSxJQUFJLENBQUNqQiwrQkFBK0IsQ0FBQ3NCLE1BQU0sQ0FBQztnQkFDakRMLElBQUksSUFBSSxDQUFDaEIsU0FBUyxDQUFDaUIsR0FBRztnQkFDdEJKLFdBQVdSO2dCQUNYaUIsV0FBV2pCO2dCQUNYRTtnQkFDQWdCLFNBQVNMO2dCQUNUTSxZQUFZTixjQUFjTyxNQUFNO1lBQ2pDO1FBQ0QsRUFBRSxPQUFPQyxLQUFLO1lBQ2IsSUFBSWhDLHlCQUF5QmdDLE1BQU07Z0JBQ2xDLElBQUksQ0FBQzdCLE1BQU0sQ0FBQzhCLElBQUksQ0FBQztnQkFDakI7WUFDRDtZQUNBLE1BQU1EO1FBQ1A7UUFFQSxrQkFBa0I7UUFDbEIsTUFBTUUsY0FBYyxNQUFNLElBQUksQ0FBQzlCLGVBQWUsQ0FBQ2MsTUFBTSxDQUFDO1lBQ3JERyxNQUFNM0I7WUFDTnlDLGdCQUFnQnhDLFNBQVMsSUFBSWlCLEtBQUtBLEtBQUtELEdBQUcsS0FBTSxPQUFPLEtBQUssS0FBSztRQUNsRTtRQUNBLE1BQU15QixpQkFBaUJGLFlBQVlULEdBQUcsQ0FBQ0MsQ0FBQUEsSUFBS0EsRUFBRUosRUFBRTtRQUVoRCxLQUFLLE1BQU1lLFVBQVVwQixZQUFhO1lBQ2pDLE1BQU1xQixZQUFZRCxPQUFPUixPQUFPLENBQUNVLE1BQU0sQ0FBQ2pCLENBQUFBLEtBQU1jLGVBQWVJLFFBQVEsQ0FBQ2xCLEtBQUtTLE1BQU07WUFFakYsTUFBTVUsT0FBTzNDLFVBQVV1QyxPQUFPSSxJQUFJO1lBQ2xDQSxJQUFJLENBQUM1QixRQUFRLEdBQUd5QjtZQUVoQixJQUFJLENBQUNqQywrQkFBK0IsQ0FBQ3FDLE1BQU0sQ0FBQ0wsT0FBT2YsRUFBRSxFQUFFO2dCQUN0RE0sV0FBV2pCO2dCQUNYOEI7WUFDRDtRQUNEO1FBRUEsSUFBSSxDQUFDdEMsTUFBTSxDQUFDOEIsSUFBSSxDQUFDO0lBQ2xCO0FBQ0Q7Ozs7Ozs7OzsyQkFyRWE3QjsyQkFHQUMifQ==