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
 */ import { In } from "typeorm";
import { Inject, Injectable } from "@nestjs/common";
import { Endpoint } from "../../endpoint-base.js";
import { ClipEntityService } from "../../../../core/entities/ClipEntityService.js";
import { DI } from "../../../../di-symbols.js";
import { GetterService } from "../../GetterService.js";
import { ApiError } from "../../error.js";
export const meta = {
    tags: [
        'clips',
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
            ref: 'Clip'
        }
    },
    errors: {
        noSuchNote: {
            message: 'No such note.',
            code: 'NO_SUCH_NOTE',
            id: '47db1a1c-b0af-458d-8fb4-986e4efafe1e'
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
    clipsRepository;
    clipNotesRepository;
    clipEntityService;
    getterService;
    constructor(clipsRepository, clipNotesRepository, clipEntityService, getterService){
        super(meta, paramDef, async (ps, me)=>{
            const note = await this.getterService.getNote(ps.noteId).catch((err)=>{
                if (err.id === '9725d0ce-ba28-4dde-95a7-2cbb2c15de24') throw new ApiError(meta.errors.noSuchNote);
                throw err;
            });
            const clipNotes = await this.clipNotesRepository.findBy({
                noteId: note.id
            });
            const clips = await this.clipsRepository.findBy({
                id: In(clipNotes.map((x)=>x.clipId)),
                isPublic: true
            });
            return await this.clipEntityService.packMany(clips, me);
        }), this.clipsRepository = clipsRepository, this.clipNotesRepository = clipNotesRepository, this.clipEntityService = clipEntityService, this.getterService = getterService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.clipsRepository)),
    _ts_param(1, Inject(DI.clipNotesRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof ClipsRepository === "undefined" ? Object : ClipsRepository,
        typeof ClipNotesRepository === "undefined" ? Object : ClipNotesRepository,
        typeof ClipEntityService === "undefined" ? Object : ClipEntityService,
        typeof GetterService === "undefined" ? Object : GetterService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9ub3Rlcy9jbGlwcy50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW4gfSBmcm9tICd0eXBlb3JtJztcbmltcG9ydCB7IEluamVjdCwgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB0eXBlIHsgQ2xpcE5vdGVzUmVwb3NpdG9yeSwgQ2xpcHNSZXBvc2l0b3J5IH0gZnJvbSAnQC9tb2RlbHMvXy5qcyc7XG5pbXBvcnQgeyBFbmRwb2ludCB9IGZyb20gJ0Avc2VydmVyL2FwaS9lbmRwb2ludC1iYXNlLmpzJztcbmltcG9ydCB7IENsaXBFbnRpdHlTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL2VudGl0aWVzL0NsaXBFbnRpdHlTZXJ2aWNlLmpzJztcbmltcG9ydCB7IERJIH0gZnJvbSAnQC9kaS1zeW1ib2xzLmpzJztcbmltcG9ydCB7IEdldHRlclNlcnZpY2UgfSBmcm9tICdAL3NlcnZlci9hcGkvR2V0dGVyU2VydmljZS5qcyc7XG5pbXBvcnQgeyBBcGlFcnJvciB9IGZyb20gJy4uLy4uL2Vycm9yLmpzJztcblxuZXhwb3J0IGNvbnN0IG1ldGEgPSB7XG5cdHRhZ3M6IFsnY2xpcHMnLCAnbm90ZXMnXSxcblxuXHRyZXF1aXJlQ3JlZGVudGlhbDogZmFsc2UsXG5cblx0cmVzOiB7XG5cdFx0dHlwZTogJ2FycmF5Jyxcblx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRpdGVtczoge1xuXHRcdFx0dHlwZTogJ29iamVjdCcsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdHJlZjogJ0NsaXAnLFxuXHRcdH0sXG5cdH0sXG5cblx0ZXJyb3JzOiB7XG5cdFx0bm9TdWNoTm90ZToge1xuXHRcdFx0bWVzc2FnZTogJ05vIHN1Y2ggbm90ZS4nLFxuXHRcdFx0Y29kZTogJ05PX1NVQ0hfTk9URScsXG5cdFx0XHRpZDogJzQ3ZGIxYTFjLWIwYWYtNDU4ZC04ZmI0LTk4NmU0ZWZhZmUxZScsXG5cdFx0fSxcblx0fSxcbn0gYXMgY29uc3Q7XG5cbmV4cG9ydCBjb25zdCBwYXJhbURlZiA9IHtcblx0dHlwZTogJ29iamVjdCcsXG5cdHByb3BlcnRpZXM6IHtcblx0XHRub3RlSWQ6IHsgdHlwZTogJ3N0cmluZycsIGZvcm1hdDogJ21pc3NrZXk6aWQnIH0sXG5cdH0sXG5cdHJlcXVpcmVkOiBbJ25vdGVJZCddLFxufSBhcyBjb25zdDtcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGRlZmF1bHQgY2xhc3MgZXh0ZW5kcyBFbmRwb2ludDx0eXBlb2YgbWV0YSwgdHlwZW9mIHBhcmFtRGVmPiB7IC8vIGVzbGludC1kaXNhYmxlLWxpbmUgaW1wb3J0L25vLWRlZmF1bHQtZXhwb3J0XG5cdGNvbnN0cnVjdG9yKFxuXHRcdEBJbmplY3QoREkuY2xpcHNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgY2xpcHNSZXBvc2l0b3J5OiBDbGlwc1JlcG9zaXRvcnksXG5cblx0XHRASW5qZWN0KERJLmNsaXBOb3Rlc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSBjbGlwTm90ZXNSZXBvc2l0b3J5OiBDbGlwTm90ZXNSZXBvc2l0b3J5LFxuXG5cdFx0cHJpdmF0ZSBjbGlwRW50aXR5U2VydmljZTogQ2xpcEVudGl0eVNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBnZXR0ZXJTZXJ2aWNlOiBHZXR0ZXJTZXJ2aWNlLFxuXHQpIHtcblx0XHRzdXBlcihtZXRhLCBwYXJhbURlZiwgYXN5bmMgKHBzLCBtZSkgPT4ge1xuXHRcdFx0Y29uc3Qgbm90ZSA9IGF3YWl0IHRoaXMuZ2V0dGVyU2VydmljZS5nZXROb3RlKHBzLm5vdGVJZCkuY2F0Y2goZXJyID0+IHtcblx0XHRcdFx0aWYgKGVyci5pZCA9PT0gJzk3MjVkMGNlLWJhMjgtNGRkZS05NWE3LTJjYmIyYzE1ZGUyNCcpIHRocm93IG5ldyBBcGlFcnJvcihtZXRhLmVycm9ycy5ub1N1Y2hOb3RlKTtcblx0XHRcdFx0dGhyb3cgZXJyO1xuXHRcdFx0fSk7XG5cblx0XHRcdGNvbnN0IGNsaXBOb3RlcyA9IGF3YWl0IHRoaXMuY2xpcE5vdGVzUmVwb3NpdG9yeS5maW5kQnkoe1xuXHRcdFx0XHRub3RlSWQ6IG5vdGUuaWQsXG5cdFx0XHR9KTtcblxuXHRcdFx0Y29uc3QgY2xpcHMgPSBhd2FpdCB0aGlzLmNsaXBzUmVwb3NpdG9yeS5maW5kQnkoe1xuXHRcdFx0XHRpZDogSW4oY2xpcE5vdGVzLm1hcCh4ID0+IHguY2xpcElkKSksXG5cdFx0XHRcdGlzUHVibGljOiB0cnVlLFxuXHRcdFx0fSk7XG5cblx0XHRcdHJldHVybiBhd2FpdCB0aGlzLmNsaXBFbnRpdHlTZXJ2aWNlLnBhY2tNYW55KGNsaXBzLCBtZSk7XG5cdFx0fSk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJJbiIsIkluamVjdCIsIkluamVjdGFibGUiLCJFbmRwb2ludCIsIkNsaXBFbnRpdHlTZXJ2aWNlIiwiREkiLCJHZXR0ZXJTZXJ2aWNlIiwiQXBpRXJyb3IiLCJtZXRhIiwidGFncyIsInJlcXVpcmVDcmVkZW50aWFsIiwicmVzIiwidHlwZSIsIm9wdGlvbmFsIiwibnVsbGFibGUiLCJpdGVtcyIsInJlZiIsImVycm9ycyIsIm5vU3VjaE5vdGUiLCJtZXNzYWdlIiwiY29kZSIsImlkIiwicGFyYW1EZWYiLCJwcm9wZXJ0aWVzIiwibm90ZUlkIiwiZm9ybWF0IiwicmVxdWlyZWQiLCJjbGlwc1JlcG9zaXRvcnkiLCJjbGlwTm90ZXNSZXBvc2l0b3J5IiwiY2xpcEVudGl0eVNlcnZpY2UiLCJnZXR0ZXJTZXJ2aWNlIiwicHMiLCJtZSIsIm5vdGUiLCJnZXROb3RlIiwiY2F0Y2giLCJlcnIiLCJjbGlwTm90ZXMiLCJmaW5kQnkiLCJjbGlwcyIsIm1hcCIsIngiLCJjbGlwSWQiLCJpc1B1YmxpYyIsInBhY2tNYW55Il0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLEVBQUUsUUFBUSxVQUFVO0FBQzdCLFNBQVNDLE1BQU0sRUFBRUMsVUFBVSxRQUFRLGlCQUFpQjtBQUVwRCxTQUFTQyxRQUFRLFFBQVEseUJBQWdDO0FBQ3pELFNBQVNDLGlCQUFpQixRQUFRLGlEQUF1QztBQUN6RSxTQUFTQyxFQUFFLFFBQVEsNEJBQWtCO0FBQ3JDLFNBQVNDLGFBQWEsUUFBUSx5QkFBZ0M7QUFDOUQsU0FBU0MsUUFBUSxRQUFRLGlCQUFpQjtBQUUxQyxPQUFPLE1BQU1DLE9BQU87SUFDbkJDLE1BQU07UUFBQztRQUFTO0tBQVE7SUFFeEJDLG1CQUFtQjtJQUVuQkMsS0FBSztRQUNKQyxNQUFNO1FBQ05DLFVBQVU7UUFBT0MsVUFBVTtRQUMzQkMsT0FBTztZQUNOSCxNQUFNO1lBQ05DLFVBQVU7WUFBT0MsVUFBVTtZQUMzQkUsS0FBSztRQUNOO0lBQ0Q7SUFFQUMsUUFBUTtRQUNQQyxZQUFZO1lBQ1hDLFNBQVM7WUFDVEMsTUFBTTtZQUNOQyxJQUFJO1FBQ0w7SUFDRDtBQUNELEVBQVc7QUFFWCxPQUFPLE1BQU1DLFdBQVc7SUFDdkJWLE1BQU07SUFDTlcsWUFBWTtRQUNYQyxRQUFRO1lBQUVaLE1BQU07WUFBVWEsUUFBUTtRQUFhO0lBQ2hEO0lBQ0FDLFVBQVU7UUFBQztLQUFTO0FBQ3JCLEVBQVc7QUFHWCxlQUFlLHFCQUFjdkI7Ozs7O0lBQzVCLFlBQ0MsQUFDUXdCLGVBQWdDLEVBRXhDLEFBQ1FDLG1CQUF3QyxFQUVoRCxBQUFRQyxpQkFBb0MsRUFDNUMsQUFBUUMsYUFBNEIsQ0FDbkM7UUFDRCxLQUFLLENBQUN0QixNQUFNYyxVQUFVLE9BQU9TLElBQUlDO1lBQ2hDLE1BQU1DLE9BQU8sTUFBTSxJQUFJLENBQUNILGFBQWEsQ0FBQ0ksT0FBTyxDQUFDSCxHQUFHUCxNQUFNLEVBQUVXLEtBQUssQ0FBQ0MsQ0FBQUE7Z0JBQzlELElBQUlBLElBQUlmLEVBQUUsS0FBSyx3Q0FBd0MsTUFBTSxJQUFJZCxTQUFTQyxLQUFLUyxNQUFNLENBQUNDLFVBQVU7Z0JBQ2hHLE1BQU1rQjtZQUNQO1lBRUEsTUFBTUMsWUFBWSxNQUFNLElBQUksQ0FBQ1QsbUJBQW1CLENBQUNVLE1BQU0sQ0FBQztnQkFDdkRkLFFBQVFTLEtBQUtaLEVBQUU7WUFDaEI7WUFFQSxNQUFNa0IsUUFBUSxNQUFNLElBQUksQ0FBQ1osZUFBZSxDQUFDVyxNQUFNLENBQUM7Z0JBQy9DakIsSUFBSXJCLEdBQUdxQyxVQUFVRyxHQUFHLENBQUNDLENBQUFBLElBQUtBLEVBQUVDLE1BQU07Z0JBQ2xDQyxVQUFVO1lBQ1g7WUFFQSxPQUFPLE1BQU0sSUFBSSxDQUFDZCxpQkFBaUIsQ0FBQ2UsUUFBUSxDQUFDTCxPQUFPUDtRQUNyRCxTQXhCUUwsa0JBQUFBLHNCQUdBQyxzQkFBQUEsMEJBRUFDLG9CQUFBQSx3QkFDQUMsZ0JBQUFBO0lBbUJUO0FBQ0Q7OzsyQkEzQmFIOzJCQUdBQyJ9