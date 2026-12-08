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
    kind: 'write:mutes',
    errors: {
        noSuchUser: {
            message: 'No such user.',
            code: 'NO_SUCH_USER',
            id: '9b6728cf-638c-4aa1-bedb-e07d8101474d'
        },
        muteeIsYourself: {
            message: 'Mutee is yourself.',
            code: 'MUTEE_IS_YOURSELF',
            id: '619b1314-0850-4597-a242-e245f3da42af'
        },
        notMuting: {
            message: 'You are not muting that user.',
            code: 'NOT_MUTING',
            id: '2e4ef874-8bf0-4b4b-b069-4598f6d05817'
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
            // Check if the mutee is yourself
            if (me.id === ps.userId) {
                throw new ApiError(meta.errors.muteeIsYourself);
            }
            // Get mutee
            const mutee = await this.getterService.getUser(ps.userId).catch((err)=>{
                if (err.id === '15348ddd-432d-49c2-8a5a-8069753becff') throw new ApiError(meta.errors.noSuchUser);
                throw err;
            });
            // Check not muting
            const exist = await this.renoteMutingsRepository.findOneBy({
                muterId: muter.id,
                muteeId: mutee.id
            });
            if (exist == null) {
                throw new ApiError(meta.errors.notMuting);
            }
            // Delete mute
            await this.userRenoteMutingService.unmute([
                exist
            ]);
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

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9yZW5vdGUtbXV0ZS9kZWxldGUudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEluamVjdCwgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB7IEVuZHBvaW50IH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL2VuZHBvaW50LWJhc2UuanMnO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuaW1wb3J0IHsgR2V0dGVyU2VydmljZSB9IGZyb20gJ0Avc2VydmVyL2FwaS9HZXR0ZXJTZXJ2aWNlLmpzJztcbmltcG9ydCB7IEFwaUVycm9yIH0gZnJvbSAnLi4vLi4vZXJyb3IuanMnO1xuaW1wb3J0IHsgVXNlclJlbm90ZU11dGluZ1NlcnZpY2UgfSBmcm9tIFwiQC9jb3JlL1VzZXJSZW5vdGVNdXRpbmdTZXJ2aWNlLmpzXCI7XG5pbXBvcnQgdHlwZSB7IFJlbm90ZU11dGluZ3NSZXBvc2l0b3J5IH0gZnJvbSAnQC9tb2RlbHMvXy5qcyc7XG5cbmV4cG9ydCBjb25zdCBtZXRhID0ge1xuXHR0YWdzOiBbJ2FjY291bnQnXSxcblxuXHRyZXF1aXJlQ3JlZGVudGlhbDogdHJ1ZSxcblxuXHRraW5kOiAnd3JpdGU6bXV0ZXMnLFxuXG5cdGVycm9yczoge1xuXHRcdG5vU3VjaFVzZXI6IHtcblx0XHRcdG1lc3NhZ2U6ICdObyBzdWNoIHVzZXIuJyxcblx0XHRcdGNvZGU6ICdOT19TVUNIX1VTRVInLFxuXHRcdFx0aWQ6ICc5YjY3MjhjZi02MzhjLTRhYTEtYmVkYi1lMDdkODEwMTQ3NGQnLFxuXHRcdH0sXG5cblx0XHRtdXRlZUlzWW91cnNlbGY6IHtcblx0XHRcdG1lc3NhZ2U6ICdNdXRlZSBpcyB5b3Vyc2VsZi4nLFxuXHRcdFx0Y29kZTogJ01VVEVFX0lTX1lPVVJTRUxGJyxcblx0XHRcdGlkOiAnNjE5YjEzMTQtMDg1MC00NTk3LWEyNDItZTI0NWYzZGE0MmFmJyxcblx0XHR9LFxuXG5cdFx0bm90TXV0aW5nOiB7XG5cdFx0XHRtZXNzYWdlOiAnWW91IGFyZSBub3QgbXV0aW5nIHRoYXQgdXNlci4nLFxuXHRcdFx0Y29kZTogJ05PVF9NVVRJTkcnLFxuXHRcdFx0aWQ6ICcyZTRlZjg3NC04YmYwLTRiNGItYjA2OS00NTk4ZjZkMDU4MTcnLFxuXHRcdH0sXG5cdH0sXG59IGFzIGNvbnN0O1xuXG5leHBvcnQgY29uc3QgcGFyYW1EZWYgPSB7XG5cdHR5cGU6ICdvYmplY3QnLFxuXHRwcm9wZXJ0aWVzOiB7XG5cdFx0dXNlcklkOiB7IHR5cGU6ICdzdHJpbmcnLCBmb3JtYXQ6ICdtaXNza2V5OmlkJyB9LFxuXHR9LFxuXHRyZXF1aXJlZDogWyd1c2VySWQnXSxcbn0gYXMgY29uc3Q7XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBkZWZhdWx0IGNsYXNzIGV4dGVuZHMgRW5kcG9pbnQ8dHlwZW9mIG1ldGEsIHR5cGVvZiBwYXJhbURlZj4geyAvLyBlc2xpbnQtZGlzYWJsZS1saW5lIGltcG9ydC9uby1kZWZhdWx0LWV4cG9ydFxuXHRjb25zdHJ1Y3Rvcihcblx0XHRASW5qZWN0KERJLnJlbm90ZU11dGluZ3NSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgcmVub3RlTXV0aW5nc1JlcG9zaXRvcnk6IFJlbm90ZU11dGluZ3NSZXBvc2l0b3J5LFxuXG5cdFx0cHJpdmF0ZSBnZXR0ZXJTZXJ2aWNlOiBHZXR0ZXJTZXJ2aWNlLFxuXHRcdHByaXZhdGUgdXNlclJlbm90ZU11dGluZ1NlcnZpY2U6IFVzZXJSZW5vdGVNdXRpbmdTZXJ2aWNlLFxuXHQpIHtcblx0XHRzdXBlcihtZXRhLCBwYXJhbURlZiwgYXN5bmMgKHBzLCBtZSkgPT4ge1xuXHRcdFx0Y29uc3QgbXV0ZXIgPSBtZTtcblxuXHRcdFx0Ly8gQ2hlY2sgaWYgdGhlIG11dGVlIGlzIHlvdXJzZWxmXG5cdFx0XHRpZiAobWUuaWQgPT09IHBzLnVzZXJJZCkge1xuXHRcdFx0XHR0aHJvdyBuZXcgQXBpRXJyb3IobWV0YS5lcnJvcnMubXV0ZWVJc1lvdXJzZWxmKTtcblx0XHRcdH1cblxuXHRcdFx0Ly8gR2V0IG11dGVlXG5cdFx0XHRjb25zdCBtdXRlZSA9IGF3YWl0IHRoaXMuZ2V0dGVyU2VydmljZS5nZXRVc2VyKHBzLnVzZXJJZCkuY2F0Y2goZXJyID0+IHtcblx0XHRcdFx0aWYgKGVyci5pZCA9PT0gJzE1MzQ4ZGRkLTQzMmQtNDljMi04YTVhLTgwNjk3NTNiZWNmZicpIHRocm93IG5ldyBBcGlFcnJvcihtZXRhLmVycm9ycy5ub1N1Y2hVc2VyKTtcblx0XHRcdFx0dGhyb3cgZXJyO1xuXHRcdFx0fSk7XG5cblx0XHRcdC8vIENoZWNrIG5vdCBtdXRpbmdcblx0XHRcdGNvbnN0IGV4aXN0ID0gYXdhaXQgdGhpcy5yZW5vdGVNdXRpbmdzUmVwb3NpdG9yeS5maW5kT25lQnkoe1xuXHRcdFx0XHRtdXRlcklkOiBtdXRlci5pZCxcblx0XHRcdFx0bXV0ZWVJZDogbXV0ZWUuaWQsXG5cdFx0XHR9KTtcblxuXHRcdFx0aWYgKGV4aXN0ID09IG51bGwpIHtcblx0XHRcdFx0dGhyb3cgbmV3IEFwaUVycm9yKG1ldGEuZXJyb3JzLm5vdE11dGluZyk7XG5cdFx0XHR9XG5cblx0XHRcdC8vIERlbGV0ZSBtdXRlXG5cdFx0XHRhd2FpdCB0aGlzLnVzZXJSZW5vdGVNdXRpbmdTZXJ2aWNlLnVubXV0ZShbZXhpc3RdKTtcblx0XHR9KTtcblx0fVxufVxuIl0sIm5hbWVzIjpbIkluamVjdCIsIkluamVjdGFibGUiLCJFbmRwb2ludCIsIkRJIiwiR2V0dGVyU2VydmljZSIsIkFwaUVycm9yIiwiVXNlclJlbm90ZU11dGluZ1NlcnZpY2UiLCJtZXRhIiwidGFncyIsInJlcXVpcmVDcmVkZW50aWFsIiwia2luZCIsImVycm9ycyIsIm5vU3VjaFVzZXIiLCJtZXNzYWdlIiwiY29kZSIsImlkIiwibXV0ZWVJc1lvdXJzZWxmIiwibm90TXV0aW5nIiwicGFyYW1EZWYiLCJ0eXBlIiwicHJvcGVydGllcyIsInVzZXJJZCIsImZvcm1hdCIsInJlcXVpcmVkIiwicmVub3RlTXV0aW5nc1JlcG9zaXRvcnkiLCJnZXR0ZXJTZXJ2aWNlIiwidXNlclJlbm90ZU11dGluZ1NlcnZpY2UiLCJwcyIsIm1lIiwibXV0ZXIiLCJtdXRlZSIsImdldFVzZXIiLCJjYXRjaCIsImVyciIsImV4aXN0IiwiZmluZE9uZUJ5IiwibXV0ZXJJZCIsIm11dGVlSWQiLCJ1bm11dGUiXSwibWFwcGluZ3MiOiI7Ozs7Ozs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBU0EsTUFBTSxFQUFFQyxVQUFVLFFBQVEsaUJBQWlCO0FBQ3BELFNBQVNDLFFBQVEsUUFBUSx5QkFBZ0M7QUFDekQsU0FBU0MsRUFBRSxRQUFRLDRCQUFrQjtBQUNyQyxTQUFTQyxhQUFhLFFBQVEseUJBQWdDO0FBQzlELFNBQVNDLFFBQVEsUUFBUSxpQkFBaUI7QUFDMUMsU0FBU0MsdUJBQXVCLFFBQVEsOENBQW9DO0FBRzVFLE9BQU8sTUFBTUMsT0FBTztJQUNuQkMsTUFBTTtRQUFDO0tBQVU7SUFFakJDLG1CQUFtQjtJQUVuQkMsTUFBTTtJQUVOQyxRQUFRO1FBQ1BDLFlBQVk7WUFDWEMsU0FBUztZQUNUQyxNQUFNO1lBQ05DLElBQUk7UUFDTDtRQUVBQyxpQkFBaUI7WUFDaEJILFNBQVM7WUFDVEMsTUFBTTtZQUNOQyxJQUFJO1FBQ0w7UUFFQUUsV0FBVztZQUNWSixTQUFTO1lBQ1RDLE1BQU07WUFDTkMsSUFBSTtRQUNMO0lBQ0Q7QUFDRCxFQUFXO0FBRVgsT0FBTyxNQUFNRyxXQUFXO0lBQ3ZCQyxNQUFNO0lBQ05DLFlBQVk7UUFDWEMsUUFBUTtZQUFFRixNQUFNO1lBQVVHLFFBQVE7UUFBYTtJQUNoRDtJQUNBQyxVQUFVO1FBQUM7S0FBUztBQUNyQixFQUFXO0FBR1gsZUFBZSxxQkFBY3JCOzs7O0lBQzVCLFlBQ0MsQUFDUXNCLHVCQUFnRCxFQUV4RCxBQUFRQyxhQUE0QixFQUNwQyxBQUFRQyx1QkFBZ0QsQ0FDdkQ7UUFDRCxLQUFLLENBQUNuQixNQUFNVyxVQUFVLE9BQU9TLElBQUlDO1lBQ2hDLE1BQU1DLFFBQVFEO1lBRWQsaUNBQWlDO1lBQ2pDLElBQUlBLEdBQUdiLEVBQUUsS0FBS1ksR0FBR04sTUFBTSxFQUFFO2dCQUN4QixNQUFNLElBQUloQixTQUFTRSxLQUFLSSxNQUFNLENBQUNLLGVBQWU7WUFDL0M7WUFFQSxZQUFZO1lBQ1osTUFBTWMsUUFBUSxNQUFNLElBQUksQ0FBQ0wsYUFBYSxDQUFDTSxPQUFPLENBQUNKLEdBQUdOLE1BQU0sRUFBRVcsS0FBSyxDQUFDQyxDQUFBQTtnQkFDL0QsSUFBSUEsSUFBSWxCLEVBQUUsS0FBSyx3Q0FBd0MsTUFBTSxJQUFJVixTQUFTRSxLQUFLSSxNQUFNLENBQUNDLFVBQVU7Z0JBQ2hHLE1BQU1xQjtZQUNQO1lBRUEsbUJBQW1CO1lBQ25CLE1BQU1DLFFBQVEsTUFBTSxJQUFJLENBQUNWLHVCQUF1QixDQUFDVyxTQUFTLENBQUM7Z0JBQzFEQyxTQUFTUCxNQUFNZCxFQUFFO2dCQUNqQnNCLFNBQVNQLE1BQU1mLEVBQUU7WUFDbEI7WUFFQSxJQUFJbUIsU0FBUyxNQUFNO2dCQUNsQixNQUFNLElBQUk3QixTQUFTRSxLQUFLSSxNQUFNLENBQUNNLFNBQVM7WUFDekM7WUFFQSxjQUFjO1lBQ2QsTUFBTSxJQUFJLENBQUNTLHVCQUF1QixDQUFDWSxNQUFNLENBQUM7Z0JBQUNKO2FBQU07UUFDbEQsU0EvQlFWLDBCQUFBQSw4QkFFQUMsZ0JBQUFBLG9CQUNBQywwQkFBQUE7SUE2QlQ7QUFDRDs7OzJCQWxDYUYifQ==