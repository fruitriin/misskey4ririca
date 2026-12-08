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
import { ulid } from "ulid";
import { DI } from "../di-symbols.js";
import { genAid, isSafeAidT, parseAid, parseAidFull } from "../misc/id/aid.js";
import { genAidx, isSafeAidxT, parseAidx, parseAidxFull } from "../misc/id/aidx.js";
import { genMeid, isSafeMeidT, parseMeid, parseMeidFull } from "../misc/id/meid.js";
import { genMeidg, isSafeMeidgT, parseMeidg, parseMeidgFull } from "../misc/id/meidg.js";
import { genObjectId, isSafeObjectIdT, parseObjectId, parseObjectIdFull } from "../misc/id/object-id.js";
import { bindThis } from "../decorators.js";
import { parseUlid, parseUlidFull } from "../misc/id/ulid.js";
export class IdService {
    config;
    method;
    constructor(config){
        this.config = config;
        this.method = config.id.toLowerCase();
    }
    isSafeT(t) {
        switch(this.method){
            case 'aid':
                return isSafeAidT(t);
            case 'aidx':
                return isSafeAidxT(t);
            case 'meid':
                return isSafeMeidT(t);
            case 'meidg':
                return isSafeMeidgT(t);
            case 'ulid':
                return t > 0;
            case 'objectid':
                return isSafeObjectIdT(t);
            default:
                throw new Error('unrecognized id generation method');
        }
    }
    /**
	 * 時間を元にIDを生成します(省略時は現在日時)
	 * @param time 日時
	 */ gen(time) {
        const t = !time || time > Date.now() ? Date.now() : time;
        switch(this.method){
            case 'aid':
                return genAid(t);
            case 'aidx':
                return genAidx(t);
            case 'meid':
                return genMeid(t);
            case 'meidg':
                return genMeidg(t);
            case 'ulid':
                return ulid(t);
            case 'objectid':
                return genObjectId(t);
            default:
                throw new Error('unrecognized id generation method');
        }
    }
    parse(id) {
        switch(this.method){
            case 'aid':
                return parseAid(id);
            case 'aidx':
                return parseAidx(id);
            case 'objectid':
                return parseObjectId(id);
            case 'meid':
                return parseMeid(id);
            case 'meidg':
                return parseMeidg(id);
            case 'ulid':
                return parseUlid(id);
            default:
                throw new Error('unrecognized id generation method');
        }
    }
    // Note: additional is at most 64 bits
    parseFull(id) {
        switch(this.method){
            case 'aid':
                return parseAidFull(id);
            case 'aidx':
                return parseAidxFull(id);
            case 'objectid':
                return parseObjectIdFull(id);
            case 'meid':
                return parseMeidFull(id);
            case 'meidg':
                return parseMeidgFull(id);
            case 'ulid':
                return parseUlidFull(id);
            default:
                throw new Error('unrecognized id generation method');
        }
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Number
    ]),
    _ts_metadata("design:returntype", Boolean)
], IdService.prototype, "isSafeT", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Number
    ]),
    _ts_metadata("design:returntype", String)
], IdService.prototype, "gen", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        String
    ]),
    _ts_metadata("design:returntype", Object)
], IdService.prototype, "parse", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        String
    ]),
    _ts_metadata("design:returntype", Object)
], IdService.prototype, "parseFull", null);
IdService = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.config)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof Config === "undefined" ? Object : Config
    ])
], IdService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9jb3JlL0lkU2VydmljZS50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0LCBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHsgdWxpZCB9IGZyb20gJ3VsaWQnO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuaW1wb3J0IHR5cGUgeyBDb25maWcgfSBmcm9tICdAL2NvbmZpZy5qcyc7XG5pbXBvcnQgeyBnZW5BaWQsIGlzU2FmZUFpZFQsIHBhcnNlQWlkLCBwYXJzZUFpZEZ1bGwgfSBmcm9tICdAL21pc2MvaWQvYWlkLmpzJztcbmltcG9ydCB7IGdlbkFpZHgsIGlzU2FmZUFpZHhULCBwYXJzZUFpZHgsIHBhcnNlQWlkeEZ1bGwgfSBmcm9tICdAL21pc2MvaWQvYWlkeC5qcyc7XG5pbXBvcnQgeyBnZW5NZWlkLCBpc1NhZmVNZWlkVCwgcGFyc2VNZWlkLCBwYXJzZU1laWRGdWxsIH0gZnJvbSAnQC9taXNjL2lkL21laWQuanMnO1xuaW1wb3J0IHsgZ2VuTWVpZGcsIGlzU2FmZU1laWRnVCwgcGFyc2VNZWlkZywgcGFyc2VNZWlkZ0Z1bGwgfSBmcm9tICdAL21pc2MvaWQvbWVpZGcuanMnO1xuaW1wb3J0IHsgZ2VuT2JqZWN0SWQsIGlzU2FmZU9iamVjdElkVCwgcGFyc2VPYmplY3RJZCwgcGFyc2VPYmplY3RJZEZ1bGwgfSBmcm9tICdAL21pc2MvaWQvb2JqZWN0LWlkLmpzJztcbmltcG9ydCB7IGJpbmRUaGlzIH0gZnJvbSAnQC9kZWNvcmF0b3JzLmpzJztcbmltcG9ydCB7IHBhcnNlVWxpZCwgcGFyc2VVbGlkRnVsbCB9IGZyb20gJ0AvbWlzYy9pZC91bGlkLmpzJztcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGNsYXNzIElkU2VydmljZSB7XG5cdHByaXZhdGUgbWV0aG9kOiBzdHJpbmc7XG5cblx0Y29uc3RydWN0b3IoXG5cdFx0QEluamVjdChESS5jb25maWcpXG5cdFx0cHJpdmF0ZSBjb25maWc6IENvbmZpZyxcblx0KSB7XG5cdFx0dGhpcy5tZXRob2QgPSBjb25maWcuaWQudG9Mb3dlckNhc2UoKTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgaXNTYWZlVCh0OiBudW1iZXIpOiBib29sZWFuIHtcblx0XHRzd2l0Y2ggKHRoaXMubWV0aG9kKSB7XG5cdFx0XHRjYXNlICdhaWQnOiByZXR1cm4gaXNTYWZlQWlkVCh0KTtcblx0XHRcdGNhc2UgJ2FpZHgnOiByZXR1cm4gaXNTYWZlQWlkeFQodCk7XG5cdFx0XHRjYXNlICdtZWlkJzogcmV0dXJuIGlzU2FmZU1laWRUKHQpO1xuXHRcdFx0Y2FzZSAnbWVpZGcnOiByZXR1cm4gaXNTYWZlTWVpZGdUKHQpO1xuXHRcdFx0Y2FzZSAndWxpZCc6IHJldHVybiB0ID4gMDtcblx0XHRcdGNhc2UgJ29iamVjdGlkJzogcmV0dXJuIGlzU2FmZU9iamVjdElkVCh0KTtcblx0XHRcdGRlZmF1bHQ6IHRocm93IG5ldyBFcnJvcigndW5yZWNvZ25pemVkIGlkIGdlbmVyYXRpb24gbWV0aG9kJyk7XG5cdFx0fVxuXHR9XG5cblx0LyoqXG5cdCAqIOaZgumWk+OCkuWFg+OBq0lE44KS55Sf5oiQ44GX44G+44GZKOecgeeVpeaZguOBr+ePvuWcqOaXpeaZgilcblx0ICogQHBhcmFtIHRpbWUg5pel5pmCXG5cdCAqL1xuXHRAYmluZFRoaXNcblx0cHVibGljIGdlbih0aW1lPzogbnVtYmVyKTogc3RyaW5nIHtcblx0XHRjb25zdCB0ID0gKCF0aW1lIHx8ICh0aW1lID4gRGF0ZS5ub3coKSkpID8gRGF0ZS5ub3coKSA6IHRpbWU7XG5cblx0XHRzd2l0Y2ggKHRoaXMubWV0aG9kKSB7XG5cdFx0XHRjYXNlICdhaWQnOiByZXR1cm4gZ2VuQWlkKHQpO1xuXHRcdFx0Y2FzZSAnYWlkeCc6IHJldHVybiBnZW5BaWR4KHQpO1xuXHRcdFx0Y2FzZSAnbWVpZCc6IHJldHVybiBnZW5NZWlkKHQpO1xuXHRcdFx0Y2FzZSAnbWVpZGcnOiByZXR1cm4gZ2VuTWVpZGcodCk7XG5cdFx0XHRjYXNlICd1bGlkJzogcmV0dXJuIHVsaWQodCk7XG5cdFx0XHRjYXNlICdvYmplY3RpZCc6IHJldHVybiBnZW5PYmplY3RJZCh0KTtcblx0XHRcdGRlZmF1bHQ6IHRocm93IG5ldyBFcnJvcigndW5yZWNvZ25pemVkIGlkIGdlbmVyYXRpb24gbWV0aG9kJyk7XG5cdFx0fVxuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBwYXJzZShpZDogc3RyaW5nKTogeyBkYXRlOiBEYXRlOyB9IHtcblx0XHRzd2l0Y2ggKHRoaXMubWV0aG9kKSB7XG5cdFx0XHRjYXNlICdhaWQnOiByZXR1cm4gcGFyc2VBaWQoaWQpO1xuXHRcdFx0Y2FzZSAnYWlkeCc6IHJldHVybiBwYXJzZUFpZHgoaWQpO1xuXHRcdFx0Y2FzZSAnb2JqZWN0aWQnOiByZXR1cm4gcGFyc2VPYmplY3RJZChpZCk7XG5cdFx0XHRjYXNlICdtZWlkJzogcmV0dXJuIHBhcnNlTWVpZChpZCk7XG5cdFx0XHRjYXNlICdtZWlkZyc6IHJldHVybiBwYXJzZU1laWRnKGlkKTtcblx0XHRcdGNhc2UgJ3VsaWQnOiByZXR1cm4gcGFyc2VVbGlkKGlkKTtcblx0XHRcdGRlZmF1bHQ6IHRocm93IG5ldyBFcnJvcigndW5yZWNvZ25pemVkIGlkIGdlbmVyYXRpb24gbWV0aG9kJyk7XG5cdFx0fVxuXHR9XG5cblx0Ly8gTm90ZTogYWRkaXRpb25hbCBpcyBhdCBtb3N0IDY0IGJpdHNcblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBwYXJzZUZ1bGwoaWQ6IHN0cmluZyk6IHsgZGF0ZTogbnVtYmVyOyBhZGRpdGlvbmFsOiBiaWdpbnQ7IH0ge1xuXHRcdHN3aXRjaCAodGhpcy5tZXRob2QpIHtcblx0XHRcdGNhc2UgJ2FpZCc6IHJldHVybiBwYXJzZUFpZEZ1bGwoaWQpO1xuXHRcdFx0Y2FzZSAnYWlkeCc6IHJldHVybiBwYXJzZUFpZHhGdWxsKGlkKTtcblx0XHRcdGNhc2UgJ29iamVjdGlkJzogcmV0dXJuIHBhcnNlT2JqZWN0SWRGdWxsKGlkKTtcblx0XHRcdGNhc2UgJ21laWQnOiByZXR1cm4gcGFyc2VNZWlkRnVsbChpZCk7XG5cdFx0XHRjYXNlICdtZWlkZyc6IHJldHVybiBwYXJzZU1laWRnRnVsbChpZCk7XG5cdFx0XHRjYXNlICd1bGlkJzogcmV0dXJuIHBhcnNlVWxpZEZ1bGwoaWQpO1xuXHRcdFx0ZGVmYXVsdDogdGhyb3cgbmV3IEVycm9yKCd1bnJlY29nbml6ZWQgaWQgZ2VuZXJhdGlvbiBtZXRob2QnKTtcblx0XHR9XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJJbmplY3QiLCJJbmplY3RhYmxlIiwidWxpZCIsIkRJIiwiZ2VuQWlkIiwiaXNTYWZlQWlkVCIsInBhcnNlQWlkIiwicGFyc2VBaWRGdWxsIiwiZ2VuQWlkeCIsImlzU2FmZUFpZHhUIiwicGFyc2VBaWR4IiwicGFyc2VBaWR4RnVsbCIsImdlbk1laWQiLCJpc1NhZmVNZWlkVCIsInBhcnNlTWVpZCIsInBhcnNlTWVpZEZ1bGwiLCJnZW5NZWlkZyIsImlzU2FmZU1laWRnVCIsInBhcnNlTWVpZGciLCJwYXJzZU1laWRnRnVsbCIsImdlbk9iamVjdElkIiwiaXNTYWZlT2JqZWN0SWRUIiwicGFyc2VPYmplY3RJZCIsInBhcnNlT2JqZWN0SWRGdWxsIiwiYmluZFRoaXMiLCJwYXJzZVVsaWQiLCJwYXJzZVVsaWRGdWxsIiwiSWRTZXJ2aWNlIiwibWV0aG9kIiwiY29uZmlnIiwiaWQiLCJ0b0xvd2VyQ2FzZSIsImlzU2FmZVQiLCJ0IiwiRXJyb3IiLCJnZW4iLCJ0aW1lIiwiRGF0ZSIsIm5vdyIsInBhcnNlIiwicGFyc2VGdWxsIl0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLE1BQU0sRUFBRUMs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