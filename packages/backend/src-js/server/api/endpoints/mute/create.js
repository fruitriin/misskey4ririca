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
import { UserMutingService } from "../../../../core/UserMutingService.js";
import { ApiError } from "../../error.js";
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
            id: '6fef56f3-e765-4957-88e5-c6f65329b8a5'
        },
        muteeIsYourself: {
            message: 'Mutee is yourself.',
            code: 'MUTEE_IS_YOURSELF',
            id: 'a4619cb2-5f23-484b-9301-94c903074e10'
        },
        alreadyMuting: {
            message: 'You are already muting that user.',
            code: 'ALREADY_MUTING',
            id: '7e7359cb-160c-4956-b08f-4d1c653cd007'
        }
    }
};
export const paramDef = {
    type: 'object',
    properties: {
        userId: {
            type: 'string',
            format: 'misskey:id'
        },
        expiresAt: {
            type: 'integer',
            nullable: true,
            description: 'A Unix Epoch timestamp that must lie in the future. `null` means an indefinite mute.'
        }
    },
    required: [
        'userId'
    ]
};
export default class _class extends Endpoint {
    mutingsRepository;
    getterService;
    userMutingService;
    constructor(mutingsRepository, getterService, userMutingService){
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
            const exist = await this.mutingsRepository.exists({
                where: {
                    muterId: muter.id,
                    muteeId: mutee.id
                }
            });
            if (exist) {
                throw new ApiError(meta.errors.alreadyMuting);
            }
            if (ps.expiresAt && ps.expiresAt <= Date.now()) {
                return;
            }
            await this.userMutingService.mute(muter, mutee, ps.expiresAt ? new Date(ps.expiresAt) : null);
        }), this.mutingsRepository = mutingsRepository, this.getterService = getterService, this.userMutingService = userMutingService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.mutingsRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MutingsRepository === "undefined" ? Object : MutingsRepository,
        typeof GetterService === "undefined" ? Object : GetterService,
        typeof UserMutingService === "undefined" ? Object : UserMutingService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9tdXRlL2NyZWF0ZS50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0LCBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IG1zIGZyb20gJ21zJztcbmltcG9ydCB7IEVuZHBvaW50IH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL2VuZHBvaW50LWJhc2UuanMnO1xuaW1wb3J0IHR5cGUgeyBNdXRpbmdzUmVwb3NpdG9yeSB9IGZyb20gJ0AvbW9kZWxzL18uanMnO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuaW1wb3J0IHsgR2V0dGVyU2VydmljZSB9IGZyb20gJ0Avc2VydmVyL2FwaS9HZXR0ZXJTZXJ2aWNlLmpzJztcbmltcG9ydCB7IFVzZXJNdXRpbmdTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL1VzZXJNdXRpbmdTZXJ2aWNlLmpzJztcbmltcG9ydCB7IEFwaUVycm9yIH0gZnJvbSAnLi4vLi4vZXJyb3IuanMnO1xuXG5leHBvcnQgY29uc3QgbWV0YSA9IHtcblx0dGFnczogWydhY2NvdW50J10sXG5cblx0cmVxdWlyZUNyZWRlbnRpYWw6IHRydWUsXG5cdHByb2hpYml0TW92ZWQ6IHRydWUsXG5cblx0a2luZDogJ3dyaXRlOm11dGVzJyxcblxuXHRsaW1pdDoge1xuXHRcdGR1cmF0aW9uOiBtcygnMWhvdXInKSxcblx0XHRtYXg6IDIwLFxuXHR9LFxuXG5cdGVycm9yczoge1xuXHRcdG5vU3VjaFVzZXI6IHtcblx0XHRcdG1lc3NhZ2U6ICdObyBzdWNoIHVzZXIuJyxcblx0XHRcdGNvZGU6ICdOT19TVUNIX1VTRVInLFxuXHRcdFx0aWQ6ICc2ZmVmNTZmMy1lNzY1LTQ5NTctODhlNS1jNmY2NTMyOWI4YTUnLFxuXHRcdH0sXG5cblx0XHRtdXRlZUlzWW91cnNlbGY6IHtcblx0XHRcdG1lc3NhZ2U6ICdNdXRlZSBpcyB5b3Vyc2VsZi4nLFxuXHRcdFx0Y29kZTogJ01VVEVFX0lTX1lPVVJTRUxGJyxcblx0XHRcdGlkOiAnYTQ2MTljYjItNWYyMy00ODRiLTkzMDEtOTRjOTAzMDc0ZTEwJyxcblx0XHR9LFxuXG5cdFx0YWxyZWFkeU11dGluZzoge1xuXHRcdFx0bWVzc2FnZTogJ1lvdSBhcmUgYWxyZWFkeSBtdXRpbmcgdGhhdCB1c2VyLicsXG5cdFx0XHRjb2RlOiAnQUxSRUFEWV9NVVRJTkcnLFxuXHRcdFx0aWQ6ICc3ZTczNTljYi0xNjBjLTQ5NTYtYjA4Zi00ZDFjNjUzY2QwMDcnLFxuXHRcdH0sXG5cdH0sXG59IGFzIGNvbnN0O1xuXG5leHBvcnQgY29uc3QgcGFyYW1EZWYgPSB7XG5cdHR5cGU6ICdvYmplY3QnLFxuXHRwcm9wZXJ0aWVzOiB7XG5cdFx0dXNlcklkOiB7IHR5cGU6ICdzdHJpbmcnLCBmb3JtYXQ6ICdtaXNza2V5OmlkJyB9LFxuXHRcdGV4cGlyZXNBdDoge1xuXHRcdFx0dHlwZTogJ2ludGVnZXInLFxuXHRcdFx0bnVsbGFibGU6IHRydWUsXG5cdFx0XHRkZXNjcmlwdGlvbjogJ0EgVW5peCBFcG9jaCB0aW1lc3RhbXAgdGhhdCBtdXN0IGxpZSBpbiB0aGUgZnV0dXJlLiBgbnVsbGAgbWVhbnMgYW4gaW5kZWZpbml0ZSBtdXRlLicsXG5cdFx0fSxcblx0fSxcblx0cmVxdWlyZWQ6IFsndXNlcklkJ10sXG59IGFzIGNvbnN0O1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgZGVmYXVsdCBjbGFzcyBleHRlbmRzIEVuZHBvaW50PHR5cGVvZiBtZXRhLCB0eXBlb2YgcGFyYW1EZWY+IHsgLy8gZXNsaW50LWRpc2FibGUtbGluZSBpbXBvcnQvbm8tZGVmYXVsdC1leHBvcnRcblx0Y29uc3RydWN0b3IoXG5cdFx0QEluamVjdChESS5tdXRpbmdzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIG11dGluZ3NSZXBvc2l0b3J5OiBNdXRpbmdzUmVwb3NpdG9yeSxcblxuXHRcdHByaXZhdGUgZ2V0dGVyU2VydmljZTogR2V0dGVyU2VydmljZSxcblx0XHRwcml2YXRlIHVzZXJNdXRpbmdTZXJ2aWNlOiBVc2VyTXV0aW5nU2VydmljZSxcblx0KSB7XG5cdFx0c3VwZXIobWV0YSwgcGFyYW1EZWYsIGFzeW5jIChwcywgbWUpID0+IHtcblx0XHRcdGNvbnN0IG11dGVyID0gbWU7XG5cblx0XHRcdC8vIOiHquWIhuiHqui6q1xuXHRcdFx0aWYgKG1lLmlkID09PSBwcy51c2VySWQpIHtcblx0XHRcdFx0dGhyb3cgbmV3IEFwaUVycm9yKG1ldGEuZXJyb3JzLm11dGVlSXNZb3Vyc2VsZik7XG5cdFx0XHR9XG5cblx0XHRcdC8vIEdldCBtdXRlZVxuXHRcdFx0Y29uc3QgbXV0ZWUgPSBhd2FpdCB0aGlzLmdldHRlclNlcnZpY2UuZ2V0VXNlcihwcy51c2VySWQpLmNhdGNoKGVyciA9PiB7XG5cdFx0XHRcdGlmIChlcnIuaWQgPT09ICcxNTM0OGRkZC00MzJkLTQ5YzItOGE1YS04MDY5NzUzYmVjZmYnKSB0aHJvdyBuZXcgQXBpRXJyb3IobWV0YS5lcnJvcnMubm9TdWNoVXNlcik7XG5cdFx0XHRcdHRocm93IGVycjtcblx0XHRcdH0pO1xuXG5cdFx0XHQvLyBDaGVjayBpZiBhbHJlYWR5IG11dGluZ1xuXHRcdFx0Y29uc3QgZXhpc3QgPSBhd2FpdCB0aGlzLm11dGluZ3NSZXBvc2l0b3J5LmV4aXN0cyh7XG5cdFx0XHRcdHdoZXJlOiB7XG5cdFx0XHRcdFx0bXV0ZXJJZDogbXV0ZXIuaWQsXG5cdFx0XHRcdFx0bXV0ZWVJZDogbXV0ZWUuaWQsXG5cdFx0XHRcdH0sXG5cdFx0XHR9KTtcblxuXHRcdFx0aWYgKGV4aXN0KSB7XG5cdFx0XHRcdHRocm93IG5ldyBBcGlFcnJvcihtZXRhLmVycm9ycy5hbHJlYWR5TXV0aW5nKTtcblx0XHRcdH1cblxuXHRcdFx0aWYgKHBzLmV4cGlyZXNBdCAmJiBwcy5leHBpcmVzQXQgPD0gRGF0ZS5ub3coKSkge1xuXHRcdFx0XHRyZXR1cm47XG5cdFx0XHR9XG5cblx0XHRcdGF3YWl0IHRoaXMudXNlck11dGluZ1NlcnZpY2UubXV0ZShtdXRlciwgbXV0ZWUsIHBzLmV4cGlyZXNBdCA/IG5ldyBEYXRlKHBzLmV4cGlyZXNBdCkgOiBudWxsKTtcblx0XHR9KTtcblx0fVxufVxuIl0sIm5hbWVzIjpbIkluamVjdCIsIkluamVjdGFibGUiLCJtcyIsIkVuZHBvaW50IiwiREkiLCJHZXR0ZXJTZXJ2aWNlIiwiVXNlck11dGluZ1NlcnZpY2UiLCJBcGlFcnJvciIsIm1ldGEiLCJ0YWdzIiwicmVxdWlyZUNyZWRlbnRpYWwiLCJwcm9oaWJpdE1vdmVkIiwia2luZCIsImxpbWl0IiwiZHVyYXRpb24iLCJtYXgiLCJlcnJvcnMiLCJub1N1Y2hVc2VyIiwibWVzc2FnZSIsImNvZGUiLCJpZCIsIm11dGVlSXNZb3Vyc2VsZiIsImFscmVhZHlNdXRpbmciLCJwYXJhbURlZiIsInR5cGUiLCJwcm9wZXJ0aWVzIiwidXNlcklkIiwiZm9ybWF0IiwiZXhwaXJlc0F0IiwibnVsbGFibGUiLCJkZXNjcmlwdGlvbiIsInJlcXVpcmVkIiwibXV0aW5nc1JlcG9zaXRvcnkiLCJnZXR0ZXJTZXJ2aWNlIiwidXNlck11dGluZ1NlcnZpY2UiLCJwcyIsIm1lIiwibXV0ZXIiLCJtdXRlZSIsImdldFVzZXIiLCJjYXRjaCIsImVyciIsImV4aXN0IiwiZXhpc3RzIiwid2hlcmUiLCJtdXRlcklkIiwibXV0ZWVJZCIsIkRhdGUiLCJub3ciLCJtdXRlIl0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLE1BQU0sRUFBRUMsVUFBVSxRQUFRLGlCQUFpQjtBQUNwRCxPQUFPQyxRQUFRLEtBQUs7QUFDcEIsU0FBU0MsUUFBUSxRQUFRLHlCQUFnQztBQUV6RCxTQUFTQyxFQUFFLFFBQVEsNEJBQWtCO0FBQ3JDLFNBQVNDLGFBQWEsUUFBUSx5QkFBZ0M7QUFDOUQsU0FBU0MsaUJBQWlCLFFBQVEsd0NBQThCO0FBQ2hFLFNBQVNDLFFBQVEsUUFBUSxpQkFBaUI7QUFFMUMsT0FBTyxNQUFNQyxPQUFPO0lBQ25CQyxNQUFNO1FBQUM7S0FBVTtJQUVqQkMsbUJBQW1CO0lBQ25CQyxlQUFlO0lBRWZDLE1BQU07SUFFTkMsT0FBTztRQUNOQyxVQUFVWixHQUFHO1FBQ2JhLEtBQUs7SUFDTjtJQUVBQyxRQUFRO1FBQ1BDLFlBQVk7WUFDWEMsU0FBUztZQUNUQyxNQUFNO1lBQ05DLElBQUk7UUFDTDtRQUVBQyxpQkFBaUI7WUFDaEJILFNBQVM7WUFDVEMsTUFBTTtZQUNOQyxJQUFJO1FBQ0w7UUFFQUUsZUFBZTtZQUNkSixTQUFTO1lBQ1RDLE1BQU07WUFDTkMsSUFBSTtRQUNMO0lBQ0Q7QUFDRCxFQUFXO0FBRVgsT0FBTyxNQUFNRyxXQUFXO0lBQ3ZCQyxNQUFNO0lBQ05DLFlBQVk7UUFDWEMsUUFBUTtZQUFFRixNQUFNO1lBQVVHLFFBQVE7UUFBYTtRQUMvQ0MsV0FBVztZQUNWSixNQUFNO1lBQ05LLFVBQVU7WUFDVkMsYUFBYTtRQUNkO0lBQ0Q7SUFDQUMsVUFBVTtRQUFDO0tBQVM7QUFDckIsRUFBVztBQUdYLGVBQWUscUJBQWM1Qjs7OztJQUM1QixZQUNDLEFBQ1E2QixpQkFBb0MsRUFFNUMsQUFBUUMsYUFBNEIsRUFDcEMsQUFBUUMsaUJBQW9DLENBQzNDO1FBQ0QsS0FBSyxDQUFDMUIsTUFBTWUsVUFBVSxPQUFPWSxJQUFJQztZQUNoQyxNQUFNQyxRQUFRRDtZQUVkLE9BQU87WUFDUCxJQUFJQSxHQUFHaEIsRUFBRSxLQUFLZSxHQUFHVCxNQUFNLEVBQUU7Z0JBQ3hCLE1BQU0sSUFBSW5CLFNBQVNDLEtBQUtRLE1BQU0sQ0FBQ0ssZUFBZTtZQUMvQztZQUVBLFlBQVk7WUFDWixNQUFNaUIsUUFBUSxNQUFNLElBQUksQ0FBQ0wsYUFBYSxDQUFDTSxPQUFPLENBQUNKLEdBQUdULE1BQU0sRUFBRWMsS0FBSyxDQUFDQyxDQUFBQTtnQkFDL0QsSUFBSUEsSUFBSXJCLEVBQUUsS0FBSyx3Q0FBd0MsTUFBTSxJQUFJYixTQUFTQyxLQUFLUSxNQUFNLENBQUNDLFVBQVU7Z0JBQ2hHLE1BQU13QjtZQUNQO1lBRUEsMEJBQTBCO1lBQzFCLE1BQU1DLFFBQVEsTUFBTSxJQUFJLENBQUNWLGlCQUFpQixDQUFDVyxNQUFNLENBQUM7Z0JBQ2pEQyxPQUFPO29CQUNOQyxTQUFTUixNQUFNakIsRUFBRTtvQkFDakIwQixTQUFTUixNQUFNbEIsRUFBRTtnQkFDbEI7WUFDRDtZQUVBLElBQUlzQixPQUFPO2dCQUNWLE1BQU0sSUFBSW5DLFNBQVNDLEtBQUtRLE1BQU0sQ0FBQ00sYUFBYTtZQUM3QztZQUVBLElBQUlhLEdBQUdQLFNBQVMsSUFBSU8sR0FBR1AsU0FBUyxJQUFJbUIsS0FBS0MsR0FBRyxJQUFJO2dCQUMvQztZQUNEO1lBRUEsTUFBTSxJQUFJLENBQUNkLGlCQUFpQixDQUFDZSxJQUFJLENBQUNaLE9BQU9DLE9BQU9ILEdBQUdQLFNBQVMsR0FBRyxJQUFJbUIsS0FBS1osR0FBR1AsU0FBUyxJQUFJO1FBQ3pGLFNBcENRSSxvQkFBQUEsd0JBRUFDLGdCQUFBQSxvQkFDQUMsb0JBQUFBO0lBa0NUO0FBQ0Q7OzsyQkF2Q2FGIn0=