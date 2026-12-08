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
 */ import { Inject, Injectable } from "@nestjs/common";
import ms from "ms";
import bcrypt from "bcryptjs";
import { Endpoint } from "../../endpoint-base.js";
import { UserEntityService } from "../../../../core/entities/UserEntityService.js";
import { EmailService } from "../../../../core/EmailService.js";
import { DI } from "../../../../di-symbols.js";
import { GlobalEventService } from "../../../../core/GlobalEventService.js";
import { L_CHARS, secureRndstr } from "../../../../misc/secure-rndstr.js";
import { UserAuthService } from "../../../../core/UserAuthService.js";
import { ApiError } from "../../error.js";
export const meta = {
    requireCredential: true,
    secure: true,
    limit: {
        duration: ms('1hour'),
        max: 3
    },
    errors: {
        incorrectPassword: {
            message: 'Incorrect password.',
            code: 'INCORRECT_PASSWORD',
            id: 'e54c1d7e-e7d6-4103-86b6-0a95069b4ad3'
        },
        unavailable: {
            message: 'Unavailable email address.',
            code: 'UNAVAILABLE',
            id: 'a2defefb-f220-8849-0af6-17f816099323'
        },
        emailRequired: {
            message: 'Email address is required.',
            code: 'EMAIL_REQUIRED',
            id: '324c7a88-59f2-492f-903f-89134f93e47e'
        }
    },
    res: {
        type: 'object',
        ref: 'MeDetailed'
    }
};
export const paramDef = {
    type: 'object',
    properties: {
        password: {
            type: 'string'
        },
        email: {
            type: 'string',
            nullable: true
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
    serverSettings;
    userProfilesRepository;
    userEntityService;
    emailService;
    userAuthService;
    globalEventService;
    constructor(config, serverSettings, userProfilesRepository, userEntityService, emailService, userAuthService, globalEventService){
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
            const passwordMatched = await bcrypt.compare(ps.password, profile.password);
            if (!passwordMatched) {
                throw new ApiError(meta.errors.incorrectPassword);
            }
            if (ps.email != null) {
                const res = await this.emailService.validateEmailForAccount(ps.email);
                if (!res.available) {
                    throw new ApiError(meta.errors.unavailable);
                }
            } else if (this.serverSettings.emailRequiredForSignup) {
                throw new ApiError(meta.errors.emailRequired);
            }
            await this.userProfilesRepository.update(me.id, {
                email: ps.email,
                emailVerified: false,
                emailVerifyCode: null
            });
            const iObj = await this.userEntityService.pack(me.id, me, {
                schema: 'MeDetailed',
                includeSecrets: true
            });
            // Publish meUpdated event
            this.globalEventService.publishMainStream(me.id, 'meUpdated', iObj);
            if (ps.email != null) {
                const code = secureRndstr(16, {
                    chars: L_CHARS
                });
                await this.userProfilesRepository.update(me.id, {
                    emailVerifyCode: code
                });
                const link = `${this.config.url}/verify-email/${code}`;
                this.emailService.sendEmail(ps.email, 'Email verification', `To verify email, please click this link:<br><a href="${link}">${link}</a>`, `To verify email, please click this link: ${link}`);
            }
            return iObj;
        }), this.config = config, this.serverSettings = serverSettings, this.userProfilesRepository = userProfilesRepository, this.userEntityService = userEntityService, this.emailService = emailService, this.userAuthService = userAuthService, this.globalEventService = globalEventService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.config)),
    _ts_param(1, Inject(DI.meta)),
    _ts_param(2, Inject(DI.userProfilesRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof Config === "undefined" ? Object : Config,
        typeof MiMeta === "undefined" ? Object : MiMeta,
        typeof UserProfilesRepository === "undefined" ? Object : UserProfilesRepository,
        typeof UserEntityService === "undefined" ? Object : UserEntityService,
        typeof EmailService === "undefined" ? Object : EmailService,
        typeof UserAuthService === "undefined" ? Object : UserAuthService,
        typeof GlobalEventService === "undefined" ? Object : GlobalEventService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9pL3VwZGF0ZS1lbWFpbC50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0LCBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IG1zIGZyb20gJ21zJztcbmltcG9ydCBiY3J5cHQgZnJvbSAnYmNyeXB0anMnO1xuaW1wb3J0IHsgRW5kcG9pbnQgfSBmcm9tICdAL3NlcnZlci9hcGkvZW5kcG9pbnQtYmFzZS5qcyc7XG5pbXBvcnQgdHlwZSB7IE1pTWV0YSwgVXNlclByb2ZpbGVzUmVwb3NpdG9yeSB9IGZyb20gJ0AvbW9kZWxzL18uanMnO1xuaW1wb3J0IHsgVXNlckVudGl0eVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvZW50aXRpZXMvVXNlckVudGl0eVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgRW1haWxTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL0VtYWlsU2VydmljZS5qcyc7XG5pbXBvcnQgdHlwZSB7IENvbmZpZyB9IGZyb20gJ0AvY29uZmlnLmpzJztcbmltcG9ydCB7IERJIH0gZnJvbSAnQC9kaS1zeW1ib2xzLmpzJztcbmltcG9ydCB7IEdsb2JhbEV2ZW50U2VydmljZSB9IGZyb20gJ0AvY29yZS9HbG9iYWxFdmVudFNlcnZpY2UuanMnO1xuaW1wb3J0IHsgTF9DSEFSUywgc2VjdXJlUm5kc3RyIH0gZnJvbSAnQC9taXNjL3NlY3VyZS1ybmRzdHIuanMnO1xuaW1wb3J0IHsgVXNlckF1dGhTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL1VzZXJBdXRoU2VydmljZS5qcyc7XG5pbXBvcnQgeyBBcGlFcnJvciB9IGZyb20gJy4uLy4uL2Vycm9yLmpzJztcblxuZXhwb3J0IGNvbnN0IG1ldGEgPSB7XG5cdHJlcXVpcmVDcmVkZW50aWFsOiB0cnVlLFxuXG5cdHNlY3VyZTogdHJ1ZSxcblxuXHRsaW1pdDoge1xuXHRcdGR1cmF0aW9uOiBtcygnMWhvdXInKSxcblx0XHRtYXg6IDMsXG5cdH0sXG5cblx0ZXJyb3JzOiB7XG5cdFx0aW5jb3JyZWN0UGFzc3dvcmQ6IHtcblx0XHRcdG1lc3NhZ2U6ICdJbmNvcnJlY3QgcGFzc3dvcmQuJyxcblx0XHRcdGNvZGU6ICdJTkNPUlJFQ1RfUEFTU1dPUkQnLFxuXHRcdFx0aWQ6ICdlNTRjMWQ3ZS1lN2Q2LTQxMDMtODZiNi0wYTk1MDY5YjRhZDMnLFxuXHRcdH0sXG5cblx0XHR1bmF2YWlsYWJsZToge1xuXHRcdFx0bWVzc2FnZTogJ1VuYXZhaWxhYmxlIGVtYWlsIGFkZHJlc3MuJyxcblx0XHRcdGNvZGU6ICdVTkFWQUlMQUJMRScsXG5cdFx0XHRpZDogJ2EyZGVmZWZiLWYyMjAtODg0OS0wYWY2LTE3ZjgxNjA5OTMyMycsXG5cdFx0fSxcblxuXHRcdGVtYWlsUmVxdWlyZWQ6IHtcblx0XHRcdG1lc3NhZ2U6ICdFbWFpbCBhZGRyZXNzIGlzIHJlcXVpcmVkLicsXG5cdFx0XHRjb2RlOiAnRU1BSUxfUkVRVUlSRUQnLFxuXHRcdFx0aWQ6ICczMjRjN2E4OC01OWYyLTQ5MmYtOTAzZi04OTEzNGY5M2U0N2UnLFxuXHRcdH0sXG5cdH0sXG5cblx0cmVzOiB7XG5cdFx0dHlwZTogJ29iamVjdCcsXG5cdFx0cmVmOiAnTWVEZXRhaWxlZCcsXG5cdH0sXG59IGFzIGNvbnN0O1xuXG5leHBvcnQgY29uc3QgcGFyYW1EZWYgPSB7XG5cdHR5cGU6ICdvYmplY3QnLFxuXHRwcm9wZXJ0aWVzOiB7XG5cdFx0cGFzc3dvcmQ6IHsgdHlwZTogJ3N0cmluZycgfSxcblx0XHRlbWFpbDogeyB0eXBlOiAnc3RyaW5nJywgbnVsbGFibGU6IHRydWUgfSxcblx0XHR0b2tlbjogeyB0eXBlOiAnc3RyaW5nJywgbnVsbGFibGU6IHRydWUgfSxcblx0fSxcblx0cmVxdWlyZWQ6IFsncGFzc3dvcmQnXSxcbn0gYXMgY29uc3Q7XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBkZWZhdWx0IGNsYXNzIGV4dGVuZHMgRW5kcG9pbnQ8dHlwZW9mIG1ldGEsIHR5cGVvZiBwYXJhbURlZj4geyAvLyBlc2xpbnQtZGlzYWJsZS1saW5lIGltcG9ydC9uby1kZWZhdWx0LWV4cG9ydFxuXHRjb25zdHJ1Y3Rvcihcblx0XHRASW5qZWN0KERJLmNvbmZpZylcblx0XHRwcml2YXRlIGNvbmZpZzogQ29uZmlnLFxuXG5cdFx0QEluamVjdChESS5tZXRhKVxuXHRcdHByaXZhdGUgc2VydmVyU2V0dGluZ3M6IE1pTWV0YSxcblxuXHRcdEBJbmplY3QoREkudXNlclByb2ZpbGVzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIHVzZXJQcm9maWxlc1JlcG9zaXRvcnk6IFVzZXJQcm9maWxlc1JlcG9zaXRvcnksXG5cblx0XHRwcml2YXRlIHVzZXJFbnRpdHlTZXJ2aWNlOiBVc2VyRW50aXR5U2VydmljZSxcblx0XHRwcml2YXRlIGVtYWlsU2VydmljZTogRW1haWxTZXJ2aWNlLFxuXHRcdHByaXZhdGUgdXNlckF1dGhTZXJ2aWNlOiBVc2VyQXV0aFNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBnbG9iYWxFdmVudFNlcnZpY2U6IEdsb2JhbEV2ZW50U2VydmljZSxcblx0KSB7XG5cdFx0c3VwZXIobWV0YSwgcGFyYW1EZWYsIGFzeW5jIChwcywgbWUpID0+IHtcblx0XHRcdGNvbnN0IHRva2VuID0gcHMudG9rZW47XG5cdFx0XHRjb25zdCBwcm9maWxlID0gYXdhaXQgdGhpcy51c2VyUHJvZmlsZXNSZXBvc2l0b3J5LmZpbmRPbmVCeU9yRmFpbCh7IHVzZXJJZDogbWUuaWQgfSk7XG5cblx0XHRcdGlmIChwcm9maWxlLnR3b0ZhY3RvckVuYWJsZWQpIHtcblx0XHRcdFx0aWYgKHRva2VuID09IG51bGwpIHtcblx0XHRcdFx0XHR0aHJvdyBuZXcgRXJyb3IoJ2F1dGhlbnRpY2F0aW9uIGZhaWxlZCcpO1xuXHRcdFx0XHR9XG5cblx0XHRcdFx0dHJ5IHtcblx0XHRcdFx0XHRhd2FpdCB0aGlzLnVzZXJBdXRoU2VydmljZS50d29GYWN0b3JBdXRoZW50aWNhdGUocHJvZmlsZSwgdG9rZW4pO1xuXHRcdFx0XHR9IGNhdGNoIChfKSB7XG5cdFx0XHRcdFx0dGhyb3cgbmV3IEVycm9yKCdhdXRoZW50aWNhdGlvbiBmYWlsZWQnKTtcblx0XHRcdFx0fVxuXHRcdFx0fVxuXG5cdFx0XHRjb25zdCBwYXNzd29yZE1hdGNoZWQgPSBhd2FpdCBiY3J5cHQuY29tcGFyZShwcy5wYXNzd29yZCwgcHJvZmlsZS5wYXNzd29yZCEpO1xuXHRcdFx0aWYgKCFwYXNzd29yZE1hdGNoZWQpIHtcblx0XHRcdFx0dGhyb3cgbmV3IEFwaUVycm9yKG1ldGEuZXJyb3JzLmluY29ycmVjdFBhc3N3b3JkKTtcblx0XHRcdH1cblxuXHRcdFx0aWYgKHBzLmVtYWlsICE9IG51bGwpIHtcblx0XHRcdFx0Y29uc3QgcmVzID0gYXdhaXQgdGhpcy5lbWFpbFNlcnZpY2UudmFsaWRhdGVFbWFpbEZvckFjY291bnQocHMuZW1haWwpO1xuXHRcdFx0XHRpZiAoIXJlcy5hdmFpbGFibGUpIHtcblx0XHRcdFx0XHR0aHJvdyBuZXcgQXBpRXJyb3IobWV0YS5lcnJvcnMudW5hdmFpbGFibGUpO1xuXHRcdFx0XHR9XG5cdFx0XHR9IGVsc2UgaWYgKHRoaXMuc2VydmVyU2V0dGluZ3MuZW1haWxSZXF1aXJlZEZvclNpZ251cCkge1xuXHRcdFx0XHR0aHJvdyBuZXcgQXBpRXJyb3IobWV0YS5lcnJvcnMuZW1haWxSZXF1aXJlZCk7XG5cdFx0XHR9XG5cblx0XHRcdGF3YWl0IHRoaXMudXNlclByb2ZpbGVzUmVwb3NpdG9yeS51cGRhdGUobWUuaWQsIHtcblx0XHRcdFx0ZW1haWw6IHBzLmVtYWlsLFxuXHRcdFx0XHRlbWFpbFZlcmlmaWVkOiBmYWxzZSxcblx0XHRcdFx0ZW1haWxWZXJpZnlDb2RlOiBudWxsLFxuXHRcdFx0fSk7XG5cblx0XHRcdGNvbnN0IGlPYmogPSBhd2FpdCB0aGlzLnVzZXJFbnRpdHlTZXJ2aWNlLnBhY2sobWUuaWQsIG1lLCB7XG5cdFx0XHRcdHNjaGVtYTogJ01lRGV0YWlsZWQnLFxuXHRcdFx0XHRpbmNsdWRlU2VjcmV0czogdHJ1ZSxcblx0XHRcdH0pO1xuXG5cdFx0XHQvLyBQdWJsaXNoIG1lVXBkYXRlZCBldmVudFxuXHRcdFx0dGhpcy5nbG9iYWxFdmVudFNlcnZpY2UucHVibGlzaE1haW5TdHJlYW0obWUuaWQsICdtZVVwZGF0ZWQnLCBpT2JqKTtcblxuXHRcdFx0aWYgKHBzLmVtYWlsICE9IG51bGwpIHtcblx0XHRcdFx0Y29uc3QgY29kZSA9IHNlY3VyZVJuZHN0cigxNiwgeyBjaGFyczogTF9DSEFSUyB9KTtcblxuXHRcdFx0XHRhd2FpdCB0aGlzLnVzZXJQcm9maWxlc1JlcG9zaXRvcnkudXBkYXRlKG1lLmlkLCB7XG5cdFx0XHRcdFx0ZW1haWxWZXJpZnlDb2RlOiBjb2RlLFxuXHRcdFx0XHR9KTtcblxuXHRcdFx0XHRjb25zdCBsaW5rID0gYCR7dGhpcy5jb25maWcudXJsfS92ZXJpZnktZW1haWwvJHtjb2RlfWA7XG5cblx0XHRcdFx0dGhpcy5lbWFpbFNlcnZpY2Uuc2VuZEVtYWlsKHBzLmVtYWlsLCAnRW1haWwgdmVyaWZpY2F0aW9uJyxcblx0XHRcdFx0XHRgVG8gdmVyaWZ5IGVtYWlsLCBwbGVhc2UgY2xpY2sgdGhpcyBsaW5rOjxicj48YSBocmVmPVwiJHtsaW5rfVwiPiR7bGlua308L2E+YCxcblx0XHRcdFx0XHRgVG8gdmVyaWZ5IGVtYWlsLCBwbGVhc2UgY2xpY2sgdGhpcyBsaW5rOiAke2xpbmt9YCk7XG5cdFx0XHR9XG5cblx0XHRcdHJldHVybiBpT2JqO1xuXHRcdH0pO1xuXHR9XG59XG4iXSwibmFtZXMiOlsiSW5qZWN0IiwiSW5qZWN0YWJsZSIsIm1zIiwiYmNyeXB0IiwiRW5kcG9pbnQiLCJVc2VyRW50aXR5U2VydmljZSIsIkVtYWlsU2VydmljZSIsIkRJIiwiR2xvYmFsRXZlbnRTZXJ2aWNlIiwiTF9DSEFSUyIsInNlY3VyZVJuZHN0ciIsIlVzZXJBdXRoU2VydmljZSIsIkFwaUVycm9yIiwibWV0YSIsInJlcXVpcmVDcmVkZW50aWFsIiwic2VjdXJlIiwibGltaXQiLCJkdXJhdGlvbiIsIm1heCIsImVycm9ycyIsImluY29ycmVjdFBhc3N3b3JkIiwibWVzc2FnZSIsImNvZGUiLCJpZCIsInVuYXZhaWxhYmxlIiwiZW1haWxSZXF1aXJlZCIsInJlcyIsInR5cGUiLCJyZWYiLCJwYXJhbURlZiIsInByb3BlcnRpZXMiLCJwYXNzd29yZCIsImVtYWlsIiwibnVsbGFibGUiLCJ0b2tlbiIsInJlcXVpcmVkIiwiY29uZmlnIiwic2VydmVyU2V0dGluZ3MiLCJ1c2VyUHJvZmlsZXNSZXBvc2l0b3J5IiwidXNlckVudGl0eVNlcnZpY2UiLCJlbWFpbFNlcnZpY2UiLCJ1c2VyQXV0aFNlcnZpY2UiLCJnbG9iYWxFdmVudFNlcnZpY2UiLCJwcyIsIm1lIiwicHJvZmlsZSIsImZpbmRPbmVCeU9yRmFpbCIsInVzZXJJZCIsInR3b0ZhY3RvckVuYWJsZWQiLCJFcnJvciIsInR3b0ZhY3RvckF1dGhlbnRpY2F0ZSIsIl8iLCJwYXNzd29yZE1hdGNoZWQiLCJjb21wYXJlIiwidmFsaWRhdGVFbWFpbEZvckFjY291bnQiLCJhdmFpbGFibGUiLCJlbWFpbFJlcXVpcmVkRm9yU2lnbnVwIiwidXBkYXRlIiwiZW1haWxWZXJpZmllZCIsImVtYWlsVmVyaWZ5Q29kZSIsImlPYmoiLCJwYWNrIiwic2NoZW1hIiwiaW5jbHVkZVNlY3JldHMiLCJwdWJsaXNoTWFpblN0cmVhbSIsImNoYXJzIiwibGluayIsInVybCIsInNlbmRFbWFpbCJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxNQUFNLEVBQUVDLFVBQVUsUUFBUSxpQkFBaUI7QUFDcEQsT0FBT0MsUUFBUSxLQUFLO0FBQ3BCLE9BQU9DLFlBQVksV0FBVztBQUM5QixTQUFTQyxRQUFRLFFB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