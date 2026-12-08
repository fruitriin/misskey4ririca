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
 */ import { randomUUID } from "node:crypto";
import * as fs from "node:fs";
import { Inject, Injectable } from "@nestjs/common";
import sharp from "sharp";
import { sharpBmp } from "@misskey-dev/sharp-read-bmp";
import { In, IsNull } from "typeorm";
import { DI } from "../di-symbols.js";
import Logger from "../logger.js";
import { MiDriveFile } from "../models/DriveFile.js";
import { IdService } from "./IdService.js";
import { isDuplicateKeyValueError } from "../misc/is-duplicate-key-value-error.js";
import { FILE_TYPE_BROWSERSAFE } from "../const.js";
import { IdentifiableError } from "../misc/identifiable-error.js";
import { contentDisposition } from "../misc/content-disposition.js";
import { GlobalEventService } from "./GlobalEventService.js";
import { VideoProcessingService } from "./VideoProcessingService.js";
import { ImageProcessingService } from "./ImageProcessingService.js";
import { QueueService } from "./QueueService.js";
import { createTemp } from "../misc/create-temp.js";
import DriveChart from "./chart/charts/drive.js";
import PerUserDriveChart from "./chart/charts/per-user-drive.js";
import InstanceChart from "./chart/charts/instance.js";
import { DownloadService } from "./DownloadService.js";
import { S3Service } from "./S3Service.js";
import { InternalStorageService } from "./InternalStorageService.js";
import { DriveFileEntityService } from "./entities/DriveFileEntityService.js";
import { UserEntityService } from "./entities/UserEntityService.js";
import { FileInfoService } from "./FileInfoService.js";
import { bindThis } from "../decorators.js";
import { RoleService } from "./RoleService.js";
import { correctFilename } from "../misc/correct-filename.js";
import { isMimeImage } from "../misc/is-mime-image.js";
import { ModerationLogService } from "./ModerationLogService.js";
import { UtilityService } from "./UtilityService.js";
export class DriveService {
    config;
    meta;
    usersRepository;
    userProfilesRepository;
    driveFilesRepository;
    driveFoldersRepository;
    fileInfoService;
    userEntityService;
    driveFileEntityService;
    idService;
    downloadService;
    internalStorageService;
    s3Service;
    imageProcessingService;
    videoProcessingService;
    globalEventService;
    queueService;
    roleService;
    moderationLogService;
    driveChart;
    perUserDriveChart;
    instanceChart;
    utilityService;
    static NoSuchFolderError = class extends Error {
    };
    static InvalidFileNameError = class extends Error {
    };
    static CannotUnmarkSensitiveError = class extends Error {
    };
    registerLogger;
    downloaderLogger;
    deleteLogger;
    constructor(config, meta, usersRepository, userProfilesRepository, driveFilesRepository, driveFoldersRepository, fileInfoService, userEntityService, driveFileEntityService, idService, downloadService, internalStorageService, s3Service, imageProcessingService, videoProcessingService, globalEventService, queueService, roleService, moderationLogService, driveChart, perUserDriveChart, instanceChart, utilityService){
        this.config = config;
        this.meta = meta;
        this.usersRepository = usersRepository;
        this.userProfilesRepository = userProfilesRepository;
        this.driveFilesRepository = driveFilesRepository;
        this.driveFoldersRepository = driveFoldersRepository;
        this.fileInfoService = fileInfoService;
        this.userEntityService = userEntityService;
        this.driveFileEntityService = driveFileEntityService;
        this.idService = idService;
        this.downloadService = downloadService;
        this.internalStorageService = internalStorageService;
        this.s3Service = s3Service;
        this.imageProcessingService = imageProcessingService;
        this.videoProcessingService = videoProcessingService;
        this.globalEventService = globalEventService;
        this.queueService = queueService;
        this.roleService = roleService;
        this.moderationLogService = moderationLogService;
        this.driveChart = driveChart;
        this.perUserDriveChart = perUserDriveChart;
        this.instanceChart = instanceChart;
        this.utilityService = utilityService;
        const logger = new Logger('drive', 'blue');
        this.registerLogger = logger.createSubLogger('register', 'yellow');
        this.downloaderLogger = logger.createSubLogger('downloader');
        this.deleteLogger = logger.createSubLogger('delete');
    }
    /***
	 * Save file
	 * @param path Path for original
	 * @param name Name for original (should be extention corrected)
	 * @param type Content-Type for original
	 * @param hash Hash for original
	 * @param size Size for original
	 */ async save(file, path, name, type, hash, size) {
        // thunbnail, webpublic を必要なら生成
        const alts = await this.generateAlts(path, type, !file.uri);
        if (this.meta.useObjectStorage) {
            //#region ObjectStorage params
            let [ext] = name.match(/\.([a-zA-Z0-9_-]+)$/) ?? [
                ''
            ];
            if (ext === '') {
                if (type === 'image/jpeg') ext = '.jpg';
                if (type === 'image/png') ext = '.png';
                if (type === 'image/webp') ext = '.webp';
                if (type === 'image/avif') ext = '.avif';
                if (type === 'image/apng') ext = '.apng';
                if (type === 'image/vnd.mozilla.apng') ext = '.apng';
            }
            // 拡張子からContent-Typeを設定してそうな挙動を示すオブジェクトストレージ (upcloud?) も存在するので、
            // 許可されているファイル形式でしかURLに拡張子をつけない
            if (!FILE_TYPE_BROWSERSAFE.includes(type)) {
                ext = '';
            }
            const baseUrl = this.meta.objectStorageBaseUrl ?? `${this.meta.objectStorageUseSSL ? 'https' : 'http'}://${this.meta.objectStorageEndpoint}${this.meta.objectStoragePort ? `:${this.meta.objectStoragePort}` : ''}/${this.meta.objectStorageBucket}`;
            // for original
            const prefix = this.meta.objectStoragePrefix ? `${this.meta.objectStoragePrefix}/` : '';
            const key = `${prefix}${randomUUID()}${ext}`;
            const url = `${baseUrl}/${key}`;
            // for alts
            let webpublicKey = null;
            let webpublicUrl = null;
            let thumbnailKey = null;
            let thumbnailUrl = null;
            //#endregion
            //#region Uploads
            this.registerLogger.info(`uploading original: ${key}`);
            const uploads = [
                this.upload(key, fs.createReadStream(path), type, null, name)
            ];
            if (alts.webpublic) {
                webpublicKey = `${prefix}webpublic-${randomUUID()}.${alts.webpublic.ext}`;
                webpublicUrl = `${baseUrl}/${webpublicKey}`;
                this.registerLogger.info(`uploading webpublic: ${webpublicKey}`);
                uploads.push(this.upload(webpublicKey, alts.webpublic.data, alts.webpublic.type, alts.webpublic.ext, name));
            }
            if (alts.thumbnail) {
                thumbnailKey = `${prefix}thumbnail-${randomUUID()}.${alts.thumbnail.ext}`;
                thumbnailUrl = `${baseUrl}/${thumbnailKey}`;
                this.registerLogger.info(`uploading thumbnail: ${thumbnailKey}`);
                uploads.push(this.upload(thumbnailKey, alts.thumbnail.data, alts.thumbnail.type, alts.thumbnail.ext, `${name}.thumbnail`));
            }
            await Promise.all(uploads);
            //#endregion
            file.url = url;
            file.thumbnailUrl = thumbnailUrl;
            file.webpublicUrl = webpublicUrl;
            file.accessKey = key;
            file.thumbnailAccessKey = thumbnailKey;
            file.webpublicAccessKey = webpublicKey;
            file.webpublicType = alts.webpublic?.type ?? null;
            file.name = name;
            file.type = type;
            file.md5 = hash;
            file.size = size;
            file.storedInternal = false;
            return await this.driveFilesRepository.insertOne(file);
        } else {
            const accessKey = randomUUID();
            const thumbnailAccessKey = 'thumbnail-' + randomUUID();
            const webpublicAccessKey = 'webpublic-' + randomUUID();
            const url = this.internalStorageService.saveFromPath(accessKey, path);
            let thumbnailUrl = null;
            let webpublicUrl = null;
            if (alts.thumbnail) {
                thumbnailUrl = this.internalStorageService.saveFromBuffer(thumbnailAccessKey, alts.thumbnail.data);
                this.registerLogger.info(`thumbnail stored: ${thumbnailAccessKey}`);
            }
            if (alts.webpublic) {
                webpublicUrl = this.internalStorageService.saveFromBuffer(webpublicAccessKey, alts.webpublic.data);
                this.registerLogger.info(`web stored: ${webpublicAccessKey}`);
            }
            file.storedInternal = true;
            file.url = url;
            file.thumbnailUrl = thumbnailUrl;
            file.webpublicUrl = webpublicUrl;
            file.accessKey = accessKey;
            file.thumbnailAccessKey = thumbnailAccessKey;
            file.webpublicAccessKey = webpublicAccessKey;
            file.webpublicType = alts.webpublic?.type ?? null;
            file.name = name;
            file.type = type;
            file.md5 = hash;
            file.size = size;
            return await this.driveFilesRepository.insertOne(file);
        }
    }
    /**
	 * Generate webpublic, thumbnail, etc
	 * @param path Path for original
	 * @param type Content-Type for original
	 * @param generateWeb Generate webpublic or not
	 */ async generateAlts(path, type, generateWeb) {
        if (type.startsWith('video/')) {
            if (this.config.videoThumbnailGenerator != null) {
                // videoThumbnailGeneratorが指定されていたら動画サムネイル生成はスキップ
                return {
                    webpublic: null,
                    thumbnail: null
                };
            }
            try {
                const thumbnail = await this.videoProcessingService.generateVideoThumbnail(path);
                return {
                    webpublic: null,
                    thumbnail
                };
            } catch (err) {
                this.registerLogger.warn(`GenerateVideoThumbnail failed: ${err}`);
                return {
                    webpublic: null,
                    thumbnail: null
                };
            }
        }
        if (!isMimeImage(type, 'sharp-convertible-image-with-bmp')) {
            this.registerLogger.debug('web image and thumbnail not created (cannot convert by sharp)');
            return {
                webpublic: null,
                thumbnail: null
            };
        }
        let img = null;
        let satisfyWebpublic;
        let isAnimated;
        try {
            img = await sharpBmp(path, type);
            const metadata = await img.metadata();
            isAnimated = !!(metadata.pages && metadata.pages > 1);
            satisfyWebpublic = !!(type !== 'image/svg+xml' && // security reason
            type !== 'image/avif' && // not supported by Mastodon and MS Edge
            !(metadata.exif ?? metadata.iptc ?? metadata.xmp ?? metadata.tifftagPhotoshop) && metadata.width && metadata.width <= 2048 && metadata.height && metadata.height <= 2048);
        } catch (err) {
            this.registerLogger.warn(`sharp failed: ${err}`);
            return {
                webpublic: null,
                thumbnail: null
            };
        }
        // #region webpublic
        let webpublic = null;
        if (generateWeb && !satisfyWebpublic && !isAnimated) {
            this.registerLogger.info('creating web image');
            try {
                if ([
                    'image/jpeg',
                    'image/webp',
                    'image/avif'
                ].includes(type)) {
                    webpublic = await this.imageProcessingService.convertSharpToWebp(img, 2048, 2048);
                } else if ([
                    'image/png',
                    'image/bmp',
                    'image/svg+xml'
                ].includes(type)) {
                    webpublic = await this.imageProcessingService.convertSharpToPng(img, 2048, 2048);
                } else {
                    this.registerLogger.debug('web image not created (not an required image)');
                }
            } catch (err) {
                this.registerLogger.warn('web image not created (an error occurred)', err);
            }
        } else {
            if (satisfyWebpublic) this.registerLogger.info('web image not created (original satisfies webpublic)');
            else if (isAnimated) this.registerLogger.info('web image not created (animated image)');
            else this.registerLogger.info('web image not created (from remote)');
        }
        // #endregion webpublic
        // #region thumbnail
        let thumbnail = null;
        try {
            if (isAnimated) {
                thumbnail = await this.imageProcessingService.convertSharpToWebp(sharp(path, {
                    animated: true
                }), 374, 317, {
                    alphaQuality: 70
                });
            } else {
                thumbnail = await this.imageProcessingService.convertSharpToWebp(img, 498, 422);
            }
        } catch (err) {
            this.registerLogger.warn('thumbnail not created (an error occurred)', err);
        }
        // #endregion thumbnail
        return {
            webpublic,
            thumbnail
        };
    }
    /**
	 * Upload to ObjectStorage
	 */ async upload(key, stream, type, ext, filename) {
        if (type === 'image/apng') type = 'image/png';
        if (!FILE_TYPE_BROWSERSAFE.includes(type)) type = 'application/octet-stream';
        const params = {
            Bucket: this.meta.objectStorageBucket,
            Key: key,
            Body: stream,
            ContentType: type,
            CacheControl: 'max-age=31536000, immutable'
        };
        if (filename) params.ContentDisposition = contentDisposition('inline', // 拡張子からContent-Typeを設定してそうな挙動を示すオブジェクトストレージ (upcloud?) も存在するので、
        // 許可されているファイル形式でしか拡張子をつけない
        ext ? correctFilename(filename, ext) : filename);
        if (this.meta.objectStorageSetPublicRead) params.ACL = 'public-read';
        await this.s3Service.upload(this.meta, params).then((result)=>{
            if ('Bucket' in result) {
                this.registerLogger.debug(`Uploaded: ${result.Bucket}/${result.Key} => ${result.Location}`);
            } else {
                this.registerLogger.error(`Upload Result Aborted: key = ${key}, filename = ${filename}`);
            }
        }).catch((err)=>{
            this.registerLogger.error(`Upload Failed: key = ${key}, filename = ${filename}`, err);
        });
    }
    // Expire oldest file (without avatar or banner) of remote user
    async expireOldFile(user, driveCapacity) {
        const q = this.driveFilesRepository.createQueryBuilder('file').where('file.userId = :userId', {
            userId: user.id
        }).andWhere('file.isLink = FALSE');
        if (user.avatarId) {
            q.andWhere('file.id != :avatarId', {
                avatarId: user.avatarId
            });
        }
        if (user.bannerId) {
            q.andWhere('file.id != :bannerId', {
                bannerId: user.bannerId
            });
        }
        //This selete is hard coded, be careful if change database schema
        q.addSelect('SUM("file"."size") OVER (ORDER BY "file"."id" DESC ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW)', 'acc_usage');
        q.orderBy('file.id', 'ASC');
        const fileList = await q.getRawMany();
        const exceedFileIds = fileList.filter((x)=>x.acc_usage > driveCapacity).map((x)=>x.file_id);
        for (const fileId of exceedFileIds){
            const file = await this.driveFilesRepository.findOneBy({
                id: fileId
            });
            if (file == null) continue;
            this.deleteFile(file, true);
        }
    }
    /**
	 * Add file to drive
	 *
	 */ async addFile({ user, path, name = null, comment = null, folderId = null, force = false, isLink = false, url = null, uri = null, sensitive = null, requestIp = null, requestHeaders = null, ext = null }) {
        let skipNsfwCheck = false;
        const userRoleNSFW = user && (await this.roleService.getUserPolicies(user.id)).alwaysMarkNsfw;
        if (user == null) {
            skipNsfwCheck = true;
        } else if (userRoleNSFW) {
            skipNsfwCheck = true;
        }
        if (this.meta.sensitiveMediaDetection === 'none') skipNsfwCheck = true;
        if (user && this.meta.sensitiveMediaDetection === 'local' && this.userEntityService.isRemoteUser(user)) skipNsfwCheck = true;
        if (user && this.meta.sensitiveMediaDetection === 'remote' && this.userEntityService.isLocalUser(user)) skipNsfwCheck = true;
        const info = await this.fileInfoService.getFileInfo(path, {
            fileName: name,
            skipSensitiveDetection: skipNsfwCheck,
            sensitiveThreshold: this.meta.sensitiveMediaDetectionSensitivity === 'veryHigh' ? 0.1 : this.meta.sensitiveMediaDetectionSensitivity === 'high' ? 0.3 : this.meta.sensitiveMediaDetectionSensitivity === 'low' ? 0.7 : this.meta.sensitiveMediaDetectionSensitivity === 'veryLow' ? 0.9 : 0.5,
            sensitiveThresholdForPorn: 0.75,
            enableSensitiveMediaDetectionForVideos: this.meta.enableSensitiveMediaDetectionForVideos
        });
        this.registerLogger.info(`${JSON.stringify(info)}`);
        // 現状 false positive が多すぎて実用に耐えない
        //if (info.porn && this.meta.disallowUploadWhenPredictedAsPorn) {
        //	throw new IdentifiableError('282f77bf-5816-4f72-9264-aa14d8261a21', 'Detected as porn.');
        //}
        // detect name
        const detectedName = correctFilename(// DriveFile.nameは256文字, validateFileNameは200文字制限であるため、
        // extを付加してデータベースの文字数制限に当たることはまずない
        name && this.driveFileEntityService.validateFileName(name) ? name : 'untitled', ext ?? info.type.ext);
        if (user && !force) {
            // Check if there is a file with the same hash
            const matched = await this.driveFilesRepository.findOneBy({
                md5: info.md5,
                userId: user.id
            });
            if (matched) {
                this.registerLogger.info(`file with same hash is found: ${matched.id}`);
                if (sensitive && !matched.isSensitive) {
                    // The file is federated as sensitive for this time, but was federated as non-sensitive before.
                    // Therefore, update the file to sensitive.
                    await this.driveFilesRepository.update({
                        id: matched.id
                    }, {
                        isSensitive: true
                    });
                    matched.isSensitive = true;
                }
                return matched;
            }
        }
        this.registerLogger.debug(`ADD DRIVE FILE: user ${user?.id ?? 'not set'}, name ${detectedName}, tmp ${path}`);
        //#region Check drive usage and mime type
        if (user != null && !isLink) {
            const isLocalUser = this.userEntityService.isLocalUser(user);
            const isModerator = isLocalUser ? await this.roleService.isModerator(user) : false;
            if (!isModerator) {
                const policies = await this.roleService.getUserPolicies(user.id);
                const allowedMimeTypes = policies.uploadableFileTypes;
                const isAllowed = allowedMimeTypes.some((mimeType)=>{
                    if (mimeType === '*' || mimeType === '*/*') return true;
                    if (mimeType.endsWith('/*')) return info.type.mime.startsWith(mimeType.slice(0, -1));
                    return info.type.mime === mimeType;
                });
                if (!isAllowed) {
                    throw new IdentifiableError('bd71c601-f9b0-4808-9137-a330647ced9b', `Unallowed file type: ${info.type.mime}`);
                }
                const driveCapacity = 1024 * 1024 * policies.driveCapacityMb;
                const maxFileSize = 1024 * 1024 * policies.maxFileSizeMb;
                if (maxFileSize < info.size) {
                    if (isLocalUser) {
                        throw new IdentifiableError('f9e4e5f3-4df4-40b5-b400-f236945f7073', 'Max file size exceeded.');
                    }
                }
                const usage = await this.driveFileEntityService.calcDriveUsageOf(user);
                this.registerLogger.debug('drive capacity override applied');
                this.registerLogger.debug(`overrideCap: ${driveCapacity}bytes, usage: ${usage}bytes, u+s: ${usage + info.size}bytes`);
                // If usage limit exceeded
                if (driveCapacity < usage + info.size) {
                    if (isLocalUser) {
                        throw new IdentifiableError('c6244ed2-a39a-4e1c-bf93-f0fbd7764fa6', 'No free space.');
                    }
                    await this.expireOldFile(await this.usersRepository.findOneByOrFail({
                        id: user.id
                    }), driveCapacity - info.size);
                }
            }
        }
        //#endregion
        const fetchFolder = async ()=>{
            if (!folderId) {
                return null;
            }
            const driveFolder = await this.driveFoldersRepository.findOneBy({
                id: folderId,
                userId: user ? user.id : IsNull()
            });
            if (driveFolder == null) throw new Error('folder-not-found');
            return driveFolder;
        };
        const properties = {};
        if (info.width) {
            properties['width'] = info.width;
            properties['height'] = info.height;
        }
        if (info.orientation != null) {
            properties['orientation'] = info.orientation;
        }
        const profile = user ? await this.userProfilesRepository.findOneBy({
            userId: user.id
        }) : null;
        const folder = await fetchFolder();
        let file = new MiDriveFile();
        file.id = this.idService.gen();
        file.userId = user ? user.id : null;
        file.userHost = user ? user.host : null;
        file.folderId = folder !== null ? folder.id : null;
        file.comment = comment;
        file.properties = properties;
        file.blurhash = info.blurhash ?? null;
        file.isLink = isLink;
        file.requestIp = requestIp;
        file.requestHeaders = requestHeaders;
        file.maybeSensitive = info.sensitive;
        file.maybePorn = info.porn;
        file.isSensitive = user ? this.userEntityService.isLocalUser(user) && profile.alwaysMarkNsfw ? true : sensitive ?? false : false;
        if (user && this.utilityService.isMediaSilencedHost(this.meta.mediaSilencedHosts, user.host)) file.isSensitive = true;
        if (info.sensitive && profile.autoSensitive) file.isSensitive = true;
        if (info.sensitive && this.meta.setSensitiveFlagAutomatically) file.isSensitive = true;
        if (userRoleNSFW) file.isSensitive = true;
        if (url !== null) {
            file.src = url;
            if (isLink) {
                file.url = url;
                // ローカルプロキシ用
                file.accessKey = randomUUID();
                file.thumbnailAccessKey = 'thumbnail-' + randomUUID();
                file.webpublicAccessKey = 'webpublic-' + randomUUID();
            }
        }
        if (uri !== null) {
            file.uri = uri;
        }
        if (isLink) {
            try {
                file.size = 0;
                file.md5 = info.md5;
                file.name = detectedName;
                file.type = info.type.mime;
                file.storedInternal = false;
                file = await this.driveFilesRepository.insertOne(file);
            } catch (err) {
                // duplicate key error (when already registered)
                if (isDuplicateKeyValueError(err)) {
                    this.registerLogger.info(`already registered ${file.uri}`);
                    file = await this.driveFilesRepository.findOneBy({
                        uri: file.uri,
                        userId: user ? user.id : IsNull()
                    });
                } else {
                    this.registerLogger.error(err);
                    throw err;
                }
            }
        } else {
            file = await this.save(file, path, detectedName, info.type.mime, info.md5, info.size);
        }
        this.registerLogger.succ(`drive file has been created ${file.id}`);
        if (user) {
            this.driveFileEntityService.pack(file, {
                self: true
            }).then((packedFile)=>{
                // Publish driveFileCreated event
                this.globalEventService.publishMainStream(user.id, 'driveFileCreated', packedFile);
                this.globalEventService.publishDriveStream(user.id, 'fileCreated', packedFile);
            });
        }
        this.driveChart.update(file, true);
        if (file.userHost == null) {
            // ローカルユーザーのみ
            this.perUserDriveChart.update(file, true);
        } else {
            if (this.meta.enableChartsForFederatedInstances) {
                this.instanceChart.updateDrive(file, true);
            }
        }
        return file;
    }
    async updateFile(file, values, updater) {
        const alwaysMarkNsfw = (await this.roleService.getUserPolicies(file.userId)).alwaysMarkNsfw;
        if (values.name != null && !this.driveFileEntityService.validateFileName(values.name)) {
            throw new DriveService.InvalidFileNameError();
        }
        if (values.isSensitive !== undefined && values.isSensitive !== file.isSensitive && alwaysMarkNsfw && !values.isSensitive) {
            throw new DriveService.CannotUnmarkSensitiveError();
        }
        if (values.folderId != null) {
            const folder = await this.driveFoldersRepository.findOneBy({
                id: values.folderId,
                userId: file.userId
            });
            if (folder == null) {
                throw new DriveService.NoSuchFolderError();
            }
        }
        await this.driveFilesRepository.update(file.id, values);
        const fileObj = await this.driveFileEntityService.pack(file.id, {
            self: true
        });
        // Publish fileUpdated event
        if (file.userId) {
            this.globalEventService.publishDriveStream(file.userId, 'fileUpdated', fileObj);
        }
        if (await this.roleService.isModerator(updater) && file.userId !== updater.id) {
            if (values.isSensitive !== undefined && values.isSensitive !== file.isSensitive) {
                const user = file.userId ? await this.usersRepository.findOneByOrFail({
                    id: file.userId
                }) : null;
                if (values.isSensitive) {
                    this.moderationLogService.log(updater, 'markSensitiveDriveFile', {
                        fileId: file.id,
                        fileUserId: file.userId,
                        fileUserUsername: user?.username ?? null,
                        fileUserHost: user?.host ?? null
                    });
                } else {
                    this.moderationLogService.log(updater, 'unmarkSensitiveDriveFile', {
                        fileId: file.id,
                        fileUserId: file.userId,
                        fileUserUsername: user?.username ?? null,
                        fileUserHost: user?.host ?? null
                    });
                }
            }
        }
        return fileObj;
    }
    async moveFiles(fileIds, folderId, userId) {
        const folder = folderId ? await this.driveFoldersRepository.findOneByOrFail({
            id: folderId,
            userId: userId
        }) : null;
        await this.driveFilesRepository.update({
            id: In(fileIds),
            userId: userId
        }, {
            folderId: folder ? folder.id : null
        });
    }
    async deleteFile(file, isExpired = false, deleter) {
        if (file.storedInternal) {
            this.internalStorageService.del(file.accessKey);
            if (file.thumbnailUrl) {
                this.internalStorageService.del(file.thumbnailAccessKey);
            }
            if (file.webpublicUrl) {
                this.internalStorageService.del(file.webpublicAccessKey);
            }
        } else if (!file.isLink) {
            this.queueService.createDeleteObjectStorageFileJob(file.accessKey);
            if (file.thumbnailUrl) {
                this.queueService.createDeleteObjectStorageFileJob(file.thumbnailAccessKey);
            }
            if (file.webpublicUrl) {
                this.queueService.createDeleteObjectStorageFileJob(file.webpublicAccessKey);
            }
        }
        this.deletePostProcess(file, isExpired, deleter);
    }
    async deleteFileSync(file, isExpired = false, deleter) {
        if (file.storedInternal) {
            this.internalStorageService.del(file.accessKey);
            if (file.thumbnailUrl) {
                this.internalStorageService.del(file.thumbnailAccessKey);
            }
            if (file.webpublicUrl) {
                this.internalStorageService.del(file.webpublicAccessKey);
            }
        } else if (!file.isLink) {
            const promises = [];
            promises.push(this.deleteObjectStorageFile(file.accessKey));
            if (file.thumbnailUrl) {
                promises.push(this.deleteObjectStorageFile(file.thumbnailAccessKey));
            }
            if (file.webpublicUrl) {
                promises.push(this.deleteObjectStorageFile(file.webpublicAccessKey));
            }
            await Promise.all(promises);
        }
        await this.deletePostProcess(file, isExpired, deleter);
    }
    async deletePostProcess(file, isExpired = false, deleter) {
        // リモートファイル期限切れ削除後は直リンクにする
        if (isExpired && file.userHost !== null && file.uri != null) {
            await this.driveFilesRepository.update(file.id, {
                isLink: true,
                url: file.uri,
                thumbnailUrl: null,
                webpublicUrl: null,
                storedInternal: false,
                // ローカルプロキシ用
                accessKey: randomUUID(),
                thumbnailAccessKey: 'thumbnail-' + randomUUID(),
                webpublicAccessKey: 'webpublic-' + randomUUID()
            });
        } else {
            await this.driveFilesRepository.delete(file.id);
        }
        this.driveChart.update(file, false);
        if (file.userHost == null) {
            // ローカルユーザーのみ
            this.perUserDriveChart.update(file, false);
        } else {
            if (this.meta.enableChartsForFederatedInstances) {
                this.instanceChart.updateDrive(file, false);
            }
        }
        if (file.userId) {
            this.globalEventService.publishDriveStream(file.userId, 'fileDeleted', file.id);
        }
        if (deleter && await this.roleService.isModerator(deleter) && file.userId !== deleter.id) {
            const user = file.userId ? await this.usersRepository.findOneByOrFail({
                id: file.userId
            }) : null;
            this.moderationLogService.log(deleter, 'deleteDriveFile', {
                fileId: file.id,
                fileUserId: file.userId,
                fileUserUsername: user?.username ?? null,
                fileUserHost: user?.host ?? null
            });
        }
    }
    async deleteObjectStorageFile(key) {
        try {
            const param = {
                Bucket: this.meta.objectStorageBucket,
                Key: key
            };
            await this.s3Service.delete(this.meta, param);
        } catch (err) {
            if (err.name === 'NoSuchKey') {
                this.deleteLogger.warn(`The object storage had no such key to delete: ${key}. Skipping this.`, err);
                return;
            } else {
                throw new Error(`Failed to delete the file from the object storage with the given key: ${key}`, {
                    cause: err
                });
            }
        }
    }
    async uploadFromUrl({ url, user, folderId = null, uri = null, sensitive = false, force = false, isLink = false, comment = null, requestIp = null, requestHeaders = null }) {
        // Create temp file
        const [path, cleanup] = await createTemp();
        try {
            // write content at URL to temp file
            const { filename: name } = await this.downloadService.downloadUrl(url, path);
            // If the comment is same as the name, skip comment
            // (image.name is passed in when receiving attachment)
            if (comment !== null && name === comment) {
                comment = null;
            }
            const driveFile = await this.addFile({
                user,
                path,
                name,
                comment,
                folderId,
                force,
                isLink,
                url,
                uri,
                sensitive,
                requestIp,
                requestHeaders
            });
            this.downloaderLogger.succ(`Got: ${driveFile.id}`);
            return driveFile;
        } catch (err) {
            this.downloaderLogger.error(`Failed to create drive file: ${err}`, {
                url: url,
                e: err
            });
            throw err;
        } finally{
            cleanup();
        }
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiDriveFile === "undefined" ? Object : MiDriveFile,
        String,
        String,
        String,
        String,
        Number
    ]),
    _ts_metadata("design:returntype", Promise)
], DriveService.prototype, "save", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        String,
        String,
        Boolean
    ]),
    _ts_metadata("design:returntype", Promise)
], DriveService.prototype, "generateAlts", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        String,
        Object,
        String,
        Object,
        String
    ]),
    _ts_metadata("design:returntype", Promise)
], DriveService.prototype, "upload", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiRemoteUser === "undefined" ? Object : MiRemoteUser,
        Number
    ]),
    _ts_metadata("design:returntype", Promise)
], DriveService.prototype, "expireOldFile", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof AddFileArgs === "undefined" ? Object : AddFileArgs
    ]),
    _ts_metadata("design:returntype", Promise)
], DriveService.prototype, "addFile", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiDriveFile === "undefined" ? Object : MiDriveFile,
        typeof Partial === "undefined" ? Object : Partial,
        typeof MiUser === "undefined" ? Object : MiUser
    ]),
    _ts_metadata("design:returntype", Promise)
], DriveService.prototype, "updateFile", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Array,
        Object,
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], DriveService.prototype, "moveFiles", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiDriveFile === "undefined" ? Object : MiDriveFile,
        void 0,
        typeof MiUser === "undefined" ? Object : MiUser
    ]),
    _ts_metadata("design:returntype", Promise)
], DriveService.prototype, "deleteFile", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiDriveFile === "undefined" ? Object : MiDriveFile,
        void 0,
        typeof MiUser === "undefined" ? Object : MiUser
    ]),
    _ts_metadata("design:returntype", Promise)
], DriveService.prototype, "deleteFileSync", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiDriveFile === "undefined" ? Object : MiDriveFile,
        void 0,
        typeof MiUser === "undefined" ? Object : MiUser
    ]),
    _ts_metadata("design:returntype", Promise)
], DriveService.prototype, "deletePostProcess", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        String
    ]),
    _ts_metadata("design:returntype", Promise)
], DriveService.prototype, "deleteObjectStorageFile", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof UploadFromUrlArgs === "undefined" ? Object : UploadFromUrlArgs
    ]),
    _ts_metadata("design:returntype", Promise)
], DriveService.prototype, "uploadFromUrl", null);
DriveService = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.config)),
    _ts_param(1, Inject(DI.meta)),
    _ts_param(2, Inject(DI.usersRepository)),
    _ts_param(3, Inject(DI.userProfilesRepository)),
    _ts_param(4, Inject(DI.driveFilesRepository)),
    _ts_param(5, Inject(DI.driveFoldersRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof Config === "undefined" ? Object : Config,
        typeof MiMeta === "undefined" ? Object : MiMeta,
        typeof UsersRepository === "undefined" ? Object : UsersRepository,
        typeof UserProfilesRepository === "undefined" ? Object : UserProfilesRepository,
        typeof DriveFilesRepository === "undefined" ? Object : DriveFilesRepository,
        typeof DriveFoldersRepository === "undefined" ? Object : DriveFoldersRepository,
        typeof FileInfoService === "undefined" ? Object : FileInfoService,
        typeof UserEntityService === "undefined" ? Object : UserEntityService,
        typeof DriveFileEntityService === "undefined" ? Object : DriveFileEntityService,
        typeof IdService === "undefined" ? Object : IdService,
        typeof DownloadService === "undefined" ? Object : DownloadService,
        typeof InternalStorageService === "undefined" ? Object : InternalStorageService,
        typeof S3Service === "undefined" ? Object : S3Service,
        typeof ImageProcessingService === "undefined" ? Object : ImageProcessingService,
        typeof VideoProcessingService === "undefined" ? Object : VideoProcessingService,
        typeof GlobalEventService === "undefined" ? Object : GlobalEventService,
        typeof QueueService === "undefined" ? Object : QueueService,
        typeof RoleService === "undefined" ? Object : RoleService,
        typeof ModerationLogService === "undefined" ? Object : ModerationLogService,
        typeof DriveChart === "undefined" ? Object : DriveChart,
        typeof PerUserDriveChart === "undefined" ? Object : PerUserDriveChart,
        typeof InstanceChart === "undefined" ? Object : InstanceChart,
        typeof UtilityService === "undefined" ? Object : UtilityService
    ])
], DriveService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9jb3JlL0RyaXZlU2VydmljZS50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgcmFuZG9tVVVJRCB9IGZyb20gJ25vZGU6Y3J5cHRvJztcbmltcG9ydCAqIGFzIGZzIGZyb20gJ25vZGU6ZnMnO1xuaW1wb3J0IHsgSW5qZWN0LCBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHNoYXJwIGZyb20gJ3NoYXJwJztcbmltcG9ydCB7IHNoYXJwQm1wIH0gZnJvbSAnQG1pc3NrZXktZGV2L3NoYXJwLXJlYWQtYm1wJztcbmltcG9ydCB7IEluLCBJc051bGwgfSBmcm9tICd0eXBlb3JtJztcbmltcG9ydCB7IERlbGV0ZU9iamVjdENvbW1hbmRJbnB1dCwgUHV0T2JqZWN0Q29tbWFuZElucHV0LCBOb1N1Y2hLZXkgfSBmcm9tICdAYXdzLXNkay9jbGllbnQtczMnO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuaW1wb3J0IHR5cGUgeyBEcml2ZUZpbGVzUmVwb3NpdG9yeSwgVXNlcnNSZXBvc2l0b3J5LCBEcml2ZUZvbGRlcnNSZXBvc2l0b3J5LCBVc2VyUHJvZmlsZXNSZXBvc2l0b3J5LCBNaU1ldGEgfSBmcm9tICdAL21vZGVscy9fLmpzJztcbmltcG9ydCB0eXBlIHsgQ29uZmlnIH0gZnJvbSAnQC9jb25maWcuanMnO1xuaW1wb3J0IExvZ2dlciBmcm9tICdAL2xvZ2dlci5qcyc7XG5pbXBvcnQgdHlwZSB7IE1pUmVtb3RlVXNlciwgTWlVc2VyIH0gZnJvbSAnQC9tb2RlbHMvVXNlci5qcyc7XG5pbXBvcnQgeyBNaURyaXZlRmlsZSB9IGZyb20gJ0AvbW9kZWxzL0RyaXZlRmlsZS5qcyc7XG5pbXBvcnQgeyBJZFNlcnZpY2UgfSBmcm9tICdAL2NvcmUvSWRTZXJ2aWNlLmpzJztcbmltcG9ydCB7IGlzRHVwbGljYXRlS2V5VmFsdWVFcnJvciB9IGZyb20gJ0AvbWlzYy9pcy1kdXBsaWNhdGUta2V5LXZhbHVlLWVycm9yLmpzJztcbmltcG9ydCB7IEZJTEVfVFlQRV9CUk9XU0VSU0FGRSB9IGZyb20gJ0AvY29uc3QuanMnO1xuaW1wb3J0IHsgSWRlbnRpZmlhYmxlRXJyb3IgfSBmcm9tICdAL21pc2MvaWRlbnRpZmlhYmxlLWVycm9yLmpzJztcbmltcG9ydCB7IGNvbnRlbnREaXNwb3NpdGlvbiB9IGZyb20gJ0AvbWlzYy9jb250ZW50LWRpc3Bvc2l0aW9uLmpzJztcbmltcG9ydCB7IEdsb2JhbEV2ZW50U2VydmljZSB9IGZyb20gJ0AvY29yZS9HbG9iYWxFdmVudFNlcnZpY2UuanMnO1xuaW1wb3J0IHsgVmlkZW9Qcm9jZXNzaW5nU2VydmljZSB9IGZyb20gJ0AvY29yZS9WaWRlb1Byb2Nlc3NpbmdTZXJ2aWNlLmpzJztcbmltcG9ydCB7IEltYWdlUHJvY2Vzc2luZ1NlcnZpY2UgfSBmcm9tICdAL2NvcmUvSW1hZ2VQcm9jZXNzaW5nU2VydmljZS5qcyc7XG5pbXBvcnQgdHlwZSB7IElJbWFnZSB9IGZyb20gJ0AvY29yZS9JbWFnZVByb2Nlc3NpbmdTZXJ2aWNlLmpzJztcbmltcG9ydCB7IFF1ZXVlU2VydmljZSB9IGZyb20gJ0AvY29yZS9RdWV1ZVNlcnZpY2UuanMnO1xuaW1wb3J0IHR5cGUgeyBNaURyaXZlRm9sZGVyIH0gZnJvbSAnQC9tb2RlbHMvRHJpdmVGb2xkZXIuanMnO1xuaW1wb3J0IHsgY3JlYXRlVGVtcCB9IGZyb20gJ0AvbWlzYy9jcmVhdGUtdGVtcC5qcyc7XG5pbXBvcnQgRHJpdmVDaGFydCBmcm9tICdAL2NvcmUvY2hhcnQvY2hhcnRzL2RyaXZlLmpzJztcbmltcG9ydCBQZXJVc2VyRHJpdmVDaGFydCBmcm9tICdAL2NvcmUvY2hhcnQvY2hhcnRzL3Blci11c2VyLWRyaXZlLmpzJztcbmltcG9ydCBJbnN0YW5jZUNoYXJ0IGZyb20gJ0AvY29yZS9jaGFydC9jaGFydHMvaW5zdGFuY2UuanMnO1xuaW1wb3J0IHsgRG93bmxvYWRTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL0Rvd25sb2FkU2VydmljZS5qcyc7XG5pbXBvcnQgeyBTM1NlcnZpY2UgfSBmcm9tICdAL2NvcmUvUzNTZXJ2aWNlLmpzJztcbmltcG9ydCB7IEludGVybmFsU3RvcmFnZVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvSW50ZXJuYWxTdG9yYWdlU2VydmljZS5qcyc7XG5pbXBvcnQgeyBEcml2ZUZpbGVFbnRpdHlTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL2VudGl0aWVzL0RyaXZlRmlsZUVudGl0eVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgVXNlckVudGl0eVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvZW50aXRpZXMvVXNlckVudGl0eVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgRmlsZUluZm9TZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL0ZpbGVJbmZvU2VydmljZS5qcyc7XG5pbXBvcnQgeyBiaW5kVGhpcyB9IGZyb20gJ0AvZGVjb3JhdG9ycy5qcyc7XG5pbXBvcnQgeyBSb2xlU2VydmljZSB9IGZyb20gJ0AvY29yZS9Sb2xlU2VydmljZS5qcyc7XG5pbXBvcnQgeyBjb3JyZWN0RmlsZW5hbWUgfSBmcm9tICdAL21pc2MvY29ycmVjdC1maWxlbmFtZS5qcyc7XG5pbXBvcnQgeyBpc01pbWVJbWFnZSB9IGZyb20gJ0AvbWlzYy9pcy1taW1lLWltYWdlLmpzJztcbmltcG9ydCB7IE1vZGVyYXRpb25Mb2dTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL01vZGVyYXRpb25Mb2dTZXJ2aWNlLmpzJztcbmltcG9ydCB7IFV0aWxpdHlTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL1V0aWxpdHlTZXJ2aWNlLmpzJztcblxudHlwZSBBZGRGaWxlQXJncyA9IHtcblx0LyoqIFVzZXIgd2hvIHdpc2ggdG8gYWRkIGZpbGUgKi9cblx0dXNlcjogeyBpZDogTWlVc2VyWydpZCddOyBob3N0OiBNaVVzZXJbJ2hvc3QnXSB9IHwgbnVsbDtcblx0LyoqIEZpbGUgcGF0aCAqL1xuXHRwYXRoOiBzdHJpbmc7XG5cdC8qKiBOYW1lICovXG5cdG5hbWU/OiBzdHJpbmcgfCBudWxsO1xuXHQvKiogQ29tbWVudCAqL1xuXHRjb21tZW50Pzogc3RyaW5nIHwgbnVsbDtcblx0LyoqIEZvbGRlciBJRCAqL1xuXHRmb2xkZXJJZD86IGFueTtcblx0LyoqIElmIHNldCB0byB0cnVlLCBmb3JjaWJseSB1cGxvYWQgdGhlIGZpbGUgZXZlbiBpZiB0aGVyZSBpcyBhIGZpbGUgd2l0aCB0aGUgc2FtZSBoYXNoLiAqL1xuXHRmb3JjZT86IGJvb2xlYW47XG5cdC8qKiBEbyBub3Qgc2F2ZSBmaWxlIHRvIGxvY2FsICovXG5cdGlzTGluaz86IGJvb2xlYW47XG5cdC8qKiBVUkwgb2Ygc291cmNlIChVUkzjgYvjgonjgqLjg4Pjg5fjg63jg7zjg4njgZXjgozjgZ/loLTlkIgo44Ot44O844Kr44OrL+ODquODouODvOODiCnjga7lhYNVUkwpICovXG5cdHVybD86IHN0cmluZyB8IG51bGw7XG5cdC8qKiBVUkwgb2Ygc291cmNlICjjg6rjg6Ljg7zjg4jjgqTjg7Pjgrnjgr/jg7Pjgrnjga5VUkzjgYvjgonjgqLjg4Pjg5fjg63jg7zjg4njgZXjgozjgZ/loLTlkIjjga7lhYNVUkwpICovXG5cdHVyaT86IHN0cmluZyB8IG51bGw7XG5cdC8qKiBNYXJrIGZpbGUgYXMgc2Vuc2l0aXZlICovXG5cdHNlbnNpdGl2ZT86IGJvb2xlYW4gfCBudWxsO1xuXHQvKiogRXh0ZW5zaW9uIHRvIGZvcmNlICovXG5cdGV4dD86IHN0cmluZyB8IG51bGw7XG5cblx0cmVxdWVzdElwPzogc3RyaW5nIHwgbnVsbDtcblx0cmVxdWVzdEhlYWRlcnM/OiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmc+IHwgbnVsbDtcbn07XG5cbnR5cGUgVXBsb2FkRnJvbVVybEFyZ3MgPSB7XG5cdHVybDogc3RyaW5nO1xuXHR1c2VyOiB7IGlkOiBNaVVzZXJbJ2lkJ107IGhvc3Q6IE1pVXNlclsnaG9zdCddIH0gfCBudWxsO1xuXHRmb2xkZXJJZD86IE1pRHJpdmVGb2xkZXJbJ2lkJ10gfCBudWxsO1xuXHR1cmk/OiBzdHJpbmcgfCBudWxsO1xuXHRzZW5zaXRpdmU/OiBib29sZWFuO1xuXHRmb3JjZT86IGJvb2xlYW47XG5cdGlzTGluaz86IGJvb2xlYW47XG5cdGNvbW1lbnQ/OiBzdHJpbmcgfCBudWxsO1xuXHRyZXF1ZXN0SXA/OiBzdHJpbmcgfCBudWxsO1xuXHRyZXF1ZXN0SGVhZGVycz86IFJlY29yZDxzdHJpbmcsIHN0cmluZz4gfCBudWxsO1xufTtcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGNsYXNzIERyaXZlU2VydmljZSB7XG5cdHB1YmxpYyBzdGF0aWMgTm9TdWNoRm9sZGVyRXJyb3IgPSBjbGFzcyBleHRlbmRzIEVycm9yIHt9O1xuXHRwdWJsaWMgc3RhdGljIEludmFsaWRGaWxlTmFtZUVycm9yID0gY2xhc3MgZXh0ZW5kcyBFcnJvciB7fTtcblx0cHVibGljIHN0YXRpYyBDYW5ub3RVbm1hcmtTZW5zaXRpdmVFcnJvciA9IGNsYXNzIGV4dGVuZHMgRXJyb3Ige307XG5cdHByaXZhdGUgcmVnaXN0ZXJMb2dnZXI6IExvZ2dlcjtcblx0cHJpdmF0ZSBkb3dubG9hZGVyTG9nZ2VyOiBMb2dnZXI7XG5cdHByaXZhdGUgZGVsZXRlTG9nZ2VyOiBMb2dnZXI7XG5cblx0Y29uc3RydWN0b3IoXG5cdFx0QEluamVjdChESS5jb25maWcpXG5cdFx0cHJpdmF0ZSBjb25maWc6IENvbmZpZyxcblxuXHRcdEBJbmplY3QoREkubWV0YSlcblx0XHRwcml2YXRlIG1ldGE6IE1pTWV0YSxcblxuXHRcdEBJbmplY3QoREkudXNlcnNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgdXNlcnNSZXBvc2l0b3J5OiBVc2Vyc1JlcG9zaXRvcnksXG5cblx0XHRASW5qZWN0KERJLnVzZXJQcm9maWxlc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSB1c2VyUHJvZmlsZXNSZXBvc2l0b3J5OiBVc2VyUHJvZmlsZXNSZXBvc2l0b3J5LFxuXG5cdFx0QEluamVjdChESS5kcml2ZUZpbGVzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIGRyaXZlRmlsZXNSZXBvc2l0b3J5OiBEcml2ZUZpbGVzUmVwb3NpdG9yeSxcblxuXHRcdEBJbmplY3QoREkuZHJpdmVGb2xkZXJzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIGRyaXZlRm9sZGVyc1JlcG9zaXRvcnk6IERyaXZlRm9sZGVyc1JlcG9zaXRvcnksXG5cblx0XHRwcml2YXRlIGZpbGVJbmZvU2VydmljZTogRmlsZUluZm9TZXJ2aWNlLFxuXHRcdHByaXZhdGUgdXNlckVudGl0eVNlcnZpY2U6IFVzZXJFbnRpdHlTZXJ2aWNlLFxuXHRcdHByaXZhdGUgZHJpdmVGaWxlRW50aXR5U2VydmljZTogRHJpdmVGaWxlRW50aXR5U2VydmljZSxcblx0XHRwcml2YXRlIGlkU2VydmljZTogSWRTZXJ2aWNlLFxuXHRcdHByaXZhdGUgZG93bmxvYWRTZXJ2aWNlOiBEb3dubG9hZFNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBpbnRlcm5hbFN0b3JhZ2VTZXJ2aWNlOiBJbnRlcm5hbFN0b3JhZ2VTZXJ2aWNlLFxuXHRcdHByaXZhdGUgczNTZXJ2aWNlOiBTM1NlcnZpY2UsXG5cdFx0cHJpdmF0ZSBpbWFnZVByb2Nlc3NpbmdTZXJ2aWNlOiBJbWFnZVByb2Nlc3NpbmdTZXJ2aWNlLFxuXHRcdHByaXZhdGUgdmlkZW9Qcm9jZXNzaW5nU2VydmljZTogVmlkZW9Qcm9jZXNzaW5nU2VydmljZSxcblx0XHRwcml2YXRlIGdsb2JhbEV2ZW50U2VydmljZTogR2xvYmFsRXZlbnRTZXJ2aWNlLFxuXHRcdHByaXZhdGUgcXVldWVTZXJ2aWNlOiBRdWV1ZVNlcnZpY2UsXG5cdFx0cHJpdmF0ZSByb2xlU2VydmljZTogUm9sZVNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBtb2RlcmF0aW9uTG9nU2VydmljZTogTW9kZXJhdGlvbkxvZ1NlcnZpY2UsXG5cdFx0cHJpdmF0ZSBkcml2ZUNoYXJ0OiBEcml2ZUNoYXJ0LFxuXHRcdHByaXZhdGUgcGVyVXNlckRyaXZlQ2hhcnQ6IFBlclVzZXJEcml2ZUNoYXJ0LFxuXHRcdHByaXZhdGUgaW5zdGFuY2VDaGFydDogSW5zdGFuY2VDaGFydCxcblx0XHRwcml2YXRlIHV0aWxpdHlTZXJ2aWNlOiBVdGlsaXR5U2VydmljZSxcblx0KSB7XG5cdFx0Y29uc3QgbG9nZ2VyID0gbmV3IExvZ2dlcignZHJpdmUnLCAnYmx1ZScpO1xuXHRcdHRoaXMucmVnaXN0ZXJMb2dnZXIgPSBsb2dnZXIuY3JlYXRlU3ViTG9nZ2VyKCdyZWdpc3RlcicsICd5ZWxsb3cnKTtcblx0XHR0aGlzLmRvd25sb2FkZXJMb2dnZXIgPSBsb2dnZXIuY3JlYXRlU3ViTG9nZ2VyKCdkb3dubG9hZGVyJyk7XG5cdFx0dGhpcy5kZWxldGVMb2dnZXIgPSBsb2dnZXIuY3JlYXRlU3ViTG9nZ2VyKCdkZWxldGUnKTtcblx0fVxuXG5cdC8qKipcblx0ICogU2F2ZSBmaWxlXG5cdCAqIEBwYXJhbSBwYXRoIFBhdGggZm9yIG9yaWdpbmFsXG5cdCAqIEBwYXJhbSBuYW1lIE5hbWUgZm9yIG9yaWdpbmFsIChzaG91bGQgYmUgZXh0ZW50aW9uIGNvcnJlY3RlZClcblx0ICogQHBhcmFtIHR5cGUgQ29udGVudC1UeXBlIGZvciBvcmlnaW5hbFxuXHQgKiBAcGFyYW0gaGFzaCBIYXNoIGZvciBvcmlnaW5hbFxuXHQgKiBAcGFyYW0gc2l6ZSBTaXplIGZvciBvcmlnaW5hbFxuXHQgKi9cblx0QGJpbmRUaGlzXG5cdHByaXZhdGUgYXN5bmMgc2F2ZShmaWxlOiBNaURyaXZlRmlsZSwgcGF0aDogc3RyaW5nLCBuYW1lOiBzdHJpbmcsIHR5cGU6IHN0cmluZywgaGFzaDogc3RyaW5nLCBzaXplOiBudW1iZXIpOiBQcm9taXNlPE1pRHJpdmVGaWxlPiB7XG5cdC8vIHRodW5ibmFpbCwgd2VicHVibGljIOOCkuW/heimgeOBquOCieeUn+aIkFxuXHRcdGNvbnN0IGFsdHMgPSBhd2FpdCB0aGlzLmdlbmVyYXRlQWx0cyhwYXRoLCB0eXBlLCAhZmlsZS51cmkpO1xuXG5cdFx0aWYgKHRoaXMubWV0YS51c2VPYmplY3RTdG9yYWdlKSB7XG5cdFx0Ly8jcmVnaW9uIE9iamVjdFN0b3JhZ2UgcGFyYW1zXG5cdFx0XHRsZXQgW2V4dF0gPSAobmFtZS5tYXRjaCgvXFwuKFthLXpBLVowLTlfLV0rKSQvKSA/PyBbJyddKTtcblxuXHRcdFx0aWYgKGV4dCA9PT0gJycpIHtcblx0XHRcdFx0aWYgKHR5cGUgPT09ICdpbWFnZS9qcGVnJykgZXh0ID0gJy5qcGcnO1xuXHRcdFx0XHRpZiAodHlwZSA9PT0gJ2ltYWdlL3BuZycpIGV4dCA9ICcucG5nJztcblx0XHRcdFx0aWYgKHR5cGUgPT09ICdpbWFnZS93ZWJwJykgZXh0ID0gJy53ZWJwJztcblx0XHRcdFx0aWYgKHR5cGUgPT09ICdpbWFnZS9hdmlmJykgZXh0ID0gJy5hdmlmJztcblx0XHRcdFx0aWYgKHR5cGUgPT09ICdpbWFnZS9hcG5nJykgZXh0ID0gJy5hcG5nJztcblx0XHRcdFx0aWYgKHR5cGUgPT09ICdpbWFnZS92bmQubW96aWxsYS5hcG5nJykgZXh0ID0gJy5hcG5nJztcblx0XHRcdH1cblxuXHRcdFx0Ly8g5ouh5by15a2Q44GL44KJQ29udGVudC1UeXBl44KS6Kit5a6a44GX44Gm44Gd44GG44Gq5oyZ5YuV44KS56S644GZ44Kq44OW44K444Kn44Kv44OI44K544OI44Os44O844K4ICh1cGNsb3VkPykg44KC5a2Y5Zyo44GZ44KL44Gu44Gn44CBXG5cdFx0XHQvLyDoqLHlj6/jgZXjgozjgabjgYTjgovjg5XjgqHjgqTjg6vlvaLlvI/jgafjgZfjgYtVUkzjgavmi6HlvLXlrZDjgpLjgaTjgZHjgarjgYRcblx0XHRcdGlmICghRklMRV9UWVBFX0JST1dTRVJTQUZFLmluY2x1ZGVzKHR5cGUpKSB7XG5cdFx0XHRcdGV4dCA9ICcnO1xuXHRcdFx0fVxuXG5cdFx0XHRjb25zdCBiYXNlVXJsID0gdGhpcy5tZXRhLm9iamVjdFN0b3JhZ2VCYXNlVXJsXG5cdFx0XHRcdD8/IGAkeyB0aGlzLm1ldGEub2JqZWN0U3RvcmFnZVVzZVNTTCA/ICdodHRwcycgOiAnaHR0cCcgfTovLyR7IHRoaXMubWV0YS5vYmplY3RTdG9yYWdlRW5kcG9pbnQgfSR7IHRoaXMubWV0YS5vYmplY3RTdG9yYWdlUG9ydCA/IGA6JHt0aGlzLm1ldGEub2JqZWN0U3RvcmFnZVBvcnR9YCA6ICcnIH0vJHsgdGhpcy5tZXRhLm9iamVjdFN0b3JhZ2VCdWNrZXQgfWA7XG5cblx0XHRcdC8vIGZvciBvcmlnaW5hbFxuXHRcdFx0Y29uc3QgcHJlZml4ID0gdGhpcy5tZXRhLm9iamVjdFN0b3JhZ2VQcmVmaXggPyBgJHt0aGlzLm1ldGEub2JqZWN0U3RvcmFnZVByZWZpeH0vYCA6ICcnO1xuXHRcdFx0Y29uc3Qga2V5ID0gYCR7cHJlZml4fSR7cmFuZG9tVVVJRCgpfSR7ZXh0fWA7XG5cdFx0XHRjb25zdCB1cmwgPSBgJHsgYmFzZVVybCB9LyR7IGtleSB9YDtcblxuXHRcdFx0Ly8gZm9yIGFsdHNcblx0XHRcdGxldCB3ZWJwdWJsaWNLZXk6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuXHRcdFx0bGV0IHdlYnB1YmxpY1VybDogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG5cdFx0XHRsZXQgdGh1bWJuYWlsS2V5OiBzdHJpbmcgfCBudWxsID0gbnVsbDtcblx0XHRcdGxldCB0aHVtYm5haWxVcmw6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuXHRcdFx0Ly8jZW5kcmVnaW9uXG5cblx0XHRcdC8vI3JlZ2lvbiBVcGxvYWRzXG5cdFx0XHR0aGlzLnJlZ2lzdGVyTG9nZ2VyLmluZm8oYHVwbG9hZGluZyBvcmlnaW5hbDogJHtrZXl9YCk7XG5cdFx0XHRjb25zdCB1cGxvYWRzID0gW1xuXHRcdFx0XHR0aGlzLnVwbG9hZChrZXksIGZzLmNyZWF0ZVJlYWRTdHJlYW0ocGF0aCksIHR5cGUsIG51bGwsIG5hbWUpLFxuXHRcdFx0XTtcblxuXHRcdFx0aWYgKGFsdHMud2VicHVibGljKSB7XG5cdFx0XHRcdHdlYnB1YmxpY0tleSA9IGAke3ByZWZpeH13ZWJwdWJsaWMtJHtyYW5kb21VVUlEKCl9LiR7YWx0cy53ZWJwdWJsaWMuZXh0fWA7XG5cdFx0XHRcdHdlYnB1YmxpY1VybCA9IGAkeyBiYXNlVXJsIH0vJHsgd2VicHVibGljS2V5IH1gO1xuXG5cdFx0XHRcdHRoaXMucmVnaXN0ZXJMb2dnZXIuaW5mbyhgdXBsb2FkaW5nIHdlYnB1YmxpYzogJHt3ZWJwdWJsaWNLZXl9YCk7XG5cdFx0XHRcdHVwbG9hZHMucHVzaCh0aGlzLnVwbG9hZCh3ZWJwdWJsaWNLZXksIGFsdHMud2VicHVibGljLmRhdGEsIGFsdHMud2VicHVibGljLnR5cGUsIGFsdHMud2VicHVibGljLmV4dCwgbmFtZSkpO1xuXHRcdFx0fVxuXG5cdFx0XHRpZiAoYWx0cy50aHVtYm5haWwpIHtcblx0XHRcdFx0dGh1bWJuYWlsS2V5ID0gYCR7cHJlZml4fXRodW1ibmFpbC0ke3JhbmRvbVVVSUQoKX0uJHthbHRzLnRodW1ibmFpbC5leHR9YDtcblx0XHRcdFx0dGh1bWJuYWlsVXJsID0gYCR7IGJhc2VVcmwgfS8keyB0aHVtYm5haWxLZXkgfWA7XG5cblx0XHRcdFx0dGhpcy5yZWdpc3RlckxvZ2dlci5pbmZvKGB1cGxvYWRpbmcgdGh1bWJuYWlsOiAke3RodW1ibmFpbEtleX1gKTtcblx0XHRcdFx0dXBsb2Fkcy5wdXNoKHRoaXMudXBsb2FkKHRodW1ibmFpbEtleSwgYWx0cy50aHVtYm5haWwuZGF0YSwgYWx0cy50aHVtYm5haWwudHlwZSwgYWx0cy50aHVtYm5haWwuZXh0LCBgJHtuYW1lfS50aHVtYm5haWxgKSk7XG5cdFx0XHR9XG5cblx0XHRcdGF3YWl0IFByb21pc2UuYWxsKHVwbG9hZHMpO1xuXHRcdFx0Ly8jZW5kcmVnaW9uXG5cblx0XHRcdGZpbGUudXJsID0gdXJsO1xuXHRcdFx0ZmlsZS50aHVtYm5haWxVcmwgPSB0aHVtYm5haWxVcmw7XG5cdFx0XHRmaWxlLndlYnB1YmxpY1VybCA9IHdlYnB1YmxpY1VybDtcblx0XHRcdGZpbGUuYWNjZXNzS2V5ID0ga2V5O1xuXHRcdFx0ZmlsZS50aHVtYm5haWxBY2Nlc3NLZXkgPSB0aHVtYm5haWxLZXk7XG5cdFx0XHRmaWxlLndlYnB1YmxpY0FjY2Vzc0tleSA9IHdlYnB1YmxpY0tleTtcblx0XHRcdGZpbGUud2VicHVibGljVHlwZSA9IGFsdHMud2VicHVibGljPy50eXBlID8/IG51bGw7XG5cdFx0XHRmaWxlLm5hbWUgPSBuYW1lO1xuXHRcdFx0ZmlsZS50eXBlID0gdHlwZTtcblx0XHRcdGZpbGUubWQ1ID0gaGFzaDtcblx0XHRcdGZpbGUuc2l6ZSA9IHNpemU7XG5cdFx0XHRmaWxlLnN0b3JlZEludGVybmFsID0gZmFsc2U7XG5cblx0XHRcdHJldHVybiBhd2FpdCB0aGlzLmRyaXZlRmlsZXNSZXBvc2l0b3J5Lmluc2VydE9uZShmaWxlKTtcblx0XHR9IGVsc2UgeyAvLyB1c2UgaW50ZXJuYWwgc3RvcmFnZVxuXHRcdFx0Y29uc3QgYWNjZXNzS2V5ID0gcmFuZG9tVVVJRCgpO1xuXHRcdFx0Y29uc3QgdGh1bWJuYWlsQWNjZXNzS2V5ID0gJ3RodW1ibmFpbC0nICsgcmFuZG9tVVVJRCgpO1xuXHRcdFx0Y29uc3Qgd2VicHVibGljQWNjZXNzS2V5ID0gJ3dlYnB1YmxpYy0nICsgcmFuZG9tVVVJRCgpO1xuXG5cdFx0XHRjb25zdCB1cmwgPSB0aGlzLmludGVybmFsU3RvcmFnZVNlcnZpY2Uuc2F2ZUZyb21QYXRoKGFjY2Vzc0tleSwgcGF0aCk7XG5cblx0XHRcdGxldCB0aHVtYm5haWxVcmw6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuXHRcdFx0bGV0IHdlYnB1YmxpY1VybDogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG5cblx0XHRcdGlmIChhbHRzLnRodW1ibmFpbCkge1xuXHRcdFx0XHR0aHVtYm5haWxVcmwgPSB0aGlzLmludGVybmFsU3RvcmFnZVNlcnZpY2Uuc2F2ZUZyb21CdWZmZXIodGh1bWJuYWlsQWNjZXNzS2V5LCBhbHRzLnRodW1ibmFpbC5kYXRhKTtcblx0XHRcdFx0dGhpcy5yZWdpc3RlckxvZ2dlci5pbmZvKGB0aHVtYm5haWwgc3RvcmVkOiAke3RodW1ibmFpbEFjY2Vzc0tleX1gKTtcblx0XHRcdH1cblxuXHRcdFx0aWYgKGFsdHMud2VicHVibGljKSB7XG5cdFx0XHRcdHdlYnB1YmxpY1VybCA9IHRoaXMuaW50ZXJuYWxTdG9yYWdlU2VydmljZS5zYXZlRnJvbUJ1ZmZlcih3ZWJwdWJsaWNBY2Nlc3NLZXksIGFsdHMud2VicHVibGljLmRhdGEpO1xuXHRcdFx0XHR0aGlzLnJlZ2lzdGVyTG9nZ2VyLmluZm8oYHdlYiBzdG9yZWQ6ICR7d2VicHVibGljQWNjZXNzS2V5fWApO1xuXHRcdFx0fVxuXG5cdFx0XHRmaWxlLnN0b3JlZEludGVybmFsID0gdHJ1ZTtcblx0XHRcdGZpbGUudXJsID0gdXJsO1xuXHRcdFx0ZmlsZS50aHVtYm5haWxVcmwgPSB0aHVtYm5haWxVcmw7XG5cdFx0XHRmaWxlLndlYnB1YmxpY1VybCA9IHdlYnB1YmxpY1VybDtcblx0XHRcdGZpbGUuYWNjZXNzS2V5ID0gYWNjZXNzS2V5O1xuXHRcdFx0ZmlsZS50aHVtYm5haWxBY2Nlc3NLZXkgPSB0aHVtYm5haWxBY2Nlc3NLZXk7XG5cdFx0XHRmaWxlLndlYnB1YmxpY0FjY2Vzc0tleSA9IHdlYnB1YmxpY0FjY2Vzc0tleTtcblx0XHRcdGZpbGUud2VicHVibGljVHlwZSA9IGFsdHMud2VicHVibGljPy50eXBlID8/IG51bGw7XG5cdFx0XHRmaWxlLm5hbWUgPSBuYW1lO1xuXHRcdFx0ZmlsZS50eXBlID0gdHlwZTtcblx0XHRcdGZpbGUubWQ1ID0gaGFzaDtcblx0XHRcdGZpbGUuc2l6ZSA9IHNpemU7XG5cblx0XHRcdHJldHVybiBhd2FpdCB0aGlzLmRyaXZlRmlsZXNSZXBvc2l0b3J5Lmluc2VydE9uZShmaWxlKTtcblx0XHR9XG5cdH1cblxuXHQvKipcblx0ICogR2VuZXJhdGUgd2VicHVibGljLCB0aHVtYm5haWwsIGV0Y1xuXHQgKiBAcGFyYW0gcGF0aCBQYXRoIGZvciBvcmlnaW5hbFxuXHQgKiBAcGFyYW0gdHlwZSBDb250ZW50LVR5cGUgZm9yIG9yaWdpbmFsXG5cdCAqIEBwYXJhbSBnZW5lcmF0ZVdlYiBHZW5lcmF0ZSB3ZWJwdWJsaWMgb3Igbm90XG5cdCAqL1xuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIGdlbmVyYXRlQWx0cyhwYXRoOiBzdHJpbmcsIHR5cGU6IHN0cmluZywgZ2VuZXJhdGVXZWI6IGJvb2xlYW4pIHtcblx0XHRpZiAodHlwZS5zdGFydHNXaXRoKCd2aWRlby8nKSkge1xuXHRcdFx0aWYgKHRoaXMuY29uZmlnLnZpZGVvVGh1bWJuYWlsR2VuZXJhdG9yICE9IG51bGwpIHtcblx0XHRcdFx0Ly8gdmlkZW9UaHVtYm5haWxHZW5lcmF0b3LjgYzmjIflrprjgZXjgozjgabjgYTjgZ/jgonli5XnlLvjgrXjg6Djg43jgqTjg6vnlJ/miJDjga/jgrnjgq3jg4Pjg5dcblx0XHRcdFx0cmV0dXJuIHtcblx0XHRcdFx0XHR3ZWJwdWJsaWM6IG51bGwsXG5cdFx0XHRcdFx0dGh1bWJuYWlsOiBudWxsLFxuXHRcdFx0XHR9O1xuXHRcdFx0fVxuXG5cdFx0XHR0cnkge1xuXHRcdFx0XHRjb25zdCB0aHVtYm5haWwgPSBhd2FpdCB0aGlzLnZpZGVvUHJvY2Vzc2luZ1NlcnZpY2UuZ2VuZXJhdGVWaWRlb1RodW1ibmFpbChwYXRoKTtcblx0XHRcdFx0cmV0dXJuIHtcblx0XHRcdFx0XHR3ZWJwdWJsaWM6IG51bGwsXG5cdFx0XHRcdFx0dGh1bWJuYWlsLFxuXHRcdFx0XHR9O1xuXHRcdFx0fSBjYXRjaCAoZXJyKSB7XG5cdFx0XHRcdHRoaXMucmVnaXN0ZXJMb2dnZXIud2FybihgR2VuZXJhdGVWaWRlb1RodW1ibmFpbCBmYWlsZWQ6ICR7ZXJyfWApO1xuXHRcdFx0XHRyZXR1cm4ge1xuXHRcdFx0XHRcdHdlYnB1YmxpYzogbnVsbCxcblx0XHRcdFx0XHR0aHVtYm5haWw6IG51bGwsXG5cdFx0XHRcdH07XG5cdFx0XHR9XG5cdFx0fVxuXG5cdFx0aWYgKCFpc01pbWVJbWFnZSh0eXBlLCAnc2hhcnAtY29udmVydGlibGUtaW1hZ2Utd2l0aC1ibXAnKSkge1xuXHRcdFx0dGhpcy5yZWdpc3RlckxvZ2dlci5kZWJ1Zygnd2ViIGltYWdlIGFuZCB0aHVtYm5haWwgbm90IGNyZWF0ZWQgKGNhbm5vdCBjb252ZXJ0IGJ5IHNoYXJwKScpO1xuXHRcdFx0cmV0dXJuIHtcblx0XHRcdFx0d2VicHVibGljOiBudWxsLFxuXHRcdFx0XHR0aHVtYm5haWw6IG51bGwsXG5cdFx0XHR9O1xuXHRcdH1cblxuXHRcdGxldCBpbWc6IHNoYXJwLlNoYXJwIHwgbnVsbCA9IG51bGw7XG5cdFx0bGV0IHNhdGlzZnlXZWJwdWJsaWM6IGJvb2xlYW47XG5cdFx0bGV0IGlzQW5pbWF0ZWQ6IGJvb2xlYW47XG5cblx0XHR0cnkge1xuXHRcdFx0aW1nID0gYXdhaXQgc2hhcnBCbXAocGF0aCwgdHlwZSk7XG5cdFx0XHRjb25zdCBtZXRhZGF0YSA9IGF3YWl0IGltZy5tZXRhZGF0YSgpO1xuXHRcdFx0aXNBbmltYXRlZCA9ICEhKG1ldGFkYXRhLnBhZ2VzICYmIG1ldGFkYXRhLnBhZ2VzID4gMSk7XG5cblx0XHRcdHNhdGlzZnlXZWJwdWJsaWMgPSAhIShcblx0XHRcdFx0dHlwZSAhPT0gJ2ltYWdlL3N2Zyt4bWwnICYmIC8vIHNlY3VyaXR5IHJlYXNvblxuXHRcdFx0XHR0eXBlICE9PSAnaW1hZ2UvYXZpZicgJiYgLy8gbm90IHN1cHBvcnRlZCBieSBNYXN0b2RvbiBhbmQgTVMgRWRnZVxuXHRcdFx0IShtZXRhZGF0YS5leGlmID8/IG1ldGFkYXRhLmlwdGMgPz8gbWV0YWRhdGEueG1wID8/IG1ldGFkYXRhLnRpZmZ0YWdQaG90b3Nob3ApICYmXG5cdFx0XHRtZXRhZGF0YS53aWR0aCAmJiBtZXRhZGF0YS53aWR0aCA8PSAyMDQ4ICYmXG5cdFx0XHRtZXRhZGF0YS5oZWlnaHQgJiYgbWV0YWRhdGEuaGVpZ2h0IDw9IDIwNDhcblx0XHRcdCk7XG5cdFx0fSBjYXRjaCAoZXJyKSB7XG5cdFx0XHR0aGlzLnJlZ2lzdGVyTG9nZ2VyLndhcm4oYHNoYXJwIGZhaWxlZDogJHtlcnJ9YCk7XG5cdFx0XHRyZXR1cm4ge1xuXHRcdFx0XHR3ZWJwdWJsaWM6IG51bGwsXG5cdFx0XHRcdHRodW1ibmFpbDogbnVsbCxcblx0XHRcdH07XG5cdFx0fVxuXG5cdFx0Ly8gI3JlZ2lvbiB3ZWJwdWJsaWNcblx0XHRsZXQgd2VicHVibGljOiBJSW1hZ2UgfCBudWxsID0gbnVsbDtcblxuXHRcdGlmIChnZW5lcmF0ZVdlYiAmJiAhc2F0aXNmeVdlYnB1YmxpYyAmJiAhaXNBbmltYXRlZCkge1xuXHRcdFx0dGhpcy5yZWdpc3RlckxvZ2dlci5pbmZvKCdjcmVhdGluZyB3ZWIgaW1hZ2UnKTtcblxuXHRcdFx0dHJ5IHtcblx0XHRcdFx0aWYgKFsnaW1hZ2UvanBlZycsICdpbWFnZS93ZWJwJywgJ2ltYWdlL2F2aWYnXS5pbmNsdWRlcyh0eXBlKSkge1xuXHRcdFx0XHRcdHdlYnB1YmxpYyA9IGF3YWl0IHRoaXMuaW1hZ2VQcm9jZXNzaW5nU2VydmljZS5jb252ZXJ0U2hhcnBUb1dlYnAoaW1nLCAyMDQ4LCAyMDQ4KTtcblx0XHRcdFx0fSBlbHNlIGlmIChbJ2ltYWdlL3BuZycsICdpbWFnZS9ibXAnLCAnaW1hZ2Uvc3ZnK3htbCddLmluY2x1ZGVzKHR5cGUpKSB7XG5cdFx0XHRcdFx0d2VicHVibGljID0gYXdhaXQgdGhpcy5pbWFnZVByb2Nlc3NpbmdTZXJ2aWNlLmNvbnZlcnRTaGFycFRvUG5nKGltZywgMjA0OCwgMjA0OCk7XG5cdFx0XHRcdH0gZWxzZSB7XG5cdFx0XHRcdFx0dGhpcy5yZWdpc3RlckxvZ2dlci5kZWJ1Zygnd2ViIGltYWdlIG5vdCBjcmVhdGVkIChub3QgYW4gcmVxdWlyZWQgaW1hZ2UpJyk7XG5cdFx0XHRcdH1cblx0XHRcdH0gY2F0Y2ggKGVycikge1xuXHRcdFx0XHR0aGlzLnJlZ2lzdGVyTG9nZ2VyLndhcm4oJ3dlYiBpbWFnZSBub3QgY3JlYXRlZCAoYW4gZXJyb3Igb2NjdXJyZWQpJywgZXJyIGFzIEVycm9yKTtcblx0XHRcdH1cblx0XHR9IGVsc2Uge1xuXHRcdFx0aWYgKHNhdGlzZnlXZWJwdWJsaWMpIHRoaXMucmVnaXN0ZXJMb2dnZXIuaW5mbygnd2ViIGltYWdlIG5vdCBjcmVhdGVkIChvcmlnaW5hbCBzYXRpc2ZpZXMgd2VicHVibGljKScpO1xuXHRcdFx0ZWxzZSBpZiAoaXNBbmltYXRlZCkgdGhpcy5yZWdpc3RlckxvZ2dlci5pbmZvKCd3ZWIgaW1hZ2Ugbm90IGNyZWF0ZWQgKGFuaW1hdGVkIGltYWdlKScpO1xuXHRcdFx0ZWxzZSB0aGlzLnJlZ2lzdGVyTG9nZ2VyLmluZm8oJ3dlYiBpbWFnZSBub3QgY3JlYXRlZCAoZnJvbSByZW1vdGUpJyk7XG5cdFx0fVxuXHRcdC8vICNlbmRyZWdpb24gd2VicHVibGljXG5cblx0XHQvLyAjcmVnaW9uIHRodW1ibmFpbFxuXHRcdGxldCB0aHVtYm5haWw6IElJbWFnZSB8IG51bGwgPSBudWxsO1xuXG5cdFx0dHJ5IHtcblx0XHRcdGlmIChpc0FuaW1hdGVkKSB7XG5cdFx0XHRcdHRodW1ibmFpbCA9IGF3YWl0IHRoaXMuaW1hZ2VQcm9jZXNzaW5nU2VydmljZS5jb252ZXJ0U2hhcnBUb1dlYnAoc2hhcnAocGF0aCwgeyBhbmltYXRlZDogdHJ1ZSB9KSwgMzc0LCAzMTcsIHsgYWxwaGFRdWFsaXR5OiA3MCB9KTtcblx0XHRcdH0gZWxzZSB7XG5cdFx0XHRcdHRodW1ibmFpbCA9IGF3YWl0IHRoaXMuaW1hZ2VQcm9jZXNzaW5nU2VydmljZS5jb252ZXJ0U2hhcnBUb1dlYnAoaW1nLCA0OTgsIDQyMik7XG5cdFx0XHR9XG5cdFx0fSBjYXRjaCAoZXJyKSB7XG5cdFx0XHR0aGlzLnJlZ2lzdGVyTG9nZ2VyLndhcm4oJ3RodW1ibmFpbCBub3QgY3JlYXRlZCAoYW4gZXJyb3Igb2NjdXJyZWQpJywgZXJyIGFzIEVycm9yKTtcblx0XHR9XG5cdFx0Ly8gI2VuZHJlZ2lvbiB0aHVtYm5haWxcblxuXHRcdHJldHVybiB7XG5cdFx0XHR3ZWJwdWJsaWMsXG5cdFx0XHR0aHVtYm5haWwsXG5cdFx0fTtcblx0fVxuXG5cdC8qKlxuXHQgKiBVcGxvYWQgdG8gT2JqZWN0U3RvcmFnZVxuXHQgKi9cblx0QGJpbmRUaGlzXG5cdHByaXZhdGUgYXN5bmMgdXBsb2FkKGtleTogc3RyaW5nLCBzdHJlYW06IGZzLlJlYWRTdHJlYW0gfCBCdWZmZXIsIHR5cGU6IHN0cmluZywgZXh0Pzogc3RyaW5nIHwgbnVsbCwgZmlsZW5hbWU/OiBzdHJpbmcpIHtcblx0XHRpZiAodHlwZSA9PT0gJ2ltYWdlL2FwbmcnKSB0eXBlID0gJ2ltYWdlL3BuZyc7XG5cdFx0aWYgKCFGSUxFX1RZUEVfQlJPV1NFUlNBRkUuaW5jbHVkZXModHlwZSkpIHR5cGUgPSAnYXBwbGljYXRpb24vb2N0ZXQtc3RyZWFtJztcblxuXHRcdGNvbnN0IHBhcmFtcyA9IHtcblx0XHRcdEJ1Y2tldDogdGhpcy5tZXRhLm9iamVjdFN0b3JhZ2VCdWNrZXQsXG5cdFx0XHRLZXk6IGtleSxcblx0XHRcdEJvZHk6IHN0cmVhbSxcblx0XHRcdENvbnRlbnRUeXBlOiB0eXBlLFxuXHRcdFx0Q2FjaGVDb250cm9sOiAnbWF4LWFnZT0zMTUzNjAwMCwgaW1tdXRhYmxlJyxcblx0XHR9IGFzIFB1dE9iamVjdENvbW1hbmRJbnB1dDtcblxuXHRcdGlmIChmaWxlbmFtZSkgcGFyYW1zLkNvbnRlbnREaXNwb3NpdGlvbiA9IGNvbnRlbnREaXNwb3NpdGlvbihcblx0XHRcdCdpbmxpbmUnLFxuXHRcdFx0Ly8g5ouh5by15a2Q44GL44KJQ29udGVudC1UeXBl44KS6Kit5a6a44GX44Gm44Gd44GG44Gq5oyZ5YuV44KS56S644GZ44Kq44OW44K444Kn44Kv44OI44K544OI44Os44O844K4ICh1cGNsb3VkPykg44KC5a2Y5Zyo44GZ44KL44Gu44Gn44CBXG5cdFx0XHQvLyDoqLHlj6/jgZXjgozjgabjgYTjgovjg5XjgqHjgqTjg6vlvaLlvI/jgafjgZfjgYvmi6HlvLXlrZDjgpLjgaTjgZHjgarjgYRcblx0XHRcdGV4dCA/IGNvcnJlY3RGaWxlbmFtZShmaWxlbmFtZSwgZXh0KSA6IGZpbGVuYW1lLFxuXHRcdCk7XG5cdFx0aWYgKHRoaXMubWV0YS5vYmplY3RTdG9yYWdlU2V0UHVibGljUmVhZCkgcGFyYW1zLkFDTCA9ICdwdWJsaWMtcmVhZCc7XG5cblx0XHRhd2FpdCB0aGlzLnMzU2VydmljZS51cGxvYWQodGhpcy5tZXRhLCBwYXJhbXMpXG5cdFx0XHQudGhlbihcblx0XHRcdFx0cmVzdWx0ID0+IHtcblx0XHRcdFx0XHRpZiAoJ0J1Y2tldCcgaW4gcmVzdWx0KSB7IC8vIENvbXBsZXRlTXVsdGlwYXJ0VXBsb2FkQ29tbWFuZE91dHB1dFxuXHRcdFx0XHRcdFx0dGhpcy5yZWdpc3RlckxvZ2dlci5kZWJ1ZyhgVXBsb2FkZWQ6ICR7cmVzdWx0LkJ1Y2tldH0vJHtyZXN1bHQuS2V5fSA9PiAke3Jlc3VsdC5Mb2NhdGlvbn1gKTtcblx0XHRcdFx0XHR9IGVsc2UgeyAvLyBBYm9ydE11bHRpcGFydFVwbG9hZENvbW1hbmRPdXRwdXRcblx0XHRcdFx0XHRcdHRoaXMucmVnaXN0ZXJMb2dnZXIuZXJyb3IoYFVwbG9hZCBSZXN1bHQgQWJvcnRlZDoga2V5ID0gJHtrZXl9LCBmaWxlbmFtZSA9ICR7ZmlsZW5hbWV9YCk7XG5cdFx0XHRcdFx0fVxuXHRcdFx0XHR9KVxuXHRcdFx0LmNhdGNoKFxuXHRcdFx0XHRlcnIgPT4ge1xuXHRcdFx0XHRcdHRoaXMucmVnaXN0ZXJMb2dnZXIuZXJyb3IoYFVwbG9hZCBGYWlsZWQ6IGtleSA9ICR7a2V5fSwgZmlsZW5hbWUgPSAke2ZpbGVuYW1lfWAsIGVycik7XG5cdFx0XHRcdH0sXG5cdFx0XHQpO1xuXHR9XG5cblx0Ly8gRXhwaXJlIG9sZGVzdCBmaWxlICh3aXRob3V0IGF2YXRhciBvciBiYW5uZXIpIG9mIHJlbW90ZSB1c2VyXG5cdEBiaW5kVGhpc1xuXHRwcml2YXRlIGFzeW5jIGV4cGlyZU9sZEZpbGUodXNlcjogTWlSZW1vdGVVc2VyLCBkcml2ZUNhcGFjaXR5OiBudW1iZXIpIHtcblx0XHRjb25zdCBxID0gdGhpcy5kcml2ZUZpbGVzUmVwb3NpdG9yeS5jcmVhdGVRdWVyeUJ1aWxkZXIoJ2ZpbGUnKVxuXHRcdFx0LndoZXJlKCdmaWxlLnVzZXJJZCA9IDp1c2VySWQnLCB7IHVzZXJJZDogdXNlci5pZCB9KVxuXHRcdFx0LmFuZFdoZXJlKCdmaWxlLmlzTGluayA9IEZBTFNFJyk7XG5cblx0XHRpZiAodXNlci5hdmF0YXJJZCkge1xuXHRcdFx0cS5hbmRXaGVyZSgnZmlsZS5pZCAhPSA6YXZhdGFySWQnLCB7IGF2YXRhcklkOiB1c2VyLmF2YXRhcklkIH0pO1xuXHRcdH1cblxuXHRcdGlmICh1c2VyLmJhbm5lcklkKSB7XG5cdFx0XHRxLmFuZFdoZXJlKCdmaWxlLmlkICE9IDpiYW5uZXJJZCcsIHsgYmFubmVySWQ6IHVzZXIuYmFubmVySWQgfSk7XG5cdFx0fVxuXG5cdFx0Ly9UaGlzIHNlbGV0ZSBpcyBoYXJkIGNvZGVkLCBiZSBjYXJlZnVsIGlmIGNoYW5nZSBkYXRhYmFzZSBzY2hlbWFcblx0XHRxLmFkZFNlbGVjdCgnU1VNKFwiZmlsZVwiLlwic2l6ZVwiKSBPVkVSIChPUkRFUiBCWSBcImZpbGVcIi5cImlkXCIgREVTQyBST1dTIEJFVFdFRU4gVU5CT1VOREVEIFBSRUNFRElORyBBTkQgQ1VSUkVOVCBST1cpJywgJ2FjY191c2FnZScpO1xuXHRcdHEub3JkZXJCeSgnZmlsZS5pZCcsICdBU0MnKTtcblxuXHRcdGNvbnN0IGZpbGVMaXN0ID0gYXdhaXQgcS5nZXRSYXdNYW55KCk7XG5cdFx0Y29uc3QgZXhjZWVkRmlsZUlkcyA9IGZpbGVMaXN0LmZpbHRlcigoeDogYW55KSA9PiB4LmFjY191c2FnZSA+IGRyaXZlQ2FwYWNpdHkpLm1hcCgoeDogYW55KSA9PiB4LmZpbGVfaWQpO1xuXG5cdFx0Zm9yIChjb25zdCBmaWxlSWQgb2YgZXhjZWVkRmlsZUlkcykge1xuXHRcdFx0Y29uc3QgZmlsZSA9IGF3YWl0IHRoaXMuZHJpdmVGaWxlc1JlcG9zaXRvcnkuZmluZE9uZUJ5KHsgaWQ6IGZpbGVJZCB9KTtcblx0XHRcdGlmIChmaWxlID09IG51bGwpIGNvbnRpbnVlO1xuXHRcdFx0dGhpcy5kZWxldGVGaWxlKGZpbGUsIHRydWUpO1xuXHRcdH1cblx0fVxuXG5cdC8qKlxuXHQgKiBBZGQgZmlsZSB0byBkcml2ZVxuXHQgKlxuXHQgKi9cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyBhZGRGaWxlKHtcblx0XHR1c2VyLFxuXHRcdHBhdGgsXG5cdFx0bmFtZSA9IG51bGwsXG5cdFx0Y29tbWVudCA9IG51bGwsXG5cdFx0Zm9sZGVySWQgPSBudWxsLFxuXHRcdGZvcmNlID0gZmFsc2UsXG5cdFx0aXNMaW5rID0gZmFsc2UsXG5cdFx0dXJsID0gbnVsbCxcblx0XHR1cmkgPSBudWxsLFxuXHRcdHNlbnNpdGl2ZSA9IG51bGwsXG5cdFx0cmVxdWVzdElwID0gbnVsbCxcblx0XHRyZXF1ZXN0SGVhZGVycyA9IG51bGwsXG5cdFx0ZXh0ID0gbnVsbCxcblx0fTogQWRkRmlsZUFyZ3MpOiBQcm9taXNlPE1pRHJpdmVGaWxlPiB7XG5cdFx0bGV0IHNraXBOc2Z3Q2hlY2sgPSBmYWxzZTtcblx0XHRjb25zdCB1c2VyUm9sZU5TRlcgPSB1c2VyICYmIChhd2FpdCB0aGlzLnJvbGVTZXJ2aWNlLmdldFVzZXJQb2xpY2llcyh1c2VyLmlkKSkuYWx3YXlzTWFya05zZnc7XG5cdFx0aWYgKHVzZXIgPT0gbnVsbCkge1xuXHRcdFx0c2tpcE5zZndDaGVjayA9IHRydWU7XG5cdFx0fSBlbHNlIGlmICh1c2VyUm9sZU5TRlcpIHtcblx0XHRcdHNraXBOc2Z3Q2hlY2sgPSB0cnVlO1xuXHRcdH1cblx0XHRpZiAodGhpcy5tZXRhLnNlbnNpdGl2ZU1lZGlhRGV0ZWN0aW9uID09PSAnbm9uZScpIHNraXBOc2Z3Q2hlY2sgPSB0cnVlO1xuXHRcdGlmICh1c2VyICYmIHRoaXMubWV0YS5zZW5zaXRpdmVNZWRpYURldGVjdGlvbiA9PT0gJ2xvY2FsJyAmJiB0aGlzLnVzZXJFbnRpdHlTZXJ2aWNlLmlzUmVtb3RlVXNlcih1c2VyKSkgc2tpcE5zZndDaGVjayA9IHRydWU7XG5cdFx0aWYgKHVzZXIgJiYgdGhpcy5tZXRhLnNlbnNpdGl2ZU1lZGlhRGV0ZWN0aW9uID09PSAncmVtb3RlJyAmJiB0aGlzLnVzZXJFbnRpdHlTZXJ2aWNlLmlzTG9jYWxVc2VyKHVzZXIpKSBza2lwTnNmd0NoZWNrID0gdHJ1ZTtcblxuXHRcdGNvbnN0IGluZm8gPSBhd2FpdCB0aGlzLmZpbGVJbmZvU2VydmljZS5nZXRGaWxlSW5mbyhwYXRoLCB7XG5cdFx0XHRmaWxlTmFtZTogbmFtZSxcblx0XHRcdHNraXBTZW5zaXRpdmVEZXRlY3Rpb246IHNraXBOc2Z3Q2hlY2ssXG5cdFx0XHRzZW5zaXRpdmVUaHJlc2hvbGQ6IC8vIOaEn+W6puOBjOmrmOOBhOOBu+OBqeOBl+OBjeOBhOWApOOBr+S9juOBj+OBmeOCi+OBk+OBqOOBq+OBquOCi1xuXHRcdFx0XHR0aGlzLm1ldGEuc2Vuc2l0aXZlTWVkaWFEZXRlY3Rpb25TZW5zaXRpdml0eSA9PT0gJ3ZlcnlIaWdoJyA/IDAuMSA6XG5cdFx0XHRcdHRoaXMubWV0YS5zZW5zaXRpdmVNZWRpYURldGVjdGlvblNlbnNpdGl2aXR5ID09PSAnaGlnaCcgPyAwLjMgOlxuXHRcdFx0XHR0aGlzLm1ldGEuc2Vuc2l0aXZlTWVkaWFEZXRlY3Rpb25TZW5zaXRpdml0eSA9PT0gJ2xvdycgPyAwLjcgOlxuXHRcdFx0XHR0aGlzLm1ldGEuc2Vuc2l0aXZlTWVkaWFEZXRlY3Rpb25TZW5zaXRpdml0eSA9PT0gJ3ZlcnlMb3cnID8gMC45IDpcblx0XHRcdFx0MC41LFxuXHRcdFx0c2Vuc2l0aXZlVGhyZXNob2xkRm9yUG9ybjogMC43NSxcblx0XHRcdGVuYWJsZVNlbnNpdGl2ZU1lZGlhRGV0ZWN0aW9uRm9yVmlkZW9zOiB0aGlzLm1ldGEuZW5hYmxlU2Vuc2l0aXZlTWVkaWFEZXRlY3Rpb25Gb3JWaWRlb3MsXG5cdFx0fSk7XG5cdFx0dGhpcy5yZWdpc3RlckxvZ2dlci5pbmZvKGAke0pTT04uc3RyaW5naWZ5KGluZm8pfWApO1xuXG5cdFx0Ly8g54++54q2IGZhbHNlIHBvc2l0aXZlIOOBjOWkmuOBmeOBjuOBpuWun+eUqOOBq+iAkOOBiOOBquOBhFxuXHRcdC8vaWYgKGluZm8ucG9ybiAmJiB0aGlzLm1ldGEuZGlzYWxsb3dVcGxvYWRXaGVuUHJlZGljdGVkQXNQb3JuKSB7XG5cdFx0Ly9cdHRocm93IG5ldyBJZGVudGlmaWFibGVFcnJvcignMjgyZjc3YmYtNTgxNi00ZjcyLTkyNjQtYWExNGQ4MjYxYTIxJywgJ0RldGVjdGVkIGFzIHBvcm4uJyk7XG5cdFx0Ly99XG5cblx0XHQvLyBkZXRlY3QgbmFtZVxuXHRcdGNvbnN0IGRldGVjdGVkTmFtZSA9IGNvcnJlY3RGaWxlbmFtZShcblx0XHRcdC8vIERyaXZlRmlsZS5uYW1l44GvMjU25paH5a2XLCB2YWxpZGF0ZUZpbGVOYW1l44GvMjAw5paH5a2X5Yi26ZmQ44Gn44GC44KL44Gf44KB44CBXG5cdFx0XHQvLyBleHTjgpLku5jliqDjgZfjgabjg4fjg7zjgr/jg5njg7zjgrnjga7mloflrZfmlbDliLbpmZDjgavlvZPjgZ/jgovjgZPjgajjga/jgb7jgZrjgarjgYRcblx0XHRcdChuYW1lICYmIHRoaXMuZHJpdmVGaWxlRW50aXR5U2VydmljZS52YWxpZGF0ZUZpbGVOYW1lKG5hbWUpKSA/IG5hbWUgOiAndW50aXRsZWQnLFxuXHRcdFx0ZXh0ID8/IGluZm8udHlwZS5leHQsXG5cdFx0KTtcblxuXHRcdGlmICh1c2VyICYmICFmb3JjZSkge1xuXHRcdC8vIENoZWNrIGlmIHRoZXJlIGlzIGEgZmlsZSB3aXRoIHRoZSBzYW1lIGhhc2hcblx0XHRcdGNvbnN0IG1hdGNoZWQgPSBhd2FpdCB0aGlzLmRyaXZlRmlsZXNSZXBvc2l0b3J5LmZpbmRPbmVCeSh7XG5cdFx0XHRcdG1kNTogaW5mby5tZDUsXG5cdFx0XHRcdHVzZXJJZDogdXNlci5pZCxcblx0XHRcdH0pO1xuXG5cdFx0XHRpZiAobWF0Y2hlZCkge1xuXHRcdFx0XHR0aGlzLnJlZ2lzdGVyTG9nZ2VyLmluZm8oYGZpbGUgd2l0aCBzYW1lIGhhc2ggaXMgZm91bmQ6ICR7bWF0Y2hlZC5pZH1gKTtcblx0XHRcdFx0aWYgKHNlbnNpdGl2ZSAmJiAhbWF0Y2hlZC5pc1NlbnNpdGl2ZSkge1xuXHRcdFx0XHRcdC8vIFRoZSBmaWxlIGlzIGZlZGVyYXRlZCBhcyBzZW5zaXRpdmUgZm9yIHRoaXMgdGltZSwgYnV0IHdhcyBmZWRlcmF0ZWQgYXMgbm9uLXNlbnNpdGl2ZSBiZWZvcmUuXG5cdFx0XHRcdFx0Ly8gVGhlcmVmb3JlLCB1cGRhdGUgdGhlIGZpbGUgdG8gc2Vuc2l0aXZlLlxuXHRcdFx0XHRcdGF3YWl0IHRoaXMuZHJpdmVGaWxlc1JlcG9zaXRvcnkudXBkYXRlKHsgaWQ6IG1hdGNoZWQuaWQgfSwgeyBpc1NlbnNpdGl2ZTogdHJ1ZSB9KTtcblx0XHRcdFx0XHRtYXRjaGVkLmlzU2Vuc2l0aXZlID0gdHJ1ZTtcblx0XHRcdFx0fVxuXHRcdFx0XHRyZXR1cm4gbWF0Y2hlZDtcblx0XHRcdH1cblx0XHR9XG5cblx0XHR0aGlzLnJlZ2lzdGVyTG9nZ2VyLmRlYnVnKGBBREQgRFJJVkUgRklMRTogdXNlciAke3VzZXI/LmlkID8/ICdub3Qgc2V0J30sIG5hbWUgJHtkZXRlY3RlZE5hbWV9LCB0bXAgJHtwYXRofWApO1xuXG5cdFx0Ly8jcmVnaW9uIENoZWNrIGRyaXZlIHVzYWdlIGFuZCBtaW1lIHR5cGVcblx0XHRpZiAodXNlciAhPSBudWxsICYmICFpc0xpbmspIHtcblx0XHRcdGNvbnN0IGlzTG9jYWxVc2VyID0gdGhpcy51c2VyRW50aXR5U2VydmljZS5pc0xvY2FsVXNlcih1c2VyKTtcblx0XHRcdGNvbnN0IGlzTW9kZXJhdG9yID0gaXNMb2NhbFVzZXIgPyBhd2FpdCB0aGlzLnJvbGVTZXJ2aWNlLmlzTW9kZXJhdG9yKHVzZXIpIDogZmFsc2U7XG5cdFx0XHRpZiAoIWlzTW9kZXJhdG9yKSB7XG5cdFx0XHRcdGNvbnN0IHBvbGljaWVzID0gYXdhaXQgdGhpcy5yb2xlU2VydmljZS5nZXRVc2VyUG9saWNpZXModXNlci5pZCk7XG5cblx0XHRcdFx0Y29uc3QgYWxsb3dlZE1pbWVUeXBlcyA9IHBvbGljaWVzLnVwbG9hZGFibGVGaWxlVHlwZXM7XG5cdFx0XHRcdGNvbnN0IGlzQWxsb3dlZCA9IGFsbG93ZWRNaW1lVHlwZXMuc29tZSgobWltZVR5cGUpID0+IHtcblx0XHRcdFx0XHRpZiAobWltZVR5cGUgPT09ICcqJyB8fCBtaW1lVHlwZSA9PT0gJyovKicpIHJldHVybiB0cnVlO1xuXHRcdFx0XHRcdGlmIChtaW1lVHlwZS5lbmRzV2l0aCgnLyonKSkgcmV0dXJuIGluZm8udHlwZS5taW1lLnN0YXJ0c1dpdGgobWltZVR5cGUuc2xpY2UoMCwgLTEpKTtcblx0XHRcdFx0XHRyZXR1cm4gaW5mby50eXBlLm1pbWUgPT09IG1pbWVUeXBlO1xuXHRcdFx0XHR9KTtcblx0XHRcdFx0aWYgKCFpc0FsbG93ZWQpIHtcblx0XHRcdFx0XHR0aHJvdyBuZXcgSWRlbnRpZmlhYmxlRXJyb3IoJ2JkNzFjNjAxLWY5YjAtNDgwOC05MTM3LWEzMzA2NDdjZWQ5YicsIGBVbmFsbG93ZWQgZmlsZSB0eXBlOiAke2luZm8udHlwZS5taW1lfWApO1xuXHRcdFx0XHR9XG5cblx0XHRcdFx0Y29uc3QgZHJpdmVDYXBhY2l0eSA9IDEwMjQgKiAxMDI0ICogcG9saWNpZXMuZHJpdmVDYXBhY2l0eU1iO1xuXHRcdFx0XHRjb25zdCBtYXhGaWxlU2l6ZSA9IDEwMjQgKiAxMDI0ICogcG9saWNpZXMubWF4RmlsZVNpemVNYjtcblxuXHRcdFx0XHRpZiAobWF4RmlsZVNpemUgPCBpbmZvLnNpemUpIHtcblx0XHRcdFx0XHRpZiAoaXNMb2NhbFVzZXIpIHtcblx0XHRcdFx0XHRcdHRocm93IG5ldyBJZGVudGlmaWFibGVFcnJvcignZjllNGU1ZjMtNGRmNC00MGI1LWI0MDAtZjIzNjk0NWY3MDczJywgJ01heCBmaWxlIHNpemUgZXhjZWVkZWQuJyk7XG5cdFx0XHRcdFx0fVxuXHRcdFx0XHR9XG5cblx0XHRcdFx0Y29uc3QgdXNhZ2UgPSBhd2FpdCB0aGlzLmRyaXZlRmlsZUVudGl0eVNlcnZpY2UuY2FsY0RyaXZlVXNhZ2VPZih1c2VyKTtcblxuXHRcdFx0XHR0aGlzLnJlZ2lzdGVyTG9nZ2VyLmRlYnVnKCdkcml2ZSBjYXBhY2l0eSBvdmVycmlkZSBhcHBsaWVkJyk7XG5cdFx0XHRcdHRoaXMucmVnaXN0ZXJMb2dnZXIuZGVidWcoYG92ZXJyaWRlQ2FwOiAke2RyaXZlQ2FwYWNpdHl9Ynl0ZXMsIHVzYWdlOiAke3VzYWdlfWJ5dGVzLCB1K3M6ICR7dXNhZ2UgKyBpbmZvLnNpemV9Ynl0ZXNgKTtcblxuXHRcdFx0XHQvLyBJZiB1c2FnZSBsaW1pdCBleGNlZWRlZFxuXHRcdFx0XHRpZiAoZHJpdmVDYXBhY2l0eSA8IHVzYWdlICsgaW5mby5zaXplKSB7XG5cdFx0XHRcdFx0aWYgKGlzTG9jYWxVc2VyKSB7XG5cdFx0XHRcdFx0XHR0aHJvdyBuZXcgSWRlbnRpZmlhYmxlRXJyb3IoJ2M2MjQ0ZWQyLWEzOWEtNGUxYy1iZjkzLWYwZmJkNzc2NGZhNicsICdObyBmcmVlIHNwYWNlLicpO1xuXHRcdFx0XHRcdH1cblx0XHRcdFx0XHRhd2FpdCB0aGlzLmV4cGlyZU9sZEZpbGUoYXdhaXQgdGhpcy51c2Vyc1JlcG9zaXRvcnkuZmluZE9uZUJ5T3JGYWlsKHsgaWQ6IHVzZXIuaWQgfSkgYXMgTWlSZW1vdGVVc2VyLCBkcml2ZUNhcGFjaXR5IC0gaW5mby5zaXplKTtcblx0XHRcdFx0fVxuXHRcdFx0fVxuXHRcdH1cblx0XHQvLyNlbmRyZWdpb25cblxuXHRcdGNvbnN0IGZldGNoRm9sZGVyID0gYXN5bmMgKCkgPT4ge1xuXHRcdFx0aWYgKCFmb2xkZXJJZCkge1xuXHRcdFx0XHRyZXR1cm4gbnVsbDtcblx0XHRcdH1cblxuXHRcdFx0Y29uc3QgZHJpdmVGb2xkZXIgPSBhd2FpdCB0aGlzLmRyaXZlRm9sZGVyc1JlcG9zaXRvcnkuZmluZE9uZUJ5KHtcblx0XHRcdFx0aWQ6IGZvbGRlcklkLFxuXHRcdFx0XHR1c2VySWQ6IHVzZXIgPyB1c2VyLmlkIDogSXNOdWxsKCksXG5cdFx0XHR9KTtcblxuXHRcdFx0aWYgKGRyaXZlRm9sZGVyID09IG51bGwpIHRocm93IG5ldyBFcnJvcignZm9sZGVyLW5vdC1mb3VuZCcpO1xuXG5cdFx0XHRyZXR1cm4gZHJpdmVGb2xkZXI7XG5cdFx0fTtcblxuXHRcdGNvbnN0IHByb3BlcnRpZXM6IHtcblx0XHRcdHdpZHRoPzogbnVtYmVyO1xuXHRcdFx0aGVpZ2h0PzogbnVtYmVyO1xuXHRcdFx0b3JpZW50YXRpb24/OiBudW1iZXI7XG5cdFx0fSA9IHt9O1xuXG5cdFx0aWYgKGluZm8ud2lkdGgpIHtcblx0XHRcdHByb3BlcnRpZXNbJ3dpZHRoJ10gPSBpbmZvLndpZHRoO1xuXHRcdFx0cHJvcGVydGllc1snaGVpZ2h0J10gPSBpbmZvLmhlaWdodDtcblx0XHR9XG5cdFx0aWYgKGluZm8ub3JpZW50YXRpb24gIT0gbnVsbCkge1xuXHRcdFx0cHJvcGVydGllc1snb3JpZW50YXRpb24nXSA9IGluZm8ub3JpZW50YXRpb247XG5cdFx0fVxuXG5cdFx0Y29uc3QgcHJvZmlsZSA9IHVzZXIgPyBhd2FpdCB0aGlzLnVzZXJQcm9maWxlc1JlcG9zaXRvcnkuZmluZE9uZUJ5KHsgdXNlcklkOiB1c2VyLmlkIH0pIDogbnVsbDtcblxuXHRcdGNvbnN0IGZvbGRlciA9IGF3YWl0IGZldGNoRm9sZGVyKCk7XG5cblx0XHRsZXQgZmlsZSA9IG5ldyBNaURyaXZlRmlsZSgpO1xuXHRcdGZpbGUuaWQgPSB0aGlzLmlkU2VydmljZS5nZW4oKTtcblx0XHRmaWxlLnVzZXJJZCA9IHVzZXIgPyB1c2VyLmlkIDogbnVsbDtcblx0XHRmaWxlLnVzZXJIb3N0ID0gdXNlciA/IHVzZXIuaG9zdCA6IG51bGw7XG5cdFx0ZmlsZS5mb2xkZXJJZCA9IGZvbGRlciAhPT0gbnVsbCA/IGZvbGRlci5pZCA6IG51bGw7XG5cdFx0ZmlsZS5jb21tZW50ID0gY29tbWVudDtcblx0XHRmaWxlLnByb3BlcnRpZXMgPSBwcm9wZXJ0aWVzO1xuXHRcdGZpbGUuYmx1cmhhc2ggPSBpbmZvLmJsdXJoYXNoID8/IG51bGw7XG5cdFx0ZmlsZS5pc0xpbmsgPSBpc0xpbms7XG5cdFx0ZmlsZS5yZXF1ZXN0SXAgPSByZXF1ZXN0SXA7XG5cdFx0ZmlsZS5yZXF1ZXN0SGVhZGVycyA9IHJlcXVlc3RIZWFkZXJzO1xuXHRcdGZpbGUubWF5YmVTZW5zaXRpdmUgPSBpbmZvLnNlbnNpdGl2ZTtcblx0XHRmaWxlLm1heWJlUG9ybiA9IGluZm8ucG9ybjtcblx0XHRmaWxlLmlzU2Vuc2l0aXZlID0gdXNlclxuXHRcdFx0PyB0aGlzLnVzZXJFbnRpdHlTZXJ2aWNlLmlzTG9jYWxVc2VyKHVzZXIpICYmIHByb2ZpbGUhLmFsd2F5c01hcmtOc2Z3ID8gdHJ1ZSA6XG5cdFx0XHRzZW5zaXRpdmUgPz8gZmFsc2Vcblx0XHRcdDogZmFsc2U7XG5cblx0XHRpZiAodXNlciAmJiB0aGlzLnV0aWxpdHlTZXJ2aWNlLmlzTWVkaWFTaWxlbmNlZEhvc3QodGhpcy5tZXRhLm1lZGlhU2lsZW5jZWRIb3N0cywgdXNlci5ob3N0KSkgZmlsZS5pc1NlbnNpdGl2ZSA9IHRydWU7XG5cdFx0aWYgKGluZm8uc2Vuc2l0aXZlICYmIHByb2ZpbGUhLmF1dG9TZW5zaXRpdmUpIGZpbGUuaXNTZW5zaXRpdmUgPSB0cnVlO1xuXHRcdGlmIChpbmZvLnNlbnNpdGl2ZSAmJiB0aGlzLm1ldGEuc2V0U2Vuc2l0aXZlRmxhZ0F1dG9tYXRpY2FsbHkpIGZpbGUuaXNTZW5zaXRpdmUgPSB0cnVlO1xuXHRcdGlmICh1c2VyUm9sZU5TRlcpIGZpbGUuaXNTZW5zaXRpdmUgPSB0cnVlO1xuXG5cdFx0aWYgKHVybCAhPT0gbnVsbCkge1xuXHRcdFx0ZmlsZS5zcmMgPSB1cmw7XG5cblx0XHRcdGlmIChpc0xpbmspIHtcblx0XHRcdFx0ZmlsZS51cmwgPSB1cmw7XG5cdFx0XHRcdC8vIOODreODvOOCq+ODq+ODl+ODreOCreOCt+eUqFxuXHRcdFx0XHRmaWxlLmFjY2Vzc0tleSA9IHJhbmRvbVVVSUQoKTtcblx0XHRcdFx0ZmlsZS50aHVtYm5haWxBY2Nlc3NLZXkgPSAndGh1bWJuYWlsLScgKyByYW5kb21VVUlEKCk7XG5cdFx0XHRcdGZpbGUud2VicHVibGljQWNjZXNzS2V5ID0gJ3dlYnB1YmxpYy0nICsgcmFuZG9tVVVJRCgpO1xuXHRcdFx0fVxuXHRcdH1cblxuXHRcdGlmICh1cmkgIT09IG51bGwpIHtcblx0XHRcdGZpbGUudXJpID0gdXJpO1xuXHRcdH1cblxuXHRcdGlmIChpc0xpbmspIHtcblx0XHRcdHRyeSB7XG5cdFx0XHRcdGZpbGUuc2l6ZSA9IDA7XG5cdFx0XHRcdGZpbGUubWQ1ID0gaW5mby5tZDU7XG5cdFx0XHRcdGZpbGUubmFtZSA9IGRldGVjdGVkTmFtZTtcblx0XHRcdFx0ZmlsZS50eXBlID0gaW5mby50eXBlLm1pbWU7XG5cdFx0XHRcdGZpbGUuc3RvcmVkSW50ZXJuYWwgPSBmYWxzZTtcblxuXHRcdFx0XHRmaWxlID0gYXdhaXQgdGhpcy5kcml2ZUZpbGVzUmVwb3NpdG9yeS5pbnNlcnRPbmUoZmlsZSk7XG5cdFx0XHR9IGNhdGNoIChlcnIpIHtcblx0XHRcdC8vIGR1cGxpY2F0ZSBrZXkgZXJyb3IgKHdoZW4gYWxyZWFkeSByZWdpc3RlcmVkKVxuXHRcdFx0XHRpZiAoaXNEdXBsaWNhdGVLZXlWYWx1ZUVycm9yKGVycikpIHtcblx0XHRcdFx0XHR0aGlzLnJlZ2lzdGVyTG9nZ2VyLmluZm8oYGFscmVhZHkgcmVnaXN0ZXJlZCAke2ZpbGUudXJpfWApO1xuXG5cdFx0XHRcdFx0ZmlsZSA9IGF3YWl0IHRoaXMuZHJpdmVGaWxlc1JlcG9zaXRvcnkuZmluZE9uZUJ5KHtcblx0XHRcdFx0XHRcdHVyaTogZmlsZS51cmkhLFxuXHRcdFx0XHRcdFx0dXNlcklkOiB1c2VyID8gdXNlci5pZCA6IElzTnVsbCgpLFxuXHRcdFx0XHRcdH0pIGFzIE1pRHJpdmVGaWxlO1xuXHRcdFx0XHR9IGVsc2Uge1xuXHRcdFx0XHRcdHRoaXMucmVnaXN0ZXJMb2dnZXIuZXJyb3IoZXJyIGFzIEVycm9yKTtcblx0XHRcdFx0XHR0aHJvdyBlcnI7XG5cdFx0XHRcdH1cblx0XHRcdH1cblx0XHR9IGVsc2Uge1xuXHRcdFx0ZmlsZSA9IGF3YWl0ICh0aGlzLnNhdmUoZmlsZSwgcGF0aCwgZGV0ZWN0ZWROYW1lLCBpbmZvLnR5cGUubWltZSwgaW5mby5tZDUsIGluZm8uc2l6ZSkpO1xuXHRcdH1cblxuXHRcdHRoaXMucmVnaXN0ZXJMb2dnZXIuc3VjYyhgZHJpdmUgZmlsZSBoYXMgYmVlbiBjcmVhdGVkICR7ZmlsZS5pZH1gKTtcblxuXHRcdGlmICh1c2VyKSB7XG5cdFx0XHR0aGlzLmRyaXZlRmlsZUVudGl0eVNlcnZpY2UucGFjayhmaWxlLCB7IHNlbGY6IHRydWUgfSkudGhlbihwYWNrZWRGaWxlID0+IHtcblx0XHRcdFx0Ly8gUHVibGlzaCBkcml2ZUZpbGVDcmVhdGVkIGV2ZW50XG5cdFx0XHRcdHRoaXMuZ2xvYmFsRXZlbnRTZXJ2aWNlLnB1Ymxpc2hNYWluU3RyZWFtKHVzZXIuaWQsICdkcml2ZUZpbGVDcmVhdGVkJywgcGFja2VkRmlsZSk7XG5cdFx0XHRcdHRoaXMuZ2xvYmFsRXZlbnRTZXJ2aWNlLnB1Ymxpc2hEcml2ZVN0cmVhbSh1c2VyLmlkLCAnZmlsZUNyZWF0ZWQnLCBwYWNrZWRGaWxlKTtcblx0XHRcdH0pO1xuXHRcdH1cblxuXHRcdHRoaXMuZHJpdmVDaGFydC51cGRhdGUoZmlsZSwgdHJ1ZSk7XG5cdFx0aWYgKGZpbGUudXNlckhvc3QgPT0gbnVsbCkge1xuXHRcdFx0Ly8g44Ot44O844Kr44Or44Om44O844K244O844Gu44G/XG5cdFx0XHR0aGlzLnBlclVzZXJEcml2ZUNoYXJ0LnVwZGF0ZShmaWxlLCB0cnVlKTtcblx0XHR9IGVsc2Uge1xuXHRcdFx0aWYgKHRoaXMubWV0YS5lbmFibGVDaGFydHNGb3JGZWRlcmF0ZWRJbnN0YW5jZXMpIHtcblx0XHRcdFx0dGhpcy5pbnN0YW5jZUNoYXJ0LnVwZGF0ZURyaXZlKGZpbGUsIHRydWUpO1xuXHRcdFx0fVxuXHRcdH1cblxuXHRcdHJldHVybiBmaWxlO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyB1cGRhdGVGaWxlKGZpbGU6IE1pRHJpdmVGaWxlLCB2YWx1ZXM6IFBhcnRpYWw8TWlEcml2ZUZpbGU+LCB1cGRhdGVyOiBNaVVzZXIpIHtcblx0XHRjb25zdCBhbHdheXNNYXJrTnNmdyA9IChhd2FpdCB0aGlzLnJvbGVTZXJ2aWNlLmdldFVzZXJQb2xpY2llcyhmaWxlLnVzZXJJZCkpLmFsd2F5c01hcmtOc2Z3O1xuXG5cdFx0aWYgKHZhbHVlcy5uYW1lICE9IG51bGwgJiYgIXRoaXMuZHJpdmVGaWxlRW50aXR5U2VydmljZS52YWxpZGF0ZUZpbGVOYW1lKHZhbHVlcy5uYW1lKSkge1xuXHRcdFx0dGhyb3cgbmV3IERyaXZlU2VydmljZS5JbnZhbGlkRmlsZU5hbWVFcnJvcigpO1xuXHRcdH1cblxuXHRcdGlmICh2YWx1ZXMuaXNTZW5zaXRpdmUgIT09IHVuZGVmaW5lZCAmJiB2YWx1ZXMuaXNTZW5zaXRpdmUgIT09IGZpbGUuaXNTZW5zaXRpdmUgJiYgYWx3YXlzTWFya05zZncgJiYgIXZhbHVlcy5pc1NlbnNpdGl2ZSkge1xuXHRcdFx0dGhyb3cgbmV3IERyaXZlU2VydmljZS5DYW5ub3RVbm1hcmtTZW5zaXRpdmVFcnJvcigpO1xuXHRcdH1cblxuXHRcdGlmICh2YWx1ZXMuZm9sZGVySWQgIT0gbnVsbCkge1xuXHRcdFx0Y29uc3QgZm9sZGVyID0gYXdhaXQgdGhpcy5kcml2ZUZvbGRlcnNSZXBvc2l0b3J5LmZpbmRPbmVCeSh7XG5cdFx0XHRcdGlkOiB2YWx1ZXMuZm9sZGVySWQsXG5cdFx0XHRcdHVzZXJJZDogZmlsZS51c2VySWQhLFxuXHRcdFx0fSk7XG5cblx0XHRcdGlmIChmb2xkZXIgPT0gbnVsbCkge1xuXHRcdFx0XHR0aHJvdyBuZXcgRHJpdmVTZXJ2aWNlLk5vU3VjaEZvbGRlckVycm9yKCk7XG5cdFx0XHR9XG5cdFx0fVxuXG5cdFx0YXdhaXQgdGhpcy5kcml2ZUZpbGVzUmVwb3NpdG9yeS51cGRhdGUoZmlsZS5pZCwgdmFsdWVzKTtcblxuXHRcdGNvbnN0IGZpbGVPYmogPSBhd2FpdCB0aGlzLmRyaXZlRmlsZUVudGl0eVNlcnZpY2UucGFjayhmaWxlLmlkLCB7IHNlbGY6IHRydWUgfSk7XG5cblx0XHQvLyBQdWJsaXNoIGZpbGVVcGRhdGVkIGV2ZW50XG5cdFx0aWYgKGZpbGUudXNlcklkKSB7XG5cdFx0XHR0aGlzLmdsb2JhbEV2ZW50U2VydmljZS5wdWJsaXNoRHJpdmVTdHJlYW0oZmlsZS51c2VySWQsICdmaWxlVXBkYXRlZCcsIGZpbGVPYmopO1xuXHRcdH1cblxuXHRcdGlmIChhd2FpdCB0aGlzLnJvbGVTZXJ2aWNlLmlzTW9kZXJhdG9yKHVwZGF0ZXIpICYmIChmaWxlLnVzZXJJZCAhPT0gdXBkYXRlci5pZCkpIHtcblx0XHRcdGlmICh2YWx1ZXMuaXNTZW5zaXRpdmUgIT09IHVuZGVmaW5lZCAmJiB2YWx1ZXMuaXNTZW5zaXRpdmUgIT09IGZpbGUuaXNTZW5zaXRpdmUpIHtcblx0XHRcdFx0Y29uc3QgdXNlciA9IGZpbGUudXNlcklkID8gYXdhaXQgdGhpcy51c2Vyc1JlcG9zaXRvcnkuZmluZE9uZUJ5T3JGYWlsKHsgaWQ6IGZpbGUudXNlcklkIH0pIDogbnVsbDtcblx0XHRcdFx0aWYgKHZhbHVlcy5pc1NlbnNpdGl2ZSkge1xuXHRcdFx0XHRcdHRoaXMubW9kZXJhdGlvbkxvZ1NlcnZpY2UubG9nKHVwZGF0ZXIsICdtYXJrU2Vuc2l0aXZlRHJpdmVGaWxlJywge1xuXHRcdFx0XHRcdFx0ZmlsZUlkOiBmaWxlLmlkLFxuXHRcdFx0XHRcdFx0ZmlsZVVzZXJJZDogZmlsZS51c2VySWQsXG5cdFx0XHRcdFx0XHRmaWxlVXNlclVzZXJuYW1lOiB1c2VyPy51c2VybmFtZSA/PyBudWxsLFxuXHRcdFx0XHRcdFx0ZmlsZVVzZXJIb3N0OiB1c2VyPy5ob3N0ID8/IG51bGwsXG5cdFx0XHRcdFx0fSk7XG5cdFx0XHRcdH0gZWxzZSB7XG5cdFx0XHRcdFx0dGhpcy5tb2RlcmF0aW9uTG9nU2VydmljZS5sb2codXBkYXRlciwgJ3VubWFya1NlbnNpdGl2ZURyaXZlRmlsZScsIHtcblx0XHRcdFx0XHRcdGZpbGVJZDogZmlsZS5pZCxcblx0XHRcdFx0XHRcdGZpbGVVc2VySWQ6IGZpbGUudXNlcklkLFxuXHRcdFx0XHRcdFx0ZmlsZVVzZXJVc2VybmFtZTogdXNlcj8udXNlcm5hbWUgPz8gbnVsbCxcblx0XHRcdFx0XHRcdGZpbGVVc2VySG9zdDogdXNlcj8uaG9zdCA/PyBudWxsLFxuXHRcdFx0XHRcdH0pO1xuXHRcdFx0XHR9XG5cdFx0XHR9XG5cdFx0fVxuXG5cdFx0cmV0dXJuIGZpbGVPYmo7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIG1vdmVGaWxlcyhmaWxlSWRzOiBNaURyaXZlRmlsZVsnaWQnXVtdLCBmb2xkZXJJZDogTWlEcml2ZUZvbGRlclsnaWQnXSB8IG51bGwsIHVzZXJJZDogTWlVc2VyWydpZCddKSB7XG5cdFx0Y29uc3QgZm9sZGVyID0gZm9sZGVySWQgPyBhd2FpdCB0aGlzLmRyaXZlRm9sZGVyc1JlcG9zaXRvcnkuZmluZE9uZUJ5T3JGYWlsKHtcblx0XHRcdGlkOiBmb2xkZXJJZCxcblx0XHRcdHVzZXJJZDogdXNlcklkLFxuXHRcdH0pIDogbnVsbDtcblxuXHRcdGF3YWl0IHRoaXMuZHJpdmVGaWxlc1JlcG9zaXRvcnkudXBkYXRlKHtcblx0XHRcdGlkOiBJbihmaWxlSWRzKSxcblx0XHRcdHVzZXJJZDogdXNlcklkLFxuXHRcdH0sIHtcblx0XHRcdGZvbGRlcklkOiBmb2xkZXIgPyBmb2xkZXIuaWQgOiBudWxsLFxuXHRcdH0pO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyBkZWxldGVGaWxlKGZpbGU6IE1pRHJpdmVGaWxlLCBpc0V4cGlyZWQgPSBmYWxzZSwgZGVsZXRlcj86IE1pVXNlcikge1xuXHRcdGlmIChmaWxlLnN0b3JlZEludGVybmFsKSB7XG5cdFx0XHR0aGlzLmludGVybmFsU3RvcmFnZVNlcnZpY2UuZGVsKGZpbGUuYWNjZXNzS2V5ISk7XG5cblx0XHRcdGlmIChmaWxlLnRodW1ibmFpbFVybCkge1xuXHRcdFx0XHR0aGlzLmludGVybmFsU3RvcmFnZVNlcnZpY2UuZGVsKGZpbGUudGh1bWJuYWlsQWNjZXNzS2V5ISk7XG5cdFx0XHR9XG5cblx0XHRcdGlmIChmaWxlLndlYnB1YmxpY1VybCkge1xuXHRcdFx0XHR0aGlzLmludGVybmFsU3RvcmFnZVNlcnZpY2UuZGVsKGZpbGUud2VicHVibGljQWNjZXNzS2V5ISk7XG5cdFx0XHR9XG5cdFx0fSBlbHNlIGlmICghZmlsZS5pc0xpbmspIHtcblx0XHRcdHRoaXMucXVldWVTZXJ2aWNlLmNyZWF0ZURlbGV0ZU9iamVjdFN0b3JhZ2VGaWxlSm9iKGZpbGUuYWNjZXNzS2V5ISk7XG5cblx0XHRcdGlmIChmaWxlLnRodW1ibmFpbFVybCkge1xuXHRcdFx0XHR0aGlzLnF1ZXVlU2VydmljZS5jcmVhdGVEZWxldGVPYmplY3RTdG9yYWdlRmlsZUpvYihmaWxlLnRodW1ibmFpbEFjY2Vzc0tleSEpO1xuXHRcdFx0fVxuXG5cdFx0XHRpZiAoZmlsZS53ZWJwdWJsaWNVcmwpIHtcblx0XHRcdFx0dGhpcy5xdWV1ZVNlcnZpY2UuY3JlYXRlRGVsZXRlT2JqZWN0U3RvcmFnZUZpbGVKb2IoZmlsZS53ZWJwdWJsaWNBY2Nlc3NLZXkhKTtcblx0XHRcdH1cblx0XHR9XG5cblx0XHR0aGlzLmRlbGV0ZVBvc3RQcm9jZXNzKGZpbGUsIGlzRXhwaXJlZCwgZGVsZXRlcik7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIGRlbGV0ZUZpbGVTeW5jKGZpbGU6IE1pRHJpdmVGaWxlLCBpc0V4cGlyZWQgPSBmYWxzZSwgZGVsZXRlcj86IE1pVXNlcikge1xuXHRcdGlmIChmaWxlLnN0b3JlZEludGVybmFsKSB7XG5cdFx0XHR0aGlzLmludGVybmFsU3RvcmFnZVNlcnZpY2UuZGVsKGZpbGUuYWNjZXNzS2V5ISk7XG5cblx0XHRcdGlmIChmaWxlLnRodW1ibmFpbFVybCkge1xuXHRcdFx0XHR0aGlzLmludGVybmFsU3RvcmFnZVNlcnZpY2UuZGVsKGZpbGUudGh1bWJuYWlsQWNjZXNzS2V5ISk7XG5cdFx0XHR9XG5cblx0XHRcdGlmIChmaWxlLndlYnB1YmxpY1VybCkge1xuXHRcdFx0XHR0aGlzLmludGVybmFsU3RvcmFnZVNlcnZpY2UuZGVsKGZpbGUud2VicHVibGljQWNjZXNzS2V5ISk7XG5cdFx0XHR9XG5cdFx0fSBlbHNlIGlmICghZmlsZS5pc0xpbmspIHtcblx0XHRcdGNvbnN0IHByb21pc2VzID0gW107XG5cblx0XHRcdHByb21pc2VzLnB1c2godGhpcy5kZWxldGVPYmplY3RTdG9yYWdlRmlsZShmaWxlLmFjY2Vzc0tleSEpKTtcblxuXHRcdFx0aWYgKGZpbGUudGh1bWJuYWlsVXJsKSB7XG5cdFx0XHRcdHByb21pc2VzLnB1c2godGhpcy5kZWxldGVPYmplY3RTdG9yYWdlRmlsZShmaWxlLnRodW1ibmFpbEFjY2Vzc0tleSEpKTtcblx0XHRcdH1cblxuXHRcdFx0aWYgKGZpbGUud2VicHVibGljVXJsKSB7XG5cdFx0XHRcdHByb21pc2VzLnB1c2godGhpcy5kZWxldGVPYmplY3RTdG9yYWdlRmlsZShmaWxlLndlYnB1YmxpY0FjY2Vzc0tleSEpKTtcblx0XHRcdH1cblxuXHRcdFx0YXdhaXQgUHJvbWlzZS5hbGwocHJvbWlzZXMpO1xuXHRcdH1cblxuXHRcdGF3YWl0IHRoaXMuZGVsZXRlUG9zdFByb2Nlc3MoZmlsZSwgaXNFeHBpcmVkLCBkZWxldGVyKTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwcml2YXRlIGFzeW5jIGRlbGV0ZVBvc3RQcm9jZXNzKGZpbGU6IE1pRHJpdmVGaWxlLCBpc0V4cGlyZWQgPSBmYWxzZSwgZGVsZXRlcj86IE1pVXNlcikge1xuXHRcdC8vIOODquODouODvOODiOODleOCoeOCpOODq+acn+mZkOWIh+OCjOWJiumZpOW+jOOBr+ebtOODquODs+OCr+OBq+OBmeOCi1xuXHRcdGlmIChpc0V4cGlyZWQgJiYgZmlsZS51c2VySG9zdCAhPT0gbnVsbCAmJiBmaWxlLnVyaSAhPSBudWxsKSB7XG5cdFx0XHRhd2FpdCB0aGlzLmRyaXZlRmlsZXNSZXBvc2l0b3J5LnVwZGF0ZShmaWxlLmlkLCB7XG5cdFx0XHRcdGlzTGluazogdHJ1ZSxcblx0XHRcdFx0dXJsOiBmaWxlLnVyaSxcblx0XHRcdFx0dGh1bWJuYWlsVXJsOiBudWxsLFxuXHRcdFx0XHR3ZWJwdWJsaWNVcmw6IG51bGwsXG5cdFx0XHRcdHN0b3JlZEludGVybmFsOiBmYWxzZSxcblx0XHRcdFx0Ly8g44Ot44O844Kr44Or44OX44Ot44Kt44K355SoXG5cdFx0XHRcdGFjY2Vzc0tleTogcmFuZG9tVVVJRCgpLFxuXHRcdFx0XHR0aHVtYm5haWxBY2Nlc3NLZXk6ICd0aHVtYm5haWwtJyArIHJhbmRvbVVVSUQoKSxcblx0XHRcdFx0d2VicHVibGljQWNjZXNzS2V5OiAnd2VicHVibGljLScgKyByYW5kb21VVUlEKCksXG5cdFx0XHR9KTtcblx0XHR9IGVsc2Uge1xuXHRcdFx0YXdhaXQgdGhpcy5kcml2ZUZpbGVzUmVwb3NpdG9yeS5kZWxldGUoZmlsZS5pZCk7XG5cdFx0fVxuXG5cdFx0dGhpcy5kcml2ZUNoYXJ0LnVwZGF0ZShmaWxlLCBmYWxzZSk7XG5cdFx0aWYgKGZpbGUudXNlckhvc3QgPT0gbnVsbCkge1xuXHRcdFx0Ly8g44Ot44O844Kr44Or44Om44O844K244O844Gu44G/XG5cdFx0XHR0aGlzLnBlclVzZXJEcml2ZUNoYXJ0LnVwZGF0ZShmaWxlLCBmYWxzZSk7XG5cdFx0fSBlbHNlIHtcblx0XHRcdGlmICh0aGlzLm1ldGEuZW5hYmxlQ2hhcnRzRm9yRmVkZXJhdGVkSW5zdGFuY2VzKSB7XG5cdFx0XHRcdHRoaXMuaW5zdGFuY2VDaGFydC51cGRhdGVEcml2ZShmaWxlLCBmYWxzZSk7XG5cdFx0XHR9XG5cdFx0fVxuXG5cdFx0aWYgKGZpbGUudXNlcklkKSB7XG5cdFx0XHR0aGlzLmdsb2JhbEV2ZW50U2VydmljZS5wdWJsaXNoRHJpdmVTdHJlYW0oZmlsZS51c2VySWQsICdmaWxlRGVsZXRlZCcsIGZpbGUuaWQpO1xuXHRcdH1cblxuXHRcdGlmIChkZWxldGVyICYmIGF3YWl0IHRoaXMucm9sZVNlcnZpY2UuaXNNb2RlcmF0b3IoZGVsZXRlcikgJiYgKGZpbGUudXNlcklkICE9PSBkZWxldGVyLmlkKSkge1xuXHRcdFx0Y29uc3QgdXNlciA9IGZpbGUudXNlcklkID8gYXdhaXQgdGhpcy51c2Vyc1JlcG9zaXRvcnkuZmluZE9uZUJ5T3JGYWlsKHsgaWQ6IGZpbGUudXNlcklkIH0pIDogbnVsbDtcblx0XHRcdHRoaXMubW9kZXJhdGlvbkxvZ1NlcnZpY2UubG9nKGRlbGV0ZXIsICdkZWxldGVEcml2ZUZpbGUnLCB7XG5cdFx0XHRcdGZpbGVJZDogZmlsZS5pZCxcblx0XHRcdFx0ZmlsZVVzZXJJZDogZmlsZS51c2VySWQsXG5cdFx0XHRcdGZpbGVVc2VyVXNlcm5hbWU6IHVzZXI/LnVzZXJuYW1lID8/IG51bGwsXG5cdFx0XHRcdGZpbGVVc2VySG9zdDogdXNlcj8uaG9zdCA/PyBudWxsLFxuXHRcdFx0fSk7XG5cdFx0fVxuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyBkZWxldGVPYmplY3RTdG9yYWdlRmlsZShrZXk6IHN0cmluZykge1xuXHRcdHRyeSB7XG5cdFx0XHRjb25zdCBwYXJhbSA9IHtcblx0XHRcdFx0QnVja2V0OiB0aGlzLm1ldGEub2JqZWN0U3RvcmFnZUJ1Y2tldCxcblx0XHRcdFx0S2V5OiBrZXksXG5cdFx0XHR9IGFzIERlbGV0ZU9iamVjdENvbW1hbmRJbnB1dDtcblxuXHRcdFx0YXdhaXQgdGhpcy5zM1NlcnZpY2UuZGVsZXRlKHRoaXMubWV0YSwgcGFyYW0pO1xuXHRcdH0gY2F0Y2ggKGVycjogYW55KSB7XG5cdFx0XHRpZiAoZXJyLm5hbWUgPT09ICdOb1N1Y2hLZXknKSB7XG5cdFx0XHRcdHRoaXMuZGVsZXRlTG9nZ2VyLndhcm4oYFRoZSBvYmplY3Qgc3RvcmFnZSBoYWQgbm8gc3VjaCBrZXkgdG8gZGVsZXRlOiAke2tleX0uIFNraXBwaW5nIHRoaXMuYCwgZXJyIGFzIEVycm9yKTtcblx0XHRcdFx0cmV0dXJuO1xuXHRcdFx0fSBlbHNlIHtcblx0XHRcdFx0dGhyb3cgbmV3IEVycm9yKGBGYWlsZWQgdG8gZGVsZXRlIHRoZSBmaWxlIGZyb20gdGhlIG9iamVjdCBzdG9yYWdlIHdpdGggdGhlIGdpdmVuIGtleTogJHtrZXl9YCwge1xuXHRcdFx0XHRcdGNhdXNlOiBlcnIsXG5cdFx0XHRcdH0pO1xuXHRcdFx0fVxuXHRcdH1cblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgdXBsb2FkRnJvbVVybCh7XG5cdFx0dXJsLFxuXHRcdHVzZXIsXG5cdFx0Zm9sZGVySWQgPSBudWxsLFxuXHRcdHVyaSA9IG51bGwsXG5cdFx0c2Vuc2l0aXZlID0gZmFsc2UsXG5cdFx0Zm9yY2UgPSBmYWxzZSxcblx0XHRpc0xpbmsgPSBmYWxzZSxcblx0XHRjb21tZW50ID0gbnVsbCxcblx0XHRyZXF1ZXN0SXAgPSBudWxsLFxuXHRcdHJlcXVlc3RIZWFkZXJzID0gbnVsbCxcblx0fTogVXBsb2FkRnJvbVVybEFyZ3MpOiBQcm9taXNlPE1pRHJpdmVGaWxlPiB7XG5cdFx0Ly8gQ3JlYXRlIHRlbXAgZmlsZVxuXHRcdGNvbnN0IFtwYXRoLCBjbGVhbnVwXSA9IGF3YWl0IGNyZWF0ZVRlbXAoKTtcblxuXHRcdHRyeSB7XG5cdFx0XHQvLyB3cml0ZSBjb250ZW50IGF0IFVSTCB0byB0ZW1wIGZpbGVcblx0XHRcdGNvbnN0IHsgZmlsZW5hbWU6IG5hbWUgfSA9IGF3YWl0IHRoaXMuZG93bmxvYWRTZXJ2aWNlLmRvd25sb2FkVXJsKHVybCwgcGF0aCk7XG5cblx0XHRcdC8vIElmIHRoZSBjb21tZW50IGlzIHNhbWUgYXMgdGhlIG5hbWUsIHNraXAgY29tbWVudFxuXHRcdFx0Ly8gKGltYWdlLm5hbWUgaXMgcGFzc2VkIGluIHdoZW4gcmVjZWl2aW5nIGF0dGFjaG1lbnQpXG5cdFx0XHRpZiAoY29tbWVudCAhPT0gbnVsbCAmJiBuYW1lID09PSBjb21tZW50KSB7XG5cdFx0XHRcdGNvbW1lbnQgPSBudWxsO1xuXHRcdFx0fVxuXG5cdFx0XHRjb25zdCBkcml2ZUZpbGUgPSBhd2FpdCB0aGlzLmFkZEZpbGUoeyB1c2VyLCBwYXRoLCBuYW1lLCBjb21tZW50LCBmb2xkZXJJZCwgZm9yY2UsIGlzTGluaywgdXJsLCB1cmksIHNlbnNpdGl2ZSwgcmVxdWVzdElwLCByZXF1ZXN0SGVhZGVycyB9KTtcblx0XHRcdHRoaXMuZG93bmxvYWRlckxvZ2dlci5zdWNjKGBHb3Q6ICR7ZHJpdmVGaWxlLmlkfWApO1xuXHRcdFx0cmV0dXJuIGRyaXZlRmlsZSE7XG5cdFx0fSBjYXRjaCAoZXJyKSB7XG5cdFx0XHR0aGlzLmRvd25sb2FkZXJMb2dnZXIuZXJyb3IoYEZhaWxlZCB0byBjcmVhdGUgZHJpdmUgZmlsZTogJHtlcnJ9YCwge1xuXHRcdFx0XHR1cmw6IHVybCxcblx0XHRcdFx0ZTogZXJyLFxuXHRcdFx0fSk7XG5cdFx0XHR0aHJvdyBlcnI7XG5cdFx0fSBmaW5hbGx5IHtcblx0XHRcdGNsZWFudXAoKTtcblx0XHR9XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJyYW5kb21VVUlEIiwiZnMiLCJJbmplY3QiLCJJbmplY3RhYmxlIiwic2hhcnAiLCJzaGFycEJtcCIsIkluIiwiSXNOdWxsIiwiREkiLCJMb2dnZXIiLCJNaURyaXZlRmlsZSIsIklkU2VydmljZSIsImlzRHVwbGljYXRlS2V5VmFsdWVFcnJvciIsIkZJTEVfVFlQRV9CUk9XU0VSU0FGRSIsIklkZW50aWZpYWJsZUVycm9yIiwiY29udGVudERpc3Bvc2l0aW9uIiwiR2xvYmFsRXZlbnRTZXJ2aWNlIiwiVmlkZW9Qcm9jZXNzaW5nU2VydmljZSIsIkltYWdlUHJvY2Vzc2luZ1NlcnZpY2UiLCJRdWV1ZVNlcnZpY2UiLCJjcmVhdGVUZW1wIiwiRHJpdmVDaGFydCIsIlBlclVzZXJEcml2ZUNoYXJ0IiwiSW5zdGFuY2VDaGFydCIsIkRvd25sb2FkU2VydmljZSIsIlMzU2VydmljZSIsIkludGVybmFsU3RvcmFnZVNlcnZpY2UiLCJEcml2ZUZpbGVFbnRpdHlTZXJ2aWNlIiwiVXNlckVudGl0eVNlcnZpY2UiLCJGaWxlSW5mb1NlcnZpY2UiLCJiaW5kVGhpcyIsIlJvbGVTZXJ2aWNlIiwiY29ycmVjdEZpbGVuYW1lIiwiaXNNaW1lSW1hZ2UiLCJNb2RlcmF0aW9uTG9nU2VydmljZSIsIlV0aWxpdHlTZXJ2aWNlIiwiRHJpdmVTZXJ2aWNlIiwiTm9TdWNoRm9sZGVyRXJyb3IiLCJFcnJvciIsIkludmFsaWRGaWxlTmFtZUVycm9yIiwiQ2Fubm90VW5tYXJrU2Vuc2l0aXZlRXJyb3IiLCJyZWdpc3RlckxvZ2dlciIsImRvd25sb2FkZXJMb2dnZXIiLCJkZWxldGVMb2dnZXIiLCJjb25maWciLCJtZXRhIiwidXNlcnNSZXBvc2l0b3J5IiwidXNlclByb2ZpbGVzUmVwb3NpdG9yeSIsImRyaXZlRmlsZXNSZXBvc2l0b3J5IiwiZHJpdmVGb2xkZXJzUmVwb3NpdG9yeSIsImZpbGVJbmZvU2VydmljZSIsInVzZXJFbnRpdHlTZXJ2aWNlIiwiZHJpdmVGaWxlRW50aXR5U2VydmljZSIsImlkU2VydmljZSIsImRvd25sb2FkU2VydmljZSIsImludGVybmFsU3RvcmFnZVNlcnZpY2UiLCJzM1NlcnZpY2UiLCJpbWFnZVByb2Nlc3NpbmdTZXJ2aWNlIiwidmlkZW9Qcm9jZXNzaW5nU2VydmljZSIsImdsb2JhbEV2ZW50U2VydmljZSIsInF1ZXVlU2VydmljZSIsInJvbGVTZXJ2aWNlIiwibW9kZXJhdGlvbkxvZ1NlcnZpY2UiLCJkcml2ZUNoYXJ0IiwicGVyVXNlckRyaXZlQ2hhcnQiLCJpbnN0YW5jZUNoYXJ0IiwidXRpbGl0eVNlcnZpY2UiLCJsb2dnZXIiLCJjcmVhdGVTdWJMb2dnZXIiLCJzYXZlIiwiZmlsZSIsInBhdGgiLCJuYW1lIiwidHlwZSIsImhhc2giLCJzaXplIiwiYWx0cyIsImdlbmVyYXRlQWx0cyIsInVyaSIsInVzZU9iamVjdFN0b3JhZ2UiLCJleHQiLCJtYXRjaCIsImluY2x1ZGVzIiwiYmFzZVVybCIsIm9iamVjdFN0b3JhZ2VCYXNlVXJsIiwib2JqZWN0U3RvcmFnZVVzZVNTTCIsIm9iamVjdFN0b3JhZ2VFbmRwb2ludCIsIm9iamVjdFN0b3JhZ2VQb3J0Iiwib2JqZWN0U3RvcmFnZUJ1Y2tldCIsInByZWZpeCIsIm9iamVjdFN0b3JhZ2VQcmVmaXgiLCJrZXkiLCJ1cmwiLCJ3ZWJwdWJsaWNLZXkiLCJ3ZWJwdWJsaWNVcmwiLCJ0aHVtYm5haWxLZXkiLCJ0aHVtYm5haWxVcmwiLCJpbmZvIiwidXBsb2FkcyIsInVwbG9hZCIsImNyZWF0ZVJlYWRTdHJlYW0iLCJ3ZWJwdWJsaWMiLCJwdXNoIiwiZGF0YSIsInRodW1ibmFpbCIsIlByb21pc2UiLCJhbGwiLCJhY2Nlc3NLZXkiLCJ0aHVtYm5haWxBY2Nlc3NLZXkiLCJ3ZWJwdWJsaWNBY2Nlc3NLZXkiLCJ3ZWJwdWJsaWNUeXBlIiwibWQ1Iiwic3RvcmVkSW50ZXJuYWwiLCJpbnNlcnRPbmUiLCJzYXZlRnJvbVBhdGgiLCJzYXZlRnJvbUJ1ZmZlciIsImdlbmVyYXRlV2ViIiwic3RhcnRzV2l0aCIsInZpZGVvVGh1bWJuYWlsR2VuZXJhdG9yIiwiZ2VuZXJhdGVWaWRlb1RodW1ibmFpbCIsImVyciIsIndhcm4iLCJkZWJ1ZyIsImltZyIsInNhdGlzZnlXZWJwdWJsaWMiLCJpc0FuaW1hdGVkIiwibWV0YWRhdGEiLCJwYWdlcyIsImV4aWYiLCJpcHRjIiwieG1wIiwidGlmZnRhZ1Bob3Rvc2hvcCIsIndpZHRoIiwiaGVpZ2h0IiwiY29udmVydFNoYXJwVG9XZWJwIiwiY29udmVydFNoYXJwVG9QbmciLCJhbmltYXRlZCIsImFscGhhUXVhbGl0eSIsInN0cmVhbSIsImZpbGVuYW1lIiwicGFyYW1zIiwiQnVja2V0IiwiS2V5IiwiQm9keSIsIkNvbnRlbnRUeXBlIiwiQ2FjaGVDb250cm9sIiwiQ29udGVudERpc3Bvc2l0aW9uIiwib2JqZWN0U3RvcmFnZVNldFB1YmxpY1JlYWQiLCJBQ0wiLCJ0aGVuIiwicmVzdWx0IiwiTG9jYXRpb24iLCJlcnJvciIsImNhdGNoIiwiZXhwaXJlT2xkRmlsZSIsInVzZXIiLCJkcml2ZUNhcGFjaXR5IiwicSIsImNyZWF0ZVF1ZXJ5QnVpbGRlciIsIndoZXJlIiwidXNlcklkIiwiaWQiLCJhbmRXaGVyZSIsImF2YXRhcklkIiwiYmFubmVySWQiLCJhZGRTZWxlY3QiLCJvcmRlckJ5IiwiZmlsZUxpc3QiLCJnZXRSYXdNYW55IiwiZXhjZWVkRmlsZUlkcyIsImZpbHRlciIsIngiLCJhY2NfdXNhZ2UiLCJtYXAiLCJmaWxlX2lkIiwiZmlsZUlkIiwiZmluZE9uZUJ5IiwiZGVsZXRlRmlsZSIsImFkZEZpbGUiLCJjb21tZW50IiwiZm9sZGVySWQiLCJmb3JjZSIsImlzTGluayIsInNlbnNpdGl2ZSIsInJlcXVlc3RJcCIsInJlcXVlc3RIZWFkZXJzIiwic2tpcE5zZndDaGVjayIsInVzZXJSb2xlTlNGVyIsImdldFVzZXJQb2xpY2llcyIsImFsd2F5c01hcmtOc2Z3Iiwic2Vuc2l0aXZlTWVkaWFEZXRlY3Rpb24iLCJpc1JlbW90ZVVzZXIiLCJpc0xvY2FsVXNlciIsImdldEZpbGVJbmZvIiwiZmlsZU5hbWUiLCJza2lwU2Vuc2l0aXZlRGV0ZWN0aW9uIiwic2Vuc2l0aXZlVGhyZXNob2xkIiwic2Vuc2l0aXZlTWVkaWFEZXRlY3Rpb25TZW5zaXRpdml0eSIsInNlbnNpdGl2ZVRocmVzaG9sZEZvclBvcm4iLCJlbmFibGVTZW5zaXRpdmVNZWRpYURldGVjdGlvbkZvclZpZGVvcyIsIkpTT04iLCJzdHJpbmdpZnkiLCJkZXRlY3RlZE5hbWUiLCJ2YWxpZGF0ZUZpbGVOYW1lIiwibWF0Y2hlZCIsImlzU2Vuc2l0aXZlIiwidXBkYXRlIiwiaXNNb2RlcmF0b3IiLCJwb2xpY2llcyIsImFsbG93ZWRNaW1lVHlwZXMiLCJ1cGxvYWRhYmxlRmlsZVR5cGVzIiwiaXNBbGxvd2VkIiwic29tZSIsIm1pbWVUeXBlIiwiZW5kc1dpdGgiLCJtaW1lIiwic2xpY2UiLCJkcml2ZUNhcGFjaXR5TWIiLCJtYXhGaWxlU2l6ZSIsIm1heEZpbGVTaXplTWIiLCJ1c2FnZSIsImNhbGNEcml2ZVVzYWdlT2YiLCJmaW5kT25lQnlPckZhaWwiLCJmZXRjaEZvbGRlciIsImRyaXZlRm9sZGVyIiwicHJvcGVydGllcyIsIm9yaWVudGF0aW9uIiwicHJvZmlsZSIsImZvbGRlciIsImdlbiIsInVzZXJIb3N0IiwiaG9zdCIsImJsdXJoYXNoIiwibWF5YmVTZW5zaXRpdmUiLCJtYXliZVBvcm4iLCJwb3JuIiwiaXNNZWRpYVNpbGVuY2VkSG9zdCIsIm1lZGlhU2lsZW5jZWRIb3N0cyIsImF1dG9TZW5zaXRpdmUiLCJzZXRTZW5zaXRpdmVGbGFnQXV0b21hdGljYWxseSIsInNyYyIsInN1Y2MiLCJwYWNrIiwic2VsZiIsInBhY2tlZEZpbGUiLCJwdWJsaXNoTWFpblN0cmVhbSIsInB1Ymxpc2hEcml2ZVN0cmVhbSIsImVuYWJsZUNoYXJ0c0ZvckZlZGVyYXRlZEluc3RhbmNlcyIsInVwZGF0ZURyaXZlIiwidXBkYXRlRmlsZSIsInZhbHVlcyIsInVwZGF0ZXIiLCJ1bmRlZmluZWQiLCJmaWxlT2JqIiwibG9nIiwiZmlsZVVzZXJJZCIsImZpbGVVc2VyVXNlcm5hbWUiLCJ1c2VybmFtZSIsImZpbGVVc2VySG9zdCIsIm1vdmVGaWxlcyIsImZpbGVJZHMiLCJpc0V4cGlyZWQiLCJkZWxldGVyIiwiZGVsIiwiY3JlYXRlRGVsZXRlT2JqZWN0U3RvcmFnZUZpbGVKb2IiLCJkZWxldGVQb3N0UHJvY2VzcyIsImRlbGV0ZUZpbGVTeW5jIiwicHJvbWlzZXMiLCJkZWxldGVPYmplY3RTdG9yYWdlRmlsZSIsImRlbGV0ZSIsInBhcmFtIiwiY2F1c2UiLCJ1cGxvYWRGcm9tVXJsIiwiY2xlYW51cCIsImRvd25sb2FkVXJsIiwiZHJpdmVGaWxlIiwiZSJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxVQUFVLFFBQVEsY0FBYztBQUN6QyxZQUFZQyxRQUFRLFVBQVU7QUFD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Z0JBQ04sTUFBTSxJQUFJbEYsTUFBTSxDQUFDLHNFQUFzRSxFQUFFcUQsS0FBSyxFQUFFO29CQUMvRm9MLE9BQU92SjtnQkFDUjtZQUNEO1FBQ0Q7SUFDRDtJQUVBLE1BQ2F3SixjQUFjLEVBQzFCcEwsR0FBRyxFQUNIK0QsSUFBSSxFQUNKeUIsV0FBVyxJQUFJLEVBQ2Z0RyxNQUFNLElBQUksRUFDVnlHLFlBQVksS0FBSyxFQUNqQkYsUUFBUSxLQUFLLEVBQ2JDLFNBQVMsS0FBSyxFQUNkSCxVQUFVLElBQUksRUFDZEssWUFBWSxJQUFJLEVBQ2hCQyxpQkFBaUIsSUFBSSxFQUNGLEVBQXdCO1FBQzNDLG1CQUFtQjtRQUNuQixNQUFNLENBQUNsSCxNQUFNME0sUUFBUSxHQUFHLE1BQU03UDtRQUU5QixJQUFJO1lBQ0gsb0NBQW9DO1lBQ3BDLE1BQU0sRUFBRXVILFVBQVVuRSxJQUFJLEVBQUUsR0FBRyxNQUFNLElBQUksQ0FBQ2xCLGVBQWUsQ0FBQzROLFdBQVcsQ0FBQ3RMLEtBQUtyQjtZQUV2RSxtREFBbUQ7WUFDbkQsc0RBQXNEO1lBQ3RELElBQUk0RyxZQUFZLFFBQVEzRyxTQUFTMkcsU0FBUztnQkFDekNBLFVBQVU7WUFDWDtZQUVBLE1BQU1nRyxZQUFZLE1BQU0sSUFBSSxDQUFDakcsT0FBTyxDQUFDO2dCQUFFdkI7Z0JBQU1wRjtnQkFBTUM7Z0JBQU0yRztnQkFBU0M7Z0JBQVVDO2dCQUFPQztnQkFBUTFGO2dCQUFLZDtnQkFBS3lHO2dCQUFXQztnQkFBV0M7WUFBZTtZQUMxSSxJQUFJLENBQUMvSSxnQkFBZ0IsQ0FBQ3VNLElBQUksQ0FBQyxDQUFDLEtBQUssRUFBRWtDLFVBQVVsSCxFQUFFLEVBQUU7WUFDakQsT0FBT2tIO1FBQ1IsRUFBRSxPQUFPM0osS0FBSztZQUNiLElBQUksQ0FBQzlFLGdCQUFnQixDQUFDOEcsS0FBSyxDQUFDLENBQUMsNkJBQTZCLEVBQUVoQyxLQUFLLEVBQUU7Z0JBQ2xFNUIsS0FBS0E7Z0JBQ0x3TCxHQUFHNUo7WUFDSjtZQUNBLE1BQU1BO1FBQ1AsU0FBVTtZQUNUeUo7UUFDRDtJQUNEO0FBQ0Q7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7MkJBbHpCYXJPOzJCQUdBQzsyQkFHQUM7MkJBR0FDOzJCQUdBQzsyQkFHQUMifQ==