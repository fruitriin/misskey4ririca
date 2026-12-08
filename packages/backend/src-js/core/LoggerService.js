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
import Logger from "../logger.js";
import { bindThis } from "../decorators.js";
export class LoggerService {
    constructor(){}
    getLogger(domain, color) {
        return new Logger(domain, color);
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        String,
        Object
    ]),
    _ts_metadata("design:returntype", void 0)
], LoggerService.prototype, "getLogger", null);
LoggerService = _ts_decorate([
    Injectable(),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [])
], LoggerService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9jb3JlL0xvZ2dlclNlcnZpY2UudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgTG9nZ2VyIGZyb20gJ0AvbG9nZ2VyLmpzJztcbmltcG9ydCB7IGJpbmRUaGlzIH0gZnJvbSAnQC9kZWNvcmF0b3JzLmpzJztcbmltcG9ydCB0eXBlIHsgS0VZV09SRCB9IGZyb20gJ2NvbG9yLWNvbnZlcnQvY29udmVyc2lvbnMuanMnO1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgY2xhc3MgTG9nZ2VyU2VydmljZSB7XG5cdGNvbnN0cnVjdG9yKFxuXHQpIHtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgZ2V0TG9nZ2VyKGRvbWFpbjogc3RyaW5nLCBjb2xvcj86IEtFWVdPUkQgfCB1bmRlZmluZWQpIHtcblx0XHRyZXR1cm4gbmV3IExvZ2dlcihkb21haW4sIGNvbG9yKTtcblx0fVxufVxuIl0sIm5hbWVzIjpbIkluamVjdGFibGUiLCJMb2dnZXIiLCJiaW5kVGhpcyIsIkxvZ2dlclNlcnZpY2UiLCJnZXRMb2dnZXIiLCJkb21haW4iLCJjb2xvciJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBU0EsVUFBVSxRQUFRLGlCQUFpQjtBQUM1QyxPQUFPQyxZQUFZLGVBQWM7QUFDakMsU0FBU0MsUUFBUSxRQUFRLG1CQUFrQjtBQUkzQyxPQUFPLE1BQU1DO0lBQ1osYUFDRSxDQUNGO0lBR09DLFVBQVVDLE1BQWMsRUFBRUMsS0FBMkIsRUFBRTtRQUM3RCxPQUFPLElBQUlMLE9BQU9JLFFBQVFDO0lBQzNCO0FBQ0QifQ==