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
import * as OTPAuth from "otpauth";
import { DI } from "../di-symbols.js";
import { bindThis } from "../decorators.js";
export class UserAuthService {
    usersRepository;
    userProfilesRepository;
    constructor(usersRepository, userProfilesRepository){
        this.usersRepository = usersRepository;
        this.userProfilesRepository = userProfilesRepository;
    }
    async twoFactorAuthenticate(profile, token) {
        if (profile.twoFactorBackupSecret?.includes(token)) {
            await this.userProfilesRepository.update({
                userId: profile.userId
            }, {
                twoFactorBackupSecret: profile.twoFactorBackupSecret.filter((secret)=>secret !== token)
            });
        } else {
            const delta = OTPAuth.TOTP.validate({
                secret: OTPAuth.Secret.fromBase32(profile.twoFactorSecret),
                digits: 6,
                token,
                window: 5
            });
            if (delta === null) {
                throw new Error('authentication failed');
            }
        }
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiUserProfile === "undefined" ? Object : MiUserProfile,
        String
    ]),
    _ts_metadata("design:returntype", Promise)
], UserAuthService.prototype, "twoFactorAuthenticate", null);
UserAuthService = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.usersRepository)),
    _ts_param(1, Inject(DI.userProfilesRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof UsersRepository === "undefined" ? Object : UsersRepository,
        typeof UserProfilesRepository === "undefined" ? Object : UserProfilesRepository
    ])
], UserAuthService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9jb3JlL1VzZXJBdXRoU2VydmljZS50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0LCBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHsgUXVlcnlGYWlsZWRFcnJvciB9IGZyb20gJ3R5cGVvcm0nO1xuaW1wb3J0ICogYXMgT1RQQXV0aCBmcm9tICdvdHBhdXRoJztcbmltcG9ydCB7IERJIH0gZnJvbSAnQC9kaS1zeW1ib2xzLmpzJztcbmltcG9ydCB0eXBlIHsgTWlVc2VyUHJvZmlsZSwgVXNlclByb2ZpbGVzUmVwb3NpdG9yeSwgVXNlcnNSZXBvc2l0b3J5IH0gZnJvbSAnQC9tb2RlbHMvXy5qcyc7XG5pbXBvcnQgeyBiaW5kVGhpcyB9IGZyb20gJ0AvZGVjb3JhdG9ycy5qcyc7XG5pbXBvcnQgeyBpc0R1cGxpY2F0ZUtleVZhbHVlRXJyb3IgfSBmcm9tICdAL21pc2MvaXMtZHVwbGljYXRlLWtleS12YWx1ZS1lcnJvci5qcyc7XG5pbXBvcnQgdHlwZSB7IE1pTG9jYWxVc2VyIH0gZnJvbSAnQC9tb2RlbHMvVXNlci5qcyc7XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBjbGFzcyBVc2VyQXV0aFNlcnZpY2Uge1xuXHRjb25zdHJ1Y3Rvcihcblx0XHRASW5qZWN0KERJLnVzZXJzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIHVzZXJzUmVwb3NpdG9yeTogVXNlcnNSZXBvc2l0b3J5LFxuXG5cdFx0QEluamVjdChESS51c2VyUHJvZmlsZXNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgdXNlclByb2ZpbGVzUmVwb3NpdG9yeTogVXNlclByb2ZpbGVzUmVwb3NpdG9yeSxcblx0KSB7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIHR3b0ZhY3RvckF1dGhlbnRpY2F0ZShwcm9maWxlOiBNaVVzZXJQcm9maWxlLCB0b2tlbjogc3RyaW5nKTogUHJvbWlzZTx2b2lkPiB7XG5cdFx0aWYgKHByb2ZpbGUudHdvRmFjdG9yQmFja3VwU2VjcmV0Py5pbmNsdWRlcyh0b2tlbikpIHtcblx0XHRcdGF3YWl0IHRoaXMudXNlclByb2ZpbGVzUmVwb3NpdG9yeS51cGRhdGUoeyB1c2VySWQ6IHByb2ZpbGUudXNlcklkIH0sIHtcblx0XHRcdFx0dHdvRmFjdG9yQmFja3VwU2VjcmV0OiBwcm9maWxlLnR3b0ZhY3RvckJhY2t1cFNlY3JldC5maWx0ZXIoKHNlY3JldCkgPT4gc2VjcmV0ICE9PSB0b2tlbiksXG5cdFx0XHR9KTtcblx0XHR9IGVsc2Uge1xuXHRcdFx0Y29uc3QgZGVsdGEgPSBPVFBBdXRoLlRPVFAudmFsaWRhdGUoe1xuXHRcdFx0XHRzZWNyZXQ6IE9UUEF1dGguU2VjcmV0LmZyb21CYXNlMzIocHJvZmlsZS50d29GYWN0b3JTZWNyZXQhKSxcblx0XHRcdFx0ZGlnaXRzOiA2LFxuXHRcdFx0XHR0b2tlbixcblx0XHRcdFx0d2luZG93OiA1LFxuXHRcdFx0fSk7XG5cblx0XHRcdGlmIChkZWx0YSA9PT0gbnVsbCkge1xuXHRcdFx0XHR0aHJvdyBuZXcgRXJyb3IoJ2F1dGhlbnRpY2F0aW9uIGZhaWxlZCcpO1xuXHRcdFx0fVxuXHRcdH1cblx0fVxufVxuIl0sIm5hbWVzIjpbIkluamVjdCIsIkluamVjdGFibGUiLCJPVFBBdXRoIiwiREkiLCJiaW5kVGhpcyIsIlVzZXJBdXRoU2VydmljZSIsInVzZXJzUmVwb3NpdG9yeSIsInVzZXJQcm9maWxlc1JlcG9zaXRvcnkiLCJ0d29GYWN0b3JBdXRoZW50aWNhdGUiLCJwcm9maWxlIiwidG9rZW4iLCJ0d29GYWN0b3JCYWNrdXBTZWNyZXQiLCJpbmNsdWRlcyIsInVwZGF0ZSIsInVzZXJJZCIsImZpbHRlciIsInNlY3JldCIsImRlbHRhIiwiVE9UUCIsInZhbGlkYXRlIiwiU2VjcmV0IiwiZnJvbUJhc2UzMiIsInR3b0ZhY3RvclNlY3JldCIsImRpZ2l0cyIsIndpbmRvdyIsIkVycm9yIl0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLE1BQU0sRUFBRUMsVUFBVSxRQUFRLGlCQUFpQjtBQUVwRCxZQUFZQyxhQUFhLFVBQVU7QUFDbkMsU0FBU0MsRUFBRSxRQUFRLG1CQUFrQjtBQUVyQyxTQUFTQyxRQUFRLFFBQVEsbUJBQWtCO0FBSzNDLE9BQU8sTUFBTUM7OztJQUNaLFlBQ0MsQUFDUUMsZUFBZ0MsRUFFeEMsQUFDUUMsc0JBQThDLENBQ3JEO2FBSk9ELGtCQUFBQTthQUdBQyx5QkFBQUE7SUFFVDtJQUVBLE1BQ2FDLHNCQUFzQkMsT0FBc0IsRUFBRUMsS0FBYSxFQUFpQjtRQUN4RixJQUFJRCxRQUFRRSxxQkFBcUIsRUFBRUMsU0FBU0YsUUFBUTtZQUNuRCxNQUFNLElBQUksQ0FBQ0gsc0JBQXNCLENBQUNNLE1BQU0sQ0FBQztnQkFBRUMsUUFBUUwsUUFBUUssTUFBTTtZQUFDLEdBQUc7Z0JBQ3BFSCx1QkFBdUJGLFFBQVFFLHFCQUFxQixDQUFDSSxNQUFNLENBQUMsQ0FBQ0MsU0FBV0EsV0FBV047WUFDcEY7UUFDRCxPQUFPO1lBQ04sTUFBTU8sUUFBUWYsUUFBUWdCLElBQUksQ0FBQ0MsUUFBUSxDQUFDO2dCQUNuQ0gsUUFBUWQsUUFBUWtCLE1BQU0sQ0FBQ0MsVUFBVSxDQUFDWixRQUFRYSxlQUFlO2dCQUN6REMsUUFBUTtnQkFDUmI7Z0JBQ0FjLFFBQVE7WUFDVDtZQUVBLElBQUlQLFVBQVUsTUFBTTtnQkFDbkIsTUFBTSxJQUFJUSxNQUFNO1lBQ2pCO1FBQ0Q7SUFDRDtBQUNEOzs7Ozs7Ozs7Ozs7MkJBM0JhbkI7MkJBR0FDIn0=