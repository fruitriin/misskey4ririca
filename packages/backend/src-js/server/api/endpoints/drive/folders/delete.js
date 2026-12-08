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
import { GlobalEventService } from "../../../../../core/GlobalEventService.js";
import { DI } from "../../../../../di-symbols.js";
import { ApiError } from "../../../error.js";
export const meta = {
    tags: [
        'drive'
    ],
    requireCredential: true,
    kind: 'write:drive',
    errors: {
        noSuchFolder: {
            message: 'No such folder.',
            code: 'NO_SUCH_FOLDER',
            id: '1069098f-c281-440f-b085-f9932edbe091'
        },
        hasChildFilesOrFolders: {
            message: 'This folder has child files or folders.',
            code: 'HAS_CHILD_FILES_OR_FOLDERS',
            id: 'b0fc8a17-963c-405d-bfbc-859a487295e1'
        }
    }
};
export const paramDef = {
    type: 'object',
    properties: {
        folderId: {
            type: 'string',
            format: 'misskey:id'
        }
    },
    required: [
        'folderId'
    ]
};
export default class _class extends Endpoint {
    driveFilesRepository;
    driveFoldersRepository;
    globalEventService;
    constructor(driveFilesRepository, driveFoldersRepository, globalEventService){
        super(meta, paramDef, async (ps, me)=>{
            // Get folder
            const folder = await this.driveFoldersRepository.findOneBy({
                id: ps.folderId,
                userId: me.id
            });
            if (folder == null) {
                throw new ApiError(meta.errors.noSuchFolder);
            }
            const [childFoldersCount, childFilesCount] = await Promise.all([
                this.driveFoldersRepository.countBy({
                    parentId: folder.id
                }),
                this.driveFilesRepository.countBy({
                    folderId: folder.id
                })
            ]);
            if (childFoldersCount !== 0 || childFilesCount !== 0) {
                throw new ApiError(meta.errors.hasChildFilesOrFolders);
            }
            await this.driveFoldersRepository.delete(folder.id);
            // Publish folderCreated event
            this.globalEventService.publishDriveStream(me.id, 'folderDeleted', folder.id);
        }), this.driveFilesRepository = driveFilesRepository, this.driveFoldersRepository = driveFoldersRepository, this.globalEventService = globalEventService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.driveFilesRepository)),
    _ts_param(1, Inject(DI.driveFoldersRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof DriveFilesRepository === "undefined" ? Object : DriveFilesRepository,
        typeof DriveFoldersRepository === "undefined" ? Object : DriveFoldersRepository,
        typeof GlobalEventService === "undefined" ? Object : GlobalEventService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9kcml2ZS9mb2xkZXJzL2RlbGV0ZS50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0LCBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHsgRW5kcG9pbnQgfSBmcm9tICdAL3NlcnZlci9hcGkvZW5kcG9pbnQtYmFzZS5qcyc7XG5pbXBvcnQgdHlwZSB7IERyaXZlRm9sZGVyc1JlcG9zaXRvcnksIERyaXZlRmlsZXNSZXBvc2l0b3J5IH0gZnJvbSAnQC9tb2RlbHMvXy5qcyc7XG5pbXBvcnQgeyBHbG9iYWxFdmVudFNlcnZpY2UgfSBmcm9tICdAL2NvcmUvR2xvYmFsRXZlbnRTZXJ2aWNlLmpzJztcbmltcG9ydCB7IERJIH0gZnJvbSAnQC9kaS1zeW1ib2xzLmpzJztcbmltcG9ydCB7IEFwaUVycm9yIH0gZnJvbSAnLi4vLi4vLi4vZXJyb3IuanMnO1xuXG5leHBvcnQgY29uc3QgbWV0YSA9IHtcblx0dGFnczogWydkcml2ZSddLFxuXG5cdHJlcXVpcmVDcmVkZW50aWFsOiB0cnVlLFxuXG5cdGtpbmQ6ICd3cml0ZTpkcml2ZScsXG5cblx0ZXJyb3JzOiB7XG5cdFx0bm9TdWNoRm9sZGVyOiB7XG5cdFx0XHRtZXNzYWdlOiAnTm8gc3VjaCBmb2xkZXIuJyxcblx0XHRcdGNvZGU6ICdOT19TVUNIX0ZPTERFUicsXG5cdFx0XHRpZDogJzEwNjkwOThmLWMyODEtNDQwZi1iMDg1LWY5OTMyZWRiZTA5MScsXG5cdFx0fSxcblxuXHRcdGhhc0NoaWxkRmlsZXNPckZvbGRlcnM6IHtcblx0XHRcdG1lc3NhZ2U6ICdUaGlzIGZvbGRlciBoYXMgY2hpbGQgZmlsZXMgb3IgZm9sZGVycy4nLFxuXHRcdFx0Y29kZTogJ0hBU19DSElMRF9GSUxFU19PUl9GT0xERVJTJyxcblx0XHRcdGlkOiAnYjBmYzhhMTctOTYzYy00MDVkLWJmYmMtODU5YTQ4NzI5NWUxJyxcblx0XHR9LFxuXHR9LFxufSBhcyBjb25zdDtcblxuZXhwb3J0IGNvbnN0IHBhcmFtRGVmID0ge1xuXHR0eXBlOiAnb2JqZWN0Jyxcblx0cHJvcGVydGllczoge1xuXHRcdGZvbGRlcklkOiB7IHR5cGU6ICdzdHJpbmcnLCBmb3JtYXQ6ICdtaXNza2V5OmlkJyB9LFxuXHR9LFxuXHRyZXF1aXJlZDogWydmb2xkZXJJZCddLFxufSBhcyBjb25zdDtcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGRlZmF1bHQgY2xhc3MgZXh0ZW5kcyBFbmRwb2ludDx0eXBlb2YgbWV0YSwgdHlwZW9mIHBhcmFtRGVmPiB7IC8vIGVzbGludC1kaXNhYmxlLWxpbmUgaW1wb3J0L25vLWRlZmF1bHQtZXhwb3J0XG5cdGNvbnN0cnVjdG9yKFxuXHRcdEBJbmplY3QoREkuZHJpdmVGaWxlc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSBkcml2ZUZpbGVzUmVwb3NpdG9yeTogRHJpdmVGaWxlc1JlcG9zaXRvcnksXG5cblx0XHRASW5qZWN0KERJLmRyaXZlRm9sZGVyc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSBkcml2ZUZvbGRlcnNSZXBvc2l0b3J5OiBEcml2ZUZvbGRlcnNSZXBvc2l0b3J5LFxuXG5cdFx0cHJpdmF0ZSBnbG9iYWxFdmVudFNlcnZpY2U6IEdsb2JhbEV2ZW50U2VydmljZSxcblx0KSB7XG5cdFx0c3VwZXIobWV0YSwgcGFyYW1EZWYsIGFzeW5jIChwcywgbWUpID0+IHtcblx0XHRcdC8vIEdldCBmb2xkZXJcblx0XHRcdGNvbnN0IGZvbGRlciA9IGF3YWl0IHRoaXMuZHJpdmVGb2xkZXJzUmVwb3NpdG9yeS5maW5kT25lQnkoe1xuXHRcdFx0XHRpZDogcHMuZm9sZGVySWQsXG5cdFx0XHRcdHVzZXJJZDogbWUuaWQsXG5cdFx0XHR9KTtcblxuXHRcdFx0aWYgKGZvbGRlciA9PSBudWxsKSB7XG5cdFx0XHRcdHRocm93IG5ldyBBcGlFcnJvcihtZXRhLmVycm9ycy5ub1N1Y2hGb2xkZXIpO1xuXHRcdFx0fVxuXG5cdFx0XHRjb25zdCBbY2hpbGRGb2xkZXJzQ291bnQsIGNoaWxkRmlsZXNDb3VudF0gPSBhd2FpdCBQcm9taXNlLmFsbChbXG5cdFx0XHRcdHRoaXMuZHJpdmVGb2xkZXJzUmVwb3NpdG9yeS5jb3VudEJ5KHsgcGFyZW50SWQ6IGZvbGRlci5pZCB9KSxcblx0XHRcdFx0dGhpcy5kcml2ZUZpbGVzUmVwb3NpdG9yeS5jb3VudEJ5KHsgZm9sZGVySWQ6IGZvbGRlci5pZCB9KSxcblx0XHRcdF0pO1xuXG5cdFx0XHRpZiAoY2hpbGRGb2xkZXJzQ291bnQgIT09IDAgfHwgY2hpbGRGaWxlc0NvdW50ICE9PSAwKSB7XG5cdFx0XHRcdHRocm93IG5ldyBBcGlFcnJvcihtZXRhLmVycm9ycy5oYXNDaGlsZEZpbGVzT3JGb2xkZXJzKTtcblx0XHRcdH1cblxuXHRcdFx0YXdhaXQgdGhpcy5kcml2ZUZvbGRlcnNSZXBvc2l0b3J5LmRlbGV0ZShmb2xkZXIuaWQpO1xuXG5cdFx0XHQvLyBQdWJsaXNoIGZvbGRlckNyZWF0ZWQgZXZlbnRcblx0XHRcdHRoaXMuZ2xvYmFsRXZlbnRTZXJ2aWNlLnB1Ymxpc2hEcml2ZVN0cmVhbShtZS5pZCwgJ2ZvbGRlckRlbGV0ZWQnLCBmb2xkZXIuaWQpO1xuXHRcdH0pO1xuXHR9XG59XG4iXSwibmFtZXMiOlsiSW5qZWN0IiwiSW5qZWN0YWJsZSIsIkVuZHBvaW50IiwiR2xvYmFsRXZlbnRTZXJ2aWNlIiwiREkiLCJBcGlFcnJvciIsIm1ldGEiLCJ0YWdzIiwicmVxdWlyZUNyZWRlbnRpYWwiLCJraW5kIiwiZXJyb3JzIiwibm9TdWNoRm9sZGVyIiwibWVzc2FnZSIsImNvZGUiLCJpZCIsImhhc0NoaWxkRmlsZXNPckZvbGRlcnMiLCJwYXJhbURlZiIsInR5cGUiLCJwcm9wZXJ0aWVzIiwiZm9sZGVySWQiLCJmb3JtYXQiLCJyZXF1aXJlZCIsImRyaXZlRmlsZXNSZXBvc2l0b3J5IiwiZHJpdmVGb2xkZXJzUmVwb3NpdG9yeSIsImdsb2JhbEV2ZW50U2VydmljZSIsInBzIiwibWUiLCJmb2xkZXIiLCJmaW5kT25lQnkiLCJ1c2VySWQiLCJjaGlsZEZvbGRlcnNDb3VudCIsImNoaWxkRmlsZXNDb3VudCIsIlByb21pc2UiLCJhbGwiLCJjb3VudEJ5IiwicGFyZW50SWQiLCJkZWxldGUiLCJwdWJsaXNoRHJpdmVTdHJlYW0iXSwibWFwcGluZ3MiOiI7Ozs7Ozs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBU0EsTUFBTSxFQUFFQyxVQUFVLFFBQVEsaUJBQWlCO0FBQ3BELFNBQVNDLFFBQVEsUUFBUSw0QkFBZ0M7QUFFekQsU0FBU0Msa0JBQWtCLFFBQVEsNENBQStCO0FBQ2xFLFNBQVNDLEVBQUUsUUFBUSwrQkFBa0I7QUFDckMsU0FBU0MsUUFBUSxRQUFRLG9CQUFvQjtBQUU3QyxPQUFPLE1BQU1DLE9BQU87SUFDbkJDLE1BQU07UUFBQztLQUFRO0lBRWZDLG1CQUFtQjtJQUVuQkMsTUFBTTtJQUVOQyxRQUFRO1FBQ1BDLGNBQWM7WUFDYkMsU0FBUztZQUNUQyxNQUFNO1lBQ05DLElBQUk7UUFDTDtRQUVBQyx3QkFBd0I7WUFDdkJILFNBQVM7WUFDVEMsTUFBTTtZQUNOQyxJQUFJO1FBQ0w7SUFDRDtBQUNELEVBQVc7QUFFWCxPQUFPLE1BQU1FLFdBQVc7SUFDdkJDLE1BQU07SUFDTkMsWUFBWTtRQUNYQyxVQUFVO1lBQUVGLE1BQU07WUFBVUcsUUFBUTtRQUFhO0lBQ2xEO0lBQ0FDLFVBQVU7UUFBQztLQUFXO0FBQ3ZCLEVBQVc7QUFHWCxlQUFlLHFCQUFjbkI7Ozs7SUFDNUIsWUFDQyxBQUNRb0Isb0JBQTBDLEVBRWxELEFBQ1FDLHNCQUE4QyxFQUV0RCxBQUFRQyxrQkFBc0MsQ0FDN0M7UUFDRCxLQUFLLENBQUNsQixNQUFNVSxVQUFVLE9BQU9TLElBQUlDO1lBQ2hDLGFBQWE7WUFDYixNQUFNQyxTQUFTLE1BQU0sSUFBSSxDQUFDSixzQkFBc0IsQ0FBQ0ssU0FBUyxDQUFDO2dCQUMxRGQsSUFBSVcsR0FBR04sUUFBUTtnQkFDZlUsUUFBUUgsR0FBR1osRUFBRTtZQUNkO1lBRUEsSUFBSWEsVUFBVSxNQUFNO2dCQUNuQixNQUFNLElBQUl0QixTQUFTQyxLQUFLSSxNQUFNLENBQUNDLFlBQVk7WUFDNUM7WUFFQSxNQUFNLENBQUNtQixtQkFBbUJDLGdCQUFnQixHQUFHLE1BQU1DLFFBQVFDLEdBQUcsQ0FBQztnQkFDOUQsSUFBSSxDQUFDVixzQkFBc0IsQ0FBQ1csT0FBTyxDQUFDO29CQUFFQyxVQUFVUixPQUFPYixFQUFFO2dCQUFDO2dCQUMxRCxJQUFJLENBQUNRLG9CQUFvQixDQUFDWSxPQUFPLENBQUM7b0JBQUVmLFVBQVVRLE9BQU9iLEVBQUU7Z0JBQUM7YUFDeEQ7WUFFRCxJQUFJZ0Isc0JBQXNCLEtBQUtDLG9CQUFvQixHQUFHO2dCQUNyRCxNQUFNLElBQUkxQixTQUFTQyxLQUFLSSxNQUFNLENBQUNLLHNCQUFzQjtZQUN0RDtZQUVBLE1BQU0sSUFBSSxDQUFDUSxzQkFBc0IsQ0FBQ2EsTUFBTSxDQUFDVCxPQUFPYixFQUFFO1lBRWxELDhCQUE4QjtZQUM5QixJQUFJLENBQUNVLGtCQUFrQixDQUFDYSxrQkFBa0IsQ0FBQ1gsR0FBR1osRUFBRSxFQUFFLGlCQUFpQmEsT0FBT2IsRUFBRTtRQUM3RSxTQS9CUVEsdUJBQUFBLDJCQUdBQyx5QkFBQUEsNkJBRUFDLHFCQUFBQTtJQTJCVDtBQUNEOzs7MkJBbENhRjsyQkFHQUMifQ==