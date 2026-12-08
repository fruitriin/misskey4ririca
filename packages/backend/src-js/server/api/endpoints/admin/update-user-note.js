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
    kind: 'write:admin:user-note'
};
export const paramDef = {
    type: 'object',
    properties: {
        userId: {
            type: 'string',
            format: 'misskey:id'
        },
        text: {
            type: 'string'
        }
    },
    required: [
        'userId',
        'text'
    ]
};
export default class _class extends Endpoint {
    usersRepository;
    userProfilesRepository;
    moderationLogService;
    constructor(usersRepository, userProfilesRepository, moderationLogService){
        super(meta, paramDef, async (ps, me)=>{
            const user = await this.usersRepository.findOneBy({
                id: ps.userId
            });
            if (user == null) {
                throw new Error('user not found');
            }
            const currentProfile = await this.userProfilesRepository.findOneByOrFail({
                userId: user.id
            });
            await this.userProfilesRepository.update({
                userId: user.id
            }, {
                moderationNote: ps.text
            });
            this.moderationLogService.log(me, 'updateUserNote', {
                userId: user.id,
                userUsername: user.username,
                userHost: user.host,
                before: currentProfile.moderationNote,
                after: ps.text
            });
        }), this.usersRepository = usersRepository, this.userProfilesRepository = userProfilesRepository, this.moderationLogService = moderationLogService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.usersRepository)),
    _ts_param(1, Inject(DI.userProfilesRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof UsersRepository === "undefined" ? Object : UsersRepository,
        typeof UserProfilesRepository === "undefined" ? Object : UserProfilesRepository,
        typeof ModerationLogService === "undefined" ? Object : ModerationLogService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9hZG1pbi91cGRhdGUtdXNlci1ub3RlLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBJbmplY3QsIEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgdHlwZSB7IFVzZXJQcm9maWxlc1JlcG9zaXRvcnksIFVzZXJzUmVwb3NpdG9yeSB9IGZyb20gJ0AvbW9kZWxzL18uanMnO1xuaW1wb3J0IHsgRW5kcG9pbnQgfSBmcm9tICdAL3NlcnZlci9hcGkvZW5kcG9pbnQtYmFzZS5qcyc7XG5pbXBvcnQgeyBESSB9IGZyb20gJ0AvZGktc3ltYm9scy5qcyc7XG5pbXBvcnQgeyBNb2RlcmF0aW9uTG9nU2VydmljZSB9IGZyb20gJ0AvY29yZS9Nb2RlcmF0aW9uTG9nU2VydmljZS5qcyc7XG5cbmV4cG9ydCBjb25zdCBtZXRhID0ge1xuXHR0YWdzOiBbJ2FkbWluJ10sXG5cblx0cmVxdWlyZUNyZWRlbnRpYWw6IHRydWUsXG5cdHJlcXVpcmVNb2RlcmF0b3I6IHRydWUsXG5cdGtpbmQ6ICd3cml0ZTphZG1pbjp1c2VyLW5vdGUnLFxufSBhcyBjb25zdDtcblxuZXhwb3J0IGNvbnN0IHBhcmFtRGVmID0ge1xuXHR0eXBlOiAnb2JqZWN0Jyxcblx0cHJvcGVydGllczoge1xuXHRcdHVzZXJJZDogeyB0eXBlOiAnc3RyaW5nJywgZm9ybWF0OiAnbWlzc2tleTppZCcgfSxcblx0XHR0ZXh0OiB7IHR5cGU6ICdzdHJpbmcnIH0sXG5cdH0sXG5cdHJlcXVpcmVkOiBbJ3VzZXJJZCcsICd0ZXh0J10sXG59IGFzIGNvbnN0O1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgZGVmYXVsdCBjbGFzcyBleHRlbmRzIEVuZHBvaW50PHR5cGVvZiBtZXRhLCB0eXBlb2YgcGFyYW1EZWY+IHsgLy8gZXNsaW50LWRpc2FibGUtbGluZSBpbXBvcnQvbm8tZGVmYXVsdC1leHBvcnRcblx0Y29uc3RydWN0b3IoXG5cdFx0QEluamVjdChESS51c2Vyc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSB1c2Vyc1JlcG9zaXRvcnk6IFVzZXJzUmVwb3NpdG9yeSxcblxuXHRcdEBJbmplY3QoREkudXNlclByb2ZpbGVzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIHVzZXJQcm9maWxlc1JlcG9zaXRvcnk6IFVzZXJQcm9maWxlc1JlcG9zaXRvcnksXG5cblx0XHRwcml2YXRlIG1vZGVyYXRpb25Mb2dTZXJ2aWNlOiBNb2RlcmF0aW9uTG9nU2VydmljZSxcblx0KSB7XG5cdFx0c3VwZXIobWV0YSwgcGFyYW1EZWYsIGFzeW5jIChwcywgbWUpID0+IHtcblx0XHRcdGNvbnN0IHVzZXIgPSBhd2FpdCB0aGlzLnVzZXJzUmVwb3NpdG9yeS5maW5kT25lQnkoeyBpZDogcHMudXNlcklkIH0pO1xuXG5cdFx0XHRpZiAodXNlciA9PSBudWxsKSB7XG5cdFx0XHRcdHRocm93IG5ldyBFcnJvcigndXNlciBub3QgZm91bmQnKTtcblx0XHRcdH1cblxuXHRcdFx0Y29uc3QgY3VycmVudFByb2ZpbGUgPSBhd2FpdCB0aGlzLnVzZXJQcm9maWxlc1JlcG9zaXRvcnkuZmluZE9uZUJ5T3JGYWlsKHsgdXNlcklkOiB1c2VyLmlkIH0pO1xuXG5cdFx0XHRhd2FpdCB0aGlzLnVzZXJQcm9maWxlc1JlcG9zaXRvcnkudXBkYXRlKHsgdXNlcklkOiB1c2VyLmlkIH0sIHtcblx0XHRcdFx0bW9kZXJhdGlvbk5vdGU6IHBzLnRleHQsXG5cdFx0XHR9KTtcblxuXHRcdFx0dGhpcy5tb2RlcmF0aW9uTG9nU2VydmljZS5sb2cobWUsICd1cGRhdGVVc2VyTm90ZScsIHtcblx0XHRcdFx0dXNlcklkOiB1c2VyLmlkLFxuXHRcdFx0XHR1c2VyVXNlcm5hbWU6IHVzZXIudXNlcm5hbWUsXG5cdFx0XHRcdHVzZXJIb3N0OiB1c2VyLmhvc3QsXG5cdFx0XHRcdGJlZm9yZTogY3VycmVudFByb2ZpbGUubW9kZXJhdGlvbk5vdGUsXG5cdFx0XHRcdGFmdGVyOiBwcy50ZXh0LFxuXHRcdFx0fSk7XG5cdFx0fSk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJJbmplY3QiLCJJbmplY3RhYmxlIiwiRW5kcG9pbnQiLCJESSIsIk1vZGVyYXRpb25Mb2dTZXJ2aWNlIiwibWV0YSIsInRhZ3MiLCJyZXF1aXJlQ3JlZGVudGlhbCIsInJlcXVpcmVNb2RlcmF0b3IiLCJraW5kIiwicGFyYW1EZWYiLCJ0eXBlIiwicHJvcGVydGllcyIsInVzZXJJZCIsImZvcm1hdCIsInRleHQiLCJyZXF1aXJlZCIsInVzZXJzUmVwb3NpdG9yeSIsInVzZXJQcm9maWxlc1JlcG9zaXRvcnkiLCJtb2RlcmF0aW9uTG9nU2VydmljZSIsInBzIiwibWUiLCJ1c2VyIiwiZmluZE9uZUJ5IiwiaWQiLCJFcnJvciIsImN1cnJlbnRQcm9maWxlIiwiZmluZE9uZUJ5T3JGYWlsIiwidXBkYXRlIiwibW9kZXJhdGlvbk5vdGUiLCJsb2ciLCJ1c2VyVXNlcm5hbWUiLCJ1c2VybmFtZSIsInVzZXJIb3N0IiwiaG9zdCIsImJlZm9yZSIsImFmdGVyIl0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLE1BQU0sRUFBRUMsVUFBVSxRQUFRLGlCQUFpQjtBQUVwRCxTQUFTQyxRQUFRLFFBQVEseUJBQWdDO0FBQ3pELFNBQVNDLEVBQUUsUUFBUSw0QkFBa0I7QUFDckMsU0FBU0Msb0JBQW9CLFFBQVEsMkNBQWlDO0FBRXRFLE9BQU8sTUFBTUMsT0FBTztJQUNuQkMsTUFBTTtRQUFDO0tBQVE7SUFFZkMsbUJBQW1CO0lBQ25CQyxrQkFBa0I7SUFDbEJDLE1BQU07QUFDUCxFQUFXO0FBRVgsT0FBTyxNQUFNQyxXQUFXO0lBQ3ZCQyxNQUFNO0lBQ05DLFlBQVk7UUFDWEMsUUFBUTtZQUFFRixNQUFNO1lBQVVHLFFBQVE7UUFBYTtRQUMvQ0MsTUFBTTtZQUFFSixNQUFNO1FBQVM7SUFDeEI7SUFDQUssVUFBVTtRQUFDO1FBQVU7S0FBTztBQUM3QixFQUFXO0FBR1gsZUFBZSxxQkFBY2Q7Ozs7SUFDNUIsWUFDQyxBQUNRZSxlQUFnQyxFQUV4QyxBQUNRQyxzQkFBOEMsRUFFdEQsQUFBUUMsb0JBQTBDLENBQ2pEO1FBQ0QsS0FBSyxDQUFDZCxNQUFNSyxVQUFVLE9BQU9VLElBQUlDO1lBQ2hDLE1BQU1DLE9BQU8sTUFBTSxJQUFJLENBQUNMLGVBQWUsQ0FBQ00sU0FBUyxDQUFDO2dCQUFFQyxJQUFJSixHQUFHUCxNQUFNO1lBQUM7WUFFbEUsSUFBSVMsUUFBUSxNQUFNO2dCQUNqQixNQUFNLElBQUlHLE1BQU07WUFDakI7WUFFQSxNQUFNQyxpQkFBaUIsTUFBTSxJQUFJLENBQUNSLHNCQUFzQixDQUFDUyxlQUFlLENBQUM7Z0JBQUVkLFFBQVFTLEtBQUtFLEVBQUU7WUFBQztZQUUzRixNQUFNLElBQUksQ0FBQ04sc0JBQXNCLENBQUNVLE1BQU0sQ0FBQztnQkFBRWYsUUFBUVMsS0FBS0UsRUFBRTtZQUFDLEdBQUc7Z0JBQzdESyxnQkFBZ0JULEdBQUdMLElBQUk7WUFDeEI7WUFFQSxJQUFJLENBQUNJLG9CQUFvQixDQUFDVyxHQUFHLENBQUNULElBQUksa0JBQWtCO2dCQUNuRFIsUUFBUVMsS0FBS0UsRUFBRTtnQkFDZk8sY0FBY1QsS0FBS1UsUUFBUTtnQkFDM0JDLFVBQVVYLEtBQUtZLElBQUk7Z0JBQ25CQyxRQUFRVCxlQUFlRyxjQUFjO2dCQUNyQ08sT0FBT2hCLEdBQUdMLElBQUk7WUFDZjtRQUNELFNBM0JRRSxrQkFBQUEsc0JBR0FDLHlCQUFBQSw2QkFFQUMsdUJBQUFBO0lBdUJUO0FBQ0Q7OzsyQkE5QmFGOzJCQUdBQyJ9