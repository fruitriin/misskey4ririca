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
import { In } from "typeorm";
import { format as dateFormat } from "date-fns";
import { DI } from "../../di-symbols.js";
import { DriveService } from "../../core/DriveService.js";
import { createTemp } from "../../misc/create-temp.js";
import { UtilityService } from "../../core/UtilityService.js";
import { NotificationService } from "../../core/NotificationService.js";
import { bindThis } from "../../decorators.js";
import { QueueLoggerService } from "../QueueLoggerService.js";
export class ExportUserListsProcessorService {
    usersRepository;
    userListsRepository;
    userListMembershipsRepository;
    utilityService;
    driveService;
    queueLoggerService;
    notificationService;
    logger;
    constructor(usersRepository, userListsRepository, userListMembershipsRepository, utilityService, driveService, queueLoggerService, notificationService){
        this.usersRepository = usersRepository;
        this.userListsRepository = userListsRepository;
        this.userListMembershipsRepository = userListMembershipsRepository;
        this.utilityService = utilityService;
        this.driveService = driveService;
        this.queueLoggerService = queueLoggerService;
        this.notificationService = notificationService;
        this.logger = this.queueLoggerService.logger.createSubLogger('export-user-lists');
    }
    async process(job) {
        this.logger.info(`Exporting user lists of ${job.data.user.id} ...`);
        const user = await this.usersRepository.findOneBy({
            id: job.data.user.id
        });
        if (user == null) {
            return;
        }
        const lists = await this.userListsRepository.findBy({
            userId: user.id
        });
        // Create temp file
        const [path, cleanup] = await createTemp();
        this.logger.info(`Temp file is ${path}`);
        try {
            const stream = fs.createWriteStream(path, {
                flags: 'a'
            });
            for (const list of lists){
                const memberships = await this.userListMembershipsRepository.findBy({
                    userListId: list.id
                });
                const users = await this.usersRepository.findBy({
                    id: In(memberships.map((j)=>j.userId))
                });
                const usersWithReplies = new Set(memberships.filter((m)=>m.withReplies).map((m)=>m.userId));
                for (const u of users){
                    const acct = this.utilityService.getFullApAccount(u.username, u.host);
                    // 3rd column and later will be key=value pairs
                    const content = `${list.name},${acct},withReplies=${usersWithReplies.has(u.id)}`;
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
                }
            }
            stream.end();
            this.logger.succ(`Exported to: ${path}`);
            const fileName = 'user-lists-' + dateFormat(new Date(), 'yyyy-MM-dd-HH-mm-ss') + '.csv';
            const driveFile = await this.driveService.addFile({
                user,
                path,
                name: fileName,
                force: true,
                ext: 'csv'
            });
            this.logger.succ(`Exported to: ${driveFile.id}`);
            this.notificationService.createNotification(user.id, 'exportCompleted', {
                exportedEntity: 'userList',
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
], ExportUserListsProcessorService.prototype, "process", null);
ExportUserListsProcessorService = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.usersRepository)),
    _ts_param(1, Inject(DI.userListsRepository)),
    _ts_param(2, Inject(DI.userListMembershipsRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof UsersRepository === "undefined" ? Object : UsersRepository,
        typeof UserListsRepository === "undefined" ? Object : UserListsRepository,
        typeof UserListMembershipsRepository === "undefined" ? Object : UserListMembershipsRepository,
        typeof UtilityService === "undefined" ? Object : UtilityService,
        typeof DriveService === "undefined" ? Object : DriveService,
        typeof QueueLoggerService === "undefined" ? Object : QueueLoggerService,
        typeof NotificationService === "undefined" ? Object : NotificationService
    ])
], ExportUserListsProcessorService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uL3NyYy9xdWV1ZS9wcm9jZXNzb3JzL0V4cG9ydFVzZXJMaXN0c1Byb2Nlc3NvclNlcnZpY2UudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCAqIGFzIGZzIGZyb20gJ25vZGU6ZnMnO1xuaW1wb3J0IHsgSW5qZWN0LCBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHsgSW4gfSBmcm9tICd0eXBlb3JtJztcbmltcG9ydCB7IGZvcm1hdCBhcyBkYXRlRm9ybWF0IH0gZnJvbSAnZGF0ZS1mbnMnO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuaW1wb3J0IHR5cGUgeyBVc2VyTGlzdE1lbWJlcnNoaXBzUmVwb3NpdG9yeSwgVXNlckxpc3RzUmVwb3NpdG9yeSwgVXNlcnNSZXBvc2l0b3J5IH0gZnJvbSAnQC9tb2RlbHMvXy5qcyc7XG5pbXBvcnQgdHlwZSBMb2dnZXIgZnJvbSAnQC9sb2dnZXIuanMnO1xuaW1wb3J0IHsgRHJpdmVTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL0RyaXZlU2VydmljZS5qcyc7XG5pbXBvcnQgeyBjcmVhdGVUZW1wIH0gZnJvbSAnQC9taXNjL2NyZWF0ZS10ZW1wLmpzJztcbmltcG9ydCB7IFV0aWxpdHlTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL1V0aWxpdHlTZXJ2aWNlLmpzJztcbmltcG9ydCB7IE5vdGlmaWNhdGlvblNlcnZpY2UgfSBmcm9tICdAL2NvcmUvTm90aWZpY2F0aW9uU2VydmljZS5qcyc7XG5pbXBvcnQgeyBiaW5kVGhpcyB9IGZyb20gJ0AvZGVjb3JhdG9ycy5qcyc7XG5pbXBvcnQgeyBRdWV1ZUxvZ2dlclNlcnZpY2UgfSBmcm9tICcuLi9RdWV1ZUxvZ2dlclNlcnZpY2UuanMnO1xuaW1wb3J0IHR5cGUgKiBhcyBCdWxsIGZyb20gJ2J1bGxtcSc7XG5pbXBvcnQgdHlwZSB7IERiSm9iRGF0YVdpdGhVc2VyIH0gZnJvbSAnLi4vdHlwZXMuanMnO1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgY2xhc3MgRXhwb3J0VXNlckxpc3RzUHJvY2Vzc29yU2VydmljZSB7XG5cdHByaXZhdGUgbG9nZ2VyOiBMb2dnZXI7XG5cblx0Y29uc3RydWN0b3IoXG5cdFx0QEluamVjdChESS51c2Vyc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSB1c2Vyc1JlcG9zaXRvcnk6IFVzZXJzUmVwb3NpdG9yeSxcblxuXHRcdEBJbmplY3QoREkudXNlckxpc3RzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIHVzZXJMaXN0c1JlcG9zaXRvcnk6IFVzZXJMaXN0c1JlcG9zaXRvcnksXG5cblx0XHRASW5qZWN0KERJLnVzZXJMaXN0TWVtYmVyc2hpcHNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgdXNlckxpc3RNZW1iZXJzaGlwc1JlcG9zaXRvcnk6IFVzZXJMaXN0TWVtYmVyc2hpcHNSZXBvc2l0b3J5LFxuXG5cdFx0cHJpdmF0ZSB1dGlsaXR5U2VydmljZTogVXRpbGl0eVNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBkcml2ZVNlcnZpY2U6IERyaXZlU2VydmljZSxcblx0XHRwcml2YXRlIHF1ZXVlTG9nZ2VyU2VydmljZTogUXVldWVMb2dnZXJTZXJ2aWNlLFxuXHRcdHByaXZhdGUgbm90aWZpY2F0aW9uU2VydmljZTogTm90aWZpY2F0aW9uU2VydmljZSxcblx0KSB7XG5cdFx0dGhpcy5sb2dnZXIgPSB0aGlzLnF1ZXVlTG9nZ2VyU2VydmljZS5sb2dnZXIuY3JlYXRlU3ViTG9nZ2VyKCdleHBvcnQtdXNlci1saXN0cycpO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyBwcm9jZXNzKGpvYjogQnVsbC5Kb2I8RGJKb2JEYXRhV2l0aFVzZXI+KTogUHJvbWlzZTx2b2lkPiB7XG5cdFx0dGhpcy5sb2dnZXIuaW5mbyhgRXhwb3J0aW5nIHVzZXIgbGlzdHMgb2YgJHtqb2IuZGF0YS51c2VyLmlkfSAuLi5gKTtcblxuXHRcdGNvbnN0IHVzZXIgPSBhd2FpdCB0aGlzLnVzZXJzUmVwb3NpdG9yeS5maW5kT25lQnkoeyBpZDogam9iLmRhdGEudXNlci5pZCB9KTtcblx0XHRpZiAodXNlciA9PSBudWxsKSB7XG5cdFx0XHRyZXR1cm47XG5cdFx0fVxuXG5cdFx0Y29uc3QgbGlzdHMgPSBhd2FpdCB0aGlzLnVzZXJMaXN0c1JlcG9zaXRvcnkuZmluZEJ5KHtcblx0XHRcdHVzZXJJZDogdXNlci5pZCxcblx0XHR9KTtcblxuXHRcdC8vIENyZWF0ZSB0ZW1wIGZpbGVcblx0XHRjb25zdCBbcGF0aCwgY2xlYW51cF0gPSBhd2FpdCBjcmVhdGVUZW1wKCk7XG5cblx0XHR0aGlzLmxvZ2dlci5pbmZvKGBUZW1wIGZpbGUgaXMgJHtwYXRofWApO1xuXG5cdFx0dHJ5IHtcblx0XHRcdGNvbnN0IHN0cmVhbSA9IGZzLmNyZWF0ZVdyaXRlU3RyZWFtKHBhdGgsIHsgZmxhZ3M6ICdhJyB9KTtcblxuXHRcdFx0Zm9yIChjb25zdCBsaXN0IG9mIGxpc3RzKSB7XG5cdFx0XHRcdGNvbnN0IG1lbWJlcnNoaXBzID0gYXdhaXQgdGhpcy51c2VyTGlzdE1lbWJlcnNoaXBzUmVwb3NpdG9yeS5maW5kQnkoeyB1c2VyTGlzdElkOiBsaXN0LmlkIH0pO1xuXHRcdFx0XHRjb25zdCB1c2VycyA9IGF3YWl0IHRoaXMudXNlcnNSZXBvc2l0b3J5LmZpbmRCeSh7XG5cdFx0XHRcdFx0aWQ6IEluKG1lbWJlcnNoaXBzLm1hcChqID0+IGoudXNlcklkKSksXG5cdFx0XHRcdH0pO1xuXHRcdFx0XHRjb25zdCB1c2Vyc1dpdGhSZXBsaWVzID0gbmV3IFNldChtZW1iZXJzaGlwcy5maWx0ZXIobSA9PiBtLndpdGhSZXBsaWVzKS5tYXAobSA9PiBtLnVzZXJJZCkpO1xuXG5cdFx0XHRcdGZvciAoY29uc3QgdSBvZiB1c2Vycykge1xuXHRcdFx0XHRcdGNvbnN0IGFjY3QgPSB0aGlzLnV0aWxpdHlTZXJ2aWNlLmdldEZ1bGxBcEFjY291bnQodS51c2VybmFtZSwgdS5ob3N0KTtcblx0XHRcdFx0XHQvLyAzcmQgY29sdW1uIGFuZCBsYXRlciB3aWxsIGJlIGtleT12YWx1ZSBwYWlyc1xuXHRcdFx0XHRcdGNvbnN0IGNvbnRlbnQgPSBgJHtsaXN0Lm5hbWV9LCR7YWNjdH0sd2l0aFJlcGxpZXM9JHt1c2Vyc1dpdGhSZXBsaWVzLmhhcyh1LmlkKX1gO1xuXHRcdFx0XHRcdGF3YWl0IG5ldyBQcm9taXNlPHZvaWQ+KChyZXMsIHJlaikgPT4ge1xuXHRcdFx0XHRcdFx0c3RyZWFtLndyaXRlKGNvbnRlbnQgKyAnXFxuJywgZXJyID0+IHtcblx0XHRcdFx0XHRcdFx0aWYgKGVycikge1xuXHRcdFx0XHRcdFx0XHRcdHRoaXMubG9nZ2VyLmVycm9yKGVycik7XG5cdFx0XHRcdFx0XHRcdFx0cmVqKGVycik7XG5cdFx0XHRcdFx0XHRcdH0gZWxzZSB7XG5cdFx0XHRcdFx0XHRcdFx0cmVzKCk7XG5cdFx0XHRcdFx0XHRcdH1cblx0XHRcdFx0XHRcdH0pO1xuXHRcdFx0XHRcdH0pO1xuXHRcdFx0XHR9XG5cdFx0XHR9XG5cblx0XHRcdHN0cmVhbS5lbmQoKTtcblx0XHRcdHRoaXMubG9nZ2VyLnN1Y2MoYEV4cG9ydGVkIHRvOiAke3BhdGh9YCk7XG5cblx0XHRcdGNvbnN0IGZpbGVOYW1lID0gJ3VzZXItbGlzdHMtJyArIGRhdGVGb3JtYXQobmV3IERhdGUoKSwgJ3l5eXktTU0tZGQtSEgtbW0tc3MnKSArICcuY3N2Jztcblx0XHRcdGNvbnN0IGRyaXZlRmlsZSA9IGF3YWl0IHRoaXMuZHJpdmVTZXJ2aWNlLmFkZEZpbGUoeyB1c2VyLCBwYXRoLCBuYW1lOiBmaWxlTmFtZSwgZm9yY2U6IHRydWUsIGV4dDogJ2NzdicgfSk7XG5cblx0XHRcdHRoaXMubG9nZ2VyLnN1Y2MoYEV4cG9ydGVkIHRvOiAke2RyaXZlRmlsZS5pZH1gKTtcblxuXHRcdFx0dGhpcy5ub3RpZmljYXRpb25TZXJ2aWNlLmNyZWF0ZU5vdGlmaWNhdGlvbih1c2VyLmlkLCAnZXhwb3J0Q29tcGxldGVkJywge1xuXHRcdFx0XHRleHBvcnRlZEVudGl0eTogJ3VzZXJMaXN0Jyxcblx0XHRcdFx0ZmlsZUlkOiBkcml2ZUZpbGUuaWQsXG5cdFx0XHR9KTtcblx0XHR9IGZpbmFsbHkge1xuXHRcdFx0Y2xlYW51cCgpO1xuXHRcdH1cblx0fVxufVxuIl0sIm5hbWVzIjpbImZzIiwiSW5qZWN0IiwiSW5qZWN0YWJsZSIsIkluIiwiZm9ybWF0IiwiZGF0ZUZvcm1hdCIsIkRJIiwiRHJpdmVTZXJ2aWNlIiwiY3JlYXRlVGVtcCIsIlV0aWxpdHlTZXJ2aWNlIiwiTm90aWZpY2F0aW9uU2VydmljZSIsImJpbmRUaGlzIiwiUXVldWVMb2dnZXJTZXJ2aWNlIiwiRXhwb3J0VXNlckxpc3RzUHJvY2Vzc29yU2VydmljZSIsImxvZ2dlciIsInVzZXJzUmVwb3NpdG9yeSIsInVzZXJMaXN0c1JlcG9zaXRvcnkiLCJ1c2VyTGlzdE1lbWJlcnNoaXBzUmVwb3NpdG9yeSIsInV0aWxpdHlTZXJ2aWNlIiwiZHJpdmVTZXJ2aWNlIiwicXVldWVMb2dnZXJTZXJ2aWNlIiwibm90aWZpY2F0aW9uU2VydmljZSIsImNyZWF0ZVN1YkxvZ2dlciIsInByb2Nlc3MiLCJqb2IiLCJpbmZvIiwiZGF0YSIsInVzZXIiLCJpZCIsImZpbmRPbmVCeSIsImxpc3RzIiwiZmluZEJ5IiwidXNlcklkIiwicGF0aCIsImNsZWFudXAiLCJzdHJlYW0iLCJjcmVhdGVXcml0ZVN0cmVhbSIsImZsYWdzIiwibGlzdCIsIm1lbWJlcnNoaXBzIiwidXNlckxpc3RJZCIsInVzZXJzIiwibWFwIiwiaiIsInVzZXJzV2l0aFJlcGxpZXMiLCJTZXQiLCJmaWx0ZXIiLCJtIiwid2l0aFJlcGxpZXMiLCJ1IiwiYWNjdCIsImdldEZ1bGxBcEFjY291bnQiLCJ1c2VybmFtZSIsImhvc3QiLCJjb250ZW50IiwibmFtZSIsImhhcyIsIlByb21pc2UiLCJyZXMiLCJyZWoiLCJ3cml0ZSIsImVyciIsImVycm9yIiwiZW5kIiwic3VjYyIsImZpbGVOYW1lIiwiRGF0ZSIsImRyaXZlRmlsZSIsImFkZEZpbGUiLCJmb3JjZSIsImV4dCIsImNyZWF0ZU5vdGlmaWNhdGlvbiIsImV4cG9ydGVkRW50aXR5IiwiZmlsZUlkIl0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFlBQVlBLFFBQVEsVUFBVTtBQUM5QixTQUFTQyxNQUFNLEVBQUVDLFVBQVUsUUFBUSxpQkFBaUI7QUFDcEQsU0FBU0MsRUFBRSxRQUFRLFVBQVU7QUFDN0IsU0FBU0MsVUFBVUMsVUFBVSxRQUFRLFdBQVc7QUFDaEQsU0FBU0MsRUFBRSxRQUFRLHNCQUFrQjtBQUdyQyxTQUFTQyxZQUFZLFFBQVEsNkJBQXlCO0FBQ3RELFNBQVNDLFVBQVUsUUFBUSw0QkFBd0I7QUFDbkQsU0FBU0MsY0FBYyxRQUFRLCtCQUEyQjtBQUMxRCxTQUFTQyxtQkFBbUIsUUFBUSxvQ0FBZ0M7QUFDcEUsU0FBU0MsUUFBUSxRQUFRLHNCQUFrQjtBQUMzQyxTQUFTQyxrQkFBa0IsUUFBUSwyQkFBMkI7QUFLOUQsT0FBTyxNQUFNQzs7Ozs7Ozs7SUFDSkMsT0FBZTtJQUV2QixZQUNDLEFBQ1FDLGVBQWdDLEVBRXhDLEFBQ1FDLG1CQUF3QyxFQUVoRCxBQUNRQyw2QkFBNEQsRUFFcEUsQUFBUUMsY0FBOEIsRUFDdEMsQUFBUUMsWUFBMEIsRUFDbEMsQUFBUUMsa0JBQXNDLEVBQzlDLEFBQVFDLG1CQUF3QyxDQUMvQzthQVpPTixrQkFBQUE7YUFHQUMsc0JBQUFBO2FBR0FDLGdDQUFBQTthQUVBQyxpQkFBQUE7YUFDQUMsZUFBQUE7YUFDQUMscUJBQUFBO2FBQ0FDLHNCQUFBQTtRQUVSLElBQUksQ0FBQ1AsTUFBTSxHQUFHLElBQUksQ0FBQ00sa0JBQWtCLENBQUNOLE1BQU0sQ0FBQ1EsZUFBZSxDQUFDO0lBQzlEO0lBRUEsTUFDYUMsUUFBUUMsR0FBZ0MsRUFBaUI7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