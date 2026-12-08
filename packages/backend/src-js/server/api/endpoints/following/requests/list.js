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
import { QueryService } from "../../../../../core/QueryService.js";
import { FollowRequestEntityService } from "../../../../../core/entities/FollowRequestEntityService.js";
import { DI } from "../../../../../di-symbols.js";
export const meta = {
    tags: [
        'following',
        'account'
    ],
    requireCredential: true,
    kind: 'read:following',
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
                follower: {
                    type: 'object',
                    optional: false,
                    nullable: false,
                    ref: 'UserLite'
                },
                followee: {
                    type: 'object',
                    optional: false,
                    nullable: false,
                    ref: 'UserLite'
                }
            }
        }
    }
};
export const paramDef = {
    type: 'object',
    properties: {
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
        limit: {
            type: 'integer',
            minimum: 1,
            maximum: 100,
            default: 10
        }
    },
    required: []
};
export default class _class extends Endpoint {
    followRequestsRepository;
    followRequestEntityService;
    queryService;
    constructor(followRequestsRepository, followRequestEntityService, queryService){
        super(meta, paramDef, async (ps, me)=>{
            const query = this.queryService.makePaginationQuery(this.followRequestsRepository.createQueryBuilder('request'), ps.sinceId, ps.untilId, ps.sinceDate, ps.untilDate).andWhere('request.followeeId = :meId', {
                meId: me.id
            });
            const requests = await query.limit(ps.limit).getMany();
            return await this.followRequestEntityService.packMany(requests, me);
        }), this.followRequestsRepository = followRequestsRepository, this.followRequestEntityService = followRequestEntityService, this.queryService = queryService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.followRequestsRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof FollowRequestsRepository === "undefined" ? Object : FollowRequestsRepository,
        typeof FollowRequestEntityService === "undefined" ? Object : FollowRequestEntityService,
        typeof QueryService === "undefined" ? Object : QueryService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9mb2xsb3dpbmcvcmVxdWVzdHMvbGlzdC50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0LCBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHsgRW5kcG9pbnQgfSBmcm9tICdAL3NlcnZlci9hcGkvZW5kcG9pbnQtYmFzZS5qcyc7XG5pbXBvcnQgeyBRdWVyeVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvUXVlcnlTZXJ2aWNlLmpzJztcbmltcG9ydCB0eXBlIHsgRm9sbG93UmVxdWVzdHNSZXBvc2l0b3J5IH0gZnJvbSAnQC9tb2RlbHMvXy5qcyc7XG5pbXBvcnQgeyBGb2xsb3dSZXF1ZXN0RW50aXR5U2VydmljZSB9IGZyb20gJ0AvY29yZS9lbnRpdGllcy9Gb2xsb3dSZXF1ZXN0RW50aXR5U2VydmljZS5qcyc7XG5pbXBvcnQgeyBESSB9IGZyb20gJ0AvZGktc3ltYm9scy5qcyc7XG5cbmV4cG9ydCBjb25zdCBtZXRhID0ge1xuXHR0YWdzOiBbJ2ZvbGxvd2luZycsICdhY2NvdW50J10sXG5cblx0cmVxdWlyZUNyZWRlbnRpYWw6IHRydWUsXG5cblx0a2luZDogJ3JlYWQ6Zm9sbG93aW5nJyxcblxuXHRyZXM6IHtcblx0XHR0eXBlOiAnYXJyYXknLFxuXHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdGl0ZW1zOiB7XG5cdFx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0cHJvcGVydGllczoge1xuXHRcdFx0XHRpZDoge1xuXHRcdFx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0XHRcdGZvcm1hdDogJ2lkJyxcblx0XHRcdFx0fSxcblx0XHRcdFx0Zm9sbG93ZXI6IHtcblx0XHRcdFx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRcdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdFx0XHRyZWY6ICdVc2VyTGl0ZScsXG5cdFx0XHRcdH0sXG5cdFx0XHRcdGZvbGxvd2VlOiB7XG5cdFx0XHRcdFx0dHlwZTogJ29iamVjdCcsXG5cdFx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRcdFx0cmVmOiAnVXNlckxpdGUnLFxuXHRcdFx0XHR9LFxuXHRcdFx0fSxcblx0XHR9LFxuXHR9LFxufSBhcyBjb25zdDtcblxuZXhwb3J0IGNvbnN0IHBhcmFtRGVmID0ge1xuXHR0eXBlOiAnb2JqZWN0Jyxcblx0cHJvcGVydGllczoge1xuXHRcdHNpbmNlSWQ6IHsgdHlwZTogJ3N0cmluZycsIGZvcm1hdDogJ21pc3NrZXk6aWQnIH0sXG5cdFx0dW50aWxJZDogeyB0eXBlOiAnc3RyaW5nJywgZm9ybWF0OiAnbWlzc2tleTppZCcgfSxcblx0XHRzaW5jZURhdGU6IHsgdHlwZTogJ2ludGVnZXInIH0sXG5cdFx0dW50aWxEYXRlOiB7IHR5cGU6ICdpbnRlZ2VyJyB9LFxuXHRcdGxpbWl0OiB7IHR5cGU6ICdpbnRlZ2VyJywgbWluaW11bTogMSwgbWF4aW11bTogMTAwLCBkZWZhdWx0OiAxMCB9LFxuXHR9LFxuXHRyZXF1aXJlZDogW10sXG59IGFzIGNvbnN0O1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgZGVmYXVsdCBjbGFzcyBleHRlbmRzIEVuZHBvaW50PHR5cGVvZiBtZXRhLCB0eXBlb2YgcGFyYW1EZWY+IHsgLy8gZXNsaW50LWRpc2FibGUtbGluZSBpbXBvcnQvbm8tZGVmYXVsdC1leHBvcnRcblx0Y29uc3RydWN0b3IoXG5cdFx0QEluamVjdChESS5mb2xsb3dSZXF1ZXN0c1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSBmb2xsb3dSZXF1ZXN0c1JlcG9zaXRvcnk6IEZvbGxvd1JlcXVlc3RzUmVwb3NpdG9yeSxcblxuXHRcdHByaXZhdGUgZm9sbG93UmVxdWVzdEVudGl0eVNlcnZpY2U6IEZvbGxvd1JlcXVlc3RFbnRpdHlTZXJ2aWNlLFxuXHRcdHByaXZhdGUgcXVlcnlTZXJ2aWNlOiBRdWVyeVNlcnZpY2UsXG5cdCkge1xuXHRcdHN1cGVyKG1ldGEsIHBhcmFtRGVmLCBhc3luYyAocHMsIG1lKSA9PiB7XG5cdFx0XHRjb25zdCBxdWVyeSA9IHRoaXMucXVlcnlTZXJ2aWNlLm1ha2VQYWdpbmF0aW9uUXVlcnkodGhpcy5mb2xsb3dSZXF1ZXN0c1JlcG9zaXRvcnkuY3JlYXRlUXVlcnlCdWlsZGVyKCdyZXF1ZXN0JyksIHBzLnNpbmNlSWQsIHBzLnVudGlsSWQsIHBzLnNpbmNlRGF0ZSwgcHMudW50aWxEYXRlKVxuXHRcdFx0XHQuYW5kV2hlcmUoJ3JlcXVlc3QuZm9sbG93ZWVJZCA9IDptZUlkJywgeyBtZUlkOiBtZS5pZCB9KTtcblxuXHRcdFx0Y29uc3QgcmVxdWVzdHMgPSBhd2FpdCBxdWVyeVxuXHRcdFx0XHQubGltaXQocHMubGltaXQpXG5cdFx0XHRcdC5nZXRNYW55KCk7XG5cblx0XHRcdHJldHVybiBhd2FpdCB0aGlzLmZvbGxvd1JlcXVlc3RFbnRpdHlTZXJ2aWNlLnBhY2tNYW55KHJlcXVlc3RzLCBtZSk7XG5cdFx0fSk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJJbmplY3QiLCJJbmplY3RhYmxlIiwiRW5kcG9pbnQiLCJRdWVyeVNlcnZpY2UiLCJGb2xsb3dSZXF1ZXN0RW50aXR5U2VydmljZSIsIkRJIiwibWV0YSIsInRhZ3MiLCJyZXF1aXJlQ3JlZGVudGlhbCIsImtpbmQiLCJyZXMiLCJ0eXBlIiwib3B0aW9uYWwiLCJudWxsYWJsZSIsIml0ZW1zIiwicHJvcGVydGllcyIsImlkIiwiZm9ybWF0IiwiZm9sbG93ZXIiLCJyZWYiLCJmb2xsb3dlZSIsInBhcmFtRGVmIiwic2luY2VJZCIsInVudGlsSWQiLCJzaW5jZURhdGUiLCJ1bnRpbERhdGUiLCJsaW1pdCIsIm1pbmltdW0iLCJtYXhpbXVtIiwiZGVmYXVsdCIsInJlcXVpcmVkIiwiZm9sbG93UmVxdWVzdHNSZXBvc2l0b3J5IiwiZm9sbG93UmVxdWVzdEVudGl0eVNlcnZpY2UiLCJxdWVyeVNlcnZpY2UiLCJwcyIsIm1lIiwicXVlcnkiLCJtYWtlUGFnaW5hdGlvblF1ZXJ5IiwiY3JlYXRlUXVlcnlCdWlsZGVyIiwiYW5kV2hlcmUiLCJtZUlkIiwicmVxdWVzdHMiLCJnZXRNYW55IiwicGFja01hbnkiXSwibWFwcGluZ3MiOiI7Ozs7Ozs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBU0EsTUFBTSxFQUFFQyxVQUFVLFFBQVEsaUJBQWlCO0FBQ3BELFNBQVNDLFFBQVEsUUFBUSw0QkFBZ0M7QUFDekQsU0FBU0MsWUFBWSxRQUFRLHNDQUF5QjtBQUV0RCxTQUFTQywwQkFBMEIsUUFBUSw2REFBZ0Q7QUFDM0YsU0FBU0MsRUFBRSxRQUFRLCtCQUFrQjtBQUVyQyxPQUFPLE1BQU1DLE9BQU87SUFDbkJDLE1BQU07UUFBQztRQUFhO0tBQVU7SUFFOUJDLG1CQUFtQjtJQUVuQkMsTUFBTTtJQUVOQyxLQUFLO1FBQ0pDLE1BQU07UUFDTkMsVUFBVTtRQUFPQyxVQUFVO1FBQzNCQyxPQUFPO1lBQ05ILE1BQU07WUFDTkMsVUFBVTtZQUFPQyxVQUFVO1lBQzNCRSxZQUFZO2dCQUNYQyxJQUFJO29CQUNITCxNQUFNO29CQUNOQyxVQUFVO29CQUFPQyxVQUFVO29CQUMzQkksUUFBUTtnQkFDVDtnQkFDQUMsVUFBVTtvQkFDVFAsTUFBTTtvQkFDTkMsVUFBVTtvQkFBT0MsVUFBVTtvQkFDM0JNLEtBQUs7Z0JBQ047Z0JBQ0FDLFVBQVU7b0JBQ1RULE1BQU07b0JBQ05DLFVBQVU7b0JBQU9DLFVBQVU7b0JBQzNCTSxLQUFLO2dCQUNOO1lBQ0Q7UUFDRDtJQUNEO0FBQ0QsRUFBVztBQUVYLE9BQU8sTUFBTUUsV0FBVztJQUN2QlYsTUFBTTtJQUNOSSxZQUFZO1FBQ1hPLFNBQVM7WUFBRVgsTUFBTTtZQUFVTSxRQUFRO1FBQWE7UUFDaERNLFNBQVM7WUFBRVosTUFBTTtZQUFVTSxRQUFRO1FBQWE7UUFDaERPLFdBQVc7WUFBRWIsTUFBTTtRQUFVO1FBQzdCYyxXQUFXO1lBQUVkLE1BQU07UUFBVTtRQUM3QmUsT0FBTztZQUFFZixNQUFNO1lBQVdnQixTQUFTO1lBQUdDLFNBQVM7WUFBS0MsU0FBUztRQUFHO0lBQ2pFO0lBQ0FDLFVBQVUsRUFBRTtBQUNiLEVBQVc7QUFHWCxlQUFlLHFCQUFjNUI7Ozs7SUFDNUIsWUFDQyxBQUNRNkIsd0JBQWtELEVBRTFELEFBQVFDLDBCQUFzRCxFQUM5RCxBQUFRQyxZQUEwQixDQUNqQztRQUNELEtBQUssQ0FBQzNCLE1BQU1lLFVBQVUsT0FBT2EsSUFBSUM7WUFDaEMsTUFBTUMsUUFBUSxJQUFJLENBQUNILFlBQVksQ0FBQ0ksbUJBQW1CLENBQUMsSUFBSSxDQUFDTix3QkFBd0IsQ0FBQ08sa0JBQWtCLENBQUMsWUFBWUosR0FBR1osT0FBTyxFQUFFWSxHQUFHWCxPQUFPLEVBQUVXLEdBQUdWLFNBQVMsRUFBRVUsR0FBR1QsU0FBUyxFQUNqS2MsUUFBUSxDQUFDLDhCQUE4QjtnQkFBRUMsTUFBTUwsR0FBR25CLEVBQUU7WUFBQztZQUV2RCxNQUFNeUIsV0FBVyxNQUFNTCxNQUNyQlYsS0FBSyxDQUFDUSxHQUFHUixLQUFLLEVBQ2RnQixPQUFPO1lBRVQsT0FBTyxNQUFNLElBQUksQ0FBQ1YsMEJBQTBCLENBQUNXLFFBQVEsQ0FBQ0YsVUFBVU47UUFDakUsU0FkUUosMkJBQUFBLCtCQUVBQyw2QkFBQUEsaUNBQ0FDLGVBQUFBO0lBWVQ7QUFDRDs7OzJCQWpCYUYifQ==