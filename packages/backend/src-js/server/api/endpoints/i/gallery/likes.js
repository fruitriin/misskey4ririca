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
import { GalleryLikeEntityService } from "../../../../../core/entities/GalleryLikeEntityService.js";
import { DI } from "../../../../../di-symbols.js";
export const meta = {
    tags: [
        'account',
        'gallery'
    ],
    requireCredential: true,
    kind: 'read:gallery-likes',
    res: {
        type: 'array',
        optional: false,
        nullable: false,
        items: {
            type: 'object',
            optional: false,
            nullable: false,
            properties: {
                id: {
                    type: 'string',
                    optional: false,
                    nullable: false,
                    format: 'id'
                },
                post: {
                    type: 'object',
                    optional: false,
                    nullable: false,
                    ref: 'GalleryPost'
                }
            }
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
    galleryLikesRepository;
    galleryLikeEntityService;
    queryService;
    constructor(galleryLikesRepository, galleryLikeEntityService, queryService){
        super(meta, paramDef, async (ps, me)=>{
            const query = this.queryService.makePaginationQuery(this.galleryLikesRepository.createQueryBuilder('like'), ps.sinceId, ps.untilId, ps.sinceDate, ps.untilDate).andWhere('like.userId = :meId', {
                meId: me.id
            }).leftJoinAndSelect('like.post', 'post');
            const likes = await query.limit(ps.limit).getMany();
            return await this.galleryLikeEntityService.packMany(likes, me);
        }), this.galleryLikesRepository = galleryLikesRepository, this.galleryLikeEntityService = galleryLikeEntityService, this.queryService = queryService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.galleryLikesRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof GalleryLikesRepository === "undefined" ? Object : GalleryLikesRepository,
        typeof GalleryLikeEntityService === "undefined" ? Object : GalleryLikeEntityService,
        typeof QueryService === "undefined" ? Object : QueryService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9pL2dhbGxlcnkvbGlrZXMudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEluamVjdCwgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB7IEVuZHBvaW50IH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL2VuZHBvaW50LWJhc2UuanMnO1xuaW1wb3J0IHR5cGUgeyBHYWxsZXJ5TGlrZXNSZXBvc2l0b3J5IH0gZnJvbSAnQC9tb2RlbHMvXy5qcyc7XG5pbXBvcnQgeyBRdWVyeVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvUXVlcnlTZXJ2aWNlLmpzJztcbmltcG9ydCB7IEdhbGxlcnlMaWtlRW50aXR5U2VydmljZSB9IGZyb20gJ0AvY29yZS9lbnRpdGllcy9HYWxsZXJ5TGlrZUVudGl0eVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuXG5leHBvcnQgY29uc3QgbWV0YSA9IHtcblx0dGFnczogWydhY2NvdW50JywgJ2dhbGxlcnknXSxcblxuXHRyZXF1aXJlQ3JlZGVudGlhbDogdHJ1ZSxcblxuXHRraW5kOiAncmVhZDpnYWxsZXJ5LWxpa2VzJyxcblxuXHRyZXM6IHtcblx0XHR0eXBlOiAnYXJyYXknLFxuXHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdGl0ZW1zOiB7XG5cdFx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0cHJvcGVydGllczoge1xuXHRcdFx0XHRpZDoge1xuXHRcdFx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0XHRcdGZvcm1hdDogJ2lkJyxcblx0XHRcdFx0fSxcblx0XHRcdFx0cG9zdDoge1xuXHRcdFx0XHRcdHR5cGU6ICdvYmplY3QnLFxuXHRcdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0XHRcdHJlZjogJ0dhbGxlcnlQb3N0Jyxcblx0XHRcdFx0fSxcblx0XHRcdH0sXG5cdFx0fSxcblx0fSxcbn0gYXMgY29uc3Q7XG5cbmV4cG9ydCBjb25zdCBwYXJhbURlZiA9IHtcblx0dHlwZTogJ29iamVjdCcsXG5cdHByb3BlcnRpZXM6IHtcblx0XHRsaW1pdDogeyB0eXBlOiAnaW50ZWdlcicsIG1pbmltdW06IDEsIG1heGltdW06IDEwMCwgZGVmYXVsdDogMTAgfSxcblx0XHRzaW5jZUlkOiB7IHR5cGU6ICdzdHJpbmcnLCBmb3JtYXQ6ICdtaXNza2V5OmlkJyB9LFxuXHRcdHVudGlsSWQ6IHsgdHlwZTogJ3N0cmluZycsIGZvcm1hdDogJ21pc3NrZXk6aWQnIH0sXG5cdFx0c2luY2VEYXRlOiB7IHR5cGU6ICdpbnRlZ2VyJyB9LFxuXHRcdHVudGlsRGF0ZTogeyB0eXBlOiAnaW50ZWdlcicgfSxcblx0fSxcblx0cmVxdWlyZWQ6IFtdLFxufSBhcyBjb25zdDtcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGRlZmF1bHQgY2xhc3MgZXh0ZW5kcyBFbmRwb2ludDx0eXBlb2YgbWV0YSwgdHlwZW9mIHBhcmFtRGVmPiB7IC8vIGVzbGludC1kaXNhYmxlLWxpbmUgaW1wb3J0L25vLWRlZmF1bHQtZXhwb3J0XG5cdGNvbnN0cnVjdG9yKFxuXHRcdEBJbmplY3QoREkuZ2FsbGVyeUxpa2VzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIGdhbGxlcnlMaWtlc1JlcG9zaXRvcnk6IEdhbGxlcnlMaWtlc1JlcG9zaXRvcnksXG5cblx0XHRwcml2YXRlIGdhbGxlcnlMaWtlRW50aXR5U2VydmljZTogR2FsbGVyeUxpa2VFbnRpdHlTZXJ2aWNlLFxuXHRcdHByaXZhdGUgcXVlcnlTZXJ2aWNlOiBRdWVyeVNlcnZpY2UsXG5cdCkge1xuXHRcdHN1cGVyKG1ldGEsIHBhcmFtRGVmLCBhc3luYyAocHMsIG1lKSA9PiB7XG5cdFx0XHRjb25zdCBxdWVyeSA9IHRoaXMucXVlcnlTZXJ2aWNlLm1ha2VQYWdpbmF0aW9uUXVlcnkodGhpcy5nYWxsZXJ5TGlrZXNSZXBvc2l0b3J5LmNyZWF0ZVF1ZXJ5QnVpbGRlcignbGlrZScpLCBwcy5zaW5jZUlkLCBwcy51bnRpbElkLCBwcy5zaW5jZURhdGUsIHBzLnVudGlsRGF0ZSlcblx0XHRcdFx0LmFuZFdoZXJlKCdsaWtlLnVzZXJJZCA9IDptZUlkJywgeyBtZUlkOiBtZS5pZCB9KVxuXHRcdFx0XHQubGVmdEpvaW5BbmRTZWxlY3QoJ2xpa2UucG9zdCcsICdwb3N0Jyk7XG5cblx0XHRcdGNvbnN0IGxpa2VzID0gYXdhaXQgcXVlcnlcblx0XHRcdFx0LmxpbWl0KHBzLmxpbWl0KVxuXHRcdFx0XHQuZ2V0TWFueSgpO1xuXG5cdFx0XHRyZXR1cm4gYXdhaXQgdGhpcy5nYWxsZXJ5TGlrZUVudGl0eVNlcnZpY2UucGFja01hbnkobGlrZXMsIG1lKTtcblx0XHR9KTtcblx0fVxufVxuIl0sIm5hbWVzIjpbIkluamVjdCIsIkluamVjdGFibGUiLCJFbmRwb2ludCIsIlF1ZXJ5U2VydmljZSIsIkdhbGxlcnlMaWtlRW50aXR5U2VydmljZSIsIkRJIiwibWV0YSIsInRhZ3MiLCJyZXF1aXJlQ3JlZGVudGlhbCIsImtpbmQiLCJyZXMiLCJ0eXBlIiwib3B0aW9uYWwiLCJudWxsYWJsZSIsIml0ZW1zIiwicHJvcGVydGllcyIsImlkIiwiZm9ybWF0IiwicG9zdCIsInJlZiIsInBhcmFtRGVmIiwibGltaXQiLCJtaW5pbXVtIiwibWF4aW11bSIsImRlZmF1bHQiLCJzaW5jZUlkIiwidW50aWxJZCIsInNpbmNlRGF0ZSIsInVudGlsRGF0ZSIsInJlcXVpcmVkIiwiZ2FsbGVyeUxpa2VzUmVwb3NpdG9yeSIsImdhbGxlcnlMaWtlRW50aXR5U2VydmljZSIsInF1ZXJ5U2VydmljZSIsInBzIiwibWUiLCJxdWVyeSIsIm1ha2VQYWdpbmF0aW9uUXVlcnkiLCJjcmVhdGVRdWVyeUJ1aWxkZXIiLCJhbmRXaGVyZSIsIm1lSWQiLCJsZWZ0Sm9pbkFuZFNlbGVjdCIsImxpa2VzIiwiZ2V0TWFueSIsInBhY2tNYW55Il0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLE1BQU0sRUFBRUMsVUFBVSxRQUFRLGlCQUFpQjtBQUNwRCxTQUFTQyxRQUFRLFFBQVEsNEJBQWdDO0FBRXpELFNBQVNDLFlBQVksUUFBUSxzQ0FBeUI7QUFDdEQsU0FBU0Msd0JBQXdCLFFBQVEsMkRBQThDO0FBQ3ZGLFNBQVNDLEVBQUUsUUFBUSwrQkFBa0I7QUFFckMsT0FBTyxNQUFNQyxPQUFPO0lBQ25CQyxNQUFNO1FBQUM7UUFBVztLQUFVO0lBRTVCQyxtQkFBbUI7SUFFbkJDLE1BQU07SUFFTkMsS0FBSztRQUNKQyxNQUFNO1FBQ05DLFVBQVU7UUFBT0MsVUFBVTtRQUMzQkMsT0FBTztZQUNOSCxNQUFNO1lBQ05DLFVBQVU7WUFBT0MsVUFBVTtZQUMzQkUsWUFBWTtnQkFDWEMsSUFBSTtvQkFDSEwsTUFBTTtvQkFDTkMsVUFBVTtvQkFBT0MsVUFBVTtvQkFDM0JJLFFBQVE7Z0JBQ1Q7Z0JBQ0FDLE1BQU07b0JBQ0xQLE1BQU07b0JBQ05DLFVBQVU7b0JBQU9DLFVBQVU7b0JBQzNCTSxLQUFLO2dCQUNOO1lBQ0Q7UUFDRDtJQUNEO0FBQ0QsRUFBVztBQUVYLE9BQU8sTUFBTUMsV0FBVztJQUN2QlQsTUFBTTtJQUNOSSxZQUFZO1FBQ1hNLE9BQU87WUFBRVYsTUFBTTtZQUFXVyxTQUFTO1lBQUdDLFNBQVM7WUFBS0MsU0FBUztRQUFHO1FBQ2hFQyxTQUFTO1lBQUVkLE1BQU07WUFBVU0sUUFBUTtRQUFhO1FBQ2hEUyxTQUFTO1lBQUVmLE1BQU07WUFBVU0sUUFBUTtRQUFhO1FBQ2hEVSxXQUFXO1lBQUVoQixNQUFNO1FBQVU7UUFDN0JpQixXQUFXO1lBQUVqQixNQUFNO1FBQVU7SUFDOUI7SUFDQWtCLFVBQVUsRUFBRTtBQUNiLEVBQVc7QUFHWCxlQUFlLHFCQUFjM0I7Ozs7SUFDNUIsWUFDQyxBQUNRNEIsc0JBQThDLEVBRXRELEFBQVFDLHdCQUFrRCxFQUMxRCxBQUFRQyxZQUEwQixDQUNqQztRQUNELEtBQUssQ0FBQzFCLE1BQU1jLFVBQVUsT0FBT2EsSUFBSUM7WUFDaEMsTUFBTUMsUUFBUSxJQUFJLENBQUNILFlBQVksQ0FBQ0ksbUJBQW1CLENBQUMsSUFBSSxDQUFDTixzQkFBc0IsQ0FBQ08sa0JBQWtCLENBQUMsU0FBU0osR0FBR1IsT0FBTyxFQUFFUSxHQUFHUCxPQUFPLEVBQUVPLEdBQUdOLFNBQVMsRUFBRU0sR0FBR0wsU0FBUyxFQUM1SlUsUUFBUSxDQUFDLHVCQUF1QjtnQkFBRUMsTUFBTUwsR0FBR2xCLEVBQUU7WUFBQyxHQUM5Q3dCLGlCQUFpQixDQUFDLGFBQWE7WUFFakMsTUFBTUMsUUFBUSxNQUFNTixNQUNsQmQsS0FBSyxDQUFDWSxHQUFHWixLQUFLLEVBQ2RxQixPQUFPO1lBRVQsT0FBTyxNQUFNLElBQUksQ0FBQ1gsd0JBQXdCLENBQUNZLFFBQVEsQ0FBQ0YsT0FBT1A7UUFDNUQsU0FmUUoseUJBQUFBLDZCQUVBQywyQkFBQUEsK0JBQ0FDLGVBQUFBO0lBYVQ7QUFDRDs7OzJCQWxCYUYifQ==