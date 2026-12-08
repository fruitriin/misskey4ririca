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
import { bindThis } from "../../decorators.js";
import { ReactionsBufferingService } from "../../core/ReactionsBufferingService.js";
import { QueueLoggerService } from "../QueueLoggerService.js";
import { MiMeta } from "../../models/_.js";
import { DI } from "../../di-symbols.js";
export class BakeBufferedReactionsProcessorService {
    meta;
    reactionsBufferingService;
    queueLoggerService;
    logger;
    constructor(meta, reactionsBufferingService, queueLoggerService){
        this.meta = meta;
        this.reactionsBufferingService = reactionsBufferingService;
        this.queueLoggerService = queueLoggerService;
        this.logger = this.queueLoggerService.logger.createSubLogger('bake-buffered-reactions');
    }
    async process() {
        if (!this.meta.enableReactionsBuffering) {
            this.logger.info('Reactions buffering is disabled. Skipping...');
            return;
        }
        this.logger.info('Baking buffered reactions...');
        await this.reactionsBufferingService.bake();
        this.logger.succ('All buffered reactions baked.');
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", []),
    _ts_metadata("design:returntype", Promise)
], BakeBufferedReactionsProcessorService.prototype, "process", null);
BakeBufferedReactionsProcessorService = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.meta)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiMeta === "undefined" ? Object : MiMeta,
        typeof ReactionsBufferingService === "undefined" ? Object : ReactionsBufferingService,
        typeof QueueLoggerService === "undefined" ? Object : QueueLoggerService
    ])
], BakeBufferedReactionsProcessorService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uL3NyYy9xdWV1ZS9wcm9jZXNzb3JzL0Jha2VCdWZmZXJlZFJlYWN0aW9uc1Byb2Nlc3NvclNlcnZpY2UudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEluamVjdCwgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB0eXBlIExvZ2dlciBmcm9tICdAL2xvZ2dlci5qcyc7XG5pbXBvcnQgeyBiaW5kVGhpcyB9IGZyb20gJ0AvZGVjb3JhdG9ycy5qcyc7XG5pbXBvcnQgeyBSZWFjdGlvbnNCdWZmZXJpbmdTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL1JlYWN0aW9uc0J1ZmZlcmluZ1NlcnZpY2UuanMnO1xuaW1wb3J0IHsgUXVldWVMb2dnZXJTZXJ2aWNlIH0gZnJvbSAnLi4vUXVldWVMb2dnZXJTZXJ2aWNlLmpzJztcbmltcG9ydCB0eXBlICogYXMgQnVsbCBmcm9tICdidWxsbXEnO1xuaW1wb3J0IHsgTWlNZXRhIH0gZnJvbSAnQC9tb2RlbHMvXy5qcyc7XG5pbXBvcnQgeyBESSB9IGZyb20gJ0AvZGktc3ltYm9scy5qcyc7XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBjbGFzcyBCYWtlQnVmZmVyZWRSZWFjdGlvbnNQcm9jZXNzb3JTZXJ2aWNlIHtcblx0cHJpdmF0ZSBsb2dnZXI6IExvZ2dlcjtcblxuXHRjb25zdHJ1Y3Rvcihcblx0XHRASW5qZWN0KERJLm1ldGEpXG5cdFx0cHJpdmF0ZSBtZXRhOiBNaU1ldGEsXG5cblx0XHRwcml2YXRlIHJlYWN0aW9uc0J1ZmZlcmluZ1NlcnZpY2U6IFJlYWN0aW9uc0J1ZmZlcmluZ1NlcnZpY2UsXG5cdFx0cHJpdmF0ZSBxdWV1ZUxvZ2dlclNlcnZpY2U6IFF1ZXVlTG9nZ2VyU2VydmljZSxcblx0KSB7XG5cdFx0dGhpcy5sb2dnZXIgPSB0aGlzLnF1ZXVlTG9nZ2VyU2VydmljZS5sb2dnZXIuY3JlYXRlU3ViTG9nZ2VyKCdiYWtlLWJ1ZmZlcmVkLXJlYWN0aW9ucycpO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyBwcm9jZXNzKCk6IFByb21pc2U8dm9pZD4ge1xuXHRcdGlmICghdGhpcy5tZXRhLmVuYWJsZVJlYWN0aW9uc0J1ZmZlcmluZykge1xuXHRcdFx0dGhpcy5sb2dnZXIuaW5mbygnUmVhY3Rpb25zIGJ1ZmZlcmluZyBpcyBkaXNhYmxlZC4gU2tpcHBpbmcuLi4nKTtcblx0XHRcdHJldHVybjtcblx0XHR9XG5cblx0XHR0aGlzLmxvZ2dlci5pbmZvKCdCYWtpbmcgYnVmZmVyZWQgcmVhY3Rpb25zLi4uJyk7XG5cblx0XHRhd2FpdCB0aGlzLnJlYWN0aW9uc0J1ZmZlcmluZ1NlcnZpY2UuYmFrZSgpO1xuXG5cdFx0dGhpcy5sb2dnZXIuc3VjYygnQWxsIGJ1ZmZlcmVkIHJlYWN0aW9ucyBiYWtlZC4nKTtcblx0fVxufVxuIl0sIm5hbWVzIjpbIkluamVjdCIsIkluamVjdGFibGUiLCJiaW5kVGhpcyIsIlJlYWN0aW9uc0J1ZmZlcmluZ1NlcnZpY2UiLCJRdWV1ZUxvZ2dlclNlcnZpY2UiLCJNaU1ldGEiLCJESSIsIkJha2VCdWZmZXJlZFJlYWN0aW9uc1Byb2Nlc3NvclNlcnZpY2UiLCJsb2dnZXIiLCJtZXRhIiwicmVhY3Rpb25zQnVmZmVyaW5nU2VydmljZSIsInF1ZXVlTG9nZ2VyU2VydmljZSIsImNyZWF0ZVN1YkxvZ2dlciIsInByb2Nlc3MiLCJlbmFibGVSZWFjdGlvbnNCdWZmZXJpbmciLCJpbmZvIiwiYmFrZSIsInN1Y2MiXSwibWFwcGluZ3MiOiI7Ozs7Ozs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBU0EsTUFBTSxFQUFFQyxVQUFVLFFBQVEsaUJBQWlCO0FBRXBELFNBQVNDLFFBQVEsUUFBUSxzQkFBa0I7QUFDM0MsU0FBU0MseUJBQXlCLFFBQVEsMENBQXNDO0FBQ2hGLFNBQVNDLGtCQUFrQixRQUFRLDJCQUEyQjtBQUU5RCxTQUFTQyxNQUFNLFFBQVEsb0JBQWdCO0FBQ3ZDLFNBQVNDLEVBQUUsUUFBUSxzQkFBa0I7QUFHckMsT0FBTyxNQUFNQzs7OztJQUNKQyxPQUFlO0lBRXZCLFlBQ0MsQUFDUUMsSUFBWSxFQUVwQixBQUFRQyx5QkFBb0QsRUFDNUQsQUFBUUMsa0JBQXNDLENBQzdDO2FBSk9GLE9BQUFBO2FBRUFDLDRCQUFBQTthQUNBQyxxQkFBQUE7UUFFUixJQUFJLENBQUNILE1BQU0sR0FBRyxJQUFJLENBQUNHLGtCQUFrQixDQUFDSCxNQUFNLENBQUNJLGVBQWUsQ0FBQztJQUM5RDtJQUVBLE1BQ2FDLFVBQXlCO1FBQ3JDLElBQUksQ0FBQyxJQUFJLENBQUNKLElBQUksQ0FBQ0ssd0JBQXdCLEVBQUU7WUFDeEMsSUFBSSxDQUFDTixNQUFNLENBQUNPLElBQUksQ0FBQztZQUNqQjtRQUNEO1FBRUEsSUFBSSxDQUFDUCxNQUFNLENBQUNPLElBQUksQ0FBQztRQUVqQixNQUFNLElBQUksQ0FBQ0wseUJBQXlCLENBQUNNLElBQUk7UUFFekMsSUFBSSxDQUFDUixNQUFNLENBQUNTLElBQUksQ0FBQztJQUNsQjtBQUNEOzs7Ozs7Ozs7MkJBdEJhUiJ9