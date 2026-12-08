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
import { MoreThan } from "typeorm";
import { DI } from "../../di-symbols.js";
import { DriveService } from "../../core/DriveService.js";
import { bindThis } from "../../decorators.js";
import { QueueLoggerService } from "../QueueLoggerService.js";
export class DeleteDriveFilesProcessorService {
    usersRepository;
    driveFilesRepository;
    driveService;
    queueLoggerService;
    logger;
    constructor(usersRepository, driveFilesRepository, driveService, queueLoggerService){
        this.usersRepository = usersRepository;
        this.driveFilesRepository = driveFilesRepository;
        this.driveService = driveService;
        this.queueLoggerService = queueLoggerService;
        this.logger = this.queueLoggerService.logger.createSubLogger('delete-drive-files');
    }
    async process(job) {
        this.logger.info(`Deleting drive files of ${job.data.user.id} ...`);
        const user = await this.usersRepository.findOneBy({
            id: job.data.user.id
        });
        if (user == null) {
            return;
        }
        let deletedCount = 0;
        let cursor = null;
        const total = await this.driveFilesRepository.countBy({
            userId: user.id
        });
        while(true){
            const files = await this.driveFilesRepository.find({
                where: {
                    userId: user.id,
                    ...cursor ? {
                        id: MoreThan(cursor)
                    } : {}
                },
                take: 100,
                order: {
                    id: 1
                }
            });
            if (files.length === 0) {
                job.updateProgress(100);
                break;
            }
            cursor = files.at(-1)?.id ?? null;
            for (const file of files){
                await this.driveService.deleteFileSync(file);
                deletedCount++;
            }
            job.updateProgress(deletedCount / total * 100);
        }
        this.logger.succ(`All drive files (${deletedCount}) of ${user.id} has been deleted.`);
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof Bull === "undefined" || typeof Bull.Job === "undefined" ? Object : Bull.Job
    ]),
    _ts_metadata("design:returntype", Promise)
], DeleteDriveFilesProcessorService.prototype, "process", null);
DeleteDriveFilesProcessorService = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.usersRepository)),
    _ts_param(1, Inject(DI.driveFilesRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof UsersRepository === "undefined" ? Object : UsersRepository,
        typeof DriveFilesRepository === "undefined" ? Object : DriveFilesRepository,
        typeof DriveService === "undefined" ? Object : DriveService,
        typeof QueueLoggerService === "undefined" ? Object : QueueLoggerService
    ])
], DeleteDriveFilesProcessorService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uL3NyYy9xdWV1ZS9wcm9jZXNzb3JzL0RlbGV0ZURyaXZlRmlsZXNQcm9jZXNzb3JTZXJ2aWNlLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBJbmplY3QsIEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgeyBNb3JlVGhhbiB9IGZyb20gJ3R5cGVvcm0nO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuaW1wb3J0IHR5cGUgeyBVc2Vyc1JlcG9zaXRvcnksIERyaXZlRmlsZXNSZXBvc2l0b3J5LCBNaURyaXZlRmlsZSB9IGZyb20gJ0AvbW9kZWxzL18uanMnO1xuaW1wb3J0IHR5cGUgTG9nZ2VyIGZyb20gJ0AvbG9nZ2VyLmpzJztcbmltcG9ydCB7IERyaXZlU2VydmljZSB9IGZyb20gJ0AvY29yZS9Ecml2ZVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgYmluZFRoaXMgfSBmcm9tICdAL2RlY29yYXRvcnMuanMnO1xuaW1wb3J0IHsgUXVldWVMb2dnZXJTZXJ2aWNlIH0gZnJvbSAnLi4vUXVldWVMb2dnZXJTZXJ2aWNlLmpzJztcbmltcG9ydCB0eXBlICogYXMgQnVsbCBmcm9tICdidWxsbXEnO1xuaW1wb3J0IHR5cGUgeyBEYkpvYkRhdGFXaXRoVXNlciB9IGZyb20gJy4uL3R5cGVzLmpzJztcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGNsYXNzIERlbGV0ZURyaXZlRmlsZXNQcm9jZXNzb3JTZXJ2aWNlIHtcblx0cHJpdmF0ZSBsb2dnZXI6IExvZ2dlcjtcblxuXHRjb25zdHJ1Y3Rvcihcblx0XHRASW5qZWN0KERJLnVzZXJzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIHVzZXJzUmVwb3NpdG9yeTogVXNlcnNSZXBvc2l0b3J5LFxuXG5cdFx0QEluamVjdChESS5kcml2ZUZpbGVzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIGRyaXZlRmlsZXNSZXBvc2l0b3J5OiBEcml2ZUZpbGVzUmVwb3NpdG9yeSxcblxuXHRcdHByaXZhdGUgZHJpdmVTZXJ2aWNlOiBEcml2ZVNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBxdWV1ZUxvZ2dlclNlcnZpY2U6IFF1ZXVlTG9nZ2VyU2VydmljZSxcblx0KSB7XG5cdFx0dGhpcy5sb2dnZXIgPSB0aGlzLnF1ZXVlTG9nZ2VyU2VydmljZS5sb2dnZXIuY3JlYXRlU3ViTG9nZ2VyKCdkZWxldGUtZHJpdmUtZmlsZXMnKTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgcHJvY2Vzcyhqb2I6IEJ1bGwuSm9iPERiSm9iRGF0YVdpdGhVc2VyPik6IFByb21pc2U8dm9pZD4ge1xuXHRcdHRoaXMubG9nZ2VyLmluZm8oYERlbGV0aW5nIGRyaXZlIGZpbGVzIG9mICR7am9iLmRhdGEudXNlci5pZH0gLi4uYCk7XG5cblx0XHRjb25zdCB1c2VyID0gYXdhaXQgdGhpcy51c2Vyc1JlcG9zaXRvcnkuZmluZE9uZUJ5KHsgaWQ6IGpvYi5kYXRhLnVzZXIuaWQgfSk7XG5cdFx0aWYgKHVzZXIgPT0gbnVsbCkge1xuXHRcdFx0cmV0dXJuO1xuXHRcdH1cblxuXHRcdGxldCBkZWxldGVkQ291bnQgPSAwO1xuXHRcdGxldCBjdXJzb3I6IE1pRHJpdmVGaWxlWydpZCddIHwgbnVsbCA9IG51bGw7XG5cblx0XHRjb25zdCB0b3RhbCA9IGF3YWl0IHRoaXMuZHJpdmVGaWxlc1JlcG9zaXRvcnkuY291bnRCeSh7XG5cdFx0XHR1c2VySWQ6IHVzZXIuaWQsXG5cdFx0fSk7XG5cblx0XHR3aGlsZSAodHJ1ZSkge1xuXHRcdFx0Y29uc3QgZmlsZXMgPSBhd2FpdCB0aGlzLmRyaXZlRmlsZXNSZXBvc2l0b3J5LmZpbmQoe1xuXHRcdFx0XHR3aGVyZToge1xuXHRcdFx0XHRcdHVzZXJJZDogdXNlci5pZCxcblx0XHRcdFx0XHQuLi4oY3Vyc29yID8geyBpZDogTW9yZVRoYW4oY3Vyc29yKSB9IDoge30pLFxuXHRcdFx0XHR9LFxuXHRcdFx0XHR0YWtlOiAxMDAsXG5cdFx0XHRcdG9yZGVyOiB7XG5cdFx0XHRcdFx0aWQ6IDEsXG5cdFx0XHRcdH0sXG5cdFx0XHR9KTtcblxuXHRcdFx0aWYgKGZpbGVzLmxlbmd0aCA9PT0gMCkge1xuXHRcdFx0XHRqb2IudXBkYXRlUHJvZ3Jlc3MoMTAwKTtcblx0XHRcdFx0YnJlYWs7XG5cdFx0XHR9XG5cblx0XHRcdGN1cnNvciA9IGZpbGVzLmF0KC0xKT8uaWQgPz8gbnVsbDtcblxuXHRcdFx0Zm9yIChjb25zdCBmaWxlIG9mIGZpbGVzKSB7XG5cdFx0XHRcdGF3YWl0IHRoaXMuZHJpdmVTZXJ2aWNlLmRlbGV0ZUZpbGVTeW5jKGZpbGUpO1xuXHRcdFx0XHRkZWxldGVkQ291bnQrKztcblx0XHRcdH1cblxuXHRcdFx0am9iLnVwZGF0ZVByb2dyZXNzKGRlbGV0ZWRDb3VudCAvIHRvdGFsICogMTAwKTtcblx0XHR9XG5cblx0XHR0aGlzLmxvZ2dlci5zdWNjKGBBbGwgZHJpdmUgZmlsZXMgKCR7ZGVsZXRlZENvdW50fSkgb2YgJHt1c2VyLmlkfSBoYXMgYmVlbiBkZWxldGVkLmApO1xuXHR9XG59XG4iXSwibmFtZXMiOlsiSW5qZWN0IiwiSW5qZWN0YWJsZSIsIk1vcmVUaGFuIiwiREkiLCJEcml2ZVNlcnZpY2UiLCJiaW5kVGhpcyIsIlF1ZXVlTG9nZ2VyU2VydmljZSIsIkRlbGV0ZURyaXZlRmlsZXNQcm9jZXNzb3JTZXJ2aWNlIiwibG9nZ2VyIiwidXNlcnNSZXBvc2l0b3J5IiwiZHJpdmVGaWxlc1JlcG9zaXRvcnkiLCJkcml2ZVNlcnZpY2UiLCJxdWV1ZUxvZ2dlclNlcnZpY2UiLCJjcmVhdGVTdWJMb2dnZXIiLCJwcm9jZXNzIiwiam9iIiwiaW5mbyIsImRhdGEiLCJ1c2VyIiwiaWQiLCJmaW5kT25lQnkiLCJkZWxldGVkQ291bnQiLCJjdXJzb3IiLCJ0b3RhbCIsImNvdW50QnkiLCJ1c2VySWQiLCJmaWxlcyIsImZpbmQiLCJ3aGVyZSIsInRha2UiLCJvcmRlciIsImxlbmd0aCIsInVwZGF0ZVByb2dyZXNzIiwiYXQiLCJmaWxlIiwiZGVsZXRlRmlsZVN5bmMiLCJzdWNjIl0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLE1BQU0sRUFBRUMsVUFBVSxRQUFRLGlCQUFpQjtBQUNwRCxTQUFTQyxRQUFRLFFBQVEsVUFBVTtBQUNuQyxTQUFTQyxFQUFFLFFBQVEsc0JBQWtCO0FBR3JDLFNBQVNDLFlBQVksUUFBUSw2QkFBeUI7QUFDdEQsU0FBU0MsUUFBUSxRQUFRLHNCQUFrQjtBQUMzQyxTQUFTQyxrQkFBa0IsUUFBUSwyQkFBMkI7QUFLOUQsT0FBTyxNQUFNQzs7Ozs7SUFDSkMsT0FBZTtJQUV2QixZQUNDLEFBQ1FDLGVBQWdDLEVBRXhDLEFBQ1FDLG9CQUEwQyxFQUVsRCxBQUFRQyxZQUEwQixFQUNsQyxBQUFRQyxrQkFBc0MsQ0FDN0M7YUFQT0gsa0JBQUFBO2FBR0FDLHVCQUFBQTthQUVBQyxlQUFBQTthQUNBQyxxQkFBQUE7UUFFUixJQUFJLENBQUNKLE1BQU0sR0FBRyxJQUFJLENBQUNJLGtCQUFrQixDQUFDSixNQUFNLENBQUNLLGVBQWUsQ0FBQztJQUM5RDtJQUVBLE1BQ2FDLFFBQVFDLEdBQWdDLEVBQWlCO1FBQ3JFLElBQUksQ0FBQ1AsTUFBTSxDQUFDUSxJQUFJLENBQUMsQ0FBQyx3QkFBd0IsRUFBRUQsSUFBSUUsSUFBSSxDQUFDQyxJQUFJLENBQUNDLEVBQUUsQ0FBQyxJQUFJLENBQUM7UUFFbEUsTUFBTUQsT0FBTyxNQUFNLElBQUksQ0FBQ1QsZUFBZSxDQUFDVyxTQUFTLENBQUM7WUFBRUQsSUFBSUosSUFBSUUsSUFBSSxDQUFDQyxJQUFJLENBQUNDLEVBQUU7UUFBQztRQUN6RSxJQUFJRCxRQUFRLE1BQU07WUFDakI7UUFDRDtRQUVBLElBQUlHLGVBQWU7UUFDbkIsSUFBSUMsU0FBbUM7UUFFdkMsTUFBTUMsUUFBUSxNQUFNLElBQUksQ0FBQ2Isb0JBQW9CLENBQUNjLE9BQU8sQ0FBQztZQUNyREMsUUFBUVAsS0FBS0MsRUFBRTtRQUNoQjtRQUVBLE1BQU8sS0FBTTtZQUNaLE1BQU1PLFFBQVEsTUFBTSxJQUFJLENBQUNoQixvQkFBb0IsQ0FBQ2lCLElBQUksQ0FBQztnQkFDbERDLE9BQU87b0JBQ05ILFFBQVFQLEtBQUtDLEVBQUU7b0JBQ2YsR0FBSUcsU0FBUzt3QkFBRUgsSUFBSWpCLFNBQVNvQjtvQkFBUSxJQUFJLENBQUMsQ0FBQztnQkFDM0M7Z0JBQ0FPLE1BQU07Z0JBQ05DLE9BQU87b0JBQ05YLElBQUk7Z0JBQ0w7WUFDRDtZQUVBLElBQUlPLE1BQU1LLE1BQU0sS0FBSyxHQUFHO2dCQUN2QmhCLElBQUlpQixjQUFjLENBQUM7Z0JBQ25CO1lBQ0Q7WUFFQVYsU0FBU0ksTUFBTU8sRUFBRSxDQUFDLENBQUMsSUFBSWQsTUFBTTtZQUU3QixLQUFLLE1BQU1lLFFBQVFSLE1BQU87Z0JBQ3pCLE1BQU0sSUFBSSxDQUFDZixZQUFZLENBQUN3QixjQUFjLENBQUNEO2dCQUN2Q2I7WUFDRDtZQUVBTixJQUFJaUIsY0FBYyxDQUFDWCxlQUFlRSxRQUFRO1FBQzNDO1FBRUEsSUFBSSxDQUFDZixNQUFNLENBQUM0QixJQUFJLENBQUMsQ0FBQyxpQkFBaUIsRUFBRWYsYUFBYSxLQUFLLEVBQUVILEtBQUtDLEVBQUUsQ0FBQyxrQkFBa0IsQ0FBQztJQUNyRjtBQUNEOzs7OzttREE1Q2dDLG9DQUFBOzs7Ozs7MkJBYm5CVjsyQkFHQUMifQ==