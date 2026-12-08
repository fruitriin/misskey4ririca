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
import { Endpoint } from "../../../endpoint-base.js";
import { DI } from "../../../../../di-symbols.js";
import { CustomEmojiService } from "../../../../../core/CustomEmojiService.js";
import { EmojiEntityService } from "../../../../../core/entities/EmojiEntityService.js";
import { FILE_TYPE_IMAGE } from "../../../../../const.js";
import { ApiError } from "../../../error.js";
export const meta = {
    tags: [
        'admin'
    ],
    requireCredential: true,
    requiredRolePolicy: 'canManageCustomEmojis',
    kind: 'write:admin:emoji',
    errors: {
        noSuchFile: {
            message: 'No such file.',
            code: 'NO_SUCH_FILE',
            id: 'fc46b5a4-6b92-4c33-ac66-b806659bb5cf'
        },
        unsupportedFileType: {
            message: 'Unsupported file type.',
            code: 'UNSUPPORTED_FILE_TYPE',
            id: 'f7599d96-8750-af68-1633-9575d625c1a7'
        },
        duplicateName: {
            message: 'Duplicate name.',
            code: 'DUPLICATE_NAME',
            id: 'f7a3462c-4e6e-4069-8421-b9bd4f4c3975'
        }
    },
    res: {
        type: 'object',
        ref: 'EmojiDetailed'
    }
};
export const paramDef = {
    type: 'object',
    properties: {
        name: {
            type: 'string',
            pattern: '^[a-zA-Z0-9_]+$'
        },
        fileId: {
            type: 'string',
            format: 'misskey:id'
        },
        category: {
            type: 'string',
            nullable: true,
            description: 'Use `null` to reset the category.'
        },
        aliases: {
            type: 'array',
            items: {
                type: 'string'
            }
        },
        license: {
            type: 'string',
            nullable: true
        },
        isSensitive: {
            type: 'boolean'
        },
        localOnly: {
            type: 'boolean'
        },
        roleIdsThatCanBeUsedThisEmojiAsReaction: {
            type: 'array',
            items: {
                type: 'string'
            }
        }
    },
    required: [
        'name',
        'fileId'
    ]
};
export default class _class extends Endpoint {
    driveFilesRepository;
    customEmojiService;
    emojiEntityService;
    constructor(driveFilesRepository, customEmojiService, emojiEntityService){
        super(meta, paramDef, async (ps, me)=>{
            const driveFile = await this.driveFilesRepository.findOneBy({
                id: ps.fileId
            });
            if (driveFile == null) throw new ApiError(meta.errors.noSuchFile);
            const isDuplicate = await this.customEmojiService.checkDuplicate(ps.name);
            if (isDuplicate) throw new ApiError(meta.errors.duplicateName);
            if (!FILE_TYPE_IMAGE.includes(driveFile.type)) throw new ApiError(meta.errors.unsupportedFileType);
            const emoji = await this.customEmojiService.add({
                originalUrl: driveFile.url,
                publicUrl: driveFile.webpublicUrl ?? driveFile.url,
                fileType: driveFile.webpublicType ?? driveFile.type,
                name: ps.name,
                category: ps.category ?? null,
                aliases: ps.aliases ?? [],
                host: null,
                license: ps.license ?? null,
                isSensitive: ps.isSensitive ?? false,
                localOnly: ps.localOnly ?? false,
                roleIdsThatCanBeUsedThisEmojiAsReaction: ps.roleIdsThatCanBeUsedThisEmojiAsReaction ?? []
            }, me);
            return this.emojiEntityService.packDetailed(emoji);
        }), this.driveFilesRepository = driveFilesRepository, this.customEmojiService = customEmojiService, this.emojiEntityService = emojiEntityService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.driveFilesRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof DriveFilesRepository === "undefined" ? Object : DriveFilesRepository,
        typeof CustomEmojiService === "undefined" ? Object : CustomEmojiService,
        typeof EmojiEntityService === "undefined" ? Object : EmojiEntityService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9hZG1pbi9lbW9qaS9hZGQudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEluamVjdCwgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB7IEVuZHBvaW50IH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL2VuZHBvaW50LWJhc2UuanMnO1xuaW1wb3J0IHR5cGUgeyBEcml2ZUZpbGVzUmVwb3NpdG9yeSB9IGZyb20gJ0AvbW9kZWxzL18uanMnO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuaW1wb3J0IHsgQ3VzdG9tRW1vamlTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL0N1c3RvbUVtb2ppU2VydmljZS5qcyc7XG5pbXBvcnQgeyBFbW9qaUVudGl0eVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvZW50aXRpZXMvRW1vamlFbnRpdHlTZXJ2aWNlLmpzJztcbmltcG9ydCB7IEZJTEVfVFlQRV9JTUFHRSB9IGZyb20gJ0AvY29uc3QuanMnO1xuaW1wb3J0IHsgQXBpRXJyb3IgfSBmcm9tICcuLi8uLi8uLi9lcnJvci5qcyc7XG5cbmV4cG9ydCBjb25zdCBtZXRhID0ge1xuXHR0YWdzOiBbJ2FkbWluJ10sXG5cblx0cmVxdWlyZUNyZWRlbnRpYWw6IHRydWUsXG5cdHJlcXVpcmVkUm9sZVBvbGljeTogJ2Nhbk1hbmFnZUN1c3RvbUVtb2ppcycsXG5cdGtpbmQ6ICd3cml0ZTphZG1pbjplbW9qaScsXG5cblx0ZXJyb3JzOiB7XG5cdFx0bm9TdWNoRmlsZToge1xuXHRcdFx0bWVzc2FnZTogJ05vIHN1Y2ggZmlsZS4nLFxuXHRcdFx0Y29kZTogJ05PX1NVQ0hfRklMRScsXG5cdFx0XHRpZDogJ2ZjNDZiNWE0LTZiOTItNGMzMy1hYzY2LWI4MDY2NTliYjVjZicsXG5cdFx0fSxcblx0XHR1bnN1cHBvcnRlZEZpbGVUeXBlOiB7XG5cdFx0XHRtZXNzYWdlOiAnVW5zdXBwb3J0ZWQgZmlsZSB0eXBlLicsXG5cdFx0XHRjb2RlOiAnVU5TVVBQT1JURURfRklMRV9UWVBFJyxcblx0XHRcdGlkOiAnZjc1OTlkOTYtODc1MC1hZjY4LTE2MzMtOTU3NWQ2MjVjMWE3Jyxcblx0XHR9LFxuXHRcdGR1cGxpY2F0ZU5hbWU6IHtcblx0XHRcdG1lc3NhZ2U6ICdEdXBsaWNhdGUgbmFtZS4nLFxuXHRcdFx0Y29kZTogJ0RVUExJQ0FURV9OQU1FJyxcblx0XHRcdGlkOiAnZjdhMzQ2MmMtNGU2ZS00MDY5LTg0MjEtYjliZDRmNGMzOTc1Jyxcblx0XHR9LFxuXHR9LFxuXG5cdHJlczoge1xuXHRcdHR5cGU6ICdvYmplY3QnLFxuXHRcdHJlZjogJ0Vtb2ppRGV0YWlsZWQnLFxuXHR9LFxufSBhcyBjb25zdDtcblxuZXhwb3J0IGNvbnN0IHBhcmFtRGVmID0ge1xuXHR0eXBlOiAnb2JqZWN0Jyxcblx0cHJvcGVydGllczoge1xuXHRcdG5hbWU6IHsgdHlwZTogJ3N0cmluZycsIHBhdHRlcm46ICdeW2EtekEtWjAtOV9dKyQnIH0sXG5cdFx0ZmlsZUlkOiB7IHR5cGU6ICdzdHJpbmcnLCBmb3JtYXQ6ICdtaXNza2V5OmlkJyB9LFxuXHRcdGNhdGVnb3J5OiB7XG5cdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdG51bGxhYmxlOiB0cnVlLFxuXHRcdFx0ZGVzY3JpcHRpb246ICdVc2UgYG51bGxgIHRvIHJlc2V0IHRoZSBjYXRlZ29yeS4nLFxuXHRcdH0sXG5cdFx0YWxpYXNlczoge1xuXHRcdFx0dHlwZTogJ2FycmF5Jyxcblx0XHRcdGl0ZW1zOiB7XG5cdFx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0fSxcblx0XHR9LFxuXHRcdGxpY2Vuc2U6IHsgdHlwZTogJ3N0cmluZycsIG51bGxhYmxlOiB0cnVlIH0sXG5cdFx0aXNTZW5zaXRpdmU6IHsgdHlwZTogJ2Jvb2xlYW4nIH0sXG5cdFx0bG9jYWxPbmx5OiB7IHR5cGU6ICdib29sZWFuJyB9LFxuXHRcdHJvbGVJZHNUaGF0Q2FuQmVVc2VkVGhpc0Vtb2ppQXNSZWFjdGlvbjoge1xuXHRcdFx0dHlwZTogJ2FycmF5Jyxcblx0XHRcdGl0ZW1zOiB7XG5cdFx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0fSxcblx0XHR9LFxuXHR9LFxuXHRyZXF1aXJlZDogWyduYW1lJywgJ2ZpbGVJZCddLFxufSBhcyBjb25zdDtcblxuLy8gVE9ETzog44Ot44K444OD44Kv44KS44K144O844OT44K544Gr5YiH44KK5Ye644GZXG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBkZWZhdWx0IGNsYXNzIGV4dGVuZHMgRW5kcG9pbnQ8dHlwZW9mIG1ldGEsIHR5cGVvZiBwYXJhbURlZj4geyAvLyBlc2xpbnQtZGlzYWJsZS1saW5lIGltcG9ydC9uby1kZWZhdWx0LWV4cG9ydFxuXHRjb25zdHJ1Y3Rvcihcblx0XHRASW5qZWN0KERJLmRyaXZlRmlsZXNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgZHJpdmVGaWxlc1JlcG9zaXRvcnk6IERyaXZlRmlsZXNSZXBvc2l0b3J5LFxuXHRcdHByaXZhdGUgY3VzdG9tRW1vamlTZXJ2aWNlOiBDdXN0b21FbW9qaVNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBlbW9qaUVudGl0eVNlcnZpY2U6IEVtb2ppRW50aXR5U2VydmljZSxcblx0KSB7XG5cdFx0c3VwZXIobWV0YSwgcGFyYW1EZWYsIGFzeW5jIChwcywgbWUpID0+IHtcblx0XHRcdGNvbnN0IGRyaXZlRmlsZSA9IGF3YWl0IHRoaXMuZHJpdmVGaWxlc1JlcG9zaXRvcnkuZmluZE9uZUJ5KHsgaWQ6IHBzLmZpbGVJZCB9KTtcblx0XHRcdGlmIChkcml2ZUZpbGUgPT0gbnVsbCkgdGhyb3cgbmV3IEFwaUVycm9yKG1ldGEuZXJyb3JzLm5vU3VjaEZpbGUpO1xuXHRcdFx0Y29uc3QgaXNEdXBsaWNhdGUgPSBhd2FpdCB0aGlzLmN1c3RvbUVtb2ppU2VydmljZS5jaGVja0R1cGxpY2F0ZShwcy5uYW1lKTtcblx0XHRcdGlmIChpc0R1cGxpY2F0ZSkgdGhyb3cgbmV3IEFwaUVycm9yKG1ldGEuZXJyb3JzLmR1cGxpY2F0ZU5hbWUpO1xuXHRcdFx0aWYgKCFGSUxFX1RZUEVfSU1BR0UuaW5jbHVkZXMoZHJpdmVGaWxlLnR5cGUpKSB0aHJvdyBuZXcgQXBpRXJyb3IobWV0YS5lcnJvcnMudW5zdXBwb3J0ZWRGaWxlVHlwZSk7XG5cblx0XHRcdGNvbnN0IGVtb2ppID0gYXdhaXQgdGhpcy5jdXN0b21FbW9qaVNlcnZpY2UuYWRkKHtcblx0XHRcdFx0b3JpZ2luYWxVcmw6IGRyaXZlRmlsZS51cmwsXG5cdFx0XHRcdHB1YmxpY1VybDogZHJpdmVGaWxlLndlYnB1YmxpY1VybCA/PyBkcml2ZUZpbGUudXJsLFxuXHRcdFx0XHRmaWxlVHlwZTogZHJpdmVGaWxlLndlYnB1YmxpY1R5cGUgPz8gZHJpdmVGaWxlLnR5cGUsXG5cdFx0XHRcdG5hbWU6IHBzLm5hbWUsXG5cdFx0XHRcdGNhdGVnb3J5OiBwcy5jYXRlZ29yeSA/PyBudWxsLFxuXHRcdFx0XHRhbGlhc2VzOiBwcy5hbGlhc2VzID8/IFtdLFxuXHRcdFx0XHRob3N0OiBudWxsLFxuXHRcdFx0XHRsaWNlbnNlOiBwcy5saWNlbnNlID8/IG51bGwsXG5cdFx0XHRcdGlzU2Vuc2l0aXZlOiBwcy5pc1NlbnNpdGl2ZSA/PyBmYWxzZSxcblx0XHRcdFx0bG9jYWxPbmx5OiBwcy5sb2NhbE9ubHkgPz8gZmFsc2UsXG5cdFx0XHRcdHJvbGVJZHNUaGF0Q2FuQmVVc2VkVGhpc0Vtb2ppQXNSZWFjdGlvbjogcHMucm9sZUlkc1RoYXRDYW5CZVVzZWRUaGlzRW1vamlBc1JlYWN0aW9uID8/IFtdLFxuXHRcdFx0fSwgbWUpO1xuXG5cdFx0XHRyZXR1cm4gdGhpcy5lbW9qaUVudGl0eVNlcnZpY2UucGFja0RldGFpbGVkKGVtb2ppKTtcblx0XHR9KTtcblx0fVxufVxuIl0sIm5hbWVzIjpbIkluamVjdCIsIkluamVjdGFibGUiLCJFbmRwb2ludCIsIkRJIiwiQ3VzdG9tRW1vamlTZXJ2aWNlIiwiRW1vamlFbnRpdHlTZXJ2aWNlIiwiRklMRV9UWVBFX0lNQUdFIiwiQXBpRXJyb3IiLCJtZXRhIiwidGFncyIsInJlcXVpcmVDcmVkZW50aWFsIiwicmVxdWlyZWRSb2xlUG9saWN5Iiwia2luZCIsImVycm9ycyIsIm5vU3VjaEZpbGUiLCJtZXNzYWdlIiwiY29kZSIsImlkIiwidW5zdXBwb3J0ZWRGaWxlVHlwZSIsImR1cGxpY2F0ZU5hbWUiLCJyZXMiLCJ0eXBlIiwicmVmIiwicGFyYW1EZWYiLCJwcm9wZXJ0aWVzIiwibmFtZSIsInBhdHRlcm4iLCJmaWxlSWQiLCJmb3JtYXQiLCJjYXRlZ29yeSIsIm51bGxhYmxlIiwiZGVzY3JpcHRpb24iLCJhbGlhc2VzIiwiaXRlbXMiLCJsaWNlbnNlIiwiaXNTZW5zaXRpdmUiLCJsb2NhbE9ubHkiLCJyb2xlSWRzVGhhdENhbkJlVXNlZFRoaXNFbW9qaUFzUmVhY3Rpb24iLCJyZXF1aXJlZCIsImRyaXZlRmlsZXNSZXBvc2l0b3J5IiwiY3VzdG9tRW1vamlTZXJ2aWNlIiwiZW1vamlFbnRpdHlTZXJ2aWNlIiwicHMiLCJtZSIsImRyaXZlRmlsZSIsImZpbmRPbmVCeSIsImlzRHVwbGljYXRlIiwiY2hlY2tEdXBsaWNhdGUiLCJpbmNsdWRlcyIsImVtb2ppIiwiYWRkIiwib3JpZ2luYWxVcmwiLCJ1cmwiLCJwdWJsaWNVcmwiLCJ3ZWJwdWJsaWNVcmwiLCJmaWxlVHlwZSIsIndlYnB1YmxpY1R5cGUiLCJob3N0IiwicGFja0RldGFpbGVkIl0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLE1BQU0sRUFBRUMsVUFBVSxRQUFRLGlCQUFpQjtBQUNwRCxTQUFTQyxRQUFRLFFBQVEsNEJBQWdDO0FBRXpELFNBQVNDLEVBQUUsUUFBUSwrQkFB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