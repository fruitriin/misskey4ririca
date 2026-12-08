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
import { bindThis } from "../../decorators.js";
import { GalleryPostEntityService } from "./GalleryPostEntityService.js";
export class GalleryLikeEntityService {
    galleryLikesRepository;
    galleryPostEntityService;
    constructor(galleryLikesRepository, galleryPostEntityService){
        this.galleryLikesRepository = galleryLikesRepository;
        this.galleryPostEntityService = galleryPostEntityService;
    }
    async pack(src, me) {
        const like = typeof src === 'object' ? src : await this.galleryLikesRepository.findOneByOrFail({
            id: src
        });
        return {
            id: like.id,
            post: await this.galleryPostEntityService.pack(like.post ?? like.postId, me)
        };
    }
    packMany(likes, me) {
        return Promise.all(likes.map((x)=>this.pack(x, me)));
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], GalleryLikeEntityService.prototype, "pack", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Array,
        Object
    ]),
    _ts_metadata("design:returntype", void 0)
], GalleryLikeEntityService.prototype, "packMany", null);
GalleryLikeEntityService = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.galleryLikesRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof GalleryLikesRepository === "undefined" ? Object : GalleryLikesRepository,
        typeof GalleryPostEntityService === "undefined" ? Object : GalleryPostEntityService
    ])
], GalleryLikeEntityService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uL3NyYy9jb3JlL2VudGl0aWVzL0dhbGxlcnlMaWtlRW50aXR5U2VydmljZS50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0LCBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuaW1wb3J0IHR5cGUgeyBHYWxsZXJ5TGlrZXNSZXBvc2l0b3J5IH0gZnJvbSAnQC9tb2RlbHMvXy5qcyc7XG5pbXBvcnQgdHlwZSB7IH0gZnJvbSAnQC9tb2RlbHMvQmxvY2tpbmcuanMnO1xuaW1wb3J0IHR5cGUgeyBNaUdhbGxlcnlMaWtlIH0gZnJvbSAnQC9tb2RlbHMvR2FsbGVyeUxpa2UuanMnO1xuaW1wb3J0IHsgYmluZFRoaXMgfSBmcm9tICdAL2RlY29yYXRvcnMuanMnO1xuaW1wb3J0IHsgR2FsbGVyeVBvc3RFbnRpdHlTZXJ2aWNlIH0gZnJvbSAnLi9HYWxsZXJ5UG9zdEVudGl0eVNlcnZpY2UuanMnO1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgY2xhc3MgR2FsbGVyeUxpa2VFbnRpdHlTZXJ2aWNlIHtcblx0Y29uc3RydWN0b3IoXG5cdFx0QEluamVjdChESS5nYWxsZXJ5TGlrZXNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgZ2FsbGVyeUxpa2VzUmVwb3NpdG9yeTogR2FsbGVyeUxpa2VzUmVwb3NpdG9yeSxcblxuXHRcdHByaXZhdGUgZ2FsbGVyeVBvc3RFbnRpdHlTZXJ2aWNlOiBHYWxsZXJ5UG9zdEVudGl0eVNlcnZpY2UsXG5cdCkge1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyBwYWNrKFxuXHRcdHNyYzogTWlHYWxsZXJ5TGlrZVsnaWQnXSB8IE1pR2FsbGVyeUxpa2UsXG5cdFx0bWU/OiBhbnksXG5cdCkge1xuXHRcdGNvbnN0IGxpa2UgPSB0eXBlb2Ygc3JjID09PSAnb2JqZWN0JyA/IHNyYyA6IGF3YWl0IHRoaXMuZ2FsbGVyeUxpa2VzUmVwb3NpdG9yeS5maW5kT25lQnlPckZhaWwoeyBpZDogc3JjIH0pO1xuXG5cdFx0cmV0dXJuIHtcblx0XHRcdGlkOiBsaWtlLmlkLFxuXHRcdFx0cG9zdDogYXdhaXQgdGhpcy5nYWxsZXJ5UG9zdEVudGl0eVNlcnZpY2UucGFjayhsaWtlLnBvc3QgPz8gbGlrZS5wb3N0SWQsIG1lKSxcblx0XHR9O1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBwYWNrTWFueShcblx0XHRsaWtlczogYW55W10sXG5cdFx0bWU6IGFueSxcblx0KSB7XG5cdFx0cmV0dXJuIFByb21pc2UuYWxsKGxpa2VzLm1hcCh4ID0+IHRoaXMucGFjayh4LCBtZSkpKTtcblx0fVxufVxuXG4iXSwibmFtZXMiOlsiSW5qZWN0IiwiSW5qZWN0YWJsZSIsIkRJIiwiYmluZFRoaXMiLCJHYWxsZXJ5UG9zdEVudGl0eVNlcnZpY2UiLCJHYWxsZXJ5TGlrZUVudGl0eVNlcnZpY2UiLCJnYWxsZXJ5TGlrZXNSZXBvc2l0b3J5IiwiZ2FsbGVyeVBvc3RFbnRpdHlTZXJ2aWNlIiwicGFjayIsInNyYyIsIm1lIiwibGlrZSIsImZpbmRPbmVCeU9yRmFpbCIsImlkIiwicG9zdCIsInBvc3RJZCIsInBhY2tNYW55IiwibGlrZXMiLCJQcm9taXNlIiwiYWxsIiwibWFwIiwieCJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxNQUFNLEVBQUVDLFVBQVUsUUFBUSxpQkFBaUI7QUFDcEQsU0FBU0MsRUFBRSxRQUFRLHNCQUFrQjtBQUlyQyxTQUFTQyxRQUFRLFFBQVEsc0JBQWtCO0FBQzNDLFNBQVNDLHdCQUF3QixRQUFRLGdDQUFnQztBQUd6RSxPQUFPLE1BQU1DOzs7SUFDWixZQUNDLEFBQ1FDLHNCQUE4QyxFQUV0RCxBQUFRQyx3QkFBa0QsQ0FDekQ7YUFIT0QseUJBQUFBO2FBRUFDLDJCQUFBQTtJQUVUO0lBRUEsTUFDYUMsS0FDWkMsR0FBd0MsRUFDeENDLEVBQVEsRUFDUDtRQUNELE1BQU1DLE9BQU8sT0FBT0YsUUFBUSxXQUFXQSxNQUFNLE1BQU0sSUFBSSxDQUFDSCxzQkFBc0IsQ0FBQ00sZUFBZSxDQUFDO1lBQUVDLElBQUlKO1FBQUk7UUFFekcsT0FBTztZQUNOSSxJQUFJRixLQUFLRSxFQUFFO1lBQ1hDLE1BQU0sTUFBTSxJQUFJLENBQUNQLHdCQUF3QixDQUFDQyxJQUFJLENBQUNHLEtBQUtHLElBQUksSUFBSUgsS0FBS0ksTUFBTSxFQUFFTDtRQUMxRTtJQUNEO0lBR09NLFNBQ05DLEtBQVksRUFDWlAsRUFBTyxFQUNOO1FBQ0QsT0FBT1EsUUFBUUMsR0FBRyxDQUFDRixNQUFNRyxHQUFHLENBQUNDLENBQUFBLElBQUssSUFBSSxDQUFDYixJQUFJLENBQUNhLEdBQUdYO0lBQ2hEO0FBQ0Q7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OzsyQkEzQmFKIn0=