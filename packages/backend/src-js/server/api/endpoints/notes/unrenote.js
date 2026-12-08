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
            id: 'efd4a259-2442-496b-8dd7-b255aa1a160f'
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
    notesRepository;
    getterService;
    noteDeleteService;
    constructor(usersRepository, notesRepository, getterService, noteDeleteService){
        super(meta, paramDef, async (ps, me)=>{
            const note = await this.getterService.getNote(ps.noteId).catch((err)=>{
                if (err.id === '9725d0ce-ba28-4dde-95a7-2cbb2c15de24') throw new ApiError(meta.errors.noSuchNote);
                throw err;
            });
            const renotes = await this.notesRepository.findBy({
                userId: me.id,
                renoteId: note.id
            });
            for (const note of renotes){
                this.noteDeleteService.delete(await this.usersRepository.findOneByOrFail({
                    id: me.id
                }), note);
            }
        }), this.usersRepository = usersRepository, this.notesRepository = notesRepository, this.getterService = getterService, this.noteDeleteService = noteDeleteService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.usersRepository)),
    _ts_param(1, Inject(DI.notesRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof UsersRepository === "undefined" ? Object : UsersRepository,
        typeof NotesRepository === "undefined" ? Object : NotesRepository,
        typeof GetterService === "undefined" ? Object : GetterService,
        typeof NoteDeleteService === "undefined" ? Object : NoteDeleteService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9ub3Rlcy91bnJlbm90ZS50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IG1zIGZyb20gJ21zJztcbmltcG9ydCB7IEluamVjdCwgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB0eXBlIHsgVXNlcnNSZXBvc2l0b3J5LCBOb3Rlc1JlcG9zaXRvcnkgfSBmcm9tICdAL21vZGVscy9fLmpzJztcbmltcG9ydCB7IEVuZHBvaW50IH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL2VuZHBvaW50LWJhc2UuanMnO1xuaW1wb3J0IHsgTm90ZURlbGV0ZVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvTm90ZURlbGV0ZVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuaW1wb3J0IHsgR2V0dGVyU2VydmljZSB9IGZyb20gJ0Avc2VydmVyL2FwaS9HZXR0ZXJTZXJ2aWNlLmpzJztcbmltcG9ydCB7IEFwaUVycm9yIH0gZnJvbSAnLi4vLi4vZXJyb3IuanMnO1xuXG5leHBvcnQgY29uc3QgbWV0YSA9IHtcblx0dGFnczogWydub3RlcyddLFxuXG5cdHJlcXVpcmVDcmVkZW50aWFsOiB0cnVlLFxuXG5cdGtpbmQ6ICd3cml0ZTpub3RlcycsXG5cblx0bGltaXQ6IHtcblx0XHRkdXJhdGlvbjogbXMoJzFob3VyJyksXG5cdFx0bWF4OiAzMDAsXG5cdFx0bWluSW50ZXJ2YWw6IG1zKCcxc2VjJyksXG5cdH0sXG5cblx0ZXJyb3JzOiB7XG5cdFx0bm9TdWNoTm90ZToge1xuXHRcdFx0bWVzc2FnZTogJ05vIHN1Y2ggbm90ZS4nLFxuXHRcdFx0Y29kZTogJ05PX1NVQ0hfTk9URScsXG5cdFx0XHRpZDogJ2VmZDRhMjU5LTI0NDItNDk2Yi04ZGQ3LWIyNTVhYTFhMTYwZicsXG5cdFx0fSxcblx0fSxcbn0gYXMgY29uc3Q7XG5cbmV4cG9ydCBjb25zdCBwYXJhbURlZiA9IHtcblx0dHlwZTogJ29iamVjdCcsXG5cdHByb3BlcnRpZXM6IHtcblx0XHRub3RlSWQ6IHsgdHlwZTogJ3N0cmluZycsIGZvcm1hdDogJ21pc3NrZXk6aWQnIH0sXG5cdH0sXG5cdHJlcXVpcmVkOiBbJ25vdGVJZCddLFxufSBhcyBjb25zdDtcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGRlZmF1bHQgY2xhc3MgZXh0ZW5kcyBFbmRwb2ludDx0eXBlb2YgbWV0YSwgdHlwZW9mIHBhcmFtRGVmPiB7IC8vIGVzbGludC1kaXNhYmxlLWxpbmUgaW1wb3J0L25vLWRlZmF1bHQtZXhwb3J0XG5cdGNvbnN0cnVjdG9yKFxuXHRcdEBJbmplY3QoREkudXNlcnNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgdXNlcnNSZXBvc2l0b3J5OiBVc2Vyc1JlcG9zaXRvcnksXG5cblx0XHRASW5qZWN0KERJLm5vdGVzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIG5vdGVzUmVwb3NpdG9yeTogTm90ZXNSZXBvc2l0b3J5LFxuXG5cdFx0cHJpdmF0ZSBnZXR0ZXJTZXJ2aWNlOiBHZXR0ZXJTZXJ2aWNlLFxuXHRcdHByaXZhdGUgbm90ZURlbGV0ZVNlcnZpY2U6IE5vdGVEZWxldGVTZXJ2aWNlLFxuXHQpIHtcblx0XHRzdXBlcihtZXRhLCBwYXJhbURlZiwgYXN5bmMgKHBzLCBtZSkgPT4ge1xuXHRcdFx0Y29uc3Qgbm90ZSA9IGF3YWl0IHRoaXMuZ2V0dGVyU2VydmljZS5nZXROb3RlKHBzLm5vdGVJZCkuY2F0Y2goZXJyID0+IHtcblx0XHRcdFx0aWYgKGVyci5pZCA9PT0gJzk3MjVkMGNlLWJhMjgtNGRkZS05NWE3LTJjYmIyYzE1ZGUyNCcpIHRocm93IG5ldyBBcGlFcnJvcihtZXRhLmVycm9ycy5ub1N1Y2hOb3RlKTtcblx0XHRcdFx0dGhyb3cgZXJyO1xuXHRcdFx0fSk7XG5cblx0XHRcdGNvbnN0IHJlbm90ZXMgPSBhd2FpdCB0aGlzLm5vdGVzUmVwb3NpdG9yeS5maW5kQnkoe1xuXHRcdFx0XHR1c2VySWQ6IG1lLmlkLFxuXHRcdFx0XHRyZW5vdGVJZDogbm90ZS5pZCxcblx0XHRcdH0pO1xuXG5cdFx0XHRmb3IgKGNvbnN0IG5vdGUgb2YgcmVub3Rlcykge1xuXHRcdFx0XHR0aGlzLm5vdGVEZWxldGVTZXJ2aWNlLmRlbGV0ZShhd2FpdCB0aGlzLnVzZXJzUmVwb3NpdG9yeS5maW5kT25lQnlPckZhaWwoeyBpZDogbWUuaWQgfSksIG5vdGUpO1xuXHRcdFx0fVxuXHRcdH0pO1xuXHR9XG59XG4iXSwibmFtZXMiOlsibXMiLCJJbmplY3QiLCJJbmplY3RhYmxlIiwiRW5kcG9pbnQiLCJOb3RlRGVsZXRlU2VydmljZSIsIkRJIiwiR2V0dGVyU2VydmljZSIsIkFwaUVycm9yIiwibWV0YSIsInRhZ3MiLCJyZXF1aXJlQ3JlZGVudGlhbCIsImtpbmQiLCJsaW1pdCIsImR1cmF0aW9uIiwibWF4IiwibWluSW50ZXJ2YWwiLCJlcnJvcnMiLCJub1N1Y2hOb3RlIiwibWVzc2FnZSIsImNvZGUiLCJpZCIsInBhcmFtRGVmIiwidHlwZSIsInByb3BlcnRpZXMiLCJub3RlSWQiLCJmb3JtYXQiLCJyZXF1aXJlZCIsInVzZXJzUmVwb3NpdG9yeSIsIm5vdGVzUmVwb3NpdG9yeSIsImdldHRlclNlcnZpY2UiLCJub3RlRGVsZXRlU2VydmljZSIsInBzIiwibWUiLCJub3RlIiwiZ2V0Tm90ZSIsImNhdGNoIiwiZXJyIiwicmVub3RlcyIsImZpbmRCeSIsInVzZXJJZCIsInJlbm90ZUlkIiwiZGVsZXRlIiwiZmluZE9uZUJ5T3JGYWlsIl0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELE9BQU9BLFFBQVEsS0FBSztBQUNwQixTQUFTQyxNQUFNLEVBQUVDLFVBQVUsUUFBUSxpQkFBaUI7QUFFcEQsU0FBU0MsUUFBUSxRQUFRLHlCQUFnQztBQUN6RCxTQUFTQyxpQkFBaUIsUUFBUSx3Q0FBOEI7QUFDaEUsU0FBU0MsRUFBRSxRQUFRLDRCQUFrQjtBQUNyQyxTQUFTQyxhQUFhLFFBQVEseUJBQWdDO0FBQzlELFNBQVNDLFFBQVEsUUFBUSxpQkFBaUI7QUFFMUMsT0FBTyxNQUFNQyxPQUFPO0lBQ25CQyxNQUFNO1FBQUM7S0FBUTtJQUVmQyxtQkFBbUI7SUFFbkJDLE1BQU07SUFFTkMsT0FBTztRQUNOQyxVQUFVYixHQUFHO1FBQ2JjLEtBQUs7UUFDTEMsYUFBYWYsR0FBRztJQUNqQjtJQUVBZ0IsUUFBUTtRQUNQQyxZQUFZO1lBQ1hDLFNBQVM7WUFDVEMsTUFBTTtZQUNOQyxJQUFJO1FBQ0w7SUFDRDtBQUNELEVBQVc7QUFFWCxPQUFPLE1BQU1DLFdBQVc7SUFDdkJDLE1BQU07SUFDTkMsWUFBWTtRQUNYQyxRQUFRO1lBQUVGLE1BQU07WUFBVUcsUUFBUTtRQUFhO0lBQ2hEO0lBQ0FDLFVBQVU7UUFBQztLQUFTO0FBQ3JCLEVBQVc7QUFHWCxlQUFlLHFCQUFjdkI7Ozs7O0lBQzVCLFlBQ0MsQUFDUXdCLGVBQWdDLEVBRXhDLEFBQ1FDLGVBQWdDLEVBRXhDLEFBQVFDLGFBQTRCLEVBQ3BDLEFBQVFDLGlCQUFvQyxDQUMzQztRQUNELEtBQUssQ0FBQ3RCLE1BQU1hLFVBQVUsT0FBT1UsSUFBSUM7WUFDaEMsTUFBTUMsT0FBTyxNQUFNLElBQUksQ0FBQ0osYUFBYSxDQUFDSyxPQUFPLENBQUNILEdBQUdQLE1BQU0sRUFBRVcsS0FBSyxDQUFDQyxDQUFBQTtnQkFDOUQsSUFBSUEsSUFBSWhCLEVBQUUsS0FBSyx3Q0FBd0MsTUFBTSxJQUFJYixTQUFTQyxLQUFLUSxNQUFNLENBQUNDLFVBQVU7Z0JBQ2hHLE1BQU1tQjtZQUNQO1lBRUEsTUFBTUMsVUFBVSxNQUFNLElBQUksQ0FBQ1QsZUFBZSxDQUFDVSxNQUFNLENBQUM7Z0JBQ2pEQyxRQUFRUCxHQUFHWixFQUFFO2dCQUNib0IsVUFBVVAsS0FBS2IsRUFBRTtZQUNsQjtZQUVBLEtBQUssTUFBTWEsUUFBUUksUUFBUztnQkFDM0IsSUFBSSxDQUFDUCxpQkFBaUIsQ0FBQ1csTUFBTSxDQUFDLE1BQU0sSUFBSSxDQUFDZCxlQUFlLENBQUNlLGVBQWUsQ0FBQztvQkFBRXRCLElBQUlZLEdBQUdaLEVBQUU7Z0JBQUMsSUFBSWE7WUFDMUY7UUFDRCxTQXRCUU4sa0JBQUFBLHNCQUdBQyxrQkFBQUEsc0JBRUFDLGdCQUFBQSxvQkFDQUMsb0JBQUFBO0lBaUJUO0FBQ0Q7OzsyQkF6QmFIOzJCQUdBQyJ9