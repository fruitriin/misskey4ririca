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
import { LoggerService } from "../../core/LoggerService.js";
export class ClientLoggerService {
    loggerService;
    logger;
    constructor(loggerService){
        this.loggerService = loggerService;
        this.logger = this.loggerService.getLogger('client');
    }
}
ClientLoggerService = _ts_decorate([
    Injectable(),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof LoggerService === "undefined" ? Object : LoggerService
    ])
], ClientLoggerService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uL3NyYy9zZXJ2ZXIvd2ViL0NsaWVudExvZ2dlclNlcnZpY2UudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgdHlwZSBMb2dnZXIgZnJvbSAnQC9sb2dnZXIuanMnO1xuaW1wb3J0IHsgTG9nZ2VyU2VydmljZSB9IGZyb20gJ0AvY29yZS9Mb2dnZXJTZXJ2aWNlLmpzJztcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGNsYXNzIENsaWVudExvZ2dlclNlcnZpY2Uge1xuXHRwdWJsaWMgbG9nZ2VyOiBMb2dnZXI7XG5cblx0Y29uc3RydWN0b3IoXG5cdFx0cHJpdmF0ZSBsb2dnZXJTZXJ2aWNlOiBMb2dnZXJTZXJ2aWNlLFxuXHQpIHtcblx0XHR0aGlzLmxvZ2dlciA9IHRoaXMubG9nZ2VyU2VydmljZS5nZXRMb2dnZXIoJ2NsaWVudCcpO1xuXHR9XG59XG4iXSwibmFtZXMiOlsiSW5qZWN0YWJsZSIsIkxvZ2dlclNlcnZpY2UiLCJDbGllbnRMb2dnZXJTZXJ2aWNlIiwibG9nZ2VyIiwibG9nZ2VyU2VydmljZSIsImdldExvZ2dlciJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBU0EsVUFBVSxRQUFRLGlCQUFpQjtBQUU1QyxTQUFTQyxhQUFhLFFBQVEsOEJBQTBCO0FBR3hELE9BQU8sTUFBTUM7O0lBQ0xDLE9BQWU7SUFFdEIsWUFDQyxBQUFRQyxhQUE0QixDQUNuQzthQURPQSxnQkFBQUE7UUFFUixJQUFJLENBQUNELE1BQU0sR0FBRyxJQUFJLENBQUNDLGFBQWEsQ0FBQ0MsU0FBUyxDQUFDO0lBQzVDO0FBQ0QifQ==