function _ts_decorate(decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for(var i = decorators.length - 1; i >= 0; i--)if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
}
function _ts_metadata(k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
}
/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */ import { Injectable } from "@nestjs/common";
import { bindThis } from "../../../decorators.js";
import { NoteEntityService } from "../../../core/entities/NoteEntityService.js";
import { deepClone } from "../../../misc/clone.js";
import { isRenotePacked, isQuotePacked } from "../../../misc/is-renote.js";
export class NoteStreamingHidingService {
    noteEntityService;
    constructor(noteEntityService){
        this.noteEntityService = noteEntityService;
    }
    collectRenoteChain(note) {
        const renoteChain = [];
        for(let current = note; current != null; current = current.renote){
            renoteChain.push(current);
        }
        return renoteChain;
    }
    /**
	 * ストリーミング配信用にノートの内容を隠す（あるいはそもそも送信しない）判定及び処理を行う。
	 *
	 * 隠す処理が必要な場合は元のノートをクローンして変更を適用したものを返し、
	 * 送信すべきでない場合は `null` を返す。
	 * 変更が不要な場合は元のノートの参照をそのまま返す。
	 *
	 * @param note - 処理対象のノート
	 * @param meId - 閲覧者のユーザー ID （未ログインの場合は `null`）
	 * @returns 配信するノートオブジェクト、または配信スキップの場合は `null`
	 */ async filter(note, meId) {
        const renoteChain = this.collectRenoteChain(note);
        const shouldHide = await Promise.all(renoteChain.map((n)=>this.noteEntityService.shouldHideNote(n, meId)));
        if (!shouldHide.some((h)=>h)) {
            // 隠す必要がない場合は元のノートをそのまま返す
            return note;
        }
        if (renoteChain.some((n)=>isRenotePacked(n) && !isQuotePacked(n))) {
            // 純粋リノートの場合は配信をスキップする
            return null;
        }
        const clonedNote = deepClone(note);
        let currentCloned = clonedNote;
        for(let i = 0; i < renoteChain.length; i++){
            if (shouldHide[i]) {
                this.noteEntityService.hideNote(currentCloned);
            }
            currentCloned = currentCloned.renote;
        }
        return clonedNote;
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof Packed === "undefined" ? Object : Packed,
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], NoteStreamingHidingService.prototype, "filter", null);
NoteStreamingHidingService = _ts_decorate([
    Injectable(),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof NoteEntityService === "undefined" ? Object : NoteEntityService
    ])
], NoteStreamingHidingService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL3N0cmVhbS9Ob3RlU3RyZWFtaW5nSGlkaW5nU2VydmljZS50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB7IGJpbmRUaGlzIH0gZnJvbSAnQC9kZWNvcmF0b3JzLmpzJztcbmltcG9ydCB7IE5vdGVFbnRpdHlTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL2VudGl0aWVzL05vdGVFbnRpdHlTZXJ2aWNlLmpzJztcbmltcG9ydCB7IGRlZXBDbG9uZSB9IGZyb20gJ0AvbWlzYy9jbG9uZS5qcyc7XG5pbXBvcnQgeyBpc1Jlbm90ZVBhY2tlZCwgaXNRdW90ZVBhY2tlZCB9IGZyb20gJ0AvbWlzYy9pcy1yZW5vdGUuanMnO1xuaW1wb3J0IHR5cGUgeyBQYWNrZWQgfSBmcm9tICdAL21pc2MvanNvbi1zY2hlbWEuanMnO1xuaW1wb3J0IHR5cGUgeyBNaVVzZXIgfSBmcm9tICdAL21vZGVscy9Vc2VyLmpzJztcblxuLyoqIFN0cmVhbeOBq+OBiuOBhOOBpuOAgeODjuODvOODiOOCkumaoOOBme+8iGhpZGVOb3Rl77yJ44KS6YGp55So44GZ44KL44Gf44KB44GuU2VydmljZSAqL1xuQEluamVjdGFibGUoKVxuZXhwb3J0IGNsYXNzIE5vdGVTdHJlYW1pbmdIaWRpbmdTZXJ2aWNlIHtcblx0Y29uc3RydWN0b3IoXG5cdFx0cHJpdmF0ZSBub3RlRW50aXR5U2VydmljZTogTm90ZUVudGl0eVNlcnZpY2UsXG5cdCkge31cblxuXHRwcml2YXRlIGNvbGxlY3RSZW5vdGVDaGFpbihub3RlOiBQYWNrZWQ8J05vdGUnPik6IFBhY2tlZDwnTm90ZSc+W10ge1xuXHRcdGNvbnN0IHJlbm90ZUNoYWluOiBQYWNrZWQ8J05vdGUnPltdID0gW107XG5cblx0XHRmb3IgKGxldCBjdXJyZW50OiBQYWNrZWQ8J05vdGUnPiB8IG51bGwgfCB1bmRlZmluZWQgPSBub3RlOyBjdXJyZW50ICE9IG51bGw7IGN1cnJlbnQgPSBjdXJyZW50LnJlbm90ZSkge1xuXHRcdFx0cmVub3RlQ2hhaW4ucHVzaChjdXJyZW50KTtcblx0XHR9XG5cblx0XHRyZXR1cm4gcmVub3RlQ2hhaW47XG5cdH1cblxuXHQvKipcblx0ICog44K544OI44Oq44O844Of44Oz44Kw6YWN5L+h55So44Gr44OO44O844OI44Gu5YaF5a6544KS6Zqg44GZ77yI44GC44KL44GE44Gv44Gd44KC44Gd44KC6YCB5L+h44GX44Gq44GE77yJ5Yik5a6a5Y+K44Gz5Yem55CG44KS6KGM44GG44CCXG5cdCAqXG5cdCAqIOmaoOOBmeWHpueQhuOBjOW/heimgeOBquWgtOWQiOOBr+WFg+OBruODjuODvOODiOOCkuOCr+ODreODvOODs+OBl+OBpuWkieabtOOCkumBqeeUqOOBl+OBn+OCguOBruOCkui/lOOBl+OAgVxuXHQgKiDpgIHkv6HjgZnjgbnjgY3jgafjgarjgYTloLTlkIjjga8gYG51bGxgIOOCkui/lOOBmeOAglxuXHQgKiDlpInmm7TjgYzkuI3opoHjgarloLTlkIjjga/lhYPjga7jg47jg7zjg4jjga7lj4LnhafjgpLjgZ3jga7jgb7jgb7ov5TjgZnjgIJcblx0ICpcblx0ICogQHBhcmFtIG5vdGUgLSDlh6bnkIblr77osaHjga7jg47jg7zjg4hcblx0ICogQHBhcmFtIG1lSWQgLSDplrLopqfogIXjga7jg6bjg7zjgrbjg7wgSUQg77yI5pyq44Ot44Kw44Kk44Oz44Gu5aC05ZCI44GvIGBudWxsYO+8iVxuXHQgKiBAcmV0dXJucyDphY3kv6HjgZnjgovjg47jg7zjg4jjgqrjg5bjgrjjgqfjgq/jg4jjgIHjgb7jgZ/jga/phY3kv6Hjgrnjgq3jg4Pjg5fjga7loLTlkIjjga8gYG51bGxgXG5cdCAqL1xuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIGZpbHRlcihub3RlOiBQYWNrZWQ8J05vdGUnPiwgbWVJZDogTWlVc2VyWydpZCddIHwgbnVsbCk6IFByb21pc2U8UGFja2VkPCdOb3RlJz4gfCBudWxsPiB7XG5cdFx0Y29uc3QgcmVub3RlQ2hhaW4gPSB0aGlzLmNvbGxlY3RSZW5vdGVDaGFpbihub3RlKTtcblx0XHRjb25zdCBzaG91bGRIaWRlID0gYXdhaXQgUHJvbWlzZS5hbGwocmVub3RlQ2hhaW4ubWFwKG4gPT4gdGhpcy5ub3RlRW50aXR5U2VydmljZS5zaG91bGRIaWRlTm90ZShuLCBtZUlkKSkpO1xuXG5cdFx0aWYgKCFzaG91bGRIaWRlLnNvbWUoaCA9PiBoKSkge1xuXHRcdFx0Ly8g6Zqg44GZ5b+F6KaB44GM44Gq44GE5aC05ZCI44Gv5YWD44Gu44OO44O844OI44KS44Gd44Gu44G+44G+6L+U44GZXG5cdFx0XHRyZXR1cm4gbm90ZTtcblx0XHR9XG5cblx0XHRpZiAocmVub3RlQ2hhaW4uc29tZShuID0+IGlzUmVub3RlUGFja2VkKG4pICYmICFpc1F1b3RlUGFja2VkKG4pKSkge1xuXHRcdFx0Ly8g57SU57KL44Oq44OO44O844OI44Gu5aC05ZCI44Gv6YWN5L+h44KS44K544Kt44OD44OX44GZ44KLXG5cdFx0XHRyZXR1cm4gbnVsbDtcblx0XHR9XG5cblx0XHRjb25zdCBjbG9uZWROb3RlID0gZGVlcENsb25lKG5vdGUpO1xuXHRcdGxldCBjdXJyZW50Q2xvbmVkID0gY2xvbmVkTm90ZTtcblxuXHRcdGZvciAobGV0IGkgPSAwOyBpIDwgcmVub3RlQ2hhaW4ubGVuZ3RoOyBpKyspIHtcblx0XHRcdGlmIChzaG91bGRIaWRlW2ldKSB7XG5cdFx0XHRcdHRoaXMubm90ZUVudGl0eVNlcnZpY2UuaGlkZU5vdGUoY3VycmVudENsb25lZCk7XG5cdFx0XHR9XG5cdFx0XHRjdXJyZW50Q2xvbmVkID0gY3VycmVudENsb25lZC5yZW5vdGUhO1xuXHRcdH1cblxuXHRcdHJldHVybiBjbG9uZWROb3RlO1xuXHR9XG59XG4iXSwibmFtZXMiOlsiSW5qZWN0YWJsZSIsImJpbmRUaGlzIiwiTm90ZUVudGl0eVNlcnZpY2UiLCJkZWVwQ2xvbmUiLCJpc1Jlbm90ZVBhY2tlZCIsImlzUXVvdGVQYWNrZWQiLCJOb3RlU3RyZWFtaW5nSGlkaW5nU2VydmljZSIsIm5vdGVFbnRpdHlTZXJ2aWNlIiwiY29sbGVjdFJlbm90ZUNoYWluIiwibm90ZSIsInJlbm90ZUNoYWluIiwiY3VycmVudCIsInJlbm90ZSIsInB1c2giLCJmaWx0ZXIiLCJtZUlkIiwic2hvdWxkSGlkZSIsIlByb21pc2UiLCJhbGwiLCJtYXAiLCJuIiwic2hvdWxkSGlkZU5vdGUiLCJzb21lIiwiaCIsImNsb25lZE5vdGUiLCJjdXJyZW50Q2xvbmVkIiwiaSIsImxlbmd0aCIsImhpZGVOb3RlIl0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxVQUFVLFFBQVEsaUJBQWlCO0FBQzVDLFNBQVNDLFFBQVEsUUFBUSx5QkFBa0I7QUFDM0MsU0FBU0MsaUJBQWlCLFFBQVEsOENBQXVDO0FBQ3pFLFNBQVNDLFNBQVMsUUFBUSx5QkFBa0I7QUFDNUMsU0FBU0MsY0FBYyxFQUFFQyxhQUFhLFFBQVEsNkJBQXNCO0FBTXBFLE9BQU8sTUFBTUM7O0lBQ1osWUFDQyxBQUFRQyxpQkFBb0MsQ0FDM0M7YUFET0Esb0JBQUFBO0lBQ047SUFFS0MsbUJBQW1CQyxJQUFvQixFQUFvQjtRQUNsRSxNQUFNQyxjQUFnQyxFQUFFO1FBRXhDLElBQUssSUFBSUMsVUFBNkNGLE1BQU1FLFdBQVcsTUFBTUEsVUFBVUEsUUFBUUMsTUFBTSxDQUFFO1lBQ3RHRixZQUFZRyxJQUFJLENBQUNGO1FBQ2xCO1FBRUEsT0FBT0Q7SUFDUjtJQUVBOzs7Ozs7Ozs7O0VBVUMsR0FDRCxNQUNhSSxPQUFPTCxJQUFvQixFQUFFTSxJQUF5QixFQUFrQztRQUNwRyxNQUFNTCxjQUFjLElBQUksQ0FBQ0Ysa0JBQWtCLENBQUNDO1FBQzVDLE1BQU1PLGFBQWEsTUFBTUMsUUFBUUMsR0FBRyxDQUFDUixZQUFZUyxHQUFHLENBQUNDLENBQUFBLElBQUssSUFBSSxDQUFDYixpQkFBaUIsQ0FBQ2MsY0FBYyxDQUFDRCxHQUFHTDtRQUVuRyxJQUFJLENBQUNDLFdBQVdNLElBQUksQ0FBQ0MsQ0FBQUEsSUFBS0EsSUFBSTtZQUM3Qix5QkFBeUI7WUFDekIsT0FBT2Q7UUFDUjtRQUVBLElBQUlDLFlBQVlZLElBQUksQ0FBQ0YsQ0FBQUEsSUFBS2hCLGVBQWVnQixNQUFNLENBQUNmLGNBQWNlLEtBQUs7WUFDbEUsc0JBQXNCO1lBQ3RCLE9BQU87UUFDUjtRQUVBLE1BQU1JLGFBQWFyQixVQUFVTTtRQUM3QixJQUFJZ0IsZ0JBQWdCRDtRQUVwQixJQUFLLElBQUlFLElBQUksR0FBR0EsSUFBSWhCLFlBQVlpQixNQUFNLEVBQUVELElBQUs7WUFDNUMsSUFBSVYsVUFBVSxDQUFDVSxFQUFFLEVBQUU7Z0JBQ2xCLElBQUksQ0FBQ25CLGlCQUFpQixDQUFDcUIsUUFBUSxDQUFDSDtZQUNqQztZQUNBQSxnQkFBZ0JBLGNBQWNiLE1BQU07UUFDckM7UUFFQSxPQUFPWTtJQUNSO0FBQ0QifQ==