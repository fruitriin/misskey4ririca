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
            id: '141c598d-a825-44c8-9173-cfb9d92be493'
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
        credentialId: {
            type: 'string'
        }
    },
    required: [
        'password',
        'credentialId'
    ]
};
export default class _class extends Endpoint {
    userSecurityKeysRepository;
    userProfilesRepository;
    userEntityService;
    userAuthService;
    globalEventService;
    constructor(userSecurityKeysRepository, userProfilesRepository, userEntityService, userAuthService, globalEventService){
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
            // Make sure we only delete the user's own creds
            await this.userSecurityKeysRepository.delete({
                userId: me.id,
                id: ps.credentialId
            });
            // 使われているキーがなくなったらパスワードレスログインをやめる
            const keyCount = await this.userSecurityKeysRepository.count({
                where: {
                    userId: me.id
                },
                select: {
                    id: true,
                    name: true,
                    lastUsed: true
                }
            });
            if (keyCount === 0) {
                await this.userProfilesRepository.update(me.id, {
                    usePasswordLessLogin: false
                });
            }
            // Publish meUpdated event
            this.globalEventService.publishMainStream(me.id, 'meUpdated', await this.userEntityService.pack(me.id, me, {
                schema: 'MeDetailed',
                includeSecrets: true
            }));
            return {};
        }), this.userSecurityKeysRepository = userSecurityKeysRepository, this.userProfilesRepository = userProfilesRepository, this.userEntityService = userEntityService, this.userAuthService = userAuthService, this.globalEventService = globalEventService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.userSecurityKeysRepository)),
    _ts_param(1, Inject(DI.userProfilesRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof UserSecurityKeysRepository === "undefined" ? Object : UserSecurityKeysRepository,
        typeof UserProfilesRepository === "undefined" ? Object : UserProfilesRepository,
        typeof UserEntityService === "undefined" ? Object : UserEntityService,
        typeof UserAuthService === "undefined" ? Object : UserAuthService,
        typeof GlobalEventService === "undefined" ? Object : GlobalEventService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9pLzJmYS9yZW1vdmUta2V5LnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgYmNyeXB0IGZyb20gJ2JjcnlwdGpzJztcbmltcG9ydCB7IEluamVjdCwgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB7IEVuZHBvaW50IH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL2VuZHBvaW50LWJhc2UuanMnO1xuaW1wb3J0IHR5cGUgeyBVc2VyUHJvZmlsZXNSZXBvc2l0b3J5LCBVc2VyU2VjdXJpdHlLZXlzUmVwb3NpdG9yeSB9IGZyb20gJ0AvbW9kZWxzL18uanMnO1xuaW1wb3J0IHsgVXNlckVudGl0eVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvZW50aXRpZXMvVXNlckVudGl0eVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgR2xvYmFsRXZlbnRTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL0dsb2JhbEV2ZW50U2VydmljZS5qcyc7XG5pbXBvcnQgeyBESSB9IGZyb20gJ0AvZGktc3ltYm9scy5qcyc7XG5pbXBvcnQgeyBBcGlFcnJvciB9IGZyb20gJ0Avc2VydmVyL2FwaS9lcnJvci5qcyc7XG5pbXBvcnQgeyBVc2VyQXV0aFNlcnZpY2UgfSBmcm9tICdAL2NvcmUvVXNlckF1dGhTZXJ2aWNlLmpzJztcblxuZXhwb3J0IGNvbnN0IG1ldGEgPSB7XG5cdHJlcXVpcmVDcmVkZW50aWFsOiB0cnVlLFxuXG5cdHNlY3VyZTogdHJ1ZSxcblxuXHRlcnJvcnM6IHtcblx0XHRpbmNvcnJlY3RQYXNzd29yZDoge1xuXHRcdFx0bWVzc2FnZTogJ0luY29ycmVjdCBwYXNzd29yZC4nLFxuXHRcdFx0Y29kZTogJ0lOQ09SUkVDVF9QQVNTV09SRCcsXG5cdFx0XHRpZDogJzE0MWM1OThkLWE4MjUtNDRjOC05MTczLWNmYjlkOTJiZTQ5MycsXG5cdFx0fSxcblx0fSxcbn0gYXMgY29uc3Q7XG5cbmV4cG9ydCBjb25zdCBwYXJhbURlZiA9IHtcblx0dHlwZTogJ29iamVjdCcsXG5cdHByb3BlcnRpZXM6IHtcblx0XHRwYXNzd29yZDogeyB0eXBlOiAnc3RyaW5nJyB9LFxuXHRcdHRva2VuOiB7IHR5cGU6ICdzdHJpbmcnLCBudWxsYWJsZTogdHJ1ZSB9LFxuXHRcdGNyZWRlbnRpYWxJZDogeyB0eXBlOiAnc3RyaW5nJyB9LFxuXHR9LFxuXHRyZXF1aXJlZDogWydwYXNzd29yZCcsICdjcmVkZW50aWFsSWQnXSxcbn0gYXMgY29uc3Q7XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBkZWZhdWx0IGNsYXNzIGV4dGVuZHMgRW5kcG9pbnQ8dHlwZW9mIG1ldGEsIHR5cGVvZiBwYXJhbURlZj4geyAvLyBlc2xpbnQtZGlzYWJsZS1saW5lIGltcG9ydC9uby1kZWZhdWx0LWV4cG9ydFxuXHRjb25zdHJ1Y3Rvcihcblx0XHRASW5qZWN0KERJLnVzZXJTZWN1cml0eUtleXNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgdXNlclNlY3VyaXR5S2V5c1JlcG9zaXRvcnk6IFVzZXJTZWN1cml0eUtleXNSZXBvc2l0b3J5LFxuXG5cdFx0QEluamVjdChESS51c2VyUHJvZmlsZXNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgdXNlclByb2ZpbGVzUmVwb3NpdG9yeTogVXNlclByb2ZpbGVzUmVwb3NpdG9yeSxcblxuXHRcdHByaXZhdGUgdXNlckVudGl0eVNlcnZpY2U6IFVzZXJFbnRpdHlTZXJ2aWNlLFxuXHRcdHByaXZhdGUgdXNlckF1dGhTZXJ2aWNlOiBVc2VyQXV0aFNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBnbG9iYWxFdmVudFNlcnZpY2U6IEdsb2JhbEV2ZW50U2VydmljZSxcblx0KSB7XG5cdFx0c3VwZXIobWV0YSwgcGFyYW1EZWYsIGFzeW5jIChwcywgbWUpID0+IHtcblx0XHRcdGNvbnN0IHRva2VuID0gcHMudG9rZW47XG5cdFx0XHRjb25zdCBwcm9maWxlID0gYXdhaXQgdGhpcy51c2VyUHJvZmlsZXNSZXBvc2l0b3J5LmZpbmRPbmVCeU9yRmFpbCh7IHVzZXJJZDogbWUuaWQgfSk7XG5cblx0XHRcdGlmIChwcm9maWxlLnR3b0ZhY3RvckVuYWJsZWQpIHtcblx0XHRcdFx0aWYgKHRva2VuID09IG51bGwpIHtcblx0XHRcdFx0XHR0aHJvdyBuZXcgRXJyb3IoJ2F1dGhlbnRpY2F0aW9uIGZhaWxlZCcpO1xuXHRcdFx0XHR9XG5cblx0XHRcdFx0dHJ5IHtcblx0XHRcdFx0XHRhd2FpdCB0aGlzLnVzZXJBdXRoU2VydmljZS50d29GYWN0b3JBdXRoZW50aWNhdGUocHJvZmlsZSwgdG9rZW4pO1xuXHRcdFx0XHR9IGNhdGNoIChfKSB7XG5cdFx0XHRcdFx0dGhyb3cgbmV3IEVycm9yKCdhdXRoZW50aWNhdGlvbiBmYWlsZWQnKTtcblx0XHRcdFx0fVxuXHRcdFx0fVxuXG5cdFx0XHRjb25zdCBwYXNzd29yZE1hdGNoZWQgPSBhd2FpdCBiY3J5cHQuY29tcGFyZShwcy5wYXNzd29yZCwgcHJvZmlsZS5wYXNzd29yZCA/PyAnJyk7XG5cdFx0XHRpZiAoIXBhc3N3b3JkTWF0Y2hlZCkge1xuXHRcdFx0XHR0aHJvdyBuZXcgQXBpRXJyb3IobWV0YS5lcnJvcnMuaW5jb3JyZWN0UGFzc3dvcmQpO1xuXHRcdFx0fVxuXG5cdFx0XHQvLyBNYWtlIHN1cmUgd2Ugb25seSBkZWxldGUgdGhlIHVzZXIncyBvd24gY3JlZHNcblx0XHRcdGF3YWl0IHRoaXMudXNlclNlY3VyaXR5S2V5c1JlcG9zaXRvcnkuZGVsZXRlKHtcblx0XHRcdFx0dXNlcklkOiBtZS5pZCxcblx0XHRcdFx0aWQ6IHBzLmNyZWRlbnRpYWxJZCxcblx0XHRcdH0pO1xuXG5cdFx0XHQvLyDkvb/jgo/jgozjgabjgYTjgovjgq3jg7zjgYzjgarjgY/jgarjgaPjgZ/jgonjg5Hjgrnjg6/jg7zjg4njg6zjgrnjg63jgrDjgqTjg7PjgpLjgoTjgoHjgotcblx0XHRcdGNvbnN0IGtleUNvdW50ID0gYXdhaXQgdGhpcy51c2VyU2VjdXJpdHlLZXlzUmVwb3NpdG9yeS5jb3VudCh7XG5cdFx0XHRcdHdoZXJlOiB7XG5cdFx0XHRcdFx0dXNlcklkOiBtZS5pZCxcblx0XHRcdFx0fSxcblx0XHRcdFx0c2VsZWN0OiB7XG5cdFx0XHRcdFx0aWQ6IHRydWUsXG5cdFx0XHRcdFx0bmFtZTogdHJ1ZSxcblx0XHRcdFx0XHRsYXN0VXNlZDogdHJ1ZSxcblx0XHRcdFx0fSxcblx0XHRcdH0pO1xuXG5cdFx0XHRpZiAoa2V5Q291bnQgPT09IDApIHtcblx0XHRcdFx0YXdhaXQgdGhpcy51c2VyUHJvZmlsZXNSZXBvc2l0b3J5LnVwZGF0ZShtZS5pZCwge1xuXHRcdFx0XHRcdHVzZVBhc3N3b3JkTGVzc0xvZ2luOiBmYWxzZSxcblx0XHRcdFx0fSk7XG5cdFx0XHR9XG5cblx0XHRcdC8vIFB1Ymxpc2ggbWVVcGRhdGVkIGV2ZW50XG5cdFx0XHR0aGlzLmdsb2JhbEV2ZW50U2VydmljZS5wdWJsaXNoTWFpblN0cmVhbShtZS5pZCwgJ21lVXBkYXRlZCcsIGF3YWl0IHRoaXMudXNlckVudGl0eVNlcnZpY2UucGFjayhtZS5pZCwgbWUsIHtcblx0XHRcdFx0c2NoZW1hOiAnTWVEZXRhaWxlZCcsXG5cdFx0XHRcdGluY2x1ZGVTZWNyZXRzOiB0cnVlLFxuXHRcdFx0fSkpO1xuXG5cdFx0XHRyZXR1cm4ge307XG5cdFx0fSk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJiY3J5cHQiLCJJbmplY3QiLCJJbmplY3RhYmxlIiwiRW5kcG9pbnQiLCJVc2VyRW50aXR5U2VydmljZSIsIkdsb2JhbEV2ZW50U2VydmljZSIsIkRJIiwiQXBpRXJyb3IiLCJVc2VyQXV0aFNlcnZpY2UiLCJtZXRhIiwicmVxdWlyZUNyZWRlbnRpYWwiLCJzZWN1cmUiLCJlcnJvcnMiLCJpbmNvcnJlY3RQYXNzd29yZCIsIm1lc3NhZ2UiLCJjb2RlIiwiaWQiLCJwYXJhbURlZiIsInR5cGUiLCJwcm9wZXJ0aWVzIiwicGFzc3dvcmQiLCJ0b2tlbiIsIm51bGxhYmxlIiwiY3JlZGVudGlhbElkIiwicmVxdWlyZWQiLCJ1c2VyU2VjdXJpdHlLZXlzUmVwb3NpdG9yeSIsInVzZXJQcm9maWxlc1JlcG9zaXRvcnkiLCJ1c2VyRW50aXR5U2VydmljZSIsInVzZXJBdXRoU2VydmljZSIsImdsb2JhbEV2ZW50U2VydmljZSIsInBzIiwibWUiLCJwcm9maWxlIiwiZmluZE9uZUJ5T3JGYWlsIiwidXNlcklkIiwidHdvRmFjdG9yRW5hYmxlZCIsIkVycm9yIiwidHdvRmFjdG9yQXV0aGVudGljYXRlIiwiXyIsInBhc3N3b3JkTWF0Y2hlZCIsImNvbXBhcmUiLCJkZWxldGUiLCJrZXlDb3VudCIsImNvdW50Iiwid2hlcmUiLCJzZWxlY3QiLCJuYW1lIiwibGFzdFVzZWQiLCJ1cGRhdGUiLCJ1c2VQYXNzd29yZExlc3NMb2dpbiIsInB1Ymxpc2hNYWluU3RyZWFtIiwicGFjayIsInNjaGVtYSIsImluY2x1ZGVTZWNyZXRzIl0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELE9BQU9BLFlBQVksV0FBVztBQUM5QixTQUFTQyxNQUFNLEVBQUVDLFVBQVUsUUFBUSxpQkFBaUI7QUFDcEQsU0FBU0MsUUFBUSxRQUFRLDRCQUFnQztBQUV6RCxTQUFTQyxpQkFBaUIsUUFBUSxvREFBdUM7QUFDekUsU0FBU0Msa0JBQWtCLFFBQVEsNENBQStCO0FBQ2xFLFNBQVNDLEVBQUUsUUFBUSwrQkFBa0I7QUFDckMsU0FBU0MsUUFBUSxRQUFRLG9CQUF3QjtBQUNqRCxTQUFTQyxlQUFlLFFBQVEseUNBQTRCO0FBRTVELE9BQU8sTUFBTUMsT0FBTztJQUNuQkMsbUJBQW1CO0lBRW5CQyxRQUFRO0lBRVJDLFFBQVE7UUFDUEMsbUJBQW1CO1lBQ2xCQyxTQUFTO1lBQ1RDLE1BQU07WUFDTkMsSUFBSTtRQUNMO0lBQ0Q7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