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
import { NoteEntityService } from "../../../../core/entities/NoteEntityService.js";
import ActiveUsersChart from "../../../../core/chart/charts/active-users.js";
import { DI } from "../../../../di-symbols.js";
import { RoleService } from "../../../../core/RoleService.js";
import { IdService } from "../../../../core/IdService.js";
import { QueryService } from "../../../../core/QueryService.js";
import { FanoutTimelineEndpointService } from "../../../../core/FanoutTimelineEndpointService.js";
import { ChannelMutingService } from "../../../../core/ChannelMutingService.js";
import { ApiError } from "../../error.js";
export const meta = {
    tags: [
        'notes'
    ],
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
        ltlDisabled: {
            message: 'Local timeline has been disabled.',
            code: 'LTL_DISABLED',
            id: '45a6eb02-7695-4393-b023-dd3be9aaaefd'
        },
        bothWithRepliesAndWithFiles: {
            message: 'Specifying both withReplies and withFiles is not supported',
            code: 'BOTH_WITH_REPLIES_AND_WITH_FILES',
            id: 'dd9c8400-1cb5-4eef-8a31-200c5f933793'
        }
    }
};
export const paramDef = {
    type: 'object',
    properties: {
        withFiles: {
            type: 'boolean',
            default: false
        },
        withRenotes: {
            type: 'boolean',
            default: true
        },
        withReplies: {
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
        allowPartial: {
            type: 'boolean',
            default: false
        },
        sinceDate: {
            type: 'integer'
        },
        untilDate: {
            type: 'integer'
        }
    },
    required: []
};
export default class _class extends Endpoint {
    serverSettings;
    notesRepository;
    noteEntityService;
    roleService;
    activeUsersChart;
    idService;
    fanoutTimelineEndpointService;
    queryService;
    channelMutingService;
    constructor(serverSettings, notesRepository, noteEntityService, roleService, activeUsersChart, idService, fanoutTimelineEndpointService, queryService, channelMutingService){
        super(meta, paramDef, async (ps, me)=>{
            const untilId = ps.untilId ?? (ps.untilDate ? this.idService.gen(ps.untilDate) : null);
            const sinceId = ps.sinceId ?? (ps.sinceDate ? this.idService.gen(ps.sinceDate) : null);
            const policies = await this.roleService.getUserPolicies(me ? me.id : null);
            if (!policies.ltlAvailable) {
                throw new ApiError(meta.errors.ltlDisabled);
            }
            if (ps.withReplies && ps.withFiles) throw new ApiError(meta.errors.bothWithRepliesAndWithFiles);
            if (!this.serverSettings.enableFanoutTimeline) {
                const timeline = await this.getFromDb({
                    untilId,
                    sinceId,
                    limit: ps.limit,
                    withFiles: ps.withFiles,
                    withReplies: ps.withReplies
                }, me);
                process.nextTick(()=>{
                    if (me) {
                        this.activeUsersChart.read(me);
                    }
                });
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
                    'localTimelineWithFiles'
                ] : ps.withReplies ? [
                    'localTimeline',
                    'localTimelineWithReplies'
                ] : me ? [
                    'localTimeline',
                    `localTimelineWithReplyTo:${me.id}`
                ] : [
                    'localTimeline'
                ],
                alwaysIncludeMyNotes: true,
                excludePureRenotes: !ps.withRenotes,
                dbFallback: async (untilId, sinceId, limit)=>await this.getFromDb({
                        untilId,
                        sinceId,
                        limit,
                        withFiles: ps.withFiles,
                        withReplies: ps.withReplies
                    }, me)
            });
            process.nextTick(()=>{
                if (me) {
                    this.activeUsersChart.read(me);
                }
            });
            return timeline;
        }), this.serverSettings = serverSettings, this.notesRepository = notesRepository, this.noteEntityService = noteEntityService, this.roleService = roleService, this.activeUsersChart = activeUsersChart, this.idService = idService, this.fanoutTimelineEndpointService = fanoutTimelineEndpointService, this.queryService = queryService, this.channelMutingService = channelMutingService;
    }
    async getFromDb(ps, me) {
        const query = this.queryService.makePaginationQuery(this.notesRepository.createQueryBuilder('note'), ps.sinceId, ps.untilId).andWhere('(note.visibility = \'public\') AND (note.userHost IS NULL) AND (note.channelId IS NULL)').innerJoinAndSelect('note.user', 'user').leftJoinAndSelect('note.reply', 'reply').leftJoinAndSelect('note.renote', 'renote').leftJoinAndSelect('reply.user', 'replyUser').leftJoinAndSelect('renote.user', 'renoteUser');
        this.queryService.generateVisibilityQuery(query, me);
        this.queryService.generateBaseNoteFilteringQuery(query, me);
        if (me) {
            this.queryService.generateMutedUserRenotesQueryForNotes(query, me);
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
        }
        if (ps.withFiles) {
            query.andWhere('note.fileIds != \'{}\'');
        }
        if (!ps.withReplies) {
            query.andWhere(new Brackets((qb)=>{
                qb.where('note.replyId IS NULL') // 返信ではない
                .orWhere(new Brackets((qb)=>{
                    qb // 返信だけど投稿者自身への返信
                    .where('note.replyId IS NOT NULL').andWhere('note.replyUserId = note.userId');
                }));
            }));
        }
        return await query.limit(ps.limit).getMany();
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.meta)),
    _ts_param(1, Inject(DI.notesRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiMeta === "undefined" ? Object : MiMeta,
        typeof NotesRepository === "undefined" ? Object : NotesRepository,
        typeof NoteEntityService === "undefined" ? Object : NoteEntityService,
        typeof RoleService === "undefined" ? Object : RoleService,
        typeof ActiveUsersChart === "undefined" ? Object : ActiveUsersChart,
        typeof IdService === "undefined" ? Object : IdService,
        typeof FanoutTimelineEndpointService === "undefined" ? Object : FanoutTimelineEndpointService,
        typeof QueryService === "undefined" ? Object : QueryService,
        typeof ChannelMutingService === "undefined" ? Object : ChannelMutingService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9ub3Rlcy9sb2NhbC10aW1lbGluZS50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgQnJhY2tldHMgfSBmcm9tICd0eXBlb3JtJztcbmltcG9ydCB7IEluamVjdCwgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB0eXBlIHsgTWlNZXRhLCBOb3Rlc1JlcG9zaXRvcnkgfSBmcm9tICdAL21vZGVscy9fLmpzJztcbmltcG9ydCB7IEVuZHBvaW50IH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL2VuZHBvaW50LWJhc2UuanMnO1xuaW1wb3J0IHsgTm90ZUVudGl0eVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvZW50aXRpZXMvTm90ZUVudGl0eVNlcnZpY2UuanMnO1xuaW1wb3J0IEFjdGl2ZVVzZXJzQ2hhcnQgZnJvbSAnQC9jb3JlL2NoYXJ0L2NoYXJ0cy9hY3RpdmUtdXNlcnMuanMnO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuaW1wb3J0IHsgUm9sZVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvUm9sZVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgSWRTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL0lkU2VydmljZS5qcyc7XG5pbXBvcnQgeyBRdWVyeVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvUXVlcnlTZXJ2aWNlLmpzJztcbmltcG9ydCB7IE1pTG9jYWxVc2VyIH0gZnJvbSAnQC9tb2RlbHMvVXNlci5qcyc7XG5pbXBvcnQgeyBGYW5vdXRUaW1lbGluZUVuZHBvaW50U2VydmljZSB9IGZyb20gJ0AvY29yZS9GYW5vdXRUaW1lbGluZUVuZHBvaW50U2VydmljZS5qcyc7XG5pbXBvcnQgeyBDaGFubmVsTXV0aW5nU2VydmljZSB9IGZyb20gJ0AvY29yZS9DaGFubmVsTXV0aW5nU2VydmljZS5qcyc7XG5pbXBvcnQgeyBBcGlFcnJvciB9IGZyb20gJy4uLy4uL2Vycm9yLmpzJztcblxuZXhwb3J0IGNvbnN0IG1ldGEgPSB7XG5cdHRhZ3M6IFsnbm90ZXMnXSxcblxuXHRyZXM6IHtcblx0XHR0eXBlOiAnYXJyYXknLFxuXHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdGl0ZW1zOiB7XG5cdFx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0cmVmOiAnTm90ZScsXG5cdFx0fSxcblx0fSxcblxuXHRlcnJvcnM6IHtcblx0XHRsdGxEaXNhYmxlZDoge1xuXHRcdFx0bWVzc2FnZTogJ0xvY2FsIHRpbWVsaW5lIGhhcyBiZWVuIGRpc2FibGVkLicsXG5cdFx0XHRjb2RlOiAnTFRMX0RJU0FCTEVEJyxcblx0XHRcdGlkOiAnNDVhNmViMDItNzY5NS00MzkzLWIwMjMtZGQzYmU5YWFhZWZkJyxcblx0XHR9LFxuXG5cdFx0Ym90aFdpdGhSZXBsaWVzQW5kV2l0aEZpbGVzOiB7XG5cdFx0XHRtZXNzYWdlOiAnU3BlY2lmeWluZyBib3RoIHdpdGhSZXBsaWVzIGFuZCB3aXRoRmlsZXMgaXMgbm90IHN1cHBvcnRlZCcsXG5cdFx0XHRjb2RlOiAnQk9USF9XSVRIX1JFUExJRVNfQU5EX1dJVEhfRklMRVMnLFxuXHRcdFx0aWQ6ICdkZDljODQwMC0xY2I1LTRlZWYtOGEzMS0yMDBjNWY5MzM3OTMnLFxuXHRcdH0sXG5cdH0sXG59IGFzIGNvbnN0O1xuXG5leHBvcnQgY29uc3QgcGFyYW1EZWYgPSB7XG5cdHR5cGU6ICdvYmplY3QnLFxuXHRwcm9wZXJ0aWVzOiB7XG5cdFx0d2l0aEZpbGVzOiB7IHR5cGU6ICdib29sZWFuJywgZGVmYXVsdDogZmFsc2UgfSxcblx0XHR3aXRoUmVub3RlczogeyB0eXBlOiAnYm9vbGVhbicsIGRlZmF1bHQ6IHRydWUgfSxcblx0XHR3aXRoUmVwbGllczogeyB0eXBlOiAnYm9vbGVhbicsIGRlZmF1bHQ6IGZhbHNlIH0sXG5cdFx0bGltaXQ6IHsgdHlwZTogJ2ludGVnZXInLCBtaW5pbXVtOiAxLCBtYXhpbXVtOiAxMDAsIGRlZmF1bHQ6IDEwIH0sXG5cdFx0c2luY2VJZDogeyB0eXBlOiAnc3RyaW5nJywgZm9ybWF0OiAnbWlzc2tleTppZCcgfSxcblx0XHR1bnRpbElkOiB7IHR5cGU6ICdzdHJpbmcnLCBmb3JtYXQ6ICdtaXNza2V5OmlkJyB9LFxuXHRcdGFsbG93UGFydGlhbDogeyB0eXBlOiAnYm9vbGVhbicsIGRlZmF1bHQ6IGZhbHNlIH0sIC8vIHRydWUgaXMgcmVjb21tZW5kZWQgYnV0IGZvciBjb21wYXRpYmlsaXR5IGZhbHNlIGJ5IGRlZmF1bHRcblx0XHRzaW5jZURhdGU6IHsgdHlwZTogJ2ludGVnZXInIH0sXG5cdFx0dW50aWxEYXRlOiB7IHR5cGU6ICdpbnRlZ2VyJyB9LFxuXHR9LFxuXHRyZXF1aXJlZDogW10sXG59IGFzIGNvbnN0O1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgZGVmYXVsdCBjbGFzcyBleHRlbmRzIEVuZHBvaW50PHR5cGVvZiBtZXRhLCB0eXBlb2YgcGFyYW1EZWY+IHsgLy8gZXNsaW50LWRpc2FibGUtbGluZSBpbXBvcnQvbm8tZGVmYXVsdC1leHBvcnRcblx0Y29uc3RydWN0b3IoXG5cdFx0QEluamVjdChESS5tZXRhKVxuXHRcdHByaXZhdGUgc2VydmVyU2V0dGluZ3M6IE1pTWV0YSxcblxuXHRcdEBJbmplY3QoREkubm90ZXNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgbm90ZXNSZXBvc2l0b3J5OiBOb3Rlc1JlcG9zaXRvcnksXG5cblx0XHRwcml2YXRlIG5vdGVFbnRpdHlTZXJ2aWNlOiBOb3RlRW50aXR5U2VydmljZSxcblx0XHRwcml2YXRlIHJvbGVTZXJ2aWNlOiBSb2xlU2VydmljZSxcblx0XHRwcml2YXRlIGFjdGl2ZVVzZXJzQ2hhcnQ6IEFjdGl2ZVVzZXJzQ2hhcnQsXG5cdFx0cHJpdmF0ZSBpZFNlcnZpY2U6IElkU2VydmljZSxcblx0XHRwcml2YXRlIGZhbm91dFRpbWVsaW5lRW5kcG9pbnRTZXJ2aWNlOiBGYW5vdXRUaW1lbGluZUVuZHBvaW50U2VydmljZSxcblx0XHRwcml2YXRlIHF1ZXJ5U2VydmljZTogUXVlcnlTZXJ2aWNlLFxuXHRcdHByaXZhdGUgY2hhbm5lbE11dGluZ1NlcnZpY2U6IENoYW5uZWxNdXRpbmdTZXJ2aWNlLFxuXHQpIHtcblx0XHRzdXBlcihtZXRhLCBwYXJhbURlZiwgYXN5bmMgKHBzLCBtZSkgPT4ge1xuXHRcdFx0Y29uc3QgdW50aWxJZCA9IHBzLnVudGlsSWQgPz8gKHBzLnVudGlsRGF0ZSA/IHRoaXMuaWRTZXJ2aWNlLmdlbihwcy51bnRpbERhdGUhKSA6IG51bGwpO1xuXHRcdFx0Y29uc3Qgc2luY2VJZCA9IHBzLnNpbmNlSWQgPz8gKHBzLnNpbmNlRGF0ZSA/IHRoaXMuaWRTZXJ2aWNlLmdlbihwcy5zaW5jZURhdGUhKSA6IG51bGwpO1xuXG5cdFx0XHRjb25zdCBwb2xpY2llcyA9IGF3YWl0IHRoaXMucm9sZVNlcnZpY2UuZ2V0VXNlclBvbGljaWVzKG1lID8gbWUuaWQgOiBudWxsKTtcblx0XHRcdGlmICghcG9saWNpZXMubHRsQXZhaWxhYmxlKSB7XG5cdFx0XHRcdHRocm93IG5ldyBBcGlFcnJvcihtZXRhLmVycm9ycy5sdGxEaXNhYmxlZCk7XG5cdFx0XHR9XG5cblx0XHRcdGlmIChwcy53aXRoUmVwbGllcyAmJiBwcy53aXRoRmlsZXMpIHRocm93IG5ldyBBcGlFcnJvcihtZXRhLmVycm9ycy5ib3RoV2l0aFJlcGxpZXNBbmRXaXRoRmlsZXMpO1xuXG5cdFx0XHRpZiAoIXRoaXMuc2VydmVyU2V0dGluZ3MuZW5hYmxlRmFub3V0VGltZWxpbmUpIHtcblx0XHRcdFx0Y29uc3QgdGltZWxpbmUgPSBhd2FpdCB0aGlzLmdldEZyb21EYih7XG5cdFx0XHRcdFx0dW50aWxJZCxcblx0XHRcdFx0XHRzaW5jZUlkLFxuXHRcdFx0XHRcdGxpbWl0OiBwcy5saW1pdCxcblx0XHRcdFx0XHR3aXRoRmlsZXM6IHBzLndpdGhGaWxlcyxcblx0XHRcdFx0XHR3aXRoUmVwbGllczogcHMud2l0aFJlcGxpZXMsXG5cdFx0XHRcdH0sIG1lKTtcblxuXHRcdFx0XHRwcm9jZXNzLm5leHRUaWNrKCgpID0+IHtcblx0XHRcdFx0XHRpZiAobWUpIHtcblx0XHRcdFx0XHRcdHRoaXMuYWN0aXZlVXNlcnNDaGFydC5yZWFkKG1lKTtcblx0XHRcdFx0XHR9XG5cdFx0XHRcdH0pO1xuXG5cdFx0XHRcdHJldHVybiBhd2FpdCB0aGlzLm5vdGVFbnRpdHlTZXJ2aWNlLnBhY2tNYW55KHRpbWVsaW5lLCBtZSk7XG5cdFx0XHR9XG5cblx0XHRcdGNvbnN0IHRpbWVsaW5lID0gYXdhaXQgdGhpcy5mYW5vdXRUaW1lbGluZUVuZHBvaW50U2VydmljZS50aW1lbGluZSh7XG5cdFx0XHRcdHVudGlsSWQsXG5cdFx0XHRcdHNpbmNlSWQsXG5cdFx0XHRcdGxpbWl0OiBwcy5saW1pdCxcblx0XHRcdFx0YWxsb3dQYXJ0aWFsOiBwcy5hbGxvd1BhcnRpYWwsXG5cdFx0XHRcdG1lLFxuXHRcdFx0XHR1c2VEYkZhbGxiYWNrOiB0aGlzLnNlcnZlclNldHRpbmdzLmVuYWJsZUZhbm91dFRpbWVsaW5lRGJGYWxsYmFjayxcblx0XHRcdFx0cmVkaXNUaW1lbGluZXM6XG5cdFx0XHRcdFx0cHMud2l0aEZpbGVzID8gWydsb2NhbFRpbWVsaW5lV2l0aEZpbGVzJ11cblx0XHRcdFx0XHQ6IHBzLndpdGhSZXBsaWVzID8gWydsb2NhbFRpbWVsaW5lJywgJ2xvY2FsVGltZWxpbmVXaXRoUmVwbGllcyddXG5cdFx0XHRcdFx0OiBtZSA/IFsnbG9jYWxUaW1lbGluZScsIGBsb2NhbFRpbWVsaW5lV2l0aFJlcGx5VG86JHttZS5pZH1gXVxuXHRcdFx0XHRcdDogWydsb2NhbFRpbWVsaW5lJ10sXG5cdFx0XHRcdGFsd2F5c0luY2x1ZGVNeU5vdGVzOiB0cnVlLFxuXHRcdFx0XHRleGNsdWRlUHVyZVJlbm90ZXM6ICFwcy53aXRoUmVub3Rlcyxcblx0XHRcdFx0ZGJGYWxsYmFjazogYXN5bmMgKHVudGlsSWQsIHNpbmNlSWQsIGxpbWl0KSA9PiBhd2FpdCB0aGlzLmdldEZyb21EYih7XG5cdFx0XHRcdFx0dW50aWxJZCxcblx0XHRcdFx0XHRzaW5jZUlkLFxuXHRcdFx0XHRcdGxpbWl0LFxuXHRcdFx0XHRcdHdpdGhGaWxlczogcHMud2l0aEZpbGVzLFxuXHRcdFx0XHRcdHdpdGhSZXBsaWVzOiBwcy53aXRoUmVwbGllcyxcblx0XHRcdFx0fSwgbWUpLFxuXHRcdFx0fSk7XG5cblx0XHRcdHByb2Nlc3MubmV4dFRpY2soKCkgPT4ge1xuXHRcdFx0XHRpZiAobWUpIHtcblx0XHRcdFx0XHR0aGlzLmFjdGl2ZVVzZXJzQ2hhcnQucmVhZChtZSk7XG5cdFx0XHRcdH1cblx0XHRcdH0pO1xuXG5cdFx0XHRyZXR1cm4gdGltZWxpbmU7XG5cdFx0fSk7XG5cdH1cblxuXHRwcml2YXRlIGFzeW5jIGdldEZyb21EYihwczoge1xuXHRcdHNpbmNlSWQ6IHN0cmluZyB8IG51bGwsXG5cdFx0dW50aWxJZDogc3RyaW5nIHwgbnVsbCxcblx0XHRsaW1pdDogbnVtYmVyLFxuXHRcdHdpdGhGaWxlczogYm9vbGVhbixcblx0XHR3aXRoUmVwbGllczogYm9vbGVhbixcblx0fSwgbWU6IE1pTG9jYWxVc2VyIHwgbnVsbCkge1xuXHRcdGNvbnN0IHF1ZXJ5ID0gdGhpcy5xdWVyeVNlcnZpY2UubWFrZVBhZ2luYXRpb25RdWVyeSh0aGlzLm5vdGVzUmVwb3NpdG9yeS5jcmVhdGVRdWVyeUJ1aWxkZXIoJ25vdGUnKSxcblx0XHRcdHBzLnNpbmNlSWQsIHBzLnVudGlsSWQpXG5cdFx0XHQuYW5kV2hlcmUoJyhub3RlLnZpc2liaWxpdHkgPSBcXCdwdWJsaWNcXCcpIEFORCAobm90ZS51c2VySG9zdCBJUyBOVUxMKSBBTkQgKG5vdGUuY2hhbm5lbElkIElTIE5VTEwpJylcblx0XHRcdC5pbm5lckpvaW5BbmRTZWxlY3QoJ25vdGUudXNlcicsICd1c2VyJylcblx0XHRcdC5sZWZ0Sm9pbkFuZFNlbGVjdCgnbm90ZS5yZXBseScsICdyZXBseScpXG5cdFx0XHQubGVmdEpvaW5BbmRTZWxlY3QoJ25vdGUucmVub3RlJywgJ3Jlbm90ZScpXG5cdFx0XHQubGVmdEpvaW5BbmRTZWxlY3QoJ3JlcGx5LnVzZXInLCAncmVwbHlVc2VyJylcblx0XHRcdC5sZWZ0Sm9pbkFuZFNlbGVjdCgncmVub3RlLnVzZXInLCAncmVub3RlVXNlcicpO1xuXG5cdFx0dGhpcy5xdWVyeVNlcnZpY2UuZ2VuZXJhdGVWaXNpYmlsaXR5UXVlcnkocXVlcnksIG1lKTtcblx0XHR0aGlzLnF1ZXJ5U2VydmljZS5nZW5lcmF0ZUJhc2VOb3RlRmlsdGVyaW5nUXVlcnkocXVlcnksIG1lKTtcblx0XHRpZiAobWUpIHtcblx0XHRcdHRoaXMucXVlcnlTZXJ2aWNlLmdlbmVyYXRlTXV0ZWRVc2VyUmVub3Rlc1F1ZXJ5Rm9yTm90ZXMocXVlcnksIG1lKTtcblxuXHRcdFx0Y29uc3QgbXV0ZWRDaGFubmVsSWRzID0gYXdhaXQgdGhpcy5jaGFubmVsTXV0aW5nU2VydmljZVxuXHRcdFx0XHQubGlzdCh7IHJlcXVlc3RVc2VySWQ6IG1lLmlkIH0sIHsgaWRPbmx5OiB0cnVlIH0pXG5cdFx0XHRcdC50aGVuKHggPT4geC5tYXAoeCA9PiB4LmlkKSk7XG5cdFx0XHRpZiAobXV0ZWRDaGFubmVsSWRzLmxlbmd0aCA+IDApIHtcblx0XHRcdFx0cXVlcnkuYW5kV2hlcmUobmV3IEJyYWNrZXRzKHFiID0+IHtcblx0XHRcdFx0XHRxYi5vcldoZXJlKCdub3RlLnJlbm90ZUNoYW5uZWxJZCBJUyBOVUxMJylcblx0XHRcdFx0XHRcdC5vcldoZXJlKCdub3RlLnJlbm90ZUNoYW5uZWxJZCBOT1QgSU4gKDouLi5tdXRlZENoYW5uZWxJZHMpJywgeyBtdXRlZENoYW5uZWxJZHMgfSk7XG5cdFx0XHRcdH0pKTtcblx0XHRcdH1cblx0XHR9XG5cblx0XHRpZiAocHMud2l0aEZpbGVzKSB7XG5cdFx0XHRxdWVyeS5hbmRXaGVyZSgnbm90ZS5maWxlSWRzICE9IFxcJ3t9XFwnJyk7XG5cdFx0fVxuXG5cdFx0aWYgKCFwcy53aXRoUmVwbGllcykge1xuXHRcdFx0cXVlcnkuYW5kV2hlcmUobmV3IEJyYWNrZXRzKHFiID0+IHtcblx0XHRcdFx0cWJcblx0XHRcdFx0XHQud2hlcmUoJ25vdGUucmVwbHlJZCBJUyBOVUxMJykgLy8g6L+U5L+h44Gn44Gv44Gq44GEXG5cdFx0XHRcdFx0Lm9yV2hlcmUobmV3IEJyYWNrZXRzKHFiID0+IHtcblx0XHRcdFx0XHRcdHFiIC8vIOi/lOS/oeOBoOOBkeOBqeaKleeov+iAheiHqui6q+OBuOOBrui/lOS/oVxuXHRcdFx0XHRcdFx0XHQud2hlcmUoJ25vdGUucmVwbHlJZCBJUyBOT1QgTlVMTCcpXG5cdFx0XHRcdFx0XHRcdC5hbmRXaGVyZSgnbm90ZS5yZXBseVVzZXJJZCA9IG5vdGUudXNlcklkJyk7XG5cdFx0XHRcdFx0fSkpO1xuXHRcdFx0fSkpO1xuXHRcdH1cblxuXHRcdHJldHVybiBhd2FpdCBxdWVyeS5saW1pdChwcy5saW1pdCkuZ2V0TWFueSgpO1xuXHR9XG59XG4iXSwibmFtZXMiOlsiQnJhY2tldHMiLCJJbmplY3QiLCJJbmplY3RhYmxlIiwiRW5kcG9pbnQiLCJOb3RlRW50aXR5U2VydmljZSIsIkFjdGl2ZVVzZXJzQ2hhcnQiLCJESSIsIlJvbGVTZXJ2aWNlIiwiSWRTZXJ2aWNlIiwiUXVlcnlTZXJ2aWNlIiwiRmFub3V0VGltZWxpbmVFbmRwb2ludFNlcnZpY2UiLCJDaGFubmVsTXV0aW5nU2VydmljZSIsIkFwaUVycm9yIiwibWV0YSIsInRhZ3MiLCJyZXMiLCJ0eXBlIiwib3B0aW9uYWwiLCJudWxsYWJsZSIsIml0ZW1zIiwicmVmIiwiZXJyb3JzIiwibHRsRGlzYWJsZWQiLCJtZXNzYWdlIiwiY29kZSIsImlkIiwiYm90aFdpdGhSZXBsaWVzQW5kV2l0aEZpbGVzIiwicGFyYW1EZWYiLCJwcm9wZXJ0aWVzIiwid2l0aEZpbGVzIiwiZGVmYXVsdCIsIndpdGhSZW5vdGVzIiwid2l0aFJlcGxpZXMiLCJsaW1pdCIsIm1pbmltdW0iLCJtYXhpbXVtIiwic2luY2VJZCIsImZvcm1hdCIsInVudGlsSWQiLCJhbGxvd1BhcnRpYWwiLCJzaW5jZURhdGUiLCJ1bnRpbERhdGUiLCJyZXF1aXJlZCIsInNlcnZlclNldHRpbmdzIiwibm90ZXNSZXBvc2l0b3J5Iiwibm90ZUVudGl0eVNlcnZpY2UiLCJyb2xlU2VydmljZSIsImFjdGl2ZVVzZXJzQ2hhcnQiLCJpZFNlcnZpY2UiLCJmYW5vdXRUaW1lbGluZUVuZHBvaW50U2VydmljZSIsInF1ZXJ5U2VydmljZSIsImNoYW5uZWxNdXRpbmdTZXJ2aWNlIiwicHMiLCJtZSIsImdlbiIsInBvbGljaWVzIiwiZ2V0VXNlclBvbGljaWVzIiwibHRsQXZhaWxhYmxlIiwiZW5hYmxlRmFub3V0VGltZWxpbmUiLCJ0aW1lbGluZSIsImdldEZyb21EYiIsInByb2Nlc3MiLCJuZXh0VGljayIsInJlYWQiLCJwYWNrTWFueSIsInVzZURiRmFsbGJhY2siLCJlbmFibGVGYW5vdXRUaW1lbGluZURiRmFsbGJhY2siLCJyZWRpc1RpbWVsaW5lcyIsImFsd2F5c0luY2x1ZGVNeU5vdGVzIiwiZXhjbHVkZVB1cmVSZW5vdGVzIiwiZGJGYWxsYmFjayIsInF1ZXJ5IiwibWFrZVBhZ2luYXRpb25RdWVyeSIsImNyZWF0ZVF1ZXJ5QnVpbGRlciIsImFuZFdoZXJlIiwiaW5uZXJKb2luQW5kU2VsZWN0IiwibGVmdEpvaW5BbmRTZWxlY3QiLCJnZW5lcmF0ZVZpc2liaWxpdHlRdWVyeSIsImdlbmVyYXRlQmFzZU5vdGVGaWx0ZXJpbmdRdWVyeSIsImdlbmVyYXRlTXV0ZWRVc2VyUmVub3Rlc1F1ZXJ5Rm9yTm90ZXMiLCJtdXRlZENoYW5uZWxJZHMiLCJsaXN0IiwicmVxdWVzdFVzZXJJZCIsImlkT25seSIsInRoZW4iLCJ4Iiwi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