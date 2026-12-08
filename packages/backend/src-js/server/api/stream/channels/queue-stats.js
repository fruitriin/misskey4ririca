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
export class QueueStatsChannel extends Channel {
    chName = 'queueStats';
    static shouldShare = true;
    static requireCredential = false;
    constructor(request){
        super(request);
    //this.onStats = this.onStats.bind(this);
    //this.onMessage = this.onMessage.bind(this);
    }
    async init(params) {
        ev.addListener('queueStats', this.onStats);
    }
    onStats(stats) {
        this.send('stats', stats);
    }
    onMessage(type, body) {
        switch(type){
            case 'requestLog':
                if (!isJsonObject(body)) return;
                if (typeof body.id !== 'string') return;
                if (typeof body.length !== 'number') return;
                ev.once(`queueStatsLog:${body.id}`, (statsLog)=>{
                    this.send('statsLog', statsLog);
                });
                ev.emit('requestQueueStatsLog', {
                    id: body.id,
                    length: body.length
                });
                break;
        }
    }
    dispose() {
        ev.removeListener('queueStats', this.onStats);
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof JsonObject === "undefined" ? Object : JsonObject
    ]),
    _ts_metadata("design:returntype", Promise)
], QueueStatsChannel.prototype, "init", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof JsonObject === "undefined" ? Object : JsonObject
    ]),
    _ts_metadata("design:returntype", void 0)
], QueueStatsChannel.prototype, "onStats", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        String,
        typeof JsonValue === "undefined" ? Object : JsonValue
    ]),
    _ts_metadata("design:returntype", void 0)
], QueueStatsChannel.prototype, "onMessage", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", []),
    _ts_metadata("design:returntype", void 0)
], QueueStatsChannel.prototype, "dispose", null);
QueueStatsChannel = _ts_decorate([
    Injectable({
        scope: Scope.TRANSIENT
    }),
    _ts_param(0, Inject(REQUEST)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof ChannelRequest === "undefined" ? Object : ChannelRequest
    ])
], QueueStatsChannel);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL3N0cmVhbS9jaGFubmVscy9xdWV1ZS1zdGF0cy50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IFhldiBmcm9tICd4ZXYnO1xuaW1wb3J0IHsgSW5qZWN0LCBJbmplY3RhYmxlLCBTY29wZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB7IGJpbmRUaGlzIH0gZnJvbSAnQC9kZWNvcmF0b3JzLmpzJztcbmltcG9ydCB7IGlzSnNvbk9iamVjdCB9IGZyb20gJ0AvbWlzYy9qc29uLXZhbHVlLmpzJztcbmltcG9ydCB0eXBlIHsgSnNvbk9iamVjdCwgSnNvblZhbHVlIH0gZnJvbSAnQC9taXNjL2pzb24tdmFsdWUuanMnO1xuaW1wb3J0IENoYW5uZWwsIHsgdHlwZSBDaGFubmVsUmVxdWVzdCB9IGZyb20gJy4uL2NoYW5uZWwuanMnO1xuaW1wb3J0IHsgUkVRVUVTVCB9IGZyb20gJ0BuZXN0anMvY29yZSc7XG5cbmNvbnN0IGV2ID0gbmV3IFhldigpO1xuXG5ASW5qZWN0YWJsZSh7IHNjb3BlOiBTY29wZS5UUkFOU0lFTlQgfSlcbmV4cG9ydCBjbGFzcyBRdWV1ZVN0YXRzQ2hhbm5lbCBleHRlbmRzIENoYW5uZWwge1xuXHRwdWJsaWMgcmVhZG9ubHkgY2hOYW1lID0gJ3F1ZXVlU3RhdHMnO1xuXHRwdWJsaWMgc3RhdGljIHNob3VsZFNoYXJlID0gdHJ1ZTtcblx0cHVibGljIHN0YXRpYyByZXF1aXJlQ3JlZGVudGlhbCA9IGZhbHNlIGFzIGNvbnN0O1xuXG5cdGNvbnN0cnVjdG9yKFxuXHRcdEBJbmplY3QoUkVRVUVTVClcblx0XHRyZXF1ZXN0OiBDaGFubmVsUmVxdWVzdCxcblx0KSB7XG5cdFx0c3VwZXIocmVxdWVzdCk7XG5cdFx0Ly90aGlzLm9uU3RhdHMgPSB0aGlzLm9uU3RhdHMuYmluZCh0aGlzKTtcblx0XHQvL3RoaXMub25NZXNzYWdlID0gdGhpcy5vbk1lc3NhZ2UuYmluZCh0aGlzKTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgaW5pdChwYXJhbXM6IEpzb25PYmplY3QpIHtcblx0XHRldi5hZGRMaXN0ZW5lcigncXVldWVTdGF0cycsIHRoaXMub25TdGF0cyk7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHJpdmF0ZSBvblN0YXRzKHN0YXRzOiBKc29uT2JqZWN0KSB7XG5cdFx0dGhpcy5zZW5kKCdzdGF0cycsIHN0YXRzKTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgb25NZXNzYWdlKHR5cGU6IHN0cmluZywgYm9keTogSnNvblZhbHVlKSB7XG5cdFx0c3dpdGNoICh0eXBlKSB7XG5cdFx0XHRjYXNlICdyZXF1ZXN0TG9nJzpcblx0XHRcdFx0aWYgKCFpc0pzb25PYmplY3QoYm9keSkpIHJldHVybjtcblx0XHRcdFx0aWYgKHR5cGVvZiBib2R5LmlkICE9PSAnc3RyaW5nJykgcmV0dXJuO1xuXHRcdFx0XHRpZiAodHlwZW9mIGJvZHkubGVuZ3RoICE9PSAnbnVtYmVyJykgcmV0dXJuO1xuXHRcdFx0XHRldi5vbmNlKGBxdWV1ZVN0YXRzTG9nOiR7Ym9keS5pZH1gLCBzdGF0c0xvZyA9PiB7XG5cdFx0XHRcdFx0dGhpcy5zZW5kKCdzdGF0c0xvZycsIHN0YXRzTG9nKTtcblx0XHRcdFx0fSk7XG5cdFx0XHRcdGV2LmVtaXQoJ3JlcXVlc3RRdWV1ZVN0YXRzTG9nJywge1xuXHRcdFx0XHRcdGlkOiBib2R5LmlkLFxuXHRcdFx0XHRcdGxlbmd0aDogYm9keS5sZW5ndGgsXG5cdFx0XHRcdH0pO1xuXHRcdFx0XHRicmVhaztcblx0XHR9XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGRpc3Bvc2UoKSB7XG5cdFx0ZXYucmVtb3ZlTGlzdGVuZXIoJ3F1ZXVlU3RhdHMnLCB0aGlzLm9uU3RhdHMpO1xuXHR9XG59XG4iXSwibmFtZXMiOlsiWGV2IiwiSW5qZWN0IiwiSW5qZWN0YWJsZSIsIlNjb3BlIiwiYmluZFRoaXMiLCJpc0pzb25PYmplY3QiLCJDaGFubmVsIiwiUkVRVUVTVCIsImV2IiwiUXVldWVTdGF0c0NoYW5uZWwiLCJjaE5hbWUiLCJzaG91bGRTaGFyZSIsInJlcXVpcmVDcmVkZW50aWFsIiwicmVxdWVzdCIsImluaXQiLCJwYXJhbXMiLCJhZGRMaXN0ZW5lciIsIm9uU3RhdHMiLCJzdGF0cyIsInNlbmQiLCJvbk1lc3NhZ2UiLCJ0eXBlIiwiYm9keSIsImlkIiwibGVuZ3RoIiwib25jZSIsInN0YXRzTG9nIiwiZW1pdCIsImRpc3Bvc2UiLCJyZW1vdmVMaXN0ZW5lciIsInNjb3BlIiwiVFJBTlNJRU5UIl0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELE9BQU9BLFNBQVMsTUFBTTtBQUN0QixTQUFTQyxNQUFNLEVBQUVDLFVBQVUsRUFBRUMsS0FBSyxRQUFRLGlCQUFpQjtBQUMzRCxTQUFTQyxRQUFRLFFBQVEsNEJBQWtCO0FBQzNDLFNBQVNDLFlBQVksUUFBUSxpQ0FBdUI7QUFFcEQsT0FBT0MsYUFBc0MsZ0JBQWdCO0FBQzdELFNBQVNDLE9BQU8sUUFBUSxlQUFlO0FBRXZDLE1BQU1DLEtBQUssSUFBSVI7QUFHZixPQUFPLE1BQU1TLDBCQUEwQkg7SUFDdEJJLFNBQVMsYUFBYTtJQUN0QyxPQUFjQyxjQUFjLEtBQUs7SUFDakMsT0FBY0Msb0JBQW9CLE1BQWU7SUFFakQsWUFDQyxBQUNBQyxPQUF1QixDQUN0QjtRQUNELEtBQUssQ0FBQ0E7SUFDTix5Q0FBeUM7SUFDekMsNkNBQTZDO0lBQzlDO0lBRUEsTUFDYUMsS0FBS0MsTUFBa0IsRUFBRTtRQUNyQ1AsR0FBR1EsV0FBVyxDQUFDLGNBQWMsSUFBSSxDQUFDQyxPQUFPO0lBQzFDO0lBR1FBLFFBQVFDLEtBQWlCLEVBQUU7UUFDbEMsSUFBSSxDQUFDQyxJQUFJLENBQUMsU0FBU0Q7SUFDcEI7SUFHT0UsVUFBVUMsSUFBWSxFQUFFQyxJQUFlLEVBQUU7UUFDL0MsT0FBUUQ7WUFDUCxLQUFLO2dCQUNKLElBQUksQ0FBQ2hCLGFBQWFpQixPQUFPO2dCQUN6QixJQUFJLE9BQU9BLEtBQUtDLEVBQUUsS0FBSyxVQUFVO2dCQUNqQyxJQUFJLE9BQU9ELEtBQUtFLE1BQU0sS0FBSyxVQUFVO2dCQUNyQ2hCLEdBQUdpQixJQUFJLENBQUMsQ0FBQyxjQUFjLEVBQUVILEtBQUtDLEVBQUUsRUFBRSxFQUFFRyxDQUFBQTtvQkFDbkMsSUFBSSxDQUFDUCxJQUFJLENBQUMsWUFBWU87Z0JBQ3ZCO2dCQUNBbEIsR0FBR21CLElBQUksQ0FBQyx3QkFBd0I7b0JBQy9CSixJQUFJRCxLQUFLQyxFQUFFO29CQUNYQyxRQUFRRixLQUFLRSxNQUFNO2dCQUNwQjtnQkFDQTtRQUNGO0lBQ0Q7SUFHT0ksVUFBVTtRQUNoQnBCLEdBQUdxQixjQUFjLENBQUMsY0FBYyxJQUFJLENBQUNaLE9BQU87SUFDN0M7QUFDRDs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztRQS9DY2EsT0FBTzNCLE1BQU00QixTQUFTIn0=