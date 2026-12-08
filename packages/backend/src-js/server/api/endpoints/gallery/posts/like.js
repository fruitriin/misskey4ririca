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
            id: '56c06af3-1287-442f-9701-c93f7c4a62ff'
        },
        yourPost: {
            message: 'You cannot like your post.',
            code: 'YOUR_POST',
            id: 'f78f1511-5ebc-4478-a888-1198d752da68'
        },
        alreadyLiked: {
            message: 'The post has already been liked.',
            code: 'ALREADY_LIKED',
            id: '40e9ed56-a59c-473a-bf3f-f289c54fb5a7'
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
            if (post.userId === me.id) {
                throw new ApiError(meta.errors.yourPost);
            }
            // if already liked
            const exist = await this.galleryLikesRepository.exists({
                where: {
                    postId: post.id,
                    userId: me.id
                }
            });
            if (exist) {
                throw new ApiError(meta.errors.alreadyLiked);
            }
            // Create like
            await this.galleryLikesRepository.insert({
                id: this.idService.gen(),
                postId: post.id,
                userId: me.id
            });
            // ランキング更新
            if (Date.now() - this.idService.parse(post.id).date.getTime() < GALLERY_POSTS_RANKING_WINDOW) {
                await this.featuredService.updateGalleryPostsRanking(post.id, 1);
            }
            this.galleryPostsRepository.increment({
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

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9nYWxsZXJ5L3Bvc3RzL2xpa2UudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEluamVjdCwgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB7IEVuZHBvaW50IH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL2VuZHBvaW50LWJhc2UuanMnO1xuaW1wb3J0IHR5cGUgeyBHYWxsZXJ5TGlrZXNSZXBvc2l0b3J5LCBHYWxsZXJ5UG9zdHNSZXBvc2l0b3J5IH0gZnJvbSAnQC9tb2RlbHMvXy5qcyc7XG5pbXBvcnQgeyBGZWF0dXJlZFNlcnZpY2UsIEdBTExFUllfUE9TVFNfUkFOS0lOR19XSU5ET1cgfSBmcm9tICdAL2NvcmUvRmVhdHVyZWRTZXJ2aWNlLmpzJztcbmltcG9ydCB7IElkU2VydmljZSB9IGZyb20gJ0AvY29yZS9JZFNlcnZpY2UuanMnO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuaW1wb3J0IHsgQXBpRXJyb3IgfSBmcm9tICcuLi8uLi8uLi9lcnJvci5qcyc7XG5cbmV4cG9ydCBjb25zdCBtZXRhID0ge1xuXHR0YWdzOiBbJ2dhbGxlcnknXSxcblxuXHRyZXF1aXJlQ3JlZGVudGlhbDogdHJ1ZSxcblxuXHRwcm9oaWJpdE1vdmVkOiB0cnVlLFxuXG5cdGtpbmQ6ICd3cml0ZTpnYWxsZXJ5LWxpa2VzJyxcblxuXHRlcnJvcnM6IHtcblx0XHRub1N1Y2hQb3N0OiB7XG5cdFx0XHRtZXNzYWdlOiAnTm8gc3VjaCBwb3N0LicsXG5cdFx0XHRjb2RlOiAnTk9fU1VDSF9QT1NUJyxcblx0XHRcdGlkOiAnNTZjMDZhZjMtMTI4Ny00NDJmLTk3MDEtYzkzZjdjNGE2MmZmJyxcblx0XHR9LFxuXG5cdFx0eW91clBvc3Q6IHtcblx0XHRcdG1lc3NhZ2U6ICdZb3UgY2Fubm90IGxpa2UgeW91ciBwb3N0LicsXG5cdFx0XHRjb2RlOiAnWU9VUl9QT1NUJyxcblx0XHRcdGlkOiAnZjc4ZjE1MTEtNWViYy00NDc4LWE4ODgtMTE5OGQ3NTJkYTY4Jyxcblx0XHR9LFxuXG5cdFx0YWxyZWFkeUxpa2VkOiB7XG5cdFx0XHRtZXNzYWdlOiAnVGhlIHBvc3QgaGFzIGFscmVhZHkgYmVlbiBsaWtlZC4nLFxuXHRcdFx0Y29kZTogJ0FMUkVBRFlfTElLRUQnLFxuXHRcdFx0aWQ6ICc0MGU5ZWQ1Ni1hNTljLTQ3M2EtYmYzZi1mMjg5YzU0ZmI1YTcnLFxuXHRcdH0sXG5cdH0sXG59IGFzIGNvbnN0O1xuXG5leHBvcnQgY29uc3QgcGFyYW1EZWYgPSB7XG5cdHR5cGU6ICdvYmplY3QnLFxuXHRwcm9wZXJ0aWVzOiB7XG5cdFx0cG9zdElkOiB7IHR5cGU6ICdzdHJpbmcnLCBmb3JtYXQ6ICdtaXNza2V5OmlkJyB9LFxuXHR9LFxuXHRyZXF1aXJlZDogWydwb3N0SWQnXSxcbn0gYXMgY29uc3Q7XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBkZWZhdWx0IGNsYXNzIGV4dGVuZHMgRW5kcG9pbnQ8dHlwZW9mIG1ldGEsIHR5cGVvZiBwYXJhbURlZj4geyAvLyBlc2xpbnQtZGlzYWJsZS1saW5lIGltcG9ydC9uby1kZWZhdWx0LWV4cG9ydFxuXHRjb25zdHJ1Y3Rvcihcblx0XHRASW5qZWN0KERJLmdhbGxlcnlQb3N0c1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSBnYWxsZXJ5UG9zdHNSZXBvc2l0b3J5OiBHYWxsZXJ5UG9zdHNSZXBvc2l0b3J5LFxuXG5cdFx0QEluamVjdChESS5nYWxsZXJ5TGlrZXNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgZ2FsbGVyeUxpa2VzUmVwb3NpdG9yeTogR2FsbGVyeUxpa2VzUmVwb3NpdG9yeSxcblxuXHRcdHByaXZhdGUgZmVhdHVyZWRTZXJ2aWNlOiBGZWF0dXJlZFNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBpZFNlcnZpY2U6IElkU2VydmljZSxcblx0KSB7XG5cdFx0c3VwZXIobWV0YSwgcGFyYW1EZWYsIGFzeW5jIChwcywgbWUpID0+IHtcblx0XHRcdGNvbnN0IHBvc3QgPSBhd2FpdCB0aGlzLmdhbGxlcnlQb3N0c1JlcG9zaXRvcnkuZmluZE9uZUJ5KHsgaWQ6IHBzLnBvc3RJZCB9KTtcblx0XHRcdGlmIChwb3N0ID09IG51bGwpIHtcblx0XHRcdFx0dGhyb3cgbmV3IEFwaUVycm9yKG1ldGEuZXJyb3JzLm5vU3VjaFBvc3QpO1xuXHRcdFx0fVxuXG5cdFx0XHRpZiAocG9zdC51c2VySWQgPT09IG1lLmlkKSB7XG5cdFx0XHRcdHRocm93IG5ldyBBcGlFcnJvcihtZXRhLmVycm9ycy55b3VyUG9zdCk7XG5cdFx0XHR9XG5cblx0XHRcdC8vIGlmIGFscmVhZHkgbGlrZWRcblx0XHRcdGNvbnN0IGV4aXN0ID0gYXdhaXQgdGhpcy5nYWxsZXJ5TGlrZXNSZXBvc2l0b3J5LmV4aXN0cyh7XG5cdFx0XHRcdHdoZXJlOiB7XG5cdFx0XHRcdFx0cG9zdElkOiBwb3N0LmlkLFxuXHRcdFx0XHRcdHVzZXJJZDogbWUuaWQsXG5cdFx0XHRcdH0sXG5cdFx0XHR9KTtcblxuXHRcdFx0aWYgKGV4aXN0KSB7XG5cdFx0XHRcdHRocm93IG5ldyBBcGlFcnJvcihtZXRhLmVycm9ycy5hbHJlYWR5TGlrZWQpO1xuXHRcdFx0fVxuXG5cdFx0XHQvLyBDcmVhdGUgbGlrZVxuXHRcdFx0YXdhaXQgdGhpcy5nYWxsZXJ5TGlrZXNSZXBvc2l0b3J5Lmluc2VydCh7XG5cdFx0XHRcdGlkOiB0aGlzLmlkU2VydmljZS5nZW4oKSxcblx0XHRcdFx0cG9zdElkOiBwb3N0LmlkLFxuXHRcdFx0XHR1c2VySWQ6IG1lLmlkLFxuXHRcdFx0fSk7XG5cblx0XHRcdC8vIOODqeODs+OCreODs+OCsOabtOaWsFxuXHRcdFx0aWYgKERhdGUubm93KCkgLSB0aGlzLmlkU2VydmljZS5wYXJzZShwb3N0LmlkKS5kYXRlLmdldFRpbWUoKSA8IEdBTExFUllfUE9TVFNfUkFOS0lOR19XSU5ET1cpIHtcblx0XHRcdFx0YXdhaXQgdGhpcy5mZWF0dXJlZFNlcnZpY2UudXBkYXRlR2FsbGVyeVBvc3RzUmFua2luZyhwb3N0LmlkLCAxKTtcblx0XHRcdH1cblxuXHRcdFx0dGhpcy5nYWxsZXJ5UG9zdHNSZXBvc2l0b3J5LmluY3JlbWVudCh7IGlkOiBwb3N0LmlkIH0sICdsaWtlZENvdW50JywgMSk7XG5cdFx0fSk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJJbmplY3QiLCJJbmplY3RhYmxlIiwiRW5kcG9pbnQiLCJGZWF0dXJlZFNlcnZpY2UiLCJHQUxMRVJZX1BPU1RTX1JBTktJTkdfV0lORE9XIiwiSWRTZXJ2aWNlIiwiREkiLCJBcGlFcnJvciIsIm1ldGEiLCJ0YWdzIiwicmVxdWlyZUNyZWRlbnRpYWwiLCJwcm9oaWJpdE1vdmVkIiwia2luZCIsImVycm9ycyIsIm5vU3VjaFBvc3QiLCJtZXNzYWdlIiwiY29kZSIsImlkIiwieW91clBvc3QiLCJhbHJlYWR5TGlrZWQiLCJwYXJhbURlZiIsInR5cGUiLCJwcm9wZXJ0aWVzIiwicG9zdElkIiwiZm9ybWF0IiwicmVxdWlyZWQiLCJnYWxsZXJ5UG9zdHNSZXBvc2l0b3J5IiwiZ2FsbGVyeUxpa2VzUmVwb3NpdG9yeSIsImZlYXR1cmVkU2VydmljZSIsImlkU2VydmljZSIsInBzIiwibWUiLCJwb3N0IiwiZmluZE9uZUJ5IiwidXNlcklkIiwiZXhpc3QiLCJleGlzdHMiLCJ3aGVyZSIsImluc2VydCIsImdlbiIsIkRhdGUiLCJub3ciLCJwYXJzZSIsImRhdGUiLCJnZXRUaW1lIiwidXBkYXRlR2FsbGVyeVBvc3RzUmFua2luZyIsImluY3JlbWVudCJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxNQUFNLEVBQUVDLFVBQVUsUUFBUSxpQkFBaUI7QUFDcEQsU0FBU0Ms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