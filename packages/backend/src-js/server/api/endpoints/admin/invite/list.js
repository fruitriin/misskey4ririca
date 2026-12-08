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
import { DI } from "../../../../../di-symbols.js";
export const meta = {
    tags: [
        'admin'
    ],
    requireCredential: true,
    requireModerator: true,
    kind: 'read:admin:invite-codes',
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
        limit: {
            type: 'integer',
            minimum: 1,
            maximum: 100,
            default: 30
        },
        offset: {
            type: 'integer',
            default: 0
        },
        type: {
            type: 'string',
            enum: [
                'unused',
                'used',
                'expired',
                'all'
            ],
            default: 'all'
        },
        sort: {
            type: 'string',
            enum: [
                '+createdAt',
                '-createdAt',
                '+usedAt',
                '-usedAt'
            ]
        }
    },
    required: []
};
export default class _class extends Endpoint {
    registrationTicketsRepository;
    inviteCodeEntityService;
    constructor(registrationTicketsRepository, inviteCodeEntityService){
        super(meta, paramDef, async (ps, me)=>{
            const query = this.registrationTicketsRepository.createQueryBuilder('ticket').leftJoinAndSelect('ticket.createdBy', 'createdBy').leftJoinAndSelect('ticket.usedBy', 'usedBy');
            switch(ps.type){
                case 'unused':
                    query.andWhere('ticket.usedBy IS NULL');
                    break;
                case 'used':
                    query.andWhere('ticket.usedBy IS NOT NULL');
                    break;
                case 'expired':
                    query.andWhere('ticket.expiresAt < :now', {
                        now: new Date()
                    });
                    break;
            }
            switch(ps.sort){
                case '+createdAt':
                    query.orderBy('ticket.id', 'DESC');
                    break;
                case '-createdAt':
                    query.orderBy('ticket.id', 'ASC');
                    break;
                case '+usedAt':
                    query.orderBy('ticket.usedAt', 'DESC', 'NULLS LAST');
                    break;
                case '-usedAt':
                    query.orderBy('ticket.usedAt', 'ASC', 'NULLS FIRST');
                    break;
                default:
                    query.orderBy('ticket.id', 'DESC');
                    break;
            }
            query.limit(ps.limit);
            query.offset(ps.offset);
            const tickets = await query.getMany();
            return await this.inviteCodeEntityService.packMany(tickets, me);
        }), this.registrationTicketsRepository = registrationTicketsRepository, this.inviteCodeEntityService = inviteCodeEntityService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.registrationTicketsRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof RegistrationTicketsRepository === "undefined" ? Object : RegistrationTicketsRepository,
        typeof InviteCodeEntityService === "undefined" ? Object : InviteCodeEntityService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9hZG1pbi9pbnZpdGUvbGlzdC50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0LCBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHsgRW5kcG9pbnQgfSBmcm9tICdAL3NlcnZlci9hcGkvZW5kcG9pbnQtYmFzZS5qcyc7XG5pbXBvcnQgdHlwZSB7IFJlZ2lzdHJhdGlvblRpY2tldHNSZXBvc2l0b3J5IH0gZnJvbSAnQC9tb2RlbHMvXy5qcyc7XG5pbXBvcnQgeyBJbnZpdGVDb2RlRW50aXR5U2VydmljZSB9IGZyb20gJ0AvY29yZS9lbnRpdGllcy9JbnZpdGVDb2RlRW50aXR5U2VydmljZS5qcyc7XG5pbXBvcnQgeyBESSB9IGZyb20gJ0AvZGktc3ltYm9scy5qcyc7XG5cbmV4cG9ydCBjb25zdCBtZXRhID0ge1xuXHR0YWdzOiBbJ2FkbWluJ10sXG5cblx0cmVxdWlyZUNyZWRlbnRpYWw6IHRydWUsXG5cdHJlcXVpcmVNb2RlcmF0b3I6IHRydWUsXG5cdGtpbmQ6ICdyZWFkOmFkbWluOmludml0ZS1jb2RlcycsXG5cblx0cmVzOiB7XG5cdFx0dHlwZTogJ2FycmF5Jyxcblx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRpdGVtczoge1xuXHRcdFx0dHlwZTogJ29iamVjdCcsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdHJlZjogJ0ludml0ZUNvZGUnLFxuXHRcdH0sXG5cdH0sXG59IGFzIGNvbnN0O1xuXG5leHBvcnQgY29uc3QgcGFyYW1EZWYgPSB7XG5cdHR5cGU6ICdvYmplY3QnLFxuXHRwcm9wZXJ0aWVzOiB7XG5cdFx0bGltaXQ6IHsgdHlwZTogJ2ludGVnZXInLCBtaW5pbXVtOiAxLCBtYXhpbXVtOiAxMDAsIGRlZmF1bHQ6IDMwIH0sXG5cdFx0b2Zmc2V0OiB7IHR5cGU6ICdpbnRlZ2VyJywgZGVmYXVsdDogMCB9LFxuXHRcdHR5cGU6IHsgdHlwZTogJ3N0cmluZycsIGVudW06IFsndW51c2VkJywgJ3VzZWQnLCAnZXhwaXJlZCcsICdhbGwnXSwgZGVmYXVsdDogJ2FsbCcgfSxcblx0XHRzb3J0OiB7IHR5cGU6ICdzdHJpbmcnLCBlbnVtOiBbJytjcmVhdGVkQXQnLCAnLWNyZWF0ZWRBdCcsICcrdXNlZEF0JywgJy11c2VkQXQnXSB9LFxuXHR9LFxuXHRyZXF1aXJlZDogW10sXG59IGFzIGNvbnN0O1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgZGVmYXVsdCBjbGFzcyBleHRlbmRzIEVuZHBvaW50PHR5cGVvZiBtZXRhLCB0eXBlb2YgcGFyYW1EZWY+IHsgLy8gZXNsaW50LWRpc2FibGUtbGluZSBpbXBvcnQvbm8tZGVmYXVsdC1leHBvcnRcblx0Y29uc3RydWN0b3IoXG5cdFx0QEluamVjdChESS5yZWdpc3RyYXRpb25UaWNrZXRzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIHJlZ2lzdHJhdGlvblRpY2tldHNSZXBvc2l0b3J5OiBSZWdpc3RyYXRpb25UaWNrZXRzUmVwb3NpdG9yeSxcblxuXHRcdHByaXZhdGUgaW52aXRlQ29kZUVudGl0eVNlcnZpY2U6IEludml0ZUNvZGVFbnRpdHlTZXJ2aWNlLFxuXHQpIHtcblx0XHRzdXBlcihtZXRhLCBwYXJhbURlZiwgYXN5bmMgKHBzLCBtZSkgPT4ge1xuXHRcdFx0Y29uc3QgcXVlcnkgPSB0aGlzLnJlZ2lzdHJhdGlvblRpY2tldHNSZXBvc2l0b3J5LmNyZWF0ZVF1ZXJ5QnVpbGRlcigndGlja2V0Jylcblx0XHRcdFx0LmxlZnRKb2luQW5kU2VsZWN0KCd0aWNrZXQuY3JlYXRlZEJ5JywgJ2NyZWF0ZWRCeScpXG5cdFx0XHRcdC5sZWZ0Sm9pbkFuZFNlbGVjdCgndGlja2V0LnVzZWRCeScsICd1c2VkQnknKTtcblxuXHRcdFx0c3dpdGNoIChwcy50eXBlKSB7XG5cdFx0XHRcdGNhc2UgJ3VudXNlZCc6IHF1ZXJ5LmFuZFdoZXJlKCd0aWNrZXQudXNlZEJ5IElTIE5VTEwnKTsgYnJlYWs7XG5cdFx0XHRcdGNhc2UgJ3VzZWQnOiBxdWVyeS5hbmRXaGVyZSgndGlja2V0LnVzZWRCeSBJUyBOT1QgTlVMTCcpOyBicmVhaztcblx0XHRcdFx0Y2FzZSAnZXhwaXJlZCc6IHF1ZXJ5LmFuZFdoZXJlKCd0aWNrZXQuZXhwaXJlc0F0IDwgOm5vdycsIHsgbm93OiBuZXcgRGF0ZSgpIH0pOyBicmVhaztcblx0XHRcdH1cblxuXHRcdFx0c3dpdGNoIChwcy5zb3J0KSB7XG5cdFx0XHRcdGNhc2UgJytjcmVhdGVkQXQnOiBxdWVyeS5vcmRlckJ5KCd0aWNrZXQuaWQnLCAnREVTQycpOyBicmVhaztcblx0XHRcdFx0Y2FzZSAnLWNyZWF0ZWRBdCc6IHF1ZXJ5Lm9yZGVyQnkoJ3RpY2tldC5pZCcsICdBU0MnKTsgYnJlYWs7XG5cdFx0XHRcdGNhc2UgJyt1c2VkQXQnOiBxdWVyeS5vcmRlckJ5KCd0aWNrZXQudXNlZEF0JywgJ0RFU0MnLCAnTlVMTFMgTEFTVCcpOyBicmVhaztcblx0XHRcdFx0Y2FzZSAnLXVzZWRBdCc6IHF1ZXJ5Lm9yZGVyQnkoJ3RpY2tldC51c2VkQXQnLCAnQVNDJywgJ05VTExTIEZJUlNUJyk7IGJyZWFrO1xuXHRcdFx0XHRkZWZhdWx0OiBxdWVyeS5vcmRlckJ5KCd0aWNrZXQuaWQnLCAnREVTQycpOyBicmVhaztcblx0XHRcdH1cblxuXHRcdFx0cXVlcnkubGltaXQocHMubGltaXQpO1xuXHRcdFx0cXVlcnkub2Zmc2V0KHBzLm9mZnNldCk7XG5cblx0XHRcdGNvbnN0IHRpY2tldHMgPSBhd2FpdCBxdWVyeS5nZXRNYW55KCk7XG5cblx0XHRcdHJldHVybiBhd2FpdCB0aGlzLmludml0ZUNvZGVFbnRpdHlTZXJ2aWNlLnBhY2tNYW55KHRpY2tldHMsIG1lKTtcblx0XHR9KTtcblx0fVxufVxuIl0sIm5hbWVzIjpbIkluamVjdCIsIkluamVjdGFibGUiLCJFbmRwb2ludCIsIkludml0ZUNvZGVFbnRpdHlTZXJ2aWNlIiwiREkiLCJtZXRhIiwidGFncyIsInJlcXVpcmVDcmVkZW50aWFsIiwicmVxdWlyZU1vZGVyYXRvciIsImtpbmQiLCJyZXMiLCJ0eXBlIiwib3B0aW9uYWwiLCJudWxsYWJsZSIsIml0ZW1zIiwicmVmIiwicGFyYW1EZWYiLCJwcm9wZXJ0aWVzIiwibGltaXQiLCJtaW5pbXVtIiwibWF4aW11bSIsImRlZmF1bHQiLCJvZmZzZXQiLCJlbnVtIiwic29ydCIsInJlcXVpcmVkIiwicmVnaXN0cmF0aW9uVGlja2V0c1JlcG9zaXRvcnkiLCJpbnZpdGVDb2RlRW50aXR5U2VydmljZSIsInBzIiwibWUiLCJxdWVyeSIsImNyZWF0ZVF1ZXJ5QnVpbGRlciIsImxlZnRKb2luQW5kU2VsZWN0IiwiYW5kV2hlcmUiLCJub3ciLCJEYXRlIiwib3JkZXJCeSIsInRpY2tldHMiLCJnZXRNYW55IiwicGFja01hbnkiXSwibWFwcGluZ3MiOiI7Ozs7Ozs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBU0EsTUFBTSxFQUFFQyxVQUFVLFFBQVEsaUJBQWlCO0FBQ3BELFNBQVNDLFFBQVEsUUFBUSw0QkFBZ0M7QUFFekQsU0FBU0MsdUJBQXVCLFFBQVEsMERBQTZDO0FBQ3JGLFNBQVNDLEVBQUUsUUFBUSwrQkFBa0I7QUFFckMsT0FBTyxNQUFNQyxPQUFPO0lBQ25CQyxNQUFNO1FBQUM7S0FBUTtJQUVmQyxtQkFBbUI7SUFDbkJDLGtCQUFrQjtJQUNsQkMsTUFBTTtJQUVOQyxLQUFLO1FBQ0pDLE1BQU07UUFDTkMsVUFBVTtRQUFPQyxVQUFVO1FBQzNCQyxPQUFPO1lBQ05ILE1BQU07WUFDTkMsVUFBVTtZQUFPQyxVQUFVO1lBQzNCRSxLQUFLO1FBQ047SUFDRDtBQUNELEVBQVc7QUFFWCxPQUFPLE1BQU1DLFdBQVc7SUFDdkJMLE1BQU07SUFDTk0sWUFBWTtRQUNYQyxPQUFPO1lBQUVQLE1BQU07WUFBV1EsU0FBUztZQUFHQyxTQUFTO1lBQUtDLFNBQVM7UUFBRztRQUNoRUMsUUFBUTtZQUFFWCxNQUFNO1lBQVdVLFNBQVM7UUFBRTtRQUN0Q1YsTUFBTTtZQUFFQSxNQUFNO1lBQVVZLE1BQU07Z0JBQUM7Z0JBQVU7Z0JBQVE7Z0JBQVc7YUFBTTtZQUFFRixTQUFTO1FBQU07UUFDbkZHLE1BQU07WUFBRWIsTUFBTTtZQUFVWSxNQUFNO2dCQUFDO2dCQUFjO2dCQUFjO2dCQUFXO2FBQVU7UUFBQztJQUNsRjtJQUNBRSxVQUFVLEVBQUU7QUFDYixFQUFXO0FBR1gsZUFBZSxxQkFBY3ZCOzs7SUFDNUIsWUFDQyxBQUNRd0IsNkJBQTRELEVBRXBFLEFBQVFDLHVCQUFnRCxDQUN2RDtRQUNELEtBQUssQ0FBQ3RCLE1BQU1XLFVBQVUsT0FBT1ksSUFBSUM7WUFDaEMsTUFBTUMsUUFBUSxJQUFJLENBQUNKLDZCQUE2QixDQUFDSyxrQkFBa0IsQ0FBQyxVQUNsRUMsaUJBQWlCLENBQUMsb0JBQW9CLGFBQ3RDQSxpQkFBaUIsQ0FBQyxpQkFBaUI7WUFFckMsT0FBUUosR0FBR2pCLElBQUk7Z0JBQ2QsS0FBSztvQkFBVW1CLE1BQU1HLFFBQVEsQ0FBQztvQkFBMEI7Z0JBQ3hELEtBQUs7b0JBQVFILE1BQU1HLFFBQVEsQ0FBQztvQkFBOEI7Z0JBQzFELEtBQUs7b0JBQVdILE1BQU1HLFFBQVEsQ0FBQywyQkFBMkI7d0JBQUVDLEtBQUssSUFBSUM7b0JBQU87b0JBQUk7WUFDakY7WUFFQSxPQUFRUCxHQUFHSixJQUFJO2dCQUNkLEtBQUs7b0JBQWNNLE1BQU1NLE9BQU8sQ0FBQyxhQUFhO29CQUFTO2dCQUN2RCxLQUFLO29CQUFjTixNQUFNTSxPQUFPLENBQUMsYUFBYTtvQkFBUTtnQkFDdEQsS0FBSztvQkFBV04sTUFBTU0sT0FBTyxDQUFDLGlCQUFpQixRQUFRO29CQUFlO2dCQUN0RSxLQUFLO29CQUFXTixNQUFNTSxPQUFPLENBQUMsaUJBQWlCLE9BQU87b0JBQWdCO2dCQUN0RTtvQkFBU04sTUFBTU0sT0FBTyxDQUFDLGFBQWE7b0JBQVM7WUFDOUM7WUFFQU4sTUFBTVosS0FBSyxDQUFDVSxHQUFHVixLQUFLO1lBQ3BCWSxNQUFNUixNQUFNLENBQUNNLEdBQUdOLE1BQU07WUFFdEIsTUFBTWUsVUFBVSxNQUFNUCxNQUFNUSxPQUFPO1lBRW5DLE9BQU8sTUFBTSxJQUFJLENBQUNYLHVCQUF1QixDQUFDWSxRQUFRLENBQUNGLFNBQVNSO1FBQzdELFNBN0JRSCxnQ0FBQUEsb0NBRUFDLDBCQUFBQTtJQTRCVDtBQUNEOzs7MkJBaENhRCJ9