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
import { LoggerService } from "../LoggerService.js";
export class ChartLoggerService {
    loggerService;
    logger;
    constructor(loggerService){
        this.loggerService = loggerService;
        this.logger = this.loggerService.getLogger('chart', 'white');
    }
}
ChartLoggerService = _ts_decorate([
    Injectable(),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof LoggerService === "undefined" ? Object : LoggerService
    ])
], ChartLoggerService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uL3NyYy9jb3JlL2NoYXJ0L0NoYXJ0TG9nZ2VyU2VydmljZS50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB0eXBlIExvZ2dlciBmcm9tICdAL2xvZ2dlci5qcyc7XG5pbXBvcnQgeyBMb2dnZXJTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL0xvZ2dlclNlcnZpY2UuanMnO1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgY2xhc3MgQ2hhcnRMb2dnZXJTZXJ2aWNlIHtcblx0cHVibGljIGxvZ2dlcjogTG9nZ2VyO1xuXG5cdGNvbnN0cnVjdG9yKFxuXHRcdHByaXZhdGUgbG9nZ2VyU2VydmljZTogTG9nZ2VyU2VydmljZSxcblx0KSB7XG5cdFx0dGhpcy5sb2dnZXIgPSB0aGlzLmxvZ2dlclNlcnZpY2UuZ2V0TG9nZ2VyKCdjaGFydCcsICd3aGl0ZScpO1xuXHR9XG59XG4iXSwibmFtZXMiOlsiSW5qZWN0YWJsZSIsIkxvZ2dlclNlcnZpY2UiLCJDaGFydExvZ2dlclNlcnZpY2UiLCJsb2dnZXIiLCJsb2dnZXJTZXJ2aWNlIiwiZ2V0TG9nZ2VyIl0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxVQUFVLFFBQVEsaUJBQWlCO0FBRTVDLFNBQVNDLGFBQWEsUUFBUSxzQkFBMEI7QUFHeEQsT0FBTyxNQUFNQzs7SUFDTEMsT0FBZTtJQUV0QixZQUNDLEFBQVFDLGFBQTRCLENBQ25DO2FBRE9BLGdCQUFBQTtRQUVSLElBQUksQ0FBQ0QsTUFBTSxHQUFHLElBQUksQ0FBQ0MsYUFBYSxDQUFDQyxTQUFTLENBQUMsU0FBUztJQUNyRDtBQUNEIn0=