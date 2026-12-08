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
import { AppEntityService } from "../../../../core/entities/AppEntityService.js";
import { DI } from "../../../../di-symbols.js";
export const meta = {
    tags: [
        'account',
        'app'
    ],
    requireCredential: true,
    kind: 'read:account',
    res: {
        type: 'array',
        optional: false,
        nullable: false,
        items: {
            type: 'object',
            optional: false,
            nullable: false,
            ref: 'App'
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
        offset: {
            type: 'integer',
            default: 0
        }
    },
    required: []
};
export default class _class extends Endpoint {
    appsRepository;
    appEntityService;
    constructor(appsRepository, appEntityService){
        super(meta, paramDef, async (ps, me)=>{
            const query = {
                userId: me.id
            };
            const apps = await this.appsRepository.find({
                where: query,
                take: ps.limit,
                skip: ps.offset
            });
            return await Promise.all(apps.map((app)=>this.appEntityService.pack(app, me, {
                    detail: true
                })));
        }), this.appsRepository = appsRepository, this.appEntityService = appEntityService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.appsRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof AppsRepository === "undefined" ? Object : AppsRepository,
        typeof AppEntityService === "undefined" ? Object : AppEntityService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9teS9hcHBzLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBJbmplY3QsIEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgeyBFbmRwb2ludCB9IGZyb20gJ0Avc2VydmVyL2FwaS9lbmRwb2ludC1iYXNlLmpzJztcbmltcG9ydCB0eXBlIHsgQXBwc1JlcG9zaXRvcnkgfSBmcm9tICdAL21vZGVscy9fLmpzJztcbmltcG9ydCB7IEFwcEVudGl0eVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvZW50aXRpZXMvQXBwRW50aXR5U2VydmljZS5qcyc7XG5pbXBvcnQgeyBESSB9IGZyb20gJ0AvZGktc3ltYm9scy5qcyc7XG5cbmV4cG9ydCBjb25zdCBtZXRhID0ge1xuXHR0YWdzOiBbJ2FjY291bnQnLCAnYXBwJ10sXG5cblx0cmVxdWlyZUNyZWRlbnRpYWw6IHRydWUsXG5cdGtpbmQ6ICdyZWFkOmFjY291bnQnLFxuXG5cdHJlczoge1xuXHRcdHR5cGU6ICdhcnJheScsXG5cdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0aXRlbXM6IHtcblx0XHRcdHR5cGU6ICdvYmplY3QnLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRyZWY6ICdBcHAnLFxuXHRcdH0sXG5cdH0sXG59IGFzIGNvbnN0O1xuXG5leHBvcnQgY29uc3QgcGFyYW1EZWYgPSB7XG5cdHR5cGU6ICdvYmplY3QnLFxuXHRwcm9wZXJ0aWVzOiB7XG5cdFx0bGltaXQ6IHsgdHlwZTogJ2ludGVnZXInLCBtaW5pbXVtOiAxLCBtYXhpbXVtOiAxMDAsIGRlZmF1bHQ6IDEwIH0sXG5cdFx0b2Zmc2V0OiB7IHR5cGU6ICdpbnRlZ2VyJywgZGVmYXVsdDogMCB9LFxuXHR9LFxuXHRyZXF1aXJlZDogW10sXG59IGFzIGNvbnN0O1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgZGVmYXVsdCBjbGFzcyBleHRlbmRzIEVuZHBvaW50PHR5cGVvZiBtZXRhLCB0eXBlb2YgcGFyYW1EZWY+IHsgLy8gZXNsaW50LWRpc2FibGUtbGluZSBpbXBvcnQvbm8tZGVmYXVsdC1leHBvcnRcblx0Y29uc3RydWN0b3IoXG5cdFx0QEluamVjdChESS5hcHBzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIGFwcHNSZXBvc2l0b3J5OiBBcHBzUmVwb3NpdG9yeSxcblxuXHRcdHByaXZhdGUgYXBwRW50aXR5U2VydmljZTogQXBwRW50aXR5U2VydmljZSxcblx0KSB7XG5cdFx0c3VwZXIobWV0YSwgcGFyYW1EZWYsIGFzeW5jIChwcywgbWUpID0+IHtcblx0XHRcdGNvbnN0IHF1ZXJ5ID0ge1xuXHRcdFx0XHR1c2VySWQ6IG1lLmlkLFxuXHRcdFx0fTtcblxuXHRcdFx0Y29uc3QgYXBwcyA9IGF3YWl0IHRoaXMuYXBwc1JlcG9zaXRvcnkuZmluZCh7XG5cdFx0XHRcdHdoZXJlOiBxdWVyeSxcblx0XHRcdFx0dGFrZTogcHMubGltaXQsXG5cdFx0XHRcdHNraXA6IHBzLm9mZnNldCxcblx0XHRcdH0pO1xuXG5cdFx0XHRyZXR1cm4gYXdhaXQgUHJvbWlzZS5hbGwoYXBwcy5tYXAoYXBwID0+IHRoaXMuYXBwRW50aXR5U2VydmljZS5wYWNrKGFwcCwgbWUsIHtcblx0XHRcdFx0ZGV0YWlsOiB0cnVlLFxuXHRcdFx0fSkpKTtcblx0XHR9KTtcblx0fVxufVxuIl0sIm5hbWVzIjpbIkluamVjdCIsIkluamVjdGFibGUiLCJFbmRwb2ludCIsIkFwcEVudGl0eVNlcnZpY2UiLCJESSIsIm1ldGEiLCJ0YWdzIiwicmVxdWlyZUNyZWRlbnRpYWwiLCJraW5kIiwicmVzIiwidHlwZSIsIm9wdGlvbmFsIiwibnVsbGFibGUiLCJpdGVtcyIsInJlZiIsInBhcmFtRGVmIiwicHJvcGVydGllcyIsImxpbWl0IiwibWluaW11bSIsIm1heGltdW0iLCJkZWZhdWx0Iiwib2Zmc2V0IiwicmVxdWlyZWQiLCJhcHBzUmVwb3NpdG9yeSIsImFwcEVudGl0eVNlcnZpY2UiLCJwcyIsIm1lIiwicXVlcnkiLCJ1c2VySWQiLCJpZCIsImFwcHMiLCJmaW5kIiwid2hlcmUiLCJ0YWtlIiwic2tpcCIsIlByb21pc2UiLCJhbGwiLCJtYXAiLCJhcHAiLCJwYWNrIiwiZGV0YWlsIl0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLE1BQU0sRUFBRUMsVUFBVSxRQUFRLGlCQUFpQjtBQUNwRCxTQUFTQyxRQUFRLFFBQVEseUJBQWdDO0FBRXpELFNBQVNDLGdCQUFnQixRQUFRLGdEQUFzQztBQUN2RSxTQUFTQyxFQUFFLFFBQVEsNEJBQWtCO0FBRXJDLE9BQU8sTUFBTUMsT0FBTztJQUNuQkMsTUFBTTtRQUFDO1FBQVc7S0FBTTtJQUV4QkMsbUJBQW1CO0lBQ25CQyxNQUFNO0lBRU5DLEtBQUs7UUFDSkMsTUFBTTtRQUNOQyxVQUFVO1FBQU9DLFVBQVU7UUFDM0JDLE9BQU87WUFDTkgsTUFBTTtZQUNOQyxVQUFVO1lBQU9DLFVBQVU7WUFDM0JFLEtBQUs7UUFDTjtJQUNEO0FBQ0QsRUFBVztBQUVYLE9BQU8sTUFBTUMsV0FBVztJQUN2QkwsTUFBTTtJQUNOTSxZQUFZO1FBQ1hDLE9BQU87WUFBRVAsTUFBTTtZQUFXUSxTQUFTO1lBQUdDLFNBQVM7WUFBS0MsU0FBUztRQUFHO1FBQ2hFQyxRQUFRO1lBQUVYLE1BQU07WUFBV1UsU0FBUztRQUFFO0lBQ3ZDO0lBQ0FFLFVBQVUsRUFBRTtBQUNiLEVBQVc7QUFHWCxlQUFlLHFCQUFjcEI7OztJQUM1QixZQUNDLEFBQ1FxQixjQUE4QixFQUV0QyxBQUFRQyxnQkFBa0MsQ0FDekM7UUFDRCxLQUFLLENBQUNuQixNQUFNVSxVQUFVLE9BQU9VLElBQUlDO1lBQ2hDLE1BQU1DLFFBQVE7Z0JBQ2JDLFFBQVFGLEdBQUdHLEVBQUU7WUFDZDtZQUVBLE1BQU1DLE9BQU8sTUFBTSxJQUFJLENBQUNQLGNBQWMsQ0FBQ1EsSUFBSSxDQUFDO2dCQUMzQ0MsT0FBT0w7Z0JBQ1BNLE1BQU1SLEdBQUdSLEtBQUs7Z0JBQ2RpQixNQUFNVCxHQUFHSixNQUFNO1lBQ2hCO1lBRUEsT0FBTyxNQUFNYyxRQUFRQyxHQUFHLENBQUNOLEtBQUtPLEdBQUcsQ0FBQ0MsQ0FBQUEsTUFBTyxJQUFJLENBQUNkLGdCQUFnQixDQUFDZSxJQUFJLENBQUNELEtBQUtaLElBQUk7b0JBQzVFYyxRQUFRO2dCQUNUO1FBQ0QsU0FsQlFqQixpQkFBQUEscUJBRUFDLG1CQUFBQTtJQWlCVDtBQUNEOzs7MkJBckJhRCJ9