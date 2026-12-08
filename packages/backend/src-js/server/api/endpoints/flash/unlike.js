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
            id: 'afe8424a-a69e-432d-a5f2-2f0740c62410'
        },
        notLiked: {
            message: 'You have not liked that flash.',
            code: 'NOT_LIKED',
            id: '755f25a7-9871-4f65-9f34-51eaad9ae0ac'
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
    constructor(flashsRepository, flashLikesRepository){
        super(meta, paramDef, async (ps, me)=>{
            const flash = await this.flashsRepository.findOneBy({
                id: ps.flashId
            });
            if (flash == null) {
                throw new ApiError(meta.errors.noSuchFlash);
            }
            const exist = await this.flashLikesRepository.findOneBy({
                flashId: flash.id,
                userId: me.id
            });
            if (exist == null) {
                throw new ApiError(meta.errors.notLiked);
            }
            // Delete like
            await this.flashLikesRepository.delete(exist.id);
            this.flashsRepository.decrement({
                id: flash.id
            }, 'likedCount', 1);
        }), this.flashsRepository = flashsRepository, this.flashLikesRepository = flashLikesRepository;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.flashsRepository)),
    _ts_param(1, Inject(DI.flashLikesRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof FlashsRepository === "undefined" ? Object : FlashsRepository,
        typeof FlashLikesRepository === "undefined" ? Object : FlashLikesRepository
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9mbGFzaC91bmxpa2UudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEluamVjdCwgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB0eXBlIHsgRmxhc2hzUmVwb3NpdG9yeSwgRmxhc2hMaWtlc1JlcG9zaXRvcnkgfSBmcm9tICdAL21vZGVscy9fLmpzJztcbmltcG9ydCB7IEVuZHBvaW50IH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL2VuZHBvaW50LWJhc2UuanMnO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuaW1wb3J0IHsgQXBpRXJyb3IgfSBmcm9tICcuLi8uLi9lcnJvci5qcyc7XG5cbmV4cG9ydCBjb25zdCBtZXRhID0ge1xuXHR0YWdzOiBbJ2ZsYXNoJ10sXG5cblx0cmVxdWlyZUNyZWRlbnRpYWw6IHRydWUsXG5cblx0cHJvaGliaXRNb3ZlZDogdHJ1ZSxcblxuXHRraW5kOiAnd3JpdGU6Zmxhc2gtbGlrZXMnLFxuXG5cdGVycm9yczoge1xuXHRcdG5vU3VjaEZsYXNoOiB7XG5cdFx0XHRtZXNzYWdlOiAnTm8gc3VjaCBmbGFzaC4nLFxuXHRcdFx0Y29kZTogJ05PX1NVQ0hfRkxBU0gnLFxuXHRcdFx0aWQ6ICdhZmU4NDI0YS1hNjllLTQzMmQtYTVmMi0yZjA3NDBjNjI0MTAnLFxuXHRcdH0sXG5cblx0XHRub3RMaWtlZDoge1xuXHRcdFx0bWVzc2FnZTogJ1lvdSBoYXZlIG5vdCBsaWtlZCB0aGF0IGZsYXNoLicsXG5cdFx0XHRjb2RlOiAnTk9UX0xJS0VEJyxcblx0XHRcdGlkOiAnNzU1ZjI1YTctOTg3MS00ZjY1LTlmMzQtNTFlYWFkOWFlMGFjJyxcblx0XHR9LFxuXHR9LFxufSBhcyBjb25zdDtcblxuZXhwb3J0IGNvbnN0IHBhcmFtRGVmID0ge1xuXHR0eXBlOiAnb2JqZWN0Jyxcblx0cHJvcGVydGllczoge1xuXHRcdGZsYXNoSWQ6IHsgdHlwZTogJ3N0cmluZycsIGZvcm1hdDogJ21pc3NrZXk6aWQnIH0sXG5cdH0sXG5cdHJlcXVpcmVkOiBbJ2ZsYXNoSWQnXSxcbn0gYXMgY29uc3Q7XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBkZWZhdWx0IGNsYXNzIGV4dGVuZHMgRW5kcG9pbnQ8dHlwZW9mIG1ldGEsIHR5cGVvZiBwYXJhbURlZj4geyAvLyBlc2xpbnQtZGlzYWJsZS1saW5lIGltcG9ydC9uby1kZWZhdWx0LWV4cG9ydFxuXHRjb25zdHJ1Y3Rvcihcblx0XHRASW5qZWN0KERJLmZsYXNoc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSBmbGFzaHNSZXBvc2l0b3J5OiBGbGFzaHNSZXBvc2l0b3J5LFxuXG5cdFx0QEluamVjdChESS5mbGFzaExpa2VzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIGZsYXNoTGlrZXNSZXBvc2l0b3J5OiBGbGFzaExpa2VzUmVwb3NpdG9yeSxcblx0KSB7XG5cdFx0c3VwZXIobWV0YSwgcGFyYW1EZWYsIGFzeW5jIChwcywgbWUpID0+IHtcblx0XHRcdGNvbnN0IGZsYXNoID0gYXdhaXQgdGhpcy5mbGFzaHNSZXBvc2l0b3J5LmZpbmRPbmVCeSh7IGlkOiBwcy5mbGFzaElkIH0pO1xuXHRcdFx0aWYgKGZsYXNoID09IG51bGwpIHtcblx0XHRcdFx0dGhyb3cgbmV3IEFwaUVycm9yKG1ldGEuZXJyb3JzLm5vU3VjaEZsYXNoKTtcblx0XHRcdH1cblxuXHRcdFx0Y29uc3QgZXhpc3QgPSBhd2FpdCB0aGlzLmZsYXNoTGlrZXNSZXBvc2l0b3J5LmZpbmRPbmVCeSh7XG5cdFx0XHRcdGZsYXNoSWQ6IGZsYXNoLmlkLFxuXHRcdFx0XHR1c2VySWQ6IG1lLmlkLFxuXHRcdFx0fSk7XG5cblx0XHRcdGlmIChleGlzdCA9PSBudWxsKSB7XG5cdFx0XHRcdHRocm93IG5ldyBBcGlFcnJvcihtZXRhLmVycm9ycy5ub3RMaWtlZCk7XG5cdFx0XHR9XG5cblx0XHRcdC8vIERlbGV0ZSBsaWtlXG5cdFx0XHRhd2FpdCB0aGlzLmZsYXNoTGlrZXNSZXBvc2l0b3J5LmRlbGV0ZShleGlzdC5pZCk7XG5cblx0XHRcdHRoaXMuZmxhc2hzUmVwb3NpdG9yeS5kZWNyZW1lbnQoeyBpZDogZmxhc2guaWQgfSwgJ2xpa2VkQ291bnQnLCAxKTtcblx0XHR9KTtcblx0fVxufVxuIl0sIm5hbWVzIjpbIkluamVjdCIsIkluamVjdGFibGUiLCJFbmRwb2ludCIsIkRJIiwiQXBpRXJyb3IiLCJtZXRhIiwidGFncyIsInJlcXVpcmVDcmVkZW50aWFsIiwicHJvaGliaXRNb3ZlZCIsImtpbmQiLCJlcnJvcnMiLCJub1N1Y2hGbGFzaCIsIm1lc3NhZ2UiLCJjb2RlIiwiaWQiLCJub3RMaWtlZCIsInBhcmFtRGVmIiwidHlwZSIsInByb3BlcnRpZXMiLCJmbGFzaElkIiwiZm9ybWF0IiwicmVxdWlyZWQiLCJmbGFzaHNSZXBvc2l0b3J5IiwiZmxhc2hMaWtlc1JlcG9zaXRvcnkiLCJwcyIsIm1lIiwiZmxhc2giLCJmaW5kT25lQnkiLCJleGlzdCIsInVzZXJJZCIsImRlbGV0ZSIsImRlY3JlbWVudCJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxNQUFNLEVBQUVDLFVBQVUsUUFBUSxpQkFBaUI7QUFFcEQsU0FBU0MsUUFBUSxRQUFRLHlCQUFnQztBQUN6RCxTQUFTQyxFQUFFLFFBQVEsNEJBQWtCO0FBQ3JDLFNBQVNDLFFBQVEsUUFBUSxpQkFBaUI7QUFFMUMsT0FBTyxNQUFNQyxPQUFPO0lBQ25CQyxNQUFNO1FBQUM7S0FBUTtJQUVmQyxtQkFBbUI7SUFFbkJDLGVBQWU7SUFFZkMsTUFBTTtJQUVOQyxRQUFRO1FBQ1BDLGFBQWE7WUFDWkMsU0FBUztZQUNUQyxNQUFNO1lBQ05DLElBQUk7UUFDTDtRQUVBQyxVQUFVO1lBQ1RILFNBQVM7WUFDVEMsTUFBTTtZQUNOQyxJQUFJO1FBQ0w7SUFDRDtBQUNELEVBQVc7QUFFWCxPQUFPLE1BQU1FLFdBQVc7SUFDdkJDLE1BQU07SUFDTkMsWUFBWTtRQUNYQyxTQUFTO1lBQUVGLE1BQU07WUFBVUcsUUFBUTtRQUFhO0lBQ2pEO0lBQ0FDLFVBQVU7UUFBQztLQUFVO0FBQ3RCLEVBQVc7QUFHWCxlQUFlLHFCQUFjbkI7OztJQUM1QixZQUNDLEFBQ1FvQixnQkFBa0MsRUFFMUMsQUFDUUMsb0JBQTBDLENBQ2pEO1FBQ0QsS0FBSyxDQUFDbEIsTUFBTVcsVUFBVSxPQUFPUSxJQUFJQztZQUNoQyxNQUFNQyxRQUFRLE1BQU0sSUFBSSxDQUFDSixnQkFBZ0IsQ0FBQ0ssU0FBUyxDQUFDO2dCQUFFYixJQUFJVSxHQUFHTCxPQUFPO1lBQUM7WUFDckUsSUFBSU8sU0FBUyxNQUFNO2dCQUNsQixNQUFNLElBQUl0QixTQUFTQyxLQUFLSyxNQUFNLENBQUNDLFdBQVc7WUFDM0M7WUFFQSxNQUFNaUIsUUFBUSxNQUFNLElBQUksQ0FBQ0wsb0JBQW9CLENBQUNJLFNBQVMsQ0FBQztnQkFDdkRSLFNBQVNPLE1BQU1aLEVBQUU7Z0JBQ2pCZSxRQUFRSixHQUFHWCxFQUFFO1lBQ2Q7WUFFQSxJQUFJYyxTQUFTLE1BQU07Z0JBQ2xCLE1BQU0sSUFBSXhCLFNBQVNDLEtBQUtLLE1BQU0sQ0FBQ0ssUUFBUTtZQUN4QztZQUVBLGNBQWM7WUFDZCxNQUFNLElBQUksQ0FBQ1Esb0JBQW9CLENBQUNPLE1BQU0sQ0FBQ0YsTUFBTWQsRUFBRTtZQUUvQyxJQUFJLENBQUNRLGdCQUFnQixDQUFDUyxTQUFTLENBQUM7Z0JBQUVqQixJQUFJWSxNQUFNWixFQUFFO1lBQUMsR0FBRyxjQUFjO1FBQ2pFLFNBeEJRUSxtQkFBQUEsdUJBR0FDLHVCQUFBQTtJQXNCVDtBQUNEOzs7MkJBM0JhRDsyQkFHQUMifQ==