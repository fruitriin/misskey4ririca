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
        type: 'object',
        additionalProperties: {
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
            const items = await this.registryApiService.getAllItemsOfScope(me.id, accessToken != null ? accessToken.id : ps.domain ?? null, ps.scope);
            const res = {};
            for (const item of items){
                const type = typeof item.value;
                res[item.key] = item.value === null ? 'null' : Array.isArray(item.value) ? 'array' : type === 'number' ? 'number' : type === 'string' ? 'string' : type === 'boolean' ? 'boolean' : type === 'object' ? 'object' : null;
            }
            return res;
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

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9pL3JlZ2lzdHJ5L2tleXMtd2l0aC10eXBlLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBJbmplY3QsIEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgeyBFbmRwb2ludCB9IGZyb20gJ0Avc2VydmVyL2FwaS9lbmRwb2ludC1iYXNlLmpzJztcbmltcG9ydCB7IFJlZ2lzdHJ5QXBpU2VydmljZSB9IGZyb20gJ0AvY29yZS9SZWdpc3RyeUFwaVNlcnZpY2UuanMnO1xuXG5leHBvcnQgY29uc3QgbWV0YSA9IHtcblx0cmVxdWlyZUNyZWRlbnRpYWw6IHRydWUsXG5cdGtpbmQ6ICdyZWFkOmFjY291bnQnLFxuXG5cdHJlczoge1xuXHRcdHR5cGU6ICdvYmplY3QnLFxuXHRcdGFkZGl0aW9uYWxQcm9wZXJ0aWVzOiB7XG5cdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHR9LFxuXHR9LFxufSBhcyBjb25zdDtcblxuZXhwb3J0IGNvbnN0IHBhcmFtRGVmID0ge1xuXHR0eXBlOiAnb2JqZWN0Jyxcblx0cHJvcGVydGllczoge1xuXHRcdHNjb3BlOiB7IHR5cGU6ICdhcnJheScsIGRlZmF1bHQ6IFtdLCBpdGVtczoge1xuXHRcdFx0dHlwZTogJ3N0cmluZycsIHBhdHRlcm46IC9eW2EtekEtWjAtOV9dKyQvLnRvU3RyaW5nKCkuc2xpY2UoMSwgLTEpLFxuXHRcdH0gfSxcblx0XHRkb21haW46IHsgdHlwZTogJ3N0cmluZycsIG51bGxhYmxlOiB0cnVlIH0sXG5cdH0sXG5cdHJlcXVpcmVkOiBbJ3Njb3BlJ10sXG59IGFzIGNvbnN0O1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgZGVmYXVsdCBjbGFzcyBleHRlbmRzIEVuZHBvaW50PHR5cGVvZiBtZXRhLCB0eXBlb2YgcGFyYW1EZWY+IHsgLy8gZXNsaW50LWRpc2FibGUtbGluZSBpbXBvcnQvbm8tZGVmYXVsdC1leHBvcnRcblx0Y29uc3RydWN0b3IoXG5cdFx0cHJpdmF0ZSByZWdpc3RyeUFwaVNlcnZpY2U6IFJlZ2lzdHJ5QXBpU2VydmljZSxcblx0KSB7XG5cdFx0c3VwZXIobWV0YSwgcGFyYW1EZWYsIGFzeW5jIChwcywgbWUsIGFjY2Vzc1Rva2VuKSA9PiB7XG5cdFx0XHRjb25zdCBpdGVtcyA9IGF3YWl0IHRoaXMucmVnaXN0cnlBcGlTZXJ2aWNlLmdldEFsbEl0ZW1zT2ZTY29wZShtZS5pZCwgYWNjZXNzVG9rZW4gIT0gbnVsbCA/IGFjY2Vzc1Rva2VuLmlkIDogKHBzLmRvbWFpbiA/PyBudWxsKSwgcHMuc2NvcGUpO1xuXG5cdFx0XHRjb25zdCByZXMgPSB7fSBhcyBSZWNvcmQ8c3RyaW5nLCBzdHJpbmc+O1xuXG5cdFx0XHRmb3IgKGNvbnN0IGl0ZW0gb2YgaXRlbXMpIHtcblx0XHRcdFx0Y29uc3QgdHlwZSA9IHR5cGVvZiBpdGVtLnZhbHVlO1xuXHRcdFx0XHRyZXNbaXRlbS5rZXldID1cblx0XHRcdFx0XHRpdGVtLnZhbHVlID09PSBudWxsID8gJ251bGwnIDpcblx0XHRcdFx0XHRBcnJheS5pc0FycmF5KGl0ZW0udmFsdWUpID8gJ2FycmF5JyA6XG5cdFx0XHRcdFx0dHlwZSA9PT0gJ251bWJlcicgPyAnbnVtYmVyJyA6XG5cdFx0XHRcdFx0dHlwZSA9PT0gJ3N0cmluZycgPyAnc3RyaW5nJyA6XG5cdFx0XHRcdFx0dHlwZSA9PT0gJ2Jvb2xlYW4nID8gJ2Jvb2xlYW4nIDpcblx0XHRcdFx0XHR0eXBlID09PSAnb2JqZWN0JyA/ICdvYmplY3QnIDpcblx0XHRcdFx0XHRudWxsIGFzIG5ldmVyO1xuXHRcdFx0fVxuXG5cdFx0XHRyZXR1cm4gcmVzO1xuXHRcdH0pO1xuXHR9XG59XG4iXSwibmFtZXMiOlsiSW5qZWN0YWJsZSIsIkVuZHBvaW50IiwiUmVnaXN0cnlBcGlTZXJ2aWNlIiwibWV0YSIsInJlcXVpcmVDcmVkZW50aWFsIiwia2luZCIsInJlcyIsInR5cGUiLCJhZGRpdGlvbmFsUHJvcGVydGllcyIsInBhcmFtRGVmIiwicHJvcGVydGllcyIsInNjb3BlIiwiZGVmYXVsdCIsIml0ZW1zIiwicGF0dGVybiIsInRvU3RyaW5nIiwic2xpY2UiLCJkb21haW4iLCJudWxsYWJsZSIsInJlcXVpcmVkIiwicmVnaXN0cnlBcGlTZXJ2aWNlIiwicHMiLCJtZSIsImFjY2Vzc1Rva2VuIiwiZ2V0QWxsSXRlbXNPZlNjb3BlIiwiaWQiLCJpdGVtIiwidmFsdWUiLCJrZXkiLCJBcnJheSIsImlzQXJyYXkiXSwibWFwcGluZ3MiOiI7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQWlCQSxVQUFVLFFBQVEsaUJBQWlCO0FBQ3BELFNBQVNDLFFBQVEsUUFBUSw0QkFBZ0M7QUFDekQsU0FBU0Msa0JBQWtCLFFBQVEsNENBQStCO0FBRWxFLE9BQU8sTUFBTUMsT0FBTztJQUNuQkMsbUJBQW1CO0lBQ25CQyxNQUFNO0lBRU5DLEtBQUs7UUFDSkMsTUFBTTtRQUNOQyxzQkFBc0I7WUFDckJELE1BQU07UUFDUDtJQUNEO0FBQ0QsRUFBVztBQUVYLE9BQU8sTUFBTUUsV0FBVztJQUN2QkYsTUFBTTtJQUNORyxZQUFZO1FBQ1hDLE9BQU87WUFBRUosTUFBTTtZQUFTSyxTQUFTLEVBQUU7WUFBRUMsT0FBTztnQkFDM0NOLE1BQU07Z0JBQVVPLFNBQVMsa0JBQWtCQyxRQUFRLEdBQUdDLEtBQUssQ0FBQyxHQUFHLENBQUM7WUFDakU7UUFBRTtRQUNGQyxRQUFRO1lBQUVWLE1BQU07WUFBVVcsVUFBVTtRQUFLO0lBQzFDO0lBQ0FDLFVBQVU7UUFBQztLQUFRO0FBQ3BCLEVBQVc7QUFHWCxlQUFlLHFCQUFjbEI7O0lBQzVCLFlBQ0MsQUFBUW1CLGtCQUFzQyxDQUM3QztRQUNELEtBQUssQ0FBQ2pCLE1BQU1NLFVBQVUsT0FBT1ksSUFBSUMsSUFBSUM7WUFDcEMsTUFBTVYsUUFBUSxNQUFNLElBQUksQ0FBQ08sa0JBQWtCLENBQUNJLGtCQUFrQixDQUFDRixHQUFHRyxFQUFFLEVBQUVGLGVBQWUsT0FBT0EsWUFBWUUsRUFBRSxHQUFJSixHQUFHSixNQUFNLElBQUksTUFBT0ksR0FBR1YsS0FBSztZQUUxSSxNQUFNTCxNQUFNLENBQUM7WUFFYixLQUFLLE1BQU1vQixRQUFRYixNQUFPO2dCQUN6QixNQUFNTixPQUFPLE9BQU9tQixLQUFLQyxLQUFLO2dCQUM5QnJCLEdBQUcsQ0FBQ29CLEtBQUtFLEdBQUcsQ0FBQyxHQUNaRixLQUFLQyxLQUFLLEtBQUssT0FBTyxTQUN0QkUsTUFBTUMsT0FBTyxDQUFDSixLQUFLQyxLQUFLLElBQUksVUFDNUJwQixTQUFTLFdBQVcsV0FDcEJBLFNBQVMsV0FBVyxXQUNwQkEsU0FBUyxZQUFZLFlBQ3JCQSxTQUFTLFdBQVcsV0FDcEI7WUFDRjtZQUVBLE9BQU9EO1FBQ1IsU0FwQlFjLHFCQUFBQTtJQXFCVDtBQUNEIn0=