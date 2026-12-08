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
 */ import * as crypto from "node:crypto";
import { URL } from "node:url";
import { Inject, Injectable } from "@nestjs/common";
import * as htmlParser from "node-html-parser";
import { DI } from "../../di-symbols.js";
import { UserKeypairService } from "../UserKeypairService.js";
import { UtilityService } from "../UtilityService.js";
import { HttpRequestService } from "../HttpRequestService.js";
import { LoggerService } from "../LoggerService.js";
import { bindThis } from "../../decorators.js";
import { validateContentTypeSetAsActivityPub } from "./misc/validator.js";
import { assertActivityMatchesUrl, FetchAllowSoftFailMask as FetchAllowSoftFailMask } from "./misc/check-against-url.js";
export class ApRequestCreator {
    static createSignedPost(args) {
        const u = new URL(args.url);
        const digestHeader = args.digest ?? this.createDigest(args.body);
        const request = {
            url: u.href,
            method: 'POST',
            headers: this.#objectAssignWithLcKey({
                'Date': new Date().toUTCString(),
                'Host': u.host,
                'Content-Type': 'application/activity+json',
                'Digest': digestHeader
            }, args.additionalHeaders)
        };
        const result = this.#signToRequest(request, args.key, [
            '(request-target)',
            'date',
            'host',
            'digest'
        ]);
        return {
            request,
            signingString: result.signingString,
            signature: result.signature,
            signatureHeader: result.signatureHeader
        };
    }
    static createDigest(body) {
        return `SHA-256=${crypto.createHash('sha256').update(body).digest('base64')}`;
    }
    static createSignedGet(args) {
        const u = new URL(args.url);
        const request = {
            url: u.href,
            method: 'GET',
            headers: this.#objectAssignWithLcKey({
                'Accept': 'application/activity+json, application/ld+json; profile="https://www.w3.org/ns/activitystreams"',
                'Date': new Date().toUTCString(),
                'Host': new URL(args.url).host
            }, args.additionalHeaders)
        };
        const result = this.#signToRequest(request, args.key, [
            '(request-target)',
            'date',
            'host'
        ]);
        return {
            request,
            signingString: result.signingString,
            signature: result.signature,
            signatureHeader: result.signatureHeader
        };
    }
    static #signToRequest(request, key, includeHeaders) {
        const signingString = this.#genSigningString(request, includeHeaders);
        const signature = crypto.sign('sha256', Buffer.from(signingString), key.privateKeyPem).toString('base64');
        const signatureHeader = `keyId="${key.keyId}",algorithm="rsa-sha256",headers="${includeHeaders.join(' ')}",signature="${signature}"`;
        request.headers = this.#objectAssignWithLcKey(request.headers, {
            Signature: signatureHeader
        });
        // node-fetch will generate this for us. if we keep 'Host', it won't change with redirects!
        delete request.headers['host'];
        return {
            request,
            signingString,
            signature,
            signatureHeader
        };
    }
    static #genSigningString(request, includeHeaders) {
        request.headers = this.#lcObjectKey(request.headers);
        const results = [];
        for (const key of includeHeaders.map((x)=>x.toLowerCase())){
            if (key === '(request-target)') {
                results.push(`(request-target): ${request.method.toLowerCase()} ${new URL(request.url).pathname}`);
            } else {
                results.push(`${key}: ${request.headers[key]}`);
            }
        }
        return results.join('\n');
    }
    static #lcObjectKey(src) {
        const dst = {};
        for (const key of Object.keys(src).filter((x)=>x !== '__proto__' && typeof src[x] === 'string'))dst[key.toLowerCase()] = src[key];
        return dst;
    }
    static #objectAssignWithLcKey(a, b) {
        return Object.assign(this.#lcObjectKey(a), this.#lcObjectKey(b));
    }
}
export class ApRequestService {
    config;
    userKeypairService;
    httpRequestService;
    loggerService;
    utilityService;
    logger;
    constructor(config, userKeypairService, httpRequestService, loggerService, utilityService){
        this.config = config;
        this.userKeypairService = userKeypairService;
        this.httpRequestService = httpRequestService;
        this.loggerService = loggerService;
        this.utilityService = utilityService;
        // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
        this.logger = this.loggerService?.getLogger('ap-request'); // なぜか TypeError: Cannot read properties of undefined (reading 'getLogger') と言われる
    }
    async signedPost(user, url, object, digest) {
        const body = typeof object === 'string' ? object : JSON.stringify(object);
        const keypair = await this.userKeypairService.getUserKeypair(user.id);
        const req = ApRequestCreator.createSignedPost({
            key: {
                privateKeyPem: keypair.privateKey,
                keyId: `${this.config.url}/users/${user.id}#main-key`
            },
            url,
            body,
            digest,
            additionalHeaders: {}
        });
        await this.httpRequestService.send(url, {
            method: req.request.method,
            headers: req.request.headers,
            body
        });
    }
    /**
	 * Get AP object with http-signature
	 * @param user http-signature user
	 * @param url URL to fetch
	 */ async signedGet(url, user, allowSoftfail = FetchAllowSoftFailMask.Strict, followAlternate) {
        const _followAlternate = followAlternate ?? true;
        const keypair = await this.userKeypairService.getUserKeypair(user.id);
        const req = ApRequestCreator.createSignedGet({
            key: {
                privateKeyPem: keypair.privateKey,
                keyId: `${this.config.url}/users/${user.id}#main-key`
            },
            url,
            additionalHeaders: {}
        });
        const res = await this.httpRequestService.send(url, {
            method: req.request.method,
            headers: req.request.headers
        }, {
            throwErrorWhenResponseNotOk: true
        });
        //#region リクエスト先がhtmlかつactivity+jsonへのalternate linkタグがあるとき
        const contentType = res.headers.get('content-type');
        if (res.ok && (contentType ?? '').split(';')[0].trimEnd().toLowerCase() === 'text/html' && _followAlternate === true) {
            const html = await res.text();
            try {
                const document = htmlParser.parse(html);
                const alternate = document.querySelector('head > link[rel="alternate"][type="application/activity+json"]');
                if (alternate) {
                    const href = alternate.getAttribute('href');
                    if (href && this.utilityService.punyHost(url) === this.utilityService.punyHost(href)) {
                        return await this.signedGet(href, user, allowSoftfail, false);
                    }
                }
            } catch (_) {
            // something went wrong parsing the HTML, ignore the whole thing
            }
        }
        //#endregion
        validateContentTypeSetAsActivityPub(res);
        const finalUrl = res.url; // redirects may have been involved
        const activity = await res.json();
        assertActivityMatchesUrl(url, activity, finalUrl, allowSoftfail);
        return activity;
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        String,
        Object,
        String
    ]),
    _ts_metadata("design:returntype", Promise)
], ApRequestService.prototype, "signedPost", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        String,
        Object,
        typeof FetchAllowSoftFailMask === "undefined" ? Object : FetchAllowSoftFailMask,
        Boolean
    ]),
    _ts_metadata("design:returntype", Promise)
], ApRequestService.prototype, "signedGet", null);
ApRequestService = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.config)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof Config === "undefined" ? Object : Config,
        typeof UserKeypairService === "undefined" ? Object : UserKeypairService,
        typeof HttpRequestService === "undefined" ? Object : HttpRequestService,
        typeof LoggerService === "undefined" ? Object : LoggerService,
        typeof UtilityService === "undefined" ? Object : UtilityService
    ])
], ApRequestService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uL3NyYy9jb3JlL2FjdGl2aXR5cHViL0FwUmVxdWVzdFNlcnZpY2UudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCAqIGFzIGNyeXB0byBmcm9tICdub2RlOmNyeXB0byc7XG5pbXBvcnQgeyBVUkwgfSBmcm9tICdub2RlOnVybCc7XG5pbXBvcnQgeyBJbmplY3QsIEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgKiBhcyBodG1sUGFyc2VyIGZyb20gJ25vZGUtaHRtbC1wYXJzZXInO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuaW1wb3J0IHR5cGUgeyBDb25maWcgfSBmcm9tICdAL2NvbmZpZy5qcyc7XG5pbXBvcnQgdHlwZSB7IE1pVXNlciB9IGZyb20gJ0AvbW9kZWxzL1VzZXIuanMnO1xuaW1wb3J0IHsgVXNlcktleXBhaXJTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL1VzZXJLZXlwYWlyU2VydmljZS5qcyc7XG5pbXBvcnQgeyBVdGlsaXR5U2VydmljZSB9IGZyb20gJ0AvY29yZS9VdGlsaXR5U2VydmljZS5qcyc7XG5pbXBvcnQgeyBIdHRwUmVxdWVzdFNlcnZpY2UgfSBmcm9tICdAL2NvcmUvSHR0cFJlcXVlc3RTZXJ2aWNlLmpzJztcbmltcG9ydCB7IExvZ2dlclNlcnZpY2UgfSBmcm9tICdAL2NvcmUvTG9nZ2VyU2VydmljZS5qcyc7XG5pbXBvcnQgeyBiaW5kVGhpcyB9IGZyb20gJ0AvZGVjb3JhdG9ycy5qcyc7XG5pbXBvcnQgdHlwZSBMb2dnZXIgZnJvbSAnQC9sb2dnZXIuanMnO1xuaW1wb3J0IHsgdmFsaWRhdGVDb250ZW50VHlwZVNldEFzQWN0aXZpdHlQdWIgfSBmcm9tICdAL2NvcmUvYWN0aXZpdHlwdWIvbWlzYy92YWxpZGF0b3IuanMnO1xuaW1wb3J0IHsgYXNzZXJ0QWN0aXZpdHlNYXRjaGVzVXJsLCBGZXRjaEFsbG93U29mdEZhaWxNYXNrIGFzIEZldGNoQWxsb3dTb2Z0RmFpbE1hc2sgfSBmcm9tICdAL2NvcmUvYWN0aXZpdHlwdWIvbWlzYy9jaGVjay1hZ2FpbnN0LXVybC5qcyc7XG5pbXBvcnQgdHlwZSB7IElPYmplY3QgfSBmcm9tICcuL3R5cGUuanMnO1xuXG50eXBlIFJlcXVlc3QgPSB7XG5cdHVybDogc3RyaW5nO1xuXHRtZXRob2Q6IHN0cmluZztcblx0aGVhZGVyczogUmVjb3JkPHN0cmluZywgc3RyaW5nPjtcbn07XG5cbnR5cGUgU2lnbmVkID0ge1xuXHRyZXF1ZXN0OiBSZXF1ZXN0O1xuXHRzaWduaW5nU3RyaW5nOiBzdHJpbmc7XG5cdHNpZ25hdHVyZTogc3RyaW5nO1xuXHRzaWduYXR1cmVIZWFkZXI6IHN0cmluZztcbn07XG5cbnR5cGUgUHJpdmF0ZUtleSA9IHtcblx0cHJpdmF0ZUtleVBlbTogc3RyaW5nO1xuXHRrZXlJZDogc3RyaW5nO1xufTtcblxuZXhwb3J0IGNsYXNzIEFwUmVxdWVzdENyZWF0b3Ige1xuXHRzdGF0aWMgY3JlYXRlU2lnbmVkUG9zdChhcmdzOiB7IGtleTogUHJpdmF0ZUtleSwgdXJsOiBzdHJpbmcsIGJvZHk6IHN0cmluZywgZGlnZXN0Pzogc3RyaW5nLCBhZGRpdGlvbmFsSGVhZGVyczogUmVjb3JkPHN0cmluZywgc3RyaW5nPiB9KTogU2lnbmVkIHtcblx0XHRjb25zdCB1ID0gbmV3IFVSTChhcmdzLnVybCk7XG5cdFx0Y29uc3QgZGlnZXN0SGVhZGVyID0gYXJncy5kaWdlc3QgPz8gdGhpcy5jcmVhdGVEaWdlc3QoYXJncy5ib2R5KTtcblxuXHRcdGNvbnN0IHJlcXVlc3Q6IFJlcXVlc3QgPSB7XG5cdFx0XHR1cmw6IHUuaHJlZixcblx0XHRcdG1ldGhvZDogJ1BPU1QnLFxuXHRcdFx0aGVhZGVyczogdGhpcy4jb2JqZWN0QXNzaWduV2l0aExjS2V5KHtcblx0XHRcdFx0J0RhdGUnOiBuZXcgRGF0ZSgpLnRvVVRDU3RyaW5nKCksXG5cdFx0XHRcdCdIb3N0JzogdS5ob3N0LFxuXHRcdFx0XHQnQ29udGVudC1UeXBlJzogJ2FwcGxpY2F0aW9uL2FjdGl2aXR5K2pzb24nLFxuXHRcdFx0XHQnRGlnZXN0JzogZGlnZXN0SGVhZGVyLFxuXHRcdFx0fSwgYXJncy5hZGRpdGlvbmFsSGVhZGVycyksXG5cdFx0fTtcblxuXHRcdGNvbnN0IHJlc3VsdCA9IHRoaXMuI3NpZ25Ub1JlcXVlc3QocmVxdWVzdCwgYXJncy5rZXksIFsnKHJlcXVlc3QtdGFyZ2V0KScsICdkYXRlJywgJ2hvc3QnLCAnZGlnZXN0J10pO1xuXG5cdFx0cmV0dXJuIHtcblx0XHRcdHJlcXVlc3QsXG5cdFx0XHRzaWduaW5nU3RyaW5nOiByZXN1bHQuc2lnbmluZ1N0cmluZyxcblx0XHRcdHNpZ25hdHVyZTogcmVzdWx0LnNpZ25hdHVyZSxcblx0XHRcdHNpZ25hdHVyZUhlYWRlcjogcmVzdWx0LnNpZ25hdHVyZUhlYWRlcixcblx0XHR9O1xuXHR9XG5cblx0c3RhdGljIGNyZWF0ZURpZ2VzdChib2R5OiBzdHJpbmcpIHtcblx0XHRyZXR1cm4gYFNIQS0yNTY9JHtjcnlwdG8uY3JlYXRlSGFzaCgnc2hhMjU2JykudXBkYXRlKGJvZHkpLmRpZ2VzdCgnYmFzZTY0Jyl9YDtcblx0fVxuXG5cdHN0YXRpYyBjcmVhdGVTaWduZWRHZXQoYXJnczogeyBrZXk6IFByaXZhdGVLZXksIHVybDogc3RyaW5nLCBhZGRpdGlvbmFsSGVhZGVyczogUmVjb3JkPHN0cmluZywgc3RyaW5nPiB9KTogU2lnbmVkIHtcblx0XHRjb25zdCB1ID0gbmV3IFVSTChhcmdzLnVybCk7XG5cblx0XHRjb25zdCByZXF1ZXN0OiBSZXF1ZXN0ID0ge1xuXHRcdFx0dXJsOiB1LmhyZWYsXG5cdFx0XHRtZXRob2Q6ICdHRVQnLFxuXHRcdFx0aGVhZGVyczogdGhpcy4jb2JqZWN0QXNzaWduV2l0aExjS2V5KHtcblx0XHRcdFx0J0FjY2VwdCc6ICdhcHBsaWNhdGlvbi9hY3Rpdml0eStqc29uLCBhcHBsaWNhdGlvbi9sZCtqc29uOyBwcm9maWxlPVwiaHR0cHM6Ly93d3cudzMub3JnL25zL2FjdGl2aXR5c3RyZWFtc1wiJyxcblx0XHRcdFx0J0RhdGUnOiBuZXcgRGF0ZSgpLnRvVVRDU3RyaW5nKCksXG5cdFx0XHRcdCdIb3N0JzogbmV3IFVSTChhcmdzLnVybCkuaG9zdCxcblx0XHRcdH0sIGFyZ3MuYWRkaXRpb25hbEhlYWRlcnMpLFxuXHRcdH07XG5cblx0XHRjb25zdCByZXN1bHQgPSB0aGlzLiNzaWduVG9SZXF1ZXN0KHJlcXVlc3QsIGFyZ3Mua2V5LCBbJyhyZXF1ZXN0LXRhcmdldCknLCAnZGF0ZScsICdob3N0J10pO1xuXG5cdFx0cmV0dXJuIHtcblx0XHRcdHJlcXVlc3QsXG5cdFx0XHRzaWduaW5nU3RyaW5nOiByZXN1bHQuc2lnbmluZ1N0cmluZyxcblx0XHRcdHNpZ25hdHVyZTogcmVzdWx0LnNpZ25hdHVyZSxcblx0XHRcdHNpZ25hdHVyZUhlYWRlcjogcmVzdWx0LnNpZ25hdHVyZUhlYWRlcixcblx0XHR9O1xuXHR9XG5cblx0c3RhdGljICNzaWduVG9SZXF1ZXN0KHJlcXVlc3Q6IFJlcXVlc3QsIGtleTogUHJpdmF0ZUtleSwgaW5jbHVkZUhlYWRlcnM6IHN0cmluZ1tdKTogU2lnbmVkIHtcblx0XHRjb25zdCBzaWduaW5nU3RyaW5nID0gdGhpcy4jZ2VuU2lnbmluZ1N0cmluZyhyZXF1ZXN0LCBpbmNsdWRlSGVhZGVycyk7XG5cdFx0Y29uc3Qgc2lnbmF0dXJlID0gY3J5cHRvLnNpZ24oJ3NoYTI1NicsIEJ1ZmZlci5mcm9tKHNpZ25pbmdTdHJpbmcpLCBrZXkucHJpdmF0ZUtleVBlbSkudG9TdHJpbmcoJ2Jhc2U2NCcpO1xuXHRcdGNvbnN0IHNpZ25hdHVyZUhlYWRlciA9IGBrZXlJZD1cIiR7a2V5LmtleUlkfVwiLGFsZ29yaXRobT1cInJzYS1zaGEyNTZcIixoZWFkZXJzPVwiJHtpbmNsdWRlSGVhZGVycy5qb2luKCcgJyl9XCIsc2lnbmF0dXJlPVwiJHtzaWduYXR1cmV9XCJgO1xuXG5cdFx0cmVxdWVzdC5oZWFkZXJzID0gdGhpcy4jb2JqZWN0QXNzaWduV2l0aExjS2V5KHJlcXVlc3QuaGVhZGVycywge1xuXHRcdFx0U2lnbmF0dXJlOiBzaWduYXR1cmVIZWFkZXIsXG5cdFx0fSk7XG5cdFx0Ly8gbm9kZS1mZXRjaCB3aWxsIGdlbmVyYXRlIHRoaXMgZm9yIHVzLiBpZiB3ZSBrZWVwICdIb3N0JywgaXQgd29uJ3QgY2hhbmdlIHdpdGggcmVkaXJlY3RzIVxuXHRcdGRlbGV0ZSByZXF1ZXN0LmhlYWRlcnNbJ2hvc3QnXTtcblxuXHRcdHJldHVybiB7XG5cdFx0XHRyZXF1ZXN0LFxuXHRcdFx0c2lnbmluZ1N0cmluZyxcblx0XHRcdHNpZ25hdHVyZSxcblx0XHRcdHNpZ25hdHVyZUhlYWRlcixcblx0XHR9O1xuXHR9XG5cblx0c3RhdGljICNnZW5TaWduaW5nU3RyaW5nKHJlcXVlc3Q6IFJlcXVlc3QsIGluY2x1ZGVIZWFkZXJzOiBzdHJpbmdbXSk6IHN0cmluZyB7XG5cdFx0cmVxdWVzdC5oZWFkZXJzID0gdGhpcy4jbGNPYmplY3RLZXkocmVxdWVzdC5oZWFkZXJzKTtcblxuXHRcdGNvbnN0IHJlc3VsdHM6IHN0cmluZ1tdID0gW107XG5cblx0XHRmb3IgKGNvbnN0IGtleSBvZiBpbmNsdWRlSGVhZGVycy5tYXAoeCA9PiB4LnRvTG93ZXJDYXNlKCkpKSB7XG5cdFx0XHRpZiAoa2V5ID09PSAnKHJlcXVlc3QtdGFyZ2V0KScpIHtcblx0XHRcdFx0cmVzdWx0cy5wdXNoKGAocmVxdWVzdC10YXJnZXQpOiAke3JlcXVlc3QubWV0aG9kLnRvTG93ZXJDYXNlKCl9ICR7bmV3IFVSTChyZXF1ZXN0LnVybCkucGF0aG5hbWV9YCk7XG5cdFx0XHR9IGVsc2Uge1xuXHRcdFx0XHRyZXN1bHRzLnB1c2goYCR7a2V5fTogJHtyZXF1ZXN0LmhlYWRlcnNba2V5XX1gKTtcblx0XHRcdH1cblx0XHR9XG5cblx0XHRyZXR1cm4gcmVzdWx0cy5qb2luKCdcXG4nKTtcblx0fVxuXG5cdHN0YXRpYyAjbGNPYmplY3RLZXkoc3JjOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmc+KTogUmVjb3JkPHN0cmluZywgc3RyaW5nPiB7XG5cdFx0Y29uc3QgZHN0OiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmc+ID0ge307XG5cdFx0Zm9yIChjb25zdCBrZXkgb2YgT2JqZWN0LmtleXMoc3JjKS5maWx0ZXIoeCA9PiB4ICE9PSAnX19wcm90b19fJyAmJiB0eXBlb2Ygc3JjW3hdID09PSAnc3RyaW5nJykpIGRzdFtrZXkudG9Mb3dlckNhc2UoKV0gPSBzcmNba2V5XTtcblx0XHRyZXR1cm4gZHN0O1xuXHR9XG5cblx0c3RhdGljICNvYmplY3RBc3NpZ25XaXRoTGNLZXkoYTogUmVjb3JkPHN0cmluZywgc3RyaW5nPiwgYjogUmVjb3JkPHN0cmluZywgc3RyaW5nPik6IFJlY29yZDxzdHJpbmcsIHN0cmluZz4ge1xuXHRcdHJldHVybiBPYmplY3QuYXNzaWduKHRoaXMuI2xjT2JqZWN0S2V5KGEpLCB0aGlzLiNsY09iamVjdEtleShiKSk7XG5cdH1cbn1cblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGNsYXNzIEFwUmVxdWVzdFNlcnZpY2Uge1xuXHRwcml2YXRlIGxvZ2dlcjogTG9nZ2VyO1xuXG5cdGNvbnN0cnVjdG9yKFxuXHRcdEBJbmplY3QoREkuY29uZmlnKVxuXHRcdHByaXZhdGUgY29uZmlnOiBDb25maWcsXG5cblx0XHRwcml2YXRlIHVzZXJLZXlwYWlyU2VydmljZTogVXNlcktleXBhaXJTZXJ2aWNlLFxuXHRcdHByaXZhdGUgaHR0cFJlcXVlc3RTZXJ2aWNlOiBIdHRwUmVxdWVzdFNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBsb2dnZXJTZXJ2aWNlOiBMb2dnZXJTZXJ2aWNlLFxuXHRcdHByaXZhdGUgdXRpbGl0eVNlcnZpY2U6IFV0aWxpdHlTZXJ2aWNlLFxuXHQpIHtcblx0XHQvLyBlc2xpbnQtZGlzYWJsZS1uZXh0LWxpbmUgQHR5cGVzY3JpcHQtZXNsaW50L25vLXVubmVjZXNzYXJ5LWNvbmRpdGlvblxuXHRcdHRoaXMubG9nZ2VyID0gdGhpcy5sb2dnZXJTZXJ2aWNlPy5nZXRMb2dnZXIoJ2FwLXJlcXVlc3QnKTsgLy8g44Gq44Gc44GLIFR5cGVFcnJvcjogQ2Fubm90IHJlYWQgcHJvcGVydGllcyBvZiB1bmRlZmluZWQgKHJlYWRpbmcgJ2dldExvZ2dlcicpIOOBqOiogOOCj+OCjOOCi1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyBzaWduZWRQb3N0KHVzZXI6IHsgaWQ6IE1pVXNlclsnaWQnXSB9LCB1cmw6IHN0cmluZywgb2JqZWN0OiB1bmtub3duLCBkaWdlc3Q/OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcblx0XHRjb25zdCBib2R5ID0gdHlwZW9mIG9iamVjdCA9PT0gJ3N0cmluZycgPyBvYmplY3QgOiBKU09OLnN0cmluZ2lmeShvYmplY3QpO1xuXG5cdFx0Y29uc3Qga2V5cGFpciA9IGF3YWl0IHRoaXMudXNlcktleXBhaXJTZXJ2aWNlLmdldFVzZXJLZXlwYWlyKHVzZXIuaWQpO1xuXG5cdFx0Y29uc3QgcmVxID0gQXBSZXF1ZXN0Q3JlYXRvci5jcmVhdGVTaWduZWRQb3N0KHtcblx0XHRcdGtleToge1xuXHRcdFx0XHRwcml2YXRlS2V5UGVtOiBrZXlwYWlyLnByaXZhdGVLZXksXG5cdFx0XHRcdGtleUlkOiBgJHt0aGlzLmNvbmZpZy51cmx9L3VzZXJzLyR7dXNlci5pZH0jbWFpbi1rZXlgLFxuXHRcdFx0fSxcblx0XHRcdHVybCxcblx0XHRcdGJvZHksXG5cdFx0XHRkaWdlc3QsXG5cdFx0XHRhZGRpdGlvbmFsSGVhZGVyczoge1xuXHRcdFx0fSxcblx0XHR9KTtcblxuXHRcdGF3YWl0IHRoaXMuaHR0cFJlcXVlc3RTZXJ2aWNlLnNlbmQodXJsLCB7XG5cdFx0XHRtZXRob2Q6IHJlcS5yZXF1ZXN0Lm1ldGhvZCxcblx0XHRcdGhlYWRlcnM6IHJlcS5yZXF1ZXN0LmhlYWRlcnMsXG5cdFx0XHRib2R5LFxuXHRcdH0pO1xuXHR9XG5cblx0LyoqXG5cdCAqIEdldCBBUCBvYmplY3Qgd2l0aCBodHRwLXNpZ25hdHVyZVxuXHQgKiBAcGFyYW0gdXNlciBodHRwLXNpZ25hdHVyZSB1c2VyXG5cdCAqIEBwYXJhbSB1cmwgVVJMIHRvIGZldGNoXG5cdCAqL1xuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIHNpZ25lZEdldCh1cmw6IHN0cmluZywgdXNlcjogeyBpZDogTWlVc2VyWydpZCddIH0sIGFsbG93U29mdGZhaWw6IEZldGNoQWxsb3dTb2Z0RmFpbE1hc2sgPSBGZXRjaEFsbG93U29mdEZhaWxNYXNrLlN0cmljdCwgZm9sbG93QWx0ZXJuYXRlPzogYm9vbGVhbik6IFByb21pc2U8dW5rbm93bj4ge1xuXHRcdGNvbnN0IF9mb2xsb3dBbHRlcm5hdGUgPSBmb2xsb3dBbHRlcm5hdGUgPz8gdHJ1ZTtcblx0XHRjb25zdCBrZXlwYWlyID0gYXdhaXQgdGhpcy51c2VyS2V5cGFpclNlcnZpY2UuZ2V0VXNlcktleXBhaXIodXNlci5pZCk7XG5cblx0XHRjb25zdCByZXEgPSBBcFJlcXVlc3RDcmVhdG9yLmNyZWF0ZVNpZ25lZEdldCh7XG5cdFx0XHRrZXk6IHtcblx0XHRcdFx0cHJpdmF0ZUtleVBlbToga2V5cGFpci5wcml2YXRlS2V5LFxuXHRcdFx0XHRrZXlJZDogYCR7dGhpcy5jb25maWcudXJsfS91c2Vycy8ke3VzZXIuaWR9I21haW4ta2V5YCxcblx0XHRcdH0sXG5cdFx0XHR1cmwsXG5cdFx0XHRhZGRpdGlvbmFsSGVhZGVyczoge1xuXHRcdFx0fSxcblx0XHR9KTtcblxuXHRcdGNvbnN0IHJlcyA9IGF3YWl0IHRoaXMuaHR0cFJlcXVlc3RTZXJ2aWNlLnNlbmQodXJsLCB7XG5cdFx0XHRtZXRob2Q6IHJlcS5yZXF1ZXN0Lm1ldGhvZCxcblx0XHRcdGhlYWRlcnM6IHJlcS5yZXF1ZXN0LmhlYWRlcnMsXG5cdFx0fSwge1xuXHRcdFx0dGhyb3dFcnJvcldoZW5SZXNwb25zZU5vdE9rOiB0cnVlLFxuXHRcdH0pO1xuXG5cdFx0Ly8jcmVnaW9uIOODquOCr+OCqOOCueODiOWFiOOBjGh0bWzjgYvjgaRhY3Rpdml0eStqc29u44G444GuYWx0ZXJuYXRlIGxpbmvjgr/jgrDjgYzjgYLjgovjgajjgY1cblx0XHRjb25zdCBjb250ZW50VHlwZSA9IHJlcy5oZWFkZXJzLmdldCgnY29udGVudC10eXBlJyk7XG5cblx0XHRpZiAoXG5cdFx0XHRyZXMub2sgJiZcblx0XHRcdChjb250ZW50VHlwZSA/PyAnJykuc3BsaXQoJzsnKVswXS50cmltRW5kKCkudG9Mb3dlckNhc2UoKSA9PT0gJ3RleHQvaHRtbCcgJiZcblx0XHRcdF9mb2xsb3dBbHRlcm5hdGUgPT09IHRydWVcblx0XHQpIHtcblx0XHRcdGNvbnN0IGh0bWwgPSBhd2FpdCByZXMudGV4dCgpO1xuXG5cdFx0XHR0cnkge1xuXHRcdFx0XHRjb25zdCBkb2N1bWVudCA9IGh0bWxQYXJzZXIucGFyc2UoaHRtbCk7XG5cblx0XHRcdFx0Y29uc3QgYWx0ZXJuYXRlID0gZG9jdW1lbnQucXVlcnlTZWxlY3RvcignaGVhZCA+IGxpbmtbcmVsPVwiYWx0ZXJuYXRlXCJdW3R5cGU9XCJhcHBsaWNhdGlvbi9hY3Rpdml0eStqc29uXCJdJyk7XG5cdFx0XHRcdGlmIChhbHRlcm5hdGUpIHtcblx0XHRcdFx0XHRjb25zdCBocmVmID0gYWx0ZXJuYXRlLmdldEF0dHJpYnV0ZSgnaHJlZicpO1xuXHRcdFx0XHRcdGlmIChocmVmICYmIHRoaXMudXRpbGl0eVNlcnZpY2UucHVueUhvc3QodXJsKSA9PT0gdGhpcy51dGlsaXR5U2VydmljZS5wdW55SG9zdChocmVmKSkge1xuXHRcdFx0XHRcdFx0cmV0dXJuIGF3YWl0IHRoaXMuc2lnbmVkR2V0KGhyZWYsIHVzZXIsIGFsbG93U29mdGZhaWwsIGZhbHNlKTtcblx0XHRcdFx0XHR9XG5cdFx0XHRcdH1cblx0XHRcdH0gY2F0Y2ggKF8pIHtcblx0XHRcdFx0Ly8gc29tZXRoaW5nIHdlbnQgd3JvbmcgcGFyc2luZyB0aGUgSFRNTCwgaWdub3JlIHRoZSB3aG9sZSB0aGluZ1xuXHRcdFx0fVxuXHRcdH1cblx0XHQvLyNlbmRyZWdpb25cblxuXHRcdHZhbGlkYXRlQ29udGVudFR5cGVTZXRBc0FjdGl2aXR5UHViKHJlcyk7XG5cdFx0Y29uc3QgZmluYWxVcmwgPSByZXMudXJsOyAvLyByZWRpcmVjdHMgbWF5IGhhdmUgYmVlbiBpbnZvbHZlZFxuXHRcdGNvbnN0IGFjdGl2aXR5ID0gYXdhaXQgcmVzLmpzb24oKSBhcyBJT2JqZWN0O1xuXG5cdFx0YXNzZXJ0QWN0aXZpdHlNYXRjaGVzVXJsKHVybCwgYWN0aXZpdHksIGZpbmFsVXJsLCBhbGxvd1NvZnRmYWlsKTtcblxuXHRcdHJldHVybiBhY3Rpdml0eTtcblx0fVxufVxuIl0sIm5hbWVzIjpbImNyeXB0byIsIlVSTCIsIkluamVjdCIsIkluamVjdGFibGUiLCJodG1sUGFyc2VyIiwiREkiLCJVc2VyS2V5cGFpclNlcnZpY2UiLCJVdGlsaXR5U2VydmljZSIsIkh0dHBSZXF1ZXN0U2VydmljZSIsIkxvZ2dlclNlcnZpY2UiLCJiaW5kVGhpcyIsInZhbGlkYXRlQ29udGVudFR5cGVTZXRBc0FjdGl2aXR5UHViIiwiYXNzZXJ0QWN0aXZpdHlNYXRjaGVzVXJsIiwiRmV0Y2hBbGxvd1NvZnRGYWlsTWFzayIsIkFwUmVxdWVzdENyZWF0b3IiLCJjcmVhdGVTaWduZWRQb3N0IiwiYXJncyIsInUiLCJ1cmwiLCJkaWdlc3RIZWFkZXIiLCJkaWdlc3QiLCJjcmVhdGVEaWdlc3QiLCJib2R5IiwicmVxdWVzdCIsImhyZWYiLCJtZXRob2QiLCJoZWFkZXJzIiwiRGF0ZSIsInRvVVRDU3RyaW5nIiwiaG9zdCIsImFkZGl0aW9uYWxIZWFkZXJzIiwicmVzdWx0Iiwia2V5Iiwic2lnbmluZ1N0cmluZyIsInNpZ25hdHVyZSIsInNpZ25hdHVyZUhlYWRlciIsImNyZWF0ZUhhc2giLCJ1cGRhdGUiLCJjcmVhdGVTaWduZWRHZXQiLCJpbmNsdWRlSGVhZGVycyIsInNpZ24iLCJCdWZmZXIiLCJmcm9tIiwicHJpdmF0ZUtleVBlbSIsInRvU3RyaW5nIiwia2V5SWQiLCJqb2luIiwiU2lnbmF0dXJlIiwicmVzdWx0cyIsIm1hcCIsIngiLCJ0b0xvd2VyQ2FzZSIsInB1c2giLCJwYXRobmFtZSIsInNyYyIsImRzdCIsIk9iamVjdCIsImtleXMiLCJmaWx0ZXIiLCJhIiwiYiIsImFzc2lnbiIsIkFwUmVxdWVzdFNlcnZpY2UiLCJsb2dnZXIiLCJjb25maWciLCJ1c2VyS2V5cGFpclNlcnZpY2UiLCJodHRwUmVxdWVzdFNlcnZpY2UiLCJsb2dnZXJTZXJ2aWNlIiwidXRpbGl0eVNlcnZpY2UiLCJnZXRMb2dnZXIiLCJzaWduZWRQb3N0IiwidXNlciIsIm9iamVjdCIsIkpTT04iLCJzdHJpbmdpZnkiLCJrZXlwYWlyIiwiZ2V0VXNlcktleXBhaXIiLCJpZCIsInJlcSIsInByaXZhdGVLZXkiLCJzZW5kIiwic2lnbmVkR2V0IiwiYWxsb3dTb2Z0ZmFpbCIsIlN0cmljdCIsImZvbGxvd0FsdGVybmF0ZSIsIl9mb2xsb3dBbHRlcm5hdGUiLCJyZXMiLCJ0aHJvd0Vycm9yV2hlblJlc3BvbnNlTm90T2siLCJjb250ZW50VHlwZSIsImdldCIsIm9rIiwic3BsaXQiLCJ0cmltRW5kIiwiaHRtbCIsInRleHQiLCJkb2N1bWVudCIsInBhcnNlIiwiYWx0ZXJuYXRlIiwicXVlcnlTZWxlY3RvciIsImdldEF0dHJpYnV0ZSIsInB1bnlIb3N0IiwiXyIsImZpbmFsVXJsIiwiYWN0aXZpdHkiLCJqc29uIl0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFlBQVlBLFlBQVksY0FBYztBQUN0QyxTQUFTQyxHQUFHLFFBQVEsV0FBVztBQUMvQixTQUFTQyxNQUFNLEVBQUVDLFVBQVUsUUFBUSxpQkFBaUI7QUFDcEQsWUFBWUMsZ0JBQWdCLG1CQUFtQjtBQUMvQyxTQUFTQyxFQUFFLFFBQVEsc0JBQWtCO0FBR3JDLFNBQVNDLGtCQUFrQixRQUFRLDJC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