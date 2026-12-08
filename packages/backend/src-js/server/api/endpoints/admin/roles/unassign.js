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
    requireModerator: true,
    kind: 'write:admin:roles',
    errors: {
        noSuchRole: {
            message: 'No such role.',
            code: 'NO_SUCH_ROLE',
            id: '6e519036-a70d-4c76-b679-bc8fb18194e2'
        },
        noSuchUser: {
            message: 'No such user.',
            code: 'NO_SUCH_USER',
            id: '2b730f78-1179-461b-88ad-d24c9af1a5ce'
        },
        notAssigned: {
            message: 'Not assigned.',
            code: 'NOT_ASSIGNED',
            id: 'b9060ac7-5c94-4da4-9f55-2047c953df44'
        },
        accessDenied: {
            message: 'Only administrators can edit members of the role.',
            code: 'ACCESS_DENIED',
            id: '24636eee-e8c1-493e-94b2-e16ad401e262'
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
        userId: {
            type: 'string',
            format: 'misskey:id'
        }
    },
    required: [
        'roleId',
        'userId'
    ]
};
export default class _class extends Endpoint {
    usersRepository;
    rolesRepository;
    roleService;
    constructor(usersRepository, rolesRepository, roleService){
        super(meta, paramDef, async (ps, me)=>{
            const role = await this.rolesRepository.findOneBy({
                id: ps.roleId
            });
            if (role == null) {
                throw new ApiError(meta.errors.noSuchRole);
            }
            if (!role.canEditMembersByModerator && !await this.roleService.isAdministrator(me)) {
                throw new ApiError(meta.errors.accessDenied);
            }
            const user = await this.usersRepository.findOneBy({
                id: ps.userId
            });
            if (user == null) {
                throw new ApiError(meta.errors.noSuchUser);
            }
            await this.roleService.unassign(user.id, role.id, me);
        }), this.usersRepository = usersRepository, this.rolesRepository = rolesRepository, this.roleService = roleService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.usersRepository)),
    _ts_param(1, Inject(DI.rolesRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof UsersRepository === "undefined" ? Object : UsersRepository,
        typeof RolesRepository === "undefined" ? Object : RolesRepository,
        typeof RoleService === "undefined" ? Object : RoleService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9hZG1pbi9yb2xlcy91bmFzc2lnbi50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0LCBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHsgRW5kcG9pbnQgfSBmcm9tICdAL3NlcnZlci9hcGkvZW5kcG9pbnQtYmFzZS5qcyc7XG5pbXBvcnQgdHlwZSB7IFJvbGVzUmVwb3NpdG9yeSwgVXNlcnNSZXBvc2l0b3J5IH0gZnJvbSAnQC9tb2RlbHMvXy5qcyc7XG5pbXBvcnQgeyBESSB9IGZyb20gJ0AvZGktc3ltYm9scy5qcyc7XG5pbXBvcnQgeyBBcGlFcnJvciB9IGZyb20gJ0Avc2VydmVyL2FwaS9lcnJvci5qcyc7XG5pbXBvcnQgeyBSb2xlU2VydmljZSB9IGZyb20gJ0AvY29yZS9Sb2xlU2VydmljZS5qcyc7XG5cbmV4cG9ydCBjb25zdCBtZXRhID0ge1xuXHR0YWdzOiBbJ2FkbWluJywgJ3JvbGUnXSxcblxuXHRyZXF1aXJlQ3JlZGVudGlhbDogdHJ1ZSxcblx0cmVxdWlyZU1vZGVyYXRvcjogdHJ1ZSxcblx0a2luZDogJ3dyaXRlOmFkbWluOnJvbGVzJyxcblxuXHRlcnJvcnM6IHtcblx0XHRub1N1Y2hSb2xlOiB7XG5cdFx0XHRtZXNzYWdlOiAnTm8gc3VjaCByb2xlLicsXG5cdFx0XHRjb2RlOiAnTk9fU1VDSF9ST0xFJyxcblx0XHRcdGlkOiAnNmU1MTkwMzYtYTcwZC00Yzc2LWI2NzktYmM4ZmIxODE5NGUyJyxcblx0XHR9LFxuXG5cdFx0bm9TdWNoVXNlcjoge1xuXHRcdFx0bWVzc2FnZTogJ05vIHN1Y2ggdXNlci4nLFxuXHRcdFx0Y29kZTogJ05PX1NVQ0hfVVNFUicsXG5cdFx0XHRpZDogJzJiNzMwZjc4LTExNzktNDYxYi04OGFkLWQyNGM5YWYxYTVjZScsXG5cdFx0fSxcblxuXHRcdG5vdEFzc2lnbmVkOiB7XG5cdFx0XHRtZXNzYWdlOiAnTm90IGFzc2lnbmVkLicsXG5cdFx0XHRjb2RlOiAnTk9UX0FTU0lHTkVEJyxcblx0XHRcdGlkOiAnYjkwNjBhYzctNWM5NC00ZGE0LTlmNTUtMjA0N2M5NTNkZjQ0Jyxcblx0XHR9LFxuXG5cdFx0YWNjZXNzRGVuaWVkOiB7XG5cdFx0XHRtZXNzYWdlOiAnT25seSBhZG1pbmlzdHJhdG9ycyBjYW4gZWRpdCBtZW1iZXJzIG9mIHRoZSByb2xlLicsXG5cdFx0XHRjb2RlOiAnQUNDRVNTX0RFTklFRCcsXG5cdFx0XHRpZDogJzI0NjM2ZWVlLWU4YzEtNDkzZS05NGIyLWUxNmFkNDAxZTI2MicsXG5cdFx0fSxcblx0fSxcbn0gYXMgY29uc3Q7XG5cbmV4cG9ydCBjb25zdCBwYXJhbURlZiA9IHtcblx0dHlwZTogJ29iamVjdCcsXG5cdHByb3BlcnRpZXM6IHtcblx0XHRyb2xlSWQ6IHsgdHlwZTogJ3N0cmluZycsIGZvcm1hdDogJ21pc3NrZXk6aWQnIH0sXG5cdFx0dXNlcklkOiB7IHR5cGU6ICdzdHJpbmcnLCBmb3JtYXQ6ICdtaXNza2V5OmlkJyB9LFxuXHR9LFxuXHRyZXF1aXJlZDogW1xuXHRcdCdyb2xlSWQnLFxuXHRcdCd1c2VySWQnLFxuXHRdLFxufSBhcyBjb25zdDtcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGRlZmF1bHQgY2xhc3MgZXh0ZW5kcyBFbmRwb2ludDx0eXBlb2YgbWV0YSwgdHlwZW9mIHBhcmFtRGVmPiB7IC8vIGVzbGludC1kaXNhYmxlLWxpbmUgaW1wb3J0L25vLWRlZmF1bHQtZXhwb3J0XG5cdGNvbnN0cnVjdG9yKFxuXHRcdEBJbmplY3QoREkudXNlcnNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgdXNlcnNSZXBvc2l0b3J5OiBVc2Vyc1JlcG9zaXRvcnksXG5cblx0XHRASW5qZWN0KERJLnJvbGVzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIHJvbGVzUmVwb3NpdG9yeTogUm9sZXNSZXBvc2l0b3J5LFxuXG5cdFx0cHJpdmF0ZSByb2xlU2VydmljZTogUm9sZVNlcnZpY2UsXG5cdCkge1xuXHRcdHN1cGVyKG1ldGEsIHBhcmFtRGVmLCBhc3luYyAocHMsIG1lKSA9PiB7XG5cdFx0XHRjb25zdCByb2xlID0gYXdhaXQgdGhpcy5yb2xlc1JlcG9zaXRvcnkuZmluZE9uZUJ5KHsgaWQ6IHBzLnJvbGVJZCB9KTtcblx0XHRcdGlmIChyb2xlID09IG51bGwpIHtcblx0XHRcdFx0dGhyb3cgbmV3IEFwaUVycm9yKG1ldGEuZXJyb3JzLm5vU3VjaFJvbGUpO1xuXHRcdFx0fVxuXG5cdFx0XHRpZiAoIXJvbGUuY2FuRWRpdE1lbWJlcnNCeU1vZGVyYXRvciAmJiAhKGF3YWl0IHRoaXMucm9sZVNlcnZpY2UuaXNBZG1pbmlzdHJhdG9yKG1lKSkpIHtcblx0XHRcdFx0dGhyb3cgbmV3IEFwaUVycm9yKG1ldGEuZXJyb3JzLmFjY2Vzc0RlbmllZCk7XG5cdFx0XHR9XG5cblx0XHRcdGNvbnN0IHVzZXIgPSBhd2FpdCB0aGlzLnVzZXJzUmVwb3NpdG9yeS5maW5kT25lQnkoeyBpZDogcHMudXNlcklkIH0pO1xuXHRcdFx0aWYgKHVzZXIgPT0gbnVsbCkge1xuXHRcdFx0XHR0aHJvdyBuZXcgQXBpRXJyb3IobWV0YS5lcnJvcnMubm9TdWNoVXNlcik7XG5cdFx0XHR9XG5cblx0XHRcdGF3YWl0IHRoaXMucm9sZVNlcnZpY2UudW5hc3NpZ24odXNlci5pZCwgcm9sZS5pZCwgbWUpO1xuXHRcdH0pO1xuXHR9XG59XG4iXSwibmFtZXMiOlsiSW5qZWN0IiwiSW5qZWN0YWJsZSIsIkVuZHBvaW50IiwiREkiLCJBcGlFcnJvciIsIlJvbGVTZXJ2aWNlIiwibWV0YSIsInRhZ3MiLCJyZXF1aXJlQ3JlZGVudGlhbCIsInJlcXVpcmVNb2RlcmF0b3IiLCJraW5kIiwiZXJyb3JzIiwibm9TdWNoUm9sZSIsIm1lc3NhZ2UiLCJjb2RlIiwiaWQiLCJub1N1Y2hVc2VyIiwibm90QXNzaWduZWQiLCJhY2Nlc3NEZW5pZWQiLCJwYXJhbURlZiIsInR5cGUiLCJwcm9wZXJ0aWVzIiwicm9sZUlkIiwiZm9ybWF0IiwidXNlcklkIiwicmVxdWlyZWQiLCJ1c2Vyc1JlcG9zaXRvcnkiLCJyb2xlc1JlcG9zaXRvcnkiLCJyb2xlU2VydmljZSIsInBzIiwibWUiLCJyb2xlIiwiZmluZE9uZUJ5IiwiY2FuRWRpdE1lbWJlcnNCeU1vZGVyYXRvciIsImlzQWRtaW5pc3RyYXRvciIsInVzZXIiLCJ1bmFzc2lnbiJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxNQUFNLEVBQUVDLFVBQVUsUUFBUSxpQkFBaUI7QUFDcEQsU0FBU0MsUUFBUSxRQUFRLDRCQUFnQztBQUV6RCxTQUFTQyxFQUFFLFFBQVEsK0JBQWtCO0FBQ3JDLFNBQVNDLFFBQVEsUUFBUSxvQkFBd0I7QUFDakQsU0FBU0MsV0FBVyxRQUFRLHFDQUF3QjtBQUVwRCxPQUFPLE1BQU1DLE9BQU87SUFDbkJDLE1BQU07UUFBQztRQUFTO0tBQU87SUFFdkJDLG1CQUFtQjtJQUNuQkMsa0JBQWtCO0lBQ2xCQyxNQUFNO0lBRU5DLFFBQVE7UUFDUEMsWUFBWTtZQUNYQyxTQUFTO1lBQ1RDLE1BQU07WUFDTkMsSUFBSTtRQUNMO1FBRUFDLFlBQVk7WUFDWEgsU0FBUztZQUNUQyxNQUFNO1lBQ05DLElBQUk7UUFDTDtRQUVBRSxhQUFhO1lBQ1pKLFNBQVM7WUFDVEMsTUFBTTtZQUNOQyxJQUFJO1FBQ0w7UUFFQUcsY0FBYztZQUNiTCxTQUFTO1lBQ1RDLE1BQU07WUFDTkMsSUFBSTtRQUNMO0lBQ0Q7QUFDRCxFQUFXO0FBRVgsT0FBTyxNQUFNSSxXQUFXO0lBQ3ZCQyxNQUFNO0lBQ05DLFlBQVk7UUFDWEMsUUFBUTtZQUFFRixNQUFNO1lBQVVHLFFBQVE7UUFBYTtRQUMvQ0MsUUFBUTtZQUFFSixNQUFNO1lBQVVHLFFBQVE7UUFBYTtJQUNoRDtJQUNBRSxVQUFVO1FBQ1Q7UUFDQTtLQUNBO0FBQ0YsRUFBVztBQUdYLGVBQWUscUJBQWN2Qjs7OztJQUM1QixZQUNDLEFBQ1F3QixlQUFnQyxFQUV4QyxBQUNRQyxlQUFnQyxFQUV4QyxBQUFRQyxXQUF3QixDQUMvQjtRQUNELEtBQUssQ0FBQ3RCLE1BQU1hLFVBQVUsT0FBT1UsSUFBSUM7WUFDaEMsTUFBTUMsT0FBTyxNQUFNLElBQUksQ0FBQ0osZUFBZSxDQUFDSyxTQUFTLENBQUM7Z0JBQUVqQixJQUFJYyxHQUFHUCxNQUFNO1lBQUM7WUFDbEUsSUFBSVMsUUFBUSxNQUFNO2dCQUNqQixNQUFNLElBQUkzQixTQUFTRSxLQUFLSyxNQUFNLENBQUNDLFVBQVU7WUFDMUM7WUFFQSxJQUFJLENBQUNtQixLQUFLRSx5QkFBeUIsSUFBSSxDQUFFLE1BQU0sSUFBSSxDQUFDTCxXQUFXLENBQUNNLGVBQWUsQ0FBQ0osS0FBTTtnQkFDckYsTUFBTSxJQUFJMUIsU0FBU0UsS0FBS0ssTUFBTSxDQUFDTyxZQUFZO1lBQzVDO1lBRUEsTUFBTWlCLE9BQU8sTUFBTSxJQUFJLENBQUNULGVBQWUsQ0FBQ00sU0FBUyxDQUFDO2dCQUFFakIsSUFBSWMsR0FBR0wsTUFBTTtZQUFDO1lBQ2xFLElBQUlXLFFBQVEsTUFBTTtnQkFDakIsTUFBTSxJQUFJL0IsU0FBU0UsS0FBS0ssTUFBTSxDQUFDSyxVQUFVO1lBQzFDO1lBRUEsTUFBTSxJQUFJLENBQUNZLFdBQVcsQ0FBQ1EsUUFBUSxDQUFDRCxLQUFLcEIsRUFBRSxFQUFFZ0IsS0FBS2hCLEVBQUUsRUFBRWU7UUFDbkQsU0F2QlFKLGtCQUFBQSxzQkFHQUMsa0JBQUFBLHNCQUVBQyxjQUFBQTtJQW1CVDtBQUNEOzs7MkJBMUJhRjsyQkFHQUMifQ==