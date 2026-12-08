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
import { IsNull } from "typeorm";
import { format as dateFormat } from "date-fns";
import mime from "mime-types";
import archiver from "archiver";
import { DI } from "../../di-symbols.js";
import { DriveService } from "../../core/DriveService.js";
import { createTemp, createTempDir } from "../../misc/create-temp.js";
import { DownloadService } from "../../core/DownloadService.js";
import { NotificationService } from "../../core/NotificationService.js";
import { bindThis } from "../../decorators.js";
import { QueueLoggerService } from "../QueueLoggerService.js";
export class ExportCustomEmojisProcessorService {
    config;
    usersRepository;
    emojisRepository;
    driveService;
    downloadService;
    queueLoggerService;
    notificationService;
    logger;
    constructor(config, usersRepository, emojisRepository, driveService, downloadService, queueLoggerService, notificationService){
        this.config = config;
        this.usersRepository = usersRepository;
        this.emojisRepository = emojisRepository;
        this.driveService = driveService;
        this.downloadService = downloadService;
        this.queueLoggerService = queueLoggerService;
        this.notificationService = notificationService;
        this.logger = this.queueLoggerService.logger.createSubLogger('export-custom-emojis');
    }
    async process(job) {
        this.logger.info('Exporting custom emojis ...');
        const user = await this.usersRepository.findOneBy({
            id: job.data.user.id
        });
        if (user == null) {
            return;
        }
        const [path, cleanup] = await createTempDir();
        this.logger.info(`Temp dir is ${path}`);
        const metaPath = path + '/meta.json';
        fs.writeFileSync(metaPath, '', 'utf-8');
        const metaStream = fs.createWriteStream(metaPath, {
            flags: 'a'
        });
        const writeMeta = (text)=>{
            return new Promise((res, rej)=>{
                metaStream.write(text, (err)=>{
                    if (err) {
                        this.logger.error(err);
                        rej(err);
                    } else {
                        res();
                    }
                });
            });
        };
        await writeMeta(`{"metaVersion":2,"host":"${this.config.host}","exportedAt":"${new Date().toString()}","emojis":[`);
        const customEmojis = await this.emojisRepository.find({
            where: {
                host: IsNull()
            },
            order: {
                id: 'ASC'
            }
        });
        for (const emoji of customEmojis){
            if (!/^[a-zA-Z0-9_]+$/.test(emoji.name)) {
                this.logger.error(`invalid emoji name: ${emoji.name}`);
                continue;
            }
            const ext = mime.extension(emoji.type ?? 'image/png');
            const fileName = emoji.name + (ext ? '.' + ext : '');
            const emojiPath = path + '/' + fileName;
            fs.writeFileSync(emojiPath, '', 'binary');
            let downloaded = false;
            try {
                await this.downloadService.downloadUrl(emoji.originalUrl, emojiPath);
                downloaded = true;
            } catch (e) {
                this.logger.error(e instanceof Error ? e : new Error(e));
            }
            if (!downloaded) {
                fs.unlinkSync(emojiPath);
            }
            const content = JSON.stringify({
                fileName: fileName,
                downloaded: downloaded,
                emoji: emoji
            });
            const isFirst = customEmojis.indexOf(emoji) === 0;
            await writeMeta(isFirst ? content : ',\n' + content);
        }
        await writeMeta(']}');
        metaStream.end();
        // Create archive
        const [archivePath, archiveCleanup] = await createTemp();
        await new Promise((resolve)=>{
            const archiveStream = fs.createWriteStream(archivePath);
            const archive = archiver('zip', {
                zlib: {
                    level: 0
                }
            });
            archiveStream.on('close', async ()=>{
                this.logger.succ(`Exported to: ${archivePath}`);
                const fileName = 'custom-emojis-' + dateFormat(new Date(), 'yyyy-MM-dd-HH-mm-ss') + '.zip';
                const driveFile = await this.driveService.addFile({
                    user,
                    path: archivePath,
                    name: fileName,
                    force: true
                });
                this.logger.succ(`Exported to: ${driveFile.id}`);
                this.notificationService.createNotification(user.id, 'exportCompleted', {
                    exportedEntity: 'customEmoji',
                    fileId: driveFile.id
                });
                cleanup();
                archiveCleanup();
                resolve();
            });
            archive.pipe(archiveStream);
            archive.directory(path, false);
            archive.finalize();
        });
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof Bull === "undefined" || typeof Bull.Job === "undefined" ? Object : Bull.Job
    ]),
    _ts_metadata("design:returntype", Promise)
], ExportCustomEmojisProcessorService.prototype, "process", null);
ExportCustomEmojisProcessorService = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.config)),
    _ts_param(1, Inject(DI.usersRepository)),
    _ts_param(2, Inject(DI.emojisRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof Config === "undefined" ? Object : Config,
        typeof UsersRepository === "undefined" ? Object : UsersRepository,
        typeof EmojisRepository === "undefined" ? Object : EmojisRepository,
        typeof DriveService === "undefined" ? Object : DriveService,
        typeof DownloadService === "undefined" ? Object : DownloadService,
        typeof QueueLoggerService === "undefined" ? Object : QueueLoggerService,
        typeof NotificationService === "undefined" ? Object : NotificationService
    ])
], ExportCustomEmojisProcessorService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uL3NyYy9xdWV1ZS9wcm9jZXNzb3JzL0V4cG9ydEN1c3RvbUVtb2ppc1Byb2Nlc3NvclNlcnZpY2UudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCAqIGFzIGZzIGZyb20gJ25vZGU6ZnMnO1xuaW1wb3J0IHsgSW5qZWN0LCBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHsgSXNOdWxsIH0gZnJvbSAndHlwZW9ybSc7XG5pbXBvcnQgeyBmb3JtYXQgYXMgZGF0ZUZvcm1hdCB9IGZyb20gJ2RhdGUtZm5zJztcbmltcG9ydCBtaW1lIGZyb20gJ21pbWUtdHlwZXMnO1xuaW1wb3J0IGFyY2hpdmVyIGZyb20gJ2FyY2hpdmVyJztcbmltcG9ydCB7IERJIH0gZnJvbSAnQC9kaS1zeW1ib2xzLmpzJztcbmltcG9ydCB0eXBlIHsgRW1vamlzUmVwb3NpdG9yeSwgVXNlcnNSZXBvc2l0b3J5IH0gZnJvbSAnQC9tb2RlbHMvXy5qcyc7XG5pbXBvcnQgdHlwZSB7IENvbmZpZyB9IGZyb20gJ0AvY29uZmlnLmpzJztcbmltcG9ydCB0eXBlIExvZ2dlciBmcm9tICdAL2xvZ2dlci5qcyc7XG5pbXBvcnQgeyBEcml2ZVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvRHJpdmVTZXJ2aWNlLmpzJztcbmltcG9ydCB7IGNyZWF0ZVRlbXAsIGNyZWF0ZVRlbXBEaXIgfSBmcm9tICdAL21pc2MvY3JlYXRlLXRlbXAuanMnO1xuaW1wb3J0IHsgRG93bmxvYWRTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL0Rvd25sb2FkU2VydmljZS5qcyc7XG5pbXBvcnQgeyBOb3RpZmljYXRpb25TZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL05vdGlmaWNhdGlvblNlcnZpY2UuanMnO1xuaW1wb3J0IHsgYmluZFRoaXMgfSBmcm9tICdAL2RlY29yYXRvcnMuanMnO1xuaW1wb3J0IHsgUXVldWVMb2dnZXJTZXJ2aWNlIH0gZnJvbSAnLi4vUXVldWVMb2dnZXJTZXJ2aWNlLmpzJztcbmltcG9ydCB0eXBlICogYXMgQnVsbCBmcm9tICdidWxsbXEnO1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgY2xhc3MgRXhwb3J0Q3VzdG9tRW1vamlzUHJvY2Vzc29yU2VydmljZSB7XG5cdHByaXZhdGUgbG9nZ2VyOiBMb2dnZXI7XG5cblx0Y29uc3RydWN0b3IoXG5cdFx0QEluamVjdChESS5jb25maWcpXG5cdFx0cHJpdmF0ZSBjb25maWc6IENvbmZpZyxcblxuXHRcdEBJbmplY3QoREkudXNlcnNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgdXNlcnNSZXBvc2l0b3J5OiBVc2Vyc1JlcG9zaXRvcnksXG5cblx0XHRASW5qZWN0KERJLmVtb2ppc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSBlbW9qaXNSZXBvc2l0b3J5OiBFbW9qaXNSZXBvc2l0b3J5LFxuXG5cdFx0cHJpdmF0ZSBkcml2ZVNlcnZpY2U6IERyaXZlU2VydmljZSxcblx0XHRwcml2YXRlIGRvd25sb2FkU2VydmljZTogRG93bmxvYWRTZXJ2aWNlLFxuXHRcdHByaXZhdGUgcXVldWVMb2dnZXJTZXJ2aWNlOiBRdWV1ZUxvZ2dlclNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBub3RpZmljYXRpb25TZXJ2aWNlOiBOb3RpZmljYXRpb25TZXJ2aWNlLFxuXHQpIHtcblx0XHR0aGlzLmxvZ2dlciA9IHRoaXMucXVldWVMb2dnZXJTZXJ2aWNlLmxvZ2dlci5jcmVhdGVTdWJMb2dnZXIoJ2V4cG9ydC1jdXN0b20tZW1vamlzJyk7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIHByb2Nlc3Moam9iOiBCdWxsLkpvYik6IFByb21pc2U8dm9pZD4ge1xuXHRcdHRoaXMubG9nZ2VyLmluZm8oJ0V4cG9ydGluZyBjdXN0b20gZW1vamlzIC4uLicpO1xuXG5cdFx0Y29uc3QgdXNlciA9IGF3YWl0IHRoaXMudXNlcnNSZXBvc2l0b3J5LmZpbmRPbmVCeSh7IGlkOiBqb2IuZGF0YS51c2VyLmlkIH0pO1xuXHRcdGlmICh1c2VyID09IG51bGwpIHtcblx0XHRcdHJldHVybjtcblx0XHR9XG5cblx0XHRjb25zdCBbcGF0aCwgY2xlYW51cF0gPSBhd2FpdCBjcmVhdGVUZW1wRGlyKCk7XG5cblx0XHR0aGlzLmxvZ2dlci5pbmZvKGBUZW1wIGRpciBpcyAke3BhdGh9YCk7XG5cblx0XHRjb25zdCBtZXRhUGF0aCA9IHBhdGggKyAnL21ldGEuanNvbic7XG5cblx0XHRmcy53cml0ZUZpbGVTeW5jKG1ldGFQYXRoLCAnJywgJ3V0Zi04Jyk7XG5cblx0XHRjb25zdCBtZXRhU3RyZWFtID0gZnMuY3JlYXRlV3JpdGVTdHJlYW0obWV0YVBhdGgsIHsgZmxhZ3M6ICdhJyB9KTtcblxuXHRcdGNvbnN0IHdyaXRlTWV0YSA9ICh0ZXh0OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+ID0+IHtcblx0XHRcdHJldHVybiBuZXcgUHJvbWlzZTx2b2lkPigocmVzLCByZWopID0+IHtcblx0XHRcdFx0bWV0YVN0cmVhbS53cml0ZSh0ZXh0LCBlcnIgPT4ge1xuXHRcdFx0XHRcdGlmIChlcnIpIHtcblx0XHRcdFx0XHRcdHRoaXMubG9nZ2VyLmVycm9yKGVycik7XG5cdFx0XHRcdFx0XHRyZWooZXJyKTtcblx0XHRcdFx0XHR9IGVsc2Uge1xuXHRcdFx0XHRcdFx0cmVzKCk7XG5cdFx0XHRcdFx0fVxuXHRcdFx0XHR9KTtcblx0XHRcdH0pO1xuXHRcdH07XG5cblx0XHRhd2FpdCB3cml0ZU1ldGEoYHtcIm1ldGFWZXJzaW9uXCI6MixcImhvc3RcIjpcIiR7dGhpcy5jb25maWcuaG9zdH1cIixcImV4cG9ydGVkQXRcIjpcIiR7bmV3IERhdGUoKS50b1N0cmluZygpfVwiLFwiZW1vamlzXCI6W2ApO1xuXG5cdFx0Y29uc3QgY3VzdG9tRW1vamlzID0gYXdhaXQgdGhpcy5lbW9qaXNSZXBvc2l0b3J5LmZpbmQoe1xuXHRcdFx0d2hlcmU6IHtcblx0XHRcdFx0aG9zdDogSXNOdWxsKCksXG5cdFx0XHR9LFxuXHRcdFx0b3JkZXI6IHtcblx0XHRcdFx0aWQ6ICdBU0MnLFxuXHRcdFx0fSxcblx0XHR9KTtcblxuXHRcdGZvciAoY29uc3QgZW1vamkgb2YgY3VzdG9tRW1vamlzKSB7XG5cdFx0XHRpZiAoIS9eW2EtekEtWjAtOV9dKyQvLnRlc3QoZW1vamkubmFtZSkpIHtcblx0XHRcdFx0dGhpcy5sb2dnZXIuZXJyb3IoYGludmFsaWQgZW1vamkgbmFtZTogJHtlbW9qaS5uYW1lfWApO1xuXHRcdFx0XHRjb250aW51ZTtcblx0XHRcdH1cblx0XHRcdGNvbnN0IGV4dCA9IG1pbWUuZXh0ZW5zaW9uKGVtb2ppLnR5cGUgPz8gJ2ltYWdlL3BuZycpO1xuXHRcdFx0Y29uc3QgZmlsZU5hbWUgPSBlbW9qaS5uYW1lICsgKGV4dCA/ICcuJyArIGV4dCA6ICcnKTtcblx0XHRcdGNvbnN0IGVtb2ppUGF0aCA9IHBhdGggKyAnLycgKyBmaWxlTmFtZTtcblx0XHRcdGZzLndyaXRlRmlsZVN5bmMoZW1vamlQYXRoLCAnJywgJ2JpbmFyeScpO1xuXHRcdFx0bGV0IGRvd25sb2FkZWQgPSBmYWxzZTtcblxuXHRcdFx0dHJ5IHtcblx0XHRcdFx0YXdhaXQgdGhpcy5kb3dubG9hZFNlcnZpY2UuZG93bmxvYWRVcmwoZW1vamkub3JpZ2luYWxVcmwsIGVtb2ppUGF0aCk7XG5cdFx0XHRcdGRvd25sb2FkZWQgPSB0cnVlO1xuXHRcdFx0fSBjYXRjaCAoZSkgeyAvLyBUT0RPOiDkvZXluqbjgYvlho3oqabooYxcblx0XHRcdFx0dGhpcy5sb2dnZXIuZXJyb3IoZSBpbnN0YW5jZW9mIEVycm9yID8gZSA6IG5ldyBFcnJvcihlIGFzIHN0cmluZykpO1xuXHRcdFx0fVxuXG5cdFx0XHRpZiAoIWRvd25sb2FkZWQpIHtcblx0XHRcdFx0ZnMudW5saW5rU3luYyhlbW9qaVBhdGgpO1xuXHRcdFx0fVxuXG5cdFx0XHRjb25zdCBjb250ZW50ID0gSlNPTi5zdHJpbmdpZnkoe1xuXHRcdFx0XHRmaWxlTmFtZTogZmlsZU5hbWUsXG5cdFx0XHRcdGRvd25sb2FkZWQ6IGRvd25sb2FkZWQsXG5cdFx0XHRcdGVtb2ppOiBlbW9qaSxcblx0XHRcdH0pO1xuXHRcdFx0Y29uc3QgaXNGaXJzdCA9IGN1c3RvbUVtb2ppcy5pbmRleE9mKGVtb2ppKSA9PT0gMDtcblxuXHRcdFx0YXdhaXQgd3JpdGVNZXRhKGlzRmlyc3QgPyBjb250ZW50IDogJyxcXG4nICsgY29udGVudCk7XG5cdFx0fVxuXG5cdFx0YXdhaXQgd3JpdGVNZXRhKCddfScpO1xuXG5cdFx0bWV0YVN0cmVhbS5lbmQoKTtcblxuXHRcdC8vIENyZWF0ZSBhcmNoaXZlXG5cdFx0Y29uc3QgW2FyY2hpdmVQYXRoLCBhcmNoaXZlQ2xlYW51cF0gPSBhd2FpdCBjcmVhdGVUZW1wKCk7XG5cdFx0YXdhaXQgbmV3IFByb21pc2U8dm9pZD4oKHJlc29sdmUpID0+IHtcblx0XHRcdGNvbnN0IGFyY2hpdmVTdHJlYW0gPSBmcy5jcmVhdGVXcml0ZVN0cmVhbShhcmNoaXZlUGF0aCk7XG5cdFx0XHRjb25zdCBhcmNoaXZlID0gYXJjaGl2ZXIoJ3ppcCcsIHtcblx0XHRcdFx0emxpYjogeyBsZXZlbDogMCB9LFxuXHRcdFx0fSk7XG5cdFx0XHRhcmNoaXZlU3RyZWFtLm9uKCdjbG9zZScsIGFzeW5jICgpID0+IHtcblx0XHRcdFx0dGhpcy5sb2dnZXIuc3VjYyhgRXhwb3J0ZWQgdG86ICR7YXJjaGl2ZVBhdGh9YCk7XG5cblx0XHRcdFx0Y29uc3QgZmlsZU5hbWUgPSAnY3VzdG9tLWVtb2ppcy0nICsgZGF0ZUZvcm1hdChuZXcgRGF0ZSgpLCAneXl5eS1NTS1kZC1ISC1tbS1zcycpICsgJy56aXAnO1xuXHRcdFx0XHRjb25zdCBkcml2ZUZpbGUgPSBhd2FpdCB0aGlzLmRyaXZlU2VydmljZS5hZGRGaWxlKHsgdXNlciwgcGF0aDogYXJjaGl2ZVBhdGgsIG5hbWU6IGZpbGVOYW1lLCBmb3JjZTogdHJ1ZSB9KTtcblxuXHRcdFx0XHR0aGlzLmxvZ2dlci5zdWNjKGBFeHBvcnRlZCB0bzogJHtkcml2ZUZpbGUuaWR9YCk7XG5cblx0XHRcdFx0dGhpcy5ub3RpZmljYXRpb25TZXJ2aWNlLmNyZWF0ZU5vdGlmaWNhdGlvbih1c2VyLmlkLCAnZXhwb3J0Q29tcGxldGVkJywge1xuXHRcdFx0XHRcdGV4cG9ydGVkRW50aXR5OiAnY3VzdG9tRW1vamknLFxuXHRcdFx0XHRcdGZpbGVJZDogZHJpdmVGaWxlLmlkLFxuXHRcdFx0XHR9KTtcblxuXHRcdFx0XHRjbGVhbnVwKCk7XG5cdFx0XHRcdGFyY2hpdmVDbGVhbnVwKCk7XG5cdFx0XHRcdHJlc29sdmUoKTtcblx0XHRcdH0pO1xuXHRcdFx0YXJjaGl2ZS5waXBlKGFyY2hpdmVTdHJlYW0pO1xuXHRcdFx0YXJjaGl2ZS5kaXJlY3RvcnkocGF0aCwgZmFsc2UpO1xuXHRcdFx0YXJjaGl2ZS5maW5hbGl6ZSgpO1xuXHRcdH0pO1xuXHR9XG59XG4iXSwibmFtZXMiOlsiZnMiLCJJbmplY3QiLCJJbmplY3RhYmxlIiwiSXNOdWxsIiwiZm9ybWF0IiwiZGF0ZUZvcm1hdCIsIm1pbWUiLCJhcmNoaXZlciIsIkRJIiwiRHJpdmVTZXJ2aWNlIiwiY3JlYXRlVGVtcCIsImNyZWF0ZVRlbXBEaXIiLCJEb3dubG9hZFNlcnZpY2UiLCJOb3RpZmljYXRpb25TZXJ2aWNlIiwiYmluZFRoaXMiLCJRdWV1ZUxvZ2dlclNlcnZpY2UiLCJFeHBvcnRDdXN0b21FbW9qaXNQcm9jZXNzb3JTZXJ2aWNlIiwibG9nZ2VyIiwiY29uZmlnIiwidXNlcnNSZXBvc2l0b3J5IiwiZW1vamlzUmVwb3NpdG9yeSIsImRyaXZlU2VydmljZSIsImRvd25sb2FkU2VydmljZSIsInF1ZXVlTG9nZ2VyU2VydmljZSIsIm5vdGlmaWNhdGlvblNlcnZpY2UiLCJjcmVhdGVTdWJMb2dnZXIiLCJwcm9jZXNzIiwiam9iIiwiaW5mbyIsInVzZXIiLCJmaW5kT25lQnkiLCJpZCIsImRhdGEiLCJwYXRoIiwiY2xlYW51cCIsIm1ldGFQYXRoIiwid3JpdGVGaWxlU3luYyIsIm1ldGFTdHJlYW0iLCJjcmVhdGVXcml0ZVN0cmVhbSIsImZsYWdzIiwid3JpdGVNZXRhIiwidGV4dCIsIlByb21pc2UiLCJyZXMiLCJyZWoiLCJ3cml0ZSIsImVyciIsImVycm9yIiwiaG9zdCIsIkRhdGUiLCJ0b1N0cmluZyIsImN1c3RvbUVtb2ppcyIsImZpbmQiLCJ3aGVyZSIsIm9yZGVyIiwiZW1vamkiLCJ0ZXN0IiwibmFtZSIsImV4dCIsImV4dGVuc2lvbiIsInR5cGUiLCJmaWxlTmFtZSIsImVtb2ppUGF0aCIsImRvd25sb2FkZWQiLCJkb3dubG9hZFVybCIsIm9yaWdpbmFsVXJsIiwiZSIsIkVycm9yIiwidW5saW5rU3luYyIsImNvbnRlbnQiLCJKU09OIiwic3RyaW5naWZ5IiwiaXNGaXJzdCIsImluZGV4T2YiLCJlbmQiLCJhcmNoaXZlUGF0aCIsImFyY2hpdmVDbGVhbnVwIiwicmVzb2x2ZSIsImFyY2hpdmVTdHJlYW0iLCJhcmNoaXZlIiwiemxpYiIsImxldmVsIiwib24iLCJzdWNjIiwiZHJpdmVGaWxlIiwiYWRkRmlsZSIsImZvcmNlIiwiY3JlYXRlTm90aWZpY2F0aW9uIiwiZXhwb3J0ZWRFbnRpdHkiLCJmaWxlSWQiLCJwaXBlIiwiZGlyZWN0b3J5IiwiZmluYWxpemUiXSwibWFwcGluZ3MiOiI7Ozs7Ozs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsWUFBWUEsUUFBUSxVQUFVO0FBQzlCLFNBQVNDLE1BQU0sRUFBRUMsVUFBVSxRQUFRLGlCQUFpQjtBQUNwRCxTQUFTQyxNQUFNLFFBQVEsVUFBVTtBQUNqQyxTQUFTQyxVQUFVQyxVQUFVLFFBQVEsV0FBVztBQUNoRCxPQUFPQyxVQUFVLGFBQWE7QUFDOUIsT0FBT0MsY0FBYyxXQUFXO0FBQ2hDLFNBQVNDLEVBQUUsUUFBUSxzQkFBa0I7QUFJckMsU0FBU0MsWUFBWSxRQUFRLDZCQUF5QjtBQUN0RCxTQUFTQyxVQUFVLEVBQUVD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