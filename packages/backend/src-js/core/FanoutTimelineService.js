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
import * as Redis from "ioredis";
import { DI } from "../di-symbols.js";
import { bindThis } from "../decorators.js";
import { IdService } from "./IdService.js";
export class FanoutTimelineService {
    redisForTimelines;
    idService;
    constructor(redisForTimelines, idService){
        this.redisForTimelines = redisForTimelines;
        this.idService = idService;
    }
    push(tl, id, maxlen, pipeline) {
        // リモートから遅れて届いた(もしくは後から追加された)投稿日時が古い投稿が追加されるとページネーション時に問題を引き起こすため、
        // 3分以内に投稿されたものでない場合、Redisにある最古のIDより新しい場合のみ追加する
        if (this.idService.parse(id).date.getTime() > Date.now() - 1000 * 60 * 3) {
            pipeline.lpush('list:' + tl, id);
            if (Math.random() < 0.1) {
                pipeline.ltrim('list:' + tl, 0, maxlen - 1);
            }
        } else {
            // 末尾のIDを取得
            this.redisForTimelines.lindex('list:' + tl, -1).then((lastId)=>{
                if (lastId == null || this.idService.parse(id).date.getTime() > this.idService.parse(lastId).date.getTime()) {
                    this.redisForTimelines.lpush('list:' + tl, id);
                } else {
                    Promise.resolve();
                }
            });
        }
    }
    get(name, untilId, sinceId) {
        if (untilId && sinceId) {
            return this.redisForTimelines.lrange('list:' + name, 0, -1).then((ids)=>ids.filter((id)=>id < untilId && id > sinceId).sort((a, b)=>a > b ? -1 : 1));
        } else if (untilId) {
            return this.redisForTimelines.lrange('list:' + name, 0, -1).then((ids)=>ids.filter((id)=>id < untilId).sort((a, b)=>a > b ? -1 : 1));
        } else if (sinceId) {
            return this.redisForTimelines.lrange('list:' + name, 0, -1).then((ids)=>ids.filter((id)=>id > sinceId).sort((a, b)=>a < b ? -1 : 1));
        } else {
            return this.redisForTimelines.lrange('list:' + name, 0, -1).then((ids)=>ids.sort((a, b)=>a > b ? -1 : 1));
        }
    }
    getMulti(name, untilId, sinceId) {
        const pipeline = this.redisForTimelines.pipeline();
        for (const n of name){
            pipeline.lrange('list:' + n, 0, -1);
        }
        return pipeline.exec().then((res)=>{
            if (res == null) return [];
            const tls = res.map((r)=>r[1]);
            return tls.map((ids)=>untilId && sinceId ? ids.filter((id)=>id < untilId && id > sinceId).sort((a, b)=>a > b ? -1 : 1) : untilId ? ids.filter((id)=>id < untilId).sort((a, b)=>a > b ? -1 : 1) : sinceId ? ids.filter((id)=>id > sinceId).sort((a, b)=>a < b ? -1 : 1) : ids.sort((a, b)=>a > b ? -1 : 1));
        });
    }
    purge(name) {
        return this.redisForTimelines.del('list:' + name);
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof FanoutTimelineName === "undefined" ? Object : FanoutTimelineName,
        String,
        Number,
        typeof Redis === "undefined" || typeof Redis.ChainableCommander === "undefined" ? Object : Redis.ChainableCommander
    ]),
    _ts_metadata("design:returntype", void 0)
], FanoutTimelineService.prototype, "push", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof FanoutTimelineName === "undefined" ? Object : FanoutTimelineName,
        Object,
        Object
    ]),
    _ts_metadata("design:returntype", void 0)
], FanoutTimelineService.prototype, "get", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Array,
        Object,
        Object
    ]),
    _ts_metadata("design:returntype", typeof Promise === "undefined" ? Object : Promise)
], FanoutTimelineService.prototype, "getMulti", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof FanoutTimelineName === "undefined" ? Object : FanoutTimelineName
    ]),
    _ts_metadata("design:returntype", void 0)
], FanoutTimelineService.prototype, "purge", null);
FanoutTimelineService = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.redisForTimelines)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof Redis === "undefined" || typeof Redis.Redis === "undefined" ? Object : Redis.Redis,
        typeof IdService === "undefined" ? Object : IdService
    ])
], FanoutTimelineService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9jb3JlL0Zhbm91dFRpbWVsaW5lU2VydmljZS50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0LCBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0ICogYXMgUmVkaXMgZnJvbSAnaW9yZWRpcyc7XG5pbXBvcnQgeyBESSB9IGZyb20gJ0AvZGktc3ltYm9scy5qcyc7XG5pbXBvcnQgeyBiaW5kVGhpcyB9IGZyb20gJ0AvZGVjb3JhdG9ycy5qcyc7XG5pbXBvcnQgeyBJZFNlcnZpY2UgfSBmcm9tICdAL2NvcmUvSWRTZXJ2aWNlLmpzJztcblxuZXhwb3J0IHR5cGUgRmFub3V0VGltZWxpbmVOYW1lID0gKFxuXHQvLyBob21lIHRpbWVsaW5lXG5cdHwgYGhvbWVUaW1lbGluZToke3N0cmluZ31gXG5cdHwgYGhvbWVUaW1lbGluZVdpdGhGaWxlczoke3N0cmluZ31gIC8vIG9ubHkgbm90ZXMgd2l0aCBmaWxlcyBhcmUgaW5jbHVkZWRcblx0Ly8gbG9jYWwgdGltZWxpbmVcblx0fCBgbG9jYWxUaW1lbGluZWAgLy8gcmVwbGllcyBhcmUgbm90IGluY2x1ZGVkXG5cdHwgYGxvY2FsVGltZWxpbmVXaXRoRmlsZXNgIC8vIG9ubHkgbm9uLXJlcGx5IG5vdGVzIHdpdGggZmlsZXMgYXJlIGluY2x1ZGVkXG5cdHwgYGxvY2FsVGltZWxpbmVXaXRoUmVwbGllc2AgLy8gb25seSByZXBsaWVzIGFyZSBpbmNsdWRlZFxuXHR8IGBsb2NhbFRpbWVsaW5lV2l0aFJlcGx5VG86JHtzdHJpbmd9YCAvLyBPbmx5IHJlcGxpZXMgdG8gc3BlY2lmaWMgbG9jYWwgdXNlciBhcmUgaW5jbHVkZWQuIFBhcmFtZXRlciBpcyByZXBseSB1c2VyIGlkLlxuXG5cdC8vIGFudGVubmFcblx0fCBgYW50ZW5uYVRpbWVsaW5lOiR7c3RyaW5nfWBcblxuXHQvLyB1c2VyIHRpbWVsaW5lXG5cdHwgYHVzZXJUaW1lbGluZToke3N0cmluZ31gIC8vIHJlcGxpZXMgYXJlIG5vdCBpbmNsdWRlZFxuXHR8IGB1c2VyVGltZWxpbmVXaXRoRmlsZXM6JHtzdHJpbmd9YCAvLyBvbmx5IG5vbi1yZXBseSBub3RlcyB3aXRoIGZpbGVzIGFyZSBpbmNsdWRlZFxuXHR8IGB1c2VyVGltZWxpbmVXaXRoUmVwbGllczoke3N0cmluZ31gIC8vIG9ubHkgcmVwbGllcyBhcmUgaW5jbHVkZWRcblx0fCBgdXNlclRpbWVsaW5lV2l0aENoYW5uZWw6JHtzdHJpbmd9YCAvLyBvbmx5IGNoYW5uZWwgbm90ZXMgYXJlIGluY2x1ZGVkLCByZXBsaWVzIGFyZSBpbmNsdWRlZFxuXG5cdC8vIHVzZXIgbGlzdCB0aW1lbGluZXNcblx0fCBgdXNlckxpc3RUaW1lbGluZToke3N0cmluZ31gXG5cdHwgYHVzZXJMaXN0VGltZWxpbmVXaXRoRmlsZXM6JHtzdHJpbmd9YCAvLyBvbmx5IG5vdGVzIHdpdGggZmlsZXMgYXJlIGluY2x1ZGVkXG5cblx0Ly8gY2hhbm5lbCB0aW1lbGluZXNcblx0fCBgY2hhbm5lbFRpbWVsaW5lOiR7c3RyaW5nfWAgLy8gcmVwbGllcyBhcmUgaW5jbHVkZWRcblxuXHQvLyByb2xlIHRpbWVsaW5lc1xuXHR8IGByb2xlVGltZWxpbmU6JHtzdHJpbmd9YCAvLyBhbnkgbm90ZXMgYXJlIGluY2x1ZGVkXG4pO1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgY2xhc3MgRmFub3V0VGltZWxpbmVTZXJ2aWNlIHtcblx0Y29uc3RydWN0b3IoXG5cdFx0QEluamVjdChESS5yZWRpc0ZvclRpbWVsaW5lcylcblx0XHRwcml2YXRlIHJlZGlzRm9yVGltZWxpbmVzOiBSZWRpcy5SZWRpcyxcblxuXHRcdHByaXZhdGUgaWRTZXJ2aWNlOiBJZFNlcnZpY2UsXG5cdCkge1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBwdXNoKHRsOiBGYW5vdXRUaW1lbGluZU5hbWUsIGlkOiBzdHJpbmcsIG1heGxlbjogbnVtYmVyLCBwaXBlbGluZTogUmVkaXMuQ2hhaW5hYmxlQ29tbWFuZGVyKSB7XG5cdFx0Ly8g44Oq44Oi44O844OI44GL44KJ6YGF44KM44Gm5bGK44GE44GfKOOCguOBl+OBj+OBr+W+jOOBi+OCiei/veWKoOOBleOCjOOBnynmipXnqL/ml6XmmYLjgYzlj6TjgYTmipXnqL/jgYzov73liqDjgZXjgozjgovjgajjg5rjg7zjgrjjg43jg7zjgrfjg6fjg7PmmYLjgavllY/poYzjgpLlvJXjgY3otbfjgZPjgZnjgZ/jgoHjgIFcblx0XHQvLyAz5YiG5Lul5YaF44Gr5oqV56i/44GV44KM44Gf44KC44Gu44Gn44Gq44GE5aC05ZCI44CBUmVkaXPjgavjgYLjgovmnIDlj6Tjga5JROOCiOOCiuaWsOOBl+OBhOWgtOWQiOOBruOBv+i/veWKoOOBmeOCi1xuXHRcdGlmICh0aGlzLmlkU2VydmljZS5wYXJzZShpZCkuZGF0ZS5nZXRUaW1lKCkgPiBEYXRlLm5vdygpIC0gMTAwMCAqIDYwICogMykge1xuXHRcdFx0cGlwZWxpbmUubHB1c2goJ2xpc3Q6JyArIHRsLCBpZCk7XG5cdFx0XHRpZiAoTWF0aC5yYW5kb20oKSA8IDAuMSkgeyAvLyAxMCXjga7norrnjofjgafjg4jjg6rjg6Bcblx0XHRcdFx0cGlwZWxpbmUubHRyaW0oJ2xpc3Q6JyArIHRsLCAwLCBtYXhsZW4gLSAxKTtcblx0XHRcdH1cblx0XHR9IGVsc2Uge1xuXHRcdFx0Ly8g5pyr5bC+44GuSUTjgpLlj5blvpdcblx0XHRcdHRoaXMucmVkaXNGb3JUaW1lbGluZXMubGluZGV4KCdsaXN0OicgKyB0bCwgLTEpLnRoZW4obGFzdElkID0+IHtcblx0XHRcdFx0aWYgKGxhc3RJZCA9PSBudWxsIHx8ICh0aGlzLmlkU2VydmljZS5wYXJzZShpZCkuZGF0ZS5nZXRUaW1lKCkgPiB0aGlzLmlkU2VydmljZS5wYXJzZShsYXN0SWQpLmRhdGUuZ2V0VGltZSgpKSkge1xuXHRcdFx0XHRcdHRoaXMucmVkaXNGb3JUaW1lbGluZXMubHB1c2goJ2xpc3Q6JyArIHRsLCBpZCk7XG5cdFx0XHRcdH0gZWxzZSB7XG5cdFx0XHRcdFx0UHJvbWlzZS5yZXNvbHZlKCk7XG5cdFx0XHRcdH1cblx0XHRcdH0pO1xuXHRcdH1cblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgZ2V0KG5hbWU6IEZhbm91dFRpbWVsaW5lTmFtZSwgdW50aWxJZD86IHN0cmluZyB8IG51bGwsIHNpbmNlSWQ/OiBzdHJpbmcgfCBudWxsKSB7XG5cdFx0aWYgKHVudGlsSWQgJiYgc2luY2VJZCkge1xuXHRcdFx0cmV0dXJuIHRoaXMucmVkaXNGb3JUaW1lbGluZXMubHJhbmdlKCdsaXN0OicgKyBuYW1lLCAwLCAtMSlcblx0XHRcdFx0LnRoZW4oaWRzID0+IGlkcy5maWx0ZXIoaWQgPT4gaWQgPCB1bnRpbElkICYmIGlkID4gc2luY2VJZCkuc29ydCgoYSwgYikgPT4gYSA+IGIgPyAtMSA6IDEpKTtcblx0XHR9IGVsc2UgaWYgKHVudGlsSWQpIHtcblx0XHRcdHJldHVybiB0aGlzLnJlZGlzRm9yVGltZWxpbmVzLmxyYW5nZSgnbGlzdDonICsgbmFtZSwgMCwgLTEpXG5cdFx0XHRcdC50aGVuKGlkcyA9PiBpZHMuZmlsdGVyKGlkID0+IGlkIDwgdW50aWxJZCkuc29ydCgoYSwgYikgPT4gYSA+IGIgPyAtMSA6IDEpKTtcblx0XHR9IGVsc2UgaWYgKHNpbmNlSWQpIHtcblx0XHRcdHJldHVybiB0aGlzLnJlZGlzRm9yVGltZWxpbmVzLmxyYW5nZSgnbGlzdDonICsgbmFtZSwgMCwgLTEpXG5cdFx0XHRcdC50aGVuKGlkcyA9PiBpZHMuZmlsdGVyKGlkID0+IGlkID4gc2luY2VJZCkuc29ydCgoYSwgYikgPT4gYSA8IGIgPyAtMSA6IDEpKTtcblx0XHR9IGVsc2Uge1xuXHRcdFx0cmV0dXJuIHRoaXMucmVkaXNGb3JUaW1lbGluZXMubHJhbmdlKCdsaXN0OicgKyBuYW1lLCAwLCAtMSlcblx0XHRcdFx0LnRoZW4oaWRzID0+IGlkcy5zb3J0KChhLCBiKSA9PiBhID4gYiA/IC0xIDogMSkpO1xuXHRcdH1cblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgZ2V0TXVsdGkobmFtZTogRmFub3V0VGltZWxpbmVOYW1lW10sIHVudGlsSWQ/OiBzdHJpbmcgfCBudWxsLCBzaW5jZUlkPzogc3RyaW5nIHwgbnVsbCk6IFByb21pc2U8c3RyaW5nW11bXT4ge1xuXHRcdGNvbnN0IHBpcGVsaW5lID0gdGhpcy5yZWRpc0ZvclRpbWVsaW5lcy5waXBlbGluZSgpO1xuXHRcdGZvciAoY29uc3QgbiBvZiBuYW1lKSB7XG5cdFx0XHRwaXBlbGluZS5scmFuZ2UoJ2xpc3Q6JyArIG4sIDAsIC0xKTtcblx0XHR9XG5cdFx0cmV0dXJuIHBpcGVsaW5lLmV4ZWMoKS50aGVuKHJlcyA9PiB7XG5cdFx0XHRpZiAocmVzID09IG51bGwpIHJldHVybiBbXTtcblx0XHRcdGNvbnN0IHRscyA9IHJlcy5tYXAociA9PiByWzFdIGFzIHN0cmluZ1tdKTtcblx0XHRcdHJldHVybiB0bHMubWFwKGlkcyA9PlxuXHRcdFx0XHQodW50aWxJZCAmJiBzaW5jZUlkKVxuXHRcdFx0XHRcdD8gaWRzLmZpbHRlcihpZCA9PiBpZCA8IHVudGlsSWQgJiYgaWQgPiBzaW5jZUlkKS5zb3J0KChhLCBiKSA9PiBhID4gYiA/IC0xIDogMSlcblx0XHRcdFx0XHQ6IHVudGlsSWRcblx0XHRcdFx0XHRcdD8gaWRzLmZpbHRlcihpZCA9PiBpZCA8IHVudGlsSWQpLnNvcnQoKGEsIGIpID0+IGEgPiBiID8gLTEgOiAxKVxuXHRcdFx0XHRcdFx0OiBzaW5jZUlkXG5cdFx0XHRcdFx0XHRcdD8gaWRzLmZpbHRlcihpZCA9PiBpZCA+IHNpbmNlSWQpLnNvcnQoKGEsIGIpID0+IGEgPCBiID8gLTEgOiAxKVxuXHRcdFx0XHRcdFx0XHQ6IGlkcy5zb3J0KChhLCBiKSA9PiBhID4gYiA/IC0xIDogMSksXG5cdFx0XHQpO1xuXHRcdH0pO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBwdXJnZShuYW1lOiBGYW5vdXRUaW1lbGluZU5hbWUpIHtcblx0XHRyZXR1cm4gdGhpcy5yZWRpc0ZvclRpbWVsaW5lcy5kZWwoJ2xpc3Q6JyArIG5hbWUpO1xuXHR9XG59XG4iXSwibmFtZXMiOlsiSW5qZWN0IiwiSW5qZWN0YWJsZSIsIlJlZGlzIiwiREkiLCJiaW5kVGhpcyIsIklkU2VydmljZSIsIkZhbm91dFRpbWVsaW5lU2VydmljZSIsInJlZGlzRm9yVGltZWxpbmVzIiwiaWRTZXJ2aWNlIiwicHVzaCIsInRsIiwiaWQiLCJtYXhsZW4iLCJwaXBlbGluZSIsInBhcnNlIiwiZGF0ZSIsImdldFRpbWUiLCJEYXRlIiwibm93IiwibHB1c2giLCJNYXRoIiwicmFuZG9tIiwibHRyaW0iLCJsaW5kZXgiLCJ0aGVuIiwibGFzdElkIiwiUHJvbWlzZSIsInJlc29sdmUiLCJnZXQiLCJuYW1lIiwidW50aWxJZCIsInNpbmNlSWQiLCJscmFuZ2UiLCJpZHMiLCJmaWx0ZXIiLCJzb3J0IiwiYSIsImIiLCJnZXRNdWx0aSIsIm4iLCJleGVjIiwicmVzIiwidGxzIiwibWFwIiwiciIsInB1cmdlIiwiZGVsIl0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLE1BQU0sRUFBRUMsVUFBVSxRQUFRLGlCQUFpQjtBQUNwRCxZQUFZQyxXQUFXLFVBQVU7QUFDakMsU0FBU0MsRUFBRSxRQUFRLG1CQUFrQjtBQUNyQyxTQUFTQyxRQUFRLFFBQVEsbUJBQWtCO0FBQzNDLFNBQVNDLFNBQVMsUUFBUSxpQkFBc0I7QUFpQ2hELE9BQU8sTUFBTUM7OztJQUNaLFlBQ0MsQUFDUUMsaUJBQThCLEVBRXRDLEFBQVFDLFNBQW9CLENBQzNCO2FBSE9ELG9CQUFBQTthQUVBQyxZQUFBQTtJQUVUO0lBR09DLEtBQUtDLEVBQXNCLEVBQUVDLEVBQVUsRUFBRUMsTUFBYyxFQUFFQyxRQUFrQyxFQUFFO1FBQ25HLGtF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