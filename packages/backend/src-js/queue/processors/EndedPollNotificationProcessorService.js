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
import { CacheService } from "../../core/CacheService.js";
import { NotificationService } from "../../core/NotificationService.js";
import { bindThis } from "../../decorators.js";
import { QueueLoggerService } from "../QueueLoggerService.js";
export class EndedPollNotificationProcessorService {
    notesRepository;
    pollVotesRepository;
    cacheService;
    notificationService;
    queueLoggerService;
    logger;
    constructor(notesRepository, pollVotesRepository, cacheService, notificationService, queueLoggerService){
        this.notesRepository = notesRepository;
        this.pollVotesRepository = pollVotesRepository;
        this.cacheService = cacheService;
        this.notificationService = notificationService;
        this.queueLoggerService = queueLoggerService;
        this.logger = this.queueLoggerService.logger.createSubLogger('ended-poll-notification');
    }
    async process(job) {
        const note = await this.notesRepository.findOneBy({
            id: job.data.noteId
        });
        if (note == null || !note.hasPoll) {
            return;
        }
        const votes = await this.pollVotesRepository.createQueryBuilder('vote').select('vote.userId').where('vote.noteId = :noteId', {
            noteId: note.id
        }).innerJoinAndSelect('vote.user', 'user').andWhere('user.host IS NULL').getMany();
        const userIds = [
            ...new Set([
                note.userId,
                ...votes.map((v)=>v.userId)
            ])
        ];
        for (const userId of userIds){
            const profile = await this.cacheService.userProfileCache.fetch(userId);
            if (profile.userHost === null) {
                this.notificationService.createNotification(userId, 'pollEnded', {
                    noteId: note.id
                });
            }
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
], EndedPollNotificationProcessorService.prototype, "process", null);
EndedPollNotificationProcessorService = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.notesRepository)),
    _ts_param(1, Inject(DI.pollVotesRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof NotesRepository === "undefined" ? Object : NotesRepository,
        typeof PollVotesRepository === "undefined" ? Object : PollVotesRepository,
        typeof CacheService === "undefined" ? Object : CacheService,
        typeof NotificationService === "undefined" ? Object : NotificationService,
        typeof QueueLoggerService === "undefined" ? Object : QueueLoggerService
    ])
], EndedPollNotificationProcessorService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uL3NyYy9xdWV1ZS9wcm9jZXNzb3JzL0VuZGVkUG9sbE5vdGlmaWNhdGlvblByb2Nlc3NvclNlcnZpY2UudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEluamVjdCwgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB7IERJIH0gZnJvbSAnQC9kaS1zeW1ib2xzLmpzJztcbmltcG9ydCB0eXBlIHsgUG9sbFZvdGVzUmVwb3NpdG9yeSwgTm90ZXNSZXBvc2l0b3J5IH0gZnJvbSAnQC9tb2RlbHMvXy5qcyc7XG5pbXBvcnQgdHlwZSBMb2dnZXIgZnJvbSAnQC9sb2dnZXIuanMnO1xuaW1wb3J0IHsgQ2FjaGVTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL0NhY2hlU2VydmljZS5qcyc7XG5pbXBvcnQgeyBOb3RpZmljYXRpb25TZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL05vdGlmaWNhdGlvblNlcnZpY2UuanMnO1xuaW1wb3J0IHsgYmluZFRoaXMgfSBmcm9tICdAL2RlY29yYXRvcnMuanMnO1xuaW1wb3J0IHsgUXVldWVMb2dnZXJTZXJ2aWNlIH0gZnJvbSAnLi4vUXVldWVMb2dnZXJTZXJ2aWNlLmpzJztcbmltcG9ydCB0eXBlICogYXMgQnVsbCBmcm9tICdidWxsbXEnO1xuaW1wb3J0IHR5cGUgeyBFbmRlZFBvbGxOb3RpZmljYXRpb25Kb2JEYXRhIH0gZnJvbSAnLi4vdHlwZXMuanMnO1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgY2xhc3MgRW5kZWRQb2xsTm90aWZpY2F0aW9uUHJvY2Vzc29yU2VydmljZSB7XG5cdHByaXZhdGUgbG9nZ2VyOiBMb2dnZXI7XG5cblx0Y29uc3RydWN0b3IoXG5cdFx0QEluamVjdChESS5ub3Rlc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSBub3Rlc1JlcG9zaXRvcnk6IE5vdGVzUmVwb3NpdG9yeSxcblxuXHRcdEBJbmplY3QoREkucG9sbFZvdGVzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIHBvbGxWb3Rlc1JlcG9zaXRvcnk6IFBvbGxWb3Rlc1JlcG9zaXRvcnksXG5cblx0XHRwcml2YXRlIGNhY2hlU2VydmljZTogQ2FjaGVTZXJ2aWNlLFxuXHRcdHByaXZhdGUgbm90aWZpY2F0aW9uU2VydmljZTogTm90aWZpY2F0aW9uU2VydmljZSxcblx0XHRwcml2YXRlIHF1ZXVlTG9nZ2VyU2VydmljZTogUXVldWVMb2dnZXJTZXJ2aWNlLFxuXHQpIHtcblx0XHR0aGlzLmxvZ2dlciA9IHRoaXMucXVldWVMb2dnZXJTZXJ2aWNlLmxvZ2dlci5jcmVhdGVTdWJMb2dnZXIoJ2VuZGVkLXBvbGwtbm90aWZpY2F0aW9uJyk7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIHByb2Nlc3Moam9iOiBCdWxsLkpvYjxFbmRlZFBvbGxOb3RpZmljYXRpb25Kb2JEYXRhPik6IFByb21pc2U8dm9pZD4ge1xuXHRcdGNvbnN0IG5vdGUgPSBhd2FpdCB0aGlzLm5vdGVzUmVwb3NpdG9yeS5maW5kT25lQnkoeyBpZDogam9iLmRhdGEubm90ZUlkIH0pO1xuXHRcdGlmIChub3RlID09IG51bGwgfHwgIW5vdGUuaGFzUG9sbCkge1xuXHRcdFx0cmV0dXJuO1xuXHRcdH1cblxuXHRcdGNvbnN0IHZvdGVzID0gYXdhaXQgdGhpcy5wb2xsVm90ZXNSZXBvc2l0b3J5LmNyZWF0ZVF1ZXJ5QnVpbGRlcigndm90ZScpXG5cdFx0XHQuc2VsZWN0KCd2b3RlLnVzZXJJZCcpXG5cdFx0XHQud2hlcmUoJ3ZvdGUubm90ZUlkID0gOm5vdGVJZCcsIHsgbm90ZUlkOiBub3RlLmlkIH0pXG5cdFx0XHQuaW5uZXJKb2luQW5kU2VsZWN0KCd2b3RlLnVzZXInLCAndXNlcicpXG5cdFx0XHQuYW5kV2hlcmUoJ3VzZXIuaG9zdCBJUyBOVUxMJylcblx0XHRcdC5nZXRNYW55KCk7XG5cblx0XHRjb25zdCB1c2VySWRzID0gWy4uLm5ldyBTZXQoW25vdGUudXNlcklkLCAuLi52b3Rlcy5tYXAodiA9PiB2LnVzZXJJZCldKV07XG5cblx0XHRmb3IgKGNvbnN0IHVzZXJJZCBvZiB1c2VySWRzKSB7XG5cdFx0XHRjb25zdCBwcm9maWxlID0gYXdhaXQgdGhpcy5jYWNoZVNlcnZpY2UudXNlclByb2ZpbGVDYWNoZS5mZXRjaCh1c2VySWQpO1xuXHRcdFx0aWYgKHByb2ZpbGUudXNlckhvc3QgPT09IG51bGwpIHtcblx0XHRcdFx0dGhpcy5ub3RpZmljYXRpb25TZXJ2aWNlLmNyZWF0ZU5vdGlmaWNhdGlvbih1c2VySWQsICdwb2xsRW5kZWQnLCB7XG5cdFx0XHRcdFx0bm90ZUlkOiBub3RlLmlkLFxuXHRcdFx0XHR9KTtcblx0XHRcdH1cblx0XHR9XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJJbmplY3QiLCJJbmplY3RhYmxlIiwiREkiLCJDYWNoZVNlcnZpY2UiLCJOb3RpZmljYXRpb25TZXJ2aWNlIiwiYmluZFRoaXMiLCJRdWV1ZUxvZ2dlclNlcnZpY2UiLCJFbmRlZFBvbGxOb3RpZmljYXRpb25Qcm9jZXNzb3JTZXJ2aWNlIiwibG9nZ2VyIiwibm90ZXNSZXBvc2l0b3J5IiwicG9sbFZvdGVzUmVwb3NpdG9yeSIsImNhY2hlU2VydmljZSIsIm5vdGlmaWNhdGlvblNlcnZpY2UiLCJxdWV1ZUxvZ2dlclNlcnZpY2UiLCJjcmVhdGVTdWJMb2dnZXIiLCJwcm9jZXNzIiwiam9iIiwibm90ZSIsImZpbmRPbmVCeSIsImlkIiwiZGF0YSIsIm5vdGVJZCIsImhhc1BvbGwiLCJ2b3RlcyIsImNyZWF0ZVF1ZXJ5QnVpbGRlciIsInNlbGVjdCIsIndoZXJlIiwiaW5uZXJKb2luQW5kU2VsZWN0IiwiYW5kV2hlcmUiLCJnZXRNYW55IiwidXNlcklkcyIsIlNldCIsInVzZXJJZCIsIm1hcCIsInYiLCJwcm9maWxlIiwidXNlclByb2ZpbGVDYWNoZSIsImZldGNoIiwidXNlckhvc3QiLCJjcmVhdGVOb3RpZmljYXRpb24iXSwibWFwcGluZ3MiOiI7Ozs7Ozs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBU0EsTUFBTSxFQUFFQyxVQUFVLFFBQVEsaUJBQWlCO0FBQ3BELFNBQVNDLEVBQUUsUUFBUSxzQkFBa0I7QUFHckMsU0FBU0MsWUFBWSxRQUFRLDZCQUF5QjtBQUN0RCxTQUFTQyxtQkFBbUIsUUFBUSxvQ0FBZ0M7QUFDcEUsU0FBU0MsUUFBUSxRQUFRLHNCQUFrQjtBQUMzQyxTQUFTQyxrQkFBa0IsUUFBUSwyQkFBMkI7QUFLOUQsT0FBTyxNQUFNQzs7Ozs7O0lBQ0pDLE9BQWU7SUFFdkIsWUFDQyxBQUNRQyxlQUFnQyxFQUV4QyxBQUNRQyxtQkFBd0MsRUFFaEQsQUFBUUMsWUFBMEIsRUFDbEMsQUFBUUMsbUJBQXdDLEVBQ2hELEFBQVFDLGtCQUFzQyxDQUM3QzthQVJPSixrQkFBQUE7YUFHQUMsc0JBQUFBO2FBRUFDLGVBQUFBO2FBQ0FDLHNCQUFBQTthQUNBQyxxQkFBQUE7UUFFUixJQUFJLENBQUNMLE1BQU0sR0FBRyxJQUFJLENBQUNLLGtCQUFrQixDQUFDTCxNQUFNLENBQUNNLGVBQWUsQ0FBQztJQUM5RDtJQUVBLE1BQ2FDLFFBQVFDLEdBQTJDLEVBQWlCO1FBQ2hGLE1BQU1DLE9BQU8sTUFBTSxJQUFJLENBQUNSLGVBQWUsQ0FBQ1MsU0FBUyxDQUFDO1lBQUVDLElBQUlILElBQUlJLElBQUksQ0FBQ0MsTUFBTTtRQUFDO1FBQ3hFLElBQUlKLFFBQVEsUUFBUSxDQUFDQSxLQUFLSyxPQUFPLEVBQUU7WUFDbEM7UUFDRDtRQUVBLE1BQU1DLFFBQVEsTUFBTSxJQUFJLENBQUNiLG1CQUFtQixDQUFDYyxrQkFBa0IsQ0FBQyxRQUM5REMsTUFBTSxDQUFDLGVBQ1BDLEtBQUssQ0FBQyx5QkFBeUI7WUFBRUwsUUFBUUosS0FBS0UsRUFBRTtRQUFDLEdBQ2pEUSxrQkFBa0IsQ0FBQyxhQUFhLFFBQ2hDQyxRQUFRLENBQUMscUJBQ1RDLE9BQU87UUFFVCxNQUFNQyxVQUFVO2VBQUksSUFBSUMsSUFBSTtnQkFBQ2QsS0FBS2UsTUFBTTttQkFBS1QsTUFBTVUsR0FBRyxDQUFDQyxDQUFBQSxJQUFLQSxFQUFFRixNQUFNO2FBQUU7U0FBRTtRQUV4RSxLQUFLLE1BQU1BLFVBQVVGLFFBQVM7WUFDN0IsTUFBTUssVUFBVSxNQUFNLElBQUksQ0FBQ3hCLFlBQVksQ0FBQ3lCLGdCQUFnQixDQUFDQyxLQUFLLENBQUNMO1lBQy9ELElBQUlHLFFBQVFHLFFBQVEsS0FBSyxNQUFNO2dCQUM5QixJQUFJLENBQUMxQixtQkFBbUIsQ0FBQzJCLGtCQUFrQixDQUFDUCxRQUFRLGFBQWE7b0JBQ2hFWCxRQUFRSixLQUFLRSxFQUFFO2dCQUNoQjtZQUNEO1FBQ0Q7SUFDRDtBQUNEOzs7OzttREF4QmdDLG9DQUFBOzs7Ozs7MkJBZG5CVjsyQkFHQUMifQ==