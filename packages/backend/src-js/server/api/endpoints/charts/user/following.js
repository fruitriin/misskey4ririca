function _ts_decorate(decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for(var i = decorators.length - 1; i >= 0; i--)if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
}
function _ts_metadata(k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
}
/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */ import { Injectable } from "@nestjs/common";
import { Endpoint } from "../../../endpoint-base.js";
import { getJsonSchema } from "../../../../../core/chart/core.js";
import PerUserFollowingChart from "../../../../../core/chart/charts/per-user-following.js";
import { schema } from "../../../../../core/chart/charts/entities/per-user-following.js";
export const meta = {
    tags: [
        'charts',
        'users',
        'following'
    ],
    res: getJsonSchema(schema),
    allowGet: true,
    cacheSec: 60 * 60
};
export const paramDef = {
    type: 'object',
    properties: {
        span: {
            type: 'string',
            enum: [
                'day',
                'hour'
            ]
        },
        limit: {
            type: 'integer',
            minimum: 1,
            maximum: 500,
            default: 30
        },
        offset: {
            type: 'integer',
            nullable: true,
            default: null
        },
        userId: {
            type: 'string',
            format: 'misskey:id'
        }
    },
    required: [
        'span',
        'userId'
    ]
};
export default class _class extends Endpoint {
    perUserFollowingChart;
    constructor(perUserFollowingChart){
        super(meta, paramDef, async (ps, me)=>{
            return await this.perUserFollowingChart.getChart(ps.span, ps.limit, ps.offset ? new Date(ps.offset) : null, ps.userId);
        }), this.perUserFollowingChart = perUserFollowingChart;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof PerUserFollowingChart === "undefined" ? Object : PerUserFollowingChart
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9jaGFydHMvdXNlci9mb2xsb3dpbmcudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgeyBFbmRwb2ludCB9IGZyb20gJ0Avc2VydmVyL2FwaS9lbmRwb2ludC1iYXNlLmpzJztcbmltcG9ydCB7IGdldEpzb25TY2hlbWEgfSBmcm9tICdAL2NvcmUvY2hhcnQvY29yZS5qcyc7XG5pbXBvcnQgUGVyVXNlckZvbGxvd2luZ0NoYXJ0IGZyb20gJ0AvY29yZS9jaGFydC9jaGFydHMvcGVyLXVzZXItZm9sbG93aW5nLmpzJztcbmltcG9ydCB7IHNjaGVtYSB9IGZyb20gJ0AvY29yZS9jaGFydC9jaGFydHMvZW50aXRpZXMvcGVyLXVzZXItZm9sbG93aW5nLmpzJztcblxuZXhwb3J0IGNvbnN0IG1ldGEgPSB7XG5cdHRhZ3M6IFsnY2hhcnRzJywgJ3VzZXJzJywgJ2ZvbGxvd2luZyddLFxuXG5cdHJlczogZ2V0SnNvblNjaGVtYShzY2hlbWEpLFxuXG5cdGFsbG93R2V0OiB0cnVlLFxuXHRjYWNoZVNlYzogNjAgKiA2MCxcbn0gYXMgY29uc3Q7XG5cbmV4cG9ydCBjb25zdCBwYXJhbURlZiA9IHtcblx0dHlwZTogJ29iamVjdCcsXG5cdHByb3BlcnRpZXM6IHtcblx0XHRzcGFuOiB7IHR5cGU6ICdzdHJpbmcnLCBlbnVtOiBbJ2RheScsICdob3VyJ10gfSxcblx0XHRsaW1pdDogeyB0eXBlOiAnaW50ZWdlcicsIG1pbmltdW06IDEsIG1heGltdW06IDUwMCwgZGVmYXVsdDogMzAgfSxcblx0XHRvZmZzZXQ6IHsgdHlwZTogJ2ludGVnZXInLCBudWxsYWJsZTogdHJ1ZSwgZGVmYXVsdDogbnVsbCB9LFxuXHRcdHVzZXJJZDogeyB0eXBlOiAnc3RyaW5nJywgZm9ybWF0OiAnbWlzc2tleTppZCcgfSxcblx0fSxcblx0cmVxdWlyZWQ6IFsnc3BhbicsICd1c2VySWQnXSxcbn0gYXMgY29uc3Q7XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBkZWZhdWx0IGNsYXNzIGV4dGVuZHMgRW5kcG9pbnQ8dHlwZW9mIG1ldGEsIHR5cGVvZiBwYXJhbURlZj4geyAvLyBlc2xpbnQtZGlzYWJsZS1saW5lIGltcG9ydC9uby1kZWZhdWx0LWV4cG9ydFxuXHRjb25zdHJ1Y3Rvcihcblx0XHRwcml2YXRlIHBlclVzZXJGb2xsb3dpbmdDaGFydDogUGVyVXNlckZvbGxvd2luZ0NoYXJ0LFxuXHQpIHtcblx0XHRzdXBlcihtZXRhLCBwYXJhbURlZiwgYXN5bmMgKHBzLCBtZSkgPT4ge1xuXHRcdFx0cmV0dXJuIGF3YWl0IHRoaXMucGVyVXNlckZvbGxvd2luZ0NoYXJ0LmdldENoYXJ0KHBzLnNwYW4sIHBzLmxpbWl0LCBwcy5vZmZzZXQgPyBuZXcgRGF0ZShwcy5vZmZzZXQpIDogbnVsbCwgcHMudXNlcklkKTtcblx0XHR9KTtcblx0fVxufVxuIl0sIm5hbWVzIjpbIkluamVjdGFibGUiLCJFbmRwb2ludCIsImdldEpzb25TY2hlbWEiLCJQZXJVc2VyRm9sbG93aW5nQ2hhcnQiLCJzY2hlbWEiLCJtZXRhIiwidGFncyIsInJlcyIsImFsbG93R2V0IiwiY2FjaGVTZWMiLCJwYXJhbURlZiIsInR5cGUiLCJwcm9wZXJ0aWVzIiwic3BhbiIsImVudW0iLCJsaW1pdCIsIm1pbmltdW0iLCJtYXhpbXVtIiwiZGVmYXVsdCIsIm9mZnNldCIsIm51bGxhYmxlIiwidXNlcklkIiwiZm9ybWF0IiwicmVxdWlyZWQiLCJwZXJVc2VyRm9sbG93aW5nQ2hhcnQiLCJwcyIsIm1lIiwiZ2V0Q2hhcnQiLCJEYXRlIl0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxVQUFVLFFBQVEsaUJBQWlCO0FBQzVDLFNBQVNDLFFBQVEsUUFBUSw0QkFBZ0M7QUFDekQsU0FBU0MsYUFBYSxRQUFRLG9DQUF1QjtBQUNyRCxPQUFPQywyQkFBMkIseURBQTRDO0FBQzlFLFNBQVNDLE1BQU0sUUFBUSxrRUFBcUQ7QUFFNUUsT0FBTyxNQUFNQyxPQUFPO0lBQ25CQyxNQUFNO1FBQUM7UUFBVTtRQUFTO0tBQVk7SUFFdENDLEtBQUtMLGNBQWNFO0lBRW5CSSxVQUFVO0lBQ1ZDLFVBQVUsS0FBSztBQUNoQixFQUFXO0FBRVgsT0FBTyxNQUFNQyxXQUFXO0lBQ3ZCQyxNQUFNO0lBQ05DLFlBQVk7UUFDWEMsTUFBTTtZQUFFRixNQUFNO1lBQVVHLE1BQU07Z0JBQUM7Z0JBQU87YUFBTztRQUFDO1FBQzlDQyxPQUFPO1lBQUVKLE1BQU07WUFBV0ssU0FBUztZQUFHQyxTQUFTO1lBQUtDLFNBQVM7UUFBRztRQUNoRUMsUUFBUTtZQUFFUixNQUFNO1lBQVdTLFVBQVU7WUFBTUYsU0FBUztRQUFLO1FBQ3pERyxRQUFRO1lBQUVWLE1BQU07WUFBVVcsUUFBUTtRQUFhO0lBQ2hEO0lBQ0FDLFVBQVU7UUFBQztRQUFRO0tBQVM7QUFDN0IsRUFBVztBQUdYLGVBQWUscUJBQWN0Qjs7SUFDNUIsWUFDQyxBQUFRdUIscUJBQTRDLENBQ25EO1FBQ0QsS0FBSyxDQUFDbkIsTUFBTUssVUFBVSxPQUFPZSxJQUFJQztZQUNoQyxPQUFPLE1BQU0sSUFBSSxDQUFDRixxQkFBcUIsQ0FBQ0csUUFBUSxDQUFDRixHQUFHWixJQUFJLEVBQUVZLEdBQUdWLEtBQUssRUFBRVUsR0FBR04sTUFBTSxHQUFHLElBQUlTLEtBQUtILEdBQUdOLE1BQU0sSUFBSSxNQUFNTSxHQUFHSixNQUFNO1FBQ3RILFNBSlFHLHdCQUFBQTtJQUtUO0FBQ0QifQ==