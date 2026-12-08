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
import { RoleService } from "../../../../core/RoleService.js";
import { DI } from "../../../../di-symbols.js";
import { ApiError } from "../../error.js";
export const meta = {
    tags: [
        'meta'
    ],
    requireCredential: true,
    requiredRolePolicy: 'canInvite',
    kind: 'write:invite-codes',
    errors: {
        noSuchCode: {
            message: 'No such invite code.',
            code: 'NO_SUCH_INVITE_CODE',
            id: 'cd4f9ae4-7854-4e3e-8df9-c296f051e634'
        },
        cantDelete: {
            message: 'You can\'t delete this invite code.',
            code: 'CAN_NOT_DELETE_INVITE_CODE',
            id: 'ff17af39-000c-4d4e-abdf-848fa30fc1ce'
        },
        accessDenied: {
            message: 'Access denied.',
            code: 'ACCESS_DENIED',
            id: '5eb8d909-2540-4970-90b8-dd6f86088121'
        }
    }
};
export const paramDef = {
    type: 'object',
    properties: {
        inviteId: {
            type: 'string',
            format: 'misskey:id'
        }
    },
    required: [
        'inviteId'
    ]
};
export default class _class extends Endpoint {
    registrationTicketsRepository;
    roleService;
    constructor(registrationTicketsRepository, roleService){
        super(meta, paramDef, async (ps, me)=>{
            const ticket = await this.registrationTicketsRepository.findOneBy({
                id: ps.inviteId
            });
            const isModerator = await this.roleService.isModerator(me);
            if (ticket == null) {
                throw new ApiError(meta.errors.noSuchCode);
            }
            if (ticket.createdById !== me.id && !isModerator) {
                throw new ApiError(meta.errors.accessDenied);
            }
            if (ticket.usedAt && !isModerator) {
                throw new ApiError(meta.errors.cantDelete);
            }
            await this.registrationTicketsRepository.delete(ticket.id);
        }), this.registrationTicketsRepository = registrationTicketsRepository, this.roleService = roleService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.registrationTicketsRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof RegistrationTicketsRepository === "undefined" ? Object : RegistrationTicketsRepository,
        typeof RoleService === "undefined" ? Object : RoleService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9pbnZpdGUvZGVsZXRlLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBJbmplY3QsIEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgeyBFbmRwb2ludCB9IGZyb20gJ0Avc2VydmVyL2FwaS9lbmRwb2ludC1iYXNlLmpzJztcbmltcG9ydCB0eXBlIHsgUmVnaXN0cmF0aW9uVGlja2V0c1JlcG9zaXRvcnkgfSBmcm9tICdAL21vZGVscy9fLmpzJztcbmltcG9ydCB7IFJvbGVTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL1JvbGVTZXJ2aWNlLmpzJztcbmltcG9ydCB7IERJIH0gZnJvbSAnQC9kaS1zeW1ib2xzLmpzJztcbmltcG9ydCB7IEFwaUVycm9yIH0gZnJvbSAnLi4vLi4vZXJyb3IuanMnO1xuXG5leHBvcnQgY29uc3QgbWV0YSA9IHtcblx0dGFnczogWydtZXRhJ10sXG5cblx0cmVxdWlyZUNyZWRlbnRpYWw6IHRydWUsXG5cdHJlcXVpcmVkUm9sZVBvbGljeTogJ2Nhbkludml0ZScsXG5cdGtpbmQ6ICd3cml0ZTppbnZpdGUtY29kZXMnLFxuXG5cdGVycm9yczoge1xuXHRcdG5vU3VjaENvZGU6IHtcblx0XHRcdG1lc3NhZ2U6ICdObyBzdWNoIGludml0ZSBjb2RlLicsXG5cdFx0XHRjb2RlOiAnTk9fU1VDSF9JTlZJVEVfQ09ERScsXG5cdFx0XHRpZDogJ2NkNGY5YWU0LTc4NTQtNGUzZS04ZGY5LWMyOTZmMDUxZTYzNCcsXG5cdFx0fSxcblxuXHRcdGNhbnREZWxldGU6IHtcblx0XHRcdG1lc3NhZ2U6ICdZb3UgY2FuXFwndCBkZWxldGUgdGhpcyBpbnZpdGUgY29kZS4nLFxuXHRcdFx0Y29kZTogJ0NBTl9OT1RfREVMRVRFX0lOVklURV9DT0RFJyxcblx0XHRcdGlkOiAnZmYxN2FmMzktMDAwYy00ZDRlLWFiZGYtODQ4ZmEzMGZjMWNlJyxcblx0XHR9LFxuXG5cdFx0YWNjZXNzRGVuaWVkOiB7XG5cdFx0XHRtZXNzYWdlOiAnQWNjZXNzIGRlbmllZC4nLFxuXHRcdFx0Y29kZTogJ0FDQ0VTU19ERU5JRUQnLFxuXHRcdFx0aWQ6ICc1ZWI4ZDkwOS0yNTQwLTQ5NzAtOTBiOC1kZDZmODYwODgxMjEnLFxuXHRcdH0sXG5cdH0sXG59IGFzIGNvbnN0O1xuXG5leHBvcnQgY29uc3QgcGFyYW1EZWYgPSB7XG5cdHR5cGU6ICdvYmplY3QnLFxuXHRwcm9wZXJ0aWVzOiB7XG5cdFx0aW52aXRlSWQ6IHsgdHlwZTogJ3N0cmluZycsIGZvcm1hdDogJ21pc3NrZXk6aWQnIH0sXG5cdH0sXG5cdHJlcXVpcmVkOiBbJ2ludml0ZUlkJ10sXG59IGFzIGNvbnN0O1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgZGVmYXVsdCBjbGFzcyBleHRlbmRzIEVuZHBvaW50PHR5cGVvZiBtZXRhLCB0eXBlb2YgcGFyYW1EZWY+IHsgLy8gZXNsaW50LWRpc2FibGUtbGluZSBpbXBvcnQvbm8tZGVmYXVsdC1leHBvcnRcblx0Y29uc3RydWN0b3IoXG5cdFx0QEluamVjdChESS5yZWdpc3RyYXRpb25UaWNrZXRzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIHJlZ2lzdHJhdGlvblRpY2tldHNSZXBvc2l0b3J5OiBSZWdpc3RyYXRpb25UaWNrZXRzUmVwb3NpdG9yeSxcblxuXHRcdHByaXZhdGUgcm9sZVNlcnZpY2U6IFJvbGVTZXJ2aWNlLFxuXHQpIHtcblx0XHRzdXBlcihtZXRhLCBwYXJhbURlZiwgYXN5bmMgKHBzLCBtZSkgPT4ge1xuXHRcdFx0Y29uc3QgdGlja2V0ID0gYXdhaXQgdGhpcy5yZWdpc3RyYXRpb25UaWNrZXRzUmVwb3NpdG9yeS5maW5kT25lQnkoeyBpZDogcHMuaW52aXRlSWQgfSk7XG5cdFx0XHRjb25zdCBpc01vZGVyYXRvciA9IGF3YWl0IHRoaXMucm9sZVNlcnZpY2UuaXNNb2RlcmF0b3IobWUpO1xuXG5cdFx0XHRpZiAodGlja2V0ID09IG51bGwpIHtcblx0XHRcdFx0dGhyb3cgbmV3IEFwaUVycm9yKG1ldGEuZXJyb3JzLm5vU3VjaENvZGUpO1xuXHRcdFx0fVxuXG5cdFx0XHRpZiAodGlja2V0LmNyZWF0ZWRCeUlkICE9PSBtZS5pZCAmJiAhaXNNb2RlcmF0b3IpIHtcblx0XHRcdFx0dGhyb3cgbmV3IEFwaUVycm9yKG1ldGEuZXJyb3JzLmFjY2Vzc0RlbmllZCk7XG5cdFx0XHR9XG5cblx0XHRcdGlmICh0aWNrZXQudXNlZEF0ICYmICFpc01vZGVyYXRvcikge1xuXHRcdFx0XHR0aHJvdyBuZXcgQXBpRXJyb3IobWV0YS5lcnJvcnMuY2FudERlbGV0ZSk7XG5cdFx0XHR9XG5cblx0XHRcdGF3YWl0IHRoaXMucmVnaXN0cmF0aW9uVGlja2V0c1JlcG9zaXRvcnkuZGVsZXRlKHRpY2tldC5pZCk7XG5cdFx0fSk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJJbmplY3QiLCJJbmplY3RhYmxlIiwiRW5kcG9pbnQiLCJSb2xlU2VydmljZSIsIkRJIiwiQXBpRXJyb3IiLCJtZXRhIiwidGFncyIsInJlcXVpcmVDcmVkZW50aWFsIiwicmVxdWlyZWRSb2xlUG9saWN5Iiwia2luZCIsImVycm9ycyIsIm5vU3VjaENvZGUiLCJtZXNzYWdlIiwiY29kZSIsImlkIiwiY2FudERlbGV0ZSIsImFjY2Vzc0RlbmllZCIsInBhcmFtRGVmIiwidHlwZSIsInByb3BlcnRpZXMiLCJpbnZpdGVJZCIsImZvcm1hdCIsInJlcXVpcmVkIiwicmVnaXN0cmF0aW9uVGlja2V0c1JlcG9zaXRvcnkiLCJyb2xlU2VydmljZSIsInBzIiwibWUiLCJ0aWNrZXQiLCJmaW5kT25lQnkiLCJpc01vZGVyYXRvciIsImNyZWF0ZWRCeUlkIiwidXNlZEF0IiwiZGVsZXRlIl0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLE1BQU0sRUFBRUMsVUFBVSxRQUFRLGlCQUFpQjtBQUNwRCxTQUFTQyxRQUFRLFFBQVEseUJBQWdDO0FBRXpELFNBQVNDLFdBQVcsUUFBUSxrQ0FBd0I7QUFDcEQsU0FBU0MsRUFBRSxRQUFRLDRCQUFrQjtBQUNyQyxTQUFTQyxRQUFRLFFBQVEsaUJBQWlCO0FBRTFDLE9BQU8sTUFBTUMsT0FBTztJQUNuQkMsTUFBTTtRQUFDO0tBQU87SUFFZEMsbUJBQW1CO0lBQ25CQyxvQkFBb0I7SUFDcEJDLE1BQU07SUFFTkMsUUFBUTtRQUNQQyxZQUFZO1lBQ1hDLFNBQVM7WUFDVEMsTUFBTTtZQUNOQyxJQUFJO1FBQ0w7UUFFQUMsWUFBWTtZQUNYSCxTQUFTO1lBQ1RDLE1BQU07WUFDTkMsSUFBSTtRQUNMO1FBRUFFLGNBQWM7WUFDYkosU0FBUztZQUNUQyxNQUFNO1lBQ05DLElBQUk7UUFDTDtJQUNEO0FBQ0QsRUFBVztBQUVYLE9BQU8sTUFBTUcsV0FBVztJQUN2QkMsTUFBTTtJQUNOQyxZQUFZO1FBQ1hDLFVBQVU7WUFBRUYsTUFBTTtZQUFVRyxRQUFRO1FBQWE7SUFDbEQ7SUFDQUMsVUFBVTtRQUFDO0tBQVc7QUFDdkIsRUFBVztBQUdYLGVBQWUscUJBQWNyQjs7O0lBQzVCLFlBQ0MsQUFDUXNCLDZCQUE0RCxFQUVwRSxBQUFRQyxXQUF3QixDQUMvQjtRQUNELEtBQUssQ0FBQ25CLE1BQU1ZLFVBQVUsT0FBT1EsSUFBSUM7WUFDaEMsTUFBTUMsU0FBUyxNQUFNLElBQUksQ0FBQ0osNkJBQTZCLENBQUNLLFNBQVMsQ0FBQztnQkFBRWQsSUFBSVcsR0FBR0wsUUFBUTtZQUFDO1lBQ3BGLE1BQU1TLGNBQWMsTUFBTSxJQUFJLENBQUNMLFdBQVcsQ0FBQ0ssV0FBVyxDQUFDSDtZQUV2RCxJQUFJQyxVQUFVLE1BQU07Z0JBQ25CLE1BQU0sSUFBSXZCLFNBQVNDLEtBQUtLLE1BQU0sQ0FBQ0MsVUFBVTtZQUMxQztZQUVBLElBQUlnQixPQUFPRyxXQUFXLEtBQUtKLEdBQUdaLEVBQUUsSUFBSSxDQUFDZSxhQUFhO2dCQUNqRCxNQUFNLElBQUl6QixTQUFTQyxLQUFLSyxNQUFNLENBQUNNLFlBQVk7WUFDNUM7WUFFQSxJQUFJVyxPQUFPSSxNQUFNLElBQUksQ0FBQ0YsYUFBYTtnQkFDbEMsTUFBTSxJQUFJekIsU0FBU0MsS0FBS0ssTUFBTSxDQUFDSyxVQUFVO1lBQzFDO1lBRUEsTUFBTSxJQUFJLENBQUNRLDZCQUE2QixDQUFDUyxNQUFNLENBQUNMLE9BQU9iLEVBQUU7UUFDMUQsU0FyQlFTLGdDQUFBQSxvQ0FFQUMsY0FBQUE7SUFvQlQ7QUFDRDs7OzJCQXhCYUQifQ==