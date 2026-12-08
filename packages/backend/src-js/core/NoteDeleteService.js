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
 */ import { Brackets, In, IsNull, Not } from "typeorm";
import { Injectable, Inject } from "@nestjs/common";
import { RelayService } from "./RelayService.js";
import { FederatedInstanceService } from "./FederatedInstanceService.js";
import { DI } from "../di-symbols.js";
import NotesChart from "./chart/charts/notes.js";
import PerUserNotesChart from "./chart/charts/per-user-notes.js";
import InstanceChart from "./chart/charts/instance.js";
import { GlobalEventService } from "./GlobalEventService.js";
import { ApRendererService } from "./activitypub/ApRendererService.js";
import { ApDeliverManagerService } from "./activitypub/ApDeliverManagerService.js";
import { UserEntityService } from "./entities/UserEntityService.js";
import { bindThis } from "../decorators.js";
import { SearchService } from "./SearchService.js";
import { ModerationLogService } from "./ModerationLogService.js";
import { isQuote, isRenote } from "../misc/is-renote.js";
export class NoteDeleteService {
    config;
    meta;
    usersRepository;
    notesRepository;
    instancesRepository;
    userEntityService;
    globalEventService;
    relayService;
    federatedInstanceService;
    apRendererService;
    apDeliverManagerService;
    searchService;
    moderationLogService;
    notesChart;
    perUserNotesChart;
    instanceChart;
    constructor(config, meta, usersRepository, notesRepository, instancesRepository, userEntityService, globalEventService, relayService, federatedInstanceService, apRendererService, apDeliverManagerService, searchService, moderationLogService, notesChart, perUserNotesChart, instanceChart){
        this.config = config;
        this.meta = meta;
        this.usersRepository = usersRepository;
        this.notesRepository = notesRepository;
        this.instancesRepository = instancesRepository;
        this.userEntityService = userEntityService;
        this.globalEventService = globalEventService;
        this.relayService = relayService;
        this.federatedInstanceService = federatedInstanceService;
        this.apRendererService = apRendererService;
        this.apDeliverManagerService = apDeliverManagerService;
        this.searchService = searchService;
        this.moderationLogService = moderationLogService;
        this.notesChart = notesChart;
        this.perUserNotesChart = perUserNotesChart;
        this.instanceChart = instanceChart;
    }
    /**
	 * 投稿を削除します。
	 * @param user 投稿者
	 * @param note 投稿
	 */ async delete(user, note, quiet = false, deleter) {
        const deletedAt = new Date();
        if (note.replyId) {
            await this.notesRepository.decrement({
                id: note.replyId
            }, 'repliesCount', 1);
        }
        if (!quiet) {
            this.globalEventService.publishNoteStream(note, 'deleted', {
                deletedAt: deletedAt
            });
            //#region ローカルの投稿なら削除アクティビティを配送
            if (this.userEntityService.isLocalUser(user) && !note.localOnly) {
                let renote = null;
                // if deleted note is renote
                if (isRenote(note) && !isQuote(note)) {
                    renote = await this.notesRepository.findOneBy({
                        id: note.renoteId
                    });
                }
                const content = this.apRendererService.addContext(renote ? this.apRendererService.renderUndo(this.apRendererService.renderAnnounce(renote.uri ?? `${this.config.url}/notes/${renote.id}`, note), user) : this.apRendererService.renderDelete(this.apRendererService.renderTombstone(`${this.config.url}/notes/${note.id}`), user));
                this.deliverToConcerned(user, note, content);
            }
            //#endregion
            this.notesChart.update(note, false);
            if (this.meta.enableChartsForRemoteUser || user.host == null) {
                this.perUserNotesChart.update(user, note, false);
            }
            if (this.meta.enableStatsForFederatedInstances) {
                if (this.userEntityService.isRemoteUser(user)) {
                    this.federatedInstanceService.fetchOrRegister(user.host).then(async (i)=>{
                        this.instancesRepository.decrement({
                            id: i.id
                        }, 'notesCount', 1);
                        if (this.meta.enableChartsForFederatedInstances) {
                            this.instanceChart.updateNote(i.host, note, false);
                        }
                    });
                }
            }
        }
        this.searchService.unindexNote(note);
        await this.notesRepository.delete({
            id: note.id,
            userId: user.id
        });
        if (deleter && note.userId !== deleter.id) {
            const user = await this.usersRepository.findOneByOrFail({
                id: note.userId
            });
            this.moderationLogService.log(deleter, 'deleteNote', {
                noteId: note.id,
                noteUserId: note.userId,
                noteUserUsername: user.username,
                noteUserHost: user.host,
                note: note
            });
        }
    }
    async getMentionedRemoteUsers(note) {
        const where = [];
        // mention / reply / dm
        const uris = JSON.parse(note.mentionedRemoteUsers).map((x)=>x.uri);
        if (uris.length > 0) {
            where.push({
                uri: In(uris)
            });
        }
        // renote / quote
        if (note.renoteUserId) {
            where.push({
                id: note.renoteUserId
            });
        }
        if (where.length === 0) return [];
        return await this.usersRepository.find({
            where
        });
    }
    async getRenotedOrRepliedRemoteUsers(note) {
        const query = this.notesRepository.createQueryBuilder('note').leftJoinAndSelect('note.user', 'user').where(new Brackets((qb)=>{
            qb.orWhere('note.renoteId = :renoteId', {
                renoteId: note.id
            });
            qb.orWhere('note.replyId = :replyId', {
                replyId: note.id
            });
        })).andWhere({
            userHost: Not(IsNull())
        });
        const notes = await query.getMany();
        const remoteUsers = notes.map(({ user })=>user);
        return remoteUsers;
    }
    async deliverToConcerned(user, note, content) {
        this.apDeliverManagerService.deliverToFollowers(user, content);
        this.relayService.deliverToRelays(user, content);
        this.apDeliverManagerService.deliverToUsers(user, content, [
            ...await this.getMentionedRemoteUsers(note),
            ...await this.getRenotedOrRepliedRemoteUsers(note)
        ]);
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiNote === "undefined" ? Object : MiNote
    ]),
    _ts_metadata("design:returntype", Promise)
], NoteDeleteService.prototype, "getMentionedRemoteUsers", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiNote === "undefined" ? Object : MiNote
    ]),
    _ts_metadata("design:returntype", Promise)
], NoteDeleteService.prototype, "getRenotedOrRepliedRemoteUsers", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        typeof MiNote === "undefined" ? Object : MiNote,
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], NoteDeleteService.prototype, "deliverToConcerned", null);
NoteDeleteService = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.config)),
    _ts_param(1, Inject(DI.meta)),
    _ts_param(2, Inject(DI.usersRepository)),
    _ts_param(3, Inject(DI.notesRepository)),
    _ts_param(4, Inject(DI.instancesRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof Config === "undefined" ? Object : Config,
        typeof MiMeta === "undefined" ? Object : MiMeta,
        typeof UsersRepository === "undefined" ? Object : UsersRepository,
        typeof NotesRepository === "undefined" ? Object : NotesRepository,
        typeof InstancesRepository === "undefined" ? Object : InstancesRepository,
        typeof UserEntityService === "undefined" ? Object : UserEntityService,
        typeof GlobalEventService === "undefined" ? Object : GlobalEventService,
        typeof RelayService === "undefined" ? Object : RelayService,
        typeof FederatedInstanceService === "undefined" ? Object : FederatedInstanceService,
        typeof ApRendererService === "undefined" ? Object : ApRendererService,
        typeof ApDeliverManagerService === "undefined" ? Object : ApDeliverManagerService,
        typeof SearchService === "undefined" ? Object : SearchService,
        typeof ModerationLogService === "undefined" ? Object : ModerationLogService,
        typeof NotesChart === "undefined" ? Object : NotesChart,
        typeof PerUserNotesChart === "undefined" ? Object : PerUserNotesChart,
        typeof InstanceChart === "undefined" ? Object : InstanceChart
    ])
], NoteDeleteService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9jb3JlL05vdGVEZWxldGVTZXJ2aWNlLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBCcmFja2V0cywgSW4sIElzTnVsbCwgTm90IH0gZnJvbSAndHlwZW9ybSc7XG5pbXBvcnQgeyBJbmplY3RhYmxlLCBJbmplY3QgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgdHlwZSB7IE1pVXNlciwgTWlMb2NhbFVzZXIsIE1pUmVtb3RlVXNlciB9IGZyb20gJ0AvbW9kZWxzL1VzZXIuanMnO1xuaW1wb3J0IHR5cGUgeyBNaU5vdGUsIElNZW50aW9uZWRSZW1vdGVVc2VycyB9IGZyb20gJ0AvbW9kZWxzL05vdGUuanMnO1xuaW1wb3J0IHR5cGUgeyBJbnN0YW5jZXNSZXBvc2l0b3J5LCBNaU1ldGEsIE5vdGVzUmVwb3NpdG9yeSwgVXNlcnNSZXBvc2l0b3J5IH0gZnJvbSAnQC9tb2RlbHMvXy5qcyc7XG5pbXBvcnQgeyBSZWxheVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvUmVsYXlTZXJ2aWNlLmpzJztcbmltcG9ydCB7IEZlZGVyYXRlZEluc3RhbmNlU2VydmljZSB9IGZyb20gJ0AvY29yZS9GZWRlcmF0ZWRJbnN0YW5jZVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuaW1wb3J0IHR5cGUgeyBDb25maWcgfSBmcm9tICdAL2NvbmZpZy5qcyc7XG5pbXBvcnQgTm90ZXNDaGFydCBmcm9tICdAL2NvcmUvY2hhcnQvY2hhcnRzL25vdGVzLmpzJztcbmltcG9ydCBQZXJVc2VyTm90ZXNDaGFydCBmcm9tICdAL2NvcmUvY2hhcnQvY2hhcnRzL3Blci11c2VyLW5vdGVzLmpzJztcbmltcG9ydCBJbnN0YW5jZUNoYXJ0IGZyb20gJ0AvY29yZS9jaGFydC9jaGFydHMvaW5zdGFuY2UuanMnO1xuaW1wb3J0IHsgR2xvYmFsRXZlbnRTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL0dsb2JhbEV2ZW50U2VydmljZS5qcyc7XG5pbXBvcnQgeyBBcFJlbmRlcmVyU2VydmljZSB9IGZyb20gJ0AvY29yZS9hY3Rpdml0eXB1Yi9BcFJlbmRlcmVyU2VydmljZS5qcyc7XG5pbXBvcnQgeyBBcERlbGl2ZXJNYW5hZ2VyU2VydmljZSB9IGZyb20gJ0AvY29yZS9hY3Rpdml0eXB1Yi9BcERlbGl2ZXJNYW5hZ2VyU2VydmljZS5qcyc7XG5pbXBvcnQgeyBVc2VyRW50aXR5U2VydmljZSB9IGZyb20gJ0AvY29yZS9lbnRpdGllcy9Vc2VyRW50aXR5U2VydmljZS5qcyc7XG5pbXBvcnQgeyBiaW5kVGhpcyB9IGZyb20gJ0AvZGVjb3JhdG9ycy5qcyc7XG5pbXBvcnQgeyBTZWFyY2hTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL1NlYXJjaFNlcnZpY2UuanMnO1xuaW1wb3J0IHsgTW9kZXJhdGlvbkxvZ1NlcnZpY2UgfSBmcm9tICdAL2NvcmUvTW9kZXJhdGlvbkxvZ1NlcnZpY2UuanMnO1xuaW1wb3J0IHsgaXNRdW90ZSwgaXNSZW5vdGUgfSBmcm9tICdAL21pc2MvaXMtcmVub3RlLmpzJztcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGNsYXNzIE5vdGVEZWxldGVTZXJ2aWNlIHtcblx0Y29uc3RydWN0b3IoXG5cdFx0QEluamVjdChESS5jb25maWcpXG5cdFx0cHJpdmF0ZSBjb25maWc6IENvbmZpZyxcblxuXHRcdEBJbmplY3QoREkubWV0YSlcblx0XHRwcml2YXRlIG1ldGE6IE1pTWV0YSxcblxuXHRcdEBJbmplY3QoREkudXNlcnNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgdXNlcnNSZXBvc2l0b3J5OiBVc2Vyc1JlcG9zaXRvcnksXG5cblx0XHRASW5qZWN0KERJLm5vdGVzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIG5vdGVzUmVwb3NpdG9yeTogTm90ZXNSZXBvc2l0b3J5LFxuXG5cdFx0QEluamVjdChESS5pbnN0YW5jZXNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgaW5zdGFuY2VzUmVwb3NpdG9yeTogSW5zdGFuY2VzUmVwb3NpdG9yeSxcblxuXHRcdHByaXZhdGUgdXNlckVudGl0eVNlcnZpY2U6IFVzZXJFbnRpdHlTZXJ2aWNlLFxuXHRcdHByaXZhdGUgZ2xvYmFsRXZlbnRTZXJ2aWNlOiBHbG9iYWxFdmVudFNlcnZpY2UsXG5cdFx0cHJpdmF0ZSByZWxheVNlcnZpY2U6IFJlbGF5U2VydmljZSxcblx0XHRwcml2YXRlIGZlZGVyYXRlZEluc3RhbmNlU2VydmljZTogRmVkZXJhdGVkSW5zdGFuY2VTZXJ2aWNlLFxuXHRcdHByaXZhdGUgYXBSZW5kZXJlclNlcnZpY2U6IEFwUmVuZGVyZXJTZXJ2aWNlLFxuXHRcdHByaXZhdGUgYXBEZWxpdmVyTWFuYWdlclNlcnZpY2U6IEFwRGVsaXZlck1hbmFnZXJTZXJ2aWNlLFxuXHRcdHByaXZhdGUgc2VhcmNoU2VydmljZTogU2VhcmNoU2VydmljZSxcblx0XHRwcml2YXRlIG1vZGVyYXRpb25Mb2dTZXJ2aWNlOiBNb2RlcmF0aW9uTG9nU2VydmljZSxcblx0XHRwcml2YXRlIG5vdGVzQ2hhcnQ6IE5vdGVzQ2hhcnQsXG5cdFx0cHJpdmF0ZSBwZXJVc2VyTm90ZXNDaGFydDogUGVyVXNlck5vdGVzQ2hhcnQsXG5cdFx0cHJpdmF0ZSBpbnN0YW5jZUNoYXJ0OiBJbnN0YW5jZUNoYXJ0LFxuXHQpIHt9XG5cblx0LyoqXG5cdCAqIOaKleeov+OCkuWJiumZpOOBl+OBvuOBmeOAglxuXHQgKiBAcGFyYW0gdXNlciDmipXnqL/ogIVcblx0ICogQHBhcmFtIG5vdGUg5oqV56i/XG5cdCAqL1xuXHRhc3luYyBkZWxldGUodXNlcjogeyBpZDogTWlVc2VyWydpZCddOyB1cmk6IE1pVXNlclsndXJpJ107IGhvc3Q6IE1pVXNlclsnaG9zdCddOyBpc0JvdDogTWlVc2VyWydpc0JvdCddOyB9LCBub3RlOiBNaU5vdGUsIHF1aWV0ID0gZmFsc2UsIGRlbGV0ZXI/OiBNaVVzZXIpIHtcblx0XHRjb25zdCBkZWxldGVkQXQgPSBuZXcgRGF0ZSgpO1xuXG5cdFx0aWYgKG5vdGUucmVwbHlJZCkge1xuXHRcdFx0YXdhaXQgdGhpcy5ub3Rlc1JlcG9zaXRvcnkuZGVjcmVtZW50KHsgaWQ6IG5vdGUucmVwbHlJZCB9LCAncmVwbGllc0NvdW50JywgMSk7XG5cdFx0fVxuXG5cdFx0aWYgKCFxdWlldCkge1xuXHRcdFx0dGhpcy5nbG9iYWxFdmVudFNlcnZpY2UucHVibGlzaE5vdGVTdHJlYW0obm90ZSwgJ2RlbGV0ZWQnLCB7XG5cdFx0XHRcdGRlbGV0ZWRBdDogZGVsZXRlZEF0LFxuXHRcdFx0fSk7XG5cblx0XHRcdC8vI3JlZ2lvbiDjg63jg7zjgqvjg6vjga7mipXnqL/jgarjgonliYrpmaTjgqLjgq/jg4bjgqPjg5Pjg4bjgqPjgpLphY3pgIFcblx0XHRcdGlmICh0aGlzLnVzZXJFbnRpdHlTZXJ2aWNlLmlzTG9jYWxVc2VyKHVzZXIpICYmICFub3RlLmxvY2FsT25seSkge1xuXHRcdFx0XHRsZXQgcmVub3RlOiBNaU5vdGUgfCBudWxsID0gbnVsbDtcblxuXHRcdFx0XHQvLyBpZiBkZWxldGVkIG5vdGUgaXMgcmVub3RlXG5cdFx0XHRcdGlmIChpc1Jlbm90ZShub3RlKSAmJiAhaXNRdW90ZShub3RlKSkge1xuXHRcdFx0XHRcdHJlbm90ZSA9IGF3YWl0IHRoaXMubm90ZXNSZXBvc2l0b3J5LmZpbmRPbmVCeSh7XG5cdFx0XHRcdFx0XHRpZDogbm90ZS5yZW5vdGVJZCxcblx0XHRcdFx0XHR9KTtcblx0XHRcdFx0fVxuXG5cdFx0XHRcdGNvbnN0IGNvbnRlbnQgPSB0aGlzLmFwUmVuZGVyZXJTZXJ2aWNlLmFkZENvbnRleHQocmVub3RlXG5cdFx0XHRcdFx0PyB0aGlzLmFwUmVuZGVyZXJTZXJ2aWNlLnJlbmRlclVuZG8odGhpcy5hcFJlbmRlcmVyU2VydmljZS5yZW5kZXJBbm5vdW5jZShyZW5vdGUudXJpID8/IGAke3RoaXMuY29uZmlnLnVybH0vbm90ZXMvJHtyZW5vdGUuaWR9YCwgbm90ZSksIHVzZXIpXG5cdFx0XHRcdFx0OiB0aGlzLmFwUmVuZGVyZXJTZXJ2aWNlLnJlbmRlckRlbGV0ZSh0aGlzLmFwUmVuZGVyZXJTZXJ2aWNlLnJlbmRlclRvbWJzdG9uZShgJHt0aGlzLmNvbmZpZy51cmx9L25vdGVzLyR7bm90ZS5pZH1gKSwgdXNlcikpO1xuXG5cdFx0XHRcdHRoaXMuZGVsaXZlclRvQ29uY2VybmVkKHVzZXIsIG5vdGUsIGNvbnRlbnQpO1xuXHRcdFx0fVxuXHRcdFx0Ly8jZW5kcmVnaW9uXG5cblx0XHRcdHRoaXMubm90ZXNDaGFydC51cGRhdGUobm90ZSwgZmFsc2UpO1xuXHRcdFx0aWYgKHRoaXMubWV0YS5lbmFibGVDaGFydHNGb3JSZW1vdGVVc2VyIHx8ICh1c2VyLmhvc3QgPT0gbnVsbCkpIHtcblx0XHRcdFx0dGhpcy5wZXJVc2VyTm90ZXNDaGFydC51cGRhdGUodXNlciwgbm90ZSwgZmFsc2UpO1xuXHRcdFx0fVxuXG5cdFx0XHRpZiAodGhpcy5tZXRhLmVuYWJsZVN0YXRzRm9yRmVkZXJhdGVkSW5zdGFuY2VzKSB7XG5cdFx0XHRcdGlmICh0aGlzLnVzZXJFbnRpdHlTZXJ2aWNlLmlzUmVtb3RlVXNlcih1c2VyKSkge1xuXHRcdFx0XHRcdHRoaXMuZmVkZXJhdGVkSW5zdGFuY2VTZXJ2aWNlLmZldGNoT3JSZWdpc3Rlcih1c2VyLmhvc3QpLnRoZW4oYXN5bmMgaSA9PiB7XG5cdFx0XHRcdFx0XHR0aGlzLmluc3RhbmNlc1JlcG9zaXRvcnkuZGVjcmVtZW50KHsgaWQ6IGkuaWQgfSwgJ25vdGVzQ291bnQnLCAxKTtcblx0XHRcdFx0XHRcdGlmICh0aGlzLm1ldGEuZW5hYmxlQ2hhcnRzRm9yRmVkZXJhdGVkSW5zdGFuY2VzKSB7XG5cdFx0XHRcdFx0XHRcdHRoaXMuaW5zdGFuY2VDaGFydC51cGRhdGVOb3RlKGkuaG9zdCwgbm90ZSwgZmFsc2UpO1xuXHRcdFx0XHRcdFx0fVxuXHRcdFx0XHRcdH0pO1xuXHRcdFx0XHR9XG5cdFx0XHR9XG5cdFx0fVxuXG5cdFx0dGhpcy5zZWFyY2hTZXJ2aWNlLnVuaW5kZXhOb3RlKG5vdGUpO1xuXG5cdFx0YXdhaXQgdGhpcy5ub3Rlc1JlcG9zaXRvcnkuZGVsZXRlKHtcblx0XHRcdGlkOiBub3RlLmlkLFxuXHRcdFx0dXNlcklkOiB1c2VyLmlkLFxuXHRcdH0pO1xuXG5cdFx0aWYgKGRlbGV0ZXIgJiYgKG5vdGUudXNlcklkICE9PSBkZWxldGVyLmlkKSkge1xuXHRcdFx0Y29uc3QgdXNlciA9IGF3YWl0IHRoaXMudXNlcnNSZXBvc2l0b3J5LmZpbmRPbmVCeU9yRmFpbCh7IGlkOiBub3RlLnVzZXJJZCB9KTtcblx0XHRcdHRoaXMubW9kZXJhdGlvbkxvZ1NlcnZpY2UubG9nKGRlbGV0ZXIsICdkZWxldGVOb3RlJywge1xuXHRcdFx0XHRub3RlSWQ6IG5vdGUuaWQsXG5cdFx0XHRcdG5vdGVVc2VySWQ6IG5vdGUudXNlcklkLFxuXHRcdFx0XHRub3RlVXNlclVzZXJuYW1lOiB1c2VyLnVzZXJuYW1lLFxuXHRcdFx0XHRub3RlVXNlckhvc3Q6IHVzZXIuaG9zdCxcblx0XHRcdFx0bm90ZTogbm90ZSxcblx0XHRcdH0pO1xuXHRcdH1cblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwcml2YXRlIGFzeW5jIGdldE1lbnRpb25lZFJlbW90ZVVzZXJzKG5vdGU6IE1pTm90ZSkge1xuXHRcdGNvbnN0IHdoZXJlID0gW10gYXMgYW55W107XG5cblx0XHQvLyBtZW50aW9uIC8gcmVwbHkgLyBkbVxuXHRcdGNvbnN0IHVyaXMgPSAoSlNPTi5wYXJzZShub3RlLm1lbnRpb25lZFJlbW90ZVVzZXJzKSBhcyBJTWVudGlvbmVkUmVtb3RlVXNlcnMpLm1hcCh4ID0+IHgudXJpKTtcblx0XHRpZiAodXJpcy5sZW5ndGggPiAwKSB7XG5cdFx0XHR3aGVyZS5wdXNoKFxuXHRcdFx0XHR7IHVyaTogSW4odXJpcykgfSxcblx0XHRcdCk7XG5cdFx0fVxuXG5cdFx0Ly8gcmVub3RlIC8gcXVvdGVcblx0XHRpZiAobm90ZS5yZW5vdGVVc2VySWQpIHtcblx0XHRcdHdoZXJlLnB1c2goe1xuXHRcdFx0XHRpZDogbm90ZS5yZW5vdGVVc2VySWQsXG5cdFx0XHR9KTtcblx0XHR9XG5cblx0XHRpZiAod2hlcmUubGVuZ3RoID09PSAwKSByZXR1cm4gW107XG5cblx0XHRyZXR1cm4gYXdhaXQgdGhpcy51c2Vyc1JlcG9zaXRvcnkuZmluZCh7XG5cdFx0XHR3aGVyZSxcblx0XHR9KSBhcyBNaVJlbW90ZVVzZXJbXTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwcml2YXRlIGFzeW5jIGdldFJlbm90ZWRPclJlcGxpZWRSZW1vdGVVc2Vycyhub3RlOiBNaU5vdGUpIHtcblx0XHRjb25zdCBxdWVyeSA9IHRoaXMubm90ZXNSZXBvc2l0b3J5LmNyZWF0ZVF1ZXJ5QnVpbGRlcignbm90ZScpXG5cdFx0XHQubGVmdEpvaW5BbmRTZWxlY3QoJ25vdGUudXNlcicsICd1c2VyJylcblx0XHRcdC53aGVyZShuZXcgQnJhY2tldHMocWIgPT4ge1xuXHRcdFx0XHRxYi5vcldoZXJlKCdub3RlLnJlbm90ZUlkID0gOnJlbm90ZUlkJywgeyByZW5vdGVJZDogbm90ZS5pZCB9KTtcblx0XHRcdFx0cWIub3JXaGVyZSgnbm90ZS5yZXBseUlkID0gOnJlcGx5SWQnLCB7IHJlcGx5SWQ6IG5vdGUuaWQgfSk7XG5cdFx0XHR9KSlcblx0XHRcdC5hbmRXaGVyZSh7IHVzZXJIb3N0OiBOb3QoSXNOdWxsKCkpIH0pO1xuXHRcdGNvbnN0IG5vdGVzID0gYXdhaXQgcXVlcnkuZ2V0TWFueSgpIGFzIChNaU5vdGUgJiB7IHVzZXI6IE1pUmVtb3RlVXNlciB9KVtdO1xuXHRcdGNvbnN0IHJlbW90ZVVzZXJzID0gbm90ZXMubWFwKCh7IHVzZXIgfSkgPT4gdXNlcik7XG5cdFx0cmV0dXJuIHJlbW90ZVVzZXJzO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHByaXZhdGUgYXN5bmMgZGVsaXZlclRvQ29uY2VybmVkKHVzZXI6IHsgaWQ6IE1pTG9jYWxVc2VyWydpZCddOyBob3N0OiBudWxsOyB9LCBub3RlOiBNaU5vdGUsIGNvbnRlbnQ6IGFueSkge1xuXHRcdHRoaXMuYXBEZWxpdmVyTWFuYWdlclNlcnZpY2UuZGVsaXZlclRvRm9sbG93ZXJzKHVzZXIsIGNvbnRlbnQpO1xuXHRcdHRoaXMucmVsYXlTZXJ2aWNlLmRlbGl2ZXJUb1JlbGF5cyh1c2VyLCBjb250ZW50KTtcblx0XHR0aGlzLmFwRGVsaXZlck1hbmFnZXJTZXJ2aWNlLmRlbGl2ZXJUb1VzZXJzKHVzZXIsIGNvbnRlbnQsIFtcblx0XHRcdC4uLmF3YWl0IHRoaXMuZ2V0TWVudGlvbmVkUmVtb3RlVXNlcnMobm90ZSksXG5cdFx0XHQuLi5hd2FpdCB0aGlzLmdldFJlbm90ZWRPclJlcGxpZWRSZW1vdGVVc2Vycyhub3RlKSxcblx0XHRdKTtcblx0fVxufVxuIl0sIm5hbWVzIjpbIkJyYWNrZXRzIiwiSW4iLCJJc051bGwiLCJOb3QiLCJJbmplY3RhYmxlIiwiSW5qZWN0IiwiUmVsYXlTZXJ2aWNlIiwiRmVkZXJhdGVkSW5zdGFuY2VTZXJ2aWNlIiwiREkiLCJOb3Rlc0NoYXJ0IiwiUGVyVXNlck5vdGVzQ2hhcnQiLCJJbnN0YW5jZUNoYXJ0IiwiR2xvYmFsRXZlbnRTZXJ2aWNlIiwiQXBSZW5kZXJlclNlcnZpY2UiLCJBcERlbGl2ZXJNYW5hZ2VyU2VydmljZSIsIlVzZXJFbnRpdHlTZXJ2aWNlIiwiYmluZFRoaXMiLCJTZWFyY2hTZXJ2aWNlIiwiTW9kZXJhdGlvbkxvZ1NlcnZpY2UiLCJpc1F1b3RlIiwiaXNSZW5vdGUiLCJOb3RlRGVsZXRlU2VydmljZSIsImNvbmZpZyIsIm1ldGEiLCJ1c2Vyc1JlcG9zaXRvcnkiLCJub3Rlc1JlcG9zaXRvcnkiLCJpbnN0YW5jZXNSZXBvc2l0b3J5IiwidXNlckVudGl0eVNlcnZpY2UiLCJnbG9iYWxFdmVudFNlcnZpY2UiLCJyZWxheVNlcnZpY2UiLCJmZWRlcmF0ZWRJbnN0YW5jZVNlcnZpY2UiLCJhcFJlbmRlcmVyU2VydmljZSIsImFwRGVsaXZlck1hbmFnZXJTZXJ2aWNlIiwic2VhcmNoU2VydmljZSIsIm1vZGVyYXRpb25Mb2dTZXJ2aWNlIiwibm90ZXNDaGFydCIsInBlclVzZXJOb3Rlc0NoYXJ0IiwiaW5zdGFuY2VDaGFydCIsImRlbGV0ZSIsInVzZXIiLCJub3RlIiwicXVpZXQiLCJkZWxldGVyIiwiZGVsZXRlZEF0IiwiRGF0ZSIsInJlcGx5SWQiLCJkZWNyZW1lbnQiLCJpZCIsInB1Ymxpc2hOb3RlU3RyZWFtIiwiaXNMb2NhbFVzZXIiLCJsb2NhbE9ubHkiLCJyZW5vdGUiLCJmaW5kT25lQnkiLCJyZW5vdGVJZCIsImNvbnRlbnQiLCJhZGRDb250ZXh0IiwicmVuZGVyVW5kbyIsInJlbmRlckFubm91bmNlIiwidXJpIiwidXJsIiwicmVuZGVyRGVsZXRlIiwicmVuZGVyVG9tYnN0b25lIiwiZGVsaXZlclRvQ29uY2VybmVkIiwidXBkYXRlIiwiZW5hYmxlQ2hhcnRzRm9yUmVtb3RlVXNlciIsImhvc3QiLCJlbmFibGVTdGF0c0ZvckZlZGVyYXRlZEluc3RhbmNlcyIsImlzUmVtb3RlVXNlciIsImZldGNoT3JSZWdpc3RlciIsInRoZW4iLCJpIiwiZW5hYmxlQ2hhcnRzRm9yRmVkZXJhdGVkSW5zdGFuY2VzIiwidXBkYXRlTm90ZSIsInVuaW5kZXhOb3RlIiwidXNlcklkIiwiZmluZE9uZUJ5T3JGYWlsIiwibG9nIiwibm90ZUlkIiwibm90ZVVzZXJJZCIsIm5vdGVVc2VyVXNlcm5hbWUiLCJ1c2VybmFtZSIsIm5vdGVVc2VySG9zdCIsImdldE1lbnRpb25lZFJlbW90ZVVzZXJzIiwid2hlcmUiLCJ1cmlzIiwiSlNPTiIsInBhcnNlIiwibWVudGlvbmVkUmVtb3RlVXNlcnMiLCJtYXAiLCJ4IiwibGVuZ3RoIiwicHVzaCIsInJlbm90ZVVzZXJJZCIsImZpbmQiLCJnZXRSZW5vdGVkT3JSZXBsaWVkUmVtb3RlVXNlcnMiLCJxdWVyeSIsImNyZWF0ZVF1ZXJ5QnVpbGRlciIsImxlZnRKb2luQW5kU2VsZWN0IiwicWIiLCJvcldoZXJlIiwiYW5kV2hlcmUiLCJ1c2VySG9zdCIsIm5vdGVzIiwiZ2V0TWFueSIsInJlbW90ZVVzZXJzIiwiZGVsaXZlclRvRm9sbG93ZXJzIiwiZGVsaXZlclRvUmVsYXlzIiwiZGVsaXZlclRvVXNlcnMiXSwibWFwcGluZ3MiOiI7Ozs7Ozs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBU0EsUUFBUSxFQUFFQyxFQUFFLEVBQUVDLE1BQU0sRUFBRUMsR0FBRyxRQUFRLFVBQVU7QUFDcEQsU0FBU0MsVUFBVSxFQUFFQyxNQUFNLFFBQVEsaUJBQWlCO0FBSXBELFNBQVNDLFlBQVksUUFBUSxvQkFBeUI7QUFDdEQsU0FBU0Msd0JBQXdCLFFBQVEsZ0NBQXFDO0FBQzlFLFNBQVNDLEVBQUUsUUFBUSxtQkFBa0I7QUFFckMsT0FBT0MsZ0JBQWdCLDBCQUErQjtBQUN0RCxPQUFPQyx1QkFBdUIsbUNBQXdDO0FBQ3RFLE9BQU9DLG1CQUFtQiw2QkFBa0M7QUFDNUQsU0FBU0Msa0JBQWtCLFFBQVEsMEJBQStCO0FBQ2xFLFNBQVNDLGlCQUFpQixRQUFRLHFDQUEwQztBQUM1RSxTQUFTQyx1QkFBdUIsUUFBUSwyQ0FBZ0Q7QUFDeEYsU0FBU0MsaUJBQWlCLFFBQVEsa0NBQXVDO0FBQ3pFLFNBQVNDLFFBQVEsUUFBUSxtQkFBa0I7QUFDM0MsU0FBU0MsYUFBYSxRQUFRLHFCQUEwQjtBQUN4RCxTQUFTQyxvQkFBb0IsUUFBUSw0QkFBaUM7QUFDdEUsU0FBU0MsT0FBTyxFQUFFQyxRQUFRLFFBQVEsdUJBQXNCO0FBR3hELE9BQU8sTUFBTUM7Ozs7Ozs7Ozs7Ozs7Ozs7O0lBQ1osWUFDQyxBQUNRQyxNQUFjLEVBRXRCLEFBQ1FDLElBQVksRUFFcEIsQUFDUUMsZUFBZ0MsRUFFeEMsQUFDUUMsZUFBZ0MsRUFFeEMsQUFDUUMsbUJBQXdDLEVBRWhELEFBQVFDLGlCQUFvQyxFQUM1QyxBQUFRQyxrQkFBc0MsRUFDOUMsQUFBUUMsWUFBMEIsRUFDbEMsQUFBUUMsd0JBQWtELEVBQzFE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