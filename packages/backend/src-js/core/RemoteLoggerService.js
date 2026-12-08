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
import { LoggerService } from "./LoggerService.js";
export class RemoteLoggerService {
    loggerService;
    logger;
    constructor(loggerService){
        this.loggerService = loggerService;
        this.logger = this.loggerService.getLogger('remote', 'cyan');
    }
}
RemoteLoggerService = _ts_decorate([
    Injectable(),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof LoggerService === "undefined" ? Object : LoggerService
    ])
], RemoteLoggerService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9jb3JlL1JlbW90ZUxvZ2dlclNlcnZpY2UudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgdHlwZSBMb2dnZXIgZnJvbSAnQC9sb2dnZXIuanMnO1xuaW1wb3J0IHsgTG9nZ2VyU2VydmljZSB9IGZyb20gJ0AvY29yZS9Mb2dnZXJTZXJ2aWNlLmpzJztcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGNsYXNzIFJlbW90ZUxvZ2dlclNlcnZpY2Uge1xuXHRwdWJsaWMgbG9nZ2VyOiBMb2dnZXI7XG5cblx0Y29uc3RydWN0b3IoXG5cdFx0cHJpdmF0ZSBsb2dnZXJTZXJ2aWNlOiBMb2dnZXJTZXJ2aWNlLFxuXHQpIHtcblx0XHR0aGlzLmxvZ2dlciA9IHRoaXMubG9nZ2VyU2VydmljZS5nZXRMb2dnZXIoJ3JlbW90ZScsICdjeWFuJyk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJJbmplY3RhYmxlIiwiTG9nZ2VyU2VydmljZSIsIlJlbW90ZUxvZ2dlclNlcnZpY2UiLCJsb2dnZXIiLCJsb2dnZXJTZXJ2aWNlIiwiZ2V0TG9nZ2VyIl0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxVQUFVLFFBQVEsaUJBQWlCO0FBRTVDLFNBQVNDLGFBQWEsUUFBUSxxQkFBMEI7QUFHeEQsT0FBTyxNQUFNQzs7SUFDTEMsT0FBZTtJQUV0QixZQUNDLEFBQVFDLGFBQTRCLENBQ25DO2FBRE9BLGdCQUFBQTtRQUVSLElBQUksQ0FBQ0QsTUFBTSxHQUFHLElBQUksQ0FBQ0MsYUFBYSxDQUFDQyxTQUFTLENBQUMsVUFBVTtJQUN0RDtBQUNEIn0=