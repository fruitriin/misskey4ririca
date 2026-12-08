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
 */ import ms from "ms";
import { Inject, Injectable } from "@nestjs/common";
import { Endpoint } from "../../endpoint-base.js";
import { UserEntityService } from "../../../../core/entities/UserEntityService.js";
import { UserFollowingService } from "../../../../core/UserFollowingService.js";
import { DI } from "../../../../di-symbols.js";
import { GetterService } from "../../GetterService.js";
import { ApiError } from "../../error.js";
export const meta = {
    tags: [
        'following',
        'users'
    ],
    limit: {
        duration: ms('1hour'),
        max: 100
    },
    requireCredential: true,
    kind: 'write:following',
    errors: {
        noSuchUser: {
            message: 'No such user.',
            code: 'NO_SUCH_USER',
            id: 'b77e6ae6-a3e5-40da-9cc8-c240115479cc'
        },
        followerIsYourself: {
            message: 'Follower is yourself.',
            code: 'FOLLOWER_IS_YOURSELF',
            id: '07dc03b9-03da-422d-885b-438313707662'
        },
        notFollowing: {
            message: 'The other use is not following you.',
            code: 'NOT_FOLLOWING',
            id: '918faac3-074f-41ae-9c43-ed5d2946770d'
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
    followingsRepository;
    userEntityService;
    getterService;
    userFollowingService;
    constructor(followingsRepository, userEntityService, getterService, userFollowingService){
        super(meta, paramDef, async (ps, me)=>{
            const followee = me;
            // Check if the follower is yourself
            if (me.id === ps.userId) {
                throw new ApiError(meta.errors.followerIsYourself);
            }
            // Get follower
            const follower = await this.getterService.getUser(ps.userId).catch((err)=>{
                if (err.id === '15348ddd-432d-49c2-8a5a-8069753becff') throw new ApiError(meta.errors.noSuchUser);
                throw err;
            });
            // Check not following
            const exist = await this.followingsRepository.findOneBy({
                followerId: follower.id,
                followeeId: followee.id
            });
            if (exist == null) {
                throw new ApiError(meta.errors.notFollowing);
            }
            await this.userFollowingService.unfollow(follower, followee);
            return await this.userEntityService.pack(follower.id, me);
        }), this.followingsRepository = followingsRepository, this.userEntityService = userEntityService, this.getterService = getterService, this.userFollowingService = userFollowingService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.followingsRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof FollowingsRepository === "undefined" ? Object : FollowingsRepository,
        typeof UserEntityService === "undefined" ? Object : UserEntityService,
        typeof GetterService === "undefined" ? Object : GetterService,
        typeof UserFollowingService === "undefined" ? Object : UserFollowingService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9mb2xsb3dpbmcvaW52YWxpZGF0ZS50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IG1zIGZyb20gJ21zJztcbmltcG9ydCB7IEluamVjdCwgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB7IEVuZHBvaW50IH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL2VuZHBvaW50LWJhc2UuanMnO1xuaW1wb3J0IHR5cGUgeyBGb2xsb3dpbmdzUmVwb3NpdG9yeSB9IGZyb20gJ0AvbW9kZWxzL18uanMnO1xuaW1wb3J0IHsgVXNlckVudGl0eVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvZW50aXRpZXMvVXNlckVudGl0eVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgVXNlckZvbGxvd2luZ1NlcnZpY2UgfSBmcm9tICdAL2NvcmUvVXNlckZvbGxvd2luZ1NlcnZpY2UuanMnO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuaW1wb3J0IHsgR2V0dGVyU2VydmljZSB9IGZyb20gJ0Avc2VydmVyL2FwaS9HZXR0ZXJTZXJ2aWNlLmpzJztcbmltcG9ydCB7IEFwaUVycm9yIH0gZnJvbSAnLi4vLi4vZXJyb3IuanMnO1xuXG5leHBvcnQgY29uc3QgbWV0YSA9IHtcblx0dGFnczogWydmb2xsb3dpbmcnLCAndXNlcnMnXSxcblxuXHRsaW1pdDoge1xuXHRcdGR1cmF0aW9uOiBtcygnMWhvdXInKSxcblx0XHRtYXg6IDEwMCxcblx0fSxcblxuXHRyZXF1aXJlQ3JlZGVudGlhbDogdHJ1ZSxcblxuXHRraW5kOiAnd3JpdGU6Zm9sbG93aW5nJyxcblxuXHRlcnJvcnM6IHtcblx0XHRub1N1Y2hVc2VyOiB7XG5cdFx0XHRtZXNzYWdlOiAnTm8gc3VjaCB1c2VyLicsXG5cdFx0XHRjb2RlOiAnTk9fU1VDSF9VU0VSJyxcblx0XHRcdGlkOiAnYjc3ZTZhZTYtYTNlNS00MGRhLTljYzgtYzI0MDExNTQ3OWNjJyxcblx0XHR9LFxuXG5cdFx0Zm9sbG93ZXJJc1lvdXJzZWxmOiB7XG5cdFx0XHRtZXNzYWdlOiAnRm9sbG93ZXIgaXMgeW91cnNlbGYuJyxcblx0XHRcdGNvZGU6ICdGT0xMT1dFUl9JU19ZT1VSU0VMRicsXG5cdFx0XHRpZDogJzA3ZGMwM2I5LTAzZGEtNDIyZC04ODViLTQzODMxMzcwNzY2MicsXG5cdFx0fSxcblxuXHRcdG5vdEZvbGxvd2luZzoge1xuXHRcdFx0bWVzc2FnZTogJ1RoZSBvdGhlciB1c2UgaXMgbm90IGZvbGxvd2luZyB5b3UuJyxcblx0XHRcdGNvZGU6ICdOT1RfRk9MTE9XSU5HJyxcblx0XHRcdGlkOiAnOTE4ZmFhYzMtMDc0Zi00MWFlLTljNDMtZWQ1ZDI5NDY3NzBkJyxcblx0XHR9LFxuXHR9LFxuXG5cdHJlczoge1xuXHRcdHR5cGU6ICdvYmplY3QnLFxuXHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdHJlZjogJ1VzZXJMaXRlJyxcblx0fSxcbn0gYXMgY29uc3Q7XG5cbmV4cG9ydCBjb25zdCBwYXJhbURlZiA9IHtcblx0dHlwZTogJ29iamVjdCcsXG5cdHByb3BlcnRpZXM6IHtcblx0XHR1c2VySWQ6IHsgdHlwZTogJ3N0cmluZycsIGZvcm1hdDogJ21pc3NrZXk6aWQnIH0sXG5cdH0sXG5cdHJlcXVpcmVkOiBbJ3VzZXJJZCddLFxufSBhcyBjb25zdDtcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGRlZmF1bHQgY2xhc3MgZXh0ZW5kcyBFbmRwb2ludDx0eXBlb2YgbWV0YSwgdHlwZW9mIHBhcmFtRGVmPiB7IC8vIGVzbGludC1kaXNhYmxlLWxpbmUgaW1wb3J0L25vLWRlZmF1bHQtZXhwb3J0XG5cdGNvbnN0cnVjdG9yKFxuXHRcdEBJbmplY3QoREkuZm9sbG93aW5nc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSBmb2xsb3dpbmdzUmVwb3NpdG9yeTogRm9sbG93aW5nc1JlcG9zaXRvcnksXG5cblx0XHRwcml2YXRlIHVzZXJFbnRpdHlTZXJ2aWNlOiBVc2VyRW50aXR5U2VydmljZSxcblx0XHRwcml2YXRlIGdldHRlclNlcnZpY2U6IEdldHRlclNlcnZpY2UsXG5cdFx0cHJpdmF0ZSB1c2VyRm9sbG93aW5nU2VydmljZTogVXNlckZvbGxvd2luZ1NlcnZpY2UsXG5cdCkge1xuXHRcdHN1cGVyKG1ldGEsIHBhcmFtRGVmLCBhc3luYyAocHMsIG1lKSA9PiB7XG5cdFx0XHRjb25zdCBmb2xsb3dlZSA9IG1lO1xuXG5cdFx0XHQvLyBDaGVjayBpZiB0aGUgZm9sbG93ZXIgaXMgeW91cnNlbGZcblx0XHRcdGlmIChtZS5pZCA9PT0gcHMudXNlcklkKSB7XG5cdFx0XHRcdHRocm93IG5ldyBBcGlFcnJvcihtZXRhLmVycm9ycy5mb2xsb3dlcklzWW91cnNlbGYpO1xuXHRcdFx0fVxuXG5cdFx0XHQvLyBHZXQgZm9sbG93ZXJcblx0XHRcdGNvbnN0IGZvbGxvd2VyID0gYXdhaXQgdGhpcy5nZXR0ZXJTZXJ2aWNlLmdldFVzZXIocHMudXNlcklkKS5jYXRjaChlcnIgPT4ge1xuXHRcdFx0XHRpZiAoZXJyLmlkID09PSAnMTUzNDhkZGQtNDMyZC00OWMyLThhNWEtODA2OTc1M2JlY2ZmJykgdGhyb3cgbmV3IEFwaUVycm9yKG1ldGEuZXJyb3JzLm5vU3VjaFVzZXIpO1xuXHRcdFx0XHR0aHJvdyBlcnI7XG5cdFx0XHR9KTtcblxuXHRcdFx0Ly8gQ2hlY2sgbm90IGZvbGxvd2luZ1xuXHRcdFx0Y29uc3QgZXhpc3QgPSBhd2FpdCB0aGlzLmZvbGxvd2luZ3NSZXBvc2l0b3J5LmZpbmRPbmVCeSh7XG5cdFx0XHRcdGZvbGxvd2VySWQ6IGZvbGxvd2VyLmlkLFxuXHRcdFx0XHRmb2xsb3dlZUlkOiBmb2xsb3dlZS5pZCxcblx0XHRcdH0pO1xuXG5cdFx0XHRpZiAoZXhpc3QgPT0gbnVsbCkge1xuXHRcdFx0XHR0aHJvdyBuZXcgQXBpRXJyb3IobWV0YS5lcnJvcnMubm90Rm9sbG93aW5nKTtcblx0XHRcdH1cblxuXHRcdFx0YXdhaXQgdGhpcy51c2VyRm9sbG93aW5nU2VydmljZS51bmZvbGxvdyhmb2xsb3dlciwgZm9sbG93ZWUpO1xuXG5cdFx0XHRyZXR1cm4gYXdhaXQgdGhpcy51c2VyRW50aXR5U2VydmljZS5wYWNrKGZvbGxvd2VyLmlkLCBtZSk7XG5cdFx0fSk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJtcyIsIkluamVjdCIsIkluamVjdGFibGUiLCJFbmRwb2ludCIsIlVzZXJFbnRpdHlTZXJ2aWNlIiwiVXNlckZvbGxvd2luZ1NlcnZpY2UiLCJESSIsIkdldHRlclNlcnZpY2UiLCJBcGlFcnJvciIsIm1ldGEiLCJ0YWdzIiwibGltaXQiLCJkdXJhdGlvbiIsIm1heCIsInJlcXVpcmVDcmVkZW50aWFsIiwia2luZCIsImVycm9ycyIsIm5vU3VjaFVzZXIiLCJtZXNzYWdlIiwiY29kZSIsImlkIiwiZm9sbG93ZXJJc1lvdXJzZWxmIiwibm90Rm9sbG93aW5nIiwicmVzIiwidHlwZSIsIm9wdGlvbmFsIiwibnVsbGFibGUiLCJyZWYiLCJwYXJhbURlZiIsInByb3BlcnRpZXMiLCJ1c2VySWQiLCJmb3JtYXQiLCJyZXF1aXJlZCIsImZvbGxvd2luZ3NSZXBvc2l0b3J5IiwidXNlckVudGl0eVNlcnZpY2UiLCJnZXR0ZXJTZXJ2aWNlIiwidXNlckZvbGxvd2luZ1NlcnZpY2UiLCJwcyIsIm1lIiwiZm9sbG93ZWUiLCJmb2xsb3dlciIsImdldFVzZXIiLCJjYXRjaCIsImVyciIsImV4aXN0IiwiZmluZE9uZUJ5IiwiZm9sbG93ZXJJZCIsImZvbGxvd2VlSWQiLCJ1bmZvbGxvdyIsInBhY2siXSwibWFwcGluZ3MiOiI7Ozs7Ozs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsT0FBT0EsUUFBUSxLQUFLO0FBQ3BCLFNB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