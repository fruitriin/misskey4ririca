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
 */ import { Inject, Injectable } from "@nestjs/common";
import { IsNull } from "typeorm";
import { DI } from "../../di-symbols.js";
import * as Acct from "../../misc/acct.js";
import { RemoteUserResolveService } from "../../core/RemoteUserResolveService.js";
import { DownloadService } from "../../core/DownloadService.js";
import { UtilityService } from "../../core/UtilityService.js";
import { bindThis } from "../../decorators.js";
import { QueueService } from "../../core/QueueService.js";
import { QueueLoggerService } from "../QueueLoggerService.js";
export class ImportFollowingProcessorService {
    usersRepository;
    driveFilesRepository;
    queueService;
    utilityService;
    remoteUserResolveService;
    downloadService;
    queueLoggerService;
    logger;
    constructor(usersRepository, driveFilesRepository, queueService, utilityService, remoteUserResolveService, downloadService, queueLoggerService){
        this.usersRepository = usersRepository;
        this.driveFilesRepository = driveFilesRepository;
        this.queueService = queueService;
        this.utilityService = utilityService;
        this.remoteUserResolveService = remoteUserResolveService;
        this.downloadService = downloadService;
        this.queueLoggerService = queueLoggerService;
        this.logger = this.queueLoggerService.logger.createSubLogger('import-following');
    }
    async process(job) {
        this.logger.info(`Importing following of ${job.data.user.id} ...`);
        const user = await this.usersRepository.findOneBy({
            id: job.data.user.id
        });
        if (user == null) {
            return;
        }
        const file = await this.driveFilesRepository.findOneBy({
            id: job.data.fileId
        });
        if (file == null) {
            return;
        }
        const csv = await this.downloadService.downloadTextFile(file.url);
        const targets = csv.trim().split('\n');
        this.queueService.createImportFollowingToDbJob({
            id: user.id
        }, targets, job.data.withReplies);
        this.logger.succ('Import jobs created');
    }
    async processDb(job) {
        const line = job.data.target;
        const user = job.data.user;
        try {
            const parts = line.split(',');
            const acct = parts[0].trim();
            const { username, host } = Acct.parse(acct);
            let withReplies = null;
            for (const keyValue of parts.slice(2)){
                const [key, value] = keyValue.split('=');
                switch(key){
                    case 'withReplies':
                        withReplies = value === 'true';
                        break;
                }
            }
            if (!host) return;
            let target = this.utilityService.isSelfHost(host) ? await this.usersRepository.findOneBy({
                host: IsNull(),
                usernameLower: username.toLowerCase()
            }) : await this.usersRepository.findOneBy({
                host: this.utilityService.toPuny(host),
                usernameLower: username.toLowerCase()
            });
            if (host == null && target == null) return;
            if (target == null) {
                target = await this.remoteUserResolveService.resolveUser(username, host);
            }
            if (target == null) {
                throw new Error(`Unable to resolve user: @${username}@${host}`);
            }
            // skip myself
            if (target.id === job.data.user.id) return;
            this.logger.info(`Follow ${target.id} ${job.data.withReplies ? 'with replies' : 'without replies'} ...`);
            await this.queueService.createFollowJob([
                {
                    from: user,
                    to: {
                        id: target.id
                    },
                    silent: true,
                    withReplies: withReplies ?? job.data.withReplies
                }
            ]);
        } catch (e) {
            this.logger.warn(`Error: ${e}`);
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
], ImportFollowingProcessorService.prototype, "process", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof Bull === "undefined" || typeof Bull.Job === "undefined" ? Object : Bull.Job
    ]),
    _ts_metadata("design:returntype", Promise)
], ImportFollowingProcessorService.prototype, "processDb", null);
ImportFollowingProcessorService = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.usersRepository)),
    _ts_param(1, Inject(DI.driveFilesRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof UsersRepository === "undefined" ? Object : UsersRepository,
        typeof DriveFilesRepository === "undefined" ? Object : DriveFilesRepository,
        typeof QueueService === "undefined" ? Object : QueueService,
        typeof UtilityService === "undefined" ? Object : UtilityService,
        typeof RemoteUserResolveService === "undefined" ? Object : RemoteUserResolveService,
        typeof DownloadService === "undefined" ? Object : DownloadService,
        typeof QueueLoggerService === "undefined" ? Object : QueueLoggerService
    ])
], ImportFollowingProcessorService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uL3NyYy9xdWV1ZS9wcm9jZXNzb3JzL0ltcG9ydEZvbGxvd2luZ1Byb2Nlc3NvclNlcnZpY2UudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEluamVjdCwgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB7IElzTnVsbCB9IGZyb20gJ3R5cGVvcm0nO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuaW1wb3J0IHR5cGUgeyBVc2Vyc1JlcG9zaXRvcnksIERyaXZlRmlsZXNSZXBvc2l0b3J5IH0gZnJvbSAnQC9tb2RlbHMvXy5qcyc7XG5pbXBvcnQgdHlwZSBMb2dnZXIgZnJvbSAnQC9sb2dnZXIuanMnO1xuaW1wb3J0ICogYXMgQWNjdCBmcm9tICdAL21pc2MvYWNjdC5qcyc7XG5pbXBvcnQgeyBSZW1vdGVVc2VyUmVzb2x2ZVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvUmVtb3RlVXNlclJlc29sdmVTZXJ2aWNlLmpzJztcbmltcG9ydCB7IERvd25sb2FkU2VydmljZSB9IGZyb20gJ0AvY29yZS9Eb3dubG9hZFNlcnZpY2UuanMnO1xuaW1wb3J0IHsgVXRpbGl0eVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvVXRpbGl0eVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgYmluZFRoaXMgfSBmcm9tICdAL2RlY29yYXRvcnMuanMnO1xuaW1wb3J0IHsgUXVldWVTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL1F1ZXVlU2VydmljZS5qcyc7XG5pbXBvcnQgeyBRdWV1ZUxvZ2dlclNlcnZpY2UgfSBmcm9tICcuLi9RdWV1ZUxvZ2dlclNlcnZpY2UuanMnO1xuaW1wb3J0IHR5cGUgKiBhcyBCdWxsIGZyb20gJ2J1bGxtcSc7XG5pbXBvcnQgdHlwZSB7IERiVXNlckltcG9ydEpvYkRhdGEsIERiVXNlckltcG9ydFRvRGJKb2JEYXRhIH0gZnJvbSAnLi4vdHlwZXMuanMnO1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgY2xhc3MgSW1wb3J0Rm9sbG93aW5nUHJvY2Vzc29yU2VydmljZSB7XG5cdHByaXZhdGUgbG9nZ2VyOiBMb2dnZXI7XG5cblx0Y29uc3RydWN0b3IoXG5cdFx0QEluamVjdChESS51c2Vyc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSB1c2Vyc1JlcG9zaXRvcnk6IFVzZXJzUmVwb3NpdG9yeSxcblxuXHRcdEBJbmplY3QoREkuZHJpdmVGaWxlc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSBkcml2ZUZpbGVzUmVwb3NpdG9yeTogRHJpdmVGaWxlc1JlcG9zaXRvcnksXG5cblx0XHRwcml2YXRlIHF1ZXVlU2VydmljZTogUXVldWVTZXJ2aWNlLFxuXHRcdHByaXZhdGUgdXRpbGl0eVNlcnZpY2U6IFV0aWxpdHlTZXJ2aWNlLFxuXHRcdHByaXZhdGUgcmVtb3RlVXNlclJlc29sdmVTZXJ2aWNlOiBSZW1vdGVVc2VyUmVzb2x2ZVNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBkb3dubG9hZFNlcnZpY2U6IERvd25sb2FkU2VydmljZSxcblx0XHRwcml2YXRlIHF1ZXVlTG9nZ2VyU2VydmljZTogUXVldWVMb2dnZXJTZXJ2aWNlLFxuXHQpIHtcblx0XHR0aGlzLmxvZ2dlciA9IHRoaXMucXVldWVMb2dnZXJTZXJ2aWNlLmxvZ2dlci5jcmVhdGVTdWJMb2dnZXIoJ2ltcG9ydC1mb2xsb3dpbmcnKTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgcHJvY2Vzcyhqb2I6IEJ1bGwuSm9iPERiVXNlckltcG9ydEpvYkRhdGE+KTogUHJvbWlzZTx2b2lkPiB7XG5cdFx0dGhpcy5sb2dnZXIuaW5mbyhgSW1wb3J0aW5nIGZvbGxvd2luZyBvZiAke2pvYi5kYXRhLnVzZXIuaWR9IC4uLmApO1xuXG5cdFx0Y29uc3QgdXNlciA9IGF3YWl0IHRoaXMudXNlcnNSZXBvc2l0b3J5LmZpbmRPbmVCeSh7IGlkOiBqb2IuZGF0YS51c2VyLmlkIH0pO1xuXHRcdGlmICh1c2VyID09IG51bGwpIHtcblx0XHRcdHJldHVybjtcblx0XHR9XG5cblx0XHRjb25zdCBmaWxlID0gYXdhaXQgdGhpcy5kcml2ZUZpbGVzUmVwb3NpdG9yeS5maW5kT25lQnkoe1xuXHRcdFx0aWQ6IGpvYi5kYXRhLmZpbGVJZCxcblx0XHR9KTtcblx0XHRpZiAoZmlsZSA9PSBudWxsKSB7XG5cdFx0XHRyZXR1cm47XG5cdFx0fVxuXG5cdFx0Y29uc3QgY3N2ID0gYXdhaXQgdGhpcy5kb3dubG9hZFNlcnZpY2UuZG93bmxvYWRUZXh0RmlsZShmaWxlLnVybCk7XG5cdFx0Y29uc3QgdGFyZ2V0cyA9IGNzdi50cmltKCkuc3BsaXQoJ1xcbicpO1xuXHRcdHRoaXMucXVldWVTZXJ2aWNlLmNyZWF0ZUltcG9ydEZvbGxvd2luZ1RvRGJKb2IoeyBpZDogdXNlci5pZCB9LCB0YXJnZXRzLCBqb2IuZGF0YS53aXRoUmVwbGllcyk7XG5cblx0XHR0aGlzLmxvZ2dlci5zdWNjKCdJbXBvcnQgam9icyBjcmVhdGVkJyk7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIHByb2Nlc3NEYihqb2I6IEJ1bGwuSm9iPERiVXNlckltcG9ydFRvRGJKb2JEYXRhPik6IFByb21pc2U8dm9pZD4ge1xuXHRcdGNvbnN0IGxpbmUgPSBqb2IuZGF0YS50YXJnZXQ7XG5cdFx0Y29uc3QgdXNlciA9IGpvYi5kYXRhLnVzZXI7XG5cblx0XHR0cnkge1xuXHRcdFx0Y29uc3QgcGFydHMgPSBsaW5lLnNwbGl0KCcsJyk7XG5cdFx0XHRjb25zdCBhY2N0ID0gcGFydHNbMF0udHJpbSgpO1xuXHRcdFx0Y29uc3QgeyB1c2VybmFtZSwgaG9zdCB9ID0gQWNjdC5wYXJzZShhY2N0KTtcblx0XHRcdGxldCB3aXRoUmVwbGllczogYm9vbGVhbiB8IG51bGwgPSBudWxsO1xuXG5cdFx0XHRmb3IgKGNvbnN0IGtleVZhbHVlIG9mIHBhcnRzLnNsaWNlKDIpKSB7XG5cdFx0XHRcdGNvbnN0IFtrZXksIHZhbHVlXSA9IGtleVZhbHVlLnNwbGl0KCc9Jyk7XG5cdFx0XHRcdHN3aXRjaCAoa2V5KSB7XG5cdFx0XHRcdFx0Y2FzZSAnd2l0aFJlcGxpZXMnOlxuXHRcdFx0XHRcdFx0d2l0aFJlcGxpZXMgPSB2YWx1ZSA9PT0gJ3RydWUnO1xuXHRcdFx0XHRcdFx0YnJlYWs7XG5cdFx0XHRcdH1cblx0XHRcdH1cblxuXHRcdFx0aWYgKCFob3N0KSByZXR1cm47XG5cblx0XHRcdGxldCB0YXJnZXQgPSB0aGlzLnV0aWxpdHlTZXJ2aWNlLmlzU2VsZkhvc3QoaG9zdCkgPyBhd2FpdCB0aGlzLnVzZXJzUmVwb3NpdG9yeS5maW5kT25lQnkoe1xuXHRcdFx0XHRob3N0OiBJc051bGwoKSxcblx0XHRcdFx0dXNlcm5hbWVMb3dlcjogdXNlcm5hbWUudG9Mb3dlckNhc2UoKSxcblx0XHRcdH0pIDogYXdhaXQgdGhpcy51c2Vyc1JlcG9zaXRvcnkuZmluZE9uZUJ5KHtcblx0XHRcdFx0aG9zdDogdGhpcy51dGlsaXR5U2VydmljZS50b1B1bnkoaG9zdCksXG5cdFx0XHRcdHVzZXJuYW1lTG93ZXI6IHVzZXJuYW1lLnRvTG93ZXJDYXNlKCksXG5cdFx0XHR9KTtcblxuXHRcdFx0aWYgKGhvc3QgPT0gbnVsbCAmJiB0YXJnZXQgPT0gbnVsbCkgcmV0dXJuO1xuXG5cdFx0XHRpZiAodGFyZ2V0ID09IG51bGwpIHtcblx0XHRcdFx0dGFyZ2V0ID0gYXdhaXQgdGhpcy5yZW1vdGVVc2VyUmVzb2x2ZVNlcnZpY2UucmVzb2x2ZVVzZXIodXNlcm5hbWUsIGhvc3QpO1xuXHRcdFx0fVxuXG5cdFx0XHRpZiAodGFyZ2V0ID09IG51bGwpIHtcblx0XHRcdFx0dGhyb3cgbmV3IEVycm9yKGBVbmFibGUgdG8gcmVzb2x2ZSB1c2VyOiBAJHt1c2VybmFtZX1AJHtob3N0fWApO1xuXHRcdFx0fVxuXG5cdFx0XHQvLyBza2lwIG15c2VsZlxuXHRcdFx0aWYgKHRhcmdldC5pZCA9PT0gam9iLmRhdGEudXNlci5pZCkgcmV0dXJuO1xuXG5cdFx0XHR0aGlzLmxvZ2dlci5pbmZvKGBGb2xsb3cgJHt0YXJnZXQuaWR9ICR7am9iLmRhdGEud2l0aFJlcGxpZXMgPyAnd2l0aCByZXBsaWVzJyA6ICd3aXRob3V0IHJlcGxpZXMnfSAuLi5gKTtcblxuXHRcdFx0YXdhaXQgdGhpcy5xdWV1ZVNlcnZpY2UuY3JlYXRlRm9sbG93Sm9iKFt7IGZyb206IHVzZXIsIHRvOiB7IGlkOiB0YXJnZXQuaWQgfSwgc2lsZW50OiB0cnVlLCB3aXRoUmVwbGllczogd2l0aFJlcGxpZXMgPz8gam9iLmRhdGEud2l0aFJlcGxpZXMgfV0pO1xuXHRcdH0gY2F0Y2ggKGUpIHtcblx0XHRcdHRoaXMubG9nZ2VyLndhcm4oYEVycm9yOiAke2V9YCk7XG5cdFx0fVxuXHR9XG59XG4iXSwibmFtZXMiOlsiSW5qZWN0IiwiSW5qZWN0YWJsZSIsIklzTnVsbCIsIkRJIiwiQWNjdCIsIlJlbW90ZVVzZXJSZXNvbHZlU2VydmljZSIsIkRvd25sb2FkU2VydmljZSIsIlV0aWxpdHlTZXJ2aWNlIiwiYmluZFRoaXMiLCJRdWV1ZVNlcnZpY2UiLCJRdWV1ZUxvZ2dlclNlcnZpY2UiLCJJbXBvcnRGb2xsb3dpbmdQcm9jZXNzb3JTZXJ2aWNlIiwibG9nZ2VyIiwidXNlcnNSZXBvc2l0b3J5IiwiZHJpdmVGaWxlc1JlcG9zaXRvcnkiLCJxdWV1ZVNlcnZpY2UiLCJ1dGlsaXR5U2VydmljZSIsInJlbW90ZVVzZXJSZXNvbHZlU2VydmljZSIsImRvd25sb2FkU2VydmljZSIsInF1ZXVlTG9nZ2VyU2VydmljZSIsImNyZWF0ZVN1YkxvZ2dlciIsInByb2Nlc3MiLCJqb2IiLCJpbmZvIiwiZGF0YSIsInVzZXIiLCJpZCIsImZpbmRPbmVCeSIsImZpbGUiLCJmaWxlSWQiLCJjc3YiLCJkb3dubG9hZFRleHRGaWxlIiwidXJsIiwidGFyZ2V0cyIsInRyaW0iLCJzcGxpdCIsImNyZWF0ZUltcG9ydEZvbGxvd2luZ1RvRGJKb2IiLCJ3aXRoUmVwbGllcyIsInN1Y2MiLCJwcm9jZXNzRGIiLCJsaW5lIiwidGFyZ2V0IiwicGFydHMiLCJhY2N0IiwidXNlcm5hbWUiLCJob3N0IiwicGFyc2UiLCJrZXlWYWx1ZSIsInNsaWNlIiwia2V5IiwidmFsdWUiLCJpc1NlbGZIb3N0IiwidXNlcm5hbWVMb3dlciIsInRvTG93ZXJDYXNlIiwidG9QdW55IiwicmVzb2x2ZVVzZXIiLCJFcnJvciIsImNyZWF0ZUZvbGxvd0pvYiIsImZyb20iLCJ0byIsInNpbGVudCIsImUiLCJ3YXJuIl0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLE1BQU0sRUFBRUMsVUFBVSxRQUFRLGlCQUFpQjtBQUNwRCxTQUFTQyxNQUFNLFFBQVEsVUFBVTtBQUNqQyxTQUFTQyxFQUFFLFFBQVEsc0JBQWtCO0FBR3JDLFlBQVlDLFVBQVUscUJBQWlCO0FBQ3ZDLFNBQVNDLHdCQUF3QixRQUFRLHlDQUFxQztBQUM5RSxTQUFTQyxlQUFlLFFBQVEsZ0NBQTRCO0FBQzVELFNBQVNDLGNBQWMsUUFBUSwrQkFBMkI7QUFDMUQsU0FBU0MsUUFBUSxRQUFRLHNCQUFrQjtBQUMzQyxTQUFTQyxZQUFZLFFBQVEsNkJBQXlCO0FBQ3RELFNBQVNDLGtCQUFrQixRQUFRLDJCQUEyQjtBQUs5RCxPQUFPLE1BQU1DOzs7Ozs7OztJQUNKQyxPQUFlO0lBRXZCLFlBQ0MsQUFDUUMsZUFBZ0MsRUFFeEMsQUFDUUMsb0JBQTBDLEVBRWxELEFBQVFDLFlBQTBCLEVBQ2xDLEFBQVFDLGNBQThCLEVBQ3RDLEFBQVFDLHdCQUFrRCxFQUMxRCxBQUFRQyxlQUFnQyxFQUN4QyxBQUFRQyxrQkFBc0MsQ0FDN0M7YUFWT04sa0JBQUFBO2FBR0FDLHVCQUFBQTthQUVBQyxlQUFBQTthQUNBQyxpQkFBQUE7YUFDQUMsMkJBQUFBO2FBQ0FDLGtCQUFBQTthQUNBQyxxQkFBQUE7UUFFUixJQUFJLENBQUNQLE1BQU0sR0FBRyxJQUFJLENBQUNPLGtCQUFrQixDQUFDUCxNQUFNLENBQUNRLGVBQWUsQ0FBQztJQUM5RDtJQUVBLE1BQ2FDLFFBQVFDLEdBQWtDLEVBQWlCO1FBQ3ZFLElBQUksQ0FBQ1YsTUFBTSxDQUFDVyxJQUFJLENBQUMsQ0FBQyx1QkFBdUIsRUFBRUQsSUFBSUUsSUFBSSxDQUFDQyxJQUFJLENBQUNDLEVBQUUsQ0FBQyxJQUFJLENBQUM7UUFFakUsTUFBTUQsT0FBTyxNQUFNLElBQUksQ0FBQ1osZUFBZSxDQUFDYyxTQUFTLENBQUM7WUFBRUQsSUFBSUosSUFBSUUsSUFBSSxDQUFDQyxJQUFJLENBQUNDLEVBQUU7UUFBQztRQUN6RSxJQUFJRCxRQUFRLE1BQU07WUFDakI7UUFDRDtRQUVBLE1BQU1HLE9BQU8sTUFBTSxJQUFJLENBQUNkLG9CQUFvQixDQUFDYSxTQUFTLENBQUM7WUFDdERELElBQUlKLElBQUlFLElBQUksQ0FBQ0ssTUFBTTtRQUNwQjtRQUNBLElBQUlELFFBQVEsTUFBTTtZQUNqQjtRQUNEO1FBRUEsTUFBTUUsTUFBTSxNQUFNLElBQUksQ0FBQ1osZUFBZSxDQUFDYSxnQkFBZ0IsQ0FBQ0gsS0FBS0ksR0FBRztRQUNoRSxNQUFNQyxVQUFVSCxJQUFJSSxJQUFJLEdBQUdDLEtBQUssQ0FBQztRQUNqQyxJQUFJLENBQUNwQixZQUFZLENBQUNxQiw0QkFBNEIsQ0FBQztZQUFFVixJQUFJRCxLQUFLQyxFQUFFO1FBQUMsR0FBR08sU0FBU1gsSUFBSUUsSUFBSSxDQUFDYSxXQUFXO1FBRTdGLElBQUksQ0FBQ3pCLE1BQU0sQ0FBQzBCLElBQUksQ0FBQztJQUNsQjtJQUVBLE1BQ2FDLFVBQVVqQixHQUFzQyxFQUFpQjtRQUM3RSxNQUFNa0IsT0FBT2xCLElBQUlFLElBQUksQ0FBQ2lCLE1BQU07UUFDNUIsTUFBTWhCLE9BQU9ILElBQUlFLElBQUksQ0FBQ0MsSUFBSTtRQUUxQixJQUFJO1lBQ0gsTUFBTWlCLFFBQVFGLEtBQUtMLEtBQUssQ0FBQztZQUN6QixNQUFNUSxPQUFPRCxLQUFLLENBQUMsRUFBRSxDQUFDUixJQUFJO1lBQzFCLE1BQU0sRUFBRVUsUUFBUSxFQUFFQyxJQUFJLEVBQUUsR0FBR3pDLEtBQUswQyxLQUFLLENBQUNIO1lBQ3RDLElBQUlOLGNBQThCO1lBRWxDLEtBQUssTUFBTVUsWUFBWUwsTUFBTU0sS0FBSyxDQUFDLEdBQUk7Z0JBQ3RDLE1BQU0sQ0FBQ0MsS0FBS0MsTUFBTSxHQUFHSCxTQUFTWixLQUFLLENBQUM7Z0JBQ3BDLE9BQVFjO29CQUNQLEtBQUs7d0JBQ0paLGNBQWNhLFVBQVU7d0JBQ3hCO2dCQUNGO1lBQ0Q7WUFFQSxJQUFJLENBQUNMLE1BQU07WUFFWCxJQUFJSixTQUFTLElBQUksQ0FBQ3pCLGNBQWMsQ0FBQ21DLFVBQVUsQ0FBQ04sUUFBUSxNQUFNLElBQUksQ0FBQ2hDLGVBQWUsQ0FBQ2MsU0FBUyxDQUFDO2dCQUN4RmtCLE1BQU0zQztnQkFDTmtELGVBQWVSLFNBQVNTLFdBQVc7WUFDcEMsS0FBSyxNQUFNLElBQUksQ0FBQ3hDLGVBQWUsQ0FBQ2MsU0FBUyxDQUFDO2dCQUN6Q2tCLE1BQU0sSUFBSSxDQUFDN0IsY0FBYyxDQUFDc0MsTUFBTSxDQUFDVDtnQkFDakNPLGVBQWVSLFNBQVNTLFdBQVc7WUFDcEM7WUFFQSxJQUFJUixRQUFRLFFBQVFKLFVBQVUsTUFBTTtZQUVwQyxJQUFJQSxVQUFVLE1BQU07Z0JBQ25CQSxTQUFTLE1BQU0sSUFBSSxDQUFDeEIsd0JBQXdCLENBQUNzQyxXQUFXLENBQUNYLFVBQVVDO1lBQ3BFO1lBRUEsSUFBSUosVUFBVSxNQUFNO2dCQUNuQixNQUFNLElBQUllLE1BQU0sQ0FBQyx5QkFBeUIsRUFBRVosU0FBUyxDQUFDLEVBQUVDLE1BQU07WUFDL0Q7WUFFQSxjQUFjO1lBQ2QsSUFBSUosT0FBT2YsRUFBRSxLQUFLSixJQUFJRSxJQUFJLENBQUNDLElBQUksQ0FBQ0MsRUFBRSxFQUFFO1lBRXBDLElBQUksQ0FBQ2QsTUFBTSxDQUFDVyxJQUFJLENBQUMsQ0FBQyxPQUFPLEVBQUVrQixPQUFPZixFQUFFLENBQUMsQ0FBQyxFQUFFSixJQUFJRSxJQUFJLENBQUNhLFdBQVcsR0FBRyxpQkFBaUIsa0JBQWtCLElBQUksQ0FBQztZQUV2RyxNQUFNLElBQUksQ0FBQ3RCLFlBQVksQ0FBQzBDLGVBQWUsQ0FBQztnQkFBQztvQkFBRUMsTUFBTWpDO29CQUFNa0MsSUFBSTt3QkFBRWpDLElBQUllLE9BQU9mLEVBQUU7b0JBQUM7b0JBQUdrQyxRQUFRO29CQUFNdkIsYUFBYUEsZUFBZWYsSUFBSUUsSUFBSSxDQUFDYSxXQUFXO2dCQUFDO2FBQUU7UUFDaEosRUFBRSxPQUFPd0IsR0FBRztZQUNYLElBQUksQ0FBQ2pELE1BQU0sQ0FBQ2tELElBQUksQ0FBQyxDQUFDLE9BQU8sRUFBRUQsR0FBRztRQUMvQjtJQUNEO0FBQ0Q7Ozs7O21EQXhFZ0Msb0NBQUE7Ozs7Ozs7O21EQXVCRSxvQ0FBQTs7Ozs7OzJCQXZDckJoRDsyQkFHQUMifQ==