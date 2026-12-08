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
import { Endpoint } from "../../../endpoint-base.js";
import { QueryService } from "../../../../../core/QueryService.js";
import { GalleryPostEntityService } from "../../../../../core/entities/GalleryPostEntityService.js";
import { DI } from "../../../../../di-symbols.js";
export const meta = {
    tags: [
        'account',
        'gallery'
    ],
    requireCredential: true,
    kind: 'read:gallery',
    res: {
        type: 'array',
        optional: false,
        nullable: false,
        items: {
            type: 'object',
            optional: false,
            nullable: false,
            ref: 'GalleryPost'
        }
    }
};
export const paramDef = {
    type: 'object',
    properties: {
        limit: {
            type: 'integer',
            minimum: 1,
            maximum: 100,
            default: 10
        },
        sinceId: {
            type: 'string',
            format: 'misskey:id'
        },
        untilId: {
            type: 'string',
            format: 'misskey:id'
        },
        sinceDate: {
            type: 'integer'
        },
        untilDate: {
            type: 'integer'
        }
    },
    required: []
};
export default class _class extends Endpoint {
    galleryPostsRepository;
    galleryPostEntityService;
    queryService;
    constructor(galleryPostsRepository, galleryPostEntityService, queryService){
        super(meta, paramDef, async (ps, me)=>{
            const query = this.queryService.makePaginationQuery(this.galleryPostsRepository.createQueryBuilder('post'), ps.sinceId, ps.untilId, ps.sinceDate, ps.untilDate).andWhere('post.userId = :meId', {
                meId: me.id
            });
            const posts = await query.limit(ps.limit).getMany();
            return await this.galleryPostEntityService.packMany(posts, me);
        }), this.galleryPostsRepository = galleryPostsRepository, this.galleryPostEntityService = galleryPostEntityService, this.queryService = queryService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.galleryPostsRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof GalleryPostsRepository === "undefined" ? Object : GalleryPostsRepository,
        typeof GalleryPostEntityService === "undefined" ? Object : GalleryPostEntityService,
        typeof QueryService === "undefined" ? Object : QueryService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9pL2dhbGxlcnkvcG9zdHMudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEluamVjdCwgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB7IEVuZHBvaW50IH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL2VuZHBvaW50LWJhc2UuanMnO1xuaW1wb3J0IHR5cGUgeyBHYWxsZXJ5UG9zdHNSZXBvc2l0b3J5IH0gZnJvbSAnQC9tb2RlbHMvXy5qcyc7XG5pbXBvcnQgeyBRdWVyeVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvUXVlcnlTZXJ2aWNlLmpzJztcbmltcG9ydCB7IEdhbGxlcnlQb3N0RW50aXR5U2VydmljZSB9IGZyb20gJ0AvY29yZS9lbnRpdGllcy9HYWxsZXJ5UG9zdEVudGl0eVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuXG5leHBvcnQgY29uc3QgbWV0YSA9IHtcblx0dGFnczogWydhY2NvdW50JywgJ2dhbGxlcnknXSxcblxuXHRyZXF1aXJlQ3JlZGVudGlhbDogdHJ1ZSxcblxuXHRraW5kOiAncmVhZDpnYWxsZXJ5JyxcblxuXHRyZXM6IHtcblx0XHR0eXBlOiAnYXJyYXknLFxuXHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdGl0ZW1zOiB7XG5cdFx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0cmVmOiAnR2FsbGVyeVBvc3QnLFxuXHRcdH0sXG5cdH0sXG59IGFzIGNvbnN0O1xuXG5leHBvcnQgY29uc3QgcGFyYW1EZWYgPSB7XG5cdHR5cGU6ICdvYmplY3QnLFxuXHRwcm9wZXJ0aWVzOiB7XG5cdFx0bGltaXQ6IHsgdHlwZTogJ2ludGVnZXInLCBtaW5pbXVtOiAxLCBtYXhpbXVtOiAxMDAsIGRlZmF1bHQ6IDEwIH0sXG5cdFx0c2luY2VJZDogeyB0eXBlOiAnc3RyaW5nJywgZm9ybWF0OiAnbWlzc2tleTppZCcgfSxcblx0XHR1bnRpbElkOiB7IHR5cGU6ICdzdHJpbmcnLCBmb3JtYXQ6ICdtaXNza2V5OmlkJyB9LFxuXHRcdHNpbmNlRGF0ZTogeyB0eXBlOiAnaW50ZWdlcicgfSxcblx0XHR1bnRpbERhdGU6IHsgdHlwZTogJ2ludGVnZXInIH0sXG5cdH0sXG5cdHJlcXVpcmVkOiBbXSxcbn0gYXMgY29uc3Q7XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBkZWZhdWx0IGNsYXNzIGV4dGVuZHMgRW5kcG9pbnQ8dHlwZW9mIG1ldGEsIHR5cGVvZiBwYXJhbURlZj4geyAvLyBlc2xpbnQtZGlzYWJsZS1saW5lIGltcG9ydC9uby1kZWZhdWx0LWV4cG9ydFxuXHRjb25zdHJ1Y3Rvcihcblx0XHRASW5qZWN0KERJLmdhbGxlcnlQb3N0c1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSBnYWxsZXJ5UG9zdHNSZXBvc2l0b3J5OiBHYWxsZXJ5UG9zdHNSZXBvc2l0b3J5LFxuXG5cdFx0cHJpdmF0ZSBnYWxsZXJ5UG9zdEVudGl0eVNlcnZpY2U6IEdhbGxlcnlQb3N0RW50aXR5U2VydmljZSxcblx0XHRwcml2YXRlIHF1ZXJ5U2VydmljZTogUXVlcnlTZXJ2aWNlLFxuXHQpIHtcblx0XHRzdXBlcihtZXRhLCBwYXJhbURlZiwgYXN5bmMgKHBzLCBtZSkgPT4ge1xuXHRcdFx0Y29uc3QgcXVlcnkgPSB0aGlzLnF1ZXJ5U2VydmljZS5tYWtlUGFnaW5hdGlvblF1ZXJ5KHRoaXMuZ2FsbGVyeVBvc3RzUmVwb3NpdG9yeS5jcmVhdGVRdWVyeUJ1aWxkZXIoJ3Bvc3QnKSwgcHMuc2luY2VJZCwgcHMudW50aWxJZCwgcHMuc2luY2VEYXRlLCBwcy51bnRpbERhdGUpXG5cdFx0XHRcdC5hbmRXaGVyZSgncG9zdC51c2VySWQgPSA6bWVJZCcsIHsgbWVJZDogbWUuaWQgfSk7XG5cblx0XHRcdGNvbnN0IHBvc3RzID0gYXdhaXQgcXVlcnlcblx0XHRcdFx0LmxpbWl0KHBzLmxpbWl0KVxuXHRcdFx0XHQuZ2V0TWFueSgpO1xuXG5cdFx0XHRyZXR1cm4gYXdhaXQgdGhpcy5nYWxsZXJ5UG9zdEVudGl0eVNlcnZpY2UucGFja01hbnkocG9zdHMsIG1lKTtcblx0XHR9KTtcblx0fVxufVxuIl0sIm5hbWVzIjpbIkluamVjdCIsIkluamVjdGFibGUiLCJFbmRwb2ludCIsIlF1ZXJ5U2VydmljZSIsIkdhbGxlcnlQb3N0RW50aXR5U2VydmljZSIsIkRJIiwibWV0YSIsInRhZ3MiLCJyZXF1aXJlQ3JlZGVudGlhbCIsImtpbmQiLCJyZXMiLCJ0eXBlIiwib3B0aW9uYWwiLCJudWxsYWJsZSIsIml0ZW1zIiwicmVmIiwicGFyYW1EZWYiLCJwcm9wZXJ0aWVzIiwibGltaXQiLCJtaW5pbXVtIiwibWF4aW11bSIsImRlZmF1bHQiLCJzaW5jZUlkIiwiZm9ybWF0IiwidW50aWxJZCIsInNpbmNlRGF0ZSIsInVudGlsRGF0ZSIsInJlcXVpcmVkIiwiZ2FsbGVyeVBvc3RzUmVwb3NpdG9yeSIsImdhbGxlcnlQb3N0RW50aXR5U2VydmljZSIsInF1ZXJ5U2VydmljZSIsInBzIiwibWUiLCJxdWVyeSIsIm1ha2VQYWdpbmF0aW9uUXVlcnkiLCJjcmVhdGVRdWVyeUJ1aWxkZXIiLCJhbmRXaGVyZSIsIm1lSWQiLCJpZCIsInBvc3RzIiwiZ2V0TWFueSIsInBhY2tNYW55Il0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLE1BQU0sRUFBRUMsVUFBVSxRQUFRLGlCQUFpQjtBQUNwRCxTQUFTQyxRQUFRLFFBQVEsNEJBQWdDO0FBRXpELFNBQVNDLFlBQVksUUFBUSxzQ0FBeUI7QUFDdEQsU0FBU0Msd0JBQXdCLFFBQVEsMkRBQThDO0FBQ3ZGLFNBQVNDLEVBQUUsUUFBUSwrQkFBa0I7QUFFckMsT0FBTyxNQUFNQyxPQUFPO0lBQ25CQyxNQUFNO1FBQUM7UUFBVztLQUFVO0lBRTVCQyxtQkFBbUI7SUFFbkJDLE1BQU07SUFFTkMsS0FBSztRQUNKQyxNQUFNO1FBQ05DLFVBQVU7UUFBT0MsVUFBVTtRQUMzQkMsT0FBTztZQUNOSCxNQUFNO1lBQ05DLFVBQVU7WUFBT0MsVUFBVTtZQUMzQkUsS0FBSztRQUNOO0lBQ0Q7QUFDRCxFQUFXO0FBRVgsT0FBTyxNQUFNQyxXQUFXO0lBQ3ZCTCxNQUFNO0lBQ05NLFlBQVk7UUFDWEMsT0FBTztZQUFFUCxNQUFNO1lBQVdRLFNBQVM7WUFBR0MsU0FBUztZQUFLQyxTQUFTO1FBQUc7UUFDaEVDLFNBQVM7WUFBRVgsTUFBTTtZQUFVWSxRQUFRO1FBQWE7UUFDaERDLFNBQVM7WUFBRWIsTUFBTTtZQUFVWSxRQUFRO1FBQWE7UUFDaERFLFdBQVc7WUFBRWQsTUFBTTtRQUFVO1FBQzdCZSxXQUFXO1lBQUVmLE1BQU07UUFBVTtJQUM5QjtJQUNBZ0IsVUFBVSxFQUFFO0FBQ2IsRUFBVztBQUdYLGVBQWUscUJBQWN6Qjs7OztJQUM1QixZQUNDLEFBQ1EwQixzQkFBOEMsRUFFdEQsQUFBUUMsd0JBQWtELEVBQzFELEFBQVFDLFlBQTBCLENBQ2pDO1FBQ0QsS0FBSyxDQUFDeEIsTUFBTVUsVUFBVSxPQUFPZSxJQUFJQztZQUNoQyxNQUFNQyxRQUFRLElBQUksQ0FBQ0gsWUFBWSxDQUFDSSxtQkFBbUIsQ0FBQyxJQUFJLENBQUNOLHNCQUFzQixDQUFDTyxrQkFBa0IsQ0FBQyxTQUFTSixHQUFHVCxPQUFPLEVBQUVTLEdBQUdQLE9BQU8sRUFBRU8sR0FBR04sU0FBUyxFQUFFTSxHQUFHTCxTQUFTLEVBQzVKVSxRQUFRLENBQUMsdUJBQXVCO2dCQUFFQyxNQUFNTCxHQUFHTSxFQUFFO1lBQUM7WUFFaEQsTUFBTUMsUUFBUSxNQUFNTixNQUNsQmYsS0FBSyxDQUFDYSxHQUFHYixLQUFLLEVBQ2RzQixPQUFPO1lBRVQsT0FBTyxNQUFNLElBQUksQ0FBQ1gsd0JBQXdCLENBQUNZLFFBQVEsQ0FBQ0YsT0FBT1A7UUFDNUQsU0FkUUoseUJBQUFBLDZCQUVBQywyQkFBQUEsK0JBQ0FDLGVBQUFBO0lBWVQ7QUFDRDs7OzJCQWpCYUYifQ==