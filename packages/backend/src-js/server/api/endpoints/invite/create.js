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
 */ import { MoreThan } from "typeorm";
import { Inject, Injectable } from "@nestjs/common";
import { Endpoint } from "../../endpoint-base.js";
import { InviteCodeEntityService } from "../../../../core/entities/InviteCodeEntityService.js";
import { IdService } from "../../../../core/IdService.js";
import { RoleService } from "../../../../core/RoleService.js";
import { DI } from "../../../../di-symbols.js";
import { generateInviteCode } from "../../../../misc/generate-invite-code.js";
import { ApiError } from "../../error.js";
export const meta = {
    tags: [
        'meta'
    ],
    requireCredential: true,
    requiredRolePolicy: 'canInvite',
    kind: 'write:invite-codes',
    errors: {
        exceededCreateLimit: {
            message: 'You have exceeded the limit for creating an invitation code.',
            code: 'EXCEEDED_LIMIT_OF_CREATE_INVITE_CODE',
            id: '8b165dd3-6f37-4557-8db1-73175d63c641'
        }
    },
    res: {
        type: 'object',
        optional: false,
        nullable: false,
        ref: 'InviteCode'
    }
};
export const paramDef = {
    type: 'object',
    properties: {},
    required: []
};
export default class _class extends Endpoint {
    registrationTicketsRepository;
    inviteCodeEntityService;
    idService;
    roleService;
    constructor(registrationTicketsRepository, inviteCodeEntityService, idService, roleService){
        super(meta, paramDef, async (ps, me)=>{
            const policies = await this.roleService.getUserPolicies(me.id);
            if (policies.inviteLimit) {
                const count = await this.registrationTicketsRepository.countBy({
                    id: MoreThan(this.idService.gen(Date.now() - policies.inviteLimitCycle * 1000 * 60)),
                    createdById: me.id
                });
                if (count >= policies.inviteLimit) {
                    throw new ApiError(meta.errors.exceededCreateLimit);
                }
            }
            const ticket = await this.registrationTicketsRepository.insertOne({
                id: this.idService.gen(),
                createdBy: me,
                createdById: me.id,
                expiresAt: policies.inviteExpirationTime ? new Date(Date.now() + policies.inviteExpirationTime * 1000 * 60) : null,
                code: generateInviteCode()
            });
            return await this.inviteCodeEntityService.pack(ticket, me);
        }), this.registrationTicketsRepository = registrationTicketsRepository, this.inviteCodeEntityService = inviteCodeEntityService, this.idService = idService, this.roleService = roleService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.registrationTicketsRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof RegistrationTicketsRepository === "undefined" ? Object : RegistrationTicketsRepository,
        typeof InviteCodeEntityService === "undefined" ? Object : InviteCodeEntityService,
        typeof IdService === "undefined" ? Object : IdService,
        typeof RoleService === "undefined" ? Object : RoleService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9pbnZpdGUvY3JlYXRlLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBNb3JlVGhhbiB9IGZyb20gJ3R5cGVvcm0nO1xuaW1wb3J0IHsgSW5qZWN0LCBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHsgRW5kcG9pbnQgfSBmcm9tICdAL3NlcnZlci9hcGkvZW5kcG9pbnQtYmFzZS5qcyc7XG5pbXBvcnQgdHlwZSB7IFJlZ2lzdHJhdGlvblRpY2tldHNSZXBvc2l0b3J5IH0gZnJvbSAnQC9tb2RlbHMvXy5qcyc7XG5pbXBvcnQgeyBJbnZpdGVDb2RlRW50aXR5U2VydmljZSB9IGZyb20gJ0AvY29yZS9lbnRpdGllcy9JbnZpdGVDb2RlRW50aXR5U2VydmljZS5qcyc7XG5pbXBvcnQgeyBJZFNlcnZpY2UgfSBmcm9tICdAL2NvcmUvSWRTZXJ2aWNlLmpzJztcbmltcG9ydCB7IFJvbGVTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL1JvbGVTZXJ2aWNlLmpzJztcbmltcG9ydCB7IERJIH0gZnJvbSAnQC9kaS1zeW1ib2xzLmpzJztcbmltcG9ydCB7IGdlbmVyYXRlSW52aXRlQ29kZSB9IGZyb20gJ0AvbWlzYy9nZW5lcmF0ZS1pbnZpdGUtY29kZS5qcyc7XG5pbXBvcnQgeyBBcGlFcnJvciB9IGZyb20gJy4uLy4uL2Vycm9yLmpzJztcblxuZXhwb3J0IGNvbnN0IG1ldGEgPSB7XG5cdHRhZ3M6IFsnbWV0YSddLFxuXG5cdHJlcXVpcmVDcmVkZW50aWFsOiB0cnVlLFxuXHRyZXF1aXJlZFJvbGVQb2xpY3k6ICdjYW5JbnZpdGUnLFxuXHRraW5kOiAnd3JpdGU6aW52aXRlLWNvZGVzJyxcblxuXHRlcnJvcnM6IHtcblx0XHRleGNlZWRlZENyZWF0ZUxpbWl0OiB7XG5cdFx0XHRtZXNzYWdlOiAnWW91IGhhdmUgZXhjZWVkZWQgdGhlIGxpbWl0IGZvciBjcmVhdGluZyBhbiBpbnZpdGF0aW9uIGNvZGUuJyxcblx0XHRcdGNvZGU6ICdFWENFRURFRF9MSU1JVF9PRl9DUkVBVEVfSU5WSVRFX0NPREUnLFxuXHRcdFx0aWQ6ICc4YjE2NWRkMy02ZjM3LTQ1NTctOGRiMS03MzE3NWQ2M2M2NDEnLFxuXHRcdH0sXG5cdH0sXG5cblx0cmVzOiB7XG5cdFx0dHlwZTogJ29iamVjdCcsXG5cdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0cmVmOiAnSW52aXRlQ29kZScsXG5cdH0sXG59IGFzIGNvbnN0O1xuXG5leHBvcnQgY29uc3QgcGFyYW1EZWYgPSB7XG5cdHR5cGU6ICdvYmplY3QnLFxuXHRwcm9wZXJ0aWVzOiB7fSxcblx0cmVxdWlyZWQ6IFtdLFxufSBhcyBjb25zdDtcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGRlZmF1bHQgY2xhc3MgZXh0ZW5kcyBFbmRwb2ludDx0eXBlb2YgbWV0YSwgdHlwZW9mIHBhcmFtRGVmPiB7IC8vIGVzbGludC1kaXNhYmxlLWxpbmUgaW1wb3J0L25vLWRlZmF1bHQtZXhwb3J0XG5cdGNvbnN0cnVjdG9yKFxuXHRcdEBJbmplY3QoREkucmVnaXN0cmF0aW9uVGlja2V0c1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSByZWdpc3RyYXRpb25UaWNrZXRzUmVwb3NpdG9yeTogUmVnaXN0cmF0aW9uVGlja2V0c1JlcG9zaXRvcnksXG5cblx0XHRwcml2YXRlIGludml0ZUNvZGVFbnRpdHlTZXJ2aWNlOiBJbnZpdGVDb2RlRW50aXR5U2VydmljZSxcblx0XHRwcml2YXRlIGlkU2VydmljZTogSWRTZXJ2aWNlLFxuXHRcdHByaXZhdGUgcm9sZVNlcnZpY2U6IFJvbGVTZXJ2aWNlLFxuXHQpIHtcblx0XHRzdXBlcihtZXRhLCBwYXJhbURlZiwgYXN5bmMgKHBzLCBtZSkgPT4ge1xuXHRcdFx0Y29uc3QgcG9saWNpZXMgPSBhd2FpdCB0aGlzLnJvbGVTZXJ2aWNlLmdldFVzZXJQb2xpY2llcyhtZS5pZCk7XG5cblx0XHRcdGlmIChwb2xpY2llcy5pbnZpdGVMaW1pdCkge1xuXHRcdFx0XHRjb25zdCBjb3VudCA9IGF3YWl0IHRoaXMucmVnaXN0cmF0aW9uVGlja2V0c1JlcG9zaXRvcnkuY291bnRCeSh7XG5cdFx0XHRcdFx0aWQ6IE1vcmVUaGFuKHRoaXMuaWRTZXJ2aWNlLmdlbihEYXRlLm5vdygpIC0gKHBvbGljaWVzLmludml0ZUxpbWl0Q3ljbGUgKiAxMDAwICogNjApKSksXG5cdFx0XHRcdFx0Y3JlYXRlZEJ5SWQ6IG1lLmlkLFxuXHRcdFx0XHR9KTtcblxuXHRcdFx0XHRpZiAoY291bnQgPj0gcG9saWNpZXMuaW52aXRlTGltaXQpIHtcblx0XHRcdFx0XHR0aHJvdyBuZXcgQXBpRXJyb3IobWV0YS5lcnJvcnMuZXhjZWVkZWRDcmVhdGVMaW1pdCk7XG5cdFx0XHRcdH1cblx0XHRcdH1cblxuXHRcdFx0Y29uc3QgdGlja2V0ID0gYXdhaXQgdGhpcy5yZWdpc3RyYXRpb25UaWNrZXRzUmVwb3NpdG9yeS5pbnNlcnRPbmUoe1xuXHRcdFx0XHRpZDogdGhpcy5pZFNlcnZpY2UuZ2VuKCksXG5cdFx0XHRcdGNyZWF0ZWRCeTogbWUsXG5cdFx0XHRcdGNyZWF0ZWRCeUlkOiBtZS5pZCxcblx0XHRcdFx0ZXhwaXJlc0F0OiBwb2xpY2llcy5pbnZpdGVFeHBpcmF0aW9uVGltZSA/IG5ldyBEYXRlKERhdGUubm93KCkgKyAocG9saWNpZXMuaW52aXRlRXhwaXJhdGlvblRpbWUgKiAxMDAwICogNjApKSA6IG51bGwsXG5cdFx0XHRcdGNvZGU6IGdlbmVyYXRlSW52aXRlQ29kZSgpLFxuXHRcdFx0fSk7XG5cblx0XHRcdHJldHVybiBhd2FpdCB0aGlzLmludml0ZUNvZGVFbnRpdHlTZXJ2aWNlLnBhY2sodGlja2V0LCBtZSk7XG5cdFx0fSk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJNb3JlVGhhbiIsIkluamVjdCIsIkluamVjdGFibGUiLCJFbmRwb2ludCIsIkludml0ZUNvZGVFbnRpdHlTZXJ2aWNlIiwiSWRTZXJ2aWNlIiwiUm9sZVNlcnZpY2UiLCJESSIsImdlbmVyYXRlSW52aXRlQ29kZSIsIkFwaUVycm9yIiwibWV0YSIsInRhZ3MiLCJyZXF1aXJlQ3JlZGVudGlhbCIsInJlcXVpcmVkUm9sZVBvbGljeSIsImtpbmQiLCJlcnJvcnMiLCJleGNlZWRlZENyZWF0ZUxpbWl0IiwibWVzc2FnZSIsImNvZGUiLCJpZCIsInJlcyIsInR5cGUiLCJvcHRpb25hbCIsIm51bGxhYmxlIiwicmVmIiwicGFyYW1EZWYiLCJwcm9wZXJ0aWVzIiwicmVxdWlyZWQiLCJyZWdpc3RyYXRpb25UaWNrZXRzUmVwb3NpdG9yeSIsImludml0ZUNvZGVFbnRpdHlTZXJ2aWNlIiwiaWRTZXJ2aWNlIiwicm9sZVNlcnZpY2UiLCJwcyIsIm1lIiwicG9saWNpZXMiLCJnZXRVc2VyUG9saWNpZXMiLCJpbnZpdGVMaW1pdCIsImNvdW50IiwiY291bnRCeSIsImdlbiIsIkRhdGUiLCJub3ciLCJpbnZpdGVMaW1pdEN5Y2xlIiwiY3JlYXRlZEJ5SWQiLCJ0aWNrZXQiLCJpbnNlcnRPbmUiLCJjcmVhdGVkQnkiLCJleHBpcmVzQXQiLCJpbnZpdGVFeHBpcmF0aW9uVGltZSIsInBhY2siXSwibWFwcGluZ3MiOiI7Ozs7Ozs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBU0EsUUFBUSxRQUFRLFVBQVU7QUFDbkMsU0FBU0MsTUFBTSxFQUFFQyxVQUFVLFFBQVEsaUJBQWlCO0FBQ3BELFNBQVNDLFFBQVEsUUFBUSx5QkFBZ0M7QUFFekQsU0FBU0MsdUJBQXVCLFFBQVEsdURBQTZDO0FBQ3JGLFNBQVNDLFNBQVMsUUFBUSxnQ0FBc0I7QUFDaEQsU0FBU0MsV0FBVyxRQUFRLGtDQUF3QjtBQUNwRCxTQUFTQyxFQUFFLFFBQVEsNEJBQWtCO0FBQ3JDLFNBQVNDLGtCQUFrQixRQUFRLDJDQUFpQztBQUNwRSxTQUFTQyxRQUFRLFFBQVEsaUJBQWlCO0FBRTFDLE9BQU8sTUFBTUMsT0FBTztJQUNuQkMsTUFBTTtRQUFDO0tBQU87SUFFZEMsbUJBQW1CO0lBQ25CQyxvQkFBb0I7SUFDcEJDLE1BQU07SUFFTkMsUUFBUTtRQUNQQyxxQkFBcUI7WUFDcEJDLFNBQVM7WUFDVEMsTUFBTTtZQUNOQyxJQUFJO1FBQ0w7SUFDRDtJQUVBQyxLQUFLO1FBQ0pDLE1BQU07UUFDTkMsVUFBVTtRQUFPQyxVQUFVO1FBQzNCQyxLQUFLO0lBQ047QUFDRCxFQUFXO0FBRVgsT0FBTyxNQUFNQyxXQUFXO0lBQ3ZCSixNQUFNO0lBQ05LLFlBQVksQ0FBQztJQUNiQyxVQUFVLEVBQUU7QUFDYixFQUFXO0FBR1gsZUFBZSxxQkFBY3hCOzs7OztJQUM1QixZQUNDLEFBQ1F5Qiw2QkFBNEQsRUFFcEUsQUFBUUMsdUJBQWdELEVBQ3hELEFBQVFDLFNBQW9CLEVBQzVCLEFBQVFDLFdBQXdCLENBQy9CO1FBQ0QsS0FBSyxDQUFDckIsTUFBTWUsVUFBVSxPQUFPTyxJQUFJQztZQUNoQyxNQUFNQyxXQUFXLE1BQU0sSUFBSSxDQUFDSCxXQUFXLENBQUNJLGVBQWUsQ0FBQ0YsR0FBR2QsRUFBRTtZQUU3RCxJQUFJZSxTQUFTRSxXQUFXLEVBQUU7Z0JBQ3pCLE1BQU1DLFFBQVEsTUFBTSxJQUFJLENBQUNULDZCQUE2QixDQUFDVSxPQUFPLENBQUM7b0JBQzlEbkIsSUFBSW5CLFNBQVMsSUFBSSxDQUFDOEIsU0FBUyxDQUFDUyxHQUFHLENBQUNDLEtBQUtDLEdBQUcsS0FBTVAsU0FBU1EsZ0JBQWdCLEdBQUcsT0FBTztvQkFDakZDLGFBQWFWLEdBQUdkLEVBQUU7Z0JBQ25CO2dCQUVBLElBQUlrQixTQUFTSCxTQUFTRSxXQUFXLEVBQUU7b0JBQ2xDLE1BQU0sSUFBSTNCLFNBQVNDLEtBQUtLLE1BQU0sQ0FBQ0MsbUJBQW1CO2dCQUNuRDtZQUNEO1lBRUEsTUFBTTRCLFNBQVMsTUFBTSxJQUFJLENBQUNoQiw2QkFBNkIsQ0FBQ2lCLFNBQVMsQ0FBQztnQkFDakUxQixJQUFJLElBQUksQ0FBQ1csU0FBUyxDQUFDUyxHQUFHO2dCQUN0Qk8sV0FBV2I7Z0JBQ1hVLGFBQWFWLEdBQUdkLEVBQUU7Z0JBQ2xCNEIsV0FBV2IsU0FBU2Msb0JBQW9CLEdBQUcsSUFBSVIsS0FBS0EsS0FBS0MsR0FBRyxLQUFNUCxTQUFTYyxvQkFBb0IsR0FBRyxPQUFPLE1BQU87Z0JBQ2hIOUIsTUFBTVY7WUFDUDtZQUVBLE9BQU8sTUFBTSxJQUFJLENBQUNxQix1QkFBdUIsQ0FBQ29CLElBQUksQ0FBQ0wsUUFBUVg7UUFDeEQsU0E3QlFMLGdDQUFBQSxvQ0FFQUMsMEJBQUFBLDhCQUNBQyxZQUFBQSxnQkFDQUMsY0FBQUE7SUEwQlQ7QUFDRDs7OzJCQWhDYUgifQ==