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
import { normalizeForSearch } from "../../../../misc/normalize-for-search.js";
import { HashtagEntityService } from "../../../../core/entities/HashtagEntityService.js";
import { DI } from "../../../../di-symbols.js";
import { ApiError } from "../../error.js";
export const meta = {
    tags: [
        'hashtags'
    ],
    requireCredential: false,
    res: {
        type: 'object',
        optional: false,
        nullable: false,
        ref: 'Hashtag'
    },
    errors: {
        noSuchHashtag: {
            message: 'No such hashtag.',
            code: 'NO_SUCH_HASHTAG',
            id: '110ee688-193e-4a3a-9ecf-c167b2e6981e'
        }
    }
};
export const paramDef = {
    type: 'object',
    properties: {
        tag: {
            type: 'string'
        }
    },
    required: [
        'tag'
    ]
};
export default class _class extends Endpoint {
    hashtagsRepository;
    hashtagEntityService;
    constructor(hashtagsRepository, hashtagEntityService){
        super(meta, paramDef, async (ps, me)=>{
            const hashtag = await this.hashtagsRepository.findOneBy({
                name: normalizeForSearch(ps.tag)
            });
            if (hashtag == null) {
                throw new ApiError(meta.errors.noSuchHashtag);
            }
            return await this.hashtagEntityService.pack(hashtag);
        }), this.hashtagsRepository = hashtagsRepository, this.hashtagEntityService = hashtagEntityService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.hashtagsRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof HashtagsRepository === "undefined" ? Object : HashtagsRepository,
        typeof HashtagEntityService === "undefined" ? Object : HashtagEntityService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9oYXNodGFncy9zaG93LnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBJbmplY3QsIEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgeyBFbmRwb2ludCB9IGZyb20gJ0Avc2VydmVyL2FwaS9lbmRwb2ludC1iYXNlLmpzJztcbmltcG9ydCB0eXBlIHsgSGFzaHRhZ3NSZXBvc2l0b3J5IH0gZnJvbSAnQC9tb2RlbHMvXy5qcyc7XG5pbXBvcnQgeyBub3JtYWxpemVGb3JTZWFyY2ggfSBmcm9tICdAL21pc2Mvbm9ybWFsaXplLWZvci1zZWFyY2guanMnO1xuaW1wb3J0IHsgSGFzaHRhZ0VudGl0eVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvZW50aXRpZXMvSGFzaHRhZ0VudGl0eVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuaW1wb3J0IHsgQXBpRXJyb3IgfSBmcm9tICcuLi8uLi9lcnJvci5qcyc7XG5cbmV4cG9ydCBjb25zdCBtZXRhID0ge1xuXHR0YWdzOiBbJ2hhc2h0YWdzJ10sXG5cblx0cmVxdWlyZUNyZWRlbnRpYWw6IGZhbHNlLFxuXG5cdHJlczoge1xuXHRcdHR5cGU6ICdvYmplY3QnLFxuXHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdHJlZjogJ0hhc2h0YWcnLFxuXHR9LFxuXG5cdGVycm9yczoge1xuXHRcdG5vU3VjaEhhc2h0YWc6IHtcblx0XHRcdG1lc3NhZ2U6ICdObyBzdWNoIGhhc2h0YWcuJyxcblx0XHRcdGNvZGU6ICdOT19TVUNIX0hBU0hUQUcnLFxuXHRcdFx0aWQ6ICcxMTBlZTY4OC0xOTNlLTRhM2EtOWVjZi1jMTY3YjJlNjk4MWUnLFxuXHRcdH0sXG5cdH0sXG59IGFzIGNvbnN0O1xuXG5leHBvcnQgY29uc3QgcGFyYW1EZWYgPSB7XG5cdHR5cGU6ICdvYmplY3QnLFxuXHRwcm9wZXJ0aWVzOiB7XG5cdFx0dGFnOiB7IHR5cGU6ICdzdHJpbmcnIH0sXG5cdH0sXG5cdHJlcXVpcmVkOiBbJ3RhZyddLFxufSBhcyBjb25zdDtcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGRlZmF1bHQgY2xhc3MgZXh0ZW5kcyBFbmRwb2ludDx0eXBlb2YgbWV0YSwgdHlwZW9mIHBhcmFtRGVmPiB7IC8vIGVzbGludC1kaXNhYmxlLWxpbmUgaW1wb3J0L25vLWRlZmF1bHQtZXhwb3J0XG5cdGNvbnN0cnVjdG9yKFxuXHRcdEBJbmplY3QoREkuaGFzaHRhZ3NSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgaGFzaHRhZ3NSZXBvc2l0b3J5OiBIYXNodGFnc1JlcG9zaXRvcnksXG5cblx0XHRwcml2YXRlIGhhc2h0YWdFbnRpdHlTZXJ2aWNlOiBIYXNodGFnRW50aXR5U2VydmljZSxcblx0KSB7XG5cdFx0c3VwZXIobWV0YSwgcGFyYW1EZWYsIGFzeW5jIChwcywgbWUpID0+IHtcblx0XHRcdGNvbnN0IGhhc2h0YWcgPSBhd2FpdCB0aGlzLmhhc2h0YWdzUmVwb3NpdG9yeS5maW5kT25lQnkoeyBuYW1lOiBub3JtYWxpemVGb3JTZWFyY2gocHMudGFnKSB9KTtcblx0XHRcdGlmIChoYXNodGFnID09IG51bGwpIHtcblx0XHRcdFx0dGhyb3cgbmV3IEFwaUVycm9yKG1ldGEuZXJyb3JzLm5vU3VjaEhhc2h0YWcpO1xuXHRcdFx0fVxuXG5cdFx0XHRyZXR1cm4gYXdhaXQgdGhpcy5oYXNodGFnRW50aXR5U2VydmljZS5wYWNrKGhhc2h0YWcpO1xuXHRcdH0pO1xuXHR9XG59XG4iXSwibmFtZXMiOlsiSW5qZWN0IiwiSW5qZWN0YWJsZSIsIkVuZHBvaW50Iiwibm9ybWFsaXplRm9yU2VhcmNoIiwiSGFzaHRhZ0VudGl0eVNlcnZpY2UiLCJESSIsIkFwaUVycm9yIiwibWV0YSIsInRhZ3MiLCJyZXF1aXJlQ3JlZGVudGlhbCIsInJlcyIsInR5cGUiLCJvcHRpb25hbCIsIm51bGxhYmxlIiwicmVmIiwiZXJyb3JzIiwibm9TdWNoSGFzaHRhZyIsIm1lc3NhZ2UiLCJjb2RlIiwiaWQiLCJwYXJhbURlZiIsInByb3BlcnRpZXMiLCJ0YWciLCJyZXF1aXJlZCIsImhhc2h0YWdzUmVwb3NpdG9yeSIsImhhc2h0YWdFbnRpdHlTZXJ2aWNlIiwicHMiLCJtZSIsImhhc2h0YWciLCJmaW5kT25lQnkiLCJuYW1lIiwicGFjayJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxNQUFNLEVBQUVDLFVBQVUsUUFBUSxpQkFBaUI7QUFDcEQsU0FBU0MsUUFBUSxRQUFRLHlCQUFnQztBQUV6RCxTQUFTQyxrQkFBa0IsUUFBUSwyQ0FBaUM7QUFDcEUsU0FBU0Msb0JBQW9CLFFBQVEsb0RBQTBDO0FBQy9FLFNBQVNDLEVBQUUsUUFBUSw0QkFBa0I7QUFDckMsU0FBU0MsUUFBUSxRQUFRLGlCQUFpQjtBQUUxQyxPQUFPLE1BQU1DLE9BQU87SUFDbkJDLE1BQU07UUFBQztLQUFXO0lBRWxCQyxtQkFBbUI7SUFFbkJDLEtBQUs7UUFDSkMsTUFBTTtRQUNOQyxVQUFVO1FBQU9DLFVBQVU7UUFDM0JDLEtBQUs7SUFDTjtJQUVBQyxRQUFRO1FBQ1BDLGVBQWU7WUFDZEMsU0FBUztZQUNUQyxNQUFNO1lBQ05DLElBQUk7UUFDTDtJQUNEO0FBQ0QsRUFBVztBQUVYLE9BQU8sTUFBTUMsV0FBVztJQUN2QlQsTUFBTTtJQUNOVSxZQUFZO1FBQ1hDLEtBQUs7WUFBRVgsTUFBTTtRQUFTO0lBQ3ZCO0lBQ0FZLFVBQVU7UUFBQztLQUFNO0FBQ2xCLEVBQVc7QUFHWCxlQUFlLHFCQUFjckI7OztJQUM1QixZQUNDLEFBQ1FzQixrQkFBc0MsRUFFOUMsQUFBUUMsb0JBQTBDLENBQ2pEO1FBQ0QsS0FBSyxDQUFDbEIsTUFBTWEsVUFBVSxPQUFPTSxJQUFJQztZQUNoQyxNQUFNQyxVQUFVLE1BQU0sSUFBSSxDQUFDSixrQkFBa0IsQ0FBQ0ssU0FBUyxDQUFDO2dCQUFFQyxNQUFNM0IsbUJBQW1CdUIsR0FBR0osR0FBRztZQUFFO1lBQzNGLElBQUlNLFdBQVcsTUFBTTtnQkFDcEIsTUFBTSxJQUFJdEIsU0FBU0MsS0FBS1EsTUFBTSxDQUFDQyxhQUFhO1lBQzdDO1lBRUEsT0FBTyxNQUFNLElBQUksQ0FBQ1Msb0JBQW9CLENBQUNNLElBQUksQ0FBQ0g7UUFDN0MsU0FYUUoscUJBQUFBLHlCQUVBQyx1QkFBQUE7SUFVVDtBQUNEOzs7MkJBZGFEIn0=