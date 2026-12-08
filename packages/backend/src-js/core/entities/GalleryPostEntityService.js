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
import { DI } from "../../di-symbols.js";
import { awaitAll } from "../../misc/prelude/await-all.js";
import { bindThis } from "../../decorators.js";
import { IdService } from "../IdService.js";
import { UserEntityService } from "./UserEntityService.js";
import { DriveFileEntityService } from "./DriveFileEntityService.js";
export class GalleryPostEntityService {
    galleryPostsRepository;
    galleryLikesRepository;
    userEntityService;
    driveFileEntityService;
    idService;
    constructor(galleryPostsRepository, galleryLikesRepository, userEntityService, driveFileEntityService, idService){
        this.galleryPostsRepository = galleryPostsRepository;
        this.galleryLikesRepository = galleryLikesRepository;
        this.userEntityService = userEntityService;
        this.driveFileEntityService = driveFileEntityService;
        this.idService = idService;
    }
    async pack(src, me, hint) {
        const meId = me ? me.id : null;
        const post = typeof src === 'object' ? src : await this.galleryPostsRepository.findOneByOrFail({
            id: src
        });
        return await awaitAll({
            id: post.id,
            createdAt: this.idService.parse(post.id).date.toISOString(),
            updatedAt: post.updatedAt.toISOString(),
            userId: post.userId,
            user: hint?.packedUser ?? this.userEntityService.pack(post.user ?? post.userId, me),
            title: post.title,
            description: post.description,
            fileIds: post.fileIds,
            // TODO: packMany causes N+1 queries
            files: this.driveFileEntityService.packManyByIds(post.fileIds),
            tags: post.tags.length > 0 ? post.tags : undefined,
            isSensitive: post.isSensitive,
            likedCount: post.likedCount,
            isLiked: meId ? await this.galleryLikesRepository.exists({
                where: {
                    postId: post.id,
                    userId: meId
                }
            }) : undefined
        });
    }
    async packMany(posts, me) {
        const _users = posts.map(({ user, userId })=>user ?? userId);
        const _userMap = await this.userEntityService.packMany(_users, me).then((users)=>new Map(users.map((u)=>[
                    u.id,
                    u
                ])));
        return Promise.all(posts.map((post)=>this.pack(post, me, {
                packedUser: _userMap.get(post.userId)
            })));
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        Object,
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], GalleryPostEntityService.prototype, "pack", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Array,
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], GalleryPostEntityService.prototype, "packMany", null);
GalleryPostEntityService = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.galleryPostsRepository)),
    _ts_param(1, Inject(DI.galleryLikesRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof GalleryPostsRepository === "undefined" ? Object : GalleryPostsRepository,
        typeof GalleryLikesRepository === "undefined" ? Object : GalleryLikesRepository,
        typeof UserEntityService === "undefined" ? Object : UserEntityService,
        typeof DriveFileEntityService === "undefined" ? Object : DriveFileEntityService,
        typeof IdService === "undefined" ? Object : IdService
    ])
], GalleryPostEntityService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uL3NyYy9jb3JlL2VudGl0aWVzL0dhbGxlcnlQb3N0RW50aXR5U2VydmljZS50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0LCBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuaW1wb3J0IHR5cGUgeyBHYWxsZXJ5TGlrZXNSZXBvc2l0b3J5LCBHYWxsZXJ5UG9zdHNSZXBvc2l0b3J5IH0gZnJvbSAnQC9tb2RlbHMvXy5qcyc7XG5pbXBvcnQgeyBhd2FpdEFsbCB9IGZyb20gJ0AvbWlzYy9wcmVsdWRlL2F3YWl0LWFsbC5qcyc7XG5pbXBvcnQgdHlwZSB7IFBhY2tlZCB9IGZyb20gJ0AvbWlzYy9qc29uLXNjaGVtYS5qcyc7XG5pbXBvcnQgdHlwZSB7IH0gZnJvbSAnQC9tb2RlbHMvQmxvY2tpbmcuanMnO1xuaW1wb3J0IHR5cGUgeyBNaVVzZXIgfSBmcm9tICdAL21vZGVscy9Vc2VyLmpzJztcbmltcG9ydCB0eXBlIHsgTWlHYWxsZXJ5UG9zdCB9IGZyb20gJ0AvbW9kZWxzL0dhbGxlcnlQb3N0LmpzJztcbmltcG9ydCB7IGJpbmRUaGlzIH0gZnJvbSAnQC9kZWNvcmF0b3JzLmpzJztcbmltcG9ydCB7IElkU2VydmljZSB9IGZyb20gJ0AvY29yZS9JZFNlcnZpY2UuanMnO1xuaW1wb3J0IHsgVXNlckVudGl0eVNlcnZpY2UgfSBmcm9tICcuL1VzZXJFbnRpdHlTZXJ2aWNlLmpzJztcbmltcG9ydCB7IERyaXZlRmlsZUVudGl0eVNlcnZpY2UgfSBmcm9tICcuL0RyaXZlRmlsZUVudGl0eVNlcnZpY2UuanMnO1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgY2xhc3MgR2FsbGVyeVBvc3RFbnRpdHlTZXJ2aWNlIHtcblx0Y29uc3RydWN0b3IoXG5cdFx0QEluamVjdChESS5nYWxsZXJ5UG9zdHNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgZ2FsbGVyeVBvc3RzUmVwb3NpdG9yeTogR2FsbGVyeVBvc3RzUmVwb3NpdG9yeSxcblxuXHRcdEBJbmplY3QoREkuZ2FsbGVyeUxpa2VzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIGdhbGxlcnlMaWtlc1JlcG9zaXRvcnk6IEdhbGxlcnlMaWtlc1JlcG9zaXRvcnksXG5cblx0XHRwcml2YXRlIHVzZXJFbnRpdHlTZXJ2aWNlOiBVc2VyRW50aXR5U2VydmljZSxcblx0XHRwcml2YXRlIGRyaXZlRmlsZUVudGl0eVNlcnZpY2U6IERyaXZlRmlsZUVudGl0eVNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBpZFNlcnZpY2U6IElkU2VydmljZSxcblx0KSB7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIHBhY2soXG5cdFx0c3JjOiBNaUdhbGxlcnlQb3N0WydpZCddIHwgTWlHYWxsZXJ5UG9zdCxcblx0XHRtZT86IHsgaWQ6IE1pVXNlclsnaWQnXSB9IHwgbnVsbCB8IHVuZGVmaW5lZCxcblx0XHRoaW50Pzoge1xuXHRcdFx0cGFja2VkVXNlcj86IFBhY2tlZDwnVXNlckxpdGUnPlxuXHRcdH0sXG5cdCk6IFByb21pc2U8UGFja2VkPCdHYWxsZXJ5UG9zdCc+PiB7XG5cdFx0Y29uc3QgbWVJZCA9IG1lID8gbWUuaWQgOiBudWxsO1xuXHRcdGNvbnN0IHBvc3QgPSB0eXBlb2Ygc3JjID09PSAnb2JqZWN0JyA/IHNyYyA6IGF3YWl0IHRoaXMuZ2FsbGVyeVBvc3RzUmVwb3NpdG9yeS5maW5kT25lQnlPckZhaWwoeyBpZDogc3JjIH0pO1xuXG5cdFx0cmV0dXJuIGF3YWl0IGF3YWl0QWxsKHtcblx0XHRcdGlkOiBwb3N0LmlkLFxuXHRcdFx0Y3JlYXRlZEF0OiB0aGlzLmlkU2VydmljZS5wYXJzZShwb3N0LmlkKS5kYXRlLnRvSVNPU3RyaW5nKCksXG5cdFx0XHR1cGRhdGVkQXQ6IHBvc3QudXBkYXRlZEF0LnRvSVNPU3RyaW5nKCksXG5cdFx0XHR1c2VySWQ6IHBvc3QudXNlcklkLFxuXHRcdFx0dXNlcjogaGludD8ucGFja2VkVXNlciA/PyB0aGlzLnVzZXJFbnRpdHlTZXJ2aWNlLnBhY2socG9zdC51c2VyID8/IHBvc3QudXNlcklkLCBtZSksXG5cdFx0XHR0aXRsZTogcG9zdC50aXRsZSxcblx0XHRcdGRlc2NyaXB0aW9uOiBwb3N0LmRlc2NyaXB0aW9uLFxuXHRcdFx0ZmlsZUlkczogcG9zdC5maWxlSWRzLFxuXHRcdFx0Ly8gVE9ETzogcGFja01hbnkgY2F1c2VzIE4rMSBxdWVyaWVzXG5cdFx0XHRmaWxlczogdGhpcy5kcml2ZUZpbGVFbnRpdHlTZXJ2aWNlLnBhY2tNYW55QnlJZHMocG9zdC5maWxlSWRzKSxcblx0XHRcdHRhZ3M6IHBvc3QudGFncy5sZW5ndGggPiAwID8gcG9zdC50YWdzIDogdW5kZWZpbmVkLFxuXHRcdFx0aXNTZW5zaXRpdmU6IHBvc3QuaXNTZW5zaXRpdmUsXG5cdFx0XHRsaWtlZENvdW50OiBwb3N0Lmxpa2VkQ291bnQsXG5cdFx0XHRpc0xpa2VkOiBtZUlkID8gYXdhaXQgdGhpcy5nYWxsZXJ5TGlrZXNSZXBvc2l0b3J5LmV4aXN0cyh7IHdoZXJlOiB7IHBvc3RJZDogcG9zdC5pZCwgdXNlcklkOiBtZUlkIH0gfSkgOiB1bmRlZmluZWQsXG5cdFx0fSk7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIHBhY2tNYW55KFxuXHRcdHBvc3RzOiBNaUdhbGxlcnlQb3N0W10sXG5cdFx0bWU/OiB7IGlkOiBNaVVzZXJbJ2lkJ10gfSB8IG51bGwgfCB1bmRlZmluZWQsXG5cdCkge1xuXHRcdGNvbnN0IF91c2VycyA9IHBvc3RzLm1hcCgoeyB1c2VyLCB1c2VySWQgfSkgPT4gdXNlciA/PyB1c2VySWQpO1xuXHRcdGNvbnN0IF91c2VyTWFwID0gYXdhaXQgdGhpcy51c2VyRW50aXR5U2VydmljZS5wYWNrTWFueShfdXNlcnMsIG1lKVxuXHRcdFx0LnRoZW4odXNlcnMgPT4gbmV3IE1hcCh1c2Vycy5tYXAodSA9PiBbdS5pZCwgdV0pKSk7XG5cdFx0cmV0dXJuIFByb21pc2UuYWxsKHBvc3RzLm1hcChwb3N0ID0+IHRoaXMucGFjayhwb3N0LCBtZSwgeyBwYWNrZWRVc2VyOiBfdXNlck1hcC5nZXQocG9zdC51c2VySWQpIH0pKSk7XG5cdH1cbn1cblxuIl0sIm5hbWVzIjpbIkluamVjdCIsIkluamVjdGFibGUiLCJESSIsImF3YWl0QWxsIiwiYmluZFRoaXMiLCJJZFNlcnZpY2UiLCJVc2VyRW50aXR5U2VydmljZSIsIkRyaXZlRmlsZUVudGl0eVNlcnZpY2UiLCJHYWxsZXJ5UG9zdEVudGl0eVNlcnZpY2UiLCJnYWxsZXJ5UG9zdHNSZXBvc2l0b3J5IiwiZ2FsbGVyeUxpa2VzUmVwb3NpdG9yeSIsInVzZXJFbnRpdHlTZXJ2aWNlIiwiZHJpdmVGaWxlRW50aXR5U2VydmljZSIsImlkU2VydmljZSIsInBhY2siLCJzcmMiLCJtZSIsImhpbnQiLCJtZUlkIiwiaWQiLCJwb3N0IiwiZmluZE9uZUJ5T3JGYWlsIiwiY3JlYXRlZEF0IiwicGFyc2UiLCJkYXRlIiwidG9JU09TdHJpbmciLCJ1cGRhdGVkQXQiLCJ1c2VySWQiLCJ1c2VyIiwicGFja2VkVXNlciIsInRpdGxlIiwiZGVzY3JpcHRpb24iLCJmaWxlSWRzIiwiZmlsZXMiLCJwYWNrTWFueUJ5SWRzIiwidGFncyIsImxlbmd0aCIsInVuZGVmaW5lZCIsImlzU2Vuc2l0aXZlIiwibGlrZWRDb3VudCIsImlzTGlrZWQiLCJleGlzdHMiLCJ3aGVyZSIsInBvc3RJZCIsInBhY2tNYW55IiwicG9zdHMiLCJfdXNlcnMiLCJtYXAiLCJfdXNlck1hcCIsInRoZW4iLCJ1c2VycyIsIk1hcCIsInUiLCJQcm9taXNlIiwiYWxsIiwiZ2V0Il0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVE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