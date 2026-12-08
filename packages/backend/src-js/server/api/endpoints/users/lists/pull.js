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
import { GetterService } from "../../../GetterService.js";
import { DI } from "../../../../../di-symbols.js";
import { UserListService } from "../../../../../core/UserListService.js";
import { ApiError } from "../../../error.js";
export const meta = {
    tags: [
        'lists',
        'users'
    ],
    requireCredential: true,
    prohibitMoved: true,
    kind: 'write:account',
    description: 'Remove a user from a list.',
    errors: {
        noSuchList: {
            message: 'No such list.',
            code: 'NO_SUCH_LIST',
            id: '7f44670e-ab16-43b8-b4c1-ccd2ee89cc02'
        },
        noSuchUser: {
            message: 'No such user.',
            code: 'NO_SUCH_USER',
            id: '588e7f72-c744-4a61-b180-d354e912bda2'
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
    userListService;
    getterService;
    constructor(userListsRepository, userListService, getterService){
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
            await this.userListService.removeMember(user, userList);
        }), this.userListsRepository = userListsRepository, this.userListService = userListService, this.getterService = getterService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.userListsRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof UserListsRepository === "undefined" ? Object : UserListsRepository,
        typeof UserListService === "undefined" ? Object : UserListService,
        typeof GetterService === "undefined" ? Object : GetterService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy91c2Vycy9saXN0cy9wdWxsLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBJbmplY3QsIEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgdHlwZSB7IFVzZXJMaXN0c1JlcG9zaXRvcnkgfSBmcm9tICdAL21vZGVscy9fLmpzJztcbmltcG9ydCB7IEVuZHBvaW50IH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL2VuZHBvaW50LWJhc2UuanMnO1xuaW1wb3J0IHsgR2V0dGVyU2VydmljZSB9IGZyb20gJ0Avc2VydmVyL2FwaS9HZXR0ZXJTZXJ2aWNlLmpzJztcbmltcG9ydCB7IERJIH0gZnJvbSAnQC9kaS1zeW1ib2xzLmpzJztcbmltcG9ydCB7IFVzZXJMaXN0U2VydmljZSB9IGZyb20gJ0AvY29yZS9Vc2VyTGlzdFNlcnZpY2UuanMnO1xuaW1wb3J0IHsgQXBpRXJyb3IgfSBmcm9tICcuLi8uLi8uLi9lcnJvci5qcyc7XG5cbmV4cG9ydCBjb25zdCBtZXRhID0ge1xuXHR0YWdzOiBbJ2xpc3RzJywgJ3VzZXJzJ10sXG5cblx0cmVxdWlyZUNyZWRlbnRpYWw6IHRydWUsXG5cblx0cHJvaGliaXRNb3ZlZDogdHJ1ZSxcblxuXHRraW5kOiAnd3JpdGU6YWNjb3VudCcsXG5cblx0ZGVzY3JpcHRpb246ICdSZW1vdmUgYSB1c2VyIGZyb20gYSBsaXN0LicsXG5cblx0ZXJyb3JzOiB7XG5cdFx0bm9TdWNoTGlzdDoge1xuXHRcdFx0bWVzc2FnZTogJ05vIHN1Y2ggbGlzdC4nLFxuXHRcdFx0Y29kZTogJ05PX1NVQ0hfTElTVCcsXG5cdFx0XHRpZDogJzdmNDQ2NzBlLWFiMTYtNDNiOC1iNGMxLWNjZDJlZTg5Y2MwMicsXG5cdFx0fSxcblxuXHRcdG5vU3VjaFVzZXI6IHtcblx0XHRcdG1lc3NhZ2U6ICdObyBzdWNoIHVzZXIuJyxcblx0XHRcdGNvZGU6ICdOT19TVUNIX1VTRVInLFxuXHRcdFx0aWQ6ICc1ODhlN2Y3Mi1jNzQ0LTRhNjEtYjE4MC1kMzU0ZTkxMmJkYTInLFxuXHRcdH0sXG5cdH0sXG59IGFzIGNvbnN0O1xuXG5leHBvcnQgY29uc3QgcGFyYW1EZWYgPSB7XG5cdHR5cGU6ICdvYmplY3QnLFxuXHRwcm9wZXJ0aWVzOiB7XG5cdFx0bGlzdElkOiB7IHR5cGU6ICdzdHJpbmcnLCBmb3JtYXQ6ICdtaXNza2V5OmlkJyB9LFxuXHRcdHVzZXJJZDogeyB0eXBlOiAnc3RyaW5nJywgZm9ybWF0OiAnbWlzc2tleTppZCcgfSxcblx0fSxcblx0cmVxdWlyZWQ6IFsnbGlzdElkJywgJ3VzZXJJZCddLFxufSBhcyBjb25zdDtcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGRlZmF1bHQgY2xhc3MgZXh0ZW5kcyBFbmRwb2ludDx0eXBlb2YgbWV0YSwgdHlwZW9mIHBhcmFtRGVmPiB7IC8vIGVzbGludC1kaXNhYmxlLWxpbmUgaW1wb3J0L25vLWRlZmF1bHQtZXhwb3J0XG5cdGNvbnN0cnVjdG9yKFxuXHRcdEBJbmplY3QoREkudXNlckxpc3RzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIHVzZXJMaXN0c1JlcG9zaXRvcnk6IFVzZXJMaXN0c1JlcG9zaXRvcnksXG5cblx0XHRwcml2YXRlIHVzZXJMaXN0U2VydmljZTogVXNlckxpc3RTZXJ2aWNlLFxuXHRcdHByaXZhdGUgZ2V0dGVyU2VydmljZTogR2V0dGVyU2VydmljZSxcblx0KSB7XG5cdFx0c3VwZXIobWV0YSwgcGFyYW1EZWYsIGFzeW5jIChwcywgbWUpID0+IHtcblx0XHRcdC8vIEZldGNoIHRoZSBsaXN0XG5cdFx0XHRjb25zdCB1c2VyTGlzdCA9IGF3YWl0IHRoaXMudXNlckxpc3RzUmVwb3NpdG9yeS5maW5kT25lQnkoe1xuXHRcdFx0XHRpZDogcHMubGlzdElkLFxuXHRcdFx0XHR1c2VySWQ6IG1lLmlkLFxuXHRcdFx0fSk7XG5cblx0XHRcdGlmICh1c2VyTGlzdCA9PSBudWxsKSB7XG5cdFx0XHRcdHRocm93IG5ldyBBcGlFcnJvcihtZXRhLmVycm9ycy5ub1N1Y2hMaXN0KTtcblx0XHRcdH1cblxuXHRcdFx0Ly8gRmV0Y2ggdGhlIHVzZXJcblx0XHRcdGNvbnN0IHVzZXIgPSBhd2FpdCB0aGlzLmdldHRlclNlcnZpY2UuZ2V0VXNlcihwcy51c2VySWQpLmNhdGNoKGVyciA9PiB7XG5cdFx0XHRcdGlmIChlcnIuaWQgPT09ICcxNTM0OGRkZC00MzJkLTQ5YzItOGE1YS04MDY5NzUzYmVjZmYnKSB0aHJvdyBuZXcgQXBpRXJyb3IobWV0YS5lcnJvcnMubm9TdWNoVXNlcik7XG5cdFx0XHRcdHRocm93IGVycjtcblx0XHRcdH0pO1xuXG5cdFx0XHRhd2FpdCB0aGlzLnVzZXJMaXN0U2VydmljZS5yZW1vdmVNZW1iZXIodXNlciwgdXNlckxpc3QpO1xuXHRcdH0pO1xuXHR9XG59XG4iXSwibmFtZXMiOlsiSW5qZWN0IiwiSW5qZWN0YWJsZSIsIkVuZHBvaW50IiwiR2V0dGVyU2VydmljZSIsIkRJIiwiVXNlckxpc3RTZXJ2aWNlIiwiQXBpRXJyb3IiLCJtZXRhIiwidGFncyIsInJlcXVpcmVDcmVkZW50aWFsIiwicHJvaGliaXRNb3ZlZCIsImtpbmQiLCJkZXNjcmlwdGlvbiIsImVycm9ycyIsIm5vU3VjaExpc3QiLCJtZXNzYWdlIiwiY29kZSIsImlkIiwibm9TdWNoVXNlciIsInBhcmFtRGVmIiwidHlwZSIsInByb3BlcnRpZXMiLCJsaXN0SWQiLCJmb3JtYXQiLCJ1c2VySWQiLCJyZXF1aXJlZCIsInVzZXJMaXN0c1JlcG9zaXRvcnkiLCJ1c2VyTGlzdFNlcnZpY2UiLCJnZXR0ZXJTZXJ2aWNlIiwicHMiLCJtZSIsInVzZXJMaXN0IiwiZmluZE9uZUJ5IiwidXNlciIsImdldFVzZXIiLCJjYXRjaCIsImVyciIsInJlbW92ZU1lbWJlciJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxNQUFNLEVBQUVDLFVBQVUsUUFBUSxpQkFBaUI7QUFFcEQsU0FBU0MsUUFBUSxRQUFRLDRCQUFnQztBQUN6RCxTQUFTQyxhQUFhLFFBQVEsNEJBQWdDO0FBQzlELFNBQVNDLEVBQUUsUUFBUSwrQkFBa0I7QUFDckMsU0FBU0MsZUFBZSxRQUFRLHlDQUE0QjtBQUM1RCxTQUFTQyxRQUFRLFFBQVEsb0JBQW9CO0FBRTdDLE9BQU8sTUFBTUMsT0FBTztJQUNuQkMsTUFBTTtRQUFDO1FBQVM7S0FBUTtJQUV4QkMsbUJBQW1CO0lBRW5CQyxlQUFlO0lBRWZDLE1BQU07SUFFTkMsYUFBYTtJQUViQyxRQUFRO1FBQ1BDLFlBQVk7WUFDWEMsU0FBUztZQUNUQyxNQUFNO1lBQ05DLElBQUk7UUFDTDtRQUVBQyxZQUFZO1lBQ1hILFNBQVM7WUFDVEMsTUFBTTtZQUNOQyxJQUFJO1FBQ0w7SUFDRDtBQUNELEVBQVc7QUFFWCxPQUFPLE1BQU1FLFdBQVc7SUFDdkJDLE1BQU07SUFDTkMsWUFBWTtRQUNYQyxRQUFRO1lBQUVGLE1BQU07WUFBVUcsUUFBUTtRQUFhO1FBQy9DQyxRQUFRO1lBQUVKLE1BQU07WUFBVUcsUUFBUTtRQUFhO0lBQ2hEO0lBQ0FFLFVBQVU7UUFBQztRQUFVO0tBQVM7QUFDL0IsRUFBVztBQUdYLGVBQWUscUJBQWN2Qjs7OztJQUM1QixZQUNDLEFBQ1F3QixtQkFBd0MsRUFFaEQsQUFBUUMsZUFBZ0MsRUFDeEMsQUFBUUMsYUFBNEIsQ0FDbkM7UUFDRCxLQUFLLENBQUNyQixNQUFNWSxVQUFVLE9BQU9VLElBQUlDO1lBQ2hDLGlCQUFpQjtZQUNqQixNQUFNQyxXQUFXLE1BQU0sSUFBSSxDQUFDTCxtQkFBbUIsQ0FBQ00sU0FBUyxDQUFDO2dCQUN6RGYsSUFBSVksR0FBR1AsTUFBTTtnQkFDYkUsUUFBUU0sR0FBR2IsRUFBRTtZQUNkO1lBRUEsSUFBSWMsWUFBWSxNQUFNO2dCQUNyQixNQUFNLElBQUl6QixTQUFTQyxLQUFLTSxNQUFNLENBQUNDLFVBQVU7WUFDMUM7WUFFQSxpQkFBaUI7WUFDakIsTUFBTW1CLE9BQU8sTUFBTSxJQUFJLENBQUNMLGFBQWEsQ0FBQ00sT0FBTyxDQUFDTCxHQUFHTCxNQUFNLEVBQUVXLEtBQUssQ0FBQ0MsQ0FBQUE7Z0JBQzlELElBQUlBLElBQUluQixFQUFFLEtBQUssd0NBQXdDLE1BQU0sSUFBSVgsU0FBU0MsS0FBS00sTUFBTSxDQUFDSyxVQUFVO2dCQUNoRyxNQUFNa0I7WUFDUDtZQUVBLE1BQU0sSUFBSSxDQUFDVCxlQUFlLENBQUNVLFlBQVksQ0FBQ0osTUFBTUY7UUFDL0MsU0F2QlFMLHNCQUFBQSwwQkFFQUMsa0JBQUFBLHNCQUNBQyxnQkFBQUE7SUFxQlQ7QUFDRDs7OzJCQTFCYUYifQ==