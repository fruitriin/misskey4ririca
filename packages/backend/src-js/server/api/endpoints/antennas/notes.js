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
import { QueryService } from "../../../../core/QueryService.js";
import { DI } from "../../../../di-symbols.js";
import { NoteEntityService } from "../../../../core/entities/NoteEntityService.js";
import { IdService } from "../../../../core/IdService.js";
import { FanoutTimelineService } from "../../../../core/FanoutTimelineService.js";
import { GlobalEventService } from "../../../../core/GlobalEventService.js";
import { trackPromise } from "../../../../misc/promise-tracker.js";
import { ChannelMutingService } from "../../../../core/ChannelMutingService.js";
import { ApiError } from "../../error.js";
export const meta = {
    tags: [
        'antennas',
        'account',
        'notes'
    ],
    requireCredential: true,
    kind: 'read:account',
    errors: {
        noSuchAntenna: {
            message: 'No such antenna.',
            code: 'NO_SUCH_ANTENNA',
            id: '850926e0-fd3b-49b6-b69a-b28a5dbd82fe'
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
        antennaId: {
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
        'antennaId'
    ]
};
export default class _class extends Endpoint {
    notesRepository;
    antennasRepository;
    idService;
    noteEntityService;
    queryService;
    fanoutTimelineService;
    globalEventService;
    channelMutingService;
    constructor(notesRepository, antennasRepository, idService, noteEntityService, queryService, fanoutTimelineService, globalEventService, channelMutingService){
        super(meta, paramDef, async (ps, me)=>{
            const untilId = ps.untilId ?? (ps.untilDate ? this.idService.gen(ps.untilDate) : null);
            const sinceId = ps.sinceId ?? (ps.sinceDate ? this.idService.gen(ps.sinceDate) : null);
            const antenna = await this.antennasRepository.findOneBy({
                id: ps.antennaId,
                userId: me.id
            });
            if (antenna == null) {
                throw new ApiError(meta.errors.noSuchAntenna);
            }
            // falseだった場合はアンテナの配信先が増えたことを通知したい
            const needPublishEvent = !antenna.isActive;
            antenna.isActive = true;
            antenna.lastUsedAt = new Date();
            trackPromise(this.antennasRepository.update(antenna.id, antenna));
            if (needPublishEvent) {
                this.globalEventService.publishInternalEvent('antennaUpdated', antenna);
            }
            let noteIds = await this.fanoutTimelineService.get(`antennaTimeline:${antenna.id}`, untilId, sinceId);
            noteIds = noteIds.slice(0, ps.limit);
            if (noteIds.length === 0) {
                return [];
            }
            const query = this.notesRepository.createQueryBuilder('note').where('note.id IN (:...noteIds)', {
                noteIds: noteIds
            }).innerJoinAndSelect('note.user', 'user').leftJoinAndSelect('note.reply', 'reply').leftJoinAndSelect('note.renote', 'renote').leftJoinAndSelect('reply.user', 'replyUser').leftJoinAndSelect('renote.user', 'renoteUser');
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
            // NOTE: センシティブ除外の設定はこのエンドポイントでは無視する。
            // https://github.com/misskey-dev/misskey/pull/15346#discussion_r1929950255
            this.queryService.generateVisibilityQuery(query, me);
            this.queryService.generateBaseNoteFilteringQuery(query, me);
            const notes = await query.getMany();
            if (sinceId != null && untilId == null) {
                notes.sort((a, b)=>a.id < b.id ? -1 : 1);
            } else {
                notes.sort((a, b)=>a.id > b.id ? -1 : 1);
            }
            return await this.noteEntityService.packMany(notes, me);
        }), this.notesRepository = notesRepository, this.antennasRepository = antennasRepository, this.idService = idService, this.noteEntityService = noteEntityService, this.queryService = queryService, this.fanoutTimelineService = fanoutTimelineService, this.globalEventService = globalEventService, this.channelMutingService = channelMutingService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.notesRepository)),
    _ts_param(1, Inject(DI.antennasRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof NotesRepository === "undefined" ? Object : NotesRepository,
        typeof AntennasRepository === "undefined" ? Object : AntennasRepository,
        typeof IdService === "undefined" ? Object : IdService,
        typeof NoteEntityService === "undefined" ? Object : NoteEntityService,
        typeof QueryService === "undefined" ? Object : QueryService,
        typeof FanoutTimelineService === "undefined" ? Object : FanoutTimelineService,
        typeof GlobalEventService === "undefined" ? Object : GlobalEventService,
        typeof ChannelMutingService === "undefined" ? Object : ChannelMutingService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9hbnRlbm5hcy9ub3Rlcy50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0LCBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0ICogYXMgUmVkaXMgZnJvbSAnaW9yZWRpcyc7XG5pbXBvcnQgeyBCcmFja2V0cyB9IGZyb20gJ3R5cGVvcm0nO1xuaW1wb3J0IHsgRW5kcG9pbnQgfSBmcm9tICdAL3NlcnZlci9hcGkvZW5kcG9pbnQtYmFzZS5qcyc7XG5pbXBvcnQgdHlwZSB7IE5vdGVzUmVwb3NpdG9yeSwgQW50ZW5uYXNSZXBvc2l0b3J5IH0gZnJvbSAnQC9tb2RlbHMvXy5qcyc7XG5pbXBvcnQgeyBRdWVyeVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvUXVlcnlTZXJ2aWNlLmpzJztcbmltcG9ydCB7IERJIH0gZnJvbSAnQC9kaS1zeW1ib2xzLmpzJztcbmltcG9ydCB7IE5vdGVFbnRpdHlTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL2VudGl0aWVzL05vdGVFbnRpdHlTZXJ2aWNlLmpzJztcbmltcG9ydCB7IElkU2VydmljZSB9IGZyb20gJ0AvY29yZS9JZFNlcnZpY2UuanMnO1xuaW1wb3J0IHsgRmFub3V0VGltZWxpbmVTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL0Zhbm91dFRpbWVsaW5lU2VydmljZS5qcyc7XG5pbXBvcnQgeyBHbG9iYWxFdmVudFNlcnZpY2UgfSBmcm9tICdAL2NvcmUvR2xvYmFsRXZlbnRTZXJ2aWNlLmpzJztcbmltcG9ydCB7IHRyYWNrUHJvbWlzZSB9IGZyb20gJ0AvbWlzYy9wcm9taXNlLXRyYWNrZXIuanMnO1xuaW1wb3J0IHsgQ2hhbm5lbE11dGluZ1NlcnZpY2UgfSBmcm9tICdAL2NvcmUvQ2hhbm5lbE11dGluZ1NlcnZpY2UuanMnO1xuaW1wb3J0IHsgQXBpRXJyb3IgfSBmcm9tICcuLi8uLi9lcnJvci5qcyc7XG5cbmV4cG9ydCBjb25zdCBtZXRhID0ge1xuXHR0YWdzOiBbJ2FudGVubmFzJywgJ2FjY291bnQnLCAnbm90ZXMnXSxcblxuXHRyZXF1aXJlQ3JlZGVudGlhbDogdHJ1ZSxcblxuXHRraW5kOiAncmVhZDphY2NvdW50JyxcblxuXHRlcnJvcnM6IHtcblx0XHRub1N1Y2hBbnRlbm5hOiB7XG5cdFx0XHRtZXNzYWdlOiAnTm8gc3VjaCBhbnRlbm5hLicsXG5cdFx0XHRjb2RlOiAnTk9fU1VDSF9BTlRFTk5BJyxcblx0XHRcdGlkOiAnODUwOTI2ZTAtZmQzYi00OWI2LWI2OWEtYjI4YTVkYmQ4MmZlJyxcblx0XHR9LFxuXHR9LFxuXG5cdHJlczoge1xuXHRcdHR5cGU6ICdhcnJheScsXG5cdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0aXRlbXM6IHtcblx0XHRcdHR5cGU6ICdvYmplY3QnLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRyZWY6ICdOb3RlJyxcblx0XHR9LFxuXHR9LFxufSBhcyBjb25zdDtcblxuZXhwb3J0IGNvbnN0IHBhcmFtRGVmID0ge1xuXHR0eXBlOiAnb2JqZWN0Jyxcblx0cHJvcGVydGllczoge1xuXHRcdGFudGVubmFJZDogeyB0eXBlOiAnc3RyaW5nJywgZm9ybWF0OiAnbWlzc2tleTppZCcgfSxcblx0XHRsaW1pdDogeyB0eXBlOiAnaW50ZWdlcicsIG1pbmltdW06IDEsIG1heGltdW06IDEwMCwgZGVmYXVsdDogMTAgfSxcblx0XHRzaW5jZUlkOiB7IHR5cGU6ICdzdHJpbmcnLCBmb3JtYXQ6ICdtaXNza2V5OmlkJyB9LFxuXHRcdHVudGlsSWQ6IHsgdHlwZTogJ3N0cmluZycsIGZvcm1hdDogJ21pc3NrZXk6aWQnIH0sXG5cdFx0c2luY2VEYXRlOiB7IHR5cGU6ICdpbnRlZ2VyJyB9LFxuXHRcdHVudGlsRGF0ZTogeyB0eXBlOiAnaW50ZWdlcicgfSxcblx0fSxcblx0cmVxdWlyZWQ6IFsnYW50ZW5uYUlkJ10sXG59IGFzIGNvbnN0O1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgZGVmYXVsdCBjbGFzcyBleHRlbmRzIEVuZHBvaW50PHR5cGVvZiBtZXRhLCB0eXBlb2YgcGFyYW1EZWY+IHsgLy8gZXNsaW50LWRpc2FibGUtbGluZSBpbXBvcnQvbm8tZGVmYXVsdC1leHBvcnRcblx0Y29uc3RydWN0b3IoXG5cdFx0QEluamVjdChESS5ub3Rlc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSBub3Rlc1JlcG9zaXRvcnk6IE5vdGVzUmVwb3NpdG9yeSxcblxuXHRcdEBJbmplY3QoREkuYW50ZW5uYXNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgYW50ZW5uYXNSZXBvc2l0b3J5OiBBbnRlbm5hc1JlcG9zaXRvcnksXG5cblx0XHRwcml2YXRlIGlkU2VydmljZTogSWRTZXJ2aWNlLFxuXHRcdHByaXZhdGUgbm90ZUVudGl0eVNlcnZpY2U6IE5vdGVFbnRpdHlTZXJ2aWNlLFxuXHRcdHByaXZhdGUgcXVlcnlTZXJ2aWNlOiBRdWVyeVNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBmYW5vdXRUaW1lbGluZVNlcnZpY2U6IEZhbm91dFRpbWVsaW5lU2VydmljZSxcblx0XHRwcml2YXRlIGdsb2JhbEV2ZW50U2VydmljZTogR2xvYmFsRXZlbnRTZXJ2aWNlLFxuXHRcdHByaXZhdGUgY2hhbm5lbE11dGluZ1NlcnZpY2U6IENoYW5uZWxNdXRpbmdTZXJ2aWNlLFxuXHQpIHtcblx0XHRzdXBlcihtZXRhLCBwYXJhbURlZiwgYXN5bmMgKHBzLCBtZSkgPT4ge1xuXHRcdFx0Y29uc3QgdW50aWxJZCA9IHBzLnVudGlsSWQgPz8gKHBzLnVudGlsRGF0ZSA/IHRoaXMuaWRTZXJ2aWNlLmdlbihwcy51bnRpbERhdGUhKSA6IG51bGwpO1xuXHRcdFx0Y29uc3Qgc2luY2VJZCA9IHBzLnNpbmNlSWQgPz8gKHBzLnNpbmNlRGF0ZSA/IHRoaXMuaWRTZXJ2aWNlLmdlbihwcy5zaW5jZURhdGUhKSA6IG51bGwpO1xuXG5cdFx0XHRjb25zdCBhbnRlbm5hID0gYXdhaXQgdGhpcy5hbnRlbm5hc1JlcG9zaXRvcnkuZmluZE9uZUJ5KHtcblx0XHRcdFx0aWQ6IHBzLmFudGVubmFJZCxcblx0XHRcdFx0dXNlcklkOiBtZS5pZCxcblx0XHRcdH0pO1xuXG5cdFx0XHRpZiAoYW50ZW5uYSA9PSBudWxsKSB7XG5cdFx0XHRcdHRocm93IG5ldyBBcGlFcnJvcihtZXRhLmVycm9ycy5ub1N1Y2hBbnRlbm5hKTtcblx0XHRcdH1cblxuXHRcdFx0Ly8gZmFsc2XjgaDjgaPjgZ/loLTlkIjjga/jgqLjg7Pjg4bjg4rjga7phY3kv6HlhYjjgYzlopfjgYjjgZ/jgZPjgajjgpLpgJrnn6XjgZfjgZ/jgYRcblx0XHRcdGNvbnN0IG5lZWRQdWJsaXNoRXZlbnQgPSAhYW50ZW5uYS5pc0FjdGl2ZTtcblxuXHRcdFx0YW50ZW5uYS5pc0FjdGl2ZSA9IHRydWU7XG5cdFx0XHRhbnRlbm5hLmxhc3RVc2VkQXQgPSBuZXcgRGF0ZSgpO1xuXHRcdFx0dHJhY2tQcm9taXNlKHRoaXMuYW50ZW5uYXNSZXBvc2l0b3J5LnVwZGF0ZShhbnRlbm5hLmlkLCBhbnRlbm5hKSk7XG5cblx0XHRcdGlmIChuZWVkUHVibGlzaEV2ZW50KSB7XG5cdFx0XHRcdHRoaXMuZ2xvYmFsRXZlbnRTZXJ2aWNlLnB1Ymxpc2hJbnRlcm5hbEV2ZW50KCdhbnRlbm5hVXBkYXRlZCcsIGFudGVubmEpO1xuXHRcdFx0fVxuXG5cdFx0XHRsZXQgbm90ZUlkcyA9IGF3YWl0IHRoaXMuZmFub3V0VGltZWxpbmVTZXJ2aWNlLmdldChgYW50ZW5uYVRpbWVsaW5lOiR7YW50ZW5uYS5pZH1gLCB1bnRpbElkLCBzaW5jZUlkKTtcblx0XHRcdG5vdGVJZHMgPSBub3RlSWRzLnNsaWNlKDAsIHBzLmxpbWl0KTtcblx0XHRcdGlmIChub3RlSWRzLmxlbmd0aCA9PT0gMCkge1xuXHRcdFx0XHRyZXR1cm4gW107XG5cdFx0XHR9XG5cblx0XHRcdGNvbnN0IHF1ZXJ5ID0gdGhpcy5ub3Rlc1JlcG9zaXRvcnkuY3JlYXRlUXVlcnlCdWlsZGVyKCdub3RlJylcblx0XHRcdFx0LndoZXJlKCdub3RlLmlkIElOICg6Li4ubm90ZUlkcyknLCB7IG5vdGVJZHM6IG5vdGVJZHMgfSlcblx0XHRcdFx0LmlubmVySm9pbkFuZFNlbGVjdCgnbm90ZS51c2VyJywgJ3VzZXInKVxuXHRcdFx0XHQubGVmdEpvaW5BbmRTZWxlY3QoJ25vdGUucmVwbHknLCAncmVwbHknKVxuXHRcdFx0XHQubGVmdEpvaW5BbmRTZWxlY3QoJ25vdGUucmVub3RlJywgJ3Jlbm90ZScpXG5cdFx0XHRcdC5sZWZ0Sm9pbkFuZFNlbGVjdCgncmVwbHkudXNlcicsICdyZXBseVVzZXInKVxuXHRcdFx0XHQubGVmdEpvaW5BbmRTZWxlY3QoJ3Jlbm90ZS51c2VyJywgJ3Jlbm90ZVVzZXInKTtcblxuXHRcdFx0Ly8gLS0g44Of44Ol44O844OI44GV44KM44Gf44OB44Oj44Oz44ON44Or5a++562WXG5cdFx0XHRjb25zdCBtdXRpbmdDaGFubmVsSWRzID0gYXdhaXQgdGhpcy5jaGFubmVsTXV0aW5nU2VydmljZVxuXHRcdFx0XHQubGlzdCh7IHJlcXVlc3RVc2VySWQ6IG1lLmlkIH0sIHsgaWRPbmx5OiB0cnVlIH0pXG5cdFx0XHRcdC50aGVuKHggPT4geC5tYXAoeCA9PiB4LmlkKSk7XG5cdFx0XHRpZiAobXV0aW5nQ2hhbm5lbElkcy5sZW5ndGggPiAwKSB7XG5cdFx0XHRcdHF1ZXJ5LmFuZFdoZXJlKG5ldyBCcmFja2V0cyhxYiA9PiB7XG5cdFx0XHRcdFx0cWIub3JXaGVyZSgnbm90ZS5jaGFubmVsSWQgSVMgTlVMTCcpO1xuXHRcdFx0XHRcdHFiLm9yV2hlcmUoJ25vdGUuY2hhbm5lbElkIE5PVCBJTiAoOi4uLm11dGluZ0NoYW5uZWxJZHMpJywgeyBtdXRpbmdDaGFubmVsSWRzIH0pO1xuXHRcdFx0XHR9KSk7XG5cdFx0XHRcdHF1ZXJ5LmFuZFdoZXJlKG5ldyBCcmFja2V0cyhxYiA9PiB7XG5cdFx0XHRcdFx0cWIub3JXaGVyZSgnbm90ZS5yZW5vdGVDaGFubmVsSWQgSVMgTlVMTCcpO1xuXHRcdFx0XHRcdHFiLm9yV2hlcmUoJ25vdGUucmVub3RlQ2hhbm5lbElkIE5PVCBJTiAoOi4uLm11dGluZ0NoYW5uZWxJZHMpJywgeyBtdXRpbmdDaGFubmVsSWRzIH0pO1xuXHRcdFx0XHR9KSk7XG5cdFx0XHR9XG5cblx0XHRcdC8vIE5PVEU6IOOCu+ODs+OCt+ODhuOCo+ODlumZpOWkluOBruioreWumuOBr+OBk+OBruOCqOODs+ODieODneOCpOODs+ODiOOBp+OBr+eEoeimluOBmeOCi+OAglxuXHRcdFx0Ly8gaHR0cHM6Ly9naXRodWIuY29tL21pc3NrZXktZGV2L21pc3NrZXkvcHVsbC8xNTM0NiNkaXNjdXNzaW9uX3IxOTI5OTUwMjU1XG5cblx0XHRcdHRoaXMucXVlcnlTZXJ2aWNlLmdlbmVyYXRlVmlzaWJpbGl0eVF1ZXJ5KHF1ZXJ5LCBtZSk7XG5cdFx0XHR0aGlzLnF1ZXJ5U2VydmljZS5nZW5lcmF0ZUJhc2VOb3RlRmlsdGVyaW5nUXVlcnkocXVlcnksIG1lKTtcblxuXHRcdFx0Y29uc3Qgbm90ZXMgPSBhd2FpdCBxdWVyeS5nZXRNYW55KCk7XG5cdFx0XHRpZiAoc2luY2VJZCAhPSBudWxsICYmIHVudGlsSWQgPT0gbnVsbCkge1xuXHRcdFx0XHRub3Rlcy5zb3J0KChhLCBiKSA9PiBhLmlkIDwgYi5pZCA/IC0xIDogMSk7XG5cdFx0XHR9IGVsc2Uge1xuXHRcdFx0XHRub3Rlcy5zb3J0KChhLCBiKSA9PiBhLmlkID4gYi5pZCA/IC0xIDogMSk7XG5cdFx0XHR9XG5cblx0XHRcdHJldHVybiBhd2FpdCB0aGlzLm5vdGVFbnRpdHlTZXJ2aWNlLnBhY2tNYW55KG5vdGVzLCBtZSk7XG5cdFx0fSk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJJbmplY3QiLCJJbmplY3RhYmxlIiwiQnJhY2tldHMiLCJFbmRwb2ludCIsIlF1ZXJ5U2VydmljZSIsIkRJIiwiTm90ZUVudGl0eVNlcnZpY2UiLCJJZFNlcnZpY2UiLCJGYW5vdXRUaW1lbGluZVNlcnZpY2UiLCJHbG9iYWxFdmVudFNlcnZpY2UiLCJ0cmFja1Byb21pc2UiLCJDaGFubmVsTXV0aW5nU2VydmljZSIsIkFwaUVycm9yIiwibWV0YSIsInRhZ3MiLCJyZXF1aXJlQ3JlZGVudGlhbCIsImtpbmQiLCJlcnJvcnMiLCJub1N1Y2hBbnRlbm5hIiwibWVzc2FnZSIsImNvZGUiLCJpZCIsInJlcyIsInR5cGUiLCJvcHRpb25hbCIsIm51bGxhYmxlIiwiaXRlbXMiLCJyZWYiLCJwYXJhbURlZiIsInByb3BlcnRpZXMiLCJhbnRlbm5hSWQiLCJmb3JtYXQiLCJsaW1pdCIsIm1pbmltdW0iLCJtYXhpbXVtIiwiZGVmYXVsdCIsInNpbmNlSWQiLCJ1bnRpbElkIiwic2luY2VEYXRlIiwidW50aWxEYXRlIiwicmVxdWlyZWQiLCJub3Rlc1JlcG9zaXRvcnkiLCJhbnRlbm5hc1JlcG9zaXRvcnkiLCJpZFNlcnZpY2UiLCJub3RlRW50aXR5U2VydmljZSIsInF1ZXJ5U2VydmljZSIsImZhbm91dFRpbWVsaW5lU2VydmljZSIsImdsb2JhbEV2ZW50U2VydmljZSIsImNoYW5uZWxNdXRpbmdTZXJ2aWNlIiwicHMiLCJtZSIsImdlbiIsImFudGVubmEiLCJmaW5kT25lQnkiLCJ1c2VySWQiLCJuZWVkUHVibGlzaEV2ZW50IiwiaXNBY3RpdmUiLCJsYXN0VXNlZEF0IiwiRGF0ZSIsInVwZGF0ZSIsInB1Ymxpc2hJbnRlcm5hbEV2ZW50Iiwibm90ZUlkcyIsImdldCIsInNsaWNlIiwibGVuZ3RoIiwicXVlcnkiLCJjcmVhdGVRdWVyeUJ1aWxkZXIiLCJ3aGVyZSIsImlubmVySm9pbkFuZFNlbGVjdCIsImxlZnRKb2luQW5kU2VsZWN0IiwibXV0aW5nQ2hhbm5lbElkcyIsImxpc3QiLCJyZXF1ZXN0VXNlcklkIiwiaWRPbmx5IiwidGhlbiIsIngiLCJtYXAiLCJhbmRXaGVyZSIsInFiIiwib3JXaGVyZSIsImdlbmVyYXRlVmlzaWJpbGl0eVF1ZXJ5IiwiZ2VuZXJhdGVCYXNlTm90ZUZpbHRlcmluZ1F1ZXJ5Iiwibm90ZXMiLCJnZXRNYW55Iiwic29ydCIsImEiLCJiIiwicGFja01hbnkiXSwibWFwcGluZ3MiOiI7Ozs7Ozs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBU0EsTUFBTSxFQUFFQyxVQUFVLFFBQVEsaUJBQWlCO0FBRXBELFNBQVNDLFFBQVEsUUFBUSxVQUFVO0FBQ25DLFNBQVNDLFFBQVEsUUFBUSx5QkFBZ0M7QUFFekQsU0FBU0MsWUFBWSxRQUFRLG1DQUF5QjtBQUN0RCxTQUFTQyxFQUFFLFFBQVEsNEJBQWtCO0FBQ3JDLFNBQVNDLGlCQUFpQixRQUFRLGlEQUF1QztBQUN6RSxTQUFTQyxTQUFTLFFBQVEsZ0NBQXNCO0FBQ2hELFNBQVNDLHFCQUFxQixRQUFRLDRDQUFrQztBQUN4RSxTQUFTQyxrQkFBa0IsUUFBUSx5Q0FBK0I7QUFDbEUsU0FBU0MsWUFBWSxRQUFRLHNDQUE0QjtBQUN6RCxTQUFTQyxvQkFBb0IsUUFBUSwyQ0FBaUM7QUFDdEUsU0FBU0MsUUFBUSxRQUFRLGlCQUFpQjtBQUUxQyxPQUFPLE1BQU1DLE9BQU87SUFDbkJDLE1BQU07UUFBQztRQUFZO1FBQVc7S0FBUTtJQUV0Q0MsbUJBQW1CO0lBRW5CQyxNQUFNO0lBRU5DLFFBQVE7UUFDUEMsZUFBZTtZQUNkQyxTQUFTO1lBQ1RDLE1BQU07WUFDTkMsSUFBSTtRQUNMO0lBQ0Q7SUFFQUMsS0FBSztRQUNKQyxNQUFNO1FBQ05DLFVBQVU7UUFBT0MsVUFBVTtRQUMzQkMsT0FBTztZQUNOSCxNQUFNO1lBQ05DLFVBQVU7WUFBT0MsVUFBVTtZQUMzQkUsS0FBSztRQUNOO0lBQ0Q7QUFDRCxFQUFXO0FBRVgsT0FBTyxNQUFNQyxXQUFXO0lBQ3ZCTCxNQUFNO0lBQ05NLFlBQVk7UUFDWEMsV0FBVztZQUFFUCxNQUFNO1lBQVVRLFFBQVE7UUFBYTtRQUNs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