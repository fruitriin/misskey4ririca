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
import { DI } from "../../../di-symbols.js";
import { truncate } from "../../../misc/truncate.js";
import { DB_MAX_IMAGE_COMMENT_LENGTH } from "../../../const.js";
import { DriveService } from "../../DriveService.js";
import { bindThis } from "../../../decorators.js";
import { checkHttps } from "../../../misc/check-https.js";
import { ApResolverService } from "../ApResolverService.js";
import { ApLoggerService } from "../ApLoggerService.js";
import { isDocument } from "../type.js";
export class ApImageService {
    meta;
    driveFilesRepository;
    apResolverService;
    driveService;
    apLoggerService;
    logger;
    constructor(meta, driveFilesRepository, apResolverService, driveService, apLoggerService){
        this.meta = meta;
        this.driveFilesRepository = driveFilesRepository;
        this.apResolverService = apResolverService;
        this.driveService = driveService;
        this.apLoggerService = apLoggerService;
        this.logger = this.apLoggerService.logger;
    }
    /**
	 * Imageを作成します。
	 */ async createImage(actor, value) {
        // 投稿者が凍結されていたらスキップ
        if (actor.isSuspended) {
            throw new Error('actor has been suspended');
        }
        const image = await (await this.apResolverService.createResolver()).resolve(value);
        if (!isDocument(image)) return null;
        if (image.url == null) {
            return null;
        }
        if (typeof image.url !== 'string') {
            return null;
        }
        if (!checkHttps(image.url)) {
            return null;
        }
        this.logger.info(`Creating the Image: ${image.url}`);
        // Cache if remote file cache is on AND either
        // 1. remote sensitive file is also on
        // 2. or the image is not sensitive
        const shouldBeCached = this.meta.cacheRemoteFiles && (this.meta.cacheRemoteSensitiveFiles || !image.sensitive);
        const file = await this.driveService.uploadFromUrl({
            url: image.url,
            user: actor,
            uri: image.url,
            sensitive: image.sensitive,
            isLink: !shouldBeCached,
            comment: truncate(image.name ?? undefined, DB_MAX_IMAGE_COMMENT_LENGTH)
        });
        if (!file.isLink || file.url === image.url) return file;
        // URLが異なっている場合、同じ画像が以前に異なるURLで登録されていたということなので、URLを更新する
        await this.driveFilesRepository.update({
            id: file.id
        }, {
            url: image.url,
            uri: image.url
        });
        return await this.driveFilesRepository.findOneByOrFail({
            id: file.id
        });
    }
    /**
	 * Imageを解決します。
	 *
	 * ImageをリモートサーバーからフェッチしてMisskeyに登録しそれを返します。
	 */ async resolveImage(actor, value) {
        // TODO: Misskeyに対象のImageが登録されていればそれを返す
        // リモートサーバーからフェッチしてきて登録
        return await this.createImage(actor, value);
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiRemoteUser === "undefined" ? Object : MiRemoteUser,
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], ApImageService.prototype, "createImage", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiRemoteUser === "undefined" ? Object : MiRemoteUser,
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], ApImageService.prototype, "resolveImage", null);
ApImageService = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.meta)),
    _ts_param(1, Inject(DI.driveFilesRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiMeta === "undefined" ? Object : MiMeta,
        typeof DriveFilesRepository === "undefined" ? Object : DriveFilesRepository,
        typeof ApResolverService === "undefined" ? Object : ApResolverService,
        typeof DriveService === "undefined" ? Object : DriveService,
        typeof ApLoggerService === "undefined" ? Object : ApLoggerService
    ])
], ApImageService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9jb3JlL2FjdGl2aXR5cHViL21vZGVscy9BcEltYWdlU2VydmljZS50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0LCBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuaW1wb3J0IHR5cGUgeyBEcml2ZUZpbGVzUmVwb3NpdG9yeSwgTWlNZXRhIH0gZnJvbSAnQC9tb2RlbHMvXy5qcyc7XG5pbXBvcnQgdHlwZSB7IE1pUmVtb3RlVXNlciB9IGZyb20gJ0AvbW9kZWxzL1VzZXIuanMnO1xuaW1wb3J0IHR5cGUgeyBNaURyaXZlRmlsZSB9IGZyb20gJ0AvbW9kZWxzL0RyaXZlRmlsZS5qcyc7XG5pbXBvcnQgeyB0cnVuY2F0ZSB9IGZyb20gJ0AvbWlzYy90cnVuY2F0ZS5qcyc7XG5pbXBvcnQgeyBEQl9NQVhfSU1BR0VfQ09NTUVOVF9MRU5HVEggfSBmcm9tICdAL2NvbnN0LmpzJztcbmltcG9ydCB7IERyaXZlU2VydmljZSB9IGZyb20gJ0AvY29yZS9Ecml2ZVNlcnZpY2UuanMnO1xuaW1wb3J0IHR5cGUgTG9nZ2VyIGZyb20gJ0AvbG9nZ2VyLmpzJztcbmltcG9ydCB7IGJpbmRUaGlzIH0gZnJvbSAnQC9kZWNvcmF0b3JzLmpzJztcbmltcG9ydCB7IGNoZWNrSHR0cHMgfSBmcm9tICdAL21pc2MvY2hlY2staHR0cHMuanMnO1xuaW1wb3J0IHsgQXBSZXNvbHZlclNlcnZpY2UgfSBmcm9tICcuLi9BcFJlc29sdmVyU2VydmljZS5qcyc7XG5pbXBvcnQgeyBBcExvZ2dlclNlcnZpY2UgfSBmcm9tICcuLi9BcExvZ2dlclNlcnZpY2UuanMnO1xuaW1wb3J0IHsgaXNEb2N1bWVudCwgdHlwZSBJT2JqZWN0IH0gZnJvbSAnLi4vdHlwZS5qcyc7XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBjbGFzcyBBcEltYWdlU2VydmljZSB7XG5cdHByaXZhdGUgbG9nZ2VyOiBMb2dnZXI7XG5cblx0Y29uc3RydWN0b3IoXG5cdFx0QEluamVjdChESS5tZXRhKVxuXHRcdHByaXZhdGUgbWV0YTogTWlNZXRhLFxuXG5cdFx0QEluamVjdChESS5kcml2ZUZpbGVzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIGRyaXZlRmlsZXNSZXBvc2l0b3J5OiBEcml2ZUZpbGVzUmVwb3NpdG9yeSxcblxuXHRcdHByaXZhdGUgYXBSZXNvbHZlclNlcnZpY2U6IEFwUmVzb2x2ZXJTZXJ2aWNlLFxuXHRcdHByaXZhdGUgZHJpdmVTZXJ2aWNlOiBEcml2ZVNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBhcExvZ2dlclNlcnZpY2U6IEFwTG9nZ2VyU2VydmljZSxcblx0KSB7XG5cdFx0dGhpcy5sb2dnZXIgPSB0aGlzLmFwTG9nZ2VyU2VydmljZS5sb2dnZXI7XG5cdH1cblxuXHQvKipcblx0ICogSW1hZ2XjgpLkvZzmiJDjgZfjgb7jgZnjgIJcblx0ICovXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgY3JlYXRlSW1hZ2UoYWN0b3I6IE1pUmVtb3RlVXNlciwgdmFsdWU6IHN0cmluZyB8IElPYmplY3QpOiBQcm9taXNlPE1pRHJpdmVGaWxlIHwgbnVsbD4ge1xuXHRcdC8vIOaKleeov+iAheOBjOWHjee1kOOBleOCjOOBpuOBhOOBn+OCieOCueOCreODg+ODl1xuXHRcdGlmIChhY3Rvci5pc1N1c3BlbmRlZCkge1xuXHRcdFx0dGhyb3cgbmV3IEVycm9yKCdhY3RvciBoYXMgYmVlbiBzdXNwZW5kZWQnKTtcblx0XHR9XG5cblx0XHRjb25zdCBpbWFnZSA9IGF3YWl0IChhd2FpdCB0aGlzLmFwUmVzb2x2ZXJTZXJ2aWNlLmNyZWF0ZVJlc29sdmVyKCkpLnJlc29sdmUodmFsdWUpO1xuXG5cdFx0aWYgKCFpc0RvY3VtZW50KGltYWdlKSkgcmV0dXJuIG51bGw7XG5cblx0XHRpZiAoaW1hZ2UudXJsID09IG51bGwpIHtcblx0XHRcdHJldHVybiBudWxsO1xuXHRcdH1cblxuXHRcdGlmICh0eXBlb2YgaW1hZ2UudXJsICE9PSAnc3RyaW5nJykge1xuXHRcdFx0cmV0dXJuIG51bGw7XG5cdFx0fVxuXG5cdFx0aWYgKCFjaGVja0h0dHBzKGltYWdlLnVybCkpIHtcblx0XHRcdHJldHVybiBudWxsO1xuXHRcdH1cblxuXHRcdHRoaXMubG9nZ2VyLmluZm8oYENyZWF0aW5nIHRoZSBJbWFnZTogJHtpbWFnZS51cmx9YCk7XG5cblx0XHQvLyBDYWNoZSBpZiByZW1vdGUgZmlsZSBjYWNoZSBpcyBvbiBBTkQgZWl0aGVyXG5cdFx0Ly8gMS4gcmVtb3RlIHNlbnNpdGl2ZSBmaWxlIGlzIGFsc28gb25cblx0XHQvLyAyLiBvciB0aGUgaW1hZ2UgaXMgbm90IHNlbnNpdGl2ZVxuXHRcdGNvbnN0IHNob3VsZEJlQ2FjaGVkID0gdGhpcy5tZXRhLmNhY2hlUmVtb3RlRmlsZXMgJiYgKHRoaXMubWV0YS5jYWNoZVJlbW90ZVNlbnNpdGl2ZUZpbGVzIHx8ICFpbWFnZS5zZW5zaXRpdmUpO1xuXG5cdFx0Y29uc3QgZmlsZSA9IGF3YWl0IHRoaXMuZHJpdmVTZXJ2aWNlLnVwbG9hZEZyb21Vcmwoe1xuXHRcdFx0dXJsOiBpbWFnZS51cmwsXG5cdFx0XHR1c2VyOiBhY3Rvcixcblx0XHRcdHVyaTogaW1hZ2UudXJsLFxuXHRcdFx0c2Vuc2l0aXZlOiBpbWFnZS5zZW5zaXRpdmUsXG5cdFx0XHRpc0xpbms6ICFzaG91bGRCZUNhY2hlZCxcblx0XHRcdGNvbW1lbnQ6IHRydW5jYXRlKGltYWdlLm5hbWUgPz8gdW5kZWZpbmVkLCBEQl9NQVhfSU1BR0VfQ09NTUVOVF9MRU5HVEgpLFxuXHRcdH0pO1xuXHRcdGlmICghZmlsZS5pc0xpbmsgfHwgZmlsZS51cmwgPT09IGltYWdlLnVybCkgcmV0dXJuIGZpbGU7XG5cblx0XHQvLyBVUkzjgYznlbDjgarjgaPjgabjgYTjgovloLTlkIjjgIHlkIzjgZjnlLvlg4/jgYzku6XliY3jgavnlbDjgarjgotVUkzjgafnmbvpjLLjgZXjgozjgabjgYTjgZ/jgajjgYTjgYbjgZPjgajjgarjga7jgafjgIFVUkzjgpLmm7TmlrDjgZnjgotcblx0XHRhd2FpdCB0aGlzLmRyaXZlRmlsZXNSZXBvc2l0b3J5LnVwZGF0ZSh7IGlkOiBmaWxlLmlkIH0sIHsgdXJsOiBpbWFnZS51cmwsIHVyaTogaW1hZ2UudXJsIH0pO1xuXHRcdHJldHVybiBhd2FpdCB0aGlzLmRyaXZlRmlsZXNSZXBvc2l0b3J5LmZpbmRPbmVCeU9yRmFpbCh7IGlkOiBmaWxlLmlkIH0pO1xuXHR9XG5cblx0LyoqXG5cdCAqIEltYWdl44KS6Kej5rG644GX44G+44GZ44CCXG5cdCAqXG5cdCAqIEltYWdl44KS44Oq44Oi44O844OI44K144O844OQ44O844GL44KJ44OV44Kn44OD44OB44GX44GmTWlzc2tleeOBq+eZu+mMsuOBl+OBneOCjOOCkui/lOOBl+OBvuOBmeOAglxuXHQgKi9cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyByZXNvbHZlSW1hZ2UoYWN0b3I6IE1pUmVtb3RlVXNlciwgdmFsdWU6IHN0cmluZyB8IElPYmplY3QpOiBQcm9taXNlPE1pRHJpdmVGaWxlIHwgbnVsbD4ge1xuXHRcdC8vIFRPRE86IE1pc3NrZXnjgavlr77osaHjga5JbWFnZeOBjOeZu+mMsuOBleOCjOOBpuOBhOOCjOOBsOOBneOCjOOCkui/lOOBmVxuXG5cdFx0Ly8g44Oq44Oi44O844OI44K144O844OQ44O844GL44KJ44OV44Kn44OD44OB44GX44Gm44GN44Gm55m76YyyXG5cdFx0cmV0dXJuIGF3YWl0IHRoaXMuY3JlYXRlSW1hZ2UoYWN0b3IsIHZhbHVlKTtcblx0fVxufVxuIl0sIm5hbWVzIjpbIkluamVjdCIsIkluamVjdGFibGUiLCJESSIsInRydW5jYXRlIiwiREJfTUFYX0lNQUdFX0NPTU1FTlRfTEVOR1RIIiwiRHJpdmVTZXJ2aWNlIiwiYmluZFRoaXMiLCJjaGVja0h0dHBzIiwiQXBSZXNvbHZlclNlcnZpY2UiLCJBcExvZ2dlclNlcnZpY2UiLCJpc0RvY3VtZW50IiwiQXBJbWFnZVNlcnZpY2UiLCJsb2dnZXIiLCJtZXRhIiwiZHJpdmVGaWxlc1JlcG9zaXRvcnkiLCJhcFJlc29sdmVyU2VydmljZSIsImRyaXZlU2VydmljZSIsImFwTG9nZ2VyU2VydmljZSIsImNyZWF0ZUltYWdlIiwiYWN0b3IiLCJ2YWx1ZSIsImlzU3VzcGVuZGVkIiwiRXJyb3IiLCJpbWFnZSIsImNyZWF0ZVJlc29sdmVyIiwicmVzb2x2ZSIsInVybCIsImluZm8iLCJzaG91bGRCZUNhY2hlZCIsImNhY2hlUmVtb3RlRmlsZXMiLCJjYWNoZVJlbW90ZVNlbnNpdGl2ZUZpbGVzIiwic2Vuc2l0aXZlIiwiZmlsZSIsInVwbG9hZEZyb21VcmwiLCJ1c2VyIiwidXJpIiwiaXNMaW5rIiwiY29tbWVudCIsIm5hbWUiLCJ1bmRlZmluZWQiLCJ1cGRhdGUiLCJpZCIsImZpbmRPbmVCeU9yRmFpbCIsInJlc29sdmVJbWFnZSJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxNQUFNLEVBQUVDLFVBQVUsUUFBUSxpQkFBaUI7QUFDcEQsU0FBU0MsRUFBRSxRQUFRLHlCQUFrQjtBQUlyQyxTQUFTQyxRQUFRLFFBQVEsNEJBQXFCO0FBQzlDLFNBQVNDLDJCQUEyQixRQUFRLG9CQUFhO0FBQ3pELFNBQVNDLFlBQVksUUFBUSx3QkFBeUI7QUFFdEQsU0FBU0MsUUFBUSxRQUFRLHlCQUFrQjtBQUMzQyxTQUFTQyxVQUFVLFFBQVEsK0JBQXdCO0FBQ25ELFNBQVNDLGlCQUFpQixRQUFRLDBCQUEwQjtBQUM1RCxTQUFTQyxlQUFlLFFBQVEsd0JBQXdCO0FBQ3hELFNBQVNDLFVBQVUsUUFBc0IsYUFBYTtBQUd0RCxPQUFPLE1BQU1DOzs7Ozs7SUFDSkMsT0FBZTtJQUV2QixZQUNDLEFBQ1FDLElBQVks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