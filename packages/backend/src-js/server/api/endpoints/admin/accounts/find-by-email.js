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
import { DI } from "../../../../../di-symbols.js";
import { UserEntityService } from "../../../../../core/entities/UserEntityService.js";
import { ApiError } from "../../../error.js";
export const meta = {
    tags: [
        'admin'
    ],
    requireCredential: true,
    requireAdmin: true,
    kind: 'read:admin:account',
    errors: {
        userNotFound: {
            message: 'No such user who has the email address.',
            code: 'USER_NOT_FOUND',
            id: 'cb865949-8af5-4062-a88c-ef55e8786d1d'
        }
    },
    res: {
        type: 'object',
        optional: false,
        nullable: false,
        ref: 'UserDetailedNotMe'
    }
};
export const paramDef = {
    type: 'object',
    properties: {
        email: {
            type: 'string'
        }
    },
    required: [
        'email'
    ]
};
export default class _class extends Endpoint {
    userProfilesRepository;
    userEntityService;
    constructor(userProfilesRepository, userEntityService){
        super(meta, paramDef, async (ps, me)=>{
            const profile = await this.userProfilesRepository.findOne({
                where: {
                    email: ps.email
                },
                relations: [
                    'user'
                ]
            });
            if (profile == null) {
                throw new ApiError(meta.errors.userNotFound);
            }
            const res = await this.userEntityService.pack(profile.user, null, {
                schema: 'UserDetailedNotMe'
            });
            return res;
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

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9hZG1pbi9hY2NvdW50cy9maW5kLWJ5LWVtYWlsLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBJbmplY3QsIEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgeyBFbmRwb2ludCB9IGZyb20gJ0Avc2VydmVyL2FwaS9lbmRwb2ludC1iYXNlLmpzJztcbmltcG9ydCB0eXBlIHsgVXNlclByb2ZpbGVzUmVwb3NpdG9yeSB9IGZyb20gJ0AvbW9kZWxzL18uanMnO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuaW1wb3J0IHsgVXNlckVudGl0eVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvZW50aXRpZXMvVXNlckVudGl0eVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgQXBpRXJyb3IgfSBmcm9tICdAL3NlcnZlci9hcGkvZXJyb3IuanMnO1xuXG5leHBvcnQgY29uc3QgbWV0YSA9IHtcblx0dGFnczogWydhZG1pbiddLFxuXG5cdHJlcXVpcmVDcmVkZW50aWFsOiB0cnVlLFxuXHRyZXF1aXJlQWRtaW46IHRydWUsXG5cdGtpbmQ6ICdyZWFkOmFkbWluOmFjY291bnQnLFxuXG5cdGVycm9yczoge1xuXHRcdHVzZXJOb3RGb3VuZDoge1xuXHRcdFx0bWVzc2FnZTogJ05vIHN1Y2ggdXNlciB3aG8gaGFzIHRoZSBlbWFpbCBhZGRyZXNzLicsXG5cdFx0XHRjb2RlOiAnVVNFUl9OT1RfRk9VTkQnLFxuXHRcdFx0aWQ6ICdjYjg2NTk0OS04YWY1LTQwNjItYTg4Yy1lZjU1ZTg3ODZkMWQnLFxuXHRcdH0sXG5cdH0sXG5cdHJlczoge1xuXHRcdHR5cGU6ICdvYmplY3QnLFxuXHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdHJlZjogJ1VzZXJEZXRhaWxlZE5vdE1lJyxcblx0fSxcbn0gYXMgY29uc3Q7XG5cbmV4cG9ydCBjb25zdCBwYXJhbURlZiA9IHtcblx0dHlwZTogJ29iamVjdCcsXG5cdHByb3BlcnRpZXM6IHtcblx0XHRlbWFpbDogeyB0eXBlOiAnc3RyaW5nJyB9LFxuXHR9LFxuXHRyZXF1aXJlZDogWydlbWFpbCddLFxufSBhcyBjb25zdDtcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGRlZmF1bHQgY2xhc3MgZXh0ZW5kcyBFbmRwb2ludDx0eXBlb2YgbWV0YSwgdHlwZW9mIHBhcmFtRGVmPiB7IC8vIGVzbGludC1kaXNhYmxlLWxpbmUgaW1wb3J0L25vLWRlZmF1bHQtZXhwb3J0XG5cdGNvbnN0cnVjdG9yKFxuXHRcdEBJbmplY3QoREkudXNlclByb2ZpbGVzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIHVzZXJQcm9maWxlc1JlcG9zaXRvcnk6IFVzZXJQcm9maWxlc1JlcG9zaXRvcnksXG5cblx0XHRwcml2YXRlIHVzZXJFbnRpdHlTZXJ2aWNlOiBVc2VyRW50aXR5U2VydmljZSxcblx0KSB7XG5cdFx0c3VwZXIobWV0YSwgcGFyYW1EZWYsIGFzeW5jIChwcywgbWUpID0+IHtcblx0XHRcdGNvbnN0IHByb2ZpbGUgPSBhd2FpdCB0aGlzLnVzZXJQcm9maWxlc1JlcG9zaXRvcnkuZmluZE9uZSh7XG5cdFx0XHRcdHdoZXJlOiB7IGVtYWlsOiBwcy5lbWFpbCB9LFxuXHRcdFx0XHRyZWxhdGlvbnM6IFsndXNlciddLFxuXHRcdFx0fSk7XG5cblx0XHRcdGlmIChwcm9maWxlID09IG51bGwpIHtcblx0XHRcdFx0dGhyb3cgbmV3IEFwaUVycm9yKG1ldGEuZXJyb3JzLnVzZXJOb3RGb3VuZCk7XG5cdFx0XHR9XG5cblx0XHRcdGNvbnN0IHJlcyA9IGF3YWl0IHRoaXMudXNlckVudGl0eVNlcnZpY2UucGFjayhwcm9maWxlLnVzZXIhLCBudWxsLCB7XG5cdFx0XHRcdHNjaGVtYTogJ1VzZXJEZXRhaWxlZE5vdE1lJyxcblx0XHRcdH0pO1xuXG5cdFx0XHRyZXR1cm4gcmVzO1xuXHRcdH0pO1xuXHR9XG59XG4iXSwibmFtZXMiOlsiSW5qZWN0IiwiSW5qZWN0YWJsZSIsIkVuZHBvaW50IiwiREkiLCJVc2VyRW50aXR5U2VydmljZSIsIkFwaUVycm9yIiwibWV0YSIsInRhZ3MiLCJyZXF1aXJlQ3JlZGVudGlhbCIsInJlcXVpcmVBZG1pbiIsImtpbmQiLCJlcnJvcnMiLCJ1c2VyTm90Rm91bmQiLCJtZXNzYWdlIiwiY29kZSIsImlkIiwicmVzIiwidHlwZSIsIm9wdGlvbmFsIiwibnVsbGFibGUiLCJyZWYiLCJwYXJhbURlZiIsInByb3BlcnRpZXMiLCJlbWFpbCIsInJlcXVpcmVkIiwidXNlclByb2ZpbGVzUmVwb3NpdG9yeSIsInVzZXJFbnRpdHlTZXJ2aWNlIiwicHMiLCJtZSIsInByb2ZpbGUiLCJmaW5kT25lIiwid2hlcmUiLCJyZWxhdGlvbnMiLCJwYWNrIiwidXNlciIsInNjaGVtYSJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxNQUFNLEVBQUVDLFVBQVUsUUFBUSxpQkFBaUI7QUFDcEQsU0FBU0MsUUFBUSxRQUFRLDRCQUFnQztBQUV6RCxTQUFTQyxFQUFFLFFBQVEsK0JBQWtCO0FBQ3JDLFNBQVNDLGlCQUFpQixRQUFRLG9EQUF1QztBQUN6RSxTQUFTQyxRQUFRLFFBQVEsb0JBQXdCO0FBRWpELE9BQU8sTUFBTUMsT0FBTztJQUNuQkMsTUFBTTtRQUFDO0tBQVE7SUFFZkMsbUJBQW1CO0lBQ25CQyxjQUFjO0lBQ2RDLE1BQU07SUFFTkMsUUFBUTtRQUNQQyxjQUFjO1lBQ2JDLFNBQVM7WUFDVEMsTUFBTTtZQUNOQyxJQUFJO1FBQ0w7SUFDRDtJQUNBQyxLQUFLO1FBQ0pDLE1BQU07UUFDTkMsVUFBVTtRQUFPQyxVQUFVO1FBQzNCQyxLQUFLO0lBQ047QUFDRCxFQUFXO0FBRVgsT0FBTyxNQUFNQyxXQUFXO0lBQ3ZCSixNQUFNO0lBQ05LLFlBQVk7UUFDWEMsT0FBTztZQUFFTixNQUFNO1FBQVM7SUFDekI7SUFDQU8sVUFBVTtRQUFDO0tBQVE7QUFDcEIsRUFBVztBQUdYLGVBQWUscUJBQWN0Qjs7O0lBQzVCLFlBQ0MsQUFDUXVCLHNCQUE4QyxFQUV0RCxBQUFRQyxpQkFBb0MsQ0FDM0M7UUFDRCxLQUFLLENBQUNwQixNQUFNZSxVQUFVLE9BQU9NLElBQUlDO1lBQ2hDLE1BQU1DLFVBQVUsTUFBTSxJQUFJLENBQUNKLHNCQUFzQixDQUFDSyxPQUFPLENBQUM7Z0JBQ3pEQyxPQUFPO29CQUFFUixPQUFPSSxHQUFHSixLQUFLO2dCQUFDO2dCQUN6QlMsV0FBVztvQkFBQztpQkFBTztZQUNwQjtZQUVBLElBQUlILFdBQVcsTUFBTTtnQkFDcEIsTUFBTSxJQUFJeEIsU0FBU0MsS0FBS0ssTUFBTSxDQUFDQyxZQUFZO1lBQzVDO1lBRUEsTUFBTUksTUFBTSxNQUFNLElBQUksQ0FBQ1UsaUJBQWlCLENBQUNPLElBQUksQ0FBQ0osUUFBUUssSUFBSSxFQUFHLE1BQU07Z0JBQ2xFQyxRQUFRO1lBQ1Q7WUFFQSxPQUFPbkI7UUFDUixTQW5CUVMseUJBQUFBLDZCQUVBQyxvQkFBQUE7SUFrQlQ7QUFDRDs7OzJCQXRCYUQifQ==