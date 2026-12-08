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
import * as Redis from "ioredis";
import { DI } from "../di-symbols.js";
import { bindThis } from "../decorators.js";
const GLOBAL_NOTES_RANKING_WINDOW = 1000 * 60 * 60 * 24 * 3; // 3日ごと
export const GALLERY_POSTS_RANKING_WINDOW = 1000 * 60 * 60 * 24 * 3; // 3日ごと
const PER_USER_NOTES_RANKING_WINDOW = 1000 * 60 * 60 * 24 * 7; // 1週間ごと
const HASHTAG_RANKING_WINDOW = 1000 * 60 * 60; // 1時間ごと
const featuredEpoc = new Date('2023-01-01T00:00:00Z').getTime();
export class FeaturedService {
    redisClient;
    constructor(redisClient){
        this.redisClient = redisClient;
    }
    getCurrentWindow(windowRange) {
        const passed = new Date().getTime() - featuredEpoc;
        return Math.floor(passed / windowRange);
    }
    async updateRankingOf(name, windowRange, element, score = 1) {
        const currentWindow = this.getCurrentWindow(windowRange);
        const redisTransaction = this.redisClient.multi();
        redisTransaction.zincrby(`${name}:${currentWindow}`, score, element);
        redisTransaction.expire(`${name}:${currentWindow}`, windowRange * 3 / 1000, 'NX'); // "NX -- Set expiry only when the key has no expiry" = 有効期限がないときだけ設定
        await redisTransaction.exec();
    }
    async getRankingOf(name, windowRange, threshold) {
        const currentWindow = this.getCurrentWindow(windowRange);
        const previousWindow = currentWindow - 1;
        const redisPipeline = this.redisClient.pipeline();
        redisPipeline.zrange(`${name}:${currentWindow}`, 0, threshold, 'REV', 'WITHSCORES');
        redisPipeline.zrange(`${name}:${previousWindow}`, 0, threshold, 'REV', 'WITHSCORES');
        const [currentRankingResult, previousRankingResult] = await redisPipeline.exec().then((result)=>result ? result.map((r)=>r[1] ?? []) : [
                [],
                []
            ]);
        const ranking = new Map();
        for(let i = 0; i < currentRankingResult.length; i += 2){
            const noteId = currentRankingResult[i];
            const score = parseInt(currentRankingResult[i + 1], 10);
            ranking.set(noteId, score);
        }
        for(let i = 0; i < previousRankingResult.length; i += 2){
            const noteId = previousRankingResult[i];
            const score = parseInt(previousRankingResult[i + 1], 10);
            const exist = ranking.get(noteId);
            if (exist != null) {
                ranking.set(noteId, (exist + score) / 2);
            } else {
                ranking.set(noteId, score);
            }
        }
        return Array.from(ranking.keys());
    }
    async removeFromRanking(name, windowRange, element) {
        const currentWindow = this.getCurrentWindow(windowRange);
        const previousWindow = currentWindow - 1;
        const redisPipeline = this.redisClient.pipeline();
        redisPipeline.zrem(`${name}:${currentWindow}`, element);
        redisPipeline.zrem(`${name}:${previousWindow}`, element);
        await redisPipeline.exec();
    }
    updateGlobalNotesRanking(noteId, score = 1) {
        return this.updateRankingOf('featuredGlobalNotesRanking', GLOBAL_NOTES_RANKING_WINDOW, noteId, score);
    }
    updateGalleryPostsRanking(galleryPostId, score = 1) {
        return this.updateRankingOf('featuredGalleryPostsRanking', GALLERY_POSTS_RANKING_WINDOW, galleryPostId, score);
    }
    updateInChannelNotesRanking(channelId, noteId, score = 1) {
        return this.updateRankingOf(`featuredInChannelNotesRanking:${channelId}`, GLOBAL_NOTES_RANKING_WINDOW, noteId, score);
    }
    updatePerUserNotesRanking(userId, noteId, score = 1) {
        return this.updateRankingOf(`featuredPerUserNotesRanking:${userId}`, PER_USER_NOTES_RANKING_WINDOW, noteId, score);
    }
    updateHashtagsRanking(hashtag, score = 1) {
        return this.updateRankingOf('featuredHashtagsRanking', HASHTAG_RANKING_WINDOW, hashtag, score);
    }
    getGlobalNotesRanking(threshold) {
        return this.getRankingOf('featuredGlobalNotesRanking', GLOBAL_NOTES_RANKING_WINDOW, threshold);
    }
    getGalleryPostsRanking(threshold) {
        return this.getRankingOf('featuredGalleryPostsRanking', GALLERY_POSTS_RANKING_WINDOW, threshold);
    }
    getInChannelNotesRanking(channelId, threshold) {
        return this.getRankingOf(`featuredInChannelNotesRanking:${channelId}`, GLOBAL_NOTES_RANKING_WINDOW, threshold);
    }
    getPerUserNotesRanking(userId, threshold) {
        return this.getRankingOf(`featuredPerUserNotesRanking:${userId}`, PER_USER_NOTES_RANKING_WINDOW, threshold);
    }
    getHashtagsRanking(threshold) {
        return this.getRankingOf('featuredHashtagsRanking', HASHTAG_RANKING_WINDOW, threshold);
    }
    removeHashtagsFromRanking(hashtag) {
        return this.removeFromRanking('featuredHashtagsRanking', HASHTAG_RANKING_WINDOW, hashtag);
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Number
    ]),
    _ts_metadata("design:returntype", Number)
], FeaturedService.prototype, "getCurrentWindow", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        String,
        Number,
        String,
        void 0
    ]),
    _ts_metadata("design:returntype", Promise)
], FeaturedService.prototype, "updateRankingOf", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        String,
        Number,
        Number
    ]),
    _ts_metadata("design:returntype", Promise)
], FeaturedService.prototype, "getRankingOf", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        String,
        Number,
        String
    ]),
    _ts_metadata("design:returntype", Promise)
], FeaturedService.prototype, "removeFromRanking", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        void 0
    ]),
    _ts_metadata("design:returntype", typeof Promise === "undefined" ? Object : Promise)
], FeaturedService.prototype, "updateGlobalNotesRanking", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        void 0
    ]),
    _ts_metadata("design:returntype", typeof Promise === "undefined" ? Object : Promise)
], FeaturedService.prototype, "updateGalleryPostsRanking", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        Object,
        void 0
    ]),
    _ts_metadata("design:returntype", typeof Promise === "undefined" ? Object : Promise)
], FeaturedService.prototype, "updateInChannelNotesRanking", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        Object,
        void 0
    ]),
    _ts_metadata("design:returntype", typeof Promise === "undefined" ? Object : Promise)
], FeaturedService.prototype, "updatePerUserNotesRanking", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        String,
        void 0
    ]),
    _ts_metadata("design:returntype", typeof Promise === "undefined" ? Object : Promise)
], FeaturedService.prototype, "updateHashtagsRanking", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Number
    ]),
    _ts_metadata("design:returntype", typeof Promise === "undefined" ? Object : Promise)
], FeaturedService.prototype, "getGlobalNotesRanking", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Number
    ]),
    _ts_metadata("design:returntype", typeof Promise === "undefined" ? Object : Promise)
], FeaturedService.prototype, "getGalleryPostsRanking", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        Number
    ]),
    _ts_metadata("design:returntype", typeof Promise === "undefined" ? Object : Promise)
], FeaturedService.prototype, "getInChannelNotesRanking", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        Number
    ]),
    _ts_metadata("design:returntype", typeof Promise === "undefined" ? Object : Promise)
], FeaturedService.prototype, "getPerUserNotesRanking", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Number
    ]),
    _ts_metadata("design:returntype", typeof Promise === "undefined" ? Object : Promise)
], FeaturedService.prototype, "getHashtagsRanking", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        String
    ]),
    _ts_metadata("design:returntype", typeof Promise === "undefined" ? Object : Promise)
], FeaturedService.prototype, "removeHashtagsFromRanking", null);
FeaturedService = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.redis)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof Redis === "undefined" || typeof Redis.Redis === "undefined" ? Object : Redis.Redis
    ])
], FeaturedService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9jb3JlL0ZlYXR1cmVkU2VydmljZS50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0LCBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0ICogYXMgUmVkaXMgZnJvbSAnaW9yZWRpcyc7XG5pbXBvcnQgdHlwZSB7IE1pR2FsbGVyeVBvc3QsIE1pTm90ZSwgTWlVc2VyIH0gZnJvbSAnQC9tb2RlbHMvXy5qcyc7XG5pbXBvcnQgeyBESSB9IGZyb20gJ0AvZGktc3ltYm9scy5qcyc7XG5pbXBvcnQgeyBiaW5kVGhpcyB9IGZyb20gJ0AvZGVjb3JhdG9ycy5qcyc7XG5cbmNvbnN0IEdMT0JBTF9OT1RFU19SQU5LSU5HX1dJTkRPVyA9IDEwMDAgKiA2MCAqIDYwICogMjQgKiAzOyAvLyAz5pel44GU44GoXG5leHBvcnQgY29uc3QgR0FMTEVSWV9QT1NUU19SQU5LSU5HX1dJTkRPVyA9IDEwMDAgKiA2MCAqIDYwICogMjQgKiAzOyAvLyAz5pel44GU44GoXG5jb25zdCBQRVJfVVNFUl9OT1RFU19SQU5LSU5HX1dJTkRPVyA9IDEwMDAgKiA2MCAqIDYwICogMjQgKiA3OyAvLyAx6YCx6ZaT44GU44GoXG5jb25zdCBIQVNIVEFHX1JBTktJTkdfV0lORE9XID0gMTAwMCAqIDYwICogNjA7IC8vIDHmmYLplpPjgZTjgahcblxuY29uc3QgZmVhdHVyZWRFcG9jID0gbmV3IERhdGUoJzIwMjMtMDEtMDFUMDA6MDA6MDBaJykuZ2V0VGltZSgpO1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgY2xhc3MgRmVhdHVyZWRTZXJ2aWNlIHtcblx0Y29uc3RydWN0b3IoXG5cdFx0QEluamVjdChESS5yZWRpcylcblx0XHRwcml2YXRlIHJlZGlzQ2xpZW50OiBSZWRpcy5SZWRpcywgLy8gVE9ETzog5bCC55So44GuUmVkaXPjgrXjg7zjg5Djg7zjgpLoqK3lrprjgafjgY3jgovjgojjgYbjgavjgZnjgotcblx0KSB7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHJpdmF0ZSBnZXRDdXJyZW50V2luZG93KHdpbmRvd1JhbmdlOiBudW1iZXIpOiBudW1iZXIge1xuXHRcdGNvbnN0IHBhc3NlZCA9IG5ldyBEYXRlKCkuZ2V0VGltZSgpIC0gZmVhdHVyZWRFcG9jO1xuXHRcdHJldHVybiBNYXRoLmZsb29yKHBhc3NlZCAvIHdpbmRvd1JhbmdlKTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwcml2YXRlIGFzeW5jIHVwZGF0ZVJhbmtpbmdPZihuYW1lOiBzdHJpbmcsIHdpbmRvd1JhbmdlOiBudW1iZXIsIGVsZW1lbnQ6IHN0cmluZywgc2NvcmUgPSAxKTogUHJvbWlzZTx2b2lkPiB7XG5cdFx0Y29uc3QgY3VycmVudFdpbmRvdyA9IHRoaXMuZ2V0Q3VycmVudFdpbmRvdyh3aW5kb3dSYW5nZSk7XG5cdFx0Y29uc3QgcmVkaXNUcmFuc2FjdGlvbiA9IHRoaXMucmVkaXNDbGllbnQubXVsdGkoKTtcblx0XHRyZWRpc1RyYW5zYWN0aW9uLnppbmNyYnkoXG5cdFx0XHRgJHtuYW1lfToke2N1cnJlbnRXaW5kb3d9YCxcblx0XHRcdHNjb3JlLFxuXHRcdFx0ZWxlbWVudCk7XG5cdFx0cmVkaXNUcmFuc2FjdGlvbi5leHBpcmUoXG5cdFx0XHRgJHtuYW1lfToke2N1cnJlbnRXaW5kb3d9YCxcblx0XHRcdCh3aW5kb3dSYW5nZSAqIDMpIC8gMTAwMCxcblx0XHRcdCdOWCcpOyAvLyBcIk5YIC0tIFNldCBleHBpcnkgb25seSB3aGVuIHRoZSBrZXkgaGFzIG5vIGV4cGlyeVwiID0g5pyJ5Yq55pyf6ZmQ44GM44Gq44GE44Go44GN44Gg44GR6Kit5a6aXG5cdFx0YXdhaXQgcmVkaXNUcmFuc2FjdGlvbi5leGVjKCk7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHJpdmF0ZSBhc3luYyBnZXRSYW5raW5nT2YobmFtZTogc3RyaW5nLCB3aW5kb3dSYW5nZTogbnVtYmVyLCB0aHJlc2hvbGQ6IG51bWJlcik6IFByb21pc2U8c3RyaW5nW10+IHtcblx0XHRjb25zdCBjdXJyZW50V2luZG93ID0gdGhpcy5nZXRDdXJyZW50V2luZG93KHdpbmRvd1JhbmdlKTtcblx0XHRjb25zdCBwcmV2aW91c1dpbmRvdyA9IGN1cnJlbnRXaW5kb3cgLSAxO1xuXG5cdFx0Y29uc3QgcmVkaXNQaXBlbGluZSA9IHRoaXMucmVkaXNDbGllbnQucGlwZWxpbmUoKTtcblx0XHRyZWRpc1BpcGVsaW5lLnpyYW5nZShcblx0XHRcdGAke25hbWV9OiR7Y3VycmVudFdpbmRvd31gLCAwLCB0aHJlc2hvbGQsICdSRVYnLCAnV0lUSFNDT1JFUycpO1xuXHRcdHJlZGlzUGlwZWxpbmUuenJhbmdlKFxuXHRcdFx0YCR7bmFtZX06JHtwcmV2aW91c1dpbmRvd31gLCAwLCB0aHJlc2hvbGQsICdSRVYnLCAnV0lUSFNDT1JFUycpO1xuXHRcdGNvbnN0IFtjdXJyZW50UmFua2luZ1Jlc3VsdCwgcHJldmlvdXNSYW5raW5nUmVzdWx0XSA9IGF3YWl0IHJlZGlzUGlwZWxpbmUuZXhlYygpLnRoZW4ocmVzdWx0ID0+IHJlc3VsdCA/IHJlc3VsdC5tYXAociA9PiAoclsxXSA/PyBbXSkgYXMgc3RyaW5nW10pIDogW1tdLCBbXV0pO1xuXG5cdFx0Y29uc3QgcmFua2luZyA9IG5ldyBNYXA8c3RyaW5nLCBudW1iZXI+KCk7XG5cdFx0Zm9yIChsZXQgaSA9IDA7IGkgPCBjdXJyZW50UmFua2luZ1Jlc3VsdC5sZW5ndGg7IGkgKz0gMikge1xuXHRcdFx0Y29uc3Qgbm90ZUlkID0gY3VycmVudFJhbmtpbmdSZXN1bHRbaV07XG5cdFx0XHRjb25zdCBzY29yZSA9IHBhcnNlSW50KGN1cnJlbnRSYW5raW5nUmVzdWx0W2kgKyAxXSwgMTApO1xuXHRcdFx0cmFua2luZy5zZXQobm90ZUlkLCBzY29yZSk7XG5cdFx0fVxuXHRcdGZvciAobGV0IGkgPSAwOyBpIDwgcHJldmlvdXNSYW5raW5nUmVzdWx0Lmxlbmd0aDsgaSArPSAyKSB7XG5cdFx0XHRjb25zdCBub3RlSWQgPSBwcmV2aW91c1JhbmtpbmdSZXN1bHRbaV07XG5cdFx0XHRjb25zdCBzY29yZSA9IHBhcnNlSW50KHByZXZpb3VzUmFua2luZ1Jlc3VsdFtpICsgMV0sIDEwKTtcblx0XHRcdGNvbnN0IGV4aXN0ID0gcmFua2luZy5nZXQobm90ZUlkKTtcblx0XHRcdGlmIChleGlzdCAhPSBudWxsKSB7XG5cdFx0XHRcdHJhbmtpbmcuc2V0KG5vdGVJZCwgKGV4aXN0ICsgc2NvcmUpIC8gMik7XG5cdFx0XHR9IGVsc2Uge1xuXHRcdFx0XHRyYW5raW5nLnNldChub3RlSWQsIHNjb3JlKTtcblx0XHRcdH1cblx0XHR9XG5cblx0XHRyZXR1cm4gQXJyYXkuZnJvbShyYW5raW5nLmtleXMoKSk7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHJpdmF0ZSBhc3luYyByZW1vdmVGcm9tUmFua2luZyhuYW1lOiBzdHJpbmcsIHdpbmRvd1JhbmdlOiBudW1iZXIsIGVsZW1lbnQ6IHN0cmluZyk6IFByb21pc2U8dm9pZD4ge1xuXHRcdGNvbnN0IGN1cnJlbnRXaW5kb3cgPSB0aGlzLmdldEN1cnJlbnRXaW5kb3cod2luZG93UmFuZ2UpO1xuXHRcdGNvbnN0IHByZXZpb3VzV2luZG93ID0gY3VycmVudFdpbmRvdyAtIDE7XG5cblx0XHRjb25zdCByZWRpc1BpcGVsaW5lID0gdGhpcy5yZWRpc0NsaWVudC5waXBlbGluZSgpO1xuXHRcdHJlZGlzUGlwZWxpbmUuenJlbShgJHtuYW1lfToke2N1cnJlbnRXaW5kb3d9YCwgZWxlbWVudCk7XG5cdFx0cmVkaXNQaXBlbGluZS56cmVtKGAke25hbWV9OiR7cHJldmlvdXNXaW5kb3d9YCwgZWxlbWVudCk7XG5cdFx0YXdhaXQgcmVkaXNQaXBlbGluZS5leGVjKCk7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIHVwZGF0ZUdsb2JhbE5vdGVzUmFua2luZyhub3RlSWQ6IE1pTm90ZVsnaWQnXSwgc2NvcmUgPSAxKTogUHJvbWlzZTx2b2lkPiB7XG5cdFx0cmV0dXJuIHRoaXMudXBkYXRlUmFua2luZ09mKCdmZWF0dXJlZEdsb2JhbE5vdGVzUmFua2luZycsIEdMT0JBTF9OT1RFU19SQU5LSU5HX1dJTkRPVywgbm90ZUlkLCBzY29yZSk7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIHVwZGF0ZUdhbGxlcnlQb3N0c1JhbmtpbmcoZ2FsbGVyeVBvc3RJZDogTWlHYWxsZXJ5UG9zdFsnaWQnXSwgc2NvcmUgPSAxKTogUHJvbWlzZTx2b2lkPiB7XG5cdFx0cmV0dXJuIHRoaXMudXBkYXRlUmFua2luZ09mKCdmZWF0dXJlZEdhbGxlcnlQb3N0c1JhbmtpbmcnLCBHQUxMRVJZX1BPU1RTX1JBTktJTkdfV0lORE9XLCBnYWxsZXJ5UG9zdElkLCBzY29yZSk7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIHVwZGF0ZUluQ2hhbm5lbE5vdGVzUmFua2luZyhjaGFubmVsSWQ6IE1pTm90ZVsnY2hhbm5lbElkJ10sIG5vdGVJZDogTWlOb3RlWydpZCddLCBzY29yZSA9IDEpOiBQcm9taXNlPHZvaWQ+IHtcblx0XHRyZXR1cm4gdGhpcy51cGRhdGVSYW5raW5nT2YoYGZlYXR1cmVkSW5DaGFubmVsTm90ZXNSYW5raW5nOiR7Y2hhbm5lbElkfWAsIEdMT0JBTF9OT1RFU19SQU5LSU5HX1dJTkRPVywgbm90ZUlkLCBzY29yZSk7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIHVwZGF0ZVBlclVzZXJOb3Rlc1JhbmtpbmcodXNlcklkOiBNaVVzZXJbJ2lkJ10sIG5vdGVJZDogTWlOb3RlWydpZCddLCBzY29yZSA9IDEpOiBQcm9taXNlPHZvaWQ+IHtcblx0XHRyZXR1cm4gdGhpcy51cGRhdGVSYW5raW5nT2YoYGZlYXR1cmVkUGVyVXNlck5vdGVzUmFua2luZzoke3VzZXJJZH1gLCBQRVJfVVNFUl9OT1RFU19SQU5LSU5HX1dJTkRPVywgbm90ZUlkLCBzY29yZSk7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIHVwZGF0ZUhhc2h0YWdzUmFua2luZyhoYXNodGFnOiBzdHJpbmcsIHNjb3JlID0gMSk6IFByb21pc2U8dm9pZD4ge1xuXHRcdHJldHVybiB0aGlzLnVwZGF0ZVJhbmtpbmdPZignZmVhdHVyZWRIYXNodGFnc1JhbmtpbmcnLCBIQVNIVEFHX1JBTktJTkdfV0lORE9XLCBoYXNodGFnLCBzY29yZSk7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGdldEdsb2JhbE5vdGVzUmFua2luZyh0aHJlc2hvbGQ6IG51bWJlcik6IFByb21pc2U8TWlOb3RlWydpZCddW10+IHtcblx0XHRyZXR1cm4gdGhpcy5nZXRSYW5raW5nT2YoJ2ZlYXR1cmVkR2xvYmFsTm90ZXNSYW5raW5nJywgR0xPQkFMX05PVEVTX1JBTktJTkdfV0lORE9XLCB0aHJlc2hvbGQpO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBnZXRHYWxsZXJ5UG9zdHNSYW5raW5nKHRocmVzaG9sZDogbnVtYmVyKTogUHJvbWlzZTxNaUdhbGxlcnlQb3N0WydpZCddW10+IHtcblx0XHRyZXR1cm4gdGhpcy5nZXRSYW5raW5nT2YoJ2ZlYXR1cmVkR2FsbGVyeVBvc3RzUmFua2luZycsIEdBTExFUllfUE9TVFNfUkFOS0lOR19XSU5ET1csIHRocmVzaG9sZCk7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGdldEluQ2hhbm5lbE5vdGVzUmFua2luZyhjaGFubmVsSWQ6IE1pTm90ZVsnY2hhbm5lbElkJ10sIHRocmVzaG9sZDogbnVtYmVyKTogUHJvbWlzZTxNaU5vdGVbJ2lkJ11bXT4ge1xuXHRcdHJldHVybiB0aGlzLmdldFJhbmtpbmdPZihgZmVhdHVyZWRJbkNoYW5uZWxOb3Rlc1Jhbmtpbmc6JHtjaGFubmVsSWR9YCwgR0xPQkFMX05PVEVTX1JBTktJTkdfV0lORE9XLCB0aHJlc2hvbGQpO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBnZXRQZXJVc2VyTm90ZXNSYW5raW5nKHVzZXJJZDogTWlVc2VyWydpZCddLCB0aHJlc2hvbGQ6IG51bWJlcik6IFByb21pc2U8TWlOb3RlWydpZCddW10+IHtcblx0XHRyZXR1cm4gdGhpcy5nZXRSYW5raW5nT2YoYGZlYXR1cmVkUGVyVXNlck5vdGVzUmFua2luZzoke3VzZXJJZH1gLCBQRVJfVVNFUl9OT1RFU19SQU5LSU5HX1dJTkRPVywgdGhyZXNob2xkKTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgZ2V0SGFzaHRhZ3NSYW5raW5nKHRocmVzaG9sZDogbnVtYmVyKTogUHJvbWlzZTxzdHJpbmdbXT4ge1xuXHRcdHJldHVybiB0aGlzLmdldFJhbmtpbmdPZignZmVhdHVyZWRIYXNodGFnc1JhbmtpbmcnLCBIQVNIVEFHX1JBTktJTkdfV0lORE9XLCB0aHJlc2hvbGQpO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyByZW1vdmVIYXNodGFnc0Zyb21SYW5raW5nKGhhc2h0YWc6IHN0cmluZyk6IFByb21pc2U8dm9pZD4ge1xuXHRcdHJldHVybiB0aGlzLnJlbW92ZUZyb21SYW5raW5nKCdmZWF0dXJlZEhhc2h0YWdzUmFua2luZycsIEhBU0hUQUdfUkFOS0lOR19XSU5ET1csIGhhc2h0YWcpO1xuXHR9XG59XG4iXSwibmFtZXMiOlsiSW5qZWN0IiwiSW5qZWN0YWJsZSIsIlJlZGlzIiwiREkiLCJiaW5kVGhpcyIsIkdMT0JBTF9OT1RFU19SQU5LSU5HX1dJTkRPVyIsIkdBTExFUllfUE9TVFNfUkFOS0lOR19XSU5ET1ciLCJQRVJfVVNFUl9OT1RFU19SQU5LSU5HX1dJTkRPVyIsIkhBU0hUQUdfUkFOS0lOR19XSU5ET1ciLCJmZWF0dXJlZEVwb2MiLCJEYXRlIiwiZ2V0VGltZSIsIkZlYXR1cmVkU2VydmljZSIsInJlZGlzQ2xpZW50IiwiZ2V0Q3VycmVudFdpbmRvdyIsIndpbmRvd1JhbmdlIiwicGFzc2VkIiwiTWF0aCIsImZsb29yIiwidXBkYXRlUmFua2luZ09mIiwibmFtZSIsImVsZW1lbnQiLCJzY29yZSIsImN1cnJlbnRXaW5kb3ciLCJyZWRpc1RyYW5zYWN0aW9uIiwibXVsdGkiLCJ6aW5jcmJ5IiwiZXhwaXJlIiwiZXhlYyIsImdldFJhbmtpbmdPZiIsInRocmVzaG9sZCIsInByZXZpb3VzV2luZG93IiwicmVkaXNQaXBlbGluZSIsInBpcGVsaW5lIiwienJhbmdlIiwiY3VycmVudFJhbmtpbmdSZXN1bHQiLCJwcmV2aW91c1JhbmtpbmdSZXN1bHQiLCJ0aGVuIiwicmVzdWx0IiwibWFwIiwiciIsInJhbmtpbmciLCJNYXAiLCJpIiwibGVuZ3RoIiwibm90ZUlkIiwicGFyc2VJbnQiLCJzZXQiLCJleGlzdCIsImdldCIsIkFycmF5IiwiZnJvbSIsImtleXMiLCJyZW1vdmVGcm9tUmFua2luZyIsInpyZW0iLCJ1cGRhdGVHbG9iYWxOb3Rlc1JhbmtpbmciLCJ1cGRhdGVHYWxsZXJ5UG9zdHNSYW5raW5nIiwiZ2FsbGVyeVBvc3RJZCIsInVwZGF0ZUluQ2hhbm5lbE5vdGVzUmFua2luZyIsImNoYW5uZWxJZCIsInVwZGF0ZVBlclVzZXJOb3Rlc1JhbmtpbmciLCJ1c2VySWQiLCJ1cGRhdGVIYXNodGFnc1JhbmtpbmciLCJoYXNodGFnIiwiZ2V0R2xvYmFsTm90ZXNSYW5raW5nIiwiZ2V0R2FsbGVyeVBvc3RzUmFua2luZyIsImdldEluQ2hhbm5lbE5vdGVzUmFua2luZyIsImdldFBlclVzZXJOb3Rlc1JhbmtpbmciLCJnZXRIYXNodGFnc1JhbmtpbmciLCJyZW1vdmVIYXNodGFnc0Zyb21SYW5raW5nIiwicmVkaXMiXSwibWFwcGluZ3MiOiI7Ozs7Ozs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBU0EsTUFBTSxFQUFFQyxVQUFVLFFBQVEsaUJBQWlCO0FBQ3BELFlBQVlDLFdBQVcsVUFBVTtBQUVqQyxTQUFTQyxFQUFFLFFBQVEsbUJBQWtCO0FBQ3JDLFNBQVNDLFFBQVEsUUFBUSxtQkFBa0I7QUFFM0MsTUFBTUMsOEJBQThCLE9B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