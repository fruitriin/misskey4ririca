/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */ import * as fs from "node:fs";
import sharp from "sharp";
import { sharpBmp } from "@misskey-dev/sharp-read-bmp";
import { FILE_TYPE_BROWSERSAFE } from "../../const.js";
import { StatusError } from "../../misc/status-error.js";
import { contentDisposition } from "../../misc/content-disposition.js";
import { correctFilename } from "../../misc/correct-filename.js";
import { isMimeImage } from "../../misc/is-mime-image.js";
import { webpDefault } from "../../core/ImageProcessingService.js";
import { createRangeStream, attachStreamCleanup, needsCleanup } from "./FileServerUtils.js";
export class FileServerProxyHandler {
    config;
    fileResolver;
    assetsPath;
    imageProcessingService;
    constructor(config, fileResolver, assetsPath, imageProcessingService){
        this.config = config;
        this.fileResolver = fileResolver;
        this.assetsPath = assetsPath;
        this.imageProcessingService = imageProcessingService;
    }
    async handle(request, reply) {
        const url = 'url' in request.query ? request.query.url : 'https://' + request.params.url;
        if (typeof url !== 'string') {
            reply.code(400);
            return;
        }
        // アバタークロップなど、どうしてもオリジンである必要がある場合
        const mustOrigin = 'origin' in request.query;
        if (this.config.externalMediaProxyEnabled && !mustOrigin) {
            return await this.redirectToExternalProxy(request, reply);
        }
        this.validateUserAgent(request);
        // Create temp file
        const file = await this.getStreamAndTypeFromUrl(url);
        if (file.kind === 'not-found') {
            reply.code(404);
            reply.header('Cache-Control', 'max-age=86400');
            return reply.sendFile('/dummy.png', this.assetsPath);
        }
        if (file.kind === 'unavailable') {
            reply.code(204);
            reply.header('Cache-Control', 'max-age=86400');
            return;
        }
        try {
            const image = await this.processImage(file, request, reply);
            if (needsCleanup(file)) {
                attachStreamCleanup(image.data, file.cleanup);
            }
            reply.header('Content-Type', image.type);
            reply.header('Cache-Control', 'max-age=31536000, immutable');
            reply.header('Content-Disposition', contentDisposition('inline', correctFilename(file.filename, image.ext)));
            return image.data;
        } catch (e) {
            if (needsCleanup(file)) file.cleanup();
            throw e;
        }
    }
    /**
	 * 外部メディアプロキシにリダイレクトする
	 */ async redirectToExternalProxy(request, reply) {
        reply.header('Cache-Control', 'public, max-age=259200'); // 3 days
        const url = new URL(`${this.config.mediaProxy}/${request.params.url || ''}`);
        for (const [key, value] of Object.entries(request.query)){
            url.searchParams.append(key, value);
        }
        return reply.redirect(url.toString(), 301);
    }
    /**
	 * User-Agent を検証する
	 */ validateUserAgent(request) {
        if (!request.headers['user-agent']) {
            throw new StatusError('User-Agent is required', 400, 'User-Agent is required');
        }
        if (request.headers['user-agent'].toLowerCase().indexOf('misskey/') !== -1) {
            throw new StatusError('Refusing to proxy a request from another proxy', 403, 'Proxy is recursive');
        }
    }
    /**
	 * 画像を処理してストリーム可能な形式に変換する
	 */ async processImage(file, request, reply) {
        const query = request.query;
        const requiresImageConversion = 'emoji' in query || 'avatar' in query || 'static' in query || 'preview' in query || 'badge' in query;
        const isConvertibleImage = isMimeImage(file.mime, 'sharp-convertible-image-with-bmp');
        if (requiresImageConversion && !isConvertibleImage) {
            throw new StatusError('Unexpected mime', 404);
        }
        if ('emoji' in query || 'avatar' in query) {
            return this.processEmojiOrAvatar(file, query);
        }
        if ('static' in query) {
            return this.imageProcessingService.convertSharpToWebpStream(await sharpBmp(file.path, file.mime), 498, 422);
        }
        if ('preview' in query) {
            return this.imageProcessingService.convertSharpToWebpStream(await sharpBmp(file.path, file.mime), 200, 200);
        }
        if ('badge' in query) {
            return this.processBadge(file);
        }
        if (file.mime === 'image/svg+xml') {
            return this.imageProcessingService.convertToWebpStream(file.path, 2048, 2048);
        }
        if (!file.mime.startsWith('image/') || !FILE_TYPE_BROWSERSAFE.includes(file.mime)) {
            throw new StatusError('Rejected type', 403, 'Rejected type');
        }
        return this.createDefaultStream(file, request, reply);
    }
    /**
	 * 絵文字またはアバター用の画像を処理する
	 */ async processEmojiOrAvatar(file, query) {
        const isAnimationConvertibleImage = isMimeImage(file.mime, 'sharp-animation-convertible-image-with-bmp');
        if (!isAnimationConvertibleImage && !('static' in query)) {
            return {
                data: fs.createReadStream(file.path),
                ext: file.ext,
                type: file.mime
            };
        }
        const data = (await sharpBmp(file.path, file.mime, {
            animated: !('static' in query)
        })).resize({
            height: 'emoji' in query ? 128 : 320,
            withoutEnlargement: true
        }).webp(webpDefault);
        return {
            data,
            ext: 'webp',
            type: 'image/webp'
        };
    }
    /**
	 * バッジ用の画像を処理する
	 */ async processBadge(file) {
        const mask = (await sharpBmp(file.path, file.mime)).resize(96, 96, {
            fit: 'contain',
            position: 'centre',
            withoutEnlargement: false
        }).greyscale().normalise().linear(1.75, -128 * 1.75 + 128) // 1.75x contrast
        .flatten({
            background: '#000'
        }).toColorspace('b-w');
        const stats = await mask.clone().stats();
        if (stats.entropy < 0.1) {
            throw new StatusError('Skip to provide badge', 404);
        }
        const data = sharp({
            create: {
                width: 96,
                height: 96,
                channels: 4,
                background: {
                    r: 0,
                    g: 0,
                    b: 0,
                    alpha: 0
                }
            }
        }).pipelineColorspace('b-w').boolean(await mask.png().toBuffer(), 'eor');
        return {
            data: await data.png().toBuffer(),
            ext: 'png',
            type: 'image/png'
        };
    }
    /**
	 * デフォルトのストリームを作成する（Range リクエスト対応）
	 */ createDefaultStream(file, request, reply) {
        if (request.headers.range && 'file' in file && file.file.size > 0) {
            const { stream, start, end, chunksize } = createRangeStream(request.headers.range, file.file.size, file.path);
            reply.header('Content-Range', `bytes ${start}-${end}/${file.file.size}`);
            reply.header('Accept-Ranges', 'bytes');
            reply.header('Content-Length', chunksize);
            reply.code(206);
            return {
                data: stream,
                ext: file.ext,
                type: file.mime
            };
        }
        return {
            data: fs.createReadStream(file.path),
            ext: file.ext,
            type: file.mime
        };
    }
    async getStreamAndTypeFromUrl(url) {
        if (url.startsWith(`${this.config.url}/files/`)) {
            const key = url.replace(`${this.config.url}/files/`, '').split('/').shift();
            if (!key) throw new StatusError('Invalid File Key', 400, 'Invalid File Key');
            return await this.fileResolver.resolveFileByAccessKey(key);
        }
        return await this.fileResolver.downloadAndDetectTypeFromUrl(url);
    }
}

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uL3NyYy9zZXJ2ZXIvZmlsZS9GaWxlU2VydmVyUHJveHlIYW5kbGVyLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgKiBhcyBmcyBmcm9tICdub2RlOmZzJztcbmltcG9ydCBzaGFycCBmcm9tICdzaGFycCc7XG5pbXBvcnQgeyBzaGFycEJtcCB9IGZyb20gJ0BtaXNza2V5LWRldi9zaGFycC1yZWFkLWJtcCc7XG5pbXBvcnQgdHlwZSB7IENvbmZpZyB9IGZyb20gJ0AvY29uZmlnLmpzJztcbmltcG9ydCB7IEZJTEVfVFlQRV9CUk9XU0VSU0FGRSB9IGZyb20gJ0AvY29uc3QuanMnO1xuaW1wb3J0IHsgU3RhdHVzRXJyb3IgfSBmcm9tICdAL21pc2Mvc3RhdHVzLWVycm9yLmpzJztcbmltcG9ydCB7IGNvbnRlbnREaXNwb3NpdGlvbiB9IGZyb20gJ0AvbWlzYy9jb250ZW50LWRpc3Bvc2l0aW9uLmpzJztcbmltcG9ydCB7IGNvcnJlY3RGaWxlbmFtZSB9IGZyb20gJ0AvbWlzYy9jb3JyZWN0LWZpbGVuYW1lLmpzJztcbmltcG9ydCB7IGlzTWltZUltYWdlIH0gZnJvbSAnQC9taXNjL2lzLW1pbWUtaW1hZ2UuanMnO1xuaW1wb3J0IHsgSUltYWdlU3RyZWFtYWJsZSwgSW1hZ2VQcm9jZXNzaW5nU2VydmljZSwgd2VicERlZmF1bHQgfSBmcm9tICdAL2NvcmUvSW1hZ2VQcm9jZXNzaW5nU2VydmljZS5qcyc7XG5pbXBvcnQgeyBjcmVhdGVSYW5nZVN0cmVhbSwgYXR0YWNoU3RyZWFtQ2xlYW51cCwgbmVlZHNDbGVhbnVwIH0gZnJvbSAnLi9GaWxlU2VydmVyVXRpbHMuanMnO1xuaW1wb3J0IHR5cGUgeyBEb3dubG9hZGVkRmlsZVJlc3VsdCwgRmlsZVJlc29sdmVSZXN1bHQsIEZpbGVTZXJ2ZXJGaWxlUmVzb2x2ZXIgfSBmcm9tICcuL0ZpbGVTZXJ2ZXJGaWxlUmVzb2x2ZXIuanMnO1xuaW1wb3J0IHR5cGUgeyBGYXN0aWZ5UmVwbHksIEZhc3RpZnlSZXF1ZXN0IH0gZnJvbSAnZmFzdGlmeSc7XG5cbnR5cGUgUHJveHlTb3VyY2UgPSBEb3dubG9hZGVkRmlsZVJlc3VsdCB8IEZpbGVSZXNvbHZlUmVzdWx0O1xudHlwZSBDbGVhbnVwYWJsZUZpbGUgPSBQcm94eVNvdXJjZSAmIHsgY2xlYW51cDogKCkgPT4gdm9pZCB9O1xudHlwZSBBdmFpbGFibGVGaWxlID0gRXhjbHVkZTxQcm94eVNvdXJjZSwgeyBraW5kOiAnbm90LWZvdW5kJyB8ICd1bmF2YWlsYWJsZScgfT47XG50eXBlIFByb3h5UXVlcnkgPSB7XG5cdGVtb2ppPzogc3RyaW5nO1xuXHRhdmF0YXI/OiBzdHJpbmc7XG5cdHN0YXRpYz86IHN0cmluZztcblx0cHJldmlldz86IHN0cmluZztcblx0YmFkZ2U/OiBzdHJpbmc7XG5cdG9yaWdpbj86IHN0cmluZztcblx0dXJsPzogc3RyaW5nO1xufTtcblxuZXhwb3J0IGNsYXNzIEZpbGVTZXJ2ZXJQcm94eUhhbmRsZXIge1xuXHRjb25zdHJ1Y3Rvcihcblx0XHRwcml2YXRlIGNvbmZpZzogQ29uZmlnLFxuXHRcdHByaXZhdGUgZmlsZVJlc29sdmVyOiBGaWxlU2VydmVyRmlsZVJlc29sdmVyLFxuXHRcdHByaXZhdGUgYXNzZXRzUGF0aDogc3RyaW5nLFxuXHRcdHByaXZhdGUgaW1hZ2VQcm9jZXNzaW5nU2VydmljZTogSW1hZ2VQcm9jZXNzaW5nU2VydmljZSxcblx0KSB7fVxuXG5cdHB1YmxpYyBhc3luYyBoYW5kbGUocmVxdWVzdDogRmFzdGlmeVJlcXVlc3Q8eyBQYXJhbXM6IHsgdXJsOiBzdHJpbmcgfTsgUXVlcnlzdHJpbmc6IFByb3h5UXVlcnkgfT4sIHJlcGx5OiBGYXN0aWZ5UmVwbHkpIHtcblx0XHRjb25zdCB1cmwgPSAndXJsJyBpbiByZXF1ZXN0LnF1ZXJ5ID8gcmVxdWVzdC5xdWVyeS51cmwgOiAnaHR0cHM6Ly8nICsgcmVxdWVzdC5wYXJhbXMudXJsO1xuXG5cdFx0aWYgKHR5cGVvZiB1cmwgIT09ICdzdHJpbmcnKSB7XG5cdFx0XHRyZXBseS5jb2RlKDQwMCk7XG5cdFx0XHRyZXR1cm47XG5cdFx0fVxuXG5cdFx0Ly8g44Ki44OQ44K/44O844Kv44Ot44OD44OX44Gq44Gp44CB44Gp44GG44GX44Gm44KC44Kq44Oq44K444Oz44Gn44GC44KL5b+F6KaB44GM44GC44KL5aC05ZCIXG5cdFx0Y29uc3QgbXVzdE9yaWdpbiA9ICdvcmlnaW4nIGluIHJlcXVlc3QucXVlcnk7XG5cblx0XHRpZiAodGhpcy5jb25maWcuZXh0ZXJuYWxNZWRpYVByb3h5RW5hYmxlZCAmJiAhbXVzdE9yaWdpbikge1xuXHRcdFx0cmV0dXJuIGF3YWl0IHRoaXMucmVkaXJlY3RUb0V4dGVybmFsUHJveHkocmVxdWVzdCwgcmVwbHkpO1xuXHRcdH1cblxuXHRcdHRoaXMudmFsaWRhdGVVc2VyQWdlbnQocmVxdWVzdCk7XG5cblx0XHQvLyBDcmVhdGUgdGVtcCBmaWxlXG5cdFx0Y29uc3QgZmlsZSA9IGF3YWl0IHRoaXMuZ2V0U3RyZWFtQW5kVHlwZUZyb21VcmwodXJsKTtcblx0XHRpZiAoZmlsZS5raW5kID09PSAnbm90LWZvdW5kJykge1xuXHRcdFx0cmVwbHkuY29kZSg0MDQpO1xuXHRcdFx0cmVwbHkuaGVhZGVyKCdDYWNoZS1Db250cm9sJywgJ21heC1hZ2U9ODY0MDAnKTtcblx0XHRcdHJldHVybiByZXBseS5zZW5kRmlsZSgnL2R1bW15LnBuZycsIHRoaXMuYXNzZXRzUGF0aCk7XG5cdFx0fVxuXG5cdFx0aWYgKGZpbGUua2luZCA9PT0gJ3VuYXZhaWxhYmxlJykge1xuXHRcdFx0cmVwbHkuY29kZSgyMDQpO1xuXHRcdFx0cmVwbHkuaGVhZGVyKCdDYWNoZS1Db250cm9sJywgJ21heC1hZ2U9ODY0MDAnKTtcblx0XHRcdHJldHVybjtcblx0XHR9XG5cblx0XHR0cnkge1xuXHRcdFx0Y29uc3QgaW1hZ2UgPSBhd2FpdCB0aGlzLnByb2Nlc3NJbWFnZShmaWxlLCByZXF1ZXN0LCByZXBseSk7XG5cblx0XHRcdGlmIChuZWVkc0NsZWFudXAoZmlsZSkpIHtcblx0XHRcdFx0YXR0YWNoU3RyZWFtQ2xlYW51cChpbWFnZS5kYXRhLCBmaWxlLmNsZWFudXApO1xuXHRcdFx0fVxuXG5cdFx0XHRyZXBseS5oZWFkZXIoJ0NvbnRlbnQtVHlwZScsIGltYWdlLnR5cGUpO1xuXHRcdFx0cmVwbHkuaGVhZGVyKCdDYWNoZS1Db250cm9sJywgJ21heC1hZ2U9MzE1MzYwMDAsIGltbXV0YWJsZScpO1xuXHRcdFx0cmVwbHkuaGVhZGVyKCdDb250ZW50LURpc3Bvc2l0aW9uJyxcblx0XHRcdFx0Y29udGVudERpc3Bvc2l0aW9uKFxuXHRcdFx0XHRcdCdpbmxpbmUnLFxuXHRcdFx0XHRcdGNvcnJlY3RGaWxlbmFtZShmaWxlLmZpbGVuYW1lLCBpbWFnZS5leHQpLFxuXHRcdFx0XHQpLFxuXHRcdFx0KTtcblx0XHRcdHJldHVybiBpbWFnZS5kYXRhO1xuXHRcdH0gY2F0Y2ggKGUpIHtcblx0XHRcdGlmIChuZWVkc0NsZWFudXAoZmlsZSkpIGZpbGUuY2xlYW51cCgpO1xuXHRcdFx0dGhyb3cgZTtcblx0XHR9XG5cdH1cblxuXHQvKipcblx0ICog5aSW6YOo44Oh44OH44Kj44Ki44OX44Ot44Kt44K344Gr44Oq44OA44Kk44Os44Kv44OI44GZ44KLXG5cdCAqL1xuXHRwcml2YXRlIGFzeW5jIHJlZGlyZWN0VG9FeHRlcm5hbFByb3h5KFxuXHRcdHJlcXVlc3Q6IEZhc3RpZnlSZXF1ZXN0PHsgUGFyYW1zOiB7IHVybDogc3RyaW5nIH07IFF1ZXJ5c3RyaW5nOiBQcm94eVF1ZXJ5IH0+LFxuXHRcdHJlcGx5OiBGYXN0aWZ5UmVwbHksXG5cdCkge1xuXHRcdHJlcGx5LmhlYWRlcignQ2FjaGUtQ29udHJvbCcsICdwdWJsaWMsIG1heC1hZ2U9MjU5MjAwJyk7IC8vIDMgZGF5c1xuXG5cdFx0Y29uc3QgdXJsID0gbmV3IFVSTChgJHt0aGlzLmNvbmZpZy5tZWRpYVByb3h5fS8ke3JlcXVlc3QucGFyYW1zLnVybCB8fCAnJ31gKTtcblxuXHRcdGZvciAoY29uc3QgW2tleSwgdmFsdWVdIG9mIE9iamVjdC5lbnRyaWVzKHJlcXVlc3QucXVlcnkpKSB7XG5cdFx0XHR1cmwuc2VhcmNoUGFyYW1zLmFwcGVuZChrZXksIHZhbHVlKTtcblx0XHR9XG5cblx0XHRyZXR1cm4gcmVwbHkucmVkaXJlY3QodXJsLnRvU3RyaW5nKCksIDMwMSk7XG5cdH1cblxuXHQvKipcblx0ICogVXNlci1BZ2VudCDjgpLmpJzoqLzjgZnjgotcblx0ICovXG5cdHByaXZhdGUgdmFsaWRhdGVVc2VyQWdlbnQocmVxdWVzdDogRmFzdGlmeVJlcXVlc3QpOiB2b2lkIHtcblx0XHRpZiAoIXJlcXVlc3QuaGVhZGVyc1sndXNlci1hZ2VudCddKSB7XG5cdFx0XHR0aHJvdyBuZXcgU3RhdHVzRXJyb3IoJ1VzZXItQWdlbnQgaXMgcmVxdWlyZWQnLCA0MDAsICdVc2VyLUFnZW50IGlzIHJlcXVpcmVkJyk7XG5cdFx0fVxuXHRcdGlmIChyZXF1ZXN0LmhlYWRlcnNbJ3VzZXItYWdlbnQnXS50b0xvd2VyQ2FzZSgpLmluZGV4T2YoJ21pc3NrZXkvJykgIT09IC0xKSB7XG5cdFx0XHR0aHJvdyBuZXcgU3RhdHVzRXJyb3IoJ1JlZnVzaW5nIHRvIHByb3h5IGEgcmVxdWVzdCBmcm9tIGFub3RoZXIgcHJveHknLCA0MDMsICdQcm94eSBpcyByZWN1cnNpdmUnKTtcblx0XHR9XG5cdH1cblxuXHQvKipcblx0ICog55S75YOP44KS5Yem55CG44GX44Gm44K544OI44Oq44O844Og5Y+v6IO944Gq5b2i5byP44Gr5aSJ5o+b44GZ44KLXG5cdCAqL1xuXHRwcml2YXRlIGFzeW5jIHByb2Nlc3NJbWFnZShcblx0XHRmaWxlOiBBdmFpbGFibGVGaWxlLFxuXHRcdHJlcXVlc3Q6IEZhc3RpZnlSZXF1ZXN0PHsgUGFyYW1zOiB7IHVybDogc3RyaW5nIH07IFF1ZXJ5c3RyaW5nOiBQcm94eVF1ZXJ5IH0+LFxuXHRcdHJlcGx5OiBGYXN0aWZ5UmVwbHksXG5cdCk6IFByb21pc2U8SUltYWdlU3RyZWFtYWJsZT4ge1xuXHRcdGNvbnN0IHF1ZXJ5ID0gcmVxdWVzdC5xdWVyeTtcblxuXHRcdGNvbnN0IHJlcXVpcmVzSW1hZ2VDb252ZXJzaW9uID0gJ2Vtb2ppJyBpbiBxdWVyeSB8fCAnYXZhdGFyJyBpbiBxdWVyeSB8fCAnc3RhdGljJyBpbiBxdWVyeSB8fCAncHJldmlldycgaW4gcXVlcnkgfHwgJ2JhZGdlJyBpbiBxdWVyeTtcblx0XHRjb25zdCBpc0NvbnZlcnRpYmxlSW1hZ2UgPSBpc01pbWVJbWFnZShmaWxlLm1pbWUsICdzaGFycC1jb252ZXJ0aWJsZS1pbWFnZS13aXRoLWJtcCcpO1xuXHRcdGlmIChyZXF1aXJlc0ltYWdlQ29udmVyc2lvbiAmJiAhaXNDb252ZXJ0aWJsZUltYWdlKSB7XG5cdFx0XHR0aHJvdyBuZXcgU3RhdHVzRXJyb3IoJ1VuZXhwZWN0ZWQgbWltZScsIDQwNCk7XG5cdFx0fVxuXG5cdFx0aWYgKCdlbW9qaScgaW4gcXVlcnkgfHwgJ2F2YXRhcicgaW4gcXVlcnkpIHtcblx0XHRcdHJldHVybiB0aGlzLnByb2Nlc3NFbW9qaU9yQXZhdGFyKGZpbGUsIHF1ZXJ5KTtcblx0XHR9XG5cblx0XHRpZiAoJ3N0YXRpYycgaW4gcXVlcnkpIHtcblx0XHRcdHJldHVybiB0aGlzLmltYWdlUHJvY2Vzc2luZ1NlcnZpY2UuY29udmVydFNoYXJwVG9XZWJwU3RyZWFtKGF3YWl0IHNoYXJwQm1wKGZpbGUucGF0aCwgZmlsZS5taW1lKSwgNDk4LCA0MjIpO1xuXHRcdH1cblxuXHRcdGlmICgncHJldmlldycgaW4gcXVlcnkpIHtcblx0XHRcdHJldHVybiB0aGlzLmltYWdlUHJvY2Vzc2luZ1NlcnZpY2UuY29udmVydFNoYXJwVG9XZWJwU3RyZWFtKGF3YWl0IHNoYXJwQm1wKGZpbGUucGF0aCwgZmlsZS5taW1lKSwgMjAwLCAyMDApO1xuXHRcdH1cblxuXHRcdGlmICgnYmFkZ2UnIGluIHF1ZXJ5KSB7XG5cdFx0XHRyZXR1cm4gdGhpcy5wcm9jZXNzQmFkZ2UoZmlsZSk7XG5cdFx0fVxuXG5cdFx0aWYgKGZpbGUubWltZSA9PT0gJ2ltYWdlL3N2Zyt4bWwnKSB7XG5cdFx0XHRyZXR1cm4gdGhpcy5pbWFnZVByb2Nlc3NpbmdTZXJ2aWNlLmNvbnZlcnRUb1dlYnBTdHJlYW0oZmlsZS5wYXRoLCAyMDQ4LCAyMDQ4KTtcblx0XHR9XG5cblx0XHRpZiAoIWZpbGUubWltZS5zdGFydHNXaXRoKCdpbWFnZS8nKSB8fCAhRklMRV9UWVBFX0JST1dTRVJTQUZFLmluY2x1ZGVzKGZpbGUubWltZSkpIHtcblx0XHRcdHRocm93IG5ldyBTdGF0dXNFcnJvcignUmVqZWN0ZWQgdHlwZScsIDQwMywgJ1JlamVjdGVkIHR5cGUnKTtcblx0XHR9XG5cblx0XHRyZXR1cm4gdGhpcy5jcmVhdGVEZWZhdWx0U3RyZWFtKGZpbGUsIHJlcXVlc3QsIHJlcGx5KTtcblx0fVxuXG5cdC8qKlxuXHQgKiDntbXmloflrZfjgb7jgZ/jga/jgqLjg5Djgr/jg7znlKjjga7nlLvlg4/jgpLlh6bnkIbjgZnjgotcblx0ICovXG5cdHByaXZhdGUgYXN5bmMgcHJvY2Vzc0Vtb2ppT3JBdmF0YXIoXG5cdFx0ZmlsZTogQXZhaWxhYmxlRmlsZSxcblx0XHRxdWVyeTogUGljazxQcm94eVF1ZXJ5LCAnZW1vamknIHwgJ2F2YXRhcicgfCAnc3RhdGljJz4sXG5cdCk6IFByb21pc2U8SUltYWdlU3RyZWFtYWJsZT4ge1xuXHRcdGNvbnN0IGlzQW5pbWF0aW9uQ29udmVydGlibGVJbWFnZSA9IGlzTWltZUltYWdlKGZpbGUubWltZSwgJ3NoYXJwLWFuaW1hdGlvbi1jb252ZXJ0aWJsZS1pbWFnZS13aXRoLWJtcCcpO1xuXHRcdGlmICghaXNBbmltYXRpb25Db252ZXJ0aWJsZUltYWdlICYmICEoJ3N0YXRpYycgaW4gcXVlcnkpKSB7XG5cdFx0XHRyZXR1cm4ge1xuXHRcdFx0XHRkYXRhOiBmcy5jcmVhdGVSZWFkU3RyZWFtKGZpbGUucGF0aCksXG5cdFx0XHRcdGV4dDogZmlsZS5leHQsXG5cdFx0XHRcdHR5cGU6IGZpbGUubWltZSxcblx0XHRcdH07XG5cdFx0fVxuXG5cdFx0Y29uc3QgZGF0YSA9IChhd2FpdCBzaGFycEJtcChmaWxlLnBhdGgsIGZpbGUubWltZSwgeyBhbmltYXRlZDogISgnc3RhdGljJyBpbiBxdWVyeSkgfSkpXG5cdFx0XHQucmVzaXplKHtcblx0XHRcdFx0aGVpZ2h0OiAnZW1vamknIGluIHF1ZXJ5ID8gMTI4IDogMzIwLFxuXHRcdFx0XHR3aXRob3V0RW5sYXJnZW1lbnQ6IHRydWUsXG5cdFx0XHR9KVxuXHRcdFx0LndlYnAod2VicERlZmF1bHQpO1xuXG5cdFx0cmV0dXJuIHtcblx0XHRcdGRhdGEsXG5cdFx0XHRleHQ6ICd3ZWJwJyxcblx0XHRcdHR5cGU6ICdpbWFnZS93ZWJwJyxcblx0XHR9O1xuXHR9XG5cblx0LyoqXG5cdCAqIOODkOODg+OCuOeUqOOBrueUu+WDj+OCkuWHpueQhuOBmeOCi1xuXHQgKi9cblx0cHJpdmF0ZSBhc3luYyBwcm9jZXNzQmFkZ2UoZmlsZTogQXZhaWxhYmxlRmlsZSk6IFByb21pc2U8SUltYWdlU3RyZWFtYWJsZT4ge1xuXHRcdGNvbnN0IG1hc2sgPSAoYXdhaXQgc2hhcnBCbXAoZmlsZS5wYXRoLCBmaWxlLm1pbWUpKVxuXHRcdFx0LnJlc2l6ZSg5NiwgOTYsIHtcblx0XHRcdFx0Zml0OiAnY29udGFpbicsXG5cdFx0XHRcdHBvc2l0aW9uOiAnY2VudHJlJyxcblx0XHRcdFx0d2l0aG91dEVubGFyZ2VtZW50OiBmYWxzZSxcblx0XHRcdH0pXG5cdFx0XHQuZ3JleXNjYWxlKClcblx0XHRcdC5ub3JtYWxpc2UoKVxuXHRcdFx0LmxpbmVhcigxLjc1LCAtKDEyOCAqIDEuNzUpICsgMTI4KSAvLyAxLjc1eCBjb250cmFzdFxuXHRcdFx0LmZsYXR0ZW4oeyBiYWNrZ3JvdW5kOiAnIzAwMCcgfSlcblx0XHRcdC50b0NvbG9yc3BhY2UoJ2ItdycpO1xuXG5cdFx0Y29uc3Qgc3RhdHMgPSBhd2FpdCBtYXNrLmNsb25lKCkuc3RhdHMoKTtcblxuXHRcdGlmIChzdGF0cy5lbnRyb3B5IDwgMC4xKSB7XG5cdFx0XHR0aHJvdyBuZXcgU3RhdHVzRXJyb3IoJ1NraXAgdG8gcHJvdmlkZSBiYWRnZScsIDQwNCk7XG5cdFx0fVxuXG5cdFx0Y29uc3QgZGF0YSA9IHNoYXJwKHtcblx0XHRcdGNyZWF0ZTogeyB3aWR0aDogOTYsIGhlaWdodDogOTYsIGNoYW5uZWxzOiA0LCBiYWNrZ3JvdW5kOiB7IHI6IDAsIGc6IDAsIGI6IDAsIGFscGhhOiAwIH0gfSxcblx0XHR9KVxuXHRcdFx0LnBpcGVsaW5lQ29sb3JzcGFjZSgnYi13Jylcblx0XHRcdC5ib29sZWFuKGF3YWl0IG1hc2sucG5nKCkudG9CdWZmZXIoKSwgJ2VvcicpO1xuXG5cdFx0cmV0dXJuIHtcblx0XHRcdGRhdGE6IGF3YWl0IGRhdGEucG5nKCkudG9CdWZmZXIoKSxcblx0XHRcdGV4dDogJ3BuZycsXG5cdFx0XHR0eXBlOiAnaW1hZ2UvcG5nJyxcblx0XHR9O1xuXHR9XG5cblx0LyoqXG5cdCAqIOODh+ODleOCqeODq+ODiOOBruOCueODiOODquODvOODoOOCkuS9nOaIkOOBmeOCi++8iFJhbmdlIOODquOCr+OCqOOCueODiOWvvuW/nO+8iVxuXHQgKi9cblx0cHJpdmF0ZSBjcmVhdGVEZWZhdWx0U3RyZWFtKFxuXHRcdGZpbGU6IEF2YWlsYWJsZUZpbGUsXG5cdFx0cmVxdWVzdDogRmFzdGlmeVJlcXVlc3QsXG5cdFx0cmVwbHk6IEZhc3RpZnlSZXBseSxcblx0KTogSUltYWdlU3RyZWFtYWJsZSB7XG5cdFx0aWYgKHJlcXVlc3QuaGVhZGVycy5yYW5nZSAmJiAnZmlsZScgaW4gZmlsZSAmJiBmaWxlLmZpbGUuc2l6ZSA+IDApIHtcblx0XHRcdGNvbnN0IHsgc3RyZWFtLCBzdGFydCwgZW5kLCBjaHVua3NpemUgfSA9IGNyZWF0ZVJhbmdlU3RyZWFtKHJlcXVlc3QuaGVhZGVycy5yYW5nZSBhcyBzdHJpbmcsIGZpbGUuZmlsZS5zaXplLCBmaWxlLnBhdGgpO1xuXG5cdFx0XHRyZXBseS5oZWFkZXIoJ0NvbnRlbnQtUmFuZ2UnLCBgYnl0ZXMgJHtzdGFydH0tJHtlbmR9LyR7ZmlsZS5maWxlLnNpemV9YCk7XG5cdFx0XHRyZXBseS5oZWFkZXIoJ0FjY2VwdC1SYW5nZXMnLCAnYnl0ZXMnKTtcblx0XHRcdHJlcGx5LmhlYWRlcignQ29udGVudC1MZW5ndGgnLCBjaHVua3NpemUpO1xuXHRcdFx0cmVwbHkuY29kZSgyMDYpO1xuXG5cdFx0XHRyZXR1cm4ge1xuXHRcdFx0XHRkYXRhOiBzdHJlYW0sXG5cdFx0XHRcdGV4dDogZmlsZS5leHQsXG5cdFx0XHRcdHR5cGU6IGZpbGUubWltZSxcblx0XHRcdH07XG5cdFx0fVxuXG5cdFx0cmV0dXJuIHtcblx0XHRcdGRhdGE6IGZzLmNyZWF0ZVJlYWRTdHJlYW0oZmlsZS5wYXRoKSxcblx0XHRcdGV4dDogZmlsZS5leHQsXG5cdFx0XHR0eXBlOiBmaWxlLm1pbWUsXG5cdFx0fTtcblx0fVxuXG5cdHByaXZhdGUgYXN5bmMgZ2V0U3RyZWFtQW5kVHlwZUZyb21VcmwodXJsOiBzdHJpbmcpOiBQcm9taXNlPFByb3h5U291cmNlPiB7XG5cdFx0aWYgKHVybC5zdGFydHNXaXRoKGAke3RoaXMuY29uZmlnLnVybH0vZmlsZXMvYCkpIHtcblx0XHRcdGNvbnN0IGtleSA9IHVybC5yZXBsYWNlKGAke3RoaXMuY29uZmlnLnVybH0vZmlsZXMvYCwgJycpLnNwbGl0KCcvJykuc2hpZnQoKTtcblx0XHRcdGlmICgha2V5KSB0aHJvdyBuZXcgU3RhdHVzRXJyb3IoJ0ludmFsaWQgRmlsZSBLZXknLCA0MDAsICdJbnZhbGlkIEZpbGUgS2V5Jyk7XG5cblx0XHRcdHJldHVybiBhd2FpdCB0aGlzLmZpbGVSZXNvbHZlci5yZXNvbHZlRmlsZUJ5QWNjZXNzS2V5KGtleSk7XG5cdFx0fVxuXG5cdFx0cmV0dXJuIGF3YWl0IHRoaXMuZmlsZVJlc29sdmVyLmRvd25sb2FkQW5kRGV0ZWN0VHlwZUZyb21VcmwodXJsKTtcblx0fVxufVxuIl0sIm5hbWVzIjpbImZzIiwic2hhcnAiLCJzaGFycEJtcCIsIkZJTEVfVFlQRV9CUk9XU0VSU0FGRSIsIlN0YXR1c0Vycm9yIiwiY29udGVudERpc3Bvc2l0aW9uIiwiY29ycmVjdEZpbGVuYW1lIiwiaXNNaW1lSW1hZ2UiLCJ3ZWJwRGVmYXVsdCIsImNyZWF0ZVJhbmdlU3RyZWFtIiwiYXR0YWNoU3RyZWFtQ2xlYW51cCIsIm5lZWRzQ2xlYW51cCIsIkZpbGVTZXJ2ZXJQcm94eUhhbmRsZXIiLCJjb25maWciLCJmaWxlUmVzb2x2ZXIiLCJhc3NldHNQYXRoIiwiaW1hZ2VQcm9jZXNzaW5nU2VydmljZSIsImhhbmRsZSIsInJlcXVlc3QiLCJyZXBseSIsInVybCIsInF1ZXJ5IiwicGFyYW1zIiwiY29kZSIsIm11c3RPcmlnaW4iLCJleHRlcm5hbE1lZGlhUHJveHlFbmFibGVkIiwicmVkaXJlY3RUb0V4dGVybmFsUHJveHkiLCJ2YWxpZGF0ZVVzZXJBZ2VudCIsImZpbGUiLCJnZXRTdHJlYW1BbmRUeXBlRnJvbVVybCIsImtpbmQiLCJoZWFkZXIiLCJzZW5kRmlsZSIsImltYWdlIiwicHJvY2Vzc0ltYWdlIiwiZGF0YSIsImNsZWFudXAiLCJ0eXBlIiwiZmlsZW5hbWUiLCJleHQiLCJlIiwiVVJMIiwibWVkaWFQcm94eSIsImtleSIsInZhbHVlIiwiT2JqZWN0IiwiZW50cmllcyIsInNlYXJjaFBhcmFtcyIsImFwcGVuZCIsInJlZGlyZWN0IiwidG9TdHJpbmciLCJoZWFkZXJzIiwidG9Mb3dlckNhc2UiLCJpbmRleE9mIiwicmVxdWlyZXNJbWFnZUNvbnZlcnNpb24iLCJpc0NvbnZlcnRpYmxlSW1hZ2UiLCJtaW1lIiwicHJvY2Vzc0Vtb2ppT3JBdmF0YXIiLCJjb252ZXJ0U2hhcnBUb1dlYnBTdHJlYW0iLCJwYXRoIiwicHJvY2Vzc0JhZGdlIiwiY29udmVydFRvV2VicFN0cmVhbSIsInN0YXJ0c1dpdGgiLCJpbmNsdWRlcyIsImNyZWF0ZURlZmF1bHRTdHJlYW0iLCJpc0FuaW1hdGlvbkNvbnZlcnRpYmxlSW1hZ2UiLCJjcmVhdGVSZWFkU3RyZWFtIiwiYW5pbWF0ZWQiLCJyZXNpemUiLCJoZWlnaHQiLCJ3aXRob3V0RW5sYXJnZW1lbnQiLCJ3ZWJwIiwibWFzayIsImZpdCIsInBvc2l0aW9uIiwiZ3JleXNjYWxlIiwibm9ybWFsaXNlIiwibGluZWFyIiwiZmxhdHRlbiIsImJhY2tncm91bmQiLCJ0b0NvbG9yc3BhY2UiLCJzdGF0cyIsImNsb25lIiwiZW50cm9weSIsImNyZWF0ZSIsIndpZHRoIiwiY2hhbm5lbHMiLCJyIiwiZyIsImIiLCJhbHBoYSIsInBpcGVsaW5lQ29sb3JzcGFjZSIsImJvb2xlYW4iLCJwbmciLCJ0b0J1ZmZlciIsInJhbmdlIiwic2l6ZSIsInN0cmVhbSIsInN0YXJ0IiwiZW5kIiwiY2h1bmtzaXplIiwicmVwbGFjZSIsInNwbGl0Iiwic2hpZnQiLCJyZXNvbHZlRmlsZUJ5QWNjZXNzS2V5IiwiZG93bmxvYWRBbmREZXRlY3RUeXBlRnJvbVVybCJdLCJtYXBwaW5ncyI6IkFBQUE7OztDQUdDLEdBRUQsWUFBWUEsUUFBUSxVQUFVO0FBQzlCLE9BQU9DLFdBQVcsUUFBUTtBQUMxQixTQUFTQyxRQUFRLFFBQVEsOEJBQThCO0FBRXZELFNBQVNDLHFCQUFxQixRQUFRLGlCQUFhO0FBQ25ELFNBQVNDLFdBQVcsUUFBUSw2QkFBeUI7QUFDckQsU0FBU0Msa0JBQWtCLFFBQVEsb0NBQWdDO0FBQ25FLFNBQVNDLGVBQWUsUUFBUSxpQ0FBNkI7QUFDN0QsU0FBU0MsV0FBVyxRQUFRLDhCQUEwQjtBQUN0RCxTQUFtREMsV0FBVyxRQUFRLHVDQUFtQztBQUN6RyxTQUFTQyxpQkFBaUIsRUFBRUMsbUJBQW1CLEVBQUVDLFlBQVksUUFBUSx1QkFBdUI7QUFpQjVGLE9BQU8sTUFBTUM7Ozs7O0lBQ1osWUFDQyxBQUFRQyxNQUFjLEVBQ3RCLEFBQVFDLFlBQW9DLEVBQzVDLEFBQVFDLFVBQWtCLEVBQzFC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