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
import { CacheService } from "../../../../core/CacheService.js";
import { isUserRelated } from "../../../../misc/is-user-related.js";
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
        userId: {
            type: 'string',
            format: 'misskey:id'
        }
    },
    required: [
        'userId'
    ]
};
export default class _class extends Endpoint {
    notesRepository;
    noteEntityService;
    featuredService;
    cacheService;
    queryService;
    constructor(notesRepository, noteEntityService, featuredService, cacheService, queryService){
        super(meta, paramDef, async (ps, me)=>{
            const userIdsWhoBlockingMe = me ? await this.cacheService.userBlockedCache.fetch(me.id) : new Set();
            // early return if me is blocked by requesting user
            if (userIdsWhoBlockingMe.has(ps.userId)) {
                return [];
            }
            let noteIds = await this.featuredService.getPerUserNotesRanking(ps.userId, 50);
            noteIds.sort((a, b)=>a > b ? -1 : 1);
            if (ps.untilId) {
                noteIds = noteIds.filter((id)=>id < ps.untilId);
            }
            noteIds = noteIds.slice(0, ps.limit);
            if (noteIds.length === 0) {
                return [];
            }
            const [userIdsWhoMeMuting] = me ? await Promise.all([
                this.cacheService.userMutingsCache.fetch(me.id)
            ]) : [
                new Set()
            ];
            const query = this.notesRepository.createQueryBuilder('note').where('note.id IN (:...noteIds)', {
                noteIds: noteIds
            }).innerJoinAndSelect('note.user', 'user').leftJoinAndSelect('note.reply', 'reply').leftJoinAndSelect('note.renote', 'renote').leftJoinAndSelect('reply.user', 'replyUser').leftJoinAndSelect('renote.user', 'renoteUser').leftJoinAndSelect('note.channel', 'channel');
            this.queryService.generateBlockedHostQueryForNote(query);
            this.queryService.generateSuspendedUserQueryForNote(query);
            const notes = (await query.getMany()).filter((note)=>{
                if (me && isUserRelated(note, userIdsWhoBlockingMe, false)) return false;
                if (me && isUserRelated(note, userIdsWhoMeMuting, true)) return false;
                return true;
            });
            notes.sort((a, b)=>a.id > b.id ? -1 : 1);
            return await this.noteEntityService.packMany(notes, me);
        }), this.notesRepository = notesRepository, this.noteEntityService = noteEntityService, this.featuredService = featuredService, this.cacheService = cacheService, this.queryService = queryService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.notesRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof NotesRepository === "undefined" ? Object : NotesRepository,
        typeof NoteEntityService === "undefined" ? Object : NoteEntityService,
        typeof FeaturedService === "undefined" ? Object : FeaturedService,
        typeof CacheService === "undefined" ? Object : CacheService,
        typeof QueryService === "undefined" ? Object : QueryService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy91c2Vycy9mZWF0dXJlZC1ub3Rlcy50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0LCBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHR5cGUgeyBOb3Rlc1JlcG9zaXRvcnkgfSBmcm9tICdAL21vZGVscy9fLmpzJztcbmltcG9ydCB7IEVuZHBvaW50IH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL2VuZHBvaW50LWJhc2UuanMnO1xuaW1wb3J0IHsgTm90ZUVudGl0eVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvZW50aXRpZXMvTm90ZUVudGl0eVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuaW1wb3J0IHsgRmVhdHVyZWRTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL0ZlYXR1cmVkU2VydmljZS5qcyc7XG5pbXBvcnQgeyBDYWNoZVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvQ2FjaGVTZXJ2aWNlLmpzJztcbmltcG9ydCB7IGlzVXNlclJlbGF0ZWQgfSBmcm9tICdAL21pc2MvaXMtdXNlci1yZWxhdGVkLmpzJztcbmltcG9ydCB7IFF1ZXJ5U2VydmljZSB9IGZyb20gJ0AvY29yZS9RdWVyeVNlcnZpY2UuanMnO1xuXG5leHBvcnQgY29uc3QgbWV0YSA9IHtcblx0dGFnczogWydub3RlcyddLFxuXG5cdHJlcXVpcmVDcmVkZW50aWFsOiBmYWxzZSxcblx0YWxsb3dHZXQ6IHRydWUsXG5cdGNhY2hlU2VjOiAzNjAwLFxuXG5cdHJlczoge1xuXHRcdHR5cGU6ICdhcnJheScsXG5cdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0aXRlbXM6IHtcblx0XHRcdHR5cGU6ICdvYmplY3QnLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRyZWY6ICdOb3RlJyxcblx0XHR9LFxuXHR9LFxufSBhcyBjb25zdDtcblxuZXhwb3J0IGNvbnN0IHBhcmFtRGVmID0ge1xuXHR0eXBlOiAnb2JqZWN0Jyxcblx0cHJvcGVydGllczoge1xuXHRcdGxpbWl0OiB7IHR5cGU6ICdpbnRlZ2VyJywgbWluaW11bTogMSwgbWF4aW11bTogMTAwLCBkZWZhdWx0OiAxMCB9LFxuXHRcdHVudGlsSWQ6IHsgdHlwZTogJ3N0cmluZycsIGZvcm1hdDogJ21pc3NrZXk6aWQnIH0sXG5cdFx0dXNlcklkOiB7IHR5cGU6ICdzdHJpbmcnLCBmb3JtYXQ6ICdtaXNza2V5OmlkJyB9LFxuXHR9LFxuXHRyZXF1aXJlZDogWyd1c2VySWQnXSxcbn0gYXMgY29uc3Q7XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBkZWZhdWx0IGNsYXNzIGV4dGVuZHMgRW5kcG9pbnQ8dHlwZW9mIG1ldGEsIHR5cGVvZiBwYXJhbURlZj4geyAvLyBlc2xpbnQtZGlzYWJsZS1saW5lIGltcG9ydC9uby1kZWZhdWx0LWV4cG9ydFxuXHRjb25zdHJ1Y3Rvcihcblx0XHRASW5qZWN0KERJLm5vdGVzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIG5vdGVzUmVwb3NpdG9yeTogTm90ZXNSZXBvc2l0b3J5LFxuXG5cdFx0cHJpdmF0ZSBub3RlRW50aXR5U2VydmljZTogTm90ZUVudGl0eVNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBmZWF0dXJlZFNlcnZpY2U6IEZlYXR1cmVkU2VydmljZSxcblx0XHRwcml2YXRlIGNhY2hlU2VydmljZTogQ2FjaGVTZXJ2aWNlLFxuXHRcdHByaXZhdGUgcXVlcnlTZXJ2aWNlOiBRdWVyeVNlcnZpY2UsXG5cdCkge1xuXHRcdHN1cGVyKG1ldGEsIHBhcmFtRGVmLCBhc3luYyAocHMsIG1lKSA9PiB7XG5cdFx0XHRjb25zdCB1c2VySWRzV2hvQmxvY2tpbmdNZSA9IG1lID8gYXdhaXQgdGhpcy5jYWNoZVNlcnZpY2UudXNlckJsb2NrZWRDYWNoZS5mZXRjaChtZS5pZCkgOiBuZXcgU2V0PHN0cmluZz4oKTtcblxuXHRcdFx0Ly8gZWFybHkgcmV0dXJuIGlmIG1lIGlzIGJsb2NrZWQgYnkgcmVxdWVzdGluZyB1c2VyXG5cdFx0XHRpZiAodXNlcklkc1dob0Jsb2NraW5nTWUuaGFzKHBzLnVzZXJJZCkpIHtcblx0XHRcdFx0cmV0dXJuIFtdO1xuXHRcdFx0fVxuXG5cdFx0XHRsZXQgbm90ZUlkcyA9IGF3YWl0IHRoaXMuZmVhdHVyZWRTZXJ2aWNlLmdldFBlclVzZXJOb3Rlc1JhbmtpbmcocHMudXNlcklkLCA1MCk7XG5cblx0XHRcdG5vdGVJZHMuc29ydCgoYSwgYikgPT4gYSA+IGIgPyAtMSA6IDEpO1xuXHRcdFx0aWYgKHBzLnVudGlsSWQpIHtcblx0XHRcdFx0bm90ZUlkcyA9IG5vdGVJZHMuZmlsdGVyKGlkID0+IGlkIDwgcHMudW50aWxJZCEpO1xuXHRcdFx0fVxuXHRcdFx0bm90ZUlkcyA9IG5vdGVJZHMuc2xpY2UoMCwgcHMubGltaXQpO1xuXG5cdFx0XHRpZiAobm90ZUlkcy5sZW5ndGggPT09IDApIHtcblx0XHRcdFx0cmV0dXJuIFtdO1xuXHRcdFx0fVxuXG5cdFx0XHRjb25zdCBbXG5cdFx0XHRcdHVzZXJJZHNXaG9NZU11dGluZyxcblx0XHRcdF0gPSBtZSA/IGF3YWl0IFByb21pc2UuYWxsKFtcblx0XHRcdFx0dGhpcy5jYWNoZVNlcnZpY2UudXNlck11dGluZ3NDYWNoZS5mZXRjaChtZS5pZCksXG5cdFx0XHRdKSA6IFtuZXcgU2V0PHN0cmluZz4oKV07XG5cblx0XHRcdGNvbnN0IHF1ZXJ5ID0gdGhpcy5ub3Rlc1JlcG9zaXRvcnkuY3JlYXRlUXVlcnlCdWlsZGVyKCdub3RlJylcblx0XHRcdFx0LndoZXJlKCdub3RlLmlkIElOICg6Li4ubm90ZUlkcyknLCB7IG5vdGVJZHM6IG5vdGVJZHMgfSlcblx0XHRcdFx0LmlubmVySm9pbkFuZFNlbGVjdCgnbm90ZS51c2VyJywgJ3VzZXInKVxuXHRcdFx0XHQubGVmdEpvaW5BbmRTZWxlY3QoJ25vdGUucmVwbHknLCAncmVwbHknKVxuXHRcdFx0XHQubGVmdEpvaW5BbmRTZWxlY3QoJ25vdGUucmVub3RlJywgJ3Jlbm90ZScpXG5cdFx0XHRcdC5sZWZ0Sm9pbkFuZFNlbGVjdCgncmVwbHkudXNlcicsICdyZXBseVVzZXInKVxuXHRcdFx0XHQubGVmdEpvaW5BbmRTZWxlY3QoJ3Jlbm90ZS51c2VyJywgJ3Jlbm90ZVVzZXInKVxuXHRcdFx0XHQubGVmdEpvaW5BbmRTZWxlY3QoJ25vdGUuY2hhbm5lbCcsICdjaGFubmVsJyk7XG5cblx0XHRcdHRoaXMucXVlcnlTZXJ2aWNlLmdlbmVyYXRlQmxvY2tlZEhvc3RRdWVyeUZvck5vdGUocXVlcnkpO1xuXHRcdFx0dGhpcy5xdWVyeVNlcnZpY2UuZ2VuZXJhdGVTdXNwZW5kZWRVc2VyUXVlcnlGb3JOb3RlKHF1ZXJ5KTtcblxuXHRcdFx0Y29uc3Qgbm90ZXMgPSAoYXdhaXQgcXVlcnkuZ2V0TWFueSgpKS5maWx0ZXIobm90ZSA9PiB7XG5cdFx0XHRcdGlmIChtZSAmJiBpc1VzZXJSZWxhdGVkKG5vdGUsIHVzZXJJZHNXaG9CbG9ja2luZ01lLCBmYWxzZSkpIHJldHVybiBmYWxzZTtcblx0XHRcdFx0aWYgKG1lICYmIGlzVXNlclJlbGF0ZWQobm90ZSwgdXNlcklkc1dob01lTXV0aW5nLCB0cnVlKSkgcmV0dXJuIGZhbHNlO1xuXG5cdFx0XHRcdHJldHVybiB0cnVlO1xuXHRcdFx0fSk7XG5cblx0XHRcdG5vdGVzLnNvcnQoKGEsIGIpID0+IGEuaWQgPiBiLmlkID8gLTEgOiAxKTtcblxuXHRcdFx0cmV0dXJuIGF3YWl0IHRoaXMubm90ZUVudGl0eVNlcnZpY2UucGFja01hbnkobm90ZXMsIG1lKTtcblx0XHR9KTtcblx0fVxufVxuIl0sIm5hbWVzIjpbIkluamVjdCIsIkluamVjdGFibGUiLCJFbmRwb2ludCIsIk5vdGVFbnRpdHlTZXJ2aWNlIiwiREkiLCJGZWF0dXJlZFNlcnZpY2UiLCJDYWNoZVNlcnZpY2UiLCJpc1VzZXJSZWxhdGVkIiwiUXVlcnlTZXJ2aWNlIiwibWV0YSIsInRhZ3MiLCJyZXF1aXJlQ3JlZGVudGlhbCIsImFsbG93R2V0IiwiY2FjaGVTZWMiLCJyZXMiLCJ0eXBlIiwib3B0aW9uYWwiLCJudWxsYWJsZSIsIml0ZW1zIiwicmVmIiwicGFyYW1EZWYiLCJwcm9wZXJ0aWVzIiwibGltaXQiLCJtaW5pbXVtIiwibWF4aW11bSIsImRlZmF1bHQiLCJ1bnRpbElkIiwiZm9ybWF0IiwidXNlcklkIiwicmVxdWlyZWQiLCJub3Rlc1JlcG9zaXRvcnkiLCJub3RlRW50aXR5U2VydmljZSIsImZlYXR1cmVkU2VydmljZSIsImNhY2hlU2VydmljZSIsInF1ZXJ5U2VydmljZSIsInBzIiwibWUiLCJ1c2VySWRzV2hvQmxvY2tpbmdNZSIsInVzZXJCbG9ja2VkQ2FjaGUiLCJmZXRjaCIsImlkIiwiU2V0IiwiaGFzIiwibm90ZUlkcyIsImdldFBlclVzZXJOb3Rlc1JhbmtpbmciLCJzb3J0IiwiYSIsImIiLCJmaWx0ZXIiLCJzbGljZSIsImxlbmd0aCIsInVzZXJJZHNXaG9NZU11dGluZyIsIlByb21pc2UiLCJhbGwiLCJ1c2VyTXV0aW5nc0NhY2hlIiwicXVlcnkiLCJjcmVhdGVRdWVyeUJ1aWxkZXIiLCJ3aGVyZSIsImlubmVySm9pbkFuZFNlbGVjdCIsImxlZnRKb2luQW5kU2VsZWN0IiwiZ2VuZXJhdGVCbG9ja2VkSG9zdFF1ZXJ5Rm9yTm90ZSIsImdlbmVyYXRlU3VzcGVuZGVkVXNlclF1ZXJ5Rm9yTm90ZSIsIm5vdGVzIiwiZ2V0TWFueSIsIm5vdGUiLCJwYWNrTWFueSJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxNQUFNLEVBQUVDLFVBQVUsUUFBUSxpQkFBaUI7QUFFcEQsU0FBU0MsUUFBUSxRQUFRLHlCQUFnQztBQUN6RCxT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