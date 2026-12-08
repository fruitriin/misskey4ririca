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
import { NoteFavoriteEntityService } from "../../../../core/entities/NoteFavoriteEntityService.js";
import { DI } from "../../../../di-symbols.js";
export const meta = {
    tags: [
        'account',
        'notes',
        'favorites'
    ],
    requireCredential: true,
    kind: 'read:favorites',
    res: {
        type: 'array',
        optional: false,
        nullable: false,
        items: {
            type: 'object',
            optional: false,
            nullable: false,
            ref: 'NoteFavorite'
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
        }
    },
    required: []
};
export default class _class extends Endpoint {
    noteFavoritesRepository;
    noteFavoriteEntityService;
    queryService;
    constructor(noteFavoritesRepository, noteFavoriteEntityService, queryService){
        super(meta, paramDef, async (ps, me)=>{
            const query = this.queryService.makePaginationQuery(this.noteFavoritesRepository.createQueryBuilder('favorite'), ps.sinceId, ps.untilId, ps.sinceDate, ps.untilDate).andWhere('favorite.userId = :meId', {
                meId: me.id
            }).leftJoinAndSelect('favorite.note', 'note');
            const favorites = await query.limit(ps.limit).getMany();
            return await this.noteFavoriteEntityService.packMany(favorites, me);
        }), this.noteFavoritesRepository = noteFavoritesRepository, this.noteFavoriteEntityService = noteFavoriteEntityService, this.queryService = queryService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.noteFavoritesRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof NoteFavoritesRepository === "undefined" ? Object : NoteFavoritesRepository,
        typeof NoteFavoriteEntityService === "undefined" ? Object : NoteFavoriteEntityService,
        typeof QueryService === "undefined" ? Object : QueryService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9pL2Zhdm9yaXRlcy50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0LCBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHsgRW5kcG9pbnQgfSBmcm9tICdAL3NlcnZlci9hcGkvZW5kcG9pbnQtYmFzZS5qcyc7XG5pbXBvcnQgdHlwZSB7IE5vdGVGYXZvcml0ZXNSZXBvc2l0b3J5IH0gZnJvbSAnQC9tb2RlbHMvXy5qcyc7XG5pbXBvcnQgeyBRdWVyeVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvUXVlcnlTZXJ2aWNlLmpzJztcbmltcG9ydCB7IE5vdGVGYXZvcml0ZUVudGl0eVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvZW50aXRpZXMvTm90ZUZhdm9yaXRlRW50aXR5U2VydmljZS5qcyc7XG5pbXBvcnQgeyBESSB9IGZyb20gJ0AvZGktc3ltYm9scy5qcyc7XG5cbmV4cG9ydCBjb25zdCBtZXRhID0ge1xuXHR0YWdzOiBbJ2FjY291bnQnLCAnbm90ZXMnLCAnZmF2b3JpdGVzJ10sXG5cblx0cmVxdWlyZUNyZWRlbnRpYWw6IHRydWUsXG5cblx0a2luZDogJ3JlYWQ6ZmF2b3JpdGVzJyxcblxuXHRyZXM6IHtcblx0XHR0eXBlOiAnYXJyYXknLFxuXHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdGl0ZW1zOiB7XG5cdFx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0cmVmOiAnTm90ZUZhdm9yaXRlJyxcblx0XHR9LFxuXHR9LFxufSBhcyBjb25zdDtcblxuZXhwb3J0IGNvbnN0IHBhcmFtRGVmID0ge1xuXHR0eXBlOiAnb2JqZWN0Jyxcblx0cHJvcGVydGllczoge1xuXHRcdGxpbWl0OiB7IHR5cGU6ICdpbnRlZ2VyJywgbWluaW11bTogMSwgbWF4aW11bTogMTAwLCBkZWZhdWx0OiAxMCB9LFxuXHRcdHNpbmNlSWQ6IHsgdHlwZTogJ3N0cmluZycsIGZvcm1hdDogJ21pc3NrZXk6aWQnIH0sXG5cdFx0dW50aWxJZDogeyB0eXBlOiAnc3RyaW5nJywgZm9ybWF0OiAnbWlzc2tleTppZCcgfSxcblx0XHRzaW5jZURhdGU6IHsgdHlwZTogJ2ludGVnZXInIH0sXG5cdFx0dW50aWxEYXRlOiB7IHR5cGU6ICdpbnRlZ2VyJyB9LFxuXHR9LFxuXHRyZXF1aXJlZDogW10sXG59IGFzIGNvbnN0O1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgZGVmYXVsdCBjbGFzcyBleHRlbmRzIEVuZHBvaW50PHR5cGVvZiBtZXRhLCB0eXBlb2YgcGFyYW1EZWY+IHsgLy8gZXNsaW50LWRpc2FibGUtbGluZSBpbXBvcnQvbm8tZGVmYXVsdC1leHBvcnRcblx0Y29uc3RydWN0b3IoXG5cdFx0QEluamVjdChESS5ub3RlRmF2b3JpdGVzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIG5vdGVGYXZvcml0ZXNSZXBvc2l0b3J5OiBOb3RlRmF2b3JpdGVzUmVwb3NpdG9yeSxcblxuXHRcdHByaXZhdGUgbm90ZUZhdm9yaXRlRW50aXR5U2VydmljZTogTm90ZUZhdm9yaXRlRW50aXR5U2VydmljZSxcblx0XHRwcml2YXRlIHF1ZXJ5U2VydmljZTogUXVlcnlTZXJ2aWNlLFxuXHQpIHtcblx0XHRzdXBlcihtZXRhLCBwYXJhbURlZiwgYXN5bmMgKHBzLCBtZSkgPT4ge1xuXHRcdFx0Y29uc3QgcXVlcnkgPSB0aGlzLnF1ZXJ5U2VydmljZS5tYWtlUGFnaW5hdGlvblF1ZXJ5KHRoaXMubm90ZUZhdm9yaXRlc1JlcG9zaXRvcnkuY3JlYXRlUXVlcnlCdWlsZGVyKCdmYXZvcml0ZScpLCBwcy5zaW5jZUlkLCBwcy51bnRpbElkLCBwcy5zaW5jZURhdGUsIHBzLnVudGlsRGF0ZSlcblx0XHRcdFx0LmFuZFdoZXJlKCdmYXZvcml0ZS51c2VySWQgPSA6bWVJZCcsIHsgbWVJZDogbWUuaWQgfSlcblx0XHRcdFx0LmxlZnRKb2luQW5kU2VsZWN0KCdmYXZvcml0ZS5ub3RlJywgJ25vdGUnKTtcblxuXHRcdFx0Y29uc3QgZmF2b3JpdGVzID0gYXdhaXQgcXVlcnlcblx0XHRcdFx0LmxpbWl0KHBzLmxpbWl0KVxuXHRcdFx0XHQuZ2V0TWFueSgpO1xuXG5cdFx0XHRyZXR1cm4gYXdhaXQgdGhpcy5ub3RlRmF2b3JpdGVFbnRpdHlTZXJ2aWNlLnBhY2tNYW55KGZhdm9yaXRlcywgbWUpO1xuXHRcdH0pO1xuXHR9XG59XG4iXSwibmFtZXMiOlsiSW5qZWN0IiwiSW5qZWN0YWJsZSIsIkVuZHBvaW50IiwiUXVlcnlTZXJ2aWNlIiwiTm90ZUZhdm9yaXRlRW50aXR5U2VydmljZSIsIkRJIiwibWV0YSIsInRhZ3MiLCJyZXF1aXJlQ3JlZGVudGlhbCIsImtpbmQiLCJyZXMiLCJ0eXBlIiwib3B0aW9uYWwiLCJudWxsYWJsZSIsIml0ZW1zIiwicmVmIiwicGFyYW1EZWYiLCJwcm9wZXJ0aWVzIiwibGltaXQiLCJtaW5pbXVtIiwibWF4aW11bSIsImRlZmF1bHQiLCJzaW5jZUlkIiwiZm9ybWF0IiwidW50aWxJZCIsInNpbmNlRGF0ZSIsInVudGlsRGF0ZSIsInJlcXVpcmVkIiwibm90ZUZhdm9yaXRlc1JlcG9zaXRvcnkiLCJub3RlRmF2b3JpdGVFbnRpdHlTZXJ2aWNlIiwicXVlcnlTZXJ2aWNlIiwicHMiLCJtZSIsInF1ZXJ5IiwibWFrZVBhZ2luYXRpb25RdWVyeSIsImNyZWF0ZVF1ZXJ5QnVpbGRlciIsImFuZFdoZXJlIiwibWVJZCIsImlkIiwibGVmdEpvaW5BbmRTZWxlY3QiLCJmYXZvcml0ZXMiLCJnZXRNYW55IiwicGFja01hbnkiXSwibWFwcGluZ3MiOiI7Ozs7Ozs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBU0EsTUFBTSxFQUFFQyxVQUFVLFFBQVEsaUJBQWlCO0FBQ3BELFNBQVNDLFFBQVEsUUFBUSx5QkFBZ0M7QUFFekQsU0FBU0MsWUFBWSxRQUFRLG1DQUF5QjtBQUN0RCxTQUFTQyx5QkFBeUIsUUFBUSx5REFBK0M7QUFDekYsU0FBU0MsRUFBRSxRQUFRLDRCQUFrQjtBQUVyQyxPQUFPLE1BQU1DLE9BQU87SUFDbkJDLE1BQU07UUFBQztRQUFXO1FBQVM7S0FBWTtJQUV2Q0MsbUJBQW1CO0lBRW5CQyxNQUFNO0lBRU5DLEtBQUs7UUFDSkMsTUFBTTtRQUNOQyxVQUFVO1FBQU9DLFVBQVU7UUFDM0JDLE9BQU87WUFDTkgsTUFBTTtZQUNOQyxVQUFVO1lBQU9DLFVBQVU7WUFDM0JFLEtBQUs7UUFDTjtJQUNEO0FBQ0QsRUFBVztBQUVYLE9BQU8sTUFBTUMsV0FBVztJQUN2QkwsTUFBTTtJQUNOTSxZQUFZO1FBQ1hDLE9BQU87WUFBRVAsTUFBTTtZQUFXUSxTQUFTO1lBQUdDLFNBQVM7WUFBS0MsU0FBUztRQUFHO1FBQ2hFQyxTQUFTO1lBQUVYLE1BQU07WUFBVVksUUFBUTtRQUFhO1FBQ2hEQyxTQUFTO1lBQUViLE1BQU07WUFBVVksUUFBUTtRQUFhO1FBQ2hERSxXQUFXO1lBQUVkLE1BQU07UUFBVTtRQUM3QmUsV0FBVztZQUFFZixNQUFNO1FBQVU7SUFDOUI7SUFDQWdCLFVBQVUsRUFBRTtBQUNiLEVBQVc7QUFHWCxlQUFlLHFCQUFjekI7Ozs7SUFDNUIsWUFDQyxBQUNRMEIsdUJBQWdELEVBRXhELEFBQVFDLHlCQUFvRCxFQUM1RCxBQUFRQyxZQUEwQixDQUNqQztRQUNELEtBQUssQ0FBQ3hCLE1BQU1VLFVBQVUsT0FBT2UsSUFBSUM7WUFDaEMsTUFBTUMsUUFBUSxJQUFJLENBQUNILFlBQVksQ0FBQ0ksbUJBQW1CLENBQUMsSUFBSSxDQUFDTix1QkFBdUIsQ0FBQ08sa0JBQWtCLENBQUMsYUFBYUosR0FBR1QsT0FBTyxFQUFFUyxHQUFHUCxPQUFPLEVBQUVPLEdBQUdOLFNBQVMsRUFBRU0sR0FBR0wsU0FBUyxFQUNqS1UsUUFBUSxDQUFDLDJCQUEyQjtnQkFBRUMsTUFBTUwsR0FBR00sRUFBRTtZQUFDLEdBQ2xEQyxpQkFBaUIsQ0FBQyxpQkFBaUI7WUFFckMsTUFBTUMsWUFBWSxNQUFNUCxNQUN0QmYsS0FBSyxDQUFDYSxHQUFHYixLQUFLLEVBQ2R1QixPQUFPO1lBRVQsT0FBTyxNQUFNLElBQUksQ0FBQ1oseUJBQXlCLENBQUNhLFFBQVEsQ0FBQ0YsV0FBV1I7UUFDakUsU0FmUUosMEJBQUFBLDhCQUVBQyw0QkFBQUEsZ0NBQ0FDLGVBQUFBO0lBYVQ7QUFDRDs7OzJCQWxCYUYifQ==