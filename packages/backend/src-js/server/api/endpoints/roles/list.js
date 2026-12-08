function _ts_decorate(decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for(var i = decorators.length - 1; i >= 0; i--)if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
}
function _ts_metadata(k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
}
function _ts_param(paramIndex, decorator) {
    return function(target, key) {
        decorator(target, key, paramIndex);
    };
}
/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */ import { Inject, Injectable } from "@nestjs/common";
import { Endpoint } from "../../endpoint-base.js";
import { DI } from "../../../../di-symbols.js";
import { RoleEntityService } from "../../../../core/entities/RoleEntityService.js";
export const meta = {
    tags: [
        'role'
    ],
    requireCredential: true,
    kind: 'read:account',
    res: {
        type: 'array',
        optional: false,
        nullable: false,
        items: {
            type: 'object',
            optional: false,
            nullable: false,
            ref: 'Role'
        }
    }
};
export const paramDef = {
    type: 'object',
    properties: {},
    required: []
};
export default class _class extends Endpoint {
    rolesRepository;
    roleEntityService;
    constructor(rolesRepository, roleEntityService){
        super(meta, paramDef, async (ps, me)=>{
            const roles = await this.rolesRepository.findBy({
                isPublic: true,
                isExplorable: true
            });
            return await this.roleEntityService.packMany(roles, me);
        }), this.rolesRepository = rolesRepository, this.roleEntityService = roleEntityService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.rolesRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof RolesRepository === "undefined" ? Object : RolesRepository,
        typeof RoleEntityService === "undefined" ? Object : RoleEntityService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9yb2xlcy9saXN0LnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBJbmplY3QsIEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgeyBFbmRwb2ludCB9IGZyb20gJ0Avc2VydmVyL2FwaS9lbmRwb2ludC1iYXNlLmpzJztcbmltcG9ydCB0eXBlIHsgUm9sZXNSZXBvc2l0b3J5IH0gZnJvbSAnQC9tb2RlbHMvXy5qcyc7XG5pbXBvcnQgeyBESSB9IGZyb20gJ0AvZGktc3ltYm9scy5qcyc7XG5pbXBvcnQgeyBSb2xlRW50aXR5U2VydmljZSB9IGZyb20gJ0AvY29yZS9lbnRpdGllcy9Sb2xlRW50aXR5U2VydmljZS5qcyc7XG5cbmV4cG9ydCBjb25zdCBtZXRhID0ge1xuXHR0YWdzOiBbJ3JvbGUnXSxcblxuXHRyZXF1aXJlQ3JlZGVudGlhbDogdHJ1ZSxcblx0a2luZDogJ3JlYWQ6YWNjb3VudCcsXG5cblx0cmVzOiB7XG5cdFx0dHlwZTogJ2FycmF5Jyxcblx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRpdGVtczoge1xuXHRcdFx0dHlwZTogJ29iamVjdCcsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdHJlZjogJ1JvbGUnLFxuXHRcdH0sXG5cdH0sXG59IGFzIGNvbnN0O1xuXG5leHBvcnQgY29uc3QgcGFyYW1EZWYgPSB7XG5cdHR5cGU6ICdvYmplY3QnLFxuXHRwcm9wZXJ0aWVzOiB7XG5cdH0sXG5cdHJlcXVpcmVkOiBbXG5cdF0sXG59IGFzIGNvbnN0O1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgZGVmYXVsdCBjbGFzcyBleHRlbmRzIEVuZHBvaW50PHR5cGVvZiBtZXRhLCB0eXBlb2YgcGFyYW1EZWY+IHsgLy8gZXNsaW50LWRpc2FibGUtbGluZSBpbXBvcnQvbm8tZGVmYXVsdC1leHBvcnRcblx0Y29uc3RydWN0b3IoXG5cdFx0QEluamVjdChESS5yb2xlc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSByb2xlc1JlcG9zaXRvcnk6IFJvbGVzUmVwb3NpdG9yeSxcblxuXHRcdHByaXZhdGUgcm9sZUVudGl0eVNlcnZpY2U6IFJvbGVFbnRpdHlTZXJ2aWNlLFxuXHQpIHtcblx0XHRzdXBlcihtZXRhLCBwYXJhbURlZiwgYXN5bmMgKHBzLCBtZSkgPT4ge1xuXHRcdFx0Y29uc3Qgcm9sZXMgPSBhd2FpdCB0aGlzLnJvbGVzUmVwb3NpdG9yeS5maW5kQnkoe1xuXHRcdFx0XHRpc1B1YmxpYzogdHJ1ZSxcblx0XHRcdFx0aXNFeHBsb3JhYmxlOiB0cnVlLFxuXHRcdFx0fSk7XG5cdFx0XHRyZXR1cm4gYXdhaXQgdGhpcy5yb2xlRW50aXR5U2VydmljZS5wYWNrTWFueShyb2xlcywgbWUpO1xuXHRcdH0pO1xuXHR9XG59XG4iXSwibmFtZXMiOlsiSW5qZWN0IiwiSW5qZWN0YWJsZSIsIkVuZHBvaW50IiwiREkiLCJSb2xlRW50aXR5U2VydmljZSIsIm1ldGEiLCJ0YWdzIiwicmVxdWlyZUNyZWRlbnRpYWwiLCJraW5kIiwicmVzIiwidHlwZSIsIm9wdGlvbmFsIiwibnVsbGFibGUiLCJpdGVtcyIsInJlZiIsInBhcmFtRGVmIiwicHJvcGVydGllcyIsInJlcXVpcmVkIiwicm9sZXNSZXBvc2l0b3J5Iiwicm9sZUVudGl0eVNlcnZpY2UiLCJwcyIsIm1lIiwicm9sZXMiLCJmaW5kQnkiLCJpc1B1YmxpYyIsImlzRXhwbG9yYWJsZSIsInBhY2tNYW55Il0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLE1BQU0sRUFBRUMsVUFBVSxRQUFRLGlCQUFpQjtBQUNwRCxTQUFTQyxRQUFRLFFBQVEseUJBQWdDO0FBRXpELFNBQVNDLEVBQUUsUUFBUSw0QkFBa0I7QUFDckMsU0FBU0MsaUJBQWlCLFFBQVEsaURBQXVDO0FBRXpFLE9BQU8sTUFBTUMsT0FBTztJQUNuQkMsTUFBTTtRQUFDO0tBQU87SUFFZEMsbUJBQW1CO0lBQ25CQyxNQUFNO0lBRU5DLEtBQUs7UUFDSkMsTUFBTTtRQUNOQyxVQUFVO1FBQU9DLFVBQVU7UUFDM0JDLE9BQU87WUFDTkgsTUFBTTtZQUNOQyxVQUFVO1lBQU9DLFVBQVU7WUFDM0JFLEtBQUs7UUFDTjtJQUNEO0FBQ0QsRUFBVztBQUVYLE9BQU8sTUFBTUMsV0FBVztJQUN2QkwsTUFBTTtJQUNOTSxZQUFZLENBQ1o7SUFDQUMsVUFBVSxFQUNUO0FBQ0YsRUFBVztBQUdYLGVBQWUscUJBQWNmOzs7SUFDNUIsWUFDQyxBQUNRZ0IsZUFBZ0MsRUFFeEMsQUFBUUMsaUJBQW9DLENBQzNDO1FBQ0QsS0FBSyxDQUFDZCxNQUFNVSxVQUFVLE9BQU9LLElBQUlDO1lBQ2hDLE1BQU1DLFFBQVEsTUFBTSxJQUFJLENBQUNKLGVBQWUsQ0FBQ0ssTUFBTSxDQUFDO2dCQUMvQ0MsVUFBVTtnQkFDVkMsY0FBYztZQUNmO1lBQ0EsT0FBTyxNQUFNLElBQUksQ0FBQ04saUJBQWlCLENBQUNPLFFBQVEsQ0FBQ0osT0FBT0Q7UUFDckQsU0FWUUgsa0JBQUFBLHNCQUVBQyxvQkFBQUE7SUFTVDtBQUNEOzs7MkJBYmFEIn0=