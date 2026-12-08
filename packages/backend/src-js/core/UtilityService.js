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
 */ import { URL, domainToASCII } from "node:url";
import { Inject, Injectable } from "@nestjs/common";
import RE2 from "re2";
import semver from "semver";
import { DI } from "../di-symbols.js";
import { bindThis } from "../decorators.js";
import { MiMeta } from "../models/Meta.js";
export class UtilityService {
    config;
    meta;
    constructor(config, meta){
        this.config = config;
        this.meta = meta;
    }
    getFullApAccount(username, host) {
        return host ? `${username}@${this.toPuny(host)}` : `${username}@${this.toPuny(this.config.host)}`;
    }
    isSelfHost(host) {
        if (host == null) return true;
        return this.toPuny(this.config.host) === this.toPuny(host);
    }
    isUriLocal(uri) {
        return this.punyHost(uri) === this.toPuny(this.config.host);
    }
    // メールアドレスのバリデーションを行う
    // https://html.spec.whatwg.org/multipage/input.html#valid-e-mail-address
    validateEmailFormat(email) {
        const regexp = /^[a-zA-Z0-9.!#$%&'*+\/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/;
        return regexp.test(email);
    }
    isBlockedHost(blockedHosts, host) {
        if (host == null) return false;
        return blockedHosts.some((x)=>`.${host.toLowerCase()}`.endsWith(`.${x}`));
    }
    isSilencedHost(silencedHosts, host) {
        if (!silencedHosts || host == null) return false;
        return silencedHosts.some((x)=>`.${host.toLowerCase()}`.endsWith(`.${x}`));
    }
    isMediaSilencedHost(silencedHosts, host) {
        if (!silencedHosts || host == null) return false;
        return silencedHosts.some((x)=>host.toLowerCase() === x);
    }
    concatNoteContentsForKeyWordCheck(content) {
        /**
		 * ノートの内容を結合してキーワードチェック用の文字列を生成する
		 * cwとtextは内容が繋がっているかもしれないので間に何も入れずにチェックする
		 */ return `${content.cw ?? ''}${content.text ?? ''}\n${(content.pollChoices ?? []).join('\n')}\n${(content.others ?? []).join('\n')}`;
    }
    isKeyWordIncluded(text, keyWords) {
        if (keyWords.length === 0) return false;
        if (text === '') return false;
        const regexpregexp = /^\/(.+)\/(.*)$/;
        const matched = keyWords.some((filter)=>{
            // represents RegExp
            const regexp = filter.match(regexpregexp);
            // This should never happen due to input sanitisation.
            if (!regexp) {
                const words = filter.split(' ');
                return words.every((keyword)=>text.includes(keyword));
            }
            try {
                // TODO: RE2インスタンスをキャッシュ
                return new RE2(regexp[1], regexp[2]).test(text);
            } catch (_) {
                // This should never happen due to input sanitisation.
                return false;
            }
        });
        return matched;
    }
    extractDbHost(uri) {
        const url = new URL(uri);
        return this.toPuny(url.host);
    }
    toPuny(host) {
        return domainToASCII(host.toLowerCase());
    }
    toPunyNullable(host) {
        if (host == null) return null;
        return domainToASCII(host.toLowerCase());
    }
    punyHost(url) {
        const urlObj = new URL(url);
        const host = `${this.toPuny(urlObj.hostname)}${urlObj.port.length > 0 ? ':' + urlObj.port : ''}`;
        return host;
    }
    isFederationAllowedHost(host) {
        if (this.isSelfHost(host)) return true;
        if (this.meta.federation === 'none') return false;
        if (this.meta.federation === 'specified' && !this.meta.federationHosts.some((x)=>`.${host.toLowerCase()}`.endsWith(`.${x}`))) return false;
        if (this.isBlockedHost(this.meta.blockedHosts, host)) return false;
        return true;
    }
    isFederationAllowedUri(uri) {
        const host = this.extractDbHost(uri);
        return this.isFederationAllowedHost(host);
    }
    isDeliverSuspendedSoftware(software) {
        if (software.softwareName == null) return undefined;
        if (software.softwareVersion == null) {
            // software version is null; suspend iff versionRange is *
            return this.meta.deliverSuspendedSoftware.find((x)=>x.software === software.softwareName && x.versionRange.trim() === '*');
        } else {
            const softwareVersion = software.softwareVersion;
            return this.meta.deliverSuspendedSoftware.find((x)=>x.software === software.softwareName && semver.satisfies(softwareVersion, x.versionRange, {
                    includePrerelease: true
                }));
        }
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        String,
        Object
    ]),
    _ts_metadata("design:returntype", String)
], UtilityService.prototype, "getFullApAccount", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object
    ]),
    _ts_metadata("design:returntype", Boolean)
], UtilityService.prototype, "isSelfHost", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        String
    ]),
    _ts_metadata("design:returntype", Boolean)
], UtilityService.prototype, "isUriLocal", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        String
    ]),
    _ts_metadata("design:returntype", Boolean)
], UtilityService.prototype, "validateEmailFormat", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Array,
        Object
    ]),
    _ts_metadata("design:returntype", Boolean)
], UtilityService.prototype, "isBlockedHost", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        Object
    ]),
    _ts_metadata("design:returntype", Boolean)
], UtilityService.prototype, "isSilencedHost", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        Object
    ]),
    _ts_metadata("design:returntype", Boolean)
], UtilityService.prototype, "isMediaSilencedHost", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object
    ]),
    _ts_metadata("design:returntype", String)
], UtilityService.prototype, "concatNoteContentsForKeyWordCheck", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        String,
        Array
    ]),
    _ts_metadata("design:returntype", Boolean)
], UtilityService.prototype, "isKeyWordIncluded", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        String
    ]),
    _ts_metadata("design:returntype", String)
], UtilityService.prototype, "extractDbHost", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        String
    ]),
    _ts_metadata("design:returntype", String)
], UtilityService.prototype, "toPuny", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object
    ]),
    _ts_metadata("design:returntype", Object)
], UtilityService.prototype, "toPunyNullable", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        String
    ]),
    _ts_metadata("design:returntype", String)
], UtilityService.prototype, "punyHost", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        String
    ]),
    _ts_metadata("design:returntype", Boolean)
], UtilityService.prototype, "isFederationAllowedHost", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        String
    ]),
    _ts_metadata("design:returntype", Boolean)
], UtilityService.prototype, "isFederationAllowedUri", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof Pick === "undefined" ? Object : Pick
    ]),
    _ts_metadata("design:returntype", Object)
], UtilityService.prototype, "isDeliverSuspendedSoftware", null);
UtilityService = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.config)),
    _ts_param(1, Inject(DI.meta)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof Config === "undefined" ? Object : Config,
        typeof MiMeta === "undefined" ? Object : MiMeta
    ])
], UtilityService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9jb3JlL1V0aWxpdHlTZXJ2aWNlLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBVUkwsIGRvbWFpblRvQVNDSUkgfSBmcm9tICdub2RlOnVybCc7XG5pbXBvcnQgeyBJbmplY3QsIEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgUkUyIGZyb20gJ3JlMic7XG5pbXBvcnQgc2VtdmVyIGZyb20gJ3NlbXZlcic7XG5pbXBvcnQgeyBESSB9IGZyb20gJ0AvZGktc3ltYm9scy5qcyc7XG5pbXBvcnQgdHlwZSB7IENvbmZpZyB9IGZyb20gJ0AvY29uZmlnLmpzJztcbmltcG9ydCB7IGJpbmRUaGlzIH0gZnJvbSAnQC9kZWNvcmF0b3JzLmpzJztcbmltcG9ydCB7IE1pTWV0YSwgU29mdHdhcmVTdXNwZW5zaW9uIH0gZnJvbSAnQC9tb2RlbHMvTWV0YS5qcyc7XG5pbXBvcnQgeyBNaUluc3RhbmNlIH0gZnJvbSAnQC9tb2RlbHMvSW5zdGFuY2UuanMnO1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgY2xhc3MgVXRpbGl0eVNlcnZpY2Uge1xuXHRjb25zdHJ1Y3Rvcihcblx0XHRASW5qZWN0KERJLmNvbmZpZylcblx0XHRwcml2YXRlIGNvbmZpZzogQ29uZmlnLFxuXG5cdFx0QEluamVjdChESS5tZXRhKVxuXHRcdHByaXZhdGUgbWV0YTogTWlNZXRhLFxuXHQpIHtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgZ2V0RnVsbEFwQWNjb3VudCh1c2VybmFtZTogc3RyaW5nLCBob3N0OiBzdHJpbmcgfCBudWxsKTogc3RyaW5nIHtcblx0XHRyZXR1cm4gaG9zdCA/IGAke3VzZXJuYW1lfUAke3RoaXMudG9QdW55KGhvc3QpfWAgOiBgJHt1c2VybmFtZX1AJHt0aGlzLnRvUHVueSh0aGlzLmNvbmZpZy5ob3N0KX1gO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBpc1NlbGZIb3N0KGhvc3Q6IHN0cmluZyB8IG51bGwpOiBib29sZWFuIHtcblx0XHRpZiAoaG9zdCA9PSBudWxsKSByZXR1cm4gdHJ1ZTtcblx0XHRyZXR1cm4gdGhpcy50b1B1bnkodGhpcy5jb25maWcuaG9zdCkgPT09IHRoaXMudG9QdW55KGhvc3QpO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBpc1VyaUxvY2FsKHVyaTogc3RyaW5nKTogYm9vbGVhbiB7XG5cdFx0cmV0dXJuIHRoaXMucHVueUhvc3QodXJpKSA9PT0gdGhpcy50b1B1bnkodGhpcy5jb25maWcuaG9zdCk7XG5cdH1cblxuXHQvLyDjg6Hjg7zjg6vjgqLjg4njg6zjgrnjga7jg5Djg6rjg4fjg7zjgrfjg6fjg7PjgpLooYzjgYZcblx0Ly8gaHR0cHM6Ly9odG1sLnNwZWMud2hhdHdnLm9yZy9tdWx0aXBhZ2UvaW5wdXQuaHRtbCN2YWxpZC1lLW1haWwtYWRkcmVzc1xuXHRAYmluZFRoaXNcblx0cHVibGljIHZhbGlkYXRlRW1haWxGb3JtYXQoZW1haWw6IHN0cmluZyk6IGJvb2xlYW4ge1xuXHRcdGNvbnN0IHJlZ2V4cCA9IC9eW2EtekEtWjAtOS4hIyQlJicqK1xcLz0/Xl9ge3x9fi1dK0BbYS16QS1aMC05XSg/OlthLXpBLVowLTktXXswLDYxfVthLXpBLVowLTldKT8oPzpcXC5bYS16QS1aMC05XSg/OlthLXpBLVowLTktXXswLDYxfVthLXpBLVowLTldKT8pKiQvO1xuXHRcdHJldHVybiByZWdleHAudGVzdChlbWFpbCk7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGlzQmxvY2tlZEhvc3QoYmxvY2tlZEhvc3RzOiBzdHJpbmdbXSwgaG9zdDogc3RyaW5nIHwgbnVsbCk6IGJvb2xlYW4ge1xuXHRcdGlmIChob3N0ID09IG51bGwpIHJldHVybiBmYWxzZTtcblx0XHRyZXR1cm4gYmxvY2tlZEhvc3RzLnNvbWUoeCA9PiBgLiR7aG9zdC50b0xvd2VyQ2FzZSgpfWAuZW5kc1dpdGgoYC4ke3h9YCkpO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBpc1NpbGVuY2VkSG9zdChzaWxlbmNlZEhvc3RzOiBzdHJpbmdbXSB8IHVuZGVmaW5lZCwgaG9zdDogc3RyaW5nIHwgbnVsbCk6IGJvb2xlYW4ge1xuXHRcdGlmICghc2lsZW5jZWRIb3N0cyB8fCBob3N0ID09IG51bGwpIHJldHVybiBmYWxzZTtcblx0XHRyZXR1cm4gc2lsZW5jZWRIb3N0cy5zb21lKHggPT4gYC4ke2hvc3QudG9Mb3dlckNhc2UoKX1gLmVuZHNXaXRoKGAuJHt4fWApKTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgaXNNZWRpYVNpbGVuY2VkSG9zdChzaWxlbmNlZEhvc3RzOiBzdHJpbmdbXSB8IHVuZGVmaW5lZCwgaG9zdDogc3RyaW5nIHwgbnVsbCk6IGJvb2xlYW4ge1xuXHRcdGlmICghc2lsZW5jZWRIb3N0cyB8fCBob3N0ID09IG51bGwpIHJldHVybiBmYWxzZTtcblx0XHRyZXR1cm4gc2lsZW5jZWRIb3N0cy5zb21lKHggPT4gaG9zdC50b0xvd2VyQ2FzZSgpID09PSB4KTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgY29uY2F0Tm90ZUNvbnRlbnRzRm9yS2V5V29yZENoZWNrKGNvbnRlbnQ6IHtcblx0XHRjdz86IHN0cmluZyB8IG51bGw7XG5cdFx0dGV4dD86IHN0cmluZyB8IG51bGw7XG5cdFx0cG9sbENob2ljZXM/OiBzdHJpbmdbXSB8IG51bGw7XG5cdFx0b3RoZXJzPzogc3RyaW5nW10gfCBudWxsO1xuXHR9KTogc3RyaW5nIHtcblx0XHQvKipcblx0XHQgKiDjg47jg7zjg4jjga7lhoXlrrnjgpLntZDlkIjjgZfjgabjgq3jg7zjg6/jg7zjg4njg4Hjgqfjg4Pjgq/nlKjjga7mloflrZfliJfjgpLnlJ/miJDjgZnjgotcblx0XHQgKiBjd+OBqHRleHTjga/lhoXlrrnjgYznuYvjgYzjgaPjgabjgYTjgovjgYvjgoLjgZfjgozjgarjgYTjga7jgafplpPjgavkvZXjgoLlhaXjgozjgZrjgavjg4Hjgqfjg4Pjgq/jgZnjgotcblx0XHQgKi9cblx0XHRyZXR1cm4gYCR7Y29udGVudC5jdyA/PyAnJ30ke2NvbnRlbnQudGV4dCA/PyAnJ31cXG4keyhjb250ZW50LnBvbGxDaG9pY2VzID8/IFtdKS5qb2luKCdcXG4nKX1cXG4keyhjb250ZW50Lm90aGVycyA/PyBbXSkuam9pbignXFxuJyl9YDtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgaXNLZXlXb3JkSW5jbHVkZWQodGV4dDogc3RyaW5nLCBrZXlXb3Jkczogc3RyaW5nW10pOiBib29sZWFuIHtcblx0XHRpZiAoa2V5V29yZHMubGVuZ3RoID09PSAwKSByZXR1cm4gZmFsc2U7XG5cdFx0aWYgKHRleHQgPT09ICcnKSByZXR1cm4gZmFsc2U7XG5cblx0XHRjb25zdCByZWdleHByZWdleHAgPSAvXlxcLyguKylcXC8oLiopJC87XG5cblx0XHRjb25zdCBtYXRjaGVkID0ga2V5V29yZHMuc29tZShmaWx0ZXIgPT4ge1xuXHRcdFx0Ly8gcmVwcmVzZW50cyBSZWdFeHBcblx0XHRcdGNvbnN0IHJlZ2V4cCA9IGZpbHRlci5tYXRjaChyZWdleHByZWdleHApO1xuXHRcdFx0Ly8gVGhpcyBzaG91bGQgbmV2ZXIgaGFwcGVuIGR1ZSB0byBpbnB1dCBzYW5pdGlzYXRpb24uXG5cdFx0XHRpZiAoIXJlZ2V4cCkge1xuXHRcdFx0XHRjb25zdCB3b3JkcyA9IGZpbHRlci5zcGxpdCgnICcpO1xuXHRcdFx0XHRyZXR1cm4gd29yZHMuZXZlcnkoa2V5d29yZCA9PiB0ZXh0LmluY2x1ZGVzKGtleXdvcmQpKTtcblx0XHRcdH1cblx0XHRcdHRyeSB7XG5cdFx0XHRcdC8vIFRPRE86IFJFMuOCpOODs+OCueOCv+ODs+OCueOCkuOCreODo+ODg+OCt+ODpVxuXHRcdFx0XHRyZXR1cm4gbmV3IFJFMihyZWdleHBbMV0sIHJlZ2V4cFsyXSkudGVzdCh0ZXh0KTtcblx0XHRcdH0gY2F0Y2ggKF8pIHtcblx0XHRcdFx0Ly8gVGhpcyBzaG91bGQgbmV2ZXIgaGFwcGVuIGR1ZSB0byBpbnB1dCBzYW5pdGlzYXRpb24uXG5cdFx0XHRcdHJldHVybiBmYWxzZTtcblx0XHRcdH1cblx0XHR9KTtcblxuXHRcdHJldHVybiBtYXRjaGVkO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBleHRyYWN0RGJIb3N0KHVyaTogc3RyaW5nKTogc3RyaW5nIHtcblx0XHRjb25zdCB1cmwgPSBuZXcgVVJMKHVyaSk7XG5cdFx0cmV0dXJuIHRoaXMudG9QdW55KHVybC5ob3N0KTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgdG9QdW55KGhvc3Q6IHN0cmluZyk6IHN0cmluZyB7XG5cdFx0cmV0dXJuIGRvbWFpblRvQVNDSUkoaG9zdC50b0xvd2VyQ2FzZSgpKTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgdG9QdW55TnVsbGFibGUoaG9zdDogc3RyaW5nIHwgbnVsbCB8IHVuZGVmaW5lZCk6IHN0cmluZyB8IG51bGwge1xuXHRcdGlmIChob3N0ID09IG51bGwpIHJldHVybiBudWxsO1xuXHRcdHJldHVybiBkb21haW5Ub0FTQ0lJKGhvc3QudG9Mb3dlckNhc2UoKSk7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIHB1bnlIb3N0KHVybDogc3RyaW5nKTogc3RyaW5nIHtcblx0XHRjb25zdCB1cmxPYmogPSBuZXcgVVJMKHVybCk7XG5cdFx0Y29uc3QgaG9zdCA9IGAke3RoaXMudG9QdW55KHVybE9iai5ob3N0bmFtZSl9JHt1cmxPYmoucG9ydC5sZW5ndGggPiAwID8gJzonICsgdXJsT2JqLnBvcnQgOiAnJ31gO1xuXHRcdHJldHVybiBob3N0O1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBpc0ZlZGVyYXRpb25BbGxvd2VkSG9zdChob3N0OiBzdHJpbmcpOiBib29sZWFuIHtcblx0XHRpZiAodGhpcy5pc1NlbGZIb3N0KGhvc3QpKSByZXR1cm4gdHJ1ZTtcblx0XHRpZiAodGhpcy5tZXRhLmZlZGVyYXRpb24gPT09ICdub25lJykgcmV0dXJuIGZhbHNlO1xuXHRcdGlmICh0aGlzLm1ldGEuZmVkZXJhdGlvbiA9PT0gJ3NwZWNpZmllZCcgJiYgIXRoaXMubWV0YS5mZWRlcmF0aW9uSG9zdHMuc29tZSh4ID0+IGAuJHtob3N0LnRvTG93ZXJDYXNlKCl9YC5lbmRzV2l0aChgLiR7eH1gKSkpIHJldHVybiBmYWxzZTtcblx0XHRpZiAodGhpcy5pc0Jsb2NrZWRIb3N0KHRoaXMubWV0YS5ibG9ja2VkSG9zdHMsIGhvc3QpKSByZXR1cm4gZmFsc2U7XG5cblx0XHRyZXR1cm4gdHJ1ZTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgaXNGZWRlcmF0aW9uQWxsb3dlZFVyaSh1cmk6IHN0cmluZyk6IGJvb2xlYW4ge1xuXHRcdGNvbnN0IGhvc3QgPSB0aGlzLmV4dHJhY3REYkhvc3QodXJpKTtcblx0XHRyZXR1cm4gdGhpcy5pc0ZlZGVyYXRpb25BbGxvd2VkSG9zdChob3N0KTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgaXNEZWxpdmVyU3VzcGVuZGVkU29mdHdhcmUoc29mdHdhcmU6IFBpY2s8TWlJbnN0YW5jZSwgJ3NvZnR3YXJlTmFtZScgfCAnc29mdHdhcmVWZXJzaW9uJz4pOiBTb2Z0d2FyZVN1c3BlbnNpb24gfCB1bmRlZmluZWQge1xuXHRcdGlmIChzb2Z0d2FyZS5zb2Z0d2FyZU5hbWUgPT0gbnVsbCkgcmV0dXJuIHVuZGVmaW5lZDtcblx0XHRpZiAoc29mdHdhcmUuc29mdHdhcmVWZXJzaW9uID09IG51bGwpIHtcblx0XHRcdC8vIHNvZnR3YXJlIHZlcnNpb24gaXMgbnVsbDsgc3VzcGVuZCBpZmYgdmVyc2lvblJhbmdlIGlzICpcblx0XHRcdHJldHVybiB0aGlzLm1ldGEuZGVsaXZlclN1c3BlbmRlZFNvZnR3YXJlLmZpbmQoeCA9PlxuXHRcdFx0XHR4LnNvZnR3YXJlID09PSBzb2Z0d2FyZS5zb2Z0d2FyZU5hbWVcblx0XHRcdFx0JiYgeC52ZXJzaW9uUmFuZ2UudHJpbSgpID09PSAnKicpO1xuXHRcdH0gZWxzZSB7XG5cdFx0XHRjb25zdCBzb2Z0d2FyZVZlcnNpb24gPSBzb2Z0d2FyZS5zb2Z0d2FyZVZlcnNpb247XG5cdFx0XHRyZXR1cm4gdGhpcy5tZXRhLmRlbGl2ZXJTdXNwZW5kZWRTb2Z0d2FyZS5maW5kKHggPT5cblx0XHRcdFx0eC5zb2Z0d2FyZSA9PT0gc29mdHdhcmUuc29mdHdhcmVOYW1lXG5cdFx0XHRcdCYmIHNlbXZlci5zYXRpc2ZpZXMoc29mdHdhcmVWZXJzaW9uLCB4LnZlcnNpb25SYW5nZSwgeyBpbmNsdWRlUHJlcmVsZWFzZTogdHJ1ZSB9KSk7XG5cdFx0fVxuXHR9XG59XG4iXSwibmFtZXMiOlsiVVJMIiwiZG9tYWluVG9BU0NJSSIsIkluamVjdCIsIkluamVjdGFibGUiLCJSRTIiLCJzZW12ZXIiLCJESSIsImJpbmRUaGlzIiwiTWlNZXRhIiwiVXRpbGl0eVNlcnZpY2UiLCJjb25maWciLCJtZXRhIiwiZ2V0RnVsbEFwQWNjb3VudCIsInVzZXJuYW1lIiwiaG9zdCIsInRvUHVueSIsImlzU2VsZkhvc3QiLCJpc1VyaUxvY2FsIiwidXJpIiwicHVueUhvc3QiLCJ2YWxpZGF0ZUVtYWlsRm9ybWF0IiwiZW1haWwiLCJyZWdleHAiLCJ0ZXN0IiwiaXNCbG9ja2VkSG9zdCIsImJsb2NrZWRIb3N0cyIsInNvbWUiLCJ4IiwidG9Mb3dlckNhc2UiLCJlbmRzV2l0aCIsImlzU2lsZW5jZWRIb3N0Iiwic2lsZW5jZWRIb3N0cyIsImlzTWVkaWFTaWxlbmNlZEhvc3QiLCJjb25jYXROb3RlQ29udGVudHNGb3JLZXlXb3JkQ2hlY2siLCJjb250ZW50IiwiY3ciLCJ0ZXh0IiwicG9sbENob2ljZXMiLCJqb2luIiwib3RoZXJzIiwiaXNLZXlXb3JkSW5jbHVkZWQiLCJrZXlXb3JkcyIsImxlbmd0aCIsInJlZ2V4cHJlZ2V4cCIsIm1hdGNoZWQiLCJmaWx0ZXIiLCJtYXRjaCIsIndvcmRzIiwic3BsaXQiLCJldmVyeSIsImtleXdvcmQiLCJpbmNsdWRlcyIsIl8iLCJleHRyYWN0RGJIb3N0IiwidXJsIiwidG9QdW55TnVsbGFibGUiLCJ1cmxPYmoiLCJob3N0bmFtZSIsInBvcnQiLCJpc0ZlZGVyYXRpb25BbGxvd2VkSG9zdCIsImZlZGVyYXRpb24iLCJmZWRlcmF0aW9uSG9zdHMiLCJpc0ZlZGVyYXRpb25BbGxvd2VkVXJpIiwiaXNEZWxpdmVyU3VzcGVuZGVkU29mdHdhcmUiLCJzb2Z0d2FyZSIsInNvZnR3YXJlTmFtZSIsInVuZGVmaW5lZCIsInNvZnR3YXJlVmVyc2lvbiIsImRlbGl2ZXJTdXNwZW5kZWRTb2Z0d2FyZSIsImZpbmQiLCJ2ZXJzaW9uUmFuZ2UiLCJ0cmltIiwic2F0aXNmaWVzIiwiaW5jbHVkZVByZXJlbGVhc2UiXSwibWFwcGluZ3MiOiI7Ozs7Ozs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBU0EsR0FBRyxFQUFFQyxhQUFhLFFBQVEsV0FBVztBQUM5QyxTQUFTQyxNQUFNLEVBQUVDLFVBQVUsUUFBUSxpQkFBaUI7QUFDcEQsT0FBT0MsU0FBUyxNQUFNO0FBQ3RCLE9BQU9DLFlBQVksU0FBUztBQUM1QixTQUFTQyxFQUFFLFFBQVEsbUJBQWtCO0FBRXJDLFNBQVNDLFFBQVEsUUFBUSxtQkFBa0I7QUFDM0MsU0FBU0MsTUFBTSxRQUE0QixvQkFBbUI7QUFJOUQsT0FBTyxNQUFNQzs7O0lBQ1osWUFDQyxBQUNRQyxNQUFjLEVBRXRCLEFBQ1FDLElBQVksQ0FDbkI7YUFKT0QsU0FBQUE7YUFHQUMsT0FBQUE7SUFFVDtJQUdPQyxpQkFBaUJDLFFBQWdCLEVBQUVDLElBQW1CLEVBQVU7UUFDdEUsT0FBT0EsT0FBTyxHQUFHRCxTQUFTLENBQUMsRUFBRSxJQUFJLENBQUNFLE1BQU0sQ0FBQ0QsT0FBTyxHQUFHLEdBQUdELFNBQVMsQ0FBQyxFQUFFLElBQUksQ0FBQ0UsTUFBTSxDQUFDLElBQUksQ0FBQ0wsTUFBTSxDQUFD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