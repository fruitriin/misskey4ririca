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
 */ import * as fs from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname } from "node:path";
import { Inject, Injectable } from "@nestjs/common";
import { DI } from "../di-symbols.js";
import { StatusError } from "../misc/status-error.js";
import { DownloadService } from "../core/DownloadService.js";
import { InternalStorageService } from "../core/InternalStorageService.js";
import { FileInfoService } from "../core/FileInfoService.js";
import { ImageProcessingService } from "../core/ImageProcessingService.js";
import { VideoProcessingService } from "../core/VideoProcessingService.js";
import { LoggerService } from "../core/LoggerService.js";
import { bindThis } from "../decorators.js";
import { handleRequestRedirectToOmitSearch } from "../misc/fastify-hook-handlers.js";
import { FileServerDriveHandler } from "./file/FileServerDriveHandler.js";
import { FileServerFileResolver } from "./file/FileServerFileResolver.js";
import { FileServerProxyHandler } from "./file/FileServerProxyHandler.js";
const _filename = fileURLToPath(import.meta.url);
const _dirname = dirname(_filename);
const assets = `${_dirname}/../../server/file/assets/`;
export class FileServerService {
    config;
    driveFilesRepository;
    fileInfoService;
    downloadService;
    imageProcessingService;
    videoProcessingService;
    internalStorageService;
    loggerService;
    logger;
    driveHandler;
    proxyHandler;
    fileResolver;
    constructor(config, driveFilesRepository, fileInfoService, downloadService, imageProcessingService, videoProcessingService, internalStorageService, loggerService){
        this.config = config;
        this.driveFilesRepository = driveFilesRepository;
        this.fileInfoService = fileInfoService;
        this.downloadService = downloadService;
        this.imageProcessingService = imageProcessingService;
        this.videoProcessingService = videoProcessingService;
        this.internalStorageService = internalStorageService;
        this.loggerService = loggerService;
        this.logger = this.loggerService.getLogger('server', 'gray');
        this.fileResolver = new FileServerFileResolver(this.driveFilesRepository, this.fileInfoService, this.downloadService, this.internalStorageService);
        this.driveHandler = new FileServerDriveHandler(this.config, this.fileResolver, assets, this.videoProcessingService);
        this.proxyHandler = new FileServerProxyHandler(this.config, this.fileResolver, assets, this.imageProcessingService);
    //this.createServer = this.createServer.bind(this);
    }
    createServer(fastify, options, done) {
        fastify.addHook('onRequest', (request, reply, done)=>{
            reply.header('Content-Security-Policy', 'default-src \'none\'; img-src \'self\'; media-src \'self\'; style-src \'unsafe-inline\'');
            if (process.env.NODE_ENV === 'development') {
                reply.header('Access-Control-Allow-Origin', '*');
            }
            done();
        });
        fastify.register((fastify, options, done)=>{
            fastify.addHook('onRequest', handleRequestRedirectToOmitSearch);
            fastify.get('/files/app-default.jpg', (request, reply)=>{
                const file = fs.createReadStream(`${_dirname}/assets/dummy.png`);
                reply.header('Content-Type', 'image/jpeg');
                reply.header('Cache-Control', 'max-age=31536000, immutable');
                return reply.send(file);
            });
            fastify.get('/files/:key', async (request, reply)=>{
                return await this.driveHandler.handle(request, reply).catch((err)=>this.errorHandler(request, reply, err));
            });
            fastify.get('/files/:key/*', async (request, reply)=>{
                return await reply.redirect(`${this.config.url}/files/${request.params.key}`, 301);
            });
            done();
        });
        fastify.get('/proxy/:url*', async (request, reply)=>{
            return await this.proxyHandler.handle(request, reply).catch((err)=>this.errorHandler(request, reply, err));
        });
        done();
    }
    async errorHandler(request, reply, err) {
        this.logger.error(`${err}`);
        reply.header('Cache-Control', 'max-age=300');
        if (request.query && 'fallback' in request.query) {
            return reply.sendFile('/dummy.png', assets);
        }
        if (err instanceof StatusError && (err.statusCode === 302 || err.isClientError)) {
            reply.code(err.statusCode);
            return;
        }
        reply.code(500);
        return;
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof FastifyInstance === "undefined" ? Object : FastifyInstance,
        typeof FastifyPluginOptions === "undefined" ? Object : FastifyPluginOptions,
        Function
    ]),
    _ts_metadata("design:returntype", void 0)
], FileServerService.prototype, "createServer", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof FastifyRequest === "undefined" ? Object : FastifyRequest,
        typeof FastifyReply === "undefined" ? Object : FastifyReply,
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], FileServerService.prototype, "errorHandler", null);
FileServerService = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.config)),
    _ts_param(1, Inject(DI.driveFilesRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof Config === "undefined" ? Object : Config,
        typeof DriveFilesRepository === "undefined" ? Object : DriveFilesRepository,
        typeof FileInfoService === "undefined" ? Object : FileInfoService,
        typeof DownloadService === "undefined" ? Object : DownloadService,
        typeof ImageProcessingService === "undefined" ? Object : ImageProcessingService,
        typeof VideoProcessingService === "undefined" ? Object : VideoProcessingService,
        typeof InternalStorageService === "undefined" ? Object : InternalStorageService,
        typeof LoggerService === "undefined" ? Object : LoggerService
    ])
], FileServerService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9zZXJ2ZXIvRmlsZVNlcnZlclNlcnZpY2UudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCAqIGFzIGZzIGZyb20gJ25vZGU6ZnMnO1xuaW1wb3J0IHsgZmlsZVVSTFRvUGF0aCB9IGZyb20gJ25vZGU6dXJsJztcbmltcG9ydCB7IGRpcm5hbWUgfSBmcm9tICdub2RlOnBhdGgnO1xuaW1wb3J0IHsgSW5qZWN0LCBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHR5cGUgeyBDb25maWcgfSBmcm9tICdAL2NvbmZpZy5qcyc7XG5pbXBvcnQgdHlwZSB7IERyaXZlRmlsZXNSZXBvc2l0b3J5IH0gZnJvbSAnQC9tb2RlbHMvXy5qcyc7XG5pbXBvcnQgeyBESSB9IGZyb20gJ0AvZGktc3ltYm9scy5qcyc7XG5pbXBvcnQgeyBTdGF0dXNFcnJvciB9IGZyb20gJ0AvbWlzYy9zdGF0dXMtZXJyb3IuanMnO1xuaW1wb3J0IHR5cGUgTG9nZ2VyIGZyb20gJ0AvbG9nZ2VyLmpzJztcbmltcG9ydCB7IERvd25sb2FkU2VydmljZSB9IGZyb20gJ0AvY29yZS9Eb3dubG9hZFNlcnZpY2UuanMnO1xuaW1wb3J0IHsgSW50ZXJuYWxTdG9yYWdlU2VydmljZSB9IGZyb20gJ0AvY29yZS9JbnRlcm5hbFN0b3JhZ2VTZXJ2aWNlLmpzJztcbmltcG9ydCB7IEZpbGVJbmZvU2VydmljZSB9IGZyb20gJ0AvY29yZS9GaWxlSW5mb1NlcnZpY2UuanMnO1xuaW1wb3J0IHsgSW1hZ2VQcm9jZXNzaW5nU2VydmljZSB9IGZyb20gJ0AvY29yZS9JbWFnZVByb2Nlc3NpbmdTZXJ2aWNlLmpzJztcbmltcG9ydCB7IFZpZGVvUHJvY2Vzc2luZ1NlcnZpY2UgfSBmcm9tICdAL2NvcmUvVmlkZW9Qcm9jZXNzaW5nU2VydmljZS5qcyc7XG5pbXBvcnQgeyBMb2dnZXJTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL0xvZ2dlclNlcnZpY2UuanMnO1xuaW1wb3J0IHsgYmluZFRoaXMgfSBmcm9tICdAL2RlY29yYXRvcnMuanMnO1xuaW1wb3J0IHsgaGFuZGxlUmVxdWVzdFJlZGlyZWN0VG9PbWl0U2VhcmNoIH0gZnJvbSAnQC9taXNjL2Zhc3RpZnktaG9vay1oYW5kbGVycy5qcyc7XG5pbXBvcnQgeyBGaWxlU2VydmVyRHJpdmVIYW5kbGVyIH0gZnJvbSAnLi9maWxlL0ZpbGVTZXJ2ZXJEcml2ZUhhbmRsZXIuanMnO1xuaW1wb3J0IHsgRmlsZVNlcnZlckZpbGVSZXNvbHZlciB9IGZyb20gJy4vZmlsZS9GaWxlU2VydmVyRmlsZVJlc29sdmVyLmpzJztcbmltcG9ydCB7IEZpbGVTZXJ2ZXJQcm94eUhhbmRsZXIgfSBmcm9tICcuL2ZpbGUvRmlsZVNlcnZlclByb3h5SGFuZGxlci5qcyc7XG5pbXBvcnQgdHlwZSB7IEZhc3RpZnlJbnN0YW5jZSwgRmFzdGlmeVJlcXVlc3QsIEZhc3RpZnlSZXBseSwgRmFzdGlmeVBsdWdpbk9wdGlvbnMgfSBmcm9tICdmYXN0aWZ5JztcblxuY29uc3QgX2ZpbGVuYW1lID0gZmlsZVVSTFRvUGF0aChpbXBvcnQubWV0YS51cmwpO1xuY29uc3QgX2Rpcm5hbWUgPSBkaXJuYW1lKF9maWxlbmFtZSk7XG5cbmNvbnN0IGFzc2V0cyA9IGAke19kaXJuYW1lfS8uLi8uLi9zZXJ2ZXIvZmlsZS9hc3NldHMvYDtcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGNsYXNzIEZpbGVTZXJ2ZXJTZXJ2aWNlIHtcblx0cHJpdmF0ZSBsb2dnZXI6IExvZ2dlcjtcblx0cHJpdmF0ZSBkcml2ZUhhbmRsZXI6IEZpbGVTZXJ2ZXJEcml2ZUhhbmRsZXI7XG5cdHByaXZhdGUgcHJveHlIYW5kbGVyOiBGaWxlU2VydmVyUHJveHlIYW5kbGVyO1xuXHRwcml2YXRlIGZpbGVSZXNvbHZlcjogRmlsZVNlcnZlckZpbGVSZXNvbHZlcjtcblxuXHRjb25zdHJ1Y3Rvcihcblx0XHRASW5qZWN0KERJLmNvbmZpZylcblx0XHRwcml2YXRlIGNvbmZpZzogQ29uZmlnLFxuXG5cdFx0QEluamVjdChESS5kcml2ZUZpbGVzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIGRyaXZlRmlsZXNSZXBvc2l0b3J5OiBEcml2ZUZpbGVzUmVwb3NpdG9yeSxcblxuXHRcdHByaXZhdGUgZmlsZUluZm9TZXJ2aWNlOiBGaWxlSW5mb1NlcnZpY2UsXG5cdFx0cHJpdmF0ZSBkb3dubG9hZFNlcnZpY2U6IERvd25sb2FkU2VydmljZSxcblx0XHRwcml2YXRlIGltYWdlUHJvY2Vzc2luZ1NlcnZpY2U6IEltYWdlUHJvY2Vzc2luZ1NlcnZpY2UsXG5cdFx0cHJpdmF0ZSB2aWRlb1Byb2Nlc3NpbmdTZXJ2aWNlOiBWaWRlb1Byb2Nlc3NpbmdTZXJ2aWNlLFxuXHRcdHByaXZhdGUgaW50ZXJuYWxTdG9yYWdlU2VydmljZTogSW50ZXJuYWxTdG9yYWdlU2VydmljZSxcblx0XHRwcml2YXRlIGxvZ2dlclNlcnZpY2U6IExvZ2dlclNlcnZpY2UsXG5cdCkge1xuXHRcdHRoaXMubG9nZ2VyID0gdGhpcy5sb2dnZXJTZXJ2aWNlLmdldExvZ2dlcignc2VydmVyJywgJ2dyYXknKTtcblx0XHR0aGlzLmZpbGVSZXNvbHZlciA9IG5ldyBGaWxlU2VydmVyRmlsZVJlc29sdmVyKFxuXHRcdFx0dGhpcy5kcml2ZUZpbGVzUmVwb3NpdG9yeSxcblx0XHRcdHRoaXMuZmlsZUluZm9TZXJ2aWNlLFxuXHRcdFx0dGhpcy5kb3dubG9hZFNlcnZpY2UsXG5cdFx0XHR0aGlzLmludGVybmFsU3RvcmFnZVNlcnZpY2UsXG5cdFx0KTtcblx0XHR0aGlzLmRyaXZlSGFuZGxlciA9IG5ldyBGaWxlU2VydmVyRHJpdmVIYW5kbGVyKFxuXHRcdFx0dGhpcy5jb25maWcsXG5cdFx0XHR0aGlzLmZpbGVSZXNvbHZlcixcblx0XHRcdGFzc2V0cyxcblx0XHRcdHRoaXMudmlkZW9Qcm9jZXNzaW5nU2VydmljZSxcblx0XHQpO1xuXHRcdHRoaXMucHJveHlIYW5kbGVyID0gbmV3IEZpbGVTZXJ2ZXJQcm94eUhhbmRsZXIoXG5cdFx0XHR0aGlzLmNvbmZpZyxcblx0XHRcdHRoaXMuZmlsZVJlc29sdmVyLFxuXHRcdFx0YXNzZXRzLFxuXHRcdFx0dGhpcy5pbWFnZVByb2Nlc3NpbmdTZXJ2aWNlLFxuXHRcdCk7XG5cblx0XHQvL3RoaXMuY3JlYXRlU2VydmVyID0gdGhpcy5jcmVhdGVTZXJ2ZXIuYmluZCh0aGlzKTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgY3JlYXRlU2VydmVyKGZhc3RpZnk6IEZhc3RpZnlJbnN0YW5jZSwgb3B0aW9uczogRmFzdGlmeVBsdWdpbk9wdGlvbnMsIGRvbmU6IChlcnI/OiBFcnJvcikgPT4gdm9pZCkge1xuXHRcdGZhc3RpZnkuYWRkSG9vaygnb25SZXF1ZXN0JywgKHJlcXVlc3QsIHJlcGx5LCBkb25lKSA9PiB7XG5cdFx0XHRyZXBseS5oZWFkZXIoJ0NvbnRlbnQtU2VjdXJpdHktUG9saWN5JywgJ2RlZmF1bHQtc3JjIFxcJ25vbmVcXCc7IGltZy1zcmMgXFwnc2VsZlxcJzsgbWVkaWEtc3JjIFxcJ3NlbGZcXCc7IHN0eWxlLXNyYyBcXCd1bnNhZmUtaW5saW5lXFwnJyk7XG5cdFx0XHRpZiAocHJvY2Vzcy5lbnYuTk9ERV9FTlYgPT09ICdkZXZlbG9wbWVudCcpIHtcblx0XHRcdFx0cmVwbHkuaGVhZGVyKCdBY2Nlc3MtQ29udHJvbC1BbGxvdy1PcmlnaW4nLCAnKicpO1xuXHRcdFx0fVxuXHRcdFx0ZG9uZSgpO1xuXHRcdH0pO1xuXG5cdFx0ZmFzdGlmeS5yZWdpc3RlcigoZmFzdGlmeSwgb3B0aW9ucywgZG9uZSkgPT4ge1xuXHRcdFx0ZmFzdGlmeS5hZGRIb29rKCdvblJlcXVlc3QnLCBoYW5kbGVSZXF1ZXN0UmVkaXJlY3RUb09taXRTZWFyY2gpO1xuXHRcdFx0ZmFzdGlmeS5nZXQoJy9maWxlcy9hcHAtZGVmYXVsdC5qcGcnLCAocmVxdWVzdCwgcmVwbHkpID0+IHtcblx0XHRcdFx0Y29uc3QgZmlsZSA9IGZzLmNyZWF0ZVJlYWRTdHJlYW0oYCR7X2Rpcm5hbWV9L2Fzc2V0cy9kdW1teS5wbmdgKTtcblx0XHRcdFx0cmVwbHkuaGVhZGVyKCdDb250ZW50LVR5cGUnLCAnaW1hZ2UvanBlZycpO1xuXHRcdFx0XHRyZXBseS5oZWFkZXIoJ0NhY2hlLUNvbnRyb2wnLCAnbWF4LWFnZT0zMTUzNjAwMCwgaW1tdXRhYmxlJyk7XG5cdFx0XHRcdHJldHVybiByZXBseS5zZW5kKGZpbGUpO1xuXHRcdFx0fSk7XG5cblx0XHRcdGZhc3RpZnkuZ2V0PHsgUGFyYW1zOiB7IGtleTogc3RyaW5nOyB9IH0+KCcvZmlsZXMvOmtleScsIGFzeW5jIChyZXF1ZXN0LCByZXBseSkgPT4ge1xuXHRcdFx0XHRyZXR1cm4gYXdhaXQgdGhpcy5kcml2ZUhhbmRsZXIuaGFuZGxlKHJlcXVlc3QsIHJlcGx5KVxuXHRcdFx0XHRcdC5jYXRjaChlcnIgPT4gdGhpcy5lcnJvckhhbmRsZXIocmVxdWVzdCwgcmVwbHksIGVycikpO1xuXHRcdFx0fSk7XG5cdFx0XHRmYXN0aWZ5LmdldDx7IFBhcmFtczogeyBrZXk6IHN0cmluZzsgfSB9PignL2ZpbGVzLzprZXkvKicsIGFzeW5jIChyZXF1ZXN0LCByZXBseSkgPT4ge1xuXHRcdFx0XHRyZXR1cm4gYXdhaXQgcmVwbHkucmVkaXJlY3QoYCR7dGhpcy5jb25maWcudXJsfS9maWxlcy8ke3JlcXVlc3QucGFyYW1zLmtleX1gLCAzMDEpO1xuXHRcdFx0fSk7XG5cdFx0XHRkb25lKCk7XG5cdFx0fSk7XG5cblx0XHRmYXN0aWZ5LmdldDx7XG5cdFx0XHRQYXJhbXM6IHsgdXJsOiBzdHJpbmc7IH07XG5cdFx0XHRRdWVyeXN0cmluZzogeyB1cmw/OiBzdHJpbmc7IH07XG5cdFx0fT4oJy9wcm94eS86dXJsKicsIGFzeW5jIChyZXF1ZXN0LCByZXBseSkgPT4ge1xuXHRcdFx0cmV0dXJuIGF3YWl0IHRoaXMucHJveHlIYW5kbGVyLmhhbmRsZShyZXF1ZXN0LCByZXBseSlcblx0XHRcdFx0LmNhdGNoKGVyciA9PiB0aGlzLmVycm9ySGFuZGxlcihyZXF1ZXN0LCByZXBseSwgZXJyKSk7XG5cdFx0fSk7XG5cblx0XHRkb25lKCk7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHJpdmF0ZSBhc3luYyBlcnJvckhhbmRsZXIocmVxdWVzdDogRmFzdGlmeVJlcXVlc3Q8eyBQYXJhbXM/OiB7IFt4OiBzdHJpbmddOiBhbnkgfTsgUXVlcnlzdHJpbmc/OiB7IFt4OiBzdHJpbmddOiBhbnkgfTsgfT4sIHJlcGx5OiBGYXN0aWZ5UmVwbHksIGVycj86IGFueSkge1xuXHRcdHRoaXMubG9nZ2VyLmVycm9yKGAke2Vycn1gKTtcblxuXHRcdHJlcGx5LmhlYWRlcignQ2FjaGUtQ29udHJvbCcsICdtYXgtYWdlPTMwMCcpO1xuXG5cdFx0aWYgKHJlcXVlc3QucXVlcnkgJiYgJ2ZhbGxiYWNrJyBpbiByZXF1ZXN0LnF1ZXJ5KSB7XG5cdFx0XHRyZXR1cm4gcmVwbHkuc2VuZEZpbGUoJy9kdW1teS5wbmcnLCBhc3NldHMpO1xuXHRcdH1cblxuXHRcdGlmIChlcnIgaW5zdGFuY2VvZiBTdGF0dXNFcnJvciAmJiAoZXJyLnN0YXR1c0NvZGUgPT09IDMwMiB8fCBlcnIuaXNDbGllbnRFcnJvcikpIHtcblx0XHRcdHJlcGx5LmNvZGUoZXJyLnN0YXR1c0NvZGUpO1xuXHRcdFx0cmV0dXJuO1xuXHRcdH1cblxuXHRcdHJlcGx5LmNvZGUoNTAwKTtcblx0XHRyZXR1cm47XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJmcyIsImZpbGVVUkxUb1BhdGgiLCJkaXJuYW1lIiwiSW5qZWN0IiwiSW5qZWN0YWJsZSIsIkRJIiwiU3RhdHVzRXJyb3IiLCJEb3dubG9hZFNlcnZpY2UiLCJJbnRlcm5hbFN0b3JhZ2VTZXJ2aWNlIiwiRmlsZUluZm9TZXJ2aWNlIiwiSW1hZ2VQcm9jZXNzaW5nU2VydmljZSIsIlZpZGVvUHJvY2Vzc2luZ1NlcnZpY2UiLCJMb2dnZXJTZXJ2aWNlIiwiYmluZFRoaXMiLCJoYW5kbGVSZXF1ZXN0UmVkaXJlY3RUb09taXRTZWFyY2giLCJGaWxlU2VydmVyRHJpdmVIYW5kbGVyIiwiRmlsZVNlcnZlckZpbGVSZXNvbHZlciIsIkZpbGVTZXJ2ZXJQcm94eUhhbmRsZXIiLCJfZmlsZW5hbWUiLCJ1cmwiLCJfZGlybmFtZSIsImFzc2V0cyIsIkZpbGVTZXJ2ZXJTZXJ2aWNlIiwibG9nZ2VyIiwiZHJpdmVIYW5kbGVyIiwicHJveHlIYW5kbGVyIiwiZmlsZVJlc29sdmVyIiwiY29uZmlnIiwiZHJpdmVGaWxlc1JlcG9zaXRvcnkiLCJmaWxlSW5mb1NlcnZpY2UiLCJkb3dubG9hZFNlcnZpY2UiLCJpbWFnZVByb2Nlc3NpbmdTZXJ2aWNlIiwidmlkZW9Qcm9jZXNzaW5nU2VydmljZSIsImludGVybmFsU3RvcmFnZVNlcnZpY2UiLCJsb2dnZXJTZXJ2aWNlIiwiZ2V0TG9nZ2VyIiwiY3JlYXRlU2VydmVyIiwiZmFzdGlmeSIsIm9wdGlvbnMiLCJkb25lIiwiYWRkSG9vayIsInJlcXVlc3QiLCJyZXBseSIsImhlYWRlciIsInByb2Nlc3MiLCJlbnYiLCJOT0RFX0VOViIsInJlZ2lzdGVyIiwiZ2V0IiwiZmlsZSIsImNyZWF0ZVJlYWRTdHJlYW0iLCJzZW5kIiwiaGFuZGxlIiwiY2F0Y2giLCJlcnIiLCJlcnJvckhhbmRsZXIiLCJyZWRpcmVjdCIsInBhcmFtcyIsImtleSIsImVycm9yIiwicXVlcnkiLCJzZW5kRmlsZSIsInN0YXR1c0NvZGUiLCJpc0NsaWVudEVycm9yIiwiY29kZSJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxZQUFZQSxRQUFRLFVBQVU7QUFDOUIsU0FBU0MsYUFBYSxRQUFRLFdBQVc7QUFDekMsU0FBU0MsT0FBTyxRQUFRLFlBQVk7QUFDcEMsU0FBU0MsTUFBTSxFQUFFQyxVQUFVLFFBQVEsaUJBQWlCO0FBR3BELFNBQVNDLEVBQUUsUUFBUSxtQkFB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