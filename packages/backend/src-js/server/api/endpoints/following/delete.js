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
            id: '5b12c78d-2b28-4dca-99d2-f56139b42ff8'
        },
        followeeIsYourself: {
            message: 'Followee is yourself.',
            code: 'FOLLOWEE_IS_YOURSELF',
            id: 'd9e400b9-36b0-4808-b1d8-79e707f1296c'
        },
        notFollowing: {
            message: 'You are not following that user.',
            code: 'NOT_FOLLOWING',
            id: '5dbf82f5-c92b-40b1-87d1-6c8c0741fd09'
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
            const follower = me;
            // Check if the followee is yourself
            if (me.id === ps.userId) {
                throw new ApiError(meta.errors.followeeIsYourself);
            }
            // Get followee
            const followee = await this.getterService.getUser(ps.userId).catch((err)=>{
                if (err.id === '15348ddd-432d-49c2-8a5a-8069753becff') throw new ApiError(meta.errors.noSuchUser);
                throw err;
            });
            // Check not following
            const exist = await this.followingsRepository.exists({
                where: {
                    followerId: follower.id,
                    followeeId: followee.id
                }
            });
            if (!exist) {
                throw new ApiError(meta.errors.notFollowing);
            }
            await this.userFollowingService.unfollow(follower, followee);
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

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9mb2xsb3dpbmcvZGVsZXRlLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgbXMgZnJvbSAnbXMnO1xuaW1wb3J0IHsgSW5qZWN0LCBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHsgRW5kcG9pbnQgfSBmcm9tICdAL3NlcnZlci9hcGkvZW5kcG9pbnQtYmFzZS5qcyc7XG5pbXBvcnQgdHlwZSB7IEZvbGxvd2luZ3NSZXBvc2l0b3J5IH0gZnJvbSAnQC9tb2RlbHMvXy5qcyc7XG5pbXBvcnQgeyBVc2VyRW50aXR5U2VydmljZSB9IGZyb20gJ0AvY29yZS9lbnRpdGllcy9Vc2VyRW50aXR5U2VydmljZS5qcyc7XG5pbXBvcnQgeyBVc2VyRm9sbG93aW5nU2VydmljZSB9IGZyb20gJ0AvY29yZS9Vc2VyRm9sbG93aW5nU2VydmljZS5qcyc7XG5pbXBvcnQgeyBESSB9IGZyb20gJ0AvZGktc3ltYm9scy5qcyc7XG5pbXBvcnQgeyBHZXR0ZXJTZXJ2aWNlIH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL0dldHRlclNlcnZpY2UuanMnO1xuaW1wb3J0IHsgQXBpRXJyb3IgfSBmcm9tICcuLi8uLi9lcnJvci5qcyc7XG5cbmV4cG9ydCBjb25zdCBtZXRhID0ge1xuXHR0YWdzOiBbJ2ZvbGxvd2luZycsICd1c2VycyddLFxuXG5cdGxpbWl0OiB7XG5cdFx0ZHVyYXRpb246IG1zKCcxaG91cicpLFxuXHRcdG1heDogMTAwLFxuXHR9LFxuXG5cdHJlcXVpcmVDcmVkZW50aWFsOiB0cnVlLFxuXG5cdGtpbmQ6ICd3cml0ZTpmb2xsb3dpbmcnLFxuXG5cdGVycm9yczoge1xuXHRcdG5vU3VjaFVzZXI6IHtcblx0XHRcdG1lc3NhZ2U6ICdObyBzdWNoIHVzZXIuJyxcblx0XHRcdGNvZGU6ICdOT19TVUNIX1VTRVInLFxuXHRcdFx0aWQ6ICc1YjEyYzc4ZC0yYjI4LTRkY2EtOTlkMi1mNTYxMzliNDJmZjgnLFxuXHRcdH0sXG5cblx0XHRmb2xsb3dlZUlzWW91cnNlbGY6IHtcblx0XHRcdG1lc3NhZ2U6ICdGb2xsb3dlZSBpcyB5b3Vyc2VsZi4nLFxuXHRcdFx0Y29kZTogJ0ZPTExPV0VFX0lTX1lPVVJTRUxGJyxcblx0XHRcdGlkOiAnZDllNDAwYjktMzZiMC00ODA4LWIxZDgtNzllNzA3ZjEyOTZjJyxcblx0XHR9LFxuXG5cdFx0bm90Rm9sbG93aW5nOiB7XG5cdFx0XHRtZXNzYWdlOiAnWW91IGFyZSBub3QgZm9sbG93aW5nIHRoYXQgdXNlci4nLFxuXHRcdFx0Y29kZTogJ05PVF9GT0xMT1dJTkcnLFxuXHRcdFx0aWQ6ICc1ZGJmODJmNS1jOTJiLTQwYjEtODdkMS02YzhjMDc0MWZkMDknLFxuXHRcdH0sXG5cdH0sXG5cblx0cmVzOiB7XG5cdFx0dHlwZTogJ29iamVjdCcsXG5cdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0cmVmOiAnVXNlckxpdGUnLFxuXHR9LFxufSBhcyBjb25zdDtcblxuZXhwb3J0IGNvbnN0IHBhcmFtRGVmID0ge1xuXHR0eXBlOiAnb2JqZWN0Jyxcblx0cHJvcGVydGllczoge1xuXHRcdHVzZXJJZDogeyB0eXBlOiAnc3RyaW5nJywgZm9ybWF0OiAnbWlzc2tleTppZCcgfSxcblx0fSxcblx0cmVxdWlyZWQ6IFsndXNlcklkJ10sXG59IGFzIGNvbnN0O1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgZGVmYXVsdCBjbGFzcyBleHRlbmRzIEVuZHBvaW50PHR5cGVvZiBtZXRhLCB0eXBlb2YgcGFyYW1EZWY+IHsgLy8gZXNsaW50LWRpc2FibGUtbGluZSBpbXBvcnQvbm8tZGVmYXVsdC1leHBvcnRcblx0Y29uc3RydWN0b3IoXG5cdFx0QEluamVjdChESS5mb2xsb3dpbmdzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIGZvbGxvd2luZ3NSZXBvc2l0b3J5OiBGb2xsb3dpbmdzUmVwb3NpdG9yeSxcblxuXHRcdHByaXZhdGUgdXNlckVudGl0eVNlcnZpY2U6IFVzZXJFbnRpdHlTZXJ2aWNlLFxuXHRcdHByaXZhdGUgZ2V0dGVyU2VydmljZTogR2V0dGVyU2VydmljZSxcblx0XHRwcml2YXRlIHVzZXJGb2xsb3dpbmdTZXJ2aWNlOiBVc2VyRm9sbG93aW5nU2VydmljZSxcblx0KSB7XG5cdFx0c3VwZXIobWV0YSwgcGFyYW1EZWYsIGFzeW5jIChwcywgbWUpID0+IHtcblx0XHRcdGNvbnN0IGZvbGxvd2VyID0gbWU7XG5cblx0XHRcdC8vIENoZWNrIGlmIHRoZSBmb2xsb3dlZSBpcyB5b3Vyc2VsZlxuXHRcdFx0aWYgKG1lLmlkID09PSBwcy51c2VySWQpIHtcblx0XHRcdFx0dGhyb3cgbmV3IEFwaUVycm9yKG1ldGEuZXJyb3JzLmZvbGxvd2VlSXNZb3Vyc2VsZik7XG5cdFx0XHR9XG5cblx0XHRcdC8vIEdldCBmb2xsb3dlZVxuXHRcdFx0Y29uc3QgZm9sbG93ZWUgPSBhd2FpdCB0aGlzLmdldHRlclNlcnZpY2UuZ2V0VXNlcihwcy51c2VySWQpLmNhdGNoKGVyciA9PiB7XG5cdFx0XHRcdGlmIChlcnIuaWQgPT09ICcxNTM0OGRkZC00MzJkLTQ5YzItOGE1YS04MDY5NzUzYmVjZmYnKSB0aHJvdyBuZXcgQXBpRXJyb3IobWV0YS5lcnJvcnMubm9TdWNoVXNlcik7XG5cdFx0XHRcdHRocm93IGVycjtcblx0XHRcdH0pO1xuXG5cdFx0XHQvLyBDaGVjayBub3QgZm9sbG93aW5nXG5cdFx0XHRjb25zdCBleGlzdCA9IGF3YWl0IHRoaXMuZm9sbG93aW5nc1JlcG9zaXRvcnkuZXhpc3RzKHtcblx0XHRcdFx0d2hlcmU6IHtcblx0XHRcdFx0XHRmb2xsb3dlcklkOiBmb2xsb3dlci5pZCxcblx0XHRcdFx0XHRmb2xsb3dlZUlkOiBmb2xsb3dlZS5pZCxcblx0XHRcdFx0fSxcblx0XHRcdH0pO1xuXG5cdFx0XHRpZiAoIWV4aXN0KSB7XG5cdFx0XHRcdHRocm93IG5ldyBBcGlFcnJvcihtZXRhLmVycm9ycy5ub3RGb2xsb3dpbmcpO1xuXHRcdFx0fVxuXG5cdFx0XHRhd2FpdCB0aGlzLnVzZXJGb2xsb3dpbmdTZXJ2aWNlLnVuZm9sbG93KGZvbGxvd2VyLCBmb2xsb3dlZSk7XG5cblx0XHRcdHJldHVybiBhd2FpdCB0aGlzLnVzZXJFbnRpdHlTZXJ2aWNlLnBhY2soZm9sbG93ZWUuaWQsIG1lKTtcblx0XHR9KTtcblx0fVxufVxuIl0sIm5hbWVzIjpbIm1zIiwiSW5qZWN0IiwiSW5qZWN0YWJsZSIsIkVuZHBvaW50IiwiVXNlckVudGl0eVNlcnZpY2UiLCJVc2VyRm9sbG93aW5nU2VydmljZSIsIkRJIiwiR2V0dGVyU2VydmljZSIsIkFwaUVycm9yIiwibWV0YSIsInRhZ3MiLCJsaW1pdCIsImR1cmF0aW9uIiwibWF4IiwicmVxdWlyZUNyZWRlbnRpYWwiLCJraW5kIiwiZXJyb3JzIiwibm9TdWNoVXNlciIsIm1lc3NhZ2UiLCJjb2RlIiwiaWQiLCJmb2xsb3dlZUlzWW91cnNlbGYiLCJub3RGb2xsb3dpbmciLCJyZXMiLCJ0eXBlIiwib3B0aW9uYWwiLCJudWxsYWJsZSIsInJlZiIsInBhcmFtRGVmIiwicHJvcGVydGllcyIsInVzZXJJZCIsImZvcm1hdCIsInJlcXVpcmVkIiwiZm9sbG93aW5nc1JlcG9zaXRvcnkiLCJ1c2VyRW50aXR5U2VydmljZSIsImdldHRlclNlcnZpY2UiLCJ1c2VyRm9sbG93aW5nU2VydmljZSIsInBzIiwibWUiLCJmb2xsb3dlciIsImZvbGxvd2VlIiwiZ2V0VXNlciIsImNhdGNoIiwiZXJyIiwiZXhpc3QiLCJleGlzdHMiLCJ3aGVyZSIsImZvbGxvd2VySWQiLCJmb2xsb3dlZUlkIiwidW5mb2xsb3ciLCJwYWNrIl0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELE9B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