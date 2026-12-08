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
import { IdService } from "../../../../../core/IdService.js";
import { Endpoint } from "../../../endpoint-base.js";
import { UserListEntityService } from "../../../../../core/entities/UserListEntityService.js";
import { DI } from "../../../../../di-symbols.js";
import { ApiError } from "../../../error.js";
import { RoleService } from "../../../../../core/RoleService.js";
export const meta = {
    tags: [
        'lists'
    ],
    requireCredential: true,
    prohibitMoved: true,
    kind: 'write:account',
    description: 'Create a new list of users.',
    res: {
        type: 'object',
        optional: false,
        nullable: false,
        ref: 'UserList'
    },
    errors: {
        tooManyUserLists: {
            message: 'You cannot create user list any more.',
            code: 'TOO_MANY_USERLISTS',
            id: '0cf21a28-7715-4f39-a20d-777bfdb8d138'
        }
    }
};
export const paramDef = {
    type: 'object',
    properties: {
        name: {
            type: 'string',
            minLength: 1,
            maxLength: 100
        }
    },
    required: [
        'name'
    ]
};
export default class _class extends Endpoint {
    userListsRepository;
    userListEntityService;
    idService;
    roleService;
    constructor(userListsRepository, userListEntityService, idService, roleService){
        super(meta, paramDef, async (ps, me)=>{
            const currentCount = await this.userListsRepository.countBy({
                userId: me.id
            });
            if (currentCount >= (await this.roleService.getUserPolicies(me.id)).userListLimit) {
                throw new ApiError(meta.errors.tooManyUserLists);
            }
            const userList = await this.userListsRepository.insertOne({
                id: this.idService.gen(),
                userId: me.id,
                name: ps.name
            });
            return await this.userListEntityService.pack(userList);
        }), this.userListsRepository = userListsRepository, this.userListEntityService = userListEntityService, this.idService = idService, this.roleService = roleService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.userListsRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof UserListsRepository === "undefined" ? Object : UserListsRepository,
        typeof UserListEntityService === "undefined" ? Object : UserListEntityService,
        typeof IdService === "undefined" ? Object : IdService,
        typeof RoleService === "undefined" ? Object : RoleService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy91c2Vycy9saXN0cy9jcmVhdGUudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEluamVjdCwgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB0eXBlIHsgVXNlckxpc3RzUmVwb3NpdG9yeSB9IGZyb20gJ0AvbW9kZWxzL18uanMnO1xuaW1wb3J0IHsgSWRTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL0lkU2VydmljZS5qcyc7XG5pbXBvcnQgdHlwZSB7IE1pVXNlckxpc3QgfSBmcm9tICdAL21vZGVscy9Vc2VyTGlzdC5qcyc7XG5pbXBvcnQgeyBFbmRwb2ludCB9IGZyb20gJ0Avc2VydmVyL2FwaS9lbmRwb2ludC1iYXNlLmpzJztcbmltcG9ydCB7IFVzZXJMaXN0RW50aXR5U2VydmljZSB9IGZyb20gJ0AvY29yZS9lbnRpdGllcy9Vc2VyTGlzdEVudGl0eVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuaW1wb3J0IHsgQXBpRXJyb3IgfSBmcm9tICdAL3NlcnZlci9hcGkvZXJyb3IuanMnO1xuaW1wb3J0IHsgUm9sZVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvUm9sZVNlcnZpY2UuanMnO1xuXG5leHBvcnQgY29uc3QgbWV0YSA9IHtcblx0dGFnczogWydsaXN0cyddLFxuXG5cdHJlcXVpcmVDcmVkZW50aWFsOiB0cnVlLFxuXG5cdHByb2hpYml0TW92ZWQ6IHRydWUsXG5cblx0a2luZDogJ3dyaXRlOmFjY291bnQnLFxuXG5cdGRlc2NyaXB0aW9uOiAnQ3JlYXRlIGEgbmV3IGxpc3Qgb2YgdXNlcnMuJyxcblxuXHRyZXM6IHtcblx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRyZWY6ICdVc2VyTGlzdCcsXG5cdH0sXG5cblx0ZXJyb3JzOiB7XG5cdFx0dG9vTWFueVVzZXJMaXN0czoge1xuXHRcdFx0bWVzc2FnZTogJ1lvdSBjYW5ub3QgY3JlYXRlIHVzZXIgbGlzdCBhbnkgbW9yZS4nLFxuXHRcdFx0Y29kZTogJ1RPT19NQU5ZX1VTRVJMSVNUUycsXG5cdFx0XHRpZDogJzBjZjIxYTI4LTc3MTUtNGYzOS1hMjBkLTc3N2JmZGI4ZDEzOCcsXG5cdFx0fSxcblx0fSxcbn0gYXMgY29uc3Q7XG5cbmV4cG9ydCBjb25zdCBwYXJhbURlZiA9IHtcblx0dHlwZTogJ29iamVjdCcsXG5cdHByb3BlcnRpZXM6IHtcblx0XHRuYW1lOiB7IHR5cGU6ICdzdHJpbmcnLCBtaW5MZW5ndGg6IDEsIG1heExlbmd0aDogMTAwIH0sXG5cdH0sXG5cdHJlcXVpcmVkOiBbJ25hbWUnXSxcbn0gYXMgY29uc3Q7XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBkZWZhdWx0IGNsYXNzIGV4dGVuZHMgRW5kcG9pbnQ8dHlwZW9mIG1ldGEsIHR5cGVvZiBwYXJhbURlZj4geyAvLyBlc2xpbnQtZGlzYWJsZS1saW5lIGltcG9ydC9uby1kZWZhdWx0LWV4cG9ydFxuXHRjb25zdHJ1Y3Rvcihcblx0XHRASW5qZWN0KERJLnVzZXJMaXN0c1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSB1c2VyTGlzdHNSZXBvc2l0b3J5OiBVc2VyTGlzdHNSZXBvc2l0b3J5LFxuXG5cdFx0cHJpdmF0ZSB1c2VyTGlzdEVudGl0eVNlcnZpY2U6IFVzZXJMaXN0RW50aXR5U2VydmljZSxcblx0XHRwcml2YXRlIGlkU2VydmljZTogSWRTZXJ2aWNlLFxuXHRcdHByaXZhdGUgcm9sZVNlcnZpY2U6IFJvbGVTZXJ2aWNlLFxuXHQpIHtcblx0XHRzdXBlcihtZXRhLCBwYXJhbURlZiwgYXN5bmMgKHBzLCBtZSkgPT4ge1xuXHRcdFx0Y29uc3QgY3VycmVudENvdW50ID0gYXdhaXQgdGhpcy51c2VyTGlzdHNSZXBvc2l0b3J5LmNvdW50Qnkoe1xuXHRcdFx0XHR1c2VySWQ6IG1lLmlkLFxuXHRcdFx0fSk7XG5cdFx0XHRpZiAoY3VycmVudENvdW50ID49IChhd2FpdCB0aGlzLnJvbGVTZXJ2aWNlLmdldFVzZXJQb2xpY2llcyhtZS5pZCkpLnVzZXJMaXN0TGltaXQpIHtcblx0XHRcdFx0dGhyb3cgbmV3IEFwaUVycm9yKG1ldGEuZXJyb3JzLnRvb01hbnlVc2VyTGlzdHMpO1xuXHRcdFx0fVxuXG5cdFx0XHRjb25zdCB1c2VyTGlzdCA9IGF3YWl0IHRoaXMudXNlckxpc3RzUmVwb3NpdG9yeS5pbnNlcnRPbmUoe1xuXHRcdFx0XHRpZDogdGhpcy5pZFNlcnZpY2UuZ2VuKCksXG5cdFx0XHRcdHVzZXJJZDogbWUuaWQsXG5cdFx0XHRcdG5hbWU6IHBzLm5hbWUsXG5cdFx0XHR9IGFzIE1pVXNlckxpc3QpO1xuXG5cdFx0XHRyZXR1cm4gYXdhaXQgdGhpcy51c2VyTGlzdEVudGl0eVNlcnZpY2UucGFjayh1c2VyTGlzdCk7XG5cdFx0fSk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJJbmplY3QiLCJJbmplY3RhYmxlIiwiSWRTZXJ2aWNlIiwiRW5kcG9pbnQiLCJVc2VyTGlzdEVudGl0eVNlcnZpY2UiLCJESSIsIkFwaUVycm9yIiwiUm9sZVNlcnZpY2UiLCJtZXRhIiwidGFncyIsInJlcXVpcmVDcmVkZW50aWFsIiwicHJvaGliaXRNb3ZlZCIsImtpbmQiLCJkZXNjcmlwdGlvbiIsInJlcyIsInR5cGUiLCJvcHRpb25hbCIsIm51bGxhYmxlIiwicmVmIiwiZXJyb3JzIiwidG9vTWFueVVzZXJMaXN0cyIsIm1lc3NhZ2UiLCJjb2RlIiwiaWQiLCJwYXJhbURlZiIsInByb3BlcnRpZXMiLCJuYW1lIiwibWluTGVuZ3RoIiwibWF4TGVuZ3RoIiwicmVxdWlyZWQiLCJ1c2VyTGlzdHNSZXBvc2l0b3J5IiwidXNlckxpc3RFbnRpdHlTZXJ2aWNlIiwiaWRTZXJ2aWNlIiwicm9sZVNlcnZpY2UiLCJwcyIsIm1lIiwiY3VycmVudENvdW50IiwiY291bnRCeSIsInVzZXJJZCIsImdldFVzZXJQb2xpY2llcyIsInVzZXJMaXN0TGltaXQiLCJ1c2VyTGlzdCIsImluc2VydE9uZSIsImdlbiIsInBhY2siXSwibWFwcGluZ3MiOiI7Ozs7Ozs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBU0EsTUFBTSxFQUFFQyxVQUFVLFFBQVEsaUJBQWlCO0FBRXBELFNBQVNDLFNBQVMsUUFBUSxtQ0FBc0I7QUFFaEQsU0FBU0MsUUFBUSxRQUFRLDRCQUFnQztBQUN6RCxTQUFTQyxxQkFBcUIsUUFBUSx3REFBMkM7QUFDakYsU0FBU0MsRUFBRSxRQUFRLCtCQUFrQjtBQUNyQyxTQUFTQyxRQUFRLFFBQVEsb0JBQXdCO0FBQ2pELFNBQVNDLFdBQVcsUUFBUSxxQ0FBd0I7QUFFcEQsT0FBTyxNQUFNQyxPQUFPO0lBQ25CQyxNQUFNO1FBQUM7S0FBUTtJQUVmQyxtQkFBbUI7SUFFbkJDLGVBQWU7SUFFZkMsTUFBTTtJQUVOQyxhQUFhO0lBRWJDLEtBQUs7UUFDSkMsTUFBTTtRQUNOQyxVQUFVO1FBQU9DLFVBQVU7UUFDM0JDLEtBQUs7SUFDTjtJQUVBQyxRQUFRO1FBQ1BDLGtCQUFrQjtZQUNqQkMsU0FBUztZQUNUQyxNQUFNO1lBQ05DLElBQUk7UUFDTDtJQUNEO0FBQ0QsRUFBVztBQUVYLE9BQU8sTUFBTUMsV0FBVztJQUN2QlQsTUFBTTtJQUNOVSxZQUFZO1FBQ1hDLE1BQU07WUFBRVgsTUFBTTtZQUFVWSxXQUFXO1lBQUdDLFdBQVc7UUFBSTtJQUN0RDtJQUNBQyxVQUFVO1FBQUM7S0FBTztBQUNuQixFQUFXO0FBR1gsZUFBZSxxQkFBYzFCOzs7OztJQUM1QixZQUNDLEFBQ1EyQixtQkFBd0MsRUFFaEQsQUFBUUMscUJBQTRDLEVBQ3BELEFBQVFDLFNBQW9CLEVBQzVCLEFBQVFDLFdBQXdCLENBQy9CO1FBQ0QsS0FBSyxDQUFDekIsTUFBTWdCLFVBQVUsT0FBT1UsSUFBSUM7WUFDaEMsTUFBTUMsZUFBZSxNQUFNLElBQUksQ0FBQ04sbUJBQW1CLENBQUNPLE9BQU8sQ0FBQztnQkFDM0RDLFFBQVFILEdBQUdaLEVBQUU7WUFDZDtZQUNBLElBQUlhLGdCQUFnQixBQUFDLENBQUEsTUFBTSxJQUFJLENBQUNILFdBQVcsQ0FBQ00sZUFBZSxDQUFDSixHQUFHWixFQUFFLENBQUEsRUFBR2lCLGFBQWEsRUFBRTtnQkFDbEYsTUFBTSxJQUFJbEMsU0FBU0UsS0FBS1csTUFBTSxDQUFDQyxnQkFBZ0I7WUFDaEQ7WUFFQSxNQUFNcUIsV0FBVyxNQUFNLElBQUksQ0FBQ1gsbUJBQW1CLENBQUNZLFNBQVMsQ0FBQztnQkFDekRuQixJQUFJLElBQUksQ0FBQ1MsU0FBUyxDQUFDVyxHQUFHO2dCQUN0QkwsUUFBUUgsR0FBR1osRUFBRTtnQkFDYkcsTUFBTVEsR0FBR1IsSUFBSTtZQUNkO1lBRUEsT0FBTyxNQUFNLElBQUksQ0FBQ0sscUJBQXFCLENBQUNhLElBQUksQ0FBQ0g7UUFDOUMsU0FyQlFYLHNCQUFBQSwwQkFFQUMsd0JBQUFBLDRCQUNBQyxZQUFBQSxnQkFDQUMsY0FBQUE7SUFrQlQ7QUFDRDs7OzJCQXhCYUgifQ==