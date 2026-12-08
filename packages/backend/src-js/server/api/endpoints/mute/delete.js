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
import { UserMutingService } from "../../../../core/UserMutingService.js";
import { ApiError } from "../../error.js";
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
            id: 'b851d00b-8ab1-4a56-8b1b-e24187cb48ef'
        },
        muteeIsYourself: {
            message: 'Mutee is yourself.',
            code: 'MUTEE_IS_YOURSELF',
            id: 'f428b029-6b39-4d48-a1d2-cc1ae6dd5cf9'
        },
        notMuting: {
            message: 'You are not muting that user.',
            code: 'NOT_MUTING',
            id: '5467d020-daa9-4553-81e1-135c0c35a96d'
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
    mutingsRepository;
    userMutingService;
    getterService;
    constructor(mutingsRepository, userMutingService, getterService){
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
            const exist = await this.mutingsRepository.findOneBy({
                muterId: muter.id,
                muteeId: mutee.id
            });
            if (exist == null) {
                throw new ApiError(meta.errors.notMuting);
            }
            await this.userMutingService.unmute([
                exist
            ]);
        }), this.mutingsRepository = mutingsRepository, this.userMutingService = userMutingService, this.getterService = getterService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.mutingsRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MutingsRepository === "undefined" ? Object : MutingsRepository,
        typeof UserMutingService === "undefined" ? Object : UserMutingService,
        typeof GetterService === "undefined" ? Object : GetterService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9tdXRlL2RlbGV0ZS50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0LCBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHsgRW5kcG9pbnQgfSBmcm9tICdAL3NlcnZlci9hcGkvZW5kcG9pbnQtYmFzZS5qcyc7XG5pbXBvcnQgdHlwZSB7IE11dGluZ3NSZXBvc2l0b3J5IH0gZnJvbSAnQC9tb2RlbHMvXy5qcyc7XG5pbXBvcnQgeyBESSB9IGZyb20gJ0AvZGktc3ltYm9scy5qcyc7XG5pbXBvcnQgeyBHZXR0ZXJTZXJ2aWNlIH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL0dldHRlclNlcnZpY2UuanMnO1xuaW1wb3J0IHsgVXNlck11dGluZ1NlcnZpY2UgfSBmcm9tICdAL2NvcmUvVXNlck11dGluZ1NlcnZpY2UuanMnO1xuaW1wb3J0IHsgQXBpRXJyb3IgfSBmcm9tICcuLi8uLi9lcnJvci5qcyc7XG5cbmV4cG9ydCBjb25zdCBtZXRhID0ge1xuXHR0YWdzOiBbJ2FjY291bnQnXSxcblxuXHRyZXF1aXJlQ3JlZGVudGlhbDogdHJ1ZSxcblxuXHRraW5kOiAnd3JpdGU6bXV0ZXMnLFxuXG5cdGVycm9yczoge1xuXHRcdG5vU3VjaFVzZXI6IHtcblx0XHRcdG1lc3NhZ2U6ICdObyBzdWNoIHVzZXIuJyxcblx0XHRcdGNvZGU6ICdOT19TVUNIX1VTRVInLFxuXHRcdFx0aWQ6ICdiODUxZDAwYi04YWIxLTRhNTYtOGIxYi1lMjQxODdjYjQ4ZWYnLFxuXHRcdH0sXG5cblx0XHRtdXRlZUlzWW91cnNlbGY6IHtcblx0XHRcdG1lc3NhZ2U6ICdNdXRlZSBpcyB5b3Vyc2VsZi4nLFxuXHRcdFx0Y29kZTogJ01VVEVFX0lTX1lPVVJTRUxGJyxcblx0XHRcdGlkOiAnZjQyOGIwMjktNmIzOS00ZDQ4LWExZDItY2MxYWU2ZGQ1Y2Y5Jyxcblx0XHR9LFxuXG5cdFx0bm90TXV0aW5nOiB7XG5cdFx0XHRtZXNzYWdlOiAnWW91IGFyZSBub3QgbXV0aW5nIHRoYXQgdXNlci4nLFxuXHRcdFx0Y29kZTogJ05PVF9NVVRJTkcnLFxuXHRcdFx0aWQ6ICc1NDY3ZDAyMC1kYWE5LTQ1NTMtODFlMS0xMzVjMGMzNWE5NmQnLFxuXHRcdH0sXG5cdH0sXG59IGFzIGNvbnN0O1xuXG5leHBvcnQgY29uc3QgcGFyYW1EZWYgPSB7XG5cdHR5cGU6ICdvYmplY3QnLFxuXHRwcm9wZXJ0aWVzOiB7XG5cdFx0dXNlcklkOiB7IHR5cGU6ICdzdHJpbmcnLCBmb3JtYXQ6ICdtaXNza2V5OmlkJyB9LFxuXHR9LFxuXHRyZXF1aXJlZDogWyd1c2VySWQnXSxcbn0gYXMgY29uc3Q7XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBkZWZhdWx0IGNsYXNzIGV4dGVuZHMgRW5kcG9pbnQ8dHlwZW9mIG1ldGEsIHR5cGVvZiBwYXJhbURlZj4geyAvLyBlc2xpbnQtZGlzYWJsZS1saW5lIGltcG9ydC9uby1kZWZhdWx0LWV4cG9ydFxuXHRjb25zdHJ1Y3Rvcihcblx0XHRASW5qZWN0KERJLm11dGluZ3NSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgbXV0aW5nc1JlcG9zaXRvcnk6IE11dGluZ3NSZXBvc2l0b3J5LFxuXG5cdFx0cHJpdmF0ZSB1c2VyTXV0aW5nU2VydmljZTogVXNlck11dGluZ1NlcnZpY2UsXG5cdFx0cHJpdmF0ZSBnZXR0ZXJTZXJ2aWNlOiBHZXR0ZXJTZXJ2aWNlLFxuXHQpIHtcblx0XHRzdXBlcihtZXRhLCBwYXJhbURlZiwgYXN5bmMgKHBzLCBtZSkgPT4ge1xuXHRcdFx0Y29uc3QgbXV0ZXIgPSBtZTtcblxuXHRcdFx0Ly8gQ2hlY2sgaWYgdGhlIG11dGVlIGlzIHlvdXJzZWxmXG5cdFx0XHRpZiAobWUuaWQgPT09IHBzLnVzZXJJZCkge1xuXHRcdFx0XHR0aHJvdyBuZXcgQXBpRXJyb3IobWV0YS5lcnJvcnMubXV0ZWVJc1lvdXJzZWxmKTtcblx0XHRcdH1cblxuXHRcdFx0Ly8gR2V0IG11dGVlXG5cdFx0XHRjb25zdCBtdXRlZSA9IGF3YWl0IHRoaXMuZ2V0dGVyU2VydmljZS5nZXRVc2VyKHBzLnVzZXJJZCkuY2F0Y2goZXJyID0+IHtcblx0XHRcdFx0aWYgKGVyci5pZCA9PT0gJzE1MzQ4ZGRkLTQzMmQtNDljMi04YTVhLTgwNjk3NTNiZWNmZicpIHRocm93IG5ldyBBcGlFcnJvcihtZXRhLmVycm9ycy5ub1N1Y2hVc2VyKTtcblx0XHRcdFx0dGhyb3cgZXJyO1xuXHRcdFx0fSk7XG5cblx0XHRcdC8vIENoZWNrIG5vdCBtdXRpbmdcblx0XHRcdGNvbnN0IGV4aXN0ID0gYXdhaXQgdGhpcy5tdXRpbmdzUmVwb3NpdG9yeS5maW5kT25lQnkoe1xuXHRcdFx0XHRtdXRlcklkOiBtdXRlci5pZCxcblx0XHRcdFx0bXV0ZWVJZDogbXV0ZWUuaWQsXG5cdFx0XHR9KTtcblxuXHRcdFx0aWYgKGV4aXN0ID09IG51bGwpIHtcblx0XHRcdFx0dGhyb3cgbmV3IEFwaUVycm9yKG1ldGEuZXJyb3JzLm5vdE11dGluZyk7XG5cdFx0XHR9XG5cblx0XHRcdGF3YWl0IHRoaXMudXNlck11dGluZ1NlcnZpY2UudW5tdXRlKFtleGlzdF0pO1xuXHRcdH0pO1xuXHR9XG59XG4iXSwibmFtZXMiOlsiSW5qZWN0IiwiSW5qZWN0YWJsZSIsIkVuZHBvaW50IiwiREkiLCJHZXR0ZXJTZXJ2aWNlIiwiVXNlck11dGluZ1NlcnZpY2UiLCJBcGlFcnJvciIsIm1ldGEiLCJ0YWdzIiwicmVxdWlyZUNyZWRlbnRpYWwiLCJraW5kIiwiZXJyb3JzIiwibm9TdWNoVXNlciIsIm1lc3NhZ2UiLCJjb2RlIiwiaWQiLCJtdXRlZUlzWW91cnNlbGYiLCJub3RNdXRpbmciLCJwYXJhbURlZiIsInR5cGUiLCJwcm9wZXJ0aWVzIiwidXNlcklkIiwiZm9ybWF0IiwicmVxdWlyZWQiLCJtdXRpbmdzUmVwb3NpdG9yeSIsInVzZXJNdXRpbmdTZXJ2aWNlIiwiZ2V0dGVyU2VydmljZSIsInBzIiwibWUiLCJtdXRlciIsIm11dGVlIiwiZ2V0VXNlciIsImNhdGNoIiwiZXJyIiwiZXhpc3QiLCJmaW5kT25lQnkiLCJtdXRlcklkIiwibXV0ZWVJZCIsInVubXV0ZSJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxNQUFNLEVBQUVDLFVBQVUsUUFBUSxpQkFBaUI7QUFDcEQsU0FBU0MsUUFBUSxRQUFRLHlCQUFnQztBQUV6RCxTQUFTQyxFQUFFLFFBQVEsNEJBQWtCO0FBQ3JDLFNBQVNDLGFBQWEsUUFBUSx5QkFBZ0M7QUFDOUQsU0FBU0MsaUJBQWlCLFFBQVEsd0NBQThCO0FBQ2hFLFNBQVNDLFFBQVEsUUFBUSxpQkFBaUI7QUFFMUMsT0FBTyxNQUFNQyxPQUFPO0lBQ25CQyxNQUFNO1FBQUM7S0FBVTtJQUVqQkMsbUJBQW1CO0lBRW5CQyxNQUFNO0lBRU5DLFFBQVE7UUFDUEMsWUFBWTtZQUNYQyxTQUFTO1lBQ1RDLE1BQU07WUFDTkMsSUFBSTtRQUNMO1FBRUFDLGlCQUFpQjtZQUNoQkgsU0FBUztZQUNUQyxNQUFNO1lBQ05DLElBQUk7UUFDTDtRQUVBRSxXQUFXO1lBQ1ZKLFNBQVM7WUFDVEMsTUFBTTtZQUNOQyxJQUFJO1FBQ0w7SUFDRDtBQUNELEVBQVc7QUFFWCxPQUFPLE1BQU1HLFdBQVc7SUFDdkJDLE1BQU07SUFDTkMsWUFBWTtRQUNYQyxRQUFRO1lBQUVGLE1BQU07WUFBVUcsUUFBUTtRQUFhO0lBQ2hEO0lBQ0FDLFVBQVU7UUFBQztLQUFTO0FBQ3JCLEVBQVc7QUFHWCxlQUFlLHFCQUFjckI7Ozs7SUFDNUIsWUFDQyxBQUNRc0IsaUJBQW9DLEVBRTVDLEFBQVFDLGlCQUFvQyxFQUM1QyxBQUFRQyxhQUE0QixDQUNuQztRQUNELEtBQUssQ0FBQ25CLE1BQU1XLFVBQVUsT0FBT1MsSUFBSUM7WUFDaEMsTUFBTUMsUUFBUUQ7WUFFZCxpQ0FBaUM7WUFDakMsSUFBSUEsR0FBR2IsRUFBRSxLQUFLWSxHQUFHTixNQUFNLEVBQUU7Z0JBQ3hCLE1BQU0sSUFBSWYsU0FBU0MsS0FBS0ksTUFBTSxDQUFDSyxlQUFlO1lBQy9DO1lBRUEsWUFBWTtZQUNaLE1BQU1jLFFBQVEsTUFBTSxJQUFJLENBQUNKLGFBQWEsQ0FBQ0ssT0FBTyxDQUFDSixHQUFHTixNQUFNLEVBQUVXLEtBQUssQ0FBQ0MsQ0FBQUE7Z0JBQy9ELElBQUlBLElBQUlsQixFQUFFLEtBQUssd0NBQXdDLE1BQU0sSUFBSVQsU0FBU0MsS0FBS0ksTUFBTSxDQUFDQyxVQUFVO2dCQUNoRyxNQUFNcUI7WUFDUDtZQUVBLG1CQUFtQjtZQUNuQixNQUFNQyxRQUFRLE1BQU0sSUFBSSxDQUFDVixpQkFBaUIsQ0FBQ1csU0FBUyxDQUFDO2dCQUNwREMsU0FBU1AsTUFBTWQsRUFBRTtnQkFDakJzQixTQUFTUCxNQUFNZixFQUFFO1lBQ2xCO1lBRUEsSUFBSW1CLFNBQVMsTUFBTTtnQkFDbEIsTUFBTSxJQUFJNUIsU0FBU0MsS0FBS0ksTUFBTSxDQUFDTSxTQUFTO1lBQ3pDO1lBRUEsTUFBTSxJQUFJLENBQUNRLGlCQUFpQixDQUFDYSxNQUFNLENBQUM7Z0JBQUNKO2FBQU07UUFDNUMsU0E5QlFWLG9CQUFBQSx3QkFFQUMsb0JBQUFBLHdCQUNBQyxnQkFBQUE7SUE0QlQ7QUFDRDs7OzJCQWpDYUYifQ==