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
import { CustomEmojiService } from "../../../../../core/CustomEmojiService.js";
import { DI } from "../../../../../di-symbols.js";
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
            id: '684dec9d-a8c2-4364-9aa8-456c49cb1dc8'
        },
        noSuchFile: {
            message: 'No such file.',
            code: 'NO_SUCH_FILE',
            id: '14fb9fd9-0731-4e2f-aeb9-f09e4740333d'
        },
        sameNameEmojiExists: {
            message: 'Emoji that have same name already exists.',
            code: 'SAME_NAME_EMOJI_EXISTS',
            id: '7180fe9d-1ee3-bff9-647d-fe9896d2ffb8'
        }
    }
};
export const paramDef = {
    allOf: [
        {
            anyOf: [
                {
                    type: 'object',
                    properties: {
                        id: {
                            type: 'string',
                            format: 'misskey:id'
                        }
                    },
                    required: [
                        'id'
                    ]
                },
                {
                    type: 'object',
                    properties: {
                        name: {
                            type: 'string',
                            pattern: '^[a-zA-Z0-9_]+$'
                        }
                    },
                    required: [
                        'name'
                    ]
                }
            ]
        },
        {
            type: 'object',
            properties: {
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
            }
        }
    ]
};
export default class _class extends Endpoint {
    driveFilesRepository;
    customEmojiService;
    constructor(driveFilesRepository, customEmojiService){
        super(meta, paramDef, async (ps, me)=>{
            let driveFile;
            if (ps.fileId) {
                driveFile = await this.driveFilesRepository.findOneBy({
                    id: ps.fileId
                });
                if (driveFile == null) throw new ApiError(meta.errors.noSuchFile);
            }
            const required = 'id' in ps ? {
                id: ps.id,
                name: 'name' in ps ? ps.name : undefined
            } : {
                name: ps.name
            };
            const error = await this.customEmojiService.update({
                ...required,
                originalUrl: driveFile != null ? driveFile.url : undefined,
                publicUrl: driveFile != null ? driveFile.webpublicUrl ?? driveFile.url : undefined,
                fileType: driveFile != null ? driveFile.webpublicType ?? driveFile.type : undefined,
                category: ps.category,
                aliases: ps.aliases,
                license: ps.license,
                isSensitive: ps.isSensitive,
                localOnly: ps.localOnly,
                roleIdsThatCanBeUsedThisEmojiAsReaction: ps.roleIdsThatCanBeUsedThisEmojiAsReaction
            }, me);
            switch(error){
                case null:
                    return;
                case 'NO_SUCH_EMOJI':
                    throw new ApiError(meta.errors.noSuchEmoji);
                case 'SAME_NAME_EMOJI_EXISTS':
                    throw new ApiError(meta.errors.sameNameEmojiExists);
            }
            // 網羅性チェック
            const _mustBeNever = error;
        }), this.driveFilesRepository = driveFilesRepository, this.customEmojiService = customEmojiService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.driveFilesRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof DriveFilesRepository === "undefined" ? Object : DriveFilesRepository,
        typeof CustomEmojiService === "undefined" ? Object : CustomEmojiService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9hZG1pbi9lbW9qaS91cGRhdGUudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEluamVjdCwgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB7IEVuZHBvaW50IH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL2VuZHBvaW50LWJhc2UuanMnO1xuaW1wb3J0IHsgQ3VzdG9tRW1vamlTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL0N1c3RvbUVtb2ppU2VydmljZS5qcyc7XG5pbXBvcnQgdHlwZSB7IERyaXZlRmlsZXNSZXBvc2l0b3J5LCBNaUVtb2ppIH0gZnJvbSAnQC9tb2RlbHMvXy5qcyc7XG5pbXBvcnQgeyBESSB9IGZyb20gJ0AvZGktc3ltYm9scy5qcyc7XG5pbXBvcnQgeyBBcGlFcnJvciB9IGZyb20gJy4uLy4uLy4uL2Vycm9yLmpzJztcblxuZXhwb3J0IGNvbnN0IG1ldGEgPSB7XG5cdHRhZ3M6IFsnYWRtaW4nXSxcblxuXHRyZXF1aXJlQ3JlZGVudGlhbDogdHJ1ZSxcblx0cmVxdWlyZWRSb2xlUG9saWN5OiAnY2FuTWFuYWdlQ3VzdG9tRW1vamlzJyxcblx0a2luZDogJ3dyaXRlOmFkbWluOmVtb2ppJyxcblxuXHRlcnJvcnM6IHtcblx0XHRub1N1Y2hFbW9qaToge1xuXHRcdFx0bWVzc2FnZTogJ05vIHN1Y2ggZW1vamkuJyxcblx0XHRcdGNvZGU6ICdOT19TVUNIX0VNT0pJJyxcblx0XHRcdGlkOiAnNjg0ZGVjOWQtYThjMi00MzY0LTlhYTgtNDU2YzQ5Y2IxZGM4Jyxcblx0XHR9LFxuXHRcdG5vU3VjaEZpbGU6IHtcblx0XHRcdG1lc3NhZ2U6ICdObyBzdWNoIGZpbGUuJyxcblx0XHRcdGNvZGU6ICdOT19TVUNIX0ZJTEUnLFxuXHRcdFx0aWQ6ICcxNGZiOWZkOS0wNzMxLTRlMmYtYWViOS1mMDllNDc0MDMzM2QnLFxuXHRcdH0sXG5cdFx0c2FtZU5hbWVFbW9qaUV4aXN0czoge1xuXHRcdFx0bWVzc2FnZTogJ0Vtb2ppIHRoYXQgaGF2ZSBzYW1lIG5hbWUgYWxyZWFkeSBleGlzdHMuJyxcblx0XHRcdGNvZGU6ICdTQU1FX05BTUVfRU1PSklfRVhJU1RTJyxcblx0XHRcdGlkOiAnNzE4MGZlOWQtMWVlMy1iZmY5LTY0N2QtZmU5ODk2ZDJmZmI4Jyxcblx0XHR9LFxuXHR9LFxufSBhcyBjb25zdDtcblxuZXhwb3J0IGNvbnN0IHBhcmFtRGVmID0ge1xuXHRhbGxPZjogW1xuXHRcdHtcblx0XHRcdGFueU9mOiBbXG5cdFx0XHRcdHtcblx0XHRcdFx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRcdFx0XHRwcm9wZXJ0aWVzOiB7XG5cdFx0XHRcdFx0XHRpZDogeyB0eXBlOiAnc3RyaW5nJywgZm9ybWF0OiAnbWlzc2tleTppZCcgfSxcblx0XHRcdFx0XHR9LFxuXHRcdFx0XHRcdHJlcXVpcmVkOiBbJ2lkJ10sXG5cdFx0XHRcdH0sXG5cdFx0XHRcdHtcblx0XHRcdFx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRcdFx0XHRwcm9wZXJ0aWVzOiB7XG5cdFx0XHRcdFx0XHRuYW1lOiB7IHR5cGU6ICdzdHJpbmcnLCBwYXR0ZXJuOiAnXlthLXpBLVowLTlfXSskJyB9LFxuXHRcdFx0XHRcdH0sXG5cdFx0XHRcdFx0cmVxdWlyZWQ6IFsnbmFtZSddLFxuXHRcdFx0XHR9LFxuXHRcdFx0XSxcblx0XHR9LFxuXHRcdHtcblx0XHRcdHR5cGU6ICdvYmplY3QnLFxuXHRcdFx0cHJvcGVydGllczoge1xuXHRcdFx0XHRmaWxlSWQ6IHsgdHlwZTogJ3N0cmluZycsIGZvcm1hdDogJ21pc3NrZXk6aWQnIH0sXG5cdFx0XHRcdGNhdGVnb3J5OiB7XG5cdFx0XHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRcdFx0bnVsbGFibGU6IHRydWUsXG5cdFx0XHRcdFx0ZGVzY3JpcHRpb246ICdVc2UgYG51bGxgIHRvIHJlc2V0IHRoZSBjYXRlZ29yeS4nLFxuXHRcdFx0XHR9LFxuXHRcdFx0XHRhbGlhc2VzOiB7IHR5cGU6ICdhcnJheScsIGl0ZW1zOiB7XG5cdFx0XHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRcdH0gfSxcblx0XHRcdFx0bGljZW5zZTogeyB0eXBlOiAnc3RyaW5nJywgbnVsbGFibGU6IHRydWUgfSxcblx0XHRcdFx0aXNTZW5zaXRpdmU6IHsgdHlwZTogJ2Jvb2xlYW4nIH0sXG5cdFx0XHRcdGxvY2FsT25seTogeyB0eXBlOiAnYm9vbGVhbicgfSxcblx0XHRcdFx0cm9sZUlkc1RoYXRDYW5CZVVzZWRUaGlzRW1vamlBc1JlYWN0aW9uOiB7IHR5cGU6ICdhcnJheScsIGl0ZW1zOiB7XG5cdFx0XHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRcdH0gfSxcblx0XHRcdH0sXG5cdFx0fSxcblx0XSxcbn0gYXMgY29uc3Q7XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBkZWZhdWx0IGNsYXNzIGV4dGVuZHMgRW5kcG9pbnQ8dHlwZW9mIG1ldGEsIHR5cGVvZiBwYXJhbURlZj4geyAvLyBlc2xpbnQtZGlzYWJsZS1saW5lIGltcG9ydC9uby1kZWZhdWx0LWV4cG9ydFxuXHRjb25zdHJ1Y3Rvcihcblx0XHRASW5qZWN0KERJLmRyaXZlRmlsZXNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgZHJpdmVGaWxlc1JlcG9zaXRvcnk6IERyaXZlRmlsZXNSZXBvc2l0b3J5LFxuXG5cdFx0cHJpdmF0ZSBjdXN0b21FbW9qaVNlcnZpY2U6IEN1c3RvbUVtb2ppU2VydmljZSxcblx0KSB7XG5cdFx0c3VwZXIobWV0YSwgcGFyYW1EZWYsIGFzeW5jIChwcywgbWUpID0+IHtcblx0XHRcdGxldCBkcml2ZUZpbGU7XG5cdFx0XHRpZiAocHMuZmlsZUlkKSB7XG5cdFx0XHRcdGRyaXZlRmlsZSA9IGF3YWl0IHRoaXMuZHJpdmVGaWxlc1JlcG9zaXRvcnkuZmluZE9uZUJ5KHsgaWQ6IHBzLmZpbGVJZCB9KTtcblx0XHRcdFx0aWYgKGRyaXZlRmlsZSA9PSBudWxsKSB0aHJvdyBuZXcgQXBpRXJyb3IobWV0YS5lcnJvcnMubm9TdWNoRmlsZSk7XG5cdFx0XHR9XG5cblx0XHRcdGNvbnN0IHJlcXVpcmVkID0gJ2lkJyBpbiBwc1xuXHRcdFx0XHQ/IHsgaWQ6IHBzLmlkLCBuYW1lOiAnbmFtZScgaW4gcHMgPyBwcy5uYW1lIGFzIHN0cmluZyA6IHVuZGVmaW5lZCB9XG5cdFx0XHRcdDogeyBuYW1lOiBwcy5uYW1lIH07XG5cblx0XHRcdGNvbnN0IGVycm9yID0gYXdhaXQgdGhpcy5jdXN0b21FbW9qaVNlcnZpY2UudXBkYXRlKHtcblx0XHRcdFx0Li4ucmVxdWlyZWQsXG5cdFx0XHRcdG9yaWdpbmFsVXJsOiBkcml2ZUZpbGUgIT0gbnVsbCA/IGRyaXZlRmlsZS51cmwgOiB1bmRlZmluZWQsXG5cdFx0XHRcdHB1YmxpY1VybDogZHJpdmVGaWxlICE9IG51bGwgPyAoZHJpdmVGaWxlLndlYnB1YmxpY1VybCA/PyBkcml2ZUZpbGUudXJsKSA6IHVuZGVmaW5lZCxcblx0XHRcdFx0ZmlsZVR5cGU6IGRyaXZlRmlsZSAhPSBudWxsID8gKGRyaXZlRmlsZS53ZWJwdWJsaWNUeXBlID8/IGRyaXZlRmlsZS50eXBlKSA6IHVuZGVmaW5lZCxcblx0XHRcdFx0Y2F0ZWdvcnk6IHBzLmNhdGVnb3J5LFxuXHRcdFx0XHRhbGlhc2VzOiBwcy5hbGlhc2VzLFxuXHRcdFx0XHRsaWNlbnNlOiBwcy5saWNlbnNlLFxuXHRcdFx0XHRpc1NlbnNpdGl2ZTogcHMuaXNTZW5zaXRpdmUsXG5cdFx0XHRcdGxvY2FsT25seTogcHMubG9jYWxPbmx5LFxuXHRcdFx0XHRyb2xlSWRzVGhhdENhbkJlVXNlZFRoaXNFbW9qaUFzUmVhY3Rpb246IHBzLnJvbGVJZHNUaGF0Q2FuQmVVc2VkVGhpc0Vtb2ppQXNSZWFjdGlvbixcblx0XHRcdH0sIG1lKTtcblxuXHRcdFx0c3dpdGNoIChlcnJvcikge1xuXHRcdFx0XHRjYXNlIG51bGw6IHJldHVybjtcblx0XHRcdFx0Y2FzZSAnTk9fU1VDSF9FTU9KSSc6IHRocm93IG5ldyBBcGlFcnJvcihtZXRhLmVycm9ycy5ub1N1Y2hFbW9qaSk7XG5cdFx0XHRcdGNhc2UgJ1NBTUVfTkFNRV9FTU9KSV9FWElTVFMnOiB0aHJvdyBuZXcgQXBpRXJyb3IobWV0YS5lcnJvcnMuc2FtZU5hbWVFbW9qaUV4aXN0cyk7XG5cdFx0XHR9XG5cdFx0XHQvLyDntrLnvoXmgKfjg4Hjgqfjg4Pjgq9cblx0XHRcdGNvbnN0IF9tdXN0QmVOZXZlcjogbmV2ZXIgPSBlcnJvcjtcblx0XHR9KTtcblx0fVxufVxuIl0sIm5hbWVzIjpbIkluamVjdCIsIkluamVjdGFibGUiLCJFbmRwb2ludCIsIkN1c3RvbUVtb2ppU2VydmljZSIsIkRJIiwiQXBpRXJyb3IiLCJtZXRhIiwidGFncyIsInJlcXVpcmVDcmVkZW50aWFsIiwicmVxdWlyZWRSb2xlUG9saWN5Iiwia2luZCIsImVycm9ycyIsIm5vU3VjaEVtb2ppIiwibWVzc2FnZSIsImNvZGUiLCJpZCIsIm5vU3VjaEZpbGUiLCJzYW1lTmFtZUVtb2ppRXhpc3RzIiwicGFyYW1EZWYiLCJhbGxPZiIsImFueU9mIiwidHlwZSIsInByb3BlcnRpZXMiLCJmb3JtYXQiLCJyZXF1aXJlZCIsIm5hbWUiLCJwYXR0ZXJuIiwiZmlsZUlkIiwiY2F0ZWdvcnkiLCJudWxsYWJsZSIsImRlc2NyaXB0aW9uIiwiYWxpYXNlcyIsIml0ZW1zIiwibGljZW5zZSIsImlzU2Vuc2l0aXZlIiwibG9jYWxPbmx5Iiwicm9sZUlkc1RoYXRDYW5CZVVzZWRUaGlzRW1vamlBc1JlYWN0aW9uIiwiZHJpdmVGaWxlc1JlcG9zaXRvcnkiLCJjdXN0b21FbW9qaVNlcnZpY2UiLCJwcyIsIm1lIiwiZHJpdmVGaWxlIiwiZmluZE9uZUJ5IiwidW5kZWZpbmVkIiwiZXJyb3IiLCJ1cGRhdGUiLCJvcmlnaW5hbFVybCIsInVybCIsInB1YmxpY1VybCIsIndlYnB1YmxpY1VybCIsImZpbGVUeXBlIiwid2VicHVibGljVHlwZSIsIl9tdXN0QmVOZXZlciJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxNQUFNLEVBQUVDLFVBQVUsUUFBUSxpQkFBaUI7QUFDcEQsU0FBU0MsUUFBUSxRQUFRLDRCQUFnQztBQUN6RCxTQUFTQyxrQkFBa0IsUUFBUSw0Q0FBK0I7QUFFbEUsU0FBU0MsRUFBRSxRQUFRLCtCQUFrQjtBQUNyQyxTQUFTQyxRQUFRLFFBQVEsb0JBQW9CO0FBRTdDLE9BQU8sTUFBTUMsT0FBTztJQUNuQkMsTUFBTTtRQUFDO0tBQVE7SUFFZkMsbUJBQW1CO0lBQ25CQyxvQkFBb0I7SUFDcEJDLE1BQU07SUFFTkMsUUFBUTtRQUNQQyxhQUFhO1lBQ1pDLFNBQVM7WUFDVEMsTUFBTTtZQUNOQyxJQUFJO1FBQ0w7UUFDQUMsWUFBWTtZQUNYSCxTQUFTO1lBQ1RDLE1BQU07WUFDTkMsSUFBSTtRQUNMO1FBQ0FFLHFCQUFxQjtZQUNwQkosU0FBUztZQUNUQyxNQUFNO1lBQ05DLElBQUk7UUFDTDtJQUNEO0FBQ0QsRUFBVztBQUVYLE9BQU8sTUFBTUcsV0FBVztJQUN2QkMsT0FBTztRQUNOO1lBQ0NDLE9BQU87Z0JBQ047b0JBQ0NDLE1BQU07b0JBQ05DLFlBQVk7d0JBQ1hQLElBQUk7NEJBQUVNLE1BQU07NEJBQVVFLFFBQVE7d0JBQWE7b0JBQzVDO29CQUNBQyxVQUFVO3dCQUFDO3FCQUFLO2dCQUNqQjtnQkFDQTtvQkFDQ0gsTUFBTTtvQkFDTkMsWUFBWTt3QkFDWEcsTUFBTTs0QkFBRUosTUFBTTs0QkFBVUssU0FBUzt3QkFBa0I7b0JBQ3BEO29CQUNBRixVQUFVO3dCQUFDO3FCQUFPO2dCQUNuQjthQUNBO1FBQ0Y7UUFDQTtZQUNDSCxNQUFNO1lBQ05DLFlBQVk7Z0JBQ1hLLFFBQVE7b0JBQUVOLE1BQU07b0JBQVVFLFFBQVE7Z0JBQWE7Z0JBQy9DSyxVQUFVO29CQUNUUCxNQUFNO29CQUNOUSxVQUFVO29CQUNWQyxhQUFhO2dCQUNkO2dCQUNBQyxTQUFTO29CQUFFVixNQUFNO29CQUFTVyxPQUFPO3dCQUNoQ1gsTUFBTTtvQkFDUDtnQkFBRTtnQkFDRlksU0FBUztvQkFBRVosTUFBTTtvQkFBVVEsVUFBVTtnQkFBSztnQkFDMUNLLGFBQWE7b0JBQUViLE1BQU07Z0JBQVU7Z0JBQy9CYyxXQUFXO29CQUFFZCxNQUFNO2dCQUFVO2dCQUM3QmUseUNBQXlDO29CQUFFZixNQUFNO29CQUFTVyxPQUFPO3dCQUNoRVgsTUFBTTtvQkFDUDtnQkFBRTtZQUNIO1FBQ0Q7S0FDQTtBQUNGLEVBQVc7QUFHWCxlQUFlLHFCQUFjbkI7OztJQUM1QixZQUNDLEFBQ1FtQyxvQkFBMEMsRUFFbEQsQUFBUUMsa0JBQXNDLENBQzdDO1FBQ0QsS0FBSyxDQUFDaEMsTUFBTVksVUFBVSxPQUFPcUIsSUFBSUM7WUFDaEMsSUFBSUM7WUFDSixJQUFJRixHQUFHWixNQUFNLEVBQUU7Z0JBQ2RjLFlBQVksTUFBTSxJQUFJLENBQUNKLG9CQUFvQixDQUFDSyxTQUFTLENBQUM7b0JBQUUzQixJQUFJd0IsR0FBR1osTUFBTTtnQkFBQztnQkFDdEUsSUFBSWMsYUFBYSxNQUFNLE1BQU0sSUFBSXBDLFNBQVNDLEtBQUtLLE1BQU0sQ0FBQ0ssVUFBVTtZQUNqRTtZQUVBLE1BQU1RLFdBQVcsUUFBUWUsS0FDdEI7Z0JBQUV4QixJQUFJd0IsR0FBR3hCLEVBQUU7Z0JBQUVVLE1BQU0sVUFBVWMsS0FBS0EsR0FBR2QsSUFBSSxHQUFha0I7WUFBVSxJQUNoRTtnQkFBRWxCLE1BQU1jLEdBQUdkLElBQUk7WUFBQztZQUVuQixNQUFNbUIsUUFBUSxNQUFNLElBQUksQ0FBQ04sa0JBQWtCLENBQUNPLE1BQU0sQ0FBQztnQkFDbEQsR0FBR3JCLFFBQVE7Z0JBQ1hzQixhQUFhTCxhQUFhLE9BQU9BLFVBQVVNLEdBQUcsR0FBR0o7Z0JBQ2pESyxXQUFXUCxhQUFhLE9BQVFBLFVBQVVRLFlBQVksSUFBSVIsVUFBVU0sR0FBRyxHQUFJSjtnQkFDM0VPLFVBQVVULGFBQWEsT0FBUUEsVUFBVVUsYUFBYSxJQUFJVixVQUFVcEIsSUFBSSxHQUFJc0I7Z0JBQzVFZixVQUFVVyxHQUFHWCxRQUFRO2dCQUNyQkcsU0FBU1EsR0FBR1IsT0FBTztnQkFDbkJFLFNBQVNNLEdBQUdOLE9BQU87Z0JBQ25CQyxhQUFhSyxHQUFHTCxXQUFXO2dCQUMzQkMsV0FBV0ksR0FBR0osU0FBUztnQkFDdkJDLHlDQUF5Q0csR0FBR0gsdUNBQXVDO1lBQ3BGLEdBQUdJO1lBRUgsT0FBUUk7Z0JBQ1AsS0FBSztvQkFBTTtnQkFDWCxLQUFLO29CQUFpQixNQUFNLElBQUl2QyxTQUFTQyxLQUFLSyxNQUFNLENBQUNDLFdBQVc7Z0JBQ2hFLEtBQUs7b0JBQTBCLE1BQU0sSUFBSVAsU0FBU0MsS0FBS0ssTUFBTSxDQUFDTSxtQkFBbUI7WUFDbEY7WUFDQSxVQUFVO1lBQ1YsTUFBTW1DLGVBQXNCUjtRQUM3QixTQW5DUVAsdUJBQUFBLDJCQUVBQyxxQkFBQUE7SUFrQ1Q7QUFDRDs7OzJCQXRDYUQifQ==