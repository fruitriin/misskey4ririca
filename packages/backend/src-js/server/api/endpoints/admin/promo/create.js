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
import { Endpoint } from "../../../endpoint-base.js";
import { GetterService } from "../../../GetterService.js";
import { DI } from "../../../../../di-symbols.js";
import { ApiError } from "../../../error.js";
export const meta = {
    tags: [
        'admin'
    ],
    requireCredential: true,
    requireModerator: true,
    kind: 'write:admin:promo',
    errors: {
        noSuchNote: {
            message: 'No such note.',
            code: 'NO_SUCH_NOTE',
            id: 'ee449fbe-af2a-453b-9cae-cf2fe7c895fc'
        },
        alreadyPromoted: {
            message: 'The note has already promoted.',
            code: 'ALREADY_PROMOTED',
            id: 'ae427aa2-7a41-484f-a18c-2c1104051604'
        }
    }
};
export const paramDef = {
    type: 'object',
    properties: {
        noteId: {
            type: 'string',
            format: 'misskey:id'
        },
        expiresAt: {
            type: 'integer'
        }
    },
    required: [
        'noteId',
        'expiresAt'
    ]
};
export default class _class extends Endpoint {
    promoNotesRepository;
    getterService;
    constructor(promoNotesRepository, getterService){
        super(meta, paramDef, async (ps, me)=>{
            const note = await this.getterService.getNote(ps.noteId).catch((e)=>{
                if (e.id === '9725d0ce-ba28-4dde-95a7-2cbb2c15de24') throw new ApiError(meta.errors.noSuchNote);
                throw e;
            });
            const exist = await this.promoNotesRepository.exists({
                where: {
                    noteId: note.id
                }
            });
            if (exist) {
                throw new ApiError(meta.errors.alreadyPromoted);
            }
            await this.promoNotesRepository.insert({
                noteId: note.id,
                expiresAt: new Date(ps.expiresAt),
                userId: note.userId
            });
        }), this.promoNotesRepository = promoNotesRepository, this.getterService = getterService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.promoNotesRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof PromoNotesRepository === "undefined" ? Object : PromoNotesRepository,
        typeof GetterService === "undefined" ? Object : GetterService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9hZG1pbi9wcm9tby9jcmVhdGUudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEluamVjdCwgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB7IEVuZHBvaW50IH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL2VuZHBvaW50LWJhc2UuanMnO1xuaW1wb3J0IHR5cGUgeyBQcm9tb05vdGVzUmVwb3NpdG9yeSB9IGZyb20gJ0AvbW9kZWxzL18uanMnO1xuaW1wb3J0IHsgR2V0dGVyU2VydmljZSB9IGZyb20gJ0Avc2VydmVyL2FwaS9HZXR0ZXJTZXJ2aWNlLmpzJztcbmltcG9ydCB7IERJIH0gZnJvbSAnQC9kaS1zeW1ib2xzLmpzJztcbmltcG9ydCB7IEFwaUVycm9yIH0gZnJvbSAnLi4vLi4vLi4vZXJyb3IuanMnO1xuXG5leHBvcnQgY29uc3QgbWV0YSA9IHtcblx0dGFnczogWydhZG1pbiddLFxuXG5cdHJlcXVpcmVDcmVkZW50aWFsOiB0cnVlLFxuXHRyZXF1aXJlTW9kZXJhdG9yOiB0cnVlLFxuXHRraW5kOiAnd3JpdGU6YWRtaW46cHJvbW8nLFxuXG5cdGVycm9yczoge1xuXHRcdG5vU3VjaE5vdGU6IHtcblx0XHRcdG1lc3NhZ2U6ICdObyBzdWNoIG5vdGUuJyxcblx0XHRcdGNvZGU6ICdOT19TVUNIX05PVEUnLFxuXHRcdFx0aWQ6ICdlZTQ0OWZiZS1hZjJhLTQ1M2ItOWNhZS1jZjJmZTdjODk1ZmMnLFxuXHRcdH0sXG5cblx0XHRhbHJlYWR5UHJvbW90ZWQ6IHtcblx0XHRcdG1lc3NhZ2U6ICdUaGUgbm90ZSBoYXMgYWxyZWFkeSBwcm9tb3RlZC4nLFxuXHRcdFx0Y29kZTogJ0FMUkVBRFlfUFJPTU9URUQnLFxuXHRcdFx0aWQ6ICdhZTQyN2FhMi03YTQxLTQ4NGYtYTE4Yy0yYzExMDQwNTE2MDQnLFxuXHRcdH0sXG5cdH0sXG59IGFzIGNvbnN0O1xuXG5leHBvcnQgY29uc3QgcGFyYW1EZWYgPSB7XG5cdHR5cGU6ICdvYmplY3QnLFxuXHRwcm9wZXJ0aWVzOiB7XG5cdFx0bm90ZUlkOiB7IHR5cGU6ICdzdHJpbmcnLCBmb3JtYXQ6ICdtaXNza2V5OmlkJyB9LFxuXHRcdGV4cGlyZXNBdDogeyB0eXBlOiAnaW50ZWdlcicgfSxcblx0fSxcblx0cmVxdWlyZWQ6IFsnbm90ZUlkJywgJ2V4cGlyZXNBdCddLFxufSBhcyBjb25zdDtcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGRlZmF1bHQgY2xhc3MgZXh0ZW5kcyBFbmRwb2ludDx0eXBlb2YgbWV0YSwgdHlwZW9mIHBhcmFtRGVmPiB7IC8vIGVzbGludC1kaXNhYmxlLWxpbmUgaW1wb3J0L25vLWRlZmF1bHQtZXhwb3J0XG5cdGNvbnN0cnVjdG9yKFxuXHRcdEBJbmplY3QoREkucHJvbW9Ob3Rlc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSBwcm9tb05vdGVzUmVwb3NpdG9yeTogUHJvbW9Ob3Rlc1JlcG9zaXRvcnksXG5cblx0XHRwcml2YXRlIGdldHRlclNlcnZpY2U6IEdldHRlclNlcnZpY2UsXG5cdCkge1xuXHRcdHN1cGVyKG1ldGEsIHBhcmFtRGVmLCBhc3luYyAocHMsIG1lKSA9PiB7XG5cdFx0XHRjb25zdCBub3RlID0gYXdhaXQgdGhpcy5nZXR0ZXJTZXJ2aWNlLmdldE5vdGUocHMubm90ZUlkKS5jYXRjaChlID0+IHtcblx0XHRcdFx0aWYgKGUuaWQgPT09ICc5NzI1ZDBjZS1iYTI4LTRkZGUtOTVhNy0yY2JiMmMxNWRlMjQnKSB0aHJvdyBuZXcgQXBpRXJyb3IobWV0YS5lcnJvcnMubm9TdWNoTm90ZSk7XG5cdFx0XHRcdHRocm93IGU7XG5cdFx0XHR9KTtcblxuXHRcdFx0Y29uc3QgZXhpc3QgPSBhd2FpdCB0aGlzLnByb21vTm90ZXNSZXBvc2l0b3J5LmV4aXN0cyh7IHdoZXJlOiB7IG5vdGVJZDogbm90ZS5pZCB9IH0pO1xuXG5cdFx0XHRpZiAoZXhpc3QpIHtcblx0XHRcdFx0dGhyb3cgbmV3IEFwaUVycm9yKG1ldGEuZXJyb3JzLmFscmVhZHlQcm9tb3RlZCk7XG5cdFx0XHR9XG5cblx0XHRcdGF3YWl0IHRoaXMucHJvbW9Ob3Rlc1JlcG9zaXRvcnkuaW5zZXJ0KHtcblx0XHRcdFx0bm90ZUlkOiBub3RlLmlkLFxuXHRcdFx0XHRleHBpcmVzQXQ6IG5ldyBEYXRlKHBzLmV4cGlyZXNBdCksXG5cdFx0XHRcdHVzZXJJZDogbm90ZS51c2VySWQsXG5cdFx0XHR9KTtcblx0XHR9KTtcblx0fVxufVxuIl0sIm5hbWVzIjpbIkluamVjdCIsIkluamVjdGFibGUiLCJFbmRwb2ludCIsIkdldHRlclNlcnZpY2UiLCJESSIsIkFwaUVycm9yIiwibWV0YSIsInRhZ3MiLCJyZXF1aXJlQ3JlZGVudGlhbCIsInJlcXVpcmVNb2RlcmF0b3IiLCJraW5kIiwiZXJyb3JzIiwibm9TdWNoTm90ZSIsIm1lc3NhZ2UiLCJjb2RlIiwiaWQiLCJhbHJlYWR5UHJvbW90ZWQiLCJwYXJhbURlZiIsInR5cGUiLCJwcm9wZXJ0aWVzIiwibm90ZUlkIiwiZm9ybWF0IiwiZXhwaXJlc0F0IiwicmVxdWlyZWQiLCJwcm9tb05vdGVzUmVwb3NpdG9yeSIsImdldHRlclNlcnZpY2UiLCJwcyIsIm1lIiwibm90ZSIsImdldE5vdGUiLCJjYXRjaCIsImUiLCJleGlzdCIsImV4aXN0cyIsIndoZXJlIiwiaW5zZXJ0IiwiRGF0ZSIsInVzZXJJZCJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxNQUFNLEVBQUVDLFVBQVUsUUFBUSxpQkFBaUI7QUFDcEQsU0FBU0MsUUFBUSxRQUFRLDRCQUFnQztBQUV6RCxTQUFTQyxhQUFhLFFBQVEsNEJBQWdDO0FBQzlELFNBQVNDLEVBQUUsUUFBUSwrQkFBa0I7QUFDckMsU0FBU0MsUUFBUSxRQUFRLG9CQUFvQjtBQUU3QyxPQUFPLE1BQU1DLE9BQU87SUFDbkJDLE1BQU07UUFBQztLQUFRO0lBRWZDLG1CQUFtQjtJQUNuQkMsa0JBQWtCO0lBQ2xCQyxNQUFNO0lBRU5DLFFBQVE7UUFDUEMsWUFBWTtZQUNYQyxTQUFTO1lBQ1RDLE1BQU07WUFDTkMsSUFBSTtRQUNMO1FBRUFDLGlCQUFpQjtZQUNoQkgsU0FBUztZQUNUQyxNQUFNO1lBQ05DLElBQUk7UUFDTDtJQUNEO0FBQ0QsRUFBVztBQUVYLE9BQU8sTUFBTUUsV0FBVztJQUN2QkMsTUFBTTtJQUNOQyxZQUFZO1FBQ1hDLFFBQVE7WUFBRUYsTUFBTTtZQUFVRyxRQUFRO1FBQWE7UUFDL0NDLFdBQVc7WUFBRUosTUFBTTtRQUFVO0lBQzlCO0lBQ0FLLFVBQVU7UUFBQztRQUFVO0tBQVk7QUFDbEMsRUFBVztBQUdYLGVBQWUscUJBQWNyQjs7O0lBQzVCLFlBQ0MsQUFDUXNCLG9CQUEwQyxFQUVsRCxBQUFRQyxhQUE0QixDQUNuQztRQUNELEtBQUssQ0FBQ25CLE1BQU1XLFVBQVUsT0FBT1MsSUFBSUM7WUFDaEMsTUFBTUMsT0FBTyxNQUFNLElBQUksQ0FBQ0gsYUFBYSxDQUFDSSxPQUFPLENBQUNILEdBQUdOLE1BQU0sRUFBRVUsS0FBSyxDQUFDQyxDQUFBQTtnQkFDOUQsSUFBSUEsRUFBRWhCLEVBQUUsS0FBSyx3Q0FBd0MsTUFBTSxJQUFJVixTQUFTQyxLQUFLSyxNQUFNLENBQUNDLFVBQVU7Z0JBQzlGLE1BQU1tQjtZQUNQO1lBRUEsTUFBTUMsUUFBUSxNQUFNLElBQUksQ0FBQ1Isb0JBQW9CLENBQUNTLE1BQU0sQ0FBQztnQkFBRUMsT0FBTztvQkFBRWQsUUFBUVEsS0FBS2IsRUFBRTtnQkFBQztZQUFFO1lBRWxGLElBQUlpQixPQUFPO2dCQUNWLE1BQU0sSUFBSTNCLFNBQVNDLEtBQUtLLE1BQU0sQ0FBQ0ssZUFBZTtZQUMvQztZQUVBLE1BQU0sSUFBSSxDQUFDUSxvQkFBb0IsQ0FBQ1csTUFBTSxDQUFDO2dCQUN0Q2YsUUFBUVEsS0FBS2IsRUFBRTtnQkFDZk8sV0FBVyxJQUFJYyxLQUFLVixHQUFHSixTQUFTO2dCQUNoQ2UsUUFBUVQsS0FBS1MsTUFBTTtZQUNwQjtRQUNELFNBckJRYix1QkFBQUEsMkJBRUFDLGdCQUFBQTtJQW9CVDtBQUNEOzs7MkJBeEJhRCJ9