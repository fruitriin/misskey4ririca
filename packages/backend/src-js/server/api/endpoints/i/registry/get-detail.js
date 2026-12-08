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
import { RegistryApiService } from "../../../../../core/RegistryApiService.js";
import { ApiError } from "../../../error.js";
export const meta = {
    requireCredential: true,
    kind: 'read:account',
    errors: {
        noSuchKey: {
            message: 'No such key.',
            code: 'NO_SUCH_KEY',
            id: '97a1e8e7-c0f7-47d2-957a-92e61256e01a'
        }
    },
    res: {
        type: 'object',
        properties: {
            updatedAt: {
                type: 'string',
                optional: false
            },
            value: {
                optional: false
            }
        }
    }
};
export const paramDef = {
    type: 'object',
    properties: {
        key: {
            type: 'string'
        },
        scope: {
            type: 'array',
            default: [],
            items: {
                type: 'string',
                pattern: /^[a-zA-Z0-9_]+$/.toString().slice(1, -1)
            }
        },
        domain: {
            type: 'string',
            nullable: true
        }
    },
    required: [
        'key',
        'scope'
    ]
};
export default class _class extends Endpoint {
    registryApiService;
    constructor(registryApiService){
        super(meta, paramDef, async (ps, me, accessToken)=>{
            const item = await this.registryApiService.getItem(me.id, accessToken != null ? accessToken.id : ps.domain ?? null, ps.scope, ps.key);
            if (item == null) {
                throw new ApiError(meta.errors.noSuchKey);
            }
            return {
                updatedAt: item.updatedAt.toISOString(),
                value: item.value
            };
        }), this.registryApiService = registryApiService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof RegistryApiService === "undefined" ? Object : RegistryApiService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9pL3JlZ2lzdHJ5L2dldC1kZXRhaWwudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEluamVjdCwgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB7IEVuZHBvaW50IH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL2VuZHBvaW50LWJhc2UuanMnO1xuaW1wb3J0IHsgUmVnaXN0cnlBcGlTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL1JlZ2lzdHJ5QXBpU2VydmljZS5qcyc7XG5pbXBvcnQgeyBBcGlFcnJvciB9IGZyb20gJy4uLy4uLy4uL2Vycm9yLmpzJztcblxuZXhwb3J0IGNvbnN0IG1ldGEgPSB7XG5cdHJlcXVpcmVDcmVkZW50aWFsOiB0cnVlLFxuXHRraW5kOiAncmVhZDphY2NvdW50JyxcblxuXHRlcnJvcnM6IHtcblx0XHRub1N1Y2hLZXk6IHtcblx0XHRcdG1lc3NhZ2U6ICdObyBzdWNoIGtleS4nLFxuXHRcdFx0Y29kZTogJ05PX1NVQ0hfS0VZJyxcblx0XHRcdGlkOiAnOTdhMWU4ZTctYzBmNy00N2QyLTk1N2EtOTJlNjEyNTZlMDFhJyxcblx0XHR9LFxuXHR9LFxuXG5cdHJlczoge1xuXHRcdHR5cGU6ICdvYmplY3QnLFxuXHRcdHByb3BlcnRpZXM6IHtcblx0XHRcdHVwZGF0ZWRBdDoge1xuXHRcdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLFxuXHRcdFx0fSxcblx0XHRcdHZhbHVlOiB7XG5cdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSxcblx0XHRcdH0sXG5cdFx0fSxcblx0fSxcbn0gYXMgY29uc3Q7XG5cbmV4cG9ydCBjb25zdCBwYXJhbURlZiA9IHtcblx0dHlwZTogJ29iamVjdCcsXG5cdHByb3BlcnRpZXM6IHtcblx0XHRrZXk6IHsgdHlwZTogJ3N0cmluZycgfSxcblx0XHRzY29wZTogeyB0eXBlOiAnYXJyYXknLCBkZWZhdWx0OiBbXSwgaXRlbXM6IHtcblx0XHRcdHR5cGU6ICdzdHJpbmcnLCBwYXR0ZXJuOiAvXlthLXpBLVowLTlfXSskLy50b1N0cmluZygpLnNsaWNlKDEsIC0xKSxcblx0XHR9IH0sXG5cdFx0ZG9tYWluOiB7IHR5cGU6ICdzdHJpbmcnLCBudWxsYWJsZTogdHJ1ZSB9LFxuXHR9LFxuXHRyZXF1aXJlZDogWydrZXknLCAnc2NvcGUnXSxcbn0gYXMgY29uc3Q7XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBkZWZhdWx0IGNsYXNzIGV4dGVuZHMgRW5kcG9pbnQ8dHlwZW9mIG1ldGEsIHR5cGVvZiBwYXJhbURlZj4geyAvLyBlc2xpbnQtZGlzYWJsZS1saW5lIGltcG9ydC9uby1kZWZhdWx0LWV4cG9ydFxuXHRjb25zdHJ1Y3Rvcihcblx0XHRwcml2YXRlIHJlZ2lzdHJ5QXBpU2VydmljZTogUmVnaXN0cnlBcGlTZXJ2aWNlLFxuXHQpIHtcblx0XHRzdXBlcihtZXRhLCBwYXJhbURlZiwgYXN5bmMgKHBzLCBtZSwgYWNjZXNzVG9rZW4pID0+IHtcblx0XHRcdGNvbnN0IGl0ZW0gPSBhd2FpdCB0aGlzLnJlZ2lzdHJ5QXBpU2VydmljZS5nZXRJdGVtKG1lLmlkLCBhY2Nlc3NUb2tlbiAhPSBudWxsID8gYWNjZXNzVG9rZW4uaWQgOiAocHMuZG9tYWluID8/IG51bGwpLCBwcy5zY29wZSwgcHMua2V5KTtcblxuXHRcdFx0aWYgKGl0ZW0gPT0gbnVsbCkge1xuXHRcdFx0XHR0aHJvdyBuZXcgQXBpRXJyb3IobWV0YS5lcnJvcnMubm9TdWNoS2V5KTtcblx0XHRcdH1cblxuXHRcdFx0cmV0dXJuIHtcblx0XHRcdFx0dXBkYXRlZEF0OiBpdGVtLnVwZGF0ZWRBdC50b0lTT1N0cmluZygpLFxuXHRcdFx0XHR2YWx1ZTogaXRlbS52YWx1ZSxcblx0XHRcdH07XG5cdFx0fSk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJJbmplY3RhYmxlIiwiRW5kcG9pbnQiLCJSZWdpc3RyeUFwaVNlcnZpY2UiLCJBcGlFcnJvciIsIm1ldGEiLCJyZXF1aXJlQ3JlZGVudGlhbCIsImtpbmQiLCJlcnJvcnMiLCJub1N1Y2hLZXkiLCJtZXNzYWdlIiwiY29kZSIsImlkIiwicmVzIiwidHlwZSIsInByb3BlcnRpZXMiLCJ1cGRhdGVkQXQiLCJvcHRpb25hbCIsInZhbHVlIiwicGFyYW1EZWYiLCJrZXkiLCJzY29wZSIsImRlZmF1bHQiLCJpdGVtcyIsInBhdHRlcm4iLCJ0b1N0cmluZyIsInNsaWNlIiwiZG9tYWluIiwibnVsbGFibGUiLCJyZXF1aXJlZCIsInJlZ2lzdHJ5QXBpU2VydmljZSIsInBzIiwibWUiLCJhY2Nlc3NUb2tlbiIsIml0ZW0iLCJnZXRJdGVtIiwidG9JU09TdHJpbmciXSwibWFwcGluZ3MiOiI7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQWlCQSxVQUFVLFFBQVEsaUJBQWlCO0FBQ3BELFNBQVNDLFFBQVEsUUFBUSw0QkFBZ0M7QUFDekQsU0FBU0Msa0JBQWtCLFFBQVEsNENBQStCO0FBQ2xFLFNBQVNDLFFBQVEsUUFBUSxvQkFBb0I7QUFFN0MsT0FBTyxNQUFNQyxPQUFPO0lBQ25CQyxtQkFBbUI7SUFDbkJDLE1BQU07SUFFTkMsUUFBUTtRQUNQQyxXQUFXO1lBQ1ZDLFNBQVM7WUFDVEMsTUFBTTtZQUNOQyxJQUFJO1FBQ0w7SUFDRDtJQUVBQyxLQUFLO1FBQ0pDLE1BQU07UUFDTkMsWUFBWTtZQUNYQyxXQUFXO2dCQUNWRixNQUFNO2dCQUNORyxVQUFVO1lBQ1g7WUFDQUMsT0FBTztnQkFDTkQsVUFBVTtZQUNYO1FBQ0Q7SUFDRDtBQUNELEVBQVc7QUFFWCxPQUFPLE1BQU1FLFdBQVc7SUFDdkJMLE1BQU07SUFDTkMsWUFBWTtRQUNYSyxLQUFLO1lBQUVOLE1BQU07UUFBUztRQUN0Qk8sT0FBTztZQUFFUCxNQUFNO1lBQVNRLFNBQVMsRUFBRTtZQUFFQyxPQUFPO2dCQUMzQ1QsTUFBTTtnQkFBVVUsU0FBUyxrQkFBa0JDLFFBQVEsR0FBR0MsS0FBSyxDQUFDLEdBQUcsQ0FBQztZQUNqRTtRQUFFO1FBQ0ZDLFFBQVE7WUFBRWIsTUFBTTtZQUFVYyxVQUFVO1FBQUs7SUFDMUM7SUFDQUMsVUFBVTtRQUFDO1FBQU87S0FBUTtBQUMzQixFQUFXO0FBR1gsZUFBZSxxQkFBYzNCOztJQUM1QixZQUNDLEFBQVE0QixrQkFBc0MsQ0FDN0M7UUFDRCxLQUFLLENBQUN6QixNQUFNYyxVQUFVLE9BQU9ZLElBQUlDLElBQUlDO1lBQ3BDLE1BQU1DLE9BQU8sTUFBTSxJQUFJLENBQUNKLGtCQUFrQixDQUFDSyxPQUFPLENBQUNILEdBQUdwQixFQUFFLEVBQUVxQixlQUFlLE9BQU9BLFlBQVlyQixFQUFFLEdBQUltQixHQUFHSixNQUFNLElBQUksTUFBT0ksR0FBR1YsS0FBSyxFQUFFVSxHQUFHWCxHQUFHO1lBRXRJLElBQUljLFFBQVEsTUFBTTtnQkFDakIsTUFBTSxJQUFJOUIsU0FBU0MsS0FBS0csTUFBTSxDQUFDQyxTQUFTO1lBQ3pDO1lBRUEsT0FBTztnQkFDTk8sV0FBV2tCLEtBQUtsQixTQUFTLENBQUNvQixXQUFXO2dCQUNyQ2xCLE9BQU9nQixLQUFLaEIsS0FBSztZQUNsQjtRQUNELFNBYlFZLHFCQUFBQTtJQWNUO0FBQ0QifQ==