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
import { Brackets } from "typeorm";
import { Endpoint } from "../../endpoint-base.js";
import { QueryService } from "../../../../core/QueryService.js";
import { NoteEntityService } from "../../../../core/entities/NoteEntityService.js";
import { DI } from "../../../../di-symbols.js";
import { sqlLikeEscape } from "../../../../misc/sql-like-escape.js";
import { ApiError } from "../../error.js";
export const meta = {
    tags: [
        'account',
        'notes',
        'clips'
    ],
    requireCredential: false,
    kind: 'read:account',
    errors: {
        noSuchClip: {
            message: 'No such clip.',
            code: 'NO_SUCH_CLIP',
            id: '1d7645e6-2b6d-4635-b0fe-fe22b0e72e00'
        }
    },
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
        clipId: {
            type: 'string',
            format: 'misskey:id'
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
        },
        search: {
            type: 'string',
            minLength: 1,
            maxLength: 100,
            nullable: true
        }
    },
    required: [
        'clipId'
    ]
};
export default class _class extends Endpoint {
    clipsRepository;
    notesRepository;
    clipNotesRepository;
    noteEntityService;
    queryService;
    constructor(clipsRepository, notesRepository, clipNotesRepository, noteEntityService, queryService){
        super(meta, paramDef, async (ps, me)=>{
            const clip = await this.clipsRepository.findOneBy({
                id: ps.clipId
            });
            if (clip == null) {
                throw new ApiError(meta.errors.noSuchClip);
            }
            if (!clip.isPublic && (me == null || clip.userId !== me.id)) {
                throw new ApiError(meta.errors.noSuchClip);
            }
            const query = this.queryService.makePaginationQuery(this.notesRepository.createQueryBuilder('note'), ps.sinceId, ps.untilId, ps.sinceDate, ps.untilDate).innerJoin(this.clipNotesRepository.metadata.targetName, 'clipNote', 'clipNote.noteId = note.id').innerJoinAndSelect('note.user', 'user').leftJoinAndSelect('note.reply', 'reply').leftJoinAndSelect('note.renote', 'renote').leftJoinAndSelect('reply.user', 'replyUser').leftJoinAndSelect('renote.user', 'renoteUser').andWhere('clipNote.clipId = :clipId', {
                clipId: clip.id
            });
            this.queryService.generateVisibilityQuery(query, me);
            this.queryService.generateBlockedHostQueryForNote(query);
            // this.queryService.generateSuspendedUserQueryForNote(query); // To avoid problems with removing notes, ignoring suspended user for now
            if (me) {
                this.queryService.generateMutedUserQueryForNotes(query, me);
                this.queryService.generateBlockedUserQueryForNotes(query, me);
                this.queryService.generateMutedUserQueryForNotes(query, me, {
                    noteColumn: 'renote'
                });
                this.queryService.generateBlockedUserQueryForNotes(query, me, {
                    noteColumn: 'renote'
                });
            }
            if (ps.search != null) {
                for (const word of ps.search.trim().split(' ')){
                    query.andWhere(new Brackets((qb)=>{
                        qb.orWhere('note.text ILIKE :search', {
                            search: `%${sqlLikeEscape(word)}%`
                        });
                        qb.orWhere('note.cw ILIKE :search', {
                            search: `%${sqlLikeEscape(word)}%`
                        });
                    }));
                }
            }
            const notes = await query.limit(ps.limit).getMany();
            return await this.noteEntityService.packMany(notes, me);
        }), this.clipsRepository = clipsRepository, this.notesRepository = notesRepository, this.clipNotesRepository = clipNotesRepository, this.noteEntityService = noteEntityService, this.queryService = queryService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.clipsRepository)),
    _ts_param(1, Inject(DI.notesRepository)),
    _ts_param(2, Inject(DI.clipNotesRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof ClipsRepository === "undefined" ? Object : ClipsRepository,
        typeof NotesRepository === "undefined" ? Object : NotesRepository,
        typeof ClipNotesRepository === "undefined" ? Object : ClipNotesRepository,
        typeof NoteEntityService === "undefined" ? Object : NoteEntityService,
        typeof QueryService === "undefined" ? Object : QueryService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9jbGlwcy9ub3Rlcy50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0LCBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHsgQnJhY2tldHMgfSBmcm9tICd0eXBlb3JtJztcbmltcG9ydCB7IEVuZHBvaW50IH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL2VuZHBvaW50LWJhc2UuanMnO1xuaW1wb3J0IHR5cGUgeyBOb3Rlc1JlcG9zaXRvcnksIENsaXBzUmVwb3NpdG9yeSwgQ2xpcE5vdGVzUmVwb3NpdG9yeSB9IGZyb20gJ0AvbW9kZWxzL18uanMnO1xuaW1wb3J0IHsgUXVlcnlTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL1F1ZXJ5U2VydmljZS5qcyc7XG5pbXBvcnQgeyBOb3RlRW50aXR5U2VydmljZSB9IGZyb20gJ0AvY29yZS9lbnRpdGllcy9Ob3RlRW50aXR5U2VydmljZS5qcyc7XG5pbXBvcnQgeyBESSB9IGZyb20gJ0AvZGktc3ltYm9scy5qcyc7XG5pbXBvcnQgeyBzcWxMaWtlRXNjYXBlIH0gZnJvbSAnQC9taXNjL3NxbC1saWtlLWVzY2FwZS5qcyc7XG5pbXBvcnQgeyBBcGlFcnJvciB9IGZyb20gJy4uLy4uL2Vycm9yLmpzJztcblxuZXhwb3J0IGNvbnN0IG1ldGEgPSB7XG5cdHRhZ3M6IFsnYWNjb3VudCcsICdub3RlcycsICdjbGlwcyddLFxuXG5cdHJlcXVpcmVDcmVkZW50aWFsOiBmYWxzZSxcblxuXHRraW5kOiAncmVhZDphY2NvdW50JyxcblxuXHRlcnJvcnM6IHtcblx0XHRub1N1Y2hDbGlwOiB7XG5cdFx0XHRtZXNzYWdlOiAnTm8gc3VjaCBjbGlwLicsXG5cdFx0XHRjb2RlOiAnTk9fU1VDSF9DTElQJyxcblx0XHRcdGlkOiAnMWQ3NjQ1ZTYtMmI2ZC00NjM1LWIwZmUtZmUyMmIwZTcyZTAwJyxcblx0XHR9LFxuXHR9LFxuXG5cdHJlczoge1xuXHRcdHR5cGU6ICdhcnJheScsXG5cdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0aXRlbXM6IHtcblx0XHRcdHR5cGU6ICdvYmplY3QnLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRyZWY6ICdOb3RlJyxcblx0XHR9LFxuXHR9LFxufSBhcyBjb25zdDtcblxuZXhwb3J0IGNvbnN0IHBhcmFtRGVmID0ge1xuXHR0eXBlOiAnb2JqZWN0Jyxcblx0cHJvcGVydGllczoge1xuXHRcdGNsaXBJZDogeyB0eXBlOiAnc3RyaW5nJywgZm9ybWF0OiAnbWlzc2tleTppZCcgfSxcblx0XHRsaW1pdDogeyB0eXBlOiAnaW50ZWdlcicsIG1pbmltdW06IDEsIG1heGltdW06IDEwMCwgZGVmYXVsdDogMTAgfSxcblx0XHRzaW5jZUlkOiB7IHR5cGU6ICdzdHJpbmcnLCBmb3JtYXQ6ICdtaXNza2V5OmlkJyB9LFxuXHRcdHVudGlsSWQ6IHsgdHlwZTogJ3N0cmluZycsIGZvcm1hdDogJ21pc3NrZXk6aWQnIH0sXG5cdFx0c2luY2VEYXRlOiB7IHR5cGU6ICdpbnRlZ2VyJyB9LFxuXHRcdHVudGlsRGF0ZTogeyB0eXBlOiAnaW50ZWdlcicgfSxcblx0XHRzZWFyY2g6IHsgdHlwZTogJ3N0cmluZycsIG1pbkxlbmd0aDogMSwgbWF4TGVuZ3RoOiAxMDAsIG51bGxhYmxlOiB0cnVlIH0sXG5cdH0sXG5cdHJlcXVpcmVkOiBbJ2NsaXBJZCddLFxufSBhcyBjb25zdDtcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGRlZmF1bHQgY2xhc3MgZXh0ZW5kcyBFbmRwb2ludDx0eXBlb2YgbWV0YSwgdHlwZW9mIHBhcmFtRGVmPiB7IC8vIGVzbGludC1kaXNhYmxlLWxpbmUgaW1wb3J0L25vLWRlZmF1bHQtZXhwb3J0XG5cdGNvbnN0cnVjdG9yKFxuXHRcdEBJbmplY3QoREkuY2xpcHNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgY2xpcHNSZXBvc2l0b3J5OiBDbGlwc1JlcG9zaXRvcnksXG5cblx0XHRASW5qZWN0KERJLm5vdGVzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIG5vdGVzUmVwb3NpdG9yeTogTm90ZXNSZXBvc2l0b3J5LFxuXG5cdFx0QEluamVjdChESS5jbGlwTm90ZXNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgY2xpcE5vdGVzUmVwb3NpdG9yeTogQ2xpcE5vdGVzUmVwb3NpdG9yeSxcblxuXHRcdHByaXZhdGUgbm90ZUVudGl0eVNlcnZpY2U6IE5vdGVFbnRpdHlTZXJ2aWNlLFxuXHRcdHByaXZhdGUgcXVlcnlTZXJ2aWNlOiBRdWVyeVNlcnZpY2UsXG5cdCkge1xuXHRcdHN1cGVyKG1ldGEsIHBhcmFtRGVmLCBhc3luYyAocHMsIG1lKSA9PiB7XG5cdFx0XHRjb25zdCBjbGlwID0gYXdhaXQgdGhpcy5jbGlwc1JlcG9zaXRvcnkuZmluZE9uZUJ5KHtcblx0XHRcdFx0aWQ6IHBzLmNsaXBJZCxcblx0XHRcdH0pO1xuXG5cdFx0XHRpZiAoY2xpcCA9PSBudWxsKSB7XG5cdFx0XHRcdHRocm93IG5ldyBBcGlFcnJvcihtZXRhLmVycm9ycy5ub1N1Y2hDbGlwKTtcblx0XHRcdH1cblxuXHRcdFx0aWYgKCFjbGlwLmlzUHVibGljICYmIChtZSA9PSBudWxsIHx8IChjbGlwLnVzZXJJZCAhPT0gbWUuaWQpKSkge1xuXHRcdFx0XHR0aHJvdyBuZXcgQXBpRXJyb3IobWV0YS5lcnJvcnMubm9TdWNoQ2xpcCk7XG5cdFx0XHR9XG5cblx0XHRcdGNvbnN0IHF1ZXJ5ID0gdGhpcy5xdWVyeVNlcnZpY2UubWFrZVBhZ2luYXRpb25RdWVyeSh0aGlzLm5vdGVzUmVwb3NpdG9yeS5jcmVhdGVRdWVyeUJ1aWxkZXIoJ25vdGUnKSwgcHMuc2luY2VJZCwgcHMudW50aWxJZCwgcHMuc2luY2VEYXRlLCBwcy51bnRpbERhdGUpXG5cdFx0XHRcdC5pbm5lckpvaW4odGhpcy5jbGlwTm90ZXNSZXBvc2l0b3J5Lm1ldGFkYXRhLnRhcmdldE5hbWUsICdjbGlwTm90ZScsICdjbGlwTm90ZS5ub3RlSWQgPSBub3RlLmlkJylcblx0XHRcdFx0LmlubmVySm9pbkFuZFNlbGVjdCgnbm90ZS51c2VyJywgJ3VzZXInKVxuXHRcdFx0XHQubGVmdEpvaW5BbmRTZWxlY3QoJ25vdGUucmVwbHknLCAncmVwbHknKVxuXHRcdFx0XHQubGVmdEpvaW5BbmRTZWxlY3QoJ25vdGUucmVub3RlJywgJ3Jlbm90ZScpXG5cdFx0XHRcdC5sZWZ0Sm9pbkFuZFNlbGVjdCgncmVwbHkudXNlcicsICdyZXBseVVzZXInKVxuXHRcdFx0XHQubGVmdEpvaW5BbmRTZWxlY3QoJ3Jlbm90ZS51c2VyJywgJ3Jlbm90ZVVzZXInKVxuXHRcdFx0XHQuYW5kV2hlcmUoJ2NsaXBOb3RlLmNsaXBJZCA9IDpjbGlwSWQnLCB7IGNsaXBJZDogY2xpcC5pZCB9KTtcblxuXHRcdFx0dGhpcy5xdWVyeVNlcnZpY2UuZ2VuZXJhdGVWaXNpYmlsaXR5UXVlcnkocXVlcnksIG1lKTtcblx0XHRcdHRoaXMucXVlcnlTZXJ2aWNlLmdlbmVyYXRlQmxvY2tlZEhvc3RRdWVyeUZvck5vdGUocXVlcnkpO1xuXHRcdFx0Ly8gdGhpcy5xdWVyeVNlcnZpY2UuZ2VuZXJhdGVTdXNwZW5kZWRVc2VyUXVlcnlGb3JOb3RlKHF1ZXJ5KTsgLy8gVG8gYXZvaWQgcHJvYmxlbXMgd2l0aCByZW1vdmluZyBub3RlcywgaWdub3Jpbmcgc3VzcGVuZGVkIHVzZXIgZm9yIG5vd1xuXHRcdFx0aWYgKG1lKSB7XG5cdFx0XHRcdHRoaXMucXVlcnlTZXJ2aWNlLmdlbmVyYXRlTXV0ZWRVc2VyUXVlcnlGb3JOb3RlcyhxdWVyeSwgbWUpO1xuXHRcdFx0XHR0aGlzLnF1ZXJ5U2VydmljZS5nZW5lcmF0ZUJsb2NrZWRVc2VyUXVlcnlGb3JOb3RlcyhxdWVyeSwgbWUpO1xuXHRcdFx0XHR0aGlzLnF1ZXJ5U2VydmljZS5nZW5lcmF0ZU11dGVkVXNlclF1ZXJ5Rm9yTm90ZXMocXVlcnksIG1lLCB7IG5vdGVDb2x1bW46ICdyZW5vdGUnIH0pO1xuXHRcdFx0XHR0aGlzLnF1ZXJ5U2VydmljZS5nZW5lcmF0ZUJsb2NrZWRVc2VyUXVlcnlGb3JOb3RlcyhxdWVyeSwgbWUsIHsgbm90ZUNvbHVtbjogJ3Jlbm90ZScgfSk7XG5cdFx0XHR9XG5cblx0XHRcdGlmIChwcy5zZWFyY2ggIT0gbnVsbCkge1xuXHRcdFx0XHRmb3IgKGNvbnN0IHdvcmQgb2YgcHMuc2VhcmNoLnRyaW0oKS5zcGxpdCgnICcpKSB7XG5cdFx0XHRcdFx0cXVlcnkuYW5kV2hlcmUobmV3IEJyYWNrZXRzKHFiID0+IHtcblx0XHRcdFx0XHRcdHFiLm9yV2hlcmUoJ25vdGUudGV4dCBJTElLRSA6c2VhcmNoJywgeyBzZWFyY2g6IGAlJHtzcWxMaWtlRXNjYXBlKHdvcmQpfSVgIH0pO1xuXHRcdFx0XHRcdFx0cWIub3JXaGVyZSgnbm90ZS5jdyBJTElLRSA6c2VhcmNoJywgeyBzZWFyY2g6IGAlJHtzcWxMaWtlRXNjYXBlKHdvcmQpfSVgIH0pO1xuXHRcdFx0XHRcdH0pKTtcblx0XHRcdFx0fVxuXHRcdFx0fVxuXG5cdFx0XHRjb25zdCBub3RlcyA9IGF3YWl0IHF1ZXJ5XG5cdFx0XHRcdC5saW1pdChwcy5saW1pdClcblx0XHRcdFx0LmdldE1hbnkoKTtcblxuXHRcdFx0cmV0dXJuIGF3YWl0IHRoaXMubm90ZUVudGl0eVNlcnZpY2UucGFja01hbnkobm90ZXMsIG1lKTtcblx0XHR9KTtcblx0fVxufVxuIl0sIm5hbWVzIjpbIkluamVjdCIsIkluamVjdGFibGUiLCJCcmFja2V0cyIsIkVuZHBvaW50IiwiUXVlcnlTZXJ2aWNlIiwiTm90ZUVudGl0eVNlcnZpY2UiLCJESSIsInNxbExpa2VFc2NhcGUiLCJBcGlFcnJvciIsIm1ldGEiLCJ0YWdzIiwicmVxdWlyZUNyZWRlbnRpYWwiLCJraW5kIiwiZXJyb3JzIiwibm9TdWNoQ2xpcCIsIm1lc3NhZ2UiLCJjb2RlIiwiaWQiLCJyZXMiLCJ0eXBlIiwib3B0aW9uYWwiLCJudWxsYWJsZSIsIml0ZW1zIiwicmVmIiwicGFyYW1EZWYiLCJwcm9wZXJ0aWVzIiwiY2xpcElkIiwiZm9ybWF0IiwibGltaXQiLCJtaW5pbXVtIiwibWF4aW11bSIsImRlZmF1bHQiLCJzaW5jZUlkIiwidW50aWxJZCIsInNpbmNlRGF0ZSIsInVudGlsRGF0ZSIsInNlYXJjaCIsIm1pbkxlbmd0aCIsIm1heExlbmd0aCIsInJlcXVpcmVkIiwiY2xpcHNSZXBvc2l0b3J5Iiwibm90ZXNSZXBvc2l0b3J5IiwiY2xpcE5vdGVzUmVwb3NpdG9yeSIsIm5vdGVFbnRpdHlTZXJ2aWNlIiwicXVlcnlTZXJ2aWNlIiwicHMiLCJtZSIsImNsaXAiLCJmaW5kT25lQnkiLCJpc1B1YmxpYyIsInVzZXJJZCIsInF1ZXJ5IiwibWFrZVBhZ2luYXRpb25RdWVyeSIsImNyZWF0ZVF1ZXJ5QnVpbGRlciIsImlubmVySm9pbiIsIm1ldGFkYXRhIiwidGFyZ2V0TmFtZSIsImlubmVySm9pbkFuZFNlbGVjdCIsImxlZnRKb2luQW5kU2VsZWN0IiwiYW5kV2hlcmUiLCJnZW5lcmF0ZVZpc2liaWxpdHlRdWVyeSIsImdlbmVyYXRlQmxvY2tlZEhvc3RRdWVyeUZvck5vdGUiLCJnZW5lcmF0ZU11dGVkVXNlclF1ZXJ5Rm9yTm90ZXMiLCJnZW5lcmF0ZUJsb2NrZWRVc2VyUXVlcnlGb3JOb3RlcyIsIm5vdGVDb2x1bW4iLCJ3b3JkIiwidHJpbSIsInNwbGl0IiwicWIiLCJvcldoZXJlIiwibm90ZXMiLCJnZXRNYW55IiwicGFja01hbnkiXSwibWFwcGluZ3MiOiI7Ozs7Ozs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBU0EsTUFBTSxFQUFFQyxVQUFVLFFBQVEsaUJBQWlCO0FBQ3BELFNBQVNDLFFBQVEsUUFBUSxVQUFVO0FBQ25DLFNBQVNDLFFBQVEsUUFBUSx5QkFBZ0M7QUFFekQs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