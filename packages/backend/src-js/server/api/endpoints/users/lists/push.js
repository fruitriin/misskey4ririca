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
import ms from "ms";
import { Endpoint } from "../../../endpoint-base.js";
import { GetterService } from "../../../GetterService.js";
import { UserListService } from "../../../../../core/UserListService.js";
import { DI } from "../../../../../di-symbols.js";
import { ApiError } from "../../../error.js";
export const meta = {
    tags: [
        'lists',
        'users'
    ],
    requireCredential: true,
    prohibitMoved: true,
    kind: 'write:account',
    description: 'Add a user to an existing list.',
    limit: {
        duration: ms('1hour'),
        max: 30
    },
    errors: {
        noSuchList: {
            message: 'No such list.',
            code: 'NO_SUCH_LIST',
            id: '2214501d-ac96-4049-b717-91e42272a711'
        },
        noSuchUser: {
            message: 'No such user.',
            code: 'NO_SUCH_USER',
            id: 'a89abd3d-f0bc-4cce-beb1-2f446f4f1e6a'
        },
        alreadyAdded: {
            message: 'That user has already been added to that list.',
            code: 'ALREADY_ADDED',
            id: '1de7c884-1595-49e9-857e-61f12f4d4fc5'
        },
        youHaveBeenBlocked: {
            message: 'You cannot push this user because you have been blocked by this user.',
            code: 'YOU_HAVE_BEEN_BLOCKED',
            id: '990232c5-3f9d-4d83-9f3f-ef27b6332a4b'
        },
        tooManyUsers: {
            message: 'You can not push users any more.',
            code: 'TOO_MANY_USERS',
            id: '2dd9752e-a338-413d-8eec-41814430989b'
        }
    }
};
export const paramDef = {
    type: 'object',
    properties: {
        listId: {
            type: 'string',
            format: 'misskey:id'
        },
        userId: {
            type: 'string',
            format: 'misskey:id'
        }
    },
    required: [
        'listId',
        'userId'
    ]
};
export default class _class extends Endpoint {
    userListsRepository;
    userListMembershipsRepository;
    blockingsRepository;
    getterService;
    userListService;
    constructor(userListsRepository, userListMembershipsRepository, blockingsRepository, getterService, userListService){
        super(meta, paramDef, async (ps, me)=>{
            // Fetch the list
            const userList = await this.userListsRepository.findOneBy({
                id: ps.listId,
                userId: me.id
            });
            if (userList == null) {
                throw new ApiError(meta.errors.noSuchList);
            }
            // Fetch the user
            const user = await this.getterService.getUser(ps.userId).catch((err)=>{
                if (err.id === '15348ddd-432d-49c2-8a5a-8069753becff') throw new ApiError(meta.errors.noSuchUser);
                throw err;
            });
            // Check blocking
            if (user.id !== me.id) {
                const blockExist = await this.blockingsRepository.exists({
                    where: {
                        blockerId: user.id,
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
                    userId: user.id
                }
            });
            if (exist) {
                throw new ApiError(meta.errors.alreadyAdded);
            }
            try {
                await this.userListService.addMember(user, userList, me);
            } catch (err) {
                if (err instanceof UserListService.TooManyUsersError) {
                    throw new ApiError(meta.errors.tooManyUsers);
                }
                throw err;
            }
        }), this.userListsRepository = userListsRepository, this.userListMembershipsRepository = userListMembershipsRepository, this.blockingsRepository = blockingsRepository, this.getterService = getterService, this.userListService = userListService;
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
        typeof GetterService === "undefined" ? Object : GetterService,
        typeof UserListService === "undefined" ? Object : UserListService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy91c2Vycy9saXN0cy9wdXNoLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBJbmplY3QsIEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgbXMgZnJvbSAnbXMnO1xuaW1wb3J0IHR5cGUgeyBVc2VyTGlzdHNSZXBvc2l0b3J5LCBVc2VyTGlzdE1lbWJlcnNoaXBzUmVwb3NpdG9yeSwgQmxvY2tpbmdzUmVwb3NpdG9yeSB9IGZyb20gJ0AvbW9kZWxzL18uanMnO1xuaW1wb3J0IHsgRW5kcG9pbnQgfSBmcm9tICdAL3NlcnZlci9hcGkvZW5kcG9pbnQtYmFzZS5qcyc7XG5pbXBvcnQgeyBHZXR0ZXJTZXJ2aWNlIH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL0dldHRlclNlcnZpY2UuanMnO1xuaW1wb3J0IHsgVXNlckxpc3RTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL1VzZXJMaXN0U2VydmljZS5qcyc7XG5pbXBvcnQgeyBESSB9IGZyb20gJ0AvZGktc3ltYm9scy5qcyc7XG5pbXBvcnQgeyBBcGlFcnJvciB9IGZyb20gJy4uLy4uLy4uL2Vycm9yLmpzJztcblxuZXhwb3J0IGNvbnN0IG1ldGEgPSB7XG5cdHRhZ3M6IFsnbGlzdHMnLCAndXNlcnMnXSxcblxuXHRyZXF1aXJlQ3JlZGVudGlhbDogdHJ1ZSxcblxuXHRwcm9oaWJpdE1vdmVkOiB0cnVlLFxuXG5cdGtpbmQ6ICd3cml0ZTphY2NvdW50JyxcblxuXHRkZXNjcmlwdGlvbjogJ0FkZCBhIHVzZXIgdG8gYW4gZXhpc3RpbmcgbGlzdC4nLFxuXG5cdGxpbWl0OiB7XG5cdFx0ZHVyYXRpb246IG1zKCcxaG91cicpLFxuXHRcdG1heDogMzAsXG5cdH0sXG5cblx0ZXJyb3JzOiB7XG5cdFx0bm9TdWNoTGlzdDoge1xuXHRcdFx0bWVzc2FnZTogJ05vIHN1Y2ggbGlzdC4nLFxuXHRcdFx0Y29kZTogJ05PX1NVQ0hfTElTVCcsXG5cdFx0XHRpZDogJzIyMTQ1MDFkLWFjOTYtNDA0OS1iNzE3LTkxZTQyMjcyYTcxMScsXG5cdFx0fSxcblxuXHRcdG5vU3VjaFVzZXI6IHtcblx0XHRcdG1lc3NhZ2U6ICdObyBzdWNoIHVzZXIuJyxcblx0XHRcdGNvZGU6ICdOT19TVUNIX1VTRVInLFxuXHRcdFx0aWQ6ICdhODlhYmQzZC1mMGJjLTRjY2UtYmViMS0yZjQ0NmY0ZjFlNmEnLFxuXHRcdH0sXG5cblx0XHRhbHJlYWR5QWRkZWQ6IHtcblx0XHRcdG1lc3NhZ2U6ICdUaGF0IHVzZXIgaGFzIGFscmVhZHkgYmVlbiBhZGRlZCB0byB0aGF0IGxpc3QuJyxcblx0XHRcdGNvZGU6ICdBTFJFQURZX0FEREVEJyxcblx0XHRcdGlkOiAnMWRlN2M4ODQtMTU5NS00OWU5LTg1N2UtNjFmMTJmNGQ0ZmM1Jyxcblx0XHR9LFxuXG5cdFx0eW91SGF2ZUJlZW5CbG9ja2VkOiB7XG5cdFx0XHRtZXNzYWdlOiAnWW91IGNhbm5vdCBwdXNoIHRoaXMgdXNlciBiZWNhdXNlIHlvdSBoYXZlIGJlZW4gYmxvY2tlZCBieSB0aGlzIHVzZXIuJyxcblx0XHRcdGNvZGU6ICdZT1VfSEFWRV9CRUVOX0JMT0NLRUQnLFxuXHRcdFx0aWQ6ICc5OTAyMzJjNS0zZjlkLTRkODMtOWYzZi1lZjI3YjYzMzJhNGInLFxuXHRcdH0sXG5cblx0XHR0b29NYW55VXNlcnM6IHtcblx0XHRcdG1lc3NhZ2U6ICdZb3UgY2FuIG5vdCBwdXNoIHVzZXJzIGFueSBtb3JlLicsXG5cdFx0XHRjb2RlOiAnVE9PX01BTllfVVNFUlMnLFxuXHRcdFx0aWQ6ICcyZGQ5NzUyZS1hMzM4LTQxM2QtOGVlYy00MTgxNDQzMDk4OWInLFxuXHRcdH0sXG5cdH0sXG59IGFzIGNvbnN0O1xuXG5leHBvcnQgY29uc3QgcGFyYW1EZWYgPSB7XG5cdHR5cGU6ICdvYmplY3QnLFxuXHRwcm9wZXJ0aWVzOiB7XG5cdFx0bGlzdElkOiB7IHR5cGU6ICdzdHJpbmcnLCBmb3JtYXQ6ICdtaXNza2V5OmlkJyB9LFxuXHRcdHVzZXJJZDogeyB0eXBlOiAnc3RyaW5nJywgZm9ybWF0OiAnbWlzc2tleTppZCcgfSxcblx0fSxcblx0cmVxdWlyZWQ6IFsnbGlzdElkJywgJ3VzZXJJZCddLFxufSBhcyBjb25zdDtcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGRlZmF1bHQgY2xhc3MgZXh0ZW5kcyBFbmRwb2ludDx0eXBlb2YgbWV0YSwgdHlwZW9mIHBhcmFtRGVmPiB7IC8vIGVzbGludC1kaXNhYmxlLWxpbmUgaW1wb3J0L25vLWRlZmF1bHQtZXhwb3J0XG5cdGNvbnN0cnVjdG9yKFxuXHRcdEBJbmplY3QoREkudXNlckxpc3RzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIHVzZXJMaXN0c1JlcG9zaXRvcnk6IFVzZXJMaXN0c1JlcG9zaXRvcnksXG5cblx0XHRASW5qZWN0KERJLnVzZXJMaXN0TWVtYmVyc2hpcHNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgdXNlckxpc3RNZW1iZXJzaGlwc1JlcG9zaXRvcnk6IFVzZXJMaXN0TWVtYmVyc2hpcHNSZXBvc2l0b3J5LFxuXG5cdFx0QEluamVjdChESS5ibG9ja2luZ3NSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgYmxvY2tpbmdzUmVwb3NpdG9yeTogQmxvY2tpbmdzUmVwb3NpdG9yeSxcblxuXHRcdHByaXZhdGUgZ2V0dGVyU2VydmljZTogR2V0dGVyU2VydmljZSxcblx0XHRwcml2YXRlIHVzZXJMaXN0U2VydmljZTogVXNlckxpc3RTZXJ2aWNlLFxuXHQpIHtcblx0XHRzdXBlcihtZXRhLCBwYXJhbURlZiwgYXN5bmMgKHBzLCBtZSkgPT4ge1xuXHRcdFx0Ly8gRmV0Y2ggdGhlIGxpc3Rcblx0XHRcdGNvbnN0IHVzZXJMaXN0ID0gYXdhaXQgdGhpcy51c2VyTGlzdHNSZXBvc2l0b3J5LmZpbmRPbmVCeSh7XG5cdFx0XHRcdGlkOiBwcy5saXN0SWQsXG5cdFx0XHRcdHVzZXJJZDogbWUuaWQsXG5cdFx0XHR9KTtcblxuXHRcdFx0aWYgKHVzZXJMaXN0ID09IG51bGwpIHtcblx0XHRcdFx0dGhyb3cgbmV3IEFwaUVycm9yKG1ldGEuZXJyb3JzLm5vU3VjaExpc3QpO1xuXHRcdFx0fVxuXG5cdFx0XHQvLyBGZXRjaCB0aGUgdXNlclxuXHRcdFx0Y29uc3QgdXNlciA9IGF3YWl0IHRoaXMuZ2V0dGVyU2VydmljZS5nZXRVc2VyKHBzLnVzZXJJZCkuY2F0Y2goZXJyID0+IHtcblx0XHRcdFx0aWYgKGVyci5pZCA9PT0gJzE1MzQ4ZGRkLTQzMmQtNDljMi04YTVhLTgwNjk3NTNiZWNmZicpIHRocm93IG5ldyBBcGlFcnJvcihtZXRhLmVycm9ycy5ub1N1Y2hVc2VyKTtcblx0XHRcdFx0dGhyb3cgZXJyO1xuXHRcdFx0fSk7XG5cblx0XHRcdC8vIENoZWNrIGJsb2NraW5nXG5cdFx0XHRpZiAodXNlci5pZCAhPT0gbWUuaWQpIHtcblx0XHRcdFx0Y29uc3QgYmxvY2tFeGlzdCA9IGF3YWl0IHRoaXMuYmxvY2tpbmdzUmVwb3NpdG9yeS5leGlzdHMoe1xuXHRcdFx0XHRcdHdoZXJlOiB7XG5cdFx0XHRcdFx0XHRibG9ja2VySWQ6IHVzZXIuaWQsXG5cdFx0XHRcdFx0XHRibG9ja2VlSWQ6IG1lLmlkLFxuXHRcdFx0XHRcdH0sXG5cdFx0XHRcdH0pO1xuXHRcdFx0XHRpZiAoYmxvY2tFeGlzdCkge1xuXHRcdFx0XHRcdHRocm93IG5ldyBBcGlFcnJvcihtZXRhLmVycm9ycy55b3VIYXZlQmVlbkJsb2NrZWQpO1xuXHRcdFx0XHR9XG5cdFx0XHR9XG5cblx0XHRcdGNvbnN0IGV4aXN0ID0gYXdhaXQgdGhpcy51c2VyTGlzdE1lbWJlcnNoaXBzUmVwb3NpdG9yeS5leGlzdHMoe1xuXHRcdFx0XHR3aGVyZToge1xuXHRcdFx0XHRcdHVzZXJMaXN0SWQ6IHVzZXJMaXN0LmlkLFxuXHRcdFx0XHRcdHVzZXJJZDogdXNlci5pZCxcblx0XHRcdFx0fSxcblx0XHRcdH0pO1xuXG5cdFx0XHRpZiAoZXhpc3QpIHtcblx0XHRcdFx0dGhyb3cgbmV3IEFwaUVycm9yKG1ldGEuZXJyb3JzLmFscmVhZHlBZGRlZCk7XG5cdFx0XHR9XG5cblx0XHRcdHRyeSB7XG5cdFx0XHRcdGF3YWl0IHRoaXMudXNlckxpc3RTZXJ2aWNlLmFkZE1lbWJlcih1c2VyLCB1c2VyTGlzdCwgbWUpO1xuXHRcdFx0fSBjYXRjaCAoZXJyKSB7XG5cdFx0XHRcdGlmIChlcnIgaW5zdGFuY2VvZiBVc2VyTGlzdFNlcnZpY2UuVG9vTWFueVVzZXJzRXJyb3IpIHtcblx0XHRcdFx0XHR0aHJvdyBuZXcgQXBpRXJyb3IobWV0YS5lcnJvcnMudG9vTWFueVVzZXJzKTtcblx0XHRcdFx0fVxuXG5cdFx0XHRcdHRocm93IGVycjtcblx0XHRcdH1cblx0XHR9KTtcblx0fVxufVxuIl0sIm5hbWVzIjpbIkluamVjdCIsIkluamVjdGFibGUiLCJtcyIsIkVuZHBvaW50IiwiR2V0dGVyU2VydmljZSIsIlVzZXJMaXN0U2VydmljZSIsIkRJIiwiQXBpRXJyb3IiLCJtZXRhIiwidGFncyIsInJlcXVpcmVDcmVkZW50aWFsIiwicHJvaGliaXRNb3ZlZCIsImtpbmQiLCJkZXNjcmlwdGlvbiIsImxpbWl0IiwiZHVyYXRpb24iLCJtYXgiLCJlcnJvcnMiLCJub1N1Y2hMaXN0IiwibWVzc2FnZSIsImNvZGUiLCJpZCIsIm5vU3VjaFVzZXIiLCJhbHJlYWR5QWRkZWQiLCJ5b3VIYXZlQmVlbkJsb2NrZWQiLCJ0b29NYW55VXNlcnMiLCJwYXJhbURlZiIsInR5cGUiLCJwcm9wZXJ0aWVzIiwibGlzdElkIiwiZm9ybWF0IiwidXNlcklkIiwicmVxdWlyZWQiLCJ1c2VyTGlzdHNSZXBvc2l0b3J5IiwidXNlckxpc3RNZW1iZXJzaGlwc1JlcG9zaXRvcnkiLCJibG9ja2luZ3NSZXBvc2l0b3J5IiwiZ2V0dGVyU2VydmljZSIsInVzZXJMaXN0U2VydmljZSIsInBzIiwibWUiLCJ1c2VyTGlzdCIsImZpbmRPbmVCeSIsInVzZXIiLCJnZXRVc2VyIiwiY2F0Y2giLCJlcnIiLCJibG9ja0V4aXN0IiwiZXhpc3RzIiwid2hlcmUiLCJibG9ja2VySWQiLCJibG9ja2VlSWQiLCJleGlzdCIsInVzZXJMaXN0SWQiLCJhZGRNZW1iZXIiLCJUb29NYW55VXNlcnNFcnJvciJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxNQUFNLEVBQUVDLFVBQVUsUUFBUSxpQkFBaUI7QUFDcEQsT0FBT0MsUUFBUSxLQUFLO0FBRXBCLFNBQVNDLFFBQVEsUUFBUSw0QkFBZ0M7QUFDekQsU0FBU0MsYUFBYSxRQUFRLDRCQUFnQztBQUM5RCxTQUFTQyxlQUFlLFFBQVEseUNBQTRCO0FBQzVELFNBQVNDLEVBQUUsUUFBUSwrQkFBa0I7QUFDckMsU0FBU0MsUUFBUSxRQUFRLG9CQUFvQjtBQUU3QyxPQUFPLE1BQU1DLE9BQU87SUFDbkJDLE1BQU07UUFBQztRQUFTO0tBQVE7SUFFeEJDLG1CQUFtQjtJQUVuQkMsZUFBZTtJQUVmQyxNQUFNO0lBRU5DLGFBQWE7SUFFYkMsT0FBTztRQUNOQyxVQUFVYixHQUFHO1FBQ2JjLEtBQUs7SUFDTjtJQUVBQyxRQUFRO1FBQ1BDLFlBQVk7WUFDWEMsU0FBUztZQUNUQyxNQUFNO1lBQ05DLElBQUk7UUFDTDtRQUVBQyxZQUFZO1lBQ1hILFNBQVM7WUFDVEMsTUFBTTtZQUNOQyxJQUFJO1FBQ0w7UUFFQUUsY0FBYztZQUNiSixTQUFTO1lBQ1RDLE1BQU07WUFDTkMsSUFBSTtRQUNMO1FBRUFHLG9CQUFvQjtZQUNuQkwsU0FBUztZQUNUQyxNQUFNO1lBQ05DLElBQUk7UUFDTDtRQUVBSSxjQUFjO1lBQ2JOLFNBQVM7WUFDVEMsTUFBTTtZQUNOQyxJQUFJO1FBQ0w7SUFDRDtBQUNELEVBQVc7QUFFWCxPQUFPLE1BQU1LLFdBQVc7SUFDdkJDLE1BQU07SUFDTkMsWUFBWTtRQUNYQyxRQUFRO1lBQUVGLE1BQU07WUFBVUcsUUFBUTtRQUFhO1FBQy9DQyxRQUFRO1lBQUVKLE1BQU07WUFBVUcsUUFBUTtRQUFhO0lBQ2hEO0lBQ0FFLFVBQVU7UUFBQztRQUFVO0tBQVM7QUFDL0IsRUFBVztBQUdYLGVBQWUscUJBQWM3Qjs7Ozs7O0lBQzVCLFlBQ0MsQUFDUThCLG1CQUF3QyxFQUVoRCxBQUNRQyw2QkFBNEQsRUFFcEUsQUFDUUMsbUJBQXdDLEVBRWhELEFBQVFDLGFBQTRCLEVBQ3BDLEFBQVFDLGVBQWdDLENBQ3ZDO1FBQ0QsS0FBSyxDQUFDN0IsTUFBTWtCLFVBQVUsT0FBT1ksSUFBSUM7WUFDaEMsaUJBQWlCO1lBQ2pCLE1BQU1DLFdBQVcsTUFBTSxJQUFJLENBQUNQLG1CQUFtQixDQUFDUSxTQUFTLENBQUM7Z0JBQ3pEcEIsSUFBSWlCLEdBQUdULE1BQU07Z0JBQ2JFLFFBQVFRLEdBQUdsQixFQUFFO1lBQ2Q7WUFFQSxJQUFJbUIsWUFBWSxNQUFNO2dCQUNyQixNQUFNLElBQUlqQyxTQUFTQyxLQUFLUyxNQUFNLENBQUNDLFVBQVU7WUFDMUM7WUFFQSxpQkFBaUI7WUFDakIsTUFBTXdCLE9BQU8sTUFBTSxJQUFJLENBQUNOLGFBQWEsQ0FBQ08sT0FBTyxDQUFDTCxHQUFHUCxNQUFNLEVBQUVhLEtBQUssQ0FBQ0MsQ0FBQUE7Z0JBQzlELElBQUlBLElBQUl4QixFQUFFLEtBQUssd0NBQXdDLE1BQU0sSUFBSWQsU0FBU0MsS0FBS1MsTUFBTSxDQUFDSyxVQUFVO2dCQUNoRyxNQUFNdUI7WUFDUDtZQUVBLGlCQUFpQjtZQUNqQixJQUFJSCxLQUFLckIsRUFBRSxLQUFLa0IsR0FBR2xCLEVBQUUsRUFBRTtnQkFDdEIsTUFBTXlCLGFBQWEsTUFBTSxJQUFJLENBQUNYLG1CQUFtQixDQUFDWSxNQUFNLENBQUM7b0JBQ3hEQyxPQUFPO3dCQUNOQyxXQUFXUCxLQUFLckIsRUFBRTt3QkFDbEI2QixXQUFXWCxHQUFHbEIsRUFBRTtvQkFDakI7Z0JBQ0Q7Z0JBQ0EsSUFBSXlCLFlBQVk7b0JBQ2YsTUFBTSxJQUFJdkMsU0FBU0MsS0FBS1MsTUFBTSxDQUFDTyxrQkFBa0I7Z0JBQ2xEO1lBQ0Q7WUFFQSxNQUFNMkIsUUFBUSxNQUFNLElBQUksQ0FBQ2pCLDZCQUE2QixDQUFDYSxNQUFNLENBQUM7Z0JBQzdEQyxPQUFPO29CQUNOSSxZQUFZWixTQUFTbkIsRUFBRTtvQkFDdkJVLFFBQVFXLEtBQUtyQixFQUFFO2dCQUNoQjtZQUNEO1lBRUEsSUFBSThCLE9BQU87Z0JBQ1YsTUFBTSxJQUFJNUMsU0FBU0MsS0FBS1MsTUFBTSxDQUFDTSxZQUFZO1lBQzVDO1lBRUEsSUFBSTtnQkFDSCxNQUFNLElBQUksQ0FBQ2MsZUFBZSxDQUFDZ0IsU0FBUyxDQUFDWCxNQUFNRixVQUFVRDtZQUN0RCxFQUFFLE9BQU9NLEtBQUs7Z0JBQ2IsSUFBSUEsZUFBZXhDLGdCQUFnQmlELGlCQUFpQixFQUFFO29CQUNyRCxNQUFNLElBQUkvQyxTQUFTQyxLQUFLUyxNQUFNLENBQUNRLFlBQVk7Z0JBQzVDO2dCQUVBLE1BQU1vQjtZQUNQO1FBQ0QsU0E3RFFaLHNCQUFBQSwwQkFHQUMsZ0NBQUFBLG9DQUdBQyxzQkFBQUEsMEJBRUFDLGdCQUFBQSxvQkFDQUMsa0JBQUFBO0lBcURUO0FBQ0Q7OzsyQkFoRWFKOzJCQUdBQzsyQkFHQUMifQ==