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
            id: '14318698-f67e-492a-99da-5353a5ac52be'
        },
        followeeIsYourself: {
            message: 'Followee is yourself.',
            code: 'FOLLOWEE_IS_YOURSELF',
            id: '4c4cbaf9-962a-463b-8418-a5e365dbf2eb'
        },
        notFollowing: {
            message: 'You are not following that user.',
            code: 'NOT_FOLLOWING',
            id: 'b8dc75cf-1cb5-46c9-b14b-5f1ffbd782c9'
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
        notify: {
            type: 'string',
            enum: [
                'normal',
                'none'
            ]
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
            // Check if the follower is yourself
            if (me.id === ps.userId) {
                throw new ApiError(meta.errors.followeeIsYourself);
            }
            // Get followee
            const followee = await this.getterService.getUser(ps.userId).catch((err)=>{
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
            await this.followingsRepository.update({
                id: exist.id
            }, {
                notify: ps.notify != null ? ps.notify === 'none' ? null : ps.notify : undefined,
                withReplies: ps.withReplies != null ? ps.withReplies : undefined
            });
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

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9mb2xsb3dpbmcvdXBkYXRlLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgbXMgZnJvbSAnbXMnO1xuaW1wb3J0IHsgSW5qZWN0LCBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHsgRW5kcG9pbnQgfSBmcm9tICdAL3NlcnZlci9hcGkvZW5kcG9pbnQtYmFzZS5qcyc7XG5pbXBvcnQgdHlwZSB7IEZvbGxvd2luZ3NSZXBvc2l0b3J5IH0gZnJvbSAnQC9tb2RlbHMvXy5qcyc7XG5pbXBvcnQgeyBVc2VyRW50aXR5U2VydmljZSB9IGZyb20gJ0AvY29yZS9lbnRpdGllcy9Vc2VyRW50aXR5U2VydmljZS5qcyc7XG5pbXBvcnQgeyBVc2VyRm9sbG93aW5nU2VydmljZSB9IGZyb20gJ0AvY29yZS9Vc2VyRm9sbG93aW5nU2VydmljZS5qcyc7XG5pbXBvcnQgeyBESSB9IGZyb20gJ0AvZGktc3ltYm9scy5qcyc7XG5pbXBvcnQgeyBHZXR0ZXJTZXJ2aWNlIH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL0dldHRlclNlcnZpY2UuanMnO1xuaW1wb3J0IHsgQXBpRXJyb3IgfSBmcm9tICcuLi8uLi9lcnJvci5qcyc7XG5cbmV4cG9ydCBjb25zdCBtZXRhID0ge1xuXHR0YWdzOiBbJ2ZvbGxvd2luZycsICd1c2VycyddLFxuXG5cdGxpbWl0OiB7XG5cdFx0ZHVyYXRpb246IG1zKCcxaG91cicpLFxuXHRcdG1heDogMTAwLFxuXHR9LFxuXG5cdHJlcXVpcmVDcmVkZW50aWFsOiB0cnVlLFxuXG5cdGtpbmQ6ICd3cml0ZTpmb2xsb3dpbmcnLFxuXG5cdGVycm9yczoge1xuXHRcdG5vU3VjaFVzZXI6IHtcblx0XHRcdG1lc3NhZ2U6ICdObyBzdWNoIHVzZXIuJyxcblx0XHRcdGNvZGU6ICdOT19TVUNIX1VTRVInLFxuXHRcdFx0aWQ6ICcxNDMxODY5OC1mNjdlLTQ5MmEtOTlkYS01MzUzYTVhYzUyYmUnLFxuXHRcdH0sXG5cblx0XHRmb2xsb3dlZUlzWW91cnNlbGY6IHtcblx0XHRcdG1lc3NhZ2U6ICdGb2xsb3dlZSBpcyB5b3Vyc2VsZi4nLFxuXHRcdFx0Y29kZTogJ0ZPTExPV0VFX0lTX1lPVVJTRUxGJyxcblx0XHRcdGlkOiAnNGM0Y2JhZjktOTYyYS00NjNiLTg0MTgtYTVlMzY1ZGJmMmViJyxcblx0XHR9LFxuXG5cdFx0bm90Rm9sbG93aW5nOiB7XG5cdFx0XHRtZXNzYWdlOiAnWW91IGFyZSBub3QgZm9sbG93aW5nIHRoYXQgdXNlci4nLFxuXHRcdFx0Y29kZTogJ05PVF9GT0xMT1dJTkcnLFxuXHRcdFx0aWQ6ICdiOGRjNzVjZi0xY2I1LTQ2YzktYjE0Yi01ZjFmZmJkNzgyYzknLFxuXHRcdH0sXG5cdH0sXG5cblx0cmVzOiB7XG5cdFx0dHlwZTogJ29iamVjdCcsXG5cdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0cmVmOiAnVXNlckxpdGUnLFxuXHR9LFxufSBhcyBjb25zdDtcblxuZXhwb3J0IGNvbnN0IHBhcmFtRGVmID0ge1xuXHR0eXBlOiAnb2JqZWN0Jyxcblx0cHJvcGVydGllczoge1xuXHRcdHVzZXJJZDogeyB0eXBlOiAnc3RyaW5nJywgZm9ybWF0OiAnbWlzc2tleTppZCcgfSxcblx0XHRub3RpZnk6IHsgdHlwZTogJ3N0cmluZycsIGVudW06IFsnbm9ybWFsJywgJ25vbmUnXSB9LFxuXHRcdHdpdGhSZXBsaWVzOiB7IHR5cGU6ICdib29sZWFuJyB9LFxuXHR9LFxuXHRyZXF1aXJlZDogWyd1c2VySWQnXSxcbn0gYXMgY29uc3Q7XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBkZWZhdWx0IGNsYXNzIGV4dGVuZHMgRW5kcG9pbnQ8dHlwZW9mIG1ldGEsIHR5cGVvZiBwYXJhbURlZj4geyAvLyBlc2xpbnQtZGlzYWJsZS1saW5lIGltcG9ydC9uby1kZWZhdWx0LWV4cG9ydFxuXHRjb25zdHJ1Y3Rvcihcblx0XHRASW5qZWN0KERJLmZvbGxvd2luZ3NSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgZm9sbG93aW5nc1JlcG9zaXRvcnk6IEZvbGxvd2luZ3NSZXBvc2l0b3J5LFxuXG5cdFx0cHJpdmF0ZSB1c2VyRW50aXR5U2VydmljZTogVXNlckVudGl0eVNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBnZXR0ZXJTZXJ2aWNlOiBHZXR0ZXJTZXJ2aWNlLFxuXHRcdHByaXZhdGUgdXNlckZvbGxvd2luZ1NlcnZpY2U6IFVzZXJGb2xsb3dpbmdTZXJ2aWNlLFxuXHQpIHtcblx0XHRzdXBlcihtZXRhLCBwYXJhbURlZiwgYXN5bmMgKHBzLCBtZSkgPT4ge1xuXHRcdFx0Y29uc3QgZm9sbG93ZXIgPSBtZTtcblxuXHRcdFx0Ly8gQ2hlY2sgaWYgdGhlIGZvbGxvd2VyIGlzIHlvdXJzZWxmXG5cdFx0XHRpZiAobWUuaWQgPT09IHBzLnVzZXJJZCkge1xuXHRcdFx0XHR0aHJvdyBuZXcgQXBpRXJyb3IobWV0YS5lcnJvcnMuZm9sbG93ZWVJc1lvdXJzZWxmKTtcblx0XHRcdH1cblxuXHRcdFx0Ly8gR2V0IGZvbGxvd2VlXG5cdFx0XHRjb25zdCBmb2xsb3dlZSA9IGF3YWl0IHRoaXMuZ2V0dGVyU2VydmljZS5nZXRVc2VyKHBzLnVzZXJJZCkuY2F0Y2goZXJyID0+IHtcblx0XHRcdFx0aWYgKGVyci5pZCA9PT0gJzE1MzQ4ZGRkLTQzMmQtNDljMi04YTVhLTgwNjk3NTNiZWNmZicpIHRocm93IG5ldyBBcGlFcnJvcihtZXRhLmVycm9ycy5ub1N1Y2hVc2VyKTtcblx0XHRcdFx0dGhyb3cgZXJyO1xuXHRcdFx0fSk7XG5cblx0XHRcdC8vIENoZWNrIG5vdCBmb2xsb3dpbmdcblx0XHRcdGNvbnN0IGV4aXN0ID0gYXdhaXQgdGhpcy5mb2xsb3dpbmdzUmVwb3NpdG9yeS5maW5kT25lQnkoe1xuXHRcdFx0XHRmb2xsb3dlcklkOiBmb2xsb3dlci5pZCxcblx0XHRcdFx0Zm9sbG93ZWVJZDogZm9sbG93ZWUuaWQsXG5cdFx0XHR9KTtcblxuXHRcdFx0aWYgKGV4aXN0ID09IG51bGwpIHtcblx0XHRcdFx0dGhyb3cgbmV3IEFwaUVycm9yKG1ldGEuZXJyb3JzLm5vdEZvbGxvd2luZyk7XG5cdFx0XHR9XG5cblx0XHRcdGF3YWl0IHRoaXMuZm9sbG93aW5nc1JlcG9zaXRvcnkudXBkYXRlKHtcblx0XHRcdFx0aWQ6IGV4aXN0LmlkLFxuXHRcdFx0fSwge1xuXHRcdFx0XHRub3RpZnk6IHBzLm5vdGlmeSAhPSBudWxsID8gKHBzLm5vdGlmeSA9PT0gJ25vbmUnID8gbnVsbCA6IHBzLm5vdGlmeSkgOiB1bmRlZmluZWQsXG5cdFx0XHRcdHdpdGhSZXBsaWVzOiBwcy53aXRoUmVwbGllcyAhPSBudWxsID8gcHMud2l0aFJlcGxpZXMgOiB1bmRlZmluZWQsXG5cdFx0XHR9KTtcblxuXHRcdFx0cmV0dXJuIGF3YWl0IHRoaXMudXNlckVudGl0eVNlcnZpY2UucGFjayhmb2xsb3dlci5pZCwgbWUpO1xuXHRcdH0pO1xuXHR9XG59XG4iXSwibmFtZXMiOlsibXMiLCJJbmplY3QiLCJJbmplY3RhYmxlIiwiRW5kcG9pbnQiLCJVc2VyRW50aXR5U2VydmljZSIsIlVzZXJGb2xsb3dpbmdTZXJ2aWNlIiwiREkiLCJHZXR0ZXJTZXJ2aWNlIiwiQXBpRXJyb3IiLCJtZXRhIiwidGFncyIsImxpbWl0IiwiZHVyYXRpb24iLCJtYXgiLCJyZXF1aXJlQ3JlZGVudGlhbCIsImtpbmQiLCJlcnJvcnMiLCJub1N1Y2hVc2VyIiwibWVzc2FnZSIsImNvZGUiLCJpZCIsImZvbGxvd2VlSXNZb3Vyc2VsZiIsIm5vdEZvbGxvd2luZyIsInJlcyIsInR5cGUiLCJvcHRpb25hbCIsIm51bGxhYmxlIiwicmVmIiwicGFyYW1EZWYiLCJwcm9wZXJ0aWVzIiwidXNlcklkIiwiZm9ybWF0Iiwibm90aWZ5IiwiZW51bSIsIndpdGhSZXBsaWVzIiwicmVxdWlyZWQiLCJmb2xsb3dpbmdzUmVwb3NpdG9yeSIsInVzZXJFbnRpdHlTZXJ2aWNlIiwiZ2V0dGVyU2VydmljZSIsInVzZXJGb2xsb3dpbmdTZXJ2aWNlIiwicHMiLCJtZSIsImZvbGxvd2VyIiwiZm9sbG93ZWUiLCJnZXRVc2VyIiwiY2F0Y2giLCJlcnIiLCJleGlzdCIsImZpbmRPbmVCeSIsImZvbGxvd2VySWQiLCJmb2xsb3dlZUlkIiwidXBkYXRlIiwidW5kZWZpbmVkIiwicGFjayJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxPQUFPQSxRQUFRLEtBQUs7QUFDcEIsU0FBU0MsTUFBTSxFQUFFQyxVQUFVLFFBQVEsaUJBQWlCO0FBQ3BELFNBQVNDLFFBQVEsUUFBUSx5QkFBZ0M7QUFFekQsU0FBU0MsaUJBQWlCLFFBQVEsaURBQXVDO0FBQ3pFLFNBQVNDLG9CQUFvQixRQUFRLDJDQUFpQztBQUN0RSxTQUFTQyxFQUFFLFFBQVEsNEJBQWtCO0FBQ3JDLFNBQVNDLGFBQWEsUUFBUSx5QkFBZ0M7QUFDOUQsU0FBU0MsUUFBUSxRQUFRLGlCQUFpQjtBQUUxQyxPQUFPLE1BQU1DLE9BQU87SUFDbkJDLE1BQU07UUFBQztRQUFhO0tBQVE7SUFFNUJDLE9BQU87UUFDTkMsVUFBVVosR0FBRztRQUNiYSxLQUFLO0lBQ047SUFFQUMsbUJBQW1CO0lBRW5CQyxNQUFNO0lBRU5DLFFBQVE7UUFDUEMsWUFBWTtZQUNYQyxTQUFTO1lBQ1RDLE1BQU07WUFDTkMsSUFBSTtRQUNMO1FBRUFDLG9CQUFvQjtZQUNuQkgsU0FBUztZQUNUQyxNQUFNO1lBQ05DLElBQUk7UUFDTDtRQUVBRSxjQUFjO1lBQ2JKLFNBQVM7WUFDVEMsTUFBTTtZQUNOQyxJQUFJO1FBQ0w7SUFDRDtJQUVBRyxLQUFLO1FBQ0pDLE1BQU07UUFDTkMsVUFBVTtRQUFPQyxVQUFVO1FBQzNCQyxLQUFLO0lBQ047QUFDRCxFQUFXO0FBRVgsT0FBTyxNQUFNQyxXQUFXO0lBQ3ZCSixNQUFNO0lBQ05LLFlBQVk7UUFDWEMsUUFBUTtZQUFFTixNQUFNO1lBQVVPLFFBQVE7UUFBYTtRQUMvQ0MsUUFBUTtZQUFFUixNQUFNO1lBQVVTLE1BQU07Z0JBQUM7Z0JBQVU7YUFBTztRQUFDO1FBQ25EQyxhQUFhO1lBQUVWLE1BQU07UUFBVTtJQUNoQztJQUNBVyxVQUFVO1FBQUM7S0FBUztBQUNyQixFQUFXO0FBR1gsZUFBZSxxQkFBY2hDOzs7OztJQUM1QixZQUNDLEFBQ1FpQyxvQkFBMEMsRUFFbEQsQUFBUUMsaUJBQW9DLEVBQzVDLEFBQVFDLGFBQTRCLEVBQ3BDLEFBQVFDLG9CQUEwQyxDQUNqRDtRQUNELEtBQUssQ0FBQzlCLE1BQU1tQixVQUFVLE9BQU9ZLElBQUlDO1lBQ2hDLE1BQU1DLFdBQVdEO1lBRWpCLG9DQUFvQztZQUNwQyxJQUFJQSxHQUFHckIsRUFBRSxLQUFLb0IsR0FBR1YsTUFBTSxFQUFFO2dCQUN4QixNQUFNLElBQUl0QixTQUFTQyxLQUFLTyxNQUFNLENBQUNLLGtCQUFrQjtZQUNsRDtZQUVBLGVBQWU7WUFDZixNQUFNc0IsV0FBVyxNQUFNLElBQUksQ0FBQ0wsYUFBYSxDQUFDTSxPQUFPLENBQUNKLEdBQUdWLE1BQU0sRUFBRWUsS0FBSyxDQUFDQyxDQUFBQTtnQkFDbEUsSUFBSUEsSUFBSTFCLEVBQUUsS0FBSyx3Q0FBd0MsTUFBTSxJQUFJWixTQUFTQyxLQUFLTyxNQUFNLENBQUNDLFVBQVU7Z0JBQ2hHLE1BQU02QjtZQUNQO1lBRUEsc0JBQXNCO1lBQ3RCLE1BQU1DLFFBQVEsTUFBTSxJQUFJLENBQUNYLG9CQUFvQixDQUFDWSxTQUFTLENBQUM7Z0JBQ3ZEQyxZQUFZUCxTQUFTdEIsRUFBRTtnQkFDdkI4QixZQUFZUCxTQUFTdkIsRUFBRTtZQUN4QjtZQUVBLElBQUkyQixTQUFTLE1BQU07Z0JBQ2xCLE1BQU0sSUFBSXZDLFNBQVNDLEtBQUtPLE1BQU0sQ0FBQ00sWUFBWTtZQUM1QztZQUVBLE1BQU0sSUFBSSxDQUFDYyxvQkFBb0IsQ0FBQ2UsTUFBTSxDQUFDO2dCQUN0Qy9CLElBQUkyQixNQUFNM0IsRUFBRTtZQUNiLEdBQUc7Z0JBQ0ZZLFFBQVFRLEdBQUdSLE1BQU0sSUFBSSxPQUFRUSxHQUFHUixNQUFNLEtBQUssU0FBUyxPQUFPUSxHQUFHUixNQUFNLEdBQUlvQjtnQkFDeEVsQixhQUFhTSxHQUFHTixXQUFXLElBQUksT0FBT00sR0FBR04sV0FBVyxHQUFHa0I7WUFDeEQ7WUFFQSxPQUFPLE1BQU0sSUFBSSxDQUFDZixpQkFBaUIsQ0FBQ2dCLElBQUksQ0FBQ1gsU0FBU3RCLEVBQUUsRUFBRXFCO1FBQ3ZELFNBdENRTCx1QkFBQUEsMkJBRUFDLG9CQUFBQSx3QkFDQUMsZ0JBQUFBLG9CQUNBQyx1QkFBQUE7SUFtQ1Q7QUFDRDs7OzJCQXpDYUgifQ==