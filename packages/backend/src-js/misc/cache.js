/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */ function _ts_decorate(decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for(var i = decorators.length - 1; i >= 0; i--)if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
}
function _ts_metadata(k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
}
import { bindThis } from "../decorators.js";
export class RedisKVCache {
    redisClient;
    name;
    lifetime;
    memoryCache;
    fetcher;
    toRedisConverter;
    fromRedisConverter;
    constructor(redisClient, name, opts){
        this.redisClient = redisClient;
        this.name = name;
        this.lifetime = opts.lifetime;
        this.memoryCache = new MemoryKVCache(opts.memoryCacheLifetime);
        this.fetcher = opts.fetcher;
        this.toRedisConverter = opts.toRedisConverter;
        this.fromRedisConverter = opts.fromRedisConverter;
    }
    async set(key, value) {
        this.memoryCache.set(key, value);
        if (this.lifetime === Infinity) {
            await this.redisClient.set(`kvcache:${this.name}:${key}`, this.toRedisConverter(value));
        } else {
            await this.redisClient.set(`kvcache:${this.name}:${key}`, this.toRedisConverter(value), 'EX', Math.round(this.lifetime / 1000));
        }
    }
    async get(key) {
        const memoryCached = this.memoryCache.get(key);
        if (memoryCached !== undefined) return memoryCached;
        const cached = await this.redisClient.get(`kvcache:${this.name}:${key}`);
        if (cached == null) return undefined;
        const value = this.fromRedisConverter(cached);
        if (value !== undefined) {
            this.memoryCache.set(key, value);
        }
        return value;
    }
    async delete(key) {
        this.memoryCache.delete(key);
        await this.redisClient.del(`kvcache:${this.name}:${key}`);
    }
    /**
	 * キャッシュがあればそれを返し、無ければfetcherを呼び出して結果をキャッシュ&返します
	 * This awaits the call to Redis to ensure that the write succeeded, which is important for a few reasons:
	 *   * Other code uses this to synchronize changes between worker processes. A failed write can internally de-sync the cluster.
	 *   * Without an `await`, consecutive calls could race. An unlucky race could result in the older write overwriting the newer value.
	 *   * Not awaiting here makes the entire cache non-consistent. The prevents many possible uses.
	 */ async fetch(key) {
        const cachedValue = await this.get(key);
        if (cachedValue !== undefined) {
            // Cache HIT
            return cachedValue;
        }
        // Cache MISS
        const value = await this.fetcher(key);
        await this.set(key, value);
        return value;
    }
    async refresh(key) {
        const value = await this.fetcher(key);
        await this.set(key, value);
    // TODO: イベント発行して他プロセスのメモリキャッシュも更新できるようにする
    }
    gc() {
        this.memoryCache.gc();
    }
    dispose() {
        this.memoryCache.dispose();
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        String,
        typeof T === "undefined" ? Object : T
    ]),
    _ts_metadata("design:returntype", Promise)
], RedisKVCache.prototype, "set", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        String
    ]),
    _ts_metadata("design:returntype", Promise)
], RedisKVCache.prototype, "get", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        String
    ]),
    _ts_metadata("design:returntype", Promise)
], RedisKVCache.prototype, "delete", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        String
    ]),
    _ts_metadata("design:returntype", Promise)
], RedisKVCache.prototype, "fetch", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        String
    ]),
    _ts_metadata("design:returntype", Promise)
], RedisKVCache.prototype, "refresh", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", []),
    _ts_metadata("design:returntype", void 0)
], RedisKVCache.prototype, "gc", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", []),
    _ts_metadata("design:returntype", void 0)
], RedisKVCache.prototype, "dispose", null);
export class RedisSingleCache {
    redisClient;
    name;
    lifetime;
    memoryCache;
    fetcher;
    toRedisConverter;
    fromRedisConverter;
    constructor(redisClient, name, opts){
        this.redisClient = redisClient;
        this.name = name;
        this.lifetime = opts.lifetime;
        this.memoryCache = new MemorySingleCache(opts.memoryCacheLifetime);
        this.fetcher = opts.fetcher;
        this.toRedisConverter = opts.toRedisConverter;
        this.fromRedisConverter = opts.fromRedisConverter;
    }
    async set(value) {
        this.memoryCache.set(value);
        if (this.lifetime === Infinity) {
            await this.redisClient.set(`singlecache:${this.name}`, this.toRedisConverter(value));
        } else {
            await this.redisClient.set(`singlecache:${this.name}`, this.toRedisConverter(value), 'EX', Math.round(this.lifetime / 1000));
        }
    }
    async get() {
        const memoryCached = this.memoryCache.get();
        if (memoryCached !== undefined) return memoryCached;
        const cached = await this.redisClient.get(`singlecache:${this.name}`);
        if (cached == null) return undefined;
        const value = this.fromRedisConverter(cached);
        if (value !== undefined) {
            this.memoryCache.set(value);
        }
        return value;
    }
    async delete() {
        this.memoryCache.delete();
        await this.redisClient.del(`singlecache:${this.name}`);
    }
    /**
	 * キャッシュがあればそれを返し、無ければfetcherを呼び出して結果をキャッシュ&返します
	 * This awaits the call to Redis to ensure that the write succeeded, which is important for a few reasons:
	 *   * Other code uses this to synchronize changes between worker processes. A failed write can internally de-sync the cluster.
	 *   * Without an `await`, consecutive calls could race. An unlucky race could result in the older write overwriting the newer value.
	 *   * Not awaiting here makes the entire cache non-consistent. The prevents many possible uses.
	 */ async fetch() {
        const cachedValue = await this.get();
        if (cachedValue !== undefined) {
            // Cache HIT
            return cachedValue;
        }
        // Cache MISS
        const value = await this.fetcher();
        await this.set(value);
        return value;
    }
    async refresh() {
        const value = await this.fetcher();
        await this.set(value);
    // TODO: イベント発行して他プロセスのメモリキャッシュも更新できるようにする
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof T === "undefined" ? Object : T
    ]),
    _ts_metadata("design:returntype", Promise)
], RedisSingleCache.prototype, "set", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", []),
    _ts_metadata("design:returntype", Promise)
], RedisSingleCache.prototype, "get", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", []),
    _ts_metadata("design:returntype", Promise)
], RedisSingleCache.prototype, "delete", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", []),
    _ts_metadata("design:returntype", Promise)
], RedisSingleCache.prototype, "fetch", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", []),
    _ts_metadata("design:returntype", Promise)
], RedisSingleCache.prototype, "refresh", null);
// TODO: メモリ節約のためあまり参照されないキーを定期的に削除できるようにする？
export class MemoryKVCache {
    lifetime;
    cache = new Map();
    gcIntervalHandle = setInterval(()=>this.gc(), 1000 * 60 * 3);
    constructor(lifetime){
        this.lifetime = lifetime;
    }
    set(key, value) {
        this.cache.set(key, {
            date: Date.now(),
            value
        });
    }
    get(key) {
        const cached = this.cache.get(key);
        if (cached == null) return undefined;
        if (Date.now() - cached.date > this.lifetime) {
            this.cache.delete(key);
            return undefined;
        }
        return cached.value;
    }
    delete(key) {
        this.cache.delete(key);
    }
    /**
	 * キャッシュがあればそれを返し、無ければfetcherを呼び出して結果をキャッシュ&返します
	 * optional: キャッシュが存在してもvalidatorでfalseを返すとキャッシュ無効扱いにします
	 */ async fetch(key, fetcher, validator) {
        const cachedValue = this.get(key);
        if (cachedValue !== undefined) {
            if (validator) {
                if (validator(cachedValue)) {
                    // Cache HIT
                    return cachedValue;
                }
            } else {
                // Cache HIT
                return cachedValue;
            }
        }
        // Cache MISS
        const value = await fetcher();
        this.set(key, value);
        return value;
    }
    /**
	 * キャッシュがあればそれを返し、無ければfetcherを呼び出して結果をキャッシュ&返します
	 * optional: キャッシュが存在してもvalidatorでfalseを返すとキャッシュ無効扱いにします
	 */ async fetchMaybe(key, fetcher, validator) {
        const cachedValue = this.get(key);
        if (cachedValue !== undefined) {
            if (validator) {
                if (validator(cachedValue)) {
                    // Cache HIT
                    return cachedValue;
                }
            } else {
                // Cache HIT
                return cachedValue;
            }
        }
        // Cache MISS
        const value = await fetcher();
        if (value !== undefined) {
            this.set(key, value);
        }
        return value;
    }
    gc() {
        const now = Date.now();
        for (const [key, { date }] of this.cache.entries()){
            // The map is ordered from oldest to youngest.
            // We can stop once we find an entry that's still active, because all following entries must *also* be active.
            const age = now - date;
            if (age < this.lifetime) break;
            this.cache.delete(key);
        }
    }
    dispose() {
        clearInterval(this.gcIntervalHandle);
    }
    get entries() {
        return this.cache.entries();
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        String,
        typeof T === "undefined" ? Object : T
    ]),
    _ts_metadata("design:returntype", void 0)
], MemoryKVCache.prototype, "set", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        String
    ]),
    _ts_metadata("design:returntype", Object)
], MemoryKVCache.prototype, "get", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        String
    ]),
    _ts_metadata("design:returntype", void 0)
], MemoryKVCache.prototype, "delete", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        String,
        Function,
        Function
    ]),
    _ts_metadata("design:returntype", Promise)
], MemoryKVCache.prototype, "fetch", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        String,
        Function,
        Function
    ]),
    _ts_metadata("design:returntype", Promise)
], MemoryKVCache.prototype, "fetchMaybe", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", []),
    _ts_metadata("design:returntype", void 0)
], MemoryKVCache.prototype, "gc", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", []),
    _ts_metadata("design:returntype", void 0)
], MemoryKVCache.prototype, "dispose", null);
export class MemorySingleCache {
    lifetime;
    cachedAt = null;
    value;
    constructor(lifetime){
        this.lifetime = lifetime;
    }
    set(value) {
        this.cachedAt = Date.now();
        this.value = value;
    }
    get() {
        if (this.cachedAt == null) return undefined;
        if (Date.now() - this.cachedAt > this.lifetime) {
            this.value = undefined;
            this.cachedAt = null;
            return undefined;
        }
        return this.value;
    }
    delete() {
        this.value = undefined;
        this.cachedAt = null;
    }
    /**
	 * キャッシュがあればそれを返し、無ければfetcherを呼び出して結果をキャッシュ&返します
	 * optional: キャッシュが存在してもvalidatorでfalseを返すとキャッシュ無効扱いにします
	 */ async fetch(fetcher, validator) {
        const cachedValue = this.get();
        if (cachedValue !== undefined) {
            if (validator) {
                if (validator(cachedValue)) {
                    // Cache HIT
                    return cachedValue;
                }
            } else {
                // Cache HIT
                return cachedValue;
            }
        }
        // Cache MISS
        const value = await fetcher();
        this.set(value);
        return value;
    }
    /**
	 * キャッシュがあればそれを返し、無ければfetcherを呼び出して結果をキャッシュ&返します
	 * optional: キャッシュが存在してもvalidatorでfalseを返すとキャッシュ無効扱いにします
	 */ async fetchMaybe(fetcher, validator) {
        const cachedValue = this.get();
        if (cachedValue !== undefined) {
            if (validator) {
                if (validator(cachedValue)) {
                    // Cache HIT
                    return cachedValue;
                }
            } else {
                // Cache HIT
                return cachedValue;
            }
        }
        // Cache MISS
        const value = await fetcher();
        if (value !== undefined) {
            this.set(value);
        }
        return value;
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof T === "undefined" ? Object : T
    ]),
    _ts_metadata("design:returntype", void 0)
], MemorySingleCache.prototype, "set", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", []),
    _ts_metadata("design:returntype", Object)
], MemorySingleCache.prototype, "get", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", []),
    _ts_metadata("design:returntype", void 0)
], MemorySingleCache.prototype, "delete", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Function,
        Function
    ]),
    _ts_metadata("design:returntype", Promise)
], MemorySingleCache.prototype, "fetch", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Function,
        Function
    ]),
    _ts_metadata("design:returntype", Promise)
], MemorySingleCache.prototype, "fetchMaybe", null);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9taXNjL2NhY2hlLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgKiBhcyBSZWRpcyBmcm9tICdpb3JlZGlzJztcbmltcG9ydCB7IGJpbmRUaGlzIH0gZnJvbSAnQC9kZWNvcmF0b3JzLmpzJztcblxuZXhwb3J0IGNsYXNzIFJlZGlzS1ZDYWNoZTxUPiB7XG5cdHByaXZhdGUgcmVhZG9ubHkgbGlmZXRpbWU6IG51bWJlcjtcblx0cHJpdmF0ZSByZWFkb25seSBtZW1vcnlDYWNoZTogTWVtb3J5S1ZDYWNoZTxUPjtcblx0cHJpdmF0ZSByZWFkb25seSBmZXRjaGVyOiAoa2V5OiBzdHJpbmcpID0+IFByb21pc2U8VD47XG5cdHByaXZhdGUgcmVhZG9ubHkgdG9SZWRpc0NvbnZlcnRlcjogKHZhbHVlOiBUKSA9PiBzdHJpbmc7XG5cdHByaXZhdGUgcmVhZG9ubHkgZnJvbVJlZGlzQ29udmVydGVyOiAodmFsdWU6IHN0cmluZykgPT4gVCB8IHVuZGVmaW5lZDtcblxuXHRjb25zdHJ1Y3Rvcihcblx0XHRwcml2YXRlIHJlZGlzQ2xpZW50OiBSZWRpcy5SZWRpcyxcblx0XHRwcml2YXRlIG5hbWU6IHN0cmluZyxcblx0XHRvcHRzOiB7XG5cdFx0XHRsaWZldGltZTogUmVkaXNLVkNhY2hlPFQ+WydsaWZldGltZSddO1xuXHRcdFx0bWVtb3J5Q2FjaGVMaWZldGltZTogbnVtYmVyO1xuXHRcdFx0ZmV0Y2hlcjogUmVkaXNLVkNhY2hlPFQ+WydmZXRjaGVyJ107XG5cdFx0XHR0b1JlZGlzQ29udmVydGVyOiBSZWRpc0tWQ2FjaGU8VD5bJ3RvUmVkaXNDb252ZXJ0ZXInXTtcblx0XHRcdGZyb21SZWRpc0NvbnZlcnRlcjogUmVkaXNLVkNhY2hlPFQ+Wydmcm9tUmVkaXNDb252ZXJ0ZXInXTtcblx0XHR9LFxuXHQpIHtcblx0XHR0aGlzLmxpZmV0aW1lID0gb3B0cy5saWZldGltZTtcblx0XHR0aGlzLm1lbW9yeUNhY2hlID0gbmV3IE1lbW9yeUtWQ2FjaGUob3B0cy5tZW1vcnlDYWNoZUxpZmV0aW1lKTtcblx0XHR0aGlzLmZldGNoZXIgPSBvcHRzLmZldGNoZXI7XG5cdFx0dGhpcy50b1JlZGlzQ29udmVydGVyID0gb3B0cy50b1JlZGlzQ29udmVydGVyO1xuXHRcdHRoaXMuZnJvbVJlZGlzQ29udmVydGVyID0gb3B0cy5mcm9tUmVkaXNDb252ZXJ0ZXI7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIHNldChrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPHZvaWQ+IHtcblx0XHR0aGlzLm1lbW9yeUNhY2hlLnNldChrZXksIHZhbHVlKTtcblx0XHRpZiAodGhpcy5saWZldGltZSA9PT0gSW5maW5pdHkpIHtcblx0XHRcdGF3YWl0IHRoaXMucmVkaXNDbGllbnQuc2V0KFxuXHRcdFx0XHRga3ZjYWNoZToke3RoaXMubmFtZX06JHtrZXl9YCxcblx0XHRcdFx0dGhpcy50b1JlZGlzQ29udmVydGVyKHZhbHVlKSxcblx0XHRcdCk7XG5cdFx0fSBlbHNlIHtcblx0XHRcdGF3YWl0IHRoaXMucmVkaXNDbGllbnQuc2V0KFxuXHRcdFx0XHRga3ZjYWNoZToke3RoaXMubmFtZX06JHtrZXl9YCxcblx0XHRcdFx0dGhpcy50b1JlZGlzQ29udmVydGVyKHZhbHVlKSxcblx0XHRcdFx0J0VYJywgTWF0aC5yb3VuZCh0aGlzLmxpZmV0aW1lIC8gMTAwMCksXG5cdFx0XHQpO1xuXHRcdH1cblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgZ2V0KGtleTogc3RyaW5nKTogUHJvbWlzZTxUIHwgdW5kZWZpbmVkPiB7XG5cdFx0Y29uc3QgbWVtb3J5Q2FjaGVkID0gdGhpcy5tZW1vcnlDYWNoZS5nZXQoa2V5KTtcblx0XHRpZiAobWVtb3J5Q2FjaGVkICE9PSB1bmRlZmluZWQpIHJldHVybiBtZW1vcnlDYWNoZWQ7XG5cblx0XHRjb25zdCBjYWNoZWQgPSBhd2FpdCB0aGlzLnJlZGlzQ2xpZW50LmdldChga3ZjYWNoZToke3RoaXMubmFtZX06JHtrZXl9YCk7XG5cdFx0aWYgKGNhY2hlZCA9PSBudWxsKSByZXR1cm4gdW5kZWZpbmVkO1xuXG5cdFx0Y29uc3QgdmFsdWUgPSB0aGlzLmZyb21SZWRpc0NvbnZlcnRlcihjYWNoZWQpO1xuXHRcdGlmICh2YWx1ZSAhPT0gdW5kZWZpbmVkKSB7XG5cdFx0XHR0aGlzLm1lbW9yeUNhY2hlLnNldChrZXksIHZhbHVlKTtcblx0XHR9XG5cblx0XHRyZXR1cm4gdmFsdWU7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIGRlbGV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD4ge1xuXHRcdHRoaXMubWVtb3J5Q2FjaGUuZGVsZXRlKGtleSk7XG5cdFx0YXdhaXQgdGhpcy5yZWRpc0NsaWVudC5kZWwoYGt2Y2FjaGU6JHt0aGlzLm5hbWV9OiR7a2V5fWApO1xuXHR9XG5cblx0LyoqXG5cdCAqIOOCreODo+ODg+OCt+ODpeOBjOOBguOCjOOBsOOBneOCjOOCkui/lOOBl+OAgeeEoeOBkeOCjOOBsGZldGNoZXLjgpLlkbzjgbPlh7rjgZfjgabntZDmnpzjgpLjgq3jg6Pjg4Pjgrfjg6Um6L+U44GX44G+44GZXG5cdCAqIFRoaXMgYXdhaXRzIHRoZSBjYWxsIHRvIFJlZGlzIHRvIGVuc3VyZSB0aGF0IHRoZSB3cml0ZSBzdWNjZWVkZWQsIHdoaWNoIGlzIGltcG9ydGFudCBmb3IgYSBmZXcgcmVhc29uczpcblx0ICogICAqIE90aGVyIGNvZGUgdXNlcyB0aGlzIHRvIHN5bmNocm9uaXplIGNoYW5nZXMgYmV0d2VlbiB3b3JrZXIgcHJvY2Vzc2VzLiBBIGZhaWxlZCB3cml0ZSBjYW4gaW50ZXJuYWxseSBkZS1zeW5jIHRoZSBjbHVzdGVyLlxuXHQgKiAgICogV2l0aG91dCBhbiBgYXdhaXRgLCBjb25zZWN1dGl2ZSBjYWxscyBjb3VsZCByYWNlLiBBbiB1bmx1Y2t5IHJhY2UgY291bGQgcmVzdWx0IGluIHRoZSBvbGRlciB3cml0ZSBvdmVyd3JpdGluZyB0aGUgbmV3ZXIgdmFsdWUuXG5cdCAqICAgKiBOb3QgYXdhaXRpbmcgaGVyZSBtYWtlcyB0aGUgZW50aXJlIGNhY2hlIG5vbi1jb25zaXN0ZW50LiBUaGUgcHJldmVudHMgbWFueSBwb3NzaWJsZSB1c2VzLlxuXHQgKi9cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyBmZXRjaChrZXk6IHN0cmluZyk6IFByb21pc2U8VD4ge1xuXHRcdGNvbnN0IGNhY2hlZFZhbHVlID0gYXdhaXQgdGhpcy5nZXQoa2V5KTtcblx0XHRpZiAoY2FjaGVkVmFsdWUgIT09IHVuZGVmaW5lZCkge1xuXHRcdFx0Ly8gQ2FjaGUgSElUXG5cdFx0XHRyZXR1cm4gY2FjaGVkVmFsdWU7XG5cdFx0fVxuXG5cdFx0Ly8gQ2FjaGUgTUlTU1xuXHRcdGNvbnN0IHZhbHVlID0gYXdhaXQgdGhpcy5mZXRjaGVyKGtleSk7XG5cdFx0YXdhaXQgdGhpcy5zZXQoa2V5LCB2YWx1ZSk7XG5cdFx0cmV0dXJuIHZhbHVlO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyByZWZyZXNoKGtleTogc3RyaW5nKSB7XG5cdFx0Y29uc3QgdmFsdWUgPSBhd2FpdCB0aGlzLmZldGNoZXIoa2V5KTtcblx0XHRhd2FpdCB0aGlzLnNldChrZXksIHZhbHVlKTtcblxuXHRcdC8vIFRPRE86IOOCpOODmeODs+ODiOeZuuihjOOBl+OBpuS7luODl+ODreOCu+OCueOBruODoeODouODquOCreODo+ODg+OCt+ODpeOCguabtOaWsOOBp+OBjeOCi+OCiOOBhuOBq+OBmeOCi1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBnYygpIHtcblx0XHR0aGlzLm1lbW9yeUNhY2hlLmdjKCk7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGRpc3Bvc2UoKSB7XG5cdFx0dGhpcy5tZW1vcnlDYWNoZS5kaXNwb3NlKCk7XG5cdH1cbn1cblxuZXhwb3J0IGNsYXNzIFJlZGlzU2luZ2xlQ2FjaGU8VD4ge1xuXHRwcml2YXRlIHJlYWRvbmx5IGxpZmV0aW1lOiBudW1iZXI7XG5cdHByaXZhdGUgcmVhZG9ubHkgbWVtb3J5Q2FjaGU6IE1lbW9yeVNpbmdsZUNhY2hlPFQ+O1xuXHRwcml2YXRlIHJlYWRvbmx5IGZldGNoZXI6ICgpID0+IFByb21pc2U8VD47XG5cdHByaXZhdGUgcmVhZG9ubHkgdG9SZWRpc0NvbnZlcnRlcjogKHZhbHVlOiBUKSA9PiBzdHJpbmc7XG5cdHByaXZhdGUgcmVhZG9ubHkgZnJvbVJlZGlzQ29udmVydGVyOiAodmFsdWU6IHN0cmluZykgPT4gVCB8IHVuZGVmaW5lZDtcblxuXHRjb25zdHJ1Y3Rvcihcblx0XHRwcml2YXRlIHJlZGlzQ2xpZW50OiBSZWRpcy5SZWRpcyxcblx0XHRwcml2YXRlIG5hbWU6IHN0cmluZyxcblx0XHRvcHRzOiB7XG5cdFx0XHRsaWZldGltZTogbnVtYmVyO1xuXHRcdFx0bWVtb3J5Q2FjaGVMaWZldGltZTogbnVtYmVyO1xuXHRcdFx0ZmV0Y2hlcjogUmVkaXNTaW5nbGVDYWNoZTxUPlsnZmV0Y2hlciddO1xuXHRcdFx0dG9SZWRpc0NvbnZlcnRlcjogUmVkaXNTaW5nbGVDYWNoZTxUPlsndG9SZWRpc0NvbnZlcnRlciddO1xuXHRcdFx0ZnJvbVJlZGlzQ29udmVydGVyOiBSZWRpc1NpbmdsZUNhY2hlPFQ+Wydmcm9tUmVkaXNDb252ZXJ0ZXInXTtcblx0XHR9LFxuXHQpIHtcblx0XHR0aGlzLmxpZmV0aW1lID0gb3B0cy5saWZldGltZTtcblx0XHR0aGlzLm1lbW9yeUNhY2hlID0gbmV3IE1lbW9yeVNpbmdsZUNhY2hlKG9wdHMubWVtb3J5Q2FjaGVMaWZldGltZSk7XG5cdFx0dGhpcy5mZXRjaGVyID0gb3B0cy5mZXRjaGVyO1xuXHRcdHRoaXMudG9SZWRpc0NvbnZlcnRlciA9IG9wdHMudG9SZWRpc0NvbnZlcnRlcjtcblx0XHR0aGlzLmZyb21SZWRpc0NvbnZlcnRlciA9IG9wdHMuZnJvbVJlZGlzQ29udmVydGVyO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyBzZXQodmFsdWU6IFQpOiBQcm9taXNlPHZvaWQ+IHtcblx0XHR0aGlzLm1lbW9yeUNhY2hlLnNldCh2YWx1ZSk7XG5cdFx0aWYgKHRoaXMubGlmZXRpbWUgPT09IEluZmluaXR5KSB7XG5cdFx0XHRhd2FpdCB0aGlzLnJlZGlzQ2xpZW50LnNldChcblx0XHRcdFx0YHNpbmdsZWNhY2hlOiR7dGhpcy5uYW1lfWAsXG5cdFx0XHRcdHRoaXMudG9SZWRpc0NvbnZlcnRlcih2YWx1ZSksXG5cdFx0XHQpO1xuXHRcdH0gZWxzZSB7XG5cdFx0XHRhd2FpdCB0aGlzLnJlZGlzQ2xpZW50LnNldChcblx0XHRcdFx0YHNpbmdsZWNhY2hlOiR7dGhpcy5uYW1lfWAsXG5cdFx0XHRcdHRoaXMudG9SZWRpc0NvbnZlcnRlcih2YWx1ZSksXG5cdFx0XHRcdCdFWCcsIE1hdGgucm91bmQodGhpcy5saWZldGltZSAvIDEwMDApLFxuXHRcdFx0KTtcblx0XHR9XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIGdldCgpOiBQcm9taXNlPFQgfCB1bmRlZmluZWQ+IHtcblx0XHRjb25zdCBtZW1vcnlDYWNoZWQgPSB0aGlzLm1lbW9yeUNhY2hlLmdldCgpO1xuXHRcdGlmIChtZW1vcnlDYWNoZWQgIT09IHVuZGVmaW5lZCkgcmV0dXJuIG1lbW9yeUNhY2hlZDtcblxuXHRcdGNvbnN0IGNhY2hlZCA9IGF3YWl0IHRoaXMucmVkaXNDbGllbnQuZ2V0KGBzaW5nbGVjYWNoZToke3RoaXMubmFtZX1gKTtcblx0XHRpZiAoY2FjaGVkID09IG51bGwpIHJldHVybiB1bmRlZmluZWQ7XG5cblx0XHRjb25zdCB2YWx1ZSA9IHRoaXMuZnJvbVJlZGlzQ29udmVydGVyKGNhY2hlZCk7XG5cdFx0aWYgKHZhbHVlICE9PSB1bmRlZmluZWQpIHtcblx0XHRcdHRoaXMubWVtb3J5Q2FjaGUuc2V0KHZhbHVlKTtcblx0XHR9XG5cblx0XHRyZXR1cm4gdmFsdWU7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIGRlbGV0ZSgpOiBQcm9taXNlPHZvaWQ+IHtcblx0XHR0aGlzLm1lbW9yeUNhY2hlLmRlbGV0ZSgpO1xuXHRcdGF3YWl0IHRoaXMucmVkaXNDbGllbnQuZGVsKGBzaW5nbGVjYWNoZToke3RoaXMubmFtZX1gKTtcblx0fVxuXG5cdC8qKlxuXHQgKiDjgq3jg6Pjg4Pjgrfjg6XjgYzjgYLjgozjgbDjgZ3jgozjgpLov5TjgZfjgIHnhKHjgZHjgozjgbBmZXRjaGVy44KS5ZG844Gz5Ye644GX44Gm57WQ5p6c44KS44Kt44Oj44OD44K344OlJui/lOOBl+OBvuOBmVxuXHQgKiBUaGlzIGF3YWl0cyB0aGUgY2FsbCB0byBSZWRpcyB0byBlbnN1cmUgdGhhdCB0aGUgd3JpdGUgc3VjY2VlZGVkLCB3aGljaCBpcyBpbXBvcnRhbnQgZm9yIGEgZmV3IHJlYXNvbnM6XG5cdCAqICAgKiBPdGhlciBjb2RlIHVzZXMgdGhpcyB0byBzeW5jaHJvbml6ZSBjaGFuZ2VzIGJldHdlZW4gd29ya2VyIHByb2Nlc3Nlcy4gQSBmYWlsZWQgd3JpdGUgY2FuIGludGVybmFsbHkgZGUtc3luYyB0aGUgY2x1c3Rlci5cblx0ICogICAqIFdpdGhvdXQgYW4gYGF3YWl0YCwgY29uc2VjdXRpdmUgY2FsbHMgY291bGQgcmFjZS4gQW4gdW5sdWNreSByYWNlIGNvdWxkIHJlc3VsdCBpbiB0aGUgb2xkZXIgd3JpdGUgb3ZlcndyaXRpbmcgdGhlIG5ld2VyIHZhbHVlLlxuXHQgKiAgICogTm90IGF3YWl0aW5nIGhlcmUgbWFrZXMgdGhlIGVudGlyZSBjYWNoZSBub24tY29uc2lzdGVudC4gVGhlIHByZXZlbnRzIG1hbnkgcG9zc2libGUgdXNlcy5cblx0ICovXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgZmV0Y2goKTogUHJvbWlzZTxUPiB7XG5cdFx0Y29uc3QgY2FjaGVkVmFsdWUgPSBhd2FpdCB0aGlzLmdldCgpO1xuXHRcdGlmIChjYWNoZWRWYWx1ZSAhPT0gdW5kZWZpbmVkKSB7XG5cdFx0XHQvLyBDYWNoZSBISVRcblx0XHRcdHJldHVybiBjYWNoZWRWYWx1ZTtcblx0XHR9XG5cblx0XHQvLyBDYWNoZSBNSVNTXG5cdFx0Y29uc3QgdmFsdWUgPSBhd2FpdCB0aGlzLmZldGNoZXIoKTtcblx0XHRhd2FpdCB0aGlzLnNldCh2YWx1ZSk7XG5cdFx0cmV0dXJuIHZhbHVlO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyByZWZyZXNoKCkge1xuXHRcdGNvbnN0IHZhbHVlID0gYXdhaXQgdGhpcy5mZXRjaGVyKCk7XG5cdFx0YXdhaXQgdGhpcy5zZXQodmFsdWUpO1xuXG5cdFx0Ly8gVE9ETzog44Kk44OZ44Oz44OI55m66KGM44GX44Gm5LuW44OX44Ot44K744K544Gu44Oh44Oi44Oq44Kt44Oj44OD44K344Ol44KC5pu05paw44Gn44GN44KL44KI44GG44Gr44GZ44KLXG5cdH1cbn1cblxuLy8gVE9ETzog44Oh44Oi44Oq56+A57SE44Gu44Gf44KB44GC44G+44KK5Y+C54Wn44GV44KM44Gq44GE44Kt44O844KS5a6a5pyf55qE44Gr5YmK6Zmk44Gn44GN44KL44KI44GG44Gr44GZ44KL77yfXG5cbmV4cG9ydCBjbGFzcyBNZW1vcnlLVkNhY2hlPFQ+IHtcblx0cHJpdmF0ZSByZWFkb25seSBjYWNoZSA9IG5ldyBNYXA8c3RyaW5nLCB7IGRhdGU6IG51bWJlcjsgdmFsdWU6IFQ7IH0+KCk7XG5cdHByaXZhdGUgcmVhZG9ubHkgZ2NJbnRlcnZhbEhhbmRsZSA9IHNldEludGVydmFsKCgpID0+IHRoaXMuZ2MoKSwgMTAwMCAqIDYwICogMyk7IC8vIDNtXG5cblx0Y29uc3RydWN0b3IoXG5cdFx0cHJpdmF0ZSByZWFkb25seSBsaWZldGltZTogbnVtYmVyLFxuXHQpIHt9XG5cblx0QGJpbmRUaGlzXG5cdC8qKlxuXHQgKiBNYXDjgavjgq3jg6Pjg4Pjgrfjg6XjgpLjgrvjg4Pjg4jjgZfjgb7jgZlcblx0ICogQGRlcHJlY2F0ZWQg44GT44KM44KS55u05o6l5ZG844Gz5Ye644GZ44G544GN44Gn44Gv44Gq44GE44CCSW50ZXJuYWxFdmVudOOBquOBqeOBp+WkieabtOOCkuWFqOOBpuOBruODl+ODreOCu+OCuS/jg57jgrfjg7PjgavpgJrnn6XjgZnjgovjgbnjgY1cblx0ICovXG5cdHB1YmxpYyBzZXQoa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogdm9pZCB7XG5cdFx0dGhpcy5jYWNoZS5zZXQoa2V5LCB7XG5cdFx0XHRkYXRlOiBEYXRlLm5vdygpLFxuXHRcdFx0dmFsdWUsXG5cdFx0fSk7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGdldChrZXk6IHN0cmluZyk6IFQgfCB1bmRlZmluZWQge1xuXHRcdGNvbnN0IGNhY2hlZCA9IHRoaXMuY2FjaGUuZ2V0KGtleSk7XG5cdFx0aWYgKGNhY2hlZCA9PSBudWxsKSByZXR1cm4gdW5kZWZpbmVkO1xuXHRcdGlmICgoRGF0ZS5ub3coKSAtIGNhY2hlZC5kYXRlKSA+IHRoaXMubGlmZXRpbWUpIHtcblx0XHRcdHRoaXMuY2FjaGUuZGVsZXRlKGtleSk7XG5cdFx0XHRyZXR1cm4gdW5kZWZpbmVkO1xuXHRcdH1cblx0XHRyZXR1cm4gY2FjaGVkLnZhbHVlO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBkZWxldGUoa2V5OiBzdHJpbmcpOiB2b2lkIHtcblx0XHR0aGlzLmNhY2hlLmRlbGV0ZShrZXkpO1xuXHR9XG5cblx0LyoqXG5cdCAqIOOCreODo+ODg+OCt+ODpeOBjOOBguOCjOOBsOOBneOCjOOCkui/lOOBl+OAgeeEoeOBkeOCjOOBsGZldGNoZXLjgpLlkbzjgbPlh7rjgZfjgabntZDmnpzjgpLjgq3jg6Pjg4Pjgrfjg6Um6L+U44GX44G+44GZXG5cdCAqIG9wdGlvbmFsOiDjgq3jg6Pjg4Pjgrfjg6XjgYzlrZjlnKjjgZfjgabjgoJ2YWxpZGF0b3LjgadmYWxzZeOCkui/lOOBmeOBqOOCreODo+ODg+OCt+ODpeeEoeWKueaJseOBhOOBq+OBl+OBvuOBmVxuXHQgKi9cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyBmZXRjaChrZXk6IHN0cmluZywgZmV0Y2hlcjogKCkgPT4gUHJvbWlzZTxUPiwgdmFsaWRhdG9yPzogKGNhY2hlZFZhbHVlOiBUKSA9PiBib29sZWFuKTogUHJvbWlzZTxUPiB7XG5cdFx0Y29uc3QgY2FjaGVkVmFsdWUgPSB0aGlzLmdldChrZXkpO1xuXHRcdGlmIChjYWNoZWRWYWx1ZSAhPT0gdW5kZWZpbmVkKSB7XG5cdFx0XHRpZiAodmFsaWRhdG9yKSB7XG5cdFx0XHRcdGlmICh2YWxpZGF0b3IoY2FjaGVkVmFsdWUpKSB7XG5cdFx0XHRcdFx0Ly8gQ2FjaGUgSElUXG5cdFx0XHRcdFx0cmV0dXJuIGNhY2hlZFZhbHVlO1xuXHRcdFx0XHR9XG5cdFx0XHR9IGVsc2Uge1xuXHRcdFx0XHQvLyBDYWNoZSBISVRcblx0XHRcdFx0cmV0dXJuIGNhY2hlZFZhbHVlO1xuXHRcdFx0fVxuXHRcdH1cblxuXHRcdC8vIENhY2hlIE1JU1Ncblx0XHRjb25zdCB2YWx1ZSA9IGF3YWl0IGZldGNoZXIoKTtcblx0XHR0aGlzLnNldChrZXksIHZhbHVlKTtcblx0XHRyZXR1cm4gdmFsdWU7XG5cdH1cblxuXHQvKipcblx0ICog44Kt44Oj44OD44K344Ol44GM44GC44KM44Gw44Gd44KM44KS6L+U44GX44CB54Sh44GR44KM44GwZmV0Y2hlcuOCkuWRvOOBs+WHuuOBl+OBpue1kOaenOOCkuOCreODo+ODg+OCt+ODpSbov5TjgZfjgb7jgZlcblx0ICogb3B0aW9uYWw6IOOCreODo+ODg+OCt+ODpeOBjOWtmOWcqOOBl+OBpuOCgnZhbGlkYXRvcuOBp2ZhbHNl44KS6L+U44GZ44Go44Kt44Oj44OD44K344Ol54Sh5Yq55omx44GE44Gr44GX44G+44GZXG5cdCAqL1xuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIGZldGNoTWF5YmUoa2V5OiBzdHJpbmcsIGZldGNoZXI6ICgpID0+IFByb21pc2U8VCB8IHVuZGVmaW5lZD4sIHZhbGlkYXRvcj86IChjYWNoZWRWYWx1ZTogVCkgPT4gYm9vbGVhbik6IFByb21pc2U8VCB8IHVuZGVmaW5lZD4ge1xuXHRcdGNvbnN0IGNhY2hlZFZhbHVlID0gdGhpcy5nZXQoa2V5KTtcblx0XHRpZiAoY2FjaGVkVmFsdWUgIT09IHVuZGVmaW5lZCkge1xuXHRcdFx0aWYgKHZhbGlkYXRvcikge1xuXHRcdFx0XHRpZiAodmFsaWRhdG9yKGNhY2hlZFZhbHVlKSkge1xuXHRcdFx0XHRcdC8vIENhY2hlIEhJVFxuXHRcdFx0XHRcdHJldHVybiBjYWNoZWRWYWx1ZTtcblx0XHRcdFx0fVxuXHRcdFx0fSBlbHNlIHtcblx0XHRcdFx0Ly8gQ2FjaGUgSElUXG5cdFx0XHRcdHJldHVybiBjYWNoZWRWYWx1ZTtcblx0XHRcdH1cblx0XHR9XG5cblx0XHQvLyBDYWNoZSBNSVNTXG5cdFx0Y29uc3QgdmFsdWUgPSBhd2FpdCBmZXRjaGVyKCk7XG5cdFx0aWYgKHZhbHVlICE9PSB1bmRlZmluZWQpIHtcblx0XHRcdHRoaXMuc2V0KGtleSwgdmFsdWUpO1xuXHRcdH1cblx0XHRyZXR1cm4gdmFsdWU7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGdjKCk6IHZvaWQge1xuXHRcdGNvbnN0IG5vdyA9IERhdGUubm93KCk7XG5cblx0XHRmb3IgKGNvbnN0IFtrZXksIHsgZGF0ZSB9XSBvZiB0aGlzLmNhY2hlLmVudHJpZXMoKSkge1xuXHRcdFx0Ly8gVGhlIG1hcCBpcyBvcmRlcmVkIGZyb20gb2xkZXN0IHRvIHlvdW5nZXN0LlxuXHRcdFx0Ly8gV2UgY2FuIHN0b3Agb25jZSB3ZSBmaW5kIGFuIGVudHJ5IHRoYXQncyBzdGlsbCBhY3RpdmUsIGJlY2F1c2UgYWxsIGZvbGxvd2luZyBlbnRyaWVzIG11c3QgKmFsc28qIGJlIGFjdGl2ZS5cblx0XHRcdGNvbnN0IGFnZSA9IG5vdyAtIGRhdGU7XG5cdFx0XHRpZiAoYWdlIDwgdGhpcy5saWZldGltZSkgYnJlYWs7XG5cblx0XHRcdHRoaXMuY2FjaGUuZGVsZXRlKGtleSk7XG5cdFx0fVxuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBkaXNwb3NlKCk6IHZvaWQge1xuXHRcdGNsZWFySW50ZXJ2YWwodGhpcy5nY0ludGVydmFsSGFuZGxlKTtcblx0fVxuXG5cdHB1YmxpYyBnZXQgZW50cmllcygpIHtcblx0XHRyZXR1cm4gdGhpcy5jYWNoZS5lbnRyaWVzKCk7XG5cdH1cbn1cblxuZXhwb3J0IGNsYXNzIE1lbW9yeVNpbmdsZUNhY2hlPFQ+IHtcblx0cHJpdmF0ZSBjYWNoZWRBdDogbnVtYmVyIHwgbnVsbCA9IG51bGw7XG5cdHByaXZhdGUgdmFsdWU6IFQgfCB1bmRlZmluZWQ7XG5cblx0Y29uc3RydWN0b3IoXG5cdFx0cHJpdmF0ZSBsaWZldGltZTogbnVtYmVyLFxuXHQpIHt9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBzZXQodmFsdWU6IFQpOiB2b2lkIHtcblx0XHR0aGlzLmNhY2hlZEF0ID0gRGF0ZS5ub3coKTtcblx0XHR0aGlzLnZhbHVlID0gdmFsdWU7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGdldCgpOiBUIHwgdW5kZWZpbmVkIHtcblx0XHRpZiAodGhpcy5jYWNoZWRBdCA9PSBudWxsKSByZXR1cm4gdW5kZWZpbmVkO1xuXHRcdGlmICgoRGF0ZS5ub3coKSAtIHRoaXMuY2FjaGVkQXQpID4gdGhpcy5saWZldGltZSkge1xuXHRcdFx0dGhpcy52YWx1ZSA9IHVuZGVmaW5lZDtcblx0XHRcdHRoaXMuY2FjaGVkQXQgPSBudWxsO1xuXHRcdFx0cmV0dXJuIHVuZGVmaW5lZDtcblx0XHR9XG5cdFx0cmV0dXJuIHRoaXMudmFsdWU7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGRlbGV0ZSgpIHtcblx0XHR0aGlzLnZhbHVlID0gdW5kZWZpbmVkO1xuXHRcdHRoaXMuY2FjaGVkQXQgPSBudWxsO1xuXHR9XG5cblx0LyoqXG5cdCAqIOOCreODo+ODg+OCt+ODpeOBjOOBguOCjOOBsOOBneOCjOOCkui/lOOBl+OAgeeEoeOBkeOCjOOBsGZldGNoZXLjgpLlkbzjgbPlh7rjgZfjgabntZDmnpzjgpLjgq3jg6Pjg4Pjgrfjg6Um6L+U44GX44G+44GZXG5cdCAqIG9wdGlvbmFsOiDjgq3jg6Pjg4Pjgrfjg6XjgYzlrZjlnKjjgZfjgabjgoJ2YWxpZGF0b3LjgadmYWxzZeOCkui/lOOBmeOBqOOCreODo+ODg+OCt+ODpeeEoeWKueaJseOBhOOBq+OBl+OBvuOBmVxuXHQgKi9cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyBmZXRjaChmZXRjaGVyOiAoKSA9PiBQcm9taXNlPFQ+LCB2YWxpZGF0b3I/OiAoY2FjaGVkVmFsdWU6IFQpID0+IGJvb2xlYW4pOiBQcm9taXNlPFQ+IHtcblx0XHRjb25zdCBjYWNoZWRWYWx1ZSA9IHRoaXMuZ2V0KCk7XG5cdFx0aWYgKGNhY2hlZFZhbHVlICE9PSB1bmRlZmluZWQpIHtcblx0XHRcdGlmICh2YWxpZGF0b3IpIHtcblx0XHRcdFx0aWYgKHZhbGlkYXRvcihjYWNoZWRWYWx1ZSkpIHtcblx0XHRcdFx0XHQvLyBDYWNoZSBISVRcblx0XHRcdFx0XHRyZXR1cm4gY2FjaGVkVmFsdWU7XG5cdFx0XHRcdH1cblx0XHRcdH0gZWxzZSB7XG5cdFx0XHRcdC8vIENhY2hlIEhJVFxuXHRcdFx0XHRyZXR1cm4gY2FjaGVkVmFsdWU7XG5cdFx0XHR9XG5cdFx0fVxuXG5cdFx0Ly8gQ2FjaGUgTUlTU1xuXHRcdGNvbnN0IHZhbHVlID0gYXdhaXQgZmV0Y2hlcigpO1xuXHRcdHRoaXMuc2V0KHZhbHVlKTtcblx0XHRyZXR1cm4gdmFsdWU7XG5cdH1cblxuXHQvKipcblx0ICog44Kt44Oj44OD44K344Ol44GM44GC44KM44Gw44Gd44KM44KS6L+U44GX44CB54Sh44GR44KM44GwZmV0Y2hlcuOCkuWRvOOBs+WHuuOBl+OBpue1kOaenOOCkuOCreODo+ODg+OCt+ODpSbov5TjgZfjgb7jgZlcblx0ICogb3B0aW9uYWw6IOOCreODo+ODg+OCt+ODpeOBjOWtmOWcqOOBl+OBpuOCgnZhbGlkYXRvcuOBp2ZhbHNl44KS6L+U44GZ44Go44Kt44Oj44OD44K344Ol54Sh5Yq55omx44GE44Gr44GX44G+44GZXG5cdCAqL1xuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIGZldGNoTWF5YmUoZmV0Y2hlcjogKCkgPT4gUHJvbWlzZTxUIHwgdW5kZWZpbmVkPiwgdmFsaWRhdG9yPzogKGNhY2hlZFZhbHVlOiBUKSA9PiBib29sZWFuKTogUHJvbWlzZTxUIHwgdW5kZWZpbmVkPiB7XG5cdFx0Y29uc3QgY2FjaGVkVmFsdWUgPSB0aGlzLmdldCgpO1xuXHRcdGlmIChjYWNoZWRWYWx1ZSAhPT0gdW5kZWZpbmVkKSB7XG5cdFx0XHRpZiAodmFsaWRhdG9yKSB7XG5cdFx0XHRcdGlmICh2YWxpZGF0b3IoY2FjaGVkVmFsdWUpKSB7XG5cdFx0XHRcdFx0Ly8gQ2FjaGUgSElUXG5cdFx0XHRcdFx0cmV0dXJuIGNhY2hlZFZhbHVlO1xuXHRcdFx0XHR9XG5cdFx0XHR9IGVsc2Uge1xuXHRcdFx0XHQvLyBDYWNoZSBISVRcblx0XHRcdFx0cmV0dXJuIGNhY2hlZFZhbHVlO1xuXHRcdFx0fVxuXHRcdH1cblxuXHRcdC8vIENhY2hlIE1JU1Ncblx0XHRjb25zdCB2YWx1ZSA9IGF3YWl0IGZldGNoZXIoKTtcblx0XHRpZiAodmFsdWUgIT09IHVuZGVmaW5lZCkge1xuXHRcdFx0dGhpcy5zZXQodmFsdWUpO1xuXHRcdH1cblx0XHRyZXR1cm4gdmFsdWU7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJiaW5kVGhpcyIsIlJlZGlzS1ZDYWNoZSIsImxpZmV0aW1lIiwibWVtb3J5Q2FjaGUiLCJmZXRjaGVyIiwidG9SZWRpc0NvbnZlcnRlciIsImZyb21SZWRpc0NvbnZlcnRlciIsInJlZGlzQ2xpZW50IiwibmFtZSIsIm9wdHMiLCJNZW1vcnlLVkNhY2hlIiwibWVtb3J5Q2FjaGVMaWZldGltZSIsInNldCIsImtleSIsInZhbHVlIiwiSW5maW5pdHkiLCJNYXRoIiwicm91bmQiLCJnZXQiLCJtZW1vcnlDYWNoZWQiLCJ1bmRlZmluZWQiLCJjYWNoZWQiLCJkZWxldGUiLCJkZWwiLCJmZXRjaCIsImNhY2hlZFZhbHVlIiwicmVmcmVzaCIsImdjIiwiZGlzcG9zZSIsIlJlZGlzU2luZ2xlQ2FjaGUiLCJNZW1vcnlTaW5nbGVDYWNoZSIsImNhY2hlIiwiTWFwIiwiZ2NJbnRlcnZhbEhhbmRsZSIsInNldEludGVydmFsIiwiZGF0ZSIsIkRhdGUiLCJub3ciLCJ2YWxpZGF0b3IiLCJmZXRjaE1heWJlIiwiZW50cmllcyIsImFnZSIsImNsZWFySW50ZXJ2YWwiLCJjYWNoZWRBdCJdLCJtYXBwaW5ncyI6IkFBQUE7OztDQUdDOzs7Ozs7Ozs7QUFHRCxTQUFTQSxRQUFRLFFBQVEsbUJBQWtCO0FBRTNDLE9BQU8sTUFBTUM7OztJQUNLQyxTQUFpQjtJQUNqQkMsWUFBOEI7SUFDOUJDLFFBQXFDO0lBQ3JDQyxpQkFBdUM7SUFDdkNDLG1CQUFxRDtJQUV0RSxZQUNDLEFBQVFDLFdBQXdCLEVBQ2hDLEFBQVFDLElBQVksRUFDcEJDLElBTUMsQ0FDQTthQVRPRixjQUFBQTthQUNBQyxPQUFBQTtRQVNSLElBQUksQ0FBQ04sUUFBUSxHQUFHTyxLQUFLUCxRQUFRO1FBQzdCLElBQUksQ0FBQ0MsV0FBVyxHQUFHLElBQUlPLGNBQWNELEtBQUtFLG1CQUFtQjtRQUM3RCxJQUFJLENBQUNQLE9BQU8sR0FBR0ssS0FBS0wsT0FBTztRQUMzQixJQUFJLENBQUNDLGdCQUFnQixHQUFHSSxLQUFLSixnQkFBZ0I7UUFDN0MsSUFBSSxDQUFDQyxrQkFBa0IsR0FBR0csS0FBS0gsa0JBQWtCO0lBQ2xEO0lBRUEsTUFDYU0sSUFBSUMsR0FBVyxFQUFFQyxLQUFRLEVBQWlCO1FBQ3RELElBQUksQ0FBQ1gsV0FBVyxDQUFDUyxHQUFHLENBQUNDLEtBQUtDO1FBQzFCLElBQUksSUFBSSxDQUFDWixRQUFRLEtBQUthLFVBQVU7WUFDL0IsTUFBTSxJQUFJLENBQUNSLFdBQVcsQ0FBQ0ssR0FBRyxDQUN6QixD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