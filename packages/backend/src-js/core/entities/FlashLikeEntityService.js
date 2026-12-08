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
import { FlashEntityService } from "./FlashEntityService.js";
export class FlashLikeEntityService {
    flashLikesRepository;
    flashEntityService;
    constructor(flashLikesRepository, flashEntityService){
        this.flashLikesRepository = flashLikesRepository;
        this.flashEntityService = flashEntityService;
    }
    async pack(src, me) {
        const like = typeof src === 'object' ? src : await this.flashLikesRepository.findOneByOrFail({
            id: src
        });
        return {
            id: like.id,
            flash: await this.flashEntityService.pack(like.flash ?? like.flashId, me)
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
], FlashLikeEntityService.prototype, "pack", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Array,
        Object
    ]),
    _ts_metadata("design:returntype", void 0)
], FlashLikeEntityService.prototype, "packMany", null);
FlashLikeEntityService = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.flashLikesRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof FlashLikesRepository === "undefined" ? Object : FlashLikesRepository,
        typeof FlashEntityService === "undefined" ? Object : FlashEntityService
    ])
], FlashLikeEntityService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uL3NyYy9jb3JlL2VudGl0aWVzL0ZsYXNoTGlrZUVudGl0eVNlcnZpY2UudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEluamVjdCwgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB7IERJIH0gZnJvbSAnQC9kaS1zeW1ib2xzLmpzJztcbmltcG9ydCB0eXBlIHsgRmxhc2hMaWtlc1JlcG9zaXRvcnkgfSBmcm9tICdAL21vZGVscy9fLmpzJztcbmltcG9ydCB0eXBlIHsgfSBmcm9tICdAL21vZGVscy9CbG9ja2luZy5qcyc7XG5pbXBvcnQgdHlwZSB7IE1pVXNlciB9IGZyb20gJ0AvbW9kZWxzL1VzZXIuanMnO1xuaW1wb3J0IHR5cGUgeyBNaUZsYXNoTGlrZSB9IGZyb20gJ0AvbW9kZWxzL0ZsYXNoTGlrZS5qcyc7XG5pbXBvcnQgeyBiaW5kVGhpcyB9IGZyb20gJ0AvZGVjb3JhdG9ycy5qcyc7XG5pbXBvcnQgeyBGbGFzaEVudGl0eVNlcnZpY2UgfSBmcm9tICcuL0ZsYXNoRW50aXR5U2VydmljZS5qcyc7XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBjbGFzcyBGbGFzaExpa2VFbnRpdHlTZXJ2aWNlIHtcblx0Y29uc3RydWN0b3IoXG5cdFx0QEluamVjdChESS5mbGFzaExpa2VzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIGZsYXNoTGlrZXNSZXBvc2l0b3J5OiBGbGFzaExpa2VzUmVwb3NpdG9yeSxcblxuXHRcdHByaXZhdGUgZmxhc2hFbnRpdHlTZXJ2aWNlOiBGbGFzaEVudGl0eVNlcnZpY2UsXG5cdCkge1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyBwYWNrKFxuXHRcdHNyYzogTWlGbGFzaExpa2VbJ2lkJ10gfCBNaUZsYXNoTGlrZSxcblx0XHRtZT86IHsgaWQ6IE1pVXNlclsnaWQnXSB9IHwgbnVsbCB8IHVuZGVmaW5lZCxcblx0KSB7XG5cdFx0Y29uc3QgbGlrZSA9IHR5cGVvZiBzcmMgPT09ICdvYmplY3QnID8gc3JjIDogYXdhaXQgdGhpcy5mbGFzaExpa2VzUmVwb3NpdG9yeS5maW5kT25lQnlPckZhaWwoeyBpZDogc3JjIH0pO1xuXG5cdFx0cmV0dXJuIHtcblx0XHRcdGlkOiBsaWtlLmlkLFxuXHRcdFx0Zmxhc2g6IGF3YWl0IHRoaXMuZmxhc2hFbnRpdHlTZXJ2aWNlLnBhY2sobGlrZS5mbGFzaCA/PyBsaWtlLmZsYXNoSWQsIG1lKSxcblx0XHR9O1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBwYWNrTWFueShcblx0XHRsaWtlczogYW55W10sXG5cdFx0bWU6IHsgaWQ6IE1pVXNlclsnaWQnXSB9LFxuXHQpIHtcblx0XHRyZXR1cm4gUHJvbWlzZS5hbGwobGlrZXMubWFwKHggPT4gdGhpcy5wYWNrKHgsIG1lKSkpO1xuXHR9XG59XG5cbiJdLCJuYW1lcyI6WyJJbmplY3QiLCJJbmplY3RhYmxlIiwiREkiLCJiaW5kVGhpcyIsIkZsYXNoRW50aXR5U2VydmljZSIsIkZsYXNoTGlrZUVudGl0eVNlcnZpY2UiLCJmbGFzaExpa2VzUmVwb3NpdG9yeSIsImZsYXNoRW50aXR5U2VydmljZSIsInBhY2siLCJzcmMiLCJtZSIsImxpa2UiLCJmaW5kT25lQnlPckZhaWwiLCJpZCIsImZsYXNoIiwiZmxhc2hJZCIsInBhY2tNYW55IiwibGlrZXMiLCJQcm9taXNlIiwiYWxsIiwibWFwIiwieCJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxNQUFNLEVBQUVDLFVBQVUsUUFBUSxpQkFBaUI7QUFDcEQsU0FBU0MsRUFBRSxRQUFRLHNCQUFrQjtBQUtyQyxTQUFTQyxRQUFRLFFBQVEsc0JBQWtCO0FBQzNDLFNBQVNDLGtCQUFrQixRQUFRLDBCQUEwQjtBQUc3RCxPQUFPLE1BQU1DOzs7SUFDWixZQUNDLEFBQ1FDLG9CQUEwQyxFQUVsRCxBQUFRQyxrQkFBc0MsQ0FDN0M7YUFIT0QsdUJBQUFBO2FBRUFDLHFCQUFBQTtJQUVUO0lBRUEsTUFDYUMsS0FDWkMsR0FBb0MsRUFDcENDLEVBQTRDLEVBQzNDO1FBQ0QsTUFBTUMsT0FBTyxPQUFPRixRQUFRLFdBQVdBLE1BQU0sTUFBTSxJQUFJLENBQUNILG9CQUFvQixDQUFDTSxlQUFlLENBQUM7WUFBRUMsSUFBSUo7UUFBSTtRQUV2RyxPQUFPO1lBQ05JLElBQUlGLEtBQUtFLEVBQUU7WUFDWEMsT0FBTyxNQUFNLElBQUksQ0FBQ1Asa0JBQWtCLENBQUNDLElBQUksQ0FBQ0csS0FBS0csS0FBSyxJQUFJSCxLQUFLSSxPQUFPLEVBQUVMO1FBQ3ZFO0lBQ0Q7SUFHT00sU0FDTkMsS0FBWSxFQUNaUCxFQUF3QixFQUN2QjtRQUNELE9BQU9RLFFBQVFDLEdBQUcsQ0FBQ0YsTUFBTUcsR0FBRyxDQUFDQyxDQUFBQSxJQUFLLElBQUksQ0FBQ2IsSUFBSSxDQUFDYSxHQUFHWDtJQUNoRDtBQUNEOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7MkJBM0JhSiJ9