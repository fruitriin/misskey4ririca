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
import sharp from "sharp";
export const webpDefault = {
    quality: 77,
    alphaQuality: 95,
    lossless: false,
    nearLossless: false,
    smartSubsample: true,
    mixed: true,
    effort: 2,
    loop: 0
};
export const avifDefault = {
    quality: 60,
    lossless: false,
    effort: 2
};
import { bindThis } from "../decorators.js";
export class ImageProcessingService {
    constructor(){}
    /**
	 * Convert to WebP
	 *   with resize, remove metadata, resolve orientation, stop animation
	 */ async convertToWebp(path, width, height, options = webpDefault) {
        return this.convertSharpToWebp(sharp(path), width, height, options);
    }
    async convertSharpToWebp(sharp, width, height, options = webpDefault) {
        const result = this.convertSharpToWebpStream(sharp, width, height, options);
        return {
            data: await result.data.toBuffer(),
            ext: result.ext,
            type: result.type
        };
    }
    convertToWebpStream(path, width, height, options = webpDefault) {
        return this.convertSharpToWebpStream(sharp(path), width, height, options);
    }
    convertSharpToWebpStream(sharp, width, height, options = webpDefault) {
        const data = sharp.resize(width, height, {
            fit: 'inside',
            withoutEnlargement: true
        }).rotate().webp(options);
        return {
            data,
            ext: 'webp',
            type: 'image/webp'
        };
    }
    /**
	 * Convert to Avif
	 *   with resize, remove metadata, resolve orientation, stop animation
	 */ async convertToAvif(path, width, height, options = avifDefault) {
        return this.convertSharpToAvif(sharp(path), width, height, options);
    }
    async convertSharpToAvif(sharp, width, height, options = avifDefault) {
        const result = this.convertSharpToAvifStream(sharp, width, height, options);
        return {
            data: await result.data.toBuffer(),
            ext: result.ext,
            type: result.type
        };
    }
    convertToAvifStream(path, width, height, options = avifDefault) {
        return this.convertSharpToAvifStream(sharp(path), width, height, options);
    }
    convertSharpToAvifStream(sharp, width, height, options = avifDefault) {
        const data = sharp.resize(width, height, {
            fit: 'inside',
            withoutEnlargement: true
        }).rotate().avif(options);
        return {
            data,
            ext: 'avif',
            type: 'image/avif'
        };
    }
    /**
	 * Convert to PNG
	 *   with resize, remove metadata, resolve orientation, stop animation
	 */ async convertToPng(path, width, height) {
        return this.convertSharpToPng(sharp(path), width, height);
    }
    async convertSharpToPng(sharp, width, height) {
        const data = await sharp.resize(width, height, {
            fit: 'inside',
            withoutEnlargement: true
        }).rotate().png().toBuffer();
        return {
            data,
            ext: 'png',
            type: 'image/png'
        };
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        String,
        Number,
        Number,
        typeof sharp === "undefined" || typeof sharp.WebpOptions === "undefined" ? Object : sharp.WebpOptions
    ]),
    _ts_metadata("design:returntype", Promise)
], ImageProcessingService.prototype, "convertToWebp", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof sharp === "undefined" || typeof sharp.Sharp === "undefined" ? Object : sharp.Sharp,
        Number,
        Number,
        typeof sharp === "undefined" || typeof sharp.WebpOptions === "undefined" ? Object : sharp.WebpOptions
    ]),
    _ts_metadata("design:returntype", Promise)
], ImageProcessingService.prototype, "convertSharpToWebp", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        String,
        Number,
        Number,
        typeof sharp === "undefined" || typeof sharp.WebpOptions === "undefined" ? Object : sharp.WebpOptions
    ]),
    _ts_metadata("design:returntype", typeof IImageSharp === "undefined" ? Object : IImageSharp)
], ImageProcessingService.prototype, "convertToWebpStream", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof sharp === "undefined" || typeof sharp.Sharp === "undefined" ? Object : sharp.Sharp,
        Number,
        Number,
        typeof sharp === "undefined" || typeof sharp.WebpOptions === "undefined" ? Object : sharp.WebpOptions
    ]),
    _ts_metadata("design:returntype", typeof IImageSharp === "undefined" ? Object : IImageSharp)
], ImageProcessingService.prototype, "convertSharpToWebpStream", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        String,
        Number,
        Number,
        typeof sharp === "undefined" || typeof sharp.AvifOptions === "undefined" ? Object : sharp.AvifOptions
    ]),
    _ts_metadata("design:returntype", Promise)
], ImageProcessingService.prototype, "convertToAvif", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof sharp === "undefined" || typeof sharp.Sharp === "undefined" ? Object : sharp.Sharp,
        Number,
        Number,
        typeof sharp === "undefined" || typeof sharp.AvifOptions === "undefined" ? Object : sharp.AvifOptions
    ]),
    _ts_metadata("design:returntype", Promise)
], ImageProcessingService.prototype, "convertSharpToAvif", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        String,
        Number,
        Number,
        typeof sharp === "undefined" || typeof sharp.AvifOptions === "undefined" ? Object : sharp.AvifOptions
    ]),
    _ts_metadata("design:returntype", typeof IImageSharp === "undefined" ? Object : IImageSharp)
], ImageProcessingService.prototype, "convertToAvifStream", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof sharp === "undefined" || typeof sharp.Sharp === "undefined" ? Object : sharp.Sharp,
        Number,
        Number,
        typeof sharp === "undefined" || typeof sharp.AvifOptions === "undefined" ? Object : sharp.AvifOptions
    ]),
    _ts_metadata("design:returntype", typeof IImageSharp === "undefined" ? Object : IImageSharp)
], ImageProcessingService.prototype, "convertSharpToAvifStream", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        String,
        Number,
        Number
    ]),
    _ts_metadata("design:returntype", Promise)
], ImageProcessingService.prototype, "convertToPng", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof sharp === "undefined" || typeof sharp.Sharp === "undefined" ? Object : sharp.Sharp,
        Number,
        Number
    ]),
    _ts_metadata("design:returntype", Promise)
], ImageProcessingService.prototype, "convertSharpToPng", null);
ImageProcessingService = _ts_decorate([
    Injectable(),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [])
], ImageProcessingService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9jb3JlL0ltYWdlUHJvY2Vzc2luZ1NlcnZpY2UudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgc2hhcnAgZnJvbSAnc2hhcnAnO1xuXG5leHBvcnQgdHlwZSBJSW1hZ2UgPSB7XG5cdGRhdGE6IEJ1ZmZlcjtcblx0ZXh0OiBzdHJpbmcgfCBudWxsO1xuXHR0eXBlOiBzdHJpbmc7XG59O1xuXG5leHBvcnQgdHlwZSBJSW1hZ2VTdHJlYW0gPSB7XG5cdGRhdGE6IFJlYWRhYmxlO1xuXHRleHQ6IHN0cmluZyB8IG51bGw7XG5cdHR5cGU6IHN0cmluZztcbn07XG5cbmV4cG9ydCB0eXBlIElJbWFnZVNoYXJwID0ge1xuXHRkYXRhOiBzaGFycC5TaGFycDtcblx0ZXh0OiBzdHJpbmcgfCBudWxsO1xuXHR0eXBlOiBzdHJpbmc7XG59O1xuXG5leHBvcnQgdHlwZSBJSW1hZ2VTdHJlYW1hYmxlID0gSUltYWdlIHwgSUltYWdlU3RyZWFtIHwgSUltYWdlU2hhcnA7XG5cbmV4cG9ydCBjb25zdCB3ZWJwRGVmYXVsdDogc2hhcnAuV2VicE9wdGlvbnMgPSB7XG5cdHF1YWxpdHk6IDc3LFxuXHRhbHBoYVF1YWxpdHk6IDk1LFxuXHRsb3NzbGVzczogZmFsc2UsXG5cdG5lYXJMb3NzbGVzczogZmFsc2UsXG5cdHNtYXJ0U3Vic2FtcGxlOiB0cnVlLFxuXHRtaXhlZDogdHJ1ZSxcblx0ZWZmb3J0OiAyLFxuXHRsb29wOiAwLFxufTtcblxuZXhwb3J0IGNvbnN0IGF2aWZEZWZhdWx0OiBzaGFycC5BdmlmT3B0aW9ucyA9IHtcblx0cXVhbGl0eTogNjAsXG5cdGxvc3NsZXNzOiBmYWxzZSxcblx0ZWZmb3J0OiAyLFxufTtcblxuaW1wb3J0IHsgYmluZFRoaXMgfSBmcm9tICdAL2RlY29yYXRvcnMuanMnO1xuaW1wb3J0IHsgUmVhZGFibGUgfSBmcm9tICdub2RlOnN0cmVhbSc7XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBjbGFzcyBJbWFnZVByb2Nlc3NpbmdTZXJ2aWNlIHtcblx0Y29uc3RydWN0b3IoXG5cdCkge1xuXHR9XG5cblx0LyoqXG5cdCAqIENvbnZlcnQgdG8gV2ViUFxuXHQgKiAgIHdpdGggcmVzaXplLCByZW1vdmUgbWV0YWRhdGEsIHJlc29sdmUgb3JpZW50YXRpb24sIHN0b3AgYW5pbWF0aW9uXG5cdCAqL1xuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIGNvbnZlcnRUb1dlYnAocGF0aDogc3RyaW5nLCB3aWR0aDogbnVtYmVyLCBoZWlnaHQ6IG51bWJlciwgb3B0aW9uczogc2hhcnAuV2VicE9wdGlvbnMgPSB3ZWJwRGVmYXVsdCk6IFByb21pc2U8SUltYWdlPiB7XG5cdFx0cmV0dXJuIHRoaXMuY29udmVydFNoYXJwVG9XZWJwKHNoYXJwKHBhdGgpLCB3aWR0aCwgaGVpZ2h0LCBvcHRpb25zKTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgY29udmVydFNoYXJwVG9XZWJwKHNoYXJwOiBzaGFycC5TaGFycCwgd2lkdGg6IG51bWJlciwgaGVpZ2h0OiBudW1iZXIsIG9wdGlvbnM6IHNoYXJwLldlYnBPcHRpb25zID0gd2VicERlZmF1bHQpOiBQcm9taXNlPElJbWFnZT4ge1xuXHRcdGNvbnN0IHJlc3VsdCA9IHRoaXMuY29udmVydFNoYXJwVG9XZWJwU3RyZWFtKHNoYXJwLCB3aWR0aCwgaGVpZ2h0LCBvcHRpb25zKTtcblxuXHRcdHJldHVybiB7XG5cdFx0XHRkYXRhOiBhd2FpdCByZXN1bHQuZGF0YS50b0J1ZmZlcigpLFxuXHRcdFx0ZXh0OiByZXN1bHQuZXh0LFxuXHRcdFx0dHlwZTogcmVzdWx0LnR5cGUsXG5cdFx0fTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgY29udmVydFRvV2VicFN0cmVhbShwYXRoOiBzdHJpbmcsIHdpZHRoOiBudW1iZXIsIGhlaWdodDogbnVtYmVyLCBvcHRpb25zOiBzaGFycC5XZWJwT3B0aW9ucyA9IHdlYnBEZWZhdWx0KTogSUltYWdlU2hhcnAge1xuXHRcdHJldHVybiB0aGlzLmNvbnZlcnRTaGFycFRvV2VicFN0cmVhbShzaGFycChwYXRoKSwgd2lkdGgsIGhlaWdodCwgb3B0aW9ucyk7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGNvbnZlcnRTaGFycFRvV2VicFN0cmVhbShzaGFycDogc2hhcnAuU2hhcnAsIHdpZHRoOiBudW1iZXIsIGhlaWdodDogbnVtYmVyLCBvcHRpb25zOiBzaGFycC5XZWJwT3B0aW9ucyA9IHdlYnBEZWZhdWx0KTogSUltYWdlU2hhcnAge1xuXHRcdGNvbnN0IGRhdGEgPSBzaGFycFxuXHRcdFx0LnJlc2l6ZSh3aWR0aCwgaGVpZ2h0LCB7XG5cdFx0XHRcdGZpdDogJ2luc2lkZScsXG5cdFx0XHRcdHdpdGhvdXRFbmxhcmdlbWVudDogdHJ1ZSxcblx0XHRcdH0pXG5cdFx0XHQucm90YXRlKClcblx0XHRcdC53ZWJwKG9wdGlvbnMpO1xuXG5cdFx0cmV0dXJuIHtcblx0XHRcdGRhdGEsXG5cdFx0XHRleHQ6ICd3ZWJwJyxcblx0XHRcdHR5cGU6ICdpbWFnZS93ZWJwJyxcblx0XHR9O1xuXHR9XG5cblx0LyoqXG5cdCAqIENvbnZlcnQgdG8gQXZpZlxuXHQgKiAgIHdpdGggcmVzaXplLCByZW1vdmUgbWV0YWRhdGEsIHJlc29sdmUgb3JpZW50YXRpb24sIHN0b3AgYW5pbWF0aW9uXG5cdCAqL1xuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIGNvbnZlcnRUb0F2aWYocGF0aDogc3RyaW5nLCB3aWR0aDogbnVtYmVyLCBoZWlnaHQ6IG51bWJlciwgb3B0aW9uczogc2hhcnAuQXZpZk9wdGlvbnMgPSBhdmlmRGVmYXVsdCk6IFByb21pc2U8SUltYWdlPiB7XG5cdFx0cmV0dXJuIHRoaXMuY29udmVydFNoYXJwVG9BdmlmKHNoYXJwKHBhdGgpLCB3aWR0aCwgaGVpZ2h0LCBvcHRpb25zKTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgY29udmVydFNoYXJwVG9BdmlmKHNoYXJwOiBzaGFycC5TaGFycCwgd2lkdGg6IG51bWJlciwgaGVpZ2h0OiBudW1iZXIsIG9wdGlvbnM6IHNoYXJwLkF2aWZPcHRpb25zID0gYXZpZkRlZmF1bHQpOiBQcm9taXNlPElJbWFnZT4ge1xuXHRcdGNvbnN0IHJlc3VsdCA9IHRoaXMuY29udmVydFNoYXJwVG9BdmlmU3RyZWFtKHNoYXJwLCB3aWR0aCwgaGVpZ2h0LCBvcHRpb25zKTtcblxuXHRcdHJldHVybiB7XG5cdFx0XHRkYXRhOiBhd2FpdCByZXN1bHQuZGF0YS50b0J1ZmZlcigpLFxuXHRcdFx0ZXh0OiByZXN1bHQuZXh0LFxuXHRcdFx0dHlwZTogcmVzdWx0LnR5cGUsXG5cdFx0fTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgY29udmVydFRvQXZpZlN0cmVhbShwYXRoOiBzdHJpbmcsIHdpZHRoOiBudW1iZXIsIGhlaWdodDogbnVtYmVyLCBvcHRpb25zOiBzaGFycC5BdmlmT3B0aW9ucyA9IGF2aWZEZWZhdWx0KTogSUltYWdlU2hhcnAge1xuXHRcdHJldHVybiB0aGlzLmNvbnZlcnRTaGFycFRvQXZpZlN0cmVhbShzaGFycChwYXRoKSwgd2lkdGgsIGhlaWdodCwgb3B0aW9ucyk7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGNvbnZlcnRTaGFycFRvQXZpZlN0cmVhbShzaGFycDogc2hhcnAuU2hhcnAsIHdpZHRoOiBudW1iZXIsIGhlaWdodDogbnVtYmVyLCBvcHRpb25zOiBzaGFycC5BdmlmT3B0aW9ucyA9IGF2aWZEZWZhdWx0KTogSUltYWdlU2hhcnAge1xuXHRcdGNvbnN0IGRhdGEgPSBzaGFycFxuXHRcdFx0LnJlc2l6ZSh3aWR0aCwgaGVpZ2h0LCB7XG5cdFx0XHRcdGZpdDogJ2luc2lkZScsXG5cdFx0XHRcdHdpdGhvdXRFbmxhcmdlbWVudDogdHJ1ZSxcblx0XHRcdH0pXG5cdFx0XHQucm90YXRlKClcblx0XHRcdC5hdmlmKG9wdGlvbnMpO1xuXG5cdFx0cmV0dXJuIHtcblx0XHRcdGRhdGEsXG5cdFx0XHRleHQ6ICdhdmlmJyxcblx0XHRcdHR5cGU6ICdpbWFnZS9hdmlmJyxcblx0XHR9O1xuXHR9XG5cblx0LyoqXG5cdCAqIENvbnZlcnQgdG8gUE5HXG5cdCAqICAgd2l0aCByZXNpemUsIHJlbW92ZSBtZXRhZGF0YSwgcmVzb2x2ZSBvcmllbnRhdGlvbiwgc3RvcCBhbmltYXRpb25cblx0ICovXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgY29udmVydFRvUG5nKHBhdGg6IHN0cmluZywgd2lkdGg6IG51bWJlciwgaGVpZ2h0OiBudW1iZXIpOiBQcm9taXNlPElJbWFnZT4ge1xuXHRcdHJldHVybiB0aGlzLmNvbnZlcnRTaGFycFRvUG5nKHNoYXJwKHBhdGgpLCB3aWR0aCwgaGVpZ2h0KTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgY29udmVydFNoYXJwVG9Qbmcoc2hhcnA6IHNoYXJwLlNoYXJwLCB3aWR0aDogbnVtYmVyLCBoZWlnaHQ6IG51bWJlcik6IFByb21pc2U8SUltYWdlPiB7XG5cdFx0Y29uc3QgZGF0YSA9IGF3YWl0IHNoYXJwXG5cdFx0XHQucmVzaXplKHdpZHRoLCBoZWlnaHQsIHtcblx0XHRcdFx0Zml0OiAnaW5zaWRlJyxcblx0XHRcdFx0d2l0aG91dEVubGFyZ2VtZW50OiB0cnVlLFxuXHRcdFx0fSlcblx0XHRcdC5yb3RhdGUoKVxuXHRcdFx0LnBuZygpXG5cdFx0XHQudG9CdWZmZXIoKTtcblxuXHRcdHJldHVybiB7XG5cdFx0XHRkYXRhLFxuXHRcdFx0ZXh0OiAncG5nJyxcblx0XHRcdHR5cGU6ICdpbWFnZS9wbmcnLFxuXHRcdH07XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJJbmplY3RhYmxlIiwic2hhcnAiLCJ3ZWJwRGVmYXVsdCIsInF1YWxpdHkiLCJhbHBoYVF1YWxpdHkiLCJsb3NzbGVzcyIsIm5lYXJMb3NzbGVzcyIsInNtYXJ0U3Vic2FtcGxlIiwibWl4ZWQiLCJlZmZvcnQiLCJsb29wIiwiYXZpZkRlZmF1bHQiLCJiaW5kVGhpcyIsIkltYWdlUHJvY2Vzc2luZ1NlcnZpY2UiLCJjb252ZXJ0VG9XZWJwIiwicGF0aCIsIndpZHRoIiwiaGVpZ2h0Iiwib3B0aW9ucyIsImNvbnZlcnRTaGFycFRvV2VicCIsInJlc3VsdCIsImNvbnZlcnRTaGFycFRvV2VicFN0cmVhbSIsImRhdGEiLCJ0b0J1ZmZlciIsImV4dCIsInR5cGUiLCJjb252ZXJ0VG9XZWJwU3RyZWFtIiwicmVzaXplIiwiZml0Iiwid2l0aG91dEVubGFyZ2VtZW50Iiwicm90YXRlIiwid2VicCIsImNvbnZlcnRUb0F2aWYiLCJjb252ZXJ0U2hhcnBUb0F2aWYiLCJjb252ZXJ0U2hhcnBUb0F2aWZTdHJlYW0iLCJjb252ZXJ0VG9BdmlmU3RyZWFtIiwiYXZpZiIsImNvbnZlcnRUb1BuZyIsImNvbnZlcnRTaGFycFRvUG5nIiwicG5nIl0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxVQUFVLFFBQVEsaUJBQWlCO0FBQzVDLE9BQU9DLFdBQVcsUUFBUTtBQXNCMUIsT0FBTyxNQUFNQyxjQUFpQztJQUM3Q0MsU0FBUztJQUNUQyxjQUFjO0lBQ2RDLFVBQVU7SUFDVkMsY0FBYztJQUNkQyxnQkFBZ0I7SUFDaEJDLE9BQU87SUFDUEMsUUFBUTtJQUNSQyxNQUFNO0FBQ1AsRUFBRTtBQUVGLE9BQU8sTUFBTUMsY0FBaUM7SUFDN0NSLFNBQVM7SUFDVEUsVUFBVTtJQUNWSSxRQUFRO0FBQ1QsRUFBRTtBQUVGLFNBQVNHLFFBQVEsUUFBUSxtQkFBa0I7QUFJM0MsT0FBTyxNQUFNQztJQUNaLGFBQ0UsQ0FDRjtJQUVBOzs7RUFHQyxHQUNELE1BQ2FDLGNBQWNDLElBQVksRUFBRUMsS0FBYSxFQUFFQyxNQUFjLEVBQUVDLFVBQTZCaEIsV0FBVyxFQUFtQjtRQUNsSSxPQUFPLElBQUksQ0FBQ2lCLGtCQUFrQixDQUFDbEIsTUFBTWMsT0FBT0MsT0FBT0MsUUFBUUM7SUFDNUQ7SUFFQSxNQUNhQyxtQkFBbUJsQixLQUFrQixFQUFFZSxLQUFhLEVBQUVDLE1BQWMsRUFBRUMsVUFBNkJoQixXQUFXLEVBQW1CO1FBQzdJLE1BQU1rQixTQUFTLElBQUksQ0FBQ0Msd0JBQXdCLENBQUNwQixPQUFPZSxPQUFPQyxRQUFRQztRQUVuRSxPQUFPO1lBQ05JLE1BQU0sTUFBTUYsT0FBT0UsSUFBSSxDQUFDQyxRQUFRO1lBQ2hDQyxLQUFLSixPQUFPSSxHQUFHO1lBQ2ZDLE1BQU1MLE9BQU9LLElBQUk7UUFDbEI7SUFDRDtJQUdPQyxvQkFBb0JYLElBQVksRUFBRUMsS0FBYSxFQUFFQyxNQUFjLEVBQUVDLFVBQTZCaEIsV0FBVyxFQUFlO1FBQzlILE9BQU8sSUFBSSxDQUFDbUIsd0JBQXdCLENBQUNwQixNQUFNYyxPQUFPQyxPQUFPQyxRQUFRQztJQUNsRTtJQUdPRyx5QkFBeUJwQixLQUFrQixFQUFFZSxLQUFhLEVBQUVDLE1BQWMsRUFBRUMsVUFBNkJoQixXQUFXLEVBQWU7UUFDekksTUFBTW9CLE9BQU9yQixNQUNYMEIsTUFBTSxDQUFDWCxPQUFPQyxRQUFRO1lBQ3RCVyxLQUFLO1lBQ0xDLG9CQUFvQjtRQUNyQixHQUNDQyxNQUFNLEdBQ05DLElBQUksQ0FBQ2I7UUFFUCxPQUFPO1lBQ05JO1lBQ0FFLEtBQUs7WUFDTEMsTUFBTTtRQUNQO0lBQ0Q7SUFFQTs7O0VBR0MsR0FDRCxNQUNhTyxjQUFjakIsSUFBWSxFQUFFQyxLQUFhLEVBQUVDLE1BQWMsRUFBRUMsVUFBNkJQLFdBQVcsRUFBbUI7UUFDbEksT0FBTyxJQUFJLENBQUNzQixrQkFBa0IsQ0FBQ2hDLE1BQU1jLE9BQU9DLE9BQU9DLFFBQVFDO0lBQzVEO0lBRUEsTUFDYWUsbUJBQW1CaEMsS0FBa0IsRUFBRWUsS0FBYSxFQUFFQyxNQUFjLEVBQUVDLFVBQTZCUCxXQUFXLEVBQW1CO1FBQzdJLE1BQU1TLFNBQVMsSUFBSSxDQUFDYyx3QkFBd0IsQ0FBQ2pDLE9BQU9lLE9BQU9DLFFBQVFDO1FBRW5FLE9BQU87WUFDTkksTUFBTSxNQUFNRixPQUFPRSxJQUFJLENBQUNDLFFBQVE7WUFDaENDLEtBQUtKLE9BQU9JLEdBQUc7WUFDZkMsTUFBTUwsT0FBT0ssSUFBSTtRQUNsQjtJQUNEO0lBR09VLG9CQUFvQnBCLElBQVksRUFBRUMsS0FBYSxFQUFFQyxNQUFjLEVBQUVDLFVBQTZCUCxXQUFXLEVBQWU7UUFDOUgsT0FBTyxJQUFJLENBQUN1Qix3QkFBd0IsQ0FBQ2pDLE1BQU1jLE9BQU9DLE9BQU9DLFFBQVFDO0lBQ2xFO0lBR09nQix5QkFBeUJqQyxLQUFrQixFQUFFZSxLQUFhLEVBQUVDLE1BQWMsRUFBRUMsVUFBNkJQLFdBQVcsRUFBZTtRQUN6SSxNQUFNVyxPQUFPckIsTUFDWDBCLE1BQU0sQ0FBQ1gsT0FBT0MsUUFBUTtZQUN0QlcsS0FBSztZQUNMQyxvQkFBb0I7UUFDckIsR0FDQ0MsTUFBTSxHQUNOTSxJQUFJLENBQUNsQjtRQUVQLE9BQU87WUFDTkk7WUFDQUUsS0FBSztZQUNMQyxNQUFNO1FBQ1A7SUFDRDtJQUVBOzs7RUFHQyxHQUNELE1BQ2FZLGFBQWF0QixJQUFZLEVBQUVDLEtBQWEsRUFBRUMsTUFBYyxFQUFtQjtRQUN2RixPQUFPLElBQUksQ0FBQ3FCLGlCQUFpQixDQUFDckMsTUFBTWMsT0FBT0MsT0FBT0M7SUFDbkQ7SUFFQSxNQUNhcUIsa0JBQWtCckMsS0FBa0IsRUFBRWUsS0FBYSxFQUFFQyxNQUFjLEVBQW1CO1FBQ2xHLE1BQU1LLE9BQU8sTUFBTXJCLE1BQ2pCMEIsTUFBTSxDQUFDWCxPQUFPQyxRQUFRO1lBQ3RCVyxLQUFLO1lBQ0xDLG9CQUFvQjtRQUNyQixHQUNDQyxNQUFNLEdBQ05TLEdBQUcsR0FDSGhCLFFBQVE7UUFFVixPQUFPO1lBQ05EO1lBQ0FFLEtBQUs7WUFDTEMsTUFBTTtRQUNQO0lBQ0Q7QUFDRDs7Ozs7Ozs7cURBekd3Riw2Q0FBQTs7Ozs7Ozs7cURBSzFDLHVDQUFBOzs7cURBQXFELDZDQUFBOzs7Ozs7Ozs7OztxREFXWCw2Q0FBQTs7Ozs7Ozs7cURBSzFDLHVDQUFBOzs7cURBQXFELDZDQUFBOzs7Ozs7Ozs7OztxREFxQlgsNkNBQUE7Ozs7Ozs7O3FEQUsxQyx1Q0FBQTs7O3FEQUFxRCw2Q0FBQTs7Ozs7Ozs7Ozs7cURBV1gsNkNBQUE7Ozs7Ozs7O3FEQUsxQyx1Q0FBQTs7O3FEQUFxRCw2Q0FBQTs7Ozs7Ozs7Ozs7Ozs7Ozs7O3FEQTBCdEQsdUNBQUEifQ==