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
import { In } from "typeorm";
import { DI } from "../di-symbols.js";
import { bindThis } from "../decorators.js";
import { RoleService } from "./RoleService.js";
import { IdService } from "./IdService.js";
import { IdentifiableError } from "../misc/identifiable-error.js";
import { isRenote, isQuote } from "../misc/is-renote.js";
import { NoteEntityService } from "./entities/NoteEntityService.js";
import { QueueService } from "./QueueService.js";
export class NoteDraftService {
    blockingsRepository;
    noteDraftsRepository;
    notesRepository;
    usersRepository;
    driveFilesRepository;
    channelsRepository;
    roleService;
    idService;
    noteEntityService;
    queueService;
    constructor(blockingsRepository, noteDraftsRepository, notesRepository, usersRepository, driveFilesRepository, channelsRepository, roleService, idService, noteEntityService, queueService){
        this.blockingsRepository = blockingsRepository;
        this.noteDraftsRepository = noteDraftsRepository;
        this.notesRepository = notesRepository;
        this.usersRepository = usersRepository;
        this.driveFilesRepository = driveFilesRepository;
        this.channelsRepository = channelsRepository;
        this.roleService = roleService;
        this.idService = idService;
        this.noteEntityService = noteEntityService;
        this.queueService = queueService;
    }
    async get(me, draftId) {
        const draft = await this.noteDraftsRepository.findOneBy({
            id: draftId,
            userId: me.id
        });
        return draft;
    }
    async create(me, data) {
        //#region check draft limit
        const policies = await this.roleService.getUserPolicies(me.id);
        const currentCount = await this.noteDraftsRepository.countBy({
            userId: me.id
        });
        if (currentCount >= policies.noteDraftLimit) {
            throw new IdentifiableError('9ee33bbe-fde3-4c71-9b51-e50492c6b9c8', 'Too many drafts');
        }
        if (data.isActuallyScheduled) {
            const currentScheduledCount = await this.noteDraftsRepository.countBy({
                userId: me.id,
                isActuallyScheduled: true
            });
            if (currentScheduledCount >= policies.scheduledNoteLimit) {
                throw new IdentifiableError('c3275f19-4558-4c59-83e1-4f684b5fab66', 'Too many scheduled notes');
            }
        }
        //#endregion
        await this.validate(me, data);
        const draft = await this.noteDraftsRepository.insertOne({
            ...data,
            id: this.idService.gen(),
            userId: me.id
        });
        if (draft.scheduledAt && draft.isActuallyScheduled) {
            this.schedule(draft);
        }
        return draft;
    }
    async update(me, draftId, data) {
        const draft = await this.noteDraftsRepository.findOneBy({
            id: draftId,
            userId: me.id
        });
        if (draft == null) {
            throw new IdentifiableError('49cd6b9d-848e-41ee-b0b9-adaca711a6b1', 'No such note draft');
        }
        //#region check draft limit
        const policies = await this.roleService.getUserPolicies(me.id);
        if (!draft.isActuallyScheduled && data.isActuallyScheduled) {
            const currentScheduledCount = await this.noteDraftsRepository.countBy({
                userId: me.id,
                isActuallyScheduled: true
            });
            if (currentScheduledCount >= policies.scheduledNoteLimit) {
                throw new IdentifiableError('bacdf856-5c51-4159-b88a-804fa5103be5', 'Too many scheduled notes');
            }
        }
        //#endregion
        await this.validate(me, data);
        const updatedDraft = await this.noteDraftsRepository.createQueryBuilder().update().set(data).where('id = :id', {
            id: draftId
        }).returning('*').execute().then((response)=>response.raw[0]);
        this.clearSchedule(draftId).then(()=>{
            if (updatedDraft.scheduledAt != null && updatedDraft.isActuallyScheduled) {
                this.schedule(updatedDraft);
            }
        });
        return updatedDraft;
    }
    async delete(me, draftId) {
        const draft = await this.noteDraftsRepository.findOneBy({
            id: draftId,
            userId: me.id
        });
        if (draft == null) {
            throw new IdentifiableError('49cd6b9d-848e-41ee-b0b9-adaca711a6b1', 'No such note draft');
        }
        await this.noteDraftsRepository.delete(draft.id);
        this.clearSchedule(draftId);
    }
    async getDraft(me, draftId) {
        const draft = await this.noteDraftsRepository.findOneBy({
            id: draftId,
            userId: me.id
        });
        if (draft == null) {
            throw new IdentifiableError('49cd6b9d-848e-41ee-b0b9-adaca711a6b1', 'No such note draft');
        }
        return draft;
    }
    async validate(me, data) {
        if (data.isActuallyScheduled) {
            if (data.scheduledAt == null) {
                throw new IdentifiableError('94a89a43-3591-400a-9c17-dd166e71fdfa', 'scheduledAt is required when isActuallyScheduled is true');
            } else if (data.scheduledAt.getTime() < Date.now()) {
                throw new IdentifiableError('b34d0c1b-996f-4e34-a428-c636d98df457', 'scheduledAt must be in the future');
            }
        }
        if (data.pollExpiresAt != null) {
            if (data.pollExpiresAt.getTime() < Date.now()) {
                throw new IdentifiableError('04da457d-b083-4055-9082-955525eda5a5', 'Cannot create expired poll');
            }
        }
        //#region visibleUsers
        let _visibleUsers = [];
        if (data.visibleUserIds != null && data.visibleUserIds.length > 0) {
            _visibleUsers = await this.usersRepository.findBy({
                id: In(data.visibleUserIds)
            });
        }
        //#endregion
        //#region files
        let files = [];
        const fileIds = data.fileIds ?? null;
        if (fileIds != null && fileIds.length > 0) {
            files = await this.driveFilesRepository.createQueryBuilder('file').where('file.userId = :userId AND file.id IN (:...fileIds)', {
                userId: me.id,
                fileIds: fileIds
            }).orderBy('array_position(ARRAY[:...fileIds], "id"::text)').setParameters({
                fileIds
            }).getMany();
            if (files.length !== fileIds.length) {
                throw new IdentifiableError('b6992544-63e7-67f0-fa7f-32444b1b5306', 'No such drive file');
            }
        }
        //#endregion
        //#region renote
        let renote = null;
        if (data.renoteId != null) {
            renote = await this.notesRepository.findOneBy({
                id: data.renoteId
            });
            if (renote == null) {
                throw new IdentifiableError('64929870-2540-4d11-af41-3b484d78c956', 'No such renote');
            } else if (isRenote(renote) && !isQuote(renote)) {
                throw new IdentifiableError('76cc5583-5a14-4ad3-8717-0298507e32db', 'Cannot renote');
            }
            // Check blocking
            if (renote.userId !== me.id) {
                const blockExist = await this.blockingsRepository.exists({
                    where: {
                        blockerId: renote.userId,
                        blockeeId: me.id
                    }
                });
                if (blockExist) {
                    throw new IdentifiableError('075ca298-e6e7-485a-b570-51a128bb5168', 'You have been blocked by the user');
                }
            }
            if (renote.visibility === 'followers' && renote.userId !== me.id) {
                // 他人のfollowers noteはreject
                throw new IdentifiableError('81eb8188-aea1-4e35-9a8f-3334a3be9855', 'Cannot Renote Due to Visibility');
            } else if (renote.visibility === 'specified') {
                // specified / direct noteはreject
                throw new IdentifiableError('81eb8188-aea1-4e35-9a8f-3334a3be9855', 'Cannot Renote Due to Visibility');
            }
            if (renote.channelId && renote.channelId !== data.channelId) {
                // チャンネルのノートに対しリノート要求がきたとき、チャンネル外へのリノート可否をチェック
                // リノートのユースケースのうち、チャンネル内→チャンネル外は少数だと考えられるため、JOINはせず必要な時に都度取得する
                const renoteChannel = await this.channelsRepository.findOneBy({
                    id: renote.channelId
                });
                if (renoteChannel == null) {
                    // リノートしたいノートが書き込まれているチャンネルがない
                    throw new IdentifiableError('6815399a-6f13-4069-b60d-ed5156249d12', 'No such channel');
                } else if (!renoteChannel.allowRenoteToExternal) {
                    // リノート作成のリクエストだが、対象チャンネルがリノート禁止だった場合
                    throw new IdentifiableError('ed1952ac-2d26-4957-8b30-2deda76bedf7', 'Cannot Renote to External');
                }
            }
        }
        //#endregion
        //#region reply
        let reply = null;
        if (data.replyId != null) {
            // Fetch reply
            reply = await this.notesRepository.findOneBy({
                id: data.replyId
            });
            if (reply == null) {
                throw new IdentifiableError('c4721841-22fc-4bb7-ad3d-897ef1d375b5', 'No such reply');
            } else if (isRenote(reply) && !isQuote(reply)) {
                throw new IdentifiableError('e6c10b57-2c09-4da3-bd4d-eda05d51d140', 'Cannot reply To Pure Renote');
            } else if (!await this.noteEntityService.isVisibleForMe(reply, me.id)) {
                throw new IdentifiableError('593c323c-6b6a-4501-a25c-2f36bd2a93d6', 'Cannot reply To Invisible Note');
            } else if (reply.visibility === 'specified' && data.visibility !== 'specified') {
                throw new IdentifiableError('215dbc76-336c-4d2a-9605-95766ba7dab0', 'Cannot reply To Specified Note With Extended Visibility');
            }
            // Check blocking
            if (reply.userId !== me.id) {
                const blockExist = await this.blockingsRepository.exists({
                    where: {
                        blockerId: reply.userId,
                        blockeeId: me.id
                    }
                });
                if (blockExist) {
                    throw new IdentifiableError('075ca298-e6e7-485a-b570-51a128bb5168', 'You have been blocked by the user');
                }
            }
        }
        //#endregion
        //#region channel
        let channel = null;
        if (data.channelId != null) {
            channel = await this.channelsRepository.findOneBy({
                id: data.channelId,
                isArchived: false
            });
            if (channel == null) {
                throw new IdentifiableError('6815399a-6f13-4069-b60d-ed5156249d12', 'No such channel');
            }
        }
    //#endregion
    }
    async schedule(draft) {
        if (!draft.isActuallyScheduled) return;
        if (draft.scheduledAt == null) return;
        if (draft.scheduledAt.getTime() <= Date.now()) return;
        const delay = draft.scheduledAt.getTime() - Date.now();
        this.queueService.postScheduledNoteQueue.add(draft.id, {
            noteDraftId: draft.id
        }, {
            delay,
            removeOnComplete: {
                age: 3600 * 24 * 7,
                count: 30
            },
            removeOnFail: {
                age: 3600 * 24 * 7,
                count: 100
            }
        });
    }
    async clearSchedule(draftId) {
        // TODO: 線形探索なのをどうにかする
        const jobs = await this.queueService.postScheduledNoteQueue.getJobs([
            'delayed',
            'waiting',
            'active'
        ]);
        for (const job of jobs){
            if (job.data.noteDraftId === draftId) {
                await job.remove();
            }
        }
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiLocalUser === "undefined" ? Object : MiLocalUser,
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], NoteDraftService.prototype, "get", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiLocalUser === "undefined" ? Object : MiLocalUser,
        typeof NoteDraftOptions === "undefined" ? Object : NoteDraftOptions
    ]),
    _ts_metadata("design:returntype", Promise)
], NoteDraftService.prototype, "create", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiLocalUser === "undefined" ? Object : MiLocalUser,
        Object,
        typeof Partial === "undefined" ? Object : Partial
    ]),
    _ts_metadata("design:returntype", Promise)
], NoteDraftService.prototype, "update", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiLocalUser === "undefined" ? Object : MiLocalUser,
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], NoteDraftService.prototype, "delete", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiLocalUser === "undefined" ? Object : MiLocalUser,
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], NoteDraftService.prototype, "getDraft", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiLocalUser === "undefined" ? Object : MiLocalUser,
        typeof Partial === "undefined" ? Object : Partial
    ]),
    _ts_metadata("design:returntype", Promise)
], NoteDraftService.prototype, "validate", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiNoteDraft === "undefined" ? Object : MiNoteDraft
    ]),
    _ts_metadata("design:returntype", Promise)
], NoteDraftService.prototype, "schedule", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], NoteDraftService.prototype, "clearSchedule", null);
NoteDraftService = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.blockingsRepository)),
    _ts_param(1, Inject(DI.noteDraftsRepository)),
    _ts_param(2, Inject(DI.notesRepository)),
    _ts_param(3, Inject(DI.usersRepository)),
    _ts_param(4, Inject(DI.driveFilesRepository)),
    _ts_param(5, Inject(DI.channelsRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof BlockingsRepository === "undefined" ? Object : BlockingsRepository,
        typeof NoteDraftsRepository === "undefined" ? Object : NoteDraftsRepository,
        typeof NotesRepository === "undefined" ? Object : NotesRepository,
        typeof UsersRepository === "undefined" ? Object : UsersRepository,
        typeof DriveFilesRepository === "undefined" ? Object : DriveFilesRepository,
        typeof ChannelsRepository === "undefined" ? Object : ChannelsRepository,
        typeof RoleService === "undefined" ? Object : RoleService,
        typeof IdService === "undefined" ? Object : IdService,
        typeof NoteEntityService === "undefined" ? Object : NoteEntityService,
        typeof QueueService === "undefined" ? Object : QueueService
    ])
], NoteDraftService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9jb3JlL05vdGVEcmFmdFNlcnZpY2UudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEluamVjdCwgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB7IEluIH0gZnJvbSAndHlwZW9ybSc7XG5pbXBvcnQgeyBESSB9IGZyb20gJ0AvZGktc3ltYm9scy5qcyc7XG5pbXBvcnQgdHlwZSB7IE1pTm90ZURyYWZ0LCBOb3RlRHJhZnRzUmVwb3NpdG9yeSwgTWlOb3RlLCBNaURyaXZlRmlsZSwgTWlDaGFubmVsLCBVc2Vyc1JlcG9zaXRvcnksIERyaXZlRmlsZXNSZXBvc2l0b3J5LCBOb3Rlc1JlcG9zaXRvcnksIEJsb2NraW5nc1JlcG9zaXRvcnksIENoYW5uZWxzUmVwb3NpdG9yeSB9IGZyb20gJ0AvbW9kZWxzL18uanMnO1xuaW1wb3J0IHsgYmluZFRoaXMgfSBmcm9tICdAL2RlY29yYXRvcnMuanMnO1xuaW1wb3J0IHsgUm9sZVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvUm9sZVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgSWRTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL0lkU2VydmljZS5qcyc7XG5pbXBvcnQgdHlwZSB7IE1pTG9jYWxVc2VyLCBNaVVzZXIgfSBmcm9tICdAL21vZGVscy9Vc2VyLmpzJztcbmltcG9ydCB7IElkZW50aWZpYWJsZUVycm9yIH0gZnJvbSAnQC9taXNjL2lkZW50aWZpYWJsZS1lcnJvci5qcyc7XG5pbXBvcnQgeyBpc1Jlbm90ZSwgaXNRdW90ZSB9IGZyb20gJ0AvbWlzYy9pcy1yZW5vdGUuanMnO1xuaW1wb3J0IHsgTm90ZUVudGl0eVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvZW50aXRpZXMvTm90ZUVudGl0eVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgUXVldWVTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL1F1ZXVlU2VydmljZS5qcyc7XG5cbmV4cG9ydCB0eXBlIE5vdGVEcmFmdE9wdGlvbnMgPSBPbWl0PE1pTm90ZURyYWZ0LCAnaWQnIHwgJ3VzZXJJZCcgfCAndXNlcicgfCAncmVwbHknIHwgJ3Jlbm90ZScgfCAnY2hhbm5lbCc+O1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgY2xhc3MgTm90ZURyYWZ0U2VydmljZSB7XG5cdGNvbnN0cnVjdG9yKFxuXHRcdEBJbmplY3QoREkuYmxvY2tpbmdzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIGJsb2NraW5nc1JlcG9zaXRvcnk6IEJsb2NraW5nc1JlcG9zaXRvcnksXG5cblx0XHRASW5qZWN0KERJLm5vdGVEcmFmdHNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgbm90ZURyYWZ0c1JlcG9zaXRvcnk6IE5vdGVEcmFmdHNSZXBvc2l0b3J5LFxuXG5cdFx0QEluamVjdChESS5ub3Rlc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSBub3Rlc1JlcG9zaXRvcnk6IE5vdGVzUmVwb3NpdG9yeSxcblxuXHRcdEBJbmplY3QoREkudXNlcnNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgdXNlcnNSZXBvc2l0b3J5OiBVc2Vyc1JlcG9zaXRvcnksXG5cblx0XHRASW5qZWN0KERJLmRyaXZlRmlsZXNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgZHJpdmVGaWxlc1JlcG9zaXRvcnk6IERyaXZlRmlsZXNSZXBvc2l0b3J5LFxuXG5cdFx0QEluamVjdChESS5jaGFubmVsc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSBjaGFubmVsc1JlcG9zaXRvcnk6IENoYW5uZWxzUmVwb3NpdG9yeSxcblxuXHRcdHByaXZhdGUgcm9sZVNlcnZpY2U6IFJvbGVTZXJ2aWNlLFxuXHRcdHByaXZhdGUgaWRTZXJ2aWNlOiBJZFNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBub3RlRW50aXR5U2VydmljZTogTm90ZUVudGl0eVNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBxdWV1ZVNlcnZpY2U6IFF1ZXVlU2VydmljZSxcblx0KSB7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIGdldChtZTogTWlMb2NhbFVzZXIsIGRyYWZ0SWQ6IE1pTm90ZURyYWZ0WydpZCddKTogUHJvbWlzZTxNaU5vdGVEcmFmdCB8IG51bGw+IHtcblx0XHRjb25zdCBkcmFmdCA9IGF3YWl0IHRoaXMubm90ZURyYWZ0c1JlcG9zaXRvcnkuZmluZE9uZUJ5KHtcblx0XHRcdGlkOiBkcmFmdElkLFxuXHRcdFx0dXNlcklkOiBtZS5pZCxcblx0XHR9KTtcblxuXHRcdHJldHVybiBkcmFmdDtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgY3JlYXRlKG1lOiBNaUxvY2FsVXNlciwgZGF0YTogTm90ZURyYWZ0T3B0aW9ucyk6IFByb21pc2U8TWlOb3RlRHJhZnQ+IHtcblx0XHQvLyNyZWdpb24gY2hlY2sgZHJhZnQgbGltaXRcblx0XHRjb25zdCBwb2xpY2llcyA9IGF3YWl0IHRoaXMucm9sZVNlcnZpY2UuZ2V0VXNlclBvbGljaWVzKG1lLmlkKTtcblxuXHRcdGNvbnN0IGN1cnJlbnRDb3VudCA9IGF3YWl0IHRoaXMubm90ZURyYWZ0c1JlcG9zaXRvcnkuY291bnRCeSh7XG5cdFx0XHR1c2VySWQ6IG1lLmlkLFxuXHRcdH0pO1xuXHRcdGlmIChjdXJyZW50Q291bnQgPj0gcG9saWNpZXMubm90ZURyYWZ0TGltaXQpIHtcblx0XHRcdHRocm93IG5ldyBJZGVudGlmaWFibGVFcnJvcignOWVlMzNiYmUtZmRlMy00YzcxLTliNTEtZTUwNDkyYzZiOWM4JywgJ1RvbyBtYW55IGRyYWZ0cycpO1xuXHRcdH1cblxuXHRcdGlmIChkYXRhLmlzQWN0dWFsbHlTY2hlZHVsZWQpIHtcblx0XHRcdGNvbnN0IGN1cnJlbnRTY2hlZHVsZWRDb3VudCA9IGF3YWl0IHRoaXMubm90ZURyYWZ0c1JlcG9zaXRvcnkuY291bnRCeSh7XG5cdFx0XHRcdHVzZXJJZDogbWUuaWQsXG5cdFx0XHRcdGlzQWN0dWFsbHlTY2hlZHVsZWQ6IHRydWUsXG5cdFx0XHR9KTtcblx0XHRcdGlmIChjdXJyZW50U2NoZWR1bGVkQ291bnQgPj0gcG9saWNpZXMuc2NoZWR1bGVkTm90ZUxpbWl0KSB7XG5cdFx0XHRcdHRocm93IG5ldyBJZGVudGlmaWFibGVFcnJvcignYzMyNzVmMTktNDU1OC00YzU5LTgzZTEtNGY2ODRiNWZhYjY2JywgJ1RvbyBtYW55IHNjaGVkdWxlZCBub3RlcycpO1xuXHRcdFx0fVxuXHRcdH1cblx0XHQvLyNlbmRyZWdpb25cblxuXHRcdGF3YWl0IHRoaXMudmFsaWRhdGUobWUsIGRhdGEpO1xuXG5cdFx0Y29uc3QgZHJhZnQgPSBhd2FpdCB0aGlzLm5vdGVEcmFmdHNSZXBvc2l0b3J5Lmluc2VydE9uZSh7XG5cdFx0XHQuLi5kYXRhLFxuXHRcdFx0aWQ6IHRoaXMuaWRTZXJ2aWNlLmdlbigpLFxuXHRcdFx0dXNlcklkOiBtZS5pZCxcblx0XHR9KTtcblxuXHRcdGlmIChkcmFmdC5zY2hlZHVsZWRBdCAmJiBkcmFmdC5pc0FjdHVhbGx5U2NoZWR1bGVkKSB7XG5cdFx0XHR0aGlzLnNjaGVkdWxlKGRyYWZ0KTtcblx0XHR9XG5cblx0XHRyZXR1cm4gZHJhZnQ7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIHVwZGF0ZShtZTogTWlMb2NhbFVzZXIsIGRyYWZ0SWQ6IE1pTm90ZURyYWZ0WydpZCddLCBkYXRhOiBQYXJ0aWFsPE5vdGVEcmFmdE9wdGlvbnM+KTogUHJvbWlzZTxNaU5vdGVEcmFmdD4ge1xuXHRcdGNvbnN0IGRyYWZ0ID0gYXdhaXQgdGhpcy5ub3RlRHJhZnRzUmVwb3NpdG9yeS5maW5kT25lQnkoe1xuXHRcdFx0aWQ6IGRyYWZ0SWQsXG5cdFx0XHR1c2VySWQ6IG1lLmlkLFxuXHRcdH0pO1xuXG5cdFx0aWYgKGRyYWZ0ID09IG51bGwpIHtcblx0XHRcdHRocm93IG5ldyBJZGVudGlmaWFibGVFcnJvcignNDljZDZiOWQtODQ4ZS00MWVlLWIwYjktYWRhY2E3MTFhNmIxJywgJ05vIHN1Y2ggbm90ZSBkcmFmdCcpO1xuXHRcdH1cblxuXHRcdC8vI3JlZ2lvbiBjaGVjayBkcmFmdCBsaW1pdFxuXHRcdGNvbnN0IHBvbGljaWVzID0gYXdhaXQgdGhpcy5yb2xlU2VydmljZS5nZXRVc2VyUG9saWNpZXMobWUuaWQpO1xuXG5cdFx0aWYgKCFkcmFmdC5pc0FjdHVhbGx5U2NoZWR1bGVkICYmIGRhdGEuaXNBY3R1YWxseVNjaGVkdWxlZCkge1xuXHRcdFx0Y29uc3QgY3VycmVudFNjaGVkdWxlZENvdW50ID0gYXdhaXQgdGhpcy5ub3RlRHJhZnRzUmVwb3NpdG9yeS5jb3VudEJ5KHtcblx0XHRcdFx0dXNlcklkOiBtZS5pZCxcblx0XHRcdFx0aXNBY3R1YWxseVNjaGVkdWxlZDogdHJ1ZSxcblx0XHRcdH0pO1xuXHRcdFx0aWYgKGN1cnJlbnRTY2hlZHVsZWRDb3VudCA+PSBwb2xpY2llcy5zY2hlZHVsZWROb3RlTGltaXQpIHtcblx0XHRcdFx0dGhyb3cgbmV3IElkZW50aWZpYWJsZUVycm9yKCdiYWNkZjg1Ni01YzUxLTQxNTktYjg4YS04MDRmYTUxMDNiZTUnLCAnVG9vIG1hbnkgc2NoZWR1bGVkIG5vdGVzJyk7XG5cdFx0XHR9XG5cdFx0fVxuXHRcdC8vI2VuZHJlZ2lvblxuXG5cdFx0YXdhaXQgdGhpcy52YWxpZGF0ZShtZSwgZGF0YSk7XG5cblx0XHRjb25zdCB1cGRhdGVkRHJhZnQgPSBhd2FpdCB0aGlzLm5vdGVEcmFmdHNSZXBvc2l0b3J5LmNyZWF0ZVF1ZXJ5QnVpbGRlcigpLnVwZGF0ZSgpXG5cdFx0XHQuc2V0KGRhdGEpXG5cdFx0XHQud2hlcmUoJ2lkID0gOmlkJywgeyBpZDogZHJhZnRJZCB9KVxuXHRcdFx0LnJldHVybmluZygnKicpXG5cdFx0XHQuZXhlY3V0ZSgpXG5cdFx0XHQudGhlbigocmVzcG9uc2UpID0+IHJlc3BvbnNlLnJhd1swXSk7XG5cblx0XHR0aGlzLmNsZWFyU2NoZWR1bGUoZHJhZnRJZCkudGhlbigoKSA9PiB7XG5cdFx0XHRpZiAodXBkYXRlZERyYWZ0LnNjaGVkdWxlZEF0ICE9IG51bGwgJiYgdXBkYXRlZERyYWZ0LmlzQWN0dWFsbHlTY2hlZHVsZWQpIHtcblx0XHRcdFx0dGhpcy5zY2hlZHVsZSh1cGRhdGVkRHJhZnQpO1xuXHRcdFx0fVxuXHRcdH0pO1xuXG5cdFx0cmV0dXJuIHVwZGF0ZWREcmFmdDtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgZGVsZXRlKG1lOiBNaUxvY2FsVXNlciwgZHJhZnRJZDogTWlOb3RlRHJhZnRbJ2lkJ10pOiBQcm9taXNlPHZvaWQ+IHtcblx0XHRjb25zdCBkcmFmdCA9IGF3YWl0IHRoaXMubm90ZURyYWZ0c1JlcG9zaXRvcnkuZmluZE9uZUJ5KHtcblx0XHRcdGlkOiBkcmFmdElkLFxuXHRcdFx0dXNlcklkOiBtZS5pZCxcblx0XHR9KTtcblxuXHRcdGlmIChkcmFmdCA9PSBudWxsKSB7XG5cdFx0XHR0aHJvdyBuZXcgSWRlbnRpZmlhYmxlRXJyb3IoJzQ5Y2Q2YjlkLTg0OGUtNDFlZS1iMGI5LWFkYWNhNzExYTZiMScsICdObyBzdWNoIG5vdGUgZHJhZnQnKTtcblx0XHR9XG5cblx0XHRhd2FpdCB0aGlzLm5vdGVEcmFmdHNSZXBvc2l0b3J5LmRlbGV0ZShkcmFmdC5pZCk7XG5cblx0XHR0aGlzLmNsZWFyU2NoZWR1bGUoZHJhZnRJZCk7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIGdldERyYWZ0KG1lOiBNaUxvY2FsVXNlciwgZHJhZnRJZDogTWlOb3RlRHJhZnRbJ2lkJ10pOiBQcm9taXNlPE1pTm90ZURyYWZ0PiB7XG5cdFx0Y29uc3QgZHJhZnQgPSBhd2FpdCB0aGlzLm5vdGVEcmFmdHNSZXBvc2l0b3J5LmZpbmRPbmVCeSh7XG5cdFx0XHRpZDogZHJhZnRJZCxcblx0XHRcdHVzZXJJZDogbWUuaWQsXG5cdFx0fSk7XG5cblx0XHRpZiAoZHJhZnQgPT0gbnVsbCkge1xuXHRcdFx0dGhyb3cgbmV3IElkZW50aWZpYWJsZUVycm9yKCc0OWNkNmI5ZC04NDhlLTQxZWUtYjBiOS1hZGFjYTcxMWE2YjEnLCAnTm8gc3VjaCBub3RlIGRyYWZ0Jyk7XG5cdFx0fVxuXG5cdFx0cmV0dXJuIGRyYWZ0O1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyB2YWxpZGF0ZShcblx0XHRtZTogTWlMb2NhbFVzZXIsXG5cdFx0ZGF0YTogUGFydGlhbDxOb3RlRHJhZnRPcHRpb25zPixcblx0KTogUHJvbWlzZTx2b2lkPiB7XG5cdFx0aWYgKGRhdGEuaXNBY3R1YWxseVNjaGVkdWxlZCkge1xuXHRcdFx0aWYgKGRhdGEuc2NoZWR1bGVkQXQgPT0gbnVsbCkge1xuXHRcdFx0XHR0aHJvdyBuZXcgSWRlbnRpZmlhYmxlRXJyb3IoJzk0YTg5YTQzLTM1OTEtNDAwYS05YzE3LWRkMTY2ZTcxZmRmYScsICdzY2hlZHVsZWRBdCBpcyByZXF1aXJlZCB3aGVuIGlzQWN0dWFsbHlTY2hlZHVsZWQgaXMgdHJ1ZScpO1xuXHRcdFx0fSBlbHNlIGlmIChkYXRhLnNjaGVkdWxlZEF0LmdldFRpbWUoKSA8IERhdGUubm93KCkpIHtcblx0XHRcdFx0dGhyb3cgbmV3IElkZW50aWZpYWJsZUVycm9yKCdiMzRkMGMxYi05OTZmLTRlMzQtYTQyOC1jNjM2ZDk4ZGY0NTcnLCAnc2NoZWR1bGVkQXQgbXVzdCBiZSBpbiB0aGUgZnV0dXJlJyk7XG5cdFx0XHR9XG5cdFx0fVxuXG5cdFx0aWYgKGRhdGEucG9sbEV4cGlyZXNBdCAhPSBudWxsKSB7XG5cdFx0XHRpZiAoZGF0YS5wb2xsRXhwaXJlc0F0LmdldFRpbWUoKSA8IERhdGUubm93KCkpIHtcblx0XHRcdFx0dGhyb3cgbmV3IElkZW50aWZpYWJsZUVycm9yKCcwNGRhNDU3ZC1iMDgzLTQwNTUtOTA4Mi05NTU1MjVlZGE1YTUnLCAnQ2Fubm90IGNyZWF0ZSBleHBpcmVkIHBvbGwnKTtcblx0XHRcdH1cblx0XHR9XG5cblx0XHQvLyNyZWdpb24gdmlzaWJsZVVzZXJzXG5cdFx0bGV0IF92aXNpYmxlVXNlcnM6IE1pVXNlcltdID0gW107XG5cdFx0aWYgKGRhdGEudmlzaWJsZVVzZXJJZHMgIT0gbnVsbCAmJiBkYXRhLnZpc2libGVVc2VySWRzLmxlbmd0aCA+IDApIHtcblx0XHRcdF92aXNpYmxlVXNlcnMgPSBhd2FpdCB0aGlzLnVzZXJzUmVwb3NpdG9yeS5maW5kQnkoe1xuXHRcdFx0XHRpZDogSW4oZGF0YS52aXNpYmxlVXNlcklkcyksXG5cdFx0XHR9KTtcblx0XHR9XG5cdFx0Ly8jZW5kcmVnaW9uXG5cblx0XHQvLyNyZWdpb24gZmlsZXNcblx0XHRsZXQgZmlsZXM6IE1pRHJpdmVGaWxlW10gPSBbXTtcblx0XHRjb25zdCBmaWxlSWRzID0gZGF0YS5maWxlSWRzID8/IG51bGw7XG5cdFx0aWYgKGZpbGVJZHMgIT0gbnVsbCAmJiBmaWxlSWRzLmxlbmd0aCA+IDApIHtcblx0XHRcdGZpbGVzID0gYXdhaXQgdGhpcy5kcml2ZUZpbGVzUmVwb3NpdG9yeS5jcmVhdGVRdWVyeUJ1aWxkZXIoJ2ZpbGUnKVxuXHRcdFx0XHQud2hlcmUoJ2ZpbGUudXNlcklkID0gOnVzZXJJZCBBTkQgZmlsZS5pZCBJTiAoOi4uLmZpbGVJZHMpJywge1xuXHRcdFx0XHRcdHVzZXJJZDogbWUuaWQsXG5cdFx0XHRcdFx0ZmlsZUlkczogZmlsZUlkcyxcblx0XHRcdFx0fSlcblx0XHRcdFx0Lm9yZGVyQnkoJ2FycmF5X3Bvc2l0aW9uKEFSUkFZWzouLi5maWxlSWRzXSwgXCJpZFwiOjp0ZXh0KScpXG5cdFx0XHRcdC5zZXRQYXJhbWV0ZXJzKHsgZmlsZUlkcyB9KVxuXHRcdFx0XHQuZ2V0TWFueSgpO1xuXG5cdFx0XHRpZiAoZmlsZXMubGVuZ3RoICE9PSBmaWxlSWRzLmxlbmd0aCkge1xuXHRcdFx0XHR0aHJvdyBuZXcgSWRlbnRpZmlhYmxlRXJyb3IoJ2I2OTkyNTQ0LTYzZTctNjdmMC1mYTdmLTMyNDQ0YjFiNTMwNicsICdObyBzdWNoIGRyaXZlIGZpbGUnKTtcblx0XHRcdH1cblx0XHR9XG5cdFx0Ly8jZW5kcmVnaW9uXG5cblx0XHQvLyNyZWdpb24gcmVub3RlXG5cdFx0bGV0IHJlbm90ZTogTWlOb3RlIHwgbnVsbCA9IG51bGw7XG5cdFx0aWYgKGRhdGEucmVub3RlSWQgIT0gbnVsbCkge1xuXHRcdFx0cmVub3RlID0gYXdhaXQgdGhpcy5ub3Rlc1JlcG9zaXRvcnkuZmluZE9uZUJ5KHsgaWQ6IGRhdGEucmVub3RlSWQgfSk7XG5cblx0XHRcdGlmIChyZW5vdGUgPT0gbnVsbCkge1xuXHRcdFx0XHR0aHJvdyBuZXcgSWRlbnRpZmlhYmxlRXJyb3IoJzY0OTI5ODcwLTI1NDAtNGQxMS1hZjQxLTNiNDg0ZDc4Yzk1NicsICdObyBzdWNoIHJlbm90ZScpO1xuXHRcdFx0fSBlbHNlIGlmIChpc1Jlbm90ZShyZW5vdGUpICYmICFpc1F1b3RlKHJlbm90ZSkpIHtcblx0XHRcdFx0dGhyb3cgbmV3IElkZW50aWZpYWJsZUVycm9yKCc3NmNjNTU4My01YTE0LTRhZDMtODcxNy0wMjk4NTA3ZTMyZGInLCAnQ2Fubm90IHJlbm90ZScpO1xuXHRcdFx0fVxuXG5cdFx0XHQvLyBDaGVjayBibG9ja2luZ1xuXHRcdFx0aWYgKHJlbm90ZS51c2VySWQgIT09IG1lLmlkKSB7XG5cdFx0XHRcdGNvbnN0IGJsb2NrRXhpc3QgPSBhd2FpdCB0aGlzLmJsb2NraW5nc1JlcG9zaXRvcnkuZXhpc3RzKHtcblx0XHRcdFx0XHR3aGVyZToge1xuXHRcdFx0XHRcdFx0YmxvY2tlcklkOiByZW5vdGUudXNlcklkLFxuXHRcdFx0XHRcdFx0YmxvY2tlZUlkOiBtZS5pZCxcblx0XHRcdFx0XHR9LFxuXHRcdFx0XHR9KTtcblx0XHRcdFx0aWYgKGJsb2NrRXhpc3QpIHtcblx0XHRcdFx0XHR0aHJvdyBuZXcgSWRlbnRpZmlhYmxlRXJyb3IoJzA3NWNhMjk4LWU2ZTctNDg1YS1iNTcwLTUxYTEyOGJiNTE2OCcsICdZb3UgaGF2ZSBiZWVuIGJsb2NrZWQgYnkgdGhlIHVzZXInKTtcblx0XHRcdFx0fVxuXHRcdFx0fVxuXG5cdFx0XHRpZiAocmVub3RlLnZpc2liaWxpdHkgPT09ICdmb2xsb3dlcnMnICYmIHJlbm90ZS51c2VySWQgIT09IG1lLmlkKSB7XG5cdFx0XHRcdC8vIOS7luS6uuOBrmZvbGxvd2VycyBub3Rl44GvcmVqZWN0XG5cdFx0XHRcdHRocm93IG5ldyBJZGVudGlmaWFibGVFcnJvcignODFlYjgxODgtYWVhMS00ZTM1LTlhOGYtMzMzNGEzYmU5ODU1JywgJ0Nhbm5vdCBSZW5vdGUgRHVlIHRvIFZpc2liaWxpdHknKTtcblx0XHRcdH0gZWxzZSBpZiAocmVub3RlLnZpc2liaWxpdHkgPT09ICdzcGVjaWZpZWQnKSB7XG5cdFx0XHRcdC8vIHNwZWNpZmllZCAvIGRpcmVjdCBub3Rl44GvcmVqZWN0XG5cdFx0XHRcdHRocm93IG5ldyBJZGVudGlmaWFibGVFcnJvcignODFlYjgxODgtYWVhMS00ZTM1LTlhOGYtMzMzNGEzYmU5ODU1JywgJ0Nhbm5vdCBSZW5vdGUgRHVlIHRvIFZpc2liaWxpdHknKTtcblx0XHRcdH1cblxuXHRcdFx0aWYgKHJlbm90ZS5jaGFubmVsSWQgJiYgcmVub3RlLmNoYW5uZWxJZCAhPT0gZGF0YS5jaGFubmVsSWQpIHtcblx0XHRcdFx0Ly8g44OB44Oj44Oz44ON44Or44Gu44OO44O844OI44Gr5a++44GX44Oq44OO44O844OI6KaB5rGC44GM44GN44Gf44Go44GN44CB44OB44Oj44Oz44ON44Or5aSW44G444Gu44Oq44OO44O844OI5Y+v5ZCm44KS44OB44Kn44OD44KvXG5cdFx0XHRcdC8vIOODquODjuODvOODiOOBruODpuODvOOCueOCseODvOOCueOBruOBhuOBoeOAgeODgeODo+ODs+ODjeODq+WGheKGkuODgeODo+ODs+ODjeODq+WkluOBr+WwkeaVsOOBoOOBqOiAg+OBiOOCieOCjOOCi+OBn+OCgeOAgUpPSU7jga/jgZvjgZrlv4XopoHjgarmmYLjgavpg73luqblj5blvpfjgZnjgotcblx0XHRcdFx0Y29uc3QgcmVub3RlQ2hhbm5lbCA9IGF3YWl0IHRoaXMuY2hhbm5lbHNSZXBvc2l0b3J5LmZpbmRPbmVCeSh7IGlkOiByZW5vdGUuY2hhbm5lbElkIH0pO1xuXHRcdFx0XHRpZiAocmVub3RlQ2hhbm5lbCA9PSBudWxsKSB7XG5cdFx0XHRcdFx0Ly8g44Oq44OO44O844OI44GX44Gf44GE44OO44O844OI44GM5pu444GN6L6844G+44KM44Gm44GE44KL44OB44Oj44Oz44ON44Or44GM44Gq44GEXG5cdFx0XHRcdFx0dGhyb3cgbmV3IElkZW50aWZpYWJsZUVycm9yKCc2ODE1Mzk5YS02ZjEzLTQwNjktYjYwZC1lZDUxNTYyNDlkMTInLCAnTm8gc3VjaCBjaGFubmVsJyk7XG5cdFx0XHRcdH0gZWxzZSBpZiAoIXJlbm90ZUNoYW5uZWwuYWxsb3dSZW5vdGVUb0V4dGVybmFsKSB7XG5cdFx0XHRcdFx0Ly8g44Oq44OO44O844OI5L2c5oiQ44Gu44Oq44Kv44Ko44K544OI44Gg44GM44CB5a++6LGh44OB44Oj44Oz44ON44Or44GM44Oq44OO44O844OI56aB5q2i44Gg44Gj44Gf5aC05ZCIXG5cdFx0XHRcdFx0dGhyb3cgbmV3IElkZW50aWZpYWJsZUVycm9yKCdlZDE5NTJhYy0yZDI2LTQ5NTctOGIzMC0yZGVkYTc2YmVkZjcnLCAnQ2Fubm90IFJlbm90ZSB0byBFeHRlcm5hbCcpO1xuXHRcdFx0XHR9XG5cdFx0XHR9XG5cdFx0fVxuXHRcdC8vI2VuZHJlZ2lvblxuXG5cdFx0Ly8jcmVnaW9uIHJlcGx5XG5cdFx0bGV0IHJlcGx5OiBNaU5vdGUgfCBudWxsID0gbnVsbDtcblx0XHRpZiAoZGF0YS5yZXBseUlkICE9IG51bGwpIHtcblx0XHRcdC8vIEZldGNoIHJlcGx5XG5cdFx0XHRyZXBseSA9IGF3YWl0IHRoaXMubm90ZXNSZXBvc2l0b3J5LmZpbmRPbmVCeSh7IGlkOiBkYXRhLnJlcGx5SWQgfSk7XG5cblx0XHRcdGlmIChyZXBseSA9PSBudWxsKSB7XG5cdFx0XHRcdHRocm93IG5ldyBJZGVudGlmaWFibGVFcnJvcignYzQ3MjE4NDEtMjJmYy00YmI3LWFkM2QtODk3ZWYxZDM3NWI1JywgJ05vIHN1Y2ggcmVwbHknKTtcblx0XHRcdH0gZWxzZSBpZiAoaXNSZW5vdGUocmVwbHkpICYmICFpc1F1b3RlKHJlcGx5KSkge1xuXHRcdFx0XHR0aHJvdyBuZXcgSWRlbnRpZmlhYmxlRXJyb3IoJ2U2YzEwYjU3LTJjMDktNGRhMy1iZDRkLWVkYTA1ZDUxZDE0MCcsICdDYW5ub3QgcmVwbHkgVG8gUHVyZSBSZW5vdGUnKTtcblx0XHRcdH0gZWxzZSBpZiAoIWF3YWl0IHRoaXMubm90ZUVudGl0eVNlcnZpY2UuaXNWaXNpYmxlRm9yTWUocmVwbHksIG1lLmlkKSkge1xuXHRcdFx0XHR0aHJvdyBuZXcgSWRlbnRpZmlhYmxlRXJyb3IoJzU5M2MzMjNjLTZiNmEtNDUwMS1hMjVjLTJmMzZiZDJhOTNkNicsICdDYW5ub3QgcmVwbHkgVG8gSW52aXNpYmxlIE5vdGUnKTtcblx0XHRcdH0gZWxzZSBpZiAocmVwbHkudmlzaWJpbGl0eSA9PT0gJ3NwZWNpZmllZCcgJiYgZGF0YS52aXNpYmlsaXR5ICE9PSAnc3BlY2lmaWVkJykge1xuXHRcdFx0XHR0aHJvdyBuZXcgSWRlbnRpZmlhYmxlRXJyb3IoJzIxNWRiYzc2LTMzNmMtNGQyYS05NjA1LTk1NzY2YmE3ZGFiMCcsICdDYW5ub3QgcmVwbHkgVG8gU3BlY2lmaWVkIE5vdGUgV2l0aCBFeHRlbmRlZCBWaXNpYmlsaXR5Jyk7XG5cdFx0XHR9XG5cblx0XHRcdC8vIENoZWNrIGJsb2NraW5nXG5cdFx0XHRpZiAocmVwbHkudXNlcklkICE9PSBtZS5pZCkge1xuXHRcdFx0XHRjb25zdCBibG9ja0V4aXN0ID0gYXdhaXQgdGhpcy5ibG9ja2luZ3NSZXBvc2l0b3J5LmV4aXN0cyh7XG5cdFx0XHRcdFx0d2hlcmU6IHtcblx0XHRcdFx0XHRcdGJsb2NrZXJJZDogcmVwbHkudXNlcklkLFxuXHRcdFx0XHRcdFx0YmxvY2tlZUlkOiBtZS5pZCxcblx0XHRcdFx0XHR9LFxuXHRcdFx0XHR9KTtcblx0XHRcdFx0aWYgKGJsb2NrRXhpc3QpIHtcblx0XHRcdFx0XHR0aHJvdyBuZXcgSWRlbnRpZmlhYmxlRXJyb3IoJzA3NWNhMjk4LWU2ZTctNDg1YS1iNTcwLTUxYTEyOGJiNTE2OCcsICdZb3UgaGF2ZSBiZWVuIGJsb2NrZWQgYnkgdGhlIHVzZXInKTtcblx0XHRcdFx0fVxuXHRcdFx0fVxuXHRcdH1cblx0XHQvLyNlbmRyZWdpb25cblxuXHRcdC8vI3JlZ2lvbiBjaGFubmVsXG5cdFx0bGV0IGNoYW5uZWw6IE1pQ2hhbm5lbCB8IG51bGwgPSBudWxsO1xuXHRcdGlmIChkYXRhLmNoYW5uZWxJZCAhPSBudWxsKSB7XG5cdFx0XHRjaGFubmVsID0gYXdhaXQgdGhpcy5jaGFubmVsc1JlcG9zaXRvcnkuZmluZE9uZUJ5KHsgaWQ6IGRhdGEuY2hhbm5lbElkLCBpc0FyY2hpdmVkOiBmYWxzZSB9KTtcblxuXHRcdFx0aWYgKGNoYW5uZWwgPT0gbnVsbCkge1xuXHRcdFx0XHR0aHJvdyBuZXcgSWRlbnRpZmlhYmxlRXJyb3IoJzY4MTUzOTlhLTZmMTMtNDA2OS1iNjBkLWVkNTE1NjI0OWQxMicsICdObyBzdWNoIGNoYW5uZWwnKTtcblx0XHRcdH1cblx0XHR9XG5cdFx0Ly8jZW5kcmVnaW9uXG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIHNjaGVkdWxlKGRyYWZ0OiBNaU5vdGVEcmFmdCk6IFByb21pc2U8dm9pZD4ge1xuXHRcdGlmICghZHJhZnQuaXNBY3R1YWxseVNjaGVkdWxlZCkgcmV0dXJuO1xuXHRcdGlmIChkcmFmdC5zY2hlZHVsZWRBdCA9PSBudWxsKSByZXR1cm47XG5cdFx0aWYgKGRyYWZ0LnNjaGVkdWxlZEF0LmdldFRpbWUoKSA8PSBEYXRlLm5vdygpKSByZXR1cm47XG5cblx0XHRjb25zdCBkZWxheSA9IGRyYWZ0LnNjaGVkdWxlZEF0LmdldFRpbWUoKSAtIERhdGUubm93KCk7XG5cdFx0dGhpcy5xdWV1ZVNlcnZpY2UucG9zdFNjaGVkdWxlZE5vdGVRdWV1ZS5hZGQoZHJhZnQuaWQsIHtcblx0XHRcdG5vdGVEcmFmdElkOiBkcmFmdC5pZCxcblx0XHR9LCB7XG5cdFx0XHRkZWxheSxcblx0XHRcdHJlbW92ZU9uQ29tcGxldGU6IHtcblx0XHRcdFx0YWdlOiAzNjAwICogMjQgKiA3LCAvLyBrZWVwIHVwIHRvIDcgZGF5c1xuXHRcdFx0XHRjb3VudDogMzAsXG5cdFx0XHR9LFxuXHRcdFx0cmVtb3ZlT25GYWlsOiB7XG5cdFx0XHRcdGFnZTogMzYwMCAqIDI0ICogNywgLy8ga2VlcCB1cCB0byA3IGRheXNcblx0XHRcdFx0Y291bnQ6IDEwMCxcblx0XHRcdH0sXG5cdFx0fSk7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIGNsZWFyU2NoZWR1bGUoZHJhZnRJZDogTWlOb3RlRHJhZnRbJ2lkJ10pOiBQcm9taXNlPHZvaWQ+IHtcblx0XHQvLyBUT0RPOiDnt5rlvaLmjqLntKLjgarjga7jgpLjganjgYbjgavjgYvjgZnjgotcblx0XHRjb25zdCBqb2JzID0gYXdhaXQgdGhpcy5xdWV1ZVNlcnZpY2UucG9zdFNjaGVkdWxlZE5vdGVRdWV1ZS5nZXRKb2JzKFsnZGVsYXllZCcsICd3YWl0aW5nJywgJ2FjdGl2ZSddKTtcblx0XHRmb3IgKGNvbnN0IGpvYiBvZiBqb2JzKSB7XG5cdFx0XHRpZiAoam9iLmRhdGEubm90ZURyYWZ0SWQgPT09IGRyYWZ0SWQpIHtcblx0XHRcdFx0YXdhaXQgam9iLnJlbW92ZSgpO1xuXHRcdFx0fVxuXHRcdH1cblx0fVxufVxuIl0sIm5hbWVzIjpbIkluamVjdCIsIkluamVjdGFibGUiLCJJbiIsIkRJIiwiYmluZFRoaXMiLCJSb2xlU2VydmljZSIsIklkU2VydmljZSIsIklkZW50aWZpYWJsZUVycm9yIiwiaXNSZW5vdGUiLCJpc1F1b3RlIiwiTm90ZUVudGl0eVNlcnZpY2UiLCJRdWV1ZVNlcnZpY2UiLCJOb3RlRHJhZnRTZXJ2aWNlIiwiYmxvY2tpbmdzUmVwb3NpdG9yeSIsIm5vdGVEcmFmdHNSZXBvc2l0b3J5Iiwibm90ZXNSZXBvc2l0b3J5IiwidXNlcnNSZXBvc2l0b3J5IiwiZHJpdmVGaWxlc1JlcG9zaXRvcnkiLCJjaGFubmVsc1JlcG9zaXRvcnkiLCJyb2xlU2VydmljZSIsImlkU2VydmljZSIsIm5vdGVFbnRpdHlTZXJ2aWNlIiwicXVldWVTZXJ2aWNlIiwiZ2V0IiwibWUiLCJkcmFmdElkIiwiZHJhZnQiLCJmaW5kT25lQnkiLCJpZCIsInVzZXJJZCIsImNyZWF0ZSIsImRhdGEiLCJwb2xpY2llcyIsImdldFVzZXJQb2xpY2llcyIsImN1cnJlbnRDb3VudCIsImNvdW50QnkiLCJub3RlRHJhZnRMaW1pdCIsImlzQWN0dWFsbHlTY2hlZHVsZWQiLCJjdXJyZW50U2NoZWR1bGVkQ291bnQiLCJzY2hlZHVsZWROb3RlTGltaXQiLCJ2YWxpZGF0ZSIsImluc2VydE9uZSIsImdlbiIsInNjaGVkdWxlZEF0Iiwic2NoZWR1bGUiLCJ1cGRhdGUiLCJ1cGRhdGVkRHJhZnQiLCJjcmVhdGVRdWVyeUJ1aWxkZXIiLCJzZXQiLCJ3aGVyZSIsInJldHVybmluZyIsImV4ZWN1dGUiLCJ0aGVuIiwicmVzcG9uc2UiLCJyYXciLCJjbGVhclNjaGVkdWxlIiwiZGVsZXRlIiwiZ2V0RHJhZnQiLCJnZXRUaW1lIiwiRGF0ZSIsIm5vdyIsInBvbGxFeHBpcmVzQXQiLCJfdmlzaWJsZVVzZXJzIiwidmlzaWJsZVVzZXJJZHMiLCJsZW5ndGgiLCJmaW5kQnkiLCJmaWxlcyIsImZpbGVJZHMiLCJvcmRlckJ5Iiwic2V0UGFyYW1ldGVycyIsImdldE1hbnkiLCJyZW5vdGUiLCJyZW5vdGVJZCIsImJsb2NrRXhpc3QiLCJleGlzdHMiLCJibG9ja2VySWQiLCJibG9ja2VlSWQiLCJ2aXNpYmlsaXR5IiwiY2hhbm5lbElkIiwicmVub3RlQ2hhbm5lbCIsImFsbG93UmVub3RlVG9FeHRlcm5hbCIsInJlcGx5IiwicmVwbHlJZCIsImlzVmlzaWJsZUZvck1lIiwiY2hhbm5lbCIsImlzQXJjaGl2ZWQiLCJkZWxheSIsInBvc3RTY2hlZHVsZWROb3RlUXVldWUiLCJhZGQiLCJub3RlRHJhZnRJZCIsInJlbW92ZU9uQ29tcGxldGUiLCJhZ2UiLCJjb3VudCIsInJlbW92ZU9uRmFpbCIsImpvYnMiLCJnZXRKb2JzIiwiam9iIiwicmVtb3ZlIl0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLE1BQU0sRUFBRUMsVUFBVSxRQUFRLGlCQUFpQjtBQUNwRCxTQUFTQyxFQUFFLFFBQVEsVUFBVTtBQUM3QixTQUFTQyxFQUFFLFFBQVEsbUJBQWtCO0FBRXJDLFNBQVNDLFFBQVEsUUFBUSxtQkFBa0I7QUFDM0MsU0FBU0MsV0FBVyxRQUFRLG1CQUF3QjtBQUNwRCxTQUFTQyxTQUFTLFFBQVEsaUJBQXNCO0FBRWhELFNBQVNDLGlCQUFpQixRQUFRLGdDQUErQjtBQUNqRSxTQUFTQyxRQUFRLEVBQUVDLE9BQU8sUUFBUSx1QkFBc0I7QUFDeEQsU0FBU0MsaUJBQWlCLFFBQVEsa0NBQXVDO0FBQ3pFLFNBQVNDLFlBQVksUUFBUSxvQkFBeUI7QUFLdEQsT0FBTyxNQUFNQzs7Ozs7Ozs7Ozs7SUFDWixZQUNDLEFBQ1FDLG1CQUF3QyxFQUVoRCxBQUNRQyxvQkFBMEMsRUFFbEQsQUFDUUMsZUFBZ0MsRUFFeEMsQUFDUUMsZUFBZ0MsRUFFeEMsQUFDUUMsb0JBQTBDLEVBRWxELEFBQ1FDLGtCQUFzQyxFQUU5QyxBQUFRQyxXQUF3QixFQUNoQyxBQUFRQyxTQUFvQixFQUM1QixBQUFRQyxpQkFBb0MsRUFDNUMsQUFBUUMsWUFBMEIsQ0FDakM7YUFyQk9ULHNCQUFBQTthQUdBQyx1QkFBQUE7YUFHQUMsa0JBQUFBO2FBR0FDLGtCQUFBQTthQUdBQyx1QkFBQUE7YUFHQUMscUJBQUFBO2FBRUFDLGNBQUFBO2FBQ0FDLFlBQUFBO2FBQ0FDLG9CQUFBQTthQUNBQyxlQUFBQTtJQUVUO0lBRUEsTUFDYUMsSUFBSUMsRUFBZSxFQUFFQyxPQUEwQixFQUErQjtRQUMxRixNQUFNQyxRQUFRLE1BQU0sSUFBSSxDQUFDWixvQkFBb0IsQ0FBQ2EsU0FBUyxDQUFDO1lBQ3ZEQyxJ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