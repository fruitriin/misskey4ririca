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
import { normalizeForSearch } from "../../../../misc/normalize-for-search.js";
import { NoteEntityService } from "../../../../core/entities/NoteEntityService.js";
import { NoteStreamingHidingService } from "../NoteStreamingHidingService.js";
import { bindThis } from "../../../../decorators.js";
import { isRenotePacked, isQuotePacked } from "../../../../misc/is-renote.js";
import Channel from "../channel.js";
import { REQUEST } from "@nestjs/core";
export class HashtagChannel extends Channel {
    noteEntityService;
    noteStreamingHidingService;
    chName = 'hashtag';
    static shouldShare = false;
    static requireCredential = false;
    q;
    constructor(request, noteEntityService, noteStreamingHidingService){
        super(request), this.noteEntityService = noteEntityService, this.noteStreamingHidingService = noteStreamingHidingService;
    //this.onNote = this.onNote.bind(this);
    }
    async init(params) {
        if (!Array.isArray(params.q)) return false;
        if (!params.q.every((x)=>Array.isArray(x) && x.length >= 1 && x.every((y)=>typeof y === 'string'))) return false;
        this.q = params.q;
        // Subscribe stream
        this.subscriber.on('notesStream', this.onNote);
        return true;
    }
    async onNote(note) {
        const noteTags = note.tags ? note.tags.map((t)=>t.toLowerCase()) : [];
        const matched = this.q.some((tags)=>tags.every((tag)=>noteTags.includes(normalizeForSearch(tag))));
        if (!matched) return;
        if (!this.isNoteVisibleForMe(note)) return;
        if (note.user.requireSigninToViewContents && this.user == null) return;
        if (note.renote && note.renote.user.requireSigninToViewContents && this.user == null) return;
        if (note.reply && note.reply.user.requireSigninToViewContents && this.user == null) return;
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
], HashtagChannel.prototype, "init", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof Packed === "undefined" ? Object : Packed
    ]),
    _ts_metadata("design:returntype", Promise)
], HashtagChannel.prototype, "onNote", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", []),
    _ts_metadata("design:returntype", void 0)
], HashtagChannel.prototype, "dispose", null);
HashtagChannel = _ts_decorate([
    Injectable({
        scope: Scope.TRANSIENT
    }),
    _ts_param(0, Inject(REQUEST)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof ChannelRequest === "undefined" ? Object : ChannelRequest,
        typeof NoteEntityService === "undefined" ? Object : NoteEntityService,
        typeof NoteStreamingHidingService === "undefined" ? Object : NoteStreamingHidingService
    ])
], HashtagChannel);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL3N0cmVhbS9jaGFubmVscy9oYXNodGFnLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBJbmplY3QsIEluamVjdGFibGUsIFNjb3BlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHsgbm9ybWFsaXplRm9yU2VhcmNoIH0gZnJvbSAnQC9taXNjL25vcm1hbGl6ZS1mb3Itc2VhcmNoLmpzJztcbmltcG9ydCB0eXBlIHsgUGFja2VkIH0gZnJvbSAnQC9taXNjL2pzb24tc2NoZW1hLmpzJztcbmltcG9ydCB7IE5vdGVFbnRpdHlTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL2VudGl0aWVzL05vdGVFbnRpdHlTZXJ2aWNlLmpzJztcbmltcG9ydCB7IE5vdGVTdHJlYW1pbmdIaWRpbmdTZXJ2aWNlIH0gZnJvbSAnLi4vTm90ZVN0cmVhbWluZ0hpZGluZ1NlcnZpY2UuanMnO1xuaW1wb3J0IHsgYmluZFRoaXMgfSBmcm9tICdAL2RlY29yYXRvcnMuanMnO1xuaW1wb3J0IHsgaXNSZW5vdGVQYWNrZWQsIGlzUXVvdGVQYWNrZWQgfSBmcm9tICdAL21pc2MvaXMtcmVub3RlLmpzJztcbmltcG9ydCB0eXBlIHsgSnNvbk9iamVjdCB9IGZyb20gJ0AvbWlzYy9qc29uLXZhbHVlLmpzJztcbmltcG9ydCBDaGFubmVsLCB7IHR5cGUgQ2hhbm5lbFJlcXVlc3QgfSBmcm9tICcuLi9jaGFubmVsLmpzJztcbmltcG9ydCB7IFJFUVVFU1QgfSBmcm9tICdAbmVzdGpzL2NvcmUnO1xuQEluamVjdGFibGUoeyBzY29wZTogU2NvcGUuVFJBTlNJRU5UIH0pXG5leHBvcnQgY2xhc3MgSGFzaHRhZ0NoYW5uZWwgZXh0ZW5kcyBDaGFubmVsIHtcblx0cHVibGljIHJlYWRvbmx5IGNoTmFtZSA9ICdoYXNodGFnJztcblx0cHVibGljIHN0YXRpYyBzaG91bGRTaGFyZSA9IGZhbHNlO1xuXHRwdWJsaWMgc3RhdGljIHJlcXVpcmVDcmVkZW50aWFsID0gZmFsc2UgYXMgY29uc3Q7XG5cdHByaXZhdGUgcTogc3RyaW5nW11bXTtcblxuXHRjb25zdHJ1Y3Rvcihcblx0XHRASW5qZWN0KFJFUVVFU1QpXG5cdFx0cmVxdWVzdDogQ2hhbm5lbFJlcXVlc3QsXG5cblx0XHRwcml2YXRlIG5vdGVFbnRpdHlTZXJ2aWNlOiBOb3RlRW50aXR5U2VydmljZSxcblx0XHRwcml2YXRlIG5vdGVTdHJlYW1pbmdIaWRpbmdTZXJ2aWNlOiBOb3RlU3RyZWFtaW5nSGlkaW5nU2VydmljZSxcblx0KSB7XG5cdFx0c3VwZXIocmVxdWVzdCk7XG5cdFx0Ly90aGlzLm9uTm90ZSA9IHRoaXMub25Ob3RlLmJpbmQodGhpcyk7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIGluaXQocGFyYW1zOiBKc29uT2JqZWN0KTogUHJvbWlzZTxib29sZWFuPiB7XG5cdFx0aWYgKCFBcnJheS5pc0FycmF5KHBhcmFtcy5xKSkgcmV0dXJuIGZhbHNlO1xuXHRcdGlmICghcGFyYW1zLnEuZXZlcnkoKHgpOiB4IGlzIHN0cmluZ1tdID0+IChcblx0XHRcdEFycmF5LmlzQXJyYXkoeCkgJiZcblx0XHRcdHgubGVuZ3RoID49IDEgJiZcblx0XHRcdHguZXZlcnkoeSA9PiB0eXBlb2YgeSA9PT0gJ3N0cmluZycpXG5cdFx0KSkpIHJldHVybiBmYWxzZTtcblx0XHR0aGlzLnEgPSBwYXJhbXMucTtcblxuXHRcdC8vIFN1YnNjcmliZSBzdHJlYW1cblx0XHR0aGlzLnN1YnNjcmliZXIub24oJ25vdGVzU3RyZWFtJywgdGhpcy5vbk5vdGUpO1xuXG5cdFx0cmV0dXJuIHRydWU7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHJpdmF0ZSBhc3luYyBvbk5vdGUobm90ZTogUGFja2VkPCdOb3RlJz4pIHtcblx0XHRjb25zdCBub3RlVGFncyA9IG5vdGUudGFncyA/IG5vdGUudGFncy5tYXAoKHQ6IHN0cmluZykgPT4gdC50b0xvd2VyQ2FzZSgpKSA6IFtdO1xuXHRcdGNvbnN0IG1hdGNoZWQgPSB0aGlzLnEuc29tZSh0YWdzID0+IHRhZ3MuZXZlcnkodGFnID0+IG5vdGVUYWdzLmluY2x1ZGVzKG5vcm1hbGl6ZUZvclNlYXJjaCh0YWcpKSkpO1xuXHRcdGlmICghbWF0Y2hlZCkgcmV0dXJuO1xuXG5cdFx0aWYgKCF0aGlzLmlzTm90ZVZpc2libGVGb3JNZShub3RlKSkgcmV0dXJuO1xuXHRcdGlmIChub3RlLnVzZXIucmVxdWlyZVNpZ25pblRvVmlld0NvbnRlbnRzICYmIHRoaXMudXNlciA9PSBudWxsKSByZXR1cm47XG5cdFx0aWYgKG5vdGUucmVub3RlICYmIG5vdGUucmVub3RlLnVzZXIucmVxdWlyZVNpZ25pblRvVmlld0NvbnRlbnRzICYmIHRoaXMudXNlciA9PSBudWxsKSByZXR1cm47XG5cdFx0aWYgKG5vdGUucmVwbHkgJiYgbm90ZS5yZXBseS51c2VyLnJlcXVpcmVTaWduaW5Ub1ZpZXdDb250ZW50cyAmJiB0aGlzLnVzZXIgPT0gbnVsbCkgcmV0dXJuO1xuXHRcdGlmICh0aGlzLmlzTm90ZU11dGVkT3JCbG9ja2VkKG5vdGUpKSByZXR1cm47XG5cblx0XHRjb25zdCBmaWx0ZXJlZCA9IGF3YWl0IHRoaXMubm90ZVN0cmVhbWluZ0hpZGluZ1NlcnZpY2UuZmlsdGVyKG5vdGUsIHRoaXMudXNlcj8uaWQgPz8gbnVsbCk7XG5cdFx0aWYgKCFmaWx0ZXJlZCkgcmV0dXJuO1xuXHRcdC8vIGVzbGludC1kaXNhYmxlLW5leHQtbGluZSBuby1wYXJhbS1yZWFzc2lnbiAtLSDjgZPjgozku6XpmY3lhYPjga4gTm90ZSDjgqrjg5bjgrjjgqfjgq/jg4jjga/opovjgabjga/jgYTjgZHjgarjgYTjga7jgafjgIHjgYTjgaPjgZ3lho3ku6PlhaXjgZfjgZ/mlrnjgYzlronlhahcblx0XHRub3RlID0gZmlsdGVyZWQ7XG5cblx0XHRpZiAodGhpcy51c2VyKSB7XG5cdFx0XHRpZiAoaXNSZW5vdGVQYWNrZWQobm90ZSkgJiYgIWlzUXVvdGVQYWNrZWQobm90ZSkpIHtcblx0XHRcdFx0aWYgKG5vdGUucmVub3RlICYmIE9iamVjdC5rZXlzKG5vdGUucmVub3RlLnJlYWN0aW9ucykubGVuZ3RoID4gMCkge1xuXHRcdFx0XHRcdGNvbnN0IG15UmVub3RlUmVhY3Rpb24gPSBhd2FpdCB0aGlzLm5vdGVFbnRpdHlTZXJ2aWNlLnBvcHVsYXRlTXlSZWFjdGlvbihub3RlLnJlbm90ZSwgdGhpcy51c2VyLmlkKTtcblx0XHRcdFx0XHRub3RlLnJlbm90ZS5teVJlYWN0aW9uID0gbXlSZW5vdGVSZWFjdGlvbjtcblx0XHRcdFx0fVxuXHRcdFx0fVxuXHRcdH1cblxuXHRcdHRoaXMuc2VuZCgnbm90ZScsIG5vdGUpO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBkaXNwb3NlKCkge1xuXHRcdC8vIFVuc3Vic2NyaWJlIGV2ZW50c1xuXHRcdHRoaXMuc3Vic2NyaWJlci5vZmYoJ25vdGVzU3RyZWFtJywgdGhpcy5vbk5vdGUpO1xuXHR9XG59XG4iXSwibmFtZXMiOlsiSW5qZWN0IiwiSW5qZWN0YWJsZSIsIlNjb3BlIiwibm9ybWFsaXplRm9yU2VhcmNoIiwiTm90ZUVudGl0eVNlcnZpY2UiLCJOb3RlU3RyZWFtaW5nSGlkaW5nU2VydmljZSIsImJpbmRUaGlzIiwiaXNSZW5vdGVQYWNrZWQiLCJpc1F1b3RlUGFja2VkIiwiQ2hhbm5lbCIsIlJFUVVFU1QiLCJIYXNodGFnQ2hhbm5lbCIsImNoTmFtZSIsInNob3VsZFNoYXJlIiwicmVxdWlyZUNyZWRlbnRpYWwiLCJxIiwicmVxdWVzdCIsIm5vdGVFbnRpdHlTZXJ2aWNlIiwibm90ZVN0cmVhbWluZ0hpZGluZ1NlcnZpY2UiLCJpbml0IiwicGFyYW1zIiwiQXJyYXkiLCJpc0FycmF5IiwiZXZlcnkiLCJ4IiwibGVuZ3RoIiwieSIsInN1YnNjcmliZXIiLCJvbiIsIm9uTm90ZSIsIm5vdGUiLCJub3RlVGFncyIsInRhZ3MiLCJtYXAiLCJ0IiwidG9Mb3dlckNhc2UiLCJtYXRjaGVkIiwic29tZSIsInRhZyIsImluY2x1ZGVzIiwiaXNOb3RlVmlzaWJsZUZvck1lIiwidXNlciIsInJlcXVpcmVTaWduaW5Ub1ZpZXdDb250ZW50cyIsInJlbm90ZSIsInJlcGx5IiwiaXNOb3RlTXV0ZWRPckJsb2NrZWQiLCJmaWx0ZXJlZCIsImZpbHRlciIsImlkIiwiT2JqZWN0Iiwia2V5cyIsInJlYWN0aW9ucyIsIm15UmVub3RlUmVhY3Rpb24iLCJwb3B1bGF0ZU15UmVhY3Rpb24iLCJteVJlYWN0aW9uIiwic2VuZCIsImRpc3Bvc2UiLCJvZmYiLCJzY29wZSIsIlRSQU5TSUVOVCJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxNQUFNLEVBQUVDLFVBQVUsRUFBRUMsS0FBSyxRQUFRLGlCQUFpQjtBQUMzRCxTQUFTQyxrQkFBa0IsUUFBUSwyQ0FBaUM7QUFFcEUsU0FBU0MsaUJBQWlCLFFBQVEsaURBQXVDO0FBQ3pFLFNBQVNDLDBCQUEwQixRQUFRLG1DQUFtQztBQUM5RSxTQUFTQyxRQUFRLFFBQVEsNEJBQWtCO0FBQzNDLFNBQVNDLGNBQWMsRUFBRUMsYUFBYSxRQUFRLGdDQUFzQjtBQUVwRSxPQUFPQyxhQUFzQyxnQkFBZ0I7QUFDN0QsU0FBU0MsT0FBTyxRQUFRLGVBQWU7QUFFdkMsT0FBTyxNQUFNQyx1QkFBdUJGOzs7SUFDbkJHLFNBQVMsVUFBVTtJQUNuQyxPQUFjQyxjQUFjLE1BQU07SUFDbEMsT0FBY0Msb0JBQW9CLE1BQWU7SUFDekNDLEVBQWM7SUFFdEIsWUFDQyxBQUNBQyxPQUF1QixFQUV2QixBQUFRQyxpQkFBb0MsRUFDNUMsQUFBUUMsMEJBQXNELENBQzdEO1FBQ0QsS0FBSyxDQUFDRixlQUhFQyxvQkFBQUEsd0JBQ0FDLDZCQUFBQTtJQUdSLHVDQUF1QztJQUN4QztJQUVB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