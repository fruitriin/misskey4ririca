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
import { UserListService } from "../../core/UserListService.js";
import { IdService } from "../../core/IdService.js";
import { UtilityService } from "../../core/UtilityService.js";
import { bindThis } from "../../decorators.js";
import { QueueLoggerService } from "../QueueLoggerService.js";
export class ImportUserListsProcessorService {
    usersRepository;
    driveFilesRepository;
    userListsRepository;
    userListMembershipsRepository;
    utilityService;
    idService;
    userListService;
    remoteUserResolveService;
    downloadService;
    queueLoggerService;
    logger;
    constructor(usersRepository, driveFilesRepository, userListsRepository, userListMembershipsRepository, utilityService, idService, userListService, remoteUserResolveService, downloadService, queueLoggerService){
        this.usersRepository = usersRepository;
        this.driveFilesRepository = driveFilesRepository;
        this.userListsRepository = userListsRepository;
        this.userListMembershipsRepository = userListMembershipsRepository;
        this.utilityService = utilityService;
        this.idService = idService;
        this.userListService = userListService;
        this.remoteUserResolveService = remoteUserResolveService;
        this.downloadService = downloadService;
        this.queueLoggerService = queueLoggerService;
        this.logger = this.queueLoggerService.logger.createSubLogger('import-user-lists');
    }
    async process(job) {
        this.logger.info(`Importing user lists of ${job.data.user.id} ...`);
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
                const parts = line.split(',');
                const listName = parts[0].trim();
                const { username, host } = Acct.parse(parts[1].trim());
                let withReplies = false;
                for (const keyValue of parts.slice(2)){
                    const [key, value] = keyValue.split('=');
                    switch(key){
                        case 'withReplies':
                            withReplies = value === 'true';
                            break;
                    }
                }
                let list = await this.userListsRepository.findOneBy({
                    userId: user.id,
                    name: listName
                });
                if (list == null) {
                    list = await this.userListsRepository.insertOne({
                        id: this.idService.gen(),
                        userId: user.id,
                        name: listName
                    });
                }
                let target = this.utilityService.isSelfHost(host) ? await this.usersRepository.findOneBy({
                    host: IsNull(),
                    usernameLower: username.toLowerCase()
                }) : await this.usersRepository.findOneBy({
                    host: this.utilityService.toPuny(host),
                    usernameLower: username.toLowerCase()
                });
                if (target == null) {
                    target = await this.remoteUserResolveService.resolveUser(username, host);
                }
                if (await this.userListMembershipsRepository.findOneBy({
                    userListId: list.id,
                    userId: target.id
                }) != null) continue;
                await this.userListService.addMember(target, list, user, {
                    withReplies: withReplies
                });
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
], ImportUserListsProcessorService.prototype, "process", null);
ImportUserListsProcessorService = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.usersRepository)),
    _ts_param(1, Inject(DI.driveFilesRepository)),
    _ts_param(2, Inject(DI.userListsRepository)),
    _ts_param(3, Inject(DI.userListMembershipsRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof UsersRepository === "undefined" ? Object : UsersRepository,
        typeof DriveFilesRepository === "undefined" ? Object : DriveFilesRepository,
        typeof UserListsRepository === "undefined" ? Object : UserListsRepository,
        typeof UserListMembershipsRepository === "undefined" ? Object : UserListMembershipsRepository,
        typeof UtilityService === "undefined" ? Object : UtilityService,
        typeof IdService === "undefined" ? Object : IdService,
        typeof UserListService === "undefined" ? Object : UserListService,
        typeof RemoteUserResolveService === "undefined" ? Object : RemoteUserResolveService,
        typeof DownloadService === "undefined" ? Object : DownloadService,
        typeof QueueLoggerService === "undefined" ? Object : QueueLoggerService
    ])
], ImportUserListsProcessorService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uL3NyYy9xdWV1ZS9wcm9jZXNzb3JzL0ltcG9ydFVzZXJMaXN0c1Byb2Nlc3NvclNlcnZpY2UudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEluamVjdCwgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB7IElzTnVsbCB9IGZyb20gJ3R5cGVvcm0nO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuaW1wb3J0IHR5cGUgeyBVc2Vyc1JlcG9zaXRvcnksIERyaXZlRmlsZXNSZXBvc2l0b3J5LCBVc2VyTGlzdE1lbWJlcnNoaXBzUmVwb3NpdG9yeSwgVXNlckxpc3RzUmVwb3NpdG9yeSB9IGZyb20gJ0AvbW9kZWxzL18uanMnO1xuaW1wb3J0IHR5cGUgTG9nZ2VyIGZyb20gJ0AvbG9nZ2VyLmpzJztcbmltcG9ydCAqIGFzIEFjY3QgZnJvbSAnQC9taXNjL2FjY3QuanMnO1xuaW1wb3J0IHsgUmVtb3RlVXNlclJlc29sdmVTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL1JlbW90ZVVzZXJSZXNvbHZlU2VydmljZS5qcyc7XG5pbXBvcnQgeyBEb3dubG9hZFNlcnZpY2UgfSBmcm9tICdAL2NvcmUvRG93bmxvYWRTZXJ2aWNlLmpzJztcbmltcG9ydCB7IFVzZXJMaXN0U2VydmljZSB9IGZyb20gJ0AvY29yZS9Vc2VyTGlzdFNlcnZpY2UuanMnO1xuaW1wb3J0IHsgSWRTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL0lkU2VydmljZS5qcyc7XG5pbXBvcnQgeyBVdGlsaXR5U2VydmljZSB9IGZyb20gJ0AvY29yZS9VdGlsaXR5U2VydmljZS5qcyc7XG5pbXBvcnQgeyBiaW5kVGhpcyB9IGZyb20gJ0AvZGVjb3JhdG9ycy5qcyc7XG5pbXBvcnQgeyBRdWV1ZUxvZ2dlclNlcnZpY2UgfSBmcm9tICcuLi9RdWV1ZUxvZ2dlclNlcnZpY2UuanMnO1xuaW1wb3J0IHR5cGUgKiBhcyBCdWxsIGZyb20gJ2J1bGxtcSc7XG5pbXBvcnQgdHlwZSB7IERiVXNlckltcG9ydEpvYkRhdGEgfSBmcm9tICcuLi90eXBlcy5qcyc7XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBjbGFzcyBJbXBvcnRVc2VyTGlzdHNQcm9jZXNzb3JTZXJ2aWNlIHtcblx0cHJpdmF0ZSBsb2dnZXI6IExvZ2dlcjtcblxuXHRjb25zdHJ1Y3Rvcihcblx0XHRASW5qZWN0KERJLnVzZXJzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIHVzZXJzUmVwb3NpdG9yeTogVXNlcnNSZXBvc2l0b3J5LFxuXG5cdFx0QEluamVjdChESS5kcml2ZUZpbGVzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIGRyaXZlRmlsZXNSZXBvc2l0b3J5OiBEcml2ZUZpbGVzUmVwb3NpdG9yeSxcblxuXHRcdEBJbmplY3QoREkudXNlckxpc3RzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIHVzZXJMaXN0c1JlcG9zaXRvcnk6IFVzZXJMaXN0c1JlcG9zaXRvcnksXG5cblx0XHRASW5qZWN0KERJLnVzZXJMaXN0TWVtYmVyc2hpcHNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgdXNlckxpc3RNZW1iZXJzaGlwc1JlcG9zaXRvcnk6IFVzZXJMaXN0TWVtYmVyc2hpcHNSZXBvc2l0b3J5LFxuXG5cdFx0cHJpdmF0ZSB1dGlsaXR5U2VydmljZTogVXRpbGl0eVNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBpZFNlcnZpY2U6IElkU2VydmljZSxcblx0XHRwcml2YXRlIHVzZXJMaXN0U2VydmljZTogVXNlckxpc3RTZXJ2aWNlLFxuXHRcdHByaXZhdGUgcmVtb3RlVXNlclJlc29sdmVTZXJ2aWNlOiBSZW1vdGVVc2VyUmVzb2x2ZVNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBkb3dubG9hZFNlcnZpY2U6IERvd25sb2FkU2VydmljZSxcblx0XHRwcml2YXRlIHF1ZXVlTG9nZ2VyU2VydmljZTogUXVldWVMb2dnZXJTZXJ2aWNlLFxuXHQpIHtcblx0XHR0aGlzLmxvZ2dlciA9IHRoaXMucXVldWVMb2dnZXJTZXJ2aWNlLmxvZ2dlci5jcmVhdGVTdWJMb2dnZXIoJ2ltcG9ydC11c2VyLWxpc3RzJyk7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIHByb2Nlc3Moam9iOiBCdWxsLkpvYjxEYlVzZXJJbXBvcnRKb2JEYXRhPik6IFByb21pc2U8dm9pZD4ge1xuXHRcdHRoaXMubG9nZ2VyLmluZm8oYEltcG9ydGluZyB1c2VyIGxpc3RzIG9mICR7am9iLmRhdGEudXNlci5pZH0gLi4uYCk7XG5cblx0XHRjb25zdCB1c2VyID0gYXdhaXQgdGhpcy51c2Vyc1JlcG9zaXRvcnkuZmluZE9uZUJ5KHsgaWQ6IGpvYi5kYXRhLnVzZXIuaWQgfSk7XG5cdFx0aWYgKHVzZXIgPT0gbnVsbCkge1xuXHRcdFx0cmV0dXJuO1xuXHRcdH1cblxuXHRcdGNvbnN0IGZpbGUgPSBhd2FpdCB0aGlzLmRyaXZlRmlsZXNSZXBvc2l0b3J5LmZpbmRPbmVCeSh7XG5cdFx0XHRpZDogam9iLmRhdGEuZmlsZUlkLFxuXHRcdH0pO1xuXHRcdGlmIChmaWxlID09IG51bGwpIHtcblx0XHRcdHJldHVybjtcblx0XHR9XG5cblx0XHRjb25zdCBjc3YgPSBhd2FpdCB0aGlzLmRvd25sb2FkU2VydmljZS5kb3dubG9hZFRleHRGaWxlKGZpbGUudXJsKTtcblxuXHRcdGxldCBsaW5lbnVtID0gMDtcblxuXHRcdGZvciAoY29uc3QgbGluZSBvZiBjc3YudHJpbSgpLnNwbGl0KCdcXG4nKSkge1xuXHRcdFx0bGluZW51bSsrO1xuXG5cdFx0XHR0cnkge1xuXHRcdFx0XHRjb25zdCBwYXJ0cyA9IGxpbmUuc3BsaXQoJywnKTtcblx0XHRcdFx0Y29uc3QgbGlzdE5hbWUgPSBwYXJ0c1swXS50cmltKCk7XG5cdFx0XHRcdGNvbnN0IHsgdXNlcm5hbWUsIGhvc3QgfSA9IEFjY3QucGFyc2UocGFydHNbMV0udHJpbSgpKTtcblx0XHRcdFx0bGV0IHdpdGhSZXBsaWVzID0gZmFsc2U7XG5cblx0XHRcdFx0Zm9yIChjb25zdCBrZXlWYWx1ZSBvZiBwYXJ0cy5zbGljZSgyKSkge1xuXHRcdFx0XHRcdGNvbnN0IFtrZXksIHZhbHVlXSA9IGtleVZhbHVlLnNwbGl0KCc9Jyk7XG5cdFx0XHRcdFx0c3dpdGNoIChrZXkpIHtcblx0XHRcdFx0XHRcdGNhc2UgJ3dpdGhSZXBsaWVzJzpcblx0XHRcdFx0XHRcdFx0d2l0aFJlcGxpZXMgPSB2YWx1ZSA9PT0gJ3RydWUnO1xuXHRcdFx0XHRcdFx0XHRicmVhaztcblx0XHRcdFx0XHR9XG5cdFx0XHRcdH1cblxuXHRcdFx0XHRsZXQgbGlzdCA9IGF3YWl0IHRoaXMudXNlckxpc3RzUmVwb3NpdG9yeS5maW5kT25lQnkoe1xuXHRcdFx0XHRcdHVzZXJJZDogdXNlci5pZCxcblx0XHRcdFx0XHRuYW1lOiBsaXN0TmFtZSxcblx0XHRcdFx0fSk7XG5cblx0XHRcdFx0aWYgKGxpc3QgPT0gbnVsbCkge1xuXHRcdFx0XHRcdGxpc3QgPSBhd2FpdCB0aGlzLnVzZXJMaXN0c1JlcG9zaXRvcnkuaW5zZXJ0T25lKHtcblx0XHRcdFx0XHRcdGlkOiB0aGlzLmlkU2VydmljZS5nZW4oKSxcblx0XHRcdFx0XHRcdHVzZXJJZDogdXNlci5pZCxcblx0XHRcdFx0XHRcdG5hbWU6IGxpc3ROYW1lLFxuXHRcdFx0XHRcdH0pO1xuXHRcdFx0XHR9XG5cblx0XHRcdFx0bGV0IHRhcmdldCA9IHRoaXMudXRpbGl0eVNlcnZpY2UuaXNTZWxmSG9zdChob3N0ISkgPyBhd2FpdCB0aGlzLnVzZXJzUmVwb3NpdG9yeS5maW5kT25lQnkoe1xuXHRcdFx0XHRcdGhvc3Q6IElzTnVsbCgpLFxuXHRcdFx0XHRcdHVzZXJuYW1lTG93ZXI6IHVzZXJuYW1lLnRvTG93ZXJDYXNlKCksXG5cdFx0XHRcdH0pIDogYXdhaXQgdGhpcy51c2Vyc1JlcG9zaXRvcnkuZmluZE9uZUJ5KHtcblx0XHRcdFx0XHRob3N0OiB0aGlzLnV0aWxpdHlTZXJ2aWNlLnRvUHVueShob3N0ISksXG5cdFx0XHRcdFx0dXNlcm5hbWVMb3dlcjogdXNlcm5hbWUudG9Mb3dlckNhc2UoKSxcblx0XHRcdFx0fSk7XG5cblx0XHRcdFx0aWYgKHRhcmdldCA9PSBudWxsKSB7XG5cdFx0XHRcdFx0dGFyZ2V0ID0gYXdhaXQgdGhpcy5yZW1vdGVVc2VyUmVzb2x2ZVNlcnZpY2UucmVzb2x2ZVVzZXIodXNlcm5hbWUsIGhvc3QpO1xuXHRcdFx0XHR9XG5cblx0XHRcdFx0aWYgKGF3YWl0IHRoaXMudXNlckxpc3RNZW1iZXJzaGlwc1JlcG9zaXRvcnkuZmluZE9uZUJ5KHsgdXNlckxpc3RJZDogbGlzdCEuaWQsIHVzZXJJZDogdGFyZ2V0LmlkIH0pICE9IG51bGwpIGNvbnRpbnVlO1xuXG5cdFx0XHRcdGF3YWl0IHRoaXMudXNlckxpc3RTZXJ2aWNlLmFkZE1lbWJlcih0YXJnZXQsIGxpc3QsIHVzZXIsIHtcblx0XHRcdFx0XHR3aXRoUmVwbGllczogd2l0aFJlcGxpZXMsXG5cdFx0XHRcdH0pO1xuXHRcdFx0fSBjYXRjaCAoZSkge1xuXHRcdFx0XHR0aGlzLmxvZ2dlci53YXJuKGBFcnJvciBpbiBsaW5lOiR7bGluZW51bX0gJHtlfWApO1xuXHRcdFx0fVxuXHRcdH1cblxuXHRcdHRoaXMubG9nZ2VyLnN1Y2MoJ0ltcG9ydGVkJyk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJJbmplY3QiLCJJbmplY3RhYmxlIiwiSXNOdWxsIiwiREkiLCJBY2N0IiwiUmVtb3RlVXNlclJlc29sdmVTZXJ2aWNlIiwiRG93bmxvYWRTZXJ2aWNlIiwiVXNlckxpc3RTZXJ2aWNlIiwiSWRTZXJ2aWNlIiwiVXRpbGl0eVNlcnZpY2UiLCJiaW5kVGhpcyIsIlF1ZXVlTG9nZ2VyU2VydmljZSIsIkltcG9ydFVzZXJMaXN0c1Byb2Nlc3NvclNlcnZpY2UiLCJsb2dnZXIiLCJ1c2Vyc1JlcG9zaXRvcnkiLCJkcml2ZUZpbGVzUmVwb3NpdG9yeSIsInVzZXJMaXN0c1JlcG9zaXRvcnkiLCJ1c2VyTGlzdE1lbWJlcnNoaXBzUmVwb3NpdG9yeSIsInV0aWxpdHlTZXJ2aWNlIiwiaWRTZXJ2aWNlIiwidXNlckxpc3RTZXJ2aWNlIiwicmVtb3RlVXNlclJlc29sdmVTZXJ2aWNlIiwiZG93bmxvYWRTZXJ2aWNlIiwicXVldWVMb2dnZXJTZXJ2aWNlIiwiY3JlYXRlU3ViTG9nZ2VyIiwicHJvY2VzcyIsImpvYiIsImluZm8iLCJkYXRhIiwidXNlciIsImlkIiwiZmluZE9uZUJ5IiwiZmlsZSIsImZpbGVJZCIsImNzdiIsImRvd25sb2FkVGV4dEZpbGUiLCJ1cmwiLCJsaW5lbnVtIiwibGluZSIsInRyaW0iLCJzcGxpdCIsInBhcnRzIiwibGlzdE5hbWUiLCJ1c2VybmFtZSIsImhvc3QiLCJwYXJzZSIsIndpdGhSZXBsaWVzIiwia2V5VmFsdWUiLCJzbGljZSIsImtleSIsInZhbHVlIiwibGlzdCIsInVzZXJJZCIsIm5hbWUiLCJpbnNlcnRPbmUiLCJnZW4iLCJ0YXJnZXQiLCJpc1NlbGZIb3N0IiwidXNlcm5hbWVMb3dlciIsInRvTG93ZXJDYXNlIiwidG9QdW55IiwicmVzb2x2ZVVzZXIiLCJ1c2VyTGlzdElkIiwiYWRkTWVtYmVyIiwiZSIsIndhcm4iLCJzdWNjIl0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLE1BQU0sRUFBRUMsVUFBVSxRQUFRLGlCQUFpQjtBQUNwRCxTQUFTQyxNQUFNLFFBQVEsVUFBVTtBQUNqQyxTQUFTQyxFQUFFLFFBQVEsc0JBQWtCO0FBR3JDLFlBQVlDLFVBQVUscUJBQWlCO0FBQ3ZDLFNBQVNDLHdCQUF3QixRQUFRLHlDQUFxQztBQUM5RSxTQUFTQyxlQUFlLFFBQVEsZ0NBQTRCO0FBQzVELFNBQVNDLGVBQWUsUUFBUSxnQ0FBNEI7QUFDNUQsU0FBU0MsU0FBUyxRQUFRLDBCQUFzQjtBQUNoRCxTQUFTQyxjQUFjLFFBQVEsK0JBQTJCO0FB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