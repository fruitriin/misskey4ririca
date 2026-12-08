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
import { IdentifiableError } from "../../../../../misc/identifiable-error.js";
import { UserEntityService } from "../../../../../core/entities/UserEntityService.js";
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
            id: '4e68c551-fc4c-4e46-bb41-7d4a37bf9dab'
        },
        followRequestNotFound: {
            message: 'Follow request not found.',
            code: 'FOLLOW_REQUEST_NOT_FOUND',
            id: '089b125b-d338-482a-9a09-e2622ac9f8d4'
        }
    },
    res: {
        type: 'object',
        optional: false,
        nullable: false,
        ref: 'UserLite'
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
    userEntityService;
    getterService;
    userFollowingService;
    constructor(userEntityService, getterService, userFollowingService){
        super(meta, paramDef, async (ps, me)=>{
            // Fetch followee
            const followee = await this.getterService.getUser(ps.userId).catch((err)=>{
                if (err.id === '15348ddd-432d-49c2-8a5a-8069753becff') throw new ApiError(meta.errors.noSuchUser);
                throw err;
            });
            try {
                await this.userFollowingService.cancelFollowRequest(followee, me);
            } catch (err) {
                if (err instanceof IdentifiableError) {
                    if (err.id === '17447091-ce07-46dd-b331-c1fd4f15b1e7') throw new ApiError(meta.errors.followRequestNotFound);
                }
                throw err;
            }
            return await this.userEntityService.pack(followee.id, me);
        }), this.userEntityService = userEntityService, this.getterService = getterService, this.userFollowingService = userFollowingService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof UserEntityService === "undefined" ? Object : UserEntityService,
        typeof GetterService === "undefined" ? Object : GetterService,
        typeof UserFollowingService === "undefined" ? Object : UserFollowingService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9mb2xsb3dpbmcvcmVxdWVzdHMvY2FuY2VsLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHsgRW5kcG9pbnQgfSBmcm9tICdAL3NlcnZlci9hcGkvZW5kcG9pbnQtYmFzZS5qcyc7XG5pbXBvcnQgeyBJZGVudGlmaWFibGVFcnJvciB9IGZyb20gJ0AvbWlzYy9pZGVudGlmaWFibGUtZXJyb3IuanMnO1xuaW1wb3J0IHsgVXNlckVudGl0eVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvZW50aXRpZXMvVXNlckVudGl0eVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgR2V0dGVyU2VydmljZSB9IGZyb20gJ0Avc2VydmVyL2FwaS9HZXR0ZXJTZXJ2aWNlLmpzJztcbmltcG9ydCB7IFVzZXJGb2xsb3dpbmdTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL1VzZXJGb2xsb3dpbmdTZXJ2aWNlLmpzJztcbmltcG9ydCB7IEFwaUVycm9yIH0gZnJvbSAnLi4vLi4vLi4vZXJyb3IuanMnO1xuXG5leHBvcnQgY29uc3QgbWV0YSA9IHtcblx0dGFnczogWydmb2xsb3dpbmcnLCAnYWNjb3VudCddLFxuXG5cdHJlcXVpcmVDcmVkZW50aWFsOiB0cnVlLFxuXG5cdGtpbmQ6ICd3cml0ZTpmb2xsb3dpbmcnLFxuXG5cdGVycm9yczoge1xuXHRcdG5vU3VjaFVzZXI6IHtcblx0XHRcdG1lc3NhZ2U6ICdObyBzdWNoIHVzZXIuJyxcblx0XHRcdGNvZGU6ICdOT19TVUNIX1VTRVInLFxuXHRcdFx0aWQ6ICc0ZTY4YzU1MS1mYzRjLTRlNDYtYmI0MS03ZDRhMzdiZjlkYWInLFxuXHRcdH0sXG5cblx0XHRmb2xsb3dSZXF1ZXN0Tm90Rm91bmQ6IHtcblx0XHRcdG1lc3NhZ2U6ICdGb2xsb3cgcmVxdWVzdCBub3QgZm91bmQuJyxcblx0XHRcdGNvZGU6ICdGT0xMT1dfUkVRVUVTVF9OT1RfRk9VTkQnLFxuXHRcdFx0aWQ6ICcwODliMTI1Yi1kMzM4LTQ4MmEtOWEwOS1lMjYyMmFjOWY4ZDQnLFxuXHRcdH0sXG5cdH0sXG5cblx0cmVzOiB7XG5cdFx0dHlwZTogJ29iamVjdCcsXG5cdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0cmVmOiAnVXNlckxpdGUnLFxuXHR9LFxufSBhcyBjb25zdDtcblxuZXhwb3J0IGNvbnN0IHBhcmFtRGVmID0ge1xuXHR0eXBlOiAnb2JqZWN0Jyxcblx0cHJvcGVydGllczoge1xuXHRcdHVzZXJJZDogeyB0eXBlOiAnc3RyaW5nJywgZm9ybWF0OiAnbWlzc2tleTppZCcgfSxcblx0fSxcblx0cmVxdWlyZWQ6IFsndXNlcklkJ10sXG59IGFzIGNvbnN0O1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgZGVmYXVsdCBjbGFzcyBleHRlbmRzIEVuZHBvaW50PHR5cGVvZiBtZXRhLCB0eXBlb2YgcGFyYW1EZWY+IHsgLy8gZXNsaW50LWRpc2FibGUtbGluZSBpbXBvcnQvbm8tZGVmYXVsdC1leHBvcnRcblx0Y29uc3RydWN0b3IoXG5cdFx0cHJpdmF0ZSB1c2VyRW50aXR5U2VydmljZTogVXNlckVudGl0eVNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBnZXR0ZXJTZXJ2aWNlOiBHZXR0ZXJTZXJ2aWNlLFxuXHRcdHByaXZhdGUgdXNlckZvbGxvd2luZ1NlcnZpY2U6IFVzZXJGb2xsb3dpbmdTZXJ2aWNlLFxuXHQpIHtcblx0XHRzdXBlcihtZXRhLCBwYXJhbURlZiwgYXN5bmMgKHBzLCBtZSkgPT4ge1xuXHRcdFx0Ly8gRmV0Y2ggZm9sbG93ZWVcblx0XHRcdGNvbnN0IGZvbGxvd2VlID0gYXdhaXQgdGhpcy5nZXR0ZXJTZXJ2aWNlLmdldFVzZXIocHMudXNlcklkKS5jYXRjaChlcnIgPT4ge1xuXHRcdFx0XHRpZiAoZXJyLmlkID09PSAnMTUzNDhkZGQtNDMyZC00OWMyLThhNWEtODA2OTc1M2JlY2ZmJykgdGhyb3cgbmV3IEFwaUVycm9yKG1ldGEuZXJyb3JzLm5vU3VjaFVzZXIpO1xuXHRcdFx0XHR0aHJvdyBlcnI7XG5cdFx0XHR9KTtcblxuXHRcdFx0dHJ5IHtcblx0XHRcdFx0YXdhaXQgdGhpcy51c2VyRm9sbG93aW5nU2VydmljZS5jYW5jZWxGb2xsb3dSZXF1ZXN0KGZvbGxvd2VlLCBtZSk7XG5cdFx0XHR9IGNhdGNoIChlcnIpIHtcblx0XHRcdFx0aWYgKGVyciBpbnN0YW5jZW9mIElkZW50aWZpYWJsZUVycm9yKSB7XG5cdFx0XHRcdFx0aWYgKGVyci5pZCA9PT0gJzE3NDQ3MDkxLWNlMDctNDZkZC1iMzMxLWMxZmQ0ZjE1YjFlNycpIHRocm93IG5ldyBBcGlFcnJvcihtZXRhLmVycm9ycy5mb2xsb3dSZXF1ZXN0Tm90Rm91bmQpO1xuXHRcdFx0XHR9XG5cdFx0XHRcdHRocm93IGVycjtcblx0XHRcdH1cblxuXHRcdFx0cmV0dXJuIGF3YWl0IHRoaXMudXNlckVudGl0eVNlcnZpY2UucGFjayhmb2xsb3dlZS5pZCwgbWUpO1xuXHRcdH0pO1xuXHR9XG59XG4iXSwibmFtZXMiOlsiSW5qZWN0YWJsZSIsIkVuZHBvaW50IiwiSWRlbnRpZmlhYmxlRXJyb3IiLCJVc2VyRW50aXR5U2VydmljZSIsIkdldHRlclNlcnZpY2UiLCJVc2VyRm9sbG93aW5nU2VydmljZSIsIkFwaUVycm9yIiwibWV0YSIsInRhZ3MiLCJyZXF1aXJlQ3JlZGVudGlhbCIsImtpbmQiLCJlcnJvcnMiLCJub1N1Y2hVc2VyIiwibWVzc2FnZSIsImNvZGUiLCJpZCIsImZvbGxvd1JlcXVlc3ROb3RGb3VuZCIsInJlcyIsInR5cGUiLCJvcHRpb25hbCIsIm51bGxhYmxlIiwicmVmIiwicGFyYW1EZWYiLCJwcm9wZXJ0aWVzIiwidXNlcklkIiwiZm9ybWF0IiwicmVxdWlyZWQiLCJ1c2VyRW50aXR5U2VydmljZSIsImdldHRlclNlcnZpY2UiLCJ1c2VyRm9sbG93aW5nU2VydmljZSIsInBzIiwibWUiLCJmb2xsb3dlZSIsImdldFVzZXIiLCJjYXRjaCIsImVyciIsImNhbmNlbEZvbGxvd1JlcXVlc3QiLCJwYWNrIl0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxVQUFVLFFBQVEsaUJBQWlCO0FBQzVDLFNBQVNDLFFBQVEsUUFBUSw0QkFBZ0M7QUFDekQsU0FBU0MsaUJBQWlCLFFBQVEsNENBQStCO0FBQ2pFLFNBQVNDLGlCQUFpQixRQUFRLG9EQUF1QztBQUN6RSxTQUFTQyxhQUFhLFFBQVEsNEJBQWdDO0FBQzlELFNBQVNDLG9CQUFvQixRQUFRLDhDQUFpQztBQUN0RSxTQUFTQyxRQUFRLFFBQVEsb0JBQW9CO0FBRTdDLE9BQU8sTUFBTUMsT0FBTztJQUNuQkMsTUFBTTtRQUFDO1FBQWE7S0FBVTtJQUU5QkMsbUJBQW1CO0lBRW5CQyxNQUFNO0lBRU5DLFFBQVE7UUFDUEMsWUFBWTtZQUNYQyxTQUFTO1lBQ1RDLE1BQU07WUFDTkMsSUFBSTtRQUNMO1FBRUFDLHVCQUF1QjtZQUN0QkgsU0FBUztZQUNUQyxNQUFNO1lBQ05DLElBQUk7UUFDTDtJQUNEO0lBRUFFLEtBQUs7UUFDSkMsTUFBTTtRQUNOQyxVQUFVO1FBQU9DLFVBQVU7UUFDM0JDLEtBQUs7SUFDTjtBQUNELEVBQVc7QUFFWCxPQUFPLE1BQU1DLFdBQVc7SUFDdkJKLE1BQU07SUFDTkssWUFBWTtRQUNYQyxRQUFRO1lBQUVOLE1BQU07WUFBVU8sUUFBUTtRQUFhO0lBQ2hEO0lBQ0FDLFVBQVU7UUFBQztLQUFTO0FBQ3JCLEVBQVc7QUFHWCxlQUFlLHFCQUFjekI7Ozs7SUFDNUIsWUFDQyxBQUFRMEIsaUJBQW9DLEVBQzVDLEFBQVFDLGFBQTRCLEVBQ3BDLEFBQVFDLG9CQUEwQyxDQUNqRDtRQUNELEtBQUssQ0FBQ3RCLE1BQU1lLFVBQVUsT0FBT1EsSUFBSUM7WUFDaEMsaUJBQWlCO1lBQ2pCLE1BQU1DLFdBQVcsTUFBTSxJQUFJLENBQUNKLGFBQWEsQ0FBQ0ssT0FBTyxDQUFDSCxHQUFHTixNQUFNLEVBQUVVLEtBQUssQ0FBQ0MsQ0FBQUE7Z0JBQ2xFLElBQUlBLElBQUlwQixFQUFFLEtBQUssd0NBQXdDLE1BQU0sSUFBSVQsU0FBU0MsS0FBS0ksTUFBTSxDQUFDQyxVQUFVO2dCQUNoRyxNQUFNdUI7WUFDUDtZQUVBLElBQUk7Z0JBQ0gsTUFBTSxJQUFJLENBQUNOLG9CQUFvQixDQUFDTyxtQkFBbUIsQ0FBQ0osVUFBVUQ7WUFDL0QsRUFBRSxPQUFPSSxLQUFLO2dCQUNiLElBQUlBLGVBQWVqQyxtQkFBbUI7b0JBQ3JDLElBQUlpQyxJQUFJcEIsRUFBRSxLQUFLLHdDQUF3QyxNQUFNLElBQUlULFNBQVNDLEtBQUtJLE1BQU0sQ0FBQ0sscUJBQXFCO2dCQUM1RztnQkFDQSxNQUFNbUI7WUFDUDtZQUVBLE9BQU8sTUFBTSxJQUFJLENBQUNSLGlCQUFpQixDQUFDVSxJQUFJLENBQUNMLFNBQVNqQixFQUFFLEVBQUVnQjtRQUN2RCxTQXJCUUosb0JBQUFBLHdCQUNBQyxnQkFBQUEsb0JBQ0FDLHVCQUFBQTtJQW9CVDtBQUNEIn0=