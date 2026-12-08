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
import ActiveUsersChart from "../../../../core/chart/charts/active-users.js";
import { NoteEntityService } from "../../../../core/entities/NoteEntityService.js";
import { DI } from "../../../../di-symbols.js";
import { RoleService } from "../../../../core/RoleService.js";
import { IdService } from "../../../../core/IdService.js";
import { CacheService } from "../../../../core/CacheService.js";
import { QueryService } from "../../../../core/QueryService.js";
import { UserFollowingService } from "../../../../core/UserFollowingService.js";
import { FanoutTimelineEndpointService } from "../../../../core/FanoutTimelineEndpointService.js";
import { ChannelMutingService } from "../../../../core/ChannelMutingService.js";
import { ChannelFollowingService } from "../../../../core/ChannelFollowingService.js";
import { ApiError } from "../../error.js";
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
    },
    errors: {
        stlDisabled: {
            message: 'Hybrid timeline has been disabled.',
            code: 'STL_DISABLED',
            id: '620763f4-f621-4533-ab33-0577a1a3c342'
        },
        bothWithRepliesAndWithFiles: {
            message: 'Specifying both withReplies and withFiles is not supported',
            code: 'BOTH_WITH_REPLIES_AND_WITH_FILES',
            id: 'dfaa3eb7-8002-4cb7-bcc4-1095df46656f'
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
    cacheService;
    queryService;
    userFollowingService;
    channelMutingService;
    channelFollowingService;
    fanoutTimelineEndpointService;
    constructor(serverSettings, notesRepository, noteEntityService, roleService, activeUsersChart, idService, cacheService, queryService, userFollowingService, channelMutingService, channelFollowingService, fanoutTimelineEndpointService){
        super(meta, paramDef, async (ps, me)=>{
            const untilId = ps.untilId ?? (ps.untilDate ? this.idService.gen(ps.untilDate) : null);
            const sinceId = ps.sinceId ?? (ps.sinceDate ? this.idService.gen(ps.sinceDate) : null);
            const policies = await this.roleService.getUserPolicies(me.id);
            if (!policies.ltlAvailable) {
                throw new ApiError(meta.errors.stlDisabled);
            }
            if (ps.withReplies && ps.withFiles) throw new ApiError(meta.errors.bothWithRepliesAndWithFiles);
            if (!this.serverSettings.enableFanoutTimeline) {
                const timeline = await this.getFromDb({
                    untilId,
                    sinceId,
                    limit: ps.limit,
                    includeMyRenotes: ps.includeMyRenotes,
                    includeRenotedMyNotes: ps.includeRenotedMyNotes,
                    includeLocalRenotes: ps.includeLocalRenotes,
                    withFiles: ps.withFiles,
                    withReplies: ps.withReplies
                }, me);
                process.nextTick(()=>{
                    this.activeUsersChart.read(me);
                });
                return await this.noteEntityService.packMany(timeline, me);
            }
            let timelineConfig;
            if (ps.withFiles) {
                timelineConfig = [
                    `homeTimelineWithFiles:${me.id}`,
                    'localTimelineWithFiles'
                ];
            } else if (ps.withReplies) {
                timelineConfig = [
                    `homeTimeline:${me.id}`,
                    'localTimeline',
                    'localTimelineWithReplies'
                ];
            } else {
                timelineConfig = [
                    `homeTimeline:${me.id}`,
                    'localTimeline',
                    `localTimelineWithReplyTo:${me.id}`
                ];
            }
            const [followings] = await Promise.all([
                this.cacheService.userFollowingsCache.fetch(me.id)
            ]);
            const redisTimeline = await this.fanoutTimelineEndpointService.timeline({
                untilId,
                sinceId,
                limit: ps.limit,
                allowPartial: ps.allowPartial,
                me,
                redisTimelines: timelineConfig,
                useDbFallback: this.serverSettings.enableFanoutTimelineDbFallback,
                alwaysIncludeMyNotes: true,
                excludePureRenotes: !ps.withRenotes,
                noteFilter: (note)=>{
                    if (note.reply && note.reply.visibility === 'followers') {
                        if (!Object.hasOwn(followings, note.reply.userId) && note.reply.userId !== me.id) return false;
                    }
                    return true;
                },
                dbFallback: async (untilId, sinceId, limit)=>await this.getFromDb({
                        untilId,
                        sinceId,
                        limit,
                        includeMyRenotes: ps.includeMyRenotes,
                        includeRenotedMyNotes: ps.includeRenotedMyNotes,
                        includeLocalRenotes: ps.includeLocalRenotes,
                        withFiles: ps.withFiles,
                        withReplies: ps.withReplies
                    }, me)
            });
            process.nextTick(()=>{
                this.activeUsersChart.read(me);
            });
            return redisTimeline;
        }), this.serverSettings = serverSettings, this.notesRepository = notesRepository, this.noteEntityService = noteEntityService, this.roleService = roleService, this.activeUsersChart = activeUsersChart, this.idService = idService, this.cacheService = cacheService, this.queryService = queryService, this.userFollowingService = userFollowingService, this.channelMutingService = channelMutingService, this.channelFollowingService = channelFollowingService, this.fanoutTimelineEndpointService = fanoutTimelineEndpointService;
    }
    async getFromDb(ps, me) {
        const followees = await this.userFollowingService.getFollowees(me.id);
        const mutingChannelIds = await this.channelMutingService.list({
            requestUserId: me.id
        }, {
            idOnly: true
        }).then((x)=>x.map((x)=>x.id));
        const followingChannelIds = await this.channelFollowingService.list({
            requestUserId: me.id
        }, {
            idOnly: true
        }).then((x)=>x.map((x)=>x.id).filter((x)=>!mutingChannelIds.includes(x)));
        const query = this.queryService.makePaginationQuery(this.notesRepository.createQueryBuilder('note'), ps.sinceId, ps.untilId).andWhere(new Brackets((qb)=>{
            if (followees.length > 0) {
                const meOrFolloweeIds = [
                    me.id,
                    ...followees.map((f)=>f.followeeId)
                ];
                qb.where('note.userId IN (:...meOrFolloweeIds)', {
                    meOrFolloweeIds: meOrFolloweeIds
                });
                qb.orWhere('(note.visibility = \'public\') AND (note.userHost IS NULL)');
            } else {
                qb.where('note.userId = :meId', {
                    meId: me.id
                });
                qb.orWhere('(note.visibility = \'public\') AND (note.userHost IS NULL)');
            }
        })).innerJoinAndSelect('note.user', 'user').leftJoinAndSelect('note.reply', 'reply').leftJoinAndSelect('note.renote', 'renote').leftJoinAndSelect('reply.user', 'replyUser').leftJoinAndSelect('renote.user', 'renoteUser');
        if (followingChannelIds.length > 0) {
            query.andWhere(new Brackets((qb)=>{
                qb.where('note.channelId IN (:...followingChannelIds)', {
                    followingChannelIds
                });
                qb.orWhere('note.channelId IS NULL');
            }));
        } else {
            query.andWhere('note.channelId IS NULL');
        }
        if (mutingChannelIds.length > 0) {
            query.andWhere(new Brackets((qb)=>{
                qb.orWhere('note.renoteChannelId IS NULL');
                qb.orWhere('note.renoteChannelId NOT IN (:...mutingChannelIds)', {
                    mutingChannelIds
                });
            }));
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
        this.queryService.generateVisibilityQuery(query, me);
        this.queryService.generateBaseNoteFilteringQuery(query, me);
        this.queryService.generateMutedUserRenotesQueryForNotes(query, me);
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
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiMeta === "undefined" ? Object : MiMeta,
        typeof NotesRepository === "undefined" ? Object : NotesRepository,
        typeof NoteEntityService === "undefined" ? Object : NoteEntityService,
        typeof RoleService === "undefined" ? Object : RoleService,
        typeof ActiveUsersChart === "undefined" ? Object : ActiveUsersChart,
        typeof IdService === "undefined" ? Object : IdService,
        typeof CacheService === "undefined" ? Object : CacheService,
        typeof QueryService === "undefined" ? Object : QueryService,
        typeof UserFollowingService === "undefined" ? Object : UserFollowingService,
        typeof ChannelMutingService === "undefined" ? Object : ChannelMutingService,
        typeof ChannelFollowingService === "undefined" ? Object : ChannelFollowingService,
        typeof FanoutTimelineEndpointService === "undefined" ? Object : FanoutTimelineEndpointService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9ub3Rlcy9oeWJyaWQtdGltZWxpbmUudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEJyYWNrZXRzIH0gZnJvbSAndHlwZW9ybSc7XG5pbXBvcnQgeyBJbmplY3QsIEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgdHlwZSB7IE5vdGVzUmVwb3NpdG9yeSwgQ2hhbm5lbEZvbGxvd2luZ3NSZXBvc2l0b3J5LCBNaU1ldGEgfSBmcm9tICdAL21vZGVscy9fLmpzJztcbmltcG9ydCB7IEVuZHBvaW50IH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL2VuZHBvaW50LWJhc2UuanMnO1xuaW1wb3J0IEFjdGl2ZVVzZXJzQ2hhcnQgZnJvbSAnQC9jb3JlL2NoYXJ0L2NoYXJ0cy9hY3RpdmUtdXNlcnMuanMnO1xuaW1wb3J0IHsgTm90ZUVudGl0eVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvZW50aXRpZXMvTm90ZUVudGl0eVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuaW1wb3J0IHsgUm9sZVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvUm9sZVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgSWRTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL0lkU2VydmljZS5qcyc7XG5pbXBvcnQgeyBDYWNoZVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvQ2FjaGVTZXJ2aWNlLmpzJztcbmltcG9ydCB7IEZhbm91dFRpbWVsaW5lTmFtZSB9IGZyb20gJ0AvY29yZS9GYW5vdXRUaW1lbGluZVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgUXVlcnlTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL1F1ZXJ5U2VydmljZS5qcyc7XG5pbXBvcnQgeyBVc2VyRm9sbG93aW5nU2VydmljZSB9IGZyb20gJ0AvY29yZS9Vc2VyRm9sbG93aW5nU2VydmljZS5qcyc7XG5pbXBvcnQgeyBNaUxvY2FsVXNlciB9IGZyb20gJ0AvbW9kZWxzL1VzZXIuanMnO1xuaW1wb3J0IHsgRmFub3V0VGltZWxpbmVFbmRwb2ludFNlcnZpY2UgfSBmcm9tICdAL2NvcmUvRmFub3V0VGltZWxpbmVFbmRwb2ludFNlcnZpY2UuanMnO1xuaW1wb3J0IHsgQ2hhbm5lbE11dGluZ1NlcnZpY2UgfSBmcm9tICdAL2NvcmUvQ2hhbm5lbE11dGluZ1NlcnZpY2UuanMnO1xuaW1wb3J0IHsgQ2hhbm5lbEZvbGxvd2luZ1NlcnZpY2UgfSBmcm9tICdAL2NvcmUvQ2hhbm5lbEZvbGxvd2luZ1NlcnZpY2UuanMnO1xuaW1wb3J0IHsgQXBpRXJyb3IgfSBmcm9tICcuLi8uLi9lcnJvci5qcyc7XG5cbmV4cG9ydCBjb25zdCBtZXRhID0ge1xuXHR0YWdzOiBbJ25vdGVzJ10sXG5cblx0cmVxdWlyZUNyZWRlbnRpYWw6IHRydWUsXG5cdGtpbmQ6ICdyZWFkOmFjY291bnQnLFxuXG5cdHJlczoge1xuXHRcdHR5cGU6ICdhcnJheScsXG5cdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0aXRlbXM6IHtcblx0XHRcdHR5cGU6ICdvYmplY3QnLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRyZWY6ICdOb3RlJyxcblx0XHR9LFxuXHR9LFxuXG5cdGVycm9yczoge1xuXHRcdHN0bERpc2FibGVkOiB7XG5cdFx0XHRtZXNzYWdlOiAnSHlicmlkIHRpbWVsaW5lIGhhcyBiZWVuIGRpc2FibGVkLicsXG5cdFx0XHRjb2RlOiAnU1RMX0RJU0FCTEVEJyxcblx0XHRcdGlkOiAnNjIwNzYzZjQtZjYyMS00NTMzLWFiMzMtMDU3N2ExYTNjMzQyJyxcblx0XHR9LFxuXG5cdFx0Ym90aFdpdGhSZXBsaWVzQW5kV2l0aEZpbGVzOiB7XG5cdFx0XHRtZXNzYWdlOiAnU3BlY2lmeWluZyBib3RoIHdpdGhSZXBsaWVzIGFuZCB3aXRoRmlsZXMgaXMgbm90IHN1cHBvcnRlZCcsXG5cdFx0XHRjb2RlOiAnQk9USF9XSVRIX1JFUExJRVNfQU5EX1dJVEhfRklMRVMnLFxuXHRcdFx0aWQ6ICdkZmFhM2ViNy04MDAyLTRjYjctYmNjNC0xMDk1ZGY0NjY1NmYnLFxuXHRcdH0sXG5cdH0sXG59IGFzIGNvbnN0O1xuXG5leHBvcnQgY29uc3QgcGFyYW1EZWYgPSB7XG5cdHR5cGU6ICdvYmplY3QnLFxuXHRwcm9wZXJ0aWVzOiB7XG5cdFx0bGltaXQ6IHsgdHlwZTogJ2ludGVnZXInLCBtaW5pbXVtOiAxLCBtYXhpbXVtOiAxMDAsIGRlZmF1bHQ6IDEwIH0sXG5cdFx0c2luY2VJZDogeyB0eXBlOiAnc3RyaW5nJywgZm9ybWF0OiAnbWlzc2tleTppZCcgfSxcblx0XHR1bnRpbElkOiB7IHR5cGU6ICdzdHJpbmcnLCBmb3JtYXQ6ICdtaXNza2V5OmlkJyB9LFxuXHRcdHNpbmNlRGF0ZTogeyB0eXBlOiAnaW50ZWdlcicgfSxcblx0XHR1bnRpbERhdGU6IHsgdHlwZTogJ2ludGVnZXInIH0sXG5cdFx0YWxsb3dQYXJ0aWFsOiB7IHR5cGU6ICdib29sZWFuJywgZGVmYXVsdDogZmFsc2UgfSwgLy8gdHJ1ZSBpcyByZWNvbW1lbmRlZCBidXQgZm9yIGNvbXBhdGliaWxpdHkgZmFsc2UgYnkgZGVmYXVsdFxuXHRcdGluY2x1ZGVNeVJlbm90ZXM6IHsgdHlwZTogJ2Jvb2xlYW4nLCBkZWZhdWx0OiB0cnVlIH0sXG5cdFx0aW5jbHVkZVJlbm90ZWRNeU5vdGVzOiB7IHR5cGU6ICdib29sZWFuJywgZGVmYXVsdDogdHJ1ZSB9LFxuXHRcdGluY2x1ZGVMb2NhbFJlbm90ZXM6IHsgdHlwZTogJ2Jvb2xlYW4nLCBkZWZhdWx0OiB0cnVlIH0sXG5cdFx0d2l0aEZpbGVzOiB7IHR5cGU6ICdib29sZWFuJywgZGVmYXVsdDogZmFsc2UgfSxcblx0XHR3aXRoUmVub3RlczogeyB0eXBlOiAnYm9vbGVhbicsIGRlZmF1bHQ6IHRydWUgfSxcblx0XHR3aXRoUmVwbGllczogeyB0eXBlOiAnYm9vbGVhbicsIGRlZmF1bHQ6IGZhbHNlIH0sXG5cdH0sXG5cdHJlcXVpcmVkOiBbXSxcbn0gYXMgY29uc3Q7XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBkZWZhdWx0IGNsYXNzIGV4dGVuZHMgRW5kcG9pbnQ8dHlwZW9mIG1ldGEsIHR5cGVvZiBwYXJhbURlZj4geyAvLyBlc2xpbnQtZGlzYWJsZS1saW5lIGltcG9ydC9uby1kZWZhdWx0LWV4cG9ydFxuXHRjb25zdHJ1Y3Rvcihcblx0XHRASW5qZWN0KERJLm1ldGEpXG5cdFx0cHJpdmF0ZSBzZXJ2ZXJTZXR0aW5nczogTWlNZXRhLFxuXG5cdFx0QEluamVjdChESS5ub3Rlc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSBub3Rlc1JlcG9zaXRvcnk6IE5vdGVzUmVwb3NpdG9yeSxcblxuXHRcdHByaXZhdGUgbm90ZUVudGl0eVNlcnZpY2U6IE5vdGVFbnRpdHlTZXJ2aWNlLFxuXHRcdHByaXZhdGUgcm9sZVNlcnZpY2U6IFJvbGVTZXJ2aWNlLFxuXHRcdHByaXZhdGUgYWN0aXZlVXNlcnNDaGFydDogQWN0aXZlVXNlcnNDaGFydCxcblx0XHRwcml2YXRlIGlkU2VydmljZTogSWRTZXJ2aWNlLFxuXHRcdHByaXZhdGUgY2FjaGVTZXJ2aWNlOiBDYWNoZVNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBxdWVyeVNlcnZpY2U6IFF1ZXJ5U2VydmljZSxcblx0XHRwcml2YXRlIHVzZXJGb2xsb3dpbmdTZXJ2aWNlOiBVc2VyRm9sbG93aW5nU2VydmljZSxcblx0XHRwcml2YXRlIGNoYW5uZWxNdXRpbmdTZXJ2aWNlOiBDaGFubmVsTXV0aW5nU2VydmljZSxcblx0XHRwcml2YXRlIGNoYW5uZWxGb2xsb3dpbmdTZXJ2aWNlOiBDaGFubmVsRm9sbG93aW5nU2VydmljZSxcblx0XHRwcml2YXRlIGZhbm91dFRpbWVsaW5lRW5kcG9pbnRTZXJ2aWNlOiBGYW5vdXRUaW1lbGluZUVuZHBvaW50U2VydmljZSxcblx0KSB7XG5cdFx0c3VwZXIobWV0YSwgcGFyYW1EZWYsIGFzeW5jIChwcywgbWUpID0+IHtcblx0XHRcdGNvbnN0IHVudGlsSWQgPSBwcy51bnRpbElkID8/IChwcy51bnRpbERhdGUgPyB0aGlzLmlkU2VydmljZS5nZW4ocHMudW50aWxEYXRlISkgOiBudWxsKTtcblx0XHRcdGNvbnN0IHNpbmNlSWQgPSBwcy5zaW5jZUlkID8/IChwcy5zaW5jZURhdGUgPyB0aGlzLmlkU2VydmljZS5nZW4ocHMuc2luY2VEYXRlISkgOiBudWxsKTtcblxuXHRcdFx0Y29uc3QgcG9saWNpZXMgPSBhd2FpdCB0aGlzLnJvbGVTZXJ2aWNlLmdldFVzZXJQb2xpY2llcyhtZS5pZCk7XG5cdFx0XHRpZiAoIXBvbGljaWVzLmx0bEF2YWlsYWJsZSkge1xuXHRcdFx0XHR0aHJvdyBuZXcgQXBpRXJyb3IobWV0YS5lcnJvcnMuc3RsRGlzYWJsZWQpO1xuXHRcdFx0fVxuXG5cdFx0XHRpZiAocHMud2l0aFJlcGxpZXMgJiYgcHMud2l0aEZpbGVzKSB0aHJvdyBuZXcgQXBpRXJyb3IobWV0YS5lcnJvcnMuYm90aFdpdGhSZXBsaWVzQW5kV2l0aEZpbGVzKTtcblxuXHRcdFx0aWYgKCF0aGlzLnNlcnZlclNldHRpbmdzLmVuYWJsZUZhbm91dFRpbWVsaW5lKSB7XG5cdFx0XHRcdGNvbnN0IHRpbWVsaW5lID0gYXdhaXQgdGhpcy5nZXRGcm9tRGIoe1xuXHRcdFx0XHRcdHVudGlsSWQsXG5cdFx0XHRcdFx0c2luY2VJZCxcblx0XHRcdFx0XHRsaW1pdDogcHMubGltaXQsXG5cdFx0XHRcdFx0aW5jbHVkZU15UmVub3RlczogcHMuaW5jbHVkZU15UmVub3Rlcyxcblx0XHRcdFx0XHRpbmNsdWRlUmVub3RlZE15Tm90ZXM6IHBzLmluY2x1ZGVSZW5vdGVkTXlOb3Rlcyxcblx0XHRcdFx0XHRpbmNsdWRlTG9jYWxSZW5vdGVzOiBwcy5pbmNsdWRlTG9jYWxSZW5vdGVzLFxuXHRcdFx0XHRcdHdpdGhGaWxlczogcHMud2l0aEZpbGVzLFxuXHRcdFx0XHRcdHdpdGhSZXBsaWVzOiBwcy53aXRoUmVwbGllcyxcblx0XHRcdFx0fSwgbWUpO1xuXG5cdFx0XHRcdHByb2Nlc3MubmV4dFRpY2soKCkgPT4ge1xuXHRcdFx0XHRcdHRoaXMuYWN0aXZlVXNlcnNDaGFydC5yZWFkKG1lKTtcblx0XHRcdFx0fSk7XG5cblx0XHRcdFx0cmV0dXJuIGF3YWl0IHRoaXMubm90ZUVudGl0eVNlcnZpY2UucGFja01hbnkodGltZWxpbmUsIG1lKTtcblx0XHRcdH1cblxuXHRcdFx0bGV0IHRpbWVsaW5lQ29uZmlnOiBGYW5vdXRUaW1lbGluZU5hbWVbXTtcblxuXHRcdFx0aWYgKHBzLndpdGhGaWxlcykge1xuXHRcdFx0XHR0aW1lbGluZUNvbmZpZyA9IFtcblx0XHRcdFx0XHRgaG9tZVRpbWVsaW5lV2l0aEZpbGVzOiR7bWUuaWR9YCxcblx0XHRcdFx0XHQnbG9jYWxUaW1lbGluZVdpdGhGaWxlcycsXG5cdFx0XHRcdF07XG5cdFx0XHR9IGVsc2UgaWYgKHBzLndpdGhSZXBsaWVzKSB7XG5cdFx0XHRcdHRpbWVsaW5lQ29uZmlnID0gW1xuXHRcdFx0XHRcdGBob21lVGltZWxpbmU6JHttZS5pZH1gLFxuXHRcdFx0XHRcdCdsb2NhbFRpbWVsaW5lJyxcblx0XHRcdFx0XHQnbG9jYWxUaW1lbGluZVdpdGhSZXBsaWVzJyxcblx0XHRcdFx0XTtcblx0XHRcdH0gZWxzZSB7XG5cdFx0XHRcdHRpbWVsaW5lQ29uZmlnID0gW1xuXHRcdFx0XHRcdGBob21lVGltZWxpbmU6JHttZS5pZH1gLFxuXHRcdFx0XHRcdCdsb2NhbFRpbWVsaW5lJyxcblx0XHRcdFx0XHRgbG9jYWxUaW1lbGluZVdpdGhSZXBseVRvOiR7bWUuaWR9YCxcblx0XHRcdFx0XTtcblx0XHRcdH1cblxuXHRcdFx0Y29uc3QgW1xuXHRcdFx0XHRmb2xsb3dpbmdzLFxuXHRcdFx0XSA9IGF3YWl0IFByb21pc2UuYWxsKFtcblx0XHRcdFx0dGhpcy5jYWNoZVNlcnZpY2UudXNlckZvbGxvd2luZ3NDYWNoZS5mZXRjaChtZS5pZCksXG5cdFx0XHRdKTtcblxuXHRcdFx0Y29uc3QgcmVkaXNUaW1lbGluZSA9IGF3YWl0IHRoaXMuZmFub3V0VGltZWxpbmVFbmRwb2ludFNlcnZpY2UudGltZWxpbmUoe1xuXHRcdFx0XHR1bnRpbElkLFxuXHRcdFx0XHRzaW5jZUlkLFxuXHRcdFx0XHRsaW1pdDogcHMubGltaXQsXG5cdFx0XHRcdGFsbG93UGFydGlhbDogcHMuYWxsb3dQYXJ0aWFsLFxuXHRcdFx0XHRtZSxcblx0XHRcdFx0cmVkaXNUaW1lbGluZXM6IHRpbWVsaW5lQ29uZmlnLFxuXHRcdFx0XHR1c2VEYkZhbGxiYWNrOiB0aGlzLnNlcnZlclNldHRpbmdzLmVuYWJsZUZhbm91dFRpbWVsaW5lRGJGYWxsYmFjayxcblx0XHRcdFx0YWx3YXlzSW5jbHVkZU15Tm90ZXM6IHRydWUsXG5cdFx0XHRcdGV4Y2x1ZGVQdXJlUmVub3RlczogIXBzLndpdGhSZW5vdGVzLFxuXHRcdFx0XHRub3RlRmlsdGVyOiBub3RlID0+IHtcblx0XHRcdFx0XHRpZiAobm90ZS5yZXBseSAmJiBub3RlLnJlcGx5LnZpc2liaWxpdHkgPT09ICdmb2xsb3dlcnMnKSB7XG5cdFx0XHRcdFx0XHRpZiAoIU9iamVjdC5oYXNPd24oZm9sbG93aW5ncywgbm90ZS5yZXBseS51c2VySWQpICYmIG5vdGUucmVwbHkudXNlcklkICE9PSBtZS5pZCkgcmV0dXJuIGZhbHNlO1xuXHRcdFx0XHRcdH1cblxuXHRcdFx0XHRcdHJldHVybiB0cnVlO1xuXHRcdFx0XHR9LFxuXHRcdFx0XHRkYkZhbGxiYWNrOiBhc3luYyAodW50aWxJZCwgc2luY2VJZCwgbGltaXQpID0+IGF3YWl0IHRoaXMuZ2V0RnJvbURiKHtcblx0XHRcdFx0XHR1bnRpbElkLFxuXHRcdFx0XHRcdHNpbmNlSWQsXG5cdFx0XHRcdFx0bGltaXQsXG5cdFx0XHRcdFx0aW5jbHVkZU15UmVub3RlczogcHMuaW5jbHVkZU15UmVub3Rlcyxcblx0XHRcdFx0XHRpbmNsdWRlUmVub3RlZE15Tm90ZXM6IHBzLmluY2x1ZGVSZW5vdGVkTXlOb3Rlcyxcblx0XHRcdFx0XHRpbmNsdWRlTG9jYWxSZW5vdGVzOiBwcy5pbmNsdWRlTG9jYWxSZW5vdGVzLFxuXHRcdFx0XHRcdHdpdGhGaWxlczogcHMud2l0aEZpbGVzLFxuXHRcdFx0XHRcdHdpdGhSZXBsaWVzOiBwcy53aXRoUmVwbGllcyxcblx0XHRcdFx0fSwgbWUpLFxuXHRcdFx0fSk7XG5cblx0XHRcdHByb2Nlc3MubmV4dFRpY2soKCkgPT4ge1xuXHRcdFx0XHR0aGlzLmFjdGl2ZVVzZXJzQ2hhcnQucmVhZChtZSk7XG5cdFx0XHR9KTtcblxuXHRcdFx0cmV0dXJuIHJlZGlzVGltZWxpbmU7XG5cdFx0fSk7XG5cdH1cblxuXHRwcml2YXRlIGFzeW5jIGdldEZyb21EYihwczoge1xuXHRcdHVudGlsSWQ6IHN0cmluZyB8IG51bGwsXG5cdFx0c2luY2VJZDogc3RyaW5nIHwgbnVsbCxcblx0XHRsaW1pdDogbnVtYmVyLFxuXHRcdGluY2x1ZGVNeVJlbm90ZXM6IGJvb2xlYW4sXG5cdFx0aW5jbHVkZVJlbm90ZWRNeU5vdGVzOiBib29sZWFuLFxuXHRcdGluY2x1ZGVMb2NhbFJlbm90ZXM6IGJvb2xlYW4sXG5cdFx0d2l0aEZpbGVzOiBib29sZWFuLFxuXHRcdHdpdGhSZXBsaWVzOiBib29sZWFuLFxuXHR9LCBtZTogTWlMb2NhbFVzZXIpIHtcblx0XHRjb25zdCBmb2xsb3dlZXMgPSBhd2FpdCB0aGlzLnVzZXJGb2xsb3dpbmdTZXJ2aWNlLmdldEZvbGxvd2VlcyhtZS5pZCk7XG5cblx0XHRjb25zdCBtdXRpbmdDaGFubmVsSWRzID0gYXdhaXQgdGhpcy5jaGFubmVsTXV0aW5nU2VydmljZVxuXHRcdFx0Lmxpc3QoeyByZXF1ZXN0VXNlcklkOiBtZS5pZCB9LCB7IGlkT25seTogdHJ1ZSB9KVxuXHRcdFx0LnRoZW4oeCA9PiB4Lm1hcCh4ID0+IHguaWQpKTtcblx0XHRjb25zdCBmb2xsb3dpbmdDaGFubmVsSWRzID0gYXdhaXQgdGhpcy5jaGFubmVsRm9sbG93aW5nU2VydmljZVxuXHRcdFx0Lmxpc3QoeyByZXF1ZXN0VXNlcklkOiBtZS5pZCB9LCB7IGlkT25seTogdHJ1ZSB9KVxuXHRcdFx0LnRoZW4oeCA9PiB4Lm1hcCh4ID0+IHguaWQpLmZpbHRlcih4ID0+ICFtdXRpbmdDaGFubmVsSWRzLmluY2x1ZGVzKHgpKSk7XG5cblx0XHRjb25zdCBxdWVyeSA9IHRoaXMucXVlcnlTZXJ2aWNlLm1ha2VQYWdpbmF0aW9uUXVlcnkodGhpcy5ub3Rlc1JlcG9zaXRvcnkuY3JlYXRlUXVlcnlCdWlsZGVyKCdub3RlJyksIHBzLnNpbmNlSWQsIHBzLnVudGlsSWQpXG5cdFx0XHQuYW5kV2hlcmUobmV3IEJyYWNrZXRzKHFiID0+IHtcblx0XHRcdFx0aWYgKGZvbGxvd2Vlcy5sZW5ndGggPiAwKSB7XG5cdFx0XHRcdFx0Y29uc3QgbWVPckZvbGxvd2VlSWRzID0gW21lLmlkLCAuLi5mb2xsb3dlZXMubWFwKGYgPT4gZi5mb2xsb3dlZUlkKV07XG5cdFx0XHRcdFx0cWIud2hlcmUoJ25vdGUudXNlcklkIElOICg6Li4ubWVPckZvbGxvd2VlSWRzKScsIHsgbWVPckZvbGxvd2VlSWRzOiBtZU9yRm9sbG93ZWVJZHMgfSk7XG5cdFx0XHRcdFx0cWIub3JXaGVyZSgnKG5vdGUudmlzaWJpbGl0eSA9IFxcJ3B1YmxpY1xcJykgQU5EIChub3RlLnVzZXJIb3N0IElTIE5VTEwpJyk7XG5cdFx0XHRcdH0gZWxzZSB7XG5cdFx0XHRcdFx0cWIud2hlcmUoJ25vdGUudXNlcklkID0gOm1lSWQnLCB7IG1lSWQ6IG1lLmlkIH0pO1xuXHRcdFx0XHRcdHFiLm9yV2hlcmUoJyhub3RlLnZpc2liaWxpdHkgPSBcXCdwdWJsaWNcXCcpIEFORCAobm90ZS51c2VySG9zdCBJUyBOVUxMKScpO1xuXHRcdFx0XHR9XG5cdFx0XHR9KSlcblx0XHRcdC5pbm5lckpvaW5BbmRTZWxlY3QoJ25vdGUudXNlcicsICd1c2VyJylcblx0XHRcdC5sZWZ0Sm9pbkFuZFNlbGVjdCgnbm90ZS5yZXBseScsICdyZXBseScpXG5cdFx0XHQubGVmdEpvaW5BbmRTZWxlY3QoJ25vdGUucmVub3RlJywgJ3Jlbm90ZScpXG5cdFx0XHQubGVmdEpvaW5BbmRTZWxlY3QoJ3JlcGx5LnVzZXInLCAncmVwbHlVc2VyJylcblx0XHRcdC5sZWZ0Sm9pbkFuZFNlbGVjdCgncmVub3RlLnVzZXInLCAncmVub3RlVXNlcicpO1xuXG5cdFx0aWYgKGZvbGxvd2luZ0NoYW5uZWxJZHMubGVuZ3RoID4gMCkge1xuXHRcdFx0cXVlcnkuYW5kV2hlcmUobmV3IEJyYWNrZXRzKHFiID0+IHtcblx0XHRcdFx0cWIud2hlcmUoJ25vdGUuY2hhbm5lbElkIElOICg6Li4uZm9sbG93aW5nQ2hhbm5lbElkcyknLCB7IGZvbGxvd2luZ0NoYW5uZWxJZHMgfSk7XG5cdFx0XHRcdHFiLm9yV2hlcmUoJ25vdGUuY2hhbm5lbElkIElTIE5VTEwnKTtcblx0XHRcdH0pKTtcblx0XHR9IGVsc2Uge1xuXHRcdFx0cXVlcnkuYW5kV2hlcmUoJ25vdGUuY2hhbm5lbElkIElTIE5VTEwnKTtcblx0XHR9XG5cblx0XHRpZiAobXV0aW5nQ2hhbm5lbElkcy5sZW5ndGggPiAwKSB7XG5cdFx0XHRxdWVyeS5hbmRXaGVyZShuZXcgQnJhY2tldHMocWIgPT4ge1xuXHRcdFx0XHRxYi5vcldoZXJlKCdub3RlLnJlbm90ZUNoYW5uZWxJZCBJUyBOVUxMJyk7XG5cdFx0XHRcdHFiLm9yV2hlcmUoJ25vdGUucmVub3RlQ2hhbm5lbElkIE5PVCBJTiAoOi4uLm11dGluZ0NoYW5uZWxJZHMpJywgeyBtdXRpbmdDaGFubmVsSWRzIH0pO1xuXHRcdFx0fSkpO1xuXHRcdH1cblxuXHRcdGlmICghcHMud2l0aFJlcGxpZXMpIHtcblx0XHRcdHF1ZXJ5LmFuZFdoZXJlKG5ldyBCcmFja2V0cyhxYiA9PiB7XG5cdFx0XHRcdHFiXG5cdFx0XHRcdFx0LndoZXJlKCdub3RlLnJlcGx5SWQgSVMgTlVMTCcpIC8vIOi/lOS/oeOBp+OBr+OBquOBhFxuXHRcdFx0XHRcdC5vcldoZXJlKG5ldyBCcmFja2V0cyhxYiA9PiB7XG5cdFx0XHRcdFx0XHRxYiAvLyDov5Tkv6HjgaDjgZHjganmipXnqL/ogIXoh6rouqvjgbjjga7ov5Tkv6Fcblx0XHRcdFx0XHRcdFx0LndoZXJlKCdub3RlLnJlcGx5SWQgSVMgTk9UIE5VTEwnKVxuXHRcdFx0XHRcdFx0XHQuYW5kV2hlcmUoJ25vdGUucmVwbHlVc2VySWQgPSBub3RlLnVzZXJJZCcpO1xuXHRcdFx0XHRcdH0pKTtcblx0XHRcdH0pKTtcblx0XHR9XG5cblx0XHR0aGlzLnF1ZXJ5U2VydmljZS5nZW5lcmF0ZVZpc2liaWxpdHlRdWVyeShxdWVyeSwgbWUpO1xuXHRcdHRoaXMucXVlcnlTZXJ2aWNlLmdlbmVyYXRlQmFzZU5vdGVGaWx0ZXJpbmdRdWVyeShxdWVyeSwgbWUpO1xuXHRcdHRoaXMucXVlcnlTZXJ2aWNlLmdlbmVyYXRlTXV0ZWRVc2VyUmVub3Rlc1F1ZXJ5Rm9yTm90ZXMocXVlcnksIG1lKTtcblxuXHRcdGlmIChwcy5pbmNsdWRlTXlSZW5vdGVzID09PSBmYWxzZSkge1xuXHRcdFx0cXVlcnkuYW5kV2hlcmUobmV3IEJyYWNrZXRzKHFiID0+IHtcblx0XHRcdFx0cWIub3JXaGVyZSgnbm90ZS51c2VySWQgIT0gOm1lSWQnLCB7IG1lSWQ6IG1lLmlkIH0pO1xuXHRcdFx0XHRxYi5vcldoZXJlKCdub3RlLnJlbm90ZUlkIElTIE5VTEwnKTtcblx0XHRcdFx0cWIub3JXaGVyZSgnbm90ZS50ZXh0IElTIE5PVCBOVUxMJyk7XG5cdFx0XHRcdHFiLm9yV2hlcmUoJ25vdGUuZmlsZUlkcyAhPSBcXCd7fVxcJycpO1xuXHRcdFx0XHRxYi5vcldoZXJlKCcwIDwgKFNFTEVDVCBDT1VOVCgqKSBGUk9NIHBvbGwgV0hFUkUgcG9sbC5cIm5vdGVJZFwiID0gbm90ZS5pZCknKTtcblx0XHRcdH0pKTtcblx0XHR9XG5cblx0XHRpZiAocHMuaW5jbHVkZVJlbm90ZWRNeU5vdGVzID09PSBmYWxzZSkge1xuXHRcdFx0cXVlcnkuYW5kV2hlcmUobmV3IEJyYWNrZXRzKHFiID0+IHtcblx0XHRcdFx0cWIub3JXaGVyZSgnbm90ZS5yZW5vdGVVc2VySWQgIT0gOm1lSWQnLCB7IG1lSWQ6IG1lLmlkIH0pO1xuXHRcdFx0XHRxYi5vcldoZXJlKCdub3RlLnJlbm90ZUlkIElTIE5VTEwnKTtcblx0XHRcdFx0cWIub3JXaGVyZSgnbm90ZS50ZXh0IElTIE5PVCBOVUxMJyk7XG5cdFx0XHRcdHFiLm9yV2hlcmUoJ25vdGUuZmlsZUlkcyAhPSBcXCd7fVxcJycpO1xuXHRcdFx0XHRxYi5vcldoZXJlKCcwIDwgKFNFTEVDVCBDT1VOVCgqKSBGUk9NIHBvbGwgV0hFUkUgcG9sbC5cIm5vdGVJZFwiID0gbm90ZS5pZCknKTtcblx0XHRcdH0pKTtcblx0XHR9XG5cblx0XHRpZiAocHMuaW5jbHVkZUxvY2FsUmVub3RlcyA9PT0gZmFsc2UpIHtcblx0XHRcdHF1ZXJ5LmFuZFdoZXJlKG5ldyBCcmFja2V0cyhxYiA9PiB7XG5cdFx0XHRcdHFiLm9yV2hlcmUoJ25vdGUucmVub3RlVXNlckhvc3QgSVMgTk9UIE5VTEwnKTtcblx0XHRcdFx0cWIub3JXaGVyZSgnbm90ZS5yZW5vdGVJZCBJUyBOVUxMJyk7XG5cdFx0XHRcdHFiLm9yV2hlcmUoJ25vdGUudGV4dCBJUyBOT1QgTlVMTCcpO1xuXHRcdFx0XHRxYi5vcldoZXJlKCdub3RlLmZpbGVJZHMgIT0gXFwne31cXCcnKTtcblx0XHRcdFx0cWIub3JXaGVyZSgnMCA8IChTRUxFQ1QgQ09VTlQoKikgRlJPTSBwb2xsIFdIRVJFIHBvbGwuXCJub3RlSWRcIiA9IG5vdGUuaWQpJyk7XG5cdFx0XHR9KSk7XG5cdFx0fVxuXG5cdFx0aWYgKHBzLndpdGhGaWxlcykge1xuXHRcdFx0cXVlcnkuYW5kV2hlcmUoJ25vdGUuZmlsZUlkcyAhPSBcXCd7fVxcJycpO1xuXHRcdH1cblx0XHQvLyNlbmRyZWdpb25cblxuXHRcdHJldHVybiBhd2FpdCBxdWVyeS5saW1pdChwcy5saW1pdCkuZ2V0TWFueSgpO1xuXHR9XG59XG4iXSwibmFtZXMiOlsiQnJhY2tldHMiLCJJbmplY3QiLCJJbmplY3RhYmxlIiwiRW5kcG9pbnQiLCJBY3RpdmVVc2Vyc0NoYXJ0IiwiTm90ZUVudGl0eVNlcnZpY2UiLCJESSIsIlJvbGVTZXJ2aWNlIiwiSWRTZXJ2aWNlIiwiQ2FjaGVTZXJ2aWNlIiwiUXVlcnlTZXJ2aWNlIiwiVXNlckZvbGxvd2luZ1NlcnZpY2UiLCJGYW5vdXRUaW1lbGluZUVuZHBvaW50U2VydmljZSIsIkNoYW5uZWxNdXRpbmdTZXJ2aWNlIiwiQ2hhbm5lbEZvbGxvd2luZ1NlcnZpY2UiLCJBcGlFcnJvciIsIm1ldGEiLCJ0YWdzIiwicmVxdWlyZUNyZWRlbnRpYWwiLCJraW5kIiwicmVzIiwidHlwZSIsIm9wdGlvbmFsIiwibnVsbGFibGUiLCJpdGVtcyIsInJlZiIsImVycm9ycyIsInN0bERpc2FibGVkIiwibWVzc2FnZSIsImNvZGUiLCJpZCIsImJvdGhXaXRoUmVwbGllc0FuZFdpdGhGaWxlcyIsInBhcmFtRGVmIiwicHJvcGVydGllcyIsImxpbWl0IiwibWluaW11bSIsIm1heGltdW0iLCJkZWZhdWx0Iiwic2luY2VJZCIsImZvcm1hdCIsInVudGlsSWQiLCJzaW5jZURhdGUiLCJ1bnRpbERhdGUiLCJhbGxvd1BhcnRpYWwiLCJpbmNsdWRlTXlSZW5vdGVzIiwiaW5jbHVkZVJlbm90ZWRNeU5vdGVzIiwiaW5jbHVkZUxvY2FsUmVub3RlcyIsIndpdGhGaWxlcyIsIndpdGhSZW5vdGVzIiwid2l0aFJlcGxpZXMiLCJyZXF1aXJlZCIsInNlcnZlclNldHRpbmdzIiwibm90ZXNSZXBvc2l0b3J5Iiwibm90ZUVudGl0eVNlcnZpY2UiLCJyb2xlU2VydmljZSIsImFjdGl2ZVVzZXJzQ2hhcnQiLCJpZFNlcnZpY2UiLCJjYWNoZVNlcnZpY2UiLCJxdWVyeVNlcnZpY2UiLCJ1c2VyRm9sbG93aW5nU2VydmljZSIsImNoYW5uZWxNdXRpbmdTZXJ2aWNlIiwiY2hhbm5lbEZvbGxvd2luZ1NlcnZpY2UiLCJmYW5vdXRUaW1lbGluZUVuZHBvaW50U2VydmljZSIsInBzIiwibWUiLCJnZW4iLCJwb2xpY2llcyIsImdldFVzZXJQb2xpY2llcyIsImx0bEF2YWlsYWJsZSIsImVuYWJsZUZhbm91dFRpbWVsaW5lIiwidGltZWxpbmUiLCJnZXRGcm9tRGIiLCJwcm9jZXNzIiwibmV4dFRpY2siLCJyZWFkIiwicGFja01hbnkiLCJ0aW1lbGluZUNvbmZpZyIsImZvbGxvd2luZ3MiLCJQcm9taXNlIiwiYWxsIiwidXNlckZvbGxvd2luZ3NDYWNoZSIsImZldGNoIiwicmVkaXNUaW1lbGluZSIsInJlZGlzVGltZWxpbmVzIiwidXNlRGJGYWxsYmFjayIsImVuYWJsZUZhbm91dFRpbWVsaW5lRGJGYWxsYmFjayIsImFsd2F5c0luY2x1ZGVNeU5vdGVzIiwiZXhjbHVkZVB1cmVSZW5vdGVzIiwibm90ZUZpbHRlciIsIm5vdGUiLCJyZXBseSIsInZpc2liaWxpdHkiLCJPYmplY3QiLCJoYXNPd24iLCJ1c2VySWQiLCJkYkZhbGxiYWNrIiwiZm9sbG93ZWVzIiwiZ2V0Rm9sbG93ZWVzIiwibXV0aW5nQ2hhbm5lbElkcyIsImxpc3QiLCJyZXF1ZXN0VXNlcklkIiwiaWRPbmx5IiwidGhlbiIsIngiLCJtYXAiLCJmb2xsb3dpbmdDaGFubmVsSWRzIiwiZmlsdGVyIiwiaW5jbHVkZXMiLCJxdWVyeSIsIm1ha2VQYWdpbmF0aW9uUXVlcnkiLCJjcmVhdGVRdWVyeUJ1aWxkZXIiLCJhbmRXaGVyZSIsInFiIiwibGVuZ3RoIiwibWVPckZvbGxvd2VlSWRzIiwiZiIsImZvbGxvd2VlSWQiLCJ3aGVyZSIsIm9yV2hlcmUiLCJtZUlkIiwiaW5uZXJKb2luQW5kU2VsZWN0IiwibGVmdEpvaW5BbmRTZWxlY3QiLCJnZW5lcmF0ZVZpc2liaWxpdHlRdWVyeSIsImdlbmVyYXRlQmFzZU5vdGVGaWx0ZXJpbmdRdWVyeSIsImdlbmVyYXRlTXV0ZWRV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