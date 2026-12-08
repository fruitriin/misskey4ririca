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
import { NoteEntityService } from "../../../../core/entities/NoteEntityService.js";
import { NoteStreamingHidingService } from "../NoteStreamingHidingService.js";
import { bindThis } from "../../../../decorators.js";
import { isRenotePacked, isQuotePacked } from "../../../../misc/is-renote.js";
import Channel from "../channel.js";
import { REQUEST } from "@nestjs/core";
export class AntennaChannel extends Channel {
    antennasReposiotry;
    noteEntityService;
    noteStreamingHidingService;
    chName = 'antenna';
    static shouldShare = false;
    static requireCredential = true;
    static kind = 'read:account';
    antennaId;
    constructor(request, antennasReposiotry, noteEntityService, noteStreamingHidingService){
        super(request), this.antennasReposiotry = antennasReposiotry, this.noteEntityService = noteEntityService, this.noteStreamingHidingService = noteStreamingHidingService;
    //this.onEvent = this.onEvent.bind(this);
    }
    async init(params) {
        if (typeof params.antennaId !== 'string') return false;
        if (!this.user) return false;
        this.antennaId = params.antennaId;
        const antennaExists = await this.antennasReposiotry.exists({
            where: {
                id: this.antennaId,
                userId: this.user.id
            }
        });
        if (!antennaExists) return false;
        // Subscribe stream
        this.subscriber.on(`antennaStream:${this.antennaId}`, this.onEvent);
        return true;
    }
    async onEvent(data) {
        if (data.type === 'note') {
            let note = await this.noteEntityService.pack(data.body.id, this.user, {
                detail: true
            });
            if (!this.isNoteVisibleForMe(note)) return;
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
        this.subscriber.off(`antennaStream:${this.antennaId}`, this.onEvent);
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof JsonObject === "undefined" ? Object : JsonObject
    ]),
    _ts_metadata("design:returntype", Promise)
], AntennaChannel.prototype, "init", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], AntennaChannel.prototype, "onEvent", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", []),
    _ts_metadata("design:returntype", void 0)
], AntennaChannel.prototype, "dispose", null);
AntennaChannel = _ts_decorate([
    Injectable({
        scope: Scope.TRANSIENT
    }),
    _ts_param(0, Inject(REQUEST)),
    _ts_param(1, Inject(DI.antennasRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof ChannelRequest === "undefined" ? Object : ChannelRequest,
        typeof AntennasRepository === "undefined" ? Object : AntennasRepository,
        typeof NoteEntityService === "undefined" ? Object : NoteEntityService,
        typeof NoteStreamingHidingService === "undefined" ? Object : NoteStreamingHidingService
    ])
], AntennaChannel);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL3N0cmVhbS9jaGFubmVscy9hbnRlbm5hLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBJbmplY3QsIEluamVjdGFibGUsIFNjb3BlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuaW1wb3J0IHR5cGUgeyBBbnRlbm5hc1JlcG9zaXRvcnkgfSBmcm9tICdAL21vZGVscy9fLmpzJztcbmltcG9ydCB7IE5vdGVFbnRpdHlTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL2VudGl0aWVzL05vdGVFbnRpdHlTZXJ2aWNlLmpzJztcbmltcG9ydCB7IE5vdGVTdHJlYW1pbmdIaWRpbmdTZXJ2aWNlIH0gZnJvbSAnLi4vTm90ZVN0cmVhbWluZ0hpZGluZ1NlcnZpY2UuanMnO1xuaW1wb3J0IHsgYmluZFRoaXMgfSBmcm9tICdAL2RlY29yYXRvcnMuanMnO1xuaW1wb3J0IHsgaXNSZW5vdGVQYWNrZWQsIGlzUXVvdGVQYWNrZWQgfSBmcm9tICdAL21pc2MvaXMtcmVub3RlLmpzJztcbmltcG9ydCB0eXBlIHsgR2xvYmFsRXZlbnRzIH0gZnJvbSAnQC9jb3JlL0dsb2JhbEV2ZW50U2VydmljZS5qcyc7XG5pbXBvcnQgdHlwZSB7IEpzb25PYmplY3QgfSBmcm9tICdAL21pc2MvanNvbi12YWx1ZS5qcyc7XG5pbXBvcnQgQ2hhbm5lbCwgeyB0eXBlIENoYW5uZWxSZXF1ZXN0IH0gZnJvbSAnLi4vY2hhbm5lbC5qcyc7XG5pbXBvcnQgeyBSRVFVRVNUIH0gZnJvbSAnQG5lc3Rqcy9jb3JlJztcblxuQEluamVjdGFibGUoeyBzY29wZTogU2NvcGUuVFJBTlNJRU5UIH0pXG5leHBvcnQgY2xhc3MgQW50ZW5uYUNoYW5uZWwgZXh0ZW5kcyBDaGFubmVsIHtcblx0cHVibGljIHJlYWRvbmx5IGNoTmFtZSA9ICdhbnRlbm5hJztcblx0cHVibGljIHN0YXRpYyBzaG91bGRTaGFyZSA9IGZhbHNlO1xuXHRwdWJsaWMgc3RhdGljIHJlcXVpcmVDcmVkZW50aWFsID0gdHJ1ZSBhcyBjb25zdDtcblx0cHVibGljIHN0YXRpYyBraW5kID0gJ3JlYWQ6YWNjb3VudCc7XG5cdHByaXZhdGUgYW50ZW5uYUlkOiBzdHJpbmc7XG5cblx0Y29uc3RydWN0b3IoXG5cdFx0QEluamVjdChSRVFVRVNUKVxuXHRcdHJlcXVlc3Q6IENoYW5uZWxSZXF1ZXN0LFxuXG5cdFx0QEluamVjdChESS5hbnRlbm5hc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSBhbnRlbm5hc1JlcG9zaW90cnk6IEFudGVubmFzUmVwb3NpdG9yeSxcblxuXHRcdHByaXZhdGUgbm90ZUVudGl0eVNlcnZpY2U6IE5vdGVFbnRpdHlTZXJ2aWNlLFxuXHRcdHByaXZhdGUgbm90ZVN0cmVhbWluZ0hpZGluZ1NlcnZpY2U6IE5vdGVTdHJlYW1pbmdIaWRpbmdTZXJ2aWNlLFxuXHQpIHtcblx0XHRzdXBlcihyZXF1ZXN0KTtcblx0XHQvL3RoaXMub25FdmVudCA9IHRoaXMub25FdmVudC5iaW5kKHRoaXMpO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyBpbml0KHBhcmFtczogSnNvbk9iamVjdCk6IFByb21pc2U8Ym9vbGVhbj4ge1xuXHRcdGlmICh0eXBlb2YgcGFyYW1zLmFudGVubmFJZCAhPT0gJ3N0cmluZycpIHJldHVybiBmYWxzZTtcblx0XHRpZiAoIXRoaXMudXNlcikgcmV0dXJuIGZhbHNlO1xuXG5cdFx0dGhpcy5hbnRlbm5hSWQgPSBwYXJhbXMuYW50ZW5uYUlkO1xuXG5cdFx0Y29uc3QgYW50ZW5uYUV4aXN0cyA9IGF3YWl0IHRoaXMuYW50ZW5uYXNSZXBvc2lvdHJ5LmV4aXN0cyh7XG5cdFx0XHR3aGVyZToge1xuXHRcdFx0XHRpZDogdGhpcy5hbnRlbm5hSWQsXG5cdFx0XHRcdHVzZXJJZDogdGhpcy51c2VyLmlkLFxuXHRcdFx0fSxcblx0XHR9KTtcblxuXHRcdGlmICghYW50ZW5uYUV4aXN0cykgcmV0dXJuIGZhbHNlO1xuXG5cdFx0Ly8gU3Vic2NyaWJlIHN0cmVhbVxuXHRcdHRoaXMuc3Vic2NyaWJlci5vbihgYW50ZW5uYVN0cmVhbToke3RoaXMuYW50ZW5uYUlkfWAsIHRoaXMub25FdmVudCk7XG5cblx0XHRyZXR1cm4gdHJ1ZTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwcml2YXRlIGFzeW5jIG9uRXZlbnQoZGF0YTogR2xvYmFsRXZlbnRzWydhbnRlbm5hJ11bJ3BheWxvYWQnXSkge1xuXHRcdGlmIChkYXRhLnR5cGUgPT09ICdub3RlJykge1xuXHRcdFx0bGV0IG5vdGUgPSBhd2FpdCB0aGlzLm5vdGVFbnRpdHlTZXJ2aWNlLnBhY2soZGF0YS5ib2R5LmlkLCB0aGlzLnVzZXIsIHsgZGV0YWlsOiB0cnVlIH0pO1xuXG5cdFx0XHRpZiAoIXRoaXMuaXNOb3RlVmlzaWJsZUZvck1lKG5vdGUpKSByZXR1cm47XG5cdFx0XHRpZiAodGhpcy5pc05vdGVNdXRlZE9yQmxvY2tlZChub3RlKSkgcmV0dXJuO1xuXG5cdFx0XHRjb25zdCBmaWx0ZXJlZCA9IGF3YWl0IHRoaXMubm90ZVN0cmVhbWluZ0hpZGluZ1NlcnZpY2UuZmlsdGVyKG5vdGUsIHRoaXMudXNlcj8uaWQgPz8gbnVsbCk7XG5cdFx0XHRpZiAoIWZpbHRlcmVkKSByZXR1cm47XG5cdFx0XHRub3RlID0gZmlsdGVyZWQ7XG5cblx0XHRcdGlmICh0aGlzLnVzZXIpIHtcblx0XHRcdFx0aWYgKGlzUmVub3RlUGFja2VkKG5vdGUpICYmICFpc1F1b3RlUGFja2VkKG5vdGUpKSB7XG5cdFx0XHRcdFx0aWYgKG5vdGUucmVub3RlICYmIE9iamVjdC5rZXlzKG5vdGUucmVub3RlLnJlYWN0aW9ucykubGVuZ3RoID4gMCkge1xuXHRcdFx0XHRcdFx0Y29uc3QgbXlSZW5vdGVSZWFjdGlvbiA9IGF3YWl0IHRoaXMubm90ZUVudGl0eVNlcnZpY2UucG9wdWxhdGVNeVJlYWN0aW9uKG5vdGUucmVub3RlLCB0aGlzLnVzZXIuaWQpO1xuXHRcdFx0XHRcdFx0bm90ZS5yZW5vdGUubXlSZWFjdGlvbiA9IG15UmVub3RlUmVhY3Rpb247XG5cdFx0XHRcdFx0fVxuXHRcdFx0XHR9XG5cdFx0XHR9XG5cblx0XHRcdHRoaXMuc2VuZCgnbm90ZScsIG5vdGUpO1xuXHRcdH0gZWxzZSB7XG5cdFx0XHR0aGlzLnNlbmQoZGF0YS50eXBlLCBkYXRhLmJvZHkpO1xuXHRcdH1cblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgZGlzcG9zZSgpIHtcblx0XHQvLyBVbnN1YnNjcmliZSBldmVudHNcblx0XHR0aGlzLnN1YnNjcmliZXIub2ZmKGBhbnRlbm5hU3RyZWFtOiR7dGhpcy5hbnRlbm5hSWR9YCwgdGhpcy5vbkV2ZW50KTtcblx0fVxufVxuIl0sIm5hbWVzIjpbIkluamVjdCIsIkluamVjdGFibGUiLCJTY29wZSIsIkRJIiwiTm90ZUVudGl0eVNlcnZpY2UiLCJOb3RlU3RyZWFtaW5nSGlkaW5nU2VydmljZSIsImJpbmRUaGlzIiwiaXNSZW5vdGVQYWNrZWQiLCJpc1F1b3RlUGFja2VkIiwiQ2hhbm5lbCIsIlJFUVVFU1QiLCJBbnRlbm5hQ2hhbm5lbCIsImNoTmFtZSIsInNob3VsZFNoYXJlIiwicmVxdWlyZUNyZWRlbnRpYWwiLCJraW5kIiwiYW50ZW5uYUlkIiwicmVxdWVzdCIsImFudGVubmFzUmVwb3Npb3RyeSIsIm5vdGVFbnRpdHlTZXJ2aWNlIiwibm90ZVN0cmVhbWluZ0hpZGluZ1NlcnZpY2UiLCJpbml0IiwicGFyYW1zIiwidXNlciIsImFudGVubmFFeGlzdHMiLCJleGlzdHMiLCJ3aGVyZSIsImlkIiwidXNlcklkIiwic3Vic2NyaWJlciIsIm9uIiwib25FdmVudCIsImRhdGEiLCJ0eXBlIiwibm90ZSIsInBhY2siLCJib2R5IiwiZGV0YWlsIiwiaXNOb3RlVmlzaWJsZUZvck1lIiwiaXNOb3RlTXV0ZWRPckJsb2NrZWQiLCJmaWx0ZXJlZCIsImZpbHRlciIsInJlbm90ZSIsIk9iamVjdCIsImtleXMiLCJyZWFjdGlvbnMiLCJsZW5ndGgiLCJteVJlbm90ZVJlYWN0aW9uIiwicG9wdWxhdGVNeVJlYWN0aW9uIiwibXlSZWFjdGlvbiIsInNlbmQiLCJkaXNwb3NlIiwib2ZmIiwic2NvcGUiLCJUUkFOU0lFTlQiLCJhbnRlbm5hc1JlcG9zaXRvcnkiXSwibWFwcGluZ3MiOiI7Ozs7Ozs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBU0EsTUFBTSxFQUFFQyxVQUFVLEVBQUVDLEtBQUssUUFBUSxpQkFBaUI7QUFDM0QsU0FBU0MsRUFBRSxRQUFRLDRCQUFrQjtBQUVyQyxTQUFTQyxpQkFBaUIsUUFBUSxpREFBdUM7QUFDekUsU0FBU0MsMEJBQTBCLFFBQVEsbUNBQW1DO0FBQzlFLFNBQVNDLFFBQVEsUUFBUSw0QkFBa0I7QUFDM0MsU0FBU0MsY0FBYyxFQUFFQyxhQUFhLFFBQVEsZ0NBQXNCO0FBR3BFLE9BQU9DLGFBQXNDLGdCQUFnQjtBQUM3RCxTQUFTQyxPQUFPLFFBQVEsZUFBZTtBQUd2QyxPQUFPLE1BQU1DLHVCQUF1QkY7Ozs7SUFDbkJHLFNBQVMsVUFBVTtJQUNuQyxPQUFjQyxjQUFjLE1BQU07SUFDbEMsT0FBY0Msb0JBQW9CLEtBQWM7SUFDaEQsT0FBY0MsT0FBTyxlQUFlO0lBQzVCQyxVQUFrQjtJQUUxQixZQUNDLEFBQ0FDLE9BQXVCLEVBRXZCLEFBQ1FDLGtCQUFzQyxFQUU5QyxBQUFRQyxpQkFBb0MsRUFDNUMsQUFBUUMsMEJBQXNELENBQzdEO1FBQ0QsS0FBSyxDQUFDSCxlQUxFQyxxQkFBQUEseUJBRUFDLG9CQUFBQSx3QkFDQUMsNkJBQUFBO0lBR1IseUNBQXlDO0lBQzFDO0lBRUEsTUFDYUMsS0FBS0MsTUFBa0IsRUFBb0I7UUFDdkQsSUFBSSxPQUFPQSxPQUFPTixTQUFTLEtBQUssVUFBVSxPQUFPO1FBQ2pELElBQUksQ0FBQyxJQUFJLENBQUNPLElBQUksRUFBRSxPQUFPO1FBRXZCLElBQUksQ0FBQ1AsU0FBUyxHQUFHTSxPQUFPTixTQUFTO1FBRWpDLE1BQU1RLGdCQUFnQixNQUFNLElBQUksQ0FBQ04sa0JBQWtCLENBQUNPLE1BQU0sQ0FBQztZQUMxREMsT0FBTztnQkFDTkMsSUFBSSxJQUFJLENBQUNYLFNBQVM7Z0JBQ2xCWSxRQUFRLElBQUksQ0FBQ0wsSUFBSSxDQUFDSSxFQUFFO1lBQ3JCO1FBQ0Q7UUFFQSxJQUFJLENBQUNILGVBQWUsT0FBTztRQUUzQixtQkFBbUI7UUFDbkIsSUFBSSxDQUFDSyxVQUFVLENBQUNDLEVBQUUsQ0FBQyxDQUFDLGNBQWMsRUFBRSxJQUFJLENBQUNkLFNBQVMsRUFBRSxFQUFFLElBQUksQ0FBQ2UsT0FBTztRQUVsRSxPQUFPO0lBQ1I7SUFFQSxNQUNjQSxRQUFRQyxJQUF3QyxFQUFFO1FBQy9ELElBQUlBLEtBQUtDLElBQUksS0FBSyxRQUFRO1lBQ3pCLElBQUlDLE9BQU8sTUFBTSxJQUFJLENBQUNmLGlCQUFpQixDQUFDZ0IsSUFBSSxDQUFDSCxLQUFLSSxJQUFJLENBQUNULEVBQUUsRUFBRSxJQUFJLENBQUNKLElBQUksRUFBRTtnQkFBRWMsUUFBUTtZQUFLO1lBRXJGLElBQUksQ0FBQyxJQUFJLENBQUNDLGtCQUFrQixDQUFDSixPQUFPO1lBQ3BDLElBQUksSUFBSSxDQUFDSyxvQkFBb0IsQ0FBQ0wsT0FBTztZQUVyQyxNQUFNTSxXQUFXLE1BQU0sSUFBSSxDQUFDcEIsMEJBQTBCLENBQUNxQixNQUFNLENBQUNQLE1BQU0sSUFBSSxDQUFDWCxJQUFJLEVBQUVJLE1BQU07WUFDckYsSUFBSSxDQUFDYSxVQUFVO1lBQ2ZOLE9BQU9NO1lBRVAsSUFBSSxJQUFJLENBQUNqQixJQUFJLEVBQUU7Z0JBQ2QsSUFBSWhCLGVBQWUyQixTQUFTLENBQUMxQixjQUFjMEIsT0FBTztvQkFDakQsSUFBSUEsS0FBS1EsTUFBTSxJQUFJQyxPQUFPQyxJQUFJLENBQUNWLEtBQUtRLE1BQU0sQ0FBQ0csU0FBUyxFQUFFQyxNQUFNLEdBQUcsR0FBRzt3QkFDakUsTUFBTUMsbUJBQW1CLE1BQU0sSUFBSSxDQUFDNUIsaUJBQWlCLENBQUM2QixrQkFBa0IsQ0FBQ2QsS0FBS1EsTUFBTSxFQUFFLElBQUksQ0FBQ25CLElBQUksQ0FBQ0ksRUFBRTt3QkFDbEdPLEtBQUtRLE1BQU0sQ0FBQ08sVUFBVSxHQUFHRjtvQkFDMUI7Z0JBQ0Q7WUFDRDtZQUVBLElBQUksQ0FBQ0csSUFBSSxDQUFDLFFBQVFoQjtRQUNuQixPQUFPO1lBQ04sSUFBSSxDQUFDZ0IsSUFBSSxDQUFDbEIsS0FBS0MsSUFBSSxFQUFFRCxLQUFLSSxJQUFJO1FBQy9CO0lBQ0Q7SUFHT2UsVUFBVTtRQUNoQixxQkFBcUI7UUFDckIsSUFBSSxDQUFDdEIsVUFBVSxDQUFDdUIsR0FBRyxDQUFDLENBQUMsY0FBYyxFQUFFLElBQUksQ0FBQ3BDLFNBQVMsRUFBRSxFQUFFLElBQUksQ0FBQ2UsT0FBTztJQUNwRTtBQUNEOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O1FBNUVjc0IsT0FBT25ELE1BQU1vRCxTQUFTOzs7MkJBWXZCQyJ9