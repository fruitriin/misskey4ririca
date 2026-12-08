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
            id: 'ac3ed68a-62f0-422b-a7bc-d5e09e8f6a6a'
        }
    },
    res: {
        type: 'object'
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
            return item.value;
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

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9pL3JlZ2lzdHJ5L2dldC50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0LCBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHsgRW5kcG9pbnQgfSBmcm9tICdAL3NlcnZlci9hcGkvZW5kcG9pbnQtYmFzZS5qcyc7XG5pbXBvcnQgeyBSZWdpc3RyeUFwaVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvUmVnaXN0cnlBcGlTZXJ2aWNlLmpzJztcbmltcG9ydCB7IEFwaUVycm9yIH0gZnJvbSAnLi4vLi4vLi4vZXJyb3IuanMnO1xuXG5leHBvcnQgY29uc3QgbWV0YSA9IHtcblx0cmVxdWlyZUNyZWRlbnRpYWw6IHRydWUsXG5cdGtpbmQ6ICdyZWFkOmFjY291bnQnLFxuXG5cdGVycm9yczoge1xuXHRcdG5vU3VjaEtleToge1xuXHRcdFx0bWVzc2FnZTogJ05vIHN1Y2gga2V5LicsXG5cdFx0XHRjb2RlOiAnTk9fU1VDSF9LRVknLFxuXHRcdFx0aWQ6ICdhYzNlZDY4YS02MmYwLTQyMmItYTdiYy1kNWUwOWU4ZjZhNmEnLFxuXHRcdH0sXG5cdH0sXG5cblx0cmVzOiB7XG5cdFx0dHlwZTogJ29iamVjdCcsXG5cdH1cbn0gYXMgY29uc3Q7XG5cbmV4cG9ydCBjb25zdCBwYXJhbURlZiA9IHtcblx0dHlwZTogJ29iamVjdCcsXG5cdHByb3BlcnRpZXM6IHtcblx0XHRrZXk6IHsgdHlwZTogJ3N0cmluZycgfSxcblx0XHRzY29wZTogeyB0eXBlOiAnYXJyYXknLCBkZWZhdWx0OiBbXSwgaXRlbXM6IHtcblx0XHRcdHR5cGU6ICdzdHJpbmcnLCBwYXR0ZXJuOiAvXlthLXpBLVowLTlfXSskLy50b1N0cmluZygpLnNsaWNlKDEsIC0xKSxcblx0XHR9IH0sXG5cdFx0ZG9tYWluOiB7IHR5cGU6ICdzdHJpbmcnLCBudWxsYWJsZTogdHJ1ZSB9LFxuXHR9LFxuXHRyZXF1aXJlZDogWydrZXknLCAnc2NvcGUnXSxcbn0gYXMgY29uc3Q7XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBkZWZhdWx0IGNsYXNzIGV4dGVuZHMgRW5kcG9pbnQ8dHlwZW9mIG1ldGEsIHR5cGVvZiBwYXJhbURlZj4geyAvLyBlc2xpbnQtZGlzYWJsZS1saW5lIGltcG9ydC9uby1kZWZhdWx0LWV4cG9ydFxuXHRjb25zdHJ1Y3Rvcihcblx0XHRwcml2YXRlIHJlZ2lzdHJ5QXBpU2VydmljZTogUmVnaXN0cnlBcGlTZXJ2aWNlLFxuXHQpIHtcblx0XHRzdXBlcihtZXRhLCBwYXJhbURlZiwgYXN5bmMgKHBzLCBtZSwgYWNjZXNzVG9rZW4pID0+IHtcblx0XHRcdGNvbnN0IGl0ZW0gPSBhd2FpdCB0aGlzLnJlZ2lzdHJ5QXBpU2VydmljZS5nZXRJdGVtKG1lLmlkLCBhY2Nlc3NUb2tlbiAhPSBudWxsID8gYWNjZXNzVG9rZW4uaWQgOiAocHMuZG9tYWluID8/IG51bGwpLCBwcy5zY29wZSwgcHMua2V5KTtcblxuXHRcdFx0aWYgKGl0ZW0gPT0gbnVsbCkge1xuXHRcdFx0XHR0aHJvdyBuZXcgQXBpRXJyb3IobWV0YS5lcnJvcnMubm9TdWNoS2V5KTtcblx0XHRcdH1cblxuXHRcdFx0cmV0dXJuIGl0ZW0udmFsdWU7XG5cdFx0fSk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJJbmplY3RhYmxlIiwiRW5kcG9pbnQiLCJSZWdpc3RyeUFwaVNlcnZpY2UiLCJBcGlFcnJvciIsIm1ldGEiLCJyZXF1aXJlQ3JlZGVudGlhbCIsImtpbmQiLCJlcnJvcnMiLCJub1N1Y2hLZXkiLCJtZXNzYWdlIiwiY29kZSIsImlkIiwicmVzIiwidHlwZSIsInBhcmFtRGVmIiwicHJvcGVydGllcyIsImtleSIsInNjb3BlIiwiZGVmYXVsdCIsIml0ZW1zIiwicGF0dGVybiIsInRvU3RyaW5nIiwic2xpY2UiLCJkb21haW4iLCJudWxsYWJsZSIsInJlcXVpcmVkIiwicmVnaXN0cnlBcGlTZXJ2aWNlIiwicHMiLCJtZSIsImFjY2Vzc1Rva2VuIiwiaXRlbSIsImdldEl0ZW0iLCJ2YWx1ZSJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBaUJBLFVBQVUsUUFBUSxpQkFBaUI7QUFDcEQsU0FBU0MsUUFBUSxRQUFRLDRCQUFnQztBQUN6RCxTQUFTQyxrQkFBa0IsUUFBUSw0Q0FBK0I7QUFDbEUsU0FBU0MsUUFBUSxRQUFRLG9CQUFvQjtBQUU3QyxPQUFPLE1BQU1DLE9BQU87SUFDbkJDLG1CQUFtQjtJQUNuQkMsTUFBTTtJQUVOQyxRQUFRO1FBQ1BDLFdBQVc7WUFDVkMsU0FBUztZQUNUQyxNQUFNO1lBQ05DLElBQUk7UUFDTDtJQUNEO0lBRUFDLEtBQUs7UUFDSkMsTUFBTTtJQUNQO0FBQ0QsRUFBVztBQUVYLE9BQU8sTUFBTUMsV0FBVztJQUN2QkQsTUFBTTtJQUNORSxZQUFZO1FBQ1hDLEtBQUs7WUFBRUgsTUFBTTtRQUFTO1FBQ3RCSSxPQUFPO1lBQUVKLE1BQU07WUFBU0ssU0FBUyxFQUFFO1lBQUVDLE9BQU87Z0JBQzNDTixNQUFNO2dCQUFVTyxTQUFTLGtCQUFrQkMsUUFBUSxHQUFHQyxLQUFLLENBQUMsR0FBRyxDQUFDO1lBQ2pFO1FBQUU7UUFDRkMsUUFBUTtZQUFFVixNQUFNO1lBQVVXLFVBQVU7UUFBSztJQUMxQztJQUNBQyxVQUFVO1FBQUM7UUFBTztLQUFRO0FBQzNCLEVBQVc7QUFHWCxlQUFlLHFCQUFjeEI7O0lBQzVCLFlBQ0MsQUFBUXlCLGtCQUFzQyxDQUM3QztRQUNELEtBQUssQ0FBQ3RCLE1BQU1VLFVBQVUsT0FBT2EsSUFBSUMsSUFBSUM7WUFDcEMsTUFBTUMsT0FBTyxNQUFNLElBQUksQ0FBQ0osa0JBQWtCLENBQUNLLE9BQU8sQ0FBQ0gsR0FBR2pCLEVBQUUsRUFBRWtCLGVBQWUsT0FBT0EsWUFBWWxCLEVBQUUsR0FBSWdCLEdBQUdKLE1BQU0sSUFBSSxNQUFPSSxHQUFHVixLQUFLLEVBQUVVLEdBQUdYLEdBQUc7WUFFdEksSUFBSWMsUUFBUSxNQUFNO2dCQUNqQixNQUFNLElBQUkzQixTQUFTQyxLQUFLRyxNQUFNLENBQUNDLFNBQVM7WUFDekM7WUFFQSxPQUFPc0IsS0FBS0UsS0FBSztRQUNsQixTQVZRTixxQkFBQUE7SUFXVDtBQUNEIn0=