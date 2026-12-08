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
import { GetterService } from "../../../GetterService.js";
import { DI } from "../../../../../di-symbols.js";
import { ApiError } from "../../../error.js";
export const meta = {
    tags: [
        'notes'
    ],
    requireCredential: true,
    kind: 'write:account',
    errors: {
        noSuchNote: {
            message: 'No such note.',
            code: 'NO_SUCH_NOTE',
            id: 'bddd57ac-ceb3-b29d-4334-86ea5fae481a'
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
    noteThreadMutingsRepository;
    getterService;
    constructor(noteThreadMutingsRepository, getterService){
        super(meta, paramDef, async (ps, me)=>{
            const note = await this.getterService.getNote(ps.noteId).catch((err)=>{
                if (err.id === '9725d0ce-ba28-4dde-95a7-2cbb2c15de24') throw new ApiError(meta.errors.noSuchNote);
                throw err;
            });
            await this.noteThreadMutingsRepository.delete({
                threadId: note.threadId ?? note.id,
                userId: me.id
            });
        }), this.noteThreadMutingsRepository = noteThreadMutingsRepository, this.getterService = getterService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.noteThreadMutingsRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof NoteThreadMutingsRepository === "undefined" ? Object : NoteThreadMutingsRepository,
        typeof GetterService === "undefined" ? Object : GetterService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9ub3Rlcy90aHJlYWQtbXV0aW5nL2RlbGV0ZS50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0LCBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHR5cGUgeyBOb3RlVGhyZWFkTXV0aW5nc1JlcG9zaXRvcnkgfSBmcm9tICdAL21vZGVscy9fLmpzJztcbmltcG9ydCB7IEVuZHBvaW50IH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL2VuZHBvaW50LWJhc2UuanMnO1xuaW1wb3J0IHsgR2V0dGVyU2VydmljZSB9IGZyb20gJ0Avc2VydmVyL2FwaS9HZXR0ZXJTZXJ2aWNlLmpzJztcbmltcG9ydCB7IERJIH0gZnJvbSAnQC9kaS1zeW1ib2xzLmpzJztcbmltcG9ydCB7IEFwaUVycm9yIH0gZnJvbSAnLi4vLi4vLi4vZXJyb3IuanMnO1xuXG5leHBvcnQgY29uc3QgbWV0YSA9IHtcblx0dGFnczogWydub3RlcyddLFxuXG5cdHJlcXVpcmVDcmVkZW50aWFsOiB0cnVlLFxuXG5cdGtpbmQ6ICd3cml0ZTphY2NvdW50JyxcblxuXHRlcnJvcnM6IHtcblx0XHRub1N1Y2hOb3RlOiB7XG5cdFx0XHRtZXNzYWdlOiAnTm8gc3VjaCBub3RlLicsXG5cdFx0XHRjb2RlOiAnTk9fU1VDSF9OT1RFJyxcblx0XHRcdGlkOiAnYmRkZDU3YWMtY2ViMy1iMjlkLTQzMzQtODZlYTVmYWU0ODFhJyxcblx0XHR9LFxuXHR9LFxufSBhcyBjb25zdDtcblxuZXhwb3J0IGNvbnN0IHBhcmFtRGVmID0ge1xuXHR0eXBlOiAnb2JqZWN0Jyxcblx0cHJvcGVydGllczoge1xuXHRcdG5vdGVJZDogeyB0eXBlOiAnc3RyaW5nJywgZm9ybWF0OiAnbWlzc2tleTppZCcgfSxcblx0fSxcblx0cmVxdWlyZWQ6IFsnbm90ZUlkJ10sXG59IGFzIGNvbnN0O1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgZGVmYXVsdCBjbGFzcyBleHRlbmRzIEVuZHBvaW50PHR5cGVvZiBtZXRhLCB0eXBlb2YgcGFyYW1EZWY+IHsgLy8gZXNsaW50LWRpc2FibGUtbGluZSBpbXBvcnQvbm8tZGVmYXVsdC1leHBvcnRcblx0Y29uc3RydWN0b3IoXG5cdFx0QEluamVjdChESS5ub3RlVGhyZWFkTXV0aW5nc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSBub3RlVGhyZWFkTXV0aW5nc1JlcG9zaXRvcnk6IE5vdGVUaHJlYWRNdXRpbmdzUmVwb3NpdG9yeSxcblxuXHRcdHByaXZhdGUgZ2V0dGVyU2VydmljZTogR2V0dGVyU2VydmljZSxcblx0KSB7XG5cdFx0c3VwZXIobWV0YSwgcGFyYW1EZWYsIGFzeW5jIChwcywgbWUpID0+IHtcblx0XHRcdGNvbnN0IG5vdGUgPSBhd2FpdCB0aGlzLmdldHRlclNlcnZpY2UuZ2V0Tm90ZShwcy5ub3RlSWQpLmNhdGNoKGVyciA9PiB7XG5cdFx0XHRcdGlmIChlcnIuaWQgPT09ICc5NzI1ZDBjZS1iYTI4LTRkZGUtOTVhNy0yY2JiMmMxNWRlMjQnKSB0aHJvdyBuZXcgQXBpRXJyb3IobWV0YS5lcnJvcnMubm9TdWNoTm90ZSk7XG5cdFx0XHRcdHRocm93IGVycjtcblx0XHRcdH0pO1xuXG5cdFx0XHRhd2FpdCB0aGlzLm5vdGVUaHJlYWRNdXRpbmdzUmVwb3NpdG9yeS5kZWxldGUoe1xuXHRcdFx0XHR0aHJlYWRJZDogbm90ZS50aHJlYWRJZCA/PyBub3RlLmlkLFxuXHRcdFx0XHR1c2VySWQ6IG1lLmlkLFxuXHRcdFx0fSk7XG5cdFx0fSk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJJbmplY3QiLCJJbmplY3RhYmxlIiwiRW5kcG9pbnQiLCJHZXR0ZXJTZXJ2aWNlIiwiREkiLCJBcGlFcnJvciIsIm1ldGEiLCJ0YWdzIiwicmVxdWlyZUNyZWRlbnRpYWwiLCJraW5kIiwiZXJyb3JzIiwibm9TdWNoTm90ZSIsIm1lc3NhZ2UiLCJjb2RlIiwiaWQiLCJwYXJhbURlZiIsInR5cGUiLCJwcm9wZXJ0aWVzIiwibm90ZUlkIiwiZm9ybWF0IiwicmVxdWlyZWQiLCJub3RlVGhyZWFkTXV0aW5nc1JlcG9zaXRvcnkiLCJnZXR0ZXJTZXJ2aWNlIiwicHMiLCJtZSIsIm5vdGUiLCJnZXROb3RlIiwiY2F0Y2giLCJlcnIiLCJkZWxldGUiLCJ0aHJlYWRJZCIsInVzZXJJZCJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxNQUFNLEVBQUVDLFVBQVUsUUFBUSxpQkFBaUI7QUFFcEQsU0FBU0MsUUFBUSxRQUFRLDRCQUFnQztBQUN6RCxTQUFTQyxhQUFhLFFBQVEsNEJBQWdDO0FBQzlELFNBQVNDLEVBQUUsUUFBUSwrQkFBa0I7QUFDckMsU0FBU0MsUUFBUSxRQUFRLG9CQUFvQjtBQUU3QyxPQUFPLE1BQU1DLE9BQU87SUFDbkJDLE1BQU07UUFBQztLQUFRO0lBRWZDLG1CQUFtQjtJQUVuQkMsTUFBTTtJQUVOQyxRQUFRO1FBQ1BDLFlBQVk7WUFDWEMsU0FBUztZQUNUQyxNQUFNO1lBQ05DLElBQUk7UUFDTDtJQUNEO0FBQ0QsRUFBVztBQUVYLE9BQU8sTUFBTUMsV0FBVztJQUN2QkMsTUFBTTtJQUNOQyxZQUFZO1FBQ1hDLFFBQVE7WUFBRUYsTUFBTTtZQUFVRyxRQUFRO1FBQWE7SUFDaEQ7SUFDQUMsVUFBVTtRQUFDO0tBQVM7QUFDckIsRUFBVztBQUdYLGVBQWUscUJBQWNsQjs7O0lBQzVCLFlBQ0MsQUFDUW1CLDJCQUF3RCxFQUVoRSxBQUFRQyxhQUE0QixDQUNuQztRQUNELEtBQUssQ0FBQ2hCLE1BQU1TLFVBQVUsT0FBT1EsSUFBSUM7WUFDaEMsTUFBTUMsT0FBTyxNQUFNLElBQUksQ0FBQ0gsYUFBYSxDQUFDSSxPQUFPLENBQUNILEdBQUdMLE1BQU0sRUFBRVMsS0FBSyxDQUFDQyxDQUFBQTtnQkFDOUQsSUFBSUEsSUFBSWQsRUFBRSxLQUFLLHdDQUF3QyxNQUFNLElBQUlULFNBQVNDLEtBQUtJLE1BQU0sQ0FBQ0MsVUFBVTtnQkFDaEcsTUFBTWlCO1lBQ1A7WUFFQSxNQUFNLElBQUksQ0FBQ1AsMkJBQTJCLENBQUNRLE1BQU0sQ0FBQztnQkFDN0NDLFVBQVVMLEtBQUtLLFFBQVEsSUFBSUwsS0FBS1gsRUFBRTtnQkFDbENpQixRQUFRUCxHQUFHVixFQUFFO1lBQ2Q7UUFDRCxTQWRRTyw4QkFBQUEsa0NBRUFDLGdCQUFBQTtJQWFUO0FBQ0Q7OzsyQkFqQmFEIn0=