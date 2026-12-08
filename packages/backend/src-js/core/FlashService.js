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
import { DI } from "../di-symbols.js";
import { QueryService } from "./QueryService.js";
import { sqlLikeEscape } from "../misc/sql-like-escape.js";
export class FlashService {
    flashRepository;
    flashLikesRepository;
    queryService;
    constructor(flashRepository, flashLikesRepository, queryService){
        this.flashRepository = flashRepository;
        this.flashLikesRepository = flashLikesRepository;
        this.queryService = queryService;
    }
    /**
	 * 人気のあるPlay一覧を取得する.
	 */ async featured(opts) {
        const builder = this.flashRepository.createQueryBuilder('flash').andWhere('flash.likedCount > 0').andWhere('flash.visibility = :visibility', {
            visibility: 'public'
        }).addOrderBy('flash.likedCount', 'DESC').addOrderBy('flash.updatedAt', 'DESC').addOrderBy('flash.id', 'DESC');
        if (opts?.offset) {
            builder.skip(opts.offset);
        }
        builder.take(opts?.limit ?? 10);
        return await builder.getMany();
    }
    async myLikes(meId, opts) {
        const query = this.queryService.makePaginationQuery(this.flashLikesRepository.createQueryBuilder('like'), opts.sinceId, opts.untilId, opts.sinceDate, opts.untilDate).andWhere('like.userId = :meId', {
            meId
        }).leftJoinAndSelect('like.flash', 'flash');
        if (opts.search != null) {
            for (const word of opts.search.trim().split(' ')){
                query.andWhere(new Brackets((qb)=>{
                    qb.orWhere('flash.title ILIKE :search', {
                        search: `%${sqlLikeEscape(word)}%`
                    });
                    qb.orWhere('flash.summary ILIKE :search', {
                        search: `%${sqlLikeEscape(word)}%`
                    });
                }));
            }
        }
        const likes = await query.limit(opts.limit).getMany();
        return likes;
    }
    async search(searchQuery, opts) {
        const query = this.queryService.makePaginationQuery(this.flashRepository.createQueryBuilder('flash'), opts.sinceId, opts.untilId, opts.sinceDate, opts.untilDate).andWhere('flash.visibility = \'public\'');
        for (const word of searchQuery.trim().split(' ')){
            query.andWhere(new Brackets((qb)=>{
                qb.orWhere('flash.title ILIKE :search', {
                    search: `%${sqlLikeEscape(word)}%`
                });
                qb.orWhere('flash.summary ILIKE :search', {
                    search: `%${sqlLikeEscape(word)}%`
                });
            }));
        }
        const result = await query.limit(opts.limit).getMany();
        return result;
    }
}
FlashService = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.flashsRepository)),
    _ts_param(1, Inject(DI.flashLikesRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof FlashsRepository === "undefined" ? Object : FlashsRepository,
        typeof FlashLikesRepository === "undefined" ? Object : FlashLikesRepository,
        typeof QueryService === "undefined" ? Object : QueryService
    ])
], FlashService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9jb3JlL0ZsYXNoU2VydmljZS50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0LCBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHsgQnJhY2tldHMgfSBmcm9tICd0eXBlb3JtJztcbmltcG9ydCB7IERJIH0gZnJvbSAnQC9kaS1zeW1ib2xzLmpzJztcbmltcG9ydCB7IHR5cGUgRmxhc2hMaWtlc1JlcG9zaXRvcnksIE1pVXNlciwgdHlwZSBGbGFzaHNSZXBvc2l0b3J5IH0gZnJvbSAnQC9tb2RlbHMvXy5qcyc7XG5pbXBvcnQgeyBRdWVyeVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvUXVlcnlTZXJ2aWNlLmpzJztcbmltcG9ydCB7IHNxbExpa2VFc2NhcGUgfSBmcm9tICdAL21pc2Mvc3FsLWxpa2UtZXNjYXBlLmpzJztcblxuLyoqXG4gKiBNaXNza2V5UGxheemWouS/guOBrlNlcnZpY2VcbiAqL1xuQEluamVjdGFibGUoKVxuZXhwb3J0IGNsYXNzIEZsYXNoU2VydmljZSB7XG5cdGNvbnN0cnVjdG9yKFxuXHRcdEBJbmplY3QoREkuZmxhc2hzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIGZsYXNoUmVwb3NpdG9yeTogRmxhc2hzUmVwb3NpdG9yeSxcblxuXHRcdEBJbmplY3QoREkuZmxhc2hMaWtlc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSBmbGFzaExpa2VzUmVwb3NpdG9yeTogRmxhc2hMaWtlc1JlcG9zaXRvcnksXG5cblx0XHRwcml2YXRlIHF1ZXJ5U2VydmljZTogUXVlcnlTZXJ2aWNlLFxuXHQpIHtcblx0fVxuXG5cdC8qKlxuXHQgKiDkurrmsJfjga7jgYLjgotQbGF55LiA6Kan44KS5Y+W5b6X44GZ44KLLlxuXHQgKi9cblx0cHVibGljIGFzeW5jIGZlYXR1cmVkKG9wdHM/OiB7IG9mZnNldD86IG51bWJlciwgbGltaXQ6IG51bWJlciB9KSB7XG5cdFx0Y29uc3QgYnVpbGRlciA9IHRoaXMuZmxhc2hSZXBvc2l0b3J5LmNyZWF0ZVF1ZXJ5QnVpbGRlcignZmxhc2gnKVxuXHRcdFx0LmFuZFdoZXJlKCdmbGFzaC5saWtlZENvdW50ID4gMCcpXG5cdFx0XHQuYW5kV2hlcmUoJ2ZsYXNoLnZpc2liaWxpdHkgPSA6dmlzaWJpbGl0eScsIHsgdmlzaWJpbGl0eTogJ3B1YmxpYycgfSlcblx0XHRcdC5hZGRPcmRlckJ5KCdmbGFzaC5saWtlZENvdW50JywgJ0RFU0MnKVxuXHRcdFx0LmFkZE9yZGVyQnkoJ2ZsYXNoLnVwZGF0ZWRBdCcsICdERVNDJylcblx0XHRcdC5hZGRPcmRlckJ5KCdmbGFzaC5pZCcsICdERVNDJyk7XG5cblx0XHRpZiAob3B0cz8ub2Zmc2V0KSB7XG5cdFx0XHRidWlsZGVyLnNraXAob3B0cy5vZmZzZXQpO1xuXHRcdH1cblxuXHRcdGJ1aWxkZXIudGFrZShvcHRzPy5saW1pdCA/PyAxMCk7XG5cblx0XHRyZXR1cm4gYXdhaXQgYnVpbGRlci5nZXRNYW55KCk7XG5cdH1cblxuXHRwdWJsaWMgYXN5bmMgbXlMaWtlcyhtZUlkOiBNaVVzZXJbJ2lkJ10sIG9wdHM6IHsgc2luY2VJZD86IHN0cmluZywgdW50aWxJZD86IHN0cmluZywgc2luY2VEYXRlPzogbnVtYmVyLCB1bnRpbERhdGU/OiBudW1iZXIsIGxpbWl0PzogbnVtYmVyLCBzZWFyY2g/OiBzdHJpbmcgfCBudWxsIH0pIHtcblx0XHRjb25zdCBxdWVyeSA9IHRoaXMucXVlcnlTZXJ2aWNlLm1ha2VQYWdpbmF0aW9uUXVlcnkodGhpcy5mbGFzaExpa2VzUmVwb3NpdG9yeS5jcmVhdGVRdWVyeUJ1aWxkZXIoJ2xpa2UnKSwgb3B0cy5zaW5jZUlkLCBvcHRzLnVudGlsSWQsIG9wdHMuc2luY2VEYXRlLCBvcHRzLnVudGlsRGF0ZSlcblx0XHRcdC5hbmRXaGVyZSgnbGlrZS51c2VySWQgPSA6bWVJZCcsIHsgbWVJZCB9KVxuXHRcdFx0LmxlZnRKb2luQW5kU2VsZWN0KCdsaWtlLmZsYXNoJywgJ2ZsYXNoJyk7XG5cblx0XHRpZiAob3B0cy5zZWFyY2ggIT0gbnVsbCkge1xuXHRcdFx0Zm9yIChjb25zdCB3b3JkIG9mIG9wdHMuc2VhcmNoLnRyaW0oKS5zcGxpdCgnICcpKSB7XG5cdFx0XHRcdHF1ZXJ5LmFuZFdoZXJlKG5ldyBCcmFja2V0cyhxYiA9PiB7XG5cdFx0XHRcdFx0cWIub3JXaGVyZSgnZmxhc2gudGl0bGUgSUxJS0UgOnNlYXJjaCcsIHsgc2VhcmNoOiBgJSR7c3FsTGlrZUVzY2FwZSh3b3JkKX0lYCB9KTtcblx0XHRcdFx0XHRxYi5vcldoZXJlKCdmbGFzaC5zdW1tYXJ5IElMSUtFIDpzZWFyY2gnLCB7IHNlYXJjaDogYCUke3NxbExpa2VFc2NhcGUod29yZCl9JWAgfSk7XG5cdFx0XHRcdH0pKTtcblx0XHRcdH1cblx0XHR9XG5cblx0XHRjb25zdCBsaWtlcyA9IGF3YWl0IHF1ZXJ5XG5cdFx0XHQubGltaXQob3B0cy5saW1pdClcblx0XHRcdC5nZXRNYW55KCk7XG5cblx0XHRyZXR1cm4gbGlrZXM7XG5cdH1cblxuXHRwdWJsaWMgYXN5bmMgc2VhcmNoKHNlYXJjaFF1ZXJ5OiBzdHJpbmcsIG9wdHM6IHsgc2luY2VJZD86IHN0cmluZywgdW50aWxJZD86IHN0cmluZywgc2luY2VEYXRlPzogbnVtYmVyLCB1bnRpbERhdGU/OiBudW1iZXIsIGxpbWl0PzogbnVtYmVyIH0pIHtcblx0XHRjb25zdCBxdWVyeSA9IHRoaXMucXVlcnlTZXJ2aWNlLm1ha2VQYWdpbmF0aW9uUXVlcnkodGhpcy5mbGFzaFJlcG9zaXRvcnkuY3JlYXRlUXVlcnlCdWlsZGVyKCdmbGFzaCcpLCBvcHRzLnNpbmNlSWQsIG9wdHMudW50aWxJZCwgb3B0cy5zaW5jZURhdGUsIG9wdHMudW50aWxEYXRlKVxuXHRcdFx0LmFuZFdoZXJlKCdmbGFzaC52aXNpYmlsaXR5ID0gXFwncHVibGljXFwnJyk7XG5cblx0XHRmb3IgKGNvbnN0IHdvcmQgb2Ygc2VhcmNoUXVlcnkudHJpbSgpLnNwbGl0KCcgJykpIHtcblx0XHRcdHF1ZXJ5LmFuZFdoZXJlKG5ldyBCcmFja2V0cyhxYiA9PiB7XG5cdFx0XHRcdHFiLm9yV2hlcmUoJ2ZsYXNoLnRpdGxlIElMSUtFIDpzZWFyY2gnLCB7IHNlYXJjaDogYCUke3NxbExpa2VFc2NhcGUod29yZCl9JWAgfSk7XG5cdFx0XHRcdHFiLm9yV2hlcmUoJ2ZsYXNoLnN1bW1hcnkgSUxJS0UgOnNlYXJjaCcsIHsgc2VhcmNoOiBgJSR7c3FsTGlrZUVzY2FwZSh3b3JkKX0lYCB9KTtcblx0XHRcdH0pKTtcblx0XHR9XG5cblx0XHRjb25zdCByZXN1bHQgPSBhd2FpdCBxdWVyeVxuXHRcdFx0LmxpbWl0KG9wdHMubGltaXQpXG5cdFx0XHQuZ2V0TWFueSgpO1xuXG5cdFx0cmV0dXJuIHJlc3VsdDtcblx0fVxufVxuIl0sIm5hbWVzIjpbIkluamVjdCIsIkluamVjdGFibGUiLCJCcmFja2V0cyIsIkRJIiwiUXVlcnlTZXJ2aWNlIiwic3FsTGlrZUVzY2FwZSIsIkZsYXNoU2VydmljZSIsImZsYXNoUmVwb3NpdG9yeSIsImZsYXNoTGlrZXNSZXBvc2l0b3J5IiwicXVlcnlTZXJ2aWNlIiwiZmVhdHVyZWQiLCJvcHRzIiwiYnVpbGRlciIsImNyZWF0ZVF1ZXJ5QnVpbGRlciIsImFuZFdoZXJlIiwidmlzaWJpbGl0eSIsImFkZE9yZGVyQnkiLCJvZmZzZXQiLCJza2lwIiwidGFrZSIsImxpbWl0IiwiZ2V0TWFueSIsIm15TGlrZXMiLCJtZUlkIiwicXVlcnkiLCJtYWtlUGFnaW5hdGlvblF1ZXJ5Iiwic2luY2VJZCIsInVudGlsSWQiLCJzaW5jZURhdGUiLCJ1bnRpbERhdGUiLCJsZWZ0Sm9pbkFuZFNlbGVjdCIsInNlYXJjaCIsIndvcmQiLCJ0cmltIiwic3BsaXQiLCJxYiIsIm9yV2hlcmUiLCJsaWtlcyIsInNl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