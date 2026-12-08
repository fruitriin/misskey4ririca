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
 */ import { Global, Inject, Module } from "@nestjs/common";
import * as Redis from "ioredis";
import { DataSource } from "typeorm";
import { MeiliSearch } from "meilisearch";
import { MiMeta } from "./models/Meta.js";
import { DI } from "./di-symbols.js";
import { loadConfig } from "./config.js";
import { createPostgresDataSource } from "./postgres.js";
import { RepositoryModule } from "./models/RepositoryModule.js";
import { allSettled } from "./misc/promise-tracker.js";
const $config = {
    provide: DI.config,
    useValue: loadConfig()
};
const $db = {
    provide: DI.db,
    useFactory: async (config)=>{
        try {
            const db = createPostgresDataSource(config);
            return await db.initialize();
        } catch (e) {
            console.log(e);
            throw e;
        }
    },
    inject: [
        DI.config
    ]
};
const $meilisearch = {
    provide: DI.meilisearch,
    useFactory: (config)=>{
        if (config.fulltextSearch?.provider === 'meilisearch') {
            if (!config.meilisearch) {
                throw new Error('MeiliSearch is enabled but no configuration is provided');
            }
            return new MeiliSearch({
                host: `${config.meilisearch.ssl ? 'https' : 'http'}://${config.meilisearch.host}:${config.meilisearch.port}`,
                apiKey: config.meilisearch.apiKey
            });
        } else {
            return null;
        }
    },
    inject: [
        DI.config
    ]
};
const $redis = {
    provide: DI.redis,
    useFactory: (config)=>{
        return new Redis.Redis(config.redis);
    },
    inject: [
        DI.config
    ]
};
const $redisForPub = {
    provide: DI.redisForPub,
    useFactory: (config)=>{
        const redis = new Redis.Redis(config.redisForPubsub);
        return redis;
    },
    inject: [
        DI.config
    ]
};
const $redisForSub = {
    provide: DI.redisForSub,
    useFactory: (config)=>{
        const redis = new Redis.Redis(config.redisForPubsub);
        redis.subscribe(config.host);
        return redis;
    },
    inject: [
        DI.config
    ]
};
const $redisForTimelines = {
    provide: DI.redisForTimelines,
    useFactory: (config)=>{
        return new Redis.Redis(config.redisForTimelines);
    },
    inject: [
        DI.config
    ]
};
const $redisForReactions = {
    provide: DI.redisForReactions,
    useFactory: (config)=>{
        return new Redis.Redis(config.redisForReactions);
    },
    inject: [
        DI.config
    ]
};
const $meta = {
    provide: DI.meta,
    useFactory: async (db, redisForSub)=>{
        const meta = await db.transaction(async (transactionalEntityManager)=>{
            // 過去のバグでレコードが複数出来てしまっている可能性があるので新しいIDを優先する
            const metas = await transactionalEntityManager.find(MiMeta, {
                order: {
                    id: 'DESC'
                }
            });
            const meta = metas[0];
            if (meta) {
                return meta;
            } else {
                // metaが空のときfetchMetaが同時に呼ばれるとここが同時に呼ばれてしまうことがあるのでフェイルセーフなupsertを使う
                const saved = await transactionalEntityManager.upsert(MiMeta, {
                    id: 'x'
                }, [
                    'id'
                ]).then((x)=>transactionalEntityManager.findOneByOrFail(MiMeta, x.identifiers[0]));
                return saved;
            }
        });
        async function onMessage(_, data) {
            const obj = JSON.parse(data);
            if (obj.channel === 'internal') {
                const { type, body } = obj.message;
                switch(type){
                    case 'metaUpdated':
                        {
                            for(const key in body.after){
                                meta[key] = body.after[key];
                            }
                            meta.rootUser = null; // joinなカラムは通常取ってこないので
                            break;
                        }
                    default:
                        break;
                }
            }
        }
        redisForSub.on('message', onMessage);
        return meta;
    },
    inject: [
        DI.db,
        DI.redisForSub
    ]
};
export class GlobalModule {
    db;
    redisClient;
    redisForPub;
    redisForSub;
    redisForTimelines;
    redisForReactions;
    constructor(db, redisClient, redisForPub, redisForSub, redisForTimelines, redisForReactions){
        this.db = db;
        this.redisClient = redisClient;
        this.redisForPub = redisForPub;
        this.redisForSub = redisForSub;
        this.redisForTimelines = redisForTimelines;
        this.redisForReactions = redisForReactions;
    }
    async dispose() {
        // Wait for all potential DB queries
        await allSettled();
        // And then disconnect from DB
        await Promise.all([
            this.db.destroy(),
            this.redisClient.disconnect(),
            this.redisForPub.disconnect(),
            this.redisForSub.disconnect(),
            this.redisForTimelines.disconnect(),
            this.redisForReactions.disconnect()
        ]);
    }
    async onApplicationShutdown(signal) {
        await this.dispose();
    }
}
GlobalModule = _ts_decorate([
    Global(),
    Module({
        imports: [
            RepositoryModule
        ],
        providers: [
            $config,
            $db,
            $meta,
            $meilisearch,
            $redis,
            $redisForPub,
            $redisForSub,
            $redisForTimelines,
            $redisForReactions
        ],
        exports: [
            $config,
            $db,
            $meta,
            $meilisearch,
            $redis,
            $redisForPub,
            $redisForSub,
            $redisForTimelines,
            $redisForReactions,
            RepositoryModule
        ]
    }),
    _ts_param(0, Inject(DI.db)),
    _ts_param(1, Inject(DI.redis)),
    _ts_param(2, Inject(DI.redisForPub)),
    _ts_param(3, Inject(DI.redisForSub)),
    _ts_param(4, Inject(DI.redisForTimelines)),
    _ts_param(5, Inject(DI.redisForReactions)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof DataSource === "undefined" ? Object : DataSource,
        typeof Redis === "undefined" || typeof Redis.Redis === "undefined" ? Object : Redis.Redis,
        typeof Redis === "undefined" || typeof Redis.Redis === "undefined" ? Object : Redis.Redis,
        typeof Redis === "undefined" || typeof Redis.Redis === "undefined" ? Object : Redis.Redis,
        typeof Redis === "undefined" || typeof Redis.Redis === "undefined" ? Object : Redis.Redis,
        typeof Redis === "undefined" || typeof Redis.Redis === "undefined" ? Object : Redis.Redis
    ])
], GlobalModule);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uL3NyYy9HbG9iYWxNb2R1bGUudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEdsb2JhbCwgSW5qZWN0LCBNb2R1bGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgKiBhcyBSZWRpcyBmcm9tICdpb3JlZGlzJztcbmltcG9ydCB7IERhdGFTb3VyY2UgfSBmcm9tICd0eXBlb3JtJztcbmltcG9ydCB7IE1laWxpU2VhcmNoIH0gZnJvbSAnbWVpbGlzZWFyY2gnO1xuaW1wb3J0IHsgTWlNZXRhIH0gZnJvbSAnQC9tb2RlbHMvTWV0YS5qcyc7XG5pbXBvcnQgeyBESSB9IGZyb20gJy4vZGktc3ltYm9scy5qcyc7XG5pbXBvcnQgeyBDb25maWcsIGxvYWRDb25maWcgfSBmcm9tICcuL2NvbmZpZy5qcyc7XG5pbXBvcnQgeyBjcmVhdGVQb3N0Z3Jlc0RhdGFTb3VyY2UgfSBmcm9tICcuL3Bvc3RncmVzLmpzJztcbmltcG9ydCB7IFJlcG9zaXRvcnlNb2R1bGUgfSBmcm9tICcuL21vZGVscy9SZXBvc2l0b3J5TW9kdWxlLmpzJztcbmltcG9ydCB7IGFsbFNldHRsZWQgfSBmcm9tICcuL21pc2MvcHJvbWlzZS10cmFja2VyLmpzJztcbmltcG9ydCB7IEdsb2JhbEV2ZW50cyB9IGZyb20gJy4vY29yZS9HbG9iYWxFdmVudFNlcnZpY2UuanMnO1xuaW1wb3J0IHR5cGUgeyBQcm92aWRlciwgT25BcHBsaWNhdGlvblNodXRkb3duIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuXG5jb25zdCAkY29uZmlnOiBQcm92aWRlciA9IHtcblx0cHJvdmlkZTogREkuY29uZmlnLFxuXHR1c2VWYWx1ZTogbG9hZENvbmZpZygpLFxufTtcblxuY29uc3QgJGRiOiBQcm92aWRlciA9IHtcblx0cHJvdmlkZTogREkuZGIsXG5cdHVzZUZhY3Rvcnk6IGFzeW5jIChjb25maWcpID0+IHtcblx0XHR0cnkge1xuXHRcdFx0Y29uc3QgZGIgPSBjcmVhdGVQb3N0Z3Jlc0RhdGFTb3VyY2UoY29uZmlnKTtcblx0XHRcdHJldHVybiBhd2FpdCBkYi5pbml0aWFsaXplKCk7XG5cdFx0fSBjYXRjaCAoZSkge1xuXHRcdFx0Y29uc29sZS5sb2coZSk7XG5cdFx0XHR0aHJvdyBlO1xuXHRcdH1cblx0fSxcblx0aW5qZWN0OiBbREkuY29uZmlnXSxcbn07XG5cbmNvbnN0ICRtZWlsaXNlYXJjaDogUHJvdmlkZXIgPSB7XG5cdHByb3ZpZGU6IERJLm1laWxpc2VhcmNoLFxuXHR1c2VGYWN0b3J5OiAoY29uZmlnOiBDb25maWcpID0+IHtcblx0XHRpZiAoY29uZmlnLmZ1bGx0ZXh0U2VhcmNoPy5wcm92aWRlciA9PT0gJ21laWxpc2VhcmNoJykge1xuXHRcdFx0aWYgKCFjb25maWcubWVpbGlzZWFyY2gpIHtcblx0XHRcdFx0dGhyb3cgbmV3IEVycm9yKCdNZWlsaVNlYXJjaCBpcyBlbmFibGVkIGJ1dCBubyBjb25maWd1cmF0aW9uIGlzIHByb3ZpZGVkJyk7XG5cdFx0XHR9XG5cblx0XHRcdHJldHVybiBuZXcgTWVpbGlTZWFyY2goe1xuXHRcdFx0XHRob3N0OiBgJHtjb25maWcubWVpbGlzZWFyY2guc3NsID8gJ2h0dHBzJyA6ICdodHRwJ306Ly8ke2NvbmZpZy5tZWlsaXNlYXJjaC5ob3N0fToke2NvbmZpZy5tZWlsaXNlYXJjaC5wb3J0fWAsXG5cdFx0XHRcdGFwaUtleTogY29uZmlnLm1laWxpc2VhcmNoLmFwaUtleSxcblx0XHRcdH0pO1xuXHRcdH0gZWxzZSB7XG5cdFx0XHRyZXR1cm4gbnVsbDtcblx0XHR9XG5cdH0sXG5cdGluamVjdDogW0RJLmNvbmZpZ10sXG59O1xuXG5jb25zdCAkcmVkaXM6IFByb3ZpZGVyID0ge1xuXHRwcm92aWRlOiBESS5yZWRpcyxcblx0dXNlRmFjdG9yeTogKGNvbmZpZzogQ29uZmlnKSA9PiB7XG5cdFx0cmV0dXJuIG5ldyBSZWRpcy5SZWRpcyhjb25maWcucmVkaXMpO1xuXHR9LFxuXHRpbmplY3Q6IFtESS5jb25maWddLFxufTtcblxuY29uc3QgJHJlZGlzRm9yUHViOiBQcm92aWRlciA9IHtcblx0cHJvdmlkZTogREkucmVkaXNGb3JQdWIsXG5cdHVzZUZhY3Rvcnk6IChjb25maWc6IENvbmZpZykgPT4ge1xuXHRcdGNvbnN0IHJlZGlzID0gbmV3IFJlZGlzLlJlZGlzKGNvbmZpZy5yZWRpc0ZvclB1YnN1Yik7XG5cdFx0cmV0dXJuIHJlZGlzO1xuXHR9LFxuXHRpbmplY3Q6IFtESS5jb25maWddLFxufTtcblxuY29uc3QgJHJlZGlzRm9yU3ViOiBQcm92aWRlciA9IHtcblx0cHJvdmlkZTogREkucmVkaXNGb3JTdWIsXG5cdHVzZUZhY3Rvcnk6IChjb25maWc6IENvbmZpZykgPT4ge1xuXHRcdGNvbnN0IHJlZGlzID0gbmV3IFJlZGlzLlJlZGlzKGNvbmZpZy5yZWRpc0ZvclB1YnN1Yik7XG5cdFx0cmVkaXMuc3Vic2NyaWJlKGNvbmZpZy5ob3N0KTtcblx0XHRyZXR1cm4gcmVkaXM7XG5cdH0sXG5cdGluamVjdDogW0RJLmNvbmZpZ10sXG59O1xuXG5jb25zdCAkcmVkaXNGb3JUaW1lbGluZXM6IFByb3ZpZGVyID0ge1xuXHRwcm92aWRlOiBESS5yZWRpc0ZvclRpbWVsaW5lcyxcblx0dXNlRmFjdG9yeTogKGNvbmZpZzogQ29uZmlnKSA9PiB7XG5cdFx0cmV0dXJuIG5ldyBSZWRpcy5SZWRpcyhjb25maWcucmVkaXNGb3JUaW1lbGluZXMpO1xuXHR9LFxuXHRpbmplY3Q6IFtESS5jb25maWddLFxufTtcblxuY29uc3QgJHJlZGlzRm9yUmVhY3Rpb25zOiBQcm92aWRlciA9IHtcblx0cHJvdmlkZTogREkucmVkaXNGb3JSZWFjdGlvbnMsXG5cdHVzZUZhY3Rvcnk6IChjb25maWc6IENvbmZpZykgPT4ge1xuXHRcdHJldHVybiBuZXcgUmVkaXMuUmVkaXMoY29uZmlnLnJlZGlzRm9yUmVhY3Rpb25zKTtcblx0fSxcblx0aW5qZWN0OiBbREkuY29uZmlnXSxcbn07XG5cbmNvbnN0ICRtZXRhOiBQcm92aWRlciA9IHtcblx0cHJvdmlkZTogREkubWV0YSxcblx0dXNlRmFjdG9yeTogYXN5bmMgKGRiOiBEYXRhU291cmNlLCByZWRpc0ZvclN1YjogUmVkaXMuUmVkaXMpID0+IHtcblx0XHRjb25zdCBtZXRhID0gYXdhaXQgZGIudHJhbnNhY3Rpb24oYXN5bmMgdHJhbnNhY3Rpb25hbEVudGl0eU1hbmFnZXIgPT4ge1xuXHRcdFx0Ly8g6YGO5Y6744Gu44OQ44Kw44Gn44Os44Kz44O844OJ44GM6KSH5pWw5Ye65p2l44Gm44GX44G+44Gj44Gm44GE44KL5Y+v6IO95oCn44GM44GC44KL44Gu44Gn5paw44GX44GESUTjgpLlhKrlhYjjgZnjgotcblx0XHRcdGNvbnN0IG1ldGFzID0gYXdhaXQgdHJhbnNhY3Rpb25hbEVudGl0eU1hbmFnZXIuZmluZChNaU1ldGEsIHtcblx0XHRcdFx0b3JkZXI6IHtcblx0XHRcdFx0XHRpZDogJ0RFU0MnLFxuXHRcdFx0XHR9LFxuXHRcdFx0fSk7XG5cblx0XHRcdGNvbnN0IG1ldGEgPSBtZXRhc1swXTtcblxuXHRcdFx0aWYgKG1ldGEpIHtcblx0XHRcdFx0cmV0dXJuIG1ldGE7XG5cdFx0XHR9IGVsc2Uge1xuXHRcdFx0XHQvLyBtZXRh44GM56m644Gu44Go44GNZmV0Y2hNZXRh44GM5ZCM5pmC44Gr5ZG844Gw44KM44KL44Go44GT44GT44GM5ZCM5pmC44Gr5ZG844Gw44KM44Gm44GX44G+44GG44GT44Go44GM44GC44KL44Gu44Gn44OV44Kn44Kk44Or44K744O844OV44GqdXBzZXJ044KS5L2/44GGXG5cdFx0XHRcdGNvbnN0IHNhdmVkID0gYXdhaXQgdHJhbnNhY3Rpb25hbEVudGl0eU1hbmFnZXJcblx0XHRcdFx0XHQudXBzZXJ0KFxuXHRcdFx0XHRcdFx0TWlNZXRhLFxuXHRcdFx0XHRcdFx0e1xuXHRcdFx0XHRcdFx0XHRpZDogJ3gnLFxuXHRcdFx0XHRcdFx0fSxcblx0XHRcdFx0XHRcdFsnaWQnXSxcblx0XHRcdFx0XHQpXG5cdFx0XHRcdFx0LnRoZW4oKHgpID0+IHRyYW5zYWN0aW9uYWxFbnRpdHlNYW5hZ2VyLmZpbmRPbmVCeU9yRmFpbChNaU1ldGEsIHguaWRlbnRpZmllcnNbMF0pKTtcblxuXHRcdFx0XHRyZXR1cm4gc2F2ZWQ7XG5cdFx0XHR9XG5cdFx0fSk7XG5cblx0XHRhc3luYyBmdW5jdGlvbiBvbk1lc3NhZ2UoXzogc3RyaW5nLCBkYXRhOiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcblx0XHRcdGNvbnN0IG9iaiA9IEpTT04ucGFyc2UoZGF0YSk7XG5cblx0XHRcdGlmIChvYmouY2hhbm5lbCA9PT0gJ2ludGVybmFsJykge1xuXHRcdFx0XHRjb25zdCB7IHR5cGUsIGJvZHkgfSA9IG9iai5tZXNzYWdlIGFzIEdsb2JhbEV2ZW50c1snaW50ZXJuYWwnXVsncGF5bG9hZCddO1xuXHRcdFx0XHRzd2l0Y2ggKHR5cGUpIHtcblx0XHRcdFx0XHRjYXNlICdtZXRhVXBkYXRlZCc6IHtcblx0XHRcdFx0XHRcdGZvciAoY29uc3Qga2V5IGluIGJvZHkuYWZ0ZXIpIHtcblx0XHRcdFx0XHRcdFx0KG1ldGEgYXMgYW55KVtrZXldID0gKGJvZHkuYWZ0ZXIgYXMgYW55KVtrZXldO1xuXHRcdFx0XHRcdFx0fVxuXHRcdFx0XHRcdFx0bWV0YS5yb290VXNlciA9IG51bGw7IC8vIGpvaW7jgarjgqvjg6njg6Djga/pgJrluLjlj5bjgaPjgabjgZPjgarjgYTjga7jgadcblx0XHRcdFx0XHRcdGJyZWFrO1xuXHRcdFx0XHRcdH1cblx0XHRcdFx0XHRkZWZhdWx0OlxuXHRcdFx0XHRcdFx0YnJlYWs7XG5cdFx0XHRcdH1cblx0XHRcdH1cblx0XHR9XG5cblx0XHRyZWRpc0ZvclN1Yi5vbignbWVzc2FnZScsIG9uTWVzc2FnZSk7XG5cblx0XHRyZXR1cm4gbWV0YTtcblx0fSxcblx0aW5qZWN0OiBbREkuZGIsIERJLnJlZGlzRm9yU3ViXSxcbn07XG5cbkBHbG9iYWwoKVxuQE1vZHVsZSh7XG5cdGltcG9ydHM6IFtSZXBvc2l0b3J5TW9kdWxlXSxcblx0cHJvdmlkZXJzOiBbJGNvbmZpZywgJGRiLCAkbWV0YSwgJG1laWxpc2VhcmNoLCAkcmVkaXMsICRyZWRpc0ZvclB1YiwgJHJlZGlzRm9yU3ViLCAkcmVkaXNGb3JUaW1lbGluZXMsICRyZWRpc0ZvclJlYWN0aW9uc10sXG5cdGV4cG9ydHM6IFskY29uZmlnLCAkZGIsICRtZXRhLCAkbWVpbGlzZWFyY2gsICRyZWRpcywgJHJlZGlzRm9yUHViLCAkcmVkaXNGb3JTdWIsICRyZWRpc0ZvclRpbWVsaW5lcywgJHJlZGlzRm9yUmVhY3Rpb25zLCBSZXBvc2l0b3J5TW9kdWxlXSxcbn0pXG5leHBvcnQgY2xhc3MgR2xvYmFsTW9kdWxlIGltcGxlbWVudHMgT25BcHBsaWNhdGlvblNodXRkb3duIHtcblx0Y29uc3RydWN0b3IoXG5cdFx0QEluamVjdChESS5kYikgcHJpdmF0ZSBkYjogRGF0YVNvdXJjZSxcblx0XHRASW5qZWN0KERJLnJlZGlzKSBwcml2YXRlIHJlZGlzQ2xpZW50OiBSZWRpcy5SZWRpcyxcblx0XHRASW5qZWN0KERJLnJlZGlzRm9yUHViKSBwcml2YXRlIHJlZGlzRm9yUHViOiBSZWRpcy5SZWRpcyxcblx0XHRASW5qZWN0KERJLnJlZGlzRm9yU3ViKSBwcml2YXRlIHJlZGlzRm9yU3ViOiBSZWRpcy5SZWRpcyxcblx0XHRASW5qZWN0KERJLnJlZGlzRm9yVGltZWxpbmVzKSBwcml2YXRlIHJlZGlzRm9yVGltZWxpbmVzOiBSZWRpcy5SZWRpcyxcblx0XHRASW5qZWN0KERJLnJlZGlzRm9yUmVhY3Rpb25zKSBwcml2YXRlIHJlZGlzRm9yUmVhY3Rpb25zOiBSZWRpcy5SZWRpcyxcblx0KSB7IH1cblxuXHRwdWJsaWMgYXN5bmMgZGlzcG9zZSgpOiBQcm9taXNlPHZvaWQ+IHtcblx0XHQvLyBXYWl0IGZvciBhbGwgcG90ZW50aWFsIERCIHF1ZXJpZXNcblx0XHRhd2FpdCBhbGxTZXR0bGVkKCk7XG5cdFx0Ly8gQW5kIHRoZW4gZGlzY29ubmVjdCBmcm9tIERCXG5cdFx0YXdhaXQgUHJvbWlzZS5hbGwoW1xuXHRcdFx0dGhpcy5kYi5kZXN0cm95KCksXG5cdFx0XHR0aGlzLnJlZGlzQ2xpZW50LmRpc2Nvbm5lY3QoKSxcblx0XHRcdHRoaXMucmVkaXNGb3JQdWIuZGlzY29ubmVjdCgpLFxuXHRcdFx0dGhpcy5yZWRpc0ZvclN1Yi5kaXNjb25uZWN0KCksXG5cdFx0XHR0aGlzLnJlZGlzRm9yVGltZWxpbmVzLmRpc2Nvbm5lY3QoKSxcblx0XHRcdHRoaXMucmVkaXNGb3JSZWFjdGlvbnMuZGlzY29ubmVjdCgpLFxuXHRcdF0pO1xuXHR9XG5cblx0YXN5bmMgb25BcHBsaWNhdGlvblNodXRkb3duKHNpZ25hbDogc3RyaW5nKTogUHJvbWlzZTx2b2lkPiB7XG5cdFx0YXdhaXQgdGhpcy5kaXNwb3NlKCk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJHbG9iYWwiLCJJbmplY3QiLCJNb2R1bGUiLCJSZWRpcyIsIkRhdGFTb3VyY2UiLCJNZWlsaVNlYXJjaCIsIk1pTWV0YSIsIkRJIiwibG9hZENvbmZpZyIsImNyZWF0ZVBvc3RncmVzRGF0YVNvdXJjZSIsIlJlcG9zaXRvcnlNb2R1bGUiLCJhbGxTZXR0bGVkIiwiJGNvbmZpZyIsInByb3ZpZGUiLCJjb25maWciLCJ1c2VWYWx1ZSIsIiRkYiIsImRiIiwidXNlRmFjdG9yeSIsImluaXRpYWxpemUiLCJlIiwiY29uc29sZSIsImxvZyIsImluamVjdCIsIiRtZWlsaXNlYXJjaCIsIm1laWxpc2VhcmNoIiwiZnVsbHRleHRTZWFyY2giLCJwcm92aWRlciIsIkVycm9yIiwiaG9zdCIsInNzbCIsInBvcnQiLCJhcGlLZXkiLCIkcmVkaXMiLCJyZWRpcyIsIiRyZWRpc0ZvclB1YiIsInJlZGlzRm9yUHViIiwicmVkaXNGb3JQdWJzdWIiLCIkcmVkaXNGb3JTdWIiLCJyZWRpc0ZvclN1YiIsInN1YnNjcmliZSIsIiRyZWRpc0ZvclRpbWVsaW5lcyIsInJlZGlzRm9yVGltZWxpbmVzIiwiJHJlZGlzRm9yUmVhY3Rpb25zIiwicmVkaXNGb3JSZWFjdGlvbnMiLCIkbWV0YSIsIm1ldGEiLCJ0cmFuc2FjdGlvbiIsInRyYW5zYWN0aW9uYWxFbnRpdHlNYW5hZ2VyIiwibWV0YXMiLCJmaW5kIiwib3JkZXIiLCJpZCIsInNhdmVkIiwidXBzZXJ0IiwidGhlbiIsIngiLCJmaW5kT25lQnlPckZhaWwiLCJpZGVudGlmaWVycyIsIm9uTWVzc2FnZSIsIl8iLCJkYXRhIiwib2JqIiwiSlNPTiIsInBhcnNlIiwiY2hhbm5lbCIsInR5cGUiLCJib2R5IiwibWVzc2FnZSIsImtleSIsImFmdGVyIiwicm9vdFVzZXIiLCJvbiIsIkdsb2JhbE1vZHVsZSIsInJlZGlzQ2xpZW50IiwiZGlzcG9zZSIsIlByb21pc2UiLCJhbGwiLCJkZXN0cm95IiwiZGlzY29ubmVjdCIsIm9uQXBwbGljYXRpb25TaHV0ZG93biIsInNpZ25hbCIsImltcG9ydHMiLCJwcm92aWRlcnMiLCJleHBvcnRzIl0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLE1BQU0sRUFBRUMsTUFBTSxFQUFFQyxNQUFNLFFBQVEsaUJBQWlCO0FBQ3hELFlBQVlDLFdBQVcsVUFBVTtBQUNqQyxTQUFTQyxVQUFVLFFBQVEsVUFBVTtBQUNyQyxTQUFTQyxXQUFXLFFBQVEsY0FBYztBQUMxQyxTQUFTQyxNQUFNLFFBQVEsbUJBQW1CO0FBQzFDLFNBQVNDLEVBQUUsUUFBUSxrQkFBa0I7QUFDckMsU0FBaUJDLFVBQVUsUUFBUSxjQUFjO0FBQ2pELFNBQVNDLHdCQUF3QixRQUFRLGdCQUFnQjtBQUN6RCxTQUFTQyxnQkFBZ0IsUUFBUSwrQkFBK0I7QUFDaEUsU0FBU0MsVUFBVSxRQUFRLDRCQUE0QjtBQUl2RCxNQUFNQyxVQUFvQjtJQUN6QkMsU0FBU04sR0FBR08sTUFBTTtJQUNsQkMsVUFBVVA7QUFDWDtBQUVBLE1BQU1RLE1BQWdCO0lBQ3JCSCxTQUFTTixHQUFHVSxFQUFFO0lBQ2RDLFlBQVksT0FBT0o7UUFDbEIsSUFBSTtZQUNILE1BQU1HLEtBQUtSLHlCQUF5Qks7WUFDcEMsT0FBTyxNQUFNRyxHQUFHRSxVQUFVO1FBQzNCLEVBQUUsT0FBT0MsR0FBRztZQUNYQyxRQUFRQyxHQUFHLENBQUNGO1lBQ1osTUFBTUE7UUFDUDtJQUNEO0lBQ0FHLFFBQVE7UUFBQ2hCLEdBQUdPLE1BQU07S0FBQztBQUNwQjtBQUVBLE1BQU1VLGVBQXlCO0lBQzlCWCxTQUFTTixHQUFHa0IsV0FBVztJQUN2QlAsWUFBWSxDQUFDSjtRQUNaLElBQUlBLE9BQU9ZLGNBQWMsRUFBRUMsYUFBYSxlQUFlO1lBQ3RELElBQUksQ0FBQ2IsT0FBT1csV0FBVyxFQUFFO2dCQUN4QixNQUFNLElBQUlHLE1BQU07WUFDakI7WUFFQSxPQUFPLElBQUl2QixZQUFZO2dCQUN0QndCLE1BQU0sR0FBR2YsT0FBT1csV0FBVyxDQUFDSyxHQUFHLEdBQUcsVUFBVSxPQUFPLEdBQUcsRUFBRWhCLE9BQU9XLFdBQVcsQ0FBQ0ksSUFBSSxDQUFDLENBQUMsRUFBRWYsT0FBT1csV0FBVyxDQUFDTSxJQUFJLEVBQUU7Z0JBQzVHQyxRQUFRbEIsT0FBT1csV0FBVyxDQUFDTyxNQUFNO1lBQ2xDO1FBQ0QsT0FBTztZQUNOLE9BQU87UUFDUjtJQUNEO0lBQ0FULFFBQVE7UUFBQ2hCLEdBQUdPLE1BQU07S0FBQztBQUNwQjtBQUVBLE1BQU1tQixTQUFtQjtJQUN4QnBCLFNBQVNOLEdBQUcyQixLQUFLO0lBQ2pCaEIsWUFBWSxDQUFDSjtRQUNaLE9BQU8sSUFBSVgsTUFBTUEsS0FBSyxDQUFDVyxPQUFPb0IsS0FBSztJQUNwQztJQUNBWCxRQUFRO1FBQUNoQixHQUFHTyxNQUFNO0tBQUM7QUFDcEI7QUFFQSxNQUFNcUIsZUFBeUI7SUFDOUJ0QixTQUFTTixHQUFHNkIsV0FBVztJQUN2QmxCLFlBQVksQ0FBQ0o7UUFDWixNQUFNb0IsUUFBUSxJQUFJL0IsTUFBTUEsS0FBSyxDQUFDVyxPQUFPdUIsY0FBYztRQUNuRCxPQUFPSDtJQUNSO0lBQ0FYLFFBQVE7UUFBQ2hCLEdBQUdPLE1BQU07S0FBQztBQUNwQjtBQUVBLE1BQU13QixlQUF5QjtJQUM5QnpCLFNBQVNOLEdBQUdnQyxXQUFXO0lBQ3ZCckIsWUFBWSxDQUFDSjtRQUNaLE1BQU1vQixRQUFRLElBQUkvQixNQUFNQSxLQUFLLENBQUNXLE9BQU91QixjQUFjO1FBQ25ESCxNQUFNTSxTQUFTLENBQUMxQixPQUFPZSxJQUFJO1FBQzNCLE9BQU9LO0lBQ1I7SUFDQVgsUUFBUTtRQUFDaEIsR0FBR08sTUFBTTtLQUFDO0FBQ3BCO0FBRUEsTUFBTTJCLHFCQUErQjtJQUNwQzVCLFNBQVNOLEdBQUdtQyxpQkFBaUI7SUFDN0J4QixZQUFZLENBQUNKO1FBQ1osT0FBTyxJQUFJWCxNQUFNQSxLQUFLLENBQUNXLE9BQU80QixpQkFBaUI7SUFDaEQ7SUFDQW5CLFFBQVE7UUFBQ2hCLEdBQUdPLE1BQU07S0FBQztBQUNwQjtBQUVBLE1BQU02QixxQkFBK0I7SUFDcEM5QixTQUFTTixHQUFHcUMsaUJBQWlCO0lBQzdCMUIsWUFBWSxDQUFDSjtRQUNaLE9BQU8sSUFBSVgsTUFBTUEsS0FBSyxDQUFDVyxPQUFPOEIsaUJBQWlCO0lBQ2hEO0lBQ0FyQixRQUFRO1FBQUNoQixHQUFHTyxNQUFNO0tBQUM7QUFDcEI7QUFFQSxNQUFNK0IsUUFBa0I7SUFDdkJoQyxTQUFTTixHQUFHdUMsSUFBSTtJQUNoQjVCLFlBQVksT0FBT0QsSUFBZ0JzQjtRQUNsQyxNQUFNTyxPQUFPLE1BQU03QixHQUFHOEIsV0FBVyxDQUFDLE9BQU1DO1lBQ3ZDLDJDQUEyQztZQUMzQyxNQUFNQyxRQUFRLE1BQU1ELDJCQUEyQkUsSUFBSSxDQUFDNUMsUUFBUTtnQkFDM0Q2QyxPQUFPO29CQUNOQyxJQUFJO2dCQUNMO1lBQ0Q7WUFFQSxNQUFNTixPQUFPRyxLQUFLLENBQUMsRUFBRTtZQUVyQixJQUFJSCxNQUFNO2dCQUNULE9BQU9BO1lBQ1IsT0FBTztnQkFDTixtRUFBbUU7Z0JBQ25FLE1BQU1PLFFBQVEsTUFBTUwsMkJBQ2xCTSxNQUFNLENBQ05oRCxRQUNBO29CQUNDOEMsSUFBSTtnQkFDTCxHQUNBO29CQUFDO2lCQUFLLEVBRU5HLElBQUksQ0FBQyxDQUFDQyxJQUFNUiwyQkFBMkJTLGVBQWUsQ0FBQ25ELFFBQVFrRCxFQUFFRSxXQUFXLENBQUMsRUFBRTtnQkFFakYsT0FBT0w7WUFDUjtRQUNEO1FBRUEsZUFBZU0sVUFBVUMsQ0FBUyxFQUFFQyxJQUFZO1lBQy9DLE1BQU1DLE1BQU1DLEtBQUtDLEtBQUssQ0FBQ0g7WUFFdkIsSUFBSUMsSUFBSUcsT0FBTyxLQUFLLFlBQVk7Z0JBQy9CLE1BQU0sRUFBRUMsSUFBSSxFQUFFQyxJQUFJLEVBQUUsR0FBR0wsSUFBSU0sT0FBTztnQkFDbEMsT0FBUUY7b0JBQ1AsS0FBSzt3QkFBZTs0QkFDbkIsSUFBSyxNQUFNRyxPQUFPRixLQUFLRyxLQUFLLENBQUU7Z0NBQzVCeEIsSUFBWSxDQUFDdUIsSUFBSSxHQUFHLEFBQUNGLEtBQUtHLEtBQUssQUFBUSxDQUFDRCxJQUFJOzRCQUM5Qzs0QkFDQXZCLEtBQUt5QixRQUFRLEdBQUcsTUFBTSxzQkFBc0I7NEJBQzVDO3dCQUNEO29CQUNBO3dCQUNDO2dCQUNGO1lBQ0Q7UUFDRDtRQUVBaEMsWUFBWWlDLEVBQUUsQ0FBQyxXQUFXYjtRQUUxQixPQUFPYjtJQUNSO0lBQ0F2QixRQUFRO1FBQUNoQixHQUFHVSxFQUFFO1FBQUVWLEdBQUdnQyxXQUFXO0tBQUM7QUFDaEM7QUFRQSxPQUFPLE1BQU1rQzs7Ozs7OztJQUNaLFlBQ0MsQUFBdUJ4RCxFQUFjLEVBQ3JDLEFBQTBCeUQsV0FBd0IsRUFDbEQsQUFBZ0N0QyxXQUF3QixFQUN4RCxBQUFnQ0csV0FBd0IsRUFDeEQsQUFBc0NHLGlCQUE4QixFQUNwRSxBQUFzQ0UsaUJBQThCLENBQ25FO2FBTnNCM0IsS0FBQUE7YUFDR3lELGNBQUFBO2FBQ010QyxjQUFBQTthQUNBRyxjQUFBQTthQUNNRyxvQkFBQUE7YUFDQUUsb0JBQUFBO0lBQ25DO0lBRUosTUFBYStCLFVBQXlCO1FBQ3JDLG9DQUFvQztRQUNwQyxNQUFNaEU7UUFDTiw4QkFBOEI7UUFDOUIsTUFBTWlFLFFBQVFDLEdBQUcsQ0FBQztZQUNqQixJQUFJLENBQUM1RCxFQUFFLENBQUM2RCxPQUFPO1lBQ2YsSUFBSSxDQUFDSixXQUFXLENBQUNLLFVBQVU7WUFDM0IsSUFBSSxDQUFDM0MsV0FBVyxDQUFDMkMsVUFBVTtZQUMzQixJQUFJLENBQUN4QyxXQUFXLENBQUN3QyxVQUFVO1lBQzNCLElBQUksQ0FBQ3JDLGlCQUFpQixDQUFDcUMsVUFBVTtZQUNqQyxJQUFJLENBQUNuQyxpQkFBaUIsQ0FBQ21DLFVBQVU7U0FDakM7SUFDRjtJQUVBLE1BQU1DLHNCQUFzQkMsTUFBYyxFQUFpQjtRQUMxRCxNQUFNLElBQUksQ0FBQ04sT0FBTztJQUNuQjtBQUNEOzs7O1FBL0JDTyxTQUFTO1lBQUN4RTtTQUFpQjtRQUMzQnlFLFdBQVc7WUFBQ3ZFO1lBQVNJO1lBQUs2QjtZQUFPckI7WUFBY1M7WUFBUUU7WUFBY0c7WUFBY0c7WUFBb0JFO1NBQW1CO1FBQzFIeUMsU0FBUztZQUFDeEU7WUFBU0k7WUFBSzZCO1lBQU9yQjtZQUFjUztZQUFRRTtZQUFjRztZQUFjRztZQUFvQkU7WUFBb0JqQztTQUFpQjs7MkJBSTlITzsyQkFDQWlCOzJCQUNBRTsyQkFDQUc7MkJBQ0FHOzJCQUNBRTs7OztxREFKa0MsdUNBQUE7cURBQ00sdUNBQUE7cURBQ0EsdUNBQUE7cURBQ1ksdUNBQUE7cURBQ0EsdUNBQUEifQ==