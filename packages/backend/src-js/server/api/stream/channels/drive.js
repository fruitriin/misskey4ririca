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
export class DriveChannel extends Channel {
    chName = 'drive';
    static shouldShare = true;
    static requireCredential = true;
    static kind = 'read:account';
    constructor(request){
        super(request);
    }
    async init(params) {
        // Subscribe drive stream
        this.subscriber.on(`driveStream:${this.user.id}`, (data)=>{
            this.send(data);
        });
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof JsonObject === "undefined" ? Object : JsonObject
    ]),
    _ts_metadata("design:returntype", Promise)
], DriveChannel.prototype, "init", null);
DriveChannel = _ts_decorate([
    Injectable({
        scope: Scope.TRANSIENT
    }),
    _ts_param(0, Inject(REQUEST)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof ChannelRequest === "undefined" ? Object : ChannelRequest
    ])
], DriveChannel);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL3N0cmVhbS9jaGFubmVscy9kcml2ZS50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0LCBJbmplY3RhYmxlLCBTY29wZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB7IGJpbmRUaGlzIH0gZnJvbSAnQC9kZWNvcmF0b3JzLmpzJztcbmltcG9ydCB0eXBlIHsgSnNvbk9iamVjdCB9IGZyb20gJ0AvbWlzYy9qc29uLXZhbHVlLmpzJztcbmltcG9ydCBDaGFubmVsLCB7IHR5cGUgQ2hhbm5lbFJlcXVlc3QgfSBmcm9tICcuLi9jaGFubmVsLmpzJztcbmltcG9ydCB7IFJFUVVFU1QgfSBmcm9tICdAbmVzdGpzL2NvcmUnO1xuXG5ASW5qZWN0YWJsZSh7IHNjb3BlOiBTY29wZS5UUkFOU0lFTlQgfSlcbmV4cG9ydCBjbGFzcyBEcml2ZUNoYW5uZWwgZXh0ZW5kcyBDaGFubmVsIHtcblx0cHVibGljIHJlYWRvbmx5IGNoTmFtZSA9ICdkcml2ZSc7XG5cdHB1YmxpYyBzdGF0aWMgc2hvdWxkU2hhcmUgPSB0cnVlO1xuXHRwdWJsaWMgc3RhdGljIHJlcXVpcmVDcmVkZW50aWFsID0gdHJ1ZSBhcyBjb25zdDtcblx0cHVibGljIHN0YXRpYyBraW5kID0gJ3JlYWQ6YWNjb3VudCc7XG5cblx0Y29uc3RydWN0b3IoXG5cdFx0QEluamVjdChSRVFVRVNUKVxuXHRcdHJlcXVlc3Q6IENoYW5uZWxSZXF1ZXN0LFxuXHQpIHtcblx0XHRzdXBlcihyZXF1ZXN0KTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgaW5pdChwYXJhbXM6IEpzb25PYmplY3QpIHtcblx0XHQvLyBTdWJzY3JpYmUgZHJpdmUgc3RyZWFtXG5cdFx0dGhpcy5zdWJzY3JpYmVyLm9uKGBkcml2ZVN0cmVhbToke3RoaXMudXNlciEuaWR9YCwgZGF0YSA9PiB7XG5cdFx0XHR0aGlzLnNlbmQoZGF0YSk7XG5cdFx0fSk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJJbmplY3QiLCJJbmplY3RhYmxlIiwiU2NvcGUiLCJiaW5kVGhpcyIsIkNoYW5uZWwiLCJSRVFVRVNUIiwiRHJpdmVDaGFubmVsIiwiY2hOYW1lIiwic2hvdWxkU2hhcmUiLCJyZXF1aXJlQ3JlZGVudGlhbCIsImtpbmQiLCJyZXF1ZXN0IiwiaW5pdCIsInBhcmFtcyIsInN1YnNjcmliZXIiLCJvbiIsInVzZXIiLCJpZCIsImRhdGEiLCJzZW5kIiwic2NvcGUiLCJUUkFOU0lFTlQiXSwibWFwcGluZ3MiOiI7Ozs7Ozs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBU0EsTUFBTSxFQUFFQyxVQUFVLEVBQUVDLEtBQUssUUFBUSxpQkFBaUI7QUFDM0QsU0FBU0MsUUFBUSxRQUFRLDRCQUFrQjtBQUUzQyxPQUFPQyxhQUFzQyxnQkFBZ0I7QUFDN0QsU0FBU0MsT0FBTyxRQUFRLGVBQWU7QUFHdkMsT0FBTyxNQUFNQyxxQkFBcUJGO0lBQ2pCRyxTQUFTLFFBQVE7SUFDakMsT0FBY0MsY0FBYyxLQUFLO0lBQ2pDLE9BQWNDLG9CQUFvQixLQUFjO0lBQ2hELE9BQWNDLE9BQU8sZUFBZTtJQUVwQyxZQUNDLEFBQ0FDLE9BQXVCLENBQ3RCO1FBQ0QsS0FBSyxDQUFDQTtJQUNQO0lBRUEsTUFDYUMsS0FBS0MsTUFBa0IsRUFBRTtRQUNyQyx5QkFBeUI7UUFDekIsSUFBSSxDQUFDQyxVQUFVLENBQUNDLEVBQUUsQ0FBQyxDQUFDLFlBQVksRUFBRSxJQUFJLENBQUNDLElBQUksQ0FBRUMsRUFBRSxFQUFFLEVBQUVDLENBQUFBO1lBQ2xELElBQUksQ0FBQ0MsSUFBSSxDQUFDRDtRQUNYO0lBQ0Q7QUFDRDs7Ozs7Ozs7Ozs7UUFyQmNFLE9BQU9sQixNQUFNbUIsU0FBUyJ9