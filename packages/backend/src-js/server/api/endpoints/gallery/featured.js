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
import { GalleryPostEntityService } from "../../../../core/entities/GalleryPostEntityService.js";
import { DI } from "../../../../di-symbols.js";
import { FeaturedService } from "../../../../core/FeaturedService.js";
export const meta = {
    tags: [
        'gallery'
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
            ref: 'GalleryPost'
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
        untilId: {
            type: 'string',
            format: 'misskey:id'
        }
    },
    required: []
};
export default class _class extends Endpoint {
    galleryPostsRepository;
    galleryPostEntityService;
    featuredService;
    galleryPostsRankingCache = [];
    galleryPostsRankingCacheLastFetchedAt = 0;
    constructor(galleryPostsRepository, galleryPostEntityService, featuredService){
        super(meta, paramDef, async (ps, me)=>{
            let postIds;
            if (this.galleryPostsRankingCacheLastFetchedAt !== 0 && Date.now() - this.galleryPostsRankingCacheLastFetchedAt < 1000 * 60 * 30) {
                postIds = this.galleryPostsRankingCache;
            } else {
                postIds = await this.featuredService.getGalleryPostsRanking(100);
                this.galleryPostsRankingCache = postIds;
                this.galleryPostsRankingCacheLastFetchedAt = Date.now();
            }
            postIds.sort((a, b)=>a > b ? -1 : 1);
            if (ps.untilId) {
                postIds = postIds.filter((id)=>id < ps.untilId);
            }
            postIds = postIds.slice(0, ps.limit);
            if (postIds.length === 0) {
                return [];
            }
            const query = this.galleryPostsRepository.createQueryBuilder('post').where('post.id IN (:...postIds)', {
                postIds: postIds
            });
            const posts = await query.getMany();
            return await this.galleryPostEntityService.packMany(posts, me);
        }), this.galleryPostsRepository = galleryPostsRepository, this.galleryPostEntityService = galleryPostEntityService, this.featuredService = featuredService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.galleryPostsRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof GalleryPostsRepository === "undefined" ? Object : GalleryPostsRepository,
        typeof GalleryPostEntityService === "undefined" ? Object : GalleryPostEntityService,
        typeof FeaturedService === "undefined" ? Object : FeaturedService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9nYWxsZXJ5L2ZlYXR1cmVkLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBJbmplY3QsIEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgeyBFbmRwb2ludCB9IGZyb20gJ0Avc2VydmVyL2FwaS9lbmRwb2ludC1iYXNlLmpzJztcbmltcG9ydCB0eXBlIHsgR2FsbGVyeVBvc3RzUmVwb3NpdG9yeSB9IGZyb20gJ0AvbW9kZWxzL18uanMnO1xuaW1wb3J0IHsgR2FsbGVyeVBvc3RFbnRpdHlTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL2VudGl0aWVzL0dhbGxlcnlQb3N0RW50aXR5U2VydmljZS5qcyc7XG5pbXBvcnQgeyBESSB9IGZyb20gJ0AvZGktc3ltYm9scy5qcyc7XG5pbXBvcnQgeyBGZWF0dXJlZFNlcnZpY2UgfSBmcm9tICdAL2NvcmUvRmVhdHVyZWRTZXJ2aWNlLmpzJztcblxuZXhwb3J0IGNvbnN0IG1ldGEgPSB7XG5cdHRhZ3M6IFsnZ2FsbGVyeSddLFxuXG5cdHJlcXVpcmVDcmVkZW50aWFsOiBmYWxzZSxcblxuXHRyZXM6IHtcblx0XHR0eXBlOiAnYXJyYXknLFxuXHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdGl0ZW1zOiB7XG5cdFx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0cmVmOiAnR2FsbGVyeVBvc3QnLFxuXHRcdH0sXG5cdH0sXG59IGFzIGNvbnN0O1xuXG5leHBvcnQgY29uc3QgcGFyYW1EZWYgPSB7XG5cdHR5cGU6ICdvYmplY3QnLFxuXHRwcm9wZXJ0aWVzOiB7XG5cdFx0bGltaXQ6IHsgdHlwZTogJ2ludGVnZXInLCBtaW5pbXVtOiAxLCBtYXhpbXVtOiAxMDAsIGRlZmF1bHQ6IDEwIH0sXG5cdFx0dW50aWxJZDogeyB0eXBlOiAnc3RyaW5nJywgZm9ybWF0OiAnbWlzc2tleTppZCcgfSxcblx0fSxcblx0cmVxdWlyZWQ6IFtdLFxufSBhcyBjb25zdDtcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGRlZmF1bHQgY2xhc3MgZXh0ZW5kcyBFbmRwb2ludDx0eXBlb2YgbWV0YSwgdHlwZW9mIHBhcmFtRGVmPiB7IC8vIGVzbGludC1kaXNhYmxlLWxpbmUgaW1wb3J0L25vLWRlZmF1bHQtZXhwb3J0XG5cdHByaXZhdGUgZ2FsbGVyeVBvc3RzUmFua2luZ0NhY2hlOiBzdHJpbmdbXSA9IFtdO1xuXHRwcml2YXRlIGdhbGxlcnlQb3N0c1JhbmtpbmdDYWNoZUxhc3RGZXRjaGVkQXQgPSAwO1xuXG5cdGNvbnN0cnVjdG9yKFxuXHRcdEBJbmplY3QoREkuZ2FsbGVyeVBvc3RzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIGdhbGxlcnlQb3N0c1JlcG9zaXRvcnk6IEdhbGxlcnlQb3N0c1JlcG9zaXRvcnksXG5cblx0XHRwcml2YXRlIGdhbGxlcnlQb3N0RW50aXR5U2VydmljZTogR2FsbGVyeVBvc3RFbnRpdHlTZXJ2aWNlLFxuXHRcdHByaXZhdGUgZmVhdHVyZWRTZXJ2aWNlOiBGZWF0dXJlZFNlcnZpY2UsXG5cdCkge1xuXHRcdHN1cGVyKG1ldGEsIHBhcmFtRGVmLCBhc3luYyAocHMsIG1lKSA9PiB7XG5cdFx0XHRsZXQgcG9zdElkczogc3RyaW5nW107XG5cdFx0XHRpZiAodGhpcy5nYWxsZXJ5UG9zdHNSYW5raW5nQ2FjaGVMYXN0RmV0Y2hlZEF0ICE9PSAwICYmIChEYXRlLm5vdygpIC0gdGhpcy5nYWxsZXJ5UG9zdHNSYW5raW5nQ2FjaGVMYXN0RmV0Y2hlZEF0IDwgMTAwMCAqIDYwICogMzApKSB7XG5cdFx0XHRcdHBvc3RJZHMgPSB0aGlzLmdhbGxlcnlQb3N0c1JhbmtpbmdDYWNoZTtcblx0XHRcdH0gZWxzZSB7XG5cdFx0XHRcdHBvc3RJZHMgPSBhd2FpdCB0aGlzLmZlYXR1cmVkU2VydmljZS5nZXRHYWxsZXJ5UG9zdHNSYW5raW5nKDEwMCk7XG5cdFx0XHRcdHRoaXMuZ2FsbGVyeVBvc3RzUmFua2luZ0NhY2hlID0gcG9zdElkcztcblx0XHRcdFx0dGhpcy5nYWxsZXJ5UG9zdHNSYW5raW5nQ2FjaGVMYXN0RmV0Y2hlZEF0ID0gRGF0ZS5ub3coKTtcblx0XHRcdH1cblxuXHRcdFx0cG9zdElkcy5zb3J0KChhLCBiKSA9PiBhID4gYiA/IC0xIDogMSk7XG5cdFx0XHRpZiAocHMudW50aWxJZCkge1xuXHRcdFx0XHRwb3N0SWRzID0gcG9zdElkcy5maWx0ZXIoaWQgPT4gaWQgPCBwcy51bnRpbElkISk7XG5cdFx0XHR9XG5cdFx0XHRwb3N0SWRzID0gcG9zdElkcy5zbGljZSgwLCBwcy5saW1pdCk7XG5cblx0XHRcdGlmIChwb3N0SWRzLmxlbmd0aCA9PT0gMCkge1xuXHRcdFx0XHRyZXR1cm4gW107XG5cdFx0XHR9XG5cblx0XHRcdGNvbnN0IHF1ZXJ5ID0gdGhpcy5nYWxsZXJ5UG9zdHNSZXBvc2l0b3J5LmNyZWF0ZVF1ZXJ5QnVpbGRlcigncG9zdCcpXG5cdFx0XHRcdC53aGVyZSgncG9zdC5pZCBJTiAoOi4uLnBvc3RJZHMpJywgeyBwb3N0SWRzOiBwb3N0SWRzIH0pO1xuXG5cdFx0XHRjb25zdCBwb3N0cyA9IGF3YWl0IHF1ZXJ5LmdldE1hbnkoKTtcblxuXHRcdFx0cmV0dXJuIGF3YWl0IHRoaXMuZ2FsbGVyeVBvc3RFbnRpdHlTZXJ2aWNlLnBhY2tNYW55KHBvc3RzLCBtZSk7XG5cdFx0fSk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJJbmplY3QiLCJJbmplY3RhYmxlIiwiRW5kcG9pbnQiLCJHYWxsZXJ5UG9zdEVudGl0eVNlcnZpY2UiLCJESSIsIkZlYXR1cmVkU2VydmljZSIsIm1ldGEiLCJ0YWdzIiwicmVxdWlyZUNyZWRlbnRpYWwiLCJyZXMiLCJ0eXBlIiwib3B0aW9uYWwiLCJudWxsYWJsZSIsIml0ZW1zIiwicmVmIiwicGFyYW1EZWYiLCJwcm9wZXJ0aWVzIiwibGltaXQiLCJtaW5pbXVtIiwibWF4aW11bSIsImRlZmF1bHQiLCJ1bnRpbElkIiwiZm9ybWF0IiwicmVxdWlyZWQiLCJnYWxsZXJ5UG9zdHNSYW5raW5nQ2FjaGUiLCJnYWxsZXJ5UG9zdHNSYW5raW5nQ2FjaGVMYXN0RmV0Y2hlZEF0IiwiZ2FsbGVyeVBvc3RzUmVwb3NpdG9yeSIsImdhbGxlcnlQb3N0RW50aXR5U2VydmljZSIsImZlYXR1cmVkU2VydmljZSIsInBzIiwibWUiLCJwb3N0SWRzIiwiRGF0ZSIsIm5vdyIsImdldEdhbGxlcnlQb3N0c1JhbmtpbmciLCJzb3J0IiwiYSIsImIiLCJmaWx0ZXIiLCJpZCIsInNsaWNlIiwibGVuZ3RoIiwicXVlcnkiLCJjcmVhdGVRdWVyeUJ1aWxkZXIiLCJ3aGVyZSIsInBvc3RzIiwiZ2V0TWFueSIsInBhY2tNYW55Il0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLE1BQU0sRUFBRUMsVUFBVSxRQUFRLGlCQUFpQjtBQUNwRCxTQUFTQyxRQUFRLFFBQVEseUJBQWdDO0FBRXpELFNBQVNDLHdCQUF3QixRQUFRLHdEQUE4QztBQUN2RixTQUFTQyxFQUFFLFFBQVEsNEJBQWtCO0FBQ3JDLFNBQVNDLGVBQWUsUUFBUSxzQ0FBNEI7QUFFNUQsT0FBTyxNQUFNQyxPQUFPO0lBQ25CQyxNQUFNO1FBQUM7S0FBVTtJQUVqQkMsbUJBQW1CO0lBRW5CQyxLQUFLO1FBQ0pDLE1BQU07UUFDTkMsVUFBVTtRQUFPQyxVQUFVO1FBQzNCQyxPQUFPO1lBQ05ILE1BQU07WUFDTkMsVUFBVTtZQUFPQyxVQUFVO1lBQzNCRSxLQUFLO1FBQ047SUFDRDtBQUNELEVBQVc7QUFFWCxPQUFPLE1BQU1DLFdBQVc7SUFDdkJMLE1BQU07SUFDTk0sWUFBWTtRQUNYQyxPQUFPO1lBQUVQLE1BQU07WUFBV1EsU0FBUztZQUFHQyxTQUFTO1lBQUtDLFNBQVM7UUFBRztRQUNoRUMsU0FBUztZQUFFWCxNQUFNO1lBQVVZLFFBQVE7UUFBYTtJQUNqRDtJQUNBQyxVQUFVLEVBQUU7QUFDYixFQUFXO0FBR1gsZUFBZSxxQkFBY3JCOzs7O0lBQ3BCc0IsMkJBQXFDLEVBQUUsQ0FBQztJQUN4Q0Msd0NBQXdDLEVBQUU7SUFFbEQsWUFDQyxBQUNRQyxzQkFBOEMsRUFFdEQsQUFBUUMsd0JBQWtELEVBQzFELEFBQVFDLGVBQWdDLENBQ3ZDO1FBQ0QsS0FBSyxDQUFDdEIsTUFBTVMsVUFBVSxPQUFPYyxJQUFJQztZQUNoQyxJQUFJQztZQUNKLElBQUksSUFBSSxDQUFDTixxQ0FBcUMsS0FBSyxLQUFNTyxLQUFLQyxHQUFHLEtBQUssSUFBSSxDQUFDUixxQ0FBcUMsR0FBRyxPQUFPLEtBQUssSUFBSztnQkFDbklNLFVBQVUsSUFBSSxDQUFDUCx3QkFBd0I7WUFDeEMsT0FBTztnQkFDTk8sVUFBVSxNQUFNLElBQUksQ0FBQ0gsZUFBZSxDQUFDTSxzQkFBc0IsQ0FBQztnQkFDNUQsSUFBSSxDQUFDVix3QkFBd0IsR0FBR087Z0JBQ2hDLElBQUksQ0FBQ04scUNBQXFDLEdBQUdPLEtBQUtDLEdBQUc7WUFDdEQ7WUFFQUYsUUFBUUksSUFBSSxDQUFDLENBQUNDLEdBQUdDLElBQU1ELElBQUlDLElBQUksQ0FBQyxJQUFJO1lBQ3BDLElBQUlSLEdBQUdSLE9BQU8sRUFBRTtnQkFDZlUsVUFBVUEsUUFBUU8sTUFBTSxDQUFDQyxDQUFBQSxLQUFNQSxLQUFLVixHQUFHUixPQUFPO1lBQy9DO1lBQ0FVLFVBQVVBLFFBQVFTLEtBQUssQ0FBQyxHQUFHWCxHQUFHWixLQUFLO1lBRW5DLElBQUljLFFBQVFVLE1BQU0sS0FBSyxHQUFHO2dCQUN6QixPQUFPLEVBQUU7WUFDVjtZQUVBLE1BQU1DLFFBQVEsSUFBSSxDQUFDaEIsc0JBQXNCLENBQUNpQixrQkFBa0IsQ0FBQyxRQUMzREMsS0FBSyxDQUFDLDRCQUE0QjtnQkFBRWIsU0FBU0E7WUFBUTtZQUV2RCxNQUFNYyxRQUFRLE1BQU1ILE1BQU1JLE9BQU87WUFFakMsT0FBTyxNQUFNLElBQUksQ0FBQ25CLHdCQUF3QixDQUFDb0IsUUFBUSxDQUFDRixPQUFPZjtRQUM1RCxTQS9CUUoseUJBQUFBLDZCQUVBQywyQkFBQUEsK0JBQ0FDLGtCQUFBQTtJQTZCVDtBQUNEOzs7MkJBbENhRiJ9