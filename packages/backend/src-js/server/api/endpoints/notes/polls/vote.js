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
import { IdService } from "../../../../../core/IdService.js";
import { Endpoint } from "../../../endpoint-base.js";
import { GetterService } from "../../../GetterService.js";
import { QueueService } from "../../../../../core/QueueService.js";
import { PollService } from "../../../../../core/PollService.js";
import { ApRendererService } from "../../../../../core/activitypub/ApRendererService.js";
import { GlobalEventService } from "../../../../../core/GlobalEventService.js";
import { DI } from "../../../../../di-symbols.js";
import { UserBlockingService } from "../../../../../core/UserBlockingService.js";
import { ApiError } from "../../../error.js";
export const meta = {
    tags: [
        'notes'
    ],
    requireCredential: true,
    prohibitMoved: true,
    kind: 'write:votes',
    errors: {
        noSuchNote: {
            message: 'No such note.',
            code: 'NO_SUCH_NOTE',
            id: 'ecafbd2e-c283-4d6d-aecb-1a0a33b75396'
        },
        noPoll: {
            message: 'The note does not attach a poll.',
            code: 'NO_POLL',
            id: '5f979967-52d9-4314-a911-1c673727f92f'
        },
        invalidChoice: {
            message: 'Choice ID is invalid.',
            code: 'INVALID_CHOICE',
            id: 'e0cc9a04-f2e8-41e4-a5f1-4127293260cc'
        },
        alreadyVoted: {
            message: 'You have already voted.',
            code: 'ALREADY_VOTED',
            id: '0963fc77-efac-419b-9424-b391608dc6d8'
        },
        alreadyExpired: {
            message: 'The poll is already expired.',
            code: 'ALREADY_EXPIRED',
            id: '1022a357-b085-4054-9083-8f8de358337e'
        },
        youHaveBeenBlocked: {
            message: 'You cannot vote this poll because you have been blocked by this user.',
            code: 'YOU_HAVE_BEEN_BLOCKED',
            id: '85a5377e-b1e9-4617-b0b9-5bea73331e49'
        }
    }
};
export const paramDef = {
    type: 'object',
    properties: {
        noteId: {
            type: 'string',
            format: 'misskey:id'
        },
        choice: {
            type: 'integer'
        }
    },
    required: [
        'noteId',
        'choice'
    ]
};
export default class _class extends Endpoint {
    usersRepository;
    pollsRepository;
    pollVotesRepository;
    idService;
    getterService;
    queueService;
    pollService;
    apRendererService;
    globalEventService;
    userBlockingService;
    constructor(usersRepository, pollsRepository, pollVotesRepository, idService, getterService, queueService, pollService, apRendererService, globalEventService, userBlockingService){
        super(meta, paramDef, async (ps, me)=>{
            const createdAt = new Date();
            // Get votee
            const note = await this.getterService.getNote(ps.noteId).catch((err)=>{
                if (err.id === '9725d0ce-ba28-4dde-95a7-2cbb2c15de24') throw new ApiError(meta.errors.noSuchNote);
                throw err;
            });
            if (!note.hasPoll) {
                throw new ApiError(meta.errors.noPoll);
            }
            // Check blocking
            if (note.userId !== me.id) {
                const blocked = await this.userBlockingService.checkBlocked(note.userId, me.id);
                if (blocked) {
                    throw new ApiError(meta.errors.youHaveBeenBlocked);
                }
            }
            const poll = await this.pollsRepository.findOneByOrFail({
                noteId: note.id
            });
            if (poll.expiresAt && poll.expiresAt < createdAt) {
                throw new ApiError(meta.errors.alreadyExpired);
            }
            if (poll.choices[ps.choice] == null) {
                throw new ApiError(meta.errors.invalidChoice);
            }
            // if already voted
            const exist = await this.pollVotesRepository.findBy({
                noteId: note.id,
                userId: me.id
            });
            if (exist.length) {
                if (poll.multiple) {
                    if (exist.some((x)=>x.choice === ps.choice)) {
                        throw new ApiError(meta.errors.alreadyVoted);
                    }
                } else {
                    throw new ApiError(meta.errors.alreadyVoted);
                }
            }
            // Create vote
            const vote = await this.pollVotesRepository.insertOne({
                id: this.idService.gen(createdAt.getTime()),
                noteId: note.id,
                userId: me.id,
                choice: ps.choice
            });
            // Increment votes count
            const index = ps.choice + 1; // In SQL, array index is 1 based
            await this.pollsRepository.query(`UPDATE poll SET votes[${index}] = votes[${index}] + 1 WHERE "noteId" = '${poll.noteId}'`);
            this.globalEventService.publishNoteStream(note, 'pollVoted', {
                choice: ps.choice,
                userId: me.id
            });
            // リモート投票の場合リプライ送信
            if (note.userHost != null) {
                const pollOwner = await this.usersRepository.findOneByOrFail({
                    id: note.userId
                });
                this.queueService.deliver(me, this.apRendererService.addContext(await this.apRendererService.renderVote(me, vote, note, poll, pollOwner)), pollOwner.inbox, false);
            }
            // リモートフォロワーにUpdate配信
            this.pollService.deliverQuestionUpdate(note.id);
        }), this.usersRepository = usersRepository, this.pollsRepository = pollsRepository, this.pollVotesRepository = pollVotesRepository, this.idService = idService, this.getterService = getterService, this.queueService = queueService, this.pollService = pollService, this.apRendererService = apRendererService, this.globalEventService = globalEventService, this.userBlockingService = userBlockingService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.usersRepository)),
    _ts_param(1, Inject(DI.pollsRepository)),
    _ts_param(2, Inject(DI.pollVotesRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof UsersRepository === "undefined" ? Object : UsersRepository,
        typeof PollsRepository === "undefined" ? Object : PollsRepository,
        typeof PollVotesRepository === "undefined" ? Object : PollVotesRepository,
        typeof IdService === "undefined" ? Object : IdService,
        typeof GetterService === "undefined" ? Object : GetterService,
        typeof QueueService === "undefined" ? Object : QueueService,
        typeof PollService === "undefined" ? Object : PollService,
        typeof ApRendererService === "undefined" ? Object : ApRendererService,
        typeof GlobalEventService === "undefined" ? Object : GlobalEventService,
        typeof UserBlockingService === "undefined" ? Object : UserBlockingService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9ub3Rlcy9wb2xscy92b3RlLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBJbmplY3QsIEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgdHlwZSB7IFVzZXJzUmVwb3NpdG9yeSwgUG9sbHNSZXBvc2l0b3J5LCBQb2xsVm90ZXNSZXBvc2l0b3J5IH0gZnJvbSAnQC9tb2RlbHMvXy5qcyc7XG5pbXBvcnQgdHlwZSB7IE1pUmVtb3RlVXNlciB9IGZyb20gJ0AvbW9kZWxzL1VzZXIuanMnO1xuaW1wb3J0IHsgSWRTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL0lkU2VydmljZS5qcyc7XG5pbXBvcnQgeyBFbmRwb2ludCB9IGZyb20gJ0Avc2VydmVyL2FwaS9lbmRwb2ludC1iYXNlLmpzJztcbmltcG9ydCB7IEdldHRlclNlcnZpY2UgfSBmcm9tICdAL3NlcnZlci9hcGkvR2V0dGVyU2VydmljZS5qcyc7XG5pbXBvcnQgeyBRdWV1ZVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvUXVldWVTZXJ2aWNlLmpzJztcbmltcG9ydCB7IFBvbGxTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL1BvbGxTZXJ2aWNlLmpzJztcbmltcG9ydCB7IEFwUmVuZGVyZXJTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL2FjdGl2aXR5cHViL0FwUmVuZGVyZXJTZXJ2aWNlLmpzJztcbmltcG9ydCB7IEdsb2JhbEV2ZW50U2VydmljZSB9IGZyb20gJ0AvY29yZS9HbG9iYWxFdmVudFNlcnZpY2UuanMnO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuaW1wb3J0IHsgVXNlckJsb2NraW5nU2VydmljZSB9IGZyb20gJ0AvY29yZS9Vc2VyQmxvY2tpbmdTZXJ2aWNlLmpzJztcbmltcG9ydCB7IEFwaUVycm9yIH0gZnJvbSAnLi4vLi4vLi4vZXJyb3IuanMnO1xuXG5leHBvcnQgY29uc3QgbWV0YSA9IHtcblx0dGFnczogWydub3RlcyddLFxuXG5cdHJlcXVpcmVDcmVkZW50aWFsOiB0cnVlLFxuXG5cdHByb2hpYml0TW92ZWQ6IHRydWUsXG5cblx0a2luZDogJ3dyaXRlOnZvdGVzJyxcblxuXHRlcnJvcnM6IHtcblx0XHRub1N1Y2hOb3RlOiB7XG5cdFx0XHRtZXNzYWdlOiAnTm8gc3VjaCBub3RlLicsXG5cdFx0XHRjb2RlOiAnTk9fU1VDSF9OT1RFJyxcblx0XHRcdGlkOiAnZWNhZmJkMmUtYzI4My00ZDZkLWFlY2ItMWEwYTMzYjc1Mzk2Jyxcblx0XHR9LFxuXG5cdFx0bm9Qb2xsOiB7XG5cdFx0XHRtZXNzYWdlOiAnVGhlIG5vdGUgZG9lcyBub3QgYXR0YWNoIGEgcG9sbC4nLFxuXHRcdFx0Y29kZTogJ05PX1BPTEwnLFxuXHRcdFx0aWQ6ICc1Zjk3OTk2Ny01MmQ5LTQzMTQtYTkxMS0xYzY3MzcyN2Y5MmYnLFxuXHRcdH0sXG5cblx0XHRpbnZhbGlkQ2hvaWNlOiB7XG5cdFx0XHRtZXNzYWdlOiAnQ2hvaWNlIElEIGlzIGludmFsaWQuJyxcblx0XHRcdGNvZGU6ICdJTlZBTElEX0NIT0lDRScsXG5cdFx0XHRpZDogJ2UwY2M5YTA0LWYyZTgtNDFlNC1hNWYxLTQxMjcyOTMyNjBjYycsXG5cdFx0fSxcblxuXHRcdGFscmVhZHlWb3RlZDoge1xuXHRcdFx0bWVzc2FnZTogJ1lvdSBoYXZlIGFscmVhZHkgdm90ZWQuJyxcblx0XHRcdGNvZGU6ICdBTFJFQURZX1ZPVEVEJyxcblx0XHRcdGlkOiAnMDk2M2ZjNzctZWZhYy00MTliLTk0MjQtYjM5MTYwOGRjNmQ4Jyxcblx0XHR9LFxuXG5cdFx0YWxyZWFkeUV4cGlyZWQ6IHtcblx0XHRcdG1lc3NhZ2U6ICdUaGUgcG9sbCBpcyBhbHJlYWR5IGV4cGlyZWQuJyxcblx0XHRcdGNvZGU6ICdBTFJFQURZX0VYUElSRUQnLFxuXHRcdFx0aWQ6ICcxMDIyYTM1Ny1iMDg1LTQwNTQtOTA4My04ZjhkZTM1ODMzN2UnLFxuXHRcdH0sXG5cblx0XHR5b3VIYXZlQmVlbkJsb2NrZWQ6IHtcblx0XHRcdG1lc3NhZ2U6ICdZb3UgY2Fubm90IHZvdGUgdGhpcyBwb2xsIGJlY2F1c2UgeW91IGhhdmUgYmVlbiBibG9ja2VkIGJ5IHRoaXMgdXNlci4nLFxuXHRcdFx0Y29kZTogJ1lPVV9IQVZFX0JFRU5fQkxPQ0tFRCcsXG5cdFx0XHRpZDogJzg1YTUzNzdlLWIxZTktNDYxNy1iMGI5LTViZWE3MzMzMWU0OScsXG5cdFx0fSxcblx0fSxcbn0gYXMgY29uc3Q7XG5cbmV4cG9ydCBjb25zdCBwYXJhbURlZiA9IHtcblx0dHlwZTogJ29iamVjdCcsXG5cdHByb3BlcnRpZXM6IHtcblx0XHRub3RlSWQ6IHsgdHlwZTogJ3N0cmluZycsIGZvcm1hdDogJ21pc3NrZXk6aWQnIH0sXG5cdFx0Y2hvaWNlOiB7IHR5cGU6ICdpbnRlZ2VyJyB9LFxuXHR9LFxuXHRyZXF1aXJlZDogWydub3RlSWQnLCAnY2hvaWNlJ10sXG59IGFzIGNvbnN0O1xuXG4vLyBUT0RPOiDjg63jgrjjg4Pjgq/jgpLjgrXjg7zjg5PjgrnjgavliIfjgorlh7rjgZlcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGRlZmF1bHQgY2xhc3MgZXh0ZW5kcyBFbmRwb2ludDx0eXBlb2YgbWV0YSwgdHlwZW9mIHBhcmFtRGVmPiB7IC8vIGVzbGludC1kaXNhYmxlLWxpbmUgaW1wb3J0L25vLWRlZmF1bHQtZXhwb3J0XG5cdGNvbnN0cnVjdG9yKFxuXHRcdEBJbmplY3QoREkudXNlcnNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgdXNlcnNSZXBvc2l0b3J5OiBVc2Vyc1JlcG9zaXRvcnksXG5cblx0XHRASW5qZWN0KERJLnBvbGxzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIHBvbGxzUmVwb3NpdG9yeTogUG9sbHNSZXBvc2l0b3J5LFxuXG5cdFx0QEluamVjdChESS5wb2xsVm90ZXNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgcG9sbFZvdGVzUmVwb3NpdG9yeTogUG9sbFZvdGVzUmVwb3NpdG9yeSxcblxuXHRcdHByaXZhdGUgaWRTZXJ2aWNlOiBJZFNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBnZXR0ZXJTZXJ2aWNlOiBHZXR0ZXJTZXJ2aWNlLFxuXHRcdHByaXZhdGUgcXVldWVTZXJ2aWNlOiBRdWV1ZVNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBwb2xsU2VydmljZTogUG9sbFNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBhcFJlbmRlcmVyU2VydmljZTogQXBSZW5kZXJlclNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBnbG9iYWxFdmVudFNlcnZpY2U6IEdsb2JhbEV2ZW50U2VydmljZSxcblx0XHRwcml2YXRlIHVzZXJCbG9ja2luZ1NlcnZpY2U6IFVzZXJCbG9ja2luZ1NlcnZpY2UsXG5cdCkge1xuXHRcdHN1cGVyKG1ldGEsIHBhcmFtRGVmLCBhc3luYyAocHMsIG1lKSA9PiB7XG5cdFx0XHRjb25zdCBjcmVhdGVkQXQgPSBuZXcgRGF0ZSgpO1xuXG5cdFx0XHQvLyBHZXQgdm90ZWVcblx0XHRcdGNvbnN0IG5vdGUgPSBhd2FpdCB0aGlzLmdldHRlclNlcnZpY2UuZ2V0Tm90ZShwcy5ub3RlSWQpLmNhdGNoKGVyciA9PiB7XG5cdFx0XHRcdGlmIChlcnIuaWQgPT09ICc5NzI1ZDBjZS1iYTI4LTRkZGUtOTVhNy0yY2JiMmMxNWRlMjQnKSB0aHJvdyBuZXcgQXBpRXJyb3IobWV0YS5lcnJvcnMubm9TdWNoTm90ZSk7XG5cdFx0XHRcdHRocm93IGVycjtcblx0XHRcdH0pO1xuXG5cdFx0XHRpZiAoIW5vdGUuaGFzUG9sbCkge1xuXHRcdFx0XHR0aHJvdyBuZXcgQXBpRXJyb3IobWV0YS5lcnJvcnMubm9Qb2xsKTtcblx0XHRcdH1cblxuXHRcdFx0Ly8gQ2hlY2sgYmxvY2tpbmdcblx0XHRcdGlmIChub3RlLnVzZXJJZCAhPT0gbWUuaWQpIHtcblx0XHRcdFx0Y29uc3QgYmxvY2tlZCA9IGF3YWl0IHRoaXMudXNlckJsb2NraW5nU2VydmljZS5jaGVja0Jsb2NrZWQobm90ZS51c2VySWQsIG1lLmlkKTtcblx0XHRcdFx0aWYgKGJsb2NrZWQpIHtcblx0XHRcdFx0XHR0aHJvdyBuZXcgQXBpRXJyb3IobWV0YS5lcnJvcnMueW91SGF2ZUJlZW5CbG9ja2VkKTtcblx0XHRcdFx0fVxuXHRcdFx0fVxuXG5cdFx0XHRjb25zdCBwb2xsID0gYXdhaXQgdGhpcy5wb2xsc1JlcG9zaXRvcnkuZmluZE9uZUJ5T3JGYWlsKHsgbm90ZUlkOiBub3RlLmlkIH0pO1xuXG5cdFx0XHRpZiAocG9sbC5leHBpcmVzQXQgJiYgcG9sbC5leHBpcmVzQXQgPCBjcmVhdGVkQXQpIHtcblx0XHRcdFx0dGhyb3cgbmV3IEFwaUVycm9yKG1ldGEuZXJyb3JzLmFscmVhZHlFeHBpcmVkKTtcblx0XHRcdH1cblxuXHRcdFx0aWYgKHBvbGwuY2hvaWNlc1twcy5jaG9pY2VdID09IG51bGwpIHtcblx0XHRcdFx0dGhyb3cgbmV3IEFwaUVycm9yKG1ldGEuZXJyb3JzLmludmFsaWRDaG9pY2UpO1xuXHRcdFx0fVxuXG5cdFx0XHQvLyBpZiBhbHJlYWR5IHZvdGVkXG5cdFx0XHRjb25zdCBleGlzdCA9IGF3YWl0IHRoaXMucG9sbFZvdGVzUmVwb3NpdG9yeS5maW5kQnkoe1xuXHRcdFx0XHRub3RlSWQ6IG5vdGUuaWQsXG5cdFx0XHRcdHVzZXJJZDogbWUuaWQsXG5cdFx0XHR9KTtcblxuXHRcdFx0aWYgKGV4aXN0Lmxlbmd0aCkge1xuXHRcdFx0XHRpZiAocG9sbC5tdWx0aXBsZSkge1xuXHRcdFx0XHRcdGlmIChleGlzdC5zb21lKHggPT4geC5jaG9pY2UgPT09IHBzLmNob2ljZSkpIHtcblx0XHRcdFx0XHRcdHRocm93IG5ldyBBcGlFcnJvcihtZXRhLmVycm9ycy5hbHJlYWR5Vm90ZWQpO1xuXHRcdFx0XHRcdH1cblx0XHRcdFx0fSBlbHNlIHtcblx0XHRcdFx0XHR0aHJvdyBuZXcgQXBpRXJyb3IobWV0YS5lcnJvcnMuYWxyZWFkeVZvdGVkKTtcblx0XHRcdFx0fVxuXHRcdFx0fVxuXG5cdFx0XHQvLyBDcmVhdGUgdm90ZVxuXHRcdFx0Y29uc3Qgdm90ZSA9IGF3YWl0IHRoaXMucG9sbFZvdGVzUmVwb3NpdG9yeS5pbnNlcnRPbmUoe1xuXHRcdFx0XHRpZDogdGhpcy5pZFNlcnZpY2UuZ2VuKGNyZWF0ZWRBdC5nZXRUaW1lKCkpLFxuXHRcdFx0XHRub3RlSWQ6IG5vdGUuaWQsXG5cdFx0XHRcdHVzZXJJZDogbWUuaWQsXG5cdFx0XHRcdGNob2ljZTogcHMuY2hvaWNlLFxuXHRcdFx0fSk7XG5cblx0XHRcdC8vIEluY3JlbWVudCB2b3RlcyBjb3VudFxuXHRcdFx0Y29uc3QgaW5kZXggPSBwcy5jaG9pY2UgKyAxOyAvLyBJbiBTUUwsIGFycmF5IGluZGV4IGlzIDEgYmFzZWRcblx0XHRcdGF3YWl0IHRoaXMucG9sbHNSZXBvc2l0b3J5LnF1ZXJ5KGBVUERBVEUgcG9sbCBTRVQgdm90ZXNbJHtpbmRleH1dID0gdm90ZXNbJHtpbmRleH1dICsgMSBXSEVSRSBcIm5vdGVJZFwiID0gJyR7cG9sbC5ub3RlSWR9J2ApO1xuXG5cdFx0XHR0aGlzLmdsb2JhbEV2ZW50U2VydmljZS5wdWJsaXNoTm90ZVN0cmVhbShub3RlLCAncG9sbFZvdGVkJywge1xuXHRcdFx0XHRjaG9pY2U6IHBzLmNob2ljZSxcblx0XHRcdFx0dXNlcklkOiBtZS5pZCxcblx0XHRcdH0pO1xuXG5cdFx0XHQvLyDjg6rjg6Ljg7zjg4jmipXnpajjga7loLTlkIjjg6rjg5fjg6njgqTpgIHkv6Fcblx0XHRcdGlmIChub3RlLnVzZXJIb3N0ICE9IG51bGwpIHtcblx0XHRcdFx0Y29uc3QgcG9sbE93bmVyID0gYXdhaXQgdGhpcy51c2Vyc1JlcG9zaXRvcnkuZmluZE9uZUJ5T3JGYWlsKHsgaWQ6IG5vdGUudXNlcklkIH0pIGFzIE1pUmVtb3RlVXNlcjtcblxuXHRcdFx0XHR0aGlzLnF1ZXVlU2VydmljZS5kZWxpdmVyKG1lLCB0aGlzLmFwUmVuZGVyZXJTZXJ2aWNlLmFkZENvbnRleHQoYXdhaXQgdGhpcy5hcFJlbmRlcmVyU2VydmljZS5yZW5kZXJWb3RlKG1lLCB2b3RlLCBub3RlLCBwb2xsLCBwb2xsT3duZXIpKSwgcG9sbE93bmVyLmluYm94LCBmYWxzZSk7XG5cdFx0XHR9XG5cblx0XHRcdC8vIOODquODouODvOODiOODleOCqeODreODr+ODvOOBq1VwZGF0ZemFjeS/oVxuXHRcdFx0dGhpcy5wb2xsU2VydmljZS5kZWxpdmVyUXVlc3Rpb25VcGRhdGUobm90ZS5pZCk7XG5cdFx0fSk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJJbmplY3QiLCJJbmplY3RhYmxlIiwiSWRTZXJ2aWNlIiwiRW5kcG9pbnQiLCJHZXR0ZXJTZXJ2aWNlIiwiUXVldWVTZXJ2aWNlIiwiUG9sbFNlcnZpY2UiLCJBcFJlbmRlcmVyU2VydmljZSIsIkdsb2JhbEV2ZW50U2VydmljZSIsIkRJIiwiVXNlckJsb2NraW5nU2VydmljZSIsIkFwaUVycm9yIiwibWV0YSIsInRhZ3MiLCJyZXF1aXJlQ3JlZGVudGlhbCIsInByb2hpYml0TW92ZWQiLCJraW5kIiwiZXJyb3JzIiwibm9TdWNoTm90ZSIsIm1lc3NhZ2UiLCJjb2RlIiwiaWQiLCJub1BvbGwiLCJpbnZhbGlkQ2hvaWNlIiwiYWxyZWFkeVZvdGVkIiwiYWxyZWFkeUV4cGlyZWQiLCJ5b3VIYXZlQmVlbkJsb2NrZWQiLCJwYXJhbURlZiIsInR5cGUiLCJwcm9wZXJ0aWVzIiwibm90ZUlkIiwiZm9ybWF0IiwiY2hvaWNlIiwicmVxdWlyZWQiLCJ1c2Vyc1JlcG9zaXRvcnkiLCJwb2xsc1JlcG9zaXRvcnkiLCJwb2xsVm90ZXNSZXBvc2l0b3J5IiwiaWRTZXJ2aWNlIiwiZ2V0dGVyU2VydmljZSIsInF1ZXVlU2VydmljZSIsInBvbGxTZXJ2aWNlIiwiYXBSZW5kZXJlclNlcnZpY2UiLCJnbG9iYWxFdmVudFNlcnZpY2UiLCJ1c2VyQmxvY2tpbmdTZXJ2aWNlIiwicHMiLCJtZSIsImNyZWF0ZWRBdCIsIkRhdGUiLCJub3RlIiwiZ2V0Tm90ZSIsImNhdGNoIiwiZXJyIiwiaGFzUG9sbCIsInVzZXJJZCIsImJsb2NrZWQiLCJjaGVja0Jsb2NrZWQiLCJwb2xsIiwiZmluZE9uZUJ5T3JGYWlsIiwiZXhwaXJlc0F0IiwiY2hvaWNlcyIsImV4aXN0IiwiZmluZEJ5IiwibGVuZ3RoIiwibXVsdGlwbGUiLCJzb21lIiwieCIsInZvdGUiLCJpbnNlcnRPbmUiLCJnZW4iLCJnZXRUaW1lIiwiaW5kZXgiLCJxdWVyeSIsInB1Ymxpc2hOb3RlU3RyZWFtIiwidXNlckhvc3QiLCJwb2xsT3duZXIiLCJkZWxpdmVyIiwiYWRkQ29udGV4dCIsInJlbmRlclZvdGUiLCJpbmJveCIsImRlbGl2ZXJRdWVzdGlvblVwZGF0ZSJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxNQUFNLEVBQUVDLFVBQVUsUUFBUSxpQkFBaUI7QUFHcEQsU0FBU0MsU0FBUyxRQUFRLG1DQUFzQjtBQUNoRCxTQUFTQyxRQUFRLFFBQVEsNEJBQWdDO0FBQ3pELFNBQVNDLGFBQWEsUUFBUSw0QkFBZ0M7QUFDOUQsU0FBU0MsWUFBWSxRQUFRLHNDQUF5QjtBQUN0RCxTQUFTQyxXQUFXLFFBQVEscUNBQXdCO0FBQ3BELFNBQVNDLGlCQUFpQixRQUFRLHVEQUEwQztBQUM1RSxTQUFTQyxrQkFBa0IsUUFBUSw0Q0FBK0I7QUFDbEUsU0FBU0MsRUFBRSxRQUFRLCtCQUFrQjtBQUNyQyxTQUFTQyxtQkFBbUIsUUFBUSw2Q0FBZ0M7QUFDcEUsU0FBU0MsUUFBUSxRQUFRLG9CQUFvQjtBQUU3QyxPQUFPLE1BQU1DLE9BQU87SUFDbkJDLE1BQU07UUFBQztLQUFRO0lBRWZDLG1CQUFtQjtJQUVuQkMsZUFBZTtJQUVmQyxNQUFNO0lBRU5DLFFBQVE7UUFDUEMsWUFBWTtZQUNYQyxTQUFTO1lBQ1RDLE1BQU07WUFDTkMsSUFBSTtRQUNMO1FBRUFDLFFBQVE7WUFDUEgsU0FBUztZQUNUQyxNQUFNO1lBQ05DLElBQUk7UUFDTDtRQUVBRSxlQUFlO1lBQ2RKLFNBQVM7WUFDVEMsTUFBTTtZQUNOQyxJQUFJO1FBQ0w7UUFFQUcsY0FBYztZQUNiTCxTQUFTO1lBQ1RDLE1BQU07WUFDTkMsSUFBSTtRQUNMO1FBRUFJLGdCQUFnQjtZQUNmTixTQUFTO1lBQ1RDLE1BQU07WUFDTkMsSUFBSTtRQUNMO1FBRUFLLG9CQUFvQjtZQUNuQlAsU0FBUztZQUNUQyxNQUFNO1lBQ05DLElBQUk7UUFDTDtJQUNEO0FBQ0QsRUFBVztBQUVYLE9BQU8sTUFBTU0sV0FBVztJQUN2QkMsTUFBTTtJQUNOQyxZQUFZO1FBQ1hDLFFBQVE7WUFBRUYsTUFBTTtZQUFVRyxRQUFRO1FBQWE7UUFDL0NDLFFBQVE7WUFBRUosTUFBTTtRQUFVO0lBQzNCO0lBQ0FLLFVBQVU7UUFBQztRQUFVO0tBQVM7QUFDL0IsRUFBVztBQUtYLGVBQWUscUJBQWM5Qjs7Ozs7Ozs7Ozs7SUFDNUIsWUFDQyxBQUNRK0IsZUFBZ0MsRUFFeEMsQUFDUUMsZUFBZ0MsRUFFeEMsQUFDUUMsbUJBQXdDLEVBRWhELEFBQVFDLFNBQW9CLEVBQzVCLEFBQVFDLGFBQTRCLEVBQ3BDLEFBQVFDLFlBQTBCLEVBQ2xDLEFBQVFDLFdBQXdCLEVBQ2hDLEFBQVFDLGlCQUFvQyxFQUM1QyxBQUFRQyxrQkFBc0MsRUFDOUMsQUFBUUMsbUJBQXdDLENBQy9DO1FBQ0QsS0FBSyxDQUFDL0IsTUFBTWUsVUFBVSxPQUFPaUIsSUFBSUM7WUFDaEMsTUFBTUMsWUFBWSxJQUFJQztZQUV0QixZQUFZO1lBQ1osTUFBTUMsT0FBTyxNQUFNLElBQUksQ0FBQ1YsYUFBYSxDQUFDVyxPQUFPLENBQUNMLEdBQUdkLE1BQU0sRUFBRW9CLEtBQUssQ0FBQ0MsQ0FBQUE7Z0JBQzlELElBQUlBLElBQUk5QixFQUFFLEtBQUssd0NBQXdDLE1BQU0sSUFBSVYsU0FBU0MsS0FBS0ssTUFBTSxDQUFDQyxVQUFVO2dCQUNoRyxNQUFNaUM7WUFDUDtZQUVBLElBQUksQ0FBQ0gsS0FBS0ksT0FBTyxFQUFFO2dCQUNsQixNQUFNLElBQUl6QyxTQUFTQyxLQUFLSyxNQUFNLENBQUNLLE1BQU07WUFDdEM7WUFFQSxpQkFBaUI7WUFDakIsSUFBSTBCLEtBQUtLLE1BQU0sS0FBS1IsR0FBR3hCLEVBQUUsRUFBRTtnQkFDMUIsTUFBTWlDLFVBQVUsTUFBTSxJQUFJLENBQUNYLG1CQUFtQixDQUFDWSxZQUFZLENBQUNQLEtBQUtLLE1BQU0sRUFBRVIsR0FBR3hCLEVBQUU7Z0JBQzlFLElBQUlpQyxTQUFTO29CQUNaLE1BQU0sSUFBSTNDLFNBQVNDLEtBQUtLLE1BQU0sQ0FBQ1Msa0JBQWtCO2dCQUNsRDtZQUNEO1lBRUEsTUFBTThCLE9BQU8sTUFBTSxJQUFJLENBQUNyQixlQUFlLENBQUNzQixlQUFlLENBQUM7Z0JBQUUzQixRQUFRa0IsS0FBSzNCLEVBQUU7WUFBQztZQUUxRSxJQUFJbUMsS0FBS0UsU0FBUyxJQUFJRixLQUFLRSxTQUFTLEdBQUdaLFdBQVc7Z0JBQ2pELE1BQU0sSUFBSW5DLFNBQVNDLEtBQUtLLE1BQU0sQ0FBQ1EsY0FBYztZQUM5QztZQUVBLElBQUkrQixLQUFLRyxPQUFPLENBQUNmLEdBQUdaLE1BQU0sQ0FBQyxJQUFJLE1BQU07Z0JBQ3BDLE1BQU0sSUFBSXJCLFNBQVNDLEtBQUtLLE1BQU0sQ0FBQ00sYUFBYTtZQUM3QztZQUVBLG1CQUFtQjtZQUNuQixNQUFNcUMsUUFBUSxNQUFNLElBQUksQ0FBQ3hCLG1CQUFtQixDQUFDeUIsTUFBTSxDQUFDO2dCQUNuRC9CLFFBQVFrQixLQUFLM0IsRUFBRTtnQkFDZmdDLFFBQVFSLEdBQUd4QixFQUFFO1lBQ2Q7WUFFQSxJQUFJdUMsTUFBTUUsTUFBTSxFQUFFO2dCQUNqQixJQUFJTixLQUFLTyxRQUFRLEVBQUU7b0JBQ2xCLElBQUlILE1BQU1JLElBQUksQ0FBQ0MsQ0FBQUEsSUFBS0EsRUFBRWpDLE1BQU0sS0FBS1ksR0FBR1osTUFBTSxHQUFHO3dCQUM1QyxNQUFNLElBQUlyQixTQUFTQyxLQUFLSyxNQUFNLENBQUNPLFlBQVk7b0JBQzVDO2dCQUNELE9BQU87b0JBQ04sTUFBTSxJQUFJYixTQUFTQyxLQUFLSyxNQUFNLENBQUNPLFlBQVk7Z0JBQzVDO1lBQ0Q7WUFFQSxjQUFjO1lBQ2QsTUFBTTBDLE9BQU8sTUFBTSxJQUFJLENBQUM5QixtQkFBbUIsQ0FBQytCLFNBQVMsQ0FBQztnQkFDckQ5QyxJQUFJLElBQUksQ0FBQ2dCLFNBQVMsQ0FBQytCLEdBQUcsQ0FBQ3RCLFVBQVV1QixPQUFPO2dCQUN4Q3ZDLFFBQVFrQixLQUFLM0IsRUFBRTtnQkFDZmdDLFFBQVFSLEdBQUd4QixFQUFFO2dCQUNiVyxRQUFRWSxHQUFHWixNQUFNO1lBQ2xCO1lBRUEsd0JBQXdCO1lBQ3hCLE1BQU1zQyxRQUFRMUIsR0FBR1osTUFBTSxHQUFHLEdBQUcsaUNBQWlDO1lBQzlELE1BQU0sSUFBSSxDQUFDRyxlQUFlLENBQUNvQyxLQUFLLENBQUMsQ0FBQyxzQkFBc0IsRUFBRUQsTUFBTSxVQUFVLEVBQUVBLE1BQU0sd0JBQXdCLEVBQUVkLEtBQUsxQixNQUFNLENBQUMsQ0FBQyxDQUFDO1lBRTFILElBQUksQ0FBQ1ksa0JBQWtCLENBQUM4QixpQkFBaUIsQ0FBQ3hCLE1BQU0sYUFBYTtnQkFDNURoQixRQUFRWSxHQUFHWixNQUFNO2dCQUNqQnFCLFFBQVFSLEdBQUd4QixFQUFFO1lBQ2Q7WUFFQSxrQkFBa0I7WUFDbEIsSUFBSTJCLEtBQUt5QixRQUFRLElBQUksTUFBTTtnQkFDMUIsTUFBTUMsWUFBWSxNQUFNLElBQUksQ0FBQ3hDLGVBQWUsQ0FBQ3VCLGVBQWUsQ0FBQztvQkFBRXBDLElBQUkyQixLQUFLSyxNQUFNO2dCQUFDO2dCQUUvRSxJQUFJLENBQUNkLFlBQVksQ0FBQ29DLE9BQU8sQ0FBQzlCLElBQUksSUFBSSxDQUFDSixpQkFBaUIsQ0FBQ21DLFVBQVUsQ0FBQyxNQUFNLElBQUksQ0FBQ25DLGlCQUFpQixDQUFDb0MsVUFBVSxDQUFDaEMsSUFBSXFCLE1BQU1sQixNQUFNUSxNQUFNa0IsYUFBYUEsVUFBVUksS0FBSyxFQUFFO1lBQzdKO1lBRUEscUJBQXFCO1lBQ3JCLElBQUksQ0FBQ3RDLFdBQVcsQ0FBQ3VDLHFCQUFxQixDQUFDL0IsS0FBSzNCLEVBQUU7UUFDL0MsU0F6RlFhLGtCQUFBQSxzQkFHQUMsa0JBQUFBLHNCQUdBQyxzQkFBQUEsMEJBRUFDLFlBQUFBLGdCQUNBQyxnQkFBQUEsb0JBQ0FDLGVBQUFBLG1CQUNBQyxjQUFBQSxrQkFDQUMsb0JBQUFBLHdCQUNBQyxxQkFBQUEseUJBQ0FDLHNCQUFBQTtJQTRFVDtBQUNEOzs7MkJBNUZhVDsyQkFHQUM7MkJBR0FDIn0=