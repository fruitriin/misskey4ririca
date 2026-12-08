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
import { QueryService } from "../../../../core/QueryService.js";
import { NoteEntityService } from "../../../../core/entities/NoteEntityService.js";
import ActiveUsersChart from "../../../../core/chart/charts/active-users.js";
import { DI } from "../../../../di-symbols.js";
import { IdService } from "../../../../core/IdService.js";
import { FanoutTimelineEndpointService } from "../../../../core/FanoutTimelineEndpointService.js";
import { ChannelMutingService } from "../../../../core/ChannelMutingService.js";
import { ApiError } from "../../error.js";
import { Brackets } from "typeorm";
export const meta = {
    tags: [
        'notes',
        'channels'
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
            ref: 'Note'
        }
    },
    errors: {
        noSuchChannel: {
            message: 'No such channel.',
            code: 'NO_SUCH_CHANNEL',
            id: '4d0eeeba-a02c-4c3c-9966-ef60d38d2e7f'
        }
    }
};
export const paramDef = {
    type: 'object',
    properties: {
        channelId: {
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
        },
        allowPartial: {
            type: 'boolean',
            default: false
        }
    },
    required: [
        'channelId'
    ]
};
export default class _class extends Endpoint {
    serverSettings;
    notesRepository;
    channelsRepository;
    idService;
    noteEntityService;
    queryService;
    fanoutTimelineEndpointService;
    activeUsersChart;
    channelMutingService;
    constructor(serverSettings, notesRepository, channelsRepository, idService, noteEntityService, queryService, fanoutTimelineEndpointService, activeUsersChart, channelMutingService){
        super(meta, paramDef, async (ps, me)=>{
            const untilId = ps.untilId ?? (ps.untilDate ? this.idService.gen(ps.untilDate) : null);
            const sinceId = ps.sinceId ?? (ps.sinceDate ? this.idService.gen(ps.sinceDate) : null);
            const channel = await this.channelsRepository.findOneBy({
                id: ps.channelId
            });
            if (channel == null) {
                throw new ApiError(meta.errors.noSuchChannel);
            }
            if (me) this.activeUsersChart.read(me);
            if (!this.serverSettings.enableFanoutTimeline) {
                return await this.noteEntityService.packMany(await this.getFromDb({
                    untilId,
                    sinceId,
                    limit: ps.limit,
                    channelId: channel.id
                }, me), me);
            }
            return await this.fanoutTimelineEndpointService.timeline({
                untilId,
                sinceId,
                limit: ps.limit,
                allowPartial: ps.allowPartial,
                me,
                useDbFallback: true,
                redisTimelines: [
                    `channelTimeline:${channel.id}`
                ],
                excludePureRenotes: false,
                ignoreAuthorChannelFromMute: true,
                dbFallback: async (untilId, sinceId, limit)=>{
                    return await this.getFromDb({
                        untilId,
                        sinceId,
                        limit,
                        channelId: channel.id
                    }, me);
                }
            });
        }), this.serverSettings = serverSettings, this.notesRepository = notesRepository, this.channelsRepository = channelsRepository, this.idService = idService, this.noteEntityService = noteEntityService, this.queryService = queryService, this.fanoutTimelineEndpointService = fanoutTimelineEndpointService, this.activeUsersChart = activeUsersChart, this.channelMutingService = channelMutingService;
    }
    async getFromDb(ps, me) {
        //#region fallback to database
        const query = this.queryService.makePaginationQuery(this.notesRepository.createQueryBuilder('note'), ps.sinceId, ps.untilId).andWhere('note.channelId = :channelId', {
            channelId: ps.channelId
        }).innerJoinAndSelect('note.user', 'user').leftJoinAndSelect('note.reply', 'reply').leftJoinAndSelect('note.renote', 'renote').leftJoinAndSelect('reply.user', 'replyUser').leftJoinAndSelect('renote.user', 'renoteUser').leftJoinAndSelect('note.channel', 'channel');
        this.queryService.generateBaseNoteFilteringQuery(query, me);
        if (me) {
            const mutingChannelIds = await this.channelMutingService.list({
                requestUserId: me.id
            }, {
                idOnly: true
            }).then((x)=>x.map((x)=>x.id).filter((x)=>x !== ps.channelId));
            if (mutingChannelIds.length > 0) {
                query.andWhere('note.channelId NOT IN (:...mutingChannelIds)', {
                    mutingChannelIds
                });
                query.andWhere(new Brackets((qb)=>{
                    qb.orWhere('note.renoteChannelId IS NULL');
                    qb.orWhere('note.renoteChannelId NOT IN (:...mutingChannelIds)', {
                        mutingChannelIds
                    });
                }));
            }
        }
        //#endregion
        return await query.limit(ps.limit).getMany();
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.meta)),
    _ts_param(1, Inject(DI.notesRepository)),
    _ts_param(2, Inject(DI.channelsRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiMeta === "undefined" ? Object : MiMeta,
        typeof NotesRepository === "undefined" ? Object : NotesRepository,
        typeof ChannelsRepository === "undefined" ? Object : ChannelsRepository,
        typeof IdService === "undefined" ? Object : IdService,
        typeof NoteEntityService === "undefined" ? Object : NoteEntityService,
        typeof QueryService === "undefined" ? Object : QueryService,
        typeof FanoutTimelineEndpointService === "undefined" ? Object : FanoutTimelineEndpointService,
        typeof ActiveUsersChart === "undefined" ? Object : ActiveUsersChart,
        typeof ChannelMutingService === "undefined" ? Object : ChannelMutingService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9jaGFubmVscy90aW1lbGluZS50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0LCBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHsgRW5kcG9pbnQgfSBmcm9tICdAL3NlcnZlci9hcGkvZW5kcG9pbnQtYmFzZS5qcyc7XG5pbXBvcnQgdHlwZSB7IENoYW5uZWxzUmVwb3NpdG9yeSwgTWlNZXRhLCBOb3Rlc1JlcG9zaXRvcnkgfSBmcm9tICdAL21vZGVscy9fLmpzJztcbmltcG9ydCB7IFF1ZXJ5U2VydmljZSB9IGZyb20gJ0AvY29yZS9RdWVyeVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgTm90ZUVudGl0eVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvZW50aXRpZXMvTm90ZUVudGl0eVNlcnZpY2UuanMnO1xuaW1wb3J0IEFjdGl2ZVVzZXJzQ2hhcnQgZnJvbSAnQC9jb3JlL2NoYXJ0L2NoYXJ0cy9hY3RpdmUtdXNlcnMuanMnO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuaW1wb3J0IHsgSWRTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL0lkU2VydmljZS5qcyc7XG5pbXBvcnQgeyBGYW5vdXRUaW1lbGluZUVuZHBvaW50U2VydmljZSB9IGZyb20gJ0AvY29yZS9GYW5vdXRUaW1lbGluZUVuZHBvaW50U2VydmljZS5qcyc7XG5pbXBvcnQgeyBNaUxvY2FsVXNlciB9IGZyb20gJ0AvbW9kZWxzL1VzZXIuanMnO1xuaW1wb3J0IHsgQ2hhbm5lbE11dGluZ1NlcnZpY2UgfSBmcm9tICdAL2NvcmUvQ2hhbm5lbE11dGluZ1NlcnZpY2UuanMnO1xuaW1wb3J0IHsgQXBpRXJyb3IgfSBmcm9tICcuLi8uLi9lcnJvci5qcyc7XG5pbXBvcnQgeyBCcmFja2V0cyB9IGZyb20gJ3R5cGVvcm0nO1xuXG5leHBvcnQgY29uc3QgbWV0YSA9IHtcblx0dGFnczogWydub3RlcycsICdjaGFubmVscyddLFxuXG5cdHJlcXVpcmVDcmVkZW50aWFsOiBmYWxzZSxcblxuXHRyZXM6IHtcblx0XHR0eXBlOiAnYXJyYXknLFxuXHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdGl0ZW1zOiB7XG5cdFx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0cmVmOiAnTm90ZScsXG5cdFx0fSxcblx0fSxcblxuXHRlcnJvcnM6IHtcblx0XHRub1N1Y2hDaGFubmVsOiB7XG5cdFx0XHRtZXNzYWdlOiAnTm8gc3VjaCBjaGFubmVsLicsXG5cdFx0XHRjb2RlOiAnTk9fU1VDSF9DSEFOTkVMJyxcblx0XHRcdGlkOiAnNGQwZWVlYmEtYTAyYy00YzNjLTk5NjYtZWY2MGQzOGQyZTdmJyxcblx0XHR9LFxuXHR9LFxufSBhcyBjb25zdDtcblxuZXhwb3J0IGNvbnN0IHBhcmFtRGVmID0ge1xuXHR0eXBlOiAnb2JqZWN0Jyxcblx0cHJvcGVydGllczoge1xuXHRcdGNoYW5uZWxJZDogeyB0eXBlOiAnc3RyaW5nJywgZm9ybWF0OiAnbWlzc2tleTppZCcgfSxcblx0XHRsaW1pdDogeyB0eXBlOiAnaW50ZWdlcicsIG1pbmltdW06IDEsIG1heGltdW06IDEwMCwgZGVmYXVsdDogMTAgfSxcblx0XHRzaW5jZUlkOiB7IHR5cGU6ICdzdHJpbmcnLCBmb3JtYXQ6ICdtaXNza2V5OmlkJyB9LFxuXHRcdHVudGlsSWQ6IHsgdHlwZTogJ3N0cmluZycsIGZvcm1hdDogJ21pc3NrZXk6aWQnIH0sXG5cdFx0c2luY2VEYXRlOiB7IHR5cGU6ICdpbnRlZ2VyJyB9LFxuXHRcdHVudGlsRGF0ZTogeyB0eXBlOiAnaW50ZWdlcicgfSxcblx0XHRhbGxvd1BhcnRpYWw6IHsgdHlwZTogJ2Jvb2xlYW4nLCBkZWZhdWx0OiBmYWxzZSB9LCAvLyB0cnVlIGlzIHJlY29tbWVuZGVkIGJ1dCBmb3IgY29tcGF0aWJpbGl0eSBmYWxzZSBieSBkZWZhdWx0XG5cdH0sXG5cdHJlcXVpcmVkOiBbJ2NoYW5uZWxJZCddLFxufSBhcyBjb25zdDtcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGRlZmF1bHQgY2xhc3MgZXh0ZW5kcyBFbmRwb2ludDx0eXBlb2YgbWV0YSwgdHlwZW9mIHBhcmFtRGVmPiB7IC8vIGVzbGludC1kaXNhYmxlLWxpbmUgaW1wb3J0L25vLWRlZmF1bHQtZXhwb3J0XG5cdGNvbnN0cnVjdG9yKFxuXHRcdEBJbmplY3QoREkubWV0YSlcblx0XHRwcml2YXRlIHNlcnZlclNldHRpbmdzOiBNaU1ldGEsXG5cblx0XHRASW5qZWN0KERJLm5vdGVzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIG5vdGVzUmVwb3NpdG9yeTogTm90ZXNSZXBvc2l0b3J5LFxuXG5cdFx0QEluamVjdChESS5jaGFubmVsc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSBjaGFubmVsc1JlcG9zaXRvcnk6IENoYW5uZWxzUmVwb3NpdG9yeSxcblxuXHRcdHByaXZhdGUgaWRTZXJ2aWNlOiBJZFNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBub3RlRW50aXR5U2VydmljZTogTm90ZUVudGl0eVNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBxdWVyeVNlcnZpY2U6IFF1ZXJ5U2VydmljZSxcblx0XHRwcml2YXRlIGZhbm91dFRpbWVsaW5lRW5kcG9pbnRTZXJ2aWNlOiBGYW5vdXRUaW1lbGluZUVuZHBvaW50U2VydmljZSxcblx0XHRwcml2YXRlIGFjdGl2ZVVzZXJzQ2hhcnQ6IEFjdGl2ZVVzZXJzQ2hhcnQsXG5cdFx0cHJpdmF0ZSBjaGFubmVsTXV0aW5nU2VydmljZTogQ2hhbm5lbE11dGluZ1NlcnZpY2UsXG5cdCkge1xuXHRcdHN1cGVyKG1ldGEsIHBhcmFtRGVmLCBhc3luYyAocHMsIG1lKSA9PiB7XG5cdFx0XHRjb25zdCB1bnRpbElkID0gcHMudW50aWxJZCA/PyAocHMudW50aWxEYXRlID8gdGhpcy5pZFNlcnZpY2UuZ2VuKHBzLnVudGlsRGF0ZSEpIDogbnVsbCk7XG5cdFx0XHRjb25zdCBzaW5jZUlkID0gcHMuc2luY2VJZCA/PyAocHMuc2luY2VEYXRlID8gdGhpcy5pZFNlcnZpY2UuZ2VuKHBzLnNpbmNlRGF0ZSEpIDogbnVsbCk7XG5cblx0XHRcdGNvbnN0IGNoYW5uZWwgPSBhd2FpdCB0aGlzLmNoYW5uZWxzUmVwb3NpdG9yeS5maW5kT25lQnkoe1xuXHRcdFx0XHRpZDogcHMuY2hhbm5lbElkLFxuXHRcdFx0fSk7XG5cblx0XHRcdGlmIChjaGFubmVsID09IG51bGwpIHtcblx0XHRcdFx0dGhyb3cgbmV3IEFwaUVycm9yKG1ldGEuZXJyb3JzLm5vU3VjaENoYW5uZWwpO1xuXHRcdFx0fVxuXG5cdFx0XHRpZiAobWUpIHRoaXMuYWN0aXZlVXNlcnNDaGFydC5yZWFkKG1lKTtcblxuXHRcdFx0aWYgKCF0aGlzLnNlcnZlclNldHRpbmdzLmVuYWJsZUZhbm91dFRpbWVsaW5lKSB7XG5cdFx0XHRcdHJldHVybiBhd2FpdCB0aGlzLm5vdGVFbnRpdHlTZXJ2aWNlLnBhY2tNYW55KGF3YWl0IHRoaXMuZ2V0RnJvbURiKHsgdW50aWxJZCwgc2luY2VJZCwgbGltaXQ6IHBzLmxpbWl0LCBjaGFubmVsSWQ6IGNoYW5uZWwuaWQgfSwgbWUpLCBtZSk7XG5cdFx0XHR9XG5cblx0XHRcdHJldHVybiBhd2FpdCB0aGlzLmZhbm91dFRpbWVsaW5lRW5kcG9pbnRTZXJ2aWNlLnRpbWVsaW5lKHtcblx0XHRcdFx0dW50aWxJZCxcblx0XHRcdFx0c2luY2VJZCxcblx0XHRcdFx0bGltaXQ6IHBzLmxpbWl0LFxuXHRcdFx0XHRhbGxvd1BhcnRpYWw6IHBzLmFsbG93UGFydGlhbCxcblx0XHRcdFx0bWUsXG5cdFx0XHRcdHVzZURiRmFsbGJhY2s6IHRydWUsXG5cdFx0XHRcdHJlZGlzVGltZWxpbmVzOiBbYGNoYW5uZWxUaW1lbGluZToke2NoYW5uZWwuaWR9YF0sXG5cdFx0XHRcdGV4Y2x1ZGVQdXJlUmVub3RlczogZmFsc2UsXG5cdFx0XHRcdGlnbm9yZUF1dGhvckNoYW5uZWxGcm9tTXV0ZTogdHJ1ZSxcblx0XHRcdFx0ZGJGYWxsYmFjazogYXN5bmMgKHVudGlsSWQsIHNpbmNlSWQsIGxpbWl0KSA9PiB7XG5cdFx0XHRcdFx0cmV0dXJuIGF3YWl0IHRoaXMuZ2V0RnJvbURiKHsgdW50aWxJZCwgc2luY2VJZCwgbGltaXQsIGNoYW5uZWxJZDogY2hhbm5lbC5pZCB9LCBtZSk7XG5cdFx0XHRcdH0sXG5cdFx0XHR9KTtcblx0XHR9KTtcblx0fVxuXG5cdHByaXZhdGUgYXN5bmMgZ2V0RnJvbURiKHBzOiB7XG5cdFx0dW50aWxJZDogc3RyaW5nIHwgbnVsbCxcblx0XHRzaW5jZUlkOiBzdHJpbmcgfCBudWxsLFxuXHRcdGxpbWl0OiBudW1iZXIsXG5cdFx0Y2hhbm5lbElkOiBzdHJpbmdcblx0fSwgbWU6IE1pTG9jYWxVc2VyIHwgbnVsbCkge1xuXHRcdC8vI3JlZ2lvbiBmYWxsYmFjayB0byBkYXRhYmFzZVxuXHRcdGNvbnN0IHF1ZXJ5ID0gdGhpcy5xdWVyeVNlcnZpY2UubWFrZVBhZ2luYXRpb25RdWVyeSh0aGlzLm5vdGVzUmVwb3NpdG9yeS5jcmVhdGVRdWVyeUJ1aWxkZXIoJ25vdGUnKSwgcHMuc2luY2VJZCwgcHMudW50aWxJZClcblx0XHRcdC5hbmRXaGVyZSgnbm90ZS5jaGFubmVsSWQgPSA6Y2hhbm5lbElkJywgeyBjaGFubmVsSWQ6IHBzLmNoYW5uZWxJZCB9KVxuXHRcdFx0LmlubmVySm9pbkFuZFNlbGVjdCgnbm90ZS51c2VyJywgJ3VzZXInKVxuXHRcdFx0LmxlZnRKb2luQW5kU2VsZWN0KCdub3RlLnJlcGx5JywgJ3JlcGx5Jylcblx0XHRcdC5sZWZ0Sm9pbkFuZFNlbGVjdCgnbm90ZS5yZW5vdGUnLCAncmVub3RlJylcblx0XHRcdC5sZWZ0Sm9pbkFuZFNlbGVjdCgncmVwbHkudXNlcicsICdyZXBseVVzZXInKVxuXHRcdFx0LmxlZnRKb2luQW5kU2VsZWN0KCdyZW5vdGUudXNlcicsICdyZW5vdGVVc2VyJylcblx0XHRcdC5sZWZ0Sm9pbkFuZFNlbGVjdCgnbm90ZS5jaGFubmVsJywgJ2NoYW5uZWwnKTtcblxuXHRcdHRoaXMucXVlcnlTZXJ2aWNlLmdlbmVyYXRlQmFzZU5vdGVGaWx0ZXJpbmdRdWVyeShxdWVyeSwgbWUpO1xuXG5cdFx0aWYgKG1lKSB7XG5cdFx0XHRjb25zdCBtdXRpbmdDaGFubmVsSWRzID0gYXdhaXQgdGhpcy5jaGFubmVsTXV0aW5nU2VydmljZVxuXHRcdFx0XHQubGlzdCh7IHJlcXVlc3RVc2VySWQ6IG1lLmlkIH0sIHsgaWRPbmx5OiB0cnVlIH0pXG5cdFx0XHRcdC50aGVuKHggPT4geC5tYXAoeCA9PiB4LmlkKS5maWx0ZXIoeCA9PiB4ICE9PSBwcy5jaGFubmVsSWQpKTtcblx0XHRcdGlmIChtdXRpbmdDaGFubmVsSWRzLmxlbmd0aCA+IDApIHtcblx0XHRcdFx0cXVlcnkuYW5kV2hlcmUoJ25vdGUuY2hhbm5lbElkIE5PVCBJTiAoOi4uLm11dGluZ0NoYW5uZWxJZHMpJywgeyBtdXRpbmdDaGFubmVsSWRzIH0pO1xuXHRcdFx0XHRxdWVyeS5hbmRXaGVyZShuZXcgQnJhY2tldHMocWIgPT4ge1xuXHRcdFx0XHRcdHFiLm9yV2hlcmUoJ25vdGUucmVub3RlQ2hhbm5lbElkIElTIE5VTEwnKTtcblx0XHRcdFx0XHRxYi5vcldoZXJlKCdub3RlLnJlbm90ZUNoYW5uZWxJZCBOT1QgSU4gKDouLi5tdXRpbmdDaGFubmVsSWRzKScsIHsgbXV0aW5nQ2hhbm5lbElkcyB9KTtcblx0XHRcdFx0fSkpO1xuXHRcdFx0fVxuXHRcdH1cblx0XHQvLyNlbmRyZWdpb25cblxuXHRcdHJldHVybiBhd2FpdCBxdWVyeS5saW1pdChwcy5saW1pdCkuZ2V0TWFueSgpO1xuXHR9XG59XG4iXSwibmFtZXMiOlsiSW5qZWN0IiwiSW5qZWN0YWJsZSIsIkVuZHBvaW50IiwiUXVlcnlTZXJ2aWNlIiwiTm90ZUVudGl0eVNlcnZpY2UiLCJBY3RpdmVVc2Vyc0NoYXJ0IiwiREkiLCJJZFNlcnZpY2UiLCJGYW5vdXRUaW1lbGluZUVuZHBvaW50U2VydmljZSIsIkNoYW5uZWxNdXRpbmdTZXJ2aWNlIiwiQXBpRXJyb3IiLCJCcmFja2V0cyIsIm1ldGEiLCJ0YWdzIiwicmVxdWlyZUNyZWRlbnRpYWwiLCJyZXMiLCJ0eXBlIiwib3B0aW9uYWwiLCJudWxsYWJsZSIsIml0ZW1zIiwicmVmIiwiZXJyb3JzIiwibm9TdWNoQ2hhbm5lbCIsIm1lc3NhZ2UiLCJjb2RlIiwiaWQiLCJwYXJhbURlZiIsInByb3BlcnRpZXMiLCJjaGFubmVsSWQiLCJmb3JtYXQiLCJsaW1pdCIsIm1pbmltdW0iLCJtYXhpbXVtIiwiZGVmYXVsdCIsInNpbmNlSWQiLCJ1bnRpbElkIiwic2luY2VEYXRlIiwidW50aWxEYXRlIiwiYWxsb3dQYXJ0aWFsIiwicmVxdWlyZWQiLCJzZXJ2ZXJTZXR0aW5ncyIsIm5vdGVzUmVwb3NpdG9yeSIsImNoYW5uZWxzUmVwb3NpdG9yeSIsImlkU2VydmljZSIsIm5vdGVFbnRpdHlTZXJ2aWNlIiwicXVlcnlTZXJ2aWNlIiwiZmFub3V0VGltZWxpbmVFbmRwb2ludFNlcnZpY2UiLCJhY3RpdmVVc2Vyc0NoYXJ0IiwiY2hhbm5lbE11dGluZ1NlcnZpY2UiLCJwcyIsIm1lIiwiZ2VuIiwiY2hhbm5lbCIsImZpbmRPbmVCeSIsInJlYWQiLCJlbmFibGVGYW5vdXRUaW1lbGluZSIsInBhY2tNYW55IiwiZ2V0RnJvbURiIiwidGltZWxpbmUiLCJ1c2VEYkZhbGxiYWNrIiwicmVkaXNUaW1lbGluZXMiLCJleGNsdWRlUHVyZVJlbm90ZXMiLCJpZ25vcmVBdXRob3JDaGFubmVsRnJvbU11dGUiLCJkYkZhbGxiYWNrIiwicXVlcnkiLCJtYWtlUGFnaW5hdGlvblF1ZXJ5IiwiY3JlYXRlUXVlcnlCdWlsZGVyIiwiYW5kV2hlcmUiLCJpbm5lckpvaW5BbmRTZWxlY3QiLCJsZWZ0Sm9pbkFuZFNlbGVjdCIsImdlbmVyYXRlQmFzZU5vdGVGaWx0ZXJpbmdRdWVyeSIsIm11dGluZ0NoYW5uZWxJZHMiLCJsaXN0IiwicmVxdWVzdFVzZXJJZCIsImlkT25seSIsInRoZW4iLCJ4IiwibWFwIiwiZmlsdGVyIiwibGVuZ3RoIiwicWIiLCJvcldoZXJlIiwiZ2V0TWFueSJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxNQUFNLEVBQUVDLFVBQVUsUUFBUSxpQkFBaUI7QUFDcEQsU0FBU0MsUUFBUSxRQUFRLHlCQUFnQztBQUV6RCxTQUFTQyxZQUFZLFFBQVEsbUNBQXlCO0FBQ3RELFNBQVNDLGlCQUFpQixRQUFRLGlEQUF1QztBQUN6RSxPQUFPQyxzQkFBc0IsZ0RBQXNDO0FBQ25FLFNBQVNDLEVBQUUsUUFBUSw0QkFBa0I7QUFDckMsU0FBU0MsU0FBUyxRQUFRLGdDQUFzQjtBQUNoRCxTQUFTQyw2QkFBNkIsUUFBUSxvREFBMEM7QUFFeEYsU0FBU0Msb0JBQW9CLFFBQVEsMkNBQWlDO0FBQ3RFLFNBQVNDLFFBQVEsUUFBUSxpQkFBaUI7QUFDMUMsU0FBU0MsUUFBUSxRQUFRLFVBQVU7QUFFbkMsT0FBTyxNQUFNQyxPQUFPO0lBQ25CQyxNQUFNO1FBQUM7UUFBUztLQUFXO0lBRTNCQyxtQkFBbUI7SUFFbkJDLEtBQUs7UUFDSkMsTUFBTTtRQUNOQyxVQUFVO1FBQU9DLFVBQVU7UUFDM0JDLE9BQU87WUFDTkgsTUFBTTtZQUNOQyxVQUFVO1lBQU9DLFVBQVU7WUFDM0JFLEtBQUs7UUFDTjtJQUNEO0lBRUFDLFFBQVE7UUFDUEMsZUFBZTtZQUNkQyxTQUFTO1lBQ1RDLE1BQU07WUFDTkMsSUFBSTtRQUNMO0lBQ0Q7QUFDRCxFQUFXO0FBRVgsT0FBTyxNQUFNQyxXQUFXO0lBQ3ZCVixNQUFNO0lBQ05XLFlBQVk7UUFDWEMsV0FBVztZQUFFWixNQUFNO1lBQVVhLFFBQVE7UUFBYTtRQUNsREMsT0FBTztZQUFFZCxNQUFNO1lBQVdlLFNBQVM7WUFBR0MsU0FBUztZQUFLQyxTQUFTO1FBQUc7UUFDaEVDLFNBQVM7WUFBRWxCLE1BQU07WUFBVWEsUUFBUTtRQUFhO1FBQ2hETSxTQUFTO1lBQUVuQixNQUFNO1lBQVVhLFFBQVE7UUFBYTtRQUNoRE8sV0FBVztZQUFFcEIsTUFBTTtRQUFVO1FBQzdCcUIsV0FBVztZQUFFckIsTUFBTTtRQUFVO1FBQzdCc0IsY0FBYztZQUFFdEIsTUFBTTtZQUFXaUIsU0FBUztRQUFNO0lBQ2pEO0lBQ0FNLFVBQVU7UUFBQztLQUFZO0FBQ3hCLEVBQVc7QUFHWCxlQUFlLHFCQUFjckM7Ozs7Ozs7Ozs7SUFDNUIsWUFDQyxBQUNRc0MsY0FBc0IsRUFFOUIsQUFDUUMsZUFBZ0MsRUFFeEMsQUFDUUMsa0JBQXNDLEVBRTlDLEFBQVFDLFNBQW9CLEVBQzVCLEFBQVFDLGlCQUFvQyxFQUM1QyxBQUFRQyxZQUEwQixFQUNsQyxBQUFRQyw2QkFBNEQsRUFDcEUsQUFBUUMsZ0JBQWtDLEVBQzFDLEFBQVFDLG9CQUEwQyxDQUNqRDtRQUNELEtBQUssQ0FBQ3BDLE1BQU1jLFVBQVUsT0FBT3VCLElBQUlDO1lBQ2hDLE1BQU1mLFVBQVVjLEdBQUdkLE9BQU8sSUFBS2MsQ0FBQUEsR0FBR1osU0FBUyxHQUFHLElBQUksQ0FBQ00sU0FBUyxDQUFDUSxHQUFHLENBQUNGLEdBQUdaLFNBQVMsSUFBSyxJQUFHO1lBQ3JGLE1BQU1ILFVBQVVlLEdBQUdmLE9BQU8sSUFBS2UsQ0FBQUEsR0FBR2IsU0FBUyxHQUFHLElBQUksQ0FBQ08sU0FBUyxDQUFDUSxHQUFHLENBQUNGLEdBQUdiLFNBQVMsSUFBSyxJQUFHO1lBRXJGLE1BQU1nQixVQUFVLE1BQU0sSUFBSSxDQUFDVixrQkFBa0IsQ0FBQ1csU0FBUyxDQUFDO2dCQUN2RDVCLElBQUl3QixHQUFHckIsU0FBUztZQUNqQjtZQUVBLElBQUl3QixXQUFXLE1BQU07Z0JBQ3BCLE1BQU0sSUFBSTFDLFNBQVNFLEtBQUtTLE1BQU0sQ0FBQ0MsYUFBYTtZQUM3QztZQUVBLElBQUk0QixJQUFJLElBQUksQ0FBQ0gsZ0JBQWdCLENBQUNPLElBQUksQ0FBQ0o7WUFFbkMsSUFBSSxDQUFDLElBQUksQ0FBQ1YsY0FBYyxDQUFDZSxvQkFBb0IsRUFBRTtnQkFDOUMsT0FBTyxNQUFNLElBQUksQ0FBQ1gsaUJBQWlCLENBQUNZLFFBQVEsQ0FBQyxNQUFNLElBQUksQ0FBQ0MsU0FBUyxDQUFDO29CQUFFdEI7b0JBQVNEO29CQUFTSixPQUFPbUIsR0FBR25CLEtBQUs7b0JBQUVGLFdBQVd3QixRQUFRM0IsRUFBRTtnQkFBQyxHQUFHeUIsS0FBS0E7WUFDdEk7WUFFQSxPQUFPLE1BQU0sSUFBSSxDQUFDSiw2QkFBNkIsQ0FBQ1ksUUFBUSxDQUFDO2dCQUN4RHZCO2dCQUNBRDtnQkFDQUosT0FBT21CLEdBQUduQixLQUFLO2dCQUNmUSxjQUFjVyxHQUFHWCxZQUFZO2dCQUM3Qlk7Z0JBQ0FTLGVBQWU7Z0JBQ2ZDLGdCQUFnQjtvQkFBQyxDQUFDLGdCQUFnQixFQUFFUixRQUFRM0IsRUFBRSxFQUFFO2lCQUFDO2dCQUNqRG9DLG9CQUFvQjtnQkFDcEJDLDZCQUE2QjtnQkFDN0JDLFlBQVksT0FBTzVCLFNBQVNELFNBQVNKO29CQUNwQyxPQUFPLE1BQU0sSUFBSSxDQUFDMkIsU0FBUyxDQUFDO3dCQUFFdEI7d0JBQVNEO3dCQUFTSjt3QkFBT0YsV0FBV3dCLFFBQVEzQixFQUFFO29CQUFDLEdBQUd5QjtnQkFDakY7WUFDRDtRQUNELFNBL0NRVixpQkFBQUEscUJBR0FDLGtCQUFBQSxzQkFHQUMscUJBQUFBLHlCQUVBQyxZQUFBQSxnQkFDQUMsb0JBQUFBLHdCQUNBQyxlQUFBQSxtQkFDQUMsZ0NBQUFBLG9DQUNBQyxtQkFBQUEsdUJBQ0FDLHVCQUFBQTtJQW1DVDtJQUVBLE1BQWNTLFVBQVVSLEVBS3ZCLEVBQUVDLEVBQXNCLEVBQUU7UUFDMUIsOEJBQThCO1FBQzlCLE1BQU1jLFFBQVEsSUFBSSxDQUFDbkIsWUFBWSxDQUFDb0IsbUJBQW1CLENBQUMsSUFBSSxDQUFDeEIsZUFBZSxDQUFDeUIsa0JBQWtCLENBQUMsU0FBU2pCLEdBQUdmLE9BQU8sRUFBRWUsR0FBR2QsT0FBTyxFQUN6SGdDLFFBQVEsQ0FBQywrQkFBK0I7WUFBRXZDLFdBQVdxQixHQUFHckIsU0FBUztRQUFDLEdBQ2xFd0Msa0JBQWtCLENBQUMsYUFBYSxRQUNoQ0MsaUJBQWlCLENBQUMsY0FBYyxTQUNoQ0EsaUJBQWlCLENBQUMsZUFBZSxVQUNqQ0EsaUJBQWlCLENBQUMsY0FBYyxhQUNoQ0EsaUJBQWlCLENBQUMsZUFBZSxjQUNqQ0EsaUJBQWlCLENBQUMsZ0JBQWdCO1FBRXBDLElBQUksQ0FBQ3hCLFlBQVksQ0FBQ3lCLDhCQUE4QixDQUFDTixPQUFPZDtRQUV4RCxJQUFJQSxJQUFJO1lBQ1AsTUFBTXFCLG1CQUFtQixNQUFNLElBQUksQ0FBQ3ZCLG9CQUFvQixDQUN0RHdCLElBQUksQ0FBQztnQkFBRUMsZUFBZXZCLEdBQUd6QixFQUFFO1lBQUMsR0FBRztnQkFBRWlELFFBQVE7WUFBSyxHQUM5Q0MsSUFBSSxDQUFDQyxDQUFBQSxJQUFLQSxFQUFFQyxHQUFHLENBQUNELENBQUFBLElBQUtBLEVBQUVuRCxFQUFFLEVBQUVxRCxNQUFNLENBQUNGLENBQUFBLElBQUtBLE1BQU0zQixHQUFHckIsU0FBUztZQUMzRCxJQUFJMkMsaUJBQWlCUSxNQUFNLEdBQUcsR0FBRztnQkFDaENmLE1BQU1HLFFBQVEsQ0FBQyxnREFBZ0Q7b0JBQUVJO2dCQUFpQjtnQkFDbEZQLE1BQU1HLFFBQVEsQ0FBQyxJQUFJeEQsU0FBU3FFLENBQUFBO29CQUMzQkEsR0FBR0MsT0FBTyxDQUFDO29CQUNYRCxHQUFHQyxPQUFPLENBQUMsc0RBQXNEO3dCQUFFVjtvQkFBaUI7Z0JBQ3JGO1lBQ0Q7UUFDRDtRQUNBLFlBQVk7UUFFWixPQUFPLE1BQU1QLE1BQU1sQyxLQUFLLENBQUNtQixHQUFHbkIsS0FBSyxFQUFFb0QsT0FBTztJQUMzQztBQUNEOzs7MkJBckZhdEU7MkJBR0E2QjsyQkFHQUMifQ==