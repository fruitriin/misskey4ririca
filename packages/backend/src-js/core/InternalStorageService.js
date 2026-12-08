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
 */ import * as fs from "node:fs";
import * as Path from "node:path";
import { fileURLToPath } from "node:url";
import { dirname } from "node:path";
import { Inject, Injectable } from "@nestjs/common";
import { DI } from "../di-symbols.js";
import { bindThis } from "../decorators.js";
const _filename = fileURLToPath(import.meta.url);
const _dirname = dirname(_filename);
const path = Path.resolve(_dirname, '../../../../files');
export class InternalStorageService {
    config;
    constructor(config){
        this.config = config;
    }
    resolvePath(key) {
        return Path.resolve(path, key);
    }
    read(key) {
        return fs.createReadStream(this.resolvePath(key));
    }
    saveFromPath(key, srcPath) {
        fs.mkdirSync(path, {
            recursive: true
        });
        fs.copyFileSync(srcPath, this.resolvePath(key));
        return `${this.config.url}/files/${key}`;
    }
    saveFromBuffer(key, data) {
        fs.mkdirSync(path, {
            recursive: true
        });
        fs.writeFileSync(this.resolvePath(key), data);
        return `${this.config.url}/files/${key}`;
    }
    del(key) {
        fs.unlink(this.resolvePath(key), ()=>{});
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        String
    ]),
    _ts_metadata("design:returntype", void 0)
], InternalStorageService.prototype, "resolvePath", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        String
    ]),
    _ts_metadata("design:returntype", void 0)
], InternalStorageService.prototype, "read", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        String,
        String
    ]),
    _ts_metadata("design:returntype", void 0)
], InternalStorageService.prototype, "saveFromPath", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        String,
        typeof Buffer === "undefined" ? Object : Buffer
    ]),
    _ts_metadata("design:returntype", void 0)
], InternalStorageService.prototype, "saveFromBuffer", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        String
    ]),
    _ts_metadata("design:returntype", void 0)
], InternalStorageService.prototype, "del", null);
InternalStorageService = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.config)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof Config === "undefined" ? Object : Config
    ])
], InternalStorageService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9jb3JlL0ludGVybmFsU3RvcmFnZVNlcnZpY2UudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCAqIGFzIGZzIGZyb20gJ25vZGU6ZnMnO1xuaW1wb3J0ICogYXMgUGF0aCBmcm9tICdub2RlOnBhdGgnO1xuaW1wb3J0IHsgZmlsZVVSTFRvUGF0aCB9IGZyb20gJ25vZGU6dXJsJztcbmltcG9ydCB7IGRpcm5hbWUgfSBmcm9tICdub2RlOnBhdGgnO1xuaW1wb3J0IHsgSW5qZWN0LCBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuaW1wb3J0IHR5cGUgeyBDb25maWcgfSBmcm9tICdAL2NvbmZpZy5qcyc7XG5pbXBvcnQgeyBiaW5kVGhpcyB9IGZyb20gJ0AvZGVjb3JhdG9ycy5qcyc7XG5cbmNvbnN0IF9maWxlbmFtZSA9IGZpbGVVUkxUb1BhdGgoaW1wb3J0Lm1ldGEudXJsKTtcbmNvbnN0IF9kaXJuYW1lID0gZGlybmFtZShfZmlsZW5hbWUpO1xuXG5jb25zdCBwYXRoID0gUGF0aC5yZXNvbHZlKF9kaXJuYW1lLCAnLi4vLi4vLi4vLi4vZmlsZXMnKTtcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGNsYXNzIEludGVybmFsU3RvcmFnZVNlcnZpY2Uge1xuXHRjb25zdHJ1Y3Rvcihcblx0XHRASW5qZWN0KERJLmNvbmZpZylcblx0XHRwcml2YXRlIGNvbmZpZzogQ29uZmlnLFxuXHQpIHtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgcmVzb2x2ZVBhdGgoa2V5OiBzdHJpbmcpIHtcblx0XHRyZXR1cm4gUGF0aC5yZXNvbHZlKHBhdGgsIGtleSk7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIHJlYWQoa2V5OiBzdHJpbmcpIHtcblx0XHRyZXR1cm4gZnMuY3JlYXRlUmVhZFN0cmVhbSh0aGlzLnJlc29sdmVQYXRoKGtleSkpO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBzYXZlRnJvbVBhdGgoa2V5OiBzdHJpbmcsIHNyY1BhdGg6IHN0cmluZykge1xuXHRcdGZzLm1rZGlyU3luYyhwYXRoLCB7IHJlY3Vyc2l2ZTogdHJ1ZSB9KTtcblx0XHRmcy5jb3B5RmlsZVN5bmMoc3JjUGF0aCwgdGhpcy5yZXNvbHZlUGF0aChrZXkpKTtcblx0XHRyZXR1cm4gYCR7dGhpcy5jb25maWcudXJsfS9maWxlcy8ke2tleX1gO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBzYXZlRnJvbUJ1ZmZlcihrZXk6IHN0cmluZywgZGF0YTogQnVmZmVyKSB7XG5cdFx0ZnMubWtkaXJTeW5jKHBhdGgsIHsgcmVjdXJzaXZlOiB0cnVlIH0pO1xuXHRcdGZzLndyaXRlRmlsZVN5bmModGhpcy5yZXNvbHZlUGF0aChrZXkpLCBkYXRhKTtcblx0XHRyZXR1cm4gYCR7dGhpcy5jb25maWcudXJsfS9maWxlcy8ke2tleX1gO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBkZWwoa2V5OiBzdHJpbmcpIHtcblx0XHRmcy51bmxpbmsodGhpcy5yZXNvbHZlUGF0aChrZXkpLCAoKSA9PiB7fSk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJmcyIsIlBhdGgiLCJmaWxlVVJMVG9QYXRoIiwiZGlybmFtZSIsIkluamVjdCIsIkluamVjdGFibGUiLCJESSIsImJpbmRUaGlzIiwiX2ZpbGVuYW1lIiwidXJsIiwiX2Rpcm5hbWUiLCJwYXRoIiwicmVzb2x2ZSIsIkludGVybmFsU3RvcmFnZVNlcnZpY2UiLCJjb25maWciLCJyZXNvbHZlUGF0aCIsImtleSIsInJlYWQiLCJjcmVhdGVSZWFkU3RyZWFtIiwic2F2ZUZyb21QYXRoIiwic3JjUGF0aCIsIm1rZGlyU3luYyIsInJlY3Vyc2l2ZSIsImNvcHlGaWxlU3luYyIsInNhdmVGcm9tQnVmZmVyIiwiZGF0YSIsIndyaXRlRmlsZVN5bmMiLCJkZWwiLCJ1bmxpbmsiXSwibWFwcGluZ3MiOiI7Ozs7Ozs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsWUFBWUEsUUFBUSxVQUFVO0FBQzlCLFlBQVlDLFVBQVUsWUFBWTtBQUNsQyxTQUFTQyxhQUFhLFFBQVEsV0FBVztBQUN6QyxTQUFTQyxPQUFPLFFBQVEsWUFBWTtBQUNwQyxTQUFTQyxNQUFNLEVBQUVDLFVBQVUsUUFBUSxpQkFBaUI7QUFDcEQsU0FBU0MsRUFBRSxRQUFRLG1CQUFrQjtBQUVyQyxTQUFTQyxRQUFRLFFBQVEsbUJBQWtCO0FBRTNDLE1BQU1DLFlBQVlOLGNBQWMsWUFBWU8sR0FBRztBQUMvQyxNQUFNQyxXQUFXUCxRQUFRSztBQUV6QixNQUFNRyxPQUFPVixLQUFLVyxPQUFPLENBQUNGLFVBQVU7QUFHcEMsT0FBTyxNQUFNRzs7SUFDWixZQUNDLEFBQ1FDLE1BQWMsQ0FDckI7YUFET0EsU0FBQUE7SUFFVDtJQUdPQyxZQUFZQyxHQUFXLEVBQUU7UUFDL0IsT0FBT2YsS0FBS1csT0FBTyxDQUFDRCxNQUFNSztJQUMzQjtJQUdPQyxLQUFLRCxHQUFXLEVBQUU7UUFDeEIsT0FBT2hCLEdBQUdrQixnQkFBZ0IsQ0FBQyxJQUFJLENBQUNILFdBQVcsQ0FBQ0M7SUFDN0M7SUFHT0csYUFBYUgsR0FBVyxFQUFFSSxPQUFlLEVBQUU7UUFDakRwQixHQUFHcUIsU0FBUyxDQUFDVixNQUFNO1lBQUVXLFdBQVc7UUFBSztRQUNyQ3RCLEdBQUd1QixZQUFZLENBQUNILFNBQVMsSUFBSSxDQUFDTCxXQUFXLENBQUNDO1FBQzFDLE9BQU8sR0FBRyxJQUFJLENBQUNGLE1BQU0sQ0FBQ0wsR0FBRyxDQUFDLE9BQU8sRUFBRU8sS0FBSztJQUN6QztJQUdPUSxlQUFlUixHQUFXLEVBQUVTLElBQVksRUFBRTtRQUNoRHpCLEdBQUdxQixTQUFTLENBQUNWLE1BQU07WUFBRVcsV0FBVztRQUFLO1FBQ3JDdEIsR0FBRzBCLGFBQWEsQ0FBQyxJQUFJLENBQUNYLFdBQVcsQ0FBQ0MsTUFBTVM7UUFDeEMsT0FBTyxHQUFHLElBQUksQ0FBQ1gsTUFBTSxDQUFDTCxHQUFHLENBQUMsT0FBTyxFQUFFTyxLQUFLO0lBQ3pDO0lBR09XLElBQUlYLEdBQVcsRUFBRTtRQUN2QmhCLEdBQUc0QixNQUFNLENBQUMsSUFBSSxDQUFDYixXQUFXLENBQUNDLE1BQU0sS0FBTztJQUN6QztBQUNEOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7MkJBakNhRiJ9