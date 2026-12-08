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
import { LoggerService } from "../core/LoggerService.js";
export class QueueLoggerService {
    loggerService;
    logger;
    constructor(loggerService){
        this.loggerService = loggerService;
        this.logger = this.loggerService.getLogger('queue', 'orange');
    }
}
QueueLoggerService = _ts_decorate([
    Injectable(),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof LoggerService === "undefined" ? Object : LoggerService
    ])
], QueueLoggerService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9xdWV1ZS9RdWV1ZUxvZ2dlclNlcnZpY2UudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgdHlwZSBMb2dnZXIgZnJvbSAnQC9sb2dnZXIuanMnO1xuaW1wb3J0IHsgTG9nZ2VyU2VydmljZSB9IGZyb20gJ0AvY29yZS9Mb2dnZXJTZXJ2aWNlLmpzJztcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGNsYXNzIFF1ZXVlTG9nZ2VyU2VydmljZSB7XG5cdHB1YmxpYyBsb2dnZXI6IExvZ2dlcjtcblxuXHRjb25zdHJ1Y3Rvcihcblx0XHRwcml2YXRlIGxvZ2dlclNlcnZpY2U6IExvZ2dlclNlcnZpY2UsXG5cdCkge1xuXHRcdHRoaXMubG9nZ2VyID0gdGhpcy5sb2dnZXJTZXJ2aWNlLmdldExvZ2dlcigncXVldWUnLCAnb3JhbmdlJyk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJJbmplY3RhYmxlIiwiTG9nZ2VyU2VydmljZSIsIlF1ZXVlTG9nZ2VyU2VydmljZSIsImxvZ2dlciIsImxvZ2dlclNlcnZpY2UiLCJnZXRMb2dnZXIiXSwibWFwcGluZ3MiOiI7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLFVBQVUsUUFBUSxpQkFBaUI7QUFFNUMsU0FBU0MsYUFBYSxRQUFRLDJCQUEwQjtBQUd4RCxPQUFPLE1BQU1DOztJQUNMQyxPQUFlO0lBRXRCLFlBQ0MsQUFBUUMsYUFBNEIsQ0FDbkM7YUFET0EsZ0JBQUFBO1FBRVIsSUFBSSxDQUFDRCxNQUFNLEdBQUcsSUFBSSxDQUFDQyxhQUFhLENBQUNDLFNBQVMsQ0FBQyxTQUFTO0lBQ3JEO0FBQ0QifQ==