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
import { DI } from "../di-symbols.js";
import { bindThis } from "../decorators.js";
import { IdService } from "./IdService.js";
export class QueryService {
    userProfilesRepository;
    followingsRepository;
    channelFollowingsRepository;
    blockingsRepository;
    noteThreadMutingsRepository;
    mutingsRepository;
    renoteMutingsRepository;
    meta;
    idService;
    constructor(userProfilesRepository, followingsRepository, channelFollowingsRepository, blockingsRepository, noteThreadMutingsRepository, mutingsRepository, renoteMutingsRepository, meta, idService){
        this.userProfilesRepository = userProfilesRepository;
        this.followingsRepository = followingsRepository;
        this.channelFollowingsRepository = channelFollowingsRepository;
        this.blockingsRepository = blockingsRepository;
        this.noteThreadMutingsRepository = noteThreadMutingsRepository;
        this.mutingsRepository = mutingsRepository;
        this.renoteMutingsRepository = renoteMutingsRepository;
        this.meta = meta;
        this.idService = idService;
    }
    makePaginationQuery(q, sinceId, untilId, sinceDate, untilDate, targetColumn = 'id') {
        if (sinceId && untilId) {
            q.andWhere(`${q.alias}.${targetColumn} > :sinceId`, {
                sinceId: sinceId
            });
            q.andWhere(`${q.alias}.${targetColumn} < :untilId`, {
                untilId: untilId
            });
            q.orderBy(`${q.alias}.${targetColumn}`, 'DESC');
        } else if (sinceId) {
            q.andWhere(`${q.alias}.${targetColumn} > :sinceId`, {
                sinceId: sinceId
            });
            q.orderBy(`${q.alias}.${targetColumn}`, 'ASC');
        } else if (untilId) {
            q.andWhere(`${q.alias}.${targetColumn} < :untilId`, {
                untilId: untilId
            });
            q.orderBy(`${q.alias}.${targetColumn}`, 'DESC');
        } else if (sinceDate && untilDate) {
            q.andWhere(`${q.alias}.${targetColumn} > :sinceId`, {
                sinceId: this.idService.gen(sinceDate)
            });
            q.andWhere(`${q.alias}.${targetColumn} < :untilId`, {
                untilId: this.idService.gen(untilDate)
            });
            q.orderBy(`${q.alias}.${targetColumn}`, 'DESC');
        } else if (sinceDate) {
            q.andWhere(`${q.alias}.${targetColumn} > :sinceId`, {
                sinceId: this.idService.gen(sinceDate)
            });
            q.orderBy(`${q.alias}.${targetColumn}`, 'ASC');
        } else if (untilDate) {
            q.andWhere(`${q.alias}.${targetColumn} < :untilId`, {
                untilId: this.idService.gen(untilDate)
            });
            q.orderBy(`${q.alias}.${targetColumn}`, 'DESC');
        } else {
            q.orderBy(`${q.alias}.${targetColumn}`, 'DESC');
        }
        return q;
    }
    /**
	 * ミュートやブロックのようにすべてのタイムラインで共通に使用するフィルターを定義します。
	 *
	 * 特別な事情がない限り、各タイムラインはこの関数を呼び出してフィルターを適用してください。
	 *
	 * Notes for future maintainers:
	 * 1) この関数で生成するクエリと同等の処理が FanoutTimelineEndpointService にあります。
	 *    この関数を変更した場合、FanoutTimelineEndpointService の方も変更する必要があります。
	 * 2) 以下のエンドポイントでは特別な事情があるため queryService のそれぞれの関数を呼び出しています。
	 *    この関数を変更した場合、以下のエンドポイントの方も変更する必要があることがあります。
	 *    - packages/backend/src/server/api/endpoints/clips/notes.ts
	 */ generateBaseNoteFilteringQuery(query, me, { excludeUserFromMute, excludeAuthor } = {}) {
        this.generateBlockedHostQueryForNote(query, excludeAuthor);
        this.generateSuspendedUserQueryForNote(query, excludeAuthor);
        if (me) {
            this.generateMutedUserQueryForNotes(query, me, {
                excludeUserFromMute
            });
            this.generateBlockedUserQueryForNotes(query, me);
            this.generateMutedUserQueryForNotes(query, me, {
                noteColumn: 'renote',
                excludeUserFromMute
            });
            this.generateBlockedUserQueryForNotes(query, me, {
                noteColumn: 'renote'
            });
        }
    }
    // ここでいうBlockedは被Blockedの意
    generateBlockedUserQueryForNotes(q, me, { noteColumn = 'note' } = {}) {
        const blockingQuery = this.blockingsRepository.createQueryBuilder('blocking').select('blocking.blockerId').where('blocking.blockeeId = :blockeeId', {
            blockeeId: me.id
        });
        // 投稿の作者にブロックされていない かつ
        // 投稿の返信先の作者にブロックされていない かつ
        // 投稿の引用元の作者にブロックされていない
        q.andWhere(new Brackets((qb)=>{
            qb.where(`${noteColumn}.userId IS NULL`).orWhere(`${noteColumn}.userId NOT IN (${blockingQuery.getQuery()})`);
        })).andWhere(new Brackets((qb)=>{
            qb.where(`${noteColumn}.replyUserId IS NULL`).orWhere(`${noteColumn}.replyUserId NOT IN (${blockingQuery.getQuery()})`);
        })).andWhere(new Brackets((qb)=>{
            qb.where(`${noteColumn}.renoteUserId IS NULL`).orWhere(`${noteColumn}.renoteUserId NOT IN (${blockingQuery.getQuery()})`);
        }));
        q.setParameters(blockingQuery.getParameters());
    }
    generateBlockQueryForUsers(q, me) {
        const blockingQuery = this.blockingsRepository.createQueryBuilder('blocking').select('blocking.blockeeId').where('blocking.blockerId = :blockerId', {
            blockerId: me.id
        });
        const blockedQuery = this.blockingsRepository.createQueryBuilder('blocking').select('blocking.blockerId').where('blocking.blockeeId = :blockeeId', {
            blockeeId: me.id
        });
        q.andWhere(`user.id NOT IN (${blockingQuery.getQuery()})`);
        q.setParameters(blockingQuery.getParameters());
        q.andWhere(`user.id NOT IN (${blockedQuery.getQuery()})`);
        q.setParameters(blockedQuery.getParameters());
    }
    generateMutedNoteThreadQuery(q, me) {
        const mutedQuery = this.noteThreadMutingsRepository.createQueryBuilder('threadMuted').select('threadMuted.threadId').where('threadMuted.userId = :userId', {
            userId: me.id
        });
        q.andWhere(`note.id NOT IN (${mutedQuery.getQuery()})`);
        q.andWhere(new Brackets((qb)=>{
            qb.where('note.threadId IS NULL').orWhere(`note.threadId NOT IN (${mutedQuery.getQuery()})`);
        }));
        q.setParameters(mutedQuery.getParameters());
    }
    generateMutedUserQueryForNotes(q, me, { excludeUserFromMute, noteColumn = 'note' } = {}) {
        const mutingQuery = this.mutingsRepository.createQueryBuilder('muting').select('muting.muteeId').where('muting.muterId = :muterId', {
            muterId: me.id
        });
        if (excludeUserFromMute) {
            mutingQuery.andWhere('muting.muteeId != :excludeId', {
                excludeId: excludeUserFromMute
            });
        }
        const mutingInstanceQuery = this.userProfilesRepository.createQueryBuilder('user_profile').select('user_profile.mutedInstances').where('user_profile.userId = :muterId', {
            muterId: me.id
        });
        // 投稿の作者をミュートしていない かつ
        // 投稿の返信先の作者をミュートしていない かつ
        // 投稿の引用元の作者をミュートしていない
        q.andWhere(new Brackets((qb)=>{
            qb.where(`${noteColumn}.userId IS NULL`).orWhere(`${noteColumn}.userId NOT IN (${mutingQuery.getQuery()})`);
        })).andWhere(new Brackets((qb)=>{
            qb.where(`${noteColumn}.replyUserId IS NULL`).orWhere(`${noteColumn}.replyUserId NOT IN (${mutingQuery.getQuery()})`);
        })).andWhere(new Brackets((qb)=>{
            qb.where(`${noteColumn}.renoteUserId IS NULL`).orWhere(`${noteColumn}.renoteUserId NOT IN (${mutingQuery.getQuery()})`);
        }))// mute instances
        .andWhere(new Brackets((qb)=>{
            qb.andWhere(`${noteColumn}.userHost IS NULL`).orWhere(`NOT ((${mutingInstanceQuery.getQuery()})::jsonb ? ${noteColumn}.userHost)`);
        })).andWhere(new Brackets((qb)=>{
            qb.where(`${noteColumn}.replyUserHost IS NULL`).orWhere(`NOT ((${mutingInstanceQuery.getQuery()})::jsonb ? ${noteColumn}.replyUserHost)`);
        })).andWhere(new Brackets((qb)=>{
            qb.where(`${noteColumn}.renoteUserHost IS NULL`).orWhere(`NOT ((${mutingInstanceQuery.getQuery()})::jsonb ? ${noteColumn}.renoteUserHost)`);
        }));
        q.setParameters(mutingQuery.getParameters());
        q.setParameters(mutingInstanceQuery.getParameters());
    }
    generateMutedUserQueryForUsers(q, me) {
        const mutingQuery = this.mutingsRepository.createQueryBuilder('muting').select('muting.muteeId').where('muting.muterId = :muterId', {
            muterId: me.id
        });
        q.andWhere(`user.id NOT IN (${mutingQuery.getQuery()})`);
        q.setParameters(mutingQuery.getParameters());
    }
    generateVisibilityQuery(q, me) {
        // This code must always be synchronized with the checks in NoteEntityService.isVisibleForMe and Stream abstract class Channel.isNoteVisibleForMe.
        if (me == null) {
            q.andWhere(new Brackets((qb)=>{
                qb.where('note.visibility = \'public\'').orWhere('note.visibility = \'home\'');
            }));
        } else {
            const followingQuery = this.followingsRepository.createQueryBuilder('following').select('following.followeeId').where('following.followerId = :meId');
            q.andWhere(new Brackets((qb)=>{
                qb// 公開投稿である
                .where(new Brackets((qb)=>{
                    qb.where('note.visibility = \'public\'').orWhere('note.visibility = \'home\'');
                }))// または 自分自身
                .orWhere('note.userId = :meId')// または 自分宛て
                .orWhere(':meIdAsList <@ note.visibleUserIds').orWhere(':meIdAsList <@ note.mentions').orWhere(new Brackets((qb)=>{
                    qb// または フォロワー宛ての投稿であり、
                    .where('note.visibility = \'followers\'').andWhere(new Brackets((qb)=>{
                        qb// 自分がフォロワーである
                        .where(`note.userId IN (${followingQuery.getQuery()})`)// または 自分の投稿へのリプライ
                        .orWhere('note.replyUserId = :meId');
                    }));
                }));
            }));
            q.setParameters({
                meId: me.id,
                meIdAsList: [
                    me.id
                ]
            });
        }
    }
    generateMutedUserRenotesQueryForNotes(q, me) {
        const mutingQuery = this.renoteMutingsRepository.createQueryBuilder('renote_muting').select('renote_muting.muteeId').where('renote_muting.muterId = :muterId', {
            muterId: me.id
        });
        q.andWhere(new Brackets((qb)=>{
            qb.where(new Brackets((qb)=>{
                qb.where('note.renoteId IS NOT NULL');
                qb.andWhere('note.text IS NULL');
                qb.andWhere(`note.userId NOT IN (${mutingQuery.getQuery()})`);
            })).orWhere('note.renoteId IS NULL').orWhere('note.text IS NOT NULL');
        }));
        q.setParameters(mutingQuery.getParameters());
    }
    generateBlockedHostQueryForNote(q, excludeAuthor) {
        let nonBlockedHostQuery;
        if (this.meta.blockedHosts.length === 0) {
            nonBlockedHostQuery = ()=>'1=1';
        } else {
            nonBlockedHostQuery = (match)=>`${match} NOT ILIKE ALL(ARRAY[:...blocked])`;
            q.setParameters({
                blocked: this.meta.blockedHosts.flatMap((x)=>[
                        x,
                        `%.${x}`
                    ])
            });
        }
        if (excludeAuthor) {
            const instanceSuspension = (user)=>new Brackets((qb)=>qb.where(`note.${user}Id IS NULL`) // no corresponding user
                    .orWhere(`note.userId = note.${user}Id`).orWhere(`note.${user}Host IS NULL`) // local
                    .orWhere(nonBlockedHostQuery(`note.${user}Host`)));
            q.andWhere(instanceSuspension('replyUser')).andWhere(instanceSuspension('renoteUser'));
        } else {
            const instanceSuspension = (user)=>new Brackets((qb)=>qb.where(`note.${user}Id IS NULL`) // no corresponding user
                    .orWhere(`note.${user}Host IS NULL`) // local
                    .orWhere(nonBlockedHostQuery(`note.${user}Host`)));
            q.andWhere(instanceSuspension('user')).andWhere(instanceSuspension('replyUser')).andWhere(instanceSuspension('renoteUser'));
        }
    }
    // Requirements: user replyUser renoteUser must be joined
    generateSuspendedUserQueryForNote(q, excludeAuthor) {
        if (excludeAuthor) {
            const brakets = (user)=>new Brackets((qb)=>qb.where(`${user}.id IS NULL`) // そもそもreplyやrenoteではない、もしくはleftjoinなどでuserが存在しなかった場合を考慮
                    .orWhere(`user.id = ${user}.id`).orWhere(`${user}.isSuspended = FALSE`));
            q.andWhere(brakets('replyUser')).andWhere(brakets('renoteUser'));
        } else {
            const brakets = (user)=>new Brackets((qb)=>qb.where(`${user}.id IS NULL`) // そもそもreplyやrenoteではない、もしくはleftjoinなどでuserが存在しなかった場合を考慮
                    .orWhere(`${user}.isSuspended = FALSE`));
            q.andWhere('user.isSuspended = FALSE').andWhere(brakets('replyUser')).andWhere(brakets('renoteUser'));
        }
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof SelectQueryBuilder === "undefined" ? Object : SelectQueryBuilder,
        Object,
        Object
    ]),
    _ts_metadata("design:returntype", void 0)
], QueryService.prototype, "generateBaseNoteFilteringQuery", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof SelectQueryBuilder === "undefined" ? Object : SelectQueryBuilder,
        Object,
        Object
    ]),
    _ts_metadata("design:returntype", void 0)
], QueryService.prototype, "generateBlockedUserQueryForNotes", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof SelectQueryBuilder === "undefined" ? Object : SelectQueryBuilder,
        Object
    ]),
    _ts_metadata("design:returntype", void 0)
], QueryService.prototype, "generateBlockQueryForUsers", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof SelectQueryBuilder === "undefined" ? Object : SelectQueryBuilder,
        Object
    ]),
    _ts_metadata("design:returntype", void 0)
], QueryService.prototype, "generateMutedNoteThreadQuery", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof SelectQueryBuilder === "undefined" ? Object : SelectQueryBuilder,
        Object,
        Object
    ]),
    _ts_metadata("design:returntype", void 0)
], QueryService.prototype, "generateMutedUserQueryForNotes", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof SelectQueryBuilder === "undefined" ? Object : SelectQueryBuilder,
        Object
    ]),
    _ts_metadata("design:returntype", void 0)
], QueryService.prototype, "generateMutedUserQueryForUsers", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof SelectQueryBuilder === "undefined" ? Object : SelectQueryBuilder,
        Object
    ]),
    _ts_metadata("design:returntype", void 0)
], QueryService.prototype, "generateVisibilityQuery", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof SelectQueryBuilder === "undefined" ? Object : SelectQueryBuilder,
        Object
    ]),
    _ts_metadata("design:returntype", void 0)
], QueryService.prototype, "generateMutedUserRenotesQueryForNotes", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof SelectQueryBuilder === "undefined" ? Object : SelectQueryBuilder,
        Boolean
    ]),
    _ts_metadata("design:returntype", void 0)
], QueryService.prototype, "generateBlockedHostQueryForNote", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof SelectQueryBuilder === "undefined" ? Object : SelectQueryBuilder,
        Boolean
    ]),
    _ts_metadata("design:returntype", void 0)
], QueryService.prototype, "generateSuspendedUserQueryForNote", null);
QueryService = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.userProfilesRepository)),
    _ts_param(1, Inject(DI.followingsRepository)),
    _ts_param(2, Inject(DI.channelFollowingsRepository)),
    _ts_param(3, Inject(DI.blockingsRepository)),
    _ts_param(4, Inject(DI.noteThreadMutingsRepository)),
    _ts_param(5, Inject(DI.mutingsRepository)),
    _ts_param(6, Inject(DI.renoteMutingsRepository)),
    _ts_param(7, Inject(DI.meta)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof UserProfilesRepository === "undefined" ? Object : UserProfilesRepository,
        typeof FollowingsRepository === "undefined" ? Object : FollowingsRepository,
        typeof ChannelFollowingsRepository === "undefined" ? Object : ChannelFollowingsRepository,
        typeof BlockingsRepository === "undefined" ? Object : BlockingsRepository,
        typeof NoteThreadMutingsRepository === "undefined" ? Object : NoteThreadMutingsRepository,
        typeof MutingsRepository === "undefined" ? Object : MutingsRepository,
        typeof RenoteMutingsRepository === "undefined" ? Object : RenoteMutingsRepository,
        typeof MiMeta === "undefined" ? Object : MiMeta,
        typeof IdService === "undefined" ? Object : IdService
    ])
], QueryService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9jb3JlL1F1ZXJ5U2VydmljZS50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0LCBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHsgQnJhY2tldHMsIE9iamVjdExpdGVyYWwgfSBmcm9tICd0eXBlb3JtJztcbmltcG9ydCB7IERJIH0gZnJvbSAnQC9kaS1zeW1ib2xzLmpzJztcbmltcG9ydCB0eXBlIHsgTWlVc2VyIH0gZnJvbSAnQC9tb2RlbHMvVXNlci5qcyc7XG5pbXBvcnQgdHlwZSB7IFVzZXJQcm9maWxlc1JlcG9zaXRvcnksIEZvbGxvd2luZ3NSZXBvc2l0b3J5LCBDaGFubmVsRm9sbG93aW5nc1JlcG9zaXRvcnksIEJsb2NraW5nc1JlcG9zaXRvcnksIE5vdGVUaHJlYWRNdXRpbmdzUmVwb3NpdG9yeSwgTXV0aW5nc1JlcG9zaXRvcnksIFJlbm90ZU11dGluZ3NSZXBvc2l0b3J5LCBNaU1ldGEgfSBmcm9tICdAL21vZGVscy9fLmpzJztcbmltcG9ydCB7IGJpbmRUaGlzIH0gZnJvbSAnQC9kZWNvcmF0b3JzLmpzJztcbmltcG9ydCB7IElkU2VydmljZSB9IGZyb20gJ0AvY29yZS9JZFNlcnZpY2UuanMnO1xuaW1wb3J0IHR5cGUgeyBTZWxlY3RRdWVyeUJ1aWxkZXIgfSBmcm9tICd0eXBlb3JtJztcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGNsYXNzIFF1ZXJ5U2VydmljZSB7XG5cdGNvbnN0cnVjdG9yKFxuXHRcdEBJbmplY3QoREkudXNlclByb2ZpbGVzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIHVzZXJQcm9maWxlc1JlcG9zaXRvcnk6IFVzZXJQcm9maWxlc1JlcG9zaXRvcnksXG5cblx0XHRASW5qZWN0KERJLmZvbGxvd2luZ3NSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgZm9sbG93aW5nc1JlcG9zaXRvcnk6IEZvbGxvd2luZ3NSZXBvc2l0b3J5LFxuXG5cdFx0QEluamVjdChESS5jaGFubmVsRm9sbG93aW5nc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSBjaGFubmVsRm9sbG93aW5nc1JlcG9zaXRvcnk6IENoYW5uZWxGb2xsb3dpbmdzUmVwb3NpdG9yeSxcblxuXHRcdEBJbmplY3QoREkuYmxvY2tpbmdzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIGJsb2NraW5nc1JlcG9zaXRvcnk6IEJsb2NraW5nc1JlcG9zaXRvcnksXG5cblx0XHRASW5qZWN0KERJLm5vdGVUaHJlYWRNdXRpbmdzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIG5vdGVUaHJlYWRNdXRpbmdzUmVwb3NpdG9yeTogTm90ZVRocmVhZE11dGluZ3NSZXBvc2l0b3J5LFxuXG5cdFx0QEluamVjdChESS5tdXRpbmdzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIG11dGluZ3NSZXBvc2l0b3J5OiBNdXRpbmdzUmVwb3NpdG9yeSxcblxuXHRcdEBJbmplY3QoREkucmVub3RlTXV0aW5nc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSByZW5vdGVNdXRpbmdzUmVwb3NpdG9yeTogUmVub3RlTXV0aW5nc1JlcG9zaXRvcnksXG5cblx0XHRASW5qZWN0KERJLm1ldGEpXG5cdFx0cHJpdmF0ZSBtZXRhOiBNaU1ldGEsXG5cblx0XHRwcml2YXRlIGlkU2VydmljZTogSWRTZXJ2aWNlLFxuXHQpIHtcblx0fVxuXG5cdHB1YmxpYyBtYWtlUGFnaW5hdGlvblF1ZXJ5PFQgZXh0ZW5kcyBPYmplY3RMaXRlcmFsPihcblx0XHRxOiBTZWxlY3RRdWVyeUJ1aWxkZXI8VD4sXG5cdFx0c2luY2VJZD86IHN0cmluZyB8IG51bGwsXG5cdFx0dW50aWxJZD86IHN0cmluZyB8IG51bGwsXG5cdFx0c2luY2VEYXRlPzogbnVtYmVyIHwgbnVsbCxcblx0XHR1bnRpbERhdGU/OiBudW1iZXIgfCBudWxsLFxuXHRcdHRhcmdldENvbHVtbiA9ICdpZCcsXG5cdCk6IFNlbGVjdFF1ZXJ5QnVpbGRlcjxUPiB7XG5cdFx0aWYgKHNpbmNlSWQgJiYgdW50aWxJZCkge1xuXHRcdFx0cS5hbmRXaGVyZShgJHtxLmFsaWFzfS4ke3RhcmdldENvbHVtbn0gPiA6c2luY2VJZGAsIHsgc2luY2VJZDogc2luY2VJZCB9KTtcblx0XHRcdHEuYW5kV2hlcmUoYCR7cS5hbGlhc30uJHt0YXJnZXRDb2x1bW59IDwgOnVudGlsSWRgLCB7IHVudGlsSWQ6IHVudGlsSWQgfSk7XG5cdFx0XHRxLm9yZGVyQnkoYCR7cS5hbGlhc30uJHt0YXJnZXRDb2x1bW59YCwgJ0RFU0MnKTtcblx0XHR9IGVsc2UgaWYgKHNpbmNlSWQpIHtcblx0XHRcdHEuYW5kV2hlcmUoYCR7cS5hbGlhc30uJHt0YXJnZXRDb2x1bW59ID4gOnNpbmNlSWRgLCB7IHNpbmNlSWQ6IHNpbmNlSWQgfSk7XG5cdFx0XHRxLm9yZGVyQnkoYCR7cS5hbGlhc30uJHt0YXJnZXRDb2x1bW59YCwgJ0FTQycpO1xuXHRcdH0gZWxzZSBpZiAodW50aWxJZCkge1xuXHRcdFx0cS5hbmRXaGVyZShgJHtxLmFsaWFzfS4ke3RhcmdldENvbHVtbn0gPCA6dW50aWxJZGAsIHsgdW50aWxJZDogdW50aWxJZCB9KTtcblx0XHRcdHEub3JkZXJCeShgJHtxLmFsaWFzfS4ke3RhcmdldENvbHVtbn1gLCAnREVTQycpO1xuXHRcdH0gZWxzZSBpZiAoc2luY2VEYXRlICYmIHVudGlsRGF0ZSkge1xuXHRcdFx0cS5hbmRXaGVyZShgJHtxLmFsaWFzfS4ke3RhcmdldENvbHVtbn0gPiA6c2luY2VJZGAsIHsgc2luY2VJZDogdGhpcy5pZFNlcnZpY2UuZ2VuKHNpbmNlRGF0ZSkgfSk7XG5cdFx0XHRxLmFuZFdoZXJlKGAke3EuYWxpYXN9LiR7dGFyZ2V0Q29sdW1ufSA8IDp1bnRpbElkYCwgeyB1bnRpbElkOiB0aGlzLmlkU2VydmljZS5nZW4odW50aWxEYXRlKSB9KTtcblx0XHRcdHEub3JkZXJCeShgJHtxLmFsaWFzfS4ke3RhcmdldENvbHVtbn1gLCAnREVTQycpO1xuXHRcdH0gZWxzZSBpZiAoc2luY2VEYXRlKSB7XG5cdFx0XHRxLmFuZFdoZXJlKGAke3EuYWxpYXN9LiR7dGFyZ2V0Q29sdW1ufSA+IDpzaW5jZUlkYCwgeyBzaW5jZUlkOiB0aGlzLmlkU2VydmljZS5nZW4oc2luY2VEYXRlKSB9KTtcblx0XHRcdHEub3JkZXJCeShgJHtxLmFsaWFzfS4ke3RhcmdldENvbHVtbn1gLCAnQVNDJyk7XG5cdFx0fSBlbHNlIGlmICh1bnRpbERhdGUpIHtcblx0XHRcdHEuYW5kV2hlcmUoYCR7cS5hbGlhc30uJHt0YXJnZXRDb2x1bW59IDwgOnVudGlsSWRgLCB7IHVudGlsSWQ6IHRoaXMuaWRTZXJ2aWNlLmdlbih1bnRpbERhdGUpIH0pO1xuXHRcdFx0cS5vcmRlckJ5KGAke3EuYWxpYXN9LiR7dGFyZ2V0Q29sdW1ufWAsICdERVNDJyk7XG5cdFx0fSBlbHNlIHtcblx0XHRcdHEub3JkZXJCeShgJHtxLmFsaWFzfS4ke3RhcmdldENvbHVtbn1gLCAnREVTQycpO1xuXHRcdH1cblx0XHRyZXR1cm4gcTtcblx0fVxuXG5cdC8qKlxuXHQgKiDjg5/jg6Xjg7zjg4jjgoTjg5bjg63jg4Pjgq/jga7jgojjgYbjgavjgZnjgbnjgabjga7jgr/jgqTjg6Djg6njgqTjg7PjgaflhbHpgJrjgavkvb/nlKjjgZnjgovjg5XjgqPjg6vjgr/jg7zjgpLlrprnvqnjgZfjgb7jgZnjgIJcblx0ICpcblx0ICog54m55Yil44Gq5LqL5oOF44GM44Gq44GE6ZmQ44KK44CB5ZCE44K/44Kk44Og44Op44Kk44Oz44Gv44GT44Gu6Zai5pWw44KS5ZG844Gz5Ye644GX44Gm44OV44Kj44Or44K/44O844KS6YGp55So44GX44Gm44GP44Gg44GV44GE44CCXG5cdCAqXG5cdCAqIE5vdGVzIGZvciBmdXR1cmUgbWFpbnRhaW5lcnM6XG5cdCAqIDEpIOOBk+OBrumWouaVsOOBp+eUn+aIkOOBmeOCi+OCr+OCqOODquOBqOWQjOetieOBruWHpueQhuOBjCBGYW5vdXRUaW1lbGluZUVuZHBvaW50U2VydmljZSDjgavjgYLjgorjgb7jgZnjgIJcblx0ICogICAg44GT44Gu6Zai5pWw44KS5aSJ5pu044GX44Gf5aC05ZCI44CBRmFub3V0VGltZWxpbmVFbmRwb2ludFNlcnZpY2Ug44Gu5pa544KC5aSJ5pu044GZ44KL5b+F6KaB44GM44GC44KK44G+44GZ44CCXG5cdCAqIDIpIOS7peS4i+OBruOCqOODs+ODieODneOCpOODs+ODiOOBp+OBr+eJueWIpeOBquS6i+aDheOBjOOBguOCi+OBn+OCgSBxdWVyeVNlcnZpY2Ug44Gu44Gd44KM44Ge44KM44Gu6Zai5pWw44KS5ZG844Gz5Ye644GX44Gm44GE44G+44GZ44CCXG5cdCAqICAgIOOBk+OBrumWouaVsOOCkuWkieabtOOBl+OBn+WgtOWQiOOAgeS7peS4i+OBruOCqOODs+ODieODneOCpOODs+ODiOOBruaWueOCguWkieabtOOBmeOCi+W/heimgeOBjOOBguOCi+OBk+OBqOOBjOOBguOCiuOBvuOBmeOAglxuXHQgKiAgICAtIHBhY2thZ2VzL2JhY2tlbmQvc3JjL3NlcnZlci9hcGkvZW5kcG9pbnRzL2NsaXBzL25vdGVzLnRzXG5cdCAqL1xuXHRAYmluZFRoaXNcblx0cHVibGljIGdlbmVyYXRlQmFzZU5vdGVGaWx0ZXJpbmdRdWVyeShcblx0XHRxdWVyeTogU2VsZWN0UXVlcnlCdWlsZGVyPGFueT4sXG5cdFx0bWU6IHsgaWQ6IE1pVXNlclsnaWQnXSB9IHwgbnVsbCxcblx0XHR7XG5cdFx0XHRleGNsdWRlVXNlckZyb21NdXRlLFxuXHRcdFx0ZXhjbHVkZUF1dGhvcixcblx0XHR9OiB7XG5cdFx0XHRleGNsdWRlVXNlckZyb21NdXRlPzogTWlVc2VyWydpZCddLFxuXHRcdFx0ZXhjbHVkZUF1dGhvcj86IGJvb2xlYW4sXG5cdFx0fSA9IHt9LFxuXHQpOiB2b2lkIHtcblx0XHR0aGlzLmdlbmVyYXRlQmxvY2tlZEhvc3RRdWVyeUZvck5vdGUocXVlcnksIGV4Y2x1ZGVBdXRob3IpO1xuXHRcdHRoaXMuZ2VuZXJhdGVTdXNwZW5kZWRVc2VyUXVlcnlGb3JOb3RlKHF1ZXJ5LCBleGNsdWRlQXV0aG9yKTtcblx0XHRpZiAobWUpIHtcblx0XHRcdHRoaXMuZ2VuZXJhdGVNdXRlZFVzZXJRdWVyeUZvck5vdGVzKHF1ZXJ5LCBtZSwgeyBleGNsdWRlVXNlckZyb21NdXRlIH0pO1xuXHRcdFx0dGhpcy5nZW5lcmF0ZUJsb2NrZWRVc2VyUXVlcnlGb3JOb3RlcyhxdWVyeSwgbWUpO1xuXHRcdFx0dGhpcy5nZW5lcmF0ZU11dGVkVXNlclF1ZXJ5Rm9yTm90ZXMocXVlcnksIG1lLCB7IG5vdGVDb2x1bW46ICdyZW5vdGUnLCBleGNsdWRlVXNlckZyb21NdXRlIH0pO1xuXHRcdFx0dGhpcy5nZW5lcmF0ZUJsb2NrZWRVc2VyUXVlcnlGb3JOb3RlcyhxdWVyeSwgbWUsIHsgbm90ZUNvbHVtbjogJ3Jlbm90ZScgfSk7XG5cdFx0fVxuXHR9XG5cblx0Ly8g44GT44GT44Gn44GE44GGQmxvY2tlZOOBr+iiq0Jsb2NrZWTjga7mhI9cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBnZW5lcmF0ZUJsb2NrZWRVc2VyUXVlcnlGb3JOb3Rlcyhcblx0XHRxOiBTZWxlY3RRdWVyeUJ1aWxkZXI8YW55Pixcblx0XHRtZTogeyBpZDogTWlVc2VyWydpZCddIH0sXG5cdFx0e1xuXHRcdFx0bm90ZUNvbHVtbiA9ICdub3RlJyxcblx0XHR9OiB7XG5cdFx0XHRub3RlQ29sdW1uPzogc3RyaW5nLFxuXHRcdH0gPSB7fSxcblx0KTogdm9pZCB7XG5cdFx0Y29uc3QgYmxvY2tpbmdRdWVyeSA9IHRoaXMuYmxvY2tpbmdzUmVwb3NpdG9yeS5jcmVhdGVRdWVyeUJ1aWxkZXIoJ2Jsb2NraW5nJylcblx0XHRcdC5zZWxlY3QoJ2Jsb2NraW5nLmJsb2NrZXJJZCcpXG5cdFx0XHQud2hlcmUoJ2Jsb2NraW5nLmJsb2NrZWVJZCA9IDpibG9ja2VlSWQnLCB7IGJsb2NrZWVJZDogbWUuaWQgfSk7XG5cblx0XHQvLyDmipXnqL/jga7kvZzogIXjgavjg5bjg63jg4Pjgq/jgZXjgozjgabjgYTjgarjgYQg44GL44GkXG5cdFx0Ly8g5oqV56i/44Gu6L+U5L+h5YWI44Gu5L2c6ICF44Gr44OW44Ot44OD44Kv44GV44KM44Gm44GE44Gq44GEIOOBi+OBpFxuXHRcdC8vIOaKleeov+OBruW8leeUqOWFg+OBruS9nOiAheOBq+ODluODreODg+OCr+OBleOCjOOBpuOBhOOBquOBhFxuXHRcdHFcblx0XHRcdC5hbmRXaGVyZShuZXcgQnJhY2tldHMocWIgPT4ge1xuXHRcdFx0XHRxYlxuXHRcdFx0XHRcdC53aGVyZShgJHtub3RlQ29sdW1ufS51c2VySWQgSVMgTlVMTGApXG5cdFx0XHRcdFx0Lm9yV2hlcmUoYCR7bm90ZUNvbHVtbn0udXNlcklkIE5PVCBJTiAoJHsgYmxvY2tpbmdRdWVyeS5nZXRRdWVyeSgpIH0pYCk7XG5cdFx0XHR9KSlcblx0XHRcdC5hbmRXaGVyZShuZXcgQnJhY2tldHMocWIgPT4ge1xuXHRcdFx0XHRxYlxuXHRcdFx0XHRcdC53aGVyZShgJHtub3RlQ29sdW1ufS5yZXBseVVzZXJJZCBJUyBOVUxMYClcblx0XHRcdFx0XHQub3JXaGVyZShgJHtub3RlQ29sdW1ufS5yZXBseVVzZXJJZCBOT1QgSU4gKCR7IGJsb2NraW5nUXVlcnkuZ2V0UXVlcnkoKSB9KWApO1xuXHRcdFx0fSkpXG5cdFx0XHQuYW5kV2hlcmUobmV3IEJyYWNrZXRzKHFiID0+IHtcblx0XHRcdFx0cWJcblx0XHRcdFx0XHQud2hlcmUoYCR7bm90ZUNvbHVtbn0ucmVub3RlVXNlcklkIElTIE5VTExgKVxuXHRcdFx0XHRcdC5vcldoZXJlKGAke25vdGVDb2x1bW59LnJlbm90ZVVzZXJJZCBOT1QgSU4gKCR7IGJsb2NraW5nUXVlcnkuZ2V0UXVlcnkoKSB9KWApO1xuXHRcdFx0fSkpO1xuXG5cdFx0cS5zZXRQYXJhbWV0ZXJzKGJsb2NraW5nUXVlcnkuZ2V0UGFyYW1ldGVycygpKTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgZ2VuZXJhdGVCbG9ja1F1ZXJ5Rm9yVXNlcnMocTogU2VsZWN0UXVlcnlCdWlsZGVyPGFueT4sIG1lOiB7IGlkOiBNaVVzZXJbJ2lkJ10gfSk6IHZvaWQge1xuXHRcdGNvbnN0IGJsb2NraW5nUXVlcnkgPSB0aGlzLmJsb2NraW5nc1JlcG9zaXRvcnkuY3JlYXRlUXVlcnlCdWlsZGVyKCdibG9ja2luZycpXG5cdFx0XHQuc2VsZWN0KCdibG9ja2luZy5ibG9ja2VlSWQnKVxuXHRcdFx0LndoZXJlKCdibG9ja2luZy5ibG9ja2VySWQgPSA6YmxvY2tlcklkJywgeyBibG9ja2VySWQ6IG1lLmlkIH0pO1xuXG5cdFx0Y29uc3QgYmxvY2tlZFF1ZXJ5ID0gdGhpcy5ibG9ja2luZ3NSZXBvc2l0b3J5LmNyZWF0ZVF1ZXJ5QnVpbGRlcignYmxvY2tpbmcnKVxuXHRcdFx0LnNlbGVjdCgnYmxvY2tpbmcuYmxvY2tlcklkJylcblx0XHRcdC53aGVyZSgnYmxvY2tpbmcuYmxvY2tlZUlkID0gOmJsb2NrZWVJZCcsIHsgYmxvY2tlZUlkOiBtZS5pZCB9KTtcblxuXHRcdHEuYW5kV2hlcmUoYHVzZXIuaWQgTk9UIElOICgkeyBibG9ja2luZ1F1ZXJ5LmdldFF1ZXJ5KCkgfSlgKTtcblx0XHRxLnNldFBhcmFtZXRlcnMoYmxvY2tpbmdRdWVyeS5nZXRQYXJhbWV0ZXJzKCkpO1xuXG5cdFx0cS5hbmRXaGVyZShgdXNlci5pZCBOT1QgSU4gKCR7IGJsb2NrZWRRdWVyeS5nZXRRdWVyeSgpIH0pYCk7XG5cdFx0cS5zZXRQYXJhbWV0ZXJzKGJsb2NrZWRRdWVyeS5nZXRQYXJhbWV0ZXJzKCkpO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBnZW5lcmF0ZU11dGVkTm90ZVRocmVhZFF1ZXJ5KHE6IFNlbGVjdFF1ZXJ5QnVpbGRlcjxhbnk+LCBtZTogeyBpZDogTWlVc2VyWydpZCddIH0pOiB2b2lkIHtcblx0XHRjb25zdCBtdXRlZFF1ZXJ5ID0gdGhpcy5ub3RlVGhyZWFkTXV0aW5nc1JlcG9zaXRvcnkuY3JlYXRlUXVlcnlCdWlsZGVyKCd0aHJlYWRNdXRlZCcpXG5cdFx0XHQuc2VsZWN0KCd0aHJlYWRNdXRlZC50aHJlYWRJZCcpXG5cdFx0XHQud2hlcmUoJ3RocmVhZE11dGVkLnVzZXJJZCA9IDp1c2VySWQnLCB7IHVzZXJJZDogbWUuaWQgfSk7XG5cblx0XHRxLmFuZFdoZXJlKGBub3RlLmlkIE5PVCBJTiAoJHsgbXV0ZWRRdWVyeS5nZXRRdWVyeSgpIH0pYCk7XG5cdFx0cS5hbmRXaGVyZShuZXcgQnJhY2tldHMocWIgPT4ge1xuXHRcdFx0cWJcblx0XHRcdFx0LndoZXJlKCdub3RlLnRocmVhZElkIElTIE5VTEwnKVxuXHRcdFx0XHQub3JXaGVyZShgbm90ZS50aHJlYWRJZCBOT1QgSU4gKCR7IG11dGVkUXVlcnkuZ2V0UXVlcnkoKSB9KWApO1xuXHRcdH0pKTtcblxuXHRcdHEuc2V0UGFyYW1ldGVycyhtdXRlZFF1ZXJ5LmdldFBhcmFtZXRlcnMoKSk7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGdlbmVyYXRlTXV0ZWRVc2VyUXVlcnlGb3JOb3Rlcyhcblx0XHRxOiBTZWxlY3RRdWVyeUJ1aWxkZXI8YW55Pixcblx0XHRtZTogeyBpZDogTWlVc2VyWydpZCddIH0sXG5cdFx0e1xuXHRcdFx0ZXhjbHVkZVVzZXJGcm9tTXV0ZSxcblx0XHRcdG5vdGVDb2x1bW4gPSAnbm90ZScsXG5cdFx0fToge1xuXHRcdFx0ZXhjbHVkZVVzZXJGcm9tTXV0ZT86IE1pVXNlclsnaWQnXSxcblx0XHRcdG5vdGVDb2x1bW4/OiBzdHJpbmcsXG5cdFx0fSA9IHt9LFxuXHQpOiB2b2lkIHtcblx0XHRjb25zdCBtdXRpbmdRdWVyeSA9IHRoaXMubXV0aW5nc1JlcG9zaXRvcnkuY3JlYXRlUXVlcnlCdWlsZGVyKCdtdXRpbmcnKVxuXHRcdFx0LnNlbGVjdCgnbXV0aW5nLm11dGVlSWQnKVxuXHRcdFx0LndoZXJlKCdtdXRpbmcubXV0ZXJJZCA9IDptdXRlcklkJywgeyBtdXRlcklkOiBtZS5pZCB9KTtcblxuXHRcdGlmIChleGNsdWRlVXNlckZyb21NdXRlKSB7XG5cdFx0XHRtdXRpbmdRdWVyeS5hbmRXaGVyZSgnbXV0aW5nLm11dGVlSWQgIT0gOmV4Y2x1ZGVJZCcsIHsgZXhjbHVkZUlkOiBleGNsdWRlVXNlckZyb21NdXRlIH0pO1xuXHRcdH1cblxuXHRcdGNvbnN0IG11dGluZ0luc3RhbmNlUXVlcnkgPSB0aGlzLnVzZXJQcm9maWxlc1JlcG9zaXRvcnkuY3JlYXRlUXVlcnlCdWlsZGVyKCd1c2VyX3Byb2ZpbGUnKVxuXHRcdFx0LnNlbGVjdCgndXNlcl9wcm9maWxlLm11dGVkSW5zdGFuY2VzJylcblx0XHRcdC53aGVyZSgndXNlcl9wcm9maWxlLnVzZXJJZCA9IDptdXRlcklkJywgeyBtdXRlcklkOiBtZS5pZCB9KTtcblxuXHRcdC8vIOaKleeov+OBruS9nOiAheOCkuODn+ODpeODvOODiOOBl+OBpuOBhOOBquOBhCDjgYvjgaRcblx0XHQvLyDmipXnqL/jga7ov5Tkv6HlhYjjga7kvZzogIXjgpLjg5/jg6Xjg7zjg4jjgZfjgabjgYTjgarjgYQg44GL44GkXG5cdFx0Ly8g5oqV56i/44Gu5byV55So5YWD44Gu5L2c6ICF44KS44Of44Ol44O844OI44GX44Gm44GE44Gq44GEXG5cdFx0cVxuXHRcdFx0LmFuZFdoZXJlKG5ldyBCcmFja2V0cyhxYiA9PiB7XG5cdFx0XHRcdHFiXG5cdFx0XHRcdFx0LndoZXJlKGAke25vdGVDb2x1bW59LnVzZXJJZCBJUyBOVUxMYClcblx0XHRcdFx0XHQub3JXaGVyZShgJHtub3RlQ29sdW1ufS51c2VySWQgTk9UIElOICgkeyBtdXRpbmdRdWVyeS5nZXRRdWVyeSgpIH0pYCk7XG5cdFx0XHR9KSlcblx0XHRcdC5hbmRXaGVyZShuZXcgQnJhY2tldHMocWIgPT4ge1xuXHRcdFx0XHRxYlxuXHRcdFx0XHRcdC53aGVyZShgJHtub3RlQ29sdW1ufS5yZXBseVVzZXJJZCBJUyBOVUxMYClcblx0XHRcdFx0XHQub3JXaGVyZShgJHtub3RlQ29sdW1ufS5yZXBseVVzZXJJZCBOT1QgSU4gKCR7IG11dGluZ1F1ZXJ5LmdldFF1ZXJ5KCkgfSlgKTtcblx0XHRcdH0pKVxuXHRcdFx0LmFuZFdoZXJlKG5ldyBCcmFja2V0cyhxYiA9PiB7XG5cdFx0XHRcdHFiXG5cdFx0XHRcdFx0LndoZXJlKGAke25vdGVDb2x1bW59LnJlbm90ZVVzZXJJZCBJUyBOVUxMYClcblx0XHRcdFx0XHQub3JXaGVyZShgJHtub3RlQ29sdW1ufS5yZW5vdGVVc2VySWQgTk9UIElOICgkeyBtdXRpbmdRdWVyeS5nZXRRdWVyeSgpIH0pYCk7XG5cdFx0XHR9KSlcblx0XHRcdC8vIG11dGUgaW5zdGFuY2VzXG5cdFx0XHQuYW5kV2hlcmUobmV3IEJyYWNrZXRzKHFiID0+IHtcblx0XHRcdFx0cWJcblx0XHRcdFx0XHQuYW5kV2hlcmUoYCR7bm90ZUNvbHVtbn0udXNlckhvc3QgSVMgTlVMTGApXG5cdFx0XHRcdFx0Lm9yV2hlcmUoYE5PVCAoKCR7IG11dGluZ0luc3RhbmNlUXVlcnkuZ2V0UXVlcnkoKSB9KTo6anNvbmIgPyAke25vdGVDb2x1bW59LnVzZXJIb3N0KWApO1xuXHRcdFx0fSkpXG5cdFx0XHQuYW5kV2hlcmUobmV3IEJyYWNrZXRzKHFiID0+IHtcblx0XHRcdFx0cWJcblx0XHRcdFx0XHQud2hlcmUoYCR7bm90ZUNvbHVtbn0ucmVwbHlVc2VySG9zdCBJUyBOVUxMYClcblx0XHRcdFx0XHQub3JXaGVyZShgTk9UICgoJHsgbXV0aW5nSW5zdGFuY2VRdWVyeS5nZXRRdWVyeSgpIH0pOjpqc29uYiA/ICR7bm90ZUNvbHVtbn0ucmVwbHlVc2VySG9zdClgKTtcblx0XHRcdH0pKVxuXHRcdFx0LmFuZFdoZXJlKG5ldyBCcmFja2V0cyhxYiA9PiB7XG5cdFx0XHRcdHFiXG5cdFx0XHRcdFx0LndoZXJlKGAke25vdGVDb2x1bW59LnJlbm90ZVVzZXJIb3N0IElTIE5VTExgKVxuXHRcdFx0XHRcdC5vcldoZXJlKGBOT1QgKCgkeyBtdXRpbmdJbnN0YW5jZVF1ZXJ5LmdldFF1ZXJ5KCkgfSk6Ompzb25iID8gJHtub3RlQ29sdW1ufS5yZW5vdGVVc2VySG9zdClgKTtcblx0XHRcdH0pKTtcblxuXHRcdHEuc2V0UGFyYW1ldGVycyhtdXRpbmdRdWVyeS5nZXRQYXJhbWV0ZXJzKCkpO1xuXHRcdHEuc2V0UGFyYW1ldGVycyhtdXRpbmdJbnN0YW5jZVF1ZXJ5LmdldFBhcmFtZXRlcnMoKSk7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGdlbmVyYXRlTXV0ZWRVc2VyUXVlcnlGb3JVc2VycyhxOiBTZWxlY3RRdWVyeUJ1aWxkZXI8YW55PiwgbWU6IHsgaWQ6IE1pVXNlclsnaWQnXSB9KTogdm9pZCB7XG5cdFx0Y29uc3QgbXV0aW5nUXVlcnkgPSB0aGlzLm11dGluZ3NSZXBvc2l0b3J5LmNyZWF0ZVF1ZXJ5QnVpbGRlcignbXV0aW5nJylcblx0XHRcdC5zZWxlY3QoJ211dGluZy5tdXRlZUlkJylcblx0XHRcdC53aGVyZSgnbXV0aW5nLm11dGVySWQgPSA6bXV0ZXJJZCcsIHsgbXV0ZXJJZDogbWUuaWQgfSk7XG5cblx0XHRxLmFuZFdoZXJlKGB1c2VyLmlkIE5PVCBJTiAoJHsgbXV0aW5nUXVlcnkuZ2V0UXVlcnkoKSB9KWApO1xuXG5cdFx0cS5zZXRQYXJhbWV0ZXJzKG11dGluZ1F1ZXJ5LmdldFBhcmFtZXRlcnMoKSk7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGdlbmVyYXRlVmlzaWJpbGl0eVF1ZXJ5KHE6IFNlbGVjdFF1ZXJ5QnVpbGRlcjxhbnk+LCBtZT86IHsgaWQ6IE1pVXNlclsnaWQnXSB9IHwgbnVsbCk6IHZvaWQge1xuXHRcdC8vIFRoaXMgY29kZSBtdXN0IGFsd2F5cyBiZSBzeW5jaHJvbml6ZWQgd2l0aCB0aGUgY2hlY2tzIGluIE5vdGVFbnRpdHlTZXJ2aWNlLmlzVmlzaWJsZUZvck1lIGFuZCBTdHJlYW0gYWJzdHJhY3QgY2xhc3MgQ2hhbm5lbC5pc05vdGVWaXNpYmxlRm9yTWUuXG5cdFx0aWYgKG1lID09IG51bGwpIHtcblx0XHRcdHEuYW5kV2hlcmUobmV3IEJyYWNrZXRzKHFiID0+IHtcblx0XHRcdFx0cWJcblx0XHRcdFx0XHQud2hlcmUoJ25vdGUudmlzaWJpbGl0eSA9IFxcJ3B1YmxpY1xcJycpXG5cdFx0XHRcdFx0Lm9yV2hlcmUoJ25vdGUudmlzaWJpbGl0eSA9IFxcJ2hvbWVcXCcnKTtcblx0XHRcdH0pKTtcblx0XHR9IGVsc2Uge1xuXHRcdFx0Y29uc3QgZm9sbG93aW5nUXVlcnkgPSB0aGlzLmZvbGxvd2luZ3NSZXBvc2l0b3J5LmNyZWF0ZVF1ZXJ5QnVpbGRlcignZm9sbG93aW5nJylcblx0XHRcdFx0LnNlbGVjdCgnZm9sbG93aW5nLmZvbGxvd2VlSWQnKVxuXHRcdFx0XHQud2hlcmUoJ2ZvbGxvd2luZy5mb2xsb3dlcklkID0gOm1lSWQnKTtcblxuXHRcdFx0cS5hbmRXaGVyZShuZXcgQnJhY2tldHMocWIgPT4ge1xuXHRcdFx0XHRxYlxuXHRcdFx0XHQvLyDlhazplovmipXnqL/jgafjgYLjgotcblx0XHRcdFx0XHQud2hlcmUobmV3IEJyYWNrZXRzKHFiID0+IHtcblx0XHRcdFx0XHRcdHFiXG5cdFx0XHRcdFx0XHRcdC53aGVyZSgnbm90ZS52aXNpYmlsaXR5ID0gXFwncHVibGljXFwnJylcblx0XHRcdFx0XHRcdFx0Lm9yV2hlcmUoJ25vdGUudmlzaWJpbGl0eSA9IFxcJ2hvbWVcXCcnKTtcblx0XHRcdFx0XHR9KSlcblx0XHRcdFx0Ly8g44G+44Gf44GvIOiHquWIhuiHqui6q1xuXHRcdFx0XHRcdC5vcldoZXJlKCdub3RlLnVzZXJJZCA9IDptZUlkJylcblx0XHRcdFx0Ly8g44G+44Gf44GvIOiHquWIhuWum+OBplxuXHRcdFx0XHRcdC5vcldoZXJlKCc6bWVJZEFzTGlzdCA8QCBub3RlLnZpc2libGVVc2VySWRzJylcblx0XHRcdFx0XHQub3JXaGVyZSgnOm1lSWRBc0xpc3QgPEAgbm90ZS5tZW50aW9ucycpXG5cdFx0XHRcdFx0Lm9yV2hlcmUobmV3IEJyYWNrZXRzKHFiID0+IHtcblx0XHRcdFx0XHRcdHFiXG5cdFx0XHRcdFx0XHQvLyDjgb7jgZ/jga8g44OV44Kp44Ot44Ov44O85a6b44Gm44Gu5oqV56i/44Gn44GC44KK44CBXG5cdFx0XHRcdFx0XHRcdC53aGVyZSgnbm90ZS52aXNpYmlsaXR5ID0gXFwnZm9sbG93ZXJzXFwnJylcblx0XHRcdFx0XHRcdFx0LmFuZFdoZXJlKG5ldyBCcmFja2V0cyhxYiA9PiB7XG5cdFx0XHRcdFx0XHRcdFx0cWJcblx0XHRcdFx0XHRcdFx0XHQvLyDoh6rliIbjgYzjg5Xjgqnjg63jg6/jg7zjgafjgYLjgotcblx0XHRcdFx0XHRcdFx0XHRcdC53aGVyZShgbm90ZS51c2VySWQgSU4gKCR7IGZvbGxvd2luZ1F1ZXJ5LmdldFF1ZXJ5KCkgfSlgKVxuXHRcdFx0XHRcdFx0XHRcdC8vIOOBvuOBn+OBryDoh6rliIbjga7mipXnqL/jgbjjga7jg6rjg5fjg6njgqRcblx0XHRcdFx0XHRcdFx0XHRcdC5vcldoZXJlKCdub3RlLnJlcGx5VXNlcklkID0gOm1lSWQnKTtcblx0XHRcdFx0XHRcdFx0fSkpO1xuXHRcdFx0XHRcdH0pKTtcblx0XHRcdH0pKTtcblxuXHRcdFx0cS5zZXRQYXJhbWV0ZXJzKHsgbWVJZDogbWUuaWQsIG1lSWRBc0xpc3Q6IFttZS5pZF0gfSk7XG5cdFx0fVxuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBnZW5lcmF0ZU11dGVkVXNlclJlbm90ZXNRdWVyeUZvck5vdGVzKHE6IFNlbGVjdFF1ZXJ5QnVpbGRlcjxhbnk+LCBtZTogeyBpZDogTWlVc2VyWydpZCddIH0pOiB2b2lkIHtcblx0XHRjb25zdCBtdXRpbmdRdWVyeSA9IHRoaXMucmVub3RlTXV0aW5nc1JlcG9zaXRvcnkuY3JlYXRlUXVlcnlCdWlsZGVyKCdyZW5vdGVfbXV0aW5nJylcblx0XHRcdC5zZWxlY3QoJ3Jlbm90ZV9tdXRpbmcubXV0ZWVJZCcpXG5cdFx0XHQud2hlcmUoJ3Jlbm90ZV9tdXRpbmcubXV0ZXJJZCA9IDptdXRlcklkJywgeyBtdXRlcklkOiBtZS5pZCB9KTtcblxuXHRcdHEuYW5kV2hlcmUobmV3IEJyYWNrZXRzKHFiID0+IHtcblx0XHRcdHFiXG5cdFx0XHRcdC53aGVyZShuZXcgQnJhY2tldHMocWIgPT4ge1xuXHRcdFx0XHRcdHFiLndoZXJlKCdub3RlLnJlbm90ZUlkIElTIE5PVCBOVUxMJyk7XG5cdFx0XHRcdFx0cWIuYW5kV2hlcmUoJ25vdGUudGV4dCBJUyBOVUxMJyk7XG5cdFx0XHRcdFx0cWIuYW5kV2hlcmUoYG5vdGUudXNlcklkIE5PVCBJTiAoJHsgbXV0aW5nUXVlcnkuZ2V0UXVlcnkoKSB9KWApO1xuXHRcdFx0XHR9KSlcblx0XHRcdFx0Lm9yV2hlcmUoJ25vdGUucmVub3RlSWQgSVMgTlVMTCcpXG5cdFx0XHRcdC5vcldoZXJlKCdub3RlLnRleHQgSVMgTk9UIE5VTEwnKTtcblx0XHR9KSk7XG5cblx0XHRxLnNldFBhcmFtZXRlcnMobXV0aW5nUXVlcnkuZ2V0UGFyYW1ldGVycygpKTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgZ2VuZXJhdGVCbG9ja2VkSG9zdFF1ZXJ5Rm9yTm90ZShxOiBTZWxlY3RRdWVyeUJ1aWxkZXI8YW55PiwgZXhjbHVkZUF1dGhvcj86IGJvb2xlYW4pOiB2b2lkIHtcblx0XHRsZXQgbm9uQmxvY2tlZEhvc3RRdWVyeTogKHBhcnQ6IHN0cmluZykgPT4gc3RyaW5nO1xuXHRcdGlmICh0aGlzLm1ldGEuYmxvY2tlZEhvc3RzLmxlbmd0aCA9PT0gMCkge1xuXHRcdFx0bm9uQmxvY2tlZEhvc3RRdWVyeSA9ICgpID0+ICcxPTEnO1xuXHRcdH0gZWxzZSB7XG5cdFx0XHRub25CbG9ja2VkSG9zdFF1ZXJ5ID0gKG1hdGNoOiBzdHJpbmcpID0+IGAke21hdGNofSBOT1QgSUxJS0UgQUxMKEFSUkFZWzouLi5ibG9ja2VkXSlgO1xuXHRcdFx0cS5zZXRQYXJhbWV0ZXJzKHsgYmxvY2tlZDogdGhpcy5tZXRhLmJsb2NrZWRIb3N0cy5mbGF0TWFwKHggPT4gW3gsIGAlLiR7eH1gXSkgfSk7XG5cdFx0fVxuXG5cdFx0aWYgKGV4Y2x1ZGVBdXRob3IpIHtcblx0XHRcdGNvbnN0IGluc3RhbmNlU3VzcGVuc2lvbiA9ICh1c2VyOiBzdHJpbmcpID0+IG5ldyBCcmFja2V0cyhxYiA9PiBxYlxuXHRcdFx0XHQud2hlcmUoYG5vdGUuJHt1c2VyfUlkIElTIE5VTExgKSAvLyBubyBjb3JyZXNwb25kaW5nIHVzZXJcblx0XHRcdFx0Lm9yV2hlcmUoYG5vdGUudXNlcklkID0gbm90ZS4ke3VzZXJ9SWRgKVxuXHRcdFx0XHQub3JXaGVyZShgbm90ZS4ke3VzZXJ9SG9zdCBJUyBOVUxMYCkgLy8gbG9jYWxcblx0XHRcdFx0Lm9yV2hlcmUobm9uQmxvY2tlZEhvc3RRdWVyeShgbm90ZS4ke3VzZXJ9SG9zdGApKSk7XG5cblx0XHRcdHFcblx0XHRcdFx0LmFuZFdoZXJlKGluc3RhbmNlU3VzcGVuc2lvbigncmVwbHlVc2VyJykpXG5cdFx0XHRcdC5hbmRXaGVyZShpbnN0YW5jZVN1c3BlbnNpb24oJ3Jlbm90ZVVzZXInKSk7XG5cdFx0fSBlbHNlIHtcblx0XHRcdGNvbnN0IGluc3RhbmNlU3VzcGVuc2lvbiA9ICh1c2VyOiBzdHJpbmcpID0+IG5ldyBCcmFja2V0cyhxYiA9PiBxYlxuXHRcdFx0XHQud2hlcmUoYG5vdGUuJHt1c2VyfUlkIElTIE5VTExgKSAvLyBubyBjb3JyZXNwb25kaW5nIHVzZXJcblx0XHRcdFx0Lm9yV2hlcmUoYG5vdGUuJHt1c2VyfUhvc3QgSVMgTlVMTGApIC8vIGxvY2FsXG5cdFx0XHRcdC5vcldoZXJlKG5vbkJsb2NrZWRIb3N0UXVlcnkoYG5vdGUuJHt1c2VyfUhvc3RgKSkpO1xuXG5cdFx0XHRxXG5cdFx0XHRcdC5hbmRXaGVyZShpbnN0YW5jZVN1c3BlbnNpb24oJ3VzZXInKSlcblx0XHRcdFx0LmFuZFdoZXJlKGluc3RhbmNlU3VzcGVuc2lvbigncmVwbHlVc2VyJykpXG5cdFx0XHRcdC5hbmRXaGVyZShpbnN0YW5jZVN1c3BlbnNpb24oJ3Jlbm90ZVVzZXInKSk7XG5cdFx0fVxuXHR9XG5cblx0Ly8gUmVxdWlyZW1lbnRzOiB1c2VyIHJlcGx5VXNlciByZW5vdGVVc2VyIG11c3QgYmUgam9pbmVkXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgZ2VuZXJhdGVTdXNwZW5kZWRVc2VyUXVlcnlGb3JOb3RlKHE6IFNlbGVjdFF1ZXJ5QnVpbGRlcjxhbnk+LCBleGNsdWRlQXV0aG9yPzogYm9vbGVhbik6IHZvaWQge1xuXHRcdGlmIChleGNsdWRlQXV0aG9yKSB7XG5cdFx0XHRjb25zdCBicmFrZXRzID0gKHVzZXI6IHN0cmluZykgPT4gbmV3IEJyYWNrZXRzKHFiID0+IHFiXG5cdFx0XHRcdC53aGVyZShgJHt1c2VyfS5pZCBJUyBOVUxMYCkgLy8g44Gd44KC44Gd44KCcmVwbHnjgoRyZW5vdGXjgafjga/jgarjgYTjgIHjgoLjgZfjgY/jga9sZWZ0am9pbuOBquOBqeOBp3VzZXLjgYzlrZjlnKjjgZfjgarjgYvjgaPjgZ/loLTlkIjjgpLogIPmha5cblx0XHRcdFx0Lm9yV2hlcmUoYHVzZXIuaWQgPSAke3VzZXJ9LmlkYClcblx0XHRcdFx0Lm9yV2hlcmUoYCR7dXNlcn0uaXNTdXNwZW5kZWQgPSBGQUxTRWApKTtcblx0XHRcdHFcblx0XHRcdFx0LmFuZFdoZXJlKGJyYWtldHMoJ3JlcGx5VXNlcicpKVxuXHRcdFx0XHQuYW5kV2hlcmUoYnJha2V0cygncmVub3RlVXNlcicpKTtcblx0XHR9IGVsc2Uge1xuXHRcdFx0Y29uc3QgYnJha2V0cyA9ICh1c2VyOiBzdHJpbmcpID0+IG5ldyBCcmFja2V0cyhxYiA9PiBxYlxuXHRcdFx0XHQud2hlcmUoYCR7dXNlcn0uaWQgSVMgTlVMTGApIC8vIOOBneOCguOBneOCgnJlcGx544KEcmVub3Rl44Gn44Gv44Gq44GE44CB44KC44GX44GP44GvbGVmdGpvaW7jgarjganjgad1c2Vy44GM5a2Y5Zyo44GX44Gq44GL44Gj44Gf5aC05ZCI44KS6ICD5oWuXG5cdFx0XHRcdC5vcldoZXJlKGAke3VzZXJ9LmlzU3VzcGVuZGVkID0gRkFMU0VgKSk7XG5cdFx0XHRxXG5cdFx0XHRcdC5hbmRXaGVyZSgndXNlci5pc1N1c3BlbmRlZCA9IEZBTFNFJylcblx0XHRcdFx0LmFuZFdoZXJlKGJyYWtldHMoJ3JlcGx5VXNlcicpKVxuXHRcdFx0XHQuYW5kV2hlcmUoYnJha2V0cygncmVub3RlVXNlcicpKTtcblx0XHR9XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJJbmplY3QiLCJJbmplY3RhYmxlIiwiQnJhY2tldHMiLCJESSIsImJpbmRUaGlzIiwiSWRTZXJ2aWNlIiwiUXVlcnlTZXJ2aWNlIiwidXNlclByb2ZpbGVzUmVwb3NpdG9yeSIsImZvbGxvd2luZ3NSZXBvc2l0b3J5IiwiY2hhbm5lbEZvbGxvd2luZ3NSZXBvc2l0b3J5IiwiYmxvY2tpbmdzUmVwb3NpdG9yeSIsIm5vdGVUaHJlYWRNdXRpbmdzUmVwb3NpdG9yeSIsIm11dGluZ3NSZXBvc2l0b3J5IiwicmVub3RlTXV0aW5nc1JlcG9zaXRvcnkiLCJtZXRhIiwiaWRTZXJ2aWNlIiwibWFrZVBhZ2luYXRpb25RdWVyeSIsInEiLCJzaW5jZUlkIiwidW50aWxJZCIsInNpbmNlRGF0ZSIsInVudGlsRGF0ZSIsInRhcmdldENvbHVtbiIsImFuZFdoZXJlIiwiYWxpYXMiLCJvcmRlckJ5IiwiZ2VuIiwiZ2VuZXJhdGVCYXNlTm90ZUZpbHRlcmluZ1F1ZXJ5IiwicXVlcnkiLCJtZSIsImV4Y2x1ZGVVc2VyRnJvbU11dGUiLCJleGNsdWRlQXV0aG9yIiwiZ2VuZXJhdGVCbG9ja2VkSG9zdFF1ZXJ5Rm9yTm90ZSIsImdlbmVyYXRlU3VzcGVuZGVkVXNlclF1ZXJ5Rm9yTm90ZSIsImdlbmVyYXRlTXV0ZWRVc2VyUXVlcnlGb3JOb3RlcyIsImdlbmVyYXRlQmxvY2tlZFVzZXJRdWVyeUZvck5vdGVzIiwibm90ZUNvbHVtbiIsImJsb2NraW5nUXVlcnkiLCJjcmVhdGVRdWVyeUJ1aWxkZXIiLCJzZWxlY3QiLCJ3aGVyZSIsImJsb2NrZWVJZCIsImlkIiwicWIiLCJvcldoZXJlIiwiZ2V0UXVlcnkiLCJzZXRQYXJhbWV0ZXJzIiwiZ2V0UGFyYW1ldGVycyIsImdlbmVyYXRlQmxvY2tRdWVyeUZvclVzZXJzIiwiYmxvY2tlcklkIiwiYmxvY2tlZFF1ZXJ5IiwiZ2VuZXJhdGVNdXRlZE5vdGVUaHJlYWRRdWVyeSIsIm11dGVkUXVlcnkiLCJ1c2VySWQiLCJtdXRpbmdRdWVyeSIsIm11dGVySWQiLCJleGNsdWRlSWQiLCJtdXRpbmdJbnN0YW5jZVF1ZXJ5IiwiZ2VuZXJhdGVNdXRlZFVzZXJRdWVyeUZvclVzZXJzIiwiZ2VuZXJhdGVWaXNpYmlsaXR5UXVlcnkiLCJmb2xsb3dpbmdRdWVyeSIsIm1lSWQiLCJtZUlkQXNMaXN0IiwiZ2VuZXJhdGVNdXRlZFVzZXJSZW5vdGVzUXVlcnlGb3JOb3RlcyIsIm5vbkJsb2NrZWRIb3N0UXVlcnkiLCJibG9ja2VkSG9zdHMiLCJsZW5ndGgiLCJtYXRjaCIsImJsb2NrZWQiLCJmbGF0TWFwIiwieCIsImluc3RhbmNlU3VzcGVuc2lvbiIsInVzZXIiLCJicmFrZXRzIl0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLE1BQU0sRUFBRUMsVUFBVSxRQUFRLGlCQUFpQjtBQUNwRCxTQUFTQyxRQUFRLFFBQXVCLFVBQVU7QUFDbEQsU0FBU0MsRUFBRSxRQUFRLG1CQUFrQjtBQUdyQyxTQUFTQyxRQUFRLFFBQVEsbUJBQWtCO0FBQzNDLFNBQVNDLFNBQVMsUUFBUSxpQkFBc0I7QUFJaEQsT0FBTyxNQUFNQzs7Ozs7Ozs7OztJQUNaLFlBQ0MsQUFDUUMsc0JBQThDLEVBRXRELEFBQ1FDLG9CQUEwQyxFQUVsRCxBQUNRQywyQkFBd0QsRUFFaEUsQUFDUUMsbUJBQXdDLEVBRWhELEFBQ1FDLDJCQUF3RCxFQUVoRSxBQUNRQyxpQkFBb0MsRUFFNUMsQUFDUUMsdUJBQWdELEVBRXhELEFBQ1FDLElBQVksRUFFcEIsQUFBUUMsU0FBb0IsQ0FDM0I7YUF4Qk9SLHlCQUFBQTthQUdBQyx1QkFBQUE7YUFHQUMsOEJBQUFBO2FBR0FDLHNCQUFBQTthQUdBQyw4QkFBQUE7YUFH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