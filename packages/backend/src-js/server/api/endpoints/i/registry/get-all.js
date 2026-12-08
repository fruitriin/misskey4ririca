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
        type: 'object'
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
                res[item.key] = item.value;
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

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9pL3JlZ2lzdHJ5L2dldC1hbGwudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEluamVjdCwgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB7IEVuZHBvaW50IH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL2VuZHBvaW50LWJhc2UuanMnO1xuaW1wb3J0IHsgUmVnaXN0cnlBcGlTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL1JlZ2lzdHJ5QXBpU2VydmljZS5qcyc7XG5cbmV4cG9ydCBjb25zdCBtZXRhID0ge1xuXHRyZXF1aXJlQ3JlZGVudGlhbDogdHJ1ZSxcblx0a2luZDogJ3JlYWQ6YWNjb3VudCcsXG5cblx0cmVzOiB7XG5cdFx0dHlwZTogJ29iamVjdCcsXG5cdH0sXG59IGFzIGNvbnN0O1xuXG5leHBvcnQgY29uc3QgcGFyYW1EZWYgPSB7XG5cdHR5cGU6ICdvYmplY3QnLFxuXHRwcm9wZXJ0aWVzOiB7XG5cdFx0c2NvcGU6IHsgdHlwZTogJ2FycmF5JywgZGVmYXVsdDogW10sIGl0ZW1zOiB7XG5cdFx0XHR0eXBlOiAnc3RyaW5nJywgcGF0dGVybjogL15bYS16QS1aMC05X10rJC8udG9TdHJpbmcoKS5zbGljZSgxLCAtMSksXG5cdFx0fSB9LFxuXHRcdGRvbWFpbjogeyB0eXBlOiAnc3RyaW5nJywgbnVsbGFibGU6IHRydWUgfSxcblx0fSxcblx0cmVxdWlyZWQ6IFsnc2NvcGUnXSxcbn0gYXMgY29uc3Q7XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBkZWZhdWx0IGNsYXNzIGV4dGVuZHMgRW5kcG9pbnQ8dHlwZW9mIG1ldGEsIHR5cGVvZiBwYXJhbURlZj4geyAvLyBlc2xpbnQtZGlzYWJsZS1saW5lIGltcG9ydC9uby1kZWZhdWx0LWV4cG9ydFxuXHRjb25zdHJ1Y3Rvcihcblx0XHRwcml2YXRlIHJlZ2lzdHJ5QXBpU2VydmljZTogUmVnaXN0cnlBcGlTZXJ2aWNlLFxuXHQpIHtcblx0XHRzdXBlcihtZXRhLCBwYXJhbURlZiwgYXN5bmMgKHBzLCBtZSwgYWNjZXNzVG9rZW4pID0+IHtcblx0XHRcdGNvbnN0IGl0ZW1zID0gYXdhaXQgdGhpcy5yZWdpc3RyeUFwaVNlcnZpY2UuZ2V0QWxsSXRlbXNPZlNjb3BlKG1lLmlkLCBhY2Nlc3NUb2tlbiAhPSBudWxsID8gYWNjZXNzVG9rZW4uaWQgOiAocHMuZG9tYWluID8/IG51bGwpLCBwcy5zY29wZSk7XG5cblx0XHRcdGNvbnN0IHJlcyA9IHt9IGFzIFJlY29yZDxzdHJpbmcsIGFueT47XG5cblx0XHRcdGZvciAoY29uc3QgaXRlbSBvZiBpdGVtcykge1xuXHRcdFx0XHRyZXNbaXRlbS5rZXldID0gaXRlbS52YWx1ZTtcblx0XHRcdH1cblxuXHRcdFx0cmV0dXJuIHJlcztcblx0XHR9KTtcblx0fVxufVxuIl0sIm5hbWVzIjpbIkluamVjdGFibGUiLCJFbmRwb2ludCIsIlJlZ2lzdHJ5QXBpU2VydmljZSIsIm1ldGEiLCJyZXF1aXJlQ3JlZGVudGlhbCIsImtpbmQiLCJyZXMiLCJ0eXBlIiwicGFyYW1EZWYiLCJwcm9wZXJ0aWVzIiwic2NvcGUiLCJkZWZhdWx0IiwiaXRlbXMiLCJwYXR0ZXJuIiwidG9TdHJpbmciLCJzbGljZSIsImRvbWFpbiIsIm51bGxhYmxlIiwicmVxdWlyZWQiLCJyZWdpc3RyeUFwaVNlcnZpY2UiLCJwcyIsIm1lIiwiYWNjZXNzVG9rZW4iLCJnZXRBbGxJdGVtc09mU2NvcGUiLCJpZCIsIml0ZW0iLCJrZXkiLCJ2YWx1ZSJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBaUJBLFVBQVUsUUFBUSxpQkFBaUI7QUFDcEQsU0FBU0MsUUFBUSxRQUFRLDRCQUFnQztBQUN6RCxTQUFTQyxrQkFBa0IsUUFBUSw0Q0FBK0I7QUFFbEUsT0FBTyxNQUFNQyxPQUFPO0lBQ25CQyxtQkFBbUI7SUFDbkJDLE1BQU07SUFFTkMsS0FBSztRQUNKQyxNQUFNO0lBQ1A7QUFDRCxFQUFXO0FBRVgsT0FBTyxNQUFNQyxXQUFXO0lBQ3ZCRCxNQUFNO0lBQ05FLFlBQVk7UUFDWEMsT0FBTztZQUFFSCxNQUFNO1lBQVNJLFNBQVMsRUFBRTtZQUFFQyxPQUFPO2dCQUMzQ0wsTUFBTTtnQkFBVU0sU0FBUyxrQkFBa0JDLFFBQVEsR0FBR0MsS0FBSyxDQUFDLEdBQUcsQ0FBQztZQUNqRTtRQUFFO1FBQ0ZDLFFBQVE7WUFBRVQsTUFBTTtZQUFVVSxVQUFVO1FBQUs7SUFDMUM7SUFDQUMsVUFBVTtRQUFDO0tBQVE7QUFDcEIsRUFBVztBQUdYLGVBQWUscUJBQWNqQjs7SUFDNUIsWUFDQyxBQUFRa0Isa0JBQXNDLENBQzdDO1FBQ0QsS0FBSyxDQUFDaEIsTUFBTUssVUFBVSxPQUFPWSxJQUFJQyxJQUFJQztZQUNwQyxNQUFNVixRQUFRLE1BQU0sSUFBSSxDQUFDTyxrQkFBa0IsQ0FBQ0ksa0JBQWtCLENBQUNGLEdBQUdHLEVBQUUsRUFBRUYsZUFBZSxPQUFPQSxZQUFZRSxFQUFFLEdBQUlKLEdBQUdKLE1BQU0sSUFBSSxNQUFPSSxHQUFHVixLQUFLO1lBRTFJLE1BQU1KLE1BQU0sQ0FBQztZQUViLEtBQUssTUFBTW1CLFFBQVFiLE1BQU87Z0JBQ3pCTixHQUFHLENBQUNtQixLQUFLQyxHQUFHLENBQUMsR0FBR0QsS0FBS0UsS0FBSztZQUMzQjtZQUVBLE9BQU9yQjtRQUNSLFNBWlFhLHFCQUFBQTtJQWFUO0FBQ0QifQ==