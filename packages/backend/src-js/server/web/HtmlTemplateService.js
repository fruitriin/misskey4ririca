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
 */ import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { promises as fsp, existsSync } from "node:fs";
import { languages } from "i18n/const";
import { Injectable, Inject } from "@nestjs/common";
import { DI } from "../../di-symbols.js";
import { bindThis } from "../../decorators.js";
import { htmlSafeJsonStringify } from "../../misc/json-stringify-html-safe.js";
import { MetaEntityService } from "../../core/entities/MetaEntityService.js";
const _filename = fileURLToPath(import.meta.url);
const _dirname = dirname(_filename);
let rootDir = _dirname;
// 見つかるまで上に遡る
while(!existsSync(resolve(rootDir, 'packages'))){
    const parentDir = dirname(rootDir);
    if (parentDir === rootDir) {
        throw new Error('Cannot find root directory');
    }
    rootDir = parentDir;
}
const frontendViteBuilt = resolve(rootDir, 'built/_frontend_vite_');
const frontendEmbedViteBuilt = resolve(rootDir, 'built/_frontend_embed_vite_');
export class HtmlTemplateService {
    config;
    meta;
    metaEntityService;
    frontendAssetsFetched = false;
    frontendViteFiles = null;
    frontendBootloaderJs = null;
    frontendBootloaderCss = null;
    frontendEmbedViteFiles = null;
    frontendEmbedBootloaderJs = null;
    frontendEmbedBootloaderCss = null;
    constructor(config, meta, metaEntityService){
        this.config = config;
        this.meta = meta;
        this.metaEntityService = metaEntityService;
    }
    // 初期ロードで読み込むべきファイルのパスを収集する。
    // See https://ja.vite.dev/guide/backend-integration
    collectViteAssetFiles(manifest) {
        const entryFile = Object.values(manifest).find((chunk)=>chunk.isEntry);
        if (!entryFile) return {
            entryJs: null,
            css: [],
            modulePreloads: []
        };
        const seenChunkIds = new Set();
        const cssFiles = new Set();
        const modulePreloads = new Set();
        if (entryFile.css) {
            entryFile.css.forEach((css)=>cssFiles.add(css));
        }
        if (entryFile.imports != null && Array.isArray(entryFile.imports)) {
            function collectImports(imports, recursive = false) {
                for (const importId of imports){
                    if (seenChunkIds.has(importId)) continue;
                    seenChunkIds.add(importId);
                    const importedChunk = manifest[importId];
                    if (!importedChunk) return;
                    if (importedChunk.css) {
                        importedChunk.css.forEach((css)=>cssFiles.add(css));
                    }
                    if (importedChunk.imports != null && Array.isArray(importedChunk.imports)) {
                        collectImports(importedChunk.imports, true);
                    }
                    if (!recursive) {
                        modulePreloads.add(importedChunk.file);
                    }
                }
            }
            collectImports(entryFile.imports);
        }
        return {
            entryJs: entryFile.file,
            css: Array.from(cssFiles),
            modulePreloads: Array.from(modulePreloads)
        };
    }
    async prepareFrontendAssets() {
        if (this.frontendAssetsFetched) return;
        this.frontendAssetsFetched = true;
        const [bootJs, bootCss, embedBootJs, embedBootCss] = await Promise.all([
            fsp.readFile(resolve(frontendViteBuilt, 'loader/boot.js'), 'utf-8').catch(()=>null),
            fsp.readFile(resolve(frontendViteBuilt, 'loader/style.css'), 'utf-8').catch(()=>null),
            fsp.readFile(resolve(frontendEmbedViteBuilt, 'loader/boot.js'), 'utf-8').catch(()=>null),
            fsp.readFile(resolve(frontendEmbedViteBuilt, 'loader/style.css'), 'utf-8').catch(()=>null)
        ]);
        let feViteManifest = null;
        let embedFeViteManifest = null;
        if (this.config.frontendManifestExists) {
            const manifestContent = await fsp.readFile(resolve(frontendViteBuilt, 'manifest.json'), 'utf-8').catch(()=>null);
            feViteManifest = manifestContent ? JSON.parse(manifestContent) : null;
        }
        if (this.config.frontendEmbedManifestExists) {
            const manifestContent = await fsp.readFile(resolve(frontendEmbedViteBuilt, 'manifest.json'), 'utf-8').catch(()=>null);
            embedFeViteManifest = manifestContent ? JSON.parse(manifestContent) : null;
        }
        if (feViteManifest != null) {
            this.frontendViteFiles = this.collectViteAssetFiles(feViteManifest);
        }
        if (bootJs != null) {
            this.frontendBootloaderJs = bootJs;
        }
        if (bootCss != null) {
            this.frontendBootloaderCss = bootCss;
        }
        if (embedFeViteManifest != null) {
            this.frontendEmbedViteFiles = this.collectViteAssetFiles(embedFeViteManifest);
        }
        if (embedBootJs != null) {
            this.frontendEmbedBootloaderJs = embedBootJs;
        }
        if (embedBootCss != null) {
            this.frontendEmbedBootloaderCss = embedBootCss;
        }
    }
    async getCommonData() {
        await this.prepareFrontendAssets();
        return {
            version: this.config.version,
            config: this.config,
            langs: [
                ...languages
            ],
            instanceName: this.meta.name ?? 'Misskey',
            icon: this.meta.iconUrl,
            appleTouchIcon: this.meta.app512IconUrl,
            themeColor: this.meta.themeColor,
            serverErrorImageUrl: this.meta.serverErrorImageUrl ?? 'https://xn--931a.moe/assets/error.jpg',
            infoImageUrl: this.meta.infoImageUrl ?? 'https://xn--931a.moe/assets/info.jpg',
            notFoundImageUrl: this.meta.notFoundImageUrl ?? 'https://xn--931a.moe/assets/not-found.jpg',
            instanceUrl: this.config.url,
            metaJson: htmlSafeJsonStringify(await this.metaEntityService.packDetailed(this.meta)),
            now: Date.now(),
            federationEnabled: this.meta.federation !== 'none',
            frontendViteFiles: this.frontendViteFiles,
            frontendBootloaderJs: this.frontendBootloaderJs,
            frontendBootloaderCss: this.frontendBootloaderCss,
            frontendEmbedViteFiles: this.frontendEmbedViteFiles,
            frontendEmbedBootloaderJs: this.frontendEmbedBootloaderJs,
            frontendEmbedBootloaderCss: this.frontendEmbedBootloaderCss
        };
    }
    static async replyHtml(reply, html) {
        reply.header('Content-Type', 'text/html; charset=utf-8');
        const _html = await html;
        return reply.send(_html);
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof Manifest === "undefined" ? Object : Manifest
    ]),
    _ts_metadata("design:returntype", typeof ViteFiles === "undefined" ? Object : ViteFiles)
], HtmlTemplateService.prototype, "collectViteAssetFiles", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", []),
    _ts_metadata("design:returntype", Promise)
], HtmlTemplateService.prototype, "prepareFrontendAssets", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", []),
    _ts_metadata("design:returntype", Promise)
], HtmlTemplateService.prototype, "getCommonData", null);
HtmlTemplateService = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.config)),
    _ts_param(1, Inject(DI.meta)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof Config === "undefined" ? Object : Config,
        typeof MiMeta === "undefined" ? Object : MiMeta,
        typeof MetaEntityService === "undefined" ? Object : MetaEntityService
    ])
], HtmlTemplateService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uL3NyYy9zZXJ2ZXIvd2ViL0h0bWxUZW1wbGF0ZVNlcnZpY2UudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IGRpcm5hbWUsIHJlc29sdmUgfSBmcm9tICdub2RlOnBhdGgnO1xuaW1wb3J0IHsgZmlsZVVSTFRvUGF0aCB9IGZyb20gJ25vZGU6dXJsJztcbmltcG9ydCB7IHByb21pc2VzIGFzIGZzcCwgZXhpc3RzU3luYyB9IGZyb20gJ25vZGU6ZnMnO1xuaW1wb3J0IHsgbGFuZ3VhZ2VzIH0gZnJvbSAnaTE4bi9jb25zdCc7XG5pbXBvcnQgeyBJbmplY3RhYmxlLCBJbmplY3QgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgeyBESSB9IGZyb20gJ0AvZGktc3ltYm9scy5qcyc7XG5pbXBvcnQgeyBiaW5kVGhpcyB9IGZyb20gJ0AvZGVjb3JhdG9ycy5qcyc7XG5pbXBvcnQgeyBodG1sU2FmZUpzb25TdHJpbmdpZnkgfSBmcm9tICdAL21pc2MvanNvbi1zdHJpbmdpZnktaHRtbC1zYWZlLmpzJztcbmltcG9ydCB7IE1ldGFFbnRpdHlTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL2VudGl0aWVzL01ldGFFbnRpdHlTZXJ2aWNlLmpzJztcbmltcG9ydCB0eXBlIHsgRmFzdGlmeVJlcGx5IH0gZnJvbSAnZmFzdGlmeSc7XG5pbXBvcnQgdHlwZSB7IE1hbmlmZXN0IH0gZnJvbSAndml0ZSc7XG5pbXBvcnQgdHlwZSB7IENvbmZpZyB9IGZyb20gJ0AvY29uZmlnLmpzJztcbmltcG9ydCB0eXBlIHsgTWlNZXRhIH0gZnJvbSAnQC9tb2RlbHMvTWV0YS5qcyc7XG5pbXBvcnQgdHlwZSB7IENvbW1vbkRhdGEsIFZpdGVGaWxlcyB9IGZyb20gJy4vdmlld3MvXy5qcyc7XG5cbmNvbnN0IF9maWxlbmFtZSA9IGZpbGVVUkxUb1BhdGgoaW1wb3J0Lm1ldGEudXJsKTtcbmNvbnN0IF9kaXJuYW1lID0gZGlybmFtZShfZmlsZW5hbWUpO1xuXG5sZXQgcm9vdERpciA9IF9kaXJuYW1lO1xuLy8g6KaL44Gk44GL44KL44G+44Gn5LiK44Gr6YGh44KLXG53aGlsZSAoIWV4aXN0c1N5bmMocmVzb2x2ZShyb290RGlyLCAncGFja2FnZXMnKSkpIHtcblx0Y29uc3QgcGFyZW50RGlyID0gZGlybmFtZShyb290RGlyKTtcblx0aWYgKHBhcmVudERpciA9PT0gcm9vdERpcikge1xuXHRcdHRocm93IG5ldyBFcnJvcignQ2Fubm90IGZpbmQgcm9vdCBkaXJlY3RvcnknKTtcblx0fVxuXHRyb290RGlyID0gcGFyZW50RGlyO1xufVxuXG5jb25zdCBmcm9udGVuZFZpdGVCdWlsdCA9IHJlc29sdmUocm9vdERpciwgJ2J1aWx0L19mcm9udGVuZF92aXRlXycpO1xuY29uc3QgZnJvbnRlbmRFbWJlZFZpdGVCdWlsdCA9IHJlc29sdmUocm9vdERpciwgJ2J1aWx0L19mcm9udGVuZF9lbWJlZF92aXRlXycpO1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgY2xhc3MgSHRtbFRlbXBsYXRlU2VydmljZSB7XG5cdHByaXZhdGUgZnJvbnRlbmRBc3NldHNGZXRjaGVkID0gZmFsc2U7XG5cdHB1YmxpYyBmcm9udGVuZFZpdGVGaWxlczogVml0ZUZpbGVzIHwgbnVsbCA9IG51bGw7XG5cdHB1YmxpYyBmcm9udGVuZEJvb3Rsb2FkZXJKczogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG5cdHB1YmxpYyBmcm9udGVuZEJvb3Rsb2FkZXJDc3M6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuXHRwdWJsaWMgZnJvbnRlbmRFbWJlZFZpdGVGaWxlczogVml0ZUZpbGVzIHwgbnVsbCA9IG51bGw7XG5cdHB1YmxpYyBmcm9udGVuZEVtYmVkQm9vdGxvYWRlckpzOiBzdHJpbmcgfCBudWxsID0gbnVsbDtcblx0cHVibGljIGZyb250ZW5kRW1iZWRCb290bG9hZGVyQ3NzOiBzdHJpbmcgfCBudWxsID0gbnVsbDtcblxuXHRjb25zdHJ1Y3Rvcihcblx0XHRASW5qZWN0KERJLmNvbmZpZylcblx0XHRwcml2YXRlIGNvbmZpZzogQ29uZmlnLFxuXG5cdFx0QEluamVjdChESS5tZXRhKVxuXHRcdHByaXZhdGUgbWV0YTogTWlNZXRhLFxuXG5cdFx0cHJpdmF0ZSBtZXRhRW50aXR5U2VydmljZTogTWV0YUVudGl0eVNlcnZpY2UsXG5cdCkge1xuXHR9XG5cblx0Ly8g5Yid5pyf44Ot44O844OJ44Gn6Kqt44G/6L6844KA44G544GN44OV44Kh44Kk44Or44Gu44OR44K544KS5Y+O6ZuG44GZ44KL44CCXG5cdC8vIFNlZSBodHRwczovL2phLnZpdGUuZGV2L2d1aWRlL2JhY2tlbmQtaW50ZWdyYXRpb25cblx0QGJpbmRUaGlzXG5cdHByaXZhdGUgY29sbGVjdFZpdGVBc3NldEZpbGVzKG1hbmlmZXN0OiBNYW5pZmVzdCk6IFZpdGVGaWxlcyB7XG5cdFx0Y29uc3QgZW50cnlGaWxlID0gT2JqZWN0LnZhbHVlcyhtYW5pZmVzdCkuZmluZCgoY2h1bmspID0+IGNodW5rLmlzRW50cnkpO1xuXHRcdGlmICghZW50cnlGaWxlKSByZXR1cm4ge1xuXHRcdFx0ZW50cnlKczogbnVsbCxcblx0XHRcdGNzczogW10sXG5cdFx0XHRtb2R1bGVQcmVsb2FkczogW10sXG5cdFx0fTtcblxuXHRcdGNvbnN0IHNlZW5DaHVua0lkcyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuXHRcdGNvbnN0IGNzc0ZpbGVzID0gbmV3IFNldDxzdHJpbmc+KCk7XG5cdFx0Y29uc3QgbW9kdWxlUHJlbG9hZHMgPSBuZXcgU2V0PHN0cmluZz4oKTtcblxuXHRcdGlmIChlbnRyeUZpbGUuY3NzKSB7XG5cdFx0XHRlbnRyeUZpbGUuY3NzLmZvckVhY2goKGNzcykgPT4gY3NzRmlsZXMuYWRkKGNzcykpO1xuXHRcdH1cblxuXHRcdGlmIChlbnRyeUZpbGUuaW1wb3J0cyAhPSBudWxsICYmIEFycmF5LmlzQXJyYXkoZW50cnlGaWxlLmltcG9ydHMpKSB7XG5cdFx0XHRmdW5jdGlvbiBjb2xsZWN0SW1wb3J0cyhpbXBvcnRzOiBzdHJpbmdbXSwgcmVjdXJzaXZlID0gZmFsc2UpIHtcblx0XHRcdFx0Zm9yIChjb25zdCBpbXBvcnRJZCBvZiBpbXBvcnRzKSB7XG5cdFx0XHRcdFx0aWYgKHNlZW5DaHVua0lkcy5oYXMoaW1wb3J0SWQpKSBjb250aW51ZTtcblx0XHRcdFx0XHRzZWVuQ2h1bmtJZHMuYWRkKGltcG9ydElkKTtcblxuXHRcdFx0XHRcdGNvbnN0IGltcG9ydGVkQ2h1bmsgPSBtYW5pZmVzdFtpbXBvcnRJZF07XG5cdFx0XHRcdFx0aWYgKCFpbXBvcnRlZENodW5rKSByZXR1cm47XG5cblx0XHRcdFx0XHRpZiAoaW1wb3J0ZWRDaHVuay5jc3MpIHtcblx0XHRcdFx0XHRcdGltcG9ydGVkQ2h1bmsuY3NzLmZvckVhY2goKGNzcykgPT4gY3NzRmlsZXMuYWRkKGNzcykpO1xuXHRcdFx0XHRcdH1cblxuXHRcdFx0XHRcdGlmIChpbXBvcnRlZENodW5rLmltcG9ydHMgIT0gbnVsbCAmJiBBcnJheS5pc0FycmF5KGltcG9ydGVkQ2h1bmsuaW1wb3J0cykpIHtcblx0XHRcdFx0XHRcdGNvbGxlY3RJbXBvcnRzKGltcG9ydGVkQ2h1bmsuaW1wb3J0cywgdHJ1ZSk7XG5cdFx0XHRcdFx0fVxuXG5cdFx0XHRcdFx0aWYgKCFyZWN1cnNpdmUpIHtcblx0XHRcdFx0XHRcdG1vZHVsZVByZWxvYWRzLmFkZChpbXBvcnRlZENodW5rLmZpbGUpO1xuXHRcdFx0XHRcdH1cblx0XHRcdFx0fVxuXHRcdFx0fVxuXG5cdFx0XHRjb2xsZWN0SW1wb3J0cyhlbnRyeUZpbGUuaW1wb3J0cyk7XG5cdFx0fVxuXG5cdFx0cmV0dXJuIHtcblx0XHRcdGVudHJ5SnM6IGVudHJ5RmlsZS5maWxlLFxuXHRcdFx0Y3NzOiBBcnJheS5mcm9tKGNzc0ZpbGVzKSxcblx0XHRcdG1vZHVsZVByZWxvYWRzOiBBcnJheS5mcm9tKG1vZHVsZVByZWxvYWRzKSxcblx0XHR9O1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHByaXZhdGUgYXN5bmMgcHJlcGFyZUZyb250ZW5kQXNzZXRzKCkge1xuXHRcdGlmICh0aGlzLmZyb250ZW5kQXNzZXRzRmV0Y2hlZCkgcmV0dXJuO1xuXHRcdHRoaXMuZnJvbnRlbmRBc3NldHNGZXRjaGVkID0gdHJ1ZTtcblxuXHRcdGNvbnN0IFtcblx0XHRcdGJvb3RKcyxcblx0XHRcdGJvb3RDc3MsXG5cdFx0XHRlbWJlZEJvb3RKcyxcblx0XHRcdGVtYmVkQm9vdENzcyxcblx0XHRdID0gYXdhaXQgUHJvbWlzZS5hbGwoW1xuXHRcdFx0ZnNwLnJlYWRGaWxlKHJlc29sdmUoZnJvbnRlbmRWaXRlQnVpbHQsICdsb2FkZXIvYm9vdC5qcycpLCAndXRmLTgnKS5jYXRjaCgoKSA9PiBudWxsKSxcblx0XHRcdGZzcC5yZWFkRmlsZShyZXNvbHZlKGZyb250ZW5kVml0ZUJ1aWx0LCAnbG9hZGVyL3N0eWxlLmNzcycpLCAndXRmLTgnKS5jYXRjaCgoKSA9PiBudWxsKSxcblx0XHRcdGZzcC5yZWFkRmlsZShyZXNvbHZlKGZyb250ZW5kRW1iZWRWaXRlQnVpbHQsICdsb2FkZXIvYm9vdC5qcycpLCAndXRmLTgnKS5jYXRjaCgoKSA9PiBudWxsKSxcblx0XHRcdGZzcC5yZWFkRmlsZShyZXNvbHZlKGZyb250ZW5kRW1iZWRWaXRlQnVpbHQsICdsb2FkZXIvc3R5bGUuY3NzJyksICd1dGYtOCcpLmNhdGNoKCgpID0+IG51bGwpLFxuXHRcdF0pO1xuXG5cdFx0bGV0IGZlVml0ZU1hbmlmZXN0OiBNYW5pZmVzdCB8IG51bGwgPSBudWxsO1xuXHRcdGxldCBlbWJlZEZlVml0ZU1hbmlmZXN0OiBNYW5pZmVzdCB8IG51bGwgPSBudWxsO1xuXG5cdFx0aWYgKHRoaXMuY29uZmlnLmZyb250ZW5kTWFuaWZlc3RFeGlzdHMpIHtcblx0XHRcdGNvbnN0IG1hbmlmZXN0Q29udGVudCA9IGF3YWl0IGZzcC5yZWFkRmlsZShyZXNvbHZlKGZyb250ZW5kVml0ZUJ1aWx0LCAnbWFuaWZlc3QuanNvbicpLCAndXRmLTgnKS5jYXRjaCgoKSA9PiBudWxsKTtcblx0XHRcdGZlVml0ZU1hbmlmZXN0ID0gbWFuaWZlc3RDb250ZW50ID8gSlNPTi5wYXJzZShtYW5pZmVzdENvbnRlbnQpIDogbnVsbDtcblx0XHR9XG5cblx0XHRpZiAodGhpcy5jb25maWcuZnJvbnRlbmRFbWJlZE1hbmlmZXN0RXhpc3RzKSB7XG5cdFx0XHRjb25zdCBtYW5pZmVzdENvbnRlbnQgPSBhd2FpdCBmc3AucmVhZEZpbGUocmVzb2x2ZShmcm9udGVuZEVtYmVkVml0ZUJ1aWx0LCAnbWFuaWZlc3QuanNvbicpLCAndXRmLTgnKS5jYXRjaCgoKSA9PiBudWxsKTtcblx0XHRcdGVtYmVkRmVWaXRlTWFuaWZlc3QgPSBtYW5pZmVzdENvbnRlbnQgPyBKU09OLnBhcnNlKG1hbmlmZXN0Q29udGVudCkgOiBudWxsO1xuXHRcdH1cblxuXHRcdGlmIChmZVZpdGVNYW5pZmVzdCAhPSBudWxsKSB7XG5cdFx0XHR0aGlzLmZyb250ZW5kVml0ZUZpbGVzID0gdGhpcy5jb2xsZWN0Vml0ZUFzc2V0RmlsZXMoZmVWaXRlTWFuaWZlc3QpO1xuXHRcdH1cblxuXHRcdGlmIChib290SnMgIT0gbnVsbCkge1xuXHRcdFx0dGhpcy5mcm9udGVuZEJvb3Rsb2FkZXJKcyA9IGJvb3RKcztcblx0XHR9XG5cblx0XHRpZiAoYm9vdENzcyAhPSBudWxsKSB7XG5cdFx0XHR0aGlzLmZyb250ZW5kQm9vdGxvYWRlckNzcyA9IGJvb3RDc3M7XG5cdFx0fVxuXG5cdFx0aWYgKGVtYmVkRmVWaXRlTWFuaWZlc3QgIT0gbnVsbCkge1xuXHRcdFx0dGhpcy5mcm9udGVuZEVtYmVkVml0ZUZpbGVzID0gdGhpcy5jb2xsZWN0Vml0ZUFzc2V0RmlsZXMoZW1iZWRGZVZpdGVNYW5pZmVzdCk7XG5cdFx0fVxuXG5cdFx0aWYgKGVtYmVkQm9vdEpzICE9IG51bGwpIHtcblx0XHRcdHRoaXMuZnJvbnRlbmRFbWJlZEJvb3Rsb2FkZXJKcyA9IGVtYmVkQm9vdEpzO1xuXHRcdH1cblxuXHRcdGlmIChlbWJlZEJvb3RDc3MgIT0gbnVsbCkge1xuXHRcdFx0dGhpcy5mcm9udGVuZEVtYmVkQm9vdGxvYWRlckNzcyA9IGVtYmVkQm9vdENzcztcblx0XHR9XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIGdldENvbW1vbkRhdGEoKTogUHJvbWlzZTxDb21tb25EYXRhPiB7XG5cdFx0YXdhaXQgdGhpcy5wcmVwYXJlRnJvbnRlbmRBc3NldHMoKTtcblxuXHRcdHJldHVybiB7XG5cdFx0XHR2ZXJzaW9uOiB0aGlzLmNvbmZpZy52ZXJzaW9uLFxuXHRcdFx0Y29uZmlnOiB0aGlzLmNvbmZpZyxcblx0XHRcdGxhbmdzOiBbLi4ubGFuZ3VhZ2VzXSxcblx0XHRcdGluc3RhbmNlTmFtZTogdGhpcy5tZXRhLm5hbWUgPz8gJ01pc3NrZXknLFxuXHRcdFx0aWNvbjogdGhpcy5tZXRhLmljb25VcmwsXG5cdFx0XHRhcHBsZVRvdWNoSWNvbjogdGhpcy5tZXRhLmFwcDUxMkljb25VcmwsXG5cdFx0XHR0aGVtZUNvbG9yOiB0aGlzLm1ldGEudGhlbWVDb2xvcixcblx0XHRcdHNlcnZlckVycm9ySW1hZ2VVcmw6IHRoaXMubWV0YS5zZXJ2ZXJFcnJvckltYWdlVXJsID8/ICdodHRwczovL3huLS05MzFhLm1vZS9hc3NldHMvZXJyb3IuanBnJyxcblx0XHRcdGluZm9JbWFnZVVybDogdGhpcy5tZXRhLmluZm9JbWFnZVVybCA/PyAnaHR0cHM6Ly94bi0tOTMxYS5tb2UvYXNzZXRzL2luZm8uanBnJyxcblx0XHRcdG5vdEZvdW5kSW1hZ2VVcmw6IHRoaXMubWV0YS5ub3RGb3VuZEltYWdlVXJsID8/ICdodHRwczovL3huLS05MzFhLm1vZS9hc3NldHMvbm90LWZvdW5kLmpwZycsXG5cdFx0XHRpbnN0YW5jZVVybDogdGhpcy5jb25maWcudXJsLFxuXHRcdFx0bWV0YUpzb246IGh0bWxTYWZlSnNvblN0cmluZ2lmeShhd2FpdCB0aGlzLm1ldGFFbnRpdHlTZXJ2aWNlLnBhY2tEZXRhaWxlZCh0aGlzLm1ldGEpKSxcblx0XHRcdG5vdzogRGF0ZS5ub3coKSxcblx0XHRcdGZlZGVyYXRpb25FbmFibGVkOiB0aGlzLm1ldGEuZmVkZXJhdGlvbiAhPT0gJ25vbmUnLFxuXHRcdFx0ZnJvbnRlbmRWaXRlRmlsZXM6IHRoaXMuZnJvbnRlbmRWaXRlRmlsZXMsXG5cdFx0XHRmcm9udGVuZEJvb3Rsb2FkZXJKczogdGhpcy5mcm9udGVuZEJvb3Rsb2FkZXJKcyxcblx0XHRcdGZyb250ZW5kQm9vdGxvYWRlckNzczogdGhpcy5mcm9udGVuZEJvb3Rsb2FkZXJDc3MsXG5cdFx0XHRmcm9udGVuZEVtYmVkVml0ZUZpbGVzOiB0aGlzLmZyb250ZW5kRW1iZWRWaXRlRmlsZXMsXG5cdFx0XHRmcm9udGVuZEVtYmVkQm9vdGxvYWRlckpzOiB0aGlzLmZyb250ZW5kRW1iZWRCb290bG9hZGVySnMsXG5cdFx0XHRmcm9udGVuZEVtYmVkQm9vdGxvYWRlckNzczogdGhpcy5mcm9udGVuZEVtYmVkQm9vdGxvYWRlckNzcyxcblx0XHR9O1xuXHR9XG5cblx0cHVibGljIHN0YXRpYyBhc3luYyByZXBseUh0bWwocmVwbHk6IEZhc3RpZnlSZXBseSwgaHRtbDogc3RyaW5nIHwgUHJvbWlzZTxzdHJpbmc+KSB7XG5cdFx0cmVwbHkuaGVhZGVyKCdDb250ZW50LVR5cGUnLCAndGV4dC9odG1sOyBjaGFyc2V0PXV0Zi04Jyk7XG5cdFx0Y29uc3QgX2h0bWwgPSBhd2FpdCBodG1sO1xuXHRcdHJldHVybiByZXBseS5zZW5kKF9odG1sKTtcblx0fVxufVxuIl0sIm5hbWVzIjpbImRpcm5hbWUiLCJyZXNvbHZlIiwiZmlsZVVSTFRvUGF0aCIsInByb21pc2VzIiwiZnNwIiwiZXhpc3RzU3luYyIsImxhbmd1YWdlcyIsIkluamVjdGFibGUiLCJJbmplY3QiLCJESSIsImJpbmRUaGlzIiwiaHRtbFNhZmVKc29uU3RyaW5naWZ5IiwiTWV0YUVudGl0eVNlcnZpY2UiLCJfZmlsZW5hbWUiLCJ1cmwiLCJfZGlybmFtZSIsInJvb3REaXIiLCJwYXJlbnREaXIiLCJFcnJvciIsImZyb250ZW5kVml0ZUJ1aWx0IiwiZnJvbnRlbmRFbWJlZFZpdGVCdWlsdCIsIkh0bWxUZW1wbGF0ZVNlcnZpY2UiLCJmcm9udGVuZEFzc2V0c0ZldGNoZWQiLCJmcm9udGVuZFZpdGVGaWxlcyIsImZyb250ZW5kQm9vdGxvYWRlckpzIiwiZnJvbnRlbmRCb290bG9hZGVyQ3NzIiwiZnJvbnRlbmRFbWJlZFZpdGVGaWxlcyIsImZyb250ZW5kRW1iZWRCb290bG9hZGVySnMiLCJmcm9udGVuZEVtYmVkQm9vdGxvYWRlckNzcyIsImNvbmZpZyIsIm1ldGEiLCJtZXRhRW50aXR5U2VydmljZSIsImNvbGxlY3RWaXRlQXNzZXRGaWxlcyIsIm1hbmlmZXN0IiwiZW50cnlGaWxlIiwiT2JqZWN0IiwidmFsdWVzIiwiZmluZCIsImNodW5rIiwiaXNFbnRyeSIsImVudHJ5SnMiLCJjc3MiLCJtb2R1bGVQcmVsb2FkcyIsInNlZW5DaHVua0lkcyIsIlNldCIsImNzc0ZpbGVzIiwiZm9yRWFjaCIsImFkZCIsImltcG9ydHMiLCJBcnJheSIsImlzQXJyYXkiLCJjb2xsZWN0SW1wb3J0cyIsInJlY3Vyc2l2ZSIsImltcG9ydElkIiwiaGFzIiwiaW1wb3J0ZWRDaHVuayIsImZpbGUiLCJmcm9tIiwicHJlcGFyZUZyb250ZW5kQXNzZXRzIiwiYm9vdEpzIiwiYm9vdENzcyIsImVtYmVkQm9vdEpzIiwiZW1iZWRCb290Q3NzIiwiUHJvbWlzZSIsImFsbCIsInJlYWRGaWxlIiwiY2F0Y2giLCJmZVZpdGVNYW5pZmVzdCIsImVtYmVkRmVWaXRlTWFuaWZlc3QiLCJmcm9udGVuZE1hbmlmZXN0RXhpc3RzIiwibWFuaWZlc3RDb250ZW50IiwiSlNPTiIsInBhcnNlIiwiZnJvbnRlbmRFbWJlZE1hbmlmZXN0RXhpc3RzIiwiZ2V0Q29tbW9uRGF0YSIsInZlcnNpb24iLCJsYW5ncyIsImluc3RhbmNlTmFtZSIsIm5hbWUiLCJpY29uIiwiaWNvblVybCIsImFwcGxlVG91Y2hJY29uIiwiYXBwNTEySWNvblVybCIsInRoZW1lQ29sb3IiLCJzZXJ2ZXJFcnJvckltYWdlVXJsIiwiaW5mb0ltYWdlVXJsIiwibm90Rm91bmRJbWFnZVVybCIsImluc3RhbmNlVXJsIiwibWV0YUpzb24iLCJwYWNrRGV0YWlsZWQiLCJub3ciLCJEYXRlIiwiZmVkZXJhdGlvbkVuYWJsZWQiLCJmZWRlcmF0aW9uIiwicmVwbHlIdG1sIiwicmVwbHkiLCJodG1sIiwiaGVhZGVyIiwiX2h0bWwiLCJzZW5kIl0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLE9BQU8sRUFBRUMsT0FBTyxRQUFRLFlBQVk7QUFDN0MsU0FBU0MsYUFBYSxRQUFRLFdBQVc7QUFDekMsU0FBU0MsWUFBWUMsR0FBRyxFQUFFQyxVQUFVLFFBQVEsVUFBVTtBQUN0RCxTQUFTQyxTQUFTLFFBQVEsYUFBYTtBQUN2QyxTQUFTQyxVQUFVLEVBQUVDLE1BQU0sUUFBUSxpQkFBaUI7QUFDcEQsU0FBU0MsRUFBRSxRQUFRLHNCQUFrQjtBQUNyQyxTQUFTQyxRQUFRLFFBQVEsc0JBQWtCO0FBQzNDLFNBQVNDLHFCQUFxQixRQUFRLHlDQUFxQztBQUMzRSxTQUFTQyxpQkFBaUIsUUFBUSwyQ0FBdUM7QUFPekUsTUFBTUMsWUFBWVgsY0FBYyxZQUFZWSxHQUFHO0FBQy9DLE1BQU1DLFdBQVdmLFFBQVFhO0FBRXpCLElBQUlHLFVBQVVEO0FBQ2QsYUFBYTtBQUNiLE1BQU8sQ0FBQ1YsV0FBV0osUUFBUWUsU0FBUyxhQUFjO0lBQ2pELE1BQU1DLFlBQVlqQixRQUFRZ0I7SUFDMUIsSUFBSUMsY0FBY0QsU0FBUztRQUMxQixNQUFNLElBQUlFLE1BQU07SUFDakI7SUFDQUYsVUFBVUM7QUFDWDtBQUVBLE1BQU1FLG9CQUFvQmxCLFFBQVFlLFNBQVM7QUFDM0MsTUFBTUkseUJBQXlCbkIsUUFBUWUsU0FBUztBQUdoRCxPQUFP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