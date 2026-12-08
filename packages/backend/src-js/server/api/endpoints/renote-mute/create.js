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
import { Endpoint } from "../../endpoint-base.js";
import { DI } from "../../../../di-symbols.js";
import { GetterService } from "../../GetterService.js";
import { ApiError } from "../../error.js";
import { UserRenoteMutingService } from "../../../../core/UserRenoteMutingService.js";
export const meta = {
    tags: [
        'account'
    ],
    requireCredential: true,
    prohibitMoved: true,
    kind: 'write:mutes',
    limit: {
        duration: ms('1hour'),
        max: 20
    },
    errors: {
        noSuchUser: {
            message: 'No such user.',
            code: 'NO_SUCH_USER',
            id: '5e0a5dff-1e94-4202-87ae-4d9c89eb2271'
        },
        muteeIsYourself: {
            message: 'Mutee is yourself.',
            code: 'MUTEE_IS_YOURSELF',
            id: '37285718-52f7-4aef-b7de-c38b8e8a8420'
        },
        alreadyMuting: {
            message: 'You are already muting that user.',
            code: 'ALREADY_MUTING',
            id: 'ccfecbe4-1f1c-4fc2-8a3d-c3ffee61cb7b'
        }
    }
};
export const paramDef = {
    type: 'object',
    properties: {
        userId: {
            type: 'string',
            format: 'misskey:id'
        }
    },
    required: [
        'userId'
    ]
};
export default class _class extends Endpoint {
    renoteMutingsRepository;
    getterService;
    userRenoteMutingService;
    constructor(renoteMutingsRepository, getterService, userRenoteMutingService){
        super(meta, paramDef, async (ps, me)=>{
            const muter = me;
            // 自分自身
            if (me.id === ps.userId) {
                throw new ApiError(meta.errors.muteeIsYourself);
            }
            // Get mutee
            const mutee = await this.getterService.getUser(ps.userId).catch((err)=>{
                if (err.id === '15348ddd-432d-49c2-8a5a-8069753becff') throw new ApiError(meta.errors.noSuchUser);
                throw err;
            });
            // Check if already muting
            const exist = await this.renoteMutingsRepository.exists({
                where: {
                    muterId: muter.id,
                    muteeId: mutee.id
                }
            });
            if (exist === true) {
                throw new ApiError(meta.errors.alreadyMuting);
            }
            // Create mute
            await this.userRenoteMutingService.mute(muter, mutee);
        }), this.renoteMutingsRepository = renoteMutingsRepository, this.getterService = getterService, this.userRenoteMutingService = userRenoteMutingService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.renoteMutingsRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof RenoteMutingsRepository === "undefined" ? Object : RenoteMutingsRepository,
        typeof GetterService === "undefined" ? Object : GetterService,
        typeof UserRenoteMutingService === "undefined" ? Object : UserRenoteMutingService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9yZW5vdGUtbXV0ZS9jcmVhdGUudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEluamVjdCwgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCBtcyBmcm9tICdtcyc7XG5pbXBvcnQgeyBFbmRwb2ludCB9IGZyb20gJ0Avc2VydmVyL2FwaS9lbmRwb2ludC1iYXNlLmpzJztcbmltcG9ydCB7IERJIH0gZnJvbSAnQC9kaS1zeW1ib2xzLmpzJztcbmltcG9ydCB7IEdldHRlclNlcnZpY2UgfSBmcm9tICdAL3NlcnZlci9hcGkvR2V0dGVyU2VydmljZS5qcyc7XG5pbXBvcnQgeyBBcGlFcnJvciB9IGZyb20gJy4uLy4uL2Vycm9yLmpzJztcbmltcG9ydCB7IFVzZXJSZW5vdGVNdXRpbmdTZXJ2aWNlIH0gZnJvbSBcIkAvY29yZS9Vc2VyUmVub3RlTXV0aW5nU2VydmljZS5qc1wiO1xuaW1wb3J0IHR5cGUgeyBSZW5vdGVNdXRpbmdzUmVwb3NpdG9yeSB9IGZyb20gJ0AvbW9kZWxzL18uanMnO1xuXG5leHBvcnQgY29uc3QgbWV0YSA9IHtcblx0dGFnczogWydhY2NvdW50J10sXG5cblx0cmVxdWlyZUNyZWRlbnRpYWw6IHRydWUsXG5cdHByb2hpYml0TW92ZWQ6IHRydWUsXG5cblx0a2luZDogJ3dyaXRlOm11dGVzJyxcblxuXHRsaW1pdDoge1xuXHRcdGR1cmF0aW9uOiBtcygnMWhvdXInKSxcblx0XHRtYXg6IDIwLFxuXHR9LFxuXG5cdGVycm9yczoge1xuXHRcdG5vU3VjaFVzZXI6IHtcblx0XHRcdG1lc3NhZ2U6ICdObyBzdWNoIHVzZXIuJyxcblx0XHRcdGNvZGU6ICdOT19TVUNIX1VTRVInLFxuXHRcdFx0aWQ6ICc1ZTBhNWRmZi0xZTk0LTQyMDItODdhZS00ZDljODllYjIyNzEnLFxuXHRcdH0sXG5cblx0XHRtdXRlZUlzWW91cnNlbGY6IHtcblx0XHRcdG1lc3NhZ2U6ICdNdXRlZSBpcyB5b3Vyc2VsZi4nLFxuXHRcdFx0Y29kZTogJ01VVEVFX0lTX1lPVVJTRUxGJyxcblx0XHRcdGlkOiAnMzcyODU3MTgtNTJmNy00YWVmLWI3ZGUtYzM4YjhlOGE4NDIwJyxcblx0XHR9LFxuXG5cdFx0YWxyZWFkeU11dGluZzoge1xuXHRcdFx0bWVzc2FnZTogJ1lvdSBhcmUgYWxyZWFkeSBtdXRpbmcgdGhhdCB1c2VyLicsXG5cdFx0XHRjb2RlOiAnQUxSRUFEWV9NVVRJTkcnLFxuXHRcdFx0aWQ6ICdjY2ZlY2JlNC0xZjFjLTRmYzItOGEzZC1jM2ZmZWU2MWNiN2InLFxuXHRcdH0sXG5cdH0sXG59IGFzIGNvbnN0O1xuXG5leHBvcnQgY29uc3QgcGFyYW1EZWYgPSB7XG5cdHR5cGU6ICdvYmplY3QnLFxuXHRwcm9wZXJ0aWVzOiB7XG5cdFx0dXNlcklkOiB7IHR5cGU6ICdzdHJpbmcnLCBmb3JtYXQ6ICdtaXNza2V5OmlkJyB9LFxuXHR9LFxuXHRyZXF1aXJlZDogWyd1c2VySWQnXSxcbn0gYXMgY29uc3Q7XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBkZWZhdWx0IGNsYXNzIGV4dGVuZHMgRW5kcG9pbnQ8dHlwZW9mIG1ldGEsIHR5cGVvZiBwYXJhbURlZj4geyAvLyBlc2xpbnQtZGlzYWJsZS1saW5lIGltcG9ydC9uby1kZWZhdWx0LWV4cG9ydFxuXHRjb25zdHJ1Y3Rvcihcblx0XHRASW5qZWN0KERJLnJlbm90ZU11dGluZ3NSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgcmVub3RlTXV0aW5nc1JlcG9zaXRvcnk6IFJlbm90ZU11dGluZ3NSZXBvc2l0b3J5LFxuXG5cdFx0cHJpdmF0ZSBnZXR0ZXJTZXJ2aWNlOiBHZXR0ZXJTZXJ2aWNlLFxuXHRcdHByaXZhdGUgdXNlclJlbm90ZU11dGluZ1NlcnZpY2U6IFVzZXJSZW5vdGVNdXRpbmdTZXJ2aWNlLFxuXHQpIHtcblx0XHRzdXBlcihtZXRhLCBwYXJhbURlZiwgYXN5bmMgKHBzLCBtZSkgPT4ge1xuXHRcdFx0Y29uc3QgbXV0ZXIgPSBtZTtcblxuXHRcdFx0Ly8g6Ieq5YiG6Ieq6LqrXG5cdFx0XHRpZiAobWUuaWQgPT09IHBzLnVzZXJJZCkge1xuXHRcdFx0XHR0aHJvdyBuZXcgQXBpRXJyb3IobWV0YS5lcnJvcnMubXV0ZWVJc1lvdXJzZWxmKTtcblx0XHRcdH1cblxuXHRcdFx0Ly8gR2V0IG11dGVlXG5cdFx0XHRjb25zdCBtdXRlZSA9IGF3YWl0IHRoaXMuZ2V0dGVyU2VydmljZS5nZXRVc2VyKHBzLnVzZXJJZCkuY2F0Y2goZXJyID0+IHtcblx0XHRcdFx0aWYgKGVyci5pZCA9PT0gJzE1MzQ4ZGRkLTQzMmQtNDljMi04YTVhLTgwNjk3NTNiZWNmZicpIHRocm93IG5ldyBBcGlFcnJvcihtZXRhLmVycm9ycy5ub1N1Y2hVc2VyKTtcblx0XHRcdFx0dGhyb3cgZXJyO1xuXHRcdFx0fSk7XG5cblx0XHRcdC8vIENoZWNrIGlmIGFscmVhZHkgbXV0aW5nXG5cdFx0XHRjb25zdCBleGlzdCA9IGF3YWl0IHRoaXMucmVub3RlTXV0aW5nc1JlcG9zaXRvcnkuZXhpc3RzKHtcblx0XHRcdFx0d2hlcmU6IHtcblx0XHRcdFx0XHRtdXRlcklkOiBtdXRlci5pZCxcblx0XHRcdFx0XHRtdXRlZUlkOiBtdXRlZS5pZCxcblx0XHRcdFx0fSxcblx0XHRcdH0pO1xuXG5cdFx0XHRpZiAoZXhpc3QgPT09IHRydWUpIHtcblx0XHRcdFx0dGhyb3cgbmV3IEFwaUVycm9yKG1ldGEuZXJyb3JzLmFscmVhZHlNdXRpbmcpO1xuXHRcdFx0fVxuXG5cdFx0XHQvLyBDcmVhdGUgbXV0ZVxuXHRcdFx0YXdhaXQgdGhpcy51c2VyUmVub3RlTXV0aW5nU2VydmljZS5tdXRlKG11dGVyLCBtdXRlZSk7XG5cdFx0fSk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJJbmplY3QiLCJJbmplY3RhYmxlIiwibXMiLCJFbmRwb2ludCIsIkRJIiwiR2V0dGVyU2VydmljZSIsIkFwaUVycm9yIiwiVXNlclJlbm90ZU11dGluZ1NlcnZpY2UiLCJtZXRhIiwidGFncyIsInJlcXVpcmVDcmVkZW50aWFsIiwicHJvaGliaXRNb3ZlZCIsImtpbmQiLCJsaW1pdCIsImR1cmF0aW9uIiwibWF4IiwiZXJyb3JzIiwibm9TdWNoVXNlciIsIm1lc3NhZ2UiLCJjb2RlIiwiaWQiLCJtdXRlZUlzWW91cnNlbGYiLCJhbHJlYWR5TXV0aW5nIiwicGFyYW1EZWYiLCJ0eXBlIiwicHJvcGVydGllcyIsInVzZXJJZCIsImZvcm1hdCIsInJlcXVpcmVkIiwicmVub3RlTXV0aW5nc1JlcG9zaXRvcnkiLCJnZXR0ZXJTZXJ2aWNlIiwidXNlclJlbm90ZU11dGluZ1NlcnZpY2UiLCJwcyIsIm1lIiwibXV0ZXIiLCJtdXRlZSIsImdldFVzZXIiLCJjYXRjaCIsImVyciIsImV4aXN0IiwiZXhpc3RzIiwid2hlcmUiLCJtdXRlcklkIiwibXV0ZWVJZCIsIm11dGUiXSwibWFwcGluZ3MiOiI7Ozs7Ozs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBU0EsTUFBTSxFQUFFQyxVQUFVLFFBQVEsaUJBQWlCO0FBQ3BELE9BQU9DLFFBQVEsS0FBSztBQUNwQixTQUFTQyxRQUFRLFFBQVEseUJBQWdDO0FBQ3pELFNBQVNDLEVBQUUsUUFBUSw0QkFBa0I7QUFDckMsU0FBU0MsYUFBYSxRQUFRLHlCQUFnQztBQUM5RCxTQUFTQyxRQUFRLFFBQVEsaUJBQWlCO0FBQzFDLFNBQVNDLHVCQUF1QixRQUFRLDhDQUFvQztBQUc1RSxPQUFPLE1BQU1DLE9BQU87SUFDbkJDLE1BQU07UUFBQztLQUFVO0lBRWpCQyxtQkFBbUI7SUFDbkJDLGVBQWU7SUFFZkMsTUFBTTtJQUVOQyxPQUFPO1FBQ05DLFVBQVVaLEdBQUc7UUFDYmEsS0FBSztJQUNOO0lBRUFDLFFBQVE7UUFDUEMsWUFBWTtZQUNYQyxTQUFTO1lBQ1RDLE1BQU07WUFDTkMsSUFBSTtRQUNMO1FBRUFDLGlCQUFpQjtZQUNoQkgsU0FBUztZQUNUQyxNQUFNO1lBQ05DLElBQUk7UUFDTDtRQUVBRSxlQUFlO1lBQ2RKLFNBQVM7WUFDVEMsTUFBTTtZQUNOQyxJQUFJO1FBQ0w7SUFDRDtBQUNELEVBQVc7QUFFWCxPQUFPLE1BQU1HLFdBQVc7SUFDdkJDLE1BQU07SUFDTkMsWUFBWTtRQUNYQyxRQUFRO1lBQUVGLE1BQU07WUFBVUcsUUFBUTtRQUFhO0lBQ2hEO0lBQ0FDLFVBQVU7UUFBQztLQUFTO0FBQ3JCLEVBQVc7QUFHWCxlQUFlLHFCQUFjekI7Ozs7SUFDNUIsWUFDQyxBQUNRMEIsdUJBQWdELEVBRXhELEFBQVFDLGFBQTRCLEVBQ3BDLEFBQVFDLHVCQUFnRCxDQUN2RDtRQUNELEtBQUssQ0FBQ3ZCLE1BQU1lLFVBQVUsT0FBT1MsSUFBSUM7WUFDaEMsTUFBTUMsUUFBUUQ7WUFFZCxPQUFPO1lBQ1AsSUFBSUEsR0FBR2IsRUFBRSxLQUFLWSxHQUFHTixNQUFNLEVBQUU7Z0JBQ3hCLE1BQU0sSUFBSXBCLFNBQVNFLEtBQUtRLE1BQU0sQ0FBQ0ssZUFBZTtZQUMvQztZQUVBLFlBQVk7WUFDWixNQUFNYyxRQUFRLE1BQU0sSUFBSSxDQUFDTCxhQUFhLENBQUNNLE9BQU8sQ0FBQ0osR0FBR04sTUFBTSxFQUFFVyxLQUFLLENBQUNDLENBQUFBO2dCQUMvRCxJQUFJQSxJQUFJbEIsRUFBRSxLQUFLLHdDQUF3QyxNQUFNLElBQUlkLFNBQVNFLEtBQUtRLE1BQU0sQ0FBQ0MsVUFBVTtnQkFDaEcsTUFBTXFCO1lBQ1A7WUFFQSwwQkFBMEI7WUFDMUIsTUFBTUMsUUFBUSxNQUFNLElBQUksQ0FBQ1YsdUJBQXVCLENBQUNXLE1BQU0sQ0FBQztnQkFDdkRDLE9BQU87b0JBQ05DLFNBQVNSLE1BQU1kLEVBQUU7b0JBQ2pCdUIsU0FBU1IsTUFBTWYsRUFBRTtnQkFDbEI7WUFDRDtZQUVBLElBQUltQixVQUFVLE1BQU07Z0JBQ25CLE1BQU0sSUFBSWpDLFNBQVNFLEtBQUtRLE1BQU0sQ0FBQ00sYUFBYTtZQUM3QztZQUVBLGNBQWM7WUFDZCxNQUFNLElBQUksQ0FBQ1MsdUJBQXVCLENBQUNhLElBQUksQ0FBQ1YsT0FBT0M7UUFDaEQsU0FqQ1FOLDBCQUFBQSw4QkFFQUMsZ0JBQUFBLG9CQUNBQywwQkFBQUE7SUErQlQ7QUFDRDs7OzJCQXBDYUYifQ==