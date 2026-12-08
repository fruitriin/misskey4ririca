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
        },
        withReplies: {
            type: 'boolean'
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
            await this.userListService.updateMembership(user, userList, {
                withReplies: ps.withReplies
            });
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

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy91c2Vycy9saXN0cy91cGRhdGUtbWVtYmVyc2hpcC50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0LCBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHR5cGUgeyBVc2VyTGlzdHNSZXBvc2l0b3J5IH0gZnJvbSAnQC9tb2RlbHMvXy5qcyc7XG5pbXBvcnQgeyBFbmRwb2ludCB9IGZyb20gJ0Avc2VydmVyL2FwaS9lbmRwb2ludC1iYXNlLmpzJztcbmltcG9ydCB7IEdldHRlclNlcnZpY2UgfSBmcm9tICdAL3NlcnZlci9hcGkvR2V0dGVyU2VydmljZS5qcyc7XG5pbXBvcnQgeyBESSB9IGZyb20gJ0AvZGktc3ltYm9scy5qcyc7XG5pbXBvcnQgeyBVc2VyTGlzdFNlcnZpY2UgfSBmcm9tICdAL2NvcmUvVXNlckxpc3RTZXJ2aWNlLmpzJztcbmltcG9ydCB7IEFwaUVycm9yIH0gZnJvbSAnLi4vLi4vLi4vZXJyb3IuanMnO1xuXG5leHBvcnQgY29uc3QgbWV0YSA9IHtcblx0dGFnczogWydsaXN0cycsICd1c2VycyddLFxuXG5cdHJlcXVpcmVDcmVkZW50aWFsOiB0cnVlLFxuXG5cdHByb2hpYml0TW92ZWQ6IHRydWUsXG5cblx0a2luZDogJ3dyaXRlOmFjY291bnQnLFxuXG5cdGVycm9yczoge1xuXHRcdG5vU3VjaExpc3Q6IHtcblx0XHRcdG1lc3NhZ2U6ICdObyBzdWNoIGxpc3QuJyxcblx0XHRcdGNvZGU6ICdOT19TVUNIX0xJU1QnLFxuXHRcdFx0aWQ6ICc3ZjQ0NjcwZS1hYjE2LTQzYjgtYjRjMS1jY2QyZWU4OWNjMDInLFxuXHRcdH0sXG5cblx0XHRub1N1Y2hVc2VyOiB7XG5cdFx0XHRtZXNzYWdlOiAnTm8gc3VjaCB1c2VyLicsXG5cdFx0XHRjb2RlOiAnTk9fU1VDSF9VU0VSJyxcblx0XHRcdGlkOiAnNTg4ZTdmNzItYzc0NC00YTYxLWIxODAtZDM1NGU5MTJiZGEyJyxcblx0XHR9LFxuXHR9LFxufSBhcyBjb25zdDtcblxuZXhwb3J0IGNvbnN0IHBhcmFtRGVmID0ge1xuXHR0eXBlOiAnb2JqZWN0Jyxcblx0cHJvcGVydGllczoge1xuXHRcdGxpc3RJZDogeyB0eXBlOiAnc3RyaW5nJywgZm9ybWF0OiAnbWlzc2tleTppZCcgfSxcblx0XHR1c2VySWQ6IHsgdHlwZTogJ3N0cmluZycsIGZvcm1hdDogJ21pc3NrZXk6aWQnIH0sXG5cdFx0d2l0aFJlcGxpZXM6IHsgdHlwZTogJ2Jvb2xlYW4nIH0sXG5cdH0sXG5cdHJlcXVpcmVkOiBbJ2xpc3RJZCcsICd1c2VySWQnXSxcbn0gYXMgY29uc3Q7XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBkZWZhdWx0IGNsYXNzIGV4dGVuZHMgRW5kcG9pbnQ8dHlwZW9mIG1ldGEsIHR5cGVvZiBwYXJhbURlZj4geyAvLyBlc2xpbnQtZGlzYWJsZS1saW5lIGltcG9ydC9uby1kZWZhdWx0LWV4cG9ydFxuXHRjb25zdHJ1Y3Rvcihcblx0XHRASW5qZWN0KERJLnVzZXJMaXN0c1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSB1c2VyTGlzdHNSZXBvc2l0b3J5OiBVc2VyTGlzdHNSZXBvc2l0b3J5LFxuXG5cdFx0cHJpdmF0ZSB1c2VyTGlzdFNlcnZpY2U6IFVzZXJMaXN0U2VydmljZSxcblx0XHRwcml2YXRlIGdldHRlclNlcnZpY2U6IEdldHRlclNlcnZpY2UsXG5cdCkge1xuXHRcdHN1cGVyKG1ldGEsIHBhcmFtRGVmLCBhc3luYyAocHMsIG1lKSA9PiB7XG5cdFx0XHQvLyBGZXRjaCB0aGUgbGlzdFxuXHRcdFx0Y29uc3QgdXNlckxpc3QgPSBhd2FpdCB0aGlzLnVzZXJMaXN0c1JlcG9zaXRvcnkuZmluZE9uZUJ5KHtcblx0XHRcdFx0aWQ6IHBzLmxpc3RJZCxcblx0XHRcdFx0dXNlcklkOiBtZS5pZCxcblx0XHRcdH0pO1xuXG5cdFx0XHRpZiAodXNlckxpc3QgPT0gbnVsbCkge1xuXHRcdFx0XHR0aHJvdyBuZXcgQXBpRXJyb3IobWV0YS5lcnJvcnMubm9TdWNoTGlzdCk7XG5cdFx0XHR9XG5cblx0XHRcdC8vIEZldGNoIHRoZSB1c2VyXG5cdFx0XHRjb25zdCB1c2VyID0gYXdhaXQgdGhpcy5nZXR0ZXJTZXJ2aWNlLmdldFVzZXIocHMudXNlcklkKS5jYXRjaChlcnIgPT4ge1xuXHRcdFx0XHRpZiAoZXJyLmlkID09PSAnMTUzNDhkZGQtNDMyZC00OWMyLThhNWEtODA2OTc1M2JlY2ZmJykgdGhyb3cgbmV3IEFwaUVycm9yKG1ldGEuZXJyb3JzLm5vU3VjaFVzZXIpO1xuXHRcdFx0XHR0aHJvdyBlcnI7XG5cdFx0XHR9KTtcblxuXHRcdFx0YXdhaXQgdGhpcy51c2VyTGlzdFNlcnZpY2UudXBkYXRlTWVtYmVyc2hpcCh1c2VyLCB1c2VyTGlzdCwge1xuXHRcdFx0XHR3aXRoUmVwbGllczogcHMud2l0aFJlcGxpZXMsXG5cdFx0XHR9KTtcblx0XHR9KTtcblx0fVxufVxuIl0sIm5hbWVzIjpbIkluamVjdCIsIkluamVjdGFibGUiLCJFbmRwb2ludCIsIkdldHRlclNlcnZpY2UiLCJESSIsIlVzZXJMaXN0U2VydmljZSIsIkFwaUVycm9yIiwibWV0YSIsInRhZ3MiLCJyZXF1aXJlQ3JlZGVudGlhbCIsInByb2hpYml0TW92ZWQiLCJraW5kIiwiZXJyb3JzIiwibm9TdWNoTGlzdCIsIm1lc3NhZ2UiLCJjb2RlIiwiaWQiLCJub1N1Y2hVc2VyIiwicGFyYW1EZWYiLCJ0eXBlIiwicHJvcGVydGllcyIsImxpc3RJZCIsImZvcm1hdCIsInVzZXJJZCIsIndpdGhSZXBsaWVzIiwicmVxdWlyZWQiLCJ1c2VyTGlzdHNSZXBvc2l0b3J5IiwidXNlckxpc3RTZXJ2aWNlIiwiZ2V0dGVyU2VydmljZSIsInBzIiwibWUiLCJ1c2VyTGlzdCIsImZpbmRPbmVCeSIsInVzZXIiLCJnZXRVc2VyIiwiY2F0Y2giLCJlcnIiLCJ1cGRhdGVNZW1iZXJzaGlwIl0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLE1BQU0sRUFBRUMsVUFBVSxRQUFRLGlCQUFpQjtBQUVwRCxTQUFTQyxRQUFRLFFBQVEsNEJBQWdDO0FBQ3pELFNBQVNDLGFBQWEsUUFBUSw0QkFBZ0M7QUFDOUQsU0FBU0MsRUFBRSxRQUFRLCtCQUFrQjtBQUNyQyxTQUFTQyxlQUFlLFFBQVEseUNBQTRCO0FBQzVELFNBQVNDLFFBQVEsUUFBUSxvQkFBb0I7QUFFN0MsT0FBTyxNQUFNQyxPQUFPO0lBQ25CQyxNQUFNO1FBQUM7UUFBUztLQUFRO0lBRXhCQyxtQkFBbUI7SUFFbkJDLGVBQWU7SUFFZkMsTUFBTTtJQUVOQyxRQUFRO1FBQ1BDLFlBQVk7WUFDWEMsU0FBUztZQUNUQyxNQUFNO1lBQ05DLElBQUk7UUFDTDtRQUVBQyxZQUFZO1lBQ1hILFNBQVM7WUFDVEMsTUFBTTtZQUNOQyxJQUFJO1FBQ0w7SUFDRDtBQUNELEVBQVc7QUFFWCxPQUFPLE1BQU1FLFdBQVc7SUFDdkJDLE1BQU07SUFDTkMsWUFBWTtRQUNYQyxRQUFRO1lBQUVGLE1BQU07WUFBVUcsUUFBUTtRQUFhO1FBQy9DQyxRQUFRO1lBQUVKLE1BQU07WUFBVUcsUUFBUTtRQUFhO1FBQy9DRSxhQUFhO1lBQUVMLE1BQU07UUFBVTtJQUNoQztJQUNBTSxVQUFVO1FBQUM7UUFBVTtLQUFTO0FBQy9CLEVBQVc7QUFHWCxlQUFlLHFCQUFjdkI7Ozs7SUFDNUIsWUFDQyxBQUNRd0IsbUJBQXdDLEVBRWhELEFBQVFDLGVBQWdDLEVBQ3hDLEFBQVFDLGFBQTRCLENBQ25DO1FBQ0QsS0FBSyxDQUFDckIsTUFBTVcsVUFBVSxPQUFPVyxJQUFJQztZQUNoQyxpQkFBaUI7WUFDakIsTUFBTUMsV0FBVyxNQUFNLElBQUksQ0FBQ0wsbUJBQW1CLENBQUNNLFNBQVMsQ0FBQztnQkFDekRoQixJQUFJYSxHQUFHUixNQUFNO2dCQUNiRSxRQUFRTyxHQUFHZCxFQUFFO1lBQ2Q7WUFFQSxJQUFJZSxZQUFZLE1BQU07Z0JBQ3JCLE1BQU0sSUFBSXpCLFNBQVNDLEtBQUtLLE1BQU0sQ0FBQ0MsVUFBVTtZQUMxQztZQUVBLGlCQUFpQjtZQUNqQixNQUFNb0IsT0FBTyxNQUFNLElBQUksQ0FBQ0wsYUFBYSxDQUFDTSxPQUFPLENBQUNMLEdBQUdOLE1BQU0sRUFBRVksS0FBSyxDQUFDQyxDQUFBQTtnQkFDOUQsSUFBSUEsSUFBSXBCLEVBQUUsS0FBSyx3Q0FBd0MsTUFBTSxJQUFJVixTQUFTQyxLQUFLSyxNQUFNLENBQUNLLFVBQVU7Z0JBQ2hHLE1BQU1tQjtZQUNQO1lBRUEsTUFBTSxJQUFJLENBQUNULGVBQWUsQ0FBQ1UsZ0JBQWdCLENBQUNKLE1BQU1GLFVBQVU7Z0JBQzNEUCxhQUFhSyxHQUFHTCxXQUFXO1lBQzVCO1FBQ0QsU0F6QlFFLHNCQUFBQSwwQkFFQUMsa0JBQUFBLHNCQUNBQyxnQkFBQUE7SUF1QlQ7QUFDRDs7OzJCQTVCYUYifQ==