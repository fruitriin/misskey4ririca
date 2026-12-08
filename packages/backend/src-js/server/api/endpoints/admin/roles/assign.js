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
            id: '6503c040-6af4-4ed9-bf07-f2dd16678eab'
        },
        noSuchUser: {
            message: 'No such user.',
            code: 'NO_SUCH_USER',
            id: '558ea170-f653-4700-94d0-5a818371d0df'
        },
        accessDenied: {
            message: 'Only administrators can edit members of the role.',
            code: 'ACCESS_DENIED',
            id: '25b5bc31-dc79-4ebd-9bd2-c84978fd052c'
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
        },
        expiresAt: {
            type: 'integer',
            nullable: true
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
            if (ps.expiresAt && ps.expiresAt <= Date.now()) {
                return;
            }
            await this.roleService.assign(user.id, role.id, ps.expiresAt ? new Date(ps.expiresAt) : null, me);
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

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9hZG1pbi9yb2xlcy9hc3NpZ24udHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEluamVjdCwgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB7IEVuZHBvaW50IH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL2VuZHBvaW50LWJhc2UuanMnO1xuaW1wb3J0IHR5cGUgeyBSb2xlc1JlcG9zaXRvcnksIFVzZXJzUmVwb3NpdG9yeSB9IGZyb20gJ0AvbW9kZWxzL18uanMnO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuaW1wb3J0IHsgQXBpRXJyb3IgfSBmcm9tICdAL3NlcnZlci9hcGkvZXJyb3IuanMnO1xuaW1wb3J0IHsgUm9sZVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvUm9sZVNlcnZpY2UuanMnO1xuXG5leHBvcnQgY29uc3QgbWV0YSA9IHtcblx0dGFnczogWydhZG1pbicsICdyb2xlJ10sXG5cblx0cmVxdWlyZUNyZWRlbnRpYWw6IHRydWUsXG5cdHJlcXVpcmVNb2RlcmF0b3I6IHRydWUsXG5cdGtpbmQ6ICd3cml0ZTphZG1pbjpyb2xlcycsXG5cblx0ZXJyb3JzOiB7XG5cdFx0bm9TdWNoUm9sZToge1xuXHRcdFx0bWVzc2FnZTogJ05vIHN1Y2ggcm9sZS4nLFxuXHRcdFx0Y29kZTogJ05PX1NVQ0hfUk9MRScsXG5cdFx0XHRpZDogJzY1MDNjMDQwLTZhZjQtNGVkOS1iZjA3LWYyZGQxNjY3OGVhYicsXG5cdFx0fSxcblxuXHRcdG5vU3VjaFVzZXI6IHtcblx0XHRcdG1lc3NhZ2U6ICdObyBzdWNoIHVzZXIuJyxcblx0XHRcdGNvZGU6ICdOT19TVUNIX1VTRVInLFxuXHRcdFx0aWQ6ICc1NThlYTE3MC1mNjUzLTQ3MDAtOTRkMC01YTgxODM3MWQwZGYnLFxuXHRcdH0sXG5cblx0XHRhY2Nlc3NEZW5pZWQ6IHtcblx0XHRcdG1lc3NhZ2U6ICdPbmx5IGFkbWluaXN0cmF0b3JzIGNhbiBlZGl0IG1lbWJlcnMgb2YgdGhlIHJvbGUuJyxcblx0XHRcdGNvZGU6ICdBQ0NFU1NfREVOSUVEJyxcblx0XHRcdGlkOiAnMjViNWJjMzEtZGM3OS00ZWJkLTliZDItYzg0OTc4ZmQwNTJjJyxcblx0XHR9LFxuXHR9LFxufSBhcyBjb25zdDtcblxuZXhwb3J0IGNvbnN0IHBhcmFtRGVmID0ge1xuXHR0eXBlOiAnb2JqZWN0Jyxcblx0cHJvcGVydGllczoge1xuXHRcdHJvbGVJZDogeyB0eXBlOiAnc3RyaW5nJywgZm9ybWF0OiAnbWlzc2tleTppZCcgfSxcblx0XHR1c2VySWQ6IHsgdHlwZTogJ3N0cmluZycsIGZvcm1hdDogJ21pc3NrZXk6aWQnIH0sXG5cdFx0ZXhwaXJlc0F0OiB7XG5cdFx0XHR0eXBlOiAnaW50ZWdlcicsXG5cdFx0XHRudWxsYWJsZTogdHJ1ZSxcblx0XHR9LFxuXHR9LFxuXHRyZXF1aXJlZDogW1xuXHRcdCdyb2xlSWQnLFxuXHRcdCd1c2VySWQnLFxuXHRdLFxufSBhcyBjb25zdDtcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGRlZmF1bHQgY2xhc3MgZXh0ZW5kcyBFbmRwb2ludDx0eXBlb2YgbWV0YSwgdHlwZW9mIHBhcmFtRGVmPiB7IC8vIGVzbGludC1kaXNhYmxlLWxpbmUgaW1wb3J0L25vLWRlZmF1bHQtZXhwb3J0XG5cdGNvbnN0cnVjdG9yKFxuXHRcdEBJbmplY3QoREkudXNlcnNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgdXNlcnNSZXBvc2l0b3J5OiBVc2Vyc1JlcG9zaXRvcnksXG5cblx0XHRASW5qZWN0KERJLnJvbGVzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIHJvbGVzUmVwb3NpdG9yeTogUm9sZXNSZXBvc2l0b3J5LFxuXG5cdFx0cHJpdmF0ZSByb2xlU2VydmljZTogUm9sZVNlcnZpY2UsXG5cdCkge1xuXHRcdHN1cGVyKG1ldGEsIHBhcmFtRGVmLCBhc3luYyAocHMsIG1lKSA9PiB7XG5cdFx0XHRjb25zdCByb2xlID0gYXdhaXQgdGhpcy5yb2xlc1JlcG9zaXRvcnkuZmluZE9uZUJ5KHsgaWQ6IHBzLnJvbGVJZCB9KTtcblx0XHRcdGlmIChyb2xlID09IG51bGwpIHtcblx0XHRcdFx0dGhyb3cgbmV3IEFwaUVycm9yKG1ldGEuZXJyb3JzLm5vU3VjaFJvbGUpO1xuXHRcdFx0fVxuXG5cdFx0XHRpZiAoIXJvbGUuY2FuRWRpdE1lbWJlcnNCeU1vZGVyYXRvciAmJiAhKGF3YWl0IHRoaXMucm9sZVNlcnZpY2UuaXNBZG1pbmlzdHJhdG9yKG1lKSkpIHtcblx0XHRcdFx0dGhyb3cgbmV3IEFwaUVycm9yKG1ldGEuZXJyb3JzLmFjY2Vzc0RlbmllZCk7XG5cdFx0XHR9XG5cblx0XHRcdGNvbnN0IHVzZXIgPSBhd2FpdCB0aGlzLnVzZXJzUmVwb3NpdG9yeS5maW5kT25lQnkoeyBpZDogcHMudXNlcklkIH0pO1xuXHRcdFx0aWYgKHVzZXIgPT0gbnVsbCkge1xuXHRcdFx0XHR0aHJvdyBuZXcgQXBpRXJyb3IobWV0YS5lcnJvcnMubm9TdWNoVXNlcik7XG5cdFx0XHR9XG5cblx0XHRcdGlmIChwcy5leHBpcmVzQXQgJiYgcHMuZXhwaXJlc0F0IDw9IERhdGUubm93KCkpIHtcblx0XHRcdFx0cmV0dXJuO1xuXHRcdFx0fVxuXG5cdFx0XHRhd2FpdCB0aGlzLnJvbGVTZXJ2aWNlLmFzc2lnbih1c2VyLmlkLCByb2xlLmlkLCBwcy5leHBpcmVzQXQgPyBuZXcgRGF0ZShwcy5leHBpcmVzQXQpIDogbnVsbCwgbWUpO1xuXHRcdH0pO1xuXHR9XG59XG4iXSwibmFtZXMiOlsiSW5qZWN0IiwiSW5qZWN0YWJsZSIsIkVuZHBvaW50IiwiREkiLCJBcGlFcnJvciIsIlJvbGVTZXJ2aWNlIiwibWV0YSIsInRhZ3MiLCJyZXF1aXJlQ3JlZGVudGlhbCIsInJlcXVpcmVNb2RlcmF0b3IiLCJraW5kIiwiZXJyb3JzIiwibm9TdWNoUm9sZSIsIm1lc3NhZ2UiLCJjb2RlIiwiaWQiLCJub1N1Y2hVc2VyIiwiYWNjZXNzRGVuaWVkIiwicGFyYW1EZWYiLCJ0eXBlIiwicHJvcGVydGllcyIsInJvbGVJZCIsImZvcm1hdCIsInVzZXJJZCIsImV4cGlyZXNBdCIsIm51bGxhYmxlIiwicmVxdWlyZWQiLCJ1c2Vyc1JlcG9zaXRvcnkiLCJyb2xlc1JlcG9zaXRvcnkiLCJyb2xlU2VydmljZSIsInBzIiwibWUiLCJyb2xlIiwiZmluZE9uZUJ5IiwiY2FuRWRpdE1lbWJlcnNCeU1vZGVyYXRvciIsImlzQWRtaW5pc3RyYXRvciIsInVzZXIiLCJEYXRlIiwibm93IiwiYXNzaWduIl0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLE1BQU0sRUFBRUMsVUFBVSxRQUFRLGlCQUFpQjtBQUNwRCxTQUFTQyxRQUFRLFFBQVEsNEJBQWdDO0FBRXpELFNBQVNDLEVBQUUsUUFBUSwrQkFBa0I7QUFDckMsU0FBU0MsUUFBUSxRQUFRLG9CQUF3QjtBQUNqRCxTQUFTQyxXQUFXLFFBQVEscUNBQXdCO0FBRXBELE9BQU8sTUFBTUMsT0FBTztJQUNuQkMsTUFBTTtRQUFDO1FBQVM7S0FBTztJQUV2QkMsbUJBQW1CO0lBQ25CQyxrQkFBa0I7SUFDbEJDLE1BQU07SUFFTkMsUUFBUTtRQUNQQyxZQUFZO1lBQ1hDLFNBQVM7WUFDVEMsTUFBTTtZQUNOQyxJQUFJO1FBQ0w7UUFFQUMsWUFBWTtZQUNYSCxTQUFTO1lBQ1RDLE1BQU07WUFDTkMsSUFBSTtRQUNMO1FBRUFFLGNBQWM7WUFDYkosU0FBUztZQUNUQyxNQUFNO1lBQ05DLElBQUk7UUFDTDtJQUNEO0FBQ0QsRUFBVztBQUVYLE9BQU8sTUFBTUcsV0FBVztJQUN2QkMsTUFBTTtJQUNOQyxZQUFZO1FBQ1hDLFFBQVE7WUFBRUYsTUFBTTtZQUFVRyxRQUFRO1FBQWE7UUFDL0NDLFFBQVE7WUFBRUosTUFBTTtZQUFVRyxRQUFRO1FBQWE7UUFDL0NFLFdBQVc7WUFDVkwsTUFBTTtZQUNOTSxVQUFVO1FBQ1g7SUFDRDtJQUNBQyxVQUFVO1FBQ1Q7UUFDQTtLQUNBO0FBQ0YsRUFBVztBQUdYLGVBQWUscUJBQWN4Qjs7OztJQUM1QixZQUNDLEFBQ1F5QixlQUFnQyxFQUV4QyxBQUNRQyxlQUFnQyxFQUV4QyxBQUFRQyxXQUF3QixDQUMvQjtRQUNELEtBQUssQ0FBQ3ZCLE1BQU1ZLFVBQVUsT0FBT1ksSUFBSUM7WUFDaEMsTUFBTUMsT0FBTyxNQUFNLElBQUksQ0FBQ0osZUFBZSxDQUFDSyxTQUFTLENBQUM7Z0JBQUVsQixJQUFJZSxHQUFHVCxNQUFNO1lBQUM7WUFDbEUsSUFBSVcsUUFBUSxNQUFNO2dCQUNqQixNQUFNLElBQUk1QixTQUFTRSxLQUFLSyxNQUFNLENBQUNDLFVBQVU7WUFDMUM7WUFFQSxJQUFJLENBQUNvQixLQUFLRSx5QkFBeUIsSUFBSSxDQUFFLE1BQU0sSUFBSSxDQUFDTCxXQUFXLENBQUNNLGVBQWUsQ0FBQ0osS0FBTTtnQkFDckYsTUFBTSxJQUFJM0IsU0FBU0UsS0FBS0ssTUFBTSxDQUFDTSxZQUFZO1lBQzVDO1lBRUEsTUFBTW1CLE9BQU8sTUFBTSxJQUFJLENBQUNULGVBQWUsQ0FBQ00sU0FBUyxDQUFDO2dCQUFFbEIsSUFBSWUsR0FBR1AsTUFBTTtZQUFDO1lBQ2xFLElBQUlhLFFBQVEsTUFBTTtnQkFDakIsTUFBTSxJQUFJaEMsU0FBU0UsS0FBS0ssTUFBTSxDQUFDSyxVQUFVO1lBQzFDO1lBRUEsSUFBSWMsR0FBR04sU0FBUyxJQUFJTSxHQUFHTixTQUFTLElBQUlhLEtBQUtDLEdBQUcsSUFBSTtnQkFDL0M7WUFDRDtZQUVBLE1BQU0sSUFBSSxDQUFDVCxXQUFXLENBQUNVLE1BQU0sQ0FBQ0gsS0FBS3JCLEVBQUUsRUFBRWlCLEtBQUtqQixFQUFFLEVBQUVlLEdBQUdOLFNBQVMsR0FBRyxJQUFJYSxLQUFLUCxHQUFHTixTQUFTLElBQUksTUFBTU87UUFDL0YsU0EzQlFKLGtCQUFBQSxzQkFHQUMsa0JBQUFBLHNCQUVBQyxjQUFBQTtJQXVCVDtBQUNEOzs7MkJBOUJhRjsyQkFHQUMifQ==