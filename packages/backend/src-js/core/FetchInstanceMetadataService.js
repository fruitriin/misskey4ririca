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
 */ import { URL } from "node:url";
import { Inject, Injectable } from "@nestjs/common";
import tinycolor from "tinycolor2";
import * as Redis from "ioredis";
import * as htmlParser from "node-html-parser";
import { DI } from "../di-symbols.js";
import { LoggerService } from "./LoggerService.js";
import { HttpRequestService } from "./HttpRequestService.js";
import { bindThis } from "../decorators.js";
import { FederatedInstanceService } from "./FederatedInstanceService.js";
export class FetchInstanceMetadataService {
    httpRequestService;
    loggerService;
    federatedInstanceService;
    redisClient;
    logger;
    constructor(httpRequestService, loggerService, federatedInstanceService, redisClient){
        this.httpRequestService = httpRequestService;
        this.loggerService = loggerService;
        this.federatedInstanceService = federatedInstanceService;
        this.redisClient = redisClient;
        this.logger = this.loggerService.getLogger('metadata', 'cyan');
    }
    async tryLock(host) {
        // TODO: マイグレーションなのであとで消す (2024.3.1)
        this.redisClient.del(`fetchInstanceMetadata:mutex:${host}`);
        return await this.redisClient.set(`fetchInstanceMetadata:mutex:v2:${host}`, '1', 'EX', 30, 'GET');
    }
    unlock(host) {
        return this.redisClient.del(`fetchInstanceMetadata:mutex:v2:${host}`);
    }
    async fetchInstanceMetadata(instance, force = false) {
        const host = instance.host;
        // finallyでunlockされてしまうのでtry内でロックチェックをしない
        // （returnであってもfinallyは実行される）
        if (!force && await this.tryLock(host) === '1') {
            // 1が返ってきていたらロックされているという意味なので、何もしない
            return;
        }
        try {
            if (!force) {
                const _instance = await this.federatedInstanceService.fetchOrRegister(host);
                const now = Date.now();
                if (_instance && _instance.infoUpdatedAt && now - _instance.infoUpdatedAt.getTime() < 1000 * 60 * 60 * 24) {
                    // unlock at the finally caluse
                    return;
                }
            }
            this.logger.info(`Fetching metadata of ${instance.host} ...`);
            const [info, dom, manifest] = await Promise.all([
                this.fetchNodeinfo(instance).catch(()=>null),
                this.fetchDom(instance).catch(()=>null),
                this.fetchManifest(instance).catch(()=>null)
            ]);
            const [favicon, icon, themeColor, name, description] = await Promise.all([
                this.fetchFaviconUrl(instance, dom).catch(()=>null),
                this.fetchIconUrl(instance, dom, manifest).catch(()=>null),
                this.getThemeColor(info, dom, manifest).catch(()=>null),
                this.getSiteName(info, dom, manifest).catch(()=>null),
                this.getDescription(info, dom, manifest).catch(()=>null)
            ]);
            this.logger.succ(`Successfuly fetched metadata of ${instance.host}`);
            const updates = {
                infoUpdatedAt: new Date()
            };
            if (info) {
                updates.softwareName = typeof info.software?.name === 'string' ? info.software.name.toLowerCase() : '?';
                updates.softwareVersion = info.software?.version;
                updates.openRegistrations = info.openRegistrations;
                updates.maintainerName = info.metadata ? info.metadata.maintainer ? info.metadata.maintainer.name ?? null : null : null;
                updates.maintainerEmail = info.metadata ? info.metadata.maintainer ? info.metadata.maintainer.email ?? null : null : null;
            }
            if (name) updates.name = name;
            if (description) updates.description = description;
            if (icon ?? favicon) updates.iconUrl = icon && !icon.includes('data:image/png;base64') ? icon : favicon;
            if (favicon) updates.faviconUrl = favicon;
            if (themeColor) updates.themeColor = themeColor;
            await this.federatedInstanceService.update(instance.id, updates);
            this.logger.succ(`Successfuly updated metadata of ${instance.host}`);
        } catch (e) {
            this.logger.error(`Failed to update metadata of ${instance.host}: ${e}`);
        } finally{
            await this.unlock(host);
        }
    }
    async fetchNodeinfo(instance) {
        this.logger.info(`Fetching nodeinfo of ${instance.host} ...`);
        try {
            const wellknown = await this.httpRequestService.getJson('https://' + instance.host + '/.well-known/nodeinfo').catch((err)=>{
                if (err.statusCode === 404) {
                    throw new Error('No nodeinfo provided');
                } else {
                    throw err.statusCode ?? err.message;
                }
            });
            if (wellknown.links == null || !Array.isArray(wellknown.links)) {
                throw new Error('No wellknown links');
            }
            const links = wellknown.links;
            const link1_0 = links.find((link)=>link.rel === 'http://nodeinfo.diaspora.software/ns/schema/1.0');
            const link2_0 = links.find((link)=>link.rel === 'http://nodeinfo.diaspora.software/ns/schema/2.0');
            const link2_1 = links.find((link)=>link.rel === 'http://nodeinfo.diaspora.software/ns/schema/2.1');
            const link = link2_1 ?? link2_0 ?? link1_0;
            if (link == null) {
                throw new Error('No nodeinfo link provided');
            }
            const info = await this.httpRequestService.getJson(link.href).catch((err)=>{
                throw err.statusCode ?? err.message;
            });
            this.logger.succ(`Successfuly fetched nodeinfo of ${instance.host}`);
            return info;
        } catch (err) {
            this.logger.error(`Failed to fetch nodeinfo of ${instance.host}: ${err}`);
            throw err;
        }
    }
    async fetchDom(instance) {
        this.logger.info(`Fetching HTML of ${instance.host} ...`);
        const url = 'https://' + instance.host;
        const html = await this.httpRequestService.getHtml(url);
        const doc = htmlParser.parse(html);
        return doc;
    }
    async fetchManifest(instance) {
        const url = 'https://' + instance.host;
        const manifestUrl = url + '/manifest.json';
        const manifest = await this.httpRequestService.getJson(manifestUrl);
        return manifest;
    }
    async fetchFaviconUrl(instance, doc) {
        const url = 'https://' + instance.host;
        if (doc) {
            // https://github.com/misskey-dev/misskey/pull/8220#issuecomment-1025104043
            const href = Array.from(doc.getElementsByTagName('link')).reverse().find((link)=>link.attributes.rel === 'icon')?.attributes.href;
            if (href) {
                return new URL(href, url).href;
            }
        }
        const faviconUrl = url + '/favicon.ico';
        const favicon = await this.httpRequestService.send(faviconUrl, {
            method: 'HEAD'
        }, {
            throwErrorWhenResponseNotOk: false
        });
        if (favicon.ok) {
            return faviconUrl;
        }
        return null;
    }
    async fetchIconUrl(instance, doc, manifest) {
        if (manifest && manifest.icons && manifest.icons.length > 0 && manifest.icons[0].src) {
            const url = 'https://' + instance.host;
            return new URL(manifest.icons[0].src, url).href;
        }
        if (doc) {
            const url = 'https://' + instance.host;
            // https://github.com/misskey-dev/misskey/pull/8220#issuecomment-1025104043
            const links = Array.from(doc.getElementsByTagName('link')).reverse();
            // https://github.com/misskey-dev/misskey/pull/8220/files/0ec4eba22a914e31b86874f12448f88b3e58dd5a#r796487559
            const href = [
                links.find((link)=>link.attributes.rel?.split(/\s+/).includes('apple-touch-icon-precomposed'))?.attributes.href,
                links.find((link)=>link.attributes.rel?.split(/\s+/).includes('apple-touch-icon'))?.attributes.href,
                links.find((link)=>link.attributes.rel?.split(/\s+/).includes('icon'))?.attributes.href
            ].find((href)=>href);
            if (href) {
                return new URL(href, url).href;
            }
        }
        return null;
    }
    async getThemeColor(info, doc, manifest) {
        const themeColor = info?.metadata?.themeColor ?? doc?.querySelector('meta[name="theme-color"]')?.getAttribute('content') ?? manifest?.theme_color;
        if (themeColor) {
            const color = new tinycolor(themeColor);
            if (color.isValid()) return color.toHexString();
        }
        return null;
    }
    async getSiteName(info, doc, manifest) {
        if (info && info.metadata) {
            if (typeof info.metadata.nodeName === 'string') {
                return info.metadata.nodeName;
            } else if (typeof info.metadata.name === 'string') {
                return info.metadata.name;
            }
        }
        if (doc) {
            const og = doc.querySelector('meta[property="og:title"]')?.getAttribute('content');
            if (og) {
                return og;
            }
        }
        if (manifest) {
            return manifest.name ?? manifest.short_name;
        }
        return null;
    }
    async getDescription(info, doc, manifest) {
        if (info && info.metadata) {
            if (typeof info.metadata.nodeDescription === 'string') {
                return info.metadata.nodeDescription;
            } else if (typeof info.metadata.description === 'string') {
                return info.metadata.description;
            }
        }
        if (doc) {
            const meta = doc.querySelector('meta[name="description"]')?.getAttribute('content');
            if (meta) {
                return meta;
            }
            const og = doc.querySelector('meta[property="og:description"]')?.getAttribute('content');
            if (og) {
                return og;
            }
        }
        if (manifest) {
            return manifest.name ?? manifest.short_name;
        }
        return null;
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        String
    ]),
    _ts_metadata("design:returntype", Promise)
], FetchInstanceMetadataService.prototype, "tryLock", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        String
    ]),
    _ts_metadata("design:returntype", typeof Promise === "undefined" ? Object : Promise)
], FetchInstanceMetadataService.prototype, "unlock", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiInstance === "undefined" ? Object : MiInstance,
        void 0
    ]),
    _ts_metadata("design:returntype", Promise)
], FetchInstanceMetadataService.prototype, "fetchInstanceMetadata", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiInstance === "undefined" ? Object : MiInstance
    ]),
    _ts_metadata("design:returntype", Promise)
], FetchInstanceMetadataService.prototype, "fetchNodeinfo", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiInstance === "undefined" ? Object : MiInstance
    ]),
    _ts_metadata("design:returntype", Promise)
], FetchInstanceMetadataService.prototype, "fetchDom", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiInstance === "undefined" ? Object : MiInstance
    ]),
    _ts_metadata("design:returntype", Promise)
], FetchInstanceMetadataService.prototype, "fetchManifest", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiInstance === "undefined" ? Object : MiInstance,
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], FetchInstanceMetadataService.prototype, "fetchFaviconUrl", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiInstance === "undefined" ? Object : MiInstance,
        Object,
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], FetchInstanceMetadataService.prototype, "fetchIconUrl", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        Object,
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], FetchInstanceMetadataService.prototype, "getThemeColor", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        Object,
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], FetchInstanceMetadataService.prototype, "getSiteName", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        Object,
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], FetchInstanceMetadataService.prototype, "getDescription", null);
FetchInstanceMetadataService = _ts_decorate([
    Injectable(),
    _ts_param(3, Inject(DI.redis)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof HttpRequestService === "undefined" ? Object : HttpRequestService,
        typeof LoggerService === "undefined" ? Object : LoggerService,
        typeof FederatedInstanceService === "undefined" ? Object : FederatedInstanceService,
        typeof Redis === "undefined" || typeof Redis.Redis === "undefined" ? Object : Redis.Redis
    ])
], FetchInstanceMetadataService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9jb3JlL0ZldGNoSW5zdGFuY2VNZXRhZGF0YVNlcnZpY2UudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IFVSTCB9IGZyb20gJ25vZGU6dXJsJztcbmltcG9ydCB7IEluamVjdCwgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB0aW55Y29sb3IgZnJvbSAndGlueWNvbG9yMic7XG5pbXBvcnQgKiBhcyBSZWRpcyBmcm9tICdpb3JlZGlzJztcbmltcG9ydCAqIGFzIGh0bWxQYXJzZXIgZnJvbSAnbm9kZS1odG1sLXBhcnNlcic7XG5pbXBvcnQgdHlwZSB7IE1pSW5zdGFuY2UgfSBmcm9tICdAL21vZGVscy9JbnN0YW5jZS5qcyc7XG5pbXBvcnQgdHlwZSBMb2dnZXIgZnJvbSAnQC9sb2dnZXIuanMnO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuaW1wb3J0IHsgTG9nZ2VyU2VydmljZSB9IGZyb20gJ0AvY29yZS9Mb2dnZXJTZXJ2aWNlLmpzJztcbmltcG9ydCB7IEh0dHBSZXF1ZXN0U2VydmljZSB9IGZyb20gJ0AvY29yZS9IdHRwUmVxdWVzdFNlcnZpY2UuanMnO1xuaW1wb3J0IHsgYmluZFRoaXMgfSBmcm9tICdAL2RlY29yYXRvcnMuanMnO1xuaW1wb3J0IHsgRmVkZXJhdGVkSW5zdGFuY2VTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL0ZlZGVyYXRlZEluc3RhbmNlU2VydmljZS5qcyc7XG5cbnR5cGUgTm9kZUluZm8gPSB7XG5cdG9wZW5SZWdpc3RyYXRpb25zPzogdW5rbm93bjtcblx0c29mdHdhcmU/OiB7XG5cdFx0bmFtZT86IHVua25vd247XG5cdFx0dmVyc2lvbj86IHVua25vd247XG5cdH07XG5cdG1ldGFkYXRhPzoge1xuXHRcdG5hbWU/OiB1bmtub3duO1xuXHRcdG5vZGVOYW1lPzogdW5rbm93bjtcblx0XHRub2RlRGVzY3JpcHRpb24/OiB1bmtub3duO1xuXHRcdGRlc2NyaXB0aW9uPzogdW5rbm93bjtcblx0XHRtYWludGFpbmVyPzoge1xuXHRcdFx0bmFtZT86IHVua25vd247XG5cdFx0XHRlbWFpbD86IHVua25vd247XG5cdFx0fTtcblx0XHR0aGVtZUNvbG9yPzogdW5rbm93bjtcblx0fTtcbn07XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBjbGFzcyBGZXRjaEluc3RhbmNlTWV0YWRhdGFTZXJ2aWNlIHtcblx0cHJpdmF0ZSBsb2dnZXI6IExvZ2dlcjtcblxuXHRjb25zdHJ1Y3Rvcihcblx0XHRwcml2YXRlIGh0dHBSZXF1ZXN0U2VydmljZTogSHR0cFJlcXVlc3RTZXJ2aWNlLFxuXHRcdHByaXZhdGUgbG9nZ2VyU2VydmljZTogTG9nZ2VyU2VydmljZSxcblx0XHRwcml2YXRlIGZlZGVyYXRlZEluc3RhbmNlU2VydmljZTogRmVkZXJhdGVkSW5zdGFuY2VTZXJ2aWNlLFxuXHRcdEBJbmplY3QoREkucmVkaXMpXG5cdFx0cHJpdmF0ZSByZWRpc0NsaWVudDogUmVkaXMuUmVkaXMsXG5cdCkge1xuXHRcdHRoaXMubG9nZ2VyID0gdGhpcy5sb2dnZXJTZXJ2aWNlLmdldExvZ2dlcignbWV0YWRhdGEnLCAnY3lhbicpO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdC8vIHB1YmxpYyBmb3IgdGVzdFxuXHRwdWJsaWMgYXN5bmMgdHJ5TG9jayhob3N0OiBzdHJpbmcpOiBQcm9taXNlPHN0cmluZyB8IG51bGw+IHtcblx0XHQvLyBUT0RPOiDjg57jgqTjgrDjg6zjg7zjgrfjg6fjg7Pjgarjga7jgafjgYLjgajjgafmtojjgZkgKDIwMjQuMy4xKVxuXHRcdHRoaXMucmVkaXNDbGllbnQuZGVsKGBmZXRjaEluc3RhbmNlTWV0YWRhdGE6bXV0ZXg6JHtob3N0fWApO1xuXG5cdFx0cmV0dXJuIGF3YWl0IHRoaXMucmVkaXNDbGllbnQuc2V0KFxuXHRcdFx0YGZldGNoSW5zdGFuY2VNZXRhZGF0YTptdXRleDp2Mjoke2hvc3R9YCwgJzEnLFxuXHRcdFx0J0VYJywgMzAsIC8vIDMw56eS44GX44Gf44KJ6Ieq5YuV44Gn44Ot44OD44Kv6Kej6ZmkIGh0dHBzOi8vZ2l0aHViLmNvbS9taXNza2V5LWRldi9taXNza2V5L2lzc3Vlcy8xMzUwNiNpc3N1ZWNvbW1lbnQtMTk3NTM3NTM5NVxuXHRcdFx0J0dFVCcsIC8vIOWPpOOBhOWApOOCkui/lOOBme+8iOOBquOBi+OBo+OBn+OCiW51bGzvvIlcblx0XHQpO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdC8vIHB1YmxpYyBmb3IgdGVzdFxuXHRwdWJsaWMgdW5sb2NrKGhvc3Q6IHN0cmluZyk6IFByb21pc2U8bnVtYmVyPiB7XG5cdFx0cmV0dXJuIHRoaXMucmVkaXNDbGllbnQuZGVsKGBmZXRjaEluc3RhbmNlTWV0YWRhdGE6bXV0ZXg6djI6JHtob3N0fWApO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyBmZXRjaEluc3RhbmNlTWV0YWRhdGEoaW5zdGFuY2U6IE1pSW5zdGFuY2UsIGZvcmNlID0gZmFsc2UpOiBQcm9taXNlPHZvaWQ+IHtcblx0XHRjb25zdCBob3N0ID0gaW5zdGFuY2UuaG9zdDtcblxuXHRcdC8vIGZpbmFsbHnjgad1bmxvY2vjgZXjgozjgabjgZfjgb7jgYbjga7jgad0cnnlhoXjgafjg63jg4Pjgq/jg4Hjgqfjg4Pjgq/jgpLjgZfjgarjgYRcblx0XHQvLyDvvIhyZXR1cm7jgafjgYLjgaPjgabjgoJmaW5hbGx544Gv5a6f6KGM44GV44KM44KL77yJXG5cdFx0aWYgKCFmb3JjZSAmJiBhd2FpdCB0aGlzLnRyeUxvY2soaG9zdCkgPT09ICcxJykge1xuXHRcdFx0Ly8gMeOBjOi/lOOBo+OBpuOBjeOBpuOBhOOBn+OCieODreODg+OCr+OBleOCjOOBpuOBhOOCi+OBqOOBhOOBhuaEj+WRs+OBquOBruOBp+OAgeS9leOCguOBl+OBquOBhFxuXHRcdFx0cmV0dXJuO1xuXHRcdH1cblxuXHRcdHRyeSB7XG5cdFx0XHRpZiAoIWZvcmNlKSB7XG5cdFx0XHRcdGNvbnN0IF9pbnN0YW5jZSA9IGF3YWl0IHRoaXMuZmVkZXJhdGVkSW5zdGFuY2VTZXJ2aWNlLmZldGNoT3JSZWdpc3Rlcihob3N0KTtcblx0XHRcdFx0Y29uc3Qgbm93ID0gRGF0ZS5ub3coKTtcblx0XHRcdFx0aWYgKF9pbnN0YW5jZSAmJiBfaW5zdGFuY2UuaW5mb1VwZGF0ZWRBdCAmJiAobm93IC0gX2luc3RhbmNlLmluZm9VcGRhdGVkQXQuZ2V0VGltZSgpIDwgMTAwMCAqIDYwICogNjAgKiAyNCkpIHtcblx0XHRcdFx0XHQvLyB1bmxvY2sgYXQgdGhlIGZpbmFsbHkgY2FsdXNlXG5cdFx0XHRcdFx0cmV0dXJuO1xuXHRcdFx0XHR9XG5cdFx0XHR9XG5cblx0XHRcdHRoaXMubG9nZ2VyLmluZm8oYEZldGNoaW5nIG1ldGFkYXRhIG9mICR7aW5zdGFuY2UuaG9zdH0gLi4uYCk7XG5cblx0XHRcdGNvbnN0IFtpbmZvLCBkb20sIG1hbmlmZXN0XSA9IGF3YWl0IFByb21pc2UuYWxsKFtcblx0XHRcdFx0dGhpcy5mZXRjaE5vZGVpbmZvKGluc3RhbmNlKS5jYXRjaCgoKSA9PiBudWxsKSxcblx0XHRcdFx0dGhpcy5mZXRjaERvbShpbnN0YW5jZSkuY2F0Y2goKCkgPT4gbnVsbCksXG5cdFx0XHRcdHRoaXMuZmV0Y2hNYW5pZmVzdChpbnN0YW5jZSkuY2F0Y2goKCkgPT4gbnVsbCksXG5cdFx0XHRdKTtcblxuXHRcdFx0Y29uc3QgW2Zhdmljb24sIGljb24sIHRoZW1lQ29sb3IsIG5hbWUsIGRlc2NyaXB0aW9uXSA9IGF3YWl0IFByb21pc2UuYWxsKFtcblx0XHRcdFx0dGhpcy5mZXRjaEZhdmljb25VcmwoaW5zdGFuY2UsIGRvbSkuY2F0Y2goKCkgPT4gbnVsbCksXG5cdFx0XHRcdHRoaXMuZmV0Y2hJY29uVXJsKGluc3RhbmNlLCBkb20sIG1hbmlmZXN0KS5jYXRjaCgoKSA9PiBudWxsKSxcblx0XHRcdFx0dGhpcy5nZXRUaGVtZUNvbG9yKGluZm8sIGRvbSwgbWFuaWZlc3QpLmNhdGNoKCgpID0+IG51bGwpLFxuXHRcdFx0XHR0aGlzLmdldFNpdGVOYW1lKGluZm8sIGRvbSwgbWFuaWZlc3QpLmNhdGNoKCgpID0+IG51bGwpLFxuXHRcdFx0XHR0aGlzLmdldERlc2NyaXB0aW9uKGluZm8sIGRvbSwgbWFuaWZlc3QpLmNhdGNoKCgpID0+IG51bGwpLFxuXHRcdFx0XSk7XG5cblx0XHRcdHRoaXMubG9nZ2VyLnN1Y2MoYFN1Y2Nlc3NmdWx5IGZldGNoZWQgbWV0YWRhdGEgb2YgJHtpbnN0YW5jZS5ob3N0fWApO1xuXG5cdFx0XHRjb25zdCB1cGRhdGVzID0ge1xuXHRcdFx0XHRpbmZvVXBkYXRlZEF0OiBuZXcgRGF0ZSgpLFxuXHRcdFx0fSBhcyBSZWNvcmQ8c3RyaW5nLCBhbnk+O1xuXG5cdFx0XHRpZiAoaW5mbykge1xuXHRcdFx0XHR1cGRhdGVzLnNvZnR3YXJlTmFtZSA9IHR5cGVvZiBpbmZvLnNvZnR3YXJlPy5uYW1lID09PSAnc3RyaW5nJyA/IGluZm8uc29mdHdhcmUubmFtZS50b0xvd2VyQ2FzZSgpIDogJz8nO1xuXHRcdFx0XHR1cGRhdGVzLnNvZnR3YXJlVmVyc2lvbiA9IGluZm8uc29mdHdhcmU/LnZlcnNpb247XG5cdFx0XHRcdHVwZGF0ZXMub3BlblJlZ2lzdHJhdGlvbnMgPSBpbmZvLm9wZW5SZWdpc3RyYXRpb25zO1xuXHRcdFx0XHR1cGRhdGVzLm1haW50YWluZXJOYW1lID0gaW5mby5tZXRhZGF0YSA/IGluZm8ubWV0YWRhdGEubWFpbnRhaW5lciA/IChpbmZvLm1ldGFkYXRhLm1haW50YWluZXIubmFtZSA/PyBudWxsKSA6IG51bGwgOiBudWxsO1xuXHRcdFx0XHR1cGRhdGVzLm1haW50YWluZXJFbWFpbCA9IGluZm8ubWV0YWRhdGEgPyBpbmZvLm1ldGFkYXRhLm1haW50YWluZXIgPyAoaW5mby5tZXRhZGF0YS5tYWludGFpbmVyLmVtYWlsID8/IG51bGwpIDogbnVsbCA6IG51bGw7XG5cdFx0XHR9XG5cblx0XHRcdGlmIChuYW1lKSB1cGRhdGVzLm5hbWUgPSBuYW1lO1xuXHRcdFx0aWYgKGRlc2NyaXB0aW9uKSB1cGRhdGVzLmRlc2NyaXB0aW9uID0gZGVzY3JpcHRpb247XG5cdFx0XHRpZiAoaWNvbiA/PyBmYXZpY29uKSB1cGRhdGVzLmljb25VcmwgPSAoaWNvbiAmJiAhaWNvbi5pbmNsdWRlcygnZGF0YTppbWFnZS9wbmc7YmFzZTY0JykpID8gaWNvbiA6IGZhdmljb247XG5cdFx0XHRpZiAoZmF2aWNvbikgdXBkYXRlcy5mYXZpY29uVXJsID0gZmF2aWNvbjtcblx0XHRcdGlmICh0aGVtZUNvbG9yKSB1cGRhdGVzLnRoZW1lQ29sb3IgPSB0aGVtZUNvbG9yO1xuXG5cdFx0XHRhd2FpdCB0aGlzLmZlZGVyYXRlZEluc3RhbmNlU2VydmljZS51cGRhdGUoaW5zdGFuY2UuaWQsIHVwZGF0ZXMpO1xuXG5cdFx0XHR0aGlzLmxvZ2dlci5zdWNjKGBTdWNjZXNzZnVseSB1cGRhdGVkIG1ldGFkYXRhIG9mICR7aW5zdGFuY2UuaG9zdH1gKTtcblx0XHR9IGNhdGNoIChlKSB7XG5cdFx0XHR0aGlzLmxvZ2dlci5lcnJvcihgRmFpbGVkIHRvIHVwZGF0ZSBtZXRhZGF0YSBvZiAke2luc3RhbmNlLmhvc3R9OiAke2V9YCk7XG5cdFx0fSBmaW5hbGx5IHtcblx0XHRcdGF3YWl0IHRoaXMudW5sb2NrKGhvc3QpO1xuXHRcdH1cblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwcml2YXRlIGFzeW5jIGZldGNoTm9kZWluZm8oaW5zdGFuY2U6IE1pSW5zdGFuY2UpOiBQcm9taXNlPE5vZGVJbmZvPiB7XG5cdFx0dGhpcy5sb2dnZXIuaW5mbyhgRmV0Y2hpbmcgbm9kZWluZm8gb2YgJHtpbnN0YW5jZS5ob3N0fSAuLi5gKTtcblxuXHRcdHRyeSB7XG5cdFx0XHRjb25zdCB3ZWxsa25vd24gPSBhd2FpdCB0aGlzLmh0dHBSZXF1ZXN0U2VydmljZS5nZXRKc29uKCdodHRwczovLycgKyBpbnN0YW5jZS5ob3N0ICsgJy8ud2VsbC1rbm93bi9ub2RlaW5mbycpXG5cdFx0XHRcdC5jYXRjaChlcnIgPT4ge1xuXHRcdFx0XHRcdGlmIChlcnIuc3RhdHVzQ29kZSA9PT0gNDA0KSB7XG5cdFx0XHRcdFx0XHR0aHJvdyBuZXcgRXJyb3IoJ05vIG5vZGVpbmZvIHByb3ZpZGVkJyk7XG5cdFx0XHRcdFx0fSBlbHNlIHtcblx0XHRcdFx0XHRcdHRocm93IGVyci5zdGF0dXNDb2RlID8/IGVyci5tZXNzYWdlO1xuXHRcdFx0XHRcdH1cblx0XHRcdFx0fSkgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj47XG5cblx0XHRcdGlmICh3ZWxsa25vd24ubGlua3MgPT0gbnVsbCB8fCAhQXJyYXkuaXNBcnJheSh3ZWxsa25vd24ubGlua3MpKSB7XG5cdFx0XHRcdHRocm93IG5ldyBFcnJvcignTm8gd2VsbGtub3duIGxpbmtzJyk7XG5cdFx0XHR9XG5cblx0XHRcdGNvbnN0IGxpbmtzID0gd2VsbGtub3duLmxpbmtzIGFzICh7IHJlbDogc3RyaW5nLCBocmVmOiBzdHJpbmc7IH0pW107XG5cblx0XHRcdGNvbnN0IGxpbmsxXzAgPSBsaW5rcy5maW5kKGxpbmsgPT4gbGluay5yZWwgPT09ICdodHRwOi8vbm9kZWluZm8uZGlhc3BvcmEuc29mdHdhcmUvbnMvc2NoZW1hLzEuMCcpO1xuXHRcdFx0Y29uc3QgbGluazJfMCA9IGxpbmtzLmZpbmQobGluayA9PiBsaW5rLnJlbCA9PT0gJ2h0dHA6Ly9ub2RlaW5mby5kaWFzcG9yYS5zb2Z0d2FyZS9ucy9zY2hlbWEvMi4wJyk7XG5cdFx0XHRjb25zdCBsaW5rMl8xID0gbGlua3MuZmluZChsaW5rID0+IGxpbmsucmVsID09PSAnaHR0cDovL25vZGVpbmZvLmRpYXNwb3JhLnNvZnR3YXJlL25zL3NjaGVtYS8yLjEnKTtcblx0XHRcdGNvbnN0IGxpbmsgPSBsaW5rMl8xID8/IGxpbmsyXzAgPz8gbGluazFfMDtcblxuXHRcdFx0aWYgKGxpbmsgPT0gbnVsbCkge1xuXHRcdFx0XHR0aHJvdyBuZXcgRXJyb3IoJ05vIG5vZGVpbmZvIGxpbmsgcHJvdmlkZWQnKTtcblx0XHRcdH1cblxuXHRcdFx0Y29uc3QgaW5mbyA9IGF3YWl0IHRoaXMuaHR0cFJlcXVlc3RTZXJ2aWNlLmdldEpzb24obGluay5ocmVmKVxuXHRcdFx0XHQuY2F0Y2goZXJyID0+IHtcblx0XHRcdFx0XHR0aHJvdyBlcnIuc3RhdHVzQ29kZSA/PyBlcnIubWVzc2FnZTtcblx0XHRcdFx0fSk7XG5cblx0XHRcdHRoaXMubG9nZ2VyLnN1Y2MoYFN1Y2Nlc3NmdWx5IGZldGNoZWQgbm9kZWluZm8gb2YgJHtpbnN0YW5jZS5ob3N0fWApO1xuXG5cdFx0XHRyZXR1cm4gaW5mbyBhcyBOb2RlSW5mbztcblx0XHR9IGNhdGNoIChlcnIpIHtcblx0XHRcdHRoaXMubG9nZ2VyLmVycm9yKGBGYWlsZWQgdG8gZmV0Y2ggbm9kZWluZm8gb2YgJHtpbnN0YW5jZS5ob3N0fTogJHtlcnJ9YCk7XG5cblx0XHRcdHRocm93IGVycjtcblx0XHR9XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHJpdmF0ZSBhc3luYyBmZXRjaERvbShpbnN0YW5jZTogTWlJbnN0YW5jZSk6IFByb21pc2U8aHRtbFBhcnNlci5IVE1MRWxlbWVudD4ge1xuXHRcdHRoaXMubG9nZ2VyLmluZm8oYEZldGNoaW5nIEhUTUwgb2YgJHtpbnN0YW5jZS5ob3N0fSAuLi5gKTtcblxuXHRcdGNvbnN0IHVybCA9ICdodHRwczovLycgKyBpbnN0YW5jZS5ob3N0O1xuXG5cdFx0Y29uc3QgaHRtbCA9IGF3YWl0IHRoaXMuaHR0cFJlcXVlc3RTZXJ2aWNlLmdldEh0bWwodXJsKTtcblxuXHRcdGNvbnN0IGRvYyA9IGh0bWxQYXJzZXIucGFyc2UoaHRtbCk7XG5cblx0XHRyZXR1cm4gZG9jO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHByaXZhdGUgYXN5bmMgZmV0Y2hNYW5pZmVzdChpbnN0YW5jZTogTWlJbnN0YW5jZSk6IFByb21pc2U8UmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCBudWxsPiB7XG5cdFx0Y29uc3QgdXJsID0gJ2h0dHBzOi8vJyArIGluc3RhbmNlLmhvc3Q7XG5cblx0XHRjb25zdCBtYW5pZmVzdFVybCA9IHVybCArICcvbWFuaWZlc3QuanNvbic7XG5cblx0XHRjb25zdCBtYW5pZmVzdCA9IGF3YWl0IHRoaXMuaHR0cFJlcXVlc3RTZXJ2aWNlLmdldEpzb24obWFuaWZlc3RVcmwpIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+O1xuXG5cdFx0cmV0dXJuIG1hbmlmZXN0O1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHByaXZhdGUgYXN5bmMgZmV0Y2hGYXZpY29uVXJsKGluc3RhbmNlOiBNaUluc3RhbmNlLCBkb2M6IGh0bWxQYXJzZXIuSFRNTEVsZW1lbnQgfCBudWxsKTogUHJvbWlzZTxzdHJpbmcgfCBudWxsPiB7XG5cdFx0Y29uc3QgdXJsID0gJ2h0dHBzOi8vJyArIGluc3RhbmNlLmhvc3Q7XG5cblx0XHRpZiAoZG9jKSB7XG5cdFx0XHQvLyBodHRwczovL2dpdGh1Yi5jb20vbWlzc2tleS1kZXYvbWlzc2tleS9wdWxsLzgyMjAjaXNzdWVjb21tZW50LTEwMjUxMDQwNDNcblx0XHRcdGNvbnN0IGhyZWYgPSBBcnJheS5mcm9tKGRvYy5nZXRFbGVtZW50c0J5VGFnTmFtZSgnbGluaycpKS5yZXZlcnNlKCkuZmluZChsaW5rID0+IGxpbmsuYXR0cmlidXRlcy5yZWwgPT09ICdpY29uJyk/LmF0dHJpYnV0ZXMuaHJlZjtcblxuXHRcdFx0aWYgKGhyZWYpIHtcblx0XHRcdFx0cmV0dXJuIChuZXcgVVJMKGhyZWYsIHVybCkpLmhyZWY7XG5cdFx0XHR9XG5cdFx0fVxuXG5cdFx0Y29uc3QgZmF2aWNvblVybCA9IHVybCArICcvZmF2aWNvbi5pY28nO1xuXG5cdFx0Y29uc3QgZmF2aWNvbiA9IGF3YWl0IHRoaXMuaHR0cFJlcXVlc3RTZXJ2aWNlLnNlbmQoZmF2aWNvblVybCwge1xuXHRcdFx0bWV0aG9kOiAnSEVBRCcsXG5cdFx0fSwgeyB0aHJvd0Vycm9yV2hlblJlc3BvbnNlTm90T2s6IGZhbHNlIH0pO1xuXG5cdFx0aWYgKGZhdmljb24ub2spIHtcblx0XHRcdHJldHVybiBmYXZpY29uVXJsO1xuXHRcdH1cblxuXHRcdHJldHVybiBudWxsO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHByaXZhdGUgYXN5bmMgZmV0Y2hJY29uVXJsKGluc3RhbmNlOiBNaUluc3RhbmNlLCBkb2M6IGh0bWxQYXJzZXIuSFRNTEVsZW1lbnQgfCBudWxsLCBtYW5pZmVzdDogUmVjb3JkPHN0cmluZywgYW55PiB8IG51bGwpOiBQcm9taXNlPHN0cmluZyB8IG51bGw+IHtcblx0XHRpZiAobWFuaWZlc3QgJiYgbWFuaWZlc3QuaWNvbnMgJiYgbWFuaWZlc3QuaWNvbnMubGVuZ3RoID4gMCAmJiBtYW5pZmVzdC5pY29uc1swXS5zcmMpIHtcblx0XHRcdGNvbnN0IHVybCA9ICdodHRwczovLycgKyBpbnN0YW5jZS5ob3N0O1xuXHRcdFx0cmV0dXJuIChuZXcgVVJMKG1hbmlmZXN0Lmljb25zWzBdLnNyYywgdXJsKSkuaHJlZjtcblx0XHR9XG5cblx0XHRpZiAoZG9jKSB7XG5cdFx0XHRjb25zdCB1cmwgPSAnaHR0cHM6Ly8nICsgaW5zdGFuY2UuaG9zdDtcblxuXHRcdFx0Ly8gaHR0cHM6Ly9naXRodWIuY29tL21pc3NrZXktZGV2L21pc3NrZXkvcHVsbC84MjIwI2lzc3VlY29tbWVudC0xMDI1MTA0MDQzXG5cdFx0XHRjb25zdCBsaW5rcyA9IEFycmF5LmZyb20oZG9jLmdldEVsZW1lbnRzQnlUYWdOYW1lKCdsaW5rJykpLnJldmVyc2UoKTtcblx0XHRcdC8vIGh0dHBzOi8vZ2l0aHViLmNvbS9taXNza2V5LWRldi9taXNza2V5L3B1bGwvODIyMC9maWxlcy8wZWM0ZWJhMjJhOTE0ZTMxYjg2ODc0ZjEyNDQ4Zjg4YjNlNThkZDVhI3I3OTY0ODc1NTlcblx0XHRcdGNvbnN0IGhyZWYgPVxuXHRcdFx0XHRbXG5cdFx0XHRcdFx0bGlua3MuZmluZChsaW5rID0+IGxpbmsuYXR0cmlidXRlcy5yZWw/LnNwbGl0KC9cXHMrLykuaW5jbHVkZXMoJ2FwcGxlLXRvdWNoLWljb24tcHJlY29tcG9zZWQnKSk/LmF0dHJpYnV0ZXMuaHJlZixcblx0XHRcdFx0XHRsaW5rcy5maW5kKGxpbmsgPT4gbGluay5hdHRyaWJ1dGVzLnJlbD8uc3BsaXQoL1xccysvKS5pbmNsdWRlcygnYXBwbGUtdG91Y2gtaWNvbicpKT8uYXR0cmlidXRlcy5ocmVmLFxuXHRcdFx0XHRcdGxpbmtzLmZpbmQobGluayA9PiBsaW5rLmF0dHJpYnV0ZXMucmVsPy5zcGxpdCgvXFxzKy8pLmluY2x1ZGVzKCdpY29uJykpPy5hdHRyaWJ1dGVzLmhyZWYsXG5cdFx0XHRcdF1cblx0XHRcdFx0XHQuZmluZChocmVmID0+IGhyZWYpO1xuXG5cdFx0XHRpZiAoaHJlZikge1xuXHRcdFx0XHRyZXR1cm4gKG5ldyBVUkwoaHJlZiwgdXJsKSkuaHJlZjtcblx0XHRcdH1cblx0XHR9XG5cblx0XHRyZXR1cm4gbnVsbDtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwcml2YXRlIGFzeW5jIGdldFRoZW1lQ29sb3IoaW5mbzogTm9kZUluZm8gfCBudWxsLCBkb2M6IGh0bWxQYXJzZXIuSFRNTEVsZW1lbnQgfCBudWxsLCBtYW5pZmVzdDogUmVjb3JkPHN0cmluZywgYW55PiB8IG51bGwpOiBQcm9taXNlPHN0cmluZyB8IG51bGw+IHtcblx0XHRjb25zdCB0aGVtZUNvbG9yID0gaW5mbz8ubWV0YWRhdGE/LnRoZW1lQ29sb3IgPz8gZG9jPy5xdWVyeVNlbGVjdG9yKCdtZXRhW25hbWU9XCJ0aGVtZS1jb2xvclwiXScpPy5nZXRBdHRyaWJ1dGUoJ2NvbnRlbnQnKSA/PyBtYW5pZmVzdD8udGhlbWVfY29sb3I7XG5cblx0XHRpZiAodGhlbWVDb2xvcikge1xuXHRcdFx0Y29uc3QgY29sb3IgPSBuZXcgdGlueWNvbG9yKHRoZW1lQ29sb3IpO1xuXHRcdFx0aWYgKGNvbG9yLmlzVmFsaWQoKSkgcmV0dXJuIGNvbG9yLnRvSGV4U3RyaW5nKCk7XG5cdFx0fVxuXG5cdFx0cmV0dXJuIG51bGw7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHJpdmF0ZSBhc3luYyBnZXRTaXRlTmFtZShpbmZvOiBOb2RlSW5mbyB8IG51bGwsIGRvYzogaHRtbFBhcnNlci5IVE1MRWxlbWVudCB8IG51bGwsIG1hbmlmZXN0OiBSZWNvcmQ8c3RyaW5nLCBhbnk+IHwgbnVsbCk6IFByb21pc2U8c3RyaW5nIHwgbnVsbD4ge1xuXHRcdGlmIChpbmZvICYmIGluZm8ubWV0YWRhdGEpIHtcblx0XHRcdGlmICh0eXBlb2YgaW5mby5tZXRhZGF0YS5ub2RlTmFtZSA9PT0gJ3N0cmluZycpIHtcblx0XHRcdFx0cmV0dXJuIGluZm8ubWV0YWRhdGEubm9kZU5hbWU7XG5cdFx0XHR9IGVsc2UgaWYgKHR5cGVvZiBpbmZvLm1ldGFkYXRhLm5hbWUgPT09ICdzdHJpbmcnKSB7XG5cdFx0XHRcdHJldHVybiBpbmZvLm1ldGFkYXRhLm5hbWU7XG5cdFx0XHR9XG5cdFx0fVxuXG5cdFx0aWYgKGRvYykge1xuXHRcdFx0Y29uc3Qgb2cgPSBkb2MucXVlcnlTZWxlY3RvcignbWV0YVtwcm9wZXJ0eT1cIm9nOnRpdGxlXCJdJyk/LmdldEF0dHJpYnV0ZSgnY29udGVudCcpO1xuXG5cdFx0XHRpZiAob2cpIHtcblx0XHRcdFx0cmV0dXJuIG9nO1xuXHRcdFx0fVxuXHRcdH1cblxuXHRcdGlmIChtYW5pZmVzdCkge1xuXHRcdFx0cmV0dXJuIG1hbmlmZXN0Lm5hbWUgPz8gbWFuaWZlc3Quc2hvcnRfbmFtZTtcblx0XHR9XG5cblx0XHRyZXR1cm4gbnVsbDtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwcml2YXRlIGFzeW5jIGdldERlc2NyaXB0aW9uKGluZm86IE5vZGVJbmZvIHwgbnVsbCwgZG9jOiBodG1sUGFyc2VyLkhUTUxFbGVtZW50IHwgbnVsbCwgbWFuaWZlc3Q6IFJlY29yZDxzdHJpbmcsIGFueT4gfCBudWxsKTogUHJvbWlzZTxzdHJpbmcgfCBudWxsPiB7XG5cdFx0aWYgKGluZm8gJiYgaW5mby5tZXRhZGF0YSkge1xuXHRcdFx0aWYgKHR5cGVvZiBpbmZvLm1ldGFkYXRhLm5vZGVEZXNjcmlwdGlvbiA9PT0gJ3N0cmluZycpIHtcblx0XHRcdFx0cmV0dXJuIGluZm8ubWV0YWRhdGEubm9kZURlc2NyaXB0aW9uO1xuXHRcdFx0fSBlbHNlIGlmICh0eXBlb2YgaW5mby5tZXRhZGF0YS5kZXNjcmlwdGlvbiA9PT0gJ3N0cmluZycpIHtcblx0XHRcdFx0cmV0dXJuIGluZm8ubWV0YWRhdGEuZGVzY3JpcHRpb247XG5cdFx0XHR9XG5cdFx0fVxuXG5cdFx0aWYgKGRvYykge1xuXHRcdFx0Y29uc3QgbWV0YSA9IGRvYy5xdWVyeVNlbGVjdG9yKCdtZXRhW25hbWU9XCJkZXNjcmlwdGlvblwiXScpPy5nZXRBdHRyaWJ1dGUoJ2NvbnRlbnQnKTtcblx0XHRcdGlmIChtZXRhKSB7XG5cdFx0XHRcdHJldHVybiBtZXRhO1xuXHRcdFx0fVxuXG5cdFx0XHRjb25zdCBvZyA9IGRvYy5xdWVyeVNlbGVjdG9yKCdtZXRhW3Byb3BlcnR5PVwib2c6ZGVzY3JpcHRpb25cIl0nKT8uZ2V0QXR0cmlidXRlKCdjb250ZW50Jyk7XG5cdFx0XHRpZiAob2cpIHtcblx0XHRcdFx0cmV0dXJuIG9nO1xuXHRcdFx0fVxuXHRcdH1cblxuXHRcdGlmIChtYW5pZmVzdCkge1xuXHRcdFx0cmV0dXJuIG1hbmlmZXN0Lm5hbWUgPz8gbWFuaWZlc3Quc2hvcnRfbmFtZTtcblx0XHR9XG5cblx0XHRyZXR1cm4gbnVsbDtcblx0fVxufVxuIl0sIm5hbWVzIjpbIlVSTCIsIkluamVjdCIsIkluamVjdGFibGUiLCJ0aW55Y29sb3IiLCJSZWRpcyIsImh0bWxQYXJzZXIiLCJESSIsIkxvZ2dlclNlcnZpY2UiLCJIdHRwUmVxdWVzdFNlcnZpY2UiLCJiaW5kVGhpcyIsIkZlZGVyYXRlZEluc3RhbmNlU2VydmljZSIsIkZldGNoSW5zdGFuY2VNZXRhZGF0YVNlcnZpY2UiLCJsb2dnZXIiLCJodHRwUmVxdWVzdFNlcnZpY2UiLCJsb2dnZXJTZXJ2aWNlIiwiZmVkZXJhdGVkSW5zdGFuY2VTZXJ2aWNlIiwicmVkaXNDbGllbnQiLCJnZXRMb2dnZXIiLCJ0cnlMb2NrIiwiaG9zdCIsImRlbCIsInNldCIsInVubG9jayIsImZldGNoSW5zdGFuY2VNZXRhZGF0YSIsImluc3RhbmNlIiwiZm9yY2UiLCJfaW5zdGFuY2UiLCJmZXRjaE9yUmVnaXN0ZXIiLCJub3ciLCJEYXRlIiwiaW5mb1VwZGF0ZWRBdCIsImdldFRpbWUiLCJpbmZvIiwiZG9tIiwibWFuaWZlc3QiLCJQcm9taXNlIiwiYWxsIiwiZmV0Y2hOb2RlaW5mbyIsImNhdGNoIiwiZmV0Y2hEb20iLCJmZXRjaE1hbmlmZXN0IiwiZmF2aWNvbiIsImljb24iLCJ0aGVtZUNvbG9yIiwibmFtZSIsImRlc2NyaXB0aW9uIiwiZmV0Y2hGYXZpY29uVXJsIiwiZmV0Y2hJY29uVXJsIiwiZ2V0VGhlbWVDb2xvciIsImdldFNpdGVOYW1lIiwiZ2V0RGVzY3JpcHRpb24iLCJzdWNjIiwidXBkYXRlcyIsInNvZnR3YXJlTmFtZSIsInNvZnR3YXJlIiwidG9Mb3dlckNhc2UiLCJzb2Z0d2FyZVZlcnNpb24iLCJ2ZXJzaW9uIiwib3BlblJlZ2lzdHJhdGlvbnMiLCJtYWludGFpbmVyTmFtZSIsIm1ldGFkYXRhIiwibWFpbnRhaW5lciIsIm1haW50YWluZXJFbWFpbCIsImVtYWlsIiwiaWNvblVybCIsImluY2x1ZGVzIiwiZmF2aWNvblVybCIsInVwZGF0ZSIsImlkIiwiZSIsImVycm9yIiwid2VsbGtub3duIiwiZ2V0SnNvbiIsImVyciIsInN0YXR1c0NvZGUiLCJFcnJvciIsIm1lc3NhZ2UiLCJsaW5rcyIsIkFycmF5IiwiaXNBcnJheSIsImxpbmsxXzAiLCJmaW5kIiwibGluayIsInJlbCIsImxpbmsyXzAiLCJsaW5rMl8xIiwiaHJlZiIsInVybCIsImh0bWwiLCJnZXRIdG1sIiwiZG9jIiwicGFyc2UiLCJtYW5pZmVzdFVybCIsImZyb20iLCJnZXRFbGVtZW50c0J5VGFnTmFtZSIsInJldmVyc2UiLCJhdHRyaWJ1dGVzIiwic2VuZCIsIm1ldGhvZCIsInRocm93RXJyb3JXaGVuUmVzcG9uc2VOb3RPayIsIm9rIiwiaWNvbnMiLCJsZW5ndGgiLCJzcmMiLCJzcGxpdCIsInF1ZXJ5U2VsZWN0b3IiLCJnZXRBdHRyaWJ1dGUiLCJ0aGVtZV9jb2xvciIsImNvbG9yIiwiaXNWYWxpZCIsInRvSGV4U3RyaW5nIiwibm9kZU5hbWUiLCJvZyIsInNob3J0X25hbWUiLCJub2RlRGVzY3JpcHRpb24iLCJtZXRhIiwicmVkaXMiXSwibWFwcGluZ3MiOiI7Ozs7Ozs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBU0EsR0FBRyxRQUFRLFdBQVc7QUFDL0IsU0FBU0MsTUFBTSxFQUFFQyxVQUFVLFFBQVEsaUJBQWlCO0FBQ3BELE9BQU9DLGVBQWUsYUFBYTtBQUNuQyxZQUFZQyxXQUFXLFVBQVU7QUFDakMsWUFBWUMsZ0JBQWdCLG1CQUFtQjtBQUcvQyxTQUFTQyxFQUFFLFFBQVEsbUJBQWtCO0FBQ3JDLFNBQVNDLGFBQWEsUUFBUSxxQkFBMEI7QUFDeEQsU0FBU0Msa0JBQWtCLFFBQVEsMEJBQStCO0FBQ2xFLFNBQVNDLFFBQVEsUUFBUSxtQkFBa0I7QUFDM0MsU0FBU0Msd0JBQXdCLFFBQVEsZ0NBQXFDO0FBc0I5RSxPQUFPLE1BQU1DOzs7OztJQUNKQyxPQUFlO0lBRXZCLFlBQ0MsQUFBUUMsa0JBQXNDLEVBQzlDLEFBQVFDLGFBQTRCLEVBQ3BDLEFBQVFDLHdCQUFrRCxFQUMxRCxBQUNRQyxXQUF3QixDQUMvQjthQUxPSCxxQkFBQUE7YUFDQUMsZ0JBQUFBO2FBQ0FDLDJCQUFBQTthQUVBQyxjQUFBQTtRQUVSLElBQUksQ0FBQ0osTUFBTSxHQUFHLElBQUksQ0FBQ0UsYUFBYSxDQUFDRyxTQUFTLENBQUMsWUFBWTtJQUN4RDtJQUVBLE1BRWFDLFFBQVFDLElBQVksRUFBMEI7UUFDMUQsb0NBQW9DO1FBQ3BDLElBQUksQ0FBQ0gsV0FBVyxDQUFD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