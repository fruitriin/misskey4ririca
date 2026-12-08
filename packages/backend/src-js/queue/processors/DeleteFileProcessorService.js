function _ts_decorate(decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for(var i = decorators.length - 1; i >= 0; i--)if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
}
function _ts_metadata(k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
}
/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */ import { Injectable } from "@nestjs/common";
import { DriveService } from "../../core/DriveService.js";
import { bindThis } from "../../decorators.js";
import { QueueLoggerService } from "../QueueLoggerService.js";
export class DeleteFileProcessorService {
    driveService;
    queueLoggerService;
    logger;
    constructor(driveService, queueLoggerService){
        this.driveService = driveService;
        this.queueLoggerService = queueLoggerService;
        this.logger = this.queueLoggerService.logger.createSubLogger('delete-file');
    }
    async process(job) {
        const key = job.data.key;
        await this.driveService.deleteObjectStorageFile(key);
        return 'Success';
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof Bull === "undefined" || typeof Bull.Job === "undefined" ? Object : Bull.Job
    ]),
    _ts_metadata("design:returntype", Promise)
], DeleteFileProcessorService.prototype, "process", null);
DeleteFileProcessorService = _ts_decorate([
    Injectable(),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof DriveService === "undefined" ? Object : DriveService,
        typeof QueueLoggerService === "undefined" ? Object : QueueLoggerService
    ])
], DeleteFileProcessorService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uL3NyYy9xdWV1ZS9wcm9jZXNzb3JzL0RlbGV0ZUZpbGVQcm9jZXNzb3JTZXJ2aWNlLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHR5cGUgTG9nZ2VyIGZyb20gJ0AvbG9nZ2VyLmpzJztcbmltcG9ydCB7IERyaXZlU2VydmljZSB9IGZyb20gJ0AvY29yZS9Ecml2ZVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgYmluZFRoaXMgfSBmcm9tICdAL2RlY29yYXRvcnMuanMnO1xuaW1wb3J0IHsgUXVldWVMb2dnZXJTZXJ2aWNlIH0gZnJvbSAnLi4vUXVldWVMb2dnZXJTZXJ2aWNlLmpzJztcbmltcG9ydCB0eXBlICogYXMgQnVsbCBmcm9tICdidWxsbXEnO1xuaW1wb3J0IHR5cGUgeyBPYmplY3RTdG9yYWdlRmlsZUpvYkRhdGEgfSBmcm9tICcuLi90eXBlcy5qcyc7XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBjbGFzcyBEZWxldGVGaWxlUHJvY2Vzc29yU2VydmljZSB7XG5cdHByaXZhdGUgbG9nZ2VyOiBMb2dnZXI7XG5cblx0Y29uc3RydWN0b3IoXG5cdFx0cHJpdmF0ZSBkcml2ZVNlcnZpY2U6IERyaXZlU2VydmljZSxcblx0XHRwcml2YXRlIHF1ZXVlTG9nZ2VyU2VydmljZTogUXVldWVMb2dnZXJTZXJ2aWNlLFxuXHQpIHtcblx0XHR0aGlzLmxvZ2dlciA9IHRoaXMucXVldWVMb2dnZXJTZXJ2aWNlLmxvZ2dlci5jcmVhdGVTdWJMb2dnZXIoJ2RlbGV0ZS1maWxlJyk7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIHByb2Nlc3Moam9iOiBCdWxsLkpvYjxPYmplY3RTdG9yYWdlRmlsZUpvYkRhdGE+KTogUHJvbWlzZTxzdHJpbmc+IHtcblx0XHRjb25zdCBrZXk6IHN0cmluZyA9IGpvYi5kYXRhLmtleTtcblxuXHRcdGF3YWl0IHRoaXMuZHJpdmVTZXJ2aWNlLmRlbGV0ZU9iamVjdFN0b3JhZ2VGaWxlKGtleSk7XG5cblx0XHRyZXR1cm4gJ1N1Y2Nlc3MnO1xuXHR9XG59XG4iXSwibmFtZXMiOlsiSW5qZWN0YWJsZSIsIkRyaXZlU2VydmljZSIsImJpbmRUaGlzIiwiUXVldWVMb2dnZXJTZXJ2aWNlIiwiRGVsZXRlRmlsZVByb2Nlc3NvclNlcnZpY2UiLCJsb2dnZXIiLCJkcml2ZVNlcnZpY2UiLCJxdWV1ZUxvZ2dlclNlcnZpY2UiLCJjcmVhdGVTdWJMb2dnZXIiLCJwcm9jZXNzIiwiam9iIiwia2V5IiwiZGF0YSIsImRlbGV0ZU9iamVjdFN0b3JhZ2VGaWxlIl0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxVQUFVLFFBQVEsaUJBQWlCO0FBRTVDLFNBQVNDLFlBQVksUUFBUSw2QkFBeUI7QUFDdEQsU0FBU0MsUUFBUSxRQUFRLHNCQUFrQjtBQUMzQyxTQUFTQyxrQkFBa0IsUUFBUSwyQkFBMkI7QUFLOUQsT0FBTyxNQUFNQzs7O0lBQ0pDLE9BQWU7SUFFdkIsWUFDQyxBQUFRQyxZQUEwQixFQUNsQyxBQUFRQyxrQkFBc0MsQ0FDN0M7YUFGT0QsZUFBQUE7YUFDQUMscUJBQUFBO1FBRVIsSUFBSSxDQUFDRixNQUFNLEdBQUcsSUFBSSxDQUFDRSxrQkFBa0IsQ0FBQ0YsTUFBTSxDQUFDRyxlQUFlLENBQUM7SUFDOUQ7SUFFQSxNQUNhQyxRQUFRQyxHQUF1QyxFQUFtQjtRQUM5RSxNQUFNQyxNQUFjRCxJQUFJRSxJQUFJLENBQUNELEdBQUc7UUFFaEMsTUFBTSxJQUFJLENBQUNMLFlBQVksQ0FBQ08sdUJBQXVCLENBQUNGO1FBRWhELE9BQU87SUFDUjtBQUNEOzs7OzttREFQZ0Msb0NBQUEifQ==