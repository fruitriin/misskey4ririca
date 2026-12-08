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
import { IsNull } from "typeorm";
import { Inject, Injectable } from "@nestjs/common";
import { Endpoint } from "../endpoint-base.js";
import { IdService } from "../../../core/IdService.js";
import { DI } from "../../../di-symbols.js";
import { EmailService } from "../../../core/EmailService.js";
import { L_CHARS, secureRndstr } from "../../../misc/secure-rndstr.js";
export const meta = {
    tags: [
        'reset password'
    ],
    requireCredential: false,
    description: 'Request a users password to be reset.',
    limit: {
        duration: ms('1hour'),
        max: 3
    },
    errors: {}
};
export const paramDef = {
    type: 'object',
    properties: {
        username: {
            type: 'string'
        },
        email: {
            type: 'string'
        }
    },
    required: [
        'username',
        'email'
    ]
};
export default class _class extends Endpoint {
    config;
    usersRepository;
    userProfilesRepository;
    passwordResetRequestsRepository;
    idService;
    emailService;
    constructor(config, usersRepository, userProfilesRepository, passwordResetRequestsRepository, idService, emailService){
        super(meta, paramDef, async (ps, me)=>{
            const user = await this.usersRepository.findOneBy({
                usernameLower: ps.username.toLowerCase(),
                host: IsNull()
            });
            // 合致するユーザーが登録されていなかったら無視
            if (user == null) {
                return;
            }
            const profile = await this.userProfilesRepository.findOneByOrFail({
                userId: user.id
            });
            // 合致するメアドが登録されていなかったら無視
            if (profile.email !== ps.email) {
                return;
            }
            // メアドが認証されていなかったら無視
            if (!profile.emailVerified) {
                return;
            }
            const token = secureRndstr(64, {
                chars: L_CHARS
            });
            await this.passwordResetRequestsRepository.insert({
                id: this.idService.gen(),
                userId: profile.userId,
                token
            });
            const link = `${this.config.url}/reset-password/${token}`;
            this.emailService.sendEmail(ps.email, 'Password reset requested', `To reset password, please click this link:<br><a href="${link}">${link}</a>`, `To reset password, please click this link: ${link}`);
        }), this.config = config, this.usersRepository = usersRepository, this.userProfilesRepository = userProfilesRepository, this.passwordResetRequestsRepository = passwordResetRequestsRepository, this.idService = idService, this.emailService = emailService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.config)),
    _ts_param(1, Inject(DI.usersRepository)),
    _ts_param(2, Inject(DI.userProfilesRepository)),
    _ts_param(3, Inject(DI.passwordResetRequestsRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof Config === "undefined" ? Object : Config,
        typeof UsersRepository === "undefined" ? Object : UsersRepository,
        typeof UserProfilesRepository === "undefined" ? Object : UserProfilesRepository,
        typeof PasswordResetRequestsRepository === "undefined" ? Object : PasswordResetRequestsRepository,
        typeof IdService === "undefined" ? Object : IdService,
        typeof EmailService === "undefined" ? Object : EmailService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9yZXF1ZXN0LXJlc2V0LXBhc3N3b3JkLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgbXMgZnJvbSAnbXMnO1xuaW1wb3J0IHsgSXNOdWxsIH0gZnJvbSAndHlwZW9ybSc7XG5pbXBvcnQgeyBJbmplY3QsIEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgdHlwZSB7IFBhc3N3b3JkUmVzZXRSZXF1ZXN0c1JlcG9zaXRvcnksIFVzZXJQcm9maWxlc1JlcG9zaXRvcnksIFVzZXJzUmVwb3NpdG9yeSB9IGZyb20gJ0AvbW9kZWxzL18uanMnO1xuaW1wb3J0IHsgRW5kcG9pbnQgfSBmcm9tICdAL3NlcnZlci9hcGkvZW5kcG9pbnQtYmFzZS5qcyc7XG5pbXBvcnQgeyBJZFNlcnZpY2UgfSBmcm9tICdAL2NvcmUvSWRTZXJ2aWNlLmpzJztcbmltcG9ydCB0eXBlIHsgQ29uZmlnIH0gZnJvbSAnQC9jb25maWcuanMnO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuaW1wb3J0IHsgRW1haWxTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL0VtYWlsU2VydmljZS5qcyc7XG5pbXBvcnQgeyBMX0NIQVJTLCBzZWN1cmVSbmRzdHIgfSBmcm9tICdAL21pc2Mvc2VjdXJlLXJuZHN0ci5qcyc7XG5cbmV4cG9ydCBjb25zdCBtZXRhID0ge1xuXHR0YWdzOiBbJ3Jlc2V0IHBhc3N3b3JkJ10sXG5cblx0cmVxdWlyZUNyZWRlbnRpYWw6IGZhbHNlLFxuXG5cdGRlc2NyaXB0aW9uOiAnUmVxdWVzdCBhIHVzZXJzIHBhc3N3b3JkIHRvIGJlIHJlc2V0LicsXG5cblx0bGltaXQ6IHtcblx0XHRkdXJhdGlvbjogbXMoJzFob3VyJyksXG5cdFx0bWF4OiAzLFxuXHR9LFxuXG5cdGVycm9yczoge1xuXG5cdH0sXG59IGFzIGNvbnN0O1xuXG5leHBvcnQgY29uc3QgcGFyYW1EZWYgPSB7XG5cdHR5cGU6ICdvYmplY3QnLFxuXHRwcm9wZXJ0aWVzOiB7XG5cdFx0dXNlcm5hbWU6IHsgdHlwZTogJ3N0cmluZycgfSxcblx0XHRlbWFpbDogeyB0eXBlOiAnc3RyaW5nJyB9LFxuXHR9LFxuXHRyZXF1aXJlZDogWyd1c2VybmFtZScsICdlbWFpbCddLFxufSBhcyBjb25zdDtcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGRlZmF1bHQgY2xhc3MgZXh0ZW5kcyBFbmRwb2ludDx0eXBlb2YgbWV0YSwgdHlwZW9mIHBhcmFtRGVmPiB7IC8vIGVzbGludC1kaXNhYmxlLWxpbmUgaW1wb3J0L25vLWRlZmF1bHQtZXhwb3J0XG5cdGNvbnN0cnVjdG9yKFxuXHRcdEBJbmplY3QoREkuY29uZmlnKVxuXHRcdHByaXZhdGUgY29uZmlnOiBDb25maWcsXG5cblx0XHRASW5qZWN0KERJLnVzZXJzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIHVzZXJzUmVwb3NpdG9yeTogVXNlcnNSZXBvc2l0b3J5LFxuXG5cdFx0QEluamVjdChESS51c2VyUHJvZmlsZXNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgdXNlclByb2ZpbGVzUmVwb3NpdG9yeTogVXNlclByb2ZpbGVzUmVwb3NpdG9yeSxcblxuXHRcdEBJbmplY3QoREkucGFzc3dvcmRSZXNldFJlcXVlc3RzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIHBhc3N3b3JkUmVzZXRSZXF1ZXN0c1JlcG9zaXRvcnk6IFBhc3N3b3JkUmVzZXRSZXF1ZXN0c1JlcG9zaXRvcnksXG5cblx0XHRwcml2YXRlIGlkU2VydmljZTogSWRTZXJ2aWNlLFxuXHRcdHByaXZhdGUgZW1haWxTZXJ2aWNlOiBFbWFpbFNlcnZpY2UsXG5cdCkge1xuXHRcdHN1cGVyKG1ldGEsIHBhcmFtRGVmLCBhc3luYyAocHMsIG1lKSA9PiB7XG5cdFx0XHRjb25zdCB1c2VyID0gYXdhaXQgdGhpcy51c2Vyc1JlcG9zaXRvcnkuZmluZE9uZUJ5KHtcblx0XHRcdFx0dXNlcm5hbWVMb3dlcjogcHMudXNlcm5hbWUudG9Mb3dlckNhc2UoKSxcblx0XHRcdFx0aG9zdDogSXNOdWxsKCksXG5cdFx0XHR9KTtcblxuXHRcdFx0Ly8g5ZCI6Ie044GZ44KL44Om44O844K244O844GM55m76Yyy44GV44KM44Gm44GE44Gq44GL44Gj44Gf44KJ54Sh6KaWXG5cdFx0XHRpZiAodXNlciA9PSBudWxsKSB7XG5cdFx0XHRcdHJldHVybjtcblx0XHRcdH1cblxuXHRcdFx0Y29uc3QgcHJvZmlsZSA9IGF3YWl0IHRoaXMudXNlclByb2ZpbGVzUmVwb3NpdG9yeS5maW5kT25lQnlPckZhaWwoeyB1c2VySWQ6IHVzZXIuaWQgfSk7XG5cblx0XHRcdC8vIOWQiOiHtOOBmeOCi+ODoeOCouODieOBjOeZu+mMsuOBleOCjOOBpuOBhOOBquOBi+OBo+OBn+OCieeEoeimllxuXHRcdFx0aWYgKHByb2ZpbGUuZW1haWwgIT09IHBzLmVtYWlsKSB7XG5cdFx0XHRcdHJldHVybjtcblx0XHRcdH1cblxuXHRcdFx0Ly8g44Oh44Ki44OJ44GM6KqN6Ki844GV44KM44Gm44GE44Gq44GL44Gj44Gf44KJ54Sh6KaWXG5cdFx0XHRpZiAoIXByb2ZpbGUuZW1haWxWZXJpZmllZCkge1xuXHRcdFx0XHRyZXR1cm47XG5cdFx0XHR9XG5cblx0XHRcdGNvbnN0IHRva2VuID0gc2VjdXJlUm5kc3RyKDY0LCB7IGNoYXJzOiBMX0NIQVJTIH0pO1xuXG5cdFx0XHRhd2FpdCB0aGlzLnBhc3N3b3JkUmVzZXRSZXF1ZXN0c1JlcG9zaXRvcnkuaW5zZXJ0KHtcblx0XHRcdFx0aWQ6IHRoaXMuaWRTZXJ2aWNlLmdlbigpLFxuXHRcdFx0XHR1c2VySWQ6IHByb2ZpbGUudXNlcklkLFxuXHRcdFx0XHR0b2tlbixcblx0XHRcdH0pO1xuXG5cdFx0XHRjb25zdCBsaW5rID0gYCR7dGhpcy5jb25maWcudXJsfS9yZXNldC1wYXNzd29yZC8ke3Rva2VufWA7XG5cblx0XHRcdHRoaXMuZW1haWxTZXJ2aWNlLnNlbmRFbWFpbChwcy5lbWFpbCwgJ1Bhc3N3b3JkIHJlc2V0IHJlcXVlc3RlZCcsXG5cdFx0XHRcdGBUbyByZXNldCBwYXNzd29yZCwgcGxlYXNlIGNsaWNrIHRoaXMgbGluazo8YnI+PGEgaHJlZj1cIiR7bGlua31cIj4ke2xpbmt9PC9hPmAsXG5cdFx0XHRcdGBUbyByZXNldCBwYXNzd29yZCwgcGxlYXNlIGNsaWNrIHRoaXMgbGluazogJHtsaW5rfWApO1xuXHRcdH0pO1xuXHR9XG59XG4iXSwibmFtZXMiOlsibXMiLCJJc051bGwiLCJJbmplY3QiLCJJbmplY3RhYmxlIiwiRW5kcG9pbnQiLCJJZFNlcnZpY2UiLCJESSIsIkVtYWlsU2VydmljZSIsIkxfQ0hBUlMiLCJzZWN1cmVSbmRzdHIiLCJtZXRhIiwidGFncyIsInJlcXVpcmVDcmVkZW50aWFsIiwiZGVzY3JpcHRpb24iLCJsaW1pdCIsImR1cmF0aW9uIiwibWF4IiwiZXJyb3JzIiwicGFyYW1EZWYiLCJ0eXBlIiwicHJvcGVydGllcyIsInVzZXJuYW1lIiwiZW1haWwiLCJyZXF1aXJlZCIsImNvbmZpZyIsInVzZXJzUmVwb3NpdG9yeSIsInVzZXJQcm9maWxlc1JlcG9zaXRvcnkiLCJwYXNzd29yZFJlc2V0UmVxdWVzdHNSZXBvc2l0b3J5IiwiaWRTZXJ2aWNlIiwiZW1haWxTZXJ2aWNlIiwicHMiLCJtZSIsInVzZXIiLCJmaW5kT25lQnkiLCJ1c2VybmFtZUxvd2VyIiwidG9Mb3dlckNhc2UiLCJob3N0IiwicHJvZmlsZSIsImZpbmRPbmVCeU9yRmFpbCIsInVzZXJJZCIsImlkIiwiZW1haWxWZXJpZmllZCIsInRva2VuIiwiY2hhcnMiLCJpbnNlcnQiLCJnZW4iLCJsaW5rIiwidXJsIiwic2VuZEVtYWlsIl0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELE9BQU9BLFFBQVEsS0FBSztBQUNwQixTQUFTQyxNQUFNLFFBQVEsVUFBVTtBQUNqQyxTQUFTQyxNQUFNLEVBQUVDLFVBQVUsUUFBUSxpQkFBaUI7QUFFcEQsU0FBU0MsUUFBUSxRQUFRLHNCQUFnQztBQUN6RCxTQUFTQyxTQUFTLFFBQVEsNkJBQXNCO0FBRWhELFNBQVNDLEVBQUUsUUFBUSx5QkFBa0I7QUFDckMsU0FBU0MsWUFBWSxRQUFRLGdDQUF5QjtBQUN0RCxTQUFTQyxPQUFPLEVBQUVDLFlBQVksUUFBUSxpQ0FBMEI7QUFFaEUsT0FBTyxNQUFNQyxPQUFPO0lBQ25CQyxNQUFNO1FBQUM7S0FBaUI7SUFFeEJDLG1CQUFtQjtJQUVuQkMsYUFBYTtJQUViQyxPQUFPO1FBQ05DLFVBQVVmLEdBQUc7UUFDYmdCLEtBQUs7SUFDTjtJQUVBQyxRQUFRLENBRVI7QUFDRCxFQUFXO0FBRVgsT0FBTyxNQUFNQyxXQUFXO0lBQ3ZCQyxNQUFNO0lBQ05DLFlBQVk7UUFDWEMsVUFBVTtZQUFFRixNQUFNO1FBQVM7UUFDM0JHLE9BQU87WUFBRUgsTUFBTTtRQUFTO0lBQ3pCO0lBQ0FJLFVBQVU7UUFBQztRQUFZO0tBQVE7QUFDaEMsRUFBVztBQUdYLGVBQWUscUJBQWNuQjs7Ozs7OztJQUM1QixZQUNDLEFBQ1FvQixNQUFjLEVBRXRCLEFBQ1FDLGVBQWdDLEVBRXhDLEFBQ1FDLHNCQUE4QyxFQUV0RCxBQUNRQywrQkFBZ0UsRUFFeEUsQUFBUUMsU0FBb0IsRUFDNUIsQUFBUUMsWUFBMEIsQ0FDakM7UUFDRCxLQUFLLENBQUNuQixNQUFNUSxVQUFVLE9BQU9ZLElBQUlDO1lBQ2hDLE1BQU1DLE9BQU8sTUFBTSxJQUFJLENBQUNQLGVBQWUsQ0FBQ1EsU0FBUyxDQUFDO2dCQUNqREMsZUFBZUosR0FBR1QsUUFBUSxDQUFDYyxXQUFXO2dCQUN0Q0MsTUFBTW5DO1lBQ1A7WUFFQSx5QkFBeUI7WUFDekIsSUFBSStCLFFBQVEsTUFBTTtnQkFDakI7WUFDRDtZQUVBLE1BQU1LLFVBQVUsTUFBTSxJQUFJLENBQUNYLHNCQUFzQixDQUFDWSxlQUFlLENBQUM7Z0JBQUVDLFFBQVFQLEtBQUtRLEVBQUU7WUFBQztZQUVwRix3QkFBd0I7WUFDeEIsSUFBSUgsUUFBUWYsS0FBSyxLQUFLUSxHQUFHUixLQUFLLEVBQUU7Z0JBQy9CO1lBQ0Q7WUFFQSxvQkFBb0I7WUFDcEIsSUFBSSxDQUFDZSxRQUFRSSxhQUFhLEVBQUU7Z0JBQzNCO1lBQ0Q7WUFFQSxNQUFNQyxRQUFRakMsYUFBYSxJQUFJO2dCQUFFa0MsT0FBT25DO1lBQVE7WUFFaEQsTUFBTSxJQUFJLENBQUNtQiwrQkFBK0IsQ0FBQ2lCLE1BQU0sQ0FBQztnQkFDakRKLElBQUksSUFBSSxDQUFDWixTQUFTLENBQUNpQixHQUFHO2dCQUN0Qk4sUUFBUUYsUUFBUUUsTUFBTTtnQkFDdEJHO1lBQ0Q7WUFFQSxNQUFNSSxPQUFPLEdBQUcsSUFBSSxDQUFDdEIsTUFBTSxDQUFDdUIsR0FBRyxDQUFDLGdCQUFnQixFQUFFTCxPQUFPO1lBRXpELElBQUksQ0FBQ2IsWUFBWSxDQUFDbUIsU0FBUyxDQUFDbEIsR0FBR1IsS0FBSyxFQUFFLDRCQUNyQyxDQUFDLHVEQUF1RCxFQUFFd0IsS0FBSyxFQUFFLEVBQUVBLEtBQUssSUFBSSxDQUFDLEVBQzdFLENBQUMsMkNBQTJDLEVBQUVBLE1BQU07UUFDdEQsU0FsRFF0QixTQUFBQSxhQUdBQyxrQkFBQUEsc0JBR0FDLHlCQUFBQSw2QkFHQUMsa0NBQUFBLHNDQUVBQyxZQUFBQSxnQkFDQUMsZUFBQUE7SUF1Q1Q7QUFDRDs7OzJCQXJEYUw7MkJBR0FDOzJCQUdBQzsyQkFHQUMifQ==