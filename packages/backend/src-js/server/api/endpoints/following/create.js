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
import { IdentifiableError } from "../../../../misc/identifiable-error.js";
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
    prohibitMoved: true,
    kind: 'write:following',
    errors: {
        noSuchUser: {
            message: 'No such user.',
            code: 'NO_SUCH_USER',
            id: 'fcd2eef9-a9b2-4c4f-8624-038099e90aa5'
        },
        followeeIsYourself: {
            message: 'Followee is yourself.',
            code: 'FOLLOWEE_IS_YOURSELF',
            id: '26fbe7bb-a331-4857-af17-205b426669a9'
        },
        alreadyFollowing: {
            message: 'You are already following that user.',
            code: 'ALREADY_FOLLOWING',
            id: '35387507-38c7-4cb9-9197-300b93783fa0'
        },
        blocking: {
            message: 'You are blocking that user.',
            code: 'BLOCKING',
            id: '4e2206ec-aa4f-4960-b865-6c23ac38e2d9'
        },
        blocked: {
            message: 'You are blocked by that user.',
            code: 'BLOCKED',
            id: 'c4ab57cc-4e41-45e9-bfd9-584f61e35ce0'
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
        },
        withReplies: {
            type: 'boolean'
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
            const follower = me;
            // 自分自身
            if (me.id === ps.userId) {
                throw new ApiError(meta.errors.followeeIsYourself);
            }
            // Get followee
            const followee = await this.getterService.getUser(ps.userId).catch((err)=>{
                if (err.id === '15348ddd-432d-49c2-8a5a-8069753becff') throw new ApiError(meta.errors.noSuchUser);
                throw err;
            });
            try {
                await this.userFollowingService.follow(follower, followee, {
                    withReplies: ps.withReplies
                });
            } catch (e) {
                if (e instanceof IdentifiableError) {
                    if (e.id === 'ec3f65c0-a9d1-47d9-8791-b2e7b9dcdced') throw new ApiError(meta.errors.alreadyFollowing);
                    if (e.id === '710e8fb0-b8c3-4922-be49-d5d93d8e6a6e') throw new ApiError(meta.errors.blocking);
                    if (e.id === '3338392a-f764-498d-8855-db939dcf8c48') throw new ApiError(meta.errors.blocked);
                }
                throw e;
            }
            return await this.userEntityService.pack(followee.id, me);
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

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9mb2xsb3dpbmcvY3JlYXRlLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgbXMgZnJvbSAnbXMnO1xuaW1wb3J0IHsgSW5qZWN0LCBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHsgRW5kcG9pbnQgfSBmcm9tICdAL3NlcnZlci9hcGkvZW5kcG9pbnQtYmFzZS5qcyc7XG5pbXBvcnQgdHlwZSB7IEZvbGxvd2luZ3NSZXBvc2l0b3J5IH0gZnJvbSAnQC9tb2RlbHMvXy5qcyc7XG5pbXBvcnQgeyBJZGVudGlmaWFibGVFcnJvciB9IGZyb20gJ0AvbWlzYy9pZGVudGlmaWFibGUtZXJyb3IuanMnO1xuaW1wb3J0IHsgVXNlckVudGl0eVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvZW50aXRpZXMvVXNlckVudGl0eVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgVXNlckZvbGxvd2luZ1NlcnZpY2UgfSBmcm9tICdAL2NvcmUvVXNlckZvbGxvd2luZ1NlcnZpY2UuanMnO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuaW1wb3J0IHsgR2V0dGVyU2VydmljZSB9IGZyb20gJ0Avc2VydmVyL2FwaS9HZXR0ZXJTZXJ2aWNlLmpzJztcbmltcG9ydCB7IEFwaUVycm9yIH0gZnJvbSAnLi4vLi4vZXJyb3IuanMnO1xuXG5leHBvcnQgY29uc3QgbWV0YSA9IHtcblx0dGFnczogWydmb2xsb3dpbmcnLCAndXNlcnMnXSxcblxuXHRsaW1pdDoge1xuXHRcdGR1cmF0aW9uOiBtcygnMWhvdXInKSxcblx0XHRtYXg6IDEwMCxcblx0fSxcblxuXHRyZXF1aXJlQ3JlZGVudGlhbDogdHJ1ZSxcblxuXHRwcm9oaWJpdE1vdmVkOiB0cnVlLFxuXG5cdGtpbmQ6ICd3cml0ZTpmb2xsb3dpbmcnLFxuXG5cdGVycm9yczoge1xuXHRcdG5vU3VjaFVzZXI6IHtcblx0XHRcdG1lc3NhZ2U6ICdObyBzdWNoIHVzZXIuJyxcblx0XHRcdGNvZGU6ICdOT19TVUNIX1VTRVInLFxuXHRcdFx0aWQ6ICdmY2QyZWVmOS1hOWIyLTRjNGYtODYyNC0wMzgwOTllOTBhYTUnLFxuXHRcdH0sXG5cblx0XHRmb2xsb3dlZUlzWW91cnNlbGY6IHtcblx0XHRcdG1lc3NhZ2U6ICdGb2xsb3dlZSBpcyB5b3Vyc2VsZi4nLFxuXHRcdFx0Y29kZTogJ0ZPTExPV0VFX0lTX1lPVVJTRUxGJyxcblx0XHRcdGlkOiAnMjZmYmU3YmItYTMzMS00ODU3LWFmMTctMjA1YjQyNjY2OWE5Jyxcblx0XHR9LFxuXG5cdFx0YWxyZWFkeUZvbGxvd2luZzoge1xuXHRcdFx0bWVzc2FnZTogJ1lvdSBhcmUgYWxyZWFkeSBmb2xsb3dpbmcgdGhhdCB1c2VyLicsXG5cdFx0XHRjb2RlOiAnQUxSRUFEWV9GT0xMT1dJTkcnLFxuXHRcdFx0aWQ6ICczNTM4NzUwNy0zOGM3LTRjYjktOTE5Ny0zMDBiOTM3ODNmYTAnLFxuXHRcdH0sXG5cblx0XHRibG9ja2luZzoge1xuXHRcdFx0bWVzc2FnZTogJ1lvdSBhcmUgYmxvY2tpbmcgdGhhdCB1c2VyLicsXG5cdFx0XHRjb2RlOiAnQkxPQ0tJTkcnLFxuXHRcdFx0aWQ6ICc0ZTIyMDZlYy1hYTRmLTQ5NjAtYjg2NS02YzIzYWMzOGUyZDknLFxuXHRcdH0sXG5cblx0XHRibG9ja2VkOiB7XG5cdFx0XHRtZXNzYWdlOiAnWW91IGFyZSBibG9ja2VkIGJ5IHRoYXQgdXNlci4nLFxuXHRcdFx0Y29kZTogJ0JMT0NLRUQnLFxuXHRcdFx0aWQ6ICdjNGFiNTdjYy00ZTQxLTQ1ZTktYmZkOS01ODRmNjFlMzVjZTAnLFxuXHRcdH0sXG5cdH0sXG5cblx0cmVzOiB7XG5cdFx0dHlwZTogJ29iamVjdCcsXG5cdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0cmVmOiAnVXNlckxpdGUnLFxuXHR9LFxufSBhcyBjb25zdDtcblxuZXhwb3J0IGNvbnN0IHBhcmFtRGVmID0ge1xuXHR0eXBlOiAnb2JqZWN0Jyxcblx0cHJvcGVydGllczoge1xuXHRcdHVzZXJJZDogeyB0eXBlOiAnc3RyaW5nJywgZm9ybWF0OiAnbWlzc2tleTppZCcgfSxcblx0XHR3aXRoUmVwbGllczogeyB0eXBlOiAnYm9vbGVhbicgfSxcblx0fSxcblx0cmVxdWlyZWQ6IFsndXNlcklkJ10sXG59IGFzIGNvbnN0O1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgZGVmYXVsdCBjbGFzcyBleHRlbmRzIEVuZHBvaW50PHR5cGVvZiBtZXRhLCB0eXBlb2YgcGFyYW1EZWY+IHsgLy8gZXNsaW50LWRpc2FibGUtbGluZSBpbXBvcnQvbm8tZGVmYXVsdC1leHBvcnRcblx0Y29uc3RydWN0b3IoXG5cdFx0QEluamVjdChESS5mb2xsb3dpbmdzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIGZvbGxvd2luZ3NSZXBvc2l0b3J5OiBGb2xsb3dpbmdzUmVwb3NpdG9yeSxcblxuXHRcdHByaXZhdGUgdXNlckVudGl0eVNlcnZpY2U6IFVzZXJFbnRpdHlTZXJ2aWNlLFxuXHRcdHByaXZhdGUgZ2V0dGVyU2VydmljZTogR2V0dGVyU2VydmljZSxcblx0XHRwcml2YXRlIHVzZXJGb2xsb3dpbmdTZXJ2aWNlOiBVc2VyRm9sbG93aW5nU2VydmljZSxcblx0KSB7XG5cdFx0c3VwZXIobWV0YSwgcGFyYW1EZWYsIGFzeW5jIChwcywgbWUpID0+IHtcblx0XHRcdGNvbnN0IGZvbGxvd2VyID0gbWU7XG5cblx0XHRcdC8vIOiHquWIhuiHqui6q1xuXHRcdFx0aWYgKG1lLmlkID09PSBwcy51c2VySWQpIHtcblx0XHRcdFx0dGhyb3cgbmV3IEFwaUVycm9yKG1ldGEuZXJyb3JzLmZvbGxvd2VlSXNZb3Vyc2VsZik7XG5cdFx0XHR9XG5cblx0XHRcdC8vIEdldCBmb2xsb3dlZVxuXHRcdFx0Y29uc3QgZm9sbG93ZWUgPSBhd2FpdCB0aGlzLmdldHRlclNlcnZpY2UuZ2V0VXNlcihwcy51c2VySWQpLmNhdGNoKGVyciA9PiB7XG5cdFx0XHRcdGlmIChlcnIuaWQgPT09ICcxNTM0OGRkZC00MzJkLTQ5YzItOGE1YS04MDY5NzUzYmVjZmYnKSB0aHJvdyBuZXcgQXBpRXJyb3IobWV0YS5lcnJvcnMubm9TdWNoVXNlcik7XG5cdFx0XHRcdHRocm93IGVycjtcblx0XHRcdH0pO1xuXG5cdFx0XHR0cnkge1xuXHRcdFx0XHRhd2FpdCB0aGlzLnVzZXJGb2xsb3dpbmdTZXJ2aWNlLmZvbGxvdyhmb2xsb3dlciwgZm9sbG93ZWUsIHsgd2l0aFJlcGxpZXM6IHBzLndpdGhSZXBsaWVzIH0pO1xuXHRcdFx0fSBjYXRjaCAoZSkge1xuXHRcdFx0XHRpZiAoZSBpbnN0YW5jZW9mIElkZW50aWZpYWJsZUVycm9yKSB7XG5cdFx0XHRcdFx0aWYgKGUuaWQgPT09ICdlYzNmNjVjMC1hOWQxLTQ3ZDktODc5MS1iMmU3YjlkY2RjZWQnKSB0aHJvdyBuZXcgQXBpRXJyb3IobWV0YS5lcnJvcnMuYWxyZWFkeUZvbGxvd2luZyk7XG5cdFx0XHRcdFx0aWYgKGUuaWQgPT09ICc3MTBlOGZiMC1iOGMzLTQ5MjItYmU0OS1kNWQ5M2Q4ZTZhNmUnKSB0aHJvdyBuZXcgQXBpRXJyb3IobWV0YS5lcnJvcnMuYmxvY2tpbmcpO1xuXHRcdFx0XHRcdGlmIChlLmlkID09PSAnMzMzODM5MmEtZjc2NC00OThkLTg4NTUtZGI5MzlkY2Y4YzQ4JykgdGhyb3cgbmV3IEFwaUVycm9yKG1ldGEuZXJyb3JzLmJsb2NrZWQpO1xuXHRcdFx0XHR9XG5cdFx0XHRcdHRocm93IGU7XG5cdFx0XHR9XG5cblx0XHRcdHJldHVybiBhd2FpdCB0aGlzLnVzZXJFbnRpdHlTZXJ2aWNlLnBhY2soZm9sbG93ZWUuaWQsIG1lKTtcblx0XHR9KTtcblx0fVxufVxuIl0sIm5hbWVzIjpbIm1zIiwiSW5qZWN0IiwiSW5qZWN0YWJsZSIsIkVuZHBvaW50IiwiSWRlbnRpZmlhYmxlRXJyb3IiLCJVc2VyRW50aXR5U2VydmljZSIsIlVzZXJGb2xsb3dpbmdTZXJ2aWNlIiwiREkiLCJHZXR0ZXJTZXJ2aWNlIiwiQXBpRXJyb3IiLCJtZXRhIiwidGFncyIsImxpbWl0IiwiZHVyYXRpb24iLCJtYXgiLCJyZXF1aXJlQ3JlZGVudGlhbCIsInByb2hpYml0TW92ZWQiLCJraW5kIiwiZXJyb3JzIiwibm9TdWNoVXNlciIsIm1lc3NhZ2UiLCJjb2RlIiwiaWQiLCJmb2xsb3dlZUlzWW91cnNlbGYiLCJhbHJlYWR5Rm9sbG93aW5nIiwiYmxvY2tpbmciLCJibG9ja2VkIiwicmVzIiwidHlwZSIsIm9wdGlvbmFsIiwibnVsbGFibGUiLCJyZWYiLCJwYXJhbURlZiIsInByb3BlcnRpZXMiLCJ1c2VySWQiLCJmb3JtYXQiLCJ3aXRoUmVwbGllcyIsInJlcXVpcmVkIiwiZm9sbG93aW5nc1JlcG9zaXRvcnkiLCJ1c2VyRW50aXR5U2VydmljZSIsImdldHRlclNlcnZpY2UiLCJ1c2VyRm9sbG93aW5nU2VydmljZSIsInBzIiwibWUiLCJmb2xsb3dlciIsImZvbGxvd2VlIiwiZ2V0VXNlciIsImNhdGNoIiwiZXJyIiwiZm9sbG93IiwiZSIsInBhY2siXSwibWFwcGluZ3MiOiI7Ozs7Ozs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsT0FBT0EsUUFBUSxLQUFLO0FBQ3BCLFNBQVNDLE1BQU0sRUFBRUMsVUFBVSxRQUFRLGlCQUFpQjtBQUNwRCxTQUFTQyxRQUFRLFFBQVEseUJBQWdDO0FBRXpELFNBQVNDLGlCQUFpQixRQUFRLHlDQUErQjtBQUNqRSxTQUFTQyxpQkFBaUIsUUFBUSxpREFBdUM7QUFDekUsU0FBU0Msb0JBQW9CLFFBQVEsMkNBQWlDO0FBQ3RFLFNBQVNDLEVBQUUsUUFBUSw0QkFBa0I7QUFDckMsU0FBU0MsYUFBYSxRQUFRLHlCQUFnQztBQUM5RCxTQUFTQyxRQUFRLFFBQVEsaUJBQWlCO0FBRTFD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