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
import * as mfm from "mfm-js";
import { MfmService } from "../MfmService.js";
import { bindThis } from "../../decorators.js";
import { extractApHashtagObjects } from "./models/tag.js";
export class ApMfmService {
    mfmService;
    constructor(mfmService){
        this.mfmService = mfmService;
    }
    htmlToMfm(html, tag) {
        const hashtagNames = extractApHashtagObjects(tag).map((x)=>x.name);
        return this.mfmService.fromHtml(html, hashtagNames);
    }
    getNoteHtml(note, extraHtml = null) {
        let noMisskeyContent = false;
        const srcMfm = note.text ?? '';
        const parsed = mfm.parse(srcMfm);
        if (extraHtml == null && parsed.every((n)=>[
                'text',
                'unicodeEmoji',
                'emojiCode',
                'mention',
                'hashtag',
                'url'
            ].includes(n.type))) {
            noMisskeyContent = true;
        }
        const content = this.mfmService.toHtml(parsed, JSON.parse(note.mentionedRemoteUsers), extraHtml);
        return {
            content,
            noMisskeyContent
        };
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        String,
        Object
    ]),
    _ts_metadata("design:returntype", String)
], ApMfmService.prototype, "htmlToMfm", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof Pick === "undefined" ? Object : Pick,
        Object
    ]),
    _ts_metadata("design:returntype", void 0)
], ApMfmService.prototype, "getNoteHtml", null);
ApMfmService = _ts_decorate([
    Injectable(),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MfmService === "undefined" ? Object : MfmService
    ])
], ApMfmService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uL3NyYy9jb3JlL2FjdGl2aXR5cHViL0FwTWZtU2VydmljZS50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCAqIGFzIG1mbSBmcm9tICdtZm0tanMnO1xuaW1wb3J0IHsgTWZtU2VydmljZSB9IGZyb20gJ0AvY29yZS9NZm1TZXJ2aWNlLmpzJztcbmltcG9ydCB0eXBlIHsgTWlOb3RlIH0gZnJvbSAnQC9tb2RlbHMvTm90ZS5qcyc7XG5pbXBvcnQgeyBiaW5kVGhpcyB9IGZyb20gJ0AvZGVjb3JhdG9ycy5qcyc7XG5pbXBvcnQgeyBleHRyYWN0QXBIYXNodGFnT2JqZWN0cyB9IGZyb20gJy4vbW9kZWxzL3RhZy5qcyc7XG5pbXBvcnQgdHlwZSB7IElPYmplY3QgfSBmcm9tICcuL3R5cGUuanMnO1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgY2xhc3MgQXBNZm1TZXJ2aWNlIHtcblx0Y29uc3RydWN0b3IoXG5cdFx0cHJpdmF0ZSBtZm1TZXJ2aWNlOiBNZm1TZXJ2aWNlLFxuXHQpIHtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgaHRtbFRvTWZtKGh0bWw6IHN0cmluZywgdGFnPzogSU9iamVjdCB8IElPYmplY3RbXSk6IHN0cmluZyB7XG5cdFx0Y29uc3QgaGFzaHRhZ05hbWVzID0gZXh0cmFjdEFwSGFzaHRhZ09iamVjdHModGFnKS5tYXAoeCA9PiB4Lm5hbWUpO1xuXHRcdHJldHVybiB0aGlzLm1mbVNlcnZpY2UuZnJvbUh0bWwoaHRtbCwgaGFzaHRhZ05hbWVzKTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgZ2V0Tm90ZUh0bWwobm90ZTogUGljazxNaU5vdGUsICd0ZXh0JyB8ICdtZW50aW9uZWRSZW1vdGVVc2Vycyc+LCBleHRyYUh0bWw6IHN0cmluZyB8IG51bGwgPSBudWxsKSB7XG5cdFx0bGV0IG5vTWlzc2tleUNvbnRlbnQgPSBmYWxzZTtcblx0XHRjb25zdCBzcmNNZm0gPSAobm90ZS50ZXh0ID8/ICcnKTtcblxuXHRcdGNvbnN0IHBhcnNlZCA9IG1mbS5wYXJzZShzcmNNZm0pO1xuXG5cdFx0aWYgKGV4dHJhSHRtbCA9PSBudWxsICYmIHBhcnNlZC5ldmVyeShuID0+IFsndGV4dCcsICd1bmljb2RlRW1vamknLCAnZW1vamlDb2RlJywgJ21lbnRpb24nLCAnaGFzaHRhZycsICd1cmwnXS5pbmNsdWRlcyhuLnR5cGUpKSkge1xuXHRcdFx0bm9NaXNza2V5Q29udGVudCA9IHRydWU7XG5cdFx0fVxuXG5cdFx0Y29uc3QgY29udGVudCA9IHRoaXMubWZtU2VydmljZS50b0h0bWwocGFyc2VkLCBKU09OLnBhcnNlKG5vdGUubWVudGlvbmVkUmVtb3RlVXNlcnMpLCBleHRyYUh0bWwpO1xuXG5cdFx0cmV0dXJuIHtcblx0XHRcdGNvbnRlbnQsXG5cdFx0XHRub01pc3NrZXlDb250ZW50LFxuXHRcdH07XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJJbmplY3RhYmxlIiwibWZtIiwiTWZtU2VydmljZSIsImJpbmRUaGlzIiwiZXh0cmFjdEFwSGFzaHRhZ09iamVjdHMiLCJBcE1mbVNlcnZpY2UiLCJtZm1TZXJ2aWNlIiwiaHRtbFRvTWZtIiwiaHRtbCIsInRhZyIsImhhc2h0YWdOYW1lcyIsIm1hcCIsIngiLCJuYW1lIiwiZnJvbUh0bWwiLCJnZXROb3RlSHRtbCIsIm5vdGUiLCJleHRyYUh0bWwiLCJub01pc3NrZXlDb250ZW50Iiwic3JjTWZtIiwidGV4dCIsInBhcnNlZCIsInBhcnNlIiwiZXZlcnkiLCJuIiwiaW5jbHVkZXMiLCJ0eXBlIiwiY29udGVudCIsInRvSHRtbCIsIkpTT04iLCJtZW50aW9uZWRSZW1vdGVVc2VycyJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBU0EsVUFBVSxRQUFRLGlCQUFpQjtBQUM1QyxZQUFZQyxTQUFTLFNBQVM7QUFDOUIsU0FBU0MsVUFBVSxRQUFRLG1CQUF1QjtBQUVsRCxTQUFTQyxRQUFRLFFBQVEsc0JBQWtCO0FBQzNDLFNBQVNDLHVCQUF1QixRQUFRLGtCQUFrQjtBQUkxRCxPQUFPLE1BQU1DOztJQUNaLFlBQ0MsQUFBUUMsVUFBc0IsQ0FDN0I7YUFET0EsYUFBQUE7SUFFVDtJQUdPQyxVQUFVQyxJQUFZLEVBQUVDLEdBQXlCLEVBQVU7UUFDakUsTUFBTUMsZUFBZU4sd0JBQXdCSyxLQUFLRSxHQUFHLENBQUNDLENBQUFBLElBQUtBLEVBQUVDLElBQUk7UUFDakUsT0FBTyxJQUFJLENBQUNQLFVBQVUsQ0FBQ1EsUUFBUSxDQUFDTixNQUFNRTtJQUN2QztJQUdPSyxZQUFZQyxJQUFtRCxFQUFFQyxZQUEyQixJQUFJLEVBQUU7UUFDeEcsSUFBSUMsbUJBQW1CO1FBQ3ZCLE1BQU1DLFNBQVVILEtBQUtJLElBQUksSUFBSTtRQUU3QixNQUFNQyxTQUFTcEIsSUFBSXFCLEtBQUssQ0FBQ0g7UUFFekIsSUFBSUYsYUFBYSxRQUFRSSxPQUFPRSxLQUFLLENBQUNDLENBQUFBLElBQUs7Z0JBQUM7Z0JBQVE7Z0JBQWdCO2dCQUFhO2dCQUFXO2dCQUFXO2FBQU0sQ0FBQ0MsUUFBUSxDQUFDRCxFQUFFRSxJQUFJLElBQUk7WUFDaElSLG1CQUFtQjtRQUNwQjtRQUVBLE1BQU1TLFVBQVUsSUFBSSxDQUFDckIsVUFBVSxDQUFDc0IsTUFBTSxDQUFDUCxRQUFRUSxLQUFLUCxLQUFLLENBQUNOLEtBQUtjLG9CQUFvQixHQUFHYjtRQUV0RixPQUFPO1lBQ05VO1lBQ0FUO1FBQ0Q7SUFDRDtBQUNEIn0=