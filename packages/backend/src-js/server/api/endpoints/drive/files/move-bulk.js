function _ts_decorate(decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for(var i = decorators.length - 1; i >= 0; i--)if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
}
function _ts_metadata(k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
}
/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */ import { Injectable } from "@nestjs/common";
import { Endpoint } from "../../../endpoint-base.js";
import { DriveService } from "../../../../../core/DriveService.js";
export const meta = {
    tags: [
        'drive'
    ],
    requireCredential: true,
    kind: 'write:drive',
    errors: {}
};
export const paramDef = {
    type: 'object',
    properties: {
        fileIds: {
            type: 'array',
            uniqueItems: true,
            minItems: 1,
            maxItems: 100,
            items: {
                type: 'string',
                format: 'misskey:id'
            }
        },
        folderId: {
            type: 'string',
            format: 'misskey:id',
            nullable: true
        }
    },
    required: [
        'fileIds'
    ]
};
export default class _class extends Endpoint {
    driveService;
    constructor(driveService){
        super(meta, paramDef, async (ps, me)=>{
            await this.driveService.moveFiles(ps.fileIds, ps.folderId ?? null, me.id);
        }), this.driveService = driveService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof DriveService === "undefined" ? Object : DriveService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9kcml2ZS9maWxlcy9tb3ZlLWJ1bGsudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEluamVjdCwgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB7IEVuZHBvaW50IH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL2VuZHBvaW50LWJhc2UuanMnO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuaW1wb3J0IHsgRHJpdmVTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL0RyaXZlU2VydmljZS5qcyc7XG5pbXBvcnQgeyBBcGlFcnJvciB9IGZyb20gJy4uLy4uLy4uL2Vycm9yLmpzJztcblxuZXhwb3J0IGNvbnN0IG1ldGEgPSB7XG5cdHRhZ3M6IFsnZHJpdmUnXSxcblxuXHRyZXF1aXJlQ3JlZGVudGlhbDogdHJ1ZSxcblxuXHRraW5kOiAnd3JpdGU6ZHJpdmUnLFxuXG5cdGVycm9yczoge1xuXHR9LFxufSBhcyBjb25zdDtcblxuZXhwb3J0IGNvbnN0IHBhcmFtRGVmID0ge1xuXHR0eXBlOiAnb2JqZWN0Jyxcblx0cHJvcGVydGllczoge1xuXHRcdGZpbGVJZHM6IHsgdHlwZTogJ2FycmF5JywgdW5pcXVlSXRlbXM6IHRydWUsIG1pbkl0ZW1zOiAxLCBtYXhJdGVtczogMTAwLCBpdGVtczogeyB0eXBlOiAnc3RyaW5nJywgZm9ybWF0OiAnbWlzc2tleTppZCcgfSB9LFxuXHRcdGZvbGRlcklkOiB7IHR5cGU6ICdzdHJpbmcnLCBmb3JtYXQ6ICdtaXNza2V5OmlkJywgbnVsbGFibGU6IHRydWUgfSxcblx0fSxcblx0cmVxdWlyZWQ6IFsnZmlsZUlkcyddLFxufSBhcyBjb25zdDtcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGRlZmF1bHQgY2xhc3MgZXh0ZW5kcyBFbmRwb2ludDx0eXBlb2YgbWV0YSwgdHlwZW9mIHBhcmFtRGVmPiB7IC8vIGVzbGludC1kaXNhYmxlLWxpbmUgaW1wb3J0L25vLWRlZmF1bHQtZXhwb3J0XG5cdGNvbnN0cnVjdG9yKFxuXHRcdHByaXZhdGUgZHJpdmVTZXJ2aWNlOiBEcml2ZVNlcnZpY2UsXG5cdCkge1xuXHRcdHN1cGVyKG1ldGEsIHBhcmFtRGVmLCBhc3luYyAocHMsIG1lKSA9PiB7XG5cdFx0XHRhd2FpdCB0aGlzLmRyaXZlU2VydmljZS5tb3ZlRmlsZXMocHMuZmlsZUlkcywgcHMuZm9sZGVySWQgPz8gbnVsbCwgbWUuaWQpO1xuXHRcdH0pO1xuXHR9XG59XG4iXSwibmFtZXMiOlsiSW5qZWN0YWJsZSIsIkVuZHBvaW50IiwiRHJpdmVTZXJ2aWNlIiwibWV0YSIsInRhZ3MiLCJyZXF1aXJlQ3JlZGVudGlhbCIsImtpbmQiLCJlcnJvcnMiLCJwYXJhbURlZiIsInR5cGUiLCJwcm9wZXJ0aWVzIiwiZmlsZUlkcyIsInVuaXF1ZUl0ZW1zIiwibWluSXRlbXMiLCJtYXhJdGVtcyIsIml0ZW1zIiwiZm9ybWF0IiwiZm9sZGVySWQiLCJudWxsYWJsZSIsInJlcXVpcmVkIiwiZHJpdmVTZXJ2aWNlIiwicHMiLCJtZSIsIm1vdmVGaWxlcyIsImlkIl0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFpQkEsVUFBVSxRQUFRLGlCQUFpQjtBQUNwRCxTQUFTQyxRQUFRLFFBQVEsNEJBQWdDO0FBRXpELFNBQVNDLFlBQVksUUFBUSxzQ0FBeUI7QUFHdEQsT0FBTyxNQUFNQyxPQUFPO0lBQ25CQyxNQUFNO1FBQUM7S0FBUTtJQUVmQyxtQkFBbUI7SUFFbkJDLE1BQU07SUFFTkMsUUFBUSxDQUNSO0FBQ0QsRUFBVztBQUVYLE9BQU8sTUFBTUMsV0FBVztJQUN2QkMsTUFBTTtJQUNOQyxZQUFZO1FBQ1hDLFNBQVM7WUFBRUYsTUFBTTtZQUFTRyxhQUFhO1lBQU1DLFVBQVU7WUFBR0MsVUFBVTtZQUFLQyxPQUFPO2dCQUFFTixNQUFNO2dCQUFVTyxRQUFRO1lBQWE7UUFBRTtRQUN6SEMsVUFBVTtZQUFFUixNQUFNO1lBQVVPLFFBQVE7WUFBY0UsVUFBVTtRQUFLO0lBQ2xFO0lBQ0FDLFVBQVU7UUFBQztLQUFVO0FBQ3RCLEVBQVc7QUFHWCxlQUFlLHFCQUFjbEI7O0lBQzVCLFlBQ0MsQUFBUW1CLFlBQTBCLENBQ2pDO1FBQ0QsS0FBSyxDQUFDakIsTUFBTUssVUFBVSxPQUFPYSxJQUFJQztZQUNoQyxNQUFNLElBQUksQ0FBQ0YsWUFBWSxDQUFDRyxTQUFTLENBQUNGLEdBQUdWLE9BQU8sRUFBRVUsR0FBR0osUUFBUSxJQUFJLE1BQU1LLEdBQUdFLEVBQUU7UUFDekUsU0FKUUosZUFBQUE7SUFLVDtBQUNEIn0=