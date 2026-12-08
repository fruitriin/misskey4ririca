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
 */ import { URL } from "node:url";
import { Injectable } from "@nestjs/common";
import { Endpoint } from "../../../endpoint-base.js";
import { RelayService } from "../../../../../core/RelayService.js";
import { ApiError } from "../../../error.js";
export const meta = {
    tags: [
        'admin'
    ],
    requireCredential: true,
    requireModerator: true,
    kind: 'write:admin:relays',
    errors: {
        invalidUrl: {
            message: 'Invalid URL',
            code: 'INVALID_URL',
            id: 'fb8c92d3-d4e5-44e7-b3d4-800d5cef8b2c'
        }
    },
    res: {
        type: 'object',
        optional: false,
        nullable: false,
        properties: {
            id: {
                type: 'string',
                optional: false,
                nullable: false,
                format: 'id'
            },
            inbox: {
                type: 'string',
                optional: false,
                nullable: false,
                format: 'url'
            },
            status: {
                type: 'string',
                optional: false,
                nullable: false,
                default: 'requesting',
                enum: [
                    'requesting',
                    'accepted',
                    'rejected'
                ]
            }
        }
    }
};
export const paramDef = {
    type: 'object',
    properties: {
        inbox: {
            type: 'string'
        }
    },
    required: [
        'inbox'
    ]
};
export default class _class extends Endpoint {
    relayService;
    constructor(relayService){
        super(meta, paramDef, async (ps, me)=>{
            try {
                if (new URL(ps.inbox).protocol !== 'https:') throw new Error('https only');
            } catch  {
                throw new ApiError(meta.errors.invalidUrl);
            }
            return await this.relayService.addRelay(ps.inbox);
        }), this.relayService = relayService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof RelayService === "undefined" ? Object : RelayService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9hZG1pbi9yZWxheXMvYWRkLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBVUkwgfSBmcm9tICdub2RlOnVybCc7XG5pbXBvcnQgeyBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHsgRW5kcG9pbnQgfSBmcm9tICdAL3NlcnZlci9hcGkvZW5kcG9pbnQtYmFzZS5qcyc7XG5pbXBvcnQgeyBSZWxheVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvUmVsYXlTZXJ2aWNlLmpzJztcbmltcG9ydCB7IEFwaUVycm9yIH0gZnJvbSAnLi4vLi4vLi4vZXJyb3IuanMnO1xuXG5leHBvcnQgY29uc3QgbWV0YSA9IHtcblx0dGFnczogWydhZG1pbiddLFxuXG5cdHJlcXVpcmVDcmVkZW50aWFsOiB0cnVlLFxuXHRyZXF1aXJlTW9kZXJhdG9yOiB0cnVlLFxuXHRraW5kOiAnd3JpdGU6YWRtaW46cmVsYXlzJyxcblxuXHRlcnJvcnM6IHtcblx0XHRpbnZhbGlkVXJsOiB7XG5cdFx0XHRtZXNzYWdlOiAnSW52YWxpZCBVUkwnLFxuXHRcdFx0Y29kZTogJ0lOVkFMSURfVVJMJyxcblx0XHRcdGlkOiAnZmI4YzkyZDMtZDRlNS00NGU3LWIzZDQtODAwZDVjZWY4YjJjJyxcblx0XHR9LFxuXHR9LFxuXG5cdHJlczoge1xuXHRcdHR5cGU6ICdvYmplY3QnLFxuXHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdHByb3BlcnRpZXM6IHtcblx0XHRcdGlkOiB7XG5cdFx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdFx0Zm9ybWF0OiAnaWQnLFxuXHRcdFx0fSxcblx0XHRcdGluYm94OiB7XG5cdFx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdFx0Zm9ybWF0OiAndXJsJyxcblx0XHRcdH0sXG5cdFx0XHRzdGF0dXM6IHtcblx0XHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0XHRkZWZhdWx0OiAncmVxdWVzdGluZycsXG5cdFx0XHRcdGVudW06IFtcblx0XHRcdFx0XHQncmVxdWVzdGluZycsXG5cdFx0XHRcdFx0J2FjY2VwdGVkJyxcblx0XHRcdFx0XHQncmVqZWN0ZWQnLFxuXHRcdFx0XHRdLFxuXHRcdFx0fSxcblx0XHR9LFxuXHR9LFxufSBhcyBjb25zdDtcblxuZXhwb3J0IGNvbnN0IHBhcmFtRGVmID0ge1xuXHR0eXBlOiAnb2JqZWN0Jyxcblx0cHJvcGVydGllczoge1xuXHRcdGluYm94OiB7IHR5cGU6ICdzdHJpbmcnIH0sXG5cdH0sXG5cdHJlcXVpcmVkOiBbJ2luYm94J10sXG59IGFzIGNvbnN0O1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgZGVmYXVsdCBjbGFzcyBleHRlbmRzIEVuZHBvaW50PHR5cGVvZiBtZXRhLCB0eXBlb2YgcGFyYW1EZWY+IHsgLy8gZXNsaW50LWRpc2FibGUtbGluZSBpbXBvcnQvbm8tZGVmYXVsdC1leHBvcnRcblx0Y29uc3RydWN0b3IoXG5cdFx0cHJpdmF0ZSByZWxheVNlcnZpY2U6IFJlbGF5U2VydmljZSxcblx0KSB7XG5cdFx0c3VwZXIobWV0YSwgcGFyYW1EZWYsIGFzeW5jIChwcywgbWUpID0+IHtcblx0XHRcdHRyeSB7XG5cdFx0XHRcdGlmIChuZXcgVVJMKHBzLmluYm94KS5wcm90b2NvbCAhPT0gJ2h0dHBzOicpIHRocm93IG5ldyBFcnJvcignaHR0cHMgb25seScpO1xuXHRcdFx0fSBjYXRjaCB7XG5cdFx0XHRcdHRocm93IG5ldyBBcGlFcnJvcihtZXRhLmVycm9ycy5pbnZhbGlkVXJsKTtcblx0XHRcdH1cblxuXHRcdFx0cmV0dXJuIGF3YWl0IHRoaXMucmVsYXlTZXJ2aWNlLmFkZFJlbGF5KHBzLmluYm94KTtcblx0XHR9KTtcblx0fVxufVxuIl0sIm5hbWVzIjpbIlVSTCIsIkluamVjdGFibGUiLCJFbmRwb2ludCIsIlJlbGF5U2VydmljZSIsIkFwaUVycm9yIiwibWV0YSIsInRhZ3MiLCJyZXF1aXJlQ3JlZGVudGlhbCIsInJlcXVpcmVNb2RlcmF0b3IiLCJraW5kIiwiZXJyb3JzIiwiaW52YWxpZFVybCIsIm1lc3NhZ2UiLCJjb2RlIiwiaWQiLCJyZXMiLCJ0eXBlIiwib3B0aW9uYWwiLCJudWxsYWJsZSIsInByb3BlcnRpZXMiLCJmb3JtYXQiLCJpbmJveCIsInN0YXR1cyIsImRlZmF1bHQiLCJlbnVtIiwicGFyYW1EZWYiLCJyZXF1aXJlZCIsInJlbGF5U2VydmljZSIsInBzIiwibWUiLCJwcm90b2NvbCIsIkVycm9yIiwiYWRkUmVsYXkiXSwibWFwcGluZ3MiOiI7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLEdBQUcsUUFBUSxXQUFXO0FBQy9CLFNBQVNDLFVBQVUsUUFBUSxpQkFBaUI7QUFDNUMsU0FBU0MsUUFBUSxRQUFRLDRCQUFnQztBQUN6RCxTQUFTQyxZQUFZLFFBQVEsc0NBQXlCO0FBQ3RELFNBQVNDLFFBQVEsUUFBUSxvQkFBb0I7QUFFN0MsT0FBTyxNQUFNQyxPQUFPO0lBQ25CQyxNQUFNO1FBQUM7S0FBUTtJQUVmQyxtQkFBbUI7SUFDbkJDLGtCQUFrQjtJQUNsQkMsTUFBTTtJQUVOQyxRQUFRO1FBQ1BDLFlBQVk7WUFDWEMsU0FBUztZQUNUQyxNQUFNO1lBQ05DLElBQUk7UUFDTDtJQUNEO0lBRUFDLEtBQUs7UUFDSkMsTUFBTTtRQUNOQyxVQUFVO1FBQU9DLFVBQVU7UUFDM0JDLFlBQVk7WUFDWEwsSUFBSTtnQkFDSEUsTUFBTTtnQkFDTkMsVUFBVTtnQkFBT0MsVUFBVTtnQkFDM0JFLFFBQVE7WUFDVDtZQUNBQyxPQUFPO2dCQUNOTCxNQUFNO2dCQUNOQyxVQUFVO2dCQUFPQyxVQUFVO2dCQUMzQkUsUUFBUTtZQUNUO1lBQ0FFLFFBQVE7Z0JBQ1BOLE1BQU07Z0JBQ05DLFVBQVU7Z0JBQU9DLFVBQVU7Z0JBQzNCSyxTQUFTO2dCQUNUQyxNQUFNO29CQUNMO29CQUNBO29CQUNBO2lCQUNBO1lBQ0Y7UUFDRDtJQUNEO0FBQ0QsRUFBVztBQUVYLE9BQU8sTUFBTUMsV0FBVztJQUN2QlQsTUFBTTtJQUNORyxZQUFZO1FBQ1hFLE9BQU87WUFBRUwsTUFBTTtRQUFTO0lBQ3pCO0lBQ0FVLFVBQVU7UUFBQztLQUFRO0FBQ3BCLEVBQVc7QUFHWCxlQUFlLHFCQUFjeEI7O0lBQzVCLFlBQ0MsQUFBUXlCLFlBQTBCLENBQ2pDO1FBQ0QsS0FBSyxDQUFDdEIsTUFBTW9CLFVBQVUsT0FBT0csSUFBSUM7WUFDaEMsSUFBSTtnQkFDSCxJQUFJLElBQUk3QixJQUFJNEIsR0FBR1AsS0FBSyxFQUFFUyxRQUFRLEtBQUssVUFBVSxNQUFNLElBQUlDLE1BQU07WUFDOUQsRUFBRSxPQUFNO2dCQUNQLE1BQU0sSUFBSTNCLFNBQVNDLEtBQUtLLE1BQU0sQ0FBQ0MsVUFBVTtZQUMxQztZQUVBLE9BQU8sTUFBTSxJQUFJLENBQUNnQixZQUFZLENBQUNLLFFBQVEsQ0FBQ0osR0FBR1AsS0FBSztRQUNqRCxTQVZRTSxlQUFBQTtJQVdUO0FBQ0QifQ==