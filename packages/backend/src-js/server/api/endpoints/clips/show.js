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
import { ClipEntityService } from "../../../../core/entities/ClipEntityService.js";
import { DI } from "../../../../di-symbols.js";
import { ApiError } from "../../error.js";
export const meta = {
    tags: [
        'clips',
        'account'
    ],
    requireCredential: false,
    kind: 'read:account',
    errors: {
        noSuchClip: {
            message: 'No such clip.',
            code: 'NO_SUCH_CLIP',
            id: 'c3c5fe33-d62c-44d2-9ea5-d997703f5c20'
        }
    },
    res: {
        type: 'object',
        optional: false,
        nullable: false,
        ref: 'Clip'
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
    clipsRepository;
    clipEntityService;
    constructor(clipsRepository, clipEntityService){
        super(meta, paramDef, async (ps, me)=>{
            // Fetch the clip
            const clip = await this.clipsRepository.findOneBy({
                id: ps.clipId
            });
            if (clip == null) {
                throw new ApiError(meta.errors.noSuchClip);
            }
            if (!clip.isPublic && (me == null || clip.userId !== me.id)) {
                throw new ApiError(meta.errors.noSuchClip);
            }
            return await this.clipEntityService.pack(clip, me);
        }), this.clipsRepository = clipsRepository, this.clipEntityService = clipEntityService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.clipsRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof ClipsRepository === "undefined" ? Object : ClipsRepository,
        typeof ClipEntityService === "undefined" ? Object : ClipEntityService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9jbGlwcy9zaG93LnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBJbmplY3QsIEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgeyBFbmRwb2ludCB9IGZyb20gJ0Avc2VydmVyL2FwaS9lbmRwb2ludC1iYXNlLmpzJztcbmltcG9ydCB0eXBlIHsgQ2xpcHNSZXBvc2l0b3J5IH0gZnJvbSAnQC9tb2RlbHMvXy5qcyc7XG5pbXBvcnQgeyBDbGlwRW50aXR5U2VydmljZSB9IGZyb20gJ0AvY29yZS9lbnRpdGllcy9DbGlwRW50aXR5U2VydmljZS5qcyc7XG5pbXBvcnQgeyBESSB9IGZyb20gJ0AvZGktc3ltYm9scy5qcyc7XG5pbXBvcnQgeyBBcGlFcnJvciB9IGZyb20gJy4uLy4uL2Vycm9yLmpzJztcblxuZXhwb3J0IGNvbnN0IG1ldGEgPSB7XG5cdHRhZ3M6IFsnY2xpcHMnLCAnYWNjb3VudCddLFxuXG5cdHJlcXVpcmVDcmVkZW50aWFsOiBmYWxzZSxcblxuXHRraW5kOiAncmVhZDphY2NvdW50JyxcblxuXHRlcnJvcnM6IHtcblx0XHRub1N1Y2hDbGlwOiB7XG5cdFx0XHRtZXNzYWdlOiAnTm8gc3VjaCBjbGlwLicsXG5cdFx0XHRjb2RlOiAnTk9fU1VDSF9DTElQJyxcblx0XHRcdGlkOiAnYzNjNWZlMzMtZDYyYy00NGQyLTllYTUtZDk5NzcwM2Y1YzIwJyxcblx0XHR9LFxuXHR9LFxuXG5cdHJlczoge1xuXHRcdHR5cGU6ICdvYmplY3QnLFxuXHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdHJlZjogJ0NsaXAnLFxuXHR9LFxufSBhcyBjb25zdDtcblxuZXhwb3J0IGNvbnN0IHBhcmFtRGVmID0ge1xuXHR0eXBlOiAnb2JqZWN0Jyxcblx0cHJvcGVydGllczoge1xuXHRcdGNsaXBJZDogeyB0eXBlOiAnc3RyaW5nJywgZm9ybWF0OiAnbWlzc2tleTppZCcgfSxcblx0fSxcblx0cmVxdWlyZWQ6IFsnY2xpcElkJ10sXG59IGFzIGNvbnN0O1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgZGVmYXVsdCBjbGFzcyBleHRlbmRzIEVuZHBvaW50PHR5cGVvZiBtZXRhLCB0eXBlb2YgcGFyYW1EZWY+IHsgLy8gZXNsaW50LWRpc2FibGUtbGluZSBpbXBvcnQvbm8tZGVmYXVsdC1leHBvcnRcblx0Y29uc3RydWN0b3IoXG5cdFx0QEluamVjdChESS5jbGlwc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSBjbGlwc1JlcG9zaXRvcnk6IENsaXBzUmVwb3NpdG9yeSxcblxuXHRcdHByaXZhdGUgY2xpcEVudGl0eVNlcnZpY2U6IENsaXBFbnRpdHlTZXJ2aWNlLFxuXHQpIHtcblx0XHRzdXBlcihtZXRhLCBwYXJhbURlZiwgYXN5bmMgKHBzLCBtZSkgPT4ge1xuXHRcdFx0Ly8gRmV0Y2ggdGhlIGNsaXBcblx0XHRcdGNvbnN0IGNsaXAgPSBhd2FpdCB0aGlzLmNsaXBzUmVwb3NpdG9yeS5maW5kT25lQnkoe1xuXHRcdFx0XHRpZDogcHMuY2xpcElkLFxuXHRcdFx0fSk7XG5cblx0XHRcdGlmIChjbGlwID09IG51bGwpIHtcblx0XHRcdFx0dGhyb3cgbmV3IEFwaUVycm9yKG1ldGEuZXJyb3JzLm5vU3VjaENsaXApO1xuXHRcdFx0fVxuXG5cdFx0XHRpZiAoIWNsaXAuaXNQdWJsaWMgJiYgKG1lID09IG51bGwgfHwgKGNsaXAudXNlcklkICE9PSBtZS5pZCkpKSB7XG5cdFx0XHRcdHRocm93IG5ldyBBcGlFcnJvcihtZXRhLmVycm9ycy5ub1N1Y2hDbGlwKTtcblx0XHRcdH1cblxuXHRcdFx0cmV0dXJuIGF3YWl0IHRoaXMuY2xpcEVudGl0eVNlcnZpY2UucGFjayhjbGlwLCBtZSk7XG5cdFx0fSk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJJbmplY3QiLCJJbmplY3RhYmxlIiwiRW5kcG9pbnQiLCJDbGlwRW50aXR5U2VydmljZSIsIkRJIiwiQXBpRXJyb3IiLCJtZXRhIiwidGFncyIsInJlcXVpcmVDcmVkZW50aWFsIiwia2luZCIsImVycm9ycyIsIm5vU3VjaENsaXAiLCJtZXNzYWdlIiwiY29kZSIsImlkIiwicmVzIiwidHlwZSIsIm9wdGlvbmFsIiwibnVsbGFibGUiLCJyZWYiLCJwYXJhbURlZiIsInByb3BlcnRpZXMiLCJjbGlwSWQiLCJmb3JtYXQiLCJyZXF1aXJlZCIsImNsaXBzUmVwb3NpdG9yeSIsImNsaXBFbnRpdHlTZXJ2aWNlIiwicHMiLCJtZSIsImNsaXAiLCJmaW5kT25lQnkiLCJpc1B1YmxpYyIsInVzZXJJZCIsInBhY2siXSwibWFwcGluZ3MiOiI7Ozs7Ozs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBU0EsTUFBTSxFQUFFQyxVQUFVLFFBQVEsaUJBQWlCO0FBQ3BELFNBQVNDLFFBQVEsUUFBUSx5QkFBZ0M7QUFFekQsU0FBU0MsaUJBQWlCLFFBQVEsaURBQXVDO0FBQ3pFLFNBQVNDLEVBQUUsUUFBUSw0QkFBa0I7QUFDckMsU0FBU0MsUUFBUSxRQUFRLGlCQUFpQjtBQUUxQyxPQUFPLE1BQU1DLE9BQU87SUFDbkJDLE1BQU07UUFBQztRQUFTO0tBQVU7SUFFMUJDLG1CQUFtQjtJQUVuQkMsTUFBTTtJQUVOQyxRQUFRO1FBQ1BDLFlBQVk7WUFDWEMsU0FBUztZQUNUQyxNQUFNO1lBQ05DLElBQUk7UUFDTDtJQUNEO0lBRUFDLEtBQUs7UUFDSkMsTUFBTTtRQUNOQyxVQUFVO1FBQU9DLFVBQVU7UUFDM0JDLEtBQUs7SUFDTjtBQUNELEVBQVc7QUFFWCxPQUFPLE1BQU1DLFdBQVc7SUFDdkJKLE1BQU07SUFDTkssWUFBWTtRQUNYQyxRQUFRO1lBQUVOLE1BQU07WUFBVU8sUUFBUTtRQUFhO0lBQ2hEO0lBQ0FDLFVBQVU7UUFBQztLQUFTO0FBQ3JCLEVBQVc7QUFHWCxlQUFlLHFCQUFjdEI7OztJQUM1QixZQUNDLEFBQ1F1QixlQUFnQyxFQUV4QyxBQUFRQyxpQkFBb0MsQ0FDM0M7UUFDRCxLQUFLLENBQUNwQixNQUFNYyxVQUFVLE9BQU9PLElBQUlDO1lBQ2hDLGlCQUFpQjtZQUNqQixNQUFNQyxPQUFPLE1BQU0sSUFBSSxDQUFDSixlQUFlLENBQUNLLFNBQVMsQ0FBQztnQkFDakRoQixJQUFJYSxHQUFHTCxNQUFNO1lBQ2Q7WUFFQSxJQUFJTyxRQUFRLE1BQU07Z0JBQ2pCLE1BQU0sSUFBSXhCLFNBQVNDLEtBQUtJLE1BQU0sQ0FBQ0MsVUFBVTtZQUMxQztZQUVBLElBQUksQ0FBQ2tCLEtBQUtFLFFBQVEsSUFBS0gsQ0FBQUEsTUFBTSxRQUFTQyxLQUFLRyxNQUFNLEtBQUtKLEdBQUdkLEVBQUUsR0FBSTtnQkFDOUQsTUFBTSxJQUFJVCxTQUFTQyxLQUFLSSxNQUFNLENBQUNDLFVBQVU7WUFDMUM7WUFFQSxPQUFPLE1BQU0sSUFBSSxDQUFDZSxpQkFBaUIsQ0FBQ08sSUFBSSxDQUFDSixNQUFNRDtRQUNoRCxTQW5CUUgsa0JBQUFBLHNCQUVBQyxvQkFBQUE7SUFrQlQ7QUFDRDs7OzJCQXRCYUQifQ==