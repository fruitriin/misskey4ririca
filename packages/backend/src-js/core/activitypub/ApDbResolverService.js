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
import { MemoryKVCache } from "../../misc/cache.js";
import { CacheService } from "../CacheService.js";
import { UtilityService } from "../UtilityService.js";
import { bindThis } from "../../decorators.js";
import { getApId } from "./type.js";
import { ApPersonService } from "./models/ApPersonService.js";
export class ApDbResolverService {
    config;
    usersRepository;
    notesRepository;
    userPublickeysRepository;
    cacheService;
    apPersonService;
    utilityService;
    publicKeyCache;
    publicKeyByUserIdCache;
    constructor(config, usersRepository, notesRepository, userPublickeysRepository, cacheService, apPersonService, utilityService){
        this.config = config;
        this.usersRepository = usersRepository;
        this.notesRepository = notesRepository;
        this.userPublickeysRepository = userPublickeysRepository;
        this.cacheService = cacheService;
        this.apPersonService = apPersonService;
        this.utilityService = utilityService;
        this.publicKeyCache = new MemoryKVCache(1000 * 60 * 60 * 12); // 12h
        this.publicKeyByUserIdCache = new MemoryKVCache(1000 * 60 * 60 * 12); // 12h
    }
    parseUri(value) {
        const separator = '/';
        const uri = new URL(getApId(value));
        if (this.utilityService.toPuny(uri.host) !== this.utilityService.toPuny(this.config.host)) {
            return {
                local: false,
                uri: uri.href
            };
        }
        const [, type, id, ...rest] = uri.pathname.split(separator);
        return {
            local: true,
            type,
            id,
            rest: rest.length === 0 ? undefined : rest.join(separator)
        };
    }
    /**
	 * AP Note => Misskey Note in DB
	 */ async getNoteFromApId(value) {
        const parsed = this.parseUri(value);
        if (parsed.local) {
            if (parsed.type !== 'notes') return null;
            return await this.notesRepository.findOneBy({
                id: parsed.id
            });
        } else {
            return await this.notesRepository.findOneBy({
                uri: parsed.uri
            });
        }
    }
    /**
	 * AP Person => Misskey User in DB
	 */ async getUserFromApId(value) {
        const parsed = this.parseUri(value);
        if (parsed.local) {
            if (parsed.type !== 'users') return null;
            return await this.cacheService.userByIdCache.fetchMaybe(parsed.id, ()=>this.usersRepository.findOneBy({
                    id: parsed.id,
                    isDeleted: false
                }).then((x)=>x ?? undefined)) ?? null;
        } else {
            return await this.cacheService.uriPersonCache.fetch(parsed.uri, ()=>this.usersRepository.findOneBy({
                    uri: parsed.uri,
                    isDeleted: false
                }));
        }
    }
    /**
	 * AP KeyId => Misskey User and Key
	 */ async getAuthUserFromKeyId(keyId) {
        const key = await this.publicKeyCache.fetch(keyId, async ()=>{
            const key = await this.userPublickeysRepository.findOneBy({
                keyId
            });
            if (key == null) return null;
            return key;
        }, (key)=>key != null);
        if (key == null) return null;
        const user = await this.cacheService.findUserById(key.userId).catch(()=>null);
        if (user == null) return null;
        if (user.isDeleted) return null;
        return {
            user,
            key
        };
    }
    /**
	 * AP Actor id => Misskey User and Key
	 */ async getAuthUserFromApId(uri) {
        const user = await this.apPersonService.resolvePerson(uri);
        if (user.isDeleted) return null;
        const key = await this.publicKeyByUserIdCache.fetch(user.id, ()=>this.userPublickeysRepository.findOneBy({
                userId: user.id
            }), (v)=>v != null);
        return {
            user,
            key
        };
    }
    dispose() {
        this.publicKeyCache.dispose();
        this.publicKeyByUserIdCache.dispose();
    }
    onApplicationShutdown(signal) {
        this.dispose();
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object
    ]),
    _ts_metadata("design:returntype", typeof UriParseResult === "undefined" ? Object : UriParseResult)
], ApDbResolverService.prototype, "parseUri", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], ApDbResolverService.prototype, "getNoteFromApId", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], ApDbResolverService.prototype, "getUserFromApId", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        String
    ]),
    _ts_metadata("design:returntype", Promise)
], ApDbResolverService.prototype, "getAuthUserFromKeyId", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        String
    ]),
    _ts_metadata("design:returntype", Promise)
], ApDbResolverService.prototype, "getAuthUserFromApId", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", []),
    _ts_metadata("design:returntype", void 0)
], ApDbResolverService.prototype, "dispose", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object
    ]),
    _ts_metadata("design:returntype", void 0)
], ApDbResolverService.prototype, "onApplicationShutdown", null);
ApDbResolverService = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.config)),
    _ts_param(1, Inject(DI.usersRepository)),
    _ts_param(2, Inject(DI.notesRepository)),
    _ts_param(3, Inject(DI.userPublickeysRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof Config === "undefined" ? Object : Config,
        typeof UsersRepository === "undefined" ? Object : UsersRepository,
        typeof NotesRepository === "undefined" ? Object : NotesRepository,
        typeof UserPublickeysRepository === "undefined" ? Object : UserPublickeysRepository,
        typeof CacheService === "undefined" ? Object : CacheService,
        typeof ApPersonService === "undefined" ? Object : ApPersonService,
        typeof UtilityService === "undefined" ? Object : UtilityService
    ])
], ApDbResolverService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uL3NyYy9jb3JlL2FjdGl2aXR5cHViL0FwRGJSZXNvbHZlclNlcnZpY2UudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEluamVjdCwgSW5qZWN0YWJsZSwgT25BcHBsaWNhdGlvblNodXRkb3duIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuaW1wb3J0IHR5cGUgeyBOb3Rlc1JlcG9zaXRvcnksIFVzZXJQdWJsaWNrZXlzUmVwb3NpdG9yeSwgVXNlcnNSZXBvc2l0b3J5IH0gZnJvbSAnQC9tb2RlbHMvXy5qcyc7XG5pbXBvcnQgdHlwZSB7IENvbmZpZyB9IGZyb20gJ0AvY29uZmlnLmpzJztcbmltcG9ydCB7IE1lbW9yeUtWQ2FjaGUgfSBmcm9tICdAL21pc2MvY2FjaGUuanMnO1xuaW1wb3J0IHR5cGUgeyBNaVVzZXJQdWJsaWNrZXkgfSBmcm9tICdAL21vZGVscy9Vc2VyUHVibGlja2V5LmpzJztcbmltcG9ydCB7IENhY2hlU2VydmljZSB9IGZyb20gJ0AvY29yZS9DYWNoZVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgVXRpbGl0eVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvVXRpbGl0eVNlcnZpY2UuanMnO1xuaW1wb3J0IHR5cGUgeyBNaU5vdGUgfSBmcm9tICdAL21vZGVscy9Ob3RlLmpzJztcbmltcG9ydCB7IGJpbmRUaGlzIH0gZnJvbSAnQC9kZWNvcmF0b3JzLmpzJztcbmltcG9ydCB7IE1pTG9jYWxVc2VyLCBNaVJlbW90ZVVzZXIgfSBmcm9tICdAL21vZGVscy9Vc2VyLmpzJztcbmltcG9ydCB7IGdldEFwSWQgfSBmcm9tICcuL3R5cGUuanMnO1xuaW1wb3J0IHsgQXBQZXJzb25TZXJ2aWNlIH0gZnJvbSAnLi9tb2RlbHMvQXBQZXJzb25TZXJ2aWNlLmpzJztcbmltcG9ydCB0eXBlIHsgSU9iamVjdCB9IGZyb20gJy4vdHlwZS5qcyc7XG5cbmV4cG9ydCB0eXBlIFVyaVBhcnNlUmVzdWx0ID0ge1xuXHQvKiogd2V0aGVyIHRoZSBVUkkgd2FzIGdlbmVyYXRlZCBieSB1cyAqL1xuXHRsb2NhbDogdHJ1ZTtcblx0LyoqIGlkIGluIERCICovXG5cdGlkOiBzdHJpbmc7XG5cdC8qKiBoaW50IG9mIHR5cGUsIGUuZy4gXCJub3Rlc1wiLCBcInVzZXJzXCIgKi9cblx0dHlwZTogc3RyaW5nO1xuXHQvKiogYW55IHJlbWFpbmluZyB0ZXh0IGFmdGVyIHR5cGUgYW5kIGlkLCBub3QgaW5jbHVkaW5nIHRoZSBzbGFzaCBhZnRlciBpZC4gdW5kZWZpbmVkIGlmIGVtcHR5ICovXG5cdHJlc3Q/OiBzdHJpbmc7XG59IHwge1xuXHQvKiogd2V0aGVyIHRoZSBVUkkgd2FzIGdlbmVyYXRlZCBieSB1cyAqL1xuXHRsb2NhbDogZmFsc2U7XG5cdC8qKiB1cmkgaW4gREIgKi9cblx0dXJpOiBzdHJpbmc7XG59O1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgY2xhc3MgQXBEYlJlc29sdmVyU2VydmljZSBpbXBsZW1lbnRzIE9uQXBwbGljYXRpb25TaHV0ZG93biB7XG5cdHByaXZhdGUgcHVibGljS2V5Q2FjaGU6IE1lbW9yeUtWQ2FjaGU8TWlVc2VyUHVibGlja2V5IHwgbnVsbD47XG5cdHByaXZhdGUgcHVibGljS2V5QnlVc2VySWRDYWNoZTogTWVtb3J5S1ZDYWNoZTxNaVVzZXJQdWJsaWNrZXkgfCBudWxsPjtcblxuXHRjb25zdHJ1Y3Rvcihcblx0XHRASW5qZWN0KERJLmNvbmZpZylcblx0XHRwcml2YXRlIGNvbmZpZzogQ29uZmlnLFxuXG5cdFx0QEluamVjdChESS51c2Vyc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSB1c2Vyc1JlcG9zaXRvcnk6IFVzZXJzUmVwb3NpdG9yeSxcblxuXHRcdEBJbmplY3QoREkubm90ZXNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgbm90ZXNSZXBvc2l0b3J5OiBOb3Rlc1JlcG9zaXRvcnksXG5cblx0XHRASW5qZWN0KERJLnVzZXJQdWJsaWNrZXlzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIHVzZXJQdWJsaWNrZXlzUmVwb3NpdG9yeTogVXNlclB1YmxpY2tleXNSZXBvc2l0b3J5LFxuXG5cdFx0cHJpdmF0ZSBjYWNoZVNlcnZpY2U6IENhY2hlU2VydmljZSxcblx0XHRwcml2YXRlIGFwUGVyc29uU2VydmljZTogQXBQZXJzb25TZXJ2aWNlLFxuXHRcdHByaXZhdGUgdXRpbGl0eVNlcnZpY2U6IFV0aWxpdHlTZXJ2aWNlLFxuXHQpIHtcblx0XHR0aGlzLnB1YmxpY0tleUNhY2hlID0gbmV3IE1lbW9yeUtWQ2FjaGU8TWlVc2VyUHVibGlja2V5IHwgbnVsbD4oMTAwMCAqIDYwICogNjAgKiAxMik7IC8vIDEyaFxuXHRcdHRoaXMucHVibGljS2V5QnlVc2VySWRDYWNoZSA9IG5ldyBNZW1vcnlLVkNhY2hlPE1pVXNlclB1YmxpY2tleSB8IG51bGw+KDEwMDAgKiA2MCAqIDYwICogMTIpOyAvLyAxMmhcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgcGFyc2VVcmkodmFsdWU6IHN0cmluZyB8IElPYmplY3QpOiBVcmlQYXJzZVJlc3VsdCB7XG5cdFx0Y29uc3Qgc2VwYXJhdG9yID0gJy8nO1xuXG5cdFx0Y29uc3QgdXJpID0gbmV3IFVSTChnZXRBcElkKHZhbHVlKSk7XG5cdFx0aWYgKHRoaXMudXRpbGl0eVNlcnZpY2UudG9QdW55KHVyaS5ob3N0KSAhPT0gdGhpcy51dGlsaXR5U2VydmljZS50b1B1bnkodGhpcy5jb25maWcuaG9zdCkpIHtcblx0XHRcdHJldHVybiB7IGxvY2FsOiBmYWxzZSwgdXJpOiB1cmkuaHJlZiB9O1xuXHRcdH1cblxuXHRcdGNvbnN0IFssIHR5cGUsIGlkLCAuLi5yZXN0XSA9IHVyaS5wYXRobmFtZS5zcGxpdChzZXBhcmF0b3IpO1xuXHRcdHJldHVybiB7XG5cdFx0XHRsb2NhbDogdHJ1ZSxcblx0XHRcdHR5cGUsXG5cdFx0XHRpZCxcblx0XHRcdHJlc3Q6IHJlc3QubGVuZ3RoID09PSAwID8gdW5kZWZpbmVkIDogcmVzdC5qb2luKHNlcGFyYXRvciksXG5cdFx0fTtcblx0fVxuXG5cdC8qKlxuXHQgKiBBUCBOb3RlID0+IE1pc3NrZXkgTm90ZSBpbiBEQlxuXHQgKi9cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyBnZXROb3RlRnJvbUFwSWQodmFsdWU6IHN0cmluZyB8IElPYmplY3QpOiBQcm9taXNlPE1pTm90ZSB8IG51bGw+IHtcblx0XHRjb25zdCBwYXJzZWQgPSB0aGlzLnBhcnNlVXJpKHZhbHVlKTtcblxuXHRcdGlmIChwYXJzZWQubG9jYWwpIHtcblx0XHRcdGlmIChwYXJzZWQudHlwZSAhPT0gJ25vdGVzJykgcmV0dXJuIG51bGw7XG5cblx0XHRcdHJldHVybiBhd2FpdCB0aGlzLm5vdGVzUmVwb3NpdG9yeS5maW5kT25lQnkoe1xuXHRcdFx0XHRpZDogcGFyc2VkLmlkLFxuXHRcdFx0fSk7XG5cdFx0fSBlbHNlIHtcblx0XHRcdHJldHVybiBhd2FpdCB0aGlzLm5vdGVzUmVwb3NpdG9yeS5maW5kT25lQnkoe1xuXHRcdFx0XHR1cmk6IHBhcnNlZC51cmksXG5cdFx0XHR9KTtcblx0XHR9XG5cdH1cblxuXHQvKipcblx0ICogQVAgUGVyc29uID0+IE1pc3NrZXkgVXNlciBpbiBEQlxuXHQgKi9cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyBnZXRVc2VyRnJvbUFwSWQodmFsdWU6IHN0cmluZyB8IElPYmplY3QpOiBQcm9taXNlPE1pTG9jYWxVc2VyIHwgTWlSZW1vdGVVc2VyIHwgbnVsbD4ge1xuXHRcdGNvbnN0IHBhcnNlZCA9IHRoaXMucGFyc2VVcmkodmFsdWUpO1xuXG5cdFx0aWYgKHBhcnNlZC5sb2NhbCkge1xuXHRcdFx0aWYgKHBhcnNlZC50eXBlICE9PSAndXNlcnMnKSByZXR1cm4gbnVsbDtcblxuXHRcdFx0cmV0dXJuIGF3YWl0IHRoaXMuY2FjaGVTZXJ2aWNlLnVzZXJCeUlkQ2FjaGUuZmV0Y2hNYXliZShcblx0XHRcdFx0cGFyc2VkLmlkLFxuXHRcdFx0XHQoKSA9PiB0aGlzLnVzZXJzUmVwb3NpdG9yeS5maW5kT25lQnkoeyBpZDogcGFyc2VkLmlkLCBpc0RlbGV0ZWQ6IGZhbHNlIH0pLnRoZW4oeCA9PiB4ID8/IHVuZGVmaW5lZCksXG5cdFx0XHQpIGFzIE1pTG9jYWxVc2VyIHwgdW5kZWZpbmVkID8/IG51bGw7XG5cdFx0fSBlbHNlIHtcblx0XHRcdHJldHVybiBhd2FpdCB0aGlzLmNhY2hlU2VydmljZS51cmlQZXJzb25DYWNoZS5mZXRjaChcblx0XHRcdFx0cGFyc2VkLnVyaSxcblx0XHRcdFx0KCkgPT4gdGhpcy51c2Vyc1JlcG9zaXRvcnkuZmluZE9uZUJ5KHsgdXJpOiBwYXJzZWQudXJpLCBpc0RlbGV0ZWQ6IGZhbHNlIH0pLFxuXHRcdFx0KSBhcyBNaVJlbW90ZVVzZXIgfCBudWxsO1xuXHRcdH1cblx0fVxuXG5cdC8qKlxuXHQgKiBBUCBLZXlJZCA9PiBNaXNza2V5IFVzZXIgYW5kIEtleVxuXHQgKi9cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyBnZXRBdXRoVXNlckZyb21LZXlJZChrZXlJZDogc3RyaW5nKTogUHJvbWlzZTx7XG5cdFx0dXNlcjogTWlSZW1vdGVVc2VyO1xuXHRcdGtleTogTWlVc2VyUHVibGlja2V5O1xuXHR9IHwgbnVsbD4ge1xuXHRcdGNvbnN0IGtleSA9IGF3YWl0IHRoaXMucHVibGljS2V5Q2FjaGUuZmV0Y2goa2V5SWQsIGFzeW5jICgpID0+IHtcblx0XHRcdGNvbnN0IGtleSA9IGF3YWl0IHRoaXMudXNlclB1YmxpY2tleXNSZXBvc2l0b3J5LmZpbmRPbmVCeSh7XG5cdFx0XHRcdGtleUlkLFxuXHRcdFx0fSk7XG5cblx0XHRcdGlmIChrZXkgPT0gbnVsbCkgcmV0dXJuIG51bGw7XG5cblx0XHRcdHJldHVybiBrZXk7XG5cdFx0fSwga2V5ID0+IGtleSAhPSBudWxsKTtcblxuXHRcdGlmIChrZXkgPT0gbnVsbCkgcmV0dXJuIG51bGw7XG5cblx0XHRjb25zdCB1c2VyID0gYXdhaXQgdGhpcy5jYWNoZVNlcnZpY2UuZmluZFVzZXJCeUlkKGtleS51c2VySWQpLmNhdGNoKCgpID0+IG51bGwpIGFzIE1pUmVtb3RlVXNlciB8IG51bGw7XG5cdFx0aWYgKHVzZXIgPT0gbnVsbCkgcmV0dXJuIG51bGw7XG5cdFx0aWYgKHVzZXIuaXNEZWxldGVkKSByZXR1cm4gbnVsbDtcblxuXHRcdHJldHVybiB7XG5cdFx0XHR1c2VyLFxuXHRcdFx0a2V5LFxuXHRcdH07XG5cdH1cblxuXHQvKipcblx0ICogQVAgQWN0b3IgaWQgPT4gTWlzc2tleSBVc2VyIGFuZCBLZXlcblx0ICovXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgZ2V0QXV0aFVzZXJGcm9tQXBJZCh1cmk6IHN0cmluZyk6IFByb21pc2U8e1xuXHRcdHVzZXI6IE1pUmVtb3RlVXNlcjtcblx0XHRrZXk6IE1pVXNlclB1YmxpY2tleSB8IG51bGw7XG5cdH0gfCBudWxsPiB7XG5cdFx0Y29uc3QgdXNlciA9IGF3YWl0IHRoaXMuYXBQZXJzb25TZXJ2aWNlLnJlc29sdmVQZXJzb24odXJpKSBhcyBNaVJlbW90ZVVzZXI7XG5cdFx0aWYgKHVzZXIuaXNEZWxldGVkKSByZXR1cm4gbnVsbDtcblxuXHRcdGNvbnN0IGtleSA9IGF3YWl0IHRoaXMucHVibGljS2V5QnlVc2VySWRDYWNoZS5mZXRjaChcblx0XHRcdHVzZXIuaWQsXG5cdFx0XHQoKSA9PiB0aGlzLnVzZXJQdWJsaWNrZXlzUmVwb3NpdG9yeS5maW5kT25lQnkoeyB1c2VySWQ6IHVzZXIuaWQgfSksXG5cdFx0XHR2ID0+IHYgIT0gbnVsbCxcblx0XHQpO1xuXG5cdFx0cmV0dXJuIHtcblx0XHRcdHVzZXIsXG5cdFx0XHRrZXksXG5cdFx0fTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgZGlzcG9zZSgpOiB2b2lkIHtcblx0XHR0aGlzLnB1YmxpY0tleUNhY2hlLmRpc3Bvc2UoKTtcblx0XHR0aGlzLnB1YmxpY0tleUJ5VXNlcklkQ2FjaGUuZGlzcG9zZSgpO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBvbkFwcGxpY2F0aW9uU2h1dGRvd24oc2lnbmFsPzogc3RyaW5nIHwgdW5kZWZpbmVkKTogdm9pZCB7XG5cdFx0dGhpcy5kaXNwb3NlKCk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJJbmplY3QiLCJJbmplY3RhYmxlIiwiREkiLCJNZW1vcnlLVkNhY2hlIiwiQ2FjaGVTZXJ2aWNlIiwiVXRpbGl0eVNlcnZpY2UiLCJiaW5kVGhpcyIsImdldEFwSWQiLCJBcFBlcnNvblNlcnZpY2UiLCJBcERiUmVzb2x2ZXJTZXJ2aWNlIiwicHVibGljS2V5Q2FjaGUiLCJwdWJsaWNLZXlCeVVzZXJJZENhY2hlIiwiY29uZmlnIiwidXNlcnNSZXBvc2l0b3J5Iiwibm90ZXNSZXBvc2l0b3J5IiwidXNlclB1YmxpY2tleXNSZXBvc2l0b3J5IiwiY2FjaGVTZXJ2aWNlIiwiYXBQZXJzb25TZXJ2aWNlIiwidXRpbGl0eVNlcnZpY2UiLCJwYXJzZVVyaSIsInZhbHVlIiwic2VwYXJhdG9yIiwidXJpIiwiVVJMIiwidG9QdW55IiwiaG9zdCIsImxvY2FsIiwiaHJlZiIsInR5cGUiLCJpZCIsInJlc3QiLCJwYXRobmFtZSIsInNwbGl0IiwibGVuZ3RoIiwidW5kZWZpbmVkIiwiam9pbiIsImdldE5vdGVGcm9tQXBJZCIsInBhcnNlZCIsImZpbmRPbmVCeSIsImdldFVzZXJGcm9tQXBJZCIsInVzZXJCeUlkQ2FjaGUiLCJmZXRjaE1heWJlIiwiaXNEZWxldGVkIiwidGhlbiIsIngiLCJ1cmlQZXJzb25DYWNoZSIsImZldGNoIiwiZ2V0QXV0aFVzZXJGcm9tS2V5SWQiLCJrZXlJZCIsImtleSIsInVzZXIiLCJmaW5kVXNlckJ5SWQiLCJ1c2VySWQiLCJjYXRjaCIsImdldEF1dGhVc2VyRnJvbUFwSWQiLCJyZXNvbHZlUGVyc29uIiwidiIsImRpc3Bvc2UiLCJvbkFwcGxpY2F0aW9uU2h1dGRvd24iLCJzaWduYWwiXSwibWFwcGluZ3MiOiI7Ozs7Ozs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBU0EsTUFBTSxFQUFFQyxVQUFVLFFBQStCLGlCQUFpQjtBQUMzRSxTQUFTQyxFQUFFLFFBQVEsc0JBQWtCO0FBR3JDLFNBQVNDLGFBQWEsUUFBUSxzQkFBa0I7QUFFaEQsU0FBU0MsWUFBWSxRQUFRLHFCQUF5QjtBQUN0RCxTQUFTQyxjQUFjLFFBQVEsdUJBQTJCO0FBRTFELFNBQVNDLFFBQVEsUUFBUSxzQkFBa0I7QUFFM0MsU0FBU0MsT0FBTyxRQUFRLFlBQVk7QUFDcEMsU0FBU0MsZUFBZSxRQUFRLDhCQUE4QjtBQW9COUQsT0FBTyxNQUFNQzs7Ozs7Ozs7SUFDSkMsZUFBc0Q7SUFDdERDLHVCQUE4RDtJQUV0RSxZQUNDLEFBQ1FDLE1BQWMsRUFFdEIsQUFDUUMsZUFBZ0MsRUFFeEMsQUFDUUMsZUFBZ0MsRUFFeEMsQUFDUUMsd0JBQWtELEVBRTFELEFBQVFDLFlBQTBCLEVBQ2xDLEFBQVFDLGVBQWdDLEVBQ3hDLEFBQVFDLGNBQThCLENBQ3JDO2FBZE9OLFNBQUFBO2FBR0FDLGtCQUFBQTthQUdBQyxrQkFBQUE7YUFHQUMsMkJBQUFBO2FBRUFDLGVBQUFBO2FBQ0FDLGtCQUFBQTthQUNBQyxpQkFBQUE7UUFFUixJQUFJLENBQUNSLGNBQWMsR0FBRyxJQUFJUCxjQUFzQyxPQUFPLEtBQUssS0FBSyxLQUFLLE1BQU07UUFDNUYsSUFBSSxDQUFDUSxzQkFBc0IsR0FBRyxJQUFJUixjQUFzQyxPQUFPLEtBQUssS0FBSyxLQUFLLE1BQU07SUFDckc7SUFHT2dCLFNBQVNDLEtBQXVCLEVBQWtCO1FBQ3hELE1BQU1DLFlBQVk7UUFFbEIsTUFBTUMsTUFBTSxJQUFJQyxJQUFJaEIsUUFBUWE7UUFDNUIsSUFBSSxJQUFJLENBQUNGLGNBQWMsQ0FBQ00sTUFBTSxDQUFDRixJQUFJRyxJQUFJLE1BQU0sSUFBSSxDQUFDUCxjQUFjLENBQUNNLE1BQU0sQ0FBQyxJQUFJLENBQUNaLE1BQU0sQ0FBQ2EsSUFBSSxHQUFHO1lBQzFGLE9BQU87Z0JBQUVDLE9BQU87Z0JBQU9KLEtBQUtBLElBQUlLLElBQUk7WUFBQztRQUN0QztRQUVBLE1BQU0sR0FBR0MsTUFBTUMsSUFBSSxHQUFHQyxLQUFLLEdBQUdSLElBQUlTLFFBQVEsQ0FBQ0MsS0FBSyxDQUFDWDtRQUNqRCxPQUFPO1lBQ05LLE9BQU87WUFDUEU7WUFDQUM7WUFDQUMsTUFBTUEsS0FBS0csTUFBTSxLQUFLLElBQUlDLFlBQVlKLEtBQUtLLElBQUksQ0FBQ2Q7UUFDakQ7SUFDRDtJQUVBOztFQUVDLEdBQ0QsTUFDYWUsZ0JBQWdCaEIsS0FBdUIsRUFBMEI7UUFDN0UsTUFBTWlCLFNBQVMsSUFBSSxDQUFDbEIsUUFBUSxDQUFDQztRQUU3QixJQUFJaUIsT0FBT1gsS0FBSyxFQUFFO1lBQ2pCLElBQUlXLE9BQU9ULElBQUksS0FBSyxTQUFTLE9BQU87WUFFcEMsT0FBTyxNQUFNLElBQUksQ0FBQ2QsZUFBZSxDQUFDd0IsU0FBUyxDQUFDO2dCQUMzQ1QsSUFBSVEsT0FBT1IsRUFBRTtZQUNkO1FBQ0QsT0FBTztZQUNOLE9BQU8sTUFBTSxJQUFJLENBQUNmLGVBQWUsQ0FBQ3dCLFNBQVMsQ0FBQztnQkFDM0NoQixLQUFLZSxPQUFPZixHQUFHO1lBQ2hCO1FBQ0Q7SUFDRDtJQUVBOztFQUVDLEdBQ0QsTUFDYWlCLGdCQUFnQm5CLEtBQXVCLEVBQThDO1FBQ2pHLE1BQU1pQixTQUFTLElBQUksQ0FBQ2xCLFFBQVEsQ0FBQ0M7UUFFN0IsSUFBSWlCLE9BQU9YLEtBQUssRUFBRTtZQUNqQixJQUFJVyxPQUFPVCxJQUFJLEtBQUssU0FBUyxPQUFPO1lBRXBDLE9BQU8sTUFBTSxJQUFJLENBQUNaLFlBQVksQ0FBQ3dCLGFBQWEsQ0FBQ0MsVUFBVSxDQUN0REosT0FBT1IsRUFBRSxFQUNULElBQU0sSUFBSSxDQUFDaEIsZUFBZSxDQUFDeUIsU0FBUyxDQUFDO29CQUFFVCxJQUFJUSxPQUFPUixFQUFFO29CQUFFYSxXQUFXO2dCQUFNLEdBQUdDLElBQUksQ0FBQ0MsQ0FBQUEsSUFBS0EsS0FBS1YsZUFDMUQ7UUFDakMsT0FBTztZQUNOLE9BQU8sTUFBTSxJQUFJLENBQUNsQixZQUFZLENBQUM2QixjQUFjLENBQUNDLEtBQUssQ0FDbERULE9BQU9mLEdBQUcsRUFDVixJQUFNLElBQUksQ0FBQ1QsZUFBZSxDQUFDeUIsU0FBUyxDQUFDO29CQUFFaEIsS0FBS2UsT0FBT2YsR0FBRztvQkFBRW9CLFdBQVc7Z0JBQU07UUFFM0U7SUFDRDtJQUVBOztFQUVDLEdBQ0QsTUFDYUsscUJBQXFCQyxLQUFhLEVBR3JDO1FBQ1QsTUFBTUMsTUFBTSxNQUFNLElBQUksQ0FBQ3ZDLGNBQWMsQ0FBQ29DLEtBQUssQ0FBQ0UsT0FBTztZQUNsRCxNQUFNQyxNQUFNLE1BQU0sSUFBSSxDQUFDbEMsd0JBQXdCLENBQUN1QixTQUFTLENBQUM7Z0JBQ3pEVTtZQUNEO1lBRUEsSUFBSUMsT0FBTyxNQUFNLE9BQU87WUFFeEIsT0FBT0E7UUFDUixHQUFHQSxDQUFBQSxNQUFPQSxPQUFPO1FBRWpCLElBQUlBLE9BQU8sTUFBTSxPQUFPO1FBRXhCLE1BQU1DLE9BQU8sTUFBTSxJQUFJLENBQUNsQyxZQUFZLENBQUNtQyxZQUFZLENBQUNGLElBQUlHLE1BQU0sRUFBRUMsS0FBSyxDQUFDLElBQU07UUFDMUUsSUFBSUgsUUFBUSxNQUFNLE9BQU87UUFDekIsSUFBSUEsS0FBS1IsU0FBUyxFQUFFLE9BQU87UUFFM0IsT0FBTztZQUNOUTtZQUNBRDtRQUNEO0lBQ0Q7SUFFQTs7RUFFQyxHQUNELE1BQ2FLLG9CQUFvQmhDLEdBQVcsRUFHbEM7UUFDVCxNQUFNNEIsT0FBTyxNQUFNLElBQUksQ0FBQ2pDLGVBQWUsQ0FBQ3NDLGFBQWEsQ0FBQ2pDO1FBQ3RELElBQUk0QixLQUFLUixTQUFTLEVBQUUsT0FBTztRQUUzQixNQUFNTyxNQUFNLE1BQU0sSUFBSSxDQUFDdEMsc0JBQXNCLENBQUNtQyxLQUFLLENBQ2xESSxLQUFLckIsRUFBRSxFQUNQLElBQU0sSUFBSSxDQUFDZCx3QkFBd0IsQ0FBQ3VCLFNBQVMsQ0FBQztnQkFBRWMsUUFBUUYsS0FBS3JCLEVBQUU7WUFBQyxJQUNoRTJCLENBQUFBLElBQUtBLEtBQUs7UUFHWCxPQUFPO1lBQ05OO1lBQ0FEO1FBQ0Q7SUFDRDtJQUdPUSxVQUFnQjtRQUN0QixJQUFJLENBQUMvQyxjQUFjLENBQUMrQyxPQUFPO1FBQzNCLElBQUksQ0FBQzlDLHNCQUFzQixDQUFDOEMsT0FBTztJQUNwQztJQUdPQyxzQkFBc0JDLE1BQTJCLEVBQVE7UUFDL0QsSUFBSSxDQUFDRixPQUFPO0lBQ2I7QUFDRDs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OzJDQVRtQjs7Ozs7Ozs7MkNBTXlDOzs7OzJCQTVJL0M3QzsyQkFHQUM7MkJBR0FDOzJCQUdBQyJ9