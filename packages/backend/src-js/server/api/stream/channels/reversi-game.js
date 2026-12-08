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
 */ import { Inject, Injectable, Scope } from "@nestjs/common";
import { bindThis } from "../../../../decorators.js";
import { ReversiService } from "../../../../core/ReversiService.js";
import { ReversiGameEntityService } from "../../../../core/entities/ReversiGameEntityService.js";
import { isJsonObject } from "../../../../misc/json-value.js";
import Channel from "../channel.js";
import { REQUEST } from "@nestjs/core";
export class ReversiGameChannel extends Channel {
    reversiService;
    reversiGameEntityService;
    chName = 'reversiGame';
    static shouldShare = false;
    static requireCredential = false;
    gameId = null;
    constructor(request, reversiService, reversiGameEntityService){
        super(request), this.reversiService = reversiService, this.reversiGameEntityService = reversiGameEntityService;
    }
    async init(params) {
        if (typeof params.gameId !== 'string') return;
        this.gameId = params.gameId;
        this.subscriber.on(`reversiGameStream:${this.gameId}`, this.send);
    }
    onMessage(type, body) {
        switch(type){
            case 'ready':
                if (typeof body !== 'boolean') return;
                this.ready(body);
                break;
            case 'updateSettings':
                if (!isJsonObject(body)) return;
                if (!this.reversiService.isValidReversiUpdateKey(body.key)) return;
                if (!this.reversiService.isValidReversiUpdateValue(body.key, body.value)) return;
                this.updateSettings(body.key, body.value);
                break;
            case 'cancel':
                this.cancelGame();
                break;
            case 'putStone':
                if (!isJsonObject(body)) return;
                if (typeof body.pos !== 'number') return;
                if (typeof body.id !== 'string') return;
                this.putStone(body.pos, body.id);
                break;
            case 'claimTimeIsUp':
                this.claimTimeIsUp();
                break;
        }
    }
    async updateSettings(key, value) {
        if (this.user == null) return;
        this.reversiService.updateSettings(this.gameId, this.user, key, value);
    }
    async ready(ready) {
        if (this.user == null) return;
        this.reversiService.gameReady(this.gameId, this.user, ready);
    }
    async cancelGame() {
        if (this.user == null) return;
        this.reversiService.cancelGame(this.gameId, this.user);
    }
    async putStone(pos, id) {
        if (this.user == null) return;
        this.reversiService.putStoneToGame(this.gameId, this.user, pos, id);
    }
    async claimTimeIsUp() {
        if (this.user == null) return;
        this.reversiService.checkTimeout(this.gameId);
    }
    dispose() {
        // Unsubscribe events
        this.subscriber.off(`reversiGameStream:${this.gameId}`, this.send);
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof JsonObject === "undefined" ? Object : JsonObject
    ]),
    _ts_metadata("design:returntype", Promise)
], ReversiGameChannel.prototype, "init", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        String,
        typeof JsonValue === "undefined" ? Object : JsonValue
    ]),
    _ts_metadata("design:returntype", void 0)
], ReversiGameChannel.prototype, "onMessage", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof K === "undefined" ? Object : K,
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], ReversiGameChannel.prototype, "updateSettings", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Boolean
    ]),
    _ts_metadata("design:returntype", Promise)
], ReversiGameChannel.prototype, "ready", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", []),
    _ts_metadata("design:returntype", Promise)
], ReversiGameChannel.prototype, "cancelGame", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Number,
        String
    ]),
    _ts_metadata("design:returntype", Promise)
], ReversiGameChannel.prototype, "putStone", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", []),
    _ts_metadata("design:returntype", Promise)
], ReversiGameChannel.prototype, "claimTimeIsUp", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", []),
    _ts_metadata("design:returntype", void 0)
], ReversiGameChannel.prototype, "dispose", null);
ReversiGameChannel = _ts_decorate([
    Injectable({
        scope: Scope.TRANSIENT
    }),
    _ts_param(0, Inject(REQUEST)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof ChannelRequest === "undefined" ? Object : ChannelRequest,
        typeof ReversiService === "undefined" ? Object : ReversiService,
        typeof ReversiGameEntityService === "undefined" ? Object : ReversiGameEntityService
    ])
], ReversiGameChannel);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL3N0cmVhbS9jaGFubmVscy9yZXZlcnNpLWdhbWUudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEluamVjdCwgSW5qZWN0YWJsZSwgU2NvcGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgdHlwZSB7IE1pUmV2ZXJzaUdhbWUgfSBmcm9tICdAL21vZGVscy9fLmpzJztcbmltcG9ydCB7IGJpbmRUaGlzIH0gZnJvbSAnQC9kZWNvcmF0b3JzLmpzJztcbmltcG9ydCB7IFJldmVyc2lTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL1JldmVyc2lTZXJ2aWNlLmpzJztcbmltcG9ydCB7IFJldmVyc2lHYW1lRW50aXR5U2VydmljZSB9IGZyb20gJ0AvY29yZS9lbnRpdGllcy9SZXZlcnNpR2FtZUVudGl0eVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgaXNKc29uT2JqZWN0IH0gZnJvbSAnQC9taXNjL2pzb24tdmFsdWUuanMnO1xuaW1wb3J0IHR5cGUgeyBKc29uT2JqZWN0LCBKc29uVmFsdWUgfSBmcm9tICdAL21pc2MvanNvbi12YWx1ZS5qcyc7XG5pbXBvcnQgQ2hhbm5lbCwgeyB0eXBlIENoYW5uZWxSZXF1ZXN0IH0gZnJvbSAnLi4vY2hhbm5lbC5qcyc7XG5pbXBvcnQgeyByZXZlcnNpVXBkYXRlS2V5cyB9IGZyb20gJ21pc3NrZXktanMnO1xuaW1wb3J0IHsgUkVRVUVTVCB9IGZyb20gJ0BuZXN0anMvY29yZSc7XG5cbkBJbmplY3RhYmxlKHsgc2NvcGU6IFNjb3BlLlRSQU5TSUVOVCB9KVxuZXhwb3J0IGNsYXNzIFJldmVyc2lHYW1lQ2hhbm5lbCBleHRlbmRzIENoYW5uZWwge1xuXHRwdWJsaWMgcmVhZG9ubHkgY2hOYW1lID0gJ3JldmVyc2lHYW1lJztcblx0cHVibGljIHN0YXRpYyBzaG91bGRTaGFyZSA9IGZhbHNlO1xuXHRwdWJsaWMgc3RhdGljIHJlcXVpcmVDcmVkZW50aWFsID0gZmFsc2UgYXMgY29uc3Q7XG5cdHByaXZhdGUgZ2FtZUlkOiBNaVJldmVyc2lHYW1lWydpZCddIHwgbnVsbCA9IG51bGw7XG5cblx0Y29uc3RydWN0b3IoXG5cdFx0QEluamVjdChSRVFVRVNUKVxuXHRcdHJlcXVlc3Q6IENoYW5uZWxSZXF1ZXN0LFxuXG5cdFx0cHJpdmF0ZSByZXZlcnNpU2VydmljZTogUmV2ZXJzaVNlcnZpY2UsXG5cdFx0cHJpdmF0ZSByZXZlcnNpR2FtZUVudGl0eVNlcnZpY2U6IFJldmVyc2lHYW1lRW50aXR5U2VydmljZSxcblx0KSB7XG5cdFx0c3VwZXIocmVxdWVzdCk7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIGluaXQocGFyYW1zOiBKc29uT2JqZWN0KSB7XG5cdFx0aWYgKHR5cGVvZiBwYXJhbXMuZ2FtZUlkICE9PSAnc3RyaW5nJykgcmV0dXJuO1xuXHRcdHRoaXMuZ2FtZUlkID0gcGFyYW1zLmdhbWVJZDtcblxuXHRcdHRoaXMuc3Vic2NyaWJlci5vbihgcmV2ZXJzaUdhbWVTdHJlYW06JHt0aGlzLmdhbWVJZH1gLCB0aGlzLnNlbmQpO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBvbk1lc3NhZ2UodHlwZTogc3RyaW5nLCBib2R5OiBKc29uVmFsdWUpIHtcblx0XHRzd2l0Y2ggKHR5cGUpIHtcblx0XHRcdGNhc2UgJ3JlYWR5Jzpcblx0XHRcdFx0aWYgKHR5cGVvZiBib2R5ICE9PSAnYm9vbGVhbicpIHJldHVybjtcblx0XHRcdFx0dGhpcy5yZWFkeShib2R5KTtcblx0XHRcdFx0YnJlYWs7XG5cdFx0XHRjYXNlICd1cGRhdGVTZXR0aW5ncyc6XG5cdFx0XHRcdGlmICghaXNKc29uT2JqZWN0KGJvZHkpKSByZXR1cm47XG5cdFx0XHRcdGlmICghdGhpcy5yZXZlcnNpU2VydmljZS5pc1ZhbGlkUmV2ZXJzaVVwZGF0ZUtleShib2R5LmtleSkpIHJldHVybjtcblx0XHRcdFx0aWYgKCF0aGlzLnJldmVyc2lTZXJ2aWNlLmlzVmFsaWRSZXZlcnNpVXBkYXRlVmFsdWUoYm9keS5rZXksIGJvZHkudmFsdWUpKSByZXR1cm47XG5cblx0XHRcdFx0dGhpcy51cGRhdGVTZXR0aW5ncyhib2R5LmtleSwgYm9keS52YWx1ZSk7XG5cdFx0XHRcdGJyZWFrO1xuXHRcdFx0Y2FzZSAnY2FuY2VsJzpcblx0XHRcdFx0dGhpcy5jYW5jZWxHYW1lKCk7XG5cdFx0XHRcdGJyZWFrO1xuXHRcdFx0Y2FzZSAncHV0U3RvbmUnOlxuXHRcdFx0XHRpZiAoIWlzSnNvbk9iamVjdChib2R5KSkgcmV0dXJuO1xuXHRcdFx0XHRpZiAodHlwZW9mIGJvZHkucG9zICE9PSAnbnVtYmVyJykgcmV0dXJuO1xuXHRcdFx0XHRpZiAodHlwZW9mIGJvZHkuaWQgIT09ICdzdHJpbmcnKSByZXR1cm47XG5cdFx0XHRcdHRoaXMucHV0U3RvbmUoYm9keS5wb3MsIGJvZHkuaWQpO1xuXHRcdFx0XHRicmVhaztcblx0XHRcdGNhc2UgJ2NsYWltVGltZUlzVXAnOiB0aGlzLmNsYWltVGltZUlzVXAoKTsgYnJlYWs7XG5cdFx0fVxuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHByaXZhdGUgYXN5bmMgdXBkYXRlU2V0dGluZ3M8SyBleHRlbmRzIHR5cGVvZiByZXZlcnNpVXBkYXRlS2V5c1tudW1iZXJdPihrZXk6IEssIHZhbHVlOiBNaVJldmVyc2lHYW1lW0tdKSB7XG5cdFx0aWYgKHRoaXMudXNlciA9PSBudWxsKSByZXR1cm47XG5cblx0XHR0aGlzLnJldmVyc2lTZXJ2aWNlLnVwZGF0ZVNldHRpbmdzKHRoaXMuZ2FtZUlkISwgdGhpcy51c2VyLCBrZXksIHZhbHVlKTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwcml2YXRlIGFzeW5jIHJlYWR5KHJlYWR5OiBib29sZWFuKSB7XG5cdFx0aWYgKHRoaXMudXNlciA9PSBudWxsKSByZXR1cm47XG5cblx0XHR0aGlzLnJldmVyc2lTZXJ2aWNlLmdhbWVSZWFkeSh0aGlzLmdhbWVJZCEsIHRoaXMudXNlciwgcmVhZHkpO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHByaXZhdGUgYXN5bmMgY2FuY2VsR2FtZSgpIHtcblx0XHRpZiAodGhpcy51c2VyID09IG51bGwpIHJldHVybjtcblxuXHRcdHRoaXMucmV2ZXJzaVNlcnZpY2UuY2FuY2VsR2FtZSh0aGlzLmdhbWVJZCEsIHRoaXMudXNlcik7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHJpdmF0ZSBhc3luYyBwdXRTdG9uZShwb3M6IG51bWJlciwgaWQ6IHN0cmluZykge1xuXHRcdGlmICh0aGlzLnVzZXIgPT0gbnVsbCkgcmV0dXJuO1xuXG5cdFx0dGhpcy5yZXZlcnNpU2VydmljZS5wdXRTdG9uZVRvR2FtZSh0aGlzLmdhbWVJZCEsIHRoaXMudXNlciwgcG9zLCBpZCk7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHJpdmF0ZSBhc3luYyBjbGFpbVRpbWVJc1VwKCkge1xuXHRcdGlmICh0aGlzLnVzZXIgPT0gbnVsbCkgcmV0dXJuO1xuXG5cdFx0dGhpcy5yZXZlcnNpU2VydmljZS5jaGVja1RpbWVvdXQodGhpcy5nYW1lSWQhKTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgZGlzcG9zZSgpIHtcblx0XHQvLyBVbnN1YnNjcmliZSBldmVudHNcblx0XHR0aGlzLnN1YnNjcmliZXIub2ZmKGByZXZlcnNpR2FtZVN0cmVhbToke3RoaXMuZ2FtZUlkfWAsIHRoaXMuc2VuZCk7XG5cdH1cbn1cblxuIl0sIm5hbWVzIjpbIkluamVjdCIsIkluamVjdGFibGUiLCJTY29wZSIsImJpbmRUaGlzIiwiUmV2ZXJzaVNlcnZpY2UiLCJSZXZlcnNpR2FtZUVudGl0eVNlcnZpY2UiLCJpc0pzb25PYmplY3QiLCJDaGFubmVsIiwiUkVRVUVTVCIsIlJldmVyc2lHYW1lQ2hhbm5lbCIsImNoTmFtZSIsInNob3VsZFNoYXJlIiwicmVxdWlyZUNyZWRlbnRpYWwiLCJnYW1lSWQiLCJyZXF1ZXN0IiwicmV2ZXJzaVNlcnZpY2UiLCJyZXZlcnNpR2FtZUVudGl0eVNlcnZpY2UiLCJpbml0IiwicGFyYW1zIiwic3Vic2NyaWJlciIsIm9uIiwic2VuZCIsIm9uTWVzc2FnZSIsInR5cGUiLCJib2R5IiwicmVhZHkiLCJpc1ZhbGlkUmV2ZXJzaVVwZGF0ZUtleSIsImtleSIsImlzVmFsaWRSZXZlcnNpVXBkYXRlVmFsdWUiLCJ2YWx1ZSIsInVwZGF0ZVNldHRpbmdzIiwiY2FuY2VsR2FtZSIsInBvcyIsImlkIiwicHV0U3RvbmUiLCJjbGFpbVRpbWVJc1VwIiwidXNlciIsImdhbWVSZWFkeSIsInB1dFN0b25lVG9HYW1lIiwiY2hlY2tUaW1lb3V0IiwiZGlzcG9zZSIsIm9mZiIsInNjb3BlIiwiVFJBTlNJRU5UIl0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLE1BQU0sRUFBRUMsVUFBVSxFQUFFQyxLQUFLLFFBQVEsaUJBQWlCO0FBRTNELFNBQVNDLFFBQVEsUUFBUSw0QkFBa0I7QUFDM0MsU0FBU0MsY0FBYyxRQUFRLHFDQUEyQjtBQUMxRCxTQUFTQyx3QkFBd0IsUUFBUSx3REFBOEM7QUFDdkYsU0FBU0MsWUFBWSxRQUFRLGlDQUF1QjtBQUVwRCxPQUFPQyxhQUFzQyxnQkFBZ0I7QUFFN0QsU0FBU0MsT0FBTyxRQUFRLGVBQWU7QUFHdkMsT0FBTyxNQUFNQywyQkFBMkJGOzs7SUFDdkJHLFNBQVMsY0FBYztJQUN2QyxPQUFjQyxjQUFjLE1BQU07SUFDbEMsT0FBY0Msb0JBQW9CLE1BQWU7SUFDekNDLFNBQXFDLEtBQUs7SUFFbEQsWUFDQyxBQUNBQyxPQUF1QixFQUV2QixBQUFRQyxjQUE4QixFQUN0QyxBQUFRQyx3QkFBa0QsQ0FDekQ7UUFDRCxLQUFLLENBQUNGLGVBSEVDLGlCQUFBQSxxQkFDQUMsMkJBQUFBO0lBR1Q7SUFFQSxNQUNhQyxLQUFLQyxNQUFrQixFQUFFO1FBQ3JDLElBQUksT0FBT0EsT0FBT0wsTUFBTSxLQUFLLFVBQVU7UUFDdkMsSUFBSSxDQUFDQSxNQUFNLEdBQUdLLE9BQU9MLE1BQU07UUFFM0IsSUFBSSxDQUFDTSxVQUFVLENBQUNDLEVBQUUsQ0FBQyxDQUFDLGtCQUFrQixFQUFFLElBQUksQ0FBQ1AsTUFBTSxFQUFFLEVBQUUsSUFBSSxDQUFDUSxJQUFJO0lBQ2pFO0lBR09DLFVBQVVDLElBQVksRUFBRUMsSUFBZSxFQUFFO1FBQy9DLE9BQVFEO1lBQ1AsS0FBSztnQkFDSixJQUFJLE9BQU9DLFNBQVMsV0FBVztnQkFDL0IsSUFBSSxDQUFDQyxLQUFLLENBQUNEO2dCQUNYO1lBQ0QsS0FBSztnQkFDSixJQUFJLENBQUNsQixhQUFha0IsT0FBTztnQkFDekIsSUFBSSxDQUFDLElBQUksQ0FBQ1QsY0FBYyxDQUFDVyx1QkFBdUIsQ0FBQ0YsS0FBS0csR0FBRyxHQUFHO2dCQUM1RCxJQUFJLENBQUMsSUFBSSxDQUFDWixjQUFjLENBQUNhLHlCQUF5QixDQUFDSixLQUFLRyxHQUFHLEVBQUVILEtBQUtLLEtBQUssR0FBRztnQkFFMUUsSUFBSSxDQUFDQyxjQUFjLENBQUNOLEtBQUtHLEdBQUcsRUFBRUgsS0FBS0ssS0FBSztnQkFDeEM7WUFDRCxLQUFLO2dCQUNKLElBQUksQ0FBQ0UsVUFBVTtnQkFDZjtZQUNELEtBQUs7Z0JBQ0osSUFBSSxDQUFDekIsYUFBYWtCLE9BQU87Z0JBQ3pCLElBQUksT0FBT0EsS0FBS1EsR0FBRyxLQUFLLFVBQVU7Z0JBQ2xDLElBQUksT0FBT1IsS0FBS1MsRUFBRSxLQUFLLFVBQVU7Z0JBQ2pDLElBQUksQ0FBQ0MsUUFBUSxDQUFDVixLQUFLUSxHQUFHLEVBQUVSLEtBQUtTLEVBQUU7Z0JBQy9CO1lBQ0QsS0FBSztnQkFBaUIsSUFBSSxDQUFDRSxhQUFhO2dCQUFJO1FBQzdDO0lBQ0Q7SUFFQSxNQUNjTCxlQUEyREgsR0FBTSxFQUFFRSxLQUF1QixFQUFFO1FBQ3pHLElBQUksSUFBSSxDQUFDTyxJQUFJLElBQUksTUFBTTtRQUV2QixJQUFJLENBQUNyQixjQUFjLENBQUNlLGNBQWMsQ0FBQyxJQUFJLENBQUNqQixNQUFNLEVBQUcsSUFBSSxDQUFDdUIsSUFBSSxFQUFFVCxLQUFLRTtJQUNsRTtJQUVBLE1BQ2NKLE1BQU1BLEtBQWMsRUFBRTtRQUNuQyxJQUFJLElBQUksQ0FBQ1csSUFBSSxJQUFJLE1BQU07UUFFdkIsSUFBSSxDQUFDckIsY0FBYyxDQUFDc0IsU0FBUyxDQUFDLElBQUksQ0FBQ3hCLE1BQU0sRUFBRyxJQUFJLENBQUN1QixJQUFJLEVBQUVYO0lBQ3hEO0lBRUEsTUFDY00sYUFBYTtRQUMxQixJQUFJLElBQUksQ0FBQ0ssSUFBSSxJQUFJLE1BQU07UUFFdkIsSUFBSSxDQUFDckIsY0FBYyxDQUFDZ0IsVUFBVSxDQUFDLElBQUksQ0FBQ2xCLE1BQU0sRUFBRyxJQUFJLENBQUN1QixJQUFJO0lBQ3ZEO0lBRUEsTUFDY0YsU0FBU0YsR0FBVyxFQUFFQyxFQUFVLEVBQUU7UUFDL0MsSUFBSSxJQUFJLENBQUNHLElBQUksSUFBSSxNQUFNO1FBRXZCLElBQUksQ0FBQ3JCLGNBQWMsQ0FBQ3VCLGNBQWMsQ0FBQyxJQUFJLENBQUN6QixNQUFNLEVBQUcsSUFBSSxDQUFDdUIsSUFBSSxFQUFFSixLQUFLQztJQUNsRTtJQUVBLE1BQ2NFLGdCQUFnQjtRQUM3QixJQUFJLElBQUksQ0FBQ0MsSUFBSSxJQUFJLE1BQU07UUFFdkIsSUFBSSxDQUFDckIsY0FBYyxDQUFDd0IsWUFBWSxDQUFDLElBQUksQ0FBQzFCLE1BQU07SUFDN0M7SUFHTzJCLFVBQVU7UUFDaEIscUJBQXFCO1FBQ3JCLElBQUksQ0FBQ3JCLFVBQVUsQ0FBQ3NCLEdBQUcsQ0FBQyxDQUFDLGtCQUFrQixFQUFFLElBQUksQ0FBQzVCLE1BQU0sRUFBRSxFQUFFLElBQUksQ0FBQ1EsSUFBSTtJQUNsRTtBQUNEOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O1FBNUZjcUIsT0FBT3hDLE1BQU15QyxTQUFTIn0=