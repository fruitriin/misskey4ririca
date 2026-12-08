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
import { DI } from "../../di-symbols.js";
import { IdentifiableError } from "../../misc/identifiable-error.js";
import { UserEntityService } from "../../core/entities/UserEntityService.js";
import { bindThis } from "../../decorators.js";
export class GetterService {
    usersRepository;
    notesRepository;
    userEntityService;
    constructor(usersRepository, notesRepository, userEntityService){
        this.usersRepository = usersRepository;
        this.notesRepository = notesRepository;
        this.userEntityService = userEntityService;
    }
    /**
	 * Get note for API processing
	 */ async getNote(noteId) {
        const note = await this.notesRepository.findOneBy({
            id: noteId
        });
        if (note == null) {
            throw new IdentifiableError('9725d0ce-ba28-4dde-95a7-2cbb2c15de24', 'No such note.');
        }
        return note;
    }
    async getNoteWithRelations(noteId) {
        const note = await this.notesRepository.findOne({
            where: {
                id: noteId
            },
            relations: [
                'user',
                'reply',
                'renote',
                'reply.user',
                'renote.user'
            ]
        });
        if (note == null) {
            throw new IdentifiableError('9725d0ce-ba28-4dde-95a7-2cbb2c15de24', 'No such note.');
        }
        return note;
    }
    /**
	 * Get user for API processing
	 */ async getUser(userId) {
        const user = await this.usersRepository.findOneBy({
            id: userId
        });
        if (user == null) {
            throw new IdentifiableError('15348ddd-432d-49c2-8a5a-8069753becff', 'No such user.');
        }
        return user;
    }
    /**
	 * Get remote user for API processing
	 */ async getRemoteUser(userId) {
        const user = await this.getUser(userId);
        if (!this.userEntityService.isRemoteUser(user)) {
            throw new Error('user is not a remote user');
        }
        return user;
    }
    /**
	 * Get local user for API processing
	 */ async getLocalUser(userId) {
        const user = await this.getUser(userId);
        if (!this.userEntityService.isLocalUser(user)) {
            throw new Error('user is not a local user');
        }
        return user;
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], GetterService.prototype, "getNote", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], GetterService.prototype, "getNoteWithRelations", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], GetterService.prototype, "getUser", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], GetterService.prototype, "getRemoteUser", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], GetterService.prototype, "getLocalUser", null);
GetterService = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.usersRepository)),
    _ts_param(1, Inject(DI.notesRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof UsersRepository === "undefined" ? Object : UsersRepository,
        typeof NotesRepository === "undefined" ? Object : NotesRepository,
        typeof UserEntityService === "undefined" ? Object : UserEntityService
    ])
], GetterService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL0dldHRlclNlcnZpY2UudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEluamVjdCwgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB7IERJIH0gZnJvbSAnQC9kaS1zeW1ib2xzLmpzJztcbmltcG9ydCB0eXBlIHsgTm90ZXNSZXBvc2l0b3J5LCBVc2Vyc1JlcG9zaXRvcnkgfSBmcm9tICdAL21vZGVscy9fLmpzJztcbmltcG9ydCB7IElkZW50aWZpYWJsZUVycm9yIH0gZnJvbSAnQC9taXNjL2lkZW50aWZpYWJsZS1lcnJvci5qcyc7XG5pbXBvcnQgdHlwZSB7IE1pTG9jYWxVc2VyLCBNaVJlbW90ZVVzZXIsIE1pVXNlciB9IGZyb20gJ0AvbW9kZWxzL1VzZXIuanMnO1xuaW1wb3J0IHR5cGUgeyBNaU5vdGUgfSBmcm9tICdAL21vZGVscy9Ob3RlLmpzJztcbmltcG9ydCB7IFVzZXJFbnRpdHlTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL2VudGl0aWVzL1VzZXJFbnRpdHlTZXJ2aWNlLmpzJztcbmltcG9ydCB7IGJpbmRUaGlzIH0gZnJvbSAnQC9kZWNvcmF0b3JzLmpzJztcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGNsYXNzIEdldHRlclNlcnZpY2Uge1xuXHRjb25zdHJ1Y3Rvcihcblx0XHRASW5qZWN0KERJLnVzZXJzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIHVzZXJzUmVwb3NpdG9yeTogVXNlcnNSZXBvc2l0b3J5LFxuXG5cdFx0QEluamVjdChESS5ub3Rlc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSBub3Rlc1JlcG9zaXRvcnk6IE5vdGVzUmVwb3NpdG9yeSxcblxuXHRcdHByaXZhdGUgdXNlckVudGl0eVNlcnZpY2U6IFVzZXJFbnRpdHlTZXJ2aWNlLFxuXHQpIHtcblx0fVxuXG5cdC8qKlxuXHQgKiBHZXQgbm90ZSBmb3IgQVBJIHByb2Nlc3Npbmdcblx0ICovXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgZ2V0Tm90ZShub3RlSWQ6IE1pTm90ZVsnaWQnXSkge1xuXHRcdGNvbnN0IG5vdGUgPSBhd2FpdCB0aGlzLm5vdGVzUmVwb3NpdG9yeS5maW5kT25lQnkoeyBpZDogbm90ZUlkIH0pO1xuXG5cdFx0aWYgKG5vdGUgPT0gbnVsbCkge1xuXHRcdFx0dGhyb3cgbmV3IElkZW50aWZpYWJsZUVycm9yKCc5NzI1ZDBjZS1iYTI4LTRkZGUtOTVhNy0yY2JiMmMxNWRlMjQnLCAnTm8gc3VjaCBub3RlLicpO1xuXHRcdH1cblxuXHRcdHJldHVybiBub3RlO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyBnZXROb3RlV2l0aFJlbGF0aW9ucyhub3RlSWQ6IE1pTm90ZVsnaWQnXSkge1xuXHRcdGNvbnN0IG5vdGUgPSBhd2FpdCB0aGlzLm5vdGVzUmVwb3NpdG9yeS5maW5kT25lKHsgd2hlcmU6IHsgaWQ6IG5vdGVJZCB9LCByZWxhdGlvbnM6IFsndXNlcicsICdyZXBseScsICdyZW5vdGUnLCAncmVwbHkudXNlcicsICdyZW5vdGUudXNlciddIH0pO1xuXG5cdFx0aWYgKG5vdGUgPT0gbnVsbCkge1xuXHRcdFx0dGhyb3cgbmV3IElkZW50aWZpYWJsZUVycm9yKCc5NzI1ZDBjZS1iYTI4LTRkZGUtOTVhNy0yY2JiMmMxNWRlMjQnLCAnTm8gc3VjaCBub3RlLicpO1xuXHRcdH1cblxuXHRcdHJldHVybiBub3RlO1xuXHR9XG5cblx0LyoqXG5cdCAqIEdldCB1c2VyIGZvciBBUEkgcHJvY2Vzc2luZ1xuXHQgKi9cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyBnZXRVc2VyKHVzZXJJZDogTWlVc2VyWydpZCddKSB7XG5cdFx0Y29uc3QgdXNlciA9IGF3YWl0IHRoaXMudXNlcnNSZXBvc2l0b3J5LmZpbmRPbmVCeSh7IGlkOiB1c2VySWQgfSk7XG5cblx0XHRpZiAodXNlciA9PSBudWxsKSB7XG5cdFx0XHR0aHJvdyBuZXcgSWRlbnRpZmlhYmxlRXJyb3IoJzE1MzQ4ZGRkLTQzMmQtNDljMi04YTVhLTgwNjk3NTNiZWNmZicsICdObyBzdWNoIHVzZXIuJyk7XG5cdFx0fVxuXG5cdFx0cmV0dXJuIHVzZXIgYXMgTWlMb2NhbFVzZXIgfCBNaVJlbW90ZVVzZXI7XG5cdH1cblxuXHQvKipcblx0ICogR2V0IHJlbW90ZSB1c2VyIGZvciBBUEkgcHJvY2Vzc2luZ1xuXHQgKi9cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyBnZXRSZW1vdGVVc2VyKHVzZXJJZDogTWlVc2VyWydpZCddKSB7XG5cdFx0Y29uc3QgdXNlciA9IGF3YWl0IHRoaXMuZ2V0VXNlcih1c2VySWQpO1xuXG5cdFx0aWYgKCF0aGlzLnVzZXJFbnRpdHlTZXJ2aWNlLmlzUmVtb3RlVXNlcih1c2VyKSkge1xuXHRcdFx0dGhyb3cgbmV3IEVycm9yKCd1c2VyIGlzIG5vdCBhIHJlbW90ZSB1c2VyJyk7XG5cdFx0fVxuXG5cdFx0cmV0dXJuIHVzZXI7XG5cdH1cblxuXHQvKipcblx0ICogR2V0IGxvY2FsIHVzZXIgZm9yIEFQSSBwcm9jZXNzaW5nXG5cdCAqL1xuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIGdldExvY2FsVXNlcih1c2VySWQ6IE1pVXNlclsnaWQnXSkge1xuXHRcdGNvbnN0IHVzZXIgPSBhd2FpdCB0aGlzLmdldFVzZXIodXNlcklkKTtcblxuXHRcdGlmICghdGhpcy51c2VyRW50aXR5U2VydmljZS5pc0xvY2FsVXNlcih1c2VyKSkge1xuXHRcdFx0dGhyb3cgbmV3IEVycm9yKCd1c2VyIGlzIG5vdCBhIGxvY2FsIHVzZXInKTtcblx0XHR9XG5cblx0XHRyZXR1cm4gdXNlcjtcblx0fVxufVxuXG4iXSwibmFtZXMiOlsiSW5qZWN0IiwiSW5qZWN0YWJsZSIsIkRJIiwiSWRlbnRpZmlhYmxlRXJyb3IiLCJVc2VyRW50aXR5U2VydmljZSIsImJpbmRUaGlzIiwiR2V0dGVyU2VydmljZSIsInVzZXJzUmVwb3NpdG9yeSIsIm5vdGVzUmVwb3NpdG9yeSIsInVzZXJFbnRpdHlTZXJ2aWNlIiwiZ2V0Tm90ZSIsIm5vdGVJZCIsIm5vdGUiLCJmaW5kT25lQnkiLCJpZCIsImdldE5vdGVXaXRoUmVsYXRpb25zIiwiZmluZE9uZSIsIndoZXJlIiwicmVsYXRpb25zIiwiZ2V0VXNlciIsInVzZXJJZCIsInVzZXIiLCJnZXRSZW1vdGVVc2VyIiwiaXNSZW1vdGVVc2VyIiwiRXJyb3IiLCJnZXRMb2NhbFVzZXIiLCJpc0xvY2FsVXNlciJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxNQUFNLEVBQUVDLFVBQVUsUUFBUSxpQkFBaUI7QUFDcEQsU0FBU0MsRUFBRSxRQUFRLHNCQUFrQjtBQUVyQyxTQUFTQyxpQkFBaUIsUUFBUSxtQ0FBK0I7QUFHakUsU0FBU0MsaUJBQWlCLFFBQVEsMkNBQXVDO0FBQ3pFLFNBQVNDLFFBQVEsUUFBUSxzQkFBa0I7QUFHM0MsT0FBTyxNQUFNQzs7OztJQUNaLFlBQ0MsQUFDUUMsZUFBZ0MsRUFFeEMsQUFDUUMsZUFBZ0MsRUFFeEMsQUFBUUMsaUJBQW9DLENBQzNDO2FBTk9GLGtCQUFBQTthQUdBQyxrQkFBQUE7YUFFQUMsb0JBQUFBO0lBRVQ7SUFFQTs7RUFFQyxHQUNELE1BQ2FDLFFBQVFDLE1BQW9CLEVBQUU7UUFDMUMsTUFBTUMsT0FBTyxNQUFNLElBQUksQ0FBQ0osZUFBZSxDQUFDSyxTQUFTLENBQUM7WUFBRUMsSUFBSUg7UUFBTztRQUUvRCxJQUFJQyxRQUFRLE1BQU07WUFDakIsTUFBTSxJQUFJVCxrQkFBa0Isd0NBQXdDO1FBQ3JFO1FBRUEsT0FBT1M7SUFDUjtJQUVBLE1BQ2FHLHFCQUFxQkosTUFBb0IsRUFBRTtRQUN2RCxNQUFNQyxPQUFPLE1BQU0sSUFBSSxDQUFDSixlQUFlLENBQUNRLE9BQU8sQ0FBQztZQUFFQyxPQUFPO2dCQUFFSCxJQUFJSDtZQUFPO1lBQUdPLFdBQVc7Z0JBQUM7Z0JBQVE7Z0JBQVM7Z0JBQVU7Z0JBQWM7YUFBYztRQUFDO1FBRTdJLElBQUlOLFFBQVEsTUFBTTtZQUNqQixNQUFNLElBQUlULGtCQUFrQix3Q0FBd0M7UUFDckU7UUFFQSxPQUFPUztJQUNSO0lBRUE7O0VBRUMsR0FDRCxNQUNhTyxRQUFRQyxNQUFvQixFQUFFO1FBQzFDLE1BQU1DLE9BQU8sTUFBTSxJQUFJLENBQUNkLGVBQWUsQ0FBQ00sU0FBUyxDQUFDO1lBQUVDLElBQUlNO1FBQU87UUFFL0QsSUFBSUMsUUFBUSxNQUFNO1lBQ2pCLE1BQU0sSUFBSWxCLGtCQUFrQix3Q0FBd0M7UUFDckU7UUFFQSxPQUFPa0I7SUFDUjtJQUVBOztFQUVDLEdBQ0QsTUFDYUMsY0FBY0YsTUFBb0IsRUFBRTtRQUNoRCxNQUFNQyxPQUFPLE1BQU0sSUFBSSxDQUFDRixPQUFPLENBQUNDO1FBRWhDLElBQUksQ0FBQyxJQUFJLENBQUNYLGlCQUFpQixDQUFDYyxZQUFZLENBQUNGLE9BQU87WUFDL0MsTUFBTSxJQUFJRyxNQUFNO1FBQ2pCO1FBRUEsT0FBT0g7SUFDUjtJQUVBOztFQUVDLEdBQ0QsTUFDYUksYUFBYUwsTUFBb0IsRUFBRTtRQUMvQyxNQUFNQyxPQUFPLE1BQU0sSUFBSSxDQUFDRixPQUFPLENBQUNDO1FBRWhDLElBQUksQ0FBQyxJQUFJLENBQUNYLGlCQUFpQixDQUFDaUIsV0FBVyxDQUFDTCxPQUFPO1lBQzlDLE1BQU0sSUFBSUcsTUFBTTtRQUNqQjtRQUVBLE9BQU9IO0lBQ1I7QUFDRDs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OzsyQkE1RWFkOzJCQUdBQyJ9