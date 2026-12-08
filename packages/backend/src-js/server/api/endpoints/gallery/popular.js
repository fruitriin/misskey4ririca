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
import { GalleryPostEntityService } from "../../../../core/entities/GalleryPostEntityService.js";
import { DI } from "../../../../di-symbols.js";
export const meta = {
    tags: [
        'gallery'
    ],
    requireCredential: false,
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
    properties: {},
    required: []
};
export default class _class extends Endpoint {
    galleryPostsRepository;
    galleryPostEntityService;
    constructor(galleryPostsRepository, galleryPostEntityService){
        super(meta, paramDef, async (ps, me)=>{
            const query = this.galleryPostsRepository.createQueryBuilder('post').andWhere('post.likedCount > 0').orderBy('post.likedCount', 'DESC');
            const posts = await query.limit(10).getMany();
            return await this.galleryPostEntityService.packMany(posts, me);
        }), this.galleryPostsRepository = galleryPostsRepository, this.galleryPostEntityService = galleryPostEntityService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.galleryPostsRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof GalleryPostsRepository === "undefined" ? Object : GalleryPostsRepository,
        typeof GalleryPostEntityService === "undefined" ? Object : GalleryPostEntityService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9nYWxsZXJ5L3BvcHVsYXIudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEluamVjdCwgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB7IEVuZHBvaW50IH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL2VuZHBvaW50LWJhc2UuanMnO1xuaW1wb3J0IHR5cGUgeyBHYWxsZXJ5UG9zdHNSZXBvc2l0b3J5IH0gZnJvbSAnQC9tb2RlbHMvXy5qcyc7XG5pbXBvcnQgeyBHYWxsZXJ5UG9zdEVudGl0eVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvZW50aXRpZXMvR2FsbGVyeVBvc3RFbnRpdHlTZXJ2aWNlLmpzJztcbmltcG9ydCB7IERJIH0gZnJvbSAnQC9kaS1zeW1ib2xzLmpzJztcblxuZXhwb3J0IGNvbnN0IG1ldGEgPSB7XG5cdHRhZ3M6IFsnZ2FsbGVyeSddLFxuXG5cdHJlcXVpcmVDcmVkZW50aWFsOiBmYWxzZSxcblxuXHRyZXM6IHtcblx0XHR0eXBlOiAnYXJyYXknLFxuXHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdGl0ZW1zOiB7XG5cdFx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0cmVmOiAnR2FsbGVyeVBvc3QnLFxuXHRcdH0sXG5cdH0sXG59IGFzIGNvbnN0O1xuXG5leHBvcnQgY29uc3QgcGFyYW1EZWYgPSB7XG5cdHR5cGU6ICdvYmplY3QnLFxuXHRwcm9wZXJ0aWVzOiB7fSxcblx0cmVxdWlyZWQ6IFtdLFxufSBhcyBjb25zdDtcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGRlZmF1bHQgY2xhc3MgZXh0ZW5kcyBFbmRwb2ludDx0eXBlb2YgbWV0YSwgdHlwZW9mIHBhcmFtRGVmPiB7IC8vIGVzbGludC1kaXNhYmxlLWxpbmUgaW1wb3J0L25vLWRlZmF1bHQtZXhwb3J0XG5cdGNvbnN0cnVjdG9yKFxuXHRcdEBJbmplY3QoREkuZ2FsbGVyeVBvc3RzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIGdhbGxlcnlQb3N0c1JlcG9zaXRvcnk6IEdhbGxlcnlQb3N0c1JlcG9zaXRvcnksXG5cblx0XHRwcml2YXRlIGdhbGxlcnlQb3N0RW50aXR5U2VydmljZTogR2FsbGVyeVBvc3RFbnRpdHlTZXJ2aWNlLFxuXHQpIHtcblx0XHRzdXBlcihtZXRhLCBwYXJhbURlZiwgYXN5bmMgKHBzLCBtZSkgPT4ge1xuXHRcdFx0Y29uc3QgcXVlcnkgPSB0aGlzLmdhbGxlcnlQb3N0c1JlcG9zaXRvcnkuY3JlYXRlUXVlcnlCdWlsZGVyKCdwb3N0Jylcblx0XHRcdFx0LmFuZFdoZXJlKCdwb3N0Lmxpa2VkQ291bnQgPiAwJylcblx0XHRcdFx0Lm9yZGVyQnkoJ3Bvc3QubGlrZWRDb3VudCcsICdERVNDJyk7XG5cblx0XHRcdGNvbnN0IHBvc3RzID0gYXdhaXQgcXVlcnkubGltaXQoMTApLmdldE1hbnkoKTtcblxuXHRcdFx0cmV0dXJuIGF3YWl0IHRoaXMuZ2FsbGVyeVBvc3RFbnRpdHlTZXJ2aWNlLnBhY2tNYW55KHBvc3RzLCBtZSk7XG5cdFx0fSk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJJbmplY3QiLCJJbmplY3RhYmxlIiwiRW5kcG9pbnQiLCJHYWxsZXJ5UG9zdEVudGl0eVNlcnZpY2UiLCJESSIsIm1ldGEiLCJ0YWdzIiwicmVxdWlyZUNyZWRlbnRpYWwiLCJyZXMiLCJ0eXBlIiwib3B0aW9uYWwiLCJudWxsYWJsZSIsIml0ZW1zIiwicmVmIiwicGFyYW1EZWYiLCJwcm9wZXJ0aWVzIiwicmVxdWlyZWQiLCJnYWxsZXJ5UG9zdHNSZXBvc2l0b3J5IiwiZ2FsbGVyeVBvc3RFbnRpdHlTZXJ2aWNlIiwicHMiLCJtZSIsInF1ZXJ5IiwiY3JlYXRlUXVlcnlCdWlsZGVyIiwiYW5kV2hlcmUiLCJvcmRlckJ5IiwicG9zdHMiLCJsaW1pdCIsImdldE1hbnkiLCJwYWNrTWFueSJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxNQUFNLEVBQUVDLFVBQVUsUUFBUSxpQkFBaUI7QUFDcEQsU0FBU0MsUUFBUSxRQUFRLHlCQUFnQztBQUV6RCxTQUFTQyx3QkFBd0IsUUFBUSx3REFBOEM7QUFDdkYsU0FBU0MsRUFBRSxRQUFRLDRCQUFrQjtBQUVyQyxPQUFPLE1BQU1DLE9BQU87SUFDbkJDLE1BQU07UUFBQztLQUFVO0lBRWpCQyxtQkFBbUI7SUFFbkJDLEtBQUs7UUFDSkMsTUFBTTtRQUNOQyxVQUFVO1FBQU9DLFVBQVU7UUFDM0JDLE9BQU87WUFDTkgsTUFBTTtZQUNOQyxVQUFVO1lBQU9DLFVBQVU7WUFDM0JFLEtBQUs7UUFDTjtJQUNEO0FBQ0QsRUFBVztBQUVYLE9BQU8sTUFBTUMsV0FBVztJQUN2QkwsTUFBTTtJQUNOTSxZQUFZLENBQUM7SUFDYkMsVUFBVSxFQUFFO0FBQ2IsRUFBVztBQUdYLGVBQWUscUJBQWNkOzs7SUFDNUIsWUFDQyxBQUNRZSxzQkFBOEMsRUFFdEQsQUFBUUMsd0JBQWtELENBQ3pEO1FBQ0QsS0FBSyxDQUFDYixNQUFNUyxVQUFVLE9BQU9LLElBQUlDO1lBQ2hDLE1BQU1DLFFBQVEsSUFBSSxDQUFDSixzQkFBc0IsQ0FBQ0ssa0JBQWtCLENBQUMsUUFDM0RDLFFBQVEsQ0FBQyx1QkFDVEMsT0FBTyxDQUFDLG1CQUFtQjtZQUU3QixNQUFNQyxRQUFRLE1BQU1KLE1BQU1LLEtBQUssQ0FBQyxJQUFJQyxPQUFPO1lBRTNDLE9BQU8sTUFBTSxJQUFJLENBQUNULHdCQUF3QixDQUFDVSxRQUFRLENBQUNILE9BQU9MO1FBQzVELFNBWlFILHlCQUFBQSw2QkFFQUMsMkJBQUFBO0lBV1Q7QUFDRDs7OzJCQWZhRCJ9