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
import { GetterService } from "../../../GetterService.js";
import { UserListEntityService } from "../../../../../core/entities/UserListEntityService.js";
import { DI } from "../../../../../di-symbols.js";
import { ApiError } from "../../../error.js";
import { RoleService } from "../../../../../core/RoleService.js";
import { UserListService } from "../../../../../core/UserListService.js";
export const meta = {
    requireCredential: true,
    prohibitMoved: true,
    kind: 'write:account',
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
            id: 'e9c105b2-c595-47de-97fb-7f7c2c33e92f'
        },
        noSuchList: {
            message: 'No such list.',
            code: 'NO_SUCH_LIST',
            id: '9292f798-6175-4f7d-93f4-b6742279667d'
        },
        noSuchUser: {
            message: 'No such user.',
            code: 'NO_SUCH_USER',
            id: '13c457db-a8cb-4d88-b70a-211ceeeabb5f'
        },
        alreadyAdded: {
            message: 'That user has already been added to that list.',
            code: 'ALREADY_ADDED',
            id: 'c3ad6fdb-692b-47ee-a455-7bd12c7af615'
        },
        youHaveBeenBlocked: {
            message: 'You cannot push this user because you have been blocked by this user.',
            code: 'YOU_HAVE_BEEN_BLOCKED',
            id: 'a2497f2a-2389-439c-8626-5298540530f4'
        },
        tooManyUsers: {
            message: 'You can not push users any more.',
            code: 'TOO_MANY_USERS',
            id: '1845ea77-38d1-426e-8e4e-8b83b24f5bd7'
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
        },
        listId: {
            type: 'string',
            format: 'misskey:id'
        }
    },
    required: [
        'name',
        'listId'
    ]
};
export default class _class extends Endpoint {
    userListsRepository;
    userListMembershipsRepository;
    blockingsRepository;
    userListService;
    userListEntityService;
    idService;
    getterService;
    roleService;
    constructor(userListsRepository, userListMembershipsRepository, blockingsRepository, userListService, userListEntityService, idService, getterService, roleService){
        super(meta, paramDef, async (ps, me)=>{
            const listExist = await this.userListsRepository.exists({
                where: {
                    id: ps.listId,
                    isPublic: true
                }
            });
            if (!listExist) throw new ApiError(meta.errors.noSuchList);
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
            const users = (await this.userListMembershipsRepository.findBy({
                userListId: ps.listId
            })).map((x)=>x.userId);
            for (const user of users){
                const currentUser = await this.getterService.getUser(user).catch((err)=>{
                    if (err.id === '15348ddd-432d-49c2-8a5a-8069753becff') throw new ApiError(meta.errors.noSuchUser);
                    throw err;
                });
                if (currentUser.id !== me.id) {
                    const blockExist = await this.blockingsRepository.exists({
                        where: {
                            blockerId: currentUser.id,
                            blockeeId: me.id
                        }
                    });
                    if (blockExist) {
                        throw new ApiError(meta.errors.youHaveBeenBlocked);
                    }
                }
                const exist = await this.userListMembershipsRepository.exists({
                    where: {
                        userListId: userList.id,
                        userId: currentUser.id
                    }
                });
                if (exist) {
                    throw new ApiError(meta.errors.alreadyAdded);
                }
                try {
                    await this.userListService.addMember(currentUser, userList, me);
                } catch (err) {
                    if (err instanceof UserListService.TooManyUsersError) {
                        throw new ApiError(meta.errors.tooManyUsers);
                    }
                    throw err;
                }
            }
            return await this.userListEntityService.pack(userList);
        }), this.userListsRepository = userListsRepository, this.userListMembershipsRepository = userListMembershipsRepository, this.blockingsRepository = blockingsRepository, this.userListService = userListService, this.userListEntityService = userListEntityService, this.idService = idService, this.getterService = getterService, this.roleService = roleService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.userListsRepository)),
    _ts_param(1, Inject(DI.userListMembershipsRepository)),
    _ts_param(2, Inject(DI.blockingsRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof UserListsRepository === "undefined" ? Object : UserListsRepository,
        typeof UserListMembershipsRepository === "undefined" ? Object : UserListMembershipsRepository,
        typeof BlockingsRepository === "undefined" ? Object : BlockingsRepository,
        typeof UserListService === "undefined" ? Object : UserListService,
        typeof UserListEntityService === "undefined" ? Object : UserListEntityService,
        typeof IdService === "undefined" ? Object : IdService,
        typeof GetterService === "undefined" ? Object : GetterService,
        typeof RoleService === "undefined" ? Object : RoleService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy91c2Vycy9saXN0cy9jcmVhdGUtZnJvbS1wdWJsaWMudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEluamVjdCwgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB0eXBlIHsgVXNlckxpc3RzUmVwb3NpdG9yeSwgVXNlckxpc3RNZW1iZXJzaGlwc1JlcG9zaXRvcnksIEJsb2NraW5nc1JlcG9zaXRvcnkgfSBmcm9tICdAL21vZGVscy9fLmpzJztcbmltcG9ydCB7IElkU2VydmljZSB9IGZyb20gJ0AvY29yZS9JZFNlcnZpY2UuanMnO1xuaW1wb3J0IHR5cGUgeyBNaVVzZXJMaXN0IH0gZnJvbSAnQC9tb2RlbHMvVXNlckxpc3QuanMnO1xuaW1wb3J0IHsgRW5kcG9pbnQgfSBmcm9tICdAL3NlcnZlci9hcGkvZW5kcG9pbnQtYmFzZS5qcyc7XG5pbXBvcnQgeyBHZXR0ZXJTZXJ2aWNlIH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL0dldHRlclNlcnZpY2UuanMnO1xuaW1wb3J0IHsgVXNlckxpc3RFbnRpdHlTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL2VudGl0aWVzL1VzZXJMaXN0RW50aXR5U2VydmljZS5qcyc7XG5pbXBvcnQgeyBESSB9IGZyb20gJ0AvZGktc3ltYm9scy5qcyc7XG5pbXBvcnQgeyBBcGlFcnJvciB9IGZyb20gJ0Avc2VydmVyL2FwaS9lcnJvci5qcyc7XG5pbXBvcnQgeyBSb2xlU2VydmljZSB9IGZyb20gJ0AvY29yZS9Sb2xlU2VydmljZS5qcyc7XG5pbXBvcnQgeyBVc2VyTGlzdFNlcnZpY2UgfSBmcm9tICdAL2NvcmUvVXNlckxpc3RTZXJ2aWNlLmpzJztcblxuZXhwb3J0IGNvbnN0IG1ldGEgPSB7XG5cdHJlcXVpcmVDcmVkZW50aWFsOiB0cnVlLFxuXHRwcm9oaWJpdE1vdmVkOiB0cnVlLFxuXHRraW5kOiAnd3JpdGU6YWNjb3VudCcsXG5cdHJlczoge1xuXHRcdHR5cGU6ICdvYmplY3QnLFxuXHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdHJlZjogJ1VzZXJMaXN0Jyxcblx0fSxcblxuXHRlcnJvcnM6IHtcblx0XHR0b29NYW55VXNlckxpc3RzOiB7XG5cdFx0XHRtZXNzYWdlOiAnWW91IGNhbm5vdCBjcmVhdGUgdXNlciBsaXN0IGFueSBtb3JlLicsXG5cdFx0XHRjb2RlOiAnVE9PX01BTllfVVNFUkxJU1RTJyxcblx0XHRcdGlkOiAnZTljMTA1YjItYzU5NS00N2RlLTk3ZmItN2Y3YzJjMzNlOTJmJyxcblx0XHR9LFxuXHRcdG5vU3VjaExpc3Q6IHtcblx0XHRcdG1lc3NhZ2U6ICdObyBzdWNoIGxpc3QuJyxcblx0XHRcdGNvZGU6ICdOT19TVUNIX0xJU1QnLFxuXHRcdFx0aWQ6ICc5MjkyZjc5OC02MTc1LTRmN2QtOTNmNC1iNjc0MjI3OTY2N2QnLFxuXHRcdH0sXG5cdFx0bm9TdWNoVXNlcjoge1xuXHRcdFx0bWVzc2FnZTogJ05vIHN1Y2ggdXNlci4nLFxuXHRcdFx0Y29kZTogJ05PX1NVQ0hfVVNFUicsXG5cdFx0XHRpZDogJzEzYzQ1N2RiLWE4Y2ItNGQ4OC1iNzBhLTIxMWNlZWVhYmI1ZicsXG5cdFx0fSxcblxuXHRcdGFscmVhZHlBZGRlZDoge1xuXHRcdFx0bWVzc2FnZTogJ1RoYXQgdXNlciBoYXMgYWxyZWFkeSBiZWVuIGFkZGVkIHRvIHRoYXQgbGlzdC4nLFxuXHRcdFx0Y29kZTogJ0FMUkVBRFlfQURERUQnLFxuXHRcdFx0aWQ6ICdjM2FkNmZkYi02OTJiLTQ3ZWUtYTQ1NS03YmQxMmM3YWY2MTUnLFxuXHRcdH0sXG5cblx0XHR5b3VIYXZlQmVlbkJsb2NrZWQ6IHtcblx0XHRcdG1lc3NhZ2U6ICdZb3UgY2Fubm90IHB1c2ggdGhpcyB1c2VyIGJlY2F1c2UgeW91IGhhdmUgYmVlbiBibG9ja2VkIGJ5IHRoaXMgdXNlci4nLFxuXHRcdFx0Y29kZTogJ1lPVV9IQVZFX0JFRU5fQkxPQ0tFRCcsXG5cdFx0XHRpZDogJ2EyNDk3ZjJhLTIzODktNDM5Yy04NjI2LTUyOTg1NDA1MzBmNCcsXG5cdFx0fSxcblxuXHRcdHRvb01hbnlVc2Vyczoge1xuXHRcdFx0bWVzc2FnZTogJ1lvdSBjYW4gbm90IHB1c2ggdXNlcnMgYW55IG1vcmUuJyxcblx0XHRcdGNvZGU6ICdUT09fTUFOWV9VU0VSUycsXG5cdFx0XHRpZDogJzE4NDVlYTc3LTM4ZDEtNDI2ZS04ZTRlLThiODNiMjRmNWJkNycsXG5cdFx0fSxcblx0fSxcbn0gYXMgY29uc3Q7XG5cbmV4cG9ydCBjb25zdCBwYXJhbURlZiA9IHtcblx0dHlwZTogJ29iamVjdCcsXG5cdHByb3BlcnRpZXM6IHtcblx0XHRuYW1lOiB7IHR5cGU6ICdzdHJpbmcnLCBtaW5MZW5ndGg6IDEsIG1heExlbmd0aDogMTAwIH0sXG5cdFx0bGlzdElkOiB7IHR5cGU6ICdzdHJpbmcnLCBmb3JtYXQ6ICdtaXNza2V5OmlkJyB9LFxuXHR9LFxuXHRyZXF1aXJlZDogWyduYW1lJywgJ2xpc3RJZCddLFxufSBhcyBjb25zdDtcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGRlZmF1bHQgY2xhc3MgZXh0ZW5kcyBFbmRwb2ludDx0eXBlb2YgbWV0YSwgdHlwZW9mIHBhcmFtRGVmPiB7IC8vIGVzbGludC1kaXNhYmxlLWxpbmUgaW1wb3J0L25vLWRlZmF1bHQtZXhwb3J0XG5cdGNvbnN0cnVjdG9yKFxuXHRcdEBJbmplY3QoREkudXNlckxpc3RzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIHVzZXJMaXN0c1JlcG9zaXRvcnk6IFVzZXJMaXN0c1JlcG9zaXRvcnksXG5cblx0XHRASW5qZWN0KERJLnVzZXJMaXN0TWVtYmVyc2hpcHNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgdXNlckxpc3RNZW1iZXJzaGlwc1JlcG9zaXRvcnk6IFVzZXJMaXN0TWVtYmVyc2hpcHNSZXBvc2l0b3J5LFxuXG5cdFx0QEluamVjdChESS5ibG9ja2luZ3NSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgYmxvY2tpbmdzUmVwb3NpdG9yeTogQmxvY2tpbmdzUmVwb3NpdG9yeSxcblxuXHRcdHByaXZhdGUgdXNlckxpc3RTZXJ2aWNlOiBVc2VyTGlzdFNlcnZpY2UsXG5cdFx0cHJpdmF0ZSB1c2VyTGlzdEVudGl0eVNlcnZpY2U6IFVzZXJMaXN0RW50aXR5U2VydmljZSxcblx0XHRwcml2YXRlIGlkU2VydmljZTogSWRTZXJ2aWNlLFxuXHRcdHByaXZhdGUgZ2V0dGVyU2VydmljZTogR2V0dGVyU2VydmljZSxcblx0XHRwcml2YXRlIHJvbGVTZXJ2aWNlOiBSb2xlU2VydmljZSxcblx0KSB7XG5cdFx0c3VwZXIobWV0YSwgcGFyYW1EZWYsIGFzeW5jIChwcywgbWUpID0+IHtcblx0XHRcdGNvbnN0IGxpc3RFeGlzdCA9IGF3YWl0IHRoaXMudXNlckxpc3RzUmVwb3NpdG9yeS5leGlzdHMoe1xuXHRcdFx0XHR3aGVyZToge1xuXHRcdFx0XHRcdGlkOiBwcy5saXN0SWQsXG5cdFx0XHRcdFx0aXNQdWJsaWM6IHRydWUsXG5cdFx0XHRcdH0sXG5cdFx0XHR9KTtcblx0XHRcdGlmICghbGlzdEV4aXN0KSB0aHJvdyBuZXcgQXBpRXJyb3IobWV0YS5lcnJvcnMubm9TdWNoTGlzdCk7XG5cdFx0XHRjb25zdCBjdXJyZW50Q291bnQgPSBhd2FpdCB0aGlzLnVzZXJMaXN0c1JlcG9zaXRvcnkuY291bnRCeSh7XG5cdFx0XHRcdHVzZXJJZDogbWUuaWQsXG5cdFx0XHR9KTtcblx0XHRcdGlmIChjdXJyZW50Q291bnQgPj0gKGF3YWl0IHRoaXMucm9sZVNlcnZpY2UuZ2V0VXNlclBvbGljaWVzKG1lLmlkKSkudXNlckxpc3RMaW1pdCkge1xuXHRcdFx0XHR0aHJvdyBuZXcgQXBpRXJyb3IobWV0YS5lcnJvcnMudG9vTWFueVVzZXJMaXN0cyk7XG5cdFx0XHR9XG5cblx0XHRcdGNvbnN0IHVzZXJMaXN0ID0gYXdhaXQgdGhpcy51c2VyTGlzdHNSZXBvc2l0b3J5Lmluc2VydE9uZSh7XG5cdFx0XHRcdGlkOiB0aGlzLmlkU2VydmljZS5nZW4oKSxcblx0XHRcdFx0dXNlcklkOiBtZS5pZCxcblx0XHRcdFx0bmFtZTogcHMubmFtZSxcblx0XHRcdH0gYXMgTWlVc2VyTGlzdCk7XG5cblx0XHRcdGNvbnN0IHVzZXJzID0gKGF3YWl0IHRoaXMudXNlckxpc3RNZW1iZXJzaGlwc1JlcG9zaXRvcnkuZmluZEJ5KHtcblx0XHRcdFx0dXNlckxpc3RJZDogcHMubGlzdElkLFxuXHRcdFx0fSkpLm1hcCh4ID0+IHgudXNlcklkKTtcblxuXHRcdFx0Zm9yIChjb25zdCB1c2VyIG9mIHVzZXJzKSB7XG5cdFx0XHRcdGNvbnN0IGN1cnJlbnRVc2VyID0gYXdhaXQgdGhpcy5nZXR0ZXJTZXJ2aWNlLmdldFVzZXIodXNlcikuY2F0Y2goZXJyID0+IHtcblx0XHRcdFx0XHRpZiAoZXJyLmlkID09PSAnMTUzNDhkZGQtNDMyZC00OWMyLThhNWEtODA2OTc1M2JlY2ZmJykgdGhyb3cgbmV3IEFwaUVycm9yKG1ldGEuZXJyb3JzLm5vU3VjaFVzZXIpO1xuXHRcdFx0XHRcdHRocm93IGVycjtcblx0XHRcdFx0fSk7XG5cblx0XHRcdFx0aWYgKGN1cnJlbnRVc2VyLmlkICE9PSBtZS5pZCkge1xuXHRcdFx0XHRcdGNvbnN0IGJsb2NrRXhpc3QgPSBhd2FpdCB0aGlzLmJsb2NraW5nc1JlcG9zaXRvcnkuZXhpc3RzKHtcblx0XHRcdFx0XHRcdHdoZXJlOiB7XG5cdFx0XHRcdFx0XHRcdGJsb2NrZXJJZDogY3VycmVudFVzZXIuaWQsXG5cdFx0XHRcdFx0XHRcdGJsb2NrZWVJZDogbWUuaWQsXG5cdFx0XHRcdFx0XHR9LFxuXHRcdFx0XHRcdH0pO1xuXHRcdFx0XHRcdGlmIChibG9ja0V4aXN0KSB7XG5cdFx0XHRcdFx0XHR0aHJvdyBuZXcgQXBpRXJyb3IobWV0YS5lcnJvcnMueW91SGF2ZUJlZW5CbG9ja2VkKTtcblx0XHRcdFx0XHR9XG5cdFx0XHRcdH1cblxuXHRcdFx0XHRjb25zdCBleGlzdCA9IGF3YWl0IHRoaXMudXNlckxpc3RNZW1iZXJzaGlwc1JlcG9zaXRvcnkuZXhpc3RzKHtcblx0XHRcdFx0XHR3aGVyZToge1xuXHRcdFx0XHRcdFx0dXNlckxpc3RJZDogdXNlckxpc3QuaWQsXG5cdFx0XHRcdFx0XHR1c2VySWQ6IGN1cnJlbnRVc2VyLmlkLFxuXHRcdFx0XHRcdH0sXG5cdFx0XHRcdH0pO1xuXG5cdFx0XHRcdGlmIChleGlzdCkge1xuXHRcdFx0XHRcdHRocm93IG5ldyBBcGlFcnJvcihtZXRhLmVycm9ycy5hbHJlYWR5QWRkZWQpO1xuXHRcdFx0XHR9XG5cblx0XHRcdFx0dHJ5IHtcblx0XHRcdFx0XHRhd2FpdCB0aGlzLnVzZXJMaXN0U2VydmljZS5hZGRNZW1iZXIoY3VycmVudFVzZXIsIHVzZXJMaXN0LCBtZSk7XG5cdFx0XHRcdH0gY2F0Y2ggKGVycikge1xuXHRcdFx0XHRcdGlmIChlcnIgaW5zdGFuY2VvZiBVc2VyTGlzdFNlcnZpY2UuVG9vTWFueVVzZXJzRXJyb3IpIHtcblx0XHRcdFx0XHRcdHRocm93IG5ldyBBcGlFcnJvcihtZXRhLmVycm9ycy50b29NYW55VXNlcnMpO1xuXHRcdFx0XHRcdH1cblx0XHRcdFx0XHR0aHJvdyBlcnI7XG5cdFx0XHRcdH1cblx0XHRcdH1cblx0XHRcdHJldHVybiBhd2FpdCB0aGlzLnVzZXJMaXN0RW50aXR5U2VydmljZS5wYWNrKHVzZXJMaXN0KTtcblx0XHR9KTtcblx0fVxufVxuXG4iXSwibmFtZXMiOlsiSW5qZWN0IiwiSW5qZWN0YWJsZSIsIklkU2VydmljZSIsIkVuZHBvaW50IiwiR2V0dGVyU2VydmljZSIsIlVzZXJMaXN0RW50aXR5U2VydmljZSIsIkRJIiwiQXBpRXJyb3IiLCJSb2xlU2VydmljZSIsIlVzZXJMaXN0U2VydmljZSIsIm1ldGEiLCJyZXF1aXJlQ3JlZGVudGlhbCIsInByb2hpYml0TW92ZWQiLCJraW5kIiwicmVzIiwidHlwZSIsIm9wdGlvbmFsIiwibnVsbGFibGUiLCJyZWYiLCJlcnJvcnMiLCJ0b29NYW55VXNlckxpc3RzIiwibWVzc2FnZSIsImNvZGUiLCJpZCIsIm5vU3VjaExpc3QiLCJub1N1Y2hVc2VyIiwiYWxyZWFkeUFkZGVkIiwieW91SGF2ZUJlZW5CbG9ja2VkIiwidG9vTWFueVVzZXJzIiwicGFyYW1EZWYiLCJwcm9wZXJ0aWVzIiwibmFtZSIsIm1pbkxlbmd0aCIsIm1heExlbmd0aCIsImxpc3RJZCIsImZvcm1hdCIsInJlcXVpcmVkIiwidXNlckxpc3RzUmVwb3NpdG9yeSIsInVzZXJMaXN0TWVtYmVyc2hpcHNSZXBvc2l0b3J5IiwiYmxvY2tpbmdzUmVwb3NpdG9yeSIsInVzZXJMaXN0U2VydmljZSIsInVzZXJMaXN0RW50aXR5U2VydmljZSIsImlkU2VydmljZSIsImdldHRlclNlcnZpY2UiLCJyb2xlU2VydmljZSIsInBzIiwibWUiLCJsaXN0RXhpc3QiLCJleGlzdHMiLCJ3aGVyZSIsImlzUHVibGljIiwiY3VycmVudENvdW50IiwiY291bnRCeSIsInVzZXJJZCIsImdldFVzZXJQb2xpY2llcyIsInVzZXJMaXN0TGltaXQiLCJ1c2VyTGlzdCIsImluc2VydE9uZSIsImdlbiIsInVzZXJzIiwiZmluZEJ5IiwidXNlckxpc3RJZCIsIm1hcCIsIngiLCJ1c2VyIiwiY3VycmVudFVzZXIiLCJnZXRVc2VyIiwiY2F0Y2giLCJlcnIiLCJibG9ja0V4aXN0IiwiYmxvY2tlcklkIiwiYmxvY2tlZUlkIiwiZXhpc3QiLCJhZGRNZW1iZXIiLCJUb29NYW55VXNlcnNFcnJvciIsInBhY2siXSwibWFwcGluZ3MiOiI7Ozs7Ozs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBU0EsTUFBTSxFQUFFQyxVQUFVLFFBQVEsaUJBQWlCO0FBRXBELFNBQVNDLFNBQVMsUUFBUSxtQ0FBc0I7QUFFaEQsU0FBU0MsUUFBUSxRQUFRLDRCQUFnQztBQUN6RCxTQUFTQyxhQUFhLFFBQVEsNEJBQWdDO0FBQzlELFNBQVNDLHFCQUFxQixRQUFRLHdEQUEyQztBQUNqRixTQUFTQyxFQUFFLFFBQVEsK0JBQWtCO0FBQ3JDLFNBQVNDLFFBQVEsUUFBUSxvQkFBd0I7QUFDakQsU0FBU0MsV0FBVyxRQUFRLHFDQUF3QjtBQUNwRCxTQUFTQyxlQUFlLFFBQVEseUNBQTRCO0FBRTVELE9BQU8sTUFBTUMsT0FBTztJQUNuQkMsbUJBQW1CO0lBQ25CQyxlQUFlO0lBQ2ZDLE1BQU07SUFDTkMsS0FBSztRQUNKQyxNQUFNO1FBQ05DLFVBQVU7UUFBT0MsVUFBVTtRQUMzQkMsS0FBSztJQUNOO0lBRUFDLFFBQVE7UUFDUEMsa0JBQWtCO1lBQ2pCQyxTQUFTO1lBQ1RDLE1BQU07WUFDTkMsSUFBSTtRQUNMO1FBQ0FDLFlBQVk7WUFDWEgsU0FBUztZQUNUQyxNQUFNO1lBQ05DLElBQUk7UUFDTDtRQUNBRSxZQUFZO1lBQ1hKLFNBQVM7WUFDVEMsTUFBTTtZQUNOQyxJQUFJO1FBQ0w7UUFFQUcsY0FBYztZQUNiTCxTQUFTO1lBQ1RDLE1BQU07WUFDTkMsSUFBSTtRQUNMO1FBRUFJLG9CQUFvQjtZQUNuQk4sU0FBUztZQUNUQyxNQUFNO1lBQ05DLElBQUk7UUFDTDtRQUVBSyxjQUFjO1lBQ2JQLFNBQVM7WUFDVEMsTUFBTTtZQUNOQyxJQUFJO1FBQ0w7SUFDRDtBQUNELEVBQVc7QUFFWCxPQUFPLE1BQU1NLFdBQVc7SUFDdkJkLE1BQU07SUFDTmUsWUFBWTtRQUNYQyxNQUFNO1lBQUVoQixNQUFNO1lBQVVpQixXQUFXO1lBQUdDLFdBQVc7UUFBSTtRQUNyREMsUUFBUTtZQUFFbkIsTUFBTTtZQUFVb0IsUUFBUTtRQUFhO0lBQ2hEO0lBQ0FDLFVBQVU7UUFBQztRQUFRO0tBQVM7QUFDN0IsRUFBVztBQUdYLGVBQWUscUJBQWNqQzs7Ozs7Ozs7O0lBQzVCLFlBQ0MsQUFDUWtDLG1CQUF3QyxFQUVoRCxBQUNRQyw2QkFBNEQsRUFFcEUsQUFDUUMsbUJBQXdDLEVBRWhELEFBQVFDLGVBQWdDLEVBQ3hDLEFBQVFDLHFCQUE0QyxFQUNwRCxBQUFRQyxTQUFvQixFQUM1QixBQUFRQyxhQUE0QixFQUNwQyxBQUFRQyxXQUF3QixDQUMvQjtRQUNELEtBQUssQ0FBQ2xDLE1BQU1tQixVQUFVLE9BQU9nQixJQUFJQztZQUNoQyxNQUFNQyxZQUFZLE1BQU0sSUFBSSxDQUFDVixtQkFBbUIsQ0FBQ1csTUFBTSxDQUFDO2dCQUN2REMsT0FBTztvQkFDTjFCLElBQUlzQixHQUFHWCxNQUFNO29CQUNiZ0IsVUFBVTtnQkFDWDtZQUNEO1lBQ0EsSUFBSSxDQUFDSCxXQUFXLE1BQU0sSUFBSXhDLFNBQVNHLEtBQUtTLE1BQU0sQ0FBQ0ssVUFBVTtZQUN6RCxNQUFNMkIsZUFBZSxNQUFNLElBQUksQ0FBQ2QsbUJBQW1CLENBQUNlLE9BQU8sQ0FBQztnQkFDM0RDLFFBQVFQLEdBQUd2QixFQUFFO1lBQ2Q7WUFDQSxJQUFJNEIsZ0JBQWdCLEFBQUMsQ0FBQSxNQUFNLElBQUksQ0FBQ1AsV0FBVyxDQUFDVSxlQUFlLENBQUNSLEdBQUd2QixFQUFFLENBQUEsRUFBR2dDLGFBQWEsRUFBRTtnQkFDbEYsTUFBTSxJQUFJaEQsU0FBU0csS0FBS1MsTUFBTSxDQUFDQyxnQkFBZ0I7WUFDaEQ7WUFFQSxNQUFNb0MsV0FBVyxNQUFNLElBQUksQ0FBQ25CLG1CQUFtQixDQUFDb0IsU0FBUyxDQUFDO2dCQUN6RGxDLElBQUksSUFBSSxDQUFDbUIsU0FBUyxDQUFDZ0IsR0FBRztnQkFDdEJMLFFBQVFQLEdBQUd2QixFQUFFO2dCQUNiUSxNQUFNYyxHQUFHZCxJQUFJO1lBQ2Q7WUFFQSxNQUFNNEIsUUFBUSxBQUFDLENBQUEsTUFBTSxJQUFJLENBQUNyQiw2QkFBNkIsQ0FBQ3NCLE1BQU0sQ0FBQztnQkFDOURDLFlBQVloQixHQUFHWCxNQUFNO1lBQ3RCLEVBQUMsRUFBRzRCLEdBQUcsQ0FBQ0MsQ0FBQUEsSUFBS0EsRUFBRVYsTUFBTTtZQUVyQixLQUFLLE1BQU1XLFFBQVFMLE1BQU87Z0JBQ3pCLE1BQU1NLGNBQWMsTUFBTSxJQUFJLENBQUN0QixhQUFhLENBQUN1QixPQUFPLENBQUNGLE1BQU1HLEtBQUssQ0FBQ0MsQ0FBQUE7b0JBQ2hFLElBQUlBLElBQUk3QyxFQUFFLEtBQUssd0NBQXdDLE1BQU0sSUFBSWhCLFNBQVNHLEtBQUtTLE1BQU0sQ0FBQ00sVUFBVTtvQkFDaEcsTUFBTTJDO2dCQUNQO2dCQUVBLElBQUlILFlBQVkxQyxFQUFFLEtBQUt1QixHQUFHdkIsRUFBRSxFQUFFO29CQUM3QixNQUFNOEMsYUFBYSxNQUFNLElBQUksQ0FBQzlCLG1CQUFtQixDQUFDUyxNQUFNLENBQUM7d0JBQ3hEQyxPQUFPOzRCQUNOcUIsV0FBV0wsWUFBWTFDLEVBQUU7NEJBQ3pCZ0QsV0FBV3pCLEdBQUd2QixFQUFFO3dCQUNqQjtvQkFDRDtvQkFDQSxJQUFJOEMsWUFBWTt3QkFDZixNQUFNLElBQUk5RCxTQUFTRyxLQUFLUyxNQUFNLENBQUNRLGtCQUFrQjtvQkFDbEQ7Z0JBQ0Q7Z0JBRUEsTUFBTTZDLFFBQVEsTUFBTSxJQUFJLENBQUNsQyw2QkFBNkIsQ0FBQ1UsTUFBTSxDQUFDO29CQUM3REMsT0FBTzt3QkFDTlksWUFBWUwsU0FBU2pDLEVBQUU7d0JBQ3ZCOEIsUUFBUVksWUFBWTFDLEVBQUU7b0JBQ3ZCO2dCQUNEO2dCQUVBLElBQUlpRCxPQUFPO29CQUNWLE1BQU0sSUFBSWpFLFNBQVNHLEtBQUtTLE1BQU0sQ0FBQ08sWUFBWTtnQkFDNUM7Z0JBRUEsSUFBSTtvQkFDSCxNQUFNLElBQUksQ0FBQ2MsZUFBZSxDQUFDaUMsU0FBUyxDQUFDUixhQUFhVCxVQUFVVjtnQkFDN0QsRUFBRSxPQUFPc0IsS0FBSztvQkFDYixJQUFJQSxlQUFlM0QsZ0JBQWdCaUUsaUJBQWlCLEVBQUU7d0JBQ3JELE1BQU0sSUFBSW5FLFNBQVNHLEtBQUtTLE1BQU0sQ0FBQ1MsWUFBWTtvQkFDNUM7b0JBQ0EsTUFBTXdDO2dCQUNQO1lBQ0Q7WUFDQSxPQUFPLE1BQU0sSUFBSSxDQUFDM0IscUJBQXFCLENBQUNrQyxJQUFJLENBQUNuQjtRQUM5QyxTQTlFUW5CLHNCQUFBQSwwQkFHQUMsZ0NBQUFBLG9DQUdBQyxzQkFBQUEsMEJBRUFDLGtCQUFBQSxzQkFDQUMsd0JBQUFBLDRCQUNBQyxZQUFBQSxnQkFDQUMsZ0JBQUFBLG9CQUNBQyxjQUFBQTtJQW1FVDtBQUNEOzs7MkJBakZhUDsyQkFHQUM7MkJBR0FDIn0=