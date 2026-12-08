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
import { DI } from "../../../../di-symbols.js";
import { bindThis } from "../../../../decorators.js";
import { ChatService } from "../../../../core/ChatService.js";
import Channel from "../channel.js";
import { REQUEST } from "@nestjs/core";
export class ChatRoomChannel extends Channel {
    chatRoomsRepository;
    chatService;
    chName = 'chatRoom';
    static shouldShare = false;
    static requireCredential = true;
    static kind = 'read:chat';
    roomId;
    constructor(request, chatRoomsRepository, chatService){
        super(request), this.chatRoomsRepository = chatRoomsRepository, this.chatService = chatService;
    }
    async init(params) {
        if (typeof params.roomId !== 'string') return false;
        if (!this.user) return false;
        this.roomId = params.roomId;
        const room = await this.chatRoomsRepository.findOneBy({
            id: this.roomId
        });
        if (room == null) return false;
        if (!await this.chatService.hasPermissionToViewRoomTimeline(this.user.id, room)) return false;
        this.subscriber.on(`chatRoomStream:${this.roomId}`, this.onEvent);
        return true;
    }
    async onEvent(data) {
        this.send(data.type, data.body);
    }
    onMessage(type, body) {
        switch(type){
            case 'read':
                if (this.roomId) {
                    this.chatService.readRoomChatMessage(this.user.id, this.roomId);
                }
                break;
        }
    }
    dispose() {
        this.subscriber.off(`chatRoomStream:${this.roomId}`, this.onEvent);
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof JsonObject === "undefined" ? Object : JsonObject
    ]),
    _ts_metadata("design:returntype", Promise)
], ChatRoomChannel.prototype, "init", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], ChatRoomChannel.prototype, "onEvent", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        String,
        Object
    ]),
    _ts_metadata("design:returntype", void 0)
], ChatRoomChannel.prototype, "onMessage", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", []),
    _ts_metadata("design:returntype", void 0)
], ChatRoomChannel.prototype, "dispose", null);
ChatRoomChannel = _ts_decorate([
    Injectable({
        scope: Scope.TRANSIENT
    }),
    _ts_param(0, Inject(REQUEST)),
    _ts_param(1, Inject(DI.chatRoomsRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof ChannelRequest === "undefined" ? Object : ChannelRequest,
        typeof ChatRoomsRepository === "undefined" ? Object : ChatRoomsRepository,
        typeof ChatService === "undefined" ? Object : ChatService
    ])
], ChatRoomChannel);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL3N0cmVhbS9jaGFubmVscy9jaGF0LXJvb20udHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEluamVjdCwgSW5qZWN0YWJsZSwgU2NvcGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgeyBESSB9IGZyb20gJ0AvZGktc3ltYm9scy5qcyc7XG5pbXBvcnQgeyBiaW5kVGhpcyB9IGZyb20gJ0AvZGVjb3JhdG9ycy5qcyc7XG5pbXBvcnQgdHlwZSB7IEdsb2JhbEV2ZW50cyB9IGZyb20gJ0AvY29yZS9HbG9iYWxFdmVudFNlcnZpY2UuanMnO1xuaW1wb3J0IHR5cGUgeyBKc29uT2JqZWN0IH0gZnJvbSAnQC9taXNjL2pzb24tdmFsdWUuanMnO1xuaW1wb3J0IHsgQ2hhdFNlcnZpY2UgfSBmcm9tICdAL2NvcmUvQ2hhdFNlcnZpY2UuanMnO1xuaW1wb3J0IENoYW5uZWwsIHsgdHlwZSBDaGFubmVsUmVxdWVzdCB9IGZyb20gJy4uL2NoYW5uZWwuanMnO1xuaW1wb3J0IHsgUkVRVUVTVCB9IGZyb20gJ0BuZXN0anMvY29yZSc7XG5pbXBvcnQgdHlwZSB7IENoYXRSb29tc1JlcG9zaXRvcnkgfSBmcm9tICdAL21vZGVscy9fLmpzJztcblxuQEluamVjdGFibGUoeyBzY29wZTogU2NvcGUuVFJBTlNJRU5UIH0pXG5leHBvcnQgY2xhc3MgQ2hhdFJvb21DaGFubmVsIGV4dGVuZHMgQ2hhbm5lbCB7XG5cdHB1YmxpYyByZWFkb25seSBjaE5hbWUgPSAnY2hhdFJvb20nO1xuXHRwdWJsaWMgc3RhdGljIHNob3VsZFNoYXJlID0gZmFsc2U7XG5cdHB1YmxpYyBzdGF0aWMgcmVxdWlyZUNyZWRlbnRpYWwgPSB0cnVlIGFzIGNvbnN0O1xuXHRwdWJsaWMgc3RhdGljIGtpbmQgPSAncmVhZDpjaGF0Jztcblx0cHJpdmF0ZSByb29tSWQ6IHN0cmluZztcblxuXHRjb25zdHJ1Y3Rvcihcblx0XHRASW5qZWN0KFJFUVVFU1QpXG5cdFx0cmVxdWVzdDogQ2hhbm5lbFJlcXVlc3QsXG5cblx0XHRASW5qZWN0KERJLmNoYXRSb29tc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSBjaGF0Um9vbXNSZXBvc2l0b3J5OiBDaGF0Um9vbXNSZXBvc2l0b3J5LFxuXG5cdFx0cHJpdmF0ZSBjaGF0U2VydmljZTogQ2hhdFNlcnZpY2UsXG5cdCkge1xuXHRcdHN1cGVyKHJlcXVlc3QpO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyBpbml0KHBhcmFtczogSnNvbk9iamVjdCk6IFByb21pc2U8Ym9vbGVhbj4ge1xuXHRcdGlmICh0eXBlb2YgcGFyYW1zLnJvb21JZCAhPT0gJ3N0cmluZycpIHJldHVybiBmYWxzZTtcblx0XHRpZiAoIXRoaXMudXNlcikgcmV0dXJuIGZhbHNlO1xuXG5cdFx0dGhpcy5yb29tSWQgPSBwYXJhbXMucm9vbUlkO1xuXG5cdFx0Y29uc3Qgcm9vbSA9IGF3YWl0IHRoaXMuY2hhdFJvb21zUmVwb3NpdG9yeS5maW5kT25lQnkoe1xuXHRcdFx0aWQ6IHRoaXMucm9vbUlkLFxuXHRcdH0pO1xuXG5cdFx0aWYgKHJvb20gPT0gbnVsbCkgcmV0dXJuIGZhbHNlO1xuXHRcdGlmICghKGF3YWl0IHRoaXMuY2hhdFNlcnZpY2UuaGFzUGVybWlzc2lvblRvVmlld1Jvb21UaW1lbGluZSh0aGlzLnVzZXIuaWQsIHJvb20pKSkgcmV0dXJuIGZhbHNlO1xuXG5cdFx0dGhpcy5zdWJzY3JpYmVyLm9uKGBjaGF0Um9vbVN0cmVhbToke3RoaXMucm9vbUlkfWAsIHRoaXMub25FdmVudCk7XG5cblx0XHRyZXR1cm4gdHJ1ZTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwcml2YXRlIGFzeW5jIG9uRXZlbnQoZGF0YTogR2xvYmFsRXZlbnRzWydjaGF0Um9vbSddWydwYXlsb2FkJ10pIHtcblx0XHR0aGlzLnNlbmQoZGF0YS50eXBlLCBkYXRhLmJvZHkpO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBvbk1lc3NhZ2UodHlwZTogc3RyaW5nLCBib2R5OiBhbnkpIHtcblx0XHRzd2l0Y2ggKHR5cGUpIHtcblx0XHRcdGNhc2UgJ3JlYWQnOlxuXHRcdFx0XHRpZiAodGhpcy5yb29tSWQpIHtcblx0XHRcdFx0XHR0aGlzLmNoYXRTZXJ2aWNlLnJlYWRSb29tQ2hhdE1lc3NhZ2UodGhpcy51c2VyIS5pZCwgdGhpcy5yb29tSWQpO1xuXHRcdFx0XHR9XG5cdFx0XHRcdGJyZWFrO1xuXHRcdH1cblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgZGlzcG9zZSgpIHtcblx0XHR0aGlzLnN1YnNjcmliZXIub2ZmKGBjaGF0Um9vbVN0cmVhbToke3RoaXMucm9vbUlkfWAsIHRoaXMub25FdmVudCk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJJbmplY3QiLCJJbmplY3RhYmxlIiwiU2NvcGUiLCJESSIsImJpbmRUaGlzIiwiQ2hhdFNlcnZpY2UiLCJDaGFubmVsIiwiUkVRVUVTVCIsIkNoYXRSb29tQ2hhbm5lbCIsImNoTmFtZSIsInNob3VsZFNoYXJlIiwicmVxdWlyZUNyZWRlbnRpYWwiLCJraW5kIiwicm9vbUlkIiwicmVxdWVzdCIsImNoYXRSb29tc1JlcG9zaXRvcnkiLCJjaGF0U2VydmljZSIsImluaXQiLCJwYXJhbXMiLCJ1c2VyIiwicm9vbSIsImZpbmRPbmVCeSIsImlkIiwiaGFzUGVybWlzc2lvblRvVmlld1Jvb21UaW1lbGluZSIsInN1YnNjcmliZXIiLCJvbiIsIm9uRXZlbnQiLCJkYXRhIiwic2VuZCIsInR5cGUiLCJib2R5Iiwib25NZXNzYWdlIiwicmVhZFJvb21DaGF0TWVzc2FnZSIsImRpc3Bvc2UiLCJvZmYiLCJzY29wZSIsIlRSQU5TSUVOVCJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxNQUFNLEVBQUVDLFVBQVUsRUFBRUMsS0FBSyxRQUFRLGlCQUFpQjtBQUMzRCxTQUFTQyxFQUFFLFFBQVEsNEJBQWtCO0FBQ3JDLFNBQVNDLFFBQVEsUUFBUSw0QkFBa0I7QUFHM0MsU0FBU0MsV0FBVyxRQUFRLGtDQUF3QjtBQUNwRCxPQUFPQyxhQUFzQyxnQkFBZ0I7QUFDN0QsU0FBU0MsT0FBTyxRQUFRLGVBQWU7QUFJdkMsT0FBTyxNQUFNQyx3QkFBd0JGOzs7SUFDcEJHLFNBQVMsV0FBVztJQUNwQyxPQUFjQyxjQUFjLE1BQU07SUFDbEMsT0FBY0Msb0JBQW9CLEtBQWM7SUFDaEQsT0FBY0MsT0FBTyxZQUFZO0lBQ3pCQyxPQUFlO0lBRXZCLFlBQ0MsQUFDQUMsT0FBdUIsRUFFdkIsQUFDUUMsbUJBQXdDLEVBRWhELEFBQVFDLFdBQXdCLENBQy9CO1FBQ0QsS0FBSyxDQUFDRixlQUpFQyxzQkFBQUEsMEJBRUFDLGNBQUFBO0lBR1Q7SUFFQSxNQUNhQyxLQUFLQyxNQUFrQixFQUFvQjtRQUN2RCxJQUFJLE9BQU9BLE9BQU9MLE1BQU0sS0FBSyxVQUFVLE9BQU87UUFDOUMsSUFBSSxDQUFDLElBQUksQ0FBQ00sSUFBSSxFQUFFLE9BQU87UUFFdkIsSUFBSSxDQUFDTixNQUFNLEdBQUdLLE9BQU9MLE1BQU07UUFFM0IsTUFBTU8sT0FBTyxNQUFNLElBQUksQ0FBQ0wsbUJBQW1CLENBQUNNLFNBQVMsQ0FBQztZQUNyREMsSUFBSSxJQUFJLENBQUNULE1BQU07UUFDaEI7UUFFQSxJQUFJTyxRQUFRLE1BQU0sT0FBTztRQUN6QixJQUFJLENBQUUsTUFBTSxJQUFJLENBQUNKLFdBQVcsQ0FBQ08sK0JBQStCLENBQUMsSUFBSSxDQUFDSixJQUFJLENBQUNHLEVBQUUsRUFBRUYsT0FBUSxPQUFPO1FBRTFGLElBQUksQ0FBQ0ksVUFBVSxDQUFDQyxFQUFFLENBQUMsQ0FBQyxlQUFlLEVBQUUsSUFBSSxDQUFDWixNQUFNLEVBQUUsRUFBRSxJQUFJLENBQUNhLE9BQU87UUFFaEUsT0FBTztJQUNSO0lBRUEsTUFDY0EsUUFBUUMsSUFBeUMsRUFBRTtRQUNoRSxJQUFJLENBQUNDLElBQUksQ0FBQ0QsS0FBS0UsSUFBSSxFQUFFRixLQUFLRyxJQUFJO0lBQy9CO0lBR09DLFVBQVVGLElBQVksRUFBRUMsSUFBUyxFQUFFO1FBQ3pDLE9BQVFEO1lBQ1AsS0FBSztnQkFDSixJQUFJLElBQUksQ0FBQ2hCLE1BQU0sRUFBRTtvQkFDaEIsSUFBSSxDQUFDRyxXQUFXLENBQUNnQixtQkFBbUIsQ0FBQyxJQUFJLENBQUNiLElBQUksQ0FBRUcsRUFBRSxFQUFFLElBQUksQ0FBQ1QsTUFBTTtnQkFDaEU7Z0JBQ0E7UUFDRjtJQUNEO0lBR09vQixVQUFVO1FBQ2hCLElBQUksQ0FBQ1QsVUFBVSxDQUFDVSxHQUFHLENBQUMsQ0FBQyxlQUFlLEVBQUUsSUFBSSxDQUFDckIsTUFBTSxFQUFFLEVBQUUsSUFBSSxDQUFDYSxPQUFPO0lBQ2xFO0FBQ0Q7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7UUEzRGNTLE9BQU9qQyxNQUFNa0MsU0FBUzs7OzJCQVl2QnJCIn0=