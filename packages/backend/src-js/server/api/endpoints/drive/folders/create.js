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
import ms from "ms";
import { Endpoint } from "../../../endpoint-base.js";
import { IdService } from "../../../../../core/IdService.js";
import { DriveFolderEntityService } from "../../../../../core/entities/DriveFolderEntityService.js";
import { GlobalEventService } from "../../../../../core/GlobalEventService.js";
import { DI } from "../../../../../di-symbols.js";
import { ApiError } from "../../../error.js";
export const meta = {
    tags: [
        'drive'
    ],
    requireCredential: true,
    kind: 'write:drive',
    limit: {
        duration: ms('1hour'),
        max: 10
    },
    errors: {
        noSuchFolder: {
            message: 'No such folder.',
            code: 'NO_SUCH_FOLDER',
            id: '53326628-a00d-40a6-a3cd-8975105c0f95'
        }
    },
    res: {
        type: 'object',
        optional: false,
        nullable: false,
        ref: 'DriveFolder'
    }
};
export const paramDef = {
    type: 'object',
    properties: {
        name: {
            type: 'string',
            default: 'Untitled',
            maxLength: 200
        },
        parentId: {
            type: 'string',
            format: 'misskey:id',
            nullable: true
        }
    },
    required: []
};
export default class _class extends Endpoint {
    driveFoldersRepository;
    driveFolderEntityService;
    idService;
    globalEventService;
    constructor(driveFoldersRepository, driveFolderEntityService, idService, globalEventService){
        super(meta, paramDef, async (ps, me)=>{
            // If the parent folder is specified
            let parent = null;
            if (ps.parentId) {
                // Fetch parent folder
                parent = await this.driveFoldersRepository.findOneBy({
                    id: ps.parentId,
                    userId: me.id
                });
                if (parent == null) {
                    throw new ApiError(meta.errors.noSuchFolder);
                }
            }
            // Create folder
            const folder = await this.driveFoldersRepository.insertOne({
                id: this.idService.gen(),
                name: ps.name,
                parentId: parent !== null ? parent.id : null,
                userId: me.id
            });
            const folderObj = await this.driveFolderEntityService.pack(folder);
            // Publish folderCreated event
            this.globalEventService.publishDriveStream(me.id, 'folderCreated', folderObj);
            return folderObj;
        }), this.driveFoldersRepository = driveFoldersRepository, this.driveFolderEntityService = driveFolderEntityService, this.idService = idService, this.globalEventService = globalEventService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.driveFoldersRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof DriveFoldersRepository === "undefined" ? Object : DriveFoldersRepository,
        typeof DriveFolderEntityService === "undefined" ? Object : DriveFolderEntityService,
        typeof IdService === "undefined" ? Object : IdService,
        typeof GlobalEventService === "undefined" ? Object : GlobalEventService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9kcml2ZS9mb2xkZXJzL2NyZWF0ZS50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0LCBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IG1zIGZyb20gJ21zJztcbmltcG9ydCB7IEVuZHBvaW50IH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL2VuZHBvaW50LWJhc2UuanMnO1xuaW1wb3J0IHR5cGUgeyBEcml2ZUZvbGRlcnNSZXBvc2l0b3J5IH0gZnJvbSAnQC9tb2RlbHMvXy5qcyc7XG5pbXBvcnQgeyBJZFNlcnZpY2UgfSBmcm9tICdAL2NvcmUvSWRTZXJ2aWNlLmpzJztcbmltcG9ydCB7IERyaXZlRm9sZGVyRW50aXR5U2VydmljZSB9IGZyb20gJ0AvY29yZS9lbnRpdGllcy9Ecml2ZUZvbGRlckVudGl0eVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgR2xvYmFsRXZlbnRTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL0dsb2JhbEV2ZW50U2VydmljZS5qcyc7XG5pbXBvcnQgeyBESSB9IGZyb20gJ0AvZGktc3ltYm9scy5qcyc7XG5pbXBvcnQgeyBBcGlFcnJvciB9IGZyb20gJy4uLy4uLy4uL2Vycm9yLmpzJztcblxuZXhwb3J0IGNvbnN0IG1ldGEgPSB7XG5cdHRhZ3M6IFsnZHJpdmUnXSxcblxuXHRyZXF1aXJlQ3JlZGVudGlhbDogdHJ1ZSxcblxuXHRraW5kOiAnd3JpdGU6ZHJpdmUnLFxuXG5cdGxpbWl0OiB7XG5cdFx0ZHVyYXRpb246IG1zKCcxaG91cicpLFxuXHRcdG1heDogMTAsXG5cdH0sXG5cblx0ZXJyb3JzOiB7XG5cdFx0bm9TdWNoRm9sZGVyOiB7XG5cdFx0XHRtZXNzYWdlOiAnTm8gc3VjaCBmb2xkZXIuJyxcblx0XHRcdGNvZGU6ICdOT19TVUNIX0ZPTERFUicsXG5cdFx0XHRpZDogJzUzMzI2NjI4LWEwMGQtNDBhNi1hM2NkLTg5NzUxMDVjMGY5NScsXG5cdFx0fSxcblx0fSxcblxuXHRyZXM6IHtcblx0XHR0eXBlOiAnb2JqZWN0JyBhcyBjb25zdCxcblx0XHRvcHRpb25hbDogZmFsc2UgYXMgY29uc3QsIG51bGxhYmxlOiBmYWxzZSBhcyBjb25zdCxcblx0XHRyZWY6ICdEcml2ZUZvbGRlcicsXG5cdH0sXG59IGFzIGNvbnN0O1xuXG5leHBvcnQgY29uc3QgcGFyYW1EZWYgPSB7XG5cdHR5cGU6ICdvYmplY3QnLFxuXHRwcm9wZXJ0aWVzOiB7XG5cdFx0bmFtZTogeyB0eXBlOiAnc3RyaW5nJywgZGVmYXVsdDogJ1VudGl0bGVkJywgbWF4TGVuZ3RoOiAyMDAgfSxcblx0XHRwYXJlbnRJZDogeyB0eXBlOiAnc3RyaW5nJywgZm9ybWF0OiAnbWlzc2tleTppZCcsIG51bGxhYmxlOiB0cnVlIH0sXG5cdH0sXG5cdHJlcXVpcmVkOiBbXSxcbn0gYXMgY29uc3Q7XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBkZWZhdWx0IGNsYXNzIGV4dGVuZHMgRW5kcG9pbnQ8dHlwZW9mIG1ldGEsIHR5cGVvZiBwYXJhbURlZj4geyAvLyBlc2xpbnQtZGlzYWJsZS1saW5lIGltcG9ydC9uby1kZWZhdWx0LWV4cG9ydFxuXHRjb25zdHJ1Y3Rvcihcblx0XHRASW5qZWN0KERJLmRyaXZlRm9sZGVyc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSBkcml2ZUZvbGRlcnNSZXBvc2l0b3J5OiBEcml2ZUZvbGRlcnNSZXBvc2l0b3J5LFxuXG5cdFx0cHJpdmF0ZSBkcml2ZUZvbGRlckVudGl0eVNlcnZpY2U6IERyaXZlRm9sZGVyRW50aXR5U2VydmljZSxcblx0XHRwcml2YXRlIGlkU2VydmljZTogSWRTZXJ2aWNlLFxuXHRcdHByaXZhdGUgZ2xvYmFsRXZlbnRTZXJ2aWNlOiBHbG9iYWxFdmVudFNlcnZpY2UsXG5cdCkge1xuXHRcdHN1cGVyKG1ldGEsIHBhcmFtRGVmLCBhc3luYyAocHMsIG1lKSA9PiB7XG5cdFx0XHQvLyBJZiB0aGUgcGFyZW50IGZvbGRlciBpcyBzcGVjaWZpZWRcblx0XHRcdGxldCBwYXJlbnQgPSBudWxsO1xuXHRcdFx0aWYgKHBzLnBhcmVudElkKSB7XG5cdFx0XHRcdC8vIEZldGNoIHBhcmVudCBmb2xkZXJcblx0XHRcdFx0cGFyZW50ID0gYXdhaXQgdGhpcy5kcml2ZUZvbGRlcnNSZXBvc2l0b3J5LmZpbmRPbmVCeSh7XG5cdFx0XHRcdFx0aWQ6IHBzLnBhcmVudElkLFxuXHRcdFx0XHRcdHVzZXJJZDogbWUuaWQsXG5cdFx0XHRcdH0pO1xuXG5cdFx0XHRcdGlmIChwYXJlbnQgPT0gbnVsbCkge1xuXHRcdFx0XHRcdHRocm93IG5ldyBBcGlFcnJvcihtZXRhLmVycm9ycy5ub1N1Y2hGb2xkZXIpO1xuXHRcdFx0XHR9XG5cdFx0XHR9XG5cblx0XHRcdC8vIENyZWF0ZSBmb2xkZXJcblx0XHRcdGNvbnN0IGZvbGRlciA9IGF3YWl0IHRoaXMuZHJpdmVGb2xkZXJzUmVwb3NpdG9yeS5pbnNlcnRPbmUoe1xuXHRcdFx0XHRpZDogdGhpcy5pZFNlcnZpY2UuZ2VuKCksXG5cdFx0XHRcdG5hbWU6IHBzLm5hbWUsXG5cdFx0XHRcdHBhcmVudElkOiBwYXJlbnQgIT09IG51bGwgPyBwYXJlbnQuaWQgOiBudWxsLFxuXHRcdFx0XHR1c2VySWQ6IG1lLmlkLFxuXHRcdFx0fSk7XG5cblx0XHRcdGNvbnN0IGZvbGRlck9iaiA9IGF3YWl0IHRoaXMuZHJpdmVGb2xkZXJFbnRpdHlTZXJ2aWNlLnBhY2soZm9sZGVyKTtcblxuXHRcdFx0Ly8gUHVibGlzaCBmb2xkZXJDcmVhdGVkIGV2ZW50XG5cdFx0XHR0aGlzLmdsb2JhbEV2ZW50U2VydmljZS5wdWJsaXNoRHJpdmVTdHJlYW0obWUuaWQsICdmb2xkZXJDcmVhdGVkJywgZm9sZGVyT2JqKTtcblxuXHRcdFx0cmV0dXJuIGZvbGRlck9iajtcblx0XHR9KTtcblx0fVxufVxuIl0sIm5hbWVzIjpbIkluamVjdCIsIkluamVjdGFibGUiLCJtcyIsIkVuZHBvaW50IiwiSWRTZXJ2aWNlIiwiRHJpdmVGb2xkZXJFbnRpdHlTZXJ2aWNlIiwiR2xvYmFsRXZlbnRTZXJ2aWNlIiwiREkiLCJBcGlFcnJvciIsIm1ldGEiLCJ0YWdzIiwicmVxdWlyZUNyZWRlbnRpYWwiLCJraW5kIiwibGltaXQiLCJkdXJhdGlvbiIsIm1heCIsImVycm9ycyIsIm5vU3VjaEZvbGRlciIsIm1lc3NhZ2UiLCJjb2RlIiwiaWQiLCJyZXMiLCJ0eXBlIiwib3B0aW9uYWwiLCJudWxsYWJsZSIsInJlZiIsInBhcmFtRGVmIiwicHJvcGVydGllcyIsIm5hbWUiLCJkZWZhdWx0IiwibWF4TGVuZ3RoIiwicGFyZW50SWQiLCJmb3JtYXQiLCJyZXF1aXJlZCIsImRyaXZlRm9sZGVyc1JlcG9zaXRvcnkiLCJkcml2ZUZvbGRlckVudGl0eVNlcnZpY2UiLCJpZFNlcnZpY2UiLCJnbG9iYWxFdmVudFNlcnZpY2UiLCJwcyIsIm1lIiwicGFyZW50IiwiZmluZE9uZUJ5IiwidXNlcklkIiwiZm9sZGVyIiwiaW5zZXJ0T25lIiwiZ2VuIiwiZm9sZGVyT2JqIiwicGFjayIsInB1Ymxpc2hEcml2ZVN0cmVhbSJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxNQUFNLEVBQUVDLFVBQVUsUUFBUSxpQkFBaUI7QUFDcEQsT0FBT0MsUUFBUSxLQUFLO0FBQ3BCLFNBQVNDLFFBQVEsUUFBUSw0QkFBZ0M7QUFFekQsU0FBU0MsU0FBUyxRQUFRLG1DQUFzQjtBQUNoRCxTQUFTQyx3QkFBd0IsUUFBUSwyREFBOEM7QUFDdkYsU0FBU0Msa0JBQWtCLFFBQVEsNENBQStCO0FBQ2xFLFNBQVNDLEVBQUUsUUFBUSwrQkFBa0I7QUFDckMsU0FBU0MsUUFBUSxRQUFRLG9CQUFvQjtBQUU3QyxPQUFPLE1BQU1DLE9BQU87SUFDbkJDLE1BQU07UUFBQztLQUFRO0lBRWZDLG1CQUFtQjtJQUVuQkMsTUFBTTtJQUVOQyxPQUFPO1FBQ05DLFVBQVVaLEdBQUc7UUFDYmEsS0FBSztJQUNOO0lBRUFDLFFBQVE7UUFDUEMsY0FBYztZQUNiQyxTQUFTO1lBQ1RDLE1BQU07WUFDTkMsSUFBSTtRQUNMO0lBQ0Q7SUFFQUMsS0FBSztRQUNKQyxNQUFNO1FBQ05DLFVBQVU7UUFBZ0JDLFVBQVU7UUFDcENDLEtBQUs7SUFDTjtBQUNELEVBQVc7QUFFWCxPQUFPLE1BQU1DLFdBQVc7SUFDdkJKLE1BQU07SUFDTkssWUFBWTtRQUNYQyxNQUFNO1lBQUVOLE1BQU07WUFBVU8sU0FBUztZQUFZQyxXQUFXO1FBQUk7UUFDNURDLFVBQVU7WUFBRVQsTUFBTTtZQUFVVSxRQUFRO1lBQWNSLFVBQVU7UUFBSztJQUNsRTtJQUNBUyxVQUFVLEVBQUU7QUFDYixFQUFXO0FBR1gsZUFBZSxxQkFBYzlCOzs7OztJQUM1QixZQUNDLEFBQ1ErQixzQkFBOEMsRUFFdEQsQUFBUUMsd0JBQWtELEVBQzFELEFBQVFDLFNBQW9CLEVBQzVCLEFBQVFDLGtCQUFzQyxDQUM3QztRQUNELEtBQUssQ0FBQzVCLE1BQU1pQixVQUFVLE9BQU9ZLElBQUlDO1lBQ2hDLG9DQUFvQztZQUNwQyxJQUFJQyxTQUFTO1lBQ2IsSUFBSUYsR0FBR1AsUUFBUSxFQUFFO2dCQUNoQixzQkFBc0I7Z0JBQ3RCUyxTQUFTLE1BQU0sSUFBSSxDQUFDTixzQkFBc0IsQ0FBQ08sU0FBUyxDQUFDO29CQUNwRHJCLElBQUlrQixHQUFHUCxRQUFRO29CQUNmVyxRQUFRSCxHQUFHbkIsRUFBRTtnQkFDZDtnQkFFQSxJQUFJb0IsVUFBVSxNQUFNO29CQUNuQixNQUFNLElBQUloQyxTQUFTQyxLQUFLTyxNQUFNLENBQUNDLFlBQVk7Z0JBQzVDO1lBQ0Q7WUFFQSxnQkFBZ0I7WUFDaEIsTUFBTTBCLFNBQVMsTUFBTSxJQUFJLENBQUNULHNCQUFzQixDQUFDVSxTQUFTLENBQUM7Z0JBQzFEeEIsSUFBSSxJQUFJLENBQUNnQixTQUFTLENBQUNTLEdBQUc7Z0JBQ3RCakIsTUFBTVUsR0FBR1YsSUFBSTtnQkFDYkcsVUFBVVMsV0FBVyxPQUFPQSxPQUFPcEIsRUFBRSxHQUFHO2dCQUN4Q3NCLFFBQVFILEdBQUduQixFQUFFO1lBQ2Q7WUFFQSxNQUFNMEIsWUFBWSxNQUFNLElBQUksQ0FBQ1gsd0JBQXdCLENBQUNZLElBQUksQ0FBQ0o7WUFFM0QsOEJBQThCO1lBQzlCLElBQUksQ0FBQ04sa0JBQWtCLENBQUNXLGtCQUFrQixDQUFDVCxHQUFHbkIsRUFBRSxFQUFFLGlCQUFpQjBCO1lBRW5FLE9BQU9BO1FBQ1IsU0FuQ1FaLHlCQUFBQSw2QkFFQUMsMkJBQUFBLCtCQUNBQyxZQUFBQSxnQkFDQUMscUJBQUFBO0lBZ0NUO0FBQ0Q7OzsyQkF0Q2FIIn0=