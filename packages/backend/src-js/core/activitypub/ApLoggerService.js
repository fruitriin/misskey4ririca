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
import { RemoteLoggerService } from "../RemoteLoggerService.js";
export class ApLoggerService {
    remoteLoggerService;
    logger;
    constructor(remoteLoggerService){
        this.remoteLoggerService = remoteLoggerService;
        this.logger = this.remoteLoggerService.logger.createSubLogger('ap', 'magenta');
    }
}
ApLoggerService = _ts_decorate([
    Injectable(),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof RemoteLoggerService === "undefined" ? Object : RemoteLoggerService
    ])
], ApLoggerService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uL3NyYy9jb3JlL2FjdGl2aXR5cHViL0FwTG9nZ2VyU2VydmljZS50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB0eXBlIExvZ2dlciBmcm9tICdAL2xvZ2dlci5qcyc7XG5pbXBvcnQgeyBSZW1vdGVMb2dnZXJTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL1JlbW90ZUxvZ2dlclNlcnZpY2UuanMnO1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgY2xhc3MgQXBMb2dnZXJTZXJ2aWNlIHtcblx0cHVibGljIGxvZ2dlcjogTG9nZ2VyO1xuXG5cdGNvbnN0cnVjdG9yKFxuXHRcdHByaXZhdGUgcmVtb3RlTG9nZ2VyU2VydmljZTogUmVtb3RlTG9nZ2VyU2VydmljZSxcblx0KSB7XG5cdFx0dGhpcy5sb2dnZXIgPSB0aGlzLnJlbW90ZUxvZ2dlclNlcnZpY2UubG9nZ2VyLmNyZWF0ZVN1YkxvZ2dlcignYXAnLCAnbWFnZW50YScpO1xuXHR9XG59XG4iXSwibmFtZXMiOlsiSW5qZWN0YWJsZSIsIlJlbW90ZUxvZ2dlclNlcnZpY2UiLCJBcExvZ2dlclNlcnZpY2UiLCJsb2dnZXIiLCJyZW1vdGVMb2dnZXJTZXJ2aWNlIiwiY3JlYXRlU3ViTG9nZ2VyIl0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxVQUFVLFFBQVEsaUJBQWlCO0FBRTVDLFNBQVNDLG1CQUFtQixRQUFRLDRCQUFnQztBQUdwRSxPQUFPLE1BQU1DOztJQUNMQyxPQUFlO0lBRXRCLFlBQ0MsQUFBUUMsbUJBQXdDLENBQy9DO2FBRE9BLHNCQUFBQTtRQUVSLElBQUksQ0FBQ0QsTUFBTSxHQUFHLElBQUksQ0FBQ0MsbUJBQW1CLENBQUNELE1BQU0sQ0FBQ0UsZUFBZSxDQUFDLE1BQU07SUFDckU7QUFDRCJ9