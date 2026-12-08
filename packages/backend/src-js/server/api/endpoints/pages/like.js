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
import { IdService } from "../../../../core/IdService.js";
import { Endpoint } from "../../endpoint-base.js";
import { DI } from "../../../../di-symbols.js";
import { ApiError } from "../../error.js";
export const meta = {
    tags: [
        'pages'
    ],
    requireCredential: true,
    prohibitMoved: true,
    kind: 'write:page-likes',
    errors: {
        noSuchPage: {
            message: 'No such page.',
            code: 'NO_SUCH_PAGE',
            id: 'cc98a8a2-0dc3-4123-b198-62c71df18ed3'
        },
        yourPage: {
            message: 'You cannot like your page.',
            code: 'YOUR_PAGE',
            id: '28800466-e6db-40f2-8fae-bf9e82aa92b8'
        },
        alreadyLiked: {
            message: 'The page has already been liked.',
            code: 'ALREADY_LIKED',
            id: 'd4c1edbe-7da2-4eae-8714-1acfd2d63941'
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
    pagesRepository;
    pageLikesRepository;
    idService;
    constructor(pagesRepository, pageLikesRepository, idService){
        super(meta, paramDef, async (ps, me)=>{
            const page = await this.pagesRepository.findOneBy({
                id: ps.pageId
            });
            if (page == null) {
                throw new ApiError(meta.errors.noSuchPage);
            }
            if (page.userId === me.id) {
                throw new ApiError(meta.errors.yourPage);
            }
            // if already liked
            const exist = await this.pageLikesRepository.exists({
                where: {
                    pageId: page.id,
                    userId: me.id
                }
            });
            if (exist) {
                throw new ApiError(meta.errors.alreadyLiked);
            }
            // Create like
            await this.pageLikesRepository.insert({
                id: this.idService.gen(),
                pageId: page.id,
                userId: me.id
            });
            this.pagesRepository.increment({
                id: page.id
            }, 'likedCount', 1);
        }), this.pagesRepository = pagesRepository, this.pageLikesRepository = pageLikesRepository, this.idService = idService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.pagesRepository)),
    _ts_param(1, Inject(DI.pageLikesRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof PagesRepository === "undefined" ? Object : PagesRepository,
        typeof PageLikesRepository === "undefined" ? Object : PageLikesRepository,
        typeof IdService === "undefined" ? Object : IdService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9wYWdlcy9saWtlLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBJbmplY3QsIEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgdHlwZSB7IFBhZ2VzUmVwb3NpdG9yeSwgUGFnZUxpa2VzUmVwb3NpdG9yeSB9IGZyb20gJ0AvbW9kZWxzL18uanMnO1xuaW1wb3J0IHsgSWRTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL0lkU2VydmljZS5qcyc7XG5pbXBvcnQgeyBFbmRwb2ludCB9IGZyb20gJ0Avc2VydmVyL2FwaS9lbmRwb2ludC1iYXNlLmpzJztcbmltcG9ydCB7IERJIH0gZnJvbSAnQC9kaS1zeW1ib2xzLmpzJztcbmltcG9ydCB7IEFwaUVycm9yIH0gZnJvbSAnLi4vLi4vZXJyb3IuanMnO1xuXG5leHBvcnQgY29uc3QgbWV0YSA9IHtcblx0dGFnczogWydwYWdlcyddLFxuXG5cdHJlcXVpcmVDcmVkZW50aWFsOiB0cnVlLFxuXG5cdHByb2hpYml0TW92ZWQ6IHRydWUsXG5cblx0a2luZDogJ3dyaXRlOnBhZ2UtbGlrZXMnLFxuXG5cdGVycm9yczoge1xuXHRcdG5vU3VjaFBhZ2U6IHtcblx0XHRcdG1lc3NhZ2U6ICdObyBzdWNoIHBhZ2UuJyxcblx0XHRcdGNvZGU6ICdOT19TVUNIX1BBR0UnLFxuXHRcdFx0aWQ6ICdjYzk4YThhMi0wZGMzLTQxMjMtYjE5OC02MmM3MWRmMThlZDMnLFxuXHRcdH0sXG5cblx0XHR5b3VyUGFnZToge1xuXHRcdFx0bWVzc2FnZTogJ1lvdSBjYW5ub3QgbGlrZSB5b3VyIHBhZ2UuJyxcblx0XHRcdGNvZGU6ICdZT1VSX1BBR0UnLFxuXHRcdFx0aWQ6ICcyODgwMDQ2Ni1lNmRiLTQwZjItOGZhZS1iZjllODJhYTkyYjgnLFxuXHRcdH0sXG5cblx0XHRhbHJlYWR5TGlrZWQ6IHtcblx0XHRcdG1lc3NhZ2U6ICdUaGUgcGFnZSBoYXMgYWxyZWFkeSBiZWVuIGxpa2VkLicsXG5cdFx0XHRjb2RlOiAnQUxSRUFEWV9MSUtFRCcsXG5cdFx0XHRpZDogJ2Q0YzFlZGJlLTdkYTItNGVhZS04NzE0LTFhY2ZkMmQ2Mzk0MScsXG5cdFx0fSxcblx0fSxcbn0gYXMgY29uc3Q7XG5cbmV4cG9ydCBjb25zdCBwYXJhbURlZiA9IHtcblx0dHlwZTogJ29iamVjdCcsXG5cdHByb3BlcnRpZXM6IHtcblx0XHRwYWdlSWQ6IHsgdHlwZTogJ3N0cmluZycsIGZvcm1hdDogJ21pc3NrZXk6aWQnIH0sXG5cdH0sXG5cdHJlcXVpcmVkOiBbJ3BhZ2VJZCddLFxufSBhcyBjb25zdDtcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGRlZmF1bHQgY2xhc3MgZXh0ZW5kcyBFbmRwb2ludDx0eXBlb2YgbWV0YSwgdHlwZW9mIHBhcmFtRGVmPiB7IC8vIGVzbGludC1kaXNhYmxlLWxpbmUgaW1wb3J0L25vLWRlZmF1bHQtZXhwb3J0XG5cdGNvbnN0cnVjdG9yKFxuXHRcdEBJbmplY3QoREkucGFnZXNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgcGFnZXNSZXBvc2l0b3J5OiBQYWdlc1JlcG9zaXRvcnksXG5cblx0XHRASW5qZWN0KERJLnBhZ2VMaWtlc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSBwYWdlTGlrZXNSZXBvc2l0b3J5OiBQYWdlTGlrZXNSZXBvc2l0b3J5LFxuXG5cdFx0cHJpdmF0ZSBpZFNlcnZpY2U6IElkU2VydmljZSxcblx0KSB7XG5cdFx0c3VwZXIobWV0YSwgcGFyYW1EZWYsIGFzeW5jIChwcywgbWUpID0+IHtcblx0XHRcdGNvbnN0IHBhZ2UgPSBhd2FpdCB0aGlzLnBhZ2VzUmVwb3NpdG9yeS5maW5kT25lQnkoeyBpZDogcHMucGFnZUlkIH0pO1xuXHRcdFx0aWYgKHBhZ2UgPT0gbnVsbCkge1xuXHRcdFx0XHR0aHJvdyBuZXcgQXBpRXJyb3IobWV0YS5lcnJvcnMubm9TdWNoUGFnZSk7XG5cdFx0XHR9XG5cblx0XHRcdGlmIChwYWdlLnVzZXJJZCA9PT0gbWUuaWQpIHtcblx0XHRcdFx0dGhyb3cgbmV3IEFwaUVycm9yKG1ldGEuZXJyb3JzLnlvdXJQYWdlKTtcblx0XHRcdH1cblxuXHRcdFx0Ly8gaWYgYWxyZWFkeSBsaWtlZFxuXHRcdFx0Y29uc3QgZXhpc3QgPSBhd2FpdCB0aGlzLnBhZ2VMaWtlc1JlcG9zaXRvcnkuZXhpc3RzKHtcblx0XHRcdFx0d2hlcmU6IHtcblx0XHRcdFx0XHRwYWdlSWQ6IHBhZ2UuaWQsXG5cdFx0XHRcdFx0dXNlcklkOiBtZS5pZCxcblx0XHRcdFx0fSxcblx0XHRcdH0pO1xuXG5cdFx0XHRpZiAoZXhpc3QpIHtcblx0XHRcdFx0dGhyb3cgbmV3IEFwaUVycm9yKG1ldGEuZXJyb3JzLmFscmVhZHlMaWtlZCk7XG5cdFx0XHR9XG5cblx0XHRcdC8vIENyZWF0ZSBsaWtlXG5cdFx0XHRhd2FpdCB0aGlzLnBhZ2VMaWtlc1JlcG9zaXRvcnkuaW5zZXJ0KHtcblx0XHRcdFx0aWQ6IHRoaXMuaWRTZXJ2aWNlLmdlbigpLFxuXHRcdFx0XHRwYWdlSWQ6IHBhZ2UuaWQsXG5cdFx0XHRcdHVzZXJJZDogbWUuaWQsXG5cdFx0XHR9KTtcblxuXHRcdFx0dGhpcy5wYWdlc1JlcG9zaXRvcnkuaW5jcmVtZW50KHsgaWQ6IHBhZ2UuaWQgfSwgJ2xpa2VkQ291bnQnLCAxKTtcblx0XHR9KTtcblx0fVxufVxuIl0sIm5hbWVzIjpbIkluamVjdCIsIkluamVjdGFibGUiLCJJZFNlcnZpY2UiLCJFbmRwb2ludCIsIkRJIiwiQXBpRXJyb3IiLCJtZXRhIiwidGFncyIsInJlcXVpcmVDcmVkZW50aWFsIiwicHJvaGliaXRNb3ZlZCIsImtpbmQiLCJlcnJvcnMiLCJub1N1Y2hQYWdlIiwibWVzc2FnZSIsImNvZGUiLCJpZCIsInlvdXJQYWdlIiwiYWxyZWFkeUxpa2VkIiwicGFyYW1EZWYiLCJ0eXBlIiwicHJvcGVydGllcyIsInBhZ2VJZCIsImZvcm1hdCIsInJlcXVpcmVkIiwicGFnZXNSZXBvc2l0b3J5IiwicGFnZUxpa2VzUmVwb3NpdG9yeSIsImlkU2VydmljZSIsInBzIiwibWUiLCJwYWdlIiwiZmluZE9uZUJ5IiwidXNlcklkIiwiZXhpc3QiLCJleGlzdHMiLCJ3aGVyZSIsImluc2VydCIsImdlbiIsImluY3JlbWVudCJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxNQUFNLEVBQUVDLFVBQVUsUUFBUSxpQkFBaUI7QUFFcEQsU0FBU0MsU0FBUyxRQUFRLGdDQUFzQjtBQUNoRCxTQUFTQyxRQUFRLFFBQVEseUJBQWdDO0FBQ3pELFNBQVNDLEVBQUUsUUFBUSw0QkFBa0I7QUFDckMsU0FBU0MsUUFBUSxRQUFRLGlCQUFpQjtBQUUxQyxPQUFPLE1BQU1DLE9BQU87SUFDbkJDLE1BQU07UUFBQztLQUFRO0lBRWZDLG1CQUFtQjtJQUVuQkMsZUFBZTtJQUVmQyxNQUFNO0lBRU5DLFFBQVE7UUFDUEMsWUFBWTtZQUNYQyxTQUFTO1lBQ1RDLE1BQU07WUFDTkMsSUFBSTtRQUNMO1FBRUFDLFVBQVU7WUFDVEgsU0FBUztZQUNUQyxNQUFNO1lBQ05DLElBQUk7UUFDTDtRQUVBRSxjQUFjO1lBQ2JKLFNBQVM7WUFDVEMsTUFBTTtZQUNOQyxJQUFJO1FBQ0w7SUFDRDtBQUNELEVBQVc7QUFFWCxPQUFPLE1BQU1HLFdBQVc7SUFDdkJDLE1BQU07SUFDTkMsWUFBWTtRQUNYQyxRQUFRO1lBQUVGLE1BQU07WUFBVUcsUUFBUTtRQUFhO0lBQ2hEO0lBQ0FDLFVBQVU7UUFBQztLQUFTO0FBQ3JCLEVBQVc7QUFHWCxlQUFlLHFCQUFjcEI7Ozs7SUFDNUIsWUFDQyxBQUNRcUIsZUFBZ0MsRUFFeEMsQUFDUUMsbUJBQXdDLEVBRWhELEFBQVFDLFNBQW9CLENBQzNCO1FBQ0QsS0FBSyxDQUFDcEIsTUFBTVksVUFBVSxPQUFPUyxJQUFJQztZQUNoQyxNQUFNQyxPQUFPLE1BQU0sSUFBSSxDQUFDTCxlQUFlLENBQUNNLFNBQVMsQ0FBQztnQkFBRWYsSUFBSVksR0FBR04sTUFBTTtZQUFDO1lBQ2xFLElBQUlRLFFBQVEsTUFBTTtnQkFDakIsTUFBTSxJQUFJeEIsU0FBU0MsS0FBS0ssTUFBTSxDQUFDQyxVQUFVO1lBQzFDO1lBRUEsSUFBSWlCLEtBQUtFLE1BQU0sS0FBS0gsR0FBR2IsRUFBRSxFQUFFO2dCQUMxQixNQUFNLElBQUlWLFNBQVNDLEtBQUtLLE1BQU0sQ0FBQ0ssUUFBUTtZQUN4QztZQUVBLG1CQUFtQjtZQUNuQixNQUFNZ0IsUUFBUSxNQUFNLElBQUksQ0FBQ1AsbUJBQW1CLENBQUNRLE1BQU0sQ0FBQztnQkFDbkRDLE9BQU87b0JBQ05iLFFBQVFRLEtBQUtkLEVBQUU7b0JBQ2ZnQixRQUFRSCxHQUFHYixFQUFFO2dCQUNkO1lBQ0Q7WUFFQSxJQUFJaUIsT0FBTztnQkFDVixNQUFNLElBQUkzQixTQUFTQyxLQUFLSyxNQUFNLENBQUNNLFlBQVk7WUFDNUM7WUFFQSxjQUFjO1lBQ2QsTUFBTSxJQUFJLENBQUNRLG1CQUFtQixDQUFDVSxNQUFNLENBQUM7Z0JBQ3JDcEIsSUFBSSxJQUFJLENBQUNXLFNBQVMsQ0FBQ1UsR0FBRztnQkFDdEJmLFFBQVFRLEtBQUtkLEVBQUU7Z0JBQ2ZnQixRQUFRSCxHQUFHYixFQUFFO1lBQ2Q7WUFFQSxJQUFJLENBQUNTLGVBQWUsQ0FBQ2EsU0FBUyxDQUFDO2dCQUFFdEIsSUFBSWMsS0FBS2QsRUFBRTtZQUFDLEdBQUcsY0FBYztRQUMvRCxTQXJDUVMsa0JBQUFBLHNCQUdBQyxzQkFBQUEsMEJBRUFDLFlBQUFBO0lBaUNUO0FBQ0Q7OzsyQkF4Q2FGOzJCQUdBQyJ9