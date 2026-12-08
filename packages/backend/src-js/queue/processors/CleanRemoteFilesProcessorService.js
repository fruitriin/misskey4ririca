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
import { IsNull, MoreThan, Not } from "typeorm";
import { DI } from "../../di-symbols.js";
import { DriveService } from "../../core/DriveService.js";
import { bindThis } from "../../decorators.js";
import { QueueLoggerService } from "../QueueLoggerService.js";
export class CleanRemoteFilesProcessorService {
    driveFilesRepository;
    driveService;
    queueLoggerService;
    logger;
    constructor(driveFilesRepository, driveService, queueLoggerService){
        this.driveFilesRepository = driveFilesRepository;
        this.driveService = driveService;
        this.queueLoggerService = queueLoggerService;
        this.logger = this.queueLoggerService.logger.createSubLogger('clean-remote-files');
    }
    async process(job) {
        this.logger.info('Deleting cached remote files...');
        let deletedCount = 0;
        let cursor = null;
        const total = await this.driveFilesRepository.countBy({
            userHost: Not(IsNull()),
            isLink: false
        });
        while(true){
            const files = await this.driveFilesRepository.find({
                where: {
                    userHost: Not(IsNull()),
                    isLink: false,
                    ...cursor ? {
                        id: MoreThan(cursor)
                    } : {}
                },
                take: 8,
                order: {
                    id: 1
                }
            });
            if (files.length === 0) {
                job.updateProgress(100);
                break;
            }
            cursor = files.at(-1)?.id ?? null;
            await Promise.all(files.map((file)=>this.driveService.deleteFileSync(file, true)));
            deletedCount += 8;
            job.updateProgress(deletedCount * total / 100);
        }
        this.logger.succ('All cached remote files has been deleted.');
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof Bull === "undefined" || typeof Bull.Job === "undefined" ? Object : Bull.Job
    ]),
    _ts_metadata("design:returntype", Promise)
], CleanRemoteFilesProcessorService.prototype, "process", null);
CleanRemoteFilesProcessorService = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.driveFilesRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof DriveFilesRepository === "undefined" ? Object : DriveFilesRepository,
        typeof DriveService === "undefined" ? Object : DriveService,
        typeof QueueLoggerService === "undefined" ? Object : QueueLoggerService
    ])
], CleanRemoteFilesProcessorService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uL3NyYy9xdWV1ZS9wcm9jZXNzb3JzL0NsZWFuUmVtb3RlRmlsZXNQcm9jZXNzb3JTZXJ2aWNlLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBJbmplY3QsIEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgeyBJc051bGwsIE1vcmVUaGFuLCBOb3QgfSBmcm9tICd0eXBlb3JtJztcbmltcG9ydCB7IERJIH0gZnJvbSAnQC9kaS1zeW1ib2xzLmpzJztcbmltcG9ydCB0eXBlIHsgTWlEcml2ZUZpbGUsIERyaXZlRmlsZXNSZXBvc2l0b3J5IH0gZnJvbSAnQC9tb2RlbHMvXy5qcyc7XG5pbXBvcnQgdHlwZSBMb2dnZXIgZnJvbSAnQC9sb2dnZXIuanMnO1xuaW1wb3J0IHsgRHJpdmVTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL0RyaXZlU2VydmljZS5qcyc7XG5pbXBvcnQgeyBiaW5kVGhpcyB9IGZyb20gJ0AvZGVjb3JhdG9ycy5qcyc7XG5pbXBvcnQgeyBRdWV1ZUxvZ2dlclNlcnZpY2UgfSBmcm9tICcuLi9RdWV1ZUxvZ2dlclNlcnZpY2UuanMnO1xuaW1wb3J0IHR5cGUgKiBhcyBCdWxsIGZyb20gJ2J1bGxtcSc7XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBjbGFzcyBDbGVhblJlbW90ZUZpbGVzUHJvY2Vzc29yU2VydmljZSB7XG5cdHByaXZhdGUgbG9nZ2VyOiBMb2dnZXI7XG5cblx0Y29uc3RydWN0b3IoXG5cdFx0QEluamVjdChESS5kcml2ZUZpbGVzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIGRyaXZlRmlsZXNSZXBvc2l0b3J5OiBEcml2ZUZpbGVzUmVwb3NpdG9yeSxcblxuXHRcdHByaXZhdGUgZHJpdmVTZXJ2aWNlOiBEcml2ZVNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBxdWV1ZUxvZ2dlclNlcnZpY2U6IFF1ZXVlTG9nZ2VyU2VydmljZSxcblx0KSB7XG5cdFx0dGhpcy5sb2dnZXIgPSB0aGlzLnF1ZXVlTG9nZ2VyU2VydmljZS5sb2dnZXIuY3JlYXRlU3ViTG9nZ2VyKCdjbGVhbi1yZW1vdGUtZmlsZXMnKTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgcHJvY2Vzcyhqb2I6IEJ1bGwuSm9iPFJlY29yZDxzdHJpbmcsIHVua25vd24+Pik6IFByb21pc2U8dm9pZD4ge1xuXHRcdHRoaXMubG9nZ2VyLmluZm8oJ0RlbGV0aW5nIGNhY2hlZCByZW1vdGUgZmlsZXMuLi4nKTtcblxuXHRcdGxldCBkZWxldGVkQ291bnQgPSAwO1xuXHRcdGxldCBjdXJzb3I6IE1pRHJpdmVGaWxlWydpZCddIHwgbnVsbCA9IG51bGw7XG5cblx0XHRjb25zdCB0b3RhbCA9IGF3YWl0IHRoaXMuZHJpdmVGaWxlc1JlcG9zaXRvcnkuY291bnRCeSh7XG5cdFx0XHR1c2VySG9zdDogTm90KElzTnVsbCgpKSxcblx0XHRcdGlzTGluazogZmFsc2UsXG5cdFx0fSk7XG5cblx0XHR3aGlsZSAodHJ1ZSkge1xuXHRcdFx0Y29uc3QgZmlsZXMgPSBhd2FpdCB0aGlzLmRyaXZlRmlsZXNSZXBvc2l0b3J5LmZpbmQoe1xuXHRcdFx0XHR3aGVyZToge1xuXHRcdFx0XHRcdHVzZXJIb3N0OiBOb3QoSXNOdWxsKCkpLFxuXHRcdFx0XHRcdGlzTGluazogZmFsc2UsXG5cdFx0XHRcdFx0Li4uKGN1cnNvciA/IHsgaWQ6IE1vcmVUaGFuKGN1cnNvcikgfSA6IHt9KSxcblx0XHRcdFx0fSxcblx0XHRcdFx0dGFrZTogOCxcblx0XHRcdFx0b3JkZXI6IHtcblx0XHRcdFx0XHRpZDogMSxcblx0XHRcdFx0fSxcblx0XHRcdH0pO1xuXG5cdFx0XHRpZiAoZmlsZXMubGVuZ3RoID09PSAwKSB7XG5cdFx0XHRcdGpvYi51cGRhdGVQcm9ncmVzcygxMDApO1xuXHRcdFx0XHRicmVhaztcblx0XHRcdH1cblxuXHRcdFx0Y3Vyc29yID0gZmlsZXMuYXQoLTEpPy5pZCA/PyBudWxsO1xuXG5cdFx0XHRhd2FpdCBQcm9taXNlLmFsbChmaWxlcy5tYXAoZmlsZSA9PiB0aGlzLmRyaXZlU2VydmljZS5kZWxldGVGaWxlU3luYyhmaWxlLCB0cnVlKSkpO1xuXG5cdFx0XHRkZWxldGVkQ291bnQgKz0gODtcblxuXHRcdFx0am9iLnVwZGF0ZVByb2dyZXNzKGRlbGV0ZWRDb3VudCAqIHRvdGFsIC8gMTAwKTtcblx0XHR9XG5cblx0XHR0aGlzLmxvZ2dlci5zdWNjKCdBbGwgY2FjaGVkIHJlbW90ZSBmaWxlcyBoYXMgYmVlbiBkZWxldGVkLicpO1xuXHR9XG59XG4iXSwibmFtZXMiOlsiSW5qZWN0IiwiSW5qZWN0YWJsZSIsIklzTnVsbCIsIk1vcmVUaGFuIiwiTm90IiwiREkiLCJEcml2ZVNlcnZpY2UiLCJiaW5kVGhpcyIsIlF1ZXVlTG9nZ2VyU2VydmljZSIsIkNsZWFuUmVtb3RlRmlsZXNQcm9jZXNzb3JTZXJ2aWNlIiwibG9nZ2VyIiwiZHJpdmVGaWxlc1JlcG9zaXRvcnkiLCJkcml2ZVNlcnZpY2UiLCJxdWV1ZUxvZ2dlclNlcnZpY2UiLCJjcmVhdGVTdWJMb2dnZXIiLCJwcm9jZXNzIiwiam9iIiwiaW5mbyIsImRlbGV0ZWRDb3VudCIsImN1cnNvciIsInRvdGFsIiwiY291bnRCeSIsInVzZXJIb3N0IiwiaXNMaW5rIiwiZmlsZXMiLCJmaW5kIiwid2hlcmUiLCJpZCIsInRha2UiLCJvcmRlciIsImxlbmd0aCIsInVwZGF0ZVByb2dyZXNzIiwiYXQiLCJQcm9taXNlIiwiYWxsIiwibWFwIiwiZmlsZSIsImRlbGV0ZUZpbGVTeW5jIiwic3VjYyJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxNQUFNLEVBQUVDLFVBQVUsUUFBUSxpQkFBaUI7QUFDcEQsU0FBU0MsTUFBTSxFQUFFQyxRQUFRLEVBQUVDLEdBQUcsUUFBUSxVQUFVO0FBQ2hELFNBQVNDLEVBQUUsUUFBUSxzQkFBa0I7QUFHckMsU0FBU0MsWUFBWSxRQUFRLDZCQUF5QjtBQUN0RCxTQUFTQyxRQUFRLFFBQVEsc0JBQWtCO0FBQzNDLFNBQVNDLGtCQUFrQixRQUFRLDJCQUEyQjtBQUk5RCxPQUFPLE1BQU1DOzs7O0lBQ0pDLE9BQWU7SUFFdkIsWUFDQyxBQUNRQyxvQkFBMEMsRUFFbEQsQUFBUUMsWUFBMEIsRUFDbEMsQUFBUUMsa0JBQXNDLENBQzdDO2FBSk9GLHVCQUFBQTthQUVBQyxlQUFBQTthQUNBQyxxQkFBQUE7UUFFUixJQUFJLENBQUNILE1BQU0sR0FBRyxJQUFJLENBQUNHLGtCQUFrQixDQUFDSCxNQUFNLENBQUNJLGVBQWUsQ0FBQztJQUM5RDtJQUVBLE1BQ2FDLFFBQVFDLEdBQXNDLEVBQWlCO1FBQzNFLElBQUksQ0FBQ04sTUFBTSxDQUFDTyxJQUFJLENBQUM7UUFFakIsSUFBSUMsZUFBZTtRQUNuQixJQUFJQyxTQUFtQztRQUV2QyxNQUFNQyxRQUFRLE1BQU0sSUFBSSxDQUFDVCxvQkFBb0IsQ0FBQ1UsT0FBTyxDQUFDO1lBQ3JEQyxVQUFVbEIsSUFBSUY7WUFDZHFCLFFBQVE7UUFDVDtRQUVBLE1BQU8sS0FBTTtZQUNaLE1BQU1DLFFBQVEsTUFBTSxJQUFJLENBQUNiLG9CQUFvQixDQUFDYyxJQUFJLENBQUM7Z0JBQ2xEQyxPQUFPO29CQUNOSixVQUFVbEIsSUFBSUY7b0JBQ2RxQixRQUFRO29CQUNSLEdBQUlKLFNBQVM7d0JBQUVRLElBQUl4QixTQUFTZ0I7b0JBQVEsSUFBSSxDQUFDLENBQUM7Z0JBQzNDO2dCQUNBUyxNQUFNO2dCQUNOQyxPQUFPO29CQUNORixJQUFJO2dCQUNMO1lBQ0Q7WUFFQSxJQUFJSCxNQUFNTSxNQUFNLEtBQUssR0FBRztnQkFDdkJkLElBQUllLGNBQWMsQ0FBQztnQkFDbkI7WUFDRDtZQUVBWixTQUFTSyxNQUFNUSxFQUFFLENBQUMsQ0FBQyxJQUFJTCxNQUFNO1lBRTdCLE1BQU1NLFFBQVFDLEdBQUcsQ0FBQ1YsTUFBTVcsR0FBRyxDQUFDQyxDQUFBQSxPQUFRLElBQUksQ0FBQ3hCLFlBQVksQ0FBQ3lCLGNBQWMsQ0FBQ0QsTUFBTTtZQUUzRWxCLGdCQUFnQjtZQUVoQkYsSUFBSWUsY0FBYyxDQUFDYixlQUFlRSxRQUFRO1FBQzNDO1FBRUEsSUFBSSxDQUFDVixNQUFNLENBQUM0QixJQUFJLENBQUM7SUFDbEI7QUFDRDs7Ozs7bURBeENnQyxvQ0FBQTs7Ozs7OzJCQVZuQjNCIn0=