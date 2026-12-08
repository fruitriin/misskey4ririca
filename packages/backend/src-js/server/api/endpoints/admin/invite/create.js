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
import { Endpoint } from "../../../endpoint-base.js";
import { InviteCodeEntityService } from "../../../../../core/entities/InviteCodeEntityService.js";
import { IdService } from "../../../../../core/IdService.js";
import { DI } from "../../../../../di-symbols.js";
import { generateInviteCode } from "../../../../../misc/generate-invite-code.js";
import { ModerationLogService } from "../../../../../core/ModerationLogService.js";
import { ApiError } from "../../../error.js";
export const meta = {
    tags: [
        'admin'
    ],
    requireCredential: true,
    requireModerator: true,
    kind: 'write:admin:invite-codes',
    errors: {
        invalidDateTime: {
            message: 'Invalid date-time format',
            code: 'INVALID_DATE_TIME',
            id: 'f1380b15-3760-4c6c-a1db-5c3aaf1cbd49'
        }
    },
    res: {
        type: 'array',
        optional: false,
        nullable: false,
        items: {
            type: 'object',
            optional: false,
            nullable: false,
            ref: 'InviteCode'
        }
    }
};
export const paramDef = {
    type: 'object',
    properties: {
        count: {
            type: 'integer',
            minimum: 1,
            maximum: 100,
            default: 1
        },
        expiresAt: {
            type: 'string',
            nullable: true
        }
    },
    required: []
};
export default class _class extends Endpoint {
    registrationTicketsRepository;
    inviteCodeEntityService;
    idService;
    moderationLogService;
    constructor(registrationTicketsRepository, inviteCodeEntityService, idService, moderationLogService){
        super(meta, paramDef, async (ps, me)=>{
            if (ps.expiresAt && isNaN(Date.parse(ps.expiresAt))) {
                throw new ApiError(meta.errors.invalidDateTime);
            }
            const ticketsPromises = [];
            for(let i = 0; i < ps.count; i++){
                ticketsPromises.push(this.registrationTicketsRepository.insertOne({
                    id: this.idService.gen(),
                    createdBy: me,
                    createdById: me.id,
                    expiresAt: ps.expiresAt ? new Date(ps.expiresAt) : null,
                    code: generateInviteCode()
                }));
            }
            const tickets = await Promise.all(ticketsPromises);
            this.moderationLogService.log(me, 'createInvitation', {
                invitations: tickets
            });
            return await this.inviteCodeEntityService.packMany(tickets, me);
        }), this.registrationTicketsRepository = registrationTicketsRepository, this.inviteCodeEntityService = inviteCodeEntityService, this.idService = idService, this.moderationLogService = moderationLogService;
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
        typeof ModerationLogService === "undefined" ? Object : ModerationLogService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9hZG1pbi9pbnZpdGUvY3JlYXRlLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBJbmplY3QsIEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgeyBFbmRwb2ludCB9IGZyb20gJ0Avc2VydmVyL2FwaS9lbmRwb2ludC1iYXNlLmpzJztcbmltcG9ydCB0eXBlIHsgUmVnaXN0cmF0aW9uVGlja2V0c1JlcG9zaXRvcnkgfSBmcm9tICdAL21vZGVscy9fLmpzJztcbmltcG9ydCB7IEludml0ZUNvZGVFbnRpdHlTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL2VudGl0aWVzL0ludml0ZUNvZGVFbnRpdHlTZXJ2aWNlLmpzJztcbmltcG9ydCB7IElkU2VydmljZSB9IGZyb20gJ0AvY29yZS9JZFNlcnZpY2UuanMnO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuaW1wb3J0IHsgZ2VuZXJhdGVJbnZpdGVDb2RlIH0gZnJvbSAnQC9taXNjL2dlbmVyYXRlLWludml0ZS1jb2RlLmpzJztcbmltcG9ydCB7IE1vZGVyYXRpb25Mb2dTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL01vZGVyYXRpb25Mb2dTZXJ2aWNlLmpzJztcbmltcG9ydCB7IEFwaUVycm9yIH0gZnJvbSAnLi4vLi4vLi4vZXJyb3IuanMnO1xuXG5leHBvcnQgY29uc3QgbWV0YSA9IHtcblx0dGFnczogWydhZG1pbiddLFxuXG5cdHJlcXVpcmVDcmVkZW50aWFsOiB0cnVlLFxuXHRyZXF1aXJlTW9kZXJhdG9yOiB0cnVlLFxuXHRraW5kOiAnd3JpdGU6YWRtaW46aW52aXRlLWNvZGVzJyxcblxuXHRlcnJvcnM6IHtcblx0XHRpbnZhbGlkRGF0ZVRpbWU6IHtcblx0XHRcdG1lc3NhZ2U6ICdJbnZhbGlkIGRhdGUtdGltZSBmb3JtYXQnLFxuXHRcdFx0Y29kZTogJ0lOVkFMSURfREFURV9USU1FJyxcblx0XHRcdGlkOiAnZjEzODBiMTUtMzc2MC00YzZjLWExZGItNWMzYWFmMWNiZDQ5Jyxcblx0XHR9LFxuXHR9LFxuXG5cdHJlczoge1xuXHRcdHR5cGU6ICdhcnJheScsXG5cdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0aXRlbXM6IHtcblx0XHRcdHR5cGU6ICdvYmplY3QnLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRyZWY6ICdJbnZpdGVDb2RlJyxcblx0XHR9LFxuXHR9LFxufSBhcyBjb25zdDtcblxuZXhwb3J0IGNvbnN0IHBhcmFtRGVmID0ge1xuXHR0eXBlOiAnb2JqZWN0Jyxcblx0cHJvcGVydGllczoge1xuXHRcdGNvdW50OiB7IHR5cGU6ICdpbnRlZ2VyJywgbWluaW11bTogMSwgbWF4aW11bTogMTAwLCBkZWZhdWx0OiAxIH0sXG5cdFx0ZXhwaXJlc0F0OiB7IHR5cGU6ICdzdHJpbmcnLCBudWxsYWJsZTogdHJ1ZSB9LFxuXHR9LFxuXHRyZXF1aXJlZDogW10sXG59IGFzIGNvbnN0O1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgZGVmYXVsdCBjbGFzcyBleHRlbmRzIEVuZHBvaW50PHR5cGVvZiBtZXRhLCB0eXBlb2YgcGFyYW1EZWY+IHsgLy8gZXNsaW50LWRpc2FibGUtbGluZSBpbXBvcnQvbm8tZGVmYXVsdC1leHBvcnRcblx0Y29uc3RydWN0b3IoXG5cdFx0QEluamVjdChESS5yZWdpc3RyYXRpb25UaWNrZXRzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIHJlZ2lzdHJhdGlvblRpY2tldHNSZXBvc2l0b3J5OiBSZWdpc3RyYXRpb25UaWNrZXRzUmVwb3NpdG9yeSxcblxuXHRcdHByaXZhdGUgaW52aXRlQ29kZUVudGl0eVNlcnZpY2U6IEludml0ZUNvZGVFbnRpdHlTZXJ2aWNlLFxuXHRcdHByaXZhdGUgaWRTZXJ2aWNlOiBJZFNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBtb2RlcmF0aW9uTG9nU2VydmljZTogTW9kZXJhdGlvbkxvZ1NlcnZpY2UsXG5cdCkge1xuXHRcdHN1cGVyKG1ldGEsIHBhcmFtRGVmLCBhc3luYyAocHMsIG1lKSA9PiB7XG5cdFx0XHRpZiAocHMuZXhwaXJlc0F0ICYmIGlzTmFOKERhdGUucGFyc2UocHMuZXhwaXJlc0F0KSkpIHtcblx0XHRcdFx0dGhyb3cgbmV3IEFwaUVycm9yKG1ldGEuZXJyb3JzLmludmFsaWREYXRlVGltZSk7XG5cdFx0XHR9XG5cblx0XHRcdGNvbnN0IHRpY2tldHNQcm9taXNlcyA9IFtdO1xuXG5cdFx0XHRmb3IgKGxldCBpID0gMDsgaSA8IHBzLmNvdW50OyBpKyspIHtcblx0XHRcdFx0dGlja2V0c1Byb21pc2VzLnB1c2godGhpcy5yZWdpc3RyYXRpb25UaWNrZXRzUmVwb3NpdG9yeS5pbnNlcnRPbmUoe1xuXHRcdFx0XHRcdGlkOiB0aGlzLmlkU2VydmljZS5nZW4oKSxcblx0XHRcdFx0XHRjcmVhdGVkQnk6IG1lLFxuXHRcdFx0XHRcdGNyZWF0ZWRCeUlkOiBtZS5pZCxcblx0XHRcdFx0XHRleHBpcmVzQXQ6IHBzLmV4cGlyZXNBdCA/IG5ldyBEYXRlKHBzLmV4cGlyZXNBdCkgOiBudWxsLFxuXHRcdFx0XHRcdGNvZGU6IGdlbmVyYXRlSW52aXRlQ29kZSgpLFxuXHRcdFx0XHR9KSk7XG5cdFx0XHR9XG5cblx0XHRcdGNvbnN0IHRpY2tldHMgPSBhd2FpdCBQcm9taXNlLmFsbCh0aWNrZXRzUHJvbWlzZXMpO1xuXG5cdFx0XHR0aGlzLm1vZGVyYXRpb25Mb2dTZXJ2aWNlLmxvZyhtZSwgJ2NyZWF0ZUludml0YXRpb24nLCB7XG5cdFx0XHRcdGludml0YXRpb25zOiB0aWNrZXRzLFxuXHRcdFx0fSk7XG5cblx0XHRcdHJldHVybiBhd2FpdCB0aGlzLmludml0ZUNvZGVFbnRpdHlTZXJ2aWNlLnBhY2tNYW55KHRpY2tldHMsIG1lKTtcblx0XHR9KTtcblx0fVxufVxuIl0sIm5hbWVzIjpbIkluamVjdCIsIkluamVjdGFibGUiLCJFbmRwb2ludCIsIkludml0ZUNvZGVFbnRpdHlTZXJ2aWNlIiwiSWRTZXJ2aWNlIiwiREkiLCJnZW5lcmF0ZUludml0ZUNvZGUiLCJNb2RlcmF0aW9uTG9nU2VydmljZSIsIkFwaUVycm9yIiwibWV0YSIsInRhZ3MiLCJyZXF1aXJlQ3JlZGVudGlhbCIsInJlcXVpcmVNb2RlcmF0b3IiLCJraW5kIiwiZXJyb3JzIiwiaW52YWxpZERhdGVUaW1lIiwibWVzc2FnZSIsImNvZGUiLCJpZCIsInJlcyIsInR5cGUiLCJvcHRpb25hbCIsIm51bGxhYmxlIiwiaXRlbXMiLCJyZWYiLCJwYXJhbURlZiIsInByb3BlcnRpZXMiLCJjb3VudCIsIm1pbmltdW0iLCJtYXhpbXVtIiwiZGVmYXVsdCIsImV4cGlyZXNBdCIsInJlcXVpcmVkIiwicmVnaXN0cmF0aW9uVGlja2V0c1JlcG9zaXRvcnkiLCJpbnZpdGVDb2RlRW50aXR5U2VydmljZSIsImlkU2VydmljZSIsIm1vZGVyYXRpb25Mb2dTZXJ2aWNlIiwicHMiLCJtZSIsImlzTmFOIiwiRGF0ZSIsInBhcnNlIiwidGlja2V0c1Byb21pc2VzIiwiaSIsInB1c2giLCJpbnNlcnRPbmUiLCJnZW4iLCJjcmVhdGVkQnkiLCJjcmVhdGVkQnlJZCIsInRpY2tldHMiLCJQcm9taXNlIiwiYWxsIiwibG9nIiwiaW52aXRhdGlvbnMiLCJwYWNrTWFueSJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxNQUFNLEVBQUVDLFVBQVUsUUFBUSxpQkFBaUI7QUFDcEQsU0FBU0MsUUFBUSxRQUFRLDRCQUFnQztBQUV6RCxTQUFTQyx1QkFBdUIsUUFBUSwwREFBNkM7QUFDckYsU0FBU0MsU0FBUyxRQUFRLG1DQUFzQjtBQUNoRCxTQUFTQyxFQUFFLFFBQVEsK0JBQWtCO0FBQ3JDLFNBQVNDLGtCQUFrQixRQUFRLDhDQUFpQztBQUNwRSxTQUFTQyxvQkFBb0IsUUFBUSw4Q0FBaUM7QUFDdEUsU0FBU0MsUUFBUSxRQUFRLG9CQUFvQjtBQUU3QyxPQUFPLE1BQU1DLE9BQU87SUFDbkJDLE1BQU07UUFBQztLQUFRO0lBRWZDLG1CQUFtQjtJQUNuQkMsa0JBQWtCO0lBQ2xCQyxNQUFNO0lBRU5DLFFBQVE7UUFDUEMsaUJBQWlCO1lBQ2hCQyxTQUFTO1lBQ1RDLE1BQU07WUFDTkMsSUFBSTtRQUNMO0lBQ0Q7SUFFQUMsS0FBSztRQUNKQyxNQUFNO1FBQ05DLFVBQVU7UUFBT0MsVUFBVTtRQUMzQkMsT0FBTztZQUNOSCxNQUFNO1lBQ05DLFVBQVU7WUFBT0MsVUFBVTtZQUMzQkUsS0FBSztRQUNOO0lBQ0Q7QUFDRCxFQUFXO0FBRVgsT0FBTyxNQUFNQyxXQUFXO0lBQ3ZCTCxNQUFNO0lBQ05NLFlBQVk7UUFDWEMsT0FBTztZQUFFUCxNQUFNO1lBQVdRLFNBQVM7WUFBR0MsU0FBUztZQUFLQyxTQUFTO1FBQUU7UUFDL0RDLFdBQVc7WUFBRVgsTUFBTTtZQUFVRSxVQUFVO1FBQUs7SUFDN0M7SUFDQVUsVUFBVSxFQUFFO0FBQ2IsRUFBVztBQUdYLGVBQWUscUJBQWM5Qjs7Ozs7SUFDNUIsWUFDQyxBQUNRK0IsNkJBQTRELEVBRXBFLEFBQVFDLHVCQUFnRCxFQUN4RCxBQUFRQyxTQUFvQixFQUM1QixBQUFRQyxvQkFBMEMsQ0FDakQ7UUFDRCxLQUFLLENBQUMzQixNQUFNZ0IsVUFBVSxPQUFPWSxJQUFJQztZQUNoQyxJQUFJRCxHQUFHTixTQUFTLElBQUlRLE1BQU1DLEtBQUtDLEtBQUssQ0FBQ0osR0FBR04sU0FBUyxJQUFJO2dCQUNwRCxNQUFNLElBQUl2QixTQUFTQyxLQUFLSyxNQUFNLENBQUNDLGVBQWU7WUFDL0M7WUFFQSxNQUFNMkIsa0JBQWtCLEVBQUU7WUFFMUIsSUFBSyxJQUFJQyxJQUFJLEdBQUdBLElBQUlOLEdBQUdWLEtBQUssRUFBRWdCLElBQUs7Z0JBQ2xDRCxnQkFBZ0JFLElBQUksQ0FBQyxJQUFJLENBQUNYLDZCQUE2QixDQUFDWSxTQUFTLENBQUM7b0JBQ2pFM0IsSUFBSSxJQUFJLENBQUNpQixTQUFTLENBQUNXLEdBQUc7b0JBQ3RCQyxXQUFXVDtvQkFDWFUsYUFBYVYsR0FBR3BCLEVBQUU7b0JBQ2xCYSxXQUFXTSxHQUFHTixTQUFTLEdBQUcsSUFBSVMsS0FBS0gsR0FBR04sU0FBUyxJQUFJO29CQUNuRGQsTUFBTVg7Z0JBQ1A7WUFDRDtZQUVBLE1BQU0yQyxVQUFVLE1BQU1DLFFBQVFDLEdBQUcsQ0FBQ1Q7WUFFbEMsSUFBSSxDQUFDTixvQkFBb0IsQ0FBQ2dCLEdBQUcsQ0FBQ2QsSUFBSSxvQkFBb0I7Z0JBQ3JEZSxhQUFhSjtZQUNkO1lBRUEsT0FBTyxNQUFNLElBQUksQ0FBQ2YsdUJBQXVCLENBQUNvQixRQUFRLENBQUNMLFNBQVNYO1FBQzdELFNBOUJRTCxnQ0FBQUEsb0NBRUFDLDBCQUFBQSw4QkFDQUMsWUFBQUEsZ0JBQ0FDLHVCQUFBQTtJQTJCVDtBQUNEOzs7MkJBakNhSCJ9