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
import DriveChart from "../../../../core/chart/charts/drive.js";
import { schema } from "../../../../core/chart/charts/entities/drive.js";
export const meta = {
    tags: [
        'charts',
        'drive'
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
    driveChart;
    constructor(driveChart){
        super(meta, paramDef, async (ps, me)=>{
            return await this.driveChart.getChart(ps.span, ps.limit, ps.offset ? new Date(ps.offset) : null);
        }), this.driveChart = driveChart;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof DriveChart === "undefined" ? Object : DriveChart
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9jaGFydHMvZHJpdmUudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgeyBnZXRKc29uU2NoZW1hIH0gZnJvbSAnQC9jb3JlL2NoYXJ0L2NvcmUuanMnO1xuaW1wb3J0IHsgRW5kcG9pbnQgfSBmcm9tICdAL3NlcnZlci9hcGkvZW5kcG9pbnQtYmFzZS5qcyc7XG5pbXBvcnQgRHJpdmVDaGFydCBmcm9tICdAL2NvcmUvY2hhcnQvY2hhcnRzL2RyaXZlLmpzJztcbmltcG9ydCB7IHNjaGVtYSB9IGZyb20gJ0AvY29yZS9jaGFydC9jaGFydHMvZW50aXRpZXMvZHJpdmUuanMnO1xuXG5leHBvcnQgY29uc3QgbWV0YSA9IHtcblx0dGFnczogWydjaGFydHMnLCAnZHJpdmUnXSxcblxuXHRyZXM6IGdldEpzb25TY2hlbWEoc2NoZW1hKSxcblxuXHRhbGxvd0dldDogdHJ1ZSxcblx0Y2FjaGVTZWM6IDYwICogNjAsXG59IGFzIGNvbnN0O1xuXG5leHBvcnQgY29uc3QgcGFyYW1EZWYgPSB7XG5cdHR5cGU6ICdvYmplY3QnLFxuXHRwcm9wZXJ0aWVzOiB7XG5cdFx0c3BhbjogeyB0eXBlOiAnc3RyaW5nJywgZW51bTogWydkYXknLCAnaG91ciddIH0sXG5cdFx0bGltaXQ6IHsgdHlwZTogJ2ludGVnZXInLCBtaW5pbXVtOiAxLCBtYXhpbXVtOiA1MDAsIGRlZmF1bHQ6IDMwIH0sXG5cdFx0b2Zmc2V0OiB7IHR5cGU6ICdpbnRlZ2VyJywgbnVsbGFibGU6IHRydWUsIGRlZmF1bHQ6IG51bGwgfSxcblx0fSxcblx0cmVxdWlyZWQ6IFsnc3BhbiddLFxufSBhcyBjb25zdDtcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGRlZmF1bHQgY2xhc3MgZXh0ZW5kcyBFbmRwb2ludDx0eXBlb2YgbWV0YSwgdHlwZW9mIHBhcmFtRGVmPiB7IC8vIGVzbGludC1kaXNhYmxlLWxpbmUgaW1wb3J0L25vLWRlZmF1bHQtZXhwb3J0XG5cdGNvbnN0cnVjdG9yKFxuXHRcdHByaXZhdGUgZHJpdmVDaGFydDogRHJpdmVDaGFydCxcblx0KSB7XG5cdFx0c3VwZXIobWV0YSwgcGFyYW1EZWYsIGFzeW5jIChwcywgbWUpID0+IHtcblx0XHRcdHJldHVybiBhd2FpdCB0aGlzLmRyaXZlQ2hhcnQuZ2V0Q2hhcnQocHMuc3BhbiwgcHMubGltaXQsIHBzLm9mZnNldCA/IG5ldyBEYXRlKHBzLm9mZnNldCkgOiBudWxsKTtcblx0XHR9KTtcblx0fVxufVxuIl0sIm5hbWVzIjpbIkluamVjdGFibGUiLCJnZXRKc29uU2NoZW1hIiwiRW5kcG9pbnQiLCJEcml2ZUNoYXJ0Iiwic2NoZW1hIiwibWV0YSIsInRhZ3MiLCJyZXMiLCJhbGxvd0dldCIsImNhY2hlU2VjIiwicGFyYW1EZWYiLCJ0eXBlIiwicHJvcGVydGllcyIsInNwYW4iLCJlbnVtIiwibGltaXQiLCJtaW5pbXVtIiwibWF4aW11bSIsImRlZmF1bHQiLCJvZmZzZXQiLCJudWxsYWJsZSIsInJlcXVpcmVkIiwiZHJpdmVDaGFydCIsInBzIiwibWUiLCJnZXRDaGFydCIsIkRhdGUiXSwibWFwcGluZ3MiOiI7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLFVBQVUsUUFBUSxpQkFBaUI7QUFDNUMsU0FBU0MsYUFBYSxRQUFRLGlDQUF1QjtBQUNyRCxTQUFTQyxRQUFRLFFBQVEseUJBQWdDO0FBQ3pELE9BQU9DLGdCQUFnQix5Q0FBK0I7QUFDdEQsU0FBU0MsTUFBTSxRQUFRLGtEQUF3QztBQUUvRCxPQUFPLE1BQU1DLE9BQU87SUFDbkJDLE1BQU07UUFBQztRQUFVO0tBQVE7SUFFekJDLEtBQUtOLGNBQWNHO0lBRW5CSSxVQUFVO0lBQ1ZDLFVBQVUsS0FBSztBQUNoQixFQUFXO0FBRVgsT0FBTyxNQUFNQyxXQUFXO0lBQ3ZCQyxNQUFNO0lBQ05DLFlBQVk7UUFDWEMsTUFBTTtZQUFFRixNQUFNO1lBQVVHLE1BQU07Z0JBQUM7Z0JBQU87YUFBTztRQUFDO1FBQzlDQyxPQUFPO1lBQUVKLE1BQU07WUFBV0ssU0FBUztZQUFHQyxTQUFTO1lBQUtDLFNBQVM7UUFBRztRQUNoRUMsUUFBUTtZQUFFUixNQUFNO1lBQVdTLFVBQVU7WUFBTUYsU0FBUztRQUFLO0lBQzFEO0lBQ0FHLFVBQVU7UUFBQztLQUFPO0FBQ25CLEVBQVc7QUFHWCxlQUFlLHFCQUFjbkI7O0lBQzVCLFlBQ0MsQUFBUW9CLFVBQXNCLENBQzdCO1FBQ0QsS0FBSyxDQUFDakIsTUFBTUssVUFBVSxPQUFPYSxJQUFJQztZQUNoQyxPQUFPLE1BQU0sSUFBSSxDQUFDRixVQUFVLENBQUNHLFFBQVEsQ0FBQ0YsR0FBR1YsSUFBSSxFQUFFVSxHQUFHUixLQUFLLEVBQUVRLEdBQUdKLE1BQU0sR0FBRyxJQUFJTyxLQUFLSCxHQUFHSixNQUFNLElBQUk7UUFDNUYsU0FKUUcsYUFBQUE7SUFLVDtBQUNEIn0=