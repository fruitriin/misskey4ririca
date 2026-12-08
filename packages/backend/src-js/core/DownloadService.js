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
import * as stream from "node:stream/promises";
import { Inject, Injectable } from "@nestjs/common";
import chalk from "chalk";
import got, * as Got from "got";
import { parse } from "content-disposition";
import { DI } from "../di-symbols.js";
import { HttpRequestService } from "./HttpRequestService.js";
import { createTemp } from "../misc/create-temp.js";
import { StatusError } from "../misc/status-error.js";
import { LoggerService } from "./LoggerService.js";
import { bindThis } from "../decorators.js";
export class DownloadService {
    config;
    httpRequestService;
    loggerService;
    logger;
    constructor(config, httpRequestService, loggerService){
        this.config = config;
        this.httpRequestService = httpRequestService;
        this.loggerService = loggerService;
        this.logger = this.loggerService.getLogger('download');
    }
    async downloadUrl(url, path) {
        this.logger.info(`Downloading ${chalk.cyan(url)} to ${chalk.cyanBright(path)} ...`);
        const timeout = 30 * 1000;
        const operationTimeout = 60 * 1000;
        const maxSize = this.config.maxFileSize;
        const urlObj = new URL(url);
        let filename = urlObj.pathname.split('/').pop() ?? 'untitled';
        const req = got.stream(url, {
            headers: {
                'User-Agent': this.config.userAgent
            },
            timeout: {
                lookup: timeout,
                connect: timeout,
                secureConnect: timeout,
                socket: timeout,
                response: timeout,
                send: timeout,
                request: operationTimeout
            },
            agent: {
                http: this.httpRequestService.getAgentForHttp(urlObj, true),
                https: this.httpRequestService.getAgentForHttps(urlObj, true)
            },
            http2: false,
            retry: {
                limit: 0
            },
            enableUnixSockets: false
        }).on('response', (res)=>{
            const contentLength = res.headers['content-length'];
            if (contentLength != null) {
                const size = Number(contentLength);
                if (size > maxSize) {
                    this.logger.warn(`maxSize exceeded (${size} > ${maxSize}) on response`);
                    req.destroy();
                }
            }
            const contentDisposition = res.headers['content-disposition'];
            if (contentDisposition != null) {
                try {
                    const parsed = parse(contentDisposition);
                    if (parsed.parameters.filename) {
                        filename = parsed.parameters.filename;
                    }
                } catch (e) {
                    this.logger.warn(`Failed to parse content-disposition: ${contentDisposition}`, {
                        stack: e
                    });
                }
            }
        }).on('downloadProgress', (progress)=>{
            if (progress.transferred > maxSize) {
                this.logger.warn(`maxSize exceeded (${progress.transferred} > ${maxSize}) on downloadProgress`);
                req.destroy();
            }
        });
        try {
            await stream.pipeline(req, fs.createWriteStream(path));
        } catch (e) {
            if (e instanceof Got.HTTPError) {
                throw new StatusError(`${e.response.statusCode} ${e.response.statusMessage}`, e.response.statusCode, e.response.statusMessage);
            } else {
                throw e;
            }
        }
        this.logger.succ(`Download finished: ${chalk.cyan(url)}`);
        return {
            filename
        };
    }
    async downloadTextFile(url) {
        // Create temp file
        const [path, cleanup] = await createTemp();
        this.logger.info(`text file: Temp file is ${path}`);
        try {
            // write content at URL to temp file
            await this.downloadUrl(url, path);
            const text = await fs.promises.readFile(path, 'utf8');
            return text;
        } finally{
            cleanup();
        }
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        String,
        String
    ]),
    _ts_metadata("design:returntype", Promise)
], DownloadService.prototype, "downloadUrl", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        String
    ]),
    _ts_metadata("design:returntype", Promise)
], DownloadService.prototype, "downloadTextFile", null);
DownloadService = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.config)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof Config === "undefined" ? Object : Config,
        typeof HttpRequestService === "undefined" ? Object : HttpRequestService,
        typeof LoggerService === "undefined" ? Object : LoggerService
    ])
], DownloadService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9jb3JlL0Rvd25sb2FkU2VydmljZS50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0ICogYXMgZnMgZnJvbSAnbm9kZTpmcyc7XG5pbXBvcnQgKiBhcyBzdHJlYW0gZnJvbSAnbm9kZTpzdHJlYW0vcHJvbWlzZXMnO1xuaW1wb3J0IHsgSW5qZWN0LCBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IGNoYWxrIGZyb20gJ2NoYWxrJztcbmltcG9ydCBnb3QsICogYXMgR290IGZyb20gJ2dvdCc7XG5pbXBvcnQgeyBwYXJzZSB9IGZyb20gJ2NvbnRlbnQtZGlzcG9zaXRpb24nO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuaW1wb3J0IHR5cGUgeyBDb25maWcgfSBmcm9tICdAL2NvbmZpZy5qcyc7XG5pbXBvcnQgeyBIdHRwUmVxdWVzdFNlcnZpY2UgfSBmcm9tICdAL2NvcmUvSHR0cFJlcXVlc3RTZXJ2aWNlLmpzJztcbmltcG9ydCB7IGNyZWF0ZVRlbXAgfSBmcm9tICdAL21pc2MvY3JlYXRlLXRlbXAuanMnO1xuaW1wb3J0IHsgU3RhdHVzRXJyb3IgfSBmcm9tICdAL21pc2Mvc3RhdHVzLWVycm9yLmpzJztcbmltcG9ydCB7IExvZ2dlclNlcnZpY2UgfSBmcm9tICdAL2NvcmUvTG9nZ2VyU2VydmljZS5qcyc7XG5pbXBvcnQgdHlwZSBMb2dnZXIgZnJvbSAnQC9sb2dnZXIuanMnO1xuXG5pbXBvcnQgeyBiaW5kVGhpcyB9IGZyb20gJ0AvZGVjb3JhdG9ycy5qcyc7XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBjbGFzcyBEb3dubG9hZFNlcnZpY2Uge1xuXHRwcml2YXRlIGxvZ2dlcjogTG9nZ2VyO1xuXG5cdGNvbnN0cnVjdG9yKFxuXHRcdEBJbmplY3QoREkuY29uZmlnKVxuXHRcdHByaXZhdGUgY29uZmlnOiBDb25maWcsXG5cblx0XHRwcml2YXRlIGh0dHBSZXF1ZXN0U2VydmljZTogSHR0cFJlcXVlc3RTZXJ2aWNlLFxuXHRcdHByaXZhdGUgbG9nZ2VyU2VydmljZTogTG9nZ2VyU2VydmljZSxcblx0KSB7XG5cdFx0dGhpcy5sb2dnZXIgPSB0aGlzLmxvZ2dlclNlcnZpY2UuZ2V0TG9nZ2VyKCdkb3dubG9hZCcpO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyBkb3dubG9hZFVybCh1cmw6IHN0cmluZywgcGF0aDogc3RyaW5nKTogUHJvbWlzZTx7XG5cdFx0ZmlsZW5hbWU6IHN0cmluZztcblx0fT4ge1xuXHRcdHRoaXMubG9nZ2VyLmluZm8oYERvd25sb2FkaW5nICR7Y2hhbGsuY3lhbih1cmwpfSB0byAke2NoYWxrLmN5YW5CcmlnaHQocGF0aCl9IC4uLmApO1xuXG5cdFx0Y29uc3QgdGltZW91dCA9IDMwICogMTAwMDtcblx0XHRjb25zdCBvcGVyYXRpb25UaW1lb3V0ID0gNjAgKiAxMDAwO1xuXHRcdGNvbnN0IG1heFNpemUgPSB0aGlzLmNvbmZpZy5tYXhGaWxlU2l6ZTtcblxuXHRcdGNvbnN0IHVybE9iaiA9IG5ldyBVUkwodXJsKTtcblx0XHRsZXQgZmlsZW5hbWUgPSB1cmxPYmoucGF0aG5hbWUuc3BsaXQoJy8nKS5wb3AoKSA/PyAndW50aXRsZWQnO1xuXG5cdFx0Y29uc3QgcmVxID0gZ290LnN0cmVhbSh1cmwsIHtcblx0XHRcdGhlYWRlcnM6IHtcblx0XHRcdFx0J1VzZXItQWdlbnQnOiB0aGlzLmNvbmZpZy51c2VyQWdlbnQsXG5cdFx0XHR9LFxuXHRcdFx0dGltZW91dDoge1xuXHRcdFx0XHRsb29rdXA6IHRpbWVvdXQsXG5cdFx0XHRcdGNvbm5lY3Q6IHRpbWVvdXQsXG5cdFx0XHRcdHNlY3VyZUNvbm5lY3Q6IHRpbWVvdXQsXG5cdFx0XHRcdHNvY2tldDogdGltZW91dCxcdC8vIHJlYWQgdGltZW91dFxuXHRcdFx0XHRyZXNwb25zZTogdGltZW91dCxcblx0XHRcdFx0c2VuZDogdGltZW91dCxcblx0XHRcdFx0cmVxdWVzdDogb3BlcmF0aW9uVGltZW91dCxcdC8vIHdob2xlIG9wZXJhdGlvbiB0aW1lb3V0XG5cdFx0XHR9LFxuXHRcdFx0YWdlbnQ6IHtcblx0XHRcdFx0aHR0cDogdGhpcy5odHRwUmVxdWVzdFNlcnZpY2UuZ2V0QWdlbnRGb3JIdHRwKHVybE9iaiwgdHJ1ZSksXG5cdFx0XHRcdGh0dHBzOiB0aGlzLmh0dHBSZXF1ZXN0U2VydmljZS5nZXRBZ2VudEZvckh0dHBzKHVybE9iaiwgdHJ1ZSksXG5cdFx0XHR9LFxuXHRcdFx0aHR0cDI6IGZhbHNlLFx0Ly8gZGVmYXVsdFxuXHRcdFx0cmV0cnk6IHtcblx0XHRcdFx0bGltaXQ6IDAsXG5cdFx0XHR9LFxuXHRcdFx0ZW5hYmxlVW5peFNvY2tldHM6IGZhbHNlLFxuXHRcdH0pLm9uKCdyZXNwb25zZScsIChyZXM6IEdvdC5SZXNwb25zZSkgPT4ge1xuXHRcdFx0Y29uc3QgY29udGVudExlbmd0aCA9IHJlcy5oZWFkZXJzWydjb250ZW50LWxlbmd0aCddO1xuXHRcdFx0aWYgKGNvbnRlbnRMZW5ndGggIT0gbnVsbCkge1xuXHRcdFx0XHRjb25zdCBzaXplID0gTnVtYmVyKGNvbnRlbnRMZW5ndGgpO1xuXHRcdFx0XHRpZiAoc2l6ZSA+IG1heFNpemUpIHtcblx0XHRcdFx0XHR0aGlzLmxvZ2dlci53YXJuKGBtYXhTaXplIGV4Y2VlZGVkICgke3NpemV9ID4gJHttYXhTaXplfSkgb24gcmVzcG9uc2VgKTtcblx0XHRcdFx0XHRyZXEuZGVzdHJveSgpO1xuXHRcdFx0XHR9XG5cdFx0XHR9XG5cblx0XHRcdGNvbnN0IGNvbnRlbnREaXNwb3NpdGlvbiA9IHJlcy5oZWFkZXJzWydjb250ZW50LWRpc3Bvc2l0aW9uJ107XG5cdFx0XHRpZiAoY29udGVudERpc3Bvc2l0aW9uICE9IG51bGwpIHtcblx0XHRcdFx0dHJ5IHtcblx0XHRcdFx0XHRjb25zdCBwYXJzZWQgPSBwYXJzZShjb250ZW50RGlzcG9zaXRpb24pO1xuXHRcdFx0XHRcdGlmIChwYXJzZWQucGFyYW1ldGVycy5maWxlbmFtZSkge1xuXHRcdFx0XHRcdFx0ZmlsZW5hbWUgPSBwYXJzZWQucGFyYW1ldGVycy5maWxlbmFtZTtcblx0XHRcdFx0XHR9XG5cdFx0XHRcdH0gY2F0Y2ggKGUpIHtcblx0XHRcdFx0XHR0aGlzLmxvZ2dlci53YXJuKGBGYWlsZWQgdG8gcGFyc2UgY29udGVudC1kaXNwb3NpdGlvbjogJHtjb250ZW50RGlzcG9zaXRpb259YCwgeyBzdGFjazogZSB9KTtcblx0XHRcdFx0fVxuXHRcdFx0fVxuXHRcdH0pLm9uKCdkb3dubG9hZFByb2dyZXNzJywgKHByb2dyZXNzOiBHb3QuUHJvZ3Jlc3MpID0+IHtcblx0XHRcdGlmIChwcm9ncmVzcy50cmFuc2ZlcnJlZCA+IG1heFNpemUpIHtcblx0XHRcdFx0dGhpcy5sb2dnZXIud2FybihgbWF4U2l6ZSBleGNlZWRlZCAoJHtwcm9ncmVzcy50cmFuc2ZlcnJlZH0gPiAke21heFNpemV9KSBvbiBkb3dubG9hZFByb2dyZXNzYCk7XG5cdFx0XHRcdHJlcS5kZXN0cm95KCk7XG5cdFx0XHR9XG5cdFx0fSk7XG5cblx0XHR0cnkge1xuXHRcdFx0YXdhaXQgc3RyZWFtLnBpcGVsaW5lKHJlcSwgZnMuY3JlYXRlV3JpdGVTdHJlYW0ocGF0aCkpO1xuXHRcdH0gY2F0Y2ggKGUpIHtcblx0XHRcdGlmIChlIGluc3RhbmNlb2YgR290LkhUVFBFcnJvcikge1xuXHRcdFx0XHR0aHJvdyBuZXcgU3RhdHVzRXJyb3IoYCR7ZS5yZXNwb25zZS5zdGF0dXNDb2RlfSAke2UucmVzcG9uc2Uuc3RhdHVzTWVzc2FnZX1gLCBlLnJlc3BvbnNlLnN0YXR1c0NvZGUsIGUucmVzcG9uc2Uuc3RhdHVzTWVzc2FnZSk7XG5cdFx0XHR9IGVsc2Uge1xuXHRcdFx0XHR0aHJvdyBlO1xuXHRcdFx0fVxuXHRcdH1cblxuXHRcdHRoaXMubG9nZ2VyLnN1Y2MoYERvd25sb2FkIGZpbmlzaGVkOiAke2NoYWxrLmN5YW4odXJsKX1gKTtcblxuXHRcdHJldHVybiB7XG5cdFx0XHRmaWxlbmFtZSxcblx0XHR9O1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyBkb3dubG9hZFRleHRGaWxlKHVybDogc3RyaW5nKTogUHJvbWlzZTxzdHJpbmc+IHtcblx0XHQvLyBDcmVhdGUgdGVtcCBmaWxlXG5cdFx0Y29uc3QgW3BhdGgsIGNsZWFudXBdID0gYXdhaXQgY3JlYXRlVGVtcCgpO1xuXG5cdFx0dGhpcy5sb2dnZXIuaW5mbyhgdGV4dCBmaWxlOiBUZW1wIGZpbGUgaXMgJHtwYXRofWApO1xuXG5cdFx0dHJ5IHtcblx0XHRcdC8vIHdyaXRlIGNvbnRlbnQgYXQgVVJMIHRvIHRlbXAgZmlsZVxuXHRcdFx0YXdhaXQgdGhpcy5kb3dubG9hZFVybCh1cmwsIHBhdGgpO1xuXG5cdFx0XHRjb25zdCB0ZXh0ID0gYXdhaXQgZnMucHJvbWlzZXMucmVhZEZpbGUocGF0aCwgJ3V0ZjgnKTtcblxuXHRcdFx0cmV0dXJuIHRleHQ7XG5cdFx0fSBmaW5hbGx5IHtcblx0XHRcdGNsZWFudXAoKTtcblx0XHR9XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJmcyIsInN0cmVhbSIsIkluamVjdCIsIkluamVjdGFibGUiLCJjaGFsayIsImdvdCIsIkdvdCIsInBhcnNlIiwiREkiLCJIdHRwUmVxdWVzdFNlcnZpY2UiLCJjcmVhdGVUZW1wIiwiU3RhdHVzRXJyb3IiLCJMb2dnZXJTZXJ2aWNlIiwiYmluZFRoaXMiLCJEb3dubG9hZFNlcnZpY2UiLCJsb2dnZXIiLCJjb25maWciLCJodHRwUmVxdWVzdFNlcnZpY2UiLCJsb2dnZXJTZXJ2aWNlIiwiZ2V0TG9nZ2VyIiwiZG93bmxvYWRVcmwiLCJ1cmwiLCJwYXRoIiwiaW5mbyIsImN5YW4iLCJjeWFuQnJpZ2h0IiwidGltZW91dCIsIm9wZXJhdGlvblRpbWVvdXQiLCJtYXhTaXplIiwibWF4RmlsZVNpemUiLCJ1cmxPYmoiLCJVUkwiLCJmaWxlbmFtZSIsInBhdGhuYW1lIiwic3BsaXQiLCJwb3AiLCJyZXEiLCJoZWFkZXJzIiwidXNlckFnZW50IiwibG9va3VwIiwiY29ubmVjdCIsInNlY3VyZUNvbm5lY3QiLCJzb2NrZXQiLCJyZXNwb25zZSIsInNlbmQiLCJyZXF1ZXN0IiwiYWdlbnQiLCJodHRwIiwiZ2V0QWdlbnRGb3JIdHRwIiwiaHR0cHMiLCJnZXRBZ2VudEZvckh0dHBzIiwiaHR0cDIiLCJyZXRyeSIsImxpbWl0IiwiZW5hYmxlVW5peFNvY2tldHMiLCJvbiIsInJlcyIsImNvbnRlbnRMZW5ndGgiLCJzaXplIiwiTnVtYmVyIiwid2FybiIsImRlc3Ryb3kiLCJjb250ZW50RGlzcG9zaXRpb24iLCJwYXJzZWQiLCJwYXJhbWV0ZXJzIiwiZSIsInN0YWNrIiwicHJvZ3Jlc3MiLCJ0cmFuc2ZlcnJlZCIsInBpcGVsaW5lIiwiY3JlYXRlV3JpdGVTdHJlYW0iLCJIVFRQRXJyb3IiLCJzdGF0dXNDb2RlIiwic3RhdHVzTWVzc2FnZSIsInN1Y2MiLCJkb3dubG9hZFRleHRGaWxlIiwiY2xlYW51cCIsInRleHQiLCJwcm9taXNlcyIsInJlYWRGaWxlIl0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFlBQVlBLFFBQVEsVUFBVTtBQUM5QixZQUFZQyxZQUFZLHVCQUF1QjtBQUMvQyxTQUFTQyxNQUFNLEVBQUVDLFVBQVUsUUFBUSxpQkFBaUI7QUFDcEQsT0FBT0MsV0FBVyxRQUFRO0FBQzFCLE9BQU9DLFVBQVVDLFNBQVMsTUFBTTtBQUNoQyxTQUFTQyxLQUFLLFFBQVEsc0JBQXNCO0FBQzVDLFNBQVNDLEVBQUUsUUFBUSxtQkFBa0I7QUFFckMsU0FBU0Msa0JBQWtCLFFBQVEsMEJBQStCO0FBQ2xFLFNBQVNDLFVBQVUsUUFBUSx5QkFBd0I7QUFDbkQsU0FBU0MsV0FBVyxRQUFRLDBCQUF5QjtBQUNyRCxTQUFTQyxhQUFhLFFBQVEscUJBQTBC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