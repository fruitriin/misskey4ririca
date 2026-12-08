function _ts_decorate(decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for(var i = decorators.length - 1; i >= 0; i--)if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
}
function _ts_metadata(k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
}
/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */ import { Injectable } from "@nestjs/common";
import NotesChart from "../../core/chart/charts/notes.js";
import UsersChart from "../../core/chart/charts/users.js";
import DriveChart from "../../core/chart/charts/drive.js";
import { bindThis } from "../../decorators.js";
import { QueueLoggerService } from "../QueueLoggerService.js";
export class ResyncChartsProcessorService {
    notesChart;
    usersChart;
    driveChart;
    queueLoggerService;
    logger;
    constructor(notesChart, usersChart, driveChart, queueLoggerService){
        this.notesChart = notesChart;
        this.usersChart = usersChart;
        this.driveChart = driveChart;
        this.queueLoggerService = queueLoggerService;
        this.logger = this.queueLoggerService.logger.createSubLogger('resync-charts');
    }
    async process() {
        this.logger.info('Resync charts...');
        // DBへの同時接続を避けるためにPromise.allを使わずひとつずつ実行する
        // TODO: ユーザーごとのチャートも更新する
        // TODO: インスタンスごとのチャートも更新する
        await this.driveChart.resync();
        await this.notesChart.resync();
        await this.usersChart.resync();
        this.logger.succ('All charts successfully resynced.');
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", []),
    _ts_metadata("design:returntype", Promise)
], ResyncChartsProcessorService.prototype, "process", null);
ResyncChartsProcessorService = _ts_decorate([
    Injectable(),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof NotesChart === "undefined" ? Object : NotesChart,
        typeof UsersChart === "undefined" ? Object : UsersChart,
        typeof DriveChart === "undefined" ? Object : DriveChart,
        typeof QueueLoggerService === "undefined" ? Object : QueueLoggerService
    ])
], ResyncChartsProcessorService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uL3NyYy9xdWV1ZS9wcm9jZXNzb3JzL1Jlc3luY0NoYXJ0c1Byb2Nlc3NvclNlcnZpY2UudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgdHlwZSBMb2dnZXIgZnJvbSAnQC9sb2dnZXIuanMnO1xuaW1wb3J0IE5vdGVzQ2hhcnQgZnJvbSAnQC9jb3JlL2NoYXJ0L2NoYXJ0cy9ub3Rlcy5qcyc7XG5pbXBvcnQgVXNlcnNDaGFydCBmcm9tICdAL2NvcmUvY2hhcnQvY2hhcnRzL3VzZXJzLmpzJztcbmltcG9ydCBEcml2ZUNoYXJ0IGZyb20gJ0AvY29yZS9jaGFydC9jaGFydHMvZHJpdmUuanMnO1xuaW1wb3J0IHsgYmluZFRoaXMgfSBmcm9tICdAL2RlY29yYXRvcnMuanMnO1xuaW1wb3J0IHsgUXVldWVMb2dnZXJTZXJ2aWNlIH0gZnJvbSAnLi4vUXVldWVMb2dnZXJTZXJ2aWNlLmpzJztcbmltcG9ydCB0eXBlICogYXMgQnVsbCBmcm9tICdidWxsbXEnO1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgY2xhc3MgUmVzeW5jQ2hhcnRzUHJvY2Vzc29yU2VydmljZSB7XG5cdHByaXZhdGUgbG9nZ2VyOiBMb2dnZXI7XG5cblx0Y29uc3RydWN0b3IoXG5cdFx0cHJpdmF0ZSBub3Rlc0NoYXJ0OiBOb3Rlc0NoYXJ0LFxuXHRcdHByaXZhdGUgdXNlcnNDaGFydDogVXNlcnNDaGFydCxcblx0XHRwcml2YXRlIGRyaXZlQ2hhcnQ6IERyaXZlQ2hhcnQsXG5cdFx0cHJpdmF0ZSBxdWV1ZUxvZ2dlclNlcnZpY2U6IFF1ZXVlTG9nZ2VyU2VydmljZSxcblx0KSB7XG5cdFx0dGhpcy5sb2dnZXIgPSB0aGlzLnF1ZXVlTG9nZ2VyU2VydmljZS5sb2dnZXIuY3JlYXRlU3ViTG9nZ2VyKCdyZXN5bmMtY2hhcnRzJyk7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIHByb2Nlc3MoKTogUHJvbWlzZTx2b2lkPiB7XG5cdFx0dGhpcy5sb2dnZXIuaW5mbygnUmVzeW5jIGNoYXJ0cy4uLicpO1xuXG5cdFx0Ly8gRELjgbjjga7lkIzmmYLmjqXntprjgpLpgb/jgZHjgovjgZ/jgoHjgatQcm9taXNlLmFsbOOCkuS9v+OCj+OBmuOBsuOBqOOBpOOBmuOBpOWun+ihjOOBmeOCi1xuXHRcdC8vIFRPRE86IOODpuODvOOCtuODvOOBlOOBqOOBruODgeODo+ODvOODiOOCguabtOaWsOOBmeOCi1xuXHRcdC8vIFRPRE86IOOCpOODs+OCueOCv+ODs+OCueOBlOOBqOOBruODgeODo+ODvOODiOOCguabtOaWsOOBmeOCi1xuXHRcdGF3YWl0IHRoaXMuZHJpdmVDaGFydC5yZXN5bmMoKTtcblx0XHRhd2FpdCB0aGlzLm5vdGVzQ2hhcnQucmVzeW5jKCk7XG5cdFx0YXdhaXQgdGhpcy51c2Vyc0NoYXJ0LnJlc3luYygpO1xuXG5cdFx0dGhpcy5sb2dnZXIuc3VjYygnQWxsIGNoYXJ0cyBzdWNjZXNzZnVsbHkgcmVzeW5jZWQuJyk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJJbmplY3RhYmxlIiwiTm90ZXNDaGFydCIsIlVzZXJzQ2hhcnQiLCJEcml2ZUNoYXJ0IiwiYmluZFRoaXMiLCJRdWV1ZUxvZ2dlclNlcnZpY2UiLCJSZXN5bmNDaGFydHNQcm9jZXNzb3JTZXJ2aWNlIiwibG9nZ2VyIiwibm90ZXNDaGFydCIsInVzZXJzQ2hhcnQiLCJkcml2ZUNoYXJ0IiwicXVldWVMb2dnZXJTZXJ2aWNlIiwiY3JlYXRlU3ViTG9nZ2VyIiwicHJvY2VzcyIsImluZm8iLCJyZXN5bmMiLCJzdWNjIl0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxVQUFVLFFBQVEsaUJBQWlCO0FBRTVDLE9BQU9DLGdCQUFnQixtQ0FBK0I7QUFDdEQsT0FBT0MsZ0JBQWdCLG1DQUErQjtBQUN0RCxPQUFPQyxnQkFBZ0IsbUNBQStCO0FBQ3RELFNBQVNDLFFBQVEsUUFBUSxzQkFBa0I7QUFDM0MsU0FBU0Msa0JBQWtCLFFBQVEsMkJBQTJCO0FBSTlELE9BQU8sTUFBTUM7Ozs7O0lBQ0pDLE9BQWU7SUFFdkIsWUFDQyxBQUFRQyxVQUFzQixFQUM5QixBQUFRQyxVQUFzQixFQUM5QixBQUFRQyxVQUFzQixFQUM5QixBQUFRQyxrQkFBc0MsQ0FDN0M7YUFKT0gsYUFBQUE7YUFDQUMsYUFBQUE7YUFDQUMsYUFBQUE7YUFDQUMscUJBQUFBO1FBRVIsSUFBSSxDQUFDSixNQUFNLEdBQUcsSUFBSSxDQUFDSSxrQkFBa0IsQ0FBQ0osTUFBTSxDQUFDSyxlQUFlLENBQUM7SUFDOUQ7SUFFQSxNQUNhQyxVQUF5QjtRQUNyQyxJQUFJLENBQUNOLE1BQU0sQ0FBQ08sSUFBSSxDQUFDO1FBRWpCLDBDQUEwQztRQUMxQyx5QkFBeUI7UUFDekIsMkJBQTJCO1FBQzNCLE1BQU0sSUFBSSxDQUFDSixVQUFVLENBQUNLLE1BQU07UUFDNUIsTUFBTSxJQUFJLENBQUNQLFVBQVUsQ0FBQ08sTUFBTTtRQUM1QixNQUFNLElBQUksQ0FBQ04sVUFBVSxDQUFDTSxNQUFNO1FBRTVCLElBQUksQ0FBQ1IsTUFBTSxDQUFDUyxJQUFJLENBQUM7SUFDbEI7QUFDRCJ9