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
export class ImportBlockingProcessorService {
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
        this.logger = this.queueLoggerService.logger.createSubLogger('import-blocking');
    }
    async process(job) {
        this.logger.info(`Importing blocking of ${job.data.user.id} ...`);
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
        this.queueService.createImportBlockingToDbJob({
            id: user.id
        }, targets);
        this.logger.succ('Import jobs created');
    }
    async processDb(job) {
        const line = job.data.target;
        const user = job.data.user;
        try {
            const acct = line.split(',')[0].trim();
            const { username, host } = Acct.parse(acct);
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
            this.logger.info(`Block ${target.id} ...`);
            this.queueService.createBlockJob([
                {
                    from: {
                        id: user.id
                    },
                    to: {
                        id: target.id
                    },
                    silent: true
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
], ImportBlockingProcessorService.prototype, "process", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof Bull === "undefined" || typeof Bull.Job === "undefined" ? Object : Bull.Job
    ]),
    _ts_metadata("design:returntype", Promise)
], ImportBlockingProcessorService.prototype, "processDb", null);
ImportBlockingProcessorService = _ts_decorate([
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
], ImportBlockingProcessorService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uL3NyYy9xdWV1ZS9wcm9jZXNzb3JzL0ltcG9ydEJsb2NraW5nUHJvY2Vzc29yU2VydmljZS50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0LCBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHsgSXNOdWxsIH0gZnJvbSAndHlwZW9ybSc7XG5pbXBvcnQgeyBESSB9IGZyb20gJ0AvZGktc3ltYm9scy5qcyc7XG5pbXBvcnQgdHlwZSB7IFVzZXJzUmVwb3NpdG9yeSwgRHJpdmVGaWxlc1JlcG9zaXRvcnkgfSBmcm9tICdAL21vZGVscy9fLmpzJztcbmltcG9ydCB0eXBlIExvZ2dlciBmcm9tICdAL2xvZ2dlci5qcyc7XG5pbXBvcnQgKiBhcyBBY2N0IGZyb20gJ0AvbWlzYy9hY2N0LmpzJztcbmltcG9ydCB7IFJlbW90ZVVzZXJSZXNvbHZlU2VydmljZSB9IGZyb20gJ0AvY29yZS9SZW1vdGVVc2VyUmVzb2x2ZVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgRG93bmxvYWRTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL0Rvd25sb2FkU2VydmljZS5qcyc7XG5pbXBvcnQgeyBVdGlsaXR5U2VydmljZSB9IGZyb20gJ0AvY29yZS9VdGlsaXR5U2VydmljZS5qcyc7XG5pbXBvcnQgeyBiaW5kVGhpcyB9IGZyb20gJ0AvZGVjb3JhdG9ycy5qcyc7XG5pbXBvcnQgeyBRdWV1ZVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvUXVldWVTZXJ2aWNlLmpzJztcbmltcG9ydCB7IFF1ZXVlTG9nZ2VyU2VydmljZSB9IGZyb20gJy4uL1F1ZXVlTG9nZ2VyU2VydmljZS5qcyc7XG5pbXBvcnQgdHlwZSAqIGFzIEJ1bGwgZnJvbSAnYnVsbG1xJztcbmltcG9ydCB0eXBlIHsgRGJVc2VySW1wb3J0Sm9iRGF0YSwgRGJVc2VySW1wb3J0VG9EYkpvYkRhdGEgfSBmcm9tICcuLi90eXBlcy5qcyc7XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBjbGFzcyBJbXBvcnRCbG9ja2luZ1Byb2Nlc3NvclNlcnZpY2Uge1xuXHRwcml2YXRlIGxvZ2dlcjogTG9nZ2VyO1xuXG5cdGNvbnN0cnVjdG9yKFxuXHRcdEBJbmplY3QoREkudXNlcnNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgdXNlcnNSZXBvc2l0b3J5OiBVc2Vyc1JlcG9zaXRvcnksXG5cblx0XHRASW5qZWN0KERJLmRyaXZlRmlsZXNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgZHJpdmVGaWxlc1JlcG9zaXRvcnk6IERyaXZlRmlsZXNSZXBvc2l0b3J5LFxuXG5cdFx0cHJpdmF0ZSBxdWV1ZVNlcnZpY2U6IFF1ZXVlU2VydmljZSxcblx0XHRwcml2YXRlIHV0aWxpdHlTZXJ2aWNlOiBVdGlsaXR5U2VydmljZSxcblx0XHRwcml2YXRlIHJlbW90ZVVzZXJSZXNvbHZlU2VydmljZTogUmVtb3RlVXNlclJlc29sdmVTZXJ2aWNlLFxuXHRcdHByaXZhdGUgZG93bmxvYWRTZXJ2aWNlOiBEb3dubG9hZFNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBxdWV1ZUxvZ2dlclNlcnZpY2U6IFF1ZXVlTG9nZ2VyU2VydmljZSxcblx0KSB7XG5cdFx0dGhpcy5sb2dnZXIgPSB0aGlzLnF1ZXVlTG9nZ2VyU2VydmljZS5sb2dnZXIuY3JlYXRlU3ViTG9nZ2VyKCdpbXBvcnQtYmxvY2tpbmcnKTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgcHJvY2Vzcyhqb2I6IEJ1bGwuSm9iPERiVXNlckltcG9ydEpvYkRhdGE+KTogUHJvbWlzZTx2b2lkPiB7XG5cdFx0dGhpcy5sb2dnZXIuaW5mbyhgSW1wb3J0aW5nIGJsb2NraW5nIG9mICR7am9iLmRhdGEudXNlci5pZH0gLi4uYCk7XG5cblx0XHRjb25zdCB1c2VyID0gYXdhaXQgdGhpcy51c2Vyc1JlcG9zaXRvcnkuZmluZE9uZUJ5KHsgaWQ6IGpvYi5kYXRhLnVzZXIuaWQgfSk7XG5cdFx0aWYgKHVzZXIgPT0gbnVsbCkge1xuXHRcdFx0cmV0dXJuO1xuXHRcdH1cblxuXHRcdGNvbnN0IGZpbGUgPSBhd2FpdCB0aGlzLmRyaXZlRmlsZXNSZXBvc2l0b3J5LmZpbmRPbmVCeSh7XG5cdFx0XHRpZDogam9iLmRhdGEuZmlsZUlkLFxuXHRcdH0pO1xuXHRcdGlmIChmaWxlID09IG51bGwpIHtcblx0XHRcdHJldHVybjtcblx0XHR9XG5cblx0XHRjb25zdCBjc3YgPSBhd2FpdCB0aGlzLmRvd25sb2FkU2VydmljZS5kb3dubG9hZFRleHRGaWxlKGZpbGUudXJsKTtcblx0XHRjb25zdCB0YXJnZXRzID0gY3N2LnRyaW0oKS5zcGxpdCgnXFxuJyk7XG5cdFx0dGhpcy5xdWV1ZVNlcnZpY2UuY3JlYXRlSW1wb3J0QmxvY2tpbmdUb0RiSm9iKHsgaWQ6IHVzZXIuaWQgfSwgdGFyZ2V0cyk7XG5cblx0XHR0aGlzLmxvZ2dlci5zdWNjKCdJbXBvcnQgam9icyBjcmVhdGVkJyk7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIHByb2Nlc3NEYihqb2I6IEJ1bGwuSm9iPERiVXNlckltcG9ydFRvRGJKb2JEYXRhPik6IFByb21pc2U8dm9pZD4ge1xuXHRcdGNvbnN0IGxpbmUgPSBqb2IuZGF0YS50YXJnZXQ7XG5cdFx0Y29uc3QgdXNlciA9IGpvYi5kYXRhLnVzZXI7XG5cblx0XHR0cnkge1xuXHRcdFx0Y29uc3QgYWNjdCA9IGxpbmUuc3BsaXQoJywnKVswXS50cmltKCk7XG5cdFx0XHRjb25zdCB7IHVzZXJuYW1lLCBob3N0IH0gPSBBY2N0LnBhcnNlKGFjY3QpO1xuXG5cdFx0XHRpZiAoIWhvc3QpIHJldHVybjtcblxuXHRcdFx0bGV0IHRhcmdldCA9IHRoaXMudXRpbGl0eVNlcnZpY2UuaXNTZWxmSG9zdChob3N0KSA/IGF3YWl0IHRoaXMudXNlcnNSZXBvc2l0b3J5LmZpbmRPbmVCeSh7XG5cdFx0XHRcdGhvc3Q6IElzTnVsbCgpLFxuXHRcdFx0XHR1c2VybmFtZUxvd2VyOiB1c2VybmFtZS50b0xvd2VyQ2FzZSgpLFxuXHRcdFx0fSkgOiBhd2FpdCB0aGlzLnVzZXJzUmVwb3NpdG9yeS5maW5kT25lQnkoe1xuXHRcdFx0XHRob3N0OiB0aGlzLnV0aWxpdHlTZXJ2aWNlLnRvUHVueShob3N0KSxcblx0XHRcdFx0dXNlcm5hbWVMb3dlcjogdXNlcm5hbWUudG9Mb3dlckNhc2UoKSxcblx0XHRcdH0pO1xuXG5cdFx0XHRpZiAoaG9zdCA9PSBudWxsICYmIHRhcmdldCA9PSBudWxsKSByZXR1cm47XG5cblx0XHRcdGlmICh0YXJnZXQgPT0gbnVsbCkge1xuXHRcdFx0XHR0YXJnZXQgPSBhd2FpdCB0aGlzLnJlbW90ZVVzZXJSZXNvbHZlU2VydmljZS5yZXNvbHZlVXNlcih1c2VybmFtZSwgaG9zdCk7XG5cdFx0XHR9XG5cblx0XHRcdGlmICh0YXJnZXQgPT0gbnVsbCkge1xuXHRcdFx0XHR0aHJvdyBuZXcgRXJyb3IoYFVuYWJsZSB0byByZXNvbHZlIHVzZXI6IEAke3VzZXJuYW1lfUAke2hvc3R9YCk7XG5cdFx0XHR9XG5cblx0XHRcdC8vIHNraXAgbXlzZWxmXG5cdFx0XHRpZiAodGFyZ2V0LmlkID09PSBqb2IuZGF0YS51c2VyLmlkKSByZXR1cm47XG5cblx0XHRcdHRoaXMubG9nZ2VyLmluZm8oYEJsb2NrICR7dGFyZ2V0LmlkfSAuLi5gKTtcblxuXHRcdFx0dGhpcy5xdWV1ZVNlcnZpY2UuY3JlYXRlQmxvY2tKb2IoW3sgZnJvbTogeyBpZDogdXNlci5pZCB9LCB0bzogeyBpZDogdGFyZ2V0LmlkIH0sIHNpbGVudDogdHJ1ZSB9XSk7XG5cdFx0fSBjYXRjaCAoZSkge1xuXHRcdFx0dGhpcy5sb2dnZXIud2FybihgRXJyb3I6ICR7ZX1gKTtcblx0XHR9XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJJbmplY3QiLCJJbmplY3RhYmxlIiwiSXNOdWxsIiwiREkiLCJBY2N0IiwiUmVtb3RlVXNlclJlc29sdmVTZXJ2aWNlIiwiRG93bmxvYWRTZXJ2aWNlIiwiVXRpbGl0eVNlcnZpY2UiLCJiaW5kVGhpcyIsIlF1ZXVlU2VydmljZSIsIlF1ZXVlTG9nZ2VyU2VydmljZSIsIkltcG9ydEJsb2NraW5nUHJvY2Vzc29yU2VydmljZSIsImxvZ2dlciIsInVzZXJzUmVwb3NpdG9yeSIsImRyaXZlRmlsZXNSZXBvc2l0b3J5IiwicXVldWVTZXJ2aWNlIiwidXRpbGl0eVNlcnZpY2UiLCJyZW1vdGVVc2VyUmVzb2x2ZVNlcnZpY2UiLCJkb3dubG9hZFNlcnZpY2UiLCJxdWV1ZUxvZ2dlclNlcnZpY2UiLCJjcmVhdGVTdWJMb2dnZXIiLCJwcm9jZXNzIiwiam9iIiwiaW5mbyIsImRhdGEiLCJ1c2VyIiwiaWQiLCJmaW5kT25lQnkiLCJmaWxlIiwiZmlsZUlkIiwiY3N2IiwiZG93bmxvYWRUZXh0RmlsZSIsInVybCIsInRhcmdldHMiLCJ0cmltIiwic3BsaXQiLCJjcmVhdGVJbXBvcnRCbG9ja2luZ1RvRGJKb2IiLCJzdWNjIiwicHJvY2Vzc0RiIiwibGluZSIsInRhcmdldCIsImFjY3QiLCJ1c2VybmFtZSIsImhvc3QiLCJwYXJzZSIsImlzU2VsZkhvc3QiLCJ1c2VybmFtZUxvd2VyIiwidG9Mb3dlckNhc2UiLCJ0b1B1bnkiLCJyZXNvbHZlVXNlciIsIkVycm9yIiwiY3JlYXRlQmxvY2tKb2IiLCJmcm9tIiwidG8iLCJzaWxlbnQiLCJlIiwid2FybiJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxNQUFNLEVBQUVDLFVBQVUsUUFBUSxpQkFBaUI7QUFDcEQsU0FBU0MsTUFBTSxRQUFRLFVBQVU7QUFDakMsU0FBU0MsRUFBRSxRQUFRLHNCQUFrQjtBQUdyQyxZQUFZQyxVQUFVLHFCQUFpQjtBQUN2QyxTQUFTQyx3QkFBd0IsUUFBUSx5Q0FBcUM7QUFDOUUsU0FBU0MsZUFBZSxRQUFRLGdDQUE0QjtBQUM1RCxTQUFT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