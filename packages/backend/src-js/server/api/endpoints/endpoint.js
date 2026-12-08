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
import { Endpoint } from "../endpoint-base.js";
import endpoints from "../endpoints.js";
export const meta = {
    requireCredential: false,
    tags: [
        'meta'
    ],
    res: {
        type: 'object',
        nullable: true,
        properties: {
            params: {
                type: 'array',
                items: {
                    type: 'object',
                    properties: {
                        name: {
                            type: 'string'
                        },
                        type: {
                            type: 'string'
                        }
                    }
                }
            }
        }
    }
};
export const paramDef = {
    type: 'object',
    properties: {
        endpoint: {
            type: 'string'
        }
    },
    required: [
        'endpoint'
    ]
};
export default class _class extends Endpoint {
    constructor(){
        super(meta, paramDef, async (ps)=>{
            const ep = endpoints.find((x)=>x.name === ps.endpoint);
            if (ep == null) return null;
            return {
                params: Object.entries(ep.params.properties ?? {}).map(([k, v])=>({
                        name: k,
                        type: v.type ? v.type.charAt(0).toUpperCase() + v.type.slice(1) : 'string'
                    }))
            };
        });
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9lbmRwb2ludC50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB7IEVuZHBvaW50IH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL2VuZHBvaW50LWJhc2UuanMnO1xuaW1wb3J0IGVuZHBvaW50cyBmcm9tICcuLi9lbmRwb2ludHMuanMnO1xuXG5leHBvcnQgY29uc3QgbWV0YSA9IHtcblx0cmVxdWlyZUNyZWRlbnRpYWw6IGZhbHNlLFxuXG5cdHRhZ3M6IFsnbWV0YSddLFxuXG5cdHJlczoge1xuXHRcdHR5cGU6ICdvYmplY3QnLFxuXHRcdG51bGxhYmxlOiB0cnVlLFxuXHRcdHByb3BlcnRpZXM6IHtcblx0XHRcdHBhcmFtczoge1xuXHRcdFx0XHR0eXBlOiAnYXJyYXknLFxuXHRcdFx0XHRpdGVtczoge1xuXHRcdFx0XHRcdHR5cGU6ICdvYmplY3QnLFxuXHRcdFx0XHRcdHByb3BlcnRpZXM6IHtcblx0XHRcdFx0XHRcdG5hbWU6IHsgdHlwZTogJ3N0cmluZycgfSxcblx0XHRcdFx0XHRcdHR5cGU6IHsgdHlwZTogJ3N0cmluZycgfSxcblx0XHRcdFx0XHR9LFxuXHRcdFx0XHR9LFxuXHRcdFx0fSxcblx0XHR9LFxuXHR9LFxufSBhcyBjb25zdDtcblxuZXhwb3J0IGNvbnN0IHBhcmFtRGVmID0ge1xuXHR0eXBlOiAnb2JqZWN0Jyxcblx0cHJvcGVydGllczoge1xuXHRcdGVuZHBvaW50OiB7IHR5cGU6ICdzdHJpbmcnIH0sXG5cdH0sXG5cdHJlcXVpcmVkOiBbJ2VuZHBvaW50J10sXG59IGFzIGNvbnN0O1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgZGVmYXVsdCBjbGFzcyBleHRlbmRzIEVuZHBvaW50PHR5cGVvZiBtZXRhLCB0eXBlb2YgcGFyYW1EZWY+IHsgLy8gZXNsaW50LWRpc2FibGUtbGluZSBpbXBvcnQvbm8tZGVmYXVsdC1leHBvcnRcblx0Y29uc3RydWN0b3IoXG5cdCkge1xuXHRcdHN1cGVyKG1ldGEsIHBhcmFtRGVmLCBhc3luYyAocHMpID0+IHtcblx0XHRcdGNvbnN0IGVwID0gZW5kcG9pbnRzLmZpbmQoeCA9PiB4Lm5hbWUgPT09IHBzLmVuZHBvaW50KTtcblx0XHRcdGlmIChlcCA9PSBudWxsKSByZXR1cm4gbnVsbDtcblx0XHRcdHJldHVybiB7XG5cdFx0XHRcdHBhcmFtczogT2JqZWN0LmVudHJpZXMoZXAucGFyYW1zLnByb3BlcnRpZXMgPz8ge30pLm1hcCgoW2ssIHZdKSA9PiAoe1xuXHRcdFx0XHRcdG5hbWU6IGssXG5cdFx0XHRcdFx0dHlwZTogdi50eXBlID8gdi50eXBlLmNoYXJBdCgwKS50b1VwcGVyQ2FzZSgpICsgdi50eXBlLnNsaWNlKDEpIDogJ3N0cmluZycsXG5cdFx0XHRcdH0pKSxcblx0XHRcdH07XG5cdFx0fSk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJJbmplY3RhYmxlIiwiRW5kcG9pbnQiLCJlbmRwb2ludHMiLCJtZXRhIiwicmVxdWlyZUNyZWRlbnRpYWwiLCJ0YWdzIiwicmVzIiwidHlwZSIsIm51bGxhYmxlIiwicHJvcGVydGllcyIsInBhcmFtcyIsIml0ZW1zIiwibmFtZSIsInBhcmFtRGVmIiwiZW5kcG9pbnQiLCJyZXF1aXJlZCIsInBzIiwiZXAiLCJmaW5kIiwieCIsIk9iamVjdCIsImVudHJpZXMiLCJtYXAiLCJrIiwidiIsImNoYXJBdCIsInRvVXBwZXJDYXNlIiwic2xpY2UiXSwibWFwcGluZ3MiOiI7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLFVBQVUsUUFBUSxpQkFBaUI7QUFDNUMsU0FBU0MsUUFBUSxRQUFRLHNCQUFnQztBQUN6RCxPQUFPQyxlQUFlLGtCQUFrQjtBQUV4QyxPQUFPLE1BQU1DLE9BQU87SUFDbkJDLG1CQUFtQjtJQUVuQkMsTUFBTTtRQUFDO0tBQU87SUFFZEMsS0FBSztRQUNKQyxNQUFNO1FBQ05DLFVBQVU7UUFDVkMsWUFBWTtZQUNYQyxRQUFRO2dCQUNQSCxNQUFNO2dCQUNOSSxPQUFPO29CQUNOSixNQUFNO29CQUNORSxZQUFZO3dCQUNYRyxNQUFNOzRCQUFFTCxNQUFNO3dCQUFTO3dCQUN2QkEsTUFBTTs0QkFBRUEsTUFBTTt3QkFBUztvQkFDeEI7Z0JBQ0Q7WUFDRDtRQUNEO0lBQ0Q7QUFDRCxFQUFXO0FBRVgsT0FBTyxNQUFNTSxXQUFXO0lBQ3ZCTixNQUFNO0lBQ05FLFlBQVk7UUFDWEssVUFBVTtZQUFFUCxNQUFNO1FBQVM7SUFDNUI7SUFDQVEsVUFBVTtRQUFDO0tBQVc7QUFDdkIsRUFBVztBQUdYLGVBQWUscUJBQWNkO0lBQzVCLGFBQ0U7UUFDRCxLQUFLLENBQUNFLE1BQU1VLFVBQVUsT0FBT0c7WUFDNUIsTUFBTUMsS0FBS2YsVUFBVWdCLElBQUksQ0FBQ0MsQ0FBQUEsSUFBS0EsRUFBRVAsSUFBSSxLQUFLSSxHQUFHRixRQUFRO1lBQ3JELElBQUlHLE1BQU0sTUFBTSxPQUFPO1lBQ3ZCLE9BQU87Z0JBQ05QLFFBQVFVLE9BQU9DLE9BQU8sQ0FBQ0osR0FBR1AsTUFBTSxDQUFDRCxVQUFVLElBQUksQ0FBQyxHQUFHYSxHQUFHLENBQUMsQ0FBQyxDQUFDQyxHQUFHQyxFQUFFLEdBQU0sQ0FBQTt3QkFDbkVaLE1BQU1XO3dCQUNOaEIsTUFBTWlCLEVBQUVqQixJQUFJLEdBQUdpQixFQUFFakIsSUFBSSxDQUFDa0IsTUFBTSxDQUFDLEdBQUdDLFdBQVcsS0FBS0YsRUFBRWpCLElBQUksQ0FBQ29CLEtBQUssQ0FBQyxLQUFLO29CQUNuRSxDQUFBO1lBQ0Q7UUFDRDtJQUNEO0FBQ0QifQ==