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
import { IdService } from "../../../../core/IdService.js";
import { DI } from "../../../../di-symbols.js";
import { GetterService } from "../../GetterService.js";
import { ApiError } from "../../error.js";
export const meta = {
    tags: [
        'account'
    ],
    requireCredential: true,
    kind: 'write:account',
    errors: {
        noSuchUser: {
            message: 'No such user.',
            code: 'NO_SUCH_USER',
            id: '6fef56f3-e765-4957-88e5-c6f65329b8a5'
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
        memo: {
            type: 'string',
            nullable: true,
            description: 'A personal memo for the target user. If null or empty, delete the memo.'
        }
    },
    required: [
        'userId',
        'memo'
    ]
};
export default class _class extends Endpoint {
    userMemosRepository;
    getterService;
    idService;
    constructor(userMemosRepository, getterService, idService){
        super(meta, paramDef, async (ps, me)=>{
            // Get target
            const target = await this.getterService.getUser(ps.userId).catch((err)=>{
                if (err.id === '15348ddd-432d-49c2-8a5a-8069753becff') throw new ApiError(meta.errors.noSuchUser);
                throw err;
            });
            // 引数がnullか空文字であれば、パーソナルメモを削除する
            if (ps.memo === '' || ps.memo == null) {
                await this.userMemosRepository.delete({
                    userId: me.id,
                    targetUserId: target.id
                });
                return;
            }
            // 以前に作成されたパーソナルメモがあるかどうか確認
            const previousMemo = await this.userMemosRepository.findOneBy({
                userId: me.id,
                targetUserId: target.id
            });
            if (!previousMemo) {
                await this.userMemosRepository.insert({
                    id: this.idService.gen(),
                    userId: me.id,
                    targetUserId: target.id,
                    memo: ps.memo
                });
            } else {
                await this.userMemosRepository.update(previousMemo.id, {
                    userId: me.id,
                    targetUserId: target.id,
                    memo: ps.memo
                });
            }
        }), this.userMemosRepository = userMemosRepository, this.getterService = getterService, this.idService = idService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.userMemosRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof UserMemoRepository === "undefined" ? Object : UserMemoRepository,
        typeof GetterService === "undefined" ? Object : GetterService,
        typeof IdService === "undefined" ? Object : IdService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy91c2Vycy91cGRhdGUtbWVtby50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0LCBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHsgRW5kcG9pbnQgfSBmcm9tICdAL3NlcnZlci9hcGkvZW5kcG9pbnQtYmFzZS5qcyc7XG5pbXBvcnQgeyBJZFNlcnZpY2UgfSBmcm9tICdAL2NvcmUvSWRTZXJ2aWNlLmpzJztcbmltcG9ydCB0eXBlIHsgVXNlck1lbW9SZXBvc2l0b3J5IH0gZnJvbSAnQC9tb2RlbHMvXy5qcyc7XG5pbXBvcnQgeyBESSB9IGZyb20gJ0AvZGktc3ltYm9scy5qcyc7XG5pbXBvcnQgeyBHZXR0ZXJTZXJ2aWNlIH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL0dldHRlclNlcnZpY2UuanMnO1xuaW1wb3J0IHsgQXBpRXJyb3IgfSBmcm9tICcuLi8uLi9lcnJvci5qcyc7XG5cbmV4cG9ydCBjb25zdCBtZXRhID0ge1xuXHR0YWdzOiBbJ2FjY291bnQnXSxcblxuXHRyZXF1aXJlQ3JlZGVudGlhbDogdHJ1ZSxcblxuXHRraW5kOiAnd3JpdGU6YWNjb3VudCcsXG5cblx0ZXJyb3JzOiB7XG5cdFx0bm9TdWNoVXNlcjoge1xuXHRcdFx0bWVzc2FnZTogJ05vIHN1Y2ggdXNlci4nLFxuXHRcdFx0Y29kZTogJ05PX1NVQ0hfVVNFUicsXG5cdFx0XHRpZDogJzZmZWY1NmYzLWU3NjUtNDk1Ny04OGU1LWM2ZjY1MzI5YjhhNScsXG5cdFx0fSxcblx0fSxcbn0gYXMgY29uc3Q7XG5cbmV4cG9ydCBjb25zdCBwYXJhbURlZiA9IHtcblx0dHlwZTogJ29iamVjdCcsXG5cdHByb3BlcnRpZXM6IHtcblx0XHR1c2VySWQ6IHsgdHlwZTogJ3N0cmluZycsIGZvcm1hdDogJ21pc3NrZXk6aWQnIH0sXG5cdFx0bWVtbzoge1xuXHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRudWxsYWJsZTogdHJ1ZSxcblx0XHRcdGRlc2NyaXB0aW9uOiAnQSBwZXJzb25hbCBtZW1vIGZvciB0aGUgdGFyZ2V0IHVzZXIuIElmIG51bGwgb3IgZW1wdHksIGRlbGV0ZSB0aGUgbWVtby4nLFxuXHRcdH0sXG5cdH0sXG5cdHJlcXVpcmVkOiBbJ3VzZXJJZCcsICdtZW1vJ10sXG59IGFzIGNvbnN0O1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgZGVmYXVsdCBjbGFzcyBleHRlbmRzIEVuZHBvaW50PHR5cGVvZiBtZXRhLCB0eXBlb2YgcGFyYW1EZWY+IHsgLy8gZXNsaW50LWRpc2FibGUtbGluZSBpbXBvcnQvbm8tZGVmYXVsdC1leHBvcnRcblx0Y29uc3RydWN0b3IoXG5cdFx0QEluamVjdChESS51c2VyTWVtb3NSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgdXNlck1lbW9zUmVwb3NpdG9yeTogVXNlck1lbW9SZXBvc2l0b3J5LFxuXHRcdHByaXZhdGUgZ2V0dGVyU2VydmljZTogR2V0dGVyU2VydmljZSxcblx0XHRwcml2YXRlIGlkU2VydmljZTogSWRTZXJ2aWNlLFxuXHQpIHtcblx0XHRzdXBlcihtZXRhLCBwYXJhbURlZiwgYXN5bmMgKHBzLCBtZSkgPT4ge1xuXHRcdFx0Ly8gR2V0IHRhcmdldFxuXHRcdFx0Y29uc3QgdGFyZ2V0ID0gYXdhaXQgdGhpcy5nZXR0ZXJTZXJ2aWNlLmdldFVzZXIocHMudXNlcklkKS5jYXRjaChlcnIgPT4ge1xuXHRcdFx0XHRpZiAoZXJyLmlkID09PSAnMTUzNDhkZGQtNDMyZC00OWMyLThhNWEtODA2OTc1M2JlY2ZmJykgdGhyb3cgbmV3IEFwaUVycm9yKG1ldGEuZXJyb3JzLm5vU3VjaFVzZXIpO1xuXHRcdFx0XHR0aHJvdyBlcnI7XG5cdFx0XHR9KTtcblxuXHRcdFx0Ly8g5byV5pWw44GMbnVsbOOBi+epuuaWh+Wtl+OBp+OBguOCjOOBsOOAgeODkeODvOOCveODiuODq+ODoeODouOCkuWJiumZpOOBmeOCi1xuXHRcdFx0aWYgKHBzLm1lbW8gPT09ICcnIHx8IHBzLm1lbW8gPT0gbnVsbCkge1xuXHRcdFx0XHRhd2FpdCB0aGlzLnVzZXJNZW1vc1JlcG9zaXRvcnkuZGVsZXRlKHtcblx0XHRcdFx0XHR1c2VySWQ6IG1lLmlkLFxuXHRcdFx0XHRcdHRhcmdldFVzZXJJZDogdGFyZ2V0LmlkLFxuXHRcdFx0XHR9KTtcblx0XHRcdFx0cmV0dXJuO1xuXHRcdFx0fVxuXG5cdFx0XHQvLyDku6XliY3jgavkvZzmiJDjgZXjgozjgZ/jg5Hjg7zjgr3jg4rjg6vjg6Hjg6LjgYzjgYLjgovjgYvjganjgYbjgYvnorroqo1cblx0XHRcdGNvbnN0IHByZXZpb3VzTWVtbyA9IGF3YWl0IHRoaXMudXNlck1lbW9zUmVwb3NpdG9yeS5maW5kT25lQnkoe1xuXHRcdFx0XHR1c2VySWQ6IG1lLmlkLFxuXHRcdFx0XHR0YXJnZXRVc2VySWQ6IHRhcmdldC5pZCxcblx0XHRcdH0pO1xuXG5cdFx0XHRpZiAoIXByZXZpb3VzTWVtbykge1xuXHRcdFx0XHRhd2FpdCB0aGlzLnVzZXJNZW1vc1JlcG9zaXRvcnkuaW5zZXJ0KHtcblx0XHRcdFx0XHRpZDogdGhpcy5pZFNlcnZpY2UuZ2VuKCksXG5cdFx0XHRcdFx0dXNlcklkOiBtZS5pZCxcblx0XHRcdFx0XHR0YXJnZXRVc2VySWQ6IHRhcmdldC5pZCxcblx0XHRcdFx0XHRtZW1vOiBwcy5tZW1vLFxuXHRcdFx0XHR9KTtcblx0XHRcdH0gZWxzZSB7XG5cdFx0XHRcdGF3YWl0IHRoaXMudXNlck1lbW9zUmVwb3NpdG9yeS51cGRhdGUocHJldmlvdXNNZW1vLmlkLCB7XG5cdFx0XHRcdFx0dXNlcklkOiBtZS5pZCxcblx0XHRcdFx0XHR0YXJnZXRVc2VySWQ6IHRhcmdldC5pZCxcblx0XHRcdFx0XHRtZW1vOiBwcy5tZW1vLFxuXHRcdFx0XHR9KTtcblx0XHRcdH1cblx0XHR9KTtcblx0fVxufVxuIl0sIm5hbWVzIjpbIkluamVjdCIsIkluamVjdGFibGUiLCJFbmRwb2ludCIsIklkU2VydmljZSIsIkRJIiwiR2V0dGVyU2VydmljZSIsIkFwaUVycm9yIiwibWV0YSIsInRhZ3MiLCJyZXF1aXJlQ3JlZGVudGlhbCIsImtpbmQiLCJlcnJvcnMiLCJub1N1Y2hVc2VyIiwibWVzc2FnZSIsImNvZGUiLCJpZCIsInBhcmFtRGVmIiwidHlwZSIsInByb3BlcnRpZXMiLCJ1c2VySWQiLCJmb3JtYXQiLCJtZW1vIiwibnVsbGFibGUiLCJkZXNjcmlwdGlvbiIsInJlcXVpcmVkIiwidXNlck1lbW9zUmVwb3NpdG9yeSIsImdldHRlclNlcnZpY2UiLCJpZFNlcnZpY2UiLCJwcyIsIm1lIiwidGFyZ2V0IiwiZ2V0VXNlciIsImNhdGNoIiwiZXJyIiwiZGVsZXRlIiwidGFyZ2V0VXNlcklkIiwicHJldmlvdXNNZW1vIiwiZmluZE9uZUJ5IiwiaW5zZXJ0IiwiZ2VuIiwidXBkYXRlIl0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLE1BQU0sRUFBRUMsVUFBVSxRQUFRLGlCQUFpQjtBQUNwRCxTQUFTQyxRQUFRLFFBQVEseUJBQWdDO0FBQ3pELFNBQVNDLFNBQVMsUUFBUSxnQ0FBc0I7QUFFaEQsU0FBU0MsRUFBRSxRQUFRLDRCQUFrQjtBQUNyQyxTQUFTQyxhQUFhLFFBQVEseUJBQWdDO0FBQzlELFNBQVNDLFFBQVEsUUFBUSxpQkFBaUI7QUFFMUMsT0FBTyxNQUFNQyxPQUFPO0lBQ25CQyxNQUFNO1FBQUM7S0FBVTtJQUVqQkMsbUJBQW1CO0lBRW5CQyxNQUFNO0lBRU5DLFFBQVE7UUFDUEMsWUFBWTtZQUNYQyxTQUFTO1lBQ1RDLE1BQU07WUFDTkMsSUFBSTtRQUNMO0lBQ0Q7QUFDRCxFQUFXO0FBRVgsT0FBTyxNQUFNQyxXQUFXO0lBQ3ZCQyxNQUFNO0lBQ05DLFlBQVk7UUFDWEMsUUFBUTtZQUFFRixNQUFNO1lBQVVHLFFBQVE7UUFBYTtRQUMvQ0MsTUFBTTtZQUNMSixNQUFNO1lBQ05LLFVBQVU7WUFDVkMsYUFBYTtRQUNkO0lBQ0Q7SUFDQUMsVUFBVTtRQUFDO1FBQVU7S0FBTztBQUM3QixFQUFXO0FBR1gsZUFBZSxxQkFBY3RCOzs7O0lBQzVCLFlBQ0MsQUFDUXVCLG1CQUF1QyxFQUMvQyxBQUFRQyxhQUE0QixFQUNwQyxBQUFRQyxTQUFvQixDQUMzQjtRQUNELEtBQUssQ0FBQ3BCLE1BQU1TLFVBQVUsT0FBT1ksSUFBSUM7WUFDaEMsYUFBYTtZQUNiLE1BQU1DLFNBQVMsTUFBTSxJQUFJLENBQUNKLGFBQWEsQ0FBQ0ssT0FBTyxDQUFDSCxHQUFHVCxNQUFNLEVBQUVhLEtBQUssQ0FBQ0MsQ0FBQUE7Z0JBQ2hFLElBQUlBLElBQUlsQixFQUFFLEtBQUssd0NBQXdDLE1BQU0sSUFBSVQsU0FBU0MsS0FBS0ksTUFBTSxDQUFDQyxVQUFVO2dCQUNoRyxNQUFNcUI7WUFDUDtZQUVBLCtCQUErQjtZQUMvQixJQUFJTCxHQUFHUCxJQUFJLEtBQUssTUFBTU8sR0FBR1AsSUFBSSxJQUFJLE1BQU07Z0JBQ3RDLE1BQU0sSUFBSSxDQUFDSSxtQkFBbUIsQ0FBQ1MsTUFBTSxDQUFDO29CQUNyQ2YsUUFBUVUsR0FBR2QsRUFBRTtvQkFDYm9CLGNBQWNMLE9BQU9mLEVBQUU7Z0JBQ3hCO2dCQUNBO1lBQ0Q7WUFFQSwyQkFBMkI7WUFDM0IsTUFBTXFCLGVBQWUsTUFBTSxJQUFJLENBQUNYLG1CQUFtQixDQUFDWSxTQUFTLENBQUM7Z0JBQzdEbEIsUUFBUVUsR0FBR2QsRUFBRTtnQkFDYm9CLGNBQWNMLE9BQU9mLEVBQUU7WUFDeEI7WUFFQSxJQUFJLENBQUNxQixjQUFjO2dCQUNsQixNQUFNLElBQUksQ0FBQ1gsbUJBQW1CLENBQUNhLE1BQU0sQ0FBQztvQkFDckN2QixJQUFJLElBQUksQ0FBQ1ksU0FBUyxDQUFDWSxHQUFHO29CQUN0QnBCLFFBQVFVLEdBQUdkLEVBQUU7b0JBQ2JvQixjQUFjTCxPQUFPZixFQUFFO29CQUN2Qk0sTUFBTU8sR0FBR1AsSUFBSTtnQkFDZDtZQUNELE9BQU87Z0JBQ04sTUFBTSxJQUFJLENBQUNJLG1CQUFtQixDQUFDZSxNQUFNLENBQUNKLGFBQWFyQixFQUFFLEVBQUU7b0JBQ3RESSxRQUFRVSxHQUFHZCxFQUFFO29CQUNib0IsY0FBY0wsT0FBT2YsRUFBRTtvQkFDdkJNLE1BQU1PLEdBQUdQLElBQUk7Z0JBQ2Q7WUFDRDtRQUNELFNBeENRSSxzQkFBQUEsMEJBQ0FDLGdCQUFBQSxvQkFDQUMsWUFBQUE7SUF1Q1Q7QUFDRDs7OzJCQTNDYUYifQ==