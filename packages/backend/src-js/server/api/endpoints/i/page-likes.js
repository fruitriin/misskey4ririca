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
import { QueryService } from "../../../../core/QueryService.js";
import { PageLikeEntityService } from "../../../../core/entities/PageLikeEntityService.js";
import { DI } from "../../../../di-symbols.js";
export const meta = {
    tags: [
        'account',
        'pages'
    ],
    requireCredential: true,
    kind: 'read:page-likes',
    res: {
        type: 'array',
        optional: false,
        nullable: false,
        items: {
            type: 'object',
            properties: {
                id: {
                    type: 'string',
                    optional: false,
                    nullable: false,
                    format: 'id'
                },
                page: {
                    type: 'object',
                    optional: false,
                    nullable: false,
                    ref: 'Page'
                }
            }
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
        sinceId: {
            type: 'string',
            format: 'misskey:id'
        },
        untilId: {
            type: 'string',
            format: 'misskey:id'
        },
        sinceDate: {
            type: 'integer'
        },
        untilDate: {
            type: 'integer'
        }
    },
    required: []
};
export default class _class extends Endpoint {
    pageLikesRepository;
    pageLikeEntityService;
    queryService;
    constructor(pageLikesRepository, pageLikeEntityService, queryService){
        super(meta, paramDef, async (ps, me)=>{
            const query = this.queryService.makePaginationQuery(this.pageLikesRepository.createQueryBuilder('like'), ps.sinceId, ps.untilId, ps.sinceDate, ps.untilDate).andWhere('like.userId = :meId', {
                meId: me.id
            }).leftJoinAndSelect('like.page', 'page');
            const likes = await query.limit(ps.limit).getMany();
            return this.pageLikeEntityService.packMany(likes, me);
        }), this.pageLikesRepository = pageLikesRepository, this.pageLikeEntityService = pageLikeEntityService, this.queryService = queryService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.pageLikesRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof PageLikesRepository === "undefined" ? Object : PageLikesRepository,
        typeof PageLikeEntityService === "undefined" ? Object : PageLikeEntityService,
        typeof QueryService === "undefined" ? Object : QueryService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9pL3BhZ2UtbGlrZXMudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEluamVjdCwgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB7IEVuZHBvaW50IH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL2VuZHBvaW50LWJhc2UuanMnO1xuaW1wb3J0IHR5cGUgeyBQYWdlTGlrZXNSZXBvc2l0b3J5IH0gZnJvbSAnQC9tb2RlbHMvXy5qcyc7XG5pbXBvcnQgeyBRdWVyeVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvUXVlcnlTZXJ2aWNlLmpzJztcbmltcG9ydCB7IFBhZ2VMaWtlRW50aXR5U2VydmljZSB9IGZyb20gJ0AvY29yZS9lbnRpdGllcy9QYWdlTGlrZUVudGl0eVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuXG5leHBvcnQgY29uc3QgbWV0YSA9IHtcblx0dGFnczogWydhY2NvdW50JywgJ3BhZ2VzJ10sXG5cblx0cmVxdWlyZUNyZWRlbnRpYWw6IHRydWUsXG5cblx0a2luZDogJ3JlYWQ6cGFnZS1saWtlcycsXG5cblx0cmVzOiB7XG5cdFx0dHlwZTogJ2FycmF5Jyxcblx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRpdGVtczoge1xuXHRcdFx0dHlwZTogJ29iamVjdCcsXG5cdFx0XHRwcm9wZXJ0aWVzOiB7XG5cdFx0XHRcdGlkOiB7XG5cdFx0XHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRcdFx0Zm9ybWF0OiAnaWQnLFxuXHRcdFx0XHR9LFxuXHRcdFx0XHRwYWdlOiB7XG5cdFx0XHRcdFx0dHlwZTogJ29iamVjdCcsXG5cdFx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRcdFx0cmVmOiAnUGFnZScsXG5cdFx0XHRcdH0sXG5cdFx0XHR9LFxuXHRcdH0sXG5cdH0sXG59IGFzIGNvbnN0O1xuXG5leHBvcnQgY29uc3QgcGFyYW1EZWYgPSB7XG5cdHR5cGU6ICdvYmplY3QnLFxuXHRwcm9wZXJ0aWVzOiB7XG5cdFx0bGltaXQ6IHsgdHlwZTogJ2ludGVnZXInLCBtaW5pbXVtOiAxLCBtYXhpbXVtOiAxMDAsIGRlZmF1bHQ6IDEwIH0sXG5cdFx0c2luY2VJZDogeyB0eXBlOiAnc3RyaW5nJywgZm9ybWF0OiAnbWlzc2tleTppZCcgfSxcblx0XHR1bnRpbElkOiB7IHR5cGU6ICdzdHJpbmcnLCBmb3JtYXQ6ICdtaXNza2V5OmlkJyB9LFxuXHRcdHNpbmNlRGF0ZTogeyB0eXBlOiAnaW50ZWdlcicgfSxcblx0XHR1bnRpbERhdGU6IHsgdHlwZTogJ2ludGVnZXInIH0sXG5cdH0sXG5cdHJlcXVpcmVkOiBbXSxcbn0gYXMgY29uc3Q7XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBkZWZhdWx0IGNsYXNzIGV4dGVuZHMgRW5kcG9pbnQ8dHlwZW9mIG1ldGEsIHR5cGVvZiBwYXJhbURlZj4geyAvLyBlc2xpbnQtZGlzYWJsZS1saW5lIGltcG9ydC9uby1kZWZhdWx0LWV4cG9ydFxuXHRjb25zdHJ1Y3Rvcihcblx0XHRASW5qZWN0KERJLnBhZ2VMaWtlc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSBwYWdlTGlrZXNSZXBvc2l0b3J5OiBQYWdlTGlrZXNSZXBvc2l0b3J5LFxuXG5cdFx0cHJpdmF0ZSBwYWdlTGlrZUVudGl0eVNlcnZpY2U6IFBhZ2VMaWtlRW50aXR5U2VydmljZSxcblx0XHRwcml2YXRlIHF1ZXJ5U2VydmljZTogUXVlcnlTZXJ2aWNlLFxuXHQpIHtcblx0XHRzdXBlcihtZXRhLCBwYXJhbURlZiwgYXN5bmMgKHBzLCBtZSkgPT4ge1xuXHRcdFx0Y29uc3QgcXVlcnkgPSB0aGlzLnF1ZXJ5U2VydmljZS5tYWtlUGFnaW5hdGlvblF1ZXJ5KHRoaXMucGFnZUxpa2VzUmVwb3NpdG9yeS5jcmVhdGVRdWVyeUJ1aWxkZXIoJ2xpa2UnKSwgcHMuc2luY2VJZCwgcHMudW50aWxJZCwgcHMuc2luY2VEYXRlLCBwcy51bnRpbERhdGUpXG5cdFx0XHRcdC5hbmRXaGVyZSgnbGlrZS51c2VySWQgPSA6bWVJZCcsIHsgbWVJZDogbWUuaWQgfSlcblx0XHRcdFx0LmxlZnRKb2luQW5kU2VsZWN0KCdsaWtlLnBhZ2UnLCAncGFnZScpO1xuXG5cdFx0XHRjb25zdCBsaWtlcyA9IGF3YWl0IHF1ZXJ5XG5cdFx0XHRcdC5saW1pdChwcy5saW1pdClcblx0XHRcdFx0LmdldE1hbnkoKTtcblxuXHRcdFx0cmV0dXJuIHRoaXMucGFnZUxpa2VFbnRpdHlTZXJ2aWNlLnBhY2tNYW55KGxpa2VzLCBtZSk7XG5cdFx0fSk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJJbmplY3QiLCJJbmplY3RhYmxlIiwiRW5kcG9pbnQiLCJRdWVyeVNlcnZpY2UiLCJQYWdlTGlrZUVudGl0eVNlcnZpY2UiLCJESSIsIm1ldGEiLCJ0YWdzIiwicmVxdWlyZUNyZWRlbnRpYWwiLCJraW5kIiwicmVzIiwidHlwZSIsIm9wdGlvbmFsIiwibnVsbGFibGUiLCJpdGVtcyIsInByb3BlcnRpZXMiLCJpZCIsImZvcm1hdCIsInBhZ2UiLCJyZWYiLCJwYXJhbURlZiIsImxpbWl0IiwibWluaW11bSIsIm1heGltdW0iLCJkZWZhdWx0Iiwic2luY2VJZCIsInVudGlsSWQiLCJzaW5jZURhdGUiLCJ1bnRpbERhdGUiLCJyZXF1aXJlZCIsInBhZ2VMaWtlc1JlcG9zaXRvcnkiLCJwYWdlTGlrZUVudGl0eVNlcnZpY2UiLCJxdWVyeVNlcnZpY2UiLCJwcyIsIm1lIiwicXVlcnkiLCJtYWtlUGFnaW5hdGlvblF1ZXJ5IiwiY3JlYXRlUXVlcnlCdWlsZGVyIiwiYW5kV2hlcmUiLCJtZUlkIiwibGVmdEpvaW5BbmRTZWxlY3QiLCJsaWtlcyIsImdldE1hbnkiLCJwYWNrTWFueSJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxNQUFNLEVBQUVDLFVBQVUsUUFBUSxpQkFBaUI7QUFDcEQsU0FBU0MsUUFBUSxRQUFRLHlCQUFnQztBQUV6RCxTQUFTQyxZQUFZLFFBQVEsbUNBQXlCO0FBQ3RELFNBQVNDLHFCQUFxQixRQUFRLHFEQUEyQztBQUNqRixTQUFTQyxFQUFFLFFBQVEsNEJBQWtCO0FBRXJDLE9BQU8sTUFBTUMsT0FBTztJQUNuQkMsTUFBTTtRQUFDO1FBQVc7S0FBUTtJQUUxQkMsbUJBQW1CO0lBRW5CQyxNQUFNO0lBRU5DLEtBQUs7UUFDSkMsTUFBTTtRQUNOQyxVQUFVO1FBQU9DLFVBQVU7UUFDM0JDLE9BQU87WUFDTkgsTUFBTTtZQUNOSSxZQUFZO2dCQUNYQyxJQUFJO29CQUNITCxNQUFNO29CQUNOQyxVQUFVO29CQUFPQyxVQUFVO29CQUMzQkksUUFBUTtnQkFDVDtnQkFDQUMsTUFBTTtvQkFDTFAsTUFBTTtvQkFDTkMsVUFBVTtvQkFBT0MsVUFBVTtvQkFDM0JNLEtBQUs7Z0JBQ047WUFDRDtRQUNEO0lBQ0Q7QUFDRCxFQUFXO0FBRVgsT0FBTyxNQUFNQyxXQUFXO0lBQ3ZCVCxNQUFNO0lBQ05JLFlBQVk7UUFDWE0sT0FBTztZQUFFVixNQUFNO1lBQVdXLFNBQVM7WUFBR0MsU0FBUztZQUFLQyxTQUFTO1FBQUc7UUFDaEVDLFNBQVM7WUFBRWQsTUFBTTtZQUFVTSxRQUFRO1FBQWE7UUFDaERTLFNBQVM7WUFBRWYsTUFBTTtZQUFVTSxRQUFRO1FBQWE7UUFDaERVLFdBQVc7WUFBRWhCLE1BQU07UUFBVTtRQUM3QmlCLFdBQVc7WUFBRWpCLE1BQU07UUFBVTtJQUM5QjtJQUNBa0IsVUFBVSxFQUFFO0FBQ2IsRUFBVztBQUdYLGVBQWUscUJBQWMzQjs7OztJQUM1QixZQUNDLEFBQ1E0QixtQkFBd0MsRUFFaEQsQUFBUUMscUJBQTRDLEVBQ3BELEFBQVFDLFlBQTBCLENBQ2pDO1FBQ0QsS0FBSyxDQUFDMUIsTUFBTWMsVUFBVSxPQUFPYSxJQUFJQztZQUNoQyxNQUFNQyxRQUFRLElBQUksQ0FBQ0gsWUFBWSxDQUFDSSxtQkFBbUIsQ0FBQyxJQUFJLENBQUNOLG1CQUFtQixDQUFDTyxrQkFBa0IsQ0FBQyxTQUFTSixHQUFHUixPQUFPLEVBQUVRLEdBQUdQLE9BQU8sRUFBRU8sR0FBR04sU0FBUyxFQUFFTSxHQUFHTCxTQUFTLEVBQ3pKVSxRQUFRLENBQUMsdUJBQXVCO2dCQUFFQyxNQUFNTCxHQUFHbEIsRUFBRTtZQUFDLEdBQzlDd0IsaUJBQWlCLENBQUMsYUFBYTtZQUVqQyxNQUFNQyxRQUFRLE1BQU1OLE1BQ2xCZCxLQUFLLENBQUNZLEdBQUdaLEtBQUssRUFDZHFCLE9BQU87WUFFVCxPQUFPLElBQUksQ0FBQ1gscUJBQXFCLENBQUNZLFFBQVEsQ0FBQ0YsT0FBT1A7UUFDbkQsU0FmUUosc0JBQUFBLDBCQUVBQyx3QkFBQUEsNEJBQ0FDLGVBQUFBO0lBYVQ7QUFDRDs7OzJCQWxCYUYifQ==