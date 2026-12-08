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
import { Endpoint } from "../../endpoint-base.js";
import { QueryService } from "../../../../core/QueryService.js";
import { NoteEntityService } from "../../../../core/entities/NoteEntityService.js";
import { DI } from "../../../../di-symbols.js";
import { GetterService } from "../../GetterService.js";
import { ApiError } from "../../error.js";
export const meta = {
    tags: [
        'notes'
    ],
    requireCredential: false,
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
        noSuchNote: {
            message: 'No such note.',
            code: 'NO_SUCH_NOTE',
            id: '12908022-2e21-46cd-ba6a-3edaf6093f46'
        }
    }
};
export const paramDef = {
    type: 'object',
    properties: {
        noteId: {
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
        }
    },
    required: [
        'noteId'
    ]
};
export default class _class extends Endpoint {
    notesRepository;
    noteEntityService;
    queryService;
    getterService;
    constructor(notesRepository, noteEntityService, queryService, getterService){
        super(meta, paramDef, async (ps, me)=>{
            const note = await this.getterService.getNote(ps.noteId).catch((err)=>{
                if (err.id === '9725d0ce-ba28-4dde-95a7-2cbb2c15de24') throw new ApiError(meta.errors.noSuchNote);
                throw err;
            });
            const query = this.queryService.makePaginationQuery(this.notesRepository.createQueryBuilder('note'), ps.sinceId, ps.untilId, ps.sinceDate, ps.untilDate).andWhere('note.renoteId = :renoteId', {
                renoteId: note.id
            }).innerJoinAndSelect('note.user', 'user').leftJoinAndSelect('note.reply', 'reply').leftJoinAndSelect('note.renote', 'renote').leftJoinAndSelect('reply.user', 'replyUser').leftJoinAndSelect('renote.user', 'renoteUser');
            this.queryService.generateVisibilityQuery(query, me);
            this.queryService.generateBaseNoteFilteringQuery(query, me);
            const renotes = await query.limit(ps.limit).getMany();
            return await this.noteEntityService.packMany(renotes, me);
        }), this.notesRepository = notesRepository, this.noteEntityService = noteEntityService, this.queryService = queryService, this.getterService = getterService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.notesRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof NotesRepository === "undefined" ? Object : NotesRepository,
        typeof NoteEntityService === "undefined" ? Object : NoteEntityService,
        typeof QueryService === "undefined" ? Object : QueryService,
        typeof GetterService === "undefined" ? Object : GetterService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9ub3Rlcy9yZW5vdGVzLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBJbmplY3QsIEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgdHlwZSB7IE5vdGVzUmVwb3NpdG9yeSB9IGZyb20gJ0AvbW9kZWxzL18uanMnO1xuaW1wb3J0IHsgRW5kcG9pbnQgfSBmcm9tICdAL3NlcnZlci9hcGkvZW5kcG9pbnQtYmFzZS5qcyc7XG5pbXBvcnQgeyBRdWVyeVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvUXVlcnlTZXJ2aWNlLmpzJztcbmltcG9ydCB7IE5vdGVFbnRpdHlTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL2VudGl0aWVzL05vdGVFbnRpdHlTZXJ2aWNlLmpzJztcbmltcG9ydCB7IERJIH0gZnJvbSAnQC9kaS1zeW1ib2xzLmpzJztcbmltcG9ydCB7IEdldHRlclNlcnZpY2UgfSBmcm9tICdAL3NlcnZlci9hcGkvR2V0dGVyU2VydmljZS5qcyc7XG5pbXBvcnQgeyBBcGlFcnJvciB9IGZyb20gJy4uLy4uL2Vycm9yLmpzJztcblxuZXhwb3J0IGNvbnN0IG1ldGEgPSB7XG5cdHRhZ3M6IFsnbm90ZXMnXSxcblxuXHRyZXF1aXJlQ3JlZGVudGlhbDogZmFsc2UsXG5cblx0cmVzOiB7XG5cdFx0dHlwZTogJ2FycmF5Jyxcblx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRpdGVtczoge1xuXHRcdFx0dHlwZTogJ29iamVjdCcsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdHJlZjogJ05vdGUnLFxuXHRcdH0sXG5cdH0sXG5cblx0ZXJyb3JzOiB7XG5cdFx0bm9TdWNoTm90ZToge1xuXHRcdFx0bWVzc2FnZTogJ05vIHN1Y2ggbm90ZS4nLFxuXHRcdFx0Y29kZTogJ05PX1NVQ0hfTk9URScsXG5cdFx0XHRpZDogJzEyOTA4MDIyLTJlMjEtNDZjZC1iYTZhLTNlZGFmNjA5M2Y0NicsXG5cdFx0fSxcblx0fSxcbn0gYXMgY29uc3Q7XG5cbmV4cG9ydCBjb25zdCBwYXJhbURlZiA9IHtcblx0dHlwZTogJ29iamVjdCcsXG5cdHByb3BlcnRpZXM6IHtcblx0XHRub3RlSWQ6IHsgdHlwZTogJ3N0cmluZycsIGZvcm1hdDogJ21pc3NrZXk6aWQnIH0sXG5cdFx0bGltaXQ6IHsgdHlwZTogJ2ludGVnZXInLCBtaW5pbXVtOiAxLCBtYXhpbXVtOiAxMDAsIGRlZmF1bHQ6IDEwIH0sXG5cdFx0c2luY2VJZDogeyB0eXBlOiAnc3RyaW5nJywgZm9ybWF0OiAnbWlzc2tleTppZCcgfSxcblx0XHR1bnRpbElkOiB7IHR5cGU6ICdzdHJpbmcnLCBmb3JtYXQ6ICdtaXNza2V5OmlkJyB9LFxuXHRcdHNpbmNlRGF0ZTogeyB0eXBlOiAnaW50ZWdlcicgfSxcblx0XHR1bnRpbERhdGU6IHsgdHlwZTogJ2ludGVnZXInIH0sXG5cdH0sXG5cdHJlcXVpcmVkOiBbJ25vdGVJZCddLFxufSBhcyBjb25zdDtcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGRlZmF1bHQgY2xhc3MgZXh0ZW5kcyBFbmRwb2ludDx0eXBlb2YgbWV0YSwgdHlwZW9mIHBhcmFtRGVmPiB7IC8vIGVzbGludC1kaXNhYmxlLWxpbmUgaW1wb3J0L25vLWRlZmF1bHQtZXhwb3J0XG5cdGNvbnN0cnVjdG9yKFxuXHRcdEBJbmplY3QoREkubm90ZXNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgbm90ZXNSZXBvc2l0b3J5OiBOb3Rlc1JlcG9zaXRvcnksXG5cblx0XHRwcml2YXRlIG5vdGVFbnRpdHlTZXJ2aWNlOiBOb3RlRW50aXR5U2VydmljZSxcblx0XHRwcml2YXRlIHF1ZXJ5U2VydmljZTogUXVlcnlTZXJ2aWNlLFxuXHRcdHByaXZhdGUgZ2V0dGVyU2VydmljZTogR2V0dGVyU2VydmljZSxcblx0KSB7XG5cdFx0c3VwZXIobWV0YSwgcGFyYW1EZWYsIGFzeW5jIChwcywgbWUpID0+IHtcblx0XHRcdGNvbnN0IG5vdGUgPSBhd2FpdCB0aGlzLmdldHRlclNlcnZpY2UuZ2V0Tm90ZShwcy5ub3RlSWQpLmNhdGNoKGVyciA9PiB7XG5cdFx0XHRcdGlmIChlcnIuaWQgPT09ICc5NzI1ZDBjZS1iYTI4LTRkZGUtOTVhNy0yY2JiMmMxNWRlMjQnKSB0aHJvdyBuZXcgQXBpRXJyb3IobWV0YS5lcnJvcnMubm9TdWNoTm90ZSk7XG5cdFx0XHRcdHRocm93IGVycjtcblx0XHRcdH0pO1xuXG5cdFx0XHRjb25zdCBxdWVyeSA9IHRoaXMucXVlcnlTZXJ2aWNlLm1ha2VQYWdpbmF0aW9uUXVlcnkodGhpcy5ub3Rlc1JlcG9zaXRvcnkuY3JlYXRlUXVlcnlCdWlsZGVyKCdub3RlJyksIHBzLnNpbmNlSWQsIHBzLnVudGlsSWQsIHBzLnNpbmNlRGF0ZSwgcHMudW50aWxEYXRlKVxuXHRcdFx0XHQuYW5kV2hlcmUoJ25vdGUucmVub3RlSWQgPSA6cmVub3RlSWQnLCB7IHJlbm90ZUlkOiBub3RlLmlkIH0pXG5cdFx0XHRcdC5pbm5lckpvaW5BbmRTZWxlY3QoJ25vdGUudXNlcicsICd1c2VyJylcblx0XHRcdFx0LmxlZnRKb2luQW5kU2VsZWN0KCdub3RlLnJlcGx5JywgJ3JlcGx5Jylcblx0XHRcdFx0LmxlZnRKb2luQW5kU2VsZWN0KCdub3RlLnJlbm90ZScsICdyZW5vdGUnKVxuXHRcdFx0XHQubGVmdEpvaW5BbmRTZWxlY3QoJ3JlcGx5LnVzZXInLCAncmVwbHlVc2VyJylcblx0XHRcdFx0LmxlZnRKb2luQW5kU2VsZWN0KCdyZW5vdGUudXNlcicsICdyZW5vdGVVc2VyJyk7XG5cblx0XHRcdHRoaXMucXVlcnlTZXJ2aWNlLmdlbmVyYXRlVmlzaWJpbGl0eVF1ZXJ5KHF1ZXJ5LCBtZSk7XG5cdFx0XHR0aGlzLnF1ZXJ5U2VydmljZS5nZW5lcmF0ZUJhc2VOb3RlRmlsdGVyaW5nUXVlcnkocXVlcnksIG1lKTtcblxuXHRcdFx0Y29uc3QgcmVub3RlcyA9IGF3YWl0IHF1ZXJ5LmxpbWl0KHBzLmxpbWl0KS5nZXRNYW55KCk7XG5cblx0XHRcdHJldHVybiBhd2FpdCB0aGlzLm5vdGVFbnRpdHlTZXJ2aWNlLnBhY2tNYW55KHJlbm90ZXMsIG1lKTtcblx0XHR9KTtcblx0fVxufVxuIl0sIm5hbWVzIjpbIkluamVjdCIsIkluamVjdGFibGUiLCJFbmRwb2ludCIsIlF1ZXJ5U2VydmljZSIsIk5vdGVFbnRpdHlTZXJ2aWNlIiwiREkiLCJHZXR0ZXJTZXJ2aWNlIiwiQXBpRXJyb3IiLCJtZXRhIiwidGFncyIsInJlcXVpcmVDcmVkZW50aWFsIiwicmVzIiwidHlwZSIsIm9wdGlvbmFsIiwibnVsbGFibGUiLCJpdGVtcyIsInJlZiIsImVycm9ycyIsIm5vU3VjaE5vdGUiLCJtZXNzYWdlIiwiY29kZSIsImlkIiwicGFyYW1EZWYiLCJwcm9wZXJ0aWVzIiwibm90ZUlkIiwiZm9ybWF0IiwibGltaXQiLCJtaW5pbXVtIiwibWF4aW11bSIsImRlZmF1bHQiLCJzaW5jZUlkIiwidW50aWxJZCIsInNpbmNlRGF0ZSIsInVudGlsRGF0ZSIsInJlcXVpcmVkIiwibm90ZXNSZXBvc2l0b3J5Iiwibm90ZUVudGl0eVNlcnZpY2UiLCJxdWVyeVNlcnZpY2UiLCJnZXR0ZXJTZXJ2aWNlIiwicHMiLCJtZSIsIm5vdGUiLCJnZXROb3RlIiwiY2F0Y2giLCJlcnIiLCJxdWVyeSIsIm1ha2VQYWdpbmF0aW9uUXVlcnkiLCJjcmVhdGVRdWVyeUJ1aWxkZXIiLCJhbmRXaGVyZSIsInJlbm90ZUlkIiwiaW5uZXJKb2luQW5kU2VsZWN0IiwibGVmdEpvaW5BbmRTZWxlY3QiLCJnZW5lcmF0ZVZpc2liaWxpdHlRdWVyeSIsImdlbmVyYXRlQmFzZU5vdGVGaWx0ZXJpbmdRdWVyeSIsInJlbm90ZXMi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