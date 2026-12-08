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
import { NoteEntityService } from "../../../../core/entities/NoteEntityService.js";
import { bindThis } from "../../../../decorators.js";
import { RoleService } from "../../../../core/RoleService.js";
import { NoteStreamingHidingService } from "../NoteStreamingHidingService.js";
import { isRenotePacked, isQuotePacked } from "../../../../misc/is-renote.js";
import Channel from "../channel.js";
import { REQUEST } from "@nestjs/core";
export class RoleTimelineChannel extends Channel {
    noteEntityService;
    roleservice;
    noteStreamingHidingService;
    chName = 'roleTimeline';
    static shouldShare = false;
    static requireCredential = false;
    roleId;
    constructor(request, noteEntityService, roleservice, noteStreamingHidingService){
        super(request), this.noteEntityService = noteEntityService, this.roleservice = roleservice, this.noteStreamingHidingService = noteStreamingHidingService;
    //this.onNote = this.onNote.bind(this);
    }
    async init(params) {
        if (typeof params.roleId !== 'string') return;
        this.roleId = params.roleId;
        this.subscriber.on(`roleTimelineStream:${this.roleId}`, this.onEvent);
    }
    async onEvent(data) {
        if (data.type === 'note') {
            let note = data.body;
            if (!await this.roleservice.isExplorable({
                id: this.roleId
            })) {
                return;
            }
            if (note.visibility !== 'public') return;
            if (note.user.requireSigninToViewContents && this.user == null) return;
            if (note.renote && note.renote.user.requireSigninToViewContents && this.user == null) return;
            if (note.reply && note.reply.user.requireSigninToViewContents && this.user == null) return;
            if (this.isNoteMutedOrBlocked(note)) return;
            const filtered = await this.noteStreamingHidingService.filter(note, this.user?.id ?? null);
            if (!filtered) return;
            note = filtered;
            if (this.user) {
                if (isRenotePacked(note) && !isQuotePacked(note)) {
                    if (note.renote && Object.keys(note.renote.reactions).length > 0) {
                        const myRenoteReaction = await this.noteEntityService.populateMyReaction(note.renote, this.user.id);
                        note.renote.myReaction = myRenoteReaction;
                    }
                }
            }
            this.send('note', note);
        } else {
            this.send(data.type, data.body);
        }
    }
    dispose() {
        // Unsubscribe events
        this.subscriber.off(`roleTimelineStream:${this.roleId}`, this.onEvent);
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof JsonObject === "undefined" ? Object : JsonObject
    ]),
    _ts_metadata("design:returntype", Promise)
], RoleTimelineChannel.prototype, "init", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], RoleTimelineChannel.prototype, "onEvent", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", []),
    _ts_metadata("design:returntype", void 0)
], RoleTimelineChannel.prototype, "dispose", null);
RoleTimelineChannel = _ts_decorate([
    Injectable({
        scope: Scope.TRANSIENT
    }),
    _ts_param(0, Inject(REQUEST)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof ChannelRequest === "undefined" ? Object : ChannelRequest,
        typeof NoteEntityService === "undefined" ? Object : NoteEntityService,
        typeof RoleService === "undefined" ? Object : RoleService,
        typeof NoteStreamingHidingService === "undefined" ? Object : NoteStreamingHidingService
    ])
], RoleTimelineChannel);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL3N0cmVhbS9jaGFubmVscy9yb2xlLXRpbWVsaW5lLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBJbmplY3QsIEluamVjdGFibGUsIFNjb3BlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHsgTm90ZUVudGl0eVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvZW50aXRpZXMvTm90ZUVudGl0eVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgYmluZFRoaXMgfSBmcm9tICdAL2RlY29yYXRvcnMuanMnO1xuaW1wb3J0IHsgUm9sZVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvUm9sZVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgTm90ZVN0cmVhbWluZ0hpZGluZ1NlcnZpY2UgfSBmcm9tICcuLi9Ob3RlU3RyZWFtaW5nSGlkaW5nU2VydmljZS5qcyc7XG5pbXBvcnQgeyBpc1Jlbm90ZVBhY2tlZCwgaXNRdW90ZVBhY2tlZCB9IGZyb20gJ0AvbWlzYy9pcy1yZW5vdGUuanMnO1xuaW1wb3J0IHR5cGUgeyBHbG9iYWxFdmVudHMgfSBmcm9tICdAL2NvcmUvR2xvYmFsRXZlbnRTZXJ2aWNlLmpzJztcbmltcG9ydCB0eXBlIHsgSnNvbk9iamVjdCB9IGZyb20gJ0AvbWlzYy9qc29uLXZhbHVlLmpzJztcbmltcG9ydCBDaGFubmVsLCB7IHR5cGUgQ2hhbm5lbFJlcXVlc3QgfSBmcm9tICcuLi9jaGFubmVsLmpzJztcbmltcG9ydCB7IFJFUVVFU1QgfSBmcm9tICdAbmVzdGpzL2NvcmUnO1xuXG5ASW5qZWN0YWJsZSh7IHNjb3BlOiBTY29wZS5UUkFOU0lFTlQgfSlcbmV4cG9ydCBjbGFzcyBSb2xlVGltZWxpbmVDaGFubmVsIGV4dGVuZHMgQ2hhbm5lbCB7XG5cdHB1YmxpYyByZWFkb25seSBjaE5hbWUgPSAncm9sZVRpbWVsaW5lJztcblx0cHVibGljIHN0YXRpYyBzaG91bGRTaGFyZSA9IGZhbHNlO1xuXHRwdWJsaWMgc3RhdGljIHJlcXVpcmVDcmVkZW50aWFsID0gZmFsc2UgYXMgY29uc3Q7XG5cdHByaXZhdGUgcm9sZUlkOiBzdHJpbmc7XG5cblx0Y29uc3RydWN0b3IoXG5cdFx0QEluamVjdChSRVFVRVNUKVxuXHRcdHJlcXVlc3Q6IENoYW5uZWxSZXF1ZXN0LFxuXG5cdFx0cHJpdmF0ZSBub3RlRW50aXR5U2VydmljZTogTm90ZUVudGl0eVNlcnZpY2UsXG5cdFx0cHJpdmF0ZSByb2xlc2VydmljZTogUm9sZVNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBub3RlU3RyZWFtaW5nSGlkaW5nU2VydmljZTogTm90ZVN0cmVhbWluZ0hpZGluZ1NlcnZpY2UsXG5cdCkge1xuXHRcdHN1cGVyKHJlcXVlc3QpO1xuXHRcdC8vdGhpcy5vbk5vdGUgPSB0aGlzLm9uTm90ZS5iaW5kKHRoaXMpO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyBpbml0KHBhcmFtczogSnNvbk9iamVjdCkge1xuXHRcdGlmICh0eXBlb2YgcGFyYW1zLnJvbGVJZCAhPT0gJ3N0cmluZycpIHJldHVybjtcblx0XHR0aGlzLnJvbGVJZCA9IHBhcmFtcy5yb2xlSWQ7XG5cblx0XHR0aGlzLnN1YnNjcmliZXIub24oYHJvbGVUaW1lbGluZVN0cmVhbToke3RoaXMucm9sZUlkfWAsIHRoaXMub25FdmVudCk7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHJpdmF0ZSBhc3luYyBvbkV2ZW50KGRhdGE6IEdsb2JhbEV2ZW50c1sncm9sZVRpbWVsaW5lJ11bJ3BheWxvYWQnXSkge1xuXHRcdGlmIChkYXRhLnR5cGUgPT09ICdub3RlJykge1xuXHRcdFx0bGV0IG5vdGUgPSBkYXRhLmJvZHk7XG5cblx0XHRcdGlmICghKGF3YWl0IHRoaXMucm9sZXNlcnZpY2UuaXNFeHBsb3JhYmxlKHsgaWQ6IHRoaXMucm9sZUlkIH0pKSkge1xuXHRcdFx0XHRyZXR1cm47XG5cdFx0XHR9XG5cdFx0XHRpZiAobm90ZS52aXNpYmlsaXR5ICE9PSAncHVibGljJykgcmV0dXJuO1xuXHRcdFx0aWYgKG5vdGUudXNlci5yZXF1aXJlU2lnbmluVG9WaWV3Q29udGVudHMgJiYgdGhpcy51c2VyID09IG51bGwpIHJldHVybjtcblx0XHRcdGlmIChub3RlLnJlbm90ZSAmJiBub3RlLnJlbm90ZS51c2VyLnJlcXVpcmVTaWduaW5Ub1ZpZXdDb250ZW50cyAmJiB0aGlzLnVzZXIgPT0gbnVsbCkgcmV0dXJuO1xuXHRcdFx0aWYgKG5vdGUucmVwbHkgJiYgbm90ZS5yZXBseS51c2VyLnJlcXVpcmVTaWduaW5Ub1ZpZXdDb250ZW50cyAmJiB0aGlzLnVzZXIgPT0gbnVsbCkgcmV0dXJuO1xuXG5cdFx0XHRpZiAodGhpcy5pc05vdGVNdXRlZE9yQmxvY2tlZChub3RlKSkgcmV0dXJuO1xuXG5cdFx0XHRjb25zdCBmaWx0ZXJlZCA9IGF3YWl0IHRoaXMubm90ZVN0cmVhbWluZ0hpZGluZ1NlcnZpY2UuZmlsdGVyKG5vdGUsIHRoaXMudXNlcj8uaWQgPz8gbnVsbCk7XG5cdFx0XHRpZiAoIWZpbHRlcmVkKSByZXR1cm47XG5cdFx0XHRub3RlID0gZmlsdGVyZWQ7XG5cblx0XHRcdGlmICh0aGlzLnVzZXIpIHtcblx0XHRcdFx0aWYgKGlzUmVub3RlUGFja2VkKG5vdGUpICYmICFpc1F1b3RlUGFja2VkKG5vdGUpKSB7XG5cdFx0XHRcdFx0aWYgKG5vdGUucmVub3RlICYmIE9iamVjdC5rZXlzKG5vdGUucmVub3RlLnJlYWN0aW9ucykubGVuZ3RoID4gMCkge1xuXHRcdFx0XHRcdFx0Y29uc3QgbXlSZW5vdGVSZWFjdGlvbiA9IGF3YWl0IHRoaXMubm90ZUVudGl0eVNlcnZpY2UucG9wdWxhdGVNeVJlYWN0aW9uKG5vdGUucmVub3RlLCB0aGlzLnVzZXIuaWQpO1xuXHRcdFx0XHRcdFx0bm90ZS5yZW5vdGUubXlSZWFjdGlvbiA9IG15UmVub3RlUmVhY3Rpb247XG5cdFx0XHRcdFx0fVxuXHRcdFx0XHR9XG5cdFx0XHR9XG5cblx0XHRcdHRoaXMuc2VuZCgnbm90ZScsIG5vdGUpO1xuXHRcdH0gZWxzZSB7XG5cdFx0XHR0aGlzLnNlbmQoZGF0YS50eXBlLCBkYXRhLmJvZHkpO1xuXHRcdH1cblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgZGlzcG9zZSgpIHtcblx0XHQvLyBVbnN1YnNjcmliZSBldmVudHNcblx0XHR0aGlzLnN1YnNjcmliZXIub2ZmKGByb2xlVGltZWxpbmVTdHJlYW06JHt0aGlzLnJvbGVJZH1gLCB0aGlzLm9uRXZlbnQpO1xuXHR9XG59XG4iXSwibmFtZXMiOlsiSW5qZWN0IiwiSW5qZWN0YWJsZSIsIlNjb3BlIiwiTm90ZUVudGl0eVNlcnZpY2UiLCJiaW5kVGhpcyIsIlJvbGVTZXJ2aWNlIiwiTm90ZVN0cmVhbWluZ0hpZGluZ1NlcnZpY2UiLCJpc1Jlbm90ZVBhY2tlZCIsImlzUXVvdGVQYWNrZWQiLCJDaGFubmVsIiwiUkVRVUVTVCIsIlJvbGVUaW1lbGluZUNoYW5uZWwiLCJjaE5hbWUiLCJzaG91bGRTaGFyZSIsInJlcXVpcmVDcmVkZW50aWFsIiwicm9sZUlkIiwicmVxdWVzdCIsIm5vdGVFbnRpdHlTZXJ2aWNlIiwicm9sZXNlcnZpY2UiLCJub3RlU3RyZWFtaW5nSGlkaW5nU2VydmljZSIsImluaXQiLCJwYXJhbXMiLCJzdWJzY3JpYmVyIiwib24iLCJvbkV2ZW50IiwiZGF0YSIsInR5cGUiLCJub3RlIiwiYm9keSIsImlzRXhwbG9yYWJsZSIsImlkIiwidmlzaWJpbGl0eSIsInVzZXIiLCJyZXF1aXJlU2lnbmluVG9WaWV3Q29udGVudHMiLCJyZW5vdGUiLCJyZXBseSIsImlzTm90ZU11dGVkT3JCbG9ja2VkIiwiZmlsdGVyZWQiLCJmaWx0ZXIiLCJPYmplY3QiLCJrZXlzIiwicmVhY3Rpb25zIiwibGVuZ3RoIiwibXlSZW5vdGVSZWFjdGlvbiIsInBvcHVsYXRlTXlSZWFjdGlvbiIsIm15UmVhY3Rpb24iLCJzZW5kIiwiZGlzcG9zZSIsIm9mZiIsInNjb3BlIiwiVFJBTlNJRU5UIl0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLE1BQU0sRUFBRUMsVUFBVSxFQUFFQyxLQUFLLFFBQVEsaUJBQWlCO0FBQzNELFNBQVNDLGlCQUFpQixRQUFRLGlEQUF1QztBQUN6RSxTQUFTQyxRQUFRLFFBQVEsNEJBQWtCO0FBQzNDLFNBQVNDLFdBQVcsUUFBUSxrQ0FBd0I7QUFDcEQsU0FBU0MsMEJBQTBCLFFBQVEsbUNBQW1DO0FBQzlFLFNBQVNDLGNBQWMsRUFBRUMsYUFBYSxRQUFRLGdDQUFzQjtBQUdwRSxPQUFPQyxhQUFzQyxnQkFBZ0I7QUFDN0QsU0FBU0MsT0FBTyxRQUFRLGVBQWU7QUFHdkMsT0FBTyxNQUFNQyw0QkFBNEJGOzs7O0lBQ3hCRyxTQUFTLGVBQWU7SUFDeEMsT0FBY0MsY0FBYyxNQUFNO0lBQ2xDLE9BQWNDLG9CQUFvQixNQUFlO0lBQ3pDQyxPQUFlO0lBRXZCLFlBQ0MsQUFDQUMsT0FBdUIsRUFFdkIsQUFBUUMsaUJBQW9DLEVBQzVDLEFBQVFDLFdBQXdCLEVBQ2hDLEFBQVFDLDBCQUFzRCxDQUM3RDtRQUNELEtBQUssQ0FBQ0gsZUFKRUMsb0JBQUFBLHdCQUNBQyxjQUFBQSxrQkFDQUMsNkJBQUFBO0lBR1IsdUNBQXVDO0lBQ3hDO0lBRUEsTUFDYUMsS0FBS0MsTUFBa0IsRUFBRTtRQUNyQyxJQUFJLE9BQU9BLE9BQU9OLE1BQU0sS0FBSyxVQUFVO1FBQ3ZDLElBQUksQ0FBQ0EsTUFBTSxHQUFHTSxPQUFPTixNQUFNO1FBRTNCLElBQUksQ0FBQ08sVUFBVSxDQUFDQyxFQUFFLENBQUMsQ0FBQyxtQkFBbUIsRUFBRSxJQUFJLENBQUNSLE1BQU0sRUFBRSxFQUFFLElBQUksQ0FBQ1MsT0FBTztJQUNyRTtJQUVBLE1BQ2NBLFFBQVFDLElBQTZDLEVBQUU7UUFDcEUsSUFBSUEsS0FBS0MsSUFBSSxLQUFLLFFBQVE7WUFDekIsSUFBSUMsT0FBT0YsS0FBS0csSUFBSTtZQUVwQixJQUFJLENBQUUsTUFBTSxJQUFJLENBQUNWLFdBQVcsQ0FBQ1csWUFBWSxDQUFDO2dCQUFFQyxJQUFJLElBQUksQ0FBQ2YsTUFBTTtZQUFDLElBQUs7Z0JBQ2hFO1lBQ0Q7WUFDQSxJQUFJWSxLQUFLSSxVQUFVLEtBQUssVUFBVTtZQUNsQyxJQUFJSixLQUFLSyxJQUFJLENBQUNDLDJCQUEyQixJQUFJLElBQUksQ0FBQ0QsSUFBSSxJQUFJLE1BQU07WUFDaEUsSUFBSUwsS0FBS08sTUFBTSxJQUFJUCxLQUFLTyxNQUFNLENBQUNGLElBQUksQ0FBQ0MsMkJBQTJCLElBQUksSUFBSSxDQUFDRCxJQUFJLElBQUksTUFBTTtZQUN0RixJQUFJTCxLQUFLUSxLQUFLLElBQUlSLEtBQUtRLEtBQUssQ0FBQ0gsSUFBSSxDQUFDQywyQkFBMkIsSUFBSSxJQUFJLENBQUNELElBQUksSUFBSSxNQUFNO1lBRXBGLElBQUksSUFBSSxDQUFDSSxvQkFBb0IsQ0FBQ1QsT0FBTztZQUVyQyxNQUFNVSxXQUFXLE1BQU0sSUFBSSxDQUFDbEIsMEJBQTBCLENBQUNtQixNQUFNLENBQUNYLE1BQU0sSUFBSSxDQUFDSyxJQUFJLEVBQUVGLE1BQU07WUFDckYsSUFBSSxDQUFDTyxVQUFVO1lBQ2ZWLE9BQU9VO1lBRVAsSUFBSSxJQUFJLENBQUNMLElBQUksRUFBRTtnQkFDZCxJQUFJekIsZUFBZW9CLFNBQVMsQ0FBQ25CLGNBQWNtQixPQUFPO29CQUNqRCxJQUFJQSxLQUFLTyxNQUFNLElBQUlLLE9BQU9DLElBQUksQ0FBQ2IsS0FBS08sTUFBTSxDQUFDTyxTQUFTLEVBQUVDLE1BQU0sR0FBRyxHQUFHO3dCQUNqRSxNQUFNQyxtQkFBbUIsTUFBTSxJQUFJLENBQUMxQixpQkFBaUIsQ0FBQzJCLGtCQUFrQixDQUFDakIsS0FBS08sTUFBTSxFQUFFLElBQUksQ0FBQ0YsSUFBSSxDQUFDRixFQUFFO3dCQUNsR0gsS0FBS08sTUFBTSxDQUFDVyxVQUFVLEdBQUdGO29CQUMxQjtnQkFDRDtZQUNEO1lBRUEsSUFBSSxDQUFDRyxJQUFJLENBQUMsUUFBUW5CO1FBQ25CLE9BQU87WUFDTixJQUFJLENBQUNtQixJQUFJLENBQUNyQixLQUFLQyxJQUFJLEVBQUVELEtBQUtHLElBQUk7UUFDL0I7SUFDRDtJQUdPbUIsVUFBVTtRQUNoQixxQkFBcUI7UUFDckIsSUFBSSxDQUFDekIsVUFBVSxDQUFDMEIsR0FBRyxDQUFDLENBQUMsbUJBQW1CLEVBQUUsSUFBSSxDQUFDakMsTUFBTSxFQUFFLEVBQUUsSUFBSSxDQUFDUyxPQUFPO0lBQ3RFO0FBQ0Q7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7UUFsRWN5QixPQUFPL0MsTUFBTWdELFNBQVMifQ==