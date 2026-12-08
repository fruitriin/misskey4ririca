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
import { ChannelEntityService } from "../../../../core/entities/ChannelEntityService.js";
import { DI } from "../../../../di-symbols.js";
export const meta = {
    tags: [
        'channels',
        'account'
    ],
    requireCredential: true,
    kind: 'read:channels',
    res: {
        type: 'array',
        optional: false,
        nullable: false,
        items: {
            type: 'object',
            optional: false,
            nullable: false,
            ref: 'Channel'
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
            default: 5
        }
    },
    required: []
};
export default class _class extends Endpoint {
    channelFollowingsRepository;
    channelEntityService;
    queryService;
    constructor(channelFollowingsRepository, channelEntityService, queryService){
        super(meta, paramDef, async (ps, me)=>{
            const query = this.queryService.makePaginationQuery(this.channelFollowingsRepository.createQueryBuilder(), ps.sinceId, ps.untilId, ps.sinceDate, ps.untilDate, 'followeeId').andWhere({
                followerId: me.id
            });
            const followings = await query.limit(ps.limit).getMany();
            return await Promise.all(followings.map((x)=>this.channelEntityService.pack(x.followeeId, me)));
        }), this.channelFollowingsRepository = channelFollowingsRepository, this.channelEntityService = channelEntityService, this.queryService = queryService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.channelFollowingsRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof ChannelFollowingsRepository === "undefined" ? Object : ChannelFollowingsRepository,
        typeof ChannelEntityService === "undefined" ? Object : ChannelEntityService,
        typeof QueryService === "undefined" ? Object : QueryService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9jaGFubmVscy9mb2xsb3dlZC50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0LCBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHsgRW5kcG9pbnQgfSBmcm9tICdAL3NlcnZlci9hcGkvZW5kcG9pbnQtYmFzZS5qcyc7XG5pbXBvcnQgdHlwZSB7IENoYW5uZWxGb2xsb3dpbmdzUmVwb3NpdG9yeSB9IGZyb20gJ0AvbW9kZWxzL18uanMnO1xuaW1wb3J0IHsgUXVlcnlTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL1F1ZXJ5U2VydmljZS5qcyc7XG5pbXBvcnQgeyBDaGFubmVsRW50aXR5U2VydmljZSB9IGZyb20gJ0AvY29yZS9lbnRpdGllcy9DaGFubmVsRW50aXR5U2VydmljZS5qcyc7XG5pbXBvcnQgeyBESSB9IGZyb20gJ0AvZGktc3ltYm9scy5qcyc7XG5cbmV4cG9ydCBjb25zdCBtZXRhID0ge1xuXHR0YWdzOiBbJ2NoYW5uZWxzJywgJ2FjY291bnQnXSxcblxuXHRyZXF1aXJlQ3JlZGVudGlhbDogdHJ1ZSxcblxuXHRraW5kOiAncmVhZDpjaGFubmVscycsXG5cblx0cmVzOiB7XG5cdFx0dHlwZTogJ2FycmF5Jyxcblx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRpdGVtczoge1xuXHRcdFx0dHlwZTogJ29iamVjdCcsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdHJlZjogJ0NoYW5uZWwnLFxuXHRcdH0sXG5cdH0sXG59IGFzIGNvbnN0O1xuXG5leHBvcnQgY29uc3QgcGFyYW1EZWYgPSB7XG5cdHR5cGU6ICdvYmplY3QnLFxuXHRwcm9wZXJ0aWVzOiB7XG5cdFx0c2luY2VJZDogeyB0eXBlOiAnc3RyaW5nJywgZm9ybWF0OiAnbWlzc2tleTppZCcgfSxcblx0XHR1bnRpbElkOiB7IHR5cGU6ICdzdHJpbmcnLCBmb3JtYXQ6ICdtaXNza2V5OmlkJyB9LFxuXHRcdHNpbmNlRGF0ZTogeyB0eXBlOiAnaW50ZWdlcicgfSxcblx0XHR1bnRpbERhdGU6IHsgdHlwZTogJ2ludGVnZXInIH0sXG5cdFx0bGltaXQ6IHsgdHlwZTogJ2ludGVnZXInLCBtaW5pbXVtOiAxLCBtYXhpbXVtOiAxMDAsIGRlZmF1bHQ6IDUgfSxcblx0fSxcblx0cmVxdWlyZWQ6IFtdLFxufSBhcyBjb25zdDtcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGRlZmF1bHQgY2xhc3MgZXh0ZW5kcyBFbmRwb2ludDx0eXBlb2YgbWV0YSwgdHlwZW9mIHBhcmFtRGVmPiB7IC8vIGVzbGludC1kaXNhYmxlLWxpbmUgaW1wb3J0L25vLWRlZmF1bHQtZXhwb3J0XG5cdGNvbnN0cnVjdG9yKFxuXHRcdEBJbmplY3QoREkuY2hhbm5lbEZvbGxvd2luZ3NSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgY2hhbm5lbEZvbGxvd2luZ3NSZXBvc2l0b3J5OiBDaGFubmVsRm9sbG93aW5nc1JlcG9zaXRvcnksXG5cblx0XHRwcml2YXRlIGNoYW5uZWxFbnRpdHlTZXJ2aWNlOiBDaGFubmVsRW50aXR5U2VydmljZSxcblx0XHRwcml2YXRlIHF1ZXJ5U2VydmljZTogUXVlcnlTZXJ2aWNlLFxuXHQpIHtcblx0XHRzdXBlcihtZXRhLCBwYXJhbURlZiwgYXN5bmMgKHBzLCBtZSkgPT4ge1xuXHRcdFx0Y29uc3QgcXVlcnkgPSB0aGlzLnF1ZXJ5U2VydmljZVxuXHRcdFx0XHQubWFrZVBhZ2luYXRpb25RdWVyeShcblx0XHRcdFx0XHR0aGlzLmNoYW5uZWxGb2xsb3dpbmdzUmVwb3NpdG9yeS5jcmVhdGVRdWVyeUJ1aWxkZXIoKSxcblx0XHRcdFx0XHRwcy5zaW5jZUlkLFxuXHRcdFx0XHRcdHBzLnVudGlsSWQsXG5cdFx0XHRcdFx0cHMuc2luY2VEYXRlLFxuXHRcdFx0XHRcdHBzLnVudGlsRGF0ZSxcblx0XHRcdFx0XHQnZm9sbG93ZWVJZCcsXG5cdFx0XHRcdClcblx0XHRcdFx0LmFuZFdoZXJlKHsgZm9sbG93ZXJJZDogbWUuaWQgfSk7XG5cblx0XHRcdGNvbnN0IGZvbGxvd2luZ3MgPSBhd2FpdCBxdWVyeVxuXHRcdFx0XHQubGltaXQocHMubGltaXQpXG5cdFx0XHRcdC5nZXRNYW55KCk7XG5cblx0XHRcdHJldHVybiBhd2FpdCBQcm9taXNlLmFsbChmb2xsb3dpbmdzLm1hcCh4ID0+IHRoaXMuY2hhbm5lbEVudGl0eVNlcnZpY2UucGFjayh4LmZvbGxvd2VlSWQsIG1lKSkpO1xuXHRcdH0pO1xuXHR9XG59XG4iXSwibmFtZXMiOlsiSW5qZWN0IiwiSW5qZWN0YWJsZSIsIkVuZHBvaW50IiwiUXVlcnlTZXJ2aWNlIiwiQ2hhbm5lbEVudGl0eVNlcnZpY2UiLCJESSIsIm1ldGEiLCJ0YWdzIiwicmVxdWlyZUNyZWRlbnRpYWwiLCJraW5kIiwicmVzIiwidHlwZSIsIm9wdGlvbmFsIiwibnVsbGFibGUiLCJpdGVtcyIsInJlZiIsInBhcmFtRGVmIiwicHJvcGVydGllcyIsInNpbmNlSWQiLCJmb3JtYXQiLCJ1bnRpbElkIiwic2luY2VEYXRlIiwidW50aWxEYXRlIiwibGltaXQiLCJtaW5pbXVtIiwibWF4aW11bSIsImRlZmF1bHQiLCJyZXF1aXJlZCIsImNoYW5uZWxGb2xsb3dpbmdzUmVwb3NpdG9yeSIsImNoYW5uZWxFbnRpdHlTZXJ2aWNlIiwicXVlcnlTZXJ2aWNlIiwicHMiLCJtZSIsInF1ZXJ5IiwibWFrZVBhZ2luYXRpb25RdWVyeSIsImNyZWF0ZVF1ZXJ5QnVpbGRlciIsImFuZFdoZXJlIiwiZm9sbG93ZXJJZCIsImlkIiwiZm9sbG93aW5ncyIsImdldE1hbnkiLCJQcm9taXNlIiwiYWxsIiwibWFwIiwieCIsInBhY2siLCJmb2xsb3dlZUlkIl0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLE1BQU0sRUFBRUMsVUFBVSxRQUFRLGlCQUFpQjtBQUNwRCxTQUFTQyxRQUFRLFFBQVEseUJBQWdDO0FBRXpELFNBQVNDLFlBQVksUUFBUSxtQ0FBeUI7QUFDdEQsU0FBU0Msb0JBQW9CLFFBQVEsb0RBQTBDO0FBQy9FLFNBQVNDLEVBQUUsUUFBUSw0QkFBa0I7QUFFckMsT0FBTyxNQUFNQyxPQUFPO0lBQ25CQyxNQUFNO1FBQUM7UUFBWTtLQUFVO0lBRTdCQyxtQkFBbUI7SUFFbkJDLE1BQU07SUFFTkMsS0FBSztRQUNKQyxNQUFNO1FBQ05DLFVBQVU7UUFBT0MsVUFBVTtRQUMzQkMsT0FBTztZQUNOSCxNQUFNO1lBQ05DLFVBQVU7WUFBT0MsVUFBVTtZQUMzQkUsS0FBSztRQUNOO0lBQ0Q7QUFDRCxFQUFXO0FBRVgsT0FBTyxNQUFNQyxXQUFXO0lBQ3ZCTCxNQUFNO0lBQ05NLFlBQVk7UUFDWEMsU0FBUztZQUFFUCxNQUFNO1lBQVVRLFFBQVE7UUFBYTtRQUNoREMsU0FBUztZQUFFVCxNQUFNO1lBQVVRLFFBQVE7UUFBYTtRQUNoREUsV0FBVztZQUFFVixNQUFNO1FBQVU7UUFDN0JXLFdBQVc7WUFBRVgsTUFBTTtRQUFVO1FBQzdCWSxPQUFPO1lBQUVaLE1BQU07WUFBV2EsU0FBUztZQUFHQyxTQUFTO1lBQUtDLFNBQVM7UUFBRTtJQUNoRTtJQUNBQyxVQUFVLEVBQUU7QUFDYixFQUFXO0FBR1gsZUFBZSxxQkFBY3pCOzs7O0lBQzVCLFlBQ0MsQUFDUTBCLDJCQUF3RCxFQUVoRSxBQUFRQyxvQkFBMEMsRUFDbEQsQUFBUUMsWUFBMEIsQ0FDakM7UUFDRCxLQUFLLENBQUN4QixNQUFNVSxVQUFVLE9BQU9lLElBQUlDO1lBQ2hDLE1BQU1DLFFBQVEsSUFBSSxDQUFDSCxZQUFZLENBQzdCSSxtQkFBbUIsQ0FDbkIsSUFBSSxDQUFDTiwyQkFBMkIsQ0FBQ08sa0JBQWtCLElBQ25ESixHQUFHYixPQUFPLEVBQ1ZhLEdBQUdYLE9BQU8sRUFDVlcsR0FBR1YsU0FBUyxFQUNaVSxHQUFHVCxTQUFTLEVBQ1osY0FFQWMsUUFBUSxDQUFDO2dCQUFFQyxZQUFZTCxHQUFHTSxFQUFFO1lBQUM7WUFFL0IsTUFBTUMsYUFBYSxNQUFNTixNQUN2QlYsS0FBSyxDQUFDUSxHQUFHUixLQUFLLEVBQ2RpQixPQUFPO1lBRVQsT0FBTyxNQUFNQyxRQUFRQyxHQUFHLENBQUNILFdBQVdJLEdBQUcsQ0FBQ0MsQ0FBQUEsSUFBSyxJQUFJLENBQUNmLG9CQUFvQixDQUFDZ0IsSUFBSSxDQUFDRCxFQUFFRSxVQUFVLEVBQUVkO1FBQzNGLFNBdEJRSiw4QkFBQUEsa0NBRUFDLHVCQUFBQSwyQkFDQUMsZUFBQUE7SUFvQlQ7QUFDRDs7OzJCQXpCYUYifQ==