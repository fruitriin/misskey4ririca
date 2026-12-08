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
import { DI } from "../../../../di-symbols.js";
import { UserAuthService } from "../../../../core/UserAuthService.js";
export const meta = {
    requireCredential: true,
    secure: true
};
export const paramDef = {
    type: 'object',
    properties: {
        currentPassword: {
            type: 'string'
        },
        newPassword: {
            type: 'string',
            minLength: 1
        },
        token: {
            type: 'string',
            nullable: true
        }
    },
    required: [
        'currentPassword',
        'newPassword'
    ]
};
export default class _class extends Endpoint {
    userProfilesRepository;
    userAuthService;
    constructor(userProfilesRepository, userAuthService){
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
            const passwordMatched = await bcrypt.compare(ps.currentPassword, profile.password);
            if (!passwordMatched) {
                throw new Error('incorrect password');
            }
            // Generate hash of password
            const salt = await bcrypt.genSalt(8);
            const hash = await bcrypt.hash(ps.newPassword, salt);
            await this.userProfilesRepository.update(me.id, {
                password: hash
            });
        }), this.userProfilesRepository = userProfilesRepository, this.userAuthService = userAuthService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.userProfilesRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof UserProfilesRepository === "undefined" ? Object : UserProfilesRepository,
        typeof UserAuthService === "undefined" ? Object : UserAuthService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9pL2NoYW5nZS1wYXNzd29yZC50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IGJjcnlwdCBmcm9tICdiY3J5cHRqcyc7XG5pbXBvcnQgeyBJbmplY3QsIEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgeyBFbmRwb2ludCB9IGZyb20gJ0Avc2VydmVyL2FwaS9lbmRwb2ludC1iYXNlLmpzJztcbmltcG9ydCB0eXBlIHsgVXNlclByb2ZpbGVzUmVwb3NpdG9yeSB9IGZyb20gJ0AvbW9kZWxzL18uanMnO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuaW1wb3J0IHsgVXNlckF1dGhTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL1VzZXJBdXRoU2VydmljZS5qcyc7XG5cbmV4cG9ydCBjb25zdCBtZXRhID0ge1xuXHRyZXF1aXJlQ3JlZGVudGlhbDogdHJ1ZSxcblxuXHRzZWN1cmU6IHRydWUsXG59IGFzIGNvbnN0O1xuXG5leHBvcnQgY29uc3QgcGFyYW1EZWYgPSB7XG5cdHR5cGU6ICdvYmplY3QnLFxuXHRwcm9wZXJ0aWVzOiB7XG5cdFx0Y3VycmVudFBhc3N3b3JkOiB7IHR5cGU6ICdzdHJpbmcnIH0sXG5cdFx0bmV3UGFzc3dvcmQ6IHsgdHlwZTogJ3N0cmluZycsIG1pbkxlbmd0aDogMSB9LFxuXHRcdHRva2VuOiB7IHR5cGU6ICdzdHJpbmcnLCBudWxsYWJsZTogdHJ1ZSB9LFxuXHR9LFxuXHRyZXF1aXJlZDogWydjdXJyZW50UGFzc3dvcmQnLCAnbmV3UGFzc3dvcmQnXSxcbn0gYXMgY29uc3Q7XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBkZWZhdWx0IGNsYXNzIGV4dGVuZHMgRW5kcG9pbnQ8dHlwZW9mIG1ldGEsIHR5cGVvZiBwYXJhbURlZj4geyAvLyBlc2xpbnQtZGlzYWJsZS1saW5lIGltcG9ydC9uby1kZWZhdWx0LWV4cG9ydFxuXHRjb25zdHJ1Y3Rvcihcblx0XHRASW5qZWN0KERJLnVzZXJQcm9maWxlc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSB1c2VyUHJvZmlsZXNSZXBvc2l0b3J5OiBVc2VyUHJvZmlsZXNSZXBvc2l0b3J5LFxuXG5cdFx0cHJpdmF0ZSB1c2VyQXV0aFNlcnZpY2U6IFVzZXJBdXRoU2VydmljZSxcblx0KSB7XG5cdFx0c3VwZXIobWV0YSwgcGFyYW1EZWYsIGFzeW5jIChwcywgbWUpID0+IHtcblx0XHRcdGNvbnN0IHRva2VuID0gcHMudG9rZW47XG5cdFx0XHRjb25zdCBwcm9maWxlID0gYXdhaXQgdGhpcy51c2VyUHJvZmlsZXNSZXBvc2l0b3J5LmZpbmRPbmVCeU9yRmFpbCh7IHVzZXJJZDogbWUuaWQgfSk7XG5cblx0XHRcdGlmIChwcm9maWxlLnR3b0ZhY3RvckVuYWJsZWQpIHtcblx0XHRcdFx0aWYgKHRva2VuID09IG51bGwpIHtcblx0XHRcdFx0XHR0aHJvdyBuZXcgRXJyb3IoJ2F1dGhlbnRpY2F0aW9uIGZhaWxlZCcpO1xuXHRcdFx0XHR9XG5cblx0XHRcdFx0dHJ5IHtcblx0XHRcdFx0XHRhd2FpdCB0aGlzLnVzZXJBdXRoU2VydmljZS50d29GYWN0b3JBdXRoZW50aWNhdGUocHJvZmlsZSwgdG9rZW4pO1xuXHRcdFx0XHR9IGNhdGNoIChfKSB7XG5cdFx0XHRcdFx0dGhyb3cgbmV3IEVycm9yKCdhdXRoZW50aWNhdGlvbiBmYWlsZWQnKTtcblx0XHRcdFx0fVxuXHRcdFx0fVxuXG5cdFx0XHRjb25zdCBwYXNzd29yZE1hdGNoZWQgPSBhd2FpdCBiY3J5cHQuY29tcGFyZShwcy5jdXJyZW50UGFzc3dvcmQsIHByb2ZpbGUucGFzc3dvcmQhKTtcblxuXHRcdFx0aWYgKCFwYXNzd29yZE1hdGNoZWQpIHtcblx0XHRcdFx0dGhyb3cgbmV3IEVycm9yKCdpbmNvcnJlY3QgcGFzc3dvcmQnKTtcblx0XHRcdH1cblxuXHRcdFx0Ly8gR2VuZXJhdGUgaGFzaCBvZiBwYXNzd29yZFxuXHRcdFx0Y29uc3Qgc2FsdCA9IGF3YWl0IGJjcnlwdC5nZW5TYWx0KDgpO1xuXHRcdFx0Y29uc3QgaGFzaCA9IGF3YWl0IGJjcnlwdC5oYXNoKHBzLm5ld1Bhc3N3b3JkLCBzYWx0KTtcblxuXHRcdFx0YXdhaXQgdGhpcy51c2VyUHJvZmlsZXNSZXBvc2l0b3J5LnVwZGF0ZShtZS5pZCwge1xuXHRcdFx0XHRwYXNzd29yZDogaGFzaCxcblx0XHRcdH0pO1xuXHRcdH0pO1xuXHR9XG59XG4iXSwibmFtZXMiOlsiYmNyeXB0IiwiSW5qZWN0IiwiSW5qZWN0YWJsZSIsIkVuZHBvaW50IiwiREkiLCJVc2VyQXV0aFNlcnZpY2UiLCJtZXRhIiwicmVxdWlyZUNyZWRlbnRpYWwiLCJzZWN1cmUiLCJwYXJhbURlZiIsInR5cGUiLCJwcm9wZXJ0aWVzIiwiY3VycmVudFBhc3N3b3JkIiwibmV3UGFzc3dvcmQiLCJtaW5MZW5ndGgiLCJ0b2tlbiIsIm51bGxhYmxlIiwicmVxdWlyZWQiLCJ1c2VyUHJvZmlsZXNSZXBvc2l0b3J5IiwidXNlckF1dGhTZXJ2aWNlIiwicHMiLCJtZSIsInByb2ZpbGUiLCJmaW5kT25lQnlPckZhaWwiLCJ1c2VySWQiLCJpZCIsInR3b0ZhY3RvckVuYWJsZWQiLCJFcnJvciIsInR3b0ZhY3RvckF1dGhlbnRpY2F0ZSIsIl8iLCJwYXNzd29yZE1hdGNoZWQiLCJjb21wYXJlIiwicGFzc3dvcmQiLCJzYWx0IiwiZ2VuU2FsdCIsImhhc2giLCJ1cGRhdGUiXSwibWFwcGluZ3MiOiI7Ozs7Ozs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsT0FBT0EsWUFBWSxXQUFXO0FBQzlCLFNBQVNDLE1BQU0sRUFBRUMsVUFBVSxRQUFRLGlCQUFpQjtBQUNwRCxTQUFTQyxRQUFRLFFBQVEseUJBQWdDO0FBRXpELFNBQVNDLEVBQUUsUUFBUSw0QkFBa0I7QUFDckMsU0FBU0MsZUFBZSxRQUFRLHNDQUE0QjtBQUU1RCxPQUFPLE1BQU1DLE9BQU87SUFDbkJDLG1CQUFtQjtJQUVuQkMsUUFBUTtBQUNULEVBQVc7QUFFWCxPQUFPLE1BQU1DLFdBQVc7SUFDdkJDLE1BQU07SUFDTkMsWUFBWTtRQUNYQyxpQkFBaUI7WUFBRUYsTUFBTTtRQUFTO1FBQ2xDRyxhQUFhO1lBQUVILE1BQU07WUFBVUksV0FBVztRQUFFO1FBQzVDQyxPQUFPO1lBQUVMLE1BQU07WUFBVU0sVUFBVTtRQUFLO0lBQ3pDO0lBQ0FDLFVBQVU7UUFBQztRQUFtQjtLQUFjO0FBQzdDLEVBQVc7QUFHWCxlQUFlLHFCQUFjZDs7O0lBQzVCLFlBQ0MsQUFDUWUsc0JBQThDLEVBRXRELEFBQVFDLGVBQWdDLENBQ3ZDO1FBQ0QsS0FBSyxDQUFDYixNQUFNRyxVQUFVLE9BQU9XLElBQUlDO1lBQ2hDLE1BQU1OLFFBQVFLLEdBQUdMLEtBQUs7WUFDdEIsTUFBTU8sVUFBVSxNQUFNLElBQUksQ0FBQ0osc0JBQXNCLENBQUNLLGVBQWUsQ0FBQztnQkFBRUMsUUFBUUgsR0FBR0ksRUFBRTtZQUFDO1lBRWxGLElBQUlILFFBQVFJLGdCQUFnQixFQUFFO2dCQUM3QixJQUFJWCxTQUFTLE1BQU07b0JBQ2xCLE1BQU0sSUFBSVksTUFBTTtnQkFDakI7Z0JBRUEsSUFBSTtvQkFDSCxNQUFNLElBQUksQ0FBQ1IsZUFBZSxDQUFDUyxxQkFBcUIsQ0FBQ04sU0FBU1A7Z0JBQzNELEVBQUUsT0FBT2MsR0FBRztvQkFDWCxNQUFNLElBQUlGLE1BQU07Z0JBQ2pCO1lBQ0Q7WUFFQSxNQUFNRyxrQkFBa0IsTUFBTTlCLE9BQU8rQixPQUFPLENBQUNYLEdBQUdSLGVBQWUsRUFBRVUsUUFBUVUsUUFBUTtZQUVqRixJQUFJLENBQUNGLGlCQUFpQjtnQkFDckIsTUFBTSxJQUFJSCxNQUFNO1lBQ2pCO1lBRUEsNEJBQTRCO1lBQzVCLE1BQU1NLE9BQU8sTUFBTWpDLE9BQU9rQyxPQUFPLENBQUM7WUFDbEMsTUFBTUMsT0FBTyxNQUFNbkMsT0FBT21DLElBQUksQ0FBQ2YsR0FBR1AsV0FBVyxFQUFFb0I7WUFFL0MsTUFBTSxJQUFJLENBQUNmLHNCQUFzQixDQUFDa0IsTUFBTSxDQUFDZixHQUFHSSxFQUFFLEVBQUU7Z0JBQy9DTyxVQUFVRztZQUNYO1FBQ0QsU0FqQ1FqQix5QkFBQUEsNkJBRUFDLGtCQUFBQTtJQWdDVDtBQUNEOzs7MkJBcENhRCJ9