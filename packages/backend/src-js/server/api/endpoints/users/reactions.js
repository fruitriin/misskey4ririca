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
import { QueryService } from "../../../../core/QueryService.js";
import { NoteReactionEntityService } from "../../../../core/entities/NoteReactionEntityService.js";
import { DI } from "../../../../di-symbols.js";
import { CacheService } from "../../../../core/CacheService.js";
import { UserEntityService } from "../../../../core/entities/UserEntityService.js";
import { RoleService } from "../../../../core/RoleService.js";
import { isUserRelated } from "../../../../misc/is-user-related.js";
import { ApiError } from "../../error.js";
export const meta = {
    tags: [
        'users',
        'reactions'
    ],
    requireCredential: false,
    description: 'Show all reactions this user made.',
    res: {
        type: 'array',
        optional: false,
        nullable: false,
        items: {
            type: 'object',
            optional: false,
            nullable: false,
            ref: 'NoteReactionWithNote'
        }
    },
    errors: {
        reactionsNotPublic: {
            message: 'Reactions of the user is not public.',
            code: 'REACTIONS_NOT_PUBLIC',
            id: '673a7dd2-6924-1093-e0c0-e68456ceae5c'
        },
        isRemoteUser: {
            message: 'Currently unavailable to display reactions of remote users. See https://github.com/misskey-dev/misskey/issues/12964',
            code: 'IS_REMOTE_USER',
            id: '6b95fa98-8cf9-2350-e284-f0ffdb54a805'
        }
    }
};
export const paramDef = {
    type: 'object',
    properties: {
        userId: {
            type: 'string',
            format: 'misskey:id'
        },
        limit: {
            type: 'integer',
            minimum: 1,
            maximum: 100,
            default: 10
        },
        sinceId: {
            type: 'string',
            format: 'misskey:id'
        },
        untilId: {
            type: 'string',
            format: 'misskey:id'
        },
        sinceDate: {
            type: 'integer'
        },
        untilDate: {
            type: 'integer'
        }
    },
    required: [
        'userId'
    ]
};
export default class _class extends Endpoint {
    userProfilesRepository;
    noteReactionsRepository;
    cacheService;
    userEntityService;
    noteReactionEntityService;
    queryService;
    roleService;
    constructor(userProfilesRepository, noteReactionsRepository, cacheService, userEntityService, noteReactionEntityService, queryService, roleService){
        super(meta, paramDef, async (ps, me)=>{
            const userIdsWhoBlockingMe = me ? await this.cacheService.userBlockedCache.fetch(me.id) : new Set();
            const iAmModerator = me ? await this.roleService.isModerator(me) : false; // Moderators can see reactions of all users
            if (!iAmModerator) {
                const user = await this.cacheService.findUserById(ps.userId);
                if (this.userEntityService.isRemoteUser(user)) {
                    throw new ApiError(meta.errors.isRemoteUser);
                }
                const profile = await this.userProfilesRepository.findOneByOrFail({
                    userId: ps.userId
                });
                if ((me == null || me.id !== ps.userId) && !profile.publicReactions) {
                    throw new ApiError(meta.errors.reactionsNotPublic);
                }
                // early return if me is blocked by requesting user
                if (userIdsWhoBlockingMe.has(ps.userId)) {
                    return [];
                }
            }
            const userIdsWhoMeMuting = me ? await this.cacheService.userMutingsCache.fetch(me.id) : new Set();
            const query = this.queryService.makePaginationQuery(this.noteReactionsRepository.createQueryBuilder('reaction'), ps.sinceId, ps.untilId, ps.sinceDate, ps.untilDate).andWhere('reaction.userId = :userId', {
                userId: ps.userId
            }).leftJoinAndSelect('reaction.note', 'note').leftJoinAndSelect('note.user', 'user').leftJoinAndSelect('note.reply', 'reply').leftJoinAndSelect('note.renote', 'renote').leftJoinAndSelect('reply.user', 'replyUser').leftJoinAndSelect('renote.user', 'renoteUser');
            this.queryService.generateVisibilityQuery(query, me);
            this.queryService.generateBlockedHostQueryForNote(query);
            this.queryService.generateSuspendedUserQueryForNote(query);
            const reactions = (await query.limit(ps.limit).getMany()).filter((reaction)=>{
                if (reaction.note?.userId === ps.userId) return true; // we can see reactions to note of requesting user
                if (me && isUserRelated(reaction.note, userIdsWhoBlockingMe)) return false;
                if (me && isUserRelated(reaction.note, userIdsWhoMeMuting)) return false;
                return true;
            });
            return await this.noteReactionEntityService.packManyWithNote(reactions, me);
        }), this.userProfilesRepository = userProfilesRepository, this.noteReactionsRepository = noteReactionsRepository, this.cacheService = cacheService, this.userEntityService = userEntityService, this.noteReactionEntityService = noteReactionEntityService, this.queryService = queryService, this.roleService = roleService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.userProfilesRepository)),
    _ts_param(1, Inject(DI.noteReactionsRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof UserProfilesRepository === "undefined" ? Object : UserProfilesRepository,
        typeof NoteReactionsRepository === "undefined" ? Object : NoteReactionsRepository,
        typeof CacheService === "undefined" ? Object : CacheService,
        typeof UserEntityService === "undefined" ? Object : UserEntityService,
        typeof NoteReactionEntityService === "undefined" ? Object : NoteReactionEntityService,
        typeof QueryService === "undefined" ? Object : QueryService,
        typeof RoleService === "undefined" ? Object : RoleService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy91c2Vycy9yZWFjdGlvbnMudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEluamVjdCwgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB0eXBlIHsgVXNlclByb2ZpbGVzUmVwb3NpdG9yeSwgTm90ZVJlYWN0aW9uc1JlcG9zaXRvcnkgfSBmcm9tICdAL21vZGVscy9fLmpzJztcbmltcG9ydCB7IEVuZHBvaW50IH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL2VuZHBvaW50LWJhc2UuanMnO1xuaW1wb3J0IHsgUXVlcnlTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL1F1ZXJ5U2VydmljZS5qcyc7XG5pbXBvcnQgeyBOb3RlUmVhY3Rpb25FbnRpdHlTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL2VudGl0aWVzL05vdGVSZWFjdGlvbkVudGl0eVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuaW1wb3J0IHsgQ2FjaGVTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL0NhY2hlU2VydmljZS5qcyc7XG5pbXBvcnQgeyBVc2VyRW50aXR5U2VydmljZSB9IGZyb20gJ0AvY29yZS9lbnRpdGllcy9Vc2VyRW50aXR5U2VydmljZS5qcyc7XG5pbXBvcnQgeyBSb2xlU2VydmljZSB9IGZyb20gJ0AvY29yZS9Sb2xlU2VydmljZS5qcyc7XG5pbXBvcnQgeyBpc1VzZXJSZWxhdGVkIH0gZnJvbSAnQC9taXNjL2lzLXVzZXItcmVsYXRlZC5qcyc7XG5pbXBvcnQgeyBBcGlFcnJvciB9IGZyb20gJy4uLy4uL2Vycm9yLmpzJztcblxuZXhwb3J0IGNvbnN0IG1ldGEgPSB7XG5cdHRhZ3M6IFsndXNlcnMnLCAncmVhY3Rpb25zJ10sXG5cblx0cmVxdWlyZUNyZWRlbnRpYWw6IGZhbHNlLFxuXG5cdGRlc2NyaXB0aW9uOiAnU2hvdyBhbGwgcmVhY3Rpb25zIHRoaXMgdXNlciBtYWRlLicsXG5cblx0cmVzOiB7XG5cdFx0dHlwZTogJ2FycmF5Jyxcblx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRpdGVtczoge1xuXHRcdFx0dHlwZTogJ29iamVjdCcsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdHJlZjogJ05vdGVSZWFjdGlvbldpdGhOb3RlJyxcblx0XHR9LFxuXHR9LFxuXG5cdGVycm9yczoge1xuXHRcdHJlYWN0aW9uc05vdFB1YmxpYzoge1xuXHRcdFx0bWVzc2FnZTogJ1JlYWN0aW9ucyBvZiB0aGUgdXNlciBpcyBub3QgcHVibGljLicsXG5cdFx0XHRjb2RlOiAnUkVBQ1RJT05TX05PVF9QVUJMSUMnLFxuXHRcdFx0aWQ6ICc2NzNhN2RkMi02OTI0LTEwOTMtZTBjMC1lNjg0NTZjZWFlNWMnLFxuXHRcdH0sXG5cdFx0aXNSZW1vdGVVc2VyOiB7XG5cdFx0XHRtZXNzYWdlOiAnQ3VycmVudGx5IHVuYXZhaWxhYmxlIHRvIGRpc3BsYXkgcmVhY3Rpb25zIG9mIHJlbW90ZSB1c2Vycy4gU2VlIGh0dHBzOi8vZ2l0aHViLmNvbS9taXNza2V5LWRldi9taXNza2V5L2lzc3Vlcy8xMjk2NCcsXG5cdFx0XHRjb2RlOiAnSVNfUkVNT1RFX1VTRVInLFxuXHRcdFx0aWQ6ICc2Yjk1ZmE5OC04Y2Y5LTIzNTAtZTI4NC1mMGZmZGI1NGE4MDUnLFxuXHRcdH0sXG5cdH0sXG59IGFzIGNvbnN0O1xuXG5leHBvcnQgY29uc3QgcGFyYW1EZWYgPSB7XG5cdHR5cGU6ICdvYmplY3QnLFxuXHRwcm9wZXJ0aWVzOiB7XG5cdFx0dXNlcklkOiB7IHR5cGU6ICdzdHJpbmcnLCBmb3JtYXQ6ICdtaXNza2V5OmlkJyB9LFxuXHRcdGxpbWl0OiB7IHR5cGU6ICdpbnRlZ2VyJywgbWluaW11bTogMSwgbWF4aW11bTogMTAwLCBkZWZhdWx0OiAxMCB9LFxuXHRcdHNpbmNlSWQ6IHsgdHlwZTogJ3N0cmluZycsIGZvcm1hdDogJ21pc3NrZXk6aWQnIH0sXG5cdFx0dW50aWxJZDogeyB0eXBlOiAnc3RyaW5nJywgZm9ybWF0OiAnbWlzc2tleTppZCcgfSxcblx0XHRzaW5jZURhdGU6IHsgdHlwZTogJ2ludGVnZXInIH0sXG5cdFx0dW50aWxEYXRlOiB7IHR5cGU6ICdpbnRlZ2VyJyB9LFxuXHR9LFxuXHRyZXF1aXJlZDogWyd1c2VySWQnXSxcbn0gYXMgY29uc3Q7XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBkZWZhdWx0IGNsYXNzIGV4dGVuZHMgRW5kcG9pbnQ8dHlwZW9mIG1ldGEsIHR5cGVvZiBwYXJhbURlZj4geyAvLyBlc2xpbnQtZGlzYWJsZS1saW5lIGltcG9ydC9uby1kZWZhdWx0LWV4cG9ydFxuXHRjb25zdHJ1Y3Rvcihcblx0XHRASW5qZWN0KERJLnVzZXJQcm9maWxlc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSB1c2VyUHJvZmlsZXNSZXBvc2l0b3J5OiBVc2VyUHJvZmlsZXNSZXBvc2l0b3J5LFxuXG5cdFx0QEluamVjdChESS5ub3RlUmVhY3Rpb25zUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIG5vdGVSZWFjdGlvbnNSZXBvc2l0b3J5OiBOb3RlUmVhY3Rpb25zUmVwb3NpdG9yeSxcblxuXHRcdHByaXZhdGUgY2FjaGVTZXJ2aWNlOiBDYWNoZVNlcnZpY2UsXG5cdFx0cHJpdmF0ZSB1c2VyRW50aXR5U2VydmljZTogVXNlckVudGl0eVNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBub3RlUmVhY3Rpb25FbnRpdHlTZXJ2aWNlOiBOb3RlUmVhY3Rpb25FbnRpdHlTZXJ2aWNlLFxuXHRcdHByaXZhdGUgcXVlcnlTZXJ2aWNlOiBRdWVyeVNlcnZpY2UsXG5cdFx0cHJpdmF0ZSByb2xlU2VydmljZTogUm9sZVNlcnZpY2UsXG5cdCkge1xuXHRcdHN1cGVyKG1ldGEsIHBhcmFtRGVmLCBhc3luYyAocHMsIG1lKSA9PiB7XG5cdFx0XHRjb25zdCB1c2VySWRzV2hvQmxvY2tpbmdNZSA9IG1lID8gYXdhaXQgdGhpcy5jYWNoZVNlcnZpY2UudXNlckJsb2NrZWRDYWNoZS5mZXRjaChtZS5pZCkgOiBuZXcgU2V0PHN0cmluZz4oKTtcblx0XHRcdGNvbnN0IGlBbU1vZGVyYXRvciA9IG1lID8gYXdhaXQgdGhpcy5yb2xlU2VydmljZS5pc01vZGVyYXRvcihtZSkgOiBmYWxzZTsgLy8gTW9kZXJhdG9ycyBjYW4gc2VlIHJlYWN0aW9ucyBvZiBhbGwgdXNlcnNcblx0XHRcdGlmICghaUFtTW9kZXJhdG9yKSB7XG5cdFx0XHRcdGNvbnN0IHVzZXIgPSBhd2FpdCB0aGlzLmNhY2hlU2VydmljZS5maW5kVXNlckJ5SWQocHMudXNlcklkKTtcblx0XHRcdFx0aWYgKHRoaXMudXNlckVudGl0eVNlcnZpY2UuaXNSZW1vdGVVc2VyKHVzZXIpKSB7XG5cdFx0XHRcdFx0dGhyb3cgbmV3IEFwaUVycm9yKG1ldGEuZXJyb3JzLmlzUmVtb3RlVXNlcik7XG5cdFx0XHRcdH1cblxuXHRcdFx0XHRjb25zdCBwcm9maWxlID0gYXdhaXQgdGhpcy51c2VyUHJvZmlsZXNSZXBvc2l0b3J5LmZpbmRPbmVCeU9yRmFpbCh7IHVzZXJJZDogcHMudXNlcklkIH0pO1xuXHRcdFx0XHRpZiAoKG1lID09IG51bGwgfHwgbWUuaWQgIT09IHBzLnVzZXJJZCkgJiYgIXByb2ZpbGUucHVibGljUmVhY3Rpb25zKSB7XG5cdFx0XHRcdFx0dGhyb3cgbmV3IEFwaUVycm9yKG1ldGEuZXJyb3JzLnJlYWN0aW9uc05vdFB1YmxpYyk7XG5cdFx0XHRcdH1cblxuXHRcdFx0XHQvLyBlYXJseSByZXR1cm4gaWYgbWUgaXMgYmxvY2tlZCBieSByZXF1ZXN0aW5nIHVzZXJcblx0XHRcdFx0aWYgKHVzZXJJZHNXaG9CbG9ja2luZ01lLmhhcyhwcy51c2VySWQpKSB7XG5cdFx0XHRcdFx0cmV0dXJuIFtdO1xuXHRcdFx0XHR9XG5cdFx0XHR9XG5cblx0XHRcdGNvbnN0IHVzZXJJZHNXaG9NZU11dGluZyA9IG1lID8gYXdhaXQgdGhpcy5jYWNoZVNlcnZpY2UudXNlck11dGluZ3NDYWNoZS5mZXRjaChtZS5pZCkgOiBuZXcgU2V0PHN0cmluZz4oKTtcblxuXHRcdFx0Y29uc3QgcXVlcnkgPSB0aGlzLnF1ZXJ5U2VydmljZS5tYWtlUGFnaW5hdGlvblF1ZXJ5KHRoaXMubm90ZVJlYWN0aW9uc1JlcG9zaXRvcnkuY3JlYXRlUXVlcnlCdWlsZGVyKCdyZWFjdGlvbicpLFxuXHRcdFx0XHRwcy5zaW5jZUlkLCBwcy51bnRpbElkLCBwcy5zaW5jZURhdGUsIHBzLnVudGlsRGF0ZSlcblx0XHRcdFx0LmFuZFdoZXJlKCdyZWFjdGlvbi51c2VySWQgPSA6dXNlcklkJywgeyB1c2VySWQ6IHBzLnVzZXJJZCB9KVxuXHRcdFx0XHQubGVmdEpvaW5BbmRTZWxlY3QoJ3JlYWN0aW9uLm5vdGUnLCAnbm90ZScpXG5cdFx0XHRcdC5sZWZ0Sm9pbkFuZFNlbGVjdCgnbm90ZS51c2VyJywgJ3VzZXInKVxuXHRcdFx0XHQubGVmdEpvaW5BbmRTZWxlY3QoJ25vdGUucmVwbHknLCAncmVwbHknKVxuXHRcdFx0XHQubGVmdEpvaW5BbmRTZWxlY3QoJ25vdGUucmVub3RlJywgJ3Jlbm90ZScpXG5cdFx0XHRcdC5sZWZ0Sm9pbkFuZFNlbGVjdCgncmVwbHkudXNlcicsICdyZXBseVVzZXInKVxuXHRcdFx0XHQubGVmdEpvaW5BbmRTZWxlY3QoJ3Jlbm90ZS51c2VyJywgJ3Jlbm90ZVVzZXInKTtcblxuXHRcdFx0dGhpcy5xdWVyeVNlcnZpY2UuZ2VuZXJhdGVWaXNpYmlsaXR5UXVlcnkocXVlcnksIG1lKTtcblx0XHRcdHRoaXMucXVlcnlTZXJ2aWNlLmdlbmVyYXRlQmxvY2tlZEhvc3RRdWVyeUZvck5vdGUocXVlcnkpO1xuXHRcdFx0dGhpcy5xdWVyeVNlcnZpY2UuZ2VuZXJhdGVTdXNwZW5kZWRVc2VyUXVlcnlGb3JOb3RlKHF1ZXJ5KTtcblxuXHRcdFx0Y29uc3QgcmVhY3Rpb25zID0gKGF3YWl0IHF1ZXJ5XG5cdFx0XHRcdC5saW1pdChwcy5saW1pdClcblx0XHRcdFx0LmdldE1hbnkoKSkuZmlsdGVyKHJlYWN0aW9uID0+IHtcblx0XHRcdFx0aWYgKHJlYWN0aW9uLm5vdGU/LnVzZXJJZCA9PT0gcHMudXNlcklkKSByZXR1cm4gdHJ1ZTsgLy8gd2UgY2FuIHNlZSByZWFjdGlvbnMgdG8gbm90ZSBvZiByZXF1ZXN0aW5nIHVzZXJcblx0XHRcdFx0aWYgKG1lICYmIGlzVXNlclJlbGF0ZWQocmVhY3Rpb24ubm90ZSwgdXNlcklkc1dob0Jsb2NraW5nTWUpKSByZXR1cm4gZmFsc2U7XG5cdFx0XHRcdGlmIChtZSAmJiBpc1VzZXJSZWxhdGVkKHJlYWN0aW9uLm5vdGUsIHVzZXJJZHNXaG9NZU11dGluZykpIHJldHVybiBmYWxzZTtcblxuXHRcdFx0XHRyZXR1cm4gdHJ1ZTtcblx0XHRcdH0pO1xuXG5cdFx0XHRyZXR1cm4gYXdhaXQgdGhpcy5ub3RlUmVhY3Rpb25FbnRpdHlTZXJ2aWNlLnBhY2tNYW55V2l0aE5vdGUocmVhY3Rpb25zLCBtZSk7XG5cdFx0fSk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJJbmplY3QiLCJJbmplY3RhYmxlIiwiRW5kcG9pbnQiLCJRdWVyeVNlcnZpY2UiLCJOb3RlUmVhY3Rpb25FbnRpdHlTZXJ2aWNlIiwiREkiLCJDYWNoZVNlcnZpY2UiLCJVc2VyRW50aXR5U2VydmljZSIsIlJvbGVTZXJ2aWNlIiwiaXNVc2VyUmVsYXRlZCIsIkFwaUVycm9yIiwibWV0YSIsInRhZ3MiLCJyZXF1aXJlQ3JlZGVudGlhbCIsImRlc2NyaXB0aW9uIiwicmVzIiwidHlwZSIsIm9wdGlvbmFsIiwibnVsbGFibGUiLCJpdGVtcyIsInJlZiIsImVycm9ycyIsInJlYWN0aW9uc05vdFB1YmxpYyIsIm1lc3NhZ2UiLCJjb2RlIiwiaWQiLCJpc1JlbW90ZVVzZXIiLCJwYXJhbURlZiIsInByb3BlcnRpZXMiLCJ1c2VySWQiLCJmb3JtYXQiLCJsaW1pdCIsIm1pbmltdW0iLCJtYXhpbXVtIiwiZGVmYXVsdCIsInNpbmNlSWQiLCJ1bnRpbElkIiwic2luY2VEYXRlIiwidW50aWxEYXRlIiwicmVxdWlyZWQiLCJ1c2VyUHJvZmlsZXNSZXBvc2l0b3J5Iiwibm90ZVJlYWN0aW9uc1JlcG9zaXRvcnkiLCJjYWNoZVNlcnZpY2UiLCJ1c2VyRW50aXR5U2VydmljZSIsIm5vdGVSZWFjdGlvbkVudGl0eVNlcnZpY2UiLCJxdWVyeVNlcnZpY2UiLCJyb2xlU2VydmljZSIsInBzIiwibWUiLCJ1c2VySWRzV2hvQmxvY2tpbmdNZSIsInVzZXJCbG9ja2VkQ2FjaGUiLCJmZXRjaCIsIlNldCIsImlBbU1vZGVyYXRvciIsImlzTW9kZXJhdG9yIiwidXNlciIsImZpbmRVc2VyQnlJZCIsInByb2ZpbGUiLCJmaW5kT25lQnlPckZhaWwiLCJwdWJsaWNSZWFjdGlvbnMiLCJoYXMiLCJ1c2VySWRzV2hvTWVNdXRpbmciLCJ1c2VyTXV0aW5nc0NhY2hlIiwicXVlcnkiLCJtYWtlUGFnaW5hdGlvblF1ZXJ5IiwiY3JlYXRlUXVlcnlCdWlsZGVyIiwiYW5kV2hlcmUiLCJsZWZ0Sm9pbkFuZFNlbGVjdCIsImdlbmVyYXRlVmlzaWJpbGl0eVF1ZXJ5IiwiZ2VuZXJhdGVCbG9ja2VkSG9zdFF1ZXJ5Rm9yTm90ZSIsImdlbmVyYXRlU3VzcGVuZGVkVXNlclF1ZXJ5Rm9yTm90ZSIsInJlYWN0aW9ucyIsImdldE1hbnkiLCJmaWx0ZXIiLCJyZWFjdGlvbiIsIm5vdGUiLCJwYWNrTWFueVdpdGhOb3RlIl0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLE1BQU0sRUFBRUMsVUFBVSxRQUFRLGlCQUFpQjtBQUVwRCxTQUFTQyxRQUFRLFFBQVEseUJBQWdDO0FBQ3pELFNBQVNDLFlBQVksUUFBUSxtQ0FBeUI7QUFDdEQsU0FBU0MseUJBQXlCLFFBQVEseURBQStDO0FBQ3pGLFNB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