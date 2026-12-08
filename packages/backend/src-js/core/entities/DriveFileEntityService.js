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
 */ import { forwardRef, Inject, Injectable } from "@nestjs/common";
import { In } from "typeorm";
import { DI } from "../../di-symbols.js";
import { awaitAll } from "../../misc/prelude/await-all.js";
import { appendQuery, query } from "../../misc/prelude/url.js";
import { deepClone } from "../../misc/clone.js";
import { bindThis } from "../../decorators.js";
import { isMimeImage } from "../../misc/is-mime-image.js";
import { IdService } from "../IdService.js";
import { uniqueByKey } from "../../misc/unique-by-key.js";
import { UtilityService } from "../UtilityService.js";
import { VideoProcessingService } from "../VideoProcessingService.js";
import { UserEntityService } from "./UserEntityService.js";
import { DriveFolderEntityService } from "./DriveFolderEntityService.js";
export class DriveFileEntityService {
    config;
    meta;
    driveFilesRepository;
    userEntityService;
    utilityService;
    driveFolderEntityService;
    videoProcessingService;
    idService;
    constructor(config, meta, driveFilesRepository, // 循環参照のため / for circular dependency
    userEntityService, utilityService, driveFolderEntityService, videoProcessingService, idService){
        this.config = config;
        this.meta = meta;
        this.driveFilesRepository = driveFilesRepository;
        this.userEntityService = userEntityService;
        this.utilityService = utilityService;
        this.driveFolderEntityService = driveFolderEntityService;
        this.videoProcessingService = videoProcessingService;
        this.idService = idService;
    }
    validateFileName(name) {
        return name.trim().length > 0 && name.length <= 200 && name.indexOf('\\') === -1 && name.indexOf('/') === -1 && name.indexOf('..') === -1;
    }
    getPublicProperties(file) {
        if (file.properties.orientation != null) {
            const properties = deepClone(file.properties);
            if (file.properties.orientation >= 5) {
                [properties.width, properties.height] = [
                    properties.height,
                    properties.width
                ];
            }
            properties.orientation = undefined;
            return properties;
        }
        return file.properties;
    }
    getProxiedUrl(url, mode) {
        return appendQuery(`${this.config.mediaProxy}/${mode ?? 'image'}.webp`, query({
            url,
            ...mode ? {
                [mode]: '1'
            } : {}
        }));
    }
    getThumbnailUrl(file) {
        if (file.type.startsWith('video')) {
            if (file.thumbnailUrl) return file.thumbnailUrl;
            return this.videoProcessingService.getExternalVideoThumbnailUrl(file.webpublicUrl ?? file.url);
        } else if (file.uri != null && file.userHost != null && this.config.externalMediaProxyEnabled) {
            // 動画ではなくリモートかつメディアプロキシ
            return this.getProxiedUrl(file.uri, 'static');
        }
        if (file.uri != null && file.isLink && this.meta.proxyRemoteFiles) {
            // リモートかつ期限切れはローカルプロキシを試みる
            // 従来は/files/${thumbnailAccessKey}にアクセスしていたが、
            // /filesはメディアプロキシにリダイレクトするようにしたため直接メディアプロキシを指定する
            return this.getProxiedUrl(file.uri, 'static');
        }
        const url = file.webpublicUrl ?? file.url;
        return file.thumbnailUrl ?? (isMimeImage(file.type, 'sharp-convertible-image') ? url : null);
    }
    getPublicUrl(file, mode) {
        // リモートかつメディアプロキシ
        if (file.uri != null && file.userHost != null && this.config.externalMediaProxyEnabled) {
            return this.getProxiedUrl(file.uri, mode);
        }
        // リモートかつ期限切れはローカルプロキシを試みる
        if (file.uri != null && file.isLink && this.meta.proxyRemoteFiles) {
            const key = file.webpublicAccessKey;
            if (key && !key.match('/')) {
                const url = `${this.config.url}/files/${key}`;
                if (mode === 'avatar') return this.getProxiedUrl(file.uri, 'avatar');
                return url;
            }
        }
        const url = file.webpublicUrl ?? file.url;
        if (mode === 'avatar') {
            return this.getProxiedUrl(url, 'avatar');
        }
        return url;
    }
    async calcDriveUsageOf(user) {
        const id = typeof user === 'object' ? user.id : user;
        const { sum } = await this.driveFilesRepository.createQueryBuilder('file').where('file.userId = :id', {
            id: id
        }).andWhere('file.isLink = FALSE').select('SUM(file.size)', 'sum').getRawOne();
        return parseInt(sum, 10) || 0;
    }
    async calcDriveUsageOfHost(host) {
        const { sum } = await this.driveFilesRepository.createQueryBuilder('file').where('file.userHost = :host', {
            host: this.utilityService.toPuny(host)
        }).andWhere('file.isLink = FALSE').select('SUM(file.size)', 'sum').getRawOne();
        return parseInt(sum, 10) || 0;
    }
    async calcDriveUsageOfLocal() {
        const { sum } = await this.driveFilesRepository.createQueryBuilder('file').where('file.userHost IS NULL').andWhere('file.isLink = FALSE').select('SUM(file.size)', 'sum').getRawOne();
        return parseInt(sum, 10) || 0;
    }
    async calcDriveUsageOfRemote() {
        const { sum } = await this.driveFilesRepository.createQueryBuilder('file').where('file.userHost IS NOT NULL').andWhere('file.isLink = FALSE').select('SUM(file.size)', 'sum').getRawOne();
        return parseInt(sum, 10) || 0;
    }
    async pack(src, options) {
        const opts = Object.assign({
            detail: false,
            self: false
        }, options);
        const file = typeof src === 'object' ? src : await this.driveFilesRepository.findOneByOrFail({
            id: src
        });
        return await awaitAll({
            id: file.id,
            createdAt: this.idService.parse(file.id).date.toISOString(),
            name: file.name,
            type: file.type,
            md5: file.md5,
            size: file.size,
            isSensitive: file.isSensitive,
            blurhash: file.blurhash,
            properties: opts.self ? file.properties : this.getPublicProperties(file),
            url: opts.self ? file.url : this.getPublicUrl(file),
            thumbnailUrl: this.getThumbnailUrl(file),
            comment: file.comment,
            folderId: file.folderId,
            folder: opts.detail && file.folderId ? this.driveFolderEntityService.pack(file.folderId, {
                detail: true
            }) : null,
            userId: opts.withUser ? file.userId : null,
            user: opts.withUser && file.userId ? this.userEntityService.pack(file.userId) : null
        });
    }
    async packNullable(src, options, hint) {
        const opts = Object.assign({
            detail: false,
            self: false
        }, options);
        const file = typeof src === 'object' ? src : await this.driveFilesRepository.findOneBy({
            id: src
        });
        if (file == null) return null;
        return await awaitAll({
            id: file.id,
            createdAt: this.idService.parse(file.id).date.toISOString(),
            name: file.name,
            type: file.type,
            md5: file.md5,
            size: file.size,
            isSensitive: file.isSensitive,
            blurhash: file.blurhash,
            properties: opts.self ? file.properties : this.getPublicProperties(file),
            url: opts.self ? file.url : this.getPublicUrl(file),
            thumbnailUrl: this.getThumbnailUrl(file),
            comment: file.comment,
            folderId: file.folderId,
            folder: opts.detail && file.folderId ? hint?.packedFolder ?? this.driveFolderEntityService.pack(file.folderId, {
                detail: true
            }) : null,
            userId: file.userId,
            user: opts.withUser && file.userId ? hint?.packedUser ?? this.userEntityService.pack(file.userId) : null
        });
    }
    async packMany(files, options) {
        // -- ユーザ情報の事前取得 --
        let userMap = null;
        if (options?.withUser) {
            const users = files.map(({ user, userId })=>user ?? userId).filter((x)=>x != null);
            const uniqueUsers = uniqueByKey(users, (user)=>typeof user === 'string' ? user : user.id);
            const packedUsers = await this.userEntityService.packMany(uniqueUsers);
            userMap = new Map(packedUsers.map((user)=>[
                    user.id,
                    user
                ]));
        }
        // -- フォルダ情報の事前取得 --
        let folderMap = null;
        if (options?.detail) {
            const folders = files.map(({ folder, folderId })=>folder ?? folderId).filter((x)=>x != null);
            const uniqueFolders = uniqueByKey(folders, (folder)=>typeof folder === 'string' ? folder : folder.id);
            const packedFolders = await this.driveFolderEntityService.packMany(uniqueFolders, {
                detail: true
            });
            folderMap = new Map(packedFolders.map((folder)=>[
                    folder.id,
                    folder
                ]));
        }
        const items = await Promise.all(files.map((f)=>this.packNullable(f, options, {
                packedUser: f.userId ? userMap?.get(f.userId) : undefined,
                packedFolder: f.folderId ? folderMap?.get(f.folderId) : undefined
            })));
        return items.filter((x)=>x != null);
    }
    async packManyByIdsMap(fileIds, options) {
        if (fileIds.length === 0) return new Map();
        const files = await this.driveFilesRepository.findBy({
            id: In(fileIds)
        });
        const packedFiles = await this.packMany(files, options);
        const map = new Map(packedFiles.map((f)=>[
                f.id,
                f
            ]));
        for (const id of fileIds){
            if (!map.has(id)) map.set(id, null);
        }
        return map;
    }
    async packManyByIds(fileIds, options) {
        if (fileIds.length === 0) return [];
        const filesMap = await this.packManyByIdsMap(fileIds, options);
        return fileIds.map((id)=>filesMap.get(id)).filter((x)=>x != null);
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        String
    ]),
    _ts_metadata("design:returntype", Boolean)
], DriveFileEntityService.prototype, "validateFileName", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiDriveFile === "undefined" ? Object : MiDriveFile
    ]),
    _ts_metadata("design:returntype", Object)
], DriveFileEntityService.prototype, "getPublicProperties", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        String,
        String
    ]),
    _ts_metadata("design:returntype", String)
], DriveFileEntityService.prototype, "getProxiedUrl", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiDriveFile === "undefined" ? Object : MiDriveFile
    ]),
    _ts_metadata("design:returntype", Object)
], DriveFileEntityService.prototype, "getThumbnailUrl", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiDriveFile === "undefined" ? Object : MiDriveFile,
        String
    ]),
    _ts_metadata("design:returntype", String)
], DriveFileEntityService.prototype, "getPublicUrl", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], DriveFileEntityService.prototype, "calcDriveUsageOf", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        String
    ]),
    _ts_metadata("design:returntype", Promise)
], DriveFileEntityService.prototype, "calcDriveUsageOfHost", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", []),
    _ts_metadata("design:returntype", Promise)
], DriveFileEntityService.prototype, "calcDriveUsageOfLocal", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", []),
    _ts_metadata("design:returntype", Promise)
], DriveFileEntityService.prototype, "calcDriveUsageOfRemote", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        typeof PackOptions === "undefined" ? Object : PackOptions
    ]),
    _ts_metadata("design:returntype", Promise)
], DriveFileEntityService.prototype, "pack", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        typeof PackOptions === "undefined" ? Object : PackOptions,
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], DriveFileEntityService.prototype, "packNullable", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Array,
        typeof PackOptions === "undefined" ? Object : PackOptions
    ]),
    _ts_metadata("design:returntype", Promise)
], DriveFileEntityService.prototype, "packMany", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Array,
        typeof PackOptions === "undefined" ? Object : PackOptions
    ]),
    _ts_metadata("design:returntype", Promise)
], DriveFileEntityService.prototype, "packManyByIdsMap", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Array,
        typeof PackOptions === "undefined" ? Object : PackOptions
    ]),
    _ts_metadata("design:returntype", Promise)
], DriveFileEntityService.prototype, "packManyByIds", null);
DriveFileEntityService = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.config)),
    _ts_param(1, Inject(DI.meta)),
    _ts_param(2, Inject(DI.driveFilesRepository)),
    _ts_param(3, Inject(forwardRef(()=>UserEntityService))),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof Config === "undefined" ? Object : Config,
        typeof MiMeta === "undefined" ? Object : MiMeta,
        typeof DriveFilesRepository === "undefined" ? Object : DriveFilesRepository,
        typeof UserEntityService === "undefined" ? Object : UserEntityService,
        typeof UtilityService === "undefined" ? Object : UtilityService,
        typeof DriveFolderEntityService === "undefined" ? Object : DriveFolderEntityService,
        typeof VideoProcessingService === "undefined" ? Object : VideoProcessingService,
        typeof IdService === "undefined" ? Object : IdService
    ])
], DriveFileEntityService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uL3NyYy9jb3JlL2VudGl0aWVzL0RyaXZlRmlsZUVudGl0eVNlcnZpY2UudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IGZvcndhcmRSZWYsIEluamVjdCwgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB7IEluIH0gZnJvbSAndHlwZW9ybSc7XG5pbXBvcnQgeyBESSB9IGZyb20gJ0AvZGktc3ltYm9scy5qcyc7XG5pbXBvcnQgdHlwZSB7IERyaXZlRmlsZXNSZXBvc2l0b3J5LCBNaU1ldGEgfSBmcm9tICdAL21vZGVscy9fLmpzJztcbmltcG9ydCB0eXBlIHsgQ29uZmlnIH0gZnJvbSAnQC9jb25maWcuanMnO1xuaW1wb3J0IHR5cGUgeyBQYWNrZWQgfSBmcm9tICdAL21pc2MvanNvbi1zY2hlbWEuanMnO1xuaW1wb3J0IHsgYXdhaXRBbGwgfSBmcm9tICdAL21pc2MvcHJlbHVkZS9hd2FpdC1hbGwuanMnO1xuaW1wb3J0IHR5cGUgeyBNaVVzZXIgfSBmcm9tICdAL21vZGVscy9Vc2VyLmpzJztcbmltcG9ydCB0eXBlIHsgTWlEcml2ZUZpbGUgfSBmcm9tICdAL21vZGVscy9Ecml2ZUZpbGUuanMnO1xuaW1wb3J0IHsgYXBwZW5kUXVlcnksIHF1ZXJ5IH0gZnJvbSAnQC9taXNjL3ByZWx1ZGUvdXJsLmpzJztcbmltcG9ydCB7IGRlZXBDbG9uZSB9IGZyb20gJ0AvbWlzYy9jbG9uZS5qcyc7XG5pbXBvcnQgeyBiaW5kVGhpcyB9IGZyb20gJ0AvZGVjb3JhdG9ycy5qcyc7XG5pbXBvcnQgeyBpc01pbWVJbWFnZSB9IGZyb20gJ0AvbWlzYy9pcy1taW1lLWltYWdlLmpzJztcbmltcG9ydCB7IElkU2VydmljZSB9IGZyb20gJ0AvY29yZS9JZFNlcnZpY2UuanMnO1xuaW1wb3J0IHsgdW5pcXVlQnlLZXkgfSBmcm9tICdAL21pc2MvdW5pcXVlLWJ5LWtleS5qcyc7XG5pbXBvcnQgeyBVdGlsaXR5U2VydmljZSB9IGZyb20gJy4uL1V0aWxpdHlTZXJ2aWNlLmpzJztcbmltcG9ydCB7IFZpZGVvUHJvY2Vzc2luZ1NlcnZpY2UgfSBmcm9tICcuLi9WaWRlb1Byb2Nlc3NpbmdTZXJ2aWNlLmpzJztcbmltcG9ydCB7IFVzZXJFbnRpdHlTZXJ2aWNlIH0gZnJvbSAnLi9Vc2VyRW50aXR5U2VydmljZS5qcyc7XG5pbXBvcnQgeyBEcml2ZUZvbGRlckVudGl0eVNlcnZpY2UgfSBmcm9tICcuL0RyaXZlRm9sZGVyRW50aXR5U2VydmljZS5qcyc7XG5cbnR5cGUgUGFja09wdGlvbnMgPSB7XG5cdGRldGFpbD86IGJvb2xlYW4sXG5cdHNlbGY/OiBib29sZWFuLFxuXHR3aXRoVXNlcj86IGJvb2xlYW4sXG59O1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgY2xhc3MgRHJpdmVGaWxlRW50aXR5U2VydmljZSB7XG5cdGNvbnN0cnVjdG9yKFxuXHRcdEBJbmplY3QoREkuY29uZmlnKVxuXHRcdHByaXZhdGUgY29uZmlnOiBDb25maWcsXG5cblx0XHRASW5qZWN0KERJLm1ldGEpXG5cdFx0cHJpdmF0ZSBtZXRhOiBNaU1ldGEsXG5cblx0XHRASW5qZWN0KERJLmRyaXZlRmlsZXNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgZHJpdmVGaWxlc1JlcG9zaXRvcnk6IERyaXZlRmlsZXNSZXBvc2l0b3J5LFxuXG5cdFx0Ly8g5b6q55Kw5Y+C54Wn44Gu44Gf44KBIC8gZm9yIGNpcmN1bGFyIGRlcGVuZGVuY3lcblx0XHRASW5qZWN0KGZvcndhcmRSZWYoKCkgPT4gVXNlckVudGl0eVNlcnZpY2UpKVxuXHRcdHByaXZhdGUgdXNlckVudGl0eVNlcnZpY2U6IFVzZXJFbnRpdHlTZXJ2aWNlLFxuXG5cdFx0cHJpdmF0ZSB1dGlsaXR5U2VydmljZTogVXRpbGl0eVNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBkcml2ZUZvbGRlckVudGl0eVNlcnZpY2U6IERyaXZlRm9sZGVyRW50aXR5U2VydmljZSxcblx0XHRwcml2YXRlIHZpZGVvUHJvY2Vzc2luZ1NlcnZpY2U6IFZpZGVvUHJvY2Vzc2luZ1NlcnZpY2UsXG5cdFx0cHJpdmF0ZSBpZFNlcnZpY2U6IElkU2VydmljZSxcblx0KSB7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIHZhbGlkYXRlRmlsZU5hbWUobmFtZTogc3RyaW5nKTogYm9vbGVhbiB7XG5cdFx0cmV0dXJuIChcblx0XHRcdChuYW1lLnRyaW0oKS5sZW5ndGggPiAwKSAmJlxuXHRcdFx0KG5hbWUubGVuZ3RoIDw9IDIwMCkgJiZcblx0XHRcdChuYW1lLmluZGV4T2YoJ1xcXFwnKSA9PT0gLTEpICYmXG5cdFx0XHQobmFtZS5pbmRleE9mKCcvJykgPT09IC0xKSAmJlxuXHRcdFx0KG5hbWUuaW5kZXhPZignLi4nKSA9PT0gLTEpXG5cdFx0KTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgZ2V0UHVibGljUHJvcGVydGllcyhmaWxlOiBNaURyaXZlRmlsZSk6IE1pRHJpdmVGaWxlWydwcm9wZXJ0aWVzJ10ge1xuXHRcdGlmIChmaWxlLnByb3BlcnRpZXMub3JpZW50YXRpb24gIT0gbnVsbCkge1xuXHRcdFx0Y29uc3QgcHJvcGVydGllcyA9IGRlZXBDbG9uZShmaWxlLnByb3BlcnRpZXMpO1xuXHRcdFx0aWYgKGZpbGUucHJvcGVydGllcy5vcmllbnRhdGlvbiA+PSA1KSB7XG5cdFx0XHRcdFtwcm9wZXJ0aWVzLndpZHRoLCBwcm9wZXJ0aWVzLmhlaWdodF0gPSBbcHJvcGVydGllcy5oZWlnaHQsIHByb3BlcnRpZXMud2lkdGhdO1xuXHRcdFx0fVxuXHRcdFx0cHJvcGVydGllcy5vcmllbnRhdGlvbiA9IHVuZGVmaW5lZDtcblx0XHRcdHJldHVybiBwcm9wZXJ0aWVzO1xuXHRcdH1cblxuXHRcdHJldHVybiBmaWxlLnByb3BlcnRpZXM7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHJpdmF0ZSBnZXRQcm94aWVkVXJsKHVybDogc3RyaW5nLCBtb2RlPzogJ3N0YXRpYycgfCAnYXZhdGFyJyk6IHN0cmluZyB7XG5cdFx0cmV0dXJuIGFwcGVuZFF1ZXJ5KFxuXHRcdFx0YCR7dGhpcy5jb25maWcubWVkaWFQcm94eX0vJHttb2RlID8/ICdpbWFnZSd9LndlYnBgLFxuXHRcdFx0cXVlcnkoe1xuXHRcdFx0XHR1cmwsXG5cdFx0XHRcdC4uLihtb2RlID8geyBbbW9kZV06ICcxJyB9IDoge30pLFxuXHRcdFx0fSksXG5cdFx0KTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgZ2V0VGh1bWJuYWlsVXJsKGZpbGU6IE1pRHJpdmVGaWxlKTogc3RyaW5nIHwgbnVsbCB7XG5cdFx0aWYgKGZpbGUudHlwZS5zdGFydHNXaXRoKCd2aWRlbycpKSB7XG5cdFx0XHRpZiAoZmlsZS50aHVtYm5haWxVcmwpIHJldHVybiBmaWxlLnRodW1ibmFpbFVybDtcblxuXHRcdFx0cmV0dXJuIHRoaXMudmlkZW9Qcm9jZXNzaW5nU2VydmljZS5nZXRFeHRlcm5hbFZpZGVvVGh1bWJuYWlsVXJsKGZpbGUud2VicHVibGljVXJsID8/IGZpbGUudXJsKTtcblx0XHR9IGVsc2UgaWYgKGZpbGUudXJpICE9IG51bGwgJiYgZmlsZS51c2VySG9zdCAhPSBudWxsICYmIHRoaXMuY29uZmlnLmV4dGVybmFsTWVkaWFQcm94eUVuYWJsZWQpIHtcblx0XHRcdC8vIOWLleeUu+OBp+OBr+OBquOBj+ODquODouODvOODiOOBi+OBpOODoeODh+OCo+OCouODl+ODreOCreOCt1xuXHRcdFx0cmV0dXJuIHRoaXMuZ2V0UHJveGllZFVybChmaWxlLnVyaSwgJ3N0YXRpYycpO1xuXHRcdH1cblxuXHRcdGlmIChmaWxlLnVyaSAhPSBudWxsICYmIGZpbGUuaXNMaW5rICYmIHRoaXMubWV0YS5wcm94eVJlbW90ZUZpbGVzKSB7XG5cdFx0XHQvLyDjg6rjg6Ljg7zjg4jjgYvjgaTmnJ/pmZDliIfjgozjga/jg63jg7zjgqvjg6vjg5fjg63jgq3jgrfjgpLoqabjgb/jgotcblx0XHRcdC8vIOW+k+adpeOBry9maWxlcy8ke3RodW1ibmFpbEFjY2Vzc0tleX3jgavjgqLjgq/jgrvjgrnjgZfjgabjgYTjgZ/jgYzjgIFcblx0XHRcdC8vIC9maWxlc+OBr+ODoeODh+OCo+OCouODl+ODreOCreOCt+OBq+ODquODgOOCpOODrOOCr+ODiOOBmeOCi+OCiOOBhuOBq+OBl+OBn+OBn+OCgeebtOaOpeODoeODh+OCo+OCouODl+ODreOCreOCt+OCkuaMh+WumuOBmeOCi1xuXHRcdFx0cmV0dXJuIHRoaXMuZ2V0UHJveGllZFVybChmaWxlLnVyaSwgJ3N0YXRpYycpO1xuXHRcdH1cblxuXHRcdGNvbnN0IHVybCA9IGZpbGUud2VicHVibGljVXJsID8/IGZpbGUudXJsO1xuXG5cdFx0cmV0dXJuIGZpbGUudGh1bWJuYWlsVXJsID8/IChpc01pbWVJbWFnZShmaWxlLnR5cGUsICdzaGFycC1jb252ZXJ0aWJsZS1pbWFnZScpID8gdXJsIDogbnVsbCk7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGdldFB1YmxpY1VybChmaWxlOiBNaURyaXZlRmlsZSwgbW9kZT86ICdhdmF0YXInKTogc3RyaW5nIHsgLy8gc3RhdGljID0gdGh1bWJuYWlsXG5cdFx0Ly8g44Oq44Oi44O844OI44GL44Gk44Oh44OH44Kj44Ki44OX44Ot44Kt44K3XG5cdFx0aWYgKGZpbGUudXJpICE9IG51bGwgJiYgZmlsZS51c2VySG9zdCAhPSBudWxsICYmIHRoaXMuY29uZmlnLmV4dGVybmFsTWVkaWFQcm94eUVuYWJsZWQpIHtcblx0XHRcdHJldHVybiB0aGlzLmdldFByb3hpZWRVcmwoZmlsZS51cmksIG1vZGUpO1xuXHRcdH1cblxuXHRcdC8vIOODquODouODvOODiOOBi+OBpOacn+mZkOWIh+OCjOOBr+ODreODvOOCq+ODq+ODl+ODreOCreOCt+OCkuippuOBv+OCi1xuXHRcdGlmIChmaWxlLnVyaSAhPSBudWxsICYmIGZpbGUuaXNMaW5rICYmIHRoaXMubWV0YS5wcm94eVJlbW90ZUZpbGVzKSB7XG5cdFx0XHRjb25zdCBrZXkgPSBmaWxlLndlYnB1YmxpY0FjY2Vzc0tleTtcblxuXHRcdFx0aWYgKGtleSAmJiAha2V5Lm1hdGNoKCcvJykpIHtcdC8vIOWPpOOBhOOCguOBruOBr+OBk+OBk+OBq+OCquODluOCuOOCp+OCr+ODiOOCueODiOODrOODvOOCuOOCreODvOOBjOWFpeOBo+OBpuOCi+OBruOBp+mZpOWkllxuXHRcdFx0XHRjb25zdCB1cmwgPSBgJHt0aGlzLmNvbmZpZy51cmx9L2ZpbGVzLyR7a2V5fWA7XG5cdFx0XHRcdGlmIChtb2RlID09PSAnYXZhdGFyJykgcmV0dXJuIHRoaXMuZ2V0UHJveGllZFVybChmaWxlLnVyaSwgJ2F2YXRhcicpO1xuXHRcdFx0XHRyZXR1cm4gdXJsO1xuXHRcdFx0fVxuXHRcdH1cblxuXHRcdGNvbnN0IHVybCA9IGZpbGUud2VicHVibGljVXJsID8/IGZpbGUudXJsO1xuXG5cdFx0aWYgKG1vZGUgPT09ICdhdmF0YXInKSB7XG5cdFx0XHRyZXR1cm4gdGhpcy5nZXRQcm94aWVkVXJsKHVybCwgJ2F2YXRhcicpO1xuXHRcdH1cblx0XHRyZXR1cm4gdXJsO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyBjYWxjRHJpdmVVc2FnZU9mKHVzZXI6IE1pVXNlclsnaWQnXSB8IHsgaWQ6IE1pVXNlclsnaWQnXSB9KTogUHJvbWlzZTxudW1iZXI+IHtcblx0XHRjb25zdCBpZCA9IHR5cGVvZiB1c2VyID09PSAnb2JqZWN0JyA/IHVzZXIuaWQgOiB1c2VyO1xuXG5cdFx0Y29uc3QgeyBzdW0gfSA9IGF3YWl0IHRoaXMuZHJpdmVGaWxlc1JlcG9zaXRvcnlcblx0XHRcdC5jcmVhdGVRdWVyeUJ1aWxkZXIoJ2ZpbGUnKVxuXHRcdFx0LndoZXJlKCdmaWxlLnVzZXJJZCA9IDppZCcsIHsgaWQ6IGlkIH0pXG5cdFx0XHQuYW5kV2hlcmUoJ2ZpbGUuaXNMaW5rID0gRkFMU0UnKVxuXHRcdFx0LnNlbGVjdCgnU1VNKGZpbGUuc2l6ZSknLCAnc3VtJylcblx0XHRcdC5nZXRSYXdPbmUoKTtcblxuXHRcdHJldHVybiBwYXJzZUludChzdW0sIDEwKSB8fCAwO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyBjYWxjRHJpdmVVc2FnZU9mSG9zdChob3N0OiBzdHJpbmcpOiBQcm9taXNlPG51bWJlcj4ge1xuXHRcdGNvbnN0IHsgc3VtIH0gPSBhd2FpdCB0aGlzLmRyaXZlRmlsZXNSZXBvc2l0b3J5XG5cdFx0XHQuY3JlYXRlUXVlcnlCdWlsZGVyKCdmaWxlJylcblx0XHRcdC53aGVyZSgnZmlsZS51c2VySG9zdCA9IDpob3N0JywgeyBob3N0OiB0aGlzLnV0aWxpdHlTZXJ2aWNlLnRvUHVueShob3N0KSB9KVxuXHRcdFx0LmFuZFdoZXJlKCdmaWxlLmlzTGluayA9IEZBTFNFJylcblx0XHRcdC5zZWxlY3QoJ1NVTShmaWxlLnNpemUpJywgJ3N1bScpXG5cdFx0XHQuZ2V0UmF3T25lKCk7XG5cblx0XHRyZXR1cm4gcGFyc2VJbnQoc3VtLCAxMCkgfHwgMDtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgY2FsY0RyaXZlVXNhZ2VPZkxvY2FsKCk6IFByb21pc2U8bnVtYmVyPiB7XG5cdFx0Y29uc3QgeyBzdW0gfSA9IGF3YWl0IHRoaXMuZHJpdmVGaWxlc1JlcG9zaXRvcnlcblx0XHRcdC5jcmVhdGVRdWVyeUJ1aWxkZXIoJ2ZpbGUnKVxuXHRcdFx0LndoZXJlKCdmaWxlLnVzZXJIb3N0IElTIE5VTEwnKVxuXHRcdFx0LmFuZFdoZXJlKCdmaWxlLmlzTGluayA9IEZBTFNFJylcblx0XHRcdC5zZWxlY3QoJ1NVTShmaWxlLnNpemUpJywgJ3N1bScpXG5cdFx0XHQuZ2V0UmF3T25lKCk7XG5cblx0XHRyZXR1cm4gcGFyc2VJbnQoc3VtLCAxMCkgfHwgMDtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgY2FsY0RyaXZlVXNhZ2VPZlJlbW90ZSgpOiBQcm9taXNlPG51bWJlcj4ge1xuXHRcdGNvbnN0IHsgc3VtIH0gPSBhd2FpdCB0aGlzLmRyaXZlRmlsZXNSZXBvc2l0b3J5XG5cdFx0XHQuY3JlYXRlUXVlcnlCdWlsZGVyKCdmaWxlJylcblx0XHRcdC53aGVyZSgnZmlsZS51c2VySG9zdCBJUyBOT1QgTlVMTCcpXG5cdFx0XHQuYW5kV2hlcmUoJ2ZpbGUuaXNMaW5rID0gRkFMU0UnKVxuXHRcdFx0LnNlbGVjdCgnU1VNKGZpbGUuc2l6ZSknLCAnc3VtJylcblx0XHRcdC5nZXRSYXdPbmUoKTtcblxuXHRcdHJldHVybiBwYXJzZUludChzdW0sIDEwKSB8fCAwO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyBwYWNrKFxuXHRcdHNyYzogTWlEcml2ZUZpbGVbJ2lkJ10gfCBNaURyaXZlRmlsZSxcblx0XHRvcHRpb25zPzogUGFja09wdGlvbnMsXG5cdCk6IFByb21pc2U8UGFja2VkPCdEcml2ZUZpbGUnPj4ge1xuXHRcdGNvbnN0IG9wdHMgPSBPYmplY3QuYXNzaWduKHtcblx0XHRcdGRldGFpbDogZmFsc2UsXG5cdFx0XHRzZWxmOiBmYWxzZSxcblx0XHR9LCBvcHRpb25zKTtcblxuXHRcdGNvbnN0IGZpbGUgPSB0eXBlb2Ygc3JjID09PSAnb2JqZWN0JyA/IHNyYyA6IGF3YWl0IHRoaXMuZHJpdmVGaWxlc1JlcG9zaXRvcnkuZmluZE9uZUJ5T3JGYWlsKHsgaWQ6IHNyYyB9KTtcblxuXHRcdHJldHVybiBhd2FpdCBhd2FpdEFsbDxQYWNrZWQ8J0RyaXZlRmlsZSc+Pih7XG5cdFx0XHRpZDogZmlsZS5pZCxcblx0XHRcdGNyZWF0ZWRBdDogdGhpcy5pZFNlcnZpY2UucGFyc2UoZmlsZS5pZCkuZGF0ZS50b0lTT1N0cmluZygpLFxuXHRcdFx0bmFtZTogZmlsZS5uYW1lLFxuXHRcdFx0dHlwZTogZmlsZS50eXBlLFxuXHRcdFx0bWQ1OiBmaWxlLm1kNSxcblx0XHRcdHNpemU6IGZpbGUuc2l6ZSxcblx0XHRcdGlzU2Vuc2l0aXZlOiBmaWxlLmlzU2Vuc2l0aXZlLFxuXHRcdFx0Ymx1cmhhc2g6IGZpbGUuYmx1cmhhc2gsXG5cdFx0XHRwcm9wZXJ0aWVzOiBvcHRzLnNlbGYgPyBmaWxlLnByb3BlcnRpZXMgOiB0aGlzLmdldFB1YmxpY1Byb3BlcnRpZXMoZmlsZSksXG5cdFx0XHR1cmw6IG9wdHMuc2VsZiA/IGZpbGUudXJsIDogdGhpcy5nZXRQdWJsaWNVcmwoZmlsZSksXG5cdFx0XHR0aHVtYm5haWxVcmw6IHRoaXMuZ2V0VGh1bWJuYWlsVXJsKGZpbGUpLFxuXHRcdFx0Y29tbWVudDogZmlsZS5jb21tZW50LFxuXHRcdFx0Zm9sZGVySWQ6IGZpbGUuZm9sZGVySWQsXG5cdFx0XHRmb2xkZXI6IG9wdHMuZGV0YWlsICYmIGZpbGUuZm9sZGVySWQgPyB0aGlzLmRyaXZlRm9sZGVyRW50aXR5U2VydmljZS5wYWNrKGZpbGUuZm9sZGVySWQsIHtcblx0XHRcdFx0ZGV0YWlsOiB0cnVlLFxuXHRcdFx0fSkgOiBudWxsLFxuXHRcdFx0dXNlcklkOiBvcHRzLndpdGhVc2VyID8gZmlsZS51c2VySWQgOiBudWxsLFxuXHRcdFx0dXNlcjogKG9wdHMud2l0aFVzZXIgJiYgZmlsZS51c2VySWQpID8gdGhpcy51c2VyRW50aXR5U2VydmljZS5wYWNrKGZpbGUudXNlcklkKSA6IG51bGwsXG5cdFx0fSk7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIHBhY2tOdWxsYWJsZShcblx0XHRzcmM6IE1pRHJpdmVGaWxlWydpZCddIHwgTWlEcml2ZUZpbGUsXG5cdFx0b3B0aW9ucz86IFBhY2tPcHRpb25zLFxuXHRcdGhpbnQ/OiB7XG5cdFx0XHRwYWNrZWRVc2VyPzogUGFja2VkPCdVc2VyTGl0ZSc+XG5cdFx0XHRwYWNrZWRGb2xkZXI/OiBQYWNrZWQ8J0RyaXZlRm9sZGVyJz5cblx0XHR9LFxuXHQpOiBQcm9taXNlPFBhY2tlZDwnRHJpdmVGaWxlJz4gfCBudWxsPiB7XG5cdFx0Y29uc3Qgb3B0cyA9IE9iamVjdC5hc3NpZ24oe1xuXHRcdFx0ZGV0YWlsOiBmYWxzZSxcblx0XHRcdHNlbGY6IGZhbHNlLFxuXHRcdH0sIG9wdGlvbnMpO1xuXG5cdFx0Y29uc3QgZmlsZSA9IHR5cGVvZiBzcmMgPT09ICdvYmplY3QnID8gc3JjIDogYXdhaXQgdGhpcy5kcml2ZUZpbGVzUmVwb3NpdG9yeS5maW5kT25lQnkoeyBpZDogc3JjIH0pO1xuXHRcdGlmIChmaWxlID09IG51bGwpIHJldHVybiBudWxsO1xuXG5cdFx0cmV0dXJuIGF3YWl0IGF3YWl0QWxsPFBhY2tlZDwnRHJpdmVGaWxlJz4+KHtcblx0XHRcdGlkOiBmaWxlLmlkLFxuXHRcdFx0Y3JlYXRlZEF0OiB0aGlzLmlkU2VydmljZS5wYXJzZShmaWxlLmlkKS5kYXRlLnRvSVNPU3RyaW5nKCksXG5cdFx0XHRuYW1lOiBmaWxlLm5hbWUsXG5cdFx0XHR0eXBlOiBmaWxlLnR5cGUsXG5cdFx0XHRtZDU6IGZpbGUubWQ1LFxuXHRcdFx0c2l6ZTogZmlsZS5zaXplLFxuXHRcdFx0aXNTZW5zaXRpdmU6IGZpbGUuaXNTZW5zaXRpdmUsXG5cdFx0XHRibHVyaGFzaDogZmlsZS5ibHVyaGFzaCxcblx0XHRcdHByb3BlcnRpZXM6IG9wdHMuc2VsZiA/IGZpbGUucHJvcGVydGllcyA6IHRoaXMuZ2V0UHVibGljUHJvcGVydGllcyhmaWxlKSxcblx0XHRcdHVybDogb3B0cy5zZWxmID8gZmlsZS51cmwgOiB0aGlzLmdldFB1YmxpY1VybChmaWxlKSxcblx0XHRcdHRodW1ibmFpbFVybDogdGhpcy5nZXRUaHVtYm5haWxVcmwoZmlsZSksXG5cdFx0XHRjb21tZW50OiBmaWxlLmNvbW1lbnQsXG5cdFx0XHRmb2xkZXJJZDogZmlsZS5mb2xkZXJJZCxcblx0XHRcdGZvbGRlcjogb3B0cy5kZXRhaWwgJiYgZmlsZS5mb2xkZXJJZCA/IChoaW50Py5wYWNrZWRGb2xkZXIgPz8gdGhpcy5kcml2ZUZvbGRlckVudGl0eVNlcnZpY2UucGFjayhmaWxlLmZvbGRlcklkLCB7XG5cdFx0XHRcdGRldGFpbDogdHJ1ZSxcblx0XHRcdH0pKSA6IG51bGwsXG5cdFx0XHR1c2VySWQ6IGZpbGUudXNlcklkLFxuXHRcdFx0dXNlcjogKG9wdHMud2l0aFVzZXIgJiYgZmlsZS51c2VySWQpID8gaGludD8ucGFja2VkVXNlciA/PyB0aGlzLnVzZXJFbnRpdHlTZXJ2aWNlLnBhY2soZmlsZS51c2VySWQpIDogbnVsbCxcblx0XHR9KTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgcGFja01hbnkoXG5cdFx0ZmlsZXM6IE1pRHJpdmVGaWxlW10sXG5cdFx0b3B0aW9ucz86IFBhY2tPcHRpb25zLFxuXHQpOiBQcm9taXNlPFBhY2tlZDwnRHJpdmVGaWxlJz5bXT4ge1xuXHRcdC8vIC0tIOODpuODvOOCtuaDheWgseOBruS6i+WJjeWPluW+lyAtLVxuXG5cdFx0bGV0IHVzZXJNYXA6IE1hcDxzdHJpbmcsIFBhY2tlZDwnVXNlckxpdGUnPj4gfCBudWxsID0gbnVsbDtcblx0XHRpZiAob3B0aW9ucz8ud2l0aFVzZXIpIHtcblx0XHRcdGNvbnN0IHVzZXJzID0gZmlsZXNcblx0XHRcdFx0Lm1hcCgoeyB1c2VyLCB1c2VySWQgfSkgPT4gdXNlciA/PyB1c2VySWQpXG5cdFx0XHRcdC5maWx0ZXIoeCA9PiB4ICE9IG51bGwpO1xuXG5cdFx0XHRjb25zdCB1bmlxdWVVc2VycyA9IHVuaXF1ZUJ5S2V5KHVzZXJzLCAodXNlcikgPT4gdHlwZW9mIHVzZXIgPT09ICdzdHJpbmcnID8gdXNlciA6IHVzZXIuaWQpO1xuXHRcdFx0Y29uc3QgcGFja2VkVXNlcnMgPSBhd2FpdCB0aGlzLnVzZXJFbnRpdHlTZXJ2aWNlLnBhY2tNYW55KHVuaXF1ZVVzZXJzKTtcblx0XHRcdHVzZXJNYXAgPSBuZXcgTWFwKHBhY2tlZFVzZXJzLm1hcCh1c2VyID0+IFt1c2VyLmlkLCB1c2VyXSkpO1xuXHRcdH1cblxuXHRcdC8vIC0tIOODleOCqeODq+ODgOaDheWgseOBruS6i+WJjeWPluW+lyAtLVxuXG5cdFx0bGV0IGZvbGRlck1hcDogTWFwPHN0cmluZywgUGFja2VkPCdEcml2ZUZvbGRlcic+PiB8IG51bGwgPSBudWxsO1xuXHRcdGlmIChvcHRpb25zPy5kZXRhaWwpIHtcblx0XHRcdGNvbnN0IGZvbGRlcnMgPSBmaWxlc1xuXHRcdFx0XHQubWFwKCh7IGZvbGRlciwgZm9sZGVySWQgfSkgPT4gZm9sZGVyID8/IGZvbGRlcklkKVxuXHRcdFx0XHQuZmlsdGVyKHggPT4geCAhPSBudWxsKTtcblxuXHRcdFx0Y29uc3QgdW5pcXVlRm9sZGVycyA9IHVuaXF1ZUJ5S2V5KGZvbGRlcnMsIChmb2xkZXIpID0+IHR5cGVvZiBmb2xkZXIgPT09ICdzdHJpbmcnID8gZm9sZGVyIDogZm9sZGVyLmlkKTtcblx0XHRcdGNvbnN0IHBhY2tlZEZvbGRlcnMgPSBhd2FpdCB0aGlzLmRyaXZlRm9sZGVyRW50aXR5U2VydmljZS5wYWNrTWFueSh1bmlxdWVGb2xkZXJzLCB7IGRldGFpbDogdHJ1ZSB9KTtcblx0XHRcdGZvbGRlck1hcCA9IG5ldyBNYXAocGFja2VkRm9sZGVycy5tYXAoZm9sZGVyID0+IFtmb2xkZXIuaWQsIGZvbGRlcl0pKTtcblx0XHR9XG5cblx0XHRjb25zdCBpdGVtcyA9IGF3YWl0IFByb21pc2UuYWxsKGZpbGVzLm1hcChmID0+IHRoaXMucGFja051bGxhYmxlKFxuXHRcdFx0Zixcblx0XHRcdG9wdGlvbnMsXG5cdFx0XHR7XG5cdFx0XHRcdHBhY2tlZFVzZXI6IGYudXNlcklkID8gdXNlck1hcD8uZ2V0KGYudXNlcklkKSA6IHVuZGVmaW5lZCxcblx0XHRcdFx0cGFja2VkRm9sZGVyOiBmLmZvbGRlcklkID8gZm9sZGVyTWFwPy5nZXQoZi5mb2xkZXJJZCkgOiB1bmRlZmluZWQsXG5cdFx0XHR9LFxuXHRcdCkpKTtcblxuXHRcdHJldHVybiBpdGVtcy5maWx0ZXIoeCA9PiB4ICE9IG51bGwpO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyBwYWNrTWFueUJ5SWRzTWFwKFxuXHRcdGZpbGVJZHM6IE1pRHJpdmVGaWxlWydpZCddW10sXG5cdFx0b3B0aW9ucz86IFBhY2tPcHRpb25zLFxuXHQpOiBQcm9taXNlPE1hcDxQYWNrZWQ8J0RyaXZlRmlsZSc+WydpZCddLCBQYWNrZWQ8J0RyaXZlRmlsZSc+IHwgbnVsbD4+IHtcblx0XHRpZiAoZmlsZUlkcy5sZW5ndGggPT09IDApIHJldHVybiBuZXcgTWFwKCk7XG5cdFx0Y29uc3QgZmlsZXMgPSBhd2FpdCB0aGlzLmRyaXZlRmlsZXNSZXBvc2l0b3J5LmZpbmRCeSh7IGlkOiBJbihmaWxlSWRzKSB9KTtcblx0XHRjb25zdCBwYWNrZWRGaWxlcyA9IGF3YWl0IHRoaXMucGFja01hbnkoZmlsZXMsIG9wdGlvbnMpO1xuXHRcdGNvbnN0IG1hcCA9IG5ldyBNYXA8UGFja2VkPCdEcml2ZUZpbGUnPlsnaWQnXSwgUGFja2VkPCdEcml2ZUZpbGUnPiB8IG51bGw+KHBhY2tlZEZpbGVzLm1hcChmID0+IFtmLmlkLCBmXSkpO1xuXHRcdGZvciAoY29uc3QgaWQgb2YgZmlsZUlkcykge1xuXHRcdFx0aWYgKCFtYXAuaGFzKGlkKSkgbWFwLnNldChpZCwgbnVsbCk7XG5cdFx0fVxuXHRcdHJldHVybiBtYXA7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIHBhY2tNYW55QnlJZHMoXG5cdFx0ZmlsZUlkczogTWlEcml2ZUZpbGVbJ2lkJ11bXSxcblx0XHRvcHRpb25zPzogUGFja09wdGlvbnMsXG5cdCk6IFByb21pc2U8UGFja2VkPCdEcml2ZUZpbGUnPltdPiB7XG5cdFx0aWYgKGZpbGVJZHMubGVuZ3RoID09PSAwKSByZXR1cm4gW107XG5cdFx0Y29uc3QgZmlsZXNNYXAgPSBhd2FpdCB0aGlzLnBhY2tNYW55QnlJZHNNYXAoZmlsZUlkcywgb3B0aW9ucyk7XG5cdFx0cmV0dXJuIGZpbGVJZHMubWFwKGlkID0+IGZpbGVzTWFwLmdldChpZCkpLmZpbHRlcih4ID0+IHggIT0gbnVsbCk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJmb3J3YXJkUmVmIiwiSW5qZWN0IiwiSW5qZWN0YWJsZSIsIkluIiwiREkiLCJhd2FpdEFsbCIsImFwcGVuZFF1ZXJ5IiwicXVlcnkiLCJkZWVwQ2xvbmUiLCJiaW5kVGhpcyIsImlzTWltZUltYWdlIiwiSWRTZXJ2aWNlIiwidW5pcXVlQnlLZXkiLCJVdGlsaXR5U2VydmljZSIsIlZpZGVvUHJvY2Vzc2luZ1NlcnZpY2UiLCJVc2VyRW50aXR5U2VydmljZSIsIkRyaXZlRm9sZGVyRW50aXR5U2VydmljZSIsIkRyaXZlRmlsZUVudGl0eVNlcnZpY2UiLCJjb25maWciLCJtZXRhIiwiZHJpdmVGaWxlc1JlcG9zaXRvcnkiLCJ1c2VyRW50aXR5U2VydmljZSIsInV0aWxpdHlTZXJ2aWNlIiwiZHJpdmVGb2xkZXJFbnRpdHlTZXJ2aWNlIiwidmlkZW9Qcm9jZXNzaW5nU2VydmljZSIsImlkU2VydmljZSIsInZhbGlkYXRlRmlsZU5hbWUiLCJuYW1lIiwidHJpbSIsImxlbmd0aCIsImluZGV4T2YiLCJnZXRQdWJsaWNQcm9wZXJ0aWVzIiwiZmlsZSIsInByb3BlcnRpZXMiLCJvcmllbnRhdGlvbiIsIndpZHRoIiwiaGVpZ2h0IiwidW5kZWZpbmVkIiwiZ2V0UHJveGllZFVybCIsInVybCIsIm1vZGUiLCJtZWRpYVByb3h5IiwiZ2V0VGh1bWJuYWlsVXJsIiwidHlwZSIsInN0YXJ0c1dpdGgiLCJ0aHVtYm5haWxVcmwiLCJnZXRFeHRlcm5hbFZpZGVvVGh1bWJuYWlsVXJsIiwid2VicHVibGljVXJsIiwidXJpIiwidXNlckhvc3QiLCJleHRlcm5hbE1lZGlhUHJveHlFbmFibGVkIiwiaXNMaW5rIiwicHJveHlSZW1vdGVGaWxlcyIsImdldFB1YmxpY1VybCIsImtleSIsIndlYnB1YmxpY0FjY2Vzc0tleSIsIm1hdGNoIiwiY2FsY0RyaXZlVXNhZ2VPZiIsInVzZXIiLCJpZCIsInN1bSIsImNyZWF0ZVF1ZXJ5QnVpbGRlciIsIndoZXJlIiwiYW5kV2hlcmUiLCJzZWxlY3QiLCJnZXRSYXdPbmUiLCJwYXJzZUludCIsImNhbGNEcml2ZVVzYWdlT2ZIb3N0IiwiaG9zdCIsInRvUHVueSIsImNhbGNEcml2ZVVzYWdlT2ZMb2NhbCIsImNhbGNEcml2ZVVzYWdlT2ZSZW1vdGUiLCJwYWNrIiwic3JjIiwib3B0aW9ucyIsIm9wdHMiLCJPYmplY3QiLCJhc3NpZ24iLCJkZXRhaWwiLCJzZWxmIiwiZmluZE9uZUJ5T3JGYWlsIiwiY3JlYXRlZEF0IiwicGFyc2UiLCJkYXRlIiwidG9JU09TdHJpbmciLCJtZDUiLCJzaXplIiwiaXNTZW5zaXRpdmUiLCJibHVyaGFzaCIsImNvbW1lbnQiLCJmb2xkZXJJZCIsImZvbGRlciIsInVzZXJJZCIsIndpdGhVc2VyIiwicGFja051bGxhYmxlIiwiaGludCIsImZpbmRPbmVCeSIsInBhY2tlZEZvbGRlciIsInBhY2tlZFVzZXIiLCJwYWNrTWFueSIsImZpbGVzIiwidXNlck1hcCIsInVzZXJzIiwibWFwIiwiZmlsdGVyIiwieCIsInVuaXF1ZVVzZXJzIiwicGFja2VkVXNlcnMiLCJNYXAiLCJmb2xkZXJNYXAiLCJmb2xkZXJzIiwidW5pcXVlRm9sZGVycyIsInBhY2tlZEZvbGRlcnMiLCJpdGVtcyIsIlByb21pc2UiLCJhbGwiLCJmIiwiZ2V0IiwicGFja01hbnlCeUlkc01hcCIsImZpbGVJZHMiLCJmaW5kQnkiLCJwYWNrZWRGaWxlcyIsImhhcyIsInNldCIsInBhY2tNYW55QnlJZHMiLCJmaWxlc01hcCJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxVQUFVLEVBQUVDLE1BQU0sRUFBRUMsVUFBVSxRQUFRLGlCQUFpQjtBQUNoRSxTQUFTQyxFQUFFLFFBQVEsVUFBVTtBQUM3QixTQUFTQyxFQUFFLFFBQVEsc0JBQWtCO0FBSXJDLFNBQVNDLFFBQVEsUUFBUSxrQ0FBOEI7QUFHdkQsU0FBU0MsV0FBVyxFQUFFQyxLQUFLLFFBQVEsNEJBQXdCO0FBQzNELFNBQVNDLFNBQVMsUUFBUSxzQkFBa0I7QUFDNUMsU0FBU0MsUUFBUSxRQUFRLHNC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