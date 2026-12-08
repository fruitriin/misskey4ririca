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
import { FollowingEntityService } from "../../../../core/entities/FollowingEntityService.js";
import { DI } from "../../../../di-symbols.js";
export const meta = {
    tags: [
        'federation'
    ],
    requireCredential: false,
    res: {
        type: 'array',
        optional: false,
        nullable: false,
        items: {
            type: 'object',
            optional: false,
            nullable: false,
            ref: 'Following'
        }
    }
};
export const paramDef = {
    type: 'object',
    properties: {
        host: {
            type: 'string'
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
        limit: {
            type: 'integer',
            minimum: 1,
            maximum: 100,
            default: 10
        }
    },
    required: [
        'host'
    ]
};
export default class _class extends Endpoint {
    followingsRepository;
    followingEntityService;
    queryService;
    constructor(followingsRepository, followingEntityService, queryService){
        super(meta, paramDef, async (ps, me)=>{
            const query = this.queryService.makePaginationQuery(this.followingsRepository.createQueryBuilder('following'), ps.sinceId, ps.untilId, ps.sinceDate, ps.untilDate).andWhere('following.followeeHost = :host', {
                host: ps.host
            });
            const followings = await query.limit(ps.limit).getMany();
            return await this.followingEntityService.packMany(followings, me, {
                populateFollowee: true
            });
        }), this.followingsRepository = followingsRepository, this.followingEntityService = followingEntityService, this.queryService = queryService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.followingsRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof FollowingsRepository === "undefined" ? Object : FollowingsRepository,
        typeof FollowingEntityService === "undefined" ? Object : FollowingEntityService,
        typeof QueryService === "undefined" ? Object : QueryService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9mZWRlcmF0aW9uL2ZvbGxvd2Vycy50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0LCBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHsgRW5kcG9pbnQgfSBmcm9tICdAL3NlcnZlci9hcGkvZW5kcG9pbnQtYmFzZS5qcyc7XG5pbXBvcnQgdHlwZSB7IEZvbGxvd2luZ3NSZXBvc2l0b3J5IH0gZnJvbSAnQC9tb2RlbHMvXy5qcyc7XG5pbXBvcnQgeyBRdWVyeVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvUXVlcnlTZXJ2aWNlLmpzJztcbmltcG9ydCB7IEZvbGxvd2luZ0VudGl0eVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvZW50aXRpZXMvRm9sbG93aW5nRW50aXR5U2VydmljZS5qcyc7XG5pbXBvcnQgeyBESSB9IGZyb20gJ0AvZGktc3ltYm9scy5qcyc7XG5cbmV4cG9ydCBjb25zdCBtZXRhID0ge1xuXHR0YWdzOiBbJ2ZlZGVyYXRpb24nXSxcblxuXHRyZXF1aXJlQ3JlZGVudGlhbDogZmFsc2UsXG5cblx0cmVzOiB7XG5cdFx0dHlwZTogJ2FycmF5Jyxcblx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRpdGVtczoge1xuXHRcdFx0dHlwZTogJ29iamVjdCcsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdHJlZjogJ0ZvbGxvd2luZycsXG5cdFx0fSxcblx0fSxcbn0gYXMgY29uc3Q7XG5cbmV4cG9ydCBjb25zdCBwYXJhbURlZiA9IHtcblx0dHlwZTogJ29iamVjdCcsXG5cdHByb3BlcnRpZXM6IHtcblx0XHRob3N0OiB7IHR5cGU6ICdzdHJpbmcnIH0sXG5cdFx0c2luY2VJZDogeyB0eXBlOiAnc3RyaW5nJywgZm9ybWF0OiAnbWlzc2tleTppZCcgfSxcblx0XHR1bnRpbElkOiB7IHR5cGU6ICdzdHJpbmcnLCBmb3JtYXQ6ICdtaXNza2V5OmlkJyB9LFxuXHRcdHNpbmNlRGF0ZTogeyB0eXBlOiAnaW50ZWdlcicgfSxcblx0XHR1bnRpbERhdGU6IHsgdHlwZTogJ2ludGVnZXInIH0sXG5cdFx0bGltaXQ6IHsgdHlwZTogJ2ludGVnZXInLCBtaW5pbXVtOiAxLCBtYXhpbXVtOiAxMDAsIGRlZmF1bHQ6IDEwIH0sXG5cdH0sXG5cdHJlcXVpcmVkOiBbJ2hvc3QnXSxcbn0gYXMgY29uc3Q7XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBkZWZhdWx0IGNsYXNzIGV4dGVuZHMgRW5kcG9pbnQ8dHlwZW9mIG1ldGEsIHR5cGVvZiBwYXJhbURlZj4geyAvLyBlc2xpbnQtZGlzYWJsZS1saW5lIGltcG9ydC9uby1kZWZhdWx0LWV4cG9ydFxuXHRjb25zdHJ1Y3Rvcihcblx0XHRASW5qZWN0KERJLmZvbGxvd2luZ3NSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgZm9sbG93aW5nc1JlcG9zaXRvcnk6IEZvbGxvd2luZ3NSZXBvc2l0b3J5LFxuXG5cdFx0cHJpdmF0ZSBmb2xsb3dpbmdFbnRpdHlTZXJ2aWNlOiBGb2xsb3dpbmdFbnRpdHlTZXJ2aWNlLFxuXHRcdHByaXZhdGUgcXVlcnlTZXJ2aWNlOiBRdWVyeVNlcnZpY2UsXG5cdCkge1xuXHRcdHN1cGVyKG1ldGEsIHBhcmFtRGVmLCBhc3luYyAocHMsIG1lKSA9PiB7XG5cdFx0XHRjb25zdCBxdWVyeSA9IHRoaXMucXVlcnlTZXJ2aWNlLm1ha2VQYWdpbmF0aW9uUXVlcnkodGhpcy5mb2xsb3dpbmdzUmVwb3NpdG9yeS5jcmVhdGVRdWVyeUJ1aWxkZXIoJ2ZvbGxvd2luZycpLCBwcy5zaW5jZUlkLCBwcy51bnRpbElkLCBwcy5zaW5jZURhdGUsIHBzLnVudGlsRGF0ZSlcblx0XHRcdFx0LmFuZFdoZXJlKCdmb2xsb3dpbmcuZm9sbG93ZWVIb3N0ID0gOmhvc3QnLCB7IGhvc3Q6IHBzLmhvc3QgfSk7XG5cblx0XHRcdGNvbnN0IGZvbGxvd2luZ3MgPSBhd2FpdCBxdWVyeVxuXHRcdFx0XHQubGltaXQocHMubGltaXQpXG5cdFx0XHRcdC5nZXRNYW55KCk7XG5cblx0XHRcdHJldHVybiBhd2FpdCB0aGlzLmZvbGxvd2luZ0VudGl0eVNlcnZpY2UucGFja01hbnkoZm9sbG93aW5ncywgbWUsIHsgcG9wdWxhdGVGb2xsb3dlZTogdHJ1ZSB9KTtcblx0XHR9KTtcblx0fVxufVxuIl0sIm5hbWVzIjpbIkluamVjdCIsIkluamVjdGFibGUiLCJFbmRwb2ludCIsIlF1ZXJ5U2VydmljZSIsIkZvbGxvd2luZ0VudGl0eVNlcnZpY2UiLCJESSIsIm1ldGEiLCJ0YWdzIiwicmVxdWlyZUNyZWRlbnRpYWwiLCJyZXMiLCJ0eXBlIiwib3B0aW9uYWwiLCJudWxsYWJsZSIsIml0ZW1zIiwicmVmIiwicGFyYW1EZWYiLCJwcm9wZXJ0aWVzIiwiaG9zdCIsInNpbmNlSWQiLCJmb3JtYXQiLCJ1bnRpbElkIiwic2luY2VEYXRlIiwidW50aWxEYXRlIiwibGltaXQiLCJtaW5pbXVtIiwibWF4aW11bSIsImRlZmF1bHQiLCJyZXF1aXJlZCIsImZvbGxvd2luZ3NSZXBvc2l0b3J5IiwiZm9sbG93aW5nRW50aXR5U2VydmljZSIsInF1ZXJ5U2VydmljZSIsInBzIiwibWUiLCJxdWVyeSIsIm1ha2VQYWdpbmF0aW9uUXVlcnkiLCJjcmVhdGVRdWVyeUJ1aWxkZXIiLCJhbmRXaGVyZSIsImZvbGxvd2luZ3MiLCJnZXRNYW55IiwicGFja01hbnkiLCJwb3B1bGF0ZUZvbGxvd2VlIl0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLE1BQU0sRUFBRUMsVUFBVSxRQUFRLGlCQUFpQjtBQUNwRCxTQUFTQyxRQUFRLFFBQVEseUJBQWdDO0FBRXpELFNBQVNDLFlBQVksUUFBUSxtQ0FBeUI7QUFDdEQsU0FBU0Msc0JBQXNCLFFBQVEsc0RBQTRDO0FBQ25GLFNBQVNDLEVBQUUsUUFBUSw0QkFBa0I7QUFFckMsT0FBTyxNQUFNQyxPQUFPO0lBQ25CQyxNQUFNO1FBQUM7S0FBYTtJQUVwQkMsbUJBQW1CO0lBRW5CQyxLQUFLO1FBQ0pDLE1BQU07UUFDTkMsVUFBVTtRQUFPQyxVQUFVO1FBQzNCQyxPQUFPO1lBQ05ILE1BQU07WUFDTkMsVUFBVTtZQUFPQyxVQUFVO1lBQzNCRSxLQUFLO1FBQ047SUFDRDtBQUNELEVBQVc7QUFFWCxPQUFPLE1BQU1DLFdBQVc7SUFDdkJMLE1BQU07SUFDTk0sWUFBWTtRQUNYQyxNQUFNO1lBQUVQLE1BQU07UUFBUztRQUN2QlEsU0FBUztZQUFFUixNQUFNO1lBQVVTLFFBQVE7UUFBYTtRQUNoREMsU0FBUztZQUFFVixNQUFNO1lBQVVTLFFBQVE7UUFBYTtRQUNoREUsV0FBVztZQUFFWCxNQUFNO1FBQVU7UUFDN0JZLFdBQVc7WUFBRVosTUFBTTtRQUFVO1FBQzdCYSxPQUFPO1lBQUViLE1BQU07WUFBV2MsU0FBUztZQUFHQyxTQUFTO1lBQUtDLFNBQVM7UUFBRztJQUNqRTtJQUNBQyxVQUFVO1FBQUM7S0FBTztBQUNuQixFQUFXO0FBR1gsZUFBZSxxQkFBY3pCOzs7O0lBQzVCLFlBQ0MsQUFDUTBCLG9CQUEwQyxFQUVsRCxBQUFRQyxzQkFBOEMsRUFDdEQsQUFBUUMsWUFBMEIsQ0FDakM7UUFDRCxLQUFLLENBQUN4QixNQUFNUyxVQUFVLE9BQU9nQixJQUFJQztZQUNoQyxNQUFNQyxRQUFRLElBQUksQ0FBQ0gsWUFBWSxDQUFDSSxtQkFBbUIsQ0FBQyxJQUFJLENBQUNOLG9CQUFvQixDQUFDTyxrQkFBa0IsQ0FBQyxjQUFjSixHQUFHYixPQUFPLEVBQUVhLEdBQUdYLE9BQU8sRUFBRVcsR0FBR1YsU0FBUyxFQUFFVSxHQUFHVCxTQUFTLEVBQy9KYyxRQUFRLENBQUMsa0NBQWtDO2dCQUFFbkIsTUFBTWMsR0FBR2QsSUFBSTtZQUFDO1lBRTdELE1BQU1vQixhQUFhLE1BQU1KLE1BQ3ZCVixLQUFLLENBQUNRLEdBQUdSLEtBQUssRUFDZGUsT0FBTztZQUVULE9BQU8sTUFBTSxJQUFJLENBQUNULHNCQUFzQixDQUFDVSxRQUFRLENBQUNGLFlBQVlMLElBQUk7Z0JBQUVRLGtCQUFrQjtZQUFLO1FBQzVGLFNBZFFaLHVCQUFBQSwyQkFFQUMseUJBQUFBLDZCQUNBQyxlQUFBQTtJQVlUO0FBQ0Q7OzsyQkFqQmFGIn0=