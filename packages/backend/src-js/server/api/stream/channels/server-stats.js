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
 */ import Xev from "xev";
import { Inject, Injectable, Scope } from "@nestjs/common";
import { bindThis } from "../../../../decorators.js";
import { isJsonObject } from "../../../../misc/json-value.js";
import Channel from "../channel.js";
import { REQUEST } from "@nestjs/core";
const ev = new Xev();
export class ServerStatsChannel extends Channel {
    chName = 'serverStats';
    static shouldShare = true;
    static requireCredential = false;
    constructor(request){
        super(request);
    //this.onStats = this.onStats.bind(this);
    //this.onMessage = this.onMessage.bind(this);
    }
    async init(params) {
        ev.addListener('serverStats', this.onStats);
    }
    onStats(stats) {
        this.send('stats', stats);
    }
    onMessage(type, body) {
        switch(type){
            case 'requestLog':
                if (!isJsonObject(body)) return;
                ev.once(`serverStatsLog:${body.id}`, (statsLog)=>{
                    this.send('statsLog', statsLog);
                });
                ev.emit('requestServerStatsLog', {
                    id: body.id,
                    length: body.length
                });
                break;
        }
    }
    dispose() {
        ev.removeListener('serverStats', this.onStats);
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof JsonObject === "undefined" ? Object : JsonObject
    ]),
    _ts_metadata("design:returntype", Promise)
], ServerStatsChannel.prototype, "init", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof JsonObject === "undefined" ? Object : JsonObject
    ]),
    _ts_metadata("design:returntype", void 0)
], ServerStatsChannel.prototype, "onStats", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        String,
        typeof JsonValue === "undefined" ? Object : JsonValue
    ]),
    _ts_metadata("design:returntype", void 0)
], ServerStatsChannel.prototype, "onMessage", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", []),
    _ts_metadata("design:returntype", void 0)
], ServerStatsChannel.prototype, "dispose", null);
ServerStatsChannel = _ts_decorate([
    Injectable({
        scope: Scope.TRANSIENT
    }),
    _ts_param(0, Inject(REQUEST)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof ChannelRequest === "undefined" ? Object : ChannelRequest
    ])
], ServerStatsChannel);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL3N0cmVhbS9jaGFubmVscy9zZXJ2ZXItc3RhdHMudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCBYZXYgZnJvbSAneGV2JztcbmltcG9ydCB7IEluamVjdCwgSW5qZWN0YWJsZSwgU2NvcGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgeyBiaW5kVGhpcyB9IGZyb20gJ0AvZGVjb3JhdG9ycy5qcyc7XG5pbXBvcnQgeyBpc0pzb25PYmplY3QgfSBmcm9tICdAL21pc2MvanNvbi12YWx1ZS5qcyc7XG5pbXBvcnQgdHlwZSB7IEpzb25PYmplY3QsIEpzb25WYWx1ZSB9IGZyb20gJ0AvbWlzYy9qc29uLXZhbHVlLmpzJztcbmltcG9ydCBDaGFubmVsLCB7IHR5cGUgQ2hhbm5lbFJlcXVlc3QgfSBmcm9tICcuLi9jaGFubmVsLmpzJztcbmltcG9ydCB7IFJFUVVFU1QgfSBmcm9tICdAbmVzdGpzL2NvcmUnO1xuXG5jb25zdCBldiA9IG5ldyBYZXYoKTtcblxuQEluamVjdGFibGUoeyBzY29wZTogU2NvcGUuVFJBTlNJRU5UIH0pXG5leHBvcnQgY2xhc3MgU2VydmVyU3RhdHNDaGFubmVsIGV4dGVuZHMgQ2hhbm5lbCB7XG5cdHB1YmxpYyByZWFkb25seSBjaE5hbWUgPSAnc2VydmVyU3RhdHMnO1xuXHRwdWJsaWMgc3RhdGljIHNob3VsZFNoYXJlID0gdHJ1ZTtcblx0cHVibGljIHN0YXRpYyByZXF1aXJlQ3JlZGVudGlhbCA9IGZhbHNlIGFzIGNvbnN0O1xuXG5cdGNvbnN0cnVjdG9yKFxuXHRcdEBJbmplY3QoUkVRVUVTVClcblx0XHRyZXF1ZXN0OiBDaGFubmVsUmVxdWVzdCxcblx0KSB7XG5cdFx0c3VwZXIocmVxdWVzdCk7XG5cdFx0Ly90aGlzLm9uU3RhdHMgPSB0aGlzLm9uU3RhdHMuYmluZCh0aGlzKTtcblx0XHQvL3RoaXMub25NZXNzYWdlID0gdGhpcy5vbk1lc3NhZ2UuYmluZCh0aGlzKTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgaW5pdChwYXJhbXM6IEpzb25PYmplY3QpIHtcblx0XHRldi5hZGRMaXN0ZW5lcignc2VydmVyU3RhdHMnLCB0aGlzLm9uU3RhdHMpO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHByaXZhdGUgb25TdGF0cyhzdGF0czogSnNvbk9iamVjdCkge1xuXHRcdHRoaXMuc2VuZCgnc3RhdHMnLCBzdGF0cyk7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIG9uTWVzc2FnZSh0eXBlOiBzdHJpbmcsIGJvZHk6IEpzb25WYWx1ZSkge1xuXHRcdHN3aXRjaCAodHlwZSkge1xuXHRcdFx0Y2FzZSAncmVxdWVzdExvZyc6XG5cdFx0XHRcdGlmICghaXNKc29uT2JqZWN0KGJvZHkpKSByZXR1cm47XG5cdFx0XHRcdGV2Lm9uY2UoYHNlcnZlclN0YXRzTG9nOiR7Ym9keS5pZH1gLCBzdGF0c0xvZyA9PiB7XG5cdFx0XHRcdFx0dGhpcy5zZW5kKCdzdGF0c0xvZycsIHN0YXRzTG9nKTtcblx0XHRcdFx0fSk7XG5cdFx0XHRcdGV2LmVtaXQoJ3JlcXVlc3RTZXJ2ZXJTdGF0c0xvZycsIHtcblx0XHRcdFx0XHRpZDogYm9keS5pZCxcblx0XHRcdFx0XHRsZW5ndGg6IGJvZHkubGVuZ3RoLFxuXHRcdFx0XHR9KTtcblx0XHRcdFx0YnJlYWs7XG5cdFx0fVxuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBkaXNwb3NlKCkge1xuXHRcdGV2LnJlbW92ZUxpc3RlbmVyKCdzZXJ2ZXJTdGF0cycsIHRoaXMub25TdGF0cyk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJYZXYiLCJJbmplY3QiLCJJbmplY3RhYmxlIiwiU2NvcGUiLCJiaW5kVGhpcyIsImlzSnNvbk9iamVjdCIsIkNoYW5uZWwiLCJSRVFVRVNUIiwiZXYiLCJTZXJ2ZXJTdGF0c0NoYW5uZWwiLCJjaE5hbWUiLCJzaG91bGRTaGFyZSIsInJlcXVpcmVDcmVkZW50aWFsIiwicmVxdWVzdCIsImluaXQiLCJwYXJhbXMiLCJhZGRMaXN0ZW5lciIsIm9uU3RhdHMiLCJzdGF0cyIsInNlbmQiLCJvbk1lc3NhZ2UiLCJ0eXBlIiwiYm9keSIsIm9uY2UiLCJpZCIsInN0YXRzTG9nIiwiZW1pdCIsImxlbmd0aCIsImRpc3Bvc2UiLCJyZW1vdmVMaXN0ZW5lciIsInNjb3BlIiwiVFJBTlNJRU5UIl0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELE9BQU9BLFNBQVMsTUFBTTtBQUN0QixTQUFTQyxNQUFNLEVBQUVDLFVBQVUsRUFBRUMsS0FBSyxRQUFRLGlCQUFpQjtBQUMzRCxTQUFTQyxRQUFRLFFBQVEsNEJBQWtCO0FBQzNDLFNBQVNDLFlBQVksUUFBUSxpQ0FBdUI7QUFFcEQsT0FBT0MsYUFBc0MsZ0JBQWdCO0FBQzdELFNBQVNDLE9BQU8sUUFBUSxlQUFlO0FBRXZDLE1BQU1DLEtBQUssSUFBSVI7QUFHZixPQUFPLE1BQU1TLDJCQUEyQkg7SUFDdkJJLFNBQVMsY0FBYztJQUN2QyxPQUFjQyxjQUFjLEtBQUs7SUFDakMsT0FBY0Msb0JBQW9CLE1BQWU7SUFFakQsWUFDQyxBQUNBQyxPQUF1QixDQUN0QjtRQUNELEtBQUssQ0FBQ0E7SUFDTix5Q0FBeUM7SUFDekMsNkNBQTZDO0lBQzlDO0lBRUEsTUFDYUMsS0FBS0MsTUFBa0IsRUFBRTtRQUNyQ1AsR0FBR1EsV0FBVyxDQUFDLGVBQWUsSUFBSSxDQUFDQyxPQUFPO0lBQzNDO0lBR1FBLFFBQVFDLEtBQWlCLEVBQUU7UUFDbEMsSUFBSSxDQUFDQyxJQUFJLENBQUMsU0FBU0Q7SUFDcEI7SUFHT0UsVUFBVUMsSUFBWSxFQUFFQyxJQUFlLEVBQUU7UUFDL0MsT0FBUUQ7WUFDUCxLQUFLO2dCQUNKLElBQUksQ0FBQ2hCLGFBQWFpQixPQUFPO2dCQUN6QmQsR0FBR2UsSUFBSSxDQUFDLENBQUMsZUFBZSxFQUFFRCxLQUFLRSxFQUFFLEVBQUUsRUFBRUMsQ0FBQUE7b0JBQ3BDLElBQUksQ0FBQ04sSUFBSSxDQUFDLFlBQVlNO2dCQUN2QjtnQkFDQWpCLEdBQUdrQixJQUFJLENBQUMseUJBQXlCO29CQUNoQ0YsSUFBSUYsS0FBS0UsRUFBRTtvQkFDWEcsUUFBUUwsS0FBS0ssTUFBTTtnQkFDcEI7Z0JBQ0E7UUFDRjtJQUNEO0lBR09DLFVBQVU7UUFDaEJwQixHQUFHcUIsY0FBYyxDQUFDLGVBQWUsSUFBSSxDQUFDWixPQUFPO0lBQzlDO0FBQ0Q7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7UUE3Q2NhLE9BQU8zQixNQUFNNEIsU0FBUyJ9