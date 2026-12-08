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
import { NoteEntityService } from "../../../../core/entities/NoteEntityService.js";
import { DI } from "../../../../di-symbols.js";
import { FeaturedService } from "../../../../core/FeaturedService.js";
import { isUserRelated } from "../../../../misc/is-user-related.js";
import { CacheService } from "../../../../core/CacheService.js";
import { QueryService } from "../../../../core/QueryService.js";
export const meta = {
    tags: [
        'notes'
    ],
    requireCredential: false,
    allowGet: true,
    cacheSec: 3600,
    res: {
        type: 'array',
        optional: false,
        nullable: false,
        items: {
            type: 'object',
            optional: false,
            nullable: false,
            ref: 'Note'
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
        },
        channelId: {
            type: 'string',
            nullable: true,
            format: 'misskey:id'
        }
    },
    required: []
};
export default class _class extends Endpoint {
    notesRepository;
    cacheService;
    noteEntityService;
    featuredService;
    queryService;
    globalNotesRankingCache = [];
    globalNotesRankingCacheLastFetchedAt = 0;
    constructor(notesRepository, cacheService, noteEntityService, featuredService, queryService){
        super(meta, paramDef, async (ps, me)=>{
            let noteIds;
            if (ps.channelId) {
                noteIds = await this.featuredService.getInChannelNotesRanking(ps.channelId, 50);
            } else {
                if (this.globalNotesRankingCacheLastFetchedAt !== 0 && Date.now() - this.globalNotesRankingCacheLastFetchedAt < 1000 * 60 * 30) {
                    noteIds = this.globalNotesRankingCache;
                } else {
                    noteIds = await this.featuredService.getGlobalNotesRanking(100);
                    this.globalNotesRankingCache = noteIds;
                    this.globalNotesRankingCacheLastFetchedAt = Date.now();
                }
            }
            noteIds.sort((a, b)=>a > b ? -1 : 1);
            if (ps.untilId) {
                noteIds = noteIds.filter((id)=>id < ps.untilId);
            }
            noteIds = noteIds.slice(0, ps.limit);
            if (noteIds.length === 0) {
                return [];
            }
            const [userIdsWhoMeMuting, userIdsWhoBlockingMe] = me ? await Promise.all([
                this.cacheService.userMutingsCache.fetch(me.id),
                this.cacheService.userBlockedCache.fetch(me.id)
            ]) : [
                new Set(),
                new Set()
            ];
            const query = this.notesRepository.createQueryBuilder('note').where('note.id IN (:...noteIds)', {
                noteIds: noteIds
            }).innerJoinAndSelect('note.user', 'user').leftJoinAndSelect('note.reply', 'reply').leftJoinAndSelect('note.renote', 'renote').leftJoinAndSelect('reply.user', 'replyUser').leftJoinAndSelect('renote.user', 'renoteUser').leftJoinAndSelect('note.channel', 'channel');
            this.queryService.generateBlockedHostQueryForNote(query);
            this.queryService.generateSuspendedUserQueryForNote(query);
            const notes = (await query.getMany()).filter((note)=>{
                if (me && isUserRelated(note, userIdsWhoBlockingMe)) return false;
                if (me && isUserRelated(note, userIdsWhoMeMuting)) return false;
                return true;
            });
            notes.sort((a, b)=>a.id > b.id ? -1 : 1);
            return await this.noteEntityService.packMany(notes, me);
        }), this.notesRepository = notesRepository, this.cacheService = cacheService, this.noteEntityService = noteEntityService, this.featuredService = featuredService, this.queryService = queryService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.notesRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof NotesRepository === "undefined" ? Object : NotesRepository,
        typeof CacheService === "undefined" ? Object : CacheService,
        typeof NoteEntityService === "undefined" ? Object : NoteEntityService,
        typeof FeaturedService === "undefined" ? Object : FeaturedService,
        typeof QueryService === "undefined" ? Object : QueryService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9ub3Rlcy9mZWF0dXJlZC50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0LCBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHR5cGUgeyBOb3Rlc1JlcG9zaXRvcnkgfSBmcm9tICdAL21vZGVscy9fLmpzJztcbmltcG9ydCB7IEVuZHBvaW50IH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL2VuZHBvaW50LWJhc2UuanMnO1xuaW1wb3J0IHsgTm90ZUVudGl0eVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvZW50aXRpZXMvTm90ZUVudGl0eVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuaW1wb3J0IHsgRmVhdHVyZWRTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL0ZlYXR1cmVkU2VydmljZS5qcyc7XG5pbXBvcnQgeyBpc1VzZXJSZWxhdGVkIH0gZnJvbSAnQC9taXNjL2lzLXVzZXItcmVsYXRlZC5qcyc7XG5pbXBvcnQgeyBDYWNoZVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvQ2FjaGVTZXJ2aWNlLmpzJztcbmltcG9ydCB7IFF1ZXJ5U2VydmljZSB9IGZyb20gJ0AvY29yZS9RdWVyeVNlcnZpY2UuanMnO1xuXG5leHBvcnQgY29uc3QgbWV0YSA9IHtcblx0dGFnczogWydub3RlcyddLFxuXG5cdHJlcXVpcmVDcmVkZW50aWFsOiBmYWxzZSxcblx0YWxsb3dHZXQ6IHRydWUsXG5cdGNhY2hlU2VjOiAzNjAwLFxuXG5cdHJlczoge1xuXHRcdHR5cGU6ICdhcnJheScsXG5cdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0aXRlbXM6IHtcblx0XHRcdHR5cGU6ICdvYmplY3QnLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRyZWY6ICdOb3RlJyxcblx0XHR9LFxuXHR9LFxufSBhcyBjb25zdDtcblxuZXhwb3J0IGNvbnN0IHBhcmFtRGVmID0ge1xuXHR0eXBlOiAnb2JqZWN0Jyxcblx0cHJvcGVydGllczoge1xuXHRcdGxpbWl0OiB7IHR5cGU6ICdpbnRlZ2VyJywgbWluaW11bTogMSwgbWF4aW11bTogMTAwLCBkZWZhdWx0OiAxMCB9LFxuXHRcdHVudGlsSWQ6IHsgdHlwZTogJ3N0cmluZycsIGZvcm1hdDogJ21pc3NrZXk6aWQnIH0sXG5cdFx0Y2hhbm5lbElkOiB7IHR5cGU6ICdzdHJpbmcnLCBudWxsYWJsZTogdHJ1ZSwgZm9ybWF0OiAnbWlzc2tleTppZCcgfSxcblx0fSxcblx0cmVxdWlyZWQ6IFtdLFxufSBhcyBjb25zdDtcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGRlZmF1bHQgY2xhc3MgZXh0ZW5kcyBFbmRwb2ludDx0eXBlb2YgbWV0YSwgdHlwZW9mIHBhcmFtRGVmPiB7IC8vIGVzbGludC1kaXNhYmxlLWxpbmUgaW1wb3J0L25vLWRlZmF1bHQtZXhwb3J0XG5cdHByaXZhdGUgZ2xvYmFsTm90ZXNSYW5raW5nQ2FjaGU6IHN0cmluZ1tdID0gW107XG5cdHByaXZhdGUgZ2xvYmFsTm90ZXNSYW5raW5nQ2FjaGVMYXN0RmV0Y2hlZEF0ID0gMDtcblxuXHRjb25zdHJ1Y3Rvcihcblx0XHRASW5qZWN0KERJLm5vdGVzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIG5vdGVzUmVwb3NpdG9yeTogTm90ZXNSZXBvc2l0b3J5LFxuXG5cdFx0cHJpdmF0ZSBjYWNoZVNlcnZpY2U6IENhY2hlU2VydmljZSxcblx0XHRwcml2YXRlIG5vdGVFbnRpdHlTZXJ2aWNlOiBOb3RlRW50aXR5U2VydmljZSxcblx0XHRwcml2YXRlIGZlYXR1cmVkU2VydmljZTogRmVhdHVyZWRTZXJ2aWNlLFxuXHRcdHByaXZhdGUgcXVlcnlTZXJ2aWNlOiBRdWVyeVNlcnZpY2UsXG5cdCkge1xuXHRcdHN1cGVyKG1ldGEsIHBhcmFtRGVmLCBhc3luYyAocHMsIG1lKSA9PiB7XG5cdFx0XHRsZXQgbm90ZUlkczogc3RyaW5nW107XG5cdFx0XHRpZiAocHMuY2hhbm5lbElkKSB7XG5cdFx0XHRcdG5vdGVJZHMgPSBhd2FpdCB0aGlzLmZlYXR1cmVkU2VydmljZS5nZXRJbkNoYW5uZWxOb3Rlc1JhbmtpbmcocHMuY2hhbm5lbElkLCA1MCk7XG5cdFx0XHR9IGVsc2Uge1xuXHRcdFx0XHRpZiAodGhpcy5nbG9iYWxOb3Rlc1JhbmtpbmdDYWNoZUxhc3RGZXRjaGVkQXQgIT09IDAgJiYgKERhdGUubm93KCkgLSB0aGlzLmdsb2JhbE5vdGVzUmFua2luZ0NhY2hlTGFzdEZldGNoZWRBdCA8IDEwMDAgKiA2MCAqIDMwKSkge1xuXHRcdFx0XHRcdG5vdGVJZHMgPSB0aGlzLmdsb2JhbE5vdGVzUmFua2luZ0NhY2hlO1xuXHRcdFx0XHR9IGVsc2Uge1xuXHRcdFx0XHRcdG5vdGVJZHMgPSBhd2FpdCB0aGlzLmZlYXR1cmVkU2VydmljZS5nZXRHbG9iYWxOb3Rlc1JhbmtpbmcoMTAwKTtcblx0XHRcdFx0XHR0aGlzLmdsb2JhbE5vdGVzUmFua2luZ0NhY2hlID0gbm90ZUlkcztcblx0XHRcdFx0XHR0aGlzLmdsb2JhbE5vdGVzUmFua2luZ0NhY2hlTGFzdEZldGNoZWRBdCA9IERhdGUubm93KCk7XG5cdFx0XHRcdH1cblx0XHRcdH1cblxuXHRcdFx0bm90ZUlkcy5zb3J0KChhLCBiKSA9PiBhID4gYiA/IC0xIDogMSk7XG5cdFx0XHRpZiAocHMudW50aWxJZCkge1xuXHRcdFx0XHRub3RlSWRzID0gbm90ZUlkcy5maWx0ZXIoaWQgPT4gaWQgPCBwcy51bnRpbElkISk7XG5cdFx0XHR9XG5cdFx0XHRub3RlSWRzID0gbm90ZUlkcy5zbGljZSgwLCBwcy5saW1pdCk7XG5cblx0XHRcdGlmIChub3RlSWRzLmxlbmd0aCA9PT0gMCkge1xuXHRcdFx0XHRyZXR1cm4gW107XG5cdFx0XHR9XG5cblx0XHRcdGNvbnN0IFtcblx0XHRcdFx0dXNlcklkc1dob01lTXV0aW5nLFxuXHRcdFx0XHR1c2VySWRzV2hvQmxvY2tpbmdNZSxcblx0XHRcdF0gPSBtZSA/IGF3YWl0IFByb21pc2UuYWxsKFtcblx0XHRcdFx0dGhpcy5jYWNoZVNlcnZpY2UudXNlck11dGluZ3NDYWNoZS5mZXRjaChtZS5pZCksXG5cdFx0XHRcdHRoaXMuY2FjaGVTZXJ2aWNlLnVzZXJCbG9ja2VkQ2FjaGUuZmV0Y2gobWUuaWQpLFxuXHRcdFx0XSkgOiBbbmV3IFNldDxzdHJpbmc+KCksIG5ldyBTZXQ8c3RyaW5nPigpXTtcblxuXHRcdFx0Y29uc3QgcXVlcnkgPSB0aGlzLm5vdGVzUmVwb3NpdG9yeS5jcmVhdGVRdWVyeUJ1aWxkZXIoJ25vdGUnKVxuXHRcdFx0XHQud2hlcmUoJ25vdGUuaWQgSU4gKDouLi5ub3RlSWRzKScsIHsgbm90ZUlkczogbm90ZUlkcyB9KVxuXHRcdFx0XHQuaW5uZXJKb2luQW5kU2VsZWN0KCdub3RlLnVzZXInLCAndXNlcicpXG5cdFx0XHRcdC5sZWZ0Sm9pbkFuZFNlbGVjdCgnbm90ZS5yZXBseScsICdyZXBseScpXG5cdFx0XHRcdC5sZWZ0Sm9pbkFuZFNlbGVjdCgnbm90ZS5yZW5vdGUnLCAncmVub3RlJylcblx0XHRcdFx0LmxlZnRKb2luQW5kU2VsZWN0KCdyZXBseS51c2VyJywgJ3JlcGx5VXNlcicpXG5cdFx0XHRcdC5sZWZ0Sm9pbkFuZFNlbGVjdCgncmVub3RlLnVzZXInLCAncmVub3RlVXNlcicpXG5cdFx0XHRcdC5sZWZ0Sm9pbkFuZFNlbGVjdCgnbm90ZS5jaGFubmVsJywgJ2NoYW5uZWwnKTtcblxuXHRcdFx0dGhpcy5xdWVyeVNlcnZpY2UuZ2VuZXJhdGVCbG9ja2VkSG9zdFF1ZXJ5Rm9yTm90ZShxdWVyeSk7XG5cdFx0XHR0aGlzLnF1ZXJ5U2VydmljZS5nZW5lcmF0ZVN1c3BlbmRlZFVzZXJRdWVyeUZvck5vdGUocXVlcnkpO1xuXG5cdFx0XHRjb25zdCBub3RlcyA9IChhd2FpdCBxdWVyeS5nZXRNYW55KCkpLmZpbHRlcihub3RlID0+IHtcblx0XHRcdFx0aWYgKG1lICYmIGlzVXNlclJlbGF0ZWQobm90ZSwgdXNlcklkc1dob0Jsb2NraW5nTWUpKSByZXR1cm4gZmFsc2U7XG5cdFx0XHRcdGlmIChtZSAmJiBpc1VzZXJSZWxhdGVkKG5vdGUsIHVzZXJJZHNXaG9NZU11dGluZykpIHJldHVybiBmYWxzZTtcblxuXHRcdFx0XHRyZXR1cm4gdHJ1ZTtcblx0XHRcdH0pO1xuXG5cdFx0XHRub3Rlcy5zb3J0KChhLCBiKSA9PiBhLmlkID4gYi5pZCA/IC0xIDogMSk7XG5cblx0XHRcdHJldHVybiBhd2FpdCB0aGlzLm5vdGVFbnRpdHlTZXJ2aWNlLnBhY2tNYW55KG5vdGVzLCBtZSk7XG5cdFx0fSk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJJbmplY3QiLCJJbmplY3RhYmxlIiwiRW5kcG9pbnQiLCJOb3RlRW50aXR5U2VydmljZSIsIkRJIiwiRmVhdHVyZWRTZXJ2aWNlIiwiaXNVc2VyUmVsYXRlZCIsIkNhY2hlU2VydmljZSIsIlF1ZXJ5U2VydmljZSIsIm1ldGEiLCJ0YWdzIiwicmVxdWlyZUNyZWRlbnRpYWwiLCJhbGxvd0dldCIsImNhY2hlU2VjIiwicmVzIiwidHlwZSIsIm9wdGlvbmFsIiwibnVsbGFibGUiLCJpdGVtcyIsInJlZiIsInBhcmFtRGVmIiwicHJvcGVydGllcyIsImxpbWl0IiwibWluaW11bSIsIm1heGltdW0iLCJkZWZhdWx0IiwidW50aWxJZCIsImZvcm1hdCIsImNoYW5uZWxJZCIsInJlcXVpcmVkIiwiZ2xvYmFsTm90ZXNSYW5raW5nQ2FjaGUiLCJnbG9iYWxOb3Rlc1JhbmtpbmdDYWNoZUxhc3RGZXRjaGVkQXQiLCJub3Rlc1JlcG9zaXRvcnkiLCJjYWNoZVNlcnZpY2UiLCJub3RlRW50aXR5U2VydmljZSIsImZlYXR1cmVkU2VydmljZSIsInF1ZXJ5U2VydmljZSIsInBzIiwibWUiLCJub3RlSWRzIiwiZ2V0SW5DaGFubmVsTm90ZXNSYW5raW5nIiwiRGF0ZSIsIm5vdyIsImdldEdsb2JhbE5vdGVzUmFua2luZyIsInNvcnQiLCJhIiwiYiIsImZpbHRlciIsImlkIiwic2xpY2UiLCJsZW5ndGgiLCJ1c2VySWRzV2hvTWVNdXRpbmciLCJ1c2VySWRzV2hvQmxvY2tpbmdNZSIsIlByb21pc2UiLCJhbGwiLCJ1c2VyTXV0aW5nc0NhY2hlIiwiZmV0Y2giLCJ1c2VyQmxvY2tlZENhY2hlIiwiU2V0IiwicXVlcnkiLCJjcmVhdGVRdWVyeUJ1aWxkZXIiLCJ3aGVyZSIsImlubmVySm9pbkFuZFNlbGVjdCIsImxlZnRKb2luQW5kU2VsZWN0IiwiZ2VuZXJhdGVCbG9ja2VkSG9zdFF1ZXJ5Rm9yTm90ZSIsImdlbmVyYXRlU3VzcGVuZGVkVXNlclF1ZXJ5Rm9yTm90ZSIsIm5vdGVzIiwiZ2V0TWFueSIsIm5vdGUiLCJwYWNrTWFueSJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxNQUFNLEVBQUVDLFVBQVUsUUFBUSxpQkFBaUI7QUFFcEQsU0FBU0MsUUFBUSxRQUFRLHlCQUFnQztBQUN6RCxTQUFTQyxpQkFBaUIsUUFBUSxpREFBdUM7QUFDekUsU0FBU0MsRUFBRSxRQUFRLDRCQUFrQjtBQUNyQyxTQUFTQyxlQUFlLFFBQVEsc0NBQTRCO0FBQzVELFNBQVNDLGFBQWEsUUFBUSxzQ0FBNEI7QUFDMUQsU0FBU0MsWUFBWSxRQUFRLG1DQUF5QjtBQUN0RCxTQUFTQyxZQUFZLFFBQVEsbUNBQXlCO0FBRXRELE9BQU8sTUFBTUMsT0FBTztJQUNuQkMsTUFBTTtRQUFDO0tBQVE7SUFFZkMsbUJBQW1CO0lBQ25CQyxVQUFVO0lBQ1ZDLFVBQVU7SUFFVkMsS0FBSztRQUNKQyxNQUFNO1FBQ05DLFVBQVU7UUFBT0MsVUFBVTtRQUMzQkMsT0FBTztZQUNOSCxNQUFNO1lBQ05DLFVBQVU7WUFBT0MsVUFBVTtZQUMzQkUsS0FBSztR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