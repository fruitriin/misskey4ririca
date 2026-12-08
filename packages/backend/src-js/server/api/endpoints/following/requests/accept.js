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
            id: '66ce1645-d66c-46bb-8b79-96739af885bd'
        },
        noFollowRequest: {
            message: 'No follow request.',
            code: 'NO_FOLLOW_REQUEST',
            id: 'bcde4f8b-0913-4614-8881-614e522fb041'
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
            await this.userFollowingService.acceptFollowRequest(me, follower).catch((err)=>{
                if (err.id === '8884c2dd-5795-4ac9-b27e-6a01d38190f9') throw new ApiError(meta.errors.noFollowRequest);
                throw err;
            });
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

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9mb2xsb3dpbmcvcmVxdWVzdHMvYWNjZXB0LnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHsgRW5kcG9pbnQgfSBmcm9tICdAL3NlcnZlci9hcGkvZW5kcG9pbnQtYmFzZS5qcyc7XG5pbXBvcnQgeyBHZXR0ZXJTZXJ2aWNlIH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL0dldHRlclNlcnZpY2UuanMnO1xuaW1wb3J0IHsgVXNlckZvbGxvd2luZ1NlcnZpY2UgfSBmcm9tICdAL2NvcmUvVXNlckZvbGxvd2luZ1NlcnZpY2UuanMnO1xuaW1wb3J0IHsgQXBpRXJyb3IgfSBmcm9tICcuLi8uLi8uLi9lcnJvci5qcyc7XG5cbmV4cG9ydCBjb25zdCBtZXRhID0ge1xuXHR0YWdzOiBbJ2ZvbGxvd2luZycsICdhY2NvdW50J10sXG5cblx0cmVxdWlyZUNyZWRlbnRpYWw6IHRydWUsXG5cblx0a2luZDogJ3dyaXRlOmZvbGxvd2luZycsXG5cblx0ZXJyb3JzOiB7XG5cdFx0bm9TdWNoVXNlcjoge1xuXHRcdFx0bWVzc2FnZTogJ05vIHN1Y2ggdXNlci4nLFxuXHRcdFx0Y29kZTogJ05PX1NVQ0hfVVNFUicsXG5cdFx0XHRpZDogJzY2Y2UxNjQ1LWQ2NmMtNDZiYi04Yjc5LTk2NzM5YWY4ODViZCcsXG5cdFx0fSxcblx0XHRub0ZvbGxvd1JlcXVlc3Q6IHtcblx0XHRcdG1lc3NhZ2U6ICdObyBmb2xsb3cgcmVxdWVzdC4nLFxuXHRcdFx0Y29kZTogJ05PX0ZPTExPV19SRVFVRVNUJyxcblx0XHRcdGlkOiAnYmNkZTRmOGItMDkxMy00NjE0LTg4ODEtNjE0ZTUyMmZiMDQxJyxcblx0XHR9LFxuXHR9LFxufSBhcyBjb25zdDtcblxuZXhwb3J0IGNvbnN0IHBhcmFtRGVmID0ge1xuXHR0eXBlOiAnb2JqZWN0Jyxcblx0cHJvcGVydGllczoge1xuXHRcdHVzZXJJZDogeyB0eXBlOiAnc3RyaW5nJywgZm9ybWF0OiAnbWlzc2tleTppZCcgfSxcblx0fSxcblx0cmVxdWlyZWQ6IFsndXNlcklkJ10sXG59IGFzIGNvbnN0O1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgZGVmYXVsdCBjbGFzcyBleHRlbmRzIEVuZHBvaW50PHR5cGVvZiBtZXRhLCB0eXBlb2YgcGFyYW1EZWY+IHsgLy8gZXNsaW50LWRpc2FibGUtbGluZSBpbXBvcnQvbm8tZGVmYXVsdC1leHBvcnRcblx0Y29uc3RydWN0b3IoXG5cdFx0cHJpdmF0ZSBnZXR0ZXJTZXJ2aWNlOiBHZXR0ZXJTZXJ2aWNlLFxuXHRcdHByaXZhdGUgdXNlckZvbGxvd2luZ1NlcnZpY2U6IFVzZXJGb2xsb3dpbmdTZXJ2aWNlLFxuXHQpIHtcblx0XHRzdXBlcihtZXRhLCBwYXJhbURlZiwgYXN5bmMgKHBzLCBtZSkgPT4ge1xuXHRcdFx0Ly8gRmV0Y2ggZm9sbG93ZXJcblx0XHRcdGNvbnN0IGZvbGxvd2VyID0gYXdhaXQgdGhpcy5nZXR0ZXJTZXJ2aWNlLmdldFVzZXIocHMudXNlcklkKS5jYXRjaChlcnIgPT4ge1xuXHRcdFx0XHRpZiAoZXJyLmlkID09PSAnMTUzNDhkZGQtNDMyZC00OWMyLThhNWEtODA2OTc1M2JlY2ZmJykgdGhyb3cgbmV3IEFwaUVycm9yKG1ldGEuZXJyb3JzLm5vU3VjaFVzZXIpO1xuXHRcdFx0XHR0aHJvdyBlcnI7XG5cdFx0XHR9KTtcblxuXHRcdFx0YXdhaXQgdGhpcy51c2VyRm9sbG93aW5nU2VydmljZS5hY2NlcHRGb2xsb3dSZXF1ZXN0KG1lLCBmb2xsb3dlcikuY2F0Y2goZXJyID0+IHtcblx0XHRcdFx0aWYgKGVyci5pZCA9PT0gJzg4ODRjMmRkLTU3OTUtNGFjOS1iMjdlLTZhMDFkMzgxOTBmOScpIHRocm93IG5ldyBBcGlFcnJvcihtZXRhLmVycm9ycy5ub0ZvbGxvd1JlcXVlc3QpO1xuXHRcdFx0XHR0aHJvdyBlcnI7XG5cdFx0XHR9KTtcblxuXHRcdFx0cmV0dXJuO1xuXHRcdH0pO1xuXHR9XG59XG4iXSwibmFtZXMiOlsiSW5qZWN0YWJsZSIsIkVuZHBvaW50IiwiR2V0dGVyU2VydmljZSIsIlVzZXJGb2xsb3dpbmdTZXJ2aWNlIiwiQXBpRXJyb3IiLCJtZXRhIiwidGFncyIsInJlcXVpcmVDcmVkZW50aWFsIiwia2luZCIsImVycm9ycyIsIm5vU3VjaFVzZXIiLCJtZXNzYWdlIiwiY29kZSIsImlkIiwibm9Gb2xsb3dSZXF1ZXN0IiwicGFyYW1EZWYiLCJ0eXBlIiwicHJvcGVydGllcyIsInVzZXJJZCIsImZvcm1hdCIsInJlcXVpcmVkIiwiZ2V0dGVyU2VydmljZSIsInVzZXJGb2xsb3dpbmdTZXJ2aWNlIiwicHMiLCJtZSIsImZvbGxvd2VyIiwiZ2V0VXNlciIsImNhdGNoIiwiZXJyIiwiYWNjZXB0Rm9sbG93UmVxdWVzdCJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBU0EsVUFBVSxRQUFRLGlCQUFpQjtBQUM1QyxTQUFTQyxRQUFRLFFBQVEsNEJBQWdDO0FBQ3pELFNBQVNDLGFBQWEsUUFBUSw0QkFBZ0M7QUFDOUQsU0FBU0Msb0JBQW9CLFFBQVEsOENBQWlDO0FBQ3RFLFNBQVNDLFFBQVEsUUFBUSxvQkFBb0I7QUFFN0MsT0FBTyxNQUFNQyxPQUFPO0lBQ25CQyxNQUFNO1FBQUM7UUFBYTtLQUFVO0lBRTlCQyxtQkFBbUI7SUFFbkJDLE1BQU07SUFFTkMsUUFBUTtRQUNQQyxZQUFZO1lBQ1hDLFNBQVM7WUFDVEMsTUFBTTtZQUNOQyxJQUFJO1FBQ0w7UUFDQUMsaUJBQWlCO1lBQ2hCSCxTQUFTO1lBQ1RDLE1BQU07WUFDTkMsSUFBSTtRQUNMO0lBQ0Q7QUFDRCxFQUFXO0FBRVgsT0FBTyxNQUFNRSxXQUFXO0lBQ3ZCQyxNQUFNO0lBQ05DLFlBQVk7UUFDWEMsUUFBUTtZQUFFRixNQUFNO1lBQVVHLFFBQVE7UUFBYTtJQUNoRDtJQUNBQyxVQUFVO1FBQUM7S0FBUztBQUNyQixFQUFXO0FBR1gsZUFBZSxxQkFBY25COzs7SUFDNUIsWUFDQyxBQUFRb0IsYUFBNEIsRUFDcEMsQUFBUUMsb0JBQTBDLENBQ2pEO1FBQ0QsS0FBSyxDQUFDakIsTUFBTVUsVUFBVSxPQUFPUSxJQUFJQztZQUNoQyxpQkFBaUI7WUFDakIsTUFBTUMsV0FBVyxNQUFNLElBQUksQ0FBQ0osYUFBYSxDQUFDSyxPQUFPLENBQUNILEdBQUdMLE1BQU0sRUFBRVMsS0FBSyxDQUFDQyxDQUFBQTtnQkFDbEUsSUFBSUEsSUFBSWYsRUFBRSxLQUFLLHdDQUF3QyxNQUFNLElBQUlULFNBQVNDLEtBQUtJLE1BQU0sQ0FBQ0MsVUFBVTtnQkFDaEcsTUFBTWtCO1lBQ1A7WUFFQSxNQUFNLElBQUksQ0FBQ04sb0JBQW9CLENBQUNPLG1CQUFtQixDQUFDTCxJQUFJQyxVQUFVRSxLQUFLLENBQUNDLENBQUFBO2dCQUN2RSxJQUFJQSxJQUFJZixFQUFFLEtBQUssd0NBQXdDLE1BQU0sSUFBSVQsU0FBU0MsS0FBS0ksTUFBTSxDQUFDSyxlQUFlO2dCQUNyRyxNQUFNYztZQUNQO1lBRUE7UUFDRCxTQWhCUVAsZ0JBQUFBLG9CQUNBQyx1QkFBQUE7SUFnQlQ7QUFDRCJ9