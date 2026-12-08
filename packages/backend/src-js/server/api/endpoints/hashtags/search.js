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
import { sqlLikeEscape } from "../../../../misc/sql-like-escape.js";
export const meta = {
    tags: [
        'hashtags'
    ],
    requireCredential: false,
    res: {
        type: 'array',
        optional: false,
        nullable: false,
        items: {
            type: 'string',
            optional: false,
            nullable: false
        }
    }
};
export const paramDef = {
    type: 'object',
    properties: {
        limit: {
            type: 'integer',
            minimum: 1,
            maximum: 100,
            default: 10
        },
        query: {
            type: 'string'
        },
        offset: {
            type: 'integer',
            default: 0
        }
    },
    required: [
        'query'
    ]
};
export default class _class extends Endpoint {
    hashtagsRepository;
    constructor(hashtagsRepository){
        super(meta, paramDef, async (ps, me)=>{
            const hashtags = await this.hashtagsRepository.createQueryBuilder('tag').where('tag.name like :q', {
                q: sqlLikeEscape(ps.query.toLowerCase()) + '%'
            }).orderBy('tag.mentionedLocalUsersCount', 'DESC').groupBy('tag.id').limit(ps.limit).offset(ps.offset).getMany();
            return hashtags.map((tag)=>tag.name);
        }), this.hashtagsRepository = hashtagsRepository;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.hashtagsRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof HashtagsRepository === "undefined" ? Object : HashtagsRepository
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9oYXNodGFncy9zZWFyY2gudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEluamVjdCwgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB7IEVuZHBvaW50IH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL2VuZHBvaW50LWJhc2UuanMnO1xuaW1wb3J0IHR5cGUgeyBIYXNodGFnc1JlcG9zaXRvcnkgfSBmcm9tICdAL21vZGVscy9fLmpzJztcbmltcG9ydCB7IERJIH0gZnJvbSAnQC9kaS1zeW1ib2xzLmpzJztcbmltcG9ydCB7IHNxbExpa2VFc2NhcGUgfSBmcm9tICdAL21pc2Mvc3FsLWxpa2UtZXNjYXBlLmpzJztcblxuZXhwb3J0IGNvbnN0IG1ldGEgPSB7XG5cdHRhZ3M6IFsnaGFzaHRhZ3MnXSxcblxuXHRyZXF1aXJlQ3JlZGVudGlhbDogZmFsc2UsXG5cblx0cmVzOiB7XG5cdFx0dHlwZTogJ2FycmF5Jyxcblx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRpdGVtczoge1xuXHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHR9LFxuXHR9LFxufSBhcyBjb25zdDtcblxuZXhwb3J0IGNvbnN0IHBhcmFtRGVmID0ge1xuXHR0eXBlOiAnb2JqZWN0Jyxcblx0cHJvcGVydGllczoge1xuXHRcdGxpbWl0OiB7IHR5cGU6ICdpbnRlZ2VyJywgbWluaW11bTogMSwgbWF4aW11bTogMTAwLCBkZWZhdWx0OiAxMCB9LFxuXHRcdHF1ZXJ5OiB7IHR5cGU6ICdzdHJpbmcnIH0sXG5cdFx0b2Zmc2V0OiB7IHR5cGU6ICdpbnRlZ2VyJywgZGVmYXVsdDogMCB9LFxuXHR9LFxuXHRyZXF1aXJlZDogWydxdWVyeSddLFxufSBhcyBjb25zdDtcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGRlZmF1bHQgY2xhc3MgZXh0ZW5kcyBFbmRwb2ludDx0eXBlb2YgbWV0YSwgdHlwZW9mIHBhcmFtRGVmPiB7IC8vIGVzbGludC1kaXNhYmxlLWxpbmUgaW1wb3J0L25vLWRlZmF1bHQtZXhwb3J0XG5cdGNvbnN0cnVjdG9yKFxuXHRcdEBJbmplY3QoREkuaGFzaHRhZ3NSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgaGFzaHRhZ3NSZXBvc2l0b3J5OiBIYXNodGFnc1JlcG9zaXRvcnksXG5cdCkge1xuXHRcdHN1cGVyKG1ldGEsIHBhcmFtRGVmLCBhc3luYyAocHMsIG1lKSA9PiB7XG5cdFx0XHRjb25zdCBoYXNodGFncyA9IGF3YWl0IHRoaXMuaGFzaHRhZ3NSZXBvc2l0b3J5LmNyZWF0ZVF1ZXJ5QnVpbGRlcigndGFnJylcblx0XHRcdFx0LndoZXJlKCd0YWcubmFtZSBsaWtlIDpxJywgeyBxOiBzcWxMaWtlRXNjYXBlKHBzLnF1ZXJ5LnRvTG93ZXJDYXNlKCkpICsgJyUnIH0pXG5cdFx0XHRcdC5vcmRlckJ5KCd0YWcubWVudGlvbmVkTG9jYWxVc2Vyc0NvdW50JywgJ0RFU0MnKVxuXHRcdFx0XHQuZ3JvdXBCeSgndGFnLmlkJylcblx0XHRcdFx0LmxpbWl0KHBzLmxpbWl0KVxuXHRcdFx0XHQub2Zmc2V0KHBzLm9mZnNldClcblx0XHRcdFx0LmdldE1hbnkoKTtcblxuXHRcdFx0cmV0dXJuIGhhc2h0YWdzLm1hcCh0YWcgPT4gdGFnLm5hbWUpO1xuXHRcdH0pO1xuXHR9XG59XG4iXSwibmFtZXMiOlsiSW5qZWN0IiwiSW5qZWN0YWJsZSIsIkVuZHBvaW50IiwiREkiLCJzcWxMaWtlRXNjYXBlIiwibWV0YSIsInRhZ3MiLCJyZXF1aXJlQ3JlZGVudGlhbCIsInJlcyIsInR5cGUiLCJvcHRpb25hbCIsIm51bGxhYmxlIiwiaXRlbXMiLCJwYXJhbURlZiIsInByb3BlcnRpZXMiLCJsaW1pdCIsIm1pbmltdW0iLCJtYXhpbXVtIiwiZGVmYXVsdCIsInF1ZXJ5Iiwib2Zmc2V0IiwicmVxdWlyZWQiLCJoYXNodGFnc1JlcG9zaXRvcnkiLCJwcyIsIm1lIiwiaGFzaHRhZ3MiLCJjcmVhdGVRdWVyeUJ1aWxkZXIiLCJ3aGVyZSIsInEiLCJ0b0xvd2VyQ2FzZSIsIm9yZGVyQnkiLCJncm91cEJ5IiwiZ2V0TWFueSIsIm1hcCIsInRhZyIsIm5hbWUiXSwibWFwcGluZ3MiOiI7Ozs7Ozs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBU0EsTUFBTSxFQUFFQyxVQUFVLFFBQVEsaUJBQWlCO0FBQ3BELFNBQVNDLFFBQVEsUUFBUSx5QkFBZ0M7QUFFekQsU0FBU0MsRUFBRSxRQUFRLDRCQUFrQjtBQUNyQyxTQUFTQyxhQUFhLFFBQVEsc0NBQTRCO0FBRTFELE9BQU8sTUFBTUMsT0FBTztJQUNuQkMsTUFBTTtRQUFDO0tBQVc7SUFFbEJDLG1CQUFtQjtJQUVuQkMsS0FBSztRQUNKQyxNQUFNO1FBQ05DLFVBQVU7UUFBT0MsVUFBVTtRQUMzQkMsT0FBTztZQUNOSCxNQUFNO1lBQ05DLFVBQVU7WUFBT0MsVUFBVTtRQUM1QjtJQUNEO0FBQ0QsRUFBVztBQUVYLE9BQU8sTUFBTUUsV0FBVztJQUN2QkosTUFBTTtJQUNOSyxZQUFZO1FBQ1hDLE9BQU87WUFBRU4sTUFBTTtZQUFXTyxTQUFTO1lBQUdDLFNBQVM7WUFBS0MsU0FBUztRQUFHO1FBQ2hFQyxPQUFPO1lBQUVWLE1BQU07UUFBUztRQUN4QlcsUUFBUTtZQUFFWCxNQUFNO1lBQVdTLFNBQVM7UUFBRTtJQUN2QztJQUNBRyxVQUFVO1FBQUM7S0FBUTtBQUNwQixFQUFXO0FBR1gsZUFBZSxxQkFBY25COztJQUM1QixZQUNDLEFBQ1FvQixrQkFBc0MsQ0FDN0M7UUFDRCxLQUFLLENBQUNqQixNQUFNUSxVQUFVLE9BQU9VLElBQUlDO1lBQ2hDLE1BQU1DLFdBQVcsTUFBTSxJQUFJLENBQUNILGtCQUFrQixDQUFDSSxrQkFBa0IsQ0FBQyxPQUNoRUMsS0FBSyxDQUFDLG9CQUFvQjtnQkFBRUMsR0FBR3hCLGNBQWNtQixHQUFHSixLQUFLLENBQUNVLFdBQVcsTUFBTTtZQUFJLEdBQzNFQyxPQUFPLENBQUMsZ0NBQWdDLFFBQ3hDQyxPQUFPLENBQUMsVUFDUmhCLEtBQUssQ0FBQ1EsR0FBR1IsS0FBSyxFQUNkSyxNQUFNLENBQUNHLEdBQUdILE1BQU0sRUFDaEJZLE9BQU87WUFFVCxPQUFPUCxTQUFTUSxHQUFHLENBQUNDLENBQUFBLE1BQU9BLElBQUlDLElBQUk7UUFDcEMsU0FaUWIscUJBQUFBO0lBYVQ7QUFDRDs7OzJCQWZhQSJ9