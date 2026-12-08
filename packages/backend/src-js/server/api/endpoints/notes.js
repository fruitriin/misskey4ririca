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
import { Endpoint } from "../endpoint-base.js";
import { QueryService } from "../../../core/QueryService.js";
import { NoteEntityService } from "../../../core/entities/NoteEntityService.js";
import { DI } from "../../../di-symbols.js";
export const meta = {
    tags: [
        'notes'
    ],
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
    }
};
export const paramDef = {
    type: 'object',
    properties: {
        local: {
            type: 'boolean',
            default: false
        },
        reply: {
            type: 'boolean'
        },
        renote: {
            type: 'boolean'
        },
        withFiles: {
            type: 'boolean'
        },
        poll: {
            type: 'boolean'
        },
        limit: {
            type: 'integer',
            minimum: 1,
            maximum: 100,
            default: 10
        },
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
        }
    },
    required: []
};
export default class _class extends Endpoint {
    notesRepository;
    noteEntityService;
    queryService;
    constructor(notesRepository, noteEntityService, queryService){
        super(meta, paramDef, async (ps, me)=>{
            const query = this.queryService.makePaginationQuery(this.notesRepository.createQueryBuilder('note'), ps.sinceId, ps.untilId, ps.sinceDate, ps.untilDate).andWhere('note.visibility = \'public\'').andWhere('note.localOnly = FALSE').innerJoinAndSelect('note.user', 'user').leftJoinAndSelect('note.reply', 'reply').leftJoinAndSelect('note.renote', 'renote').leftJoinAndSelect('reply.user', 'replyUser').leftJoinAndSelect('renote.user', 'renoteUser');
            if (ps.local) {
                query.andWhere('note.userHost IS NULL');
            }
            if (ps.reply !== undefined) {
                query.andWhere(ps.reply ? 'note.replyId IS NOT NULL' : 'note.replyId IS NULL');
            }
            if (ps.renote !== undefined) {
                query.andWhere(ps.renote ? 'note.renoteId IS NOT NULL' : 'note.renoteId IS NULL');
            }
            if (ps.withFiles !== undefined) {
                query.andWhere(ps.withFiles ? 'note.fileIds != \'{}\'' : 'note.fileIds = \'{}\'');
            }
            if (ps.poll !== undefined) {
                query.andWhere(ps.poll ? 'note.hasPoll = TRUE' : 'note.hasPoll = FALSE');
            }
            // TODO
            //if (bot != undefined) {
            //	query.isBot = bot;
            //}
            const notes = await query.limit(ps.limit).getMany();
            return await this.noteEntityService.packMany(notes);
        }), this.notesRepository = notesRepository, this.noteEntityService = noteEntityService, this.queryService = queryService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.notesRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof NotesRepository === "undefined" ? Object : NotesRepository,
        typeof NoteEntityService === "undefined" ? Object : NoteEntityService,
        typeof QueryService === "undefined" ? Object : QueryService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9ub3Rlcy50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0LCBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHR5cGUgeyBOb3Rlc1JlcG9zaXRvcnkgfSBmcm9tICdAL21vZGVscy9fLmpzJztcbmltcG9ydCB7IEVuZHBvaW50IH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL2VuZHBvaW50LWJhc2UuanMnO1xuaW1wb3J0IHsgUXVlcnlTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL1F1ZXJ5U2VydmljZS5qcyc7XG5pbXBvcnQgeyBOb3RlRW50aXR5U2VydmljZSB9IGZyb20gJ0AvY29yZS9lbnRpdGllcy9Ob3RlRW50aXR5U2VydmljZS5qcyc7XG5pbXBvcnQgeyBESSB9IGZyb20gJ0AvZGktc3ltYm9scy5qcyc7XG5cbmV4cG9ydCBjb25zdCBtZXRhID0ge1xuXHR0YWdzOiBbJ25vdGVzJ10sXG5cblx0cmVzOiB7XG5cdFx0dHlwZTogJ2FycmF5Jyxcblx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRpdGVtczoge1xuXHRcdFx0dHlwZTogJ29iamVjdCcsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdHJlZjogJ05vdGUnLFxuXHRcdH0sXG5cdH0sXG59IGFzIGNvbnN0O1xuXG5leHBvcnQgY29uc3QgcGFyYW1EZWYgPSB7XG5cdHR5cGU6ICdvYmplY3QnLFxuXHRwcm9wZXJ0aWVzOiB7XG5cdFx0bG9jYWw6IHsgdHlwZTogJ2Jvb2xlYW4nLCBkZWZhdWx0OiBmYWxzZSB9LFxuXHRcdHJlcGx5OiB7IHR5cGU6ICdib29sZWFuJyB9LFxuXHRcdHJlbm90ZTogeyB0eXBlOiAnYm9vbGVhbicgfSxcblx0XHR3aXRoRmlsZXM6IHsgdHlwZTogJ2Jvb2xlYW4nIH0sXG5cdFx0cG9sbDogeyB0eXBlOiAnYm9vbGVhbicgfSxcblx0XHRsaW1pdDogeyB0eXBlOiAnaW50ZWdlcicsIG1pbmltdW06IDEsIG1heGltdW06IDEwMCwgZGVmYXVsdDogMTAgfSxcblx0XHRzaW5jZUlkOiB7IHR5cGU6ICdzdHJpbmcnLCBmb3JtYXQ6ICdtaXNza2V5OmlkJyB9LFxuXHRcdHVudGlsSWQ6IHsgdHlwZTogJ3N0cmluZycsIGZvcm1hdDogJ21pc3NrZXk6aWQnIH0sXG5cdFx0c2luY2VEYXRlOiB7IHR5cGU6ICdpbnRlZ2VyJyB9LFxuXHRcdHVudGlsRGF0ZTogeyB0eXBlOiAnaW50ZWdlcicgfSxcblx0fSxcblx0cmVxdWlyZWQ6IFtdLFxufSBhcyBjb25zdDtcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGRlZmF1bHQgY2xhc3MgZXh0ZW5kcyBFbmRwb2ludDx0eXBlb2YgbWV0YSwgdHlwZW9mIHBhcmFtRGVmPiB7IC8vIGVzbGludC1kaXNhYmxlLWxpbmUgaW1wb3J0L25vLWRlZmF1bHQtZXhwb3J0XG5cdGNvbnN0cnVjdG9yKFxuXHRcdEBJbmplY3QoREkubm90ZXNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgbm90ZXNSZXBvc2l0b3J5OiBOb3Rlc1JlcG9zaXRvcnksXG5cblx0XHRwcml2YXRlIG5vdGVFbnRpdHlTZXJ2aWNlOiBOb3RlRW50aXR5U2VydmljZSxcblx0XHRwcml2YXRlIHF1ZXJ5U2VydmljZTogUXVlcnlTZXJ2aWNlLFxuXHQpIHtcblx0XHRzdXBlcihtZXRhLCBwYXJhbURlZiwgYXN5bmMgKHBzLCBtZSkgPT4ge1xuXHRcdFx0Y29uc3QgcXVlcnkgPSB0aGlzLnF1ZXJ5U2VydmljZS5tYWtlUGFnaW5hdGlvblF1ZXJ5KHRoaXMubm90ZXNSZXBvc2l0b3J5LmNyZWF0ZVF1ZXJ5QnVpbGRlcignbm90ZScpLCBwcy5zaW5jZUlkLCBwcy51bnRpbElkLCBwcy5zaW5jZURhdGUsIHBzLnVudGlsRGF0ZSlcblx0XHRcdFx0LmFuZFdoZXJlKCdub3RlLnZpc2liaWxpdHkgPSBcXCdwdWJsaWNcXCcnKVxuXHRcdFx0XHQuYW5kV2hlcmUoJ25vdGUubG9jYWxPbmx5ID0gRkFMU0UnKVxuXHRcdFx0XHQuaW5uZXJKb2luQW5kU2VsZWN0KCdub3RlLnVzZXInLCAndXNlcicpXG5cdFx0XHRcdC5sZWZ0Sm9pbkFuZFNlbGVjdCgnbm90ZS5yZXBseScsICdyZXBseScpXG5cdFx0XHRcdC5sZWZ0Sm9pbkFuZFNlbGVjdCgnbm90ZS5yZW5vdGUnLCAncmVub3RlJylcblx0XHRcdFx0LmxlZnRKb2luQW5kU2VsZWN0KCdyZXBseS51c2VyJywgJ3JlcGx5VXNlcicpXG5cdFx0XHRcdC5sZWZ0Sm9pbkFuZFNlbGVjdCgncmVub3RlLnVzZXInLCAncmVub3RlVXNlcicpO1xuXG5cdFx0XHRpZiAocHMubG9jYWwpIHtcblx0XHRcdFx0cXVlcnkuYW5kV2hlcmUoJ25vdGUudXNlckhvc3QgSVMgTlVMTCcpO1xuXHRcdFx0fVxuXG5cdFx0XHRpZiAocHMucmVwbHkgIT09IHVuZGVmaW5lZCkge1xuXHRcdFx0XHRxdWVyeS5hbmRXaGVyZShwcy5yZXBseSA/ICdub3RlLnJlcGx5SWQgSVMgTk9UIE5VTEwnIDogJ25vdGUucmVwbHlJZCBJUyBOVUxMJyk7XG5cdFx0XHR9XG5cblx0XHRcdGlmIChwcy5yZW5vdGUgIT09IHVuZGVmaW5lZCkge1xuXHRcdFx0XHRxdWVyeS5hbmRXaGVyZShwcy5yZW5vdGUgPyAnbm90ZS5yZW5vdGVJZCBJUyBOT1QgTlVMTCcgOiAnbm90ZS5yZW5vdGVJZCBJUyBOVUxMJyk7XG5cdFx0XHR9XG5cblx0XHRcdGlmIChwcy53aXRoRmlsZXMgIT09IHVuZGVmaW5lZCkge1xuXHRcdFx0XHRxdWVyeS5hbmRXaGVyZShwcy53aXRoRmlsZXMgPyAnbm90ZS5maWxlSWRzICE9IFxcJ3t9XFwnJyA6ICdub3RlLmZpbGVJZHMgPSBcXCd7fVxcJycpO1xuXHRcdFx0fVxuXG5cdFx0XHRpZiAocHMucG9sbCAhPT0gdW5kZWZpbmVkKSB7XG5cdFx0XHRcdHF1ZXJ5LmFuZFdoZXJlKHBzLnBvbGwgPyAnbm90ZS5oYXNQb2xsID0gVFJVRScgOiAnbm90ZS5oYXNQb2xsID0gRkFMU0UnKTtcblx0XHRcdH1cblxuXHRcdFx0Ly8gVE9ET1xuXHRcdFx0Ly9pZiAoYm90ICE9IHVuZGVmaW5lZCkge1xuXHRcdFx0Ly9cdHF1ZXJ5LmlzQm90ID0gYm90O1xuXHRcdFx0Ly99XG5cblx0XHRcdGNvbnN0IG5vdGVzID0gYXdhaXQgcXVlcnkubGltaXQocHMubGltaXQpLmdldE1hbnkoKTtcblxuXHRcdFx0cmV0dXJuIGF3YWl0IHRoaXMubm90ZUVudGl0eVNlcnZpY2UucGFja01hbnkobm90ZXMpO1xuXHRcdH0pO1xuXHR9XG59XG4iXSwibmFtZXMiOlsiSW5qZWN0IiwiSW5qZWN0YWJsZSIsIkVuZHBvaW50IiwiUXVlcnlTZXJ2aWNlIiwiTm90ZUVudGl0eVNlcnZpY2UiLCJESSIsIm1ldGEiLCJ0YWdzIiwicmVzIiwidHlwZSIsIm9wdGlvbmFsIiwibnVsbGFibGUiLCJpdGVtcyIsInJlZiIsInBhcmFtRGVmIiwicHJvcGVydGllcyIsImxvY2FsIiwiZGVmYXVsdCIsInJlcGx5IiwicmVub3RlIiwid2l0aEZpbGVzIiwicG9sbCIsImxpbWl0IiwibWluaW11bSIsIm1heGltdW0iLCJzaW5jZUlkIiwiZm9ybWF0IiwidW50aWxJZCIsInNpbmNlRGF0ZSIsInVudGlsRGF0ZSIsInJlcXVpcmVkIiwibm90ZXNSZXBvc2l0b3J5Iiwibm90ZUVudGl0eVNlcnZpY2UiLCJxdWVyeVNlcnZpY2UiLCJwcyIsIm1lIiwicXVlcnkiLCJtYWtlUGFnaW5hdGlvblF1ZXJ5IiwiY3JlYXRlUXVlcnlCdWlsZGVyIiwiYW5kV2hlcmUiLCJpbm5lckpvaW5BbmRTZWxlY3QiLCJsZWZ0Sm9pbkFuZFNlbGVjdCIsInVuZGVmaW5lZCIsIm5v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