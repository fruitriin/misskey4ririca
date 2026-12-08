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
import { GetterService } from "../../../GetterService.js";
import { ReactionService } from "../../../../../core/ReactionService.js";
import { ApiError } from "../../../error.js";
export const meta = {
    tags: [
        'reactions',
        'notes'
    ],
    requireCredential: true,
    prohibitMoved: true,
    kind: 'write:reactions',
    errors: {
        noSuchNote: {
            message: 'No such note.',
            code: 'NO_SUCH_NOTE',
            id: '033d0620-5bfe-4027-965d-980b0c85a3ea'
        },
        alreadyReacted: {
            message: 'You are already reacting to that note.',
            code: 'ALREADY_REACTED',
            id: '71efcf98-86d6-4e2b-b2ad-9d032369366b'
        },
        youHaveBeenBlocked: {
            message: 'You cannot react this note because you have been blocked by this user.',
            code: 'YOU_HAVE_BEEN_BLOCKED',
            id: '20ef5475-9f38-4e4c-bd33-de6d979498ec'
        },
        cannotReactToRenote: {
            message: 'You cannot react to Renote.',
            code: 'CANNOT_REACT_TO_RENOTE',
            id: 'eaccdc08-ddef-43fe-908f-d108faad57f5'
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
        reaction: {
            type: 'string'
        }
    },
    required: [
        'noteId',
        'reaction'
    ]
};
export default class _class extends Endpoint {
    getterService;
    reactionService;
    constructor(getterService, reactionService){
        super(meta, paramDef, async (ps, me)=>{
            const note = await this.getterService.getNote(ps.noteId).catch((err)=>{
                if (err.id === '9725d0ce-ba28-4dde-95a7-2cbb2c15de24') throw new ApiError(meta.errors.noSuchNote);
                throw err;
            });
            await this.reactionService.create(me, note, ps.reaction).catch((err)=>{
                if (err.id === '51c42bb4-931a-456b-bff7-e5a8a70dd298') throw new ApiError(meta.errors.alreadyReacted);
                if (err.id === 'e70412a4-7197-4726-8e74-f3e0deb92aa7') throw new ApiError(meta.errors.youHaveBeenBlocked);
                if (err.id === '12c35529-3c79-4327-b1cc-e2cf63a71925') throw new ApiError(meta.errors.cannotReactToRenote);
                throw err;
            });
            return;
        }), this.getterService = getterService, this.reactionService = reactionService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof GetterService === "undefined" ? Object : GetterService,
        typeof ReactionService === "undefined" ? Object : ReactionService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9ub3Rlcy9yZWFjdGlvbnMvY3JlYXRlLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHsgRW5kcG9pbnQgfSBmcm9tICdAL3NlcnZlci9hcGkvZW5kcG9pbnQtYmFzZS5qcyc7XG5pbXBvcnQgeyBHZXR0ZXJTZXJ2aWNlIH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL0dldHRlclNlcnZpY2UuanMnO1xuaW1wb3J0IHsgUmVhY3Rpb25TZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL1JlYWN0aW9uU2VydmljZS5qcyc7XG5pbXBvcnQgeyBBcGlFcnJvciB9IGZyb20gJy4uLy4uLy4uL2Vycm9yLmpzJztcblxuZXhwb3J0IGNvbnN0IG1ldGEgPSB7XG5cdHRhZ3M6IFsncmVhY3Rpb25zJywgJ25vdGVzJ10sXG5cblx0cmVxdWlyZUNyZWRlbnRpYWw6IHRydWUsXG5cblx0cHJvaGliaXRNb3ZlZDogdHJ1ZSxcblxuXHRraW5kOiAnd3JpdGU6cmVhY3Rpb25zJyxcblxuXHRlcnJvcnM6IHtcblx0XHRub1N1Y2hOb3RlOiB7XG5cdFx0XHRtZXNzYWdlOiAnTm8gc3VjaCBub3RlLicsXG5cdFx0XHRjb2RlOiAnTk9fU1VDSF9OT1RFJyxcblx0XHRcdGlkOiAnMDMzZDA2MjAtNWJmZS00MDI3LTk2NWQtOTgwYjBjODVhM2VhJyxcblx0XHR9LFxuXG5cdFx0YWxyZWFkeVJlYWN0ZWQ6IHtcblx0XHRcdG1lc3NhZ2U6ICdZb3UgYXJlIGFscmVhZHkgcmVhY3RpbmcgdG8gdGhhdCBub3RlLicsXG5cdFx0XHRjb2RlOiAnQUxSRUFEWV9SRUFDVEVEJyxcblx0XHRcdGlkOiAnNzFlZmNmOTgtODZkNi00ZTJiLWIyYWQtOWQwMzIzNjkzNjZiJyxcblx0XHR9LFxuXG5cdFx0eW91SGF2ZUJlZW5CbG9ja2VkOiB7XG5cdFx0XHRtZXNzYWdlOiAnWW91IGNhbm5vdCByZWFjdCB0aGlzIG5vdGUgYmVjYXVzZSB5b3UgaGF2ZSBiZWVuIGJsb2NrZWQgYnkgdGhpcyB1c2VyLicsXG5cdFx0XHRjb2RlOiAnWU9VX0hBVkVfQkVFTl9CTE9DS0VEJyxcblx0XHRcdGlkOiAnMjBlZjU0NzUtOWYzOC00ZTRjLWJkMzMtZGU2ZDk3OTQ5OGVjJyxcblx0XHR9LFxuXG5cdFx0Y2Fubm90UmVhY3RUb1Jlbm90ZToge1xuXHRcdFx0bWVzc2FnZTogJ1lvdSBjYW5ub3QgcmVhY3QgdG8gUmVub3RlLicsXG5cdFx0XHRjb2RlOiAnQ0FOTk9UX1JFQUNUX1RPX1JFTk9URScsXG5cdFx0XHRpZDogJ2VhY2NkYzA4LWRkZWYtNDNmZS05MDhmLWQxMDhmYWFkNTdmNScsXG5cdFx0fSxcblx0fSxcbn0gYXMgY29uc3Q7XG5cbmV4cG9ydCBjb25zdCBwYXJhbURlZiA9IHtcblx0dHlwZTogJ29iamVjdCcsXG5cdHByb3BlcnRpZXM6IHtcblx0XHRub3RlSWQ6IHsgdHlwZTogJ3N0cmluZycsIGZvcm1hdDogJ21pc3NrZXk6aWQnIH0sXG5cdFx0cmVhY3Rpb246IHsgdHlwZTogJ3N0cmluZycgfSxcblx0fSxcblx0cmVxdWlyZWQ6IFsnbm90ZUlkJywgJ3JlYWN0aW9uJ10sXG59IGFzIGNvbnN0O1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgZGVmYXVsdCBjbGFzcyBleHRlbmRzIEVuZHBvaW50PHR5cGVvZiBtZXRhLCB0eXBlb2YgcGFyYW1EZWY+IHsgLy8gZXNsaW50LWRpc2FibGUtbGluZSBpbXBvcnQvbm8tZGVmYXVsdC1leHBvcnRcblx0Y29uc3RydWN0b3IoXG5cdFx0cHJpdmF0ZSBnZXR0ZXJTZXJ2aWNlOiBHZXR0ZXJTZXJ2aWNlLFxuXHRcdHByaXZhdGUgcmVhY3Rpb25TZXJ2aWNlOiBSZWFjdGlvblNlcnZpY2UsXG5cdCkge1xuXHRcdHN1cGVyKG1ldGEsIHBhcmFtRGVmLCBhc3luYyAocHMsIG1lKSA9PiB7XG5cdFx0XHRjb25zdCBub3RlID0gYXdhaXQgdGhpcy5nZXR0ZXJTZXJ2aWNlLmdldE5vdGUocHMubm90ZUlkKS5jYXRjaChlcnIgPT4ge1xuXHRcdFx0XHRpZiAoZXJyLmlkID09PSAnOTcyNWQwY2UtYmEyOC00ZGRlLTk1YTctMmNiYjJjMTVkZTI0JykgdGhyb3cgbmV3IEFwaUVycm9yKG1ldGEuZXJyb3JzLm5vU3VjaE5vdGUpO1xuXHRcdFx0XHR0aHJvdyBlcnI7XG5cdFx0XHR9KTtcblx0XHRcdGF3YWl0IHRoaXMucmVhY3Rpb25TZXJ2aWNlLmNyZWF0ZShtZSwgbm90ZSwgcHMucmVhY3Rpb24pLmNhdGNoKGVyciA9PiB7XG5cdFx0XHRcdGlmIChlcnIuaWQgPT09ICc1MWM0MmJiNC05MzFhLTQ1NmItYmZmNy1lNWE4YTcwZGQyOTgnKSB0aHJvdyBuZXcgQXBpRXJyb3IobWV0YS5lcnJvcnMuYWxyZWFkeVJlYWN0ZWQpO1xuXHRcdFx0XHRpZiAoZXJyLmlkID09PSAnZTcwNDEyYTQtNzE5Ny00NzI2LThlNzQtZjNlMGRlYjkyYWE3JykgdGhyb3cgbmV3IEFwaUVycm9yKG1ldGEuZXJyb3JzLnlvdUhhdmVCZWVuQmxvY2tlZCk7XG5cdFx0XHRcdGlmIChlcnIuaWQgPT09ICcxMmMzNTUyOS0zYzc5LTQzMjctYjFjYy1lMmNmNjNhNzE5MjUnKSB0aHJvdyBuZXcgQXBpRXJyb3IobWV0YS5lcnJvcnMuY2Fubm90UmVhY3RUb1Jlbm90ZSk7XG5cdFx0XHRcdHRocm93IGVycjtcblx0XHRcdH0pO1xuXHRcdFx0cmV0dXJuO1xuXHRcdH0pO1xuXHR9XG59XG4iXSwibmFtZXMiOlsiSW5qZWN0YWJsZSIsIkVuZHBvaW50IiwiR2V0dGVyU2VydmljZSIsIlJlYWN0aW9uU2VydmljZSIsIkFwaUVycm9yIiwibWV0YSIsInRhZ3MiLCJyZXF1aXJlQ3JlZGVudGlhbCIsInByb2hpYml0TW92ZWQiLCJraW5kIiwiZXJyb3JzIiwibm9TdWNoTm90ZSIsIm1lc3NhZ2UiLCJjb2RlIiwiaWQiLCJhbHJlYWR5UmVhY3RlZCIsInlvdUhhdmVCZWVuQmxvY2tlZCIsImNhbm5vdFJlYWN0VG9SZW5vdGUiLCJwYXJhbURlZiIsInR5cGUiLCJwcm9wZXJ0aWVzIiwibm90ZUlkIiwiZm9ybWF0IiwicmVhY3Rpb24iLCJyZXF1aXJlZCIsImdldHRlclNlcnZpY2UiLCJyZWFjdGlvblNlcnZpY2UiLCJwcyIsIm1lIiwibm90ZSIsImdldE5vdGUiLCJjYXRjaCIsImVyciIsImNyZWF0ZSJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBU0EsVUFBVSxRQUFRLGlCQUFpQjtBQUM1QyxTQUFTQyxRQUFRLFFBQVEsNEJBQWdDO0FBQ3pELFNBQVNDLGFBQWEsUUFBUSw0QkFBZ0M7QUFDOUQsU0FBU0MsZUFBZSxRQUFRLHlDQUE0QjtBQUM1RCxTQUFTQyxRQUFRLFFBQVEsb0JBQW9CO0FBRTdDLE9BQU8sTUFBTUMsT0FBTztJQUNuQkMsTUFBTTtRQUFDO1FBQWE7S0FBUTtJQUU1QkMsbUJBQW1CO0lBRW5CQyxlQUFlO0lBRWZDLE1BQU07SUFFTkMsUUFBUTtRQUNQQyxZQUFZO1lBQ1hDLFNBQVM7WUFDVEMsTUFBTTtZQUNOQyxJQUFJO1FBQ0w7UUFFQUMsZ0JBQWdCO1lBQ2ZILFNBQVM7WUFDVEMsTUFBTTtZQUNOQyxJQUFJO1FBQ0w7UUFFQUUsb0JBQW9CO1lBQ25CSixTQUFTO1lBQ1RDLE1BQU07WUFDTkMsSUFBSTtRQUNMO1FBRUFHLHFCQUFxQjtZQUNwQkwsU0FBUztZQUNUQyxNQUFNO1lBQ05DLElBQUk7UUFDTDtJQUNEO0FBQ0QsRUFBVztBQUVYLE9BQU8sTUFBTUksV0FBVztJQUN2QkMsTUFBTTtJQUNOQyxZQUFZO1FBQ1hDLFFBQVE7WUFBRUYsTUFBTTtZQUFVRyxRQUFRO1FBQWE7UUFDL0NDLFVBQVU7WUFBRUosTUFBTTtRQUFTO0lBQzVCO0lBQ0FLLFVBQVU7UUFBQztRQUFVO0tBQVc7QUFDakMsRUFBVztBQUdYLGVBQWUscUJBQWN2Qjs7O0lBQzVCLFlBQ0MsQUFBUXdCLGFBQTRCLEVBQ3BDLEFBQVFDLGVBQWdDLENBQ3ZDO1FBQ0QsS0FBSyxDQUFDckIsTUFBTWEsVUFBVSxPQUFPUyxJQUFJQztZQUNoQyxNQUFNQyxPQUFPLE1BQU0sSUFBSSxDQUFDSixhQUFhLENBQUNLLE9BQU8sQ0FBQ0gsR0FBR04sTUFBTSxFQUFFVSxLQUFLLENBQUNDLENBQUFBO2dCQUM5RCxJQUFJQSxJQUFJbEIsRUFBRSxLQUFLLHdDQUF3QyxNQUFNLElBQUlWLFNBQVNDLEtBQUtLLE1BQU0sQ0FBQ0MsVUFBVTtnQkFDaEcsTUFBTXFCO1lBQ1A7WUFDQSxNQUFNLElBQUksQ0FBQ04sZUFBZSxDQUFDTyxNQUFNLENBQUNMLElBQUlDLE1BQU1GLEdBQUdKLFFBQVEsRUFBRVEsS0FBSyxDQUFDQyxDQUFBQTtnQkFDOUQsSUFBSUEsSUFBSWxCLEVBQUUsS0FBSyx3Q0FBd0MsTUFBTSxJQUFJVixTQUFTQyxLQUFLSyxNQUFNLENBQUNLLGNBQWM7Z0JBQ3BHLElBQUlpQixJQUFJbEIsRUFBRSxLQUFLLHdDQUF3QyxNQUFNLElBQUlWLFNBQVNDLEtBQUtLLE1BQU0sQ0FBQ00sa0JBQWtCO2dCQUN4RyxJQUFJZ0IsSUFBSWxCLEVBQUUsS0FBSyx3Q0FBd0MsTUFBTSxJQUFJVixTQUFTQyxLQUFLSyxNQUFNLENBQUNPLG1CQUFtQjtnQkFDekcsTUFBTWU7WUFDUDtZQUNBO1FBQ0QsU0FmUVAsZ0JBQUFBLG9CQUNBQyxrQkFBQUE7SUFlVDtBQUNEIn0=