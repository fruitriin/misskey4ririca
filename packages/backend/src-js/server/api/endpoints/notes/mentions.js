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
 */ import { Brackets } from "typeorm";
import { Inject, Injectable } from "@nestjs/common";
import { Endpoint } from "../../endpoint-base.js";
import { QueryService } from "../../../../core/QueryService.js";
import { NoteEntityService } from "../../../../core/entities/NoteEntityService.js";
import { DI } from "../../../../di-symbols.js";
export const meta = {
    tags: [
        'notes'
    ],
    requireCredential: true,
    kind: 'read:account',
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
        following: {
            type: 'boolean',
            default: false
        },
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
        visibility: {
            type: 'string'
        }
    },
    required: []
};
export default class _class extends Endpoint {
    notesRepository;
    followingsRepository;
    noteEntityService;
    queryService;
    constructor(notesRepository, followingsRepository, noteEntityService, queryService){
        super(meta, paramDef, async (ps, me)=>{
            const followingQuery = this.followingsRepository.createQueryBuilder('following').select('following.followeeId').where('following.followerId = :followerId', {
                followerId: me.id
            });
            const query = this.queryService.makePaginationQuery(this.notesRepository.createQueryBuilder('note'), ps.sinceId, ps.untilId, ps.sinceDate, ps.untilDate).andWhere(new Brackets((qb)=>{
                qb // このmeIdAsListパラメータはqueryServiceのgenerateVisibilityQueryでセットされる
                .where(':meIdAsList <@ note.mentions').orWhere(':meIdAsList <@ note.visibleUserIds');
            }))// Avoid scanning primary key index
            .orderBy('CONCAT(note.id)', ps.sinceDate || ps.sinceId ? 'ASC' : 'DESC').innerJoinAndSelect('note.user', 'user').leftJoinAndSelect('note.reply', 'reply').leftJoinAndSelect('note.renote', 'renote').leftJoinAndSelect('reply.user', 'replyUser').leftJoinAndSelect('renote.user', 'renoteUser');
            this.queryService.generateVisibilityQuery(query, me);
            this.queryService.generateBaseNoteFilteringQuery(query, me);
            this.queryService.generateMutedNoteThreadQuery(query, me);
            if (ps.visibility) {
                query.andWhere('note.visibility = :visibility', {
                    visibility: ps.visibility
                });
            }
            if (ps.following) {
                query.andWhere(`((note.userId IN (${followingQuery.getQuery()})) OR (note.userId = :meId))`, {
                    meId: me.id
                });
                query.setParameters(followingQuery.getParameters());
            }
            const mentions = await query.limit(ps.limit).getMany();
            return await this.noteEntityService.packMany(mentions, me);
        }), this.notesRepository = notesRepository, this.followingsRepository = followingsRepository, this.noteEntityService = noteEntityService, this.queryService = queryService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.notesRepository)),
    _ts_param(1, Inject(DI.followingsRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof NotesRepository === "undefined" ? Object : NotesRepository,
        typeof FollowingsRepository === "undefined" ? Object : FollowingsRepository,
        typeof NoteEntityService === "undefined" ? Object : NoteEntityService,
        typeof QueryService === "undefined" ? Object : QueryService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9ub3Rlcy9tZW50aW9ucy50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgQnJhY2tldHMgfSBmcm9tICd0eXBlb3JtJztcbmltcG9ydCB7IEluamVjdCwgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB0eXBlIHsgTm90ZXNSZXBvc2l0b3J5LCBGb2xsb3dpbmdzUmVwb3NpdG9yeSB9IGZyb20gJ0AvbW9kZWxzL18uanMnO1xuaW1wb3J0IHsgRW5kcG9pbnQgfSBmcm9tICdAL3NlcnZlci9hcGkvZW5kcG9pbnQtYmFzZS5qcyc7XG5pbXBvcnQgeyBRdWVyeVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvUXVlcnlTZXJ2aWNlLmpzJztcbmltcG9ydCB7IE5vdGVFbnRpdHlTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL2VudGl0aWVzL05vdGVFbnRpdHlTZXJ2aWNlLmpzJztcbmltcG9ydCB7IERJIH0gZnJvbSAnQC9kaS1zeW1ib2xzLmpzJztcblxuZXhwb3J0IGNvbnN0IG1ldGEgPSB7XG5cdHRhZ3M6IFsnbm90ZXMnXSxcblxuXHRyZXF1aXJlQ3JlZGVudGlhbDogdHJ1ZSxcblx0a2luZDogJ3JlYWQ6YWNjb3VudCcsXG5cblx0cmVzOiB7XG5cdFx0dHlwZTogJ2FycmF5Jyxcblx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRpdGVtczoge1xuXHRcdFx0dHlwZTogJ29iamVjdCcsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdHJlZjogJ05vdGUnLFxuXHRcdH0sXG5cdH0sXG59IGFzIGNvbnN0O1xuXG5leHBvcnQgY29uc3QgcGFyYW1EZWYgPSB7XG5cdHR5cGU6ICdvYmplY3QnLFxuXHRwcm9wZXJ0aWVzOiB7XG5cdFx0Zm9sbG93aW5nOiB7IHR5cGU6ICdib29sZWFuJywgZGVmYXVsdDogZmFsc2UgfSxcblx0XHRsaW1pdDogeyB0eXBlOiAnaW50ZWdlcicsIG1pbmltdW06IDEsIG1heGltdW06IDEwMCwgZGVmYXVsdDogMTAgfSxcblx0XHRzaW5jZUlkOiB7IHR5cGU6ICdzdHJpbmcnLCBmb3JtYXQ6ICdtaXNza2V5OmlkJyB9LFxuXHRcdHVudGlsSWQ6IHsgdHlwZTogJ3N0cmluZycsIGZvcm1hdDogJ21pc3NrZXk6aWQnIH0sXG5cdFx0c2luY2VEYXRlOiB7IHR5cGU6ICdpbnRlZ2VyJyB9LFxuXHRcdHVudGlsRGF0ZTogeyB0eXBlOiAnaW50ZWdlcicgfSxcblx0XHR2aXNpYmlsaXR5OiB7IHR5cGU6ICdzdHJpbmcnIH0sXG5cdH0sXG5cdHJlcXVpcmVkOiBbXSxcbn0gYXMgY29uc3Q7XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBkZWZhdWx0IGNsYXNzIGV4dGVuZHMgRW5kcG9pbnQ8dHlwZW9mIG1ldGEsIHR5cGVvZiBwYXJhbURlZj4geyAvLyBlc2xpbnQtZGlzYWJsZS1saW5lIGltcG9ydC9uby1kZWZhdWx0LWV4cG9ydFxuXHRjb25zdHJ1Y3Rvcihcblx0XHRASW5qZWN0KERJLm5vdGVzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIG5vdGVzUmVwb3NpdG9yeTogTm90ZXNSZXBvc2l0b3J5LFxuXG5cdFx0QEluamVjdChESS5mb2xsb3dpbmdzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIGZvbGxvd2luZ3NSZXBvc2l0b3J5OiBGb2xsb3dpbmdzUmVwb3NpdG9yeSxcblxuXHRcdHByaXZhdGUgbm90ZUVudGl0eVNlcnZpY2U6IE5vdGVFbnRpdHlTZXJ2aWNlLFxuXHRcdHByaXZhdGUgcXVlcnlTZXJ2aWNlOiBRdWVyeVNlcnZpY2UsXG5cdCkge1xuXHRcdHN1cGVyKG1ldGEsIHBhcmFtRGVmLCBhc3luYyAocHMsIG1lKSA9PiB7XG5cdFx0XHRjb25zdCBmb2xsb3dpbmdRdWVyeSA9IHRoaXMuZm9sbG93aW5nc1JlcG9zaXRvcnkuY3JlYXRlUXVlcnlCdWlsZGVyKCdmb2xsb3dpbmcnKVxuXHRcdFx0XHQuc2VsZWN0KCdmb2xsb3dpbmcuZm9sbG93ZWVJZCcpXG5cdFx0XHRcdC53aGVyZSgnZm9sbG93aW5nLmZvbGxvd2VySWQgPSA6Zm9sbG93ZXJJZCcsIHsgZm9sbG93ZXJJZDogbWUuaWQgfSk7XG5cblx0XHRcdGNvbnN0IHF1ZXJ5ID0gdGhpcy5xdWVyeVNlcnZpY2UubWFrZVBhZ2luYXRpb25RdWVyeSh0aGlzLm5vdGVzUmVwb3NpdG9yeS5jcmVhdGVRdWVyeUJ1aWxkZXIoJ25vdGUnKSwgcHMuc2luY2VJZCwgcHMudW50aWxJZCwgcHMuc2luY2VEYXRlLCBwcy51bnRpbERhdGUpXG5cdFx0XHRcdC5hbmRXaGVyZShuZXcgQnJhY2tldHMocWIgPT4ge1xuXHRcdFx0XHRcdHFiIC8vIOOBk+OBrm1lSWRBc0xpc3Tjg5Hjg6njg6Hjg7zjgr/jga9xdWVyeVNlcnZpY2Xjga5nZW5lcmF0ZVZpc2liaWxpdHlRdWVyeeOBp+OCu+ODg+ODiOOBleOCjOOCi1xuXHRcdFx0XHRcdFx0LndoZXJlKCc6bWVJZEFzTGlzdCA8QCBub3RlLm1lbnRpb25zJylcblx0XHRcdFx0XHRcdC5vcldoZXJlKCc6bWVJZEFzTGlzdCA8QCBub3RlLnZpc2libGVVc2VySWRzJyk7XG5cdFx0XHRcdH0pKVxuXHRcdFx0XHQvLyBBdm9pZCBzY2FubmluZyBwcmltYXJ5IGtleSBpbmRleFxuXHRcdFx0XHQub3JkZXJCeSgnQ09OQ0FUKG5vdGUuaWQpJywgKHBzLnNpbmNlRGF0ZSB8fCBwcy5zaW5jZUlkKSA/ICdBU0MnIDogJ0RFU0MnKVxuXHRcdFx0XHQuaW5uZXJKb2luQW5kU2VsZWN0KCdub3RlLnVzZXInLCAndXNlcicpXG5cdFx0XHRcdC5sZWZ0Sm9pbkFuZFNlbGVjdCgnbm90ZS5yZXBseScsICdyZXBseScpXG5cdFx0XHRcdC5sZWZ0Sm9pbkFuZFNlbGVjdCgnbm90ZS5yZW5vdGUnLCAncmVub3RlJylcblx0XHRcdFx0LmxlZnRKb2luQW5kU2VsZWN0KCdyZXBseS51c2VyJywgJ3JlcGx5VXNlcicpXG5cdFx0XHRcdC5sZWZ0Sm9pbkFuZFNlbGVjdCgncmVub3RlLnVzZXInLCAncmVub3RlVXNlcicpO1xuXG5cdFx0XHR0aGlzLnF1ZXJ5U2VydmljZS5nZW5lcmF0ZVZpc2liaWxpdHlRdWVyeShxdWVyeSwgbWUpO1xuXHRcdFx0dGhpcy5xdWVyeVNlcnZpY2UuZ2VuZXJhdGVCYXNlTm90ZUZpbHRlcmluZ1F1ZXJ5KHF1ZXJ5LCBtZSk7XG5cdFx0XHR0aGlzLnF1ZXJ5U2VydmljZS5nZW5lcmF0ZU11dGVkTm90ZVRocmVhZFF1ZXJ5KHF1ZXJ5LCBtZSk7XG5cblx0XHRcdGlmIChwcy52aXNpYmlsaXR5KSB7XG5cdFx0XHRcdHF1ZXJ5LmFuZFdoZXJlKCdub3RlLnZpc2liaWxpdHkgPSA6dmlzaWJpbGl0eScsIHsgdmlzaWJpbGl0eTogcHMudmlzaWJpbGl0eSB9KTtcblx0XHRcdH1cblxuXHRcdFx0aWYgKHBzLmZvbGxvd2luZykge1xuXHRcdFx0XHRxdWVyeS5hbmRXaGVyZShgKChub3RlLnVzZXJJZCBJTiAoJHsgZm9sbG93aW5nUXVlcnkuZ2V0UXVlcnkoKSB9KSkgT1IgKG5vdGUudXNlcklkID0gOm1lSWQpKWAsIHsgbWVJZDogbWUuaWQgfSk7XG5cdFx0XHRcdHF1ZXJ5LnNldFBhcmFtZXRlcnMoZm9sbG93aW5nUXVlcnkuZ2V0UGFyYW1ldGVycygpKTtcblx0XHRcdH1cblxuXHRcdFx0Y29uc3QgbWVudGlvbnMgPSBhd2FpdCBxdWVyeS5saW1pdChwcy5saW1pdCkuZ2V0TWFueSgpO1xuXG5cdFx0XHRyZXR1cm4gYXdhaXQgdGhpcy5ub3RlRW50aXR5U2VydmljZS5wYWNrTWFueShtZW50aW9ucywgbWUpO1xuXHRcdH0pO1xuXHR9XG59XG4iXSwibmFtZXMiOlsiQnJhY2tldHMiLCJJbmplY3QiLCJJbmplY3RhYmxlIiwiRW5kcG9pbnQiLCJRdWVyeVNlcnZpY2UiLCJOb3RlRW50aXR5U2VydmljZSIsIkRJIiwibWV0YSIsInRhZ3MiLCJyZXF1aXJlQ3JlZGVudGlhbCIsImtpbmQiLCJyZXMiLCJ0eXBlIiwib3B0aW9uYWwiLCJudWxsYWJsZSIsIml0ZW1zIiwicmVmIiwicGFyYW1EZWYiLCJwcm9wZXJ0aWVzIiwiZm9sbG93aW5nIiwiZGVmYXVsdCIsImxpbWl0IiwibWluaW11bSIsIm1heGltdW0iLCJzaW5jZUlkIiwiZm9ybWF0IiwidW50aWxJZCIsInNpbmNlRGF0ZSIsInVudGlsRGF0ZSIsInZpc2liaWxpdHkiLCJyZXF1aXJlZCIsIm5vdGVzUmVwb3NpdG9yeSIsImZvbGxvd2luZ3NSZXBvc2l0b3J5Iiwibm90ZUVudGl0eVNlcnZpY2UiLCJxdWVyeVNlcnZpY2UiLCJwcyIsIm1lIiwiZm9sbG93aW5nUXVlcnkiLCJjcmVhdGVRdWVyeUJ1aWxkZXIiLCJzZWxlY3QiLCJ3aGVyZSIsImZvbGxvd2VySWQiLCJpZCIsInF1ZXJ5IiwibWFrZVBhZ2luYXRpb25RdWVyeSIsImFuZFdoZXJlIiwicWIiLCJvcldoZXJlIiwib3JkZXJCeSIsImlubmVySm9pbkFuZFNlbGVjdCIsImxlZnRKb2luQW5kU2VsZWN0IiwiZ2VuZXJhdGVWaXNpYmlsaXR5UXVlcnkiLCJnZW5lcmF0ZUJhc2VOb3RlRmlsdGVyaW5nUXVlcnkiLCJnZW5lcmF0ZU11dGVkTm90ZVRocmVhZFF1ZXJ5IiwiZ2V0UXVlcnkiLCJtZUlkIiwic2V0UGFyYW1ldGVycyIsImdldFBhcmFtZXRlcnMiLCJtZW50aW9ucyIsImdldE1hbnkiLCJwYWNrTWFueSJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxRQUFRLFFBQVEsVUFBVTtBQUNuQyxTQUFTQyxNQUFNLEVBQUVDLFVBQVUsUUFBUSxpQkFBaUI7QUFFcEQsU0FBU0MsUUFBUSxRQUFRLHlCQUFnQztBQUN6RCxTQUFTQyxZQUFZLFFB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