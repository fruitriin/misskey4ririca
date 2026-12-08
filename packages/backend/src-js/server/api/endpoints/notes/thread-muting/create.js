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
import ms from "ms";
import { IdService } from "../../../../../core/IdService.js";
import { Endpoint } from "../../../endpoint-base.js";
import { GetterService } from "../../../GetterService.js";
import { DI } from "../../../../../di-symbols.js";
import { ApiError } from "../../../error.js";
export const meta = {
    tags: [
        'notes'
    ],
    requireCredential: true,
    kind: 'write:account',
    limit: {
        duration: ms('1hour'),
        max: 10
    },
    errors: {
        noSuchNote: {
            message: 'No such note.',
            code: 'NO_SUCH_NOTE',
            id: '5ff67ada-ed3b-2e71-8e87-a1a421e177d2'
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
    notesRepository;
    noteThreadMutingsRepository;
    getterService;
    idService;
    constructor(notesRepository, noteThreadMutingsRepository, getterService, idService){
        super(meta, paramDef, async (ps, me)=>{
            const note = await this.getterService.getNote(ps.noteId).catch((err)=>{
                if (err.id === '9725d0ce-ba28-4dde-95a7-2cbb2c15de24') throw new ApiError(meta.errors.noSuchNote);
                throw err;
            });
            const _mutedNotes = await this.notesRepository.find({
                where: [
                    {
                        id: note.threadId ?? note.id
                    },
                    {
                        threadId: note.threadId ?? note.id
                    }
                ]
            });
            await this.noteThreadMutingsRepository.insert({
                id: this.idService.gen(),
                threadId: note.threadId ?? note.id,
                userId: me.id
            });
        }), this.notesRepository = notesRepository, this.noteThreadMutingsRepository = noteThreadMutingsRepository, this.getterService = getterService, this.idService = idService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.notesRepository)),
    _ts_param(1, Inject(DI.noteThreadMutingsRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof NotesRepository === "undefined" ? Object : NotesRepository,
        typeof NoteThreadMutingsRepository === "undefined" ? Object : NoteThreadMutingsRepository,
        typeof GetterService === "undefined" ? Object : GetterService,
        typeof IdService === "undefined" ? Object : IdService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9ub3Rlcy90aHJlYWQtbXV0aW5nL2NyZWF0ZS50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0LCBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IG1zIGZyb20gJ21zJztcbmltcG9ydCB0eXBlIHsgTm90ZXNSZXBvc2l0b3J5LCBOb3RlVGhyZWFkTXV0aW5nc1JlcG9zaXRvcnkgfSBmcm9tICdAL21vZGVscy9fLmpzJztcbmltcG9ydCB7IElkU2VydmljZSB9IGZyb20gJ0AvY29yZS9JZFNlcnZpY2UuanMnO1xuaW1wb3J0IHsgRW5kcG9pbnQgfSBmcm9tICdAL3NlcnZlci9hcGkvZW5kcG9pbnQtYmFzZS5qcyc7XG5pbXBvcnQgeyBHZXR0ZXJTZXJ2aWNlIH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL0dldHRlclNlcnZpY2UuanMnO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuaW1wb3J0IHsgQXBpRXJyb3IgfSBmcm9tICcuLi8uLi8uLi9lcnJvci5qcyc7XG5cbmV4cG9ydCBjb25zdCBtZXRhID0ge1xuXHR0YWdzOiBbJ25vdGVzJ10sXG5cblx0cmVxdWlyZUNyZWRlbnRpYWw6IHRydWUsXG5cblx0a2luZDogJ3dyaXRlOmFjY291bnQnLFxuXG5cdGxpbWl0OiB7XG5cdFx0ZHVyYXRpb246IG1zKCcxaG91cicpLFxuXHRcdG1heDogMTAsXG5cdH0sXG5cblx0ZXJyb3JzOiB7XG5cdFx0bm9TdWNoTm90ZToge1xuXHRcdFx0bWVzc2FnZTogJ05vIHN1Y2ggbm90ZS4nLFxuXHRcdFx0Y29kZTogJ05PX1NVQ0hfTk9URScsXG5cdFx0XHRpZDogJzVmZjY3YWRhLWVkM2ItMmU3MS04ZTg3LWExYTQyMWUxNzdkMicsXG5cdFx0fSxcblx0fSxcbn0gYXMgY29uc3Q7XG5cbmV4cG9ydCBjb25zdCBwYXJhbURlZiA9IHtcblx0dHlwZTogJ29iamVjdCcsXG5cdHByb3BlcnRpZXM6IHtcblx0XHRub3RlSWQ6IHsgdHlwZTogJ3N0cmluZycsIGZvcm1hdDogJ21pc3NrZXk6aWQnIH0sXG5cdH0sXG5cdHJlcXVpcmVkOiBbJ25vdGVJZCddLFxufSBhcyBjb25zdDtcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGRlZmF1bHQgY2xhc3MgZXh0ZW5kcyBFbmRwb2ludDx0eXBlb2YgbWV0YSwgdHlwZW9mIHBhcmFtRGVmPiB7IC8vIGVzbGludC1kaXNhYmxlLWxpbmUgaW1wb3J0L25vLWRlZmF1bHQtZXhwb3J0XG5cdGNvbnN0cnVjdG9yKFxuXHRcdEBJbmplY3QoREkubm90ZXNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgbm90ZXNSZXBvc2l0b3J5OiBOb3Rlc1JlcG9zaXRvcnksXG5cblx0XHRASW5qZWN0KERJLm5vdGVUaHJlYWRNdXRpbmdzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIG5vdGVUaHJlYWRNdXRpbmdzUmVwb3NpdG9yeTogTm90ZVRocmVhZE11dGluZ3NSZXBvc2l0b3J5LFxuXG5cdFx0cHJpdmF0ZSBnZXR0ZXJTZXJ2aWNlOiBHZXR0ZXJTZXJ2aWNlLFxuXHRcdHByaXZhdGUgaWRTZXJ2aWNlOiBJZFNlcnZpY2UsXG5cdCkge1xuXHRcdHN1cGVyKG1ldGEsIHBhcmFtRGVmLCBhc3luYyAocHMsIG1lKSA9PiB7XG5cdFx0XHRjb25zdCBub3RlID0gYXdhaXQgdGhpcy5nZXR0ZXJTZXJ2aWNlLmdldE5vdGUocHMubm90ZUlkKS5jYXRjaChlcnIgPT4ge1xuXHRcdFx0XHRpZiAoZXJyLmlkID09PSAnOTcyNWQwY2UtYmEyOC00ZGRlLTk1YTctMmNiYjJjMTVkZTI0JykgdGhyb3cgbmV3IEFwaUVycm9yKG1ldGEuZXJyb3JzLm5vU3VjaE5vdGUpO1xuXHRcdFx0XHR0aHJvdyBlcnI7XG5cdFx0XHR9KTtcblxuXHRcdFx0Y29uc3QgX211dGVkTm90ZXMgPSBhd2FpdCB0aGlzLm5vdGVzUmVwb3NpdG9yeS5maW5kKHtcblx0XHRcdFx0d2hlcmU6IFt7XG5cdFx0XHRcdFx0aWQ6IG5vdGUudGhyZWFkSWQgPz8gbm90ZS5pZCxcblx0XHRcdFx0fSwge1xuXHRcdFx0XHRcdHRocmVhZElkOiBub3RlLnRocmVhZElkID8/IG5vdGUuaWQsXG5cdFx0XHRcdH1dLFxuXHRcdFx0fSk7XG5cblx0XHRcdGF3YWl0IHRoaXMubm90ZVRocmVhZE11dGluZ3NSZXBvc2l0b3J5Lmluc2VydCh7XG5cdFx0XHRcdGlkOiB0aGlzLmlkU2VydmljZS5nZW4oKSxcblx0XHRcdFx0dGhyZWFkSWQ6IG5vdGUudGhyZWFkSWQgPz8gbm90ZS5pZCxcblx0XHRcdFx0dXNlcklkOiBtZS5pZCxcblx0XHRcdH0pO1xuXHRcdH0pO1xuXHR9XG59XG4iXSwibmFtZXMiOlsiSW5qZWN0IiwiSW5qZWN0YWJsZSIsIm1zIiwiSWRTZXJ2aWNlIiwiRW5kcG9pbnQiLCJHZXR0ZXJTZXJ2aWNlIiwiREkiLCJBcGlFcnJvciIsIm1ldGEiLCJ0YWdzIiwicmVxdWlyZUNyZWRlbnRpYWwiLCJraW5kIiwibGltaXQiLCJkdXJhdGlvbiIsIm1heCIsImVycm9ycyIsIm5vU3VjaE5vdGUiLCJtZXNzYWdlIiwiY29kZSIsImlkIiwicGFyYW1EZWYiLCJ0eXBlIiwicHJvcGVydGllcyIsIm5vdGVJZCIsImZvcm1hdCIsInJlcXVpcmVkIiwibm90ZXNSZXBvc2l0b3J5Iiwibm90ZVRocmVhZE11dGluZ3NSZXBvc2l0b3J5IiwiZ2V0dGVyU2VydmljZSIsImlkU2VydmljZSIsInBzIiwibWUiLCJub3RlIiwiZ2V0Tm90ZSIsImNhdGNoIiwiZXJyIiwiX211dGVkTm90ZXMiLCJmaW5kIiwid2hlcmUiLCJ0aHJlYWRJZCIsImluc2VydCIsImdlbiIsInVzZXJJZCJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxNQUFNLEVBQUVDLFVBQVUsUUFBUSxpQkFBaUI7QUFDcEQsT0FBT0MsUUFBUSxLQUFLO0FBRXBCLFNBQVNDLFNBQVMsUUFBUSxtQ0FBc0I7QUFDaEQsU0FBU0MsUUFBUSxRQUFRLDRCQUFnQztBQUN6RCxTQUFTQyxhQUFhLFFBQVEsNEJBQWdDO0FBQzlELFNBQVNDLEVBQUUsUUFBUSwrQkFBa0I7QUFDckMsU0FBU0MsUUFBUSxRQUFRLG9CQUFvQjtBQUU3QyxPQUFPLE1BQU1DLE9BQU87SUFDbkJDLE1BQU07UUFBQztLQUFRO0lBRWZDLG1CQUFtQjtJQUVuQkMsTUFBTTtJQUVOQyxPQUFPO1FBQ05DLFVBQVVYLEdBQUc7UUFDYlksS0FBSztJQUNOO0lBRUFDLFFBQVE7UUFDUEMsWUFBWTtZQUNYQyxTQUFTO1lBQ1RDLE1BQU07WUFDTkMsSUFBSTtRQUNMO0lBQ0Q7QUFDRCxFQUFXO0FBRVgsT0FBTyxNQUFNQyxXQUFXO0lBQ3ZCQyxNQUFNO0lBQ05DLFlBQVk7UUFDWEMsUUFBUTtZQUFFRixNQUFNO1lBQVVHLFFBQVE7UUFBYTtJQUNoRDtJQUNBQyxVQUFVO1FBQUM7S0FBUztBQUNyQixFQUFXO0FBR1gsZUFBZSxxQkFBY3JCOzs7OztJQUM1QixZQUNDLEFBQ1FzQixlQUFnQyxFQUV4QyxBQUNRQywyQkFBd0QsRUFFaEUsQUFBUUMsYUFBNEIsRUFDcEMsQUFBUUMsU0FBb0IsQ0FDM0I7UUFDRCxLQUFLLENBQUNyQixNQUFNWSxVQUFVLE9BQU9VLElBQUlDO1lBQ2hDLE1BQU1DLE9BQU8sTUFBTSxJQUFJLENBQUNKLGFBQWEsQ0FBQ0ssT0FBTyxDQUFDSCxHQUFHUCxNQUFNLEVBQUVXLEtBQUssQ0FBQ0MsQ0FBQUE7Z0JBQzlELElBQUlBLElBQUloQixFQUFFLEtBQUssd0NBQXdDLE1BQU0sSUFBSVosU0FBU0MsS0FBS08sTUFBTSxDQUFDQyxVQUFVO2dCQUNoRyxNQUFNbUI7WUFDUDtZQUVBLE1BQU1DLGNBQWMsTUFBTSxJQUFJLENBQUNWLGVBQWUsQ0FBQ1csSUFBSSxDQUFDO2dCQUNuREMsT0FBTztvQkFBQzt3QkFDUG5CLElBQUlhLEtBQUtPLFFBQVEsSUFBSVAsS0FBS2IsRUFBRTtvQkFDN0I7b0JBQUc7d0JBQ0ZvQixVQUFVUCxLQUFLTyxRQUFRLElBQUlQLEtBQUtiLEVBQUU7b0JBQ25DO2lCQUFFO1lBQ0g7WUFFQSxNQUFNLElBQUksQ0FBQ1EsMkJBQTJCLENBQUNhLE1BQU0sQ0FBQztnQkFDN0NyQixJQUFJLElBQUksQ0FBQ1UsU0FBUyxDQUFDWSxHQUFHO2dCQUN0QkYsVUFBVVAsS0FBS08sUUFBUSxJQUFJUCxLQUFLYixFQUFFO2dCQUNsQ3VCLFFBQVFYLEdBQUdaLEVBQUU7WUFDZDtRQUNELFNBM0JRTyxrQkFBQUEsc0JBR0FDLDhCQUFBQSxrQ0FFQUMsZ0JBQUFBLG9CQUNBQyxZQUFBQTtJQXNCVDtBQUNEOzs7MkJBOUJhSDsyQkFHQUMifQ==