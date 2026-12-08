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
import bcrypt from "bcryptjs";
import { Endpoint } from "../../endpoint-base.js";
import { DI } from "../../../../di-symbols.js";
import { secureRndstr } from "../../../../misc/secure-rndstr.js";
import { ModerationLogService } from "../../../../core/ModerationLogService.js";
export const meta = {
    tags: [
        'admin'
    ],
    requireCredential: true,
    requireModerator: true,
    kind: 'write:admin:reset-password',
    res: {
        type: 'object',
        optional: false,
        nullable: false,
        properties: {
            password: {
                type: 'string',
                optional: false,
                nullable: false,
                minLength: 8,
                maxLength: 8
            }
        }
    }
};
export const paramDef = {
    type: 'object',
    properties: {
        userId: {
            type: 'string',
            format: 'misskey:id'
        }
    },
    required: [
        'userId'
    ]
};
export default class _class extends Endpoint {
    serverSettings;
    usersRepository;
    userProfilesRepository;
    moderationLogService;
    constructor(serverSettings, usersRepository, userProfilesRepository, moderationLogService){
        super(meta, paramDef, async (ps, me)=>{
            const user = await this.usersRepository.findOneBy({
                id: ps.userId
            });
            if (user == null) {
                throw new Error('user not found');
            }
            if (this.serverSettings.rootUserId === user.id) {
                throw new Error('cannot reset password of root');
            }
            const passwd = secureRndstr(8);
            // Generate hash of password
            const hash = bcrypt.hashSync(passwd);
            await this.userProfilesRepository.update({
                userId: user.id
            }, {
                password: hash
            });
            this.moderationLogService.log(me, 'resetPassword', {
                userId: user.id,
                userUsername: user.username,
                userHost: user.host
            });
            return {
                password: passwd
            };
        }), this.serverSettings = serverSettings, this.usersRepository = usersRepository, this.userProfilesRepository = userProfilesRepository, this.moderationLogService = moderationLogService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.meta)),
    _ts_param(1, Inject(DI.usersRepository)),
    _ts_param(2, Inject(DI.userProfilesRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiMeta === "undefined" ? Object : MiMeta,
        typeof UsersRepository === "undefined" ? Object : UsersRepository,
        typeof UserProfilesRepository === "undefined" ? Object : UserProfilesRepository,
        typeof ModerationLogService === "undefined" ? Object : ModerationLogService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9hZG1pbi9yZXNldC1wYXNzd29yZC50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0LCBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IGJjcnlwdCBmcm9tICdiY3J5cHRqcyc7XG5pbXBvcnQgeyBFbmRwb2ludCB9IGZyb20gJ0Avc2VydmVyL2FwaS9lbmRwb2ludC1iYXNlLmpzJztcbmltcG9ydCB0eXBlIHsgVXNlcnNSZXBvc2l0b3J5LCBVc2VyUHJvZmlsZXNSZXBvc2l0b3J5LCBNaU1ldGEgfSBmcm9tICdAL21vZGVscy9fLmpzJztcbmltcG9ydCB7IERJIH0gZnJvbSAnQC9kaS1zeW1ib2xzLmpzJztcbmltcG9ydCB7IHNlY3VyZVJuZHN0ciB9IGZyb20gJ0AvbWlzYy9zZWN1cmUtcm5kc3RyLmpzJztcbmltcG9ydCB7IE1vZGVyYXRpb25Mb2dTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL01vZGVyYXRpb25Mb2dTZXJ2aWNlLmpzJztcblxuZXhwb3J0IGNvbnN0IG1ldGEgPSB7XG5cdHRhZ3M6IFsnYWRtaW4nXSxcblxuXHRyZXF1aXJlQ3JlZGVudGlhbDogdHJ1ZSxcblx0cmVxdWlyZU1vZGVyYXRvcjogdHJ1ZSxcblx0a2luZDogJ3dyaXRlOmFkbWluOnJlc2V0LXBhc3N3b3JkJyxcblxuXHRyZXM6IHtcblx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRwcm9wZXJ0aWVzOiB7XG5cdFx0XHRwYXNzd29yZDoge1xuXHRcdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRcdG1pbkxlbmd0aDogOCxcblx0XHRcdFx0bWF4TGVuZ3RoOiA4LFxuXHRcdFx0fSxcblx0XHR9LFxuXHR9LFxufSBhcyBjb25zdDtcblxuZXhwb3J0IGNvbnN0IHBhcmFtRGVmID0ge1xuXHR0eXBlOiAnb2JqZWN0Jyxcblx0cHJvcGVydGllczoge1xuXHRcdHVzZXJJZDogeyB0eXBlOiAnc3RyaW5nJywgZm9ybWF0OiAnbWlzc2tleTppZCcgfSxcblx0fSxcblx0cmVxdWlyZWQ6IFsndXNlcklkJ10sXG59IGFzIGNvbnN0O1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgZGVmYXVsdCBjbGFzcyBleHRlbmRzIEVuZHBvaW50PHR5cGVvZiBtZXRhLCB0eXBlb2YgcGFyYW1EZWY+IHsgLy8gZXNsaW50LWRpc2FibGUtbGluZSBpbXBvcnQvbm8tZGVmYXVsdC1leHBvcnRcblx0Y29uc3RydWN0b3IoXG5cdFx0QEluamVjdChESS5tZXRhKVxuXHRcdHByaXZhdGUgc2VydmVyU2V0dGluZ3M6IE1pTWV0YSxcblxuXHRcdEBJbmplY3QoREkudXNlcnNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgdXNlcnNSZXBvc2l0b3J5OiBVc2Vyc1JlcG9zaXRvcnksXG5cblx0XHRASW5qZWN0KERJLnVzZXJQcm9maWxlc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSB1c2VyUHJvZmlsZXNSZXBvc2l0b3J5OiBVc2VyUHJvZmlsZXNSZXBvc2l0b3J5LFxuXG5cdFx0cHJpdmF0ZSBtb2RlcmF0aW9uTG9nU2VydmljZTogTW9kZXJhdGlvbkxvZ1NlcnZpY2UsXG5cdCkge1xuXHRcdHN1cGVyKG1ldGEsIHBhcmFtRGVmLCBhc3luYyAocHMsIG1lKSA9PiB7XG5cdFx0XHRjb25zdCB1c2VyID0gYXdhaXQgdGhpcy51c2Vyc1JlcG9zaXRvcnkuZmluZE9uZUJ5KHsgaWQ6IHBzLnVzZXJJZCB9KTtcblxuXHRcdFx0aWYgKHVzZXIgPT0gbnVsbCkge1xuXHRcdFx0XHR0aHJvdyBuZXcgRXJyb3IoJ3VzZXIgbm90IGZvdW5kJyk7XG5cdFx0XHR9XG5cblx0XHRcdGlmICh0aGlzLnNlcnZlclNldHRpbmdzLnJvb3RVc2VySWQgPT09IHVzZXIuaWQpIHtcblx0XHRcdFx0dGhyb3cgbmV3IEVycm9yKCdjYW5ub3QgcmVzZXQgcGFzc3dvcmQgb2Ygcm9vdCcpO1xuXHRcdFx0fVxuXG5cdFx0XHRjb25zdCBwYXNzd2QgPSBzZWN1cmVSbmRzdHIoOCk7XG5cblx0XHRcdC8vIEdlbmVyYXRlIGhhc2ggb2YgcGFzc3dvcmRcblx0XHRcdGNvbnN0IGhhc2ggPSBiY3J5cHQuaGFzaFN5bmMocGFzc3dkKTtcblxuXHRcdFx0YXdhaXQgdGhpcy51c2VyUHJvZmlsZXNSZXBvc2l0b3J5LnVwZGF0ZSh7XG5cdFx0XHRcdHVzZXJJZDogdXNlci5pZCxcblx0XHRcdH0sIHtcblx0XHRcdFx0cGFzc3dvcmQ6IGhhc2gsXG5cdFx0XHR9KTtcblxuXHRcdFx0dGhpcy5tb2RlcmF0aW9uTG9nU2VydmljZS5sb2cobWUsICdyZXNldFBhc3N3b3JkJywge1xuXHRcdFx0XHR1c2VySWQ6IHVzZXIuaWQsXG5cdFx0XHRcdHVzZXJVc2VybmFtZTogdXNlci51c2VybmFtZSxcblx0XHRcdFx0dXNlckhvc3Q6IHVzZXIuaG9zdCxcblx0XHRcdH0pO1xuXG5cdFx0XHRyZXR1cm4ge1xuXHRcdFx0XHRwYXNzd29yZDogcGFzc3dkLFxuXHRcdFx0fTtcblx0XHR9KTtcblx0fVxufVxuIl0sIm5hbWVzIjpbIkluamVjdCIsIkluamVjdGFibGUiLCJiY3J5cHQiLCJFbmRwb2ludCIsIkRJIiwic2VjdXJlUm5kc3RyIiwiTW9kZXJhdGlvbkxvZ1NlcnZpY2UiLCJtZXRhIiwidGFncyIsInJlcXVpcmVDcmVkZW50aWFsIiwicmVxdWlyZU1vZGVyYXRvciIsImtpbmQiLCJyZXMiLCJ0eXBlIiwib3B0aW9uYWwiLCJudWxsYWJsZSIsInByb3BlcnRpZXMiLCJwYXNzd29yZCIsIm1pbkxlbmd0aCIsIm1heExlbmd0aCIsInBhcmFtRGVmIiwidXNlcklkIiwiZm9ybWF0IiwicmVxdWlyZWQiLCJzZXJ2ZXJTZXR0aW5ncyIsInVzZXJzUmVwb3NpdG9yeSIsInVzZXJQcm9maWxlc1JlcG9zaXRvcnkiLCJtb2RlcmF0aW9uTG9nU2VydmljZSIsInBzIiwibWUiLCJ1c2VyIiwiZmluZE9uZUJ5IiwiaWQiLCJFcnJvciIsInJvb3RVc2VySWQiLCJwYXNzd2QiLCJoYXNoIiwiaGFzaFN5bmMiLCJ1cGRhdGUiLCJsb2ciLCJ1c2VyVXNlcm5hbWUiLCJ1c2VybmFtZSIsInVzZXJIb3N0IiwiaG9zdCJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxNQUFNLEVBQUVDLFVBQVUsUUFBUSxpQkFBaUI7QUFDcEQsT0FBT0MsWUFBWSxXQUFXO0FBQzlCLFNBQVNDLFFBQVEsUUFBUSx5QkFBZ0M7QUFFekQsU0FBU0MsRUFBRSxRQUFRLDRCQUFrQjtBQUNyQyxTQUFTQyxZQUFZLFFBQVEsb0NBQTBCO0FBQ3ZELFNBQVNDLG9CQUFvQixRQUFRLDJDQUFpQztBQUV0RSxPQUFPLE1BQU1DLE9BQU87SUFDbkJDLE1BQU07UUFBQztLQUFRO0lBRWZDLG1CQUFtQjtJQUNuQkMsa0JBQWtCO0lBQ2xCQyxNQUFNO0lBRU5DLEtBQUs7UUFDSkMsTUFBTTtRQUNOQyxVQUFVO1FBQU9DLFVBQVU7UUFDM0JDLFlBQVk7WUFDWEMsVUFBVTtnQkFDVEosTUFBTTtnQkFDTkMsVUFBVTtnQkFBT0MsVUFBVTtnQkFDM0JHLFdBQVc7Z0JBQ1hDLFdBQVc7WUFDWjtRQUNEO0lBQ0Q7QUFDRCxFQUFXO0FBRVgsT0FBTyxNQUFNQyxXQUFXO0lBQ3ZCUCxNQUFNO0lBQ05HLFlBQVk7UUFDWEssUUFBUTtZQUFFUixNQUFNO1lBQVVTLFFBQVE7UUFBYTtJQUNoRDtJQUNBQyxVQUFVO1FBQUM7S0FBUztBQUNyQixFQUFXO0FBR1gsZUFBZSxxQkFBY3BCOzs7OztJQUM1QixZQUNDLEFBQ1FxQixjQUFzQixFQUU5QixBQUNRQyxlQUFnQyxFQUV4QyxBQUNRQyxzQkFBOEMsRUFFdEQsQUFBUUMsb0JBQTBDLENBQ2pEO1FBQ0QsS0FBSyxDQUFDcEIsTUFBTWEsVUFBVSxPQUFPUSxJQUFJQztZQUNoQyxNQUFNQyxPQUFPLE1BQU0sSUFBSSxDQUFDTCxlQUFlLENBQUNNLFNBQVMsQ0FBQztnQkFBRUMsSUFBSUosR0FBR1AsTUFBTTtZQUFDO1lBRWxFLElBQUlTLFFBQVEsTUFBTTtnQkFDakIsTUFBTSxJQUFJRyxNQUFNO1lBQ2pCO1lBRUEsSUFBSSxJQUFJLENBQUNULGNBQWMsQ0FBQ1UsVUFBVSxLQUFLSixLQUFLRSxFQUFFLEVBQUU7Z0JBQy9DLE1BQU0sSUFBSUMsTUFBTTtZQUNqQjtZQUVBLE1BQU1FLFNBQVM5QixhQUFhO1lBRTVCLDRCQUE0QjtZQUM1QixNQUFNK0IsT0FBT2xDLE9BQU9tQyxRQUFRLENBQUNGO1lBRTdCLE1BQU0sSUFBSSxDQUFDVCxzQkFBc0IsQ0FBQ1ksTUFBTSxDQUFDO2dCQUN4Q2pCLFFBQVFTLEtBQUtFLEVBQUU7WUFDaEIsR0FBRztnQkFDRmYsVUFBVW1CO1lBQ1g7WUFFQSxJQUFJLENBQUNULG9CQUFvQixDQUFDWSxHQUFHLENBQUNWLElBQUksaUJBQWlCO2dCQUNsRFIsUUFBUVMsS0FBS0UsRUFBRTtnQkFDZlEsY0FBY1YsS0FBS1csUUFBUTtnQkFDM0JDLFVBQVVaLEtBQUthLElBQUk7WUFDcEI7WUFFQSxPQUFPO2dCQUNOMUIsVUFBVWtCO1lBQ1g7UUFDRCxTQXpDUVgsaUJBQUFBLHFCQUdBQyxrQkFBQUEsc0JBR0FDLHlCQUFBQSw2QkFFQUMsdUJBQUFBO0lBa0NUO0FBQ0Q7OzsyQkE1Q2FwQjsyQkFHQWtCOzJCQUdBQyJ9