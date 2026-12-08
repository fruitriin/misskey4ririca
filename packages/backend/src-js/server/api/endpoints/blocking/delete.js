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
 */ import ms from "ms";
import { Inject, Injectable } from "@nestjs/common";
import { Endpoint } from "../../endpoint-base.js";
import { UserEntityService } from "../../../../core/entities/UserEntityService.js";
import { UserBlockingService } from "../../../../core/UserBlockingService.js";
import { DI } from "../../../../di-symbols.js";
import { GetterService } from "../../GetterService.js";
import { ApiError } from "../../error.js";
export const meta = {
    tags: [
        'account'
    ],
    limit: {
        duration: ms('1hour'),
        max: 100
    },
    requireCredential: true,
    kind: 'write:blocks',
    errors: {
        noSuchUser: {
            message: 'No such user.',
            code: 'NO_SUCH_USER',
            id: '8621d8bf-c358-4303-a066-5ea78610eb3f'
        },
        blockeeIsYourself: {
            message: 'Blockee is yourself.',
            code: 'BLOCKEE_IS_YOURSELF',
            id: '06f6fac6-524b-473c-a354-e97a40ae6eac'
        },
        notBlocking: {
            message: 'You are not blocking that user.',
            code: 'NOT_BLOCKING',
            id: '291b2efa-60c6-45c0-9f6a-045c8f9b02cd'
        }
    },
    res: {
        type: 'object',
        optional: false,
        nullable: false,
        ref: 'UserDetailedNotMe'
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
    usersRepository;
    blockingsRepository;
    userEntityService;
    getterService;
    userBlockingService;
    constructor(usersRepository, blockingsRepository, userEntityService, getterService, userBlockingService){
        super(meta, paramDef, async (ps, me)=>{
            const blocker = await this.usersRepository.findOneByOrFail({
                id: me.id
            });
            // Check if the blockee is yourself
            if (me.id === ps.userId) {
                throw new ApiError(meta.errors.blockeeIsYourself);
            }
            // Get blockee
            const blockee = await this.getterService.getUser(ps.userId).catch((err)=>{
                if (err.id === '15348ddd-432d-49c2-8a5a-8069753becff') throw new ApiError(meta.errors.noSuchUser);
                throw err;
            });
            // Check not blocking
            const exist = await this.blockingsRepository.exists({
                where: {
                    blockerId: blocker.id,
                    blockeeId: blockee.id
                }
            });
            if (!exist) {
                throw new ApiError(meta.errors.notBlocking);
            }
            // Delete blocking
            await this.userBlockingService.unblock(blocker, blockee);
            return await this.userEntityService.pack(blockee.id, blocker, {
                schema: 'UserDetailedNotMe'
            });
        }), this.usersRepository = usersRepository, this.blockingsRepository = blockingsRepository, this.userEntityService = userEntityService, this.getterService = getterService, this.userBlockingService = userBlockingService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.usersRepository)),
    _ts_param(1, Inject(DI.blockingsRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof UsersRepository === "undefined" ? Object : UsersRepository,
        typeof BlockingsRepository === "undefined" ? Object : BlockingsRepository,
        typeof UserEntityService === "undefined" ? Object : UserEntityService,
        typeof GetterService === "undefined" ? Object : GetterService,
        typeof UserBlockingService === "undefined" ? Object : UserBlockingService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9ibG9ja2luZy9kZWxldGUudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCBtcyBmcm9tICdtcyc7XG5pbXBvcnQgeyBJbmplY3QsIEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgeyBFbmRwb2ludCB9IGZyb20gJ0Avc2VydmVyL2FwaS9lbmRwb2ludC1iYXNlLmpzJztcbmltcG9ydCB0eXBlIHsgVXNlcnNSZXBvc2l0b3J5LCBCbG9ja2luZ3NSZXBvc2l0b3J5IH0gZnJvbSAnQC9tb2RlbHMvXy5qcyc7XG5pbXBvcnQgeyBVc2VyRW50aXR5U2VydmljZSB9IGZyb20gJ0AvY29yZS9lbnRpdGllcy9Vc2VyRW50aXR5U2VydmljZS5qcyc7XG5pbXBvcnQgeyBVc2VyQmxvY2tpbmdTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL1VzZXJCbG9ja2luZ1NlcnZpY2UuanMnO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuaW1wb3J0IHsgR2V0dGVyU2VydmljZSB9IGZyb20gJ0Avc2VydmVyL2FwaS9HZXR0ZXJTZXJ2aWNlLmpzJztcbmltcG9ydCB7IEFwaUVycm9yIH0gZnJvbSAnLi4vLi4vZXJyb3IuanMnO1xuXG5leHBvcnQgY29uc3QgbWV0YSA9IHtcblx0dGFnczogWydhY2NvdW50J10sXG5cblx0bGltaXQ6IHtcblx0XHRkdXJhdGlvbjogbXMoJzFob3VyJyksXG5cdFx0bWF4OiAxMDAsXG5cdH0sXG5cblx0cmVxdWlyZUNyZWRlbnRpYWw6IHRydWUsXG5cblx0a2luZDogJ3dyaXRlOmJsb2NrcycsXG5cblx0ZXJyb3JzOiB7XG5cdFx0bm9TdWNoVXNlcjoge1xuXHRcdFx0bWVzc2FnZTogJ05vIHN1Y2ggdXNlci4nLFxuXHRcdFx0Y29kZTogJ05PX1NVQ0hfVVNFUicsXG5cdFx0XHRpZDogJzg2MjFkOGJmLWMzNTgtNDMwMy1hMDY2LTVlYTc4NjEwZWIzZicsXG5cdFx0fSxcblxuXHRcdGJsb2NrZWVJc1lvdXJzZWxmOiB7XG5cdFx0XHRtZXNzYWdlOiAnQmxvY2tlZSBpcyB5b3Vyc2VsZi4nLFxuXHRcdFx0Y29kZTogJ0JMT0NLRUVfSVNfWU9VUlNFTEYnLFxuXHRcdFx0aWQ6ICcwNmY2ZmFjNi01MjRiLTQ3M2MtYTM1NC1lOTdhNDBhZTZlYWMnLFxuXHRcdH0sXG5cblx0XHRub3RCbG9ja2luZzoge1xuXHRcdFx0bWVzc2FnZTogJ1lvdSBhcmUgbm90IGJsb2NraW5nIHRoYXQgdXNlci4nLFxuXHRcdFx0Y29kZTogJ05PVF9CTE9DS0lORycsXG5cdFx0XHRpZDogJzI5MWIyZWZhLTYwYzYtNDVjMC05ZjZhLTA0NWM4ZjliMDJjZCcsXG5cdFx0fSxcblx0fSxcblxuXHRyZXM6IHtcblx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRyZWY6ICdVc2VyRGV0YWlsZWROb3RNZScsXG5cdH0sXG59IGFzIGNvbnN0O1xuXG5leHBvcnQgY29uc3QgcGFyYW1EZWYgPSB7XG5cdHR5cGU6ICdvYmplY3QnLFxuXHRwcm9wZXJ0aWVzOiB7XG5cdFx0dXNlcklkOiB7IHR5cGU6ICdzdHJpbmcnLCBmb3JtYXQ6ICdtaXNza2V5OmlkJyB9LFxuXHR9LFxuXHRyZXF1aXJlZDogWyd1c2VySWQnXSxcbn0gYXMgY29uc3Q7XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBkZWZhdWx0IGNsYXNzIGV4dGVuZHMgRW5kcG9pbnQ8dHlwZW9mIG1ldGEsIHR5cGVvZiBwYXJhbURlZj4geyAvLyBlc2xpbnQtZGlzYWJsZS1saW5lIGltcG9ydC9uby1kZWZhdWx0LWV4cG9ydFxuXHRjb25zdHJ1Y3Rvcihcblx0XHRASW5qZWN0KERJLnVzZXJzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIHVzZXJzUmVwb3NpdG9yeTogVXNlcnNSZXBvc2l0b3J5LFxuXG5cdFx0QEluamVjdChESS5ibG9ja2luZ3NSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgYmxvY2tpbmdzUmVwb3NpdG9yeTogQmxvY2tpbmdzUmVwb3NpdG9yeSxcblxuXHRcdHByaXZhdGUgdXNlckVudGl0eVNlcnZpY2U6IFVzZXJFbnRpdHlTZXJ2aWNlLFxuXHRcdHByaXZhdGUgZ2V0dGVyU2VydmljZTogR2V0dGVyU2VydmljZSxcblx0XHRwcml2YXRlIHVzZXJCbG9ja2luZ1NlcnZpY2U6IFVzZXJCbG9ja2luZ1NlcnZpY2UsXG5cdCkge1xuXHRcdHN1cGVyKG1ldGEsIHBhcmFtRGVmLCBhc3luYyAocHMsIG1lKSA9PiB7XG5cdFx0XHRjb25zdCBibG9ja2VyID0gYXdhaXQgdGhpcy51c2Vyc1JlcG9zaXRvcnkuZmluZE9uZUJ5T3JGYWlsKHsgaWQ6IG1lLmlkIH0pO1xuXG5cdFx0XHQvLyBDaGVjayBpZiB0aGUgYmxvY2tlZSBpcyB5b3Vyc2VsZlxuXHRcdFx0aWYgKG1lLmlkID09PSBwcy51c2VySWQpIHtcblx0XHRcdFx0dGhyb3cgbmV3IEFwaUVycm9yKG1ldGEuZXJyb3JzLmJsb2NrZWVJc1lvdXJzZWxmKTtcblx0XHRcdH1cblxuXHRcdFx0Ly8gR2V0IGJsb2NrZWVcblx0XHRcdGNvbnN0IGJsb2NrZWUgPSBhd2FpdCB0aGlzLmdldHRlclNlcnZpY2UuZ2V0VXNlcihwcy51c2VySWQpLmNhdGNoKGVyciA9PiB7XG5cdFx0XHRcdGlmIChlcnIuaWQgPT09ICcxNTM0OGRkZC00MzJkLTQ5YzItOGE1YS04MDY5NzUzYmVjZmYnKSB0aHJvdyBuZXcgQXBpRXJyb3IobWV0YS5lcnJvcnMubm9TdWNoVXNlcik7XG5cdFx0XHRcdHRocm93IGVycjtcblx0XHRcdH0pO1xuXG5cdFx0XHQvLyBDaGVjayBub3QgYmxvY2tpbmdcblx0XHRcdGNvbnN0IGV4aXN0ID0gYXdhaXQgdGhpcy5ibG9ja2luZ3NSZXBvc2l0b3J5LmV4aXN0cyh7XG5cdFx0XHRcdHdoZXJlOiB7XG5cdFx0XHRcdFx0YmxvY2tlcklkOiBibG9ja2VyLmlkLFxuXHRcdFx0XHRcdGJsb2NrZWVJZDogYmxvY2tlZS5pZCxcblx0XHRcdFx0fSxcblx0XHRcdH0pO1xuXG5cdFx0XHRpZiAoIWV4aXN0KSB7XG5cdFx0XHRcdHRocm93IG5ldyBBcGlFcnJvcihtZXRhLmVycm9ycy5ub3RCbG9ja2luZyk7XG5cdFx0XHR9XG5cblx0XHRcdC8vIERlbGV0ZSBibG9ja2luZ1xuXHRcdFx0YXdhaXQgdGhpcy51c2VyQmxvY2tpbmdTZXJ2aWNlLnVuYmxvY2soYmxvY2tlciwgYmxvY2tlZSk7XG5cblx0XHRcdHJldHVybiBhd2FpdCB0aGlzLnVzZXJFbnRpdHlTZXJ2aWNlLnBhY2soYmxvY2tlZS5pZCwgYmxvY2tlciwge1xuXHRcdFx0XHRzY2hlbWE6ICdVc2VyRGV0YWlsZWROb3RNZScsXG5cdFx0XHR9KTtcblx0XHR9KTtcblx0fVxufVxuIl0sIm5hbWVzIjpbIm1zIiwiSW5qZWN0IiwiSW5qZWN0YWJsZSIsIkVuZHBvaW50IiwiVXNlckVudGl0eVNlcnZpY2UiLCJVc2VyQmxvY2tpbmdTZXJ2aWNlIiwiREkiLCJHZXR0ZXJTZXJ2aWNlIiwiQXBpRXJyb3IiLCJtZXRhIiwidGFncyIsImxpbWl0IiwiZHVyYXRpb24iLCJtYXgiLCJyZXF1aXJlQ3JlZGVudGlhbCIsImtpbmQiLCJlcnJvcnMiLCJub1N1Y2hVc2VyIiwibWVzc2FnZSIsImNvZGUiLCJpZCIsImJsb2NrZWVJc1lvdXJzZWxmIiwibm90QmxvY2tpbmciLCJyZXMiLCJ0eXBlIiwib3B0aW9uYWwiLCJudWxsYWJsZSIsInJlZiIsInBhcmFtRGVmIiwicHJvcGVydGllcyIsInVzZXJJZCIsImZvcm1hdCIsInJlcXVpcmVkIiwidXNlcnNSZXBvc2l0b3J5IiwiYmxvY2tpbmdzUmVwb3NpdG9yeSIsInVzZXJFbnRpdHlTZXJ2aWNlIiwiZ2V0dGVyU2VydmljZSIsInVzZXJCbG9ja2luZ1NlcnZpY2UiLCJwcyIsIm1lIiwiYmxvY2tlciIsImZpbmRPbmVCeU9yRmFpbCIsImJsb2NrZWUiLCJnZXRVc2VyIiwiY2F0Y2giLCJlcnIiLCJleGlzdCIsImV4aXN0cyIsIndoZXJlIiwiYmxvY2tlcklkIiwiYmxvY2tlZUlkIiwidW5ibG9jayIsInBhY2siLCJzY2hlbWEiXSwibWFwcGluZ3MiOiI7Ozs7Ozs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsT0FBT0EsUUFBUSxLQUFLO0FBQ3BCLFNBQVNDLE1BQU0sRUFBRUMsVUFBVSxRQUFRLGlCQUFpQjtBQUNwRCxTQUFTQyxRQUFRLFFBQVEseUJBQWdDO0FBRXpELFNBQVNDLGlCQUFpQixRQUFRLGlEQUF1QztBQUN6RSxTQUFTQyxtQkFBbUIsUUFBUSwwQ0FBZ0M7QUFDcEUsU0FBU0MsRUFBRSxRQUFRLDRCQUFrQjtBQUNyQyxTQUFTQyxhQUFhLFFBQVEseUJBQWdDO0FBQzlELFNBQVNDLFFBQVEsUUFBUSxpQkFBaUI7QUFFMUMsT0FBTyxNQUFNQyxPQUFPO0lBQ25CQyxNQUFNO1FBQUM7S0FBVTtJQUVqQkMsT0FBTztRQUNOQyxVQUFVWixHQUFHO1FBQ2JhLEtBQUs7SUFDTjtJQUVBQyxtQkFBbUI7SUFFbkJDLE1BQU07SUFFTkMsUUFBUTtRQUNQQyxZQUFZO1lBQ1hDLFNBQVM7WUFDVEMsTUFBTTtZQUNOQyxJQUFJO1FBQ0w7UUFFQUMsbUJBQW1CO1lBQ2xCSCxTQUFTO1lBQ1RDLE1BQU07WUFDTkMsSUFBSTtRQUNMO1FBRUFFLGFBQWE7WUFDWkosU0FBUztZQUNUQyxNQUFNO1lBQ05DLElBQUk7UUFDTDtJQUNEO0lBRUFHLEtBQUs7UUFDSkMsTUFBTTtRQUNOQyxVQUFVO1FBQU9DLFVBQVU7UUFDM0JDLEtBQUs7SUFDTjtBQUNELEVBQVc7QUFFWCxPQUFPLE1BQU1DLFdBQVc7SUFDdkJKLE1BQU07SUFDTkssWUFBWTtRQUNYQyxRQUFRO1lBQUVOLE1BQU07WUFBVU8sUUFBUTtRQUFhO0lBQ2hEO0lBQ0FDLFVBQVU7UUFBQztLQUFTO0FBQ3JCLEVBQVc7QUFHWCxlQUFlLHFCQUFjN0I7Ozs7OztJQUM1QixZQUNDLEFBQ1E4QixlQUFnQyxFQUV4QyxBQUNRQyxtQkFBd0MsRUFFaEQsQUFBUUMsaUJBQW9DLEVBQzVDLEFBQVFDLGFBQTRCLEVBQ3BDLEFBQVFDLG1CQUF3QyxDQUMvQztRQUNELEtBQUssQ0FBQzVCLE1BQU1tQixVQUFVLE9BQU9VLElBQUlDO1lBQ2hDLE1BQU1DLFVBQVUsTUFBTSxJQUFJLENBQUNQLGVBQWUsQ0FBQ1EsZUFBZSxDQUFDO2dCQUFFckIsSUFBSW1CLEdBQUduQixFQUFFO1lBQUM7WUFFdkUsbUNBQW1DO1lBQ25DLElBQUltQixHQUFHbkIsRUFBRSxLQUFLa0IsR0FBR1IsTUFBTSxFQUFFO2dCQUN4QixNQUFNLElBQUl0QixTQUFTQyxLQUFLTyxNQUFNLENBQUNLLGlCQUFpQjtZQUNqRDtZQUVBLGNBQWM7WUFDZCxNQUFNcUIsVUFBVSxNQUFNLElBQUksQ0FBQ04sYUFBYSxDQUFDTyxPQUFPLENBQUNMLEdBQUdSLE1BQU0sRUFBRWMsS0FBSyxDQUFDQyxDQUFBQTtnQkFDakUsSUFBSUEsSUFBSXpCLEVBQUUsS0FBSyx3Q0FBd0MsTUFBTSxJQUFJWixTQUFTQyxLQUFLTyxNQUFNLENBQUNDLFVBQVU7Z0JBQ2hHLE1BQU00QjtZQUNQO1lBRUEscUJBQXFCO1lBQ3JCLE1BQU1DLFFBQVEsTUFBTSxJQUFJLENBQUNaLG1CQUFtQixDQUFDYSxNQUFNLENBQUM7Z0JBQ25EQyxPQUFPO29CQUNOQyxXQUFXVCxRQUFRcEIsRUFBRTtvQkFDckI4QixXQUFXUixRQUFRdEIsRUFBRTtnQkFDdEI7WUFDRDtZQUVBLElBQUksQ0FBQzBCLE9BQU87Z0JBQ1gsTUFBTSxJQUFJdEMsU0FBU0MsS0FBS08sTUFBTSxDQUFDTSxXQUFXO1lBQzNDO1lBRUEsa0JBQWtCO1lBQ2xCLE1BQU0sSUFBSSxDQUFDZSxtQkFBbUIsQ0FBQ2MsT0FBTyxDQUFDWCxTQUFTRTtZQUVoRCxPQUFPLE1BQU0sSUFBSSxDQUFDUCxpQkFBaUIsQ0FBQ2lCLElBQUksQ0FBQ1YsUUFBUXRCLEVBQUUsRUFBRW9CLFNBQVM7Z0JBQzdEYSxRQUFRO1lBQ1Q7UUFDRCxTQXpDUXBCLGtCQUFBQSxzQkFHQUMsc0JBQUFBLDBCQUVBQyxvQkFBQUEsd0JBQ0FDLGdCQUFBQSxvQkFDQUMsc0JBQUFBO0lBbUNUO0FBQ0Q7OzsyQkE1Q2FKOzJCQUdBQyJ9