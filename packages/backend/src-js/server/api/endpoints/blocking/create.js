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
        max: 20
    },
    requireCredential: true,
    kind: 'write:blocks',
    errors: {
        noSuchUser: {
            message: 'No such user.',
            code: 'NO_SUCH_USER',
            id: '7cc4f851-e2f1-4621-9633-ec9e1d00c01e'
        },
        blockeeIsYourself: {
            message: 'Blockee is yourself.',
            code: 'BLOCKEE_IS_YOURSELF',
            id: '88b19138-f28d-42c0-8499-6a31bbd0fdc6'
        },
        alreadyBlocking: {
            message: 'You are already blocking that user.',
            code: 'ALREADY_BLOCKING',
            id: '787fed64-acb9-464a-82eb-afbd745b9614'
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
            // 自分自身
            if (me.id === ps.userId) {
                throw new ApiError(meta.errors.blockeeIsYourself);
            }
            // Get blockee
            const blockee = await this.getterService.getUser(ps.userId).catch((err)=>{
                if (err.id === '15348ddd-432d-49c2-8a5a-8069753becff') throw new ApiError(meta.errors.noSuchUser);
                throw err;
            });
            // Check if already blocking
            const exist = await this.blockingsRepository.exists({
                where: {
                    blockerId: blocker.id,
                    blockeeId: blockee.id
                }
            });
            if (exist) {
                throw new ApiError(meta.errors.alreadyBlocking);
            }
            await this.userBlockingService.block(blocker, blockee);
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

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9ibG9ja2luZy9jcmVhdGUudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCBtcyBmcm9tICdtcyc7XG5pbXBvcnQgeyBJbmplY3QsIEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgeyBFbmRwb2ludCB9IGZyb20gJ0Avc2VydmVyL2FwaS9lbmRwb2ludC1iYXNlLmpzJztcbmltcG9ydCB0eXBlIHsgVXNlcnNSZXBvc2l0b3J5LCBCbG9ja2luZ3NSZXBvc2l0b3J5IH0gZnJvbSAnQC9tb2RlbHMvXy5qcyc7XG5pbXBvcnQgeyBVc2VyRW50aXR5U2VydmljZSB9IGZyb20gJ0AvY29yZS9lbnRpdGllcy9Vc2VyRW50aXR5U2VydmljZS5qcyc7XG5pbXBvcnQgeyBVc2VyQmxvY2tpbmdTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL1VzZXJCbG9ja2luZ1NlcnZpY2UuanMnO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuaW1wb3J0IHsgR2V0dGVyU2VydmljZSB9IGZyb20gJ0Avc2VydmVyL2FwaS9HZXR0ZXJTZXJ2aWNlLmpzJztcbmltcG9ydCB7IEFwaUVycm9yIH0gZnJvbSAnLi4vLi4vZXJyb3IuanMnO1xuXG5leHBvcnQgY29uc3QgbWV0YSA9IHtcblx0dGFnczogWydhY2NvdW50J10sXG5cblx0bGltaXQ6IHtcblx0XHRkdXJhdGlvbjogbXMoJzFob3VyJyksXG5cdFx0bWF4OiAyMCxcblx0fSxcblxuXHRyZXF1aXJlQ3JlZGVudGlhbDogdHJ1ZSxcblxuXHRraW5kOiAnd3JpdGU6YmxvY2tzJyxcblxuXHRlcnJvcnM6IHtcblx0XHRub1N1Y2hVc2VyOiB7XG5cdFx0XHRtZXNzYWdlOiAnTm8gc3VjaCB1c2VyLicsXG5cdFx0XHRjb2RlOiAnTk9fU1VDSF9VU0VSJyxcblx0XHRcdGlkOiAnN2NjNGY4NTEtZTJmMS00NjIxLTk2MzMtZWM5ZTFkMDBjMDFlJyxcblx0XHR9LFxuXG5cdFx0YmxvY2tlZUlzWW91cnNlbGY6IHtcblx0XHRcdG1lc3NhZ2U6ICdCbG9ja2VlIGlzIHlvdXJzZWxmLicsXG5cdFx0XHRjb2RlOiAnQkxPQ0tFRV9JU19ZT1VSU0VMRicsXG5cdFx0XHRpZDogJzg4YjE5MTM4LWYyOGQtNDJjMC04NDk5LTZhMzFiYmQwZmRjNicsXG5cdFx0fSxcblxuXHRcdGFscmVhZHlCbG9ja2luZzoge1xuXHRcdFx0bWVzc2FnZTogJ1lvdSBhcmUgYWxyZWFkeSBibG9ja2luZyB0aGF0IHVzZXIuJyxcblx0XHRcdGNvZGU6ICdBTFJFQURZX0JMT0NLSU5HJyxcblx0XHRcdGlkOiAnNzg3ZmVkNjQtYWNiOS00NjRhLTgyZWItYWZiZDc0NWI5NjE0Jyxcblx0XHR9LFxuXHR9LFxuXG5cdHJlczoge1xuXHRcdHR5cGU6ICdvYmplY3QnLFxuXHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdHJlZjogJ1VzZXJEZXRhaWxlZE5vdE1lJyxcblx0fSxcbn0gYXMgY29uc3Q7XG5cbmV4cG9ydCBjb25zdCBwYXJhbURlZiA9IHtcblx0dHlwZTogJ29iamVjdCcsXG5cdHByb3BlcnRpZXM6IHtcblx0XHR1c2VySWQ6IHsgdHlwZTogJ3N0cmluZycsIGZvcm1hdDogJ21pc3NrZXk6aWQnIH0sXG5cdH0sXG5cdHJlcXVpcmVkOiBbJ3VzZXJJZCddLFxufSBhcyBjb25zdDtcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGRlZmF1bHQgY2xhc3MgZXh0ZW5kcyBFbmRwb2ludDx0eXBlb2YgbWV0YSwgdHlwZW9mIHBhcmFtRGVmPiB7IC8vIGVzbGludC1kaXNhYmxlLWxpbmUgaW1wb3J0L25vLWRlZmF1bHQtZXhwb3J0XG5cdGNvbnN0cnVjdG9yKFxuXHRcdEBJbmplY3QoREkudXNlcnNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgdXNlcnNSZXBvc2l0b3J5OiBVc2Vyc1JlcG9zaXRvcnksXG5cblx0XHRASW5qZWN0KERJLmJsb2NraW5nc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSBibG9ja2luZ3NSZXBvc2l0b3J5OiBCbG9ja2luZ3NSZXBvc2l0b3J5LFxuXG5cdFx0cHJpdmF0ZSB1c2VyRW50aXR5U2VydmljZTogVXNlckVudGl0eVNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBnZXR0ZXJTZXJ2aWNlOiBHZXR0ZXJTZXJ2aWNlLFxuXHRcdHByaXZhdGUgdXNlckJsb2NraW5nU2VydmljZTogVXNlckJsb2NraW5nU2VydmljZSxcblx0KSB7XG5cdFx0c3VwZXIobWV0YSwgcGFyYW1EZWYsIGFzeW5jIChwcywgbWUpID0+IHtcblx0XHRcdGNvbnN0IGJsb2NrZXIgPSBhd2FpdCB0aGlzLnVzZXJzUmVwb3NpdG9yeS5maW5kT25lQnlPckZhaWwoeyBpZDogbWUuaWQgfSk7XG5cblx0XHRcdC8vIOiHquWIhuiHqui6q1xuXHRcdFx0aWYgKG1lLmlkID09PSBwcy51c2VySWQpIHtcblx0XHRcdFx0dGhyb3cgbmV3IEFwaUVycm9yKG1ldGEuZXJyb3JzLmJsb2NrZWVJc1lvdXJzZWxmKTtcblx0XHRcdH1cblxuXHRcdFx0Ly8gR2V0IGJsb2NrZWVcblx0XHRcdGNvbnN0IGJsb2NrZWUgPSBhd2FpdCB0aGlzLmdldHRlclNlcnZpY2UuZ2V0VXNlcihwcy51c2VySWQpLmNhdGNoKGVyciA9PiB7XG5cdFx0XHRcdGlmIChlcnIuaWQgPT09ICcxNTM0OGRkZC00MzJkLTQ5YzItOGE1YS04MDY5NzUzYmVjZmYnKSB0aHJvdyBuZXcgQXBpRXJyb3IobWV0YS5lcnJvcnMubm9TdWNoVXNlcik7XG5cdFx0XHRcdHRocm93IGVycjtcblx0XHRcdH0pO1xuXG5cdFx0XHQvLyBDaGVjayBpZiBhbHJlYWR5IGJsb2NraW5nXG5cdFx0XHRjb25zdCBleGlzdCA9IGF3YWl0IHRoaXMuYmxvY2tpbmdzUmVwb3NpdG9yeS5leGlzdHMoe1xuXHRcdFx0XHR3aGVyZToge1xuXHRcdFx0XHRcdGJsb2NrZXJJZDogYmxvY2tlci5pZCxcblx0XHRcdFx0XHRibG9ja2VlSWQ6IGJsb2NrZWUuaWQsXG5cdFx0XHRcdH0sXG5cdFx0XHR9KTtcblxuXHRcdFx0aWYgKGV4aXN0KSB7XG5cdFx0XHRcdHRocm93IG5ldyBBcGlFcnJvcihtZXRhLmVycm9ycy5hbHJlYWR5QmxvY2tpbmcpO1xuXHRcdFx0fVxuXG5cdFx0XHRhd2FpdCB0aGlzLnVzZXJCbG9ja2luZ1NlcnZpY2UuYmxvY2soYmxvY2tlciwgYmxvY2tlZSk7XG5cblx0XHRcdHJldHVybiBhd2FpdCB0aGlzLnVzZXJFbnRpdHlTZXJ2aWNlLnBhY2soYmxvY2tlZS5pZCwgYmxvY2tlciwge1xuXHRcdFx0XHRzY2hlbWE6ICdVc2VyRGV0YWlsZWROb3RNZScsXG5cdFx0XHR9KTtcblx0XHR9KTtcblx0fVxufVxuIl0sIm5hbWVzIjpbIm1zIiwiSW5qZWN0IiwiSW5qZWN0YWJsZSIsIkVuZHBvaW50IiwiVXNlckVudGl0eVNlcnZpY2UiLCJVc2VyQmxvY2tpbmdTZXJ2aWNlIiwiREkiLCJHZXR0ZXJTZXJ2aWNlIiwiQXBpRXJyb3IiLCJtZXRhIiwidGFncyIsImxpbWl0IiwiZHVyYXRpb24iLCJtYXgiLCJyZXF1aXJlQ3JlZGVudGlhbCIsImtpbmQiLCJlcnJvcnMiLCJub1N1Y2hVc2VyIiwibWVzc2FnZSIsImNvZGUiLCJpZCIsImJsb2NrZWVJc1lvdXJzZWxmIiwiYWxyZWFkeUJsb2NraW5nIiwicmVzIiwidHlwZSIsIm9wdGlvbmFsIiwibnVsbGFibGUiLCJyZWYiLCJwYXJhbURlZiIsInByb3BlcnRpZXMiLCJ1c2VySWQiLCJmb3JtYXQiLCJyZXF1aXJlZCIsInVzZXJzUmVwb3NpdG9yeSIsImJsb2NraW5nc1JlcG9zaXRvcnkiLCJ1c2VyRW50aXR5U2VydmljZSIsImdldHRlclNlcnZpY2UiLCJ1c2VyQmxvY2tpbmdTZXJ2aWNlIiwicHMiLCJtZSIsImJsb2NrZXIiLCJmaW5kT25lQnlPckZhaWwiLCJibG9ja2VlIiwiZ2V0VXNlciIsImNhdGNoIiwiZXJyIiwiZXhpc3QiLCJleGlzdHMiLCJ3aGVyZSIsImJsb2NrZXJJZCIsImJsb2NrZWVJZCIsImJsb2NrIiwicGFjayIsInNjaGVtYSJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxPQUFPQSxRQUFRLEtBQUs7QUFDcEIsU0FBU0MsTUFBTSxFQUFFQyxVQUFVLFFBQVEsaUJBQWlCO0FBQ3BELFNBQVNDLFFBQVEsUUFBUSx5QkFBZ0M7QUFFekQsU0FBU0MsaUJBQWlCLFFBQVEsaURBQXVDO0FBQ3pFLFNBQVNDLG1CQUFtQixRQUFRLDBDQUFnQztBQUNwRSxTQUFTQyxFQUFFLFFBQVEsNEJBQWtCO0FBQ3JDLFNBQVNDLGFBQWEsUUFBUSx5QkFBZ0M7QUFDOUQsU0FBU0MsUUFBUSxRQUFRLGlCQUFpQjtBQUUxQyxPQUFPLE1BQU1DLE9BQU87SUFDbkJDLE1BQU07UUFBQztLQUFVO0lBRWpCQyxPQUFPO1FBQ05DLFVBQVVaLEdBQUc7UUFDYmEsS0FBSztJQUNOO0lBRUFDLG1CQUFtQjtJQUVuQkMsTUFBTTtJQUVOQyxRQUFRO1FBQ1BDLFlBQVk7WUFDWEMsU0FBUztZQUNUQyxNQUFNO1lBQ05DLElBQUk7UUFDTDtRQUVBQyxtQkFBbUI7WUFDbEJILFNBQVM7WUFDVEMsTUFBTTtZQUNOQyxJQUFJO1FBQ0w7UUFFQUUsaUJBQWlCO1lBQ2hCSixTQUFTO1lBQ1RDLE1BQU07WUFDTkMsSUFBSTtRQUNMO0lBQ0Q7SUFFQUcsS0FBSztRQUNKQyxNQUFNO1FBQ05DLFVBQVU7UUFBT0MsVUFBVTtRQUMzQkMsS0FBSztJQUNOO0FBQ0QsRUFBVztBQUVYLE9BQU8sTUFBTUMsV0FBVztJQUN2QkosTUFBTTtJQUNOSyxZQUFZO1FBQ1hDLFFBQVE7WUFBRU4sTUFBTTtZQUFVTyxRQUFRO1FBQWE7SUFDaEQ7SUFDQUMsVUFBVTtRQUFDO0tBQVM7QUFDckIsRUFBVztBQUdYLGVBQWUscUJBQWM3Qjs7Ozs7O0lBQzVCLFlBQ0MsQUFDUThCLGVBQWdDLEVBRXhDLEFBQ1FDLG1CQUF3QyxFQUVoRCxBQUFRQyxpQkFBb0MsRUFDNUMsQUFBUUMsYUFBNEIsRUFDcEMsQUFBUUMsbUJBQXdDLENBQy9DO1FBQ0QsS0FBSyxDQUFDNUIsTUFBTW1CLFVBQVUsT0FBT1UsSUFBSUM7WUFDaEMsTUFBTUMsVUFBVSxNQUFNLElBQUksQ0FBQ1AsZUFBZSxDQUFDUSxlQUFlLENBQUM7Z0JBQUVyQixJQUFJbUIsR0FBR25CLEVBQUU7WUFBQztZQUV2RSxPQUFPO1lBQ1AsSUFBSW1CLEdBQUduQixFQUFFLEtBQUtrQixHQUFHUixNQUFNLEVBQUU7Z0JBQ3hCLE1BQU0sSUFBSXRCLFNBQVNDLEtBQUtPLE1BQU0sQ0FBQ0ssaUJBQWlCO1lBQ2pEO1lBRUEsY0FBYztZQUNkLE1BQU1xQixVQUFVLE1BQU0sSUFBSSxDQUFDTixhQUFhLENBQUNPLE9BQU8sQ0FBQ0wsR0FBR1IsTUFBTSxFQUFFYyxLQUFLLENBQUNDLENBQUFBO2dCQUNqRSxJQUFJQSxJQUFJekIsRUFBRSxLQUFLLHdDQUF3QyxNQUFNLElBQUlaLFNBQVNDLEtBQUtPLE1BQU0sQ0FBQ0MsVUFBVTtnQkFDaEcsTUFBTTRCO1lBQ1A7WUFFQSw0QkFBNEI7WUFDNUIsTUFBTUMsUUFBUSxNQUFNLElBQUksQ0FBQ1osbUJBQW1CLENBQUNhLE1BQU0sQ0FBQztnQkFDbkRDLE9BQU87b0JBQ05DLFdBQVdULFFBQVFwQixFQUFFO29CQUNyQjhCLFdBQVdSLFFBQVF0QixFQUFFO2dCQUN0QjtZQUNEO1lBRUEsSUFBSTBCLE9BQU87Z0JBQ1YsTUFBTSxJQUFJdEMsU0FBU0MsS0FBS08sTUFBTSxDQUFDTSxlQUFlO1lBQy9DO1lBRUEsTUFBTSxJQUFJLENBQUNlLG1CQUFtQixDQUFDYyxLQUFLLENBQUNYLFNBQVNFO1lBRTlDLE9BQU8sTUFBTSxJQUFJLENBQUNQLGlCQUFpQixDQUFDaUIsSUFBSSxDQUFDVixRQUFRdEIsRUFBRSxFQUFFb0IsU0FBUztnQkFDN0RhLFFBQVE7WUFDVDtRQUNELFNBeENRcEIsa0JBQUFBLHNCQUdBQyxzQkFBQUEsMEJBRUFDLG9CQUFBQSx3QkFDQUMsZ0JBQUFBLG9CQUNBQyxzQkFBQUE7SUFrQ1Q7QUFDRDs7OzJCQTNDYUo7MkJBR0FDIn0=