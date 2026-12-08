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
import { Endpoint } from "../../../endpoint-base.js";
import { QueryService } from "../../../../../core/QueryService.js";
import { NoteEntityService } from "../../../../../core/entities/NoteEntityService.js";
import { DI } from "../../../../../di-symbols.js";
import { RoleService } from "../../../../../core/RoleService.js";
import { ApiError } from "../../../error.js";
export const meta = {
    tags: [
        'drive',
        'notes'
    ],
    requireCredential: true,
    kind: 'read:drive',
    description: 'Find the notes to which the given file is attached.',
    res: {
        type: 'array',
        optional: false,
        nullable: false,
        items: {
            type: 'object',
            optional: false,
            nullable: false,
            ref: 'Note'
        }
    },
    errors: {
        noSuchFile: {
            message: 'No such file.',
            code: 'NO_SUCH_FILE',
            id: 'c118ece3-2e4b-4296-99d1-51756e32d232'
        }
    }
};
export const paramDef = {
    type: 'object',
    properties: {
        sinceId: {
            type: 'string',
            format: 'misskey:id'
        },
        untilId: {
            type: 'string',
            format: 'misskey:id'
        },
        sinceDate: {
            type: 'integer'
        },
        untilDate: {
            type: 'integer'
        },
        limit: {
            type: 'integer',
            minimum: 1,
            maximum: 100,
            default: 10
        },
        fileId: {
            type: 'string',
            format: 'misskey:id'
        }
    },
    required: [
        'fileId'
    ]
};
export default class _class extends Endpoint {
    driveFilesRepository;
    notesRepository;
    noteEntityService;
    queryService;
    roleService;
    constructor(driveFilesRepository, notesRepository, noteEntityService, queryService, roleService){
        super(meta, paramDef, async (ps, me)=>{
            // Fetch file
            const file = await this.driveFilesRepository.findOneBy({
                id: ps.fileId,
                userId: await this.roleService.isModerator(me) ? undefined : me.id
            });
            if (file == null) {
                throw new ApiError(meta.errors.noSuchFile);
            }
            const query = this.queryService.makePaginationQuery(this.notesRepository.createQueryBuilder('note'), ps.sinceId, ps.untilId, ps.sinceDate, ps.untilDate);
            query.andWhere(':file <@ note.fileIds', {
                file: [
                    file.id
                ]
            });
            const notes = await query.limit(ps.limit).getMany();
            return await this.noteEntityService.packMany(notes, me, {
                detail: true
            });
        }), this.driveFilesRepository = driveFilesRepository, this.notesRepository = notesRepository, this.noteEntityService = noteEntityService, this.queryService = queryService, this.roleService = roleService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.driveFilesRepository)),
    _ts_param(1, Inject(DI.notesRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof DriveFilesRepository === "undefined" ? Object : DriveFilesRepository,
        typeof NotesRepository === "undefined" ? Object : NotesRepository,
        typeof NoteEntityService === "undefined" ? Object : NoteEntityService,
        typeof QueryService === "undefined" ? Object : QueryService,
        typeof RoleService === "undefined" ? Object : RoleService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9kcml2ZS9maWxlcy9hdHRhY2hlZC1ub3Rlcy50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0LCBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHsgRW5kcG9pbnQgfSBmcm9tICdAL3NlcnZlci9hcGkvZW5kcG9pbnQtYmFzZS5qcyc7XG5pbXBvcnQgdHlwZSB7IE5vdGVzUmVwb3NpdG9yeSwgRHJpdmVGaWxlc1JlcG9zaXRvcnkgfSBmcm9tICdAL21vZGVscy9fLmpzJztcbmltcG9ydCB7IFF1ZXJ5U2VydmljZSB9IGZyb20gJ0AvY29yZS9RdWVyeVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgTm90ZUVudGl0eVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvZW50aXRpZXMvTm90ZUVudGl0eVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuaW1wb3J0IHsgUm9sZVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvUm9sZVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgQXBpRXJyb3IgfSBmcm9tICcuLi8uLi8uLi9lcnJvci5qcyc7XG5cbmV4cG9ydCBjb25zdCBtZXRhID0ge1xuXHR0YWdzOiBbJ2RyaXZlJywgJ25vdGVzJ10sXG5cblx0cmVxdWlyZUNyZWRlbnRpYWw6IHRydWUsXG5cblx0a2luZDogJ3JlYWQ6ZHJpdmUnLFxuXG5cdGRlc2NyaXB0aW9uOiAnRmluZCB0aGUgbm90ZXMgdG8gd2hpY2ggdGhlIGdpdmVuIGZpbGUgaXMgYXR0YWNoZWQuJyxcblxuXHRyZXM6IHtcblx0XHR0eXBlOiAnYXJyYXknLFxuXHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdGl0ZW1zOiB7XG5cdFx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0cmVmOiAnTm90ZScsXG5cdFx0fSxcblx0fSxcblxuXHRlcnJvcnM6IHtcblx0XHRub1N1Y2hGaWxlOiB7XG5cdFx0XHRtZXNzYWdlOiAnTm8gc3VjaCBmaWxlLicsXG5cdFx0XHRjb2RlOiAnTk9fU1VDSF9GSUxFJyxcblx0XHRcdGlkOiAnYzExOGVjZTMtMmU0Yi00Mjk2LTk5ZDEtNTE3NTZlMzJkMjMyJyxcblx0XHR9LFxuXHR9LFxufSBhcyBjb25zdDtcblxuZXhwb3J0IGNvbnN0IHBhcmFtRGVmID0ge1xuXHR0eXBlOiAnb2JqZWN0Jyxcblx0cHJvcGVydGllczoge1xuXHRcdHNpbmNlSWQ6IHsgdHlwZTogJ3N0cmluZycsIGZvcm1hdDogJ21pc3NrZXk6aWQnIH0sXG5cdFx0dW50aWxJZDogeyB0eXBlOiAnc3RyaW5nJywgZm9ybWF0OiAnbWlzc2tleTppZCcgfSxcblx0XHRzaW5jZURhdGU6IHsgdHlwZTogJ2ludGVnZXInIH0sXG5cdFx0dW50aWxEYXRlOiB7IHR5cGU6ICdpbnRlZ2VyJyB9LFxuXHRcdGxpbWl0OiB7IHR5cGU6ICdpbnRlZ2VyJywgbWluaW11bTogMSwgbWF4aW11bTogMTAwLCBkZWZhdWx0OiAxMCB9LFxuXHRcdGZpbGVJZDogeyB0eXBlOiAnc3RyaW5nJywgZm9ybWF0OiAnbWlzc2tleTppZCcgfSxcblx0fSxcblx0cmVxdWlyZWQ6IFsnZmlsZUlkJ10sXG59IGFzIGNvbnN0O1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgZGVmYXVsdCBjbGFzcyBleHRlbmRzIEVuZHBvaW50PHR5cGVvZiBtZXRhLCB0eXBlb2YgcGFyYW1EZWY+IHsgLy8gZXNsaW50LWRpc2FibGUtbGluZSBpbXBvcnQvbm8tZGVmYXVsdC1leHBvcnRcblx0Y29uc3RydWN0b3IoXG5cdFx0QEluamVjdChESS5kcml2ZUZpbGVzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIGRyaXZlRmlsZXNSZXBvc2l0b3J5OiBEcml2ZUZpbGVzUmVwb3NpdG9yeSxcblxuXHRcdEBJbmplY3QoREkubm90ZXNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgbm90ZXNSZXBvc2l0b3J5OiBOb3Rlc1JlcG9zaXRvcnksXG5cblx0XHRwcml2YXRlIG5vdGVFbnRpdHlTZXJ2aWNlOiBOb3RlRW50aXR5U2VydmljZSxcblx0XHRwcml2YXRlIHF1ZXJ5U2VydmljZTogUXVlcnlTZXJ2aWNlLFxuXHRcdHByaXZhdGUgcm9sZVNlcnZpY2U6IFJvbGVTZXJ2aWNlLFxuXHQpIHtcblx0XHRzdXBlcihtZXRhLCBwYXJhbURlZiwgYXN5bmMgKHBzLCBtZSkgPT4ge1xuXHRcdFx0Ly8gRmV0Y2ggZmlsZVxuXHRcdFx0Y29uc3QgZmlsZSA9IGF3YWl0IHRoaXMuZHJpdmVGaWxlc1JlcG9zaXRvcnkuZmluZE9uZUJ5KHtcblx0XHRcdFx0aWQ6IHBzLmZpbGVJZCxcblx0XHRcdFx0dXNlcklkOiBhd2FpdCB0aGlzLnJvbGVTZXJ2aWNlLmlzTW9kZXJhdG9yKG1lKSA/IHVuZGVmaW5lZCA6IG1lLmlkLFxuXHRcdFx0fSk7XG5cblx0XHRcdGlmIChmaWxlID09IG51bGwpIHtcblx0XHRcdFx0dGhyb3cgbmV3IEFwaUVycm9yKG1ldGEuZXJyb3JzLm5vU3VjaEZpbGUpO1xuXHRcdFx0fVxuXG5cdFx0XHRjb25zdCBxdWVyeSA9IHRoaXMucXVlcnlTZXJ2aWNlLm1ha2VQYWdpbmF0aW9uUXVlcnkodGhpcy5ub3Rlc1JlcG9zaXRvcnkuY3JlYXRlUXVlcnlCdWlsZGVyKCdub3RlJyksIHBzLnNpbmNlSWQsIHBzLnVudGlsSWQsIHBzLnNpbmNlRGF0ZSwgcHMudW50aWxEYXRlKTtcblx0XHRcdHF1ZXJ5LmFuZFdoZXJlKCc6ZmlsZSA8QCBub3RlLmZpbGVJZHMnLCB7IGZpbGU6IFtmaWxlLmlkXSB9KTtcblxuXHRcdFx0Y29uc3Qgbm90ZXMgPSBhd2FpdCBxdWVyeS5saW1pdChwcy5saW1pdCkuZ2V0TWFueSgpO1xuXG5cdFx0XHRyZXR1cm4gYXdhaXQgdGhpcy5ub3RlRW50aXR5U2VydmljZS5wYWNrTWFueShub3RlcywgbWUsIHtcblx0XHRcdFx0ZGV0YWlsOiB0cnVlLFxuXHRcdFx0fSk7XG5cdFx0fSk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJJbmplY3QiLCJJbmplY3RhYmxlIiwiRW5kcG9pbnQiLCJRdWVyeVNlcnZpY2UiLCJOb3RlRW50aXR5U2VydmljZSIsIkRJIiwiUm9sZVNlcnZpY2UiLCJBcGlFcnJvciIsIm1ldGEiLCJ0YWdzIiwicmVxdWlyZUNyZWRlbnRpYWwiLCJraW5kIiwiZGVzY3JpcHRpb24iLCJyZXMiLCJ0eXBlIiwib3B0aW9uYWwiLCJudWxsYWJsZSIsIml0ZW1zIiwicmVmIiwiZXJyb3JzIiwibm9TdWNoRmlsZSIsIm1lc3NhZ2UiLCJjb2RlIiwiaWQiLCJwYXJhbURlZiIsInByb3BlcnRpZXMiLCJzaW5jZUlkIiwiZm9ybWF0IiwidW50aWxJZCIsInNpbmNlRGF0ZSIsInVudGlsRGF0ZSIsImxpbWl0IiwibWluaW11bSIsIm1heGltdW0iLCJkZWZhdWx0IiwiZmlsZUlkIiwicmVxdWlyZWQiLCJkcml2ZUZpbGVzUmVwb3NpdG9yeSIsIm5vdGVzUmVwb3NpdG9yeSIsIm5vdGVFbnRpdHlTZXJ2aWNlIiwicXVlcnlTZXJ2aWNlIiwicm9sZVNlcnZpY2UiLCJwcyIsIm1lIiwiZmlsZSIsImZpbmRPbmVCeSIsInVzZXJJZCIsImlzTW9kZXJhdG9yIiwidW5kZWZpbmVkIiwicXVlcnkiLCJtYWtlUGFnaW5hdGlvblF1ZXJ5IiwiY3JlYXRlUXVlcnlCdWlsZGVyIiwiYW5kV2hlcmUiLCJub3RlcyIsImdldE1hbnkiLCJwYWNrTWFueSIsImRldGFpbCJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxNQUFNLEVBQUVDLFVBQVUsUUFBUSxpQkFBaUI7QUFDcEQsU0FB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