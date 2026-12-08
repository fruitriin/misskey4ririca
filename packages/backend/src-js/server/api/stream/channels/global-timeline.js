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
import { MetaService } from "../../../../core/MetaService.js";
import { NoteEntityService } from "../../../../core/entities/NoteEntityService.js";
import { NoteStreamingHidingService } from "../NoteStreamingHidingService.js";
import { bindThis } from "../../../../decorators.js";
import { RoleService } from "../../../../core/RoleService.js";
import { isRenotePacked, isQuotePacked } from "../../../../misc/is-renote.js";
import Channel from "../channel.js";
import { REQUEST } from "@nestjs/core";
export class GlobalTimelineChannel extends Channel {
    metaService;
    roleService;
    noteEntityService;
    noteStreamingHidingService;
    chName = 'globalTimeline';
    static shouldShare = false;
    static requireCredential = false;
    withRenotes;
    withFiles;
    constructor(request, metaService, roleService, noteEntityService, noteStreamingHidingService){
        super(request), this.metaService = metaService, this.roleService = roleService, this.noteEntityService = noteEntityService, this.noteStreamingHidingService = noteStreamingHidingService;
    //this.onNote = this.onNote.bind(this);
    }
    async init(params) {
        const policies = await this.roleService.getUserPolicies(this.user ? this.user.id : null);
        if (!policies.gtlAvailable) return;
        this.withRenotes = !!(params.withRenotes ?? true);
        this.withFiles = !!(params.withFiles ?? false);
        // Subscribe events
        this.subscriber.on('notesStream', this.onNote);
    }
    async onNote(note) {
        if (this.withFiles && (note.fileIds == null || note.fileIds.length === 0)) return;
        if (note.visibility !== 'public') return;
        if (note.channelId != null) return;
        if (note.user.requireSigninToViewContents && this.user == null) return;
        if (note.renote && note.renote.user.requireSigninToViewContents && this.user == null) return;
        if (note.reply && note.reply.user.requireSigninToViewContents && this.user == null) return;
        if (isRenotePacked(note) && !isQuotePacked(note) && !this.withRenotes) return;
        if (this.isNoteMutedOrBlocked(note)) return;
        const filtered = await this.noteStreamingHidingService.filter(note, this.user?.id ?? null);
        if (!filtered) return;
        // eslint-disable-next-line no-param-reassign -- これ以降元の Note オブジェクトは見てはいけないので、いっそ再代入した方が安全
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
    }
    dispose() {
        // Unsubscribe events
        this.subscriber.off('notesStream', this.onNote);
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof JsonObject === "undefined" ? Object : JsonObject
    ]),
    _ts_metadata("design:returntype", Promise)
], GlobalTimelineChannel.prototype, "init", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof Packed === "undefined" ? Object : Packed
    ]),
    _ts_metadata("design:returntype", Promise)
], GlobalTimelineChannel.prototype, "onNote", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", []),
    _ts_metadata("design:returntype", void 0)
], GlobalTimelineChannel.prototype, "dispose", null);
GlobalTimelineChannel = _ts_decorate([
    Injectable({
        scope: Scope.TRANSIENT
    }),
    _ts_param(0, Inject(REQUEST)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof ChannelRequest === "undefined" ? Object : ChannelRequest,
        typeof MetaService === "undefined" ? Object : MetaService,
        typeof RoleService === "undefined" ? Object : RoleService,
        typeof NoteEntityService === "undefined" ? Object : NoteEntityService,
        typeof NoteStreamingHidingService === "undefined" ? Object : NoteStreamingHidingService
    ])
], GlobalTimelineChannel);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL3N0cmVhbS9jaGFubmVscy9nbG9iYWwtdGltZWxpbmUudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEluamVjdCwgSW5qZWN0YWJsZSwgU2NvcGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgdHlwZSB7IFBhY2tlZCB9IGZyb20gJ0AvbWlzYy9qc29uLXNjaGVtYS5qcyc7XG5pbXBvcnQgeyBNZXRhU2VydmljZSB9IGZyb20gJ0AvY29yZS9NZXRhU2VydmljZS5qcyc7XG5pbXBvcnQgeyBOb3RlRW50aXR5U2VydmljZSB9IGZyb20gJ0AvY29yZS9lbnRpdGllcy9Ob3RlRW50aXR5U2VydmljZS5qcyc7XG5pbXBvcnQgeyBOb3RlU3RyZWFtaW5nSGlkaW5nU2VydmljZSB9IGZyb20gJy4uL05vdGVTdHJlYW1pbmdIaWRpbmdTZXJ2aWNlLmpzJztcbmltcG9ydCB7IGJpbmRUaGlzIH0gZnJvbSAnQC9kZWNvcmF0b3JzLmpzJztcbmltcG9ydCB7IFJvbGVTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL1JvbGVTZXJ2aWNlLmpzJztcbmltcG9ydCB7IGlzUmVub3RlUGFja2VkLCBpc1F1b3RlUGFja2VkIH0gZnJvbSAnQC9taXNjL2lzLXJlbm90ZS5qcyc7XG5pbXBvcnQgdHlwZSB7IEpzb25PYmplY3QgfSBmcm9tICdAL21pc2MvanNvbi12YWx1ZS5qcyc7XG5pbXBvcnQgQ2hhbm5lbCwgeyB0eXBlIENoYW5uZWxSZXF1ZXN0IH0gZnJvbSAnLi4vY2hhbm5lbC5qcyc7XG5pbXBvcnQgeyBSRVFVRVNUIH0gZnJvbSAnQG5lc3Rqcy9jb3JlJztcblxuQEluamVjdGFibGUoeyBzY29wZTogU2NvcGUuVFJBTlNJRU5UIH0pXG5leHBvcnQgY2xhc3MgR2xvYmFsVGltZWxpbmVDaGFubmVsIGV4dGVuZHMgQ2hhbm5lbCB7XG5cdHB1YmxpYyByZWFkb25seSBjaE5hbWUgPSAnZ2xvYmFsVGltZWxpbmUnO1xuXHRwdWJsaWMgc3RhdGljIHNob3VsZFNoYXJlID0gZmFsc2U7XG5cdHB1YmxpYyBzdGF0aWMgcmVxdWlyZUNyZWRlbnRpYWwgPSBmYWxzZSBhcyBjb25zdDtcblx0cHJpdmF0ZSB3aXRoUmVub3RlczogYm9vbGVhbjtcblx0cHJpdmF0ZSB3aXRoRmlsZXM6IGJvb2xlYW47XG5cblx0Y29uc3RydWN0b3IoXG5cdFx0QEluamVjdChSRVFVRVNUKVxuXHRcdHJlcXVlc3Q6IENoYW5uZWxSZXF1ZXN0LFxuXG5cdFx0cHJpdmF0ZSBtZXRhU2VydmljZTogTWV0YVNlcnZpY2UsXG5cdFx0cHJpdmF0ZSByb2xlU2VydmljZTogUm9sZVNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBub3RlRW50aXR5U2VydmljZTogTm90ZUVudGl0eVNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBub3RlU3RyZWFtaW5nSGlkaW5nU2VydmljZTogTm90ZVN0cmVhbWluZ0hpZGluZ1NlcnZpY2UsXG5cdCkge1xuXHRcdHN1cGVyKHJlcXVlc3QpO1xuXHRcdC8vdGhpcy5vbk5vdGUgPSB0aGlzLm9uTm90ZS5iaW5kKHRoaXMpO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyBpbml0KHBhcmFtczogSnNvbk9iamVjdCkge1xuXHRcdGNvbnN0IHBvbGljaWVzID0gYXdhaXQgdGhpcy5yb2xlU2VydmljZS5nZXRVc2VyUG9saWNpZXModGhpcy51c2VyID8gdGhpcy51c2VyLmlkIDogbnVsbCk7XG5cdFx0aWYgKCFwb2xpY2llcy5ndGxBdmFpbGFibGUpIHJldHVybjtcblxuXHRcdHRoaXMud2l0aFJlbm90ZXMgPSAhIShwYXJhbXMud2l0aFJlbm90ZXMgPz8gdHJ1ZSk7XG5cdFx0dGhpcy53aXRoRmlsZXMgPSAhIShwYXJhbXMud2l0aEZpbGVzID8/IGZhbHNlKTtcblxuXHRcdC8vIFN1YnNjcmliZSBldmVudHNcblx0XHR0aGlzLnN1YnNjcmliZXIub24oJ25vdGVzU3RyZWFtJywgdGhpcy5vbk5vdGUpO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHByaXZhdGUgYXN5bmMgb25Ob3RlKG5vdGU6IFBhY2tlZDwnTm90ZSc+KSB7XG5cdFx0aWYgKHRoaXMud2l0aEZpbGVzICYmIChub3RlLmZpbGVJZHMgPT0gbnVsbCB8fCBub3RlLmZpbGVJZHMubGVuZ3RoID09PSAwKSkgcmV0dXJuO1xuXG5cdFx0aWYgKG5vdGUudmlzaWJpbGl0eSAhPT0gJ3B1YmxpYycpIHJldHVybjtcblx0XHRpZiAobm90ZS5jaGFubmVsSWQgIT0gbnVsbCkgcmV0dXJuO1xuXHRcdGlmIChub3RlLnVzZXIucmVxdWlyZVNpZ25pblRvVmlld0NvbnRlbnRzICYmIHRoaXMudXNlciA9PSBudWxsKSByZXR1cm47XG5cdFx0aWYgKG5vdGUucmVub3RlICYmIG5vdGUucmVub3RlLnVzZXIucmVxdWlyZVNpZ25pblRvVmlld0NvbnRlbnRzICYmIHRoaXMudXNlciA9PSBudWxsKSByZXR1cm47XG5cdFx0aWYgKG5vdGUucmVwbHkgJiYgbm90ZS5yZXBseS51c2VyLnJlcXVpcmVTaWduaW5Ub1ZpZXdDb250ZW50cyAmJiB0aGlzLnVzZXIgPT0gbnVsbCkgcmV0dXJuO1xuXG5cdFx0aWYgKGlzUmVub3RlUGFja2VkKG5vdGUpICYmICFpc1F1b3RlUGFja2VkKG5vdGUpICYmICF0aGlzLndpdGhSZW5vdGVzKSByZXR1cm47XG5cblx0XHRpZiAodGhpcy5pc05vdGVNdXRlZE9yQmxvY2tlZChub3RlKSkgcmV0dXJuO1xuXG5cdFx0Y29uc3QgZmlsdGVyZWQgPSBhd2FpdCB0aGlzLm5vdGVTdHJlYW1pbmdIaWRpbmdTZXJ2aWNlLmZpbHRlcihub3RlLCB0aGlzLnVzZXI/LmlkID8/IG51bGwpO1xuXHRcdGlmICghZmlsdGVyZWQpIHJldHVybjtcblx0XHQvLyBlc2xpbnQtZGlzYWJsZS1uZXh0LWxpbmUgbm8tcGFyYW0tcmVhc3NpZ24gLS0g44GT44KM5Lul6ZmN5YWD44GuIE5vdGUg44Kq44OW44K444Kn44Kv44OI44Gv6KaL44Gm44Gv44GE44GR44Gq44GE44Gu44Gn44CB44GE44Gj44Gd5YaN5Luj5YWl44GX44Gf5pa544GM5a6J5YWoXG5cdFx0bm90ZSA9IGZpbHRlcmVkO1xuXG5cdFx0aWYgKHRoaXMudXNlcikge1xuXHRcdFx0aWYgKGlzUmVub3RlUGFja2VkKG5vdGUpICYmICFpc1F1b3RlUGFja2VkKG5vdGUpKSB7XG5cdFx0XHRcdGlmIChub3RlLnJlbm90ZSAmJiBPYmplY3Qua2V5cyhub3RlLnJlbm90ZS5yZWFjdGlvbnMpLmxlbmd0aCA+IDApIHtcblx0XHRcdFx0XHRjb25zdCBteVJlbm90ZVJlYWN0aW9uID0gYXdhaXQgdGhpcy5ub3RlRW50aXR5U2VydmljZS5wb3B1bGF0ZU15UmVhY3Rpb24obm90ZS5yZW5vdGUsIHRoaXMudXNlci5pZCk7XG5cdFx0XHRcdFx0bm90ZS5yZW5vdGUubXlSZWFjdGlvbiA9IG15UmVub3RlUmVhY3Rpb247XG5cdFx0XHRcdH1cblx0XHRcdH1cblx0XHR9XG5cblx0XHR0aGlzLnNlbmQoJ25vdGUnLCBub3RlKTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgZGlzcG9zZSgpIHtcblx0XHQvLyBVbnN1YnNjcmliZSBldmVudHNcblx0XHR0aGlzLnN1YnNjcmliZXIub2ZmKCdub3Rlc1N0cmVhbScsIHRoaXMub25Ob3RlKTtcblx0fVxufVxuIl0sIm5hbWVzIjpbIkluamVjdCIsIkluamVjdGFibGUiLCJTY29wZSIsIk1ldGFTZXJ2aWNlIiwiTm90ZUVudGl0eVNlcnZpY2UiLCJOb3RlU3RyZWFtaW5nSGlkaW5nU2VydmljZSIsImJpbmRUaGlzIiwiUm9sZVNlcnZpY2UiLCJpc1Jlbm90ZVBhY2tlZCIsImlzUXVvdGVQYWNrZWQiLCJDaGFubmVsIiwiUkVRVUVTVCIsIkdsb2JhbFRpbWVsaW5lQ2hhbm5lbCIsImNoTmFtZSIsInNob3VsZFNoYXJlIiwicmVxdWlyZUNyZWRlbnRpYWwiLCJ3aXRoUmVub3RlcyIsIndpdGhGaWxlcyIsInJlcXVlc3QiLCJtZXRhU2VydmljZSIsInJvbGVTZXJ2aWNlIiwibm90ZUVudGl0eVNlcnZpY2UiLCJub3RlU3RyZWFtaW5nSGlkaW5nU2VydmljZSIsImluaXQiLCJwYXJhbXMiLCJwb2xpY2llcyIsImdldFVzZXJQb2xpY2llcyIsInVzZXIiLCJpZCIsImd0bEF2YWlsYWJsZSIsInN1YnNjcmliZXIiLCJvbiIsIm9uTm90ZSIsIm5vdGUiLCJmaWxlSWRzIiwibGVuZ3RoIiwidmlzaWJpbGl0eSIsImNoYW5uZWxJZCIsInJlcXVpcmVTaWduaW5Ub1ZpZXdDb250ZW50cyIsInJlbm90ZSIsInJlcGx5IiwiaXNOb3RlTXV0ZWRPckJsb2NrZWQiLCJmaWx0ZXJlZCIsImZpbHRlciIsIk9iamVjdCIsImtleXMiLCJyZWFjdGlvbnMiLCJteVJlbm90ZVJlYWN0aW9uIiwicG9wdWxhdGVNeVJlYWN0aW9uIiwibXlSZWFjdGlvbiIsInNlbmQiLCJkaXNwb3NlIiwib2ZmIiwic2NvcGUiLCJUUkFOU0lFTlQiXSwibWFwcGluZ3MiOiI7Ozs7Ozs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBU0EsTUFBTSxFQUFFQyxVQUFVLEVBQUVDLEtBQUssUUFBUSxpQkFBaUI7QUFFM0QsU0FBU0MsV0FBVyxRQUFRLGtDQUF3QjtBQUNwRCxTQUFTQyxpQkFBaUIsUUFBUSxpREFBdUM7QUFDekUsU0FBU0MsMEJBQTBCLFFBQVEsbUNBQW1DO0FBQzlFLFNBQVNDLFFBQVEsUUFBUSw0QkFBa0I7QUFDM0MsU0FBU0MsV0FBVyxRQUFRLGtDQUF3QjtBQUNwRCxTQUFTQyxjQUFjLEVBQUVDLGFBQWEsUUFBUSxnQ0FBc0I7QUFFcEUsT0FBT0MsYUFBc0MsZ0JBQWdCO0FBQzdELFNBQVNDLE9BQU8sUUFBUSxlQUFlO0FBR3ZDLE9BQU8sTUFBTUMsOEJBQThCRjs7Ozs7SUFDMUJHLFNBQVMsaUJBQWlCO0lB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