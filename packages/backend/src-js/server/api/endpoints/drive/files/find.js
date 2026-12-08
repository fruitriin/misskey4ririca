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
import { IsNull } from "typeorm";
import { Endpoint } from "../../../endpoint-base.js";
import { DriveFileEntityService } from "../../../../../core/entities/DriveFileEntityService.js";
import { DI } from "../../../../../di-symbols.js";
export const meta = {
    requireCredential: true,
    tags: [
        'drive'
    ],
    kind: 'read:drive',
    description: 'Search for a drive file by the given parameters.',
    res: {
        type: 'array',
        optional: false,
        nullable: false,
        items: {
            type: 'object',
            optional: false,
            nullable: false,
            ref: 'DriveFile'
        }
    }
};
export const paramDef = {
    type: 'object',
    properties: {
        name: {
            type: 'string'
        },
        folderId: {
            type: 'string',
            format: 'misskey:id',
            nullable: true,
            default: null
        }
    },
    required: [
        'name'
    ]
};
export default class _class extends Endpoint {
    driveFilesRepository;
    driveFileEntityService;
    constructor(driveFilesRepository, driveFileEntityService){
        super(meta, paramDef, async (ps, me)=>{
            const files = await this.driveFilesRepository.findBy({
                name: ps.name,
                userId: me.id,
                folderId: ps.folderId ?? IsNull()
            });
            return await this.driveFileEntityService.packMany(files, {
                self: true
            });
        }), this.driveFilesRepository = driveFilesRepository, this.driveFileEntityService = driveFileEntityService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.driveFilesRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof DriveFilesRepository === "undefined" ? Object : DriveFilesRepository,
        typeof DriveFileEntityService === "undefined" ? Object : DriveFileEntityService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9kcml2ZS9maWxlcy9maW5kLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBJbmplY3QsIEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgeyBJc051bGwgfSBmcm9tICd0eXBlb3JtJztcbmltcG9ydCB7IEVuZHBvaW50IH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL2VuZHBvaW50LWJhc2UuanMnO1xuaW1wb3J0IHR5cGUgeyBEcml2ZUZpbGVzUmVwb3NpdG9yeSB9IGZyb20gJ0AvbW9kZWxzL18uanMnO1xuaW1wb3J0IHsgRHJpdmVGaWxlRW50aXR5U2VydmljZSB9IGZyb20gJ0AvY29yZS9lbnRpdGllcy9Ecml2ZUZpbGVFbnRpdHlTZXJ2aWNlLmpzJztcbmltcG9ydCB7IERJIH0gZnJvbSAnQC9kaS1zeW1ib2xzLmpzJztcblxuZXhwb3J0IGNvbnN0IG1ldGEgPSB7XG5cdHJlcXVpcmVDcmVkZW50aWFsOiB0cnVlLFxuXG5cdHRhZ3M6IFsnZHJpdmUnXSxcblxuXHRraW5kOiAncmVhZDpkcml2ZScsXG5cblx0ZGVzY3JpcHRpb246ICdTZWFyY2ggZm9yIGEgZHJpdmUgZmlsZSBieSB0aGUgZ2l2ZW4gcGFyYW1ldGVycy4nLFxuXG5cdHJlczoge1xuXHRcdHR5cGU6ICdhcnJheScsXG5cdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0aXRlbXM6IHtcblx0XHRcdHR5cGU6ICdvYmplY3QnLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRyZWY6ICdEcml2ZUZpbGUnLFxuXHRcdH0sXG5cdH0sXG59IGFzIGNvbnN0O1xuXG5leHBvcnQgY29uc3QgcGFyYW1EZWYgPSB7XG5cdHR5cGU6ICdvYmplY3QnLFxuXHRwcm9wZXJ0aWVzOiB7XG5cdFx0bmFtZTogeyB0eXBlOiAnc3RyaW5nJyB9LFxuXHRcdGZvbGRlcklkOiB7IHR5cGU6ICdzdHJpbmcnLCBmb3JtYXQ6ICdtaXNza2V5OmlkJywgbnVsbGFibGU6IHRydWUsIGRlZmF1bHQ6IG51bGwgfSxcblx0fSxcblx0cmVxdWlyZWQ6IFsnbmFtZSddLFxufSBhcyBjb25zdDtcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGRlZmF1bHQgY2xhc3MgZXh0ZW5kcyBFbmRwb2ludDx0eXBlb2YgbWV0YSwgdHlwZW9mIHBhcmFtRGVmPiB7IC8vIGVzbGludC1kaXNhYmxlLWxpbmUgaW1wb3J0L25vLWRlZmF1bHQtZXhwb3J0XG5cdGNvbnN0cnVjdG9yKFxuXHRcdEBJbmplY3QoREkuZHJpdmVGaWxlc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSBkcml2ZUZpbGVzUmVwb3NpdG9yeTogRHJpdmVGaWxlc1JlcG9zaXRvcnksXG5cblx0XHRwcml2YXRlIGRyaXZlRmlsZUVudGl0eVNlcnZpY2U6IERyaXZlRmlsZUVudGl0eVNlcnZpY2UsXG5cdCkge1xuXHRcdHN1cGVyKG1ldGEsIHBhcmFtRGVmLCBhc3luYyAocHMsIG1lKSA9PiB7XG5cdFx0XHRjb25zdCBmaWxlcyA9IGF3YWl0IHRoaXMuZHJpdmVGaWxlc1JlcG9zaXRvcnkuZmluZEJ5KHtcblx0XHRcdFx0bmFtZTogcHMubmFtZSxcblx0XHRcdFx0dXNlcklkOiBtZS5pZCxcblx0XHRcdFx0Zm9sZGVySWQ6IHBzLmZvbGRlcklkID8/IElzTnVsbCgpLFxuXHRcdFx0fSk7XG5cblx0XHRcdHJldHVybiBhd2FpdCB0aGlzLmRyaXZlRmlsZUVudGl0eVNlcnZpY2UucGFja01hbnkoZmlsZXMsIHsgc2VsZjogdHJ1ZSB9KTtcblx0XHR9KTtcblx0fVxufVxuIl0sIm5hbWVzIjpbIkluamVjdCIsIkluamVjdGFibGUiLCJJc051bGwiLCJFbmRwb2ludCIsIkRyaXZlRmlsZUVudGl0eVNlcnZpY2UiLCJESSIsIm1ldGEiLCJyZXF1aXJlQ3JlZGVudGlhbCIsInRhZ3MiLCJraW5kIiwiZGVzY3JpcHRpb24iLCJyZXMiLCJ0eXBlIiwib3B0aW9uYWwiLCJudWxsYWJsZSIsIml0ZW1zIiwicmVmIiwicGFyYW1EZWYiLCJwcm9wZXJ0aWVzIiwibmFtZSIsImZvbGRlcklkIiwiZm9ybWF0IiwiZGVmYXVsdCIsInJlcXVpcmVkIiwiZHJpdmVGaWxlc1JlcG9zaXRvcnkiLCJkcml2ZUZpbGVFbnRpdHlTZXJ2aWNlIiwicHMiLCJtZSIsImZpbGVzIiwiZmluZEJ5IiwidXNlcklkIiwiaWQiLCJwYWNrTWFueSIsInNlbGYiXSwibWFwcGluZ3MiOiI7Ozs7Ozs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBU0EsTUFBTSxFQUFFQyxVQUFVLFFBQVEsaUJBQWlCO0FBQ3BELFNBQVNDLE1BQU0sUUFBUSxVQUFVO0FBQ2pDLFNBQVNDLFFBQVEsUUFBUSw0QkFBZ0M7QUFFekQsU0FBU0Msc0JBQXNCLFFBQVEseURBQTRDO0FBQ25GLFNBQVNDLEVBQUUsUUFBUSwrQkFBa0I7QUFFckMsT0FBTyxNQUFNQyxPQUFPO0lBQ25CQyxtQkFBbUI7SUFFbkJDLE1BQU07UUFBQztLQUFRO0lBRWZDLE1BQU07SUFFTkMsYUFBYTtJQUViQyxLQUFLO1FBQ0pDLE1BQU07UUFDTkMsVUFBVTtRQUFPQyxVQUFVO1FBQzNCQyxPQUFPO1lBQ05ILE1BQU07WUFDTkMsVUFBVTtZQUFPQyxVQUFVO1lBQzNCRSxLQUFLO1FBQ047SUFDRDtBQUNELEVBQVc7QUFFWCxPQUFPLE1BQU1DLFdBQVc7SUFDdkJMLE1BQU07SUFDTk0sWUFBWTtRQUNYQyxNQUFNO1lBQUVQLE1BQU07UUFBUztRQUN2QlEsVUFBVTtZQUFFUixNQUFNO1lBQVVTLFFBQVE7WUFBY1AsVUFBVTtZQUFNUSxTQUFTO1FBQUs7SUFDakY7SUFDQUMsVUFBVTtRQUFDO0tBQU87QUFDbkIsRUFBVztBQUdYLGVBQWUscUJBQWNwQjs7O0lBQzVCLFlBQ0MsQUFDUXFCLG9CQUEwQyxFQUVsRCxBQUFRQyxzQkFBOEMsQ0FDckQ7UUFDRCxLQUFLLENBQUNuQixNQUFNVyxVQUFVLE9BQU9TLElBQUlDO1lBQ2hDLE1BQU1DLFFBQVEsTUFBTSxJQUFJLENBQUNKLG9CQUFvQixDQUFDSyxNQUFNLENBQUM7Z0JBQ3BEVixNQUFNTyxHQUFHUCxJQUFJO2dCQUNiVyxRQUFRSCxHQUFHSSxFQUFFO2dCQUNiWCxVQUFVTSxHQUFHTixRQUFRLElBQUlsQjtZQUMxQjtZQUVBLE9BQU8sTUFBTSxJQUFJLENBQUN1QixzQkFBc0IsQ0FBQ08sUUFBUSxDQUFDSixPQUFPO2dCQUFFSyxNQUFNO1lBQUs7UUFDdkUsU0FaUVQsdUJBQUFBLDJCQUVBQyx5QkFBQUE7SUFXVDtBQUNEOzs7MkJBZmFEIn0=