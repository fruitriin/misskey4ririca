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
import { DI } from "../../../../di-symbols.js";
import { CacheService } from "../../../../core/CacheService.js";
import { IdService } from "../../../../core/IdService.js";
import { QueryService } from "../../../../core/QueryService.js";
import { FanoutTimelineEndpointService } from "../../../../core/FanoutTimelineEndpointService.js";
import { ApiError } from "../../error.js";
import { ChannelMutingService } from "../../../../core/ChannelMutingService.js";
export const meta = {
    tags: [
        'users',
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
        noSuchUser: {
            message: 'No such user.',
            code: 'NO_SUCH_USER',
            id: '27e494ba-2ac2-48e8-893b-10d4d8c2387b'
        },
        bothWithRepliesAndWithFiles: {
            message: 'Specifying both withReplies and withFiles is not supported',
            code: 'BOTH_WITH_REPLIES_AND_WITH_FILES',
            id: '91c8cb9f-36ed-46e7-9ca2-7df96ed6e222'
        },
        signinRequired: {
            message: 'Signin required.',
            code: 'SIGNIN_REQUIRED',
            id: 'd1588a9e-4b4d-4c07-807f-16f1486577a2'
        }
    }
};
export const paramDef = {
    type: 'object',
    properties: {
        userId: {
            type: 'string',
            format: 'misskey:id'
        },
        withReplies: {
            type: 'boolean',
            default: false
        },
        withRenotes: {
            type: 'boolean',
            default: true
        },
        withChannelNotes: {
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
        allowPartial: {
            type: 'boolean',
            default: false
        },
        withFiles: {
            type: 'boolean',
            default: false
        }
    },
    required: [
        'userId'
    ]
};
export default class _class extends Endpoint {
    serverSettings;
    notesRepository;
    noteEntityService;
    queryService;
    cacheService;
    idService;
    fanoutTimelineEndpointService;
    channelMutingService;
    constructor(serverSettings, notesRepository, noteEntityService, queryService, cacheService, idService, fanoutTimelineEndpointService, channelMutingService){
        super(meta, paramDef, async (ps, me)=>{
            const untilId = ps.untilId ?? (ps.untilDate ? this.idService.gen(ps.untilDate) : null);
            const sinceId = ps.sinceId ?? (ps.sinceDate ? this.idService.gen(ps.sinceDate) : null);
            const isSelf = me && me.id === ps.userId;
            if (ps.withReplies && ps.withFiles) throw new ApiError(meta.errors.bothWithRepliesAndWithFiles);
            // early return if me is blocked by requesting user
            if (me != null) {
                const userIdsWhoBlockingMe = await this.cacheService.userBlockedCache.fetch(me.id);
                if (userIdsWhoBlockingMe.has(ps.userId)) {
                    return [];
                }
            }
            if (!this.serverSettings.enableFanoutTimeline) {
                const timeline = await this.getFromDb({
                    untilId,
                    sinceId,
                    limit: ps.limit,
                    userId: ps.userId,
                    withChannelNotes: ps.withChannelNotes,
                    withFiles: ps.withFiles,
                    withRenotes: ps.withRenotes
                }, me);
                return await this.noteEntityService.packMany(timeline, me);
            }
            const redisTimelines = [
                ps.withFiles ? `userTimelineWithFiles:${ps.userId}` : `userTimeline:${ps.userId}`
            ];
            if (ps.withReplies) redisTimelines.push(`userTimelineWithReplies:${ps.userId}`);
            if (ps.withChannelNotes) redisTimelines.push(`userTimelineWithChannel:${ps.userId}`);
            const isFollowing = me && Object.hasOwn(await this.cacheService.userFollowingsCache.fetch(me.id), ps.userId);
            const timeline = await this.fanoutTimelineEndpointService.timeline({
                untilId,
                sinceId,
                limit: ps.limit,
                allowPartial: ps.allowPartial,
                me,
                redisTimelines,
                useDbFallback: true,
                ignoreAuthorFromMute: true,
                ignoreAuthorFromInstanceBlock: true,
                ignoreAuthorFromUserSuspension: true,
                excludeReplies: ps.withChannelNotes && !ps.withReplies,
                excludeNoFiles: ps.withChannelNotes && ps.withFiles,
                excludePureRenotes: !ps.withRenotes,
                noteFilter: (note)=>{
                    if (note.channel?.isSensitive && !isSelf) return false;
                    if (note.visibility === 'specified' && (!me || me.id !== note.userId && !note.visibleUserIds.some((v)=>v === me.id))) return false;
                    if (note.visibility === 'followers' && !isFollowing && !isSelf) return false;
                    return true;
                },
                dbFallback: async (untilId, sinceId, limit)=>await this.getFromDb({
                        untilId,
                        sinceId,
                        limit,
                        userId: ps.userId,
                        withChannelNotes: ps.withChannelNotes,
                        withFiles: ps.withFiles,
                        withRenotes: ps.withRenotes
                    }, me)
            });
            return timeline;
        }), this.serverSettings = serverSettings, this.notesRepository = notesRepository, this.noteEntityService = noteEntityService, this.queryService = queryService, this.cacheService = cacheService, this.idService = idService, this.fanoutTimelineEndpointService = fanoutTimelineEndpointService, this.channelMutingService = channelMutingService;
    }
    async getFromDb(ps, me) {
        const mutingChannelIds = me ? await this.channelMutingService.list({
            requestUserId: me.id
        }, {
            idOnly: true
        }).then((x)=>x.map((x)=>x.id)) : [];
        const isSelf = me && me.id === ps.userId;
        const query = this.queryService.makePaginationQuery(this.notesRepository.createQueryBuilder('note'), ps.sinceId, ps.untilId).andWhere('note.userId = :userId', {
            userId: ps.userId
        }).innerJoinAndSelect('note.user', 'user').leftJoinAndSelect('note.reply', 'reply').leftJoinAndSelect('note.renote', 'renote').leftJoinAndSelect('note.channel', 'channel').leftJoinAndSelect('reply.user', 'replyUser').leftJoinAndSelect('renote.user', 'renoteUser');
        if (ps.withChannelNotes) {
            query.andWhere(new Brackets((qb)=>{
                if (mutingChannelIds.length > 0) {
                    qb.andWhere(new Brackets((qb2)=>{
                        qb2.orWhere('note.channelId IS NULL');
                        qb2.orWhere('note.channelId NOT IN (:...mutingChannelIds)', {
                            mutingChannelIds
                        });
                    }));
                }
                if (!isSelf) {
                    qb.andWhere(new Brackets((qb2)=>{
                        qb2.orWhere('note.channelId IS NULL');
                        qb2.orWhere('channel.isSensitive = false');
                    }));
                }
            }));
        } else {
            query.andWhere('note.channelId IS NULL');
        }
        // -- ミュートされたチャンネルのリノート対策
        if (mutingChannelIds.length > 0) {
            query.andWhere(new Brackets((qb)=>{
                qb.orWhere('note.renoteChannelId IS NULL');
                qb.orWhere('note.renoteChannelId NOT IN (:...mutingChannelIds)', {
                    mutingChannelIds
                });
            }));
        }
        this.queryService.generateVisibilityQuery(query, me);
        this.queryService.generateBaseNoteFilteringQuery(query, me, {
            excludeAuthor: true,
            excludeUserFromMute: ps.userId
        });
        if (ps.withFiles) {
            query.andWhere('note.fileIds != \'{}\'');
        }
        if (ps.withRenotes === false) {
            query.andWhere(new Brackets((qb)=>{
                qb.orWhere('note.userId != :userId', {
                    userId: ps.userId
                });
                qb.orWhere('note.renoteId IS NULL');
                qb.orWhere('note.text IS NOT NULL');
                qb.orWhere('note.fileIds != \'{}\'');
                qb.orWhere('0 < (SELECT COUNT(*) FROM poll WHERE poll."noteId" = note.id)');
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
        typeof QueryService === "undefined" ? Object : QueryService,
        typeof CacheService === "undefined" ? Object : CacheService,
        typeof IdService === "undefined" ? Object : IdService,
        typeof FanoutTimelineEndpointService === "undefined" ? Object : FanoutTimelineEndpointService,
        typeof ChannelMutingService === "undefined" ? Object : ChannelMutingService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy91c2Vycy9ub3Rlcy50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgQnJhY2tldHMgfSBmcm9tICd0eXBlb3JtJztcbmltcG9ydCB7IEluamVjdCwgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB0eXBlIHsgTWlNZXRhLCBOb3Rlc1JlcG9zaXRvcnkgfSBmcm9tICdAL21vZGVscy9fLmpzJztcbmltcG9ydCB7IEVuZHBvaW50IH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL2VuZHBvaW50LWJhc2UuanMnO1xuaW1wb3J0IHsgTm90ZUVudGl0eVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvZW50aXRpZXMvTm90ZUVudGl0eVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuaW1wb3J0IHsgQ2FjaGVTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL0NhY2hlU2VydmljZS5qcyc7XG5pbXBvcnQgeyBJZFNlcnZpY2UgfSBmcm9tICdAL2NvcmUvSWRTZXJ2aWNlLmpzJztcbmltcG9ydCB7IFF1ZXJ5U2VydmljZSB9IGZyb20gJ0AvY29yZS9RdWVyeVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgTWlMb2NhbFVzZXIgfSBmcm9tICdAL21vZGVscy9Vc2VyLmpzJztcbmltcG9ydCB7IEZhbm91dFRpbWVsaW5lRW5kcG9pbnRTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL0Zhbm91dFRpbWVsaW5lRW5kcG9pbnRTZXJ2aWNlLmpzJztcbmltcG9ydCB7IEZhbm91dFRpbWVsaW5lTmFtZSB9IGZyb20gJ0AvY29yZS9GYW5vdXRUaW1lbGluZVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgQXBpRXJyb3IgfSBmcm9tICdAL3NlcnZlci9hcGkvZXJyb3IuanMnO1xuaW1wb3J0IHsgQ2hhbm5lbE11dGluZ1NlcnZpY2UgfSBmcm9tICdAL2NvcmUvQ2hhbm5lbE11dGluZ1NlcnZpY2UuanMnO1xuXG5leHBvcnQgY29uc3QgbWV0YSA9IHtcblx0dGFnczogWyd1c2VycycsICdub3RlcyddLFxuXG5cdHJlczoge1xuXHRcdHR5cGU6ICdhcnJheScsXG5cdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0aXRlbXM6IHtcblx0XHRcdHR5cGU6ICdvYmplY3QnLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRyZWY6ICdOb3RlJyxcblx0XHR9LFxuXHR9LFxuXG5cdGVycm9yczoge1xuXHRcdG5vU3VjaFVzZXI6IHtcblx0XHRcdG1lc3NhZ2U6ICdObyBzdWNoIHVzZXIuJyxcblx0XHRcdGNvZGU6ICdOT19TVUNIX1VTRVInLFxuXHRcdFx0aWQ6ICcyN2U0OTRiYS0yYWMyLTQ4ZTgtODkzYi0xMGQ0ZDhjMjM4N2InLFxuXHRcdH0sXG5cblx0XHRib3RoV2l0aFJlcGxpZXNBbmRXaXRoRmlsZXM6IHtcblx0XHRcdG1lc3NhZ2U6ICdTcGVjaWZ5aW5nIGJvdGggd2l0aFJlcGxpZXMgYW5kIHdpdGhGaWxlcyBpcyBub3Qgc3VwcG9ydGVkJyxcblx0XHRcdGNvZGU6ICdCT1RIX1dJVEhfUkVQTElFU19BTkRfV0lUSF9GSUxFUycsXG5cdFx0XHRpZDogJzkxYzhjYjlmLTM2ZWQtNDZlNy05Y2EyLTdkZjk2ZWQ2ZTIyMicsXG5cdFx0fSxcblxuXHRcdHNpZ25pblJlcXVpcmVkOiB7XG5cdFx0XHRtZXNzYWdlOiAnU2lnbmluIHJlcXVpcmVkLicsXG5cdFx0XHRjb2RlOiAnU0lHTklOX1JFUVVJUkVEJyxcblx0XHRcdGlkOiAnZDE1ODhhOWUtNGI0ZC00YzA3LTgwN2YtMTZmMTQ4NjU3N2EyJyxcblx0XHR9LFxuXHR9LFxufSBhcyBjb25zdDtcblxuZXhwb3J0IGNvbnN0IHBhcmFtRGVmID0ge1xuXHR0eXBlOiAnb2JqZWN0Jyxcblx0cHJvcGVydGllczoge1xuXHRcdHVzZXJJZDogeyB0eXBlOiAnc3RyaW5nJywgZm9ybWF0OiAnbWlzc2tleTppZCcgfSxcblx0XHR3aXRoUmVwbGllczogeyB0eXBlOiAnYm9vbGVhbicsIGRlZmF1bHQ6IGZhbHNlIH0sXG5cdFx0d2l0aFJlbm90ZXM6IHsgdHlwZTogJ2Jvb2xlYW4nLCBkZWZhdWx0OiB0cnVlIH0sXG5cdFx0d2l0aENoYW5uZWxOb3RlczogeyB0eXBlOiAnYm9vbGVhbicsIGRlZmF1bHQ6IGZhbHNlIH0sXG5cdFx0bGltaXQ6IHsgdHlwZTogJ2ludGVnZXInLCBtaW5pbXVtOiAxLCBtYXhpbXVtOiAxMDAsIGRlZmF1bHQ6IDEwIH0sXG5cdFx0c2luY2VJZDogeyB0eXBlOiAnc3RyaW5nJywgZm9ybWF0OiAnbWlzc2tleTppZCcgfSxcblx0XHR1bnRpbElkOiB7IHR5cGU6ICdzdHJpbmcnLCBmb3JtYXQ6ICdtaXNza2V5OmlkJyB9LFxuXHRcdHNpbmNlRGF0ZTogeyB0eXBlOiAnaW50ZWdlcicgfSxcblx0XHR1bnRpbERhdGU6IHsgdHlwZTogJ2ludGVnZXInIH0sXG5cdFx0YWxsb3dQYXJ0aWFsOiB7IHR5cGU6ICdib29sZWFuJywgZGVmYXVsdDogZmFsc2UgfSwgLy8gdHJ1ZSBpcyByZWNvbW1lbmRlZCBidXQgZm9yIGNvbXBhdGliaWxpdHkgZmFsc2UgYnkgZGVmYXVsdFxuXHRcdHdpdGhGaWxlczogeyB0eXBlOiAnYm9vbGVhbicsIGRlZmF1bHQ6IGZhbHNlIH0sXG5cdH0sXG5cdHJlcXVpcmVkOiBbJ3VzZXJJZCddLFxufSBhcyBjb25zdDtcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGRlZmF1bHQgY2xhc3MgZXh0ZW5kcyBFbmRwb2ludDx0eXBlb2YgbWV0YSwgdHlwZW9mIHBhcmFtRGVmPiB7IC8vIGVzbGludC1kaXNhYmxlLWxpbmUgaW1wb3J0L25vLWRlZmF1bHQtZXhwb3J0XG5cdGNvbnN0cnVjdG9yKFxuXHRcdEBJbmplY3QoREkubWV0YSlcblx0XHRwcml2YXRlIHNlcnZlclNldHRpbmdzOiBNaU1ldGEsXG5cblx0XHRASW5qZWN0KERJLm5vdGVzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIG5vdGVzUmVwb3NpdG9yeTogTm90ZXNSZXBvc2l0b3J5LFxuXHRcdHByaXZhdGUgbm90ZUVudGl0eVNlcnZpY2U6IE5vdGVFbnRpdHlTZXJ2aWNlLFxuXHRcdHByaXZhdGUgcXVlcnlTZXJ2aWNlOiBRdWVyeVNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBjYWNoZVNlcnZpY2U6IENhY2hlU2VydmljZSxcblx0XHRwcml2YXRlIGlkU2VydmljZTogSWRTZXJ2aWNlLFxuXHRcdHByaXZhdGUgZmFub3V0VGltZWxpbmVFbmRwb2ludFNlcnZpY2U6IEZhbm91dFRpbWVsaW5lRW5kcG9pbnRTZXJ2aWNlLFxuXHRcdHByaXZhdGUgY2hhbm5lbE11dGluZ1NlcnZpY2U6IENoYW5uZWxNdXRpbmdTZXJ2aWNlLFxuXHQpIHtcblx0XHRzdXBlcihtZXRhLCBwYXJhbURlZiwgYXN5bmMgKHBzLCBtZSkgPT4ge1xuXHRcdFx0Y29uc3QgdW50aWxJZCA9IHBzLnVudGlsSWQgPz8gKHBzLnVudGlsRGF0ZSA/IHRoaXMuaWRTZXJ2aWNlLmdlbihwcy51bnRpbERhdGUhKSA6IG51bGwpO1xuXHRcdFx0Y29uc3Qgc2luY2VJZCA9IHBzLnNpbmNlSWQgPz8gKHBzLnNpbmNlRGF0ZSA/IHRoaXMuaWRTZXJ2aWNlLmdlbihwcy5zaW5jZURhdGUhKSA6IG51bGwpO1xuXHRcdFx0Y29uc3QgaXNTZWxmID0gbWUgJiYgKG1lLmlkID09PSBwcy51c2VySWQpO1xuXG5cdFx0XHRpZiAocHMud2l0aFJlcGxpZXMgJiYgcHMud2l0aEZpbGVzKSB0aHJvdyBuZXcgQXBpRXJyb3IobWV0YS5lcnJvcnMuYm90aFdpdGhSZXBsaWVzQW5kV2l0aEZpbGVzKTtcblxuXHRcdFx0Ly8gZWFybHkgcmV0dXJuIGlmIG1lIGlzIGJsb2NrZWQgYnkgcmVxdWVzdGluZyB1c2VyXG5cdFx0XHRpZiAobWUgIT0gbnVsbCkge1xuXHRcdFx0XHRjb25zdCB1c2VySWRzV2hvQmxvY2tpbmdNZSA9IGF3YWl0IHRoaXMuY2FjaGVTZXJ2aWNlLnVzZXJCbG9ja2VkQ2FjaGUuZmV0Y2gobWUuaWQpO1xuXHRcdFx0XHRpZiAodXNlcklkc1dob0Jsb2NraW5nTWUuaGFzKHBzLnVzZXJJZCkpIHtcblx0XHRcdFx0XHRyZXR1cm4gW107XG5cdFx0XHRcdH1cblx0XHRcdH1cblxuXHRcdFx0aWYgKCF0aGlzLnNlcnZlclNldHRpbmdzLmVuYWJsZUZhbm91dFRpbWVsaW5lKSB7XG5cdFx0XHRcdGNvbnN0IHRpbWVsaW5lID0gYXdhaXQgdGhpcy5nZXRGcm9tRGIoe1xuXHRcdFx0XHRcdHVudGlsSWQsXG5cdFx0XHRcdFx0c2luY2VJZCxcblx0XHRcdFx0XHRsaW1pdDogcHMubGltaXQsXG5cdFx0XHRcdFx0dXNlcklkOiBwcy51c2VySWQsXG5cdFx0XHRcdFx0d2l0aENoYW5uZWxOb3RlczogcHMud2l0aENoYW5uZWxOb3Rlcyxcblx0XHRcdFx0XHR3aXRoRmlsZXM6IHBzLndpdGhGaWxlcyxcblx0XHRcdFx0XHR3aXRoUmVub3RlczogcHMud2l0aFJlbm90ZXMsXG5cdFx0XHRcdH0sIG1lKTtcblxuXHRcdFx0XHRyZXR1cm4gYXdhaXQgdGhpcy5ub3RlRW50aXR5U2VydmljZS5wYWNrTWFueSh0aW1lbGluZSwgbWUpO1xuXHRcdFx0fVxuXG5cdFx0XHRjb25zdCByZWRpc1RpbWVsaW5lczogRmFub3V0VGltZWxpbmVOYW1lW10gPSBbcHMud2l0aEZpbGVzID8gYHVzZXJUaW1lbGluZVdpdGhGaWxlczoke3BzLnVzZXJJZH1gIDogYHVzZXJUaW1lbGluZToke3BzLnVzZXJJZH1gXTtcblxuXHRcdFx0aWYgKHBzLndpdGhSZXBsaWVzKSByZWRpc1RpbWVsaW5lcy5wdXNoKGB1c2VyVGltZWxpbmVXaXRoUmVwbGllczoke3BzLnVzZXJJZH1gKTtcblx0XHRcdGlmIChwcy53aXRoQ2hhbm5lbE5vdGVzKSByZWRpc1RpbWVsaW5lcy5wdXNoKGB1c2VyVGltZWxpbmVXaXRoQ2hhbm5lbDoke3BzLnVzZXJJZH1gKTtcblxuXHRcdFx0Y29uc3QgaXNGb2xsb3dpbmcgPSBtZSAmJiBPYmplY3QuaGFzT3duKGF3YWl0IHRoaXMuY2FjaGVTZXJ2aWNlLnVzZXJGb2xsb3dpbmdzQ2FjaGUuZmV0Y2gobWUuaWQpLCBwcy51c2VySWQpO1xuXG5cdFx0XHRjb25zdCB0aW1lbGluZSA9IGF3YWl0IHRoaXMuZmFub3V0VGltZWxpbmVFbmRwb2ludFNlcnZpY2UudGltZWxpbmUoe1xuXHRcdFx0XHR1bnRpbElkLFxuXHRcdFx0XHRzaW5jZUlkLFxuXHRcdFx0XHRsaW1pdDogcHMubGltaXQsXG5cdFx0XHRcdGFsbG93UGFydGlhbDogcHMuYWxsb3dQYXJ0aWFsLFxuXHRcdFx0XHRtZSxcblx0XHRcdFx0cmVkaXNUaW1lbGluZXMsXG5cdFx0XHRcdHVzZURiRmFsbGJhY2s6IHRydWUsXG5cdFx0XHRcdGlnbm9yZUF1dGhvckZyb21NdXRlOiB0cnVlLFxuXHRcdFx0XHRpZ25vcmVBdXRob3JGcm9tSW5zdGFuY2VCbG9jazogdHJ1ZSxcblx0XHRcdFx0aWdub3JlQXV0aG9yRnJvbVVzZXJTdXNwZW5zaW9uOiB0cnVlLFxuXHRcdFx0XHRleGNsdWRlUmVwbGllczogcHMud2l0aENoYW5uZWxOb3RlcyAmJiAhcHMud2l0aFJlcGxpZXMsIC8vIHVzZXJUaW1lbGluZVdpdGhDaGFubmVsIG1heSBpbmNsdWRlIHJlcGxpZXNcblx0XHRcdFx0ZXhjbHVkZU5vRmlsZXM6IHBzLndpdGhDaGFubmVsTm90ZXMgJiYgcHMud2l0aEZpbGVzLCAvLyB1c2VyVGltZWxpbmVXaXRoQ2hhbm5lbCBtYXkgaW5jbHVkZSBub3RlcyB3aXRob3V0IGZpbGVzXG5cdFx0XHRcdGV4Y2x1ZGVQdXJlUmVub3RlczogIXBzLndpdGhSZW5vdGVzLFxuXHRcdFx0XHRub3RlRmlsdGVyOiBub3RlID0+IHtcblx0XHRcdFx0XHRpZiAobm90ZS5jaGFubmVsPy5pc1NlbnNpdGl2ZSAmJiAhaXNTZWxmKSByZXR1cm4gZmFsc2U7XG5cdFx0XHRcdFx0aWYgKG5vdGUudmlzaWJpbGl0eSA9PT0gJ3NwZWNpZmllZCcgJiYgKCFtZSB8fCAobWUuaWQgIT09IG5vdGUudXNlcklkICYmICFub3RlLnZpc2libGVVc2VySWRzLnNvbWUodiA9PiB2ID09PSBtZS5pZCkpKSkgcmV0dXJuIGZhbHNlO1xuXHRcdFx0XHRcdGlmIChub3RlLnZpc2liaWxpdHkgPT09ICdmb2xsb3dlcnMnICYmICFpc0ZvbGxvd2luZyAmJiAhaXNTZWxmKSByZXR1cm4gZmFsc2U7XG5cblx0XHRcdFx0XHRyZXR1cm4gdHJ1ZTtcblx0XHRcdFx0fSxcblx0XHRcdFx0ZGJGYWxsYmFjazogYXN5bmMgKHVudGlsSWQsIHNpbmNlSWQsIGxpbWl0KSA9PiBhd2FpdCB0aGlzLmdldEZyb21EYih7XG5cdFx0XHRcdFx0dW50aWxJZCxcblx0XHRcdFx0XHRzaW5jZUlkLFxuXHRcdFx0XHRcdGxpbWl0LFxuXHRcdFx0XHRcdHVzZXJJZDogcHMudXNlcklkLFxuXHRcdFx0XHRcdHdpdGhDaGFubmVsTm90ZXM6IHBzLndpdGhDaGFubmVsTm90ZXMsXG5cdFx0XHRcdFx0d2l0aEZpbGVzOiBwcy53aXRoRmlsZXMsXG5cdFx0XHRcdFx0d2l0aFJlbm90ZXM6IHBzLndpdGhSZW5vdGVzLFxuXHRcdFx0XHR9LCBtZSksXG5cdFx0XHR9KTtcblxuXHRcdFx0cmV0dXJuIHRpbWVsaW5lO1xuXHRcdH0pO1xuXHR9XG5cblx0cHJpdmF0ZSBhc3luYyBnZXRGcm9tRGIocHM6IHtcblx0XHR1bnRpbElkOiBzdHJpbmcgfCBudWxsLFxuXHRcdHNpbmNlSWQ6IHN0cmluZyB8IG51bGwsXG5cdFx0bGltaXQ6IG51bWJlcixcblx0XHR1c2VySWQ6IHN0cmluZyxcblx0XHR3aXRoQ2hhbm5lbE5vdGVzOiBib29sZWFuLFxuXHRcdHdpdGhGaWxlczogYm9vbGVhbixcblx0XHR3aXRoUmVub3RlczogYm9vbGVhbixcblx0fSwgbWU6IE1pTG9jYWxVc2VyIHwgbnVsbCkge1xuXHRcdGNvbnN0IG11dGluZ0NoYW5uZWxJZHMgPSBtZVxuXHRcdFx0PyBhd2FpdCB0aGlzLmNoYW5uZWxNdXRpbmdTZXJ2aWNlXG5cdFx0XHRcdC5saXN0KHsgcmVxdWVzdFVzZXJJZDogbWUuaWQgfSwgeyBpZE9ubHk6IHRydWUgfSlcblx0XHRcdFx0LnRoZW4oeCA9PiB4Lm1hcCh4ID0+IHguaWQpKVxuXHRcdFx0OiBbXTtcblx0XHRjb25zdCBpc1NlbGYgPSBtZSAmJiAobWUuaWQgPT09IHBzLnVzZXJJZCk7XG5cblx0XHRjb25zdCBxdWVyeSA9IHRoaXMucXVlcnlTZXJ2aWNlLm1ha2VQYWdpbmF0aW9uUXVlcnkodGhpcy5ub3Rlc1JlcG9zaXRvcnkuY3JlYXRlUXVlcnlCdWlsZGVyKCdub3RlJyksIHBzLnNpbmNlSWQsIHBzLnVudGlsSWQpXG5cdFx0XHQuYW5kV2hlcmUoJ25vdGUudXNlcklkID0gOnVzZXJJZCcsIHsgdXNlcklkOiBwcy51c2VySWQgfSlcblx0XHRcdC5pbm5lckpvaW5BbmRTZWxlY3QoJ25vdGUudXNlcicsICd1c2VyJylcblx0XHRcdC5sZWZ0Sm9pbkFuZFNlbGVjdCgnbm90ZS5yZXBseScsICdyZXBseScpXG5cdFx0XHQubGVmdEpvaW5BbmRTZWxlY3QoJ25vdGUucmVub3RlJywgJ3Jlbm90ZScpXG5cdFx0XHQubGVmdEpvaW5BbmRTZWxlY3QoJ25vdGUuY2hhbm5lbCcsICdjaGFubmVsJylcblx0XHRcdC5sZWZ0Sm9pbkFuZFNlbGVjdCgncmVwbHkudXNlcicsICdyZXBseVVzZXInKVxuXHRcdFx0LmxlZnRKb2luQW5kU2VsZWN0KCdyZW5vdGUudXNlcicsICdyZW5vdGVVc2VyJyk7XG5cblx0XHRpZiAocHMud2l0aENoYW5uZWxOb3Rlcykge1xuXHRcdFx0cXVlcnkuYW5kV2hlcmUobmV3IEJyYWNrZXRzKHFiID0+IHtcblx0XHRcdFx0aWYgKG11dGluZ0NoYW5uZWxJZHMubGVuZ3RoID4gMCkge1xuXHRcdFx0XHRcdHFiLmFuZFdoZXJlKG5ldyBCcmFja2V0cyhxYjIgPT4ge1xuXHRcdFx0XHRcdFx0cWIyLm9yV2hlcmUoJ25vdGUuY2hhbm5lbElkIElTIE5VTEwnKTtcblx0XHRcdFx0XHRcdHFiMi5vcldoZXJlKCdub3RlLmNoYW5uZWxJZCBOT1QgSU4gKDouLi5tdXRpbmdDaGFubmVsSWRzKScsIHsgbXV0aW5nQ2hhbm5lbElkcyB9KTtcblx0XHRcdFx0XHR9KSk7XG5cdFx0XHRcdH1cblxuXHRcdFx0XHRpZiAoIWlzU2VsZikge1xuXHRcdFx0XHRcdHFiLmFuZFdoZXJlKG5ldyBCcmFja2V0cyhxYjIgPT4ge1xuXHRcdFx0XHRcdFx0cWIyLm9yV2hlcmUoJ25vdGUuY2hhbm5lbElkIElTIE5VTEwnKTtcblx0XHRcdFx0XHRcdHFiMi5vcldoZXJlKCdjaGFubmVsLmlzU2Vuc2l0aXZlID0gZmFsc2UnKTtcblx0XHRcdFx0XHR9KSk7XG5cdFx0XHRcdH1cblx0XHRcdH0pKTtcblx0XHR9IGVsc2Uge1xuXHRcdFx0cXVlcnkuYW5kV2hlcmUoJ25vdGUuY2hhbm5lbElkIElTIE5VTEwnKTtcblx0XHR9XG5cblx0XHQvLyAtLSDjg5/jg6Xjg7zjg4jjgZXjgozjgZ/jg4Hjg6Pjg7Pjg43jg6vjga7jg6rjg47jg7zjg4jlr77nrZZcblx0XHRpZiAobXV0aW5nQ2hhbm5lbElkcy5sZW5ndGggPiAwKSB7XG5cdFx0XHRxdWVyeS5hbmRXaGVyZShuZXcgQnJhY2tldHMocWIgPT4ge1xuXHRcdFx0XHRxYi5vcldoZXJlKCdub3RlLnJlbm90ZUNoYW5uZWxJZCBJUyBOVUxMJyk7XG5cdFx0XHRcdHFiLm9yV2hlcmUoJ25vdGUucmVub3RlQ2hhbm5lbElkIE5PVCBJTiAoOi4uLm11dGluZ0NoYW5uZWxJZHMpJywgeyBtdXRpbmdDaGFubmVsSWRzIH0pO1xuXHRcdFx0fSkpO1xuXHRcdH1cblxuXHRcdHRoaXMucXVlcnlTZXJ2aWNlLmdlbmVyYXRlVmlzaWJpbGl0eVF1ZXJ5KHF1ZXJ5LCBtZSk7XG5cdFx0dGhpcy5xdWVyeVNlcnZpY2UuZ2VuZXJhdGVCYXNlTm90ZUZpbHRlcmluZ1F1ZXJ5KHF1ZXJ5LCBtZSwge1xuXHRcdFx0ZXhjbHVkZUF1dGhvcjogdHJ1ZSxcblx0XHRcdGV4Y2x1ZGVVc2VyRnJvbU11dGU6IHBzLnVzZXJJZCxcblx0XHR9KTtcblxuXHRcdGlmIChwcy53aXRoRmlsZXMpIHtcblx0XHRcdHF1ZXJ5LmFuZFdoZXJlKCdub3RlLmZpbGVJZHMgIT0gXFwne31cXCcnKTtcblx0XHR9XG5cblx0XHRpZiAocHMud2l0aFJlbm90ZXMgPT09IGZhbHNlKSB7XG5cdFx0XHRxdWVyeS5hbmRXaGVyZShuZXcgQnJhY2tldHMocWIgPT4ge1xuXHRcdFx0XHRxYi5vcldoZXJlKCdub3RlLnVzZXJJZCAhPSA6dXNlcklkJywgeyB1c2VySWQ6IHBzLnVzZXJJZCB9KTtcblx0XHRcdFx0cWIub3JXaGVyZSgnbm90ZS5yZW5vdGVJZCBJUyBOVUxMJyk7XG5cdFx0XHRcdHFiLm9yV2hlcmUoJ25vdGUudGV4dCBJUyBOT1QgTlVMTCcpO1xuXHRcdFx0XHRxYi5vcldoZXJlKCdub3RlLmZpbGVJZHMgIT0gXFwne31cXCcnKTtcblx0XHRcdFx0cWIub3JXaGVyZSgnMCA8IChTRUxFQ1QgQ09VTlQoKikgRlJPTSBwb2xsIFdIRVJFIHBvbGwuXCJub3RlSWRcIiA9IG5vdGUuaWQpJyk7XG5cdFx0XHR9KSk7XG5cdFx0fVxuXG5cdFx0cmV0dXJuIGF3YWl0IHF1ZXJ5LmxpbWl0KHBzLmxpbWl0KS5nZXRNYW55KCk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJCcmFja2V0cyIsIkluamVjdCIsIkluamVjdGFibGUiLCJFbmRwb2ludCIsIk5vdGVFbnRpdHlTZXJ2aWNlIiwiREkiLCJDYWNoZVNlcnZpY2UiLCJJZFNlcnZpY2UiLCJRdWVyeVNlcnZpY2UiLCJGYW5vdXRUaW1lbGluZUVuZHBvaW50U2VydmljZSIsIkFwaUVycm9yIiwiQ2hhbm5lbE11dGluZ1NlcnZpY2UiLCJtZXRhIiwidGFncyIsInJlcyIsInR5cGUiLCJvcHRpb25hbCIsIm51bGxhYmxlIiwiaXRlbXMiLCJyZWYiLCJlcnJvcnMiLCJub1N1Y2hVc2VyIiwibWVzc2FnZSIsImNvZGUiLCJpZCIsImJvdGhXaXRoUmVwbGllc0FuZFdpdGhGaWxlcyIsInNpZ25pblJlcXVpcmVkIiwicGFyYW1EZWYiLCJwcm9wZXJ0aWVzIiwidXNlcklkIiwiZm9ybWF0Iiwid2l0aFJlcGxpZXMiLCJkZWZhdWx0Iiwid2l0aFJlbm90ZXMiLCJ3aXRoQ2hhbm5lbE5vdGVzIiwibGltaXQiLCJtaW5pbXVtIiwibWF4aW11bSIsInNpbmNlSWQiLCJ1bnRpbElkIiwic2luY2VEYXRlIiwidW50aWxEYXRlIiwiYWxsb3dQYXJ0aWFsIiwid2l0aEZpbGVzIiwicmVxdWlyZWQiLCJzZXJ2ZXJTZXR0aW5ncyIsIm5vdGVzUmVwb3NpdG9yeSIsIm5vdGVFbnRpdHlTZXJ2aWNlIiwicXVlcnlTZXJ2aWNlIiwiY2FjaGVTZXJ2aWNlIiwiaWRTZXJ2aWNlIiwiZmFub3V0VGltZWxpbmVFbmRwb2ludFNlcnZpY2UiLCJjaGFubmVsTXV0aW5nU2VydmljZSIsInBzIiwibWUiLCJnZW4iLCJpc1NlbGYiLCJ1c2VySWRzV2hvQmxvY2tpbmdNZSIsInVzZXJCbG9ja2VkQ2FjaGUiLCJmZXRjaCIsImhhcyIsImVuYWJsZUZhbm91dFRpbWVsaW5lIiwidGltZWxpbmUiLCJnZXRGcm9tRGIiLCJwYWNrTWFueSIsInJlZGlzVGltZWxpbmVzIiwicHVzaCIsImlzRm9sbG93aW5nIiwiT2JqZWN0IiwiaGFzT3duIiwidXNlckZvbGxvd2luZ3NDYWNoZSIsInVzZURiRmFsbGJhY2siLCJpZ25vcmVBdXRob3JGcm9tTXV0ZSIsImlnbm9yZUF1dGhvckZyb21JbnN0YW5jZUJsb2NrIiwiaWdub3JlQXV0aG9yRnJvbVVzZXJTdXNwZW5zaW9uIiwiZXhjbHVkZVJlcGxpZXMiLCJleGNsdWRlTm9GaWxlcyIsImV4Y2x1ZGVQdXJlUmVub3RlcyIsIm5vdGVGaWx0ZXIiLCJub3RlIiwiY2hhbm5lbCIsImlzU2Vuc2l0aXZlIiwidmlzaWJpbGl0eSIsInZpc2libGVVc2VySWRzIiwic29tZSIsInYiLCJkYkZhbGxiYWNrIiwibXV0aW5nQ2hhbm5lbElkcyIsImxpc3QiLCJyZXF1ZXN0VXNlcklkIiwiaWRPbmx5IiwidGhlbiIsIngiLCJtYXAiLCJxdWVyeSIsIm1ha2VQYWdpbmF0aW9uUXVlcnkiLCJjcmVhdGVRdWVyeUJ1aWxkZXIiLCJhbmRXaGVyZSIsImlubmVySm9pbkFuZFNlbGVjdCIsImxlZnRKb2luQW5kU2VsZWN0IiwicWIiLCJsZW5ndGgiLCJxYjIiLCJvcldoZXJlIiwiZ2VuZXJhdGVWaXNpYmlsaXR5UXVlcnkiLCJnZW5lcmF0ZUJhc2VOb3RlRmlsdGVyaW5nUXVlcnkiLCJleGNsdWRlQXV0aG9yIiwiZXhjbHVkZVVzZXJGcm9tTXV0ZSIsImdldE1hbnkiXSwibWFwcGluZ3MiOiI7Ozs7Ozs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBU0EsUUFBUSxRQUFRLFVBQVU7QUFDbkMsU0FBU0MsTUFBTSxFQUFFQyxVQUFVLFFBQVEsaUJBQWlCO0FBRXBELFNBQVNDLFFBQVEsUUFBUSx5QkFBZ0M7QUFDekQsU0FBU0MsaUJBQWlCLFFBQVEsaURBQXVDO0FBQ3pFLFNBQVNDLEVBQUUsUUFBUSw0QkFBa0I7QUFDckMsU0FBU0MsWUFBWSxRQUFRLG1DQUF5QjtBQUN0RCxTQUFTQyxTQUFTLFFBQVEsZ0NBQXNCO0FBQ2hELFNBQVNDLFlBQVksUUFBUSxtQ0FBeUI7QUFFdEQsU0FBU0MsNkJBQTZCLFFBQVEsb0RBQTBDO0FBRXhGLFNBQVNDLFFBQVEsUUFBUSxpQkFBd0I7QUFDakQsU0FBU0Msb0JBQW9CLFFBQVEsMkNBQWlDO0FBRXRFLE9BQU8sTUFBTUMsT0FBTztJQUNuQkMsTUFBTTtRQUFDO1FBQVM7S0FBUTtJQUV4QkMsS0FBSztRQUNKQyxNQUFNO1FBQ05DLFVBQVU7UUFBT0MsVUFBVTtRQUMzQkMsT0FBTztZQUNOSCxNQUFNO1lBQ05DLFVBQVU7WUFBT0MsVUFBVTtZQUMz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