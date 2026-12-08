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
import * as Redis from "ioredis";
import { Brackets } from "typeorm";
import { Endpoint } from "../../endpoint-base.js";
import { QueryService } from "../../../../core/QueryService.js";
import { DI } from "../../../../di-symbols.js";
import { NoteEntityService } from "../../../../core/entities/NoteEntityService.js";
import { IdService } from "../../../../core/IdService.js";
import { FanoutTimelineService } from "../../../../core/FanoutTimelineService.js";
import { ChannelMutingService } from "../../../../core/ChannelMutingService.js";
import { ApiError } from "../../error.js";
export const meta = {
    tags: [
        'role',
        'notes'
    ],
    requireCredential: true,
    kind: 'read:account',
    errors: {
        noSuchRole: {
            message: 'No such role.',
            code: 'NO_SUCH_ROLE',
            id: 'eb70323a-df61-4dd4-ad90-89c83c7cf26e'
        }
    },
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
        roleId: {
            type: 'string',
            format: 'misskey:id'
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
        }
    },
    required: [
        'roleId'
    ]
};
export default class _class extends Endpoint {
    redisForTimelines;
    notesRepository;
    rolesRepository;
    idService;
    noteEntityService;
    queryService;
    fanoutTimelineService;
    channelMutingService;
    constructor(redisForTimelines, notesRepository, rolesRepository, idService, noteEntityService, queryService, fanoutTimelineService, channelMutingService){
        super(meta, paramDef, async (ps, me)=>{
            const untilId = ps.untilId ?? (ps.untilDate ? this.idService.gen(ps.untilDate) : null);
            const sinceId = ps.sinceId ?? (ps.sinceDate ? this.idService.gen(ps.sinceDate) : null);
            const role = await this.rolesRepository.findOneBy({
                id: ps.roleId,
                isPublic: true
            });
            if (role == null) {
                throw new ApiError(meta.errors.noSuchRole);
            }
            if (!role.isExplorable) {
                return [];
            }
            let noteIds = await this.fanoutTimelineService.get(`roleTimeline:${role.id}`, untilId, sinceId);
            noteIds = noteIds.slice(0, ps.limit);
            if (noteIds.length === 0) {
                return [];
            }
            const query = this.notesRepository.createQueryBuilder('note').where('note.id IN (:...noteIds)', {
                noteIds: noteIds
            }).andWhere('(note.visibility = \'public\')').innerJoinAndSelect('note.user', 'user').leftJoinAndSelect('note.reply', 'reply').leftJoinAndSelect('note.renote', 'renote').leftJoinAndSelect('reply.user', 'replyUser').leftJoinAndSelect('renote.user', 'renoteUser');
            // -- ミュートされたチャンネル対策
            const mutingChannelIds = await this.channelMutingService.list({
                requestUserId: me.id
            }, {
                idOnly: true
            }).then((x)=>x.map((x)=>x.id));
            if (mutingChannelIds.length > 0) {
                query.andWhere(new Brackets((qb)=>{
                    qb.orWhere('note.channelId IS NULL');
                    qb.orWhere('note.channelId NOT IN (:...mutingChannelIds)', {
                        mutingChannelIds
                    });
                }));
                query.andWhere(new Brackets((qb)=>{
                    qb.orWhere('note.renoteChannelId IS NULL');
                    qb.orWhere('note.renoteChannelId NOT IN (:...mutingChannelIds)', {
                        mutingChannelIds
                    });
                }));
            }
            this.queryService.generateVisibilityQuery(query, me);
            this.queryService.generateBaseNoteFilteringQuery(query, me);
            const notes = await query.getMany();
            notes.sort((a, b)=>a.id > b.id ? -1 : 1);
            return await this.noteEntityService.packMany(notes, me);
        }), this.redisForTimelines = redisForTimelines, this.notesRepository = notesRepository, this.rolesRepository = rolesRepository, this.idService = idService, this.noteEntityService = noteEntityService, this.queryService = queryService, this.fanoutTimelineService = fanoutTimelineService, this.channelMutingService = channelMutingService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.redisForTimelines)),
    _ts_param(1, Inject(DI.notesRepository)),
    _ts_param(2, Inject(DI.rolesRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof Redis === "undefined" || typeof Redis.Redis === "undefined" ? Object : Redis.Redis,
        typeof NotesRepository === "undefined" ? Object : NotesRepository,
        typeof RolesRepository === "undefined" ? Object : RolesRepository,
        typeof IdService === "undefined" ? Object : IdService,
        typeof NoteEntityService === "undefined" ? Object : NoteEntityService,
        typeof QueryService === "undefined" ? Object : QueryService,
        typeof FanoutTimelineService === "undefined" ? Object : FanoutTimelineService,
        typeof ChannelMutingService === "undefined" ? Object : ChannelMutingService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9yb2xlcy9ub3Rlcy50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0LCBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0ICogYXMgUmVkaXMgZnJvbSAnaW9yZWRpcyc7XG5pbXBvcnQgeyBCcmFja2V0cyB9IGZyb20gJ3R5cGVvcm0nO1xuaW1wb3J0IHsgRW5kcG9pbnQgfSBmcm9tICdAL3NlcnZlci9hcGkvZW5kcG9pbnQtYmFzZS5qcyc7XG5pbXBvcnQgdHlwZSB7IE5vdGVzUmVwb3NpdG9yeSwgUm9sZXNSZXBvc2l0b3J5IH0gZnJvbSAnQC9tb2RlbHMvXy5qcyc7XG5pbXBvcnQgeyBRdWVyeVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvUXVlcnlTZXJ2aWNlLmpzJztcbmltcG9ydCB7IERJIH0gZnJvbSAnQC9kaS1zeW1ib2xzLmpzJztcbmltcG9ydCB7IE5vdGVFbnRpdHlTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL2VudGl0aWVzL05vdGVFbnRpdHlTZXJ2aWNlLmpzJztcbmltcG9ydCB7IElkU2VydmljZSB9IGZyb20gJ0AvY29yZS9JZFNlcnZpY2UuanMnO1xuaW1wb3J0IHsgRmFub3V0VGltZWxpbmVTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL0Zhbm91dFRpbWVsaW5lU2VydmljZS5qcyc7XG5pbXBvcnQgeyBDaGFubmVsTXV0aW5nU2VydmljZSB9IGZyb20gJ0AvY29yZS9DaGFubmVsTXV0aW5nU2VydmljZS5qcyc7XG5pbXBvcnQgeyBBcGlFcnJvciB9IGZyb20gJy4uLy4uL2Vycm9yLmpzJztcblxuZXhwb3J0IGNvbnN0IG1ldGEgPSB7XG5cdHRhZ3M6IFsncm9sZScsICdub3RlcyddLFxuXG5cdHJlcXVpcmVDcmVkZW50aWFsOiB0cnVlLFxuXHRraW5kOiAncmVhZDphY2NvdW50JyxcblxuXHRlcnJvcnM6IHtcblx0XHRub1N1Y2hSb2xlOiB7XG5cdFx0XHRtZXNzYWdlOiAnTm8gc3VjaCByb2xlLicsXG5cdFx0XHRjb2RlOiAnTk9fU1VDSF9ST0xFJyxcblx0XHRcdGlkOiAnZWI3MDMyM2EtZGY2MS00ZGQ0LWFkOTAtODljODNjN2NmMjZlJyxcblx0XHR9LFxuXHR9LFxuXG5cdHJlczoge1xuXHRcdHR5cGU6ICdhcnJheScsXG5cdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0aXRlbXM6IHtcblx0XHRcdHR5cGU6ICdvYmplY3QnLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRyZWY6ICdOb3RlJyxcblx0XHR9LFxuXHR9LFxufSBhcyBjb25zdDtcblxuZXhwb3J0IGNvbnN0IHBhcmFtRGVmID0ge1xuXHR0eXBlOiAnb2JqZWN0Jyxcblx0cHJvcGVydGllczoge1xuXHRcdHJvbGVJZDogeyB0eXBlOiAnc3RyaW5nJywgZm9ybWF0OiAnbWlzc2tleTppZCcgfSxcblx0XHRsaW1pdDogeyB0eXBlOiAnaW50ZWdlcicsIG1pbmltdW06IDEsIG1heGltdW06IDEwMCwgZGVmYXVsdDogMTAgfSxcblx0XHRzaW5jZUlkOiB7IHR5cGU6ICdzdHJpbmcnLCBmb3JtYXQ6ICdtaXNza2V5OmlkJyB9LFxuXHRcdHVudGlsSWQ6IHsgdHlwZTogJ3N0cmluZycsIGZvcm1hdDogJ21pc3NrZXk6aWQnIH0sXG5cdFx0c2luY2VEYXRlOiB7IHR5cGU6ICdpbnRlZ2VyJyB9LFxuXHRcdHVudGlsRGF0ZTogeyB0eXBlOiAnaW50ZWdlcicgfSxcblx0fSxcblx0cmVxdWlyZWQ6IFsncm9sZUlkJ10sXG59IGFzIGNvbnN0O1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgZGVmYXVsdCBjbGFzcyBleHRlbmRzIEVuZHBvaW50PHR5cGVvZiBtZXRhLCB0eXBlb2YgcGFyYW1EZWY+IHsgLy8gZXNsaW50LWRpc2FibGUtbGluZSBpbXBvcnQvbm8tZGVmYXVsdC1leHBvcnRcblx0Y29uc3RydWN0b3IoXG5cdFx0QEluamVjdChESS5yZWRpc0ZvclRpbWVsaW5lcylcblx0XHRwcml2YXRlIHJlZGlzRm9yVGltZWxpbmVzOiBSZWRpcy5SZWRpcyxcblxuXHRcdEBJbmplY3QoREkubm90ZXNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgbm90ZXNSZXBvc2l0b3J5OiBOb3Rlc1JlcG9zaXRvcnksXG5cblx0XHRASW5qZWN0KERJLnJvbGVzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIHJvbGVzUmVwb3NpdG9yeTogUm9sZXNSZXBvc2l0b3J5LFxuXG5cdFx0cHJpdmF0ZSBpZFNlcnZpY2U6IElkU2VydmljZSxcblx0XHRwcml2YXRlIG5vdGVFbnRpdHlTZXJ2aWNlOiBOb3RlRW50aXR5U2VydmljZSxcblx0XHRwcml2YXRlIHF1ZXJ5U2VydmljZTogUXVlcnlTZXJ2aWNlLFxuXHRcdHByaXZhdGUgZmFub3V0VGltZWxpbmVTZXJ2aWNlOiBGYW5vdXRUaW1lbGluZVNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBjaGFubmVsTXV0aW5nU2VydmljZTogQ2hhbm5lbE11dGluZ1NlcnZpY2UsXG5cdCkge1xuXHRcdHN1cGVyKG1ldGEsIHBhcmFtRGVmLCBhc3luYyAocHMsIG1lKSA9PiB7XG5cdFx0XHRjb25zdCB1bnRpbElkID0gcHMudW50aWxJZCA/PyAocHMudW50aWxEYXRlID8gdGhpcy5pZFNlcnZpY2UuZ2VuKHBzLnVudGlsRGF0ZSEpIDogbnVsbCk7XG5cdFx0XHRjb25zdCBzaW5jZUlkID0gcHMuc2luY2VJZCA/PyAocHMuc2luY2VEYXRlID8gdGhpcy5pZFNlcnZpY2UuZ2VuKHBzLnNpbmNlRGF0ZSEpIDogbnVsbCk7XG5cblx0XHRcdGNvbnN0IHJvbGUgPSBhd2FpdCB0aGlzLnJvbGVzUmVwb3NpdG9yeS5maW5kT25lQnkoe1xuXHRcdFx0XHRpZDogcHMucm9sZUlkLFxuXHRcdFx0XHRpc1B1YmxpYzogdHJ1ZSxcblx0XHRcdH0pO1xuXG5cdFx0XHRpZiAocm9sZSA9PSBudWxsKSB7XG5cdFx0XHRcdHRocm93IG5ldyBBcGlFcnJvcihtZXRhLmVycm9ycy5ub1N1Y2hSb2xlKTtcblx0XHRcdH1cblx0XHRcdGlmICghcm9sZS5pc0V4cGxvcmFibGUpIHtcblx0XHRcdFx0cmV0dXJuIFtdO1xuXHRcdFx0fVxuXG5cdFx0XHRsZXQgbm90ZUlkcyA9IGF3YWl0IHRoaXMuZmFub3V0VGltZWxpbmVTZXJ2aWNlLmdldChgcm9sZVRpbWVsaW5lOiR7cm9sZS5pZH1gLCB1bnRpbElkLCBzaW5jZUlkKTtcblx0XHRcdG5vdGVJZHMgPSBub3RlSWRzLnNsaWNlKDAsIHBzLmxpbWl0KTtcblxuXHRcdFx0aWYgKG5vdGVJZHMubGVuZ3RoID09PSAwKSB7XG5cdFx0XHRcdHJldHVybiBbXTtcblx0XHRcdH1cblxuXHRcdFx0Y29uc3QgcXVlcnkgPSB0aGlzLm5vdGVzUmVwb3NpdG9yeS5jcmVhdGVRdWVyeUJ1aWxkZXIoJ25vdGUnKVxuXHRcdFx0XHQud2hlcmUoJ25vdGUuaWQgSU4gKDouLi5ub3RlSWRzKScsIHsgbm90ZUlkczogbm90ZUlkcyB9KVxuXHRcdFx0XHQuYW5kV2hlcmUoJyhub3RlLnZpc2liaWxpdHkgPSBcXCdwdWJsaWNcXCcpJylcblx0XHRcdFx0LmlubmVySm9pbkFuZFNlbGVjdCgnbm90ZS51c2VyJywgJ3VzZXInKVxuXHRcdFx0XHQubGVmdEpvaW5BbmRTZWxlY3QoJ25vdGUucmVwbHknLCAncmVwbHknKVxuXHRcdFx0XHQubGVmdEpvaW5BbmRTZWxlY3QoJ25vdGUucmVub3RlJywgJ3Jlbm90ZScpXG5cdFx0XHRcdC5sZWZ0Sm9pbkFuZFNlbGVjdCgncmVwbHkudXNlcicsICdyZXBseVVzZXInKVxuXHRcdFx0XHQubGVmdEpvaW5BbmRTZWxlY3QoJ3Jlbm90ZS51c2VyJywgJ3Jlbm90ZVVzZXInKTtcblxuXHRcdFx0Ly8gLS0g44Of44Ol44O844OI44GV44KM44Gf44OB44Oj44Oz44ON44Or5a++562WXG5cdFx0XHRjb25zdCBtdXRpbmdDaGFubmVsSWRzID0gYXdhaXQgdGhpcy5jaGFubmVsTXV0aW5nU2VydmljZVxuXHRcdFx0XHQubGlzdCh7IHJlcXVlc3RVc2VySWQ6IG1lLmlkIH0sIHsgaWRPbmx5OiB0cnVlIH0pXG5cdFx0XHRcdC50aGVuKHggPT4geC5tYXAoeCA9PiB4LmlkKSk7XG5cdFx0XHRpZiAobXV0aW5nQ2hhbm5lbElkcy5sZW5ndGggPiAwKSB7XG5cdFx0XHRcdHF1ZXJ5LmFuZFdoZXJlKG5ldyBCcmFja2V0cyhxYiA9PiB7XG5cdFx0XHRcdFx0cWIub3JXaGVyZSgnbm90ZS5jaGFubmVsSWQgSVMgTlVMTCcpO1xuXHRcdFx0XHRcdHFiLm9yV2hlcmUoJ25vdGUuY2hhbm5lbElkIE5PVCBJTiAoOi4uLm11dGluZ0NoYW5uZWxJZHMpJywgeyBtdXRpbmdDaGFubmVsSWRzIH0pO1xuXHRcdFx0XHR9KSk7XG5cdFx0XHRcdHF1ZXJ5LmFuZFdoZXJlKG5ldyBCcmFja2V0cyhxYiA9PiB7XG5cdFx0XHRcdFx0cWIub3JXaGVyZSgnbm90ZS5yZW5vdGVDaGFubmVsSWQgSVMgTlVMTCcpO1xuXHRcdFx0XHRcdHFiLm9yV2hlcmUoJ25vdGUucmVub3RlQ2hhbm5lbElkIE5PVCBJTiAoOi4uLm11dGluZ0NoYW5uZWxJZHMpJywgeyBtdXRpbmdDaGFubmVsSWRzIH0pO1xuXHRcdFx0XHR9KSk7XG5cdFx0XHR9XG5cblx0XHRcdHRoaXMucXVlcnlTZXJ2aWNlLmdlbmVyYXRlVmlzaWJpbGl0eVF1ZXJ5KHF1ZXJ5LCBtZSk7XG5cdFx0XHR0aGlzLnF1ZXJ5U2VydmljZS5nZW5lcmF0ZUJhc2VOb3RlRmlsdGVyaW5nUXVlcnkocXVlcnksIG1lKTtcblxuXHRcdFx0Y29uc3Qgbm90ZXMgPSBhd2FpdCBxdWVyeS5nZXRNYW55KCk7XG5cdFx0XHRub3Rlcy5zb3J0KChhLCBiKSA9PiBhLmlkID4gYi5pZCA/IC0xIDogMSk7XG5cblx0XHRcdHJldHVybiBhd2FpdCB0aGlzLm5vdGVFbnRpdHlTZXJ2aWNlLnBhY2tNYW55KG5vdGVzLCBtZSk7XG5cdFx0fSk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJJbmplY3QiLCJJbmplY3RhYmxlIiwiUmVkaXMiLCJCcmFja2V0cyIsIkVuZHBvaW50IiwiUXVlcnlTZXJ2aWNlIiwiREkiLCJOb3RlRW50aXR5U2VydmljZSIsIklkU2VydmljZSIsIkZhbm91dFRpbWVsaW5lU2VydmljZSIsIkNoYW5uZWxNdXRpbmdTZXJ2aWNlIiwiQXBpRXJyb3IiLCJtZXRhIiwidGFncyIsInJlcXVpcmVDcmVkZW50aWFsIiwia2luZCIsImVycm9ycyIsIm5vU3VjaFJvbGUiLCJtZXNzYWdlIiwiY29kZSIsImlkIiwicmVzIiwidHlwZSIsIm9wdGlvbmFsIiwibnVsbGFibGUiLCJpdGVtcyIsInJlZiIsInBhcmFtRGVmIiwicHJvcGVydGllcyIsInJvbGVJZCIsImZvcm1hdCIsImxpbWl0IiwibWluaW11bSIsIm1heGltdW0iLCJkZWZhdWx0Iiwic2luY2VJZCIsInVudGlsSWQiLCJzaW5jZURhdGUiLCJ1bnRpbERhdGUiLCJyZXF1aXJlZCIsInJlZGlzRm9yVGltZWxpbmVzIiwibm90ZXNSZXBvc2l0b3J5Iiwicm9sZXNSZXBvc2l0b3J5IiwiaWRTZXJ2aWNlIiwibm90ZUVudGl0eVNlcnZpY2UiLCJxdWVyeVNlcnZpY2UiLCJmYW5vdXRUaW1lbGluZVNlcnZpY2UiLCJjaGFubmVsTXV0aW5nU2VydmljZSIsInBzIiwibWUiLCJnZW4iLCJyb2xlIiwiZmluZE9uZUJ5IiwiaXNQdWJsaWMiLCJpc0V4cGxvcmFibGUiLCJub3RlSWRzIiwiZ2V0Iiwic2xpY2UiLCJsZW5ndGgiLCJxdWVyeSIsImNyZWF0ZVF1ZXJ5QnVpbGRlciIsIndoZXJlIiwiYW5kV2hlcmUiLCJpbm5lckpvaW5BbmRTZWxlY3QiLCJsZWZ0Sm9pbkFuZFNlbGVjdCIsIm11dGluZ0NoYW5uZWxJZHMiLCJsaXN0IiwicmVxdWVzdFVzZXJJZCIsImlkT25seSIsInRoZW4iLCJ4IiwibWFwIiwicWIiLCJvcldoZXJlIiwiZ2VuZXJhdGVWaXNpYmlsaXR5UXVlcnkiLCJnZW5lcmF0ZUJhc2VOb3RlRmlsdGVyaW5nUXVlcnkiLCJub3RlcyIsImdldE1hbnkiLCJzb3J0IiwiYSIsImIiLCJwYWNrTWFueSJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxNQUFNLEVBQUVDLFVBQVUsUUFBUSxpQkFBaUI7QUFDcEQsWUFBWUMsV0FBVyxVQUFVO0FBQ2pDLFNBQVNDLFFBQVEsUUFBUSxVQUFVO0FBQ25DLFNBQVNDLFFBQVEsUUFBUSx5QkFBZ0M7QUFFekQsU0FBU0MsWUFBWSxRQUFRLG1DQUF5QjtBQUN0RCxTQUFTQyxFQUFFLFFBQVEsNEJBQWtCO0FBQ3JDLFNBQVNDLGlCQUFpQixRQUFRLGlEQUF1QztBQUN6RSxTQUFTQyxTQUFTLFFBQVEsZ0NBQXNCO0FBQ2hELFNBQVNDLHFCQUFxQixRQUFRLDRDQUFrQztBQUN4RSxTQUFTQyxvQkFBb0IsUUFBUSwyQ0FBaUM7QUFDdEUsU0FBU0MsUUFBUSxRQUFRLGlCQUFpQjtBQUUxQyxPQUFPLE1BQU1DLE9BQU87SUFDbkJDLE1BQU07UUFBQztRQUFRO0tBQVE7SUFFdkJDLG1CQUFtQjtJQUNuQkMsTUFBTTtJQUVOQyxRQUFRO1FBQ1BDLFlBQVk7WUFDWEMsU0FBUztZQUNUQyxNQUFNO1lBQ05DLElBQUk7UUFDTDtJQUNEO0lBRUFDLEtBQUs7UUFDSkMsTUFBTTtRQUNOQyxVQUFVO1FBQU9DLFVBQVU7UUFDM0JDLE9BQU87WUFDTkgsTUFBTTtZQUNOQyxVQUFVO1lBQU9DLFVBQVU7WUFDM0JFLEtBQUs7UUFDTjtJQUNEO0FBQ0QsRUFBVztBQUVYLE9BQU8sTUFBTUMsV0FBVztJQUN2QkwsTUFBTTtJQUNOTSxZQUFZO1FBQ1hDLFFBQVE7WUFBRVAsTUFBTTtZQUFVUSxRQUFRO1FBQWE7UUFDL0NDLE9BQU87WUFBRVQsTUFBTTtZQUFXVSxTQUFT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