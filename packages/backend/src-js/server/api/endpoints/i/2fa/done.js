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
 */ import * as OTPAuth from "otpauth";
import { Inject, Injectable } from "@nestjs/common";
import { Endpoint } from "../../../endpoint-base.js";
import { UserEntityService } from "../../../../../core/entities/UserEntityService.js";
import { GlobalEventService } from "../../../../../core/GlobalEventService.js";
import { DI } from "../../../../../di-symbols.js";
export const meta = {
    requireCredential: true,
    secure: true,
    res: {
        type: 'object',
        properties: {
            backupCodes: {
                type: 'array',
                optional: false,
                items: {
                    type: 'string'
                }
            }
        }
    }
};
export const paramDef = {
    type: 'object',
    properties: {
        token: {
            type: 'string'
        }
    },
    required: [
        'token'
    ]
};
export default class _class extends Endpoint {
    userProfilesRepository;
    userEntityService;
    globalEventService;
    constructor(userProfilesRepository, userEntityService, globalEventService){
        super(meta, paramDef, async (ps, me)=>{
            const token = ps.token.replace(/\s/g, '');
            const profile = await this.userProfilesRepository.findOneByOrFail({
                userId: me.id
            });
            if (profile.twoFactorTempSecret == null) {
                throw new Error('二段階認証の設定が開始されていません');
            }
            const delta = OTPAuth.TOTP.validate({
                secret: OTPAuth.Secret.fromBase32(profile.twoFactorTempSecret),
                digits: 6,
                token,
                window: 5
            });
            if (delta === null) {
                throw new Error('not verified');
            }
            const backupCodes = Array.from({
                length: 5
            }, ()=>new OTPAuth.Secret().base32);
            await this.userProfilesRepository.update(me.id, {
                twoFactorSecret: profile.twoFactorTempSecret,
                twoFactorBackupSecret: backupCodes,
                twoFactorEnabled: true
            });
            // Publish meUpdated event
            this.globalEventService.publishMainStream(me.id, 'meUpdated', await this.userEntityService.pack(me.id, me, {
                schema: 'MeDetailed',
                includeSecrets: true
            }));
            return {
                backupCodes: backupCodes
            };
        }), this.userProfilesRepository = userProfilesRepository, this.userEntityService = userEntityService, this.globalEventService = globalEventService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.userProfilesRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof UserProfilesRepository === "undefined" ? Object : UserProfilesRepository,
        typeof UserEntityService === "undefined" ? Object : UserEntityService,
        typeof GlobalEventService === "undefined" ? Object : GlobalEventService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9pLzJmYS9kb25lLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgKiBhcyBPVFBBdXRoIGZyb20gJ290cGF1dGgnO1xuaW1wb3J0IHsgSW5qZWN0LCBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHsgRW5kcG9pbnQgfSBmcm9tICdAL3NlcnZlci9hcGkvZW5kcG9pbnQtYmFzZS5qcyc7XG5pbXBvcnQgeyBVc2VyRW50aXR5U2VydmljZSB9IGZyb20gJ0AvY29yZS9lbnRpdGllcy9Vc2VyRW50aXR5U2VydmljZS5qcyc7XG5pbXBvcnQgdHlwZSB7IFVzZXJQcm9maWxlc1JlcG9zaXRvcnkgfSBmcm9tICdAL21vZGVscy9fLmpzJztcbmltcG9ydCB7IEdsb2JhbEV2ZW50U2VydmljZSB9IGZyb20gJ0AvY29yZS9HbG9iYWxFdmVudFNlcnZpY2UuanMnO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuXG5leHBvcnQgY29uc3QgbWV0YSA9IHtcblx0cmVxdWlyZUNyZWRlbnRpYWw6IHRydWUsXG5cblx0c2VjdXJlOiB0cnVlLFxuXG5cdHJlczoge1xuXHRcdHR5cGU6ICdvYmplY3QnLFxuXHRcdHByb3BlcnRpZXM6IHtcblx0XHRcdGJhY2t1cENvZGVzOiB7XG5cdFx0XHRcdHR5cGU6ICdhcnJheScsXG5cdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSxcblx0XHRcdFx0aXRlbXM6IHtcblx0XHRcdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdFx0fSxcblx0XHRcdH0sXG5cdFx0fSxcblx0fSxcbn0gYXMgY29uc3Q7XG5cbmV4cG9ydCBjb25zdCBwYXJhbURlZiA9IHtcblx0dHlwZTogJ29iamVjdCcsXG5cdHByb3BlcnRpZXM6IHtcblx0XHR0b2tlbjogeyB0eXBlOiAnc3RyaW5nJyB9LFxuXHR9LFxuXHRyZXF1aXJlZDogWyd0b2tlbiddLFxufSBhcyBjb25zdDtcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGRlZmF1bHQgY2xhc3MgZXh0ZW5kcyBFbmRwb2ludDx0eXBlb2YgbWV0YSwgdHlwZW9mIHBhcmFtRGVmPiB7IC8vIGVzbGludC1kaXNhYmxlLWxpbmUgaW1wb3J0L25vLWRlZmF1bHQtZXhwb3J0XG5cdGNvbnN0cnVjdG9yKFxuXHRcdEBJbmplY3QoREkudXNlclByb2ZpbGVzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIHVzZXJQcm9maWxlc1JlcG9zaXRvcnk6IFVzZXJQcm9maWxlc1JlcG9zaXRvcnksXG5cblx0XHRwcml2YXRlIHVzZXJFbnRpdHlTZXJ2aWNlOiBVc2VyRW50aXR5U2VydmljZSxcblx0XHRwcml2YXRlIGdsb2JhbEV2ZW50U2VydmljZTogR2xvYmFsRXZlbnRTZXJ2aWNlLFxuXHQpIHtcblx0XHRzdXBlcihtZXRhLCBwYXJhbURlZiwgYXN5bmMgKHBzLCBtZSkgPT4ge1xuXHRcdFx0Y29uc3QgdG9rZW4gPSBwcy50b2tlbi5yZXBsYWNlKC9cXHMvZywgJycpO1xuXG5cdFx0XHRjb25zdCBwcm9maWxlID0gYXdhaXQgdGhpcy51c2VyUHJvZmlsZXNSZXBvc2l0b3J5LmZpbmRPbmVCeU9yRmFpbCh7IHVzZXJJZDogbWUuaWQgfSk7XG5cblx0XHRcdGlmIChwcm9maWxlLnR3b0ZhY3RvclRlbXBTZWNyZXQgPT0gbnVsbCkge1xuXHRcdFx0XHR0aHJvdyBuZXcgRXJyb3IoJ+S6jOautemajuiqjeiovOOBruioreWumuOBjOmWi+Wni+OBleOCjOOBpuOBhOOBvuOBm+OCkycpO1xuXHRcdFx0fVxuXG5cdFx0XHRjb25zdCBkZWx0YSA9IE9UUEF1dGguVE9UUC52YWxpZGF0ZSh7XG5cdFx0XHRcdHNlY3JldDogT1RQQXV0aC5TZWNyZXQuZnJvbUJhc2UzMihwcm9maWxlLnR3b0ZhY3RvclRlbXBTZWNyZXQpLFxuXHRcdFx0XHRkaWdpdHM6IDYsXG5cdFx0XHRcdHRva2VuLFxuXHRcdFx0XHR3aW5kb3c6IDUsXG5cdFx0XHR9KTtcblxuXHRcdFx0aWYgKGRlbHRhID09PSBudWxsKSB7XG5cdFx0XHRcdHRocm93IG5ldyBFcnJvcignbm90IHZlcmlmaWVkJyk7XG5cdFx0XHR9XG5cblx0XHRcdGNvbnN0IGJhY2t1cENvZGVzID0gQXJyYXkuZnJvbSh7IGxlbmd0aDogNSB9LCAoKSA9PiBuZXcgT1RQQXV0aC5TZWNyZXQoKS5iYXNlMzIpO1xuXG5cdFx0XHRhd2FpdCB0aGlzLnVzZXJQcm9maWxlc1JlcG9zaXRvcnkudXBkYXRlKG1lLmlkLCB7XG5cdFx0XHRcdHR3b0ZhY3RvclNlY3JldDogcHJvZmlsZS50d29GYWN0b3JUZW1wU2VjcmV0LFxuXHRcdFx0XHR0d29GYWN0b3JCYWNrdXBTZWNyZXQ6IGJhY2t1cENvZGVzLFxuXHRcdFx0XHR0d29GYWN0b3JFbmFibGVkOiB0cnVlLFxuXHRcdFx0fSk7XG5cblx0XHRcdC8vIFB1Ymxpc2ggbWVVcGRhdGVkIGV2ZW50XG5cdFx0XHR0aGlzLmdsb2JhbEV2ZW50U2VydmljZS5wdWJsaXNoTWFpblN0cmVhbShtZS5pZCwgJ21lVXBkYXRlZCcsIGF3YWl0IHRoaXMudXNlckVudGl0eVNlcnZpY2UucGFjayhtZS5pZCwgbWUsIHtcblx0XHRcdFx0c2NoZW1hOiAnTWVEZXRhaWxlZCcsXG5cdFx0XHRcdGluY2x1ZGVTZWNyZXRzOiB0cnVlLFxuXHRcdFx0fSkpO1xuXG5cdFx0XHRyZXR1cm4ge1xuXHRcdFx0XHRiYWNrdXBDb2RlczogYmFja3VwQ29kZXMsXG5cdFx0XHR9O1xuXHRcdH0pO1xuXHR9XG59XG4iXSwibmFtZXMiOlsiT1RQQXV0aCIsIkluamVjdCIsIkluamVjdGFibGUiLCJFbmRwb2ludCIsIlVzZXJFbnRpdHlTZXJ2aWNlIiwiR2xvYmFsRXZlbnRTZXJ2aWNlIiwiREkiLCJtZXRhIiwicmVxdWlyZUNyZWRlbnRpYWwiLCJzZWN1cmUiLCJyZXMiLCJ0eXBlIiwicHJvcGVydGllcyIsImJhY2t1cENvZGVzIiwib3B0aW9uYWwiLCJpdGVtcyIsInBhcmFtRGVmIiwidG9rZW4iLCJyZXF1aXJlZCIsInVzZXJQcm9maWxlc1JlcG9zaXRvcnkiLCJ1c2VyRW50aXR5U2VydmljZSIsImdsb2JhbEV2ZW50U2VydmljZSIsInBzIiwibWUiLCJyZXBsYWNlIiwicHJvZmlsZSIsImZpbmRPbmVCeU9yRmFpbCIsInVzZXJJZCIsImlkIiwidHdvRmFjdG9yVGVtcFNlY3JldCIsIkVycm9yIiwiZGVsdGEiLCJUT1RQIiwidmFsaWRhdGUiLCJzZWNyZXQiLCJTZWNyZXQiLCJmcm9tQmFzZTMyIiwiZGlnaXRzIiwid2luZG93IiwiQXJyYXkiLCJmcm9tIiwibGVuZ3RoIiwiYmFzZTMyIiwidXBkYXRlIiwidHdvRmFjdG9yU2VjcmV0IiwidHdvRmFjdG9yQmFja3VwU2VjcmV0IiwidHdvRmFjdG9yRW5hYmxlZCIsInB1Ymxpc2hNYWluU3RyZWFtIiwicGFjayIsInNjaGVtYSIsImluY2x1ZGVTZWNyZXRzIl0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFlBQVlBLGFBQWEsVUFBVTtBQUNuQyxTQUFTQyxNQUFNLEVBQUVDLFVBQVUsUUFBUSxpQkFBaUI7QUFDcEQsU0FBU0MsUUFBUSxRQUFRLDRCQUFnQztBQUN6RCxTQUFTQyxpQkFBaUIsUUFBUSxvREFBdUM7QUFFekUsU0FBU0Msa0JBQWtCLFFBQVEsNENBQStCO0FBQ2xFLFNBQVNDLEVBQUUsUUFBUSwrQkFBa0I7QUFFckMsT0FBTyxNQUFNQyxPQUFPO0lBQ25CQyxtQkFBbUI7SUFFbkJDLFFBQVE7SUFFUkMsS0FBSztRQUNKQyxNQUFNO1FBQ05DLFlBQVk7WUFDWEMsYUFBYTtnQkFDWkYsTUFBTTtnQkFDTkcsVUFBVTtnQkFDVkMsT0FBTztvQkFDTkosTUFBTTtnQkFDUDtZQUNEO1FBQ0Q7SUFDRDtBQUNELEVBQVc7QUFFWCxPQUFPLE1BQU1LLFdBQVc7SUFDdkJMLE1BQU07SUFDTkMsWUFBWTtRQUNYSyxPQUFPO1lBQUVOLE1BQU07UUFBUztJQUN6QjtJQUNBTyxVQUFVO1FBQUM7S0FBUTtBQUNwQixFQUFXO0FBR1gsZUFBZSxxQkFBY2Y7Ozs7SUFDNUIsWUFDQyxBQUNRZ0Isc0JBQThDLEVBRXRELEFBQVFDLGlCQUFvQyxFQUM1QyxBQUFRQyxrQkFBc0MsQ0FDN0M7UUFDRCxLQUFLLENBQUNkLE1BQU1TLFVBQVUsT0FBT00sSUFBSUM7WUFDaEMsTUFBTU4sUUFBUUssR0FBR0wsS0FBSyxDQUFDTyxPQUFPLENBQUMsT0FBTztZQUV0QyxNQUFNQyxVQUFVLE1BQU0sSUFBSSxDQUFDTixzQkFBc0IsQ0FBQ08sZUFBZSxDQUFDO2dCQUFFQyxRQUFRSixHQUFHSyxFQUFFO1lBQUM7WUFFbEYsSUFBSUgsUUFBUUksbUJBQW1CLElBQUksTUFBTTtnQkFDeEMsTUFBTSxJQUFJQyxNQUFNO1lBQ2pCO1lBRUEsTUFBTUMsUUFBUS9CLFFBQVFnQyxJQUFJLENBQUNDLFFBQVEsQ0FBQztnQkFDbkNDLFFBQVFsQyxRQUFRbUMsTUFBTSxDQUFDQyxVQUFVLENBQUNYLFFBQVFJLG1CQUFtQjtnQkFDN0RRLFFBQVE7Z0JBQ1JwQjtnQkFDQXFCLFFBQVE7WUFDVDtZQUVBLElBQUlQLFVBQVUsTUFBTTtnQkFDbkIsTUFBTSxJQUFJRCxNQUFNO1lBQ2pCO1lBRUEsTUFBTWpCLGNBQWMwQixNQUFNQyxJQUFJLENBQUM7Z0JBQUVDLFFBQVE7WUFBRSxHQUFHLElBQU0sSUFBSXpDLFFBQVFtQyxNQUFNLEdBQUdPLE1BQU07WUFFL0UsTUFBTSxJQUFJLENBQUN2QixzQkFBc0IsQ0FBQ3dCLE1BQU0sQ0FBQ3BCLEdBQUdLLEVBQUUsRUFBRTtnQkFDL0NnQixpQkFBaUJuQixRQUFRSSxtQkFBbUI7Z0JBQzVDZ0IsdUJBQXVCaEM7Z0JBQ3ZCaUMsa0JBQWtCO1lBQ25CO1lBRUEsMEJBQTBCO1lBQzFCLElBQUksQ0FBQ3pCLGtCQUFrQixDQUFDMEIsaUJBQWlCLENBQUN4QixHQUFHSyxFQUFFLEVBQUUsYUFBYSxNQUFNLElBQUksQ0FBQ1IsaUJBQWlCLENBQUM0QixJQUFJLENBQUN6QixHQUFHSyxFQUFFLEVBQUVMLElBQUk7Z0JBQzFHMEIsUUFBUTtnQkFDUkMsZ0JBQWdCO1lBQ2pCO1lBRUEsT0FBTztnQkFDTnJDLGFBQWFBO1lBQ2Q7UUFDRCxTQTFDUU0seUJBQUFBLDZCQUVBQyxvQkFBQUEsd0JBQ0FDLHFCQUFBQTtJQXdDVDtBQUNEOzs7MkJBN0NhRiJ9