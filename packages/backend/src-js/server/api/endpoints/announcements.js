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
import { Brackets } from "typeorm";
import { Endpoint } from "../endpoint-base.js";
import { QueryService } from "../../../core/QueryService.js";
import { AnnouncementEntityService } from "../../../core/entities/AnnouncementEntityService.js";
import { DI } from "../../../di-symbols.js";
export const meta = {
    tags: [
        'meta'
    ],
    requireCredential: false,
    res: {
        type: 'array',
        optional: false,
        nullable: false,
        items: {
            type: 'object',
            optional: false,
            nullable: false,
            ref: 'Announcement'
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
        },
        isActive: {
            type: 'boolean',
            default: true
        }
    },
    required: []
};
export default class _class extends Endpoint {
    announcementsRepository;
    queryService;
    announcementEntityService;
    constructor(announcementsRepository, queryService, announcementEntityService){
        super(meta, paramDef, async (ps, me)=>{
            const query = this.queryService.makePaginationQuery(this.announcementsRepository.createQueryBuilder('announcement'), ps.sinceId, ps.untilId, ps.sinceDate, ps.untilDate).andWhere('announcement.isActive = :isActive', {
                isActive: ps.isActive
            }).andWhere(new Brackets((qb)=>{
                if (me) qb.orWhere('announcement.userId = :meId', {
                    meId: me.id
                });
                qb.orWhere('announcement.userId IS NULL');
            }));
            const announcements = await query.limit(ps.limit).getMany();
            return this.announcementEntityService.packMany(announcements, me);
        }), this.announcementsRepository = announcementsRepository, this.queryService = queryService, this.announcementEntityService = announcementEntityService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.announcementsRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof AnnouncementsRepository === "undefined" ? Object : AnnouncementsRepository,
        typeof QueryService === "undefined" ? Object : QueryService,
        typeof AnnouncementEntityService === "undefined" ? Object : AnnouncementEntityService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9hbm5vdW5jZW1lbnRzLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBJbmplY3QsIEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgeyBCcmFja2V0cyB9IGZyb20gJ3R5cGVvcm0nO1xuaW1wb3J0IHsgRW5kcG9pbnQgfSBmcm9tICdAL3NlcnZlci9hcGkvZW5kcG9pbnQtYmFzZS5qcyc7XG5pbXBvcnQgeyBRdWVyeVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvUXVlcnlTZXJ2aWNlLmpzJztcbmltcG9ydCB7IEFubm91bmNlbWVudEVudGl0eVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvZW50aXRpZXMvQW5ub3VuY2VtZW50RW50aXR5U2VydmljZS5qcyc7XG5pbXBvcnQgeyBESSB9IGZyb20gJ0AvZGktc3ltYm9scy5qcyc7XG5pbXBvcnQgdHlwZSB7IEFubm91bmNlbWVudHNSZXBvc2l0b3J5IH0gZnJvbSAnQC9tb2RlbHMvXy5qcyc7XG5cbmV4cG9ydCBjb25zdCBtZXRhID0ge1xuXHR0YWdzOiBbJ21ldGEnXSxcblxuXHRyZXF1aXJlQ3JlZGVudGlhbDogZmFsc2UsXG5cblx0cmVzOiB7XG5cdFx0dHlwZTogJ2FycmF5Jyxcblx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRpdGVtczoge1xuXHRcdFx0dHlwZTogJ29iamVjdCcsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdHJlZjogJ0Fubm91bmNlbWVudCcsXG5cdFx0fSxcblx0fSxcbn0gYXMgY29uc3Q7XG5cbmV4cG9ydCBjb25zdCBwYXJhbURlZiA9IHtcblx0dHlwZTogJ29iamVjdCcsXG5cdHByb3BlcnRpZXM6IHtcblx0XHRsaW1pdDogeyB0eXBlOiAnaW50ZWdlcicsIG1pbmltdW06IDEsIG1heGltdW06IDEwMCwgZGVmYXVsdDogMTAgfSxcblx0XHRzaW5jZUlkOiB7IHR5cGU6ICdzdHJpbmcnLCBmb3JtYXQ6ICdtaXNza2V5OmlkJyB9LFxuXHRcdHVudGlsSWQ6IHsgdHlwZTogJ3N0cmluZycsIGZvcm1hdDogJ21pc3NrZXk6aWQnIH0sXG5cdFx0c2luY2VEYXRlOiB7IHR5cGU6ICdpbnRlZ2VyJyB9LFxuXHRcdHVudGlsRGF0ZTogeyB0eXBlOiAnaW50ZWdlcicgfSxcblx0XHRpc0FjdGl2ZTogeyB0eXBlOiAnYm9vbGVhbicsIGRlZmF1bHQ6IHRydWUgfSxcblx0fSxcblx0cmVxdWlyZWQ6IFtdLFxufSBhcyBjb25zdDtcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGRlZmF1bHQgY2xhc3MgZXh0ZW5kcyBFbmRwb2ludDx0eXBlb2YgbWV0YSwgdHlwZW9mIHBhcmFtRGVmPiB7IC8vIGVzbGludC1kaXNhYmxlLWxpbmUgaW1wb3J0L25vLWRlZmF1bHQtZXhwb3J0XG5cdGNvbnN0cnVjdG9yKFxuXHRcdEBJbmplY3QoREkuYW5ub3VuY2VtZW50c1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSBhbm5vdW5jZW1lbnRzUmVwb3NpdG9yeTogQW5ub3VuY2VtZW50c1JlcG9zaXRvcnksXG5cblx0XHRwcml2YXRlIHF1ZXJ5U2VydmljZTogUXVlcnlTZXJ2aWNlLFxuXHRcdHByaXZhdGUgYW5ub3VuY2VtZW50RW50aXR5U2VydmljZTogQW5ub3VuY2VtZW50RW50aXR5U2VydmljZSxcblx0KSB7XG5cdFx0c3VwZXIobWV0YSwgcGFyYW1EZWYsIGFzeW5jIChwcywgbWUpID0+IHtcblx0XHRcdGNvbnN0IHF1ZXJ5ID0gdGhpcy5xdWVyeVNlcnZpY2UubWFrZVBhZ2luYXRpb25RdWVyeSh0aGlzLmFubm91bmNlbWVudHNSZXBvc2l0b3J5LmNyZWF0ZVF1ZXJ5QnVpbGRlcignYW5ub3VuY2VtZW50JyksIHBzLnNpbmNlSWQsIHBzLnVudGlsSWQsIHBzLnNpbmNlRGF0ZSwgcHMudW50aWxEYXRlKVxuXHRcdFx0XHQuYW5kV2hlcmUoJ2Fubm91bmNlbWVudC5pc0FjdGl2ZSA9IDppc0FjdGl2ZScsIHsgaXNBY3RpdmU6IHBzLmlzQWN0aXZlIH0pXG5cdFx0XHRcdC5hbmRXaGVyZShuZXcgQnJhY2tldHMocWIgPT4ge1xuXHRcdFx0XHRcdGlmIChtZSkgcWIub3JXaGVyZSgnYW5ub3VuY2VtZW50LnVzZXJJZCA9IDptZUlkJywgeyBtZUlkOiBtZS5pZCB9KTtcblx0XHRcdFx0XHRxYi5vcldoZXJlKCdhbm5vdW5jZW1lbnQudXNlcklkIElTIE5VTEwnKTtcblx0XHRcdFx0fSkpO1xuXG5cdFx0XHRjb25zdCBhbm5vdW5jZW1lbnRzID0gYXdhaXQgcXVlcnkubGltaXQocHMubGltaXQpLmdldE1hbnkoKTtcblxuXHRcdFx0cmV0dXJuIHRoaXMuYW5ub3VuY2VtZW50RW50aXR5U2VydmljZS5wYWNrTWFueShhbm5vdW5jZW1lbnRzLCBtZSk7XG5cdFx0fSk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJJbmplY3QiLCJJbmplY3RhYmxlIiwiQnJhY2tldHMiLCJFbmRwb2ludCIsIlF1ZXJ5U2VydmljZSIsIkFubm91bmNlbWVudEVudGl0eVNlcnZpY2UiLCJESSIsIm1ldGEiLCJ0YWdzIiwicmVxdWlyZUNyZWRlbnRpYWwiLCJyZXMiLCJ0eXBlIiwib3B0aW9uYWwiLCJudWxsYWJsZSIsIml0ZW1zIiwicmVmIiwicGFyYW1EZWYiLCJwcm9wZXJ0aWVzIiwibGltaXQiLCJtaW5pbXVtIiwibWF4aW11bSIsImRlZmF1bHQiLCJzaW5jZUlkIiwiZm9ybWF0IiwidW50aWxJZCIsInNpbmNlRGF0ZSIsInVudGlsRGF0ZSIsImlzQWN0aXZlIiwicmVxdWlyZWQiLCJhbm5vdW5jZW1lbnRzUmVwb3NpdG9yeSIsInF1ZXJ5U2VydmljZSIsImFubm91bmNlbWVudEVudGl0eVNlcnZpY2UiLCJwcyIsIm1lIiwicXVlcnkiLCJtYWtlUGFnaW5hdGlvblF1ZXJ5IiwiY3JlYXRlUXVlcnlCdWlsZGVyIiwiYW5kV2hlcmUiLCJxYiIsIm9yV2hlcmUiLCJtZUlkIiwiaWQiLCJhbm5vdW5jZW1lbnRzIiwiZ2V0TWFueSIsInBhY2tNYW55Il0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLE1BQU0sRUFBRUMsVUFBVSxRQUFRLGlCQUFpQjtBQUNwRCxTQUFTQyxRQUFRLFFBQVEsVUFBVTtBQUNuQyxTQUFTQyxRQUFRLFFBQVEsc0JBQWdDO0FBQ3pELFNBQVNDLFlBQVksUUFBUSxnQ0FBeUI7QUFDdEQsU0FBU0MseUJBQXlCLFFBQVEsc0RBQStDO0FBQ3pGLFNBQVNDLEVBQUUsUUFBUSx5QkFBa0I7QUFHckMsT0FBTyxNQUFNQyxPQUFPO0lBQ25CQyxNQUFNO1FBQUM7S0FBTztJQUVkQyxtQkFBbUI7SUFFbkJDLEtBQUs7UUFDSkMsTUFBTTtRQUNOQyxVQUFVO1FBQU9DLFVBQVU7UUFDM0JDLE9BQU87WUFDTkgsTUFBTTtZQUNOQyxVQUFVO1lBQU9DLFVBQVU7WUFDM0JFLEtBQUs7UUFDTjtJQUNEO0FBQ0QsRUFBVztBQUVYLE9BQU8sTUFBTUMsV0FBVztJQUN2QkwsTUFBTTtJQUNOTSxZQUFZO1FBQ1hDLE9BQU87WUFBRVAsTUFBTTtZQUFXUSxTQUFTO1lBQUdDLFNBQVM7WUFBS0MsU0FBUztRQUFHO1FBQ2hFQyxTQUFTO1lBQUVYLE1BQU07WUFBVVksUUFBUTtRQUFhO1FBQ2hEQyxTQUFTO1lBQUViLE1BQU07WUFBVVksUUFBUTtRQUFhO1FBQ2hERSxXQUFXO1lBQUVkLE1BQU07UUFBVTtRQUM3QmUsV0FBVztZQUFFZixNQUFNO1FBQVU7UUFDN0JnQixVQUFVO1lBQUVoQixNQUFNO1lBQVdVLFNBQVM7UUFBSztJQUM1QztJQUNBTyxVQUFVLEVBQUU7QUFDYixFQUFXO0FBR1gsZUFBZSxxQkFBY3pCOzs7O0lBQzVCLFlBQ0MsQUFDUTBCLHVCQUFnRCxFQUV4RCxBQUFRQyxZQUEwQixFQUNsQyxBQUFRQyx5QkFBb0QsQ0FDM0Q7UUFDRCxLQUFLLENBQUN4QixNQUFNUyxVQUFVLE9BQU9nQixJQUFJQztZQUNoQyxNQUFNQyxRQUFRLElBQUksQ0FBQ0osWUFBWSxDQUFDSyxtQkFBbUIsQ0FBQyxJQUFJLENBQUNOLHVCQUF1QixDQUFDTyxrQkFBa0IsQ0FBQyxpQkFBaUJKLEdBQUdWLE9BQU8sRUFBRVUsR0FBR1IsT0FBTyxFQUFFUSxHQUFHUCxTQUFTLEVBQUVPLEdBQUdOLFNBQVMsRUFDcktXLFFBQVEsQ0FBQyxxQ0FBcUM7Z0JBQUVWLFVBQVVLLEdBQUdMLFFBQVE7WUFBQyxHQUN0RVUsUUFBUSxDQUFDLElBQUluQyxTQUFTb0MsQ0FBQUE7Z0JBQ3RCLElBQUlMLElBQUlLLEdBQUdDLE9BQU8sQ0FBQywrQkFBK0I7b0JBQUVDLE1BQU1QLEdBQUdRLEVBQUU7Z0JBQUM7Z0JBQ2hFSCxHQUFHQyxPQUFPLENBQUM7WUFDWjtZQUVELE1BQU1HLGdCQUFnQixNQUFNUixNQUFNaEIsS0FBSyxDQUFDYyxHQUFHZCxLQUFLLEVBQUV5QixPQUFPO1lBRXpELE9BQU8sSUFBSSxDQUFDWix5QkFBeUIsQ0FBQ2EsUUFBUSxDQUFDRixlQUFlVDtRQUMvRCxTQWhCUUosMEJBQUFBLDhCQUVBQyxlQUFBQSxtQkFDQUMsNEJBQUFBO0lBY1Q7QUFDRDs7OzJCQW5CYUYifQ==