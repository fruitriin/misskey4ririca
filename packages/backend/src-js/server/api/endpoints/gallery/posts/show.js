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
import { GalleryPostEntityService } from "../../../../../core/entities/GalleryPostEntityService.js";
import { DI } from "../../../../../di-symbols.js";
import { ApiError } from "../../../error.js";
export const meta = {
    tags: [
        'gallery'
    ],
    requireCredential: false,
    errors: {
        noSuchPost: {
            message: 'No such post.',
            code: 'NO_SUCH_POST',
            id: '1137bf14-c5b0-4604-85bb-5b5371b1cd45'
        }
    },
    res: {
        type: 'object',
        optional: false,
        nullable: false,
        ref: 'GalleryPost'
    }
};
export const paramDef = {
    type: 'object',
    properties: {
        postId: {
            type: 'string',
            format: 'misskey:id'
        }
    },
    required: [
        'postId'
    ]
};
export default class _class extends Endpoint {
    galleryPostsRepository;
    galleryPostEntityService;
    constructor(galleryPostsRepository, galleryPostEntityService){
        super(meta, paramDef, async (ps, me)=>{
            const post = await this.galleryPostsRepository.findOneBy({
                id: ps.postId
            });
            if (post == null) {
                throw new ApiError(meta.errors.noSuchPost);
            }
            return await this.galleryPostEntityService.pack(post, me);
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

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9nYWxsZXJ5L3Bvc3RzL3Nob3cudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEluamVjdCwgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB7IEVuZHBvaW50IH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL2VuZHBvaW50LWJhc2UuanMnO1xuaW1wb3J0IHR5cGUgeyBHYWxsZXJ5UG9zdHNSZXBvc2l0b3J5IH0gZnJvbSAnQC9tb2RlbHMvXy5qcyc7XG5pbXBvcnQgeyBHYWxsZXJ5UG9zdEVudGl0eVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvZW50aXRpZXMvR2FsbGVyeVBvc3RFbnRpdHlTZXJ2aWNlLmpzJztcbmltcG9ydCB7IERJIH0gZnJvbSAnQC9kaS1zeW1ib2xzLmpzJztcbmltcG9ydCB7IEFwaUVycm9yIH0gZnJvbSAnLi4vLi4vLi4vZXJyb3IuanMnO1xuXG5leHBvcnQgY29uc3QgbWV0YSA9IHtcblx0dGFnczogWydnYWxsZXJ5J10sXG5cblx0cmVxdWlyZUNyZWRlbnRpYWw6IGZhbHNlLFxuXG5cdGVycm9yczoge1xuXHRcdG5vU3VjaFBvc3Q6IHtcblx0XHRcdG1lc3NhZ2U6ICdObyBzdWNoIHBvc3QuJyxcblx0XHRcdGNvZGU6ICdOT19TVUNIX1BPU1QnLFxuXHRcdFx0aWQ6ICcxMTM3YmYxNC1jNWIwLTQ2MDQtODViYi01YjUzNzFiMWNkNDUnLFxuXHRcdH0sXG5cdH0sXG5cblx0cmVzOiB7XG5cdFx0dHlwZTogJ29iamVjdCcsXG5cdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0cmVmOiAnR2FsbGVyeVBvc3QnLFxuXHR9LFxufSBhcyBjb25zdDtcblxuZXhwb3J0IGNvbnN0IHBhcmFtRGVmID0ge1xuXHR0eXBlOiAnb2JqZWN0Jyxcblx0cHJvcGVydGllczoge1xuXHRcdHBvc3RJZDogeyB0eXBlOiAnc3RyaW5nJywgZm9ybWF0OiAnbWlzc2tleTppZCcgfSxcblx0fSxcblx0cmVxdWlyZWQ6IFsncG9zdElkJ10sXG59IGFzIGNvbnN0O1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgZGVmYXVsdCBjbGFzcyBleHRlbmRzIEVuZHBvaW50PHR5cGVvZiBtZXRhLCB0eXBlb2YgcGFyYW1EZWY+IHsgLy8gZXNsaW50LWRpc2FibGUtbGluZSBpbXBvcnQvbm8tZGVmYXVsdC1leHBvcnRcblx0Y29uc3RydWN0b3IoXG5cdFx0QEluamVjdChESS5nYWxsZXJ5UG9zdHNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgZ2FsbGVyeVBvc3RzUmVwb3NpdG9yeTogR2FsbGVyeVBvc3RzUmVwb3NpdG9yeSxcblxuXHRcdHByaXZhdGUgZ2FsbGVyeVBvc3RFbnRpdHlTZXJ2aWNlOiBHYWxsZXJ5UG9zdEVudGl0eVNlcnZpY2UsXG5cdCkge1xuXHRcdHN1cGVyKG1ldGEsIHBhcmFtRGVmLCBhc3luYyAocHMsIG1lKSA9PiB7XG5cdFx0XHRjb25zdCBwb3N0ID0gYXdhaXQgdGhpcy5nYWxsZXJ5UG9zdHNSZXBvc2l0b3J5LmZpbmRPbmVCeSh7XG5cdFx0XHRcdGlkOiBwcy5wb3N0SWQsXG5cdFx0XHR9KTtcblxuXHRcdFx0aWYgKHBvc3QgPT0gbnVsbCkge1xuXHRcdFx0XHR0aHJvdyBuZXcgQXBpRXJyb3IobWV0YS5lcnJvcnMubm9TdWNoUG9zdCk7XG5cdFx0XHR9XG5cblx0XHRcdHJldHVybiBhd2FpdCB0aGlzLmdhbGxlcnlQb3N0RW50aXR5U2VydmljZS5wYWNrKHBvc3QsIG1lKTtcblx0XHR9KTtcblx0fVxufVxuIl0sIm5hbWVzIjpbIkluamVjdCIsIkluamVjdGFibGUiLCJFbmRwb2ludCIsIkdhbGxlcnlQb3N0RW50aXR5U2VydmljZSIsIkRJIiwiQXBpRXJyb3IiLCJtZXRhIiwidGFncyIsInJlcXVpcmVDcmVkZW50aWFsIiwiZXJyb3JzIiwibm9TdWNoUG9zdCIsIm1lc3NhZ2UiLCJjb2RlIiwiaWQiLCJyZXMiLCJ0eXBlIiwib3B0aW9uYWwiLCJudWxsYWJsZSIsInJlZiIsInBhcmFtRGVmIiwicHJvcGVydGllcyIsInBvc3RJZCIsImZvcm1hdCIsInJlcXVpcmVkIiwiZ2FsbGVyeVBvc3RzUmVwb3NpdG9yeSIsImdhbGxlcnlQb3N0RW50aXR5U2VydmljZSIsInBzIiwibWUiLCJwb3N0IiwiZmluZE9uZUJ5IiwicGFjayJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxNQUFNLEVBQUVDLFVBQVUsUUFBUSxpQkFBaUI7QUFDcEQsU0FBU0MsUUFBUSxRQUFRLDRCQUFnQztBQUV6RCxTQUFTQyx3QkFBd0IsUUFBUSwyREFBOEM7QUFDdkYsU0FBU0MsRUFBRSxRQUFRLCtCQUFrQjtBQUNyQyxTQUFTQyxRQUFRLFFBQVEsb0JBQW9CO0FBRTdDLE9BQU8sTUFBTUMsT0FBTztJQUNuQkMsTUFBTTtRQUFDO0tBQVU7SUFFakJDLG1CQUFtQjtJQUVuQkMsUUFBUTtRQUNQQyxZQUFZO1lBQ1hDLFNBQVM7WUFDVEMsTUFBTTtZQUNOQyxJQUFJO1FBQ0w7SUFDRDtJQUVBQyxLQUFLO1FBQ0pDLE1BQU07UUFDTkMsVUFBVTtRQUFPQyxVQUFVO1FBQzNCQyxLQUFLO0lBQ047QUFDRCxFQUFXO0FBRVgsT0FBTyxNQUFNQyxXQUFXO0lBQ3ZCSixNQUFNO0lBQ05LLFlBQVk7UUFDWEMsUUFBUTtZQUFFTixNQUFNO1lBQVVPLFFBQVE7UUFBYTtJQUNoRDtJQUNBQyxVQUFVO1FBQUM7S0FBUztBQUNyQixFQUFXO0FBR1gsZUFBZSxxQkFBY3JCOzs7SUFDNUIsWUFDQyxBQUNRc0Isc0JBQThDLEVBRXRELEFBQVFDLHdCQUFrRCxDQUN6RDtRQUNELEtBQUssQ0FBQ25CLE1BQU1hLFVBQVUsT0FBT08sSUFBSUM7WUFDaEMsTUFBTUMsT0FBTyxNQUFNLElBQUksQ0FBQ0osc0JBQXNCLENBQUNLLFNBQVMsQ0FBQztnQkFDeERoQixJQUFJYSxHQUFHTCxNQUFNO1lBQ2Q7WUFFQSxJQUFJTyxRQUFRLE1BQU07Z0JBQ2pCLE1BQU0sSUFBSXZCLFNBQVNDLEtBQUtHLE1BQU0sQ0FBQ0MsVUFBVTtZQUMxQztZQUVBLE9BQU8sTUFBTSxJQUFJLENBQUNlLHdCQUF3QixDQUFDSyxJQUFJLENBQUNGLE1BQU1EO1FBQ3ZELFNBZFFILHlCQUFBQSw2QkFFQUMsMkJBQUFBO0lBYVQ7QUFDRDs7OzJCQWpCYUQifQ==