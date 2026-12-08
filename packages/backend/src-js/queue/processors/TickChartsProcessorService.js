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
import FederationChart from "../../core/chart/charts/federation.js";
import NotesChart from "../../core/chart/charts/notes.js";
import UsersChart from "../../core/chart/charts/users.js";
import ActiveUsersChart from "../../core/chart/charts/active-users.js";
import InstanceChart from "../../core/chart/charts/instance.js";
import PerUserNotesChart from "../../core/chart/charts/per-user-notes.js";
import PerUserPvChart from "../../core/chart/charts/per-user-pv.js";
import DriveChart from "../../core/chart/charts/drive.js";
import PerUserReactionsChart from "../../core/chart/charts/per-user-reactions.js";
import PerUserFollowingChart from "../../core/chart/charts/per-user-following.js";
import PerUserDriveChart from "../../core/chart/charts/per-user-drive.js";
import ApRequestChart from "../../core/chart/charts/ap-request.js";
import { bindThis } from "../../decorators.js";
import { QueueLoggerService } from "../QueueLoggerService.js";
export class TickChartsProcessorService {
    federationChart;
    notesChart;
    usersChart;
    activeUsersChart;
    instanceChart;
    perUserNotesChart;
    perUserPvChart;
    driveChart;
    perUserReactionsChart;
    perUserFollowingChart;
    perUserDriveChart;
    apRequestChart;
    queueLoggerService;
    logger;
    constructor(federationChart, notesChart, usersChart, activeUsersChart, instanceChart, perUserNotesChart, perUserPvChart, driveChart, perUserReactionsChart, perUserFollowingChart, perUserDriveChart, apRequestChart, queueLoggerService){
        this.federationChart = federationChart;
        this.notesChart = notesChart;
        this.usersChart = usersChart;
        this.activeUsersChart = activeUsersChart;
        this.instanceChart = instanceChart;
        this.perUserNotesChart = perUserNotesChart;
        this.perUserPvChart = perUserPvChart;
        this.driveChart = driveChart;
        this.perUserReactionsChart = perUserReactionsChart;
        this.perUserFollowingChart = perUserFollowingChart;
        this.perUserDriveChart = perUserDriveChart;
        this.apRequestChart = apRequestChart;
        this.queueLoggerService = queueLoggerService;
        this.logger = this.queueLoggerService.logger.createSubLogger('tick-charts');
    }
    async process() {
        this.logger.info('Tick charts...');
        // DBへの同時接続を避けるためにPromise.allを使わずひとつずつ実行する
        await this.federationChart.tick(false);
        await this.notesChart.tick(false);
        await this.usersChart.tick(false);
        await this.activeUsersChart.tick(false);
        await this.instanceChart.tick(false);
        await this.perUserNotesChart.tick(false);
        await this.perUserPvChart.tick(false);
        await this.driveChart.tick(false);
        await this.perUserReactionsChart.tick(false);
        await this.perUserFollowingChart.tick(false);
        await this.perUserDriveChart.tick(false);
        await this.apRequestChart.tick(false);
        this.logger.succ('All charts successfully ticked.');
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", []),
    _ts_metadata("design:returntype", Promise)
], TickChartsProcessorService.prototype, "process", null);
TickChartsProcessorService = _ts_decorate([
    Injectable(),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof FederationChart === "undefined" ? Object : FederationChart,
        typeof NotesChart === "undefined" ? Object : NotesChart,
        typeof UsersChart === "undefined" ? Object : UsersChart,
        typeof ActiveUsersChart === "undefined" ? Object : ActiveUsersChart,
        typeof InstanceChart === "undefined" ? Object : InstanceChart,
        typeof PerUserNotesChart === "undefined" ? Object : PerUserNotesChart,
        typeof PerUserPvChart === "undefined" ? Object : PerUserPvChart,
        typeof DriveChart === "undefined" ? Object : DriveChart,
        typeof PerUserReactionsChart === "undefined" ? Object : PerUserReactionsChart,
        typeof PerUserFollowingChart === "undefined" ? Object : PerUserFollowingChart,
        typeof PerUserDriveChart === "undefined" ? Object : PerUserDriveChart,
        typeof ApRequestChart === "undefined" ? Object : ApRequestChart,
        typeof QueueLoggerService === "undefined" ? Object : QueueLoggerService
    ])
], TickChartsProcessorService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uL3NyYy9xdWV1ZS9wcm9jZXNzb3JzL1RpY2tDaGFydHNQcm9jZXNzb3JTZXJ2aWNlLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHR5cGUgTG9nZ2VyIGZyb20gJ0AvbG9nZ2VyLmpzJztcbmltcG9ydCBGZWRlcmF0aW9uQ2hhcnQgZnJvbSAnQC9jb3JlL2NoYXJ0L2NoYXJ0cy9mZWRlcmF0aW9uLmpzJztcbmltcG9ydCBOb3Rlc0NoYXJ0IGZyb20gJ0AvY29yZS9jaGFydC9jaGFydHMvbm90ZXMuanMnO1xuaW1wb3J0IFVzZXJzQ2hhcnQgZnJvbSAnQC9jb3JlL2NoYXJ0L2NoYXJ0cy91c2Vycy5qcyc7XG5pbXBvcnQgQWN0aXZlVXNlcnNDaGFydCBmcm9tICdAL2NvcmUvY2hhcnQvY2hhcnRzL2FjdGl2ZS11c2Vycy5qcyc7XG5pbXBvcnQgSW5zdGFuY2VDaGFydCBmcm9tICdAL2NvcmUvY2hhcnQvY2hhcnRzL2luc3RhbmNlLmpzJztcbmltcG9ydCBQZXJVc2VyTm90ZXNDaGFydCBmcm9tICdAL2NvcmUvY2hhcnQvY2hhcnRzL3Blci11c2VyLW5vdGVzLmpzJztcbmltcG9ydCBQZXJVc2VyUHZDaGFydCBmcm9tICdAL2NvcmUvY2hhcnQvY2hhcnRzL3Blci11c2VyLXB2LmpzJztcbmltcG9ydCBEcml2ZUNoYXJ0IGZyb20gJ0AvY29yZS9jaGFydC9jaGFydHMvZHJpdmUuanMnO1xuaW1wb3J0IFBlclVzZXJSZWFjdGlvbnNDaGFydCBmcm9tICdAL2NvcmUvY2hhcnQvY2hhcnRzL3Blci11c2VyLXJlYWN0aW9ucy5qcyc7XG5pbXBvcnQgUGVyVXNlckZvbGxvd2luZ0NoYXJ0IGZyb20gJ0AvY29yZS9jaGFydC9jaGFydHMvcGVyLXVzZXItZm9sbG93aW5nLmpzJztcbmltcG9ydCBQZXJVc2VyRHJpdmVDaGFydCBmcm9tICdAL2NvcmUvY2hhcnQvY2hhcnRzL3Blci11c2VyLWRyaXZlLmpzJztcbmltcG9ydCBBcFJlcXVlc3RDaGFydCBmcm9tICdAL2NvcmUvY2hhcnQvY2hhcnRzL2FwLXJlcXVlc3QuanMnO1xuaW1wb3J0IHsgYmluZFRoaXMgfSBmcm9tICdAL2RlY29yYXRvcnMuanMnO1xuaW1wb3J0IHsgUXVldWVMb2dnZXJTZXJ2aWNlIH0gZnJvbSAnLi4vUXVldWVMb2dnZXJTZXJ2aWNlLmpzJztcbmltcG9ydCB0eXBlICogYXMgQnVsbCBmcm9tICdidWxsbXEnO1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgY2xhc3MgVGlja0NoYXJ0c1Byb2Nlc3NvclNlcnZpY2Uge1xuXHRwcml2YXRlIGxvZ2dlcjogTG9nZ2VyO1xuXG5cdGNvbnN0cnVjdG9yKFxuXHRcdHByaXZhdGUgZmVkZXJhdGlvbkNoYXJ0OiBGZWRlcmF0aW9uQ2hhcnQsXG5cdFx0cHJpdmF0ZSBub3Rlc0NoYXJ0OiBOb3Rlc0NoYXJ0LFxuXHRcdHByaXZhdGUgdXNlcnNDaGFydDogVXNlcnNDaGFydCxcblx0XHRwcml2YXRlIGFjdGl2ZVVzZXJzQ2hhcnQ6IEFjdGl2ZVVzZXJzQ2hhcnQsXG5cdFx0cHJpdmF0ZSBpbnN0YW5jZUNoYXJ0OiBJbnN0YW5jZUNoYXJ0LFxuXHRcdHByaXZhdGUgcGVyVXNlck5vdGVzQ2hhcnQ6IFBlclVzZXJOb3Rlc0NoYXJ0LFxuXHRcdHByaXZhdGUgcGVyVXNlclB2Q2hhcnQ6IFBlclVzZXJQdkNoYXJ0LFxuXHRcdHByaXZhdGUgZHJpdmVDaGFydDogRHJpdmVDaGFydCxcblx0XHRwcml2YXRlIHBlclVzZXJSZWFjdGlvbnNDaGFydDogUGVyVXNlclJlYWN0aW9uc0NoYXJ0LFxuXHRcdHByaXZhdGUgcGVyVXNlckZvbGxvd2luZ0NoYXJ0OiBQZXJVc2VyRm9sbG93aW5nQ2hhcnQsXG5cdFx0cHJpdmF0ZSBwZXJVc2VyRHJpdmVDaGFydDogUGVyVXNlckRyaXZlQ2hhcnQsXG5cdFx0cHJpdmF0ZSBhcFJlcXVlc3RDaGFydDogQXBSZXF1ZXN0Q2hhcnQsXG5cblx0XHRwcml2YXRlIHF1ZXVlTG9nZ2VyU2VydmljZTogUXVldWVMb2dnZXJTZXJ2aWNlLFxuXHQpIHtcblx0XHR0aGlzLmxvZ2dlciA9IHRoaXMucXVldWVMb2dnZXJTZXJ2aWNlLmxvZ2dlci5jcmVhdGVTdWJMb2dnZXIoJ3RpY2stY2hhcnRzJyk7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIHByb2Nlc3MoKTogUHJvbWlzZTx2b2lkPiB7XG5cdFx0dGhpcy5sb2dnZXIuaW5mbygnVGljayBjaGFydHMuLi4nKTtcblxuXHRcdC8vIERC44G444Gu5ZCM5pmC5o6l57aa44KS6YG/44GR44KL44Gf44KB44GrUHJvbWlzZS5hbGzjgpLkvb/jgo/jgZrjgbLjgajjgaTjgZrjgaTlrp/ooYzjgZnjgotcblx0XHRhd2FpdCB0aGlzLmZlZGVyYXRpb25DaGFydC50aWNrKGZhbHNlKTtcblx0XHRhd2FpdCB0aGlzLm5vdGVzQ2hhcnQudGljayhmYWxzZSk7XG5cdFx0YXdhaXQgdGhpcy51c2Vyc0NoYXJ0LnRpY2soZmFsc2UpO1xuXHRcdGF3YWl0IHRoaXMuYWN0aXZlVXNlcnNDaGFydC50aWNrKGZhbHNlKTtcblx0XHRhd2FpdCB0aGlzLmluc3RhbmNlQ2hhcnQudGljayhmYWxzZSk7XG5cdFx0YXdhaXQgdGhpcy5wZXJVc2VyTm90ZXNDaGFydC50aWNrKGZhbHNlKTtcblx0XHRhd2FpdCB0aGlzLnBlclVzZXJQdkNoYXJ0LnRpY2soZmFsc2UpO1xuXHRcdGF3YWl0IHRoaXMuZHJpdmVDaGFydC50aWNrKGZhbHNlKTtcblx0XHRhd2FpdCB0aGlzLnBlclVzZXJSZWFjdGlvbnNDaGFydC50aWNrKGZhbHNlKTtcblx0XHRhd2FpdCB0aGlzLnBlclVzZXJGb2xsb3dpbmdDaGFydC50aWNrKGZhbHNlKTtcblx0XHRhd2FpdCB0aGlzLnBlclVzZXJEcml2ZUNoYXJ0LnRpY2soZmFsc2UpO1xuXHRcdGF3YWl0IHRoaXMuYXBSZXF1ZXN0Q2hhcnQudGljayhmYWxzZSk7XG5cblx0XHR0aGlzLmxvZ2dlci5zdWNjKCdBbGwgY2hhcnRzIHN1Y2Nlc3NmdWxseSB0aWNrZWQuJyk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJJbmplY3RhYmxlIiwiRmVkZXJhdGlvbkNoYXJ0IiwiTm90ZXNDaGFydCIsIlVzZXJzQ2hhcnQiLCJBY3RpdmVVc2Vyc0NoYXJ0IiwiSW5zdGFuY2VDaGFydCIsIlBlclVzZXJOb3Rlc0NoYXJ0IiwiUGVyVXNlclB2Q2hhcnQiLCJEcml2ZUNoYXJ0IiwiUGVyVXNlclJlYWN0aW9uc0NoYXJ0IiwiUGVyVXNlckZvbGxvd2luZ0NoYXJ0IiwiUGVyVXNlckRyaXZlQ2hhcnQiLCJBcFJlcXVlc3RDaGFydCIsImJpbmRUaGlzIiwiUXVldWVMb2dnZXJTZXJ2aWNlIiwiVGlja0NoYXJ0c1Byb2Nlc3NvclNlcnZpY2UiLCJsb2dnZXIiLCJmZWRlcmF0aW9uQ2hhcnQiLCJub3Rlc0NoYXJ0IiwidXNlcnNDaGFydCIsImFjdGl2ZVVzZXJzQ2hhcnQiLCJpbnN0YW5jZUNoYXJ0IiwicGVyVXNlck5vdGVzQ2hhcnQiLCJwZXJVc2VyUHZDaGFydCIsImRyaXZlQ2hhcnQiLCJwZXJVc2VyUmVhY3Rpb25zQ2hhcnQiLCJwZXJVc2VyRm9sbG93aW5nQ2hhcnQiLCJwZXJVc2VyRHJpdmVDaGFydCIsImFwUmVxdWVzdENoYXJ0IiwicXVldWVMb2dnZXJTZXJ2aWNlIiwiY3JlYXRlU3ViTG9nZ2VyIiwicHJvY2VzcyIsImluZm8iLCJ0aWNrIiwic3VjYyJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBU0EsVUFBVSxRQUFRLGlCQUFpQjtBQUU1QyxPQUFPQyxxQkFBcUIsd0NBQW9DO0FBQ2hFLE9BQU9DLGdCQUFnQixtQ0FBK0I7QUFDdEQsT0FBT0MsZ0JBQWdCLG1DQUErQjtBQUN0RCxPQUFPQyxzQkFBc0IsMENBQXNDO0FBQ25FLE9BQU9DLG1CQUFtQixzQ0FBa0M7QUFDNUQsT0FBT0MsdUJBQXVCLDRDQUF3QztBQUN0RSxPQUFPQyxvQkFBb0IseUNBQXFDO0FBQ2hFLE9BQU9DLGdCQUFnQixtQ0FBK0I7QUFDdEQsT0FBT0MsMkJBQTJCLGdEQUE0QztBQUM5RSxPQUFPQywyQkFBMkIsZ0RBQTRDO0FBQzlFLE9BQU9DLHVCQUF1Qiw0Q0FBd0M7QUFDdEUsT0FBT0Msb0JBQW9CLHdDQUFvQztBQUMvRCxTQUFTQyxRQUFRLFFBQVEsc0JBQWtCO0FBQzNDLFNBQVNDLGtCQUFrQixRQUFRLDJCQUEyQjtBQUk5RCxPQUFPLE1BQU1DOzs7Ozs7Ozs7Ozs7OztJQUNKQyxPQUFlO0lBRXZCLFlBQ0MsQUFBUUMsZUFBZ0MsRUFDeEMsQUFBUUMsVUFBc0IsRUFDOUIsQUFBUUMsVUFBc0IsRUFDOUIsQUFBUUMsZ0JBQWtDLEVBQzFDLEFBQVFDLGFBQTRCLEVBQ3BDLEFBQVFDLGlCQUFvQyxFQUM1QyxBQUFRQyxjQUE4QixFQUN0QyxBQUFRQyxVQUFzQixFQUM5QixBQUFRQyxxQkFBNEMsRUFDcEQsQUFBUUMscUJBQTRDLEVBQ3BELEFBQVFDLGlCQUFvQyxFQUM1QyxBQUFRQyxjQUE4QixFQUV0QyxBQUFRQyxrQkFBc0MsQ0FDN0M7YUFkT1osa0JBQUFBO2FBQ0FDLGFBQUFBO2FBQ0FDLGFBQUFBO2FBQ0FDLG1CQUFBQTthQUNBQyxnQkFBQUE7YUFDQUMsb0JBQUFBO2FBQ0FDLGlCQUFBQTthQUNBQyxhQUFBQTthQUNBQyx3QkFBQUE7YUFDQUMsd0JBQUFBO2FBQ0FDLG9CQUFBQTthQUNBQyxpQkFBQUE7YUFFQUMscUJBQUFBO1FBRVIsSUFBSSxDQUFDYixNQUFNLEdBQUcsSUFBSSxDQUFDYSxrQkFBa0IsQ0FBQ2IsTUFBTSxDQUFDYyxlQUFlLENBQUM7SUFDOUQ7SUFFQSxNQUNhQyxVQUF5QjtRQUNyQyxJQUFJLENBQUNmLE1BQU0sQ0FBQ2dCLElBQUksQ0FBQztRQUVqQiwwQ0FBMEM7UUFDMUMsTUFBTSxJQUFJLENBQUNmLGVBQWUsQ0FBQ2dCLElBQUksQ0FBQztRQUNoQyxNQUFNLElBQUksQ0FBQ2YsVUFBVSxDQUFDZSxJQUFJLENBQUM7UUFDM0IsTUFBTSxJQUFJLENBQUNkLFVBQVUsQ0FBQ2MsSUFBSSxDQUFDO1FBQzNCLE1BQU0sSUFBSSxDQUFDYixnQkFBZ0IsQ0FBQ2EsSUFBSSxDQUFDO1FBQ2pDLE1BQU0sSUFBSSxDQUFDWixhQUFhLENBQUNZLElBQUksQ0FBQztRQUM5QixNQUFNLElBQUksQ0FBQ1gsaUJBQWlCLENBQUNXLElBQUksQ0FBQztRQUNsQyxNQUFNLElBQUksQ0FBQ1YsY0FBYyxDQUFDVSxJQUFJLENBQUM7UUFDL0IsTUFBTSxJQUFJLENBQUNULFVBQVUsQ0FBQ1MsSUFBSSxDQUFDO1FBQzNCLE1BQU0sSUFBSSxDQUFDUixxQkFBcUIsQ0FBQ1EsSUFBSSxDQUFDO1FBQ3RDLE1BQU0sSUFBSSxDQUFDUCxxQkFBcUIsQ0FBQ08sSUFBSSxDQUFDO1FBQ3RDLE1BQU0sSUFBSSxDQUFDTixpQkFBaUIsQ0FBQ00sSUFBSSxDQUFDO1FBQ2xDLE1BQU0sSUFBSSxDQUFDTCxjQUFjLENBQUNLLElBQUksQ0FBQztRQUUvQixJQUFJLENBQUNqQixNQUFNLENBQUNrQixJQUFJLENBQUM7SUFDbEI7QUFDRCJ9