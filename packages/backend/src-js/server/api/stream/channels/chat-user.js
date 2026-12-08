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
import { ChatService } from "../../../../core/ChatService.js";
import Channel from "../channel.js";
import { REQUEST } from "@nestjs/core";
export class ChatUserChannel extends Channel {
    chatService;
    chName = 'chatUser';
    static shouldShare = false;
    static requireCredential = true;
    static kind = 'read:chat';
    otherId;
    constructor(request, chatService){
        super(request), this.chatService = chatService;
    }
    async init(params) {
        if (typeof params.otherId !== 'string') return false;
        if (!this.user) return false;
        if (params.otherId === this.user.id) return false;
        this.otherId = params.otherId;
        this.subscriber.on(`chatUserStream:${this.user.id}-${this.otherId}`, this.onEvent);
        return true;
    }
    async onEvent(data) {
        this.send(data.type, data.body);
    }
    onMessage(type, body) {
        switch(type){
            case 'read':
                if (this.otherId) {
                    this.chatService.readUserChatMessage(this.user.id, this.otherId);
                }
                break;
        }
    }
    dispose() {
        this.subscriber.off(`chatUserStream:${this.user.id}-${this.otherId}`, this.onEvent);
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof JsonObject === "undefined" ? Object : JsonObject
    ]),
    _ts_metadata("design:returntype", Promise)
], ChatUserChannel.prototype, "init", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], ChatUserChannel.prototype, "onEvent", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        String,
        Object
    ]),
    _ts_metadata("design:returntype", void 0)
], ChatUserChannel.prototype, "onMessage", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", []),
    _ts_metadata("design:returntype", void 0)
], ChatUserChannel.prototype, "dispose", null);
ChatUserChannel = _ts_decorate([
    Injectable({
        scope: Scope.TRANSIENT
    }),
    _ts_param(0, Inject(REQUEST)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof ChannelRequest === "undefined" ? Object : ChannelRequest,
        typeof ChatService === "undefined" ? Object : ChatService
    ])
], ChatUserChannel);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL3N0cmVhbS9jaGFubmVscy9jaGF0LXVzZXIudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEluamVjdCwgSW5qZWN0YWJsZSwgU2NvcGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgeyBiaW5kVGhpcyB9IGZyb20gJ0AvZGVjb3JhdG9ycy5qcyc7XG5pbXBvcnQgdHlwZSB7IEdsb2JhbEV2ZW50cyB9IGZyb20gJ0AvY29yZS9HbG9iYWxFdmVudFNlcnZpY2UuanMnO1xuaW1wb3J0IHR5cGUgeyBKc29uT2JqZWN0IH0gZnJvbSAnQC9taXNjL2pzb24tdmFsdWUuanMnO1xuaW1wb3J0IHsgQ2hhdFNlcnZpY2UgfSBmcm9tICdAL2NvcmUvQ2hhdFNlcnZpY2UuanMnO1xuaW1wb3J0IENoYW5uZWwsIHsgdHlwZSBDaGFubmVsUmVxdWVzdCB9IGZyb20gJy4uL2NoYW5uZWwuanMnO1xuaW1wb3J0IHsgUkVRVUVTVCB9IGZyb20gJ0BuZXN0anMvY29yZSc7XG5cbkBJbmplY3RhYmxlKHsgc2NvcGU6IFNjb3BlLlRSQU5TSUVOVCB9KVxuZXhwb3J0IGNsYXNzIENoYXRVc2VyQ2hhbm5lbCBleHRlbmRzIENoYW5uZWwge1xuXHRwdWJsaWMgcmVhZG9ubHkgY2hOYW1lID0gJ2NoYXRVc2VyJztcblx0cHVibGljIHN0YXRpYyBzaG91bGRTaGFyZSA9IGZhbHNlO1xuXHRwdWJsaWMgc3RhdGljIHJlcXVpcmVDcmVkZW50aWFsID0gdHJ1ZSBhcyBjb25zdDtcblx0cHVibGljIHN0YXRpYyBraW5kID0gJ3JlYWQ6Y2hhdCc7XG5cdHByaXZhdGUgb3RoZXJJZDogc3RyaW5nO1xuXG5cdGNvbnN0cnVjdG9yKFxuXHRcdEBJbmplY3QoUkVRVUVTVClcblx0XHRyZXF1ZXN0OiBDaGFubmVsUmVxdWVzdCxcblxuXHRcdHByaXZhdGUgY2hhdFNlcnZpY2U6IENoYXRTZXJ2aWNlLFxuXHQpIHtcblx0XHRzdXBlcihyZXF1ZXN0KTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgaW5pdChwYXJhbXM6IEpzb25PYmplY3QpOiBQcm9taXNlPGJvb2xlYW4+IHtcblx0XHRpZiAodHlwZW9mIHBhcmFtcy5vdGhlcklkICE9PSAnc3RyaW5nJykgcmV0dXJuIGZhbHNlO1xuXHRcdGlmICghdGhpcy51c2VyKSByZXR1cm4gZmFsc2U7XG5cdFx0aWYgKHBhcmFtcy5vdGhlcklkID09PSB0aGlzLnVzZXIuaWQpIHJldHVybiBmYWxzZTtcblxuXHRcdHRoaXMub3RoZXJJZCA9IHBhcmFtcy5vdGhlcklkO1xuXG5cdFx0dGhpcy5zdWJzY3JpYmVyLm9uKGBjaGF0VXNlclN0cmVhbToke3RoaXMudXNlci5pZH0tJHt0aGlzLm90aGVySWR9YCwgdGhpcy5vbkV2ZW50KTtcblxuXHRcdHJldHVybiB0cnVlO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHByaXZhdGUgYXN5bmMgb25FdmVudChkYXRhOiBHbG9iYWxFdmVudHNbJ2NoYXRVc2VyJ11bJ3BheWxvYWQnXSkge1xuXHRcdHRoaXMuc2VuZChkYXRhLnR5cGUsIGRhdGEuYm9keSk7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIG9uTWVzc2FnZSh0eXBlOiBzdHJpbmcsIGJvZHk6IGFueSkge1xuXHRcdHN3aXRjaCAodHlwZSkge1xuXHRcdFx0Y2FzZSAncmVhZCc6XG5cdFx0XHRcdGlmICh0aGlzLm90aGVySWQpIHtcblx0XHRcdFx0XHR0aGlzLmNoYXRTZXJ2aWNlLnJlYWRVc2VyQ2hhdE1lc3NhZ2UodGhpcy51c2VyIS5pZCwgdGhpcy5vdGhlcklkKTtcblx0XHRcdFx0fVxuXHRcdFx0XHRicmVhaztcblx0XHR9XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGRpc3Bvc2UoKSB7XG5cdFx0dGhpcy5zdWJzY3JpYmVyLm9mZihgY2hhdFVzZXJTdHJlYW06JHt0aGlzLnVzZXIhLmlkfS0ke3RoaXMub3RoZXJJZH1gLCB0aGlzLm9uRXZlbnQpO1xuXHR9XG59XG4iXSwibmFtZXMiOlsiSW5qZWN0IiwiSW5qZWN0YWJsZSIsIlNjb3BlIiwiYmluZFRoaXMiLCJDaGF0U2VydmljZSIsIkNoYW5uZWwiLCJSRVFVRVNUIiwiQ2hhdFVzZXJDaGFubmVsIiwiY2hOYW1lIiwic2hvdWxkU2hhcmUiLCJyZXF1aXJlQ3JlZGVudGlhbCIsImtpbmQiLCJvdGhlcklkIiwicmVxdWVzdCIsImNoYXRTZXJ2aWNlIiwiaW5pdCIsInBhcmFtcyIsInVzZXIiLCJpZCIsInN1YnNjcmliZXIiLCJvbiIsIm9uRXZlbnQiLCJkYXRhIiwic2VuZCIsInR5cGUiLCJib2R5Iiwib25NZXNzYWdlIiwicmVhZFVzZXJDaGF0TWVzc2FnZSIsImRpc3Bvc2UiLCJvZmYiLCJzY29wZSIsIlRSQU5TSUVOVCJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxNQUFNLEVBQUVDLFVBQVUsRUFBRUMsS0FBSyxRQUFRLGlCQUFpQjtBQUMzRCxTQUFTQyxRQUFRLFFBQVEsNEJBQWtCO0FBRzNDLFNBQVNDLFdBQVcsUUFBUSxrQ0FBd0I7QUFDcEQsT0FBT0MsYUFBc0MsZ0JBQWdCO0FBQzdELFNBQVNDLE9BQU8sUUFBUSxlQUFlO0FBR3ZDLE9BQU8sTUFBTUMsd0JBQXdCRjs7SUFDcEJHLFNBQVMsV0FBVztJQUNwQyxPQUFjQyxjQUFjLE1BQU07SUFDbEMsT0FBY0Msb0JBQW9CLEtBQWM7SUFDaEQsT0FBY0MsT0FBTyxZQUFZO0lBQ3pCQyxRQUFnQjtJQUV4QixZQUNDLEFBQ0FDLE9BQXVCLEVBRXZCLEFBQVFDLFdBQXdCLENBQy9CO1FBQ0QsS0FBSyxDQUFDRCxlQUZFQyxjQUFBQTtJQUdUO0lBRUEsTUFDYUMsS0FBS0MsTUFBa0IsRUFBb0I7UUFDdkQsSUFBSSxPQUFPQSxPQUFPSixPQUFPLEtBQUssVUFBVSxPQUFPO1FBQy9DLElBQUksQ0FBQyxJQUFJLENBQUNLLElBQUksRUFBRSxPQUFPO1FBQ3ZCLElBQUlELE9BQU9KLE9BQU8sS0FBSyxJQUFJLENBQUNLLElBQUksQ0FBQ0MsRUFBRSxFQUFFLE9BQU87UUFFNUMsSUFBSSxDQUFDTixPQUFPLEdBQUdJLE9BQU9KLE9BQU87UUFFN0IsSUFBSSxDQUFDTyxVQUFVLENBQUNDLEVBQUUsQ0FBQyxDQUFDLGVBQWUsRUFBRSxJQUFJLENBQUNILElBQUksQ0FBQ0MsRUFBRSxDQUFDLENBQUMsRUFBRSxJQUFJLENBQUNOLE9BQU8sRUFBRSxFQUFFLElBQUksQ0FBQ1MsT0FBTztRQUVqRixPQUFPO0lBQ1I7SUFFQSxNQUNjQSxRQUFRQyxJQUF5QyxFQUFFO1FBQ2hFLElBQUksQ0FBQ0MsSUFBSSxDQUFDRCxLQUFLRSxJQUFJLEVBQUVGLEtBQUtHLElBQUk7SUFDL0I7SUFHT0MsVUFBVUYsSUFBWSxFQUFFQyxJQUFTLEVBQUU7UUFDekMsT0FBUUQ7WUFDUCxLQUFLO2dCQUNKLElBQUksSUFBSSxDQUFDWixPQUFPLEVBQUU7b0JBQ2pCLElBQUksQ0FBQ0UsV0FBVyxDQUFDYSxtQkFBbUIsQ0FBQyxJQUFJLENBQUNWLElBQUksQ0FBRUMsRUFBRSxFQUFFLElBQUksQ0FBQ04sT0FBTztnQkFDakU7Z0JBQ0E7UUFDRjtJQUNEO0lBR09nQixVQUFVO1FBQ2hCLElBQUksQ0FBQ1QsVUFBVSxDQUFDVSxHQUFHLENBQUMsQ0FBQyxlQUFlLEVBQUUsSUFBSSxDQUFDWixJQUFJLENBQUVDLEVBQUUsQ0FBQyxDQUFDLEVBQUUsSUFBSSxDQUFDTixPQUFPLEVBQUUsRUFBRSxJQUFJLENBQUNTLE9BQU87SUFDcEY7QUFDRDs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztRQWxEY1MsT0FBTzVCLE1BQU02QixTQUFTIn0=