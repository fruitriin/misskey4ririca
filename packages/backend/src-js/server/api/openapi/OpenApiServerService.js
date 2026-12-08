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
 */ import { fileURLToPath } from "node:url";
import { Inject, Injectable } from "@nestjs/common";
import { DI } from "../../../di-symbols.js";
import { bindThis } from "../../../decorators.js";
import { genOpenapiSpec } from "./gen-spec.js";
const staticAssets = fileURLToPath(new URL('../../../../assets/', import.meta.url));
export class OpenApiServerService {
    config;
    constructor(config){
        this.config = config;
    }
    createServer(fastify, _options, done) {
        fastify.get('/api-doc', async (_request, reply)=>{
            reply.header('Cache-Control', 'public, max-age=86400');
            return await reply.sendFile('/api-doc.html', staticAssets);
        });
        fastify.get('/api.json', (_request, reply)=>{
            reply.header('Cache-Control', 'public, max-age=600');
            reply.send(genOpenapiSpec(this.config));
        });
        done();
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof FastifyInstance === "undefined" ? Object : FastifyInstance,
        typeof FastifyPluginOptions === "undefined" ? Object : FastifyPluginOptions,
        Function
    ]),
    _ts_metadata("design:returntype", void 0)
], OpenApiServerService.prototype, "createServer", null);
OpenApiServerService = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.config)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof Config === "undefined" ? Object : Config
    ])
], OpenApiServerService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL29wZW5hcGkvT3BlbkFwaVNlcnZlclNlcnZpY2UudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IGZpbGVVUkxUb1BhdGggfSBmcm9tICdub2RlOnVybCc7XG5pbXBvcnQgeyBJbmplY3QsIEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgdHlwZSB7IENvbmZpZyB9IGZyb20gJ0AvY29uZmlnLmpzJztcbmltcG9ydCB7IERJIH0gZnJvbSAnQC9kaS1zeW1ib2xzLmpzJztcbmltcG9ydCB7IGJpbmRUaGlzIH0gZnJvbSAnQC9kZWNvcmF0b3JzLmpzJztcbmltcG9ydCB7IGdlbk9wZW5hcGlTcGVjIH0gZnJvbSAnLi9nZW4tc3BlYy5qcyc7XG5pbXBvcnQgdHlwZSB7IEZhc3RpZnlJbnN0YW5jZSwgRmFzdGlmeVBsdWdpbk9wdGlvbnMgfSBmcm9tICdmYXN0aWZ5JztcblxuY29uc3Qgc3RhdGljQXNzZXRzID0gZmlsZVVSTFRvUGF0aChuZXcgVVJMKCcuLi8uLi8uLi8uLi9hc3NldHMvJywgaW1wb3J0Lm1ldGEudXJsKSk7XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBjbGFzcyBPcGVuQXBpU2VydmVyU2VydmljZSB7XG5cdGNvbnN0cnVjdG9yKFxuXHRcdEBJbmplY3QoREkuY29uZmlnKVxuXHRcdHByaXZhdGUgY29uZmlnOiBDb25maWcsXG5cdCkge1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBjcmVhdGVTZXJ2ZXIoZmFzdGlmeTogRmFzdGlmeUluc3RhbmNlLCBfb3B0aW9uczogRmFzdGlmeVBsdWdpbk9wdGlvbnMsIGRvbmU6IChlcnI/OiBFcnJvcikgPT4gdm9pZCkge1xuXHRcdGZhc3RpZnkuZ2V0KCcvYXBpLWRvYycsIGFzeW5jIChfcmVxdWVzdCwgcmVwbHkpID0+IHtcblx0XHRcdHJlcGx5LmhlYWRlcignQ2FjaGUtQ29udHJvbCcsICdwdWJsaWMsIG1heC1hZ2U9ODY0MDAnKTtcblx0XHRcdHJldHVybiBhd2FpdCByZXBseS5zZW5kRmlsZSgnL2FwaS1kb2MuaHRtbCcsIHN0YXRpY0Fzc2V0cyk7XG5cdFx0fSk7XG5cdFx0ZmFzdGlmeS5nZXQoJy9hcGkuanNvbicsIChfcmVxdWVzdCwgcmVwbHkpID0+IHtcblx0XHRcdHJlcGx5LmhlYWRlcignQ2FjaGUtQ29udHJvbCcsICdwdWJsaWMsIG1heC1hZ2U9NjAwJyk7XG5cdFx0XHRyZXBseS5zZW5kKGdlbk9wZW5hcGlTcGVjKHRoaXMuY29uZmlnKSk7XG5cdFx0fSk7XG5cdFx0ZG9uZSgpO1xuXHR9XG59XG4iXSwibmFtZXMiOlsiZmlsZVVSTFRvUGF0aCIsIkluamVjdCIsIkluamVjdGFibGUiLCJESSIsImJpbmRUaGlzIiwiZ2VuT3BlbmFwaVNwZWMiLCJzdGF0aWNBc3NldHMiLCJVUkwiLCJ1cmwiLCJPcGVuQXBpU2VydmVyU2VydmljZSIsImNvbmZpZyIsImNyZWF0ZVNlcnZlciIsImZhc3RpZnkiLCJfb3B0aW9ucyIsImRvbmUiLCJnZXQiLCJfcmVxdWVzdCIsInJlcGx5IiwiaGVhZGVyIiwic2VuZEZpbGUiLCJzZW5kIl0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLGFBQWEsUUFBUSxXQUFXO0FBQ3pDLFNBQVNDLE1BQU0sRUFBRUMsVUFBVSxRQUFRLGlCQUFpQjtBQUVwRCxTQUFTQyxFQUFFLFFBQVEseUJBQWtCO0FBQ3JDLFNBQVNDLFFBQVEsUUFBUSx5QkFBa0I7QUFDM0MsU0FBU0MsY0FBYyxRQUFRLGdCQUFnQjtBQUcvQyxNQUFNQyxlQUFlTixjQUFjLElBQUlPLElBQUksdUJBQXVCLFlBQVlDLEdBQUc7QUFHakYsT0FBTyxNQUFNQzs7SUFDWixZQUNDLEFBQ1FDLE1BQWMsQ0FDckI7YUFET0EsU0FBQUE7SUFFVDtJQUdPQyxhQUFhQyxPQUF3QixFQUFFQyxRQUE4QixFQUFFQyxJQUEyQixFQUFFO1FBQzFHRixRQUFRRyxHQUFHLENBQUMsWUFBWSxPQUFPQyxVQUFVQztZQUN4Q0EsTUFBTUMsTUFBTSxDQUFDLGlCQUFpQjtZQUM5QixPQUFPLE1BQU1ELE1BQU1FLFFBQVEsQ0FBQyxpQkFBaUJiO1FBQzlDO1FBQ0FNLFFBQVFHLEdBQUcsQ0FBQyxhQUFhLENBQUNDLFVBQVVDO1lBQ25DQSxNQUFNQyxNQUFNLENBQUMsaUJBQWlCO1lBQzlCRCxNQUFNRyxJQUFJLENBQUNmLGVBQWUsSUFBSSxDQUFDSyxNQUFNO1FBQ3RDO1FBQ0FJO0lBQ0Q7QUFDRDs7Ozs7Ozs7Ozs7OzsyQkFqQmFKIn0=