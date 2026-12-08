function _ts_decorate(decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for(var i = decorators.length - 1; i >= 0; i--)if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
}
function _ts_metadata(k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
}
/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */ import { Injectable } from "@nestjs/common";
import { Endpoint } from "../endpoint-base.js";
import { DriveFileEntityService } from "../../../core/entities/DriveFileEntityService.js";
import { RoleService } from "../../../core/RoleService.js";
export const meta = {
    tags: [
        'drive',
        'account'
    ],
    requireCredential: true,
    kind: 'read:drive',
    res: {
        type: 'object',
        optional: false,
        nullable: false,
        properties: {
            capacity: {
                type: 'number',
                optional: false,
                nullable: false
            },
            usage: {
                type: 'number',
                optional: false,
                nullable: false
            }
        }
    }
};
export const paramDef = {
    type: 'object',
    properties: {},
    required: []
};
export default class _class extends Endpoint {
    driveFileEntityService;
    roleService;
    constructor(driveFileEntityService, roleService){
        super(meta, paramDef, async (ps, me)=>{
            const usage = await this.driveFileEntityService.calcDriveUsageOf(me.id);
            const policies = await this.roleService.getUserPolicies(me.id);
            return {
                capacity: 1024 * 1024 * policies.driveCapacityMb,
                usage: usage
            };
        }), this.driveFileEntityService = driveFileEntityService, this.roleService = roleService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof DriveFileEntityService === "undefined" ? Object : DriveFileEntityService,
        typeof RoleService === "undefined" ? Object : RoleService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9kcml2ZS50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB7IEVuZHBvaW50IH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL2VuZHBvaW50LWJhc2UuanMnO1xuaW1wb3J0IHsgRHJpdmVGaWxlRW50aXR5U2VydmljZSB9IGZyb20gJ0AvY29yZS9lbnRpdGllcy9Ecml2ZUZpbGVFbnRpdHlTZXJ2aWNlLmpzJztcbmltcG9ydCB7IFJvbGVTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL1JvbGVTZXJ2aWNlLmpzJztcblxuZXhwb3J0IGNvbnN0IG1ldGEgPSB7XG5cdHRhZ3M6IFsnZHJpdmUnLCAnYWNjb3VudCddLFxuXG5cdHJlcXVpcmVDcmVkZW50aWFsOiB0cnVlLFxuXG5cdGtpbmQ6ICdyZWFkOmRyaXZlJyxcblxuXHRyZXM6IHtcblx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRwcm9wZXJ0aWVzOiB7XG5cdFx0XHRjYXBhY2l0eToge1xuXHRcdFx0XHR0eXBlOiAnbnVtYmVyJyxcblx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHR9LFxuXHRcdFx0dXNhZ2U6IHtcblx0XHRcdFx0dHlwZTogJ251bWJlcicsXG5cdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0fSxcblx0XHR9LFxuXHR9LFxufSBhcyBjb25zdDtcblxuZXhwb3J0IGNvbnN0IHBhcmFtRGVmID0ge1xuXHR0eXBlOiAnb2JqZWN0Jyxcblx0cHJvcGVydGllczoge30sXG5cdHJlcXVpcmVkOiBbXSxcbn0gYXMgY29uc3Q7XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBkZWZhdWx0IGNsYXNzIGV4dGVuZHMgRW5kcG9pbnQ8dHlwZW9mIG1ldGEsIHR5cGVvZiBwYXJhbURlZj4geyAvLyBlc2xpbnQtZGlzYWJsZS1saW5lIGltcG9ydC9uby1kZWZhdWx0LWV4cG9ydFxuXHRjb25zdHJ1Y3Rvcihcblx0XHRwcml2YXRlIGRyaXZlRmlsZUVudGl0eVNlcnZpY2U6IERyaXZlRmlsZUVudGl0eVNlcnZpY2UsXG5cdFx0cHJpdmF0ZSByb2xlU2VydmljZTogUm9sZVNlcnZpY2UsXG5cdCkge1xuXHRcdHN1cGVyKG1ldGEsIHBhcmFtRGVmLCBhc3luYyAocHMsIG1lKSA9PiB7XG5cdFx0XHRjb25zdCB1c2FnZSA9IGF3YWl0IHRoaXMuZHJpdmVGaWxlRW50aXR5U2VydmljZS5jYWxjRHJpdmVVc2FnZU9mKG1lLmlkKTtcblxuXHRcdFx0Y29uc3QgcG9saWNpZXMgPSBhd2FpdCB0aGlzLnJvbGVTZXJ2aWNlLmdldFVzZXJQb2xpY2llcyhtZS5pZCk7XG5cblx0XHRcdHJldHVybiB7XG5cdFx0XHRcdGNhcGFjaXR5OiAxMDI0ICogMTAyNCAqIHBvbGljaWVzLmRyaXZlQ2FwYWNpdHlNYixcblx0XHRcdFx0dXNhZ2U6IHVzYWdlLFxuXHRcdFx0fTtcblx0XHR9KTtcblx0fVxufVxuIl0sIm5hbWVzIjpbIkluamVjdGFibGUiLCJFbmRwb2ludCIsIkRyaXZlRmlsZUVudGl0eVNlcnZpY2UiLCJSb2xlU2VydmljZSIsIm1ldGEiLCJ0YWdzIiwicmVxdWlyZUNyZWRlbnRpYWwiLCJraW5kIiwicmVzIiwidHlwZSIsIm9wdGlvbmFsIiwibnVsbGFibGUiLCJwcm9wZXJ0aWVzIiwiY2FwYWNpdHkiLCJ1c2FnZSIsInBhcmFtRGVmIiwicmVxdWlyZWQiLCJkcml2ZUZpbGVFbnRpdHlTZXJ2aWNlIiwicm9sZVNlcnZpY2UiLCJwcyIsIm1lIiwiY2FsY0RyaXZlVXNhZ2VPZiIsImlkIiwicG9saWNpZXMiLCJnZXRVc2VyUG9saWNpZXMiLCJkcml2ZUNhcGFjaXR5TWIiXSwibWFwcGluZ3MiOiI7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLFVBQVUsUUFBUSxpQkFBaUI7QUFDNUMsU0FBU0MsUUFBUSxRQUFRLHNCQUFnQztBQUN6RCxTQUFTQyxzQkFBc0IsUUFBUSxtREFBNEM7QUFDbkYsU0FBU0MsV0FBVyxRQUFRLCtCQUF3QjtBQUVwRCxPQUFPLE1BQU1DLE9BQU87SUFDbkJDLE1BQU07UUFBQztRQUFTO0tBQVU7SUFFMUJDLG1CQUFtQjtJQUVuQkMsTUFBTTtJQUVOQyxLQUFLO1FBQ0pDLE1BQU07UUFDTkMsVUFBVTtRQUFPQyxVQUFVO1FBQzNCQyxZQUFZO1lBQ1hDLFVBQVU7Z0JBQ1RKLE1BQU07Z0JBQ05DLFVBQVU7Z0JBQU9DLFVBQVU7WUFDNUI7WUFDQUcsT0FBTztnQkFDTkwsTUFBTTtnQkFDTkMsVUFBVTtnQkFBT0MsVUFBVTtZQUM1QjtRQUNEO0lBQ0Q7QUFDRCxFQUFXO0FBRVgsT0FBTyxNQUFNSSxXQUFXO0lBQ3ZCTixNQUFNO0lBQ05HLFlBQVksQ0FBQztJQUNiSSxVQUFVLEVBQUU7QUFDYixFQUFXO0FBR1gsZUFBZSxxQkFBY2Y7OztJQUM1QixZQUNDLEFBQVFnQixzQkFBOEMsRUFDdEQsQUFBUUMsV0FBd0IsQ0FDL0I7UUFDRCxLQUFLLENBQUNkLE1BQU1XLFVBQVUsT0FBT0ksSUFBSUM7WUFDaEMsTUFBTU4sUUFBUSxNQUFNLElBQUksQ0FBQ0csc0JBQXNCLENBQUNJLGdCQUFnQixDQUFDRCxHQUFHRSxFQUFFO1lBRXRFLE1BQU1DLFdBQVcsTUFBTSxJQUFJLENBQUNMLFdBQVcsQ0FBQ00sZUFBZSxDQUFDSixHQUFHRSxFQUFFO1lBRTdELE9BQU87Z0JBQ05ULFVBQVUsT0FBTyxPQUFPVSxTQUFTRSxlQUFlO2dCQUNoRFgsT0FBT0E7WUFDUjtRQUNELFNBWlFHLHlCQUFBQSw2QkFDQUMsY0FBQUE7SUFZVDtBQUNEIn0=