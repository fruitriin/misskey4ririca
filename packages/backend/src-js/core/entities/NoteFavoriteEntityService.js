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
import { IdService } from "../IdService.js";
import { NoteEntityService } from "./NoteEntityService.js";
export class NoteFavoriteEntityService {
    noteFavoritesRepository;
    noteEntityService;
    idService;
    constructor(noteFavoritesRepository, noteEntityService, idService){
        this.noteFavoritesRepository = noteFavoritesRepository;
        this.noteEntityService = noteEntityService;
        this.idService = idService;
    }
    async pack(src, me) {
        const favorite = typeof src === 'object' ? src : await this.noteFavoritesRepository.findOneByOrFail({
            id: src
        });
        return {
            id: favorite.id,
            createdAt: this.idService.parse(favorite.id).date.toISOString(),
            noteId: favorite.noteId,
            note: await this.noteEntityService.pack(favorite.note ?? favorite.noteId, me)
        };
    }
    packMany(favorites, me) {
        return Promise.all(favorites.map((x)=>this.pack(x, me)));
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
], NoteFavoriteEntityService.prototype, "pack", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Array,
        Object
    ]),
    _ts_metadata("design:returntype", void 0)
], NoteFavoriteEntityService.prototype, "packMany", null);
NoteFavoriteEntityService = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.noteFavoritesRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof NoteFavoritesRepository === "undefined" ? Object : NoteFavoritesRepository,
        typeof NoteEntityService === "undefined" ? Object : NoteEntityService,
        typeof IdService === "undefined" ? Object : IdService
    ])
], NoteFavoriteEntityService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uL3NyYy9jb3JlL2VudGl0aWVzL05vdGVGYXZvcml0ZUVudGl0eVNlcnZpY2UudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEluamVjdCwgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB7IERJIH0gZnJvbSAnQC9kaS1zeW1ib2xzLmpzJztcbmltcG9ydCB0eXBlIHsgTm90ZUZhdm9yaXRlc1JlcG9zaXRvcnkgfSBmcm9tICdAL21vZGVscy9fLmpzJztcbmltcG9ydCB0eXBlIHsgfSBmcm9tICdAL21vZGVscy9CbG9ja2luZy5qcyc7XG5pbXBvcnQgdHlwZSB7IE1pVXNlciB9IGZyb20gJ0AvbW9kZWxzL1VzZXIuanMnO1xuaW1wb3J0IHR5cGUgeyBNaU5vdGVGYXZvcml0ZSB9IGZyb20gJ0AvbW9kZWxzL05vdGVGYXZvcml0ZS5qcyc7XG5pbXBvcnQgeyBiaW5kVGhpcyB9IGZyb20gJ0AvZGVjb3JhdG9ycy5qcyc7XG5pbXBvcnQgeyBJZFNlcnZpY2UgfSBmcm9tICdAL2NvcmUvSWRTZXJ2aWNlLmpzJztcbmltcG9ydCB7IE5vdGVFbnRpdHlTZXJ2aWNlIH0gZnJvbSAnLi9Ob3RlRW50aXR5U2VydmljZS5qcyc7XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBjbGFzcyBOb3RlRmF2b3JpdGVFbnRpdHlTZXJ2aWNlIHtcblx0Y29uc3RydWN0b3IoXG5cdFx0QEluamVjdChESS5ub3RlRmF2b3JpdGVzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIG5vdGVGYXZvcml0ZXNSZXBvc2l0b3J5OiBOb3RlRmF2b3JpdGVzUmVwb3NpdG9yeSxcblxuXHRcdHByaXZhdGUgbm90ZUVudGl0eVNlcnZpY2U6IE5vdGVFbnRpdHlTZXJ2aWNlLFxuXHRcdHByaXZhdGUgaWRTZXJ2aWNlOiBJZFNlcnZpY2UsXG5cdCkge1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyBwYWNrKFxuXHRcdHNyYzogTWlOb3RlRmF2b3JpdGVbJ2lkJ10gfCBNaU5vdGVGYXZvcml0ZSxcblx0XHRtZT86IHsgaWQ6IE1pVXNlclsnaWQnXSB9IHwgbnVsbCB8IHVuZGVmaW5lZCxcblx0KSB7XG5cdFx0Y29uc3QgZmF2b3JpdGUgPSB0eXBlb2Ygc3JjID09PSAnb2JqZWN0JyA/IHNyYyA6IGF3YWl0IHRoaXMubm90ZUZhdm9yaXRlc1JlcG9zaXRvcnkuZmluZE9uZUJ5T3JGYWlsKHsgaWQ6IHNyYyB9KTtcblxuXHRcdHJldHVybiB7XG5cdFx0XHRpZDogZmF2b3JpdGUuaWQsXG5cdFx0XHRjcmVhdGVkQXQ6IHRoaXMuaWRTZXJ2aWNlLnBhcnNlKGZhdm9yaXRlLmlkKS5kYXRlLnRvSVNPU3RyaW5nKCksXG5cdFx0XHRub3RlSWQ6IGZhdm9yaXRlLm5vdGVJZCxcblx0XHRcdG5vdGU6IGF3YWl0IHRoaXMubm90ZUVudGl0eVNlcnZpY2UucGFjayhmYXZvcml0ZS5ub3RlID8/IGZhdm9yaXRlLm5vdGVJZCwgbWUpLFxuXHRcdH07XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIHBhY2tNYW55KFxuXHRcdGZhdm9yaXRlczogYW55W10sXG5cdFx0bWU6IHsgaWQ6IE1pVXNlclsnaWQnXSB9LFxuXHQpIHtcblx0XHRyZXR1cm4gUHJvbWlzZS5hbGwoZmF2b3JpdGVzLm1hcCh4ID0+IHRoaXMucGFjayh4LCBtZSkpKTtcblx0fVxufVxuIl0sIm5hbWVzIjpbIkluamVjdCIsIkluamVjdGFibGUiLCJESSIsImJpbmRUaGlzIiwiSWRTZXJ2aWNlIiwiTm90ZUVudGl0eVNlcnZpY2UiLCJOb3RlRmF2b3JpdGVFbnRpdHlTZXJ2aWNlIiwibm90ZUZhdm9yaXRlc1JlcG9zaXRvcnkiLCJub3RlRW50aXR5U2VydmljZSIsImlkU2VydmljZSIsInBhY2siLCJzcmMiLCJtZSIsImZhdm9yaXRlIiwiZmluZE9uZUJ5T3JGYWlsIiwiaWQiLCJjcmVhdGVkQXQiLCJwYXJzZSIsImRhdGUiLCJ0b0lTT1N0cmluZyIsIm5vdGVJZCIsIm5vdGUiLCJwYWNrTWFueSIsImZhdm9yaXRlcyIsIlByb21pc2UiLCJhbGwiLCJtYXAiLCJ4Il0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLE1BQU0sRUFBRUMsVUFBVSxRQUFRLGlCQUFpQjtBQUNwRCxTQUFTQyxFQUFFLFFBQVEsc0JBQWtCO0FBS3JDLFNBQVNDLFFBQVEsUUFBUSxzQkFBa0I7QUFDM0MsU0FBU0MsU0FBUyxRQUFRLGtCQUFzQjtBQUNoRCxTQUFTQyxpQkFBaUIsUUFBUSx5QkFBeUI7QUFHM0QsT0FBTyxNQUFNQzs7OztJQUNaLFlBQ0MsQUFDUUMsdUJBQWdELEVBRXhELEFBQVFDLGlCQUFvQyxFQUM1QyxBQUFRQyxTQUFvQixDQUMzQjthQUpPRiwwQkFBQUE7YUFFQUMsb0JBQUFBO2FBQ0FDLFlBQUFBO0lBRVQ7SUFFQSxNQUNhQyxLQUNaQyxHQUEwQyxFQUMxQ0MsRUFBNEMsRUFDM0M7UUFDRCxNQUFNQyxXQUFXLE9BQU9GLFFBQVEsV0FBV0EsTUFBTSxNQUFNLElBQUksQ0FBQ0osdUJBQXVCLENBQUNPLGVBQWUsQ0FBQztZQUFFQyxJQUFJSjtRQUFJO1FBRTlHLE9BQU87WUFDTkksSUFBSUYsU0FBU0UsRUFBRTtZQUNmQyxXQUFXLElBQUksQ0FBQ1AsU0FBUyxDQUFDUSxLQUFLLENBQUNKLFNBQVNFLEVBQUUsRUFBRUcsSUFBSSxDQUFDQyxXQUFXO1lBQzdEQyxRQUFRUCxTQUFTTyxNQUFNO1lBQ3ZCQyxNQUFNLE1BQU0sSUFBSSxDQUFDYixpQkFBaUIsQ0FBQ0UsSUFBSSxDQUFDRyxTQUFTUSxJQUFJLElBQUlSLFNBQVNPLE1BQU0sRUFBRVI7UUFDM0U7SUFDRDtJQUdPVSxTQUNOQyxTQUFnQixFQUNoQlgsRUFBd0IsRUFDdkI7UUFDRCxPQUFPWSxRQUFRQyxHQUFHLENBQUNGLFVBQVVHLEdBQUcsQ0FBQ0MsQ0FBQUEsSUFBSyxJQUFJLENBQUNqQixJQUFJLENBQUNpQixHQUFHZjtJQUNwRDtBQUNEOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7MkJBOUJhTCJ9