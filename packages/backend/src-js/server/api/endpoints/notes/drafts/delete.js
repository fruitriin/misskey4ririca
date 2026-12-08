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
import { NoteDraftService } from "../../../../../core/NoteDraftService.js";
import { ApiError } from "../../../error.js";
export const meta = {
    tags: [
        'notes',
        'drafts'
    ],
    requireCredential: true,
    prohibitMoved: true,
    kind: 'write:account',
    errors: {
        noSuchNoteDraft: {
            message: 'No such note draft.',
            code: 'NO_SUCH_NOTE_DRAFT',
            id: '49cd6b9d-848e-41ee-b0b9-adaca711a6b1'
        },
        accessDenied: {
            message: 'Access denied.',
            code: 'ACCESS_DENIED',
            id: '56f35758-7dd5-468b-8439-5d6fb8ec9b8e'
        }
    }
};
export const paramDef = {
    type: 'object',
    properties: {
        draftId: {
            type: 'string',
            nullable: false,
            format: 'misskey:id'
        }
    },
    required: [
        'draftId'
    ]
};
export default class _class extends Endpoint {
    noteDraftService;
    constructor(noteDraftService){
        super(meta, paramDef, async (ps, me)=>{
            const draft = await this.noteDraftService.get(me, ps.draftId);
            if (draft == null) {
                throw new ApiError(meta.errors.noSuchNoteDraft);
            }
            if (draft.userId !== me.id) {
                throw new ApiError(meta.errors.accessDenied);
            }
            await this.noteDraftService.delete(me, draft.id);
        }), this.noteDraftService = noteDraftService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof NoteDraftService === "undefined" ? Object : NoteDraftService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9ub3Rlcy9kcmFmdHMvZGVsZXRlLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHsgRW5kcG9pbnQgfSBmcm9tICdAL3NlcnZlci9hcGkvZW5kcG9pbnQtYmFzZS5qcyc7XG5pbXBvcnQgeyBOb3RlRHJhZnRTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL05vdGVEcmFmdFNlcnZpY2UuanMnO1xuaW1wb3J0IHsgQXBpRXJyb3IgfSBmcm9tICcuLi8uLi8uLi9lcnJvci5qcyc7XG5cbmV4cG9ydCBjb25zdCBtZXRhID0ge1xuXHR0YWdzOiBbJ25vdGVzJywgJ2RyYWZ0cyddLFxuXG5cdHJlcXVpcmVDcmVkZW50aWFsOiB0cnVlLFxuXG5cdHByb2hpYml0TW92ZWQ6IHRydWUsXG5cblx0a2luZDogJ3dyaXRlOmFjY291bnQnLFxuXG5cdGVycm9yczoge1xuXHRcdG5vU3VjaE5vdGVEcmFmdDoge1xuXHRcdFx0bWVzc2FnZTogJ05vIHN1Y2ggbm90ZSBkcmFmdC4nLFxuXHRcdFx0Y29kZTogJ05PX1NVQ0hfTk9URV9EUkFGVCcsXG5cdFx0XHRpZDogJzQ5Y2Q2YjlkLTg0OGUtNDFlZS1iMGI5LWFkYWNhNzExYTZiMScsXG5cdFx0fSxcblxuXHRcdGFjY2Vzc0RlbmllZDoge1xuXHRcdFx0bWVzc2FnZTogJ0FjY2VzcyBkZW5pZWQuJyxcblx0XHRcdGNvZGU6ICdBQ0NFU1NfREVOSUVEJyxcblx0XHRcdGlkOiAnNTZmMzU3NTgtN2RkNS00NjhiLTg0MzktNWQ2ZmI4ZWM5YjhlJyxcblx0XHR9LFxuXHR9LFxufSBhcyBjb25zdDtcblxuZXhwb3J0IGNvbnN0IHBhcmFtRGVmID0ge1xuXHR0eXBlOiAnb2JqZWN0Jyxcblx0cHJvcGVydGllczoge1xuXHRcdGRyYWZ0SWQ6IHsgdHlwZTogJ3N0cmluZycsIG51bGxhYmxlOiBmYWxzZSwgZm9ybWF0OiAnbWlzc2tleTppZCcgfSxcblx0fSxcblx0cmVxdWlyZWQ6IFsnZHJhZnRJZCddLFxufSBhcyBjb25zdDtcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGRlZmF1bHQgY2xhc3MgZXh0ZW5kcyBFbmRwb2ludDx0eXBlb2YgbWV0YSwgdHlwZW9mIHBhcmFtRGVmPiB7IC8vIGVzbGludC1kaXNhYmxlLWxpbmUgaW1wb3J0L25vLWRlZmF1bHQtZXhwb3J0XG5cdGNvbnN0cnVjdG9yKFxuXHRcdHByaXZhdGUgbm90ZURyYWZ0U2VydmljZTogTm90ZURyYWZ0U2VydmljZSxcblx0KSB7XG5cdFx0c3VwZXIobWV0YSwgcGFyYW1EZWYsIGFzeW5jIChwcywgbWUpID0+IHtcblx0XHRcdGNvbnN0IGRyYWZ0ID0gYXdhaXQgdGhpcy5ub3RlRHJhZnRTZXJ2aWNlLmdldChtZSwgcHMuZHJhZnRJZCk7XG5cdFx0XHRpZiAoZHJhZnQgPT0gbnVsbCkge1xuXHRcdFx0XHR0aHJvdyBuZXcgQXBpRXJyb3IobWV0YS5lcnJvcnMubm9TdWNoTm90ZURyYWZ0KTtcblx0XHRcdH1cblxuXHRcdFx0aWYgKGRyYWZ0LnVzZXJJZCAhPT0gbWUuaWQpIHtcblx0XHRcdFx0dGhyb3cgbmV3IEFwaUVycm9yKG1ldGEuZXJyb3JzLmFjY2Vzc0RlbmllZCk7XG5cdFx0XHR9XG5cblx0XHRcdGF3YWl0IHRoaXMubm90ZURyYWZ0U2VydmljZS5kZWxldGUobWUsIGRyYWZ0LmlkKTtcblx0XHR9KTtcblx0fVxufVxuIl0sIm5hbWVzIjpbIkluamVjdGFibGUiLCJFbmRwb2ludCIsIk5vdGVEcmFmdFNlcnZpY2UiLCJBcGlFcnJvciIsIm1ldGEiLCJ0YWdzIiwicmVxdWlyZUNyZWRlbnRpYWwiLCJwcm9oaWJpdE1vdmVkIiwia2luZCIsImVycm9ycyIsIm5vU3VjaE5vdGVEcmFmdCIsIm1lc3NhZ2UiLCJjb2RlIiwiaWQiLCJhY2Nlc3NEZW5pZWQiLCJwYXJhbURlZiIsInR5cGUiLCJwcm9wZXJ0aWVzIiwiZHJhZnRJZCIsIm51bGxhYmxlIiwiZm9ybWF0IiwicmVxdWlyZWQiLCJub3RlRHJhZnRTZXJ2aWNlIiwicHMiLCJtZSIsImRyYWZ0IiwiZ2V0IiwidXNlcklkIiwiZGVsZXRlIl0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxVQUFVLFFBQVEsaUJBQWlCO0FBQzVDLFNBQVNDLFFBQVEsUUFBUSw0QkFBZ0M7QUFDekQsU0FBU0MsZ0JBQWdCLFFBQVEsMENBQTZCO0FBQzlELFNBQVNDLFFBQVEsUUFBUSxvQkFBb0I7QUFFN0MsT0FBTyxNQUFNQyxPQUFPO0lBQ25CQyxNQUFNO1FBQUM7UUFBUztLQUFTO0lBRXpCQyxtQkFBbUI7SUFFbkJDLGVBQWU7SUFFZkMsTUFBTTtJQUVOQyxRQUFRO1FBQ1BDLGlCQUFpQjtZQUNoQkMsU0FBUztZQUNUQyxNQUFNO1lBQ05DLElBQUk7UUFDTDtRQUVBQyxjQUFjO1lBQ2JILFNBQVM7WUFDVEMsTUFBTTtZQUNOQyxJQUFJO1FBQ0w7SUFDRDtBQUNELEVBQVc7QUFFWCxPQUFPLE1BQU1FLFdBQVc7SUFDdkJDLE1BQU07SUFDTkMsWUFBWTtRQUNYQyxTQUFTO1lBQUVGLE1BQU07WUFBVUcsVUFBVTtZQUFPQyxRQUFRO1FBQWE7SUFDbEU7SUFDQUMsVUFBVTtRQUFDO0tBQVU7QUFDdEIsRUFBVztBQUdYLGVBQWUscUJBQWNwQjs7SUFDNUIsWUFDQyxBQUFRcUIsZ0JBQWtDLENBQ3pDO1FBQ0QsS0FBSyxDQUFDbEIsTUFBTVcsVUFBVSxPQUFPUSxJQUFJQztZQUNoQyxNQUFNQyxRQUFRLE1BQU0sSUFBSSxDQUFDSCxnQkFBZ0IsQ0FBQ0ksR0FBRyxDQUFDRixJQUFJRCxHQUFHTCxPQUFPO1lBQzVELElBQUlPLFNBQVMsTUFBTTtnQkFDbEIsTUFBTSxJQUFJdEIsU0FBU0MsS0FBS0ssTUFBTSxDQUFDQyxlQUFlO1lBQy9DO1lBRUEsSUFBSWUsTUFBTUUsTUFBTSxLQUFLSCxHQUFHWCxFQUFFLEVBQUU7Z0JBQzNCLE1BQU0sSUFBSVYsU0FBU0MsS0FBS0ssTUFBTSxDQUFDSyxZQUFZO1lBQzVDO1lBRUEsTUFBTSxJQUFJLENBQUNRLGdCQUFnQixDQUFDTSxNQUFNLENBQUNKLElBQUlDLE1BQU1aLEVBQUU7UUFDaEQsU0FiUVMsbUJBQUFBO0lBY1Q7QUFDRCJ9