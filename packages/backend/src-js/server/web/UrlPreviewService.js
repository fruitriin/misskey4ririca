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
import { DI } from "../../di-symbols.js";
import { HttpRequestService } from "../../core/HttpRequestService.js";
import { query } from "../../misc/prelude/url.js";
import { LoggerService } from "../../core/LoggerService.js";
import { bindThis } from "../../decorators.js";
import { ApiError } from "../api/error.js";
import { MiMeta } from "../../models/Meta.js";
export class UrlPreviewService {
    config;
    meta;
    httpRequestService;
    loggerService;
    logger;
    constructor(config, meta, httpRequestService, loggerService){
        this.config = config;
        this.meta = meta;
        this.httpRequestService = httpRequestService;
        this.loggerService = loggerService;
        this.logger = this.loggerService.getLogger('url-preview');
    }
    wrap(url) {
        return url != null ? `${this.config.mediaProxy}/preview.webp?${query({
            url,
            preview: '1'
        })}` : null;
    }
    async handle(request, reply) {
        const url = request.query.url;
        if (typeof url !== 'string') {
            reply.code(400);
            return;
        }
        const lang = request.query.lang;
        if (Array.isArray(lang)) {
            reply.code(400);
            return;
        }
        if (!this.meta.urlPreviewEnabled) {
            reply.code(403);
            return {
                error: new ApiError({
                    message: 'URL preview is disabled',
                    code: 'URL_PREVIEW_DISABLED',
                    id: '58b36e13-d2f5-0323-b0c6-76aa9dabefb8'
                })
            };
        }
        this.logger.info(this.meta.urlPreviewSummaryProxyUrl ? `(Proxy) Getting preview of ${url}@${lang} ...` : `Getting preview of ${url}@${lang} ...`);
        try {
            const summary = this.meta.urlPreviewSummaryProxyUrl ? await this.fetchSummaryFromProxy(url, this.meta, lang) : await this.fetchSummary(url, this.meta, lang);
            this.logger.succ(`Got preview of ${url}: ${summary.title}`);
            if (!(summary.url.startsWith('http://') || summary.url.startsWith('https://'))) {
                throw new Error('unsupported schema included');
            }
            if (summary.player.url && !(summary.player.url.startsWith('http://') || summary.player.url.startsWith('https://'))) {
                throw new Error('unsupported schema included');
            }
            summary.icon = this.wrap(summary.icon);
            summary.thumbnail = this.wrap(summary.thumbnail);
            // Cache 1day
            reply.header('Cache-Control', 'max-age=86400, immutable');
            return summary;
        } catch (err) {
            this.logger.warn(`Failed to get preview of ${url}: ${err}`);
            reply.code(422);
            reply.header('Cache-Control', 'max-age=86400, immutable');
            return {
                error: new ApiError({
                    message: 'Failed to get preview',
                    code: 'URL_PREVIEW_FAILED',
                    id: '09d01cb5-53b9-4856-82e5-38a50c290a3b'
                })
            };
        }
    }
    async fetchSummary(url, meta, lang) {
        const agent = this.config.proxy ? {
            http: this.httpRequestService.httpAgent,
            https: this.httpRequestService.httpsAgent
        } : undefined;
        const { summaly } = await import("@misskey-dev/summaly");
        return summaly(url, {
            followRedirects: this.meta.urlPreviewAllowRedirect,
            lang: lang ?? 'ja-JP',
            agent: agent,
            userAgent: meta.urlPreviewUserAgent ?? undefined,
            operationTimeout: meta.urlPreviewTimeout,
            contentLengthLimit: meta.urlPreviewMaximumContentLength,
            contentLengthRequired: meta.urlPreviewRequireContentLength
        });
    }
    fetchSummaryFromProxy(url, meta, lang) {
        const proxy = meta.urlPreviewSummaryProxyUrl;
        const queryStr = query({
            url: url,
            lang: lang ?? 'ja-JP',
            followRedirects: this.meta.urlPreviewAllowRedirect,
            userAgent: meta.urlPreviewUserAgent ?? undefined,
            operationTimeout: meta.urlPreviewTimeout,
            contentLengthLimit: meta.urlPreviewMaximumContentLength,
            contentLengthRequired: meta.urlPreviewRequireContentLength
        });
        return this.httpRequestService.getJson(`${proxy}?${queryStr}`, 'application/json, */*', undefined, true);
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object
    ]),
    _ts_metadata("design:returntype", Object)
], UrlPreviewService.prototype, "wrap", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof FastifyRequest === "undefined" ? Object : FastifyRequest,
        typeof FastifyReply === "undefined" ? Object : FastifyReply
    ]),
    _ts_metadata("design:returntype", Promise)
], UrlPreviewService.prototype, "handle", null);
UrlPreviewService = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.config)),
    _ts_param(1, Inject(DI.meta)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof Config === "undefined" ? Object : Config,
        typeof MiMeta === "undefined" ? Object : MiMeta,
        typeof HttpRequestService === "undefined" ? Object : HttpRequestService,
        typeof LoggerService === "undefined" ? Object : LoggerService
    ])
], UrlPreviewService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uL3NyYy9zZXJ2ZXIvd2ViL1VybFByZXZpZXdTZXJ2aWNlLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBJbmplY3QsIEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgdHlwZSB7IFN1bW1hbHlSZXN1bHQgfSBmcm9tICdAbWlzc2tleS1kZXYvc3VtbWFseS9idWlsdC9zdW1tYXJ5LmpzJztcbmltcG9ydCB7IERJIH0gZnJvbSAnQC9kaS1zeW1ib2xzLmpzJztcbmltcG9ydCB0eXBlIHsgQ29uZmlnIH0gZnJvbSAnQC9jb25maWcuanMnO1xuaW1wb3J0IHsgSHR0cFJlcXVlc3RTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL0h0dHBSZXF1ZXN0U2VydmljZS5qcyc7XG5pbXBvcnQgdHlwZSBMb2dnZXIgZnJvbSAnQC9sb2dnZXIuanMnO1xuaW1wb3J0IHsgcXVlcnkgfSBmcm9tICdAL21pc2MvcHJlbHVkZS91cmwuanMnO1xuaW1wb3J0IHsgTG9nZ2VyU2VydmljZSB9IGZyb20gJ0AvY29yZS9Mb2dnZXJTZXJ2aWNlLmpzJztcbmltcG9ydCB7IGJpbmRUaGlzIH0gZnJvbSAnQC9kZWNvcmF0b3JzLmpzJztcbmltcG9ydCB7IEFwaUVycm9yIH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL2Vycm9yLmpzJztcbmltcG9ydCB7IE1pTWV0YSB9IGZyb20gJ0AvbW9kZWxzL01ldGEuanMnO1xuaW1wb3J0IHR5cGUgeyBGYXN0aWZ5UmVxdWVzdCwgRmFzdGlmeVJlcGx5IH0gZnJvbSAnZmFzdGlmeSc7XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBjbGFzcyBVcmxQcmV2aWV3U2VydmljZSB7XG5cdHByaXZhdGUgbG9nZ2VyOiBMb2dnZXI7XG5cblx0Y29uc3RydWN0b3IoXG5cdFx0QEluamVjdChESS5jb25maWcpXG5cdFx0cHJpdmF0ZSBjb25maWc6IENvbmZpZyxcblxuXHRcdEBJbmplY3QoREkubWV0YSlcblx0XHRwcml2YXRlIG1ldGE6IE1pTWV0YSxcblxuXHRcdHByaXZhdGUgaHR0cFJlcXVlc3RTZXJ2aWNlOiBIdHRwUmVxdWVzdFNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBsb2dnZXJTZXJ2aWNlOiBMb2dnZXJTZXJ2aWNlLFxuXHQpIHtcblx0XHR0aGlzLmxvZ2dlciA9IHRoaXMubG9nZ2VyU2VydmljZS5nZXRMb2dnZXIoJ3VybC1wcmV2aWV3Jyk7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHJpdmF0ZSB3cmFwKHVybD86IHN0cmluZyB8IG51bGwpOiBzdHJpbmcgfCBudWxsIHtcblx0XHRyZXR1cm4gdXJsICE9IG51bGxcblx0XHRcdD8gYCR7dGhpcy5jb25maWcubWVkaWFQcm94eX0vcHJldmlldy53ZWJwPyR7cXVlcnkoe1xuXHRcdFx0XHR1cmwsXG5cdFx0XHRcdHByZXZpZXc6ICcxJyxcblx0XHRcdH0pfWBcblx0XHRcdDogbnVsbDtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgaGFuZGxlKFxuXHRcdHJlcXVlc3Q6IEZhc3RpZnlSZXF1ZXN0PHsgUXVlcnlzdHJpbmc6IHsgdXJsOiBzdHJpbmc7IGxhbmc/OiBzdHJpbmc7IH0gfT4sXG5cdFx0cmVwbHk6IEZhc3RpZnlSZXBseSxcblx0KTogUHJvbWlzZTxvYmplY3QgfCB1bmRlZmluZWQ+IHtcblx0XHRjb25zdCB1cmwgPSByZXF1ZXN0LnF1ZXJ5LnVybDtcblx0XHRpZiAodHlwZW9mIHVybCAhPT0gJ3N0cmluZycpIHtcblx0XHRcdHJlcGx5LmNvZGUoNDAwKTtcblx0XHRcdHJldHVybjtcblx0XHR9XG5cblx0XHRjb25zdCBsYW5nID0gcmVxdWVzdC5xdWVyeS5sYW5nO1xuXHRcdGlmIChBcnJheS5pc0FycmF5KGxhbmcpKSB7XG5cdFx0XHRyZXBseS5jb2RlKDQwMCk7XG5cdFx0XHRyZXR1cm47XG5cdFx0fVxuXG5cdFx0aWYgKCF0aGlzLm1ldGEudXJsUHJldmlld0VuYWJsZWQpIHtcblx0XHRcdHJlcGx5LmNvZGUoNDAzKTtcblx0XHRcdHJldHVybiB7XG5cdFx0XHRcdGVycm9yOiBuZXcgQXBpRXJyb3Ioe1xuXHRcdFx0XHRcdG1lc3NhZ2U6ICdVUkwgcHJldmlldyBpcyBkaXNhYmxlZCcsXG5cdFx0XHRcdFx0Y29kZTogJ1VSTF9QUkVWSUVXX0RJU0FCTEVEJyxcblx0XHRcdFx0XHRpZDogJzU4YjM2ZTEzLWQyZjUtMDMyMy1iMGM2LTc2YWE5ZGFiZWZiOCcsXG5cdFx0XHRcdH0pLFxuXHRcdFx0fTtcblx0XHR9XG5cblx0XHR0aGlzLmxvZ2dlci5pbmZvKHRoaXMubWV0YS51cmxQcmV2aWV3U3VtbWFyeVByb3h5VXJsXG5cdFx0XHQ/IGAoUHJveHkpIEdldHRpbmcgcHJldmlldyBvZiAke3VybH1AJHtsYW5nfSAuLi5gXG5cdFx0XHQ6IGBHZXR0aW5nIHByZXZpZXcgb2YgJHt1cmx9QCR7bGFuZ30gLi4uYCk7XG5cblx0XHR0cnkge1xuXHRcdFx0Y29uc3Qgc3VtbWFyeSA9IHRoaXMubWV0YS51cmxQcmV2aWV3U3VtbWFyeVByb3h5VXJsXG5cdFx0XHRcdD8gYXdhaXQgdGhpcy5mZXRjaFN1bW1hcnlGcm9tUHJveHkodXJsLCB0aGlzLm1ldGEsIGxhbmcpXG5cdFx0XHRcdDogYXdhaXQgdGhpcy5mZXRjaFN1bW1hcnkodXJsLCB0aGlzLm1ldGEsIGxhbmcpO1xuXG5cdFx0XHR0aGlzLmxvZ2dlci5zdWNjKGBHb3QgcHJldmlldyBvZiAke3VybH06ICR7c3VtbWFyeS50aXRsZX1gKTtcblxuXHRcdFx0aWYgKCEoc3VtbWFyeS51cmwuc3RhcnRzV2l0aCgnaHR0cDovLycpIHx8IHN1bW1hcnkudXJsLnN0YXJ0c1dpdGgoJ2h0dHBzOi8vJykpKSB7XG5cdFx0XHRcdHRocm93IG5ldyBFcnJvcigndW5zdXBwb3J0ZWQgc2NoZW1hIGluY2x1ZGVkJyk7XG5cdFx0XHR9XG5cblx0XHRcdGlmIChzdW1tYXJ5LnBsYXllci51cmwgJiYgIShzdW1tYXJ5LnBsYXllci51cmwuc3RhcnRzV2l0aCgnaHR0cDovLycpIHx8IHN1bW1hcnkucGxheWVyLnVybC5zdGFydHNXaXRoKCdodHRwczovLycpKSkge1xuXHRcdFx0XHR0aHJvdyBuZXcgRXJyb3IoJ3Vuc3VwcG9ydGVkIHNjaGVtYSBpbmNsdWRlZCcpO1xuXHRcdFx0fVxuXG5cdFx0XHRzdW1tYXJ5Lmljb24gPSB0aGlzLndyYXAoc3VtbWFyeS5pY29uKTtcblx0XHRcdHN1bW1hcnkudGh1bWJuYWlsID0gdGhpcy53cmFwKHN1bW1hcnkudGh1bWJuYWlsKTtcblxuXHRcdFx0Ly8gQ2FjaGUgMWRheVxuXHRcdFx0cmVwbHkuaGVhZGVyKCdDYWNoZS1Db250cm9sJywgJ21heC1hZ2U9ODY0MDAsIGltbXV0YWJsZScpO1xuXG5cdFx0XHRyZXR1cm4gc3VtbWFyeTtcblx0XHR9IGNhdGNoIChlcnIpIHtcblx0XHRcdHRoaXMubG9nZ2VyLndhcm4oYEZhaWxlZCB0byBnZXQgcHJldmlldyBvZiAke3VybH06ICR7ZXJyfWApO1xuXG5cdFx0XHRyZXBseS5jb2RlKDQyMik7XG5cdFx0XHRyZXBseS5oZWFkZXIoJ0NhY2hlLUNvbnRyb2wnLCAnbWF4LWFnZT04NjQwMCwgaW1tdXRhYmxlJyk7XG5cdFx0XHRyZXR1cm4ge1xuXHRcdFx0XHRlcnJvcjogbmV3IEFwaUVycm9yKHtcblx0XHRcdFx0XHRtZXNzYWdlOiAnRmFpbGVkIHRvIGdldCBwcmV2aWV3Jyxcblx0XHRcdFx0XHRjb2RlOiAnVVJMX1BSRVZJRVdfRkFJTEVEJyxcblx0XHRcdFx0XHRpZDogJzA5ZDAxY2I1LTUzYjktNDg1Ni04MmU1LTM4YTUwYzI5MGEzYicsXG5cdFx0XHRcdH0pLFxuXHRcdFx0fTtcblx0XHR9XG5cdH1cblxuXHRwcml2YXRlIGFzeW5jIGZldGNoU3VtbWFyeSh1cmw6IHN0cmluZywgbWV0YTogTWlNZXRhLCBsYW5nPzogc3RyaW5nKTogUHJvbWlzZTxTdW1tYWx5UmVzdWx0PiB7XG5cdFx0Y29uc3QgYWdlbnQgPSB0aGlzLmNvbmZpZy5wcm94eVxuXHRcdFx0PyB7XG5cdFx0XHRcdGh0dHA6IHRoaXMuaHR0cFJlcXVlc3RTZXJ2aWNlLmh0dHBBZ2VudCxcblx0XHRcdFx0aHR0cHM6IHRoaXMuaHR0cFJlcXVlc3RTZXJ2aWNlLmh0dHBzQWdlbnQsXG5cdFx0XHR9XG5cdFx0XHQ6IHVuZGVmaW5lZDtcblxuXHRcdGNvbnN0IHsgc3VtbWFseSB9ID0gYXdhaXQgaW1wb3J0KCdAbWlzc2tleS1kZXYvc3VtbWFseScpO1xuXG5cdFx0cmV0dXJuIHN1bW1hbHkodXJsLCB7XG5cdFx0XHRmb2xsb3dSZWRpcmVjdHM6IHRoaXMubWV0YS51cmxQcmV2aWV3QWxsb3dSZWRpcmVjdCxcblx0XHRcdGxhbmc6IGxhbmcgPz8gJ2phLUpQJyxcblx0XHRcdGFnZW50OiBhZ2VudCxcblx0XHRcdHVzZXJBZ2VudDogbWV0YS51cmxQcmV2aWV3VXNlckFnZW50ID8/IHVuZGVmaW5lZCxcblx0XHRcdG9wZXJhdGlvblRpbWVvdXQ6IG1ldGEudXJsUHJldmlld1RpbWVvdXQsXG5cdFx0XHRjb250ZW50TGVuZ3RoTGltaXQ6IG1ldGEudXJsUHJldmlld01heGltdW1Db250ZW50TGVuZ3RoLFxuXHRcdFx0Y29udGVudExlbmd0aFJlcXVpcmVkOiBtZXRhLnVybFByZXZpZXdSZXF1aXJlQ29udGVudExlbmd0aCxcblx0XHR9KTtcblx0fVxuXG5cdHByaXZhdGUgZmV0Y2hTdW1tYXJ5RnJvbVByb3h5KHVybDogc3RyaW5nLCBtZXRhOiBNaU1ldGEsIGxhbmc/OiBzdHJpbmcpOiBQcm9taXNlPFN1bW1hbHlSZXN1bHQ+IHtcblx0XHRjb25zdCBwcm94eSA9IG1ldGEudXJsUHJldmlld1N1bW1hcnlQcm94eVVybCE7XG5cdFx0Y29uc3QgcXVlcnlTdHIgPSBxdWVyeSh7XG5cdFx0XHR1cmw6IHVybCxcblx0XHRcdGxhbmc6IGxhbmcgPz8gJ2phLUpQJyxcblx0XHRcdGZvbGxvd1JlZGlyZWN0czogdGhpcy5tZXRhLnVybFByZXZpZXdBbGxvd1JlZGlyZWN0LFxuXHRcdFx0dXNlckFnZW50OiBtZXRhLnVybFByZXZpZXdVc2VyQWdlbnQgPz8gdW5kZWZpbmVkLFxuXHRcdFx0b3BlcmF0aW9uVGltZW91dDogbWV0YS51cmxQcmV2aWV3VGltZW91dCxcblx0XHRcdGNvbnRlbnRMZW5ndGhMaW1pdDogbWV0YS51cmxQcmV2aWV3TWF4aW11bUNvbnRlbnRMZW5ndGgsXG5cdFx0XHRjb250ZW50TGVuZ3RoUmVxdWlyZWQ6IG1ldGEudXJsUHJldmlld1JlcXVpcmVDb250ZW50TGVuZ3RoLFxuXHRcdH0pO1xuXG5cdFx0cmV0dXJuIHRoaXMuaHR0cFJlcXVlc3RTZXJ2aWNlLmdldEpzb248U3VtbWFseVJlc3VsdD4oYCR7cHJveHl9PyR7cXVlcnlTdHJ9YCwgJ2FwcGxpY2F0aW9uL2pzb24sICovKicsIHVuZGVmaW5lZCwgdHJ1ZSk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJJbmplY3QiLCJJbmplY3RhYmxlIiwiREkiLCJIdHRwUmVxdWVzdFNlcnZpY2UiLCJxdWVyeSIsIkxvZ2dlclNlcnZpY2UiLCJiaW5kVGhpcyIsIkFwaUVycm9yIiwiTWlNZXRhIiwiVXJsUHJldmlld1NlcnZpY2UiLCJsb2dnZXIiLCJjb25maWciLCJtZXRhIiwiaHR0cFJlcXVlc3RTZXJ2aWNlIiwibG9nZ2VyU2VydmljZSIsImdldExvZ2dlciIsIndyYXAiLCJ1cmwiLCJtZWRpYVByb3h5IiwicHJldmlldyIsImhhbmRsZSIsInJlcXVlc3QiLCJyZXBseSIsImNvZGUiLCJsYW5nIiwiQXJyYXkiLCJpc0FycmF5IiwidXJsUHJldmlld0VuYWJsZWQiLCJlcnJvciIsIm1lc3NhZ2UiLCJpZCIsImluZm8iLCJ1cmxQcmV2aWV3U3VtbWFyeVByb3h5VXJsIiwic3VtbWFyeSIsImZldGNoU3VtbWFyeUZyb21Qcm94eSIsImZldGNoU3VtbWFyeSIsInN1Y2MiLCJ0aXRsZSIsInN0YXJ0c1dpdGgiLCJFcnJvciIsInBsYXllciIsImljb24iLCJ0aHVtYm5haWwiLCJoZWFkZXIiLCJlcnIiLCJ3YXJuIiwiYWdlbnQiLCJwcm94eSIsImh0dHAiLCJodHRwQWdlbnQiLCJodHRwcyIsImh0dHBzQWdlbnQiLCJ1bmRlZmluZWQiLCJzdW1tYWx5IiwiZm9sbG93UmVkaXJlY3RzIiwidXJsUHJldmlld0FsbG93UmVkaXJlY3QiLCJ1c2VyQWdlbnQiLCJ1cmxQcmV2aWV3VXNlckFnZW50Iiwib3BlcmF0aW9uVGltZW91dCIsInVybFByZXZpZXdUaW1lb3V0IiwiY29udGVudExlbmd0aExpbWl0IiwidXJsUHJldmlld01heGltdW1Db250ZW50TGVuZ3RoIiwiY29udGVudExlbmd0aFJlcXVpcmVkIiwidXJsUHJldmlld1JlcXVpcmVDb250ZW50TGVuZ3RoIiwicXVlcnlTdHIiLCJnZXRKc29uIl0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLE1BQU0sRUFBRUMsVUFBVSxRQUFRLGlCQUFpQjtBQUVwRCxTQUFTQyxFQUFFLFFBQVEsc0JBQWtCO0FBRXJDLFNBQVNDLGtCQUFrQixRQUFRLG1DQUErQjtBQUVsRSxTQUFTQyxLQUFLLFFBQVEsNEJBQXdCO0FBQzlDLFNBQVNDLGFBQWEsUUFBUSw4QkFBMEI7QUFDeEQsU0FBU0MsUUFBUSxRQUFRLHNCQUFrQjtBQUMzQyxTQUFTQyxRQUFRLFFBQVEsa0JBQXdCO0FBQ2pELFNBQVNDLE1BQU0sUUFBUSx1QkFBbUI7QUFJMUMsT0FBTyxNQUFNQzs7Ozs7SUFDSkMsT0FBZTtJQUV2QixZQUNDLEFBQ1FDLE1BQWMsRUFFdEIsQUFDUUMsSUFBWSxFQUVwQixBQUFRQyxrQkFBc0MsRUFDOUMsQUFBUUMsYUFBNEIsQ0FDbkM7YUFQT0gsU0FBQUE7YUFHQUMsT0FBQUE7YUFFQUMscUJBQUFBO2FBQ0FDLGdCQUFBQTtRQUVSLElBQUksQ0FBQ0osTUFBTSxHQUFHLElBQUksQ0FBQ0ksYUFBYSxDQUFDQyxTQUFTLENBQUM7SUFDNUM7SUFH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