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
 */ import * as fs from "node:fs";
import * as crypto from "node:crypto";
import { join } from "node:path";
import * as stream from "node:stream/promises";
import { Injectable } from "@nestjs/common";
import { FSWatcher } from "chokidar";
import * as fileType from "file-type";
import FFmpeg from "fluent-ffmpeg";
import isSvg from "is-svg";
import probeImageSize from "probe-image-size";
import { sharpBmp } from "@misskey-dev/sharp-read-bmp";
import * as blurhash from "blurhash";
import { createTempDir } from "../misc/create-temp.js";
import { AiService } from "./AiService.js";
import { LoggerService } from "./LoggerService.js";
import { bindThis } from "../decorators.js";
import { isMimeImage } from "../misc/is-mime-image.js";
const TYPE_OCTET_STREAM = {
    mime: 'application/octet-stream',
    ext: null
};
const TYPE_SVG = {
    mime: 'image/svg+xml',
    ext: 'svg'
};
export class FileInfoService {
    aiService;
    loggerService;
    logger;
    constructor(aiService, loggerService){
        this.aiService = aiService;
        this.loggerService = loggerService;
        this.logger = this.loggerService.getLogger('file-info');
    }
    /**
	 * Get file information
	 */ async getFileInfo(path, opts) {
        const warnings = [];
        const size = await this.getFileSize(path);
        const md5 = await this.calcHash(path);
        let type = await this.detectType(path);
        if (type.mime === TYPE_OCTET_STREAM.mime && opts.fileName != null) {
            const ext = opts.fileName.split('.').pop();
            if (ext === 'txt') {
                type = {
                    mime: 'text/plain',
                    ext: 'txt'
                };
            } else if (ext === 'csv') {
                type = {
                    mime: 'text/csv',
                    ext: 'csv'
                };
            } else if (ext === 'json') {
                type = {
                    mime: 'application/json',
                    ext: 'json'
                };
            }
        }
        // image dimensions
        let width;
        let height;
        let orientation;
        if ([
            'image/png',
            'image/gif',
            'image/jpeg',
            'image/webp',
            'image/avif',
            'image/apng',
            'image/bmp',
            'image/tiff',
            'image/svg+xml',
            'image/vnd.adobe.photoshop'
        ].includes(type.mime)) {
            const imageSize = await this.detectImageSize(path).catch((e)=>{
                warnings.push(`detectImageSize failed: ${e}`);
                return undefined;
            });
            // うまく判定できない画像は octet-stream にする
            if (!imageSize) {
                warnings.push('cannot detect image dimensions');
                type = TYPE_OCTET_STREAM;
            } else if (imageSize.wUnits === 'px') {
                width = imageSize.width;
                height = imageSize.height;
                orientation = imageSize.orientation;
                // 制限を超えている画像は octet-stream にする
                if (imageSize.width > 16383 || imageSize.height > 16383) {
                    warnings.push('image dimensions exceeds limits');
                    type = TYPE_OCTET_STREAM;
                }
            } else {
                warnings.push(`unsupported unit type: ${imageSize.wUnits}`);
            }
        }
        let blurhash;
        if ([
            'image/jpeg',
            'image/gif',
            'image/png',
            'image/apng',
            'image/webp',
            'image/avif',
            'image/svg+xml'
        ].includes(type.mime)) {
            blurhash = await this.getBlurhash(path, type.mime).catch((e)=>{
                warnings.push(`getBlurhash failed: ${e}`);
                return undefined;
            });
        }
        let sensitive = false;
        let porn = false;
        if (!opts.skipSensitiveDetection) {
            await this.detectSensitivity(path, type.mime, opts.sensitiveThreshold ?? 0.5, opts.sensitiveThresholdForPorn ?? 0.75, opts.enableSensitiveMediaDetectionForVideos ?? false).then((value)=>{
                [sensitive, porn] = value;
            }, (error)=>{
                warnings.push(`detectSensitivity failed: ${error}`);
            });
        }
        return {
            size,
            md5,
            type,
            width,
            height,
            orientation,
            blurhash,
            sensitive,
            porn,
            warnings
        };
    }
    async detectSensitivity(source, mime, sensitiveThreshold, sensitiveThresholdForPorn, analyzeVideo) {
        let sensitive = false;
        let porn = false;
        function judgePrediction(result) {
            let sensitive = false;
            let porn = false;
            if ((result.find((x)=>x.className === 'Sexy')?.probability ?? 0) > sensitiveThreshold) sensitive = true;
            if ((result.find((x)=>x.className === 'Hentai')?.probability ?? 0) > sensitiveThreshold) sensitive = true;
            if ((result.find((x)=>x.className === 'Porn')?.probability ?? 0) > sensitiveThreshold) sensitive = true;
            if ((result.find((x)=>x.className === 'Porn')?.probability ?? 0) > sensitiveThresholdForPorn) porn = true;
            return [
                sensitive,
                porn
            ];
        }
        if (analyzeVideo && (mime === 'image/apng' || mime.startsWith('video/'))) {
            const [outDir, disposeOutDir] = await createTempDir();
            try {
                const command = FFmpeg().input(source).inputOptions([
                    '-skip_frame',
                    'nokey',
                    '-lowres',
                    '3'
                ]).noAudio().videoFilters([
                    {
                        filter: 'select',
                        options: {
                            e: 'eq(pict_type,PICT_TYPE_I)'
                        }
                    },
                    {
                        filter: 'blackframe',
                        options: {
                            amount: '0'
                        }
                    },
                    {
                        filter: 'metadata',
                        options: {
                            mode: 'select',
                            key: 'lavfi.blackframe.pblack',
                            value: '50',
                            function: 'less'
                        }
                    },
                    {
                        filter: 'scale',
                        options: {
                            w: 299,
                            h: 299
                        }
                    }
                ]).format('image2').output(join(outDir, '%d.png')).outputOptions([
                    '-vsync',
                    '0'
                ]); // 可変フレームレートにすることで穴埋めをさせない
                const results = [];
                let frameIndex = 0;
                let targetIndex = 0;
                let nextIndex = 1;
                for await (const path of this.asyncIterateFrames(outDir, command)){
                    try {
                        const index = frameIndex++;
                        if (index !== targetIndex) {
                            continue;
                        }
                        targetIndex = nextIndex;
                        nextIndex += index; // fibonacci sequence によってフレーム数制限を掛ける
                        const result = await this.aiService.detectSensitive(path);
                        if (result) {
                            results.push(judgePrediction(result));
                        }
                    } finally{
                        fs.promises.unlink(path);
                    }
                }
                sensitive = results.filter((x)=>x[0]).length >= Math.ceil(results.length * sensitiveThreshold);
                porn = results.filter((x)=>x[1]).length >= Math.ceil(results.length * sensitiveThresholdForPorn);
            } finally{
                disposeOutDir();
            }
        } else if (isMimeImage(mime, 'sharp-convertible-image-with-bmp')) {
            /*
			 * tfjs-node は限られた画像形式しか受け付けないため、sharp で PNG に変換する
			 * せっかくなので内部処理で使われる最大サイズの299x299に事前にリサイズする
			 */ const png = await (await sharpBmp(source, mime)).resize(299, 299, {
                withoutEnlargement: false
            }).rotate().flatten({
                background: {
                    r: 119,
                    g: 119,
                    b: 119
                }
            }) // 透過部分を18%グレーで塗りつぶす
            .png().toBuffer();
            const result = await this.aiService.detectSensitive(png);
            if (result) {
                [sensitive, porn] = judgePrediction(result);
            }
        }
        return [
            sensitive,
            porn
        ];
    }
    async *asyncIterateFrames(cwd, command) {
        const watcher = new FSWatcher({
            cwd
        });
        let finished = false;
        command.once('end', ()=>{
            finished = true;
            watcher.close();
        });
        command.run();
        for(let i = 1; true; i++){
            const current = `${i}.png`;
            const next = `${i + 1}.png`;
            const framePath = join(cwd, current);
            if (await this.exists(join(cwd, next))) {
                yield framePath;
            } else if (!finished) {
                watcher.add(next);
                await new Promise((resolve, reject)=>{
                    watcher.on('add', function onAdd(path) {
                        if (path === next) {
                            watcher.unwatch(current);
                            watcher.off('add', onAdd);
                            resolve();
                        }
                    });
                    command.once('end', resolve); // 全てのフレームを処理し終わったなら、最終フレームである現在フレームの書き出しは終わっている
                    command.once('error', reject);
                });
                yield framePath;
            } else if (await this.exists(framePath)) {
                yield framePath;
            } else {
                return;
            }
        }
    }
    exists(path) {
        return fs.promises.access(path).then(()=>true, ()=>false);
    }
    fixMime(mime) {
        // see https://github.com/misskey-dev/misskey/pull/10686
        if (mime === 'audio/x-flac') {
            return 'audio/flac';
        }
        if (mime === 'audio/vnd.wave') {
            return 'audio/wav';
        }
        return mime;
    }
    /**
	 * ビデオファイルにビデオトラックがあるかどうかチェック
	 * （ない場合：m4a, webmなど）
	 *
	 * @param path ファイルパス
	 * @returns ビデオトラックがあるかどうか（エラー発生時は常に`true`を返す）
	 */ hasVideoTrackOnVideoFile(path) {
        const sublogger = this.logger.createSubLogger('ffprobe');
        sublogger.info(`Checking the video file. File path: ${path}`);
        return new Promise((resolve)=>{
            try {
                FFmpeg.ffprobe(path, (err, metadata)=>{
                    if (err) {
                        sublogger.warn(`Could not check the video file. Returns true. File path: ${path}`, err);
                        resolve(true);
                        return;
                    }
                    resolve(metadata.streams.some((stream)=>stream.codec_type === 'video'));
                });
            } catch (err) {
                sublogger.warn(`Could not check the video file. Returns true. File path: ${path}`, err);
                resolve(true);
            }
        });
    }
    /**
	 * Detect MIME Type and extension
	 */ async detectType(path) {
        // Check 0 byte
        const fileSize = await this.getFileSize(path);
        if (fileSize === 0) {
            return TYPE_OCTET_STREAM;
        }
        const type = await fileType.fileTypeFromFile(path);
        if (type) {
            // XMLはSVGかもしれない
            if (type.mime === 'application/xml' && await this.checkSvg(path)) {
                return TYPE_SVG;
            }
            if ((type.mime.startsWith('video') || type.mime === 'application/ogg') && !await this.hasVideoTrackOnVideoFile(path)) {
                const newMime = `audio/${type.mime.split('/')[1]}`;
                if (newMime === 'audio/mp4') {
                    return {
                        mime: 'audio/mp4',
                        ext: 'm4a'
                    };
                }
                return {
                    mime: newMime,
                    ext: type.ext
                };
            }
            return {
                mime: this.fixMime(type.mime),
                ext: type.ext
            };
        }
        // 種類が不明でもSVGかもしれない
        if (await this.checkSvg(path)) {
            return TYPE_SVG;
        }
        // それでも種類が不明なら application/octet-stream にする
        return TYPE_OCTET_STREAM;
    }
    /**
	 * Check the file is SVG or not
	 */ async checkSvg(path) {
        try {
            const size = await this.getFileSize(path);
            if (size > 1 * 1024 * 1024) return false;
            const buffer = await fs.promises.readFile(path);
            return isSvg(buffer.toString());
        } catch  {
            return false;
        }
    }
    /**
	 * Get file size
	 */ async getFileSize(path) {
        return (await fs.promises.stat(path)).size;
    }
    /**
	 * Calculate MD5 hash
	 */ async calcHash(path) {
        const hash = crypto.createHash('md5').setEncoding('hex');
        await stream.pipeline(fs.createReadStream(path), hash);
        return hash.read();
    }
    /**
	 * Detect dimensions of image
	 */ async detectImageSize(path) {
        const readable = fs.createReadStream(path);
        const imageSize = await probeImageSize(readable);
        readable.destroy();
        return imageSize;
    }
    /**
	 * Calculate blurhash string of image
	 */ async getBlurhash(path, type) {
        const sharp = await sharpBmp(path, type);
        const { data: buffer, info } = await sharp.raw().ensureAlpha().resize(64, 64, {
            fit: 'inside'
        }).toBuffer({
            resolveWithObject: true
        });
        return blurhash.encode(new Uint8ClampedArray(buffer), info.width, info.height, 5, 5);
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        String,
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], FileInfoService.prototype, "getFileInfo", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        String,
        String,
        Number,
        Number,
        Boolean
    ]),
    _ts_metadata("design:returntype", Promise)
], FileInfoService.prototype, "detectSensitivity", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        String
    ]),
    _ts_metadata("design:returntype", typeof Promise === "undefined" ? Object : Promise)
], FileInfoService.prototype, "exists", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        String
    ]),
    _ts_metadata("design:returntype", String)
], FileInfoService.prototype, "fixMime", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        String
    ]),
    _ts_metadata("design:returntype", typeof Promise === "undefined" ? Object : Promise)
], FileInfoService.prototype, "hasVideoTrackOnVideoFile", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        String
    ]),
    _ts_metadata("design:returntype", Promise)
], FileInfoService.prototype, "detectType", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        String
    ]),
    _ts_metadata("design:returntype", Promise)
], FileInfoService.prototype, "checkSvg", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        String
    ]),
    _ts_metadata("design:returntype", Promise)
], FileInfoService.prototype, "getFileSize", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        String
    ]),
    _ts_metadata("design:returntype", Promise)
], FileInfoService.prototype, "calcHash", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        String
    ]),
    _ts_metadata("design:returntype", Promise)
], FileInfoService.prototype, "detectImageSize", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        String,
        String
    ]),
    _ts_metadata("design:returntype", Promise)
], FileInfoService.prototype, "getBlurhash", null);
FileInfoService = _ts_decorate([
    Injectable(),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof AiService === "undefined" ? Object : AiService,
        typeof LoggerService === "undefined" ? Object : LoggerService
    ])
], FileInfoService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9jb3JlL0ZpbGVJbmZvU2VydmljZS50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0ICogYXMgZnMgZnJvbSAnbm9kZTpmcyc7XG5pbXBvcnQgKiBhcyBjcnlwdG8gZnJvbSAnbm9kZTpjcnlwdG8nO1xuaW1wb3J0IHsgam9pbiB9IGZyb20gJ25vZGU6cGF0aCc7XG5pbXBvcnQgKiBhcyBzdHJlYW0gZnJvbSAnbm9kZTpzdHJlYW0vcHJvbWlzZXMnO1xuaW1wb3J0IHsgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB7IEZTV2F0Y2hlciB9IGZyb20gJ2Nob2tpZGFyJztcbmltcG9ydCAqIGFzIGZpbGVUeXBlIGZyb20gJ2ZpbGUtdHlwZSc7XG5pbXBvcnQgRkZtcGVnIGZyb20gJ2ZsdWVudC1mZm1wZWcnO1xuaW1wb3J0IGlzU3ZnIGZyb20gJ2lzLXN2Zyc7XG5pbXBvcnQgcHJvYmVJbWFnZVNpemUgZnJvbSAncHJvYmUtaW1hZ2Utc2l6ZSc7XG5pbXBvcnQgeyBzaGFycEJtcCB9IGZyb20gJ0BtaXNza2V5LWRldi9zaGFycC1yZWFkLWJtcCc7XG5pbXBvcnQgKiBhcyBibHVyaGFzaCBmcm9tICdibHVyaGFzaCc7XG5pbXBvcnQgeyBjcmVhdGVUZW1wRGlyIH0gZnJvbSAnQC9taXNjL2NyZWF0ZS10ZW1wLmpzJztcbmltcG9ydCB7IEFpU2VydmljZSB9IGZyb20gJ0AvY29yZS9BaVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgTG9nZ2VyU2VydmljZSB9IGZyb20gJ0AvY29yZS9Mb2dnZXJTZXJ2aWNlLmpzJztcbmltcG9ydCB0eXBlIExvZ2dlciBmcm9tICdAL2xvZ2dlci5qcyc7XG5pbXBvcnQgeyBiaW5kVGhpcyB9IGZyb20gJ0AvZGVjb3JhdG9ycy5qcyc7XG5pbXBvcnQgeyBpc01pbWVJbWFnZSB9IGZyb20gJ0AvbWlzYy9pcy1taW1lLWltYWdlLmpzJztcbmltcG9ydCB0eXBlIHsgUHJlZGljdGlvblR5cGUgfSBmcm9tICduc2Z3anMnO1xuXG5leHBvcnQgdHlwZSBGaWxlSW5mbyA9IHtcblx0c2l6ZTogbnVtYmVyO1xuXHRtZDU6IHN0cmluZztcblx0dHlwZToge1xuXHRcdG1pbWU6IHN0cmluZztcblx0XHRleHQ6IHN0cmluZyB8IG51bGw7XG5cdH07XG5cdHdpZHRoPzogbnVtYmVyO1xuXHRoZWlnaHQ/OiBudW1iZXI7XG5cdG9yaWVudGF0aW9uPzogbnVtYmVyO1xuXHRibHVyaGFzaD86IHN0cmluZztcblx0c2Vuc2l0aXZlOiBib29sZWFuO1xuXHRwb3JuOiBib29sZWFuO1xuXHR3YXJuaW5nczogc3RyaW5nW107XG59O1xuXG5jb25zdCBUWVBFX09DVEVUX1NUUkVBTSA9IHtcblx0bWltZTogJ2FwcGxpY2F0aW9uL29jdGV0LXN0cmVhbScsXG5cdGV4dDogbnVsbCxcbn07XG5cbmNvbnN0IFRZUEVfU1ZHID0ge1xuXHRtaW1lOiAnaW1hZ2Uvc3ZnK3htbCcsXG5cdGV4dDogJ3N2ZycsXG59O1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgY2xhc3MgRmlsZUluZm9TZXJ2aWNlIHtcblx0cHJpdmF0ZSBsb2dnZXI6IExvZ2dlcjtcblxuXHRjb25zdHJ1Y3Rvcihcblx0XHRwcml2YXRlIGFpU2VydmljZTogQWlTZXJ2aWNlLFxuXHRcdHByaXZhdGUgbG9nZ2VyU2VydmljZTogTG9nZ2VyU2VydmljZSxcblx0KSB7XG5cdFx0dGhpcy5sb2dnZXIgPSB0aGlzLmxvZ2dlclNlcnZpY2UuZ2V0TG9nZ2VyKCdmaWxlLWluZm8nKTtcblx0fVxuXG5cdC8qKlxuXHQgKiBHZXQgZmlsZSBpbmZvcm1hdGlvblxuXHQgKi9cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyBnZXRGaWxlSW5mbyhwYXRoOiBzdHJpbmcsIG9wdHM6IHtcblx0XHRmaWxlTmFtZT86IHN0cmluZyB8IG51bGw7XG5cdFx0c2tpcFNlbnNpdGl2ZURldGVjdGlvbjogYm9vbGVhbjtcblx0XHRzZW5zaXRpdmVUaHJlc2hvbGQ/OiBudW1iZXI7XG5cdFx0c2Vuc2l0aXZlVGhyZXNob2xkRm9yUG9ybj86IG51bWJlcjtcblx0XHRlbmFibGVTZW5zaXRpdmVNZWRpYURldGVjdGlvbkZvclZpZGVvcz86IGJvb2xlYW47XG5cdH0pOiBQcm9taXNlPEZpbGVJbmZvPiB7XG5cdFx0Y29uc3Qgd2FybmluZ3MgPSBbXSBhcyBzdHJpbmdbXTtcblxuXHRcdGNvbnN0IHNpemUgPSBhd2FpdCB0aGlzLmdldEZpbGVTaXplKHBhdGgpO1xuXHRcdGNvbnN0IG1kNSA9IGF3YWl0IHRoaXMuY2FsY0hhc2gocGF0aCk7XG5cblx0XHRsZXQgdHlwZSA9IGF3YWl0IHRoaXMuZGV0ZWN0VHlwZShwYXRoKTtcblxuXHRcdGlmICh0eXBlLm1pbWUgPT09IFRZUEVfT0NURVRfU1RSRUFNLm1pbWUgJiYgb3B0cy5maWxlTmFtZSAhPSBudWxsKSB7XG5cdFx0XHRjb25zdCBleHQgPSBvcHRzLmZpbGVOYW1lLnNwbGl0KCcuJykucG9wKCk7XG5cdFx0XHRpZiAoZXh0ID09PSAndHh0Jykge1xuXHRcdFx0XHR0eXBlID0ge1xuXHRcdFx0XHRcdG1pbWU6ICd0ZXh0L3BsYWluJyxcblx0XHRcdFx0XHRleHQ6ICd0eHQnLFxuXHRcdFx0XHR9O1xuXHRcdFx0fSBlbHNlIGlmIChleHQgPT09ICdjc3YnKSB7XG5cdFx0XHRcdHR5cGUgPSB7XG5cdFx0XHRcdFx0bWltZTogJ3RleHQvY3N2Jyxcblx0XHRcdFx0XHRleHQ6ICdjc3YnLFxuXHRcdFx0XHR9O1xuXHRcdFx0fSBlbHNlIGlmIChleHQgPT09ICdqc29uJykge1xuXHRcdFx0XHR0eXBlID0ge1xuXHRcdFx0XHRcdG1pbWU6ICdhcHBsaWNhdGlvbi9qc29uJyxcblx0XHRcdFx0XHRleHQ6ICdqc29uJyxcblx0XHRcdFx0fTtcblx0XHRcdH1cblx0XHR9XG5cblx0XHQvLyBpbWFnZSBkaW1lbnNpb25zXG5cdFx0bGV0IHdpZHRoOiBudW1iZXIgfCB1bmRlZmluZWQ7XG5cdFx0bGV0IGhlaWdodDogbnVtYmVyIHwgdW5kZWZpbmVkO1xuXHRcdGxldCBvcmllbnRhdGlvbjogbnVtYmVyIHwgdW5kZWZpbmVkO1xuXG5cdFx0aWYgKFtcblx0XHRcdCdpbWFnZS9wbmcnLFxuXHRcdFx0J2ltYWdlL2dpZicsXG5cdFx0XHQnaW1hZ2UvanBlZycsXG5cdFx0XHQnaW1hZ2Uvd2VicCcsXG5cdFx0XHQnaW1hZ2UvYXZpZicsXG5cdFx0XHQnaW1hZ2UvYXBuZycsXG5cdFx0XHQnaW1hZ2UvYm1wJyxcblx0XHRcdCdpbWFnZS90aWZmJyxcblx0XHRcdCdpbWFnZS9zdmcreG1sJyxcblx0XHRcdCdpbWFnZS92bmQuYWRvYmUucGhvdG9zaG9wJyxcblx0XHRdLmluY2x1ZGVzKHR5cGUubWltZSkpIHtcblx0XHRcdGNvbnN0IGltYWdlU2l6ZSA9IGF3YWl0IHRoaXMuZGV0ZWN0SW1hZ2VTaXplKHBhdGgpLmNhdGNoKGUgPT4ge1xuXHRcdFx0XHR3YXJuaW5ncy5wdXNoKGBkZXRlY3RJbWFnZVNpemUgZmFpbGVkOiAke2V9YCk7XG5cdFx0XHRcdHJldHVybiB1bmRlZmluZWQ7XG5cdFx0XHR9KTtcblxuXHRcdFx0Ly8g44GG44G+44GP5Yik5a6a44Gn44GN44Gq44GE55S75YOP44GvIG9jdGV0LXN0cmVhbSDjgavjgZnjgotcblx0XHRcdGlmICghaW1hZ2VTaXplKSB7XG5cdFx0XHRcdHdhcm5pbmdzLnB1c2goJ2Nhbm5vdCBkZXRlY3QgaW1hZ2UgZGltZW5zaW9ucycpO1xuXHRcdFx0XHR0eXBlID0gVFlQRV9PQ1RFVF9TVFJFQU07XG5cdFx0XHR9IGVsc2UgaWYgKGltYWdlU2l6ZS53VW5pdHMgPT09ICdweCcpIHtcblx0XHRcdFx0d2lkdGggPSBpbWFnZVNpemUud2lkdGg7XG5cdFx0XHRcdGhlaWdodCA9IGltYWdlU2l6ZS5oZWlnaHQ7XG5cdFx0XHRcdG9yaWVudGF0aW9uID0gaW1hZ2VTaXplLm9yaWVudGF0aW9uO1xuXG5cdFx0XHRcdC8vIOWItumZkOOCkui2heOBiOOBpuOBhOOCi+eUu+WDj+OBryBvY3RldC1zdHJlYW0g44Gr44GZ44KLXG5cdFx0XHRcdGlmIChpbWFnZVNpemUud2lkdGggPiAxNjM4MyB8fCBpbWFnZVNpemUuaGVpZ2h0ID4gMTYzODMpIHtcblx0XHRcdFx0XHR3YXJuaW5ncy5wdXNoKCdpbWFnZSBkaW1lbnNpb25zIGV4Y2VlZHMgbGltaXRzJyk7XG5cdFx0XHRcdFx0dHlwZSA9IFRZUEVfT0NURVRfU1RSRUFNO1xuXHRcdFx0XHR9XG5cdFx0XHR9IGVsc2Uge1xuXHRcdFx0XHR3YXJuaW5ncy5wdXNoKGB1bnN1cHBvcnRlZCB1bml0IHR5cGU6ICR7aW1hZ2VTaXplLndVbml0c31gKTtcblx0XHRcdH1cblx0XHR9XG5cblx0XHRsZXQgYmx1cmhhc2g6IHN0cmluZyB8IHVuZGVmaW5lZDtcblxuXHRcdGlmIChbXG5cdFx0XHQnaW1hZ2UvanBlZycsXG5cdFx0XHQnaW1hZ2UvZ2lmJyxcblx0XHRcdCdpbWFnZS9wbmcnLFxuXHRcdFx0J2ltYWdlL2FwbmcnLFxuXHRcdFx0J2ltYWdlL3dlYnAnLFxuXHRcdFx0J2ltYWdlL2F2aWYnLFxuXHRcdFx0J2ltYWdlL3N2Zyt4bWwnLFxuXHRcdF0uaW5jbHVkZXModHlwZS5taW1lKSkge1xuXHRcdFx0Ymx1cmhhc2ggPSBhd2FpdCB0aGlzLmdldEJsdXJoYXNoKHBhdGgsIHR5cGUubWltZSkuY2F0Y2goZSA9PiB7XG5cdFx0XHRcdHdhcm5pbmdzLnB1c2goYGdldEJsdXJoYXNoIGZhaWxlZDogJHtlfWApO1xuXHRcdFx0XHRyZXR1cm4gdW5kZWZpbmVkO1xuXHRcdFx0fSk7XG5cdFx0fVxuXG5cdFx0bGV0IHNlbnNpdGl2ZSA9IGZhbHNlO1xuXHRcdGxldCBwb3JuID0gZmFsc2U7XG5cblx0XHRpZiAoIW9wdHMuc2tpcFNlbnNpdGl2ZURldGVjdGlvbikge1xuXHRcdFx0YXdhaXQgdGhpcy5kZXRlY3RTZW5zaXRpdml0eShcblx0XHRcdFx0cGF0aCxcblx0XHRcdFx0dHlwZS5taW1lLFxuXHRcdFx0XHRvcHRzLnNlbnNpdGl2ZVRocmVzaG9sZCA/PyAwLjUsXG5cdFx0XHRcdG9wdHMuc2Vuc2l0aXZlVGhyZXNob2xkRm9yUG9ybiA/PyAwLjc1LFxuXHRcdFx0XHRvcHRzLmVuYWJsZVNlbnNpdGl2ZU1lZGlhRGV0ZWN0aW9uRm9yVmlkZW9zID8/IGZhbHNlLFxuXHRcdFx0KS50aGVuKHZhbHVlID0+IHtcblx0XHRcdFx0W3NlbnNpdGl2ZSwgcG9ybl0gPSB2YWx1ZTtcblx0XHRcdH0sIGVycm9yID0+IHtcblx0XHRcdFx0d2FybmluZ3MucHVzaChgZGV0ZWN0U2Vuc2l0aXZpdHkgZmFpbGVkOiAke2Vycm9yfWApO1xuXHRcdFx0fSk7XG5cdFx0fVxuXG5cdFx0cmV0dXJuIHtcblx0XHRcdHNpemUsXG5cdFx0XHRtZDUsXG5cdFx0XHR0eXBlLFxuXHRcdFx0d2lkdGgsXG5cdFx0XHRoZWlnaHQsXG5cdFx0XHRvcmllbnRhdGlvbixcblx0XHRcdGJsdXJoYXNoLFxuXHRcdFx0c2Vuc2l0aXZlLFxuXHRcdFx0cG9ybixcblx0XHRcdHdhcm5pbmdzLFxuXHRcdH07XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHJpdmF0ZSBhc3luYyBkZXRlY3RTZW5zaXRpdml0eShzb3VyY2U6IHN0cmluZywgbWltZTogc3RyaW5nLCBzZW5zaXRpdmVUaHJlc2hvbGQ6IG51bWJlciwgc2Vuc2l0aXZlVGhyZXNob2xkRm9yUG9ybjogbnVtYmVyLCBhbmFseXplVmlkZW86IGJvb2xlYW4pOiBQcm9taXNlPFtzZW5zaXRpdmU6IGJvb2xlYW4sIHBvcm46IGJvb2xlYW5dPiB7XG5cdFx0bGV0IHNlbnNpdGl2ZSA9IGZhbHNlO1xuXHRcdGxldCBwb3JuID0gZmFsc2U7XG5cblx0XHRmdW5jdGlvbiBqdWRnZVByZWRpY3Rpb24ocmVzdWx0OiByZWFkb25seSBQcmVkaWN0aW9uVHlwZVtdKTogW3NlbnNpdGl2ZTogYm9vbGVhbiwgcG9ybjogYm9vbGVhbl0ge1xuXHRcdFx0bGV0IHNlbnNpdGl2ZSA9IGZhbHNlO1xuXHRcdFx0bGV0IHBvcm4gPSBmYWxzZTtcblxuXHRcdFx0aWYgKChyZXN1bHQuZmluZCh4ID0+IHguY2xhc3NOYW1lID09PSAnU2V4eScpPy5wcm9iYWJpbGl0eSA/PyAwKSA+IHNlbnNpdGl2ZVRocmVzaG9sZCkgc2Vuc2l0aXZlID0gdHJ1ZTtcblx0XHRcdGlmICgocmVzdWx0LmZpbmQoeCA9PiB4LmNsYXNzTmFtZSA9PT0gJ0hlbnRhaScpPy5wcm9iYWJpbGl0eSA/PyAwKSA+IHNlbnNpdGl2ZVRocmVzaG9sZCkgc2Vuc2l0aXZlID0gdHJ1ZTtcblx0XHRcdGlmICgocmVzdWx0LmZpbmQoeCA9PiB4LmNsYXNzTmFtZSA9PT0gJ1Bvcm4nKT8ucHJvYmFiaWxpdHkgPz8gMCkgPiBzZW5zaXRpdmVUaHJlc2hvbGQpIHNlbnNpdGl2ZSA9IHRydWU7XG5cblx0XHRcdGlmICgocmVzdWx0LmZpbmQoeCA9PiB4LmNsYXNzTmFtZSA9PT0gJ1Bvcm4nKT8ucHJvYmFiaWxpdHkgPz8gMCkgPiBzZW5zaXRpdmVUaHJlc2hvbGRGb3JQb3JuKSBwb3JuID0gdHJ1ZTtcblxuXHRcdFx0cmV0dXJuIFtzZW5zaXRpdmUsIHBvcm5dO1xuXHRcdH1cblxuXHRcdGlmIChhbmFseXplVmlkZW8gJiYgKG1pbWUgPT09ICdpbWFnZS9hcG5nJyB8fCBtaW1lLnN0YXJ0c1dpdGgoJ3ZpZGVvLycpKSkge1xuXHRcdFx0Y29uc3QgW291dERpciwgZGlzcG9zZU91dERpcl0gPSBhd2FpdCBjcmVhdGVUZW1wRGlyKCk7XG5cdFx0XHR0cnkge1xuXHRcdFx0XHRjb25zdCBjb21tYW5kID0gRkZtcGVnKClcblx0XHRcdFx0XHQuaW5wdXQoc291cmNlKVxuXHRcdFx0XHRcdC5pbnB1dE9wdGlvbnMoW1xuXHRcdFx0XHRcdFx0Jy1za2lwX2ZyYW1lJywgJ25va2V5JywgLy8g5Y+v6IO944Gq44KJ44Kt44O844OV44Os44O844Og44Gu44G/44KS5Y+W5b6X44GX44Gm44G744GX44GE44Go44GZ44KL77yI44Gd44GG44Gq44KL44Go44Gv6ZmQ44KJ44Gq44GE77yJXG5cdFx0XHRcdFx0XHQnLWxvd3JlcycsICczJywgLy8g5YWD44Gu55S76LOq44Gn44OH44Kz44O844OJ44GZ44KL5b+F6KaB44Gv44Gq44GE44Gu44GnIDEvOCDnlLvos6rjgafjg4fjgrPjg7zjg4njgZfjgabjgoLjgojjgYTjgajjgZnjgovvvIjjgZ3jgYbjgarjgovjgajjga/pmZDjgonjgarjgYTvvIlcblx0XHRcdFx0XHRdKVxuXHRcdFx0XHRcdC5ub0F1ZGlvKClcblx0XHRcdFx0XHQudmlkZW9GaWx0ZXJzKFtcblx0XHRcdFx0XHRcdHtcblx0XHRcdFx0XHRcdFx0ZmlsdGVyOiAnc2VsZWN0JywgLy8g44OV44Os44O844Og44Gu44OV44Kj44Or44K/44Oq44Oz44KwXG5cdFx0XHRcdFx0XHRcdG9wdGlvbnM6IHtcblx0XHRcdFx0XHRcdFx0XHRlOiAnZXEocGljdF90eXBlLFBJQ1RfVFlQRV9JKScsIC8vIEktRnJhbWUg44Gu44G/44KS44OV44Kj44Or44K/44GZ44KL77yIVlA5IOOBqOOBi+OBr+ODh+OCs+ODvOODieOBl+OBpuOBv+OBquOBhOOBqOOCj+OBi+OCieOBquOBhOOBo+OBveOBhO+8iVxuXHRcdFx0XHRcdFx0XHR9LFxuXHRcdFx0XHRcdFx0fSxcblx0XHRcdFx0XHRcdHtcblx0XHRcdFx0XHRcdFx0ZmlsdGVyOiAnYmxhY2tmcmFtZScsIC8vIOaal+OBhOODleODrOODvOODoOOBruaknOWHulxuXHRcdFx0XHRcdFx0XHRvcHRpb25zOiB7XG5cdFx0XHRcdFx0XHRcdFx0YW1vdW50OiAnMCcsIC8vIOaal+OBleOBq+mWouOCj+OCieOBmuWFqOOBpuOBruODleODrOODvOODoOOBp+a4rOWumuWApOOCkuWPluOCi1xuXHRcdFx0XHRcdFx0XHR9LFxuXHRcdFx0XHRcdFx0fSxcblx0XHRcdFx0XHRcdHtcblx0XHRcdFx0XHRcdFx0ZmlsdGVyOiAnbWV0YWRhdGEnLFxuXHRcdFx0XHRcdFx0XHRvcHRpb25zOiB7XG5cdFx0XHRcdFx0XHRcdFx0bW9kZTogJ3NlbGVjdCcsIC8vIOODleODrOODvOODoOmBuOaKnuODouODvOODiVxuXHRcdFx0XHRcdFx0XHRcdGtleTogJ2xhdmZpLmJsYWNrZnJhbWUucGJsYWNrJywgLy8g44OV44Os44O844Og44Gr44GK44GR44KL5pqX6YOo44Gu55m+5YiG546H77yI5YmN44Gu44OV44Kj44Or44K/44GL44KJ44Gu44Oh44K/44OH44O844K/44KS5Y+C54Wn44GZ44KL77yJXG5cdFx0XHRcdFx0XHRcdFx0dmFsdWU6ICc1MCcsXG5cdFx0XHRcdFx0XHRcdFx0ZnVuY3Rpb246ICdsZXNzJywgLy8gNTAlIOacqua6gOOBruODleODrOODvOODoOOCkumBuOaKnuOBmeOCi++8iDUwJSDku6XkuIrmmpfpg6jjgYzjgYLjgovjg5Xjg6zjg7zjg6DjgaDjgajoqqTmpJznn6XjgpLmi5vjgY/jgYvjgoLjgZfjgozjgarjgYTjga7jgafvvIlcblx0XHRcdFx0XHRcdFx0fSxcblx0XHRcdFx0XHRcdH0sXG5cdFx0XHRcdFx0XHR7XG5cdFx0XHRcdFx0XHRcdGZpbHRlcjogJ3NjYWxlJyxcblx0XHRcdFx0XHRcdFx0b3B0aW9uczoge1xuXHRcdFx0XHRcdFx0XHRcdHc6IDI5OSxcblx0XHRcdFx0XHRcdFx0XHRoOiAyOTksXG5cdFx0XHRcdFx0XHRcdH0sXG5cdFx0XHRcdFx0XHR9LFxuXHRcdFx0XHRcdF0pXG5cdFx0XHRcdFx0LmZvcm1hdCgnaW1hZ2UyJylcblx0XHRcdFx0XHQub3V0cHV0KGpvaW4ob3V0RGlyLCAnJWQucG5nJykpXG5cdFx0XHRcdFx0Lm91dHB1dE9wdGlvbnMoWyctdnN5bmMnLCAnMCddKTsgLy8g5Y+v5aSJ44OV44Os44O844Og44Os44O844OI44Gr44GZ44KL44GT44Go44Gn56m05Z+L44KB44KS44GV44Gb44Gq44GEXG5cdFx0XHRcdGNvbnN0IHJlc3VsdHM6IFJldHVyblR5cGU8dHlwZW9mIGp1ZGdlUHJlZGljdGlvbj5bXSA9IFtdO1xuXHRcdFx0XHRsZXQgZnJhbWVJbmRleCA9IDA7XG5cdFx0XHRcdGxldCB0YXJnZXRJbmRleCA9IDA7XG5cdFx0XHRcdGxldCBuZXh0SW5kZXggPSAxO1xuXHRcdFx0XHRmb3IgYXdhaXQgKGNvbnN0IHBhdGggb2YgdGhpcy5hc3luY0l0ZXJhdGVGcmFtZXMob3V0RGlyLCBjb21tYW5kKSkge1xuXHRcdFx0XHRcdHRyeSB7XG5cdFx0XHRcdFx0XHRjb25zdCBpbmRleCA9IGZyYW1lSW5kZXgrKztcblx0XHRcdFx0XHRcdGlmIChpbmRleCAhPT0gdGFyZ2V0SW5kZXgpIHtcblx0XHRcdFx0XHRcdFx0Y29udGludWU7XG5cdFx0XHRcdFx0XHR9XG5cdFx0XHRcdFx0XHR0YXJnZXRJbmRleCA9IG5leHRJbmRleDtcblx0XHRcdFx0XHRcdG5leHRJbmRleCArPSBpbmRleDsgLy8gZmlib25hY2NpIHNlcXVlbmNlIOOBq+OCiOOBo+OBpuODleODrOODvOODoOaVsOWItumZkOOCkuaOm+OBkeOCi1xuXHRcdFx0XHRcdFx0Y29uc3QgcmVzdWx0ID0gYXdhaXQgdGhpcy5haVNlcnZpY2UuZGV0ZWN0U2Vuc2l0aXZlKHBhdGgpO1xuXHRcdFx0XHRcdFx0aWYgKHJlc3VsdCkge1xuXHRcdFx0XHRcdFx0XHRyZXN1bHRzLnB1c2goanVkZ2VQcmVkaWN0aW9uKHJlc3VsdCkpO1xuXHRcdFx0XHRcdFx0fVxuXHRcdFx0XHRcdH0gZmluYWxseSB7XG5cdFx0XHRcdFx0XHRmcy5wcm9taXNlcy51bmxpbmsocGF0aCk7XG5cdFx0XHRcdFx0fVxuXHRcdFx0XHR9XG5cdFx0XHRcdHNlbnNpdGl2ZSA9IHJlc3VsdHMuZmlsdGVyKHggPT4geFswXSkubGVuZ3RoID49IE1hdGguY2VpbChyZXN1bHRzLmxlbmd0aCAqIHNlbnNpdGl2ZVRocmVzaG9sZCk7XG5cdFx0XHRcdHBvcm4gPSByZXN1bHRzLmZpbHRlcih4ID0+IHhbMV0pLmxlbmd0aCA+PSBNYXRoLmNlaWwocmVzdWx0cy5sZW5ndGggKiBzZW5zaXRpdmVUaHJlc2hvbGRGb3JQb3JuKTtcblx0XHRcdH0gZmluYWxseSB7XG5cdFx0XHRcdGRpc3Bvc2VPdXREaXIoKTtcblx0XHRcdH1cblx0XHR9IGVsc2UgaWYgKGlzTWltZUltYWdlKG1pbWUsICdzaGFycC1jb252ZXJ0aWJsZS1pbWFnZS13aXRoLWJtcCcpKSB7XG5cdFx0XHQvKlxuXHRcdFx0ICogdGZqcy1ub2RlIOOBr+mZkOOCieOCjOOBn+eUu+WDj+W9ouW8j+OBl+OBi+WPl+OBkeS7mOOBkeOBquOBhOOBn+OCgeOAgXNoYXJwIOOBpyBQTkcg44Gr5aSJ5o+b44GZ44KLXG5cdFx0XHQgKiDjgZvjgaPjgYvjgY/jgarjga7jgaflhoXpg6jlh6bnkIbjgafkvb/jgo/jgozjgovmnIDlpKfjgrXjgqTjgrrjga4yOTl4Mjk544Gr5LqL5YmN44Gr44Oq44K144Kk44K644GZ44KLXG5cdFx0XHQgKi9cblx0XHRcdGNvbnN0IHBuZyA9IGF3YWl0IChhd2FpdCBzaGFycEJtcChzb3VyY2UsIG1pbWUpKVxuXHRcdFx0XHQucmVzaXplKDI5OSwgMjk5LCB7XG5cdFx0XHRcdFx0d2l0aG91dEVubGFyZ2VtZW50OiBmYWxzZSxcblx0XHRcdFx0fSlcblx0XHRcdFx0LnJvdGF0ZSgpXG5cdFx0XHRcdC5mbGF0dGVuKHsgYmFja2dyb3VuZDogeyByOiAxMTksIGc6IDExOSwgYjogMTE5IH0gfSkgLy8g6YCP6YGO6YOo5YiG44KSMTgl44Kw44Os44O844Gn5aGX44KK44Gk44G244GZXG5cdFx0XHRcdC5wbmcoKVxuXHRcdFx0XHQudG9CdWZmZXIoKTtcblx0XHRcdGNvbnN0IHJlc3VsdCA9IGF3YWl0IHRoaXMuYWlTZXJ2aWNlLmRldGVjdFNlbnNpdGl2ZShwbmcpO1xuXHRcdFx0aWYgKHJlc3VsdCkge1xuXHRcdFx0XHRbc2Vuc2l0aXZlLCBwb3JuXSA9IGp1ZGdlUHJlZGljdGlvbihyZXN1bHQpO1xuXHRcdFx0fVxuXHRcdH1cblxuXHRcdHJldHVybiBbc2Vuc2l0aXZlLCBwb3JuXTtcblx0fVxuXG5cdHByaXZhdGUgYXN5bmMgKmFzeW5jSXRlcmF0ZUZyYW1lcyhjd2Q6IHN0cmluZywgY29tbWFuZDogRkZtcGVnLkZmbXBlZ0NvbW1hbmQpOiBBc3luY0dlbmVyYXRvcjxzdHJpbmcsIHZvaWQ+IHtcblx0XHRjb25zdCB3YXRjaGVyID0gbmV3IEZTV2F0Y2hlcih7XG5cdFx0XHRjd2QsXG5cdFx0fSk7XG5cdFx0bGV0IGZpbmlzaGVkID0gZmFsc2U7XG5cdFx0Y29tbWFuZC5vbmNlKCdlbmQnLCAoKSA9PiB7XG5cdFx0XHRmaW5pc2hlZCA9IHRydWU7XG5cdFx0XHR3YXRjaGVyLmNsb3NlKCk7XG5cdFx0fSk7XG5cdFx0Y29tbWFuZC5ydW4oKTtcblx0XHRmb3IgKGxldCBpID0gMTsgdHJ1ZTsgaSsrKSB7IC8vIGVzbGludC1kaXNhYmxlLWxpbmUgQHR5cGVzY3JpcHQtZXNsaW50L25vLXVubmVjZXNzYXJ5LWNvbmRpdGlvblxuXHRcdFx0Y29uc3QgY3VycmVudCA9IGAke2l9LnBuZ2A7XG5cdFx0XHRjb25zdCBuZXh0ID0gYCR7aSArIDF9LnBuZ2A7XG5cdFx0XHRjb25zdCBmcmFtZVBhdGggPSBqb2luKGN3ZCwgY3VycmVudCk7XG5cdFx0XHRpZiAoYXdhaXQgdGhpcy5leGlzdHMoam9pbihjd2QsIG5leHQpKSkge1xuXHRcdFx0XHR5aWVsZCBmcmFtZVBhdGg7XG5cdFx0XHR9IGVsc2UgaWYgKCFmaW5pc2hlZCkgeyAvLyBlc2xpbnQtZGlzYWJsZS1saW5lIEB0eXBlc2NyaXB0LWVzbGludC9uby11bm5lY2Vzc2FyeS1jb25kaXRpb25cblx0XHRcdFx0d2F0Y2hlci5hZGQobmV4dCk7XG5cdFx0XHRcdGF3YWl0IG5ldyBQcm9taXNlPHZvaWQ+KChyZXNvbHZlLCByZWplY3QpID0+IHtcblx0XHRcdFx0XHR3YXRjaGVyLm9uKCdhZGQnLCBmdW5jdGlvbiBvbkFkZChwYXRoKSB7XG5cdFx0XHRcdFx0XHRpZiAocGF0aCA9PT0gbmV4dCkgeyAvLyDmrKHjg5Xjg6zjg7zjg6Djga7mm7jjgY3lh7rjgZfjgYzlp4vjgb7jgaPjgabjgYTjgovjgarjgonjgIHnj77lnKjjg5Xjg6zjg7zjg6Djga7mm7jjgY3lh7rjgZfjga/ntYLjgo/jgaPjgabjgYTjgotcblx0XHRcdFx0XHRcdFx0d2F0Y2hlci51bndhdGNoKGN1cnJlbnQpO1xuXHRcdFx0XHRcdFx0XHR3YXRjaGVyLm9mZignYWRkJywgb25BZGQpO1xuXHRcdFx0XHRcdFx0XHRyZXNvbHZlKCk7XG5cdFx0XHRcdFx0XHR9XG5cdFx0XHRcdFx0fSk7XG5cdFx0XHRcdFx0Y29tbWFuZC5vbmNlKCdlbmQnLCByZXNvbHZlKTsgLy8g5YWo44Gm44Gu44OV44Os44O844Og44KS5Yem55CG44GX57WC44KP44Gj44Gf44Gq44KJ44CB5pyA57WC44OV44Os44O844Og44Gn44GC44KL54++5Zyo44OV44Os44O844Og44Gu5pu444GN5Ye644GX44Gv57WC44KP44Gj44Gm44GE44KLXG5cdFx0XHRcdFx0Y29tbWFuZC5vbmNlKCdlcnJvcicsIHJlamVjdCk7XG5cdFx0XHRcdH0pO1xuXHRcdFx0XHR5aWVsZCBmcmFtZVBhdGg7XG5cdFx0XHR9IGVsc2UgaWYgKGF3YWl0IHRoaXMuZXhpc3RzKGZyYW1lUGF0aCkpIHtcblx0XHRcdFx0eWllbGQgZnJhbWVQYXRoO1xuXHRcdFx0fSBlbHNlIHtcblx0XHRcdFx0cmV0dXJuO1xuXHRcdFx0fVxuXHRcdH1cblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwcml2YXRlIGV4aXN0cyhwYXRoOiBzdHJpbmcpOiBQcm9taXNlPGJvb2xlYW4+IHtcblx0XHRyZXR1cm4gZnMucHJvbWlzZXMuYWNjZXNzKHBhdGgpLnRoZW4oKCkgPT4gdHJ1ZSwgKCkgPT4gZmFsc2UpO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBmaXhNaW1lKG1pbWU6IHN0cmluZyk6IHN0cmluZyB7XG5cdFx0Ly8gc2VlIGh0dHBzOi8vZ2l0aHViLmNvbS9taXNza2V5LWRldi9taXNza2V5L3B1bGwvMTA2ODZcblx0XHRpZiAobWltZSA9PT0gJ2F1ZGlvL3gtZmxhYycpIHtcblx0XHRcdHJldHVybiAnYXVkaW8vZmxhYyc7XG5cdFx0fVxuXHRcdGlmIChtaW1lID09PSAnYXVkaW8vdm5kLndhdmUnKSB7XG5cdFx0XHRyZXR1cm4gJ2F1ZGlvL3dhdic7XG5cdFx0fVxuXG5cdFx0cmV0dXJuIG1pbWU7XG5cdH1cblxuXHQvKipcblx0ICog44OT44OH44Kq44OV44Kh44Kk44Or44Gr44OT44OH44Kq44OI44Op44OD44Kv44GM44GC44KL44GL44Gp44GG44GL44OB44Kn44OD44KvXG5cdCAqIO+8iOOBquOBhOWgtOWQiO+8mm00YSwgd2VibeOBquOBqe+8iVxuXHQgKlxuXHQgKiBAcGFyYW0gcGF0aCDjg5XjgqHjgqTjg6vjg5Hjgrlcblx0ICogQHJldHVybnMg44OT44OH44Kq44OI44Op44OD44Kv44GM44GC44KL44GL44Gp44GG44GL77yI44Ko44Op44O855m655Sf5pmC44Gv5bi444GrYHRydWVg44KS6L+U44GZ77yJXG5cdCAqL1xuXHRAYmluZFRoaXNcblx0cHJpdmF0ZSBoYXNWaWRlb1RyYWNrT25WaWRlb0ZpbGUocGF0aDogc3RyaW5nKTogUHJvbWlzZTxib29sZWFuPiB7XG5cdFx0Y29uc3Qgc3VibG9nZ2VyID0gdGhpcy5sb2dnZXIuY3JlYXRlU3ViTG9nZ2VyKCdmZnByb2JlJyk7XG5cdFx0c3VibG9nZ2VyLmluZm8oYENoZWNraW5nIHRoZSB2aWRlbyBmaWxlLiBGaWxlIHBhdGg6ICR7cGF0aH1gKTtcblx0XHRyZXR1cm4gbmV3IFByb21pc2UoKHJlc29sdmUpID0+IHtcblx0XHRcdHRyeSB7XG5cdFx0XHRcdEZGbXBlZy5mZnByb2JlKHBhdGgsIChlcnIsIG1ldGFkYXRhKSA9PiB7XG5cdFx0XHRcdFx0aWYgKGVycikge1xuXHRcdFx0XHRcdFx0c3VibG9nZ2VyLndhcm4oYENvdWxkIG5vdCBjaGVjayB0aGUgdmlkZW8gZmlsZS4gUmV0dXJucyB0cnVlLiBGaWxlIHBhdGg6ICR7cGF0aH1gLCBlcnIpO1xuXHRcdFx0XHRcdFx0cmVzb2x2ZSh0cnVlKTtcblx0XHRcdFx0XHRcdHJldHVybjtcblx0XHRcdFx0XHR9XG5cdFx0XHRcdFx0cmVzb2x2ZShtZXRhZGF0YS5zdHJlYW1zLnNvbWUoKHN0cmVhbSkgPT4gc3RyZWFtLmNvZGVjX3R5cGUgPT09ICd2aWRlbycpKTtcblx0XHRcdFx0fSk7XG5cdFx0XHR9IGNhdGNoIChlcnIpIHtcblx0XHRcdFx0c3VibG9nZ2VyLndhcm4oYENvdWxkIG5vdCBjaGVjayB0aGUgdmlkZW8gZmlsZS4gUmV0dXJucyB0cnVlLiBGaWxlIHBhdGg6ICR7cGF0aH1gLCBlcnIgYXMgRXJyb3IpO1xuXHRcdFx0XHRyZXNvbHZlKHRydWUpO1xuXHRcdFx0fVxuXHRcdH0pO1xuXHR9XG5cblx0LyoqXG5cdCAqIERldGVjdCBNSU1FIFR5cGUgYW5kIGV4dGVuc2lvblxuXHQgKi9cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyBkZXRlY3RUeXBlKHBhdGg6IHN0cmluZyk6IFByb21pc2U8e1xuXHRcdG1pbWU6IHN0cmluZztcblx0XHRleHQ6IHN0cmluZyB8IG51bGw7XG5cdH0+IHtcblx0Ly8gQ2hlY2sgMCBieXRlXG5cdFx0Y29uc3QgZmlsZVNpemUgPSBhd2FpdCB0aGlzLmdldEZpbGVTaXplKHBhdGgpO1xuXHRcdGlmIChmaWxlU2l6ZSA9PT0gMCkge1xuXHRcdFx0cmV0dXJuIFRZUEVfT0NURVRfU1RSRUFNO1xuXHRcdH1cblxuXHRcdGNvbnN0IHR5cGUgPSBhd2FpdCBmaWxlVHlwZS5maWxlVHlwZUZyb21GaWxlKHBhdGgpO1xuXG5cdFx0aWYgKHR5cGUpIHtcblx0XHQvLyBYTUzjga9TVkfjgYvjgoLjgZfjgozjgarjgYRcblx0XHRcdGlmICh0eXBlLm1pbWUgPT09ICdhcHBsaWNhdGlvbi94bWwnICYmIGF3YWl0IHRoaXMuY2hlY2tTdmcocGF0aCkpIHtcblx0XHRcdFx0cmV0dXJuIFRZUEVfU1ZHO1xuXHRcdFx0fVxuXG5cdFx0XHRpZiAoKHR5cGUubWltZS5zdGFydHNXaXRoKCd2aWRlbycpIHx8IHR5cGUubWltZSA9PT0gJ2FwcGxpY2F0aW9uL29nZycpICYmICEoYXdhaXQgdGhpcy5oYXNWaWRlb1RyYWNrT25WaWRlb0ZpbGUocGF0aCkpKSB7XG5cdFx0XHRcdGNvbnN0IG5ld01pbWUgPSBgYXVkaW8vJHt0eXBlLm1pbWUuc3BsaXQoJy8nKVsxXX1gO1xuXHRcdFx0XHRpZiAobmV3TWltZSA9PT0gJ2F1ZGlvL21wNCcpIHtcblx0XHRcdFx0XHRyZXR1cm4ge1xuXHRcdFx0XHRcdFx0bWltZTogJ2F1ZGlvL21wNCcsXG5cdFx0XHRcdFx0XHRleHQ6ICdtNGEnLFxuXHRcdFx0XHRcdH07XG5cdFx0XHRcdH1cblx0XHRcdFx0cmV0dXJuIHtcblx0XHRcdFx0XHRtaW1lOiBuZXdNaW1lLFxuXHRcdFx0XHRcdGV4dDogdHlwZS5leHQsXG5cdFx0XHRcdH07XG5cdFx0XHR9XG5cblx0XHRcdHJldHVybiB7XG5cdFx0XHRcdG1pbWU6IHRoaXMuZml4TWltZSh0eXBlLm1pbWUpLFxuXHRcdFx0XHRleHQ6IHR5cGUuZXh0LFxuXHRcdFx0fTtcblx0XHR9XG5cblx0XHQvLyDnqK7poZ7jgYzkuI3mmI7jgafjgoJTVkfjgYvjgoLjgZfjgozjgarjgYRcblx0XHRpZiAoYXdhaXQgdGhpcy5jaGVja1N2ZyhwYXRoKSkge1xuXHRcdFx0cmV0dXJuIFRZUEVfU1ZHO1xuXHRcdH1cblxuXHRcdC8vIOOBneOCjOOBp+OCgueorumhnuOBjOS4jeaYjuOBquOCiSBhcHBsaWNhdGlvbi9vY3RldC1zdHJlYW0g44Gr44GZ44KLXG5cdFx0cmV0dXJuIFRZUEVfT0NURVRfU1RSRUFNO1xuXHR9XG5cblx0LyoqXG5cdCAqIENoZWNrIHRoZSBmaWxlIGlzIFNWRyBvciBub3Rcblx0ICovXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgY2hlY2tTdmcocGF0aDogc3RyaW5nKTogUHJvbWlzZTxib29sZWFuPiB7XG5cdFx0dHJ5IHtcblx0XHRcdGNvbnN0IHNpemUgPSBhd2FpdCB0aGlzLmdldEZpbGVTaXplKHBhdGgpO1xuXHRcdFx0aWYgKHNpemUgPiAxICogMTAyNCAqIDEwMjQpIHJldHVybiBmYWxzZTtcblx0XHRcdGNvbnN0IGJ1ZmZlciA9IGF3YWl0IGZzLnByb21pc2VzLnJlYWRGaWxlKHBhdGgpO1xuXHRcdFx0cmV0dXJuIGlzU3ZnKGJ1ZmZlci50b1N0cmluZygpKTtcblx0XHR9IGNhdGNoIHtcblx0XHRcdHJldHVybiBmYWxzZTtcblx0XHR9XG5cdH1cblxuXHQvKipcblx0ICogR2V0IGZpbGUgc2l6ZVxuXHQgKi9cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyBnZXRGaWxlU2l6ZShwYXRoOiBzdHJpbmcpOiBQcm9taXNlPG51bWJlcj4ge1xuXHRcdHJldHVybiAoYXdhaXQgZnMucHJvbWlzZXMuc3RhdChwYXRoKSkuc2l6ZTtcblx0fVxuXG5cdC8qKlxuXHQgKiBDYWxjdWxhdGUgTUQ1IGhhc2hcblx0ICovXG5cdEBiaW5kVGhpc1xuXHRwcml2YXRlIGFzeW5jIGNhbGNIYXNoKHBhdGg6IHN0cmluZyk6IFByb21pc2U8c3RyaW5nPiB7XG5cdFx0Y29uc3QgaGFzaCA9IGNyeXB0by5jcmVhdGVIYXNoKCdtZDUnKS5zZXRFbmNvZGluZygnaGV4Jyk7XG5cdFx0YXdhaXQgc3RyZWFtLnBpcGVsaW5lKGZzLmNyZWF0ZVJlYWRTdHJlYW0ocGF0aCksIGhhc2gpO1xuXHRcdHJldHVybiBoYXNoLnJlYWQoKTtcblx0fVxuXG5cdC8qKlxuXHQgKiBEZXRlY3QgZGltZW5zaW9ucyBvZiBpbWFnZVxuXHQgKi9cblx0QGJpbmRUaGlzXG5cdHByaXZhdGUgYXN5bmMgZGV0ZWN0SW1hZ2VTaXplKHBhdGg6IHN0cmluZyk6IFByb21pc2U8e1xuXHRcdHdpZHRoOiBudW1iZXI7XG5cdFx0aGVpZ2h0OiBudW1iZXI7XG5cdFx0d1VuaXRzOiBzdHJpbmc7XG5cdFx0aFVuaXRzOiBzdHJpbmc7XG5cdFx0b3JpZW50YXRpb24/OiBudW1iZXI7XG5cdH0+IHtcblx0XHRjb25zdCByZWFkYWJsZSA9IGZzLmNyZWF0ZVJlYWRTdHJlYW0ocGF0aCk7XG5cdFx0Y29uc3QgaW1hZ2VTaXplID0gYXdhaXQgcHJvYmVJbWFnZVNpemUocmVhZGFibGUpO1xuXHRcdHJlYWRhYmxlLmRlc3Ryb3koKTtcblx0XHRyZXR1cm4gaW1hZ2VTaXplO1xuXHR9XG5cblx0LyoqXG5cdCAqIENhbGN1bGF0ZSBibHVyaGFzaCBzdHJpbmcgb2YgaW1hZ2Vcblx0ICovXG5cdEBiaW5kVGhpc1xuXHRwcml2YXRlIGFzeW5jIGdldEJsdXJoYXNoKHBhdGg6IHN0cmluZywgdHlwZTogc3RyaW5nKTogUHJvbWlzZTxzdHJpbmc+IHtcblx0XHRjb25zdCBzaGFycCA9IGF3YWl0IHNoYXJwQm1wKHBhdGgsIHR5cGUpO1xuXHRcdGNvbnN0IHsgZGF0YTogYnVmZmVyLCBpbmZvIH0gPSBhd2FpdCBzaGFycFxuXHRcdFx0LnJhdygpXG5cdFx0XHQuZW5zdXJlQWxwaGEoKVxuXHRcdFx0LnJlc2l6ZSg2NCwgNjQsIHsgZml0OiAnaW5zaWRlJyB9KVxuXHRcdFx0LnRvQnVmZmVyKHsgcmVzb2x2ZVdpdGhPYmplY3Q6IHRydWUgfSk7XG5cdFx0cmV0dXJuIGJsdXJoYXNoLmVuY29kZShuZXcgVWludDhDbGFtcGVkQXJyYXkoYnVmZmVyKSwgaW5mby53aWR0aCwgaW5mby5oZWlnaHQsIDUsIDUpO1xuXHR9XG59XG4iXSwibmFtZXMiOlsiZnMiLCJjcnlwdG8iLCJqb2luIiwic3RyZWFtIiwiSW5qZWN0YWJsZSIsIkZTV2F0Y2hlciIsImZpbGVUeXBlIiwiRkZtcGVnIiwiaXNTdmciLCJwcm9iZUltYWdlU2l6ZSIsInNoYXJwQm1wIiwiYmx1cmhhc2giLCJjcmVhdGVUZW1wRGlyIiwiQWlTZXJ2aWNlIiwiTG9nZ2VyU2VydmljZSIsImJpbmRUaGlzIiwiaXNNaW1lSW1hZ2UiLCJUWVBFX09DVEVUX1NUUkVBTSIsIm1pbWUiLCJleHQiLCJUWVBFX1NWRyIsIkZpbGVJbmZvU2VydmljZSIsImxvZ2dlciIsImFpU2VydmljZSIsImxvZ2dlclNlcnZpY2UiLCJnZXRMb2dnZXIiLCJnZXRGaWxlSW5mbyIsInBhdGgiLCJvcHRzIiwid2FybmluZ3MiLCJzaXplIiwiZ2V0RmlsZVNpemUiLCJtZDUiLCJjYWxjSGFzaCIsInR5cGUiLCJkZXRlY3RUeXBlIiwiZmlsZU5hbWUiLCJzcGxpdCIsInBvcCIsIndpZHRoIiwiaGVpZ2h0Iiwib3JpZW50YXRpb24iLCJpbmNsdWRlcyIsImltYWdlU2l6ZSIsImRldGVjdEltYWdlU2l6ZSIsImNhdGNoIiwiZSIsInB1c2giLCJ1bmRlZmluZWQiLCJ3VW5pdHMiLCJnZXRCbHVyaGFzaCIsInNlbnNpdGl2ZSIsInBvcm4iLCJza2lwU2Vuc2l0aXZlRGV0ZWN0aW9uIiwiZGV0ZWN0U2Vuc2l0aXZpdHkiLCJzZW5zaXRpdmVUaHJlc2hvbGQiLCJzZW5zaXRpdmVUaHJlc2hvbGRGb3JQb3JuIiwiZW5hYmxlU2Vuc2l0aXZlTWVkaWFEZXRlY3Rpb25Gb3JWaWRlb3MiLCJ0aGVuIiwidmFsdWUiLCJlcnJvciIsInNvdXJjZSIsImFuYWx5emVWaWRlbyIsImp1ZGdlUHJlZGljdGlvbiIsInJlc3VsdCIsImZpbmQiLCJ4IiwiY2xhc3NOYW1lIiwicHJvYmFiaWxpdHkiLCJzdGFydHNXaXRoIiwib3V0RGlyIiwiZGlzcG9zZU91dERpciIsImNvbW1hbmQiLCJpbnB1dCIsImlucHV0T3B0aW9ucyIsIm5vQXVkaW8iLCJ2aWRlb0ZpbHRlcnMiLCJmaWx0ZXIiLCJvcHRpb25zIiwiYW1vdW50IiwibW9kZSIsImtleSIsImZ1bmN0aW9uIiwidyIsImgiLCJmb3JtYXQiLCJvdXRwdXQiLCJvdXRwdXRPcHRpb25zIiwicmVzdWx0cyIsImZyYW1lSW5kZXgiLCJ0YXJnZXRJbmRleCIsIm5leHRJbmRleCIsImFzeW5jSXRlcmF0ZUZyYW1lcyIsImluZGV4IiwiZGV0ZWN0U2Vuc2l0aXZlIiwicHJvbWlzZXMiLCJ1bmxpbmsiLCJsZW5ndGgiLCJNYXRoIiwiY2VpbCIsInBuZyIsInJlc2l6ZSIsIndpdGhvdXRFbmxhcmdlbWVudCIsInJvdGF0ZSIsImZsYXR0ZW4iLCJiYWNrZ3JvdW5kIiwiciIsImciLCJiIiwidG9CdWZmZXIiLCJjd2QiLCJ3YXRjaGVyIiwiZmluaXNoZWQiLCJvbmNlIiwiY2xvc2UiLCJydW4iLCJpIiwiY3VycmVudCIsIm5leHQiLCJmcmFtZVBhdGgiLCJleGlzdHMiLCJhZGQiLCJQcm9taXNlIiwicmVzb2x2ZSIsInJlamVjdCIsIm9uIiwib25BZGQiLCJ1bndhdGNoIiwib2ZmIiwiYWNjZXNzIiwiZml4TWltZSIsImhhc1ZpZGVvVHJhY2tPblZpZGVvRmlsZSIsInN1YmxvZ2dlciIsImNyZWF0ZVN1YkxvZ2dlciIsImluZm8iLCJmZnByb2JlIiwiZXJyIiwibWV0YWRhdGEiLCJ3YXJuIiwic3RyZWFtcyIsInNvbWUiLCJjb2RlY190eXBlIiwiZmlsZVNpemUiLCJmaWxlVHlwZUZyb21GaWxlIiwiY2hlY2tTdmciLCJuZXdNaW1lIiwiYnVmZmVyIiwicmVhZEZpbGUiLCJ0b1N0cmluZyIsInN0YXQiLCJoYXNoIiwiY3JlYXRlSGFzaCIsInNldEVuY29kaW5nIiwicGlwZWxpbmUiLCJjcmVhdGVSZWFkU3RyZWFtIiwicmVhZCIsInJlYWRhYmxlIiwiZGVzdHJveSIsInNoYXJwIiwiZGF0YSIsInJhdyIsImVuc3VyZUFscGhhIiwiZml0IiwicmVzb2x2ZVdpdGhPYmplY3QiLCJlbmNvZGUiLCJVaW50OENsYW1wZWRBcnJheSJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsWUFBWUEsUUFBUSxVQUFVO0FBQzlCLFlBQVlDLFlBQVksY0FBYztBQUN0QyxTQUFTQyxJQUFJLFFBQVEsWUFBWTtBQUNqQyxZQUFZQyxZQUFZLHVCQUF1QjtBQUMvQyxTQUFTQyxVQUFVLFFBQVEsaUJBQWlCO0FBQzVDLFNBQVNDLFNBQVMsUUFBUSxXQUFXO0FBQ3JDLFlBQVlDLGNBQWMsWUFBWTtBQUN0QyxPQUFPQyxZQUFZLGdCQUFnQjtBQUNuQyxPQUFPQyxXQUFXLFNBQVM7QUFDM0IsT0FBT0Msb0JBQW9CLG1CQUFtQjtBQUM5QyxTQUFTQyxRQUFRLFFBQVEsOEJBQThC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