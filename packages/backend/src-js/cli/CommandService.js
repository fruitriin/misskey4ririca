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
import { DI } from "../di-symbols.js";
import { bindThis } from "../decorators.js";
import { MetaService } from "../core/MetaService.js";
export class CommandService {
    config;
    metaService;
    logger;
    constructor(config, metaService){
        this.config = config;
        this.metaService = metaService;
    }
    async ping() {
        console.log('pong');
    }
    async resetCaptcha() {
        await this.metaService.update({
            enableHcaptcha: false,
            hcaptchaSiteKey: null,
            hcaptchaSecretKey: null,
            enableMcaptcha: false,
            mcaptchaSitekey: null,
            mcaptchaSecretKey: null,
            mcaptchaInstanceUrl: null,
            enableRecaptcha: false,
            recaptchaSiteKey: null,
            recaptchaSecretKey: null,
            enableTurnstile: false,
            turnstileSiteKey: null,
            turnstileSecretKey: null,
            enableTestcaptcha: false
        });
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", []),
    _ts_metadata("design:returntype", Promise)
], CommandService.prototype, "ping", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", []),
    _ts_metadata("design:returntype", Promise)
], CommandService.prototype, "resetCaptcha", null);
CommandService = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.config)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof Config === "undefined" ? Object : Config,
        typeof MetaService === "undefined" ? Object : MetaService
    ])
], CommandService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9jbGkvQ29tbWFuZFNlcnZpY2UudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEluamVjdCwgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB0eXBlIHsgQ29uZmlnIH0gZnJvbSAnQC9jb25maWcuanMnO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuaW1wb3J0IHR5cGUgTG9nZ2VyIGZyb20gJ0AvbG9nZ2VyLmpzJztcbmltcG9ydCB7IGJpbmRUaGlzIH0gZnJvbSAnQC9kZWNvcmF0b3JzLmpzJztcbmltcG9ydCB7IE1ldGFTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL01ldGFTZXJ2aWNlLmpzJztcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGNsYXNzIENvbW1hbmRTZXJ2aWNlIHtcblx0cHJpdmF0ZSBsb2dnZXI6IExvZ2dlcjtcblxuXHRjb25zdHJ1Y3Rvcihcblx0XHRASW5qZWN0KERJLmNvbmZpZylcblx0XHRwcml2YXRlIGNvbmZpZzogQ29uZmlnLFxuXG5cdFx0cHJpdmF0ZSBtZXRhU2VydmljZTogTWV0YVNlcnZpY2UsXG5cdCkge1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyBwaW5nKCkge1xuXHRcdGNvbnNvbGUubG9nKCdwb25nJyk7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIHJlc2V0Q2FwdGNoYSgpIHtcblx0XHRhd2FpdCB0aGlzLm1ldGFTZXJ2aWNlLnVwZGF0ZSh7XG5cdFx0XHRlbmFibGVIY2FwdGNoYTogZmFsc2UsXG5cdFx0XHRoY2FwdGNoYVNpdGVLZXk6IG51bGwsXG5cdFx0XHRoY2FwdGNoYVNlY3JldEtleTogbnVsbCxcblx0XHRcdGVuYWJsZU1jYXB0Y2hhOiBmYWxzZSxcblx0XHRcdG1jYXB0Y2hhU2l0ZWtleTogbnVsbCxcblx0XHRcdG1jYXB0Y2hhU2VjcmV0S2V5OiBudWxsLFxuXHRcdFx0bWNhcHRjaGFJbnN0YW5jZVVybDogbnVsbCxcblx0XHRcdGVuYWJsZVJlY2FwdGNoYTogZmFsc2UsXG5cdFx0XHRyZWNhcHRjaGFTaXRlS2V5OiBudWxsLFxuXHRcdFx0cmVjYXB0Y2hhU2VjcmV0S2V5OiBudWxsLFxuXHRcdFx0ZW5hYmxlVHVybnN0aWxlOiBmYWxzZSxcblx0XHRcdHR1cm5zdGlsZVNpdGVLZXk6IG51bGwsXG5cdFx0XHR0dXJuc3RpbGVTZWNyZXRLZXk6IG51bGwsXG5cdFx0XHRlbmFibGVUZXN0Y2FwdGNoYTogZmFsc2UsXG5cdFx0fSk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJJbmplY3QiLCJJbmplY3RhYmxlIiwiREkiLCJiaW5kVGhpcyIsIk1ldGFTZXJ2aWNlIiwiQ29tbWFuZFNlcnZpY2UiLCJsb2dnZXIiLCJjb25maWciLCJtZXRhU2VydmljZSIsInBpbmciLCJjb25zb2xlIiwibG9nIiwicmVzZXRDYXB0Y2hhIiwidXBkYXRlIiwiZW5hYmxlSGNhcHRjaGEiLCJoY2FwdGNoYVNpdGVLZXkiLCJoY2FwdGNoYVNlY3JldEtleSIsImVuYWJsZU1jYXB0Y2hhIiwibWNhcHRjaGFTaXRla2V5IiwibWNhcHRjaGFTZWNyZXRLZXkiLCJtY2FwdGNoYUluc3RhbmNlVXJsIiwiZW5hYmxlUmVjYXB0Y2hhIiwicmVjYXB0Y2hhU2l0ZUtleSIsInJlY2FwdGNoYVNlY3JldEtleSIsImVuYWJsZVR1cm5zdGlsZSIsInR1cm5zdGlsZVNpdGVLZXkiLCJ0dXJuc3RpbGVTZWNyZXRLZXkiLCJlbmFibGVUZXN0Y2FwdGNoYSJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxNQUFNLEVBQUVDLFVBQVUsUUFBUSxpQkFBaUI7QUFFcEQsU0FBU0MsRUFBRSxRQUFRLG1CQUFrQjtBQUVyQyxTQUFTQyxRQUFRLFFBQVEsbUJBQWtCO0FBQzNDLFNBQVNDLFdBQVcsUUFBUSx5QkFBd0I7QUFHcEQsT0FBTyxNQUFNQzs7O0lBQ0pDLE9BQWU7SUFFdkIsWUFDQyxBQUNRQyxNQUFjLEVBRXRCLEFBQVFDLFdBQXdCLENBQy9CO2FBSE9ELFNBQUFBO2FBRUFDLGNBQUFBO0lBRVQ7SUFFQSxNQUNhQyxPQUFPO1FBQ25CQyxRQUFRQyxHQUFHLENBQUM7SUFDYjtJQUVBLE1BQ2FDLGVBQWU7UUFDM0IsTUFBTSxJQUFJLENBQUNKLFdBQVcsQ0FBQ0ssTUFBTSxDQUFDO1lBQzdCQyxnQkFBZ0I7WUFDaEJDLGlCQUFpQjtZQUNqQkMsbUJBQW1CO1lBQ25CQyxnQkFBZ0I7WUFDaEJDLGlCQUFpQjtZQUNqQkMsbUJBQW1CO1lBQ25CQyxxQkFBcUI7WUFDckJDLGlCQUFpQjtZQUNqQkMsa0JBQWtCO1lBQ2xCQyxvQkFBb0I7WUFDcEJDLGlCQUFpQjtZQUNqQkMsa0JBQWtCO1lBQ2xCQyxvQkFBb0I7WUFDcEJDLG1CQUFtQjtRQUNwQjtJQUNEO0FBQ0Q7Ozs7Ozs7Ozs7Ozs7OzsyQkEvQmFwQiJ9