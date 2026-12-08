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
import { DI } from "../../../../di-symbols.js";
import { bindThis } from "../../../../decorators.js";
import { isRenotePacked, isQuotePacked } from "../../../../misc/is-renote.js";
import Channel from "../channel.js";
import { REQUEST } from "@nestjs/core";
export class UserListChannel extends Channel {
    userListsRepository;
    userListMembershipsRepository;
    noteEntityService;
    noteStreamingHidingService;
    chName = 'userList';
    static shouldShare = false;
    static requireCredential = false;
    listId;
    membershipsMap = {};
    listUsersClock;
    withFiles;
    withRenotes;
    constructor(userListsRepository, userListMembershipsRepository, request, noteEntityService, noteStreamingHidingService){
        super(request), this.userListsRepository = userListsRepository, this.userListMembershipsRepository = userListMembershipsRepository, this.noteEntityService = noteEntityService, this.noteStreamingHidingService = noteStreamingHidingService;
    //this.updateListUsers = this.updateListUsers.bind(this);
    //this.onNote = this.onNote.bind(this);
    }
    async init(params) {
        if (typeof params.listId !== 'string') return false;
        this.listId = params.listId;
        this.withFiles = !!(params.withFiles ?? false);
        this.withRenotes = !!(params.withRenotes ?? true);
        // Check existence and owner
        const listExist = await this.userListsRepository.exists({
            where: {
                id: this.listId,
                userId: this.user.id
            }
        });
        if (!listExist) return false;
        // Subscribe stream
        this.subscriber.on(`userListStream:${this.listId}`, this.send);
        this.subscriber.on('notesStream', this.onNote);
        this.updateListUsers();
        this.listUsersClock = setInterval(this.updateListUsers, 5000);
        return true;
    }
    async updateListUsers() {
        const memberships = await this.userListMembershipsRepository.find({
            where: {
                userListId: this.listId
            },
            select: [
                'userId'
            ]
        });
        const membershipsMap = {};
        for (const membership of memberships){
            membershipsMap[membership.userId] = {
                withReplies: membership.withReplies
            };
        }
        this.membershipsMap = membershipsMap;
    }
    async onNote(note) {
        const isMe = this.user.id === note.userId;
        // チャンネル投稿は無視する
        if (note.channelId) return;
        if (this.withFiles && (note.fileIds == null || note.fileIds.length === 0)) return;
        if (!Object.hasOwn(this.membershipsMap, note.userId)) return;
        if (!this.isNoteVisibleForMe(note)) return;
        if (note.reply) {
            const reply = note.reply;
            if (this.membershipsMap[note.userId]?.withReplies) {
                // 自分のフォローしていないユーザーの visibility: followers な投稿への返信は弾く
                if (reply.visibility === 'followers' && !Object.hasOwn(this.following, reply.userId)) return;
            } else {
                // 「チャンネル接続主への返信」でもなければ、「チャンネル接続主が行った返信」でもなければ、「投稿者の投稿者自身への返信」でもない場合
                if (reply.userId !== this.user.id && !isMe && reply.userId !== note.userId) return;
            }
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
        this.subscriber.off(`userListStream:${this.listId}`, this.send);
        this.subscriber.off('notesStream', this.onNote);
        clearInterval(this.listUsersClock);
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof JsonObject === "undefined" ? Object : JsonObject
    ]),
    _ts_metadata("design:returntype", Promise)
], UserListChannel.prototype, "init", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", []),
    _ts_metadata("design:returntype", Promise)
], UserListChannel.prototype, "updateListUsers", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof Packed === "undefined" ? Object : Packed
    ]),
    _ts_metadata("design:returntype", Promise)
], UserListChannel.prototype, "onNote", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", []),
    _ts_metadata("design:returntype", void 0)
], UserListChannel.prototype, "dispose", null);
UserListChannel = _ts_decorate([
    Injectable({
        scope: Scope.TRANSIENT
    }),
    _ts_param(0, Inject(DI.userListsRepository)),
    _ts_param(1, Inject(DI.userListMembershipsRepository)),
    _ts_param(2, Inject(REQUEST)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof UserListsRepository === "undefined" ? Object : UserListsRepository,
        typeof UserListMembershipsRepository === "undefined" ? Object : UserListMembershipsRepository,
        typeof ChannelRequest === "undefined" ? Object : ChannelRequest,
        typeof NoteEntityService === "undefined" ? Object : NoteEntityService,
        typeof NoteStreamingHidingService === "undefined" ? Object : NoteStreamingHidingService
    ])
], UserListChannel);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL3N0cmVhbS9jaGFubmVscy91c2VyLWxpc3QudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEluamVjdCwgSW5qZWN0YWJsZSwgU2NvcGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgdHlwZSB7IE1pVXNlckxpc3RNZW1iZXJzaGlwLCBVc2VyTGlzdE1lbWJlcnNoaXBzUmVwb3NpdG9yeSwgVXNlckxpc3RzUmVwb3NpdG9yeSB9IGZyb20gJ0AvbW9kZWxzL18uanMnO1xuaW1wb3J0IHR5cGUgeyBQYWNrZWQgfSBmcm9tICdAL21pc2MvanNvbi1zY2hlbWEuanMnO1xuaW1wb3J0IHsgTm90ZUVudGl0eVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvZW50aXRpZXMvTm90ZUVudGl0eVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgTm90ZVN0cmVhbWluZ0hpZGluZ1NlcnZpY2UgfSBmcm9tICcuLi9Ob3RlU3RyZWFtaW5nSGlkaW5nU2VydmljZS5qcyc7XG5pbXBvcnQgeyBESSB9IGZyb20gJ0AvZGktc3ltYm9scy5qcyc7XG5pbXBvcnQgeyBiaW5kVGhpcyB9IGZyb20gJ0AvZGVjb3JhdG9ycy5qcyc7XG5pbXBvcnQgeyBpc1Jlbm90ZVBhY2tlZCwgaXNRdW90ZVBhY2tlZCB9IGZyb20gJ0AvbWlzYy9pcy1yZW5vdGUuanMnO1xuaW1wb3J0IHR5cGUgeyBKc29uT2JqZWN0IH0gZnJvbSAnQC9taXNjL2pzb24tdmFsdWUuanMnO1xuaW1wb3J0IENoYW5uZWwsIHsgdHlwZSBDaGFubmVsUmVxdWVzdCB9IGZyb20gJy4uL2NoYW5uZWwuanMnO1xuaW1wb3J0IHsgUkVRVUVTVCB9IGZyb20gJ0BuZXN0anMvY29yZSc7XG5cbkBJbmplY3RhYmxlKHsgc2NvcGU6IFNjb3BlLlRSQU5TSUVOVCB9KVxuZXhwb3J0IGNsYXNzIFVzZXJMaXN0Q2hhbm5lbCBleHRlbmRzIENoYW5uZWwge1xuXHRwdWJsaWMgcmVhZG9ubHkgY2hOYW1lID0gJ3VzZXJMaXN0Jztcblx0cHVibGljIHN0YXRpYyBzaG91bGRTaGFyZSA9IGZhbHNlO1xuXHRwdWJsaWMgc3RhdGljIHJlcXVpcmVDcmVkZW50aWFsID0gZmFsc2UgYXMgY29uc3Q7XG5cdHByaXZhdGUgbGlzdElkOiBzdHJpbmc7XG5cdHByaXZhdGUgbWVtYmVyc2hpcHNNYXA6IFJlY29yZDxzdHJpbmcsIFBpY2s8TWlVc2VyTGlzdE1lbWJlcnNoaXAsICd3aXRoUmVwbGllcyc+IHwgdW5kZWZpbmVkPiA9IHt9O1xuXHRwcml2YXRlIGxpc3RVc2Vyc0Nsb2NrOiBOb2RlSlMuVGltZW91dDtcblx0cHJpdmF0ZSB3aXRoRmlsZXM6IGJvb2xlYW47XG5cdHByaXZhdGUgd2l0aFJlbm90ZXM6IGJvb2xlYW47XG5cblx0Y29uc3RydWN0b3IoXG5cdFx0QEluamVjdChESS51c2VyTGlzdHNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgdXNlckxpc3RzUmVwb3NpdG9yeTogVXNlckxpc3RzUmVwb3NpdG9yeSxcblxuXHRcdEBJbmplY3QoREkudXNlckxpc3RNZW1iZXJzaGlwc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSB1c2VyTGlzdE1lbWJlcnNoaXBzUmVwb3NpdG9yeTogVXNlckxpc3RNZW1iZXJzaGlwc1JlcG9zaXRvcnksXG5cblx0XHRASW5qZWN0KFJFUVVFU1QpXG5cdFx0cmVxdWVzdDogQ2hhbm5lbFJlcXVlc3QsXG5cblx0XHRwcml2YXRlIG5vdGVFbnRpdHlTZXJ2aWNlOiBOb3RlRW50aXR5U2VydmljZSxcblx0XHRwcml2YXRlIG5vdGVTdHJlYW1pbmdIaWRpbmdTZXJ2aWNlOiBOb3RlU3RyZWFtaW5nSGlkaW5nU2VydmljZSxcblx0KSB7XG5cdFx0c3VwZXIocmVxdWVzdCk7XG5cdFx0Ly90aGlzLnVwZGF0ZUxpc3RVc2VycyA9IHRoaXMudXBkYXRlTGlzdFVzZXJzLmJpbmQodGhpcyk7XG5cdFx0Ly90aGlzLm9uTm90ZSA9IHRoaXMub25Ob3RlLmJpbmQodGhpcyk7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIGluaXQocGFyYW1zOiBKc29uT2JqZWN0KTogUHJvbWlzZTxib29sZWFuPiB7XG5cdFx0aWYgKHR5cGVvZiBwYXJhbXMubGlzdElkICE9PSAnc3RyaW5nJykgcmV0dXJuIGZhbHNlO1xuXHRcdHRoaXMubGlzdElkID0gcGFyYW1zLmxpc3RJZDtcblx0XHR0aGlzLndpdGhGaWxlcyA9ICEhKHBhcmFtcy53aXRoRmlsZXMgPz8gZmFsc2UpO1xuXHRcdHRoaXMud2l0aFJlbm90ZXMgPSAhIShwYXJhbXMud2l0aFJlbm90ZXMgPz8gdHJ1ZSk7XG5cblx0XHQvLyBDaGVjayBleGlzdGVuY2UgYW5kIG93bmVyXG5cdFx0Y29uc3QgbGlzdEV4aXN0ID0gYXdhaXQgdGhpcy51c2VyTGlzdHNSZXBvc2l0b3J5LmV4aXN0cyh7XG5cdFx0XHR3aGVyZToge1xuXHRcdFx0XHRpZDogdGhpcy5saXN0SWQsXG5cdFx0XHRcdHVzZXJJZDogdGhpcy51c2VyIS5pZCxcblx0XHRcdH0sXG5cdFx0fSk7XG5cdFx0aWYgKCFsaXN0RXhpc3QpIHJldHVybiBmYWxzZTtcblxuXHRcdC8vIFN1YnNjcmliZSBzdHJlYW1cblx0XHR0aGlzLnN1YnNjcmliZXIub24oYHVzZXJMaXN0U3RyZWFtOiR7dGhpcy5saXN0SWR9YCwgdGhpcy5zZW5kKTtcblxuXHRcdHRoaXMuc3Vic2NyaWJlci5vbignbm90ZXNTdHJlYW0nLCB0aGlzLm9uTm90ZSk7XG5cblx0XHR0aGlzLnVwZGF0ZUxpc3RVc2VycygpO1xuXHRcdHRoaXMubGlzdFVzZXJzQ2xvY2sgPSBzZXRJbnRlcnZhbCh0aGlzLnVwZGF0ZUxpc3RVc2VycywgNTAwMCk7XG5cblx0XHRyZXR1cm4gdHJ1ZTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwcml2YXRlIGFzeW5jIHVwZGF0ZUxpc3RVc2VycygpIHtcblx0XHRjb25zdCBtZW1iZXJzaGlwcyA9IGF3YWl0IHRoaXMudXNlckxpc3RNZW1iZXJzaGlwc1JlcG9zaXRvcnkuZmluZCh7XG5cdFx0XHR3aGVyZToge1xuXHRcdFx0XHR1c2VyTGlzdElkOiB0aGlzLmxpc3RJZCxcblx0XHRcdH0sXG5cdFx0XHRzZWxlY3Q6IFsndXNlcklkJ10sXG5cdFx0fSk7XG5cblx0XHRjb25zdCBtZW1iZXJzaGlwc01hcDogUmVjb3JkPHN0cmluZywgUGljazxNaVVzZXJMaXN0TWVtYmVyc2hpcCwgJ3dpdGhSZXBsaWVzJz4gfCB1bmRlZmluZWQ+ID0ge307XG5cdFx0Zm9yIChjb25zdCBtZW1iZXJzaGlwIG9mIG1lbWJlcnNoaXBzKSB7XG5cdFx0XHRtZW1iZXJzaGlwc01hcFttZW1iZXJzaGlwLnVzZXJJZF0gPSB7XG5cdFx0XHRcdHdpdGhSZXBsaWVzOiBtZW1iZXJzaGlwLndpdGhSZXBsaWVzLFxuXHRcdFx0fTtcblx0XHR9XG5cdFx0dGhpcy5tZW1iZXJzaGlwc01hcCA9IG1lbWJlcnNoaXBzTWFwO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHByaXZhdGUgYXN5bmMgb25Ob3RlKG5vdGU6IFBhY2tlZDwnTm90ZSc+KSB7XG5cdFx0Y29uc3QgaXNNZSA9IHRoaXMudXNlciEuaWQgPT09IG5vdGUudXNlcklkO1xuXG5cdFx0Ly8g44OB44Oj44Oz44ON44Or5oqV56i/44Gv54Sh6KaW44GZ44KLXG5cdFx0aWYgKG5vdGUuY2hhbm5lbElkKSByZXR1cm47XG5cblx0XHRpZiAodGhpcy53aXRoRmlsZXMgJiYgKG5vdGUuZmlsZUlkcyA9PSBudWxsIHx8IG5vdGUuZmlsZUlkcy5sZW5ndGggPT09IDApKSByZXR1cm47XG5cblx0XHRpZiAoIU9iamVjdC5oYXNPd24odGhpcy5tZW1iZXJzaGlwc01hcCwgbm90ZS51c2VySWQpKSByZXR1cm47XG5cblx0XHRpZiAoIXRoaXMuaXNOb3RlVmlzaWJsZUZvck1lKG5vdGUpKSByZXR1cm47XG5cblx0XHRpZiAobm90ZS5yZXBseSkge1xuXHRcdFx0Y29uc3QgcmVwbHkgPSBub3RlLnJlcGx5O1xuXHRcdFx0aWYgKHRoaXMubWVtYmVyc2hpcHNNYXBbbm90ZS51c2VySWRdPy53aXRoUmVwbGllcykge1xuXHRcdFx0XHQvLyDoh6rliIbjga7jg5Xjgqnjg63jg7zjgZfjgabjgYTjgarjgYTjg6bjg7zjgrbjg7zjga4gdmlzaWJpbGl0eTogZm9sbG93ZXJzIOOBquaKleeov+OBuOOBrui/lOS/oeOBr+W8vuOBj1xuXHRcdFx0XHRpZiAocmVwbHkudmlzaWJpbGl0eSA9PT0gJ2ZvbGxvd2VycycgJiYgIU9iamVjdC5oYXNPd24odGhpcy5mb2xsb3dpbmcsIHJlcGx5LnVzZXJJZCkpIHJldHVybjtcblx0XHRcdH0gZWxzZSB7XG5cdFx0XHRcdC8vIOOAjOODgeODo+ODs+ODjeODq+aOpee2muS4u+OBuOOBrui/lOS/oeOAjeOBp+OCguOBquOBkeOCjOOBsOOAgeOAjOODgeODo+ODs+ODjeODq+aOpee2muS4u+OBjOihjOOBo+OBn+i/lOS/oeOAjeOBp+OCguOBquOBkeOCjOOBsOOAgeOAjOaKleeov+iAheOBruaKleeov+iAheiHqui6q+OBuOOBrui/lOS/oeOAjeOBp+OCguOBquOBhOWgtOWQiFxuXHRcdFx0XHRpZiAocmVwbHkudXNlcklkICE9PSB0aGlzLnVzZXIhLmlkICYmICFpc01lICYmIHJlcGx5LnVzZXJJZCAhPT0gbm90ZS51c2VySWQpIHJldHVybjtcblx0XHRcdH1cblx0XHR9XG5cblx0XHRpZiAoaXNSZW5vdGVQYWNrZWQobm90ZSkgJiYgIWlzUXVvdGVQYWNrZWQobm90ZSkgJiYgIXRoaXMud2l0aFJlbm90ZXMpIHJldHVybjtcblxuXHRcdGlmICh0aGlzLmlzTm90ZU11dGVkT3JCbG9ja2VkKG5vdGUpKSByZXR1cm47XG5cblx0XHRjb25zdCBmaWx0ZXJlZCA9IGF3YWl0IHRoaXMubm90ZVN0cmVhbWluZ0hpZGluZ1NlcnZpY2UuZmlsdGVyKG5vdGUsIHRoaXMudXNlcj8uaWQgPz8gbnVsbCk7XG5cdFx0aWYgKCFmaWx0ZXJlZCkgcmV0dXJuO1xuXHRcdC8vIGVzbGludC1kaXNhYmxlLW5leHQtbGluZSBuby1wYXJhbS1yZWFzc2lnbiAtLSDjgZPjgozku6XpmY3lhYPjga4gTm90ZSDjgqrjg5bjgrjjgqfjgq/jg4jjga/opovjgabjga/jgYTjgZHjgarjgYTjga7jgafjgIHjgYTjgaPjgZ3lho3ku6PlhaXjgZfjgZ/mlrnjgYzlronlhahcblx0XHRub3RlID0gZmlsdGVyZWQ7XG5cblx0XHRpZiAodGhpcy51c2VyKSB7XG5cdFx0XHRpZiAoaXNSZW5vdGVQYWNrZWQobm90ZSkgJiYgIWlzUXVvdGVQYWNrZWQobm90ZSkpIHtcblx0XHRcdFx0aWYgKG5vdGUucmVub3RlICYmIE9iamVjdC5rZXlzKG5vdGUucmVub3RlLnJlYWN0aW9ucykubGVuZ3RoID4gMCkge1xuXHRcdFx0XHRcdGNvbnN0IG15UmVub3RlUmVhY3Rpb24gPSBhd2FpdCB0aGlzLm5vdGVFbnRpdHlTZXJ2aWNlLnBvcHVsYXRlTXlSZWFjdGlvbihub3RlLnJlbm90ZSwgdGhpcy51c2VyLmlkKTtcblx0XHRcdFx0XHRub3RlLnJlbm90ZS5teVJlYWN0aW9uID0gbXlSZW5vdGVSZWFjdGlvbjtcblx0XHRcdFx0fVxuXHRcdFx0fVxuXHRcdH1cblxuXHRcdHRoaXMuc2VuZCgnbm90ZScsIG5vdGUpO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBkaXNwb3NlKCkge1xuXHRcdC8vIFVuc3Vic2NyaWJlIGV2ZW50c1xuXHRcdHRoaXMuc3Vic2NyaWJlci5vZmYoYHVzZXJMaXN0U3RyZWFtOiR7dGhpcy5saXN0SWR9YCwgdGhpcy5zZW5kKTtcblx0XHR0aGlzLnN1YnNjcmliZXIub2ZmKCdub3Rlc1N0cmVhbScsIHRoaXMub25Ob3RlKTtcblxuXHRcdGNsZWFySW50ZXJ2YWwodGhpcy5saXN0VXNlcnNDbG9jayk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJJbmplY3QiLCJJbmplY3RhYmxlIiwiU2NvcGUiLCJOb3RlRW50aXR5U2VydmljZSIsIk5vdGVTdHJlYW1pbmdIaWRpbmdTZXJ2aWNlIiwiREkiLCJiaW5kVGhpcyIsImlzUmVub3RlUGFja2VkIiwiaXNRdW90ZVBhY2tlZCIsIkNoYW5uZWwiLCJSRVFVRVNUIiwiVXNlckxpc3RDaGFubmVsIiwiY2hOYW1lIiwic2hvdWxkU2hhcmUiLCJyZXF1aXJlQ3JlZGVudGlhbCIsImxpc3RJZCIsIm1lbWJlcnNoaXBzTWFwIiwibGlzdFVzZXJzQ2xvY2siLCJ3aXRoRmlsZXMiLCJ3aXRoUmVub3RlcyIsInVzZXJMaXN0c1JlcG9zaXRvcnkiLCJ1c2VyTGlzdE1lbWJlcnNoaXBzUmVwb3NpdG9yeSIsInJlcXVlc3QiLCJub3RlRW50aXR5U2VydmljZSIsIm5vdGVTdHJlYW1pbmdIaWRpbmdTZXJ2aWNlIiwiaW5pdCIsInBhcmFtcyIsImxpc3RFeGlzdCIsImV4aXN0cyIsIndoZXJlIiwiaWQiLCJ1c2VySWQiLCJ1c2VyIiwic3Vic2NyaWJlciIsIm9uIiwic2VuZCIsIm9uTm90ZSIsInVwZGF0ZUxpc3RVc2VycyIsInNldEludGVydmFsIiwibWVtYmVyc2hpcHMiLCJmaW5kIiwidXNlckxpc3RJZCIsInNlbGVjdCIsIm1lbWJlcnNoaXAiLCJ3aXRoUmVwbGllcyIsIm5vdGUiLCJpc01lIiwiY2hhbm5lbElkIiwiZmlsZUlkcyIsImxlbmd0aCIsIk9iamVjdCIsImhhc093biIsImlzTm90ZVZpc2libGVGb3JNZSIsInJlcGx5IiwidmlzaWJpbGl0eSIsImZvbGxvd2luZyIsImlzTm90ZU11dGVkT3JCbG9ja2VkIiwiZmlsdGVyZWQiLCJmaWx0ZXIiLCJyZW5vdGUiLCJrZXlzIiwicmVhY3Rpb25zIiwibXlSZW5vdGVSZWFjdGlvbiIsInBvcHVsYXRlTXlSZWFjdGlvbiIsIm15UmVhY3Rpb24iLCJkaXNwb3NlIiwib2ZmIiwiY2xlYXJJbnRlcnZhbCIsInNjb3BlIiwiVFJBTlNJRU5UIl0sIm1hcHBpbmdzIjoiOzs7Ozs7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