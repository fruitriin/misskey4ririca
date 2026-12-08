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
import { ApiError } from "../../../error.js";
import { RoleService } from "../../../../../core/RoleService.js";
export const meta = {
    tags: [
        'admin',
        'role'
    ],
    requireCredential: true,
    requireAdmin: true,
    kind: 'write:admin:roles',
    errors: {
        noSuchRole: {
            message: 'No such role.',
            code: 'NO_SUCH_ROLE',
            id: 'de0d6ecd-8e0a-4253-88ff-74bc89ae3d45'
        }
    }
};
export const paramDef = {
    type: 'object',
    properties: {
        roleId: {
            type: 'string',
            format: 'misskey:id'
        }
    },
    required: [
        'roleId'
    ]
};
export default class _class extends Endpoint {
    rolesRepository;
    roleService;
    constructor(rolesRepository, roleService){
        super(meta, paramDef, async (ps, me)=>{
            const role = await this.rolesRepository.findOneBy({
                id: ps.roleId
            });
            if (role == null) {
                throw new ApiError(meta.errors.noSuchRole);
            }
            await this.roleService.delete(role, me);
        }), this.rolesRepository = rolesRepository, this.roleService = roleService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.rolesRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof RolesRepository === "undefined" ? Object : RolesRepository,
        typeof RoleService === "undefined" ? Object : RoleService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9hZG1pbi9yb2xlcy9kZWxldGUudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEluamVjdCwgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB7IEVuZHBvaW50IH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL2VuZHBvaW50LWJhc2UuanMnO1xuaW1wb3J0IHR5cGUgeyBSb2xlc1JlcG9zaXRvcnkgfSBmcm9tICdAL21vZGVscy9fLmpzJztcbmltcG9ydCB7IERJIH0gZnJvbSAnQC9kaS1zeW1ib2xzLmpzJztcbmltcG9ydCB7IEFwaUVycm9yIH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL2Vycm9yLmpzJztcbmltcG9ydCB7IFJvbGVTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL1JvbGVTZXJ2aWNlLmpzJztcblxuZXhwb3J0IGNvbnN0IG1ldGEgPSB7XG5cdHRhZ3M6IFsnYWRtaW4nLCAncm9sZSddLFxuXG5cdHJlcXVpcmVDcmVkZW50aWFsOiB0cnVlLFxuXHRyZXF1aXJlQWRtaW46IHRydWUsXG5cdGtpbmQ6ICd3cml0ZTphZG1pbjpyb2xlcycsXG5cblx0ZXJyb3JzOiB7XG5cdFx0bm9TdWNoUm9sZToge1xuXHRcdFx0bWVzc2FnZTogJ05vIHN1Y2ggcm9sZS4nLFxuXHRcdFx0Y29kZTogJ05PX1NVQ0hfUk9MRScsXG5cdFx0XHRpZDogJ2RlMGQ2ZWNkLThlMGEtNDI1My04OGZmLTc0YmM4OWFlM2Q0NScsXG5cdFx0fSxcblx0fSxcbn0gYXMgY29uc3Q7XG5cbmV4cG9ydCBjb25zdCBwYXJhbURlZiA9IHtcblx0dHlwZTogJ29iamVjdCcsXG5cdHByb3BlcnRpZXM6IHtcblx0XHRyb2xlSWQ6IHsgdHlwZTogJ3N0cmluZycsIGZvcm1hdDogJ21pc3NrZXk6aWQnIH0sXG5cdH0sXG5cdHJlcXVpcmVkOiBbXG5cdFx0J3JvbGVJZCcsXG5cdF0sXG59IGFzIGNvbnN0O1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgZGVmYXVsdCBjbGFzcyBleHRlbmRzIEVuZHBvaW50PHR5cGVvZiBtZXRhLCB0eXBlb2YgcGFyYW1EZWY+IHsgLy8gZXNsaW50LWRpc2FibGUtbGluZSBpbXBvcnQvbm8tZGVmYXVsdC1leHBvcnRcblx0Y29uc3RydWN0b3IoXG5cdFx0QEluamVjdChESS5yb2xlc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSByb2xlc1JlcG9zaXRvcnk6IFJvbGVzUmVwb3NpdG9yeSxcblxuXHRcdHByaXZhdGUgcm9sZVNlcnZpY2U6IFJvbGVTZXJ2aWNlLFxuXHQpIHtcblx0XHRzdXBlcihtZXRhLCBwYXJhbURlZiwgYXN5bmMgKHBzLCBtZSkgPT4ge1xuXHRcdFx0Y29uc3Qgcm9sZSA9IGF3YWl0IHRoaXMucm9sZXNSZXBvc2l0b3J5LmZpbmRPbmVCeSh7IGlkOiBwcy5yb2xlSWQgfSk7XG5cdFx0XHRpZiAocm9sZSA9PSBudWxsKSB7XG5cdFx0XHRcdHRocm93IG5ldyBBcGlFcnJvcihtZXRhLmVycm9ycy5ub1N1Y2hSb2xlKTtcblx0XHRcdH1cblx0XHRcdGF3YWl0IHRoaXMucm9sZVNlcnZpY2UuZGVsZXRlKHJvbGUsIG1lKTtcblx0XHR9KTtcblx0fVxufVxuIl0sIm5hbWVzIjpbIkluamVjdCIsIkluamVjdGFibGUiLCJFbmRwb2ludCIsIkRJIiwiQXBpRXJyb3IiLCJSb2xlU2VydmljZSIsIm1ldGEiLCJ0YWdzIiwicmVxdWlyZUNyZWRlbnRpYWwiLCJyZXF1aXJlQWRtaW4iLCJraW5kIiwiZXJyb3JzIiwibm9TdWNoUm9sZSIsIm1lc3NhZ2UiLCJjb2RlIiwiaWQiLCJwYXJhbURlZiIsInR5cGUiLCJwcm9wZXJ0aWVzIiwicm9sZUlkIiwiZm9ybWF0IiwicmVxdWlyZWQiLCJyb2xlc1JlcG9zaXRvcnkiLCJyb2xlU2VydmljZSIsInBzIiwibWUiLCJyb2xlIiwiZmluZE9uZUJ5IiwiZGVsZXRlIl0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLE1BQU0sRUFBRUMsVUFBVSxRQUFRLGlCQUFpQjtBQUNwRCxTQUFTQyxRQUFRLFFBQVEsNEJBQWdDO0FBRXpELFNBQVNDLEVBQUUsUUFBUSwrQkFBa0I7QUFDckMsU0FBU0MsUUFBUSxRQUFRLG9CQUF3QjtBQUNqRCxTQUFTQyxXQUFXLFFBQVEscUNBQXdCO0FBRXBELE9BQU8sTUFBTUMsT0FBTztJQUNuQkMsTUFBTTtRQUFDO1FBQVM7S0FBTztJQUV2QkMsbUJBQW1CO0lBQ25CQyxjQUFjO0lBQ2RDLE1BQU07SUFFTkMsUUFBUTtRQUNQQyxZQUFZO1lBQ1hDLFNBQVM7WUFDVEMsTUFBTTtZQUNOQyxJQUFJO1FBQ0w7SUFDRDtBQUNELEVBQVc7QUFFWCxPQUFPLE1BQU1DLFdBQVc7SUFDdkJDLE1BQU07SUFDTkMsWUFBWTtRQUNYQyxRQUFRO1lBQUVGLE1BQU07WUFBVUcsUUFBUTtRQUFhO0lBQ2hEO0lBQ0FDLFVBQVU7UUFDVDtLQUNBO0FBQ0YsRUFBVztBQUdYLGVBQWUscUJBQWNuQjs7O0lBQzVCLFlBQ0MsQUFDUW9CLGVBQWdDLEVBRXhDLEFBQVFDLFdBQXdCLENBQy9CO1FBQ0QsS0FBSyxDQUFDakIsTUFBTVUsVUFBVSxPQUFPUSxJQUFJQztZQUNoQyxNQUFNQyxPQUFPLE1BQU0sSUFBSSxDQUFDSixlQUFlLENBQUNLLFNBQVMsQ0FBQztnQkFBRVosSUFBSVMsR0FBR0wsTUFBTTtZQUFDO1lBQ2xFLElBQUlPLFFBQVEsTUFBTTtnQkFDakIsTUFBTSxJQUFJdEIsU0FBU0UsS0FBS0ssTUFBTSxDQUFDQyxVQUFVO1lBQzFDO1lBQ0EsTUFBTSxJQUFJLENBQUNXLFdBQVcsQ0FBQ0ssTUFBTSxDQUFDRixNQUFNRDtRQUNyQyxTQVZRSCxrQkFBQUEsc0JBRUFDLGNBQUFBO0lBU1Q7QUFDRDs7OzJCQWJhRCJ9