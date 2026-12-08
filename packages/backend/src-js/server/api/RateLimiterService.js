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
import Limiter from "ratelimiter";
import * as Redis from "ioredis";
import { DI } from "../../di-symbols.js";
import { LoggerService } from "../../core/LoggerService.js";
import { bindThis } from "../../decorators.js";
export class RateLimiterService {
    redisClient;
    loggerService;
    logger;
    disabled = false;
    constructor(redisClient, loggerService){
        this.redisClient = redisClient;
        this.loggerService = loggerService;
        this.logger = this.loggerService.getLogger('limiter');
        if (process.env.NODE_ENV !== 'production') {
            this.disabled = true;
        }
    }
    checkLimiter(options) {
        return new Promise((resolve, reject)=>{
            new Limiter(options).get((err, info)=>{
                if (err) {
                    return reject(err);
                }
                resolve(info);
            });
        });
    }
    async limit(limitation, actor, factor = 1) {
        if (this.disabled) {
            return null;
        }
        // Short-term limit
        if (limitation.minInterval != null) {
            const info = await this.checkLimiter({
                id: `${actor}:${limitation.key}:min`,
                duration: limitation.minInterval * factor,
                max: 1,
                db: this.redisClient
            });
            this.logger.debug(`${actor} ${limitation.key} min remaining: ${info.remaining}`);
            if (info.remaining === 0) {
                return {
                    code: 'BRIEF_REQUEST_INTERVAL',
                    info
                };
            }
        }
        // Long term limit
        if (limitation.duration != null && limitation.max != null) {
            const info = await this.checkLimiter({
                id: `${actor}:${limitation.key}`,
                duration: limitation.duration,
                max: limitation.max / factor,
                db: this.redisClient
            });
            this.logger.debug(`${actor} ${limitation.key} max remaining: ${info.remaining}`);
            if (info.remaining === 0) {
                return {
                    code: 'RATE_LIMIT_EXCEEDED',
                    info
                };
            }
        }
        return null;
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof Limiter === "undefined" || typeof Limiter.LimiterOption === "undefined" ? Object : Limiter.LimiterOption
    ]),
    _ts_metadata("design:returntype", typeof Promise === "undefined" ? Object : Promise)
], RateLimiterService.prototype, "checkLimiter", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        String,
        void 0
    ]),
    _ts_metadata("design:returntype", Promise)
], RateLimiterService.prototype, "limit", null);
RateLimiterService = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.redis)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof Redis === "undefined" || typeof Redis.Redis === "undefined" ? Object : Redis.Redis,
        typeof LoggerService === "undefined" ? Object : LoggerService
    ])
], RateLimiterService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL1JhdGVMaW1pdGVyU2VydmljZS50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0LCBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IExpbWl0ZXIgZnJvbSAncmF0ZWxpbWl0ZXInO1xuaW1wb3J0ICogYXMgUmVkaXMgZnJvbSAnaW9yZWRpcyc7XG5pbXBvcnQgeyBESSB9IGZyb20gJ0AvZGktc3ltYm9scy5qcyc7XG5pbXBvcnQgdHlwZSBMb2dnZXIgZnJvbSAnQC9sb2dnZXIuanMnO1xuaW1wb3J0IHsgTG9nZ2VyU2VydmljZSB9IGZyb20gJ0AvY29yZS9Mb2dnZXJTZXJ2aWNlLmpzJztcbmltcG9ydCB7IGJpbmRUaGlzIH0gZnJvbSAnQC9kZWNvcmF0b3JzLmpzJztcbmltcG9ydCB0eXBlIHsgSUVuZHBvaW50TWV0YSB9IGZyb20gJy4vZW5kcG9pbnRzLmpzJztcblxudHlwZSBSYXRlTGltaXRJbmZvID0ge1xuXHRjb2RlOiAnQlJJRUZfUkVRVUVTVF9JTlRFUlZBTCcsXG5cdGluZm86IExpbWl0ZXIuTGltaXRlckluZm8sXG59IHwge1xuXHRjb2RlOiAnUkFURV9MSU1JVF9FWENFRURFRCcsXG5cdGluZm86IExpbWl0ZXIuTGltaXRlckluZm8sXG59O1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgY2xhc3MgUmF0ZUxpbWl0ZXJTZXJ2aWNlIHtcblx0cHJpdmF0ZSBsb2dnZXI6IExvZ2dlcjtcblx0cHJpdmF0ZSBkaXNhYmxlZCA9IGZhbHNlO1xuXG5cdGNvbnN0cnVjdG9yKFxuXHRcdEBJbmplY3QoREkucmVkaXMpXG5cdFx0cHJpdmF0ZSByZWRpc0NsaWVudDogUmVkaXMuUmVkaXMsXG5cblx0XHRwcml2YXRlIGxvZ2dlclNlcnZpY2U6IExvZ2dlclNlcnZpY2UsXG5cdCkge1xuXHRcdHRoaXMubG9nZ2VyID0gdGhpcy5sb2dnZXJTZXJ2aWNlLmdldExvZ2dlcignbGltaXRlcicpO1xuXG5cdFx0aWYgKHByb2Nlc3MuZW52Lk5PREVfRU5WICE9PSAncHJvZHVjdGlvbicpIHtcblx0XHRcdHRoaXMuZGlzYWJsZWQgPSB0cnVlO1xuXHRcdH1cblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwcml2YXRlIGNoZWNrTGltaXRlcihvcHRpb25zOiBMaW1pdGVyLkxpbWl0ZXJPcHRpb24pOiBQcm9taXNlPExpbWl0ZXIuTGltaXRlckluZm8+IHtcblx0XHRyZXR1cm4gbmV3IFByb21pc2U8TGltaXRlci5MaW1pdGVySW5mbz4oKHJlc29sdmUsIHJlamVjdCkgPT4ge1xuXHRcdFx0bmV3IExpbWl0ZXIob3B0aW9ucykuZ2V0KChlcnIsIGluZm8pID0+IHtcblx0XHRcdFx0aWYgKGVycikge1xuXHRcdFx0XHRcdHJldHVybiByZWplY3QoZXJyKTtcblx0XHRcdFx0fVxuXHRcdFx0XHRyZXNvbHZlKGluZm8pO1xuXHRcdFx0fSk7XG5cdFx0fSk7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIGxpbWl0KGxpbWl0YXRpb246IElFbmRwb2ludE1ldGFbJ2xpbWl0J10gJiB7IGtleTogTm9uTnVsbGFibGU8c3RyaW5nPiB9LCBhY3Rvcjogc3RyaW5nLCBmYWN0b3IgPSAxKTogUHJvbWlzZTxSYXRlTGltaXRJbmZvIHwgbnVsbD4ge1xuXHRcdGlmICh0aGlzLmRpc2FibGVkKSB7XG5cdFx0XHRyZXR1cm4gbnVsbDtcblx0XHR9XG5cblx0XHQvLyBTaG9ydC10ZXJtIGxpbWl0XG5cdFx0aWYgKGxpbWl0YXRpb24ubWluSW50ZXJ2YWwgIT0gbnVsbCkge1xuXHRcdFx0Y29uc3QgaW5mbyA9IGF3YWl0IHRoaXMuY2hlY2tMaW1pdGVyKHtcblx0XHRcdFx0aWQ6IGAke2FjdG9yfToke2xpbWl0YXRpb24ua2V5fTptaW5gLFxuXHRcdFx0XHRkdXJhdGlvbjogbGltaXRhdGlvbi5taW5JbnRlcnZhbCAqIGZhY3Rvcixcblx0XHRcdFx0bWF4OiAxLFxuXHRcdFx0XHRkYjogdGhpcy5yZWRpc0NsaWVudCxcblx0XHRcdH0pO1xuXG5cdFx0XHR0aGlzLmxvZ2dlci5kZWJ1ZyhgJHthY3Rvcn0gJHtsaW1pdGF0aW9uLmtleX0gbWluIHJlbWFpbmluZzogJHtpbmZvLnJlbWFpbmluZ31gKTtcblxuXHRcdFx0aWYgKGluZm8ucmVtYWluaW5nID09PSAwKSB7XG5cdFx0XHRcdHJldHVybiB7IGNvZGU6ICdCUklFRl9SRVFVRVNUX0lOVEVSVkFMJywgaW5mbyB9O1xuXHRcdFx0fVxuXHRcdH1cblxuXHRcdC8vIExvbmcgdGVybSBsaW1pdFxuXHRcdGlmIChsaW1pdGF0aW9uLmR1cmF0aW9uICE9IG51bGwgJiYgbGltaXRhdGlvbi5tYXggIT0gbnVsbCkge1xuXHRcdFx0Y29uc3QgaW5mbyA9IGF3YWl0IHRoaXMuY2hlY2tMaW1pdGVyKHtcblx0XHRcdFx0aWQ6IGAke2FjdG9yfToke2xpbWl0YXRpb24ua2V5fWAsXG5cdFx0XHRcdGR1cmF0aW9uOiBsaW1pdGF0aW9uLmR1cmF0aW9uLFxuXHRcdFx0XHRtYXg6IGxpbWl0YXRpb24ubWF4IC8gZmFjdG9yLFxuXHRcdFx0XHRkYjogdGhpcy5yZWRpc0NsaWVudCxcblx0XHRcdH0pO1xuXG5cdFx0XHR0aGlzLmxvZ2dlci5kZWJ1ZyhgJHthY3Rvcn0gJHtsaW1pdGF0aW9uLmtleX0gbWF4IHJlbWFpbmluZzogJHtpbmZvLnJlbWFpbmluZ31gKTtcblxuXHRcdFx0aWYgKGluZm8ucmVtYWluaW5nID09PSAwKSB7XG5cdFx0XHRcdHJldHVybiB7IGNvZGU6ICdSQVRFX0xJTUlUX0VYQ0VFREVEJywgaW5mbyB9O1xuXHRcdFx0fVxuXHRcdH1cblxuXHRcdHJldHVybiBudWxsO1xuXHR9XG59XG4iXSwibmFtZXMiOlsiSW5qZWN0IiwiSW5qZWN0YWJsZSIsIkxpbWl0ZXIiLCJSZWRpcyIsIkRJIiwiTG9nZ2VyU2VydmljZSIsImJpbmRUaGlzIiwiUmF0ZUxpbWl0ZXJTZXJ2aWNlIiwibG9nZ2VyIiwiZGlzYWJsZWQiLCJyZWRpc0NsaWVudCIsImxvZ2dlclNlcnZpY2UiLCJnZXRMb2dnZXIiLCJwcm9jZXNzIiwiZW52IiwiTk9ERV9FTlYiLCJjaGVja0xpbWl0ZXIiLCJvcHRpb25zIiwiUHJvbWlzZSIsInJlc29sdmUiLCJyZWplY3QiLCJnZXQiLCJlcnIiLCJpbmZvIiwibGltaXQiLCJsaW1pdGF0aW9uIiwiYWN0b3IiLCJmYWN0b3IiLCJtaW5JbnRlcnZhbCIsImlkIiwia2V5IiwiZHVyYXRpb24iLCJtYXgiLCJkYiIsImRlYnVnIiwicmVtYWluaW5nIiwiY29kZSIsInJlZGlzIl0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLE1BQU0sRUFBRUMsVUFBVSxRQUFRLGlCQUFpQjtBQUNwRCxPQUFPQyxhQUFhLGNBQWM7QUFDbEMsWUFBWUMsV0FBVyxVQUFVO0FBQ2pDLFNBQVNDLEVBQUUsUUFBUSxzQkFBa0I7QUFFckMsU0FBU0MsYUFBYSxRQUFRLDhCQUEwQjtBQUN4RCxTQUFTQyxRQUFRLFFBQVEsc0JBQWtCO0FBWTNDLE9BQU8sTUFBTUM7OztJQUNKQyxPQUFlO0lBQ2ZDLFdBQVcsTUFBTTtJQUV6QixZQUNDLEFBQ1FDLFdBQXdCLEVBRWhDLEFBQVFDLGFBQTRCLENBQ25DO2FBSE9ELGNBQUFBO2FBRUFDLGdCQUFBQTtRQUVSLElBQUksQ0FBQ0gsTUFBTSxHQUFHLElBQUksQ0FBQ0csYUFBYSxDQUFDQyxTQUFTLENBQUM7UUFFM0MsSUFBSUMsUUFBUUMsR0FBRyxDQUFDQyxRQUFRLEtBQUssY0FBYztZQUMxQyxJQUFJLENBQUNOLFFBQVEsR0FBRztRQUNqQjtJQUNEO0lBR1FPLGFBQWFDLE9BQThCLEVBQWdDO1FBQ2xGLE9BQU8sSUFBSUMsUUFBNkIsQ0FBQ0MsU0FBU0M7WUFDakQsSUFBSWxCLFFBQVFlLFNBQVNJLEdBQUcsQ0FBQyxDQUFDQyxLQUFLQztnQkFDOUIsSUFBSUQsS0FBSztvQkFDUixPQUFPRixPQUFPRTtnQkFDZjtnQkFDQUgsUUFBUUk7WUFDVDtRQUNEO0lBQ0Q7SUFFQSxNQUNhQyxNQUFNQyxVQUFpRSxFQUFFQyxLQUFhLEVBQUVDLFNBQVMsQ0FBQyxFQUFpQztRQUMvSSxJQUFJLElBQUksQ0FBQ2xCLFFBQVEsRUFBRTtZQUNsQixPQUFPO1FBQ1I7UUFFQSxtQkFBbUI7UUFDbkIsSUFBSWdCLFdBQVdHLFdBQVcsSUFBSSxNQUFNO1lBQ25DLE1BQU1MLE9BQU8sTUFBTSxJQUFJLENBQUNQLFlBQVksQ0FBQztnQkFDcENhLElBQUksR0FBR0gsTUFBTSxDQUFDLEVBQUVELFdBQVdLLEdBQUcsQ0FBQyxJQUFJLENBQUM7Z0JBQ3BDQyxVQUFVTixXQUFXRyxXQUFXLEdBQUdEO2dCQUNuQ0ssS0FBSztnQkFDTEMsSUFBSSxJQUFJLENBQUN2QixXQUFXO1lBQ3JCO1lBRUEsSUFBSSxDQUFDRixNQUFNLENBQUMwQixLQUFLLENBQUMsR0FBR1IsTUFBTSxDQUFDLEVBQUVELFdBQVdLLEdBQUcsQ0FBQyxnQkFBZ0IsRUFBRVAsS0FBS1ksU0FBUyxFQUFFO1lBRS9FLElBQUlaLEtBQUtZLFNBQVMsS0FBSyxHQUFHO2dCQUN6QixPQUFPO29CQUFFQyxNQUFNO29CQUEwQmI7Z0JBQUs7WUFDL0M7UUFDRDtRQUVBLGtCQUFrQjtRQUNsQixJQUFJRSxXQUFXTSxRQUFRLElBQUksUUFBUU4sV0FBV08sR0FBRyxJQUFJLE1BQU07WUFDMUQsTUFBTVQsT0FBTyxNQUFNLElBQUksQ0FBQ1AsWUFBWSxDQUFDO2dCQUNwQ2EsSUFBSSxHQUFHSCxNQUFNLENBQUMsRUFBRUQsV0FBV0ssR0FBRyxFQUFFO2dCQUNoQ0MsVUFBVU4sV0FBV00sUUFBUTtnQkFDN0JDLEtBQUtQLFdBQVdPLEdBQUcsR0FBR0w7Z0JBQ3RCTSxJQUFJLElBQUksQ0FBQ3ZCLFdBQVc7WUFDckI7WUFFQSxJQUFJLENBQUNGLE1BQU0sQ0FBQzBCLEtBQUssQ0FBQyxHQUFHUixNQUFNLENBQUMsRUFBRUQsV0FBV0ssR0FBRyxDQUFDLGdCQUFnQixFQUFFUCxLQUFLWSxTQUFTLEVBQUU7WUFFL0UsSUFBSVosS0FBS1ksU0FBUyxLQUFLLEdBQUc7Z0JBQ3pCLE9BQU87b0JBQUVDLE1BQU07b0JBQXVCYjtnQkFBSztZQUM1QztRQUNEO1FBRUEsT0FBTztJQUNSO0FBQ0Q7Ozs7O3lEQW5EdUMsaURBQUE7Ozs7Ozs7Ozs7Ozs7Ozs7MkJBYjFCYzs7O3FEQUNnQix1Q0FBQSJ9