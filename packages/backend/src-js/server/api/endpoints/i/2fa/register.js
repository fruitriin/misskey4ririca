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
import * as OTPAuth from "otpauth";
import * as QRCode from "qrcode";
import { Inject, Injectable } from "@nestjs/common";
import { Endpoint } from "../../../endpoint-base.js";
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
            id: '78d6c839-20c9-4c66-b90a-fc0542168b48'
        }
    },
    res: {
        type: 'object',
        nullable: false,
        optional: false,
        properties: {
            qr: {
                type: 'string'
            },
            url: {
                type: 'string'
            },
            secret: {
                type: 'string'
            },
            label: {
                type: 'string'
            },
            issuer: {
                type: 'string'
            }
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
    config;
    userProfilesRepository;
    userAuthService;
    constructor(config, userProfilesRepository, userAuthService){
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
            // Generate user's secret key
            const secret = new OTPAuth.Secret();
            await this.userProfilesRepository.update(me.id, {
                twoFactorTempSecret: secret.base32
            });
            // Get the data URL of the authenticator URL
            const totp = new OTPAuth.TOTP({
                secret,
                digits: 6,
                label: me.username,
                issuer: this.config.host
            });
            const url = totp.toString();
            const qr = await QRCode.toDataURL(url);
            return {
                qr,
                url,
                secret: secret.base32,
                label: me.username,
                issuer: this.config.host
            };
        }), this.config = config, this.userProfilesRepository = userProfilesRepository, this.userAuthService = userAuthService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.config)),
    _ts_param(1, Inject(DI.userProfilesRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof Config === "undefined" ? Object : Config,
        typeof UserProfilesRepository === "undefined" ? Object : UserProfilesRepository,
        typeof UserAuthService === "undefined" ? Object : UserAuthService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9pLzJmYS9yZWdpc3Rlci50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IGJjcnlwdCBmcm9tICdiY3J5cHRqcyc7XG5pbXBvcnQgKiBhcyBPVFBBdXRoIGZyb20gJ290cGF1dGgnO1xuaW1wb3J0ICogYXMgUVJDb2RlIGZyb20gJ3FyY29kZSc7XG5pbXBvcnQgeyBJbmplY3QsIEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgdHlwZSB7IFVzZXJQcm9maWxlc1JlcG9zaXRvcnkgfSBmcm9tICdAL21vZGVscy9fLmpzJztcbmltcG9ydCB7IEVuZHBvaW50IH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL2VuZHBvaW50LWJhc2UuanMnO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuaW1wb3J0IHR5cGUgeyBDb25maWcgfSBmcm9tICdAL2NvbmZpZy5qcyc7XG5pbXBvcnQgeyBBcGlFcnJvciB9IGZyb20gJ0Avc2VydmVyL2FwaS9lcnJvci5qcyc7XG5pbXBvcnQgeyBVc2VyQXV0aFNlcnZpY2UgfSBmcm9tICdAL2NvcmUvVXNlckF1dGhTZXJ2aWNlLmpzJztcblxuZXhwb3J0IGNvbnN0IG1ldGEgPSB7XG5cdHJlcXVpcmVDcmVkZW50aWFsOiB0cnVlLFxuXG5cdHNlY3VyZTogdHJ1ZSxcblxuXHRlcnJvcnM6IHtcblx0XHRpbmNvcnJlY3RQYXNzd29yZDoge1xuXHRcdFx0bWVzc2FnZTogJ0luY29ycmVjdCBwYXNzd29yZC4nLFxuXHRcdFx0Y29kZTogJ0lOQ09SUkVDVF9QQVNTV09SRCcsXG5cdFx0XHRpZDogJzc4ZDZjODM5LTIwYzktNGM2Ni1iOTBhLWZjMDU0MjE2OGI0OCcsXG5cdFx0fSxcblx0fSxcblxuXHRyZXM6IHtcblx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRudWxsYWJsZTogZmFsc2UsXG5cdFx0b3B0aW9uYWw6IGZhbHNlLFxuXHRcdHByb3BlcnRpZXM6IHtcblx0XHRcdHFyOiB7IHR5cGU6ICdzdHJpbmcnIH0sXG5cdFx0XHR1cmw6IHsgdHlwZTogJ3N0cmluZycgfSxcblx0XHRcdHNlY3JldDogeyB0eXBlOiAnc3RyaW5nJyB9LFxuXHRcdFx0bGFiZWw6IHsgdHlwZTogJ3N0cmluZycgfSxcblx0XHRcdGlzc3VlcjogeyB0eXBlOiAnc3RyaW5nJyB9LFxuXHRcdH0sXG5cdH0sXG59IGFzIGNvbnN0O1xuXG5leHBvcnQgY29uc3QgcGFyYW1EZWYgPSB7XG5cdHR5cGU6ICdvYmplY3QnLFxuXHRwcm9wZXJ0aWVzOiB7XG5cdFx0cGFzc3dvcmQ6IHsgdHlwZTogJ3N0cmluZycgfSxcblx0XHR0b2tlbjogeyB0eXBlOiAnc3RyaW5nJywgbnVsbGFibGU6IHRydWUgfSxcblx0fSxcblx0cmVxdWlyZWQ6IFsncGFzc3dvcmQnXSxcbn0gYXMgY29uc3Q7XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBkZWZhdWx0IGNsYXNzIGV4dGVuZHMgRW5kcG9pbnQ8dHlwZW9mIG1ldGEsIHR5cGVvZiBwYXJhbURlZj4geyAvLyBlc2xpbnQtZGlzYWJsZS1saW5lIGltcG9ydC9uby1kZWZhdWx0LWV4cG9ydFxuXHRjb25zdHJ1Y3Rvcihcblx0XHRASW5qZWN0KERJLmNvbmZpZylcblx0XHRwcml2YXRlIGNvbmZpZzogQ29uZmlnLFxuXG5cdFx0QEluamVjdChESS51c2VyUHJvZmlsZXNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgdXNlclByb2ZpbGVzUmVwb3NpdG9yeTogVXNlclByb2ZpbGVzUmVwb3NpdG9yeSxcblxuXHRcdHByaXZhdGUgdXNlckF1dGhTZXJ2aWNlOiBVc2VyQXV0aFNlcnZpY2UsXG5cdCkge1xuXHRcdHN1cGVyKG1ldGEsIHBhcmFtRGVmLCBhc3luYyAocHMsIG1lKSA9PiB7XG5cdFx0XHRjb25zdCB0b2tlbiA9IHBzLnRva2VuO1xuXHRcdFx0Y29uc3QgcHJvZmlsZSA9IGF3YWl0IHRoaXMudXNlclByb2ZpbGVzUmVwb3NpdG9yeS5maW5kT25lQnlPckZhaWwoeyB1c2VySWQ6IG1lLmlkIH0pO1xuXG5cdFx0XHRpZiAocHJvZmlsZS50d29GYWN0b3JFbmFibGVkKSB7XG5cdFx0XHRcdGlmICh0b2tlbiA9PSBudWxsKSB7XG5cdFx0XHRcdFx0dGhyb3cgbmV3IEVycm9yKCdhdXRoZW50aWNhdGlvbiBmYWlsZWQnKTtcblx0XHRcdFx0fVxuXG5cdFx0XHRcdHRyeSB7XG5cdFx0XHRcdFx0YXdhaXQgdGhpcy51c2VyQXV0aFNlcnZpY2UudHdvRmFjdG9yQXV0aGVudGljYXRlKHByb2ZpbGUsIHRva2VuKTtcblx0XHRcdFx0fSBjYXRjaCAoXykge1xuXHRcdFx0XHRcdHRocm93IG5ldyBFcnJvcignYXV0aGVudGljYXRpb24gZmFpbGVkJyk7XG5cdFx0XHRcdH1cblx0XHRcdH1cblxuXHRcdFx0Y29uc3QgcGFzc3dvcmRNYXRjaGVkID0gYXdhaXQgYmNyeXB0LmNvbXBhcmUocHMucGFzc3dvcmQsIHByb2ZpbGUucGFzc3dvcmQgPz8gJycpO1xuXHRcdFx0aWYgKCFwYXNzd29yZE1hdGNoZWQpIHtcblx0XHRcdFx0dGhyb3cgbmV3IEFwaUVycm9yKG1ldGEuZXJyb3JzLmluY29ycmVjdFBhc3N3b3JkKTtcblx0XHRcdH1cblxuXHRcdFx0Ly8gR2VuZXJhdGUgdXNlcidzIHNlY3JldCBrZXlcblx0XHRcdGNvbnN0IHNlY3JldCA9IG5ldyBPVFBBdXRoLlNlY3JldCgpO1xuXG5cdFx0XHRhd2FpdCB0aGlzLnVzZXJQcm9maWxlc1JlcG9zaXRvcnkudXBkYXRlKG1lLmlkLCB7XG5cdFx0XHRcdHR3b0ZhY3RvclRlbXBTZWNyZXQ6IHNlY3JldC5iYXNlMzIsXG5cdFx0XHR9KTtcblxuXHRcdFx0Ly8gR2V0IHRoZSBkYXRhIFVSTCBvZiB0aGUgYXV0aGVudGljYXRvciBVUkxcblx0XHRcdGNvbnN0IHRvdHAgPSBuZXcgT1RQQXV0aC5UT1RQKHtcblx0XHRcdFx0c2VjcmV0LFxuXHRcdFx0XHRkaWdpdHM6IDYsXG5cdFx0XHRcdGxhYmVsOiBtZS51c2VybmFtZSxcblx0XHRcdFx0aXNzdWVyOiB0aGlzLmNvbmZpZy5ob3N0LFxuXHRcdFx0fSk7XG5cdFx0XHRjb25zdCB1cmwgPSB0b3RwLnRvU3RyaW5nKCk7XG5cdFx0XHRjb25zdCBxciA9IGF3YWl0IFFSQ29kZS50b0RhdGFVUkwodXJsKTtcblxuXHRcdFx0cmV0dXJuIHtcblx0XHRcdFx0cXIsXG5cdFx0XHRcdHVybCxcblx0XHRcdFx0c2VjcmV0OiBzZWNyZXQuYmFzZTMyLFxuXHRcdFx0XHRsYWJlbDogbWUudXNlcm5hbWUsXG5cdFx0XHRcdGlzc3VlcjogdGhpcy5jb25maWcuaG9zdCxcblx0XHRcdH07XG5cdFx0fSk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJiY3J5cHQiLCJPVFBBdXRoIiwiUVJDb2RlIiwiSW5qZWN0IiwiSW5qZWN0YWJsZSIsIkVuZHBvaW50IiwiREkiLCJBcGlFcnJvciIsIlVzZXJBdXRoU2VydmljZSIsIm1ldGEiLCJyZXF1aXJlQ3JlZGVudGlhbCIsInNlY3VyZSIsImVycm9ycyIsImluY29ycmVjdFBhc3N3b3JkIiwibWVzc2FnZSIsImNvZGUiLCJpZCIsInJlcyIsInR5cGUiLCJudWxsYWJsZSIsIm9wdGlvbmFsIiwicHJvcGVydGllcyIsInFyIiwidXJsIiwic2VjcmV0IiwibGFiZWwiLCJpc3N1ZXIiLCJwYXJhbURlZiIsInBhc3N3b3JkIiwidG9rZW4iLCJyZXF1aXJlZCIsImNvbmZpZyIsInVzZXJQcm9maWxlc1JlcG9zaXRvcnkiLCJ1c2VyQXV0aFNlcnZpY2UiLCJwcyIsIm1lIiwicHJvZmlsZSIsImZpbmRPbmVCeU9yRmFpbCIsInVzZXJJZCIsInR3b0ZhY3RvckVuYWJsZWQiLCJFcnJvciIsInR3b0ZhY3RvckF1dGhlbnRpY2F0ZSIsIl8iLCJwYXNzd29yZE1hdGNoZWQiLCJjb21wYXJlIiwiU2VjcmV0IiwidXBkYXRlIiwidHdvRmFjdG9yVGVtcFNlY3JldCIsImJhc2UzMiIsInRvdHAiLCJUT1RQIiwiZGlnaXRzIiwidXNlcm5hbWUiLCJob3N0IiwidG9TdHJpbmciLCJ0b0RhdGFVUkwiXSwibWFwcGluZ3MiOiI7Ozs7Ozs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsT0FBT0EsWUFBWSxXQUFXO0FBQzlCLFlBQVlDLGFBQWEsVUFBVTtBQUNuQyxZQUFZQyxZQUFZLFNBQVM7QUFDakMsU0FBU0MsTUFBTSxFQUFFQyxVQUFVLFFBQVEsaUJBQWlCO0FBRXBELFNBQVNDLFFBQVEsUUFBUSw0QkFBZ0M7QUFDekQsU0FBU0MsRUFBRSxRQUFRLCtCQUFrQjtBQUVyQyxTQUFTQyxRQUFRLFFBQVEsb0JBQXdCO0FBQ2pELFNBQVNDLGVBQWUsUUFBUSx5Q0FBNEI7QUFFNUQsT0FBTyxNQUFNQyxPQUFPO0lBQ25CQyxtQkFBbUI7SUFFbkJDLFFBQVE7SUFFUkMsUUFBUTtRQUNQQyxtQkFBbUI7WUFDbEJDLFNBQVM7WUFDVEMsTUFBTTtZQUNOQyxJQUFJO1FBQ0w7SUFDRDtJQUVBQyxLQUFLO1FBQ0pDLE1BQU07UUFDTkMsVUFBVTtRQUNWQyxVQUFVO1FBQ1ZDLFlBQVk7WUFDWEMsSUFBSTtnQkFBRUosTUFBTTtZQUFTO1lBQ3JCSyxLQUFLO2dCQUFFTCxNQUFNO1lBQVM7WUFDdEJNLFFBQVE7Z0JBQUVOLE1BQU07WUFBUztZQUN6Qk8sT0FBTztnQkFBRVAsTUFBTTtZQUFTO1lBQ3hCUSxRQUFRO2dCQUFFUixNQUFNO1lBQVM7UUFDMUI7SUFDRDtBQUNELEVBQVc7QUFFWCxPQUFPLE1BQU1TLFdBQVc7SUFDdkJULE1BQU07SUFDTkcsWUFBWTtRQUNYTyxVQUFVO1lBQUVWLE1BQU07UUFBUztRQUMzQlcsT0FBTztZQUFFWCxNQUFNO1lBQVVDLFVBQVU7UUFBSztJQUN6QztJQUNBVyxVQUFVO1FBQUM7S0FBVztBQUN2QixFQUFXO0FBR1gsZUFBZSxxQkFBY3pCOzs7O0lBQzVCLFlBQ0MsQUFDUTBCLE1BQWMsRUFFdEIsQUFDUUMsc0JBQThDLEVBRXRELEFBQVFDLGVBQWdDLENBQ3ZDO1FBQ0QsS0FBSyxDQUFDeEIsTUFBTWtCLFVBQVUsT0FBT08sSUFBSUM7WUFDaEMsTUFBTU4sUUFBUUssR0FBR0wsS0FBSztZQUN0QixNQUFNTyxVQUFVLE1BQU0sSUFBSSxDQUFDSixzQkFBc0IsQ0FBQ0ssZUFBZSxDQUFDO2dCQUFFQyxRQUFRSCxHQUFHbkIsRUFBRTtZQUFDO1lBRWxGLElBQUlvQixRQUFRRyxnQkFBZ0IsRUFBRTtnQkFDN0IsSUFBSVYsU0FBUyxNQUFNO29CQUNsQixNQUFNLElBQUlXLE1BQU07Z0JBQ2pCO2dCQUVBLElBQUk7b0JBQ0gsTUFBTSxJQUFJLENBQUNQLGVBQWUsQ0FBQ1EscUJBQXFCLENBQUNMLFNBQVNQO2dCQUMzRCxFQUFFLE9BQU9hLEdBQUc7b0JBQ1gsTUFBTSxJQUFJRixNQUFNO2dCQUNqQjtZQUNEO1lBRUEsTUFBTUcsa0JBQWtCLE1BQU0zQyxPQUFPNEMsT0FBTyxDQUFDVixHQUFHTixRQUFRLEVBQUVRLFFBQVFSLFFBQVEsSUFBSTtZQUM5RSxJQUFJLENBQUNlLGlCQUFpQjtnQkFDckIsTUFBTSxJQUFJcEMsU0FBU0UsS0FBS0csTUFBTSxDQUFDQyxpQkFBaUI7WUFDakQ7WUFFQSw2QkFBNkI7WUFDN0IsTUFBTVcsU0FBUyxJQUFJdkIsUUFBUTRDLE1BQU07WUFFakMsTUFBTSxJQUFJLENBQUNiLHNCQUFzQixDQUFDYyxNQUFNLENBQUNYLEdBQUduQixFQUFFLEVBQUU7Z0JBQy9DK0IscUJBQXFCdkIsT0FBT3dCLE1BQU07WUFDbkM7WUFFQSw0Q0FBNEM7WUFDNUMsTUFBTUMsT0FBTyxJQUFJaEQsUUFBUWlELElBQUksQ0FBQztnQkFDN0IxQjtnQkFDQTJCLFFBQVE7Z0JBQ1IxQixPQUFPVSxHQUFHaUIsUUFBUTtnQkFDbEIxQixRQUFRLElBQUksQ0FBQ0ssTUFBTSxDQUFDc0IsSUFBSTtZQUN6QjtZQUNBLE1BQU05QixNQUFNMEIsS0FBS0ssUUFBUTtZQUN6QixNQUFNaEMsS0FBSyxNQUFNcEIsT0FBT3FELFNBQVMsQ0FBQ2hDO1lBRWxDLE9BQU87Z0JBQ05EO2dCQUNBQztnQkFDQUMsUUFBUUEsT0FBT3dCLE1BQU07Z0JBQ3JCdkIsT0FBT1UsR0FBR2lCLFFBQVE7Z0JBQ2xCMUIsUUFBUSxJQUFJLENBQUNLLE1BQU0sQ0FBQ3NCLElBQUk7WUFDekI7UUFDRCxTQXBEUXRCLFNBQUFBLGFBR0FDLHlCQUFBQSw2QkFFQUMsa0JBQUFBO0lBZ0RUO0FBQ0Q7OzsyQkF2RGFGOzJCQUdBQyJ9