/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */ import * as fs from "node:fs";
import { createTemp } from "../../misc/create-temp.js";
export class FileServerFileResolver {
    driveFilesRepository;
    fileInfoService;
    downloadService;
    internalStorageService;
    constructor(driveFilesRepository, fileInfoService, downloadService, internalStorageService){
        this.driveFilesRepository = driveFilesRepository;
        this.fileInfoService = fileInfoService;
        this.downloadService = downloadService;
        this.internalStorageService = internalStorageService;
    }
    async downloadAndDetectTypeFromUrl(url) {
        const [path, cleanup] = await createTemp();
        try {
            const { filename } = await this.downloadService.downloadUrl(url, path);
            const { mime, ext } = await this.fileInfoService.detectType(path);
            return {
                kind: 'downloaded',
                mime,
                ext,
                path,
                cleanup,
                filename
            };
        } catch (e) {
            cleanup();
            throw e;
        }
    }
    async resolveFileByAccessKey(key) {
        // Fetch drive file
        const file = await this.driveFilesRepository.createQueryBuilder('file').where('file.accessKey = :accessKey', {
            accessKey: key
        }).orWhere('file.thumbnailAccessKey = :thumbnailAccessKey', {
            thumbnailAccessKey: key
        }).orWhere('file.webpublicAccessKey = :webpublicAccessKey', {
            webpublicAccessKey: key
        }).getOne();
        if (file == null) return {
            kind: 'not-found'
        };
        const isThumbnail = file.thumbnailAccessKey === key;
        const isWebpublic = file.webpublicAccessKey === key;
        if (!file.storedInternal) {
            if (!(file.isLink && file.uri)) return {
                kind: 'unavailable'
            };
            const result = await this.downloadAndDetectTypeFromUrl(file.uri);
            const { kind: _kind, ...downloaded } = result;
            file.size = (await fs.promises.stat(downloaded.path)).size; // DB file.sizeは正確とは限らないので
            return {
                kind: 'remote',
                ...downloaded,
                url: file.uri,
                fileRole: isThumbnail ? 'thumbnail' : isWebpublic ? 'webpublic' : 'original',
                file,
                filename: file.name
            };
        }
        const path = this.internalStorageService.resolvePath(key);
        if (isThumbnail || isWebpublic) {
            const { mime, ext } = await this.fileInfoService.detectType(path);
            return {
                kind: 'stored',
                fileRole: isThumbnail ? 'thumbnail' : 'webpublic',
                file,
                filename: file.name,
                mime,
                ext,
                path
            };
        }
        return {
            kind: 'stored',
            fileRole: 'original',
            file,
            filename: file.name,
            // 古いファイルは修正前のmimeを持っているのでできるだけ修正してあげる
            mime: this.fileInfoService.fixMime(file.type),
            ext: null,
            path
        };
    }
}

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uL3NyYy9zZXJ2ZXIvZmlsZS9GaWxlU2VydmVyRmlsZVJlc29sdmVyLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgKiBhcyBmcyBmcm9tICdub2RlOmZzJztcbmltcG9ydCB0eXBlIHsgRHJpdmVGaWxlc1JlcG9zaXRvcnksIE1pRHJpdmVGaWxlIH0gZnJvbSAnQC9tb2RlbHMvXy5qcyc7XG5pbXBvcnQgeyBjcmVhdGVUZW1wIH0gZnJvbSAnQC9taXNjL2NyZWF0ZS10ZW1wLmpzJztcbmltcG9ydCB0eXBlIHsgRG93bmxvYWRTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL0Rvd25sb2FkU2VydmljZS5qcyc7XG5pbXBvcnQgdHlwZSB7IEZpbGVJbmZvU2VydmljZSB9IGZyb20gJ0AvY29yZS9GaWxlSW5mb1NlcnZpY2UuanMnO1xuaW1wb3J0IHR5cGUgeyBJbnRlcm5hbFN0b3JhZ2VTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL0ludGVybmFsU3RvcmFnZVNlcnZpY2UuanMnO1xuXG5leHBvcnQgdHlwZSBEb3dubG9hZGVkRmlsZVJlc3VsdCA9IHtcblx0a2luZDogJ2Rvd25sb2FkZWQnO1xuXHRtaW1lOiBzdHJpbmc7XG5cdGV4dDogc3RyaW5nIHwgbnVsbDtcblx0cGF0aDogc3RyaW5nO1xuXHRjbGVhbnVwOiAoKSA9PiB2b2lkO1xuXHRmaWxlbmFtZTogc3RyaW5nO1xufTtcblxuZXhwb3J0IHR5cGUgRmlsZVJlc29sdmVSZXN1bHQgPVxuXHR8IHsga2luZDogJ25vdC1mb3VuZCcgfVxuXHR8IHsga2luZDogJ3VuYXZhaWxhYmxlJyB9XG5cdHwge1xuXHRcdGtpbmQ6ICdzdG9yZWQnO1xuXHRcdGZpbGVSb2xlOiAndGh1bWJuYWlsJyB8ICd3ZWJwdWJsaWMnIHwgJ29yaWdpbmFsJztcblx0XHRmaWxlOiBNaURyaXZlRmlsZTtcblx0XHRmaWxlbmFtZTogc3RyaW5nO1xuXHRcdG1pbWU6IHN0cmluZztcblx0XHRleHQ6IHN0cmluZyB8IG51bGw7XG5cdFx0cGF0aDogc3RyaW5nO1xuXHR9XG5cdHwge1xuXHRcdGtpbmQ6ICdyZW1vdGUnO1xuXHRcdGZpbGVSb2xlOiAndGh1bWJuYWlsJyB8ICd3ZWJwdWJsaWMnIHwgJ29yaWdpbmFsJztcblx0XHRmaWxlOiBNaURyaXZlRmlsZTtcblx0XHRmaWxlbmFtZTogc3RyaW5nO1xuXHRcdHVybDogc3RyaW5nO1xuXHRcdG1pbWU6IHN0cmluZztcblx0XHRleHQ6IHN0cmluZyB8IG51bGw7XG5cdFx0cGF0aDogc3RyaW5nO1xuXHRcdGNsZWFudXA6ICgpID0+IHZvaWQ7XG5cdH07XG5cbmV4cG9ydCBjbGFzcyBGaWxlU2VydmVyRmlsZVJlc29sdmVyIHtcblx0Y29uc3RydWN0b3IoXG5cdFx0cHJpdmF0ZSBkcml2ZUZpbGVzUmVwb3NpdG9yeTogRHJpdmVGaWxlc1JlcG9zaXRvcnksXG5cdFx0cHJpdmF0ZSBmaWxlSW5mb1NlcnZpY2U6IEZpbGVJbmZvU2VydmljZSxcblx0XHRwcml2YXRlIGRvd25sb2FkU2VydmljZTogRG93bmxvYWRTZXJ2aWNlLFxuXHRcdHByaXZhdGUgaW50ZXJuYWxTdG9yYWdlU2VydmljZTogSW50ZXJuYWxTdG9yYWdlU2VydmljZSxcblx0KSB7fVxuXG5cdHB1YmxpYyBhc3luYyBkb3dubG9hZEFuZERldGVjdFR5cGVGcm9tVXJsKHVybDogc3RyaW5nKTogUHJvbWlzZTxEb3dubG9hZGVkRmlsZVJlc3VsdD4ge1xuXHRcdGNvbnN0IFtwYXRoLCBjbGVhbnVwXSA9IGF3YWl0IGNyZWF0ZVRlbXAoKTtcblx0XHR0cnkge1xuXHRcdFx0Y29uc3QgeyBmaWxlbmFtZSB9ID0gYXdhaXQgdGhpcy5kb3dubG9hZFNlcnZpY2UuZG93bmxvYWRVcmwodXJsLCBwYXRoKTtcblxuXHRcdFx0Y29uc3QgeyBtaW1lLCBleHQgfSA9IGF3YWl0IHRoaXMuZmlsZUluZm9TZXJ2aWNlLmRldGVjdFR5cGUocGF0aCk7XG5cblx0XHRcdHJldHVybiB7XG5cdFx0XHRcdGtpbmQ6ICdkb3dubG9hZGVkJyxcblx0XHRcdFx0bWltZSwgZXh0LFxuXHRcdFx0XHRwYXRoLCBjbGVhbnVwLFxuXHRcdFx0XHRmaWxlbmFtZSxcblx0XHRcdH07XG5cdFx0fSBjYXRjaCAoZSkge1xuXHRcdFx0Y2xlYW51cCgpO1xuXHRcdFx0dGhyb3cgZTtcblx0XHR9XG5cdH1cblxuXHRwdWJsaWMgYXN5bmMgcmVzb2x2ZUZpbGVCeUFjY2Vzc0tleShrZXk6IHN0cmluZyk6IFByb21pc2U8RmlsZVJlc29sdmVSZXN1bHQ+IHtcblx0XHQvLyBGZXRjaCBkcml2ZSBmaWxlXG5cdFx0Y29uc3QgZmlsZSA9IGF3YWl0IHRoaXMuZHJpdmVGaWxlc1JlcG9zaXRvcnkuY3JlYXRlUXVlcnlCdWlsZGVyKCdmaWxlJylcblx0XHRcdC53aGVyZSgnZmlsZS5hY2Nlc3NLZXkgPSA6YWNjZXNzS2V5JywgeyBhY2Nlc3NLZXk6IGtleSB9KVxuXHRcdFx0Lm9yV2hlcmUoJ2ZpbGUudGh1bWJuYWlsQWNjZXNzS2V5ID0gOnRodW1ibmFpbEFjY2Vzc0tleScsIHsgdGh1bWJuYWlsQWNjZXNzS2V5OiBrZXkgfSlcblx0XHRcdC5vcldoZXJlKCdmaWxlLndlYnB1YmxpY0FjY2Vzc0tleSA9IDp3ZWJwdWJsaWNBY2Nlc3NLZXknLCB7IHdlYnB1YmxpY0FjY2Vzc0tleToga2V5IH0pXG5cdFx0XHQuZ2V0T25lKCk7XG5cblx0XHRpZiAoZmlsZSA9PSBudWxsKSByZXR1cm4geyBraW5kOiAnbm90LWZvdW5kJyB9O1xuXG5cdFx0Y29uc3QgaXNUaHVtYm5haWwgPSBmaWxlLnRodW1ibmFpbEFjY2Vzc0tleSA9PT0ga2V5O1xuXHRcdGNvbnN0IGlzV2VicHVibGljID0gZmlsZS53ZWJwdWJsaWNBY2Nlc3NLZXkgPT09IGtleTtcblxuXHRcdGlmICghZmlsZS5zdG9yZWRJbnRlcm5hbCkge1xuXHRcdFx0aWYgKCEoZmlsZS5pc0xpbmsgJiYgZmlsZS51cmkpKSByZXR1cm4geyBraW5kOiAndW5hdmFpbGFibGUnIH07XG5cdFx0XHRjb25zdCByZXN1bHQgPSBhd2FpdCB0aGlzLmRvd25sb2FkQW5kRGV0ZWN0VHlwZUZyb21VcmwoZmlsZS51cmkpO1xuXHRcdFx0Y29uc3QgeyBraW5kOiBfa2luZCwgLi4uZG93bmxvYWRlZCB9ID0gcmVzdWx0O1xuXHRcdFx0ZmlsZS5zaXplID0gKGF3YWl0IGZzLnByb21pc2VzLnN0YXQoZG93bmxvYWRlZC5wYXRoKSkuc2l6ZTtcdC8vIERCIGZpbGUuc2l6ZeOBr+ato+eiuuOBqOOBr+mZkOOCieOBquOBhOOBruOBp1xuXHRcdFx0cmV0dXJuIHtcblx0XHRcdFx0a2luZDogJ3JlbW90ZScsXG5cdFx0XHRcdC4uLmRvd25sb2FkZWQsXG5cdFx0XHRcdHVybDogZmlsZS51cmksXG5cdFx0XHRcdGZpbGVSb2xlOiBpc1RodW1ibmFpbCA/ICd0aHVtYm5haWwnIDogaXNXZWJwdWJsaWMgPyAnd2VicHVibGljJyA6ICdvcmlnaW5hbCcsXG5cdFx0XHRcdGZpbGUsXG5cdFx0XHRcdGZpbGVuYW1lOiBmaWxlLm5hbWUsXG5cdFx0XHR9O1xuXHRcdH1cblxuXHRcdGNvbnN0IHBhdGggPSB0aGlzLmludGVybmFsU3RvcmFnZVNlcnZpY2UucmVzb2x2ZVBhdGgoa2V5KTtcblxuXHRcdGlmIChpc1RodW1ibmFpbCB8fCBpc1dlYnB1YmxpYykge1xuXHRcdFx0Y29uc3QgeyBtaW1lLCBleHQgfSA9IGF3YWl0IHRoaXMuZmlsZUluZm9TZXJ2aWNlLmRldGVjdFR5cGUocGF0aCk7XG5cdFx0XHRyZXR1cm4ge1xuXHRcdFx0XHRraW5kOiAnc3RvcmVkJyxcblx0XHRcdFx0ZmlsZVJvbGU6IGlzVGh1bWJuYWlsID8gJ3RodW1ibmFpbCcgOiAnd2VicHVibGljJyxcblx0XHRcdFx0ZmlsZSxcblx0XHRcdFx0ZmlsZW5hbWU6IGZpbGUubmFtZSxcblx0XHRcdFx0bWltZSwgZXh0LFxuXHRcdFx0XHRwYXRoLFxuXHRcdFx0fTtcblx0XHR9XG5cblx0XHRyZXR1cm4ge1xuXHRcdFx0a2luZDogJ3N0b3JlZCcsXG5cdFx0XHRmaWxlUm9sZTogJ29yaWdpbmFsJyxcblx0XHRcdGZpbGUsXG5cdFx0XHRmaWxlbmFtZTogZmlsZS5uYW1lLFxuXHRcdFx0Ly8g5Y+k44GE44OV44Kh44Kk44Or44Gv5L+u5q2j5YmN44GubWltZeOCkuaMgeOBo+OBpuOBhOOCi+OBruOBp+OBp+OBjeOCi+OBoOOBkeS/ruato+OBl+OBpuOBguOBkuOCi1xuXHRcdFx0bWltZTogdGhpcy5maWxlSW5mb1NlcnZpY2UuZml4TWltZShmaWxlLnR5cGUpLFxuXHRcdFx0ZXh0OiBudWxsLFxuXHRcdFx0cGF0aCxcblx0XHR9O1xuXHR9XG59XG4iXSwibmFtZXMiOlsiZnMiLCJjcmVhdGVUZW1wIiwiRmlsZVNlcnZlckZpbGVSZXNvbHZlciIsImRyaXZlRmlsZXNSZXBvc2l0b3J5IiwiZmlsZUluZm9TZXJ2aWNlIiwiZG93bmxvYWRTZXJ2aWNlIiwiaW50ZXJuYWxTdG9yYWdlU2VydmljZSIsImRvd25sb2FkQW5kRGV0ZWN0VHlwZUZyb21VcmwiLCJ1cmwiLCJwYXRoIiwiY2xlYW51cCIsImZpbGVuYW1lIiwiZG93bmxvYWRVcmwiLCJtaW1lIiwiZXh0IiwiZGV0ZWN0VHlwZSIsImtpbmQiLCJlIiwicmVzb2x2ZUZpbGVCeUFjY2Vzc0tleSIsImtleSIsImZpbGUiLCJjcmVhdGVRdWVyeUJ1aWxkZXIiLCJ3aGVyZSIsImFjY2Vzc0tleSIsIm9yV2hlcmUiLCJ0aHVtYm5haWxBY2Nlc3NLZXkiLCJ3ZWJwdWJsaWNBY2Nlc3NLZXkiLCJnZXRPbmUiLCJpc1RodW1ibmFpbCIsImlzV2VicHVibGljIiwic3RvcmVkSW50ZXJuYWwiLCJpc0xpbmsiLCJ1cmkiLCJyZXN1bHQiLCJfa2luZCIsImRvd25sb2FkZWQiLCJzaXplIiwicHJvbWlzZXMiLCJzdGF0IiwiZmlsZVJvbGUiLCJuYW1lIiwicmVzb2x2ZVBhdGgiLCJmaXhNaW1lIiwidHlwZSJdLCJtYXBwaW5ncyI6IkFBQUE7OztDQUdDLEdBRUQsWUFBWUEsUUFBUSxVQUFVO0FBRTlCLFNBQVNDLFVBQVUsUUFBUSw0QkFBd0I7QUFzQ25ELE9BQU8sTUFBTUM7Ozs7O0lBQ1osWUFDQyxBQUFRQyxvQkFBMEMsRUFDbEQsQUFBUUMsZUFBZ0MsRUFDeEMsQUFBUUMsZUFBZ0MsRUFDeEMsQUFBUUMsc0JBQThDLENBQ3JEO2FBSk9ILHVCQUFBQTthQUNBQyxrQkFBQUE7YUFDQUMsa0JBQUFBO2FBQ0FDLHlCQUFBQTtJQUNOO0lBRUgsTUFBYUMsNkJBQTZCQyxHQUFXLEVBQWlDO1FBQ3JGLE1BQU0sQ0FBQ0MsTUFBTUMsUUFBUSxHQUFHLE1BQU1UO1FBQzlCLElBQUk7WUFDSCxNQUFNLEVBQUVVLFFBQVEsRUFBRSxHQUFHLE1BQU0sSUFBSSxDQUFDTixlQUFlLENBQUNPLFdBQVcsQ0FBQ0osS0FBS0M7WUFFakUsTUFBTSxFQUFFSSxJQUFJLEVBQUVDLEdBQUcsRUFBRSxHQUFHLE1BQU0sSUFBSSxDQUFDVixlQUFlLENBQUNXLFVBQVUsQ0FBQ047WUFFNUQsT0FBTztnQkFDTk8sTUFBTTtnQkFDTkg7Z0JBQU1DO2dCQUNOTDtnQkFBTUM7Z0JBQ05DO1lBQ0Q7UUFDRCxFQUFFLE9BQU9NLEdBQUc7WUFDWFA7WUFDQSxNQUFNTztRQUNQO0lBQ0Q7SUFFQSxNQUFhQyx1QkFBdUJDLEdBQVcsRUFBOEI7UUFDNUUsbUJBQW1CO1FBQ25CLE1BQU1DLE9BQU8sTUFBTSxJQUFJLENBQUNqQixvQkFBb0IsQ0FBQ2tCLGtCQUFrQixDQUFDLFFBQzlEQyxLQUFLLENBQUMsK0JBQStCO1lBQUVDLFdBQVdKO1FBQUksR0FDdERLLE9BQU8sQ0FBQyxpREFBaUQ7WUFBRUMsb0JBQW9CTjtRQUFJLEdBQ25GSyxPQUFPLENBQUMsaURBQWlEO1lBQUVFLG9CQUFvQlA7UUFBSSxHQUNuRlEsTUFBTTtRQUVSLElBQUlQLFFBQVEsTUFBTSxPQUFPO1lBQUVKLE1BQU07UUFBWTtRQUU3QyxNQUFNWSxjQUFjUixLQUFLSyxrQkFBa0IsS0FBS047UUFDaEQsTUFBTVUsY0FBY1QsS0FBS00sa0JBQWtCLEtBQUtQO1FBRWhELElBQUksQ0FBQ0MsS0FBS1UsY0FBYyxFQUFFO1lBQ3pCLElBQUksQ0FBRVYsQ0FBQUEsS0FBS1csTUFBTSxJQUFJWCxLQUFLWSxHQUFHLEFBQUQsR0FBSSxPQUFPO2dCQUFFaEIsTUFBTTtZQUFjO1lBQzdELE1BQU1pQixTQUFTLE1BQU0sSUFBSSxDQUFDMUIsNEJBQTRCLENBQUNhLEtBQUtZLEdBQUc7WUFDL0QsTUFBTSxFQUFFaEIsTUFBTWtCLEtBQUssRUFBRSxHQUFHQyxZQUFZLEdBQUdGO1lBQ3ZDYixLQUFLZ0IsSUFBSSxHQUFHLEFBQUMsQ0FBQSxNQUFNcEMsR0FBR3FDLFFBQVEsQ0FBQ0MsSUFBSSxDQUFDSCxXQUFXMUIsSUFBSSxDQUFBLEVBQUcyQixJQUFJLEVBQUUsMEJBQTBCO1lBQ3RGLE9BQU87Z0JBQ05wQixNQUFNO2dCQUNOLEdBQUdtQixVQUFVO2dCQUNiM0IsS0FBS1ksS0FBS1ksR0FBRztnQkFDYk8sVUFBVVgsY0FBYyxjQUFjQyxjQUFjLGNBQWM7Z0JBQ2xFVDtnQkFDQVQsVUFBVVMsS0FBS29CLElBQUk7WUFDcEI7UUFDRDtRQUVBLE1BQU0vQixPQUFPLElBQUksQ0FBQ0gsc0JBQXNCLENBQUNtQyxXQUFXLENBQUN0QjtRQUVyRCxJQUFJUyxlQUFlQyxhQUFhO1lBQy9CLE1BQU0sRUFBRWhCLElBQUksRUFBRUMsR0FBRyxFQUFFLEdBQUcsTUFBTSxJQUFJLENBQUNWLGVBQWUsQ0FBQ1csVUFBVSxDQUFDTjtZQUM1RCxPQUFPO2dCQUNOTyxNQUFNO2dCQUNOdUIsVUFBVVgsY0FBYyxjQUFjO2dCQUN0Q1I7Z0JBQ0FULFVBQVVTLEtBQUtvQixJQUFJO2dCQUNuQjNCO2dCQUFNQztnQkFDTkw7WUFDRDtRQUNEO1FBRUEsT0FBTztZQUNOTyxNQUFNO1lBQ051QixVQUFVO1lBQ1ZuQjtZQUNBVCxVQUFVUyxLQUFLb0IsSUFBSTtZQUNuQixzQ0FBc0M7WUFDdEMzQixNQUFNLElBQUksQ0FBQ1QsZUFBZSxDQUFDc0MsT0FBTyxDQUFDdEIsS0FBS3VCLElBQUk7WUFDNUM3QixLQUFLO1lBQ0xMO1FBQ0Q7SUFDRDtBQUNEIn0=