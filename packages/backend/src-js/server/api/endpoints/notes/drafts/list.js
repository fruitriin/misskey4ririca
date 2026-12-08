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
import { DI } from "../../../../../di-symbols.js";
import { QueryService } from "../../../../../core/QueryService.js";
import { NoteDraftEntityService } from "../../../../../core/entities/NoteDraftEntityService.js";
export const meta = {
    tags: [
        'notes',
        'drafts'
    ],
    requireCredential: true,
    prohibitMoved: true,
    kind: 'read:account',
    res: {
        type: 'array',
        optional: false,
        nullable: false,
        items: {
            type: 'object',
            optional: false,
            nullable: false,
            ref: 'NoteDraft'
        }
    },
    errors: {}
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
        sinceId: {
            type: 'string',
            format: 'misskey:id'
        },
        untilId: {
            type: 'string',
            format: 'misskey:id'
        },
        sinceDate: {
            type: 'integer'
        },
        untilDate: {
            type: 'integer'
        },
        scheduled: {
            type: 'boolean',
            nullable: true
        }
    },
    required: []
};
export default class _class extends Endpoint {
    noteDraftsRepository;
    queryService;
    noteDraftEntityService;
    constructor(noteDraftsRepository, queryService, noteDraftEntityService){
        super(meta, paramDef, async (ps, me)=>{
            const query = this.queryService.makePaginationQuery(this.noteDraftsRepository.createQueryBuilder('drafts'), ps.sinceId, ps.untilId, ps.sinceDate, ps.untilDate).andWhere('drafts.userId = :meId', {
                meId: me.id
            });
            if (ps.scheduled === true) {
                query.andWhere('drafts.isActuallyScheduled = true');
            } else if (ps.scheduled === false) {
                query.andWhere('drafts.isActuallyScheduled = false');
            }
            const drafts = await query.limit(ps.limit).getMany();
            return await this.noteDraftEntityService.packMany(drafts, me);
        }), this.noteDraftsRepository = noteDraftsRepository, this.queryService = queryService, this.noteDraftEntityService = noteDraftEntityService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.noteDraftsRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof NoteDraftsRepository === "undefined" ? Object : NoteDraftsRepository,
        typeof QueryService === "undefined" ? Object : QueryService,
        typeof NoteDraftEntityService === "undefined" ? Object : NoteDraftEntityService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9ub3Rlcy9kcmFmdHMvbGlzdC50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0LCBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHsgRW5kcG9pbnQgfSBmcm9tICdAL3NlcnZlci9hcGkvZW5kcG9pbnQtYmFzZS5qcyc7XG5pbXBvcnQgdHlwZSB7IE1pTm90ZURyYWZ0LCBOb3RlRHJhZnRzUmVwb3NpdG9yeSB9IGZyb20gJ0AvbW9kZWxzL18uanMnO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuaW1wb3J0IHsgUXVlcnlTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL1F1ZXJ5U2VydmljZS5qcyc7XG5pbXBvcnQgeyBOb3RlRHJhZnRFbnRpdHlTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL2VudGl0aWVzL05vdGVEcmFmdEVudGl0eVNlcnZpY2UuanMnO1xuXG5leHBvcnQgY29uc3QgbWV0YSA9IHtcblx0dGFnczogWydub3RlcycsICdkcmFmdHMnXSxcblxuXHRyZXF1aXJlQ3JlZGVudGlhbDogdHJ1ZSxcblxuXHRwcm9oaWJpdE1vdmVkOiB0cnVlLFxuXG5cdGtpbmQ6ICdyZWFkOmFjY291bnQnLFxuXG5cdHJlczoge1xuXHRcdHR5cGU6ICdhcnJheScsXG5cdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0aXRlbXM6IHtcblx0XHRcdHR5cGU6ICdvYmplY3QnLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRyZWY6ICdOb3RlRHJhZnQnLFxuXHRcdH0sXG5cdH0sXG5cblx0ZXJyb3JzOiB7XG5cdH0sXG59IGFzIGNvbnN0O1xuXG5leHBvcnQgY29uc3QgcGFyYW1EZWYgPSB7XG5cdHR5cGU6ICdvYmplY3QnLFxuXHRwcm9wZXJ0aWVzOiB7XG5cdFx0bGltaXQ6IHsgdHlwZTogJ2ludGVnZXInLCBtaW5pbXVtOiAxLCBtYXhpbXVtOiAxMDAsIGRlZmF1bHQ6IDMwIH0sXG5cdFx0c2luY2VJZDogeyB0eXBlOiAnc3RyaW5nJywgZm9ybWF0OiAnbWlzc2tleTppZCcgfSxcblx0XHR1bnRpbElkOiB7IHR5cGU6ICdzdHJpbmcnLCBmb3JtYXQ6ICdtaXNza2V5OmlkJyB9LFxuXHRcdHNpbmNlRGF0ZTogeyB0eXBlOiAnaW50ZWdlcicgfSxcblx0XHR1bnRpbERhdGU6IHsgdHlwZTogJ2ludGVnZXInIH0sXG5cdFx0c2NoZWR1bGVkOiB7IHR5cGU6ICdib29sZWFuJywgbnVsbGFibGU6IHRydWUgfSxcblx0fSxcblx0cmVxdWlyZWQ6IFtdLFxufSBhcyBjb25zdDtcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGRlZmF1bHQgY2xhc3MgZXh0ZW5kcyBFbmRwb2ludDx0eXBlb2YgbWV0YSwgdHlwZW9mIHBhcmFtRGVmPiB7IC8vIGVzbGludC1kaXNhYmxlLWxpbmUgaW1wb3J0L25vLWRlZmF1bHQtZXhwb3J0XG5cdGNvbnN0cnVjdG9yKFxuXHRcdEBJbmplY3QoREkubm90ZURyYWZ0c1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSBub3RlRHJhZnRzUmVwb3NpdG9yeTogTm90ZURyYWZ0c1JlcG9zaXRvcnksXG5cblx0XHRwcml2YXRlIHF1ZXJ5U2VydmljZTogUXVlcnlTZXJ2aWNlLFxuXHRcdHByaXZhdGUgbm90ZURyYWZ0RW50aXR5U2VydmljZTogTm90ZURyYWZ0RW50aXR5U2VydmljZSxcblx0KSB7XG5cdFx0c3VwZXIobWV0YSwgcGFyYW1EZWYsIGFzeW5jIChwcywgbWUpID0+IHtcblx0XHRcdGNvbnN0IHF1ZXJ5ID0gdGhpcy5xdWVyeVNlcnZpY2UubWFrZVBhZ2luYXRpb25RdWVyeTxNaU5vdGVEcmFmdD4odGhpcy5ub3RlRHJhZnRzUmVwb3NpdG9yeS5jcmVhdGVRdWVyeUJ1aWxkZXIoJ2RyYWZ0cycpLCBwcy5zaW5jZUlkLCBwcy51bnRpbElkLCBwcy5zaW5jZURhdGUsIHBzLnVudGlsRGF0ZSlcblx0XHRcdFx0LmFuZFdoZXJlKCdkcmFmdHMudXNlcklkID0gOm1lSWQnLCB7IG1lSWQ6IG1lLmlkIH0pO1xuXG5cdFx0XHRpZiAocHMuc2NoZWR1bGVkID09PSB0cnVlKSB7XG5cdFx0XHRcdHF1ZXJ5LmFuZFdoZXJlKCdkcmFmdHMuaXNBY3R1YWxseVNjaGVkdWxlZCA9IHRydWUnKTtcblx0XHRcdH0gZWxzZSBpZiAocHMuc2NoZWR1bGVkID09PSBmYWxzZSkge1xuXHRcdFx0XHRxdWVyeS5hbmRXaGVyZSgnZHJhZnRzLmlzQWN0dWFsbHlTY2hlZHVsZWQgPSBmYWxzZScpO1xuXHRcdFx0fVxuXG5cdFx0XHRjb25zdCBkcmFmdHMgPSBhd2FpdCBxdWVyeVxuXHRcdFx0XHQubGltaXQocHMubGltaXQpXG5cdFx0XHRcdC5nZXRNYW55KCk7XG5cblx0XHRcdHJldHVybiBhd2FpdCB0aGlzLm5vdGVEcmFmdEVudGl0eVNlcnZpY2UucGFja01hbnkoZHJhZnRzLCBtZSk7XG5cdFx0fSk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJJbmplY3QiLCJJbmplY3RhYmxlIiwiRW5kcG9pbnQiLCJESSIsIlF1ZXJ5U2VydmljZSIsIk5vdGVEcmFmdEVudGl0eVNlcnZpY2UiLCJtZXRhIiwidGFncyIsInJlcXVpcmVDcmVkZW50aWFsIiwicHJvaGliaXRNb3ZlZCIsImtpbmQiLCJyZXMiLCJ0eXBlIiwib3B0aW9uYWwiLCJudWxsYWJsZSIsIml0ZW1zIiwicmVmIiwiZXJyb3JzIiwicGFyYW1EZWYiLCJwcm9wZXJ0aWVzIiwibGltaXQiLCJtaW5pbXVtIiwibWF4aW11bSIsImRlZmF1bHQiLCJzaW5jZUlkIiwiZm9ybWF0IiwidW50aWxJZCIsInNpbmNlRGF0ZSIsInVudGlsRGF0ZSIsInNjaGVkdWxlZCIsInJlcXVpcmVkIiwibm90ZURyYWZ0c1JlcG9zaXRvcnkiLCJxdWVyeVNlcnZpY2UiLCJub3RlRHJhZnRFbnRpdHlTZXJ2aWNlIiwicHMiLCJtZSIsInF1ZXJ5IiwibWFrZVBhZ2luYXRpb25RdWVyeSIsImNyZWF0ZVF1ZXJ5QnVpbGRlciIsImFuZFdoZXJlIiwibWVJZCIsImlkIiwiZHJhZnRzIiwiZ2V0TWFueSIsInBhY2tNYW55Il0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLE1BQU0sRUFBRUMsVUFBVSxRQUFRLGlCQUFpQjtBQUNwRCxTQUFTQyxRQUFRLFFBQVEsNEJBQWdDO0FBRXpELFNBQVNDLEVBQUUsUUFBUSwrQkFBa0I7QUFDckMsU0FBU0MsWUFBWSxRQUFRLHNDQUF5QjtBQUN0RCxTQUFTQyxzQkFBc0IsUUFBUSx5REFBNEM7QUFFbkYsT0FBTyxNQUFNQyxPQUFPO0lBQ25CQyxNQUFNO1FBQUM7UUFBUztLQUFTO0lBRXpCQyxtQkFBbUI7SUFFbkJDLGVBQWU7SUFFZkMsTUFBTTtJQUVOQyxLQUFLO1FBQ0pDLE1BQU07UUFDTkMsVUFBVTtRQUFPQyxVQUFVO1FBQzNCQyxPQUFPO1lBQ05ILE1BQU07WUFDTkMsVUFBVTtZQUFPQyxVQUFVO1lBQzNCRSxLQUFLO1FBQ047SUFDRDtJQUVBQyxRQUFRLENBQ1I7QUFDRCxFQUFXO0FBRVgsT0FBTyxNQUFNQyxXQUFXO0lBQ3ZCTixNQUFNO0lBQ05PLFlBQVk7UUFDWEMsT0FBTztZQUFFUixNQUFNO1lBQVdTLFNBQVM7WUFBR0MsU0FBUztZQUFLQyxTQUFTO1FBQUc7UUFDaEVDLFNBQVM7WUFBRVosTUFBTTtZQUFVYSxRQUFRO1FBQWE7UUFDaERDLFNBQVM7WUFBRWQsTUFBTTtZQUFVYSxRQUFRO1FBQWE7UUFDaERFLFdBQVc7WUFBRWYsTUFBTTtRQUFVO1FBQzdCZ0IsV0FBVztZQUFFaEIsTUFBTTtRQUFVO1FBQzdCaUIsV0FBVztZQUFFakIsTUFBTTtZQUFXRSxVQUFVO1FBQUs7SUFDOUM7SUFDQWdCLFVBQVUsRUFBRTtBQUNiLEVBQVc7QUFHWCxlQUFlLHFCQUFjNUI7Ozs7SUFDNUIsWUFDQyxBQUNRNkIsb0JBQTBDLEVBRWxELEFBQVFDLFlBQTBCLEVBQ2xDLEFBQVFDLHNCQUE4QyxDQUNyRDtRQUNELEtBQUssQ0FBQzNCLE1BQU1ZLFVBQVUsT0FBT2dCLElBQUlDO1lBQ2hDLE1BQU1DLFFBQVEsSUFBSSxDQUFDSixZQUFZLENBQUNLLG1CQUFtQixDQUFjLElBQUksQ0FBQ04sb0JBQW9CLENBQUNPLGtCQUFrQixDQUFDLFdBQVdKLEdBQUdWLE9BQU8sRUFBRVUsR0FBR1IsT0FBTyxFQUFFUSxHQUFHUCxTQUFTLEVBQUVPLEdBQUdOLFNBQVMsRUFDektXLFFBQVEsQ0FBQyx5QkFBeUI7Z0JBQUVDLE1BQU1MLEdBQUdNLEVBQUU7WUFBQztZQUVsRCxJQUFJUCxHQUFHTCxTQUFTLEtBQUssTUFBTTtnQkFDMUJPLE1BQU1HLFFBQVEsQ0FBQztZQUNoQixPQUFPLElBQUlMLEdBQUdMLFNBQVMsS0FBSyxPQUFPO2dCQUNsQ08sTUFBTUcsUUFBUSxDQUFDO1lBQ2hCO1lBRUEsTUFBTUcsU0FBUyxNQUFNTixNQUNuQmhCLEtBQUssQ0FBQ2MsR0FBR2QsS0FBSyxFQUNkdUIsT0FBTztZQUVULE9BQU8sTUFBTSxJQUFJLENBQUNWLHNCQUFzQixDQUFDVyxRQUFRLENBQUNGLFFBQVFQO1FBQzNELFNBcEJRSix1QkFBQUEsMkJBRUFDLGVBQUFBLG1CQUNBQyx5QkFBQUE7SUFrQlQ7QUFDRDs7OzJCQXZCYUYifQ==