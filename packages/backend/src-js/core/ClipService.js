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
import { QueryFailedError } from "typeorm";
import { DI } from "../di-symbols.js";
import { bindThis } from "../decorators.js";
import { isDuplicateKeyValueError } from "../misc/is-duplicate-key-value-error.js";
import { RoleService } from "./RoleService.js";
import { IdService } from "./IdService.js";
export class ClipService {
    clipsRepository;
    clipNotesRepository;
    notesRepository;
    roleService;
    idService;
    static NoSuchNoteError = class extends Error {
    };
    static NoSuchClipError = class extends Error {
    };
    static AlreadyAddedError = class extends Error {
    };
    static TooManyClipNotesError = class extends Error {
    };
    static TooManyClipsError = class extends Error {
    };
    constructor(clipsRepository, clipNotesRepository, notesRepository, roleService, idService){
        this.clipsRepository = clipsRepository;
        this.clipNotesRepository = clipNotesRepository;
        this.notesRepository = notesRepository;
        this.roleService = roleService;
        this.idService = idService;
    }
    async create(me, name, isPublic, description) {
        const currentCount = await this.clipsRepository.countBy({
            userId: me.id
        });
        if (currentCount >= (await this.roleService.getUserPolicies(me.id)).clipLimit) {
            throw new ClipService.TooManyClipsError();
        }
        const clip = await this.clipsRepository.insertOne({
            id: this.idService.gen(),
            userId: me.id,
            name: name,
            isPublic: isPublic,
            description: description
        });
        return clip;
    }
    async update(me, clipId, name, isPublic, description) {
        const clip = await this.clipsRepository.findOneBy({
            id: clipId,
            userId: me.id
        });
        if (clip == null) {
            throw new ClipService.NoSuchClipError();
        }
        await this.clipsRepository.update(clip.id, {
            name: name,
            description: description,
            isPublic: isPublic
        });
    }
    async delete(me, clipId) {
        const clip = await this.clipsRepository.findOneBy({
            id: clipId,
            userId: me.id
        });
        if (clip == null) {
            throw new ClipService.NoSuchClipError();
        }
        await this.clipsRepository.delete(clip.id);
    }
    async addNote(me, clipId, noteId) {
        const clip = await this.clipsRepository.findOneBy({
            id: clipId,
            userId: me.id
        });
        if (clip == null) {
            throw new ClipService.NoSuchClipError();
        }
        const currentCount = await this.clipNotesRepository.countBy({
            clipId: clip.id
        });
        if (currentCount >= (await this.roleService.getUserPolicies(me.id)).noteEachClipsLimit) {
            throw new ClipService.TooManyClipNotesError();
        }
        try {
            await this.clipNotesRepository.insert({
                id: this.idService.gen(),
                noteId: noteId,
                clipId: clip.id
            });
        } catch (e) {
            if (e instanceof QueryFailedError) {
                if (isDuplicateKeyValueError(e)) {
                    throw new ClipService.AlreadyAddedError();
                } else if (e.driverError.detail.includes('is not present in table "note".')) {
                    throw new ClipService.NoSuchNoteError();
                }
            }
            throw e;
        }
        this.clipsRepository.update(clip.id, {
            lastClippedAt: new Date()
        });
        this.notesRepository.increment({
            id: noteId
        }, 'clippedCount', 1);
    }
    async removeNote(me, clipId, noteId) {
        const clip = await this.clipsRepository.findOneBy({
            id: clipId,
            userId: me.id
        });
        if (clip == null) {
            throw new ClipService.NoSuchClipError();
        }
        const note = await this.notesRepository.findOneBy({
            id: noteId
        });
        if (note == null) {
            throw new ClipService.NoSuchNoteError();
        }
        await this.clipNotesRepository.delete({
            noteId: noteId,
            clipId: clip.id
        });
        this.notesRepository.decrement({
            id: noteId
        }, 'clippedCount', 1);
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiLocalUser === "undefined" ? Object : MiLocalUser,
        String,
        Boolean,
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], ClipService.prototype, "create", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiLocalUser === "undefined" ? Object : MiLocalUser,
        Object,
        Object,
        Object,
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], ClipService.prototype, "update", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiLocalUser === "undefined" ? Object : MiLocalUser,
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], ClipService.prototype, "delete", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiLocalUser === "undefined" ? Object : MiLocalUser,
        Object,
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], ClipService.prototype, "addNote", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiLocalUser === "undefined" ? Object : MiLocalUser,
        Object,
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], ClipService.prototype, "removeNote", null);
ClipService = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.clipsRepository)),
    _ts_param(1, Inject(DI.clipNotesRepository)),
    _ts_param(2, Inject(DI.notesRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof ClipsRepository === "undefined" ? Object : ClipsRepository,
        typeof ClipNotesRepository === "undefined" ? Object : ClipNotesRepository,
        typeof NotesRepository === "undefined" ? Object : NotesRepository,
        typeof RoleService === "undefined" ? Object : RoleService,
        typeof IdService === "undefined" ? Object : IdService
    ])
], ClipService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9jb3JlL0NsaXBTZXJ2aWNlLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBJbmplY3QsIEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgeyBRdWVyeUZhaWxlZEVycm9yIH0gZnJvbSAndHlwZW9ybSc7XG5pbXBvcnQgeyBESSB9IGZyb20gJ0AvZGktc3ltYm9scy5qcyc7XG5pbXBvcnQgdHlwZSB7IENsaXBzUmVwb3NpdG9yeSwgTWlOb3RlLCBNaUNsaXAsIENsaXBOb3Rlc1JlcG9zaXRvcnksIE5vdGVzUmVwb3NpdG9yeSB9IGZyb20gJ0AvbW9kZWxzL18uanMnO1xuaW1wb3J0IHsgYmluZFRoaXMgfSBmcm9tICdAL2RlY29yYXRvcnMuanMnO1xuaW1wb3J0IHsgaXNEdXBsaWNhdGVLZXlWYWx1ZUVycm9yIH0gZnJvbSAnQC9taXNjL2lzLWR1cGxpY2F0ZS1rZXktdmFsdWUtZXJyb3IuanMnO1xuaW1wb3J0IHsgUm9sZVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvUm9sZVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgSWRTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL0lkU2VydmljZS5qcyc7XG5pbXBvcnQgdHlwZSB7IE1pTG9jYWxVc2VyIH0gZnJvbSAnQC9tb2RlbHMvVXNlci5qcyc7XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBjbGFzcyBDbGlwU2VydmljZSB7XG5cdHB1YmxpYyBzdGF0aWMgTm9TdWNoTm90ZUVycm9yID0gY2xhc3MgZXh0ZW5kcyBFcnJvciB7fTtcblx0cHVibGljIHN0YXRpYyBOb1N1Y2hDbGlwRXJyb3IgPSBjbGFzcyBleHRlbmRzIEVycm9yIHt9O1xuXHRwdWJsaWMgc3RhdGljIEFscmVhZHlBZGRlZEVycm9yID0gY2xhc3MgZXh0ZW5kcyBFcnJvciB7fTtcblx0cHVibGljIHN0YXRpYyBUb29NYW55Q2xpcE5vdGVzRXJyb3IgPSBjbGFzcyBleHRlbmRzIEVycm9yIHt9O1xuXHRwdWJsaWMgc3RhdGljIFRvb01hbnlDbGlwc0Vycm9yID0gY2xhc3MgZXh0ZW5kcyBFcnJvciB7fTtcblxuXHRjb25zdHJ1Y3Rvcihcblx0XHRASW5qZWN0KERJLmNsaXBzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIGNsaXBzUmVwb3NpdG9yeTogQ2xpcHNSZXBvc2l0b3J5LFxuXG5cdFx0QEluamVjdChESS5jbGlwTm90ZXNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgY2xpcE5vdGVzUmVwb3NpdG9yeTogQ2xpcE5vdGVzUmVwb3NpdG9yeSxcblxuXHRcdEBJbmplY3QoREkubm90ZXNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgbm90ZXNSZXBvc2l0b3J5OiBOb3Rlc1JlcG9zaXRvcnksXG5cblx0XHRwcml2YXRlIHJvbGVTZXJ2aWNlOiBSb2xlU2VydmljZSxcblx0XHRwcml2YXRlIGlkU2VydmljZTogSWRTZXJ2aWNlLFxuXHQpIHtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgY3JlYXRlKG1lOiBNaUxvY2FsVXNlciwgbmFtZTogc3RyaW5nLCBpc1B1YmxpYzogYm9vbGVhbiwgZGVzY3JpcHRpb246IHN0cmluZyB8IG51bGwpOiBQcm9taXNlPE1pQ2xpcD4ge1xuXHRcdGNvbnN0IGN1cnJlbnRDb3VudCA9IGF3YWl0IHRoaXMuY2xpcHNSZXBvc2l0b3J5LmNvdW50Qnkoe1xuXHRcdFx0dXNlcklkOiBtZS5pZCxcblx0XHR9KTtcblx0XHRpZiAoY3VycmVudENvdW50ID49IChhd2FpdCB0aGlzLnJvbGVTZXJ2aWNlLmdldFVzZXJQb2xpY2llcyhtZS5pZCkpLmNsaXBMaW1pdCkge1xuXHRcdFx0dGhyb3cgbmV3IENsaXBTZXJ2aWNlLlRvb01hbnlDbGlwc0Vycm9yKCk7XG5cdFx0fVxuXG5cdFx0Y29uc3QgY2xpcCA9IGF3YWl0IHRoaXMuY2xpcHNSZXBvc2l0b3J5Lmluc2VydE9uZSh7XG5cdFx0XHRpZDogdGhpcy5pZFNlcnZpY2UuZ2VuKCksXG5cdFx0XHR1c2VySWQ6IG1lLmlkLFxuXHRcdFx0bmFtZTogbmFtZSxcblx0XHRcdGlzUHVibGljOiBpc1B1YmxpYyxcblx0XHRcdGRlc2NyaXB0aW9uOiBkZXNjcmlwdGlvbixcblx0XHR9KTtcblxuXHRcdHJldHVybiBjbGlwO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyB1cGRhdGUobWU6IE1pTG9jYWxVc2VyLCBjbGlwSWQ6IE1pQ2xpcFsnaWQnXSwgbmFtZTogc3RyaW5nIHwgdW5kZWZpbmVkLCBpc1B1YmxpYzogYm9vbGVhbiB8IHVuZGVmaW5lZCwgZGVzY3JpcHRpb246IHN0cmluZyB8IG51bGwgfCB1bmRlZmluZWQpOiBQcm9taXNlPHZvaWQ+IHtcblx0XHRjb25zdCBjbGlwID0gYXdhaXQgdGhpcy5jbGlwc1JlcG9zaXRvcnkuZmluZE9uZUJ5KHtcblx0XHRcdGlkOiBjbGlwSWQsXG5cdFx0XHR1c2VySWQ6IG1lLmlkLFxuXHRcdH0pO1xuXG5cdFx0aWYgKGNsaXAgPT0gbnVsbCkge1xuXHRcdFx0dGhyb3cgbmV3IENsaXBTZXJ2aWNlLk5vU3VjaENsaXBFcnJvcigpO1xuXHRcdH1cblxuXHRcdGF3YWl0IHRoaXMuY2xpcHNSZXBvc2l0b3J5LnVwZGF0ZShjbGlwLmlkLCB7XG5cdFx0XHRuYW1lOiBuYW1lLFxuXHRcdFx0ZGVzY3JpcHRpb246IGRlc2NyaXB0aW9uLFxuXHRcdFx0aXNQdWJsaWM6IGlzUHVibGljLFxuXHRcdH0pO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyBkZWxldGUobWU6IE1pTG9jYWxVc2VyLCBjbGlwSWQ6IE1pQ2xpcFsnaWQnXSk6IFByb21pc2U8dm9pZD4ge1xuXHRcdGNvbnN0IGNsaXAgPSBhd2FpdCB0aGlzLmNsaXBzUmVwb3NpdG9yeS5maW5kT25lQnkoe1xuXHRcdFx0aWQ6IGNsaXBJZCxcblx0XHRcdHVzZXJJZDogbWUuaWQsXG5cdFx0fSk7XG5cblx0XHRpZiAoY2xpcCA9PSBudWxsKSB7XG5cdFx0XHR0aHJvdyBuZXcgQ2xpcFNlcnZpY2UuTm9TdWNoQ2xpcEVycm9yKCk7XG5cdFx0fVxuXG5cdFx0YXdhaXQgdGhpcy5jbGlwc1JlcG9zaXRvcnkuZGVsZXRlKGNsaXAuaWQpO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyBhZGROb3RlKG1lOiBNaUxvY2FsVXNlciwgY2xpcElkOiBNaUNsaXBbJ2lkJ10sIG5vdGVJZDogTWlOb3RlWydpZCddKTogUHJvbWlzZTx2b2lkPiB7XG5cdFx0Y29uc3QgY2xpcCA9IGF3YWl0IHRoaXMuY2xpcHNSZXBvc2l0b3J5LmZpbmRPbmVCeSh7XG5cdFx0XHRpZDogY2xpcElkLFxuXHRcdFx0dXNlcklkOiBtZS5pZCxcblx0XHR9KTtcblxuXHRcdGlmIChjbGlwID09IG51bGwpIHtcblx0XHRcdHRocm93IG5ldyBDbGlwU2VydmljZS5Ob1N1Y2hDbGlwRXJyb3IoKTtcblx0XHR9XG5cblx0XHRjb25zdCBjdXJyZW50Q291bnQgPSBhd2FpdCB0aGlzLmNsaXBOb3Rlc1JlcG9zaXRvcnkuY291bnRCeSh7XG5cdFx0XHRjbGlwSWQ6IGNsaXAuaWQsXG5cdFx0fSk7XG5cdFx0aWYgKGN1cnJlbnRDb3VudCA+PSAoYXdhaXQgdGhpcy5yb2xlU2VydmljZS5nZXRVc2VyUG9saWNpZXMobWUuaWQpKS5ub3RlRWFjaENsaXBzTGltaXQpIHtcblx0XHRcdHRocm93IG5ldyBDbGlwU2VydmljZS5Ub29NYW55Q2xpcE5vdGVzRXJyb3IoKTtcblx0XHR9XG5cblx0XHR0cnkge1xuXHRcdFx0YXdhaXQgdGhpcy5jbGlwTm90ZXNSZXBvc2l0b3J5Lmluc2VydCh7XG5cdFx0XHRcdGlkOiB0aGlzLmlkU2VydmljZS5nZW4oKSxcblx0XHRcdFx0bm90ZUlkOiBub3RlSWQsXG5cdFx0XHRcdGNsaXBJZDogY2xpcC5pZCxcblx0XHRcdH0pO1xuXHRcdH0gY2F0Y2ggKGU6IHVua25vd24pIHtcblx0XHRcdGlmIChlIGluc3RhbmNlb2YgUXVlcnlGYWlsZWRFcnJvcikge1xuXHRcdFx0XHRpZiAoaXNEdXBsaWNhdGVLZXlWYWx1ZUVycm9yKGUpKSB7XG5cdFx0XHRcdFx0dGhyb3cgbmV3IENsaXBTZXJ2aWNlLkFscmVhZHlBZGRlZEVycm9yKCk7XG5cdFx0XHRcdH0gZWxzZSBpZiAoZS5kcml2ZXJFcnJvci5kZXRhaWwuaW5jbHVkZXMoJ2lzIG5vdCBwcmVzZW50IGluIHRhYmxlIFwibm90ZVwiLicpKSB7XG5cdFx0XHRcdFx0dGhyb3cgbmV3IENsaXBTZXJ2aWNlLk5vU3VjaE5vdGVFcnJvcigpO1xuXHRcdFx0XHR9XG5cdFx0XHR9XG5cblx0XHRcdHRocm93IGU7XG5cdFx0fVxuXG5cdFx0dGhpcy5jbGlwc1JlcG9zaXRvcnkudXBkYXRlKGNsaXAuaWQsIHtcblx0XHRcdGxhc3RDbGlwcGVkQXQ6IG5ldyBEYXRlKCksXG5cdFx0fSk7XG5cblx0XHR0aGlzLm5vdGVzUmVwb3NpdG9yeS5pbmNyZW1lbnQoeyBpZDogbm90ZUlkIH0sICdjbGlwcGVkQ291bnQnLCAxKTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgcmVtb3ZlTm90ZShtZTogTWlMb2NhbFVzZXIsIGNsaXBJZDogTWlDbGlwWydpZCddLCBub3RlSWQ6IE1pTm90ZVsnaWQnXSk6IFByb21pc2U8dm9pZD4ge1xuXHRcdGNvbnN0IGNsaXAgPSBhd2FpdCB0aGlzLmNsaXBzUmVwb3NpdG9yeS5maW5kT25lQnkoe1xuXHRcdFx0aWQ6IGNsaXBJZCxcblx0XHRcdHVzZXJJZDogbWUuaWQsXG5cdFx0fSk7XG5cblx0XHRpZiAoY2xpcCA9PSBudWxsKSB7XG5cdFx0XHR0aHJvdyBuZXcgQ2xpcFNlcnZpY2UuTm9TdWNoQ2xpcEVycm9yKCk7XG5cdFx0fVxuXG5cdFx0Y29uc3Qgbm90ZSA9IGF3YWl0IHRoaXMubm90ZXNSZXBvc2l0b3J5LmZpbmRPbmVCeSh7IGlkOiBub3RlSWQgfSk7XG5cblx0XHRpZiAobm90ZSA9PSBudWxsKSB7XG5cdFx0XHR0aHJvdyBuZXcgQ2xpcFNlcnZpY2UuTm9TdWNoTm90ZUVycm9yKCk7XG5cdFx0fVxuXG5cdFx0YXdhaXQgdGhpcy5jbGlwTm90ZXNSZXBvc2l0b3J5LmRlbGV0ZSh7XG5cdFx0XHRub3RlSWQ6IG5vdGVJZCxcblx0XHRcdGNsaXBJZDogY2xpcC5pZCxcblx0XHR9KTtcblxuXHRcdHRoaXMubm90ZXNSZXBvc2l0b3J5LmRlY3JlbWVudCh7IGlkOiBub3RlSWQgfSwgJ2NsaXBwZWRDb3VudCcsIDEpO1xuXHR9XG59XG4iXSwibmFtZXMiOlsiSW5qZWN0IiwiSW5qZWN0YWJsZSIsIlF1ZXJ5RmFpbGVkRXJyb3IiLCJESSIsImJpbmRUaGlzIiwiaXNEdXBsaWNhdGVLZXlWYWx1ZUVycm9yIiwiUm9sZVNlcnZpY2UiLCJJZFNlcnZpY2UiLCJDbGlwU2VydmljZSIsIk5vU3VjaE5vdGVFcnJvciIsIkVycm9yIiwiTm9TdWNoQ2xpcEVycm9yIiwiQWxyZWFkeUFkZGVkRXJyb3IiLCJUb29NYW55Q2xpcE5vdGVzRXJyb3IiLCJUb29NYW55Q2xpcHNFcnJvciIsImNsaXBzUmVwb3NpdG9yeSIsImNsaXBOb3Rlc1JlcG9zaXRvcnkiLCJub3Rlc1JlcG9zaXRvcnkiLCJyb2xlU2VydmljZSIsImlkU2VydmljZSIsImNyZWF0ZSIsIm1lIiwibmFtZSIsImlzUHVibGljIiwiZGVzY3JpcHRpb24iLCJjdXJyZW50Q291bnQiLCJjb3VudEJ5IiwidXNlcklkIiwiaWQiLCJnZXRVc2VyUG9saWNpZXMiLCJjbGlwTGltaXQiLCJjbGlwIiwiaW5zZXJ0T25lIiwiZ2VuIiwidXBkYXRlIiwiY2xpcElkIiwiZmluZE9uZUJ5IiwiZGVsZXRlIiwiYWRkTm90ZSIsIm5vdGVJZCIsIm5vdGVFYWNoQ2xpcHNMaW1pdCIsImluc2VydCIsImUiLCJkcml2ZXJFcnJvciIsImRldGFpbCIsImluY2x1ZGVzIiwibGFzdENsaXBwZWRBdCIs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