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
import { PageEntityService } from "./PageEntityService.js";
export class PageLikeEntityService {
    pageLikesRepository;
    pageEntityService;
    constructor(pageLikesRepository, pageEntityService){
        this.pageLikesRepository = pageLikesRepository;
        this.pageEntityService = pageEntityService;
    }
    async pack(src, me) {
        const like = typeof src === 'object' ? src : await this.pageLikesRepository.findOneByOrFail({
            id: src
        });
        return {
            id: like.id,
            page: await this.pageEntityService.pack(like.page ?? like.pageId, me)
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
], PageLikeEntityService.prototype, "pack", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Array,
        Object
    ]),
    _ts_metadata("design:returntype", void 0)
], PageLikeEntityService.prototype, "packMany", null);
PageLikeEntityService = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.pageLikesRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof PageLikesRepository === "undefined" ? Object : PageLikesRepository,
        typeof PageEntityService === "undefined" ? Object : PageEntityService
    ])
], PageLikeEntityService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uL3NyYy9jb3JlL2VudGl0aWVzL1BhZ2VMaWtlRW50aXR5U2VydmljZS50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0LCBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuaW1wb3J0IHR5cGUgeyBQYWdlTGlrZXNSZXBvc2l0b3J5IH0gZnJvbSAnQC9tb2RlbHMvXy5qcyc7XG5pbXBvcnQgdHlwZSB7IH0gZnJvbSAnQC9tb2RlbHMvQmxvY2tpbmcuanMnO1xuaW1wb3J0IHR5cGUgeyBNaVVzZXIgfSBmcm9tICdAL21vZGVscy9Vc2VyLmpzJztcbmltcG9ydCB0eXBlIHsgTWlQYWdlTGlrZSB9IGZyb20gJ0AvbW9kZWxzL1BhZ2VMaWtlLmpzJztcbmltcG9ydCB7IGJpbmRUaGlzIH0gZnJvbSAnQC9kZWNvcmF0b3JzLmpzJztcbmltcG9ydCB7IFBhZ2VFbnRpdHlTZXJ2aWNlIH0gZnJvbSAnLi9QYWdlRW50aXR5U2VydmljZS5qcyc7XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBjbGFzcyBQYWdlTGlrZUVudGl0eVNlcnZpY2Uge1xuXHRjb25zdHJ1Y3Rvcihcblx0XHRASW5qZWN0KERJLnBhZ2VMaWtlc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSBwYWdlTGlrZXNSZXBvc2l0b3J5OiBQYWdlTGlrZXNSZXBvc2l0b3J5LFxuXG5cdFx0cHJpdmF0ZSBwYWdlRW50aXR5U2VydmljZTogUGFnZUVudGl0eVNlcnZpY2UsXG5cdCkge1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyBwYWNrKFxuXHRcdHNyYzogTWlQYWdlTGlrZVsnaWQnXSB8IE1pUGFnZUxpa2UsXG5cdFx0bWU/OiB7IGlkOiBNaVVzZXJbJ2lkJ10gfSB8IG51bGwgfCB1bmRlZmluZWQsXG5cdCkge1xuXHRcdGNvbnN0IGxpa2UgPSB0eXBlb2Ygc3JjID09PSAnb2JqZWN0JyA/IHNyYyA6IGF3YWl0IHRoaXMucGFnZUxpa2VzUmVwb3NpdG9yeS5maW5kT25lQnlPckZhaWwoeyBpZDogc3JjIH0pO1xuXG5cdFx0cmV0dXJuIHtcblx0XHRcdGlkOiBsaWtlLmlkLFxuXHRcdFx0cGFnZTogYXdhaXQgdGhpcy5wYWdlRW50aXR5U2VydmljZS5wYWNrKGxpa2UucGFnZSA/PyBsaWtlLnBhZ2VJZCwgbWUpLFxuXHRcdH07XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIHBhY2tNYW55KFxuXHRcdGxpa2VzOiBhbnlbXSxcblx0XHRtZTogeyBpZDogTWlVc2VyWydpZCddIH0sXG5cdCkge1xuXHRcdHJldHVybiBQcm9taXNlLmFsbChsaWtlcy5tYXAoeCA9PiB0aGlzLnBhY2soeCwgbWUpKSk7XG5cdH1cbn1cblxuIl0sIm5hbWVzIjpbIkluamVjdCIsIkluamVjdGFibGUiLCJESSIsImJpbmRUaGlzIiwiUGFnZUVudGl0eVNlcnZpY2UiLCJQYWdlTGlrZUVudGl0eVNlcnZpY2UiLCJwYWdlTGlrZXNSZXBvc2l0b3J5IiwicGFnZUVudGl0eVNlcnZpY2UiLCJwYWNrIiwic3JjIiwibWUiLCJsaWtlIiwiZmluZE9uZUJ5T3JGYWlsIiwiaWQiLCJwYWdlIiwicGFnZUlkIiwicGFja01hbnkiLCJsaWtlcyIsIlByb21pc2UiLCJhbGwiLCJtYXAiLCJ4Il0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLE1BQU0sRUFBRUMsVUFBVSxRQUFRLGlCQUFpQjtBQUNwRCxTQUFTQyxFQUFFLFFBQVEsc0JBQWtCO0FBS3JDLFNBQVNDLFFBQVEsUUFBUSxzQkFBa0I7QUFDM0MsU0FBU0MsaUJBQWlCLFFBQVEseUJBQXlCO0FBRzNELE9BQU8sTUFBTUM7OztJQUNaLFlBQ0MsQUFDUUMsbUJBQXdDLEVBRWhELEFBQVFDLGlCQUFvQyxDQUMzQzthQUhPRCxzQkFBQUE7YUFFQUMsb0JBQUFBO0lBRVQ7SUFFQSxNQUNhQyxLQUNaQyxHQUFrQyxFQUNsQ0MsRUFBNEMsRUFDM0M7UUFDRCxNQUFNQyxPQUFPLE9BQU9GLFFBQVEsV0FBV0EsTUFBTSxNQUFNLElBQUksQ0FBQ0gsbUJBQW1CLENBQUNNLGVBQWUsQ0FBQztZQUFFQyxJQUFJSjtRQUFJO1FBRXRHLE9BQU87WUFDTkksSUFBSUYsS0FBS0UsRUFBRTtZQUNYQyxNQUFNLE1BQU0sSUFBSSxDQUFDUCxpQkFBaUIsQ0FBQ0MsSUFBSSxDQUFDRyxLQUFLRyxJQUFJLElBQUlILEtBQUtJLE1BQU0sRUFBRUw7UUFDbkU7SUFDRDtJQUdPTSxTQUNOQyxLQUFZLEVBQ1pQLEVBQXdCLEVBQ3ZCO1FBQ0QsT0FBT1EsUUFBUUMsR0FBRyxDQUFDRixNQUFNRyxHQUFHLENBQUNDLENBQUFBLElBQUssSUFBSSxDQUFDYixJQUFJLENBQUNhLEdBQUdYO0lBQ2hEO0FBQ0Q7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OzsyQkEzQmFKIn0=