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
import Channel from "../channel.js";
import { REQUEST } from "@nestjs/core";
export class ReversiChannel extends Channel {
    chName = 'reversi';
    static shouldShare = true;
    static requireCredential = true;
    static kind = 'read:account';
    constructor(request){
        super(request);
    }
    async init(params) {
        this.subscriber.on(`reversiStream:${this.user.id}`, this.send);
    }
    dispose() {
        // Unsubscribe events
        this.subscriber.off(`reversiStream:${this.user.id}`, this.send);
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof JsonObject === "undefined" ? Object : JsonObject
    ]),
    _ts_metadata("design:returntype", Promise)
], ReversiChannel.prototype, "init", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", []),
    _ts_metadata("design:returntype", void 0)
], ReversiChannel.prototype, "dispose", null);
ReversiChannel = _ts_decorate([
    Injectable({
        scope: Scope.TRANSIENT
    }),
    _ts_param(0, Inject(REQUEST)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof ChannelRequest === "undefined" ? Object : ChannelRequest
    ])
], ReversiChannel);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL3N0cmVhbS9jaGFubmVscy9yZXZlcnNpLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBJbmplY3QsIEluamVjdGFibGUsIFNjb3BlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHsgYmluZFRoaXMgfSBmcm9tICdAL2RlY29yYXRvcnMuanMnO1xuaW1wb3J0IHR5cGUgeyBKc29uT2JqZWN0IH0gZnJvbSAnQC9taXNjL2pzb24tdmFsdWUuanMnO1xuaW1wb3J0IENoYW5uZWwsIHsgdHlwZSBDaGFubmVsUmVxdWVzdCB9IGZyb20gJy4uL2NoYW5uZWwuanMnO1xuaW1wb3J0IHsgUkVRVUVTVCB9IGZyb20gJ0BuZXN0anMvY29yZSc7XG5cbkBJbmplY3RhYmxlKHsgc2NvcGU6IFNjb3BlLlRSQU5TSUVOVCB9KVxuZXhwb3J0IGNsYXNzIFJldmVyc2lDaGFubmVsIGV4dGVuZHMgQ2hhbm5lbCB7XG5cdHB1YmxpYyByZWFkb25seSBjaE5hbWUgPSAncmV2ZXJzaSc7XG5cdHB1YmxpYyBzdGF0aWMgc2hvdWxkU2hhcmUgPSB0cnVlO1xuXHRwdWJsaWMgc3RhdGljIHJlcXVpcmVDcmVkZW50aWFsID0gdHJ1ZSBhcyBjb25zdDtcblx0cHVibGljIHN0YXRpYyBraW5kID0gJ3JlYWQ6YWNjb3VudCc7XG5cblx0Y29uc3RydWN0b3IoXG5cdFx0QEluamVjdChSRVFVRVNUKVxuXHRcdHJlcXVlc3Q6IENoYW5uZWxSZXF1ZXN0LFxuXHQpIHtcblx0XHRzdXBlcihyZXF1ZXN0KTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgaW5pdChwYXJhbXM6IEpzb25PYmplY3QpIHtcblx0XHR0aGlzLnN1YnNjcmliZXIub24oYHJldmVyc2lTdHJlYW06JHt0aGlzLnVzZXIhLmlkfWAsIHRoaXMuc2VuZCk7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGRpc3Bvc2UoKSB7XG5cdFx0Ly8gVW5zdWJzY3JpYmUgZXZlbnRzXG5cdFx0dGhpcy5zdWJzY3JpYmVyLm9mZihgcmV2ZXJzaVN0cmVhbToke3RoaXMudXNlciEuaWR9YCwgdGhpcy5zZW5kKTtcblx0fVxufVxuIl0sIm5hbWVzIjpbIkluamVjdCIsIkluamVjdGFibGUiLCJTY29wZSIsImJpbmRUaGlzIiwiQ2hhbm5lbCIsIlJFUVVFU1QiLCJSZXZlcnNpQ2hhbm5lbCIsImNoTmFtZSIsInNob3VsZFNoYXJlIiwicmVxdWlyZUNyZWRlbnRpYWwiLCJraW5kIiwicmVxdWVzdCIsImluaXQiLCJwYXJhbXMiLCJzdWJzY3JpYmVyIiwib24iLCJ1c2VyIiwiaWQiLCJzZW5kIiwiZGlzcG9zZSIsIm9mZiIsInNjb3BlIiwiVFJBTlNJRU5UIl0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLE1BQU0sRUFBRUMsVUFBVSxFQUFFQyxLQUFLLFFBQVEsaUJBQWlCO0FBQzNELFNBQVNDLFFBQVEsUUFBUSw0QkFBa0I7QUFFM0MsT0FBT0MsYUFBc0MsZ0JBQWdCO0FBQzdELFNBQVNDLE9BQU8sUUFBUSxlQUFlO0FBR3ZDLE9BQU8sTUFBTUMsdUJBQXVCRjtJQUNuQkcsU0FBUyxVQUFVO0lBQ25DLE9BQWNDLGNBQWMsS0FBSztJQUNqQyxPQUFjQyxvQkFBb0IsS0FBYztJQUNoRCxPQUFjQyxPQUFPLGVBQWU7SUFFcEMsWUFDQyxBQUNBQyxPQUF1QixDQUN0QjtRQUNELEtBQUssQ0FBQ0E7SUFDUDtJQUVBLE1BQ2FDLEtBQUtDLE1BQWtCLEVBQUU7UUFDckMsSUFBSSxDQUFDQyxVQUFVLENBQUNDLEVBQUUsQ0FBQyxDQUFDLGNBQWMsRUFBRSxJQUFJLENBQUNDLElBQUksQ0FBRUMsRUFBRSxFQUFFLEVBQUUsSUFBSSxDQUFDQyxJQUFJO0lBQy9EO0lBR09DLFVBQVU7UUFDaEIscUJBQXFCO1FBQ3JCLElBQUksQ0FBQ0wsVUFBVSxDQUFDTSxHQUFHLENBQUMsQ0FBQyxjQUFjLEVBQUUsSUFBSSxDQUFDSixJQUFJLENBQUVDLEVBQUUsRUFBRSxFQUFFLElBQUksQ0FBQ0MsSUFBSTtJQUNoRTtBQUNEOzs7Ozs7Ozs7Ozs7Ozs7OztRQXhCY0csT0FBT25CLE1BQU1vQixTQUFTIn0=