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
import { QueryService } from "../../../../core/QueryService.js";
import { DI } from "../../../../di-symbols.js";
import { ModerationLogEntityService } from "../../../../core/entities/ModerationLogEntityService.js";
import { sqlLikeEscape } from "../../../../misc/sql-like-escape.js";
export const meta = {
    tags: [
        'admin'
    ],
    requireCredential: true,
    requireAdmin: true,
    kind: 'read:admin:show-moderation-log',
    res: {
        type: 'array',
        optional: false,
        nullable: false,
        items: {
            type: 'object',
            optional: false,
            nullable: false,
            properties: {
                id: {
                    type: 'string',
                    optional: false,
                    nullable: false,
                    format: 'id'
                },
                createdAt: {
                    type: 'string',
                    optional: false,
                    nullable: false,
                    format: 'date-time'
                },
                type: {
                    type: 'string',
                    optional: false,
                    nullable: false
                },
                info: {
                    type: 'object',
                    optional: false,
                    nullable: false
                },
                userId: {
                    type: 'string',
                    optional: false,
                    nullable: false,
                    format: 'id'
                },
                user: {
                    type: 'object',
                    optional: false,
                    nullable: false,
                    ref: 'UserDetailedNotMe'
                }
            }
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
            default: 10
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
        type: {
            type: 'string',
            nullable: true
        },
        userId: {
            type: 'string',
            format: 'misskey:id',
            nullable: true
        },
        search: {
            type: 'string',
            nullable: true
        }
    },
    required: []
};
export default class _class extends Endpoint {
    moderationLogsRepository;
    moderationLogEntityService;
    queryService;
    constructor(moderationLogsRepository, moderationLogEntityService, queryService){
        super(meta, paramDef, async (ps, me)=>{
            const query = this.queryService.makePaginationQuery(this.moderationLogsRepository.createQueryBuilder('log'), ps.sinceId, ps.untilId, ps.sinceDate, ps.untilDate);
            if (ps.type != null) {
                query.andWhere('log.type = :type', {
                    type: ps.type
                });
            }
            if (ps.userId != null) {
                query.andWhere('log.userId = :userId', {
                    userId: ps.userId
                });
            }
            if (ps.search != null) {
                const escapedSearch = sqlLikeEscape(ps.search);
                query.andWhere('log.info::text ILIKE :search', {
                    search: `%${escapedSearch}%`
                });
            }
            const logs = await query.limit(ps.limit).getMany();
            return await this.moderationLogEntityService.packMany(logs);
        }), this.moderationLogsRepository = moderationLogsRepository, this.moderationLogEntityService = moderationLogEntityService, this.queryService = queryService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.moderationLogsRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof ModerationLogsRepository === "undefined" ? Object : ModerationLogsRepository,
        typeof ModerationLogEntityService === "undefined" ? Object : ModerationLogEntityService,
        typeof QueryService === "undefined" ? Object : QueryService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9hZG1pbi9zaG93LW1vZGVyYXRpb24tbG9ncy50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0LCBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHsgRW5kcG9pbnQgfSBmcm9tICdAL3NlcnZlci9hcGkvZW5kcG9pbnQtYmFzZS5qcyc7XG5pbXBvcnQgdHlwZSB7IE1vZGVyYXRpb25Mb2dzUmVwb3NpdG9yeSB9IGZyb20gJ0AvbW9kZWxzL18uanMnO1xuaW1wb3J0IHsgUXVlcnlTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL1F1ZXJ5U2VydmljZS5qcyc7XG5pbXBvcnQgeyBESSB9IGZyb20gJ0AvZGktc3ltYm9scy5qcyc7XG5pbXBvcnQgeyBNb2RlcmF0aW9uTG9nRW50aXR5U2VydmljZSB9IGZyb20gJ0AvY29yZS9lbnRpdGllcy9Nb2RlcmF0aW9uTG9nRW50aXR5U2VydmljZS5qcyc7XG5pbXBvcnQgeyBzcWxMaWtlRXNjYXBlIH0gZnJvbSAnQC9taXNjL3NxbC1saWtlLWVzY2FwZS5qcyc7XG5cbmV4cG9ydCBjb25zdCBtZXRhID0ge1xuXHR0YWdzOiBbJ2FkbWluJ10sXG5cblx0cmVxdWlyZUNyZWRlbnRpYWw6IHRydWUsXG5cdHJlcXVpcmVBZG1pbjogdHJ1ZSxcblx0a2luZDogJ3JlYWQ6YWRtaW46c2hvdy1tb2RlcmF0aW9uLWxvZycsXG5cblx0cmVzOiB7XG5cdFx0dHlwZTogJ2FycmF5Jyxcblx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRpdGVtczoge1xuXHRcdFx0dHlwZTogJ29iamVjdCcsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdHByb3BlcnRpZXM6IHtcblx0XHRcdFx0aWQ6IHtcblx0XHRcdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdFx0XHRmb3JtYXQ6ICdpZCcsXG5cdFx0XHRcdH0sXG5cdFx0XHRcdGNyZWF0ZWRBdDoge1xuXHRcdFx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0XHRcdGZvcm1hdDogJ2RhdGUtdGltZScsXG5cdFx0XHRcdH0sXG5cdFx0XHRcdHR5cGU6IHtcblx0XHRcdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdFx0fSxcblx0XHRcdFx0aW5mbzoge1xuXHRcdFx0XHRcdHR5cGU6ICdvYmplY3QnLFxuXHRcdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0XHR9LFxuXHRcdFx0XHR1c2VySWQ6IHtcblx0XHRcdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdFx0XHRmb3JtYXQ6ICdpZCcsXG5cdFx0XHRcdH0sXG5cdFx0XHRcdHVzZXI6IHtcblx0XHRcdFx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRcdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdFx0XHRyZWY6ICdVc2VyRGV0YWlsZWROb3RNZScsXG5cdFx0XHRcdH0sXG5cdFx0XHR9LFxuXHRcdH0sXG5cdH0sXG59IGFzIGNvbnN0O1xuXG5leHBvcnQgY29uc3QgcGFyYW1EZWYgPSB7XG5cdHR5cGU6ICdvYmplY3QnLFxuXHRwcm9wZXJ0aWVzOiB7XG5cdFx0bGltaXQ6IHsgdHlwZTogJ2ludGVnZXInLCBtaW5pbXVtOiAxLCBtYXhpbXVtOiAxMDAsIGRlZmF1bHQ6IDEwIH0sXG5cdFx0c2luY2VJZDogeyB0eXBlOiAnc3RyaW5nJywgZm9ybWF0OiAnbWlzc2tleTppZCcgfSxcblx0XHR1bnRpbElkOiB7IHR5cGU6ICdzdHJpbmcnLCBmb3JtYXQ6ICdtaXNza2V5OmlkJyB9LFxuXHRcdHNpbmNlRGF0ZTogeyB0eXBlOiAnaW50ZWdlcicgfSxcblx0XHR1bnRpbERhdGU6IHsgdHlwZTogJ2ludGVnZXInIH0sXG5cdFx0dHlwZTogeyB0eXBlOiAnc3RyaW5nJywgbnVsbGFibGU6IHRydWUgfSxcblx0XHR1c2VySWQ6IHsgdHlwZTogJ3N0cmluZycsIGZvcm1hdDogJ21pc3NrZXk6aWQnLCBudWxsYWJsZTogdHJ1ZSB9LFxuXHRcdHNlYXJjaDogeyB0eXBlOiAnc3RyaW5nJywgbnVsbGFibGU6IHRydWUgfSxcblx0fSxcblx0cmVxdWlyZWQ6IFtdLFxufSBhcyBjb25zdDtcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGRlZmF1bHQgY2xhc3MgZXh0ZW5kcyBFbmRwb2ludDx0eXBlb2YgbWV0YSwgdHlwZW9mIHBhcmFtRGVmPiB7IC8vIGVzbGludC1kaXNhYmxlLWxpbmUgaW1wb3J0L25vLWRlZmF1bHQtZXhwb3J0XG5cdGNvbnN0cnVjdG9yKFxuXHRcdEBJbmplY3QoREkubW9kZXJhdGlvbkxvZ3NSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgbW9kZXJhdGlvbkxvZ3NSZXBvc2l0b3J5OiBNb2RlcmF0aW9uTG9nc1JlcG9zaXRvcnksXG5cblx0XHRwcml2YXRlIG1vZGVyYXRpb25Mb2dFbnRpdHlTZXJ2aWNlOiBNb2RlcmF0aW9uTG9nRW50aXR5U2VydmljZSxcblx0XHRwcml2YXRlIHF1ZXJ5U2VydmljZTogUXVlcnlTZXJ2aWNlLFxuXHQpIHtcblx0XHRzdXBlcihtZXRhLCBwYXJhbURlZiwgYXN5bmMgKHBzLCBtZSkgPT4ge1xuXHRcdFx0Y29uc3QgcXVlcnkgPSB0aGlzLnF1ZXJ5U2VydmljZS5tYWtlUGFnaW5hdGlvblF1ZXJ5KHRoaXMubW9kZXJhdGlvbkxvZ3NSZXBvc2l0b3J5LmNyZWF0ZVF1ZXJ5QnVpbGRlcignbG9nJyksIHBzLnNpbmNlSWQsIHBzLnVudGlsSWQsIHBzLnNpbmNlRGF0ZSwgcHMudW50aWxEYXRlKTtcblxuXHRcdFx0aWYgKHBzLnR5cGUgIT0gbnVsbCkge1xuXHRcdFx0XHRxdWVyeS5hbmRXaGVyZSgnbG9nLnR5cGUgPSA6dHlwZScsIHsgdHlwZTogcHMudHlwZSB9KTtcblx0XHRcdH1cblxuXHRcdFx0aWYgKHBzLnVzZXJJZCAhPSBudWxsKSB7XG5cdFx0XHRcdHF1ZXJ5LmFuZFdoZXJlKCdsb2cudXNlcklkID0gOnVzZXJJZCcsIHsgdXNlcklkOiBwcy51c2VySWQgfSk7XG5cdFx0XHR9XG5cblx0XHRcdGlmIChwcy5zZWFyY2ggIT0gbnVsbCkge1xuXHRcdFx0XHRjb25zdCBlc2NhcGVkU2VhcmNoID0gc3FsTGlrZUVzY2FwZShwcy5zZWFyY2gpO1xuXHRcdFx0XHRxdWVyeS5hbmRXaGVyZSgnbG9nLmluZm86OnRleHQgSUxJS0UgOnNlYXJjaCcsIHsgc2VhcmNoOiBgJSR7ZXNjYXBlZFNlYXJjaH0lYCB9KTtcblx0XHRcdH1cblxuXHRcdFx0Y29uc3QgbG9ncyA9IGF3YWl0IHF1ZXJ5LmxpbWl0KHBzLmxpbWl0KS5nZXRNYW55KCk7XG5cblx0XHRcdHJldHVybiBhd2FpdCB0aGlzLm1vZGVyYXRpb25Mb2dFbnRpdHlTZXJ2aWNlLnBhY2tNYW55KGxvZ3MpO1xuXHRcdH0pO1xuXHR9XG59XG4iXSwibmFtZXMiOlsiSW5qZWN0IiwiSW5qZWN0YWJsZSIsIkVuZHBvaW50IiwiUXVlcnlTZXJ2aWNlIiwiREkiLCJNb2RlcmF0aW9uTG9nRW50aXR5U2VydmljZSIsInNxbExpa2VFc2NhcGUiLCJtZXRhIiwidGFncyIsInJlcXVpcmVDcmVkZW50aWFsIiwicmVxdWlyZUFkbWluIiwia2luZCIsInJlcyIsInR5cGUiLCJvcHRpb25hbCIsIm51bGxhYmxlIiwiaXRlbXMiLCJwcm9wZXJ0aWVzIiwiaWQiLCJmb3JtYXQiLCJjcmVhdGVkQXQiLCJpbmZvIiwidXNlcklkIiwidXNlciIsInJlZiIsInBhcmFtRGVmIiwibGltaXQiLCJtaW5pbXVtIiwibWF4aW11bSIsImRlZmF1bHQiLCJzaW5jZUlkIiwidW50aWxJZCIsInNpbmNlRGF0ZSIsInVudGlsRGF0ZSIsInNlYXJjaCIsInJlcXVpcmVkIiwibW9kZXJhdGlvbkxvZ3NSZXBvc2l0b3J5IiwibW9kZXJhdGlvbkxvZ0VudGl0eVNlcnZpY2UiLCJxdWVyeVNlcnZpY2UiLCJwcyIsIm1lIiwicXVlcnkiLCJtYWtlUGFnaW5hdGlvblF1ZXJ5IiwiY3JlYXRlUXVlcnlCdWlsZGVyIiwiYW5kV2hlcmUiLCJlc2NhcGVkU2VhcmNoIiwibG9ncyIsImdldE1hbnkiLCJwYWNrTWFueSJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxNQUFNLEVBQUVDLFVBQVUsUUFBUSxpQkFBaUI7QUFDcEQsU0FBU0MsUUFBUSxRQUFRLHlCQUFnQztBQUV6RCxTQUFTQyxZQUFZLFFBQVEsbUNBQXlCO0FBQ3RELFNBQVNDLEVBQUUsUUFBUSw0QkFBa0I7QUFDckMsU0FBU0MsMEJBQTBCLFFBQVEsMERBQWdEO0FBQzNGLFNBQVNDLGFBQWEsUUFBUSxzQ0FBNEI7QUFFMUQsT0FBTyxNQUFNQyxPQUFPO0lBQ25CQyxNQUFNO1FBQUM7S0FBUTtJQUVmQyxtQkFBbUI7SUFDbkJDLGNBQWM7SUFDZEMsTUFBTTtJQUVOQyxLQUFLO1FBQ0pDLE1BQU07UUFDTkMsVUFBVTtRQUFPQyxVQUFVO1FBQzNCQyxPQUFPO1lBQ05ILE1BQU07WUFDTkMsVUFBVTtZQUFPQyxVQUFVO1lBQzNCRSxZQUFZO2dCQUNYQyxJQUFJO29CQUNITCxNQUFNO29CQUNOQyxVQUFVO29CQUFPQyxVQUFVO29CQUMzQkksUUFBUTtnQkFDVDtnQkFDQUMsV0FBVztvQkFDVlAsTUFBTTtvQkFDTkMsVUFBVTtvQkFBT0Ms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