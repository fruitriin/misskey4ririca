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
 */ import { Brackets } from "typeorm";
import { Inject, Injectable } from "@nestjs/common";
import { safeForSql } from "../../../../misc/safe-for-sql.js";
import { normalizeForSearch } from "../../../../misc/normalize-for-search.js";
import { Endpoint } from "../../endpoint-base.js";
import { QueryService } from "../../../../core/QueryService.js";
import { NoteEntityService } from "../../../../core/entities/NoteEntityService.js";
import { DI } from "../../../../di-symbols.js";
export const meta = {
    tags: [
        'notes',
        'hashtags'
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
    allOf: [
        {
            anyOf: [
                {
                    type: 'object',
                    properties: {
                        tag: {
                            type: 'string',
                            minLength: 1
                        }
                    },
                    required: [
                        'tag'
                    ]
                },
                {
                    type: 'object',
                    properties: {
                        query: {
                            type: 'array',
                            description: 'The outer arrays are chained with OR, the inner arrays are chained with AND.',
                            items: {
                                type: 'array',
                                items: {
                                    type: 'string',
                                    minLength: 1
                                },
                                minItems: 1
                            },
                            minItems: 1
                        }
                    },
                    required: [
                        'query'
                    ]
                }
            ]
        },
        {
            type: 'object',
            properties: {
                reply: {
                    type: 'boolean',
                    nullable: true,
                    default: null
                },
                renote: {
                    type: 'boolean',
                    nullable: true,
                    default: null
                },
                withFiles: {
                    type: 'boolean',
                    default: false,
                    description: 'Only show notes that have attached files.'
                },
                poll: {
                    type: 'boolean',
                    nullable: true,
                    default: null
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
                limit: {
                    type: 'integer',
                    minimum: 1,
                    maximum: 100,
                    default: 10
                }
            }
        }
    ]
};
export default class _class extends Endpoint {
    notesRepository;
    noteEntityService;
    queryService;
    constructor(notesRepository, noteEntityService, queryService){
        super(meta, paramDef, async (ps, me)=>{
            const query = this.queryService.makePaginationQuery(this.notesRepository.createQueryBuilder('note'), ps.sinceId, ps.untilId, ps.sinceDate, ps.untilDate).innerJoinAndSelect('note.user', 'user').leftJoinAndSelect('note.reply', 'reply').leftJoinAndSelect('note.renote', 'renote').leftJoinAndSelect('reply.user', 'replyUser').leftJoinAndSelect('renote.user', 'renoteUser');
            this.queryService.generateVisibilityQuery(query, me);
            this.queryService.generateBaseNoteFilteringQuery(query, me);
            try {
                if ('tag' in ps) {
                    if (!safeForSql(normalizeForSearch(ps.tag))) throw new Error('Injection');
                    query.andWhere(':tag <@ note.tags', {
                        tag: [
                            normalizeForSearch(ps.tag)
                        ]
                    });
                } else {
                    query.andWhere(new Brackets((qb)=>{
                        for (const tags of ps.query){
                            qb.orWhere(new Brackets((qb)=>{
                                for (const tag of tags){
                                    if (!safeForSql(normalizeForSearch(tag))) throw new Error('Injection');
                                    qb.andWhere(':tag <@ note.tags', {
                                        tag: [
                                            normalizeForSearch(tag)
                                        ]
                                    });
                                }
                            }));
                        }
                    }));
                }
            } catch (e) {
                if (e === 'Injection') return [];
                throw e;
            }
            if (ps.reply != null) {
                if (ps.reply) {
                    query.andWhere('note.replyId IS NOT NULL');
                } else {
                    query.andWhere('note.replyId IS NULL');
                }
            }
            if (ps.renote != null) {
                if (ps.renote) {
                    query.andWhere('note.renoteId IS NOT NULL');
                } else {
                    query.andWhere('note.renoteId IS NULL');
                }
            }
            if (ps.withFiles) {
                query.andWhere('note.fileIds != \'{}\'');
            }
            if (ps.poll != null) {
                if (ps.poll) {
                    query.andWhere('note.hasPoll = TRUE');
                } else {
                    query.andWhere('note.hasPoll = FALSE');
                }
            }
            // Search notes
            const notes = await query.limit(ps.limit).getMany();
            return await this.noteEntityService.packMany(notes, me);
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

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9ub3Rlcy9zZWFyY2gtYnktdGFnLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBCcmFja2V0cyB9IGZyb20gJ3R5cGVvcm0nO1xuaW1wb3J0IHsgSW5qZWN0LCBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHR5cGUgeyBOb3Rlc1JlcG9zaXRvcnkgfSBmcm9tICdAL21vZGVscy9fLmpzJztcbmltcG9ydCB7IHNhZmVGb3JTcWwgfSBmcm9tICdAL21pc2Mvc2FmZS1mb3Itc3FsLmpzJztcbmltcG9ydCB7IG5vcm1hbGl6ZUZvclNlYXJjaCB9IGZyb20gJ0AvbWlzYy9ub3JtYWxpemUtZm9yLXNlYXJjaC5qcyc7XG5pbXBvcnQgeyBFbmRwb2ludCB9IGZyb20gJ0Avc2VydmVyL2FwaS9lbmRwb2ludC1iYXNlLmpzJztcbmltcG9ydCB7IFF1ZXJ5U2VydmljZSB9IGZyb20gJ0AvY29yZS9RdWVyeVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgTm90ZUVudGl0eVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvZW50aXRpZXMvTm90ZUVudGl0eVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuXG5leHBvcnQgY29uc3QgbWV0YSA9IHtcblx0dGFnczogWydub3RlcycsICdoYXNodGFncyddLFxuXG5cdHJlczoge1xuXHRcdHR5cGU6ICdhcnJheScsXG5cdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0aXRlbXM6IHtcblx0XHRcdHR5cGU6ICdvYmplY3QnLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRyZWY6ICdOb3RlJyxcblx0XHR9LFxuXHR9LFxufSBhcyBjb25zdDtcblxuZXhwb3J0IGNvbnN0IHBhcmFtRGVmID0ge1xuXHRhbGxPZjogW1xuXHRcdHtcblx0XHRcdGFueU9mOiBbXG5cdFx0XHRcdHtcblx0XHRcdFx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRcdFx0XHRwcm9wZXJ0aWVzOiB7XG5cdFx0XHRcdFx0XHR0YWc6IHsgdHlwZTogJ3N0cmluZycsIG1pbkxlbmd0aDogMSB9LFxuXHRcdFx0XHRcdH0sXG5cdFx0XHRcdFx0cmVxdWlyZWQ6IFsndGFnJ10sXG5cdFx0XHRcdH0sXG5cdFx0XHRcdHtcblx0XHRcdFx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRcdFx0XHRwcm9wZXJ0aWVzOiB7XG5cdFx0XHRcdFx0XHRxdWVyeToge1xuXHRcdFx0XHRcdFx0XHR0eXBlOiAnYXJyYXknLFxuXHRcdFx0XHRcdFx0XHRkZXNjcmlwdGlvbjogJ1RoZSBvdXRlciBhcnJheXMgYXJlIGNoYWluZWQgd2l0aCBPUiwgdGhlIGlubmVyIGFycmF5cyBhcmUgY2hhaW5lZCB3aXRoIEFORC4nLFxuXHRcdFx0XHRcdFx0XHRpdGVtczoge1xuXHRcdFx0XHRcdFx0XHRcdHR5cGU6ICdhcnJheScsXG5cdFx0XHRcdFx0XHRcdFx0aXRlbXM6IHtcblx0XHRcdFx0XHRcdFx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0XHRcdFx0XHRcdFx0bWluTGVuZ3RoOiAxLFxuXHRcdFx0XHRcdFx0XHRcdH0sXG5cdFx0XHRcdFx0XHRcdFx0bWluSXRlbXM6IDEsXG5cdFx0XHRcdFx0XHRcdH0sXG5cdFx0XHRcdFx0XHRcdG1pbkl0ZW1zOiAxLFxuXHRcdFx0XHRcdFx0fSxcblx0XHRcdFx0XHR9LFxuXHRcdFx0XHRcdHJlcXVpcmVkOiBbJ3F1ZXJ5J10sXG5cdFx0XHRcdH0sXG5cdFx0XHRdLFxuXHRcdH0sXG5cdFx0e1xuXHRcdFx0dHlwZTogJ29iamVjdCcsXG5cdFx0XHRwcm9wZXJ0aWVzOiB7XG5cdFx0XHRcdHJlcGx5OiB7IHR5cGU6ICdib29sZWFuJywgbnVsbGFibGU6IHRydWUsIGRlZmF1bHQ6IG51bGwgfSxcblx0XHRcdFx0cmVub3RlOiB7IHR5cGU6ICdib29sZWFuJywgbnVsbGFibGU6IHRydWUsIGRlZmF1bHQ6IG51bGwgfSxcblx0XHRcdFx0d2l0aEZpbGVzOiB7XG5cdFx0XHRcdFx0dHlwZTogJ2Jvb2xlYW4nLFxuXHRcdFx0XHRcdGRlZmF1bHQ6IGZhbHNlLFxuXHRcdFx0XHRcdGRlc2NyaXB0aW9uOiAnT25seSBzaG93IG5vdGVzIHRoYXQgaGF2ZSBhdHRhY2hlZCBmaWxlcy4nLFxuXHRcdFx0XHR9LFxuXHRcdFx0XHRwb2xsOiB7IHR5cGU6ICdib29sZWFuJywgbnVsbGFibGU6IHRydWUsIGRlZmF1bHQ6IG51bGwgfSxcblx0XHRcdFx0c2luY2VJZDogeyB0eXBlOiAnc3RyaW5nJywgZm9ybWF0OiAnbWlzc2tleTppZCcgfSxcblx0XHRcdFx0dW50aWxJZDogeyB0eXBlOiAnc3RyaW5nJywgZm9ybWF0OiAnbWlzc2tleTppZCcgfSxcblx0XHRcdFx0c2luY2VEYXRlOiB7IHR5cGU6ICdpbnRlZ2VyJyB9LFxuXHRcdFx0XHR1bnRpbERhdGU6IHsgdHlwZTogJ2ludGVnZXInIH0sXG5cdFx0XHRcdGxpbWl0OiB7IHR5cGU6ICdpbnRlZ2VyJywgbWluaW11bTogMSwgbWF4aW11bTogMTAwLCBkZWZhdWx0OiAxMCB9LFxuXHRcdFx0fSxcblx0XHR9LFxuXHRdLFxufSBhcyBjb25zdDtcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGRlZmF1bHQgY2xhc3MgZXh0ZW5kcyBFbmRwb2ludDx0eXBlb2YgbWV0YSwgdHlwZW9mIHBhcmFtRGVmPiB7IC8vIGVzbGludC1kaXNhYmxlLWxpbmUgaW1wb3J0L25vLWRlZmF1bHQtZXhwb3J0XG5cdGNvbnN0cnVjdG9yKFxuXHRcdEBJbmplY3QoREkubm90ZXNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgbm90ZXNSZXBvc2l0b3J5OiBOb3Rlc1JlcG9zaXRvcnksXG5cblx0XHRwcml2YXRlIG5vdGVFbnRpdHlTZXJ2aWNlOiBOb3RlRW50aXR5U2VydmljZSxcblx0XHRwcml2YXRlIHF1ZXJ5U2VydmljZTogUXVlcnlTZXJ2aWNlLFxuXHQpIHtcblx0XHRzdXBlcihtZXRhLCBwYXJhbURlZiwgYXN5bmMgKHBzLCBtZSkgPT4ge1xuXHRcdFx0Y29uc3QgcXVlcnkgPSB0aGlzLnF1ZXJ5U2VydmljZS5tYWtlUGFnaW5hdGlvblF1ZXJ5KHRoaXMubm90ZXNSZXBvc2l0b3J5LmNyZWF0ZVF1ZXJ5QnVpbGRlcignbm90ZScpLCBwcy5zaW5jZUlkLCBwcy51bnRpbElkLCBwcy5zaW5jZURhdGUsIHBzLnVudGlsRGF0ZSlcblx0XHRcdFx0LmlubmVySm9pbkFuZFNlbGVjdCgnbm90ZS51c2VyJywgJ3VzZXInKVxuXHRcdFx0XHQubGVmdEpvaW5BbmRTZWxlY3QoJ25vdGUucmVwbHknLCAncmVwbHknKVxuXHRcdFx0XHQubGVmdEpvaW5BbmRTZWxlY3QoJ25vdGUucmVub3RlJywgJ3Jlbm90ZScpXG5cdFx0XHRcdC5sZWZ0Sm9pbkFuZFNlbGVjdCgncmVwbHkudXNlcicsICdyZXBseVVzZXInKVxuXHRcdFx0XHQubGVmdEpvaW5BbmRTZWxlY3QoJ3Jlbm90ZS51c2VyJywgJ3Jlbm90ZVVzZXInKTtcblxuXHRcdFx0dGhpcy5xdWVyeVNlcnZpY2UuZ2VuZXJhdGVWaXNpYmlsaXR5UXVlcnkocXVlcnksIG1lKTtcblx0XHRcdHRoaXMucXVlcnlTZXJ2aWNlLmdlbmVyYXRlQmFzZU5vdGVGaWx0ZXJpbmdRdWVyeShxdWVyeSwgbWUpO1xuXG5cdFx0XHR0cnkge1xuXHRcdFx0XHRpZiAoJ3RhZycgaW4gcHMpIHtcblx0XHRcdFx0XHRpZiAoIXNhZmVGb3JTcWwobm9ybWFsaXplRm9yU2VhcmNoKHBzLnRhZykpKSB0aHJvdyBuZXcgRXJyb3IoJ0luamVjdGlvbicpO1xuXHRcdFx0XHRcdHF1ZXJ5LmFuZFdoZXJlKCc6dGFnIDxAIG5vdGUudGFncycsIHsgdGFnOiBbbm9ybWFsaXplRm9yU2VhcmNoKHBzLnRhZyldIH0pO1xuXHRcdFx0XHR9IGVsc2Uge1xuXHRcdFx0XHRcdHF1ZXJ5LmFuZFdoZXJlKG5ldyBCcmFja2V0cyhxYiA9PiB7XG5cdFx0XHRcdFx0XHRmb3IgKGNvbnN0IHRhZ3Mgb2YgcHMucXVlcnkpIHtcblx0XHRcdFx0XHRcdFx0cWIub3JXaGVyZShuZXcgQnJhY2tldHMocWIgPT4ge1xuXHRcdFx0XHRcdFx0XHRcdGZvciAoY29uc3QgdGFnIG9mIHRhZ3MpIHtcblx0XHRcdFx0XHRcdFx0XHRcdGlmICghc2FmZUZvclNxbChub3JtYWxpemVGb3JTZWFyY2godGFnKSkpIHRocm93IG5ldyBFcnJvcignSW5qZWN0aW9uJyk7XG5cdFx0XHRcdFx0XHRcdFx0XHRxYi5hbmRXaGVyZSgnOnRhZyA8QCBub3RlLnRhZ3MnLCB7IHRhZzogW25vcm1hbGl6ZUZvclNlYXJjaCh0YWcpXSB9KTtcblx0XHRcdFx0XHRcdFx0XHR9XG5cdFx0XHRcdFx0XHRcdH0pKTtcblx0XHRcdFx0XHRcdH1cblx0XHRcdFx0XHR9KSk7XG5cdFx0XHRcdH1cblx0XHRcdH0gY2F0Y2ggKGUpIHtcblx0XHRcdFx0aWYgKGUgPT09ICdJbmplY3Rpb24nKSByZXR1cm4gW107XG5cdFx0XHRcdHRocm93IGU7XG5cdFx0XHR9XG5cblx0XHRcdGlmIChwcy5yZXBseSAhPSBudWxsKSB7XG5cdFx0XHRcdGlmIChwcy5yZXBseSkge1xuXHRcdFx0XHRcdHF1ZXJ5LmFuZFdoZXJlKCdub3RlLnJlcGx5SWQgSVMgTk9UIE5VTEwnKTtcblx0XHRcdFx0fSBlbHNlIHtcblx0XHRcdFx0XHRxdWVyeS5hbmRXaGVyZSgnbm90ZS5yZXBseUlkIElTIE5VTEwnKTtcblx0XHRcdFx0fVxuXHRcdFx0fVxuXG5cdFx0XHRpZiAocHMucmVub3RlICE9IG51bGwpIHtcblx0XHRcdFx0aWYgKHBzLnJlbm90ZSkge1xuXHRcdFx0XHRcdHF1ZXJ5LmFuZFdoZXJlKCdub3RlLnJlbm90ZUlkIElTIE5PVCBOVUxMJyk7XG5cdFx0XHRcdH0gZWxzZSB7XG5cdFx0XHRcdFx0cXVlcnkuYW5kV2hlcmUoJ25vdGUucmVub3RlSWQgSVMgTlVMTCcpO1xuXHRcdFx0XHR9XG5cdFx0XHR9XG5cblx0XHRcdGlmIChwcy53aXRoRmlsZXMpIHtcblx0XHRcdFx0cXVlcnkuYW5kV2hlcmUoJ25vdGUuZmlsZUlkcyAhPSBcXCd7fVxcJycpO1xuXHRcdFx0fVxuXG5cdFx0XHRpZiAocHMucG9sbCAhPSBudWxsKSB7XG5cdFx0XHRcdGlmIChwcy5wb2xsKSB7XG5cdFx0XHRcdFx0cXVlcnkuYW5kV2hlcmUoJ25vdGUuaGFzUG9sbCA9IFRSVUUnKTtcblx0XHRcdFx0fSBlbHNlIHtcblx0XHRcdFx0XHRxdWVyeS5hbmRXaGVyZSgnbm90ZS5oYXNQb2xsID0gRkFMU0UnKTtcblx0XHRcdFx0fVxuXHRcdFx0fVxuXG5cdFx0XHQvLyBTZWFyY2ggbm90ZXNcblx0XHRcdGNvbnN0IG5vdGVzID0gYXdhaXQgcXVlcnkubGltaXQocHMubGltaXQpLmdldE1hbnkoKTtcblxuXHRcdFx0cmV0dXJuIGF3YWl0IHRoaXMubm90ZUVudGl0eVNlcnZpY2UucGFja01hbnkobm90ZXMsIG1lKTtcblx0XHR9KTtcblx0fVxufVxuIl0sIm5hbWVzIjpbIkJyYWNrZXRzIiwiSW5qZWN0IiwiSW5qZWN0YWJsZSIsInNhZmVGb3JTcWwiLCJub3JtYWxpemVGb3JTZWFyY2giLCJFbmRwb2ludCIsIlF1ZXJ5U2VydmljZSIsIk5vdGVFbnRpdHlTZXJ2aWNlIiwiREkiLCJtZXRhIiwidGFncyIsInJlcyIsInR5cGUiLCJvcHRpb25hbCIsIm51bGxhYmxlIiwiaXRlbXMiLCJyZWYiLCJwYXJhbURlZiIsImFsbE9mIiwiYW55T2YiLCJwcm9wZXJ0aWVzIiwidGFnIiwibWluTGVuZ3RoIiwicmVxdWlyZWQiLCJxdWVyeSIsImRlc2NyaXB0aW9uIiwibWluSXRlbXMiLCJyZXBseSIsImRlZmF1bHQiLCJyZW5vdGUiLCJ3aXRoRmlsZXMiLCJwb2xsIiwic2luY2VJZCIsImZvcm1hdCIsInVudGlsSWQiLCJzaW5jZURhdGUiLCJ1bnRpbERhdGUiLCJsaW1pdCIsIm1pbmltdW0iLCJtYXhpbXVtIiwibm90ZXNSZXBvc2l0b3J5Iiwibm90ZUVudGl0eVNlcnZpY2UiLCJxdWVyeVNlcnZpY2UiLCJwcyIsIm1lIiwibWFrZVBhZ2luYXRpb25RdWVyeSIsImNyZWF0ZVF1ZXJ5QnVpbGRlciIsImlubmVySm9pbkFuZFNlbGVjdCIsImxlZnRKb2luQW5kU2VsZWN0IiwiZ2VuZXJhdGVWaXNpYmlsaXR5UXVlcnkiLCJnZW5lcmF0ZUJhc2VOb3RlRmlsdGVyaW5nUXVlcnkiLCJFcnJvciIsImFuZFdoZXJlIiwicWIiLCJvcldoZXJlIiwiZSIsIm5vdGVzIiwiZ2V0TWFueSIsInBhY2tNYW55Il0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLFFBQVEsUUFBUSxVQUFVO0FBQ25DLFNBQVNDLE1BQU0sRUFBRUMsVUFBVSxRQUFRLGlCQUFpQjtBQUVwRCxTQUFTQyxVQUFVLFFBQVEsbUNBQXlCO0FBQ3BELFNBQVNDLGtCQUFrQixRQUFRLDJDQUFpQztBQUNwRSxTQUFTQyxRQUFRLFFBQVEseUJBQWdDO0FBQ3pELFNBQVNDLFlBQVksUUFBUSxtQ0FBeUI7QUFDdEQsU0FBU0MsaUJBQWlCLFFBQVEsaURBQXVDO0FBQ3pFLFNBQVNDLEVBQUUsUUFBUSw0QkFBa0I7QUFFckMsT0FBTyxNQUFNQyxPQUFPO0lBQ25CQyxNQUFNO1FBQUM7UUFBUztLQUFXO0lBRTNCQyxLQUFLO1FBQ0pDLE1BQU07UUFDTkMsVUFBVTtRQUFPQyxVQUFVO1FBQzNCQyxPQUFPO1lBQ05ILE1BQU07WUFDTkMsVUFBVTtZQUFPQyxVQUFVO1lBQzNCRSxLQUFLO1FBQ047SUFDRDtBQUNELEVBQVc7QUFFWCxPQUFPLE1BQU1DLFdBQVc7SUFDdkJDLE9BQU87UUFDTjtZQUNDQyxPQUFPO2dCQUNOO29CQUNDUCxNQUFNO29CQUNOUSxZQUFZO3dCQUNYQyxLQUFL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