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
import ActiveUsersChart from "../../../../core/chart/charts/active-users.js";
import { NoteEntityService } from "../../../../core/entities/NoteEntityService.js";
import { DI } from "../../../../di-symbols.js";
import { IdService } from "../../../../core/IdService.js";
import { CacheService } from "../../../../core/CacheService.js";
import { UserFollowingService } from "../../../../core/UserFollowingService.js";
import { FanoutTimelineEndpointService } from "../../../../core/FanoutTimelineEndpointService.js";
import { ChannelMutingService } from "../../../../core/ChannelMutingService.js";
import { ChannelFollowingService } from "../../../../core/ChannelFollowingService.js";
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
        }
    },
    required: []
};
export default class _class extends Endpoint {
    serverSettings;
    notesRepository;
    noteEntityService;
    activeUsersChart;
    idService;
    cacheService;
    fanoutTimelineEndpointService;
    userFollowingService;
    channelMutingService;
    channelFollowingService;
    queryService;
    constructor(serverSettings, notesRepository, noteEntityService, activeUsersChart, idService, cacheService, fanoutTimelineEndpointService, userFollowingService, channelMutingService, channelFollowingService, queryService){
        super(meta, paramDef, async (ps, me)=>{
            const untilId = ps.untilId ?? (ps.untilDate ? this.idService.gen(ps.untilDate) : null);
            const sinceId = ps.sinceId ?? (ps.sinceDate ? this.idService.gen(ps.sinceDate) : null);
            if (!this.serverSettings.enableFanoutTimeline) {
                const timeline = await this.getFromDb({
                    untilId,
                    sinceId,
                    limit: ps.limit,
                    includeMyRenotes: ps.includeMyRenotes,
                    includeRenotedMyNotes: ps.includeRenotedMyNotes,
                    includeLocalRenotes: ps.includeLocalRenotes,
                    withFiles: ps.withFiles,
                    withRenotes: ps.withRenotes
                }, me);
                process.nextTick(()=>{
                    this.activeUsersChart.read(me);
                });
                return await this.noteEntityService.packMany(timeline, me);
            }
            const [followings] = await Promise.all([
                this.cacheService.userFollowingsCache.fetch(me.id)
            ]);
            const timeline = this.fanoutTimelineEndpointService.timeline({
                untilId,
                sinceId,
                limit: ps.limit,
                allowPartial: ps.allowPartial,
                me,
                useDbFallback: this.serverSettings.enableFanoutTimelineDbFallback,
                redisTimelines: ps.withFiles ? [
                    `homeTimelineWithFiles:${me.id}`
                ] : [
                    `homeTimeline:${me.id}`
                ],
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
                        withRenotes: ps.withRenotes
                    }, me)
            });
            process.nextTick(()=>{
                this.activeUsersChart.read(me);
            });
            return timeline;
        }), this.serverSettings = serverSettings, this.notesRepository = notesRepository, this.noteEntityService = noteEntityService, this.activeUsersChart = activeUsersChart, this.idService = idService, this.cacheService = cacheService, this.fanoutTimelineEndpointService = fanoutTimelineEndpointService, this.userFollowingService = userFollowingService, this.channelMutingService = channelMutingService, this.channelFollowingService = channelFollowingService, this.queryService = queryService;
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
        //#region Construct query
        const query = this.queryService.makePaginationQuery(this.notesRepository.createQueryBuilder('note'), ps.sinceId, ps.untilId).innerJoinAndSelect('note.user', 'user').leftJoinAndSelect('note.reply', 'reply').leftJoinAndSelect('note.renote', 'renote').leftJoinAndSelect('reply.user', 'replyUser').leftJoinAndSelect('renote.user', 'renoteUser');
        if (followees.length > 0 && followingChannelIds.length > 0) {
            // ユーザー・チャンネルともにフォローあり
            const meOrFolloweeIds = [
                me.id,
                ...followees.map((f)=>f.followeeId)
            ];
            query.andWhere(new Brackets((qb)=>{
                qb.where(new Brackets((qb2)=>{
                    qb2.andWhere('note.userId IN (:...meOrFolloweeIds)', {
                        meOrFolloweeIds: meOrFolloweeIds
                    }).andWhere('note.channelId IS NULL');
                })).orWhere('note.channelId IN (:...followingChannelIds)', {
                    followingChannelIds
                });
            }));
        } else if (followees.length > 0) {
            // ユーザーフォローのみ（チャンネルフォローなし）
            const meOrFolloweeIds = [
                me.id,
                ...followees.map((f)=>f.followeeId)
            ];
            query.andWhere(new Brackets((qb)=>{
                qb.andWhere('note.channelId IS NULL').andWhere('note.userId IN (:...meOrFolloweeIds)', {
                    meOrFolloweeIds: meOrFolloweeIds
                });
                if (mutingChannelIds.length > 0) {
                    qb.andWhere(new Brackets((qb2)=>{
                        qb2.orWhere('note.renoteChannelId IS NULL');
                        qb2.orWhere('note.renoteChannelId NOT IN (:...mutingChannelIds)', {
                            mutingChannelIds
                        });
                    }));
                }
            }));
        } else if (followingChannelIds.length > 0) {
            // チャンネルフォローのみ（ユーザーフォローなし）
            query.andWhere(new Brackets((qb)=>{
                qb// renoteChannelIdは見る必要が無い
                // ・HTLに流れてくるチャンネル＝フォローしているチャンネル
                // ・HTLにフォロー外のチャンネルが流れるのは、フォローしているユーザがそのチャンネル投稿をリノートした場合のみ
                // つまり、ユーザフォローしてない前提のこのブロックでは見る必要が無い
                .where('note.channelId IN (:...followingChannelIds)', {
                    followingChannelIds
                }).orWhere('note.userId = :meId', {
                    meId: me.id
                });
            }));
        } else {
            // フォローなし
            query.andWhere(new Brackets((qb)=>{
                qb.andWhere('note.channelId IS NULL').andWhere('note.userId = :meId', {
                    meId: me.id
                });
            }));
        }
        query.andWhere(new Brackets((qb)=>{
            qb.where('note.replyId IS NULL') // 返信ではない
            .orWhere(new Brackets((qb)=>{
                qb // 返信だけど投稿者自身への返信
                .where('note.replyId IS NOT NULL').andWhere('note.replyUserId = note.userId');
            }));
        }));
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
        typeof ActiveUsersChart === "undefined" ? Object : ActiveUsersChart,
        typeof IdService === "undefined" ? Object : IdService,
        typeof CacheService === "undefined" ? Object : CacheService,
        typeof FanoutTimelineEndpointService === "undefined" ? Object : FanoutTimelineEndpointService,
        typeof UserFollowingService === "undefined" ? Object : UserFollowingService,
        typeof ChannelMutingService === "undefined" ? Object : ChannelMutingService,
        typeof ChannelFollowingService === "undefined" ? Object : ChannelFollowingService,
        typeof QueryService === "undefined" ? Object : QueryService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9ub3Rlcy90aW1lbGluZS50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgQnJhY2tldHMgfSBmcm9tICd0eXBlb3JtJztcbmltcG9ydCB7IEluamVjdCwgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB0eXBlIHsgTm90ZXNSZXBvc2l0b3J5LCBNaU1ldGEgfSBmcm9tICdAL21vZGVscy9fLmpzJztcbmltcG9ydCB7IEVuZHBvaW50IH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL2VuZHBvaW50LWJhc2UuanMnO1xuaW1wb3J0IHsgUXVlcnlTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL1F1ZXJ5U2VydmljZS5qcyc7XG5pbXBvcnQgQWN0aXZlVXNlcnNDaGFydCBmcm9tICdAL2NvcmUvY2hhcnQvY2hhcnRzL2FjdGl2ZS11c2Vycy5qcyc7XG5pbXBvcnQgeyBOb3RlRW50aXR5U2VydmljZSB9IGZyb20gJ0AvY29yZS9lbnRpdGllcy9Ob3RlRW50aXR5U2VydmljZS5qcyc7XG5pbXBvcnQgeyBESSB9IGZyb20gJ0AvZGktc3ltYm9scy5qcyc7XG5pbXBvcnQgeyBJZFNlcnZpY2UgfSBmcm9tICdAL2NvcmUvSWRTZXJ2aWNlLmpzJztcbmltcG9ydCB7IENhY2hlU2VydmljZSB9IGZyb20gJ0AvY29yZS9DYWNoZVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgVXNlckZvbGxvd2luZ1NlcnZpY2UgfSBmcm9tICdAL2NvcmUvVXNlckZvbGxvd2luZ1NlcnZpY2UuanMnO1xuaW1wb3J0IHsgTWlMb2NhbFVzZXIgfSBmcm9tICdAL21vZGVscy9Vc2VyLmpzJztcbmltcG9ydCB7IEZhbm91dFRpbWVsaW5lRW5kcG9pbnRTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL0Zhbm91dFRpbWVsaW5lRW5kcG9pbnRTZXJ2aWNlLmpzJztcbmltcG9ydCB7IENoYW5uZWxNdXRpbmdTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL0NoYW5uZWxNdXRpbmdTZXJ2aWNlLmpzJztcbmltcG9ydCB7IENoYW5uZWxGb2xsb3dpbmdTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL0NoYW5uZWxGb2xsb3dpbmdTZXJ2aWNlLmpzJztcblxuZXhwb3J0IGNvbnN0IG1ldGEgPSB7XG5cdHRhZ3M6IFsnbm90ZXMnXSxcblxuXHRyZXF1aXJlQ3JlZGVudGlhbDogdHJ1ZSxcblx0a2luZDogJ3JlYWQ6YWNjb3VudCcsXG5cblx0cmVzOiB7XG5cdFx0dHlwZTogJ2FycmF5Jyxcblx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRpdGVtczoge1xuXHRcdFx0dHlwZTogJ29iamVjdCcsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdHJlZjogJ05vdGUnLFxuXHRcdH0sXG5cdH0sXG59IGFzIGNvbnN0O1xuXG5leHBvcnQgY29uc3QgcGFyYW1EZWYgPSB7XG5cdHR5cGU6ICdvYmplY3QnLFxuXHRwcm9wZXJ0aWVzOiB7XG5cdFx0bGltaXQ6IHsgdHlwZTogJ2ludGVnZXInLCBtaW5pbXVtOiAxLCBtYXhpbXVtOiAxMDAsIGRlZmF1bHQ6IDEwIH0sXG5cdFx0c2luY2VJZDogeyB0eXBlOiAnc3RyaW5nJywgZm9ybWF0OiAnbWlzc2tleTppZCcgfSxcblx0XHR1bnRpbElkOiB7IHR5cGU6ICdzdHJpbmcnLCBmb3JtYXQ6ICdtaXNza2V5OmlkJyB9LFxuXHRcdHNpbmNlRGF0ZTogeyB0eXBlOiAnaW50ZWdlcicgfSxcblx0XHR1bnRpbERhdGU6IHsgdHlwZTogJ2ludGVnZXInIH0sXG5cdFx0YWxsb3dQYXJ0aWFsOiB7IHR5cGU6ICdib29sZWFuJywgZGVmYXVsdDogZmFsc2UgfSwgLy8gdHJ1ZSBpcyByZWNvbW1lbmRlZCBidXQgZm9yIGNvbXBhdGliaWxpdHkgZmFsc2UgYnkgZGVmYXVsdFxuXHRcdGluY2x1ZGVNeVJlbm90ZXM6IHsgdHlwZTogJ2Jvb2xlYW4nLCBkZWZhdWx0OiB0cnVlIH0sXG5cdFx0aW5jbHVkZVJlbm90ZWRNeU5vdGVzOiB7IHR5cGU6ICdib29sZWFuJywgZGVmYXVsdDogdHJ1ZSB9LFxuXHRcdGluY2x1ZGVMb2NhbFJlbm90ZXM6IHsgdHlwZTogJ2Jvb2xlYW4nLCBkZWZhdWx0OiB0cnVlIH0sXG5cdFx0d2l0aEZpbGVzOiB7IHR5cGU6ICdib29sZWFuJywgZGVmYXVsdDogZmFsc2UgfSxcblx0XHR3aXRoUmVub3RlczogeyB0eXBlOiAnYm9vbGVhbicsIGRlZmF1bHQ6IHRydWUgfSxcblx0fSxcblx0cmVxdWlyZWQ6IFtdLFxufSBhcyBjb25zdDtcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGRlZmF1bHQgY2xhc3MgZXh0ZW5kcyBFbmRwb2ludDx0eXBlb2YgbWV0YSwgdHlwZW9mIHBhcmFtRGVmPiB7IC8vIGVzbGludC1kaXNhYmxlLWxpbmUgaW1wb3J0L25vLWRlZmF1bHQtZXhwb3J0XG5cdGNvbnN0cnVjdG9yKFxuXHRcdEBJbmplY3QoREkubWV0YSlcblx0XHRwcml2YXRlIHNlcnZlclNldHRpbmdzOiBNaU1ldGEsXG5cblx0XHRASW5qZWN0KERJLm5vdGVzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIG5vdGVzUmVwb3NpdG9yeTogTm90ZXNSZXBvc2l0b3J5LFxuXG5cdFx0cHJpdmF0ZSBub3RlRW50aXR5U2VydmljZTogTm90ZUVudGl0eVNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBhY3RpdmVVc2Vyc0NoYXJ0OiBBY3RpdmVVc2Vyc0NoYXJ0LFxuXHRcdHByaXZhdGUgaWRTZXJ2aWNlOiBJZFNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBjYWNoZVNlcnZpY2U6IENhY2hlU2VydmljZSxcblx0XHRwcml2YXRlIGZhbm91dFRpbWVsaW5lRW5kcG9pbnRTZXJ2aWNlOiBGYW5vdXRUaW1lbGluZUVuZHBvaW50U2VydmljZSxcblx0XHRwcml2YXRlIHVzZXJGb2xsb3dpbmdTZXJ2aWNlOiBVc2VyRm9sbG93aW5nU2VydmljZSxcblx0XHRwcml2YXRlIGNoYW5uZWxNdXRpbmdTZXJ2aWNlOiBDaGFubmVsTXV0aW5nU2VydmljZSxcblx0XHRwcml2YXRlIGNoYW5uZWxGb2xsb3dpbmdTZXJ2aWNlOiBDaGFubmVsRm9sbG93aW5nU2VydmljZSxcblx0XHRwcml2YXRlIHF1ZXJ5U2VydmljZTogUXVlcnlTZXJ2aWNlLFxuXHQpIHtcblx0XHRzdXBlcihtZXRhLCBwYXJhbURlZiwgYXN5bmMgKHBzLCBtZSkgPT4ge1xuXHRcdFx0Y29uc3QgdW50aWxJZCA9IHBzLnVudGlsSWQgPz8gKHBzLnVudGlsRGF0ZSA/IHRoaXMuaWRTZXJ2aWNlLmdlbihwcy51bnRpbERhdGUhKSA6IG51bGwpO1xuXHRcdFx0Y29uc3Qgc2luY2VJZCA9IHBzLnNpbmNlSWQgPz8gKHBzLnNpbmNlRGF0ZSA/IHRoaXMuaWRTZXJ2aWNlLmdlbihwcy5zaW5jZURhdGUhKSA6IG51bGwpO1xuXG5cdFx0XHRpZiAoIXRoaXMuc2VydmVyU2V0dGluZ3MuZW5hYmxlRmFub3V0VGltZWxpbmUpIHtcblx0XHRcdFx0Y29uc3QgdGltZWxpbmUgPSBhd2FpdCB0aGlzLmdldEZyb21EYih7XG5cdFx0XHRcdFx0dW50aWxJZCxcblx0XHRcdFx0XHRzaW5jZUlkLFxuXHRcdFx0XHRcdGxpbWl0OiBwcy5saW1pdCxcblx0XHRcdFx0XHRpbmNsdWRlTXlSZW5vdGVzOiBwcy5pbmNsdWRlTXlSZW5vdGVzLFxuXHRcdFx0XHRcdGluY2x1ZGVSZW5vdGVkTXlOb3RlczogcHMuaW5jbHVkZVJlbm90ZWRNeU5vdGVzLFxuXHRcdFx0XHRcdGluY2x1ZGVMb2NhbFJlbm90ZXM6IHBzLmluY2x1ZGVMb2NhbFJlbm90ZXMsXG5cdFx0XHRcdFx0d2l0aEZpbGVzOiBwcy53aXRoRmlsZXMsXG5cdFx0XHRcdFx0d2l0aFJlbm90ZXM6IHBzLndpdGhSZW5vdGVzLFxuXHRcdFx0XHR9LCBtZSk7XG5cblx0XHRcdFx0cHJvY2Vzcy5uZXh0VGljaygoKSA9PiB7XG5cdFx0XHRcdFx0dGhpcy5hY3RpdmVVc2Vyc0NoYXJ0LnJlYWQobWUpO1xuXHRcdFx0XHR9KTtcblxuXHRcdFx0XHRyZXR1cm4gYXdhaXQgdGhpcy5ub3RlRW50aXR5U2VydmljZS5wYWNrTWFueSh0aW1lbGluZSwgbWUpO1xuXHRcdFx0fVxuXG5cdFx0XHRjb25zdCBbXG5cdFx0XHRcdGZvbGxvd2luZ3MsXG5cdFx0XHRdID0gYXdhaXQgUHJvbWlzZS5hbGwoW1xuXHRcdFx0XHR0aGlzLmNhY2hlU2VydmljZS51c2VyRm9sbG93aW5nc0NhY2hlLmZldGNoKG1lLmlkKSxcblx0XHRcdF0pO1xuXG5cdFx0XHRjb25zdCB0aW1lbGluZSA9IHRoaXMuZmFub3V0VGltZWxpbmVFbmRwb2ludFNlcnZpY2UudGltZWxpbmUoe1xuXHRcdFx0XHR1bnRpbElkLFxuXHRcdFx0XHRzaW5jZUlkLFxuXHRcdFx0XHRsaW1pdDogcHMubGltaXQsXG5cdFx0XHRcdGFsbG93UGFydGlhbDogcHMuYWxsb3dQYXJ0aWFsLFxuXHRcdFx0XHRtZSxcblx0XHRcdFx0dXNlRGJGYWxsYmFjazogdGhpcy5zZXJ2ZXJTZXR0aW5ncy5lbmFibGVGYW5vdXRUaW1lbGluZURiRmFsbGJhY2ssXG5cdFx0XHRcdHJlZGlzVGltZWxpbmVzOiBwcy53aXRoRmlsZXMgPyBbYGhvbWVUaW1lbGluZVdpdGhGaWxlczoke21lLmlkfWBdIDogW2Bob21lVGltZWxpbmU6JHttZS5pZH1gXSxcblx0XHRcdFx0YWx3YXlzSW5jbHVkZU15Tm90ZXM6IHRydWUsXG5cdFx0XHRcdGV4Y2x1ZGVQdXJlUmVub3RlczogIXBzLndpdGhSZW5vdGVzLFxuXHRcdFx0XHRub3RlRmlsdGVyOiBub3RlID0+IHtcblx0XHRcdFx0XHRpZiAobm90ZS5yZXBseSAmJiBub3RlLnJlcGx5LnZpc2liaWxpdHkgPT09ICdmb2xsb3dlcnMnKSB7XG5cdFx0XHRcdFx0XHRpZiAoIU9iamVjdC5oYXNPd24oZm9sbG93aW5ncywgbm90ZS5yZXBseS51c2VySWQpICYmIG5vdGUucmVwbHkudXNlcklkICE9PSBtZS5pZCkgcmV0dXJuIGZhbHNlO1xuXHRcdFx0XHRcdH1cblxuXHRcdFx0XHRcdHJldHVybiB0cnVlO1xuXHRcdFx0XHR9LFxuXHRcdFx0XHRkYkZhbGxiYWNrOiBhc3luYyAodW50aWxJZCwgc2luY2VJZCwgbGltaXQpID0+IGF3YWl0IHRoaXMuZ2V0RnJvbURiKHtcblx0XHRcdFx0XHR1bnRpbElkLFxuXHRcdFx0XHRcdHNpbmNlSWQsXG5cdFx0XHRcdFx0bGltaXQsXG5cdFx0XHRcdFx0aW5jbHVkZU15UmVub3RlczogcHMuaW5jbHVkZU15UmVub3Rlcyxcblx0XHRcdFx0XHRpbmNsdWRlUmVub3RlZE15Tm90ZXM6IHBzLmluY2x1ZGVSZW5vdGVkTXlOb3Rlcyxcblx0XHRcdFx0XHRpbmNsdWRlTG9jYWxSZW5vdGVzOiBwcy5pbmNsdWRlTG9jYWxSZW5vdGVzLFxuXHRcdFx0XHRcdHdpdGhGaWxlczogcHMud2l0aEZpbGVzLFxuXHRcdFx0XHRcdHdpdGhSZW5vdGVzOiBwcy53aXRoUmVub3Rlcyxcblx0XHRcdFx0fSwgbWUpLFxuXHRcdFx0fSk7XG5cblx0XHRcdHByb2Nlc3MubmV4dFRpY2soKCkgPT4ge1xuXHRcdFx0XHR0aGlzLmFjdGl2ZVVzZXJzQ2hhcnQucmVhZChtZSk7XG5cdFx0XHR9KTtcblxuXHRcdFx0cmV0dXJuIHRpbWVsaW5lO1xuXHRcdH0pO1xuXHR9XG5cblx0cHJpdmF0ZSBhc3luYyBnZXRGcm9tRGIocHM6IHsgdW50aWxJZDogc3RyaW5nIHwgbnVsbDsgc2luY2VJZDogc3RyaW5nIHwgbnVsbDsgbGltaXQ6IG51bWJlcjsgaW5jbHVkZU15UmVub3RlczogYm9vbGVhbjsgaW5jbHVkZVJlbm90ZWRNeU5vdGVzOiBib29sZWFuOyBpbmNsdWRlTG9jYWxSZW5vdGVzOiBib29sZWFuOyB3aXRoRmlsZXM6IGJvb2xlYW47IHdpdGhSZW5vdGVzOiBib29sZWFuOyB9LCBtZTogTWlMb2NhbFVzZXIpIHtcblx0XHRjb25zdCBmb2xsb3dlZXMgPSBhd2FpdCB0aGlzLnVzZXJGb2xsb3dpbmdTZXJ2aWNlLmdldEZvbGxvd2VlcyhtZS5pZCk7XG5cblx0XHRjb25zdCBtdXRpbmdDaGFubmVsSWRzID0gYXdhaXQgdGhpcy5jaGFubmVsTXV0aW5nU2VydmljZVxuXHRcdFx0Lmxpc3QoeyByZXF1ZXN0VXNlcklkOiBtZS5pZCB9LCB7IGlkT25seTogdHJ1ZSB9KVxuXHRcdFx0LnRoZW4oeCA9PiB4Lm1hcCh4ID0+IHguaWQpKTtcblx0XHRjb25zdCBmb2xsb3dpbmdDaGFubmVsSWRzID0gYXdhaXQgdGhpcy5jaGFubmVsRm9sbG93aW5nU2VydmljZVxuXHRcdFx0Lmxpc3QoeyByZXF1ZXN0VXNlcklkOiBtZS5pZCB9LCB7IGlkT25seTogdHJ1ZSB9KVxuXHRcdFx0LnRoZW4oeCA9PiB4Lm1hcCh4ID0+IHguaWQpLmZpbHRlcih4ID0+ICFtdXRpbmdDaGFubmVsSWRzLmluY2x1ZGVzKHgpKSk7XG5cblx0XHQvLyNyZWdpb24gQ29uc3RydWN0IHF1ZXJ5XG5cdFx0Y29uc3QgcXVlcnkgPSB0aGlzLnF1ZXJ5U2VydmljZS5tYWtlUGFnaW5hdGlvblF1ZXJ5KHRoaXMubm90ZXNSZXBvc2l0b3J5LmNyZWF0ZVF1ZXJ5QnVpbGRlcignbm90ZScpLCBwcy5zaW5jZUlkLCBwcy51bnRpbElkKVxuXHRcdFx0LmlubmVySm9pbkFuZFNlbGVjdCgnbm90ZS51c2VyJywgJ3VzZXInKVxuXHRcdFx0LmxlZnRKb2luQW5kU2VsZWN0KCdub3RlLnJlcGx5JywgJ3JlcGx5Jylcblx0XHRcdC5sZWZ0Sm9pbkFuZFNlbGVjdCgnbm90ZS5yZW5vdGUnLCAncmVub3RlJylcblx0XHRcdC5sZWZ0Sm9pbkFuZFNlbGVjdCgncmVwbHkudXNlcicsICdyZXBseVVzZXInKVxuXHRcdFx0LmxlZnRKb2luQW5kU2VsZWN0KCdyZW5vdGUudXNlcicsICdyZW5vdGVVc2VyJyk7XG5cblx0XHRpZiAoZm9sbG93ZWVzLmxlbmd0aCA+IDAgJiYgZm9sbG93aW5nQ2hhbm5lbElkcy5sZW5ndGggPiAwKSB7XG5cdFx0XHQvLyDjg6bjg7zjgrbjg7zjg7vjg4Hjg6Pjg7Pjg43jg6vjgajjgoLjgavjg5Xjgqnjg63jg7zjgYLjgopcblx0XHRcdGNvbnN0IG1lT3JGb2xsb3dlZUlkcyA9IFttZS5pZCwgLi4uZm9sbG93ZWVzLm1hcChmID0+IGYuZm9sbG93ZWVJZCldO1xuXHRcdFx0cXVlcnkuYW5kV2hlcmUobmV3IEJyYWNrZXRzKHFiID0+IHtcblx0XHRcdFx0cWJcblx0XHRcdFx0XHQud2hlcmUobmV3IEJyYWNrZXRzKHFiMiA9PiB7XG5cdFx0XHRcdFx0XHRxYjJcblx0XHRcdFx0XHRcdFx0LmFuZFdoZXJlKCdub3RlLnVzZXJJZCBJTiAoOi4uLm1lT3JGb2xsb3dlZUlkcyknLCB7IG1lT3JGb2xsb3dlZUlkczogbWVPckZvbGxvd2VlSWRzIH0pXG5cdFx0XHRcdFx0XHRcdC5hbmRXaGVyZSgnbm90ZS5jaGFubmVsSWQgSVMgTlVMTCcpO1xuXHRcdFx0XHRcdH0pKVxuXHRcdFx0XHRcdC5vcldoZXJlKCdub3RlLmNoYW5uZWxJZCBJTiAoOi4uLmZvbGxvd2luZ0NoYW5uZWxJZHMpJywgeyBmb2xsb3dpbmdDaGFubmVsSWRzIH0pO1xuXHRcdFx0fSkpO1xuXHRcdH0gZWxzZSBpZiAoZm9sbG93ZWVzLmxlbmd0aCA+IDApIHtcblx0XHRcdC8vIOODpuODvOOCtuODvOODleOCqeODreODvOOBruOBv++8iOODgeODo+ODs+ODjeODq+ODleOCqeODreODvOOBquOBl++8iVxuXHRcdFx0Y29uc3QgbWVPckZvbGxvd2VlSWRzID0gW21lLmlkLCAuLi5mb2xsb3dlZXMubWFwKGYgPT4gZi5mb2xsb3dlZUlkKV07XG5cdFx0XHRxdWVyeS5hbmRXaGVyZShuZXcgQnJhY2tldHMocWIgPT4ge1xuXHRcdFx0XHRxYlxuXHRcdFx0XHRcdC5hbmRXaGVyZSgnbm90ZS5jaGFubmVsSWQgSVMgTlVMTCcpXG5cdFx0XHRcdFx0LmFuZFdoZXJlKCdub3RlLnVzZXJJZCBJTiAoOi4uLm1lT3JGb2xsb3dlZUlkcyknLCB7IG1lT3JGb2xsb3dlZUlkczogbWVPckZvbGxvd2VlSWRzIH0pO1xuXHRcdFx0XHRpZiAobXV0aW5nQ2hhbm5lbElkcy5sZW5ndGggPiAwKSB7XG5cdFx0XHRcdFx0cWIuYW5kV2hlcmUobmV3IEJyYWNrZXRzKHFiMiA9PiB7XG5cdFx0XHRcdFx0XHRxYjIub3JXaGVyZSgnbm90ZS5yZW5vdGVDaGFubmVsSWQgSVMgTlVMTCcpO1xuXHRcdFx0XHRcdFx0cWIyLm9yV2hlcmUoJ25vdGUucmVub3RlQ2hhbm5lbElkIE5PVCBJTiAoOi4uLm11dGluZ0NoYW5uZWxJZHMpJywgeyBtdXRpbmdDaGFubmVsSWRzIH0pO1xuXHRcdFx0XHRcdH0pKTtcblx0XHRcdFx0fVxuXHRcdFx0fSkpO1xuXHRcdH0gZWxzZSBpZiAoZm9sbG93aW5nQ2hhbm5lbElkcy5sZW5ndGggPiAwKSB7XG5cdFx0XHQvLyDjg4Hjg6Pjg7Pjg43jg6vjg5Xjgqnjg63jg7zjga7jgb/vvIjjg6bjg7zjgrbjg7zjg5Xjgqnjg63jg7zjgarjgZfvvIlcblx0XHRcdHF1ZXJ5LmFuZFdoZXJlKG5ldyBCcmFja2V0cyhxYiA9PiB7XG5cdFx0XHRcdHFiXG5cdFx0XHRcdFx0Ly8gcmVub3RlQ2hhbm5lbElk44Gv6KaL44KL5b+F6KaB44GM54Sh44GEXG5cdFx0XHRcdFx0Ly8g44O7SFRM44Gr5rWB44KM44Gm44GP44KL44OB44Oj44Oz44ON44Or77yd44OV44Kp44Ot44O844GX44Gm44GE44KL44OB44Oj44Oz44ON44OrXG5cdFx0XHRcdFx0Ly8g44O7SFRM44Gr44OV44Kp44Ot44O85aSW44Gu44OB44Oj44Oz44ON44Or44GM5rWB44KM44KL44Gu44Gv44CB44OV44Kp44Ot44O844GX44Gm44GE44KL44Om44O844K244GM44Gd44Gu44OB44Oj44Oz44ON44Or5oqV56i/44KS44Oq44OO44O844OI44GX44Gf5aC05ZCI44Gu44G/XG5cdFx0XHRcdFx0Ly8g44Gk44G+44KK44CB44Om44O844K244OV44Kp44Ot44O844GX44Gm44Gq44GE5YmN5o+Q44Gu44GT44Gu44OW44Ot44OD44Kv44Gn44Gv6KaL44KL5b+F6KaB44GM54Sh44GEXG5cdFx0XHRcdFx0LndoZXJlKCdub3RlLmNoYW5uZWxJZCBJTiAoOi4uLmZvbGxvd2luZ0NoYW5uZWxJZHMpJywgeyBmb2xsb3dpbmdDaGFubmVsSWRzIH0pXG5cdFx0XHRcdFx0Lm9yV2hlcmUoJ25vdGUudXNlcklkID0gOm1lSWQnLCB7IG1lSWQ6IG1lLmlkIH0pO1xuXHRcdFx0fSkpO1xuXHRcdH0gZWxzZSB7XG5cdFx0XHQvLyDjg5Xjgqnjg63jg7zjgarjgZdcblx0XHRcdHF1ZXJ5LmFuZFdoZXJlKG5ldyBCcmFja2V0cyhxYiA9PiB7XG5cdFx0XHRcdHFiXG5cdFx0XHRcdFx0LmFuZFdoZXJlKCdub3RlLmNoYW5uZWxJZCBJUyBOVUxMJylcblx0XHRcdFx0XHQuYW5kV2hlcmUoJ25vdGUudXNlcklkID0gOm1lSWQnLCB7IG1lSWQ6IG1lLmlkIH0pO1xuXHRcdFx0fSkpO1xuXHRcdH1cblxuXHRcdHF1ZXJ5LmFuZFdoZXJlKG5ldyBCcmFja2V0cyhxYiA9PiB7XG5cdFx0XHRxYlxuXHRcdFx0XHQud2hlcmUoJ25vdGUucmVwbHlJZCBJUyBOVUxMJykgLy8g6L+U5L+h44Gn44Gv44Gq44GEXG5cdFx0XHRcdC5vcldoZXJlKG5ldyBCcmFja2V0cyhxYiA9PiB7XG5cdFx0XHRcdFx0cWIgLy8g6L+U5L+h44Gg44GR44Gp5oqV56i/6ICF6Ieq6Lqr44G444Gu6L+U5L+hXG5cdFx0XHRcdFx0XHQud2hlcmUoJ25vdGUucmVwbHlJZCBJUyBOT1QgTlVMTCcpXG5cdFx0XHRcdFx0XHQuYW5kV2hlcmUoJ25vdGUucmVwbHlVc2VySWQgPSBub3RlLnVzZXJJZCcpO1xuXHRcdFx0XHR9KSk7XG5cdFx0fSkpO1xuXG5cdFx0dGhpcy5xdWVyeVNlcnZpY2UuZ2VuZXJhdGVWaXNpYmlsaXR5UXVlcnkocXVlcnksIG1lKTtcblx0XHR0aGlzLnF1ZXJ5U2VydmljZS5nZW5lcmF0ZUJhc2VOb3RlRmlsdGVyaW5nUXVlcnkocXVlcnksIG1lKTtcblx0XHR0aGlzLnF1ZXJ5U2VydmljZS5nZW5lcmF0ZU11dGVkVXNlclJlbm90ZXNRdWVyeUZvck5vdGVzKHF1ZXJ5LCBtZSk7XG5cblx0XHRpZiAocHMuaW5jbHVkZU15UmVub3RlcyA9PT0gZmFsc2UpIHtcblx0XHRcdHF1ZXJ5LmFuZFdoZXJlKG5ldyBCcmFja2V0cyhxYiA9PiB7XG5cdFx0XHRcdHFiLm9yV2hlcmUoJ25vdGUudXNlcklkICE9IDptZUlkJywgeyBtZUlkOiBtZS5pZCB9KTtcblx0XHRcdFx0cWIub3JXaGVyZSgnbm90ZS5yZW5vdGVJZCBJUyBOVUxMJyk7XG5cdFx0XHRcdHFiLm9yV2hlcmUoJ25vdGUudGV4dCBJUyBOT1QgTlVMTCcpO1xuXHRcdFx0XHRxYi5vcldoZXJlKCdub3RlLmZpbGVJZHMgIT0gXFwne31cXCcnKTtcblx0XHRcdFx0cWIub3JXaGVyZSgnMCA8IChTRUxFQ1QgQ09VTlQoKikgRlJPTSBwb2xsIFdIRVJFIHBvbGwuXCJub3RlSWRcIiA9IG5vdGUuaWQpJyk7XG5cdFx0XHR9KSk7XG5cdFx0fVxuXG5cdFx0aWYgKHBzLmluY2x1ZGVSZW5vdGVkTXlOb3RlcyA9PT0gZmFsc2UpIHtcblx0XHRcdHF1ZXJ5LmFuZFdoZXJlKG5ldyBCcmFja2V0cyhxYiA9PiB7XG5cdFx0XHRcdHFiLm9yV2hlcmUoJ25vdGUucmVub3RlVXNlcklkICE9IDptZUlkJywgeyBtZUlkOiBtZS5pZCB9KTtcblx0XHRcdFx0cWIub3JXaGVyZSgnbm90ZS5yZW5vdGVJZCBJUyBOVUxMJyk7XG5cdFx0XHRcdHFiLm9yV2hlcmUoJ25vdGUudGV4dCBJUyBOT1QgTlVMTCcpO1xuXHRcdFx0XHRxYi5vcldoZXJlKCdub3RlLmZpbGVJZHMgIT0gXFwne31cXCcnKTtcblx0XHRcdFx0cWIub3JXaGVyZSgnMCA8IChTRUxFQ1QgQ09VTlQoKikgRlJPTSBwb2xsIFdIRVJFIHBvbGwuXCJub3RlSWRcIiA9IG5vdGUuaWQpJyk7XG5cdFx0XHR9KSk7XG5cdFx0fVxuXG5cdFx0aWYgKHBzLmluY2x1ZGVMb2NhbFJlbm90ZXMgPT09IGZhbHNlKSB7XG5cdFx0XHRxdWVyeS5hbmRXaGVyZShuZXcgQnJhY2tldHMocWIgPT4ge1xuXHRcdFx0XHRxYi5vcldoZXJlKCdub3RlLnJlbm90ZVVzZXJIb3N0IElTIE5PVCBOVUxMJyk7XG5cdFx0XHRcdHFiLm9yV2hlcmUoJ25vdGUucmVub3RlSWQgSVMgTlVMTCcpO1xuXHRcdFx0XHRxYi5vcldoZXJlKCdub3RlLnRleHQgSVMgTk9UIE5VTEwnKTtcblx0XHRcdFx0cWIub3JXaGVyZSgnbm90ZS5maWxlSWRzICE9IFxcJ3t9XFwnJyk7XG5cdFx0XHRcdHFiLm9yV2hlcmUoJzAgPCAoU0VMRUNUIENPVU5UKCopIEZST00gcG9sbCBXSEVSRSBwb2xsLlwibm90ZUlkXCIgPSBub3RlLmlkKScpO1xuXHRcdFx0fSkpO1xuXHRcdH1cblxuXHRcdGlmIChwcy53aXRoRmlsZXMpIHtcblx0XHRcdHF1ZXJ5LmFuZFdoZXJlKCdub3RlLmZpbGVJZHMgIT0gXFwne31cXCcnKTtcblx0XHR9XG5cblx0XHRpZiAocHMud2l0aFJlbm90ZXMgPT09IGZhbHNlKSB7XG5cdFx0XHRxdWVyeS5hbmRXaGVyZShuZXcgQnJhY2tldHMocWIgPT4ge1xuXHRcdFx0XHRxYi5vcldoZXJlKCdub3RlLnJlbm90ZUlkIElTIE5VTEwnKTtcblx0XHRcdFx0cWIub3JXaGVyZShuZXcgQnJhY2tldHMocWIgPT4ge1xuXHRcdFx0XHRcdHFiLm9yV2hlcmUoJ25vdGUudGV4dCBJUyBOT1QgTlVMTCcpO1xuXHRcdFx0XHRcdHFiLm9yV2hlcmUoJ25vdGUuZmlsZUlkcyAhPSBcXCd7fVxcJycpO1xuXHRcdFx0XHRcdHFiLm9yV2hlcmUoJzAgPCAoU0VMRUNUIENPVU5UKCopIEZST00gcG9sbCBXSEVSRSBwb2xsLlwibm90ZUlkXCIgPSBub3RlLmlkKScpO1xuXHRcdFx0XHR9KSk7XG5cdFx0XHR9KSk7XG5cdFx0fVxuXHRcdC8vI2VuZHJlZ2lvblxuXG5cdFx0cmV0dXJuIGF3YWl0IHF1ZXJ5LmxpbWl0KHBzLmxpbWl0KS5nZXRNYW55KCk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJCcmFja2V0cyIsIkluamVjdCIsIkluamVjdGFibGUiLCJFbmRwb2ludCIsIlF1ZXJ5U2VydmljZSIsIkFjdGl2ZVVzZXJzQ2hhcnQiLCJOb3RlRW50aXR5U2VydmljZSIsIkRJIiwiSWRTZXJ2aWNlIiwiQ2FjaGVTZXJ2aWNlIiwiVXNlckZvbGxvd2luZ1NlcnZpY2UiLCJGYW5vdXRUaW1lbGluZUVuZHBvaW50U2VydmljZSIsIkNoYW5uZWxNdXRpbmdTZXJ2aWNlIiwiQ2hhbm5lbEZvbGxvd2luZ1NlcnZpY2UiLCJtZXRhIiwidGFncyIsInJlcXVpcmVDcmVkZW50aWFsIiwia2luZCIsInJlcyIsInR5cGUiLCJvcHRpb25hbCIsIm51bGxhYmxlIiwiaXRlbXMiLCJyZWYiLCJwYXJhbURlZiIsInByb3BlcnRpZXMiLCJsaW1pdCIsIm1pbmltdW0iLCJtYXhpbXVtIiwiZGVmYXVsdCIsInNpbmNlSWQiLCJmb3JtYXQiLCJ1bnRpbElkIiwic2luY2VEYXRlIiwidW50aWxEYXRlIiwiYWxsb3dQYXJ0aWFsIiwiaW5jbHVkZU15UmVub3RlcyIsImluY2x1ZGVSZW5vdGVkTXlOb3RlcyIsImluY2x1ZGVMb2NhbFJlbm90ZXMiLCJ3aXRoRmlsZXMiLCJ3aXRoUmVub3RlcyIsInJlcXVpcmVkIiwic2VydmVyU2V0dGluZ3MiLCJub3Rlc1JlcG9zaXRvcnkiLCJub3RlRW50aXR5U2VydmljZSIsImFjdGl2ZVVzZXJzQ2hhcnQiLCJpZFNlcnZpY2UiLCJjYWNoZVNlcnZpY2UiLCJmYW5vdXRUaW1lbGluZUVuZHBvaW50U2VydmljZSIsInVzZXJGb2xsb3dpbmdTZXJ2aWNlIiwiY2hhbm5lbE11dGluZ1NlcnZpY2UiLCJjaGFubmVsRm9sbG93aW5nU2VydmljZSIsInF1ZXJ5U2VydmljZSIsInBzIiwibWUiLCJnZW4iLCJlbmFibGVGYW5vdXRUaW1lbGluZSIsInRpbWVsaW5lIiwiZ2V0RnJvbURiIiwicHJvY2VzcyIsIm5leHRUaWNrIiwicmVhZCIsInBhY2tNYW55IiwiZm9sbG93aW5ncyIsIlByb21pc2UiLCJhbGwiLCJ1c2VyRm9sbG93aW5nc0NhY2hlIiwiZmV0Y2giLCJpZCIsInVzZURiRmFsbGJhY2siLCJlbmFibGVGYW5vdXRUaW1lbGluZURiRmFsbGJhY2siLCJyZWRpc1RpbWVsaW5lcyIsImFsd2F5c0luY2x1ZGVNeU5vdGVzIiwiZXhjbHVkZVB1cmVSZW5vdGVzIiwibm90ZUZpbHRlciIsIm5vdGUiLCJyZXBseSIsInZpc2liaWxpdHkiLCJPYmplY3QiLCJoYXNPd24iLCJ1c2VySWQiLCJkYkZhbGxiYWNrIiwiZm9sbG93ZWVzIiwiZ2V0Rm9sbG93ZWVzIiwibXV0aW5nQ2hhbm5lbElkcyIsImxpc3QiLCJyZXF1ZXN0VXNlcklkIiwiaWRPbmx5IiwidGhlbiIsIngiLCJtYXAiLCJmb2xsb3dpbmdDaGFubmVsSWRzIiwiZmlsdGVyIiwiaW5jbHVkZXMiLCJxdWVyeSIsIm1ha2VQYWdpbmF0aW9uUXVlcnkiLCJjcmVhdGVRdWVyeUJ1aWxkZXIiLCJpbm5lckpvaW5BbmRTZWxlY3QiLCJsZWZ0Sm9pbkFuZFNlbGVjdCIsImxlbmd0aCIsIm1lT3JGb2xsb3dlZUlkcyIsImYiLCJmb2xsb3dlZUlkIiwiYW5kV2hlcmUiLCJxYiIsIndoZXJlIiwicWIyIiwib3JXaGVyZSIsIm1lSWQiLCJnZW5lcmF0ZVZpc2liaWxpdHlRdWVyeSIsImdlbmVyYXRlQmFzZU5vdGVGaWx0ZXJpbmdRdWVyeSIsImdlbmVyYXRlTXV0ZWRVc2VyUmVub3Rlc1F1ZXJ5Rm9yTm90ZXMiLCJnZXRNYW55Il0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLFFBQVEsUUFBUSxVQUFVO0FBQ25DLFNBQVNDLE1BQU0sRUFBRUMsVUFBVSxRQUFRLGlCQUFpQjtBQUVwRCxTQUFTQyxRQUFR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