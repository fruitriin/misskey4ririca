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
import { getJsonSchema } from "../../../../../core/chart/core.js";
import { Endpoint } from "../../../endpoint-base.js";
import PerUserPvChart from "../../../../../core/chart/charts/per-user-pv.js";
import { schema } from "../../../../../core/chart/charts/entities/per-user-pv.js";
export const meta = {
    tags: [
        'charts',
        'users'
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
    perUserPvChart;
    constructor(perUserPvChart){
        super(meta, paramDef, async (ps, me)=>{
            return await this.perUserPvChart.getChart(ps.span, ps.limit, ps.offset ? new Date(ps.offset) : null, ps.userId);
        }), this.perUserPvChart = perUserPvChart;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof PerUserPvChart === "undefined" ? Object : PerUserPvChart
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9jaGFydHMvdXNlci9wdi50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB7IGdldEpzb25TY2hlbWEgfSBmcm9tICdAL2NvcmUvY2hhcnQvY29yZS5qcyc7XG5pbXBvcnQgeyBFbmRwb2ludCB9IGZyb20gJ0Avc2VydmVyL2FwaS9lbmRwb2ludC1iYXNlLmpzJztcbmltcG9ydCBQZXJVc2VyUHZDaGFydCBmcm9tICdAL2NvcmUvY2hhcnQvY2hhcnRzL3Blci11c2VyLXB2LmpzJztcbmltcG9ydCB7IHNjaGVtYSB9IGZyb20gJ0AvY29yZS9jaGFydC9jaGFydHMvZW50aXRpZXMvcGVyLXVzZXItcHYuanMnO1xuXG5leHBvcnQgY29uc3QgbWV0YSA9IHtcblx0dGFnczogWydjaGFydHMnLCAndXNlcnMnXSxcblxuXHRyZXM6IGdldEpzb25TY2hlbWEoc2NoZW1hKSxcblxuXHRhbGxvd0dldDogdHJ1ZSxcblx0Y2FjaGVTZWM6IDYwICogNjAsXG59IGFzIGNvbnN0O1xuXG5leHBvcnQgY29uc3QgcGFyYW1EZWYgPSB7XG5cdHR5cGU6ICdvYmplY3QnLFxuXHRwcm9wZXJ0aWVzOiB7XG5cdFx0c3BhbjogeyB0eXBlOiAnc3RyaW5nJywgZW51bTogWydkYXknLCAnaG91ciddIH0sXG5cdFx0bGltaXQ6IHsgdHlwZTogJ2ludGVnZXInLCBtaW5pbXVtOiAxLCBtYXhpbXVtOiA1MDAsIGRlZmF1bHQ6IDMwIH0sXG5cdFx0b2Zmc2V0OiB7IHR5cGU6ICdpbnRlZ2VyJywgbnVsbGFibGU6IHRydWUsIGRlZmF1bHQ6IG51bGwgfSxcblx0XHR1c2VySWQ6IHsgdHlwZTogJ3N0cmluZycsIGZvcm1hdDogJ21pc3NrZXk6aWQnIH0sXG5cdH0sXG5cdHJlcXVpcmVkOiBbJ3NwYW4nLCAndXNlcklkJ10sXG59IGFzIGNvbnN0O1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgZGVmYXVsdCBjbGFzcyBleHRlbmRzIEVuZHBvaW50PHR5cGVvZiBtZXRhLCB0eXBlb2YgcGFyYW1EZWY+IHsgLy8gZXNsaW50LWRpc2FibGUtbGluZSBpbXBvcnQvbm8tZGVmYXVsdC1leHBvcnRcblx0Y29uc3RydWN0b3IoXG5cdFx0cHJpdmF0ZSBwZXJVc2VyUHZDaGFydDogUGVyVXNlclB2Q2hhcnQsXG5cdCkge1xuXHRcdHN1cGVyKG1ldGEsIHBhcmFtRGVmLCBhc3luYyAocHMsIG1lKSA9PiB7XG5cdFx0XHRyZXR1cm4gYXdhaXQgdGhpcy5wZXJVc2VyUHZDaGFydC5nZXRDaGFydChwcy5zcGFuLCBwcy5saW1pdCwgcHMub2Zmc2V0ID8gbmV3IERhdGUocHMub2Zmc2V0KSA6IG51bGwsIHBzLnVzZXJJZCk7XG5cdFx0fSk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJJbmplY3RhYmxlIiwiZ2V0SnNvblNjaGVtYSIsIkVuZHBvaW50IiwiUGVyVXNlclB2Q2hhcnQiLCJzY2hlbWEiLCJtZXRhIiwidGFncyIsInJlcyIsImFsbG93R2V0IiwiY2FjaGVTZWMiLCJwYXJhbURlZiIsInR5cGUiLCJwcm9wZXJ0aWVzIiwic3BhbiIsImVudW0iLCJsaW1pdCIsIm1pbmltdW0iLCJtYXhpbXVtIiwiZGVmYXVsdCIsIm9mZnNldCIsIm51bGxhYmxlIiwidXNlcklkIiwiZm9ybWF0IiwicmVxdWlyZWQiLCJwZXJVc2VyUHZDaGFydCIsInBzIiwibWUiLCJnZXRDaGFydCIsIkRhdGUiXSwibWFwcGluZ3MiOiI7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLFVBQVUsUUFBUSxpQkFBaUI7QUFDNUMsU0FBU0MsYUFBYSxRQUFRLG9DQUF1QjtBQUNyRCxTQUFTQyxRQUFRLFFBQVEsNEJBQWdDO0FBQ3pELE9BQU9DLG9CQUFvQixrREFBcUM7QUFDaEUsU0FBU0MsTUFBTSxRQUFRLDJEQUE4QztBQUVyRSxPQUFPLE1BQU1DLE9BQU87SUFDbkJDLE1BQU07UUFBQztRQUFVO0tBQVE7SUFFekJDLEtBQUtOLGNBQWNHO0lBRW5CSSxVQUFVO0lBQ1ZDLFVBQVUsS0FBSztBQUNoQixFQUFXO0FBRVgsT0FBTyxNQUFNQyxXQUFXO0lBQ3ZCQyxNQUFNO0lBQ05DLFlBQVk7UUFDWEMsTUFBTTtZQUFFRixNQUFNO1lBQVVHLE1BQU07Z0JBQUM7Z0JBQU87YUFBTztRQUFDO1FBQzlDQyxPQUFPO1lBQUVKLE1BQU07WUFBV0ssU0FBUztZQUFHQyxTQUFTO1lBQUtDLFNBQVM7UUFBRztRQUNoRUMsUUFBUTtZQUFFUixNQUFNO1lBQVdTLFVBQVU7WUFBTUYsU0FBUztRQUFLO1FBQ3pERyxRQUFRO1lBQUVWLE1BQU07WUFBVVcsUUFBUTtRQUFhO0lBQ2hEO0lBQ0FDLFVBQVU7UUFBQztRQUFRO0tBQVM7QUFDN0IsRUFBVztBQUdYLGVBQWUscUJBQWNyQjs7SUFDNUIsWUFDQyxBQUFRc0IsY0FBOEIsQ0FDckM7UUFDRCxLQUFLLENBQUNuQixNQUFNSyxVQUFVLE9BQU9lLElBQUlDO1lBQ2hDLE9BQU8sTUFBTSxJQUFJLENBQUNGLGNBQWMsQ0FBQ0csUUFBUSxDQUFDRixHQUFHWixJQUFJLEVBQUVZLEdBQUdWLEtBQUssRUFBRVUsR0FBR04sTUFBTSxHQUFHLElBQUlTLEtBQUtILEdBQUdOLE1BQU0sSUFBSSxNQUFNTSxHQUFHSixNQUFNO1FBQy9HLFNBSlFHLGlCQUFBQTtJQUtUO0FBQ0QifQ==