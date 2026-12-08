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
import PerUserDriveChart from "../../../../../core/chart/charts/per-user-drive.js";
import { schema } from "../../../../../core/chart/charts/entities/per-user-drive.js";
export const meta = {
    tags: [
        'charts',
        'drive',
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
    perUserDriveChart;
    constructor(perUserDriveChart){
        super(meta, paramDef, async (ps, me)=>{
            return await this.perUserDriveChart.getChart(ps.span, ps.limit, ps.offset ? new Date(ps.offset) : null, ps.userId);
        }), this.perUserDriveChart = perUserDriveChart;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof PerUserDriveChart === "undefined" ? Object : PerUserDriveChart
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9jaGFydHMvdXNlci9kcml2ZS50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB7IGdldEpzb25TY2hlbWEgfSBmcm9tICdAL2NvcmUvY2hhcnQvY29yZS5qcyc7XG5pbXBvcnQgeyBFbmRwb2ludCB9IGZyb20gJ0Avc2VydmVyL2FwaS9lbmRwb2ludC1iYXNlLmpzJztcbmltcG9ydCBQZXJVc2VyRHJpdmVDaGFydCBmcm9tICdAL2NvcmUvY2hhcnQvY2hhcnRzL3Blci11c2VyLWRyaXZlLmpzJztcbmltcG9ydCB7IHNjaGVtYSB9IGZyb20gJ0AvY29yZS9jaGFydC9jaGFydHMvZW50aXRpZXMvcGVyLXVzZXItZHJpdmUuanMnO1xuXG5leHBvcnQgY29uc3QgbWV0YSA9IHtcblx0dGFnczogWydjaGFydHMnLCAnZHJpdmUnLCAndXNlcnMnXSxcblxuXHRyZXM6IGdldEpzb25TY2hlbWEoc2NoZW1hKSxcblxuXHRhbGxvd0dldDogdHJ1ZSxcblx0Y2FjaGVTZWM6IDYwICogNjAsXG59IGFzIGNvbnN0O1xuXG5leHBvcnQgY29uc3QgcGFyYW1EZWYgPSB7XG5cdHR5cGU6ICdvYmplY3QnLFxuXHRwcm9wZXJ0aWVzOiB7XG5cdFx0c3BhbjogeyB0eXBlOiAnc3RyaW5nJywgZW51bTogWydkYXknLCAnaG91ciddIH0sXG5cdFx0bGltaXQ6IHsgdHlwZTogJ2ludGVnZXInLCBtaW5pbXVtOiAxLCBtYXhpbXVtOiA1MDAsIGRlZmF1bHQ6IDMwIH0sXG5cdFx0b2Zmc2V0OiB7IHR5cGU6ICdpbnRlZ2VyJywgbnVsbGFibGU6IHRydWUsIGRlZmF1bHQ6IG51bGwgfSxcblx0XHR1c2VySWQ6IHsgdHlwZTogJ3N0cmluZycsIGZvcm1hdDogJ21pc3NrZXk6aWQnIH0sXG5cdH0sXG5cdHJlcXVpcmVkOiBbJ3NwYW4nLCAndXNlcklkJ10sXG59IGFzIGNvbnN0O1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgZGVmYXVsdCBjbGFzcyBleHRlbmRzIEVuZHBvaW50PHR5cGVvZiBtZXRhLCB0eXBlb2YgcGFyYW1EZWY+IHsgLy8gZXNsaW50LWRpc2FibGUtbGluZSBpbXBvcnQvbm8tZGVmYXVsdC1leHBvcnRcblx0Y29uc3RydWN0b3IoXG5cdFx0cHJpdmF0ZSBwZXJVc2VyRHJpdmVDaGFydDogUGVyVXNlckRyaXZlQ2hhcnQsXG5cdCkge1xuXHRcdHN1cGVyKG1ldGEsIHBhcmFtRGVmLCBhc3luYyAocHMsIG1lKSA9PiB7XG5cdFx0XHRyZXR1cm4gYXdhaXQgdGhpcy5wZXJVc2VyRHJpdmVDaGFydC5nZXRDaGFydChwcy5zcGFuLCBwcy5saW1pdCwgcHMub2Zmc2V0ID8gbmV3IERhdGUocHMub2Zmc2V0KSA6IG51bGwsIHBzLnVzZXJJZCk7XG5cdFx0fSk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJJbmplY3RhYmxlIiwiZ2V0SnNvblNjaGVtYSIsIkVuZHBvaW50IiwiUGVyVXNlckRyaXZlQ2hhcnQiLCJzY2hlbWEiLCJtZXRhIiwidGFncyIsInJlcyIsImFsbG93R2V0IiwiY2FjaGVTZWMiLCJwYXJhbURlZiIsInR5cGUiLCJwcm9wZXJ0aWVzIiwic3BhbiIsImVudW0iLCJsaW1pdCIsIm1pbmltdW0iLCJtYXhpbXVtIiwiZGVmYXVsdCIsIm9mZnNldCIsIm51bGxhYmxlIiwidXNlcklkIiwiZm9ybWF0IiwicmVxdWlyZWQiLCJwZXJVc2VyRHJpdmVDaGFydCIsInBzIiwibWUiLCJnZXRDaGFydCIsIkRhdGUiXSwibWFwcGluZ3MiOiI7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLFVBQVUsUUFBUSxpQkFBaUI7QUFDNUMsU0FBU0MsYUFBYSxRQUFRLG9DQUF1QjtBQUNyRCxTQUFTQyxRQUFRLFFBQVEsNEJBQWdDO0FBQ3pELE9BQU9DLHVCQUF1QixxREFBd0M7QUFDdEUsU0FBU0MsTUFBTSxRQUFRLDhEQUFpRDtBQUV4RSxPQUFPLE1BQU1DLE9BQU87SUFDbkJDLE1BQU07UUFBQztRQUFVO1FBQVM7S0FBUTtJQUVsQ0MsS0FBS04sY0FBY0c7SUFFbkJJLFVBQVU7SUFDVkMsVUFBVSxLQUFLO0FBQ2hCLEVBQVc7QUFFWCxPQUFPLE1BQU1DLFdBQVc7SUFDdkJDLE1BQU07SUFDTkMsWUFBWTtRQUNYQyxNQUFNO1lBQUVGLE1BQU07WUFBVUcsTUFBTTtnQkFBQztnQkFBTzthQUFPO1FBQUM7UUFDOUNDLE9BQU87WUFBRUosTUFBTTtZQUFXSyxTQUFTO1lBQUdDLFNBQVM7WUFBS0MsU0FBUztRQUFHO1FBQ2hFQyxRQUFRO1lBQUVSLE1BQU07WUFBV1MsVUFBVTtZQUFNRixTQUFTO1FBQUs7UUFDekRHLFFBQVE7WUFBRVYsTUFBTTtZQUFVVyxRQUFRO1FBQWE7SUFDaEQ7SUFDQUMsVUFBVTtRQUFDO1FBQVE7S0FBUztBQUM3QixFQUFXO0FBR1gsZUFBZSxxQkFBY3JCOztJQUM1QixZQUNDLEFBQVFzQixpQkFBb0MsQ0FDM0M7UUFDRCxLQUFLLENBQUNuQixNQUFNSyxVQUFVLE9BQU9lLElBQUlDO1lBQ2hDLE9BQU8sTUFBTSxJQUFJLENBQUNGLGlCQUFpQixDQUFDRyxRQUFRLENBQUNGLEdBQUdaLElBQUksRUFBRVksR0FBR1YsS0FBSyxFQUFFVSxHQUFHTixNQUFNLEdBQUcsSUFBSVMsS0FBS0gsR0FBR04sTUFBTSxJQUFJLE1BQU1NLEdBQUdKLE1BQU07UUFDbEgsU0FKUUcsb0JBQUFBO0lBS1Q7QUFDRCJ9