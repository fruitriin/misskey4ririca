function _ts_decorate(decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for(var i = decorators.length - 1; i >= 0; i--)if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
}
function _ts_metadata(k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
}
/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */ import * as crypto from "node:crypto";
import { Injectable } from "@nestjs/common";
import { HttpRequestService } from "../HttpRequestService.js";
import { bindThis } from "../../decorators.js";
import { CONTEXT, PRELOADED_CONTEXTS } from "./misc/contexts.js";
import { validateContentTypeSetAsJsonLD } from "./misc/validator.js";
// RsaSignature2017 implementation is based on https://github.com/transmute-industries/RsaSignature2017
class JsonLd {
    httpRequestService;
    debug = false;
    preLoad = true;
    loderTimeout = 5000;
    constructor(httpRequestService){
        this.httpRequestService = httpRequestService;
    }
    async signRsaSignature2017(data, privateKey, creator, domain, created) {
        const options = {
            type: 'RsaSignature2017',
            creator,
            nonce: crypto.randomBytes(16).toString('hex'),
            created: (created ?? new Date()).toISOString()
        };
        if (domain) {
            options.domain = domain;
        }
        const toBeSigned = await this.createVerifyData(data, options);
        const signer = crypto.createSign('sha256');
        signer.update(toBeSigned);
        signer.end();
        const signature = signer.sign(privateKey);
        return {
            ...data,
            signature: {
                ...options,
                signatureValue: signature.toString('base64')
            }
        };
    }
    async verifyRsaSignature2017(data, publicKey) {
        const toBeSigned = await this.createVerifyData(data, data.signature);
        const verifier = crypto.createVerify('sha256');
        verifier.update(toBeSigned);
        return verifier.verify(publicKey, data.signature.signatureValue, 'base64');
    }
    async createVerifyData(data, options) {
        const transformedOptions = {
            ...options,
            '@context': 'https://w3id.org/identity/v1'
        };
        delete transformedOptions['type'];
        delete transformedOptions['id'];
        delete transformedOptions['signatureValue'];
        const canonizedOptions = await this.normalize(transformedOptions);
        const optionsHash = this.sha256(canonizedOptions.toString());
        const transformedData = {
            ...data
        };
        delete transformedData['signature'];
        const cannonidedData = await this.normalize(transformedData);
        if (this.debug) console.debug(`cannonidedData: ${cannonidedData}`);
        const documentHash = this.sha256(cannonidedData.toString());
        const verifyData = `${optionsHash}${documentHash}`;
        return verifyData;
    }
    async compact(data, context = CONTEXT) {
        const customLoader = this.getLoader();
        // XXX: Importing jsonld dynamically since Jest frequently fails to import it statically
        // https://github.com/misskey-dev/misskey/pull/9894#discussion_r1103753595
        return (await import("jsonld")).default.compact(data, context, {
            documentLoader: customLoader
        });
    }
    async normalize(data) {
        const customLoader = this.getLoader();
        return (await import("jsonld")).default.normalize(data, {
            documentLoader: customLoader
        });
    }
    getLoader() {
        return async (url)=>{
            if (!/^https?:\/\//.test(url)) throw new Error(`Invalid URL ${url}`);
            if (this.preLoad) {
                if (url in PRELOADED_CONTEXTS) {
                    if (this.debug) console.debug(`HIT: ${url}`);
                    return {
                        contextUrl: undefined,
                        document: PRELOADED_CONTEXTS[url],
                        documentUrl: url
                    };
                }
            }
            if (this.debug) console.debug(`MISS: ${url}`);
            const document = await this.fetchDocument(url);
            return {
                contextUrl: undefined,
                document: document,
                documentUrl: url
            };
        };
    }
    async fetchDocument(url) {
        const json = await this.httpRequestService.send(url, {
            headers: {
                Accept: 'application/ld+json, application/json'
            },
            timeout: this.loderTimeout
        }, {
            throwErrorWhenResponseNotOk: false,
            validators: [
                validateContentTypeSetAsJsonLD
            ]
        }).then((res)=>{
            if (!res.ok) {
                throw new Error(`${res.status} ${res.statusText}`);
            } else {
                return res.json();
            }
        });
        return json;
    }
    sha256(data) {
        const hash = crypto.createHash('sha256');
        hash.update(data);
        return hash.digest('hex');
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        String,
        String,
        String,
        typeof Date === "undefined" ? Object : Date
    ]),
    _ts_metadata("design:returntype", Promise)
], JsonLd.prototype, "signRsaSignature2017", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        String
    ]),
    _ts_metadata("design:returntype", Promise)
], JsonLd.prototype, "verifyRsaSignature2017", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], JsonLd.prototype, "createVerifyData", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], JsonLd.prototype, "compact", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof JsonLdDocument === "undefined" ? Object : JsonLdDocument
    ]),
    _ts_metadata("design:returntype", Promise)
], JsonLd.prototype, "normalize", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", []),
    _ts_metadata("design:returntype", void 0)
], JsonLd.prototype, "getLoader", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        String
    ]),
    _ts_metadata("design:returntype", Promise)
], JsonLd.prototype, "fetchDocument", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        String
    ]),
    _ts_metadata("design:returntype", String)
], JsonLd.prototype, "sha256", null);
export class JsonLdService {
    httpRequestService;
    constructor(httpRequestService){
        this.httpRequestService = httpRequestService;
    }
    use() {
        return new JsonLd(this.httpRequestService);
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", []),
    _ts_metadata("design:returntype", typeof JsonLd === "undefined" ? Object : JsonLd)
], JsonLdService.prototype, "use", null);
JsonLdService = _ts_decorate([
    Injectable(),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof HttpRequestService === "undefined" ? Object : HttpRequestService
    ])
], JsonLdService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uL3NyYy9jb3JlL2FjdGl2aXR5cHViL0pzb25MZFNlcnZpY2UudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCAqIGFzIGNyeXB0byBmcm9tICdub2RlOmNyeXB0byc7XG5pbXBvcnQgeyBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHsgSHR0cFJlcXVlc3RTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL0h0dHBSZXF1ZXN0U2VydmljZS5qcyc7XG5pbXBvcnQgeyBiaW5kVGhpcyB9IGZyb20gJ0AvZGVjb3JhdG9ycy5qcyc7XG5pbXBvcnQgeyBDT05URVhULCBQUkVMT0FERURfQ09OVEVYVFMgfSBmcm9tICcuL21pc2MvY29udGV4dHMuanMnO1xuaW1wb3J0IHsgdmFsaWRhdGVDb250ZW50VHlwZVNldEFzSnNvbkxEIH0gZnJvbSAnLi9taXNjL3ZhbGlkYXRvci5qcyc7XG5pbXBvcnQgdHlwZSB7IEpzb25MZERvY3VtZW50IH0gZnJvbSAnanNvbmxkJztcbmltcG9ydCB0eXBlIHsgSnNvbkxkIGFzIEpzb25MZE9iamVjdCwgUmVtb3RlRG9jdW1lbnQgfSBmcm9tICdqc29ubGQvanNvbmxkLXNwZWMuanMnO1xuXG4vLyBSc2FTaWduYXR1cmUyMDE3IGltcGxlbWVudGF0aW9uIGlzIGJhc2VkIG9uIGh0dHBzOi8vZ2l0aHViLmNvbS90cmFuc211dGUtaW5kdXN0cmllcy9Sc2FTaWduYXR1cmUyMDE3XG5cbmNsYXNzIEpzb25MZCB7XG5cdHB1YmxpYyBkZWJ1ZyA9IGZhbHNlO1xuXHRwdWJsaWMgcHJlTG9hZCA9IHRydWU7XG5cdHB1YmxpYyBsb2RlclRpbWVvdXQgPSA1MDAwO1xuXG5cdGNvbnN0cnVjdG9yKFxuXHRcdHByaXZhdGUgaHR0cFJlcXVlc3RTZXJ2aWNlOiBIdHRwUmVxdWVzdFNlcnZpY2UsXG5cdCkge1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyBzaWduUnNhU2lnbmF0dXJlMjAxNyhkYXRhOiBhbnksIHByaXZhdGVLZXk6IHN0cmluZywgY3JlYXRvcjogc3RyaW5nLCBkb21haW4/OiBzdHJpbmcsIGNyZWF0ZWQ/OiBEYXRlKTogUHJvbWlzZTxhbnk+IHtcblx0XHRjb25zdCBvcHRpb25zOiB7XG5cdFx0XHR0eXBlOiBzdHJpbmc7XG5cdFx0XHRjcmVhdG9yOiBzdHJpbmc7XG5cdFx0XHRkb21haW4/OiBzdHJpbmc7XG5cdFx0XHRub25jZTogc3RyaW5nO1xuXHRcdFx0Y3JlYXRlZDogc3RyaW5nO1xuXHRcdH0gPSB7XG5cdFx0XHR0eXBlOiAnUnNhU2lnbmF0dXJlMjAxNycsXG5cdFx0XHRjcmVhdG9yLFxuXHRcdFx0bm9uY2U6IGNyeXB0by5yYW5kb21CeXRlcygxNikudG9TdHJpbmcoJ2hleCcpLFxuXHRcdFx0Y3JlYXRlZDogKGNyZWF0ZWQgPz8gbmV3IERhdGUoKSkudG9JU09TdHJpbmcoKSxcblx0XHR9O1xuXG5cdFx0aWYgKGRvbWFpbikge1xuXHRcdFx0b3B0aW9ucy5kb21haW4gPSBkb21haW47XG5cdFx0fVxuXG5cdFx0Y29uc3QgdG9CZVNpZ25lZCA9IGF3YWl0IHRoaXMuY3JlYXRlVmVyaWZ5RGF0YShkYXRhLCBvcHRpb25zKTtcblxuXHRcdGNvbnN0IHNpZ25lciA9IGNyeXB0by5jcmVhdGVTaWduKCdzaGEyNTYnKTtcblx0XHRzaWduZXIudXBkYXRlKHRvQmVTaWduZWQpO1xuXHRcdHNpZ25lci5lbmQoKTtcblxuXHRcdGNvbnN0IHNpZ25hdHVyZSA9IHNpZ25lci5zaWduKHByaXZhdGVLZXkpO1xuXG5cdFx0cmV0dXJuIHtcblx0XHRcdC4uLmRhdGEsXG5cdFx0XHRzaWduYXR1cmU6IHtcblx0XHRcdFx0Li4ub3B0aW9ucyxcblx0XHRcdFx0c2lnbmF0dXJlVmFsdWU6IHNpZ25hdHVyZS50b1N0cmluZygnYmFzZTY0JyksXG5cdFx0XHR9LFxuXHRcdH07XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIHZlcmlmeVJzYVNpZ25hdHVyZTIwMTcoZGF0YTogYW55LCBwdWJsaWNLZXk6IHN0cmluZyk6IFByb21pc2U8Ym9vbGVhbj4ge1xuXHRcdGNvbnN0IHRvQmVTaWduZWQgPSBhd2FpdCB0aGlzLmNyZWF0ZVZlcmlmeURhdGEoZGF0YSwgZGF0YS5zaWduYXR1cmUpO1xuXHRcdGNvbnN0IHZlcmlmaWVyID0gY3J5cHRvLmNyZWF0ZVZlcmlmeSgnc2hhMjU2Jyk7XG5cdFx0dmVyaWZpZXIudXBkYXRlKHRvQmVTaWduZWQpO1xuXHRcdHJldHVybiB2ZXJpZmllci52ZXJpZnkocHVibGljS2V5LCBkYXRhLnNpZ25hdHVyZS5zaWduYXR1cmVWYWx1ZSwgJ2Jhc2U2NCcpO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyBjcmVhdGVWZXJpZnlEYXRhKGRhdGE6IGFueSwgb3B0aW9uczogYW55KTogUHJvbWlzZTxzdHJpbmc+IHtcblx0XHRjb25zdCB0cmFuc2Zvcm1lZE9wdGlvbnMgPSB7XG5cdFx0XHQuLi5vcHRpb25zLFxuXHRcdFx0J0Bjb250ZXh0JzogJ2h0dHBzOi8vdzNpZC5vcmcvaWRlbnRpdHkvdjEnLFxuXHRcdH07XG5cdFx0ZGVsZXRlIHRyYW5zZm9ybWVkT3B0aW9uc1sndHlwZSddO1xuXHRcdGRlbGV0ZSB0cmFuc2Zvcm1lZE9wdGlvbnNbJ2lkJ107XG5cdFx0ZGVsZXRlIHRyYW5zZm9ybWVkT3B0aW9uc1snc2lnbmF0dXJlVmFsdWUnXTtcblx0XHRjb25zdCBjYW5vbml6ZWRPcHRpb25zID0gYXdhaXQgdGhpcy5ub3JtYWxpemUodHJhbnNmb3JtZWRPcHRpb25zKTtcblx0XHRjb25zdCBvcHRpb25zSGFzaCA9IHRoaXMuc2hhMjU2KGNhbm9uaXplZE9wdGlvbnMudG9TdHJpbmcoKSk7XG5cdFx0Y29uc3QgdHJhbnNmb3JtZWREYXRhID0geyAuLi5kYXRhIH07XG5cdFx0ZGVsZXRlIHRyYW5zZm9ybWVkRGF0YVsnc2lnbmF0dXJlJ107XG5cdFx0Y29uc3QgY2Fubm9uaWRlZERhdGEgPSBhd2FpdCB0aGlzLm5vcm1hbGl6ZSh0cmFuc2Zvcm1lZERhdGEpO1xuXHRcdGlmICh0aGlzLmRlYnVnKSBjb25zb2xlLmRlYnVnKGBjYW5ub25pZGVkRGF0YTogJHtjYW5ub25pZGVkRGF0YX1gKTtcblx0XHRjb25zdCBkb2N1bWVudEhhc2ggPSB0aGlzLnNoYTI1NihjYW5ub25pZGVkRGF0YS50b1N0cmluZygpKTtcblx0XHRjb25zdCB2ZXJpZnlEYXRhID0gYCR7b3B0aW9uc0hhc2h9JHtkb2N1bWVudEhhc2h9YDtcblx0XHRyZXR1cm4gdmVyaWZ5RGF0YTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgY29tcGFjdChkYXRhOiBhbnksIGNvbnRleHQ6IGFueSA9IENPTlRFWFQpOiBQcm9taXNlPEpzb25MZERvY3VtZW50PiB7XG5cdFx0Y29uc3QgY3VzdG9tTG9hZGVyID0gdGhpcy5nZXRMb2FkZXIoKTtcblx0XHQvLyBYWFg6IEltcG9ydGluZyBqc29ubGQgZHluYW1pY2FsbHkgc2luY2UgSmVzdCBmcmVxdWVudGx5IGZhaWxzIHRvIGltcG9ydCBpdCBzdGF0aWNhbGx5XG5cdFx0Ly8gaHR0cHM6Ly9naXRodWIuY29tL21pc3NrZXktZGV2L21pc3NrZXkvcHVsbC85ODk0I2Rpc2N1c3Npb25fcjExMDM3NTM1OTVcblx0XHRyZXR1cm4gKGF3YWl0IGltcG9ydCgnanNvbmxkJykpLmRlZmF1bHQuY29tcGFjdChkYXRhLCBjb250ZXh0LCB7XG5cdFx0XHRkb2N1bWVudExvYWRlcjogY3VzdG9tTG9hZGVyLFxuXHRcdH0pO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyBub3JtYWxpemUoZGF0YTogSnNvbkxkRG9jdW1lbnQpOiBQcm9taXNlPHN0cmluZz4ge1xuXHRcdGNvbnN0IGN1c3RvbUxvYWRlciA9IHRoaXMuZ2V0TG9hZGVyKCk7XG5cdFx0cmV0dXJuIChhd2FpdCBpbXBvcnQoJ2pzb25sZCcpKS5kZWZhdWx0Lm5vcm1hbGl6ZShkYXRhLCB7XG5cdFx0XHRkb2N1bWVudExvYWRlcjogY3VzdG9tTG9hZGVyLFxuXHRcdH0pO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHByaXZhdGUgZ2V0TG9hZGVyKCkge1xuXHRcdHJldHVybiBhc3luYyAodXJsOiBzdHJpbmcpOiBQcm9taXNlPFJlbW90ZURvY3VtZW50PiA9PiB7XG5cdFx0XHRpZiAoIS9eaHR0cHM/OlxcL1xcLy8udGVzdCh1cmwpKSB0aHJvdyBuZXcgRXJyb3IoYEludmFsaWQgVVJMICR7dXJsfWApO1xuXG5cdFx0XHRpZiAodGhpcy5wcmVMb2FkKSB7XG5cdFx0XHRcdGlmICh1cmwgaW4gUFJFTE9BREVEX0NPTlRFWFRTKSB7XG5cdFx0XHRcdFx0aWYgKHRoaXMuZGVidWcpIGNvbnNvbGUuZGVidWcoYEhJVDogJHt1cmx9YCk7XG5cdFx0XHRcdFx0cmV0dXJuIHtcblx0XHRcdFx0XHRcdGNvbnRleHRVcmw6IHVuZGVmaW5lZCxcblx0XHRcdFx0XHRcdGRvY3VtZW50OiBQUkVMT0FERURfQ09OVEVYVFNbdXJsXSxcblx0XHRcdFx0XHRcdGRvY3VtZW50VXJsOiB1cmwsXG5cdFx0XHRcdFx0fTtcblx0XHRcdFx0fVxuXHRcdFx0fVxuXG5cdFx0XHRpZiAodGhpcy5kZWJ1ZykgY29uc29sZS5kZWJ1ZyhgTUlTUzogJHt1cmx9YCk7XG5cdFx0XHRjb25zdCBkb2N1bWVudCA9IGF3YWl0IHRoaXMuZmV0Y2hEb2N1bWVudCh1cmwpO1xuXHRcdFx0cmV0dXJuIHtcblx0XHRcdFx0Y29udGV4dFVybDogdW5kZWZpbmVkLFxuXHRcdFx0XHRkb2N1bWVudDogZG9jdW1lbnQsXG5cdFx0XHRcdGRvY3VtZW50VXJsOiB1cmwsXG5cdFx0XHR9O1xuXHRcdH07XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHJpdmF0ZSBhc3luYyBmZXRjaERvY3VtZW50KHVybDogc3RyaW5nKTogUHJvbWlzZTxKc29uTGRPYmplY3Q+IHtcblx0XHRjb25zdCBqc29uID0gYXdhaXQgdGhpcy5odHRwUmVxdWVzdFNlcnZpY2Uuc2VuZChcblx0XHRcdHVybCxcblx0XHRcdHtcblx0XHRcdFx0aGVhZGVyczoge1xuXHRcdFx0XHRcdEFjY2VwdDogJ2FwcGxpY2F0aW9uL2xkK2pzb24sIGFwcGxpY2F0aW9uL2pzb24nLFxuXHRcdFx0XHR9LFxuXHRcdFx0XHR0aW1lb3V0OiB0aGlzLmxvZGVyVGltZW91dCxcblx0XHRcdH0sXG5cdFx0XHR7XG5cdFx0XHRcdHRocm93RXJyb3JXaGVuUmVzcG9uc2VOb3RPazogZmFsc2UsXG5cdFx0XHRcdHZhbGlkYXRvcnM6IFt2YWxpZGF0ZUNvbnRlbnRUeXBlU2V0QXNKc29uTERdLFxuXHRcdFx0fSxcblx0XHQpLnRoZW4ocmVzID0+IHtcblx0XHRcdGlmICghcmVzLm9rKSB7XG5cdFx0XHRcdHRocm93IG5ldyBFcnJvcihgJHtyZXMuc3RhdHVzfSAke3Jlcy5zdGF0dXNUZXh0fWApO1xuXHRcdFx0fSBlbHNlIHtcblx0XHRcdFx0cmV0dXJuIHJlcy5qc29uKCk7XG5cdFx0XHR9XG5cdFx0fSk7XG5cblx0XHRyZXR1cm4ganNvbiBhcyBKc29uTGRPYmplY3Q7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIHNoYTI1NihkYXRhOiBzdHJpbmcpOiBzdHJpbmcge1xuXHRcdGNvbnN0IGhhc2ggPSBjcnlwdG8uY3JlYXRlSGFzaCgnc2hhMjU2Jyk7XG5cdFx0aGFzaC51cGRhdGUoZGF0YSk7XG5cdFx0cmV0dXJuIGhhc2guZGlnZXN0KCdoZXgnKTtcblx0fVxufVxuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgY2xhc3MgSnNvbkxkU2VydmljZSB7XG5cdGNvbnN0cnVjdG9yKFxuXHRcdHByaXZhdGUgaHR0cFJlcXVlc3RTZXJ2aWNlOiBIdHRwUmVxdWVzdFNlcnZpY2UsXG5cdCkge1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyB1c2UoKTogSnNvbkxkIHtcblx0XHRyZXR1cm4gbmV3IEpzb25MZCh0aGlzLmh0dHBSZXF1ZXN0U2VydmljZSk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJjcnlwdG8iLCJJbmplY3RhYmxlIiwiSHR0cFJlcXVlc3RTZXJ2aWNlIiwiYmluZFRoaXMiLCJDT05URVhUIiwiUFJFTE9BREVEX0NPTlRFWFRTIiwidmFsaWRhdGVDb250ZW50VHlwZVNldEFzSnNvbkxEIiwiSnNvbkxkIiwiZGVidWciLCJwcmVMb2FkIiwibG9kZXJUaW1lb3V0IiwiaHR0cFJlcXVlc3RTZXJ2aWNlIiwic2lnblJzYVNpZ25hdHVyZTIwMTciLCJkYXRhIiwicHJpdmF0ZUtleSIsImNyZWF0b3IiLCJkb21haW4iLCJjcmVhdGVkIiwib3B0aW9ucyIsInR5cGUiLCJub25jZSIsInJhbmRvbUJ5dGVzIiwidG9TdHJpbmciLCJEYXRlIiwidG9JU09TdHJpbmciLCJ0b0JlU2lnbmVkIiwiY3JlYXRlVmVyaWZ5RGF0YSIsInNpZ25lciIsImNyZWF0ZVNpZ24iLCJ1cGRhdGUiLCJlbmQiLCJzaWduYXR1cmUiLCJzaWduIiwic2lnbmF0dXJlVmFsdWUiLCJ2ZXJpZnlSc2FTaWduYXR1cmUyMDE3IiwicHVibGljS2V5IiwidmVyaWZpZXIiLCJjcmVhdGVWZXJpZnkiLCJ2ZXJpZnkiLCJ0cmFuc2Zvcm1lZE9wdGlvbnMiLCJjYW5vbml6ZWRPcHRpb25zIiwibm9ybWFsaXplIiwib3B0aW9uc0hhc2giLCJzaGEyNTYiLCJ0cmFuc2Zvcm1lZERhdGEiLCJjYW5ub25pZGVkRGF0YSIsImNvbnNvbGUiLCJkb2N1bWVudEhhc2giLCJ2ZXJpZnlEYXRhIiwiY29tcGFjdCIsImNvbnRleHQiLCJjdXN0b21Mb2FkZXIiLCJnZXRMb2FkZXIiLCJkZWZhdWx0IiwiZG9jdW1lbnRMb2FkZXIiLCJ1cmwiLCJ0ZXN0IiwiRXJyb3IiLCJjb250ZXh0VXJsIiwidW5kZWZpbmVkIiwiZG9jdW1lbnQiLCJkb2N1bWVudFVybCIsImZldGNoRG9jdW1lbnQiLCJqc29uIiwic2VuZCIsImhlYWRlcnMiLCJBY2NlcHQiLCJ0aW1lb3V0IiwidGhyb3dFcnJvcldoZW5SZXNwb25zZU5vdE9rIiwidmFsaWRhdG9ycyIsInRoZW4iLCJyZXMiLCJvayIsInN0YXR1cyIsInN0YXR1c1RleHQiLCJoYXNoIiwiY3JlYXRlSGFzaCIsImRpZ2VzdCIsIkpzb25MZFNlcnZpY2UiLCJ1c2UiXSwibWFwcGluZ3MiOiI7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFlBQVlBLFlBQVksY0FBYztBQUN0QyxTQUFTQyxVQUFVLFFBQVEsaUJBQWlCO0FBQzVDLFNBQVNDLGtCQUFrQixRQUFRLDJCQUErQjtBQUNsRSxTQUFTQyxRQUFRLFFBQVEsc0JBQWtCO0FBQzNDLFNBQVNDLE9BQU8sRUFBRUMsa0JBQWtCLFFBQVEscUJBQXFCO0FBQ2pFLFNBQVNDLDhCQUE4QixRQUFRLHNCQUFzQjtBQUlyRSx1R0FBdUc7QUFFdkcsTUFBTUM7O0lBQ0VDLFFBQVEsTUFBTTtJQUNkQyxVQUFVLEtBQUs7SUFDZkMsZUFBZSxLQUFLO0lBRTNCLFlBQ0MsQUFBUUMsa0JBQXNDLENBQzdDO2FBRE9BLHFCQUFBQTtJQUVUO0lBRUEsTUFDYUMscUJBQXFCQyxJQUFTLEVBQUVDLFVBQWtCLEVBQUVDLE9BQWUsRUFBRUMsTUFBZSxFQUFFQyxPQUFjLEVBQWdCO1FBQ2hJLE1BQU1DLFVBTUY7WUFDSEMsTUFBTTtZQUNOSjtZQUNBSyxPQUFPcEIsT0FBT3FCLFdBQVcsQ0FBQyxJQUFJQyxRQUFRLENBQUM7WUFDdkNMLFNBQVMsQUFBQ0EsQ0FBQUEsV0FBVyxJQUFJTSxNQUFLLEVBQUdDLFdBQVc7UUFDN0M7UUFFQSxJQUFJUixRQUFRO1lBQ1hFLFFBQVFGLE1BQU0sR0FBR0E7UUFDbEI7UUFFQSxNQUFNUyxhQUFhLE1BQU0sSUFBSSxDQUFDQyxnQkFBZ0IsQ0FBQ2IsTUFBTUs7UUFFckQsTUFBTVMsU0FBUzNCLE9BQU80QixVQUFVLENBQUM7UUFDakNELE9BQU9FLE1BQU0sQ0FBQ0o7UUFDZEUsT0FBT0csR0FBRztRQUVWLE1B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