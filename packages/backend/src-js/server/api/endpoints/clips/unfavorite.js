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
import { DI } from "../../../../di-symbols.js";
import { ApiError } from "../../error.js";
export const meta = {
    tags: [
        'clip'
    ],
    requireCredential: true,
    prohibitMoved: true,
    kind: 'write:clip-favorite',
    errors: {
        noSuchClip: {
            message: 'No such clip.',
            code: 'NO_SUCH_CLIP',
            id: '2603966e-b865-426c-94a7-af4a01241dc1'
        },
        notFavorited: {
            message: 'You have not favorited the clip.',
            code: 'NOT_FAVORITED',
            id: '90c3a9e8-b321-4dae-bf57-2bf79bbcc187'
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
    clipsRepository;
    clipFavoritesRepository;
    constructor(clipsRepository, clipFavoritesRepository){
        super(meta, paramDef, async (ps, me)=>{
            const clip = await this.clipsRepository.findOneBy({
                id: ps.clipId
            });
            if (clip == null) {
                throw new ApiError(meta.errors.noSuchClip);
            }
            const exist = await this.clipFavoritesRepository.findOneBy({
                clipId: clip.id,
                userId: me.id
            });
            if (exist == null) {
                throw new ApiError(meta.errors.notFavorited);
            }
            await this.clipFavoritesRepository.delete(exist.id);
        }), this.clipsRepository = clipsRepository, this.clipFavoritesRepository = clipFavoritesRepository;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.clipsRepository)),
    _ts_param(1, Inject(DI.clipFavoritesRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof ClipsRepository === "undefined" ? Object : ClipsRepository,
        typeof ClipFavoritesRepository === "undefined" ? Object : ClipFavoritesRepository
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9jbGlwcy91bmZhdm9yaXRlLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBJbmplY3QsIEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgdHlwZSB7IENsaXBzUmVwb3NpdG9yeSwgQ2xpcEZhdm9yaXRlc1JlcG9zaXRvcnkgfSBmcm9tICdAL21vZGVscy9fLmpzJztcbmltcG9ydCB7IEVuZHBvaW50IH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL2VuZHBvaW50LWJhc2UuanMnO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuaW1wb3J0IHsgQXBpRXJyb3IgfSBmcm9tICcuLi8uLi9lcnJvci5qcyc7XG5cbmV4cG9ydCBjb25zdCBtZXRhID0ge1xuXHR0YWdzOiBbJ2NsaXAnXSxcblxuXHRyZXF1aXJlQ3JlZGVudGlhbDogdHJ1ZSxcblxuXHRwcm9oaWJpdE1vdmVkOiB0cnVlLFxuXG5cdGtpbmQ6ICd3cml0ZTpjbGlwLWZhdm9yaXRlJyxcblxuXHRlcnJvcnM6IHtcblx0XHRub1N1Y2hDbGlwOiB7XG5cdFx0XHRtZXNzYWdlOiAnTm8gc3VjaCBjbGlwLicsXG5cdFx0XHRjb2RlOiAnTk9fU1VDSF9DTElQJyxcblx0XHRcdGlkOiAnMjYwMzk2NmUtYjg2NS00MjZjLTk0YTctYWY0YTAxMjQxZGMxJyxcblx0XHR9LFxuXG5cdFx0bm90RmF2b3JpdGVkOiB7XG5cdFx0XHRtZXNzYWdlOiAnWW91IGhhdmUgbm90IGZhdm9yaXRlZCB0aGUgY2xpcC4nLFxuXHRcdFx0Y29kZTogJ05PVF9GQVZPUklURUQnLFxuXHRcdFx0aWQ6ICc5MGMzYTllOC1iMzIxLTRkYWUtYmY1Ny0yYmY3OWJiY2MxODcnLFxuXHRcdH0sXG5cdH0sXG59IGFzIGNvbnN0O1xuXG5leHBvcnQgY29uc3QgcGFyYW1EZWYgPSB7XG5cdHR5cGU6ICdvYmplY3QnLFxuXHRwcm9wZXJ0aWVzOiB7XG5cdFx0Y2xpcElkOiB7IHR5cGU6ICdzdHJpbmcnLCBmb3JtYXQ6ICdtaXNza2V5OmlkJyB9LFxuXHR9LFxuXHRyZXF1aXJlZDogWydjbGlwSWQnXSxcbn0gYXMgY29uc3Q7XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBkZWZhdWx0IGNsYXNzIGV4dGVuZHMgRW5kcG9pbnQ8dHlwZW9mIG1ldGEsIHR5cGVvZiBwYXJhbURlZj4geyAvLyBlc2xpbnQtZGlzYWJsZS1saW5lIGltcG9ydC9uby1kZWZhdWx0LWV4cG9ydFxuXHRjb25zdHJ1Y3Rvcihcblx0XHRASW5qZWN0KERJLmNsaXBzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIGNsaXBzUmVwb3NpdG9yeTogQ2xpcHNSZXBvc2l0b3J5LFxuXG5cdFx0QEluamVjdChESS5jbGlwRmF2b3JpdGVzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIGNsaXBGYXZvcml0ZXNSZXBvc2l0b3J5OiBDbGlwRmF2b3JpdGVzUmVwb3NpdG9yeSxcblx0KSB7XG5cdFx0c3VwZXIobWV0YSwgcGFyYW1EZWYsIGFzeW5jIChwcywgbWUpID0+IHtcblx0XHRcdGNvbnN0IGNsaXAgPSBhd2FpdCB0aGlzLmNsaXBzUmVwb3NpdG9yeS5maW5kT25lQnkoeyBpZDogcHMuY2xpcElkIH0pO1xuXHRcdFx0aWYgKGNsaXAgPT0gbnVsbCkge1xuXHRcdFx0XHR0aHJvdyBuZXcgQXBpRXJyb3IobWV0YS5lcnJvcnMubm9TdWNoQ2xpcCk7XG5cdFx0XHR9XG5cblx0XHRcdGNvbnN0IGV4aXN0ID0gYXdhaXQgdGhpcy5jbGlwRmF2b3JpdGVzUmVwb3NpdG9yeS5maW5kT25lQnkoe1xuXHRcdFx0XHRjbGlwSWQ6IGNsaXAuaWQsXG5cdFx0XHRcdHVzZXJJZDogbWUuaWQsXG5cdFx0XHR9KTtcblxuXHRcdFx0aWYgKGV4aXN0ID09IG51bGwpIHtcblx0XHRcdFx0dGhyb3cgbmV3IEFwaUVycm9yKG1ldGEuZXJyb3JzLm5vdEZhdm9yaXRlZCk7XG5cdFx0XHR9XG5cblx0XHRcdGF3YWl0IHRoaXMuY2xpcEZhdm9yaXRlc1JlcG9zaXRvcnkuZGVsZXRlKGV4aXN0LmlkKTtcblx0XHR9KTtcblx0fVxufVxuIl0sIm5hbWVzIjpbIkluamVjdCIsIkluamVjdGFibGUiLCJFbmRwb2ludCIsIkRJIiwiQXBpRXJyb3IiLCJtZXRhIiwidGFncyIsInJlcXVpcmVDcmVkZW50aWFsIiwicHJvaGliaXRNb3ZlZCIsImtpbmQiLCJlcnJvcnMiLCJub1N1Y2hDbGlwIiwibWVzc2FnZSIsImNvZGUiLCJpZCIsIm5vdEZhdm9yaXRlZCIsInBhcmFtRGVmIiwidHlwZSIsInByb3BlcnRpZXMiLCJjbGlwSWQiLCJmb3JtYXQiLCJyZXF1aXJlZCIsImNsaXBzUmVwb3NpdG9yeSIsImNsaXBGYXZvcml0ZXNSZXBvc2l0b3J5IiwicHMiLCJtZSIsImNsaXAiLCJmaW5kT25lQnkiLCJleGlzdCIsInVzZXJJZCIsImRlbGV0ZSJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxNQUFNLEVBQUVDLFVBQVUsUUFBUSxpQkFBaUI7QUFFcEQsU0FBU0MsUUFBUSxRQUFRLHlCQUFnQztBQUN6RCxTQUFTQyxFQUFFLFFBQVEsNEJBQWtCO0FBQ3JDLFNBQVNDLFFBQVEsUUFBUSxpQkFBaUI7QUFFMUMsT0FBTyxNQUFNQyxPQUFPO0lBQ25CQyxNQUFNO1FBQUM7S0FBTztJQUVkQyxtQkFBbUI7SUFFbkJDLGVBQWU7SUFFZkMsTUFBTTtJQUVOQyxRQUFRO1FBQ1BDLFlBQVk7WUFDWEMsU0FBUztZQUNUQyxNQUFNO1lBQ05DLElBQUk7UUFDTDtRQUVBQyxjQUFjO1lBQ2JILFNBQVM7WUFDVEMsTUFBTTtZQUNOQyxJQUFJO1FBQ0w7SUFDRDtBQUNELEVBQVc7QUFFWCxPQUFPLE1BQU1FLFdBQVc7SUFDdkJDLE1BQU07SUFDTkMsWUFBWTtRQUNYQyxRQUFRO1lBQUVGLE1BQU07WUFBVUcsUUFBUTtRQUFhO0lBQ2hEO0lBQ0FDLFVBQVU7UUFBQztLQUFTO0FBQ3JCLEVBQVc7QUFHWCxlQUFlLHFCQUFjbkI7OztJQUM1QixZQUNDLEFBQ1FvQixlQUFnQyxFQUV4QyxBQUNRQyx1QkFBZ0QsQ0FDdkQ7UUFDRCxLQUFLLENBQUNsQixNQUFNVyxVQUFVLE9BQU9RLElBQUlDO1lBQ2hDLE1BQU1DLE9BQU8sTUFBTSxJQUFJLENBQUNKLGVBQWUsQ0FBQ0ssU0FBUyxDQUFDO2dCQUFFYixJQUFJVSxHQUFHTCxNQUFNO1lBQUM7WUFDbEUsSUFBSU8sUUFBUSxNQUFNO2dCQUNqQixNQUFNLElBQUl0QixTQUFTQyxLQUFLSyxNQUFNLENBQUNDLFVBQVU7WUFDMUM7WUFFQSxNQUFNaUIsUUFBUSxNQUFNLElBQUksQ0FBQ0wsdUJBQXVCLENBQUNJLFNBQVMsQ0FBQztnQkFDMURSLFFBQVFPLEtBQUtaLEVBQUU7Z0JBQ2ZlLFFBQVFKLEdBQUdYLEVBQUU7WUFDZDtZQUVBLElBQUljLFNBQVMsTUFBTTtnQkFDbEIsTUFBTSxJQUFJeEIsU0FBU0MsS0FBS0ssTUFBTSxDQUFDSyxZQUFZO1lBQzVDO1lBRUEsTUFBTSxJQUFJLENBQUNRLHVCQUF1QixDQUFDTyxNQUFNLENBQUNGLE1BQU1kLEVBQUU7UUFDbkQsU0FyQlFRLGtCQUFBQSxzQkFHQUMsMEJBQUFBO0lBbUJUO0FBQ0Q7OzsyQkF4QmFEOzJCQUdBQyJ9