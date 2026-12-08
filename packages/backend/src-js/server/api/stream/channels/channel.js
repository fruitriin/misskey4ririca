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
import { NoteStreamingHidingService } from "../NoteStreamingHidingService.js";
import { bindThis } from "../../../../decorators.js";
import { isRenotePacked, isQuotePacked } from "../../../../misc/is-renote.js";
import { isInstanceMuted } from "../../../../misc/is-instance-muted.js";
import { isUserRelated } from "../../../../misc/is-user-related.js";
import Channel from "../channel.js";
import { REQUEST } from "@nestjs/core";
export class ChannelChannel extends Channel {
    noteEntityService;
    noteStreamingHidingService;
    chName = 'channel';
    static shouldShare = false;
    static requireCredential = false;
    channelId;
    constructor(request, noteEntityService, noteStreamingHidingService){
        super(request), this.noteEntityService = noteEntityService, this.noteStreamingHidingService = noteStreamingHidingService;
    //this.onNote = this.onNote.bind(this);
    }
    async init(params) {
        if (typeof params.channelId !== 'string') return;
        this.channelId = params.channelId;
        // Subscribe stream
        this.subscriber.on('notesStream', this.onNote);
    }
    async onNote(note) {
        if (note.channelId !== this.channelId) return;
        if (note.user.requireSigninToViewContents && this.user == null) return;
        if (note.renote && note.renote.user.requireSigninToViewContents && this.user == null) return;
        if (note.reply && note.reply.user.requireSigninToViewContents && this.user == null) return;
        if (!this.isNoteVisibleForMe(note)) return;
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
    /*
	 * ミュートとブロックされてるを処理する
	 */ isNoteMutedOrBlocked(note) {
        // 流れてきたNoteがインスタンスミュートしたインスタンスが関わる
        if (isInstanceMuted(note, new Set(this.userProfile?.mutedInstances ?? []))) return true;
        // 流れてきたNoteがミュートしているユーザーが関わる
        if (isUserRelated(note, this.userIdsWhoMeMuting)) return true;
        // 流れてきたNoteがブロックされているユーザーが関わる
        if (isUserRelated(note, this.userIdsWhoBlockingMe)) return true;
        // 流れてきたNoteがリノートをミュートしてるユーザが行ったもの
        if (isRenotePacked(note) && !isQuotePacked(note) && this.userIdsWhoMeMutingRenotes.has(note.user.id)) return true;
        // このソケットで見ているチャンネルがミュートされていたとしても、チャンネルを直接見ている以上は流すようにしたい
        // ただし、他のミュートしているチャンネルは流さないようにもしたい
        // ノート自体のチャンネルIDはonNoteでチェックしているので、ここではリノートのチャンネルIDをチェックする
        if (note.renote && note.renote.channelId !== this.channelId && note.renote.channelId && this.mutingChannels.has(note.renote.channelId)) {
            return true;
        }
        return false;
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
], ChannelChannel.prototype, "init", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof Packed === "undefined" ? Object : Packed
    ]),
    _ts_metadata("design:returntype", Promise)
], ChannelChannel.prototype, "onNote", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", []),
    _ts_metadata("design:returntype", void 0)
], ChannelChannel.prototype, "dispose", null);
ChannelChannel = _ts_decorate([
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
], ChannelChannel);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL3N0cmVhbS9jaGFubmVscy9jaGFubmVsLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBJbmplY3QsIEluamVjdGFibGUsIFNjb3BlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHR5cGUgeyBQYWNrZWQgfSBmcm9tICdAL21pc2MvanNvbi1zY2hlbWEuanMnO1xuaW1wb3J0IHsgTm90ZUVudGl0eVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvZW50aXRpZXMvTm90ZUVudGl0eVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgTm90ZVN0cmVhbWluZ0hpZGluZ1NlcnZpY2UgfSBmcm9tICcuLi9Ob3RlU3RyZWFtaW5nSGlkaW5nU2VydmljZS5qcyc7XG5pbXBvcnQgeyBiaW5kVGhpcyB9IGZyb20gJ0AvZGVjb3JhdG9ycy5qcyc7XG5pbXBvcnQgeyBpc1Jlbm90ZVBhY2tlZCwgaXNRdW90ZVBhY2tlZCB9IGZyb20gJ0AvbWlzYy9pcy1yZW5vdGUuanMnO1xuaW1wb3J0IHsgaXNJbnN0YW5jZU11dGVkIH0gZnJvbSAnQC9taXNjL2lzLWluc3RhbmNlLW11dGVkLmpzJztcbmltcG9ydCB7IGlzVXNlclJlbGF0ZWQgfSBmcm9tICdAL21pc2MvaXMtdXNlci1yZWxhdGVkLmpzJztcbmltcG9ydCB0eXBlIHsgSnNvbk9iamVjdCB9IGZyb20gJ0AvbWlzYy9qc29uLXZhbHVlLmpzJztcbmltcG9ydCBDaGFubmVsLCB7IHR5cGUgQ2hhbm5lbFJlcXVlc3QgfSBmcm9tICcuLi9jaGFubmVsLmpzJztcbmltcG9ydCB7IFJFUVVFU1QgfSBmcm9tICdAbmVzdGpzL2NvcmUnO1xuXG5ASW5qZWN0YWJsZSh7IHNjb3BlOiBTY29wZS5UUkFOU0lFTlQgfSlcbmV4cG9ydCBjbGFzcyBDaGFubmVsQ2hhbm5lbCBleHRlbmRzIENoYW5uZWwge1xuXHRwdWJsaWMgcmVhZG9ubHkgY2hOYW1lID0gJ2NoYW5uZWwnO1xuXHRwdWJsaWMgc3RhdGljIHNob3VsZFNoYXJlID0gZmFsc2U7XG5cdHB1YmxpYyBzdGF0aWMgcmVxdWlyZUNyZWRlbnRpYWwgPSBmYWxzZSBhcyBjb25zdDtcblx0cHJpdmF0ZSBjaGFubmVsSWQ6IHN0cmluZztcblxuXHRjb25zdHJ1Y3Rvcihcblx0XHRASW5qZWN0KFJFUVVFU1QpXG5cdFx0cmVxdWVzdDogQ2hhbm5lbFJlcXVlc3QsXG5cblx0XHRwcml2YXRlIG5vdGVFbnRpdHlTZXJ2aWNlOiBOb3RlRW50aXR5U2VydmljZSxcblx0XHRwcml2YXRlIG5vdGVTdHJlYW1pbmdIaWRpbmdTZXJ2aWNlOiBOb3RlU3RyZWFtaW5nSGlkaW5nU2VydmljZSxcblx0KSB7XG5cdFx0c3VwZXIocmVxdWVzdCk7XG5cdFx0Ly90aGlzLm9uTm90ZSA9IHRoaXMub25Ob3RlLmJpbmQodGhpcyk7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIGluaXQocGFyYW1zOiBKc29uT2JqZWN0KSB7XG5cdFx0aWYgKHR5cGVvZiBwYXJhbXMuY2hhbm5lbElkICE9PSAnc3RyaW5nJykgcmV0dXJuO1xuXHRcdHRoaXMuY2hhbm5lbElkID0gcGFyYW1zLmNoYW5uZWxJZDtcblxuXHRcdC8vIFN1YnNjcmliZSBzdHJlYW1cblx0XHR0aGlzLnN1YnNjcmliZXIub24oJ25vdGVzU3RyZWFtJywgdGhpcy5vbk5vdGUpO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHByaXZhdGUgYXN5bmMgb25Ob3RlKG5vdGU6IFBhY2tlZDwnTm90ZSc+KSB7XG5cdFx0aWYgKG5vdGUuY2hhbm5lbElkICE9PSB0aGlzLmNoYW5uZWxJZCkgcmV0dXJuO1xuXG5cdFx0aWYgKG5vdGUudXNlci5yZXF1aXJlU2lnbmluVG9WaWV3Q29udGVudHMgJiYgdGhpcy51c2VyID09IG51bGwpIHJldHVybjtcblx0XHRpZiAobm90ZS5yZW5vdGUgJiYgbm90ZS5yZW5vdGUudXNlci5yZXF1aXJlU2lnbmluVG9WaWV3Q29udGVudHMgJiYgdGhpcy51c2VyID09IG51bGwpIHJldHVybjtcblx0XHRpZiAobm90ZS5yZXBseSAmJiBub3RlLnJlcGx5LnVzZXIucmVxdWlyZVNpZ25pblRvVmlld0NvbnRlbnRzICYmIHRoaXMudXNlciA9PSBudWxsKSByZXR1cm47XG5cblx0XHRpZiAoIXRoaXMuaXNOb3RlVmlzaWJsZUZvck1lKG5vdGUpKSByZXR1cm47XG5cdFx0aWYgKHRoaXMuaXNOb3RlTXV0ZWRPckJsb2NrZWQobm90ZSkpIHJldHVybjtcblxuXHRcdGNvbnN0IGZpbHRlcmVkID0gYXdhaXQgdGhpcy5ub3RlU3RyZWFtaW5nSGlkaW5nU2VydmljZS5maWx0ZXIobm90ZSwgdGhpcy51c2VyPy5pZCA/PyBudWxsKTtcblx0XHRpZiAoIWZpbHRlcmVkKSByZXR1cm47XG5cdFx0Ly8gZXNsaW50LWRpc2FibGUtbmV4dC1saW5lIG5vLXBhcmFtLXJlYXNzaWduIC0tIOOBk+OCjOS7pemZjeWFg+OBriBOb3RlIOOCquODluOCuOOCp+OCr+ODiOOBr+imi+OBpuOBr+OBhOOBkeOBquOBhOOBruOBp+OAgeOBhOOBo+OBneWGjeS7o+WFpeOBl+OBn+aWueOBjOWuieWFqFxuXHRcdG5vdGUgPSBmaWx0ZXJlZDtcblxuXHRcdGlmICh0aGlzLnVzZXIpIHtcblx0XHRcdGlmIChpc1Jlbm90ZVBhY2tlZChub3RlKSAmJiAhaXNRdW90ZVBhY2tlZChub3RlKSkge1xuXHRcdFx0XHRpZiAobm90ZS5yZW5vdGUgJiYgT2JqZWN0LmtleXMobm90ZS5yZW5vdGUucmVhY3Rpb25zKS5sZW5ndGggPiAwKSB7XG5cdFx0XHRcdFx0Y29uc3QgbXlSZW5vdGVSZWFjdGlvbiA9IGF3YWl0IHRoaXMubm90ZUVudGl0eVNlcnZpY2UucG9wdWxhdGVNeVJlYWN0aW9uKG5vdGUucmVub3RlLCB0aGlzLnVzZXIuaWQpO1xuXHRcdFx0XHRcdG5vdGUucmVub3RlLm15UmVhY3Rpb24gPSBteVJlbm90ZVJlYWN0aW9uO1xuXHRcdFx0XHR9XG5cdFx0XHR9XG5cdFx0fVxuXG5cdFx0dGhpcy5zZW5kKCdub3RlJywgbm90ZSk7XG5cdH1cblxuXHQvKlxuXHQgKiDjg5/jg6Xjg7zjg4jjgajjg5bjg63jg4Pjgq/jgZXjgozjgabjgovjgpLlh6bnkIbjgZnjgotcblx0ICovXG5cdHByb3RlY3RlZCBvdmVycmlkZSBpc05vdGVNdXRlZE9yQmxvY2tlZChub3RlOiBQYWNrZWQ8J05vdGUnPik6IGJvb2xlYW4ge1xuXHRcdC8vIOa1geOCjOOBpuOBjeOBn05vdGXjgYzjgqTjg7Pjgrnjgr/jg7Pjgrnjg5/jg6Xjg7zjg4jjgZfjgZ/jgqTjg7Pjgrnjgr/jg7PjgrnjgYzplqLjgo/jgotcblx0XHRpZiAoaXNJbnN0YW5jZU11dGVkKG5vdGUsIG5ldyBTZXQ8c3RyaW5nPih0aGlzLnVzZXJQcm9maWxlPy5tdXRlZEluc3RhbmNlcyA/PyBbXSkpKSByZXR1cm4gdHJ1ZTtcblxuXHRcdC8vIOa1geOCjOOBpuOBjeOBn05vdGXjgYzjg5/jg6Xjg7zjg4jjgZfjgabjgYTjgovjg6bjg7zjgrbjg7zjgYzplqLjgo/jgotcblx0XHRpZiAoaXNVc2VyUmVsYXRlZChub3RlLCB0aGlzLnVzZXJJZHNXaG9NZU11dGluZykpIHJldHVybiB0cnVlO1xuXHRcdC8vIOa1geOCjOOBpuOBjeOBn05vdGXjgYzjg5bjg63jg4Pjgq/jgZXjgozjgabjgYTjgovjg6bjg7zjgrbjg7zjgYzplqLjgo/jgotcblx0XHRpZiAoaXNVc2VyUmVsYXRlZChub3RlLCB0aGlzLnVzZXJJZHNXaG9CbG9ja2luZ01lKSkgcmV0dXJuIHRydWU7XG5cblx0XHQvLyDmtYHjgozjgabjgY3jgZ9Ob3Rl44GM44Oq44OO44O844OI44KS44Of44Ol44O844OI44GX44Gm44KL44Om44O844K244GM6KGM44Gj44Gf44KC44GuXG5cdFx0aWYgKGlzUmVub3RlUGFja2VkKG5vdGUpICYmICFpc1F1b3RlUGFja2VkKG5vdGUpICYmIHRoaXMudXNlcklkc1dob01lTXV0aW5nUmVub3Rlcy5oYXMobm90ZS51c2VyLmlkKSkgcmV0dXJuIHRydWU7XG5cblx0XHQvLyDjgZPjga7jgr3jgrHjg4Pjg4jjgafopovjgabjgYTjgovjg4Hjg6Pjg7Pjg43jg6vjgYzjg5/jg6Xjg7zjg4jjgZXjgozjgabjgYTjgZ/jgajjgZfjgabjgoLjgIHjg4Hjg6Pjg7Pjg43jg6vjgpLnm7TmjqXopovjgabjgYTjgovku6XkuIrjga/mtYHjgZnjgojjgYbjgavjgZfjgZ/jgYRcblx0XHQvLyDjgZ/jgaDjgZfjgIHku5bjga7jg5/jg6Xjg7zjg4jjgZfjgabjgYTjgovjg4Hjg6Pjg7Pjg43jg6vjga/mtYHjgZXjgarjgYTjgojjgYbjgavjgoLjgZfjgZ/jgYRcblx0XHQvLyDjg47jg7zjg4joh6rkvZPjga7jg4Hjg6Pjg7Pjg43jg6tJROOBr29uTm90ZeOBp+ODgeOCp+ODg+OCr+OBl+OBpuOBhOOCi+OBruOBp+OAgeOBk+OBk+OBp+OBr+ODquODjuODvOODiOOBruODgeODo+ODs+ODjeODq0lE44KS44OB44Kn44OD44Kv44GZ44KLXG5cdFx0aWYgKFxuXHRcdFx0KG5vdGUucmVub3RlKSAmJlxuXHRcdFx0KG5vdGUucmVub3RlLmNoYW5uZWxJZCAhPT0gdGhpcy5jaGFubmVsSWQpICYmXG5cdFx0XHQobm90ZS5yZW5vdGUuY2hhbm5lbElkICYmIHRoaXMubXV0aW5nQ2hhbm5lbHMuaGFzKG5vdGUucmVub3RlLmNoYW5uZWxJZCkpXG5cdFx0KSB7XG5cdFx0XHRyZXR1cm4gdHJ1ZTtcblx0XHR9XG5cblx0XHRyZXR1cm4gZmFsc2U7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGRpc3Bvc2UoKSB7XG5cdFx0Ly8gVW5zdWJzY3JpYmUgZXZlbnRzXG5cdFx0dGhpcy5zdWJzY3JpYmVyLm9mZignbm90ZXNTdHJlYW0nLCB0aGlzLm9uTm90ZSk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJJbmplY3QiLCJJbmplY3RhYmxlIiwiU2NvcGUiLCJOb3RlRW50aXR5U2VydmljZSIsIk5vdGVTdHJlYW1pbmdIaWRpbmdTZXJ2aWNlIiwiYmluZFRoaXMiLCJpc1Jlbm90ZVBhY2tlZCIsImlzUXVvdGVQYWNrZWQiLCJpc0luc3RhbmNlTXV0ZWQiLCJpc1VzZXJSZWxhdGVkIiwiQ2hhbm5lbCIsIlJFUVVFU1QiLCJDaGFubmVsQ2hhbm5lbCIsImNoTmFtZSIsInNob3VsZFNoYXJlIiwicmVxdWlyZUNyZWRlbnRpYWwiLCJjaGFubmVsSWQiLCJyZXF1ZXN0Iiwibm90ZUVudGl0eVNlcnZpY2UiLCJub3RlU3RyZWFtaW5nSGlkaW5nU2VydmljZSIsImluaXQiLCJwYXJhbXMiLCJzdWJzY3JpYmVyIiwib24iLCJvbk5vdGUiLCJub3RlIiwidXNlciIsInJlcXVpcmVTaWduaW5Ub1ZpZXdDb250ZW50cyIsInJlbm90ZSIsInJlcGx5IiwiaXNOb3RlVmlzaWJsZUZvck1lIiwiaXNOb3RlTXV0ZWRPckJsb2NrZWQiLCJmaWx0ZXJlZCIsImZpbHRlciIsImlkIiwiT2JqZWN0Iiwia2V5cyIsInJlYWN0aW9ucyIsImxlbmd0aCIsIm15UmVub3RlUmVhY3Rpb24iLCJwb3B1bGF0ZU15UmVhY3Rpb24iLCJteVJlYWN0aW9uIiwic2VuZCIsIlNldCIsInVzZXJQcm9maWxlIiwibXV0ZWRJbnN0YW5jZXMiLCJ1c2VySWRzV2hvTWVNdXRpbmciLCJ1c2VySWRzV2hvQmxvY2tpbmdNZSIsInVzZXJJZHNXaG9NZU11dGluZ1Jlbm90ZXMiLCJoYXMiLCJtdXRpbmdDaGFubmVscyIsImRpc3Bvc2UiLCJvZmYiLCJzY29wZSIsIlRSQU5TSUVOVCJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxNQUFNLEVBQUVDLFVBQVUsRUFBRUMsS0FBSyxRQUFRLGlCQUFpQjtBQUUzRCxTQUFTQyxpQkFBaUIsUUFBUSxpREFBdUM7QUFDekUsU0FBU0MsMEJBQTBCLFFBQVEsbUNBQW1DO0FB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