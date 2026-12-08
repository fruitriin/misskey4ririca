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
import { UserListEntityService } from "../../../../../core/entities/UserListEntityService.js";
import { DI } from "../../../../../di-symbols.js";
import { ApiError } from "../../../error.js";
export const meta = {
    tags: [
        'lists'
    ],
    requireCredential: true,
    kind: 'write:account',
    description: 'Update the properties of a list.',
    res: {
        type: 'object',
        optional: false,
        nullable: false,
        ref: 'UserList'
    },
    errors: {
        noSuchList: {
            message: 'No such list.',
            code: 'NO_SUCH_LIST',
            id: '796666fe-3dff-4d39-becb-8a5932c1d5b7'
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
        name: {
            type: 'string',
            minLength: 1,
            maxLength: 100
        },
        isPublic: {
            type: 'boolean'
        }
    },
    required: [
        'listId'
    ]
};
export default class _class extends Endpoint {
    userListsRepository;
    userListEntityService;
    constructor(userListsRepository, userListEntityService){
        super(meta, paramDef, async (ps, me)=>{
            const userList = await this.userListsRepository.findOneBy({
                id: ps.listId,
                userId: me.id
            });
            if (userList == null) {
                throw new ApiError(meta.errors.noSuchList);
            }
            await this.userListsRepository.update(userList.id, {
                name: ps.name,
                isPublic: ps.isPublic
            });
            return await this.userListEntityService.pack(userList.id);
        }), this.userListsRepository = userListsRepository, this.userListEntityService = userListEntityService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.userListsRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof UserListsRepository === "undefined" ? Object : UserListsRepository,
        typeof UserListEntityService === "undefined" ? Object : UserListEntityService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy91c2Vycy9saXN0cy91cGRhdGUudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEluamVjdCwgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB0eXBlIHsgVXNlckxpc3RzUmVwb3NpdG9yeSB9IGZyb20gJ0AvbW9kZWxzL18uanMnO1xuaW1wb3J0IHsgRW5kcG9pbnQgfSBmcm9tICdAL3NlcnZlci9hcGkvZW5kcG9pbnQtYmFzZS5qcyc7XG5pbXBvcnQgeyBVc2VyTGlzdEVudGl0eVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvZW50aXRpZXMvVXNlckxpc3RFbnRpdHlTZXJ2aWNlLmpzJztcbmltcG9ydCB7IERJIH0gZnJvbSAnQC9kaS1zeW1ib2xzLmpzJztcbmltcG9ydCB7IEFwaUVycm9yIH0gZnJvbSAnLi4vLi4vLi4vZXJyb3IuanMnO1xuXG5leHBvcnQgY29uc3QgbWV0YSA9IHtcblx0dGFnczogWydsaXN0cyddLFxuXG5cdHJlcXVpcmVDcmVkZW50aWFsOiB0cnVlLFxuXG5cdGtpbmQ6ICd3cml0ZTphY2NvdW50JyxcblxuXHRkZXNjcmlwdGlvbjogJ1VwZGF0ZSB0aGUgcHJvcGVydGllcyBvZiBhIGxpc3QuJyxcblxuXHRyZXM6IHtcblx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRyZWY6ICdVc2VyTGlzdCcsXG5cdH0sXG5cblx0ZXJyb3JzOiB7XG5cdFx0bm9TdWNoTGlzdDoge1xuXHRcdFx0bWVzc2FnZTogJ05vIHN1Y2ggbGlzdC4nLFxuXHRcdFx0Y29kZTogJ05PX1NVQ0hfTElTVCcsXG5cdFx0XHRpZDogJzc5NjY2NmZlLTNkZmYtNGQzOS1iZWNiLThhNTkzMmMxZDViNycsXG5cdFx0fSxcblx0fSxcbn0gYXMgY29uc3Q7XG5cbmV4cG9ydCBjb25zdCBwYXJhbURlZiA9IHtcblx0dHlwZTogJ29iamVjdCcsXG5cdHByb3BlcnRpZXM6IHtcblx0XHRsaXN0SWQ6IHsgdHlwZTogJ3N0cmluZycsIGZvcm1hdDogJ21pc3NrZXk6aWQnIH0sXG5cdFx0bmFtZTogeyB0eXBlOiAnc3RyaW5nJywgbWluTGVuZ3RoOiAxLCBtYXhMZW5ndGg6IDEwMCB9LFxuXHRcdGlzUHVibGljOiB7IHR5cGU6ICdib29sZWFuJyB9LFxuXHR9LFxuXHRyZXF1aXJlZDogWydsaXN0SWQnXSxcbn0gYXMgY29uc3Q7XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBkZWZhdWx0IGNsYXNzIGV4dGVuZHMgRW5kcG9pbnQ8dHlwZW9mIG1ldGEsIHR5cGVvZiBwYXJhbURlZj4geyAvLyBlc2xpbnQtZGlzYWJsZS1saW5lIGltcG9ydC9uby1kZWZhdWx0LWV4cG9ydFxuXHRjb25zdHJ1Y3Rvcihcblx0XHRASW5qZWN0KERJLnVzZXJMaXN0c1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSB1c2VyTGlzdHNSZXBvc2l0b3J5OiBVc2VyTGlzdHNSZXBvc2l0b3J5LFxuXG5cdFx0cHJpdmF0ZSB1c2VyTGlzdEVudGl0eVNlcnZpY2U6IFVzZXJMaXN0RW50aXR5U2VydmljZSxcblx0KSB7XG5cdFx0c3VwZXIobWV0YSwgcGFyYW1EZWYsIGFzeW5jIChwcywgbWUpID0+IHtcblx0XHRcdGNvbnN0IHVzZXJMaXN0ID0gYXdhaXQgdGhpcy51c2VyTGlzdHNSZXBvc2l0b3J5LmZpbmRPbmVCeSh7XG5cdFx0XHRcdGlkOiBwcy5saXN0SWQsXG5cdFx0XHRcdHVzZXJJZDogbWUuaWQsXG5cdFx0XHR9KTtcblxuXHRcdFx0aWYgKHVzZXJMaXN0ID09IG51bGwpIHtcblx0XHRcdFx0dGhyb3cgbmV3IEFwaUVycm9yKG1ldGEuZXJyb3JzLm5vU3VjaExpc3QpO1xuXHRcdFx0fVxuXG5cdFx0XHRhd2FpdCB0aGlzLnVzZXJMaXN0c1JlcG9zaXRvcnkudXBkYXRlKHVzZXJMaXN0LmlkLCB7XG5cdFx0XHRcdG5hbWU6IHBzLm5hbWUsXG5cdFx0XHRcdGlzUHVibGljOiBwcy5pc1B1YmxpYyxcblx0XHRcdH0pO1xuXG5cdFx0XHRyZXR1cm4gYXdhaXQgdGhpcy51c2VyTGlzdEVudGl0eVNlcnZpY2UucGFjayh1c2VyTGlzdC5pZCk7XG5cdFx0fSk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJJbmplY3QiLCJJbmplY3RhYmxlIiwiRW5kcG9pbnQiLCJVc2VyTGlzdEVudGl0eVNlcnZpY2UiLCJESSIsIkFwaUVycm9yIiwibWV0YSIsInRhZ3MiLCJyZXF1aXJlQ3JlZGVudGlhbCIsImtpbmQiLCJkZXNjcmlwdGlvbiIsInJlcyIsInR5cGUiLCJvcHRpb25hbCIsIm51bGxhYmxlIiwicmVmIiwiZXJyb3JzIiwibm9TdWNoTGlzdCIsIm1lc3NhZ2UiLCJjb2RlIiwiaWQiLCJwYXJhbURlZiIsInByb3BlcnRpZXMiLCJsaXN0SWQiLCJmb3JtYXQiLCJuYW1lIiwibWluTGVuZ3RoIiwibWF4TGVuZ3RoIiwiaXNQdWJsaWMiLCJyZXF1aXJlZCIsInVzZXJMaXN0c1JlcG9zaXRvcnkiLCJ1c2VyTGlzdEVudGl0eVNlcnZpY2UiLCJwcyIsIm1lIiwidXNlckxpc3QiLCJmaW5kT25lQnkiLCJ1c2VySWQiLCJ1cGRhdGUiLCJwYWNrIl0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLE1BQU0sRUFBRUMsVUFBVSxRQUFRLGlCQUFpQjtBQUVwRCxTQUFTQyxRQUFRLFFBQVEsNEJBQWdDO0FBQ3pELFNBQVNDLHFCQUFxQixRQUFRLHdEQUEyQztBQUNqRixTQUFTQyxFQUFFLFFBQVEsK0JBQWtCO0FBQ3JDLFNBQVNDLFFBQVEsUUFBUSxvQkFBb0I7QUFFN0MsT0FBTyxNQUFNQyxPQUFPO0lBQ25CQyxNQUFNO1FBQUM7S0FBUTtJQUVmQyxtQkFBbUI7SUFFbkJDLE1BQU07SUFFTkMsYUFBYTtJQUViQyxLQUFLO1FBQ0pDLE1BQU07UUFDTkMsVUFBVTtRQUFPQyxVQUFVO1FBQzNCQyxLQUFLO0lBQ047SUFFQUMsUUFBUTtRQUNQQyxZQUFZO1lBQ1hDLFNBQVM7WUFDVEMsTUFBTTtZQUNOQyxJQUFJO1FBQ0w7SUFDRDtBQUNELEVBQVc7QUFFWCxPQUFPLE1BQU1DLFdBQVc7SUFDdkJULE1BQU07SUFDTlUsWUFBWTtRQUNYQyxRQUFRO1lBQUVYLE1BQU07WUFBVVksUUFBUTtRQUFhO1FBQy9DQyxNQUFNO1lBQUViLE1BQU07WUFBVWMsV0FBVztZQUFHQyxXQUFXO1FBQUk7UUFDckRDLFVBQVU7WUFBRWhCLE1BQU07UUFBVTtJQUM3QjtJQUNBaUIsVUFBVTtRQUFDO0tBQVM7QUFDckIsRUFBVztBQUdYLGVBQWUscUJBQWMzQjs7O0lBQzVCLFlBQ0MsQUFDUTRCLG1CQUF3QyxFQUVoRCxBQUFRQyxxQkFBNEMsQ0FDbkQ7UUFDRCxLQUFLLENBQUN6QixNQUFNZSxVQUFVLE9BQU9XLElBQUlDO1lBQ2hDLE1BQU1DLFdBQVcsTUFBTSxJQUFJLENBQUNKLG1CQUFtQixDQUFDSyxTQUFTLENBQUM7Z0JBQ3pEZixJQUFJWSxHQUFHVCxNQUFNO2dCQUNiYSxRQUFRSCxHQUFHYixFQUFFO1lBQ2Q7WUFFQSxJQUFJYyxZQUFZLE1BQU07Z0JBQ3JCLE1BQU0sSUFBSTdCLFNBQVNDLEtBQUtVLE1BQU0sQ0FBQ0MsVUFBVTtZQUMxQztZQUVBLE1BQU0sSUFBSSxDQUFDYSxtQkFBbUIsQ0FBQ08sTUFBTSxDQUFDSCxTQUFTZCxFQUFFLEVBQUU7Z0JBQ2xESyxNQUFNTyxHQUFHUCxJQUFJO2dCQUNiRyxVQUFVSSxHQUFHSixRQUFRO1lBQ3RCO1lBRUEsT0FBTyxNQUFNLElBQUksQ0FBQ0cscUJBQXFCLENBQUNPLElBQUksQ0FBQ0osU0FBU2QsRUFBRTtRQUN6RCxTQXBCUVUsc0JBQUFBLDBCQUVBQyx3QkFBQUE7SUFtQlQ7QUFDRDs7OzJCQXZCYUQifQ==