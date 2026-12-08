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
 */ import ms from "ms";
import { Inject, Injectable } from "@nestjs/common";
import { DB_MAX_IMAGE_COMMENT_LENGTH } from "../../../../../const.js";
import { IdentifiableError } from "../../../../../misc/identifiable-error.js";
import { Endpoint } from "../../../endpoint-base.js";
import { DriveFileEntityService } from "../../../../../core/entities/DriveFileEntityService.js";
import { DriveService } from "../../../../../core/DriveService.js";
import { MiMeta } from "../../../../../models/_.js";
import { DI } from "../../../../../di-symbols.js";
import { ApiError } from "../../../error.js";
export const meta = {
    tags: [
        'drive'
    ],
    requireCredential: true,
    prohibitMoved: true,
    limit: {
        duration: ms('1hour'),
        max: 120
    },
    requireFile: true,
    kind: 'write:drive',
    description: 'Upload a new drive file.',
    res: {
        type: 'object',
        optional: false,
        nullable: false,
        ref: 'DriveFile'
    },
    errors: {
        invalidFileName: {
            message: 'Invalid file name.',
            code: 'INVALID_FILE_NAME',
            id: 'f449b209-0c60-4e51-84d5-29486263bfd4'
        },
        inappropriate: {
            message: 'Cannot upload the file because it has been determined that it possibly contains inappropriate content.',
            code: 'INAPPROPRIATE',
            id: 'bec5bd69-fba3-43c9-b4fb-2894b66ad5d2'
        },
        noFreeSpace: {
            message: 'Cannot upload the file because you have no free space of drive.',
            code: 'NO_FREE_SPACE',
            id: 'd08dbc37-a6a9-463a-8c47-96c32ab5f064'
        },
        maxFileSizeExceeded: {
            message: 'Cannot upload the file because it exceeds the maximum file size.',
            code: 'MAX_FILE_SIZE_EXCEEDED',
            id: 'b9d8c348-33f0-4673-b9a9-5d4da058977a',
            httpStatusCode: 413
        },
        unallowedFileType: {
            message: 'Cannot upload the file because it is an unallowed file type.',
            code: 'UNALLOWED_FILE_TYPE',
            id: '4becd248-7f2c-48c4-a9f0-75edc4f9a1ea'
        }
    }
};
export const paramDef = {
    type: 'object',
    properties: {
        folderId: {
            type: 'string',
            format: 'misskey:id',
            nullable: true,
            default: null
        },
        name: {
            type: 'string',
            nullable: true,
            default: null
        },
        comment: {
            type: 'string',
            nullable: true,
            maxLength: DB_MAX_IMAGE_COMMENT_LENGTH,
            default: null
        },
        isSensitive: {
            type: 'boolean',
            default: false
        },
        force: {
            type: 'boolean',
            default: false
        }
    },
    required: []
};
export default class _class extends Endpoint {
    serverSettings;
    driveFileEntityService;
    driveService;
    constructor(serverSettings, driveFileEntityService, driveService){
        super(meta, paramDef, async (ps, me, _, file, cleanup, ip, headers)=>{
            // Get 'name' parameter
            let name = ps.name ?? file.name ?? null;
            if (name != null) {
                name = name.trim();
                if (name.length === 0) {
                    name = null;
                } else if (name === 'blob') {
                    name = null;
                } else if (!this.driveFileEntityService.validateFileName(name)) {
                    throw new ApiError(meta.errors.invalidFileName);
                }
            }
            try {
                // Create file
                const driveFile = await this.driveService.addFile({
                    user: me,
                    path: file.path,
                    name,
                    comment: ps.comment,
                    folderId: ps.folderId,
                    force: ps.force,
                    sensitive: ps.isSensitive,
                    requestIp: this.serverSettings.enableIpLogging ? ip : null,
                    requestHeaders: this.serverSettings.enableIpLogging ? headers : null
                });
                return await this.driveFileEntityService.pack(driveFile, {
                    self: true
                });
            } catch (err) {
                if (err instanceof Error || typeof err === 'string') {
                    console.error(err);
                }
                if (err instanceof IdentifiableError) {
                    if (err.id === '282f77bf-5816-4f72-9264-aa14d8261a21') throw new ApiError(meta.errors.inappropriate);
                    if (err.id === 'c6244ed2-a39a-4e1c-bf93-f0fbd7764fa6') throw new ApiError(meta.errors.noFreeSpace);
                    if (err.id === 'f9e4e5f3-4df4-40b5-b400-f236945f7073') throw new ApiError(meta.errors.maxFileSizeExceeded);
                    if (err.id === 'bd71c601-f9b0-4808-9137-a330647ced9b') throw new ApiError(meta.errors.unallowedFileType);
                }
                throw new ApiError();
            } finally{
                cleanup();
            }
        }), this.serverSettings = serverSettings, this.driveFileEntityService = driveFileEntityService, this.driveService = driveService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.meta)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiMeta === "undefined" ? Object : MiMeta,
        typeof DriveFileEntityService === "undefined" ? Object : DriveFileEntityService,
        typeof DriveService === "undefined" ? Object : DriveService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9kcml2ZS9maWxlcy9jcmVhdGUudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCBtcyBmcm9tICdtcyc7XG5pbXBvcnQgeyBJbmplY3QsIEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgeyBEQl9NQVhfSU1BR0VfQ09NTUVOVF9MRU5HVEggfSBmcm9tICdAL2NvbnN0LmpzJztcbmltcG9ydCB7IElkZW50aWZpYWJsZUVycm9yIH0gZnJvbSAnQC9taXNjL2lkZW50aWZpYWJsZS1lcnJvci5qcyc7XG5pbXBvcnQgeyBFbmRwb2ludCB9IGZyb20gJ0Avc2VydmVyL2FwaS9lbmRwb2ludC1iYXNlLmpzJztcbmltcG9ydCB7IERyaXZlRmlsZUVudGl0eVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvZW50aXRpZXMvRHJpdmVGaWxlRW50aXR5U2VydmljZS5qcyc7XG5pbXBvcnQgeyBEcml2ZVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvRHJpdmVTZXJ2aWNlLmpzJztcbmltcG9ydCB7IE1pTWV0YSB9IGZyb20gJ0AvbW9kZWxzL18uanMnO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuaW1wb3J0IHsgQXBpRXJyb3IgfSBmcm9tICcuLi8uLi8uLi9lcnJvci5qcyc7XG5cbmV4cG9ydCBjb25zdCBtZXRhID0ge1xuXHR0YWdzOiBbJ2RyaXZlJ10sXG5cblx0cmVxdWlyZUNyZWRlbnRpYWw6IHRydWUsXG5cblx0cHJvaGliaXRNb3ZlZDogdHJ1ZSxcblxuXHRsaW1pdDoge1xuXHRcdGR1cmF0aW9uOiBtcygnMWhvdXInKSxcblx0XHRtYXg6IDEyMCxcblx0fSxcblxuXHRyZXF1aXJlRmlsZTogdHJ1ZSxcblxuXHRraW5kOiAnd3JpdGU6ZHJpdmUnLFxuXG5cdGRlc2NyaXB0aW9uOiAnVXBsb2FkIGEgbmV3IGRyaXZlIGZpbGUuJyxcblxuXHRyZXM6IHtcblx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRyZWY6ICdEcml2ZUZpbGUnLFxuXHR9LFxuXG5cdGVycm9yczoge1xuXHRcdGludmFsaWRGaWxlTmFtZToge1xuXHRcdFx0bWVzc2FnZTogJ0ludmFsaWQgZmlsZSBuYW1lLicsXG5cdFx0XHRjb2RlOiAnSU5WQUxJRF9GSUxFX05BTUUnLFxuXHRcdFx0aWQ6ICdmNDQ5YjIwOS0wYzYwLTRlNTEtODRkNS0yOTQ4NjI2M2JmZDQnLFxuXHRcdH0sXG5cblx0XHRpbmFwcHJvcHJpYXRlOiB7XG5cdFx0XHRtZXNzYWdlOiAnQ2Fubm90IHVwbG9hZCB0aGUgZmlsZSBiZWNhdXNlIGl0IGhhcyBiZWVuIGRldGVybWluZWQgdGhhdCBpdCBwb3NzaWJseSBjb250YWlucyBpbmFwcHJvcHJpYXRlIGNvbnRlbnQuJyxcblx0XHRcdGNvZGU6ICdJTkFQUFJPUFJJQVRFJyxcblx0XHRcdGlkOiAnYmVjNWJkNjktZmJhMy00M2M5LWI0ZmItMjg5NGI2NmFkNWQyJyxcblx0XHR9LFxuXG5cdFx0bm9GcmVlU3BhY2U6IHtcblx0XHRcdG1lc3NhZ2U6ICdDYW5ub3QgdXBsb2FkIHRoZSBmaWxlIGJlY2F1c2UgeW91IGhhdmUgbm8gZnJlZSBzcGFjZSBvZiBkcml2ZS4nLFxuXHRcdFx0Y29kZTogJ05PX0ZSRUVfU1BBQ0UnLFxuXHRcdFx0aWQ6ICdkMDhkYmMzNy1hNmE5LTQ2M2EtOGM0Ny05NmMzMmFiNWYwNjQnLFxuXHRcdH0sXG5cblx0XHRtYXhGaWxlU2l6ZUV4Y2VlZGVkOiB7XG5cdFx0XHRtZXNzYWdlOiAnQ2Fubm90IHVwbG9hZCB0aGUgZmlsZSBiZWNhdXNlIGl0IGV4Y2VlZHMgdGhlIG1heGltdW0gZmlsZSBzaXplLicsXG5cdFx0XHRjb2RlOiAnTUFYX0ZJTEVfU0laRV9FWENFRURFRCcsXG5cdFx0XHRpZDogJ2I5ZDhjMzQ4LTMzZjAtNDY3My1iOWE5LTVkNGRhMDU4OTc3YScsXG5cdFx0XHRodHRwU3RhdHVzQ29kZTogNDEzLFxuXHRcdH0sXG5cblx0XHR1bmFsbG93ZWRGaWxlVHlwZToge1xuXHRcdFx0bWVzc2FnZTogJ0Nhbm5vdCB1cGxvYWQgdGhlIGZpbGUgYmVjYXVzZSBpdCBpcyBhbiB1bmFsbG93ZWQgZmlsZSB0eXBlLicsXG5cdFx0XHRjb2RlOiAnVU5BTExPV0VEX0ZJTEVfVFlQRScsXG5cdFx0XHRpZDogJzRiZWNkMjQ4LTdmMmMtNDhjNC1hOWYwLTc1ZWRjNGY5YTFlYScsXG5cdFx0fSxcblx0fSxcbn0gYXMgY29uc3Q7XG5cbmV4cG9ydCBjb25zdCBwYXJhbURlZiA9IHtcblx0dHlwZTogJ29iamVjdCcsXG5cdHByb3BlcnRpZXM6IHtcblx0XHRmb2xkZXJJZDogeyB0eXBlOiAnc3RyaW5nJywgZm9ybWF0OiAnbWlzc2tleTppZCcsIG51bGxhYmxlOiB0cnVlLCBkZWZhdWx0OiBudWxsIH0sXG5cdFx0bmFtZTogeyB0eXBlOiAnc3RyaW5nJywgbnVsbGFibGU6IHRydWUsIGRlZmF1bHQ6IG51bGwgfSxcblx0XHRjb21tZW50OiB7IHR5cGU6ICdzdHJpbmcnLCBudWxsYWJsZTogdHJ1ZSwgbWF4TGVuZ3RoOiBEQl9NQVhfSU1BR0VfQ09NTUVOVF9MRU5HVEgsIGRlZmF1bHQ6IG51bGwgfSxcblx0XHRpc1NlbnNpdGl2ZTogeyB0eXBlOiAnYm9vbGVhbicsIGRlZmF1bHQ6IGZhbHNlIH0sXG5cdFx0Zm9yY2U6IHsgdHlwZTogJ2Jvb2xlYW4nLCBkZWZhdWx0OiBmYWxzZSB9LFxuXHR9LFxuXHRyZXF1aXJlZDogW10sXG59IGFzIGNvbnN0O1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgZGVmYXVsdCBjbGFzcyBleHRlbmRzIEVuZHBvaW50PHR5cGVvZiBtZXRhLCB0eXBlb2YgcGFyYW1EZWY+IHsgLy8gZXNsaW50LWRpc2FibGUtbGluZSBpbXBvcnQvbm8tZGVmYXVsdC1leHBvcnRcblx0Y29uc3RydWN0b3IoXG5cdFx0QEluamVjdChESS5tZXRhKVxuXHRcdHByaXZhdGUgc2VydmVyU2V0dGluZ3M6IE1pTWV0YSxcblxuXHRcdHByaXZhdGUgZHJpdmVGaWxlRW50aXR5U2VydmljZTogRHJpdmVGaWxlRW50aXR5U2VydmljZSxcblx0XHRwcml2YXRlIGRyaXZlU2VydmljZTogRHJpdmVTZXJ2aWNlLFxuXHQpIHtcblx0XHRzdXBlcihtZXRhLCBwYXJhbURlZiwgYXN5bmMgKHBzLCBtZSwgXywgZmlsZSwgY2xlYW51cCwgaXAsIGhlYWRlcnMpID0+IHtcblx0XHRcdC8vIEdldCAnbmFtZScgcGFyYW1ldGVyXG5cdFx0XHRsZXQgbmFtZSA9IHBzLm5hbWUgPz8gZmlsZSEubmFtZSA/PyBudWxsO1xuXHRcdFx0aWYgKG5hbWUgIT0gbnVsbCkge1xuXHRcdFx0XHRuYW1lID0gbmFtZS50cmltKCk7XG5cdFx0XHRcdGlmIChuYW1lLmxlbmd0aCA9PT0gMCkge1xuXHRcdFx0XHRcdG5hbWUgPSBudWxsO1xuXHRcdFx0XHR9IGVsc2UgaWYgKG5hbWUgPT09ICdibG9iJykge1xuXHRcdFx0XHRcdG5hbWUgPSBudWxsO1xuXHRcdFx0XHR9IGVsc2UgaWYgKCF0aGlzLmRyaXZlRmlsZUVudGl0eVNlcnZpY2UudmFsaWRhdGVGaWxlTmFtZShuYW1lKSkge1xuXHRcdFx0XHRcdHRocm93IG5ldyBBcGlFcnJvcihtZXRhLmVycm9ycy5pbnZhbGlkRmlsZU5hbWUpO1xuXHRcdFx0XHR9XG5cdFx0XHR9XG5cblx0XHRcdHRyeSB7XG5cdFx0XHRcdC8vIENyZWF0ZSBmaWxlXG5cdFx0XHRcdGNvbnN0IGRyaXZlRmlsZSA9IGF3YWl0IHRoaXMuZHJpdmVTZXJ2aWNlLmFkZEZpbGUoe1xuXHRcdFx0XHRcdHVzZXI6IG1lLFxuXHRcdFx0XHRcdHBhdGg6IGZpbGUhLnBhdGgsXG5cdFx0XHRcdFx0bmFtZSxcblx0XHRcdFx0XHRjb21tZW50OiBwcy5jb21tZW50LFxuXHRcdFx0XHRcdGZvbGRlcklkOiBwcy5mb2xkZXJJZCxcblx0XHRcdFx0XHRmb3JjZTogcHMuZm9yY2UsXG5cdFx0XHRcdFx0c2Vuc2l0aXZlOiBwcy5pc1NlbnNpdGl2ZSxcblx0XHRcdFx0XHRyZXF1ZXN0SXA6IHRoaXMuc2VydmVyU2V0dGluZ3MuZW5hYmxlSXBMb2dnaW5nID8gaXAgOiBudWxsLFxuXHRcdFx0XHRcdHJlcXVlc3RIZWFkZXJzOiB0aGlzLnNlcnZlclNldHRpbmdzLmVuYWJsZUlwTG9nZ2luZyA/IGhlYWRlcnMgOiBudWxsLFxuXHRcdFx0XHR9KTtcblx0XHRcdFx0cmV0dXJuIGF3YWl0IHRoaXMuZHJpdmVGaWxlRW50aXR5U2VydmljZS5wYWNrKGRyaXZlRmlsZSwgeyBzZWxmOiB0cnVlIH0pO1xuXHRcdFx0fSBjYXRjaCAoZXJyKSB7XG5cdFx0XHRcdGlmIChlcnIgaW5zdGFuY2VvZiBFcnJvciB8fCB0eXBlb2YgZXJyID09PSAnc3RyaW5nJykge1xuXHRcdFx0XHRcdGNvbnNvbGUuZXJyb3IoZXJyKTtcblx0XHRcdFx0fVxuXHRcdFx0XHRpZiAoZXJyIGluc3RhbmNlb2YgSWRlbnRpZmlhYmxlRXJyb3IpIHtcblx0XHRcdFx0XHRpZiAoZXJyLmlkID09PSAnMjgyZjc3YmYtNTgxNi00ZjcyLTkyNjQtYWExNGQ4MjYxYTIxJykgdGhyb3cgbmV3IEFwaUVycm9yKG1ldGEuZXJyb3JzLmluYXBwcm9wcmlhdGUpO1xuXHRcdFx0XHRcdGlmIChlcnIuaWQgPT09ICdjNjI0NGVkMi1hMzlhLTRlMWMtYmY5My1mMGZiZDc3NjRmYTYnKSB0aHJvdyBuZXcgQXBpRXJyb3IobWV0YS5lcnJvcnMubm9GcmVlU3BhY2UpO1xuXHRcdFx0XHRcdGlmIChlcnIuaWQgPT09ICdmOWU0ZTVmMy00ZGY0LTQwYjUtYjQwMC1mMjM2OTQ1ZjcwNzMnKSB0aHJvdyBuZXcgQXBpRXJyb3IobWV0YS5lcnJvcnMubWF4RmlsZVNpemVFeGNlZWRlZCk7XG5cdFx0XHRcdFx0aWYgKGVyci5pZCA9PT0gJ2JkNzFjNjAxLWY5YjAtNDgwOC05MTM3LWEzMzA2NDdjZWQ5YicpIHRocm93IG5ldyBBcGlFcnJvcihtZXRhLmVycm9ycy51bmFsbG93ZWRGaWxlVHlwZSk7XG5cdFx0XHRcdH1cblx0XHRcdFx0dGhyb3cgbmV3IEFwaUVycm9yKCk7XG5cdFx0XHR9IGZpbmFsbHkge1xuXHRcdFx0XHRjbGVhbnVwISgpO1xuXHRcdFx0fVxuXHRcdH0pO1xuXHR9XG59XG4iXSwibmFtZXMiOlsibXMiLCJJbmplY3QiLCJJbmplY3RhYmxlIiwiREJfTUFYX0lNQUdFX0NPTU1FTlRfTEVOR1RIIiwiSWRlbnRpZmlhYmxlRXJyb3IiLCJFbmRwb2ludCIsIkRyaXZlRmlsZUVudGl0eVNlcnZpY2UiLCJEcml2ZVNlcnZpY2UiLCJNaU1ldGEiLCJESSIsIkFwaUVycm9yIiwibWV0YSIsInRhZ3MiLCJyZXF1aXJlQ3JlZGVudGlhbCIsInByb2hpYml0TW92ZWQiLCJsaW1pdCIsImR1cmF0aW9uIiwibWF4IiwicmVxdWlyZUZpbGUiLCJraW5kIiwiZGVzY3JpcHRpb24iLCJyZXMiLCJ0eXBlIiwib3B0aW9uYWwiLCJudWxsYWJsZSIsInJlZiIsImVycm9ycyIsImludmFsaWRGaWxlTmFtZSIsIm1lc3NhZ2UiLCJjb2RlIiwiaWQiLCJpbmFwcHJvcHJpYXRlIiwibm9GcmVlU3BhY2UiLCJtYXhGaWxlU2l6ZUV4Y2VlZGVkIiwiaHR0cFN0YXR1c0NvZGUiLCJ1bmFsbG93ZWRGaWxlVHlwZSIsInBhcmFtRGVmIiwicHJvcGVydGllcyIsImZvbGRlcklkIiwiZm9ybWF0IiwiZGVmYXVsdCIsIm5hbWUiLCJjb21tZW50IiwibWF4TGVuZ3RoIiwiaXNTZW5zaXRpdmUiLCJmb3JjZSIsInJlcXVpcmVkIiwic2VydmVyU2V0dGluZ3MiLCJkcml2ZUZpbGVFbnRpdHlTZXJ2aWNlIiwiZHJpdmVTZXJ2aWNlIiwicHMiLCJtZSIsIl8iLCJmaWxlIiwiY2xlYW51cCIsImlwIiwiaGVhZGVycyIsInRyaW0iLCJsZW5ndGgiLCJ2YWxpZGF0ZUZpbGVOYW1lIiwiZHJpdmVGaWxlIiwiYWRkRmlsZSIsInVzZXIiLCJwYXRoIiwic2Vuc2l0aXZlIiwicmVxdWVzdElwIiwiZW5hYmxlSXBMb2dnaW5nIiwicmVxdWVzdEhlYWRlcnMiLCJwYWNrIiwic2VsZiIsImVyciIsIkVycm9yIiwiY29uc29sZSIsImVycm9yIl0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELE9BQU9BLFFBQVEsS0FBSztBQUNwQixTQUFTQyxNQUFNLEVBQUVDLFVBQVUsUUFBUSxpQkFBaUI7QUFDcEQsU0FBU0MsMkJBQTJCLFFBQVEsMEJBQWE7QUFDekQsU0FBU0MsaUJBQWlCLFFBQVEsNENBQStCO0FBQ2pFLFNBQVNDLFFBQVEsUUFBUSw0QkFBZ0M7QUFDekQsU0FBU0Msc0JBQXNCLFFBQVEseURBQTRDO0FBQ25GLFNBQVNDLFlBQVksUUFBUSxzQ0FBeUI7QUFDdEQsU0FBU0MsTUFBTSxRQUFRLDZCQUFnQjtBQUN2QyxTQUFTQyxFQUFFLFFBQVEsK0JBQWtCO0FBQ3JDLFNBQVNDLFFBQVEsUUFBUSxvQkFBb0I7QUFFN0MsT0FBTyxNQUFNQyxPQUFPO0lBQ25CQyxNQUFNO1FBQUM7S0FBUTtJQUVmQyxtQkFBbUI7SUFFbkJDLGVBQWU7SUFFZkMsT0FBTztRQUNOQyxVQUFVaEIsR0FBRztRQUNiaUIsS0FBSztJQUNOO0lBRUFDLGFBQWE7SUFFYkMsTUFBTTtJQUVOQyxhQUFhO0lBRWJDLEtBQUs7UUFDSkMsTUFBTTtRQUNOQyxVQUFVO1FBQU9DLFVBQVU7UUFDM0JDLEtBQUs7SUFDTjtJQUVBQyxRQUFRO1FBQ1BDLGlCQUFpQjtZQUNoQkMsU0FBUztZQUNUQyxNQUFNO1lBQ05DLElBQUk7UUFDTDtRQUVBQyxlQUFlO1lBQ2RILFNBQVM7WUFDVEMsTUFBTTtZQUNOQyxJQUFJO1FBQ0w7UUFFQUUsYUFBYTtZQUNaSixTQUFTO1lBQ1RDLE1BQU07WUFDTkMsSUFBSTtRQUNMO1FBRUFHLHFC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