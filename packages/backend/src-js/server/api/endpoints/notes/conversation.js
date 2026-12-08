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
            id: 'e1035875-9551-45ec-afa8-1ded1fcb53c8'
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
        offset: {
            type: 'integer',
            default: 0
        }
    },
    required: [
        'noteId'
    ]
};
export default class _class extends Endpoint {
    notesRepository;
    noteEntityService;
    getterService;
    constructor(notesRepository, noteEntityService, getterService){
        super(meta, paramDef, async (ps, me)=>{
            const note = await this.getterService.getNote(ps.noteId).catch((err)=>{
                if (err.id === '9725d0ce-ba28-4dde-95a7-2cbb2c15de24') throw new ApiError(meta.errors.noSuchNote);
                throw err;
            });
            const conversation = [];
            let i = 0;
            const get = async (id)=>{
                i++;
                const p = await this.notesRepository.findOneBy({
                    id
                });
                if (p == null) return;
                if (i > ps.offset) {
                    conversation.push(p);
                }
                if (conversation.length === ps.limit) {
                    return;
                }
                if (p.replyId) {
                    await get(p.replyId);
                }
            };
            if (note.replyId) {
                await get(note.replyId);
            }
            return await this.noteEntityService.packMany(conversation, me);
        }), this.notesRepository = notesRepository, this.noteEntityService = noteEntityService, this.getterService = getterService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.notesRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof NotesRepository === "undefined" ? Object : NotesRepository,
        typeof NoteEntityService === "undefined" ? Object : NoteEntityService,
        typeof GetterService === "undefined" ? Object : GetterService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9ub3Rlcy9jb252ZXJzYXRpb24udHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEluamVjdCwgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB0eXBlIHsgTWlOb3RlIH0gZnJvbSAnQC9tb2RlbHMvTm90ZS5qcyc7XG5pbXBvcnQgdHlwZSB7IE5vdGVzUmVwb3NpdG9yeSB9IGZyb20gJ0AvbW9kZWxzL18uanMnO1xuaW1wb3J0IHsgRW5kcG9pbnQgfSBmcm9tICdAL3NlcnZlci9hcGkvZW5kcG9pbnQtYmFzZS5qcyc7XG5pbXBvcnQgeyBOb3RlRW50aXR5U2VydmljZSB9IGZyb20gJ0AvY29yZS9lbnRpdGllcy9Ob3RlRW50aXR5U2VydmljZS5qcyc7XG5pbXBvcnQgeyBESSB9IGZyb20gJ0AvZGktc3ltYm9scy5qcyc7XG5pbXBvcnQgeyBHZXR0ZXJTZXJ2aWNlIH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL0dldHRlclNlcnZpY2UuanMnO1xuaW1wb3J0IHsgQXBpRXJyb3IgfSBmcm9tICcuLi8uLi9lcnJvci5qcyc7XG5cbmV4cG9ydCBjb25zdCBtZXRhID0ge1xuXHR0YWdzOiBbJ25vdGVzJ10sXG5cblx0cmVxdWlyZUNyZWRlbnRpYWw6IGZhbHNlLFxuXG5cdHJlczoge1xuXHRcdHR5cGU6ICdhcnJheScsXG5cdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0aXRlbXM6IHtcblx0XHRcdHR5cGU6ICdvYmplY3QnLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRyZWY6ICdOb3RlJyxcblx0XHR9LFxuXHR9LFxuXG5cdGVycm9yczoge1xuXHRcdG5vU3VjaE5vdGU6IHtcblx0XHRcdG1lc3NhZ2U6ICdObyBzdWNoIG5vdGUuJyxcblx0XHRcdGNvZGU6ICdOT19TVUNIX05PVEUnLFxuXHRcdFx0aWQ6ICdlMTAzNTg3NS05NTUxLTQ1ZWMtYWZhOC0xZGVkMWZjYjUzYzgnLFxuXHRcdH0sXG5cdH0sXG59IGFzIGNvbnN0O1xuXG5leHBvcnQgY29uc3QgcGFyYW1EZWYgPSB7XG5cdHR5cGU6ICdvYmplY3QnLFxuXHRwcm9wZXJ0aWVzOiB7XG5cdFx0bm90ZUlkOiB7IHR5cGU6ICdzdHJpbmcnLCBmb3JtYXQ6ICdtaXNza2V5OmlkJyB9LFxuXHRcdGxpbWl0OiB7IHR5cGU6ICdpbnRlZ2VyJywgbWluaW11bTogMSwgbWF4aW11bTogMTAwLCBkZWZhdWx0OiAxMCB9LFxuXHRcdG9mZnNldDogeyB0eXBlOiAnaW50ZWdlcicsIGRlZmF1bHQ6IDAgfSxcblx0fSxcblx0cmVxdWlyZWQ6IFsnbm90ZUlkJ10sXG59IGFzIGNvbnN0O1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgZGVmYXVsdCBjbGFzcyBleHRlbmRzIEVuZHBvaW50PHR5cGVvZiBtZXRhLCB0eXBlb2YgcGFyYW1EZWY+IHsgLy8gZXNsaW50LWRpc2FibGUtbGluZSBpbXBvcnQvbm8tZGVmYXVsdC1leHBvcnRcblx0Y29uc3RydWN0b3IoXG5cdFx0QEluamVjdChESS5ub3Rlc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSBub3Rlc1JlcG9zaXRvcnk6IE5vdGVzUmVwb3NpdG9yeSxcblxuXHRcdHByaXZhdGUgbm90ZUVudGl0eVNlcnZpY2U6IE5vdGVFbnRpdHlTZXJ2aWNlLFxuXHRcdHByaXZhdGUgZ2V0dGVyU2VydmljZTogR2V0dGVyU2VydmljZSxcblx0KSB7XG5cdFx0c3VwZXIobWV0YSwgcGFyYW1EZWYsIGFzeW5jIChwcywgbWUpID0+IHtcblx0XHRcdGNvbnN0IG5vdGUgPSBhd2FpdCB0aGlzLmdldHRlclNlcnZpY2UuZ2V0Tm90ZShwcy5ub3RlSWQpLmNhdGNoKGVyciA9PiB7XG5cdFx0XHRcdGlmIChlcnIuaWQgPT09ICc5NzI1ZDBjZS1iYTI4LTRkZGUtOTVhNy0yY2JiMmMxNWRlMjQnKSB0aHJvdyBuZXcgQXBpRXJyb3IobWV0YS5lcnJvcnMubm9TdWNoTm90ZSk7XG5cdFx0XHRcdHRocm93IGVycjtcblx0XHRcdH0pO1xuXG5cdFx0XHRjb25zdCBjb252ZXJzYXRpb246IE1pTm90ZVtdID0gW107XG5cdFx0XHRsZXQgaSA9IDA7XG5cblx0XHRcdGNvbnN0IGdldCA9IGFzeW5jIChpZDogYW55KSA9PiB7XG5cdFx0XHRcdGkrKztcblx0XHRcdFx0Y29uc3QgcCA9IGF3YWl0IHRoaXMubm90ZXNSZXBvc2l0b3J5LmZpbmRPbmVCeSh7IGlkIH0pO1xuXHRcdFx0XHRpZiAocCA9PSBudWxsKSByZXR1cm47XG5cblx0XHRcdFx0aWYgKGkgPiBwcy5vZmZzZXQhKSB7XG5cdFx0XHRcdFx0Y29udmVyc2F0aW9uLnB1c2gocCk7XG5cdFx0XHRcdH1cblxuXHRcdFx0XHRpZiAoY29udmVyc2F0aW9uLmxlbmd0aCA9PT0gcHMubGltaXQpIHtcblx0XHRcdFx0XHRyZXR1cm47XG5cdFx0XHRcdH1cblxuXHRcdFx0XHRpZiAocC5yZXBseUlkKSB7XG5cdFx0XHRcdFx0YXdhaXQgZ2V0KHAucmVwbHlJZCk7XG5cdFx0XHRcdH1cblx0XHRcdH07XG5cblx0XHRcdGlmIChub3RlLnJlcGx5SWQpIHtcblx0XHRcdFx0YXdhaXQgZ2V0KG5vdGUucmVwbHlJZCk7XG5cdFx0XHR9XG5cblx0XHRcdHJldHVybiBhd2FpdCB0aGlzLm5vdGVFbnRpdHlTZXJ2aWNlLnBhY2tNYW55KGNvbnZlcnNhdGlvbiwgbWUpO1xuXHRcdH0pO1xuXHR9XG59XG4iXSwibmFtZXMiOlsiSW5qZWN0IiwiSW5qZWN0YWJsZSIsIkVuZHBvaW50IiwiTm90ZUVudGl0eVNlcnZpY2UiLCJESSIsIkdldHRlclNlcnZpY2UiLCJBcGlFcnJvciIsIm1ldGEiLCJ0YWdzIiwicmVxdWlyZUNyZWRlbnRpYWwiLCJyZXMiLCJ0eXBlIiwib3B0aW9uYWwiLCJudWxsYWJsZSIsIml0ZW1zIiwicmVmIiwiZXJyb3JzIiwibm9TdWNoTm90ZSIsIm1lc3NhZ2UiLCJjb2RlIiwiaWQiLCJwYXJhbURlZiIsInByb3BlcnRpZXMiLCJub3RlSWQiLCJmb3JtYXQiLCJsaW1pdCIsIm1pbmltdW0iLCJtYXhpbXVtIiwiZGVmYXVsdCIsIm9mZnNldCIsInJlcXVpcmVkIiwibm90ZXNSZXBvc2l0b3J5Iiwibm90ZUVudGl0eVNlcnZpY2UiLCJnZXR0ZXJTZXJ2aWNlIiwicHMiLCJtZSIsIm5vdGUiLCJnZXROb3RlIiwiY2F0Y2giLCJlcnIiLCJjb252ZXJzYXRpb24iLCJpIiwiZ2V0IiwicCIsImZpbmRPbmVCeSIsInB1c2giLCJsZW5ndGgiLCJyZXBseUlkIiwicGFja01hbnkiXSwibWFwcGluZ3MiOiI7Ozs7Ozs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBU0EsTUFBTSxFQUFFQyxVQUFVLFFBQVEsaUJBQWlCO0FBR3BELFNBQVNDLFFBQVEsUUFBUSx5QkFBZ0M7QUFDekQsU0FBU0MsaUJBQWlCLFFBQVEsaURBQXVDO0FBQ3pFLFNBQVNDLEVBQUUsUUFBUSw0QkFBa0I7QUFDckMsU0FBU0MsYUFBYSxRQUFRLHlCQUFnQztBQUM5RCxTQUFTQyxRQUFRLFFBQVEsaUJBQWlCO0FBRTFDLE9BQU8sTUFBTUMsT0FBTztJQUNuQkMsTUFBTTtRQUFDO0tBQVE7SUFFZkMsbUJBQW1CO0lBRW5CQyxLQUFLO1FBQ0pDLE1BQU07UUFDTkMsVUFBVTtRQUFPQyxVQUFVO1FBQzNCQyxPQUFPO1lBQ05ILE1BQU07WUFDTkMsVUFBVTtZQUFPQyxVQUFVO1lBQzNCRSxLQUFLO1FBQ047SUFDRDtJQUVBQyxRQUFRO1FBQ1BDLFlBQVk7WUFDWEMsU0FBUztZQUNUQyxNQUFNO1lBQ05DLElBQUk7UUFDTDtJQUNEO0FBQ0QsRUFBVztBQUVYLE9BQU8sTUFBTUMsV0FBVztJQUN2QlYsTUFBTTtJQUNOVyxZQUFZO1FBQ1hDLFFBQVE7WUFBRVosTUFBTTtZQUFVYSxRQUFRO1FBQWE7UUFDL0NDLE9BQU87WUFBRWQsTUFBTTtZQUFXZSxTQUFTO1lBQUdDLFNBQVM7WUFBS0MsU0FBUztRQUFHO1FBQ2hFQyxRQUFRO1lBQUVsQixNQUFNO1lBQVdpQixTQUFTO1FBQUU7SUFDdkM7SUFDQUUsVUFBVTtRQUFDO0tBQVM7QUFDckIsRUFBVztBQUdYLGVBQWUscUJBQWM1Qjs7OztJQUM1QixZQUNDLEFBQ1E2QixlQUFnQyxFQUV4QyxBQUFRQyxpQkFBb0MsRUFDNUMsQUFBUUMsYUFBNEIsQ0FDbkM7UUFDRCxLQUFLLENBQUMxQixNQUFNYyxVQUFVLE9BQU9hLElBQUlDO1lBQ2hDLE1BQU1DLE9BQU8sTUFBTSxJQUFJLENBQUNILGFBQWEsQ0FBQ0ksT0FBTyxDQUFDSCxHQUFHWCxNQUFNLEVBQUVlLEtBQUssQ0FBQ0MsQ0FBQUE7Z0JBQzlELElBQUlBLElBQUluQixFQUFFLEtBQUssd0NBQXdDLE1BQU0sSUFBSWQsU0FBU0MsS0FBS1MsTUFBTSxDQUFDQyxVQUFVO2dCQUNoRyxNQUFNc0I7WUFDUDtZQUVBLE1BQU1DLGVBQXlCLEVBQUU7WUFDakMsSUFBSUMsSUFBSTtZQUVSLE1BQU1DLE1BQU0sT0FBT3RCO2dCQUNsQnFCO2dCQUNBLE1BQU1FLElBQUksTUFBTSxJQUFJLENBQUNaLGVBQWUsQ0FBQ2EsU0FBUyxDQUFDO29CQUFFeEI7Z0JBQUc7Z0JBQ3BELElBQUl1QixLQUFLLE1BQU07Z0JBRWYsSUFBSUYsSUFBSVAsR0FBR0wsTUFBTSxFQUFHO29CQUNuQlcsYUFBYUssSUFBSSxDQUFDRjtnQkFDbkI7Z0JBRUEsSUFBSUgsYUFBYU0sTUFBTSxLQUFLWixHQUFHVCxLQUFLLEVBQUU7b0JBQ3JDO2dCQUNEO2dCQUVBLElBQUlrQixFQUFFSSxPQUFPLEVBQUU7b0JBQ2QsTUFBTUwsSUFBSUMsRUFBRUksT0FBTztnQkFDcEI7WUFDRDtZQUVBLElBQUlYLEtBQUtXLE9BQU8sRUFBRTtnQkFDakIsTUFBTUwsSUFBSU4sS0FBS1csT0FBTztZQUN2QjtZQUVBLE9BQU8sTUFBTSxJQUFJLENBQUNmLGlCQUFpQixDQUFDZ0IsUUFBUSxDQUFDUixjQUFjTDtRQUM1RCxTQXJDUUosa0JBQUFBLHNCQUVBQyxvQkFBQUEsd0JBQ0FDLGdCQUFBQTtJQW1DVDtBQUNEOzs7MkJBeENhRiJ9