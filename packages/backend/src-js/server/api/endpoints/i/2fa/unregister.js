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
 */ import bcrypt from "bcryptjs";
import { Inject, Injectable } from "@nestjs/common";
import { Endpoint } from "../../../endpoint-base.js";
import { UserEntityService } from "../../../../../core/entities/UserEntityService.js";
import { GlobalEventService } from "../../../../../core/GlobalEventService.js";
import { DI } from "../../../../../di-symbols.js";
import { ApiError } from "../../../error.js";
import { UserAuthService } from "../../../../../core/UserAuthService.js";
export const meta = {
    requireCredential: true,
    secure: true,
    errors: {
        incorrectPassword: {
            message: 'Incorrect password.',
            code: 'INCORRECT_PASSWORD',
            id: '7add0395-9901-4098-82f9-4f67af65f775'
        }
    }
};
export const paramDef = {
    type: 'object',
    properties: {
        password: {
            type: 'string'
        },
        token: {
            type: 'string',
            nullable: true
        }
    },
    required: [
        'password'
    ]
};
export default class _class extends Endpoint {
    userProfilesRepository;
    userEntityService;
    userAuthService;
    globalEventService;
    constructor(userProfilesRepository, userEntityService, userAuthService, globalEventService){
        super(meta, paramDef, async (ps, me)=>{
            const token = ps.token;
            const profile = await this.userProfilesRepository.findOneByOrFail({
                userId: me.id
            });
            if (profile.twoFactorEnabled) {
                if (token == null) {
                    throw new Error('authentication failed');
                }
                try {
                    await this.userAuthService.twoFactorAuthenticate(profile, token);
                } catch (_) {
                    throw new Error('authentication failed');
                }
            }
            const passwordMatched = await bcrypt.compare(ps.password, profile.password ?? '');
            if (!passwordMatched) {
                throw new ApiError(meta.errors.incorrectPassword);
            }
            await this.userProfilesRepository.update(me.id, {
                twoFactorSecret: null,
                twoFactorBackupSecret: null,
                twoFactorEnabled: false,
                usePasswordLessLogin: false
            });
            // Publish meUpdated event
            this.globalEventService.publishMainStream(me.id, 'meUpdated', await this.userEntityService.pack(me.id, me, {
                schema: 'MeDetailed',
                includeSecrets: true
            }));
        }), this.userProfilesRepository = userProfilesRepository, this.userEntityService = userEntityService, this.userAuthService = userAuthService, this.globalEventService = globalEventService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.userProfilesRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof UserProfilesRepository === "undefined" ? Object : UserProfilesRepository,
        typeof UserEntityService === "undefined" ? Object : UserEntityService,
        typeof UserAuthService === "undefined" ? Object : UserAuthService,
        typeof GlobalEventService === "undefined" ? Object : GlobalEventService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9pLzJmYS91bnJlZ2lzdGVyLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgYmNyeXB0IGZyb20gJ2JjcnlwdGpzJztcbmltcG9ydCB7IEluamVjdCwgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB7IEVuZHBvaW50IH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL2VuZHBvaW50LWJhc2UuanMnO1xuaW1wb3J0IHsgVXNlckVudGl0eVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvZW50aXRpZXMvVXNlckVudGl0eVNlcnZpY2UuanMnO1xuaW1wb3J0IHR5cGUgeyBVc2VyUHJvZmlsZXNSZXBvc2l0b3J5IH0gZnJvbSAnQC9tb2RlbHMvXy5qcyc7XG5pbXBvcnQgeyBHbG9iYWxFdmVudFNlcnZpY2UgfSBmcm9tICdAL2NvcmUvR2xvYmFsRXZlbnRTZXJ2aWNlLmpzJztcbmltcG9ydCB7IERJIH0gZnJvbSAnQC9kaS1zeW1ib2xzLmpzJztcbmltcG9ydCB7IEFwaUVycm9yIH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL2Vycm9yLmpzJztcbmltcG9ydCB7IFVzZXJBdXRoU2VydmljZSB9IGZyb20gJ0AvY29yZS9Vc2VyQXV0aFNlcnZpY2UuanMnO1xuXG5leHBvcnQgY29uc3QgbWV0YSA9IHtcblx0cmVxdWlyZUNyZWRlbnRpYWw6IHRydWUsXG5cblx0c2VjdXJlOiB0cnVlLFxuXG5cdGVycm9yczoge1xuXHRcdGluY29ycmVjdFBhc3N3b3JkOiB7XG5cdFx0XHRtZXNzYWdlOiAnSW5jb3JyZWN0IHBhc3N3b3JkLicsXG5cdFx0XHRjb2RlOiAnSU5DT1JSRUNUX1BBU1NXT1JEJyxcblx0XHRcdGlkOiAnN2FkZDAzOTUtOTkwMS00MDk4LTgyZjktNGY2N2FmNjVmNzc1Jyxcblx0XHR9LFxuXHR9LFxufSBhcyBjb25zdDtcblxuZXhwb3J0IGNvbnN0IHBhcmFtRGVmID0ge1xuXHR0eXBlOiAnb2JqZWN0Jyxcblx0cHJvcGVydGllczoge1xuXHRcdHBhc3N3b3JkOiB7IHR5cGU6ICdzdHJpbmcnIH0sXG5cdFx0dG9rZW46IHsgdHlwZTogJ3N0cmluZycsIG51bGxhYmxlOiB0cnVlIH0sXG5cdH0sXG5cdHJlcXVpcmVkOiBbJ3Bhc3N3b3JkJ10sXG59IGFzIGNvbnN0O1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgZGVmYXVsdCBjbGFzcyBleHRlbmRzIEVuZHBvaW50PHR5cGVvZiBtZXRhLCB0eXBlb2YgcGFyYW1EZWY+IHsgLy8gZXNsaW50LWRpc2FibGUtbGluZSBpbXBvcnQvbm8tZGVmYXVsdC1leHBvcnRcblx0Y29uc3RydWN0b3IoXG5cdFx0QEluamVjdChESS51c2VyUHJvZmlsZXNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgdXNlclByb2ZpbGVzUmVwb3NpdG9yeTogVXNlclByb2ZpbGVzUmVwb3NpdG9yeSxcblxuXHRcdHByaXZhdGUgdXNlckVudGl0eVNlcnZpY2U6IFVzZXJFbnRpdHlTZXJ2aWNlLFxuXHRcdHByaXZhdGUgdXNlckF1dGhTZXJ2aWNlOiBVc2VyQXV0aFNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBnbG9iYWxFdmVudFNlcnZpY2U6IEdsb2JhbEV2ZW50U2VydmljZSxcblx0KSB7XG5cdFx0c3VwZXIobWV0YSwgcGFyYW1EZWYsIGFzeW5jIChwcywgbWUpID0+IHtcblx0XHRcdGNvbnN0IHRva2VuID0gcHMudG9rZW47XG5cdFx0XHRjb25zdCBwcm9maWxlID0gYXdhaXQgdGhpcy51c2VyUHJvZmlsZXNSZXBvc2l0b3J5LmZpbmRPbmVCeU9yRmFpbCh7IHVzZXJJZDogbWUuaWQgfSk7XG5cblx0XHRcdGlmIChwcm9maWxlLnR3b0ZhY3RvckVuYWJsZWQpIHtcblx0XHRcdFx0aWYgKHRva2VuID09IG51bGwpIHtcblx0XHRcdFx0XHR0aHJvdyBuZXcgRXJyb3IoJ2F1dGhlbnRpY2F0aW9uIGZhaWxlZCcpO1xuXHRcdFx0XHR9XG5cblx0XHRcdFx0dHJ5IHtcblx0XHRcdFx0XHRhd2FpdCB0aGlzLnVzZXJBdXRoU2VydmljZS50d29GYWN0b3JBdXRoZW50aWNhdGUocHJvZmlsZSwgdG9rZW4pO1xuXHRcdFx0XHR9IGNhdGNoIChfKSB7XG5cdFx0XHRcdFx0dGhyb3cgbmV3IEVycm9yKCdhdXRoZW50aWNhdGlvbiBmYWlsZWQnKTtcblx0XHRcdFx0fVxuXHRcdFx0fVxuXG5cdFx0XHRjb25zdCBwYXNzd29yZE1hdGNoZWQgPSBhd2FpdCBiY3J5cHQuY29tcGFyZShwcy5wYXNzd29yZCwgcHJvZmlsZS5wYXNzd29yZCA/PyAnJyk7XG5cdFx0XHRpZiAoIXBhc3N3b3JkTWF0Y2hlZCkge1xuXHRcdFx0XHR0aHJvdyBuZXcgQXBpRXJyb3IobWV0YS5lcnJvcnMuaW5jb3JyZWN0UGFzc3dvcmQpO1xuXHRcdFx0fVxuXG5cdFx0XHRhd2FpdCB0aGlzLnVzZXJQcm9maWxlc1JlcG9zaXRvcnkudXBkYXRlKG1lLmlkLCB7XG5cdFx0XHRcdHR3b0ZhY3RvclNlY3JldDogbnVsbCxcblx0XHRcdFx0dHdvRmFjdG9yQmFja3VwU2VjcmV0OiBudWxsLFxuXHRcdFx0XHR0d29GYWN0b3JFbmFibGVkOiBmYWxzZSxcblx0XHRcdFx0dXNlUGFzc3dvcmRMZXNzTG9naW46IGZhbHNlLFxuXHRcdFx0fSk7XG5cblx0XHRcdC8vIFB1Ymxpc2ggbWVVcGRhdGVkIGV2ZW50XG5cdFx0XHR0aGlzLmdsb2JhbEV2ZW50U2VydmljZS5wdWJsaXNoTWFpblN0cmVhbShtZS5pZCwgJ21lVXBkYXRlZCcsIGF3YWl0IHRoaXMudXNlckVudGl0eVNlcnZpY2UucGFjayhtZS5pZCwgbWUsIHtcblx0XHRcdFx0c2NoZW1hOiAnTWVEZXRhaWxlZCcsXG5cdFx0XHRcdGluY2x1ZGVTZWNyZXRzOiB0cnVlLFxuXHRcdFx0fSkpO1xuXHRcdH0pO1xuXHR9XG59XG4iXSwibmFtZXMiOlsiYmNyeXB0IiwiSW5qZWN0IiwiSW5qZWN0YWJsZSIsIkVuZHBvaW50IiwiVXNlckVudGl0eVNlcnZpY2UiLCJHbG9iYWxFdmVudFNlcnZpY2UiLCJESSIsIkFwaUVycm9yIiwiVXNlckF1dGhTZXJ2aWNlIiwibWV0YSIsInJlcXVpcmVDcmVkZW50aWFsIiwic2VjdXJlIiwiZXJyb3JzIiwiaW5jb3JyZWN0UGFzc3dvcmQiLCJtZXNzYWdlIiwiY29kZSIsImlkIiwicGFyYW1EZWYiLCJ0eXBlIiwicHJvcGVydGllcyIsInBhc3N3b3JkIiwidG9rZW4iLCJudWxsYWJsZSIsInJlcXVpcmVkIiwidXNlclByb2ZpbGVzUmVwb3NpdG9yeSIsInVzZXJFbnRpdHlTZXJ2aWNlIiwidXNlckF1dGhTZXJ2aWNlIiwiZ2xvYmFsRXZlbnRTZXJ2aWNlIiwicHMiLCJtZSIsInByb2ZpbGUiLCJmaW5kT25lQnlPckZhaWwiLCJ1c2VySWQiLCJ0d29GYWN0b3JFbmFibGVkIiwiRXJyb3IiLCJ0d29GYWN0b3JBdXRoZW50aWNhdGUiLCJfIiwicGFzc3dvcmRNYXRjaGVkIiwiY29tcGFyZSIsInVwZGF0ZSIsInR3b0ZhY3RvclNlY3JldCIsInR3b0ZhY3RvckJhY2t1cFNlY3JldCIsInVzZVBhc3N3b3JkTGVzc0xvZ2luIiwicHVibGlzaE1haW5TdHJlYW0iLCJwYWNrIiwic2NoZW1hIiwiaW5jbHVkZVNlY3JldHMiXSwibWFwcGluZ3MiOiI7Ozs7Ozs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsT0FBT0EsWUFBWSxXQUFXO0FBQzlCLFNBQVNDLE1BQU0sRUFBRUMsVUFBVSxRQUFRLGlCQUFpQjtBQUNwRCxTQUFTQyxRQUFRLFFBQVEsNEJBQWdDO0FBQ3pELFNBQVNDLGlCQUFpQixRQUFRLG9EQUF1QztBQUV6RSxTQUFTQyxrQkFBa0IsUUFBUSw0Q0FBK0I7QUFDbEUsU0FBU0MsRUFBRSxRQUFRLCtCQUFrQjtBQUNyQyxTQUFTQyxRQUFRLFFBQVEsb0JBQXdCO0FBQ2pELFNBQVNDLGVBQWUsUUFBUSx5Q0FBNEI7QUFFNUQsT0FBTyxNQUFNQyxPQUFPO0lBQ25CQyxtQkFBbUI7SUFFbkJDLFFBQVE7SUFFUkMsUUFBUTtRQUNQQyxtQkFBbUI7WUFDbEJDLFNBQVM7WUFDVEMsTUFBTTtZQUNOQyxJQUFJO1FBQ0w7SUFDRDtBQUNELEVBQVc7QUFFWCxPQUFPLE1BQU1DLFdBQVc7SUFDdkJDLE1BQU07SUFDTkMsWUFBWTtRQUNYQyxVQUFVO1lBQUVGLE1BQU07UUFBUztRQUMzQkcsT0FBTztZQUFFSCxNQUFNO1lBQVVJLFVBQVU7UUFBSztJQUN6QztJQUNBQyxVQUFVO1FBQUM7S0FBVztBQUN2QixFQUFXO0FBR1gsZUFBZSxxQkFBY3BCOzs7OztJQUM1QixZQUNDLEFBQ1FxQixzQkFBOEMsRUFFdEQsQUFBUUMsaUJBQW9DLEVBQzVDLEFBQVFDLGVBQWdDLEVBQ3hDLEFBQVFDLGtCQUFzQyxDQUM3QztRQUNELEtBQUssQ0FBQ2xCLE1BQU1RLFVBQVUsT0FBT1csSUFBSUM7WUFDaEMsTUFBTVIsUUFBUU8sR0FBR1AsS0FBSztZQUN0QixNQUFNUyxVQUFVLE1BQU0sSUFBSSxDQUFDTixzQkFBc0IsQ0FBQ08sZUFBZSxDQUFDO2dCQUFFQyxRQUFRSCxHQUFHYixFQUFFO1lBQUM7WUFFbEYsSUFBSWMsUUFBUUcsZ0JBQWdCLEVBQUU7Z0JBQzdCLElBQUlaLFNBQVMsTUFBTTtvQkFDbEIsTUFBTSxJQUFJYSxNQUFNO2dCQUNqQjtnQkFFQSxJQUFJO29CQUNILE1BQU0sSUFBSSxDQUFDUixlQUFlLENBQUNTLHFCQUFxQixDQUFDTCxTQUFTVDtnQkFDM0QsRUFBRSxPQUFPZSxHQUFHO29CQUNYLE1BQU0sSUFBSUYsTUFBTTtnQkFDakI7WUFDRDtZQUVBLE1BQU1HLGtCQUFrQixNQUFNckMsT0FBT3NDLE9BQU8sQ0FBQ1YsR0FBR1IsUUFBUSxFQUFFVSxRQUFRVixRQUFRLElBQUk7WUFDOUUsSUFBSSxDQUFDaUIsaUJBQWlCO2dCQUNyQixNQUFNLElBQUk5QixTQUFTRSxLQUFLRyxNQUFNLENBQUNDLGlCQUFpQjtZQUNqRDtZQUVBLE1BQU0sSUFBSSxDQUFDVyxzQkFBc0IsQ0FBQ2UsTUFBTSxDQUFDVixHQUFHYixFQUFFLEVBQUU7Z0JBQy9Dd0IsaUJBQWlCO2dCQUNqQkMsdUJBQXVCO2dCQUN2QlIsa0JBQWtCO2dCQUNsQlMsc0JBQXNCO1lBQ3ZCO1lBRUEsMEJBQTBCO1lBQzFCLElBQUksQ0FBQ2Ysa0JBQWtCLENBQUNnQixpQkFBaUIsQ0FBQ2QsR0FBR2IsRUFBRSxFQUFFLGFBQWEsTUFBTSxJQUFJLENBQUNTLGlCQUFpQixDQUFDbUIsSUFBSSxDQUFDZixHQUFHYixFQUFFLEVBQUVhLElBQUk7Z0JBQzFHZ0IsUUFBUTtnQkFDUkMsZ0JBQWdCO1lBQ2pCO1FBQ0QsU0F2Q1F0Qix5QkFBQUEsNkJBRUFDLG9CQUFBQSx3QkFDQUMsa0JBQUFBLHNCQUNBQyxxQkFBQUE7SUFvQ1Q7QUFDRDs7OzJCQTFDYUgifQ==