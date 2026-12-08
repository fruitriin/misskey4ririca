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
import { QueryService } from "../../../../../core/QueryService.js";
import { ApiError } from "../../../error.js";
export const meta = {
    tags: [
        'lists',
        'account'
    ],
    requireCredential: false,
    kind: 'read:account',
    errors: {
        noSuchList: {
            message: 'No such list.',
            code: 'NO_SUCH_LIST',
            id: '7bc05c21-1d7a-41ae-88f1-66820f4dc686'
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
                createdAt: {
                    type: 'string',
                    format: 'date-time'
                },
                userId: {
                    type: 'string',
                    format: 'misskey:id'
                },
                user: {
                    type: 'object',
                    ref: 'UserLite'
                },
                withReplies: {
                    type: 'boolean'
                }
            }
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
        },
        limit: {
            type: 'integer',
            minimum: 1,
            maximum: 100,
            default: 30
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
        }
    },
    required: [
        'listId'
    ]
};
export default class _class extends Endpoint {
    userListsRepository;
    userListMembershipsRepository;
    userListEntityService;
    queryService;
    constructor(userListsRepository, userListMembershipsRepository, userListEntityService, queryService){
        super(meta, paramDef, async (ps, me)=>{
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
            const query = this.queryService.makePaginationQuery(this.userListMembershipsRepository.createQueryBuilder('membership'), ps.sinceId, ps.untilId, ps.sinceDate, ps.untilDate).andWhere('membership.userListId = :userListId', {
                userListId: userList.id
            }).innerJoinAndSelect('membership.user', 'user');
            const memberships = await query.limit(ps.limit).getMany();
            return this.userListEntityService.packMembershipsMany(memberships);
        }), this.userListsRepository = userListsRepository, this.userListMembershipsRepository = userListMembershipsRepository, this.userListEntityService = userListEntityService, this.queryService = queryService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.userListsRepository)),
    _ts_param(1, Inject(DI.userListMembershipsRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof UserListsRepository === "undefined" ? Object : UserListsRepository,
        typeof UserListMembershipsRepository === "undefined" ? Object : UserListMembershipsRepository,
        typeof UserListEntityService === "undefined" ? Object : UserListEntityService,
        typeof QueryService === "undefined" ? Object : QueryService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy91c2Vycy9saXN0cy9nZXQtbWVtYmVyc2hpcHMudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEluamVjdCwgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB0eXBlIHsgVXNlckxpc3RzUmVwb3NpdG9yeSwgVXNlckxpc3RGYXZvcml0ZXNSZXBvc2l0b3J5LCBVc2VyTGlzdE1lbWJlcnNoaXBzUmVwb3NpdG9yeSB9IGZyb20gJ0AvbW9kZWxzL18uanMnO1xuaW1wb3J0IHsgRW5kcG9pbnQgfSBmcm9tICdAL3NlcnZlci9hcGkvZW5kcG9pbnQtYmFzZS5qcyc7XG5pbXBvcnQgeyBVc2VyTGlzdEVudGl0eVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvZW50aXRpZXMvVXNlckxpc3RFbnRpdHlTZXJ2aWNlLmpzJztcbmltcG9ydCB7IERJIH0gZnJvbSAnQC9kaS1zeW1ib2xzLmpzJztcbmltcG9ydCB7IFF1ZXJ5U2VydmljZSB9IGZyb20gJ0AvY29yZS9RdWVyeVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgQXBpRXJyb3IgfSBmcm9tICcuLi8uLi8uLi9lcnJvci5qcyc7XG5cbmV4cG9ydCBjb25zdCBtZXRhID0ge1xuXHR0YWdzOiBbJ2xpc3RzJywgJ2FjY291bnQnXSxcblxuXHRyZXF1aXJlQ3JlZGVudGlhbDogZmFsc2UsXG5cblx0a2luZDogJ3JlYWQ6YWNjb3VudCcsXG5cblx0ZXJyb3JzOiB7XG5cdFx0bm9TdWNoTGlzdDoge1xuXHRcdFx0bWVzc2FnZTogJ05vIHN1Y2ggbGlzdC4nLFxuXHRcdFx0Y29kZTogJ05PX1NVQ0hfTElTVCcsXG5cdFx0XHRpZDogJzdiYzA1YzIxLTFkN2EtNDFhZS04OGYxLTY2ODIwZjRkYzY4NicsXG5cdFx0fSxcblx0fSxcblxuXHRyZXM6IHtcblx0XHR0eXBlOiAnYXJyYXknLFxuXHRcdGl0ZW1zOiB7XG5cdFx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRcdG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdHByb3BlcnRpZXM6IHtcblx0XHRcdFx0aWQ6IHtcblx0XHRcdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdFx0XHRmb3JtYXQ6ICdtaXNza2V5OmlkJyxcblx0XHRcdFx0fSxcblx0XHRcdFx0Y3JlYXRlZEF0OiB7XG5cdFx0XHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRcdFx0Zm9ybWF0OiAnZGF0ZS10aW1lJyxcblx0XHRcdFx0fSxcblx0XHRcdFx0dXNlcklkOiB7XG5cdFx0XHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRcdFx0Zm9ybWF0OiAnbWlzc2tleTppZCcsXG5cdFx0XHRcdH0sXG5cdFx0XHRcdHVzZXI6IHtcblx0XHRcdFx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRcdFx0XHRyZWY6ICdVc2VyTGl0ZScsXG5cdFx0XHRcdH0sXG5cdFx0XHRcdHdpdGhSZXBsaWVzOiB7XG5cdFx0XHRcdFx0dHlwZTogJ2Jvb2xlYW4nLFxuXHRcdFx0XHR9LFxuXHRcdFx0fSxcblx0XHR9LFxuXHR9LFxufSBhcyBjb25zdDtcblxuZXhwb3J0IGNvbnN0IHBhcmFtRGVmID0ge1xuXHR0eXBlOiAnb2JqZWN0Jyxcblx0cHJvcGVydGllczoge1xuXHRcdGxpc3RJZDogeyB0eXBlOiAnc3RyaW5nJywgZm9ybWF0OiAnbWlzc2tleTppZCcgfSxcblx0XHRmb3JQdWJsaWM6IHsgdHlwZTogJ2Jvb2xlYW4nLCBkZWZhdWx0OiBmYWxzZSB9LFxuXHRcdGxpbWl0OiB7IHR5cGU6ICdpbnRlZ2VyJywgbWluaW11bTogMSwgbWF4aW11bTogMTAwLCBkZWZhdWx0OiAzMCB9LFxuXHRcdHNpbmNlSWQ6IHsgdHlwZTogJ3N0cmluZycsIGZvcm1hdDogJ21pc3NrZXk6aWQnIH0sXG5cdFx0dW50aWxJZDogeyB0eXBlOiAnc3RyaW5nJywgZm9ybWF0OiAnbWlzc2tleTppZCcgfSxcblx0XHRzaW5jZURhdGU6IHsgdHlwZTogJ2ludGVnZXInIH0sXG5cdFx0dW50aWxEYXRlOiB7IHR5cGU6ICdpbnRlZ2VyJyB9LFxuXHR9LFxuXHRyZXF1aXJlZDogWydsaXN0SWQnXSxcbn0gYXMgY29uc3Q7XG5cbkBJbmplY3RhYmxlKCkgLy8gZXNsaW50LWRpc2FibGUtbmV4dC1saW5lIGltcG9ydC9uby1kZWZhdWx0LWV4cG9ydFxuZXhwb3J0IGRlZmF1bHQgY2xhc3MgZXh0ZW5kcyBFbmRwb2ludDx0eXBlb2YgbWV0YSwgdHlwZW9mIHBhcmFtRGVmPiB7XG5cdGNvbnN0cnVjdG9yKFxuXHRcdEBJbmplY3QoREkudXNlckxpc3RzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIHVzZXJMaXN0c1JlcG9zaXRvcnk6IFVzZXJMaXN0c1JlcG9zaXRvcnksXG5cblx0XHRASW5qZWN0KERJLnVzZXJMaXN0TWVtYmVyc2hpcHNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgdXNlckxpc3RNZW1iZXJzaGlwc1JlcG9zaXRvcnk6IFVzZXJMaXN0TWVtYmVyc2hpcHNSZXBvc2l0b3J5LFxuXG5cdFx0cHJpdmF0ZSB1c2VyTGlzdEVudGl0eVNlcnZpY2U6IFVzZXJMaXN0RW50aXR5U2VydmljZSxcblx0XHRwcml2YXRlIHF1ZXJ5U2VydmljZTogUXVlcnlTZXJ2aWNlLFxuXHQpIHtcblx0XHRzdXBlcihtZXRhLCBwYXJhbURlZiwgYXN5bmMgKHBzLCBtZSkgPT4ge1xuXHRcdFx0Ly8gRmV0Y2ggdGhlIGxpc3Rcblx0XHRcdGNvbnN0IHVzZXJMaXN0ID0gYXdhaXQgdGhpcy51c2VyTGlzdHNSZXBvc2l0b3J5LmZpbmRPbmVCeSghcHMuZm9yUHVibGljICYmIG1lICE9PSBudWxsID8ge1xuXHRcdFx0XHRpZDogcHMubGlzdElkLFxuXHRcdFx0XHR1c2VySWQ6IG1lLmlkLFxuXHRcdFx0fSA6IHtcblx0XHRcdFx0aWQ6IHBzLmxpc3RJZCxcblx0XHRcdFx0aXNQdWJsaWM6IHRydWUsXG5cdFx0XHR9KTtcblxuXHRcdFx0aWYgKHVzZXJMaXN0ID09IG51bGwpIHtcblx0XHRcdFx0dGhyb3cgbmV3IEFwaUVycm9yKG1ldGEuZXJyb3JzLm5vU3VjaExpc3QpO1xuXHRcdFx0fVxuXG5cdFx0XHRjb25zdCBxdWVyeSA9IHRoaXMucXVlcnlTZXJ2aWNlLm1ha2VQYWdpbmF0aW9uUXVlcnkodGhpcy51c2VyTGlzdE1lbWJlcnNoaXBzUmVwb3NpdG9yeS5jcmVhdGVRdWVyeUJ1aWxkZXIoJ21lbWJlcnNoaXAnKSwgcHMuc2luY2VJZCwgcHMudW50aWxJZCwgcHMuc2luY2VEYXRlLCBwcy51bnRpbERhdGUpXG5cdFx0XHRcdC5hbmRXaGVyZSgnbWVtYmVyc2hpcC51c2VyTGlzdElkID0gOnVzZXJMaXN0SWQnLCB7IHVzZXJMaXN0SWQ6IHVzZXJMaXN0LmlkIH0pXG5cdFx0XHRcdC5pbm5lckpvaW5BbmRTZWxlY3QoJ21lbWJlcnNoaXAudXNlcicsICd1c2VyJyk7XG5cblx0XHRcdGNvbnN0IG1lbWJlcnNoaXBzID0gYXdhaXQgcXVlcnlcblx0XHRcdFx0LmxpbWl0KHBzLmxpbWl0KVxuXHRcdFx0XHQuZ2V0TWFueSgpO1xuXG5cdFx0XHRyZXR1cm4gdGhpcy51c2VyTGlzdEVudGl0eVNlcnZpY2UucGFja01lbWJlcnNoaXBzTWFueShtZW1iZXJzaGlwcyk7XG5cdFx0fSk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJJbmplY3QiLCJJbmplY3RhYmxlIiwiRW5kcG9pbnQiLCJVc2VyTGlzdEVudGl0eVNlcnZpY2UiLCJESSIsIlF1ZXJ5U2VydmljZSIsIkFwaUVycm9yIiwibWV0YSIsInRhZ3MiLCJyZXF1aXJlQ3JlZGVudGlhbCIsImtpbmQiLCJlcnJvcnMiLCJub1N1Y2hMaXN0IiwibWVzc2FnZSIsImNvZGUiLCJpZCIsInJlcyIsInR5cGUiLCJpdGVtcyIsIm51bGxhYmxlIiwicHJvcGVydGllcyIsImZvcm1hdCIsImNyZWF0ZWRBdCIsInVzZXJJZCIsInVzZXIiLCJyZWYiLCJ3aXRoUmVwbGllcyIsInBhcmFtRGVmIiwibGlzdElkIiwiZm9yUHVibGljIiwiZGVmYXVsdCIsImxpbWl0IiwibWluaW11bSIsIm1heGltdW0iLCJzaW5jZUlkIiwidW50aWxJZCIsInNpbmNlRGF0ZSIsInVudGlsRGF0ZSIsInJlcXVpcmVkIiwidXNlckxpc3RzUmVwb3NpdG9yeSIsInVzZXJMaXN0TWVtYmVyc2hpcHNSZXBvc2l0b3J5IiwidXNlckxpc3RFbnRpdHlTZXJ2aWNlIiwicXVlcnlTZXJ2aWNlIiwicHMiLCJtZSIsInVzZXJMaXN0IiwiZmluZE9uZUJ5IiwiaXNQdWJsaWMiLCJxdWVyeSIsIm1ha2VQYWdpbmF0aW9uUXVlcnkiLCJjcmVhdGVRdWVyeUJ1aWxkZXIiLCJhbmRXaGVyZSIsInVzZXJMaXN0SWQiLCJpbm5lckpvaW5BbmRTZWxlY3QiLCJtZW1iZXJzaGlwcyIsImdldE1hbnkiLCJwYWNrTWVtYmVyc2hpcHNNYW55Il0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLE1BQU0sRUFBRUMsVUFBVSxRQUFRLGlCQUFpQjtBQUVwRCxTQUFTQyxRQUFRLFFBQVEsNEJBQWdDO0FBQ3pELFNBQVNDLHFCQUFxQixRQUFRLHdEQUEyQztBQUNqRixTQUFTQyxFQUFFLFFBQVEsK0JBQWtCO0FBQ3JDLFNBQVNDLFlBQVksUUFBUSxzQ0FBeUI7QUFDdEQsU0FBU0MsUUFBUSxRQUFRLG9CQUFvQjtBQUU3QyxPQUFPLE1BQU1DLE9BQU87SUFDbkJDLE1BQU07UUFBQztRQUFTO0tBQVU7SUFFMUJDLG1CQUFtQjtJQUVuQkMsTUFBTTtJQUVOQyxRQUFRO1FBQ1BDLFlBQVk7WUFDWEMsU0FBUztZQUNUQyxNQUFNO1lBQ05DLElBQUk7UUFDTDtJQUNEO0lBRUFDLEtBQUs7UUFDSkMsTUFBTTtRQUNOQyxPQUFPO1lBQ05ELE1BQU07WUFDTkUsVUFBVTtZQUNWQyxZQUFZO2dCQUNYTCxJQUFJO29CQUNIRSxNQUFNO29CQUNOSSxRQUFRO2dCQUNUO2dCQUNBQyxXQUFXO29CQUNWTCxNQUFNO29CQUNOSSxRQUFRO2dCQUNUO2dCQUNBRSxRQUFRO29CQUNQTixNQUFNO29CQUNOSSxRQUFRO2dCQUNUO2dCQUNBRyxNQUFNO29CQUNMUCxNQUFNO29CQUNOUSxLQUFLO2dCQUNOO2dCQUNBQyxhQUFhO29CQUNaVCxNQUFNO2dCQUNQO1lBQ0Q7UUFDRDtJQUNEO0FBQ0QsRUFBVztBQUVYLE9BQU8sTUFBTVUsV0FBVztJQUN2QlYsTUFBTTtJQUNORyxZQUFZO1FBQ1hRLFFBQVE7WUFBRVgsTUFBTTtZQUFVSSxRQUFRO1FBQWE7UUFDL0NRLFdBQVc7WUFBRVosTUFBTTtZQUFXYSxTQUFTO1FBQU07UUFDN0NDLE9BQU87WUFBRWQsTUFBTTtZQUFXZSxTQUFTO1lBQUdDLFNBQVM7WUFBS0gsU0FBUztRQUFHO1FBQ2hFSSxTQUFTO1lBQUVqQixNQUFNO1lBQVVJLFFBQVE7UUFBYTtRQUNoRGMsU0FBUztZQUFFbEIsTUFBTTtZQUFVSSxRQUFRO1FBQWE7UUFDaERlLFdBQVc7WUFBRW5CLE1BQU07UUFBVTtRQUM3Qm9CLFdBQVc7WUFBRXBCLE1BQU07UUFBVTtJQUM5QjtJQUNBcUIsVUFBVTtRQUFDO0tBQVM7QUFDckIsRUFBVztBQUdYLGVBQWUscUJBQWNwQzs7Ozs7SUFDNUIsWUFDQyxBQUNRcUMsbUJBQXdDLEVBRWhELEFBQ1FDLDZCQUE0RCxFQUVwRSxBQUFRQyxxQkFBNEMsRUFDcEQsQUFBUUMsWUFBMEIsQ0FDakM7UUFDRCxLQUFLLENBQUNuQyxNQUFNb0IsVUFBVSxPQUFPZ0IsSUFBSUM7WUFDaEMsaUJBQWlCO1lBQ2pCLE1BQU1DLFdBQVcsTUFBTSxJQUFJLENBQUNOLG1CQUFtQixDQUFDTyxTQUFTLENBQUMsQ0FBQ0gsR0FBR2QsU0FBUyxJQUFJZSxPQUFPLE9BQU87Z0JBQ3hGN0IsSUFBSTRCLEdBQUdmLE1BQU07Z0JBQ2JMLFFBQVFxQixHQUFHN0IsRUFBRTtZQUNkLElBQUk7Z0JBQ0hBLElBQUk0QixHQUFHZixNQUFNO2dCQUNibUIsVUFBVTtZQUNYO1lBRUEsSUFBSUYsWUFBWSxNQUFNO2dCQUNyQixNQUFNLElBQUl2QyxTQUFTQyxLQUFLSSxNQUFNLENBQUNDLFVBQVU7WUFDMUM7WUFFQSxNQUFNb0MsUUFBUSxJQUFJLENBQUNOLFlBQVksQ0FBQ08sbUJBQW1CLENBQUMsSUFBSSxDQUFDVCw2QkFBNkIsQ0FBQ1Usa0JBQWtCLENBQUMsZUFBZVAsR0FBR1QsT0FBTyxFQUFFUyxHQUFHUixPQUFPLEVBQUVRLEdBQUdQLFNBQVMsRUFBRU8sR0FBR04sU0FBUyxFQUN6S2MsUUFBUSxDQUFDLHVDQUF1QztnQkFBRUMsWUFBWVAsU0FBUzlCLEVBQUU7WUFBQyxHQUMxRXNDLGtCQUFrQixDQUFDLG1CQUFtQjtZQUV4QyxNQUFNQyxjQUFjLE1BQU1OLE1BQ3hCakIsS0FBSyxDQUFDWSxHQUFHWixLQUFLLEVBQ2R3QixPQUFPO1lBRVQsT0FBTyxJQUFJLENBQUNkLHFCQUFxQixDQUFDZSxtQkFBbUIsQ0FBQ0Y7UUFDdkQsU0EvQlFmLHNCQUFBQSwwQkFHQUMsZ0NBQUFBLG9DQUVBQyx3QkFBQUEsNEJBQ0FDLGVBQUFBO0lBMEJUO0FBQ0Q7OzsyQkFsQ2FIOzJCQUdBQyJ9