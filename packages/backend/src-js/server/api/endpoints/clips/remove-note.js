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
        'account',
        'notes',
        'clips'
    ],
    requireCredential: true,
    prohibitMoved: true,
    kind: 'write:account',
    errors: {
        noSuchClip: {
            message: 'No such clip.',
            code: 'NO_SUCH_CLIP',
            id: 'b80525c6-97f7-49d7-a42d-ebccd49cfd52'
        },
        noSuchNote: {
            message: 'No such note.',
            code: 'NO_SUCH_NOTE',
            id: 'aff017de-190e-434b-893e-33a9ff5049d8'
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
        noteId: {
            type: 'string',
            format: 'misskey:id'
        }
    },
    required: [
        'clipId',
        'noteId'
    ]
};
export default class _class extends Endpoint {
    clipService;
    constructor(clipService){
        super(meta, paramDef, async (ps, me)=>{
            try {
                await this.clipService.removeNote(me, ps.clipId, ps.noteId);
            } catch (e) {
                if (e instanceof ClipService.NoSuchClipError) {
                    throw new ApiError(meta.errors.noSuchClip);
                } else if (e instanceof ClipService.NoSuchNoteError) {
                    throw new ApiError(meta.errors.noSuchNote);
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

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9jbGlwcy9yZW1vdmUtbm90ZS50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0LCBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHsgRW5kcG9pbnQgfSBmcm9tICdAL3NlcnZlci9hcGkvZW5kcG9pbnQtYmFzZS5qcyc7XG5pbXBvcnQgeyBDbGlwU2VydmljZSB9IGZyb20gJ0AvY29yZS9DbGlwU2VydmljZS5qcyc7XG5pbXBvcnQgeyBBcGlFcnJvciB9IGZyb20gJy4uLy4uL2Vycm9yLmpzJztcblxuZXhwb3J0IGNvbnN0IG1ldGEgPSB7XG5cdHRhZ3M6IFsnYWNjb3VudCcsICdub3RlcycsICdjbGlwcyddLFxuXG5cdHJlcXVpcmVDcmVkZW50aWFsOiB0cnVlLFxuXG5cdHByb2hpYml0TW92ZWQ6IHRydWUsXG5cblx0a2luZDogJ3dyaXRlOmFjY291bnQnLFxuXG5cdGVycm9yczoge1xuXHRcdG5vU3VjaENsaXA6IHtcblx0XHRcdG1lc3NhZ2U6ICdObyBzdWNoIGNsaXAuJyxcblx0XHRcdGNvZGU6ICdOT19TVUNIX0NMSVAnLFxuXHRcdFx0aWQ6ICdiODA1MjVjNi05N2Y3LTQ5ZDctYTQyZC1lYmNjZDQ5Y2ZkNTInLFxuXHRcdH0sXG5cblx0XHRub1N1Y2hOb3RlOiB7XG5cdFx0XHRtZXNzYWdlOiAnTm8gc3VjaCBub3RlLicsXG5cdFx0XHRjb2RlOiAnTk9fU1VDSF9OT1RFJyxcblx0XHRcdGlkOiAnYWZmMDE3ZGUtMTkwZS00MzRiLTg5M2UtMzNhOWZmNTA0OWQ4Jyxcblx0XHR9LFxuXHR9LFxufSBhcyBjb25zdDtcblxuZXhwb3J0IGNvbnN0IHBhcmFtRGVmID0ge1xuXHR0eXBlOiAnb2JqZWN0Jyxcblx0cHJvcGVydGllczoge1xuXHRcdGNsaXBJZDogeyB0eXBlOiAnc3RyaW5nJywgZm9ybWF0OiAnbWlzc2tleTppZCcgfSxcblx0XHRub3RlSWQ6IHsgdHlwZTogJ3N0cmluZycsIGZvcm1hdDogJ21pc3NrZXk6aWQnIH0sXG5cdH0sXG5cdHJlcXVpcmVkOiBbJ2NsaXBJZCcsICdub3RlSWQnXSxcbn0gYXMgY29uc3Q7XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBkZWZhdWx0IGNsYXNzIGV4dGVuZHMgRW5kcG9pbnQ8dHlwZW9mIG1ldGEsIHR5cGVvZiBwYXJhbURlZj4geyAvLyBlc2xpbnQtZGlzYWJsZS1saW5lIGltcG9ydC9uby1kZWZhdWx0LWV4cG9ydFxuXHRjb25zdHJ1Y3Rvcihcblx0XHRwcml2YXRlIGNsaXBTZXJ2aWNlOiBDbGlwU2VydmljZSxcblx0KSB7XG5cdFx0c3VwZXIobWV0YSwgcGFyYW1EZWYsIGFzeW5jIChwcywgbWUpID0+IHtcblx0XHRcdHRyeSB7XG5cdFx0XHRcdGF3YWl0IHRoaXMuY2xpcFNlcnZpY2UucmVtb3ZlTm90ZShtZSwgcHMuY2xpcElkLCBwcy5ub3RlSWQpO1xuXHRcdFx0fSBjYXRjaCAoZSkge1xuXHRcdFx0XHRpZiAoZSBpbnN0YW5jZW9mIENsaXBTZXJ2aWNlLk5vU3VjaENsaXBFcnJvcikge1xuXHRcdFx0XHRcdHRocm93IG5ldyBBcGlFcnJvcihtZXRhLmVycm9ycy5ub1N1Y2hDbGlwKTtcblx0XHRcdFx0fSBlbHNlIGlmIChlIGluc3RhbmNlb2YgQ2xpcFNlcnZpY2UuTm9TdWNoTm90ZUVycm9yKSB7XG5cdFx0XHRcdFx0dGhyb3cgbmV3IEFwaUVycm9yKG1ldGEuZXJyb3JzLm5vU3VjaE5vdGUpO1xuXHRcdFx0XHR9XG5cdFx0XHRcdHRocm93IGU7XG5cdFx0XHR9XG5cdFx0fSk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJJbmplY3RhYmxlIiwiRW5kcG9pbnQiLCJDbGlwU2VydmljZSIsIkFwaUVycm9yIiwibWV0YSIsInRhZ3MiLCJyZXF1aXJlQ3JlZGVudGlhbCIsInByb2hpYml0TW92ZWQiLCJraW5kIiwiZXJyb3JzIiwibm9TdWNoQ2xpcCIsIm1lc3NhZ2UiLCJjb2RlIiwiaWQiLCJub1N1Y2hOb3RlIiwicGFyYW1EZWYiLCJ0eXBlIiwicHJvcGVydGllcyIsImNsaXBJZCIsImZvcm1hdCIsIm5vdGVJZCIsInJlcXVpcmVkIiwiY2xpcFNlcnZpY2UiLCJwcyIsIm1lIiwicmVtb3ZlTm90ZSIsImUiLCJOb1N1Y2hDbGlwRXJyb3IiLCJOb1N1Y2hOb3RlRXJyb3IiXSwibWFwcGluZ3MiOiI7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQWlCQSxVQUFVLFFBQVEsaUJBQWlCO0FBQ3BELFNBQVNDLFFBQVEsUUFBUSx5QkFBZ0M7QUFDekQsU0FBU0MsV0FBVyxRQUFRLGtDQUF3QjtBQUNwRCxTQUFTQyxRQUFRLFFBQVEsaUJBQWlCO0FBRTFDLE9BQU8sTUFBTUMsT0FBTztJQUNuQkMsTUFBTTtRQUFDO1FBQVc7UUFBUztLQUFRO0lBRW5DQyxtQkFBbUI7SUFFbkJDLGVBQWU7SUFFZkMsTUFBTTtJQUVOQyxRQUFRO1FBQ1BDLFlBQVk7WUFDWEMsU0FBUztZQUNUQyxNQUFNO1lBQ05DLElBQUk7UUFDTDtRQUVBQyxZQUFZO1lBQ1hILFNBQVM7WUFDVEMsTUFBTTtZQUNOQyxJQUFJO1FBQ0w7SUFDRDtBQUNELEVBQVc7QUFFWCxPQUFPLE1BQU1FLFdBQVc7SUFDdkJDLE1BQU07SUFDTkMsWUFBWTtRQUNYQyxRQUFRO1lBQUVGLE1BQU07WUFBVUcsUUFBUTtRQUFhO1FBQy9DQyxRQUFRO1lBQUVKLE1BQU07WUFBVUcsUUFBUTtRQUFhO0lBQ2hEO0lBQ0FFLFVBQVU7UUFBQztRQUFVO0tBQVM7QUFDL0IsRUFBVztBQUdYLGVBQWUscUJBQWNwQjs7SUFDNUIsWUFDQyxBQUFRcUIsV0FBd0IsQ0FDL0I7UUFDRCxLQUFLLENBQUNsQixNQUFNVyxVQUFVLE9BQU9RLElBQUlDO1lBQ2hDLElBQUk7Z0JBQ0gsTUFBTSxJQUFJLENBQUNGLFdBQVcsQ0FBQ0csVUFBVSxDQUFDRCxJQUFJRCxHQUFHTCxNQUFNLEVBQUVLLEdBQUdILE1BQU07WUFDM0QsRUFBRSxPQUFPTSxHQUFHO2dCQUNYLElBQUlBLGFBQWF4QixZQUFZeUIsZUFBZSxFQUFFO29CQUM3QyxNQUFNLElBQUl4QixTQUFTQyxLQUFLSyxNQUFNLENBQUNDLFVBQVU7Z0JBQzFDLE9BQU8sSUFBSWdCLGFBQWF4QixZQUFZMEIsZUFBZSxFQUFFO29CQUNwRCxNQUFNLElBQUl6QixTQUFTQyxLQUFLSyxNQUFNLENBQUNLLFVBQVU7Z0JBQzFDO2dCQUNBLE1BQU1ZO1lBQ1A7UUFDRCxTQWJRSixjQUFBQTtJQWNUO0FBQ0QifQ==