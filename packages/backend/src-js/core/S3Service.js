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
 */ import { URL } from "node:url";
import { Injectable } from "@nestjs/common";
import { DeleteObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { Upload } from "@aws-sdk/lib-storage";
import { NodeHttpHandler } from "@smithy/node-http-handler";
import { HttpRequestService } from "./HttpRequestService.js";
import { bindThis } from "../decorators.js";
export class S3Service {
    httpRequestService;
    constructor(httpRequestService){
        this.httpRequestService = httpRequestService;
    }
    getS3Client(meta) {
        const u = meta.objectStorageEndpoint ? `${meta.objectStorageUseSSL ? 'https' : 'http'}://${meta.objectStorageEndpoint}` : `${meta.objectStorageUseSSL ? 'https' : 'http'}://example.net`; // dummy url to select http(s) agent
        const agent = this.httpRequestService.getAgentByUrl(new URL(u), !meta.objectStorageUseProxy, true);
        const handlerOption = {};
        if (meta.objectStorageUseSSL) {
            handlerOption.httpsAgent = agent;
        } else {
            handlerOption.httpAgent = agent;
        }
        return new S3Client({
            endpoint: meta.objectStorageEndpoint ? u : undefined,
            credentials: meta.objectStorageAccessKey !== null && meta.objectStorageSecretKey !== null ? {
                accessKeyId: meta.objectStorageAccessKey,
                secretAccessKey: meta.objectStorageSecretKey
            } : undefined,
            region: meta.objectStorageRegion ? meta.objectStorageRegion : undefined,
            tls: meta.objectStorageUseSSL,
            forcePathStyle: meta.objectStorageEndpoint ? meta.objectStorageS3ForcePathStyle : false,
            requestHandler: new NodeHttpHandler(handlerOption),
            requestChecksumCalculation: 'WHEN_REQUIRED',
            responseChecksumValidation: 'WHEN_REQUIRED'
        });
    }
    async upload(meta, input) {
        const client = this.getS3Client(meta);
        return new Upload({
            client,
            params: input,
            partSize: client.config.endpoint && (await client.config.endpoint()).hostname === 'storage.googleapis.com' ? 500 * 1024 * 1024 : 8 * 1024 * 1024
        }).done();
    }
    delete(meta, input) {
        const client = this.getS3Client(meta);
        return client.send(new DeleteObjectCommand(input));
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiMeta === "undefined" ? Object : MiMeta
    ]),
    _ts_metadata("design:returntype", typeof S3Client === "undefined" ? Object : S3Client)
], S3Service.prototype, "getS3Client", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiMeta === "undefined" ? Object : MiMeta,
        typeof PutObjectCommandInput === "undefined" ? Object : PutObjectCommandInput
    ]),
    _ts_metadata("design:returntype", Promise)
], S3Service.prototype, "upload", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiMeta === "undefined" ? Object : MiMeta,
        typeof DeleteObjectCommandInput === "undefined" ? Object : DeleteObjectCommandInput
    ]),
    _ts_metadata("design:returntype", void 0)
], S3Service.prototype, "delete", null);
S3Service = _ts_decorate([
    Injectable(),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof HttpRequestService === "undefined" ? Object : HttpRequestService
    ])
], S3Service);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9jb3JlL1MzU2VydmljZS50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgVVJMIH0gZnJvbSAnbm9kZTp1cmwnO1xuaW1wb3J0ICogYXMgaHR0cCBmcm9tICdub2RlOmh0dHAnO1xuaW1wb3J0ICogYXMgaHR0cHMgZnJvbSAnbm9kZTpodHRwcyc7XG5pbXBvcnQgeyBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHsgRGVsZXRlT2JqZWN0Q29tbWFuZCwgUzNDbGllbnQgfSBmcm9tICdAYXdzLXNkay9jbGllbnQtczMnO1xuaW1wb3J0IHsgVXBsb2FkIH0gZnJvbSAnQGF3cy1zZGsvbGliLXN0b3JhZ2UnO1xuaW1wb3J0IHsgTm9kZUh0dHBIYW5kbGVyLCBOb2RlSHR0cEhhbmRsZXJPcHRpb25zIH0gZnJvbSAnQHNtaXRoeS9ub2RlLWh0dHAtaGFuZGxlcic7XG5pbXBvcnQgdHlwZSB7IE1pTWV0YSB9IGZyb20gJ0AvbW9kZWxzL01ldGEuanMnO1xuaW1wb3J0IHsgSHR0cFJlcXVlc3RTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL0h0dHBSZXF1ZXN0U2VydmljZS5qcyc7XG5pbXBvcnQgeyBiaW5kVGhpcyB9IGZyb20gJ0AvZGVjb3JhdG9ycy5qcyc7XG5pbXBvcnQgdHlwZSB7IERlbGV0ZU9iamVjdENvbW1hbmRJbnB1dCwgUHV0T2JqZWN0Q29tbWFuZElucHV0IH0gZnJvbSAnQGF3cy1zZGsvY2xpZW50LXMzJztcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGNsYXNzIFMzU2VydmljZSB7XG5cdGNvbnN0cnVjdG9yKFxuXHRcdHByaXZhdGUgaHR0cFJlcXVlc3RTZXJ2aWNlOiBIdHRwUmVxdWVzdFNlcnZpY2UsXG5cdCkge1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBnZXRTM0NsaWVudChtZXRhOiBNaU1ldGEpOiBTM0NsaWVudCB7XG5cdFx0Y29uc3QgdSA9IG1ldGEub2JqZWN0U3RvcmFnZUVuZHBvaW50XG5cdFx0XHQ/IGAke21ldGEub2JqZWN0U3RvcmFnZVVzZVNTTCA/ICdodHRwcycgOiAnaHR0cCd9Oi8vJHttZXRhLm9iamVjdFN0b3JhZ2VFbmRwb2ludH1gXG5cdFx0XHQ6IGAke21ldGEub2JqZWN0U3RvcmFnZVVzZVNTTCA/ICdodHRwcycgOiAnaHR0cCd9Oi8vZXhhbXBsZS5uZXRgOyAvLyBkdW1teSB1cmwgdG8gc2VsZWN0IGh0dHAocykgYWdlbnRcblxuXHRcdGNvbnN0IGFnZW50ID0gdGhpcy5odHRwUmVxdWVzdFNlcnZpY2UuZ2V0QWdlbnRCeVVybChuZXcgVVJMKHUpLCAhbWV0YS5vYmplY3RTdG9yYWdlVXNlUHJveHksIHRydWUpO1xuXHRcdGNvbnN0IGhhbmRsZXJPcHRpb246IE5vZGVIdHRwSGFuZGxlck9wdGlvbnMgPSB7fTtcblx0XHRpZiAobWV0YS5vYmplY3RTdG9yYWdlVXNlU1NMKSB7XG5cdFx0XHRoYW5kbGVyT3B0aW9uLmh0dHBzQWdlbnQgPSBhZ2VudCBhcyBodHRwcy5BZ2VudDtcblx0XHR9IGVsc2Uge1xuXHRcdFx0aGFuZGxlck9wdGlvbi5odHRwQWdlbnQgPSBhZ2VudCBhcyBodHRwLkFnZW50O1xuXHRcdH1cblxuXHRcdHJldHVybiBuZXcgUzNDbGllbnQoe1xuXHRcdFx0ZW5kcG9pbnQ6IG1ldGEub2JqZWN0U3RvcmFnZUVuZHBvaW50ID8gdSA6IHVuZGVmaW5lZCxcblx0XHRcdGNyZWRlbnRpYWxzOiAobWV0YS5vYmplY3RTdG9yYWdlQWNjZXNzS2V5ICE9PSBudWxsICYmIG1ldGEub2JqZWN0U3RvcmFnZVNlY3JldEtleSAhPT0gbnVsbCkgPyB7XG5cdFx0XHRcdGFjY2Vzc0tleUlkOiBtZXRhLm9iamVjdFN0b3JhZ2VBY2Nlc3NLZXksXG5cdFx0XHRcdHNlY3JldEFjY2Vzc0tleTogbWV0YS5vYmplY3RTdG9yYWdlU2VjcmV0S2V5LFxuXHRcdFx0fSA6IHVuZGVmaW5lZCxcblx0XHRcdHJlZ2lvbjogbWV0YS5vYmplY3RTdG9yYWdlUmVnaW9uID8gbWV0YS5vYmplY3RTdG9yYWdlUmVnaW9uIDogdW5kZWZpbmVkLCAvLyDnqbrmloflrZfliJfjgoJ1bmRlZmluZWTjgavjgZnjgovjgZ/jgoEgPz8g44Gv5L2/44KP44Gq44GEXG5cdFx0XHR0bHM6IG1ldGEub2JqZWN0U3RvcmFnZVVzZVNTTCxcblx0XHRcdGZvcmNlUGF0aFN0eWxlOiBtZXRhLm9iamVjdFN0b3JhZ2VFbmRwb2ludCA/IG1ldGEub2JqZWN0U3RvcmFnZVMzRm9yY2VQYXRoU3R5bGUgOiBmYWxzZSwgLy8gQVdTIHdpdGggZW5kUG9pbnQgb21pdHRlZFxuXHRcdFx0cmVxdWVzdEhhbmRsZXI6IG5ldyBOb2RlSHR0cEhhbmRsZXIoaGFuZGxlck9wdGlvbiksXG5cdFx0XHRyZXF1ZXN0Q2hlY2tzdW1DYWxjdWxhdGlvbjogJ1dIRU5fUkVRVUlSRUQnLFxuXHRcdFx0cmVzcG9uc2VDaGVja3N1bVZhbGlkYXRpb246ICdXSEVOX1JFUVVJUkVEJyxcblx0XHR9KTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgdXBsb2FkKG1ldGE6IE1pTWV0YSwgaW5wdXQ6IFB1dE9iamVjdENvbW1hbmRJbnB1dCkge1xuXHRcdGNvbnN0IGNsaWVudCA9IHRoaXMuZ2V0UzNDbGllbnQobWV0YSk7XG5cdFx0cmV0dXJuIG5ldyBVcGxvYWQoe1xuXHRcdFx0Y2xpZW50LFxuXHRcdFx0cGFyYW1zOiBpbnB1dCxcblx0XHRcdHBhcnRTaXplOiAoY2xpZW50LmNvbmZpZy5lbmRwb2ludCAmJiAoYXdhaXQgY2xpZW50LmNvbmZpZy5lbmRwb2ludCgpKS5ob3N0bmFtZSA9PT0gJ3N0b3JhZ2UuZ29vZ2xlYXBpcy5jb20nKVxuXHRcdFx0XHQ/IDUwMCAqIDEwMjQgKiAxMDI0XG5cdFx0XHRcdDogOCAqIDEwMjQgKiAxMDI0LFxuXHRcdH0pLmRvbmUoKTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgZGVsZXRlKG1ldGE6IE1pTWV0YSwgaW5wdXQ6IERlbGV0ZU9iamVjdENvbW1hbmRJbnB1dCkge1xuXHRcdGNvbnN0IGNsaWVudCA9IHRoaXMuZ2V0UzNDbGllbnQobWV0YSk7XG5cdFx0cmV0dXJuIGNsaWVudC5zZW5kKG5ldyBEZWxldGVPYmplY3RDb21tYW5kKGlucHV0KSk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJVUkwiLCJJbmplY3RhYmxlIiwiRGVsZXRlT2JqZWN0Q29tbWFuZCIsIlMzQ2xpZW50IiwiVXBsb2FkIiwiTm9kZUh0dHBIYW5kbGVyIiwiSHR0cFJlcXVlc3RTZXJ2aWNlIiwiYmluZFRoaXMiLCJTM1NlcnZpY2UiLCJodHRwUmVxdWVzdFNlcnZpY2UiLCJnZXRTM0NsaWVudCIsIm1ldGEiLCJ1Iiwib2JqZWN0U3RvcmFnZUVuZHBvaW50Iiwib2JqZWN0U3RvcmFnZVVzZVNTTCIsImFnZW50IiwiZ2V0QWdlbnRCeVVybCIsIm9iamVjdFN0b3JhZ2VVc2VQcm94eSIsImhhbmRsZXJPcHRpb24iLCJodHRwc0FnZW50IiwiaHR0cEFnZW50IiwiZW5kcG9pbnQiLCJ1bmRlZmluZWQiLCJjcmVkZW50aWFscyIsIm9iamVjdFN0b3JhZ2VBY2Nlc3NLZXkiLCJvYmplY3RTdG9yYWdlU2VjcmV0S2V5IiwiYWNjZXNzS2V5SWQiLCJzZWNyZXRBY2Nlc3NLZXkiLCJyZWdpb24iLCJvYmplY3RTdG9yYWdlUmVnaW9uIiwidGxzIiwiZm9yY2VQYXRoU3R5bGUiLCJvYmplY3RTdG9yYWdlUzNGb3JjZVBhdGhTdHlsZSIsInJlcXVlc3RIYW5kbGVyIiwicmVxdWVzdENoZWNrc3VtQ2FsY3VsYXRpb24iLCJyZXNwb25zZUNoZWNrc3VtVmFsaWRhdGlvbiIsInVwbG9hZCIsImlucHV0IiwiY2xpZW50IiwicGFyYW1zIiwicGFydFNpemUiLCJjb25maWciLCJob3N0bmFtZSIsImRvbmUiLCJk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