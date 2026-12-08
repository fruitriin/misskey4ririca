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
import { Endpoint } from "../../endpoint-base.js";
import { DI } from "../../../../di-symbols.js";
import { ModerationLogService } from "../../../../core/ModerationLogService.js";
export const meta = {
    tags: [
        'admin'
    ],
    requireCredential: true,
    requireModerator: true,
    kind: 'write:admin:unset-user-banner'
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
    usersRepository;
    moderationLogService;
    constructor(usersRepository, moderationLogService){
        super(meta, paramDef, async (ps, me)=>{
            const user = await this.usersRepository.findOneBy({
                id: ps.userId
            });
            if (user == null) {
                throw new Error('user not found');
            }
            if (user.bannerId == null) return;
            await this.usersRepository.update(user.id, {
                banner: null,
                bannerId: null,
                bannerUrl: null,
                bannerBlurhash: null
            });
            this.moderationLogService.log(me, 'unsetUserBanner', {
                userId: user.id,
                userUsername: user.username,
                userHost: user.host,
                fileId: user.bannerId
            });
        }), this.usersRepository = usersRepository, this.moderationLogService = moderationLogService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.usersRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof UsersRepository === "undefined" ? Object : UsersRepository,
        typeof ModerationLogService === "undefined" ? Object : ModerationLogService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9hZG1pbi91bnNldC11c2VyLWJhbm5lci50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0LCBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHR5cGUgeyBVc2Vyc1JlcG9zaXRvcnkgfSBmcm9tICdAL21vZGVscy9fLmpzJztcbmltcG9ydCB7IEVuZHBvaW50IH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL2VuZHBvaW50LWJhc2UuanMnO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuaW1wb3J0IHsgTW9kZXJhdGlvbkxvZ1NlcnZpY2UgfSBmcm9tICdAL2NvcmUvTW9kZXJhdGlvbkxvZ1NlcnZpY2UuanMnO1xuXG5leHBvcnQgY29uc3QgbWV0YSA9IHtcblx0dGFnczogWydhZG1pbiddLFxuXG5cdHJlcXVpcmVDcmVkZW50aWFsOiB0cnVlLFxuXHRyZXF1aXJlTW9kZXJhdG9yOiB0cnVlLFxuXHRraW5kOiAnd3JpdGU6YWRtaW46dW5zZXQtdXNlci1iYW5uZXInLFxufSBhcyBjb25zdDtcblxuZXhwb3J0IGNvbnN0IHBhcmFtRGVmID0ge1xuXHR0eXBlOiAnb2JqZWN0Jyxcblx0cHJvcGVydGllczoge1xuXHRcdHVzZXJJZDogeyB0eXBlOiAnc3RyaW5nJywgZm9ybWF0OiAnbWlzc2tleTppZCcgfSxcblx0fSxcblx0cmVxdWlyZWQ6IFsndXNlcklkJ10sXG59IGFzIGNvbnN0O1xuXG4vLyBlc2xpbnQtZGlzYWJsZS1uZXh0LWxpbmUgaW1wb3J0L25vLWRlZmF1bHQtZXhwb3J0XG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgZGVmYXVsdCBjbGFzcyBleHRlbmRzIEVuZHBvaW50PHR5cGVvZiBtZXRhLCB0eXBlb2YgcGFyYW1EZWY+IHtcblx0Y29uc3RydWN0b3IoXG5cdFx0QEluamVjdChESS51c2Vyc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSB1c2Vyc1JlcG9zaXRvcnk6IFVzZXJzUmVwb3NpdG9yeSxcblxuXHRcdHByaXZhdGUgbW9kZXJhdGlvbkxvZ1NlcnZpY2U6IE1vZGVyYXRpb25Mb2dTZXJ2aWNlLFxuXHQpIHtcblx0XHRzdXBlcihtZXRhLCBwYXJhbURlZiwgYXN5bmMgKHBzLCBtZSkgPT4ge1xuXHRcdFx0Y29uc3QgdXNlciA9IGF3YWl0IHRoaXMudXNlcnNSZXBvc2l0b3J5LmZpbmRPbmVCeSh7IGlkOiBwcy51c2VySWQgfSk7XG5cblx0XHRcdGlmICh1c2VyID09IG51bGwpIHtcblx0XHRcdFx0dGhyb3cgbmV3IEVycm9yKCd1c2VyIG5vdCBmb3VuZCcpO1xuXHRcdFx0fVxuXG5cdFx0XHRpZiAodXNlci5iYW5uZXJJZCA9PSBudWxsKSByZXR1cm47XG5cblx0XHRcdGF3YWl0IHRoaXMudXNlcnNSZXBvc2l0b3J5LnVwZGF0ZSh1c2VyLmlkLCB7XG5cdFx0XHRcdGJhbm5lcjogbnVsbCxcblx0XHRcdFx0YmFubmVySWQ6IG51bGwsXG5cdFx0XHRcdGJhbm5lclVybDogbnVsbCxcblx0XHRcdFx0YmFubmVyQmx1cmhhc2g6IG51bGwsXG5cdFx0XHR9KTtcblxuXHRcdFx0dGhpcy5tb2RlcmF0aW9uTG9nU2VydmljZS5sb2cobWUsICd1bnNldFVzZXJCYW5uZXInLCB7XG5cdFx0XHRcdHVzZXJJZDogdXNlci5pZCxcblx0XHRcdFx0dXNlclVzZXJuYW1lOiB1c2VyLnVzZXJuYW1lLFxuXHRcdFx0XHR1c2VySG9zdDogdXNlci5ob3N0LFxuXHRcdFx0XHRmaWxlSWQ6IHVzZXIuYmFubmVySWQsXG5cdFx0XHR9KTtcblx0XHR9KTtcblx0fVxufVxuIl0sIm5hbWVzIjpbIkluamVjdCIsIkluamVjdGFibGUiLCJFbmRwb2ludCIsIkRJIiwiTW9kZXJhdGlvbkxvZ1NlcnZpY2UiLCJtZXRhIiwidGFncyIsInJlcXVpcmVDcmVkZW50aWFsIiwicmVxdWlyZU1vZGVyYXRvciIsImtpbmQiLCJwYXJhbURlZiIsInR5cGUiLCJwcm9wZXJ0aWVzIiwidXNlcklkIiwiZm9ybWF0IiwicmVxdWlyZWQiLCJ1c2Vyc1JlcG9zaXRvcnkiLCJtb2RlcmF0aW9uTG9nU2VydmljZSIsInBzIiwibWUiLCJ1c2VyIiwiZmluZE9uZUJ5IiwiaWQiLCJFcnJvciIsImJhbm5lcklkIiwidXBkYXRlIiwiYmFubmVyIiwiYmFubmVyVXJsIiwiYmFubmVyQmx1cmhhc2giLCJsb2ciLCJ1c2VyVXNlcm5hbWUiLCJ1c2VybmFtZSIsInVzZXJIb3N0IiwiaG9zdCIsImZpbGVJZCJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxNQUFNLEVBQUVDLFVBQVUsUUFBUSxpQkFBaUI7QUFFcEQsU0FBU0MsUUFBUSxRQUFRLHlCQUFnQztBQUN6RCxTQUFTQyxFQUFFLFFBQVEsNEJBQWtCO0FBQ3JDLFNBQVNDLG9CQUFvQixRQUFRLDJDQUFpQztBQUV0RSxPQUFPLE1BQU1DLE9BQU87SUFDbkJDLE1BQU07UUFBQztLQUFRO0lBRWZDLG1CQUFtQjtJQUNuQkMsa0JBQWtCO0lBQ2xCQyxNQUFNO0FBQ1AsRUFBVztBQUVYLE9BQU8sTUFBTUMsV0FBVztJQUN2QkMsTUFBTTtJQUNOQyxZQUFZO1FBQ1hDLFFBQVE7WUFBRUYsTUFBTTtZQUFVRyxRQUFRO1FBQWE7SUFDaEQ7SUFDQUMsVUFBVTtRQUFDO0tBQVM7QUFDckIsRUFBVztBQUlYLGVBQWUscUJBQWNiOzs7SUFDNUIsWUFDQyxBQUNRYyxlQUFnQyxFQUV4QyxBQUFRQyxvQkFBMEMsQ0FDakQ7UUFDRCxLQUFLLENBQUNaLE1BQU1LLFVBQVUsT0FBT1EsSUFBSUM7WUFDaEMsTUFBTUMsT0FBTyxNQUFNLElBQUksQ0FBQ0osZUFBZSxDQUFDSyxTQUFTLENBQUM7Z0JBQUVDLElBQUlKLEdBQUdMLE1BQU07WUFBQztZQUVsRSxJQUFJTyxRQUFRLE1BQU07Z0JBQ2pCLE1BQU0sSUFBSUcsTUFBTTtZQUNqQjtZQUVBLElBQUlILEtBQUtJLFFBQVEsSUFBSSxNQUFNO1lBRTNCLE1BQU0sSUFBSSxDQUFDUixlQUFlLENBQUNTLE1BQU0sQ0FBQ0wsS0FBS0UsRUFBRSxFQUFFO2dCQUMxQ0ksUUFBUTtnQkFDUkYsVUFBVTtnQkFDVkcsV0FBVztnQkFDWEMsZ0JBQWdCO1lBQ2pCO1lBRUEsSUFBSSxDQUFDWCxvQkFBb0IsQ0FBQ1ksR0FBRyxDQUFDVixJQUFJLG1CQUFtQjtnQkFDcEROLFFBQVFPLEtBQUtFLEVBQUU7Z0JBQ2ZRLGNBQWNWLEtBQUtXLFFBQVE7Z0JBQzNCQyxVQUFVWixLQUFLYSxJQUFJO2dCQUNuQkMsUUFBUWQsS0FBS0ksUUFBUTtZQUN0QjtRQUNELFNBMUJRUixrQkFBQUEsc0JBRUFDLHVCQUFBQTtJQXlCVDtBQUNEOzs7MkJBN0JhRCJ9