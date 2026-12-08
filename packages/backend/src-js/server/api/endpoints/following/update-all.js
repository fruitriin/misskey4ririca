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
import { DI } from "../../../../di-symbols.js";
export const meta = {
    tags: [
        'following',
        'users'
    ],
    limit: {
        duration: ms('1hour'),
        max: 10
    },
    requireCredential: true,
    kind: 'write:following'
};
export const paramDef = {
    type: 'object',
    properties: {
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
    }
};
export default class _class extends Endpoint {
    followingsRepository;
    constructor(followingsRepository){
        super(meta, paramDef, async (ps, me)=>{
            await this.followingsRepository.update({
                followerId: me.id
            }, {
                notify: ps.notify != null ? ps.notify === 'none' ? null : ps.notify : undefined,
                withReplies: ps.withReplies != null ? ps.withReplies : undefined
            });
            return;
        }), this.followingsRepository = followingsRepository;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.followingsRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof FollowingsRepository === "undefined" ? Object : FollowingsRepository
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9mb2xsb3dpbmcvdXBkYXRlLWFsbC50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IG1zIGZyb20gJ21zJztcbmltcG9ydCB7IEluamVjdCwgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB7IEVuZHBvaW50IH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL2VuZHBvaW50LWJhc2UuanMnO1xuaW1wb3J0IHR5cGUgeyBGb2xsb3dpbmdzUmVwb3NpdG9yeSB9IGZyb20gJ0AvbW9kZWxzL18uanMnO1xuaW1wb3J0IHsgVXNlckVudGl0eVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvZW50aXRpZXMvVXNlckVudGl0eVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgVXNlckZvbGxvd2luZ1NlcnZpY2UgfSBmcm9tICdAL2NvcmUvVXNlckZvbGxvd2luZ1NlcnZpY2UuanMnO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuaW1wb3J0IHsgR2V0dGVyU2VydmljZSB9IGZyb20gJ0Avc2VydmVyL2FwaS9HZXR0ZXJTZXJ2aWNlLmpzJztcbmltcG9ydCB7IEFwaUVycm9yIH0gZnJvbSAnLi4vLi4vZXJyb3IuanMnO1xuXG5leHBvcnQgY29uc3QgbWV0YSA9IHtcblx0dGFnczogWydmb2xsb3dpbmcnLCAndXNlcnMnXSxcblxuXHRsaW1pdDoge1xuXHRcdGR1cmF0aW9uOiBtcygnMWhvdXInKSxcblx0XHRtYXg6IDEwLFxuXHR9LFxuXG5cdHJlcXVpcmVDcmVkZW50aWFsOiB0cnVlLFxuXG5cdGtpbmQ6ICd3cml0ZTpmb2xsb3dpbmcnLFxufSBhcyBjb25zdDtcblxuZXhwb3J0IGNvbnN0IHBhcmFtRGVmID0ge1xuXHR0eXBlOiAnb2JqZWN0Jyxcblx0cHJvcGVydGllczoge1xuXHRcdG5vdGlmeTogeyB0eXBlOiAnc3RyaW5nJywgZW51bTogWydub3JtYWwnLCAnbm9uZSddIH0sXG5cdFx0d2l0aFJlcGxpZXM6IHsgdHlwZTogJ2Jvb2xlYW4nIH0sXG5cdH0sXG59IGFzIGNvbnN0O1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgZGVmYXVsdCBjbGFzcyBleHRlbmRzIEVuZHBvaW50PHR5cGVvZiBtZXRhLCB0eXBlb2YgcGFyYW1EZWY+IHsgLy8gZXNsaW50LWRpc2FibGUtbGluZSBpbXBvcnQvbm8tZGVmYXVsdC1leHBvcnRcblx0Y29uc3RydWN0b3IoXG5cdFx0QEluamVjdChESS5mb2xsb3dpbmdzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIGZvbGxvd2luZ3NSZXBvc2l0b3J5OiBGb2xsb3dpbmdzUmVwb3NpdG9yeSxcblx0KSB7XG5cdFx0c3VwZXIobWV0YSwgcGFyYW1EZWYsIGFzeW5jIChwcywgbWUpID0+IHtcblx0XHRcdGF3YWl0IHRoaXMuZm9sbG93aW5nc1JlcG9zaXRvcnkudXBkYXRlKHtcblx0XHRcdFx0Zm9sbG93ZXJJZDogbWUuaWQsXG5cdFx0XHR9LCB7XG5cdFx0XHRcdG5vdGlmeTogcHMubm90aWZ5ICE9IG51bGwgPyAocHMubm90aWZ5ID09PSAnbm9uZScgPyBudWxsIDogcHMubm90aWZ5KSA6IHVuZGVmaW5lZCxcblx0XHRcdFx0d2l0aFJlcGxpZXM6IHBzLndpdGhSZXBsaWVzICE9IG51bGwgPyBwcy53aXRoUmVwbGllcyA6IHVuZGVmaW5lZCxcblx0XHRcdH0pO1xuXG5cdFx0XHRyZXR1cm47XG5cdFx0fSk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJtcyIsIkluamVjdCIsIkluamVjdGFibGUiLCJFbmRwb2ludCIsIkRJIiwibWV0YSIsInRhZ3MiLCJsaW1pdCIsImR1cmF0aW9uIiwibWF4IiwicmVxdWlyZUNyZWRlbnRpYWwiLCJraW5kIiwicGFyYW1EZWYiLCJ0eXBlIiwicHJvcGVydGllcyIsIm5vdGlmeSIsImVudW0iLCJ3aXRoUmVwbGllcyIsImZvbGxvd2luZ3NSZXBvc2l0b3J5IiwicHMiLCJtZSIsInVwZGF0ZSIsImZvbGxvd2VySWQiLCJpZCIsInVuZGVmaW5lZCJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxPQUFPQSxRQUFRLEtBQUs7QUFDcEIsU0FBU0MsTUFBTSxFQUFFQyxVQUFVLFFBQVEsaUJBQWlCO0FBQ3BELFNBQVNDLFFBQVEsUUFBUSx5QkFBZ0M7QUFJekQsU0FBU0MsRUFBRSxRQUFRLDRCQUFrQjtBQUlyQyxPQUFPLE1BQU1DLE9BQU87SUFDbkJDLE1BQU07UUFBQztRQUFhO0tBQVE7SUFFNUJDLE9BQU87UUFDTkMsVUFBVVIsR0FBRztRQUNiUyxLQUFLO0lBQ047SUFFQUMsbUJBQW1CO0lBRW5CQyxNQUFNO0FBQ1AsRUFBVztBQUVYLE9BQU8sTUFBTUMsV0FBVztJQUN2QkMsTUFBTTtJQUNOQyxZQUFZO1FBQ1hDLFFBQVE7WUFBRUYsTUFBTTtZQUFVRyxNQUFNO2dCQUFDO2dCQUFVO2FBQU87UUFBQztRQUNuREMsYUFBYTtZQUFFSixNQUFNO1FBQVU7SUFDaEM7QUFDRCxFQUFXO0FBR1gsZUFBZSxxQkFBY1Y7O0lBQzVCLFlBQ0MsQUFDUWUsb0JBQTBDLENBQ2pEO1FBQ0QsS0FBSyxDQUFDYixNQUFNTyxVQUFVLE9BQU9PLElBQUlDO1lBQ2hDLE1BQU0sSUFBSSxDQUFDRixvQkFBb0IsQ0FBQ0csTUFBTSxDQUFDO2dCQUN0Q0MsWUFBWUYsR0FBR0csRUFBRTtZQUNsQixHQUFHO2dCQUNGUixRQUFRSSxHQUFHSixNQUFNLElBQUksT0FBUUksR0FBR0osTUFBTSxLQUFLLFNBQVMsT0FBT0ksR0FBR0osTUFBTSxHQUFJUztnQkFDeEVQLGFBQWFFLEdBQUdGLFdBQVcsSUFBSSxPQUFPRSxHQUFHRixXQUFXLEdBQUdPO1lBQ3hEO1lBRUE7UUFDRCxTQVhRTix1QkFBQUE7SUFZVDtBQUNEOzs7MkJBZGFBIn0=