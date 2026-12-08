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
import { DriveFolderEntityService } from "../../../../../core/entities/DriveFolderEntityService.js";
import { DI } from "../../../../../di-symbols.js";
export const meta = {
    tags: [
        'drive'
    ],
    requireCredential: true,
    kind: 'read:drive',
    res: {
        type: 'array',
        optional: false,
        nullable: false,
        items: {
            type: 'object',
            optional: false,
            nullable: false,
            ref: 'DriveFolder'
        }
    }
};
export const paramDef = {
    type: 'object',
    properties: {
        name: {
            type: 'string'
        },
        parentId: {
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
    driveFoldersRepository;
    driveFolderEntityService;
    constructor(driveFoldersRepository, driveFolderEntityService){
        super(meta, paramDef, async (ps, me)=>{
            const folders = await this.driveFoldersRepository.findBy({
                name: ps.name,
                userId: me.id,
                parentId: ps.parentId ?? IsNull()
            });
            return await Promise.all(folders.map((folder)=>this.driveFolderEntityService.pack(folder)));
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

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9kcml2ZS9mb2xkZXJzL2ZpbmQudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEluamVjdCwgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB7IElzTnVsbCB9IGZyb20gJ3R5cGVvcm0nO1xuaW1wb3J0IHsgRW5kcG9pbnQgfSBmcm9tICdAL3NlcnZlci9hcGkvZW5kcG9pbnQtYmFzZS5qcyc7XG5pbXBvcnQgdHlwZSB7IERyaXZlRm9sZGVyc1JlcG9zaXRvcnkgfSBmcm9tICdAL21vZGVscy9fLmpzJztcbmltcG9ydCB7IERyaXZlRm9sZGVyRW50aXR5U2VydmljZSB9IGZyb20gJ0AvY29yZS9lbnRpdGllcy9Ecml2ZUZvbGRlckVudGl0eVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuXG5leHBvcnQgY29uc3QgbWV0YSA9IHtcblx0dGFnczogWydkcml2ZSddLFxuXG5cdHJlcXVpcmVDcmVkZW50aWFsOiB0cnVlLFxuXG5cdGtpbmQ6ICdyZWFkOmRyaXZlJyxcblxuXHRyZXM6IHtcblx0XHR0eXBlOiAnYXJyYXknLFxuXHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdGl0ZW1zOiB7XG5cdFx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0cmVmOiAnRHJpdmVGb2xkZXInLFxuXHRcdH0sXG5cdH0sXG59IGFzIGNvbnN0O1xuXG5leHBvcnQgY29uc3QgcGFyYW1EZWYgPSB7XG5cdHR5cGU6ICdvYmplY3QnLFxuXHRwcm9wZXJ0aWVzOiB7XG5cdFx0bmFtZTogeyB0eXBlOiAnc3RyaW5nJyB9LFxuXHRcdHBhcmVudElkOiB7IHR5cGU6ICdzdHJpbmcnLCBmb3JtYXQ6ICdtaXNza2V5OmlkJywgbnVsbGFibGU6IHRydWUsIGRlZmF1bHQ6IG51bGwgfSxcblx0fSxcblx0cmVxdWlyZWQ6IFsnbmFtZSddLFxufSBhcyBjb25zdDtcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGRlZmF1bHQgY2xhc3MgZXh0ZW5kcyBFbmRwb2ludDx0eXBlb2YgbWV0YSwgdHlwZW9mIHBhcmFtRGVmPiB7IC8vIGVzbGludC1kaXNhYmxlLWxpbmUgaW1wb3J0L25vLWRlZmF1bHQtZXhwb3J0XG5cdGNvbnN0cnVjdG9yKFxuXHRcdEBJbmplY3QoREkuZHJpdmVGb2xkZXJzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIGRyaXZlRm9sZGVyc1JlcG9zaXRvcnk6IERyaXZlRm9sZGVyc1JlcG9zaXRvcnksXG5cblx0XHRwcml2YXRlIGRyaXZlRm9sZGVyRW50aXR5U2VydmljZTogRHJpdmVGb2xkZXJFbnRpdHlTZXJ2aWNlLFxuXHQpIHtcblx0XHRzdXBlcihtZXRhLCBwYXJhbURlZiwgYXN5bmMgKHBzLCBtZSkgPT4ge1xuXHRcdFx0Y29uc3QgZm9sZGVycyA9IGF3YWl0IHRoaXMuZHJpdmVGb2xkZXJzUmVwb3NpdG9yeS5maW5kQnkoe1xuXHRcdFx0XHRuYW1lOiBwcy5uYW1lLFxuXHRcdFx0XHR1c2VySWQ6IG1lLmlkLFxuXHRcdFx0XHRwYXJlbnRJZDogcHMucGFyZW50SWQgPz8gSXNOdWxsKCksXG5cdFx0XHR9KTtcblxuXHRcdFx0cmV0dXJuIGF3YWl0IFByb21pc2UuYWxsKGZvbGRlcnMubWFwKGZvbGRlciA9PiB0aGlzLmRyaXZlRm9sZGVyRW50aXR5U2VydmljZS5wYWNrKGZvbGRlcikpKTtcblx0XHR9KTtcblx0fVxufVxuIl0sIm5hbWVzIjpbIkluamVjdCIsIkluamVjdGFibGUiLCJJc051bGwiLCJFbmRwb2ludCIsIkRyaXZlRm9sZGVyRW50aXR5U2VydmljZSIsIkRJIiwibWV0YSIsInRhZ3MiLCJyZXF1aXJlQ3JlZGVudGlhbCIsImtpbmQiLCJyZXMiLCJ0eXBlIiwib3B0aW9uYWwiLCJudWxsYWJsZSIsIml0ZW1zIiwicmVmIiwicGFyYW1EZWYiLCJwcm9wZXJ0aWVzIiwibmFtZSIsInBhcmVudElkIiwiZm9ybWF0IiwiZGVmYXVsdCIsInJlcXVpcmVkIiwiZHJpdmVGb2xkZXJzUmVwb3NpdG9yeSIsImRyaXZlRm9sZGVyRW50aXR5U2VydmljZSIsInBzIiwibWUiLCJmb2xkZXJzIiwiZmluZEJ5IiwidXNlcklkIiwiaWQiLCJQcm9taXNlIiwiYWxsIiwibWFwIiwiZm9sZGVyIiwicGFjayJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxNQUFNLEVBQUVDLFVBQVUsUUFBUSxpQkFBaUI7QUFDcEQsU0FBU0MsTUFBTSxRQUFRLFVBQVU7QUFDakMsU0FBU0MsUUFBUSxRQUFRLDRCQUFnQztBQUV6RCxTQUFTQyx3QkFBd0IsUUFBUSwyREFBOEM7QUFDdkYsU0FBU0MsRUFBRSxRQUFRLCtCQUFrQjtBQUVyQyxPQUFPLE1BQU1DLE9BQU87SUFDbkJDLE1BQU07UUFBQztLQUFRO0lBRWZDLG1CQUFtQjtJQUVuQkMsTUFBTTtJQUVOQyxLQUFLO1FBQ0pDLE1BQU07UUFDTkMsVUFBVTtRQUFPQyxVQUFVO1FBQzNCQyxPQUFPO1lBQ05ILE1BQU07WUFDTkMsVUFBVTtZQUFPQyxVQUFVO1lBQzNCRSxLQUFLO1FBQ047SUFDRDtBQUNELEVBQVc7QUFFWCxPQUFPLE1BQU1DLFdBQVc7SUFDdkJMLE1BQU07SUFDTk0sWUFBWTtRQUNYQyxNQUFNO1lBQUVQLE1BQU07UUFBUztRQUN2QlEsVUFBVTtZQUFFUixNQUFNO1lBQVVTLFFBQVE7WUFBY1AsVUFBVTtZQUFNUSxTQUFTO1FBQUs7SUFDakY7SUFDQUMsVUFBVTtRQUFDO0tBQU87QUFDbkIsRUFBVztBQUdYLGVBQWUscUJBQWNuQjs7O0lBQzVCLFlBQ0MsQUFDUW9CLHNCQUE4QyxFQUV0RCxBQUFRQyx3QkFBa0QsQ0FDekQ7UUFDRCxLQUFLLENBQUNsQixNQUFNVSxVQUFVLE9BQU9TLElBQUlDO1lBQ2hDLE1BQU1DLFVBQVUsTUFBTSxJQUFJLENBQUNKLHNCQUFzQixDQUFDSyxNQUFNLENBQUM7Z0JBQ3hEVixNQUFNTyxHQUFHUCxJQUFJO2dCQUNiVyxRQUFRSCxHQUFHSSxFQUFFO2dCQUNiWCxVQUFVTSxHQUFHTixRQUFRLElBQUlqQjtZQUMxQjtZQUVBLE9BQU8sTUFBTTZCLFFBQVFDLEdBQUcsQ0FBQ0wsUUFBUU0sR0FBRyxDQUFDQyxDQUFBQSxTQUFVLElBQUksQ0FBQ1Ysd0JBQXdCLENBQUNXLElBQUksQ0FBQ0Q7UUFDbkYsU0FaUVgseUJBQUFBLDZCQUVBQywyQkFBQUE7SUFXVDtBQUNEOzs7MkJBZmFEIn0=