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
import FFmpeg from "fluent-ffmpeg";
import { DI } from "../di-symbols.js";
import { ImageProcessingService } from "./ImageProcessingService.js";
import { createTempDir } from "../misc/create-temp.js";
import { bindThis } from "../decorators.js";
import { appendQuery, query } from "../misc/prelude/url.js";
export class VideoProcessingService {
    config;
    imageProcessingService;
    constructor(config, imageProcessingService){
        this.config = config;
        this.imageProcessingService = imageProcessingService;
    }
    async generateVideoThumbnail(source) {
        const [dir, cleanup] = await createTempDir();
        try {
            await new Promise((res, rej)=>{
                FFmpeg({
                    source
                }).on('end', res).on('error', rej).screenshot({
                    folder: dir,
                    filename: 'out.png',
                    count: 1,
                    timestamps: [
                        '5%'
                    ]
                });
            });
            return await this.imageProcessingService.convertToWebp(`${dir}/out.png`, 498, 422);
        } finally{
            cleanup();
        }
    }
    getExternalVideoThumbnailUrl(url) {
        if (this.config.videoThumbnailGenerator == null) return null;
        return appendQuery(`${this.config.videoThumbnailGenerator}/thumbnail.webp`, query({
            thumbnail: '1',
            url
        }));
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        String
    ]),
    _ts_metadata("design:returntype", Promise)
], VideoProcessingService.prototype, "generateVideoThumbnail", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        String
    ]),
    _ts_metadata("design:returntype", Object)
], VideoProcessingService.prototype, "getExternalVideoThumbnailUrl", null);
VideoProcessingService = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.config)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof Config === "undefined" ? Object : Config,
        typeof ImageProcessingService === "undefined" ? Object : ImageProcessingService
    ])
], VideoProcessingService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9jb3JlL1ZpZGVvUHJvY2Vzc2luZ1NlcnZpY2UudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEluamVjdCwgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCBGRm1wZWcgZnJvbSAnZmx1ZW50LWZmbXBlZyc7XG5pbXBvcnQgeyBESSB9IGZyb20gJ0AvZGktc3ltYm9scy5qcyc7XG5pbXBvcnQgdHlwZSB7IENvbmZpZyB9IGZyb20gJ0AvY29uZmlnLmpzJztcbmltcG9ydCB7IEltYWdlUHJvY2Vzc2luZ1NlcnZpY2UgfSBmcm9tICdAL2NvcmUvSW1hZ2VQcm9jZXNzaW5nU2VydmljZS5qcyc7XG5pbXBvcnQgdHlwZSB7IElJbWFnZSB9IGZyb20gJ0AvY29yZS9JbWFnZVByb2Nlc3NpbmdTZXJ2aWNlLmpzJztcbmltcG9ydCB7IGNyZWF0ZVRlbXBEaXIgfSBmcm9tICdAL21pc2MvY3JlYXRlLXRlbXAuanMnO1xuaW1wb3J0IHsgYmluZFRoaXMgfSBmcm9tICdAL2RlY29yYXRvcnMuanMnO1xuaW1wb3J0IHsgYXBwZW5kUXVlcnksIHF1ZXJ5IH0gZnJvbSAnQC9taXNjL3ByZWx1ZGUvdXJsLmpzJztcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGNsYXNzIFZpZGVvUHJvY2Vzc2luZ1NlcnZpY2Uge1xuXHRjb25zdHJ1Y3Rvcihcblx0XHRASW5qZWN0KERJLmNvbmZpZylcblx0XHRwcml2YXRlIGNvbmZpZzogQ29uZmlnLFxuXG5cdFx0cHJpdmF0ZSBpbWFnZVByb2Nlc3NpbmdTZXJ2aWNlOiBJbWFnZVByb2Nlc3NpbmdTZXJ2aWNlLFxuXHQpIHtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgZ2VuZXJhdGVWaWRlb1RodW1ibmFpbChzb3VyY2U6IHN0cmluZyk6IFByb21pc2U8SUltYWdlPiB7XG5cdFx0Y29uc3QgW2RpciwgY2xlYW51cF0gPSBhd2FpdCBjcmVhdGVUZW1wRGlyKCk7XG5cblx0XHR0cnkge1xuXHRcdFx0YXdhaXQgbmV3IFByb21pc2UoKHJlcywgcmVqKSA9PiB7XG5cdFx0XHRcdEZGbXBlZyh7XG5cdFx0XHRcdFx0c291cmNlLFxuXHRcdFx0XHR9KVxuXHRcdFx0XHRcdC5vbignZW5kJywgcmVzKVxuXHRcdFx0XHRcdC5vbignZXJyb3InLCByZWopXG5cdFx0XHRcdFx0LnNjcmVlbnNob3Qoe1xuXHRcdFx0XHRcdFx0Zm9sZGVyOiBkaXIsXG5cdFx0XHRcdFx0XHRmaWxlbmFtZTogJ291dC5wbmcnLFx0Ly8gbXVzdCBoYXZlIC5wbmcgZXh0ZW5zaW9uXG5cdFx0XHRcdFx0XHRjb3VudDogMSxcblx0XHRcdFx0XHRcdHRpbWVzdGFtcHM6IFsnNSUnXSxcblx0XHRcdFx0XHR9KTtcblx0XHRcdH0pO1xuXG5cdFx0XHRyZXR1cm4gYXdhaXQgdGhpcy5pbWFnZVByb2Nlc3NpbmdTZXJ2aWNlLmNvbnZlcnRUb1dlYnAoYCR7ZGlyfS9vdXQucG5nYCwgNDk4LCA0MjIpO1xuXHRcdH0gZmluYWxseSB7XG5cdFx0XHRjbGVhbnVwKCk7XG5cdFx0fVxuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBnZXRFeHRlcm5hbFZpZGVvVGh1bWJuYWlsVXJsKHVybDogc3RyaW5nKTogc3RyaW5nIHwgbnVsbCB7XG5cdFx0aWYgKHRoaXMuY29uZmlnLnZpZGVvVGh1bWJuYWlsR2VuZXJhdG9yID09IG51bGwpIHJldHVybiBudWxsO1xuXG5cdFx0cmV0dXJuIGFwcGVuZFF1ZXJ5KFxuXHRcdFx0YCR7dGhpcy5jb25maWcudmlkZW9UaHVtYm5haWxHZW5lcmF0b3J9L3RodW1ibmFpbC53ZWJwYCxcblx0XHRcdHF1ZXJ5KHtcblx0XHRcdFx0dGh1bWJuYWlsOiAnMScsXG5cdFx0XHRcdHVybCxcblx0XHRcdH0pLFxuXHRcdCk7XG5cdH1cbn1cblxuIl0sIm5hbWVzIjpbIkluamVjdCIsIkluamVjdGFibGUiLCJGRm1wZWciLCJESSIsIkltYWdlUHJvY2Vzc2luZ1NlcnZpY2UiLCJjcmVhdGVUZW1wRGlyIiwiYmluZFRoaXMiLCJhcHBlbmRRdWVyeSIsInF1ZXJ5IiwiVmlkZW9Qcm9jZXNzaW5nU2VydmljZSIsImNvbmZpZyIsImltYWdlUHJvY2Vzc2luZ1NlcnZpY2UiLCJnZW5lcmF0ZVZpZGVvVGh1bWJuYWlsIiwic291cmNlIiwiZGlyIiwiY2xlYW51cCIsIlByb21pc2UiLCJyZXMiLCJyZWoiLCJvbiIsInNjcmVlbnNob3QiLCJmb2xkZXIiLCJmaWxlbmFtZSIsImNvdW50IiwidGltZXN0YW1wcyIsImNvbnZlcnRUb1dlYnAiLCJnZXRFeHRlcm5hbFZpZGVvVGh1bWJuYWlsVXJsIiwidXJsIiwidmlkZW9UaHVtYm5haWxHZW5lcmF0b3IiLCJ0aHVtYm5haWwiXSwibWFwcGluZ3MiOiI7Ozs7Ozs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBU0EsTUFBTSxFQUFFQyxVQUFVLFFBQVEsaUJBQWlCO0FBQ3BELE9BQU9DLFlBQVksZ0JBQWdCO0FBQ25DLFNBQVNDLEVBQUUsUUFBUSxtQkFBa0I7QUFFckMsU0FBU0Msc0JBQXNCLFFBQVEsOEJBQW1DO0FBRTFFLFNBQVNDLGFBQWEsUUFBUSx5QkFBd0I7QUFDdEQsU0FBU0MsUUFBUSxRQUFRLG1CQUFrQjtBQUMzQyxTQUFTQyxXQUFXLEVBQUVDLEtBQUssUUFBUSx5QkFBd0I7QUFHM0QsT0FBTyxNQUFNQzs7O0lBQ1osWUFDQyxBQUNRQyxNQUFjLEVBRXRCLEFBQVFDLHNCQUE4QyxDQUNyRDthQUhPRCxTQUFBQTthQUVBQyx5QkFBQUE7SUFFVDtJQUVBLE1BQ2FDLHVCQUF1QkMsTUFBYyxFQUFtQjtRQUNwRSxNQUFNLENBQUNDLEtBQUtDLFFBQVEsR0FBRyxNQUFNVjtRQUU3QixJQUFJO1lBQ0gsTUFBTSxJQUFJVyxRQUFRLENBQUNDLEtBQUtDO2dCQUN2QmhCLE9BQU87b0JBQ05XO2dCQUNELEdBQ0VNLEVBQUUsQ0FBQyxPQUFPRixLQUNWRSxFQUFFLENBQUMsU0FBU0QsS0FDWkUsVUFBVSxDQUFDO29CQUNYQyxRQUFRUDtvQkFDUlEsVUFBVTtvQkFDVkMsT0FBTztvQkFDUEMsWUFBWTt3QkFBQztxQkFBSztnQkFDbkI7WUFDRjtZQUVBLE9BQU8sTUFBTSxJQUFJLENBQUNiLHNCQUFzQixDQUFDYyxhQUFhLENBQUMsR0FBR1gsSUFBSSxRQUFRLENBQUMsRUFBRSxLQUFLO1FBQy9FLFNBQVU7WUFDVEM7UUFDRDtJQUNEO0lBR09XLDZCQUE2QkMsR0FBVyxFQUFpQjtRQUMvRCxJQUFJLElBQUksQ0FBQ2pCLE1BQU0sQ0FBQ2tCLHVCQUF1QixJQUFJLE1BQU0sT0FBTztRQUV4RCxPQUFPckIsWUFDTixHQUFHLElBQUksQ0FBQ0csTUFBTSxDQUFDa0IsdUJBQXVCLENBQUMsZUFBZSxDQUFDLEVBQ3ZEcEIsTUFBTTtZQUNMcUIsV0FBVztZQUNYRjtRQUNEO0lBRUY7QUFDRDs7Ozs7Ozs7Ozs7Ozs7Ozs7OzsyQkE1Q2FqQiJ9