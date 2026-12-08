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
import { QueryService } from "../../../../../core/QueryService.js";
import { DI } from "../../../../../di-symbols.js";
export const meta = {
    tags: [
        'admin'
    ],
    requireCredential: true,
    requireModerator: true,
    kind: 'read:admin:ad',
    res: {
        type: 'array',
        optional: false,
        nullable: false,
        items: {
            type: 'object',
            optional: false,
            nullable: false,
            ref: 'Ad'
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
        publishing: {
            type: 'boolean',
            default: null,
            nullable: true
        }
    },
    required: []
};
export default class _class extends Endpoint {
    adsRepository;
    queryService;
    constructor(adsRepository, queryService){
        super(meta, paramDef, async (ps, me)=>{
            const query = this.queryService.makePaginationQuery(this.adsRepository.createQueryBuilder('ad'), ps.sinceId, ps.untilId, ps.sinceDate, ps.untilDate);
            if (ps.publishing === true) {
                query.andWhere('ad.expiresAt > :now', {
                    now: new Date()
                }).andWhere('ad.startsAt <= :now', {
                    now: new Date()
                });
            } else if (ps.publishing === false) {
                query.andWhere('ad.expiresAt <= :now', {
                    now: new Date()
                }).orWhere('ad.startsAt > :now', {
                    now: new Date()
                });
            }
            const ads = await query.limit(ps.limit).getMany();
            return ads.map((ad)=>({
                    id: ad.id,
                    expiresAt: ad.expiresAt.toISOString(),
                    startsAt: ad.startsAt.toISOString(),
                    dayOfWeek: ad.dayOfWeek,
                    isSensitive: ad.isSensitive,
                    url: ad.url,
                    imageUrl: ad.imageUrl,
                    memo: ad.memo,
                    place: ad.place,
                    priority: ad.priority,
                    ratio: ad.ratio
                }));
        }), this.adsRepository = adsRepository, this.queryService = queryService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.adsRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof AdsRepository === "undefined" ? Object : AdsRepository,
        typeof QueryService === "undefined" ? Object : QueryService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9hZG1pbi9hZC9saXN0LnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBJbmplY3QsIEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgeyBFbmRwb2ludCB9IGZyb20gJ0Avc2VydmVyL2FwaS9lbmRwb2ludC1iYXNlLmpzJztcbmltcG9ydCB0eXBlIHsgQWRzUmVwb3NpdG9yeSB9IGZyb20gJ0AvbW9kZWxzL18uanMnO1xuaW1wb3J0IHsgUXVlcnlTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL1F1ZXJ5U2VydmljZS5qcyc7XG5pbXBvcnQgeyBESSB9IGZyb20gJ0AvZGktc3ltYm9scy5qcyc7XG5cbmV4cG9ydCBjb25zdCBtZXRhID0ge1xuXHR0YWdzOiBbJ2FkbWluJ10sXG5cblx0cmVxdWlyZUNyZWRlbnRpYWw6IHRydWUsXG5cdHJlcXVpcmVNb2RlcmF0b3I6IHRydWUsXG5cdGtpbmQ6ICdyZWFkOmFkbWluOmFkJyxcblx0cmVzOiB7XG5cdFx0dHlwZTogJ2FycmF5Jyxcblx0XHRvcHRpb25hbDogZmFsc2UsXG5cdFx0bnVsbGFibGU6IGZhbHNlLFxuXHRcdGl0ZW1zOiB7XG5cdFx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSxcblx0XHRcdG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdHJlZjogJ0FkJyxcblx0XHR9LFxuXHR9LFxufSBhcyBjb25zdDtcblxuZXhwb3J0IGNvbnN0IHBhcmFtRGVmID0ge1xuXHR0eXBlOiAnb2JqZWN0Jyxcblx0cHJvcGVydGllczoge1xuXHRcdGxpbWl0OiB7IHR5cGU6ICdpbnRlZ2VyJywgbWluaW11bTogMSwgbWF4aW11bTogMTAwLCBkZWZhdWx0OiAxMCB9LFxuXHRcdHNpbmNlSWQ6IHsgdHlwZTogJ3N0cmluZycsIGZvcm1hdDogJ21pc3NrZXk6aWQnIH0sXG5cdFx0dW50aWxJZDogeyB0eXBlOiAnc3RyaW5nJywgZm9ybWF0OiAnbWlzc2tleTppZCcgfSxcblx0XHRzaW5jZURhdGU6IHsgdHlwZTogJ2ludGVnZXInIH0sXG5cdFx0dW50aWxEYXRlOiB7IHR5cGU6ICdpbnRlZ2VyJyB9LFxuXHRcdHB1Ymxpc2hpbmc6IHsgdHlwZTogJ2Jvb2xlYW4nLCBkZWZhdWx0OiBudWxsLCBudWxsYWJsZTogdHJ1ZSB9LFxuXHR9LFxuXHRyZXF1aXJlZDogW10sXG59IGFzIGNvbnN0O1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgZGVmYXVsdCBjbGFzcyBleHRlbmRzIEVuZHBvaW50PHR5cGVvZiBtZXRhLCB0eXBlb2YgcGFyYW1EZWY+IHsgLy8gZXNsaW50LWRpc2FibGUtbGluZSBpbXBvcnQvbm8tZGVmYXVsdC1leHBvcnRcblx0Y29uc3RydWN0b3IoXG5cdFx0QEluamVjdChESS5hZHNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgYWRzUmVwb3NpdG9yeTogQWRzUmVwb3NpdG9yeSxcblxuXHRcdHByaXZhdGUgcXVlcnlTZXJ2aWNlOiBRdWVyeVNlcnZpY2UsXG5cdCkge1xuXHRcdHN1cGVyKG1ldGEsIHBhcmFtRGVmLCBhc3luYyAocHMsIG1lKSA9PiB7XG5cdFx0XHRjb25zdCBxdWVyeSA9IHRoaXMucXVlcnlTZXJ2aWNlLm1ha2VQYWdpbmF0aW9uUXVlcnkodGhpcy5hZHNSZXBvc2l0b3J5LmNyZWF0ZVF1ZXJ5QnVpbGRlcignYWQnKSwgcHMuc2luY2VJZCwgcHMudW50aWxJZCwgcHMuc2luY2VEYXRlLCBwcy51bnRpbERhdGUpO1xuXHRcdFx0aWYgKHBzLnB1Ymxpc2hpbmcgPT09IHRydWUpIHtcblx0XHRcdFx0cXVlcnkuYW5kV2hlcmUoJ2FkLmV4cGlyZXNBdCA+IDpub3cnLCB7IG5vdzogbmV3IERhdGUoKSB9KS5hbmRXaGVyZSgnYWQuc3RhcnRzQXQgPD0gOm5vdycsIHsgbm93OiBuZXcgRGF0ZSgpIH0pO1xuXHRcdFx0fSBlbHNlIGlmIChwcy5wdWJsaXNoaW5nID09PSBmYWxzZSkge1xuXHRcdFx0XHRxdWVyeS5hbmRXaGVyZSgnYWQuZXhwaXJlc0F0IDw9IDpub3cnLCB7IG5vdzogbmV3IERhdGUoKSB9KS5vcldoZXJlKCdhZC5zdGFydHNBdCA+IDpub3cnLCB7IG5vdzogbmV3IERhdGUoKSB9KTtcblx0XHRcdH1cblx0XHRcdGNvbnN0IGFkcyA9IGF3YWl0IHF1ZXJ5LmxpbWl0KHBzLmxpbWl0KS5nZXRNYW55KCk7XG5cblx0XHRcdHJldHVybiBhZHMubWFwKGFkID0+ICh7XG5cdFx0XHRcdGlkOiBhZC5pZCxcblx0XHRcdFx0ZXhwaXJlc0F0OiBhZC5leHBpcmVzQXQudG9JU09TdHJpbmcoKSxcblx0XHRcdFx0c3RhcnRzQXQ6IGFkLnN0YXJ0c0F0LnRvSVNPU3RyaW5nKCksXG5cdFx0XHRcdGRheU9mV2VlazogYWQuZGF5T2ZXZWVrLFxuXHRcdFx0XHRpc1NlbnNpdGl2ZTogYWQuaXNTZW5zaXRpdmUsXG5cdFx0XHRcdHVybDogYWQudXJsLFxuXHRcdFx0XHRpbWFnZVVybDogYWQuaW1hZ2VVcmwsXG5cdFx0XHRcdG1lbW86IGFkLm1lbW8sXG5cdFx0XHRcdHBsYWNlOiBhZC5wbGFjZSxcblx0XHRcdFx0cHJpb3JpdHk6IGFkLnByaW9yaXR5LFxuXHRcdFx0XHRyYXRpbzogYWQucmF0aW8sXG5cdFx0XHR9KSk7XG5cdFx0fSk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJJbmplY3QiLCJJbmplY3RhYmxlIiwiRW5kcG9pbnQiLCJRdWVyeVNlcnZpY2UiLCJESSIsIm1ldGEiLCJ0YWdzIiwicmVxdWlyZUNyZWRlbnRpYWwiLCJyZXF1aXJlTW9kZXJhdG9yIiwia2luZCIsInJlcyIsInR5cGUiLCJvcHRpb25hbCIsIm51bGxhYmxlIiwiaXRlbXMiLCJyZWYiLCJwYXJhbURlZiIsInByb3BlcnRpZXMiLCJsaW1pdCIsIm1pbmltdW0iLCJtYXhpbXVtIiwiZGVmYXVsdCIsInNpbmNlSWQiLCJmb3JtYXQiLCJ1bnRpbElkIiwic2luY2VEYXRlIiwidW50aWxEYXRlIiwicHVibGlzaGluZyIsInJlcXVpcmVkIiwiYWRzUmVwb3NpdG9yeSIsInF1ZXJ5U2VydmljZSIsInBzIiwibWUiLCJxdWVyeSIsIm1ha2VQYWdpbmF0aW9uUXVlcnkiLCJjcmVhdGVRdWVyeUJ1aWxkZXIiLCJhbmRXaGVyZSIsIm5vdyIsIkRhdGUiLCJvcldoZXJlIiwiYWRzIiwiZ2V0TWFueSIsIm1hcCIsImFkIiwiaWQiLCJleHBpcmVzQXQiLCJ0b0lTT1N0cmluZyIsInN0YXJ0c0F0IiwiZGF5T2ZXZWVrIiwiaXNTZW5zaXRpdmUiLCJ1cmwiLCJpbWFnZVVybCIsIm1lbW8iLCJwbGFjZSIsInByaW9yaXR5IiwicmF0aW8iXSwibWFwcGluZ3MiOiI7Ozs7Ozs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBU0EsTUFBTSxFQUFFQyxVQUFVLFFBQVEsaUJBQWlCO0FBQ3BELFNBQVNDLFFBQVEsUUFBUSw0QkFBZ0M7QUFFekQsU0FBU0MsWUFBWSxRQUFRLHNDQUF5QjtBQUN0RCxTQUFTQyxFQUFFLFFBQVEsK0JBQWtCO0FBRXJDLE9BQU8sTUFBTUMsT0FBTztJQUNuQkMsTUFBTTtRQUFDO0tBQVE7SUFFZkMsbUJBQW1CO0lBQ25CQyxrQkFBa0I7SUFDbEJDLE1BQU07SUFDTkMsS0FBSztRQUNKQyxNQUFNO1FBQ05DLFVBQVU7UUFDVkMsVUFBVTtRQUNWQyxPQUFPO1lBQ05ILE1BQU07WUFDTkMsVUFBVTtZQUNWQyxVQUFVO1lBQ1ZFLEtBQUs7UUFDTjtJQUNEO0FBQ0QsRUFBVztBQUVYLE9BQU8sTUFBTUMsV0FBVztJQUN2QkwsTUFBTTtJQUNOTSxZQUFZO1FBQ1hDLE9BQU87WUFBRVAsTUFBTTtZQUFXUSxTQUFTO1lBQUdDLFNBQVM7WUFBS0MsU0FBUztRQUFHO1FBQ2hFQyxTQUFTO1lBQUVYLE1BQU07WUFBVVksUUFBUTtRQUFhO1FBQ2hEQyxTQUFTO1lBQUViLE1BQU07WUFBVVksUUFBUTtRQUFhO1FBQ2hERSxXQUFXO1lBQUVkLE1BQU07UUFBVTtRQUM3QmUsV0FBVztZQUFFZixNQUFNO1FBQVU7UUFDN0JnQixZQUFZO1lBQUVoQixNQUFNO1lBQVdVLFNBQVM7WUFBTVIsVUFBVTtRQUFLO0lBQzlEO0lBQ0FlLFVBQVUsRUFBRTtBQUNiLEVBQVc7QUFHWCxlQUFlLHFCQUFjMUI7OztJQUM1QixZQUNDLEFBQ1EyQixhQUE0QixFQUVwQyxBQUFRQyxZQUEwQixDQUNqQztRQUNELEtBQUssQ0FBQ3pCLE1BQU1XLFVBQVUsT0FBT2UsSUFBSUM7WUFDaEMsTUFBTUMsUUFBUSxJQUFJLENBQUNILFlBQVksQ0FBQ0ksbUJBQW1CLENBQUMsSUFBSSxDQUFDTCxhQUFhLENBQUNNLGtCQUFrQixDQUFDLE9BQU9KLEdBQUdULE9BQU8sRUFBRVMsR0FBR1AsT0FBTyxFQUFFTyxHQUFHTixTQUFTLEVBQUVNLEdBQUdMLFNBQVM7WUFDbkosSUFBSUssR0FBR0osVUFBVSxLQUFLLE1BQU07Z0JBQzNCTSxNQUFNRyxRQUFRLENBQUMsdUJBQXVCO29CQUFFQyxLQUFLLElBQUlDO2dCQUFPLEdBQUdGLFFBQVEsQ0FBQyx1QkFBdUI7b0JBQUVDLEtBQUssSUFBSUM7Z0JBQU87WUFDOUcsT0FBTyxJQUFJUCxHQUFHSixVQUFVLEtBQUssT0FBTztnQkFDbkNNLE1BQU1HLFFBQVEsQ0FBQyx3QkFBd0I7b0JBQUVDLEtBQUssSUFBSUM7Z0JBQU8sR0FBR0MsT0FBTyxDQUFDLHNCQUFzQjtvQkFBRUYsS0FBSyxJQUFJQztnQkFBTztZQUM3RztZQUNBLE1BQU1FLE1BQU0sTUFBTVAsTUFBTWYsS0FBSyxDQUFDYSxHQUFHYixLQUFLLEVBQUV1QixPQUFPO1lBRS9DLE9BQU9ELElBQUlFLEdBQUcsQ0FBQ0MsQ0FBQUEsS0FBTyxDQUFBO29CQUNyQkMsSUFBSUQsR0FBR0MsRUFBRTtvQkFDVEMsV0FBV0YsR0FBR0UsU0FBUyxDQUFDQyxXQUFXO29CQUNuQ0MsVUFBVUosR0FBR0ksUUFBUSxDQUFDRCxXQUFXO29CQUNqQ0UsV0FBV0wsR0FBR0ssU0FBUztvQkFDdkJDLGFBQWFOLEdBQUdNLFdBQVc7b0JBQzNCQyxLQUFLUCxHQUFHTyxHQUFHO29CQUNYQyxVQUFVUixHQUFHUSxRQUFRO29CQUNyQkMsTUFBTVQsR0FBR1MsSUFBSTtvQkFDYkMsT0FBT1YsR0FBR1UsS0FBSztvQkFDZkMsVUFBVVgsR0FBR1csUUFBUTtvQkFDckJDLE9BQU9aLEdBQUdZLEtBQUs7Z0JBQ2hCLENBQUE7UUFDRCxTQTFCUTFCLGdCQUFBQSxvQkFFQUMsZUFBQUE7SUF5QlQ7QUFDRDs7OzJCQTdCYUQifQ==