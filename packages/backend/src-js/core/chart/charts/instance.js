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
 */ import { Injectable, Inject } from "@nestjs/common";
import { DataSource } from "typeorm";
import * as Redis from "ioredis";
import { DI } from "../../../di-symbols.js";
import { UtilityService } from "../../UtilityService.js";
import { bindThis } from "../../../decorators.js";
import { acquireChartInsertLock } from "../../../misc/distributed-lock.js";
import Chart from "../core.js";
import { ChartLoggerService } from "../ChartLoggerService.js";
import { name, schema } from "./entities/instance.js";
export default class InstanceChart extends Chart {
    db;
    redisClient;
    usersRepository;
    notesRepository;
    driveFilesRepository;
    followingsRepository;
    utilityService;
    chartLoggerService;
    constructor(db, redisClient, usersRepository, notesRepository, driveFilesRepository, followingsRepository, utilityService, chartLoggerService){
        super(db, (k)=>acquireChartInsertLock(redisClient, k), chartLoggerService.logger, name, schema, true), this.db = db, this.redisClient = redisClient, this.usersRepository = usersRepository, this.notesRepository = notesRepository, this.driveFilesRepository = driveFilesRepository, this.followingsRepository = followingsRepository, this.utilityService = utilityService, this.chartLoggerService = chartLoggerService;
    }
    async tickMajor(group) {
        const [notesCount, usersCount, followingCount, followersCount, driveFiles] = await Promise.all([
            this.notesRepository.countBy({
                userHost: group
            }),
            this.usersRepository.countBy({
                host: group
            }),
            this.followingsRepository.countBy({
                followerHost: group
            }),
            this.followingsRepository.countBy({
                followeeHost: group
            }),
            this.driveFilesRepository.countBy({
                userHost: group
            })
        ]);
        return {
            'notes.total': notesCount,
            'users.total': usersCount,
            'following.total': followingCount,
            'followers.total': followersCount,
            'drive.totalFiles': driveFiles
        };
    }
    async tickMinor() {
        return {};
    }
    async requestReceived(host) {
        await this.commit({
            'requests.received': 1
        }, this.utilityService.toPuny(host));
    }
    async requestSent(host, isSucceeded) {
        await this.commit({
            'requests.succeeded': isSucceeded ? 1 : 0,
            'requests.failed': isSucceeded ? 0 : 1
        }, this.utilityService.toPuny(host));
    }
    async newUser(host) {
        await this.commit({
            'users.total': 1,
            'users.inc': 1
        }, this.utilityService.toPuny(host));
    }
    async updateNote(host, note, isAdditional) {
        await this.commit({
            'notes.total': isAdditional ? 1 : -1,
            'notes.inc': isAdditional ? 1 : 0,
            'notes.dec': isAdditional ? 0 : 1,
            'notes.diffs.normal': note.replyId == null && note.renoteId == null ? isAdditional ? 1 : -1 : 0,
            'notes.diffs.renote': note.renoteId != null ? isAdditional ? 1 : -1 : 0,
            'notes.diffs.reply': note.replyId != null ? isAdditional ? 1 : -1 : 0,
            'notes.diffs.withFile': note.fileIds.length > 0 ? isAdditional ? 1 : -1 : 0
        }, this.utilityService.toPuny(host));
    }
    async updateFollowing(host, isAdditional) {
        await this.commit({
            'following.total': isAdditional ? 1 : -1,
            'following.inc': isAdditional ? 1 : 0,
            'following.dec': isAdditional ? 0 : 1
        }, this.utilityService.toPuny(host));
    }
    async updateFollowers(host, isAdditional) {
        await this.commit({
            'followers.total': isAdditional ? 1 : -1,
            'followers.inc': isAdditional ? 1 : 0,
            'followers.dec': isAdditional ? 0 : 1
        }, this.utilityService.toPuny(host));
    }
    async updateDrive(file, isAdditional) {
        const fileSizeKb = file.size / 1000;
        await this.commit({
            'drive.totalFiles': isAdditional ? 1 : -1,
            'drive.incFiles': isAdditional ? 1 : 0,
            'drive.incUsage': isAdditional ? fileSizeKb : 0,
            'drive.decFiles': isAdditional ? 1 : 0,
            'drive.decUsage': isAdditional ? fileSizeKb : 0
        }, file.userHost);
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        String
    ]),
    _ts_metadata("design:returntype", Promise)
], InstanceChart.prototype, "requestReceived", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        String,
        Boolean
    ]),
    _ts_metadata("design:returntype", Promise)
], InstanceChart.prototype, "requestSent", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        String
    ]),
    _ts_metadata("design:returntype", Promise)
], InstanceChart.prototype, "newUser", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        String,
        typeof MiNote === "undefined" ? Object : MiNote,
        Boolean
    ]),
    _ts_metadata("design:returntype", Promise)
], InstanceChart.prototype, "updateNote", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        String,
        Boolean
    ]),
    _ts_metadata("design:returntype", Promise)
], InstanceChart.prototype, "updateFollowing", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        String,
        Boolean
    ]),
    _ts_metadata("design:returntype", Promise)
], InstanceChart.prototype, "updateFollowers", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiDriveFile === "undefined" ? Object : MiDriveFile,
        Boolean
    ]),
    _ts_metadata("design:returntype", Promise)
], InstanceChart.prototype, "updateDrive", null);
InstanceChart = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.db)),
    _ts_param(1, Inject(DI.redis)),
    _ts_param(2, Inject(DI.usersRepository)),
    _ts_param(3, Inject(DI.notesRepository)),
    _ts_param(4, Inject(DI.driveFilesRepository)),
    _ts_param(5, Inject(DI.followingsRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof DataSource === "undefined" ? Object : DataSource,
        typeof Redis === "undefined" || typeof Redis.Redis === "undefined" ? Object : Redis.Redis,
        typeof UsersRepository === "undefined" ? Object : UsersRepository,
        typeof NotesRepository === "undefined" ? Object : NotesRepository,
        typeof DriveFilesRepository === "undefined" ? Object : DriveFilesRepository,
        typeof FollowingsRepository === "undefined" ? Object : FollowingsRepository,
        typeof UtilityService === "undefined" ? Object : UtilityService,
        typeof ChartLoggerService === "undefined" ? Object : ChartLoggerService
    ])
], InstanceChart);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9jb3JlL2NoYXJ0L2NoYXJ0cy9pbnN0YW5jZS50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0YWJsZSwgSW5qZWN0IH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHsgRGF0YVNvdXJjZSB9IGZyb20gJ3R5cGVvcm0nO1xuaW1wb3J0ICogYXMgUmVkaXMgZnJvbSAnaW9yZWRpcyc7XG5pbXBvcnQgdHlwZSB7IERyaXZlRmlsZXNSZXBvc2l0b3J5LCBGb2xsb3dpbmdzUmVwb3NpdG9yeSwgVXNlcnNSZXBvc2l0b3J5LCBOb3Rlc1JlcG9zaXRvcnkgfSBmcm9tICdAL21vZGVscy9fLmpzJztcbmltcG9ydCB0eXBlIHsgTWlEcml2ZUZpbGUgfSBmcm9tICdAL21vZGVscy9Ecml2ZUZpbGUuanMnO1xuaW1wb3J0IHR5cGUgeyBNaU5vdGUgfSBmcm9tICdAL21vZGVscy9Ob3RlLmpzJztcbmltcG9ydCB7IERJIH0gZnJvbSAnQC9kaS1zeW1ib2xzLmpzJztcbmltcG9ydCB7IFV0aWxpdHlTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL1V0aWxpdHlTZXJ2aWNlLmpzJztcbmltcG9ydCB7IGJpbmRUaGlzIH0gZnJvbSAnQC9kZWNvcmF0b3JzLmpzJztcbmltcG9ydCB7IGFjcXVpcmVDaGFydEluc2VydExvY2sgfSBmcm9tICdAL21pc2MvZGlzdHJpYnV0ZWQtbG9jay5qcyc7XG5pbXBvcnQgQ2hhcnQgZnJvbSAnLi4vY29yZS5qcyc7XG5pbXBvcnQgeyBDaGFydExvZ2dlclNlcnZpY2UgfSBmcm9tICcuLi9DaGFydExvZ2dlclNlcnZpY2UuanMnO1xuaW1wb3J0IHsgbmFtZSwgc2NoZW1hIH0gZnJvbSAnLi9lbnRpdGllcy9pbnN0YW5jZS5qcyc7XG5pbXBvcnQgdHlwZSB7IEtWcyB9IGZyb20gJy4uL2NvcmUuanMnO1xuXG4vKipcbiAqIOOCpOODs+OCueOCv+ODs+OCueOBlOOBqOOBruODgeODo+ODvOODiFxuICovXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgZGVmYXVsdCBjbGFzcyBJbnN0YW5jZUNoYXJ0IGV4dGVuZHMgQ2hhcnQ8dHlwZW9mIHNjaGVtYT4geyAvLyBlc2xpbnQtZGlzYWJsZS1saW5lIGltcG9ydC9uby1kZWZhdWx0LWV4cG9ydFxuXHRjb25zdHJ1Y3Rvcihcblx0XHRASW5qZWN0KERJLmRiKVxuXHRcdHByaXZhdGUgZGI6IERhdGFTb3VyY2UsXG5cblx0XHRASW5qZWN0KERJLnJlZGlzKVxuXHRcdHByaXZhdGUgcmVkaXNDbGllbnQ6IFJlZGlzLlJlZGlzLFxuXG5cdFx0QEluamVjdChESS51c2Vyc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSB1c2Vyc1JlcG9zaXRvcnk6IFVzZXJzUmVwb3NpdG9yeSxcblxuXHRcdEBJbmplY3QoREkubm90ZXNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgbm90ZXNSZXBvc2l0b3J5OiBOb3Rlc1JlcG9zaXRvcnksXG5cblx0XHRASW5qZWN0KERJLmRyaXZlRmlsZXNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgZHJpdmVGaWxlc1JlcG9zaXRvcnk6IERyaXZlRmlsZXNSZXBvc2l0b3J5LFxuXG5cdFx0QEluamVjdChESS5mb2xsb3dpbmdzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIGZvbGxvd2luZ3NSZXBvc2l0b3J5OiBGb2xsb3dpbmdzUmVwb3NpdG9yeSxcblxuXHRcdHByaXZhdGUgdXRpbGl0eVNlcnZpY2U6IFV0aWxpdHlTZXJ2aWNlLFxuXHRcdHByaXZhdGUgY2hhcnRMb2dnZXJTZXJ2aWNlOiBDaGFydExvZ2dlclNlcnZpY2UsXG5cdCkge1xuXHRcdHN1cGVyKGRiLCAoaykgPT4gYWNxdWlyZUNoYXJ0SW5zZXJ0TG9jayhyZWRpc0NsaWVudCwgayksIGNoYXJ0TG9nZ2VyU2VydmljZS5sb2dnZXIsIG5hbWUsIHNjaGVtYSwgdHJ1ZSk7XG5cdH1cblxuXHRwcm90ZWN0ZWQgYXN5bmMgdGlja01ham9yKGdyb3VwOiBzdHJpbmcpOiBQcm9taXNlPFBhcnRpYWw8S1ZzPHR5cGVvZiBzY2hlbWE+Pj4ge1xuXHRcdGNvbnN0IFtcblx0XHRcdG5vdGVzQ291bnQsXG5cdFx0XHR1c2Vyc0NvdW50LFxuXHRcdFx0Zm9sbG93aW5nQ291bnQsXG5cdFx0XHRmb2xsb3dlcnNDb3VudCxcblx0XHRcdGRyaXZlRmlsZXMsXG5cdFx0XSA9IGF3YWl0IFByb21pc2UuYWxsKFtcblx0XHRcdHRoaXMubm90ZXNSZXBvc2l0b3J5LmNvdW50QnkoeyB1c2VySG9zdDogZ3JvdXAgfSksXG5cdFx0XHR0aGlzLnVzZXJzUmVwb3NpdG9yeS5jb3VudEJ5KHsgaG9zdDogZ3JvdXAgfSksXG5cdFx0XHR0aGlzLmZvbGxvd2luZ3NSZXBvc2l0b3J5LmNvdW50QnkoeyBmb2xsb3dlckhvc3Q6IGdyb3VwIH0pLFxuXHRcdFx0dGhpcy5mb2xsb3dpbmdzUmVwb3NpdG9yeS5jb3VudEJ5KHsgZm9sbG93ZWVIb3N0OiBncm91cCB9KSxcblx0XHRcdHRoaXMuZHJpdmVGaWxlc1JlcG9zaXRvcnkuY291bnRCeSh7IHVzZXJIb3N0OiBncm91cCB9KSxcblx0XHRdKTtcblxuXHRcdHJldHVybiB7XG5cdFx0XHQnbm90ZXMudG90YWwnOiBub3Rlc0NvdW50LFxuXHRcdFx0J3VzZXJzLnRvdGFsJzogdXNlcnNDb3VudCxcblx0XHRcdCdmb2xsb3dpbmcudG90YWwnOiBmb2xsb3dpbmdDb3VudCxcblx0XHRcdCdmb2xsb3dlcnMudG90YWwnOiBmb2xsb3dlcnNDb3VudCxcblx0XHRcdCdkcml2ZS50b3RhbEZpbGVzJzogZHJpdmVGaWxlcyxcblx0XHR9O1xuXHR9XG5cblx0cHJvdGVjdGVkIGFzeW5jIHRpY2tNaW5vcigpOiBQcm9taXNlPFBhcnRpYWw8S1ZzPHR5cGVvZiBzY2hlbWE+Pj4ge1xuXHRcdHJldHVybiB7fTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgcmVxdWVzdFJlY2VpdmVkKGhvc3Q6IHN0cmluZyk6IFByb21pc2U8dm9pZD4ge1xuXHRcdGF3YWl0IHRoaXMuY29tbWl0KHtcblx0XHRcdCdyZXF1ZXN0cy5yZWNlaXZlZCc6IDEsXG5cdFx0fSwgdGhpcy51dGlsaXR5U2VydmljZS50b1B1bnkoaG9zdCkpO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyByZXF1ZXN0U2VudChob3N0OiBzdHJpbmcsIGlzU3VjY2VlZGVkOiBib29sZWFuKTogUHJvbWlzZTx2b2lkPiB7XG5cdFx0YXdhaXQgdGhpcy5jb21taXQoe1xuXHRcdFx0J3JlcXVlc3RzLnN1Y2NlZWRlZCc6IGlzU3VjY2VlZGVkID8gMSA6IDAsXG5cdFx0XHQncmVxdWVzdHMuZmFpbGVkJzogaXNTdWNjZWVkZWQgPyAwIDogMSxcblx0XHR9LCB0aGlzLnV0aWxpdHlTZXJ2aWNlLnRvUHVueShob3N0KSk7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIG5ld1VzZXIoaG9zdDogc3RyaW5nKTogUHJvbWlzZTx2b2lkPiB7XG5cdFx0YXdhaXQgdGhpcy5jb21taXQoe1xuXHRcdFx0J3VzZXJzLnRvdGFsJzogMSxcblx0XHRcdCd1c2Vycy5pbmMnOiAxLFxuXHRcdH0sIHRoaXMudXRpbGl0eVNlcnZpY2UudG9QdW55KGhvc3QpKTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgdXBkYXRlTm90ZShob3N0OiBzdHJpbmcsIG5vdGU6IE1pTm90ZSwgaXNBZGRpdGlvbmFsOiBib29sZWFuKTogUHJvbWlzZTx2b2lkPiB7XG5cdFx0YXdhaXQgdGhpcy5jb21taXQoe1xuXHRcdFx0J25vdGVzLnRvdGFsJzogaXNBZGRpdGlvbmFsID8gMSA6IC0xLFxuXHRcdFx0J25vdGVzLmluYyc6IGlzQWRkaXRpb25hbCA/IDEgOiAwLFxuXHRcdFx0J25vdGVzLmRlYyc6IGlzQWRkaXRpb25hbCA/IDAgOiAxLFxuXHRcdFx0J25vdGVzLmRpZmZzLm5vcm1hbCc6IG5vdGUucmVwbHlJZCA9PSBudWxsICYmIG5vdGUucmVub3RlSWQgPT0gbnVsbCA/IChpc0FkZGl0aW9uYWwgPyAxIDogLTEpIDogMCxcblx0XHRcdCdub3Rlcy5kaWZmcy5yZW5vdGUnOiBub3RlLnJlbm90ZUlkICE9IG51bGwgPyAoaXNBZGRpdGlvbmFsID8gMSA6IC0xKSA6IDAsXG5cdFx0XHQnbm90ZXMuZGlmZnMucmVwbHknOiBub3RlLnJlcGx5SWQgIT0gbnVsbCA/IChpc0FkZGl0aW9uYWwgPyAxIDogLTEpIDogMCxcblx0XHRcdCdub3Rlcy5kaWZmcy53aXRoRmlsZSc6IG5vdGUuZmlsZUlkcy5sZW5ndGggPiAwID8gKGlzQWRkaXRpb25hbCA/IDEgOiAtMSkgOiAwLFxuXHRcdH0sIHRoaXMudXRpbGl0eVNlcnZpY2UudG9QdW55KGhvc3QpKTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgdXBkYXRlRm9sbG93aW5nKGhvc3Q6IHN0cmluZywgaXNBZGRpdGlvbmFsOiBib29sZWFuKTogUHJvbWlzZTx2b2lkPiB7XG5cdFx0YXdhaXQgdGhpcy5jb21taXQoe1xuXHRcdFx0J2ZvbGxvd2luZy50b3RhbCc6IGlzQWRkaXRpb25hbCA/IDEgOiAtMSxcblx0XHRcdCdmb2xsb3dpbmcuaW5jJzogaXNBZGRpdGlvbmFsID8gMSA6IDAsXG5cdFx0XHQnZm9sbG93aW5nLmRlYyc6IGlzQWRkaXRpb25hbCA/IDAgOiAxLFxuXHRcdH0sIHRoaXMudXRpbGl0eVNlcnZpY2UudG9QdW55KGhvc3QpKTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgdXBkYXRlRm9sbG93ZXJzKGhvc3Q6IHN0cmluZywgaXNBZGRpdGlvbmFsOiBib29sZWFuKTogUHJvbWlzZTx2b2lkPiB7XG5cdFx0YXdhaXQgdGhpcy5jb21taXQoe1xuXHRcdFx0J2ZvbGxvd2Vycy50b3RhbCc6IGlzQWRkaXRpb25hbCA/IDEgOiAtMSxcblx0XHRcdCdmb2xsb3dlcnMuaW5jJzogaXNBZGRpdGlvbmFsID8gMSA6IDAsXG5cdFx0XHQnZm9sbG93ZXJzLmRlYyc6IGlzQWRkaXRpb25hbCA/IDAgOiAxLFxuXHRcdH0sIHRoaXMudXRpbGl0eVNlcnZpY2UudG9QdW55KGhvc3QpKTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgdXBkYXRlRHJpdmUoZmlsZTogTWlEcml2ZUZpbGUsIGlzQWRkaXRpb25hbDogYm9vbGVhbik6IFByb21pc2U8dm9pZD4ge1xuXHRcdGNvbnN0IGZpbGVTaXplS2IgPSBmaWxlLnNpemUgLyAxMDAwO1xuXHRcdGF3YWl0IHRoaXMuY29tbWl0KHtcblx0XHRcdCdkcml2ZS50b3RhbEZpbGVzJzogaXNBZGRpdGlvbmFsID8gMSA6IC0xLFxuXHRcdFx0J2RyaXZlLmluY0ZpbGVzJzogaXNBZGRpdGlvbmFsID8gMSA6IDAsXG5cdFx0XHQnZHJpdmUuaW5jVXNhZ2UnOiBpc0FkZGl0aW9uYWwgPyBmaWxlU2l6ZUtiIDogMCxcblx0XHRcdCdkcml2ZS5kZWNGaWxlcyc6IGlzQWRkaXRpb25hbCA/IDEgOiAwLFxuXHRcdFx0J2RyaXZlLmRlY1VzYWdlJzogaXNBZGRpdGlvbmFsID8gZmlsZVNpemVLYiA6IDAsXG5cdFx0fSwgZmlsZS51c2VySG9zdCk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJJbmplY3RhYmxlIiwiSW5qZWN0IiwiRGF0YVNvdXJjZSIsIlJlZGlzIiwiREkiLCJVdGlsaXR5U2VydmljZSIsImJpbmRUaGlzIiwiYWNxdWlyZUNoYXJ0SW5zZXJ0TG9jayIsIkNoYXJ0IiwiQ2hhcnRMb2dnZXJTZXJ2aWNlIiwibmFtZSIsInNjaGVtYSIsIkluc3RhbmNlQ2hhcnQiLCJkYiIsInJlZGlzQ2xpZW50IiwidXNlcnNSZXBvc2l0b3J5Iiwibm90ZXNSZXBvc2l0b3J5IiwiZHJpdmVGaWxlc1JlcG9zaXRvcnkiLCJmb2xsb3dpbmdzUmVwb3NpdG9yeSIsInV0aWxpdHlTZXJ2aWNlIiwiY2hhcnRMb2dnZXJTZXJ2aWNlIiwiayIsImxvZ2dlciIsInRpY2tNYWpvciIsImdyb3VwIiwibm90ZXNDb3VudCIsInVzZXJzQ291bnQiLCJmb2xsb3dpbmdDb3VudCIsImZvbGxvd2Vyc0NvdW50IiwiZHJpdmVGaWxlcyIsIlByb21pc2UiLCJhbGwiLCJjb3VudEJ5IiwidXNlckhvc3QiLCJob3N0IiwiZm9sbG93ZXJIb3N0IiwiZm9sbG93ZWVIb3N0IiwidGlja01pbm9yIiwicmVxdWVzdFJlY2VpdmVkIiwiY29tbWl0IiwidG9QdW55IiwicmVxdWVzdFNlbnQiLCJpc1N1Y2NlZWRlZCIsIm5ld1VzZXIiLCJ1cGRhdGVOb3RlIiwibm90ZSIsImlzQWRkaXRpb25hbCIsInJlcGx5SWQiLCJyZW5vdGVJZCIsImZpbGVJZHMiLCJsZW5ndGgiLCJ1cGRhdGVGb2xsb3dpbmciLCJ1cGRhdGVGb2xsb3dlcnMiLCJ1cGRhdGVEcml2ZSIsImZpbGUiLCJmaWxlU2l6ZUtiIiwic2l6ZSIsInJlZGlzIl0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLFVBQVUsRUFBRUMsTUFBTSxRQUFRLGlCQUFpQjtBQUNwRCxTQUFTQyxVQUFVLFFBQVEsVUFBVTtBQUNyQyxZQUFZQyxXQUFXLFVBQVU7QUFJakMsU0FBU0MsRUFBRSxRQUFRLHlCQUFrQjtBQUNyQyxTQUFTQyxjQUFjLFFBQVEsMEJBQTJCO0FBQzFELFNBQVNDLFFBQVEsUUFBUSx5QkFBa0I7QUFDM0MsU0FBU0Msc0JBQXNCLFFBQVEsb0NBQTZCO0FBQ3BFLE9BQU9DLFdBQVcsYUFBYTtBQUMvQixTQUFTQyxrQkFBa0IsUUFBUSwyQkFBMkI7QUFDOUQsU0FBU0MsSUFBSSxFQUFFQyxNQUFNLFFBQVEseUJBQXlCO0FBT3RELGVBQWUsTUFBTUMsc0JBQXNCSjs7Ozs7Ozs7O0lBQzFDLFlBQ0MsQUFDUUssRUFBYyxFQUV0QixBQUNRQyxXQUF3QixFQUVoQyxBQUNRQyxlQUFnQyxFQUV4QyxBQUNRQyxlQUFnQyxFQUV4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