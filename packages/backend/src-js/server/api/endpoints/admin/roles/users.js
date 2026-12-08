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
import { Endpoint } from "../../../endpoint-base.js";
import { QueryService } from "../../../../../core/QueryService.js";
import { DI } from "../../../../../di-symbols.js";
import { UserEntityService } from "../../../../../core/entities/UserEntityService.js";
import { IdService } from "../../../../../core/IdService.js";
import { ApiError } from "../../../error.js";
export const meta = {
    tags: [
        'admin',
        'role',
        'users'
    ],
    requireCredential: false,
    requireModerator: true,
    kind: 'read:admin:roles',
    errors: {
        noSuchRole: {
            message: 'No such role.',
            code: 'NO_SUCH_ROLE',
            id: '224eff5e-2488-4b18-b3e7-f50d94421648'
        }
    },
    res: {
        type: 'array',
        items: {
            type: 'object',
            properties: {
                id: {
                    type: 'string',
                    format: 'misskey:id'
                },
                createdAt: {
                    type: 'string',
                    format: 'date-time'
                },
                user: {
                    ref: 'UserDetailed'
                },
                expiresAt: {
                    type: 'string',
                    format: 'date-time',
                    nullable: true
                }
            },
            required: [
                'id',
                'createdAt',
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
    idService;
    constructor(rolesRepository, roleAssignmentsRepository, queryService, userEntityService, idService){
        super(meta, paramDef, async (ps, me)=>{
            const role = await this.rolesRepository.findOneBy({
                id: ps.roleId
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
                    createdAt: this.idService.parse(assign.id).date.toISOString(),
                    user: _userMap.get(assign.userId) ?? await this.userEntityService.pack(assign.user, me, {
                        schema: 'UserDetailed'
                    }),
                    expiresAt: assign.expiresAt?.toISOString() ?? null
                })));
        }), this.rolesRepository = rolesRepository, this.roleAssignmentsRepository = roleAssignmentsRepository, this.queryService = queryService, this.userEntityService = userEntityService, this.idService = idService;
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
        typeof UserEntityService === "undefined" ? Object : UserEntityService,
        typeof IdService === "undefined" ? Object : IdService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9hZG1pbi9yb2xlcy91c2Vycy50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0LCBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHsgQnJhY2tldHMgfSBmcm9tICd0eXBlb3JtJztcbmltcG9ydCB0eXBlIHsgUm9sZUFzc2lnbm1lbnRzUmVwb3NpdG9yeSwgUm9sZXNSZXBvc2l0b3J5IH0gZnJvbSAnQC9tb2RlbHMvXy5qcyc7XG5pbXBvcnQgeyBFbmRwb2ludCB9IGZyb20gJ0Avc2VydmVyL2FwaS9lbmRwb2ludC1iYXNlLmpzJztcbmltcG9ydCB7IFF1ZXJ5U2VydmljZSB9IGZyb20gJ0AvY29yZS9RdWVyeVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuaW1wb3J0IHsgVXNlckVudGl0eVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvZW50aXRpZXMvVXNlckVudGl0eVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgSWRTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL0lkU2VydmljZS5qcyc7XG5pbXBvcnQgeyBBcGlFcnJvciB9IGZyb20gJy4uLy4uLy4uL2Vycm9yLmpzJztcblxuZXhwb3J0IGNvbnN0IG1ldGEgPSB7XG5cdHRhZ3M6IFsnYWRtaW4nLCAncm9sZScsICd1c2VycyddLFxuXG5cdHJlcXVpcmVDcmVkZW50aWFsOiBmYWxzZSxcblx0cmVxdWlyZU1vZGVyYXRvcjogdHJ1ZSxcblx0a2luZDogJ3JlYWQ6YWRtaW46cm9sZXMnLFxuXG5cdGVycm9yczoge1xuXHRcdG5vU3VjaFJvbGU6IHtcblx0XHRcdG1lc3NhZ2U6ICdObyBzdWNoIHJvbGUuJyxcblx0XHRcdGNvZGU6ICdOT19TVUNIX1JPTEUnLFxuXHRcdFx0aWQ6ICcyMjRlZmY1ZS0yNDg4LTRiMTgtYjNlNy1mNTBkOTQ0MjE2NDgnLFxuXHRcdH0sXG5cdH0sXG5cblx0cmVzOiB7XG5cdFx0dHlwZTogJ2FycmF5Jyxcblx0XHRpdGVtczoge1xuXHRcdFx0dHlwZTogJ29iamVjdCcsXG5cdFx0XHRwcm9wZXJ0aWVzOiB7XG5cdFx0XHRcdGlkOiB7IHR5cGU6ICdzdHJpbmcnLCBmb3JtYXQ6ICdtaXNza2V5OmlkJyB9LFxuXHRcdFx0XHRjcmVhdGVkQXQ6IHsgdHlwZTogJ3N0cmluZycsIGZvcm1hdDogJ2RhdGUtdGltZScgfSxcblx0XHRcdFx0dXNlcjogeyByZWY6ICdVc2VyRGV0YWlsZWQnIH0sXG5cdFx0XHRcdGV4cGlyZXNBdDogeyB0eXBlOiAnc3RyaW5nJywgZm9ybWF0OiAnZGF0ZS10aW1lJywgbnVsbGFibGU6IHRydWUgfSxcblx0XHRcdH0sXG5cdFx0XHRyZXF1aXJlZDogWydpZCcsICdjcmVhdGVkQXQnLCAndXNlciddLFxuXHRcdH0sXG5cdH0sXG59IGFzIGNvbnN0O1xuXG5leHBvcnQgY29uc3QgcGFyYW1EZWYgPSB7XG5cdHR5cGU6ICdvYmplY3QnLFxuXHRwcm9wZXJ0aWVzOiB7XG5cdFx0cm9sZUlkOiB7IHR5cGU6ICdzdHJpbmcnLCBmb3JtYXQ6ICdtaXNza2V5OmlkJyB9LFxuXHRcdHNpbmNlSWQ6IHsgdHlwZTogJ3N0cmluZycsIGZvcm1hdDogJ21pc3NrZXk6aWQnIH0sXG5cdFx0dW50aWxJZDogeyB0eXBlOiAnc3RyaW5nJywgZm9ybWF0OiAnbWlzc2tleTppZCcgfSxcblx0XHRzaW5jZURhdGU6IHsgdHlwZTogJ2ludGVnZXInIH0sXG5cdFx0dW50aWxEYXRlOiB7IHR5cGU6ICdpbnRlZ2VyJyB9LFxuXHRcdGxpbWl0OiB7IHR5cGU6ICdpbnRlZ2VyJywgbWluaW11bTogMSwgbWF4aW11bTogMTAwLCBkZWZhdWx0OiAxMCB9LFxuXHR9LFxuXHRyZXF1aXJlZDogWydyb2xlSWQnXSxcbn0gYXMgY29uc3Q7XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBkZWZhdWx0IGNsYXNzIGV4dGVuZHMgRW5kcG9pbnQ8dHlwZW9mIG1ldGEsIHR5cGVvZiBwYXJhbURlZj4geyAvLyBlc2xpbnQtZGlzYWJsZS1saW5lIGltcG9ydC9uby1kZWZhdWx0LWV4cG9ydFxuXHRjb25zdHJ1Y3Rvcihcblx0XHRASW5qZWN0KERJLnJvbGVzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIHJvbGVzUmVwb3NpdG9yeTogUm9sZXNSZXBvc2l0b3J5LFxuXG5cdFx0QEluamVjdChESS5yb2xlQXNzaWdubWVudHNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgcm9sZUFzc2lnbm1lbnRzUmVwb3NpdG9yeTogUm9sZUFzc2lnbm1lbnRzUmVwb3NpdG9yeSxcblxuXHRcdHByaXZhdGUgcXVlcnlTZXJ2aWNlOiBRdWVyeVNlcnZpY2UsXG5cdFx0cHJpdmF0ZSB1c2VyRW50aXR5U2VydmljZTogVXNlckVudGl0eVNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBpZFNlcnZpY2U6IElkU2VydmljZSxcblx0KSB7XG5cdFx0c3VwZXIobWV0YSwgcGFyYW1EZWYsIGFzeW5jIChwcywgbWUpID0+IHtcblx0XHRcdGNvbnN0IHJvbGUgPSBhd2FpdCB0aGlzLnJvbGVzUmVwb3NpdG9yeS5maW5kT25lQnkoe1xuXHRcdFx0XHRpZDogcHMucm9sZUlkLFxuXHRcdFx0fSk7XG5cblx0XHRcdGlmIChyb2xlID09IG51bGwpIHtcblx0XHRcdFx0dGhyb3cgbmV3IEFwaUVycm9yKG1ldGEuZXJyb3JzLm5vU3VjaFJvbGUpO1xuXHRcdFx0fVxuXG5cdFx0XHRjb25zdCBxdWVyeSA9IHRoaXMucXVlcnlTZXJ2aWNlLm1ha2VQYWdpbmF0aW9uUXVlcnkodGhpcy5yb2xlQXNzaWdubWVudHNSZXBvc2l0b3J5LmNyZWF0ZVF1ZXJ5QnVpbGRlcignYXNzaWduJyksIHBzLnNpbmNlSWQsIHBzLnVudGlsSWQsIHBzLnNpbmNlRGF0ZSwgcHMudW50aWxEYXRlKVxuXHRcdFx0XHQuYW5kV2hlcmUoJ2Fzc2lnbi5yb2xlSWQgPSA6cm9sZUlkJywgeyByb2xlSWQ6IHJvbGUuaWQgfSlcblx0XHRcdFx0LmFuZFdoZXJlKG5ldyBCcmFja2V0cyhxYiA9PiB7XG5cdFx0XHRcdFx0cWJcblx0XHRcdFx0XHRcdC53aGVyZSgnYXNzaWduLmV4cGlyZXNBdCBJUyBOVUxMJylcblx0XHRcdFx0XHRcdC5vcldoZXJlKCdhc3NpZ24uZXhwaXJlc0F0ID4gOm5vdycsIHsgbm93OiBuZXcgRGF0ZSgpIH0pO1xuXHRcdFx0XHR9KSlcblx0XHRcdFx0LmlubmVySm9pbkFuZFNlbGVjdCgnYXNzaWduLnVzZXInLCAndXNlcicpO1xuXG5cdFx0XHRjb25zdCBhc3NpZ25zID0gYXdhaXQgcXVlcnlcblx0XHRcdFx0LmxpbWl0KHBzLmxpbWl0KVxuXHRcdFx0XHQuZ2V0TWFueSgpO1xuXG5cdFx0XHRjb25zdCBfdXNlcnMgPSBhc3NpZ25zLm1hcCgoeyB1c2VyLCB1c2VySWQgfSkgPT4gdXNlciA/PyB1c2VySWQpO1xuXHRcdFx0Y29uc3QgX3VzZXJNYXAgPSBhd2FpdCB0aGlzLnVzZXJFbnRpdHlTZXJ2aWNlLnBhY2tNYW55KF91c2VycywgbWUsIHsgc2NoZW1hOiAnVXNlckRldGFpbGVkJyB9KVxuXHRcdFx0XHQudGhlbih1c2VycyA9PiBuZXcgTWFwKHVzZXJzLm1hcCh1ID0+IFt1LmlkLCB1XSkpKTtcblx0XHRcdHJldHVybiBhd2FpdCBQcm9taXNlLmFsbChhc3NpZ25zLm1hcChhc3luYyBhc3NpZ24gPT4gKHtcblx0XHRcdFx0aWQ6IGFzc2lnbi5pZCxcblx0XHRcdFx0Y3JlYXRlZEF0OiB0aGlzLmlkU2VydmljZS5wYXJzZShhc3NpZ24uaWQpLmRhdGUudG9JU09TdHJpbmcoKSxcblx0XHRcdFx0dXNlcjogX3VzZXJNYXAuZ2V0KGFzc2lnbi51c2VySWQpID8/IGF3YWl0IHRoaXMudXNlckVudGl0eVNlcnZpY2UucGFjayhhc3NpZ24udXNlciEsIG1lLCB7IHNjaGVtYTogJ1VzZXJEZXRhaWxlZCcgfSksXG5cdFx0XHRcdGV4cGlyZXNBdDogYXNzaWduLmV4cGlyZXNBdD8udG9JU09TdHJpbmcoKSA/PyBudWxsLFxuXHRcdFx0fSkpKTtcblx0XHR9KTtcblx0fVxufVxuIl0sIm5hbWVzIjpbIkluamVjdCIsIkluamVjdGFibGUiLCJCcmFja2V0cyIsIkVuZHBvaW50IiwiUXVlcnlTZXJ2aWNlIiwiREkiLCJVc2VyRW50aXR5U2VydmljZSIsIklkU2VydmljZSIsIkFwaUVycm9yIiwibWV0YSIsInRhZ3MiLCJyZXF1aXJlQ3JlZGVudGlhbCIsInJlcXVpcmVNb2RlcmF0b3IiLCJraW5kIiwiZXJyb3JzIiwibm9TdWNoUm9sZSIsIm1lc3NhZ2UiLCJjb2RlIiwiaWQiLCJyZXMiLCJ0eXBlIiwiaXRlbXMiLCJwcm9wZXJ0aWVzIiwiZm9ybWF0IiwiY3JlYXRlZEF0IiwidXNlciIsInJlZiIsImV4cGlyZXNBdCIsIm51bGxhYmxlIiwicmVxdWlyZWQiLCJwYXJhbURlZiIsInJvbGVJZCIsInNpbmNlSWQiLCJ1bnRpbElkIiwic2luY2VEYXRlIiwidW50aWxEYXRlIiwibGltaXQiLCJtaW5pbXVtIiwibWF4aW11bSIsImRlZmF1bHQiLCJyb2xlc1JlcG9zaXRvcnkiLCJyb2xlQXNzaWdubWVudHNSZXBvc2l0b3J5IiwicXVlcnlTZXJ2aWNlIiwidXNlckVudGl0eVNlcnZpY2UiLCJpZFNlcnZpY2UiLCJwcyIsIm1lIiwicm9sZSIsImZpbmRPbmVCeSIsInF1ZXJ5IiwibWFrZVBhZ2luYXRpb25RdWVyeSIsImNyZWF0ZVF1ZXJ5QnVpbGRlciIsImFuZFdoZXJlIiwicWIiLCJ3aGVyZSIsIm9yV2hlcmUiLCJub3ciLCJEYXRlIiwiaW5uZXJKb2luQW5kU2VsZWN0IiwiYXNzaWducyIsImdldE1hbnkiLCJfdXNlcnMiLCJtYXAiLCJ1c2VySWQiLCJfdXNlck1hcCIsInBhY2tNYW55Iiwic2NoZW1hIiwidGhlbiIsInVzZXJzIiwiTWFwIiwidSIsIlByb21pc2UiLCJhbGwiLCJhc3NpZ24iLCJwYXJzZSIsImRhdGUiLCJ0b0lTT1N0cmluZyIsImdldCIsInBhY2siXSwibWFwcGluZ3MiOiI7Ozs7Ozs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBU0EsTUFBTSxFQUFFQyxVQUFVLFFBQVEsaUJBQWlCO0FBQ3BELFNBQVNDLFFBQVEsUUFBUSxVQUFVO0FBRW5DLFNBQVNDLFFBQVEsUUFBUSw0QkFBZ0M7QUFDekQsU0FBU0MsWUFBWSxRQUFRLHNDQUF5QjtBQUN0RCxTQUFTQyxFQUFFLFFBQVEsK0JBQWtCO0FBQ3JDLFNBQVNDLGlCQUFpQixRQUFRLG9EQUF1QztBQUN6RSxTQUFTQyxTQUFTLFFBQVEsbUNBQXNCO0FBQ2hELFNBQVNDLFFBQVEsUUFBUSxvQkFBb0I7QUFFN0MsT0FBTyxNQUFNQyxPQUFPO0lBQ25CQyxNQUFNO1FBQUM7UUFBUztRQUFRO0tBQVE7SUFFaENDLG1CQUFtQjtJQUNuQkMsa0JBQWtCO0lBQ2xCQyxNQUFNO0lBRU5DLFFBQVE7UUFDUEMsWUFBWTtZQUNYQyxTQUFTO1lBQ1RDLE1BQU07WUFDTkMsSUFBSTtRQUNMO0lBQ0Q7SUFFQUMsS0FBSztRQUNKQyxNQUFNO1FBQ05DLE9BQU87WUFDTkQsTUFBTTtZQUNORSxZQUFZO2dCQUNYSixJQUFJO29CQUFFRSxNQUFNO29CQUFVRyxRQUFRO2dCQUFhO2dCQUMzQ0MsV0FBVztvQkFBRUosTUFBTTtvQkFBVUcsUUFBUTtnQkFBWTtnQkFDakRFLE1BQU07b0JBQUVDLEtBQUs7Z0JBQWU7Z0JBQzVCQyxXQUFXO29CQUFFUCxNQUFNO29CQUFVRyxRQUFRO29CQUFhSyxVQUFVO2dCQUFLO1lBQ2xFO1lBQ0FDLFVBQVU7Z0JBQUM7Z0JBQU07Z0JBQWE7YUFBTztRQUN0QztJQUNEO0FBQ0QsRUFBVztBQUVYLE9BQU8sTUFBTUMsV0FBVztJQUN2QlYsTUFBTTtJQUNORSxZQUFZO1FBQ1hTLFFBQVE7WUFBRVgsTUFBTTtZQUFVRyxRQUFRO1FBQWE7UUFDL0NTLFNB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