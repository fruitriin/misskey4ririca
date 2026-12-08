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
 */ import { Not, In, IsNull } from "typeorm";
import { Inject, Injectable } from "@nestjs/common";
import { maximum } from "../../../../misc/prelude/array.js";
import { Endpoint } from "../../endpoint-base.js";
import { UserEntityService } from "../../../../core/entities/UserEntityService.js";
import { DI } from "../../../../di-symbols.js";
import { GetterService } from "../../GetterService.js";
import { ApiError } from "../../error.js";
export const meta = {
    tags: [
        'users'
    ],
    requireCredential: false,
    description: 'Get a list of other users that the specified user frequently replies to.',
    res: {
        type: 'array',
        optional: false,
        nullable: false,
        items: {
            type: 'object',
            optional: false,
            nullable: false,
            properties: {
                user: {
                    type: 'object',
                    optional: false,
                    nullable: false,
                    ref: 'UserDetailed'
                },
                weight: {
                    type: 'number',
                    optional: false,
                    nullable: false
                }
            }
        }
    },
    errors: {
        noSuchUser: {
            message: 'No such user.',
            code: 'NO_SUCH_USER',
            id: 'e6965129-7b2a-40a4-bae2-cd84cd434822'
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
        }
    },
    required: [
        'userId'
    ]
};
export default class _class extends Endpoint {
    notesRepository;
    userEntityService;
    getterService;
    constructor(notesRepository, userEntityService, getterService){
        super(meta, paramDef, async (ps, me)=>{
            // Lookup user
            const user = await this.getterService.getUser(ps.userId).catch((err)=>{
                if (err.id === '15348ddd-432d-49c2-8a5a-8069753becff') throw new ApiError(meta.errors.noSuchUser);
                throw err;
            });
            // Fetch recent notes
            const recentNotes = await this.notesRepository.find({
                where: {
                    userId: user.id,
                    replyId: Not(IsNull())
                },
                order: {
                    id: -1
                },
                take: 1000,
                select: [
                    'replyId'
                ]
            });
            // 投稿が少なかったら中断
            if (recentNotes.length === 0) {
                return [];
            }
            // TODO ミュートを考慮
            const replyTargetNotes = await this.notesRepository.find({
                where: {
                    id: In(recentNotes.map((p)=>p.replyId))
                },
                select: [
                    'userId'
                ]
            });
            const repliedUsers = {};
            // Extract replies from recent notes
            for (const userId of replyTargetNotes.map((x)=>x.userId.toString())){
                if (repliedUsers[userId]) {
                    repliedUsers[userId]++;
                } else {
                    repliedUsers[userId] = 1;
                }
            }
            // Calc peak
            const peak = maximum(Object.values(repliedUsers));
            // Sort replies by frequency
            const repliedUsersSorted = Object.keys(repliedUsers).sort((a, b)=>repliedUsers[b] - repliedUsers[a]);
            // Extract top replied users
            const topRepliedUserIds = repliedUsersSorted.slice(0, ps.limit);
            // Make replies object (includes weights)
            const _userMap = await this.userEntityService.packMany(topRepliedUserIds, me, {
                schema: 'UserDetailed'
            }).then((users)=>new Map(users.map((u)=>[
                        u.id,
                        u
                    ])));
            const repliesObj = await Promise.all(topRepliedUserIds.map(async (userId)=>({
                    user: _userMap.get(userId) ?? await this.userEntityService.pack(userId, me, {
                        schema: 'UserDetailed'
                    }),
                    weight: repliedUsers[userId] / peak
                })));
            return repliesObj;
        }), this.notesRepository = notesRepository, this.userEntityService = userEntityService, this.getterService = getterService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.notesRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof NotesRepository === "undefined" ? Object : NotesRepository,
        typeof UserEntityService === "undefined" ? Object : UserEntityService,
        typeof GetterService === "undefined" ? Object : GetterService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy91c2Vycy9nZXQtZnJlcXVlbnRseS1yZXBsaWVkLXVzZXJzLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBOb3QsIEluLCBJc051bGwgfSBmcm9tICd0eXBlb3JtJztcbmltcG9ydCB7IEluamVjdCwgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB7IG1heGltdW0gfSBmcm9tICdAL21pc2MvcHJlbHVkZS9hcnJheS5qcyc7XG5pbXBvcnQgdHlwZSB7IE5vdGVzUmVwb3NpdG9yeSB9IGZyb20gJ0AvbW9kZWxzL18uanMnO1xuaW1wb3J0IHsgRW5kcG9pbnQgfSBmcm9tICdAL3NlcnZlci9hcGkvZW5kcG9pbnQtYmFzZS5qcyc7XG5pbXBvcnQgeyBVc2VyRW50aXR5U2VydmljZSB9IGZyb20gJ0AvY29yZS9lbnRpdGllcy9Vc2VyRW50aXR5U2VydmljZS5qcyc7XG5pbXBvcnQgeyBESSB9IGZyb20gJ0AvZGktc3ltYm9scy5qcyc7XG5pbXBvcnQgeyBHZXR0ZXJTZXJ2aWNlIH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL0dldHRlclNlcnZpY2UuanMnO1xuaW1wb3J0IHsgQXBpRXJyb3IgfSBmcm9tICcuLi8uLi9lcnJvci5qcyc7XG5cbmV4cG9ydCBjb25zdCBtZXRhID0ge1xuXHR0YWdzOiBbJ3VzZXJzJ10sXG5cblx0cmVxdWlyZUNyZWRlbnRpYWw6IGZhbHNlLFxuXG5cdGRlc2NyaXB0aW9uOiAnR2V0IGEgbGlzdCBvZiBvdGhlciB1c2VycyB0aGF0IHRoZSBzcGVjaWZpZWQgdXNlciBmcmVxdWVudGx5IHJlcGxpZXMgdG8uJyxcblxuXHRyZXM6IHtcblx0XHR0eXBlOiAnYXJyYXknLFxuXHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdGl0ZW1zOiB7XG5cdFx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0cHJvcGVydGllczoge1xuXHRcdFx0XHR1c2VyOiB7XG5cdFx0XHRcdFx0dHlwZTogJ29iamVjdCcsXG5cdFx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRcdFx0cmVmOiAnVXNlckRldGFpbGVkJyxcblx0XHRcdFx0fSxcblx0XHRcdFx0d2VpZ2h0OiB7XG5cdFx0XHRcdFx0dHlwZTogJ251bWJlcicsXG5cdFx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRcdH0sXG5cdFx0XHR9LFxuXHRcdH0sXG5cdH0sXG5cblx0ZXJyb3JzOiB7XG5cdFx0bm9TdWNoVXNlcjoge1xuXHRcdFx0bWVzc2FnZTogJ05vIHN1Y2ggdXNlci4nLFxuXHRcdFx0Y29kZTogJ05PX1NVQ0hfVVNFUicsXG5cdFx0XHRpZDogJ2U2OTY1MTI5LTdiMmEtNDBhNC1iYWUyLWNkODRjZDQzNDgyMicsXG5cdFx0fSxcblx0fSxcbn0gYXMgY29uc3Q7XG5cbmV4cG9ydCBjb25zdCBwYXJhbURlZiA9IHtcblx0dHlwZTogJ29iamVjdCcsXG5cdHByb3BlcnRpZXM6IHtcblx0XHR1c2VySWQ6IHsgdHlwZTogJ3N0cmluZycsIGZvcm1hdDogJ21pc3NrZXk6aWQnIH0sXG5cdFx0bGltaXQ6IHsgdHlwZTogJ2ludGVnZXInLCBtaW5pbXVtOiAxLCBtYXhpbXVtOiAxMDAsIGRlZmF1bHQ6IDEwIH0sXG5cdH0sXG5cdHJlcXVpcmVkOiBbJ3VzZXJJZCddLFxufSBhcyBjb25zdDtcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGRlZmF1bHQgY2xhc3MgZXh0ZW5kcyBFbmRwb2ludDx0eXBlb2YgbWV0YSwgdHlwZW9mIHBhcmFtRGVmPiB7IC8vIGVzbGludC1kaXNhYmxlLWxpbmUgaW1wb3J0L25vLWRlZmF1bHQtZXhwb3J0XG5cdGNvbnN0cnVjdG9yKFxuXHRcdEBJbmplY3QoREkubm90ZXNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgbm90ZXNSZXBvc2l0b3J5OiBOb3Rlc1JlcG9zaXRvcnksXG5cblx0XHRwcml2YXRlIHVzZXJFbnRpdHlTZXJ2aWNlOiBVc2VyRW50aXR5U2VydmljZSxcblx0XHRwcml2YXRlIGdldHRlclNlcnZpY2U6IEdldHRlclNlcnZpY2UsXG5cdCkge1xuXHRcdHN1cGVyKG1ldGEsIHBhcmFtRGVmLCBhc3luYyAocHMsIG1lKSA9PiB7XG5cdFx0XHQvLyBMb29rdXAgdXNlclxuXHRcdFx0Y29uc3QgdXNlciA9IGF3YWl0IHRoaXMuZ2V0dGVyU2VydmljZS5nZXRVc2VyKHBzLnVzZXJJZCkuY2F0Y2goZXJyID0+IHtcblx0XHRcdFx0aWYgKGVyci5pZCA9PT0gJzE1MzQ4ZGRkLTQzMmQtNDljMi04YTVhLTgwNjk3NTNiZWNmZicpIHRocm93IG5ldyBBcGlFcnJvcihtZXRhLmVycm9ycy5ub1N1Y2hVc2VyKTtcblx0XHRcdFx0dGhyb3cgZXJyO1xuXHRcdFx0fSk7XG5cblx0XHRcdC8vIEZldGNoIHJlY2VudCBub3Rlc1xuXHRcdFx0Y29uc3QgcmVjZW50Tm90ZXMgPSBhd2FpdCB0aGlzLm5vdGVzUmVwb3NpdG9yeS5maW5kKHtcblx0XHRcdFx0d2hlcmU6IHtcblx0XHRcdFx0XHR1c2VySWQ6IHVzZXIuaWQsXG5cdFx0XHRcdFx0cmVwbHlJZDogTm90KElzTnVsbCgpKSxcblx0XHRcdFx0fSxcblx0XHRcdFx0b3JkZXI6IHtcblx0XHRcdFx0XHRpZDogLTEsXG5cdFx0XHRcdH0sXG5cdFx0XHRcdHRha2U6IDEwMDAsXG5cdFx0XHRcdHNlbGVjdDogWydyZXBseUlkJ10sXG5cdFx0XHR9KTtcblxuXHRcdFx0Ly8g5oqV56i/44GM5bCR44Gq44GL44Gj44Gf44KJ5Lit5patXG5cdFx0XHRpZiAocmVjZW50Tm90ZXMubGVuZ3RoID09PSAwKSB7XG5cdFx0XHRcdHJldHVybiBbXTtcblx0XHRcdH1cblxuXHRcdFx0Ly8gVE9ETyDjg5/jg6Xjg7zjg4jjgpLogIPmha5cblx0XHRcdGNvbnN0IHJlcGx5VGFyZ2V0Tm90ZXMgPSBhd2FpdCB0aGlzLm5vdGVzUmVwb3NpdG9yeS5maW5kKHtcblx0XHRcdFx0d2hlcmU6IHtcblx0XHRcdFx0XHRpZDogSW4ocmVjZW50Tm90ZXMubWFwKHAgPT4gcC5yZXBseUlkKSksXG5cdFx0XHRcdH0sXG5cdFx0XHRcdHNlbGVjdDogWyd1c2VySWQnXSxcblx0XHRcdH0pO1xuXG5cdFx0XHRjb25zdCByZXBsaWVkVXNlcnM6IGFueSA9IHt9O1xuXG5cdFx0XHQvLyBFeHRyYWN0IHJlcGxpZXMgZnJvbSByZWNlbnQgbm90ZXNcblx0XHRcdGZvciAoY29uc3QgdXNlcklkIG9mIHJlcGx5VGFyZ2V0Tm90ZXMubWFwKHggPT4geC51c2VySWQudG9TdHJpbmcoKSkpIHtcblx0XHRcdFx0aWYgKHJlcGxpZWRVc2Vyc1t1c2VySWRdKSB7XG5cdFx0XHRcdFx0cmVwbGllZFVzZXJzW3VzZXJJZF0rKztcblx0XHRcdFx0fSBlbHNlIHtcblx0XHRcdFx0XHRyZXBsaWVkVXNlcnNbdXNlcklkXSA9IDE7XG5cdFx0XHRcdH1cblx0XHRcdH1cblxuXHRcdFx0Ly8gQ2FsYyBwZWFrXG5cdFx0XHRjb25zdCBwZWFrID0gbWF4aW11bShPYmplY3QudmFsdWVzKHJlcGxpZWRVc2VycykpO1xuXG5cdFx0XHQvLyBTb3J0IHJlcGxpZXMgYnkgZnJlcXVlbmN5XG5cdFx0XHRjb25zdCByZXBsaWVkVXNlcnNTb3J0ZWQgPSBPYmplY3Qua2V5cyhyZXBsaWVkVXNlcnMpLnNvcnQoKGEsIGIpID0+IHJlcGxpZWRVc2Vyc1tiXSAtIHJlcGxpZWRVc2Vyc1thXSk7XG5cblx0XHRcdC8vIEV4dHJhY3QgdG9wIHJlcGxpZWQgdXNlcnNcblx0XHRcdGNvbnN0IHRvcFJlcGxpZWRVc2VySWRzID0gcmVwbGllZFVzZXJzU29ydGVkLnNsaWNlKDAsIHBzLmxpbWl0KTtcblxuXHRcdFx0Ly8gTWFrZSByZXBsaWVzIG9iamVjdCAoaW5jbHVkZXMgd2VpZ2h0cylcblx0XHRcdGNvbnN0IF91c2VyTWFwID0gYXdhaXQgdGhpcy51c2VyRW50aXR5U2VydmljZS5wYWNrTWFueSh0b3BSZXBsaWVkVXNlcklkcywgbWUsIHsgc2NoZW1hOiAnVXNlckRldGFpbGVkJyB9KVxuXHRcdFx0XHQudGhlbih1c2VycyA9PiBuZXcgTWFwKHVzZXJzLm1hcCh1ID0+IFt1LmlkLCB1XSkpKTtcblx0XHRcdGNvbnN0IHJlcGxpZXNPYmogPSBhd2FpdCBQcm9taXNlLmFsbCh0b3BSZXBsaWVkVXNlcklkcy5tYXAoYXN5bmMgKHVzZXJJZCkgPT4gKHtcblx0XHRcdFx0dXNlcjogX3VzZXJNYXAuZ2V0KHVzZXJJZCkgPz8gYXdhaXQgdGhpcy51c2VyRW50aXR5U2VydmljZS5wYWNrKHVzZXJJZCwgbWUsIHsgc2NoZW1hOiAnVXNlckRldGFpbGVkJyB9KSxcblx0XHRcdFx0d2VpZ2h0OiByZXBsaWVkVXNlcnNbdXNlcklkXSAvIHBlYWssXG5cdFx0XHR9KSkpO1xuXG5cdFx0XHRyZXR1cm4gcmVwbGllc09iajtcblx0XHR9KTtcblx0fVxufVxuIl0sIm5hbWVzIjpbIk5vdCIsIkluIiwiSXNOdWxsIiwiSW5qZWN0IiwiSW5qZWN0YWJsZSIsIm1heGltdW0iLCJFbmRwb2ludCIsIlVzZXJFbnRpdHlTZXJ2aWNlIiwiREkiLCJHZXR0ZXJTZXJ2aWNlIiwiQXBpRXJyb3IiLCJtZXRhIiwidGFncyIsInJlcXVpcmVDcmVkZW50aWFsIiwiZGVzY3JpcHRpb24iLCJyZXMiLCJ0eXBlIiwib3B0aW9uYWwiLCJudWxsYWJsZSIsIml0ZW1zIiwicHJvcGVydGllcyIsInVzZXIiLCJyZWYiLCJ3ZWlnaHQiLCJlcnJvcnMiLCJub1N1Y2hVc2VyIiwibWVzc2FnZSIsImNvZGUiLCJpZCIsInBhcmFtRGVmIiwidXNlcklkIiwiZm9ybWF0IiwibGltaXQiLCJtaW5pbXVtIiwiZGVmYXVsdCIsInJlcXVpcmVkIiwibm90ZXNSZXBvc2l0b3J5IiwidXNlckVudGl0eVNlcnZpY2UiLCJnZXR0ZXJTZXJ2aWNlIiwicHMiLCJtZSIsImdldFVzZXIiLCJjYXRjaCIsImVyciIsInJlY2VudE5vdGVzIiwiZmluZCIsIndoZXJlIiwicmVwbHlJZCIsIm9yZGVyIiwidGFrZSIsInNlbGVjdCIsImxlbmd0aCIsInJlcGx5VGFyZ2V0Tm90ZXMiLCJtYXAiLCJwIiwicmVwbGllZFVzZXJzIiwieCIsInRvU3RyaW5nIiwicGVhayIsIk9iamVjdCIsInZhbHVlcyIsInJlcGxpZWRVc2Vyc1NvcnRlZCIsImtleXMiLCJzb3J0IiwiYSIsImIiLCJ0b3BSZXBsaWVkVXNlcklkcyIsInNsaWNlIiwiX3VzZXJNYXAiLCJwYWNrTWFueSIsInNjaGVtYSIsInRoZW4iLCJ1c2VycyIsIk1hcCIsInUiLCJyZXBsaWVzT2JqIiwiUHJvbWlzZSIsImFsbCIsImdldCIsInBhY2siXSwibWFwcGluZ3MiOiI7Ozs7Ozs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBU0EsR0FBRyxFQUFFQyxFQUFFLEVBQUVDLE1BQU0sUUFBUSxVQUFVO0FBQzFDLFNBQVNDLE1BQU0sRUFBRUMsVUFBVSxRQUFRLGlCQUFpQjtBQUNwRCxTQUFTQyxPQUFPLFFBQVEsb0NBQTBCO0FBRWxELFNBQVNDLFFBQVEsUUFBUSx5QkFBZ0M7QUFDekQsU0FBU0MsaUJBQWlCLFFBQVEsaURBQXVDO0FBQ3pFLFNBQVNDLEVBQUUsUUFBUSw0QkFBa0I7QUFDckMsU0FBU0MsYUFBYSxRQUFRLHlCQUFnQztBQUM5RCxTQUFTQyxRQUFRLFFBQVEsaUJBQWlCO0FBRTFDLE9BQU8sTUFBTUMsT0FBTztJQUNuQkMsTUFBTTtRQUFDO0tBQVE7SUFFZkMsbUJBQW1CO0lBRW5CQyxhQUFhO0lBRWJDLEtBQUs7UUFDSkMsTUFBTTtRQUNOQyxVQUFVO1FBQU9DLFVBQVU7UUFDM0JDLE9BQU87WUFDTkgsTUFBTTtZQUNOQyxVQUFVO1lBQU9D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