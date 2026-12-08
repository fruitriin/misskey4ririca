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
 */ import fs from "node:fs";
import { Inject, Injectable } from "@nestjs/common";
import { format as DateFormat } from "date-fns";
import { In } from "typeorm";
import { DI } from "../../di-symbols.js";
import { DriveService } from "../../core/DriveService.js";
import { bindThis } from "../../decorators.js";
import { createTemp } from "../../misc/create-temp.js";
import { UtilityService } from "../../core/UtilityService.js";
import { NotificationService } from "../../core/NotificationService.js";
import { QueueLoggerService } from "../QueueLoggerService.js";
export class ExportAntennasProcessorService {
    usersRepository;
    antennsRepository;
    userListMembershipsRepository;
    driveService;
    utilityService;
    queueLoggerService;
    notificationService;
    logger;
    constructor(usersRepository, antennsRepository, userListMembershipsRepository, driveService, utilityService, queueLoggerService, notificationService){
        this.usersRepository = usersRepository;
        this.antennsRepository = antennsRepository;
        this.userListMembershipsRepository = userListMembershipsRepository;
        this.driveService = driveService;
        this.utilityService = utilityService;
        this.queueLoggerService = queueLoggerService;
        this.notificationService = notificationService;
        this.logger = this.queueLoggerService.logger.createSubLogger('export-antennas');
    }
    async process(job) {
        const user = await this.usersRepository.findOneBy({
            id: job.data.user.id
        });
        if (user == null) {
            return;
        }
        const [path, cleanup] = await createTemp();
        const stream = fs.createWriteStream(path, {
            flags: 'a'
        });
        const write = (input)=>{
            return new Promise((resolve, reject)=>{
                stream.write(input, (err)=>{
                    if (err) {
                        this.logger.error(err);
                        reject();
                    } else {
                        resolve();
                    }
                });
            });
        };
        try {
            const antennas = await this.antennsRepository.findBy({
                userId: job.data.user.id
            });
            write('[');
            for (const [index, antenna] of antennas.entries()){
                let users;
                if (antenna.userListId !== null) {
                    const memberships = await this.userListMembershipsRepository.findBy({
                        userListId: antenna.userListId
                    });
                    users = await this.usersRepository.findBy({
                        id: In(memberships.map((j)=>j.userId))
                    });
                }
                write(JSON.stringify({
                    name: antenna.name,
                    src: antenna.src,
                    keywords: antenna.keywords,
                    excludeKeywords: antenna.excludeKeywords,
                    users: antenna.users,
                    userListAccts: typeof users !== 'undefined' ? users.map((u)=>{
                        return this.utilityService.getFullApAccount(u.username, u.host); // acct
                    }) : null,
                    caseSensitive: antenna.caseSensitive,
                    localOnly: antenna.localOnly,
                    excludeBots: antenna.excludeBots,
                    withReplies: antenna.withReplies,
                    withFile: antenna.withFile,
                    excludeNotesInSensitiveChannel: antenna.excludeNotesInSensitiveChannel
                }));
                if (antennas.length - 1 !== index) {
                    write(', ');
                }
            }
            write(']');
            stream.end();
            const fileName = 'antennas-' + DateFormat(new Date(), 'yyyy-MM-dd-HH-mm-ss') + '.json';
            const driveFile = await this.driveService.addFile({
                user,
                path,
                name: fileName,
                force: true,
                ext: 'json'
            });
            this.logger.succ('Exported to: ' + driveFile.id);
            this.notificationService.createNotification(user.id, 'exportCompleted', {
                exportedEntity: 'antenna',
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
], ExportAntennasProcessorService.prototype, "process", null);
ExportAntennasProcessorService = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.usersRepository)),
    _ts_param(1, Inject(DI.antennasRepository)),
    _ts_param(2, Inject(DI.userListMembershipsRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof UsersRepository === "undefined" ? Object : UsersRepository,
        typeof AntennasRepository === "undefined" ? Object : AntennasRepository,
        typeof UserListMembershipsRepository === "undefined" ? Object : UserListMembershipsRepository,
        typeof DriveService === "undefined" ? Object : DriveService,
        typeof UtilityService === "undefined" ? Object : UtilityService,
        typeof QueueLoggerService === "undefined" ? Object : QueueLoggerService,
        typeof NotificationService === "undefined" ? Object : NotificationService
    ])
], ExportAntennasProcessorService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uL3NyYy9xdWV1ZS9wcm9jZXNzb3JzL0V4cG9ydEFudGVubmFzUHJvY2Vzc29yU2VydmljZS50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IGZzIGZyb20gJ25vZGU6ZnMnO1xuaW1wb3J0IHsgSW5qZWN0LCBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHsgZm9ybWF0IGFzIERhdGVGb3JtYXQgfSBmcm9tICdkYXRlLWZucyc7XG5pbXBvcnQgeyBJbiB9IGZyb20gJ3R5cGVvcm0nO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuaW1wb3J0IHR5cGUgeyBBbnRlbm5hc1JlcG9zaXRvcnksIFVzZXJzUmVwb3NpdG9yeSwgVXNlckxpc3RNZW1iZXJzaGlwc1JlcG9zaXRvcnksIE1pVXNlciB9IGZyb20gJ0AvbW9kZWxzL18uanMnO1xuaW1wb3J0IExvZ2dlciBmcm9tICdAL2xvZ2dlci5qcyc7XG5pbXBvcnQgeyBEcml2ZVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvRHJpdmVTZXJ2aWNlLmpzJztcbmltcG9ydCB7IGJpbmRUaGlzIH0gZnJvbSAnQC9kZWNvcmF0b3JzLmpzJztcbmltcG9ydCB7IGNyZWF0ZVRlbXAgfSBmcm9tICdAL21pc2MvY3JlYXRlLXRlbXAuanMnO1xuaW1wb3J0IHsgVXRpbGl0eVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvVXRpbGl0eVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgTm90aWZpY2F0aW9uU2VydmljZSB9IGZyb20gJ0AvY29yZS9Ob3RpZmljYXRpb25TZXJ2aWNlLmpzJztcbmltcG9ydCB7IEV4cG9ydGVkQW50ZW5uYSB9IGZyb20gJ0AvcXVldWUvcHJvY2Vzc29ycy9JbXBvcnRBbnRlbm5hc1Byb2Nlc3NvclNlcnZpY2UuanMnO1xuaW1wb3J0IHsgUXVldWVMb2dnZXJTZXJ2aWNlIH0gZnJvbSAnLi4vUXVldWVMb2dnZXJTZXJ2aWNlLmpzJztcbmltcG9ydCB0eXBlIHsgREJFeHBvcnRBbnRlbm5hc0RhdGEgfSBmcm9tICcuLi90eXBlcy5qcyc7XG5pbXBvcnQgdHlwZSAqIGFzIEJ1bGwgZnJvbSAnYnVsbG1xJztcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGNsYXNzIEV4cG9ydEFudGVubmFzUHJvY2Vzc29yU2VydmljZSB7XG5cdHByaXZhdGUgbG9nZ2VyOiBMb2dnZXI7XG5cblx0Y29uc3RydWN0b3IgKFxuXHRcdEBJbmplY3QoREkudXNlcnNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgdXNlcnNSZXBvc2l0b3J5OiBVc2Vyc1JlcG9zaXRvcnksXG5cblx0XHRASW5qZWN0KERJLmFudGVubmFzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIGFudGVubnNSZXBvc2l0b3J5OiBBbnRlbm5hc1JlcG9zaXRvcnksXG5cblx0XHRASW5qZWN0KERJLnVzZXJMaXN0TWVtYmVyc2hpcHNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgdXNlckxpc3RNZW1iZXJzaGlwc1JlcG9zaXRvcnk6IFVzZXJMaXN0TWVtYmVyc2hpcHNSZXBvc2l0b3J5LFxuXG5cdFx0cHJpdmF0ZSBkcml2ZVNlcnZpY2U6IERyaXZlU2VydmljZSxcblx0XHRwcml2YXRlIHV0aWxpdHlTZXJ2aWNlOiBVdGlsaXR5U2VydmljZSxcblx0XHRwcml2YXRlIHF1ZXVlTG9nZ2VyU2VydmljZTogUXVldWVMb2dnZXJTZXJ2aWNlLFxuXHRcdHByaXZhdGUgbm90aWZpY2F0aW9uU2VydmljZTogTm90aWZpY2F0aW9uU2VydmljZSxcblx0KSB7XG5cdFx0dGhpcy5sb2dnZXIgPSB0aGlzLnF1ZXVlTG9nZ2VyU2VydmljZS5sb2dnZXIuY3JlYXRlU3ViTG9nZ2VyKCdleHBvcnQtYW50ZW5uYXMnKTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgcHJvY2Vzcyhqb2I6IEJ1bGwuSm9iPERCRXhwb3J0QW50ZW5uYXNEYXRhPik6IFByb21pc2U8dm9pZD4ge1xuXHRcdGNvbnN0IHVzZXIgPSBhd2FpdCB0aGlzLnVzZXJzUmVwb3NpdG9yeS5maW5kT25lQnkoeyBpZDogam9iLmRhdGEudXNlci5pZCB9KTtcblx0XHRpZiAodXNlciA9PSBudWxsKSB7XG5cdFx0XHRyZXR1cm47XG5cdFx0fVxuXHRcdGNvbnN0IFtwYXRoLCBjbGVhbnVwXSA9IGF3YWl0IGNyZWF0ZVRlbXAoKTtcblx0XHRjb25zdCBzdHJlYW0gPSBmcy5jcmVhdGVXcml0ZVN0cmVhbShwYXRoLCB7IGZsYWdzOiAnYScgfSk7XG5cdFx0Y29uc3Qgd3JpdGUgPSAoaW5wdXQ6IHN0cmluZyk6IFByb21pc2U8dm9pZD4gPT4ge1xuXHRcdFx0cmV0dXJuIG5ldyBQcm9taXNlKChyZXNvbHZlLCByZWplY3QpID0+IHtcblx0XHRcdFx0c3RyZWFtLndyaXRlKGlucHV0LCBlcnIgPT4ge1xuXHRcdFx0XHRcdGlmIChlcnIpIHtcblx0XHRcdFx0XHRcdHRoaXMubG9nZ2VyLmVycm9yKGVycik7XG5cdFx0XHRcdFx0XHRyZWplY3QoKTtcblx0XHRcdFx0XHR9IGVsc2Uge1xuXHRcdFx0XHRcdFx0cmVzb2x2ZSgpO1xuXHRcdFx0XHRcdH1cblx0XHRcdFx0fSk7XG5cdFx0XHR9KTtcblx0XHR9O1xuXHRcdHRyeSB7XG5cdFx0XHRjb25zdCBhbnRlbm5hcyA9IGF3YWl0IHRoaXMuYW50ZW5uc1JlcG9zaXRvcnkuZmluZEJ5KHsgdXNlcklkOiBqb2IuZGF0YS51c2VyLmlkIH0pO1xuXHRcdFx0d3JpdGUoJ1snKTtcblx0XHRcdGZvciAoY29uc3QgW2luZGV4LCBhbnRlbm5hXSBvZiBhbnRlbm5hcy5lbnRyaWVzKCkpIHtcblx0XHRcdFx0bGV0IHVzZXJzOiBNaVVzZXJbXSB8IHVuZGVmaW5lZDtcblx0XHRcdFx0aWYgKGFudGVubmEudXNlckxpc3RJZCAhPT0gbnVsbCkge1xuXHRcdFx0XHRcdGNvbnN0IG1lbWJlcnNoaXBzID0gYXdhaXQgdGhpcy51c2VyTGlzdE1lbWJlcnNoaXBzUmVwb3NpdG9yeS5maW5kQnkoeyB1c2VyTGlzdElkOiBhbnRlbm5hLnVzZXJMaXN0SWQgfSk7XG5cdFx0XHRcdFx0dXNlcnMgPSBhd2FpdCB0aGlzLnVzZXJzUmVwb3NpdG9yeS5maW5kQnkoe1xuXHRcdFx0XHRcdFx0aWQ6IEluKG1lbWJlcnNoaXBzLm1hcChqID0+IGoudXNlcklkKSksXG5cdFx0XHRcdFx0fSk7XG5cdFx0XHRcdH1cblx0XHRcdFx0d3JpdGUoSlNPTi5zdHJpbmdpZnkoe1xuXHRcdFx0XHRcdG5hbWU6IGFudGVubmEubmFtZSxcblx0XHRcdFx0XHRzcmM6IGFudGVubmEuc3JjLFxuXHRcdFx0XHRcdGtleXdvcmRzOiBhbnRlbm5hLmtleXdvcmRzLFxuXHRcdFx0XHRcdGV4Y2x1ZGVLZXl3b3JkczogYW50ZW5uYS5leGNsdWRlS2V5d29yZHMsXG5cdFx0XHRcdFx0dXNlcnM6IGFudGVubmEudXNlcnMsXG5cdFx0XHRcdFx0dXNlckxpc3RBY2N0czogdHlwZW9mIHVzZXJzICE9PSAndW5kZWZpbmVkJyA/IHVzZXJzLm1hcCgodSkgPT4ge1xuXHRcdFx0XHRcdFx0cmV0dXJuIHRoaXMudXRpbGl0eVNlcnZpY2UuZ2V0RnVsbEFwQWNjb3VudCh1LnVzZXJuYW1lLCB1Lmhvc3QpOyAvLyBhY2N0XG5cdFx0XHRcdFx0fSkgOiBudWxsLFxuXHRcdFx0XHRcdGNhc2VTZW5zaXRpdmU6IGFudGVubmEuY2FzZVNlbnNpdGl2ZSxcblx0XHRcdFx0XHRsb2NhbE9ubHk6IGFudGVubmEubG9jYWxPbmx5LFxuXHRcdFx0XHRcdGV4Y2x1ZGVCb3RzOiBhbnRlbm5hLmV4Y2x1ZGVCb3RzLFxuXHRcdFx0XHRcdHdpdGhSZXBsaWVzOiBhbnRlbm5hLndpdGhSZXBsaWVzLFxuXHRcdFx0XHRcdHdpdGhGaWxlOiBhbnRlbm5hLndpdGhGaWxlLFxuXHRcdFx0XHRcdGV4Y2x1ZGVOb3Rlc0luU2Vuc2l0aXZlQ2hhbm5lbDogYW50ZW5uYS5leGNsdWRlTm90ZXNJblNlbnNpdGl2ZUNoYW5uZWwsXG5cdFx0XHRcdH0gc2F0aXNmaWVzIFJlcXVpcmVkPEV4cG9ydGVkQW50ZW5uYT4pKTtcblx0XHRcdFx0aWYgKGFudGVubmFzLmxlbmd0aCAtIDEgIT09IGluZGV4KSB7XG5cdFx0XHRcdFx0d3JpdGUoJywgJyk7XG5cdFx0XHRcdH1cblx0XHRcdH1cblx0XHRcdHdyaXRlKCddJyk7XG5cdFx0XHRzdHJlYW0uZW5kKCk7XG5cblx0XHRcdGNvbnN0IGZpbGVOYW1lID0gJ2FudGVubmFzLScgKyBEYXRlRm9ybWF0KG5ldyBEYXRlKCksICd5eXl5LU1NLWRkLUhILW1tLXNzJykgKyAnLmpzb24nO1xuXHRcdFx0Y29uc3QgZHJpdmVGaWxlID0gYXdhaXQgdGhpcy5kcml2ZVNlcnZpY2UuYWRkRmlsZSh7IHVzZXIsIHBhdGgsIG5hbWU6IGZpbGVOYW1lLCBmb3JjZTogdHJ1ZSwgZXh0OiAnanNvbicgfSk7XG5cdFx0XHR0aGlzLmxvZ2dlci5zdWNjKCdFeHBvcnRlZCB0bzogJyArIGRyaXZlRmlsZS5pZCk7XG5cblx0XHRcdHRoaXMubm90aWZpY2F0aW9uU2VydmljZS5jcmVhdGVOb3RpZmljYXRpb24odXNlci5pZCwgJ2V4cG9ydENvbXBsZXRlZCcsIHtcblx0XHRcdFx0ZXhwb3J0ZWRFbnRpdHk6ICdhbnRlbm5hJyxcblx0XHRcdFx0ZmlsZUlkOiBkcml2ZUZpbGUuaWQsXG5cdFx0XHR9KTtcblx0XHR9IGZpbmFsbHkge1xuXHRcdFx0Y2xlYW51cCgpO1xuXHRcdH1cblx0fVxufVxuXG4iXSwibmFtZXMiOlsiZnMiLCJJbmplY3QiLCJJbmplY3RhYmxlIiwiZm9ybWF0IiwiRGF0ZUZvcm1hdCIsIkluIiwiREkiLCJEcml2ZVNlcnZpY2UiLCJiaW5kVGhpcyIsImNyZWF0ZVRlbXAiLCJVdGlsaXR5U2VydmljZSIsIk5vdGlmaWNhdGlvblNlcnZpY2UiLCJRdWV1ZUxvZ2dlclNlcnZpY2UiLCJFeHBvcnRBbnRlbm5hc1Byb2Nlc3NvclNlcnZpY2UiLCJsb2dnZXIiLCJ1c2Vyc1JlcG9zaXRvcnkiLCJhbnRlbm5zUmVwb3NpdG9yeSIsInVzZXJMaXN0TWVtYmVyc2hpcHNSZXBvc2l0b3J5IiwiZHJpdmVTZXJ2aWNlIiwidXRpbGl0eVNlcnZpY2UiLCJxdWV1ZUxvZ2dlclNlcnZpY2UiLCJub3RpZmljYXRpb25TZXJ2aWNlIiwiY3JlYXRlU3ViTG9nZ2VyIiwicHJvY2VzcyIsImpvYiIsInVzZXIiLCJmaW5kT25lQnkiLCJpZCIsImRhdGEiLCJwYXRoIiwiY2xlYW51cCIsInN0cmVhbSIsImNyZWF0ZVdyaXRlU3RyZWFtIiwiZmxhZ3MiLCJ3cml0ZSIsImlucHV0IiwiUHJvbWlzZSIsInJlc29sdmUiLCJyZWplY3QiLCJlcnIiLCJlcnJvciIsImFudGVubmFzIiwiZmluZEJ5IiwidXNlcklkIiwiaW5kZXgiLCJhbnRlbm5hIiwiZW50cmllcyIsInVzZXJzIiwidXNlckxpc3RJZCIsIm1lbWJlcnNoaXBzIiwibWFwIiwiaiIsIkpTT04iLCJzdHJpbmdpZnkiLCJuYW1lIiwic3JjIiwia2V5d29yZHMiLCJleGNsdWRlS2V5d29yZHMiLCJ1c2VyTGlzdEFjY3RzIiwidSIsImdldEZ1bGxBcEFjY291bnQiLCJ1c2VybmFtZSIsImhvc3QiLCJjYXNlU2Vuc2l0aXZlIiwibG9jYWxPbmx5IiwiZXhjbHVkZUJvdHMiLCJ3aXRoUmVwbGllcyIsIndpdGhGaWxlIiwiZXhjbHVkZU5vdGVzSW5TZW5zaXRpdmVDaGFubmVsIiwibGVuZ3RoIiwiZW5kIiwiZmlsZU5hbWUiLCJEYXRlIiwiZHJpdmVGaWxlIiwiYWRkRmlsZSIsImZvcmNlIiwiZXh0Iiwic3VjYyIsImNyZWF0ZU5vdGlmaWNhdGlvbiIsImV4cG9ydGVkRW50aXR5IiwiZmlsZUlkIiwiYW50ZW5uYXNSZXBvc2l0b3J5Il0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELE9BQU9BLFFBQVEsVUFBVTtBQUN6QixTQUFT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