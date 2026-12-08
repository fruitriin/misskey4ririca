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
    }
};
export const paramDef = {
    type: 'object',
    properties: {
        noteId: {
            type: 'string',
            format: 'misskey:id'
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
    },
    required: [
        'noteId'
    ]
};
export default class _class extends Endpoint {
    notesRepository;
    noteEntityService;
    queryService;
    constructor(notesRepository, noteEntityService, queryService){
        super(meta, paramDef, async (ps, me)=>{
            const query = this.queryService.makePaginationQuery(this.notesRepository.createQueryBuilder('note'), ps.sinceId, ps.untilId, ps.sinceDate, ps.untilDate).andWhere('note.replyId = :replyId', {
                replyId: ps.noteId
            }).innerJoinAndSelect('note.user', 'user').leftJoinAndSelect('note.reply', 'reply').leftJoinAndSelect('note.renote', 'renote').leftJoinAndSelect('reply.user', 'replyUser').leftJoinAndSelect('renote.user', 'renoteUser');
            this.queryService.generateVisibilityQuery(query, me);
            this.queryService.generateBaseNoteFilteringQuery(query, me);
            const timeline = await query.limit(ps.limit).getMany();
            return await this.noteEntityService.packMany(timeline, me);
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

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9ub3Rlcy9yZXBsaWVzLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBJbmplY3QsIEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgdHlwZSB7IE5vdGVzUmVwb3NpdG9yeSB9IGZyb20gJ0AvbW9kZWxzL18uanMnO1xuaW1wb3J0IHsgRW5kcG9pbnQgfSBmcm9tICdAL3NlcnZlci9hcGkvZW5kcG9pbnQtYmFzZS5qcyc7XG5pbXBvcnQgeyBRdWVyeVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvUXVlcnlTZXJ2aWNlLmpzJztcbmltcG9ydCB7IE5vdGVFbnRpdHlTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL2VudGl0aWVzL05vdGVFbnRpdHlTZXJ2aWNlLmpzJztcbmltcG9ydCB7IERJIH0gZnJvbSAnQC9kaS1zeW1ib2xzLmpzJztcblxuZXhwb3J0IGNvbnN0IG1ldGEgPSB7XG5cdHRhZ3M6IFsnbm90ZXMnXSxcblxuXHRyZXF1aXJlQ3JlZGVudGlhbDogZmFsc2UsXG5cblx0cmVzOiB7XG5cdFx0dHlwZTogJ2FycmF5Jyxcblx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRpdGVtczoge1xuXHRcdFx0dHlwZTogJ29iamVjdCcsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdHJlZjogJ05vdGUnLFxuXHRcdH0sXG5cdH0sXG59IGFzIGNvbnN0O1xuXG5leHBvcnQgY29uc3QgcGFyYW1EZWYgPSB7XG5cdHR5cGU6ICdvYmplY3QnLFxuXHRwcm9wZXJ0aWVzOiB7XG5cdFx0bm90ZUlkOiB7IHR5cGU6ICdzdHJpbmcnLCBmb3JtYXQ6ICdtaXNza2V5OmlkJyB9LFxuXHRcdHNpbmNlSWQ6IHsgdHlwZTogJ3N0cmluZycsIGZvcm1hdDogJ21pc3NrZXk6aWQnIH0sXG5cdFx0dW50aWxJZDogeyB0eXBlOiAnc3RyaW5nJywgZm9ybWF0OiAnbWlzc2tleTppZCcgfSxcblx0XHRzaW5jZURhdGU6IHsgdHlwZTogJ2ludGVnZXInIH0sXG5cdFx0dW50aWxEYXRlOiB7IHR5cGU6ICdpbnRlZ2VyJyB9LFxuXHRcdGxpbWl0OiB7IHR5cGU6ICdpbnRlZ2VyJywgbWluaW11bTogMSwgbWF4aW11bTogMTAwLCBkZWZhdWx0OiAxMCB9LFxuXHR9LFxuXHRyZXF1aXJlZDogWydub3RlSWQnXSxcbn0gYXMgY29uc3Q7XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBkZWZhdWx0IGNsYXNzIGV4dGVuZHMgRW5kcG9pbnQ8dHlwZW9mIG1ldGEsIHR5cGVvZiBwYXJhbURlZj4geyAvLyBlc2xpbnQtZGlzYWJsZS1saW5lIGltcG9ydC9uby1kZWZhdWx0LWV4cG9ydFxuXHRjb25zdHJ1Y3Rvcihcblx0XHRASW5qZWN0KERJLm5vdGVzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIG5vdGVzUmVwb3NpdG9yeTogTm90ZXNSZXBvc2l0b3J5LFxuXG5cdFx0cHJpdmF0ZSBub3RlRW50aXR5U2VydmljZTogTm90ZUVudGl0eVNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBxdWVyeVNlcnZpY2U6IFF1ZXJ5U2VydmljZSxcblx0KSB7XG5cdFx0c3VwZXIobWV0YSwgcGFyYW1EZWYsIGFzeW5jIChwcywgbWUpID0+IHtcblx0XHRcdGNvbnN0IHF1ZXJ5ID0gdGhpcy5xdWVyeVNlcnZpY2UubWFrZVBhZ2luYXRpb25RdWVyeSh0aGlzLm5vdGVzUmVwb3NpdG9yeS5jcmVhdGVRdWVyeUJ1aWxkZXIoJ25vdGUnKSwgcHMuc2luY2VJZCwgcHMudW50aWxJZCwgcHMuc2luY2VEYXRlLCBwcy51bnRpbERhdGUpXG5cdFx0XHRcdC5hbmRXaGVyZSgnbm90ZS5yZXBseUlkID0gOnJlcGx5SWQnLCB7IHJlcGx5SWQ6IHBzLm5vdGVJZCB9KVxuXHRcdFx0XHQuaW5uZXJKb2luQW5kU2VsZWN0KCdub3RlLnVzZXInLCAndXNlcicpXG5cdFx0XHRcdC5sZWZ0Sm9pbkFuZFNlbGVjdCgnbm90ZS5yZXBseScsICdyZXBseScpXG5cdFx0XHRcdC5sZWZ0Sm9pbkFuZFNlbGVjdCgnbm90ZS5yZW5vdGUnLCAncmVub3RlJylcblx0XHRcdFx0LmxlZnRKb2luQW5kU2VsZWN0KCdyZXBseS51c2VyJywgJ3JlcGx5VXNlcicpXG5cdFx0XHRcdC5sZWZ0Sm9pbkFuZFNlbGVjdCgncmVub3RlLnVzZXInLCAncmVub3RlVXNlcicpO1xuXG5cdFx0XHR0aGlzLnF1ZXJ5U2VydmljZS5nZW5lcmF0ZVZpc2liaWxpdHlRdWVyeShxdWVyeSwgbWUpO1xuXHRcdFx0dGhpcy5xdWVyeVNlcnZpY2UuZ2VuZXJhdGVCYXNlTm90ZUZpbHRlcmluZ1F1ZXJ5KHF1ZXJ5LCBtZSk7XG5cblx0XHRcdGNvbnN0IHRpbWVsaW5lID0gYXdhaXQgcXVlcnkubGltaXQocHMubGltaXQpLmdldE1hbnkoKTtcblxuXHRcdFx0cmV0dXJuIGF3YWl0IHRoaXMubm90ZUVudGl0eVNlcnZpY2UucGFja01hbnkodGltZWxpbmUsIG1lKTtcblx0XHR9KTtcblx0fVxufVxuIl0sIm5hbWVzIjpbIkluamVjdCIsIkluamVjdGFibGUiLCJFbmRwb2ludCIsIlF1ZXJ5U2VydmljZSIsIk5vdGVFbnRpdHlTZXJ2aWNlIiwiREkiLCJtZXRhIiwidGFncyIsInJlcXVpcmVDcmVkZW50aWFsIiwicmVzIiwidHlwZSIsIm9wdGlvbmFsIiwibnVsbGFibGUiLCJpdGVtcyIsInJlZiIsInBhcmFtRGVmIiwicHJvcGVydGllcyIsIm5vdGVJZCIsImZvcm1hdCIsInNpbmNlSWQiLCJ1bnRpbElkIiwic2luY2VEYXRlIiwidW50aWxEYXRlIiwibGltaXQiLCJtaW5pbXVtIiwibWF4aW11bSIsImRlZmF1bHQiLCJyZXF1aXJlZCIsIm5vdGVzUmVwb3NpdG9yeSIsIm5vdGVFbnRpdHlTZXJ2aWNlIiwicXVlcnlTZXJ2aWNlIiwicHMiLCJtZSIsInF1ZXJ5IiwibWFrZVBhZ2luYXRpb25RdWVyeSIsImNyZWF0ZVF1ZXJ5QnVpbGRlciIsImFuZFdoZXJlIiwicmVwbHlJZCIsImlubmVySm9pbkFuZFNlbGVjdCIsImxlZnRKb2luQW5kU2VsZWN0IiwiZ2VuZXJhdGVWaXNpYmlsaXR5UXVlcnkiLCJnZW5lcmF0ZUJhc2VOb3RlRmlsdGVyaW5nUXVlcnkiLCJ0aW1lbGluZSIsImdldE1hbnkiLCJwYWNrTWFueSJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxNQUFNLEVBQUVDLFVBQVUsUUFBUSxpQkFBaUI7QUFFcEQsU0FBU0MsUUFBUSxRQUFRLHlCQUFnQztBQUN6RCxTQUFTQyxZQUFZLFFBQVEsbUNBQXlCO0FBQ3RELFNBQVNDLGlCQUFpQixRQUFRLGlEQUF1QztBQUN6RSxTQUFTQyxFQUFFLFFBQVEsNEJBQWtCO0FBRXJDLE9BQU8sTUFBTUMsT0FBTztJQUNuQkMsTUFBTTtRQUFDO0tBQVE7SUFFZkMsbUJBQW1CO0lBRW5CQyxLQUFLO1FBQ0pDLE1BQU07UUFDTkMsVUFBVTtRQUFPQyxVQUFVO1FBQzNCQyxPQUFPO1lBQ05ILE1BQU07WUFDTkMsVUFBVTtZQUFPQyxVQUFVO1lBQzNCRSxLQUFLO1FBQ047SUFDRDtBQUNELEVBQVc7QUFFWCxPQUFPLE1BQU1DLFdBQVc7SUFDdkJMLE1BQU07SUFDTk0sWUFBWTtRQUNYQyxRQUFRO1lBQUVQLE1BQU07WUFBVVEsUUFBUTtRQUFhO1FBQy9DQyxTQUFTO1lBQUVULE1BQU07WUFBVVEsUUFBUTtRQUFhO1FBQ2hERSxTQUFTO1lBQUVWLE1BQU07WUFBVVEsUUFBUTtRQUFhO1FBQ2hERyxXQUFXO1lBQUVYLE1BQU07UUFBVTtRQUM3QlksV0FBVztZQUFFWixNQUFNO1FBQVU7UUFDN0JhLE9BQU87WUFBRWIsTUFBTTtZQUFXYyxTQUFTO1lBQUdDLFNBQVM7WUFBS0MsU0FBUztRQUFHO0lBQ2pFO0lBQ0FDLFVBQVU7UUFBQztLQUFTO0FBQ3JCLEVBQVc7QUFHWCxlQUFlLHFCQUFjekI7Ozs7SUFDNUIsWUFDQyxBQUNRMEIsZUFBZ0MsRUFFeEMsQUFBUUMsaUJBQW9DLEVBQzVDLEFBQVFDLFlBQTBCLENBQ2pDO1FBQ0QsS0FBSyxDQUFDeEIsTUFBTVMsVUFBVSxPQUFPZ0IsSUFBSUM7WUFDaEMsTUFBTUMsUUFBUSxJQUFJLENBQUNILFlBQVksQ0FBQ0ksbUJBQW1CLENBQUMsSUFBSSxDQUFDTixlQUFlLENBQUNPLGtCQUFrQixDQUFDLFNBQVNKLEdBQUdaLE9BQU8sRUFBRVksR0FBR1gsT0FBTyxFQUFFVyxHQUFHVixTQUFTLEVBQUVVLEdBQUdULFNBQVMsRUFDckpjLFFBQVEsQ0FBQywyQkFBMkI7Z0JBQUVDLFNBQVNOLEdBQUdkLE1BQU07WUFBQyxHQUN6RHFCLGtCQUFrQixDQUFDLGFBQWEsUUFDaENDLGlCQUFpQixDQUFDLGNBQWMsU0FDaENBLGlCQUFpQixDQUFDLGVBQWUsVUFDakNBLGlCQUFpQixDQUFDLGNBQWMsYUFDaENBLGlCQUFpQixDQUFDLGVBQWU7WUFFbkMsSUFBSSxDQUFDVCxZQUFZLENBQUNVLHVCQUF1QixDQUFDUCxPQUFPRDtZQUNqRCxJQUFJLENBQUNGLFlBQVksQ0FBQ1csOEJBQThCLENBQUNSLE9BQU9EO1lBRXhELE1BQU1VLFdBQVcsTUFBTVQsTUFBTVYsS0FBSyxDQUFDUSxHQUFHUixLQUFLLEVBQUVvQixPQUFPO1lBRXBELE9BQU8sTUFBTSxJQUFJLENBQUNkLGlCQUFpQixDQUFDZSxRQUFRLENBQUNGLFVBQVVWO1FBQ3hELFNBcEJRSixrQkFBQUEsc0JBRUFDLG9CQUFBQSx3QkFDQUMsZUFBQUE7SUFrQlQ7QUFDRDs7OzJCQXZCYUYifQ==