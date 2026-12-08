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
import { Brackets } from "typeorm";
import { Endpoint } from "../../endpoint-base.js";
import { ReversiGameEntityService } from "../../../../core/entities/ReversiGameEntityService.js";
import { DI } from "../../../../di-symbols.js";
import { QueryService } from "../../../../core/QueryService.js";
export const meta = {
    requireCredential: false,
    res: {
        type: 'array',
        optional: false,
        nullable: false,
        items: {
            ref: 'ReversiGameLite'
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
        my: {
            type: 'boolean',
            default: false
        }
    },
    required: []
};
export default class _class extends Endpoint {
    reversiGamesRepository;
    reversiGameEntityService;
    queryService;
    constructor(reversiGamesRepository, reversiGameEntityService, queryService){
        super(meta, paramDef, async (ps, me)=>{
            const query = this.queryService.makePaginationQuery(this.reversiGamesRepository.createQueryBuilder('game'), ps.sinceId, ps.untilId, ps.sinceDate, ps.untilDate).innerJoinAndSelect('game.user1', 'user1').innerJoinAndSelect('game.user2', 'user2');
            if (ps.my && me) {
                query.andWhere(new Brackets((qb)=>{
                    qb.where('game.user1Id = :userId', {
                        userId: me.id
                    }).orWhere('game.user2Id = :userId', {
                        userId: me.id
                    });
                }));
            } else {
                query.andWhere('game.isStarted = TRUE');
            }
            const games = await query.take(ps.limit).getMany();
            return await this.reversiGameEntityService.packLiteMany(games);
        }), this.reversiGamesRepository = reversiGamesRepository, this.reversiGameEntityService = reversiGameEntityService, this.queryService = queryService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.reversiGamesRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof ReversiGamesRepository === "undefined" ? Object : ReversiGamesRepository,
        typeof ReversiGameEntityService === "undefined" ? Object : ReversiGameEntityService,
        typeof QueryService === "undefined" ? Object : QueryService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9yZXZlcnNpL2dhbWVzLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBJbmplY3QsIEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgeyBCcmFja2V0cyB9IGZyb20gJ3R5cGVvcm0nO1xuaW1wb3J0IHsgRW5kcG9pbnQgfSBmcm9tICdAL3NlcnZlci9hcGkvZW5kcG9pbnQtYmFzZS5qcyc7XG5pbXBvcnQgeyBSZXZlcnNpR2FtZUVudGl0eVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvZW50aXRpZXMvUmV2ZXJzaUdhbWVFbnRpdHlTZXJ2aWNlLmpzJztcbmltcG9ydCB7IERJIH0gZnJvbSAnQC9kaS1zeW1ib2xzLmpzJztcbmltcG9ydCB0eXBlIHsgUmV2ZXJzaUdhbWVzUmVwb3NpdG9yeSB9IGZyb20gJ0AvbW9kZWxzL18uanMnO1xuaW1wb3J0IHsgUXVlcnlTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL1F1ZXJ5U2VydmljZS5qcyc7XG5cbmV4cG9ydCBjb25zdCBtZXRhID0ge1xuXHRyZXF1aXJlQ3JlZGVudGlhbDogZmFsc2UsXG5cblx0cmVzOiB7XG5cdFx0dHlwZTogJ2FycmF5Jyxcblx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRpdGVtczogeyByZWY6ICdSZXZlcnNpR2FtZUxpdGUnIH0sXG5cdH0sXG59IGFzIGNvbnN0O1xuXG5leHBvcnQgY29uc3QgcGFyYW1EZWYgPSB7XG5cdHR5cGU6ICdvYmplY3QnLFxuXHRwcm9wZXJ0aWVzOiB7XG5cdFx0bGltaXQ6IHsgdHlwZTogJ2ludGVnZXInLCBtaW5pbXVtOiAxLCBtYXhpbXVtOiAxMDAsIGRlZmF1bHQ6IDEwIH0sXG5cdFx0c2luY2VJZDogeyB0eXBlOiAnc3RyaW5nJywgZm9ybWF0OiAnbWlzc2tleTppZCcgfSxcblx0XHR1bnRpbElkOiB7IHR5cGU6ICdzdHJpbmcnLCBmb3JtYXQ6ICdtaXNza2V5OmlkJyB9LFxuXHRcdHNpbmNlRGF0ZTogeyB0eXBlOiAnaW50ZWdlcicgfSxcblx0XHR1bnRpbERhdGU6IHsgdHlwZTogJ2ludGVnZXInIH0sXG5cdFx0bXk6IHsgdHlwZTogJ2Jvb2xlYW4nLCBkZWZhdWx0OiBmYWxzZSB9LFxuXHR9LFxuXHRyZXF1aXJlZDogW10sXG59IGFzIGNvbnN0O1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgZGVmYXVsdCBjbGFzcyBleHRlbmRzIEVuZHBvaW50PHR5cGVvZiBtZXRhLCB0eXBlb2YgcGFyYW1EZWY+IHsgLy8gZXNsaW50LWRpc2FibGUtbGluZSBpbXBvcnQvbm8tZGVmYXVsdC1leHBvcnRcblx0Y29uc3RydWN0b3IoXG5cdFx0QEluamVjdChESS5yZXZlcnNpR2FtZXNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgcmV2ZXJzaUdhbWVzUmVwb3NpdG9yeTogUmV2ZXJzaUdhbWVzUmVwb3NpdG9yeSxcblxuXHRcdHByaXZhdGUgcmV2ZXJzaUdhbWVFbnRpdHlTZXJ2aWNlOiBSZXZlcnNpR2FtZUVudGl0eVNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBxdWVyeVNlcnZpY2U6IFF1ZXJ5U2VydmljZSxcblx0KSB7XG5cdFx0c3VwZXIobWV0YSwgcGFyYW1EZWYsIGFzeW5jIChwcywgbWUpID0+IHtcblx0XHRcdGNvbnN0IHF1ZXJ5ID0gdGhpcy5xdWVyeVNlcnZpY2UubWFrZVBhZ2luYXRpb25RdWVyeSh0aGlzLnJldmVyc2lHYW1lc1JlcG9zaXRvcnkuY3JlYXRlUXVlcnlCdWlsZGVyKCdnYW1lJyksIHBzLnNpbmNlSWQsIHBzLnVudGlsSWQsIHBzLnNpbmNlRGF0ZSwgcHMudW50aWxEYXRlKVxuXHRcdFx0XHQuaW5uZXJKb2luQW5kU2VsZWN0KCdnYW1lLnVzZXIxJywgJ3VzZXIxJylcblx0XHRcdFx0LmlubmVySm9pbkFuZFNlbGVjdCgnZ2FtZS51c2VyMicsICd1c2VyMicpO1xuXG5cdFx0XHRpZiAocHMubXkgJiYgbWUpIHtcblx0XHRcdFx0cXVlcnkuYW5kV2hlcmUobmV3IEJyYWNrZXRzKHFiID0+IHtcblx0XHRcdFx0XHRxYlxuXHRcdFx0XHRcdFx0LndoZXJlKCdnYW1lLnVzZXIxSWQgPSA6dXNlcklkJywgeyB1c2VySWQ6IG1lLmlkIH0pXG5cdFx0XHRcdFx0XHQub3JXaGVyZSgnZ2FtZS51c2VyMklkID0gOnVzZXJJZCcsIHsgdXNlcklkOiBtZS5pZCB9KTtcblx0XHRcdFx0fSkpO1xuXHRcdFx0fSBlbHNlIHtcblx0XHRcdFx0cXVlcnkuYW5kV2hlcmUoJ2dhbWUuaXNTdGFydGVkID0gVFJVRScpO1xuXHRcdFx0fVxuXG5cdFx0XHRjb25zdCBnYW1lcyA9IGF3YWl0IHF1ZXJ5LnRha2UocHMubGltaXQpLmdldE1hbnkoKTtcblxuXHRcdFx0cmV0dXJuIGF3YWl0IHRoaXMucmV2ZXJzaUdhbWVFbnRpdHlTZXJ2aWNlLnBhY2tMaXRlTWFueShnYW1lcyk7XG5cdFx0fSk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJJbmplY3QiLCJJbmplY3RhYmxlIiwiQnJhY2tldHMiLCJFbmRwb2ludCIsIlJldmVyc2lHYW1lRW50aXR5U2VydmljZSIsIkRJIiwiUXVlcnlTZXJ2aWNlIiwibWV0YSIsInJlcXVpcmVDcmVkZW50aWFsIiwicmVzIiwidHlwZSIsIm9wdGlvbmFsIiwibnVsbGFibGUiLCJpdGVtcyIsInJlZiIsInBhcmFtRGVmIiwicHJvcGVydGllcyIsImxpbWl0IiwibWluaW11bSIsIm1heGltdW0iLCJkZWZhdWx0Iiwic2luY2VJZCIsImZvcm1hdCIsInVudGlsSWQiLCJzaW5jZURhdGUiLCJ1bnRpbERhdGUiLCJteSIsInJlcXVpcmVkIiwicmV2ZXJzaUdhbWVzUmVwb3NpdG9yeSIsInJldmVyc2lHYW1lRW50aXR5U2VydmljZSIsInF1ZXJ5U2VydmljZSIsInBzIiwibWUiLCJxdWVyeSIsIm1ha2VQYWdpbmF0aW9uUXVlcnkiLCJjcmVhdGVRdWVyeUJ1aWxkZXIiLCJpbm5lckpvaW5BbmRTZWxlY3QiLCJhbmRXaGVyZSIsInFiIiwid2hlcmUiLCJ1c2VySWQiLCJpZCIsIm9yV2hlcmUiLCJnYW1lcyIsInRha2UiLCJnZXRNYW55IiwicGFja0xpdGVNYW55Il0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLE1BQU0sRUFBRUMsVUFBVSxRQUFRLGlCQUFpQjtBQUNwRCxTQUFTQyxRQUFRLFFBQVEsVUFBVTtBQUNuQyxTQUFTQyxRQUFRLFFBQVEseUJBQWdDO0FBQ3pELFNBQVNDLHdCQUF3QixRQUFRLHdEQUE4QztBQUN2RixTQUFTQyxFQUFFLFFBQVEsNEJBQWtCO0FBRXJDLFNBQVNDLFlBQVksUUFBUSxtQ0FBeUI7QUFFdEQsT0FBTyxNQUFNQyxPQUFPO0lBQ25CQyxtQkFBbUI7SUFFbkJDLEtBQUs7UUFDSkMsTUFBTTtRQUNOQyxVQUFVO1FBQU9DLFVBQVU7UUFDM0JDLE9BQU87WUFBRUMsS0FBSztRQUFrQjtJQUNqQztBQUNELEVBQVc7QUFFWCxPQUFPLE1BQU1DLFdBQVc7SUFDdkJMLE1BQU07SUFDTk0sWUFBWTtRQUNYQyxPQUFPO1lBQUVQLE1BQU07WUFBV1EsU0FBUztZQUFHQyxTQUFTO1lBQUtDLFNBQVM7UUFBRztRQUNoRUMsU0FBUztZQUFFWCxNQUFNO1lBQVVZLFFBQVE7UUFBYTtRQUNoREMsU0FBUztZQUFFYixNQUFNO1lBQVVZLFFBQVE7UUFBYTtRQUNoREUsV0FBVztZQUFFZCxNQUFNO1FBQVU7UUFDN0JlLFdBQVc7WUFBRWYsTUFBTTtRQUFVO1FBQzdCZ0IsSUFBSTtZQUFFaEIsTUFBTTtZQUFXVSxTQUFTO1FBQU07SUFDdkM7SUFDQU8sVUFBVSxFQUFFO0FBQ2IsRUFBVztBQUdYLGVBQWUscUJBQWN4Qjs7OztJQUM1QixZQUNDLEFBQ1F5QixzQkFBOEMsRUFFdEQsQUFBUUMsd0JBQWtELEVBQzFELEFBQVFDLFlBQTBCLENBQ2pDO1FBQ0QsS0FBSyxDQUFDdkIsTUFBTVEsVUFBVSxPQUFPZ0IsSUFBSUM7WUFDaEMsTUFBTUMsUUFBUSxJQUFJLENBQUNILFlBQVksQ0FBQ0ksbUJBQW1CLENBQUMsSUFBSSxDQUFDTixzQkFBc0IsQ0FBQ08sa0JBQWtCLENBQUMsU0FBU0osR0FBR1YsT0FBTyxFQUFFVSxHQUFHUixPQUFPLEVBQUVRLEdBQUdQLFNBQVMsRUFBRU8sR0FBR04sU0FBUyxFQUM1Slcsa0JBQWtCLENBQUMsY0FBYyxTQUNqQ0Esa0JBQWtCLENBQUMsY0FBYztZQUVuQyxJQUFJTCxHQUFHTCxFQUFFLElBQUlNLElBQUk7Z0JBQ2hCQyxNQUFNSSxRQUFRLENBQUMsSUFBSW5DLFNBQVNvQyxDQUFBQTtvQkFDM0JBLEdBQ0VDLEtBQUssQ0FBQywwQkFBMEI7d0JBQUVDLFFBQVFSLEdBQUdTLEVBQUU7b0JBQUMsR0FDaERDLE9BQU8sQ0FBQywwQkFBMEI7d0JBQUVGLFFBQVFSLEdBQUdTLEVBQUU7b0JBQUM7Z0JBQ3JEO1lBQ0QsT0FBTztnQkFDTlIsTUFBTUksUUFBUSxDQUFDO1lBQ2hCO1lBRUEsTUFBTU0sUUFBUSxNQUFNVixNQUFNVyxJQUFJLENBQUNiLEdBQUdkLEtBQUssRUFBRTRCLE9BQU87WUFFaEQsT0FBTyxNQUFNLElBQUksQ0FBQ2hCLHdCQUF3QixDQUFDaUIsWUFBWSxDQUFDSDtRQUN6RCxTQXZCUWYseUJBQUFBLDZCQUVBQywyQkFBQUEsK0JBQ0FDLGVBQUFBO0lBcUJUO0FBQ0Q7OzsyQkExQmFGIn0=