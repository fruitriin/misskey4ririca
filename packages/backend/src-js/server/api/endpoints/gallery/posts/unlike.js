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
import { FeaturedService, GALLERY_POSTS_RANKING_WINDOW } from "../../../../../core/FeaturedService.js";
import { IdService } from "../../../../../core/IdService.js";
import { DI } from "../../../../../di-symbols.js";
import { ApiError } from "../../../error.js";
export const meta = {
    tags: [
        'gallery'
    ],
    requireCredential: true,
    prohibitMoved: true,
    kind: 'write:gallery-likes',
    errors: {
        noSuchPost: {
            message: 'No such post.',
            code: 'NO_SUCH_POST',
            id: 'c32e6dd0-b555-4413-925e-b3757d19ed84'
        },
        notLiked: {
            message: 'You have not liked that post.',
            code: 'NOT_LIKED',
            id: 'e3e8e06e-be37-41f7-a5b4-87a8250288f0'
        }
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
    galleryLikesRepository;
    featuredService;
    idService;
    constructor(galleryPostsRepository, galleryLikesRepository, featuredService, idService){
        super(meta, paramDef, async (ps, me)=>{
            const post = await this.galleryPostsRepository.findOneBy({
                id: ps.postId
            });
            if (post == null) {
                throw new ApiError(meta.errors.noSuchPost);
            }
            const exist = await this.galleryLikesRepository.findOneBy({
                postId: post.id,
                userId: me.id
            });
            if (exist == null) {
                throw new ApiError(meta.errors.notLiked);
            }
            // Delete like
            await this.galleryLikesRepository.delete(exist.id);
            // ランキング更新
            if (Date.now() - this.idService.parse(post.id).date.getTime() < GALLERY_POSTS_RANKING_WINDOW) {
                await this.featuredService.updateGalleryPostsRanking(post.id, -1);
            }
            this.galleryPostsRepository.decrement({
                id: post.id
            }, 'likedCount', 1);
        }), this.galleryPostsRepository = galleryPostsRepository, this.galleryLikesRepository = galleryLikesRepository, this.featuredService = featuredService, this.idService = idService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.galleryPostsRepository)),
    _ts_param(1, Inject(DI.galleryLikesRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof GalleryPostsRepository === "undefined" ? Object : GalleryPostsRepository,
        typeof GalleryLikesRepository === "undefined" ? Object : GalleryLikesRepository,
        typeof FeaturedService === "undefined" ? Object : FeaturedService,
        typeof IdService === "undefined" ? Object : IdService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9nYWxsZXJ5L3Bvc3RzL3VubGlrZS50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0LCBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHsgRW5kcG9pbnQgfSBmcm9tICdAL3NlcnZlci9hcGkvZW5kcG9pbnQtYmFzZS5qcyc7XG5pbXBvcnQgdHlwZSB7IEdhbGxlcnlQb3N0c1JlcG9zaXRvcnksIEdhbGxlcnlMaWtlc1JlcG9zaXRvcnkgfSBmcm9tICdAL21vZGVscy9fLmpzJztcbmltcG9ydCB7IEZlYXR1cmVkU2VydmljZSwgR0FMTEVSWV9QT1NUU19SQU5LSU5HX1dJTkRPVyB9IGZyb20gJ0AvY29yZS9GZWF0dXJlZFNlcnZpY2UuanMnO1xuaW1wb3J0IHsgSWRTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL0lkU2VydmljZS5qcyc7XG5pbXBvcnQgeyBESSB9IGZyb20gJ0AvZGktc3ltYm9scy5qcyc7XG5pbXBvcnQgeyBBcGlFcnJvciB9IGZyb20gJy4uLy4uLy4uL2Vycm9yLmpzJztcblxuZXhwb3J0IGNvbnN0IG1ldGEgPSB7XG5cdHRhZ3M6IFsnZ2FsbGVyeSddLFxuXG5cdHJlcXVpcmVDcmVkZW50aWFsOiB0cnVlLFxuXG5cdHByb2hpYml0TW92ZWQ6IHRydWUsXG5cblx0a2luZDogJ3dyaXRlOmdhbGxlcnktbGlrZXMnLFxuXG5cdGVycm9yczoge1xuXHRcdG5vU3VjaFBvc3Q6IHtcblx0XHRcdG1lc3NhZ2U6ICdObyBzdWNoIHBvc3QuJyxcblx0XHRcdGNvZGU6ICdOT19TVUNIX1BPU1QnLFxuXHRcdFx0aWQ6ICdjMzJlNmRkMC1iNTU1LTQ0MTMtOTI1ZS1iMzc1N2QxOWVkODQnLFxuXHRcdH0sXG5cblx0XHRub3RMaWtlZDoge1xuXHRcdFx0bWVzc2FnZTogJ1lvdSBoYXZlIG5vdCBsaWtlZCB0aGF0IHBvc3QuJyxcblx0XHRcdGNvZGU6ICdOT1RfTElLRUQnLFxuXHRcdFx0aWQ6ICdlM2U4ZTA2ZS1iZTM3LTQxZjctYTViNC04N2E4MjUwMjg4ZjAnLFxuXHRcdH0sXG5cdH0sXG59IGFzIGNvbnN0O1xuXG5leHBvcnQgY29uc3QgcGFyYW1EZWYgPSB7XG5cdHR5cGU6ICdvYmplY3QnLFxuXHRwcm9wZXJ0aWVzOiB7XG5cdFx0cG9zdElkOiB7IHR5cGU6ICdzdHJpbmcnLCBmb3JtYXQ6ICdtaXNza2V5OmlkJyB9LFxuXHR9LFxuXHRyZXF1aXJlZDogWydwb3N0SWQnXSxcbn0gYXMgY29uc3Q7XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBkZWZhdWx0IGNsYXNzIGV4dGVuZHMgRW5kcG9pbnQ8dHlwZW9mIG1ldGEsIHR5cGVvZiBwYXJhbURlZj4geyAvLyBlc2xpbnQtZGlzYWJsZS1saW5lIGltcG9ydC9uby1kZWZhdWx0LWV4cG9ydFxuXHRjb25zdHJ1Y3Rvcihcblx0XHRASW5qZWN0KERJLmdhbGxlcnlQb3N0c1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSBnYWxsZXJ5UG9zdHNSZXBvc2l0b3J5OiBHYWxsZXJ5UG9zdHNSZXBvc2l0b3J5LFxuXG5cdFx0QEluamVjdChESS5nYWxsZXJ5TGlrZXNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgZ2FsbGVyeUxpa2VzUmVwb3NpdG9yeTogR2FsbGVyeUxpa2VzUmVwb3NpdG9yeSxcblxuXHRcdHByaXZhdGUgZmVhdHVyZWRTZXJ2aWNlOiBGZWF0dXJlZFNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBpZFNlcnZpY2U6IElkU2VydmljZSxcblx0KSB7XG5cdFx0c3VwZXIobWV0YSwgcGFyYW1EZWYsIGFzeW5jIChwcywgbWUpID0+IHtcblx0XHRcdGNvbnN0IHBvc3QgPSBhd2FpdCB0aGlzLmdhbGxlcnlQb3N0c1JlcG9zaXRvcnkuZmluZE9uZUJ5KHsgaWQ6IHBzLnBvc3RJZCB9KTtcblx0XHRcdGlmIChwb3N0ID09IG51bGwpIHtcblx0XHRcdFx0dGhyb3cgbmV3IEFwaUVycm9yKG1ldGEuZXJyb3JzLm5vU3VjaFBvc3QpO1xuXHRcdFx0fVxuXG5cdFx0XHRjb25zdCBleGlzdCA9IGF3YWl0IHRoaXMuZ2FsbGVyeUxpa2VzUmVwb3NpdG9yeS5maW5kT25lQnkoe1xuXHRcdFx0XHRwb3N0SWQ6IHBvc3QuaWQsXG5cdFx0XHRcdHVzZXJJZDogbWUuaWQsXG5cdFx0XHR9KTtcblxuXHRcdFx0aWYgKGV4aXN0ID09IG51bGwpIHtcblx0XHRcdFx0dGhyb3cgbmV3IEFwaUVycm9yKG1ldGEuZXJyb3JzLm5vdExpa2VkKTtcblx0XHRcdH1cblxuXHRcdFx0Ly8gRGVsZXRlIGxpa2Vcblx0XHRcdGF3YWl0IHRoaXMuZ2FsbGVyeUxpa2VzUmVwb3NpdG9yeS5kZWxldGUoZXhpc3QuaWQpO1xuXG5cdFx0XHQvLyDjg6njg7Pjgq3jg7PjgrDmm7TmlrBcblx0XHRcdGlmIChEYXRlLm5vdygpIC0gdGhpcy5pZFNlcnZpY2UucGFyc2UocG9zdC5pZCkuZGF0ZS5nZXRUaW1lKCkgPCBHQUxMRVJZX1BPU1RTX1JBTktJTkdfV0lORE9XKSB7XG5cdFx0XHRcdGF3YWl0IHRoaXMuZmVhdHVyZWRTZXJ2aWNlLnVwZGF0ZUdhbGxlcnlQb3N0c1JhbmtpbmcocG9zdC5pZCwgLTEpO1xuXHRcdFx0fVxuXG5cdFx0XHR0aGlzLmdhbGxlcnlQb3N0c1JlcG9zaXRvcnkuZGVjcmVtZW50KHsgaWQ6IHBvc3QuaWQgfSwgJ2xpa2VkQ291bnQnLCAxKTtcblx0XHR9KTtcblx0fVxufVxuIl0sIm5hbWVzIjpbIkluamVjdCIsIkluamVjdGFibGUiLCJFbmRwb2ludCIsIkZlYXR1cmVkU2VydmljZSIsIkdBTExFUllfUE9TVFNfUkFOS0lOR19XSU5ET1ciLCJJZFNlcnZpY2UiLCJESSIsIkFwaUVycm9yIiwibWV0YSIsInRhZ3MiLCJyZXF1aXJlQ3JlZGVudGlhbCIsInByb2hpYml0TW92ZWQiLCJraW5kIiwiZXJyb3JzIiwibm9TdWNoUG9zdCIsIm1lc3NhZ2UiLCJjb2RlIiwiaWQiLCJub3RMaWtlZCIsInBhcmFtRGVmIiwidHlwZSIsInByb3BlcnRpZXMiLCJwb3N0SWQiLCJmb3JtYXQiLCJyZXF1aXJlZCIsImdhbGxlcnlQb3N0c1JlcG9zaXRvcnkiLCJnYWxsZXJ5TGlrZXNSZXBvc2l0b3J5IiwiZmVhdHVyZWRTZXJ2aWNlIiwiaWRTZXJ2aWNlIiwicHMiLCJtZSIsInBvc3QiLCJmaW5kT25lQnkiLCJleGlzdCIsInVzZXJJZCIsImRlbGV0ZSIsIkRhdGUiLCJub3ciLCJwYXJzZSIsImRhdGUiLCJnZXRUaW1lIiwidXBkYXRlR2FsbGVyeVBvc3RzUmFua2luZyIsImRlY3JlbWVudCJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxNQUFNLEVBQUVDLFVBQVUsUUFBUSxpQkFBaUI7QUFDcEQsU0FBU0MsUUFBUSxRQUFRLDRCQUFnQztBQUV6RCxTQUFTQyxlQUFlLEVBQUVDLDRCQUE0QixRQUFRLHlDQUE0QjtBQUMxRixTQUFTQyxTQUFTLFFBQVEsbUNBQXNCO0FBQ2hELFNBQVNDLEVBQUUsUUFBUSwrQkFBa0I7QUFDckMsU0FBU0MsUUFBUSxRQUFRLG9CQUFvQjtBQUU3QyxPQUFPLE1BQU1DLE9BQU87SUFDbkJDLE1BQU07UUFBQztLQUFVO0lBRWpCQyxtQkFBbUI7SUFFbkJDLGVBQWU7SUFFZkMsTUFBTTtJQUVOQyxRQUFRO1FBQ1BDLFlBQVk7WUFDWEMsU0FBUztZQUNUQyxNQUFNO1lBQ05DLElBQUk7UUFDTDtRQUVBQyxVQUFVO1lBQ1RILFNBQVM7WUFDVEMsTUFBTTtZQUNOQyxJQUFJO1FBQ0w7SUFDRDtBQUNELEVBQVc7QUFFWCxPQUFPLE1BQU1FLFdBQVc7SUFDdkJDLE1BQU07SUFDTkMsWUFBWTtRQUNYQyxRQUFRO1lBQUVGLE1BQU07WUFBVUcsUUFBUTtRQUFhO0lBQ2hEO0lBQ0FDLFVBQVU7UUFBQztLQUFTO0FBQ3JCLEVBQVc7QUFHWCxlQUFlLHFCQUFjdEI7Ozs7O0lBQzVCLFlBQ0MsQUFDUXVCLHNCQUE4QyxFQUV0RCxBQUNRQyxzQkFBOEMsRUFFdEQsQUFBUUMsZUFBZ0MsRUFDeEMsQUFBUUMsU0FBb0IsQ0FDM0I7UUFDRCxLQUFLLENBQUNwQixNQUFNVyxVQUFVLE9BQU9VLElBQUlDO1lBQ2hDLE1BQU1DLE9BQU8sTUFBTSxJQUFJLENBQUNOLHNCQUFzQixDQUFDTyxTQUFTLENBQUM7Z0JBQUVmLElBQUlZLEdBQUdQLE1BQU07WUFBQztZQUN6RSxJQUFJUyxRQUFRLE1BQU07Z0JBQ2pCLE1BQU0sSUFBSXhCLFNBQVNDLEtBQUtLLE1BQU0sQ0FBQ0MsVUFBVTtZQUMxQztZQUVBLE1BQU1tQixRQUFRLE1BQU0sSUFBSSxDQUFDUCxzQkFBc0IsQ0FBQ00sU0FBUyxDQUFDO2dCQUN6RFYsUUFBUVMsS0FBS2QsRUFBRTtnQkFDZmlCLFFBQVFKLEdBQUdiLEVBQUU7WUFDZDtZQUVBLElBQUlnQixTQUFTLE1BQU07Z0JBQ2xCLE1BQU0sSUFBSTFCLFNBQVNDLEtBQUtLLE1BQU0sQ0FBQ0ssUUFBUTtZQUN4QztZQUVBLGNBQWM7WUFDZCxNQUFNLElBQUksQ0FBQ1Esc0JBQXNCLENBQUNTLE1BQU0sQ0FBQ0YsTUFBTWhCLEVBQUU7WUFFakQsVUFBVTtZQUNWLElBQUltQixLQUFLQyxHQUFHLEtBQUssSUFBSSxDQUFDVCxTQUFTLENBQUNVLEtBQUssQ0FBQ1AsS0FBS2QsRUFBRSxFQUFFc0IsSUFBSSxDQUFDQyxPQUFPLEtBQUtwQyw4QkFBOEI7Z0JBQzdGLE1BQU0sSUFBSSxDQUFDdUIsZUFBZSxDQUFDYyx5QkFBeUIsQ0FBQ1YsS0FBS2QsRUFBRSxFQUFFLENBQUM7WUFDaEU7WUFFQSxJQUFJLENBQUNRLHNCQUFzQixDQUFDaUIsU0FBUyxDQUFDO2dCQUFFekIsSUFBSWMsS0FBS2QsRUFBRTtZQUFDLEdBQUcsY0FBYztRQUN0RSxTQWhDUVEseUJBQUFBLDZCQUdBQyx5QkFBQUEsNkJBRUFDLGtCQUFBQSxzQkFDQUMsWUFBQUE7SUEyQlQ7QUFDRDs7OzJCQW5DYUg7MkJBR0FDIn0=