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
import { MoreThan } from "typeorm";
import { format as dateFormat } from "date-fns";
import { DI } from "../../di-symbols.js";
import { DriveService } from "../../core/DriveService.js";
import { createTemp } from "../../misc/create-temp.js";
import { UtilityService } from "../../core/UtilityService.js";
import { NotificationService } from "../../core/NotificationService.js";
import { bindThis } from "../../decorators.js";
import { QueueLoggerService } from "../QueueLoggerService.js";
export class ExportBlockingProcessorService {
    usersRepository;
    blockingsRepository;
    utilityService;
    notificationService;
    driveService;
    queueLoggerService;
    logger;
    constructor(usersRepository, blockingsRepository, utilityService, notificationService, driveService, queueLoggerService){
        this.usersRepository = usersRepository;
        this.blockingsRepository = blockingsRepository;
        this.utilityService = utilityService;
        this.notificationService = notificationService;
        this.driveService = driveService;
        this.queueLoggerService = queueLoggerService;
        this.logger = this.queueLoggerService.logger.createSubLogger('export-blocking');
    }
    async process(job) {
        this.logger.info(`Exporting blocking of ${job.data.user.id} ...`);
        const user = await this.usersRepository.findOneBy({
            id: job.data.user.id
        });
        if (user == null) {
            return;
        }
        // Create temp file
        const [path, cleanup] = await createTemp();
        this.logger.info(`Temp file is ${path}`);
        try {
            const stream = fs.createWriteStream(path, {
                flags: 'a'
            });
            let exportedCount = 0;
            let cursor = null;
            const total = await this.blockingsRepository.countBy({
                blockerId: user.id
            });
            while(true){
                const blockings = await this.blockingsRepository.find({
                    where: {
                        blockerId: user.id,
                        ...cursor ? {
                            id: MoreThan(cursor)
                        } : {}
                    },
                    take: 100,
                    order: {
                        id: 1
                    }
                });
                if (blockings.length === 0) {
                    job.updateProgress(100);
                    break;
                }
                cursor = blockings.at(-1)?.id ?? null;
                for (const block of blockings){
                    const u = await this.usersRepository.findOneBy({
                        id: block.blockeeId
                    });
                    if (u == null) {
                        exportedCount++;
                        continue;
                    }
                    const content = this.utilityService.getFullApAccount(u.username, u.host);
                    await new Promise((res, rej)=>{
                        stream.write(content + '\n', (err)=>{
                            if (err) {
                                this.logger.error(err);
                                rej(err);
                            } else {
                                res();
                            }
                        });
                    });
                    exportedCount++;
                }
                job.updateProgress(exportedCount / total * 100);
            }
            stream.end();
            this.logger.succ(`Exported to: ${path}`);
            const fileName = 'blocking-' + dateFormat(new Date(), 'yyyy-MM-dd-HH-mm-ss') + '.csv';
            const driveFile = await this.driveService.addFile({
                user,
                path,
                name: fileName,
                force: true,
                ext: 'csv'
            });
            this.logger.succ(`Exported to: ${driveFile.id}`);
            this.notificationService.createNotification(user.id, 'exportCompleted', {
                exportedEntity: 'blocking',
                fileId: driveFile.id
            });
        } finally{
            cleanup();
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
], ExportBlockingProcessorService.prototype, "process", null);
ExportBlockingProcessorService = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.usersRepository)),
    _ts_param(1, Inject(DI.blockingsRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof UsersRepository === "undefined" ? Object : UsersRepository,
        typeof BlockingsRepository === "undefined" ? Object : BlockingsRepository,
        typeof UtilityService === "undefined" ? Object : UtilityService,
        typeof NotificationService === "undefined" ? Object : NotificationService,
        typeof DriveService === "undefined" ? Object : DriveService,
        typeof QueueLoggerService === "undefined" ? Object : QueueLoggerService
    ])
], ExportBlockingProcessorService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uL3NyYy9xdWV1ZS9wcm9jZXNzb3JzL0V4cG9ydEJsb2NraW5nUHJvY2Vzc29yU2VydmljZS50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0ICogYXMgZnMgZnJvbSAnbm9kZTpmcyc7XG5pbXBvcnQgeyBJbmplY3QsIEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgeyBNb3JlVGhhbiB9IGZyb20gJ3R5cGVvcm0nO1xuaW1wb3J0IHsgZm9ybWF0IGFzIGRhdGVGb3JtYXQgfSBmcm9tICdkYXRlLWZucyc7XG5pbXBvcnQgeyBESSB9IGZyb20gJ0AvZGktc3ltYm9scy5qcyc7XG5pbXBvcnQgdHlwZSB7IFVzZXJzUmVwb3NpdG9yeSwgQmxvY2tpbmdzUmVwb3NpdG9yeSwgTWlCbG9ja2luZyB9IGZyb20gJ0AvbW9kZWxzL18uanMnO1xuaW1wb3J0IHR5cGUgTG9nZ2VyIGZyb20gJ0AvbG9nZ2VyLmpzJztcbmltcG9ydCB7IERyaXZlU2VydmljZSB9IGZyb20gJ0AvY29yZS9Ecml2ZVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgY3JlYXRlVGVtcCB9IGZyb20gJ0AvbWlzYy9jcmVhdGUtdGVtcC5qcyc7XG5pbXBvcnQgeyBVdGlsaXR5U2VydmljZSB9IGZyb20gJ0AvY29yZS9VdGlsaXR5U2VydmljZS5qcyc7XG5pbXBvcnQgeyBOb3RpZmljYXRpb25TZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL05vdGlmaWNhdGlvblNlcnZpY2UuanMnO1xuaW1wb3J0IHsgYmluZFRoaXMgfSBmcm9tICdAL2RlY29yYXRvcnMuanMnO1xuaW1wb3J0IHsgUXVldWVMb2dnZXJTZXJ2aWNlIH0gZnJvbSAnLi4vUXVldWVMb2dnZXJTZXJ2aWNlLmpzJztcbmltcG9ydCB0eXBlICogYXMgQnVsbCBmcm9tICdidWxsbXEnO1xuaW1wb3J0IHR5cGUgeyBEYkpvYkRhdGFXaXRoVXNlciB9IGZyb20gJy4uL3R5cGVzLmpzJztcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGNsYXNzIEV4cG9ydEJsb2NraW5nUHJvY2Vzc29yU2VydmljZSB7XG5cdHByaXZhdGUgbG9nZ2VyOiBMb2dnZXI7XG5cblx0Y29uc3RydWN0b3IoXG5cdFx0QEluamVjdChESS51c2Vyc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSB1c2Vyc1JlcG9zaXRvcnk6IFVzZXJzUmVwb3NpdG9yeSxcblxuXHRcdEBJbmplY3QoREkuYmxvY2tpbmdzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIGJsb2NraW5nc1JlcG9zaXRvcnk6IEJsb2NraW5nc1JlcG9zaXRvcnksXG5cblx0XHRwcml2YXRlIHV0aWxpdHlTZXJ2aWNlOiBVdGlsaXR5U2VydmljZSxcblx0XHRwcml2YXRlIG5vdGlmaWNhdGlvblNlcnZpY2U6IE5vdGlmaWNhdGlvblNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBkcml2ZVNlcnZpY2U6IERyaXZlU2VydmljZSxcblx0XHRwcml2YXRlIHF1ZXVlTG9nZ2VyU2VydmljZTogUXVldWVMb2dnZXJTZXJ2aWNlLFxuXHQpIHtcblx0XHR0aGlzLmxvZ2dlciA9IHRoaXMucXVldWVMb2dnZXJTZXJ2aWNlLmxvZ2dlci5jcmVhdGVTdWJMb2dnZXIoJ2V4cG9ydC1ibG9ja2luZycpO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyBwcm9jZXNzKGpvYjogQnVsbC5Kb2I8RGJKb2JEYXRhV2l0aFVzZXI+KTogUHJvbWlzZTx2b2lkPiB7XG5cdFx0dGhpcy5sb2dnZXIuaW5mbyhgRXhwb3J0aW5nIGJsb2NraW5nIG9mICR7am9iLmRhdGEudXNlci5pZH0gLi4uYCk7XG5cblx0XHRjb25zdCB1c2VyID0gYXdhaXQgdGhpcy51c2Vyc1JlcG9zaXRvcnkuZmluZE9uZUJ5KHsgaWQ6IGpvYi5kYXRhLnVzZXIuaWQgfSk7XG5cdFx0aWYgKHVzZXIgPT0gbnVsbCkge1xuXHRcdFx0cmV0dXJuO1xuXHRcdH1cblxuXHRcdC8vIENyZWF0ZSB0ZW1wIGZpbGVcblx0XHRjb25zdCBbcGF0aCwgY2xlYW51cF0gPSBhd2FpdCBjcmVhdGVUZW1wKCk7XG5cblx0XHR0aGlzLmxvZ2dlci5pbmZvKGBUZW1wIGZpbGUgaXMgJHtwYXRofWApO1xuXG5cdFx0dHJ5IHtcblx0XHRcdGNvbnN0IHN0cmVhbSA9IGZzLmNyZWF0ZVdyaXRlU3RyZWFtKHBhdGgsIHsgZmxhZ3M6ICdhJyB9KTtcblxuXHRcdFx0bGV0IGV4cG9ydGVkQ291bnQgPSAwO1xuXHRcdFx0bGV0IGN1cnNvcjogTWlCbG9ja2luZ1snaWQnXSB8IG51bGwgPSBudWxsO1xuXG5cdFx0XHRjb25zdCB0b3RhbCA9IGF3YWl0IHRoaXMuYmxvY2tpbmdzUmVwb3NpdG9yeS5jb3VudEJ5KHtcblx0XHRcdFx0YmxvY2tlcklkOiB1c2VyLmlkLFxuXHRcdFx0fSk7XG5cblx0XHRcdHdoaWxlICh0cnVlKSB7XG5cdFx0XHRcdGNvbnN0IGJsb2NraW5ncyA9IGF3YWl0IHRoaXMuYmxvY2tpbmdzUmVwb3NpdG9yeS5maW5kKHtcblx0XHRcdFx0XHR3aGVyZToge1xuXHRcdFx0XHRcdFx0YmxvY2tlcklkOiB1c2VyLmlkLFxuXHRcdFx0XHRcdFx0Li4uKGN1cnNvciA/IHsgaWQ6IE1vcmVUaGFuKGN1cnNvcikgfSA6IHt9KSxcblx0XHRcdFx0XHR9LFxuXHRcdFx0XHRcdHRha2U6IDEwMCxcblx0XHRcdFx0XHRvcmRlcjoge1xuXHRcdFx0XHRcdFx0aWQ6IDEsXG5cdFx0XHRcdFx0fSxcblx0XHRcdFx0fSk7XG5cblx0XHRcdFx0aWYgKGJsb2NraW5ncy5sZW5ndGggPT09IDApIHtcblx0XHRcdFx0XHRqb2IudXBkYXRlUHJvZ3Jlc3MoMTAwKTtcblx0XHRcdFx0XHRicmVhaztcblx0XHRcdFx0fVxuXG5cdFx0XHRcdGN1cnNvciA9IGJsb2NraW5ncy5hdCgtMSk/LmlkID8/IG51bGw7XG5cblx0XHRcdFx0Zm9yIChjb25zdCBibG9jayBvZiBibG9ja2luZ3MpIHtcblx0XHRcdFx0XHRjb25zdCB1ID0gYXdhaXQgdGhpcy51c2Vyc1JlcG9zaXRvcnkuZmluZE9uZUJ5KHsgaWQ6IGJsb2NrLmJsb2NrZWVJZCB9KTtcblx0XHRcdFx0XHRpZiAodSA9PSBudWxsKSB7XG5cdFx0XHRcdFx0XHRleHBvcnRlZENvdW50Kys7IGNvbnRpbnVlO1xuXHRcdFx0XHRcdH1cblxuXHRcdFx0XHRcdGNvbnN0IGNvbnRlbnQgPSB0aGlzLnV0aWxpdHlTZXJ2aWNlLmdldEZ1bGxBcEFjY291bnQodS51c2VybmFtZSwgdS5ob3N0KTtcblx0XHRcdFx0XHRhd2FpdCBuZXcgUHJvbWlzZTx2b2lkPigocmVzLCByZWopID0+IHtcblx0XHRcdFx0XHRcdHN0cmVhbS53cml0ZShjb250ZW50ICsgJ1xcbicsIGVyciA9PiB7XG5cdFx0XHRcdFx0XHRcdGlmIChlcnIpIHtcblx0XHRcdFx0XHRcdFx0XHR0aGlzLmxvZ2dlci5lcnJvcihlcnIpO1xuXHRcdFx0XHRcdFx0XHRcdHJlaihlcnIpO1xuXHRcdFx0XHRcdFx0XHR9IGVsc2Uge1xuXHRcdFx0XHRcdFx0XHRcdHJlcygpO1xuXHRcdFx0XHRcdFx0XHR9XG5cdFx0XHRcdFx0XHR9KTtcblx0XHRcdFx0XHR9KTtcblx0XHRcdFx0XHRleHBvcnRlZENvdW50Kys7XG5cdFx0XHRcdH1cblxuXHRcdFx0XHRqb2IudXBkYXRlUHJvZ3Jlc3MoZXhwb3J0ZWRDb3VudCAvIHRvdGFsICogMTAwKTtcblx0XHRcdH1cblxuXHRcdFx0c3RyZWFtLmVuZCgpO1xuXHRcdFx0dGhpcy5sb2dnZXIuc3VjYyhgRXhwb3J0ZWQgdG86ICR7cGF0aH1gKTtcblxuXHRcdFx0Y29uc3QgZmlsZU5hbWUgPSAnYmxvY2tpbmctJyArIGRhdGVGb3JtYXQobmV3IERhdGUoKSwgJ3l5eXktTU0tZGQtSEgtbW0tc3MnKSArICcuY3N2Jztcblx0XHRcdGNvbnN0IGRyaXZlRmlsZSA9IGF3YWl0IHRoaXMuZHJpdmVTZXJ2aWNlLmFkZEZpbGUoeyB1c2VyLCBwYXRoLCBuYW1lOiBmaWxlTmFtZSwgZm9yY2U6IHRydWUsIGV4dDogJ2NzdicgfSk7XG5cblx0XHRcdHRoaXMubG9nZ2VyLnN1Y2MoYEV4cG9ydGVkIHRvOiAke2RyaXZlRmlsZS5pZH1gKTtcblxuXHRcdFx0dGhpcy5ub3RpZmljYXRpb25TZXJ2aWNlLmNyZWF0ZU5vdGlmaWNhdGlvbih1c2VyLmlkLCAnZXhwb3J0Q29tcGxldGVkJywge1xuXHRcdFx0XHRleHBvcnRlZEVudGl0eTogJ2Jsb2NraW5nJyxcblx0XHRcdFx0ZmlsZUlkOiBkcml2ZUZpbGUuaWQsXG5cdFx0XHR9KTtcblx0XHR9IGZpbmFsbHkge1xuXHRcdFx0Y2xlYW51cCgpO1xuXHRcdH1cblx0fVxufVxuIl0sIm5hbWVzIjpbImZzIiwiSW5qZWN0IiwiSW5qZWN0YWJsZSIsIk1vcmVUaGFuIiwiZm9ybWF0IiwiZGF0ZUZvcm1hdCIsIkRJIiwiRHJpdmVTZXJ2aWNlIiwiY3JlYXRlVGVtcCIsIlV0aWxpdHlTZXJ2aWNlIiwiTm90aWZpY2F0aW9uU2VydmljZSIsImJpbmRUaGlzIiwiUXVldWVMb2dnZXJTZXJ2aWNlIiwiRXhwb3J0QmxvY2tpbmdQcm9jZXNzb3JTZXJ2aWNlIiwibG9nZ2VyIiwidXNlcnNSZXBvc2l0b3J5IiwiYmxvY2tpbmdzUmVwb3NpdG9yeSIsInV0aWxpdHlTZXJ2aWNlIiwibm90aWZpY2F0aW9uU2VydmljZSIsImRyaXZlU2VydmljZSIsInF1ZXVlTG9nZ2VyU2VydmljZSIsImNyZWF0ZVN1YkxvZ2dlciIsInByb2Nlc3MiLCJqb2IiLCJpbmZvIiwiZGF0YSIsInVzZXIiLCJpZCIsImZpbmRPbmVCeSIsInBhdGgiLCJjbGVhbnVwIiwic3RyZWFtIiwiY3JlYXRlV3JpdGVTdHJlYW0iLCJmbGFncyIsImV4cG9ydGVkQ291bnQiLCJjdXJzb3IiLCJ0b3RhbCIsImNvdW50QnkiLCJibG9ja2VySWQiLCJibG9ja2luZ3MiLCJmaW5kIiwid2hlcmUiLCJ0YWtlIiwib3JkZXIiLCJsZW5ndGgiLCJ1cGRhdGVQcm9ncmVzcyIsImF0IiwiYmxvY2siLCJ1IiwiYmxvY2tlZUlkIiwiY29udGVudCIsImdldEZ1bGxBcEFjY291bnQiLCJ1c2VybmFtZSIsImhvc3QiLCJQcm9taXNlIiwicmVzIiwicmVqIiwid3JpdGUiLCJlcnIiLCJlcnJvciIsImVuZCIsInN1Y2MiLCJmaWxlTmFtZSIsIkRhdGUiLCJkcml2ZUZpbGUiLCJhZGRGaWxlIiwibmFtZSIsImZvcmNlIiwiZXh0IiwiY3JlYXRlTm90aWZpY2F0aW9uIiwiZXhwb3J0ZWRFbnRpdHkiLCJmaWxlSWQiXSwibWFwcGluZ3MiOiI7Ozs7Ozs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsWUFBWUEsUUFBUSxVQUFVO0FBQzlCLFNBQVNDLE1BQU0sRUFBRUMsVUFBVSxRQUFRLGlCQUFpQjtBQUNwRCxTQUFTQyxRQUFRLFFBQVEsVUFBVTtBQUNuQyxTQUFTQyxVQUFVQyxVQUFVLFFBQVEsV0FBVztBQUNoRCxTQUFTQyxFQUFFLFFBQVEsc0JBQWtCO0FBR3JDLFNBQVNDLFlBQVksUUFBUSw2QkFBeUI7QUFDdEQsU0FBU0MsVUFBVSxRQUFRLDRCQUF3QjtBQUNuRCxTQUFTQyxjQUFjLFFBQVEsK0JBQTJCO0FBQzFELFNBQVNDLG1CQUFtQixRQUFRLG9DQUFnQztBQUNwRSxTQUFTQyxRQUFRLFFBQVEsc0JBQWtCO0FBQzNDLFNBQVNDLGtCQUFrQixRQUFRLDJCQUEyQjtBQUs5RCxPQUFPLE1BQU1DOzs7Ozs7O0lBQ0pDLE9BQWU7SUFFdkIsWUFDQyxBQUNRQyxlQUFnQyxFQUV4QyxBQUNRQyxtQkFBd0MsRUFFaEQsQUFBUUMsY0FBOEIsRUFDdEMsQUFBUUMsbUJBQXdDLEVBQ2hELEFBQVFDLFlBQTBCLEVBQ2xDLEFBQVFDLGtCQUFzQyxDQUM3QzthQVRPTCxrQkFBQUE7YUFHQUMsc0JBQUFBO2FBRUFDLGlCQUFBQTthQUNBQyxzQkFBQUE7YUFDQUMsZUFBQUE7YUFDQUMscUJBQUFBO1FBRVIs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