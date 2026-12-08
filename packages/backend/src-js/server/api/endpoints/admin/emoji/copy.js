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
import { DriveService } from "../../../../../core/DriveService.js";
import { CustomEmojiService } from "../../../../../core/CustomEmojiService.js";
import { EmojiEntityService } from "../../../../../core/entities/EmojiEntityService.js";
import { ApiError } from "../../../error.js";
export const meta = {
    tags: [
        'admin'
    ],
    requireCredential: true,
    requiredRolePolicy: 'canManageCustomEmojis',
    kind: 'write:admin:emoji',
    errors: {
        noSuchEmoji: {
            message: 'No such emoji.',
            code: 'NO_SUCH_EMOJI',
            id: 'e2785b66-dca3-4087-9cac-b93c541cc425'
        },
        duplicateName: {
            message: 'Duplicate name.',
            code: 'DUPLICATE_NAME',
            id: 'f7a3462c-4e6e-4069-8421-b9bd4f4c3975'
        }
    },
    res: {
        type: 'object',
        optional: false,
        nullable: false,
        properties: {
            id: {
                type: 'string',
                optional: false,
                nullable: false,
                format: 'id'
            }
        }
    }
};
export const paramDef = {
    type: 'object',
    properties: {
        emojiId: {
            type: 'string',
            format: 'misskey:id'
        }
    },
    required: [
        'emojiId'
    ]
};
export default class _class extends Endpoint {
    emojisRepository;
    emojiEntityService;
    customEmojiService;
    driveService;
    constructor(emojisRepository, emojiEntityService, customEmojiService, driveService){
        super(meta, paramDef, async (ps, me)=>{
            const emoji = await this.emojisRepository.findOneBy({
                id: ps.emojiId
            });
            if (emoji == null) {
                throw new ApiError(meta.errors.noSuchEmoji);
            }
            let driveFile;
            try {
                // Create file
                driveFile = await this.driveService.uploadFromUrl({
                    url: emoji.originalUrl,
                    user: null,
                    force: true
                });
            } catch (_) {
                // TODO: need to return Drive Error
                throw new ApiError();
            }
            // Duplication Check
            const isDuplicate = await this.customEmojiService.checkDuplicate(emoji.name);
            if (isDuplicate) throw new ApiError(meta.errors.duplicateName);
            const addedEmoji = await this.customEmojiService.add({
                originalUrl: driveFile.url,
                publicUrl: driveFile.webpublicUrl ?? driveFile.url,
                fileType: driveFile.webpublicType ?? driveFile.type,
                name: emoji.name,
                category: emoji.category,
                aliases: emoji.aliases,
                host: null,
                license: emoji.license,
                isSensitive: emoji.isSensitive,
                localOnly: emoji.localOnly,
                roleIdsThatCanBeUsedThisEmojiAsReaction: emoji.roleIdsThatCanBeUsedThisEmojiAsReaction
            }, me);
            return this.emojiEntityService.packDetailed(addedEmoji);
        }), this.emojisRepository = emojisRepository, this.emojiEntityService = emojiEntityService, this.customEmojiService = customEmojiService, this.driveService = driveService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.emojisRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof EmojisRepository === "undefined" ? Object : EmojisRepository,
        typeof EmojiEntityService === "undefined" ? Object : EmojiEntityService,
        typeof CustomEmojiService === "undefined" ? Object : CustomEmojiService,
        typeof DriveService === "undefined" ? Object : DriveService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9hZG1pbi9lbW9qaS9jb3B5LnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBJbmplY3QsIEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgeyBFbmRwb2ludCB9IGZyb20gJ0Avc2VydmVyL2FwaS9lbmRwb2ludC1iYXNlLmpzJztcbmltcG9ydCB0eXBlIHsgRW1vamlzUmVwb3NpdG9yeSB9IGZyb20gJ0AvbW9kZWxzL18uanMnO1xuaW1wb3J0IHR5cGUgeyBNaURyaXZlRmlsZSB9IGZyb20gJ0AvbW9kZWxzL0RyaXZlRmlsZS5qcyc7XG5pbXBvcnQgeyBESSB9IGZyb20gJ0AvZGktc3ltYm9scy5qcyc7XG5pbXBvcnQgeyBEcml2ZVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvRHJpdmVTZXJ2aWNlLmpzJztcbmltcG9ydCB7IEN1c3RvbUVtb2ppU2VydmljZSB9IGZyb20gJ0AvY29yZS9DdXN0b21FbW9qaVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgRW1vamlFbnRpdHlTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL2VudGl0aWVzL0Vtb2ppRW50aXR5U2VydmljZS5qcyc7XG5pbXBvcnQgeyBBcGlFcnJvciB9IGZyb20gJy4uLy4uLy4uL2Vycm9yLmpzJztcblxuZXhwb3J0IGNvbnN0IG1ldGEgPSB7XG5cdHRhZ3M6IFsnYWRtaW4nXSxcblxuXHRyZXF1aXJlQ3JlZGVudGlhbDogdHJ1ZSxcblx0cmVxdWlyZWRSb2xlUG9saWN5OiAnY2FuTWFuYWdlQ3VzdG9tRW1vamlzJyxcblx0a2luZDogJ3dyaXRlOmFkbWluOmVtb2ppJyxcblxuXHRlcnJvcnM6IHtcblx0XHRub1N1Y2hFbW9qaToge1xuXHRcdFx0bWVzc2FnZTogJ05vIHN1Y2ggZW1vamkuJyxcblx0XHRcdGNvZGU6ICdOT19TVUNIX0VNT0pJJyxcblx0XHRcdGlkOiAnZTI3ODViNjYtZGNhMy00MDg3LTljYWMtYjkzYzU0MWNjNDI1Jyxcblx0XHR9LFxuXHRcdGR1cGxpY2F0ZU5hbWU6IHtcblx0XHRcdG1lc3NhZ2U6ICdEdXBsaWNhdGUgbmFtZS4nLFxuXHRcdFx0Y29kZTogJ0RVUExJQ0FURV9OQU1FJyxcblx0XHRcdGlkOiAnZjdhMzQ2MmMtNGU2ZS00MDY5LTg0MjEtYjliZDRmNGMzOTc1Jyxcblx0XHR9LFxuXHR9LFxuXG5cdHJlczoge1xuXHRcdHR5cGU6ICdvYmplY3QnLFxuXHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdHByb3BlcnRpZXM6IHtcblx0XHRcdGlkOiB7XG5cdFx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdFx0Zm9ybWF0OiAnaWQnLFxuXHRcdFx0fSxcblx0XHR9LFxuXHR9LFxufSBhcyBjb25zdDtcblxuZXhwb3J0IGNvbnN0IHBhcmFtRGVmID0ge1xuXHR0eXBlOiAnb2JqZWN0Jyxcblx0cHJvcGVydGllczoge1xuXHRcdGVtb2ppSWQ6IHsgdHlwZTogJ3N0cmluZycsIGZvcm1hdDogJ21pc3NrZXk6aWQnIH0sXG5cdH0sXG5cdHJlcXVpcmVkOiBbJ2Vtb2ppSWQnXSxcbn0gYXMgY29uc3Q7XG5cbi8vIFRPRE86IOODreOCuOODg+OCr+OCkuOCteODvOODk+OCueOBq+WIh+OCiuWHuuOBmVxuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgZGVmYXVsdCBjbGFzcyBleHRlbmRzIEVuZHBvaW50PHR5cGVvZiBtZXRhLCB0eXBlb2YgcGFyYW1EZWY+IHsgLy8gZXNsaW50LWRpc2FibGUtbGluZSBpbXBvcnQvbm8tZGVmYXVsdC1leHBvcnRcblx0Y29uc3RydWN0b3IoXG5cdFx0QEluamVjdChESS5lbW9qaXNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgZW1vamlzUmVwb3NpdG9yeTogRW1vamlzUmVwb3NpdG9yeSxcblx0XHRwcml2YXRlIGVtb2ppRW50aXR5U2VydmljZTogRW1vamlFbnRpdHlTZXJ2aWNlLFxuXHRcdHByaXZhdGUgY3VzdG9tRW1vamlTZXJ2aWNlOiBDdXN0b21FbW9qaVNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBkcml2ZVNlcnZpY2U6IERyaXZlU2VydmljZSxcblx0KSB7XG5cdFx0c3VwZXIobWV0YSwgcGFyYW1EZWYsIGFzeW5jIChwcywgbWUpID0+IHtcblx0XHRcdGNvbnN0IGVtb2ppID0gYXdhaXQgdGhpcy5lbW9qaXNSZXBvc2l0b3J5LmZpbmRPbmVCeSh7IGlkOiBwcy5lbW9qaUlkIH0pO1xuXHRcdFx0aWYgKGVtb2ppID09IG51bGwpIHtcblx0XHRcdFx0dGhyb3cgbmV3IEFwaUVycm9yKG1ldGEuZXJyb3JzLm5vU3VjaEVtb2ppKTtcblx0XHRcdH1cblxuXHRcdFx0bGV0IGRyaXZlRmlsZTogTWlEcml2ZUZpbGU7XG5cblx0XHRcdHRyeSB7XG5cdFx0XHRcdC8vIENyZWF0ZSBmaWxlXG5cdFx0XHRcdGRyaXZlRmlsZSA9IGF3YWl0IHRoaXMuZHJpdmVTZXJ2aWNlLnVwbG9hZEZyb21VcmwoeyB1cmw6IGVtb2ppLm9yaWdpbmFsVXJsLCB1c2VyOiBudWxsLCBmb3JjZTogdHJ1ZSB9KTtcblx0XHRcdH0gY2F0Y2ggKF8pIHtcblx0XHRcdFx0Ly8gVE9ETzogbmVlZCB0byByZXR1cm4gRHJpdmUgRXJyb3Jcblx0XHRcdFx0dGhyb3cgbmV3IEFwaUVycm9yKCk7XG5cdFx0XHR9XG5cblx0XHRcdC8vIER1cGxpY2F0aW9uIENoZWNrXG5cdFx0XHRjb25zdCBpc0R1cGxpY2F0ZSA9IGF3YWl0IHRoaXMuY3VzdG9tRW1vamlTZXJ2aWNlLmNoZWNrRHVwbGljYXRlKGVtb2ppLm5hbWUpO1xuXHRcdFx0aWYgKGlzRHVwbGljYXRlKSB0aHJvdyBuZXcgQXBpRXJyb3IobWV0YS5lcnJvcnMuZHVwbGljYXRlTmFtZSk7XG5cblx0XHRcdGNvbnN0IGFkZGVkRW1vamkgPSBhd2FpdCB0aGlzLmN1c3RvbUVtb2ppU2VydmljZS5hZGQoe1xuXHRcdFx0XHRvcmlnaW5hbFVybDogZHJpdmVGaWxlLnVybCxcblx0XHRcdFx0cHVibGljVXJsOiBkcml2ZUZpbGUud2VicHVibGljVXJsID8/IGRyaXZlRmlsZS51cmwsXG5cdFx0XHRcdGZpbGVUeXBlOiBkcml2ZUZpbGUud2VicHVibGljVHlwZSA/PyBkcml2ZUZpbGUudHlwZSxcblx0XHRcdFx0bmFtZTogZW1vamkubmFtZSxcblx0XHRcdFx0Y2F0ZWdvcnk6IGVtb2ppLmNhdGVnb3J5LFxuXHRcdFx0XHRhbGlhc2VzOiBlbW9qaS5hbGlhc2VzLFxuXHRcdFx0XHRob3N0OiBudWxsLFxuXHRcdFx0XHRsaWNlbnNlOiBlbW9qaS5saWNlbnNlLFxuXHRcdFx0XHRpc1NlbnNpdGl2ZTogZW1vamkuaXNTZW5zaXRpdmUsXG5cdFx0XHRcdGxvY2FsT25seTogZW1vamkubG9jYWxPbmx5LFxuXHRcdFx0XHRyb2xlSWRzVGhhdENhbkJlVXNlZFRoaXNFbW9qaUFzUmVhY3Rpb246IGVtb2ppLnJvbGVJZHNUaGF0Q2FuQmVVc2VkVGhpc0Vtb2ppQXNSZWFjdGlvbixcblx0XHRcdH0sIG1lKTtcblxuXHRcdFx0cmV0dXJuIHRoaXMuZW1vamlFbnRpdHlTZXJ2aWNlLnBhY2tEZXRhaWxlZChhZGRlZEVtb2ppKTtcblx0XHR9KTtcblx0fVxufVxuIl0sIm5hbWVzIjpbIkluamVjdCIsIkluamVjdGFibGUiLCJFbmRwb2ludCIsIkRJIiwiRHJpdmVTZXJ2aWNlIiwiQ3VzdG9tRW1vamlTZXJ2aWNlIiwiRW1vamlFbnRpdHlTZXJ2aWNlIiwiQXBpRXJyb3IiLCJtZXRhIiwidGFncyIsInJlcXVpcmVDcmVkZW50aWFsIiwicmVxdWlyZWRSb2xlUG9saWN5Iiwia2luZCIsImVycm9ycyIsIm5vU3VjaEVtb2ppIiwibWVzc2FnZSIsImNvZGUiLCJpZCIsImR1cGxpY2F0ZU5hbWUiLCJyZXMiLCJ0eXBlIiwib3B0aW9uYWwiLCJudWxsYWJsZSIsInByb3BlcnRpZXMiLCJmb3JtYXQiLCJwYXJhbURlZiIsImVtb2ppSWQiLCJyZXF1aXJlZCIsImVtb2ppc1JlcG9zaXRvcnkiLCJlbW9qaUVudGl0eVNlcnZpY2UiLCJjdXN0b21FbW9qaVNlcnZpY2UiLCJkcml2ZVNlcnZpY2UiLCJwcyIsIm1lIiwiZW1vamkiLCJmaW5kT25lQnkiLCJkcml2ZUZpbGUiLCJ1cGxvYWRGcm9tVXJsIiwidXJsIiwib3JpZ2luYWxVcmwiLCJ1c2VyIiwiZm9yY2UiLCJfIiwiaXNEdXBsaWNhdGUiLCJjaGVja0R1cGxpY2F0ZSIsIm5hbWUiLCJhZGRlZEVtb2ppIiwiYWRkIiwicHVibGljVXJsIiwid2VicHVibGljVXJsIiwiZmlsZVR5cGUiLCJ3ZWJwdWJsaWNUeXBlIiwiY2F0ZWdvcnkiLCJhbGlhc2VzIiwiaG9zdCIsImxpY2Vuc2UiLCJpc1NlbnNpdGl2ZSIsImxvY2FsT25seSIsInJvbGVJZHNUaGF0Q2FuQmVVc2VkVGhpc0Vtb2ppQXNSZWFjdGlvbiIsInBhY2tEZXRhaWxlZCJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxNQUFNLEVBQUVDLFVBQVUsUUFBUSxpQkFBaUI7QUFDcEQsU0FBU0MsUUFBUSxRQUFRLDRCQUFnQztBQUd6RCxTQUFTQyxFQUFFLFFBQVEsK0JBQWtCO0FBQ3JDLFNBQVNDLFlBQVksUUFBUSxzQ0FBeUI7QUFDdEQsU0FBU0Msa0JBQWtCLFFBQVEsNENBQStCO0FBQ2xFLFNBQVNDLGtCQUFrQixRQUFRLHFEQUF3QztBQUMzRSxTQUFTQyxRQUFRLFFBQVEsb0JBQW9CO0FBRTdDLE9BQU8sTUFBTUMsT0FBTztJQUNuQkMsTUFBTTtRQUFDO0tBQVE7SUFFZkMsbUJBQW1CO0lBQ25CQyxvQkFBb0I7SUFDcEJDLE1BQU07SUFFTkMsUUFBUTtRQUNQQyxhQUFhO1lBQ1pDLFNBQVM7WUFDVEMsTUFBTTtZQUNOQyxJQUFJO1FBQ0w7UUFDQUMsZUFBZTtZQUNkSCxTQUFTO1lBQ1RDLE1BQU07WUFDTkMsSUFBSTtRQUNMO0lBQ0Q7SUFFQUUsS0FBSztRQUNKQyxNQUFNO1FBQ05DLFVBQVU7UUFBT0MsVUFBVTtRQUMzQkMsWUFBWTtZQUNYTixJQUFJO2dCQUNIRyxNQUFNO2dCQUNOQyxVQUFVO2dCQUFPQyxVQUFVO2dCQUMzQkUsUUFBUTtZQUNUO1FBQ0Q7SUFDRDtBQUNELEVBQVc7QUFFWCxPQUFPLE1BQU1DLFdBQVc7SUFDdkJMLE1BQU07SUFDTkcsWUFBWTtRQUNYRyxTQUFTO1lBQUVOLE1BQU07WUFBVUksUUFBUTtRQUFhO0lBQ2pEO0lBQ0FHLFVBQVU7UUFBQztLQUFVO0FBQ3RCLEVBQVc7QUFLWCxlQUFlLHFCQUFjekI7Ozs7O0lBQzVCLFlBQ0MsQUFDUTBCLGdCQUFrQyxFQUMxQyxBQUFRQyxrQkFBc0MsRUFDOUMsQUFBUUMsa0JBQXNDLEVBQzlDLEFBQVFDLFlBQTBCLENBQ2pDO1FBQ0QsS0FBSyxDQUFDdkIsTUFBTWlCLFVBQVUsT0FBT08sSUFBSUM7WUFDaEMsTUFBTUMsUUFBUSxNQUFNLElBQUksQ0FBQ04sZ0JBQWdCLENBQUNPLFNBQVMsQ0FBQztnQkFBRWxCLElBQUllLEdBQUdOLE9BQU87WUFBQztZQUNyRSxJQUFJUSxTQUFTLE1BQU07Z0JBQ2xCLE1BQU0sSUFBSTNCLFNBQVNDLEtBQUtLLE1BQU0sQ0FBQ0MsV0FBVztZQUMzQztZQUVBLElBQUlzQjtZQUVKLElBQUk7Z0JBQ0gsY0FBYztnQkFDZEEsWUFBWSxNQUFNLElBQUksQ0FBQ0wsWUFBWSxDQUFDTSxhQUFhLENBQUM7b0JBQUVDLEtBQUtKLE1BQU1LLFdBQVc7b0JBQUVDLE1BQU07b0JBQU1DLE9BQU87Z0JBQUs7WUFDckcsRUFBRSxPQUFPQyxHQUFHO2dCQUNYLG1DQUFtQztnQkFDbkMsTUFBTSxJQUFJbkM7WUFDWDtZQUVBLG9CQUFvQjtZQUNwQixNQUFNb0MsY0FBYyxNQUFNLElBQUksQ0FBQ2Isa0JBQWtCLENBQUNjLGNBQWMsQ0FBQ1YsTUFBTVcsSUFBSTtZQUMzRSxJQUFJRixhQUFhLE1BQU0sSUFBSXBDLFNBQVNDLEtBQUtLLE1BQU0sQ0FBQ0ssYUFBYTtZQUU3RCxNQUFNNEIsYUFBYSxNQUFNLElBQUksQ0FBQ2hCLGtCQUFrQixDQUFDaUIsR0FBRyxDQUFDO2dCQUNwRFIsYUFBYUgsVUFBVUUsR0FBRztnQkFDMUJVLFdBQVdaLFVBQVVhLFlBQVksSUFBSWIsVUFBVUUsR0FBRztnQkFDbERZLFVBQVVkLFVBQVVlLGFBQWEsSUFBSWYsVUFBVWhCLElBQUk7Z0JBQ25EeUIsTUFBTVgsTUFBTVcsSUFBSTtnQkFDaEJPLFVBQVVsQixNQUFNa0IsUUFBUTtnQkFDeEJDLFNBQVNuQixNQUFNbUIsT0FBTztnQkFDdEJDLE1BQU07Z0JBQ05DLFNBQVNyQixNQUFNcUIsT0FBTztnQkFDdEJDLGFBQWF0QixNQUFNc0IsV0FBVztnQkFDOUJDLFdBQVd2QixNQUFNdUIsU0FBUztnQkFDMUJDLHlDQUF5Q3hCLE1BQU13Qix1Q0FBdUM7WUFDdkYsR0FBR3pCO1lBRUgsT0FBTyxJQUFJLENBQUNKLGtCQUFrQixDQUFDOEIsWUFBWSxDQUFDYjtRQUM3QyxTQXhDUWxCLG1CQUFBQSx1QkFDQUMscUJBQUFBLHlCQUNBQyxxQkFBQUEseUJBQ0FDLGVBQUFBO0lBc0NUO0FBQ0Q7OzsyQkEzQ2FIIn0=