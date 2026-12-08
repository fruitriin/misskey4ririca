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
import { ApiError } from "../../error.js";
import { IdentifiableError } from "../../../../misc/identifiable-error.js";
import { PageService } from "../../../../core/PageService.js";
export const meta = {
    tags: [
        'pages'
    ],
    requireCredential: true,
    kind: 'write:pages',
    errors: {
        noSuchPage: {
            message: 'No such page.',
            code: 'NO_SUCH_PAGE',
            id: 'eb0c6e1d-d519-4764-9486-52a7e1c6392a'
        },
        accessDenied: {
            message: 'Access denied.',
            code: 'ACCESS_DENIED',
            id: '8b741b3e-2c22-44b3-a15f-29949aa1601e'
        }
    }
};
export const paramDef = {
    type: 'object',
    properties: {
        pageId: {
            type: 'string',
            format: 'misskey:id'
        }
    },
    required: [
        'pageId'
    ]
};
export default class _class extends Endpoint {
    pageService;
    constructor(pageService){
        super(meta, paramDef, async (ps, me)=>{
            try {
                await this.pageService.delete(me, ps.pageId);
            } catch (err) {
                if (err instanceof IdentifiableError) {
                    if (err.id === '66aefd3c-fdb2-4a71-85ae-cc18bea85d3f') throw new ApiError(meta.errors.noSuchPage);
                    if (err.id === 'd0017699-8256-46f1-aed4-bc03bed73616') throw new ApiError(meta.errors.accessDenied);
                }
                throw err;
            }
        }), this.pageService = pageService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof PageService === "undefined" ? Object : PageService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9wYWdlcy9kZWxldGUudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEluamVjdCwgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB0eXBlIHsgTWlEcml2ZUZpbGUsIFBhZ2VzUmVwb3NpdG9yeSwgVXNlcnNSZXBvc2l0b3J5IH0gZnJvbSAnQC9tb2RlbHMvXy5qcyc7XG5pbXBvcnQgeyBFbmRwb2ludCB9IGZyb20gJ0Avc2VydmVyL2FwaS9lbmRwb2ludC1iYXNlLmpzJztcbmltcG9ydCB7IERJIH0gZnJvbSAnQC9kaS1zeW1ib2xzLmpzJztcbmltcG9ydCB7IE1vZGVyYXRpb25Mb2dTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL01vZGVyYXRpb25Mb2dTZXJ2aWNlLmpzJztcbmltcG9ydCB7IFJvbGVTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL1JvbGVTZXJ2aWNlLmpzJztcbmltcG9ydCB7IEFwaUVycm9yIH0gZnJvbSAnLi4vLi4vZXJyb3IuanMnO1xuaW1wb3J0IHsgSWRlbnRpZmlhYmxlRXJyb3IgfSBmcm9tICdAL21pc2MvaWRlbnRpZmlhYmxlLWVycm9yLmpzJztcbmltcG9ydCB7IFBhZ2VTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL1BhZ2VTZXJ2aWNlLmpzJztcblxuZXhwb3J0IGNvbnN0IG1ldGEgPSB7XG5cdHRhZ3M6IFsncGFnZXMnXSxcblxuXHRyZXF1aXJlQ3JlZGVudGlhbDogdHJ1ZSxcblxuXHRraW5kOiAnd3JpdGU6cGFnZXMnLFxuXG5cdGVycm9yczoge1xuXHRcdG5vU3VjaFBhZ2U6IHtcblx0XHRcdG1lc3NhZ2U6ICdObyBzdWNoIHBhZ2UuJyxcblx0XHRcdGNvZGU6ICdOT19TVUNIX1BBR0UnLFxuXHRcdFx0aWQ6ICdlYjBjNmUxZC1kNTE5LTQ3NjQtOTQ4Ni01MmE3ZTFjNjM5MmEnLFxuXHRcdH0sXG5cblx0XHRhY2Nlc3NEZW5pZWQ6IHtcblx0XHRcdG1lc3NhZ2U6ICdBY2Nlc3MgZGVuaWVkLicsXG5cdFx0XHRjb2RlOiAnQUNDRVNTX0RFTklFRCcsXG5cdFx0XHRpZDogJzhiNzQxYjNlLTJjMjItNDRiMy1hMTVmLTI5OTQ5YWExNjAxZScsXG5cdFx0fSxcblx0fSxcbn0gYXMgY29uc3Q7XG5cbmV4cG9ydCBjb25zdCBwYXJhbURlZiA9IHtcblx0dHlwZTogJ29iamVjdCcsXG5cdHByb3BlcnRpZXM6IHtcblx0XHRwYWdlSWQ6IHsgdHlwZTogJ3N0cmluZycsIGZvcm1hdDogJ21pc3NrZXk6aWQnIH0sXG5cdH0sXG5cdHJlcXVpcmVkOiBbJ3BhZ2VJZCddLFxufSBhcyBjb25zdDtcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGRlZmF1bHQgY2xhc3MgZXh0ZW5kcyBFbmRwb2ludDx0eXBlb2YgbWV0YSwgdHlwZW9mIHBhcmFtRGVmPiB7IC8vIGVzbGludC1kaXNhYmxlLWxpbmUgaW1wb3J0L25vLWRlZmF1bHQtZXhwb3J0XG5cdGNvbnN0cnVjdG9yKFxuXHRcdHByaXZhdGUgcGFnZVNlcnZpY2U6IFBhZ2VTZXJ2aWNlLFxuXHQpIHtcblx0XHRzdXBlcihtZXRhLCBwYXJhbURlZiwgYXN5bmMgKHBzLCBtZSkgPT4ge1xuXHRcdFx0dHJ5IHtcblx0XHRcdFx0YXdhaXQgdGhpcy5wYWdlU2VydmljZS5kZWxldGUobWUsIHBzLnBhZ2VJZCk7XG5cdFx0XHR9IGNhdGNoIChlcnIpIHtcblx0XHRcdFx0aWYgKGVyciBpbnN0YW5jZW9mIElkZW50aWZpYWJsZUVycm9yKSB7XG5cdFx0XHRcdFx0aWYgKGVyci5pZCA9PT0gJzY2YWVmZDNjLWZkYjItNGE3MS04NWFlLWNjMThiZWE4NWQzZicpIHRocm93IG5ldyBBcGlFcnJvcihtZXRhLmVycm9ycy5ub1N1Y2hQYWdlKTtcblx0XHRcdFx0XHRpZiAoZXJyLmlkID09PSAnZDAwMTc2OTktODI1Ni00NmYxLWFlZDQtYmMwM2JlZDczNjE2JykgdGhyb3cgbmV3IEFwaUVycm9yKG1ldGEuZXJyb3JzLmFjY2Vzc0RlbmllZCk7XG5cdFx0XHRcdH1cblx0XHRcdFx0dGhyb3cgZXJyO1xuXHRcdFx0fVxuXHRcdH0pO1xuXHR9XG59XG4iXSwibmFtZXMiOlsiSW5qZWN0YWJsZSIsIkVuZHBvaW50IiwiQXBpRXJyb3IiLCJJZGVudGlmaWFibGVFcnJvciIsIlBhZ2VTZXJ2aWNlIiwibWV0YSIsInRhZ3MiLCJyZXF1aXJlQ3JlZGVudGlhbCIsImtpbmQiLCJlcnJvcnMiLCJub1N1Y2hQYWdlIiwibWVzc2FnZSIsImNvZGUiLCJpZCIsImFjY2Vzc0RlbmllZCIsInBhcmFtRGVmIiwidHlwZSIsInByb3BlcnRpZXMiLCJwYWdlSWQiLCJmb3JtYXQiLCJyZXF1aXJlZCIsInBhZ2VTZXJ2aWNlIiwicHMiLCJtZSIsImRlbGV0ZSIsImVyciJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBaUJBLFVBQVUsUUFBUSxpQkFBaUI7QUFFcEQsU0FBU0MsUUFBUSxRQUFRLHlCQUFnQztBQUl6RCxTQUFTQyxRQUFRLFFBQVEsaUJBQWlCO0FBQzFDLFNBQVNDLGlCQUFpQixRQUFRLHlDQUErQjtBQUNqRSxTQUFTQyxXQUFXLFFBQVEsa0NBQXdCO0FBRXBELE9BQU8sTUFBTUMsT0FBTztJQUNuQkMsTUFBTTtRQUFDO0tBQVE7SUFFZkMsbUJBQW1CO0lBRW5CQyxNQUFNO0lBRU5DLFFBQVE7UUFDUEMsWUFBWTtZQUNYQyxTQUFTO1lBQ1RDLE1BQU07WUFDTkMsSUFBSTtRQUNMO1FBRUFDLGNBQWM7WUFDYkgsU0FBUztZQUNUQyxNQUFNO1lBQ05DLElBQUk7UUFDTDtJQUNEO0FBQ0QsRUFBVztBQUVYLE9BQU8sTUFBTUUsV0FBVztJQUN2QkMsTUFBTTtJQUNOQyxZQUFZO1FBQ1hDLFFBQVE7WUFBRUYsTUFBTTtZQUFVRyxRQUFRO1FBQWE7SUFDaEQ7SUFDQUMsVUFBVTtRQUFDO0tBQVM7QUFDckIsRUFBVztBQUdYLGVBQWUscUJBQWNuQjs7SUFDNUIsWUFDQyxBQUFRb0IsV0FBd0IsQ0FDL0I7UUFDRCxLQUFLLENBQUNoQixNQUFNVSxVQUFVLE9BQU9PLElBQUlDO1lBQ2hDLElBQUk7Z0JBQ0gsTUFBTSxJQUFJLENBQUNGLFdBQVcsQ0FBQ0csTUFBTSxDQUFDRCxJQUFJRCxHQUFHSixNQUFNO1lBQzVDLEVBQUUsT0FBT08sS0FBSztnQkFDYixJQUFJQSxlQUFldEIsbUJBQW1CO29CQUNyQyxJQUFJc0IsSUFBSVosRUFBRSxLQUFLLHdDQUF3QyxNQUFNLElBQUlYLFNBQVNHLEtBQUtJLE1BQU0sQ0FBQ0MsVUFBVTtvQkFDaEcsSUFBSWUsSUFBSVosRUFBRSxLQUFLLHdDQUF3QyxNQUFNLElBQUlYLFNBQVNHLEtBQUtJLE1BQU0sQ0FBQ0ssWUFBWTtnQkFDbkc7Z0JBQ0EsTUFBTVc7WUFDUDtRQUNELFNBWlFKLGNBQUFBO0lBYVQ7QUFDRCJ9