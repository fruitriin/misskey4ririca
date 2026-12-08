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
import { Endpoint } from "../../endpoint-base.js";
import { DriveService } from "../../../../core/DriveService.js";
import { DI } from "../../../../di-symbols.js";
export const meta = {
    tags: [
        'admin'
    ],
    requireCredential: true,
    requireAdmin: true,
    kind: 'write:admin:delete-all-files-of-a-user'
};
export const paramDef = {
    type: 'object',
    properties: {
        userId: {
            type: 'string',
            format: 'misskey:id'
        }
    },
    required: [
        'userId'
    ]
};
export default class _class extends Endpoint {
    driveFilesRepository;
    driveService;
    constructor(driveFilesRepository, driveService){
        super(meta, paramDef, async (ps, me)=>{
            const files = await this.driveFilesRepository.findBy({
                userId: ps.userId
            });
            for (const file of files){
                this.driveService.deleteFile(file);
            }
        }), this.driveFilesRepository = driveFilesRepository, this.driveService = driveService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.driveFilesRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof DriveFilesRepository === "undefined" ? Object : DriveFilesRepository,
        typeof DriveService === "undefined" ? Object : DriveService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9hZG1pbi9kZWxldGUtYWxsLWZpbGVzLW9mLWEtdXNlci50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0LCBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHsgRW5kcG9pbnQgfSBmcm9tICdAL3NlcnZlci9hcGkvZW5kcG9pbnQtYmFzZS5qcyc7XG5pbXBvcnQgdHlwZSB7IERyaXZlRmlsZXNSZXBvc2l0b3J5IH0gZnJvbSAnQC9tb2RlbHMvXy5qcyc7XG5pbXBvcnQgeyBEcml2ZVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvRHJpdmVTZXJ2aWNlLmpzJztcbmltcG9ydCB7IERJIH0gZnJvbSAnQC9kaS1zeW1ib2xzLmpzJztcblxuZXhwb3J0IGNvbnN0IG1ldGEgPSB7XG5cdHRhZ3M6IFsnYWRtaW4nXSxcblxuXHRyZXF1aXJlQ3JlZGVudGlhbDogdHJ1ZSxcblx0cmVxdWlyZUFkbWluOiB0cnVlLFxuXHRraW5kOiAnd3JpdGU6YWRtaW46ZGVsZXRlLWFsbC1maWxlcy1vZi1hLXVzZXInLFxufSBhcyBjb25zdDtcblxuZXhwb3J0IGNvbnN0IHBhcmFtRGVmID0ge1xuXHR0eXBlOiAnb2JqZWN0Jyxcblx0cHJvcGVydGllczoge1xuXHRcdHVzZXJJZDogeyB0eXBlOiAnc3RyaW5nJywgZm9ybWF0OiAnbWlzc2tleTppZCcgfSxcblx0fSxcblx0cmVxdWlyZWQ6IFsndXNlcklkJ10sXG59IGFzIGNvbnN0O1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgZGVmYXVsdCBjbGFzcyBleHRlbmRzIEVuZHBvaW50PHR5cGVvZiBtZXRhLCB0eXBlb2YgcGFyYW1EZWY+IHsgLy8gZXNsaW50LWRpc2FibGUtbGluZSBpbXBvcnQvbm8tZGVmYXVsdC1leHBvcnRcblx0Y29uc3RydWN0b3IoXG5cdFx0QEluamVjdChESS5kcml2ZUZpbGVzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIGRyaXZlRmlsZXNSZXBvc2l0b3J5OiBEcml2ZUZpbGVzUmVwb3NpdG9yeSxcblxuXHRcdHByaXZhdGUgZHJpdmVTZXJ2aWNlOiBEcml2ZVNlcnZpY2UsXG5cdCkge1xuXHRcdHN1cGVyKG1ldGEsIHBhcmFtRGVmLCBhc3luYyAocHMsIG1lKSA9PiB7XG5cdFx0XHRjb25zdCBmaWxlcyA9IGF3YWl0IHRoaXMuZHJpdmVGaWxlc1JlcG9zaXRvcnkuZmluZEJ5KHtcblx0XHRcdFx0dXNlcklkOiBwcy51c2VySWQsXG5cdFx0XHR9KTtcblxuXHRcdFx0Zm9yIChjb25zdCBmaWxlIG9mIGZpbGVzKSB7XG5cdFx0XHRcdHRoaXMuZHJpdmVTZXJ2aWNlLmRlbGV0ZUZpbGUoZmlsZSk7XG5cdFx0XHR9XG5cdFx0fSk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJJbmplY3QiLCJJbmplY3RhYmxlIiwiRW5kcG9pbnQiLCJEcml2ZVNlcnZpY2UiLCJESSIsIm1ldGEiLCJ0YWdzIiwicmVxdWlyZUNyZWRlbnRpYWwiLCJyZXF1aXJlQWRtaW4iLCJraW5kIiwicGFyYW1EZWYiLCJ0eXBlIiwicHJvcGVydGllcyIsInVzZXJJZCIsImZvcm1hdCIsInJlcXVpcmVkIiwiZHJpdmVGaWxlc1JlcG9zaXRvcnkiLCJkcml2ZVNlcnZpY2UiLCJwcyIsIm1lIiwiZmlsZXMiLCJmaW5kQnkiLCJmaWxlIiwiZGVsZXRlRmlsZSJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxNQUFNLEVBQUVDLFVBQVUsUUFBUSxpQkFBaUI7QUFDcEQsU0FBU0MsUUFBUSxRQUFRLHlCQUFnQztBQUV6RCxTQUFTQyxZQUFZLFFBQVEsbUNBQXlCO0FBQ3RELFNBQVNDLEVBQUUsUUFBUSw0QkFBa0I7QUFFckMsT0FBTyxNQUFNQyxPQUFPO0lBQ25CQyxNQUFNO1FBQUM7S0FBUTtJQUVmQyxtQkFBbUI7SUFDbkJDLGNBQWM7SUFDZEMsTUFBTTtBQUNQLEVBQVc7QUFFWCxPQUFPLE1BQU1DLFdBQVc7SUFDdkJDLE1BQU07SUFDTkMsWUFBWTtRQUNYQyxRQUFRO1lBQUVGLE1BQU07WUFBVUcsUUFBUTtRQUFhO0lBQ2hEO0lBQ0FDLFVBQVU7UUFBQztLQUFTO0FBQ3JCLEVBQVc7QUFHWCxlQUFlLHFCQUFjYjs7O0lBQzVCLFlBQ0MsQUFDUWMsb0JBQTBDLEVBRWxELEFBQVFDLFlBQTBCLENBQ2pDO1FBQ0QsS0FBSyxDQUFDWixNQUFNSyxVQUFVLE9BQU9RLElBQUlDO1lBQ2hDLE1BQU1DLFFBQVEsTUFBTSxJQUFJLENBQUNKLG9CQUFvQixDQUFDSyxNQUFNLENBQUM7Z0JBQ3BEUixRQUFRSyxHQUFHTCxNQUFNO1lBQ2xCO1lBRUEsS0FBSyxNQUFNUyxRQUFRRixNQUFPO2dCQUN6QixJQUFJLENBQUNILFlBQVksQ0FBQ00sVUFBVSxDQUFDRDtZQUM5QjtRQUNELFNBWlFOLHVCQUFBQSwyQkFFQUMsZUFBQUE7SUFXVDtBQUNEOzs7MkJBZmFEIn0=