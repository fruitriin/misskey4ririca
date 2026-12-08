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
 */ import ms from "ms";
import { Inject, Injectable } from "@nestjs/common";
import { Endpoint } from "../../endpoint-base.js";
import { NoteDeleteService } from "../../../../core/NoteDeleteService.js";
import { DI } from "../../../../di-symbols.js";
import { GetterService } from "../../GetterService.js";
import { RoleService } from "../../../../core/RoleService.js";
import { ApiError } from "../../error.js";
export const meta = {
    tags: [
        'notes'
    ],
    requireCredential: true,
    kind: 'write:notes',
    limit: {
        duration: ms('1hour'),
        max: 300,
        minInterval: ms('1sec')
    },
    errors: {
        noSuchNote: {
            message: 'No such note.',
            code: 'NO_SUCH_NOTE',
            id: '490be23f-8c1f-4796-819f-94cb4f9d1630'
        },
        accessDenied: {
            message: 'Access denied.',
            code: 'ACCESS_DENIED',
            id: 'fe8d7103-0ea8-4ec3-814d-f8b401dc69e9'
        }
    }
};
export const paramDef = {
    type: 'object',
    properties: {
        noteId: {
            type: 'string',
            format: 'misskey:id'
        }
    },
    required: [
        'noteId'
    ]
};
export default class _class extends Endpoint {
    usersRepository;
    getterService;
    roleService;
    noteDeleteService;
    constructor(usersRepository, getterService, roleService, noteDeleteService){
        super(meta, paramDef, async (ps, me)=>{
            const note = await this.getterService.getNote(ps.noteId).catch((err)=>{
                if (err.id === '9725d0ce-ba28-4dde-95a7-2cbb2c15de24') throw new ApiError(meta.errors.noSuchNote);
                throw err;
            });
            if (!await this.roleService.isModerator(me) && note.userId !== me.id) {
                throw new ApiError(meta.errors.accessDenied);
            }
            // この操作を行うのが投稿者とは限らない(例えばモデレーター)ため
            await this.noteDeleteService.delete(await this.usersRepository.findOneByOrFail({
                id: note.userId
            }), note, false, me);
        }), this.usersRepository = usersRepository, this.getterService = getterService, this.roleService = roleService, this.noteDeleteService = noteDeleteService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.usersRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof UsersRepository === "undefined" ? Object : UsersRepository,
        typeof GetterService === "undefined" ? Object : GetterService,
        typeof RoleService === "undefined" ? Object : RoleService,
        typeof NoteDeleteService === "undefined" ? Object : NoteDeleteService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9ub3Rlcy9kZWxldGUudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCBtcyBmcm9tICdtcyc7XG5pbXBvcnQgeyBJbmplY3QsIEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgdHlwZSB7IFVzZXJzUmVwb3NpdG9yeSB9IGZyb20gJ0AvbW9kZWxzL18uanMnO1xuaW1wb3J0IHsgRW5kcG9pbnQgfSBmcm9tICdAL3NlcnZlci9hcGkvZW5kcG9pbnQtYmFzZS5qcyc7XG5pbXBvcnQgeyBOb3RlRGVsZXRlU2VydmljZSB9IGZyb20gJ0AvY29yZS9Ob3RlRGVsZXRlU2VydmljZS5qcyc7XG5pbXBvcnQgeyBESSB9IGZyb20gJ0AvZGktc3ltYm9scy5qcyc7XG5pbXBvcnQgeyBHZXR0ZXJTZXJ2aWNlIH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL0dldHRlclNlcnZpY2UuanMnO1xuaW1wb3J0IHsgUm9sZVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvUm9sZVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgQXBpRXJyb3IgfSBmcm9tICcuLi8uLi9lcnJvci5qcyc7XG5cbmV4cG9ydCBjb25zdCBtZXRhID0ge1xuXHR0YWdzOiBbJ25vdGVzJ10sXG5cblx0cmVxdWlyZUNyZWRlbnRpYWw6IHRydWUsXG5cblx0a2luZDogJ3dyaXRlOm5vdGVzJyxcblxuXHRsaW1pdDoge1xuXHRcdGR1cmF0aW9uOiBtcygnMWhvdXInKSxcblx0XHRtYXg6IDMwMCxcblx0XHRtaW5JbnRlcnZhbDogbXMoJzFzZWMnKSxcblx0fSxcblxuXHRlcnJvcnM6IHtcblx0XHRub1N1Y2hOb3RlOiB7XG5cdFx0XHRtZXNzYWdlOiAnTm8gc3VjaCBub3RlLicsXG5cdFx0XHRjb2RlOiAnTk9fU1VDSF9OT1RFJyxcblx0XHRcdGlkOiAnNDkwYmUyM2YtOGMxZi00Nzk2LTgxOWYtOTRjYjRmOWQxNjMwJyxcblx0XHR9LFxuXG5cdFx0YWNjZXNzRGVuaWVkOiB7XG5cdFx0XHRtZXNzYWdlOiAnQWNjZXNzIGRlbmllZC4nLFxuXHRcdFx0Y29kZTogJ0FDQ0VTU19ERU5JRUQnLFxuXHRcdFx0aWQ6ICdmZThkNzEwMy0wZWE4LTRlYzMtODE0ZC1mOGI0MDFkYzY5ZTknLFxuXHRcdH0sXG5cdH0sXG59IGFzIGNvbnN0O1xuXG5leHBvcnQgY29uc3QgcGFyYW1EZWYgPSB7XG5cdHR5cGU6ICdvYmplY3QnLFxuXHRwcm9wZXJ0aWVzOiB7XG5cdFx0bm90ZUlkOiB7IHR5cGU6ICdzdHJpbmcnLCBmb3JtYXQ6ICdtaXNza2V5OmlkJyB9LFxuXHR9LFxuXHRyZXF1aXJlZDogWydub3RlSWQnXSxcbn0gYXMgY29uc3Q7XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBkZWZhdWx0IGNsYXNzIGV4dGVuZHMgRW5kcG9pbnQ8dHlwZW9mIG1ldGEsIHR5cGVvZiBwYXJhbURlZj4geyAvLyBlc2xpbnQtZGlzYWJsZS1saW5lIGltcG9ydC9uby1kZWZhdWx0LWV4cG9ydFxuXHRjb25zdHJ1Y3Rvcihcblx0XHRASW5qZWN0KERJLnVzZXJzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIHVzZXJzUmVwb3NpdG9yeTogVXNlcnNSZXBvc2l0b3J5LFxuXG5cdFx0cHJpdmF0ZSBnZXR0ZXJTZXJ2aWNlOiBHZXR0ZXJTZXJ2aWNlLFxuXHRcdHByaXZhdGUgcm9sZVNlcnZpY2U6IFJvbGVTZXJ2aWNlLFxuXHRcdHByaXZhdGUgbm90ZURlbGV0ZVNlcnZpY2U6IE5vdGVEZWxldGVTZXJ2aWNlLFxuXHQpIHtcblx0XHRzdXBlcihtZXRhLCBwYXJhbURlZiwgYXN5bmMgKHBzLCBtZSkgPT4ge1xuXHRcdFx0Y29uc3Qgbm90ZSA9IGF3YWl0IHRoaXMuZ2V0dGVyU2VydmljZS5nZXROb3RlKHBzLm5vdGVJZCkuY2F0Y2goZXJyID0+IHtcblx0XHRcdFx0aWYgKGVyci5pZCA9PT0gJzk3MjVkMGNlLWJhMjgtNGRkZS05NWE3LTJjYmIyYzE1ZGUyNCcpIHRocm93IG5ldyBBcGlFcnJvcihtZXRhLmVycm9ycy5ub1N1Y2hOb3RlKTtcblx0XHRcdFx0dGhyb3cgZXJyO1xuXHRcdFx0fSk7XG5cblx0XHRcdGlmICghYXdhaXQgdGhpcy5yb2xlU2VydmljZS5pc01vZGVyYXRvcihtZSkgJiYgKG5vdGUudXNlcklkICE9PSBtZS5pZCkpIHtcblx0XHRcdFx0dGhyb3cgbmV3IEFwaUVycm9yKG1ldGEuZXJyb3JzLmFjY2Vzc0RlbmllZCk7XG5cdFx0XHR9XG5cblx0XHRcdC8vIOOBk+OBruaTjeS9nOOCkuihjOOBhuOBruOBjOaKleeov+iAheOBqOOBr+mZkOOCieOBquOBhCjkvovjgYjjgbDjg6Ljg4fjg6zjg7zjgr/jg7wp44Gf44KBXG5cdFx0XHRhd2FpdCB0aGlzLm5vdGVEZWxldGVTZXJ2aWNlLmRlbGV0ZShhd2FpdCB0aGlzLnVzZXJzUmVwb3NpdG9yeS5maW5kT25lQnlPckZhaWwoeyBpZDogbm90ZS51c2VySWQgfSksIG5vdGUsIGZhbHNlLCBtZSk7XG5cdFx0fSk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJtcyIsIkluamVjdCIsIkluamVjdGFibGUiLCJFbmRwb2ludCIsIk5vdGVEZWxldGVTZXJ2aWNlIiwiREkiLCJHZXR0ZXJTZXJ2aWNlIiwiUm9sZVNlcnZpY2UiLCJBcGlFcnJvciIsIm1ldGEiLCJ0YWdzIiwicmVxdWlyZUNyZWRlbnRpYWwiLCJraW5kIiwibGltaXQiLCJkdXJhdGlvbiIsIm1heCIsIm1pbkludGVydmFsIiwiZXJyb3JzIiwibm9TdWNoTm90ZSIsIm1lc3NhZ2UiLCJjb2RlIiwiaWQiLCJhY2Nlc3NEZW5pZWQiLCJwYXJhbURlZiIsInR5cGUiLCJwcm9wZXJ0aWVzIiwibm90ZUlkIiwiZm9ybWF0IiwicmVxdWlyZWQiLCJ1c2Vyc1JlcG9zaXRvcnkiLCJnZXR0ZXJTZXJ2aWNlIiwicm9sZVNlcnZpY2UiLCJub3RlRGVsZXRlU2VydmljZSIsInBzIiwibWUiLCJub3RlIiwiZ2V0Tm90ZSIsImNhdGNoIiwiZXJyIiwiaXNNb2RlcmF0b3IiLCJ1c2VySWQiLCJkZWxldGUiLCJmaW5kT25lQnlPckZhaWwiXSwibWFwcGluZ3MiOiI7Ozs7Ozs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsT0FBT0EsUUFBUSxLQUFLO0FBQ3BCLFNBQVNDLE1BQU0sRUFBRUMsVUFBVSxRQUFRLGlCQUFpQjtBQUVwRCxTQUFTQyxRQUFRLFFBQVEseUJBQWdDO0FBQ3pELFNBQVNDLGlCQUFpQixRQUFRLHdDQUE4QjtBQUNoRSxTQUFTQyxFQUFFLFFBQVEsNEJBQWtCO0FBQ3JDLFNBQVNDLGFBQWEsUUFBUSx5QkFBZ0M7QUFDOUQsU0FBU0MsV0FBVyxRQUFRLGtDQUF3QjtBQUNwRCxTQUFTQyxRQUFRLFFBQVEsaUJBQWlCO0FBRTFDLE9BQU8sTUFBTUMsT0FBTztJQUNuQkMsTUFBTTtRQUFDO0tBQVE7SUFFZkMsbUJBQW1CO0lBRW5CQyxNQUFNO0lBRU5DLE9BQU87UUFDTkMsVUFBVWQsR0FBRztRQUNiZSxLQUFLO1FBQ0xDLGFBQWFoQixHQUFHO0lBQ2pCO0lBRUFpQixRQUFRO1FBQ1BDLFlBQVk7WUFDWEMsU0FBUztZQUNUQyxNQUFNO1lBQ05DLElBQUk7UUFDTDtRQUVBQyxjQUFjO1lBQ2JILFNBQVM7WUFDVEMsTUFBTTtZQUNOQyxJQUFJO1FBQ0w7SUFDRDtBQUNELEVBQVc7QUFFWCxPQUFPLE1BQU1FLFdBQVc7SUFDdkJDLE1BQU07SUFDTkMsWUFBWTtRQUNYQyxRQUFRO1lBQUVGLE1BQU07WUFBVUcsUUFBUTtRQUFhO0lBQ2hEO0lBQ0FDLFVBQVU7UUFBQztLQUFTO0FBQ3JCLEVBQVc7QUFHWCxlQUFlLHFCQUFjekI7Ozs7O0lBQzVCLFlBQ0MsQUFDUTBCLGVBQWdDLEVBRXhDLEFBQVFDLGFBQTRCLEVBQ3BDLEFBQVFDLFdBQXdCLEVBQ2hDLEFBQVFDLGlCQUFvQyxDQUMzQztRQUNELEtBQUssQ0FBQ3ZCLE1BQU1jLFVBQVUsT0FBT1UsSUFBSUM7WUFDaEMsTUFBTUMsT0FBTyxNQUFNLElBQUksQ0FBQ0wsYUFBYSxDQUFDTSxPQUFPLENBQUNILEdBQUdQLE1BQU0sRUFBRVcsS0FBSyxDQUFDQyxDQUFBQTtnQkFDOUQsSUFBSUEsSUFBSWpCLEVBQUUsS0FBSyx3Q0FBd0MsTUFBTSxJQUFJYixTQUFTQyxLQUFLUSxNQUFNLENBQUNDLFVBQVU7Z0JBQ2hHLE1BQU1vQjtZQUNQO1lBRUEsSUFBSSxDQUFDLE1BQU0sSUFBSSxDQUFDUCxXQUFXLENBQUNRLFdBQVcsQ0FBQ0wsT0FBUUMsS0FBS0ssTUFBTSxLQUFLTixHQUFHYixFQUFFLEVBQUc7Z0JBQ3ZFLE1BQU0sSUFBSWIsU0FBU0MsS0FBS1EsTUFBTSxDQUFDSyxZQUFZO1lBQzVDO1lBRUEsa0NBQWtDO1lBQ2xDLE1BQU0sSUFBSSxDQUFDVSxpQkFBaUIsQ0FBQ1MsTUFBTSxDQUFDLE1BQU0sSUFBSSxDQUFDWixlQUFlLENBQUNhLGVBQWUsQ0FBQztnQkFBRXJCLElBQUljLEtBQUtLLE1BQU07WUFBQyxJQUFJTCxNQUFNLE9BQU9EO1FBQ25ILFNBbEJRTCxrQkFBQUEsc0JBRUFDLGdCQUFBQSxvQkFDQUMsY0FBQUEsa0JBQ0FDLG9CQUFBQTtJQWVUO0FBQ0Q7OzsyQkFyQmFIIn0=