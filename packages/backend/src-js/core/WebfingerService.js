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
 */ import { URL } from "node:url";
import { Injectable } from "@nestjs/common";
import { query as urlQuery } from "../misc/prelude/url.js";
import { HttpRequestService } from "./HttpRequestService.js";
import { bindThis } from "../decorators.js";
const urlRegex = /^https?:\/\//;
const mRegex = /^([^@]+)@(.*)/;
export class WebfingerService {
    httpRequestService;
    constructor(httpRequestService){
        this.httpRequestService = httpRequestService;
    }
    async webfinger(query) {
        const url = this.genUrl(query);
        return await this.httpRequestService.getJson(url, 'application/jrd+json, application/json');
    }
    genUrl(query) {
        if (query.match(urlRegex)) {
            const u = new URL(query);
            return `${u.protocol}//${u.hostname}/.well-known/webfinger?` + urlQuery({
                resource: query
            });
        }
        const m = query.match(mRegex);
        if (m) {
            const hostname = m[2];
            const useHttp = process.env.MISSKEY_WEBFINGER_USE_HTTP && process.env.MISSKEY_WEBFINGER_USE_HTTP.toLowerCase() === 'true';
            return `http${useHttp ? '' : 's'}://${hostname}/.well-known/webfinger?${urlQuery({
                resource: `acct:${query}`
            })}`;
        }
        throw new Error(`Invalid query (${query})`);
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        String
    ]),
    _ts_metadata("design:returntype", Promise)
], WebfingerService.prototype, "webfinger", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        String
    ]),
    _ts_metadata("design:returntype", String)
], WebfingerService.prototype, "genUrl", null);
WebfingerService = _ts_decorate([
    Injectable(),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof HttpRequestService === "undefined" ? Object : HttpRequestService
    ])
], WebfingerService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9jb3JlL1dlYmZpbmdlclNlcnZpY2UudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IFVSTCB9IGZyb20gJ25vZGU6dXJsJztcbmltcG9ydCB7IEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgeyBxdWVyeSBhcyB1cmxRdWVyeSB9IGZyb20gJ0AvbWlzYy9wcmVsdWRlL3VybC5qcyc7XG5pbXBvcnQgeyBIdHRwUmVxdWVzdFNlcnZpY2UgfSBmcm9tICdAL2NvcmUvSHR0cFJlcXVlc3RTZXJ2aWNlLmpzJztcbmltcG9ydCB7IGJpbmRUaGlzIH0gZnJvbSAnQC9kZWNvcmF0b3JzLmpzJztcblxuZXhwb3J0IHR5cGUgSUxpbmsgPSB7XG5cdGhyZWY6IHN0cmluZztcblx0cmVsPzogc3RyaW5nO1xufTtcblxuZXhwb3J0IHR5cGUgSVdlYkZpbmdlciA9IHtcblx0bGlua3M6IElMaW5rW107XG5cdHN1YmplY3Q6IHN0cmluZztcbn07XG5cbmNvbnN0IHVybFJlZ2V4ID0gL15odHRwcz86XFwvXFwvLztcbmNvbnN0IG1SZWdleCA9IC9eKFteQF0rKUAoLiopLztcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGNsYXNzIFdlYmZpbmdlclNlcnZpY2Uge1xuXHRjb25zdHJ1Y3Rvcihcblx0XHRwcml2YXRlIGh0dHBSZXF1ZXN0U2VydmljZTogSHR0cFJlcXVlc3RTZXJ2aWNlLFxuXHQpIHtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgd2ViZmluZ2VyKHF1ZXJ5OiBzdHJpbmcpOiBQcm9taXNlPElXZWJGaW5nZXI+IHtcblx0XHRjb25zdCB1cmwgPSB0aGlzLmdlblVybChxdWVyeSk7XG5cblx0XHRyZXR1cm4gYXdhaXQgdGhpcy5odHRwUmVxdWVzdFNlcnZpY2UuZ2V0SnNvbjxJV2ViRmluZ2VyPih1cmwsICdhcHBsaWNhdGlvbi9qcmQranNvbiwgYXBwbGljYXRpb24vanNvbicpO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHByaXZhdGUgZ2VuVXJsKHF1ZXJ5OiBzdHJpbmcpOiBzdHJpbmcge1xuXHRcdGlmIChxdWVyeS5tYXRjaCh1cmxSZWdleCkpIHtcblx0XHRcdGNvbnN0IHUgPSBuZXcgVVJMKHF1ZXJ5KTtcblx0XHRcdHJldHVybiBgJHt1LnByb3RvY29sfS8vJHt1Lmhvc3RuYW1lfS8ud2VsbC1rbm93bi93ZWJmaW5nZXI/YCArIHVybFF1ZXJ5KHsgcmVzb3VyY2U6IHF1ZXJ5IH0pO1xuXHRcdH1cblxuXHRcdGNvbnN0IG0gPSBxdWVyeS5tYXRjaChtUmVnZXgpO1xuXHRcdGlmIChtKSB7XG5cdFx0XHRjb25zdCBob3N0bmFtZSA9IG1bMl07XG5cdFx0XHRjb25zdCB1c2VIdHRwID0gcHJvY2Vzcy5lbnYuTUlTU0tFWV9XRUJGSU5HRVJfVVNFX0hUVFAgJiYgcHJvY2Vzcy5lbnYuTUlTU0tFWV9XRUJGSU5HRVJfVVNFX0hUVFAudG9Mb3dlckNhc2UoKSA9PT0gJ3RydWUnO1xuXHRcdFx0cmV0dXJuIGBodHRwJHt1c2VIdHRwID8gJycgOiAncyd9Oi8vJHtob3N0bmFtZX0vLndlbGwta25vd24vd2ViZmluZ2VyPyR7dXJsUXVlcnkoeyByZXNvdXJjZTogYGFjY3Q6JHtxdWVyeX1gIH0pfWA7XG5cdFx0fVxuXG5cdFx0dGhyb3cgbmV3IEVycm9yKGBJbnZhbGlkIHF1ZXJ5ICgke3F1ZXJ5fSlgKTtcblx0fVxufVxuIl0sIm5hbWVzIjpbIlVSTCIsIkluamVjdGFibGUiLCJxdWVyeSIsInVybFF1ZXJ5IiwiSHR0cFJlcXVlc3RTZXJ2aWNlIiwiYmluZFRoaXMiLCJ1cmxSZWdleCIsIm1SZWdleCIsIldlYmZpbmdlclNlcnZpY2UiLCJodHRwUmVxdWVzdFNlcnZpY2UiLCJ3ZWJmaW5nZXIiLCJ1cmwiLCJnZW5VcmwiLCJnZXRKc29uIiwibWF0Y2giLCJ1IiwicHJvdG9jb2wiLCJob3N0bmFtZSIsInJlc291cmNlIiwibSIsInVzZUh0dHAiLCJwcm9jZXNzIiwiZW52IiwiTUlTU0tFWV9XRUJGSU5HRVJfVVNFX0hUVFAiLCJ0b0xvd2VyQ2FzZSIsIkVycm9yIl0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxHQUFHLFFBQVEsV0FBVztBQUMvQixTQUFTQyxVQUFVLFFBQVEsaUJBQWlCO0FBQzVDLFNBQVNDLFNBQVNDLFFBQVEsUUFBUSx5QkFBd0I7QUFDMUQsU0FBU0Msa0JBQWtCLFFBQVEsMEJBQStCO0FBQ2xFLFNBQVNDLFFBQVEsUUFBUSxtQkFBa0I7QUFZM0MsTUFBTUMsV0FBVztBQUNqQixNQUFNQyxTQUFTO0FBR2YsT0FBTyxNQUFNQzs7SUFDWixZQUNDLEFBQVFDLGtCQUFzQyxDQUM3QzthQURPQSxxQkFBQUE7SUFFVDtJQUVBLE1BQ2FDLFVBQVVSLEtBQWEsRUFBdUI7UUFDMUQsTUFBTVMsTUFBTSxJQUFJLENBQUNDLE1BQU0sQ0FBQ1Y7UUFFeEIsT0FBTyxNQUFNLElBQUksQ0FBQ08sa0JBQWtCLENBQUNJLE9BQU8sQ0FBYUYsS0FBSztJQUMvRDtJQUdRQyxPQUFPVixLQUFhLEVBQVU7UUFDckMsSUFBSUEsTUFBTVksS0FBSyxDQUFDUixXQUFXO1lBQzFCLE1BQU1TLElBQUksSUFBSWYsSUFBSUU7WUFDbEIsT0FBTyxHQUFHYSxFQUFFQyxRQUFRLENBQUMsRUFBRSxFQUFFRCxFQUFFRSxRQUFRLENBQUMsdUJBQXVCLENBQUMsR0FBR2QsU0FBUztnQkFBRWUsVUFBVWhCO1lBQU07UUFDM0Y7UUFFQSxNQUFNaUIsSUFBSWpCLE1BQU1ZLEtBQUssQ0FBQ1A7UUFDdEIsSUFBSVksR0FBRztZQUNOLE1BQU1GLFdBQVdFLENBQUMsQ0FBQyxFQUFFO1lBQ3JCLE1BQU1DLFVBQVVDLFFBQVFDLEdBQUcsQ0FBQ0MsMEJBQTBCLElBQUlGLFFBQVFDLEdBQUcsQ0FBQ0MsMEJBQTBCLENBQUNDLFdBQVcsT0FBTztZQUNuSCxPQUFPLENBQUMsSUFBSSxFQUFFSixVQUFVLEtBQUssSUFBSSxHQUFHLEVBQUVILFNBQVMsdUJBQXVCLEVBQUVkLFNBQVM7Z0JBQUVlLFVBQVUsQ0FBQyxLQUFLLEVBQUVoQixPQUFPO1lBQUMsSUFBSTtRQUNsSDtRQUVBLE1BQU0sSUFBSXVCLE1BQU0sQ0FBQyxlQUFlLEVBQUV2QixNQUFNLENBQUMsQ0FBQztJQUMzQztBQUNEIn0=