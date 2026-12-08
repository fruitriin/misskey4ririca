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
import { DataSource } from "typeorm";
import * as Redis from "ioredis";
import { DI } from "../di-symbols.js";
import { MiMeta } from "../models/Meta.js";
import { GlobalEventService } from "./GlobalEventService.js";
import { bindThis } from "../decorators.js";
import { FeaturedService } from "./FeaturedService.js";
export class MetaService {
    redisForSub;
    db;
    featuredService;
    globalEventService;
    cache;
    intervalId;
    constructor(redisForSub, db, featuredService, globalEventService){
        this.redisForSub = redisForSub;
        this.db = db;
        this.featuredService = featuredService;
        this.globalEventService = globalEventService;
        //this.onMessage = this.onMessage.bind(this);
        if (process.env.NODE_ENV !== 'test') {
            this.intervalId = setInterval(()=>{
                this.fetch(true).then((meta)=>{
                    // fetch内でもセットしてるけど仕様変更の可能性もあるため一応
                    this.cache = meta;
                });
            }, 1000 * 60 * 5);
        }
        this.redisForSub.on('message', this.onMessage);
    }
    async onMessage(_, data) {
        const obj = JSON.parse(data);
        if (obj.channel === 'internal') {
            const { type, body } = obj.message;
            switch(type){
                case 'metaUpdated':
                    {
                        this.cache = {
                            ...body.after,
                            rootUser: null
                        };
                        break;
                    }
                default:
                    break;
            }
        }
    }
    async fetch(noCache = false) {
        if (!noCache && this.cache) return this.cache;
        return await this.db.transaction(async (transactionalEntityManager)=>{
            // 過去のバグでレコードが複数出来てしまっている可能性があるので新しいIDを優先する
            const metas = await transactionalEntityManager.find(MiMeta, {
                order: {
                    id: 'DESC'
                }
            });
            const meta = metas[0];
            if (meta) {
                this.cache = meta;
                return meta;
            } else {
                // metaが空のときfetchMetaが同時に呼ばれるとここが同時に呼ばれてしまうことがあるのでフェイルセーフなupsertを使う
                const saved = await transactionalEntityManager.upsert(MiMeta, {
                    id: 'x'
                }, [
                    'id'
                ]).then((x)=>transactionalEntityManager.findOneByOrFail(MiMeta, x.identifiers[0]));
                this.cache = saved;
                return saved;
            }
        });
    }
    async update(data) {
        let before;
        const updated = await this.db.transaction(async (transactionalEntityManager)=>{
            const metas = await transactionalEntityManager.find(MiMeta, {
                order: {
                    id: 'DESC'
                }
            });
            before = metas[0];
            if (before) {
                await transactionalEntityManager.update(MiMeta, before.id, data);
            } else {
                await transactionalEntityManager.save(MiMeta, {
                    ...data,
                    id: 'x'
                });
            }
            const afters = await transactionalEntityManager.find(MiMeta, {
                order: {
                    id: 'DESC'
                }
            });
            return afters[0];
        });
        if (data.hiddenTags) {
            process.nextTick(()=>{
                const hiddenTags = new Set(data.hiddenTags);
                if (before) {
                    for (const previousHiddenTag of before.hiddenTags){
                        hiddenTags.delete(previousHiddenTag);
                    }
                }
                for (const hiddenTag of hiddenTags){
                    this.featuredService.removeHashtagsFromRanking(hiddenTag);
                }
            });
        }
        this.globalEventService.publishInternalEvent('metaUpdated', {
            before,
            after: updated
        });
        return updated;
    }
    dispose() {
        clearInterval(this.intervalId);
        this.redisForSub.off('message', this.onMessage);
    }
    onApplicationShutdown(signal) {
        this.dispose();
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        String,
        String
    ]),
    _ts_metadata("design:returntype", Promise)
], MetaService.prototype, "onMessage", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        void 0
    ]),
    _ts_metadata("design:returntype", Promise)
], MetaService.prototype, "fetch", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof Partial === "undefined" ? Object : Partial
    ]),
    _ts_metadata("design:returntype", Promise)
], MetaService.prototype, "update", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", []),
    _ts_metadata("design:returntype", void 0)
], MetaService.prototype, "dispose", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object
    ]),
    _ts_metadata("design:returntype", void 0)
], MetaService.prototype, "onApplicationShutdown", null);
MetaService = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.redisForSub)),
    _ts_param(1, Inject(DI.db)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof Redis === "undefined" || typeof Redis.Redis === "undefined" ? Object : Redis.Redis,
        typeof DataSource === "undefined" ? Object : DataSource,
        typeof FeaturedService === "undefined" ? Object : FeaturedService,
        typeof GlobalEventService === "undefined" ? Object : GlobalEventService
    ])
], MetaService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9jb3JlL01ldGFTZXJ2aWNlLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBJbmplY3QsIEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgeyBEYXRhU291cmNlIH0gZnJvbSAndHlwZW9ybSc7XG5pbXBvcnQgKiBhcyBSZWRpcyBmcm9tICdpb3JlZGlzJztcbmltcG9ydCB7IERJIH0gZnJvbSAnQC9kaS1zeW1ib2xzLmpzJztcbmltcG9ydCB7IE1pTWV0YSB9IGZyb20gJ0AvbW9kZWxzL01ldGEuanMnO1xuaW1wb3J0IHsgR2xvYmFsRXZlbnRTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL0dsb2JhbEV2ZW50U2VydmljZS5qcyc7XG5pbXBvcnQgeyBiaW5kVGhpcyB9IGZyb20gJ0AvZGVjb3JhdG9ycy5qcyc7XG5pbXBvcnQgdHlwZSB7IEdsb2JhbEV2ZW50cyB9IGZyb20gJ0AvY29yZS9HbG9iYWxFdmVudFNlcnZpY2UuanMnO1xuaW1wb3J0IHsgRmVhdHVyZWRTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL0ZlYXR1cmVkU2VydmljZS5qcyc7XG5pbXBvcnQgdHlwZSB7IE9uQXBwbGljYXRpb25TaHV0ZG93biB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGNsYXNzIE1ldGFTZXJ2aWNlIGltcGxlbWVudHMgT25BcHBsaWNhdGlvblNodXRkb3duIHtcblx0cHJpdmF0ZSBjYWNoZTogTWlNZXRhIHwgdW5kZWZpbmVkO1xuXHRwcml2YXRlIGludGVydmFsSWQ6IE5vZGVKUy5UaW1lb3V0O1xuXG5cdGNvbnN0cnVjdG9yKFxuXHRcdEBJbmplY3QoREkucmVkaXNGb3JTdWIpXG5cdFx0cHJpdmF0ZSByZWRpc0ZvclN1YjogUmVkaXMuUmVkaXMsXG5cblx0XHRASW5qZWN0KERJLmRiKVxuXHRcdHByaXZhdGUgZGI6IERhdGFTb3VyY2UsXG5cblx0XHRwcml2YXRlIGZlYXR1cmVkU2VydmljZTogRmVhdHVyZWRTZXJ2aWNlLFxuXHRcdHByaXZhdGUgZ2xvYmFsRXZlbnRTZXJ2aWNlOiBHbG9iYWxFdmVudFNlcnZpY2UsXG5cdCkge1xuXHRcdC8vdGhpcy5vbk1lc3NhZ2UgPSB0aGlzLm9uTWVzc2FnZS5iaW5kKHRoaXMpO1xuXG5cdFx0aWYgKHByb2Nlc3MuZW52Lk5PREVfRU5WICE9PSAndGVzdCcpIHtcblx0XHRcdHRoaXMuaW50ZXJ2YWxJZCA9IHNldEludGVydmFsKCgpID0+IHtcblx0XHRcdFx0dGhpcy5mZXRjaCh0cnVlKS50aGVuKG1ldGEgPT4ge1xuXHRcdFx0XHRcdC8vIGZldGNo5YaF44Gn44KC44K744OD44OI44GX44Gm44KL44GR44Gp5LuV5qeY5aSJ5pu044Gu5Y+v6IO95oCn44KC44GC44KL44Gf44KB5LiA5b+cXG5cdFx0XHRcdFx0dGhpcy5jYWNoZSA9IG1ldGE7XG5cdFx0XHRcdH0pO1xuXHRcdFx0fSwgMTAwMCAqIDYwICogNSk7XG5cdFx0fVxuXG5cdFx0dGhpcy5yZWRpc0ZvclN1Yi5vbignbWVzc2FnZScsIHRoaXMub25NZXNzYWdlKTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwcml2YXRlIGFzeW5jIG9uTWVzc2FnZShfOiBzdHJpbmcsIGRhdGE6IHN0cmluZyk6IFByb21pc2U8dm9pZD4ge1xuXHRcdGNvbnN0IG9iaiA9IEpTT04ucGFyc2UoZGF0YSk7XG5cblx0XHRpZiAob2JqLmNoYW5uZWwgPT09ICdpbnRlcm5hbCcpIHtcblx0XHRcdGNvbnN0IHsgdHlwZSwgYm9keSB9ID0gb2JqLm1lc3NhZ2UgYXMgR2xvYmFsRXZlbnRzWydpbnRlcm5hbCddWydwYXlsb2FkJ107XG5cdFx0XHRzd2l0Y2ggKHR5cGUpIHtcblx0XHRcdFx0Y2FzZSAnbWV0YVVwZGF0ZWQnOiB7XG5cdFx0XHRcdFx0dGhpcy5jYWNoZSA9IHsgLy8gVE9ETzog44GT44Gu44GC44Gf44KK44Gu44OH44K344Oq44Ki44Op44Kk44K65Yem55CG44Gv5ZCEbW9kZWzjg5XjgqHjgqTjg6vlhoXjgavplqLmlbDjgajjgZfjgaZleHBvcnTjgZfjgZ/jgYRcblx0XHRcdFx0XHRcdC4uLihib2R5LmFmdGVyKSxcblx0XHRcdFx0XHRcdHJvb3RVc2VyOiBudWxsLCAvLyBqb2lu44Gq44Kr44Op44Og44Gv6YCa5bi45Y+W44Gj44Gm44GT44Gq44GE44Gu44GnXG5cdFx0XHRcdFx0fTtcblx0XHRcdFx0XHRicmVhaztcblx0XHRcdFx0fVxuXHRcdFx0XHRkZWZhdWx0OlxuXHRcdFx0XHRcdGJyZWFrO1xuXHRcdFx0fVxuXHRcdH1cblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgZmV0Y2gobm9DYWNoZSA9IGZhbHNlKTogUHJvbWlzZTxNaU1ldGE+IHtcblx0XHRpZiAoIW5vQ2FjaGUgJiYgdGhpcy5jYWNoZSkgcmV0dXJuIHRoaXMuY2FjaGU7XG5cblx0XHRyZXR1cm4gYXdhaXQgdGhpcy5kYi50cmFuc2FjdGlvbihhc3luYyB0cmFuc2FjdGlvbmFsRW50aXR5TWFuYWdlciA9PiB7XG5cdFx0XHQvLyDpgY7ljrvjga7jg5DjgrDjgafjg6zjgrPjg7zjg4njgYzopIfmlbDlh7rmnaXjgabjgZfjgb7jgaPjgabjgYTjgovlj6/og73mgKfjgYzjgYLjgovjga7jgafmlrDjgZfjgYRJROOCkuWEquWFiOOBmeOCi1xuXHRcdFx0Y29uc3QgbWV0YXMgPSBhd2FpdCB0cmFuc2FjdGlvbmFsRW50aXR5TWFuYWdlci5maW5kKE1pTWV0YSwge1xuXHRcdFx0XHRvcmRlcjoge1xuXHRcdFx0XHRcdGlkOiAnREVTQycsXG5cdFx0XHRcdH0sXG5cdFx0XHR9KTtcblxuXHRcdFx0Y29uc3QgbWV0YSA9IG1ldGFzWzBdO1xuXG5cdFx0XHRpZiAobWV0YSkge1xuXHRcdFx0XHR0aGlzLmNhY2hlID0gbWV0YTtcblx0XHRcdFx0cmV0dXJuIG1ldGE7XG5cdFx0XHR9IGVsc2Uge1xuXHRcdFx0XHQvLyBtZXRh44GM56m644Gu44Go44GNZmV0Y2hNZXRh44GM5ZCM5pmC44Gr5ZG844Gw44KM44KL44Go44GT44GT44GM5ZCM5pmC44Gr5ZG844Gw44KM44Gm44GX44G+44GG44GT44Go44GM44GC44KL44Gu44Gn44OV44Kn44Kk44Or44K744O844OV44GqdXBzZXJ044KS5L2/44GGXG5cdFx0XHRcdGNvbnN0IHNhdmVkID0gYXdhaXQgdHJhbnNhY3Rpb25hbEVudGl0eU1hbmFnZXJcblx0XHRcdFx0XHQudXBzZXJ0KFxuXHRcdFx0XHRcdFx0TWlNZXRhLFxuXHRcdFx0XHRcdFx0e1xuXHRcdFx0XHRcdFx0XHRpZDogJ3gnLFxuXHRcdFx0XHRcdFx0fSxcblx0XHRcdFx0XHRcdFsnaWQnXSxcblx0XHRcdFx0XHQpXG5cdFx0XHRcdFx0LnRoZW4oKHgpID0+IHRyYW5zYWN0aW9uYWxFbnRpdHlNYW5hZ2VyLmZpbmRPbmVCeU9yRmFpbChNaU1ldGEsIHguaWRlbnRpZmllcnNbMF0pKTtcblxuXHRcdFx0XHR0aGlzLmNhY2hlID0gc2F2ZWQ7XG5cdFx0XHRcdHJldHVybiBzYXZlZDtcblx0XHRcdH1cblx0XHR9KTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgdXBkYXRlKGRhdGE6IFBhcnRpYWw8TWlNZXRhPik6IFByb21pc2U8TWlNZXRhPiB7XG5cdFx0bGV0IGJlZm9yZTogTWlNZXRhIHwgdW5kZWZpbmVkO1xuXG5cdFx0Y29uc3QgdXBkYXRlZCA9IGF3YWl0IHRoaXMuZGIudHJhbnNhY3Rpb24oYXN5bmMgdHJhbnNhY3Rpb25hbEVudGl0eU1hbmFnZXIgPT4ge1xuXHRcdFx0Y29uc3QgbWV0YXMgPSBhd2FpdCB0cmFuc2FjdGlvbmFsRW50aXR5TWFuYWdlci5maW5kKE1pTWV0YSwge1xuXHRcdFx0XHRvcmRlcjoge1xuXHRcdFx0XHRcdGlkOiAnREVTQycsXG5cdFx0XHRcdH0sXG5cdFx0XHR9KTtcblxuXHRcdFx0YmVmb3JlID0gbWV0YXNbMF07XG5cblx0XHRcdGlmIChiZWZvcmUpIHtcblx0XHRcdFx0YXdhaXQgdHJhbnNhY3Rpb25hbEVudGl0eU1hbmFnZXIudXBkYXRlKE1pTWV0YSwgYmVmb3JlLmlkLCBkYXRhKTtcblx0XHRcdH0gZWxzZSB7XG5cdFx0XHRcdGF3YWl0IHRyYW5zYWN0aW9uYWxFbnRpdHlNYW5hZ2VyLnNhdmUoTWlNZXRhLCB7XG5cdFx0XHRcdFx0Li4uZGF0YSxcblx0XHRcdFx0XHRpZDogJ3gnLFxuXHRcdFx0XHR9KTtcblx0XHRcdH1cblxuXHRcdFx0Y29uc3QgYWZ0ZXJzID0gYXdhaXQgdHJhbnNhY3Rpb25hbEVudGl0eU1hbmFnZXIuZmluZChNaU1ldGEsIHtcblx0XHRcdFx0b3JkZXI6IHtcblx0XHRcdFx0XHRpZDogJ0RFU0MnLFxuXHRcdFx0XHR9LFxuXHRcdFx0fSk7XG5cblx0XHRcdHJldHVybiBhZnRlcnNbMF07XG5cdFx0fSk7XG5cblx0XHRpZiAoZGF0YS5oaWRkZW5UYWdzKSB7XG5cdFx0XHRwcm9jZXNzLm5leHRUaWNrKCgpID0+IHtcblx0XHRcdFx0Y29uc3QgaGlkZGVuVGFncyA9IG5ldyBTZXQ8c3RyaW5nPihkYXRhLmhpZGRlblRhZ3MpO1xuXHRcdFx0XHRpZiAoYmVmb3JlKSB7XG5cdFx0XHRcdFx0Zm9yIChjb25zdCBwcmV2aW91c0hpZGRlblRhZyBvZiBiZWZvcmUuaGlkZGVuVGFncykge1xuXHRcdFx0XHRcdFx0aGlkZGVuVGFncy5kZWxldGUocHJldmlvdXNIaWRkZW5UYWcpO1xuXHRcdFx0XHRcdH1cblx0XHRcdFx0fVxuXG5cdFx0XHRcdGZvciAoY29uc3QgaGlkZGVuVGFnIG9mIGhpZGRlblRhZ3MpIHtcblx0XHRcdFx0XHR0aGlzLmZlYXR1cmVkU2VydmljZS5yZW1vdmVIYXNodGFnc0Zyb21SYW5raW5nKGhpZGRlblRhZyk7XG5cdFx0XHRcdH1cblx0XHRcdH0pO1xuXHRcdH1cblxuXHRcdHRoaXMuZ2xvYmFsRXZlbnRTZXJ2aWNlLnB1Ymxpc2hJbnRlcm5hbEV2ZW50KCdtZXRhVXBkYXRlZCcsIHsgYmVmb3JlLCBhZnRlcjogdXBkYXRlZCB9KTtcblxuXHRcdHJldHVybiB1cGRhdGVkO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBkaXNwb3NlKCk6IHZvaWQge1xuXHRcdGNsZWFySW50ZXJ2YWwodGhpcy5pbnRlcnZhbElkKTtcblx0XHR0aGlzLnJlZGlzRm9yU3ViLm9mZignbWVzc2FnZScsIHRoaXMub25NZXNzYWdlKTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgb25BcHBsaWNhdGlvblNodXRkb3duKHNpZ25hbD86IHN0cmluZyB8IHVuZGVmaW5lZCk6IHZvaWQge1xuXHRcdHRoaXMuZGlzcG9zZSgpO1xuXHR9XG59XG4iXSwibmFtZXMiOlsiSW5qZWN0IiwiSW5qZWN0YWJsZSIsIkRhdGFTb3VyY2UiLCJSZWRpcyIsIkRJIiwiTWlNZXRhIiwiR2xvYmFsRXZlbnRTZXJ2aWNlIiwiYmluZFRoaXMiLCJGZWF0dXJlZFNlcnZpY2UiLCJNZXRhU2VydmljZSIsImNhY2hlIiwiaW50ZXJ2YWxJZCIsInJlZGlzRm9yU3ViIiwiZGIiLCJmZWF0dXJlZFNlcnZpY2UiLCJnbG9iYWxFdmVudFNlcnZpY2UiLCJwcm9jZXNzIiwiZW52IiwiTk9ERV9FTlYiLCJzZXRJbnRlcnZhbCIsImZldGNoIiwidGhlbiIsIm1ldGEiLCJvbiIsIm9uTWVzc2FnZSIsIl8iLCJkYXRhIiwib2JqIiwiSlNPTiIsInBhcnNlIiwiY2hhbm5lbCIsInR5cGUiLCJib2R5IiwibWVzc2FnZSIsImFmdGVyIiwicm9vdFVzZXIiLCJub0NhY2hlIiwidHJhbnNhY3Rpb24iLCJ0cmFuc2FjdGlvbmFsRW50aXR5TWFuYWdlciIsIm1ldGFzIiwiZmluZCIsIm9yZGVyIiwiaWQiLCJzYXZlZCIsInVwc2VydCIsIngiLCJmaW5kT25lQnlPckZhaWwiLCJpZGVudGlmaWVycyIsInVwZGF0ZSIsImJlZm9yZSIsInVwZGF0ZWQiLCJzYXZlIiwiYWZ0ZXJzIiwiaGlkZGVuVGFncyIsIm5leHRUaWNrIiwiU2V0IiwicHJldmlvdXNIaWRkZW5UYWciLCJkZWxldGUiLCJoaWRkZW5UYWciLCJyZW1vdmVIYXNodGFnc0Zyb21SYW5raW5nIiwicHVibGlzaEludGVybmFsRXZlbnQiLCJkaXNwb3NlIiwiY2xlYXJJbnRlcnZhbCIsIm9mZiIsIm9uQXBwbGljYXRpb25TaHV0ZG93biIsInNpZ25hbCJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxNQUFNLEVBQUVDLFVBQVUsUUFBUSxpQkFBaUI7QUFDcEQsU0FBU0MsVUFBVSxRQUFRLFVBQVU7QUFDckMsWUFBWUMsV0FBVyxVQUFVO0FBQ2pDLFNBQVNDLEVBQUUsUUFBUSxtQkFBa0I7QUFDckMsU0FBU0MsTUFBTSxRQUFRLG9CQUFtQjtBQUMxQyxTQUFTQyxrQkFBa0IsUUFBUSwwQkFBK0I7QUFDbEUsU0FBU0MsUUFBUSxRQUFRLG1CQUFrQjtBQUUzQyxTQUFTQyxlQUFlLFFBQVEsdUJBQTRCO0FBSTVELE9BQU8sTUFBTUM7Ozs7O0lBQ0pDLE1BQTBCO0lBQzFCQyxXQUEyQjtJQUVuQyxZQUNDLEFBQ1FDLFdBQXdCLEVBRWhDLEFBQ1FDLEVBQWMsRUFFdEIsQUFBUUMsZUFBZ0MsRUFDeEMsQUFBUUMsa0JBQXNDLENBQzdDO2FBUE9ILGNBQUFBO2FBR0FDLEtBQUFBO2FBRUFDLGtCQUFBQTthQUNBQyxxQkFBQUE7UUFFUiw2Q0FBNkM7UUFFN0MsSUFBSUMsUUFBUUMsR0FBRyxDQUFDQyxRQUFRLEtBQUssUUFBUTtZQUNwQyxJQUFJLENBQUNQLFVBQVUsR0FBR1EsWUFBWTtnQkFDN0IsSUFBSSxDQUFDQyxLQUFLLENBQUMsTUFBTUMsSUFBSSxDQUFDQyxDQUFBQTtvQkFDckIsa0NBQWtDO29CQUNsQyxJQUFJLENBQUNaLEtBQUssR0FBR1k7Z0JBQ2Q7WUFDRCxHQUFHLE9BQU8sS0FBSztRQUNoQjtRQUVBLElBQUksQ0FBQ1YsV0FBVyxDQUFDVyxFQUFFLENBQUMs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