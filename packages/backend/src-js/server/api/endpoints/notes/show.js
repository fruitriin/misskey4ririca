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
import { GetterService } from "../../GetterService.js";
import { DI } from "../../../../di-symbols.js";
import { MiMeta } from "../../../../models/Meta.js";
import { ApiError } from "../../error.js";
export const meta = {
    tags: [
        'notes'
    ],
    requireCredential: false,
    res: {
        type: 'object',
        optional: false,
        nullable: false,
        ref: 'Note'
    },
    errors: {
        noSuchNote: {
            message: 'No such note.',
            code: 'NO_SUCH_NOTE',
            id: '24fcbfc6-2e37-42b6-8388-c29b3861a08d'
        },
        contentRestrictedByUser: {
            message: 'Content restricted by user. Please sign in to view.',
            code: 'CONTENT_RESTRICTED_BY_USER',
            id: 'fbcc002d-37d9-4944-a6b0-d9e29f2d33ab'
        },
        contentRestrictedByServer: {
            message: 'Content restricted by server settings. Please sign in to view.',
            code: 'CONTENT_RESTRICTED_BY_SERVER',
            id: '145f88d2-b03d-4087-8143-a78928883c4b'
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
    serverSettings;
    noteEntityService;
    getterService;
    constructor(serverSettings, noteEntityService, getterService){
        super(meta, paramDef, async (ps, me)=>{
            const note = await this.getterService.getNoteWithRelations(ps.noteId).catch((err)=>{
                if (err.id === '9725d0ce-ba28-4dde-95a7-2cbb2c15de24') throw new ApiError(meta.errors.noSuchNote);
                throw err;
            });
            if (note.user.requireSigninToViewContents && me == null) {
                throw new ApiError(meta.errors.contentRestrictedByUser);
            }
            if (this.serverSettings.ugcVisibilityForVisitor === 'none' && me == null) {
                throw new ApiError(meta.errors.contentRestrictedByServer);
            }
            if (this.serverSettings.ugcVisibilityForVisitor === 'local' && note.userHost != null && me == null) {
                throw new ApiError(meta.errors.contentRestrictedByServer);
            }
            return await this.noteEntityService.pack(note, me, {
                detail: true
            });
        }), this.serverSettings = serverSettings, this.noteEntityService = noteEntityService, this.getterService = getterService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.meta)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiMeta === "undefined" ? Object : MiMeta,
        typeof NoteEntityService === "undefined" ? Object : NoteEntityService,
        typeof GetterService === "undefined" ? Object : GetterService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9ub3Rlcy9zaG93LnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBJbmplY3QsIEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgeyBFbmRwb2ludCB9IGZyb20gJ0Avc2VydmVyL2FwaS9lbmRwb2ludC1iYXNlLmpzJztcbmltcG9ydCB7IE5vdGVFbnRpdHlTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL2VudGl0aWVzL05vdGVFbnRpdHlTZXJ2aWNlLmpzJztcbmltcG9ydCB7IEdldHRlclNlcnZpY2UgfSBmcm9tICdAL3NlcnZlci9hcGkvR2V0dGVyU2VydmljZS5qcyc7XG5pbXBvcnQgeyBESSB9IGZyb20gJ0AvZGktc3ltYm9scy5qcyc7XG5pbXBvcnQgeyBNaU1ldGEgfSBmcm9tICdAL21vZGVscy9NZXRhLmpzJztcbmltcG9ydCB7IEFwaUVycm9yIH0gZnJvbSAnLi4vLi4vZXJyb3IuanMnO1xuXG5leHBvcnQgY29uc3QgbWV0YSA9IHtcblx0dGFnczogWydub3RlcyddLFxuXG5cdHJlcXVpcmVDcmVkZW50aWFsOiBmYWxzZSxcblxuXHRyZXM6IHtcblx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRyZWY6ICdOb3RlJyxcblx0fSxcblxuXHRlcnJvcnM6IHtcblx0XHRub1N1Y2hOb3RlOiB7XG5cdFx0XHRtZXNzYWdlOiAnTm8gc3VjaCBub3RlLicsXG5cdFx0XHRjb2RlOiAnTk9fU1VDSF9OT1RFJyxcblx0XHRcdGlkOiAnMjRmY2JmYzYtMmUzNy00MmI2LTgzODgtYzI5YjM4NjFhMDhkJyxcblx0XHR9LFxuXG5cdFx0Y29udGVudFJlc3RyaWN0ZWRCeVVzZXI6IHtcblx0XHRcdG1lc3NhZ2U6ICdDb250ZW50IHJlc3RyaWN0ZWQgYnkgdXNlci4gUGxlYXNlIHNpZ24gaW4gdG8gdmlldy4nLFxuXHRcdFx0Y29kZTogJ0NPTlRFTlRfUkVTVFJJQ1RFRF9CWV9VU0VSJyxcblx0XHRcdGlkOiAnZmJjYzAwMmQtMzdkOS00OTQ0LWE2YjAtZDllMjlmMmQzM2FiJyxcblx0XHR9LFxuXG5cdFx0Y29udGVudFJlc3RyaWN0ZWRCeVNlcnZlcjoge1xuXHRcdFx0bWVzc2FnZTogJ0NvbnRlbnQgcmVzdHJpY3RlZCBieSBzZXJ2ZXIgc2V0dGluZ3MuIFBsZWFzZSBzaWduIGluIHRvIHZpZXcuJyxcblx0XHRcdGNvZGU6ICdDT05URU5UX1JFU1RSSUNURURfQllfU0VSVkVSJyxcblx0XHRcdGlkOiAnMTQ1Zjg4ZDItYjAzZC00MDg3LTgxNDMtYTc4OTI4ODgzYzRiJyxcblx0XHR9LFxuXHR9LFxufSBhcyBjb25zdDtcblxuZXhwb3J0IGNvbnN0IHBhcmFtRGVmID0ge1xuXHR0eXBlOiAnb2JqZWN0Jyxcblx0cHJvcGVydGllczoge1xuXHRcdG5vdGVJZDogeyB0eXBlOiAnc3RyaW5nJywgZm9ybWF0OiAnbWlzc2tleTppZCcgfSxcblx0fSxcblx0cmVxdWlyZWQ6IFsnbm90ZUlkJ10sXG59IGFzIGNvbnN0O1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgZGVmYXVsdCBjbGFzcyBleHRlbmRzIEVuZHBvaW50PHR5cGVvZiBtZXRhLCB0eXBlb2YgcGFyYW1EZWY+IHsgLy8gZXNsaW50LWRpc2FibGUtbGluZSBpbXBvcnQvbm8tZGVmYXVsdC1leHBvcnRcblx0Y29uc3RydWN0b3IoXG5cdFx0QEluamVjdChESS5tZXRhKVxuXHRcdHByaXZhdGUgc2VydmVyU2V0dGluZ3M6IE1pTWV0YSxcblxuXHRcdHByaXZhdGUgbm90ZUVudGl0eVNlcnZpY2U6IE5vdGVFbnRpdHlTZXJ2aWNlLFxuXHRcdHByaXZhdGUgZ2V0dGVyU2VydmljZTogR2V0dGVyU2VydmljZSxcblx0KSB7XG5cdFx0c3VwZXIobWV0YSwgcGFyYW1EZWYsIGFzeW5jIChwcywgbWUpID0+IHtcblx0XHRcdGNvbnN0IG5vdGUgPSBhd2FpdCB0aGlzLmdldHRlclNlcnZpY2UuZ2V0Tm90ZVdpdGhSZWxhdGlvbnMocHMubm90ZUlkKS5jYXRjaChlcnIgPT4ge1xuXHRcdFx0XHRpZiAoZXJyLmlkID09PSAnOTcyNWQwY2UtYmEyOC00ZGRlLTk1YTctMmNiYjJjMTVkZTI0JykgdGhyb3cgbmV3IEFwaUVycm9yKG1ldGEuZXJyb3JzLm5vU3VjaE5vdGUpO1xuXHRcdFx0XHR0aHJvdyBlcnI7XG5cdFx0XHR9KTtcblxuXHRcdFx0aWYgKG5vdGUudXNlciEucmVxdWlyZVNpZ25pblRvVmlld0NvbnRlbnRzICYmIG1lID09IG51bGwpIHtcblx0XHRcdFx0dGhyb3cgbmV3IEFwaUVycm9yKG1ldGEuZXJyb3JzLmNvbnRlbnRSZXN0cmljdGVkQnlVc2VyKTtcblx0XHRcdH1cblxuXHRcdFx0aWYgKHRoaXMuc2VydmVyU2V0dGluZ3MudWdjVmlzaWJpbGl0eUZvclZpc2l0b3IgPT09ICdub25lJyAmJiBtZSA9PSBudWxsKSB7XG5cdFx0XHRcdHRocm93IG5ldyBBcGlFcnJvcihtZXRhLmVycm9ycy5jb250ZW50UmVzdHJpY3RlZEJ5U2VydmVyKTtcblx0XHRcdH1cblxuXHRcdFx0aWYgKHRoaXMuc2VydmVyU2V0dGluZ3MudWdjVmlzaWJpbGl0eUZvclZpc2l0b3IgPT09ICdsb2NhbCcgJiYgbm90ZS51c2VySG9zdCAhPSBudWxsICYmIG1lID09IG51bGwpIHtcblx0XHRcdFx0dGhyb3cgbmV3IEFwaUVycm9yKG1ldGEuZXJyb3JzLmNvbnRlbnRSZXN0cmljdGVkQnlTZXJ2ZXIpO1xuXHRcdFx0fVxuXG5cdFx0XHRyZXR1cm4gYXdhaXQgdGhpcy5ub3RlRW50aXR5U2VydmljZS5wYWNrKG5vdGUsIG1lLCB7XG5cdFx0XHRcdGRldGFpbDogdHJ1ZSxcblx0XHRcdH0pO1xuXHRcdH0pO1xuXHR9XG59XG4iXSwibmFtZXMiOlsiSW5qZWN0IiwiSW5qZWN0YWJsZSIsIkVuZHBvaW50IiwiTm90ZUVudGl0eVNlcnZpY2UiLCJHZXR0ZXJTZXJ2aWNlIiwiREkiLCJNaU1ldGEiLCJBcGlFcnJvciIsIm1ldGEiLCJ0YWdzIiwicmVxdWlyZUNyZWRlbnRpYWwiLCJyZXMiLCJ0eXBlIiwib3B0aW9uYWwiLCJudWxsYWJsZSIsInJlZiIsImVycm9ycyIsIm5vU3VjaE5vdGUiLCJtZXNzYWdlIiwiY29kZSIsImlkIiwiY29udGVudFJlc3RyaWN0ZWRCeVVzZXIiLCJjb250ZW50UmVzdHJpY3RlZEJ5U2VydmVyIiwicGFyYW1EZWYiLCJwcm9wZXJ0aWVzIiwibm90ZUlkIiwiZm9ybWF0IiwicmVxdWlyZWQiLCJzZXJ2ZXJTZXR0aW5ncyIsIm5vdGVFbnRpdHlTZXJ2aWNlIiwiZ2V0dGVyU2VydmljZSIsInBzIiwibWUiLCJub3RlIiwiZ2V0Tm90ZVdpdGhSZWxhdGlvbnMiLCJjYXRjaCIsImVyciIsInVzZXIiLCJyZXF1aXJlU2lnbmluVG9WaWV3Q29udGVudHMiLCJ1Z2NWaXNpYmlsaXR5Rm9yVmlzaXRvciIsInVzZXJIb3N0IiwicGFjayIsImRldGFpbCJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxNQUFNLEVBQUVDLFVBQVUsUUFBUSxpQkFBaUI7QUFDcEQsU0FBU0MsUUFBUSxRQUFRLHlCQUFnQztBQUN6RCxTQUFTQyxpQkFBaUIsUUFBUSxpREFBdUM7QUFDekUsU0FBU0MsYUFBYSxRQUFRLHlCQUFnQztBQUM5RCxTQUFTQyxFQUFFLFFBQVEsNEJBQWtCO0FBQ3JDLFNBQVNDLE1BQU0sUUFBUSw2QkFBbUI7QUFDMUMsU0FBU0MsUUFBUSxRQUFRLGlCQUFpQjtBQUUxQyxPQUFPLE1BQU1DLE9BQU87SUFDbkJDLE1BQU07UUFBQztLQUFRO0lBRWZDLG1CQUFtQjtJQUVuQkMsS0FBSztRQUNKQyxNQUFNO1FBQ05DLFVBQVU7UUFBT0MsVUFBVTtRQUMzQkMsS0FBSztJQUNOO0lBRUFDLFFBQVE7UUFDUEMsWUFBWTtZQUNYQyxTQUFTO1lBQ1RDLE1BQU07WUFDTkMsSUFBSTtRQUNMO1FBRUFDLHlCQUF5QjtZQUN4QkgsU0FBUztZQUNUQyxNQUFNO1lBQ05DLElBQUk7UUFDTDtRQUVBRSwyQkFBMkI7WUFDMUJKLFNBQVM7WUFDVEMsTUFBTTtZQUNOQyxJQUFJO1FBQ0w7SUFDRDtBQUNELEVBQVc7QUFFWCxPQUFPLE1BQU1HLFdBQVc7SUFDdkJYLE1BQU07SUFDTlksWUFBWTtRQUNYQyxRQUFRO1lBQUViLE1BQU07WUFBVWMsUUFBUTtRQUFhO0lBQ2hEO0lBQ0FDLFVBQVU7UUFBQztLQUFTO0FBQ3JCLEVBQVc7QUFHWCxlQUFlLHFCQUFjekI7Ozs7SUFDNUIsWUFDQyxBQUNRMEIsY0FBc0IsRUFFOUIsQUFBUUMsaUJBQW9DLEVBQzVDLEFBQVFDLGFBQTRCLENBQ25DO1FBQ0QsS0FBSyxDQUFDdEIsTUFBTWUsVUFBVSxPQUFPUSxJQUFJQztZQUNoQyxNQUFNQyxPQUFPLE1BQU0sSUFBSSxDQUFDSCxhQUFhLENBQUNJLG9CQUFvQixDQUFDSCxHQUFHTixNQUFNLEVBQUVVLEtBQUssQ0FBQ0MsQ0FBQUE7Z0JBQzNFLElBQUlBLElBQUloQixFQUFFLEtBQUssd0NBQXdDLE1BQU0sSUFBSWIsU0FBU0MsS0FBS1EsTUFBTSxDQUFDQyxVQUFVO2dCQUNoRyxNQUFNbUI7WUFDUDtZQUVBLElBQUlILEtBQUtJLElBQUksQ0FBRUMsMkJBQTJCLElBQUlOLE1BQU0sTUFBTTtnQkFDekQsTUFBTSxJQUFJekIsU0FBU0MsS0FBS1EsTUFBTSxDQUFDSyx1QkFBdUI7WUFDdkQ7WUFFQSxJQUFJLElBQUksQ0FBQ08sY0FBYyxDQUFDVyx1QkFBdUIsS0FBSyxVQUFVUCxNQUFNLE1BQU07Z0JBQ3pFLE1BQU0sSUFBSXpCLFNBQVNDLEtBQUtRLE1BQU0sQ0FBQ00seUJBQXlCO1lBQ3pEO1lBRUEsSUFBSSxJQUFJLENBQUNNLGNBQWMsQ0FBQ1csdUJBQXVCLEtBQUssV0FBV04sS0FBS08sUUFBUSxJQUFJLFFBQVFSLE1BQU0sTUFBTTtnQkFDbkcsTUFBTSxJQUFJekIsU0FBU0MsS0FBS1EsTUFBTSxDQUFDTSx5QkFBeUI7WUFDekQ7WUFFQSxPQUFPLE1BQU0sSUFBSSxDQUFDTyxpQkFBaUIsQ0FBQ1ksSUFBSSxDQUFDUixNQUFNRCxJQUFJO2dCQUNsRFUsUUFBUTtZQUNUO1FBQ0QsU0ExQlFkLGlCQUFBQSxxQkFFQUMsb0JBQUFBLHdCQUNBQyxnQkFBQUE7SUF3QlQ7QUFDRDs7OzJCQTdCYXRCIn0=