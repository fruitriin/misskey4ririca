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
 */ import * as http from "node:http";
import * as https from "node:https";
import * as net from "node:net";
import * as stream from "node:stream";
import ipaddr from "ipaddr.js";
import CacheableLookup from "cacheable-lookup";
import fetch from "node-fetch";
import { HttpProxyAgent, HttpsProxyAgent } from "hpagent";
import { Inject, Injectable } from "@nestjs/common";
import { DI } from "../di-symbols.js";
import { StatusError } from "../misc/status-error.js";
import { bindThis } from "../decorators.js";
import { validateContentTypeSetAsActivityPub } from "./activitypub/misc/validator.js";
import { assertActivityMatchesUrl, FetchAllowSoftFailMask } from "./activitypub/misc/check-against-url.js";
class HttpRequestServiceAgent extends http.Agent {
    config;
    constructor(config, options){
        super(options), this.config = config;
    }
    createConnection(options, callback) {
        const socket = super.createConnection(options, callback);
        if (socket == null) {
            throw new Error('Failed to create socket');
        }
        socket.on('connect', ()=>{
            if (socket instanceof net.Socket && process.env.NODE_ENV === 'production') {
                const address = socket.remoteAddress;
                if (address && ipaddr.isValid(address)) {
                    if (this.isPrivateIp(address)) {
                        socket.destroy(new Error(`Blocked address: ${address}`));
                    }
                }
            }
        });
        return socket;
    }
    isPrivateIp(ip) {
        const parsedIp = ipaddr.parse(ip);
        for (const net of this.config.allowedPrivateNetworks ?? []){
            const cidr = ipaddr.parseCIDR(net);
            if (cidr[0].kind() === parsedIp.kind() && parsedIp.match(ipaddr.parseCIDR(net))) {
                return false;
            }
        }
        return parsedIp.range() !== 'unicast';
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof http === "undefined" || typeof http.ClientRequestArgs === "undefined" ? Object : http.ClientRequestArgs,
        Function
    ]),
    _ts_metadata("design:returntype", typeof stream === "undefined" || typeof stream.Duplex === "undefined" ? Object : stream.Duplex)
], HttpRequestServiceAgent.prototype, "createConnection", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        String
    ]),
    _ts_metadata("design:returntype", Boolean)
], HttpRequestServiceAgent.prototype, "isPrivateIp", null);
class HttpsRequestServiceAgent extends https.Agent {
    config;
    constructor(config, options){
        super(options), this.config = config;
    }
    createConnection(options, callback) {
        const socket = super.createConnection(options, callback);
        if (socket == null) {
            throw new Error('Failed to create socket');
        }
        socket.on('connect', ()=>{
            if (socket instanceof net.Socket && process.env.NODE_ENV === 'production') {
                const address = socket.remoteAddress;
                if (address && ipaddr.isValid(address)) {
                    if (this.isPrivateIp(address)) {
                        socket.destroy(new Error(`Blocked address: ${address}`));
                    }
                }
            }
        });
        return socket;
    }
    isPrivateIp(ip) {
        const parsedIp = ipaddr.parse(ip);
        for (const net of this.config.allowedPrivateNetworks ?? []){
            const cidr = ipaddr.parseCIDR(net);
            if (cidr[0].kind() === parsedIp.kind() && parsedIp.match(ipaddr.parseCIDR(net))) {
                return false;
            }
        }
        return parsedIp.range() !== 'unicast';
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof http === "undefined" || typeof http.ClientRequestArgs === "undefined" ? Object : http.ClientRequestArgs,
        Function
    ]),
    _ts_metadata("design:returntype", typeof stream === "undefined" || typeof stream.Duplex === "undefined" ? Object : stream.Duplex)
], HttpsRequestServiceAgent.prototype, "createConnection", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        String
    ]),
    _ts_metadata("design:returntype", Boolean)
], HttpsRequestServiceAgent.prototype, "isPrivateIp", null);
export class HttpRequestService {
    config;
    /**
	 * Get http non-proxy agent (without local address filtering)
	 */ httpNative;
    /**
	 * Get https non-proxy agent (without local address filtering)
	 */ httpsNative;
    /**
	 * Get http non-proxy agent
	 */ http;
    /**
	 * Get https non-proxy agent
	 */ https;
    /**
	 * Get http proxy or non-proxy agent
	 */ httpAgent;
    /**
	 * Get https proxy or non-proxy agent
	 */ httpsAgent;
    constructor(config){
        this.config = config;
        const cache = new CacheableLookup({
            maxTtl: 3600,
            errorTtl: 30,
            lookup: false
        });
        const agentOption = {
            keepAlive: true,
            keepAliveMsecs: 30 * 1000,
            lookup: cache.lookup,
            localAddress: config.outgoingAddress
        };
        this.httpNative = new http.Agent(agentOption);
        this.httpsNative = new https.Agent(agentOption);
        this.http = new HttpRequestServiceAgent(config, agentOption);
        this.https = new HttpsRequestServiceAgent(config, agentOption);
        const maxSockets = Math.max(256, config.deliverJobConcurrency ?? 128);
        this.httpAgent = config.proxy ? new HttpProxyAgent({
            keepAlive: true,
            keepAliveMsecs: 30 * 1000,
            maxSockets,
            maxFreeSockets: 256,
            scheduling: 'lifo',
            proxy: config.proxy,
            localAddress: config.outgoingAddress
        }) : this.http;
        this.httpsAgent = config.proxy ? new HttpsProxyAgent({
            keepAlive: true,
            keepAliveMsecs: 30 * 1000,
            maxSockets,
            maxFreeSockets: 256,
            scheduling: 'lifo',
            proxy: config.proxy,
            localAddress: config.outgoingAddress
        }) : this.https;
    }
    /**
	 * Get agent by URL
	 * @param url URL
	 * @param bypassProxy Always bypass proxy
	 * @param isLocalAddressAllowed
	 */ getAgentByUrl(url, bypassProxy = false, isLocalAddressAllowed = false) {
        if (bypassProxy || (this.config.proxyBypassHosts ?? []).includes(url.hostname)) {
            if (isLocalAddressAllowed) {
                return url.protocol === 'http:' ? this.httpNative : this.httpsNative;
            }
            return url.protocol === 'http:' ? this.http : this.https;
        } else {
            if (isLocalAddressAllowed && !this.config.proxy) {
                return url.protocol === 'http:' ? this.httpNative : this.httpsNative;
            }
            return url.protocol === 'http:' ? this.httpAgent : this.httpsAgent;
        }
    }
    /**
	 * Get agent for http by URL
	 * @param url URL
	 * @param isLocalAddressAllowed
	 */ getAgentForHttp(url, isLocalAddressAllowed = false) {
        if ((this.config.proxyBypassHosts ?? []).includes(url.hostname)) {
            return isLocalAddressAllowed ? this.httpNative : this.http;
        } else {
            return this.httpAgent;
        }
    }
    /**
	 * Get agent for https by URL
	 * @param url URL
	 * @param isLocalAddressAllowed
	 */ getAgentForHttps(url, isLocalAddressAllowed = false) {
        if ((this.config.proxyBypassHosts ?? []).includes(url.hostname)) {
            return isLocalAddressAllowed ? this.httpsNative : this.https;
        } else {
            return this.httpsAgent;
        }
    }
    async getActivityJson(url, isLocalAddressAllowed = false, allowSoftfail = FetchAllowSoftFailMask.Strict) {
        const res = await this.send(url, {
            method: 'GET',
            headers: {
                Accept: 'application/activity+json, application/ld+json; profile="https://www.w3.org/ns/activitystreams"'
            },
            timeout: 5000,
            size: 1024 * 256,
            isLocalAddressAllowed: isLocalAddressAllowed
        }, {
            throwErrorWhenResponseNotOk: true,
            validators: [
                validateContentTypeSetAsActivityPub
            ]
        });
        const finalUrl = res.url; // redirects may have been involved
        const activity = await res.json();
        assertActivityMatchesUrl(url, activity, finalUrl, allowSoftfail);
        return activity;
    }
    async getJson(url, accept = 'application/json, */*', headers, isLocalAddressAllowed = false) {
        const res = await this.send(url, {
            method: 'GET',
            headers: Object.assign({
                Accept: accept
            }, headers ?? {}),
            timeout: 5000,
            size: 1024 * 256,
            isLocalAddressAllowed: isLocalAddressAllowed
        });
        return await res.json();
    }
    async getHtml(url, accept = 'text/html, */*', headers, isLocalAddressAllowed = false) {
        const res = await this.send(url, {
            method: 'GET',
            headers: Object.assign({
                Accept: accept
            }, headers ?? {}),
            timeout: 5000,
            isLocalAddressAllowed: isLocalAddressAllowed
        });
        return await res.text();
    }
    async send(url, args = {}, extra = {
        throwErrorWhenResponseNotOk: true,
        validators: []
    }) {
        const timeout = args.timeout ?? 5000;
        const controller = new AbortController();
        setTimeout(()=>{
            controller.abort();
        }, timeout);
        const isLocalAddressAllowed = args.isLocalAddressAllowed ?? false;
        const res = await fetch(url, {
            method: args.method ?? 'GET',
            headers: {
                'User-Agent': this.config.userAgent,
                ...args.headers ?? {}
            },
            body: args.body,
            size: args.size ?? 10 * 1024 * 1024,
            agent: (url)=>this.getAgentByUrl(url, false, isLocalAddressAllowed),
            signal: controller.signal
        });
        if (!res.ok && extra.throwErrorWhenResponseNotOk) {
            throw new StatusError(`${res.status} ${res.statusText}`, res.status, res.statusText);
        }
        if (res.ok) {
            for (const validator of extra.validators ?? []){
                validator(res);
            }
        }
        return res;
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof URL === "undefined" ? Object : URL,
        void 0,
        void 0
    ]),
    _ts_metadata("design:returntype", Object)
], HttpRequestService.prototype, "getAgentByUrl", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof URL === "undefined" ? Object : URL,
        void 0
    ]),
    _ts_metadata("design:returntype", typeof http === "undefined" || typeof http.Agent === "undefined" ? Object : http.Agent)
], HttpRequestService.prototype, "getAgentForHttp", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof URL === "undefined" ? Object : URL,
        void 0
    ]),
    _ts_metadata("design:returntype", typeof https === "undefined" || typeof https.Agent === "undefined" ? Object : https.Agent)
], HttpRequestService.prototype, "getAgentForHttps", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        String,
        void 0,
        typeof FetchAllowSoftFailMask === "undefined" ? Object : FetchAllowSoftFailMask
    ]),
    _ts_metadata("design:returntype", Promise)
], HttpRequestService.prototype, "getActivityJson", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        String,
        void 0,
        typeof Record === "undefined" ? Object : Record,
        void 0
    ]),
    _ts_metadata("design:returntype", Promise)
], HttpRequestService.prototype, "getJson", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        String,
        void 0,
        typeof Record === "undefined" ? Object : Record,
        void 0
    ]),
    _ts_metadata("design:returntype", Promise)
], HttpRequestService.prototype, "getHtml", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        String,
        Object,
        typeof HttpRequestSendOptions === "undefined" ? Object : HttpRequestSendOptions
    ]),
    _ts_metadata("design:returntype", Promise)
], HttpRequestService.prototype, "send", null);
HttpRequestService = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.config)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof Config === "undefined" ? Object : Config
    ])
], HttpRequestService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9jb3JlL0h0dHBSZXF1ZXN0U2VydmljZS50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0ICogYXMgaHR0cCBmcm9tICdub2RlOmh0dHAnO1xuaW1wb3J0ICogYXMgaHR0cHMgZnJvbSAnbm9kZTpodHRwcyc7XG5pbXBvcnQgKiBhcyBuZXQgZnJvbSAnbm9kZTpuZXQnO1xuaW1wb3J0ICogYXMgc3RyZWFtIGZyb20gJ25vZGU6c3RyZWFtJztcbmltcG9ydCBpcGFkZHIgZnJvbSAnaXBhZGRyLmpzJztcbmltcG9ydCBDYWNoZWFibGVMb29rdXAgZnJvbSAnY2FjaGVhYmxlLWxvb2t1cCc7XG5pbXBvcnQgZmV0Y2ggZnJvbSAnbm9kZS1mZXRjaCc7XG5pbXBvcnQgeyBIdHRwUHJveHlBZ2VudCwgSHR0cHNQcm94eUFnZW50IH0gZnJvbSAnaHBhZ2VudCc7XG5pbXBvcnQgeyBJbmplY3QsIEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgeyBESSB9IGZyb20gJ0AvZGktc3ltYm9scy5qcyc7XG5pbXBvcnQgdHlwZSB7IENvbmZpZyB9IGZyb20gJ0AvY29uZmlnLmpzJztcbmltcG9ydCB7IFN0YXR1c0Vycm9yIH0gZnJvbSAnQC9taXNjL3N0YXR1cy1lcnJvci5qcyc7XG5pbXBvcnQgeyBiaW5kVGhpcyB9IGZyb20gJ0AvZGVjb3JhdG9ycy5qcyc7XG5pbXBvcnQgeyB2YWxpZGF0ZUNvbnRlbnRUeXBlU2V0QXNBY3Rpdml0eVB1YiB9IGZyb20gJ0AvY29yZS9hY3Rpdml0eXB1Yi9taXNjL3ZhbGlkYXRvci5qcyc7XG5pbXBvcnQgeyBhc3NlcnRBY3Rpdml0eU1hdGNoZXNVcmwsIEZldGNoQWxsb3dTb2Z0RmFpbE1hc2sgfSBmcm9tICdAL2NvcmUvYWN0aXZpdHlwdWIvbWlzYy9jaGVjay1hZ2FpbnN0LXVybC5qcyc7XG5pbXBvcnQgdHlwZSB7IElPYmplY3QgfSBmcm9tICdAL2NvcmUvYWN0aXZpdHlwdWIvdHlwZS5qcyc7XG5pbXBvcnQgdHlwZSB7IFJlc3BvbnNlIH0gZnJvbSAnbm9kZS1mZXRjaCc7XG5pbXBvcnQgdHlwZSB7IFVSTCB9IGZyb20gJ25vZGU6dXJsJztcblxuZXhwb3J0IHR5cGUgSHR0cFJlcXVlc3RTZW5kT3B0aW9ucyA9IHtcblx0dGhyb3dFcnJvcldoZW5SZXNwb25zZU5vdE9rOiBib29sZWFuO1xuXHR2YWxpZGF0b3JzPzogKChyZXM6IFJlc3BvbnNlKSA9PiB2b2lkKVtdO1xufTtcblxuY2xhc3MgSHR0cFJlcXVlc3RTZXJ2aWNlQWdlbnQgZXh0ZW5kcyBodHRwLkFnZW50IHtcblx0Y29uc3RydWN0b3IoXG5cdFx0cHJpdmF0ZSBjb25maWc6IENvbmZpZyxcblx0XHRvcHRpb25zPzogaHR0cC5BZ2VudE9wdGlvbnMsXG5cdCkge1xuXHRcdHN1cGVyKG9wdGlvbnMpO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBjcmVhdGVDb25uZWN0aW9uKG9wdGlvbnM6IGh0dHAuQ2xpZW50UmVxdWVzdEFyZ3MsIGNhbGxiYWNrPzogKGVycjogRXJyb3IgfCBudWxsLCBzdHJlYW06IHN0cmVhbS5EdXBsZXgpID0+IHZvaWQpOiBzdHJlYW0uRHVwbGV4IHtcblx0XHRjb25zdCBzb2NrZXQgPSBzdXBlci5jcmVhdGVDb25uZWN0aW9uKG9wdGlvbnMsIGNhbGxiYWNrKTtcblxuXHRcdGlmIChzb2NrZXQgPT0gbnVsbCkge1xuXHRcdFx0dGhyb3cgbmV3IEVycm9yKCdGYWlsZWQgdG8gY3JlYXRlIHNvY2tldCcpO1xuXHRcdH1cblxuXHRcdHNvY2tldC5vbignY29ubmVjdCcsICgpID0+IHtcblx0XHRcdGlmIChzb2NrZXQgaW5zdGFuY2VvZiBuZXQuU29ja2V0ICYmIHByb2Nlc3MuZW52Lk5PREVfRU5WID09PSAncHJvZHVjdGlvbicpIHtcblx0XHRcdFx0Y29uc3QgYWRkcmVzcyA9IHNvY2tldC5yZW1vdGVBZGRyZXNzO1xuXHRcdFx0XHRpZiAoYWRkcmVzcyAmJiBpcGFkZHIuaXNWYWxpZChhZGRyZXNzKSkge1xuXHRcdFx0XHRcdGlmICh0aGlzLmlzUHJpdmF0ZUlwKGFkZHJlc3MpKSB7XG5cdFx0XHRcdFx0XHRzb2NrZXQuZGVzdHJveShuZXcgRXJyb3IoYEJsb2NrZWQgYWRkcmVzczogJHthZGRyZXNzfWApKTtcblx0XHRcdFx0XHR9XG5cdFx0XHRcdH1cblx0XHRcdH1cblx0XHR9KTtcblxuXHRcdHJldHVybiBzb2NrZXQ7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHJpdmF0ZSBpc1ByaXZhdGVJcChpcDogc3RyaW5nKTogYm9vbGVhbiB7XG5cdFx0Y29uc3QgcGFyc2VkSXAgPSBpcGFkZHIucGFyc2UoaXApO1xuXG5cdFx0Zm9yIChjb25zdCBuZXQgb2YgdGhpcy5jb25maWcuYWxsb3dlZFByaXZhdGVOZXR3b3JrcyA/PyBbXSkge1xuXHRcdFx0Y29uc3QgY2lkciA9IGlwYWRkci5wYXJzZUNJRFIobmV0KTtcblx0XHRcdGlmIChjaWRyWzBdLmtpbmQoKSA9PT0gcGFyc2VkSXAua2luZCgpICYmIHBhcnNlZElwLm1hdGNoKGlwYWRkci5wYXJzZUNJRFIobmV0KSkpIHtcblx0XHRcdFx0cmV0dXJuIGZhbHNlO1xuXHRcdFx0fVxuXHRcdH1cblxuXHRcdHJldHVybiBwYXJzZWRJcC5yYW5nZSgpICE9PSAndW5pY2FzdCc7XG5cdH1cbn1cblxuY2xhc3MgSHR0cHNSZXF1ZXN0U2VydmljZUFnZW50IGV4dGVuZHMgaHR0cHMuQWdlbnQge1xuXHRjb25zdHJ1Y3Rvcihcblx0XHRwcml2YXRlIGNvbmZpZzogQ29uZmlnLFxuXHRcdG9wdGlvbnM/OiBodHRwcy5BZ2VudE9wdGlvbnMsXG5cdCkge1xuXHRcdHN1cGVyKG9wdGlvbnMpO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBjcmVhdGVDb25uZWN0aW9uKG9wdGlvbnM6IGh0dHAuQ2xpZW50UmVxdWVzdEFyZ3MsIGNhbGxiYWNrPzogKGVycjogRXJyb3IgfCBudWxsLCBzdHJlYW06IHN0cmVhbS5EdXBsZXgpID0+IHZvaWQpOiBzdHJlYW0uRHVwbGV4IHtcblx0XHRjb25zdCBzb2NrZXQgPSBzdXBlci5jcmVhdGVDb25uZWN0aW9uKG9wdGlvbnMsIGNhbGxiYWNrKTtcblxuXHRcdGlmIChzb2NrZXQgPT0gbnVsbCkge1xuXHRcdFx0dGhyb3cgbmV3IEVycm9yKCdGYWlsZWQgdG8gY3JlYXRlIHNvY2tldCcpO1xuXHRcdH1cblxuXHRcdHNvY2tldC5vbignY29ubmVjdCcsICgpID0+IHtcblx0XHRcdGlmIChzb2NrZXQgaW5zdGFuY2VvZiBuZXQuU29ja2V0ICYmIHByb2Nlc3MuZW52Lk5PREVfRU5WID09PSAncHJvZHVjdGlvbicpIHtcblx0XHRcdFx0Y29uc3QgYWRkcmVzcyA9IHNvY2tldC5yZW1vdGVBZGRyZXNzO1xuXHRcdFx0XHRpZiAoYWRkcmVzcyAmJiBpcGFkZHIuaXNWYWxpZChhZGRyZXNzKSkge1xuXHRcdFx0XHRcdGlmICh0aGlzLmlzUHJpdmF0ZUlwKGFkZHJlc3MpKSB7XG5cdFx0XHRcdFx0XHRzb2NrZXQuZGVzdHJveShuZXcgRXJyb3IoYEJsb2NrZWQgYWRkcmVzczogJHthZGRyZXNzfWApKTtcblx0XHRcdFx0XHR9XG5cdFx0XHRcdH1cblx0XHRcdH1cblx0XHR9KTtcblxuXHRcdHJldHVybiBzb2NrZXQ7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHJpdmF0ZSBpc1ByaXZhdGVJcChpcDogc3RyaW5nKTogYm9vbGVhbiB7XG5cdFx0Y29uc3QgcGFyc2VkSXAgPSBpcGFkZHIucGFyc2UoaXApO1xuXG5cdFx0Zm9yIChjb25zdCBuZXQgb2YgdGhpcy5jb25maWcuYWxsb3dlZFByaXZhdGVOZXR3b3JrcyA/PyBbXSkge1xuXHRcdFx0Y29uc3QgY2lkciA9IGlwYWRkci5wYXJzZUNJRFIobmV0KTtcblx0XHRcdGlmIChjaWRyWzBdLmtpbmQoKSA9PT0gcGFyc2VkSXAua2luZCgpICYmIHBhcnNlZElwLm1hdGNoKGlwYWRkci5wYXJzZUNJRFIobmV0KSkpIHtcblx0XHRcdFx0cmV0dXJuIGZhbHNlO1xuXHRcdFx0fVxuXHRcdH1cblxuXHRcdHJldHVybiBwYXJzZWRJcC5yYW5nZSgpICE9PSAndW5pY2FzdCc7XG5cdH1cbn1cblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGNsYXNzIEh0dHBSZXF1ZXN0U2VydmljZSB7XG5cdC8qKlxuXHQgKiBHZXQgaHR0cCBub24tcHJveHkgYWdlbnQgKHdpdGhvdXQgbG9jYWwgYWRkcmVzcyBmaWx0ZXJpbmcpXG5cdCAqL1xuXHRwcml2YXRlIHJlYWRvbmx5IGh0dHBOYXRpdmU6IGh0dHAuQWdlbnQ7XG5cblx0LyoqXG5cdCAqIEdldCBodHRwcyBub24tcHJveHkgYWdlbnQgKHdpdGhvdXQgbG9jYWwgYWRkcmVzcyBmaWx0ZXJpbmcpXG5cdCAqL1xuXHRwcml2YXRlIHJlYWRvbmx5IGh0dHBzTmF0aXZlOiBodHRwcy5BZ2VudDtcblxuXHQvKipcblx0ICogR2V0IGh0dHAgbm9uLXByb3h5IGFnZW50XG5cdCAqL1xuXHRwcml2YXRlIHJlYWRvbmx5IGh0dHA6IGh0dHAuQWdlbnQ7XG5cblx0LyoqXG5cdCAqIEdldCBodHRwcyBub24tcHJveHkgYWdlbnRcblx0ICovXG5cdHByaXZhdGUgcmVhZG9ubHkgaHR0cHM6IGh0dHBzLkFnZW50O1xuXG5cdC8qKlxuXHQgKiBHZXQgaHR0cCBwcm94eSBvciBub24tcHJveHkgYWdlbnRcblx0ICovXG5cdHB1YmxpYyByZWFkb25seSBodHRwQWdlbnQ6IGh0dHAuQWdlbnQ7XG5cblx0LyoqXG5cdCAqIEdldCBodHRwcyBwcm94eSBvciBub24tcHJveHkgYWdlbnRcblx0ICovXG5cdHB1YmxpYyByZWFkb25seSBodHRwc0FnZW50OiBodHRwcy5BZ2VudDtcblxuXHRjb25zdHJ1Y3Rvcihcblx0XHRASW5qZWN0KERJLmNvbmZpZylcblx0XHRwcml2YXRlIGNvbmZpZzogQ29uZmlnLFxuXHQpIHtcblx0XHRjb25zdCBjYWNoZSA9IG5ldyBDYWNoZWFibGVMb29rdXAoe1xuXHRcdFx0bWF4VHRsOiAzNjAwLFx0Ly8gMWhvdXJzXG5cdFx0XHRlcnJvclR0bDogMzAsXHQvLyAzMHNlY3Ncblx0XHRcdGxvb2t1cDogZmFsc2UsXHQvLyBuYXRpdmXjga5kbnMubG9va3Vw44GrZmFsbGJhY2vjgZfjgarjgYRcblx0XHR9KTtcblxuXHRcdGNvbnN0IGFnZW50T3B0aW9uID0ge1xuXHRcdFx0a2VlcEFsaXZlOiB0cnVlLFxuXHRcdFx0a2VlcEFsaXZlTXNlY3M6IDMwICogMTAwMCxcblx0XHRcdGxvb2t1cDogY2FjaGUubG9va3VwIGFzIHVua25vd24gYXMgbmV0Lkxvb2t1cEZ1bmN0aW9uLFxuXHRcdFx0bG9jYWxBZGRyZXNzOiBjb25maWcub3V0Z29pbmdBZGRyZXNzLFxuXHRcdH07XG5cblx0XHR0aGlzLmh0dHBOYXRpdmUgPSBuZXcgaHR0cC5BZ2VudChhZ2VudE9wdGlvbik7XG5cblx0XHR0aGlzLmh0dHBzTmF0aXZlID0gbmV3IGh0dHBzLkFnZW50KGFnZW50T3B0aW9uKTtcblxuXHRcdHRoaXMuaHR0cCA9IG5ldyBIdHRwUmVxdWVzdFNlcnZpY2VBZ2VudChjb25maWcsIGFnZW50T3B0aW9uKTtcblxuXHRcdHRoaXMuaHR0cHMgPSBuZXcgSHR0cHNSZXF1ZXN0U2VydmljZUFnZW50KGNvbmZpZywgYWdlbnRPcHRpb24pO1xuXG5cdFx0Y29uc3QgbWF4U29ja2V0cyA9IE1hdGgubWF4KDI1NiwgY29uZmlnLmRlbGl2ZXJKb2JDb25jdXJyZW5jeSA/PyAxMjgpO1xuXG5cdFx0dGhpcy5odHRwQWdlbnQgPSBjb25maWcucHJveHlcblx0XHRcdD8gbmV3IEh0dHBQcm94eUFnZW50KHtcblx0XHRcdFx0a2VlcEFsaXZlOiB0cnVlLFxuXHRcdFx0XHRrZWVwQWxpdmVNc2VjczogMzAgKiAxMDAwLFxuXHRcdFx0XHRtYXhTb2NrZXRzLFxuXHRcdFx0XHRtYXhGcmVlU29ja2V0czogMjU2LFxuXHRcdFx0XHRzY2hlZHVsaW5nOiAnbGlmbycsXG5cdFx0XHRcdHByb3h5OiBjb25maWcucHJveHksXG5cdFx0XHRcdGxvY2FsQWRkcmVzczogY29uZmlnLm91dGdvaW5nQWRkcmVzcyxcblx0XHRcdH0pXG5cdFx0XHQ6IHRoaXMuaHR0cDtcblxuXHRcdHRoaXMuaHR0cHNBZ2VudCA9IGNvbmZpZy5wcm94eVxuXHRcdFx0PyBuZXcgSHR0cHNQcm94eUFnZW50KHtcblx0XHRcdFx0a2VlcEFsaXZlOiB0cnVlLFxuXHRcdFx0XHRrZWVwQWxpdmVNc2VjczogMzAgKiAxMDAwLFxuXHRcdFx0XHRtYXhTb2NrZXRzLFxuXHRcdFx0XHRtYXhGcmVlU29ja2V0czogMjU2LFxuXHRcdFx0XHRzY2hlZHVsaW5nOiAnbGlmbycsXG5cdFx0XHRcdHByb3h5OiBjb25maWcucHJveHksXG5cdFx0XHRcdGxvY2FsQWRkcmVzczogY29uZmlnLm91dGdvaW5nQWRkcmVzcyxcblx0XHRcdH0pXG5cdFx0XHQ6IHRoaXMuaHR0cHM7XG5cdH1cblxuXHQvKipcblx0ICogR2V0IGFnZW50IGJ5IFVSTFxuXHQgKiBAcGFyYW0gdXJsIFVSTFxuXHQgKiBAcGFyYW0gYnlwYXNzUHJveHkgQWx3YXlzIGJ5cGFzcyBwcm94eVxuXHQgKiBAcGFyYW0gaXNMb2NhbEFkZHJlc3NBbGxvd2VkXG5cdCAqL1xuXHRAYmluZFRoaXNcblx0cHVibGljIGdldEFnZW50QnlVcmwodXJsOiBVUkwsIGJ5cGFzc1Byb3h5ID0gZmFsc2UsIGlzTG9jYWxBZGRyZXNzQWxsb3dlZCA9IGZhbHNlKTogaHR0cC5BZ2VudCB8IGh0dHBzLkFnZW50IHtcblx0XHRpZiAoYnlwYXNzUHJveHkgfHwgKHRoaXMuY29uZmlnLnByb3h5QnlwYXNzSG9zdHMgPz8gW10pLmluY2x1ZGVzKHVybC5ob3N0bmFtZSkpIHtcblx0XHRcdGlmIChpc0xvY2FsQWRkcmVzc0FsbG93ZWQpIHtcblx0XHRcdFx0cmV0dXJuIHVybC5wcm90b2NvbCA9PT0gJ2h0dHA6JyA/IHRoaXMuaHR0cE5hdGl2ZSA6IHRoaXMuaHR0cHNOYXRpdmU7XG5cdFx0XHR9XG5cdFx0XHRyZXR1cm4gdXJsLnByb3RvY29sID09PSAnaHR0cDonID8gdGhpcy5odHRwIDogdGhpcy5odHRwcztcblx0XHR9IGVsc2Uge1xuXHRcdFx0aWYgKGlzTG9jYWxBZGRyZXNzQWxsb3dlZCAmJiAoIXRoaXMuY29uZmlnLnByb3h5KSkge1xuXHRcdFx0XHRyZXR1cm4gdXJsLnByb3RvY29sID09PSAnaHR0cDonID8gdGhpcy5odHRwTmF0aXZlIDogdGhpcy5odHRwc05hdGl2ZTtcblx0XHRcdH1cblx0XHRcdHJldHVybiB1cmwucHJvdG9jb2wgPT09ICdodHRwOicgPyB0aGlzLmh0dHBBZ2VudCA6IHRoaXMuaHR0cHNBZ2VudDtcblx0XHR9XG5cdH1cblxuXHQvKipcblx0ICogR2V0IGFnZW50IGZvciBodHRwIGJ5IFVSTFxuXHQgKiBAcGFyYW0gdXJsIFVSTFxuXHQgKiBAcGFyYW0gaXNMb2NhbEFkZHJlc3NBbGxvd2VkXG5cdCAqL1xuXHRAYmluZFRoaXNcblx0cHVibGljIGdldEFnZW50Rm9ySHR0cCh1cmw6IFVSTCwgaXNMb2NhbEFkZHJlc3NBbGxvd2VkID0gZmFsc2UpOiBodHRwLkFnZW50IHtcblx0XHRpZiAoKHRoaXMuY29uZmlnLnByb3h5QnlwYXNzSG9zdHMgPz8gW10pLmluY2x1ZGVzKHVybC5ob3N0bmFtZSkpIHtcblx0XHRcdHJldHVybiBpc0xvY2FsQWRkcmVzc0FsbG93ZWRcblx0XHRcdFx0PyB0aGlzLmh0dHBOYXRpdmVcblx0XHRcdFx0OiB0aGlzLmh0dHA7XG5cdFx0fSBlbHNlIHtcblx0XHRcdHJldHVybiB0aGlzLmh0dHBBZ2VudDtcblx0XHR9XG5cdH1cblxuXHQvKipcblx0ICogR2V0IGFnZW50IGZvciBodHRwcyBieSBVUkxcblx0ICogQHBhcmFtIHVybCBVUkxcblx0ICogQHBhcmFtIGlzTG9jYWxBZGRyZXNzQWxsb3dlZFxuXHQgKi9cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBnZXRBZ2VudEZvckh0dHBzKHVybDogVVJMLCBpc0xvY2FsQWRkcmVzc0FsbG93ZWQgPSBmYWxzZSk6IGh0dHBzLkFnZW50IHtcblx0XHRpZiAoKHRoaXMuY29uZmlnLnByb3h5QnlwYXNzSG9zdHMgPz8gW10pLmluY2x1ZGVzKHVybC5ob3N0bmFtZSkpIHtcblx0XHRcdHJldHVybiBpc0xvY2FsQWRkcmVzc0FsbG93ZWRcblx0XHRcdFx0PyB0aGlzLmh0dHBzTmF0aXZlXG5cdFx0XHRcdDogdGhpcy5odHRwcztcblx0XHR9IGVsc2Uge1xuXHRcdFx0cmV0dXJuIHRoaXMuaHR0cHNBZ2VudDtcblx0XHR9XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIGdldEFjdGl2aXR5SnNvbih1cmw6IHN0cmluZywgaXNMb2NhbEFkZHJlc3NBbGxvd2VkID0gZmFsc2UsIGFsbG93U29mdGZhaWw6IEZldGNoQWxsb3dTb2Z0RmFpbE1hc2sgPSBGZXRjaEFsbG93U29mdEZhaWxNYXNrLlN0cmljdCk6IFByb21pc2U8SU9iamVjdD4ge1xuXHRcdGNvbnN0IHJlcyA9IGF3YWl0IHRoaXMuc2VuZCh1cmwsIHtcblx0XHRcdG1ldGhvZDogJ0dFVCcsXG5cdFx0XHRoZWFkZXJzOiB7XG5cdFx0XHRcdEFjY2VwdDogJ2FwcGxpY2F0aW9uL2FjdGl2aXR5K2pzb24sIGFwcGxpY2F0aW9uL2xkK2pzb247IHByb2ZpbGU9XCJodHRwczovL3d3dy53My5vcmcvbnMvYWN0aXZpdHlzdHJlYW1zXCInLFxuXHRcdFx0fSxcblx0XHRcdHRpbWVvdXQ6IDUwMDAsXG5cdFx0XHRzaXplOiAxMDI0ICogMjU2LFxuXHRcdFx0aXNMb2NhbEFkZHJlc3NBbGxvd2VkOiBpc0xvY2FsQWRkcmVzc0FsbG93ZWQsXG5cdFx0fSwge1xuXHRcdFx0dGhyb3dFcnJvcldoZW5SZXNwb25zZU5vdE9rOiB0cnVlLFxuXHRcdFx0dmFsaWRhdG9yczogW3ZhbGlkYXRlQ29udGVudFR5cGVTZXRBc0FjdGl2aXR5UHViXSxcblx0XHR9KTtcblxuXHRcdGNvbnN0IGZpbmFsVXJsID0gcmVzLnVybDsgLy8gcmVkaXJlY3RzIG1heSBoYXZlIGJlZW4gaW52b2x2ZWRcblx0XHRjb25zdCBhY3Rpdml0eSA9IGF3YWl0IHJlcy5qc29uKCkgYXMgSU9iamVjdDtcblxuXHRcdGFzc2VydEFjdGl2aXR5TWF0Y2hlc1VybCh1cmwsIGFjdGl2aXR5LCBmaW5hbFVybCwgYWxsb3dTb2Z0ZmFpbCk7XG5cblx0XHRyZXR1cm4gYWN0aXZpdHk7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIGdldEpzb248VCA9IHVua25vd24+KHVybDogc3RyaW5nLCBhY2NlcHQgPSAnYXBwbGljYXRpb24vanNvbiwgKi8qJywgaGVhZGVycz86IFJlY29yZDxzdHJpbmcsIHN0cmluZz4sIGlzTG9jYWxBZGRyZXNzQWxsb3dlZCA9IGZhbHNlKTogUHJvbWlzZTxUPiB7XG5cdFx0Y29uc3QgcmVzID0gYXdhaXQgdGhpcy5zZW5kKHVybCwge1xuXHRcdFx0bWV0aG9kOiAnR0VUJyxcblx0XHRcdGhlYWRlcnM6IE9iamVjdC5hc3NpZ24oe1xuXHRcdFx0XHRBY2NlcHQ6IGFjY2VwdCxcblx0XHRcdH0sIGhlYWRlcnMgPz8ge30pLFxuXHRcdFx0dGltZW91dDogNTAwMCxcblx0XHRcdHNpemU6IDEwMjQgKiAyNTYsXG5cdFx0XHRpc0xvY2FsQWRkcmVzc0FsbG93ZWQ6IGlzTG9jYWxBZGRyZXNzQWxsb3dlZCxcblx0XHR9KTtcblxuXHRcdHJldHVybiBhd2FpdCByZXMuanNvbigpIGFzIFQ7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIGdldEh0bWwodXJsOiBzdHJpbmcsIGFjY2VwdCA9ICd0ZXh0L2h0bWwsICovKicsIGhlYWRlcnM/OiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmc+LCBpc0xvY2FsQWRkcmVzc0FsbG93ZWQgPSBmYWxzZSk6IFByb21pc2U8c3RyaW5nPiB7XG5cdFx0Y29uc3QgcmVzID0gYXdhaXQgdGhpcy5zZW5kKHVybCwge1xuXHRcdFx0bWV0aG9kOiAnR0VUJyxcblx0XHRcdGhlYWRlcnM6IE9iamVjdC5hc3NpZ24oe1xuXHRcdFx0XHRBY2NlcHQ6IGFjY2VwdCxcblx0XHRcdH0sIGhlYWRlcnMgPz8ge30pLFxuXHRcdFx0dGltZW91dDogNTAwMCxcblx0XHRcdGlzTG9jYWxBZGRyZXNzQWxsb3dlZDogaXNMb2NhbEFkZHJlc3NBbGxvd2VkLFxuXHRcdH0pO1xuXG5cdFx0cmV0dXJuIGF3YWl0IHJlcy50ZXh0KCk7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIHNlbmQoXG5cdFx0dXJsOiBzdHJpbmcsXG5cdFx0YXJnczoge1xuXHRcdFx0bWV0aG9kPzogc3RyaW5nLFxuXHRcdFx0Ym9keT86IHN0cmluZyxcblx0XHRcdGhlYWRlcnM/OiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmc+LFxuXHRcdFx0dGltZW91dD86IG51bWJlcixcblx0XHRcdHNpemU/OiBudW1iZXIsXG5cdFx0XHRpc0xvY2FsQWRkcmVzc0FsbG93ZWQ/OiBib29sZWFuLFxuXHRcdH0gPSB7fSxcblx0XHRleHRyYTogSHR0cFJlcXVlc3RTZW5kT3B0aW9ucyA9IHtcblx0XHRcdHRocm93RXJyb3JXaGVuUmVzcG9uc2VOb3RPazogdHJ1ZSxcblx0XHRcdHZhbGlkYXRvcnM6IFtdLFxuXHRcdH0sXG5cdCk6IFByb21pc2U8UmVzcG9uc2U+IHtcblx0XHRjb25zdCB0aW1lb3V0ID0gYXJncy50aW1lb3V0ID8/IDUwMDA7XG5cblx0XHRjb25zdCBjb250cm9sbGVyID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuXHRcdHNldFRpbWVvdXQoKCkgPT4ge1xuXHRcdFx0Y29udHJvbGxlci5hYm9ydCgpO1xuXHRcdH0sIHRpbWVvdXQpO1xuXG5cdFx0Y29uc3QgaXNMb2NhbEFkZHJlc3NBbGxvd2VkID0gYXJncy5pc0xvY2FsQWRkcmVzc0FsbG93ZWQgPz8gZmFsc2U7XG5cblx0XHRjb25zdCByZXMgPSBhd2FpdCBmZXRjaCh1cmwsIHtcblx0XHRcdG1ldGhvZDogYXJncy5tZXRob2QgPz8gJ0dFVCcsXG5cdFx0XHRoZWFkZXJzOiB7XG5cdFx0XHRcdCdVc2VyLUFnZW50JzogdGhpcy5jb25maWcudXNlckFnZW50LFxuXHRcdFx0XHQuLi4oYXJncy5oZWFkZXJzID8/IHt9KSxcblx0XHRcdH0sXG5cdFx0XHRib2R5OiBhcmdzLmJvZHksXG5cdFx0XHRzaXplOiBhcmdzLnNpemUgPz8gMTAgKiAxMDI0ICogMTAyNCxcblx0XHRcdGFnZW50OiAodXJsKSA9PiB0aGlzLmdldEFnZW50QnlVcmwodXJsLCBmYWxzZSwgaXNMb2NhbEFkZHJlc3NBbGxvd2VkKSxcblx0XHRcdHNpZ25hbDogY29udHJvbGxlci5zaWduYWwsXG5cdFx0fSk7XG5cblx0XHRpZiAoIXJlcy5vayAmJiBleHRyYS50aHJvd0Vycm9yV2hlblJlc3BvbnNlTm90T2spIHtcblx0XHRcdHRocm93IG5ldyBTdGF0dXNFcnJvcihgJHtyZXMuc3RhdHVzfSAke3Jlcy5zdGF0dXNUZXh0fWAsIHJlcy5zdGF0dXMsIHJlcy5zdGF0dXNUZXh0KTtcblx0XHR9XG5cblx0XHRpZiAocmVzLm9rKSB7XG5cdFx0XHRmb3IgKGNvbnN0IHZhbGlkYXRvciBvZiAoZXh0cmEudmFsaWRhdG9ycyA/PyBbXSkpIHtcblx0XHRcdFx0dmFsaWRhdG9yKHJlcyk7XG5cdFx0XHR9XG5cdFx0fVxuXG5cdFx0cmV0dXJuIHJlcztcblx0fVxufVxuIl0sIm5hbWVzIjpbImh0dHAiLCJodHRwcyIsIm5ldCIsInN0cmVhbSIsImlwYWRkciIsIkNhY2hlYWJsZUxvb2t1cCIsImZldGNoIiwiSHR0cFByb3h5QWdlbnQiLCJIdHRwc1Byb3h5QWdlbnQiLCJJbmplY3QiLCJJbmplY3RhYmxlIiwiREkiLCJTdGF0dXNFcnJvciIsImJpbmRUaGlzIiwidmFsaWRhdGVDb250ZW50VHlwZVNldEFzQWN0aXZpdHlQdWIiLCJhc3NlcnRBY3Rpdml0eU1hdGNoZXNVcmwiLCJGZXRjaEFsbG93U29mdEZhaWxNYXNrIiwiSHR0cFJlcXVlc3RTZXJ2aWNlQWdlbnQiLCJBZ2VudCIsImNvbmZpZyIsIm9wdGlvbnMiLCJjcmVhdGVDb25uZWN0aW9uIiwiY2FsbGJhY2siLCJzb2NrZXQiLCJFcnJvciIsIm9uIiwiU29ja2V0IiwicHJvY2VzcyIsImVudiIsIk5PREVfRU5WIiwiYWRkcmVzcyIsInJlbW90ZUFkZHJlc3MiLCJpc1ZhbGlkIiwiaXNQcml2YXRlSXAiLCJkZXN0cm95IiwiaXAiLCJwYXJzZWRJcCIsInBhcnNlIiwiYWxsb3dlZFByaXZhdGVOZXR3b3JrcyIsImNpZHIiLCJwYXJzZUNJRFIiLCJraW5kIiwibWF0Y2giLCJyYW5nZSIsIkh0dHBzUmVxdWVzdFNlcnZpY2VBZ2VudCIsIkh0dHBSZXF1ZXN0U2VydmljZSIsImh0dHBOYXRpdmUiLCJodHRwc05hdGl2ZSIsImh0dHBBZ2VudCIsImh0dHBzQWdlbnQiLCJjYWNoZSIsIm1heFR0bCIsImVycm9yVHRsIiwibG9va3VwIiwiYWdlbnRPcHRpb24iLCJrZWVwQWxpdmUiLCJrZWVwQWxpdmVNc2VjcyIsImxvY2FsQWRkcmVzcyIsIm91dGdvaW5nQWRkcmVzcyIsIm1heFNvY2tldHMiLCJNYXRoIiwibWF4IiwiZGVsaXZlckpvYkNvbmN1cnJlbmN5IiwicHJveHkiLCJtYXhGcmVlU29ja2V0cyIsInNjaGVkdWxpbmciLCJnZXRBZ2VudEJ5VXJsIiwidXJsIiwiYnlwYXNzUHJveHkiLCJpc0xvY2FsQWRkcmVzc0FsbG93ZWQiLCJwcm94eUJ5cGFzc0hvc3RzIiwiaW5jbHVkZXMiLCJob3N0bmFtZSIsInByb3RvY29sIiwiZ2V0QWdlbnRGb3JIdHRwIiwiZ2V0QWdlbnRGb3JIdHRwcyIsImdldEFjdGl2aXR5SnNvbiIsImFsbG93U29mdGZhaWwiLCJTdHJpY3QiLCJyZXMiLCJzZW5kIiwibWV0aG9kIiwiaGVhZGVycyIsIkFjY2VwdCIsInRpbWVvdXQiLCJzaXplIiwidGhyb3dFcnJvcldoZW5SZXNwb25zZU5vdE9rIiwidmFsaWRhdG9ycyIsImZpbmFsVXJsIiwiYWN0aXZpdHkiLCJqc29uIiwiZ2V0SnNvbiIsImFjY2VwdCIsIk9iamVjdCIsImFzc2lnbiIsImdldEh0bWwiLCJ0ZXh0IiwiYXJncyIsImV4dHJhIiwiY29udHJvbGxlciIsIkFib3J0Q29udHJvbGxlciIsInNldFRpbWVvdXQiLCJhYm9ydCIsInVzZXJBZ2VudCIsImJvZHkiLCJhZ2VudCIsInNpZ25hbCIsIm9rIiwic3RhdHVzIiwic3RhdHVzVGV4dCIsInZhbGlkYXRvciJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxZQUFZQSxVQUFVLFlBQVk7QUFDbEMsWUFBWUMsV0FBVyxhQUFhO0FBQ3BDLFlBQVlDLFNBQVMsV0FBVztBQUNoQyxZQUFZQyxZQUFZLGNBQWM7QUFDdEMsT0FBT0MsWUFBWSxZQUFZO0FBQy9CLE9BQU9DLHFCQUFxQixtQkFBbUI7QUFDL0MsT0FBT0MsV0FBVyxhQUFhO0FBQy9CLFNBQVNDLGNBQWMsRUFBRUMsZUFBZSxRQUFRLFVBQVU7QUFDMUQsU0FBU0MsTUFBTSxFQUFFQyxVQUFVLFFBQVEsaUJBQWlCO0FBQ3BELFNBQVNDLEVBQUUsUUFBUSxtQkFBa0I7QUFFckMsU0FBU0MsV0FBVyxRQUFRLDBCQUF5QjtBQUNyRCxTQUFTQyxRQUFRLFFBQVEsbUJBQWtCO0FBQzNDLFNBQVNDLG1DQUFtQyxRQUFRLGtDQUF1QztBQUMzRixTQUFTQyx3QkFBd0IsRUFBRUMsc0JBQXNCLFFBQVEsMENBQStDO0FBVWhILE1BQU1DLGdDQUFnQ2pCLEtBQUtrQixLQUFLOztJQUMvQyxZQUNDLEFBQVFDLE1BQWMsRUFDdEJDLE9BQTJCLENBQzFCO1FBQ0QsS0FBSyxDQUFDQSxlQUhFRCxTQUFBQTtJQUlUO0lBR09FLGlCQUFpQkQsT0FBK0IsRUFBRUUsUUFBNkQsRUFBaUI7UUFDdEksTUFBTUMsU0FBUyxLQUFLLENBQUNGLGlCQUFpQkQsU0FBU0U7UUFFL0MsSUFBSUMsVUFBVSxNQUFNO1lBQ25CLE1BQU0sSUFBSUMsTUFBTTtRQUNqQjtRQUVBRCxPQUFPRSxFQUFFLENBQUMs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