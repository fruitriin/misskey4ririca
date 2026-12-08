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
import { Brackets } from "typeorm";
import { Endpoint } from "../../endpoint-base.js";
import { QueryService } from "../../../../core/QueryService.js";
import { DI } from "../../../../di-symbols.js";
import { UserEntityService } from "../../../../core/entities/UserEntityService.js";
import { ApiError } from "../../error.js";
export const meta = {
    tags: [
        'role',
        'users'
    ],
    requireCredential: false,
    errors: {
        noSuchRole: {
            message: 'No such role.',
            code: 'NO_SUCH_ROLE',
            id: '30aaaee3-4792-48dc-ab0d-cf501a575ac5'
        }
    },
    res: {
        type: 'array',
        items: {
            type: 'object',
            nullable: false,
            properties: {
                id: {
                    type: 'string',
                    format: 'misskey:id'
                },
                user: {
                    type: 'object',
                    ref: 'UserDetailed'
                }
            },
            required: [
                'id',
                'user'
            ]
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
        sinceId: {
            type: 'string',
            format: 'misskey:id'
        },
        untilId: {
            type: 'string',
            format: 'misskey:id'
        },
        sinceDate: {
            type: 'integer'
        },
        untilDate: {
            type: 'integer'
        },
        limit: {
            type: 'integer',
            minimum: 1,
            maximum: 100,
            default: 10
        }
    },
    required: [
        'roleId'
    ]
};
export default class _class extends Endpoint {
    rolesRepository;
    roleAssignmentsRepository;
    queryService;
    userEntityService;
    constructor(rolesRepository, roleAssignmentsRepository, queryService, userEntityService){
        super(meta, paramDef, async (ps, me)=>{
            const role = await this.rolesRepository.findOneBy({
                id: ps.roleId,
                isPublic: true,
                isExplorable: true
            });
            if (role == null) {
                throw new ApiError(meta.errors.noSuchRole);
            }
            const query = this.queryService.makePaginationQuery(this.roleAssignmentsRepository.createQueryBuilder('assign'), ps.sinceId, ps.untilId, ps.sinceDate, ps.untilDate).andWhere('assign.roleId = :roleId', {
                roleId: role.id
            }).andWhere(new Brackets((qb)=>{
                qb.where('assign.expiresAt IS NULL').orWhere('assign.expiresAt > :now', {
                    now: new Date()
                });
            })).innerJoinAndSelect('assign.user', 'user');
            const assigns = await query.limit(ps.limit).getMany();
            const _users = assigns.map(({ user, userId })=>user ?? userId);
            const _userMap = await this.userEntityService.packMany(_users, me, {
                schema: 'UserDetailed'
            }).then((users)=>new Map(users.map((u)=>[
                        u.id,
                        u
                    ])));
            return await Promise.all(assigns.map(async (assign)=>({
                    id: assign.id,
                    user: _userMap.get(assign.userId) ?? await this.userEntityService.pack(assign.user, me, {
                        schema: 'UserDetailed'
                    })
                })));
        }), this.rolesRepository = rolesRepository, this.roleAssignmentsRepository = roleAssignmentsRepository, this.queryService = queryService, this.userEntityService = userEntityService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.rolesRepository)),
    _ts_param(1, Inject(DI.roleAssignmentsRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof RolesRepository === "undefined" ? Object : RolesRepository,
        typeof RoleAssignmentsRepository === "undefined" ? Object : RoleAssignmentsRepository,
        typeof QueryService === "undefined" ? Object : QueryService,
        typeof UserEntityService === "undefined" ? Object : UserEntityService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9yb2xlcy91c2Vycy50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0LCBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHsgQnJhY2tldHMgfSBmcm9tICd0eXBlb3JtJztcbmltcG9ydCB0eXBlIHsgUm9sZUFzc2lnbm1lbnRzUmVwb3NpdG9yeSwgUm9sZXNSZXBvc2l0b3J5IH0gZnJvbSAnQC9tb2RlbHMvXy5qcyc7XG5pbXBvcnQgeyBFbmRwb2ludCB9IGZyb20gJ0Avc2VydmVyL2FwaS9lbmRwb2ludC1iYXNlLmpzJztcbmltcG9ydCB7IFF1ZXJ5U2VydmljZSB9IGZyb20gJ0AvY29yZS9RdWVyeVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuaW1wb3J0IHsgVXNlckVudGl0eVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvZW50aXRpZXMvVXNlckVudGl0eVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgQXBpRXJyb3IgfSBmcm9tICcuLi8uLi9lcnJvci5qcyc7XG5cbmV4cG9ydCBjb25zdCBtZXRhID0ge1xuXHR0YWdzOiBbJ3JvbGUnLCAndXNlcnMnXSxcblxuXHRyZXF1aXJlQ3JlZGVudGlhbDogZmFsc2UsXG5cblx0ZXJyb3JzOiB7XG5cdFx0bm9TdWNoUm9sZToge1xuXHRcdFx0bWVzc2FnZTogJ05vIHN1Y2ggcm9sZS4nLFxuXHRcdFx0Y29kZTogJ05PX1NVQ0hfUk9MRScsXG5cdFx0XHRpZDogJzMwYWFhZWUzLTQ3OTItNDhkYy1hYjBkLWNmNTAxYTU3NWFjNScsXG5cdFx0fSxcblx0fSxcblxuXHRyZXM6IHtcblx0XHR0eXBlOiAnYXJyYXknLFxuXHRcdGl0ZW1zOiB7XG5cdFx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRcdG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdHByb3BlcnRpZXM6IHtcblx0XHRcdFx0aWQ6IHtcblx0XHRcdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdFx0XHRmb3JtYXQ6ICdtaXNza2V5OmlkJyxcblx0XHRcdFx0fSxcblx0XHRcdFx0dXNlcjoge1xuXHRcdFx0XHRcdHR5cGU6ICdvYmplY3QnLFxuXHRcdFx0XHRcdHJlZjogJ1VzZXJEZXRhaWxlZCcsXG5cdFx0XHRcdH0sXG5cdFx0XHR9LFxuXHRcdFx0cmVxdWlyZWQ6IFsnaWQnLCAndXNlciddLFxuXHRcdH0sXG5cdH0sXG59IGFzIGNvbnN0O1xuXG5leHBvcnQgY29uc3QgcGFyYW1EZWYgPSB7XG5cdHR5cGU6ICdvYmplY3QnLFxuXHRwcm9wZXJ0aWVzOiB7XG5cdFx0cm9sZUlkOiB7IHR5cGU6ICdzdHJpbmcnLCBmb3JtYXQ6ICdtaXNza2V5OmlkJyB9LFxuXHRcdHNpbmNlSWQ6IHsgdHlwZTogJ3N0cmluZycsIGZvcm1hdDogJ21pc3NrZXk6aWQnIH0sXG5cdFx0dW50aWxJZDogeyB0eXBlOiAnc3RyaW5nJywgZm9ybWF0OiAnbWlzc2tleTppZCcgfSxcblx0XHRzaW5jZURhdGU6IHsgdHlwZTogJ2ludGVnZXInIH0sXG5cdFx0dW50aWxEYXRlOiB7IHR5cGU6ICdpbnRlZ2VyJyB9LFxuXHRcdGxpbWl0OiB7IHR5cGU6ICdpbnRlZ2VyJywgbWluaW11bTogMSwgbWF4aW11bTogMTAwLCBkZWZhdWx0OiAxMCB9LFxuXHR9LFxuXHRyZXF1aXJlZDogWydyb2xlSWQnXSxcbn0gYXMgY29uc3Q7XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBkZWZhdWx0IGNsYXNzIGV4dGVuZHMgRW5kcG9pbnQ8dHlwZW9mIG1ldGEsIHR5cGVvZiBwYXJhbURlZj4geyAvLyBlc2xpbnQtZGlzYWJsZS1saW5lIGltcG9ydC9uby1kZWZhdWx0LWV4cG9ydFxuXHRjb25zdHJ1Y3Rvcihcblx0XHRASW5qZWN0KERJLnJvbGVzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIHJvbGVzUmVwb3NpdG9yeTogUm9sZXNSZXBvc2l0b3J5LFxuXG5cdFx0QEluamVjdChESS5yb2xlQXNzaWdubWVudHNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgcm9sZUFzc2lnbm1lbnRzUmVwb3NpdG9yeTogUm9sZUFzc2lnbm1lbnRzUmVwb3NpdG9yeSxcblxuXHRcdHByaXZhdGUgcXVlcnlTZXJ2aWNlOiBRdWVyeVNlcnZpY2UsXG5cdFx0cHJpdmF0ZSB1c2VyRW50aXR5U2VydmljZTogVXNlckVudGl0eVNlcnZpY2UsXG5cdCkge1xuXHRcdHN1cGVyKG1ldGEsIHBhcmFtRGVmLCBhc3luYyAocHMsIG1lKSA9PiB7XG5cdFx0XHRjb25zdCByb2xlID0gYXdhaXQgdGhpcy5yb2xlc1JlcG9zaXRvcnkuZmluZE9uZUJ5KHtcblx0XHRcdFx0aWQ6IHBzLnJvbGVJZCxcblx0XHRcdFx0aXNQdWJsaWM6IHRydWUsXG5cdFx0XHRcdGlzRXhwbG9yYWJsZTogdHJ1ZSxcblx0XHRcdH0pO1xuXG5cdFx0XHRpZiAocm9sZSA9PSBudWxsKSB7XG5cdFx0XHRcdHRocm93IG5ldyBBcGlFcnJvcihtZXRhLmVycm9ycy5ub1N1Y2hSb2xlKTtcblx0XHRcdH1cblxuXHRcdFx0Y29uc3QgcXVlcnkgPSB0aGlzLnF1ZXJ5U2VydmljZS5tYWtlUGFnaW5hdGlvblF1ZXJ5KHRoaXMucm9sZUFzc2lnbm1lbnRzUmVwb3NpdG9yeS5jcmVhdGVRdWVyeUJ1aWxkZXIoJ2Fzc2lnbicpLCBwcy5zaW5jZUlkLCBwcy51bnRpbElkLCBwcy5zaW5jZURhdGUsIHBzLnVudGlsRGF0ZSlcblx0XHRcdFx0LmFuZFdoZXJlKCdhc3NpZ24ucm9sZUlkID0gOnJvbGVJZCcsIHsgcm9sZUlkOiByb2xlLmlkIH0pXG5cdFx0XHRcdC5hbmRXaGVyZShuZXcgQnJhY2tldHMocWIgPT4ge1xuXHRcdFx0XHRcdHFiXG5cdFx0XHRcdFx0XHQud2hlcmUoJ2Fzc2lnbi5leHBpcmVzQXQgSVMgTlVMTCcpXG5cdFx0XHRcdFx0XHQub3JXaGVyZSgnYXNzaWduLmV4cGlyZXNBdCA+IDpub3cnLCB7IG5vdzogbmV3IERhdGUoKSB9KTtcblx0XHRcdFx0fSkpXG5cdFx0XHRcdC5pbm5lckpvaW5BbmRTZWxlY3QoJ2Fzc2lnbi51c2VyJywgJ3VzZXInKTtcblxuXHRcdFx0Y29uc3QgYXNzaWducyA9IGF3YWl0IHF1ZXJ5XG5cdFx0XHRcdC5saW1pdChwcy5saW1pdClcblx0XHRcdFx0LmdldE1hbnkoKTtcblxuXHRcdFx0Y29uc3QgX3VzZXJzID0gYXNzaWducy5tYXAoKHsgdXNlciwgdXNlcklkIH0pID0+IHVzZXIgPz8gdXNlcklkKTtcblx0XHRcdGNvbnN0IF91c2VyTWFwID0gYXdhaXQgdGhpcy51c2VyRW50aXR5U2VydmljZS5wYWNrTWFueShfdXNlcnMsIG1lLCB7IHNjaGVtYTogJ1VzZXJEZXRhaWxlZCcgfSlcblx0XHRcdFx0LnRoZW4odXNlcnMgPT4gbmV3IE1hcCh1c2Vycy5tYXAodSA9PiBbdS5pZCwgdV0pKSk7XG5cdFx0XHRyZXR1cm4gYXdhaXQgUHJvbWlzZS5hbGwoYXNzaWducy5tYXAoYXN5bmMgYXNzaWduID0+ICh7XG5cdFx0XHRcdGlkOiBhc3NpZ24uaWQsXG5cdFx0XHRcdHVzZXI6IF91c2VyTWFwLmdldChhc3NpZ24udXNlcklkKSA/PyBhd2FpdCB0aGlzLnVzZXJFbnRpdHlTZXJ2aWNlLnBhY2soYXNzaWduLnVzZXIhLCBtZSwgeyBzY2hlbWE6ICdVc2VyRGV0YWlsZWQnIH0pLFxuXHRcdFx0fSkpKTtcblx0XHR9KTtcblx0fVxufVxuIl0sIm5hbWVzIjpbIkluamVjdCIsIkluamVjdGFibGUiLCJCcmFja2V0cyIsIkVuZHBvaW50IiwiUXVlcnlTZXJ2aWNlIiwiREkiLCJVc2VyRW50aXR5U2VydmljZSIsIkFwaUVycm9yIiwibWV0YSIsInRhZ3MiLCJyZXF1aXJlQ3JlZGVudGlhbCIsImVycm9ycyIsIm5vU3VjaFJvbGUiLCJtZXNzYWdlIiwiY29kZSIsImlkIiwicmVzIiwidHlwZSIsIml0ZW1zIiwibnVsbGFibGUiLCJwcm9wZXJ0aWVzIiwiZm9ybWF0IiwidXNlciIsInJlZiIsInJlcXVpcmVkIiwicGFyYW1EZWYiLCJyb2xlSWQiLCJzaW5jZUlkIiwidW50aWxJZCIsInNpbmNlRGF0ZSIsInVudGlsRGF0ZSIsImxpbWl0IiwibWluaW11bSIsIm1heGltdW0iLCJkZWZhdWx0Iiwicm9sZXNSZXBvc2l0b3J5Iiwicm9sZUFzc2lnbm1lbnRzUmVwb3NpdG9yeSIsInF1ZXJ5U2VydmljZSIsInVzZXJFbnRpdHlTZXJ2aWNlIiwicHMiLCJtZSIsInJvbGUiLCJmaW5kT25lQnkiLCJpc1B1YmxpYyIsImlzRXhwbG9yYWJsZSIsInF1ZXJ5IiwibWFrZVBhZ2luYXRpb25RdWVyeSIsImNyZWF0ZVF1ZXJ5QnVpbGRlciIsImFuZFdoZXJlIiwicWIiLCJ3aGVyZSIsIm9yV2hlcmUiLCJub3ciLCJEYXRlIiwiaW5uZXJKb2luQW5kU2VsZWN0IiwiYXNzaWducyIsImdldE1hbnkiLCJfdXNlcnMiLCJtYXAiLCJ1c2VySWQiLCJfdXNlck1hcCIsInBhY2tNYW55Iiwic2NoZW1hIiwidGhlbiIsInVzZXJzIiwiTWFwIiwidSIsIlByb21pc2UiLCJhbGwiLCJhc3NpZ24iLCJnZXQiLCJwYWNrIl0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLE1BQU0sRUFBRUMsVUFBVSxRQUFRLGlCQUFpQjtBQUNwRCxTQUFTQyxRQUFRLFFBQVEsVUFBVTtBQUVuQyxTQUFTQyxRQUFRLFFBQVEseUJBQWdDO0FBQ3pELFNBQVNDLFlBQVksUUFBUSxtQ0FBeUI7QUFDdEQsU0FBU0MsRUFBRSxRQUFRLDRCQUFrQjtBQUNyQyxTQUFTQyxpQkFBaUIsUUFBUSxpREFBdUM7QUFDekUsU0FBU0MsUUFBUSxRQUFRLGlCQUFpQjtBQUUxQyxPQUFPLE1BQU1DLE9BQU87SUFDbkJDLE1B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