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
import { Endpoint } from "../../endpoint-base.js";
import { DeleteAccountService } from "../../../../core/DeleteAccountService.js";
import { DI } from "../../../../di-symbols.js";
import { UserAuthService } from "../../../../core/UserAuthService.js";
export const meta = {
    requireCredential: true,
    secure: true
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
    usersRepository;
    userProfilesRepository;
    userAuthService;
    deleteAccountService;
    constructor(usersRepository, userProfilesRepository, userAuthService, deleteAccountService){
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
            const userDetailed = await this.usersRepository.findOneByOrFail({
                id: me.id
            });
            if (userDetailed.isDeleted) {
                return;
            }
            const passwordMatched = await bcrypt.compare(ps.password, profile.password);
            if (!passwordMatched) {
                throw new Error('incorrect password');
            }
            await this.deleteAccountService.deleteAccount(me);
        }), this.usersRepository = usersRepository, this.userProfilesRepository = userProfilesRepository, this.userAuthService = userAuthService, this.deleteAccountService = deleteAccountService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.usersRepository)),
    _ts_param(1, Inject(DI.userProfilesRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof UsersRepository === "undefined" ? Object : UsersRepository,
        typeof UserProfilesRepository === "undefined" ? Object : UserProfilesRepository,
        typeof UserAuthService === "undefined" ? Object : UserAuthService,
        typeof DeleteAccountService === "undefined" ? Object : DeleteAccountService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9pL2RlbGV0ZS1hY2NvdW50LnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgYmNyeXB0IGZyb20gJ2JjcnlwdGpzJztcbmltcG9ydCB7IEluamVjdCwgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB0eXBlIHsgVXNlcnNSZXBvc2l0b3J5LCBVc2VyUHJvZmlsZXNSZXBvc2l0b3J5IH0gZnJvbSAnQC9tb2RlbHMvXy5qcyc7XG5pbXBvcnQgeyBFbmRwb2ludCB9IGZyb20gJ0Avc2VydmVyL2FwaS9lbmRwb2ludC1iYXNlLmpzJztcbmltcG9ydCB7IERlbGV0ZUFjY291bnRTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL0RlbGV0ZUFjY291bnRTZXJ2aWNlLmpzJztcbmltcG9ydCB7IERJIH0gZnJvbSAnQC9kaS1zeW1ib2xzLmpzJztcbmltcG9ydCB7IFVzZXJBdXRoU2VydmljZSB9IGZyb20gJ0AvY29yZS9Vc2VyQXV0aFNlcnZpY2UuanMnO1xuXG5leHBvcnQgY29uc3QgbWV0YSA9IHtcblx0cmVxdWlyZUNyZWRlbnRpYWw6IHRydWUsXG5cblx0c2VjdXJlOiB0cnVlLFxufSBhcyBjb25zdDtcblxuZXhwb3J0IGNvbnN0IHBhcmFtRGVmID0ge1xuXHR0eXBlOiAnb2JqZWN0Jyxcblx0cHJvcGVydGllczoge1xuXHRcdHBhc3N3b3JkOiB7IHR5cGU6ICdzdHJpbmcnIH0sXG5cdFx0dG9rZW46IHsgdHlwZTogJ3N0cmluZycsIG51bGxhYmxlOiB0cnVlIH0sXG5cdH0sXG5cdHJlcXVpcmVkOiBbJ3Bhc3N3b3JkJ10sXG59IGFzIGNvbnN0O1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgZGVmYXVsdCBjbGFzcyBleHRlbmRzIEVuZHBvaW50PHR5cGVvZiBtZXRhLCB0eXBlb2YgcGFyYW1EZWY+IHsgLy8gZXNsaW50LWRpc2FibGUtbGluZSBpbXBvcnQvbm8tZGVmYXVsdC1leHBvcnRcblx0Y29uc3RydWN0b3IoXG5cdFx0QEluamVjdChESS51c2Vyc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSB1c2Vyc1JlcG9zaXRvcnk6IFVzZXJzUmVwb3NpdG9yeSxcblxuXHRcdEBJbmplY3QoREkudXNlclByb2ZpbGVzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIHVzZXJQcm9maWxlc1JlcG9zaXRvcnk6IFVzZXJQcm9maWxlc1JlcG9zaXRvcnksXG5cblx0XHRwcml2YXRlIHVzZXJBdXRoU2VydmljZTogVXNlckF1dGhTZXJ2aWNlLFxuXHRcdHByaXZhdGUgZGVsZXRlQWNjb3VudFNlcnZpY2U6IERlbGV0ZUFjY291bnRTZXJ2aWNlLFxuXHQpIHtcblx0XHRzdXBlcihtZXRhLCBwYXJhbURlZiwgYXN5bmMgKHBzLCBtZSkgPT4ge1xuXHRcdFx0Y29uc3QgdG9rZW4gPSBwcy50b2tlbjtcblx0XHRcdGNvbnN0IHByb2ZpbGUgPSBhd2FpdCB0aGlzLnVzZXJQcm9maWxlc1JlcG9zaXRvcnkuZmluZE9uZUJ5T3JGYWlsKHsgdXNlcklkOiBtZS5pZCB9KTtcblxuXHRcdFx0aWYgKHByb2ZpbGUudHdvRmFjdG9yRW5hYmxlZCkge1xuXHRcdFx0XHRpZiAodG9rZW4gPT0gbnVsbCkge1xuXHRcdFx0XHRcdHRocm93IG5ldyBFcnJvcignYXV0aGVudGljYXRpb24gZmFpbGVkJyk7XG5cdFx0XHRcdH1cblxuXHRcdFx0XHR0cnkge1xuXHRcdFx0XHRcdGF3YWl0IHRoaXMudXNlckF1dGhTZXJ2aWNlLnR3b0ZhY3RvckF1dGhlbnRpY2F0ZShwcm9maWxlLCB0b2tlbik7XG5cdFx0XHRcdH0gY2F0Y2ggKF8pIHtcblx0XHRcdFx0XHR0aHJvdyBuZXcgRXJyb3IoJ2F1dGhlbnRpY2F0aW9uIGZhaWxlZCcpO1xuXHRcdFx0XHR9XG5cdFx0XHR9XG5cblx0XHRcdGNvbnN0IHVzZXJEZXRhaWxlZCA9IGF3YWl0IHRoaXMudXNlcnNSZXBvc2l0b3J5LmZpbmRPbmVCeU9yRmFpbCh7IGlkOiBtZS5pZCB9KTtcblx0XHRcdGlmICh1c2VyRGV0YWlsZWQuaXNEZWxldGVkKSB7XG5cdFx0XHRcdHJldHVybjtcblx0XHRcdH1cblxuXHRcdFx0Y29uc3QgcGFzc3dvcmRNYXRjaGVkID0gYXdhaXQgYmNyeXB0LmNvbXBhcmUocHMucGFzc3dvcmQsIHByb2ZpbGUucGFzc3dvcmQhKTtcblx0XHRcdGlmICghcGFzc3dvcmRNYXRjaGVkKSB7XG5cdFx0XHRcdHRocm93IG5ldyBFcnJvcignaW5jb3JyZWN0IHBhc3N3b3JkJyk7XG5cdFx0XHR9XG5cblx0XHRcdGF3YWl0IHRoaXMuZGVsZXRlQWNjb3VudFNlcnZpY2UuZGVsZXRlQWNjb3VudChtZSk7XG5cdFx0fSk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJiY3J5cHQiLCJJbmplY3QiLCJJbmplY3RhYmxlIiwiRW5kcG9pbnQiLCJEZWxldGVBY2NvdW50U2VydmljZSIsIkRJIiwiVXNlckF1dGhTZXJ2aWNlIiwibWV0YSIsInJlcXVpcmVDcmVkZW50aWFsIiwic2VjdXJlIiwicGFyYW1EZWYiLCJ0eXBlIiwicHJvcGVydGllcyIsInBhc3N3b3JkIiwidG9rZW4iLCJudWxsYWJsZSIsInJlcXVpcmVkIiwidXNlcnNSZXBvc2l0b3J5IiwidXNlclByb2ZpbGVzUmVwb3NpdG9yeSIsInVzZXJBdXRoU2VydmljZSIsImRlbGV0ZUFjY291bnRTZXJ2aWNlIiwicHMiLCJtZSIsInByb2ZpbGUiLCJmaW5kT25lQnlPckZhaWwiLCJ1c2VySWQiLCJpZCIsInR3b0ZhY3RvckVuYWJsZWQiLCJFcnJvciIsInR3b0ZhY3RvckF1dGhlbnRpY2F0ZSIsIl8iLCJ1c2VyRGV0YWlsZWQiLCJpc0RlbGV0ZWQiLCJwYXNzd29yZE1hdGNoZWQiLCJjb21wYXJlIiwiZGVsZXRlQWNjb3VudCJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxPQUFPQSxZQUFZLFdBQVc7QUFDOUIsU0FBU0MsTUFBTSxFQUFFQyxVQUFVLFFBQVEsaUJBQWlCO0FBRXBELFNBQVNDLFFBQVEsUUFBUSx5QkFBZ0M7QUFDekQsU0FBU0Msb0JBQW9CLFFBQVEsMkNBQWlDO0FBQ3RFLFNBQVNDLEVBQUUsUUFBUSw0QkFBa0I7QUFDckMsU0FBU0MsZUFBZSxRQUFRLHNDQUE0QjtBQUU1RCxPQUFPLE1BQU1DLE9BQU87SUFDbkJDLG1CQUFtQjtJQUVuQkMsUUFBUTtBQUNULEVBQVc7QUFFWCxPQUFPLE1BQU1DLFdBQVc7SUFDdkJDLE1BQU07SUFDTkMsWUFBWTtRQUNYQyxVQUFVO1lBQUVGLE1BQU07UUFBUztRQUMzQkcsT0FBTztZQUFFSCxNQUFNO1lBQVVJLFVBQVU7UUFBSztJQUN6QztJQUNBQyxVQUFVO1FBQUM7S0FBVztBQUN2QixFQUFXO0FBR1gsZUFBZSxxQkFBY2I7Ozs7O0lBQzVCLFlBQ0MsQUFDUWMsZUFBZ0MsRUFFeEMsQUFDUUMsc0JBQThDLEVBRXRELEFBQVFDLGVBQWdDLEVBQ3hDLEFBQVFDLG9CQUEwQyxDQUNqRDtRQUNELEtBQUssQ0FBQ2IsTUFBTUcsVUFBVSxPQUFPVyxJQUFJQztZQUNoQyxNQUFNUixRQUFRTyxHQUFHUCxLQUFLO1lBQ3RCLE1BQU1TLFVBQVUsTUFBTSxJQUFJLENBQUNMLHNCQUFzQixDQUFDTSxlQUFlLENBQUM7Z0JBQUVDLFFBQVFILEdBQUdJLEVBQUU7WUFBQztZQUVsRixJQUFJSCxRQUFRSSxnQkFBZ0IsRUFBRTtnQkFDN0IsSUFBSWIsU0FBUyxNQUFNO29CQUNsQixNQUFNLElBQUljLE1BQU07Z0JBQ2pCO2dCQUVBLElBQUk7b0JBQ0gsTUFBTSxJQUFJLENBQUNULGVBQWUsQ0FBQ1UscUJBQXFCLENBQUNOLFNBQVNUO2dCQUMzRCxFQUFFLE9BQU9nQixHQUFHO29CQUNYLE1BQU0sSUFBSUYsTUFBTTtnQkFDakI7WUFDRDtZQUVBLE1BQU1HLGVBQWUsTUFBTSxJQUFJLENBQUNkLGVBQWUsQ0FBQ08sZUFBZSxDQUFDO2dCQUFFRSxJQUFJSixHQUFHSSxFQUFFO1lBQUM7WUFDNUUsSUFBSUssYUFBYUMsU0FBUyxFQUFFO2dCQUMzQjtZQUNEO1lBRUEsTUFBTUMsa0JBQWtCLE1BQU1qQyxPQUFPa0MsT0FBTyxDQUFDYixHQUFHUixRQUFRLEVBQUVVLFFBQVFWLFFBQVE7WUFDMUUsSUFBSSxDQUFDb0IsaUJBQWlCO2dCQUNyQixNQUFNLElBQUlMLE1BQU07WUFDakI7WUFFQSxNQUFNLElBQUksQ0FBQ1Isb0JBQW9CLENBQUNlLGFBQWEsQ0FBQ2I7UUFDL0MsU0FuQ1FMLGtCQUFBQSxzQkFHQUMseUJBQUFBLDZCQUVBQyxrQkFBQUEsc0JBQ0FDLHVCQUFBQTtJQThCVDtBQUNEOzs7MkJBdENhSDsyQkFHQUMifQ==