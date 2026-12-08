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
import { getJsonSchema } from "../../../../core/chart/core.js";
import { Endpoint } from "../../endpoint-base.js";
import FederationChart from "../../../../core/chart/charts/federation.js";
import { schema } from "../../../../core/chart/charts/entities/federation.js";
export const meta = {
    tags: [
        'charts'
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
        }
    },
    required: [
        'span'
    ]
};
export default class _class extends Endpoint {
    federationChart;
    constructor(federationChart){
        super(meta, paramDef, async (ps, me)=>{
            return await this.federationChart.getChart(ps.span, ps.limit, ps.offset ? new Date(ps.offset) : null);
        }), this.federationChart = federationChart;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof FederationChart === "undefined" ? Object : FederationChart
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9jaGFydHMvZmVkZXJhdGlvbi50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB7IGdldEpzb25TY2hlbWEgfSBmcm9tICdAL2NvcmUvY2hhcnQvY29yZS5qcyc7XG5pbXBvcnQgeyBFbmRwb2ludCB9IGZyb20gJ0Avc2VydmVyL2FwaS9lbmRwb2ludC1iYXNlLmpzJztcbmltcG9ydCBGZWRlcmF0aW9uQ2hhcnQgZnJvbSAnQC9jb3JlL2NoYXJ0L2NoYXJ0cy9mZWRlcmF0aW9uLmpzJztcbmltcG9ydCB7IHNjaGVtYSB9IGZyb20gJ0AvY29yZS9jaGFydC9jaGFydHMvZW50aXRpZXMvZmVkZXJhdGlvbi5qcyc7XG5cbmV4cG9ydCBjb25zdCBtZXRhID0ge1xuXHR0YWdzOiBbJ2NoYXJ0cyddLFxuXG5cdHJlczogZ2V0SnNvblNjaGVtYShzY2hlbWEpLFxuXG5cdGFsbG93R2V0OiB0cnVlLFxuXHRjYWNoZVNlYzogNjAgKiA2MCxcbn0gYXMgY29uc3Q7XG5cbmV4cG9ydCBjb25zdCBwYXJhbURlZiA9IHtcblx0dHlwZTogJ29iamVjdCcsXG5cdHByb3BlcnRpZXM6IHtcblx0XHRzcGFuOiB7IHR5cGU6ICdzdHJpbmcnLCBlbnVtOiBbJ2RheScsICdob3VyJ10gfSxcblx0XHRsaW1pdDogeyB0eXBlOiAnaW50ZWdlcicsIG1pbmltdW06IDEsIG1heGltdW06IDUwMCwgZGVmYXVsdDogMzAgfSxcblx0XHRvZmZzZXQ6IHsgdHlwZTogJ2ludGVnZXInLCBudWxsYWJsZTogdHJ1ZSwgZGVmYXVsdDogbnVsbCB9LFxuXHR9LFxuXHRyZXF1aXJlZDogWydzcGFuJ10sXG59IGFzIGNvbnN0O1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgZGVmYXVsdCBjbGFzcyBleHRlbmRzIEVuZHBvaW50PHR5cGVvZiBtZXRhLCB0eXBlb2YgcGFyYW1EZWY+IHsgLy8gZXNsaW50LWRpc2FibGUtbGluZSBpbXBvcnQvbm8tZGVmYXVsdC1leHBvcnRcblx0Y29uc3RydWN0b3IoXG5cdFx0cHJpdmF0ZSBmZWRlcmF0aW9uQ2hhcnQ6IEZlZGVyYXRpb25DaGFydCxcblx0KSB7XG5cdFx0c3VwZXIobWV0YSwgcGFyYW1EZWYsIGFzeW5jIChwcywgbWUpID0+IHtcblx0XHRcdHJldHVybiBhd2FpdCB0aGlzLmZlZGVyYXRpb25DaGFydC5nZXRDaGFydChwcy5zcGFuLCBwcy5saW1pdCwgcHMub2Zmc2V0ID8gbmV3IERhdGUocHMub2Zmc2V0KSA6IG51bGwpO1xuXHRcdH0pO1xuXHR9XG59XG4iXSwibmFtZXMiOlsiSW5qZWN0YWJsZSIsImdldEpzb25TY2hlbWEiLCJFbmRwb2ludCIsIkZlZGVyYXRpb25DaGFydCIsInNjaGVtYSIsIm1ldGEiLCJ0YWdzIiwicmVzIiwiYWxsb3dHZXQiLCJjYWNoZVNlYyIsInBhcmFtRGVmIiwidHlwZSIsInByb3BlcnRpZXMiLCJzcGFuIiwiZW51bSIsImxpbWl0IiwibWluaW11bSIsIm1heGltdW0iLCJkZWZhdWx0Iiwib2Zmc2V0IiwibnVsbGFibGUiLCJyZXF1aXJlZCIsImZlZGVyYXRpb25DaGFydCIsInBzIiwibWUiLCJnZXRDaGFydCIsIkRhdGUiXSwibWFwcGluZ3MiOiI7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLFVBQVUsUUFBUSxpQkFBaUI7QUFDNUMsU0FBU0MsYUFBYSxRQUFRLGlDQUF1QjtBQUNyRCxTQUFTQyxRQUFRLFFBQVEseUJBQWdDO0FBQ3pELE9BQU9DLHFCQUFxQiw4Q0FBb0M7QUFDaEUsU0FBU0MsTUFBTSxRQUFRLHVEQUE2QztBQUVwRSxPQUFPLE1BQU1DLE9BQU87SUFDbkJDLE1BQU07UUFBQztLQUFTO0lBRWhCQyxLQUFLTixjQUFjRztJQUVuQkksVUFBVTtJQUNWQyxVQUFVLEtBQUs7QUFDaEIsRUFBVztBQUVYLE9BQU8sTUFBTUMsV0FBVztJQUN2QkMsTUFBTTtJQUNOQyxZQUFZO1FBQ1hDLE1BQU07WUFBRUYsTUFBTTtZQUFVRyxNQUFNO2dCQUFDO2dCQUFPO2FBQU87UUFBQztRQUM5Q0MsT0FBTztZQUFFSixNQUFNO1lBQVdLLFNBQVM7WUFBR0MsU0FBUztZQUFLQyxTQUFTO1FBQUc7UUFDaEVDLFFBQVE7WUFBRVIsTUFBTTtZQUFXUyxVQUFVO1lBQU1GLFNBQVM7UUFBSztJQUMxRDtJQUNBRyxVQUFVO1FBQUM7S0FBTztBQUNuQixFQUFXO0FBR1gsZUFBZSxxQkFBY25COztJQUM1QixZQUNDLEFBQVFvQixlQUFnQyxDQUN2QztRQUNELEtBQUssQ0FBQ2pCLE1BQU1LLFVBQVUsT0FBT2EsSUFBSUM7WUFDaEMsT0FBTyxNQUFNLElBQUksQ0FBQ0YsZUFBZSxDQUFDRyxRQUFRLENBQUNGLEdBQUdWLElBQUksRUFBRVUsR0FBR1IsS0FBSyxFQUFFUSxHQUFHSixNQUFNLEdBQUcsSUFBSU8sS0FBS0gsR0FBR0osTUFBTSxJQUFJO1FBQ2pHLFNBSlFHLGtCQUFBQTtJQUtUO0FBQ0QifQ==