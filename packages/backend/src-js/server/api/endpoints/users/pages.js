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
import { PageEntityService } from "../../../../core/entities/PageEntityService.js";
import { DI } from "../../../../di-symbols.js";
export const meta = {
    tags: [
        'users',
        'pages'
    ],
    description: 'Show all pages this user created.',
    res: {
        type: 'array',
        optional: false,
        nullable: false,
        items: {
            type: 'object',
            optional: false,
            nullable: false,
            ref: 'Page'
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
    required: [
        'userId'
    ]
};
export default class _class extends Endpoint {
    pagesRepository;
    pageEntityService;
    queryService;
    constructor(pagesRepository, pageEntityService, queryService){
        super(meta, paramDef, async (ps, me)=>{
            const query = this.queryService.makePaginationQuery(this.pagesRepository.createQueryBuilder('page'), ps.sinceId, ps.untilId, ps.sinceDate, ps.untilDate).andWhere('page.userId = :userId', {
                userId: ps.userId
            }).andWhere('page.visibility = \'public\'');
            const pages = await query.limit(ps.limit).getMany();
            return await this.pageEntityService.packMany(pages);
        }), this.pagesRepository = pagesRepository, this.pageEntityService = pageEntityService, this.queryService = queryService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.pagesRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof PagesRepository === "undefined" ? Object : PagesRepository,
        typeof PageEntityService === "undefined" ? Object : PageEntityService,
        typeof QueryService === "undefined" ? Object : QueryService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy91c2Vycy9wYWdlcy50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0LCBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHsgRW5kcG9pbnQgfSBmcm9tICdAL3NlcnZlci9hcGkvZW5kcG9pbnQtYmFzZS5qcyc7XG5pbXBvcnQgeyBRdWVyeVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvUXVlcnlTZXJ2aWNlLmpzJztcbmltcG9ydCB7IFBhZ2VFbnRpdHlTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL2VudGl0aWVzL1BhZ2VFbnRpdHlTZXJ2aWNlLmpzJztcbmltcG9ydCB0eXBlIHsgUGFnZXNSZXBvc2l0b3J5IH0gZnJvbSAnQC9tb2RlbHMvXy5qcyc7XG5pbXBvcnQgeyBESSB9IGZyb20gJ0AvZGktc3ltYm9scy5qcyc7XG5cbmV4cG9ydCBjb25zdCBtZXRhID0ge1xuXHR0YWdzOiBbJ3VzZXJzJywgJ3BhZ2VzJ10sXG5cblx0ZGVzY3JpcHRpb246ICdTaG93IGFsbCBwYWdlcyB0aGlzIHVzZXIgY3JlYXRlZC4nLFxuXG5cdHJlczoge1xuXHRcdHR5cGU6ICdhcnJheScsXG5cdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0aXRlbXM6IHtcblx0XHRcdHR5cGU6ICdvYmplY3QnLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRyZWY6ICdQYWdlJyxcblx0XHR9LFxuXHR9LFxufSBhcyBjb25zdDtcblxuZXhwb3J0IGNvbnN0IHBhcmFtRGVmID0ge1xuXHR0eXBlOiAnb2JqZWN0Jyxcblx0cHJvcGVydGllczoge1xuXHRcdHVzZXJJZDogeyB0eXBlOiAnc3RyaW5nJywgZm9ybWF0OiAnbWlzc2tleTppZCcgfSxcblx0XHRsaW1pdDogeyB0eXBlOiAnaW50ZWdlcicsIG1pbmltdW06IDEsIG1heGltdW06IDEwMCwgZGVmYXVsdDogMTAgfSxcblx0XHRzaW5jZUlkOiB7IHR5cGU6ICdzdHJpbmcnLCBmb3JtYXQ6ICdtaXNza2V5OmlkJyB9LFxuXHRcdHVudGlsSWQ6IHsgdHlwZTogJ3N0cmluZycsIGZvcm1hdDogJ21pc3NrZXk6aWQnIH0sXG5cdFx0c2luY2VEYXRlOiB7IHR5cGU6ICdpbnRlZ2VyJyB9LFxuXHRcdHVudGlsRGF0ZTogeyB0eXBlOiAnaW50ZWdlcicgfSxcblx0fSxcblx0cmVxdWlyZWQ6IFsndXNlcklkJ10sXG59IGFzIGNvbnN0O1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgZGVmYXVsdCBjbGFzcyBleHRlbmRzIEVuZHBvaW50PHR5cGVvZiBtZXRhLCB0eXBlb2YgcGFyYW1EZWY+IHsgLy8gZXNsaW50LWRpc2FibGUtbGluZSBpbXBvcnQvbm8tZGVmYXVsdC1leHBvcnRcblx0Y29uc3RydWN0b3IoXG5cdFx0QEluamVjdChESS5wYWdlc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSBwYWdlc1JlcG9zaXRvcnk6IFBhZ2VzUmVwb3NpdG9yeSxcblxuXHRcdHByaXZhdGUgcGFnZUVudGl0eVNlcnZpY2U6IFBhZ2VFbnRpdHlTZXJ2aWNlLFxuXHRcdHByaXZhdGUgcXVlcnlTZXJ2aWNlOiBRdWVyeVNlcnZpY2UsXG5cdCkge1xuXHRcdHN1cGVyKG1ldGEsIHBhcmFtRGVmLCBhc3luYyAocHMsIG1lKSA9PiB7XG5cdFx0XHRjb25zdCBxdWVyeSA9IHRoaXMucXVlcnlTZXJ2aWNlLm1ha2VQYWdpbmF0aW9uUXVlcnkodGhpcy5wYWdlc1JlcG9zaXRvcnkuY3JlYXRlUXVlcnlCdWlsZGVyKCdwYWdlJyksIHBzLnNpbmNlSWQsIHBzLnVudGlsSWQsIHBzLnNpbmNlRGF0ZSwgcHMudW50aWxEYXRlKVxuXHRcdFx0XHQuYW5kV2hlcmUoJ3BhZ2UudXNlcklkID0gOnVzZXJJZCcsIHsgdXNlcklkOiBwcy51c2VySWQgfSlcblx0XHRcdFx0LmFuZFdoZXJlKCdwYWdlLnZpc2liaWxpdHkgPSBcXCdwdWJsaWNcXCcnKTtcblxuXHRcdFx0Y29uc3QgcGFnZXMgPSBhd2FpdCBxdWVyeVxuXHRcdFx0XHQubGltaXQocHMubGltaXQpXG5cdFx0XHRcdC5nZXRNYW55KCk7XG5cblx0XHRcdHJldHVybiBhd2FpdCB0aGlzLnBhZ2VFbnRpdHlTZXJ2aWNlLnBhY2tNYW55KHBhZ2VzKTtcblx0XHR9KTtcblx0fVxufVxuIl0sIm5hbWVzIjpbIkluamVjdCIsIkluamVjdGFibGUiLCJFbmRwb2ludCIsIlF1ZXJ5U2VydmljZSIsIlBhZ2VFbnRpdHlTZXJ2aWNlIiwiREkiLCJtZXRhIiwidGFncyIsImRlc2NyaXB0aW9uIiwicmVzIiwidHlwZSIsIm9wdGlvbmFsIiwibnVsbGFibGUiLCJpdGVtcyIsInJlZiIsInBhcmFtRGVmIiwicHJvcGVydGllcyIsInVzZXJJZCIsImZvcm1hdCIsImxpbWl0IiwibWluaW11bSIsIm1heGltdW0iLCJkZWZhdWx0Iiwic2luY2VJZCIsInVudGlsSWQiLCJzaW5jZURhdGUiLCJ1bnRpbERhdGUiLCJyZXF1aXJlZCIsInBhZ2VzUmVwb3NpdG9yeSIsInBhZ2VFbnRpdHlTZXJ2aWNlIiwicXVlcnlTZXJ2aWNlIiwicHMiLCJtZSIsInF1ZXJ5IiwibWFrZVBhZ2luYXRpb25RdWVyeSIsImNyZWF0ZVF1ZXJ5QnVpbGRlciIsImFuZFdoZXJlIiwicGFnZXMiLCJnZXRNYW55IiwicGFja01hbnkiXSwibWFwcGluZ3MiOiI7Ozs7Ozs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBU0EsTUFBTSxFQUFFQyxVQUFVLFFBQVEsaUJBQWlCO0FBQ3BELFNBQVNDLFFBQVEsUUFBUSx5QkFBZ0M7QUFDekQsU0FBU0MsWUFBWSxRQUFRLG1DQUF5QjtBQUN0RCxTQUFTQyxpQkFBaUIsUUFBUSxpREFBdUM7QUFFekUsU0FBU0MsRUFBRSxRQUFRLDRCQUFrQjtBQUVyQyxPQUFPLE1BQU1DLE9BQU87SUFDbkJDLE1BQU07UUFBQztRQUFTO0tBQVE7SUFFeEJDLGFBQWE7SUFFYkMsS0FBSztRQUNKQyxNQUFNO1FBQ05DLFVBQVU7UUFBT0MsVUFBVTtRQUMzQkMsT0FBTztZQUNOSCxNQUFNO1lBQ05DLFVBQVU7WUFBT0MsVUFBVTtZQUMzQkUsS0FBSztRQUNOO0lBQ0Q7QUFDRCxFQUFXO0FBRVgsT0FBTyxNQUFNQyxXQUFXO0lBQ3ZCTCxNQUFNO0lBQ05NLFlBQVk7UUFDWEMsUUFBUTtZQUFFUCxNQUFNO1lBQVVRLFFBQVE7UUFBYTtRQUMvQ0MsT0FBTztZQUFFVCxNQUFNO1lBQVdVLFNBQVM7WUFBR0MsU0FBUztZQUFLQyxTQUFTO1FBQUc7UUFDaEVDLFNBQVM7WUFBRWIsTUFBTTtZQUFVUSxRQUFRO1FBQWE7UUFDaERNLFNBQVM7WUFBRWQsTUFBTTtZQUFVUSxRQUFRO1FBQWE7UUFDaERPLFdBQVc7WUFBRWYsTUFBTTtRQUFVO1FBQzdCZ0IsV0FBVztZQUFFaEIsTUFBTTtRQUFVO0lBQzlCO0lBQ0FpQixVQUFVO1FBQUM7S0FBUztBQUNyQixFQUFXO0FBR1gsZUFBZSxxQkFBY3pCOzs7O0lBQzVCLFlBQ0MsQUFDUTBCLGVBQWdDLEVBRXhDLEFBQVFDLGlCQUFvQyxFQUM1QyxBQUFRQyxZQUEwQixDQUNqQztRQUNELEtBQUssQ0FBQ3hCLE1BQU1TLFVBQVUsT0FBT2dCLElBQUlDO1lBQ2hDLE1BQU1DLFFBQVEsSUFBSSxDQUFDSCxZQUFZLENBQUNJLG1CQUFtQixDQUFDLElBQUksQ0FBQ04sZUFBZSxDQUFDTyxrQkFBa0IsQ0FBQyxTQUFTSixHQUFHUixPQUFPLEVBQUVRLEdBQUdQLE9BQU8sRUFBRU8sR0FBR04sU0FBUyxFQUFFTSxHQUFHTCxTQUFTLEVBQ3JKVSxRQUFRLENBQUMseUJBQXlCO2dCQUFFbkIsUUFBUWMsR0FBR2QsTUFBTTtZQUFDLEdBQ3REbUIsUUFBUSxDQUFDO1lBRVgsTUFBTUMsUUFBUSxNQUFNSixNQUNsQmQsS0FBSyxDQUFDWSxHQUFHWixLQUFLLEVBQ2RtQixPQUFPO1lBRVQsT0FBTyxNQUFNLElBQUksQ0FBQ1QsaUJBQWlCLENBQUNVLFFBQVEsQ0FBQ0Y7UUFDOUMsU0FmUVQsa0JBQUFBLHNCQUVBQyxvQkFBQUEsd0JBQ0FDLGVBQUFBO0lBYVQ7QUFDRDs7OzJCQWxCYUYifQ==