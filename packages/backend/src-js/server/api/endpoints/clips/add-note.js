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
import ms from "ms";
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
    limit: {
        duration: ms('1hour'),
        max: 20
    },
    errors: {
        noSuchClip: {
            message: 'No such clip.',
            code: 'NO_SUCH_CLIP',
            id: 'd6e76cc0-a1b5-4c7c-a287-73fa9c716dcf'
        },
        noSuchNote: {
            message: 'No such note.',
            code: 'NO_SUCH_NOTE',
            id: 'fc8c0b49-c7a3-4664-a0a6-b418d386bb8b'
        },
        alreadyClipped: {
            message: 'The note has already been clipped.',
            code: 'ALREADY_CLIPPED',
            id: '734806c4-542c-463a-9311-15c512803965'
        },
        tooManyClipNotes: {
            message: 'You cannot add notes to the clip any more.',
            code: 'TOO_MANY_CLIP_NOTES',
            id: 'f0dba960-ff73-4615-8df4-d6ac5d9dc118'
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
                await this.clipService.addNote(me, ps.clipId, ps.noteId);
            } catch (e) {
                if (e instanceof ClipService.NoSuchClipError) {
                    throw new ApiError(meta.errors.noSuchClip);
                } else if (e instanceof ClipService.NoSuchNoteError) {
                    throw new ApiError(meta.errors.noSuchNote);
                } else if (e instanceof ClipService.AlreadyAddedError) {
                    throw new ApiError(meta.errors.alreadyClipped);
                } else if (e instanceof ClipService.TooManyClipNotesError) {
                    throw new ApiError(meta.errors.tooManyClipNotes);
                } else {
                    throw e;
                }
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

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9jbGlwcy9hZGQtbm90ZS50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0LCBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IG1zIGZyb20gJ21zJztcbmltcG9ydCB7IEVuZHBvaW50IH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL2VuZHBvaW50LWJhc2UuanMnO1xuaW1wb3J0IHsgQ2xpcFNlcnZpY2UgfSBmcm9tICdAL2NvcmUvQ2xpcFNlcnZpY2UuanMnO1xuaW1wb3J0IHsgQXBpRXJyb3IgfSBmcm9tICcuLi8uLi9lcnJvci5qcyc7XG5cbmV4cG9ydCBjb25zdCBtZXRhID0ge1xuXHR0YWdzOiBbJ2FjY291bnQnLCAnbm90ZXMnLCAnY2xpcHMnXSxcblxuXHRyZXF1aXJlQ3JlZGVudGlhbDogdHJ1ZSxcblxuXHRwcm9oaWJpdE1vdmVkOiB0cnVlLFxuXG5cdGtpbmQ6ICd3cml0ZTphY2NvdW50JyxcblxuXHRsaW1pdDoge1xuXHRcdGR1cmF0aW9uOiBtcygnMWhvdXInKSxcblx0XHRtYXg6IDIwLFxuXHR9LFxuXG5cdGVycm9yczoge1xuXHRcdG5vU3VjaENsaXA6IHtcblx0XHRcdG1lc3NhZ2U6ICdObyBzdWNoIGNsaXAuJyxcblx0XHRcdGNvZGU6ICdOT19TVUNIX0NMSVAnLFxuXHRcdFx0aWQ6ICdkNmU3NmNjMC1hMWI1LTRjN2MtYTI4Ny03M2ZhOWM3MTZkY2YnLFxuXHRcdH0sXG5cblx0XHRub1N1Y2hOb3RlOiB7XG5cdFx0XHRtZXNzYWdlOiAnTm8gc3VjaCBub3RlLicsXG5cdFx0XHRjb2RlOiAnTk9fU1VDSF9OT1RFJyxcblx0XHRcdGlkOiAnZmM4YzBiNDktYzdhMy00NjY0LWEwYTYtYjQxOGQzODZiYjhiJyxcblx0XHR9LFxuXG5cdFx0YWxyZWFkeUNsaXBwZWQ6IHtcblx0XHRcdG1lc3NhZ2U6ICdUaGUgbm90ZSBoYXMgYWxyZWFkeSBiZWVuIGNsaXBwZWQuJyxcblx0XHRcdGNvZGU6ICdBTFJFQURZX0NMSVBQRUQnLFxuXHRcdFx0aWQ6ICc3MzQ4MDZjNC01NDJjLTQ2M2EtOTMxMS0xNWM1MTI4MDM5NjUnLFxuXHRcdH0sXG5cblx0XHR0b29NYW55Q2xpcE5vdGVzOiB7XG5cdFx0XHRtZXNzYWdlOiAnWW91IGNhbm5vdCBhZGQgbm90ZXMgdG8gdGhlIGNsaXAgYW55IG1vcmUuJyxcblx0XHRcdGNvZGU6ICdUT09fTUFOWV9DTElQX05PVEVTJyxcblx0XHRcdGlkOiAnZjBkYmE5NjAtZmY3My00NjE1LThkZjQtZDZhYzVkOWRjMTE4Jyxcblx0XHR9LFxuXHR9LFxufSBhcyBjb25zdDtcblxuZXhwb3J0IGNvbnN0IHBhcmFtRGVmID0ge1xuXHR0eXBlOiAnb2JqZWN0Jyxcblx0cHJvcGVydGllczoge1xuXHRcdGNsaXBJZDogeyB0eXBlOiAnc3RyaW5nJywgZm9ybWF0OiAnbWlzc2tleTppZCcgfSxcblx0XHRub3RlSWQ6IHsgdHlwZTogJ3N0cmluZycsIGZvcm1hdDogJ21pc3NrZXk6aWQnIH0sXG5cdH0sXG5cdHJlcXVpcmVkOiBbJ2NsaXBJZCcsICdub3RlSWQnXSxcbn0gYXMgY29uc3Q7XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBkZWZhdWx0IGNsYXNzIGV4dGVuZHMgRW5kcG9pbnQ8dHlwZW9mIG1ldGEsIHR5cGVvZiBwYXJhbURlZj4geyAvLyBlc2xpbnQtZGlzYWJsZS1saW5lIGltcG9ydC9uby1kZWZhdWx0LWV4cG9ydFxuXHRjb25zdHJ1Y3Rvcihcblx0XHRwcml2YXRlIGNsaXBTZXJ2aWNlOiBDbGlwU2VydmljZSxcblx0KSB7XG5cdFx0c3VwZXIobWV0YSwgcGFyYW1EZWYsIGFzeW5jIChwcywgbWUpID0+IHtcblx0XHRcdHRyeSB7XG5cdFx0XHRcdGF3YWl0IHRoaXMuY2xpcFNlcnZpY2UuYWRkTm90ZShtZSwgcHMuY2xpcElkLCBwcy5ub3RlSWQpO1xuXHRcdFx0fSBjYXRjaCAoZSkge1xuXHRcdFx0XHRpZiAoZSBpbnN0YW5jZW9mIENsaXBTZXJ2aWNlLk5vU3VjaENsaXBFcnJvcikge1xuXHRcdFx0XHRcdHRocm93IG5ldyBBcGlFcnJvcihtZXRhLmVycm9ycy5ub1N1Y2hDbGlwKTtcblx0XHRcdFx0fSBlbHNlIGlmIChlIGluc3RhbmNlb2YgQ2xpcFNlcnZpY2UuTm9TdWNoTm90ZUVycm9yKSB7XG5cdFx0XHRcdFx0dGhyb3cgbmV3IEFwaUVycm9yKG1ldGEuZXJyb3JzLm5vU3VjaE5vdGUpO1xuXHRcdFx0XHR9IGVsc2UgaWYgKGUgaW5zdGFuY2VvZiBDbGlwU2VydmljZS5BbHJlYWR5QWRkZWRFcnJvcikge1xuXHRcdFx0XHRcdHRocm93IG5ldyBBcGlFcnJvcihtZXRhLmVycm9ycy5hbHJlYWR5Q2xpcHBlZCk7XG5cdFx0XHRcdH0gZWxzZSBpZiAoZSBpbnN0YW5jZW9mIENsaXBTZXJ2aWNlLlRvb01hbnlDbGlwTm90ZXNFcnJvcikge1xuXHRcdFx0XHRcdHRocm93IG5ldyBBcGlFcnJvcihtZXRhLmVycm9ycy50b29NYW55Q2xpcE5vdGVzKTtcblx0XHRcdFx0fSBlbHNlIHtcblx0XHRcdFx0XHR0aHJvdyBlO1xuXHRcdFx0XHR9XG5cdFx0XHR9XG5cdFx0fSk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJJbmplY3RhYmxlIiwibXMiLCJFbmRwb2ludCIsIkNsaXBTZXJ2aWNlIiwiQXBpRXJyb3IiLCJtZXRhIiwidGFncyIsInJlcXVpcmVDcmVkZW50aWFsIiwicHJvaGliaXRNb3ZlZCIsImtpbmQiLCJsaW1pdCIsImR1cmF0aW9uIiwibWF4IiwiZXJyb3JzIiwibm9TdWNoQ2xpcCIsIm1lc3NhZ2UiLCJjb2RlIiwiaWQiLCJub1N1Y2hOb3RlIiwiYWxyZWFkeUNsaXBwZWQiLCJ0b29NYW55Q2xpcE5vdGVzIiwicGFyYW1EZWYiLCJ0eXBlIiwicHJvcGVydGllcyIsImNsaXBJZCIsImZvcm1hdCIsIm5vdGVJZCIsInJlcXVpcmVkIiwiY2xpcFNlcnZpY2UiLCJwcyIsIm1lIiwiYWRkTm90ZSIsImUiLCJOb1N1Y2hDbGlwRXJyb3IiLCJOb1N1Y2hOb3RlRXJyb3IiLCJBbHJlYWR5QWRkZWRFcnJvciIsIlRvb01hbnlDbGlwTm90ZXNFcnJvciJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBaUJBLFVBQVUsUUFBUSxpQkFBaUI7QUFDcEQsT0FBT0MsUUFBUSxLQUFLO0FBQ3BCLFNBQVNDLFFBQVEsUUFBUSx5QkFBZ0M7QUFDekQsU0FBU0MsV0FBVyxRQUFRLGtDQUF3QjtBQUNwRCxTQUFTQyxRQUFRLFFBQVEsaUJBQWlCO0FBRTFDLE9BQU8sTUFBTUMsT0FBTztJQUNuQkMsTUFBTTtRQUFDO1FBQVc7UUFBUztLQUFRO0lBRW5DQyxtQkFBbUI7SUFFbkJDLGVBQWU7SUFFZkMsTUFBTTtJQUVOQyxPQUFPO1FBQ05DLFVBQVVWLEdBQUc7UUFDYlcsS0FBSztJQUNOO0lBRUFDLFFBQVE7UUFDUEMsWUFBWTtZQUNYQyxTQUFTO1lBQ1RDLE1BQU07WUFDTkMsSUFBSTtRQUNMO1FBRUFDLFlBQVk7WUFDWEgsU0FBUztZQUNUQyxNQUFNO1lBQ05DLElBQUk7UUFDTDtRQUVBRSxnQkFBZ0I7WUFDZkosU0FBUztZQUNUQyxNQUFNO1lBQ05DLElBQUk7UUFDTDtRQUVBRyxrQkFBa0I7WUFDakJMLFNBQVM7WUFDVEMsTUFBTTtZQUNOQyxJQUFJO1FBQ0w7SUFDRDtBQUNELEVBQVc7QUFFWCxPQUFPLE1BQU1JLFdBQVc7SUFDdkJDLE1BQU07SUFDTkMsWUFBWTtRQUNYQyxRQUFRO1lBQUVGLE1BQU07WUFBVUcsUUFBUTtRQUFhO1FBQy9DQyxRQUFRO1lBQUVKLE1BQU07WUFBVUcsUUFBUTtRQUFhO0lBQ2hEO0lBQ0FFLFVBQVU7UUFBQztRQUFVO0tBQVM7QUFDL0IsRUFBVztBQUdYLGVBQWUscUJBQWN6Qjs7SUFDNUIsWUFDQyxBQUFRMEIsV0FBd0IsQ0FDL0I7UUFDRCxLQUFLLENBQUN2QixNQUFNZ0IsVUFBVSxPQUFPUSxJQUFJQztZQUNoQyxJQUFJO2dCQUNILE1BQU0sSUFBSSxDQUFDRixXQUFXLENBQUNHLE9BQU8sQ0FBQ0QsSUFBSUQsR0FBR0wsTUFBTSxFQUFFSyxHQUFHSCxNQUFNO1lBQ3hELEVBQUUsT0FBT00sR0FBRztnQkFDWCxJQUFJQSxhQUFhN0IsWUFBWThCLGVBQWUsRUFBRTtvQkFDN0MsTUFBTSxJQUFJN0IsU0FBU0MsS0FBS1EsTUFBTSxDQUFDQyxVQUFVO2dCQUMxQyxPQUFPLElBQUlrQixhQUFhN0IsWUFBWStCLGVBQWUsRUFBRTtvQkFDcEQsTUFBTSxJQUFJOUIsU0FBU0MsS0FBS1EsTUFBTSxDQUFDSyxVQUFVO2dCQUMxQyxPQUFPLElBQUljLGFBQWE3QixZQUFZZ0MsaUJBQWlCLEVBQUU7b0JBQ3RELE1BQU0sSUFBSS9CLFNBQVNDLEtBQUtRLE1BQU0sQ0FBQ00sY0FBYztnQkFDOUMsT0FBTyxJQUFJYSxhQUFhN0IsWUFBWWlDLHFCQUFxQixFQUFFO29CQUMxRCxNQUFNLElBQUloQyxTQUFTQyxLQUFLUSxNQUFNLENBQUNPLGdCQUFnQjtnQkFDaEQsT0FBTztvQkFDTixNQUFNWTtnQkFDUDtZQUNEO1FBQ0QsU0FsQlFKLGNBQUFBO0lBbUJUO0FBQ0QifQ==