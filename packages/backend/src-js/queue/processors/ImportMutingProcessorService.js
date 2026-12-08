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
import { UserMutingService } from "../../core/UserMutingService.js";
import { UtilityService } from "../../core/UtilityService.js";
import { bindThis } from "../../decorators.js";
import { QueueLoggerService } from "../QueueLoggerService.js";
export class ImportMutingProcessorService {
    usersRepository;
    driveFilesRepository;
    utilityService;
    userMutingService;
    remoteUserResolveService;
    downloadService;
    queueLoggerService;
    logger;
    constructor(usersRepository, driveFilesRepository, utilityService, userMutingService, remoteUserResolveService, downloadService, queueLoggerService){
        this.usersRepository = usersRepository;
        this.driveFilesRepository = driveFilesRepository;
        this.utilityService = utilityService;
        this.userMutingService = userMutingService;
        this.remoteUserResolveService = remoteUserResolveService;
        this.downloadService = downloadService;
        this.queueLoggerService = queueLoggerService;
        this.logger = this.queueLoggerService.logger.createSubLogger('import-muting');
    }
    async process(job) {
        this.logger.info(`Importing muting of ${job.data.user.id} ...`);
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
        let linenum = 0;
        for (const line of csv.trim().split('\n')){
            linenum++;
            try {
                const acct = line.split(',')[0].trim();
                const { username, host } = Acct.parse(acct);
                if (!host) continue;
                let target = this.utilityService.isSelfHost(host) ? await this.usersRepository.findOneBy({
                    host: IsNull(),
                    usernameLower: username.toLowerCase()
                }) : await this.usersRepository.findOneBy({
                    host: this.utilityService.toPuny(host),
                    usernameLower: username.toLowerCase()
                });
                if (host == null && target == null) continue;
                if (target == null) {
                    target = await this.remoteUserResolveService.resolveUser(username, host);
                }
                if (target == null) {
                    throw new Error(`cannot resolve user: @${username}@${host}`);
                }
                // skip myself
                if (target.id === job.data.user.id) continue;
                this.logger.info(`Mute[${linenum}] ${target.id} ...`);
                await this.userMutingService.mute(user, target);
            } catch (e) {
                this.logger.warn(`Error in line:${linenum} ${e}`);
            }
        }
        this.logger.succ('Imported');
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof Bull === "undefined" || typeof Bull.Job === "undefined" ? Object : Bull.Job
    ]),
    _ts_metadata("design:returntype", Promise)
], ImportMutingProcessorService.prototype, "process", null);
ImportMutingProcessorService = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.usersRepository)),
    _ts_param(1, Inject(DI.driveFilesRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof UsersRepository === "undefined" ? Object : UsersRepository,
        typeof DriveFilesRepository === "undefined" ? Object : DriveFilesRepository,
        typeof UtilityService === "undefined" ? Object : UtilityService,
        typeof UserMutingService === "undefined" ? Object : UserMutingService,
        typeof RemoteUserResolveService === "undefined" ? Object : RemoteUserResolveService,
        typeof DownloadService === "undefined" ? Object : DownloadService,
        typeof QueueLoggerService === "undefined" ? Object : QueueLoggerService
    ])
], ImportMutingProcessorService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uL3NyYy9xdWV1ZS9wcm9jZXNzb3JzL0ltcG9ydE11dGluZ1Byb2Nlc3NvclNlcnZpY2UudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEluamVjdCwgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB7IElzTnVsbCB9IGZyb20gJ3R5cGVvcm0nO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuaW1wb3J0IHR5cGUgeyBVc2Vyc1JlcG9zaXRvcnksIERyaXZlRmlsZXNSZXBvc2l0b3J5IH0gZnJvbSAnQC9tb2RlbHMvXy5qcyc7XG5pbXBvcnQgdHlwZSBMb2dnZXIgZnJvbSAnQC9sb2dnZXIuanMnO1xuaW1wb3J0ICogYXMgQWNjdCBmcm9tICdAL21pc2MvYWNjdC5qcyc7XG5pbXBvcnQgeyBSZW1vdGVVc2VyUmVzb2x2ZVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvUmVtb3RlVXNlclJlc29sdmVTZXJ2aWNlLmpzJztcbmltcG9ydCB7IERvd25sb2FkU2VydmljZSB9IGZyb20gJ0AvY29yZS9Eb3dubG9hZFNlcnZpY2UuanMnO1xuaW1wb3J0IHsgVXNlck11dGluZ1NlcnZpY2UgfSBmcm9tICdAL2NvcmUvVXNlck11dGluZ1NlcnZpY2UuanMnO1xuaW1wb3J0IHsgVXRpbGl0eVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvVXRpbGl0eVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgYmluZFRoaXMgfSBmcm9tICdAL2RlY29yYXRvcnMuanMnO1xuaW1wb3J0IHsgUXVldWVMb2dnZXJTZXJ2aWNlIH0gZnJvbSAnLi4vUXVldWVMb2dnZXJTZXJ2aWNlLmpzJztcbmltcG9ydCB0eXBlICogYXMgQnVsbCBmcm9tICdidWxsbXEnO1xuaW1wb3J0IHR5cGUgeyBEYlVzZXJJbXBvcnRKb2JEYXRhIH0gZnJvbSAnLi4vdHlwZXMuanMnO1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgY2xhc3MgSW1wb3J0TXV0aW5nUHJvY2Vzc29yU2VydmljZSB7XG5cdHByaXZhdGUgbG9nZ2VyOiBMb2dnZXI7XG5cblx0Y29uc3RydWN0b3IoXG5cdFx0QEluamVjdChESS51c2Vyc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSB1c2Vyc1JlcG9zaXRvcnk6IFVzZXJzUmVwb3NpdG9yeSxcblxuXHRcdEBJbmplY3QoREkuZHJpdmVGaWxlc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSBkcml2ZUZpbGVzUmVwb3NpdG9yeTogRHJpdmVGaWxlc1JlcG9zaXRvcnksXG5cblx0XHRwcml2YXRlIHV0aWxpdHlTZXJ2aWNlOiBVdGlsaXR5U2VydmljZSxcblx0XHRwcml2YXRlIHVzZXJNdXRpbmdTZXJ2aWNlOiBVc2VyTXV0aW5nU2VydmljZSxcblx0XHRwcml2YXRlIHJlbW90ZVVzZXJSZXNvbHZlU2VydmljZTogUmVtb3RlVXNlclJlc29sdmVTZXJ2aWNlLFxuXHRcdHByaXZhdGUgZG93bmxvYWRTZXJ2aWNlOiBEb3dubG9hZFNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBxdWV1ZUxvZ2dlclNlcnZpY2U6IFF1ZXVlTG9nZ2VyU2VydmljZSxcblx0KSB7XG5cdFx0dGhpcy5sb2dnZXIgPSB0aGlzLnF1ZXVlTG9nZ2VyU2VydmljZS5sb2dnZXIuY3JlYXRlU3ViTG9nZ2VyKCdpbXBvcnQtbXV0aW5nJyk7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIHByb2Nlc3Moam9iOiBCdWxsLkpvYjxEYlVzZXJJbXBvcnRKb2JEYXRhPik6IFByb21pc2U8dm9pZD4ge1xuXHRcdHRoaXMubG9nZ2VyLmluZm8oYEltcG9ydGluZyBtdXRpbmcgb2YgJHtqb2IuZGF0YS51c2VyLmlkfSAuLi5gKTtcblxuXHRcdGNvbnN0IHVzZXIgPSBhd2FpdCB0aGlzLnVzZXJzUmVwb3NpdG9yeS5maW5kT25lQnkoeyBpZDogam9iLmRhdGEudXNlci5pZCB9KTtcblx0XHRpZiAodXNlciA9PSBudWxsKSB7XG5cdFx0XHRyZXR1cm47XG5cdFx0fVxuXG5cdFx0Y29uc3QgZmlsZSA9IGF3YWl0IHRoaXMuZHJpdmVGaWxlc1JlcG9zaXRvcnkuZmluZE9uZUJ5KHtcblx0XHRcdGlkOiBqb2IuZGF0YS5maWxlSWQsXG5cdFx0fSk7XG5cdFx0aWYgKGZpbGUgPT0gbnVsbCkge1xuXHRcdFx0cmV0dXJuO1xuXHRcdH1cblxuXHRcdGNvbnN0IGNzdiA9IGF3YWl0IHRoaXMuZG93bmxvYWRTZXJ2aWNlLmRvd25sb2FkVGV4dEZpbGUoZmlsZS51cmwpO1xuXG5cdFx0bGV0IGxpbmVudW0gPSAwO1xuXG5cdFx0Zm9yIChjb25zdCBsaW5lIG9mIGNzdi50cmltKCkuc3BsaXQoJ1xcbicpKSB7XG5cdFx0XHRsaW5lbnVtKys7XG5cblx0XHRcdHRyeSB7XG5cdFx0XHRcdGNvbnN0IGFjY3QgPSBsaW5lLnNwbGl0KCcsJylbMF0udHJpbSgpO1xuXHRcdFx0XHRjb25zdCB7IHVzZXJuYW1lLCBob3N0IH0gPSBBY2N0LnBhcnNlKGFjY3QpO1xuXG5cdFx0XHRcdGlmICghaG9zdCkgY29udGludWU7XG5cblx0XHRcdFx0bGV0IHRhcmdldCA9IHRoaXMudXRpbGl0eVNlcnZpY2UuaXNTZWxmSG9zdChob3N0KSA/IGF3YWl0IHRoaXMudXNlcnNSZXBvc2l0b3J5LmZpbmRPbmVCeSh7XG5cdFx0XHRcdFx0aG9zdDogSXNOdWxsKCksXG5cdFx0XHRcdFx0dXNlcm5hbWVMb3dlcjogdXNlcm5hbWUudG9Mb3dlckNhc2UoKSxcblx0XHRcdFx0fSkgOiBhd2FpdCB0aGlzLnVzZXJzUmVwb3NpdG9yeS5maW5kT25lQnkoe1xuXHRcdFx0XHRcdGhvc3Q6IHRoaXMudXRpbGl0eVNlcnZpY2UudG9QdW55KGhvc3QpLFxuXHRcdFx0XHRcdHVzZXJuYW1lTG93ZXI6IHVzZXJuYW1lLnRvTG93ZXJDYXNlKCksXG5cdFx0XHRcdH0pO1xuXG5cdFx0XHRcdGlmIChob3N0ID09IG51bGwgJiYgdGFyZ2V0ID09IG51bGwpIGNvbnRpbnVlO1xuXG5cdFx0XHRcdGlmICh0YXJnZXQgPT0gbnVsbCkge1xuXHRcdFx0XHRcdHRhcmdldCA9IGF3YWl0IHRoaXMucmVtb3RlVXNlclJlc29sdmVTZXJ2aWNlLnJlc29sdmVVc2VyKHVzZXJuYW1lLCBob3N0KTtcblx0XHRcdFx0fVxuXG5cdFx0XHRcdGlmICh0YXJnZXQgPT0gbnVsbCkge1xuXHRcdFx0XHRcdHRocm93IG5ldyBFcnJvcihgY2Fubm90IHJlc29sdmUgdXNlcjogQCR7dXNlcm5hbWV9QCR7aG9zdH1gKTtcblx0XHRcdFx0fVxuXG5cdFx0XHRcdC8vIHNraXAgbXlzZWxmXG5cdFx0XHRcdGlmICh0YXJnZXQuaWQgPT09IGpvYi5kYXRhLnVzZXIuaWQpIGNvbnRpbnVlO1xuXG5cdFx0XHRcdHRoaXMubG9nZ2VyLmluZm8oYE11dGVbJHtsaW5lbnVtfV0gJHt0YXJnZXQuaWR9IC4uLmApO1xuXG5cdFx0XHRcdGF3YWl0IHRoaXMudXNlck11dGluZ1NlcnZpY2UubXV0ZSh1c2VyLCB0YXJnZXQpO1xuXHRcdFx0fSBjYXRjaCAoZSkge1xuXHRcdFx0XHR0aGlzLmxvZ2dlci53YXJuKGBFcnJvciBpbiBsaW5lOiR7bGluZW51bX0gJHtlfWApO1xuXHRcdFx0fVxuXHRcdH1cblxuXHRcdHRoaXMubG9nZ2VyLnN1Y2MoJ0ltcG9ydGVkJyk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJJbmplY3QiLCJJbmplY3RhYmxlIiwiSXNOdWxsIiwiREkiLCJBY2N0IiwiUmVtb3RlVXNlclJlc29sdmVTZXJ2aWNlIiwiRG93bmxvYWRTZXJ2aWNlIiwiVXNlck11dGluZ1NlcnZpY2UiLCJVdGlsaXR5U2VydmljZSIsImJpbmRUaGlzIiwiUXVldWVMb2dnZXJTZXJ2aWNlIiwiSW1wb3J0TXV0aW5nUHJvY2Vzc29yU2VydmljZSIsImxvZ2dlciIsInVzZXJzUmVwb3NpdG9yeSIsImRyaXZlRmlsZXNSZXBvc2l0b3J5IiwidXRpbGl0eVNlcnZpY2UiLCJ1c2VyTXV0aW5nU2VydmljZSIsInJlbW90ZVVzZXJSZXNvbHZlU2VydmljZSIsImRvd25sb2FkU2VydmljZSIsInF1ZXVlTG9nZ2VyU2VydmljZSIsImNyZWF0ZVN1YkxvZ2dlciIsInByb2Nlc3MiLCJqb2IiLCJpbmZvIiwiZGF0YSIsInVzZXIiLCJpZCIsImZpbmRPbmVCeSIsImZpbGUiLCJmaWxlSWQiLCJjc3YiLCJkb3dubG9hZFRleHRGaWxlIiwidXJsIiwibGluZW51bSIsImxpbmUiLCJ0cmltIiwic3BsaXQiLCJhY2N0IiwidXNlcm5hbWUiLCJob3N0IiwicGFyc2UiLCJ0YXJnZXQiLCJpc1NlbGZIb3N0IiwidXNlcm5hbWVMb3dlciIsInRvTG93ZXJDYXNlIiwidG9QdW55IiwicmVzb2x2ZVVzZXIiLCJFcnJvciIsIm11dGUiLCJlIiwid2FybiIsInN1Y2MiXSwibWFwcGluZ3MiOiI7Ozs7Ozs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBU0EsTUFBTSxFQUFFQyxVQUFVLFFBQVEsaUJBQWlCO0FBQ3BELFNBQVNDLE1BQU0sUUFBUSxVQUFVO0FBQ2pDLFNBQVNDLEVBQUUsUUFBUSxzQkFBa0I7QUFHckMsWUFBWUMsVUFBVSxxQkFBaUI7QUFDdkMsU0FBU0Msd0JBQXdCLFFBQVEseUNBQXFDO0FBQzlFLFNBQVNDLGVBQWUsUUFBUSxnQ0FBNEI7QUFDNUQsU0FBU0MsaUJBQWlCLFFBQVEsa0NBQThCO0FBQ2hFLFNBQVNDLGNBQWMsUUFBUSwrQkFBMkI7QUFDMUQsU0FBU0MsUUFBUSxRQUFRLHNCQUFrQjtBQUMzQyxTQUFTQyxrQkFBa0IsUUFBUSwyQkFBMkI7QUFLOUQsT0FBTyxNQUFNQzs7Ozs7Ozs7SUFDSkMsT0FBZTtJQUV2QixZQUNDLEFBQ1FDLGVBQWdDLEVBRXhDLEFBQ1FDLG9CQUEwQyxFQUVsRCxBQUFRQyxjQUE4QixFQUN0QyxBQUFRQyxpQkFBb0MsRUFDNUMsQUFBUUMsd0JBQWtELEVBQzFELEFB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