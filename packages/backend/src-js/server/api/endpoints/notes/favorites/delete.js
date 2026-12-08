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
        'notes',
        'favorites'
    ],
    requireCredential: true,
    kind: 'write:favorites',
    errors: {
        noSuchNote: {
            message: 'No such note.',
            code: 'NO_SUCH_NOTE',
            id: '80848a2c-398f-4343-baa9-df1d57696c56'
        },
        notFavorited: {
            message: 'You have not marked that note a favorite.',
            code: 'NOT_FAVORITED',
            id: 'b625fc69-635e-45e9-86f4-dbefbef35af5'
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
    noteFavoritesRepository;
    getterService;
    constructor(noteFavoritesRepository, getterService){
        super(meta, paramDef, async (ps, me)=>{
            // Get favoritee
            const note = await this.getterService.getNote(ps.noteId).catch((err)=>{
                if (err.id === '9725d0ce-ba28-4dde-95a7-2cbb2c15de24') throw new ApiError(meta.errors.noSuchNote);
                throw err;
            });
            // if already favorited
            const exist = await this.noteFavoritesRepository.findOneBy({
                noteId: note.id,
                userId: me.id
            });
            if (exist == null) {
                throw new ApiError(meta.errors.notFavorited);
            }
            // Delete favorite
            await this.noteFavoritesRepository.delete(exist.id);
        }), this.noteFavoritesRepository = noteFavoritesRepository, this.getterService = getterService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.noteFavoritesRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof NoteFavoritesRepository === "undefined" ? Object : NoteFavoritesRepository,
        typeof GetterService === "undefined" ? Object : GetterService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9ub3Rlcy9mYXZvcml0ZXMvZGVsZXRlLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBJbmplY3QsIEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgeyBFbmRwb2ludCB9IGZyb20gJ0Avc2VydmVyL2FwaS9lbmRwb2ludC1iYXNlLmpzJztcbmltcG9ydCB7IEdldHRlclNlcnZpY2UgfSBmcm9tICdAL3NlcnZlci9hcGkvR2V0dGVyU2VydmljZS5qcyc7XG5pbXBvcnQgeyBESSB9IGZyb20gJ0AvZGktc3ltYm9scy5qcyc7XG5pbXBvcnQgdHlwZSB7IE5vdGVGYXZvcml0ZXNSZXBvc2l0b3J5IH0gZnJvbSAnQC9tb2RlbHMvXy5qcyc7XG5pbXBvcnQgeyBBcGlFcnJvciB9IGZyb20gJy4uLy4uLy4uL2Vycm9yLmpzJztcblxuZXhwb3J0IGNvbnN0IG1ldGEgPSB7XG5cdHRhZ3M6IFsnbm90ZXMnLCAnZmF2b3JpdGVzJ10sXG5cblx0cmVxdWlyZUNyZWRlbnRpYWw6IHRydWUsXG5cblx0a2luZDogJ3dyaXRlOmZhdm9yaXRlcycsXG5cblx0ZXJyb3JzOiB7XG5cdFx0bm9TdWNoTm90ZToge1xuXHRcdFx0bWVzc2FnZTogJ05vIHN1Y2ggbm90ZS4nLFxuXHRcdFx0Y29kZTogJ05PX1NVQ0hfTk9URScsXG5cdFx0XHRpZDogJzgwODQ4YTJjLTM5OGYtNDM0My1iYWE5LWRmMWQ1NzY5NmM1NicsXG5cdFx0fSxcblxuXHRcdG5vdEZhdm9yaXRlZDoge1xuXHRcdFx0bWVzc2FnZTogJ1lvdSBoYXZlIG5vdCBtYXJrZWQgdGhhdCBub3RlIGEgZmF2b3JpdGUuJyxcblx0XHRcdGNvZGU6ICdOT1RfRkFWT1JJVEVEJyxcblx0XHRcdGlkOiAnYjYyNWZjNjktNjM1ZS00NWU5LTg2ZjQtZGJlZmJlZjM1YWY1Jyxcblx0XHR9LFxuXHR9LFxufSBhcyBjb25zdDtcblxuZXhwb3J0IGNvbnN0IHBhcmFtRGVmID0ge1xuXHR0eXBlOiAnb2JqZWN0Jyxcblx0cHJvcGVydGllczoge1xuXHRcdG5vdGVJZDogeyB0eXBlOiAnc3RyaW5nJywgZm9ybWF0OiAnbWlzc2tleTppZCcgfSxcblx0fSxcblx0cmVxdWlyZWQ6IFsnbm90ZUlkJ10sXG59IGFzIGNvbnN0O1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgZGVmYXVsdCBjbGFzcyBleHRlbmRzIEVuZHBvaW50PHR5cGVvZiBtZXRhLCB0eXBlb2YgcGFyYW1EZWY+IHsgLy8gZXNsaW50LWRpc2FibGUtbGluZSBpbXBvcnQvbm8tZGVmYXVsdC1leHBvcnRcblx0Y29uc3RydWN0b3IoXG5cdFx0QEluamVjdChESS5ub3RlRmF2b3JpdGVzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIG5vdGVGYXZvcml0ZXNSZXBvc2l0b3J5OiBOb3RlRmF2b3JpdGVzUmVwb3NpdG9yeSxcblxuXHRcdHByaXZhdGUgZ2V0dGVyU2VydmljZTogR2V0dGVyU2VydmljZSxcblx0KSB7XG5cdFx0c3VwZXIobWV0YSwgcGFyYW1EZWYsIGFzeW5jIChwcywgbWUpID0+IHtcblx0XHRcdC8vIEdldCBmYXZvcml0ZWVcblx0XHRcdGNvbnN0IG5vdGUgPSBhd2FpdCB0aGlzLmdldHRlclNlcnZpY2UuZ2V0Tm90ZShwcy5ub3RlSWQpLmNhdGNoKGVyciA9PiB7XG5cdFx0XHRcdGlmIChlcnIuaWQgPT09ICc5NzI1ZDBjZS1iYTI4LTRkZGUtOTVhNy0yY2JiMmMxNWRlMjQnKSB0aHJvdyBuZXcgQXBpRXJyb3IobWV0YS5lcnJvcnMubm9TdWNoTm90ZSk7XG5cdFx0XHRcdHRocm93IGVycjtcblx0XHRcdH0pO1xuXG5cdFx0XHQvLyBpZiBhbHJlYWR5IGZhdm9yaXRlZFxuXHRcdFx0Y29uc3QgZXhpc3QgPSBhd2FpdCB0aGlzLm5vdGVGYXZvcml0ZXNSZXBvc2l0b3J5LmZpbmRPbmVCeSh7XG5cdFx0XHRcdG5vdGVJZDogbm90ZS5pZCxcblx0XHRcdFx0dXNlcklkOiBtZS5pZCxcblx0XHRcdH0pO1xuXG5cdFx0XHRpZiAoZXhpc3QgPT0gbnVsbCkge1xuXHRcdFx0XHR0aHJvdyBuZXcgQXBpRXJyb3IobWV0YS5lcnJvcnMubm90RmF2b3JpdGVkKTtcblx0XHRcdH1cblxuXHRcdFx0Ly8gRGVsZXRlIGZhdm9yaXRlXG5cdFx0XHRhd2FpdCB0aGlzLm5vdGVGYXZvcml0ZXNSZXBvc2l0b3J5LmRlbGV0ZShleGlzdC5pZCk7XG5cdFx0fSk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJJbmplY3QiLCJJbmplY3RhYmxlIiwiRW5kcG9pbnQiLCJHZXR0ZXJTZXJ2aWNlIiwiREkiLCJBcGlFcnJvciIsIm1ldGEiLCJ0YWdzIiwicmVxdWlyZUNyZWRlbnRpYWwiLCJraW5kIiwiZXJyb3JzIiwibm9TdWNoTm90ZSIsIm1lc3NhZ2UiLCJjb2RlIiwiaWQiLCJub3RGYXZvcml0ZWQiLCJwYXJhbURlZiIsInR5cGUiLCJwcm9wZXJ0aWVzIiwibm90ZUlkIiwiZm9ybWF0IiwicmVxdWlyZWQiLCJub3RlRmF2b3JpdGVzUmVwb3NpdG9yeSIsImdldHRlclNlcnZpY2UiLCJwcyIsIm1lIiwibm90ZSIsImdldE5vdGUiLCJjYXRjaCIsImVyciIsImV4aXN0IiwiZmluZE9uZUJ5IiwidXNlcklkIiwiZGVsZXRlIl0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLE1BQU0sRUFBRUMsVUFBVSxRQUFRLGlCQUFpQjtBQUNwRCxTQUFTQyxRQUFRLFFBQVEsNEJBQWdDO0FBQ3pELFNBQVNDLGFBQWEsUUFBUSw0QkFBZ0M7QUFDOUQsU0FBU0MsRUFBRSxRQUFRLCtCQUFrQjtBQUVyQyxTQUFTQyxRQUFRLFFBQVEsb0JBQW9CO0FBRTdDLE9BQU8sTUFBTUMsT0FBTztJQUNuQkMsTUFBTTtRQUFDO1FBQVM7S0FBWTtJQUU1QkMsbUJBQW1CO0lBRW5CQyxNQUFNO0lBRU5DLFFBQVE7UUFDUEMsWUFBWTtZQUNYQyxTQUFTO1lBQ1RDLE1BQU07WUFDTkMsSUFBSTtRQUNMO1FBRUFDLGNBQWM7WUFDYkgsU0FBUztZQUNUQyxNQUFNO1lBQ05DLElBQUk7UUFDTDtJQUNEO0FBQ0QsRUFBVztBQUVYLE9BQU8sTUFBTUUsV0FBVztJQUN2QkMsTUFBTTtJQUNOQyxZQUFZO1FBQ1hDLFFBQVE7WUFBRUYsTUFBTTtZQUFVRyxRQUFRO1FBQWE7SUFDaEQ7SUFDQUMsVUFBVTtRQUFDO0tBQVM7QUFDckIsRUFBVztBQUdYLGVBQWUscUJBQWNuQjs7O0lBQzVCLFlBQ0MsQUFDUW9CLHVCQUFnRCxFQUV4RCxBQUFRQyxhQUE0QixDQUNuQztRQUNELEtBQUssQ0FBQ2pCLE1BQU1VLFVBQVUsT0FBT1EsSUFBSUM7WUFDaEMsZ0JBQWdCO1lBQ2hCLE1BQU1DLE9BQU8sTUFBTSxJQUFJLENBQUNILGFBQWEsQ0FBQ0ksT0FBTyxDQUFDSCxHQUFHTCxNQUFNLEVBQUVTLEtBQUssQ0FBQ0MsQ0FBQUE7Z0JBQzlELElBQUlBLElBQUlmLEVBQUUsS0FBSyx3Q0FBd0MsTUFBTSxJQUFJVCxTQUFTQyxLQUFLSSxNQUFNLENBQUNDLFVBQVU7Z0JBQ2hHLE1BQU1rQjtZQUNQO1lBRUEsdUJBQXVCO1lBQ3ZCLE1BQU1DLFFBQVEsTUFBTSxJQUFJLENBQUNSLHVCQUF1QixDQUFDUyxTQUFTLENBQUM7Z0JBQzFEWixRQUFRTyxLQUFLWixFQUFFO2dCQUNma0IsUUFBUVAsR0FBR1gsRUFBRTtZQUNkO1lBRUEsSUFBSWdCLFNBQVMsTUFBTTtnQkFDbEIsTUFBTSxJQUFJekIsU0FBU0MsS0FBS0ksTUFBTSxDQUFDSyxZQUFZO1lBQzVDO1lBRUEsa0JBQWtCO1lBQ2xCLE1BQU0sSUFBSSxDQUFDTyx1QkFBdUIsQ0FBQ1csTUFBTSxDQUFDSCxNQUFNaEIsRUFBRTtRQUNuRCxTQXZCUVEsMEJBQUFBLDhCQUVBQyxnQkFBQUE7SUFzQlQ7QUFDRDs7OzJCQTFCYUQifQ==