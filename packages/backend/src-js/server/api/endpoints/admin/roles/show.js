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
import { RoleEntityService } from "../../../../../core/entities/RoleEntityService.js";
export const meta = {
    tags: [
        'admin',
        'role'
    ],
    requireCredential: true,
    requireModerator: true,
    kind: 'read:admin:roles',
    errors: {
        noSuchRole: {
            message: 'No such role.',
            code: 'NO_SUCH_ROLE',
            id: '07dc7d34-c0d8-49b7-96c6-db3ce64ee0b3'
        }
    },
    res: {
        type: 'object',
        optional: false,
        nullable: false,
        ref: 'Role'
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
    roleEntityService;
    constructor(rolesRepository, roleEntityService){
        super(meta, paramDef, async (ps, me)=>{
            const role = await this.rolesRepository.findOneBy({
                id: ps.roleId
            });
            if (role == null) {
                throw new ApiError(meta.errors.noSuchRole);
            }
            return await this.roleEntityService.pack(role, me);
        }), this.rolesRepository = rolesRepository, this.roleEntityService = roleEntityService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.rolesRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof RolesRepository === "undefined" ? Object : RolesRepository,
        typeof RoleEntityService === "undefined" ? Object : RoleEntityService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9hZG1pbi9yb2xlcy9zaG93LnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBJbmplY3QsIEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgeyBFbmRwb2ludCB9IGZyb20gJ0Avc2VydmVyL2FwaS9lbmRwb2ludC1iYXNlLmpzJztcbmltcG9ydCB0eXBlIHsgUm9sZXNSZXBvc2l0b3J5IH0gZnJvbSAnQC9tb2RlbHMvXy5qcyc7XG5pbXBvcnQgeyBESSB9IGZyb20gJ0AvZGktc3ltYm9scy5qcyc7XG5pbXBvcnQgeyBBcGlFcnJvciB9IGZyb20gJ0Avc2VydmVyL2FwaS9lcnJvci5qcyc7XG5pbXBvcnQgeyBSb2xlRW50aXR5U2VydmljZSB9IGZyb20gJ0AvY29yZS9lbnRpdGllcy9Sb2xlRW50aXR5U2VydmljZS5qcyc7XG5cbmV4cG9ydCBjb25zdCBtZXRhID0ge1xuXHR0YWdzOiBbJ2FkbWluJywgJ3JvbGUnXSxcblxuXHRyZXF1aXJlQ3JlZGVudGlhbDogdHJ1ZSxcblx0cmVxdWlyZU1vZGVyYXRvcjogdHJ1ZSxcblx0a2luZDogJ3JlYWQ6YWRtaW46cm9sZXMnLFxuXG5cdGVycm9yczoge1xuXHRcdG5vU3VjaFJvbGU6IHtcblx0XHRcdG1lc3NhZ2U6ICdObyBzdWNoIHJvbGUuJyxcblx0XHRcdGNvZGU6ICdOT19TVUNIX1JPTEUnLFxuXHRcdFx0aWQ6ICcwN2RjN2QzNC1jMGQ4LTQ5YjctOTZjNi1kYjNjZTY0ZWUwYjMnLFxuXHRcdH0sXG5cdH0sXG5cblx0cmVzOiB7XG5cdFx0dHlwZTogJ29iamVjdCcsXG5cdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0cmVmOiAnUm9sZScsXG5cdH0sXG59IGFzIGNvbnN0O1xuXG5leHBvcnQgY29uc3QgcGFyYW1EZWYgPSB7XG5cdHR5cGU6ICdvYmplY3QnLFxuXHRwcm9wZXJ0aWVzOiB7XG5cdFx0cm9sZUlkOiB7IHR5cGU6ICdzdHJpbmcnLCBmb3JtYXQ6ICdtaXNza2V5OmlkJyB9LFxuXHR9LFxuXHRyZXF1aXJlZDogW1xuXHRcdCdyb2xlSWQnLFxuXHRdLFxufSBhcyBjb25zdDtcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGRlZmF1bHQgY2xhc3MgZXh0ZW5kcyBFbmRwb2ludDx0eXBlb2YgbWV0YSwgdHlwZW9mIHBhcmFtRGVmPiB7IC8vIGVzbGludC1kaXNhYmxlLWxpbmUgaW1wb3J0L25vLWRlZmF1bHQtZXhwb3J0XG5cdGNvbnN0cnVjdG9yKFxuXHRcdEBJbmplY3QoREkucm9sZXNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgcm9sZXNSZXBvc2l0b3J5OiBSb2xlc1JlcG9zaXRvcnksXG5cblx0XHRwcml2YXRlIHJvbGVFbnRpdHlTZXJ2aWNlOiBSb2xlRW50aXR5U2VydmljZSxcblx0KSB7XG5cdFx0c3VwZXIobWV0YSwgcGFyYW1EZWYsIGFzeW5jIChwcywgbWUpID0+IHtcblx0XHRcdGNvbnN0IHJvbGUgPSBhd2FpdCB0aGlzLnJvbGVzUmVwb3NpdG9yeS5maW5kT25lQnkoeyBpZDogcHMucm9sZUlkIH0pO1xuXHRcdFx0aWYgKHJvbGUgPT0gbnVsbCkge1xuXHRcdFx0XHR0aHJvdyBuZXcgQXBpRXJyb3IobWV0YS5lcnJvcnMubm9TdWNoUm9sZSk7XG5cdFx0XHR9XG5cdFx0XHRyZXR1cm4gYXdhaXQgdGhpcy5yb2xlRW50aXR5U2VydmljZS5wYWNrKHJvbGUsIG1lKTtcblx0XHR9KTtcblx0fVxufVxuIl0sIm5hbWVzIjpbIkluamVjdCIsIkluamVjdGFibGUiLCJFbmRwb2ludCIsIkRJIiwiQXBpRXJyb3IiLCJSb2xlRW50aXR5U2VydmljZSIsIm1ldGEiLCJ0YWdzIiwicmVxdWlyZUNyZWRlbnRpYWwiLCJyZXF1aXJlTW9kZXJhdG9yIiwia2luZCIsImVycm9ycyIsIm5vU3VjaFJvbGUiLCJtZXNzYWdlIiwiY29kZSIsImlkIiwicmVzIiwidHlwZSIsIm9wdGlvbmFsIiwibnVsbGFibGUiLCJyZWYiLCJwYXJhbURlZiIsInByb3BlcnRpZXMiLCJyb2xlSWQiLCJmb3JtYXQiLCJyZXF1aXJlZCIsInJvbGVzUmVwb3NpdG9yeSIsInJvbGVFbnRpdHlTZXJ2aWNlIiwicHMiLCJtZSIsInJvbGUiLCJmaW5kT25lQnkiLCJwYWNrIl0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLE1BQU0sRUFBRUMsVUFBVSxRQUFRLGlCQUFpQjtBQUNwRCxTQUFTQyxRQUFRLFFBQVEsNEJBQWdDO0FBRXpELFNBQVNDLEVBQUUsUUFBUSwrQkFBa0I7QUFDckMsU0FBU0MsUUFBUSxRQUFRLG9CQUF3QjtBQUNqRCxTQUFTQyxpQkFBaUIsUUFBUSxvREFBdUM7QUFFekUsT0FBTyxNQUFNQyxPQUFPO0lBQ25CQyxNQUFNO1FBQUM7UUFBUztLQUFPO0lBRXZCQyxtQkFBbUI7SUFDbkJDLGtCQUFrQjtJQUNsQkMsTUFBTTtJQUVOQyxRQUFRO1FBQ1BDLFlBQVk7WUFDWEMsU0FBUztZQUNUQyxNQUFNO1lBQ05DLElBQUk7UUFDTDtJQUNEO0lBRUFDLEtBQUs7UUFDSkMsTUFBTTtRQUNOQyxVQUFVO1FBQU9DLFVBQVU7UUFDM0JDLEtBQUs7SUFDTjtBQUNELEVBQVc7QUFFWCxPQUFPLE1BQU1DLFdBQVc7SUFDdkJKLE1BQU07SUFDTkssWUFBWTtRQUNYQyxRQUFRO1lBQUVOLE1BQU07WUFBVU8sUUFBUTtRQUFhO0lBQ2hEO0lBQ0FDLFVBQVU7UUFDVDtLQUNBO0FBQ0YsRUFBVztBQUdYLGVBQWUscUJBQWN2Qjs7O0lBQzVCLFlBQ0MsQUFDUXdCLGVBQWdDLEVBRXhDLEFBQVFDLGlCQUFvQyxDQUMzQztRQUNELEtBQUssQ0FBQ3JCLE1BQU1lLFVBQVUsT0FBT08sSUFBSUM7WUFDaEMsTUFBTUMsT0FBTyxNQUFNLElBQUksQ0FBQ0osZUFBZSxDQUFDSyxTQUFTLENBQUM7Z0JBQUVoQixJQUFJYSxHQUFHTCxNQUFNO1lBQUM7WUFDbEUsSUFBSU8sUUFBUSxNQUFNO2dCQUNqQixNQUFNLElBQUkxQixTQUFTRSxLQUFLSyxNQUFNLENBQUNDLFVBQVU7WUFDMUM7WUFDQSxPQUFPLE1BQU0sSUFBSSxDQUFDZSxpQkFBaUIsQ0FBQ0ssSUFBSSxDQUFDRixNQUFNRDtRQUNoRCxTQVZRSCxrQkFBQUEsc0JBRUFDLG9CQUFBQTtJQVNUO0FBQ0Q7OzsyQkFiYUQifQ==