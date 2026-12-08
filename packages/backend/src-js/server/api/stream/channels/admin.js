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
export class AdminChannel extends Channel {
    chName = 'admin';
    static shouldShare = true;
    static requireCredential = true;
    static kind = 'read:admin:stream';
    constructor(request){
        super(request);
    }
    async init(params) {
        // Subscribe admin stream
        this.subscriber.on(`adminStream:${this.user.id}`, (data)=>{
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
], AdminChannel.prototype, "init", null);
AdminChannel = _ts_decorate([
    Injectable({
        scope: Scope.TRANSIENT
    }),
    _ts_param(0, Inject(REQUEST)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof ChannelRequest === "undefined" ? Object : ChannelRequest
    ])
], AdminChannel);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL3N0cmVhbS9jaGFubmVscy9hZG1pbi50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0LCBJbmplY3RhYmxlLCBTY29wZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB7IGJpbmRUaGlzIH0gZnJvbSAnQC9kZWNvcmF0b3JzLmpzJztcbmltcG9ydCB0eXBlIHsgSnNvbk9iamVjdCB9IGZyb20gJ0AvbWlzYy9qc29uLXZhbHVlLmpzJztcbmltcG9ydCBDaGFubmVsLCB7IHR5cGUgQ2hhbm5lbFJlcXVlc3QgfSBmcm9tICcuLi9jaGFubmVsLmpzJztcbmltcG9ydCB7IFJFUVVFU1QgfSBmcm9tICdAbmVzdGpzL2NvcmUnO1xuXG5ASW5qZWN0YWJsZSh7IHNjb3BlOiBTY29wZS5UUkFOU0lFTlQgfSlcbmV4cG9ydCBjbGFzcyBBZG1pbkNoYW5uZWwgZXh0ZW5kcyBDaGFubmVsIHtcblx0cHVibGljIHJlYWRvbmx5IGNoTmFtZSA9ICdhZG1pbic7XG5cdHB1YmxpYyBzdGF0aWMgc2hvdWxkU2hhcmUgPSB0cnVlO1xuXHRwdWJsaWMgc3RhdGljIHJlcXVpcmVDcmVkZW50aWFsID0gdHJ1ZSBhcyBjb25zdDtcblx0cHVibGljIHN0YXRpYyBraW5kID0gJ3JlYWQ6YWRtaW46c3RyZWFtJztcblxuXHRjb25zdHJ1Y3Rvcihcblx0XHRASW5qZWN0KFJFUVVFU1QpXG5cdFx0cmVxdWVzdDogQ2hhbm5lbFJlcXVlc3QsXG5cdCkge1xuXHRcdHN1cGVyKHJlcXVlc3QpO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyBpbml0KHBhcmFtczogSnNvbk9iamVjdCkge1xuXHRcdC8vIFN1YnNjcmliZSBhZG1pbiBzdHJlYW1cblx0XHR0aGlzLnN1YnNjcmliZXIub24oYGFkbWluU3RyZWFtOiR7dGhpcy51c2VyIS5pZH1gLCBkYXRhID0+IHtcblx0XHRcdHRoaXMuc2VuZChkYXRhKTtcblx0XHR9KTtcblx0fVxufVxuIl0sIm5hbWVzIjpbIkluamVjdCIsIkluamVjdGFibGUiLCJTY29wZSIsImJpbmRUaGlzIiwiQ2hhbm5lbCIsIlJFUVVFU1QiLCJBZG1pbkNoYW5uZWwiLCJjaE5hbWUiLCJzaG91bGRTaGFyZSIsInJlcXVpcmVDcmVkZW50aWFsIiwia2luZCIsInJlcXVlc3QiLCJpbml0IiwicGFyYW1zIiwic3Vic2NyaWJlciIsIm9uIiwidXNlciIsImlkIiwiZGF0YSIsInNlbmQiLCJzY29wZSIsIlRSQU5TSUVOVCJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxNQUFNLEVBQUVDLFVBQVUsRUFBRUMsS0FBSyxRQUFRLGlCQUFpQjtBQUMzRCxTQUFTQyxRQUFRLFFBQVEsNEJBQWtCO0FBRTNDLE9BQU9DLGFBQXNDLGdCQUFnQjtBQUM3RCxTQUFTQyxPQUFPLFFBQVEsZUFBZTtBQUd2QyxPQUFPLE1BQU1DLHFCQUFxQkY7SUFDakJHLFNBQVMsUUFBUTtJQUNqQyxPQUFjQyxjQUFjLEtBQUs7SUFDakMsT0FBY0Msb0JBQW9CLEtBQWM7SUFDaEQsT0FBY0MsT0FBTyxvQkFBb0I7SUFFekMsWUFDQyxBQUNBQyxPQUF1QixDQUN0QjtRQUNELEtBQUssQ0FBQ0E7SUFDUDtJQUVBLE1BQ2FDLEtBQUtDLE1BQWtCLEVBQUU7UUFDckMseUJBQXlCO1FBQ3pCLElBQUksQ0FBQ0MsVUFBVSxDQUFDQyxFQUFFLENBQUMsQ0FBQyxZQUFZLEVBQUUsSUFBSSxDQUFDQyxJQUFJLENBQUVDLEVBQUUsRUFBRSxFQUFFQyxDQUFBQTtZQUNsRCxJQUFJLENBQUNDLElBQUksQ0FBQ0Q7UUFDWDtJQUNEO0FBQ0Q7Ozs7Ozs7Ozs7O1FBckJjRSxPQUFPbEIsTUFBTW1CLFNBQVMifQ==