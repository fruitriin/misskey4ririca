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
        'pages'
    ],
    requireCredential: true,
    prohibitMoved: true,
    kind: 'write:page-likes',
    errors: {
        noSuchPage: {
            message: 'No such page.',
            code: 'NO_SUCH_PAGE',
            id: 'a0d41e20-1993-40bd-890e-f6e560ae648e'
        },
        notLiked: {
            message: 'You have not liked that page.',
            code: 'NOT_LIKED',
            id: 'f5e586b0-ce93-4050-b0e3-7f31af5259ee'
        }
    }
};
export const paramDef = {
    type: 'object',
    properties: {
        pageId: {
            type: 'string',
            format: 'misskey:id'
        }
    },
    required: [
        'pageId'
    ]
};
export default class _class extends Endpoint {
    pagesRepository;
    pageLikesRepository;
    constructor(pagesRepository, pageLikesRepository){
        super(meta, paramDef, async (ps, me)=>{
            const page = await this.pagesRepository.findOneBy({
                id: ps.pageId
            });
            if (page == null) {
                throw new ApiError(meta.errors.noSuchPage);
            }
            const exist = await this.pageLikesRepository.findOneBy({
                pageId: page.id,
                userId: me.id
            });
            if (exist == null) {
                throw new ApiError(meta.errors.notLiked);
            }
            // Delete like
            await this.pageLikesRepository.delete(exist.id);
            this.pagesRepository.decrement({
                id: page.id
            }, 'likedCount', 1);
        }), this.pagesRepository = pagesRepository, this.pageLikesRepository = pageLikesRepository;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.pagesRepository)),
    _ts_param(1, Inject(DI.pageLikesRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof PagesRepository === "undefined" ? Object : PagesRepository,
        typeof PageLikesRepository === "undefined" ? Object : PageLikesRepository
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9wYWdlcy91bmxpa2UudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEluamVjdCwgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB0eXBlIHsgUGFnZXNSZXBvc2l0b3J5LCBQYWdlTGlrZXNSZXBvc2l0b3J5IH0gZnJvbSAnQC9tb2RlbHMvXy5qcyc7XG5pbXBvcnQgeyBFbmRwb2ludCB9IGZyb20gJ0Avc2VydmVyL2FwaS9lbmRwb2ludC1iYXNlLmpzJztcbmltcG9ydCB7IERJIH0gZnJvbSAnQC9kaS1zeW1ib2xzLmpzJztcbmltcG9ydCB7IEFwaUVycm9yIH0gZnJvbSAnLi4vLi4vZXJyb3IuanMnO1xuXG5leHBvcnQgY29uc3QgbWV0YSA9IHtcblx0dGFnczogWydwYWdlcyddLFxuXG5cdHJlcXVpcmVDcmVkZW50aWFsOiB0cnVlLFxuXG5cdHByb2hpYml0TW92ZWQ6IHRydWUsXG5cblx0a2luZDogJ3dyaXRlOnBhZ2UtbGlrZXMnLFxuXG5cdGVycm9yczoge1xuXHRcdG5vU3VjaFBhZ2U6IHtcblx0XHRcdG1lc3NhZ2U6ICdObyBzdWNoIHBhZ2UuJyxcblx0XHRcdGNvZGU6ICdOT19TVUNIX1BBR0UnLFxuXHRcdFx0aWQ6ICdhMGQ0MWUyMC0xOTkzLTQwYmQtODkwZS1mNmU1NjBhZTY0OGUnLFxuXHRcdH0sXG5cblx0XHRub3RMaWtlZDoge1xuXHRcdFx0bWVzc2FnZTogJ1lvdSBoYXZlIG5vdCBsaWtlZCB0aGF0IHBhZ2UuJyxcblx0XHRcdGNvZGU6ICdOT1RfTElLRUQnLFxuXHRcdFx0aWQ6ICdmNWU1ODZiMC1jZTkzLTQwNTAtYjBlMy03ZjMxYWY1MjU5ZWUnLFxuXHRcdH0sXG5cdH0sXG59IGFzIGNvbnN0O1xuXG5leHBvcnQgY29uc3QgcGFyYW1EZWYgPSB7XG5cdHR5cGU6ICdvYmplY3QnLFxuXHRwcm9wZXJ0aWVzOiB7XG5cdFx0cGFnZUlkOiB7IHR5cGU6ICdzdHJpbmcnLCBmb3JtYXQ6ICdtaXNza2V5OmlkJyB9LFxuXHR9LFxuXHRyZXF1aXJlZDogWydwYWdlSWQnXSxcbn0gYXMgY29uc3Q7XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBkZWZhdWx0IGNsYXNzIGV4dGVuZHMgRW5kcG9pbnQ8dHlwZW9mIG1ldGEsIHR5cGVvZiBwYXJhbURlZj4geyAvLyBlc2xpbnQtZGlzYWJsZS1saW5lIGltcG9ydC9uby1kZWZhdWx0LWV4cG9ydFxuXHRjb25zdHJ1Y3Rvcihcblx0XHRASW5qZWN0KERJLnBhZ2VzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIHBhZ2VzUmVwb3NpdG9yeTogUGFnZXNSZXBvc2l0b3J5LFxuXG5cdFx0QEluamVjdChESS5wYWdlTGlrZXNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgcGFnZUxpa2VzUmVwb3NpdG9yeTogUGFnZUxpa2VzUmVwb3NpdG9yeSxcblx0KSB7XG5cdFx0c3VwZXIobWV0YSwgcGFyYW1EZWYsIGFzeW5jIChwcywgbWUpID0+IHtcblx0XHRcdGNvbnN0IHBhZ2UgPSBhd2FpdCB0aGlzLnBhZ2VzUmVwb3NpdG9yeS5maW5kT25lQnkoeyBpZDogcHMucGFnZUlkIH0pO1xuXHRcdFx0aWYgKHBhZ2UgPT0gbnVsbCkge1xuXHRcdFx0XHR0aHJvdyBuZXcgQXBpRXJyb3IobWV0YS5lcnJvcnMubm9TdWNoUGFnZSk7XG5cdFx0XHR9XG5cblx0XHRcdGNvbnN0IGV4aXN0ID0gYXdhaXQgdGhpcy5wYWdlTGlrZXNSZXBvc2l0b3J5LmZpbmRPbmVCeSh7XG5cdFx0XHRcdHBhZ2VJZDogcGFnZS5pZCxcblx0XHRcdFx0dXNlcklkOiBtZS5pZCxcblx0XHRcdH0pO1xuXG5cdFx0XHRpZiAoZXhpc3QgPT0gbnVsbCkge1xuXHRcdFx0XHR0aHJvdyBuZXcgQXBpRXJyb3IobWV0YS5lcnJvcnMubm90TGlrZWQpO1xuXHRcdFx0fVxuXG5cdFx0XHQvLyBEZWxldGUgbGlrZVxuXHRcdFx0YXdhaXQgdGhpcy5wYWdlTGlrZXNSZXBvc2l0b3J5LmRlbGV0ZShleGlzdC5pZCk7XG5cblx0XHRcdHRoaXMucGFnZXNSZXBvc2l0b3J5LmRlY3JlbWVudCh7IGlkOiBwYWdlLmlkIH0sICdsaWtlZENvdW50JywgMSk7XG5cdFx0fSk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJJbmplY3QiLCJJbmplY3RhYmxlIiwiRW5kcG9pbnQiLCJESSIsIkFwaUVycm9yIiwibWV0YSIsInRhZ3MiLCJyZXF1aXJlQ3JlZGVudGlhbCIsInByb2hpYml0TW92ZWQiLCJraW5kIiwiZXJyb3JzIiwibm9TdWNoUGFnZSIsIm1lc3NhZ2UiLCJjb2RlIiwiaWQiLCJub3RMaWtlZCIsInBhcmFtRGVmIiwidHlwZSIsInByb3BlcnRpZXMiLCJwYWdlSWQiLCJmb3JtYXQiLCJyZXF1aXJlZCIsInBhZ2VzUmVwb3NpdG9yeSIsInBhZ2VMaWtlc1JlcG9zaXRvcnkiLCJwcyIsIm1lIiwicGFnZSIsImZpbmRPbmVCeSIsImV4aXN0IiwidXNlcklkIiwiZGVsZXRlIiwiZGVjcmVtZW50Il0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLE1BQU0sRUFBRUMsVUFBVSxRQUFRLGlCQUFpQjtBQUVwRCxTQUFTQyxRQUFRLFFBQVEseUJBQWdDO0FBQ3pELFNBQVNDLEVBQUUsUUFBUSw0QkFBa0I7QUFDckMsU0FBU0MsUUFBUSxRQUFRLGlCQUFpQjtBQUUxQyxPQUFPLE1BQU1DLE9BQU87SUFDbkJDLE1BQU07UUFBQztLQUFRO0lBRWZDLG1CQUFtQjtJQUVuQkMsZUFBZTtJQUVmQyxNQUFNO0lBRU5DLFFBQVE7UUFDUEMsWUFBWTtZQUNYQyxTQUFTO1lBQ1RDLE1BQU07WUFDTkMsSUFBSTtRQUNMO1FBRUFDLFVBQVU7WUFDVEgsU0FBUztZQUNUQyxNQUFNO1lBQ05DLElBQUk7UUFDTDtJQUNEO0FBQ0QsRUFBVztBQUVYLE9BQU8sTUFBTUUsV0FBVztJQUN2QkMsTUFBTTtJQUNOQyxZQUFZO1FBQ1hDLFFBQVE7WUFBRUYsTUFBTTtZQUFVRyxRQUFRO1FBQWE7SUFDaEQ7SUFDQUMsVUFBVTtRQUFDO0tBQVM7QUFDckIsRUFBVztBQUdYLGVBQWUscUJBQWNuQjs7O0lBQzVCLFlBQ0MsQUFDUW9CLGVBQWdDLEVBRXhDLEFBQ1FDLG1CQUF3QyxDQUMvQztRQUNELEtBQUssQ0FBQ2xCLE1BQU1XLFVBQVUsT0FBT1EsSUFBSUM7WUFDaEMsTUFBTUMsT0FBTyxNQUFNLElBQUksQ0FBQ0osZUFBZSxDQUFDSyxTQUFTLENBQUM7Z0JBQUViLElBQUlVLEdBQUdMLE1BQU07WUFBQztZQUNsRSxJQUFJTyxRQUFRLE1BQU07Z0JBQ2pCLE1BQU0sSUFBSXRCLFNBQVNDLEtBQUtLLE1BQU0sQ0FBQ0MsVUFBVTtZQUMxQztZQUVBLE1BQU1pQixRQUFRLE1BQU0sSUFBSSxDQUFDTCxtQkFBbUIsQ0FBQ0ksU0FBUyxDQUFDO2dCQUN0RFIsUUFBUU8sS0FBS1osRUFBRTtnQkFDZmUsUUFBUUosR0FBR1gsRUFBRTtZQUNkO1lBRUEsSUFBSWMsU0FBUyxNQUFNO2dCQUNsQixNQUFNLElBQUl4QixTQUFTQyxLQUFLSyxNQUFNLENBQUNLLFFBQVE7WUFDeEM7WUFFQSxjQUFjO1lBQ2QsTUFBTSxJQUFJLENBQUNRLG1CQUFtQixDQUFDTyxNQUFNLENBQUNGLE1BQU1kLEVBQUU7WUFFOUMsSUFBSSxDQUFDUSxlQUFlLENBQUNTLFNBQVMsQ0FBQztnQkFBRWpCLElBQUlZLEtBQUtaLEVBQUU7WUFBQyxHQUFHLGNBQWM7UUFDL0QsU0F4QlFRLGtCQUFBQSxzQkFHQUMsc0JBQUFBO0lBc0JUO0FBQ0Q7OzsyQkEzQmFEOzJCQUdBQyJ9