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
import { pageNameSchema } from "../../../../models/Page.js";
import { Endpoint } from "../../endpoint-base.js";
import { PageEntityService } from "../../../../core/entities/PageEntityService.js";
import { DI } from "../../../../di-symbols.js";
import { PageService } from "../../../../core/PageService.js";
import { IdentifiableError } from "../../../../misc/identifiable-error.js";
import { ApiError } from "../../error.js";
export const meta = {
    tags: [
        'pages'
    ],
    requireCredential: true,
    prohibitMoved: true,
    kind: 'write:pages',
    limit: {
        duration: ms('1hour'),
        max: 10
    },
    res: {
        type: 'object',
        optional: false,
        nullable: false,
        ref: 'Page'
    },
    errors: {
        noSuchFile: {
            message: 'No such file.',
            code: 'NO_SUCH_FILE',
            id: 'b7b97489-0f66-4b12-a5ff-b21bd63f6e1c'
        },
        nameAlreadyExists: {
            message: 'Specified name already exists.',
            code: 'NAME_ALREADY_EXISTS',
            id: '4650348e-301c-499a-83c9-6aa988c66bc1'
        }
    }
};
export const paramDef = {
    type: 'object',
    properties: {
        title: {
            type: 'string'
        },
        name: {
            ...pageNameSchema,
            minLength: 1
        },
        summary: {
            type: 'string',
            nullable: true
        },
        content: {
            type: 'array',
            items: {
                type: 'object',
                additionalProperties: true
            }
        },
        variables: {
            type: 'array',
            items: {
                type: 'object',
                additionalProperties: true
            }
        },
        script: {
            type: 'string'
        },
        eyeCatchingImageId: {
            type: 'string',
            format: 'misskey:id',
            nullable: true
        },
        font: {
            type: 'string',
            enum: [
                'serif',
                'sans-serif'
            ],
            default: 'sans-serif'
        },
        alignCenter: {
            type: 'boolean',
            default: false
        },
        hideTitleWhenPinned: {
            type: 'boolean',
            default: false
        }
    },
    required: [
        'title',
        'name',
        'content',
        'variables',
        'script'
    ]
};
export default class _class extends Endpoint {
    pagesRepository;
    driveFilesRepository;
    pageService;
    pageEntityService;
    constructor(pagesRepository, driveFilesRepository, pageService, pageEntityService){
        super(meta, paramDef, async (ps, me)=>{
            let eyeCatchingImage = null;
            if (ps.eyeCatchingImageId != null) {
                eyeCatchingImage = await this.driveFilesRepository.findOneBy({
                    id: ps.eyeCatchingImageId,
                    userId: me.id
                });
                if (eyeCatchingImage == null) {
                    throw new ApiError(meta.errors.noSuchFile);
                }
            }
            await this.pagesRepository.findBy({
                userId: me.id,
                name: ps.name
            }).then((result)=>{
                if (result.length > 0) {
                    throw new ApiError(meta.errors.nameAlreadyExists);
                }
            });
            try {
                const page = await this.pageService.create(me, {
                    ...ps,
                    eyeCatchingImage,
                    summary: ps.summary ?? null
                });
                return await this.pageEntityService.pack(page);
            } catch (err) {
                if (err instanceof IdentifiableError && err.id === '1a79e38e-3d83-4423-845b-a9d83ff93b61') {
                    throw new ApiError(meta.errors.nameAlreadyExists);
                }
                throw err;
            }
        }), this.pagesRepository = pagesRepository, this.driveFilesRepository = driveFilesRepository, this.pageService = pageService, this.pageEntityService = pageEntityService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.pagesRepository)),
    _ts_param(1, Inject(DI.driveFilesRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof PagesRepository === "undefined" ? Object : PagesRepository,
        typeof DriveFilesRepository === "undefined" ? Object : DriveFilesRepository,
        typeof PageService === "undefined" ? Object : PageService,
        typeof PageEntityService === "undefined" ? Object : PageEntityService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9wYWdlcy9jcmVhdGUudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCBtcyBmcm9tICdtcyc7XG5pbXBvcnQgeyBJbmplY3QsIEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgdHlwZSB7IERyaXZlRmlsZXNSZXBvc2l0b3J5LCBNaURyaXZlRmlsZSwgUGFnZXNSZXBvc2l0b3J5IH0gZnJvbSAnQC9tb2RlbHMvXy5qcyc7XG5pbXBvcnQgeyBwYWdlTmFtZVNjaGVtYSB9IGZyb20gJ0AvbW9kZWxzL1BhZ2UuanMnO1xuaW1wb3J0IHsgRW5kcG9pbnQgfSBmcm9tICdAL3NlcnZlci9hcGkvZW5kcG9pbnQtYmFzZS5qcyc7XG5pbXBvcnQgeyBQYWdlRW50aXR5U2VydmljZSB9IGZyb20gJ0AvY29yZS9lbnRpdGllcy9QYWdlRW50aXR5U2VydmljZS5qcyc7XG5pbXBvcnQgeyBESSB9IGZyb20gJ0AvZGktc3ltYm9scy5qcyc7XG5pbXBvcnQgeyBQYWdlU2VydmljZSB9IGZyb20gJ0AvY29yZS9QYWdlU2VydmljZS5qcyc7XG5pbXBvcnQgeyBJZGVudGlmaWFibGVFcnJvciB9IGZyb20gJ0AvbWlzYy9pZGVudGlmaWFibGUtZXJyb3IuanMnO1xuaW1wb3J0IHsgQXBpRXJyb3IgfSBmcm9tICcuLi8uLi9lcnJvci5qcyc7XG5cbmV4cG9ydCBjb25zdCBtZXRhID0ge1xuXHR0YWdzOiBbJ3BhZ2VzJ10sXG5cblx0cmVxdWlyZUNyZWRlbnRpYWw6IHRydWUsXG5cblx0cHJvaGliaXRNb3ZlZDogdHJ1ZSxcblxuXHRraW5kOiAnd3JpdGU6cGFnZXMnLFxuXG5cdGxpbWl0OiB7XG5cdFx0ZHVyYXRpb246IG1zKCcxaG91cicpLFxuXHRcdG1heDogMTAsXG5cdH0sXG5cblx0cmVzOiB7XG5cdFx0dHlwZTogJ29iamVjdCcsXG5cdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0cmVmOiAnUGFnZScsXG5cdH0sXG5cblx0ZXJyb3JzOiB7XG5cdFx0bm9TdWNoRmlsZToge1xuXHRcdFx0bWVzc2FnZTogJ05vIHN1Y2ggZmlsZS4nLFxuXHRcdFx0Y29kZTogJ05PX1NVQ0hfRklMRScsXG5cdFx0XHRpZDogJ2I3Yjk3NDg5LTBmNjYtNGIxMi1hNWZmLWIyMWJkNjNmNmUxYycsXG5cdFx0fSxcblx0XHRuYW1lQWxyZWFkeUV4aXN0czoge1xuXHRcdFx0bWVzc2FnZTogJ1NwZWNpZmllZCBuYW1lIGFscmVhZHkgZXhpc3RzLicsXG5cdFx0XHRjb2RlOiAnTkFNRV9BTFJFQURZX0VYSVNUUycsXG5cdFx0XHRpZDogJzQ2NTAzNDhlLTMwMWMtNDk5YS04M2M5LTZhYTk4OGM2NmJjMScsXG5cdFx0fSxcblx0fSxcbn0gYXMgY29uc3Q7XG5cbmV4cG9ydCBjb25zdCBwYXJhbURlZiA9IHtcblx0dHlwZTogJ29iamVjdCcsXG5cdHByb3BlcnRpZXM6IHtcblx0XHR0aXRsZTogeyB0eXBlOiAnc3RyaW5nJyB9LFxuXHRcdG5hbWU6IHsgLi4ucGFnZU5hbWVTY2hlbWEsIG1pbkxlbmd0aDogMSB9LFxuXHRcdHN1bW1hcnk6IHsgdHlwZTogJ3N0cmluZycsIG51bGxhYmxlOiB0cnVlIH0sXG5cdFx0Y29udGVudDogeyB0eXBlOiAnYXJyYXknLCBpdGVtczoge1xuXHRcdFx0dHlwZTogJ29iamVjdCcsIGFkZGl0aW9uYWxQcm9wZXJ0aWVzOiB0cnVlLFxuXHRcdH0gfSxcblx0XHR2YXJpYWJsZXM6IHsgdHlwZTogJ2FycmF5JywgaXRlbXM6IHtcblx0XHRcdHR5cGU6ICdvYmplY3QnLCBhZGRpdGlvbmFsUHJvcGVydGllczogdHJ1ZSxcblx0XHR9IH0sXG5cdFx0c2NyaXB0OiB7IHR5cGU6ICdzdHJpbmcnIH0sXG5cdFx0ZXllQ2F0Y2hpbmdJbWFnZUlkOiB7IHR5cGU6ICdzdHJpbmcnLCBmb3JtYXQ6ICdtaXNza2V5OmlkJywgbnVsbGFibGU6IHRydWUgfSxcblx0XHRmb250OiB7IHR5cGU6ICdzdHJpbmcnLCBlbnVtOiBbJ3NlcmlmJywgJ3NhbnMtc2VyaWYnXSwgZGVmYXVsdDogJ3NhbnMtc2VyaWYnIH0sXG5cdFx0YWxpZ25DZW50ZXI6IHsgdHlwZTogJ2Jvb2xlYW4nLCBkZWZhdWx0OiBmYWxzZSB9LFxuXHRcdGhpZGVUaXRsZVdoZW5QaW5uZWQ6IHsgdHlwZTogJ2Jvb2xlYW4nLCBkZWZhdWx0OiBmYWxzZSB9LFxuXHR9LFxuXHRyZXF1aXJlZDogWyd0aXRsZScsICduYW1lJywgJ2NvbnRlbnQnLCAndmFyaWFibGVzJywgJ3NjcmlwdCddLFxufSBhcyBjb25zdDtcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGRlZmF1bHQgY2xhc3MgZXh0ZW5kcyBFbmRwb2ludDx0eXBlb2YgbWV0YSwgdHlwZW9mIHBhcmFtRGVmPiB7IC8vIGVzbGludC1kaXNhYmxlLWxpbmUgaW1wb3J0L25vLWRlZmF1bHQtZXhwb3J0XG5cdGNvbnN0cnVjdG9yKFxuXHRcdEBJbmplY3QoREkucGFnZXNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgcGFnZXNSZXBvc2l0b3J5OiBQYWdlc1JlcG9zaXRvcnksXG5cblx0XHRASW5qZWN0KERJLmRyaXZlRmlsZXNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgZHJpdmVGaWxlc1JlcG9zaXRvcnk6IERyaXZlRmlsZXNSZXBvc2l0b3J5LFxuXG5cdFx0cHJpdmF0ZSBwYWdlU2VydmljZTogUGFnZVNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBwYWdlRW50aXR5U2VydmljZTogUGFnZUVudGl0eVNlcnZpY2UsXG5cdCkge1xuXHRcdHN1cGVyKG1ldGEsIHBhcmFtRGVmLCBhc3luYyAocHMsIG1lKSA9PiB7XG5cdFx0XHRsZXQgZXllQ2F0Y2hpbmdJbWFnZTogTWlEcml2ZUZpbGUgfCBudWxsID0gbnVsbDtcblx0XHRcdGlmIChwcy5leWVDYXRjaGluZ0ltYWdlSWQgIT0gbnVsbCkge1xuXHRcdFx0XHRleWVDYXRjaGluZ0ltYWdlID0gYXdhaXQgdGhpcy5kcml2ZUZpbGVzUmVwb3NpdG9yeS5maW5kT25lQnkoe1xuXHRcdFx0XHRcdGlkOiBwcy5leWVDYXRjaGluZ0ltYWdlSWQsXG5cdFx0XHRcdFx0dXNlcklkOiBtZS5pZCxcblx0XHRcdFx0fSk7XG5cblx0XHRcdFx0aWYgKGV5ZUNhdGNoaW5nSW1hZ2UgPT0gbnVsbCkge1xuXHRcdFx0XHRcdHRocm93IG5ldyBBcGlFcnJvcihtZXRhLmVycm9ycy5ub1N1Y2hGaWxlKTtcblx0XHRcdFx0fVxuXHRcdFx0fVxuXG5cdFx0XHRhd2FpdCB0aGlzLnBhZ2VzUmVwb3NpdG9yeS5maW5kQnkoe1xuXHRcdFx0XHR1c2VySWQ6IG1lLmlkLFxuXHRcdFx0XHRuYW1lOiBwcy5uYW1lLFxuXHRcdFx0fSkudGhlbihyZXN1bHQgPT4ge1xuXHRcdFx0XHRpZiAocmVzdWx0Lmxlbmd0aCA+IDApIHtcblx0XHRcdFx0XHR0aHJvdyBuZXcgQXBpRXJyb3IobWV0YS5lcnJvcnMubmFtZUFscmVhZHlFeGlzdHMpO1xuXHRcdFx0XHR9XG5cdFx0XHR9KTtcblxuXHRcdFx0dHJ5IHtcblx0XHRcdFx0Y29uc3QgcGFnZSA9IGF3YWl0IHRoaXMucGFnZVNlcnZpY2UuY3JlYXRlKG1lLCB7XG5cdFx0XHRcdFx0Li4ucHMsXG5cdFx0XHRcdFx0ZXllQ2F0Y2hpbmdJbWFnZSxcblx0XHRcdFx0XHRzdW1tYXJ5OiBwcy5zdW1tYXJ5ID8/IG51bGwsXG5cdFx0XHRcdH0pO1xuXG5cdFx0XHRcdHJldHVybiBhd2FpdCB0aGlzLnBhZ2VFbnRpdHlTZXJ2aWNlLnBhY2socGFnZSk7XG5cdFx0XHR9IGNhdGNoIChlcnIpIHtcblx0XHRcdFx0aWYgKGVyciBpbnN0YW5jZW9mIElkZW50aWZpYWJsZUVycm9yICYmIGVyci5pZCA9PT0gJzFhNzllMzhlLTNkODMtNDQyMy04NDViLWE5ZDgzZmY5M2I2MScpIHtcblx0XHRcdFx0XHR0aHJvdyBuZXcgQXBpRXJyb3IobWV0YS5lcnJvcnMubmFtZUFscmVhZHlFeGlzdHMpO1xuXHRcdFx0XHR9XG5cdFx0XHRcdHRocm93IGVycjtcblx0XHRcdH1cblx0XHR9KTtcblx0fVxufVxuIl0sIm5hbWVzIjpbIm1zIiwiSW5qZWN0IiwiSW5qZWN0YWJsZSIsInBhZ2VOYW1lU2NoZW1hIiwiRW5kcG9pbnQiLCJQYWdlRW50aXR5U2VydmljZSIsIkRJIiwiUGFnZVNlcnZpY2UiLCJJZGVudGlmaWFibGVFcnJvciIsIkFwaUVycm9yIiwibWV0YSIsInRhZ3MiLCJyZXF1aXJlQ3JlZGVudGlhbCIsInByb2hpYml0TW92ZWQiLCJraW5kIiwibGltaXQiLCJkdXJhdGlvbiIsIm1heCIsInJlcyIsInR5cGUiLCJvcHRpb25hbCIsIm51bGxhYmxlIiwicmVmIiwiZXJyb3JzIiwibm9TdWNoRmlsZSIsIm1lc3NhZ2UiLCJjb2RlIiwiaWQiLCJuYW1lQWxyZWFkeUV4aXN0cyIsInBhcmFtRGVmIiwicHJvcGVydGllcyIsInRpdGxlIiwibmFtZSIsIm1pbkxlbmd0aCIsInN1bW1hcnkiLCJjb250ZW50IiwiaXRlbXMiLCJhZGRpdGlvbmFsUHJvcGVydGllcyIsInZhcmlhYmxlcyIsInNjcmlwdCIsImV5ZUNhdGNoaW5nSW1hZ2VJZCIsImZvcm1hdCIsImZvbnQiLCJlbnVtIiwiZGVmYXVsdCIsImFsaWduQ2VudGVyIiwiaGlkZVRpdGxlV2hlblBpbm5lZCIsInJlcXVpcmVkIiwicGFnZXNSZXBvc2l0b3J5IiwiZHJpdmVGaWxlc1JlcG9zaXRvcnkiLCJwYWdlU2VydmljZSIsInBhZ2VFbnRpdHlTZXJ2aWNlIiwicHMiLCJtZSIsImV5ZUNhdGNoaW5nSW1hZ2UiLCJmaW5kT25lQnkiLCJ1c2VySWQiLCJmaW5kQnkiLCJ0aGVuIiwicmVzdWx0IiwibGVuZ3RoIiwicGFnZSIsImNyZWF0ZSIsInBhY2siLCJlcnIiXSwibWFwcGlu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