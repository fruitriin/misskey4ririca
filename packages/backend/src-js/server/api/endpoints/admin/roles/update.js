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
            id: 'cd23ef55-09ad-428a-ac61-95a45e124b32'
        }
    }
};
export const paramDef = {
    type: 'object',
    properties: {
        roleId: {
            type: 'string',
            format: 'misskey:id'
        },
        name: {
            type: 'string'
        },
        description: {
            type: 'string'
        },
        color: {
            type: 'string',
            nullable: true
        },
        iconUrl: {
            type: 'string',
            nullable: true
        },
        target: {
            type: 'string',
            enum: [
                'manual',
                'conditional'
            ]
        },
        condFormula: {
            type: 'object'
        },
        isPublic: {
            type: 'boolean'
        },
        isModerator: {
            type: 'boolean'
        },
        isAdministrator: {
            type: 'boolean'
        },
        isExplorable: {
            type: 'boolean'
        },
        asBadge: {
            type: 'boolean'
        },
        preserveAssignmentOnMoveAccount: {
            type: 'boolean'
        },
        canEditMembersByModerator: {
            type: 'boolean'
        },
        displayOrder: {
            type: 'number'
        },
        policies: {
            type: 'object'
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
            await this.roleService.update(role, {
                name: ps.name,
                description: ps.description,
                color: ps.color,
                iconUrl: ps.iconUrl,
                target: ps.target,
                condFormula: ps.condFormula,
                isPublic: ps.isPublic,
                isModerator: ps.isModerator,
                isAdministrator: ps.isAdministrator,
                isExplorable: ps.isExplorable,
                asBadge: ps.asBadge,
                preserveAssignmentOnMoveAccount: ps.preserveAssignmentOnMoveAccount,
                canEditMembersByModerator: ps.canEditMembersByModerator,
                displayOrder: ps.displayOrder,
                policies: ps.policies
            }, me);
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

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9hZG1pbi9yb2xlcy91cGRhdGUudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEluamVjdCwgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB7IEVuZHBvaW50IH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL2VuZHBvaW50LWJhc2UuanMnO1xuaW1wb3J0IHR5cGUgeyBSb2xlc1JlcG9zaXRvcnkgfSBmcm9tICdAL21vZGVscy9fLmpzJztcbmltcG9ydCB7IERJIH0gZnJvbSAnQC9kaS1zeW1ib2xzLmpzJztcbmltcG9ydCB7IEFwaUVycm9yIH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL2Vycm9yLmpzJztcbmltcG9ydCB7IFJvbGVTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL1JvbGVTZXJ2aWNlLmpzJztcblxuZXhwb3J0IGNvbnN0IG1ldGEgPSB7XG5cdHRhZ3M6IFsnYWRtaW4nLCAncm9sZSddLFxuXG5cdHJlcXVpcmVDcmVkZW50aWFsOiB0cnVlLFxuXHRyZXF1aXJlQWRtaW46IHRydWUsXG5cdGtpbmQ6ICd3cml0ZTphZG1pbjpyb2xlcycsXG5cblx0ZXJyb3JzOiB7XG5cdFx0bm9TdWNoUm9sZToge1xuXHRcdFx0bWVzc2FnZTogJ05vIHN1Y2ggcm9sZS4nLFxuXHRcdFx0Y29kZTogJ05PX1NVQ0hfUk9MRScsXG5cdFx0XHRpZDogJ2NkMjNlZjU1LTA5YWQtNDI4YS1hYzYxLTk1YTQ1ZTEyNGIzMicsXG5cdFx0fSxcblx0fSxcbn0gYXMgY29uc3Q7XG5cbmV4cG9ydCBjb25zdCBwYXJhbURlZiA9IHtcblx0dHlwZTogJ29iamVjdCcsXG5cdHByb3BlcnRpZXM6IHtcblx0XHRyb2xlSWQ6IHsgdHlwZTogJ3N0cmluZycsIGZvcm1hdDogJ21pc3NrZXk6aWQnIH0sXG5cdFx0bmFtZTogeyB0eXBlOiAnc3RyaW5nJyB9LFxuXHRcdGRlc2NyaXB0aW9uOiB7IHR5cGU6ICdzdHJpbmcnIH0sXG5cdFx0Y29sb3I6IHsgdHlwZTogJ3N0cmluZycsIG51bGxhYmxlOiB0cnVlIH0sXG5cdFx0aWNvblVybDogeyB0eXBlOiAnc3RyaW5nJywgbnVsbGFibGU6IHRydWUgfSxcblx0XHR0YXJnZXQ6IHsgdHlwZTogJ3N0cmluZycsIGVudW06IFsnbWFudWFsJywgJ2NvbmRpdGlvbmFsJ10gfSxcblx0XHRjb25kRm9ybXVsYTogeyB0eXBlOiAnb2JqZWN0JyB9LFxuXHRcdGlzUHVibGljOiB7IHR5cGU6ICdib29sZWFuJyB9LFxuXHRcdGlzTW9kZXJhdG9yOiB7IHR5cGU6ICdib29sZWFuJyB9LFxuXHRcdGlzQWRtaW5pc3RyYXRvcjogeyB0eXBlOiAnYm9vbGVhbicgfSxcblx0XHRpc0V4cGxvcmFibGU6IHsgdHlwZTogJ2Jvb2xlYW4nIH0sXG5cdFx0YXNCYWRnZTogeyB0eXBlOiAnYm9vbGVhbicgfSxcblx0XHRwcmVzZXJ2ZUFzc2lnbm1lbnRPbk1vdmVBY2NvdW50OiB7IHR5cGU6ICdib29sZWFuJyB9LFxuXHRcdGNhbkVkaXRNZW1iZXJzQnlNb2RlcmF0b3I6IHsgdHlwZTogJ2Jvb2xlYW4nIH0sXG5cdFx0ZGlzcGxheU9yZGVyOiB7IHR5cGU6ICdudW1iZXInIH0sXG5cdFx0cG9saWNpZXM6IHtcblx0XHRcdHR5cGU6ICdvYmplY3QnLFxuXHRcdH0sXG5cdH0sXG5cdHJlcXVpcmVkOiBbXG5cdFx0J3JvbGVJZCcsXG5cdF0sXG59IGFzIGNvbnN0O1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgZGVmYXVsdCBjbGFzcyBleHRlbmRzIEVuZHBvaW50PHR5cGVvZiBtZXRhLCB0eXBlb2YgcGFyYW1EZWY+IHsgLy8gZXNsaW50LWRpc2FibGUtbGluZSBpbXBvcnQvbm8tZGVmYXVsdC1leHBvcnRcblx0Y29uc3RydWN0b3IoXG5cdFx0QEluamVjdChESS5yb2xlc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSByb2xlc1JlcG9zaXRvcnk6IFJvbGVzUmVwb3NpdG9yeSxcblxuXHRcdHByaXZhdGUgcm9sZVNlcnZpY2U6IFJvbGVTZXJ2aWNlLFxuXHQpIHtcblx0XHRzdXBlcihtZXRhLCBwYXJhbURlZiwgYXN5bmMgKHBzLCBtZSkgPT4ge1xuXHRcdFx0Y29uc3Qgcm9sZSA9IGF3YWl0IHRoaXMucm9sZXNSZXBvc2l0b3J5LmZpbmRPbmVCeSh7IGlkOiBwcy5yb2xlSWQgfSk7XG5cdFx0XHRpZiAocm9sZSA9PSBudWxsKSB7XG5cdFx0XHRcdHRocm93IG5ldyBBcGlFcnJvcihtZXRhLmVycm9ycy5ub1N1Y2hSb2xlKTtcblx0XHRcdH1cblxuXHRcdFx0YXdhaXQgdGhpcy5yb2xlU2VydmljZS51cGRhdGUocm9sZSwge1xuXHRcdFx0XHRuYW1lOiBwcy5uYW1lLFxuXHRcdFx0XHRkZXNjcmlwdGlvbjogcHMuZGVzY3JpcHRpb24sXG5cdFx0XHRcdGNvbG9yOiBwcy5jb2xvcixcblx0XHRcdFx0aWNvblVybDogcHMuaWNvblVybCxcblx0XHRcdFx0dGFyZ2V0OiBwcy50YXJnZXQsXG5cdFx0XHRcdGNvbmRGb3JtdWxhOiBwcy5jb25kRm9ybXVsYSxcblx0XHRcdFx0aXNQdWJsaWM6IHBzLmlzUHVibGljLFxuXHRcdFx0XHRpc01vZGVyYXRvcjogcHMuaXNNb2RlcmF0b3IsXG5cdFx0XHRcdGlzQWRtaW5pc3RyYXRvcjogcHMuaXNBZG1pbmlzdHJhdG9yLFxuXHRcdFx0XHRpc0V4cGxvcmFibGU6IHBzLmlzRXhwbG9yYWJsZSxcblx0XHRcdFx0YXNCYWRnZTogcHMuYXNCYWRnZSxcblx0XHRcdFx0cHJlc2VydmVBc3NpZ25tZW50T25Nb3ZlQWNjb3VudDogcHMucHJlc2VydmVBc3NpZ25tZW50T25Nb3ZlQWNjb3VudCxcblx0XHRcdFx0Y2FuRWRpdE1lbWJlcnNCeU1vZGVyYXRvcjogcHMuY2FuRWRpdE1lbWJlcnNCeU1vZGVyYXRvcixcblx0XHRcdFx0ZGlzcGxheU9yZGVyOiBwcy5kaXNwbGF5T3JkZXIsXG5cdFx0XHRcdHBvbGljaWVzOiBwcy5wb2xpY2llcyxcblx0XHRcdH0sIG1lKTtcblx0XHR9KTtcblx0fVxufVxuIl0sIm5hbWVzIjpbIkluamVjdCIsIkluamVjdGFibGUiLCJFbmRwb2ludCIsIkRJIiwiQXBpRXJyb3IiLCJSb2xlU2VydmljZSIsIm1ldGEiLCJ0YWdzIiwicmVxdWlyZUNyZWRlbnRpYWwiLCJyZXF1aXJlQWRtaW4iLCJraW5kIiwiZXJyb3JzIiwibm9TdWNoUm9sZSIsIm1lc3NhZ2UiLCJjb2RlIiwiaWQiLCJwYXJhbURlZiIsInR5cGUiLCJwcm9wZXJ0aWVzIiwicm9sZUlkIiwiZm9ybWF0IiwibmFtZSIsImRlc2NyaXB0aW9uIiwiY29sb3IiLCJudWxsYWJsZSIsImljb25VcmwiLCJ0YXJnZXQiLCJlbnVtIiwiY29uZEZvcm11bGEiLCJpc1B1YmxpYyIsImlzTW9kZXJhdG9yIiwiaXNBZG1pbmlzdHJhdG9yIiwiaXNFeHBsb3JhYmxlIiwiYXNCYWRnZSIsInByZXNlcnZlQXNzaWdubWVudE9uTW92ZUFjY291bnQiLCJjYW5FZGl0TWVtYmVyc0J5TW9kZXJhdG9yIiwiZGlzcGxheU9yZGVyIiwicG9saWNpZXMiLCJyZXF1aXJlZCIsInJvbGVzUmVwb3NpdG9yeSIsInJvbGVTZXJ2aWNlIiwicHMiLCJtZSIsInJvbGUiLCJmaW5kT25lQnkiLCJ1cGRhdGUiXSwibWFwcGluZ3MiOiI7Ozs7Ozs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBU0EsTUFBTSxFQUFFQyxVQUFVLFFBQVEsaUJBQWlCO0FBQ3BELFNBQVNDLFFBQVEsUUFBUSw0QkFBZ0M7QUFFekQsU0FBU0MsRUFBRSxRQUFRLCtCQUFrQjtBQUNyQyxTQUFTQyxRQUFRLFFBQVEsb0JBQXdCO0FBQ2pELFNBQVNDLFdBQVcsUUFBUSxxQ0FBd0I7QUFFcEQsT0FBTyxNQUFNQyxPQUFPO0lBQ25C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