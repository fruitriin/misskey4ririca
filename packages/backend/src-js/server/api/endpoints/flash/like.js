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
import { IdService } from "../../../../core/IdService.js";
import { Endpoint } from "../../endpoint-base.js";
import { DI } from "../../../../di-symbols.js";
import { ApiError } from "../../error.js";
export const meta = {
    tags: [
        'flash'
    ],
    requireCredential: true,
    prohibitMoved: true,
    kind: 'write:flash-likes',
    errors: {
        noSuchFlash: {
            message: 'No such flash.',
            code: 'NO_SUCH_FLASH',
            id: 'c07c1491-9161-4c5c-9d75-01906f911f73'
        },
        yourFlash: {
            message: 'You cannot like your flash.',
            code: 'YOUR_FLASH',
            id: '3fd8a0e7-5955-4ba9-85bb-bf3e0c30e13b'
        },
        alreadyLiked: {
            message: 'The flash has already been liked.',
            code: 'ALREADY_LIKED',
            id: '010065cf-ad43-40df-8067-abff9f4686e3'
        }
    }
};
export const paramDef = {
    type: 'object',
    properties: {
        flashId: {
            type: 'string',
            format: 'misskey:id'
        }
    },
    required: [
        'flashId'
    ]
};
export default class _class extends Endpoint {
    flashsRepository;
    flashLikesRepository;
    idService;
    constructor(flashsRepository, flashLikesRepository, idService){
        super(meta, paramDef, async (ps, me)=>{
            const flash = await this.flashsRepository.findOneBy({
                id: ps.flashId
            });
            if (flash == null) {
                throw new ApiError(meta.errors.noSuchFlash);
            }
            if (flash.userId === me.id) {
                throw new ApiError(meta.errors.yourFlash);
            }
            // if already liked
            const exist = await this.flashLikesRepository.exists({
                where: {
                    flashId: flash.id,
                    userId: me.id
                }
            });
            if (exist) {
                throw new ApiError(meta.errors.alreadyLiked);
            }
            // Create like
            await this.flashLikesRepository.insert({
                id: this.idService.gen(),
                flashId: flash.id,
                userId: me.id
            });
            this.flashsRepository.increment({
                id: flash.id
            }, 'likedCount', 1);
        }), this.flashsRepository = flashsRepository, this.flashLikesRepository = flashLikesRepository, this.idService = idService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.flashsRepository)),
    _ts_param(1, Inject(DI.flashLikesRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof FlashsRepository === "undefined" ? Object : FlashsRepository,
        typeof FlashLikesRepository === "undefined" ? Object : FlashLikesRepository,
        typeof IdService === "undefined" ? Object : IdService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9mbGFzaC9saWtlLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBJbmplY3QsIEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgdHlwZSB7IEZsYXNoc1JlcG9zaXRvcnksIEZsYXNoTGlrZXNSZXBvc2l0b3J5IH0gZnJvbSAnQC9tb2RlbHMvXy5qcyc7XG5pbXBvcnQgeyBJZFNlcnZpY2UgfSBmcm9tICdAL2NvcmUvSWRTZXJ2aWNlLmpzJztcbmltcG9ydCB7IEVuZHBvaW50IH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL2VuZHBvaW50LWJhc2UuanMnO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuaW1wb3J0IHsgQXBpRXJyb3IgfSBmcm9tICcuLi8uLi9lcnJvci5qcyc7XG5cbmV4cG9ydCBjb25zdCBtZXRhID0ge1xuXHR0YWdzOiBbJ2ZsYXNoJ10sXG5cblx0cmVxdWlyZUNyZWRlbnRpYWw6IHRydWUsXG5cblx0cHJvaGliaXRNb3ZlZDogdHJ1ZSxcblxuXHRraW5kOiAnd3JpdGU6Zmxhc2gtbGlrZXMnLFxuXG5cdGVycm9yczoge1xuXHRcdG5vU3VjaEZsYXNoOiB7XG5cdFx0XHRtZXNzYWdlOiAnTm8gc3VjaCBmbGFzaC4nLFxuXHRcdFx0Y29kZTogJ05PX1NVQ0hfRkxBU0gnLFxuXHRcdFx0aWQ6ICdjMDdjMTQ5MS05MTYxLTRjNWMtOWQ3NS0wMTkwNmY5MTFmNzMnLFxuXHRcdH0sXG5cblx0XHR5b3VyRmxhc2g6IHtcblx0XHRcdG1lc3NhZ2U6ICdZb3UgY2Fubm90IGxpa2UgeW91ciBmbGFzaC4nLFxuXHRcdFx0Y29kZTogJ1lPVVJfRkxBU0gnLFxuXHRcdFx0aWQ6ICczZmQ4YTBlNy01OTU1LTRiYTktODViYi1iZjNlMGMzMGUxM2InLFxuXHRcdH0sXG5cblx0XHRhbHJlYWR5TGlrZWQ6IHtcblx0XHRcdG1lc3NhZ2U6ICdUaGUgZmxhc2ggaGFzIGFscmVhZHkgYmVlbiBsaWtlZC4nLFxuXHRcdFx0Y29kZTogJ0FMUkVBRFlfTElLRUQnLFxuXHRcdFx0aWQ6ICcwMTAwNjVjZi1hZDQzLTQwZGYtODA2Ny1hYmZmOWY0Njg2ZTMnLFxuXHRcdH0sXG5cdH0sXG59IGFzIGNvbnN0O1xuXG5leHBvcnQgY29uc3QgcGFyYW1EZWYgPSB7XG5cdHR5cGU6ICdvYmplY3QnLFxuXHRwcm9wZXJ0aWVzOiB7XG5cdFx0Zmxhc2hJZDogeyB0eXBlOiAnc3RyaW5nJywgZm9ybWF0OiAnbWlzc2tleTppZCcgfSxcblx0fSxcblx0cmVxdWlyZWQ6IFsnZmxhc2hJZCddLFxufSBhcyBjb25zdDtcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGRlZmF1bHQgY2xhc3MgZXh0ZW5kcyBFbmRwb2ludDx0eXBlb2YgbWV0YSwgdHlwZW9mIHBhcmFtRGVmPiB7IC8vIGVzbGludC1kaXNhYmxlLWxpbmUgaW1wb3J0L25vLWRlZmF1bHQtZXhwb3J0XG5cdGNvbnN0cnVjdG9yKFxuXHRcdEBJbmplY3QoREkuZmxhc2hzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIGZsYXNoc1JlcG9zaXRvcnk6IEZsYXNoc1JlcG9zaXRvcnksXG5cblx0XHRASW5qZWN0KERJLmZsYXNoTGlrZXNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgZmxhc2hMaWtlc1JlcG9zaXRvcnk6IEZsYXNoTGlrZXNSZXBvc2l0b3J5LFxuXG5cdFx0cHJpdmF0ZSBpZFNlcnZpY2U6IElkU2VydmljZSxcblx0KSB7XG5cdFx0c3VwZXIobWV0YSwgcGFyYW1EZWYsIGFzeW5jIChwcywgbWUpID0+IHtcblx0XHRcdGNvbnN0IGZsYXNoID0gYXdhaXQgdGhpcy5mbGFzaHNSZXBvc2l0b3J5LmZpbmRPbmVCeSh7IGlkOiBwcy5mbGFzaElkIH0pO1xuXHRcdFx0aWYgKGZsYXNoID09IG51bGwpIHtcblx0XHRcdFx0dGhyb3cgbmV3IEFwaUVycm9yKG1ldGEuZXJyb3JzLm5vU3VjaEZsYXNoKTtcblx0XHRcdH1cblxuXHRcdFx0aWYgKGZsYXNoLnVzZXJJZCA9PT0gbWUuaWQpIHtcblx0XHRcdFx0dGhyb3cgbmV3IEFwaUVycm9yKG1ldGEuZXJyb3JzLnlvdXJGbGFzaCk7XG5cdFx0XHR9XG5cblx0XHRcdC8vIGlmIGFscmVhZHkgbGlrZWRcblx0XHRcdGNvbnN0IGV4aXN0ID0gYXdhaXQgdGhpcy5mbGFzaExpa2VzUmVwb3NpdG9yeS5leGlzdHMoe1xuXHRcdFx0XHR3aGVyZToge1xuXHRcdFx0XHRcdGZsYXNoSWQ6IGZsYXNoLmlkLFxuXHRcdFx0XHRcdHVzZXJJZDogbWUuaWQsXG5cdFx0XHRcdH0sXG5cdFx0XHR9KTtcblxuXHRcdFx0aWYgKGV4aXN0KSB7XG5cdFx0XHRcdHRocm93IG5ldyBBcGlFcnJvcihtZXRhLmVycm9ycy5hbHJlYWR5TGlrZWQpO1xuXHRcdFx0fVxuXG5cdFx0XHQvLyBDcmVhdGUgbGlrZVxuXHRcdFx0YXdhaXQgdGhpcy5mbGFzaExpa2VzUmVwb3NpdG9yeS5pbnNlcnQoe1xuXHRcdFx0XHRpZDogdGhpcy5pZFNlcnZpY2UuZ2VuKCksXG5cdFx0XHRcdGZsYXNoSWQ6IGZsYXNoLmlkLFxuXHRcdFx0XHR1c2VySWQ6IG1lLmlkLFxuXHRcdFx0fSk7XG5cblx0XHRcdHRoaXMuZmxhc2hzUmVwb3NpdG9yeS5pbmNyZW1lbnQoeyBpZDogZmxhc2guaWQgfSwgJ2xpa2VkQ291bnQnLCAxKTtcblx0XHR9KTtcblx0fVxufVxuIl0sIm5hbWVzIjpbIkluamVjdCIsIkluamVjdGFibGUiLCJJZFNlcnZpY2UiLCJFbmRwb2ludCIsIkRJIiwiQXBpRXJyb3IiLCJtZXRhIiwidGFncyIsInJlcXVpcmVDcmVkZW50aWFsIiwicHJvaGliaXRNb3ZlZCIsImtpbmQiLCJlcnJvcnMiLCJub1N1Y2hGbGFzaCIsIm1lc3NhZ2UiLCJjb2RlIiwiaWQiLCJ5b3VyRmxhc2giLCJhbHJlYWR5TGlrZWQiLCJwYXJhbURlZiIsInR5cGUiLCJwcm9wZXJ0aWVzIiwiZmxhc2hJZCIsImZvcm1hdCIsInJlcXVpcmVkIiwiZmxhc2hzUmVwb3NpdG9yeSIsImZsYXNoTGlrZXNSZXBvc2l0b3J5IiwiaWRTZXJ2aWNlIiwicHMiLCJtZSIsImZsYXNoIiwiZmluZE9uZUJ5IiwidXNlcklkIiwiZXhpc3QiLCJleGlzdHMiLCJ3aGVyZSIsImluc2VydCIsImdlbiIsImluY3JlbWVudCJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxNQUFNLEVBQUVDLFVBQVUsUUFBUSxpQkFBaUI7QUFFcEQsU0FBU0MsU0FBUyxRQUFRLGdDQUFzQjtBQUNoRCxTQUFTQyxRQUFRLFFBQVEseUJBQWdDO0FBQ3pELFNBQVNDLEVBQUUsUUFBUSw0QkFBa0I7QUFDckMsU0FBU0MsUUFBUSxRQUFRLGlCQUFpQjtBQUUxQyxPQUFPLE1BQU1DLE9BQU87SUFDbkJDLE1BQU07UUFBQztLQUFRO0lBRWZDLG1CQUFtQjtJQUVuQkMsZUFBZTtJQUVmQyxNQUFNO0lBRU5DLFFBQVE7UUFDUEMsYUFBYTtZQUNaQyxTQUFTO1lBQ1RDLE1BQU07WUFDTkMsSUFBSTtRQUNMO1FBRUFDLFdBQVc7WUFDVkgsU0FBUztZQUNUQyxNQUFNO1lBQ05DLElBQUk7UUFDTDtRQUVBRSxjQUFjO1lBQ2JKLFNBQVM7WUFDVEMsTUFBTTtZQUNOQyxJQUFJO1FBQ0w7SUFDRDtBQUNELEVBQVc7QUFFWCxPQUFPLE1BQU1HLFdBQVc7SUFDdkJDLE1BQU07SUFDTkMsWUFBWTtRQUNYQyxTQUFTO1lBQUVGLE1BQU07WUFBVUcsUUFBUTtRQUFhO0lBQ2pEO0lBQ0FDLFVBQVU7UUFBQztLQUFVO0FBQ3RCLEVBQVc7QUFHWCxlQUFlLHFCQUFjcEI7Ozs7SUFDNUIsWUFDQyxBQUNRcUIsZ0JBQWtDLEVBRTFDLEFBQ1FDLG9CQUEwQyxFQUVsRCxBQUFRQyxTQUFvQixDQUMzQjtRQUNELEtBQUssQ0FBQ3BCLE1BQU1ZLFVBQVUsT0FBT1MsSUFBSUM7WUFDaEMsTUFBTUMsUUFBUSxNQUFNLElBQUksQ0FBQ0wsZ0JBQWdCLENBQUNNLFNBQVMsQ0FBQztnQkFBRWYsSUFBSVksR0FBR04sT0FBTztZQUFDO1lBQ3JFLElBQUlRLFNBQVMsTUFBTTtnQkFDbEIsTUFBTSxJQUFJeEIsU0FBU0MsS0FBS0ssTUFBTSxDQUFDQyxXQUFXO1lBQzNDO1lBRUEsSUFBSWlCLE1BQU1FLE1BQU0sS0FBS0gsR0FBR2IsRUFBRSxFQUFFO2dCQUMzQixNQUFNLElBQUlWLFNBQVNDLEtBQUtLLE1BQU0sQ0FBQ0ssU0FBUztZQUN6QztZQUVBLG1CQUFtQjtZQUNuQixNQUFNZ0IsUUFBUSxNQUFNLElBQUksQ0FBQ1Asb0JBQW9CLENBQUNRLE1BQU0sQ0FBQztnQkFDcERDLE9BQU87b0JBQ05iLFNBQVNRLE1BQU1kLEVBQUU7b0JBQ2pCZ0IsUUFBUUgsR0FBR2IsRUFBRTtnQkFDZDtZQUNEO1lBRUEsSUFBSWlCLE9BQU87Z0JBQ1YsTUFBTSxJQUFJM0IsU0FBU0MsS0FBS0ssTUFBTSxDQUFDTSxZQUFZO1lBQzVDO1lBRUEsY0FBYztZQUNkLE1BQU0sSUFBSSxDQUFDUSxvQkFBb0IsQ0FBQ1UsTUFBTSxDQUFDO2dCQUN0Q3BCLElBQUksSUFBSSxDQUFDVyxTQUFTLENBQUNVLEdBQUc7Z0JBQ3RCZixTQUFTUSxNQUFNZCxFQUFFO2dCQUNqQmdCLFFBQVFILEdBQUdiLEVBQUU7WUFDZDtZQUVBLElBQUksQ0FBQ1MsZ0JBQWdCLENBQUNhLFNBQVMsQ0FBQztnQkFBRXRCLElBQUljLE1BQU1kLEVBQUU7WUFBQyxHQUFHLGNBQWM7UUFDakUsU0FyQ1FTLG1CQUFBQSx1QkFHQUMsdUJBQUFBLDJCQUVBQyxZQUFBQTtJQWlDVDtBQUNEOzs7MkJBeENhRjsyQkFHQUMifQ==