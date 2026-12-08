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
import { Inject, Injectable } from "@nestjs/common";
import { ZipReader } from "slacc";
import { IsNull } from "typeorm";
import { DI } from "../../di-symbols.js";
import { CustomEmojiService } from "../../core/CustomEmojiService.js";
import { createTempDir } from "../../misc/create-temp.js";
import { DriveService } from "../../core/DriveService.js";
import { DownloadService } from "../../core/DownloadService.js";
import { bindThis } from "../../decorators.js";
import { QueueLoggerService } from "../QueueLoggerService.js";
export class ImportCustomEmojisProcessorService {
    driveFilesRepository;
    emojisRepository;
    customEmojiService;
    driveService;
    downloadService;
    queueLoggerService;
    logger;
    constructor(driveFilesRepository, emojisRepository, customEmojiService, driveService, downloadService, queueLoggerService){
        this.driveFilesRepository = driveFilesRepository;
        this.emojisRepository = emojisRepository;
        this.customEmojiService = customEmojiService;
        this.driveService = driveService;
        this.downloadService = downloadService;
        this.queueLoggerService = queueLoggerService;
        this.logger = this.queueLoggerService.logger.createSubLogger('import-custom-emojis');
    }
    async process(job) {
        this.logger.info('Importing custom emojis ...');
        const file = await this.driveFilesRepository.findOneBy({
            id: job.data.fileId
        });
        if (file == null) {
            return;
        }
        const [path, cleanup] = await createTempDir();
        this.logger.info(`Temp dir is ${path}`);
        const destPath = path + '/emojis.zip';
        try {
            fs.writeFileSync(destPath, '', 'binary');
            await this.downloadService.downloadUrl(file.url, destPath);
        } catch (e) {
            if (e instanceof Error || typeof e === 'string') {
                this.logger.error(e);
            }
            throw e;
        }
        const outputPath = path + '/emojis';
        try {
            this.logger.succ(`Unzipping to ${outputPath}`);
            ZipReader.withDestinationPath(outputPath).viaBuffer(await fs.promises.readFile(destPath));
            const metaRaw = fs.readFileSync(outputPath + '/meta.json', 'utf-8');
            const meta = JSON.parse(metaRaw);
            for (const record of meta.emojis){
                if (!record.downloaded) continue;
                if (!/^[a-zA-Z0-9_]+?([a-zA-Z0-9\.]+)?$/.test(record.fileName)) {
                    this.logger.error(`invalid filename: ${record.fileName}`);
                    continue;
                }
                const emojiInfo = record.emoji;
                if (!/^[a-zA-Z0-9_]+$/.test(emojiInfo.name)) {
                    this.logger.error(`invalid emojiname: ${emojiInfo.name}`);
                    continue;
                }
                const emojiPath = outputPath + '/' + record.fileName;
                await this.emojisRepository.delete({
                    name: emojiInfo.name,
                    host: IsNull()
                });
                try {
                    const driveFile = await this.driveService.addFile({
                        user: null,
                        path: emojiPath,
                        name: record.fileName,
                        force: true
                    });
                    await this.customEmojiService.add({
                        originalUrl: driveFile.url,
                        publicUrl: driveFile.webpublicUrl ?? driveFile.url,
                        fileType: driveFile.webpublicType ?? driveFile.type,
                        name: emojiInfo.name,
                        category: emojiInfo.category,
                        host: null,
                        aliases: emojiInfo.aliases,
                        license: emojiInfo.license,
                        isSensitive: emojiInfo.isSensitive,
                        localOnly: emojiInfo.localOnly,
                        roleIdsThatCanBeUsedThisEmojiAsReaction: []
                    });
                } catch (e) {
                    if (e instanceof Error || typeof e === 'string') {
                        this.logger.error(`couldn't import ${emojiPath} for ${emojiInfo.name}: ${e}`);
                    }
                    continue;
                }
            }
            cleanup();
            this.logger.succ('Imported');
        } catch (e) {
            if (e instanceof Error || typeof e === 'string') {
                this.logger.error(e);
            }
            cleanup();
            throw e;
        }
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof Bull === "undefined" || typeof Bull.Job === "undefined" ? Object : Bull.Job
    ]),
    _ts_metadata("design:returntype", Promise)
], ImportCustomEmojisProcessorService.prototype, "process", null);
ImportCustomEmojisProcessorService = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.driveFilesRepository)),
    _ts_param(1, Inject(DI.emojisRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof DriveFilesRepository === "undefined" ? Object : DriveFilesRepository,
        typeof EmojisRepository === "undefined" ? Object : EmojisRepository,
        typeof CustomEmojiService === "undefined" ? Object : CustomEmojiService,
        typeof DriveService === "undefined" ? Object : DriveService,
        typeof DownloadService === "undefined" ? Object : DownloadService,
        typeof QueueLoggerService === "undefined" ? Object : QueueLoggerService
    ])
], ImportCustomEmojisProcessorService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uL3NyYy9xdWV1ZS9wcm9jZXNzb3JzL0ltcG9ydEN1c3RvbUVtb2ppc1Byb2Nlc3NvclNlcnZpY2UudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCAqIGFzIGZzIGZyb20gJ25vZGU6ZnMnO1xuaW1wb3J0IHsgSW5qZWN0LCBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHsgWmlwUmVhZGVyIH0gZnJvbSAnc2xhY2MnO1xuaW1wb3J0IHsgSXNOdWxsIH0gZnJvbSAndHlwZW9ybSc7XG5pbXBvcnQgeyBESSB9IGZyb20gJ0AvZGktc3ltYm9scy5qcyc7XG5pbXBvcnQgdHlwZSB7IEVtb2ppc1JlcG9zaXRvcnksIERyaXZlRmlsZXNSZXBvc2l0b3J5IH0gZnJvbSAnQC9tb2RlbHMvXy5qcyc7XG5pbXBvcnQgdHlwZSBMb2dnZXIgZnJvbSAnQC9sb2dnZXIuanMnO1xuaW1wb3J0IHsgQ3VzdG9tRW1vamlTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL0N1c3RvbUVtb2ppU2VydmljZS5qcyc7XG5pbXBvcnQgeyBjcmVhdGVUZW1wRGlyIH0gZnJvbSAnQC9taXNjL2NyZWF0ZS10ZW1wLmpzJztcbmltcG9ydCB7IERyaXZlU2VydmljZSB9IGZyb20gJ0AvY29yZS9Ecml2ZVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgRG93bmxvYWRTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL0Rvd25sb2FkU2VydmljZS5qcyc7XG5pbXBvcnQgeyBiaW5kVGhpcyB9IGZyb20gJ0AvZGVjb3JhdG9ycy5qcyc7XG5pbXBvcnQgeyBRdWV1ZUxvZ2dlclNlcnZpY2UgfSBmcm9tICcuLi9RdWV1ZUxvZ2dlclNlcnZpY2UuanMnO1xuaW1wb3J0IHR5cGUgKiBhcyBCdWxsIGZyb20gJ2J1bGxtcSc7XG5pbXBvcnQgdHlwZSB7IERiVXNlckltcG9ydEpvYkRhdGEgfSBmcm9tICcuLi90eXBlcy5qcyc7XG5cbi8vIFRPRE86IOWQjeWJjeihneeqgeaZguOBruWLleS9nOOCkumBuOOBueOCi+OCiOOBhuOBq+OBmeOCi1xuQEluamVjdGFibGUoKVxuZXhwb3J0IGNsYXNzIEltcG9ydEN1c3RvbUVtb2ppc1Byb2Nlc3NvclNlcnZpY2Uge1xuXHRwcml2YXRlIGxvZ2dlcjogTG9nZ2VyO1xuXG5cdGNvbnN0cnVjdG9yKFxuXHRcdEBJbmplY3QoREkuZHJpdmVGaWxlc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSBkcml2ZUZpbGVzUmVwb3NpdG9yeTogRHJpdmVGaWxlc1JlcG9zaXRvcnksXG5cblx0XHRASW5qZWN0KERJLmVtb2ppc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSBlbW9qaXNSZXBvc2l0b3J5OiBFbW9qaXNSZXBvc2l0b3J5LFxuXG5cdFx0cHJpdmF0ZSBjdXN0b21FbW9qaVNlcnZpY2U6IEN1c3RvbUVtb2ppU2VydmljZSxcblx0XHRwcml2YXRlIGRyaXZlU2VydmljZTogRHJpdmVTZXJ2aWNlLFxuXHRcdHByaXZhdGUgZG93bmxvYWRTZXJ2aWNlOiBEb3dubG9hZFNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBxdWV1ZUxvZ2dlclNlcnZpY2U6IFF1ZXVlTG9nZ2VyU2VydmljZSxcblx0KSB7XG5cdFx0dGhpcy5sb2dnZXIgPSB0aGlzLnF1ZXVlTG9nZ2VyU2VydmljZS5sb2dnZXIuY3JlYXRlU3ViTG9nZ2VyKCdpbXBvcnQtY3VzdG9tLWVtb2ppcycpO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyBwcm9jZXNzKGpvYjogQnVsbC5Kb2I8RGJVc2VySW1wb3J0Sm9iRGF0YT4pOiBQcm9taXNlPHZvaWQ+IHtcblx0XHR0aGlzLmxvZ2dlci5pbmZvKCdJbXBvcnRpbmcgY3VzdG9tIGVtb2ppcyAuLi4nKTtcblxuXHRcdGNvbnN0IGZpbGUgPSBhd2FpdCB0aGlzLmRyaXZlRmlsZXNSZXBvc2l0b3J5LmZpbmRPbmVCeSh7XG5cdFx0XHRpZDogam9iLmRhdGEuZmlsZUlkLFxuXHRcdH0pO1xuXHRcdGlmIChmaWxlID09IG51bGwpIHtcblx0XHRcdHJldHVybjtcblx0XHR9XG5cblx0XHRjb25zdCBbcGF0aCwgY2xlYW51cF0gPSBhd2FpdCBjcmVhdGVUZW1wRGlyKCk7XG5cblx0XHR0aGlzLmxvZ2dlci5pbmZvKGBUZW1wIGRpciBpcyAke3BhdGh9YCk7XG5cblx0XHRjb25zdCBkZXN0UGF0aCA9IHBhdGggKyAnL2Vtb2ppcy56aXAnO1xuXG5cdFx0dHJ5IHtcblx0XHRcdGZzLndyaXRlRmlsZVN5bmMoZGVzdFBhdGgsICcnLCAnYmluYXJ5Jyk7XG5cdFx0XHRhd2FpdCB0aGlzLmRvd25sb2FkU2VydmljZS5kb3dubG9hZFVybChmaWxlLnVybCwgZGVzdFBhdGgpO1xuXHRcdH0gY2F0Y2ggKGUpIHsgLy8gVE9ETzog5L2V5bqm44GL5YaN6Kmm6KGMXG5cdFx0XHRpZiAoZSBpbnN0YW5jZW9mIEVycm9yIHx8IHR5cGVvZiBlID09PSAnc3RyaW5nJykge1xuXHRcdFx0XHR0aGlzLmxvZ2dlci5lcnJvcihlKTtcblx0XHRcdH1cblx0XHRcdHRocm93IGU7XG5cdFx0fVxuXG5cdFx0Y29uc3Qgb3V0cHV0UGF0aCA9IHBhdGggKyAnL2Vtb2ppcyc7XG5cdFx0dHJ5IHtcblx0XHRcdHRoaXMubG9nZ2VyLnN1Y2MoYFVuemlwcGluZyB0byAke291dHB1dFBhdGh9YCk7XG5cdFx0XHRaaXBSZWFkZXIud2l0aERlc3RpbmF0aW9uUGF0aChvdXRwdXRQYXRoKS52aWFCdWZmZXIoYXdhaXQgZnMucHJvbWlzZXMucmVhZEZpbGUoZGVzdFBhdGgpKTtcblx0XHRcdGNvbnN0IG1ldGFSYXcgPSBmcy5yZWFkRmlsZVN5bmMob3V0cHV0UGF0aCArICcvbWV0YS5qc29uJywgJ3V0Zi04Jyk7XG5cdFx0XHRjb25zdCBtZXRhID0gSlNPTi5wYXJzZShtZXRhUmF3KTtcblxuXHRcdFx0Zm9yIChjb25zdCByZWNvcmQgb2YgbWV0YS5lbW9qaXMpIHtcblx0XHRcdFx0aWYgKCFyZWNvcmQuZG93bmxvYWRlZCkgY29udGludWU7XG5cdFx0XHRcdGlmICghL15bYS16QS1aMC05X10rPyhbYS16QS1aMC05XFwuXSspPyQvLnRlc3QocmVjb3JkLmZpbGVOYW1lKSkge1xuXHRcdFx0XHRcdHRoaXMubG9nZ2VyLmVycm9yKGBpbnZhbGlkIGZpbGVuYW1lOiAke3JlY29yZC5maWxlTmFtZX1gKTtcblx0XHRcdFx0XHRjb250aW51ZTtcblx0XHRcdFx0fVxuXHRcdFx0XHRjb25zdCBlbW9qaUluZm8gPSByZWNvcmQuZW1vamk7XG5cdFx0XHRcdGlmICghL15bYS16QS1aMC05X10rJC8udGVzdChlbW9qaUluZm8ubmFtZSkpIHtcblx0XHRcdFx0XHR0aGlzLmxvZ2dlci5lcnJvcihgaW52YWxpZCBlbW9qaW5hbWU6ICR7ZW1vamlJbmZvLm5hbWV9YCk7XG5cdFx0XHRcdFx0Y29udGludWU7XG5cdFx0XHRcdH1cblx0XHRcdFx0Y29uc3QgZW1vamlQYXRoID0gb3V0cHV0UGF0aCArICcvJyArIHJlY29yZC5maWxlTmFtZTtcblx0XHRcdFx0YXdhaXQgdGhpcy5lbW9qaXNSZXBvc2l0b3J5LmRlbGV0ZSh7XG5cdFx0XHRcdFx0bmFtZTogZW1vamlJbmZvLm5hbWUsXG5cdFx0XHRcdFx0aG9zdDogSXNOdWxsKCksXG5cdFx0XHRcdH0pO1xuXG5cdFx0XHRcdHRyeSB7XG5cdFx0XHRcdFx0Y29uc3QgZHJpdmVGaWxlID0gYXdhaXQgdGhpcy5kcml2ZVNlcnZpY2UuYWRkRmlsZSh7XG5cdFx0XHRcdFx0XHR1c2VyOiBudWxsLFxuXHRcdFx0XHRcdFx0cGF0aDogZW1vamlQYXRoLFxuXHRcdFx0XHRcdFx0bmFtZTogcmVjb3JkLmZpbGVOYW1lLFxuXHRcdFx0XHRcdFx0Zm9yY2U6IHRydWUsXG5cdFx0XHRcdFx0fSk7XG5cdFx0XHRcdFx0YXdhaXQgdGhpcy5jdXN0b21FbW9qaVNlcnZpY2UuYWRkKHtcblx0XHRcdFx0XHRcdG9yaWdpbmFsVXJsOiBkcml2ZUZpbGUudXJsLFxuXHRcdFx0XHRcdFx0cHVibGljVXJsOiBkcml2ZUZpbGUud2VicHVibGljVXJsID8/IGRyaXZlRmlsZS51cmwsXG5cdFx0XHRcdFx0XHRmaWxlVHlwZTogZHJpdmVGaWxlLndlYnB1YmxpY1R5cGUgPz8gZHJpdmVGaWxlLnR5cGUsXG5cdFx0XHRcdFx0XHRuYW1lOiBlbW9qaUluZm8ubmFtZSxcblx0XHRcdFx0XHRcdGNhdGVnb3J5OiBlbW9qaUluZm8uY2F0ZWdvcnksXG5cdFx0XHRcdFx0XHRob3N0OiBudWxsLFxuXHRcdFx0XHRcdFx0YWxpYXNlczogZW1vamlJbmZvLmFsaWFzZXMsXG5cdFx0XHRcdFx0XHRsaWNlbnNlOiBlbW9qaUluZm8ubGljZW5zZSxcblx0XHRcdFx0XHRcdGlzU2Vuc2l0aXZlOiBlbW9qaUluZm8uaXNTZW5zaXRpdmUsXG5cdFx0XHRcdFx0XHRsb2NhbE9ubHk6IGVtb2ppSW5mby5sb2NhbE9ubHksXG5cdFx0XHRcdFx0XHRyb2xlSWRzVGhhdENhbkJlVXNlZFRoaXNFbW9qaUFzUmVhY3Rpb246IFtdLFxuXHRcdFx0XHRcdH0pO1xuXHRcdFx0XHR9IGNhdGNoIChlKSB7XG5cdFx0XHRcdFx0aWYgKGUgaW5zdGFuY2VvZiBFcnJvciB8fCB0eXBlb2YgZSA9PT0gJ3N0cmluZycpIHtcblx0XHRcdFx0XHRcdHRoaXMubG9nZ2VyLmVycm9yKGBjb3VsZG4ndCBpbXBvcnQgJHtlbW9qaVBhdGh9IGZvciAke2Vtb2ppSW5mby5uYW1lfTogJHtlfWApO1xuXHRcdFx0XHRcdH1cblx0XHRcdFx0XHRjb250aW51ZTtcblx0XHRcdFx0fVxuXHRcdFx0fVxuXG5cdFx0XHRjbGVhbnVwKCk7XG5cblx0XHRcdHRoaXMubG9nZ2VyLnN1Y2MoJ0ltcG9ydGVkJyk7XG5cdFx0fSBjYXRjaCAoZSkge1xuXHRcdFx0aWYgKGUgaW5zdGFuY2VvZiBFcnJvciB8fCB0eXBlb2YgZSA9PT0gJ3N0cmluZycpIHtcblx0XHRcdFx0dGhpcy5sb2dnZXIuZXJyb3IoZSk7XG5cdFx0XHR9XG5cdFx0XHRjbGVhbnVwKCk7XG5cdFx0XHR0aHJvdyBlO1xuXHRcdH1cblx0fVxufVxuIl0sIm5hbWVzIjpbImZzIiwiSW5qZWN0IiwiSW5qZWN0YWJsZSIsIlppcFJlYWRlciIsIklzTnVsbCIsIkRJIiwiQ3VzdG9tRW1vamlTZXJ2aWNlIiwiY3JlYXRlVGVtcERpciIsIkRyaXZlU2VydmljZSIsIkRvd25sb2FkU2VydmljZSIsImJpbmRUaGlzIiwiUXVldWVMb2dnZXJTZXJ2aWNlIiwiSW1wb3J0Q3VzdG9tRW1vamlzUHJvY2Vzc29yU2VydmljZSIsImxvZ2dlciIsImRyaXZlRmlsZXNSZXBvc2l0b3J5IiwiZW1vamlzUmVwb3NpdG9yeSIsImN1c3RvbUVtb2ppU2VydmljZSIsImRyaXZlU2VydmljZSIsImRvd25sb2FkU2VydmljZSIsInF1ZXVlTG9nZ2VyU2VydmljZSIsImNyZWF0ZVN1YkxvZ2dlciIsInByb2Nlc3MiLCJqb2IiLCJpbmZvIiwiZmlsZSIsImZpbmRPbmVCeSIsImlkIiwiZGF0YSIsImZpbGVJZCIsInBhdGgiLCJjbGVhbnVwIiwiZGVzdFBhdGgiLCJ3cml0ZUZpbGVTeW5jIiwiZG93bmxvYWRVcmwiLCJ1cmwiLCJlIiwiRXJyb3IiLCJlcnJvciIsIm91dHB1dFBhdGgiLCJzdWNjIiwid2l0aERlc3RpbmF0aW9uUGF0aCIsInZpYUJ1ZmZlciIsInByb21pc2VzIiwicmVhZEZpbGUiLCJtZXRhUmF3IiwicmVhZEZpbGVTeW5jIiwibWV0YSIsIkpTT04iLCJwYXJzZSIsInJlY29yZCIsImVtb2ppcyIsImRvd25sb2FkZWQiLCJ0ZXN0IiwiZmlsZU5hbWUiLCJlbW9qaUluZm8iLCJlbW9qaSIsIm5hbWUiLCJlbW9qaVBhdGgiLCJkZWxldGUiLCJob3N0IiwiZHJpdmVGaWxlIiwiYWRkRmlsZSIsInVzZXIiLCJmb3JjZSIsImFkZCIsIm9yaWdpbmFsVXJsIiwicHVibGljVXJsIiwid2VicHVibGljVXJsIiwiZmlsZVR5cGUiLCJ3ZWJwdWJsaWNUeXBlIiwidHlwZSIsImNhdGVnb3J5IiwiYWxpYXNlcyIsImxpY2Vuc2UiLCJpc1NlbnNpdGl2ZSIsImxvY2FsT25seSIsInJvbGVJZHNUaGF0Q2FuQmVVc2VkVGhpc0Vtb2ppQXNSZWFjdGlvbiJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxZQUFZQSxRQUFRLFVBQVU7QUFDOUIsU0FBU0MsTUFBTSxFQUFFQyxVQUFVLFFBQVEsaUJBQWlCO0FBQ3BELFNBQVNDLFNBQVMsUUFBUSxRQUFRO0FBQ2xDLFNBQVNDLE1BQU0sUUFBUSxVQUFVO0FBQ2pDLFNBQVNDLEVBQUUsUUFBUSxzQkFBa0I7QUFHckMsU0FBU0Msa0JBQWtCLFFBQVEsbUNBQStCO0FBQ2xFLFNBQVNDLGFBQWEsUUFBUSw0QkFBd0I7QUFDdEQsU0FBU0MsWUFBWSxRQUFRLDZCQUF5QjtBQUN0RCxTQUFTQyxlQUFlLFFBQVEsZ0NBQTRCO0FBQzVELFNBQVNDLFFBQVEsUUFBUSxzQkFBa0I7QUFDM0MsU0FBU0Msa0JBQWtCLFFBQVEsMkJBQTJCO0FBTTlELE9BQU8sTUFBTUM7Ozs7Ozs7SUFDSkMsT0FBZTtJQUV2QixZQUNDLEFBQ1FDLG9CQUEwQyxFQUVsRCxBQUNRQyxnQkFBa0MsRUFFMUMsQUFBUUMsa0JBQXNDLEVBQzlDLEFBQVFDLFlBQTBCLEVBQ2xDLEFBQVFDLGVBQWdDLEVBQ3hDLEFBQVFDLGtCQUFzQyxDQUM3QzthQVRPTCx1QkFBQUE7YUFHQUMsbUJBQUFBO2FBRUFDLHFCQUFBQTthQUNBQyxlQUFBQTthQUNBQyxrQkFBQUE7YUFDQUMscUJBQUFBO1FBRVIsSUFBSSxDQUFDTixNQUFNLEdBQUcsSUFBSSxDQUFDTSxrQkFBa0IsQ0FBQ04sTUFBTSxDQUFDTyxlQUFlLENBQUM7SUFDOUQ7SUFFQSxNQUNhQyxRQUFRQyxHQUFrQyxFQUFpQjtRQUN2RSxJQUFJLENBQUNULE1BQU0sQ0FBQ1UsSUFBSSxDQUFDO1FBRWpCLE1BQU1DLE9BQU8sTUFBTSxJQUFJLENBQUNWLG9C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