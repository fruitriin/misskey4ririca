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
import { IdentifiableError } from "../misc/identifiable-error.js";
import { IdService } from "./IdService.js";
import { RelayService } from "./RelayService.js";
import { UserEntityService } from "./entities/UserEntityService.js";
import { ApDeliverManagerService } from "./activitypub/ApDeliverManagerService.js";
import { ApRendererService } from "./activitypub/ApRendererService.js";
import { bindThis } from "../decorators.js";
import { RoleService } from "./RoleService.js";
export class NotePiningService {
    config;
    usersRepository;
    notesRepository;
    userNotePiningsRepository;
    userEntityService;
    idService;
    roleService;
    relayService;
    apDeliverManagerService;
    apRendererService;
    constructor(config, usersRepository, notesRepository, userNotePiningsRepository, userEntityService, idService, roleService, relayService, apDeliverManagerService, apRendererService){
        this.config = config;
        this.usersRepository = usersRepository;
        this.notesRepository = notesRepository;
        this.userNotePiningsRepository = userNotePiningsRepository;
        this.userEntityService = userEntityService;
        this.idService = idService;
        this.roleService = roleService;
        this.relayService = relayService;
        this.apDeliverManagerService = apDeliverManagerService;
        this.apRendererService = apRendererService;
    }
    /**
	 * 指定した投稿をピン留めします
	 * @param user
	 * @param noteId
	 */ async addPinned(user, noteId) {
        // Fetch pinee
        const note = await this.notesRepository.findOneBy({
            id: noteId,
            userId: user.id
        });
        if (note == null) {
            throw new IdentifiableError('70c4e51f-5bea-449c-a030-53bee3cce202', 'No such note.');
        }
        const pinings = await this.userNotePiningsRepository.findBy({
            userId: user.id
        });
        if (pinings.length >= (await this.roleService.getUserPolicies(user.id)).pinLimit) {
            throw new IdentifiableError('15a018eb-58e5-4da1-93be-330fcc5e4e1a', 'You can not pin notes any more.');
        }
        if (pinings.some((pining)=>pining.noteId === note.id)) {
            throw new IdentifiableError('23f0cf4e-59a3-4276-a91d-61a5891c1514', 'That note has already been pinned.');
        }
        await this.userNotePiningsRepository.insert({
            id: this.idService.gen(),
            userId: user.id,
            noteId: note.id
        });
        // Deliver to remote followers
        if (this.userEntityService.isLocalUser(user) && !note.localOnly && [
            'public',
            'home'
        ].includes(note.visibility)) {
            this.deliverPinnedChange(user.id, note.id, true);
        }
    }
    /**
	 * 指定した投稿のピン留めを解除します
	 * @param user
	 * @param noteId
	 */ async removePinned(user, noteId) {
        // Fetch unpinee
        const note = await this.notesRepository.findOneBy({
            id: noteId,
            userId: user.id
        });
        if (note == null) {
            throw new IdentifiableError('b302d4cf-c050-400a-bbb3-be208681f40c', 'No such note.');
        }
        this.userNotePiningsRepository.delete({
            userId: user.id,
            noteId: note.id
        });
        // Deliver to remote followers
        if (this.userEntityService.isLocalUser(user) && !note.localOnly && [
            'public',
            'home'
        ].includes(note.visibility)) {
            this.deliverPinnedChange(user.id, noteId, false);
        }
    }
    async deliverPinnedChange(userId, noteId, isAddition) {
        const user = await this.usersRepository.findOneBy({
            id: userId
        });
        if (user == null) throw new Error('user not found');
        if (!this.userEntityService.isLocalUser(user)) return;
        const target = `${this.config.url}/users/${user.id}/collections/featured`;
        const item = `${this.config.url}/notes/${noteId}`;
        const content = this.apRendererService.addContext(isAddition ? this.apRendererService.renderAdd(user, target, item) : this.apRendererService.renderRemove(user, target, item));
        this.apDeliverManagerService.deliverToFollowers(user, content);
        this.relayService.deliverToRelays(user, content);
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], NotePiningService.prototype, "addPinned", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], NotePiningService.prototype, "removePinned", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        Object,
        Boolean
    ]),
    _ts_metadata("design:returntype", Promise)
], NotePiningService.prototype, "deliverPinnedChange", null);
NotePiningService = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.config)),
    _ts_param(1, Inject(DI.usersRepository)),
    _ts_param(2, Inject(DI.notesRepository)),
    _ts_param(3, Inject(DI.userNotePiningsRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof Config === "undefined" ? Object : Config,
        typeof UsersRepository === "undefined" ? Object : UsersRepository,
        typeof NotesRepository === "undefined" ? Object : NotesRepository,
        typeof UserNotePiningsRepository === "undefined" ? Object : UserNotePiningsRepository,
        typeof UserEntityService === "undefined" ? Object : UserEntityService,
        typeof IdService === "undefined" ? Object : IdService,
        typeof RoleService === "undefined" ? Object : RoleService,
        typeof RelayService === "undefined" ? Object : RelayService,
        typeof ApDeliverManagerService === "undefined" ? Object : ApDeliverManagerService,
        typeof ApRendererService === "undefined" ? Object : ApRendererService
    ])
], NotePiningService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9jb3JlL05vdGVQaW5pbmdTZXJ2aWNlLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBJbmplY3QsIEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgeyBESSB9IGZyb20gJ0AvZGktc3ltYm9scy5qcyc7XG5pbXBvcnQgdHlwZSB7IE5vdGVzUmVwb3NpdG9yeSwgVXNlck5vdGVQaW5pbmdzUmVwb3NpdG9yeSwgVXNlcnNSZXBvc2l0b3J5IH0gZnJvbSAnQC9tb2RlbHMvXy5qcyc7XG5pbXBvcnQgeyBJZGVudGlmaWFibGVFcnJvciB9IGZyb20gJ0AvbWlzYy9pZGVudGlmaWFibGUtZXJyb3IuanMnO1xuaW1wb3J0IHR5cGUgeyBNaVVzZXIgfSBmcm9tICdAL21vZGVscy9Vc2VyLmpzJztcbmltcG9ydCB0eXBlIHsgTWlOb3RlIH0gZnJvbSAnQC9tb2RlbHMvTm90ZS5qcyc7XG5pbXBvcnQgeyBJZFNlcnZpY2UgfSBmcm9tICdAL2NvcmUvSWRTZXJ2aWNlLmpzJztcbmltcG9ydCB0eXBlIHsgTWlVc2VyTm90ZVBpbmluZyB9IGZyb20gJ0AvbW9kZWxzL1VzZXJOb3RlUGluaW5nLmpzJztcbmltcG9ydCB7IFJlbGF5U2VydmljZSB9IGZyb20gJ0AvY29yZS9SZWxheVNlcnZpY2UuanMnO1xuaW1wb3J0IHR5cGUgeyBDb25maWcgfSBmcm9tICdAL2NvbmZpZy5qcyc7XG5pbXBvcnQgeyBVc2VyRW50aXR5U2VydmljZSB9IGZyb20gJ0AvY29yZS9lbnRpdGllcy9Vc2VyRW50aXR5U2VydmljZS5qcyc7XG5pbXBvcnQgeyBBcERlbGl2ZXJNYW5hZ2VyU2VydmljZSB9IGZyb20gJ0AvY29yZS9hY3Rpdml0eXB1Yi9BcERlbGl2ZXJNYW5hZ2VyU2VydmljZS5qcyc7XG5pbXBvcnQgeyBBcFJlbmRlcmVyU2VydmljZSB9IGZyb20gJ0AvY29yZS9hY3Rpdml0eXB1Yi9BcFJlbmRlcmVyU2VydmljZS5qcyc7XG5pbXBvcnQgeyBiaW5kVGhpcyB9IGZyb20gJ0AvZGVjb3JhdG9ycy5qcyc7XG5pbXBvcnQgeyBSb2xlU2VydmljZSB9IGZyb20gJ0AvY29yZS9Sb2xlU2VydmljZS5qcyc7XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBjbGFzcyBOb3RlUGluaW5nU2VydmljZSB7XG5cdGNvbnN0cnVjdG9yKFxuXHRcdEBJbmplY3QoREkuY29uZmlnKVxuXHRcdHByaXZhdGUgY29uZmlnOiBDb25maWcsXG5cblx0XHRASW5qZWN0KERJLnVzZXJzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIHVzZXJzUmVwb3NpdG9yeTogVXNlcnNSZXBvc2l0b3J5LFxuXG5cdFx0QEluamVjdChESS5ub3Rlc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSBub3Rlc1JlcG9zaXRvcnk6IE5vdGVzUmVwb3NpdG9yeSxcblxuXHRcdEBJbmplY3QoREkudXNlck5vdGVQaW5pbmdzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIHVzZXJOb3RlUGluaW5nc1JlcG9zaXRvcnk6IFVzZXJOb3RlUGluaW5nc1JlcG9zaXRvcnksXG5cblx0XHRwcml2YXRlIHVzZXJFbnRpdHlTZXJ2aWNlOiBVc2VyRW50aXR5U2VydmljZSxcblx0XHRwcml2YXRlIGlkU2VydmljZTogSWRTZXJ2aWNlLFxuXHRcdHByaXZhdGUgcm9sZVNlcnZpY2U6IFJvbGVTZXJ2aWNlLFxuXHRcdHByaXZhdGUgcmVsYXlTZXJ2aWNlOiBSZWxheVNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBhcERlbGl2ZXJNYW5hZ2VyU2VydmljZTogQXBEZWxpdmVyTWFuYWdlclNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBhcFJlbmRlcmVyU2VydmljZTogQXBSZW5kZXJlclNlcnZpY2UsXG5cdCkge1xuXHR9XG5cblx0LyoqXG5cdCAqIOaMh+WumuOBl+OBn+aKleeov+OCkuODlOODs+eVmeOCgeOBl+OBvuOBmVxuXHQgKiBAcGFyYW0gdXNlclxuXHQgKiBAcGFyYW0gbm90ZUlkXG5cdCAqL1xuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIGFkZFBpbm5lZCh1c2VyOiB7IGlkOiBNaVVzZXJbJ2lkJ107IGhvc3Q6IE1pVXNlclsnaG9zdCddOyB9LCBub3RlSWQ6IE1pTm90ZVsnaWQnXSkge1xuXHQvLyBGZXRjaCBwaW5lZVxuXHRcdGNvbnN0IG5vdGUgPSBhd2FpdCB0aGlzLm5vdGVzUmVwb3NpdG9yeS5maW5kT25lQnkoe1xuXHRcdFx0aWQ6IG5vdGVJZCxcblx0XHRcdHVzZXJJZDogdXNlci5pZCxcblx0XHR9KTtcblxuXHRcdGlmIChub3RlID09IG51bGwpIHtcblx0XHRcdHRocm93IG5ldyBJZGVudGlmaWFibGVFcnJvcignNzBjNGU1MWYtNWJlYS00NDljLWEwMzAtNTNiZWUzY2NlMjAyJywgJ05vIHN1Y2ggbm90ZS4nKTtcblx0XHR9XG5cblx0XHRjb25zdCBwaW5pbmdzID0gYXdhaXQgdGhpcy51c2VyTm90ZVBpbmluZ3NSZXBvc2l0b3J5LmZpbmRCeSh7IHVzZXJJZDogdXNlci5pZCB9KTtcblxuXHRcdGlmIChwaW5pbmdzLmxlbmd0aCA+PSAoYXdhaXQgdGhpcy5yb2xlU2VydmljZS5nZXRVc2VyUG9saWNpZXModXNlci5pZCkpLnBpbkxpbWl0KSB7XG5cdFx0XHR0aHJvdyBuZXcgSWRlbnRpZmlhYmxlRXJyb3IoJzE1YTAxOGViLTU4ZTUtNGRhMS05M2JlLTMzMGZjYzVlNGUxYScsICdZb3UgY2FuIG5vdCBwaW4gbm90ZXMgYW55IG1vcmUuJyk7XG5cdFx0fVxuXG5cdFx0aWYgKHBpbmluZ3Muc29tZShwaW5pbmcgPT4gcGluaW5nLm5vdGVJZCA9PT0gbm90ZS5pZCkpIHtcblx0XHRcdHRocm93IG5ldyBJZGVudGlmaWFibGVFcnJvcignMjNmMGNmNGUtNTlhMy00Mjc2LWE5MWQtNjFhNTg5MWMxNTE0JywgJ1RoYXQgbm90ZSBoYXMgYWxyZWFkeSBiZWVuIHBpbm5lZC4nKTtcblx0XHR9XG5cblx0XHRhd2FpdCB0aGlzLnVzZXJOb3RlUGluaW5nc1JlcG9zaXRvcnkuaW5zZXJ0KHtcblx0XHRcdGlkOiB0aGlzLmlkU2VydmljZS5nZW4oKSxcblx0XHRcdHVzZXJJZDogdXNlci5pZCxcblx0XHRcdG5vdGVJZDogbm90ZS5pZCxcblx0XHR9IGFzIE1pVXNlck5vdGVQaW5pbmcpO1xuXG5cdFx0Ly8gRGVsaXZlciB0byByZW1vdGUgZm9sbG93ZXJzXG5cdFx0aWYgKHRoaXMudXNlckVudGl0eVNlcnZpY2UuaXNMb2NhbFVzZXIodXNlcikgJiYgIW5vdGUubG9jYWxPbmx5ICYmIFsncHVibGljJywgJ2hvbWUnXS5pbmNsdWRlcyhub3RlLnZpc2liaWxpdHkpKSB7XG5cdFx0XHR0aGlzLmRlbGl2ZXJQaW5uZWRDaGFuZ2UodXNlci5pZCwgbm90ZS5pZCwgdHJ1ZSk7XG5cdFx0fVxuXHR9XG5cblx0LyoqXG5cdCAqIOaMh+WumuOBl+OBn+aKleeov+OBruODlOODs+eVmeOCgeOCkuino+mZpOOBl+OBvuOBmVxuXHQgKiBAcGFyYW0gdXNlclxuXHQgKiBAcGFyYW0gbm90ZUlkXG5cdCAqL1xuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIHJlbW92ZVBpbm5lZCh1c2VyOiB7IGlkOiBNaVVzZXJbJ2lkJ107IGhvc3Q6IE1pVXNlclsnaG9zdCddOyB9LCBub3RlSWQ6IE1pTm90ZVsnaWQnXSkge1xuXHQvLyBGZXRjaCB1bnBpbmVlXG5cdFx0Y29uc3Qgbm90ZSA9IGF3YWl0IHRoaXMubm90ZXNSZXBvc2l0b3J5LmZpbmRPbmVCeSh7XG5cdFx0XHRpZDogbm90ZUlkLFxuXHRcdFx0dXNlcklkOiB1c2VyLmlkLFxuXHRcdH0pO1xuXG5cdFx0aWYgKG5vdGUgPT0gbnVsbCkge1xuXHRcdFx0dGhyb3cgbmV3IElkZW50aWZpYWJsZUVycm9yKCdiMzAyZDRjZi1jMDUwLTQwMGEtYmJiMy1iZTIwODY4MWY0MGMnLCAnTm8gc3VjaCBub3RlLicpO1xuXHRcdH1cblxuXHRcdHRoaXMudXNlck5vdGVQaW5pbmdzUmVwb3NpdG9yeS5kZWxldGUoe1xuXHRcdFx0dXNlcklkOiB1c2VyLmlkLFxuXHRcdFx0bm90ZUlkOiBub3RlLmlkLFxuXHRcdH0pO1xuXG5cdFx0Ly8gRGVsaXZlciB0byByZW1vdGUgZm9sbG93ZXJzXG5cdFx0aWYgKHRoaXMudXNlckVudGl0eVNlcnZpY2UuaXNMb2NhbFVzZXIodXNlcikgJiYgIW5vdGUubG9jYWxPbmx5ICYmIFsncHVibGljJywgJ2hvbWUnXS5pbmNsdWRlcyhub3RlLnZpc2liaWxpdHkpKSB7XG5cdFx0XHR0aGlzLmRlbGl2ZXJQaW5uZWRDaGFuZ2UodXNlci5pZCwgbm90ZUlkLCBmYWxzZSk7XG5cdFx0fVxuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyBkZWxpdmVyUGlubmVkQ2hhbmdlKHVzZXJJZDogTWlVc2VyWydpZCddLCBub3RlSWQ6IE1pTm90ZVsnaWQnXSwgaXNBZGRpdGlvbjogYm9vbGVhbikge1xuXHRcdGNvbnN0IHVzZXIgPSBhd2FpdCB0aGlzLnVzZXJzUmVwb3NpdG9yeS5maW5kT25lQnkoeyBpZDogdXNlcklkIH0pO1xuXHRcdGlmICh1c2VyID09IG51bGwpIHRocm93IG5ldyBFcnJvcigndXNlciBub3QgZm91bmQnKTtcblxuXHRcdGlmICghdGhpcy51c2VyRW50aXR5U2VydmljZS5pc0xvY2FsVXNlcih1c2VyKSkgcmV0dXJuO1xuXG5cdFx0Y29uc3QgdGFyZ2V0ID0gYCR7dGhpcy5jb25maWcudXJsfS91c2Vycy8ke3VzZXIuaWR9L2NvbGxlY3Rpb25zL2ZlYXR1cmVkYDtcblx0XHRjb25zdCBpdGVtID0gYCR7dGhpcy5jb25maWcudXJsfS9ub3Rlcy8ke25vdGVJZH1gO1xuXHRcdGNvbnN0IGNvbnRlbnQgPSB0aGlzLmFwUmVuZGVyZXJTZXJ2aWNlLmFkZENvbnRleHQoaXNBZGRpdGlvbiA/IHRoaXMuYXBSZW5kZXJlclNlcnZpY2UucmVuZGVyQWRkKHVzZXIsIHRhcmdldCwgaXRlbSkgOiB0aGlzLmFwUmVuZGVyZXJTZXJ2aWNlLnJlbmRlclJlbW92ZSh1c2VyLCB0YXJnZXQsIGl0ZW0pKTtcblxuXHRcdHRoaXMuYXBEZWxpdmVyTWFuYWdlclNlcnZpY2UuZGVsaXZlclRvRm9sbG93ZXJzKHVzZXIsIGNvbnRlbnQpO1xuXHRcdHRoaXMucmVsYXlTZXJ2aWNlLmRlbGl2ZXJUb1JlbGF5cyh1c2VyLCBjb250ZW50KTtcblx0fVxufVxuIl0sIm5hbWVzIjpbIkluamVjdCIsIkluamVjdGFibGUiLCJESSIsIklkZW50aWZpYWJsZUVycm9yIiwiSWRTZXJ2aWNlIiwiUmVsYXlTZXJ2aWNlIiwiVXNlckVudGl0eVNlcnZpY2UiLCJBcERlbGl2ZXJNYW5hZ2VyU2VydmljZSIsIkFwUmVuZGVyZXJTZXJ2aWNlIiwiYmluZFRoaXMiLCJSb2xlU2VydmljZSIsIk5vdGVQaW5pbmdTZXJ2aWNlIiwiY29uZmlnIiwidXNlcnNSZXBvc2l0b3J5Iiwibm90ZXNSZXBvc2l0b3J5IiwidXNlck5vdGVQaW5pbmdzUmVwb3NpdG9yeSIsInVzZXJFbnRpdHlTZXJ2aWNlIiwiaWRTZXJ2aWNlIiwicm9sZVNlcnZpY2UiLCJyZWxheVNlcnZpY2UiLCJhcERlbGl2ZXJNYW5hZ2VyU2VydmljZSIsImFwUmVuZGVyZXJTZXJ2aWNlIiwiYWRkUGlubmVkIiwidXNlciIsIm5vdGVJZCIsIm5vdGUiLCJmaW5kT25lQnkiLCJpZCIsInVzZXJJZCIsInBpbmluZ3MiLCJmaW5kQnkiLCJsZW5ndGgiLCJnZXRVc2VyUG9saWNpZXMiLCJwaW5MaW1pdCIsInNvbWUiLCJwaW5pbmciLCJpbnNlcnQiLCJnZW4iLCJpc0xvY2FsVXNlciIsImxvY2FsT25seSIsImluY2x1ZGVzIiwidmlzaWJpbGl0eSIsImRlbGl2ZXJQaW5uZWRDaGFuZ2UiLCJyZW1vdmVQaW5uZWQiLCJkZWxldGUiLCJpc0FkZGl0aW9uIiwiRXJyb3IiLCJ0YXJnZXQiLCJ1cmwiLCJpdGVtIiwiY29udGVudCIsImFkZENvbnRleHQiLCJyZW5kZXJBZGQiLCJyZW5kZXJSZW1vdmUiLCJkZWxpdmVyVG9Gb2xsb3dlcnMiLCJkZWxpdmVyVG9SZWxheXMiXSwibWFwcGluZ3MiOiI7Ozs7Ozs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBU0EsTUFBTSxFQUFFQyxVQUFVLFFBQVEsaUJBQWlCO0FBQ3BELFNBQVNDLEVBQUUsUUFBUSxtQkFBa0I7QUFFckMsU0FBU0MsaUJBQWlCLFFBQVEsZ0NBQStCO0FBR2pFLFNBQVNDLFNBQVMsUUFBUSxpQkFBc0I7QUFFaEQsU0FBU0MsWUFBWSxRQUFRLG9CQUF5QjtBQUV0RCxTQUFTQyxpQkFBaUIsUUFBUSxrQ0FBdUM7QUFDekUsU0FBU0MsdUJBQXVCLFFBQVEsMkNBQWdEO0FBQ3hGLFNBQVNDLGlCQUFpQixRQUFRLHFDQUEwQztBQUM1RSxTQUFTQyxRQUFRLFFBQVEsbUJBQWtCO0FBQzNDLFNBQVNDLFdBQVcsUUFBUSxtQkFBd0I7QUFHcEQsT0FBTyxNQUFNQzs7Ozs7Ozs7Ozs7SUFDWixZQUNDLEFBQ1FDLE1BQWMsRUFFdEIsQUFDUUMsZUFBZ0MsRUFFeEMsQUFDUUMsZUFBZ0MsRUFFeEMsQUFDUUMseUJBQW9ELEVBRTVELEFBQVFDLGlCQUFvQyxFQUM1QyxBQUFRQyxTQUFvQixFQUM1QixBQUFRQyxXQUF3QixFQUNoQyxBQUFRQyxZQUEwQixFQUNsQyxBQUFRQyx1QkFBZ0QsRUFDeEQsQUFBUUMsaUJBQW9DLENBQzNDO2FBakJPVCxTQUFBQTthQUdBQyxrQkFBQUE7YUFHQUMsa0JBQUFBO2FBR0FDLDRCQUFBQTthQUVBQyxvQkFBQUE7YUFDQUMsWUFBQUE7YUFDQUMsY0FBQUE7YUFDQUMsZUFBQUE7YUFDQUMsMEJBQUFBO2FBQ0FDLG9CQUFBQTtJQUVUO0lBRUE7Ozs7RUFJQyxHQUNELE1BQ2FDLFVBQVVDLElBQWlELEVBQUVDLE1BQW9CLEVBQUU7UUFDaEcsY0FBYztRQUNiLE1BQU1DLE9BQU8sTUFBTSxJQUFJLENBQUNYLGVBQWUsQ0FBQ1ksU0FBUyxDQUFDO1lBQ2pEQyxJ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