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
        'users',
        'gallery'
    ],
    description: 'Show all gallery posts by the given user.',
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
        userId: {
            type: 'string',
            format: 'misskey:id'
        },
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
    required: [
        'userId'
    ]
};
export default class _class extends Endpoint {
    galleryPostsRepository;
    galleryPostEntityService;
    queryService;
    constructor(galleryPostsRepository, galleryPostEntityService, queryService){
        super(meta, paramDef, async (ps, me)=>{
            const query = this.queryService.makePaginationQuery(this.galleryPostsRepository.createQueryBuilder('post'), ps.sinceId, ps.untilId, ps.sinceDate, ps.untilDate).andWhere('post.userId = :userId', {
                userId: ps.userId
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

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy91c2Vycy9nYWxsZXJ5L3Bvc3RzLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBJbmplY3QsIEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgeyBFbmRwb2ludCB9IGZyb20gJ0Avc2VydmVyL2FwaS9lbmRwb2ludC1iYXNlLmpzJztcbmltcG9ydCB0eXBlIHsgR2FsbGVyeVBvc3RzUmVwb3NpdG9yeSB9IGZyb20gJ0AvbW9kZWxzL18uanMnO1xuaW1wb3J0IHsgUXVlcnlTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL1F1ZXJ5U2VydmljZS5qcyc7XG5pbXBvcnQgeyBHYWxsZXJ5UG9zdEVudGl0eVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvZW50aXRpZXMvR2FsbGVyeVBvc3RFbnRpdHlTZXJ2aWNlLmpzJztcbmltcG9ydCB7IERJIH0gZnJvbSAnQC9kaS1zeW1ib2xzLmpzJztcblxuZXhwb3J0IGNvbnN0IG1ldGEgPSB7XG5cdHRhZ3M6IFsndXNlcnMnLCAnZ2FsbGVyeSddLFxuXG5cdGRlc2NyaXB0aW9uOiAnU2hvdyBhbGwgZ2FsbGVyeSBwb3N0cyBieSB0aGUgZ2l2ZW4gdXNlci4nLFxuXG5cdHJlczoge1xuXHRcdHR5cGU6ICdhcnJheScsXG5cdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0aXRlbXM6IHtcblx0XHRcdHR5cGU6ICdvYmplY3QnLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRyZWY6ICdHYWxsZXJ5UG9zdCcsXG5cdFx0fSxcblx0fSxcbn0gYXMgY29uc3Q7XG5cbmV4cG9ydCBjb25zdCBwYXJhbURlZiA9IHtcblx0dHlwZTogJ29iamVjdCcsXG5cdHByb3BlcnRpZXM6IHtcblx0XHR1c2VySWQ6IHsgdHlwZTogJ3N0cmluZycsIGZvcm1hdDogJ21pc3NrZXk6aWQnIH0sXG5cdFx0bGltaXQ6IHsgdHlwZTogJ2ludGVnZXInLCBtaW5pbXVtOiAxLCBtYXhpbXVtOiAxMDAsIGRlZmF1bHQ6IDEwIH0sXG5cdFx0c2luY2VJZDogeyB0eXBlOiAnc3RyaW5nJywgZm9ybWF0OiAnbWlzc2tleTppZCcgfSxcblx0XHR1bnRpbElkOiB7IHR5cGU6ICdzdHJpbmcnLCBmb3JtYXQ6ICdtaXNza2V5OmlkJyB9LFxuXHRcdHNpbmNlRGF0ZTogeyB0eXBlOiAnaW50ZWdlcicgfSxcblx0XHR1bnRpbERhdGU6IHsgdHlwZTogJ2ludGVnZXInIH0sXG5cdH0sXG5cdHJlcXVpcmVkOiBbJ3VzZXJJZCddLFxufSBhcyBjb25zdDtcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGRlZmF1bHQgY2xhc3MgZXh0ZW5kcyBFbmRwb2ludDx0eXBlb2YgbWV0YSwgdHlwZW9mIHBhcmFtRGVmPiB7IC8vIGVzbGludC1kaXNhYmxlLWxpbmUgaW1wb3J0L25vLWRlZmF1bHQtZXhwb3J0XG5cdGNvbnN0cnVjdG9yKFxuXHRcdEBJbmplY3QoREkuZ2FsbGVyeVBvc3RzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIGdhbGxlcnlQb3N0c1JlcG9zaXRvcnk6IEdhbGxlcnlQb3N0c1JlcG9zaXRvcnksXG5cblx0XHRwcml2YXRlIGdhbGxlcnlQb3N0RW50aXR5U2VydmljZTogR2FsbGVyeVBvc3RFbnRpdHlTZXJ2aWNlLFxuXHRcdHByaXZhdGUgcXVlcnlTZXJ2aWNlOiBRdWVyeVNlcnZpY2UsXG5cdCkge1xuXHRcdHN1cGVyKG1ldGEsIHBhcmFtRGVmLCBhc3luYyAocHMsIG1lKSA9PiB7XG5cdFx0XHRjb25zdCBxdWVyeSA9IHRoaXMucXVlcnlTZXJ2aWNlLm1ha2VQYWdpbmF0aW9uUXVlcnkodGhpcy5nYWxsZXJ5UG9zdHNSZXBvc2l0b3J5LmNyZWF0ZVF1ZXJ5QnVpbGRlcigncG9zdCcpLCBwcy5zaW5jZUlkLCBwcy51bnRpbElkLCBwcy5zaW5jZURhdGUsIHBzLnVudGlsRGF0ZSlcblx0XHRcdFx0LmFuZFdoZXJlKCdwb3N0LnVzZXJJZCA9IDp1c2VySWQnLCB7IHVzZXJJZDogcHMudXNlcklkIH0pO1xuXG5cdFx0XHRjb25zdCBwb3N0cyA9IGF3YWl0IHF1ZXJ5XG5cdFx0XHRcdC5saW1pdChwcy5saW1pdClcblx0XHRcdFx0LmdldE1hbnkoKTtcblxuXHRcdFx0cmV0dXJuIGF3YWl0IHRoaXMuZ2FsbGVyeVBvc3RFbnRpdHlTZXJ2aWNlLnBhY2tNYW55KHBvc3RzLCBtZSk7XG5cdFx0fSk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJJbmplY3QiLCJJbmplY3RhYmxlIiwiRW5kcG9pbnQiLCJRdWVyeVNlcnZpY2UiLCJHYWxsZXJ5UG9zdEVudGl0eVNlcnZpY2UiLCJESSIsIm1ldGEiLCJ0YWdzIiwiZGVzY3JpcHRpb24iLCJyZXMiLCJ0eXBlIiwib3B0aW9uYWwiLCJudWxsYWJsZSIsIml0ZW1zIiwicmVmIiwicGFyYW1EZWYiLCJwcm9wZXJ0aWVzIiwidXNlcklkIiwiZm9ybWF0IiwibGltaXQiLCJtaW5pbXVtIiwibWF4aW11bSIsImRlZmF1bHQiLCJzaW5jZUlkIiwidW50aWxJZCIsInNpbmNlRGF0ZSIsInVudGlsRGF0ZSIsInJlcXVpcmVkIiwiZ2FsbGVyeVBvc3RzUmVwb3NpdG9yeSIsImdhbGxlcnlQb3N0RW50aXR5U2VydmljZSIsInF1ZXJ5U2VydmljZSIsInBzIiwibWUiLCJxdWVyeSIsIm1ha2VQYWdpbmF0aW9uUXVlcnkiLCJjcmVhdGVRdWVyeUJ1aWxkZXIiLCJhbmRXaGVyZSIsInBvc3RzIiwiZ2V0TWFueSIsInBhY2tNYW55Il0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLE1BQU0sRUFBRUMsVUFBVSxRQUFRLGlCQUFpQjtBQUNwRCxTQUFTQyxRQUFRLFFBQVEsNEJBQWdDO0FBRXpELFNBQVNDLFlBQVksUUFBUSxzQ0FBeUI7QUFDdEQsU0FBU0Msd0JBQXdCLFFBQVEsMkRBQThDO0FBQ3ZGLFNBQVNDLEVBQUUsUUFBUSwrQkFBa0I7QUFFckMsT0FBTyxNQUFNQyxPQUFPO0lBQ25CQyxNQUFNO1FBQUM7UUFBUztLQUFVO0lBRTFCQyxhQUFhO0lBRWJDLEtBQUs7UUFDSkMsTUFBTTtRQUNOQyxVQUFVO1FBQU9DLFVBQVU7UUFDM0JDLE9BQU87WUFDTkgsTUFBTTtZQUNOQyxVQUFVO1lBQU9DLFVBQVU7WUFDM0JFLEtBQUs7UUFDTjtJQUNEO0FBQ0QsRUFBVztBQUVYLE9BQU8sTUFBTUMsV0FBVztJQUN2QkwsTUFBTTtJQUNOTSxZQUFZO1FBQ1hDLFFBQVE7WUFBRVAsTUFBTTtZQUFVUSxRQUFRO1FBQWE7UUFDL0NDLE9BQU87WUFBRVQsTUFBTTtZQUFXVSxTQUFTO1lBQUdDLFNBQVM7WUFBS0MsU0FBUztRQUFHO1FBQ2hFQyxTQUFTO1lBQUViLE1BQU07WUFBVVEsUUFBUTtRQUFhO1FBQ2hETSxTQUFTO1lBQUVkLE1BQU07WUFBVVEsUUFBUTtRQUFhO1FBQ2hETyxXQUFXO1lBQUVmLE1BQU07UUFBVTtRQUM3QmdCLFdBQVc7WUFBRWhCLE1BQU07UUFBVTtJQUM5QjtJQUNBaUIsVUFBVTtRQUFDO0tBQVM7QUFDckIsRUFBVztBQUdYLGVBQWUscUJBQWN6Qjs7OztJQUM1QixZQUNDLEFBQ1EwQixzQkFBOEMsRUFFdEQsQUFBUUMsd0JBQWtELEVBQzFELEFBQVFDLFlBQTBCLENBQ2pDO1FBQ0QsS0FBSyxDQUFDeEIsTUFBTVMsVUFBVSxPQUFPZ0IsSUFBSUM7WUFDaEMsTUFBTUMsUUFBUSxJQUFJLENBQUNILFlBQVksQ0FBQ0ksbUJBQW1CLENBQUMsSUFBSSxDQUFDTixzQkFBc0IsQ0FBQ08sa0JBQWtCLENBQUMsU0FBU0osR0FBR1IsT0FBTyxFQUFFUSxHQUFHUCxPQUFPLEVBQUVPLEdBQUdOLFNBQVMsRUFBRU0sR0FBR0wsU0FBUyxFQUM1SlUsUUFBUSxDQUFDLHlCQUF5QjtnQkFBRW5CLFFBQVFjLEdBQUdkLE1BQU07WUFBQztZQUV4RCxNQUFNb0IsUUFBUSxNQUFNSixNQUNsQmQsS0FBSyxDQUFDWSxHQUFHWixLQUFLLEVBQ2RtQixPQUFPO1lBRVQsT0FBTyxNQUFNLElBQUksQ0FBQ1Qsd0JBQXdCLENBQUNVLFFBQVEsQ0FBQ0YsT0FBT0w7UUFDNUQsU0FkUUoseUJBQUFBLDZCQUVBQywyQkFBQUEsK0JBQ0FDLGVBQUFBO0lBWVQ7QUFDRDs7OzJCQWpCYUYifQ==