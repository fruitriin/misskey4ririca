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
import { DriveService } from "../../../../../core/DriveService.js";
import { ApiError } from "../../../error.js";
export const meta = {
    tags: [
        'drive'
    ],
    requireCredential: true,
    kind: 'write:drive',
    description: 'Update the properties of a drive file.',
    errors: {
        invalidFileName: {
            message: 'Invalid file name.',
            code: 'INVALID_FILE_NAME',
            id: '395e7156-f9f0-475e-af89-53c3c23080c2'
        },
        noSuchFile: {
            message: 'No such file.',
            code: 'NO_SUCH_FILE',
            id: 'e7778c7e-3af9-49cd-9690-6dbc3e6c972d'
        },
        accessDenied: {
            message: 'Access denied.',
            code: 'ACCESS_DENIED',
            id: '01a53b27-82fc-445b-a0c1-b558465a8ed2'
        },
        noSuchFolder: {
            message: 'No such folder.',
            code: 'NO_SUCH_FOLDER',
            id: 'ea8fb7a5-af77-4a08-b608-c0218176cd73'
        },
        restrictedByRole: {
            message: 'This feature is restricted by your role.',
            code: 'RESTRICTED_BY_ROLE',
            id: '7f59dccb-f465-75ab-5cf4-3ce44e3282f7'
        }
    },
    res: {
        type: 'object',
        optional: false,
        nullable: false,
        ref: 'DriveFile'
    }
};
export const paramDef = {
    type: 'object',
    properties: {
        fileId: {
            type: 'string',
            format: 'misskey:id'
        },
        folderId: {
            type: 'string',
            format: 'misskey:id',
            nullable: true
        },
        name: {
            type: 'string'
        },
        isSensitive: {
            type: 'boolean'
        },
        comment: {
            type: 'string',
            nullable: true,
            maxLength: 512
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
    constructor(driveFilesRepository, driveService, roleService){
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
            let packedFile;
            try {
                packedFile = await this.driveService.updateFile(file, {
                    folderId: ps.folderId,
                    name: ps.name,
                    isSensitive: ps.isSensitive,
                    comment: ps.comment
                }, me);
            } catch (e) {
                if (e instanceof DriveService.InvalidFileNameError) {
                    throw new ApiError(meta.errors.invalidFileName);
                } else if (e instanceof DriveService.NoSuchFolderError) {
                    throw new ApiError(meta.errors.noSuchFolder);
                } else if (e instanceof DriveService.CannotUnmarkSensitiveError) {
                    throw new ApiError(meta.errors.restrictedByRole);
                } else {
                    throw e;
                }
            }
            return packedFile;
        }), this.driveFilesRepository = driveFilesRepository, this.driveService = driveService, this.roleService = roleService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.driveFilesRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof DriveFilesRepository === "undefined" ? Object : DriveFilesRepository,
        typeof DriveService === "undefined" ? Object : DriveService,
        typeof RoleService === "undefined" ? Object : RoleService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9kcml2ZS9maWxlcy91cGRhdGUudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEluamVjdCwgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB0eXBlIHsgRHJpdmVGaWxlc1JlcG9zaXRvcnkgfSBmcm9tICdAL21vZGVscy9fLmpzJztcbmltcG9ydCB7IEVuZHBvaW50IH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL2VuZHBvaW50LWJhc2UuanMnO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuaW1wb3J0IHsgUm9sZVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvUm9sZVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgRHJpdmVTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL0RyaXZlU2VydmljZS5qcyc7XG5pbXBvcnQgeyBBcGlFcnJvciB9IGZyb20gJy4uLy4uLy4uL2Vycm9yLmpzJztcblxuZXhwb3J0IGNvbnN0IG1ldGEgPSB7XG5cdHRhZ3M6IFsnZHJpdmUnXSxcblxuXHRyZXF1aXJlQ3JlZGVudGlhbDogdHJ1ZSxcblxuXHRraW5kOiAnd3JpdGU6ZHJpdmUnLFxuXG5cdGRlc2NyaXB0aW9uOiAnVXBkYXRlIHRoZSBwcm9wZXJ0aWVzIG9mIGEgZHJpdmUgZmlsZS4nLFxuXG5cdGVycm9yczoge1xuXHRcdGludmFsaWRGaWxlTmFtZToge1xuXHRcdFx0bWVzc2FnZTogJ0ludmFsaWQgZmlsZSBuYW1lLicsXG5cdFx0XHRjb2RlOiAnSU5WQUxJRF9GSUxFX05BTUUnLFxuXHRcdFx0aWQ6ICczOTVlNzE1Ni1mOWYwLTQ3NWUtYWY4OS01M2MzYzIzMDgwYzInLFxuXHRcdH0sXG5cblx0XHRub1N1Y2hGaWxlOiB7XG5cdFx0XHRtZXNzYWdlOiAnTm8gc3VjaCBmaWxlLicsXG5cdFx0XHRjb2RlOiAnTk9fU1VDSF9GSUxFJyxcblx0XHRcdGlkOiAnZTc3NzhjN2UtM2FmOS00OWNkLTk2OTAtNmRiYzNlNmM5NzJkJyxcblx0XHR9LFxuXG5cdFx0YWNjZXNzRGVuaWVkOiB7XG5cdFx0XHRtZXNzYWdlOiAnQWNjZXNzIGRlbmllZC4nLFxuXHRcdFx0Y29kZTogJ0FDQ0VTU19ERU5JRUQnLFxuXHRcdFx0aWQ6ICcwMWE1M2IyNy04MmZjLTQ0NWItYTBjMS1iNTU4NDY1YThlZDInLFxuXHRcdH0sXG5cblx0XHRub1N1Y2hGb2xkZXI6IHtcblx0XHRcdG1lc3NhZ2U6ICdObyBzdWNoIGZvbGRlci4nLFxuXHRcdFx0Y29kZTogJ05PX1NVQ0hfRk9MREVSJyxcblx0XHRcdGlkOiAnZWE4ZmI3YTUtYWY3Ny00YTA4LWI2MDgtYzAyMTgxNzZjZDczJyxcblx0XHR9LFxuXG5cdFx0cmVzdHJpY3RlZEJ5Um9sZToge1xuXHRcdFx0bWVzc2FnZTogJ1RoaXMgZmVhdHVyZSBpcyByZXN0cmljdGVkIGJ5IHlvdXIgcm9sZS4nLFxuXHRcdFx0Y29kZTogJ1JFU1RSSUNURURfQllfUk9MRScsXG5cdFx0XHRpZDogJzdmNTlkY2NiLWY0NjUtNzVhYi01Y2Y0LTNjZTQ0ZTMyODJmNycsXG5cdFx0fSxcblx0fSxcblx0cmVzOiB7XG5cdFx0dHlwZTogJ29iamVjdCcsXG5cdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0cmVmOiAnRHJpdmVGaWxlJyxcblx0fSxcbn0gYXMgY29uc3Q7XG5cbmV4cG9ydCBjb25zdCBwYXJhbURlZiA9IHtcblx0dHlwZTogJ29iamVjdCcsXG5cdHByb3BlcnRpZXM6IHtcblx0XHRmaWxlSWQ6IHsgdHlwZTogJ3N0cmluZycsIGZvcm1hdDogJ21pc3NrZXk6aWQnIH0sXG5cdFx0Zm9sZGVySWQ6IHsgdHlwZTogJ3N0cmluZycsIGZvcm1hdDogJ21pc3NrZXk6aWQnLCBudWxsYWJsZTogdHJ1ZSB9LFxuXHRcdG5hbWU6IHsgdHlwZTogJ3N0cmluZycgfSxcblx0XHRpc1NlbnNpdGl2ZTogeyB0eXBlOiAnYm9vbGVhbicgfSxcblx0XHRjb21tZW50OiB7IHR5cGU6ICdzdHJpbmcnLCBudWxsYWJsZTogdHJ1ZSwgbWF4TGVuZ3RoOiA1MTIgfSxcblx0fSxcblx0cmVxdWlyZWQ6IFsnZmlsZUlkJ10sXG59IGFzIGNvbnN0O1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgZGVmYXVsdCBjbGFzcyBleHRlbmRzIEVuZHBvaW50PHR5cGVvZiBtZXRhLCB0eXBlb2YgcGFyYW1EZWY+IHsgLy8gZXNsaW50LWRpc2FibGUtbGluZSBpbXBvcnQvbm8tZGVmYXVsdC1leHBvcnRcblx0Y29uc3RydWN0b3IoXG5cdFx0QEluamVjdChESS5kcml2ZUZpbGVzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIGRyaXZlRmlsZXNSZXBvc2l0b3J5OiBEcml2ZUZpbGVzUmVwb3NpdG9yeSxcblxuXHRcdHByaXZhdGUgZHJpdmVTZXJ2aWNlOiBEcml2ZVNlcnZpY2UsXG5cdFx0cHJpdmF0ZSByb2xlU2VydmljZTogUm9sZVNlcnZpY2UsXG5cdCkge1xuXHRcdHN1cGVyKG1ldGEsIHBhcmFtRGVmLCBhc3luYyAocHMsIG1lKSA9PiB7XG5cdFx0XHRjb25zdCBmaWxlID0gYXdhaXQgdGhpcy5kcml2ZUZpbGVzUmVwb3NpdG9yeS5maW5kT25lQnkoeyBpZDogcHMuZmlsZUlkIH0pO1xuXHRcdFx0aWYgKGZpbGUgPT0gbnVsbCkge1xuXHRcdFx0XHR0aHJvdyBuZXcgQXBpRXJyb3IobWV0YS5lcnJvcnMubm9TdWNoRmlsZSk7XG5cdFx0XHR9XG5cblx0XHRcdGlmICghYXdhaXQgdGhpcy5yb2xlU2VydmljZS5pc01vZGVyYXRvcihtZSkgJiYgKGZpbGUudXNlcklkICE9PSBtZS5pZCkpIHtcblx0XHRcdFx0dGhyb3cgbmV3IEFwaUVycm9yKG1ldGEuZXJyb3JzLmFjY2Vzc0RlbmllZCk7XG5cdFx0XHR9XG5cblx0XHRcdGxldCBwYWNrZWRGaWxlO1xuXG5cdFx0XHR0cnkge1xuXHRcdFx0XHRwYWNrZWRGaWxlID0gYXdhaXQgdGhpcy5kcml2ZVNlcnZpY2UudXBkYXRlRmlsZShmaWxlLCB7XG5cdFx0XHRcdFx0Zm9sZGVySWQ6IHBzLmZvbGRlcklkLFxuXHRcdFx0XHRcdG5hbWU6IHBzLm5hbWUsXG5cdFx0XHRcdFx0aXNTZW5zaXRpdmU6IHBzLmlzU2Vuc2l0aXZlLFxuXHRcdFx0XHRcdGNvbW1lbnQ6IHBzLmNvbW1lbnQsXG5cdFx0XHRcdH0sIG1lKTtcblx0XHRcdH0gY2F0Y2ggKGUpIHtcblx0XHRcdFx0aWYgKGUgaW5zdGFuY2VvZiBEcml2ZVNlcnZpY2UuSW52YWxpZEZpbGVOYW1lRXJyb3IpIHtcblx0XHRcdFx0XHR0aHJvdyBuZXcgQXBpRXJyb3IobWV0YS5lcnJvcnMuaW52YWxpZEZpbGVOYW1lKTtcblx0XHRcdFx0fSBlbHNlIGlmIChlIGluc3RhbmNlb2YgRHJpdmVTZXJ2aWNlLk5vU3VjaEZvbGRlckVycm9yKSB7XG5cdFx0XHRcdFx0dGhyb3cgbmV3IEFwaUVycm9yKG1ldGEuZXJyb3JzLm5vU3VjaEZvbGRlcik7XG5cdFx0XHRcdH0gZWxzZSBpZiAoZSBpbnN0YW5jZW9mIERyaXZlU2VydmljZS5DYW5ub3RVbm1hcmtTZW5zaXRpdmVFcnJvcikge1xuXHRcdFx0XHRcdHRocm93IG5ldyBBcGlFcnJvcihtZXRhLmVycm9ycy5yZXN0cmljdGVkQnlSb2xlKTtcblx0XHRcdFx0fSBlbHNlIHtcblx0XHRcdFx0XHR0aHJvdyBlO1xuXHRcdFx0XHR9XG5cdFx0XHR9XG5cblx0XHRcdHJldHVybiBwYWNrZWRGaWxlO1xuXHRcdH0pO1xuXHR9XG59XG4iXSwibmFtZXMiOlsiSW5qZWN0IiwiSW5qZWN0YWJsZSIsIkVuZHBvaW50IiwiREkiLCJSb2xlU2VydmljZSIsIkRyaXZlU2VydmljZSIsIkFwaUVycm9yIiwibWV0YSIsInRhZ3MiLCJyZXF1aXJlQ3JlZGVudGlhbCIsImtpbmQiLCJkZXNjcmlwdGlvbiIsImVycm9ycyIsImludmFsaWRGaWxlTmFtZSIsIm1lc3NhZ2UiLCJjb2RlIiwiaWQiLCJub1N1Y2hGaWxlIiwiYWNjZXNzRGVuaWVkIiwibm9TdWNoRm9sZGVyIiwicmVzdHJpY3RlZEJ5Um9sZSIsInJlcyIsInR5cGUiLCJvcHRpb25hbCIsIm51bGxhYmxlIiwicmVmIiwicGFyYW1EZWYiLCJwcm9wZXJ0aWVzIiwiZmlsZUlkIiwiZm9ybWF0IiwiZm9sZGVySWQiLCJuYW1lIiwiaXNTZW5zaXRpdmUiLCJjb21tZW50IiwibWF4TGVuZ3RoIiwicmVxdWlyZWQiLCJkcml2ZUZpbGVzUmVwb3NpdG9yeSIsImRyaXZlU2VydmljZSIsInJvbGVTZXJ2aWNlIiwicHMiLCJtZSIsImZpbGUiLCJmaW5kT25lQnkiLCJpc01vZGVyYXRvciIsInVzZXJJZCIsInBhY2tlZEZpbGUiLCJ1cGRhdGVGaWxlIiwiZSIsIkludmFsaWRGaWxlTmFtZUVycm9yIiwiTm9TdWNoRm9sZGVyRXJyb3IiLCJDYW5ub3RVbm1hcmtTZW5zaXRpdmVFcnJvciJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxNQUFNLEVBQUVDLFVBQVUsUUFBUSxpQkFBaUI7QUFFcEQsU0FBU0MsUUFBUSxRQUFRLDRCQUFnQztBQUN6RCxTQUFTQyxFQUFFLFFBQVEsK0JBQWtCO0FBQ3JDLFNBQVNDLFdBQVcsUUFBUSxxQ0FBd0I7QUFDcEQsU0FBU0MsWUFBWSxRQUFRLHNDQUF5QjtBQUN0RCxTQUFTQyxRQUFRLFFBQVEsb0JBQW9CO0FBRTdDLE9BQU8sTUFBTUMsT0FBTztJQUNuQkMsTUFBTTtRQUFDO0tBQVE7SUFFZkMsbUJBQW1CO0lBRW5CQyxNQUFNO0lBRU5DLGFBQWE7SUFFYkMsUUFBUTtRQUNQQyxpQkFBaUI7WUFDaEJDLFNBQVM7WUFDVEMsTUFBTTtZQUNOQyxJQUFJO1FBQ0w7UUFFQUMsWUFBWTtZQUNYSCxTQUFTO1lBQ1RDLE1BQU07WUFDTkMsSUFBSTtRQUNMO1FBRUFFLGNBQWM7WUFDYkosU0FBUztZQUNUQyxNQUFNO1lBQ05DLElBQUk7UUFDTDtRQUVBRyxjQUFjO1lBQ2JMLFNBQVM7WUFDVEMsTUFBTTtZQUNOQyxJQUFJO1FBQ0w7UUFFQUksa0JBQWtCO1lBQ2pCTixTQUFTO1lBQ1RDLE1BQU07WUFDTkMsSUFBSTtRQUNMO0lBQ0Q7SUFDQUssS0FBSztRQUNKQyxNQUFNO1FBQ05DLFVBQVU7UUFBT0MsVUFBVTtRQUMzQkMsS0FBSztJQUNOO0FBQ0QsRUFBVztBQUVYLE9BQU8sTUFBTUMsV0FBVztJQUN2QkosTUFBTTtJQUNOSyxZQUFZO1FBQ1hDLFFBQVE7WUFBRU4sTUFBTTtZQUFVTyxRQUFRO1FBQWE7UUFDL0NDLFVBQVU7WUFBRVIsTUFBTTtZQUFVTyxRQUFRO1lBQWNMLFVBQVU7UUFBSztRQUNqRU8sTUFBTTtZQUFFVCxNQUFNO1FBQVM7UUFDdkJVLGFBQWE7WUFBRVYsTUFBTTtRQUFVO1FBQy9CVyxTQUFTO1lBQUVYLE1BQU07WUFBVUUsVUFBVTtZQUFNVSxXQUFXO1FBQUk7SUFDM0Q7SUFDQUMsVUFBVTtRQUFDO0tBQVM7QUFDckIsRUFBVztBQUdYLGVBQWUscUJBQWNqQzs7OztJQUM1QixZQUNDLEFBQ1FrQyxvQkFBMEMsRUFFbEQsQUFBUUMsWUFBMEIsRUFDbEMsQUFBUUMsV0FBd0IsQ0FDL0I7UUFDRCxLQUFLLENBQUMvQixNQUFNbUIsVUFBVSxPQUFPYSxJQUFJQztZQUNoQyxNQUFNQyxPQUFPLE1BQU0sSUFBSSxDQUFDTCxvQkFBb0IsQ0FBQ00sU0FBUyxDQUFDO2dCQUFFMUIsSUFBSXVCLEdBQUdYLE1BQU07WUFBQztZQUN2RSxJQUFJYSxRQUFRLE1BQU07Z0JBQ2pCLE1BQU0sSUFBSW5DLFNBQVNDLEtBQUtLLE1BQU0sQ0FBQ0ssVUFBVTtZQUMxQztZQUVBLElBQUksQ0FBQyxNQUFNLElBQUksQ0FBQ3FCLFdBQVcsQ0FBQ0ssV0FBVyxDQUFDSCxPQUFRQyxLQUFLRyxNQUFNLEtBQUtKLEdBQUd4QixFQUFFLEVBQUc7Z0JBQ3ZFLE1BQU0sSUFBSVYsU0FBU0MsS0FBS0ssTUFBTSxDQUFDTSxZQUFZO1lBQzVDO1lBRUEsSUFBSTJCO1lBRUosSUFBSTtnQkFDSEEsYUFBYSxNQUFNLElBQUksQ0FBQ1IsWUFBWSxDQUFDUyxVQUFVLENBQUNMLE1BQU07b0JBQ3JEWCxVQUFVUyxHQUFHVCxRQUFRO29CQUNyQkMsTUFBTVEsR0FBR1IsSUFBSTtvQkFDYkMsYUFBYU8sR0FBR1AsV0FBVztvQkFDM0JDLFNBQVNNLEdBQUdOLE9BQU87Z0JBQ3BCLEdBQUdPO1lBQ0osRUFBRSxPQUFPTyxHQUFHO2dCQUNYLElBQUlBLGFBQWExQyxhQUFhMkMsb0JBQW9CLEVBQUU7b0JBQ25ELE1BQU0sSUFBSTFDLFNBQVNDLEtBQUtLLE1BQU0sQ0FBQ0MsZUFBZTtnQkFDL0MsT0FBTyxJQUFJa0MsYUFBYTFDLGFBQWE0QyxpQkFBaUIsRUFBRTtvQkFDdkQsTUFBTSxJQUFJM0MsU0FBU0MsS0FBS0ssTUFBTSxDQUFDTyxZQUFZO2dCQUM1QyxPQUFPLElBQUk0QixhQUFhMUMsYUFBYTZDLDBCQUEwQixFQUFFO29CQUNoRSxNQUFNLElBQUk1QyxTQUFTQyxLQUFLSyxNQUFNLENBQUNRLGdCQUFnQjtnQkFDaEQsT0FBTztvQkFDTixNQUFNMkI7Z0JBQ1A7WUFDRDtZQUVBLE9BQU9GO1FBQ1IsU0FyQ1FULHVCQUFBQSwyQkFFQUMsZUFBQUEsbUJBQ0FDLGNBQUFBO0lBbUNUO0FBQ0Q7OzsyQkF4Q2FGIn0=