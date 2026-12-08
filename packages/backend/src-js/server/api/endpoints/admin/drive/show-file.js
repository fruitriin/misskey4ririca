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
import { RoleService } from "../../../../../core/RoleService.js";
import { IdService } from "../../../../../core/IdService.js";
import { ApiError } from "../../../error.js";
export const meta = {
    tags: [
        'admin'
    ],
    requireCredential: true,
    requireModerator: true,
    kind: 'read:admin:drive',
    errors: {
        noSuchFile: {
            message: 'No such file.',
            code: 'NO_SUCH_FILE',
            id: 'caf3ca38-c6e5-472e-a30c-b05377dcc240'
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
                format: 'id',
                example: 'xxxxxxxxxx'
            },
            createdAt: {
                type: 'string',
                optional: false,
                nullable: false,
                format: 'date-time'
            },
            userId: {
                type: 'string',
                optional: false,
                nullable: true,
                format: 'id',
                example: 'xxxxxxxxxx'
            },
            userHost: {
                type: 'string',
                optional: false,
                nullable: true,
                description: 'The local host is represented with `null`.'
            },
            md5: {
                type: 'string',
                optional: false,
                nullable: false,
                format: 'md5',
                example: '15eca7fba0480996e2245f5185bf39f2'
            },
            name: {
                type: 'string',
                optional: false,
                nullable: false,
                example: '192.jpg'
            },
            type: {
                type: 'string',
                optional: false,
                nullable: false,
                example: 'image/jpeg'
            },
            size: {
                type: 'number',
                optional: false,
                nullable: false,
                example: 51469
            },
            comment: {
                type: 'string',
                optional: false,
                nullable: true
            },
            blurhash: {
                type: 'string',
                optional: false,
                nullable: true
            },
            properties: {
                type: 'object',
                optional: false,
                nullable: false,
                properties: {
                    width: {
                        type: 'number',
                        optional: true,
                        nullable: false
                    },
                    height: {
                        type: 'number',
                        optional: true,
                        nullable: false
                    },
                    orientation: {
                        type: 'number',
                        optional: true,
                        nullable: false
                    },
                    avgColor: {
                        type: 'string',
                        optional: true,
                        nullable: false
                    }
                }
            },
            storedInternal: {
                type: 'boolean',
                optional: false,
                nullable: true,
                example: true
            },
            url: {
                type: 'string',
                optional: false,
                nullable: true,
                format: 'url'
            },
            thumbnailUrl: {
                type: 'string',
                optional: false,
                nullable: true,
                format: 'url'
            },
            webpublicUrl: {
                type: 'string',
                optional: false,
                nullable: true,
                format: 'url'
            },
            accessKey: {
                type: 'string',
                optional: false,
                nullable: true
            },
            thumbnailAccessKey: {
                type: 'string',
                optional: false,
                nullable: true
            },
            webpublicAccessKey: {
                type: 'string',
                optional: false,
                nullable: true
            },
            uri: {
                type: 'string',
                optional: false,
                nullable: true
            },
            src: {
                type: 'string',
                optional: false,
                nullable: true
            },
            folderId: {
                type: 'string',
                optional: false,
                nullable: true,
                format: 'id',
                example: 'xxxxxxxxxx'
            },
            isSensitive: {
                type: 'boolean',
                optional: false,
                nullable: false
            },
            isLink: {
                type: 'boolean',
                optional: false,
                nullable: false
            },
            maybeSensitive: {
                type: 'boolean',
                optional: false,
                nullable: false
            },
            maybePorn: {
                type: 'boolean',
                optional: false,
                nullable: false
            },
            requestIp: {
                type: 'string',
                optional: false,
                nullable: true
            },
            requestHeaders: {
                type: 'object',
                optional: false,
                nullable: true
            }
        }
    }
};
export const paramDef = {
    anyOf: [
        {
            type: 'object',
            properties: {
                fileId: {
                    type: 'string',
                    format: 'misskey:id'
                }
            },
            required: [
                'fileId'
            ]
        },
        {
            type: 'object',
            properties: {
                url: {
                    type: 'string'
                }
            },
            required: [
                'url'
            ]
        }
    ]
};
export default class _class extends Endpoint {
    driveFilesRepository;
    usersRepository;
    roleService;
    idService;
    constructor(driveFilesRepository, usersRepository, roleService, idService){
        super(meta, paramDef, async (ps, me)=>{
            const file = await this.driveFilesRepository.findOneBy('fileId' in ps ? {
                id: ps.fileId
            } : [
                {
                    url: ps.url
                },
                {
                    thumbnailUrl: ps.url
                },
                {
                    webpublicUrl: ps.url
                }
            ]);
            if (file == null) {
                throw new ApiError(meta.errors.noSuchFile);
            }
            const owner = file.userId ? await this.usersRepository.findOneByOrFail({
                id: file.userId
            }) : null;
            const iAmModerator = await this.roleService.isModerator(me);
            const ownerIsModerator = owner ? await this.roleService.isModerator(owner) : false;
            return {
                id: file.id,
                userId: file.userId,
                userHost: file.userHost,
                isLink: file.isLink,
                maybePorn: file.maybePorn,
                maybeSensitive: file.maybeSensitive,
                isSensitive: file.isSensitive,
                folderId: file.folderId,
                src: file.src,
                uri: file.uri,
                webpublicAccessKey: file.webpublicAccessKey,
                thumbnailAccessKey: file.thumbnailAccessKey,
                accessKey: file.accessKey,
                webpublicType: file.webpublicType,
                webpublicUrl: file.webpublicUrl,
                thumbnailUrl: file.thumbnailUrl,
                url: file.url,
                storedInternal: file.storedInternal,
                properties: file.properties,
                blurhash: file.blurhash,
                comment: file.comment,
                size: file.size,
                type: file.type,
                name: file.name,
                md5: file.md5,
                createdAt: this.idService.parse(file.id).date.toISOString(),
                requestIp: iAmModerator ? file.requestIp : null,
                requestHeaders: iAmModerator && !ownerIsModerator ? file.requestHeaders : null
            };
        }), this.driveFilesRepository = driveFilesRepository, this.usersRepository = usersRepository, this.roleService = roleService, this.idService = idService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.driveFilesRepository)),
    _ts_param(1, Inject(DI.usersRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof DriveFilesRepository === "undefined" ? Object : DriveFilesRepository,
        typeof UsersRepository === "undefined" ? Object : UsersRepository,
        typeof RoleService === "undefined" ? Object : RoleService,
        typeof IdService === "undefined" ? Object : IdService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9hZG1pbi9kcml2ZS9zaG93LWZpbGUudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEluamVjdCwgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB0eXBlIHsgRHJpdmVGaWxlc1JlcG9zaXRvcnksIFVzZXJzUmVwb3NpdG9yeSB9IGZyb20gJ0AvbW9kZWxzL18uanMnO1xuaW1wb3J0IHsgRW5kcG9pbnQgfSBmcm9tICdAL3NlcnZlci9hcGkvZW5kcG9pbnQtYmFzZS5qcyc7XG5pbXBvcnQgeyBESSB9IGZyb20gJ0AvZGktc3ltYm9scy5qcyc7XG5pbXBvcnQgeyBSb2xlU2VydmljZSB9IGZyb20gJ0AvY29yZS9Sb2xlU2VydmljZS5qcyc7XG5pbXBvcnQgeyBJZFNlcnZpY2UgfSBmcm9tICdAL2NvcmUvSWRTZXJ2aWNlLmpzJztcbmltcG9ydCB7IEFwaUVycm9yIH0gZnJvbSAnLi4vLi4vLi4vZXJyb3IuanMnO1xuXG5leHBvcnQgY29uc3QgbWV0YSA9IHtcblx0dGFnczogWydhZG1pbiddLFxuXG5cdHJlcXVpcmVDcmVkZW50aWFsOiB0cnVlLFxuXHRyZXF1aXJlTW9kZXJhdG9yOiB0cnVlLFxuXHRraW5kOiAncmVhZDphZG1pbjpkcml2ZScsXG5cblx0ZXJyb3JzOiB7XG5cdFx0bm9TdWNoRmlsZToge1xuXHRcdFx0bWVzc2FnZTogJ05vIHN1Y2ggZmlsZS4nLFxuXHRcdFx0Y29kZTogJ05PX1NVQ0hfRklMRScsXG5cdFx0XHRpZDogJ2NhZjNjYTM4LWM2ZTUtNDcyZS1hMzBjLWIwNTM3N2RjYzI0MCcsXG5cdFx0fSxcblx0fSxcblxuXHRyZXM6IHtcblx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRwcm9wZXJ0aWVzOiB7XG5cdFx0XHRpZDoge1xuXHRcdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRcdGZvcm1hdDogJ2lkJyxcblx0XHRcdFx0ZXhhbXBsZTogJ3h4eHh4eHh4eHgnLFxuXHRcdFx0fSxcblx0XHRcdGNyZWF0ZWRBdDoge1xuXHRcdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRcdGZvcm1hdDogJ2RhdGUtdGltZScsXG5cdFx0XHR9LFxuXHRcdFx0dXNlcklkOiB7XG5cdFx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiB0cnVlLFxuXHRcdFx0XHRmb3JtYXQ6ICdpZCcsXG5cdFx0XHRcdGV4YW1wbGU6ICd4eHh4eHh4eHh4Jyxcblx0XHRcdH0sXG5cdFx0XHR1c2VySG9zdDoge1xuXHRcdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogdHJ1ZSxcblx0XHRcdFx0ZGVzY3JpcHRpb246ICdUaGUgbG9jYWwgaG9zdCBpcyByZXByZXNlbnRlZCB3aXRoIGBudWxsYC4nLFxuXHRcdFx0fSxcblx0XHRcdG1kNToge1xuXHRcdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRcdGZvcm1hdDogJ21kNScsXG5cdFx0XHRcdGV4YW1wbGU6ICcxNWVjYTdmYmEwNDgwOTk2ZTIyNDVmNTE4NWJmMzlmMicsXG5cdFx0XHR9LFxuXHRcdFx0bmFtZToge1xuXHRcdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRcdGV4YW1wbGU6ICcxOTIuanBnJyxcblx0XHRcdH0sXG5cdFx0XHR0eXBlOiB7XG5cdFx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdFx0ZXhhbXBsZTogJ2ltYWdlL2pwZWcnLFxuXHRcdFx0fSxcblx0XHRcdHNpemU6IHtcblx0XHRcdFx0dHlwZTogJ251bWJlcicsXG5cdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0XHRleGFtcGxlOiA1MTQ2OSxcblx0XHRcdH0sXG5cdFx0XHRjb21tZW50OiB7XG5cdFx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiB0cnVlLFxuXHRcdFx0fSxcblx0XHRcdGJsdXJoYXNoOiB7XG5cdFx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiB0cnVlLFxuXHRcdFx0fSxcblx0XHRcdHByb3BlcnRpZXM6IHtcblx0XHRcdFx0dHlwZTogJ29iamVjdCcsXG5cdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0XHRwcm9wZXJ0aWVzOiB7XG5cdFx0XHRcdFx0d2lkdGg6IHtcblx0XHRcdFx0XHRcdHR5cGU6ICdudW1iZXInLFxuXHRcdFx0XHRcdFx0b3B0aW9uYWw6IHRydWUsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdFx0XHR9LFxuXHRcdFx0XHRcdGhlaWdodDoge1xuXHRcdFx0XHRcdFx0dHlwZTogJ251bWJlcicsXG5cdFx0XHRcdFx0XHRvcHRpb25hbDogdHJ1ZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0XHRcdH0sXG5cdFx0XHRcdFx0b3JpZW50YXRpb246IHtcblx0XHRcdFx0XHRcdHR5cGU6ICdudW1iZXInLFxuXHRcdFx0XHRcdFx0b3B0aW9uYWw6IHRydWUsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdFx0XHR9LFxuXHRcdFx0XHRcdGF2Z0NvbG9yOiB7XG5cdFx0XHRcdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdFx0XHRcdG9wdGlvbmFsOiB0cnVlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRcdFx0fSxcblx0XHRcdFx0fSxcblx0XHRcdH0sXG5cdFx0XHRzdG9yZWRJbnRlcm5hbDoge1xuXHRcdFx0XHR0eXBlOiAnYm9vbGVhbicsXG5cdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IHRydWUsXG5cdFx0XHRcdGV4YW1wbGU6IHRydWUsXG5cdFx0XHR9LFxuXHRcdFx0dXJsOiB7XG5cdFx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiB0cnVlLFxuXHRcdFx0XHRmb3JtYXQ6ICd1cmwnLFxuXHRcdFx0fSxcblx0XHRcdHRodW1ibmFpbFVybDoge1xuXHRcdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogdHJ1ZSxcblx0XHRcdFx0Zm9ybWF0OiAndXJsJyxcblx0XHRcdH0sXG5cdFx0XHR3ZWJwdWJsaWNVcmw6IHtcblx0XHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IHRydWUsXG5cdFx0XHRcdGZvcm1hdDogJ3VybCcsXG5cdFx0XHR9LFxuXHRcdFx0YWNjZXNzS2V5OiB7XG5cdFx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiB0cnVlLFxuXHRcdFx0fSxcblx0XHRcdHRodW1ibmFpbEFjY2Vzc0tleToge1xuXHRcdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogdHJ1ZSxcblx0XHRcdH0sXG5cdFx0XHR3ZWJwdWJsaWNBY2Nlc3NLZXk6IHtcblx0XHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IHRydWUsXG5cdFx0XHR9LFxuXHRcdFx0dXJpOiB7XG5cdFx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiB0cnVlLFxuXHRcdFx0fSxcblx0XHRcdHNyYzoge1xuXHRcdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogdHJ1ZSxcblx0XHRcdH0sXG5cdFx0XHRmb2xkZXJJZDoge1xuXHRcdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogdHJ1ZSxcblx0XHRcdFx0Zm9ybWF0OiAnaWQnLFxuXHRcdFx0XHRleGFtcGxlOiAneHh4eHh4eHh4eCcsXG5cdFx0XHR9LFxuXHRcdFx0aXNTZW5zaXRpdmU6IHtcblx0XHRcdFx0dHlwZTogJ2Jvb2xlYW4nLFxuXHRcdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdH0sXG5cdFx0XHRpc0xpbms6IHtcblx0XHRcdFx0dHlwZTogJ2Jvb2xlYW4nLFxuXHRcdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdH0sXG5cdFx0XHRtYXliZVNlbnNpdGl2ZToge1xuXHRcdFx0XHR0eXBlOiAnYm9vbGVhbicsXG5cdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0fSxcblx0XHRcdG1heWJlUG9ybjoge1xuXHRcdFx0XHR0eXBlOiAnYm9vbGVhbicsXG5cdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0fSxcblx0XHRcdHJlcXVlc3RJcDoge1xuXHRcdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogdHJ1ZSxcblx0XHRcdH0sXG5cdFx0XHRyZXF1ZXN0SGVhZGVyczoge1xuXHRcdFx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogdHJ1ZSxcblx0XHRcdH0sXG5cdFx0fSxcblx0fSxcbn0gYXMgY29uc3Q7XG5cbmV4cG9ydCBjb25zdCBwYXJhbURlZiA9IHtcblx0YW55T2Y6IFtcblx0XHR7XG5cdFx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRcdHByb3BlcnRpZXM6IHtcblx0XHRcdFx0ZmlsZUlkOiB7IHR5cGU6ICdzdHJpbmcnLCBmb3JtYXQ6ICdtaXNza2V5OmlkJyB9LFxuXHRcdFx0fSxcblx0XHRcdHJlcXVpcmVkOiBbJ2ZpbGVJZCddLFxuXHRcdH0sXG5cdFx0e1xuXHRcdFx0dHlwZTogJ29iamVjdCcsXG5cdFx0XHRwcm9wZXJ0aWVzOiB7XG5cdFx0XHRcdHVybDogeyB0eXBlOiAnc3RyaW5nJyB9LFxuXHRcdFx0fSxcblx0XHRcdHJlcXVpcmVkOiBbJ3VybCddLFxuXHRcdH0sXG5cdF0sXG59IGFzIGNvbnN0O1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgZGVmYXVsdCBjbGFzcyBleHRlbmRzIEVuZHBvaW50PHR5cGVvZiBtZXRhLCB0eXBlb2YgcGFyYW1EZWY+IHsgLy8gZXNsaW50LWRpc2FibGUtbGluZSBpbXBvcnQvbm8tZGVmYXVsdC1leHBvcnRcblx0Y29uc3RydWN0b3IoXG5cdFx0QEluamVjdChESS5kcml2ZUZpbGVzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIGRyaXZlRmlsZXNSZXBvc2l0b3J5OiBEcml2ZUZpbGVzUmVwb3NpdG9yeSxcblxuXHRcdEBJbmplY3QoREkudXNlcnNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgdXNlcnNSZXBvc2l0b3J5OiBVc2Vyc1JlcG9zaXRvcnksXG5cblx0XHRwcml2YXRlIHJvbGVTZXJ2aWNlOiBSb2xlU2VydmljZSxcblx0XHRwcml2YXRlIGlkU2VydmljZTogSWRTZXJ2aWNlLFxuXHQpIHtcblx0XHRzdXBlcihtZXRhLCBwYXJhbURlZiwgYXN5bmMgKHBzLCBtZSkgPT4ge1xuXHRcdFx0Y29uc3QgZmlsZSA9IGF3YWl0IHRoaXMuZHJpdmVGaWxlc1JlcG9zaXRvcnkuZmluZE9uZUJ5KFxuXHRcdFx0XHQnZmlsZUlkJyBpbiBwc1xuXHRcdFx0XHRcdD8geyBpZDogcHMuZmlsZUlkIH1cblx0XHRcdFx0XHQ6IFt7IHVybDogcHMudXJsIH0sIHsgdGh1bWJuYWlsVXJsOiBwcy51cmwgfSwgeyB3ZWJwdWJsaWNVcmw6IHBzLnVybCB9XSxcblx0XHRcdCk7XG5cblx0XHRcdGlmIChmaWxlID09IG51bGwpIHtcblx0XHRcdFx0dGhyb3cgbmV3IEFwaUVycm9yKG1ldGEuZXJyb3JzLm5vU3VjaEZpbGUpO1xuXHRcdFx0fVxuXG5cdFx0XHRjb25zdCBvd25lciA9IGZpbGUudXNlcklkID8gYXdhaXQgdGhpcy51c2Vyc1JlcG9zaXRvcnkuZmluZE9uZUJ5T3JGYWlsKHtcblx0XHRcdFx0aWQ6IGZpbGUudXNlcklkLFxuXHRcdFx0fSkgOiBudWxsO1xuXG5cdFx0XHRjb25zdCBpQW1Nb2RlcmF0b3IgPSBhd2FpdCB0aGlzLnJvbGVTZXJ2aWNlLmlzTW9kZXJhdG9yKG1lKTtcblx0XHRcdGNvbnN0IG93bmVySXNNb2RlcmF0b3IgPSBvd25lciA/IGF3YWl0IHRoaXMucm9sZVNlcnZpY2UuaXNNb2RlcmF0b3Iob3duZXIpIDogZmFsc2U7XG5cblx0XHRcdHJldHVybiB7XG5cdFx0XHRcdGlkOiBmaWxlLmlkLFxuXHRcdFx0XHR1c2VySWQ6IGZpbGUudXNlcklkLFxuXHRcdFx0XHR1c2VySG9zdDogZmlsZS51c2VySG9zdCxcblx0XHRcdFx0aXNMaW5rOiBmaWxlLmlzTGluayxcblx0XHRcdFx0bWF5YmVQb3JuOiBmaWxlLm1heWJlUG9ybixcblx0XHRcdFx0bWF5YmVTZW5zaXRpdmU6IGZpbGUubWF5YmVTZW5zaXRpdmUsXG5cdFx0XHRcdGlzU2Vuc2l0aXZlOiBmaWxlLmlzU2Vuc2l0aXZlLFxuXHRcdFx0XHRmb2xkZXJJZDogZmlsZS5mb2xkZXJJZCxcblx0XHRcdFx0c3JjOiBmaWxlLnNyYyxcblx0XHRcdFx0dXJpOiBmaWxlLnVyaSxcblx0XHRcdFx0d2VicHVibGljQWNjZXNzS2V5OiBmaWxlLndlYnB1YmxpY0FjY2Vzc0tleSxcblx0XHRcdFx0dGh1bWJuYWlsQWNjZXNzS2V5OiBmaWxlLnRodW1ibmFpbEFjY2Vzc0tleSxcblx0XHRcdFx0YWNjZXNzS2V5OiBmaWxlLmFjY2Vzc0tleSxcblx0XHRcdFx0d2VicHVibGljVHlwZTogZmlsZS53ZWJwdWJsaWNUeXBlLFxuXHRcdFx0XHR3ZWJwdWJsaWNVcmw6IGZpbGUud2VicHVibGljVXJsLFxuXHRcdFx0XHR0aHVtYm5haWxVcmw6IGZpbGUudGh1bWJuYWlsVXJsLFxuXHRcdFx0XHR1cmw6IGZpbGUudXJsLFxuXHRcdFx0XHRzdG9yZWRJbnRlcm5hbDogZmlsZS5zdG9yZWRJbnRlcm5hbCxcblx0XHRcdFx0cHJvcGVydGllczogZmlsZS5wcm9wZXJ0aWVzLFxuXHRcdFx0XHRibHVyaGFzaDogZmlsZS5ibHVyaGFzaCxcblx0XHRcdFx0Y29tbWVudDogZmlsZS5jb21tZW50LFxuXHRcdFx0XHRzaXplOiBmaWxlLnNpemUsXG5cdFx0XHRcdHR5cGU6IGZpbGUudHlwZSxcblx0XHRcdFx0bmFtZTogZmlsZS5uYW1lLFxuXHRcdFx0XHRtZDU6IGZpbGUubWQ1LFxuXHRcdFx0XHRjcmVhdGVkQXQ6IHRoaXMuaWRTZXJ2aWNlLnBhcnNlKGZpbGUuaWQpLmRhdGUudG9JU09TdHJpbmcoKSxcblx0XHRcdFx0cmVxdWVzdElwOiBpQW1Nb2RlcmF0b3IgPyBmaWxlLnJlcXVlc3RJcCA6IG51bGwsXG5cdFx0XHRcdHJlcXVlc3RIZWFkZXJzOiBpQW1Nb2RlcmF0b3IgJiYgIW93bmVySXNNb2RlcmF0b3IgPyBmaWxlLnJlcXVlc3RIZWFkZXJzIDogbnVsbCxcblx0XHRcdH07XG5cdFx0fSk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJJbmplY3QiLCJJbmplY3RhYmxlIiwiRW5kcG9pbnQiLCJESSIsIlJvbGVTZXJ2aWNlIiwiSWRTZXJ2aWNlIiwiQXBpRXJyb3IiLCJtZXRhIiwidGFncyIsInJlcXVpcmVDcmVkZW50aWFsIiwicmVxdWlyZU1vZGVyYXRvciIsImtpbmQiLCJlcnJvcnMiLCJub1N1Y2hGaWxlIiwibWVzc2FnZSIsImNvZGUiLCJpZCIsInJlcyIsInR5cGUiLCJvcHRpb25hbCIsIm51bGxhYmxlIiwicHJvcGVydGllcyIsImZvcm1hdCIsImV4YW1wbGUiLCJjcmVhdGVkQXQiLCJ1c2VySWQiLCJ1c2VySG9zdCIsImRlc2NyaXB0aW9uIiwibWQ1IiwibmFtZSIsInNpemUiLCJjb21tZW50IiwiYmx1cmhhc2giLCJ3aWR0aCIsImhlaWdodCIsIm9yaWVudGF0aW9uIiwiYXZnQ29sb3IiLCJzdG9yZWRJbnRlcm5hbCIsInVybCIsInRodW1ibmFpbFVybCIsIndlYnB1YmxpY1VybCIsImFjY2Vzc0tleSIsInRodW1ibmFpbEFjY2Vzc0tleSIsIndlYnB1YmxpY0FjY2Vzc0tleSIsInVyaSIsInNyYyIsImZvbGRlcklkIiwiaXNTZW5zaXRpdmUiLCJpc0xpbmsiLCJtYXliZVNlbnNpdGl2ZSIsIm1heWJlUG9ybiIsInJlcXVlc3RJcCIsInJlcXVlc3RIZWFkZXJzIiwicGFyYW1EZWYiLCJhbnlPZiIsImZpbGVJZCIsInJlcXVpcmVkIiwiZHJpdmVGaWxlc1JlcG9zaXRvcnkiLCJ1c2Vyc1JlcG9zaXRvcnkiLCJyb2xlU2VydmljZSIsImlkU2VydmljZSIsInBzIiwibWUiLCJmaWxlIiwiZmluZE9uZUJ5Iiwib3duZXIiLCJmaW5kT25lQnlPckZhaWwiLCJpQW1Nb2RlcmF0b3IiLCJpc01vZGVyYXRvciIsIm93bmVySXNNb2RlcmF0b3IiLCJ3ZWJwdWJsaWNUeXBlIiwicGFyc2UiLCJkYXRlIiwidG9JU09TdHJpbmciXSwibWFwcGluZ3MiOiI7Ozs7Ozs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBU0EsTUFBTSxFQUFFQyxVQUFVLFFBQVEsaUJBQWlCO0FBRXBELFNBQVNDLFFBQVEsUUFBUSw0QkFBZ0M7QUFDekQsU0FBU0MsRUFBRSxRQUFRLCtCQUFrQjtBQUNyQyxTQUFTQyxXQUFXLFFBQVEscUNBQXdCO0FBQ3BELFNBQVNDLFNBQVMsUUFBUSxtQ0FBc0I7QUFDaEQsU0FBU0MsUUFBUSxRQUFRLG9CQUFvQjtBQUU3QyxPQUFPLE1BQU1DLE9BQU87SUFDbkJDLE1BQU07UUFBQztLQUFRO0lBRWZDLG1CQUFtQjtJQUNuQkMsa0JBQWtCO0lBQ2xCQyxNQUFNO0lBRU5DLFFBQVE7UUFDUEMsWUFBWTtZQUNYQyxTQUFTO1lBQ1RDLE1BQU07WUFDTkMsSUFBSTtRQUNMO0lBQ0Q7SUFFQUMsS0FBSztRQUNKQyxNQUFNO1FBQ05DLFVBQVU7UUFBT0MsVUFBVTtRQUMzQkMsWUFBWTtZQUNYTCxJQUFJO2dCQUNIRSxNQUFNO2dCQUNOQyxVQUFVO2dCQUFPQyxVQUFVO2dCQUMzQkUsUUFBUTtnQkFDUkMsU0FBUztZQUNWO1lBQ0FDLFdBQVc7Z0JBQ1ZOLE1BQU07Z0JBQ05DLFVBQVU7Z0JBQU9DLFVBQVU7Z0JBQzNCRSxRQUFRO1lBQ1Q7WUFDQUcsUUFBUTtnQkFDUFAsTUFBTTtnQkFDTkMsVUFBVTtnQkFBT0MsVUFBVTtnQkFDM0JFLFFBQVE7Z0JBQ1JDLFNBQVM7WUFDVjtZQUNBRyxVQUFVO2dCQUNUUixNQUFNO2dCQUNOQyxVQUFVO2dCQUFPQyxVQUFVO2dCQUMzQk8sYUFBYTtZQUNkO1lBQ0FDLEtBQUs7Z0JBQ0pWLE1BQU07Z0JBQ05DLFVBQVU7Z0JBQU9DLFVBQVU7Z0JBQzNCRSxRQUFRO2dCQUNSQyxTQUFTO1lBQ1Y7WUFDQU0sTUFBTTtnQkFDTFgsTUFBTTtnQkFDTkMsVUFBVTtnQkFBT0MsVUFBVTtnQkFDM0JHLFNBQVM7WUFDVjtZQUNBTCxNQUFNO2dCQUNMQSxNQUFNO2dCQUNOQyxVQUFVO2dCQUFPQyxVQUFVO2dCQUMzQkcsU0FBUztZQUNWO1lBQ0FPLE1BQU07Z0JBQ0xaLE1BQU07Z0JBQ05DLFVBQVU7Z0JBQU9DLFVBQVU7Z0JBQzNCRyxTQUFTO1lBQ1Y7WUFDQVEsU0FBUztnQkFDUmIsTUFBTTtnQkFDTkMsVUFBVTtnQkFBT0MsVUFBVTtZQUM1QjtZQUNBWSxVQUFVO2dCQUNUZCxNQUFNO2dCQUNOQyxVQUFVO2dCQUFPQyxVQUFVO1lBQzVCO1lBQ0FDLFlBQVk7Z0JBQ1hILE1BQU07Z0JBQ05DLFVBQVU7Z0JBQU9DLFVBQVU7Z0JBQzNCQyxZQUFZO29CQUNYWSxPQUFPO3dCQUNOZixNQUFNO3dCQUNOQyxVQUFVO3dCQUFNQyxVQUFVO29CQUMzQjtvQkFDQWMsUUFBUTt3QkFDUGhCLE1BQU07d0JBQ05DLFVBQVU7d0JBQU1DLFVBQVU7b0JBQzNCO29CQUNBZSxhQUFhO3dCQUNaakIsTUFBTTt3QkFDTkMsVUFBVTt3QkFBTUMsVUFBVTtvQkFDM0I7b0JBQ0FnQixVQUFVO3dCQUNUbEIsTUFBTTt3QkFDTkMsVUFBVTt3QkFBTUMsVUFBVTtvQkFDM0I7Z0JBQ0Q7WUFDRDtZQUNBaUIsZ0JBQWdCO2dCQUNmbkIsTUFBTTtnQkFDTkMsVUFBVTtnQkFBT0MsVUFBVTtnQkFDM0JHLFNBQVM7WUFDVjtZQUNBZSxLQUFLO2dCQUNKcEIsTUFBTTtnQkFDTkMsVUFBVTtnQkFBT0MsVUFBVTtnQkFDM0JFLFFBQVE7WUFDVDtZQUNBaUIsY0FBYztnQkFDYnJCLE1BQU07Z0JBQ05DLFVBQVU7Z0JBQU9DLFVBQVU7Z0JBQzNCRSxRQUFRO1lBQ1Q7WUFDQWtCLGNBQWM7Z0JBQ2J0QixNQUFNO2dCQUNOQyxVQUFVO2dCQUFPQyxVQUFVO2dCQUMzQkUsUUFBUTtZQUNUO1lBQ0FtQixXQUFXO2dCQUNWdkIsTUFBTTtnQkFDTkMsVUFBVTtnQkFBT0MsVUFBVTtZQUM1QjtZQUNBc0Isb0JBQW9CO2dCQUNuQnhCLE1BQU07Z0JBQ05DLFVBQVU7Z0JBQU9DLFVBQVU7WUFDNUI7WUFDQXVCLG9CQUFvQjtnQkFDbkJ6QixNQUFNO2dCQUNOQyxVQUFVO2dCQUFPQyxVQUFVO1lBQzVCO1lBQ0F3QixLQUFLO2dCQUNKMUIsTUFBTTtnQkFDTkMsVUFBVTtnQkFBT0MsVUFBVTtZQUM1QjtZQUNBeUIsS0FBSztnQkFDSjNCLE1BQU07Z0JBQ05DLFVBQVU7Z0JBQU9DLFVBQVU7WUFDNUI7WUFDQTBCLFVBQVU7Z0JBQ1Q1QixNQUFNO2dCQUNOQyxVQUFVO2dCQUFPQyxVQUFVO2dCQUMzQkUsUUFBUTtnQkFDUkMsU0FBUztZQUNWO1lBQ0F3QixhQUFhO2dCQUNaN0IsTUFBTTtnQkFDTkMsVUFBVTtnQkFBT0MsVUFBVTtZQUM1QjtZQUNBNEIsUUFBUTtnQkFDUDlCLE1BQU07Z0JBQ05DLFVBQVU7Z0JBQU9DLFVBQVU7WUFDNUI7WUFDQTZCLGdCQUFnQjtnQkFDZi9CLE1BQU07Z0JBQ05DLFVBQVU7Z0JBQU9DLFVBQVU7WUFDNUI7WUFDQThCLFdBQVc7Z0JBQ1ZoQyxNQUFNO2dCQUNOQyxVQUFVO2dCQUFPQyxVQUFVO1lBQzVCO1lBQ0ErQixXQUFXO2dCQUNWakMsTUFBTTtnQkFDTkMsVUFBVTtnQkFBT0MsVUFBVTtZQUM1QjtZQUNBZ0MsZ0JBQWdCO2dCQUNmbEMsTUFBTTtnQkFDTkMsVUFBVTtnQkFBT0MsVUFBVTtZQUM1QjtRQUNEO0lBQ0Q7QUFDRCxFQUFXO0FBRVgsT0FBTyxNQUFNaUMsV0FBVztJQUN2QkMsT0FBTztRQUNOO1lBQ0NwQyxNQUFNO1lBQ05HLFlBQVk7Z0JBQ1hrQyxRQUFRO29CQUFFckMsTUFBTTtvQkFBVUksUUFBUTtnQkFBYTtZQUNoRDtZQUNBa0MsVUFBVTtnQkFBQzthQUFTO1FBQ3JCO1FBQ0E7WUFDQ3RDLE1BQU07WUFDTkcsWUFBWTtnQkFDWGlCLEtBQUs7b0JBQUVwQixNQUFNO2dCQUFTO1lBQ3ZCO1lBQ0FzQyxVQUFVO2dCQUFDO2FBQU07UUFDbEI7S0FDQTtBQUNGLEVBQVc7QUFHWCxlQUFlLHFCQUFjdEQ7Ozs7O0lBQzVCLFlBQ0MsQUFDUXVELG9CQUEwQyxFQUVsRCxBQUNRQyxlQUFnQyxFQUV4QyxBQUFRQyxXQUF3QixFQUNoQyxBQUFRQyxTQUFvQixDQUMzQjtRQUNELEtBQUssQ0FBQ3JELE1BQU04QyxVQUFVLE9BQU9RLElBQUlDO1lBQ2hDLE1BQU1DLE9BQU8sTUFBTSxJQUFJLENBQUNOLG9CQUFvQixDQUFDTyxTQUFTLENBQ3JELFlBQVlILEtBQ1Q7Z0JBQUU3QyxJQUFJNkMsR0FBR04sTUFBTTtZQUFDLElBQ2hCO2dCQUFDO29CQUFFakIsS0FBS3VCLEdBQUd2QixHQUFHO2dCQUFDO2dCQUFHO29CQUFFQyxjQUFjc0IsR0FBR3ZCLEdBQUc7Z0JBQUM7Z0JBQUc7b0JBQUVFLGNBQWNxQixHQUFHdkIsR0FBRztnQkFBQzthQUFFO1lBR3pFLElBQUl5QixRQUFRLE1BQU07Z0JBQ2pCLE1BQU0sSUFBSXpELFNBQVNDLEtBQUtLLE1BQU0sQ0FBQ0MsVUFBVTtZQUMxQztZQUVBLE1BQU1vRCxRQUFRRixLQUFLdEMsTUFBTSxHQUFHLE1BQU0sSUFBSSxDQUFDaUMsZUFBZSxDQUFDUSxlQUFlLENBQUM7Z0JBQ3RFbEQsSUFBSStDLEtBQUt0QyxNQUFNO1lBQ2hCLEtBQUs7WUFFTCxNQUFNMEMsZUFBZSxNQUFNLElBQUksQ0FBQ1IsV0FBVyxDQUFDUyxXQUFXLENBQUNOO1lBQ3hELE1BQU1PLG1CQUFtQkosUUFBUSxNQUFNLElBQUksQ0FBQ04sV0FBVyxDQUFDUyxXQUFXLENBQUNILFNBQVM7WUFFN0UsT0FBTztnQkFDTmpELElBQUkrQyxLQUFLL0MsRUFBRTtnQkFDWFMsUUFBUXNDLEtBQUt0QyxNQUFNO2dCQUNuQkMsVUFBVXFDLEtBQUtyQyxRQUFRO2dCQUN2QnNCLFFBQVFlLEtBQUtmLE1BQU07Z0JBQ25CRSxXQUFXYSxLQUFLYixTQUFTO2dCQUN6QkQsZ0JBQWdCYyxLQUFLZCxjQUFjO2dCQUNuQ0YsYUFBYWdCLEtBQUtoQixXQUFXO2dCQUM3QkQsVUFBVWlCLEtBQUtqQixRQUFRO2dCQUN2QkQsS0FBS2tCLEtBQUtsQixHQUFHO2dCQUNiRCxLQUFLbUIsS0FBS25CLEdBQUc7Z0JBQ2JELG9CQUFvQm9CLEtBQUtwQixrQkFBa0I7Z0JBQzNDRCxvQkFBb0JxQixLQUFLckIsa0JBQWtCO2dCQUMzQ0QsV0FBV3NCLEtBQUt0QixTQUFTO2dCQUN6QjZCLGVBQWVQLEtBQUtPLGFBQWE7Z0JBQ2pDOUIsY0FBY3VCLEtBQUt2QixZQUFZO2dCQUMvQkQsY0FBY3dCLEtBQUt4QixZQUFZO2dCQUMvQkQsS0FBS3lCLEtBQUt6QixHQUFHO2dCQUNiRCxnQkFBZ0IwQixLQUFLMUIsY0FBYztnQkFDbkNoQixZQUFZMEMsS0FBSzFDLFVBQVU7Z0JBQzNCVyxVQUFVK0IsS0FBSy9CLFFBQVE7Z0JBQ3ZCRCxTQUFTZ0MsS0FBS2hDLE9BQU87Z0JBQ3JCRCxNQUFNaUMsS0FBS2pDLElBQUk7Z0JBQ2ZaLE1BQU02QyxLQUFLN0MsSUFBSTtnQkFDZlcsTUFBTWtDLEtBQUtsQyxJQUFJO2dCQUNmRCxLQUFLbUMsS0FBS25DLEdBQUc7Z0JBQ2JKLFdBQVcsSUFBSSxDQUFDb0MsU0FBUyxDQUFDVyxLQUFLLENBQUNSLEtBQUsvQyxFQUFFLEVBQUV3RCxJQUFJLENBQUNDLFdBQVc7Z0JBQ3pEdEIsV0FBV2dCLGVBQWVKLEtBQUtaLFNBQVMsR0FBRztnQkFDM0NDLGdCQUFnQmUsZ0JBQWdCLENBQUNFLG1CQUFtQk4sS0FBS1gsY0FBYyxHQUFHO1lBQzNFO1FBQ0QsU0F4RFFLLHVCQUFBQSwyQkFHQUMsa0JBQUFBLHNCQUVBQyxjQUFBQSxrQkFDQUMsWUFBQUE7SUFtRFQ7QUFDRDs7OzJCQTNEYUg7MkJBR0FDIn0=