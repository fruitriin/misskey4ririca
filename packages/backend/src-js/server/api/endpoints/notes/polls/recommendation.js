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
 */ import { Brackets, In } from "typeorm";
import { Inject, Injectable } from "@nestjs/common";
import { Endpoint } from "../../../endpoint-base.js";
import { NoteEntityService } from "../../../../../core/entities/NoteEntityService.js";
import { DI } from "../../../../../di-symbols.js";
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
        limit: {
            type: 'integer',
            minimum: 1,
            maximum: 100,
            default: 10
        },
        offset: {
            type: 'integer',
            default: 0
        },
        excludeChannels: {
            type: 'boolean',
            default: false
        }
    },
    required: []
};
export default class _class extends Endpoint {
    notesRepository;
    pollsRepository;
    pollVotesRepository;
    mutingsRepository;
    noteEntityService;
    constructor(notesRepository, pollsRepository, pollVotesRepository, mutingsRepository, noteEntityService){
        super(meta, paramDef, async (ps, me)=>{
            const query = this.pollsRepository.createQueryBuilder('poll').where('poll.userHost IS NULL').andWhere('poll.userId != :meId', {
                meId: me.id
            }).andWhere('poll.noteVisibility = \'public\'').andWhere(new Brackets((qb)=>{
                qb.where('poll.expiresAt IS NULL').orWhere('poll.expiresAt > :now', {
                    now: new Date()
                });
            }));
            //#region exclude arleady voted polls
            const votedQuery = this.pollVotesRepository.createQueryBuilder('vote').select('vote.noteId').where('vote.userId = :meId', {
                meId: me.id
            });
            query.andWhere(`poll.noteId NOT IN (${votedQuery.getQuery()})`);
            query.setParameters(votedQuery.getParameters());
            //#endregion
            //#region mute
            const mutingQuery = this.mutingsRepository.createQueryBuilder('muting').select('muting.muteeId').where('muting.muterId = :muterId', {
                muterId: me.id
            });
            query.andWhere(`poll.userId NOT IN (${mutingQuery.getQuery()})`);
            query.setParameters(mutingQuery.getParameters());
            //#endregion
            //#region exclude channels
            if (ps.excludeChannels) {
                query.andWhere('poll.channelId IS NULL');
            }
            //#endregion
            const polls = await query.orderBy('poll.noteId', 'DESC').limit(ps.limit).offset(ps.offset).getMany();
            if (polls.length === 0) return [];
            const notes = await this.notesRepository.find({
                where: {
                    id: In(polls.map((poll)=>poll.noteId))
                },
                order: {
                    id: 'DESC'
                }
            });
            return await this.noteEntityService.packMany(notes, me, {
                detail: true
            });
        }), this.notesRepository = notesRepository, this.pollsRepository = pollsRepository, this.pollVotesRepository = pollVotesRepository, this.mutingsRepository = mutingsRepository, this.noteEntityService = noteEntityService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.notesRepository)),
    _ts_param(1, Inject(DI.pollsRepository)),
    _ts_param(2, Inject(DI.pollVotesRepository)),
    _ts_param(3, Inject(DI.mutingsRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof NotesRepository === "undefined" ? Object : NotesRepository,
        typeof PollsRepository === "undefined" ? Object : PollsRepository,
        typeof PollVotesRepository === "undefined" ? Object : PollVotesRepository,
        typeof MutingsRepository === "undefined" ? Object : MutingsRepository,
        typeof NoteEntityService === "undefined" ? Object : NoteEntityService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9ub3Rlcy9wb2xscy9yZWNvbW1lbmRhdGlvbi50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgQnJhY2tldHMsIEluIH0gZnJvbSAndHlwZW9ybSc7XG5pbXBvcnQgeyBJbmplY3QsIEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgdHlwZSB7IE5vdGVzUmVwb3NpdG9yeSwgTXV0aW5nc1JlcG9zaXRvcnksIFBvbGxzUmVwb3NpdG9yeSwgUG9sbFZvdGVzUmVwb3NpdG9yeSB9IGZyb20gJ0AvbW9kZWxzL18uanMnO1xuaW1wb3J0IHsgRW5kcG9pbnQgfSBmcm9tICdAL3NlcnZlci9hcGkvZW5kcG9pbnQtYmFzZS5qcyc7XG5pbXBvcnQgeyBOb3RlRW50aXR5U2VydmljZSB9IGZyb20gJ0AvY29yZS9lbnRpdGllcy9Ob3RlRW50aXR5U2VydmljZS5qcyc7XG5pbXBvcnQgeyBESSB9IGZyb20gJ0AvZGktc3ltYm9scy5qcyc7XG5cbmV4cG9ydCBjb25zdCBtZXRhID0ge1xuXHR0YWdzOiBbJ25vdGVzJ10sXG5cblx0cmVxdWlyZUNyZWRlbnRpYWw6IHRydWUsXG5cdGtpbmQ6ICdyZWFkOmFjY291bnQnLFxuXG5cdHJlczoge1xuXHRcdHR5cGU6ICdhcnJheScsXG5cdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0aXRlbXM6IHtcblx0XHRcdHR5cGU6ICdvYmplY3QnLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRyZWY6ICdOb3RlJyxcblx0XHR9LFxuXHR9LFxufSBhcyBjb25zdDtcblxuZXhwb3J0IGNvbnN0IHBhcmFtRGVmID0ge1xuXHR0eXBlOiAnb2JqZWN0Jyxcblx0cHJvcGVydGllczoge1xuXHRcdGxpbWl0OiB7IHR5cGU6ICdpbnRlZ2VyJywgbWluaW11bTogMSwgbWF4aW11bTogMTAwLCBkZWZhdWx0OiAxMCB9LFxuXHRcdG9mZnNldDogeyB0eXBlOiAnaW50ZWdlcicsIGRlZmF1bHQ6IDAgfSxcblx0XHRleGNsdWRlQ2hhbm5lbHM6IHsgdHlwZTogJ2Jvb2xlYW4nLCBkZWZhdWx0OiBmYWxzZSB9LFxuXHR9LFxuXHRyZXF1aXJlZDogW10sXG59IGFzIGNvbnN0O1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgZGVmYXVsdCBjbGFzcyBleHRlbmRzIEVuZHBvaW50PHR5cGVvZiBtZXRhLCB0eXBlb2YgcGFyYW1EZWY+IHsgLy8gZXNsaW50LWRpc2FibGUtbGluZSBpbXBvcnQvbm8tZGVmYXVsdC1leHBvcnRcblx0Y29uc3RydWN0b3IoXG5cdFx0QEluamVjdChESS5ub3Rlc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSBub3Rlc1JlcG9zaXRvcnk6IE5vdGVzUmVwb3NpdG9yeSxcblxuXHRcdEBJbmplY3QoREkucG9sbHNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgcG9sbHNSZXBvc2l0b3J5OiBQb2xsc1JlcG9zaXRvcnksXG5cblx0XHRASW5qZWN0KERJLnBvbGxWb3Rlc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSBwb2xsVm90ZXNSZXBvc2l0b3J5OiBQb2xsVm90ZXNSZXBvc2l0b3J5LFxuXG5cdFx0QEluamVjdChESS5tdXRpbmdzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIG11dGluZ3NSZXBvc2l0b3J5OiBNdXRpbmdzUmVwb3NpdG9yeSxcblxuXHRcdHByaXZhdGUgbm90ZUVudGl0eVNlcnZpY2U6IE5vdGVFbnRpdHlTZXJ2aWNlLFxuXHQpIHtcblx0XHRzdXBlcihtZXRhLCBwYXJhbURlZiwgYXN5bmMgKHBzLCBtZSkgPT4ge1xuXHRcdFx0Y29uc3QgcXVlcnkgPSB0aGlzLnBvbGxzUmVwb3NpdG9yeS5jcmVhdGVRdWVyeUJ1aWxkZXIoJ3BvbGwnKVxuXHRcdFx0XHQud2hlcmUoJ3BvbGwudXNlckhvc3QgSVMgTlVMTCcpXG5cdFx0XHRcdC5hbmRXaGVyZSgncG9sbC51c2VySWQgIT0gOm1lSWQnLCB7IG1lSWQ6IG1lLmlkIH0pXG5cdFx0XHRcdC5hbmRXaGVyZSgncG9sbC5ub3RlVmlzaWJpbGl0eSA9IFxcJ3B1YmxpY1xcJycpXG5cdFx0XHRcdC5hbmRXaGVyZShuZXcgQnJhY2tldHMocWIgPT4ge1xuXHRcdFx0XHRcdHFiXG5cdFx0XHRcdFx0XHQud2hlcmUoJ3BvbGwuZXhwaXJlc0F0IElTIE5VTEwnKVxuXHRcdFx0XHRcdFx0Lm9yV2hlcmUoJ3BvbGwuZXhwaXJlc0F0ID4gOm5vdycsIHsgbm93OiBuZXcgRGF0ZSgpIH0pO1xuXHRcdFx0XHR9KSk7XG5cblx0XHRcdC8vI3JlZ2lvbiBleGNsdWRlIGFybGVhZHkgdm90ZWQgcG9sbHNcblx0XHRcdGNvbnN0IHZvdGVkUXVlcnkgPSB0aGlzLnBvbGxWb3Rlc1JlcG9zaXRvcnkuY3JlYXRlUXVlcnlCdWlsZGVyKCd2b3RlJylcblx0XHRcdFx0LnNlbGVjdCgndm90ZS5ub3RlSWQnKVxuXHRcdFx0XHQud2hlcmUoJ3ZvdGUudXNlcklkID0gOm1lSWQnLCB7IG1lSWQ6IG1lLmlkIH0pO1xuXG5cdFx0XHRxdWVyeVxuXHRcdFx0XHQuYW5kV2hlcmUoYHBvbGwubm90ZUlkIE5PVCBJTiAoJHsgdm90ZWRRdWVyeS5nZXRRdWVyeSgpIH0pYCk7XG5cblx0XHRcdHF1ZXJ5LnNldFBhcmFtZXRlcnModm90ZWRRdWVyeS5nZXRQYXJhbWV0ZXJzKCkpO1xuXHRcdFx0Ly8jZW5kcmVnaW9uXG5cblx0XHRcdC8vI3JlZ2lvbiBtdXRlXG5cdFx0XHRjb25zdCBtdXRpbmdRdWVyeSA9IHRoaXMubXV0aW5nc1JlcG9zaXRvcnkuY3JlYXRlUXVlcnlCdWlsZGVyKCdtdXRpbmcnKVxuXHRcdFx0XHQuc2VsZWN0KCdtdXRpbmcubXV0ZWVJZCcpXG5cdFx0XHRcdC53aGVyZSgnbXV0aW5nLm11dGVySWQgPSA6bXV0ZXJJZCcsIHsgbXV0ZXJJZDogbWUuaWQgfSk7XG5cblx0XHRcdHF1ZXJ5XG5cdFx0XHRcdC5hbmRXaGVyZShgcG9sbC51c2VySWQgTk9UIElOICgkeyBtdXRpbmdRdWVyeS5nZXRRdWVyeSgpIH0pYCk7XG5cblx0XHRcdHF1ZXJ5LnNldFBhcmFtZXRlcnMobXV0aW5nUXVlcnkuZ2V0UGFyYW1ldGVycygpKTtcblx0XHRcdC8vI2VuZHJlZ2lvblxuXG5cdFx0XHQvLyNyZWdpb24gZXhjbHVkZSBjaGFubmVsc1xuXHRcdFx0aWYgKHBzLmV4Y2x1ZGVDaGFubmVscykge1xuXHRcdFx0XHRxdWVyeS5hbmRXaGVyZSgncG9sbC5jaGFubmVsSWQgSVMgTlVMTCcpO1xuXHRcdFx0fVxuXHRcdFx0Ly8jZW5kcmVnaW9uXG5cblx0XHRcdGNvbnN0IHBvbGxzID0gYXdhaXQgcXVlcnlcblx0XHRcdFx0Lm9yZGVyQnkoJ3BvbGwubm90ZUlkJywgJ0RFU0MnKVxuXHRcdFx0XHQubGltaXQocHMubGltaXQpXG5cdFx0XHRcdC5vZmZzZXQocHMub2Zmc2V0KVxuXHRcdFx0XHQuZ2V0TWFueSgpO1xuXG5cdFx0XHRpZiAocG9sbHMubGVuZ3RoID09PSAwKSByZXR1cm4gW107XG5cblx0XHRcdGNvbnN0IG5vdGVzID0gYXdhaXQgdGhpcy5ub3Rlc1JlcG9zaXRvcnkuZmluZCh7XG5cdFx0XHRcdHdoZXJlOiB7XG5cdFx0XHRcdFx0aWQ6IEluKHBvbGxzLm1hcChwb2xsID0+IHBvbGwubm90ZUlkKSksXG5cdFx0XHRcdH0sXG5cdFx0XHRcdG9yZGVyOiB7XG5cdFx0XHRcdFx0aWQ6ICdERVNDJyxcblx0XHRcdFx0fSxcblx0XHRcdH0pO1xuXG5cdFx0XHRyZXR1cm4gYXdhaXQgdGhpcy5ub3RlRW50aXR5U2VydmljZS5wYWNrTWFueShub3RlcywgbWUsIHtcblx0XHRcdFx0ZGV0YWlsOiB0cnVlLFxuXHRcdFx0fSk7XG5cdFx0fSk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJCcmFja2V0cyIsIkluIiwiSW5qZWN0IiwiSW5qZWN0YWJsZSIsIkVuZHBvaW50IiwiTm90ZUVudGl0eVNlcnZpY2UiLCJESSIsIm1ldGEiLCJ0YWdzIiwicmVxdWlyZUNyZWRlbnRpYWwiLCJraW5kIiwicmVzIiwidHlwZSIsIm9wdGlvbmFsIiwibnVsbGFibGUiLCJpdGVtcyIsInJlZiIsInBhcmFtRGVmIiwicHJvcGVydGllcyIsImxpbWl0IiwibWluaW11bSIsIm1heGltdW0iLCJkZWZhdWx0Iiwib2Zmc2V0IiwiZXhjbHVkZUNoYW5uZWxzIiwicmVxdWlyZWQiLCJub3Rlc1JlcG9zaXRvcnkiLCJwb2xsc1JlcG9zaXRvcnkiLCJwb2xsVm90ZXNSZXBvc2l0b3J5IiwibXV0aW5nc1JlcG9zaXRvcnkiLCJub3RlRW50aXR5U2VydmljZSIsInBzIiwibWUiLCJxdWVyeSIsImNyZWF0ZVF1ZXJ5QnVpbGRlciIsIndoZXJlIiwiYW5kV2hlcmUiLCJtZUlkIiwiaWQiLCJxYiIsIm9yV2hlcmUiLCJub3ciLCJEYXRlIiwidm90ZWRRdWVyeSIsInNlbGVjdCIsImdldFF1ZXJ5Iiwic2V0UGFyYW1ldGVycyIsImdldFBhcmFtZXRlcnMiLCJtdXRpbmdRdWVyeSIsIm11dGVySWQiLCJwb2xscyIsIm9yZGVyQnkiLCJnZXRNYW55IiwibGVuZ3RoIiwibm90ZXMiLCJmaW5kIiwibWFwIiwicG9sbCIsIm5vdGVJZCIsIm9yZGVyIiwicGFja01hbnkiLCJkZXRhaWwiXSwibWFwcGluZ3MiOiI7Ozs7Ozs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBU0EsUUFBUSxFQUFFQyxFQUFFLFFBQVEsVUFBVTtBQUN2QyxTQUFTQyxNQUFNLEVBQUVDLFVBQVUsUUFBUSxpQkFBaUI7QUFFcEQsU0FBU0MsUUFBUSxRQUFRLDRCQUFnQztBQUN6RCxTQUFTQyxpQkFBaUIsUUFBUSxvREFBdUM7QUFDekUsU0FBU0MsRUFBRSxRQUFRLCtCQUFrQjtBQUVyQyxPQUFPLE1BQU1DLE9BQU87SUFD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