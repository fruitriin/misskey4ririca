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
import { DI } from "../../di-symbols.js";
import { bindThis } from "../../decorators.js";
import { IdService } from "../IdService.js";
export class AntennaEntityService {
    antennasRepository;
    idService;
    constructor(antennasRepository, idService){
        this.antennasRepository = antennasRepository;
        this.idService = idService;
    }
    async pack(src) {
        const antenna = typeof src === 'object' ? src : await this.antennasRepository.findOneByOrFail({
            id: src
        });
        return {
            id: antenna.id,
            createdAt: this.idService.parse(antenna.id).date.toISOString(),
            name: antenna.name,
            keywords: antenna.keywords,
            excludeKeywords: antenna.excludeKeywords,
            src: antenna.src,
            userListId: antenna.userListId,
            users: antenna.users,
            caseSensitive: antenna.caseSensitive,
            localOnly: antenna.localOnly,
            excludeBots: antenna.excludeBots,
            withReplies: antenna.withReplies,
            withFile: antenna.withFile,
            excludeNotesInSensitiveChannel: antenna.excludeNotesInSensitiveChannel,
            isActive: antenna.isActive,
            hasUnreadNote: false,
            notify: false
        };
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], AntennaEntityService.prototype, "pack", null);
AntennaEntityService = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.antennasRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof AntennasRepository === "undefined" ? Object : AntennasRepository,
        typeof IdService === "undefined" ? Object : IdService
    ])
], AntennaEntityService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uL3NyYy9jb3JlL2VudGl0aWVzL0FudGVubmFFbnRpdHlTZXJ2aWNlLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBJbmplY3QsIEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgeyBESSB9IGZyb20gJ0AvZGktc3ltYm9scy5qcyc7XG5pbXBvcnQgdHlwZSB7IEFudGVubmFzUmVwb3NpdG9yeSB9IGZyb20gJ0AvbW9kZWxzL18uanMnO1xuaW1wb3J0IHR5cGUgeyBQYWNrZWQgfSBmcm9tICdAL21pc2MvanNvbi1zY2hlbWEuanMnO1xuaW1wb3J0IHR5cGUgeyBNaUFudGVubmEgfSBmcm9tICdAL21vZGVscy9BbnRlbm5hLmpzJztcbmltcG9ydCB7IGJpbmRUaGlzIH0gZnJvbSAnQC9kZWNvcmF0b3JzLmpzJztcbmltcG9ydCB7IElkU2VydmljZSB9IGZyb20gJ0AvY29yZS9JZFNlcnZpY2UuanMnO1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgY2xhc3MgQW50ZW5uYUVudGl0eVNlcnZpY2Uge1xuXHRjb25zdHJ1Y3Rvcihcblx0XHRASW5qZWN0KERJLmFudGVubmFzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIGFudGVubmFzUmVwb3NpdG9yeTogQW50ZW5uYXNSZXBvc2l0b3J5LFxuXG5cdFx0cHJpdmF0ZSBpZFNlcnZpY2U6IElkU2VydmljZSxcblx0KSB7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIHBhY2soXG5cdFx0c3JjOiBNaUFudGVubmFbJ2lkJ10gfCBNaUFudGVubmEsXG5cdCk6IFByb21pc2U8UGFja2VkPCdBbnRlbm5hJz4+IHtcblx0XHRjb25zdCBhbnRlbm5hID0gdHlwZW9mIHNyYyA9PT0gJ29iamVjdCcgPyBzcmMgOiBhd2FpdCB0aGlzLmFudGVubmFzUmVwb3NpdG9yeS5maW5kT25lQnlPckZhaWwoeyBpZDogc3JjIH0pO1xuXG5cdFx0cmV0dXJuIHtcblx0XHRcdGlkOiBhbnRlbm5hLmlkLFxuXHRcdFx0Y3JlYXRlZEF0OiB0aGlzLmlkU2VydmljZS5wYXJzZShhbnRlbm5hLmlkKS5kYXRlLnRvSVNPU3RyaW5nKCksXG5cdFx0XHRuYW1lOiBhbnRlbm5hLm5hbWUsXG5cdFx0XHRrZXl3b3JkczogYW50ZW5uYS5rZXl3b3Jkcyxcblx0XHRcdGV4Y2x1ZGVLZXl3b3JkczogYW50ZW5uYS5leGNsdWRlS2V5d29yZHMsXG5cdFx0XHRzcmM6IGFudGVubmEuc3JjLFxuXHRcdFx0dXNlckxpc3RJZDogYW50ZW5uYS51c2VyTGlzdElkLFxuXHRcdFx0dXNlcnM6IGFudGVubmEudXNlcnMsXG5cdFx0XHRjYXNlU2Vuc2l0aXZlOiBhbnRlbm5hLmNhc2VTZW5zaXRpdmUsXG5cdFx0XHRsb2NhbE9ubHk6IGFudGVubmEubG9jYWxPbmx5LFxuXHRcdFx0ZXhjbHVkZUJvdHM6IGFudGVubmEuZXhjbHVkZUJvdHMsXG5cdFx0XHR3aXRoUmVwbGllczogYW50ZW5uYS53aXRoUmVwbGllcyxcblx0XHRcdHdpdGhGaWxlOiBhbnRlbm5hLndpdGhGaWxlLFxuXHRcdFx0ZXhjbHVkZU5vdGVzSW5TZW5zaXRpdmVDaGFubmVsOiBhbnRlbm5hLmV4Y2x1ZGVOb3Rlc0luU2Vuc2l0aXZlQ2hhbm5lbCxcblx0XHRcdGlzQWN0aXZlOiBhbnRlbm5hLmlzQWN0aXZlLFxuXHRcdFx0aGFzVW5yZWFkTm90ZTogZmFsc2UsIC8vIFRPRE9cblx0XHRcdG5vdGlmeTogZmFsc2UsIC8vIOW+jOaWueS6kuaPm+aAp+OBruOBn+OCgVxuXHRcdH07XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJJbmplY3QiLCJJbmplY3RhYmxlIiwiREkiLCJiaW5kVGhpcyIsIklkU2VydmljZSIsIkFudGVubmFFbnRpdHlTZXJ2aWNlIiwiYW50ZW5uYXNSZXBvc2l0b3J5IiwiaWRTZXJ2aWNlIiwicGFjayIsInNyYyIsImFudGVubmEiLCJmaW5kT25lQnlPckZhaWwiLCJpZCIsImNyZWF0ZWRBdCIsInBhcnNlIiwiZGF0ZSIsInRvSVNPU3RyaW5nIiwibmFtZSIsImtleXdvcmRzIiwiZXhjbHVkZUtleXdvcmRzIiwidXNlckxpc3RJZCIsInVzZXJzIiwiY2FzZVNlbnNpdGl2ZSIsImxvY2FsT25seSIsImV4Y2x1ZGVCb3RzIiwid2l0aFJlcGxpZXMiLCJ3aXRoRmlsZSIsImV4Y2x1ZGVOb3Rlc0luU2Vuc2l0aXZlQ2hhbm5lbCIsImlzQWN0aXZlIiwiaGFzVW5yZWFkTm90ZSIsIm5vdGlmeSJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxNQUFNLEVBQUVDLFVBQVUsUUFBUSxpQkFBaUI7QUFDcEQsU0FBU0MsRUFBRSxRQUFRLHNCQUFrQjtBQUlyQyxTQUFTQyxRQUFRLFFBQVEsc0JBQWtCO0FBQzNDLFNBQVNDLFNBQVMsUUFBUSxrQkFBc0I7QUFHaEQsT0FBTyxNQUFNQzs7O0lBQ1osWUFDQyxBQUNRQyxrQkFBc0MsRUFFOUMsQUFBUUMsU0FBb0IsQ0FDM0I7YUFIT0QscUJBQUFBO2FBRUFDLFlBQUFBO0lBRVQ7SUFFQSxNQUNhQyxLQUNaQyxHQUFnQyxFQUNIO1FBQzdCLE1BQU1DLFVBQVUsT0FBT0QsUUFBUSxXQUFXQSxNQUFNLE1BQU0sSUFBSSxDQUFDSCxrQkFBa0IsQ0FBQ0ssZUFBZSxDQUFDO1lBQUVDLElBQUlIO1FBQUk7UUFFeEcsT0FBTztZQUNORyxJQUFJRixRQUFRRSxFQUFFO1lBQ2RDLFdBQVcsSUFBSSxDQUFDTixTQUFTLENBQUNPLEtBQUssQ0FBQ0osUUFBUUUsRUFBRSxFQUFFRyxJQUFJLENBQUNDLFdBQVc7WUFDNURDLE1BQU1QLFFBQVFPLElBQUk7WUFDbEJDLFVBQVVSLFFBQVFRLFFBQVE7WUFDMUJDLGlCQUFpQlQsUUFBUVMsZUFBZTtZQUN4Q1YsS0FBS0MsUUFBUUQsR0FBRztZQUNoQlcsWUFBWVYsUUFBUVUsVUFBVTtZQUM5QkMsT0FBT1gsUUFBUVcsS0FBSztZQUNwQkMsZUFBZVosUUFBUVksYUFBYTtZQUNwQ0MsV0FBV2IsUUFBUWEsU0FBUztZQUM1QkMsYUFBYWQsUUFBUWMsV0FBVztZQUNoQ0MsYUFBYWYsUUFBUWUsV0FBVztZQUNoQ0MsVUFBVWhCLFFBQVFnQixRQUFRO1lBQzFCQyxnQ0FBZ0NqQixRQUFRaUIsOEJBQThCO1lBQ3RFQyxVQUFVbEIsUUFBUWtCLFFBQVE7WUFDMUJDLGVBQWU7WUFDZkMsUUFBUTtRQUNUO0lBQ0Q7QUFDRDs7Ozs7Ozs7Ozs7MkJBakNheEIifQ==