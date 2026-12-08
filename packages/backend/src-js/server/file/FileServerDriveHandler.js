/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */ import rename from "rename";
import { contentDisposition } from "../../misc/content-disposition.js";
import { correctFilename } from "../../misc/correct-filename.js";
import { isMimeImage } from "../../misc/is-mime-image.js";
import { attachStreamCleanup, handleRangeRequest, setFileResponseHeaders, getSafeContentType } from "./FileServerUtils.js";
export class FileServerDriveHandler {
    config;
    fileResolver;
    assetsPath;
    videoProcessingService;
    constructor(config, fileResolver, assetsPath, videoProcessingService){
        this.config = config;
        this.fileResolver = fileResolver;
        this.assetsPath = assetsPath;
        this.videoProcessingService = videoProcessingService;
    }
    async handle(request, reply) {
        const key = request.params.key;
        const file = await this.fileResolver.resolveFileByAccessKey(key);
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
            if (file.kind === 'remote') {
                let image = null;
                if (file.fileRole === 'thumbnail') {
                    if (isMimeImage(file.mime, 'sharp-convertible-image-with-bmp')) {
                        reply.header('Cache-Control', 'max-age=31536000, immutable');
                        const url = new URL(`${this.config.mediaProxy}/static.webp`);
                        url.searchParams.set('url', file.url);
                        url.searchParams.set('static', '1');
                        file.cleanup();
                        return await reply.redirect(url.toString(), 301);
                    } else if (file.mime.startsWith('video/')) {
                        const externalThumbnail = this.videoProcessingService.getExternalVideoThumbnailUrl(file.url);
                        if (externalThumbnail) {
                            file.cleanup();
                            return await reply.redirect(externalThumbnail, 301);
                        }
                        image = await this.videoProcessingService.generateVideoThumbnail(file.path);
                    }
                }
                if (file.fileRole === 'webpublic') {
                    if ([
                        'image/svg+xml'
                    ].includes(file.mime)) {
                        reply.header('Cache-Control', 'max-age=31536000, immutable');
                        const url = new URL(`${this.config.mediaProxy}/svg.webp`);
                        url.searchParams.set('url', file.url);
                        file.cleanup();
                        return await reply.redirect(url.toString(), 301);
                    }
                }
                image ??= {
                    data: handleRangeRequest(reply, request.headers.range, file.file.size, file.path),
                    ext: file.ext,
                    type: file.mime
                };
                attachStreamCleanup(image.data, file.cleanup);
                reply.header('Content-Type', getSafeContentType(image.type));
                reply.header('Content-Length', file.file.size);
                reply.header('Cache-Control', 'max-age=31536000, immutable');
                reply.header('Content-Disposition', contentDisposition('inline', correctFilename(file.filename, image.ext)));
                return image.data;
            }
            if (file.fileRole !== 'original') {
                const filename = rename(file.filename, {
                    suffix: file.fileRole === 'thumbnail' ? '-thumb' : '-web',
                    extname: file.ext ? `.${file.ext}` : '.unknown'
                }).toString();
                setFileResponseHeaders(reply, {
                    mime: file.mime,
                    filename
                });
                return handleRangeRequest(reply, request.headers.range, file.file.size, file.path);
            } else {
                setFileResponseHeaders(reply, {
                    mime: file.file.type,
                    filename: file.filename,
                    size: file.file.size
                });
                return handleRangeRequest(reply, request.headers.range, file.file.size, file.path);
            }
        } catch (e) {
            if (file.kind === 'remote') file.cleanup();
            throw e;
        }
    }
}

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uL3NyYy9zZXJ2ZXIvZmlsZS9GaWxlU2VydmVyRHJpdmVIYW5kbGVyLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgKiBhcyBmcyBmcm9tICdub2RlOmZzJztcbmltcG9ydCByZW5hbWUgZnJvbSAncmVuYW1lJztcbmltcG9ydCB0eXBlIHsgQ29uZmlnIH0gZnJvbSAnQC9jb25maWcuanMnO1xuaW1wb3J0IHR5cGUgeyBJSW1hZ2VTdHJlYW1hYmxlIH0gZnJvbSAnQC9jb3JlL0ltYWdlUHJvY2Vzc2luZ1NlcnZpY2UuanMnO1xuaW1wb3J0IHsgY29udGVudERpc3Bvc2l0aW9uIH0gZnJvbSAnQC9taXNjL2NvbnRlbnQtZGlzcG9zaXRpb24uanMnO1xuaW1wb3J0IHsgY29ycmVjdEZpbGVuYW1lIH0gZnJvbSAnQC9taXNjL2NvcnJlY3QtZmlsZW5hbWUuanMnO1xuaW1wb3J0IHsgaXNNaW1lSW1hZ2UgfSBmcm9tICdAL21pc2MvaXMtbWltZS1pbWFnZS5qcyc7XG5pbXBvcnQgeyBWaWRlb1Byb2Nlc3NpbmdTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL1ZpZGVvUHJvY2Vzc2luZ1NlcnZpY2UuanMnO1xuaW1wb3J0IHsgYXR0YWNoU3RyZWFtQ2xlYW51cCwgaGFuZGxlUmFuZ2VSZXF1ZXN0LCBzZXRGaWxlUmVzcG9uc2VIZWFkZXJzLCBnZXRTYWZlQ29udGVudFR5cGUsIG5lZWRzQ2xlYW51cCB9IGZyb20gJy4vRmlsZVNlcnZlclV0aWxzLmpzJztcbmltcG9ydCB0eXBlIHsgRmlsZVNlcnZlckZpbGVSZXNvbHZlciB9IGZyb20gJy4vRmlsZVNlcnZlckZpbGVSZXNvbHZlci5qcyc7XG5pbXBvcnQgdHlwZSB7IEZhc3RpZnlSZXBseSwgRmFzdGlmeVJlcXVlc3QgfSBmcm9tICdmYXN0aWZ5JztcblxuZXhwb3J0IGNsYXNzIEZpbGVTZXJ2ZXJEcml2ZUhhbmRsZXIge1xuXHRjb25zdHJ1Y3Rvcihcblx0XHRwcml2YXRlIGNvbmZpZzogQ29uZmlnLFxuXHRcdHByaXZhdGUgZmlsZVJlc29sdmVyOiBGaWxlU2VydmVyRmlsZVJlc29sdmVyLFxuXHRcdHByaXZhdGUgYXNzZXRzUGF0aDogc3RyaW5nLFxuXHRcdHByaXZhdGUgdmlkZW9Qcm9jZXNzaW5nU2VydmljZTogVmlkZW9Qcm9jZXNzaW5nU2VydmljZSxcblx0KSB7fVxuXG5cdHB1YmxpYyBhc3luYyBoYW5kbGUocmVxdWVzdDogRmFzdGlmeVJlcXVlc3Q8eyBQYXJhbXM6IHsga2V5OiBzdHJpbmcgfSB9PiwgcmVwbHk6IEZhc3RpZnlSZXBseSkge1xuXHRcdGNvbnN0IGtleSA9IHJlcXVlc3QucGFyYW1zLmtleTtcblx0XHRjb25zdCBmaWxlID0gYXdhaXQgdGhpcy5maWxlUmVzb2x2ZXIucmVzb2x2ZUZpbGVCeUFjY2Vzc0tleShrZXkpO1xuXG5cdFx0aWYgKGZpbGUua2luZCA9PT0gJ25vdC1mb3VuZCcpIHtcblx0XHRcdHJlcGx5LmNvZGUoNDA0KTtcblx0XHRcdHJlcGx5LmhlYWRlcignQ2FjaGUtQ29udHJvbCcsICdtYXgtYWdlPTg2NDAwJyk7XG5cdFx0XHRyZXR1cm4gcmVwbHkuc2VuZEZpbGUoJy9kdW1teS5wbmcnLCB0aGlzLmFzc2V0c1BhdGgpO1xuXHRcdH1cblxuXHRcdGlmIChmaWxlLmtpbmQgPT09ICd1bmF2YWlsYWJsZScpIHtcblx0XHRcdHJlcGx5LmNvZGUoMjA0KTtcblx0XHRcdHJlcGx5LmhlYWRlcignQ2FjaGUtQ29udHJvbCcsICdtYXgtYWdlPTg2NDAwJyk7XG5cdFx0XHRyZXR1cm47XG5cdFx0fVxuXG5cdFx0dHJ5IHtcblx0XHRcdGlmIChmaWxlLmtpbmQgPT09ICdyZW1vdGUnKSB7XG5cdFx0XHRcdGxldCBpbWFnZTogSUltYWdlU3RyZWFtYWJsZSB8IG51bGwgPSBudWxsO1xuXG5cdFx0XHRcdGlmIChmaWxlLmZpbGVSb2xlID09PSAndGh1bWJuYWlsJykge1xuXHRcdFx0XHRcdGlmIChpc01pbWVJbWFnZShmaWxlLm1pbWUsICdzaGFycC1jb252ZXJ0aWJsZS1pbWFnZS13aXRoLWJtcCcpKSB7XG5cdFx0XHRcdFx0XHRyZXBseS5oZWFkZXIoJ0NhY2hlLUNvbnRyb2wnLCAnbWF4LWFnZT0zMTUzNjAwMCwgaW1tdXRhYmxlJyk7XG5cblx0XHRcdFx0XHRcdGNvbnN0IHVybCA9IG5ldyBVUkwoYCR7dGhpcy5jb25maWcubWVkaWFQcm94eX0vc3RhdGljLndlYnBgKTtcblx0XHRcdFx0XHRcdHVybC5zZWFyY2hQYXJhbXMuc2V0KCd1cmwnLCBmaWxlLnVybCk7XG5cdFx0XHRcdFx0XHR1cmwuc2VhcmNoUGFyYW1zLnNldCgnc3RhdGljJywgJzEnKTtcblxuXHRcdFx0XHRcdFx0ZmlsZS5jbGVhbnVwKCk7XG5cdFx0XHRcdFx0XHRyZXR1cm4gYXdhaXQgcmVwbHkucmVkaXJlY3QodXJsLnRvU3RyaW5nKCksIDMwMSk7XG5cdFx0XHRcdFx0fSBlbHNlIGlmIChmaWxlLm1pbWUuc3RhcnRzV2l0aCgndmlkZW8vJykpIHtcblx0XHRcdFx0XHRcdGNvbnN0IGV4dGVybmFsVGh1bWJuYWlsID0gdGhpcy52aWRlb1Byb2Nlc3NpbmdTZXJ2aWNlLmdldEV4dGVybmFsVmlkZW9UaHVtYm5haWxVcmwoZmlsZS51cmwpO1xuXHRcdFx0XHRcdFx0aWYgKGV4dGVybmFsVGh1bWJuYWlsKSB7XG5cdFx0XHRcdFx0XHRcdGZpbGUuY2xlYW51cCgpO1xuXHRcdFx0XHRcdFx0XHRyZXR1cm4gYXdhaXQgcmVwbHkucmVkaXJlY3QoZXh0ZXJuYWxUaHVtYm5haWwsIDMwMSk7XG5cdFx0XHRcdFx0XHR9XG5cblx0XHRcdFx0XHRcdGltYWdlID0gYXdhaXQgdGhpcy52aWRlb1Byb2Nlc3NpbmdTZXJ2aWNlLmdlbmVyYXRlVmlkZW9UaHVtYm5haWwoZmlsZS5wYXRoKTtcblx0XHRcdFx0XHR9XG5cdFx0XHRcdH1cblxuXHRcdFx0XHRpZiAoZmlsZS5maWxlUm9sZSA9PT0gJ3dlYnB1YmxpYycpIHtcblx0XHRcdFx0XHRpZiAoWydpbWFnZS9zdmcreG1sJ10uaW5jbHVkZXMoZmlsZS5taW1lKSkge1xuXHRcdFx0XHRcdFx0cmVwbHkuaGVhZGVyKCdDYWNoZS1Db250cm9sJywgJ21heC1hZ2U9MzE1MzYwMDAsIGltbXV0YWJsZScpO1xuXG5cdFx0XHRcdFx0XHRjb25zdCB1cmwgPSBuZXcgVVJMKGAke3RoaXMuY29uZmlnLm1lZGlhUHJveHl9L3N2Zy53ZWJwYCk7XG5cdFx0XHRcdFx0XHR1cmwuc2VhcmNoUGFyYW1zLnNldCgndXJsJywgZmlsZS51cmwpO1xuXG5cdFx0XHRcdFx0XHRmaWxlLmNsZWFudXAoKTtcblx0XHRcdFx0XHRcdHJldHVybiBhd2FpdCByZXBseS5yZWRpcmVjdCh1cmwudG9TdHJpbmcoKSwgMzAxKTtcblx0XHRcdFx0XHR9XG5cdFx0XHRcdH1cblxuXHRcdFx0XHRpbWFnZSA/Pz0ge1xuXHRcdFx0XHRcdGRhdGE6IGhhbmRsZVJhbmdlUmVxdWVzdChyZXBseSwgcmVxdWVzdC5oZWFkZXJzLnJhbmdlIGFzIHN0cmluZyB8IHVuZGVmaW5lZCwgZmlsZS5maWxlLnNpemUsIGZpbGUucGF0aCksXG5cdFx0XHRcdFx0ZXh0OiBmaWxlLmV4dCxcblx0XHRcdFx0XHR0eXBlOiBmaWxlLm1pbWUsXG5cdFx0XHRcdH07XG5cblx0XHRcdFx0YXR0YWNoU3RyZWFtQ2xlYW51cChpbWFnZS5kYXRhLCBmaWxlLmNsZWFudXApO1xuXG5cdFx0XHRcdHJlcGx5LmhlYWRlcignQ29udGVudC1UeXBlJywgZ2V0U2FmZUNvbnRlbnRUeXBlKGltYWdlLnR5cGUpKTtcblx0XHRcdFx0cmVwbHkuaGVhZGVyKCdDb250ZW50LUxlbmd0aCcsIGZpbGUuZmlsZS5zaXplKTtcblx0XHRcdFx0cmVwbHkuaGVhZGVyKCdDYWNoZS1Db250cm9sJywgJ21heC1hZ2U9MzE1MzYwMDAsIGltbXV0YWJsZScpO1xuXHRcdFx0XHRyZXBseS5oZWFkZXIoJ0NvbnRlbnQtRGlzcG9zaXRpb24nLFxuXHRcdFx0XHRcdGNvbnRlbnREaXNwb3NpdGlvbihcblx0XHRcdFx0XHRcdCdpbmxpbmUnLFxuXHRcdFx0XHRcdFx0Y29ycmVjdEZpbGVuYW1lKGZpbGUuZmlsZW5hbWUsIGltYWdlLmV4dCksXG5cdFx0XHRcdFx0KSxcblx0XHRcdFx0KTtcblx0XHRcdFx0cmV0dXJuIGltYWdlLmRhdGE7XG5cdFx0XHR9XG5cblx0XHRcdGlmIChmaWxlLmZpbGVSb2xlICE9PSAnb3JpZ2luYWwnKSB7XG5cdFx0XHRcdGNvbnN0IGZpbGVuYW1lID0gcmVuYW1lKGZpbGUuZmlsZW5hbWUsIHtcblx0XHRcdFx0XHRzdWZmaXg6IGZpbGUuZmlsZVJvbGUgPT09ICd0aHVtYm5haWwnID8gJy10aHVtYicgOiAnLXdlYicsXG5cdFx0XHRcdFx0ZXh0bmFtZTogZmlsZS5leHQgPyBgLiR7ZmlsZS5leHR9YCA6ICcudW5rbm93bicsXG5cdFx0XHRcdH0pLnRvU3RyaW5nKCk7XG5cblx0XHRcdFx0c2V0RmlsZVJlc3BvbnNlSGVhZGVycyhyZXBseSwgeyBtaW1lOiBmaWxlLm1pbWUsIGZpbGVuYW1lIH0pO1xuXHRcdFx0XHRyZXR1cm4gaGFuZGxlUmFuZ2VSZXF1ZXN0KHJlcGx5LCByZXF1ZXN0LmhlYWRlcnMucmFuZ2UgYXMgc3RyaW5nIHwgdW5kZWZpbmVkLCBmaWxlLmZpbGUuc2l6ZSwgZmlsZS5wYXRoKTtcblx0XHRcdH0gZWxzZSB7XG5cdFx0XHRcdHNldEZpbGVSZXNwb25zZUhlYWRlcnMocmVwbHksIHsgbWltZTogZmlsZS5maWxlLnR5cGUsIGZpbGVuYW1lOiBmaWxlLmZpbGVuYW1lLCBzaXplOiBmaWxlLmZpbGUuc2l6ZSB9KTtcblx0XHRcdFx0cmV0dXJuIGhhbmRsZVJhbmdlUmVxdWVzdChyZXBseSwgcmVxdWVzdC5oZWFkZXJzLnJhbmdlIGFzIHN0cmluZyB8IHVuZGVmaW5lZCwgZmlsZS5maWxlLnNpemUsIGZpbGUucGF0aCk7XG5cdFx0XHR9XG5cdFx0fSBjYXRjaCAoZSkge1xuXHRcdFx0aWYgKGZpbGUua2luZCA9PT0gJ3JlbW90ZScpIGZpbGUuY2xlYW51cCgpO1xuXHRcdFx0dGhyb3cgZTtcblx0XHR9XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJyZW5hbWUiLCJjb250ZW50RGlzcG9zaXRpb24iLCJjb3JyZWN0RmlsZW5hbWUiLCJpc01pbWVJbWFnZSIsImF0dGFjaFN0cmVhbUNsZWFudXAiLCJoYW5kbGVSYW5nZVJlcXVlc3QiLCJzZXRGaWxlUmVzcG9uc2VIZWFkZXJzIiwiZ2V0U2FmZUNvbnRlbnRUeXBlIiwiRmlsZVNlcnZlckRyaXZlSGFuZGxlciIsImNvbmZpZyIsImZpbGVSZXNvbHZlciIsImFzc2V0c1BhdGgiLCJ2aWRlb1Byb2Nlc3NpbmdTZXJ2aWNlIiwiaGFuZGxlIiwicmVxdWVzdCIsInJlcGx5Iiwia2V5IiwicGFyYW1zIiwiZmlsZSIsInJlc29sdmVGaWxlQnlBY2Nlc3NLZXkiLCJraW5kIiwiY29kZSIsImhlYWRlciIsInNlbmRGaWxlIiwiaW1hZ2UiLCJmaWxlUm9sZSIsIm1pbWUiLCJ1cmwiLCJVUkwiLCJtZWRpYVByb3h5Iiwic2VhcmNoUGFyYW1zIiwic2V0IiwiY2xlYW51cCIsInJlZGlyZWN0IiwidG9TdHJpbmciLCJzdGFydHNXaXRoIiwiZXh0ZXJuYWxUaHVtYm5haWwiLCJnZXRFeHRlcm5hbFZpZGVvVGh1bWJuYWlsVXJsIiwiZ2VuZXJhdGVWaWRlb1RodW1ibmFpbCIsInBhdGgiLCJpbmNsdWRlcyIsImRhdGEiLCJoZWFkZXJzIiwicmFuZ2UiLCJzaXplIiwiZXh0IiwidHlwZSIsImZpbGVuYW1lIiwic3VmZml4IiwiZXh0bmFtZSIsImUiXSwibWFwcGluZ3MiOiJBQUFBOzs7Q0FHQyxHQUdELE9BQU9BLFlBQVksU0FBUztBQUc1QixTQUFTQyxrQkFBa0IsUUFBUSxvQ0FBZ0M7QUFDbkUsU0FBU0MsZUFBZSxRQUFRLGlDQUE2QjtBQUM3RCxTQUFTQyxXQUFXLFFBQVEsOEJBQTBCO0FBRXRELFNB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