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
    kind: 'write:account'
};
export const paramDef = {
    type: 'object',
    properties: {
        key: {
            type: 'string',
            minLength: 1
        },
        value: {},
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
        'value',
        'scope'
    ]
};
export default class _class extends Endpoint {
    registryApiService;
    constructor(registryApiService){
        super(meta, paramDef, async (ps, me, accessToken)=>{
            await this.registryApiService.set(me.id, accessToken ? accessToken.id : ps.domain ?? null, ps.scope, ps.key, ps.value);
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

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9pL3JlZ2lzdHJ5L3NldC50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0LCBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHsgRW5kcG9pbnQgfSBmcm9tICdAL3NlcnZlci9hcGkvZW5kcG9pbnQtYmFzZS5qcyc7XG5pbXBvcnQgeyBSZWdpc3RyeUFwaVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvUmVnaXN0cnlBcGlTZXJ2aWNlLmpzJztcblxuZXhwb3J0IGNvbnN0IG1ldGEgPSB7XG5cdHJlcXVpcmVDcmVkZW50aWFsOiB0cnVlLFxuXHRraW5kOiAnd3JpdGU6YWNjb3VudCcsXG59IGFzIGNvbnN0O1xuXG5leHBvcnQgY29uc3QgcGFyYW1EZWYgPSB7XG5cdHR5cGU6ICdvYmplY3QnLFxuXHRwcm9wZXJ0aWVzOiB7XG5cdFx0a2V5OiB7IHR5cGU6ICdzdHJpbmcnLCBtaW5MZW5ndGg6IDEgfSxcblx0XHR2YWx1ZToge30sXG5cdFx0c2NvcGU6IHsgdHlwZTogJ2FycmF5JywgZGVmYXVsdDogW10sIGl0ZW1zOiB7XG5cdFx0XHR0eXBlOiAnc3RyaW5nJywgcGF0dGVybjogL15bYS16QS1aMC05X10rJC8udG9TdHJpbmcoKS5zbGljZSgxLCAtMSksXG5cdFx0fSB9LFxuXHRcdGRvbWFpbjogeyB0eXBlOiAnc3RyaW5nJywgbnVsbGFibGU6IHRydWUgfSxcblx0fSxcblx0cmVxdWlyZWQ6IFsna2V5JywgJ3ZhbHVlJywgJ3Njb3BlJ10sXG59IGFzIGNvbnN0O1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgZGVmYXVsdCBjbGFzcyBleHRlbmRzIEVuZHBvaW50PHR5cGVvZiBtZXRhLCB0eXBlb2YgcGFyYW1EZWY+IHsgLy8gZXNsaW50LWRpc2FibGUtbGluZSBpbXBvcnQvbm8tZGVmYXVsdC1leHBvcnRcblx0Y29uc3RydWN0b3IoXG5cdFx0cHJpdmF0ZSByZWdpc3RyeUFwaVNlcnZpY2U6IFJlZ2lzdHJ5QXBpU2VydmljZSxcblx0KSB7XG5cdFx0c3VwZXIobWV0YSwgcGFyYW1EZWYsIGFzeW5jIChwcywgbWUsIGFjY2Vzc1Rva2VuKSA9PiB7XG5cdFx0XHRhd2FpdCB0aGlzLnJlZ2lzdHJ5QXBpU2VydmljZS5zZXQobWUuaWQsIGFjY2Vzc1Rva2VuID8gYWNjZXNzVG9rZW4uaWQgOiAocHMuZG9tYWluID8/IG51bGwpLCBwcy5zY29wZSwgcHMua2V5LCBwcy52YWx1ZSk7XG5cdFx0fSk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJJbmplY3RhYmxlIiwiRW5kcG9pbnQiLCJSZWdpc3RyeUFwaVNlcnZpY2UiLCJtZXRhIiwicmVxdWlyZUNyZWRlbnRpYWwiLCJraW5kIiwicGFyYW1EZWYiLCJ0eXBlIiwicHJvcGVydGllcyIsImtleSIsIm1pbkxlbmd0aCIsInZhbHVlIiwic2NvcGUiLCJkZWZhdWx0IiwiaXRlbXMiLCJwYXR0ZXJuIiwidG9TdHJpbmciLCJzbGljZSIsImRvbWFpbiIsIm51bGxhYmxlIiwicmVxdWlyZWQiLCJyZWdpc3RyeUFwaVNlcnZpY2UiLCJwcyIsIm1lIiwiYWNjZXNzVG9rZW4iLCJzZXQiLCJpZCJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBaUJBLFVBQVUsUUFBUSxpQkFBaUI7QUFDcEQsU0FBU0MsUUFBUSxRQUFRLDRCQUFnQztBQUN6RCxTQUFTQyxrQkFBa0IsUUFBUSw0Q0FBK0I7QUFFbEUsT0FBTyxNQUFNQyxPQUFPO0lBQ25CQyxtQkFBbUI7SUFDbkJDLE1BQU07QUFDUCxFQUFXO0FBRVgsT0FBTyxNQUFNQyxXQUFXO0lBQ3ZCQyxNQUFNO0lBQ05DLFlBQVk7UUFDWEMsS0FBSztZQUFFRixNQUFNO1lBQVVHLFdBQVc7UUFBRTtRQUNwQ0MsT0FBTyxDQUFDO1FBQ1JDLE9BQU87WUFBRUwsTUFBTTtZQUFTTSxTQUFTLEVBQUU7WUFBRUMsT0FBTztnQkFDM0NQLE1BQU07Z0JBQVVRLFNBQVMsa0JBQWtCQyxRQUFRLEdBQUdDLEtBQUssQ0FBQyxHQUFHLENBQUM7WUFDakU7UUFBRTtRQUNGQyxRQUFRO1lBQUVYLE1BQU07WUFBVVksVUFBVTtRQUFLO0lBQzFDO0lBQ0FDLFVBQVU7UUFBQztRQUFPO1FBQVM7S0FBUTtBQUNwQyxFQUFXO0FBR1gsZUFBZSxxQkFBY25COztJQUM1QixZQUNDLEFBQVFvQixrQkFBc0MsQ0FDN0M7UUFDRCxLQUFLLENBQUNsQixNQUFNRyxVQUFVLE9BQU9nQixJQUFJQyxJQUFJQztZQUNwQyxNQUFNLElBQUksQ0FBQ0gsa0JBQWtCLENBQUNJLEdBQUcsQ0FBQ0YsR0FBR0csRUFBRSxFQUFFRixjQUFjQSxZQUFZRSxFQUFFLEdBQUlKLEdBQUdKLE1BQU0sSUFBSSxNQUFPSSxHQUFHVixLQUFLLEVBQUVVLEdBQUdiLEdBQUcsRUFBRWEsR0FBR1gsS0FBSztRQUN4SCxTQUpRVSxxQkFBQUE7SUFLVDtBQUNEIn0=