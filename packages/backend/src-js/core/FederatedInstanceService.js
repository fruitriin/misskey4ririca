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
import { RedisKVCache } from "../misc/cache.js";
import { IdService } from "./IdService.js";
import { DI } from "../di-symbols.js";
import { UtilityService } from "./UtilityService.js";
import { bindThis } from "../decorators.js";
export class FederatedInstanceService {
    redisClient;
    instancesRepository;
    utilityService;
    idService;
    federatedInstanceCache;
    constructor(redisClient, instancesRepository, utilityService, idService){
        this.redisClient = redisClient;
        this.instancesRepository = instancesRepository;
        this.utilityService = utilityService;
        this.idService = idService;
        this.federatedInstanceCache = new RedisKVCache(this.redisClient, 'federatedInstance', {
            lifetime: 1000 * 60 * 30,
            memoryCacheLifetime: 1000 * 60 * 3,
            fetcher: (key)=>this.instancesRepository.findOneBy({
                    host: key
                }),
            toRedisConverter: (value)=>JSON.stringify(value),
            fromRedisConverter: (value)=>{
                const parsed = JSON.parse(value);
                if (parsed == null) return null;
                return {
                    ...parsed,
                    firstRetrievedAt: new Date(parsed.firstRetrievedAt),
                    latestRequestReceivedAt: parsed.latestRequestReceivedAt ? new Date(parsed.latestRequestReceivedAt) : null,
                    infoUpdatedAt: parsed.infoUpdatedAt ? new Date(parsed.infoUpdatedAt) : null,
                    notRespondingSince: parsed.notRespondingSince ? new Date(parsed.notRespondingSince) : null
                };
            }
        });
    }
    async fetchOrRegister(host) {
        host = this.utilityService.toPuny(host);
        const cached = await this.federatedInstanceCache.get(host);
        if (cached) return cached;
        const index = await this.instancesRepository.findOneBy({
            host
        });
        if (index == null) {
            const i = await this.instancesRepository.insertOne({
                id: this.idService.gen(),
                host,
                firstRetrievedAt: new Date()
            });
            this.federatedInstanceCache.set(host, i);
            return i;
        } else {
            this.federatedInstanceCache.set(host, index);
            return index;
        }
    }
    async fetch(host) {
        host = this.utilityService.toPuny(host);
        const cached = await this.federatedInstanceCache.get(host);
        if (cached !== undefined) return cached;
        const index = await this.instancesRepository.findOneBy({
            host
        });
        if (index == null) {
            this.federatedInstanceCache.set(host, null);
            return null;
        } else {
            this.federatedInstanceCache.set(host, index);
            return index;
        }
    }
    async update(id, data) {
        const result = await this.instancesRepository.createQueryBuilder().update().set(data).where('id = :id', {
            id
        }).returning('*').execute().then((response)=>{
            return response.raw[0];
        });
        this.federatedInstanceCache.set(result.host, result);
    }
    dispose() {
        this.federatedInstanceCache.dispose();
    }
    onApplicationShutdown(signal) {
        this.dispose();
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        String
    ]),
    _ts_metadata("design:returntype", Promise)
], FederatedInstanceService.prototype, "fetchOrRegister", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        String
    ]),
    _ts_metadata("design:returntype", Promise)
], FederatedInstanceService.prototype, "fetch", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        typeof Partial === "undefined" ? Object : Partial
    ]),
    _ts_metadata("design:returntype", Promise)
], FederatedInstanceService.prototype, "update", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", []),
    _ts_metadata("design:returntype", void 0)
], FederatedInstanceService.prototype, "dispose", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object
    ]),
    _ts_metadata("design:returntype", void 0)
], FederatedInstanceService.prototype, "onApplicationShutdown", null);
FederatedInstanceService = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.redis)),
    _ts_param(1, Inject(DI.instancesRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof Redis === "undefined" || typeof Redis.Redis === "undefined" ? Object : Redis.Redis,
        typeof InstancesRepository === "undefined" ? Object : InstancesRepository,
        typeof UtilityService === "undefined" ? Object : UtilityService,
        typeof IdService === "undefined" ? Object : IdService
    ])
], FederatedInstanceService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9jb3JlL0ZlZGVyYXRlZEluc3RhbmNlU2VydmljZS50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0LCBJbmplY3RhYmxlLCBPbkFwcGxpY2F0aW9uU2h1dGRvd24gfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgKiBhcyBSZWRpcyBmcm9tICdpb3JlZGlzJztcbmltcG9ydCB0eXBlIHsgSW5zdGFuY2VzUmVwb3NpdG9yeSB9IGZyb20gJ0AvbW9kZWxzL18uanMnO1xuaW1wb3J0IHR5cGUgeyBNaUluc3RhbmNlIH0gZnJvbSAnQC9tb2RlbHMvSW5zdGFuY2UuanMnO1xuaW1wb3J0IHsgTWVtb3J5S1ZDYWNoZSwgUmVkaXNLVkNhY2hlIH0gZnJvbSAnQC9taXNjL2NhY2hlLmpzJztcbmltcG9ydCB7IElkU2VydmljZSB9IGZyb20gJ0AvY29yZS9JZFNlcnZpY2UuanMnO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuaW1wb3J0IHsgVXRpbGl0eVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvVXRpbGl0eVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgYmluZFRoaXMgfSBmcm9tICdAL2RlY29yYXRvcnMuanMnO1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgY2xhc3MgRmVkZXJhdGVkSW5zdGFuY2VTZXJ2aWNlIGltcGxlbWVudHMgT25BcHBsaWNhdGlvblNodXRkb3duIHtcblx0cHVibGljIGZlZGVyYXRlZEluc3RhbmNlQ2FjaGU6IFJlZGlzS1ZDYWNoZTxNaUluc3RhbmNlIHwgbnVsbD47XG5cblx0Y29uc3RydWN0b3IoXG5cdFx0QEluamVjdChESS5yZWRpcylcblx0XHRwcml2YXRlIHJlZGlzQ2xpZW50OiBSZWRpcy5SZWRpcyxcblxuXHRcdEBJbmplY3QoREkuaW5zdGFuY2VzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIGluc3RhbmNlc1JlcG9zaXRvcnk6IEluc3RhbmNlc1JlcG9zaXRvcnksXG5cblx0XHRwcml2YXRlIHV0aWxpdHlTZXJ2aWNlOiBVdGlsaXR5U2VydmljZSxcblx0XHRwcml2YXRlIGlkU2VydmljZTogSWRTZXJ2aWNlLFxuXHQpIHtcblx0XHR0aGlzLmZlZGVyYXRlZEluc3RhbmNlQ2FjaGUgPSBuZXcgUmVkaXNLVkNhY2hlPE1pSW5zdGFuY2UgfCBudWxsPih0aGlzLnJlZGlzQ2xpZW50LCAnZmVkZXJhdGVkSW5zdGFuY2UnLCB7XG5cdFx0XHRsaWZldGltZTogMTAwMCAqIDYwICogMzAsIC8vIDMwbVxuXHRcdFx0bWVtb3J5Q2FjaGVMaWZldGltZTogMTAwMCAqIDYwICogMywgLy8gM21cblx0XHRcdGZldGNoZXI6IChrZXkpID0+IHRoaXMuaW5zdGFuY2VzUmVwb3NpdG9yeS5maW5kT25lQnkoeyBob3N0OiBrZXkgfSksXG5cdFx0XHR0b1JlZGlzQ29udmVydGVyOiAodmFsdWUpID0+IEpTT04uc3RyaW5naWZ5KHZhbHVlKSxcblx0XHRcdGZyb21SZWRpc0NvbnZlcnRlcjogKHZhbHVlKSA9PiB7XG5cdFx0XHRcdGNvbnN0IHBhcnNlZCA9IEpTT04ucGFyc2UodmFsdWUpO1xuXHRcdFx0XHRpZiAocGFyc2VkID09IG51bGwpIHJldHVybiBudWxsO1xuXHRcdFx0XHRyZXR1cm4ge1xuXHRcdFx0XHRcdC4uLnBhcnNlZCxcblx0XHRcdFx0XHRmaXJzdFJldHJpZXZlZEF0OiBuZXcgRGF0ZShwYXJzZWQuZmlyc3RSZXRyaWV2ZWRBdCksXG5cdFx0XHRcdFx0bGF0ZXN0UmVxdWVzdFJlY2VpdmVkQXQ6IHBhcnNlZC5sYXRlc3RSZXF1ZXN0UmVjZWl2ZWRBdCA/IG5ldyBEYXRlKHBhcnNlZC5sYXRlc3RSZXF1ZXN0UmVjZWl2ZWRBdCkgOiBudWxsLFxuXHRcdFx0XHRcdGluZm9VcGRhdGVkQXQ6IHBhcnNlZC5pbmZvVXBkYXRlZEF0ID8gbmV3IERhdGUocGFyc2VkLmluZm9VcGRhdGVkQXQpIDogbnVsbCxcblx0XHRcdFx0XHRub3RSZXNwb25kaW5nU2luY2U6IHBhcnNlZC5ub3RSZXNwb25kaW5nU2luY2UgPyBuZXcgRGF0ZShwYXJzZWQubm90UmVzcG9uZGluZ1NpbmNlKSA6IG51bGwsXG5cdFx0XHRcdH07XG5cdFx0XHR9LFxuXHRcdH0pO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyBmZXRjaE9yUmVnaXN0ZXIoaG9zdDogc3RyaW5nKTogUHJvbWlzZTxNaUluc3RhbmNlPiB7XG5cdFx0aG9zdCA9IHRoaXMudXRpbGl0eVNlcnZpY2UudG9QdW55KGhvc3QpO1xuXG5cdFx0Y29uc3QgY2FjaGVkID0gYXdhaXQgdGhpcy5mZWRlcmF0ZWRJbnN0YW5jZUNhY2hlLmdldChob3N0KTtcblx0XHRpZiAoY2FjaGVkKSByZXR1cm4gY2FjaGVkO1xuXG5cdFx0Y29uc3QgaW5kZXggPSBhd2FpdCB0aGlzLmluc3RhbmNlc1JlcG9zaXRvcnkuZmluZE9uZUJ5KHsgaG9zdCB9KTtcblxuXHRcdGlmIChpbmRleCA9PSBudWxsKSB7XG5cdFx0XHRjb25zdCBpID0gYXdhaXQgdGhpcy5pbnN0YW5jZXNSZXBvc2l0b3J5Lmluc2VydE9uZSh7XG5cdFx0XHRcdGlkOiB0aGlzLmlkU2VydmljZS5nZW4oKSxcblx0XHRcdFx0aG9zdCxcblx0XHRcdFx0Zmlyc3RSZXRyaWV2ZWRBdDogbmV3IERhdGUoKSxcblx0XHRcdH0pO1xuXG5cdFx0XHR0aGlzLmZlZGVyYXRlZEluc3RhbmNlQ2FjaGUuc2V0KGhvc3QsIGkpO1xuXHRcdFx0cmV0dXJuIGk7XG5cdFx0fSBlbHNlIHtcblx0XHRcdHRoaXMuZmVkZXJhdGVkSW5zdGFuY2VDYWNoZS5zZXQoaG9zdCwgaW5kZXgpO1xuXHRcdFx0cmV0dXJuIGluZGV4O1xuXHRcdH1cblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgZmV0Y2goaG9zdDogc3RyaW5nKTogUHJvbWlzZTxNaUluc3RhbmNlIHwgbnVsbD4ge1xuXHRcdGhvc3QgPSB0aGlzLnV0aWxpdHlTZXJ2aWNlLnRvUHVueShob3N0KTtcblxuXHRcdGNvbnN0IGNhY2hlZCA9IGF3YWl0IHRoaXMuZmVkZXJhdGVkSW5zdGFuY2VDYWNoZS5nZXQoaG9zdCk7XG5cdFx0aWYgKGNhY2hlZCAhPT0gdW5kZWZpbmVkKSByZXR1cm4gY2FjaGVkO1xuXG5cdFx0Y29uc3QgaW5kZXggPSBhd2FpdCB0aGlzLmluc3RhbmNlc1JlcG9zaXRvcnkuZmluZE9uZUJ5KHsgaG9zdCB9KTtcblxuXHRcdGlmIChpbmRleCA9PSBudWxsKSB7XG5cdFx0XHR0aGlzLmZlZGVyYXRlZEluc3RhbmNlQ2FjaGUuc2V0KGhvc3QsIG51bGwpO1xuXHRcdFx0cmV0dXJuIG51bGw7XG5cdFx0fSBlbHNlIHtcblx0XHRcdHRoaXMuZmVkZXJhdGVkSW5zdGFuY2VDYWNoZS5zZXQoaG9zdCwgaW5kZXgpO1xuXHRcdFx0cmV0dXJuIGluZGV4O1xuXHRcdH1cblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgdXBkYXRlKGlkOiBNaUluc3RhbmNlWydpZCddLCBkYXRhOiBQYXJ0aWFsPE1pSW5zdGFuY2U+KTogUHJvbWlzZTx2b2lkPiB7XG5cdFx0Y29uc3QgcmVzdWx0ID0gYXdhaXQgdGhpcy5pbnN0YW5jZXNSZXBvc2l0b3J5LmNyZWF0ZVF1ZXJ5QnVpbGRlcigpLnVwZGF0ZSgpXG5cdFx0XHQuc2V0KGRhdGEpXG5cdFx0XHQud2hlcmUoJ2lkID0gOmlkJywgeyBpZCB9KVxuXHRcdFx0LnJldHVybmluZygnKicpXG5cdFx0XHQuZXhlY3V0ZSgpXG5cdFx0XHQudGhlbigocmVzcG9uc2UpID0+IHtcblx0XHRcdFx0cmV0dXJuIHJlc3BvbnNlLnJhd1swXTtcblx0XHRcdH0pO1xuXG5cdFx0dGhpcy5mZWRlcmF0ZWRJbnN0YW5jZUNhY2hlLnNldChyZXN1bHQuaG9zdCwgcmVzdWx0KTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgZGlzcG9zZSgpOiB2b2lkIHtcblx0XHR0aGlzLmZlZGVyYXRlZEluc3RhbmNlQ2FjaGUuZGlzcG9zZSgpO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBvbkFwcGxpY2F0aW9uU2h1dGRvd24oc2lnbmFsPzogc3RyaW5nIHwgdW5kZWZpbmVkKTogdm9pZCB7XG5cdFx0dGhpcy5kaXNwb3NlKCk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJJbmplY3QiLCJJbmplY3RhYmxlIiwiUmVkaXMiLCJSZWRpc0tWQ2FjaGUiLCJJZFNlcnZpY2UiLCJESSIsIlV0aWxpdHlTZXJ2aWNlIiwiYmluZFRoaXMiLCJGZWRlcmF0ZWRJbnN0YW5jZVNlcnZpY2UiLCJmZWRlcmF0ZWRJbnN0YW5jZUNhY2hlIiwicmVkaXNDbGllbnQiLCJpbnN0YW5jZXNSZXBvc2l0b3J5IiwidXRpbGl0eVNlcnZpY2UiLCJpZFNlcnZpY2UiLCJsaWZldGltZSIsIm1lbW9yeUNhY2hlTGlmZXRpbWUiLCJmZXRjaGVyIiwia2V5IiwiZmluZE9uZUJ5IiwiaG9zdCIsInRvUmVkaXNDb252ZXJ0ZXIiLCJ2YWx1ZSIsIkpTT04iLCJzdHJpbmdpZnkiLCJmcm9tUmVkaXNDb252ZXJ0ZXIiLCJwYXJzZWQiLCJwYXJzZSIsImZpcnN0UmV0cmlldmVkQXQiLCJEYXRlIiwibGF0ZXN0UmVxdWVzdFJlY2VpdmVkQXQiLCJpbmZvVXBkYXRlZEF0Iiwibm90UmVzcG9uZGluZ1NpbmNlIiwiZmV0Y2hPclJlZ2lzdGVyIiwidG9QdW55IiwiY2FjaGVkIiwiZ2V0IiwiaW5kZXgiLCJpIiwiaW5zZXJ0T25lIiwiaWQiLCJnZW4iLCJzZXQiLCJmZXRjaCIsInVuZGVmaW5lZCIsInVwZGF0ZSIsImRhdGEiLCJyZXN1bHQiLCJjcmVhdGVRdWVyeUJ1aWxkZXIiLCJ3aGVyZSIsInJldHVybmluZyIsImV4ZWN1dGUiLCJ0aGVuIiwicmVzcG9uc2UiLCJyYXciLCJkaXNwb3NlIiwib25BcHBsaWNhdGlvblNodXRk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