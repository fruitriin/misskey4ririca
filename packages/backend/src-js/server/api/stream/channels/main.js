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
import { isInstanceMuted, isUserFromMutedInstance } from "../../../../misc/is-instance-muted.js";
import { NoteEntityService } from "../../../../core/entities/NoteEntityService.js";
import { bindThis } from "../../../../decorators.js";
import Channel from "../channel.js";
import { REQUEST } from "@nestjs/core";
export class MainChannel extends Channel {
    noteEntityService;
    chName = 'main';
    static shouldShare = true;
    static requireCredential = true;
    static kind = 'read:account';
    constructor(request, noteEntityService){
        super(request), this.noteEntityService = noteEntityService;
    }
    async init(params) {
        if (!this.user) return false;
        this.subscriber.on(`mainStream:${this.user.id}`, async (data)=>{
            switch(data.type){
                case 'notification':
                    {
                        // Ignore notifications from instances the user has muted
                        if (isUserFromMutedInstance(data.body, new Set(this.userProfile?.mutedInstances ?? []))) return;
                        if (data.body.userId && this.userIdsWhoMeMuting.has(data.body.userId)) return;
                        if (data.body.note && data.body.note.isHidden) {
                            const note = await this.noteEntityService.pack(data.body.note.id, this.user, {
                                detail: true
                            });
                            data.body.note = note;
                        }
                        break;
                    }
                case 'mention':
                    {
                        if (isInstanceMuted(data.body, new Set(this.userProfile?.mutedInstances ?? []))) return;
                        if (!this.isNoteVisibleForMe(data.body)) return;
                        if (this.isNoteMutedOrBlocked(data.body)) return;
                        if (data.body.isHidden) {
                            const note = await this.noteEntityService.pack(data.body.id, this.user, {
                                detail: true
                            });
                            data.body = note;
                        }
                        break;
                    }
            }
            this.send(data.type, data.body);
        });
        return true;
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof JsonObject === "undefined" ? Object : JsonObject
    ]),
    _ts_metadata("design:returntype", Promise)
], MainChannel.prototype, "init", null);
MainChannel = _ts_decorate([
    Injectable({
        scope: Scope.TRANSIENT
    }),
    _ts_param(0, Inject(REQUEST)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof ChannelRequest === "undefined" ? Object : ChannelRequest,
        typeof NoteEntityService === "undefined" ? Object : NoteEntityService
    ])
], MainChannel);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL3N0cmVhbS9jaGFubmVscy9tYWluLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBJbmplY3QsIEluamVjdGFibGUsIFNjb3BlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHsgaXNJbnN0YW5jZU11dGVkLCBpc1VzZXJGcm9tTXV0ZWRJbnN0YW5jZSB9IGZyb20gJ0AvbWlzYy9pcy1pbnN0YW5jZS1tdXRlZC5qcyc7XG5pbXBvcnQgeyBOb3RlRW50aXR5U2VydmljZSB9IGZyb20gJ0AvY29yZS9lbnRpdGllcy9Ob3RlRW50aXR5U2VydmljZS5qcyc7XG5pbXBvcnQgeyBiaW5kVGhpcyB9IGZyb20gJ0AvZGVjb3JhdG9ycy5qcyc7XG5pbXBvcnQgdHlwZSB7IEpzb25PYmplY3QgfSBmcm9tICdAL21pc2MvanNvbi12YWx1ZS5qcyc7XG5pbXBvcnQgQ2hhbm5lbCwgeyB0eXBlIENoYW5uZWxSZXF1ZXN0IH0gZnJvbSAnLi4vY2hhbm5lbC5qcyc7XG5pbXBvcnQgeyBSRVFVRVNUIH0gZnJvbSAnQG5lc3Rqcy9jb3JlJztcblxuQEluamVjdGFibGUoeyBzY29wZTogU2NvcGUuVFJBTlNJRU5UIH0pXG5leHBvcnQgY2xhc3MgTWFpbkNoYW5uZWwgZXh0ZW5kcyBDaGFubmVsIHtcblx0cHVibGljIHJlYWRvbmx5IGNoTmFtZSA9ICdtYWluJztcblx0cHVibGljIHN0YXRpYyBzaG91bGRTaGFyZSA9IHRydWU7XG5cdHB1YmxpYyBzdGF0aWMgcmVxdWlyZUNyZWRlbnRpYWwgPSB0cnVlIGFzIGNvbnN0O1xuXHRwdWJsaWMgc3RhdGljIGtpbmQgPSAncmVhZDphY2NvdW50JztcblxuXHRjb25zdHJ1Y3Rvcihcblx0XHRASW5qZWN0KFJFUVVFU1QpXG5cdFx0cmVxdWVzdDogQ2hhbm5lbFJlcXVlc3QsXG5cblx0XHRwcml2YXRlIG5vdGVFbnRpdHlTZXJ2aWNlOiBOb3RlRW50aXR5U2VydmljZSxcblx0KSB7XG5cdFx0c3VwZXIocmVxdWVzdCk7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIGluaXQocGFyYW1zOiBKc29uT2JqZWN0KTogUHJvbWlzZTxib29sZWFuPiB7XG5cdFx0aWYgKCF0aGlzLnVzZXIpIHJldHVybiBmYWxzZTtcblxuXHRcdHRoaXMuc3Vic2NyaWJlci5vbihgbWFpblN0cmVhbToke3RoaXMudXNlci5pZH1gLCBhc3luYyBkYXRhID0+IHtcblx0XHRcdHN3aXRjaCAoZGF0YS50eXBlKSB7XG5cdFx0XHRcdGNhc2UgJ25vdGlmaWNhdGlvbic6IHtcblx0XHRcdFx0XHQvLyBJZ25vcmUgbm90aWZpY2F0aW9ucyBmcm9tIGluc3RhbmNlcyB0aGUgdXNlciBoYXMgbXV0ZWRcblx0XHRcdFx0XHRpZiAoaXNVc2VyRnJvbU11dGVkSW5zdGFuY2UoZGF0YS5ib2R5LCBuZXcgU2V0PHN0cmluZz4odGhpcy51c2VyUHJvZmlsZT8ubXV0ZWRJbnN0YW5jZXMgPz8gW10pKSkgcmV0dXJuO1xuXHRcdFx0XHRcdGlmIChkYXRhLmJvZHkudXNlcklkICYmIHRoaXMudXNlcklkc1dob01lTXV0aW5nLmhhcyhkYXRhLmJvZHkudXNlcklkKSkgcmV0dXJuO1xuXG5cdFx0XHRcdFx0aWYgKGRhdGEuYm9keS5ub3RlICYmIGRhdGEuYm9keS5ub3RlLmlzSGlkZGVuKSB7XG5cdFx0XHRcdFx0XHRjb25zdCBub3RlID0gYXdhaXQgdGhpcy5ub3RlRW50aXR5U2VydmljZS5wYWNrKGRhdGEuYm9keS5ub3RlLmlkLCB0aGlzLnVzZXIsIHtcblx0XHRcdFx0XHRcdFx0ZGV0YWlsOiB0cnVlLFxuXHRcdFx0XHRcdFx0fSk7XG5cdFx0XHRcdFx0XHRkYXRhLmJvZHkubm90ZSA9IG5vdGU7XG5cdFx0XHRcdFx0fVxuXHRcdFx0XHRcdGJyZWFrO1xuXHRcdFx0XHR9XG5cdFx0XHRcdGNhc2UgJ21lbnRpb24nOiB7XG5cdFx0XHRcdFx0aWYgKGlzSW5zdGFuY2VNdXRlZChkYXRhLmJvZHksIG5ldyBTZXQ8c3RyaW5nPih0aGlzLnVzZXJQcm9maWxlPy5tdXRlZEluc3RhbmNlcyA/PyBbXSkpKSByZXR1cm47XG5cdFx0XHRcdFx0aWYgKCF0aGlzLmlzTm90ZVZpc2libGVGb3JNZShkYXRhLmJvZHkpKSByZXR1cm47XG5cdFx0XHRcdFx0aWYgKHRoaXMuaXNOb3RlTXV0ZWRPckJsb2NrZWQoZGF0YS5ib2R5KSkgcmV0dXJuO1xuXHRcdFx0XHRcdGlmIChkYXRhLmJvZHkuaXNIaWRkZW4pIHtcblx0XHRcdFx0XHRcdGNvbnN0IG5vdGUgPSBhd2FpdCB0aGlzLm5vdGVFbnRpdHlTZXJ2aWNlLnBhY2soZGF0YS5ib2R5LmlkLCB0aGlzLnVzZXIsIHtcblx0XHRcdFx0XHRcdFx0ZGV0YWlsOiB0cnVlLFxuXHRcdFx0XHRcdFx0fSk7XG5cdFx0XHRcdFx0XHRkYXRhLmJvZHkgPSBub3RlO1xuXHRcdFx0XHRcdH1cblx0XHRcdFx0XHRicmVhaztcblx0XHRcdFx0fVxuXHRcdFx0fVxuXG5cdFx0XHR0aGlzLnNlbmQoZGF0YS50eXBlLCBkYXRhLmJvZHkpO1xuXHRcdH0pO1xuXG5cdFx0cmV0dXJuIHRydWU7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJJbmplY3QiLCJJbmplY3RhYmxlIiwiU2NvcGUiLCJpc0luc3RhbmNlTXV0ZWQiLCJpc1VzZXJGcm9tTXV0ZWRJbnN0YW5jZSIsIk5vdGVFbnRpdHlTZXJ2aWNlIiwiYmluZFRoaXMiLCJDaGFubmVsIiwiUkVRVUVTVCIsIk1haW5DaGFubmVsIiwiY2hOYW1lIiwic2hvdWxkU2hhcmUiLCJyZXF1aXJlQ3JlZGVudGlhbCIsImtpbmQiLCJyZXF1ZXN0Iiwibm90ZUVudGl0eVNlcnZpY2UiLCJpbml0IiwicGFyYW1zIiwidXNlciIsInN1YnNjcmliZXIiLCJvbiIsImlkIiwiZGF0YSIsInR5cGUiLCJib2R5IiwiU2V0IiwidXNlclByb2ZpbGUiLCJtdXRlZEluc3RhbmNlcyIsInVzZXJJZCIsInVzZXJJZHNXaG9NZU11dGluZyIsImhhcyIsIm5vdGUiLCJpc0hpZGRlbiIsInBhY2siLCJkZXRhaWwiLCJpc05vdGVWaXNpYmxlRm9yTWUiLCJpc05vdGVNdXRlZE9yQmxvY2tlZCIsInNlbmQiLCJzY29wZSIsIlRSQU5TSUVOVCJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxNQUFNLEVBQUVDLFVBQVUsRUFBRUMsS0FBSyxRQUFRLGlCQUFpQjtBQUMzRCxTQUFTQyxlQUFlLEVBQUVDLHVCQUF1QixRQUFRLHdDQUE4QjtBQUN2RixTQUFTQyxpQkFBaUIsUUFBUSxpREFBdUM7QUFDekUsU0FBU0MsUUFBUSxRQUFRLDRCQUFrQjtBQUUzQyxPQUFPQyxhQUFzQyxnQkFBZ0I7QUFDN0QsU0FBU0MsT0FBTyxRQUFRLGVBQWU7QUFHdkMsT0FBTyxNQUFNQyxvQkFBb0JGOztJQUNoQkcsU0FBUyxPQUFPO0lBQ2hDLE9BQWNDLGNBQWMsS0FBSztJQUNqQyxPQUFjQyxvQkFBb0IsS0FBYztJQUNoRCxPQUFjQyxPQUFPLGVBQWU7SUFFcEMsWUFDQyxBQUNBQyxPQUF1QixFQUV2QixBQUFRQyxpQkFBb0MsQ0FDM0M7UUFDRCxLQUFLLENBQUNELGVBRkVDLG9CQUFBQTtJQUdUO0lBRUEsTUFDYUMsS0FBS0MsTUFBa0IsRUFBb0I7UUFDdkQsSUFBSSxDQUFDLElBQUksQ0FBQ0MsSUFBSSxFQUFFLE9BQU87UUFFdkIsSUFBSSxDQUFDQyxVQUFVLENBQUNDLEVBQUUsQ0FBQyxDQUFDLFdBQVcsRUFBRSxJQUFJLENBQUNGLElBQUksQ0FBQ0csRUFBRSxFQUFFLEVBQUUsT0FBTUM7WUFDdEQsT0FBUUEsS0FBS0MsSUFBSTtnQkFDaEIsS0FBSztvQkFBZ0I7d0JBQ3BCLHlEQUF5RDt3QkFDekQsSUFBSW5CLHdCQUF3QmtCLEtBQUtFLElBQUksRUFBRSxJQUFJQyxJQUFZLElBQUksQ0FBQ0MsV0FBVyxFQUFFQyxrQkFBa0IsRUFBRSxJQUFJO3dCQUNqRyxJQUFJTCxLQUFLRSxJQUFJLENBQUNJLE1BQU0sSUFBSSxJQUFJLENBQUNDLGtCQUFrQixDQUFDQyxHQUFHLENBQUNSLEtBQUtFLElBQUksQ0FBQ0ksTUFBTSxHQUFHO3dCQUV2RSxJQUFJTixLQUFLRSxJQUFJLENBQUNPLElBQUksSUFBSVQsS0FBS0UsSUFBSSxDQUFDTyxJQUFJLENBQUNDLFFBQVEsRUFBRTs0QkFDOUMsTUFBTUQsT0FBTyxNQUFNLElBQUksQ0FBQ2hCLGlCQUFpQixDQUFDa0IsSUFBSSxDQUFDWCxLQUFLRSxJQUFJLENBQUNPLElBQUksQ0FBQ1YsRUFBRSxFQUFFLElBQUksQ0FBQ0gsSUFBSSxFQUFFO2dDQUM1RWdCLFFBQVE7NEJBQ1Q7NEJBQ0FaLEtBQUtFLElBQUksQ0FBQ08sSUFBSSxHQUFHQTt3QkFDbEI7d0JBQ0E7b0JBQ0Q7Z0JBQ0EsS0FBSztvQkFBVzt3QkFDZixJQUFJNUIsZ0JBQWdCbUIsS0FBS0UsSUFBSSxFQUFFLElBQUlDLElBQVksSUFBSSxDQUFDQyxXQUFXLEVBQUVDLGtCQUFrQixFQUFFLElBQUk7d0JBQ3pGLElBQUksQ0FBQyxJQUFJLENBQUNRLGtCQUFrQixDQUFDYixLQUFLRSxJQUFJLEdBQUc7d0JBQ3pDLElBQUksSUFBSSxDQUFDWSxvQkFBb0IsQ0FBQ2QsS0FBS0UsSUFBSSxHQUFHO3dCQUMxQyxJQUFJRixLQUFLRSxJQUFJLENBQUNRLFFBQVEsRUFBRTs0QkFDdkIsTUFBTUQsT0FBTyxNQUFNLElBQUksQ0FBQ2hCLGlCQUFpQixDQUFDa0IsSUFBSSxDQUFDWCxLQUFLRSxJQUFJLENBQUNILEVBQUUsRUFBRSxJQUFJLENBQUNILElBQUksRUFBRTtnQ0FDdkVnQixRQUFROzRCQUNUOzRCQUNBWixLQUFLRSxJQUFJLEdBQUdPO3dCQUNiO3dCQUNBO29CQUNEO1lBQ0Q7WUFFQSxJQUFJLENBQUNNLElBQUksQ0FBQ2YsS0FBS0MsSUFBSSxFQUFFRCxLQUFLRSxJQUFJO1FBQy9CO1FBRUEsT0FBTztJQUNSO0FBQ0Q7Ozs7Ozs7Ozs7O1FBdERjYyxPQUFPcEMsTUFBTXFDLFNBQVMifQ==