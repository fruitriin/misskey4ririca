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
export class CleanChartsProcessorService {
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
        this.logger = this.queueLoggerService.logger.createSubLogger('clean-charts');
    }
    async process() {
        this.logger.info('Clean charts...');
        // DBへの同時接続を避けるためにPromise.allを使わずひとつずつ実行する
        await this.federationChart.clean();
        await this.notesChart.clean();
        await this.usersChart.clean();
        await this.activeUsersChart.clean();
        await this.instanceChart.clean();
        await this.perUserNotesChart.clean();
        await this.perUserPvChart.clean();
        await this.driveChart.clean();
        await this.perUserReactionsChart.clean();
        await this.perUserFollowingChart.clean();
        await this.perUserDriveChart.clean();
        await this.apRequestChart.clean();
        this.logger.succ('All charts successfully cleaned.');
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", []),
    _ts_metadata("design:returntype", Promise)
], CleanChartsProcessorService.prototype, "process", null);
CleanChartsProcessorService = _ts_decorate([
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
], CleanChartsProcessorService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uL3NyYy9xdWV1ZS9wcm9jZXNzb3JzL0NsZWFuQ2hhcnRzUHJvY2Vzc29yU2VydmljZS50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB0eXBlIExvZ2dlciBmcm9tICdAL2xvZ2dlci5qcyc7XG5pbXBvcnQgRmVkZXJhdGlvbkNoYXJ0IGZyb20gJ0AvY29yZS9jaGFydC9jaGFydHMvZmVkZXJhdGlvbi5qcyc7XG5pbXBvcnQgTm90ZXNDaGFydCBmcm9tICdAL2NvcmUvY2hhcnQvY2hhcnRzL25vdGVzLmpzJztcbmltcG9ydCBVc2Vyc0NoYXJ0IGZyb20gJ0AvY29yZS9jaGFydC9jaGFydHMvdXNlcnMuanMnO1xuaW1wb3J0IEFjdGl2ZVVzZXJzQ2hhcnQgZnJvbSAnQC9jb3JlL2NoYXJ0L2NoYXJ0cy9hY3RpdmUtdXNlcnMuanMnO1xuaW1wb3J0IEluc3RhbmNlQ2hhcnQgZnJvbSAnQC9jb3JlL2NoYXJ0L2NoYXJ0cy9pbnN0YW5jZS5qcyc7XG5pbXBvcnQgUGVyVXNlck5vdGVzQ2hhcnQgZnJvbSAnQC9jb3JlL2NoYXJ0L2NoYXJ0cy9wZXItdXNlci1ub3Rlcy5qcyc7XG5pbXBvcnQgUGVyVXNlclB2Q2hhcnQgZnJvbSAnQC9jb3JlL2NoYXJ0L2NoYXJ0cy9wZXItdXNlci1wdi5qcyc7XG5pbXBvcnQgRHJpdmVDaGFydCBmcm9tICdAL2NvcmUvY2hhcnQvY2hhcnRzL2RyaXZlLmpzJztcbmltcG9ydCBQZXJVc2VyUmVhY3Rpb25zQ2hhcnQgZnJvbSAnQC9jb3JlL2NoYXJ0L2NoYXJ0cy9wZXItdXNlci1yZWFjdGlvbnMuanMnO1xuaW1wb3J0IFBlclVzZXJGb2xsb3dpbmdDaGFydCBmcm9tICdAL2NvcmUvY2hhcnQvY2hhcnRzL3Blci11c2VyLWZvbGxvd2luZy5qcyc7XG5pbXBvcnQgUGVyVXNlckRyaXZlQ2hhcnQgZnJvbSAnQC9jb3JlL2NoYXJ0L2NoYXJ0cy9wZXItdXNlci1kcml2ZS5qcyc7XG5pbXBvcnQgQXBSZXF1ZXN0Q2hhcnQgZnJvbSAnQC9jb3JlL2NoYXJ0L2NoYXJ0cy9hcC1yZXF1ZXN0LmpzJztcbmltcG9ydCB7IGJpbmRUaGlzIH0gZnJvbSAnQC9kZWNvcmF0b3JzLmpzJztcbmltcG9ydCB7IFF1ZXVlTG9nZ2VyU2VydmljZSB9IGZyb20gJy4uL1F1ZXVlTG9nZ2VyU2VydmljZS5qcyc7XG5pbXBvcnQgdHlwZSAqIGFzIEJ1bGwgZnJvbSAnYnVsbG1xJztcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGNsYXNzIENsZWFuQ2hhcnRzUHJvY2Vzc29yU2VydmljZSB7XG5cdHByaXZhdGUgbG9nZ2VyOiBMb2dnZXI7XG5cblx0Y29uc3RydWN0b3IoXG5cdFx0cHJpdmF0ZSBmZWRlcmF0aW9uQ2hhcnQ6IEZlZGVyYXRpb25DaGFydCxcblx0XHRwcml2YXRlIG5vdGVzQ2hhcnQ6IE5vdGVzQ2hhcnQsXG5cdFx0cHJpdmF0ZSB1c2Vyc0NoYXJ0OiBVc2Vyc0NoYXJ0LFxuXHRcdHByaXZhdGUgYWN0aXZlVXNlcnNDaGFydDogQWN0aXZlVXNlcnNDaGFydCxcblx0XHRwcml2YXRlIGluc3RhbmNlQ2hhcnQ6IEluc3RhbmNlQ2hhcnQsXG5cdFx0cHJpdmF0ZSBwZXJVc2VyTm90ZXNDaGFydDogUGVyVXNlck5vdGVzQ2hhcnQsXG5cdFx0cHJpdmF0ZSBwZXJVc2VyUHZDaGFydDogUGVyVXNlclB2Q2hhcnQsXG5cdFx0cHJpdmF0ZSBkcml2ZUNoYXJ0OiBEcml2ZUNoYXJ0LFxuXHRcdHByaXZhdGUgcGVyVXNlclJlYWN0aW9uc0NoYXJ0OiBQZXJVc2VyUmVhY3Rpb25zQ2hhcnQsXG5cdFx0cHJpdmF0ZSBwZXJVc2VyRm9sbG93aW5nQ2hhcnQ6IFBlclVzZXJGb2xsb3dpbmdDaGFydCxcblx0XHRwcml2YXRlIHBlclVzZXJEcml2ZUNoYXJ0OiBQZXJVc2VyRHJpdmVDaGFydCxcblx0XHRwcml2YXRlIGFwUmVxdWVzdENoYXJ0OiBBcFJlcXVlc3RDaGFydCxcblxuXHRcdHByaXZhdGUgcXVldWVMb2dnZXJTZXJ2aWNlOiBRdWV1ZUxvZ2dlclNlcnZpY2UsXG5cdCkge1xuXHRcdHRoaXMubG9nZ2VyID0gdGhpcy5xdWV1ZUxvZ2dlclNlcnZpY2UubG9nZ2VyLmNyZWF0ZVN1YkxvZ2dlcignY2xlYW4tY2hhcnRzJyk7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIHByb2Nlc3MoKTogUHJvbWlzZTx2b2lkPiB7XG5cdFx0dGhpcy5sb2dnZXIuaW5mbygnQ2xlYW4gY2hhcnRzLi4uJyk7XG5cblx0XHQvLyBEQuOBuOOBruWQjOaZguaOpee2muOCkumBv+OBkeOCi+OBn+OCgeOBq1Byb21pc2UuYWxs44KS5L2/44KP44Ga44Gy44Go44Gk44Ga44Gk5a6f6KGM44GZ44KLXG5cdFx0YXdhaXQgdGhpcy5mZWRlcmF0aW9uQ2hhcnQuY2xlYW4oKTtcblx0XHRhd2FpdCB0aGlzLm5vdGVzQ2hhcnQuY2xlYW4oKTtcblx0XHRhd2FpdCB0aGlzLnVzZXJzQ2hhcnQuY2xlYW4oKTtcblx0XHRhd2FpdCB0aGlzLmFjdGl2ZVVzZXJzQ2hhcnQuY2xlYW4oKTtcblx0XHRhd2FpdCB0aGlzLmluc3RhbmNlQ2hhcnQuY2xlYW4oKTtcblx0XHRhd2FpdCB0aGlzLnBlclVzZXJOb3Rlc0NoYXJ0LmNsZWFuKCk7XG5cdFx0YXdhaXQgdGhpcy5wZXJVc2VyUHZDaGFydC5jbGVhbigpO1xuXHRcdGF3YWl0IHRoaXMuZHJpdmVDaGFydC5jbGVhbigpO1xuXHRcdGF3YWl0IHRoaXMucGVyVXNlclJlYWN0aW9uc0NoYXJ0LmNsZWFuKCk7XG5cdFx0YXdhaXQgdGhpcy5wZXJVc2VyRm9sbG93aW5nQ2hhcnQuY2xlYW4oKTtcblx0XHRhd2FpdCB0aGlzLnBlclVzZXJEcml2ZUNoYXJ0LmNsZWFuKCk7XG5cdFx0YXdhaXQgdGhpcy5hcFJlcXVlc3RDaGFydC5jbGVhbigpO1xuXG5cdFx0dGhpcy5sb2dnZXIuc3VjYygnQWxsIGNoYXJ0cyBzdWNjZXNzZnVsbHkgY2xlYW5lZC4nKTtcblx0fVxufVxuIl0sIm5hbWVzIjpbIkluamVjdGFibGUiLCJGZWRlcmF0aW9uQ2hhcnQiLCJOb3Rlc0NoYXJ0IiwiVXNlcnNDaGFydCIsIkFjdGl2ZVVzZXJzQ2hhcnQiLCJJbnN0YW5jZUNoYXJ0IiwiUGVyVXNlck5vdGVzQ2hhcnQiLCJQZXJVc2VyUHZDaGFydCIsIkRyaXZlQ2hhcnQiLCJQZXJVc2VyUmVhY3Rpb25zQ2hhcnQiLCJQZXJVc2VyRm9sbG93aW5nQ2hhcnQiLCJQZXJVc2VyRHJpdmVDaGFydCIsIkFwUmVxdWVzdENoYXJ0IiwiYmluZFRoaXMiLCJRdWV1ZUxvZ2dlclNlcnZpY2UiLCJDbGVhbkNoYXJ0c1Byb2Nlc3NvclNlcnZpY2UiLCJsb2dnZXIiLCJmZWRlcmF0aW9uQ2hhcnQiLCJub3Rlc0NoYXJ0IiwidXNlcnNDaGFydCIsImFjdGl2ZVVzZXJzQ2hhcnQiLCJpbnN0YW5jZUNoYXJ0IiwicGVyVXNlck5vdGVzQ2hhcnQiLCJwZXJVc2VyUHZDaGFydCIsImRyaXZlQ2hhcnQiLCJwZXJVc2VyUmVhY3Rpb25zQ2hhcnQiLCJwZXJVc2VyRm9sbG93aW5nQ2hhcnQiLCJwZXJVc2VyRHJpdmVDaGFydCIsImFwUmVxdWVzdENoYXJ0IiwicXVldWVMb2dnZXJTZXJ2aWNlIiwiY3JlYXRlU3ViTG9nZ2VyIiwicHJvY2VzcyIsImluZm8iLCJjbGVhbiIsInN1Y2MiXSwibWFwcGluZ3MiOiI7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLFVBQVUsUUFBUSxpQkFBaUI7QUFFNUMsT0FBT0MscUJBQXFCLHdDQUFvQztBQUNoRSxPQUFPQyxnQkFBZ0IsbUNBQStCO0FBQ3RELE9BQU9DLGdCQUFnQixtQ0FBK0I7QUFDdEQsT0FBT0Msc0JBQXNCLDBDQUFzQztBQUNuRSxPQUFPQyxtQkFBbUIsc0NBQWtDO0FBQzVELE9BQU9DLHVCQUF1Qiw0Q0FBd0M7QUFDdEUsT0FBT0Msb0JBQW9CLHlDQUFxQztBQUNoRSxPQUFPQyxnQkFBZ0IsbUNBQStCO0FBQ3RELE9BQU9DLDJCQUEyQixnREFBNEM7QUFDOUUsT0FBT0MsMkJBQTJCLGdEQUE0QztBQUM5RSxPQUFPQyx1QkFBdUIsNENBQXdDO0FBQ3RFLE9BQU9DLG9CQUFvQix3Q0FBb0M7QUFDL0QsU0FBU0MsUUFBUSxRQUFRLHNCQUFrQjtBQUMzQyxTQUFTQyxrQkFBa0IsUUFBUSwyQkFBMkI7QUFJOUQsT0FBTyxNQUFNQzs7Ozs7Ozs7Ozs7Ozs7SUFDSkMsT0FBZTtJQUV2QixZQUNDLEFBQVFDLGVBQWdDLEVBQ3hDLEFBQVFDLFVBQXNCLEVBQzlCLEFBQVFDLFVBQXNCLEVBQzlCLEFBQVFDLGdCQUFrQyxFQUMxQyxBQUFRQyxhQUE0QixFQUNwQyxBQUFRQyxpQkFBb0MsRUFDNUMsQUFBUUMsY0FBOEIsRUFDdEMsQUFBUUMsVUFBc0IsRUFDOUIsQUFBUUMscUJBQTRDLEVBQ3BELEFBQVFDLHFCQUE0QyxFQUNwRCxBQUFRQyxpQkFBb0MsRUFDNUMsQUFBUUMsY0FBOEIsRUFFdEMsQUFBUUMsa0JBQXNDLENBQzdDO2FBZE9aLGtCQUFBQTthQUNBQyxhQUFBQTthQUNBQyxhQUFBQTthQUNBQyxtQkFBQUE7YUFDQUMsZ0JBQUFBO2FBQ0FDLG9CQUFBQTthQUNBQyxpQkFBQUE7YUFDQUMsYUFBQUE7YUFDQUMsd0JBQUFBO2FBQ0FDLHdCQUFBQTthQUNBQyxvQkFBQUE7YUFDQUMsaUJBQUFBO2FBRUFDLHFCQUFBQTtRQUVSLElBQUksQ0FBQ2IsTUFBTSxHQUFHLElBQUksQ0FBQ2Esa0JBQWtCLENBQUNiLE1BQU0sQ0FBQ2MsZUFBZSxDQUFDO0lBQzlEO0lBRUEsTUFDYUMsVUFBeUI7UUFDckMsSUFBSSxDQUFDZixNQUFNLENBQUNnQixJQUFJLENBQUM7UUFFakIsMENBQTBDO1FBQzFDLE1BQU0sSUFBSSxDQUFDZixlQUFlLENBQUNnQixLQUFLO1FBQ2hDLE1BQU0sSUFBSSxDQUFDZixVQUFVLENBQUNlLEtBQUs7UUFDM0IsTUFBTSxJQUFJLENBQUNkLFVBQVUsQ0FBQ2MsS0FBSztRQUMzQixNQUFNLElBQUksQ0FBQ2IsZ0JBQWdCLENBQUNhLEtBQUs7UUFDakMsTUFBTSxJQUFJLENBQUNaLGFBQWEsQ0FBQ1ksS0FBSztRQUM5QixNQUFNLElBQUksQ0FBQ1gsaUJBQWlCLENBQUNXLEtBQUs7UUFDbEMsTUFBTSxJQUFJLENBQUNWLGNBQWMsQ0FBQ1UsS0FBSztRQUMvQixNQUFNLElBQUksQ0FBQ1QsVUFBVSxDQUFDUyxLQUFLO1FBQzNCLE1BQU0sSUFBSSxDQUFDUixxQkFBcUIsQ0FBQ1EsS0FBSztRQUN0QyxNQUFNLElBQUksQ0FBQ1AscUJBQXFCLENBQUNPLEtBQUs7UUFDdEMsTUFBTSxJQUFJLENBQUNOLGlCQUFpQixDQUFDTSxLQUFLO1FBQ2xDLE1BQU0sSUFBSSxDQUFDTCxjQUFjLENBQUNLLEtBQUs7UUFFL0IsSUFBSSxDQUFDakIsTUFBTSxDQUFDa0IsSUFBSSxDQUFDO0lBQ2xCO0FBQ0QifQ==