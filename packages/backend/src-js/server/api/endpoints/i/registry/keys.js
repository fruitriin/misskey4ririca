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
export const meta = {
    requireCredential: true,
    kind: 'read:account',
    res: {
        type: 'array',
        items: {
            type: 'string'
        }
    }
};
export const paramDef = {
    type: 'object',
    properties: {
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
        'scope'
    ]
};
export default class _class extends Endpoint {
    registryApiService;
    constructor(registryApiService){
        super(meta, paramDef, async (ps, me, accessToken)=>{
            return await this.registryApiService.getAllKeysOfScope(me.id, accessToken != null ? accessToken.id : ps.domain ?? null, ps.scope);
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

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9pL3JlZ2lzdHJ5L2tleXMudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEluamVjdCwgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB7IEVuZHBvaW50IH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL2VuZHBvaW50LWJhc2UuanMnO1xuaW1wb3J0IHsgUmVnaXN0cnlBcGlTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL1JlZ2lzdHJ5QXBpU2VydmljZS5qcyc7XG5cbmV4cG9ydCBjb25zdCBtZXRhID0ge1xuXHRyZXF1aXJlQ3JlZGVudGlhbDogdHJ1ZSxcblx0a2luZDogJ3JlYWQ6YWNjb3VudCcsXG5cblx0cmVzOiB7XG5cdFx0dHlwZTogJ2FycmF5Jyxcblx0XHRpdGVtczoge1xuXHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0fSxcblx0fSxcbn0gYXMgY29uc3Q7XG5cbmV4cG9ydCBjb25zdCBwYXJhbURlZiA9IHtcblx0dHlwZTogJ29iamVjdCcsXG5cdHByb3BlcnRpZXM6IHtcblx0XHRzY29wZTogeyB0eXBlOiAnYXJyYXknLCBkZWZhdWx0OiBbXSwgaXRlbXM6IHtcblx0XHRcdHR5cGU6ICdzdHJpbmcnLCBwYXR0ZXJuOiAvXlthLXpBLVowLTlfXSskLy50b1N0cmluZygpLnNsaWNlKDEsIC0xKSxcblx0XHR9IH0sXG5cdFx0ZG9tYWluOiB7IHR5cGU6ICdzdHJpbmcnLCBudWxsYWJsZTogdHJ1ZSB9LFxuXHR9LFxuXHRyZXF1aXJlZDogWydzY29wZSddLFxufSBhcyBjb25zdDtcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGRlZmF1bHQgY2xhc3MgZXh0ZW5kcyBFbmRwb2ludDx0eXBlb2YgbWV0YSwgdHlwZW9mIHBhcmFtRGVmPiB7IC8vIGVzbGludC1kaXNhYmxlLWxpbmUgaW1wb3J0L25vLWRlZmF1bHQtZXhwb3J0XG5cdGNvbnN0cnVjdG9yKFxuXHRcdHByaXZhdGUgcmVnaXN0cnlBcGlTZXJ2aWNlOiBSZWdpc3RyeUFwaVNlcnZpY2UsXG5cdCkge1xuXHRcdHN1cGVyKG1ldGEsIHBhcmFtRGVmLCBhc3luYyAocHMsIG1lLCBhY2Nlc3NUb2tlbikgPT4ge1xuXHRcdFx0cmV0dXJuIGF3YWl0IHRoaXMucmVnaXN0cnlBcGlTZXJ2aWNlLmdldEFsbEtleXNPZlNjb3BlKG1lLmlkLCBhY2Nlc3NUb2tlbiAhPSBudWxsID8gYWNjZXNzVG9rZW4uaWQgOiAocHMuZG9tYWluID8/IG51bGwpLCBwcy5zY29wZSk7XG5cdFx0fSk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJJbmplY3RhYmxlIiwiRW5kcG9pbnQiLCJSZWdpc3RyeUFwaVNlcnZpY2UiLCJtZXRhIiwicmVxdWlyZUNyZWRlbnRpYWwiLCJraW5kIiwicmVzIiwidHlwZSIsIml0ZW1zIiwicGFyYW1EZWYiLCJwcm9wZXJ0aWVzIiwic2NvcGUiLCJkZWZhdWx0IiwicGF0dGVybiIsInRvU3RyaW5nIiwic2xpY2UiLCJkb21haW4iLCJudWxsYWJsZSIsInJlcXVpcmVkIiwicmVnaXN0cnlBcGlTZXJ2aWNlIiwicHMiLCJtZSIsImFjY2Vzc1Rva2VuIiwiZ2V0QWxsS2V5c09mU2NvcGUiLCJpZCJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBaUJBLFVBQVUsUUFBUSxpQkFBaUI7QUFDcEQsU0FBU0MsUUFBUSxRQUFRLDRCQUFnQztBQUN6RCxTQUFTQyxrQkFBa0IsUUFBUSw0Q0FBK0I7QUFFbEUsT0FBTyxNQUFNQyxPQUFPO0lBQ25CQyxtQkFBbUI7SUFDbkJDLE1BQU07SUFFTkMsS0FBSztRQUNKQyxNQUFNO1FBQ05DLE9BQU87WUFDTkQsTUFBTTtRQUNQO0lBQ0Q7QUFDRCxFQUFXO0FBRVgsT0FBTyxNQUFNRSxXQUFXO0lBQ3ZCRixNQUFNO0lBQ05HLFlBQVk7UUFDWEMsT0FBTztZQUFFSixNQUFNO1lBQVNLLFNBQVMsRUFBRTtZQUFFSixPQUFPO2dCQUMzQ0QsTUFBTTtnQkFBVU0sU0FBUyxrQkFBa0JDLFFBQVEsR0FBR0MsS0FBSyxDQUFDLEdBQUcsQ0FBQztZQUNqRTtRQUFFO1FBQ0ZDLFFBQVE7WUFBRVQsTUFBTTtZQUFVVSxVQUFVO1FBQUs7SUFDMUM7SUFDQUMsVUFBVTtRQUFDO0tBQVE7QUFDcEIsRUFBVztBQUdYLGVBQWUscUJBQWNqQjs7SUFDNUIsWUFDQyxBQUFRa0Isa0JBQXNDLENBQzdDO1FBQ0QsS0FBSyxDQUFDaEIsTUFBTU0sVUFBVSxPQUFPVyxJQUFJQyxJQUFJQztZQUNwQyxPQUFPLE1BQU0sSUFBSSxDQUFDSCxrQkFBa0IsQ0FBQ0ksaUJBQWlCLENBQUNGLEdBQUdHLEVBQUUsRUFBRUYsZUFBZSxPQUFPQSxZQUFZRSxFQUFFLEdBQUlKLEdBQUdKLE1BQU0sSUFBSSxNQUFPSSxHQUFHVCxLQUFLO1FBQ25JLFNBSlFRLHFCQUFBQTtJQUtUO0FBQ0QifQ==