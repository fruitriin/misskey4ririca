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
import InstanceChart from "../../../../core/chart/charts/instance.js";
import { schema } from "../../../../core/chart/charts/entities/instance.js";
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
        },
        host: {
            type: 'string'
        }
    },
    required: [
        'span',
        'host'
    ]
};
export default class _class extends Endpoint {
    instanceChart;
    constructor(instanceChart){
        super(meta, paramDef, async (ps, me)=>{
            return await this.instanceChart.getChart(ps.span, ps.limit, ps.offset ? new Date(ps.offset) : null, ps.host);
        }), this.instanceChart = instanceChart;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof InstanceChart === "undefined" ? Object : InstanceChart
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9jaGFydHMvaW5zdGFuY2UudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgeyBnZXRKc29uU2NoZW1hIH0gZnJvbSAnQC9jb3JlL2NoYXJ0L2NvcmUuanMnO1xuaW1wb3J0IHsgRW5kcG9pbnQgfSBmcm9tICdAL3NlcnZlci9hcGkvZW5kcG9pbnQtYmFzZS5qcyc7XG5pbXBvcnQgSW5zdGFuY2VDaGFydCBmcm9tICdAL2NvcmUvY2hhcnQvY2hhcnRzL2luc3RhbmNlLmpzJztcbmltcG9ydCB7IHNjaGVtYSB9IGZyb20gJ0AvY29yZS9jaGFydC9jaGFydHMvZW50aXRpZXMvaW5zdGFuY2UuanMnO1xuXG5leHBvcnQgY29uc3QgbWV0YSA9IHtcblx0dGFnczogWydjaGFydHMnXSxcblxuXHRyZXM6IGdldEpzb25TY2hlbWEoc2NoZW1hKSxcblxuXHRhbGxvd0dldDogdHJ1ZSxcblx0Y2FjaGVTZWM6IDYwICogNjAsXG59IGFzIGNvbnN0O1xuXG5leHBvcnQgY29uc3QgcGFyYW1EZWYgPSB7XG5cdHR5cGU6ICdvYmplY3QnLFxuXHRwcm9wZXJ0aWVzOiB7XG5cdFx0c3BhbjogeyB0eXBlOiAnc3RyaW5nJywgZW51bTogWydkYXknLCAnaG91ciddIH0sXG5cdFx0bGltaXQ6IHsgdHlwZTogJ2ludGVnZXInLCBtaW5pbXVtOiAxLCBtYXhpbXVtOiA1MDAsIGRlZmF1bHQ6IDMwIH0sXG5cdFx0b2Zmc2V0OiB7IHR5cGU6ICdpbnRlZ2VyJywgbnVsbGFibGU6IHRydWUsIGRlZmF1bHQ6IG51bGwgfSxcblx0XHRob3N0OiB7IHR5cGU6ICdzdHJpbmcnIH0sXG5cdH0sXG5cdHJlcXVpcmVkOiBbJ3NwYW4nLCAnaG9zdCddLFxufSBhcyBjb25zdDtcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGRlZmF1bHQgY2xhc3MgZXh0ZW5kcyBFbmRwb2ludDx0eXBlb2YgbWV0YSwgdHlwZW9mIHBhcmFtRGVmPiB7IC8vIGVzbGludC1kaXNhYmxlLWxpbmUgaW1wb3J0L25vLWRlZmF1bHQtZXhwb3J0XG5cdGNvbnN0cnVjdG9yKFxuXHRcdHByaXZhdGUgaW5zdGFuY2VDaGFydDogSW5zdGFuY2VDaGFydCxcblx0KSB7XG5cdFx0c3VwZXIobWV0YSwgcGFyYW1EZWYsIGFzeW5jIChwcywgbWUpID0+IHtcblx0XHRcdHJldHVybiBhd2FpdCB0aGlzLmluc3RhbmNlQ2hhcnQuZ2V0Q2hhcnQocHMuc3BhbiwgcHMubGltaXQsIHBzLm9mZnNldCA/IG5ldyBEYXRlKHBzLm9mZnNldCkgOiBudWxsLCBwcy5ob3N0KTtcblx0XHR9KTtcblx0fVxufVxuIl0sIm5hbWVzIjpbIkluamVjdGFibGUiLCJnZXRKc29uU2NoZW1hIiwiRW5kcG9pbnQiLCJJbnN0YW5jZUNoYXJ0Iiwic2NoZW1hIiwibWV0YSIsInRhZ3MiLCJyZXMiLCJhbGxvd0dldCIsImNhY2hlU2VjIiwicGFyYW1EZWYiLCJ0eXBlIiwicHJvcGVydGllcyIsInNwYW4iLCJlbnVtIiwibGltaXQiLCJtaW5pbXVtIiwibWF4aW11bSIsImRlZmF1bHQiLCJvZmZzZXQiLCJudWxsYWJsZSIsImhvc3QiLCJyZXF1aXJlZCIsImluc3RhbmNlQ2hhcnQiLCJwcyIsIm1lIiwiZ2V0Q2hhcnQiLCJEYXRlIl0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxVQUFVLFFBQVEsaUJBQWlCO0FBQzVDLFNBQVNDLGFBQWEsUUFBUSxpQ0FBdUI7QUFDckQsU0FBU0MsUUFBUSxRQUFRLHlCQUFnQztBQUN6RCxPQUFPQyxtQkFBbUIsNENBQWtDO0FBQzVELFNBQVNDLE1BQU0sUUFBUSxxREFBMkM7QUFFbEUsT0FBTyxNQUFNQyxPQUFPO0lBQ25CQyxNQUFNO1FBQUM7S0FBUztJQUVoQkMsS0FBS04sY0FBY0c7SUFFbkJJLFVBQVU7SUFDVkMsVUFBVSxLQUFLO0FBQ2hCLEVBQVc7QUFFWCxPQUFPLE1BQU1DLFdBQVc7SUFDdkJDLE1BQU07SUFDTkMsWUFBWTtRQUNYQyxNQUFNO1lBQUVGLE1BQU07WUFBVUcsTUFBTTtnQkFBQztnQkFBTzthQUFPO1FBQUM7UUFDOUNDLE9BQU87WUFBRUosTUFBTTtZQUFXSyxTQUFTO1lBQUdDLFNBQVM7WUFBS0MsU0FBUztRQUFHO1FBQ2hFQyxRQUFRO1lBQUVSLE1BQU07WUFBV1MsVUFBVTtZQUFNRixTQUFTO1FBQUs7UUFDekRHLE1BQU07WUFBRVYsTUFBTTtRQUFTO0lBQ3hCO0lBQ0FXLFVBQVU7UUFBQztRQUFRO0tBQU87QUFDM0IsRUFBVztBQUdYLGVBQWUscUJBQWNwQjs7SUFDNUIsWUFDQyxBQUFRcUIsYUFBNEIsQ0FDbkM7UUFDRCxLQUFLLENBQUNsQixNQUFNSyxVQUFVLE9BQU9jLElBQUlDO1lBQ2hDLE9BQU8sTUFBTSxJQUFJLENBQUNGLGFBQWEsQ0FBQ0csUUFBUSxDQUFDRixHQUFHWCxJQUFJLEVBQUVXLEdBQUdULEtBQUssRUFBRVMsR0FBR0wsTUFBTSxHQUFHLElBQUlRLEtBQUtILEdBQUdMLE1BQU0sSUFBSSxNQUFNSyxHQUFHSCxJQUFJO1FBQzVHLFNBSlFFLGdCQUFBQTtJQUtUO0FBQ0QifQ==