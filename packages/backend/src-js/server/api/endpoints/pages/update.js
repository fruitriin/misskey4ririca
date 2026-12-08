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
import { Endpoint } from "../../endpoint-base.js";
import { DI } from "../../../../di-symbols.js";
import { ApiError } from "../../error.js";
import { pageNameSchema } from "../../../../models/Page.js";
import { IdentifiableError } from "../../../../misc/identifiable-error.js";
import { PageService } from "../../../../core/PageService.js";
export const meta = {
    tags: [
        'pages'
    ],
    requireCredential: true,
    prohibitMoved: true,
    kind: 'write:pages',
    limit: {
        duration: ms('1hour'),
        max: 300
    },
    errors: {
        noSuchPage: {
            message: 'No such page.',
            code: 'NO_SUCH_PAGE',
            id: '21149b9e-3616-4778-9592-c4ce89f5a864'
        },
        accessDenied: {
            message: 'Access denied.',
            code: 'ACCESS_DENIED',
            id: '3c15cd52-3b4b-4274-967d-6456fc4f792b'
        },
        noSuchFile: {
            message: 'No such file.',
            code: 'NO_SUCH_FILE',
            id: 'cfc23c7c-3887-490e-af30-0ed576703c82'
        },
        nameAlreadyExists: {
            message: 'Specified name already exists.',
            code: 'NAME_ALREADY_EXISTS',
            id: '2298a392-d4a1-44c5-9ebb-ac1aeaa5a9ab'
        }
    }
};
export const paramDef = {
    type: 'object',
    properties: {
        pageId: {
            type: 'string',
            format: 'misskey:id'
        },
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
            ]
        },
        alignCenter: {
            type: 'boolean'
        },
        hideTitleWhenPinned: {
            type: 'boolean'
        }
    },
    required: [
        'pageId'
    ]
};
export default class _class extends Endpoint {
    driveFilesRepository;
    pageService;
    constructor(driveFilesRepository, pageService){
        super(meta, paramDef, async (ps, me)=>{
            try {
                let eyeCatchingImage = ps.eyeCatchingImageId;
                if (eyeCatchingImage != null) {
                    eyeCatchingImage = await this.driveFilesRepository.findOneBy({
                        id: eyeCatchingImage,
                        userId: me.id
                    });
                    if (eyeCatchingImage == null) {
                        throw new ApiError(meta.errors.noSuchFile);
                    }
                }
                await this.pageService.update(me, ps.pageId, {
                    ...ps,
                    eyeCatchingImage
                });
            } catch (err) {
                if (err instanceof IdentifiableError) {
                    if (err.id === '66aefd3c-fdb2-4a71-85ae-cc18bea85d3f') throw new ApiError(meta.errors.noSuchPage);
                    if (err.id === 'd0017699-8256-46f1-aed4-bc03bed73616') throw new ApiError(meta.errors.accessDenied);
                    if (err.id === 'd05bfe24-24b6-4ea2-a3ec-87cc9bf4daa4') throw new ApiError(meta.errors.nameAlreadyExists);
                }
                throw err;
            }
        }), this.driveFilesRepository = driveFilesRepository, this.pageService = pageService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.driveFilesRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof DriveFilesRepository === "undefined" ? Object : DriveFilesRepository,
        typeof PageService === "undefined" ? Object : PageService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9wYWdlcy91cGRhdGUudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCBtcyBmcm9tICdtcyc7XG5pbXBvcnQgeyBJbmplY3QsIEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgdHlwZSB7IERyaXZlRmlsZXNSZXBvc2l0b3J5LCBNaURyaXZlRmlsZSB9IGZyb20gJ0AvbW9kZWxzL18uanMnO1xuaW1wb3J0IHsgRW5kcG9pbnQgfSBmcm9tICdAL3NlcnZlci9hcGkvZW5kcG9pbnQtYmFzZS5qcyc7XG5pbXBvcnQgeyBESSB9IGZyb20gJ0AvZGktc3ltYm9scy5qcyc7XG5pbXBvcnQgeyBBcGlFcnJvciB9IGZyb20gJy4uLy4uL2Vycm9yLmpzJztcbmltcG9ydCB7IHBhZ2VOYW1lU2NoZW1hIH0gZnJvbSAnQC9tb2RlbHMvUGFnZS5qcyc7XG5pbXBvcnQgeyBJZGVudGlmaWFibGVFcnJvciB9IGZyb20gJ0AvbWlzYy9pZGVudGlmaWFibGUtZXJyb3IuanMnO1xuaW1wb3J0IHsgUGFnZVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvUGFnZVNlcnZpY2UuanMnO1xuXG5leHBvcnQgY29uc3QgbWV0YSA9IHtcblx0dGFnczogWydwYWdlcyddLFxuXG5cdHJlcXVpcmVDcmVkZW50aWFsOiB0cnVlLFxuXG5cdHByb2hpYml0TW92ZWQ6IHRydWUsXG5cblx0a2luZDogJ3dyaXRlOnBhZ2VzJyxcblxuXHRsaW1pdDoge1xuXHRcdGR1cmF0aW9uOiBtcygnMWhvdXInKSxcblx0XHRtYXg6IDMwMCxcblx0fSxcblxuXHRlcnJvcnM6IHtcblx0XHRub1N1Y2hQYWdlOiB7XG5cdFx0XHRtZXNzYWdlOiAnTm8gc3VjaCBwYWdlLicsXG5cdFx0XHRjb2RlOiAnTk9fU1VDSF9QQUdFJyxcblx0XHRcdGlkOiAnMjExNDliOWUtMzYxNi00Nzc4LTk1OTItYzRjZTg5ZjVhODY0Jyxcblx0XHR9LFxuXHRcdGFjY2Vzc0RlbmllZDoge1xuXHRcdFx0bWVzc2FnZTogJ0FjY2VzcyBkZW5pZWQuJyxcblx0XHRcdGNvZGU6ICdBQ0NFU1NfREVOSUVEJyxcblx0XHRcdGlkOiAnM2MxNWNkNTItM2I0Yi00Mjc0LTk2N2QtNjQ1NmZjNGY3OTJiJyxcblx0XHR9LFxuXHRcdG5vU3VjaEZpbGU6IHtcblx0XHRcdG1lc3NhZ2U6ICdObyBzdWNoIGZpbGUuJyxcblx0XHRcdGNvZGU6ICdOT19TVUNIX0ZJTEUnLFxuXHRcdFx0aWQ6ICdjZmMyM2M3Yy0zODg3LTQ5MGUtYWYzMC0wZWQ1NzY3MDNjODInLFxuXHRcdH0sXG5cdFx0bmFtZUFscmVhZHlFeGlzdHM6IHtcblx0XHRcdG1lc3NhZ2U6ICdTcGVjaWZpZWQgbmFtZSBhbHJlYWR5IGV4aXN0cy4nLFxuXHRcdFx0Y29kZTogJ05BTUVfQUxSRUFEWV9FWElTVFMnLFxuXHRcdFx0aWQ6ICcyMjk4YTM5Mi1kNGExLTQ0YzUtOWViYi1hYzFhZWFhNWE5YWInLFxuXHRcdH0sXG5cdH0sXG59IGFzIGNvbnN0O1xuXG5leHBvcnQgY29uc3QgcGFyYW1EZWYgPSB7XG5cdHR5cGU6ICdvYmplY3QnLFxuXHRwcm9wZXJ0aWVzOiB7XG5cdFx0cGFnZUlkOiB7IHR5cGU6ICdzdHJpbmcnLCBmb3JtYXQ6ICdtaXNza2V5OmlkJyB9LFxuXHRcdHRpdGxlOiB7IHR5cGU6ICdzdHJpbmcnIH0sXG5cdFx0bmFtZTogeyAuLi5wYWdlTmFtZVNjaGVtYSwgbWluTGVuZ3RoOiAxIH0sXG5cdFx0c3VtbWFyeTogeyB0eXBlOiAnc3RyaW5nJywgbnVsbGFibGU6IHRydWUgfSxcblx0XHRjb250ZW50OiB7IHR5cGU6ICdhcnJheScsIGl0ZW1zOiB7XG5cdFx0XHR0eXBlOiAnb2JqZWN0JywgYWRkaXRpb25hbFByb3BlcnRpZXM6IHRydWUsXG5cdFx0fSB9LFxuXHRcdHZhcmlhYmxlczogeyB0eXBlOiAnYXJyYXknLCBpdGVtczoge1xuXHRcdFx0dHlwZTogJ29iamVjdCcsIGFkZGl0aW9uYWxQcm9wZXJ0aWVzOiB0cnVlLFxuXHRcdH0gfSxcblx0XHRzY3JpcHQ6IHsgdHlwZTogJ3N0cmluZycgfSxcblx0XHRleWVDYXRjaGluZ0ltYWdlSWQ6IHsgdHlwZTogJ3N0cmluZycsIGZvcm1hdDogJ21pc3NrZXk6aWQnLCBudWxsYWJsZTogdHJ1ZSB9LFxuXHRcdGZvbnQ6IHsgdHlwZTogJ3N0cmluZycsIGVudW06IFsnc2VyaWYnLCAnc2Fucy1zZXJpZiddIH0sXG5cdFx0YWxpZ25DZW50ZXI6IHsgdHlwZTogJ2Jvb2xlYW4nIH0sXG5cdFx0aGlkZVRpdGxlV2hlblBpbm5lZDogeyB0eXBlOiAnYm9vbGVhbicgfSxcblx0fSxcblx0cmVxdWlyZWQ6IFsncGFnZUlkJ10sXG59IGFzIGNvbnN0O1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgZGVmYXVsdCBjbGFzcyBleHRlbmRzIEVuZHBvaW50PHR5cGVvZiBtZXRhLCB0eXBlb2YgcGFyYW1EZWY+IHsgLy8gZXNsaW50LWRpc2FibGUtbGluZSBpbXBvcnQvbm8tZGVmYXVsdC1leHBvcnRcblx0Y29uc3RydWN0b3IoXG5cdFx0QEluamVjdChESS5kcml2ZUZpbGVzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIGRyaXZlRmlsZXNSZXBvc2l0b3J5OiBEcml2ZUZpbGVzUmVwb3NpdG9yeSxcblxuXHRcdHByaXZhdGUgcGFnZVNlcnZpY2U6IFBhZ2VTZXJ2aWNlLFxuXHQpIHtcblx0XHRzdXBlcihtZXRhLCBwYXJhbURlZiwgYXN5bmMgKHBzLCBtZSkgPT4ge1xuXHRcdFx0dHJ5IHtcblx0XHRcdFx0bGV0IGV5ZUNhdGNoaW5nSW1hZ2U6IE1pRHJpdmVGaWxlIHwgbnVsbCB8IHVuZGVmaW5lZCB8IHN0cmluZyA9IHBzLmV5ZUNhdGNoaW5nSW1hZ2VJZDtcblx0XHRcdFx0aWYgKGV5ZUNhdGNoaW5nSW1hZ2UgIT0gbnVsbCkge1xuXHRcdFx0XHRcdGV5ZUNhdGNoaW5nSW1hZ2UgPSBhd2FpdCB0aGlzLmRyaXZlRmlsZXNSZXBvc2l0b3J5LmZpbmRPbmVCeSh7XG5cdFx0XHRcdFx0XHRpZDogZXllQ2F0Y2hpbmdJbWFnZSxcblx0XHRcdFx0XHRcdHVzZXJJZDogbWUuaWQsXG5cdFx0XHRcdFx0fSk7XG5cblx0XHRcdFx0XHRpZiAoZXllQ2F0Y2hpbmdJbWFnZSA9PSBudWxsKSB7XG5cdFx0XHRcdFx0XHR0aHJvdyBuZXcgQXBpRXJyb3IobWV0YS5lcnJvcnMubm9TdWNoRmlsZSk7XG5cdFx0XHRcdFx0fVxuXHRcdFx0XHR9XG5cblx0XHRcdFx0YXdhaXQgdGhpcy5wYWdlU2VydmljZS51cGRhdGUobWUsIHBzLnBhZ2VJZCwge1xuXHRcdFx0XHRcdC4uLnBzLFxuXHRcdFx0XHRcdGV5ZUNhdGNoaW5nSW1hZ2UsXG5cdFx0XHRcdH0pO1xuXHRcdFx0fSBjYXRjaCAoZXJyKSB7XG5cdFx0XHRcdGlmIChlcnIgaW5zdGFuY2VvZiBJZGVudGlmaWFibGVFcnJvcikge1xuXHRcdFx0XHRcdGlmIChlcnIuaWQgPT09ICc2NmFlZmQzYy1mZGIyLTRhNzEtODVhZS1jYzE4YmVhODVkM2YnKSB0aHJvdyBuZXcgQXBpRXJyb3IobWV0YS5lcnJvcnMubm9TdWNoUGFnZSk7XG5cdFx0XHRcdFx0aWYgKGVyci5pZCA9PT0gJ2QwMDE3Njk5LTgyNTYtNDZmMS1hZWQ0LWJjMDNiZWQ3MzYxNicpIHRocm93IG5ldyBBcGlFcnJvcihtZXRhLmVycm9ycy5hY2Nlc3NEZW5pZWQpO1xuXHRcdFx0XHRcdGlmIChlcnIuaWQgPT09ICdkMDViZmUyNC0yNGI2LTRlYTItYTNlYy04N2NjOWJmNGRhYTQnKSB0aHJvdyBuZXcgQXBpRXJyb3IobWV0YS5lcnJvcnMubmFtZUFscmVhZHlFeGlzdHMpO1xuXHRcdFx0XHR9XG5cdFx0XHRcdHRocm93IGVycjtcblx0XHRcdH1cblx0XHR9KTtcblx0fVxufVxuIl0sIm5hbWVzIjpbIm1zIiwiSW5qZWN0IiwiSW5qZWN0YWJsZSIsIkVuZHBvaW50IiwiREkiLCJBcGlFcnJvciIsInBhZ2VOYW1lU2NoZW1hIiwiSWRlbnRpZmlhYmxlRXJyb3IiLCJQYWdlU2VydmljZSIsIm1ldGEiLCJ0YWdzIiwicmVxdWlyZUNyZWRlbnRpYWwiLCJwcm9oaWJpdE1vdmVkIiwia2luZCIsImxpbWl0IiwiZHVyYXRpb24iLCJtYXgiLCJlcnJvcnMiLCJub1N1Y2hQYWdlIiwibWVzc2FnZSIsImNvZGUiLCJpZCIsImFjY2Vzc0RlbmllZCIsIm5vU3VjaEZpbGUiLCJuYW1lQWxyZWFkeUV4aXN0cyIsInBhcmFtRGVmIiwidHlwZSIsInByb3BlcnRpZXMiLCJwYWdlSWQiLCJmb3JtYXQiLCJ0aXRsZSIsIm5hbWUiLCJtaW5MZW5ndGgiLCJzdW1tYXJ5IiwibnVsbGFibGUiLCJjb250ZW50IiwiaXRlbXMiLCJhZGRpdGlvbmFsUHJvcGVydGllcyIsInZhcmlhYmxlcyIsInNjcmlwdCIsImV5ZUNhdGNoaW5nSW1hZ2VJZCIsImZvbnQiLCJlbnVtIiwiYWxpZ25DZW50ZXIiLCJoaWRlVGl0bGVXaGVuUGlubmVkIiwicmVxdWlyZWQiLCJkcml2ZUZpbGVzUmVwb3NpdG9yeSIsInBhZ2VTZXJ2aWNlIiwicHMiLCJtZSIsImV5ZUNhdGNoaW5nSW1hZ2UiLCJmaW5kT25lQnkiLCJ1c2VySWQiLCJ1cGRhdGUiLCJlcnIiXSwibWFwcGluZ3MiOiI7Ozs7Ozs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsT0FBT0EsUUFBUSxLQUFLO0FBQ3BCLFNBQVNDLE1BQU0sRUFBRUMsVUFBVSxRQUFRLGlCQUFpQjtBQUVwRCxTQUFTQyxRQUFRLFFBQVEseUJBQWdDO0FBQ3pELFNBQVNDLEVBQUUsUUFBUSw0QkFBa0I7QUFDckMsU0FBU0MsUUFBUSxRQUFRLGlCQUFpQjtBQUMxQyxTQUFTQyxjQUFjLFFBQVEsNkJBQW1CO0FBQ2xELFNBQVNDLGlCQUFpQixRQUFRLHlDQUErQjtBQUNqRSxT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