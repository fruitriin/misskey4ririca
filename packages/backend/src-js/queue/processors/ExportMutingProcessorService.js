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
import { IsNull, MoreThan } from "typeorm";
import { format as dateFormat } from "date-fns";
import { DI } from "../../di-symbols.js";
import { DriveService } from "../../core/DriveService.js";
import { createTemp } from "../../misc/create-temp.js";
import { UtilityService } from "../../core/UtilityService.js";
import { NotificationService } from "../../core/NotificationService.js";
import { bindThis } from "../../decorators.js";
import { QueueLoggerService } from "../QueueLoggerService.js";
export class ExportMutingProcessorService {
    usersRepository;
    mutingsRepository;
    utilityService;
    driveService;
    queueLoggerService;
    notificationService;
    logger;
    constructor(usersRepository, mutingsRepository, utilityService, driveService, queueLoggerService, notificationService){
        this.usersRepository = usersRepository;
        this.mutingsRepository = mutingsRepository;
        this.utilityService = utilityService;
        this.driveService = driveService;
        this.queueLoggerService = queueLoggerService;
        this.notificationService = notificationService;
        this.logger = this.queueLoggerService.logger.createSubLogger('export-muting');
    }
    async process(job) {
        this.logger.info(`Exporting muting of ${job.data.user.id} ...`);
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
            const total = await this.mutingsRepository.countBy({
                muterId: user.id
            });
            while(true){
                const mutes = await this.mutingsRepository.find({
                    where: {
                        muterId: user.id,
                        expiresAt: IsNull(),
                        ...cursor ? {
                            id: MoreThan(cursor)
                        } : {}
                    },
                    take: 100,
                    order: {
                        id: 1
                    }
                });
                if (mutes.length === 0) {
                    job.updateProgress(100);
                    break;
                }
                cursor = mutes.at(-1)?.id ?? null;
                for (const mute of mutes){
                    const u = await this.usersRepository.findOneBy({
                        id: mute.muteeId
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
            const fileName = 'mute-' + dateFormat(new Date(), 'yyyy-MM-dd-HH-mm-ss') + '.csv';
            const driveFile = await this.driveService.addFile({
                user,
                path,
                name: fileName,
                force: true,
                ext: 'csv'
            });
            this.logger.succ(`Exported to: ${driveFile.id}`);
            this.notificationService.createNotification(user.id, 'exportCompleted', {
                exportedEntity: 'muting',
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
], ExportMutingProcessorService.prototype, "process", null);
ExportMutingProcessorService = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.usersRepository)),
    _ts_param(1, Inject(DI.mutingsRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof UsersRepository === "undefined" ? Object : UsersRepository,
        typeof MutingsRepository === "undefined" ? Object : MutingsRepository,
        typeof UtilityService === "undefined" ? Object : UtilityService,
        typeof DriveService === "undefined" ? Object : DriveService,
        typeof QueueLoggerService === "undefined" ? Object : QueueLoggerService,
        typeof NotificationService === "undefined" ? Object : NotificationService
    ])
], ExportMutingProcessorService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uL3NyYy9xdWV1ZS9wcm9jZXNzb3JzL0V4cG9ydE11dGluZ1Byb2Nlc3NvclNlcnZpY2UudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCAqIGFzIGZzIGZyb20gJ25vZGU6ZnMnO1xuaW1wb3J0IHsgSW5qZWN0LCBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHsgSXNOdWxsLCBNb3JlVGhhbiB9IGZyb20gJ3R5cGVvcm0nO1xuaW1wb3J0IHsgZm9ybWF0IGFzIGRhdGVGb3JtYXQgfSBmcm9tICdkYXRlLWZucyc7XG5pbXBvcnQgeyBESSB9IGZyb20gJ0AvZGktc3ltYm9scy5qcyc7XG5pbXBvcnQgdHlwZSB7IE11dGluZ3NSZXBvc2l0b3J5LCBVc2Vyc1JlcG9zaXRvcnksIE1pTXV0aW5nIH0gZnJvbSAnQC9tb2RlbHMvXy5qcyc7XG5pbXBvcnQgdHlwZSBMb2dnZXIgZnJvbSAnQC9sb2dnZXIuanMnO1xuaW1wb3J0IHsgRHJpdmVTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL0RyaXZlU2VydmljZS5qcyc7XG5pbXBvcnQgeyBjcmVhdGVUZW1wIH0gZnJvbSAnQC9taXNjL2NyZWF0ZS10ZW1wLmpzJztcbmltcG9ydCB7IFV0aWxpdHlTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL1V0aWxpdHlTZXJ2aWNlLmpzJztcbmltcG9ydCB7IE5vdGlmaWNhdGlvblNlcnZpY2UgfSBmcm9tICdAL2NvcmUvTm90aWZpY2F0aW9uU2VydmljZS5qcyc7XG5pbXBvcnQgeyBiaW5kVGhpcyB9IGZyb20gJ0AvZGVjb3JhdG9ycy5qcyc7XG5pbXBvcnQgeyBRdWV1ZUxvZ2dlclNlcnZpY2UgfSBmcm9tICcuLi9RdWV1ZUxvZ2dlclNlcnZpY2UuanMnO1xuaW1wb3J0IHR5cGUgKiBhcyBCdWxsIGZyb20gJ2J1bGxtcSc7XG5pbXBvcnQgdHlwZSB7IERiSm9iRGF0YVdpdGhVc2VyIH0gZnJvbSAnLi4vdHlwZXMuanMnO1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgY2xhc3MgRXhwb3J0TXV0aW5nUHJvY2Vzc29yU2VydmljZSB7XG5cdHByaXZhdGUgbG9nZ2VyOiBMb2dnZXI7XG5cblx0Y29uc3RydWN0b3IoXG5cdFx0QEluamVjdChESS51c2Vyc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSB1c2Vyc1JlcG9zaXRvcnk6IFVzZXJzUmVwb3NpdG9yeSxcblxuXHRcdEBJbmplY3QoREkubXV0aW5nc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSBtdXRpbmdzUmVwb3NpdG9yeTogTXV0aW5nc1JlcG9zaXRvcnksXG5cblx0XHRwcml2YXRlIHV0aWxpdHlTZXJ2aWNlOiBVdGlsaXR5U2VydmljZSxcblx0XHRwcml2YXRlIGRyaXZlU2VydmljZTogRHJpdmVTZXJ2aWNlLFxuXHRcdHByaXZhdGUgcXVldWVMb2dnZXJTZXJ2aWNlOiBRdWV1ZUxvZ2dlclNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBub3RpZmljYXRpb25TZXJ2aWNlOiBOb3RpZmljYXRpb25TZXJ2aWNlLFxuXHQpIHtcblx0XHR0aGlzLmxvZ2dlciA9IHRoaXMucXVldWVMb2dnZXJTZXJ2aWNlLmxvZ2dlci5jcmVhdGVTdWJMb2dnZXIoJ2V4cG9ydC1tdXRpbmcnKTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgcHJvY2Vzcyhqb2I6IEJ1bGwuSm9iPERiSm9iRGF0YVdpdGhVc2VyPik6IFByb21pc2U8dm9pZD4ge1xuXHRcdHRoaXMubG9nZ2VyLmluZm8oYEV4cG9ydGluZyBtdXRpbmcgb2YgJHtqb2IuZGF0YS51c2VyLmlkfSAuLi5gKTtcblxuXHRcdGNvbnN0IHVzZXIgPSBhd2FpdCB0aGlzLnVzZXJzUmVwb3NpdG9yeS5maW5kT25lQnkoeyBpZDogam9iLmRhdGEudXNlci5pZCB9KTtcblx0XHRpZiAodXNlciA9PSBudWxsKSB7XG5cdFx0XHRyZXR1cm47XG5cdFx0fVxuXG5cdFx0Ly8gQ3JlYXRlIHRlbXAgZmlsZVxuXHRcdGNvbnN0IFtwYXRoLCBjbGVhbnVwXSA9IGF3YWl0IGNyZWF0ZVRlbXAoKTtcblxuXHRcdHRoaXMubG9nZ2VyLmluZm8oYFRlbXAgZmlsZSBpcyAke3BhdGh9YCk7XG5cblx0XHR0cnkge1xuXHRcdFx0Y29uc3Qgc3RyZWFtID0gZnMuY3JlYXRlV3JpdGVTdHJlYW0ocGF0aCwgeyBmbGFnczogJ2EnIH0pO1xuXG5cdFx0XHRsZXQgZXhwb3J0ZWRDb3VudCA9IDA7XG5cdFx0XHRsZXQgY3Vyc29yOiBNaU11dGluZ1snaWQnXSB8IG51bGwgPSBudWxsO1xuXG5cdFx0XHRjb25zdCB0b3RhbCA9IGF3YWl0IHRoaXMubXV0aW5nc1JlcG9zaXRvcnkuY291bnRCeSh7XG5cdFx0XHRcdG11dGVySWQ6IHVzZXIuaWQsXG5cdFx0XHR9KTtcblxuXHRcdFx0d2hpbGUgKHRydWUpIHtcblx0XHRcdFx0Y29uc3QgbXV0ZXMgPSBhd2FpdCB0aGlzLm11dGluZ3NSZXBvc2l0b3J5LmZpbmQoe1xuXHRcdFx0XHRcdHdoZXJlOiB7XG5cdFx0XHRcdFx0XHRtdXRlcklkOiB1c2VyLmlkLFxuXHRcdFx0XHRcdFx0ZXhwaXJlc0F0OiBJc051bGwoKSxcblx0XHRcdFx0XHRcdC4uLihjdXJzb3IgPyB7IGlkOiBNb3JlVGhhbihjdXJzb3IpIH0gOiB7fSksXG5cdFx0XHRcdFx0fSxcblx0XHRcdFx0XHR0YWtlOiAxMDAsXG5cdFx0XHRcdFx0b3JkZXI6IHtcblx0XHRcdFx0XHRcdGlkOiAxLFxuXHRcdFx0XHRcdH0sXG5cdFx0XHRcdH0pO1xuXG5cdFx0XHRcdGlmIChtdXRlcy5sZW5ndGggPT09IDApIHtcblx0XHRcdFx0XHRqb2IudXBkYXRlUHJvZ3Jlc3MoMTAwKTtcblx0XHRcdFx0XHRicmVhaztcblx0XHRcdFx0fVxuXG5cdFx0XHRcdGN1cnNvciA9IG11dGVzLmF0KC0xKT8uaWQgPz8gbnVsbDtcblxuXHRcdFx0XHRmb3IgKGNvbnN0IG11dGUgb2YgbXV0ZXMpIHtcblx0XHRcdFx0XHRjb25zdCB1ID0gYXdhaXQgdGhpcy51c2Vyc1JlcG9zaXRvcnkuZmluZE9uZUJ5KHsgaWQ6IG11dGUubXV0ZWVJZCB9KTtcblx0XHRcdFx0XHRpZiAodSA9PSBudWxsKSB7XG5cdFx0XHRcdFx0XHRleHBvcnRlZENvdW50Kys7IGNvbnRpbnVlO1xuXHRcdFx0XHRcdH1cblxuXHRcdFx0XHRcdGNvbnN0IGNvbnRlbnQgPSB0aGlzLnV0aWxpdHlTZXJ2aWNlLmdldEZ1bGxBcEFjY291bnQodS51c2VybmFtZSwgdS5ob3N0KTtcblx0XHRcdFx0XHRhd2FpdCBuZXcgUHJvbWlzZTx2b2lkPigocmVzLCByZWopID0+IHtcblx0XHRcdFx0XHRcdHN0cmVhbS53cml0ZShjb250ZW50ICsgJ1xcbicsIGVyciA9PiB7XG5cdFx0XHRcdFx0XHRcdGlmIChlcnIpIHtcblx0XHRcdFx0XHRcdFx0XHR0aGlzLmxvZ2dlci5lcnJvcihlcnIpO1xuXHRcdFx0XHRcdFx0XHRcdHJlaihlcnIpO1xuXHRcdFx0XHRcdFx0XHR9IGVsc2Uge1xuXHRcdFx0XHRcdFx0XHRcdHJlcygpO1xuXHRcdFx0XHRcdFx0XHR9XG5cdFx0XHRcdFx0XHR9KTtcblx0XHRcdFx0XHR9KTtcblx0XHRcdFx0XHRleHBvcnRlZENvdW50Kys7XG5cdFx0XHRcdH1cblxuXHRcdFx0XHRqb2IudXBkYXRlUHJvZ3Jlc3MoZXhwb3J0ZWRDb3VudCAvIHRvdGFsICogMTAwKTtcblx0XHRcdH1cblxuXHRcdFx0c3RyZWFtLmVuZCgpO1xuXHRcdFx0dGhpcy5sb2dnZXIuc3VjYyhgRXhwb3J0ZWQgdG86ICR7cGF0aH1gKTtcblxuXHRcdFx0Y29uc3QgZmlsZU5hbWUgPSAnbXV0ZS0nICsgZGF0ZUZvcm1hdChuZXcgRGF0ZSgpLCAneXl5eS1NTS1kZC1ISC1tbS1zcycpICsgJy5jc3YnO1xuXHRcdFx0Y29uc3QgZHJpdmVGaWxlID0gYXdhaXQgdGhpcy5kcml2ZVNlcnZpY2UuYWRkRmlsZSh7IHVzZXIsIHBhdGgsIG5hbWU6IGZpbGVOYW1lLCBmb3JjZTogdHJ1ZSwgZXh0OiAnY3N2JyB9KTtcblxuXHRcdFx0dGhpcy5sb2dnZXIuc3VjYyhgRXhwb3J0ZWQgdG86ICR7ZHJpdmVGaWxlLmlkfWApO1xuXG5cdFx0XHR0aGlzLm5vdGlmaWNhdGlvblNlcnZpY2UuY3JlYXRlTm90aWZpY2F0aW9uKHVzZXIuaWQsICdleHBvcnRDb21wbGV0ZWQnLCB7XG5cdFx0XHRcdGV4cG9ydGVkRW50aXR5OiAnbXV0aW5nJyxcblx0XHRcdFx0ZmlsZUlkOiBkcml2ZUZpbGUuaWQsXG5cdFx0XHR9KTtcblx0XHR9IGZpbmFsbHkge1xuXHRcdFx0Y2xlYW51cCgpO1xuXHRcdH1cblx0fVxufVxuIl0sIm5hbWVzIjpbImZzIiwiSW5qZWN0IiwiSW5qZWN0YWJsZSIsIklzTnVsbCIsIk1vcmVUaGFuIiwiZm9ybWF0IiwiZGF0ZUZvcm1hdCIsIkRJIiwiRHJpdmVTZXJ2aWNlIiwiY3JlYXRlVGVtcCIsIlV0aWxpdHlTZXJ2aWNlIiwiTm90aWZpY2F0aW9uU2VydmljZSIsImJpbmRUaGlzIiwiUXVldWVMb2dnZXJTZXJ2aWNlIiwiRXhwb3J0TXV0aW5nUHJvY2Vzc29yU2VydmljZSIsImxvZ2dlciIsInVzZXJzUmVwb3NpdG9yeSIsIm11dGluZ3NSZXBvc2l0b3J5IiwidXRpbGl0eVNlcnZpY2UiLCJkcml2ZVNlcnZpY2UiLCJxdWV1ZUxvZ2dlclNlcnZpY2UiLCJub3RpZmljYXRpb25TZXJ2aWNlIiwiY3JlYXRlU3ViTG9nZ2VyIiwicHJvY2VzcyIsImpvYiIsImluZm8iLCJkYXRhIiwidXNlciIsImlkIiwiZmluZE9uZUJ5IiwicGF0aCIsImNsZWFudXAiLCJzdHJlYW0iLCJjcmVhdGVXcml0ZVN0cmVhbSIsImZsYWdzIiwiZXhwb3J0ZWRDb3VudCIsImN1cnNvciIsInRvdGFsIiwiY291bnRCeSIsIm11dGVySWQiLCJtdXRlcyIsImZpbmQiLCJ3aGVyZSIsImV4cGlyZXNBdCIsInRha2UiLCJvcmRlciIsImxlbmd0aCIsInVwZGF0ZVByb2dyZXNzIiwiYXQiLCJtdXRlIiwidSIsIm11dGVlSWQiLCJjb250ZW50IiwiZ2V0RnVsbEFwQWNjb3VudCIsInVzZXJuYW1lIiwiaG9zdCIsIlByb21pc2UiLCJyZXMiLCJyZWoiLCJ3cml0ZSIsImVyciIsImVycm9yIiwiZW5kIiwic3VjYyIsImZpbGVOYW1lIiwiRGF0ZSIsImRyaXZlRmlsZSIsImFkZEZpbGUiLCJuYW1lIiwiZm9yY2UiLCJleHQiLCJjcmVhdGVOb3RpZmljYXRpb24iLCJleHBvcnRlZEVudGl0eSIsImZpbGVJZCJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxZQUFZQSxRQUFRLFVBQVU7QUFDOUIsU0FBU0MsTUFBTSxFQUFFQyxVQUFVLFFBQVEsaUJBQWlCO0FBQ3BELFNBQVNDLE1BQU0sRUFBRUMsUUFBUSxRQUFRLFVBQVU7QUFDM0MsU0FBU0MsVUFBVUMsVUFBVSxRQUFRLFdBQVc7QUFDaEQsU0FBU0MsRUFBRSxRQUFRLHNCQUFrQjtBQUdyQyxTQUFTQyxZQUFZLFFBQVEsNkJBQXlCO0FBQ3RELFNBQVNDLFVBQVUsUUFBUSw0QkFBd0I7QUFDbkQsU0FBU0MsY0FBYyxRQUFRLCtCQUEyQjtBQUMxRCxTQUFTQyxtQkFBbUIsUUFBUSxvQ0FBZ0M7QUFDcEUsU0FBU0MsUUFBUSxRQUFRLHNCQUFrQjtBQUMzQyxTQUFTQyxrQkFBa0IsUUFBUSwyQkFBMkI7QUFLOUQsT0FBTyxNQUFNQzs7Ozs7OztJQUNKQyxPQUFlO0lBRXZCLFlBQ0MsQUFDUUMsZUFBZ0MsRUFFeEMsQUFDUUMsaUJBQW9DLEVBRTVDLEFBQVFDLGNBQThCLEVBQ3RDLEFBQVFDLFlBQTBCLEVBQ2xDLEFBQVFDLGtCQUFzQyxFQUM5QyxBQUFRQyxtQkFBd0MsQ0FDL0M7YUFUT0wsa0JBQUFBO2FBR0FDLG9CQUFBQTthQUVBQyxpQkFBQUE7YUFDQUMsZUFBQUE7YUFDQUMscUJBQUFBO2FBQ0FDLHNCQUFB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