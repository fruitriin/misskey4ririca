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
import { DI } from "../../di-symbols.js";
import { NotificationService } from "../../core/NotificationService.js";
import { bindThis } from "../../decorators.js";
import { NoteCreateService } from "../../core/NoteCreateService.js";
import { QueueLoggerService } from "../QueueLoggerService.js";
export class PostScheduledNoteProcessorService {
    noteDraftsRepository;
    noteCreateService;
    notificationService;
    queueLoggerService;
    logger;
    constructor(noteDraftsRepository, noteCreateService, notificationService, queueLoggerService){
        this.noteDraftsRepository = noteDraftsRepository;
        this.noteCreateService = noteCreateService;
        this.notificationService = notificationService;
        this.queueLoggerService = queueLoggerService;
        this.logger = this.queueLoggerService.logger.createSubLogger('post-scheduled-note');
    }
    async process(job) {
        const draft = await this.noteDraftsRepository.findOne({
            where: {
                id: job.data.noteDraftId
            },
            relations: [
                'user'
            ]
        });
        if (draft == null || draft.user == null || draft.scheduledAt == null || !draft.isActuallyScheduled) {
            return;
        }
        try {
            const note = await this.noteCreateService.fetchAndCreate(draft.user, {
                createdAt: new Date(),
                fileIds: draft.fileIds,
                poll: draft.hasPoll ? {
                    choices: draft.pollChoices,
                    multiple: draft.pollMultiple,
                    expiresAt: draft.pollExpiredAfter ? new Date(Date.now() + draft.pollExpiredAfter) : draft.pollExpiresAt ? new Date(draft.pollExpiresAt) : null
                } : null,
                text: draft.text ?? null,
                replyId: draft.replyId,
                renoteId: draft.renoteId,
                cw: draft.cw,
                localOnly: draft.localOnly,
                reactionAcceptance: draft.reactionAcceptance,
                visibility: draft.visibility,
                visibleUserIds: draft.visibleUserIds,
                channelId: draft.channelId
            });
            // await不要
            this.noteDraftsRepository.remove(draft);
            // await不要
            this.notificationService.createNotification(draft.userId, 'scheduledNotePosted', {
                noteId: note.id
            });
        } catch (_) {
            this.notificationService.createNotification(draft.userId, 'scheduledNotePostFailed', {
                noteDraftId: draft.id
            });
        }
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof Bull === "undefined" || typeof Bull.Job === "undefined" ? Object : Bull.Job
    ]),
    _ts_metadata("design:returntype", Promise)
], PostScheduledNoteProcessorService.prototype, "process", null);
PostScheduledNoteProcessorService = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.noteDraftsRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof NoteDraftsRepository === "undefined" ? Object : NoteDraftsRepository,
        typeof NoteCreateService === "undefined" ? Object : NoteCreateService,
        typeof NotificationService === "undefined" ? Object : NotificationService,
        typeof QueueLoggerService === "undefined" ? Object : QueueLoggerService
    ])
], PostScheduledNoteProcessorService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uL3NyYy9xdWV1ZS9wcm9jZXNzb3JzL1Bvc3RTY2hlZHVsZWROb3RlUHJvY2Vzc29yU2VydmljZS50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0LCBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuaW1wb3J0IHR5cGUgeyBOb3RlRHJhZnRzUmVwb3NpdG9yeSB9IGZyb20gJ0AvbW9kZWxzL18uanMnO1xuaW1wb3J0IHR5cGUgTG9nZ2VyIGZyb20gJ0AvbG9nZ2VyLmpzJztcbmltcG9ydCB7IE5vdGlmaWNhdGlvblNlcnZpY2UgfSBmcm9tICdAL2NvcmUvTm90aWZpY2F0aW9uU2VydmljZS5qcyc7XG5pbXBvcnQgeyBiaW5kVGhpcyB9IGZyb20gJ0AvZGVjb3JhdG9ycy5qcyc7XG5pbXBvcnQgeyBOb3RlQ3JlYXRlU2VydmljZSB9IGZyb20gJ0AvY29yZS9Ob3RlQ3JlYXRlU2VydmljZS5qcyc7XG5pbXBvcnQgeyBRdWV1ZUxvZ2dlclNlcnZpY2UgfSBmcm9tICcuLi9RdWV1ZUxvZ2dlclNlcnZpY2UuanMnO1xuaW1wb3J0IHR5cGUgKiBhcyBCdWxsIGZyb20gJ2J1bGxtcSc7XG5pbXBvcnQgdHlwZSB7IFBvc3RTY2hlZHVsZWROb3RlSm9iRGF0YSB9IGZyb20gJy4uL3R5cGVzLmpzJztcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGNsYXNzIFBvc3RTY2hlZHVsZWROb3RlUHJvY2Vzc29yU2VydmljZSB7XG5cdHByaXZhdGUgbG9nZ2VyOiBMb2dnZXI7XG5cblx0Y29uc3RydWN0b3IoXG5cdFx0QEluamVjdChESS5ub3RlRHJhZnRzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIG5vdGVEcmFmdHNSZXBvc2l0b3J5OiBOb3RlRHJhZnRzUmVwb3NpdG9yeSxcblxuXHRcdHByaXZhdGUgbm90ZUNyZWF0ZVNlcnZpY2U6IE5vdGVDcmVhdGVTZXJ2aWNlLFxuXHRcdHByaXZhdGUgbm90aWZpY2F0aW9uU2VydmljZTogTm90aWZpY2F0aW9uU2VydmljZSxcblx0XHRwcml2YXRlIHF1ZXVlTG9nZ2VyU2VydmljZTogUXVldWVMb2dnZXJTZXJ2aWNlLFxuXHQpIHtcblx0XHR0aGlzLmxvZ2dlciA9IHRoaXMucXVldWVMb2dnZXJTZXJ2aWNlLmxvZ2dlci5jcmVhdGVTdWJMb2dnZXIoJ3Bvc3Qtc2NoZWR1bGVkLW5vdGUnKTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgcHJvY2Vzcyhqb2I6IEJ1bGwuSm9iPFBvc3RTY2hlZHVsZWROb3RlSm9iRGF0YT4pOiBQcm9taXNlPHZvaWQ+IHtcblx0XHRjb25zdCBkcmFmdCA9IGF3YWl0IHRoaXMubm90ZURyYWZ0c1JlcG9zaXRvcnkuZmluZE9uZSh7IHdoZXJlOiB7IGlkOiBqb2IuZGF0YS5ub3RlRHJhZnRJZCB9LCByZWxhdGlvbnM6IFsndXNlciddIH0pO1xuXHRcdGlmIChkcmFmdCA9PSBudWxsIHx8IGRyYWZ0LnVzZXIgPT0gbnVsbCB8fCBkcmFmdC5zY2hlZHVsZWRBdCA9PSBudWxsIHx8ICFkcmFmdC5pc0FjdHVhbGx5U2NoZWR1bGVkKSB7XG5cdFx0XHRyZXR1cm47XG5cdFx0fVxuXG5cdFx0dHJ5IHtcblx0XHRcdGNvbnN0IG5vdGUgPSBhd2FpdCB0aGlzLm5vdGVDcmVhdGVTZXJ2aWNlLmZldGNoQW5kQ3JlYXRlKGRyYWZ0LnVzZXIsIHtcblx0XHRcdFx0Y3JlYXRlZEF0OiBuZXcgRGF0ZSgpLFxuXHRcdFx0XHRmaWxlSWRzOiBkcmFmdC5maWxlSWRzLFxuXHRcdFx0XHRwb2xsOiBkcmFmdC5oYXNQb2xsID8ge1xuXHRcdFx0XHRcdGNob2ljZXM6IGRyYWZ0LnBvbGxDaG9pY2VzLFxuXHRcdFx0XHRcdG11bHRpcGxlOiBkcmFmdC5wb2xsTXVsdGlwbGUsXG5cdFx0XHRcdFx0ZXhwaXJlc0F0OiBkcmFmdC5wb2xsRXhwaXJlZEFmdGVyID8gbmV3IERhdGUoRGF0ZS5ub3coKSArIGRyYWZ0LnBvbGxFeHBpcmVkQWZ0ZXIpIDogZHJhZnQucG9sbEV4cGlyZXNBdCA/IG5ldyBEYXRlKGRyYWZ0LnBvbGxFeHBpcmVzQXQpIDogbnVsbCxcblx0XHRcdFx0fSA6IG51bGwsXG5cdFx0XHRcdHRleHQ6IGRyYWZ0LnRleHQgPz8gbnVsbCxcblx0XHRcdFx0cmVwbHlJZDogZHJhZnQucmVwbHlJZCxcblx0XHRcdFx0cmVub3RlSWQ6IGRyYWZ0LnJlbm90ZUlkLFxuXHRcdFx0XHRjdzogZHJhZnQuY3csXG5cdFx0XHRcdGxvY2FsT25seTogZHJhZnQubG9jYWxPbmx5LFxuXHRcdFx0XHRyZWFjdGlvbkFjY2VwdGFuY2U6IGRyYWZ0LnJlYWN0aW9uQWNjZXB0YW5jZSxcblx0XHRcdFx0dmlzaWJpbGl0eTogZHJhZnQudmlzaWJpbGl0eSxcblx0XHRcdFx0dmlzaWJsZVVzZXJJZHM6IGRyYWZ0LnZpc2libGVVc2VySWRzLFxuXHRcdFx0XHRjaGFubmVsSWQ6IGRyYWZ0LmNoYW5uZWxJZCxcblx0XHRcdH0pO1xuXG5cdFx0XHQvLyBhd2FpdOS4jeimgVxuXHRcdFx0dGhpcy5ub3RlRHJhZnRzUmVwb3NpdG9yeS5yZW1vdmUoZHJhZnQpO1xuXG5cdFx0XHQvLyBhd2FpdOS4jeimgVxuXHRcdFx0dGhpcy5ub3RpZmljYXRpb25TZXJ2aWNlLmNyZWF0ZU5vdGlmaWNhdGlvbihkcmFmdC51c2VySWQsICdzY2hlZHVsZWROb3RlUG9zdGVkJywge1xuXHRcdFx0XHRub3RlSWQ6IG5vdGUuaWQsXG5cdFx0XHR9KTtcblx0XHR9IGNhdGNoIChfKSB7XG5cdFx0XHR0aGlzLm5vdGlmaWNhdGlvblNlcnZpY2UuY3JlYXRlTm90aWZpY2F0aW9uKGRyYWZ0LnVzZXJJZCwgJ3NjaGVkdWxlZE5vdGVQb3N0RmFpbGVkJywge1xuXHRcdFx0XHRub3RlRHJhZnRJZDogZHJhZnQuaWQsXG5cdFx0XHR9KTtcblx0XHR9XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJJbmplY3QiLCJJbmplY3RhYmxlIiwiREkiLCJOb3RpZmljYXRpb25TZXJ2aWNlIiwiYmluZFRoaXMiLCJOb3RlQ3JlYXRlU2VydmljZSIsIlF1ZXVlTG9nZ2VyU2VydmljZSIsIlBvc3RTY2hlZHVsZWROb3RlUHJvY2Vzc29yU2VydmljZSIsImxvZ2dlciIsIm5vdGVEcmFmdHNSZXBvc2l0b3J5Iiwibm90ZUNyZWF0ZVNlcnZpY2UiLCJub3RpZmljYXRpb25TZXJ2aWNlIiwicXVldWVMb2dnZXJTZXJ2aWNlIiwiY3JlYXRlU3ViTG9nZ2VyIiwicHJvY2VzcyIsImpvYiIsImRyYWZ0IiwiZmluZE9uZSIsIndoZXJlIiwiaWQiLCJkYXRhIiwibm90ZURyYWZ0SWQiLCJyZWxhdGlvbnMiLCJ1c2VyIiwic2NoZWR1bGVkQXQiLCJpc0FjdHVhbGx5U2NoZWR1bGVkIiwibm90ZSIsImZldGNoQW5kQ3JlYXRlIiwiY3JlYXRlZEF0IiwiRGF0ZSIsImZpbGVJZHMiLCJwb2xsIiwiaGFzUG9sbCIsImNob2ljZXMiLCJwb2xsQ2hvaWNlcyIsIm11bHRpcGxlIiwicG9sbE11bHRpcGxlIiwiZXhwaXJlc0F0IiwicG9sbEV4cGlyZWRBZnRlciIsIm5vdyIsInBvbGxFeHBpcmVzQXQiLCJ0ZXh0IiwicmVwbHlJZCIsInJlbm90ZUlkIiwiY3ciLCJsb2NhbE9ubHkiLCJyZWFjdGlvbkFjY2VwdGFuY2UiLCJ2aXNpYmlsaXR5IiwidmlzaWJsZVVzZXJJZHMiLCJjaGFubmVsSWQiLCJyZW1vdmUiLCJjcmVhdGVOb3RpZmljYXRpb24iLCJ1c2VySWQiLCJub3RlSWQiLCJfIl0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLE1BQU0sRUFBRUMsVUFBVSxRQUFRLGlCQUFpQjtBQUNwRCxTQUFTQyxFQUFFLFFBQVEsc0JBQWtCO0FBR3JDLFNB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