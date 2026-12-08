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
import { DI } from "../../../../../di-symbols.js";
import { GlobalEventService } from "../../../../../core/GlobalEventService.js";
import { WebAuthnService } from "../../../../../core/WebAuthnService.js";
import { ApiError } from "../../../error.js";
import { UserAuthService } from "../../../../../core/UserAuthService.js";
export const meta = {
    requireCredential: true,
    secure: true,
    errors: {
        incorrectPassword: {
            message: 'Incorrect password.',
            code: 'INCORRECT_PASSWORD',
            id: '0d7ec6d2-e652-443e-a7bf-9ee9a0cd77b0'
        },
        twoFactorNotEnabled: {
            message: '2fa not enabled.',
            code: 'TWO_FACTOR_NOT_ENABLED',
            id: '798d6847-b1ed-4f9c-b1f9-163c42655995'
        }
    },
    res: {
        type: 'object',
        nullable: false,
        optional: false,
        properties: {
            id: {
                type: 'string'
            },
            name: {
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
        },
        name: {
            type: 'string',
            minLength: 1,
            maxLength: 30
        },
        credential: {
            type: 'object'
        }
    },
    required: [
        'password',
        'name',
        'credential'
    ]
};
export default class _class extends Endpoint {
    userProfilesRepository;
    userSecurityKeysRepository;
    webAuthnService;
    userAuthService;
    userEntityService;
    globalEventService;
    constructor(userProfilesRepository, userSecurityKeysRepository, webAuthnService, userAuthService, userEntityService, globalEventService){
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
            if (!profile.twoFactorEnabled) {
                throw new ApiError(meta.errors.twoFactorNotEnabled);
            }
            const keyInfo = await this.webAuthnService.verifyRegistration(me.id, ps.credential);
            const keyId = keyInfo.credentialID;
            await this.userSecurityKeysRepository.insert({
                id: keyId,
                userId: me.id,
                name: ps.name,
                publicKey: Buffer.from(keyInfo.credentialPublicKey).toString('base64url'),
                counter: keyInfo.counter,
                credentialDeviceType: keyInfo.credentialDeviceType,
                credentialBackedUp: keyInfo.credentialBackedUp,
                transports: keyInfo.transports
            });
            // Publish meUpdated event
            this.globalEventService.publishMainStream(me.id, 'meUpdated', await this.userEntityService.pack(me.id, me, {
                schema: 'MeDetailed',
                includeSecrets: true
            }));
            return {
                id: keyId,
                name: ps.name
            };
        }), this.userProfilesRepository = userProfilesRepository, this.userSecurityKeysRepository = userSecurityKeysRepository, this.webAuthnService = webAuthnService, this.userAuthService = userAuthService, this.userEntityService = userEntityService, this.globalEventService = globalEventService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.userProfilesRepository)),
    _ts_param(1, Inject(DI.userSecurityKeysRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof UserProfilesRepository === "undefined" ? Object : UserProfilesRepository,
        typeof UserSecurityKeysRepository === "undefined" ? Object : UserSecurityKeysRepository,
        typeof WebAuthnService === "undefined" ? Object : WebAuthnService,
        typeof UserAuthService === "undefined" ? Object : UserAuthService,
        typeof UserEntityService === "undefined" ? Object : UserEntityService,
        typeof GlobalEventService === "undefined" ? Object : GlobalEventService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9pLzJmYS9rZXktZG9uZS50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IGJjcnlwdCBmcm9tICdiY3J5cHRqcyc7XG5pbXBvcnQgeyBJbmplY3QsIEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgeyBFbmRwb2ludCB9IGZyb20gJ0Avc2VydmVyL2FwaS9lbmRwb2ludC1iYXNlLmpzJztcbmltcG9ydCB7IFVzZXJFbnRpdHlTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL2VudGl0aWVzL1VzZXJFbnRpdHlTZXJ2aWNlLmpzJztcbmltcG9ydCB7IERJIH0gZnJvbSAnQC9kaS1zeW1ib2xzLmpzJztcbmltcG9ydCB7IEdsb2JhbEV2ZW50U2VydmljZSB9IGZyb20gJ0AvY29yZS9HbG9iYWxFdmVudFNlcnZpY2UuanMnO1xuaW1wb3J0IHR5cGUgeyBVc2VyUHJvZmlsZXNSZXBvc2l0b3J5LCBVc2VyU2VjdXJpdHlLZXlzUmVwb3NpdG9yeSB9IGZyb20gJ0AvbW9kZWxzL18uanMnO1xuaW1wb3J0IHsgV2ViQXV0aG5TZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL1dlYkF1dGhuU2VydmljZS5qcyc7XG5pbXBvcnQgeyBBcGlFcnJvciB9IGZyb20gJ0Avc2VydmVyL2FwaS9lcnJvci5qcyc7XG5pbXBvcnQgeyBVc2VyQXV0aFNlcnZpY2UgfSBmcm9tICdAL2NvcmUvVXNlckF1dGhTZXJ2aWNlLmpzJztcblxuZXhwb3J0IGNvbnN0IG1ldGEgPSB7XG5cdHJlcXVpcmVDcmVkZW50aWFsOiB0cnVlLFxuXG5cdHNlY3VyZTogdHJ1ZSxcblxuXHRlcnJvcnM6IHtcblx0XHRpbmNvcnJlY3RQYXNzd29yZDoge1xuXHRcdFx0bWVzc2FnZTogJ0luY29ycmVjdCBwYXNzd29yZC4nLFxuXHRcdFx0Y29kZTogJ0lOQ09SUkVDVF9QQVNTV09SRCcsXG5cdFx0XHRpZDogJzBkN2VjNmQyLWU2NTItNDQzZS1hN2JmLTllZTlhMGNkNzdiMCcsXG5cdFx0fSxcblxuXHRcdHR3b0ZhY3Rvck5vdEVuYWJsZWQ6IHtcblx0XHRcdG1lc3NhZ2U6ICcyZmEgbm90IGVuYWJsZWQuJyxcblx0XHRcdGNvZGU6ICdUV09fRkFDVE9SX05PVF9FTkFCTEVEJyxcblx0XHRcdGlkOiAnNzk4ZDY4NDctYjFlZC00ZjljLWIxZjktMTYzYzQyNjU1OTk1Jyxcblx0XHR9LFxuXHR9LFxuXG5cdHJlczoge1xuXHRcdHR5cGU6ICdvYmplY3QnLFxuXHRcdG51bGxhYmxlOiBmYWxzZSxcblx0XHRvcHRpb25hbDogZmFsc2UsXG5cdFx0cHJvcGVydGllczoge1xuXHRcdFx0aWQ6IHsgdHlwZTogJ3N0cmluZycgfSxcblx0XHRcdG5hbWU6IHsgdHlwZTogJ3N0cmluZycgfSxcblx0XHR9LFxuXHR9LFxufSBhcyBjb25zdDtcblxuZXhwb3J0IGNvbnN0IHBhcmFtRGVmID0ge1xuXHR0eXBlOiAnb2JqZWN0Jyxcblx0cHJvcGVydGllczoge1xuXHRcdHBhc3N3b3JkOiB7IHR5cGU6ICdzdHJpbmcnIH0sXG5cdFx0dG9rZW46IHsgdHlwZTogJ3N0cmluZycsIG51bGxhYmxlOiB0cnVlIH0sXG5cdFx0bmFtZTogeyB0eXBlOiAnc3RyaW5nJywgbWluTGVuZ3RoOiAxLCBtYXhMZW5ndGg6IDMwIH0sXG5cdFx0Y3JlZGVudGlhbDogeyB0eXBlOiAnb2JqZWN0JyB9LFxuXHR9LFxuXHRyZXF1aXJlZDogWydwYXNzd29yZCcsICduYW1lJywgJ2NyZWRlbnRpYWwnXSxcbn0gYXMgY29uc3Q7XG5cbi8vIGVzbGludC1kaXNhYmxlLW5leHQtbGluZSBpbXBvcnQvbm8tZGVmYXVsdC1leHBvcnRcbkBJbmplY3RhYmxlKClcbmV4cG9ydCBkZWZhdWx0IGNsYXNzIGV4dGVuZHMgRW5kcG9pbnQ8dHlwZW9mIG1ldGEsIHR5cGVvZiBwYXJhbURlZj4ge1xuXHRjb25zdHJ1Y3Rvcihcblx0XHRASW5qZWN0KERJLnVzZXJQcm9maWxlc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSB1c2VyUHJvZmlsZXNSZXBvc2l0b3J5OiBVc2VyUHJvZmlsZXNSZXBvc2l0b3J5LFxuXG5cdFx0QEluamVjdChESS51c2VyU2VjdXJpdHlLZXlzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIHVzZXJTZWN1cml0eUtleXNSZXBvc2l0b3J5OiBVc2VyU2VjdXJpdHlLZXlzUmVwb3NpdG9yeSxcblxuXHRcdHByaXZhdGUgd2ViQXV0aG5TZXJ2aWNlOiBXZWJBdXRoblNlcnZpY2UsXG5cdFx0cHJpdmF0ZSB1c2VyQXV0aFNlcnZpY2U6IFVzZXJBdXRoU2VydmljZSxcblx0XHRwcml2YXRlIHVzZXJFbnRpdHlTZXJ2aWNlOiBVc2VyRW50aXR5U2VydmljZSxcblx0XHRwcml2YXRlIGdsb2JhbEV2ZW50U2VydmljZTogR2xvYmFsRXZlbnRTZXJ2aWNlLFxuXHQpIHtcblx0XHRzdXBlcihtZXRhLCBwYXJhbURlZiwgYXN5bmMgKHBzLCBtZSkgPT4ge1xuXHRcdFx0Y29uc3QgdG9rZW4gPSBwcy50b2tlbjtcblx0XHRcdGNvbnN0IHByb2ZpbGUgPSBhd2FpdCB0aGlzLnVzZXJQcm9maWxlc1JlcG9zaXRvcnkuZmluZE9uZUJ5T3JGYWlsKHsgdXNlcklkOiBtZS5pZCB9KTtcblxuXHRcdFx0aWYgKHByb2ZpbGUudHdvRmFjdG9yRW5hYmxlZCkge1xuXHRcdFx0XHRpZiAodG9rZW4gPT0gbnVsbCkge1xuXHRcdFx0XHRcdHRocm93IG5ldyBFcnJvcignYXV0aGVudGljYXRpb24gZmFpbGVkJyk7XG5cdFx0XHRcdH1cblxuXHRcdFx0XHR0cnkge1xuXHRcdFx0XHRcdGF3YWl0IHRoaXMudXNlckF1dGhTZXJ2aWNlLnR3b0ZhY3RvckF1dGhlbnRpY2F0ZShwcm9maWxlLCB0b2tlbik7XG5cdFx0XHRcdH0gY2F0Y2ggKF8pIHtcblx0XHRcdFx0XHR0aHJvdyBuZXcgRXJyb3IoJ2F1dGhlbnRpY2F0aW9uIGZhaWxlZCcpO1xuXHRcdFx0XHR9XG5cdFx0XHR9XG5cblx0XHRcdGNvbnN0IHBhc3N3b3JkTWF0Y2hlZCA9IGF3YWl0IGJjcnlwdC5jb21wYXJlKHBzLnBhc3N3b3JkLCBwcm9maWxlLnBhc3N3b3JkID8/ICcnKTtcblx0XHRcdGlmICghcGFzc3dvcmRNYXRjaGVkKSB7XG5cdFx0XHRcdHRocm93IG5ldyBBcGlFcnJvcihtZXRhLmVycm9ycy5pbmNvcnJlY3RQYXNzd29yZCk7XG5cdFx0XHR9XG5cblx0XHRcdGlmICghcHJvZmlsZS50d29GYWN0b3JFbmFibGVkKSB7XG5cdFx0XHRcdHRocm93IG5ldyBBcGlFcnJvcihtZXRhLmVycm9ycy50d29GYWN0b3JOb3RFbmFibGVkKTtcblx0XHRcdH1cblxuXHRcdFx0Y29uc3Qga2V5SW5mbyA9IGF3YWl0IHRoaXMud2ViQXV0aG5TZXJ2aWNlLnZlcmlmeVJlZ2lzdHJhdGlvbihtZS5pZCwgcHMuY3JlZGVudGlhbCk7XG5cdFx0XHRjb25zdCBrZXlJZCA9IGtleUluZm8uY3JlZGVudGlhbElEO1xuXG5cdFx0XHRhd2FpdCB0aGlzLnVzZXJTZWN1cml0eUtleXNSZXBvc2l0b3J5Lmluc2VydCh7XG5cdFx0XHRcdGlkOiBrZXlJZCxcblx0XHRcdFx0dXNlcklkOiBtZS5pZCxcblx0XHRcdFx0bmFtZTogcHMubmFtZSxcblx0XHRcdFx0cHVibGljS2V5OiBCdWZmZXIuZnJvbShrZXlJbmZvLmNyZWRlbnRpYWxQdWJsaWNLZXkpLnRvU3RyaW5nKCdiYXNlNjR1cmwnKSxcblx0XHRcdFx0Y291bnRlcjoga2V5SW5mby5jb3VudGVyLFxuXHRcdFx0XHRjcmVkZW50aWFsRGV2aWNlVHlwZToga2V5SW5mby5jcmVkZW50aWFsRGV2aWNlVHlwZSxcblx0XHRcdFx0Y3JlZGVudGlhbEJhY2tlZFVwOiBrZXlJbmZvLmNyZWRlbnRpYWxCYWNrZWRVcCxcblx0XHRcdFx0dHJhbnNwb3J0czoga2V5SW5mby50cmFuc3BvcnRzLFxuXHRcdFx0fSk7XG5cblx0XHRcdC8vIFB1Ymxpc2ggbWVVcGRhdGVkIGV2ZW50XG5cdFx0XHR0aGlzLmdsb2JhbEV2ZW50U2VydmljZS5wdWJsaXNoTWFpblN0cmVhbShtZS5pZCwgJ21lVXBkYXRlZCcsIGF3YWl0IHRoaXMudXNlckVudGl0eVNlcnZpY2UucGFjayhtZS5pZCwgbWUsIHtcblx0XHRcdFx0c2NoZW1hOiAnTWVEZXRhaWxlZCcsXG5cdFx0XHRcdGluY2x1ZGVTZWNyZXRzOiB0cnVlLFxuXHRcdFx0fSkpO1xuXG5cdFx0XHRyZXR1cm4ge1xuXHRcdFx0XHRpZDoga2V5SWQsXG5cdFx0XHRcdG5hbWU6IHBzLm5hbWUsXG5cdFx0XHR9O1xuXHRcdH0pO1xuXHR9XG59XG4iXSwibmFtZXMiOlsiYmNyeXB0IiwiSW5qZWN0IiwiSW5qZWN0YWJsZSIsIkVuZHBvaW50IiwiVXNlckVudGl0eVNlcnZpY2UiLCJESSIsIkdsb2JhbEV2ZW50U2VydmljZSIsIldlYkF1dGhuU2VydmljZSIsIkFwaUVycm9yIiwiVXNlckF1dGhTZXJ2aWNlIiwibWV0YSIsInJlcXVpcmVDcmVkZW50aWFsIiwic2VjdXJlIiwiZXJyb3JzIiwiaW5jb3JyZWN0UGFzc3dvcmQiLCJtZXNzYWdlIiwiY29kZSIsImlkIiwidHdvRmFjdG9yTm90RW5hYmxlZCIsInJlcyIsInR5cGUiLCJudWxsYWJsZSIsIm9wdGlvbmFsIiwicHJvcGVydGllcyIsIm5hbWUiLCJwYXJhbURlZiIsInBhc3N3b3JkIiwidG9rZW4iLCJtaW5MZW5ndGgiLCJtYXhMZW5ndGgiLCJjcmVkZW50aWFsIiwicmVxdWlyZWQiLCJ1c2VyUHJvZmlsZXNSZXBvc2l0b3J5IiwidXNlclNlY3VyaXR5S2V5c1JlcG9zaXRvcnkiLCJ3ZWJBdXRoblNlcnZpY2UiLCJ1c2VyQXV0aFNlcnZpY2UiLCJ1c2VyRW50aXR5U2VydmljZSIsImdsb2JhbEV2ZW50U2VydmljZSIsInBzIiwibWUiLCJwcm9maWxlIiwiZmluZE9uZUJ5T3JGYWlsIiwidXNlcklkIiwidHdvRmFjdG9yRW5hYmxlZCIsIkVycm9yIiwidHdvRmFjdG9yQXV0aGVudGljYXRlIiwiXyIsInBhc3N3b3JkTWF0Y2hlZCIsImNvbXBhcmUiLCJrZXlJbmZvIiwidmVyaWZ5UmVnaXN0cmF0aW9uIiwia2V5SWQiLCJjcmVkZW50aWFsSUQiLCJpbnNlcnQiLCJwdWJsaWNLZXkiLCJCdWZmZXIiLCJmcm9tIiwiY3JlZGVudGlhbFB1YmxpY0tleSIsInRvU3RyaW5nIiwiY291bnRlciIsImNyZWRlbnRpYWxEZXZpY2VUeXBlIiwiY3JlZGVudGlhbEJhY2tlZFVwIiwidHJhbnNwb3J0cyIsInB1Ymxpc2hNYWluU3RyZWFtIiwicGFjayIsInNjaGVtYSIsImluY2x1ZGVTZWNyZXRzIl0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELE9BQU9BLFlBQVksV0FBVztBQUM5QixTQUFTQyxNQUFNLEVBQUVDLFVBQVUsUUFBUSxpQkFBaUI7QUFDcEQsU0FBU0MsUUFBUSxRQUFRLDRCQUFnQztBQUN6RCxTQUFTQyxpQkFBaUIsUUFBUSxvREFBdUM7QUFDekUsU0FBU0MsRUFBRSxRQUFRLCtCQUFrQjtBQUNyQyxTQUFTQyxrQkFBa0IsUUFBUSw0Q0FBK0I7QUFFbEUsU0FBU0MsZUFBZSxRQUFRLHlDQUE0QjtBQUM1RCxTQUFTQyxRQUFRLFFBQVEsb0JBQXdCO0FBQ2pELFNBQVNDLGVBQWUsUUFBUSx5Q0FBNEI7QUFFNUQsT0FBTyxNQUFNQyxPQUFPO0lBQ25CQyxtQkFBbUI7SUFFbkJDLFFBQVE7SUFFUkMsUUFBUTtRQUNQQyxtQkFBbUI7WUFDbEJDLFNBQVM7WUFDVEMsTUFBTTtZQUNOQyxJQUFJO1FBQ0w7UUFFQUMscUJBQXFCO1lBQ3BCSCxTQUFTO1lBQ1RDLE1BQU07WUFDTkMsSUFBSTtRQUNMO0lBQ0Q7SUFFQUUsS0FBSztRQUNKQyxNQUFNO1FBQ05DLFVBQVU7UUFDVkMsVUFBVTtRQUNWQyxZQUFZO1lBQ1hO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