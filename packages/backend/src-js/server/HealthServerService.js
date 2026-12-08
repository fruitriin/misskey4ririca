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
import { DataSource } from "typeorm";
import { bindThis } from "../decorators.js";
import { DI } from "../di-symbols.js";
import { readyRef } from "../boot/ready.js";
export class HealthServerService {
    redis;
    redisForPub;
    redisForSub;
    redisForTimelines;
    redisForReactions;
    db;
    meilisearch;
    constructor(redis, redisForPub, redisForSub, redisForTimelines, redisForReactions, db, meilisearch){
        this.redis = redis;
        this.redisForPub = redisForPub;
        this.redisForSub = redisForSub;
        this.redisForTimelines = redisForTimelines;
        this.redisForReactions = redisForReactions;
        this.db = db;
        this.meilisearch = meilisearch;
    }
    createServer(fastify, options, done) {
        fastify.get('/', async (request, reply)=>{
            reply.code(await Promise.all([
                new Promise((resolve, reject)=>readyRef.value ? resolve() : reject()),
                this.redis.ping(),
                this.redisForPub.ping(),
                this.redisForSub.ping(),
                this.redisForTimelines.ping(),
                this.redisForReactions.ping(),
                this.db.query('SELECT 1'),
                ...this.meilisearch ? [
                    this.meilisearch.health()
                ] : []
            ]).then(()=>200, ()=>503));
            reply.header('Cache-Control', 'no-store');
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
], HealthServerService.prototype, "createServer", null);
HealthServerService = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.redis)),
    _ts_param(1, Inject(DI.redisForPub)),
    _ts_param(2, Inject(DI.redisForSub)),
    _ts_param(3, Inject(DI.redisForTimelines)),
    _ts_param(4, Inject(DI.redisForReactions)),
    _ts_param(5, Inject(DI.db)),
    _ts_param(6, Inject(DI.meilisearch)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof Redis === "undefined" || typeof Redis.Redis === "undefined" ? Object : Redis.Redis,
        typeof Redis === "undefined" || typeof Redis.Redis === "undefined" ? Object : Redis.Redis,
        typeof Redis === "undefined" || typeof Redis.Redis === "undefined" ? Object : Redis.Redis,
        typeof Redis === "undefined" || typeof Redis.Redis === "undefined" ? Object : Redis.Redis,
        typeof Redis === "undefined" || typeof Redis.Redis === "undefined" ? Object : Redis.Redis,
        typeof DataSource === "undefined" ? Object : DataSource,
        Object
    ])
], HealthServerService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9zZXJ2ZXIvSGVhbHRoU2VydmVyU2VydmljZS50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0LCBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0ICogYXMgUmVkaXMgZnJvbSAnaW9yZWRpcyc7XG5pbXBvcnQgeyBEYXRhU291cmNlIH0gZnJvbSAndHlwZW9ybSc7XG5pbXBvcnQgeyBiaW5kVGhpcyB9IGZyb20gJ0AvZGVjb3JhdG9ycy5qcyc7XG5pbXBvcnQgeyBESSB9IGZyb20gJ0AvZGktc3ltYm9scy5qcyc7XG5pbXBvcnQgeyByZWFkeVJlZiB9IGZyb20gJ0AvYm9vdC9yZWFkeS5qcyc7XG5pbXBvcnQgdHlwZSB7IEZhc3RpZnlJbnN0YW5jZSwgRmFzdGlmeVBsdWdpbk9wdGlvbnMgfSBmcm9tICdmYXN0aWZ5JztcbmltcG9ydCB0eXBlIHsgTWVpbGlTZWFyY2ggfSBmcm9tICdtZWlsaXNlYXJjaCc7XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBjbGFzcyBIZWFsdGhTZXJ2ZXJTZXJ2aWNlIHtcblx0Y29uc3RydWN0b3IoXG5cdFx0QEluamVjdChESS5yZWRpcylcblx0XHRwcml2YXRlIHJlZGlzOiBSZWRpcy5SZWRpcyxcblxuXHRcdEBJbmplY3QoREkucmVkaXNGb3JQdWIpXG5cdFx0cHJpdmF0ZSByZWRpc0ZvclB1YjogUmVkaXMuUmVkaXMsXG5cblx0XHRASW5qZWN0KERJLnJlZGlzRm9yU3ViKVxuXHRcdHByaXZhdGUgcmVkaXNGb3JTdWI6IFJlZGlzLlJlZGlzLFxuXG5cdFx0QEluamVjdChESS5yZWRpc0ZvclRpbWVsaW5lcylcblx0XHRwcml2YXRlIHJlZGlzRm9yVGltZWxpbmVzOiBSZWRpcy5SZWRpcyxcblxuXHRcdEBJbmplY3QoREkucmVkaXNGb3JSZWFjdGlvbnMpXG5cdFx0cHJpdmF0ZSByZWRpc0ZvclJlYWN0aW9uczogUmVkaXMuUmVkaXMsXG5cblx0XHRASW5qZWN0KERJLmRiKVxuXHRcdHByaXZhdGUgZGI6IERhdGFTb3VyY2UsXG5cblx0XHRASW5qZWN0KERJLm1laWxpc2VhcmNoKVxuXHRcdHByaXZhdGUgbWVpbGlzZWFyY2g6IE1laWxpU2VhcmNoIHwgbnVsbCxcblx0KSB7fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgY3JlYXRlU2VydmVyKGZhc3RpZnk6IEZhc3RpZnlJbnN0YW5jZSwgb3B0aW9uczogRmFzdGlmeVBsdWdpbk9wdGlvbnMsIGRvbmU6IChlcnI/OiBFcnJvcikgPT4gdm9pZCkge1xuXHRcdGZhc3RpZnkuZ2V0KCcvJywgYXN5bmMgKHJlcXVlc3QsIHJlcGx5KSA9PiB7XG5cdFx0XHRyZXBseS5jb2RlKGF3YWl0IFByb21pc2UuYWxsKFtcblx0XHRcdFx0bmV3IFByb21pc2U8dm9pZD4oKHJlc29sdmUsIHJlamVjdCkgPT4gcmVhZHlSZWYudmFsdWUgPyByZXNvbHZlKCkgOiByZWplY3QoKSksXG5cdFx0XHRcdHRoaXMucmVkaXMucGluZygpLFxuXHRcdFx0XHR0aGlzLnJlZGlzRm9yUHViLnBpbmcoKSxcblx0XHRcdFx0dGhpcy5yZWRpc0ZvclN1Yi5waW5nKCksXG5cdFx0XHRcdHRoaXMucmVkaXNGb3JUaW1lbGluZXMucGluZygpLFxuXHRcdFx0XHR0aGlzLnJlZGlzRm9yUmVhY3Rpb25zLnBpbmcoKSxcblx0XHRcdFx0dGhpcy5kYi5xdWVyeSgnU0VMRUNUIDEnKSxcblx0XHRcdFx0Li4uKHRoaXMubWVpbGlzZWFyY2ggPyBbdGhpcy5tZWlsaXNlYXJjaC5oZWFsdGgoKV0gOiBbXSksXG5cdFx0XHRdKS50aGVuKCgpID0+IDIwMCwgKCkgPT4gNTAzKSk7XG5cdFx0XHRyZXBseS5oZWFkZXIoJ0NhY2hlLUNvbnRyb2wnLCAnbm8tc3RvcmUnKTtcblx0XHR9KTtcblxuXHRcdGRvbmUoKTtcblx0fVxufVxuIl0sIm5hbWVzIjpbIkluamVjdCIsIkluamVjdGFibGUiLCJSZWRpcyIsIkRhdGFTb3VyY2UiLCJiaW5kVGhpcyIsIkRJIiwicmVhZHlSZWYiLCJIZWFsdGhTZXJ2ZXJTZXJ2aWNlIiwicmVkaXMiLCJyZWRpc0ZvclB1YiIsInJlZGlzRm9yU3ViIiwicmVkaXNGb3JUaW1lbGluZXMiLCJyZWRpc0ZvclJlYWN0aW9ucyIsImRiIiwibWVpbGlzZWFyY2giLCJjcmVhdGVTZXJ2ZXIiLCJmYXN0aWZ5Iiwib3B0aW9ucyIsImRvbmUiLCJnZXQiLCJyZXF1ZXN0IiwicmVwbHkiLCJjb2RlIiwiUHJvbWlzZSIsImFsbCIsInJlc29sdmUiLCJyZWplY3QiLCJ2YWx1ZSIsInBpbmciLCJxdWVyeSIsImhlYWx0aCIsInRoZW4iLCJoZWFkZXIiXSwibWFwcGluZ3MiOiI7Ozs7Ozs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBU0EsTUFBTSxFQUFFQyxVQUFVLFFBQVEsaUJBQWlCO0FBQ3BELFlBQVlDLFdBQVcsVUFBVTtBQUNqQyxTQUFTQyxVQUFVLFFBQVEsVUFBVTtBQUNyQyxTQUFTQyxRQUFRLFFBQVEsbUJBQWtCO0FBQzNDLFNBQVNDLEVBQUUsUUFBUSxtQkFBa0I7QUFDckMsU0FBU0MsUUFBUSxRQUFRLG1CQUFrQjtBQUszQyxPQUFPLE1BQU1DOzs7Ozs7OztJQUNaLFlBQ0MsQUFDUUMsS0FBa0IsRUFFMUIsQUFDUUMsV0FBd0IsRUFFaEMsQUFDUUMsV0FBd0IsRUFFaEMsQUFDUUMsaUJBQThCLEVBRXRDLEFBQ1FDLGlCQUE4QixFQUV0QyxBQUNRQyxFQUFjLEVBRXRCLEFBQ1FDLFdBQStCLENBQ3RDO2FBbkJPTixRQUFBQTthQUdBQyxjQUFBQTthQUdBQyxjQUFBQTthQUdBQyxvQkFBQUE7YUFHQUMsb0JBQUFBO2FBR0FDLEtBQUFBO2FBR0FDLGNBQUFBO0lBQ047SUFHSUMsYUFBYUMsT0FBd0IsRUFBRUMsT0FBNkIsRUFBRUMsSUFBMkIsRUFBRTtRQUN6R0YsUUFBUUcsR0FBRyxDQUFDLEtBQUssT0FBT0MsU0FBU0M7WUFDaENBLE1BQU1DLElBQUksQ0FBQyxNQUFNQyxRQUFRQyxHQUFHLENBQUM7Z0JBQzVCLElBQUlELFFBQWMsQ0FBQ0UsU0FBU0MsU0FBV3BCLFNBQVNxQixLQUFLLEdBQUdGLFlBQVlDO2dCQUNwRSxJQUFJLENBQUNsQixLQUFLLENBQUNvQixJQUFJO2dCQUNmLElBQUksQ0FBQ25CLFdBQVcsQ0FBQ21CLElBQUk7Z0JBQ3JCLElBQUksQ0FBQ2xCLFdBQVcsQ0FBQ2tCLElBQUk7Z0JBQ3JCLElBQUksQ0FBQ2pCLGlCQUFpQixDQUFDaUIsSUFBSTtnQkFDM0IsSUFBSSxDQUFDaEIsaUJBQWlCLENBQUNnQixJQUFJO2dCQUMzQixJQUFJLENBQUNmLEVBQUUsQ0FBQ2dCLEtBQUssQ0FBQzttQkFDVixJQUFJLENBQUNmLFdBQVcsR0FBRztvQkFBQyxJQUFJLENBQUNBLFdBQVcsQ0FBQ2dCLE1BQU07aUJBQUcsR0FBRyxFQUFFO2FBQ3ZELEVBQUVDLElBQUksQ0FBQyxJQUFNLEtBQUssSUFBTTtZQUN6QlYsTUFBTVcsTUFBTSxDQUFDLGlCQUFpQjtRQUMvQjtRQUVBZDtJQUNEO0FBQ0Q7Ozs7Ozs7Ozs7Ozs7MkJBeENhVjsyQkFHQUM7MkJBR0FDOzJCQUdBQzsyQkFHQUM7MkJBR0FDOzJCQUdBQzs7O3FEQWpCVSx1Q0FBQTtxREFHTSx1Q0FBQTtxREFHQSx1Q0FBQTtxREFHTSx1Q0FBQTtxREFHQSx1Q0FBQSJ9