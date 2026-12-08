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
import { Endpoint } from "../endpoint-base.js";
import { UserEntityService } from "../../../core/entities/UserEntityService.js";
import { DI } from "../../../di-symbols.js";
import { ApiError } from "../error.js";
export const meta = {
    tags: [
        'account'
    ],
    requireCredential: true,
    kind: "read:account",
    res: {
        type: 'object',
        optional: false,
        nullable: false,
        ref: 'MeDetailed'
    },
    errors: {
        userIsDeleted: {
            message: 'User is deleted.',
            code: 'USER_IS_DELETED',
            id: 'e5b3b9f0-2b8f-4b9f-9c1f-8c5c1b2e1b1a',
            kind: 'permission'
        }
    }
};
export const paramDef = {
    type: 'object',
    properties: {},
    required: []
};
export default class _class extends Endpoint {
    userProfilesRepository;
    userEntityService;
    constructor(userProfilesRepository, userEntityService){
        super(meta, paramDef, async (ps, user, token)=>{
            const isSecure = token == null;
            const now = new Date();
            const today = `${now.getFullYear()}/${now.getMonth() + 1}/${now.getDate()}`;
            // 渡ってきている user はキャッシュされていて古い可能性があるので改めて取得
            const userProfile = await this.userProfilesRepository.findOne({
                where: {
                    userId: user.id
                },
                relations: [
                    'user'
                ]
            });
            if (userProfile == null) {
                throw new ApiError(meta.errors.userIsDeleted);
            }
            if (!userProfile.loggedInDates.includes(today)) {
                this.userProfilesRepository.update({
                    userId: user.id
                }, {
                    loggedInDates: [
                        ...userProfile.loggedInDates,
                        today
                    ]
                });
                userProfile.loggedInDates = [
                    ...userProfile.loggedInDates,
                    today
                ];
            }
            return await this.userEntityService.pack(userProfile.user, userProfile.user, {
                schema: 'MeDetailed',
                includeSecrets: isSecure,
                userProfile
            });
        }), this.userProfilesRepository = userProfilesRepository, this.userEntityService = userEntityService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.userProfilesRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof UserProfilesRepository === "undefined" ? Object : UserProfilesRepository,
        typeof UserEntityService === "undefined" ? Object : UserEntityService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9pLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBJbmplY3QsIEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgdHlwZSB7IFVzZXJQcm9maWxlc1JlcG9zaXRvcnkgfSBmcm9tICdAL21vZGVscy9fLmpzJztcbmltcG9ydCB7IEVuZHBvaW50IH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL2VuZHBvaW50LWJhc2UuanMnO1xuaW1wb3J0IHsgVXNlckVudGl0eVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvZW50aXRpZXMvVXNlckVudGl0eVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuaW1wb3J0IHsgQXBpRXJyb3IgfSBmcm9tICcuLi9lcnJvci5qcyc7XG5cbmV4cG9ydCBjb25zdCBtZXRhID0ge1xuXHR0YWdzOiBbJ2FjY291bnQnXSxcblxuXHRyZXF1aXJlQ3JlZGVudGlhbDogdHJ1ZSxcblx0a2luZDogXCJyZWFkOmFjY291bnRcIixcblxuXHRyZXM6IHtcblx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRyZWY6ICdNZURldGFpbGVkJyxcblx0fSxcblxuXHRlcnJvcnM6IHtcblx0XHR1c2VySXNEZWxldGVkOiB7XG5cdFx0XHRtZXNzYWdlOiAnVXNlciBpcyBkZWxldGVkLicsXG5cdFx0XHRjb2RlOiAnVVNFUl9JU19ERUxFVEVEJyxcblx0XHRcdGlkOiAnZTViM2I5ZjAtMmI4Zi00YjlmLTljMWYtOGM1YzFiMmUxYjFhJyxcblx0XHRcdGtpbmQ6ICdwZXJtaXNzaW9uJyxcblx0XHR9LFxuXHR9LFxufSBhcyBjb25zdDtcblxuZXhwb3J0IGNvbnN0IHBhcmFtRGVmID0ge1xuXHR0eXBlOiAnb2JqZWN0Jyxcblx0cHJvcGVydGllczoge30sXG5cdHJlcXVpcmVkOiBbXSxcbn0gYXMgY29uc3Q7XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBkZWZhdWx0IGNsYXNzIGV4dGVuZHMgRW5kcG9pbnQ8dHlwZW9mIG1ldGEsIHR5cGVvZiBwYXJhbURlZj4geyAvLyBlc2xpbnQtZGlzYWJsZS1saW5lIGltcG9ydC9uby1kZWZhdWx0LWV4cG9ydFxuXHRjb25zdHJ1Y3Rvcihcblx0XHRASW5qZWN0KERJLnVzZXJQcm9maWxlc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSB1c2VyUHJvZmlsZXNSZXBvc2l0b3J5OiBVc2VyUHJvZmlsZXNSZXBvc2l0b3J5LFxuXG5cdFx0cHJpdmF0ZSB1c2VyRW50aXR5U2VydmljZTogVXNlckVudGl0eVNlcnZpY2UsXG5cdCkge1xuXHRcdHN1cGVyKG1ldGEsIHBhcmFtRGVmLCBhc3luYyAocHMsIHVzZXIsIHRva2VuKSA9PiB7XG5cdFx0XHRjb25zdCBpc1NlY3VyZSA9IHRva2VuID09IG51bGw7XG5cblx0XHRcdGNvbnN0IG5vdyA9IG5ldyBEYXRlKCk7XG5cdFx0XHRjb25zdCB0b2RheSA9IGAke25vdy5nZXRGdWxsWWVhcigpfS8ke25vdy5nZXRNb250aCgpICsgMX0vJHtub3cuZ2V0RGF0ZSgpfWA7XG5cblx0XHRcdC8vIOa4oeOBo+OBpuOBjeOBpuOBhOOCiyB1c2VyIOOBr+OCreODo+ODg+OCt+ODpeOBleOCjOOBpuOBhOOBpuWPpOOBhOWPr+iDveaAp+OBjOOBguOCi+OBruOBp+aUueOCgeOBpuWPluW+l1xuXHRcdFx0Y29uc3QgdXNlclByb2ZpbGUgPSBhd2FpdCB0aGlzLnVzZXJQcm9maWxlc1JlcG9zaXRvcnkuZmluZE9uZSh7XG5cdFx0XHRcdHdoZXJlOiB7XG5cdFx0XHRcdFx0dXNlcklkOiB1c2VyLmlkLFxuXHRcdFx0XHR9LFxuXHRcdFx0XHRyZWxhdGlvbnM6IFsndXNlciddLFxuXHRcdFx0fSk7XG5cblx0XHRcdGlmICh1c2VyUHJvZmlsZSA9PSBudWxsKSB7XG5cdFx0XHRcdHRocm93IG5ldyBBcGlFcnJvcihtZXRhLmVycm9ycy51c2VySXNEZWxldGVkKTtcblx0XHRcdH1cblxuXHRcdFx0aWYgKCF1c2VyUHJvZmlsZS5sb2dnZWRJbkRhdGVzLmluY2x1ZGVzKHRvZGF5KSkge1xuXHRcdFx0XHR0aGlzLnVzZXJQcm9maWxlc1JlcG9zaXRvcnkudXBkYXRlKHsgdXNlcklkOiB1c2VyLmlkIH0sIHtcblx0XHRcdFx0XHRsb2dnZWRJbkRhdGVzOiBbLi4udXNlclByb2ZpbGUubG9nZ2VkSW5EYXRlcywgdG9kYXldLFxuXHRcdFx0XHR9KTtcblx0XHRcdFx0dXNlclByb2ZpbGUubG9nZ2VkSW5EYXRlcyA9IFsuLi51c2VyUHJvZmlsZS5sb2dnZWRJbkRhdGVzLCB0b2RheV07XG5cdFx0XHR9XG5cblx0XHRcdHJldHVybiBhd2FpdCB0aGlzLnVzZXJFbnRpdHlTZXJ2aWNlLnBhY2sodXNlclByb2ZpbGUudXNlciEsIHVzZXJQcm9maWxlLnVzZXIhLCB7XG5cdFx0XHRcdHNjaGVtYTogJ01lRGV0YWlsZWQnLFxuXHRcdFx0XHRpbmNsdWRlU2VjcmV0czogaXNTZWN1cmUsXG5cdFx0XHRcdHVzZXJQcm9maWxlLFxuXHRcdFx0fSk7XG5cdFx0fSk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJJbmplY3QiLCJJbmplY3RhYmxlIiwiRW5kcG9pbnQiLCJVc2VyRW50aXR5U2VydmljZSIsIkRJIiwiQXBpRXJyb3IiLCJtZXRhIiwidGFncyIsInJlcXVpcmVDcmVkZW50aWFsIiwia2luZCIsInJlcyIsInR5cGUiLCJvcHRpb25hbCIsIm51bGxhYmxlIiwicmVmIiwiZXJyb3JzIiwidXNlcklzRGVsZXRlZCIsIm1lc3NhZ2UiLCJjb2RlIiwiaWQiLCJwYXJhbURlZiIsInByb3BlcnRpZXMiLCJyZXF1aXJlZCIsInVzZXJQcm9maWxlc1JlcG9zaXRvcnkiLCJ1c2VyRW50aXR5U2VydmljZSIsInBzIiwidXNlciIsInRva2VuIiwiaXNTZWN1cmUiLCJub3ciLCJEYXRlIiwidG9kYXkiLCJnZXRGdWxsWWVhciIsImdldE1vbnRoIiwiZ2V0RGF0ZSIsInVzZXJQcm9maWxlIiwiZmluZE9uZSIsIndoZXJlIiwidXNlcklkIiwicmVsYXRpb25zIiwibG9nZ2VkSW5EYXRlcyIsImluY2x1ZGVzIiwidXBkYXRlIiwicGFjayIsInNjaGVtYSIsImluY2x1ZGVTZWNyZXRzIl0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLE1BQU0sRUFBRUMsVUFBVSxRQUFRLGlCQUFpQjtBQUVwRCxTQUFTQyxRQUFRLFFBQVEsc0JBQWdDO0FBQ3pELFNBQVNDLGlCQUFpQixRQUFRLDhDQUF1QztBQUN6RSxTQUFTQyxFQUFFLFFBQVEseUJBQWtCO0FBQ3JDLFNBQVNDLFFBQVEsUUFBUSxjQUFjO0FBRXZDLE9BQU8sTUFBTUMsT0FBTztJQUNuQkMsTUFBTTtRQUFDO0tBQVU7SUFFakJDLG1CQUFtQjtJQUNuQkMsTUFBTTtJQUVOQyxLQUFLO1FBQ0pDLE1BQU07UUFDTkMsVUFBVTtRQUFPQyxVQUFVO1FBQzNCQyxLQUFLO0lBQ047SUFFQUMsUUFBUTtRQUNQQyxlQUFlO1lBQ2RDLFNBQVM7WUFDVEMsTUFBTTtZQUNOQyxJQUFJO1lBQ0pWLE1BQU07UUFDUDtJQUNEO0FBQ0QsRUFBVztBQUVYLE9BQU8sTUFBTVcsV0FBVztJQUN2QlQsTUFBTTtJQUNOVSxZQUFZLENBQUM7SUFDYkMsVUFBVSxFQUFFO0FBQ2IsRUFBVztBQUdYLGVBQWUscUJBQWNwQjs7O0lBQzVCLFlBQ0MsQUFDUXFCLHNCQUE4QyxFQUV0RCxBQUFRQyxpQkFBb0MsQ0FDM0M7UUFDRCxLQUFLLENBQUNsQixNQUFNYyxVQUFVLE9BQU9LLElBQUlDLE1BQU1DO1lBQ3RDLE1BQU1DLFdBQVdELFNBQVM7WUFFMUIsTUFBTUUsTUFBTSxJQUFJQztZQUNoQixNQUFNQyxRQUFRLEdBQUdGLElBQUlHLFdBQVcsR0FBRyxDQUFDLEVBQUVILElBQUlJLFFBQVEsS0FBSyxFQUFFLENBQUMsRUFBRUosSUFBSUssT0FBTyxJQUFJO1lBRTNFLDBDQUEwQztZQUMxQyxNQUFNQyxjQUFjLE1BQU0sSUFBSSxDQUFDWixzQkFBc0IsQ0FBQ2EsT0FBTyxDQUFDO2dCQUM3REMsT0FBTztvQkFDTkMsUUFBUVosS0FBS1AsRUFBRTtnQkFDaEI7Z0JBQ0FvQixXQUFXO29CQUFDO2lCQUFPO1lBQ3BCO1lBRUEsSUFBSUosZUFBZSxNQUFNO2dCQUN4QixNQUFNLElBQUk5QixTQUFTQyxLQUFLUyxNQUFNLENBQUNDLGFBQWE7WUFDN0M7WUFFQSxJQUFJLENBQUNtQixZQUFZSyxhQUFhLENBQUNDLFFBQVEsQ0FBQ1YsUUFBUTtnQkFDL0MsSUFBSSxDQUFDUixzQkFBc0IsQ0FBQ21CLE1BQU0sQ0FBQztvQkFBRUosUUFBUVosS0FBS1AsRUFBRTtnQkFBQyxHQUFHO29CQUN2RHFCLGVBQWU7MkJBQUlMLFlBQVlLLGFBQWE7d0JBQUVUO3FCQUFNO2dCQUNyRDtnQkFDQUksWUFBWUssYUFBYSxHQUFHO3VCQUFJTCxZQUFZSyxhQUFhO29CQUFFVDtpQkFBTTtZQUNsRTtZQUVBLE9BQU8sTUFBTSxJQUFJLENBQUNQLGlCQUFpQixDQUFDbUIsSUFBSSxDQUFDUixZQUFZVCxJQUFJLEVBQUdTLFlBQVlULElBQUksRUFBRztnQkFDOUVrQixRQUFRO2dCQUNSQyxnQkFBZ0JqQjtnQkFDaEJPO1lBQ0Q7UUFDRCxTQWxDUVoseUJBQUFBLDZCQUVBQyxvQkFBQUE7SUFpQ1Q7QUFDRDs7OzJCQXJDYUQifQ==