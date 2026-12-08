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
import { DI } from "../di-symbols.js";
import { bindThis } from "../decorators.js";
import { NotificationService } from "./NotificationService.js";
import { ACHIEVEMENT_TYPES } from "../models/UserProfile.js";
export class AchievementService {
    userProfilesRepository;
    notificationService;
    constructor(userProfilesRepository, notificationService){
        this.userProfilesRepository = userProfilesRepository;
        this.notificationService = notificationService;
    }
    async create(userId, type) {
        if (!ACHIEVEMENT_TYPES.includes(type)) return;
        const date = Date.now();
        const profile = await this.userProfilesRepository.findOneByOrFail({
            userId: userId
        });
        if (profile.achievements.some((a)=>a.name === type)) return;
        await this.userProfilesRepository.update(userId, {
            achievements: [
                ...profile.achievements,
                {
                    name: type,
                    unlockedAt: date
                }
            ]
        });
        this.notificationService.createNotification(userId, 'achievementEarned', {
            achievement: type
        });
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], AchievementService.prototype, "create", null);
AchievementService = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.userProfilesRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof UserProfilesRepository === "undefined" ? Object : UserProfilesRepository,
        typeof NotificationService === "undefined" ? Object : NotificationService
    ])
], AchievementService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9jb3JlL0FjaGlldmVtZW50U2VydmljZS50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0LCBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHR5cGUgeyBVc2VyUHJvZmlsZXNSZXBvc2l0b3J5IH0gZnJvbSAnQC9tb2RlbHMvXy5qcyc7XG5pbXBvcnQgdHlwZSB7IE1pVXNlciB9IGZyb20gJ0AvbW9kZWxzL1VzZXIuanMnO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuaW1wb3J0IHsgYmluZFRoaXMgfSBmcm9tICdAL2RlY29yYXRvcnMuanMnO1xuaW1wb3J0IHsgTm90aWZpY2F0aW9uU2VydmljZSB9IGZyb20gJ0AvY29yZS9Ob3RpZmljYXRpb25TZXJ2aWNlLmpzJztcbmltcG9ydCB7IEFDSElFVkVNRU5UX1RZUEVTIH0gZnJvbSAnQC9tb2RlbHMvVXNlclByb2ZpbGUuanMnO1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgY2xhc3MgQWNoaWV2ZW1lbnRTZXJ2aWNlIHtcblx0Y29uc3RydWN0b3IoXG5cdFx0QEluamVjdChESS51c2VyUHJvZmlsZXNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgdXNlclByb2ZpbGVzUmVwb3NpdG9yeTogVXNlclByb2ZpbGVzUmVwb3NpdG9yeSxcblxuXHRcdHByaXZhdGUgbm90aWZpY2F0aW9uU2VydmljZTogTm90aWZpY2F0aW9uU2VydmljZSxcblx0KSB7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIGNyZWF0ZShcblx0XHR1c2VySWQ6IE1pVXNlclsnaWQnXSxcblx0XHR0eXBlOiB0eXBlb2YgQUNISUVWRU1FTlRfVFlQRVNbbnVtYmVyXSxcblx0KTogUHJvbWlzZTx2b2lkPiB7XG5cdFx0aWYgKCFBQ0hJRVZFTUVOVF9UWVBFUy5pbmNsdWRlcyh0eXBlKSkgcmV0dXJuO1xuXG5cdFx0Y29uc3QgZGF0ZSA9IERhdGUubm93KCk7XG5cblx0XHRjb25zdCBwcm9maWxlID0gYXdhaXQgdGhpcy51c2VyUHJvZmlsZXNSZXBvc2l0b3J5LmZpbmRPbmVCeU9yRmFpbCh7IHVzZXJJZDogdXNlcklkIH0pO1xuXG5cdFx0aWYgKHByb2ZpbGUuYWNoaWV2ZW1lbnRzLnNvbWUoYSA9PiBhLm5hbWUgPT09IHR5cGUpKSByZXR1cm47XG5cblx0XHRhd2FpdCB0aGlzLnVzZXJQcm9maWxlc1JlcG9zaXRvcnkudXBkYXRlKHVzZXJJZCwge1xuXHRcdFx0YWNoaWV2ZW1lbnRzOiBbLi4ucHJvZmlsZS5hY2hpZXZlbWVudHMsIHtcblx0XHRcdFx0bmFtZTogdHlwZSxcblx0XHRcdFx0dW5sb2NrZWRBdDogZGF0ZSxcblx0XHRcdH1dLFxuXHRcdH0pO1xuXG5cdFx0dGhpcy5ub3RpZmljYXRpb25TZXJ2aWNlLmNyZWF0ZU5vdGlmaWNhdGlvbih1c2VySWQsICdhY2hpZXZlbWVudEVhcm5lZCcsIHtcblx0XHRcdGFjaGlldmVtZW50OiB0eXBlLFxuXHRcdH0pO1xuXHR9XG59XG4iXSwibmFtZXMiOlsiSW5qZWN0IiwiSW5qZWN0YWJsZSIsIkRJIiwiYmluZFRoaXMiLCJOb3RpZmljYXRpb25TZXJ2aWNlIiwiQUNISUVWRU1FTlRfVFlQRVMiLCJBY2hpZXZlbWVudFNlcnZpY2UiLCJ1c2VyUHJvZmlsZXNSZXBvc2l0b3J5Iiwibm90aWZpY2F0aW9uU2VydmljZSIsImNyZWF0ZSIsInVzZXJJZCIsInR5cGUiLCJpbmNsdWRlcyIsImRhdGUiLCJEYXRlIiwibm93IiwicHJvZmlsZSIsImZpbmRPbmVCeU9yRmFpbCIsImFjaGlldmVtZW50cyIsInNvbWUiLCJhIiwibmFtZSIsInVwZGF0ZSIsInVubG9ja2VkQXQiLCJjcmVhdGVOb3RpZmljYXRpb24iLCJhY2hpZXZlbWVudCJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxNQUFNLEVBQUVDLFVBQVUsUUFBUSxpQkFBaUI7QUFHcEQsU0FBU0MsRUFBRSxRQUFRLG1CQUFrQjtBQUNyQyxTQUFTQyxRQUFRLFFBQVEsbUJBQWtCO0FBQzNDLFNBQVNDLG1CQUFtQixRQUFRLDJCQUFnQztBQUNwRSxTQUFTQyxpQkFBaUIsUUFBUSwyQkFBMEI7QUFHNUQsT0FBTyxNQUFNQzs7O0lBQ1osWUFDQyxBQUNRQyxzQkFBOEMsRUFFdEQsQUFBUUMsbUJBQXdDLENBQy9DO2FBSE9ELHlCQUFBQTthQUVBQyxzQkFBQUE7SUFFVDtJQUVBLE1BQ2FDLE9BQ1pDLE1BQW9CLEVBQ3BCQyxJQUFzQyxFQUN0QjtRQUNoQixJQUFJLENBQUNOLGtCQUFrQk8sUUFBUSxDQUFDRCxPQUFPO1FBRXZDLE1BQU1FLE9BQU9DLEtBQUtDLEdBQUc7UUFFckIsTUFBTUMsVUFBVSxNQUFNLElBQUksQ0FBQ1Qsc0JBQXNCLENBQUNVLGVBQWUsQ0FBQztZQUFFUCxRQUFRQTtRQUFPO1FBRW5GLElBQUlNLFFBQVFFLFlBQVksQ0FBQ0MsSUFBSSxDQUFDQyxDQUFBQSxJQUFLQSxFQUFFQyxJQUFJLEtBQUtWLE9BQU87UUFFckQsTUFBTSxJQUFJLENBQUNKLHNCQUFzQixDQUFDZSxNQUFNLENBQUNaLFFBQVE7WUFDaERRLGNBQWM7bUJBQUlGLFFBQVFFLFlBQVk7Z0JBQUU7b0JBQ3ZDRyxNQUFNVjtvQkFDTlksWUFBWVY7Z0JBQ2I7YUFBRTtRQUNIO1FBRUEsSUFBSSxDQUFDTCxtQkFBbUIsQ0FBQ2dCLGtCQUFrQixDQUFDZCxRQUFRLHFCQUFxQjtZQUN4RWUsYUFBYWQ7UUFDZDtJQUNEO0FBQ0Q7Ozs7Ozs7Ozs7OzsyQkEvQmFKIn0=