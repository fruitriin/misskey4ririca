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
import { DriveFileEntityService } from "../../../../../core/entities/DriveFileEntityService.js";
import { DI } from "../../../../../di-symbols.js";
import { RoleService } from "../../../../../core/RoleService.js";
import { ApiError } from "../../../error.js";
export const meta = {
    tags: [
        'drive'
    ],
    requireCredential: true,
    kind: 'read:drive',
    description: 'Show the properties of a drive file.',
    res: {
        type: 'object',
        optional: false,
        nullable: false,
        ref: 'DriveFile'
    },
    errors: {
        noSuchFile: {
            message: 'No such file.',
            code: 'NO_SUCH_FILE',
            id: '067bc436-2718-4795-b0fb-ecbe43949e31'
        },
        accessDenied: {
            message: 'Access denied.',
            code: 'ACCESS_DENIED',
            id: '25b73c73-68b1-41d0-bad1-381cfdf6579f'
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
    driveFileEntityService;
    roleService;
    constructor(driveFilesRepository, driveFileEntityService, roleService){
        super(meta, paramDef, async (ps, me)=>{
            const file = await this.driveFilesRepository.findOneBy('fileId' in ps ? {
                id: ps.fileId
            } : [
                {
                    url: ps.url
                },
                {
                    webpublicUrl: ps.url
                },
                {
                    thumbnailUrl: ps.url
                }
            ]);
            if (file == null) {
                throw new ApiError(meta.errors.noSuchFile);
            }
            if (!await this.roleService.isModerator(me) && file.userId !== me.id) {
                throw new ApiError(meta.errors.accessDenied);
            }
            return await this.driveFileEntityService.pack(file, {
                detail: true,
                withUser: true,
                self: true
            });
        }), this.driveFilesRepository = driveFilesRepository, this.driveFileEntityService = driveFileEntityService, this.roleService = roleService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.driveFilesRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof DriveFilesRepository === "undefined" ? Object : DriveFilesRepository,
        typeof DriveFileEntityService === "undefined" ? Object : DriveFileEntityService,
        typeof RoleService === "undefined" ? Object : RoleService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9kcml2ZS9maWxlcy9zaG93LnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBJbmplY3QsIEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgdHlwZSB7IE1pRHJpdmVGaWxlIH0gZnJvbSAnQC9tb2RlbHMvRHJpdmVGaWxlLmpzJztcbmltcG9ydCB0eXBlIHsgRHJpdmVGaWxlc1JlcG9zaXRvcnkgfSBmcm9tICdAL21vZGVscy9fLmpzJztcbmltcG9ydCB7IEVuZHBvaW50IH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL2VuZHBvaW50LWJhc2UuanMnO1xuaW1wb3J0IHsgRHJpdmVGaWxlRW50aXR5U2VydmljZSB9IGZyb20gJ0AvY29yZS9lbnRpdGllcy9Ecml2ZUZpbGVFbnRpdHlTZXJ2aWNlLmpzJztcbmltcG9ydCB7IERJIH0gZnJvbSAnQC9kaS1zeW1ib2xzLmpzJztcbmltcG9ydCB7IFJvbGVTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL1JvbGVTZXJ2aWNlLmpzJztcbmltcG9ydCB7IEFwaUVycm9yIH0gZnJvbSAnLi4vLi4vLi4vZXJyb3IuanMnO1xuXG5leHBvcnQgY29uc3QgbWV0YSA9IHtcblx0dGFnczogWydkcml2ZSddLFxuXG5cdHJlcXVpcmVDcmVkZW50aWFsOiB0cnVlLFxuXG5cdGtpbmQ6ICdyZWFkOmRyaXZlJyxcblxuXHRkZXNjcmlwdGlvbjogJ1Nob3cgdGhlIHByb3BlcnRpZXMgb2YgYSBkcml2ZSBmaWxlLicsXG5cblx0cmVzOiB7XG5cdFx0dHlwZTogJ29iamVjdCcsXG5cdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0cmVmOiAnRHJpdmVGaWxlJyxcblx0fSxcblxuXHRlcnJvcnM6IHtcblx0XHRub1N1Y2hGaWxlOiB7XG5cdFx0XHRtZXNzYWdlOiAnTm8gc3VjaCBmaWxlLicsXG5cdFx0XHRjb2RlOiAnTk9fU1VDSF9GSUxFJyxcblx0XHRcdGlkOiAnMDY3YmM0MzYtMjcxOC00Nzk1LWIwZmItZWNiZTQzOTQ5ZTMxJyxcblx0XHR9LFxuXG5cdFx0YWNjZXNzRGVuaWVkOiB7XG5cdFx0XHRtZXNzYWdlOiAnQWNjZXNzIGRlbmllZC4nLFxuXHRcdFx0Y29kZTogJ0FDQ0VTU19ERU5JRUQnLFxuXHRcdFx0aWQ6ICcyNWI3M2M3My02OGIxLTQxZDAtYmFkMS0zODFjZmRmNjU3OWYnLFxuXHRcdH0sXG5cdH0sXG59IGFzIGNvbnN0O1xuXG5leHBvcnQgY29uc3QgcGFyYW1EZWYgPSB7XG5cdGFueU9mOiBbXG5cdFx0e1xuXHRcdFx0dHlwZTogJ29iamVjdCcsXG5cdFx0XHRwcm9wZXJ0aWVzOiB7XG5cdFx0XHRcdGZpbGVJZDogeyB0eXBlOiAnc3RyaW5nJywgZm9ybWF0OiAnbWlzc2tleTppZCcgfSxcblx0XHRcdH0sXG5cdFx0XHRyZXF1aXJlZDogWydmaWxlSWQnXSxcblx0XHR9LFxuXHRcdHtcblx0XHRcdHR5cGU6ICdvYmplY3QnLFxuXHRcdFx0cHJvcGVydGllczoge1xuXHRcdFx0XHR1cmw6IHsgdHlwZTogJ3N0cmluZycgfSxcblx0XHRcdH0sXG5cdFx0XHRyZXF1aXJlZDogWyd1cmwnXSxcblx0XHR9LFxuXHRdLFxufSBhcyBjb25zdDtcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGRlZmF1bHQgY2xhc3MgZXh0ZW5kcyBFbmRwb2ludDx0eXBlb2YgbWV0YSwgdHlwZW9mIHBhcmFtRGVmPiB7IC8vIGVzbGludC1kaXNhYmxlLWxpbmUgaW1wb3J0L25vLWRlZmF1bHQtZXhwb3J0XG5cdGNvbnN0cnVjdG9yKFxuXHRcdEBJbmplY3QoREkuZHJpdmVGaWxlc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSBkcml2ZUZpbGVzUmVwb3NpdG9yeTogRHJpdmVGaWxlc1JlcG9zaXRvcnksXG5cblx0XHRwcml2YXRlIGRyaXZlRmlsZUVudGl0eVNlcnZpY2U6IERyaXZlRmlsZUVudGl0eVNlcnZpY2UsXG5cdFx0cHJpdmF0ZSByb2xlU2VydmljZTogUm9sZVNlcnZpY2UsXG5cdCkge1xuXHRcdHN1cGVyKG1ldGEsIHBhcmFtRGVmLCBhc3luYyAocHMsIG1lKSA9PiB7XG5cdFx0XHRjb25zdCBmaWxlID0gYXdhaXQgdGhpcy5kcml2ZUZpbGVzUmVwb3NpdG9yeS5maW5kT25lQnkoXG5cdFx0XHRcdCdmaWxlSWQnIGluIHBzXG5cdFx0XHRcdFx0PyB7IGlkOiBwcy5maWxlSWQgfVxuXHRcdFx0XHRcdDogW3sgdXJsOiBwcy51cmwgfSwgeyB3ZWJwdWJsaWNVcmw6IHBzLnVybCB9LCB7IHRodW1ibmFpbFVybDogcHMudXJsIH1dLFxuXHRcdFx0KTtcblxuXHRcdFx0aWYgKGZpbGUgPT0gbnVsbCkge1xuXHRcdFx0XHR0aHJvdyBuZXcgQXBpRXJyb3IobWV0YS5lcnJvcnMubm9TdWNoRmlsZSk7XG5cdFx0XHR9XG5cblx0XHRcdGlmICghYXdhaXQgdGhpcy5yb2xlU2VydmljZS5pc01vZGVyYXRvcihtZSkgJiYgKGZpbGUudXNlcklkICE9PSBtZS5pZCkpIHtcblx0XHRcdFx0dGhyb3cgbmV3IEFwaUVycm9yKG1ldGEuZXJyb3JzLmFjY2Vzc0RlbmllZCk7XG5cdFx0XHR9XG5cblx0XHRcdHJldHVybiBhd2FpdCB0aGlzLmRyaXZlRmlsZUVudGl0eVNlcnZpY2UucGFjayhmaWxlLCB7XG5cdFx0XHRcdGRldGFpbDogdHJ1ZSxcblx0XHRcdFx0d2l0aFVzZXI6IHRydWUsXG5cdFx0XHRcdHNlbGY6IHRydWUsXG5cdFx0XHR9KTtcblx0XHR9KTtcblx0fVxufVxuIl0sIm5hbWVzIjpbIkluamVjdCIsIkluamVjdGFibGUiLCJFbmRwb2ludCIsIkRyaXZlRmlsZUVudGl0eVNlcnZpY2UiLCJESSIsIlJvbGVTZXJ2aWNlIiwiQXBpRXJyb3IiLCJtZXRhIiwidGFncyIsInJlcXVpcmVDcmVkZW50aWFsIiwia2luZCIsImRlc2NyaXB0aW9uIiwicmVzIiwidHlwZSIsIm9wdGlvbmFsIiwibnVsbGFibGUiLCJyZWYiLCJlcnJvcnMiLCJub1N1Y2hGaWxlIiwibWVzc2FnZSIsImNvZGUiLCJpZCIsImFjY2Vzc0RlbmllZCIsInBhcmFtRGVmIiwiYW55T2YiLCJwcm9wZXJ0aWVzIiwiZmlsZUlkIiwiZm9ybWF0IiwicmVxdWlyZWQiLCJ1cmwiLCJkcml2ZUZpbGVzUmVwb3NpdG9yeSIsImRyaXZlRmlsZUVudGl0eVNlcnZpY2UiLCJyb2xlU2VydmljZSIsInBzIiwibWUiLCJmaWxlIiwiZmluZE9uZUJ5Iiwid2VicHVibGljVXJsIiwidGh1bWJuYWlsVXJsIiwiaXNNb2RlcmF0b3IiLCJ1c2VySWQiLCJwYWNrIiwiZGV0YWlsIiwid2l0aFVzZXIiLCJzZWxmIl0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLE1BQU0sRUFBRUMsVUFBVSxRQUFRLGlCQUFpQjtBQUdwRCxTQUFTQyxRQUFRLFFBQVEsNEJBQWdDO0FBQ3pELFNBQVNDLHNCQUFzQixRQUFRLHlEQUE0QztBQUNuRixTQUFTQyxFQUFFLFFBQVEsK0JBQWtCO0FBQ3JDLFNBQVNDLFdBQVcsUUFBUSxxQ0FBd0I7QUFDcEQsU0FBU0MsUUFBUSxRQUFRLG9CQUFvQjtBQUU3QyxPQUFPLE1BQU1DLE9BQU87SUFDbkJDLE1BQU07UUFBQztLQUFRO0lBRWZDLG1CQUFtQjtJQUVuQkMsTUFBTTtJQUVOQyxhQUFhO0lBRWJDLEtBQUs7UUFDSkMsTUFBTTtRQUNOQyxVQUFVO1FBQU9DLFVBQVU7UUFDM0JDLEtBQUs7SUFDTjtJQUVBQyxRQUFRO1FBQ1BDLFlBQVk7WUFDWEMsU0FBUztZQUNUQyxNQUFNO1lBQ05DLElBQUk7UUFDTDtRQUVBQyxjQUFjO1lBQ2JILFNBQVM7WUFDVEMsTUFBTTtZQUNOQyxJQUFJO1FBQ0w7SUFDRDtBQUNELEVBQVc7QUFFWCxPQUFPLE1BQU1FLFdBQVc7SUFDdkJDLE9BQU87UUFDTjtZQUNDWCxNQUFNO1lBQ05ZLFlBQVk7Z0JBQ1hDLFFBQVE7b0JBQUViLE1BQU07b0JBQVVjLFFBQVE7Z0JBQWE7WUFDaEQ7WUFDQUMsVUFBVTtnQkFBQzthQUFTO1FBQ3JCO1FBQ0E7WUFDQ2YsTUFBTTtZQUNOWSxZQUFZO2dCQUNYSSxLQUFLO29CQUFFaEIsTUFBTTtnQkFBUztZQUN2QjtZQUNBZSxVQUFVO2dCQUFDO2FBQU07UUFDbEI7S0FDQTtBQUNGLEVBQVc7QUFHWCxlQUFlLHFCQUFjMUI7Ozs7SUFDNUIsWUFDQyxBQUNRNEIsb0JBQTBDLEVBRWxELEFBQVFDLHNCQUE4QyxFQUN0RCxBQUFRQyxXQUF3QixDQUMvQjtRQUNELEtBQUssQ0FBQ3pCLE1BQU1nQixVQUFVLE9BQU9VLElBQUlDO1lBQ2hDLE1BQU1DLE9BQU8sTUFBTSxJQUFJLENBQUNMLG9CQUFvQixDQUFDTSxTQUFTLENBQ3JELFlBQVlILEtBQ1Q7Z0JBQUVaLElBQUlZLEdBQUdQLE1BQU07WUFBQyxJQUNoQjtnQkFBQztvQkFBRUcsS0FBS0ksR0FBR0osR0FBRztnQkFBQztnQkFBRztvQkFBRVEsY0FBY0osR0FBR0osR0FBRztnQkFBQztnQkFBRztvQkFBRVMsY0FBY0wsR0FBR0osR0FBRztnQkFBQzthQUFFO1lBR3pFLElBQUlNLFFBQVEsTUFBTTtnQkFDakIsTUFBTSxJQUFJN0IsU0FBU0MsS0FBS1UsTUFBTSxDQUFDQyxVQUFVO1lBQzFDO1lBRUEsSUFBSSxDQUFDLE1BQU0sSUFBSSxDQUFDYyxXQUFXLENBQUNPLFdBQVcsQ0FBQ0wsT0FBUUMsS0FBS0ssTUFBTSxLQUFLTixHQUFHYixFQUFFLEVBQUc7Z0JBQ3ZFLE1BQU0sSUFBSWYsU0FBU0MsS0FBS1UsTUFBTSxDQUFDSyxZQUFZO1lBQzVDO1lBRUEsT0FBTyxNQUFNLElBQUksQ0FBQ1Msc0JBQXNCLENBQUNVLElBQUksQ0FBQ04sTUFBTTtnQkFDbkRPLFFBQVE7Z0JBQ1JDLFVBQVU7Z0JBQ1ZDLE1BQU07WUFDUDtRQUNELFNBekJRZCx1QkFBQUEsMkJBRUFDLHlCQUFBQSw2QkFDQUMsY0FBQUE7SUF1QlQ7QUFDRDs7OzJCQTVCYUYifQ==