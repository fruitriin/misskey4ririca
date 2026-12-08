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
import Channel from "../channel.js";
import { REQUEST } from "@nestjs/core";
export class HomeTimelineChannel extends Channel {
    noteEntityService;
    noteStreamingHidingService;
    chName = 'homeTimeline';
    static shouldShare = false;
    static requireCredential = true;
    static kind = 'read:account';
    withRenotes;
    withFiles;
    constructor(request, noteEntityService, noteStreamingHidingService){
        super(request), this.noteEntityService = noteEntityService, this.noteStreamingHidingService = noteStreamingHidingService;
    //this.onNote = this.onNote.bind(this);
    }
    async init(params) {
        this.withRenotes = !!(params.withRenotes ?? true);
        this.withFiles = !!(params.withFiles ?? false);
        this.subscriber.on('notesStream', this.onNote);
    }
    async onNote(note) {
        const isMe = this.user.id === note.userId;
        if (this.withFiles && (note.fileIds == null || note.fileIds.length === 0)) return;
        if (note.channelId) {
            // そのチャンネルをフォローしていない
            if (!this.followingChannels.has(note.channelId)) {
                return;
            }
        } else {
            // その投稿のユーザーをフォローしていなかったら弾く
            if (!isMe && !Object.hasOwn(this.following, note.userId)) return;
        }
        if (!this.isNoteVisibleForMe(note)) return;
        if (note.reply) {
            const reply = note.reply;
            if (this.following[note.userId]?.withReplies) {
                // 自分のフォローしていないユーザーの visibility: followers な投稿への返信は弾く
                if (reply.visibility === 'followers' && !Object.hasOwn(this.following, reply.userId) && reply.userId !== this.user.id) return;
            } else {
                // 「チャンネル接続主への返信」でもなければ、「チャンネル接続主が行った返信」でもなければ、「投稿者の投稿者自身への返信」でもない場合
                if (reply.userId !== this.user.id && !isMe && reply.userId !== note.userId) return;
            }
        }
        // 純粋なリノート（引用リノートでないリノート）の場合
        if (isRenotePacked(note) && !isQuotePacked(note) && note.renote) {
            if (!this.withRenotes) return;
            if (note.renote.reply) {
                const reply = note.renote.reply;
                // 自分のフォローしていないユーザーの visibility: followers な投稿への返信のリノートは弾く
                if (reply.visibility === 'followers' && !Object.hasOwn(this.following, reply.userId) && reply.userId !== this.user.id) return;
            }
        }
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
], HomeTimelineChannel.prototype, "init", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof Packed === "undefined" ? Object : Packed
    ]),
    _ts_metadata("design:returntype", Promise)
], HomeTimelineChannel.prototype, "onNote", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", []),
    _ts_metadata("design:returntype", void 0)
], HomeTimelineChannel.prototype, "dispose", null);
HomeTimelineChannel = _ts_decorate([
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
], HomeTimelineChannel);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL3N0cmVhbS9jaGFubmVscy9ob21lLXRpbWVsaW5lLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBJbmplY3QsIEluamVjdGFibGUsIFNjb3BlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHR5cGUgeyBQYWNrZWQgfSBmcm9tICdAL21pc2MvanNvbi1zY2hlbWEuanMnO1xuaW1wb3J0IHsgTm90ZUVudGl0eVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvZW50aXRpZXMvTm90ZUVudGl0eVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgTm90ZVN0cmVhbWluZ0hpZGluZ1NlcnZpY2UgfSBmcm9tICcuLi9Ob3RlU3RyZWFtaW5nSGlkaW5nU2VydmljZS5qcyc7XG5pbXBvcnQgeyBiaW5kVGhpcyB9IGZyb20gJ0AvZGVjb3JhdG9ycy5qcyc7XG5pbXBvcnQgeyBpc1Jlbm90ZVBhY2tlZCwgaXNRdW90ZVBhY2tlZCB9IGZyb20gJ0AvbWlzYy9pcy1yZW5vdGUuanMnO1xuaW1wb3J0IHR5cGUgeyBKc29uT2JqZWN0IH0gZnJvbSAnQC9taXNjL2pzb24tdmFsdWUuanMnO1xuaW1wb3J0IENoYW5uZWwsIHsgdHlwZSBDaGFubmVsUmVxdWVzdCB9IGZyb20gJy4uL2NoYW5uZWwuanMnO1xuaW1wb3J0IHsgUkVRVUVTVCB9IGZyb20gJ0BuZXN0anMvY29yZSc7XG5cbkBJbmplY3RhYmxlKHsgc2NvcGU6IFNjb3BlLlRSQU5TSUVOVCB9KVxuZXhwb3J0IGNsYXNzIEhvbWVUaW1lbGluZUNoYW5uZWwgZXh0ZW5kcyBDaGFubmVsIHtcblx0cHVibGljIHJlYWRvbmx5IGNoTmFtZSA9ICdob21lVGltZWxpbmUnO1xuXHRwdWJsaWMgc3RhdGljIHNob3VsZFNoYXJlID0gZmFsc2U7XG5cdHB1YmxpYyBzdGF0aWMgcmVxdWlyZUNyZWRlbnRpYWwgPSB0cnVlIGFzIGNvbnN0O1xuXHRwdWJsaWMgc3RhdGljIGtpbmQgPSAncmVhZDphY2NvdW50Jztcblx0cHJpdmF0ZSB3aXRoUmVub3RlczogYm9vbGVhbjtcblx0cHJpdmF0ZSB3aXRoRmlsZXM6IGJvb2xlYW47XG5cblx0Y29uc3RydWN0b3IoXG5cdFx0QEluamVjdChSRVFVRVNUKVxuXHRcdHJlcXVlc3Q6IENoYW5uZWxSZXF1ZXN0LFxuXG5cdFx0cHJpdmF0ZSBub3RlRW50aXR5U2VydmljZTogTm90ZUVudGl0eVNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBub3RlU3RyZWFtaW5nSGlkaW5nU2VydmljZTogTm90ZVN0cmVhbWluZ0hpZGluZ1NlcnZpY2UsXG5cdCkge1xuXHRcdHN1cGVyKHJlcXVlc3QpO1xuXHRcdC8vdGhpcy5vbk5vdGUgPSB0aGlzLm9uTm90ZS5iaW5kKHRoaXMpO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyBpbml0KHBhcmFtczogSnNvbk9iamVjdCkge1xuXHRcdHRoaXMud2l0aFJlbm90ZXMgPSAhIShwYXJhbXMud2l0aFJlbm90ZXMgPz8gdHJ1ZSk7XG5cdFx0dGhpcy53aXRoRmlsZXMgPSAhIShwYXJhbXMud2l0aEZpbGVzID8/IGZhbHNlKTtcblxuXHRcdHRoaXMuc3Vic2NyaWJlci5vbignbm90ZXNTdHJlYW0nLCB0aGlzLm9uTm90ZSk7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHJpdmF0ZSBhc3luYyBvbk5vdGUobm90ZTogUGFja2VkPCdOb3RlJz4pIHtcblx0XHRjb25zdCBpc01lID0gdGhpcy51c2VyIS5pZCA9PT0gbm90ZS51c2VySWQ7XG5cblx0XHRpZiAodGhpcy53aXRoRmlsZXMgJiYgKG5vdGUuZmlsZUlkcyA9PSBudWxsIHx8IG5vdGUuZmlsZUlkcy5sZW5ndGggPT09IDApKSByZXR1cm47XG5cblx0XHRpZiAobm90ZS5jaGFubmVsSWQpIHtcblx0XHRcdC8vIOOBneOBruODgeODo+ODs+ODjeODq+OCkuODleOCqeODreODvOOBl+OBpuOBhOOBquOBhFxuXHRcdFx0aWYgKCF0aGlzLmZvbGxvd2luZ0NoYW5uZWxzLmhhcyhub3RlLmNoYW5uZWxJZCkpIHtcblx0XHRcdFx0cmV0dXJuO1xuXHRcdFx0fVxuXHRcdH0gZWxzZSB7XG5cdFx0XHQvLyDjgZ3jga7mipXnqL/jga7jg6bjg7zjgrbjg7zjgpLjg5Xjgqnjg63jg7zjgZfjgabjgYTjgarjgYvjgaPjgZ/jgonlvL7jgY9cblx0XHRcdGlmICghaXNNZSAmJiAhT2JqZWN0Lmhhc093bih0aGlzLmZvbGxvd2luZywgbm90ZS51c2VySWQpKSByZXR1cm47XG5cdFx0fVxuXG5cdFx0aWYgKCF0aGlzLmlzTm90ZVZpc2libGVGb3JNZShub3RlKSkgcmV0dXJuO1xuXG5cdFx0aWYgKG5vdGUucmVwbHkpIHtcblx0XHRcdGNvbnN0IHJlcGx5ID0gbm90ZS5yZXBseTtcblx0XHRcdGlmICh0aGlzLmZvbGxvd2luZ1tub3RlLnVzZXJJZF0/LndpdGhSZXBsaWVzKSB7XG5cdFx0XHRcdC8vIOiHquWIhuOBruODleOCqeODreODvOOBl+OBpuOBhOOBquOBhOODpuODvOOCtuODvOOBriB2aXNpYmlsaXR5OiBmb2xsb3dlcnMg44Gq5oqV56i/44G444Gu6L+U5L+h44Gv5by+44GPXG5cdFx0XHRcdGlmIChyZXBseS52aXNpYmlsaXR5ID09PSAnZm9sbG93ZXJzJyAmJiAhT2JqZWN0Lmhhc093bih0aGlzLmZvbGxvd2luZywgcmVwbHkudXNlcklkKSAmJiByZXBseS51c2VySWQgIT09IHRoaXMudXNlciEuaWQpIHJldHVybjtcblx0XHRcdH0gZWxzZSB7XG5cdFx0XHRcdC8vIOOAjOODgeODo+ODs+ODjeODq+aOpee2muS4u+OBuOOBrui/lOS/oeOAjeOBp+OCguOBquOBkeOCjOOBsOOAgeOAjOODgeODo+ODs+ODjeODq+aOpee2muS4u+OBjOihjOOBo+OBn+i/lOS/oeOAjeOBp+OCguOBquOBkeOCjOOBsOOAgeOAjOaKleeov+iAheOBruaKleeov+iAheiHqui6q+OBuOOBrui/lOS/oeOAjeOBp+OCguOBquOBhOWgtOWQiFxuXHRcdFx0XHRpZiAocmVwbHkudXNlcklkICE9PSB0aGlzLnVzZXIhLmlkICYmICFpc01lICYmIHJlcGx5LnVzZXJJZCAhPT0gbm90ZS51c2VySWQpIHJldHVybjtcblx0XHRcdH1cblx0XHR9XG5cblx0XHQvLyDntJTnsovjgarjg6rjg47jg7zjg4jvvIjlvJXnlKjjg6rjg47jg7zjg4jjgafjgarjgYTjg6rjg47jg7zjg4jvvInjga7loLTlkIhcblx0XHRpZiAoaXNSZW5vdGVQYWNrZWQobm90ZSkgJiYgIWlzUXVvdGVQYWNrZWQobm90ZSkgJiYgbm90ZS5yZW5vdGUpIHtcblx0XHRcdGlmICghdGhpcy53aXRoUmVub3RlcykgcmV0dXJuO1xuXHRcdFx0aWYgKG5vdGUucmVub3RlLnJlcGx5KSB7XG5cdFx0XHRcdGNvbnN0IHJlcGx5ID0gbm90ZS5yZW5vdGUucmVwbHk7XG5cdFx0XHRcdC8vIOiHquWIhuOBruODleOCqeODreODvOOBl+OBpuOBhOOBquOBhOODpuODvOOCtuODvOOBriB2aXNpYmlsaXR5OiBmb2xsb3dlcnMg44Gq5oqV56i/44G444Gu6L+U5L+h44Gu44Oq44OO44O844OI44Gv5by+44GPXG5cdFx0XHRcdGlmIChyZXBseS52aXNpYmlsaXR5ID09PSAnZm9sbG93ZXJzJyAmJiAhT2JqZWN0Lmhhc093bih0aGlzLmZvbGxvd2luZywgcmVwbHkudXNlcklkKSAmJiByZXBseS51c2VySWQgIT09IHRoaXMudXNlciEuaWQpIHJldHVybjtcblx0XHRcdH1cblx0XHR9XG5cblx0XHRpZiAodGhpcy5pc05vdGVNdXRlZE9yQmxvY2tlZChub3RlKSkgcmV0dXJuO1xuXG5cdFx0Y29uc3QgZmlsdGVyZWQgPSBhd2FpdCB0aGlzLm5vdGVTdHJlYW1pbmdIaWRpbmdTZXJ2aWNlLmZpbHRlcihub3RlLCB0aGlzLnVzZXI/LmlkID8/IG51bGwpO1xuXHRcdGlmICghZmlsdGVyZWQpIHJldHVybjtcblx0XHQvLyBlc2xpbnQtZGlzYWJsZS1uZXh0LWxpbmUgbm8tcGFyYW0tcmVhc3NpZ24gLS0g44GT44KM5Lul6ZmN5YWD44GuIE5vdGUg44Kq44OW44K444Kn44Kv44OI44Gv6KaL44Gm44Gv44GE44GR44Gq44GE44Gu44Gn44CB44GE44Gj44Gd5YaN5Luj5YWl44GX44Gf5pa544GM5a6J5YWoXG5cdFx0bm90ZSA9IGZpbHRlcmVkO1xuXG5cdFx0aWYgKHRoaXMudXNlcikge1xuXHRcdFx0aWYgKGlzUmVub3RlUGFja2VkKG5vdGUpICYmICFpc1F1b3RlUGFja2VkKG5vdGUpKSB7XG5cdFx0XHRcdGlmIChub3RlLnJlbm90ZSAmJiBPYmplY3Qua2V5cyhub3RlLnJlbm90ZS5yZWFjdGlvbnMpLmxlbmd0aCA+IDApIHtcblx0XHRcdFx0XHRjb25zdCBteVJlbm90ZVJlYWN0aW9uID0gYXdhaXQgdGhpcy5ub3RlRW50aXR5U2VydmljZS5wb3B1bGF0ZU15UmVhY3Rpb24obm90ZS5yZW5vdGUsIHRoaXMudXNlci5pZCk7XG5cdFx0XHRcdFx0bm90ZS5yZW5vdGUubXlSZWFjdGlvbiA9IG15UmVub3RlUmVhY3Rpb247XG5cdFx0XHRcdH1cblx0XHRcdH1cblx0XHR9XG5cblx0XHR0aGlzLnNlbmQoJ25vdGUnLCBub3RlKTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgZGlzcG9zZSgpIHtcblx0XHQvLyBVbnN1YnNjcmliZSBldmVudHNcblx0XHR0aGlzLnN1YnNjcmliZXIub2ZmKCdub3Rlc1N0cmVhbScsIHRoaXMub25Ob3RlKTtcblx0fVxufVxuIl0sIm5hbWVzIjpbIkluamVjdCIsIkluamVjdGFibGUiLCJTY29wZSIsIk5vdGVFbnRpdHlTZXJ2aWNlIiwiTm90ZVN0cmVhbWluZ0hpZGluZ1NlcnZpY2UiLCJiaW5kVGhpcyIsImlzUmVub3RlUGFja2VkIiwiaXNRdW90ZVBhY2tlZCIsIkNoYW5uZWwiLCJSRVFVRVNUIiwiSG9tZVRpbWVsaW5lQ2hhbm5lbCIsImNoTmFtZSIsInNob3VsZFNoYXJlIiwicmVxdWlyZUNyZWRlbnRpYWwiLCJraW5kIiwid2l0aFJlbm90ZXMiLCJ3aXRoRmlsZXMiLCJyZXF1ZXN0Iiwibm90ZUVudGl0eVNlcnZpY2UiLCJub3RlU3RyZWFtaW5nSGlkaW5nU2VydmljZSIsImluaXQiLCJwYXJhbXMiLCJzdWJzY3JpYmVyIiwib24iLCJvbk5vdGUiLCJub3RlIiwiaXNNZSIsInVzZXIiLCJpZCIsInVzZXJJZCIsImZpbGVJZHMiLCJsZW5ndGgiLCJjaGFubmVsSWQiLCJmb2xsb3dpbmdDaGFubmVscyIsImhhcyIsIk9iamVjdCIsImhhc093biIsImZvbGxvd2luZyIsImlzTm90ZVZpc2libGVGb3JNZSIsInJlcGx5Iiwid2l0aFJlcGxpZXMiLCJ2aXNpYmlsaXR5IiwicmVub3RlIiwiaXNOb3RlTXV0ZWRPckJsb2NrZWQiLCJmaWx0ZXJlZCIsImZpbHRlciIsImtleXMiLCJyZWFjdGlvbnMiLCJteVJlbm90ZVJlYWN0aW9uIiwicG9wdWxhdGVNeVJlYWN0aW9uIiwibXlSZWFjdGlvbiIsInNlbmQiLCJkaXNwb3NlIiwib2ZmIiwic2NvcGUiLCJUUkFOU0lFTlQiXSwibWFwcGluZ3MiOiI7Ozs7Ozs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBU0EsTUFBTSxFQUFFQyxVQUFVLEVBQUVDLEtBQUssUUFBUSxpQkFBaUI7QUFFM0QsU0FBU0MsaUJBQWlCLFFBQVEsaURBQXVDO0FBQ3pFLFNBQVNDLDBCQUEwQixRQUFRLG1DQUFtQztBQUM5RSxTQUFTQyxRQUFRLFFBQVEsNEJBQWtCO0FBQzNDLFNBQVNDLGNBQWMsRUFBRUMsYUFBYSxRQUFRLGdDQUFzQjtBQUVwRSxPQUFPQyxhQUFzQyxnQkFBZ0I7QUFDN0QsU0FBU0MsT0FBTyxRQUFRLGVBQWU7QUFHdkMsT0FBTyxNQUFNQyw0QkFBNEJGOzs7SUFDeEJHLFNBQVMsZUFBZTtJQUN4QyxPQUFjQyxjQUFjLE1BQU07SUFDbEMsT0FBY0Msb0JBQW9CLEtBQWM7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