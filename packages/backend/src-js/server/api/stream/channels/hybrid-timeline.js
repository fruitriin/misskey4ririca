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
export class HybridTimelineChannel extends Channel {
    metaService;
    roleService;
    noteEntityService;
    noteStreamingHidingService;
    chName = 'hybridTimeline';
    static shouldShare = false;
    static requireCredential = true;
    static kind = 'read:account';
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
        const isMe = this.user.id === note.userId;
        if (this.withFiles && (note.fileIds == null || note.fileIds.length === 0)) return;
        if (!note.channelId) {
            // 以下の条件に該当するノートのみ後続処理に通す（ので、以下のif文は該当しないノートをすべて弾くようにする）
            // - 自分自身の投稿
            // - その投稿のユーザーをフォローしている
            // - 全体公開のローカルの投稿
            if (!(isMe || Object.hasOwn(this.following, note.userId) || note.user.host == null && note.visibility === 'public')) {
                return;
            }
        } else {
            // 以下の条件に該当するノートのみ後続処理に通す（ので、以下のif文は該当しないノートをすべて弾くようにする）
            // - フォローしているチャンネルの投稿
            if (!this.followingChannels.has(note.channelId)) {
                return;
            }
        }
        if (!this.isNoteVisibleForMe(note)) return;
        if (this.isNoteMutedOrBlocked(note)) return;
        if (note.reply) {
            const reply = note.reply;
            if ((this.following[note.userId]?.withReplies ?? false) || this.withReplies) {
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
], HybridTimelineChannel.prototype, "init", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof Packed === "undefined" ? Object : Packed
    ]),
    _ts_metadata("design:returntype", Promise)
], HybridTimelineChannel.prototype, "onNote", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", []),
    _ts_metadata("design:returntype", void 0)
], HybridTimelineChannel.prototype, "dispose", null);
HybridTimelineChannel = _ts_decorate([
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
], HybridTimelineChannel);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL3N0cmVhbS9jaGFubmVscy9oeWJyaWQtdGltZWxpbmUudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEluamVjdCwgSW5qZWN0YWJsZSwgU2NvcGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgdHlwZSB7IFBhY2tlZCB9IGZyb20gJ0AvbWlzYy9qc29uLXNjaGVtYS5qcyc7XG5pbXBvcnQgeyBNZXRhU2VydmljZSB9IGZyb20gJ0AvY29yZS9NZXRhU2VydmljZS5qcyc7XG5pbXBvcnQgeyBOb3RlRW50aXR5U2VydmljZSB9IGZyb20gJ0AvY29yZS9lbnRpdGllcy9Ob3RlRW50aXR5U2VydmljZS5qcyc7XG5pbXBvcnQgeyBOb3RlU3RyZWFtaW5nSGlkaW5nU2VydmljZSB9IGZyb20gJy4uL05vdGVTdHJlYW1pbmdIaWRpbmdTZXJ2aWNlLmpzJztcbmltcG9ydCB7IGJpbmRUaGlzIH0gZnJvbSAnQC9kZWNvcmF0b3JzLmpzJztcbmltcG9ydCB7IFJvbGVTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL1JvbGVTZXJ2aWNlLmpzJztcbmltcG9ydCB7IGlzUmVub3RlUGFja2VkLCBpc1F1b3RlUGFja2VkIH0gZnJvbSAnQC9taXNjL2lzLXJlbm90ZS5qcyc7XG5pbXBvcnQgdHlwZSB7IEpzb25PYmplY3QgfSBmcm9tICdAL21pc2MvanNvbi12YWx1ZS5qcyc7XG5pbXBvcnQgQ2hhbm5lbCwgeyB0eXBlIENoYW5uZWxSZXF1ZXN0IH0gZnJvbSAnLi4vY2hhbm5lbC5qcyc7XG5pbXBvcnQgeyBSRVFVRVNUIH0gZnJvbSAnQG5lc3Rqcy9jb3JlJztcblxuQEluamVjdGFibGUoeyBzY29wZTogU2NvcGUuVFJBTlNJRU5UIH0pXG5leHBvcnQgY2xhc3MgSHlicmlkVGltZWxpbmVDaGFubmVsIGV4dGVuZHMgQ2hhbm5lbCB7XG5cdHB1YmxpYyByZWFkb25seSBjaE5hbWUgPSAnaHlicmlkVGltZWxpbmUnO1xuXHRwdWJsaWMgc3RhdGljIHNob3VsZFNoYXJlID0gZmFsc2U7XG5cdHB1YmxpYyBzdGF0aWMgcmVxdWlyZUNyZWRlbnRpYWwgPSB0cnVlIGFzIGNvbnN0O1xuXHRwdWJsaWMgc3RhdGljIGtpbmQgPSAncmVhZDphY2NvdW50Jztcblx0cHJpdmF0ZSB3aXRoUmVub3RlczogYm9vbGVhbjtcblx0cHJpdmF0ZSB3aXRoUmVwbGllczogYm9vbGVhbjtcblx0cHJpdmF0ZSB3aXRoRmlsZXM6IGJvb2xlYW47XG5cblx0Y29uc3RydWN0b3IoXG5cdFx0QEluamVjdChSRVFVRVNUKVxuXHRcdHJlcXVlc3Q6IENoYW5uZWxSZXF1ZXN0LFxuXG5cdFx0cHJpdmF0ZSBtZXRhU2VydmljZTogTWV0YVNlcnZpY2UsXG5cdFx0cHJpdmF0ZSByb2xlU2VydmljZTogUm9sZVNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBub3RlRW50aXR5U2VydmljZTogTm90ZUVudGl0eVNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBub3RlU3RyZWFtaW5nSGlkaW5nU2VydmljZTogTm90ZVN0cmVhbWluZ0hpZGluZ1NlcnZpY2UsXG5cdCkge1xuXHRcdHN1cGVyKHJlcXVlc3QpO1xuXHRcdC8vdGhpcy5vbk5vdGUgPSB0aGlzLm9uTm90ZS5iaW5kKHRoaXMpO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyBpbml0KHBhcmFtczogSnNvbk9iamVjdCk6IFByb21pc2U8dm9pZD4ge1xuXHRcdGNvbnN0IHBvbGljaWVzID0gYXdhaXQgdGhpcy5yb2xlU2VydmljZS5nZXRVc2VyUG9saWNpZXModGhpcy51c2VyID8gdGhpcy51c2VyLmlkIDogbnVsbCk7XG5cdFx0aWYgKCFwb2xpY2llcy5sdGxBdmFpbGFibGUpIHJldHVybjtcblxuXHRcdHRoaXMud2l0aFJlbm90ZXMgPSAhIShwYXJhbXMud2l0aFJlbm90ZXMgPz8gdHJ1ZSk7XG5cdFx0dGhpcy53aXRoUmVwbGllcyA9ICEhKHBhcmFtcy53aXRoUmVwbGllcyA/PyBmYWxzZSk7XG5cdFx0dGhpcy53aXRoRmlsZXMgPSAhIShwYXJhbXMud2l0aEZpbGVzID8/IGZhbHNlKTtcblxuXHRcdC8vIFN1YnNjcmliZSBldmVudHNcblx0XHR0aGlzLnN1YnNjcmliZXIub24oJ25vdGVzU3RyZWFtJywgdGhpcy5vbk5vdGUpO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHByaXZhdGUgYXN5bmMgb25Ob3RlKG5vdGU6IFBhY2tlZDwnTm90ZSc+KSB7XG5cdFx0Y29uc3QgaXNNZSA9IHRoaXMudXNlciEuaWQgPT09IG5vdGUudXNlcklkO1xuXG5cdFx0aWYgKHRoaXMud2l0aEZpbGVzICYmIChub3RlLmZpbGVJZHMgPT0gbnVsbCB8fCBub3RlLmZpbGVJZHMubGVuZ3RoID09PSAwKSkgcmV0dXJuO1xuXG5cdFx0aWYgKCFub3RlLmNoYW5uZWxJZCkge1xuXHRcdFx0Ly8g5Lul5LiL44Gu5p2h5Lu244Gr6Kmy5b2T44GZ44KL44OO44O844OI44Gu44G/5b6M57aa5Yem55CG44Gr6YCa44GZ77yI44Gu44Gn44CB5Lul5LiL44GuaWbmlofjga/oqbLlvZPjgZfjgarjgYTjg47jg7zjg4jjgpLjgZnjgbnjgablvL7jgY/jgojjgYbjgavjgZnjgovvvIlcblx0XHRcdC8vIC0g6Ieq5YiG6Ieq6Lqr44Gu5oqV56i/XG5cdFx0XHQvLyAtIOOBneOBruaKleeov+OBruODpuODvOOCtuODvOOCkuODleOCqeODreODvOOBl+OBpuOBhOOCi1xuXHRcdFx0Ly8gLSDlhajkvZPlhazplovjga7jg63jg7zjgqvjg6vjga7mipXnqL9cblx0XHRcdGlmICghKFxuXHRcdFx0XHRpc01lIHx8XG5cdFx0XHRcdE9iamVjdC5oYXNPd24odGhpcy5mb2xsb3dpbmcsIG5vdGUudXNlcklkKSB8fFxuXHRcdFx0XHQobm90ZS51c2VyLmhvc3QgPT0gbnVsbCAmJiBub3RlLnZpc2liaWxpdHkgPT09ICdwdWJsaWMnKVxuXHRcdFx0KSkge1xuXHRcdFx0XHRyZXR1cm47XG5cdFx0XHR9XG5cdFx0fSBlbHNlIHtcblx0XHRcdC8vIOS7peS4i+OBruadoeS7tuOBq+ipsuW9k+OBmeOCi+ODjuODvOODiOOBruOBv+W+jOe2muWHpueQhuOBq+mAmuOBme+8iOOBruOBp+OAgeS7peS4i+OBrmlm5paH44Gv6Kmy5b2T44GX44Gq44GE44OO44O844OI44KS44GZ44G544Gm5by+44GP44KI44GG44Gr44GZ44KL77yJXG5cdFx0XHQvLyAtIOODleOCqeODreODvOOBl+OBpuOBhOOCi+ODgeODo+ODs+ODjeODq+OBruaKleeov1xuXHRcdFx0aWYgKCF0aGlzLmZvbGxvd2luZ0NoYW5uZWxzLmhhcyhub3RlLmNoYW5uZWxJZCkpIHtcblx0XHRcdFx0cmV0dXJuO1xuXHRcdFx0fVxuXHRcdH1cblxuXHRcdGlmICghdGhpcy5pc05vdGVWaXNpYmxlRm9yTWUobm90ZSkpIHJldHVybjtcblx0XHRpZiAodGhpcy5pc05vdGVNdXRlZE9yQmxvY2tlZChub3RlKSkgcmV0dXJuO1xuXG5cdFx0aWYgKG5vdGUucmVwbHkpIHtcblx0XHRcdGNvbnN0IHJlcGx5ID0gbm90ZS5yZXBseTtcblx0XHRcdGlmICgodGhpcy5mb2xsb3dpbmdbbm90ZS51c2VySWRdPy53aXRoUmVwbGllcyA/PyBmYWxzZSkgfHwgdGhpcy53aXRoUmVwbGllcykge1xuXHRcdFx0XHQvLyDoh6rliIbjga7jg5Xjgqnjg63jg7zjgZfjgabjgYTjgarjgYTjg6bjg7zjgrbjg7zjga4gdmlzaWJpbGl0eTogZm9sbG93ZXJzIOOBquaKleeov+OBuOOBrui/lOS/oeOBr+W8vuOBj1xuXHRcdFx0XHRpZiAocmVwbHkudmlzaWJpbGl0eSA9PT0gJ2ZvbGxvd2VycycgJiYgIU9iamVjdC5oYXNPd24odGhpcy5mb2xsb3dpbmcsIHJlcGx5LnVzZXJJZCkgJiYgcmVwbHkudXNlcklkICE9PSB0aGlzLnVzZXIhLmlkKSByZXR1cm47XG5cdFx0XHR9IGVsc2Uge1xuXHRcdFx0XHQvLyDjgIzjg4Hjg6Pjg7Pjg43jg6vmjqXntprkuLvjgbjjga7ov5Tkv6HjgI3jgafjgoLjgarjgZHjgozjgbDjgIHjgIzjg4Hjg6Pjg7Pjg43jg6vmjqXntprkuLvjgYzooYzjgaPjgZ/ov5Tkv6HjgI3jgafjgoLjgarjgZHjgozjgbDjgIHjgIzmipXnqL/ogIXjga7mipXnqL/ogIXoh6rouqvjgbjjga7ov5Tkv6HjgI3jgafjgoLjgarjgYTloLTlkIhcblx0XHRcdFx0aWYgKHJlcGx5LnVzZXJJZCAhPT0gdGhpcy51c2VyIS5pZCAmJiAhaXNNZSAmJiByZXBseS51c2VySWQgIT09IG5vdGUudXNlcklkKSByZXR1cm47XG5cdFx0XHR9XG5cdFx0fVxuXG5cdFx0Ly8g57SU57KL44Gq44Oq44OO44O844OI77yI5byV55So44Oq44OO44O844OI44Gn44Gq44GE44Oq44OO44O844OI77yJ44Gu5aC05ZCIXG5cdFx0aWYgKGlzUmVub3RlUGFja2VkKG5vdGUpICYmICFpc1F1b3RlUGFja2VkKG5vdGUpICYmIG5vdGUucmVub3RlKSB7XG5cdFx0XHRpZiAoIXRoaXMud2l0aFJlbm90ZXMpIHJldHVybjtcblx0XHRcdGlmIChub3RlLnJlbm90ZS5yZXBseSkge1xuXHRcdFx0XHRjb25zdCByZXBseSA9IG5vdGUucmVub3RlLnJlcGx5O1xuXHRcdFx0XHQvLyDoh6rliIbjga7jg5Xjgqnjg63jg7zjgZfjgabjgYTjgarjgYTjg6bjg7zjgrbjg7zjga4gdmlzaWJpbGl0eTogZm9sbG93ZXJzIOOBquaKleeov+OBuOOBrui/lOS/oeOBruODquODjuODvOODiOOBr+W8vuOBj1xuXHRcdFx0XHRpZiAocmVwbHkudmlzaWJpbGl0eSA9PT0gJ2ZvbGxvd2VycycgJiYgIU9iamVjdC5oYXNPd24odGhpcy5mb2xsb3dpbmcsIHJlcGx5LnVzZXJJZCkgJiYgcmVwbHkudXNlcklkICE9PSB0aGlzLnVzZXIhLmlkKSByZXR1cm47XG5cdFx0XHR9XG5cdFx0fVxuXG5cdFx0Y29uc3QgZmlsdGVyZWQgPSBhd2FpdCB0aGlzLm5vdGVTdHJlYW1pbmdIaWRpbmdTZXJ2aWNlLmZpbHRlcihub3RlLCB0aGlzLnVzZXI/LmlkID8/IG51bGwpO1xuXHRcdGlmICghZmlsdGVyZWQpIHJldHVybjtcblx0XHQvLyBlc2xpbnQtZGlzYWJsZS1uZXh0LWxpbmUgbm8tcGFyYW0tcmVhc3NpZ24gLS0g44GT44KM5Lul6ZmN5YWD44GuIE5vdGUg44Kq44OW44K444Kn44Kv44OI44Gv6KaL44Gm44Gv44GE44GR44Gq44GE44Gu44Gn44CB44GE44Gj44Gd5YaN5Luj5YWl44GX44Gf5pa544GM5a6J5YWoXG5cdFx0bm90ZSA9IGZpbHRlcmVkO1xuXG5cdFx0aWYgKHRoaXMudXNlcikge1xuXHRcdFx0aWYgKGlzUmVub3RlUGFja2VkKG5vdGUpICYmICFpc1F1b3RlUGFja2VkKG5vdGUpKSB7XG5cdFx0XHRcdGlmIChub3RlLnJlbm90ZSAmJiBPYmplY3Qua2V5cyhub3RlLnJlbm90ZS5yZWFjdGlvbnMpLmxlbmd0aCA+IDApIHtcblx0XHRcdFx0XHRjb25zdCBteVJlbm90ZVJlYWN0aW9uID0gYXdhaXQgdGhpcy5ub3RlRW50aXR5U2VydmljZS5wb3B1bGF0ZU15UmVhY3Rpb24obm90ZS5yZW5vdGUsIHRoaXMudXNlci5pZCk7XG5cdFx0XHRcdFx0bm90ZS5yZW5vdGUubXlSZWFjdGlvbiA9IG15UmVub3RlUmVhY3Rpb247XG5cdFx0XHRcdH1cblx0XHRcdH1cblx0XHR9XG5cblx0XHR0aGlzLnNlbmQoJ25vdGUnLCBub3RlKTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgZGlzcG9zZSgpOiB2b2lkIHtcblx0XHQvLyBVbnN1YnNjcmliZSBldmVudHNcblx0XHR0aGlzLnN1YnNjcmliZXIub2ZmKCdub3Rlc1N0cmVhbScsIHRoaXMub25Ob3RlKTtcblx0fVxufVxuIl0sIm5hbWVzIjpbIkluamVjdCIsIkluamVjdGFibGUiLCJTY29wZSIsIk1ldGFTZXJ2aWNlIiwiTm90ZUVudGl0eVNlcnZpY2UiLCJOb3RlU3RyZWFtaW5nSGlkaW5nU2VydmljZSIsImJpbmRUaGlzIiwiUm9sZVNlcnZpY2UiLCJpc1Jlbm90ZVBhY2tlZCIsImlzUXVvdGVQYWNrZWQiLCJDaGFubmVsIiwiUkVRVUVTVCIsIkh5YnJpZFRpbWVsaW5lQ2hhbm5lbCIsImNoTmFtZSIsInNob3VsZFNoYXJlIiwicmVxdWlyZUNyZWRlbnRpYWwiLCJraW5kIiwid2l0aFJlbm90ZXMiLCJ3aXRoUmVwbGllcyIsIndpdGhGaWxlcyIsInJlcXVlc3QiLCJtZXRhU2VydmljZSIsInJvbGVTZXJ2aWNlIiwibm90ZUVudGl0eVNlcnZpY2UiLCJub3RlU3RyZWFtaW5nSGlkaW5nU2VydmljZSIsImluaXQiLCJwYXJhbXMiLCJwb2xpY2llcyIsImdldFVzZXJQb2xpY2llcyIsInVzZXIiLCJpZCIsImx0bEF2YWlsYWJsZSIsInN1YnNjcmliZXIiLCJvbiIsIm9uTm90ZSIsIm5vdGUiLCJpc01lIiwidXNlcklkIiwiZmlsZUlkcyIsImxlbmd0aCIsImNoYW5uZWxJZCIsIk9iamVjdCIsImhhc093biIsImZvbGxvd2luZyIsImhvc3QiLCJ2aXNpYmlsaXR5IiwiZm9sbG93aW5nQ2hhbm5lbHMiLCJoYXMiLCJpc05vdGVWaXNpYmxlRm9yTWUiLCJpc05vdGVNdXRlZE9yQmxvY2tlZCIsInJlcGx5IiwicmVub3RlIiwiZmlsdGVyZWQiLCJmaWx0ZXIiLCJrZXlzIiwicmVhY3Rpb25zIiwibXlSZW5vdGVSZWFjdGlvbiIsInBvcHVsYXRlTXlSZWFjdGlvbiIsIm15UmVhY3Rpb24iLCJzZW5kIiwiZGlzcG9zZSIsIm9mZiIsInNjb3BlIiwiVFJBTlNJRU5UIl0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLE1BQU0sRUFBRUMsVUFBVSxFQUFFQyxLQUFLLFFBQVEsaUJBQWlCO0FBRTNELFNBQVNDLFdBQVcsUUFBUSxrQ0FBd0I7QUFDcEQsU0FBU0MsaUJBQWlCLFFBQVEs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