function _ts_decorate(decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for(var i = decorators.length - 1; i >= 0; i--)if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
}
function _ts_metadata(k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
}
/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */ import { Injectable } from "@nestjs/common";
import { Endpoint } from "../../../endpoint-base.js";
import { GetterService } from "../../../GetterService.js";
import { UserFollowingService } from "../../../../../core/UserFollowingService.js";
import { ApiError } from "../../../error.js";
export const meta = {
    tags: [
        'following',
        'account'
    ],
    requireCredential: true,
    kind: 'write:following',
    errors: {
        noSuchUser: {
            message: 'No such user.',
            code: 'NO_SUCH_USER',
            id: 'abc2ffa6-25b2-4380-ba99-321ff3a94555'
        }
    }
};
export const paramDef = {
    type: 'object',
    properties: {
        userId: {
            type: 'string',
            format: 'misskey:id'
        }
    },
    required: [
        'userId'
    ]
};
export default class _class extends Endpoint {
    getterService;
    userFollowingService;
    constructor(getterService, userFollowingService){
        super(meta, paramDef, async (ps, me)=>{
            // Fetch follower
            const follower = await this.getterService.getUser(ps.userId).catch((err)=>{
                if (err.id === '15348ddd-432d-49c2-8a5a-8069753becff') throw new ApiError(meta.errors.noSuchUser);
                throw err;
            });
            await this.userFollowingService.rejectFollowRequest(me, follower);
            return;
        }), this.getterService = getterService, this.userFollowingService = userFollowingService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof GetterService === "undefined" ? Object : GetterService,
        typeof UserFollowingService === "undefined" ? Object : UserFollowingService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9mb2xsb3dpbmcvcmVxdWVzdHMvcmVqZWN0LnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHsgRW5kcG9pbnQgfSBmcm9tICdAL3NlcnZlci9hcGkvZW5kcG9pbnQtYmFzZS5qcyc7XG5pbXBvcnQgeyBHZXR0ZXJTZXJ2aWNlIH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL0dldHRlclNlcnZpY2UuanMnO1xuaW1wb3J0IHsgVXNlckZvbGxvd2luZ1NlcnZpY2UgfSBmcm9tICdAL2NvcmUvVXNlckZvbGxvd2luZ1NlcnZpY2UuanMnO1xuaW1wb3J0IHsgQXBpRXJyb3IgfSBmcm9tICcuLi8uLi8uLi9lcnJvci5qcyc7XG5cbmV4cG9ydCBjb25zdCBtZXRhID0ge1xuXHR0YWdzOiBbJ2ZvbGxvd2luZycsICdhY2NvdW50J10sXG5cblx0cmVxdWlyZUNyZWRlbnRpYWw6IHRydWUsXG5cblx0a2luZDogJ3dyaXRlOmZvbGxvd2luZycsXG5cblx0ZXJyb3JzOiB7XG5cdFx0bm9TdWNoVXNlcjoge1xuXHRcdFx0bWVzc2FnZTogJ05vIHN1Y2ggdXNlci4nLFxuXHRcdFx0Y29kZTogJ05PX1NVQ0hfVVNFUicsXG5cdFx0XHRpZDogJ2FiYzJmZmE2LTI1YjItNDM4MC1iYTk5LTMyMWZmM2E5NDU1NScsXG5cdFx0fSxcblx0fSxcbn0gYXMgY29uc3Q7XG5cbmV4cG9ydCBjb25zdCBwYXJhbURlZiA9IHtcblx0dHlwZTogJ29iamVjdCcsXG5cdHByb3BlcnRpZXM6IHtcblx0XHR1c2VySWQ6IHsgdHlwZTogJ3N0cmluZycsIGZvcm1hdDogJ21pc3NrZXk6aWQnIH0sXG5cdH0sXG5cdHJlcXVpcmVkOiBbJ3VzZXJJZCddLFxufSBhcyBjb25zdDtcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGRlZmF1bHQgY2xhc3MgZXh0ZW5kcyBFbmRwb2ludDx0eXBlb2YgbWV0YSwgdHlwZW9mIHBhcmFtRGVmPiB7IC8vIGVzbGludC1kaXNhYmxlLWxpbmUgaW1wb3J0L25vLWRlZmF1bHQtZXhwb3J0XG5cdGNvbnN0cnVjdG9yKFxuXHRcdHByaXZhdGUgZ2V0dGVyU2VydmljZTogR2V0dGVyU2VydmljZSxcblx0XHRwcml2YXRlIHVzZXJGb2xsb3dpbmdTZXJ2aWNlOiBVc2VyRm9sbG93aW5nU2VydmljZSxcblx0KSB7XG5cdFx0c3VwZXIobWV0YSwgcGFyYW1EZWYsIGFzeW5jIChwcywgbWUpID0+IHtcblx0XHRcdC8vIEZldGNoIGZvbGxvd2VyXG5cdFx0XHRjb25zdCBmb2xsb3dlciA9IGF3YWl0IHRoaXMuZ2V0dGVyU2VydmljZS5nZXRVc2VyKHBzLnVzZXJJZCkuY2F0Y2goZXJyID0+IHtcblx0XHRcdFx0aWYgKGVyci5pZCA9PT0gJzE1MzQ4ZGRkLTQzMmQtNDljMi04YTVhLTgwNjk3NTNiZWNmZicpIHRocm93IG5ldyBBcGlFcnJvcihtZXRhLmVycm9ycy5ub1N1Y2hVc2VyKTtcblx0XHRcdFx0dGhyb3cgZXJyO1xuXHRcdFx0fSk7XG5cblx0XHRcdGF3YWl0IHRoaXMudXNlckZvbGxvd2luZ1NlcnZpY2UucmVqZWN0Rm9sbG93UmVxdWVzdChtZSwgZm9sbG93ZXIpO1xuXG5cdFx0XHRyZXR1cm47XG5cdFx0fSk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJJbmplY3RhYmxlIiwiRW5kcG9pbnQiLCJHZXR0ZXJTZXJ2aWNlIiwiVXNlckZvbGxvd2luZ1NlcnZpY2UiLCJBcGlFcnJvciIsIm1ldGEiLCJ0YWdzIiwicmVxdWlyZUNyZWRlbnRpYWwiLCJraW5kIiwiZXJyb3JzIiwibm9TdWNoVXNlciIsIm1lc3NhZ2UiLCJjb2RlIiwiaWQiLCJwYXJhbURlZiIsInR5cGUiLCJwcm9wZXJ0aWVzIiwidXNlcklkIiwiZm9ybWF0IiwicmVxdWlyZWQiLCJnZXR0ZXJTZXJ2aWNlIiwidXNlckZvbGxvd2luZ1NlcnZpY2UiLCJwcyIsIm1lIiwiZm9sbG93ZXIiLCJnZXRVc2VyIiwiY2F0Y2giLCJlcnIiLCJyZWplY3RGb2xsb3dSZXF1ZXN0Il0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxVQUFVLFFBQVEsaUJBQWlCO0FBQzVDLFNBQVNDLFFBQVEsUUFBUSw0QkFBZ0M7QUFDekQsU0FBU0MsYUFBYSxRQUFRLDRCQUFnQztBQUM5RCxTQUFTQyxvQkFBb0IsUUFBUSw4Q0FBaUM7QUFDdEUsU0FBU0MsUUFBUSxRQUFRLG9CQUFvQjtBQUU3QyxPQUFPLE1BQU1DLE9BQU87SUFDbkJDLE1BQU07UUFBQztRQUFhO0tBQVU7SUFFOUJDLG1CQUFtQjtJQUVuQkMsTUFBTTtJQUVOQyxRQUFRO1FBQ1BDLFlBQVk7WUFDWEMsU0FBUztZQUNUQyxNQUFNO1lBQ05DLElBQUk7UUFDTDtJQUNEO0FBQ0QsRUFBVztBQUVYLE9BQU8sTUFBTUMsV0FBVztJQUN2QkMsTUFBTTtJQUNOQyxZQUFZO1FBQ1hDLFFBQVE7WUFBRUYsTUFBTTtZQUFVRyxRQUFRO1FBQWE7SUFDaEQ7SUFDQUMsVUFBVTtRQUFDO0tBQVM7QUFDckIsRUFBVztBQUdYLGVBQWUscUJBQWNsQjs7O0lBQzVCLFlBQ0MsQUFBUW1CLGFBQTRCLEVBQ3BDLEFBQVFDLG9CQUEwQyxDQUNqRDtRQUNELEtBQUssQ0FBQ2hCLE1BQU1TLFVBQVUsT0FBT1EsSUFBSUM7WUFDaEMsaUJBQWlCO1lBQ2pCLE1BQU1DLFdBQVcsTUFBTSxJQUFJLENBQUNKLGFBQWEsQ0FBQ0ssT0FBTyxDQUFDSCxHQUFHTCxNQUFNLEVBQUVTLEtBQUssQ0FBQ0MsQ0FBQUE7Z0JBQ2xFLElBQUlBLElBQUlkLEVBQUUsS0FBSyx3Q0FBd0MsTUFBTSxJQUFJVCxTQUFTQyxLQUFLSSxNQUFNLENBQUNDLFVBQVU7Z0JBQ2hHLE1BQU1pQjtZQUNQO1lBRUEsTUFBTSxJQUFJLENBQUNOLG9CQUFvQixDQUFDTyxtQkFBbUIsQ0FBQ0wsSUFBSUM7WUFFeEQ7UUFDRCxTQWJRSixnQkFBQUEsb0JBQ0FDLHVCQUFBQTtJQWFUO0FBQ0QifQ==