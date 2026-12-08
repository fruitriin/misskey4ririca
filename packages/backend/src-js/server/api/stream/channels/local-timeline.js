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
import { isQuotePacked, isRenotePacked } from "../../../../misc/is-renote.js";
import Channel from "../channel.js";
import { REQUEST } from "@nestjs/core";
export class LocalTimelineChannel extends Channel {
    metaService;
    roleService;
    noteEntityService;
    noteStreamingHidingService;
    chName = 'localTimeline';
    static shouldShare = false;
    static requireCredential = false;
    withRenotes;
    withReplies;
    withFiles;
    constructor(request, metaService, roleService, noteEntityService, noteStreamingHidingService){
        super(request), this.metaService = metaService, this.roleService = roleService, this.noteEntityService = noteEntityService, this.noteStreamingHidingService = noteStreamingHidingService;
    //this.onNote = this.onNote.bind(this);
    }
    async init(params) {
        const policies = await this.roleService.getUserPolicies(this.user ? this.user.id : null);
        if (!policies.ltlAvailable) return;
        this.withRenotes = !!(params.withRenotes ?? true);
        this.withReplies = !!(params.withReplies ?? false);
        this.withFiles = !!(params.withFiles ?? false);
        // Subscribe events
        this.subscriber.on('notesStream', this.onNote);
    }
    async onNote(note) {
        if (this.withFiles && (note.fileIds == null || note.fileIds.length === 0)) return;
        if (note.user.host !== null) return;
        if (note.visibility !== 'public') return;
        if (note.channelId != null) return;
        if (note.user.requireSigninToViewContents && this.user == null) return;
        if (note.renote && note.renote.user.requireSigninToViewContents && this.user == null) return;
        if (note.reply && note.reply.user.requireSigninToViewContents && this.user == null) return;
        // 関係ない返信は除外
        if (note.reply && this.user && !this.following[note.userId]?.withReplies && !this.withReplies) {
            const reply = note.reply;
            // 「チャンネル接続主への返信」でもなければ、「チャンネル接続主が行った返信」でもなければ、「投稿者の投稿者自身への返信」でもない場合
            if (reply.userId !== this.user.id && note.userId !== this.user.id && reply.userId !== note.userId) return;
        }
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
], LocalTimelineChannel.prototype, "init", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof Packed === "undefined" ? Object : Packed
    ]),
    _ts_metadata("design:returntype", Promise)
], LocalTimelineChannel.prototype, "onNote", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", []),
    _ts_metadata("design:returntype", void 0)
], LocalTimelineChannel.prototype, "dispose", null);
LocalTimelineChannel = _ts_decorate([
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
], LocalTimelineChannel);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL3N0cmVhbS9jaGFubmVscy9sb2NhbC10aW1lbGluZS50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0LCBJbmplY3RhYmxlLCBTY29wZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB0eXBlIHsgUGFja2VkIH0gZnJvbSAnQC9taXNjL2pzb24tc2NoZW1hLmpzJztcbmltcG9ydCB7IE1ldGFTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL01ldGFTZXJ2aWNlLmpzJztcbmltcG9ydCB7IE5vdGVFbnRpdHlTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL2VudGl0aWVzL05vdGVFbnRpdHlTZXJ2aWNlLmpzJztcbmltcG9ydCB7IE5vdGVTdHJlYW1pbmdIaWRpbmdTZXJ2aWNlIH0gZnJvbSAnLi4vTm90ZVN0cmVhbWluZ0hpZGluZ1NlcnZpY2UuanMnO1xuaW1wb3J0IHsgYmluZFRoaXMgfSBmcm9tICdAL2RlY29yYXRvcnMuanMnO1xuaW1wb3J0IHsgUm9sZVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvUm9sZVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgaXNRdW90ZVBhY2tlZCwgaXNSZW5vdGVQYWNrZWQgfSBmcm9tICdAL21pc2MvaXMtcmVub3RlLmpzJztcbmltcG9ydCB0eXBlIHsgSnNvbk9iamVjdCB9IGZyb20gJ0AvbWlzYy9qc29uLXZhbHVlLmpzJztcbmltcG9ydCBDaGFubmVsLCB7IHR5cGUgQ2hhbm5lbFJlcXVlc3QgfSBmcm9tICcuLi9jaGFubmVsLmpzJztcbmltcG9ydCB7IFJFUVVFU1QgfSBmcm9tICdAbmVzdGpzL2NvcmUnO1xuXG5ASW5qZWN0YWJsZSh7IHNjb3BlOiBTY29wZS5UUkFOU0lFTlQgfSlcbmV4cG9ydCBjbGFzcyBMb2NhbFRpbWVsaW5lQ2hhbm5lbCBleHRlbmRzIENoYW5uZWwge1xuXHRwdWJsaWMgcmVhZG9ubHkgY2hOYW1lID0gJ2xvY2FsVGltZWxpbmUnO1xuXHRwdWJsaWMgc3RhdGljIHNob3VsZFNoYXJlID0gZmFsc2UgYXMgY29uc3Q7XG5cdHB1YmxpYyBzdGF0aWMgcmVxdWlyZUNyZWRlbnRpYWwgPSBmYWxzZSBhcyBjb25zdDtcblx0cHJpdmF0ZSB3aXRoUmVub3RlczogYm9vbGVhbjtcblx0cHJpdmF0ZSB3aXRoUmVwbGllczogYm9vbGVhbjtcblx0cHJpdmF0ZSB3aXRoRmlsZXM6IGJvb2xlYW47XG5cblx0Y29uc3RydWN0b3IoXG5cdFx0QEluamVjdChSRVFVRVNUKVxuXHRcdHJlcXVlc3Q6IENoYW5uZWxSZXF1ZXN0LFxuXG5cdFx0cHJpdmF0ZSBtZXRhU2VydmljZTogTWV0YVNlcnZpY2UsXG5cdFx0cHJpdmF0ZSByb2xlU2VydmljZTogUm9sZVNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBub3RlRW50aXR5U2VydmljZTogTm90ZUVudGl0eVNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBub3RlU3RyZWFtaW5nSGlkaW5nU2VydmljZTogTm90ZVN0cmVhbWluZ0hpZGluZ1NlcnZpY2UsXG5cdCkge1xuXHRcdHN1cGVyKHJlcXVlc3QpO1xuXHRcdC8vdGhpcy5vbk5vdGUgPSB0aGlzLm9uTm90ZS5iaW5kKHRoaXMpO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyBpbml0KHBhcmFtczogSnNvbk9iamVjdCkge1xuXHRcdGNvbnN0IHBvbGljaWVzID0gYXdhaXQgdGhpcy5yb2xlU2VydmljZS5nZXRVc2VyUG9saWNpZXModGhpcy51c2VyID8gdGhpcy51c2VyLmlkIDogbnVsbCk7XG5cdFx0aWYgKCFwb2xpY2llcy5sdGxBdmFpbGFibGUpIHJldHVybjtcblxuXHRcdHRoaXMud2l0aFJlbm90ZXMgPSAhIShwYXJhbXMud2l0aFJlbm90ZXMgPz8gdHJ1ZSk7XG5cdFx0dGhpcy53aXRoUmVwbGllcyA9ICEhKHBhcmFtcy53aXRoUmVwbGllcyA/PyBmYWxzZSk7XG5cdFx0dGhpcy53aXRoRmlsZXMgPSAhIShwYXJhbXMud2l0aEZpbGVzID8/IGZhbHNlKTtcblxuXHRcdC8vIFN1YnNjcmliZSBldmVudHNcblx0XHR0aGlzLnN1YnNjcmliZXIub24oJ25vdGVzU3RyZWFtJywgdGhpcy5vbk5vdGUpO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHByaXZhdGUgYXN5bmMgb25Ob3RlKG5vdGU6IFBhY2tlZDwnTm90ZSc+KSB7XG5cdFx0aWYgKHRoaXMud2l0aEZpbGVzICYmIChub3RlLmZpbGVJZHMgPT0gbnVsbCB8fCBub3RlLmZpbGVJZHMubGVuZ3RoID09PSAwKSkgcmV0dXJuO1xuXG5cdFx0aWYgKG5vdGUudXNlci5ob3N0ICE9PSBudWxsKSByZXR1cm47XG5cdFx0aWYgKG5vdGUudmlzaWJpbGl0eSAhPT0gJ3B1YmxpYycpIHJldHVybjtcblx0XHRpZiAobm90ZS5jaGFubmVsSWQgIT0gbnVsbCkgcmV0dXJuO1xuXHRcdGlmIChub3RlLnVzZXIucmVxdWlyZVNpZ25pblRvVmlld0NvbnRlbnRzICYmIHRoaXMudXNlciA9PSBudWxsKSByZXR1cm47XG5cdFx0aWYgKG5vdGUucmVub3RlICYmIG5vdGUucmVub3RlLnVzZXIucmVxdWlyZVNpZ25pblRvVmlld0NvbnRlbnRzICYmIHRoaXMudXNlciA9PSBudWxsKSByZXR1cm47XG5cdFx0aWYgKG5vdGUucmVwbHkgJiYgbm90ZS5yZXBseS51c2VyLnJlcXVpcmVTaWduaW5Ub1ZpZXdDb250ZW50cyAmJiB0aGlzLnVzZXIgPT0gbnVsbCkgcmV0dXJuO1xuXG5cdFx0Ly8g6Zai5L+C44Gq44GE6L+U5L+h44Gv6Zmk5aSWXG5cdFx0aWYgKG5vdGUucmVwbHkgJiYgdGhpcy51c2VyICYmICF0aGlzLmZvbGxvd2luZ1tub3RlLnVzZXJJZF0/LndpdGhSZXBsaWVzICYmICF0aGlzLndpdGhSZXBsaWVzKSB7XG5cdFx0XHRjb25zdCByZXBseSA9IG5vdGUucmVwbHk7XG5cdFx0XHQvLyDjgIzjg4Hjg6Pjg7Pjg43jg6vmjqXntprkuLvjgbjjga7ov5Tkv6HjgI3jgafjgoLjgarjgZHjgozjgbDjgIHjgIzjg4Hjg6Pjg7Pjg43jg6vmjqXntprkuLvjgYzooYzjgaPjgZ/ov5Tkv6HjgI3jgafjgoLjgarjgZHjgozjgbDjgIHjgIzmipXnqL/ogIXjga7mipXnqL/ogIXoh6rouqvjgbjjga7ov5Tkv6HjgI3jgafjgoLjgarjgYTloLTlkIhcblx0XHRcdGlmIChyZXBseS51c2VySWQgIT09IHRoaXMudXNlci5pZCAmJiBub3RlLnVzZXJJZCAhPT0gdGhpcy51c2VyLmlkICYmIHJlcGx5LnVzZXJJZCAhPT0gbm90ZS51c2VySWQpIHJldHVybjtcblx0XHR9XG5cblx0XHRpZiAoaXNSZW5vdGVQYWNrZWQobm90ZSkgJiYgIWlzUXVvdGVQYWNrZWQobm90ZSkgJiYgIXRoaXMud2l0aFJlbm90ZXMpIHJldHVybjtcblxuXHRcdGlmICh0aGlzLmlzTm90ZU11dGVkT3JCbG9ja2VkKG5vdGUpKSByZXR1cm47XG5cblx0XHRjb25zdCBmaWx0ZXJlZCA9IGF3YWl0IHRoaXMubm90ZVN0cmVhbWluZ0hpZGluZ1NlcnZpY2UuZmlsdGVyKG5vdGUsIHRoaXMudXNlcj8uaWQgPz8gbnVsbCk7XG5cdFx0aWYgKCFmaWx0ZXJlZCkgcmV0dXJuO1xuXHRcdC8vIGVzbGludC1kaXNhYmxlLW5leHQtbGluZSBuby1wYXJhbS1yZWFzc2lnbiAtLSDjgZPjgozku6XpmY3lhYPjga4gTm90ZSDjgqrjg5bjgrjjgqfjgq/jg4jjga/opovjgabjga/jgYTjgZHjgarjgYTjga7jgafjgIHjgYTjgaPjgZ3lho3ku6PlhaXjgZfjgZ/mlrnjgYzlronlhahcblx0XHRub3RlID0gZmlsdGVyZWQ7XG5cblx0XHRpZiAodGhpcy51c2VyKSB7XG5cdFx0XHRpZiAoaXNSZW5vdGVQYWNrZWQobm90ZSkgJiYgIWlzUXVvdGVQYWNrZWQobm90ZSkpIHtcblx0XHRcdFx0aWYgKG5vdGUucmVub3RlICYmIE9iamVjdC5rZXlzKG5vdGUucmVub3RlLnJlYWN0aW9ucykubGVuZ3RoID4gMCkge1xuXHRcdFx0XHRcdGNvbnN0IG15UmVub3RlUmVhY3Rpb24gPSBhd2FpdCB0aGlzLm5vdGVFbnRpdHlTZXJ2aWNlLnBvcHVsYXRlTXlSZWFjdGlvbihub3RlLnJlbm90ZSwgdGhpcy51c2VyLmlkKTtcblx0XHRcdFx0XHRub3RlLnJlbm90ZS5teVJlYWN0aW9uID0gbXlSZW5vdGVSZWFjdGlvbjtcblx0XHRcdFx0fVxuXHRcdFx0fVxuXHRcdH1cblxuXHRcdHRoaXMuc2VuZCgnbm90ZScsIG5vdGUpO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBkaXNwb3NlKCkge1xuXHRcdC8vIFVuc3Vic2NyaWJlIGV2ZW50c1xuXHRcdHRoaXMuc3Vic2NyaWJlci5vZmYoJ25vdGVzU3RyZWFtJywgdGhpcy5vbk5vdGUpO1xuXHR9XG59XG4iXSwibmFtZXMiOlsiSW5qZWN0IiwiSW5qZWN0YWJsZSIsIlNjb3BlIiwiTWV0YVNlcnZpY2UiLCJOb3RlRW50aXR5U2VydmljZSIsIk5vdGVTdHJlYW1pbmdIaWRpbmdTZXJ2aWNlIiwiYmluZFRoaXMiLCJSb2xlU2VydmljZSIsImlzUXVvdGVQYWNrZWQiLCJpc1Jlbm90ZVBhY2tlZCIsIkNoYW5uZWwiLCJSRVFVRVNUIiwiTG9jYWxUaW1lbGluZUNoYW5uZWwiLCJjaE5hbWUiLCJzaG91bGRTaGFyZSIsInJlcXVpcmVDcmVkZW50aWFsIiwid2l0aFJlbm90ZXMiLCJ3aXRoUmVwbGllcyIsIndpdGhGaWxlcyIsInJlcXVlc3QiLCJtZXRhU2VydmljZSIsInJvbGVTZXJ2aWNlIiwibm90ZUVudGl0eVNlcnZpY2UiLCJub3RlU3RyZWFtaW5nSGlkaW5nU2VydmljZSIsImluaXQiLCJwYXJhbXMiLCJwb2xpY2llcyIsImdldFVzZXJQb2xpY2llcyIsInVzZXIiLCJpZCIsImx0bEF2YWlsYWJsZSIsInN1YnNjcmliZXIiLCJvbiIsIm9uTm90ZSIsIm5vdGUiLCJmaWxlSWRzIiwibGVuZ3RoIiwiaG9zdCIsInZpc2liaWxpdHkiLCJjaGFubmVsSWQiLCJyZXF1aXJlU2lnbmluVG9WaWV3Q29udGVudHMiLCJyZW5vdGUiLCJyZXBseSIsImZvbGxvd2luZyIsInVzZXJJZCIsImlzTm90ZU11dGVkT3JCbG9ja2VkIiwiZmlsdGVyZWQiLCJmaWx0ZXIiLCJPYmplY3QiLCJrZXlzIiwicmVhY3Rpb25zIiwibXlSZW5vdGVSZWFjdGlvbiIsInBvcHVsYXRlTXlSZWFjdGlvbiIsIm15UmVhY3Rpb24iLCJzZW5kIiwiZGlzcG9zZSIsIm9mZiIsInNjb3BlIiwiVFJBTlNJRU5UIl0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLE1BQU0sRUFBRUMsVUFBVSxFQUFFQyxLQUFLLFFBQVEsaUJBQWlCO0FBRTNELFNBQVNDLFdBQVcsUUFBUSxrQ0FBd0I7QUFDcEQsU0FBU0MsaUJBQWlCLFFBQVEsaURBQXVDO0FBQ3pFLFNBQVNDLDBCQUEwQixRQUFRLG1DQUFtQztBQUM5RSxTQUFTQyxRQUFRLFFBQVEsNEJBQWtCO0FBQzNDLFNBQVNDLFdBQVcsUUFBUSxrQ0FBd0I7QUFDcEQsU0FBU0MsYUFBYSxFQUFFQyxjQUFjLFFBQVEsZ0NBQXNCO0FBRXBFLE9BQU9DLGFBQXNDLGdCQUFnQjtBQUM3RCxTQUFTQyxPQUFPLFFBQVEsZUFBZTtBQUd2QyxPQUFPLE1BQU1DLDZCQUE2QkY7Ozs7O0lBQ3pCRyxTQUFTLGdCQUFnQjtJQUN6QyxPQUFjQyxjQUFjLE1BQWU7SUFDM0MsT0FBY0Msb0JBQW9CLE1BQWU7SUFDekNDLFlBQXFCO0lBQ3JCQyxZQUFxQjtJQUNyQkMsVUFBbUI7SUFFM0IsWUFDQyxBQUNBQyxPQUF1QixFQUV2QixBQUFRQyxXQUF3QixFQUNoQyxBQUFRQyxXQUF3QixFQUNoQyxBQUFRQyxpQkFBb0MsRUFDNUMsQUFBUUMsMEJBQXNELENBQzdEO1FBQ0QsS0FBSyxDQUFDSixlQUxFQyxjQUFBQSxrQkFDQUMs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