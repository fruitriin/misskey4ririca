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
    kind: 'write:account',
    errors: {
        noSuchKey: {
            message: 'No such key.',
            code: 'NO_SUCH_KEY',
            id: '1fac4e8a-a6cd-4e39-a4a5-3a7e11f1b019'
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
            await this.registryApiService.remove(me.id, accessToken != null ? accessToken.id : ps.domain ?? null, ps.scope, ps.key);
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

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9pL3JlZ2lzdHJ5L3JlbW92ZS50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0LCBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHsgRW5kcG9pbnQgfSBmcm9tICdAL3NlcnZlci9hcGkvZW5kcG9pbnQtYmFzZS5qcyc7XG5pbXBvcnQgdHlwZSB7IFJlZ2lzdHJ5SXRlbXNSZXBvc2l0b3J5IH0gZnJvbSAnQC9tb2RlbHMvXy5qcyc7XG5pbXBvcnQgeyBESSB9IGZyb20gJ0AvZGktc3ltYm9scy5qcyc7XG5pbXBvcnQgeyBSZWdpc3RyeUFwaVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvUmVnaXN0cnlBcGlTZXJ2aWNlLmpzJztcbmltcG9ydCB7IEFwaUVycm9yIH0gZnJvbSAnLi4vLi4vLi4vZXJyb3IuanMnO1xuXG5leHBvcnQgY29uc3QgbWV0YSA9IHtcblx0cmVxdWlyZUNyZWRlbnRpYWw6IHRydWUsXG5cdGtpbmQ6ICd3cml0ZTphY2NvdW50JyxcblxuXHRlcnJvcnM6IHtcblx0XHRub1N1Y2hLZXk6IHtcblx0XHRcdG1lc3NhZ2U6ICdObyBzdWNoIGtleS4nLFxuXHRcdFx0Y29kZTogJ05PX1NVQ0hfS0VZJyxcblx0XHRcdGlkOiAnMWZhYzRlOGEtYTZjZC00ZTM5LWE0YTUtM2E3ZTExZjFiMDE5Jyxcblx0XHR9LFxuXHR9LFxufSBhcyBjb25zdDtcblxuZXhwb3J0IGNvbnN0IHBhcmFtRGVmID0ge1xuXHR0eXBlOiAnb2JqZWN0Jyxcblx0cHJvcGVydGllczoge1xuXHRcdGtleTogeyB0eXBlOiAnc3RyaW5nJyB9LFxuXHRcdHNjb3BlOiB7IHR5cGU6ICdhcnJheScsIGRlZmF1bHQ6IFtdLCBpdGVtczoge1xuXHRcdFx0dHlwZTogJ3N0cmluZycsIHBhdHRlcm46IC9eW2EtekEtWjAtOV9dKyQvLnRvU3RyaW5nKCkuc2xpY2UoMSwgLTEpLFxuXHRcdH0gfSxcblx0XHRkb21haW46IHsgdHlwZTogJ3N0cmluZycsIG51bGxhYmxlOiB0cnVlIH0sXG5cdH0sXG5cdHJlcXVpcmVkOiBbJ2tleScsICdzY29wZSddLFxufSBhcyBjb25zdDtcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGRlZmF1bHQgY2xhc3MgZXh0ZW5kcyBFbmRwb2ludDx0eXBlb2YgbWV0YSwgdHlwZW9mIHBhcmFtRGVmPiB7IC8vIGVzbGludC1kaXNhYmxlLWxpbmUgaW1wb3J0L25vLWRlZmF1bHQtZXhwb3J0XG5cdGNvbnN0cnVjdG9yKFxuXHRcdHByaXZhdGUgcmVnaXN0cnlBcGlTZXJ2aWNlOiBSZWdpc3RyeUFwaVNlcnZpY2UsXG5cdCkge1xuXHRcdHN1cGVyKG1ldGEsIHBhcmFtRGVmLCBhc3luYyAocHMsIG1lLCBhY2Nlc3NUb2tlbikgPT4ge1xuXHRcdFx0YXdhaXQgdGhpcy5yZWdpc3RyeUFwaVNlcnZpY2UucmVtb3ZlKG1lLmlkLCBhY2Nlc3NUb2tlbiAhPSBudWxsID8gYWNjZXNzVG9rZW4uaWQgOiAocHMuZG9tYWluID8/IG51bGwpLCBwcy5zY29wZSwgcHMua2V5KTtcblx0XHR9KTtcblx0fVxufVxuIl0sIm5hbWVzIjpbIkluamVjdGFibGUiLCJFbmRwb2ludCIsIlJlZ2lzdHJ5QXBpU2VydmljZSIsIm1ldGEiLCJyZXF1aXJlQ3JlZGVudGlhbCIsImtpbmQiLCJlcnJvcnMiLCJub1N1Y2hLZXkiLCJtZXNzYWdlIiwiY29kZSIsImlkIiwicGFyYW1EZWYiLCJ0eXBlIiwicHJvcGVydGllcyIsImtleSIsInNjb3BlIiwiZGVmYXVsdCIsIml0ZW1zIiwicGF0dGVybiIsInRvU3RyaW5nIiwic2xpY2UiLCJkb21haW4iLCJudWxsYWJsZSIsInJlcXVpcmVkIiwicmVnaXN0cnlBcGlTZXJ2aWNlIiwicHMiLCJtZSIsImFjY2Vzc1Rva2VuIiwicmVtb3ZlIl0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFpQkEsVUFBVSxRQUFRLGlCQUFpQjtBQUNwRCxTQUFTQyxRQUFRLFFBQVEsNEJBQWdDO0FBR3pELFNBQVNDLGtCQUFrQixRQUFRLDRDQUErQjtBQUdsRSxPQUFPLE1BQU1DLE9BQU87SUFDbkJDLG1CQUFtQjtJQUNuQkMsTUFBTTtJQUVOQyxRQUFRO1FBQ1BDLFdBQVc7WUFDVkMsU0FBUztZQUNUQyxNQUFNO1lBQ05DLElBQUk7UUFDTDtJQUNEO0FBQ0QsRUFBVztBQUVYLE9BQU8sTUFBTUMsV0FBVztJQUN2QkMsTUFBTTtJQUNOQyxZQUFZO1FBQ1hDLEtBQUs7WUFBRUYsTUFBTTtRQUFTO1FBQ3RCRyxPQUFPO1lBQUVILE1BQU07WUFBU0ksU0FBUyxFQUFFO1lBQUVDLE9BQU87Z0JBQzNDTCxNQUFNO2dCQUFVTSxTQUFTLGtCQUFrQkMsUUFBUSxHQUFHQyxLQUFLLENBQUMsR0FBRyxDQUFDO1lBQ2pFO1FBQUU7UUFDRkMsUUFBUTtZQUFFVCxNQUFNO1lBQVVVLFVBQVU7UUFBSztJQUMxQztJQUNBQyxVQUFVO1FBQUM7UUFBTztLQUFRO0FBQzNCLEVBQVc7QUFHWCxlQUFlLHFCQUFjdEI7O0lBQzVCLFlBQ0MsQUFBUXVCLGtCQUFzQyxDQUM3QztRQUNELEtBQUssQ0FBQ3JCLE1BQU1RLFVBQVUsT0FBT2MsSUFBSUMsSUFBSUM7WUFDcEMsTUFBTSxJQUFJLENBQUNILGtCQUFrQixDQUFDSSxNQUFNLENBQUNGLEdBQUdoQixFQUFFLEVBQUVpQixlQUFlLE9BQU9BLFlBQVlqQixFQUFFLEdBQUllLEdBQUdKLE1BQU0sSUFBSSxNQUFPSSxHQUFHVixLQUFLLEVBQUVVLEdBQUdYLEdBQUc7UUFDekgsU0FKUVUscUJBQUFBO0lBS1Q7QUFDRCJ9