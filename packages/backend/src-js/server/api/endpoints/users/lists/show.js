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
        'lists',
        'account'
    ],
    requireCredential: false,
    kind: 'read:account',
    description: 'Show the properties of a list.',
    res: {
        type: 'object',
        optional: false,
        nullable: false,
        allOf: [
            {
                type: 'object',
                ref: 'UserList'
            },
            {
                type: 'object',
                optional: false,
                nullable: false,
                properties: {
                    likedCount: {
                        type: 'number',
                        optional: true,
                        nullable: false
                    },
                    isLiked: {
                        type: 'boolean',
                        optional: true,
                        nullable: false
                    }
                }
            }
        ]
    },
    errors: {
        noSuchList: {
            message: 'No such list.',
            code: 'NO_SUCH_LIST',
            id: '7bc05c21-1d7a-41ae-88f1-66820f4dc686'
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
        forPublic: {
            type: 'boolean',
            default: false
        }
    },
    required: [
        'listId'
    ]
};
export default class _class extends Endpoint {
    userListsRepository;
    userListFavoritesRepository;
    userListEntityService;
    constructor(userListsRepository, userListFavoritesRepository, userListEntityService){
        super(meta, paramDef, async (ps, me)=>{
            const additionalProperties = {};
            // Fetch the list
            const userList = await this.userListsRepository.findOneBy(!ps.forPublic && me !== null ? {
                id: ps.listId,
                userId: me.id
            } : {
                id: ps.listId,
                isPublic: true
            });
            if (userList == null) {
                throw new ApiError(meta.errors.noSuchList);
            }
            if (ps.forPublic && userList.isPublic) {
                additionalProperties.likedCount = await this.userListFavoritesRepository.countBy({
                    userListId: ps.listId
                });
                if (me !== null) {
                    additionalProperties.isLiked = await this.userListFavoritesRepository.exists({
                        where: {
                            userId: me.id,
                            userListId: ps.listId
                        }
                    });
                } else {
                    additionalProperties.isLiked = false;
                }
            }
            return {
                ...await this.userListEntityService.pack(userList),
                ...additionalProperties
            };
        }), this.userListsRepository = userListsRepository, this.userListFavoritesRepository = userListFavoritesRepository, this.userListEntityService = userListEntityService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.userListsRepository)),
    _ts_param(1, Inject(DI.userListFavoritesRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof UserListsRepository === "undefined" ? Object : UserListsRepository,
        typeof UserListFavoritesRepository === "undefined" ? Object : UserListFavoritesRepository,
        typeof UserListEntityService === "undefined" ? Object : UserListEntityService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy91c2Vycy9saXN0cy9zaG93LnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBJbmplY3QsIEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgdHlwZSB7IFVzZXJMaXN0c1JlcG9zaXRvcnksIFVzZXJMaXN0RmF2b3JpdGVzUmVwb3NpdG9yeSB9IGZyb20gJ0AvbW9kZWxzL18uanMnO1xuaW1wb3J0IHsgRW5kcG9pbnQgfSBmcm9tICdAL3NlcnZlci9hcGkvZW5kcG9pbnQtYmFzZS5qcyc7XG5pbXBvcnQgeyBVc2VyTGlzdEVudGl0eVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvZW50aXRpZXMvVXNlckxpc3RFbnRpdHlTZXJ2aWNlLmpzJztcbmltcG9ydCB7IERJIH0gZnJvbSAnQC9kaS1zeW1ib2xzLmpzJztcbmltcG9ydCB7IEFwaUVycm9yIH0gZnJvbSAnLi4vLi4vLi4vZXJyb3IuanMnO1xuXG5leHBvcnQgY29uc3QgbWV0YSA9IHtcblx0dGFnczogWydsaXN0cycsICdhY2NvdW50J10sXG5cblx0cmVxdWlyZUNyZWRlbnRpYWw6IGZhbHNlLFxuXG5cdGtpbmQ6ICdyZWFkOmFjY291bnQnLFxuXG5cdGRlc2NyaXB0aW9uOiAnU2hvdyB0aGUgcHJvcGVydGllcyBvZiBhIGxpc3QuJyxcblxuXHRyZXM6IHtcblx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRhbGxPZjogW1xuXHRcdFx0e1xuXHRcdFx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRcdFx0cmVmOiAnVXNlckxpc3QnLFxuXHRcdFx0fSxcblx0XHRcdHtcblx0XHRcdFx0dHlwZTogJ29iamVjdCcsXG5cdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0XHRwcm9wZXJ0aWVzOiB7XG5cdFx0XHRcdFx0bGlrZWRDb3VudDoge1xuXHRcdFx0XHRcdFx0dHlwZTogJ251bWJlcicsXG5cdFx0XHRcdFx0XHRvcHRpb25hbDogdHJ1ZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0XHRcdH0sXG5cdFx0XHRcdFx0aXNMaWtlZDoge1xuXHRcdFx0XHRcdFx0dHlwZTogJ2Jvb2xlYW4nLFxuXHRcdFx0XHRcdFx0b3B0aW9uYWw6IHRydWUsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdFx0XHR9LFxuXHRcdFx0XHR9LFxuXHRcdFx0fSxcblx0XHRdLFxuXHR9LFxuXG5cdGVycm9yczoge1xuXHRcdG5vU3VjaExpc3Q6IHtcblx0XHRcdG1lc3NhZ2U6ICdObyBzdWNoIGxpc3QuJyxcblx0XHRcdGNvZGU6ICdOT19TVUNIX0xJU1QnLFxuXHRcdFx0aWQ6ICc3YmMwNWMyMS0xZDdhLTQxYWUtODhmMS02NjgyMGY0ZGM2ODYnLFxuXHRcdH0sXG5cdH0sXG59IGFzIGNvbnN0O1xuXG5leHBvcnQgY29uc3QgcGFyYW1EZWYgPSB7XG5cdHR5cGU6ICdvYmplY3QnLFxuXHRwcm9wZXJ0aWVzOiB7XG5cdFx0bGlzdElkOiB7IHR5cGU6ICdzdHJpbmcnLCBmb3JtYXQ6ICdtaXNza2V5OmlkJyB9LFxuXHRcdGZvclB1YmxpYzogeyB0eXBlOiAnYm9vbGVhbicsIGRlZmF1bHQ6IGZhbHNlIH0sXG5cdH0sXG5cdHJlcXVpcmVkOiBbJ2xpc3RJZCddLFxufSBhcyBjb25zdDtcblxuQEluamVjdGFibGUoKSAvLyBlc2xpbnQtZGlzYWJsZS1uZXh0LWxpbmUgaW1wb3J0L25vLWRlZmF1bHQtZXhwb3J0XG5leHBvcnQgZGVmYXVsdCBjbGFzcyBleHRlbmRzIEVuZHBvaW50PHR5cGVvZiBtZXRhLCB0eXBlb2YgcGFyYW1EZWY+IHtcblx0Y29uc3RydWN0b3IoXG5cdFx0QEluamVjdChESS51c2VyTGlzdHNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgdXNlckxpc3RzUmVwb3NpdG9yeTogVXNlckxpc3RzUmVwb3NpdG9yeSxcblxuXHRcdEBJbmplY3QoREkudXNlckxpc3RGYXZvcml0ZXNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgdXNlckxpc3RGYXZvcml0ZXNSZXBvc2l0b3J5OiBVc2VyTGlzdEZhdm9yaXRlc1JlcG9zaXRvcnksXG5cblx0XHRwcml2YXRlIHVzZXJMaXN0RW50aXR5U2VydmljZTogVXNlckxpc3RFbnRpdHlTZXJ2aWNlLFxuXHQpIHtcblx0XHRzdXBlcihtZXRhLCBwYXJhbURlZiwgYXN5bmMgKHBzLCBtZSkgPT4ge1xuXHRcdFx0Y29uc3QgYWRkaXRpb25hbFByb3BlcnRpZXM6IFBhcnRpYWw8eyBsaWtlZENvdW50OiBudW1iZXIsIGlzTGlrZWQ6IGJvb2xlYW4gfT4gPSB7fTtcblx0XHRcdC8vIEZldGNoIHRoZSBsaXN0XG5cdFx0XHRjb25zdCB1c2VyTGlzdCA9IGF3YWl0IHRoaXMudXNlckxpc3RzUmVwb3NpdG9yeS5maW5kT25lQnkoIXBzLmZvclB1YmxpYyAmJiBtZSAhPT0gbnVsbCA/IHtcblx0XHRcdFx0aWQ6IHBzLmxpc3RJZCxcblx0XHRcdFx0dXNlcklkOiBtZS5pZCxcblx0XHRcdH0gOiB7XG5cdFx0XHRcdGlkOiBwcy5saXN0SWQsXG5cdFx0XHRcdGlzUHVibGljOiB0cnVlLFxuXHRcdFx0fSk7XG5cblx0XHRcdGlmICh1c2VyTGlzdCA9PSBudWxsKSB7XG5cdFx0XHRcdHRocm93IG5ldyBBcGlFcnJvcihtZXRhLmVycm9ycy5ub1N1Y2hMaXN0KTtcblx0XHRcdH1cblxuXHRcdFx0aWYgKHBzLmZvclB1YmxpYyAmJiB1c2VyTGlzdC5pc1B1YmxpYykge1xuXHRcdFx0XHRhZGRpdGlvbmFsUHJvcGVydGllcy5saWtlZENvdW50ID0gYXdhaXQgdGhpcy51c2VyTGlzdEZhdm9yaXRlc1JlcG9zaXRvcnkuY291bnRCeSh7XG5cdFx0XHRcdFx0dXNlckxpc3RJZDogcHMubGlzdElkLFxuXHRcdFx0XHR9KTtcblx0XHRcdFx0aWYgKG1lICE9PSBudWxsKSB7XG5cdFx0XHRcdFx0YWRkaXRpb25hbFByb3BlcnRpZXMuaXNMaWtlZCA9IGF3YWl0IHRoaXMudXNlckxpc3RGYXZvcml0ZXNSZXBvc2l0b3J5LmV4aXN0cyh7XG5cdFx0XHRcdFx0XHR3aGVyZToge1xuXHRcdFx0XHRcdFx0XHR1c2VySWQ6IG1lLmlkLFxuXHRcdFx0XHRcdFx0XHR1c2VyTGlzdElkOiBwcy5saXN0SWQsXG5cdFx0XHRcdFx0XHR9LFxuXHRcdFx0XHRcdH0pO1xuXHRcdFx0XHR9IGVsc2Uge1xuXHRcdFx0XHRcdGFkZGl0aW9uYWxQcm9wZXJ0aWVzLmlzTGlrZWQgPSBmYWxzZTtcblx0XHRcdFx0fVxuXHRcdFx0fVxuXHRcdFx0cmV0dXJuIHtcblx0XHRcdFx0Li4uYXdhaXQgdGhpcy51c2VyTGlzdEVudGl0eVNlcnZpY2UucGFjayh1c2VyTGlzdCksXG5cdFx0XHRcdC4uLmFkZGl0aW9uYWxQcm9wZXJ0aWVzLFxuXHRcdFx0fTtcblx0XHR9KTtcblx0fVxufVxuIl0sIm5hbWVzIjpbIkluamVjdCIsIkluamVjdGFibGUiLCJFbmRwb2ludCIsIlVzZXJMaXN0RW50aXR5U2VydmljZSIsIkRJIiwiQXBpRXJyb3IiLCJtZXRhIiwidGFncyIsInJlcXVpcmVDcmVkZW50aWFsIiwia2luZCIsImRlc2NyaXB0aW9uIiwicmVzIiwidHlwZSIsIm9wdGlvbmFsIiwibnVsbGFibGUiLCJhbGxPZiIsInJlZiIsInByb3BlcnRpZXMiLCJsaWtlZENvdW50IiwiaXNMaWtlZCIsImVycm9ycyIsIm5vU3VjaExpc3QiLCJtZXNzYWdlIiwiY29kZSIsImlkIiwicGFyYW1EZWYiLCJsaXN0SWQiLCJmb3JtYXQiLCJmb3JQdWJsaWMiLCJkZWZhdWx0IiwicmVxdWlyZWQiLCJ1c2VyTGlzdHNSZXBvc2l0b3J5IiwidXNlckxpc3RGYXZvcml0ZXNSZXBvc2l0b3J5IiwidXNlckxpc3RFbnRpdHlTZXJ2aWNlIiwicHMiLCJtZSIsImFkZGl0aW9uYWxQcm9wZXJ0aWVzIiwidXNlckxpc3QiLCJmaW5kT25lQnkiLCJ1c2VySWQiLCJpc1B1YmxpYyIsImNvdW50QnkiLCJ1c2VyTGlzdElkIiwiZXhpc3RzIiwid2hlcmUiLCJwYWNrIl0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLE1BQU0sRUFBRUMsVUFBVSxRQUFRLGlCQUFpQjtBQUVwRCxTQUFTQyxRQUFRLFFBQVEsNEJBQWdDO0FBQ3pELFNBQVNDLHFCQUFxQixRQUFRLHdEQUEyQztBQUNqRixTQUFTQyxFQUFFLFFBQVEsK0JBQWtCO0FBQ3JDLFNBQVNDLFFBQVEsUUFBUSxvQkFBb0I7QUFFN0MsT0FBTyxNQUFNQyxPQUFPO0lBQ25CQyxNQUFNO1FBQUM7UUFBUztLQUFVO0lBRTFCQyxtQkFBbUI7SUFFbkJDLE1BQU07SUFFTkMsYUFBYTtJQUViQyxLQUFLO1FBQ0pDLE1BQU07UUFDTkMsVUFBVTtRQUFPQyxVQUFVO1FBQzNCQyxPQUFPO1lBQ047Z0JBQ0NILE1BQU07Z0JBQ05JLEtBQUs7WUFDTjtZQUNBO2dCQUNDSixNQUFNO2dCQUNOQyxVQUFVO2dCQUFPQyxVQUFVO2dCQUMzQkcsWUFBWTtvQkFDWEMsWUFBWTt3QkFDWE4sTUFBTTt3QkFDTkMsVUFBVTt3QkFBTUMsVUFBVTtvQkFDM0I7b0JBQ0FLLFNBQVM7d0JBQ1JQLE1BQU07d0JBQ05DLFVBQVU7d0JBQU1DLFVBQVU7b0JBQzNCO2dCQUNEO1lBQ0Q7U0FDQTtJQUNGO0lBRUFNLFFBQVE7UUFDUEMsWUFBWTtZQUNYQyxTQUFTO1lBQ1RDLE1BQU07WUFDTkMsSUFBSTtRQUNMO0lBQ0Q7QUFDRCxFQUFXO0FBRVgsT0FBTyxNQUFNQyxXQUFXO0lBQ3ZCYixNQUFNO0lBQ05LLFlBQVk7UUFDWFMsUUFBUTtZQUFFZCxNQUFNO1lBQVVlLFFBQVE7UUFBYTtRQUMvQ0MsV0FBVztZQUFFaEIsTUFBTTtZQUFXaUIsU0FBUztRQUFNO0lBQzlDO0lBQ0FDLFVBQVU7UUFBQztLQUFTO0FBQ3JCLEVBQVc7QUFHWCxlQUFlLHFCQUFjNUI7Ozs7SUFDNUIsWUFDQyxBQUNRNkIsbUJBQXdDLEVBRWhELEFBQ1FDLDJCQUF3RCxFQUVoRSxBQUFRQyxxQkFBNEMsQ0FDbkQ7UUFDRCxLQUFLLENBQUMzQixNQUFNbUIsVUFBVSxPQUFPUyxJQUFJQztZQUNoQyxNQUFNQyx1QkFBMEUsQ0FBQztZQUNqRixpQkFBaUI7WUFDakIsTUFBTUMsV0FBVyxNQUFNLElBQUksQ0FBQ04sbUJBQW1CLENBQUNPLFNBQVMsQ0FBQyxDQUFDSixHQUFHTixTQUFTLElBQUlPLE9BQU8sT0FBTztnQkFDeEZYLElBQUlVLEdBQUdSLE1BQU07Z0JBQ2JhLFFBQVFKLEdBQUdYLEVBQUU7WUFDZCxJQUFJO2dCQUNIQSxJQUFJVSxHQUFHUixNQUFNO2dCQUNiYyxVQUFVO1lBQ1g7WUFFQSxJQUFJSCxZQUFZLE1BQU07Z0JBQ3JCLE1BQU0sSUFBSWhDLFNBQVNDLEtBQUtjLE1BQU0sQ0FBQ0MsVUFBVTtZQUMxQztZQUVBLElBQUlhLEdBQUdOLFNBQVMsSUFBSVMsU0FBU0csUUFBUSxFQUFFO2dCQUN0Q0oscUJBQXFCbEIsVUFBVSxHQUFHLE1BQU0sSUFBSSxDQUFDYywyQkFBMkIsQ0FBQ1MsT0FBTyxDQUFDO29CQUNoRkMsWUFBWVIsR0FBR1IsTUFBTTtnQkFDdEI7Z0JBQ0EsSUFBSVMsT0FBTyxNQUFNO29CQUNoQkMscUJBQXFCakIsT0FBTyxHQUFHLE1BQU0sSUFBSSxDQUFDYSwyQkFBMkIsQ0FBQ1csTUFBTSxDQUFDO3dCQUM1RUMsT0FBTzs0QkFDTkwsUUFBUUosR0FBR1gsRUFBRTs0QkFDYmtCLFlBQVlSLEdBQUdSLE1BQU07d0JBQ3RCO29CQUNEO2dCQUNELE9BQU87b0JBQ05VLHFCQUFxQmpCLE9BQU8sR0FBRztnQkFDaEM7WUFDRDtZQUNBLE9BQU87Z0JBQ04sR0FBRyxNQUFNLElBQUksQ0FBQ2MscUJBQXFCLENBQUNZLElBQUksQ0FBQ1IsU0FBUztnQkFDbEQsR0FBR0Qsb0JBQW9CO1lBQ3hCO1FBQ0QsU0F6Q1FMLHNCQUFBQSwwQkFHQUMsOEJBQUFBLGtDQUVBQyx3QkFBQUE7SUFxQ1Q7QUFDRDs7OzJCQTVDYUY7MkJBR0FDIn0=