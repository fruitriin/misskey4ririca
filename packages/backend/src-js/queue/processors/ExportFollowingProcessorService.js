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
import { In, MoreThan, Not } from "typeorm";
import { format as dateFormat } from "date-fns";
import { DI } from "../../di-symbols.js";
import { DriveService } from "../../core/DriveService.js";
import { createTemp } from "../../misc/create-temp.js";
import { UtilityService } from "../../core/UtilityService.js";
import { NotificationService } from "../../core/NotificationService.js";
import { bindThis } from "../../decorators.js";
import { QueueLoggerService } from "../QueueLoggerService.js";
export class ExportFollowingProcessorService {
    usersRepository;
    followingsRepository;
    mutingsRepository;
    utilityService;
    driveService;
    queueLoggerService;
    notificationService;
    logger;
    constructor(usersRepository, followingsRepository, mutingsRepository, utilityService, driveService, queueLoggerService, notificationService){
        this.usersRepository = usersRepository;
        this.followingsRepository = followingsRepository;
        this.mutingsRepository = mutingsRepository;
        this.utilityService = utilityService;
        this.driveService = driveService;
        this.queueLoggerService = queueLoggerService;
        this.notificationService = notificationService;
        this.logger = this.queueLoggerService.logger.createSubLogger('export-following');
    }
    async process(job) {
        this.logger.info(`Exporting following of ${job.data.user.id} ...`);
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
            let cursor = null;
            const mutings = job.data.excludeMuting ? await this.mutingsRepository.findBy({
                muterId: user.id
            }) : [];
            while(true){
                const followings = await this.followingsRepository.find({
                    where: {
                        followerId: user.id,
                        ...mutings.length > 0 ? {
                            followeeId: Not(In(mutings.map((x)=>x.muteeId)))
                        } : {},
                        ...cursor ? {
                            id: MoreThan(cursor)
                        } : {}
                    },
                    take: 100,
                    order: {
                        id: 1
                    }
                });
                if (followings.length === 0) {
                    break;
                }
                cursor = followings.at(-1)?.id ?? null;
                for (const following of followings){
                    const u = await this.usersRepository.findOneBy({
                        id: following.followeeId
                    });
                    if (u == null) {
                        continue;
                    }
                    if (job.data.excludeInactive && u.updatedAt && Date.now() - u.updatedAt.getTime() > 1000 * 60 * 60 * 24 * 90) {
                        continue;
                    }
                    const userAcct = this.utilityService.getFullApAccount(u.username, u.host);
                    const content = `${userAcct},withReplies=${following.withReplies}`;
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
            const fileName = 'following-' + dateFormat(new Date(), 'yyyy-MM-dd-HH-mm-ss') + '.csv';
            const driveFile = await this.driveService.addFile({
                user,
                path,
                name: fileName,
                force: true,
                ext: 'csv'
            });
            this.logger.succ(`Exported to: ${driveFile.id}`);
            this.notificationService.createNotification(user.id, 'exportCompleted', {
                exportedEntity: 'following',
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
], ExportFollowingProcessorService.prototype, "process", null);
ExportFollowingProcessorService = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.usersRepository)),
    _ts_param(1, Inject(DI.followingsRepository)),
    _ts_param(2, Inject(DI.mutingsRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof UsersRepository === "undefined" ? Object : UsersRepository,
        typeof FollowingsRepository === "undefined" ? Object : FollowingsRepository,
        typeof MutingsRepository === "undefined" ? Object : MutingsRepository,
        typeof UtilityService === "undefined" ? Object : UtilityService,
        typeof DriveService === "undefined" ? Object : DriveService,
        typeof QueueLoggerService === "undefined" ? Object : QueueLoggerService,
        typeof NotificationService === "undefined" ? Object : NotificationService
    ])
], ExportFollowingProcessorService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uL3NyYy9xdWV1ZS9wcm9jZXNzb3JzL0V4cG9ydEZvbGxvd2luZ1Byb2Nlc3NvclNlcnZpY2UudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCAqIGFzIGZzIGZyb20gJ25vZGU6ZnMnO1xuaW1wb3J0IHsgSW5qZWN0LCBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHsgSW4sIE1vcmVUaGFuLCBOb3QgfSBmcm9tICd0eXBlb3JtJztcbmltcG9ydCB7IGZvcm1hdCBhcyBkYXRlRm9ybWF0IH0gZnJvbSAnZGF0ZS1mbnMnO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuaW1wb3J0IHR5cGUgeyBVc2Vyc1JlcG9zaXRvcnksIEZvbGxvd2luZ3NSZXBvc2l0b3J5LCBNdXRpbmdzUmVwb3NpdG9yeSB9IGZyb20gJ0AvbW9kZWxzL18uanMnO1xuaW1wb3J0IHR5cGUgTG9nZ2VyIGZyb20gJ0AvbG9nZ2VyLmpzJztcbmltcG9ydCB7IERyaXZlU2VydmljZSB9IGZyb20gJ0AvY29yZS9Ecml2ZVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgY3JlYXRlVGVtcCB9IGZyb20gJ0AvbWlzYy9jcmVhdGUtdGVtcC5qcyc7XG5pbXBvcnQgdHlwZSB7IE1pRm9sbG93aW5nIH0gZnJvbSAnQC9tb2RlbHMvRm9sbG93aW5nLmpzJztcbmltcG9ydCB7IFV0aWxpdHlTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL1V0aWxpdHlTZXJ2aWNlLmpzJztcbmltcG9ydCB7IE5vdGlmaWNhdGlvblNlcnZpY2UgfSBmcm9tICdAL2NvcmUvTm90aWZpY2F0aW9uU2VydmljZS5qcyc7XG5pbXBvcnQgeyBiaW5kVGhpcyB9IGZyb20gJ0AvZGVjb3JhdG9ycy5qcyc7XG5pbXBvcnQgeyBRdWV1ZUxvZ2dlclNlcnZpY2UgfSBmcm9tICcuLi9RdWV1ZUxvZ2dlclNlcnZpY2UuanMnO1xuaW1wb3J0IHR5cGUgKiBhcyBCdWxsIGZyb20gJ2J1bGxtcSc7XG5pbXBvcnQgdHlwZSB7IERiRXhwb3J0Rm9sbG93aW5nRGF0YSB9IGZyb20gJy4uL3R5cGVzLmpzJztcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGNsYXNzIEV4cG9ydEZvbGxvd2luZ1Byb2Nlc3NvclNlcnZpY2Uge1xuXHRwcml2YXRlIGxvZ2dlcjogTG9nZ2VyO1xuXG5cdGNvbnN0cnVjdG9yKFxuXHRcdEBJbmplY3QoREkudXNlcnNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgdXNlcnNSZXBvc2l0b3J5OiBVc2Vyc1JlcG9zaXRvcnksXG5cblx0XHRASW5qZWN0KERJLmZvbGxvd2luZ3NSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgZm9sbG93aW5nc1JlcG9zaXRvcnk6IEZvbGxvd2luZ3NSZXBvc2l0b3J5LFxuXG5cdFx0QEluamVjdChESS5tdXRpbmdzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIG11dGluZ3NSZXBvc2l0b3J5OiBNdXRpbmdzUmVwb3NpdG9yeSxcblxuXHRcdHByaXZhdGUgdXRpbGl0eVNlcnZpY2U6IFV0aWxpdHlTZXJ2aWNlLFxuXHRcdHByaXZhdGUgZHJpdmVTZXJ2aWNlOiBEcml2ZVNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBxdWV1ZUxvZ2dlclNlcnZpY2U6IFF1ZXVlTG9nZ2VyU2VydmljZSxcblx0XHRwcml2YXRlIG5vdGlmaWNhdGlvblNlcnZpY2U6IE5vdGlmaWNhdGlvblNlcnZpY2UsXG5cdCkge1xuXHRcdHRoaXMubG9nZ2VyID0gdGhpcy5xdWV1ZUxvZ2dlclNlcnZpY2UubG9nZ2VyLmNyZWF0ZVN1YkxvZ2dlcignZXhwb3J0LWZvbGxvd2luZycpO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyBwcm9jZXNzKGpvYjogQnVsbC5Kb2I8RGJFeHBvcnRGb2xsb3dpbmdEYXRhPik6IFByb21pc2U8dm9pZD4ge1xuXHRcdHRoaXMubG9nZ2VyLmluZm8oYEV4cG9ydGluZyBmb2xsb3dpbmcgb2YgJHtqb2IuZGF0YS51c2VyLmlkfSAuLi5gKTtcblxuXHRcdGNvbnN0IHVzZXIgPSBhd2FpdCB0aGlzLnVzZXJzUmVwb3NpdG9yeS5maW5kT25lQnkoeyBpZDogam9iLmRhdGEudXNlci5pZCB9KTtcblx0XHRpZiAodXNlciA9PSBudWxsKSB7XG5cdFx0XHRyZXR1cm47XG5cdFx0fVxuXG5cdFx0Ly8gQ3JlYXRlIHRlbXAgZmlsZVxuXHRcdGNvbnN0IFtwYXRoLCBjbGVhbnVwXSA9IGF3YWl0IGNyZWF0ZVRlbXAoKTtcblxuXHRcdHRoaXMubG9nZ2VyLmluZm8oYFRlbXAgZmlsZSBpcyAke3BhdGh9YCk7XG5cblx0XHR0cnkge1xuXHRcdFx0Y29uc3Qgc3RyZWFtID0gZnMuY3JlYXRlV3JpdGVTdHJlYW0ocGF0aCwgeyBmbGFnczogJ2EnIH0pO1xuXG5cdFx0XHRsZXQgY3Vyc29yOiBNaUZvbGxvd2luZ1snaWQnXSB8IG51bGwgPSBudWxsO1xuXG5cdFx0XHRjb25zdCBtdXRpbmdzID0gam9iLmRhdGEuZXhjbHVkZU11dGluZyA/IGF3YWl0IHRoaXMubXV0aW5nc1JlcG9zaXRvcnkuZmluZEJ5KHtcblx0XHRcdFx0bXV0ZXJJZDogdXNlci5pZCxcblx0XHRcdH0pIDogW107XG5cblx0XHRcdHdoaWxlICh0cnVlKSB7XG5cdFx0XHRcdGNvbnN0IGZvbGxvd2luZ3MgPSBhd2FpdCB0aGlzLmZvbGxvd2luZ3NSZXBvc2l0b3J5LmZpbmQoe1xuXHRcdFx0XHRcdHdoZXJlOiB7XG5cdFx0XHRcdFx0XHRmb2xsb3dlcklkOiB1c2VyLmlkLFxuXHRcdFx0XHRcdFx0Li4uKG11dGluZ3MubGVuZ3RoID4gMCA/IHsgZm9sbG93ZWVJZDogTm90KEluKG11dGluZ3MubWFwKHggPT4geC5tdXRlZUlkKSkpIH0gOiB7fSksXG5cdFx0XHRcdFx0XHQuLi4oY3Vyc29yID8geyBpZDogTW9yZVRoYW4oY3Vyc29yKSB9IDoge30pLFxuXHRcdFx0XHRcdH0sXG5cdFx0XHRcdFx0dGFrZTogMTAwLFxuXHRcdFx0XHRcdG9yZGVyOiB7XG5cdFx0XHRcdFx0XHRpZDogMSxcblx0XHRcdFx0XHR9LFxuXHRcdFx0XHR9KSBhcyBNaUZvbGxvd2luZ1tdO1xuXG5cdFx0XHRcdGlmIChmb2xsb3dpbmdzLmxlbmd0aCA9PT0gMCkge1xuXHRcdFx0XHRcdGJyZWFrO1xuXHRcdFx0XHR9XG5cblx0XHRcdFx0Y3Vyc29yID0gZm9sbG93aW5ncy5hdCgtMSk/LmlkID8/IG51bGw7XG5cblx0XHRcdFx0Zm9yIChjb25zdCBmb2xsb3dpbmcgb2YgZm9sbG93aW5ncykge1xuXHRcdFx0XHRcdGNvbnN0IHUgPSBhd2FpdCB0aGlzLnVzZXJzUmVwb3NpdG9yeS5maW5kT25lQnkoeyBpZDogZm9sbG93aW5nLmZvbGxvd2VlSWQgfSk7XG5cdFx0XHRcdFx0aWYgKHUgPT0gbnVsbCkge1xuXHRcdFx0XHRcdFx0Y29udGludWU7XG5cdFx0XHRcdFx0fVxuXG5cdFx0XHRcdFx0aWYgKGpvYi5kYXRhLmV4Y2x1ZGVJbmFjdGl2ZSAmJiB1LnVwZGF0ZWRBdCAmJiAoRGF0ZS5ub3coKSAtIHUudXBkYXRlZEF0LmdldFRpbWUoKSA+IDEwMDAgKiA2MCAqIDYwICogMjQgKiA5MCkpIHtcblx0XHRcdFx0XHRcdGNvbnRpbnVlO1xuXHRcdFx0XHRcdH1cblxuXHRcdFx0XHRcdGNvbnN0IHVzZXJBY2N0ID0gdGhpcy51dGlsaXR5U2VydmljZS5nZXRGdWxsQXBBY2NvdW50KHUudXNlcm5hbWUsIHUuaG9zdCk7XG5cdFx0XHRcdFx0Y29uc3QgY29udGVudCA9IGAke3VzZXJBY2N0fSx3aXRoUmVwbGllcz0ke2ZvbGxvd2luZy53aXRoUmVwbGllc31gO1xuXHRcdFx0XHRcdGF3YWl0IG5ldyBQcm9taXNlPHZvaWQ+KChyZXMsIHJlaikgPT4ge1xuXHRcdFx0XHRcdFx0c3RyZWFtLndyaXRlKGNvbnRlbnQgKyAnXFxuJywgZXJyID0+IHtcblx0XHRcdFx0XHRcdFx0aWYgKGVycikge1xuXHRcdFx0XHRcdFx0XHRcdHRoaXMubG9nZ2VyLmVycm9yKGVycik7XG5cdFx0XHRcdFx0XHRcdFx0cmVqKGVycik7XG5cdFx0XHRcdFx0XHRcdH0gZWxzZSB7XG5cdFx0XHRcdFx0XHRcdFx0cmVzKCk7XG5cdFx0XHRcdFx0XHRcdH1cblx0XHRcdFx0XHRcdH0pO1xuXHRcdFx0XHRcdH0pO1xuXHRcdFx0XHR9XG5cdFx0XHR9XG5cblx0XHRcdHN0cmVhbS5lbmQoKTtcblx0XHRcdHRoaXMubG9nZ2VyLnN1Y2MoYEV4cG9ydGVkIHRvOiAke3BhdGh9YCk7XG5cblx0XHRcdGNvbnN0IGZpbGVOYW1lID0gJ2ZvbGxvd2luZy0nICsgZGF0ZUZvcm1hdChuZXcgRGF0ZSgpLCAneXl5eS1NTS1kZC1ISC1tbS1zcycpICsgJy5jc3YnO1xuXHRcdFx0Y29uc3QgZHJpdmVGaWxlID0gYXdhaXQgdGhpcy5kcml2ZVNlcnZpY2UuYWRkRmlsZSh7IHVzZXIsIHBhdGgsIG5hbWU6IGZpbGVOYW1lLCBmb3JjZTogdHJ1ZSwgZXh0OiAnY3N2JyB9KTtcblxuXHRcdFx0dGhpcy5sb2dnZXIuc3VjYyhgRXhwb3J0ZWQgdG86ICR7ZHJpdmVGaWxlLmlkfWApO1xuXG5cdFx0XHR0aGlzLm5vdGlmaWNhdGlvblNlcnZpY2UuY3JlYXRlTm90aWZpY2F0aW9uKHVzZXIuaWQsICdleHBvcnRDb21wbGV0ZWQnLCB7XG5cdFx0XHRcdGV4cG9ydGVkRW50aXR5OiAnZm9sbG93aW5nJyxcblx0XHRcdFx0ZmlsZUlkOiBkcml2ZUZpbGUuaWQsXG5cdFx0XHR9KTtcblx0XHR9IGZpbmFsbHkge1xuXHRcdFx0Y2xlYW51cCgpO1xuXHRcdH1cblx0fVxufVxuIl0sIm5hbWVzIjpbImZzIiwiSW5qZWN0IiwiSW5qZWN0YWJsZSIsIkluIiwiTW9yZVRoYW4iLCJOb3QiLCJmb3JtYXQiLCJkYXRlRm9ybWF0IiwiREkiLCJEcml2ZVNlcnZpY2UiLCJjcmVhdGVUZW1wIiwiVXRpbGl0eVNlcnZpY2UiLCJOb3RpZmljYXRpb25TZXJ2aWNlIiwiYmluZFRoaXMiLCJRdWV1ZUxvZ2dlclNlcnZpY2UiLCJFeHBvcnRGb2xsb3dpbmdQcm9jZXNzb3JTZXJ2aWNlIiwibG9nZ2VyIiwidXNlcnNSZXBvc2l0b3J5IiwiZm9sbG93aW5nc1JlcG9zaXRvcnkiLCJtdXRpbmdzUmVwb3NpdG9yeSIsInV0aWxpdHlTZXJ2aWNlIiwiZHJpdmVTZXJ2aWNlIiwicXVldWVMb2dnZXJTZXJ2aWNlIiwibm90aWZpY2F0aW9uU2VydmljZSIsImNyZWF0ZVN1YkxvZ2dlciIsInByb2Nlc3MiLCJqb2IiLCJpbmZvIiwiZGF0YSIsInVzZXIiLCJpZCIsImZpbmRPbmVCeSIsInBhdGgiLCJjbGVhbnVwIiwic3RyZWFtIiwiY3JlYXRlV3JpdGVTdHJlYW0iLCJmbGFncyIsImN1cnNvciIsIm11dGluZ3MiLCJleGNsdWRlTXV0aW5nIiwiZmluZEJ5IiwibXV0ZXJJZCIsImZvbGxvd2luZ3MiLCJmaW5kIiwid2hlcmUiLCJmb2xsb3dlcklkIiwibGVuZ3RoIiwiZm9sbG93ZWVJZCIsIm1hcCIsIngiLCJtdXRlZUlkIiwidGFrZSIsIm9yZGVyIiwiYXQiLCJmb2xsb3dpbmciLCJ1IiwiZXhjbHVkZUluYWN0aXZlIiwidXBkYXRlZEF0IiwiRGF0ZSIsIm5vdyIsImdldFRpbWUiLCJ1c2VyQWNjdCIsImdldEZ1bGxBcEFjY291bnQiLCJ1c2VybmFtZSIsImhvc3QiLCJjb250ZW50Iiwid2l0aFJlcGxpZXMiLCJQcm9taXNlIiwicmVzIiwicmVqIiwid3JpdGUiLCJlcnIiLCJlcnJvciIsImVuZCIsInN1Y2MiLCJmaWxlTmFtZSIsImRyaXZlRmlsZSIsImFkZEZpbGUiLCJuYW1lIiwiZm9yY2UiLCJleHQiLCJjcmVhdGVOb3RpZmljYXRpb24iLCJleHBvcnRlZEVudGl0eSIsImZpbGVJZCJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxZQUFZQSxRQUFRLFVBQVU7QUFDOUIsU0FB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