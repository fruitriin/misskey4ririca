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
import { UserFollowingService } from "../../core/UserFollowingService.js";
import { UserBlockingService } from "../../core/UserBlockingService.js";
import { bindThis } from "../../decorators.js";
import { DI } from "../../di-symbols.js";
import { QueueLoggerService } from "../QueueLoggerService.js";
export class RelationshipProcessorService {
    usersRepository;
    queueLoggerService;
    userFollowingService;
    userBlockingService;
    logger;
    constructor(usersRepository, queueLoggerService, userFollowingService, userBlockingService){
        this.usersRepository = usersRepository;
        this.queueLoggerService = queueLoggerService;
        this.userFollowingService = userFollowingService;
        this.userBlockingService = userBlockingService;
        this.logger = this.queueLoggerService.logger.createSubLogger('follow-block');
    }
    async processFollow(job) {
        this.logger.info(`${job.data.from.id} is trying to follow ${job.data.to.id} ${job.data.withReplies ? "with replies" : "without replies"}`);
        await this.userFollowingService.follow(job.data.from, job.data.to, {
            requestId: job.data.requestId,
            silent: job.data.silent,
            withReplies: job.data.withReplies
        });
        return 'ok';
    }
    async processUnfollow(job) {
        this.logger.info(`${job.data.from.id} is trying to unfollow ${job.data.to.id}`);
        const [follower, followee] = await Promise.all([
            this.usersRepository.findOneByOrFail({
                id: job.data.from.id
            }),
            this.usersRepository.findOneByOrFail({
                id: job.data.to.id
            })
        ]);
        await this.userFollowingService.unfollow(follower, followee, job.data.silent);
        return 'ok';
    }
    async processBlock(job) {
        this.logger.info(`${job.data.from.id} is trying to block ${job.data.to.id}`);
        const [blockee, blocker] = await Promise.all([
            this.usersRepository.findOneByOrFail({
                id: job.data.from.id
            }),
            this.usersRepository.findOneByOrFail({
                id: job.data.to.id
            })
        ]);
        await this.userBlockingService.block(blockee, blocker, job.data.silent);
        return 'ok';
    }
    async processUnblock(job) {
        this.logger.info(`${job.data.from.id} is trying to unblock ${job.data.to.id}`);
        const [blockee, blocker] = await Promise.all([
            this.usersRepository.findOneByOrFail({
                id: job.data.from.id
            }),
            this.usersRepository.findOneByOrFail({
                id: job.data.to.id
            })
        ]);
        await this.userBlockingService.unblock(blockee, blocker);
        return 'ok';
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof Bull === "undefined" || typeof Bull.Job === "undefined" ? Object : Bull.Job
    ]),
    _ts_metadata("design:returntype", Promise)
], RelationshipProcessorService.prototype, "processFollow", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof Bull === "undefined" || typeof Bull.Job === "undefined" ? Object : Bull.Job
    ]),
    _ts_metadata("design:returntype", Promise)
], RelationshipProcessorService.prototype, "processUnfollow", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof Bull === "undefined" || typeof Bull.Job === "undefined" ? Object : Bull.Job
    ]),
    _ts_metadata("design:returntype", Promise)
], RelationshipProcessorService.prototype, "processBlock", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof Bull === "undefined" || typeof Bull.Job === "undefined" ? Object : Bull.Job
    ]),
    _ts_metadata("design:returntype", Promise)
], RelationshipProcessorService.prototype, "processUnblock", null);
RelationshipProcessorService = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.usersRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof UsersRepository === "undefined" ? Object : UsersRepository,
        typeof QueueLoggerService === "undefined" ? Object : QueueLoggerService,
        typeof UserFollowingService === "undefined" ? Object : UserFollowingService,
        typeof UserBlockingService === "undefined" ? Object : UserBlockingService
    ])
], RelationshipProcessorService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uL3NyYy9xdWV1ZS9wcm9jZXNzb3JzL1JlbGF0aW9uc2hpcFByb2Nlc3NvclNlcnZpY2UudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEluamVjdCwgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcblxuaW1wb3J0IHsgVXNlckZvbGxvd2luZ1NlcnZpY2UgfSBmcm9tICdAL2NvcmUvVXNlckZvbGxvd2luZ1NlcnZpY2UuanMnO1xuaW1wb3J0IHsgVXNlckJsb2NraW5nU2VydmljZSB9IGZyb20gJ0AvY29yZS9Vc2VyQmxvY2tpbmdTZXJ2aWNlLmpzJztcbmltcG9ydCB7IGJpbmRUaGlzIH0gZnJvbSAnQC9kZWNvcmF0b3JzLmpzJztcbmltcG9ydCB0eXBlIExvZ2dlciBmcm9tICdAL2xvZ2dlci5qcyc7XG5cbmltcG9ydCB0eXBlIHsgVXNlcnNSZXBvc2l0b3J5IH0gZnJvbSAnQC9tb2RlbHMvXy5qcyc7XG5pbXBvcnQgeyBESSB9IGZyb20gJ0AvZGktc3ltYm9scy5qcyc7XG5pbXBvcnQgeyBNaUxvY2FsVXNlciwgTWlSZW1vdGVVc2VyIH0gZnJvbSAnQC9tb2RlbHMvVXNlci5qcyc7XG5pbXBvcnQgeyBSZWxhdGlvbnNoaXBKb2JEYXRhIH0gZnJvbSAnLi4vdHlwZXMuanMnO1xuaW1wb3J0IHsgUXVldWVMb2dnZXJTZXJ2aWNlIH0gZnJvbSAnLi4vUXVldWVMb2dnZXJTZXJ2aWNlLmpzJztcbmltcG9ydCB0eXBlICogYXMgQnVsbCBmcm9tICdidWxsbXEnO1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgY2xhc3MgUmVsYXRpb25zaGlwUHJvY2Vzc29yU2VydmljZSB7XG5cdHByaXZhdGUgbG9nZ2VyOiBMb2dnZXI7XG5cblx0Y29uc3RydWN0b3IoXG5cdFx0QEluamVjdChESS51c2Vyc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSB1c2Vyc1JlcG9zaXRvcnk6IFVzZXJzUmVwb3NpdG9yeSxcblxuXHRcdHByaXZhdGUgcXVldWVMb2dnZXJTZXJ2aWNlOiBRdWV1ZUxvZ2dlclNlcnZpY2UsXG5cdFx0cHJpdmF0ZSB1c2VyRm9sbG93aW5nU2VydmljZTogVXNlckZvbGxvd2luZ1NlcnZpY2UsXG5cdFx0cHJpdmF0ZSB1c2VyQmxvY2tpbmdTZXJ2aWNlOiBVc2VyQmxvY2tpbmdTZXJ2aWNlLFxuXHQpIHtcblx0XHR0aGlzLmxvZ2dlciA9IHRoaXMucXVldWVMb2dnZXJTZXJ2aWNlLmxvZ2dlci5jcmVhdGVTdWJMb2dnZXIoJ2ZvbGxvdy1ibG9jaycpO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyBwcm9jZXNzRm9sbG93KGpvYjogQnVsbC5Kb2I8UmVsYXRpb25zaGlwSm9iRGF0YT4pOiBQcm9taXNlPHN0cmluZz4ge1xuXHRcdHRoaXMubG9nZ2VyLmluZm8oYCR7am9iLmRhdGEuZnJvbS5pZH0gaXMgdHJ5aW5nIHRvIGZvbGxvdyAke2pvYi5kYXRhLnRvLmlkfSAke2pvYi5kYXRhLndpdGhSZXBsaWVzID8gXCJ3aXRoIHJlcGxpZXNcIiA6IFwid2l0aG91dCByZXBsaWVzXCJ9YCk7XG5cdFx0YXdhaXQgdGhpcy51c2VyRm9sbG93aW5nU2VydmljZS5mb2xsb3coam9iLmRhdGEuZnJvbSwgam9iLmRhdGEudG8sIHtcblx0XHRcdHJlcXVlc3RJZDogam9iLmRhdGEucmVxdWVzdElkLFxuXHRcdFx0c2lsZW50OiBqb2IuZGF0YS5zaWxlbnQsXG5cdFx0XHR3aXRoUmVwbGllczogam9iLmRhdGEud2l0aFJlcGxpZXMsXG5cdFx0fSk7XG5cdFx0cmV0dXJuICdvayc7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIHByb2Nlc3NVbmZvbGxvdyhqb2I6IEJ1bGwuSm9iPFJlbGF0aW9uc2hpcEpvYkRhdGE+KTogUHJvbWlzZTxzdHJpbmc+IHtcblx0XHR0aGlzLmxvZ2dlci5pbmZvKGAke2pvYi5kYXRhLmZyb20uaWR9IGlzIHRyeWluZyB0byB1bmZvbGxvdyAke2pvYi5kYXRhLnRvLmlkfWApO1xuXHRcdGNvbnN0IFtmb2xsb3dlciwgZm9sbG93ZWVdID0gYXdhaXQgUHJvbWlzZS5hbGwoW1xuXHRcdFx0dGhpcy51c2Vyc1JlcG9zaXRvcnkuZmluZE9uZUJ5T3JGYWlsKHsgaWQ6IGpvYi5kYXRhLmZyb20uaWQgfSksXG5cdFx0XHR0aGlzLnVzZXJzUmVwb3NpdG9yeS5maW5kT25lQnlPckZhaWwoeyBpZDogam9iLmRhdGEudG8uaWQgfSksXG5cdFx0XSkgYXMgW01pTG9jYWxVc2VyIHwgTWlSZW1vdGVVc2VyLCBNaUxvY2FsVXNlciB8IE1pUmVtb3RlVXNlcl07XG5cdFx0YXdhaXQgdGhpcy51c2VyRm9sbG93aW5nU2VydmljZS51bmZvbGxvdyhmb2xsb3dlciwgZm9sbG93ZWUsIGpvYi5kYXRhLnNpbGVudCk7XG5cdFx0cmV0dXJuICdvayc7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIHByb2Nlc3NCbG9jayhqb2I6IEJ1bGwuSm9iPFJlbGF0aW9uc2hpcEpvYkRhdGE+KTogUHJvbWlzZTxzdHJpbmc+IHtcblx0XHR0aGlzLmxvZ2dlci5pbmZvKGAke2pvYi5kYXRhLmZyb20uaWR9IGlzIHRyeWluZyB0byBibG9jayAke2pvYi5kYXRhLnRvLmlkfWApO1xuXHRcdGNvbnN0IFtibG9ja2VlLCBibG9ja2VyXSA9IGF3YWl0IFByb21pc2UuYWxsKFtcblx0XHRcdHRoaXMudXNlcnNSZXBvc2l0b3J5LmZpbmRPbmVCeU9yRmFpbCh7IGlkOiBqb2IuZGF0YS5mcm9tLmlkIH0pLFxuXHRcdFx0dGhpcy51c2Vyc1JlcG9zaXRvcnkuZmluZE9uZUJ5T3JGYWlsKHsgaWQ6IGpvYi5kYXRhLnRvLmlkIH0pLFxuXHRcdF0pO1xuXHRcdGF3YWl0IHRoaXMudXNlckJsb2NraW5nU2VydmljZS5ibG9jayhibG9ja2VlLCBibG9ja2VyLCBqb2IuZGF0YS5zaWxlbnQpO1xuXHRcdHJldHVybiAnb2snO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyBwcm9jZXNzVW5ibG9jayhqb2I6IEJ1bGwuSm9iPFJlbGF0aW9uc2hpcEpvYkRhdGE+KTogUHJvbWlzZTxzdHJpbmc+IHtcblx0XHR0aGlzLmxvZ2dlci5pbmZvKGAke2pvYi5kYXRhLmZyb20uaWR9IGlzIHRyeWluZyB0byB1bmJsb2NrICR7am9iLmRhdGEudG8uaWR9YCk7XG5cdFx0Y29uc3QgW2Jsb2NrZWUsIGJsb2NrZXJdID0gYXdhaXQgUHJvbWlzZS5hbGwoW1xuXHRcdFx0dGhpcy51c2Vyc1JlcG9zaXRvcnkuZmluZE9uZUJ5T3JGYWlsKHsgaWQ6IGpvYi5kYXRhLmZyb20uaWQgfSksXG5cdFx0XHR0aGlzLnVzZXJzUmVwb3NpdG9yeS5maW5kT25lQnlPckZhaWwoeyBpZDogam9iLmRhdGEudG8uaWQgfSksXG5cdFx0XSk7XG5cdFx0YXdhaXQgdGhpcy51c2VyQmxvY2tpbmdTZXJ2aWNlLnVuYmxvY2soYmxvY2tlZSwgYmxvY2tlcik7XG5cdFx0cmV0dXJuICdvayc7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJJbmplY3QiLCJJbmplY3RhYmxlIiwiVXNlckZvbGxvd2luZ1NlcnZpY2UiLCJVc2VyQmxvY2tpbmdTZXJ2aWNlIiwiYmluZFRoaXMiLCJESSIsIlF1ZXVlTG9nZ2VyU2VydmljZSIsIlJlbGF0aW9uc2hpcFByb2Nlc3NvclNlcnZpY2UiLCJsb2dnZXIiLCJ1c2Vyc1JlcG9zaXRvcnkiLCJxdWV1ZUxvZ2dlclNlcnZpY2UiLCJ1c2VyRm9sbG93aW5nU2VydmljZSIsInVzZXJCbG9ja2luZ1NlcnZpY2UiLCJjcmVhdGVTdWJMb2dnZXIiLCJwcm9jZXNzRm9sbG93Iiwiam9iIiwiaW5mbyIsImRhdGEiLCJmcm9tIiwiaWQiLCJ0byIsIndpdGhSZXBsaWVzIiwiZm9sbG93IiwicmVxdWVzdElkIiwic2lsZW50IiwicHJvY2Vzc1VuZm9sbG93IiwiZm9sbG93ZXIiLCJmb2xsb3dlZSIsIlByb21pc2UiLCJhbGwiLCJmaW5kT25lQnlPckZhaWwiLCJ1bmZvbGxvdyIsInByb2Nlc3NCbG9jayIsImJsb2NrZWUiLCJibG9ja2VyIiwiYmxvY2siLCJwcm9jZXNzVW5ibG9jayIsInVuYmxvY2siXSwibWFwcGluZ3MiOiI7Ozs7Ozs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBU0EsTUFBTSxFQUFFQyxVQUFVLFFBQVEsaUJBQWlCO0FBRXBELFNBQVNDLG9CQUFvQixRQUFRLHFDQUFpQztBQUN0RSxTQUFTQyxtQkFBbUIsUUFBUSxvQ0FBZ0M7QUFDcEUsU0FBU0MsUUFBUSxRQUFRLHNCQUFrQjtBQUkzQyxTQUFTQyxFQUFFLFFBQVEsc0JBQWtCO0FBR3JDLFNBQVNDLGtCQUFrQixRQUFRLDJCQUEyQjtBQUk5RCxPQUFPLE1BQU1DOzs7OztJQUNKQyxPQUFlO0lBRXZCLFlBQ0MsQUFDUUMsZUFBZ0MsRUFFeEMsQUFBUUMsa0JBQXNDLEVBQzlDLEFBQVFDLG9CQUEwQyxFQUNsRCxBQUFRQyxtQkFBd0MsQ0FDL0M7YUFMT0gsa0JBQUFBO2FBRUFDLHFCQUFBQTthQUNBQyx1QkFBQUE7YUFDQUMsc0JBQUFBO1FBRVIsSUFBSSxDQUFDSixNQUFNLEdBQUcsSUFBSSxDQUFDRSxrQkFBa0IsQ0FBQ0YsTUFBTSxDQUFDSyxlQUFlLENBQUM7SUFDOUQ7SUFFQSxNQUNhQyxjQUFjQyxHQUFrQyxFQUFtQjtRQUMvRSxJQUFJLENBQUNQLE1BQU0sQ0FBQ1EsSUFBSSxDQUFDLEdBQUdELElBQUlFLElBQUksQ0FBQ0MsSUFBSSxDQUFDQyxFQUFFLENBQUMscUJBQXFCLEVBQUVKLElBQUlFLElBQUksQ0FBQ0csRUFBRSxDQUFDRCxFQUFFLENBQUMsQ0FBQyxFQUFFSixJQUFJRSxJQUFJLENBQUNJLFdBQVcsR0FBRyxpQkFBaUIsbUJBQW1CO1FBQ3pJLE1BQU0sSUFBSSxDQUFDVixvQkFBb0IsQ0FBQ1csTUFBTSxDQUFDUCxJQUFJRSxJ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