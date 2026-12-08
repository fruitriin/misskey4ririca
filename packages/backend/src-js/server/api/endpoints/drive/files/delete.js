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
import { DriveService } from "../../../../../core/DriveService.js";
import { GlobalEventService } from "../../../../../core/GlobalEventService.js";
import { DI } from "../../../../../di-symbols.js";
import { RoleService } from "../../../../../core/RoleService.js";
import { ApiError } from "../../../error.js";
export const meta = {
    tags: [
        'drive'
    ],
    requireCredential: true,
    kind: 'write:drive',
    description: 'Delete an existing drive file.',
    errors: {
        noSuchFile: {
            message: 'No such file.',
            code: 'NO_SUCH_FILE',
            id: '908939ec-e52b-4458-b395-1025195cea58'
        },
        accessDenied: {
            message: 'Access denied.',
            code: 'ACCESS_DENIED',
            id: '5eb8d909-2540-4970-90b8-dd6f86088121'
        }
    }
};
export const paramDef = {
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
};
export default class _class extends Endpoint {
    driveFilesRepository;
    driveService;
    roleService;
    globalEventService;
    constructor(driveFilesRepository, driveService, roleService, globalEventService){
        super(meta, paramDef, async (ps, me)=>{
            const file = await this.driveFilesRepository.findOneBy({
                id: ps.fileId
            });
            if (file == null) {
                throw new ApiError(meta.errors.noSuchFile);
            }
            if (!await this.roleService.isModerator(me) && file.userId !== me.id) {
                throw new ApiError(meta.errors.accessDenied);
            }
            await this.driveService.deleteFile(file, false, me);
        }), this.driveFilesRepository = driveFilesRepository, this.driveService = driveService, this.roleService = roleService, this.globalEventService = globalEventService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.driveFilesRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof DriveFilesRepository === "undefined" ? Object : DriveFilesRepository,
        typeof DriveService === "undefined" ? Object : DriveService,
        typeof RoleService === "undefined" ? Object : RoleService,
        typeof GlobalEventService === "undefined" ? Object : GlobalEventService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9kcml2ZS9maWxlcy9kZWxldGUudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEluamVjdCwgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB7IEVuZHBvaW50IH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL2VuZHBvaW50LWJhc2UuanMnO1xuaW1wb3J0IHR5cGUgeyBEcml2ZUZpbGVzUmVwb3NpdG9yeSB9IGZyb20gJ0AvbW9kZWxzL18uanMnO1xuaW1wb3J0IHsgRHJpdmVTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL0RyaXZlU2VydmljZS5qcyc7XG5pbXBvcnQgeyBHbG9iYWxFdmVudFNlcnZpY2UgfSBmcm9tICdAL2NvcmUvR2xvYmFsRXZlbnRTZXJ2aWNlLmpzJztcbmltcG9ydCB7IERJIH0gZnJvbSAnQC9kaS1zeW1ib2xzLmpzJztcbmltcG9ydCB7IFJvbGVTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL1JvbGVTZXJ2aWNlLmpzJztcbmltcG9ydCB7IEFwaUVycm9yIH0gZnJvbSAnLi4vLi4vLi4vZXJyb3IuanMnO1xuXG5leHBvcnQgY29uc3QgbWV0YSA9IHtcblx0dGFnczogWydkcml2ZSddLFxuXG5cdHJlcXVpcmVDcmVkZW50aWFsOiB0cnVlLFxuXG5cdGtpbmQ6ICd3cml0ZTpkcml2ZScsXG5cblx0ZGVzY3JpcHRpb246ICdEZWxldGUgYW4gZXhpc3RpbmcgZHJpdmUgZmlsZS4nLFxuXG5cdGVycm9yczoge1xuXHRcdG5vU3VjaEZpbGU6IHtcblx0XHRcdG1lc3NhZ2U6ICdObyBzdWNoIGZpbGUuJyxcblx0XHRcdGNvZGU6ICdOT19TVUNIX0ZJTEUnLFxuXHRcdFx0aWQ6ICc5MDg5MzllYy1lNTJiLTQ0NTgtYjM5NS0xMDI1MTk1Y2VhNTgnLFxuXHRcdH0sXG5cblx0XHRhY2Nlc3NEZW5pZWQ6IHtcblx0XHRcdG1lc3NhZ2U6ICdBY2Nlc3MgZGVuaWVkLicsXG5cdFx0XHRjb2RlOiAnQUNDRVNTX0RFTklFRCcsXG5cdFx0XHRpZDogJzVlYjhkOTA5LTI1NDAtNDk3MC05MGI4LWRkNmY4NjA4ODEyMScsXG5cdFx0fSxcblx0fSxcbn0gYXMgY29uc3Q7XG5cbmV4cG9ydCBjb25zdCBwYXJhbURlZiA9IHtcblx0dHlwZTogJ29iamVjdCcsXG5cdHByb3BlcnRpZXM6IHtcblx0XHRmaWxlSWQ6IHsgdHlwZTogJ3N0cmluZycsIGZvcm1hdDogJ21pc3NrZXk6aWQnIH0sXG5cdH0sXG5cdHJlcXVpcmVkOiBbJ2ZpbGVJZCddLFxufSBhcyBjb25zdDtcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGRlZmF1bHQgY2xhc3MgZXh0ZW5kcyBFbmRwb2ludDx0eXBlb2YgbWV0YSwgdHlwZW9mIHBhcmFtRGVmPiB7IC8vIGVzbGludC1kaXNhYmxlLWxpbmUgaW1wb3J0L25vLWRlZmF1bHQtZXhwb3J0XG5cdGNvbnN0cnVjdG9yKFxuXHRcdEBJbmplY3QoREkuZHJpdmVGaWxlc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSBkcml2ZUZpbGVzUmVwb3NpdG9yeTogRHJpdmVGaWxlc1JlcG9zaXRvcnksXG5cblx0XHRwcml2YXRlIGRyaXZlU2VydmljZTogRHJpdmVTZXJ2aWNlLFxuXHRcdHByaXZhdGUgcm9sZVNlcnZpY2U6IFJvbGVTZXJ2aWNlLFxuXHRcdHByaXZhdGUgZ2xvYmFsRXZlbnRTZXJ2aWNlOiBHbG9iYWxFdmVudFNlcnZpY2UsXG5cdCkge1xuXHRcdHN1cGVyKG1ldGEsIHBhcmFtRGVmLCBhc3luYyAocHMsIG1lKSA9PiB7XG5cdFx0XHRjb25zdCBmaWxlID0gYXdhaXQgdGhpcy5kcml2ZUZpbGVzUmVwb3NpdG9yeS5maW5kT25lQnkoeyBpZDogcHMuZmlsZUlkIH0pO1xuXG5cdFx0XHRpZiAoZmlsZSA9PSBudWxsKSB7XG5cdFx0XHRcdHRocm93IG5ldyBBcGlFcnJvcihtZXRhLmVycm9ycy5ub1N1Y2hGaWxlKTtcblx0XHRcdH1cblxuXHRcdFx0aWYgKCFhd2FpdCB0aGlzLnJvbGVTZXJ2aWNlLmlzTW9kZXJhdG9yKG1lKSAmJiAoZmlsZS51c2VySWQgIT09IG1lLmlkKSkge1xuXHRcdFx0XHR0aHJvdyBuZXcgQXBpRXJyb3IobWV0YS5lcnJvcnMuYWNjZXNzRGVuaWVkKTtcblx0XHRcdH1cblxuXHRcdFx0YXdhaXQgdGhpcy5kcml2ZVNlcnZpY2UuZGVsZXRlRmlsZShmaWxlLCBmYWxzZSwgbWUpO1xuXHRcdH0pO1xuXHR9XG59XG4iXSwibmFtZXMiOlsiSW5qZWN0IiwiSW5qZWN0YWJsZSIsIkVuZHBvaW50IiwiRHJpdmVTZXJ2aWNlIiwiR2xvYmFsRXZlbnRTZXJ2aWNlIiwiREkiLCJSb2xlU2VydmljZSIsIkFwaUVycm9yIiwibWV0YSIsInRhZ3MiLCJyZXF1aXJlQ3JlZGVudGlhbCIsImtpbmQiLCJkZXNjcmlwdGlvbiIsImVycm9ycyIsIm5vU3VjaEZpbGUiLCJtZXNzYWdlIiwiY29kZSIsImlkIiwiYWNjZXNzRGVuaWVkIiwicGFyYW1EZWYiLCJ0eXBlIiwicHJvcGVydGllcyIsImZpbGVJZCIsImZvcm1hdCIsInJlcXVpcmVkIiwiZHJpdmVGaWxlc1JlcG9zaXRvcnkiLCJkcml2ZVNlcnZpY2UiLCJyb2xlU2VydmljZSIsImdsb2JhbEV2ZW50U2VydmljZSIsInBzIiwibWUiLCJmaWxlIiwiZmluZE9uZUJ5IiwiaXNNb2RlcmF0b3IiLCJ1c2VySWQiLCJkZWxldGVGaWxlIl0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLE1BQU0sRUFBRUMsVUFBVSxRQUFRLGlCQUFpQjtBQUNwRCxTQUFTQyxRQUFRLFFBQVEsNEJBQWdDO0FBRXpELFNBQVNDLFlBQVksUUFBUSxzQ0FBeUI7QUFDdEQsU0FBU0Msa0JBQWtCLFFBQVEsNENBQStCO0FBQ2xFLFNBQVNDLEVBQUUsUUFBUSwrQkFBa0I7QUFDckMsU0FBU0MsV0FBVyxRQUFRLHFDQUF3QjtBQUNwRCxTQUFTQyxRQUFRLFFBQVEsb0JBQW9CO0FBRTdDLE9BQU8sTUFBTUMsT0FBTztJQUNuQkMsTUFBTTtRQUFDO0tBQVE7SUFFZkMsbUJBQW1CO0lBRW5CQyxNQUFNO0lBRU5DLGFBQWE7SUFFYkMsUUFBUTtRQUNQQyxZQUFZO1lBQ1hDLFNBQVM7WUFDVEMsTUFBTTtZQUNOQyxJQUFJO1FBQ0w7UUFFQUMsY0FBYztZQUNiSCxTQUFTO1lBQ1RDLE1BQU07WUFDTkMsSUFBSTtRQUNMO0lBQ0Q7QUFDRCxFQUFXO0FBRVgsT0FBTyxNQUFNRSxXQUFXO0lBQ3ZCQyxNQUFNO0lBQ05DLFlBQVk7UUFDWEMsUUFBUTtZQUFFRixNQUFNO1lBQVVHLFFBQVE7UUFBYTtJQUNoRDtJQUNBQyxVQUFVO1FBQUM7S0FBUztBQUNyQixFQUFXO0FBR1gsZUFBZSxxQkFBY3RCOzs7OztJQUM1QixZQUNDLEFBQ1F1QixvQkFBMEMsRUFFbEQsQUFBUUMsWUFBMEIsRUFDbEMsQUFBUUMsV0FBd0IsRUFDaEMsQUFBUUMsa0JBQXNDLENBQzdDO1FBQ0QsS0FBSyxDQUFDcEIsTUFBTVcsVUFBVSxPQUFPVSxJQUFJQztZQUNoQyxNQUFNQyxPQUFPLE1BQU0sSUFBSSxDQUFDTixvQkFBb0IsQ0FBQ08sU0FBUyxDQUFDO2dCQUFFZixJQUFJWSxHQUFHUCxNQUFNO1lBQUM7WUFFdkUsSUFBSVMsUUFBUSxNQUFNO2dCQUNqQixNQUFNLElBQUl4QixTQUFTQyxLQUFLSyxNQUFNLENBQUNDLFVBQVU7WUFDMUM7WUFFQSxJQUFJLENBQUMsTUFBTSxJQUFJLENBQUNhLFdBQVcsQ0FBQ00sV0FBVyxDQUFDSCxPQUFRQyxLQUFLRyxNQUFNLEtBQUtKLEdBQUdiLEVBQUUsRUFBRztnQkFDdkUsTUFBTSxJQUFJVixTQUFTQyxLQUFLSyxNQUFNLENBQUNLLFlBQVk7WUFDNUM7WUFFQSxNQUFNLElBQUksQ0FBQ1EsWUFBWSxDQUFDUyxVQUFVLENBQUNKLE1BQU0sT0FBT0Q7UUFDakQsU0FsQlFMLHVCQUFBQSwyQkFFQUMsZUFBQUEsbUJBQ0FDLGNBQUFBLGtCQUNBQyxxQkFBQUE7SUFlVDtBQUNEOzs7MkJBckJhSCJ9