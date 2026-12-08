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
 */ import { Inject, Injectable } from "@nestjs/common";
import { DI } from "../di-symbols.js";
import { RelayService } from "./RelayService.js";
import { IdService } from "./IdService.js";
import { GlobalEventService } from "./GlobalEventService.js";
import { ApRendererService } from "./activitypub/ApRendererService.js";
import { UserEntityService } from "./entities/UserEntityService.js";
import { ApDeliverManagerService } from "./activitypub/ApDeliverManagerService.js";
import { bindThis } from "../decorators.js";
import { UserBlockingService } from "./UserBlockingService.js";
export class PollService {
    usersRepository;
    notesRepository;
    pollsRepository;
    pollVotesRepository;
    userEntityService;
    idService;
    relayService;
    globalEventService;
    userBlockingService;
    apRendererService;
    apDeliverManagerService;
    constructor(usersRepository, notesRepository, pollsRepository, pollVotesRepository, userEntityService, idService, relayService, globalEventService, userBlockingService, apRendererService, apDeliverManagerService){
        this.usersRepository = usersRepository;
        this.notesRepository = notesRepository;
        this.pollsRepository = pollsRepository;
        this.pollVotesRepository = pollVotesRepository;
        this.userEntityService = userEntityService;
        this.idService = idService;
        this.relayService = relayService;
        this.globalEventService = globalEventService;
        this.userBlockingService = userBlockingService;
        this.apRendererService = apRendererService;
        this.apDeliverManagerService = apDeliverManagerService;
    }
    async vote(user, note, choice) {
        const poll = await this.pollsRepository.findOneBy({
            noteId: note.id
        });
        if (poll == null) throw new Error('poll not found');
        // Check whether is valid choice
        if (poll.choices[choice] == null) throw new Error('invalid choice param');
        // Check blocking
        if (note.userId !== user.id) {
            const blocked = await this.userBlockingService.checkBlocked(note.userId, user.id);
            if (blocked) {
                throw new Error('blocked');
            }
        }
        // if already voted
        const exist = await this.pollVotesRepository.findBy({
            noteId: note.id,
            userId: user.id
        });
        if (poll.multiple) {
            if (exist.some((x)=>x.choice === choice)) {
                throw new Error('already voted');
            }
        } else if (exist.length !== 0) {
            throw new Error('already voted');
        }
        await this.pollVotesRepository.insert({
            id: this.idService.gen(),
            noteId: note.id,
            userId: user.id,
            choice: choice
        });
        // Increment votes count
        const index = choice + 1; // In SQL, array index is 1 based
        await this.pollsRepository.query(`UPDATE poll SET votes[${index}] = votes[${index}] + 1 WHERE "noteId" = '${poll.noteId}'`);
        this.globalEventService.publishNoteStream(note, 'pollVoted', {
            choice: choice,
            userId: user.id
        });
    }
    async deliverQuestionUpdate(noteId) {
        const note = await this.notesRepository.findOneBy({
            id: noteId
        });
        if (note == null) throw new Error('note not found');
        if (note.localOnly) return;
        const user = await this.usersRepository.findOneBy({
            id: note.userId
        });
        if (user == null) throw new Error('note not found');
        if (this.userEntityService.isLocalUser(user)) {
            const content = this.apRendererService.addContext(this.apRendererService.renderUpdate(await this.apRendererService.renderNote(note, false), user));
            this.apDeliverManagerService.deliverToFollowers(user, content);
            this.relayService.deliverToRelays(user, content);
        }
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiUser === "undefined" ? Object : MiUser,
        typeof MiNote === "undefined" ? Object : MiNote,
        Number
    ]),
    _ts_metadata("design:returntype", Promise)
], PollService.prototype, "vote", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], PollService.prototype, "deliverQuestionUpdate", null);
PollService = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.usersRepository)),
    _ts_param(1, Inject(DI.notesRepository)),
    _ts_param(2, Inject(DI.pollsRepository)),
    _ts_param(3, Inject(DI.pollVotesRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof UsersRepository === "undefined" ? Object : UsersRepository,
        typeof NotesRepository === "undefined" ? Object : NotesRepository,
        typeof PollsRepository === "undefined" ? Object : PollsRepository,
        typeof PollVotesRepository === "undefined" ? Object : PollVotesRepository,
        typeof UserEntityService === "undefined" ? Object : UserEntityService,
        typeof IdService === "undefined" ? Object : IdService,
        typeof RelayService === "undefined" ? Object : RelayService,
        typeof GlobalEventService === "undefined" ? Object : GlobalEventService,
        typeof UserBlockingService === "undefined" ? Object : UserBlockingService,
        typeof ApRendererService === "undefined" ? Object : ApRendererService,
        typeof ApDeliverManagerService === "undefined" ? Object : ApDeliverManagerService
    ])
], PollService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9jb3JlL1BvbGxTZXJ2aWNlLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBJbmplY3QsIEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgeyBESSB9IGZyb20gJ0AvZGktc3ltYm9scy5qcyc7XG5pbXBvcnQgdHlwZSB7IE5vdGVzUmVwb3NpdG9yeSwgVXNlcnNSZXBvc2l0b3J5LCBQb2xsc1JlcG9zaXRvcnksIFBvbGxWb3Rlc1JlcG9zaXRvcnksIE1pVXNlciB9IGZyb20gJ0AvbW9kZWxzL18uanMnO1xuaW1wb3J0IHR5cGUgeyBNaU5vdGUgfSBmcm9tICdAL21vZGVscy9Ob3RlLmpzJztcbmltcG9ydCB7IFJlbGF5U2VydmljZSB9IGZyb20gJ0AvY29yZS9SZWxheVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgSWRTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL0lkU2VydmljZS5qcyc7XG5pbXBvcnQgeyBHbG9iYWxFdmVudFNlcnZpY2UgfSBmcm9tICdAL2NvcmUvR2xvYmFsRXZlbnRTZXJ2aWNlLmpzJztcbmltcG9ydCB7IEFwUmVuZGVyZXJTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL2FjdGl2aXR5cHViL0FwUmVuZGVyZXJTZXJ2aWNlLmpzJztcbmltcG9ydCB7IFVzZXJFbnRpdHlTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL2VudGl0aWVzL1VzZXJFbnRpdHlTZXJ2aWNlLmpzJztcbmltcG9ydCB7IEFwRGVsaXZlck1hbmFnZXJTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL2FjdGl2aXR5cHViL0FwRGVsaXZlck1hbmFnZXJTZXJ2aWNlLmpzJztcbmltcG9ydCB7IGJpbmRUaGlzIH0gZnJvbSAnQC9kZWNvcmF0b3JzLmpzJztcbmltcG9ydCB7IFVzZXJCbG9ja2luZ1NlcnZpY2UgfSBmcm9tICdAL2NvcmUvVXNlckJsb2NraW5nU2VydmljZS5qcyc7XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBjbGFzcyBQb2xsU2VydmljZSB7XG5cdGNvbnN0cnVjdG9yKFxuXHRcdEBJbmplY3QoREkudXNlcnNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgdXNlcnNSZXBvc2l0b3J5OiBVc2Vyc1JlcG9zaXRvcnksXG5cblx0XHRASW5qZWN0KERJLm5vdGVzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIG5vdGVzUmVwb3NpdG9yeTogTm90ZXNSZXBvc2l0b3J5LFxuXG5cdFx0QEluamVjdChESS5wb2xsc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSBwb2xsc1JlcG9zaXRvcnk6IFBvbGxzUmVwb3NpdG9yeSxcblxuXHRcdEBJbmplY3QoREkucG9sbFZvdGVzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIHBvbGxWb3Rlc1JlcG9zaXRvcnk6IFBvbGxWb3Rlc1JlcG9zaXRvcnksXG5cblx0XHRwcml2YXRlIHVzZXJFbnRpdHlTZXJ2aWNlOiBVc2VyRW50aXR5U2VydmljZSxcblx0XHRwcml2YXRlIGlkU2VydmljZTogSWRTZXJ2aWNlLFxuXHRcdHByaXZhdGUgcmVsYXlTZXJ2aWNlOiBSZWxheVNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBnbG9iYWxFdmVudFNlcnZpY2U6IEdsb2JhbEV2ZW50U2VydmljZSxcblx0XHRwcml2YXRlIHVzZXJCbG9ja2luZ1NlcnZpY2U6IFVzZXJCbG9ja2luZ1NlcnZpY2UsXG5cdFx0cHJpdmF0ZSBhcFJlbmRlcmVyU2VydmljZTogQXBSZW5kZXJlclNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBhcERlbGl2ZXJNYW5hZ2VyU2VydmljZTogQXBEZWxpdmVyTWFuYWdlclNlcnZpY2UsXG5cdCkge1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyB2b3RlKHVzZXI6IE1pVXNlciwgbm90ZTogTWlOb3RlLCBjaG9pY2U6IG51bWJlcikge1xuXHRcdGNvbnN0IHBvbGwgPSBhd2FpdCB0aGlzLnBvbGxzUmVwb3NpdG9yeS5maW5kT25lQnkoeyBub3RlSWQ6IG5vdGUuaWQgfSk7XG5cblx0XHRpZiAocG9sbCA9PSBudWxsKSB0aHJvdyBuZXcgRXJyb3IoJ3BvbGwgbm90IGZvdW5kJyk7XG5cblx0XHQvLyBDaGVjayB3aGV0aGVyIGlzIHZhbGlkIGNob2ljZVxuXHRcdGlmIChwb2xsLmNob2ljZXNbY2hvaWNlXSA9PSBudWxsKSB0aHJvdyBuZXcgRXJyb3IoJ2ludmFsaWQgY2hvaWNlIHBhcmFtJyk7XG5cblx0XHQvLyBDaGVjayBibG9ja2luZ1xuXHRcdGlmIChub3RlLnVzZXJJZCAhPT0gdXNlci5pZCkge1xuXHRcdFx0Y29uc3QgYmxvY2tlZCA9IGF3YWl0IHRoaXMudXNlckJsb2NraW5nU2VydmljZS5jaGVja0Jsb2NrZWQobm90ZS51c2VySWQsIHVzZXIuaWQpO1xuXHRcdFx0aWYgKGJsb2NrZWQpIHtcblx0XHRcdFx0dGhyb3cgbmV3IEVycm9yKCdibG9ja2VkJyk7XG5cdFx0XHR9XG5cdFx0fVxuXG5cdFx0Ly8gaWYgYWxyZWFkeSB2b3RlZFxuXHRcdGNvbnN0IGV4aXN0ID0gYXdhaXQgdGhpcy5wb2xsVm90ZXNSZXBvc2l0b3J5LmZpbmRCeSh7XG5cdFx0XHRub3RlSWQ6IG5vdGUuaWQsXG5cdFx0XHR1c2VySWQ6IHVzZXIuaWQsXG5cdFx0fSk7XG5cblx0XHRpZiAocG9sbC5tdWx0aXBsZSkge1xuXHRcdFx0aWYgKGV4aXN0LnNvbWUoeCA9PiB4LmNob2ljZSA9PT0gY2hvaWNlKSkge1xuXHRcdFx0XHR0aHJvdyBuZXcgRXJyb3IoJ2FscmVhZHkgdm90ZWQnKTtcblx0XHRcdH1cblx0XHR9IGVsc2UgaWYgKGV4aXN0Lmxlbmd0aCAhPT0gMCkge1xuXHRcdFx0dGhyb3cgbmV3IEVycm9yKCdhbHJlYWR5IHZvdGVkJyk7XG5cdFx0fVxuXG5cdFx0YXdhaXQgdGhpcy5wb2xsVm90ZXNSZXBvc2l0b3J5Lmluc2VydCh7XG5cdFx0XHRpZDogdGhpcy5pZFNlcnZpY2UuZ2VuKCksXG5cdFx0XHRub3RlSWQ6IG5vdGUuaWQsXG5cdFx0XHR1c2VySWQ6IHVzZXIuaWQsXG5cdFx0XHRjaG9pY2U6IGNob2ljZSxcblx0XHR9KTtcblxuXHRcdC8vIEluY3JlbWVudCB2b3RlcyBjb3VudFxuXHRcdGNvbnN0IGluZGV4ID0gY2hvaWNlICsgMTsgLy8gSW4gU1FMLCBhcnJheSBpbmRleCBpcyAxIGJhc2VkXG5cdFx0YXdhaXQgdGhpcy5wb2xsc1JlcG9zaXRvcnkucXVlcnkoYFVQREFURSBwb2xsIFNFVCB2b3Rlc1ske2luZGV4fV0gPSB2b3Rlc1ske2luZGV4fV0gKyAxIFdIRVJFIFwibm90ZUlkXCIgPSAnJHtwb2xsLm5vdGVJZH0nYCk7XG5cblx0XHR0aGlzLmdsb2JhbEV2ZW50U2VydmljZS5wdWJsaXNoTm90ZVN0cmVhbShub3RlLCAncG9sbFZvdGVkJywge1xuXHRcdFx0Y2hvaWNlOiBjaG9pY2UsXG5cdFx0XHR1c2VySWQ6IHVzZXIuaWQsXG5cdFx0fSk7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIGRlbGl2ZXJRdWVzdGlvblVwZGF0ZShub3RlSWQ6IE1pTm90ZVsnaWQnXSkge1xuXHRcdGNvbnN0IG5vdGUgPSBhd2FpdCB0aGlzLm5vdGVzUmVwb3NpdG9yeS5maW5kT25lQnkoeyBpZDogbm90ZUlkIH0pO1xuXHRcdGlmIChub3RlID09IG51bGwpIHRocm93IG5ldyBFcnJvcignbm90ZSBub3QgZm91bmQnKTtcblxuXHRcdGlmIChub3RlLmxvY2FsT25seSkgcmV0dXJuO1xuXG5cdFx0Y29uc3QgdXNlciA9IGF3YWl0IHRoaXMudXNlcnNSZXBvc2l0b3J5LmZpbmRPbmVCeSh7IGlkOiBub3RlLnVzZXJJZCB9KTtcblx0XHRpZiAodXNlciA9PSBudWxsKSB0aHJvdyBuZXcgRXJyb3IoJ25vdGUgbm90IGZvdW5kJyk7XG5cblx0XHRpZiAodGhpcy51c2VyRW50aXR5U2VydmljZS5pc0xvY2FsVXNlcih1c2VyKSkge1xuXHRcdFx0Y29uc3QgY29udGVudCA9IHRoaXMuYXBSZW5kZXJlclNlcnZpY2UuYWRkQ29udGV4dCh0aGlzLmFwUmVuZGVyZXJTZXJ2aWNlLnJlbmRlclVwZGF0ZShhd2FpdCB0aGlzLmFwUmVuZGVyZXJTZXJ2aWNlLnJlbmRlck5vdGUobm90ZSwgZmFsc2UpLCB1c2VyKSk7XG5cdFx0XHR0aGlzLmFwRGVsaXZlck1hbmFnZXJTZXJ2aWNlLmRlbGl2ZXJUb0ZvbGxvd2Vycyh1c2VyLCBjb250ZW50KTtcblx0XHRcdHRoaXMucmVsYXlTZXJ2aWNlLmRlbGl2ZXJUb1JlbGF5cyh1c2VyLCBjb250ZW50KTtcblx0XHR9XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJJbmplY3QiLCJJbmplY3RhYmxlIiwiREkiLCJSZWxheVNlcnZpY2UiLCJJZFNlcnZpY2UiLCJHbG9iYWxFdmVudFNlcnZpY2UiLCJBcFJlbmRlcmVyU2VydmljZSIsIlVzZXJFbnRpdHlTZXJ2aWNlIiwiQXBEZWxpdmVyTWFuYWdlclNlcnZpY2UiLCJiaW5kVGhpcyIsIlVzZXJCbG9ja2luZ1NlcnZpY2UiLCJQb2xsU2VydmljZSIsInVzZXJzUmVwb3NpdG9yeSIsIm5vdGVzUmVwb3NpdG9yeSIsInBvbGxzUmVwb3NpdG9yeSIsInBvbGxWb3Rlc1JlcG9zaXRvcnkiLCJ1c2VyRW50aXR5U2VydmljZSIsImlkU2VydmljZSIsInJlbGF5U2VydmljZSIsImdsb2JhbEV2ZW50U2VydmljZSIsInVzZXJCbG9ja2luZ1NlcnZpY2UiLCJhcFJlbmRlcmVyU2VydmljZSIsImFwRGVsaXZlck1hbmFnZXJTZXJ2aWNlIiwidm90ZSIsInVzZXIiLCJub3RlIiwiY2hvaWNlIiwicG9sbCIsImZpbmRPbmVCeSIsIm5vdGVJZCIsImlkIiwiRXJyb3IiLCJjaG9pY2VzIiwidXNlcklkIiwiYmxvY2tlZCIsImNoZWNrQmxvY2tlZCIsImV4aXN0IiwiZmluZEJ5IiwibXVsdGlwbGUiLCJzb21lIiwieCIsImxlbmd0aCIsImluc2VydCIsImdlbiIsImluZGV4IiwicXVlcnkiLCJwdWJsaXNoTm90ZVN0cmVhbSIsImRlbGl2ZXJRdWVzdGlvblVwZGF0ZSIsImxvY2FsT25seSIsImlzTG9jYWxVc2VyIiwiY29udGVudCIsImFkZENvbnRleHQiLCJyZW5kZXJVcGRhdGUiLCJyZW5kZXJOb3RlIiwiZGVsaXZlclRvRm9sbG93ZXJzIiwiZGVsaXZlclRvUmVsYXlzIl0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLE1BQU0sRUFBRUMsVUFBVSxRQUFRLGlCQUFpQjtBQUNwRCxTQUFTQyxFQUFFLFFBQVEsbUJBQWtCO0FBR3JDLFNBQVNDLFlBQVksUUFBUSxvQkFBeUI7QUFDdEQsU0FBU0MsU0FBUyxRQUFRLGlCQUFzQjtBQUNoRCxTQUFTQyxrQkFBa0IsUUFBUSwwQkFBK0I7QUFDbEUsU0FBU0MsaUJBQWlCLFFBQVEscUNBQTBDO0FBQzVFLFNBQVNDLGlCQUFpQixRQUFRLGtDQUF1QztBQUN6RSxTQUFTQyx1QkFBdUIsUUFBUSwyQ0FBZ0Q7QUFDeEYsU0FBU0MsUUFBUSxRQUFRLG1CQUFrQjtBQUMzQyxTQUFTQyxtQkFBbUIsUUFBUSwyQkFBZ0M7QUFHcEUsT0FBTyxNQUFNQzs7Ozs7Ozs7Ozs7O0lBQ1osWUFDQyxBQUNRQyxlQUFnQyxFQUV4QyxBQUNRQyxlQUFnQyxFQUV4QyxBQUNRQyxlQUFnQyxFQUV4QyxBQUNRQyxtQkFBd0MsRUFFaEQsQUFBUUMsaUJBQW9DLEVBQzVDLEFBQVFDLFNBQW9CLEVBQzVCLEFBQVFDLFlBQTBCLEVBQ2xDLEFBQVFDLGtCQUFzQyxFQUM5QyxBQUFRQyxtQkFBd0MsRUFDaEQsQUFBUUMsaUJBQW9DLEVBQzVDLEFBQVFDLHVCQUFnRCxDQUN2RDthQWxCT1Ysa0JBQUFBO2FBR0FDLGtCQUFBQTthQUdBQyxrQkFBQUE7YUFHQUMsc0JBQUFBO2FBRUFDLG9CQUFBQTthQUNBQyxZQUFBQTthQUNBQyxlQUFBQTthQUNBQyxxQkFBQUE7YUFDQUMsc0JBQUFBO2FBQ0FDLG9CQUFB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