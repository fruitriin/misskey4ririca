function _ts_decorate(decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for(var i = decorators.length - 1; i >= 0; i--)if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
}
function _ts_metadata(k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
}
/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */ import { bindThis } from "../../../decorators.js";
import { isInstanceMuted } from "../../../misc/is-instance-muted.js";
import { isUserRelated } from "../../../misc/is-user-related.js";
import { isQuotePacked, isRenotePacked } from "../../../misc/is-renote.js";
import { isChannelRelated } from "../../../misc/is-channel-related.js";
/**
 * Stream channel
 */ // eslint-disable-next-line import/no-default-export
export default class Channel {
    connection;
    id;
    static shouldShare;
    static requireCredential;
    static kind;
    get user() {
        return this.connection.user;
    }
    get userProfile() {
        return this.connection.userProfile;
    }
    get following() {
        return this.connection.following;
    }
    get userIdsWhoMeMuting() {
        return this.connection.userIdsWhoMeMuting;
    }
    get userIdsWhoMeMutingRenotes() {
        return this.connection.userIdsWhoMeMutingRenotes;
    }
    get userIdsWhoBlockingMe() {
        return this.connection.userIdsWhoBlockingMe;
    }
    get userMutedInstances() {
        return this.connection.userMutedInstances;
    }
    get followingChannels() {
        return this.connection.followingChannels;
    }
    get mutingChannels() {
        return this.connection.mutingChannels;
    }
    get subscriber() {
        return this.connection.subscriber;
    }
    isNoteVisibleForMe(note) {
        // This code must always be synchronized with the checks in QueryService.generateVisibilityQuery.
        const meId = this.connection.user?.id ?? null;
        // visibility が specified かつ自分が指定されていなかったら非表示
        if (note.visibility === 'specified') {
            if (meId == null) {
                return false;
            } else if (meId === note.userId) {
                return true;
            } else {
                // 指定されているかどうか
                return note.visibleUserIds?.some((id)=>meId === id) ?? false;
            }
        }
        // visibility が followers かつ自分が投稿者のフォロワーでなかったら非表示
        if (note.visibility === 'followers') {
            if (meId == null) {
                return false;
            } else if (meId === note.userId) {
                return true;
            } else if (note.reply && meId === note.reply.userId) {
                // 自分の投稿に対するリプライ
                return true;
            } else if (note.mentions && note.mentions.some((id)=>meId === id)) {
                // 自分へのメンション
                return true;
            } else {
                // フォロワーかどうか
                return Object.hasOwn(this.following, note.userId);
            }
        }
        return true;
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
        // 流れてきたNoteがミュートしているチャンネルと関わる
        if (isChannelRelated(note, this.mutingChannels)) return true;
        return false;
    }
    constructor(request){
        this.id = request.id;
        this.connection = request.connection;
    }
    send(typeOrPayload, payload) {
        const type = payload === undefined ? typeOrPayload.type : typeOrPayload;
        const body = payload === undefined ? typeOrPayload.body : payload;
        this.connection.sendMessageToWs('channel', {
            id: this.id,
            type: type,
            body: body
        });
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        typeof JsonValue === "undefined" ? Object : JsonValue
    ]),
    _ts_metadata("design:returntype", void 0)
], Channel.prototype, "send", null);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL3N0cmVhbS9jaGFubmVsLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBiaW5kVGhpcyB9IGZyb20gJ0AvZGVjb3JhdG9ycy5qcyc7XG5pbXBvcnQgeyBpc0luc3RhbmNlTXV0ZWQgfSBmcm9tICdAL21pc2MvaXMtaW5zdGFuY2UtbXV0ZWQuanMnO1xuaW1wb3J0IHsgaXNVc2VyUmVsYXRlZCB9IGZyb20gJ0AvbWlzYy9pcy11c2VyLXJlbGF0ZWQuanMnO1xuaW1wb3J0IHsgaXNRdW90ZVBhY2tlZCwgaXNSZW5vdGVQYWNrZWQgfSBmcm9tICdAL21pc2MvaXMtcmVub3RlLmpzJztcbmltcG9ydCB7IGlzQ2hhbm5lbFJlbGF0ZWQgfSBmcm9tICdAL21pc2MvaXMtY2hhbm5lbC1yZWxhdGVkLmpzJztcbmltcG9ydCB0eXBlIHsgQXdhaXRhYmxlIH0gZnJvbSAnQC90eXBlcy5qcyc7XG5pbXBvcnQgdHlwZSB7IFBhY2tlZCB9IGZyb20gJ0AvbWlzYy9qc29uLXNjaGVtYS5qcyc7XG5pbXBvcnQgdHlwZSB7IEpzb25PYmplY3QsIEpzb25WYWx1ZSB9IGZyb20gJ0AvbWlzYy9qc29uLXZhbHVlLmpzJztcbmltcG9ydCB0eXBlIENvbm5lY3Rpb24gZnJvbSAnLi9Db25uZWN0aW9uLmpzJztcblxuLyoqXG4gKiBTdHJlYW0gY2hhbm5lbFxuICovXG4vLyBlc2xpbnQtZGlzYWJsZS1uZXh0LWxpbmUgaW1wb3J0L25vLWRlZmF1bHQtZXhwb3J0XG5leHBvcnQgZGVmYXVsdCBhYnN0cmFjdCBjbGFzcyBDaGFubmVsIHtcblx0cHJvdGVjdGVkIGNvbm5lY3Rpb246IENvbm5lY3Rpb247XG5cdHB1YmxpYyBpZDogc3RyaW5nO1xuXHRwdWJsaWMgYWJzdHJhY3QgcmVhZG9ubHkgY2hOYW1lOiBzdHJpbmc7XG5cdHB1YmxpYyBzdGF0aWMgcmVhZG9ubHkgc2hvdWxkU2hhcmU6IGJvb2xlYW47XG5cdHB1YmxpYyBzdGF0aWMgcmVhZG9ubHkgcmVxdWlyZUNyZWRlbnRpYWw6IGJvb2xlYW47XG5cdHB1YmxpYyBzdGF0aWMgcmVhZG9ubHkga2luZDogc3RyaW5nIHwgbnVsbDtcblxuXHRwcm90ZWN0ZWQgZ2V0IHVzZXIoKSB7XG5cdFx0cmV0dXJuIHRoaXMuY29ubmVjdGlvbi51c2VyO1xuXHR9XG5cblx0cHJvdGVjdGVkIGdldCB1c2VyUHJvZmlsZSgpIHtcblx0XHRyZXR1cm4gdGhpcy5jb25uZWN0aW9uLnVzZXJQcm9maWxlO1xuXHR9XG5cblx0cHJvdGVjdGVkIGdldCBmb2xsb3dpbmcoKSB7XG5cdFx0cmV0dXJuIHRoaXMuY29ubmVjdGlvbi5mb2xsb3dpbmc7XG5cdH1cblxuXHRwcm90ZWN0ZWQgZ2V0IHVzZXJJZHNXaG9NZU11dGluZygpIHtcblx0XHRyZXR1cm4gdGhpcy5jb25uZWN0aW9uLnVzZXJJZHNXaG9NZU11dGluZztcblx0fVxuXG5cdHByb3RlY3RlZCBnZXQgdXNlcklkc1dob01lTXV0aW5nUmVub3RlcygpIHtcblx0XHRyZXR1cm4gdGhpcy5jb25uZWN0aW9uLnVzZXJJZHNXaG9NZU11dGluZ1Jlbm90ZXM7XG5cdH1cblxuXHRwcm90ZWN0ZWQgZ2V0IHVzZXJJZHNXaG9CbG9ja2luZ01lKCkge1xuXHRcdHJldHVybiB0aGlzLmNvbm5lY3Rpb24udXNlcklkc1dob0Jsb2NraW5nTWU7XG5cdH1cblxuXHRwcm90ZWN0ZWQgZ2V0IHVzZXJNdXRlZEluc3RhbmNlcygpIHtcblx0XHRyZXR1cm4gdGhpcy5jb25uZWN0aW9uLnVzZXJNdXRlZEluc3RhbmNlcztcblx0fVxuXG5cdHByb3RlY3RlZCBnZXQgZm9sbG93aW5nQ2hhbm5lbHMoKSB7XG5cdFx0cmV0dXJuIHRoaXMuY29ubmVjdGlvbi5mb2xsb3dpbmdDaGFubmVscztcblx0fVxuXG5cdHByb3RlY3RlZCBnZXQgbXV0aW5nQ2hhbm5lbHMoKSB7XG5cdFx0cmV0dXJuIHRoaXMuY29ubmVjdGlvbi5tdXRpbmdDaGFubmVscztcblx0fVxuXG5cdHByb3RlY3RlZCBnZXQgc3Vic2NyaWJlcigpIHtcblx0XHRyZXR1cm4gdGhpcy5jb25uZWN0aW9uLnN1YnNjcmliZXI7XG5cdH1cblxuXHRwcm90ZWN0ZWQgaXNOb3RlVmlzaWJsZUZvck1lKG5vdGU6IFBhY2tlZDwnTm90ZSc+KTogYm9vbGVhbiB7XG5cdFx0Ly8gVGhpcyBjb2RlIG11c3QgYWx3YXlzIGJlIHN5bmNocm9uaXplZCB3aXRoIHRoZSBjaGVja3MgaW4gUXVlcnlTZXJ2aWNlLmdlbmVyYXRlVmlzaWJpbGl0eVF1ZXJ5LlxuXHRcdGNvbnN0IG1lSWQgPSB0aGlzLmNvbm5lY3Rpb24udXNlcj8uaWQgPz8gbnVsbDtcblxuXHRcdC8vIHZpc2liaWxpdHkg44GMIHNwZWNpZmllZCDjgYvjgaToh6rliIbjgYzmjIflrprjgZXjgozjgabjgYTjgarjgYvjgaPjgZ/jgonpnZ7ooajnpLpcblx0XHRpZiAobm90ZS52aXNpYmlsaXR5ID09PSAnc3BlY2lmaWVkJykge1xuXHRcdFx0aWYgKG1lSWQgPT0gbnVsbCkge1xuXHRcdFx0XHRyZXR1cm4gZmFsc2U7XG5cdFx0XHR9IGVsc2UgaWYgKG1lSWQgPT09IG5vdGUudXNlcklkKSB7XG5cdFx0XHRcdHJldHVybiB0cnVlO1xuXHRcdFx0fSBlbHNlIHtcblx0XHRcdFx0Ly8g5oyH5a6a44GV44KM44Gm44GE44KL44GL44Gp44GG44GLXG5cdFx0XHRcdHJldHVybiBub3RlLnZpc2libGVVc2VySWRzPy5zb21lKGlkID0+IG1lSWQgPT09IGlkKSA/PyBmYWxzZTtcblx0XHRcdH1cblx0XHR9XG5cblx0XHQvLyB2aXNpYmlsaXR5IOOBjCBmb2xsb3dlcnMg44GL44Gk6Ieq5YiG44GM5oqV56i/6ICF44Gu44OV44Kp44Ot44Ov44O844Gn44Gq44GL44Gj44Gf44KJ6Z2e6KGo56S6XG5cdFx0aWYgKG5vdGUudmlzaWJpbGl0eSA9PT0gJ2ZvbGxvd2VycycpIHtcblx0XHRcdGlmIChtZUlkID09IG51bGwpIHtcblx0XHRcdFx0cmV0dXJuIGZhbHNlO1xuXHRcdFx0fSBlbHNlIGlmIChtZUlkID09PSBub3RlLnVzZXJJZCkge1xuXHRcdFx0XHRyZXR1cm4gdHJ1ZTtcblx0XHRcdH0gZWxzZSBpZiAobm90ZS5yZXBseSAmJiAobWVJZCA9PT0gbm90ZS5yZXBseS51c2VySWQpKSB7XG5cdFx0XHRcdC8vIOiHquWIhuOBruaKleeov+OBq+WvvuOBmeOCi+ODquODl+ODqeOCpFxuXHRcdFx0XHRyZXR1cm4gdHJ1ZTtcblx0XHRcdH0gZWxzZSBpZiAobm90ZS5tZW50aW9ucyAmJiBub3RlLm1lbnRpb25zLnNvbWUoaWQgPT4gbWVJZCA9PT0gaWQpKSB7XG5cdFx0XHRcdC8vIOiHquWIhuOBuOOBruODoeODs+OCt+ODp+ODs1xuXHRcdFx0XHRyZXR1cm4gdHJ1ZTtcblx0XHRcdH0gZWxzZSB7XG5cdFx0XHRcdC8vIOODleOCqeODreODr+ODvOOBi+OBqeOBhuOBi1xuXHRcdFx0XHRyZXR1cm4gT2JqZWN0Lmhhc093bih0aGlzLmZvbGxvd2luZywgbm90ZS51c2VySWQpO1xuXHRcdFx0fVxuXHRcdH1cblxuXHRcdHJldHVybiB0cnVlO1xuXHR9XG5cblx0Lypcblx0ICog44Of44Ol44O844OI44Go44OW44Ot44OD44Kv44GV44KM44Gm44KL44KS5Yem55CG44GZ44KLXG5cdCAqL1xuXHRwcm90ZWN0ZWQgaXNOb3RlTXV0ZWRPckJsb2NrZWQobm90ZTogUGFja2VkPCdOb3RlJz4pOiBib29sZWFuIHtcblx0XHQvLyDmtYHjgozjgabjgY3jgZ9Ob3Rl44GM44Kk44Oz44K544K/44Oz44K544Of44Ol44O844OI44GX44Gf44Kk44Oz44K544K/44Oz44K544GM6Zai44KP44KLXG5cdFx0aWYgKGlzSW5zdGFuY2VNdXRlZChub3RlLCBuZXcgU2V0PHN0cmluZz4odGhpcy51c2VyUHJvZmlsZT8ubXV0ZWRJbnN0YW5jZXMgPz8gW10pKSkgcmV0dXJuIHRydWU7XG5cblx0XHQvLyDmtYHjgozjgabjgY3jgZ9Ob3Rl44GM44Of44Ol44O844OI44GX44Gm44GE44KL44Om44O844K244O844GM6Zai44KP44KLXG5cdFx0aWYgKGlzVXNlclJlbGF0ZWQobm90ZSwgdGhpcy51c2VySWRzV2hvTWVNdXRpbmcpKSByZXR1cm4gdHJ1ZTtcblx0XHQvLyDmtYHjgozjgabjgY3jgZ9Ob3Rl44GM44OW44Ot44OD44Kv44GV44KM44Gm44GE44KL44Om44O844K244O844GM6Zai44KP44KLXG5cdFx0aWYgKGlzVXNlclJlbGF0ZWQobm90ZSwgdGhpcy51c2VySWRzV2hvQmxvY2tpbmdNZSkpIHJldHVybiB0cnVlO1xuXG5cdFx0Ly8g5rWB44KM44Gm44GN44GfTm90ZeOBjOODquODjuODvOODiOOCkuODn+ODpeODvOODiOOBl+OBpuOCi+ODpuODvOOCtuOBjOihjOOBo+OBn+OCguOBrlxuXHRcdGlmIChpc1Jlbm90ZVBhY2tlZChub3RlKSAmJiAhaXNRdW90ZVBhY2tlZChub3RlKSAmJiB0aGlzLnVzZXJJZHNXaG9NZU11dGluZ1Jlbm90ZXMuaGFzKG5vdGUudXNlci5pZCkpIHJldHVybiB0cnVlO1xuXG5cdFx0Ly8g5rWB44KM44Gm44GN44GfTm90ZeOBjOODn+ODpeODvOODiOOBl+OBpuOBhOOCi+ODgeODo+ODs+ODjeODq+OBqOmWouOCj+OCi1xuXHRcdGlmIChpc0NoYW5uZWxSZWxhdGVkKG5vdGUsIHRoaXMubXV0aW5nQ2hhbm5lbHMpKSByZXR1cm4gdHJ1ZTtcblxuXHRcdHJldHVybiBmYWxzZTtcblx0fVxuXG5cdGNvbnN0cnVjdG9yKHJlcXVlc3Q6IENoYW5uZWxSZXF1ZXN0KSB7XG5cdFx0dGhpcy5pZCA9IHJlcXVlc3QuaWQ7XG5cdFx0dGhpcy5jb25uZWN0aW9uID0gcmVxdWVzdC5jb25uZWN0aW9uO1xuXHR9XG5cblx0cHVibGljIHNlbmQocGF5bG9hZDogeyB0eXBlOiBzdHJpbmcsIGJvZHk6IEpzb25WYWx1ZSB9KTogdm9pZDtcblx0cHVibGljIHNlbmQodHlwZTogc3RyaW5nLCBwYXlsb2FkOiBKc29uVmFsdWUpOiB2b2lkO1xuXHRAYmluZFRoaXNcblx0cHVibGljIHNlbmQodHlwZU9yUGF5bG9hZDogeyB0eXBlOiBzdHJpbmcsIGJvZHk6IEpzb25WYWx1ZSB9IHwgc3RyaW5nLCBwYXlsb2FkPzogSnNvblZhbHVlKSB7XG5cdFx0Y29uc3QgdHlwZSA9IHBheWxvYWQgPT09IHVuZGVmaW5lZCA/ICh0eXBlT3JQYXlsb2FkIGFzIHsgdHlwZTogc3RyaW5nLCBib2R5OiBKc29uVmFsdWUgfSkudHlwZSA6ICh0eXBlT3JQYXlsb2FkIGFzIHN0cmluZyk7XG5cdFx0Y29uc3QgYm9keSA9IHBheWxvYWQgPT09IHVuZGVmaW5lZCA/ICh0eXBlT3JQYXlsb2FkIGFzIHsgdHlwZTogc3RyaW5nLCBib2R5OiBKc29uVmFsdWUgfSkuYm9keSA6IHBheWxvYWQ7XG5cblx0XHR0aGlzLmNvbm5lY3Rpb24uc2VuZE1lc3NhZ2VUb1dzKCdjaGFubmVsJywge1xuXHRcdFx0aWQ6IHRoaXMuaWQsXG5cdFx0XHR0eXBlOiB0eXBlLFxuXHRcdFx0Ym9keTogYm9keSxcblx0XHR9KTtcblx0fVxuXG5cdC8qKlxuXHQgKiDjg4Hjg6Pjg7Pjg43jg6vjga7liJ3mnJ/ljJblh6bnkIbvvIjmjqXntprmmYLngrnjgafjga7mjqXntprlj6/lkKbjg4Hjgqfjg4Pjgq/jgpLlhbzjga3jgovvvIlcblx0ICpcblx0ICogLSBgdm9pZCAvIFByb21pc2U8dm9pZD5gIOOCkui/lOOBmeWgtOWQiOOBr+OAgeODgeOCp+ODg+OCr+OBquOBl1xuXHQgKiAtIGB0cnVlIC8gUHJvbWlzZTx0cnVlPmAg44KS6L+U44GZ5aC05ZCI44Gv44CB5o6l57aa5Y+v6IO9XG5cdCAqIC0gYGZhbHNlIC8gUHJvbWlzZTxmYWxzZT5gIOOCkui/lOOBmeWgtOWQiOOBr+OAgeaOpee2muS4jeWPr++8iOaOpee2muOCkuWIh+aWre+8iVxuXHQgKi9cblx0cHVibGljIGFic3RyYWN0IGluaXQocGFyYW1zOiBKc29uT2JqZWN0KTogQXdhaXRhYmxlPHZvaWQgfCBib29sZWFuPjtcblxuXHRwdWJsaWMgZGlzcG9zZT8oKTogdm9pZDtcblxuXHRwdWJsaWMgb25NZXNzYWdlPyh0eXBlOiBzdHJpbmcsIGJvZHk6IEpzb25WYWx1ZSk6IHZvaWQ7XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgQ2hhbm5lbFJlcXVlc3Qge1xuXHRpZDogc3RyaW5nLFxuXHRjb25uZWN0aW9uOiBDb25uZWN0aW9uLFxufVxuXG5leHBvcnQgaW50ZXJmYWNlIENoYW5uZWxDb25zdHJ1Y3RvcjxUIGV4dGVuZHMgYm9vbGVhbj4ge1xuXHRuZXcoLi4uYXJnczogYW55W10pOiBDaGFubmVsO1xuXHRzaG91bGRTaGFyZTogYm9vbGVhbjtcblx0cmVxdWlyZUNyZWRlbnRpYWw6IFQ7XG5cdGtpbmQ6IFQgZXh0ZW5kcyB0cnVlID8gc3RyaW5nIDogc3RyaW5nIHwgbnVsbCB8IHVuZGVmaW5lZDtcbn1cbiJdLCJuYW1lcyI6WyJiaW5kVGhpcyIsImlzSW5zdGFuY2VNdXRlZCIsImlzVXNlclJlbGF0ZWQiLCJpc1F1b3RlUGFja2VkIiwiaXNSZW5vdGVQYWNrZWQiLCJpc0NoYW5uZWxSZWxhdGVkIiwiQ2hhbm5lbCIsImNvbm5lY3Rpb24iLCJpZCIsInNob3VsZFNoYXJlIiwicmVxdWlyZUNyZWRlbnRpYWwiLCJraW5kIiwidXNlciIsInVzZXJQcm9maWxlIiwiZm9sbG93aW5nIiwidXNlcklkc1dob01lTXV0aW5nIiwidXNlcklkc1dob01lTXV0aW5nUmVub3RlcyIsInVzZXJJZHNXaG9CbG9ja2luZ01lIiwidXNlck11dGVkSW5zdGFuY2VzIiwiZm9sbG93aW5nQ2hhbm5lbHMiLCJtdXRpbmdDaGFubmVscyIsInN1YnNjcmliZXIiLCJpc05vdGVWaXNpYmxlRm9yTWUiLCJub3RlIiwibWVJZCIsInZpc2liaWxpdHkiLCJ1c2VySWQiLCJ2aXNpYmxlVXNlcklkcyIsInNvbWUiLCJyZXBseSIsIm1lbnRpb25zIiwiT2JqZWN0IiwiaGFzT3duIiwiaXNOb3RlTXV0ZWRPckJsb2NrZWQiLCJTZXQiLCJtdXRlZEluc3RhbmNlcyIsImhhcyIsInJlcXVlc3QiLCJzZW5kIiwidHlwZU9yUGF5bG9hZCIsInBheWxvYWQiLCJ0eXBlIiwidW5kZWZpbmVkIiwiYm9keSIsInNlbmRNZXNzYWdlVG9XcyJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBU0EsUUFBUSxRQUFRLHlCQUFrQjtBQUMzQyxTQUFTQyxlQUFlLFFBQVEscUNBQThCO0FBQzlELFNBQVNDLGFBQWEsUUFBUSxtQ0FBNEI7QUFDMUQsU0FBU0MsYUFBYSxFQUFFQyxjQUFjLFFBQVEsNkJBQXNCO0FBQ3BFLFNBQVNDLGdCQUFnQixRQUFRLHNDQUErQjtBQU1oRTs7Q0FFQyxHQUNELG9EQUFvRDtBQUNwRCxlQUFlLE1BQWVDO0lBQ25CQyxXQUF1QjtJQUMxQkMsR0FBVztJQUVsQixPQUF1QkMsWUFBcUI7SUFDNUMsT0FBdUJDLGtCQUEyQjtJQUNsRCxPQUF1QkMsS0FBb0I7SUFFM0MsSUFBY0MsT0FBTztRQUNwQixPQUFPLElBQUksQ0FBQ0wsVUFBVSxDQUFDSyxJQUFJO0lBQzVCO0lBRUEsSUFBY0MsY0FBYztRQUMzQixPQUFPLElBQUksQ0FBQ04sVUFBVSxDQUFDTSxXQUFXO0lBQ25DO0lBRUEsSUFBY0MsWUFBWTtRQUN6QixPQUFPLElBQUksQ0FBQ1AsVUFBVSxDQUFDTyxTQUFTO0lBQ2pDO0lBRUEsSUFBY0MscUJBQXFCO1FBQ2xDLE9BQU8sSUFBSSxDQUFDUixVQUFVLENBQUNRLGtCQUFrQjtJQUMxQztJQUVBLElBQWNDLDRCQUE0QjtRQUN6QyxPQUFPLElBQUksQ0FBQ1QsVUFBVSxDQUFDUyx5QkFBeUI7SUFDakQ7SUFFQSxJQUFjQyx1QkFBdUI7UUFDcEMsT0FBTyxJQUFJLENBQUNWLFVBQVUsQ0FBQ1Usb0JBQW9CO0lBQzVDO0lBRUEsSUFBY0MscUJBQXFCO1FBQ2xDLE9BQU8sSUFBSSxDQUFDWCxVQUFVLENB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