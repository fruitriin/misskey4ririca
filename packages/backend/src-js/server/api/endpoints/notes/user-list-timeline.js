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
import { NoteEntityService } from "../../../../core/entities/NoteEntityService.js";
import ActiveUsersChart from "../../../../core/chart/charts/active-users.js";
import { DI } from "../../../../di-symbols.js";
import { IdService } from "../../../../core/IdService.js";
import { QueryService } from "../../../../core/QueryService.js";
import { FanoutTimelineEndpointService } from "../../../../core/FanoutTimelineEndpointService.js";
import { ChannelMutingService } from "../../../../core/ChannelMutingService.js";
import { ApiError } from "../../error.js";
export const meta = {
    tags: [
        'notes',
        'lists'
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
    },
    errors: {
        noSuchList: {
            message: 'No such list.',
            code: 'NO_SUCH_LIST',
            id: '8fb1fbd5-e476-4c37-9fb0-43d55b63a2ff'
        }
    }
};
export const paramDef = {
    type: 'object',
    properties: {
        listId: {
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
        },
        includeMyRenotes: {
            type: 'boolean',
            default: true
        },
        includeRenotedMyNotes: {
            type: 'boolean',
            default: true
        },
        includeLocalRenotes: {
            type: 'boolean',
            default: true
        },
        withRenotes: {
            type: 'boolean',
            default: true
        },
        withFiles: {
            type: 'boolean',
            default: false,
            description: 'Only show notes that have attached files.'
        }
    },
    required: [
        'listId'
    ]
};
export default class _class extends Endpoint {
    serverSettings;
    notesRepository;
    userListsRepository;
    userListMembershipsRepository;
    noteEntityService;
    activeUsersChart;
    idService;
    fanoutTimelineEndpointService;
    queryService;
    channelMutingService;
    constructor(serverSettings, notesRepository, userListsRepository, userListMembershipsRepository, noteEntityService, activeUsersChart, idService, fanoutTimelineEndpointService, queryService, channelMutingService){
        super(meta, paramDef, async (ps, me)=>{
            const untilId = ps.untilId ?? (ps.untilDate ? this.idService.gen(ps.untilDate) : null);
            const sinceId = ps.sinceId ?? (ps.sinceDate ? this.idService.gen(ps.sinceDate) : null);
            const list = await this.userListsRepository.findOneBy({
                id: ps.listId,
                userId: me.id
            });
            if (list == null) {
                throw new ApiError(meta.errors.noSuchList);
            }
            if (!this.serverSettings.enableFanoutTimeline) {
                const timeline = await this.getFromDb(list, {
                    untilId,
                    sinceId,
                    limit: ps.limit,
                    includeMyRenotes: ps.includeMyRenotes,
                    includeRenotedMyNotes: ps.includeRenotedMyNotes,
                    includeLocalRenotes: ps.includeLocalRenotes,
                    withFiles: ps.withFiles,
                    withRenotes: ps.withRenotes
                }, me);
                this.activeUsersChart.read(me);
                return await this.noteEntityService.packMany(timeline, me);
            }
            const timeline = await this.fanoutTimelineEndpointService.timeline({
                untilId,
                sinceId,
                limit: ps.limit,
                allowPartial: ps.allowPartial,
                me,
                useDbFallback: this.serverSettings.enableFanoutTimelineDbFallback,
                redisTimelines: ps.withFiles ? [
                    `userListTimelineWithFiles:${list.id}`
                ] : [
                    `userListTimeline:${list.id}`
                ],
                alwaysIncludeMyNotes: true,
                excludePureRenotes: !ps.withRenotes,
                dbFallback: async (untilId, sinceId, limit)=>await this.getFromDb(list, {
                        untilId,
                        sinceId,
                        limit,
                        includeMyRenotes: ps.includeMyRenotes,
                        includeRenotedMyNotes: ps.includeRenotedMyNotes,
                        includeLocalRenotes: ps.includeLocalRenotes,
                        withFiles: ps.withFiles,
                        withRenotes: ps.withRenotes
                    }, me)
            });
            this.activeUsersChart.read(me);
            return timeline;
        }), this.serverSettings = serverSettings, this.notesRepository = notesRepository, this.userListsRepository = userListsRepository, this.userListMembershipsRepository = userListMembershipsRepository, this.noteEntityService = noteEntityService, this.activeUsersChart = activeUsersChart, this.idService = idService, this.fanoutTimelineEndpointService = fanoutTimelineEndpointService, this.queryService = queryService, this.channelMutingService = channelMutingService;
    }
    async getFromDb(list, ps, me) {
        //#region Construct query
        const query = this.queryService.makePaginationQuery(this.notesRepository.createQueryBuilder('note'), ps.sinceId, ps.untilId).innerJoin(this.userListMembershipsRepository.metadata.targetName, 'userListMemberships', 'userListMemberships.userId = note.userId').innerJoinAndSelect('note.user', 'user').leftJoinAndSelect('note.reply', 'reply').leftJoinAndSelect('note.renote', 'renote').leftJoinAndSelect('reply.user', 'replyUser').leftJoinAndSelect('renote.user', 'renoteUser').andWhere('userListMemberships.userListId = :userListId', {
            userListId: list.id
        }).andWhere('note.channelId IS NULL') // チャンネルノートではない
        .andWhere(new Brackets((qb)=>{
            qb.where('note.replyId IS NULL') // 返信ではない
            .orWhere(new Brackets((qb)=>{
                qb // 返信だけど投稿者自身への返信
                .where('note.replyId IS NOT NULL').andWhere('note.replyUserId = note.userId');
            })).orWhere(new Brackets((qb)=>{
                qb // 返信だけど自分宛ての返信
                .where('note.replyId IS NOT NULL').andWhere('note.replyUserId = :meId', {
                    meId: me.id
                });
            })).orWhere(new Brackets((qb)=>{
                qb // 返信だけどwithRepliesがtrueの場合
                .where('note.replyId IS NOT NULL').andWhere('userListMemberships.withReplies = true');
            }));
        }));
        this.queryService.generateVisibilityQuery(query, me);
        this.queryService.generateBaseNoteFilteringQuery(query, me);
        this.queryService.generateMutedUserRenotesQueryForNotes(query, me);
        // -- ミュートされたチャンネルのリノート対策
        const mutedChannelIds = await this.channelMutingService.list({
            requestUserId: me.id
        }, {
            idOnly: true
        }).then((x)=>x.map((x)=>x.id));
        if (mutedChannelIds.length > 0) {
            query.andWhere(new Brackets((qb)=>{
                qb.orWhere('note.renoteChannelId IS NULL').orWhere('note.renoteChannelId NOT IN (:...mutedChannelIds)', {
                    mutedChannelIds
                });
            }));
        }
        if (ps.includeMyRenotes === false) {
            query.andWhere(new Brackets((qb)=>{
                qb.orWhere('note.userId != :meId', {
                    meId: me.id
                });
                qb.orWhere('note.renoteId IS NULL');
                qb.orWhere('note.text IS NOT NULL');
                qb.orWhere('note.fileIds != \'{}\'');
                qb.orWhere('0 < (SELECT COUNT(*) FROM poll WHERE poll."noteId" = note.id)');
            }));
        }
        if (ps.includeRenotedMyNotes === false) {
            query.andWhere(new Brackets((qb)=>{
                qb.orWhere('note.renoteUserId != :meId', {
                    meId: me.id
                });
                qb.orWhere('note.renoteId IS NULL');
                qb.orWhere('note.text IS NOT NULL');
                qb.orWhere('note.fileIds != \'{}\'');
                qb.orWhere('0 < (SELECT COUNT(*) FROM poll WHERE poll."noteId" = note.id)');
            }));
        }
        if (ps.includeLocalRenotes === false) {
            query.andWhere(new Brackets((qb)=>{
                qb.orWhere('note.renoteUserHost IS NOT NULL');
                qb.orWhere('note.renoteId IS NULL');
                qb.orWhere('note.text IS NOT NULL');
                qb.orWhere('note.fileIds != \'{}\'');
                qb.orWhere('0 < (SELECT COUNT(*) FROM poll WHERE poll."noteId" = note.id)');
            }));
        }
        if (ps.withRenotes === false) {
            query.andWhere(new Brackets((qb)=>{
                qb.orWhere('note.renoteId IS NULL');
                qb.orWhere(new Brackets((qb)=>{
                    qb.orWhere('note.text IS NOT NULL');
                    qb.orWhere('note.fileIds != \'{}\'');
                    qb.orWhere('0 < (SELECT COUNT(*) FROM poll WHERE poll."noteId" = note.id)');
                }));
            }));
        }
        if (ps.withFiles) {
            query.andWhere('note.fileIds != \'{}\'');
        }
        //#endregion
        return await query.limit(ps.limit).getMany();
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.meta)),
    _ts_param(1, Inject(DI.notesRepository)),
    _ts_param(2, Inject(DI.userListsRepository)),
    _ts_param(3, Inject(DI.userListMembershipsRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiMeta === "undefined" ? Object : MiMeta,
        typeof NotesRepository === "undefined" ? Object : NotesRepository,
        typeof UserListsRepository === "undefined" ? Object : UserListsRepository,
        typeof UserListMembershipsRepository === "undefined" ? Object : UserListMembershipsRepository,
        typeof NoteEntityService === "undefined" ? Object : NoteEntityService,
        typeof ActiveUsersChart === "undefined" ? Object : ActiveUsersChart,
        typeof IdService === "undefined" ? Object : IdService,
        typeof FanoutTimelineEndpointService === "undefined" ? Object : FanoutTimelineEndpointService,
        typeof QueryService === "undefined" ? Object : QueryService,
        typeof ChannelMutingService === "undefined" ? Object : ChannelMutingService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9ub3Rlcy91c2VyLWxpc3QtdGltZWxpbmUudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEluamVjdCwgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB7IEJyYWNrZXRzIH0gZnJvbSAndHlwZW9ybSc7XG5pbXBvcnQgdHlwZSB7IE1pTWV0YSwgTWlVc2VyTGlzdCwgTm90ZXNSZXBvc2l0b3J5LCBVc2VyTGlzdE1lbWJlcnNoaXBzUmVwb3NpdG9yeSwgVXNlckxpc3RzUmVwb3NpdG9yeSB9IGZyb20gJ0AvbW9kZWxzL18uanMnO1xuaW1wb3J0IHsgRW5kcG9pbnQgfSBmcm9tICdAL3NlcnZlci9hcGkvZW5kcG9pbnQtYmFzZS5qcyc7XG5pbXBvcnQgeyBOb3RlRW50aXR5U2VydmljZSB9IGZyb20gJ0AvY29yZS9lbnRpdGllcy9Ob3RlRW50aXR5U2VydmljZS5qcyc7XG5pbXBvcnQgQWN0aXZlVXNlcnNDaGFydCBmcm9tICdAL2NvcmUvY2hhcnQvY2hhcnRzL2FjdGl2ZS11c2Vycy5qcyc7XG5pbXBvcnQgeyBESSB9IGZyb20gJ0AvZGktc3ltYm9scy5qcyc7XG5pbXBvcnQgeyBJZFNlcnZpY2UgfSBmcm9tICdAL2NvcmUvSWRTZXJ2aWNlLmpzJztcbmltcG9ydCB7IFF1ZXJ5U2VydmljZSB9IGZyb20gJ0AvY29yZS9RdWVyeVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgTWlMb2NhbFVzZXIgfSBmcm9tICdAL21vZGVscy9Vc2VyLmpzJztcbmltcG9ydCB7IEZhbm91dFRpbWVsaW5lRW5kcG9pbnRTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL0Zhbm91dFRpbWVsaW5lRW5kcG9pbnRTZXJ2aWNlLmpzJztcbmltcG9ydCB7IENoYW5uZWxNdXRpbmdTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL0NoYW5uZWxNdXRpbmdTZXJ2aWNlLmpzJztcbmltcG9ydCB7IEFwaUVycm9yIH0gZnJvbSAnLi4vLi4vZXJyb3IuanMnO1xuXG5leHBvcnQgY29uc3QgbWV0YSA9IHtcblx0dGFnczogWydub3RlcycsICdsaXN0cyddLFxuXG5cdHJlcXVpcmVDcmVkZW50aWFsOiB0cnVlLFxuXHRraW5kOiAncmVhZDphY2NvdW50JyxcblxuXHRyZXM6IHtcblx0XHR0eXBlOiAnYXJyYXknLFxuXHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdGl0ZW1zOiB7XG5cdFx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0cmVmOiAnTm90ZScsXG5cdFx0fSxcblx0fSxcblxuXHRlcnJvcnM6IHtcblx0XHRub1N1Y2hMaXN0OiB7XG5cdFx0XHRtZXNzYWdlOiAnTm8gc3VjaCBsaXN0LicsXG5cdFx0XHRjb2RlOiAnTk9fU1VDSF9MSVNUJyxcblx0XHRcdGlkOiAnOGZiMWZiZDUtZTQ3Ni00YzM3LTlmYjAtNDNkNTViNjNhMmZmJyxcblx0XHR9LFxuXHR9LFxufSBhcyBjb25zdDtcblxuZXhwb3J0IGNvbnN0IHBhcmFtRGVmID0ge1xuXHR0eXBlOiAnb2JqZWN0Jyxcblx0cHJvcGVydGllczoge1xuXHRcdGxpc3RJZDogeyB0eXBlOiAnc3RyaW5nJywgZm9ybWF0OiAnbWlzc2tleTppZCcgfSxcblx0XHRsaW1pdDogeyB0eXBlOiAnaW50ZWdlcicsIG1pbmltdW06IDEsIG1heGltdW06IDEwMCwgZGVmYXVsdDogMTAgfSxcblx0XHRzaW5jZUlkOiB7IHR5cGU6ICdzdHJpbmcnLCBmb3JtYXQ6ICdtaXNza2V5OmlkJyB9LFxuXHRcdHVudGlsSWQ6IHsgdHlwZTogJ3N0cmluZycsIGZvcm1hdDogJ21pc3NrZXk6aWQnIH0sXG5cdFx0c2luY2VEYXRlOiB7IHR5cGU6ICdpbnRlZ2VyJyB9LFxuXHRcdHVudGlsRGF0ZTogeyB0eXBlOiAnaW50ZWdlcicgfSxcblx0XHRhbGxvd1BhcnRpYWw6IHsgdHlwZTogJ2Jvb2xlYW4nLCBkZWZhdWx0OiBmYWxzZSB9LCAvLyB0cnVlIGlzIHJlY29tbWVuZGVkIGJ1dCBmb3IgY29tcGF0aWJpbGl0eSBmYWxzZSBieSBkZWZhdWx0XG5cdFx0aW5jbHVkZU15UmVub3RlczogeyB0eXBlOiAnYm9vbGVhbicsIGRlZmF1bHQ6IHRydWUgfSxcblx0XHRpbmNsdWRlUmVub3RlZE15Tm90ZXM6IHsgdHlwZTogJ2Jvb2xlYW4nLCBkZWZhdWx0OiB0cnVlIH0sXG5cdFx0aW5jbHVkZUxvY2FsUmVub3RlczogeyB0eXBlOiAnYm9vbGVhbicsIGRlZmF1bHQ6IHRydWUgfSxcblx0XHR3aXRoUmVub3RlczogeyB0eXBlOiAnYm9vbGVhbicsIGRlZmF1bHQ6IHRydWUgfSxcblx0XHR3aXRoRmlsZXM6IHtcblx0XHRcdHR5cGU6ICdib29sZWFuJyxcblx0XHRcdGRlZmF1bHQ6IGZhbHNlLFxuXHRcdFx0ZGVzY3JpcHRpb246ICdPbmx5IHNob3cgbm90ZXMgdGhhdCBoYXZlIGF0dGFjaGVkIGZpbGVzLicsXG5cdFx0fSxcblx0fSxcblx0cmVxdWlyZWQ6IFsnbGlzdElkJ10sXG59IGFzIGNvbnN0O1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgZGVmYXVsdCBjbGFzcyBleHRlbmRzIEVuZHBvaW50PHR5cGVvZiBtZXRhLCB0eXBlb2YgcGFyYW1EZWY+IHsgLy8gZXNsaW50LWRpc2FibGUtbGluZSBpbXBvcnQvbm8tZGVmYXVsdC1leHBvcnRcblx0Y29uc3RydWN0b3IoXG5cdFx0QEluamVjdChESS5tZXRhKVxuXHRcdHByaXZhdGUgc2VydmVyU2V0dGluZ3M6IE1pTWV0YSxcblxuXHRcdEBJbmplY3QoREkubm90ZXNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgbm90ZXNSZXBvc2l0b3J5OiBOb3Rlc1JlcG9zaXRvcnksXG5cblx0XHRASW5qZWN0KERJLnVzZXJMaXN0c1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSB1c2VyTGlzdHNSZXBvc2l0b3J5OiBVc2VyTGlzdHNSZXBvc2l0b3J5LFxuXG5cdFx0QEluamVjdChESS51c2VyTGlzdE1lbWJlcnNoaXBzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIHVzZXJMaXN0TWVtYmVyc2hpcHNSZXBvc2l0b3J5OiBVc2VyTGlzdE1lbWJlcnNoaXBzUmVwb3NpdG9yeSxcblxuXHRcdHByaXZhdGUgbm90ZUVudGl0eVNlcnZpY2U6IE5vdGVFbnRpdHlTZXJ2aWNlLFxuXHRcdHByaXZhdGUgYWN0aXZlVXNlcnNDaGFydDogQWN0aXZlVXNlcnNDaGFydCxcblx0XHRwcml2YXRlIGlkU2VydmljZTogSWRTZXJ2aWNlLFxuXHRcdHByaXZhdGUgZmFub3V0VGltZWxpbmVFbmRwb2ludFNlcnZpY2U6IEZhbm91dFRpbWVsaW5lRW5kcG9pbnRTZXJ2aWNlLFxuXHRcdHByaXZhdGUgcXVlcnlTZXJ2aWNlOiBRdWVyeVNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBjaGFubmVsTXV0aW5nU2VydmljZTogQ2hhbm5lbE11dGluZ1NlcnZpY2UsXG5cdCkge1xuXHRcdHN1cGVyKG1ldGEsIHBhcmFtRGVmLCBhc3luYyAocHMsIG1lKSA9PiB7XG5cdFx0XHRjb25zdCB1bnRpbElkID0gcHMudW50aWxJZCA/PyAocHMudW50aWxEYXRlID8gdGhpcy5pZFNlcnZpY2UuZ2VuKHBzLnVudGlsRGF0ZSEpIDogbnVsbCk7XG5cdFx0XHRjb25zdCBzaW5jZUlkID0gcHMuc2luY2VJZCA/PyAocHMuc2luY2VEYXRlID8gdGhpcy5pZFNlcnZpY2UuZ2VuKHBzLnNpbmNlRGF0ZSEpIDogbnVsbCk7XG5cblx0XHRcdGNvbnN0IGxpc3QgPSBhd2FpdCB0aGlzLnVzZXJMaXN0c1JlcG9zaXRvcnkuZmluZE9uZUJ5KHtcblx0XHRcdFx0aWQ6IHBzLmxpc3RJZCxcblx0XHRcdFx0dXNlcklkOiBtZS5pZCxcblx0XHRcdH0pO1xuXG5cdFx0XHRpZiAobGlzdCA9PSBudWxsKSB7XG5cdFx0XHRcdHRocm93IG5ldyBBcGlFcnJvcihtZXRhLmVycm9ycy5ub1N1Y2hMaXN0KTtcblx0XHRcdH1cblxuXHRcdFx0aWYgKCF0aGlzLnNlcnZlclNldHRpbmdzLmVuYWJsZUZhbm91dFRpbWVsaW5lKSB7XG5cdFx0XHRcdGNvbnN0IHRpbWVsaW5lID0gYXdhaXQgdGhpcy5nZXRGcm9tRGIobGlzdCwge1xuXHRcdFx0XHRcdHVudGlsSWQsXG5cdFx0XHRcdFx0c2luY2VJZCxcblx0XHRcdFx0XHRsaW1pdDogcHMubGltaXQsXG5cdFx0XHRcdFx0aW5jbHVkZU15UmVub3RlczogcHMuaW5jbHVkZU15UmVub3Rlcyxcblx0XHRcdFx0XHRpbmNsdWRlUmVub3RlZE15Tm90ZXM6IHBzLmluY2x1ZGVSZW5vdGVkTXlOb3Rlcyxcblx0XHRcdFx0XHRpbmNsdWRlTG9jYWxSZW5vdGVzOiBwcy5pbmNsdWRlTG9jYWxSZW5vdGVzLFxuXHRcdFx0XHRcdHdpdGhGaWxlczogcHMud2l0aEZpbGVzLFxuXHRcdFx0XHRcdHdpdGhSZW5vdGVzOiBwcy53aXRoUmVub3Rlcyxcblx0XHRcdFx0fSwgbWUpO1xuXG5cdFx0XHRcdHRoaXMuYWN0aXZlVXNlcnNDaGFydC5yZWFkKG1lKTtcblxuXHRcdFx0XHRyZXR1cm4gYXdhaXQgdGhpcy5ub3RlRW50aXR5U2VydmljZS5wYWNrTWFueSh0aW1lbGluZSwgbWUpO1xuXHRcdFx0fVxuXG5cdFx0XHRjb25zdCB0aW1lbGluZSA9IGF3YWl0IHRoaXMuZmFub3V0VGltZWxpbmVFbmRwb2ludFNlcnZpY2UudGltZWxpbmUoe1xuXHRcdFx0XHR1bnRpbElkLFxuXHRcdFx0XHRzaW5jZUlkLFxuXHRcdFx0XHRsaW1pdDogcHMubGltaXQsXG5cdFx0XHRcdGFsbG93UGFydGlhbDogcHMuYWxsb3dQYXJ0aWFsLFxuXHRcdFx0XHRtZSxcblx0XHRcdFx0dXNlRGJGYWxsYmFjazogdGhpcy5zZXJ2ZXJTZXR0aW5ncy5lbmFibGVGYW5vdXRUaW1lbGluZURiRmFsbGJhY2ssXG5cdFx0XHRcdHJlZGlzVGltZWxpbmVzOiBwcy53aXRoRmlsZXMgPyBbYHVzZXJMaXN0VGltZWxpbmVXaXRoRmlsZXM6JHtsaXN0LmlkfWBdIDogW2B1c2VyTGlzdFRpbWVsaW5lOiR7bGlzdC5pZH1gXSxcblx0XHRcdFx0YWx3YXlzSW5jbHVkZU15Tm90ZXM6IHRydWUsXG5cdFx0XHRcdGV4Y2x1ZGVQdXJlUmVub3RlczogIXBzLndpdGhSZW5vdGVzLFxuXHRcdFx0XHRkYkZhbGxiYWNrOiBhc3luYyAodW50aWxJZCwgc2luY2VJZCwgbGltaXQpID0+IGF3YWl0IHRoaXMuZ2V0RnJvbURiKGxpc3QsIHtcblx0XHRcdFx0XHR1bnRpbElkLFxuXHRcdFx0XHRcdHNpbmNlSWQsXG5cdFx0XHRcdFx0bGltaXQsXG5cdFx0XHRcdFx0aW5jbHVkZU15UmVub3RlczogcHMuaW5jbHVkZU15UmVub3Rlcyxcblx0XHRcdFx0XHRpbmNsdWRlUmVub3RlZE15Tm90ZXM6IHBzLmluY2x1ZGVSZW5vdGVkTXlOb3Rlcyxcblx0XHRcdFx0XHRpbmNsdWRlTG9jYWxSZW5vdGVzOiBwcy5pbmNsdWRlTG9jYWxSZW5vdGVzLFxuXHRcdFx0XHRcdHdpdGhGaWxlczogcHMud2l0aEZpbGVzLFxuXHRcdFx0XHRcdHdpdGhSZW5vdGVzOiBwcy53aXRoUmVub3Rlcyxcblx0XHRcdFx0fSwgbWUpLFxuXHRcdFx0fSk7XG5cblx0XHRcdHRoaXMuYWN0aXZlVXNlcnNDaGFydC5yZWFkKG1lKTtcblxuXHRcdFx0cmV0dXJuIHRpbWVsaW5lO1xuXHRcdH0pO1xuXHR9XG5cblx0cHJpdmF0ZSBhc3luYyBnZXRGcm9tRGIobGlzdDogTWlVc2VyTGlzdCwgcHM6IHtcblx0XHR1bnRpbElkOiBzdHJpbmcgfCBudWxsLFxuXHRcdHNpbmNlSWQ6IHN0cmluZyB8IG51bGwsXG5cdFx0bGltaXQ6IG51bWJlcixcblx0XHRpbmNsdWRlTXlSZW5vdGVzOiBib29sZWFuLFxuXHRcdGluY2x1ZGVSZW5vdGVkTXlOb3RlczogYm9vbGVhbixcblx0XHRpbmNsdWRlTG9jYWxSZW5vdGVzOiBib29sZWFuLFxuXHRcdHdpdGhGaWxlczogYm9vbGVhbixcblx0XHR3aXRoUmVub3RlczogYm9vbGVhbixcblx0fSwgbWU6IE1pTG9jYWxVc2VyKSB7XG5cdFx0Ly8jcmVnaW9uIENvbnN0cnVjdCBxdWVyeVxuXHRcdGNvbnN0IHF1ZXJ5ID0gdGhpcy5xdWVyeVNlcnZpY2UubWFrZVBhZ2luYXRpb25RdWVyeSh0aGlzLm5vdGVzUmVwb3NpdG9yeS5jcmVhdGVRdWVyeUJ1aWxkZXIoJ25vdGUnKSwgcHMuc2luY2VJZCwgcHMudW50aWxJZClcblx0XHRcdC5pbm5lckpvaW4odGhpcy51c2VyTGlzdE1lbWJlcnNoaXBzUmVwb3NpdG9yeS5tZXRhZGF0YS50YXJnZXROYW1lLCAndXNlckxpc3RNZW1iZXJzaGlwcycsICd1c2VyTGlzdE1lbWJlcnNoaXBzLnVzZXJJZCA9IG5vdGUudXNlcklkJylcblx0XHRcdC5pbm5lckpvaW5BbmRTZWxlY3QoJ25vdGUudXNlcicsICd1c2VyJylcblx0XHRcdC5sZWZ0Sm9pbkFuZFNlbGVjdCgnbm90ZS5yZXBseScsICdyZXBseScpXG5cdFx0XHQubGVmdEpvaW5BbmRTZWxlY3QoJ25vdGUucmVub3RlJywgJ3Jlbm90ZScpXG5cdFx0XHQubGVmdEpvaW5BbmRTZWxlY3QoJ3JlcGx5LnVzZXInLCAncmVwbHlVc2VyJylcblx0XHRcdC5sZWZ0Sm9pbkFuZFNlbGVjdCgncmVub3RlLnVzZXInLCAncmVub3RlVXNlcicpXG5cdFx0XHQuYW5kV2hlcmUoJ3VzZXJMaXN0TWVtYmVyc2hpcHMudXNlckxpc3RJZCA9IDp1c2VyTGlzdElkJywgeyB1c2VyTGlzdElkOiBsaXN0LmlkIH0pXG5cdFx0XHQuYW5kV2hlcmUoJ25vdGUuY2hhbm5lbElkIElTIE5VTEwnKSAvLyDjg4Hjg6Pjg7Pjg43jg6vjg47jg7zjg4jjgafjga/jgarjgYRcblx0XHRcdC5hbmRXaGVyZShuZXcgQnJhY2tldHMocWIgPT4ge1xuXHRcdFx0XHRxYlxuXHRcdFx0XHRcdC53aGVyZSgnbm90ZS5yZXBseUlkIElTIE5VTEwnKSAvLyDov5Tkv6Hjgafjga/jgarjgYRcblx0XHRcdFx0XHQub3JXaGVyZShuZXcgQnJhY2tldHMocWIgPT4ge1xuXHRcdFx0XHRcdFx0cWIgLy8g6L+U5L+h44Gg44GR44Gp5oqV56i/6ICF6Ieq6Lqr44G444Gu6L+U5L+hXG5cdFx0XHRcdFx0XHRcdC53aGVyZSgnbm90ZS5yZXBseUlkIElTIE5PVCBOVUxMJylcblx0XHRcdFx0XHRcdFx0LmFuZFdoZXJlKCdub3RlLnJlcGx5VXNlcklkID0gbm90ZS51c2VySWQnKTtcblx0XHRcdFx0XHR9KSlcblx0XHRcdFx0XHQub3JXaGVyZShuZXcgQnJhY2tldHMocWIgPT4ge1xuXHRcdFx0XHRcdFx0cWIgLy8g6L+U5L+h44Gg44GR44Gp6Ieq5YiG5a6b44Gm44Gu6L+U5L+hXG5cdFx0XHRcdFx0XHRcdC53aGVyZSgnbm90ZS5yZXBseUlkIElTIE5PVCBOVUxMJylcblx0XHRcdFx0XHRcdFx0LmFuZFdoZXJlKCdub3RlLnJlcGx5VXNlcklkID0gOm1lSWQnLCB7IG1lSWQ6IG1lLmlkIH0pO1xuXHRcdFx0XHRcdH0pKVxuXHRcdFx0XHRcdC5vcldoZXJlKG5ldyBCcmFja2V0cyhxYiA9PiB7XG5cdFx0XHRcdFx0XHRxYiAvLyDov5Tkv6HjgaDjgZHjgal3aXRoUmVwbGllc+OBjHRydWXjga7loLTlkIhcblx0XHRcdFx0XHRcdFx0LndoZXJlKCdub3RlLnJlcGx5SWQgSVMgTk9UIE5VTEwnKVxuXHRcdFx0XHRcdFx0XHQuYW5kV2hlcmUoJ3VzZXJMaXN0TWVtYmVyc2hpcHMud2l0aFJlcGxpZXMgPSB0cnVlJyk7XG5cdFx0XHRcdFx0fSkpO1xuXHRcdFx0fSkpO1xuXG5cdFx0dGhpcy5xdWVyeVNlcnZpY2UuZ2VuZXJhdGVWaXNpYmlsaXR5UXVlcnkocXVlcnksIG1lKTtcblx0XHR0aGlzLnF1ZXJ5U2VydmljZS5nZW5lcmF0ZUJhc2VOb3RlRmlsdGVyaW5nUXVlcnkocXVlcnksIG1lKTtcblx0XHR0aGlzLnF1ZXJ5U2VydmljZS5nZW5lcmF0ZU11dGVkVXNlclJlbm90ZXNRdWVyeUZvck5vdGVzKHF1ZXJ5LCBtZSk7XG5cblx0XHQvLyAtLSDjg5/jg6Xjg7zjg4jjgZXjgozjgZ/jg4Hjg6Pjg7Pjg43jg6vjga7jg6rjg47jg7zjg4jlr77nrZZcblx0XHRjb25zdCBtdXRlZENoYW5uZWxJZHMgPSBhd2FpdCB0aGlzLmNoYW5uZWxNdXRpbmdTZXJ2aWNlXG5cdFx0XHQubGlzdCh7IHJlcXVlc3RVc2VySWQ6IG1lLmlkIH0sIHsgaWRPbmx5OiB0cnVlIH0pXG5cdFx0XHQudGhlbih4ID0+IHgubWFwKHggPT4geC5pZCkpO1xuXHRcdGlmIChtdXRlZENoYW5uZWxJZHMubGVuZ3RoID4gMCkge1xuXHRcdFx0cXVlcnkuYW5kV2hlcmUobmV3IEJyYWNrZXRzKHFiID0+IHtcblx0XHRcdFx0cWIub3JXaGVyZSgnbm90ZS5yZW5vdGVDaGFubmVsSWQgSVMgTlVMTCcpXG5cdFx0XHRcdFx0Lm9yV2hlcmUoJ25vdGUucmVub3RlQ2hhbm5lbElkIE5PVCBJTiAoOi4uLm11dGVkQ2hhbm5lbElkcyknLCB7IG11dGVkQ2hhbm5lbElkcyB9KTtcblx0XHRcdH0pKTtcblx0XHR9XG5cblx0XHRpZiAocHMuaW5jbHVkZU15UmVub3RlcyA9PT0gZmFsc2UpIHtcblx0XHRcdHF1ZXJ5LmFuZFdoZXJlKG5ldyBCcmFja2V0cyhxYiA9PiB7XG5cdFx0XHRcdHFiLm9yV2hlcmUoJ25vdGUudXNlcklkICE9IDptZUlkJywgeyBtZUlkOiBtZS5pZCB9KTtcblx0XHRcdFx0cWIub3JXaGVyZSgnbm90ZS5yZW5vdGVJZCBJUyBOVUxMJyk7XG5cdFx0XHRcdHFiLm9yV2hlcmUoJ25vdGUudGV4dCBJUyBOT1QgTlVMTCcpO1xuXHRcdFx0XHRxYi5vcldoZXJlKCdub3RlLmZpbGVJZHMgIT0gXFwne31cXCcnKTtcblx0XHRcdFx0cWIub3JXaGVyZSgnMCA8IChTRUxFQ1QgQ09VTlQoKikgRlJPTSBwb2xsIFdIRVJFIHBvbGwuXCJub3RlSWRcIiA9IG5vdGUuaWQpJyk7XG5cdFx0XHR9KSk7XG5cdFx0fVxuXG5cdFx0aWYgKHBzLmluY2x1ZGVSZW5vdGVkTXlOb3RlcyA9PT0gZmFsc2UpIHtcblx0XHRcdHF1ZXJ5LmFuZFdoZXJlKG5ldyBCcmFja2V0cyhxYiA9PiB7XG5cdFx0XHRcdHFiLm9yV2hlcmUoJ25vdGUucmVub3RlVXNlcklkICE9IDptZUlkJywgeyBtZUlkOiBtZS5pZCB9KTtcblx0XHRcdFx0cWIub3JXaGVyZSgnbm90ZS5yZW5vdGVJZCBJUyBOVUxMJyk7XG5cdFx0XHRcdHFiLm9yV2hlcmUoJ25vdGUudGV4dCBJUyBOT1QgTlVMTCcpO1xuXHRcdFx0XHRxYi5vcldoZXJlKCdub3RlLmZpbGVJZHMgIT0gXFwne31cXCcnKTtcblx0XHRcdFx0cWIub3JXaGVyZSgnMCA8IChTRUxFQ1QgQ09VTlQoKikgRlJPTSBwb2xsIFdIRVJFIHBvbGwuXCJub3RlSWRcIiA9IG5vdGUuaWQpJyk7XG5cdFx0XHR9KSk7XG5cdFx0fVxuXG5cdFx0aWYgKHBzLmluY2x1ZGVMb2NhbFJlbm90ZXMgPT09IGZhbHNlKSB7XG5cdFx0XHRxdWVyeS5hbmRXaGVyZShuZXcgQnJhY2tldHMocWIgPT4ge1xuXHRcdFx0XHRxYi5vcldoZXJlKCdub3RlLnJlbm90ZVVzZXJIb3N0IElTIE5PVCBOVUxMJyk7XG5cdFx0XHRcdHFiLm9yV2hlcmUoJ25vdGUucmVub3RlSWQgSVMgTlVMTCcpO1xuXHRcdFx0XHRxYi5vcldoZXJlKCdub3RlLnRleHQgSVMgTk9UIE5VTEwnKTtcblx0XHRcdFx0cWIub3JXaGVyZSgnbm90ZS5maWxlSWRzICE9IFxcJ3t9XFwnJyk7XG5cdFx0XHRcdHFiLm9yV2hlcmUoJzAgPCAoU0VMRUNUIENPVU5UKCopIEZST00gcG9sbCBXSEVSRSBwb2xsLlwibm90ZUlkXCIgPSBub3RlLmlkKScpO1xuXHRcdFx0fSkpO1xuXHRcdH1cblxuXHRcdGlmIChwcy53aXRoUmVub3RlcyA9PT0gZmFsc2UpIHtcblx0XHRcdHF1ZXJ5LmFuZFdoZXJlKG5ldyBCcmFja2V0cyhxYiA9PiB7XG5cdFx0XHRcdHFiLm9yV2hlcmUoJ25vdGUucmVub3RlSWQgSVMgTlVMTCcpO1xuXHRcdFx0XHRxYi5vcldoZXJlKG5ldyBCcmFja2V0cyhxYiA9PiB7XG5cdFx0XHRcdFx0cWIub3JXaGVyZSgnbm90ZS50ZXh0IElTIE5PVCBOVUxMJyk7XG5cdFx0XHRcdFx0cWIub3JXaGVyZSgnbm90ZS5maWxlSWRzICE9IFxcJ3t9XFwnJyk7XG5cdFx0XHRcdFx0cWIub3JXaGVyZSgnMCA8IChTRUxFQ1QgQ09VTlQoKikgRlJPTSBwb2xsIFdIRVJFIHBvbGwuXCJub3RlSWRcIiA9IG5vdGUuaWQpJyk7XG5cdFx0XHRcdH0pKTtcblx0XHRcdH0pKTtcblx0XHR9XG5cblx0XHRpZiAocHMud2l0aEZpbGVzKSB7XG5cdFx0XHRxdWVyeS5hbmRXaGVyZSgnbm90ZS5maWxlSWRzICE9IFxcJ3t9XFwnJyk7XG5cdFx0fVxuXHRcdC8vI2VuZHJlZ2lvblxuXG5cdFx0cmV0dXJuIGF3YWl0IHF1ZXJ5LmxpbWl0KHBzLmxpbWl0KS5nZXRNYW55KCk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJJbmplY3QiLCJJbmplY3RhYmxlIiwiQnJhY2tldHMiLCJFbmRwb2ludCIsIk5vdGVFbnRpdHlTZXJ2aWNlIiwiQWN0aXZlVXNlcnNDaGFydCIsIkRJIiwiSWRTZXJ2aWNlIiwiUXVlcnlTZXJ2aWNlIiwiRmFub3V0VGltZWxpbmVFbmRwb2ludFNlcnZpY2UiLCJDaGFubmVsTXV0aW5nU2VydmljZSIsIkFwaUVycm9yIiwibWV0YSIsInRhZ3MiLCJyZXF1aXJlQ3JlZGVudGlhbCIsImtpbmQiLCJyZXMiLCJ0eXBlIiwib3B0aW9uYWwiLCJudWxsYWJsZSIsIml0ZW1zIiwicmVmIiwiZXJyb3JzIiwibm9TdWNoTGlzdCIsIm1lc3NhZ2UiLCJjb2RlIiwiaWQiLCJwYXJhbURlZiIsInByb3BlcnRpZXMiLCJsaXN0SWQiLCJmb3JtYXQiLCJsaW1pdCIsIm1pbmltdW0iLCJtYXhpbXVtIiwiZGVmYXVsdCIsInNpbmNlSWQiLCJ1bnRpbElkIiwic2luY2VEYXRlIiwidW50aWxEYXRlIiwiYWxsb3dQYXJ0aWFsIiwiaW5jbHVkZU15UmVub3RlcyIsImluY2x1ZGVSZW5vdGVkTXlOb3RlcyIsImluY2x1ZGVMb2NhbFJlbm90ZXMiLCJ3aXRoUmVub3RlcyIsIndpdGhGaWxlcyIsImRlc2NyaXB0aW9uIiwicmVxdWlyZWQiLCJzZXJ2ZXJTZXR0aW5ncyIsIm5vdGVzUmVwb3NpdG9yeSIsInVzZXJMaXN0c1JlcG9zaXRvcnkiLCJ1c2VyTGlzdE1lbWJlcnNoaXBzUmVwb3NpdG9yeSIsIm5vdGVFbnRpdHlTZXJ2aWNlIiwiYWN0aXZlVXNlcnNDaGFydCIsImlkU2VydmljZSIsImZhbm91dFRpbWVsaW5lRW5kcG9pbnRTZXJ2aWNlIiwicXVlcnlTZXJ2aWNlIiwiY2hhbm5lbE11dGluZ1NlcnZpY2UiLCJwcyIsIm1lIiwiZ2VuIiwibGlzdCIsImZpbmRPbmVCeSIsInVzZXJJZCIsImVuYWJsZUZhbm91dFRpbWVsaW5lIiwidGltZWxpbmUiLCJnZXRGcm9tRGIiLCJyZWFkIiwicGFja01hbnkiLCJ1c2VEYkZhbGxiYWNrIiwiZW5hYmxlRmFub3V0VGltZWxpbmVEYkZhbGxiYWNrIiwicmVkaXNUaW1lbGluZXMiLCJhbHdheXNJbmNsdWRlTXlOb3RlcyIsImV4Y2x1ZGVQdXJlUmVub3RlcyIsImRiRmFsbGJhY2siLCJxdWVyeSIsIm1ha2VQYWdpbmF0aW9uUXVlcnkiLCJjcmVhdGVRdWVyeUJ1aWxkZXIiLCJpbm5lckpvaW4iLCJtZXRhZGF0YSIsInRhcmdldE5hbWUiLCJpbm5lckpvaW5BbmRTZWxlY3QiLCJsZWZ0Sm9pbkFuZFNlbGVjdCIsImFuZFdoZXJlIiwidXNlckxpc3RJZCIsInFiIiwid2hlcmUiLCJvcldoZXJlIiwibWVJZCIsImdlbmVyYXRlVmlzaWJpbGl0eVF1ZXJ5IiwiZ2VuZXJhdGVCYXNlTm90ZUZpbHRlcmluZ1F1ZXJ5IiwiZ2VuZXJhdGVNdXRlZFVzZXJSZW5vdGVzUXVlcnlGb3JOb3RlcyIsIm11dGVkQ2hhbm5lbElkcyIsInJlcXVlc3RVc2VySWQiLCJpZE9ubHkiLCJ0aGVuIiwieCIsIm1hcCIsImxlbmd0aCIsImdldE1hbnkiXSwibWFwcGluZ3MiOiI7Ozs7Ozs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBU0EsTUFBTSxFQUFFQyxVQUFVLFFBQVEsaUJBQWlCO0FBQ3BELFNBQVNDLFFBQVEsUUFBUSxVQUFVO0FBRW5DLFNBQVNDLFFBQVEsUUFBUSx5QkFBZ0M7QUFDekQsU0FBU0MsaUJBQWlCLFFBQVEsaURBQXVDO0FBQ3pFLE9BQU9DLHNCQUFzQixnREFBc0M7QUFDbkUsU0FBU0MsRUFBRSxRQUFRLDRCQUFrQjtBQUNyQyxTQUFTQyxTQUFTLFFBQVEsZ0NBQXNCO0FBQ2hELFNBQVNDLFlBQVksUUFBUSxtQ0FBeUI7QUFFdEQsU0FBU0MsNkJBQTZCLFFBQVEsb0RBQTBDO0FBQ3hGLFNBQVNDLG9CQUFvQixRQUFRLDJDQUFpQztBQUN0RSxTQUFTQyxRQUFRLFFBQVEsaUJBQWlCO0FBRTFDLE9BQU8sTUFBTUMsT0FBTztJQUNuQkMsTUFBTTtRQUFDO1FBQVM7S0FBUTtJQUV4QkMsbUJBQW1CO0lBQ25CQyxNQUFNO0lBRU5DLEtBQUs7UUFDSkMsTUFBTTtRQUNOQyxVQUFVO1FBQU9DLFVBQVU7UUFDM0JDLE9BQU87WUFDTkgsTUFBTTtZQUNOQyxVQUFVO1lBQU9DLFVBQVU7WUFDM0JFLEtBQUs7UUFDTjtJQUNEO0lBRUFDLFFBQVE7UUFDUEMsWUFBWTtZQUNYQyxTQUFTO1lBQ1RDLE1BQU07WUFDTkMsSUFBSTtRQUNMO0lBQ0Q7QUFDRCxFQUFXO0FBRVgsT0FBTyxNQUFNQyxXQUFXO0lBQ3ZCVixNQUFNO0lBQ05XLFlBQVk7UUFDWEMsUUFBUTtZQUFFWixNQUFNO1lBQVVhLFFBQVE7UUFBYTtRQUMvQ0MsT0FBTztZQUFFZCxNQUFNO1lBQVdlLFNBQVM7WUFBR0MsU0FBUztZQUFLQyxTQUFTO1FBQUc7UUFDaEVDLFNBQVM7WUFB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