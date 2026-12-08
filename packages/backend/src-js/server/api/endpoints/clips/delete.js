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
import { Endpoint } from "../../endpoint-base.js";
import { ClipService } from "../../../../core/ClipService.js";
import { ApiError } from "../../error.js";
export const meta = {
    tags: [
        'clips'
    ],
    requireCredential: true,
    kind: 'write:account',
    errors: {
        noSuchClip: {
            message: 'No such clip.',
            code: 'NO_SUCH_CLIP',
            id: '70ca08ba-6865-4630-b6fb-8494759aa754'
        }
    }
};
export const paramDef = {
    type: 'object',
    properties: {
        clipId: {
            type: 'string',
            format: 'misskey:id'
        }
    },
    required: [
        'clipId'
    ]
};
export default class _class extends Endpoint {
    clipService;
    constructor(clipService){
        super(meta, paramDef, async (ps, me)=>{
            try {
                await this.clipService.delete(me, ps.clipId);
            } catch (e) {
                if (e instanceof ClipService.NoSuchClipError) {
                    throw new ApiError(meta.errors.noSuchClip);
                }
                throw e;
            }
        }), this.clipService = clipService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof ClipService === "undefined" ? Object : ClipService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9jbGlwcy9kZWxldGUudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEluamVjdCwgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB7IEVuZHBvaW50IH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL2VuZHBvaW50LWJhc2UuanMnO1xuaW1wb3J0IHsgQ2xpcFNlcnZpY2UgfSBmcm9tICdAL2NvcmUvQ2xpcFNlcnZpY2UuanMnO1xuaW1wb3J0IHsgQXBpRXJyb3IgfSBmcm9tICcuLi8uLi9lcnJvci5qcyc7XG5cbmV4cG9ydCBjb25zdCBtZXRhID0ge1xuXHR0YWdzOiBbJ2NsaXBzJ10sXG5cblx0cmVxdWlyZUNyZWRlbnRpYWw6IHRydWUsXG5cblx0a2luZDogJ3dyaXRlOmFjY291bnQnLFxuXG5cdGVycm9yczoge1xuXHRcdG5vU3VjaENsaXA6IHtcblx0XHRcdG1lc3NhZ2U6ICdObyBzdWNoIGNsaXAuJyxcblx0XHRcdGNvZGU6ICdOT19TVUNIX0NMSVAnLFxuXHRcdFx0aWQ6ICc3MGNhMDhiYS02ODY1LTQ2MzAtYjZmYi04NDk0NzU5YWE3NTQnLFxuXHRcdH0sXG5cdH0sXG59IGFzIGNvbnN0O1xuXG5leHBvcnQgY29uc3QgcGFyYW1EZWYgPSB7XG5cdHR5cGU6ICdvYmplY3QnLFxuXHRwcm9wZXJ0aWVzOiB7XG5cdFx0Y2xpcElkOiB7IHR5cGU6ICdzdHJpbmcnLCBmb3JtYXQ6ICdtaXNza2V5OmlkJyB9LFxuXHR9LFxuXHRyZXF1aXJlZDogWydjbGlwSWQnXSxcbn0gYXMgY29uc3Q7XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBkZWZhdWx0IGNsYXNzIGV4dGVuZHMgRW5kcG9pbnQ8dHlwZW9mIG1ldGEsIHR5cGVvZiBwYXJhbURlZj4geyAvLyBlc2xpbnQtZGlzYWJsZS1saW5lIGltcG9ydC9uby1kZWZhdWx0LWV4cG9ydFxuXHRjb25zdHJ1Y3Rvcihcblx0XHRwcml2YXRlIGNsaXBTZXJ2aWNlOiBDbGlwU2VydmljZSxcblx0KSB7XG5cdFx0c3VwZXIobWV0YSwgcGFyYW1EZWYsIGFzeW5jIChwcywgbWUpID0+IHtcblx0XHRcdHRyeSB7XG5cdFx0XHRcdGF3YWl0IHRoaXMuY2xpcFNlcnZpY2UuZGVsZXRlKG1lLCBwcy5jbGlwSWQpO1xuXHRcdFx0fSBjYXRjaCAoZSkge1xuXHRcdFx0XHRpZiAoZSBpbnN0YW5jZW9mIENsaXBTZXJ2aWNlLk5vU3VjaENsaXBFcnJvcikge1xuXHRcdFx0XHRcdHRocm93IG5ldyBBcGlFcnJvcihtZXRhLmVycm9ycy5ub1N1Y2hDbGlwKTtcblx0XHRcdFx0fVxuXHRcdFx0XHR0aHJvdyBlO1xuXHRcdFx0fVxuXHRcdH0pO1xuXHR9XG59XG4iXSwibmFtZXMiOlsiSW5qZWN0YWJsZSIsIkVuZHBvaW50IiwiQ2xpcFNlcnZpY2UiLCJBcGlFcnJvciIsIm1ldGEiLCJ0YWdzIiwicmVxdWlyZUNyZWRlbnRpYWwiLCJraW5kIiwiZXJyb3JzIiwibm9TdWNoQ2xpcCIsIm1lc3NhZ2UiLCJjb2RlIiwiaWQiLCJwYXJhbURlZiIsInR5cGUiLCJwcm9wZXJ0aWVzIiwiY2xpcElkIiwiZm9ybWF0IiwicmVxdWlyZWQiLCJjbGlwU2VydmljZSIsInBzIiwibWUiLCJkZWxldGUiLCJlIiwiTm9TdWNoQ2xpcEVycm9yIl0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFpQkEsVUFBVSxRQUFRLGlCQUFpQjtBQUNwRCxTQUFTQyxRQUFRLFFBQVEseUJBQWdDO0FBQ3pELFNBQVNDLFdBQVcsUUFBUSxrQ0FBd0I7QUFDcEQsU0FBU0MsUUFBUSxRQUFRLGlCQUFpQjtBQUUxQyxPQUFPLE1BQU1DLE9BQU87SUFDbkJDLE1BQU07UUFBQztLQUFRO0lBRWZDLG1CQUFtQjtJQUVuQkMsTUFBTTtJQUVOQyxRQUFRO1FBQ1BDLFlBQVk7WUFDWEMsU0FBUztZQUNUQyxNQUFNO1lBQ05DLElBQUk7UUFDTDtJQUNEO0FBQ0QsRUFBVztBQUVYLE9BQU8sTUFBTUMsV0FBVztJQUN2QkMsTUFBTTtJQUNOQyxZQUFZO1FBQ1hDLFFBQVE7WUFBRUYsTUFBTTtZQUFVRyxRQUFRO1FBQWE7SUFDaEQ7SUFDQUMsVUFBVTtRQUFDO0tBQVM7QUFDckIsRUFBVztBQUdYLGVBQWUscUJBQWNqQjs7SUFDNUIsWUFDQyxBQUFRa0IsV0FBd0IsQ0FDL0I7UUFDRCxLQUFLLENBQUNmLE1BQU1TLFVBQVUsT0FBT08sSUFBSUM7WUFDaEMsSUFBSTtnQkFDSCxNQUFNLElBQUksQ0FBQ0YsV0FBVyxDQUFDRyxNQUFNLENBQUNELElBQUlELEdBQUdKLE1BQU07WUFDNUMsRUFBRSxPQUFPTyxHQUFHO2dCQUNYLElBQUlBLGFBQWFyQixZQUFZc0IsZUFBZSxFQUFFO29CQUM3QyxNQUFNLElBQUlyQixTQUFTQyxLQUFLSSxNQUFNLENBQUNDLFVBQVU7Z0JBQzFDO2dCQUNBLE1BQU1jO1lBQ1A7UUFDRCxTQVhRSixjQUFBQTtJQVlUO0FBQ0QifQ==