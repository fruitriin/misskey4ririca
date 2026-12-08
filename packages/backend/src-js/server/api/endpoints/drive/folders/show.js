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
import { DriveFolderEntityService } from "../../../../../core/entities/DriveFolderEntityService.js";
import { DI } from "../../../../../di-symbols.js";
import { ApiError } from "../../../error.js";
export const meta = {
    tags: [
        'drive'
    ],
    requireCredential: true,
    kind: 'read:drive',
    res: {
        type: 'object',
        optional: false,
        nullable: false,
        ref: 'DriveFolder'
    },
    errors: {
        noSuchFolder: {
            message: 'No such folder.',
            code: 'NO_SUCH_FOLDER',
            id: 'd74ab9eb-bb09-4bba-bf24-fb58f761e1e9'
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
    driveFoldersRepository;
    driveFolderEntityService;
    constructor(driveFoldersRepository, driveFolderEntityService){
        super(meta, paramDef, async (ps, me)=>{
            // Get folder
            const folder = await this.driveFoldersRepository.findOneBy({
                id: ps.folderId,
                userId: me.id
            });
            if (folder == null) {
                throw new ApiError(meta.errors.noSuchFolder);
            }
            return await this.driveFolderEntityService.pack(folder, {
                detail: true
            });
        }), this.driveFoldersRepository = driveFoldersRepository, this.driveFolderEntityService = driveFolderEntityService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.driveFoldersRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof DriveFoldersRepository === "undefined" ? Object : DriveFoldersRepository,
        typeof DriveFolderEntityService === "undefined" ? Object : DriveFolderEntityService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9kcml2ZS9mb2xkZXJzL3Nob3cudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEluamVjdCwgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB7IEVuZHBvaW50IH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL2VuZHBvaW50LWJhc2UuanMnO1xuaW1wb3J0IHR5cGUgeyBEcml2ZUZvbGRlcnNSZXBvc2l0b3J5IH0gZnJvbSAnQC9tb2RlbHMvXy5qcyc7XG5pbXBvcnQgeyBEcml2ZUZvbGRlckVudGl0eVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvZW50aXRpZXMvRHJpdmVGb2xkZXJFbnRpdHlTZXJ2aWNlLmpzJztcbmltcG9ydCB7IERJIH0gZnJvbSAnQC9kaS1zeW1ib2xzLmpzJztcbmltcG9ydCB7IEFwaUVycm9yIH0gZnJvbSAnLi4vLi4vLi4vZXJyb3IuanMnO1xuXG5leHBvcnQgY29uc3QgbWV0YSA9IHtcblx0dGFnczogWydkcml2ZSddLFxuXG5cdHJlcXVpcmVDcmVkZW50aWFsOiB0cnVlLFxuXG5cdGtpbmQ6ICdyZWFkOmRyaXZlJyxcblxuXHRyZXM6IHtcblx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRyZWY6ICdEcml2ZUZvbGRlcicsXG5cdH0sXG5cblx0ZXJyb3JzOiB7XG5cdFx0bm9TdWNoRm9sZGVyOiB7XG5cdFx0XHRtZXNzYWdlOiAnTm8gc3VjaCBmb2xkZXIuJyxcblx0XHRcdGNvZGU6ICdOT19TVUNIX0ZPTERFUicsXG5cdFx0XHRpZDogJ2Q3NGFiOWViLWJiMDktNGJiYS1iZjI0LWZiNThmNzYxZTFlOScsXG5cdFx0fSxcblx0fSxcbn0gYXMgY29uc3Q7XG5cbmV4cG9ydCBjb25zdCBwYXJhbURlZiA9IHtcblx0dHlwZTogJ29iamVjdCcsXG5cdHByb3BlcnRpZXM6IHtcblx0XHRmb2xkZXJJZDogeyB0eXBlOiAnc3RyaW5nJywgZm9ybWF0OiAnbWlzc2tleTppZCcgfSxcblx0fSxcblx0cmVxdWlyZWQ6IFsnZm9sZGVySWQnXSxcbn0gYXMgY29uc3Q7XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBkZWZhdWx0IGNsYXNzIGV4dGVuZHMgRW5kcG9pbnQ8dHlwZW9mIG1ldGEsIHR5cGVvZiBwYXJhbURlZj4geyAvLyBlc2xpbnQtZGlzYWJsZS1saW5lIGltcG9ydC9uby1kZWZhdWx0LWV4cG9ydFxuXHRjb25zdHJ1Y3Rvcihcblx0XHRASW5qZWN0KERJLmRyaXZlRm9sZGVyc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSBkcml2ZUZvbGRlcnNSZXBvc2l0b3J5OiBEcml2ZUZvbGRlcnNSZXBvc2l0b3J5LFxuXG5cdFx0cHJpdmF0ZSBkcml2ZUZvbGRlckVudGl0eVNlcnZpY2U6IERyaXZlRm9sZGVyRW50aXR5U2VydmljZSxcblx0KSB7XG5cdFx0c3VwZXIobWV0YSwgcGFyYW1EZWYsIGFzeW5jIChwcywgbWUpID0+IHtcblx0XHRcdC8vIEdldCBmb2xkZXJcblx0XHRcdGNvbnN0IGZvbGRlciA9IGF3YWl0IHRoaXMuZHJpdmVGb2xkZXJzUmVwb3NpdG9yeS5maW5kT25lQnkoe1xuXHRcdFx0XHRpZDogcHMuZm9sZGVySWQsXG5cdFx0XHRcdHVzZXJJZDogbWUuaWQsXG5cdFx0XHR9KTtcblxuXHRcdFx0aWYgKGZvbGRlciA9PSBudWxsKSB7XG5cdFx0XHRcdHRocm93IG5ldyBBcGlFcnJvcihtZXRhLmVycm9ycy5ub1N1Y2hGb2xkZXIpO1xuXHRcdFx0fVxuXG5cdFx0XHRyZXR1cm4gYXdhaXQgdGhpcy5kcml2ZUZvbGRlckVudGl0eVNlcnZpY2UucGFjayhmb2xkZXIsIHtcblx0XHRcdFx0ZGV0YWlsOiB0cnVlLFxuXHRcdFx0fSk7XG5cdFx0fSk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJJbmplY3QiLCJJbmplY3RhYmxlIiwiRW5kcG9pbnQiLCJEcml2ZUZvbGRlckVudGl0eVNlcnZpY2UiLCJESSIsIkFwaUVycm9yIiwibWV0YSIsInRhZ3MiLCJyZXF1aXJlQ3JlZGVudGlhbCIsImtpbmQiLCJyZXMiLCJ0eXBlIiwib3B0aW9uYWwiLCJudWxsYWJsZSIsInJlZiIsImVycm9ycyIsIm5vU3VjaEZvbGRlciIsIm1lc3NhZ2UiLCJjb2RlIiwiaWQiLCJwYXJhbURlZiIsInByb3BlcnRpZXMiLCJmb2xkZXJJZCIsImZvcm1hdCIsInJlcXVpcmVkIiwiZHJpdmVGb2xkZXJzUmVwb3NpdG9yeSIsImRyaXZlRm9sZGVyRW50aXR5U2VydmljZSIsInBzIiwibWUiLCJmb2xkZXIiLCJmaW5kT25lQnkiLCJ1c2VySWQiLCJwYWNrIiwiZGV0YWlsIl0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLE1BQU0sRUFBRUMsVUFBVSxRQUFRLGlCQUFpQjtBQUNwRCxTQUFTQyxRQUFRLFFBQVEsNEJBQWdDO0FBRXpELFNBQVNDLHdCQUF3QixRQUFRLDJEQUE4QztBQUN2RixTQUFTQyxFQUFFLFFBQVEsK0JBQWtCO0FBQ3JDLFNBQVNDLFFBQVEsUUFBUSxvQkFBb0I7QUFFN0MsT0FBTyxNQUFNQyxPQUFPO0lBQ25CQyxNQUFNO1FBQUM7S0FBUTtJQUVmQyxtQkFBbUI7SUFFbkJDLE1BQU07SUFFTkMsS0FBSztRQUNKQyxNQUFNO1FBQ05DLFVBQVU7UUFBT0MsVUFBVTtRQUMzQkMsS0FBSztJQUNOO0lBRUFDLFFBQVE7UUFDUEMsY0FBYztZQUNiQyxTQUFTO1lBQ1RDLE1BQU07WUFDTkMsSUFBSTtRQUNMO0lBQ0Q7QUFDRCxFQUFXO0FBRVgsT0FBTyxNQUFNQyxXQUFXO0lBQ3ZCVCxNQUFNO0lBQ05VLFlBQVk7UUFDWEMsVUFBVTtZQUFFWCxNQUFNO1lBQVVZLFFBQVE7UUFBYTtJQUNsRDtJQUNBQyxVQUFVO1FBQUM7S0FBVztBQUN2QixFQUFXO0FBR1gsZUFBZSxxQkFBY3RCOzs7SUFDNUIsWUFDQyxBQUNRdUIsc0JBQThDLEVBRXRELEFBQVFDLHdCQUFrRCxDQUN6RDtRQUNELEtBQUssQ0FBQ3BCLE1BQU1jLFVBQVUsT0FBT08sSUFBSUM7WUFDaEMsYUFBYTtZQUNiLE1BQU1DLFNBQVMsTUFBTSxJQUFJLENBQUNKLHNCQUFzQixDQUFDSyxTQUFTLENBQUM7Z0JBQzFEWCxJQUFJUSxHQUFHTCxRQUFRO2dCQUNmUyxRQUFRSCxHQUFHVCxFQUFFO1lBQ2Q7WUFFQSxJQUFJVSxVQUFVLE1BQU07Z0JBQ25CLE1BQU0sSUFBSXhCLFNBQVNDLEtBQUtTLE1BQU0sQ0FBQ0MsWUFBWTtZQUM1QztZQUVBLE9BQU8sTUFBTSxJQUFJLENBQUNVLHdCQUF3QixDQUFDTSxJQUFJLENBQUNILFFBQVE7Z0JBQ3ZESSxRQUFRO1lBQ1Q7UUFDRCxTQWxCUVIseUJBQUFBLDZCQUVBQywyQkFBQUE7SUFpQlQ7QUFDRDs7OzJCQXJCYUQifQ==