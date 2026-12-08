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
import { bindThis } from "../../decorators.js";
import FederationChart from "./charts/federation.js";
import NotesChart from "./charts/notes.js";
import UsersChart from "./charts/users.js";
import ActiveUsersChart from "./charts/active-users.js";
import InstanceChart from "./charts/instance.js";
import PerUserNotesChart from "./charts/per-user-notes.js";
import PerUserPvChart from "./charts/per-user-pv.js";
import DriveChart from "./charts/drive.js";
import PerUserReactionsChart from "./charts/per-user-reactions.js";
import PerUserFollowingChart from "./charts/per-user-following.js";
import PerUserDriveChart from "./charts/per-user-drive.js";
import ApRequestChart from "./charts/ap-request.js";
export class ChartManagementService {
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
    charts;
    saveIntervalId;
    constructor(federationChart, notesChart, usersChart, activeUsersChart, instanceChart, perUserNotesChart, perUserPvChart, driveChart, perUserReactionsChart, perUserFollowingChart, perUserDriveChart, apRequestChart){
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
        this.charts = [
            this.federationChart,
            this.notesChart,
            this.usersChart,
            this.activeUsersChart,
            this.instanceChart,
            this.perUserNotesChart,
            this.perUserPvChart,
            this.driveChart,
            this.perUserReactionsChart,
            this.perUserFollowingChart,
            this.perUserDriveChart,
            this.apRequestChart
        ];
    }
    async start() {
        // 20分おきにメモリ情報をDBに書き込み
        this.saveIntervalId = setInterval(async ()=>{
            for (const chart of this.charts){
                await chart.save();
            }
        }, 1000 * 60 * 20);
    }
    async dispose() {
        clearInterval(this.saveIntervalId);
        if (process.env.NODE_ENV !== 'test') {
            for (const chart of this.charts){
                await chart.save();
            }
        }
    }
    async onApplicationShutdown(signal) {
        await this.dispose();
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", []),
    _ts_metadata("design:returntype", Promise)
], ChartManagementService.prototype, "start", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", []),
    _ts_metadata("design:returntype", Promise)
], ChartManagementService.prototype, "dispose", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        String
    ]),
    _ts_metadata("design:returntype", Promise)
], ChartManagementService.prototype, "onApplicationShutdown", null);
ChartManagementService = _ts_decorate([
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
        typeof ApRequestChart === "undefined" ? Object : ApRequestChart
    ])
], ChartManagementService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uL3NyYy9jb3JlL2NoYXJ0L0NoYXJ0TWFuYWdlbWVudFNlcnZpY2UudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5cbmltcG9ydCB7IGJpbmRUaGlzIH0gZnJvbSAnQC9kZWNvcmF0b3JzLmpzJztcbmltcG9ydCBGZWRlcmF0aW9uQ2hhcnQgZnJvbSAnLi9jaGFydHMvZmVkZXJhdGlvbi5qcyc7XG5pbXBvcnQgTm90ZXNDaGFydCBmcm9tICcuL2NoYXJ0cy9ub3Rlcy5qcyc7XG5pbXBvcnQgVXNlcnNDaGFydCBmcm9tICcuL2NoYXJ0cy91c2Vycy5qcyc7XG5pbXBvcnQgQWN0aXZlVXNlcnNDaGFydCBmcm9tICcuL2NoYXJ0cy9hY3RpdmUtdXNlcnMuanMnO1xuaW1wb3J0IEluc3RhbmNlQ2hhcnQgZnJvbSAnLi9jaGFydHMvaW5zdGFuY2UuanMnO1xuaW1wb3J0IFBlclVzZXJOb3Rlc0NoYXJ0IGZyb20gJy4vY2hhcnRzL3Blci11c2VyLW5vdGVzLmpzJztcbmltcG9ydCBQZXJVc2VyUHZDaGFydCBmcm9tICcuL2NoYXJ0cy9wZXItdXNlci1wdi5qcyc7XG5pbXBvcnQgRHJpdmVDaGFydCBmcm9tICcuL2NoYXJ0cy9kcml2ZS5qcyc7XG5pbXBvcnQgUGVyVXNlclJlYWN0aW9uc0NoYXJ0IGZyb20gJy4vY2hhcnRzL3Blci11c2VyLXJlYWN0aW9ucy5qcyc7XG5pbXBvcnQgUGVyVXNlckZvbGxvd2luZ0NoYXJ0IGZyb20gJy4vY2hhcnRzL3Blci11c2VyLWZvbGxvd2luZy5qcyc7XG5pbXBvcnQgUGVyVXNlckRyaXZlQ2hhcnQgZnJvbSAnLi9jaGFydHMvcGVyLXVzZXItZHJpdmUuanMnO1xuaW1wb3J0IEFwUmVxdWVzdENoYXJ0IGZyb20gJy4vY2hhcnRzL2FwLXJlcXVlc3QuanMnO1xuaW1wb3J0IHR5cGUgeyBPbkFwcGxpY2F0aW9uU2h1dGRvd24gfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBjbGFzcyBDaGFydE1hbmFnZW1lbnRTZXJ2aWNlIGltcGxlbWVudHMgT25BcHBsaWNhdGlvblNodXRkb3duIHtcblx0cHJpdmF0ZSBjaGFydHM7XG5cdHByaXZhdGUgc2F2ZUludGVydmFsSWQ6IE5vZGVKUy5UaW1lb3V0O1xuXG5cdGNvbnN0cnVjdG9yKFxuXHRcdHByaXZhdGUgZmVkZXJhdGlvbkNoYXJ0OiBGZWRlcmF0aW9uQ2hhcnQsXG5cdFx0cHJpdmF0ZSBub3Rlc0NoYXJ0OiBOb3Rlc0NoYXJ0LFxuXHRcdHByaXZhdGUgdXNlcnNDaGFydDogVXNlcnNDaGFydCxcblx0XHRwcml2YXRlIGFjdGl2ZVVzZXJzQ2hhcnQ6IEFjdGl2ZVVzZXJzQ2hhcnQsXG5cdFx0cHJpdmF0ZSBpbnN0YW5jZUNoYXJ0OiBJbnN0YW5jZUNoYXJ0LFxuXHRcdHByaXZhdGUgcGVyVXNlck5vdGVzQ2hhcnQ6IFBlclVzZXJOb3Rlc0NoYXJ0LFxuXHRcdHByaXZhdGUgcGVyVXNlclB2Q2hhcnQ6IFBlclVzZXJQdkNoYXJ0LFxuXHRcdHByaXZhdGUgZHJpdmVDaGFydDogRHJpdmVDaGFydCxcblx0XHRwcml2YXRlIHBlclVzZXJSZWFjdGlvbnNDaGFydDogUGVyVXNlclJlYWN0aW9uc0NoYXJ0LFxuXHRcdHByaXZhdGUgcGVyVXNlckZvbGxvd2luZ0NoYXJ0OiBQZXJVc2VyRm9sbG93aW5nQ2hhcnQsXG5cdFx0cHJpdmF0ZSBwZXJVc2VyRHJpdmVDaGFydDogUGVyVXNlckRyaXZlQ2hhcnQsXG5cdFx0cHJpdmF0ZSBhcFJlcXVlc3RDaGFydDogQXBSZXF1ZXN0Q2hhcnQsXG5cdCkge1xuXHRcdHRoaXMuY2hhcnRzID0gW1xuXHRcdFx0dGhpcy5mZWRlcmF0aW9uQ2hhcnQsXG5cdFx0XHR0aGlzLm5vdGVzQ2hhcnQsXG5cdFx0XHR0aGlzLnVzZXJzQ2hhcnQsXG5cdFx0XHR0aGlzLmFjdGl2ZVVzZXJzQ2hhcnQsXG5cdFx0XHR0aGlzLmluc3RhbmNlQ2hhcnQsXG5cdFx0XHR0aGlzLnBlclVzZXJOb3Rlc0NoYXJ0LFxuXHRcdFx0dGhpcy5wZXJVc2VyUHZDaGFydCxcblx0XHRcdHRoaXMuZHJpdmVDaGFydCxcblx0XHRcdHRoaXMucGVyVXNlclJlYWN0aW9uc0NoYXJ0LFxuXHRcdFx0dGhpcy5wZXJVc2VyRm9sbG93aW5nQ2hhcnQsXG5cdFx0XHR0aGlzLnBlclVzZXJEcml2ZUNoYXJ0LFxuXHRcdFx0dGhpcy5hcFJlcXVlc3RDaGFydCxcblx0XHRdO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyBzdGFydCgpIHtcblx0XHQvLyAyMOWIhuOBiuOBjeOBq+ODoeODouODquaDheWgseOCkkRC44Gr5pu444GN6L6844G/XG5cdFx0dGhpcy5zYXZlSW50ZXJ2YWxJZCA9IHNldEludGVydmFsKGFzeW5jICgpID0+IHtcblx0XHRcdGZvciAoY29uc3QgY2hhcnQgb2YgdGhpcy5jaGFydHMpIHtcblx0XHRcdFx0YXdhaXQgY2hhcnQuc2F2ZSgpO1xuXHRcdFx0fVxuXHRcdH0sIDEwMDAgKiA2MCAqIDIwKTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgZGlzcG9zZSgpOiBQcm9taXNlPHZvaWQ+IHtcblx0XHRjbGVhckludGVydmFsKHRoaXMuc2F2ZUludGVydmFsSWQpO1xuXHRcdGlmIChwcm9jZXNzLmVudi5OT0RFX0VOViAhPT0gJ3Rlc3QnKSB7XG5cdFx0XHRmb3IgKGNvbnN0IGNoYXJ0IG9mIHRoaXMuY2hhcnRzKSB7XG5cdFx0XHRcdGF3YWl0IGNoYXJ0LnNhdmUoKTtcblx0XHRcdH1cblx0XHR9XG5cdH1cblxuXHRAYmluZFRoaXNcblx0YXN5bmMgb25BcHBsaWNhdGlvblNodXRkb3duKHNpZ25hbDogc3RyaW5nKTogUHJvbWlzZTx2b2lkPiB7XG5cdFx0YXdhaXQgdGhpcy5kaXNwb3NlKCk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJJbmplY3RhYmxlIiwiYmluZFRoaXMiLCJGZWRlcmF0aW9uQ2hhcnQiLCJOb3Rlc0NoYXJ0IiwiVXNlcnNDaGFydCIsIkFjdGl2ZVVzZXJzQ2hhcnQiLCJJbnN0YW5jZUNoYXJ0IiwiUGVyVXNlck5vdGVzQ2hhcnQiLCJQZXJVc2VyUHZDaGFydCIsIkRyaXZlQ2hhcnQiLCJQZXJVc2VyUmVhY3Rpb25zQ2hhcnQiLCJQZXJVc2VyRm9sbG93aW5nQ2hhcnQiLCJQZXJVc2VyRHJpdmVDaGFydCIsIkFwUmVxdWVzdENoYXJ0IiwiQ2hhcnRNYW5hZ2VtZW50U2VydmljZSIsImNoYXJ0cyIsInNhdmVJbnRlcnZhbElkIiwiZmVkZXJhdGlvbkNoYXJ0Iiwibm90ZXNDaGFydCIsInVzZXJzQ2hhcnQiLCJhY3RpdmVVc2Vyc0NoYXJ0IiwiaW5zdGFuY2VDaGFydCIsInBlclVzZXJOb3Rlc0NoYXJ0IiwicGVyVXNlclB2Q2hhcnQiLCJkcml2ZUNoYXJ0IiwicGVyVXNlclJlYWN0aW9uc0NoYXJ0IiwicGVyVXNlckZvbGxvd2luZ0NoYXJ0IiwicGVyVXNlckRyaXZlQ2hhcnQiLCJhcFJlcXVlc3RDaGFydCIsInN0YXJ0Iiwic2V0SW50ZXJ2YWwiLCJjaGFydCIsInNhdmUiLCJkaXNwb3NlIiwiY2xlYXJJbnRlcnZhbCIsInByb2Nlc3MiLCJlbnYiLCJOT0RFX0VOViIsIm9uQXBwbGljYXRpb25TaHV0ZG93biIsInNpZ25hbCJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBU0EsVUFBVSxRQUFRLGlCQUFpQjtBQUU1QyxTQUFTQyxRQUFRLFFBQVEsc0JBQWtCO0FBQzNDLE9BQU9DLHFCQUFxQix5QkFBeUI7QUFDckQsT0FBT0MsZ0JBQWdCLG9CQUFvQjtBQUMzQyxPQUFPQyxnQkFBZ0Isb0JBQW9CO0FBQzNDLE9BQU9DLHNCQUFzQiwyQkFBMkI7QUFDeEQsT0FBT0MsbUJBQW1CLHVCQUF1QjtBQUNqRCxPQUFPQyx1QkFBdUIsNkJBQTZCO0FBQzNELE9BQU9DLG9CQUFvQiwwQkFBMEI7QUFDckQsT0FBT0MsZ0JBQWdCLG9CQUFvQjtBQUMzQyxPQUFPQywyQkFBMkIsaUNBQWlDO0FBQ25FLE9BQU9DLDJCQUEyQixpQ0FBaUM7QUFDbkUsT0FBT0MsdUJBQXVCLDZCQUE2QjtBQUMzRCxPQUFPQyxvQkFBb0IseUJBQXlCO0FBSXBELE9BQU8sTUFBTUM7Ozs7Ozs7Ozs7Ozs7SUFDSkMsT0FBTztJQUNQQyxlQUErQjtJQUV2QyxZQUNDLEFBQVFDLGVBQWdDLEVBQ3hDLEFBQVFDLFVBQXNCLEVBQzlCLEFBQVFDLFVBQXNCLEVBQzlCLEFBQVFDLGdCQUFrQyxFQUMxQyxBQUFRQyxhQUE0QixFQUNwQyxBQUFRQyxpQkFBb0MsRUFDNUMsQUFBUUMsY0FBOEIsRUFDdEMsQUFBUUMsVUFBc0IsRUFDOUIsQUFBUUMscUJBQTRDLEVBQ3BELEFBQVFDLHFCQUE0QyxFQUNwRCxBQUFRQyxpQkFBb0MsRUFDNUMsQUFBUUMsY0FBOEIsQ0FDckM7YUFaT1gsa0JBQUFBO2FBQ0FDLGFBQUFBO2FBQ0FDLGFBQUFBO2FBQ0FDLG1CQUFBQTthQUNBQyxnQkFBQUE7YUFDQUMsb0JBQUFBO2FBQ0FDLGlCQUFBQTthQUNBQyxhQUFBQTthQUNBQyx3QkFBQUE7YUFDQUMsd0JBQUFBO2FBQ0FDLG9CQUFBQTthQUNBQyxpQkFBQUE7UUFFUixJQUFJLENBQUNiLE1BQU0sR0FBRztZQUNiLElBQUksQ0FBQ0UsZUFBZTtZQUNwQixJQUFJLENBQUNDLFVBQVU7WUFDZixJQUFJLENBQUNDLFVBQVU7WUFDZixJQUFJLENBQUNDLGdCQUFnQjtZQUNyQixJQUFJLENBQUNDLGFBQWE7WUFDbEIsSUFBSSxDQUFDQyxpQkFBaUI7WUFDdEIsSUFBSSxDQUFDQyxjQUFjO1lBQ25CLElBQUksQ0FBQ0MsVUFBVTtZQUNmLElBQUksQ0FBQ0MscUJBQXFCO1lBQzFCLElBQUksQ0FBQ0MscUJBQXFCO1lBQzFCLElBQUksQ0FBQ0MsaUJBQWlCO1lBQ3RCLElBQUksQ0FBQ0MsY0FBYztTQUNuQjtJQUNGO0lBRUEsTUFDYUMsUUFBUTtRQUNwQixzQkFBc0I7UUFDdEIsSUFBSSxDQUFDYixjQUFjLEdBQUdjLFlBQVk7WUFDakMsS0FBSyxNQUFNQyxTQUFTLElBQUksQ0FBQ2hCLE1BQU0sQ0FBRTtnQkFDaEMsTUFBTWdCLE1BQU1DLElBQUk7WUFDakI7UUFDRCxHQUFHLE9BQU8sS0FBSztJQUNoQjtJQUVBLE1BQ2FDLFVBQXlCO1FBQ3JDQyxjQUFjLElBQUksQ0FBQ2xCLGNBQWM7UUFDakMsSUFBSW1CLFFBQVFDLEdBQUcsQ0FBQ0MsUUFBUSxLQUFLLFFBQVE7WUFDcEMsS0FBSyxNQUFNTixTQUFTLElBQUksQ0FBQ2hCLE1BQU0sQ0FBRTtnQkFDaEMsTUFBTWdCLE1BQU1DLElBQUk7WUFDakI7UUFDRDtJQUNEO0lBRUEsTUFDTU0sc0JBQXNCQyxNQUFjLEVBQWlCO1FBQzFELE1BQU0sSUFBSSxDQUFDTixPQUFPO0lBQ25CO0FBQ0QifQ==