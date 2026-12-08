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
import ApRequestChart from "../../../../core/chart/charts/ap-request.js";
import { schema } from "../../../../core/chart/charts/entities/ap-request.js";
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
    apRequestChart;
    constructor(apRequestChart){
        super(meta, paramDef, async (ps, me)=>{
            return await this.apRequestChart.getChart(ps.span, ps.limit, ps.offset ? new Date(ps.offset) : null);
        }), this.apRequestChart = apRequestChart;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof ApRequestChart === "undefined" ? Object : ApRequestChart
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9jaGFydHMvYXAtcmVxdWVzdC50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB7IGdldEpzb25TY2hlbWEgfSBmcm9tICdAL2NvcmUvY2hhcnQvY29yZS5qcyc7XG5pbXBvcnQgeyBFbmRwb2ludCB9IGZyb20gJ0Avc2VydmVyL2FwaS9lbmRwb2ludC1iYXNlLmpzJztcbmltcG9ydCBBcFJlcXVlc3RDaGFydCBmcm9tICdAL2NvcmUvY2hhcnQvY2hhcnRzL2FwLXJlcXVlc3QuanMnO1xuaW1wb3J0IHsgc2NoZW1hIH0gZnJvbSAnQC9jb3JlL2NoYXJ0L2NoYXJ0cy9lbnRpdGllcy9hcC1yZXF1ZXN0LmpzJztcblxuZXhwb3J0IGNvbnN0IG1ldGEgPSB7XG5cdHRhZ3M6IFsnY2hhcnRzJ10sXG5cblx0cmVzOiBnZXRKc29uU2NoZW1hKHNjaGVtYSksXG5cblx0YWxsb3dHZXQ6IHRydWUsXG5cdGNhY2hlU2VjOiA2MCAqIDYwLFxufSBhcyBjb25zdDtcblxuZXhwb3J0IGNvbnN0IHBhcmFtRGVmID0ge1xuXHR0eXBlOiAnb2JqZWN0Jyxcblx0cHJvcGVydGllczoge1xuXHRcdHNwYW46IHsgdHlwZTogJ3N0cmluZycsIGVudW06IFsnZGF5JywgJ2hvdXInXSB9LFxuXHRcdGxpbWl0OiB7IHR5cGU6ICdpbnRlZ2VyJywgbWluaW11bTogMSwgbWF4aW11bTogNTAwLCBkZWZhdWx0OiAzMCB9LFxuXHRcdG9mZnNldDogeyB0eXBlOiAnaW50ZWdlcicsIG51bGxhYmxlOiB0cnVlLCBkZWZhdWx0OiBudWxsIH0sXG5cdH0sXG5cdHJlcXVpcmVkOiBbJ3NwYW4nXSxcbn0gYXMgY29uc3Q7XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBkZWZhdWx0IGNsYXNzIGV4dGVuZHMgRW5kcG9pbnQ8dHlwZW9mIG1ldGEsIHR5cGVvZiBwYXJhbURlZj4geyAvLyBlc2xpbnQtZGlzYWJsZS1saW5lIGltcG9ydC9uby1kZWZhdWx0LWV4cG9ydFxuXHRjb25zdHJ1Y3Rvcihcblx0XHRwcml2YXRlIGFwUmVxdWVzdENoYXJ0OiBBcFJlcXVlc3RDaGFydCxcblx0KSB7XG5cdFx0c3VwZXIobWV0YSwgcGFyYW1EZWYsIGFzeW5jIChwcywgbWUpID0+IHtcblx0XHRcdHJldHVybiBhd2FpdCB0aGlzLmFwUmVxdWVzdENoYXJ0LmdldENoYXJ0KHBzLnNwYW4sIHBzLmxpbWl0LCBwcy5vZmZzZXQgPyBuZXcgRGF0ZShwcy5vZmZzZXQpIDogbnVsbCk7XG5cdFx0fSk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJJbmplY3RhYmxlIiwiZ2V0SnNvblNjaGVtYSIsIkVuZHBvaW50IiwiQXBSZXF1ZXN0Q2hhcnQiLCJzY2hlbWEiLCJtZXRhIiwidGFncyIsInJlcyIsImFsbG93R2V0IiwiY2FjaGVTZWMiLCJwYXJhbURlZiIsInR5cGUiLCJwcm9wZXJ0aWVzIiwic3BhbiIsImVudW0iLCJsaW1pdCIsIm1pbmltdW0iLCJtYXhpbXVtIiwiZGVmYXVsdCIsIm9mZnNldCIsIm51bGxhYmxlIiwicmVxdWlyZWQiLCJhcFJlcXVlc3RDaGFydCIsInBzIiwibWUiLCJnZXRDaGFydCIsIkRhdGUiXSwibWFwcGluZ3MiOiI7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLFVBQVUsUUFBUSxpQkFBaUI7QUFDNUMsU0FBU0MsYUFBYSxRQUFRLGlDQUF1QjtBQUNyRCxTQUFTQyxRQUFRLFFBQVEseUJBQWdDO0FBQ3pELE9BQU9DLG9CQUFvQiw4Q0FBb0M7QUFDL0QsU0FBU0MsTUFBTSxRQUFRLHVEQUE2QztBQUVwRSxPQUFPLE1BQU1DLE9BQU87SUFDbkJDLE1BQU07UUFBQztLQUFTO0lBRWhCQyxLQUFLTixjQUFjRztJQUVuQkksVUFBVTtJQUNWQyxVQUFVLEtBQUs7QUFDaEIsRUFBVztBQUVYLE9BQU8sTUFBTUMsV0FBVztJQUN2QkMsTUFBTTtJQUNOQyxZQUFZO1FBQ1hDLE1BQU07WUFBRUYsTUFBTTtZQUFVRyxNQUFNO2dCQUFDO2dCQUFPO2FBQU87UUFBQztRQUM5Q0MsT0FBTztZQUFFSixNQUFNO1lBQVdLLFNBQVM7WUFBR0MsU0FBUztZQUFLQyxTQUFTO1FBQUc7UUFDaEVDLFFBQVE7WUFBRVIsTUFBTTtZQUFXUyxVQUFVO1lBQU1GLFNBQVM7UUFBSztJQUMxRDtJQUNBRyxVQUFVO1FBQUM7S0FBTztBQUNuQixFQUFXO0FBR1gsZUFBZSxxQkFBY25COztJQUM1QixZQUNDLEFBQVFvQixjQUE4QixDQUNyQztRQUNELEtBQUssQ0FBQ2pCLE1BQU1LLFVBQVUsT0FBT2EsSUFBSUM7WUFDaEMsT0FBTyxNQUFNLElBQUksQ0FBQ0YsY0FBYyxDQUFDRyxRQUFRLENBQUNGLEdBQUdWLElBQUksRUFBRVUsR0FBR1IsS0FBSyxFQUFFUSxHQUFHSixNQUFNLEdBQUcsSUFBSU8sS0FBS0gsR0FBR0osTUFBTSxJQUFJO1FBQ2hHLFNBSlFHLGlCQUFBQTtJQUtUO0FBQ0QifQ==