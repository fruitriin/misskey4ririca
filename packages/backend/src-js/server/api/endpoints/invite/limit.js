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
import { MoreThan } from "typeorm";
import { Endpoint } from "../../endpoint-base.js";
import { RoleService } from "../../../../core/RoleService.js";
import { DI } from "../../../../di-symbols.js";
import { IdService } from "../../../../core/IdService.js";
export const meta = {
    tags: [
        'meta'
    ],
    requireCredential: true,
    requiredRolePolicy: 'canInvite',
    kind: 'read:invite-codes',
    res: {
        type: 'object',
        optional: false,
        nullable: false,
        properties: {
            remaining: {
                type: 'integer',
                optional: false,
                nullable: true
            }
        }
    }
};
export const paramDef = {
    type: 'object',
    properties: {},
    required: []
};
export default class _class extends Endpoint {
    registrationTicketsRepository;
    roleService;
    idService;
    constructor(registrationTicketsRepository, roleService, idService){
        super(meta, paramDef, async (ps, me)=>{
            const policies = await this.roleService.getUserPolicies(me.id);
            const count = policies.inviteLimit ? await this.registrationTicketsRepository.countBy({
                id: MoreThan(this.idService.gen(Date.now() - policies.inviteLimitCycle * 60 * 1000)),
                createdById: me.id
            }) : null;
            return {
                remaining: count !== null ? Math.max(0, policies.inviteLimit - count) : null
            };
        }), this.registrationTicketsRepository = registrationTicketsRepository, this.roleService = roleService, this.idService = idService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.registrationTicketsRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof RegistrationTicketsRepository === "undefined" ? Object : RegistrationTicketsRepository,
        typeof RoleService === "undefined" ? Object : RoleService,
        typeof IdService === "undefined" ? Object : IdService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9pbnZpdGUvbGltaXQudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEluamVjdCwgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB7IE1vcmVUaGFuIH0gZnJvbSAndHlwZW9ybSc7XG5pbXBvcnQgeyBFbmRwb2ludCB9IGZyb20gJ0Avc2VydmVyL2FwaS9lbmRwb2ludC1iYXNlLmpzJztcbmltcG9ydCB0eXBlIHsgUmVnaXN0cmF0aW9uVGlja2V0c1JlcG9zaXRvcnkgfSBmcm9tICdAL21vZGVscy9fLmpzJztcbmltcG9ydCB7IFJvbGVTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL1JvbGVTZXJ2aWNlLmpzJztcbmltcG9ydCB7IERJIH0gZnJvbSAnQC9kaS1zeW1ib2xzLmpzJztcbmltcG9ydCB7IElkU2VydmljZSB9IGZyb20gJ0AvY29yZS9JZFNlcnZpY2UuanMnO1xuXG5leHBvcnQgY29uc3QgbWV0YSA9IHtcblx0dGFnczogWydtZXRhJ10sXG5cblx0cmVxdWlyZUNyZWRlbnRpYWw6IHRydWUsXG5cdHJlcXVpcmVkUm9sZVBvbGljeTogJ2Nhbkludml0ZScsXG5cdGtpbmQ6ICdyZWFkOmludml0ZS1jb2RlcycsXG5cblx0cmVzOiB7XG5cdFx0dHlwZTogJ29iamVjdCcsXG5cdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0cHJvcGVydGllczoge1xuXHRcdFx0cmVtYWluaW5nOiB7XG5cdFx0XHRcdHR5cGU6ICdpbnRlZ2VyJyxcblx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogdHJ1ZSxcblx0XHRcdH0sXG5cdFx0fSxcblx0fSxcbn0gYXMgY29uc3Q7XG5cbmV4cG9ydCBjb25zdCBwYXJhbURlZiA9IHtcblx0dHlwZTogJ29iamVjdCcsXG5cdHByb3BlcnRpZXM6IHt9LFxuXHRyZXF1aXJlZDogW10sXG59IGFzIGNvbnN0O1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgZGVmYXVsdCBjbGFzcyBleHRlbmRzIEVuZHBvaW50PHR5cGVvZiBtZXRhLCB0eXBlb2YgcGFyYW1EZWY+IHsgLy8gZXNsaW50LWRpc2FibGUtbGluZSBpbXBvcnQvbm8tZGVmYXVsdC1leHBvcnRcblx0Y29uc3RydWN0b3IoXG5cdFx0QEluamVjdChESS5yZWdpc3RyYXRpb25UaWNrZXRzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIHJlZ2lzdHJhdGlvblRpY2tldHNSZXBvc2l0b3J5OiBSZWdpc3RyYXRpb25UaWNrZXRzUmVwb3NpdG9yeSxcblxuXHRcdHByaXZhdGUgcm9sZVNlcnZpY2U6IFJvbGVTZXJ2aWNlLFxuXHRcdHByaXZhdGUgaWRTZXJ2aWNlOiBJZFNlcnZpY2UsXG5cdCkge1xuXHRcdHN1cGVyKG1ldGEsIHBhcmFtRGVmLCBhc3luYyAocHMsIG1lKSA9PiB7XG5cdFx0XHRjb25zdCBwb2xpY2llcyA9IGF3YWl0IHRoaXMucm9sZVNlcnZpY2UuZ2V0VXNlclBvbGljaWVzKG1lLmlkKTtcblxuXHRcdFx0Y29uc3QgY291bnQgPSBwb2xpY2llcy5pbnZpdGVMaW1pdCA/IGF3YWl0IHRoaXMucmVnaXN0cmF0aW9uVGlja2V0c1JlcG9zaXRvcnkuY291bnRCeSh7XG5cdFx0XHRcdGlkOiBNb3JlVGhhbih0aGlzLmlkU2VydmljZS5nZW4oRGF0ZS5ub3coKSAtIChwb2xpY2llcy5pbnZpdGVMaW1pdEN5Y2xlICogNjAgKiAxMDAwKSkpLFxuXHRcdFx0XHRjcmVhdGVkQnlJZDogbWUuaWQsXG5cdFx0XHR9KSA6IG51bGw7XG5cblx0XHRcdHJldHVybiB7XG5cdFx0XHRcdHJlbWFpbmluZzogY291bnQgIT09IG51bGwgPyBNYXRoLm1heCgwLCBwb2xpY2llcy5pbnZpdGVMaW1pdCAtIGNvdW50KSA6IG51bGwsXG5cdFx0XHR9O1xuXHRcdH0pO1xuXHR9XG59XG4iXSwibmFtZXMiOlsiSW5qZWN0IiwiSW5qZWN0YWJsZSIsIk1vcmVUaGFuIiwiRW5kcG9pbnQiLCJSb2xlU2VydmljZSIsIkRJIiwiSWRTZXJ2aWNlIiwibWV0YSIsInRhZ3MiLCJyZXF1aXJlQ3JlZGVudGlhbCIsInJlcXVpcmVkUm9sZVBvbGljeSIsImtpbmQiLCJyZXMiLCJ0eXBlIiwib3B0aW9uYWwiLCJudWxsYWJsZSIsInByb3BlcnRpZXMiLCJyZW1haW5pbmciLCJwYXJhbURlZiIsInJlcXVpcmVkIiwicmVnaXN0cmF0aW9uVGlja2V0c1JlcG9zaXRvcnkiLCJyb2xlU2VydmljZSIsImlkU2VydmljZSIsInBzIiwibWUiLCJwb2xpY2llcyIsImdldFVzZXJQb2xpY2llcyIsImlkIiwiY291bnQiLCJpbnZpdGVMaW1pdCIsImNvdW50QnkiLCJnZW4iLCJEYXRlIiwibm93IiwiaW52aXRlTGltaXRDeWNsZSIsImNyZWF0ZWRCeUlkIiwiTWF0aCIsIm1heCJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxNQUFNLEVBQUVDLFVBQVUsUUFBUSxpQkFBaUI7QUFDcEQsU0FBU0MsUUFBUSxRQUFRLFVBQVU7QUFDbkMsU0FBU0MsUUFBUSxRQUFRLHlCQUFnQztBQUV6RCxTQUFTQyxXQUFXLFFBQVEsa0NBQXdCO0FBQ3BELFNBQVNDLEVBQUUsUUFBUSw0QkFBa0I7QUFDckMsU0FBU0MsU0FBUyxRQUFRLGdDQUFzQjtBQUVoRCxPQUFPLE1BQU1DLE9BQU87SUFDbkJDLE1BQU07UUFBQztLQUFPO0lBRWRDLG1CQUFtQjtJQUNuQkMsb0JBQW9CO0lBQ3BCQyxNQUFNO0lBRU5DLEtBQUs7UUFDSkMsTUFBTTtRQUNOQyxVQUFVO1FBQU9DLFVBQVU7UUFDM0JDLFlBQVk7WUFDWEMsV0FBVztnQkFDVkosTUFBTTtnQkFDTkMsVUFBVTtnQkFBT0MsVUFBVTtZQUM1QjtRQUNEO0lBQ0Q7QUFDRCxFQUFXO0FBRVgsT0FBTyxNQUFNRyxXQUFXO0lBQ3ZCTCxNQUFNO0lBQ05HLFlBQVksQ0FBQztJQUNiRyxVQUFVLEVBQUU7QUFDYixFQUFXO0FBR1gsZUFBZSxxQkFBY2hCOzs7O0lBQzVCLFlBQ0MsQUFDUWlCLDZCQUE0RCxFQUVwRSxBQUFRQyxXQUF3QixFQUNoQyxBQUFRQyxTQUFvQixDQUMzQjtRQUNELEtBQUssQ0FBQ2YsTUFBTVcsVUFBVSxPQUFPSyxJQUFJQztZQUNoQyxNQUFNQyxXQUFXLE1BQU0sSUFBSSxDQUFDSixXQUFXLENBQUNLLGVBQWUsQ0FBQ0YsR0FBR0csRUFBRTtZQUU3RCxNQUFNQyxRQUFRSCxTQUFTSSxXQUFXLEdBQUcsTUFBTSxJQUFJLENBQUNULDZCQUE2QixDQUFDVSxPQUFPLENBQUM7Z0JBQ3JGSCxJQUFJekIsU0FBUyxJQUFJLENBQUNvQixTQUFTLENBQUNTLEdBQUcsQ0FBQ0MsS0FBS0MsR0FBRyxLQUFNUixTQUFTUyxnQkFBZ0IsR0FBRyxLQUFLO2dCQUMvRUMsYUFBYVgsR0FBR0csRUFBRTtZQUNuQixLQUFLO1lBRUwsT0FBTztnQkFDTlYsV0FBV1csVUFBVSxPQUFPUSxLQUFLQyxHQUFHLENBQUMsR0FBR1osU0FBU0ksV0FBVyxHQUFHRCxTQUFTO1lBQ3pFO1FBQ0QsU0FoQlFSLGdDQUFBQSxvQ0FFQUMsY0FBQUEsa0JBQ0FDLFlBQUFBO0lBY1Q7QUFDRDs7OzJCQW5CYUYifQ==